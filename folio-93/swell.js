// Both current-*.mp4 files are single-track, 24 fps AVC, without reordered
// frames. Read only the index of these two exports. If a replacement has a
// different layout, leave demuxing and seeking to the browser's video element.
function readFilm(buffer) {
  const data = new DataView(buffer);
  const header = new TextDecoder('latin1').decode(new Uint8Array(buffer, 0, 4096));
  function box(type) {
    const at = header.indexOf(type);
    if (at < 4) throw Error('Missing film index');
    return at + 4;
  }
  const avc = box('avcC'), sizes = box('stsz'), keys = box('stss');
  const count = data.getUint32(sizes + 8);
  const config = new Uint8Array(buffer, avc, data.getUint32(avc - 8) - 8);
  const codec = 'avc1.' + Array.from(config.subarray(1, 4), n => n.toString(16).padStart(2, '0')).join('');
  if (count !== 328 || data.getUint32(sizes + 4) || data.getUint32(keys + 4) !== Math.ceil(count / 9))
    throw Error('Unexpected film layout');
  let offset = box('mdat');
  const samples = Array.from({length:count}, (_, i) => {
    if (i % 9 === 0 && data.getUint32(keys + 8 + 4 * (i / 9)) !== i + 1)
      throw Error('Unexpected film keyframe');
    const size = data.getUint32(sizes + 12 + i * 4);
    const bytes = new Uint8Array(buffer, offset, size);
    offset += size;
    return bytes;
  });
  if (offset !== buffer.byteLength) throw Error('Non-contiguous film');
  return {samples, config:{codec, description:config, optimizeForLatency:true}};
}

// Keep the source compressed. Decode directly into a small moving window
// instead of waiting for a new video seek and a paint for every wheel tick.
function frameWindow(buffer, notify, fallback, handheld, available = buffer.byteLength) {
  const {samples, config} = readFilm(buffer);
  const cache = new Map(), pending = new Set();
  const last = samples.length - 1;
  let wanted = -1, direction = 1, cursor = -1, shown = -1, interpolate = false;
  let low = 0, high = 0, timer = 0, closed = false;
  const decoder = new VideoDecoder({output, error:fail});
  function close() {
    closed = true;
    clearTimeout(timer);
    if (decoder.state !== 'closed') decoder.close();
    for (const frame of cache.values()) frame.close();
    cache.clear();
  }
  function fail() {
    if (closed) return;
    close();
    fallback();
  }
  function output(frame) {
    if (closed) { frame.close(); return; }
    const i = Math.round(frame.timestamp * 24 / 1e6);
    pending.delete(i);
    clearTimeout(timer);
    timer = 0;
    // A fast swipe can outrun the queue. Present the most recent step
    // towards the target instead of discarding every frame until it stops.
    const catchingUp = shown >= 0 && (i-shown)*direction > 0 && (wanted-i)*direction >= 0;
    if (catchingUp || (i >= low && i <= high)) {
      cache.get(i)?.close();
      cache.set(i,frame);
      if (Math.abs(i-wanted) <= 1 || !cache.has(wanted)) notify();
    } else frame.close();
    feed();
  }
  // A partial response contains the entire index. Only submit complete
  // samples, including the reference frames needed for a reverse seek.
  function received(i) {
    const bytes = samples[i];
    return bytes && bytes.byteOffset + bytes.byteLength <= available;
  }
  function advance(length) {
    const waiting = wanted >= 0 && !received(wanted);
    available = length;
    if (waiting && received(wanted)) feed();
  }
  function feed() {
    if (closed || wanted < 0 || !received(wanted)) return;
    try {
      // Decode one AVC group in order before a reverse swipe crosses its
      // boundary. Waiting for output callbacks mid-group stalls the last frame.
      const limit = handheld && (direction < 0 || Math.abs(wanted-shown)>2) ? 9 : shown >= 0 && Math.abs(wanted-shown)>5 ? 2 : 5;
      // A reversal may straddle a keyframe (notably 278 -> 279). Keep
      // both neighbours, even when the closest integer is in the next group.
      const start = interpolate && wanted >= 184 && wanted <= 312 ? wanted-direction : wanted;
      const end = direction > 0 ? high : low;
      for (let i=start; (end-i)*direction>=0 && pending.size<limit; i+=direction) {
        if (!received(i) || cache.has(i) || pending.has(i)) continue;
        const key = i - i%9;
        if (cursor < key || cursor > i) cursor = key;
        // Never omit a reference frame when restarting a group mid-seek.
        while (cursor <= i && pending.size<limit && !pending.has(cursor)) {
          const n = cursor++;
          pending.add(n);
          decoder.decode(new EncodedVideoChunk({
            type:n%9 ? 'delta' : 'key', timestamp:Math.round(n*1e6/24), data:samples[n]
          }));
        }
      }
      // Some hardware decoders with small surface pools can stall. Switch
      // to native seeking if a requested frame never becomes available.
      if (pending.size && !timer) timer = setTimeout(() => {
        timer = 0;
        // A full decoder pool waiting on speculative frames is fine while
        // parked on the towers. Only abandon it if the requested frame stalls.
        if (received(wanted) && (!handheld || !cache.has(wanted))) fail();
      }, 1200);
    } catch { fail(); }
  }
  function sample(position) {
    const n = Math.round(position);
    if (n !== wanted) {
      // A fractional playhead can cross two rounding boundaries in a single
      // tick. Keep blending on those ticks inside the moving split.
      const stride = Math.abs(n-wanted);
      interpolate = wanted < 0 || stride === 1 || (n >= 184 && n <= 312 && stride === 2);
      direction = wanted < 0 ? (n > last-8 ? -1 : 1) : Math.sign(n-wanted);
      if (handheld && n === last) direction = -1;
      if (Math.abs(n-wanted) > 45) {
        // A direct anchor jump should not replay the old scene.
        shown = -1;
        for (const frame of cache.values()) frame.close();
        cache.clear();
      }
      // Reverse decoding needs the last frame of the preceding group first.
      // Start eight frames ahead on touch, one tick earlier for fast swipes.
      // Never evict that group just because the finger has slowed down.
      const lead = handheld ? (stride > 2 ? 12 : 8) : 3;
      const start = Math.max(0,Math.floor((n-lead)/9)*9);
      low = direction > 0 ? Math.max(0,n-2)
        : handheld && n < wanted ? Math.min(low,start) : start;
      wanted = n;
      high = Math.min(last, n + (direction > 0 ? 7 : 1));
      feed();
    }
    if (closed || !received(n) || !cache.size) return null;
    const a = Math.floor(position), b = a+1;
    let best = shown;
    for (const i of cache.keys()) {
      if ((i-n)*direction > 0) continue;
      if (best < 0 || Math.abs(i-position) < Math.abs(best-position)) best = i;
    }
    shown = best;
    for (const [i,frame] of cache) {
      if ((i < low || i > high) && i !== best) { frame.close(); cache.delete(i); }
    }
    if (interpolate && position > a && cache.has(a) && cache.has(b)) {
      return {image:cache.get(a), frame:a, other:cache.get(b), blend:position-a, fresh:true};
    }
    return best < 0 ? null : {image:cache.get(best), frame:best, fresh:true};
  }
  try { decoder.configure(config); } catch (error) { close(); throw error; }
  return {sample,close,advance};
}

// Use the native player for browsers without WebCodecs or WebGL.
export function seaFrames(video, notify, handheld, rewind) {
  const poster = new Map();
  const constrained = navigator.connection?.saveData ||
    /(^|-)2g$/.test(navigator.connection?.effectiveType || '');
  let controller, url, variant, frames, film, failed = false;
  let native = !globalThis.VideoDecoder || !globalThis.EncodedVideoChunk;
  let decoded = -1, seeking = false, target = 0, visible = false;
  let pending = 0, usingVideo = false;
  let preview = null, resting = 0, lastStep = 0;
  let lastPose = null, position = -1, direction = 0, settle = 0;
  function resetPose() {
    clearTimeout(settle);
    settle = 0;
    lastPose = null;
    position = -1;
    lastStep = 0;
    direction = 0;
  }
  function stopRush() {
    clearTimeout(resting);
    resting = 0;
    preview = null;
  }
  const stops = [0,84,192,256,300,327];

  function still(i) {
    if (!poster.has(i)) {
      const image = new Image();
      poster.set(i, image);
      image.decoding = 'async';
      image.onload = () => { if (visible) notify(); };
      image.src = new URL('swell-' + i + '.webp', import.meta.url);
    }
    const image = poster.get(i);
    return image.complete && image.naturalWidth ? image : null;
  }

  function ready() {
    if (frames || !url || video.seeking || video.readyState < 2) return;
    decoded = Math.round(video.currentTime * 24);
    seeking = false;
    if (visible) notify();
  }
  video.addEventListener('loadeddata', ready);
  video.addEventListener('seeked', ready);
  video.addEventListener('error', () => {
    if (url && video.error) { failed = true; release(); notify(); }
  });

  function release() {
    stopRush();
    resetPose();
    rewind?.clear();
    clearTimeout(pending);
    frames?.close();
    frames = film = null;
    controller?.abort();
    controller = null;
    if (url) {
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
      url = null;
    }
    usingVideo = false;
    variant = null;
    seeking = false;
    decoded = -1;
  }

  // The offline build stores the selected movie inline. Parsing a multi-MB
  // data URL through fetch can stall scroll. Decode aligned base64 blocks in
  // short turns and keep the remote build on its low priority fetch path.
  async function readSource(input,signal) {
    if(typeof input!=='string'||!input.startsWith('data:video/mp4;base64,')){
      const response=await fetch(input,{signal,priority:'low'});
      if(!response.ok)throw Error('Film unavailable');
      // The two exports have a front-loaded index. Stream into the same
      // buffer used by the decoder. Keep the Blob path for other servers,
      // unsupported browsers and data saved by the offline build.
      const size=Number(response.headers.get('content-length'));
      if(native||!response.body?.getReader||response.headers.has('content-encoding')||
          !Number.isInteger(size)||size<4096||size>32*1024*1024)return response.blob();
      const reader=response.body.getReader(),bytes=new Uint8Array(size);
      let offset=0;
      while(!signal.aborted){
        const {value,done}=await reader.read();
        if(signal.aborted)return;
        if(done)break;
        bytes.set(value,offset);
        offset+=value.length;
        if(frames)frames.advance(offset);
        else if(!native&&offset>=4096){
          try{
            frames=frameWindow(bytes.buffer,notify,useVideo,handheld,offset);
            if(visible)notify();
          }catch{native=true}
        }
      }
      if(offset!==size)throw Error('Incomplete film');
      return bytes.buffer;
    }
    const blocks=[],step=262144;
    const yieldTurn=()=>globalThis.scheduler?.yield?.()||new Promise(r=>setTimeout(r,0));
    let start=performance.now();
    for(let at=input.indexOf(',')+1;at<input.length;at+=step){
      if(signal.aborted)return;
      const part=input.slice(at,at+step);
      if(Uint8Array.fromBase64)blocks.push(Uint8Array.fromBase64(part));
      else{
        const bytes=atob(part),raw=new Uint8Array(bytes.length);
        for(let i=0;i<bytes.length;i++)raw[i]=bytes.charCodeAt(i);
        blocks.push(raw);
      }
      if(performance.now()-start>2.1){await yieldTurn();start=performance.now()}
    }
    return new Blob(blocks,{type:'video/mp4'});
  }

  function useVideo() {
    native = true;
    frames = null;
    // If decoding failed mid-download, finish receiving the same movie
    // before handing it to the native player. Never fetch it a second time.
    if (!film || video.hasAttribute('src')) return;
    url = URL.createObjectURL(film instanceof Blob ? film : new Blob([film],{type:'video/mp4'}));
    film = null;
    video.muted = true;
    video.src = url;
    video.preload = 'auto';
    video.load();
    if (visible) notify();
  }

  async function load(name) {
    const request = new AbortController();
    controller = request;
    variant = name;
    try {
      const source=await readSource(new URL('current-' + name + '.mp4', import.meta.url),request.signal);
      if (request.signal.aborted) return;
      film=source;
      if (!native && !frames) {
        try {
          const bytes = source instanceof Blob ? await source.arrayBuffer() : source;
          if (request.signal.aborted) return;
          film=bytes;
          frames = frameWindow(bytes, notify, useVideo, handheld);
        } catch { if (request.signal.aborted) return; }
      }
      if (!frames) useVideo();
      else if (visible) notify();
    } catch (error) {
      if (request.signal.aborted) return;
      failed = true;
      release();
    }
  }

  function warm(aspect) {
    if (pending) { clearTimeout(pending); pending = 0; }
    if (!poster.size) stops.forEach(still);
    const name = aspect <= .75 ? 'tall' : 'wide';
    if (constrained || failed || variant === name) return;
    if (variant) release();
    load(name);
    rewind?.warm(name);
  }

  function hide(immediate = false) {
    visible = false;
    if (lastPose) resetPose();
    if (!variant) return;
    if (immediate) release();
    else if (!pending) pending = setTimeout(release, 30000);
  }

  // A seek is issued only after the renderer has consumed the last decoded frame.
  function seek(rendered, hold) {
    if (hold) return;
    if (frames) {
      if (!rendered) { frames.close(); useVideo(); }
      return;
    }
    if (!visible || !url || seeking || decoded < 0 || target === decoded) return;
    seeking = true;
    video.currentTime = Math.min(target / 24 + .001, video.duration - .002);
  }

  // The tower still covers the final group. Prime it before the first
  // reverse exposure, including after a deep link or decoder eviction.
  function prepareReturn() {
    if (preview) stopRush();
    if (lastPose) resetPose();
    visible = true;
    if (!frames && !url) return;
    target = stops[stops.length-1];
    if (frames) frames.sample(target);
    else seek(true);
  }

  function sample(frame, swiping) {
    if (!handheld) return movie(frame);
    if (!visible || Math.abs(frame-position)>35) resetPose();
    if (frame !== position) {
      if (settle) { clearTimeout(settle); settle=0; }
      direction = position < 0 ? 0 : Math.sign(frame-position);
      position = frame;
    }
    const next = pick(frame, swiping);
    const index = next.frame + (next.blend || 0);
    // A decoded frame can be behind the finger when the swipe reverses.
    // Keep the *painted* texture rather than flashing a later cached pose.
    // Never retain a VideoFrame owned by the decoder's moving window.
    // A sheet uses whole frames. Let the full-resolution blend replace
    // that same frame even when rounding put the sheet half a frame ahead.
    const upgrade = lastPose?.source.page && next.fresh && index >= 0 &&
      Math.round(index) === lastPose.index && lastPose.index === Math.round(frame);
    if (!upgrade && lastPose && direction && (index < 0 || (index-lastPose.index)*direction < -.01)) {
      if (!settle && !swiping) settle = setTimeout(() => {
        settle = direction = 0;
        notify();
      }, 125);
      return lastPose.source;
    }
    if (settle) { clearTimeout(settle); settle = 0; }
    if (index >= 0 && (next.fresh || next.page)) {
      const source = next.page ? {...next,hold:false}
        : {reuse:true,frame:next.frame,blend:next.blend};
      lastPose = {index,source};
    }
    return next;
  }

  function pick(frame, swiping) {
    const n = Math.round(frame);
    if (n < 78) {
      if (preview) stopRush();
      return movie(frame);
    }
    const step = target-n;
    const pose = rewind?.get(n,direction>0);
    if (step) {
      // Three frames in one refresh can be a fling or a slow, expensive
      // paint. Only use the small sheets if the playhead is moving fast.
      const now = performance.now(), elapsed = Math.min(64, now-lastStep);
      lastStep = now;
      if (pose && Math.abs(step) >= Math.max(3, elapsed * .12)) {
        clearTimeout(resting);
        // Restart the decoder even if the finger stays on the glass. A
        // one-frame step must not keep extending the preview indefinitely.
        resting = setTimeout(() => { resting = 0; notify(); }, 90);
      }
    }
    if (!resting && !preview) return movie(frame);
    if (!pose) {
      const source = movie(frame);
      // A slow connection can leave a hole between sheets. Do not flash
      // an old poster or a frame from before the fling while seeking.
      if (preview && rewind.get(preview.frame) && n <= preview.frame &&
          preview.frame-n < 30 && (!source.fresh || source.frame < 0 || source.frame > preview.frame)) {
        return preview;
      }
      stopRush();
      return source;
    }
    preview = pose;

    // Prime the group just before the first sheet while returning. The
    // spray and the film can both hold that sheet until the decoder arrives.
    if (step > 0 && n < 112 && swiping && frames) frames.sample(77);
    if (!resting) {
      const source = movie(frame);
      if (source.fresh && Math.round(source.frame+(source.blend||0)) === n) {
        stopRush();
        return source;
      }
      return pose;
    }
    target = n;
    visible = true;
    return {...pose, hold:true};
  }

  function movie(frame) {
    const moving = visible && Math.abs(target-frame) < 35;
    visible = true;
    target = Math.round(frame);
    if (frames) {
      const sample = frames.sample(frame);
      if (sample) return sample;
    }
    // On native seeking, keep the last frame through continuous movement.
    // Do not alternate between the six posters and the movie as it catches up.
    usingVideo = decoded >= 0 && ((moving && usingVideo) || Math.abs(decoded-target) <= 18);
    if (usingVideo) {
      return {image:video, frame:decoded, fresh:!seeking && video.readyState >= 2};
    }
    // Never blend two silhouettes while catching up with a large wheel jump.
    let gap = Infinity, image;
    for (const i of stops) {
      const candidate = still(i);
      if (candidate && Math.abs(target - i) < gap) {
        image = candidate; gap = Math.abs(target - i);
      }
    }
    return {image, frame:-1, fresh:true};
  }
  return {warm, hide, sample, seek, prepareReturn};
}
