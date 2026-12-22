// One paused decoder. Coalesce scroll input while the previous seek finishes.
// A local Blob makes seeking independent of HTTP range support on a private site.
export function seaFrames(video, notify) {
  const poster = new Map();
  const constrained = navigator.connection?.saveData ||
    /(^|-)2g$/.test(navigator.connection?.effectiveType || '');
  let controller, url, variant, failed = false;
  let decoded = -1, seeking = false, target = 0, visible = false;
  let pending = 0;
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
    if (!url || video.seeking || video.readyState < 2) return;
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
    clearTimeout(pending);
    controller?.abort();
    controller = null;
    if (url) {
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
      url = null;
    }
    variant = null;
    seeking = false;
    decoded = -1;
  }

  // The offline build stores the selected movie inline. Parsing a multi-MB
  // data URL through fetch can stall scroll. Decode aligned base64 blocks in
  // short turns and keep the remote build on its low priority fetch path.
  async function filmBlob(input,signal) {
    if(typeof input!=='string'||!input.startsWith('data:video/mp4;base64,')){
      const response=await fetch(input,{signal,priority:'low'});
      if(!response.ok)throw Error('Film unavailable');
      return response.blob();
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

  async function load(name) {
    const request = new AbortController();
    controller = request;
    variant = name;
    try {
      const blob=await filmBlob(new URL('current-' + name + '.mp4', import.meta.url),request.signal);
      if (request.signal.aborted) return;
      url = URL.createObjectURL(blob);
      video.muted = true;
      video.src = url;
      video.preload = 'auto';
      video.load();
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
  }

  function hide(immediate = false) {
    visible = false;
    if (!variant) return;
    if (immediate) release();
    else if (!pending) pending = setTimeout(release, 30000);
  }

  // A seek is issued only after the renderer has consumed the last decoded frame.
  function seek() {
    if (!visible || !url || seeking || decoded < 0 || target === decoded) return;
    seeking = true;
    video.currentTime = Math.min(target / 24 + .001, video.duration - .002);
  }

  function sample(frame) {
    const moving = visible && Math.abs(target-frame) < 35;
    visible = true;
    target = Math.round(frame);
    // Keep the previous decoded frame during a continuous mobile pan. A
    // temporary decoder backlog must not insert an unrelated poster frame.
    const coast = moving && document.documentElement.classList.contains('touch-film');
    if (decoded >= 0 && (coast || Math.abs(decoded - target) <= (moving ? 45 : 18))) {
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
  return {warm, hide, sample, seek};
}
