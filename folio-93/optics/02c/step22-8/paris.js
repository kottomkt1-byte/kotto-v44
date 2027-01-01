// The rim was measured at 1/64-width intervals on frame 34 of the portrait master.
const rim=[683,672,661,648,636,624,614,597,585,571,558,545,533,523,513,504,
 495,487,479,472,465,459,453,448,442,437,433,428,424,421,417,414,411,
 408,406,404,402,401,400,398,397,396,396,396,396,397,398,399,400,401,
 403,405,406,408,410,414,417,420,425,428,434,438,444,449,455];
// The reader and studio still meet at 205. Spend most of the seven
// still units on the approach to the arch instead. The original title,
// controls, full-speed player, and every preceding cut are unchanged.
export const filmEnd=205;
const first=85,focus=97,release=102,screen=115;
const fps=24,reflection=34/fps;
const clamp=x=>Math.min(1,Math.max(0,x));

// Re-evaluate object-fit:cover in the actual sticky area, including browser chrome.
function aperture(stage,phone){
 const {clientWidth:w,clientHeight:h}=stage;
 const px=n=>Math.round(n*devicePixelRatio)/devicePixelRatio;
 if(!phone){
  // Keep the paper boundary between the first two words on both lines.
  const factor=Math.min(1,h/w*1.797);
  const edge=8.35+17.2*factor;
  return {
   x:px(w*.16),y:0,
   masks:['ellipse(38% 68% at 143% 50%)','ellipse(63% 91.6% at '+(edge+63)+'% 45.5%)','ellipse(112% 120% at 96% 52%)']
  };
 }
 const s=Math.max(w/1080,h/1920);
 const dx=(w-1080*s)/2,dy=(h-1920*s)/2;
 const y=px(Math.max(h*.1575,h*.36-(396*s+dy)));
 const contour=()=>{
  const points=rim.map((v,i)=>{
   const x=(i/64*1080*s+dx)*100/w;
   const top=(y+(v+2)*s+dy)*100/h;
   return x.toFixed(4)+'% '+top.toFixed(4)+'%';
  });
  return 'polygon('+points.join(',')+',100% 200%,0% 200%)';
 };
 return {x:0,y,contour:contour()};
}

export function compose(tl,stage,phone){
 let geo=aperture(stage,phone);
 // References are shared by all three keyframes, refreshed only on resize.
 tl.addLabel('letter',80).addLabel('open',first).addLabel('reflection',focus)
  .addLabel('release',release).addLabel('cinema',screen)
  .from('.w-colophon',{autoAlpha:0,duration:4.5},63)
  .from('.p-head .p-chapter',{opacity:0,duration:3.3},63.6)
  .from('.p-head p',{opacity:0,y:22,duration:3.6},63.6)
  .from('.p-pledge',{opacity:0,y:22,duration:5.8},66.7)
  .to('.p-binding',{xPercent:phone?0:-12,yPercent:phone?-15:0,opacity:0,duration:10.2},'open+=.96')
  .to('.p-projection',{xPercent:phone?-8:-23,yPercent:phone?-16:0,opacity:.75,duration:15.12},'open')
  .to('.p-head',{opacity:0,yPercent:-21,duration:7.56},'open')
  .to('.p-pledge',{y:()=>-(phone? .2035:.142)*stage.clientHeight,scale:phone?1:1.37,
   transformOrigin:'0% 50%','--a':phone?0:.53,'--b':phone?0:.245,duration:12},'open')
  .set('.p-lens',{x:()=>geo.x,y:()=>geo.y},0);
 // Translate the fixed contour and compensate its contents. Keep all 65
 // measured points, without recalculating an inherited polygon every frame.
 if(phone){
  tl.set('.p-rim',{'--lens-edge':()=>geo.contour,yPercent:85},0)
   .set('.p-window',{yPercent:-85},0)
   .to('.p-rim',{yPercent:0,duration:12},'open')
   .to('.p-window',{yPercent:0,duration:12},'open')
   .to('.p-rim',{yPercent:-85,duration:13},'release')
   .to('.p-window',{yPercent:85,duration:13},'release');
 }else{
  tl.fromTo('.p-mask',{clipPath:()=>geo.masks[0]},{clipPath:()=>geo.masks[1],duration:12},'open')
   .to('.p-mask',{clipPath:()=>geo.masks[2],duration:13},'release');
 }
 tl.to('.p-lens',{x:0,y:0,duration:8.4,ease:'power1.inOut'},'release')
  .to('.p-pledge',{opacity:0,y:()=>-(phone? .25:.2)*stage.clientHeight,duration:7.08},'release')
  .set('.w-colophon',{visibility:'hidden'},'cinema')
  .set('.w-join',{autoAlpha:1},filmEnd);
 const measure=()=>{geo=aperture(stage,phone)};
 ScrollTrigger.addEventListener('refreshInit',measure);
 return ()=>ScrollTrigger.removeEventListener('refreshInit',measure);
}

export function createFilm(section,tall){
 const shell=section.querySelector('.w-join');
 const find=s=>shell.querySelector(s);
 const video=find('#paris'),link=find('.p-original'),surface=find('.p-surface');
 const menu=document.getElementById('navigation'),toggle=find('.p-toggle'),wide=find('.p-wide');
 const range=find('input'),line=find('.p-track i'),shade=find('.p-shade');
 const inverse=section.querySelector('.p-letter').cloneNode(true);
 inverse.classList.add('p-reverse');
 inverse.setAttribute('aria-hidden','true');
 const windowPlane=document.createElement('div');
 windowPlane.className='p-plane p-window';
 windowPlane.append(find('.p-lens'),inverse);
 find('.p-mask').append(windowPlane);
 if(!window.gsap||!window.ScrollTrigger){
  link.href=tall.matches?video.dataset.tall:video.dataset.wide;
  return;
 }
 const heading=gsap.timeline({paused:true,defaults:{ease:'power2.out'}})
  .fromTo(find('.p-light'),{opacity:0},{opacity:1,duration:.8},0)
  .fromTo([...shell.querySelectorAll('.p-chapter,#showtitle span,#showtitle strong')],
    {opacity:0,yPercent:35},{opacity:1,yPercent:0,stagger:.08,duration:.74},.07);
 let covered=false,live=false,visible=false,ended=true,playingZone=false,wantsPlay=false;
 let frameHandle=0,sequence=0,scrubTime=0,hasIntro=false,pendingTime=0;
 let loading=false,pausedByUser=false,clock=0,previewing=false;
 // Positions follow the actual cuts in both 24 fps masters. The extra
 // distance belongs to the film only, keeping the letter and lens registered.
 const shots=['lens','gold','portrait','macro','window'];
 const archEnd=202.8;
 const cuts=[[115,34],[125,42],[141,90],[167,200],[175,212],[186,250],[archEnd,299]];
 const plates=[...shell.querySelectorAll('.p-cue')];
 const imageStage=find('.p-lens');
 const shotAt=t=>t<42/fps?0:t<90/fps?1:t<200/fps?2:t<250/fps?3:4;
 function frameAt(pos){
  for(let i=1;i<cuts.length;i++){
   const [b,y]=cuts[i], [a,x]=cuts[i-1];
   if(pos<b)return Math.floor(x+(pos-a)*(y-x)/(b-a));
  }
  return 299;
 }
 let lastPos=null,idle=0,following=false,queued=-1;
 let handoff=null;
 // Use the same bytes for the full-resolution scroll surface and the player.
 // Only the player owns timed playback, pause, replay and native fullscreen.
 const plane=document.createElement('canvas');
 plane.className='p-motion';
 plane.setAttribute('aria-hidden','true');
 const sink=plane.getContext('bitmaprenderer',{alpha:false});
 video.after(plane);
 let canBuffer=!!(sink&&window.Worker&&window.VideoDecoder&&window.VideoFrame?.prototype.copyTo&&window.createImageBitmap)
   &&!new URLSearchParams(location.search).has('native');
 let pathLoaded='',blob=null,objectURL='',downloading=false,reader=null;
 let aim=-1,shown=-1,turn=0,lastDir=0,expiry=0,trim=0,guard=0,seekTimer=0,nextSeek=0;
 let sent=-1,sentTurn=-1,approaching=false;
 // Match the worker's reflection, editorial cuts and final still.
 // Across a cut the correct shot takes precedence over numerical distance.
 const segment=n=>n<34?0:n<42?1:n<90?2:n<200?3:n<212?4:n<250?5:n<299?6:7;
 // Ready bitmaps avoid a worker round trip on the first reverse frame of
 // each cut. Transfer consumes the bitmap. Keep at most six, never a queue.
 const junctions=new Map();
 let enabled=false,armed=false,fromEnd=false,back=false;
 const forwardKeys=[42,90,117,144,171,200],reverseKeys=[39,84,198,210,249,290];
 const nearWindow=[250,...reverseKeys.slice(1)];
 let reserved=forwardKeys;
 function reserve(reverse,tail){
  const windowCut=reverse&&!ended&&lastDir>=0&&aim>=196&&aim<250;
  const next=reverse?(windowCut?nearWindow:reverseKeys):forwardKeys;
  if(next!==reserved||reverse!==back){
   reserved=next;
   back=reverse;
   for(const [n,item] of junctions){
    if(!reserved.includes(n)){
     item.raster.close();junctions.delete(n);
    }
   }
  }
  reader.postMessage({enable:true,armed,tail,back,windowCut});
 }
 function releaseJunctions(){
  for(const item of junctions.values())item.raster.close();
  junctions.clear();armed=back=false;
 }
 function prepareFilm(t){
  if(!reader||covered||document.hidden||!live)return;
  const arm=t>=52,tail=t>=182,reverse=t>=172||back&&t>117;
  if(!enabled||arm&&!armed||tail&&!fromEnd||armed&&reverse!==back){
   enabled=true;armed=armed||arm;
   reserve(reverse,tail);
  }
  if(tail)fromEnd=true;
  else if(!ended)fromEnd=false;
 }
 function paint(n,raster){
  if(plane.width!==raster.width||plane.height!==raster.height){
   plane.width=raster.width;plane.height=raster.height;
  }
  sink.transferFromImageBitmap(raster);
  shown=n;plane.dataset.n=n;
  if(shell.dataset.bridge)delete shell.dataset.bridge;
  if(!showing()||shell.classList.contains('p-hold-end')){
   shell.classList.remove('p-hold-end');
   shell.classList.add('p-buffered','p-decoded');
  }
  frameCrop(n/fps);
  clearTimeout(guard);guard=0;
 }
 function showJunction(n){
  // Rotate the same six native-size slots. Before the end, use three
  // for the long portrait. Never step ahead of the requested position.
  const key=segment(n);
  let match;
  if(lastDir<0){
   if(segment(shown)===key)return;
   for(const q of junctions.values()){
    if(segment(q.n)===key&&q.n>=n&&q.n-n<=16&&(!match||q.n<match.n))match=q;
   }
  }else if(key!==segment(shown)||key===3&&n-shown>=6){
   // The first frame of gold, portrait and macro is ready before the
   // crossing. Do not toggle the fallback picture for a single refresh.
   for(const k of (key===6?nearWindow:forwardKeys)){
    if((key!==6||k===250)&&segment(k)===key&&k<=n&&k>shown&&n-k<=16&&junctions.has(k))match=junctions.get(k);
   }
  }
  if(!match)return;
  junctions.delete(match.n);
  try{
   paint(match.n,match.raster);
   reader.postMessage({used:match.n});
  }catch{match.raster.close()}
 }
 // On a cold seek the decoder may not yet have an exposure for this
 // cut. Bridge only a wrong cut, with the original lossless, full-size
 // plate already included in the page. Never cover a correct film frame.
 const bridges=[find('.p-start img'),...plates.map(p=>p.querySelector('img')),find('.p-end img')];
 let bridgeTimer=0,bridgeShot=-1;
 function bridge(i,immediate=false){
  if(!playingZone||!following||ended||!visible||covered)return;
  // A warm decoder normally crosses the cut on the next refresh. A
  // start-of-shot photograph flashed here would jump backwards on return.
  if(!immediate&&(showing()||shell.classList.contains('p-decoded'))){
   if(bridgeTimer&&bridgeShot===i)return;
   clearTimeout(bridgeTimer);bridgeShot=i;
   bridgeTimer=setTimeout(()=>{
    bridgeTimer=0;
    if(queued>=0&&shotAt(queued)===i)bridge(i,true);
   },95);
   return;
  }
  // At the end of the macro the window fills the frame. During a cold
  // reverse, the start-of-shot still would flash a wide black rim before
  // the close-up is ready. Retain the matching window until the first
  // original close-up arrives or the aperture is wide enough again.
  if(lastDir<0&&i===3&&aim>=236&&shell.dataset.bridge==='window'){
   fallback(4);return;
  }
  if(showing()&&shotAt(shown/fps)===i)return;
  if(!showing()&&!shell.classList.contains('p-hold-end')&&shell.classList.contains('p-decoded')&&shotAt(video.currentTime)===i)return;
  const img=bridges[i];
  if(!img?.complete||!img.naturalWidth)return;
  if(shell.dataset.bridge===shots[i]&&!showing())return;
  shown=-1;
  shell.classList.remove('p-buffered','p-hold-end','p-decoded');
  shell.dataset.bridge=shots[i];
  fallback(i);
  frameCrop(queued);
 }
 const showing=()=>shell.classList.contains('p-buffered');
 function keep(){
  clearTimeout(trim);clearTimeout(expiry);
 }
 function asleep(){
  keep();clearTimeout(guard);guard=0;
  reader?.terminate();reader=null;sent=sentTurn=-1;enabled=fromEnd=false;releaseJunctions();
 }
 function park(){
  keep();
  if(!reader)return;
  // Away from the film, release the dense cache first. The compressed
  // master belongs to the player and is reusable after a long absence.
  // Keep the cut anchors on return without retaining an entire group
  // once the next chapter has started painting its own surfaces.
  trim=setTimeout(()=>{releaseJunctions();reader?.postMessage({trim:true})},
   tall.matches?3800:11000);
  expiry=setTimeout(()=>{if(!downloading&&sent<0)asleep()},45000);
 }
 function releasePlane(){
  turn++;aim=shown=sent=sentTurn=-1;lastDir=0;
  shell.classList.remove('p-buffered');
  clearTimeout(guard);guard=0;
  reader?.postMessage({n:-1,rev:turn});
  park();
 }
 function abandon(){
  canBuffer=false;
  asleep();
  if(downloading){downloading=false;video.src=pathLoaded}
  if(following)resolveSeek();
  else if(previewing)scrub();
 }
 function stopBuffer(){
  clearTimeout(seekTimer);nextSeek=0;
  downloading=false;
  asleep();releasePlane();
  if(objectURL)URL.revokeObjectURL(objectURL);
  objectURL='';blob=null;pathLoaded='';
 }
 function wake(edge){
  if(!canBuffer||reader||document.hidden||!live)return;
  try{
   const task=reader=new Worker(new URL('./paris-worker.js?v=film-1',import.meta.url));
   task.onerror=e=>{e.preventDefault();if(reader===task)abandon()};
   task.onmessage=({data})=>{
    if(reader!==task){data.raster?.close();return}
    if(data.fallback){abandon();return}
    if(data.junction!=null){
     if(!armed){data.raster.close();return}
     const key=data.junction;
     if(!reserved.includes(key)){data.raster.close();return}
     junctions.get(key)?.raster.close();
     junctions.set(key,{n:data.junction,raster:data.raster});
     return;
    }
    if(data.master){
     downloading=false;
     blob=data.master;
     video.src=objectURL=URL.createObjectURL(blob);
     if(live&&visible&&!covered&&!wantsPlay&&!ended&&aim!==-1)send(aim);
     else park();
     return;
    }
    const {n,raster,rev}=data;
    const valid=live&&visible&&!document.hidden&&!covered&&!ended&&!wantsPlay&&rev===turn&&aim>=0&&
     (following||previewing)&&segment(n)===segment(aim)&&
     (shown<0||segment(shown)!==segment(aim)||Math.abs(n-aim)<Math.abs(shown-aim))&&Math.abs(n-aim)<=16;
    if(valid){
     try{
      paint(n,raster);
     }catch{abandon();return}
    }else raster.close();
    // A rejected frame was never on screen. Acknowledge the real surface
    // and park an inactive target rather than retrying a hidden bitmap.
    if(rev===turn&&(!visible||document.hidden||covered||ended||wantsPlay||!following&&!previewing)){
     sent=-1;task.postMessage({n:-1,rev:++turn});
    }
    task.postMessage({ack:true,rev,displayed:shown});
   };
   task.postMessage({format:tall.matches?'Mobile':'PC',edge,blob,
    // Preload bytes without competing with the visit or search for
    // decoder surfaces. The writing timeline starts the first group.
    defer:!edge&&!visible,
    url:blob?null:new URL(pathLoaded,document.baseURI).href,
    medium:tall.matches&&navigator.deviceMemory>=4,limited:tall.matches||(navigator.deviceMemory||8)<6});
  }catch{abandon()}
 }
 // No response-body reads or chunk clones on the UI thread. A change
 // of orientation terminates the owning worker and its network request.
 function setMedia(path){
  stopBuffer();
  pathLoaded=path;
  if(video.hasAttribute('src'))video.removeAttribute('src');
  if(!canBuffer||navigator.connection?.saveData||!live||document.hidden){
   video.src=path;return;
  }
  downloading=true;
  wake(covered?299:0);
 }
 function send(n){
  if(!canBuffer||document.hidden||covered||!visible||(!following&&!previewing))return;
  if(!reader&&blob)wake(n>=150?299:0);
  if(!reader)return;
  keep();
  try{
   if(following&&!wantsPlay&&!ended){
    showJunction(n);
    if(lastDir<0||shell.dataset.bridge||showing()&&shotAt(shown/fps)!==shotAt(n/fps))bridge(shotAt(n/fps));
   }
   if(sent!==n||sentTurn!==turn){
    reader.postMessage({n,rev:turn,displayed:shown});
    sent=n;sentTurn=turn;
   }
   if(!guard&&shown<0&&!downloading)guard=setTimeout(abandon,2200);
  }catch{abandon()}
 }
 function buffer(t){
  if(!canBuffer||!pathLoaded)return false;
  const n=Math.max(0,Math.min(299,Math.floor(t*fps+.001)));
  if(n===sent&&turn===sentTurn&&n===aim&&showing()&&reader)return true;
  if(n!==aim){
   if(reader&&back&&reserved===nearWindow&&lastDir<0&&n<212)reserve(true,false);
   const d=aim<0&&fromEnd?-1:Math.sign(n-aim);
   if(lastDir!==d)turn++;
   lastDir=d;aim=n;
  }
  send(n);
  return canBuffer;
 }
 function prepare(edge){
  if(!live||!canBuffer||navigator.connection?.saveData||document.hidden||wantsPlay)return;
  if(pathLoaded!==source())load(0);
  if(!reader&&blob)wake(edge);
  if(reader&&aim<0){reader.postMessage({edge});park()}
 }
 // Preflight from the writing chapter and again from the room below it.
 // No scroll listener and no geometry reads on each animation frame.
 const vicinity=new IntersectionObserver(entries=>{
  approaching=entries.at(-1).isIntersecting;
  if(approaching)prepare(entries.at(-1).boundingClientRect.top<0?299:0);
 },{rootMargin:Math.round(innerHeight*1.5)+'px 0px '+Math.round(innerHeight*(tall.matches?3.6:5.2))+'px'});
 vicinity.observe(section);

 function scrubNative(t){
  if(video.readyState<1||video.seeking||Math.abs(video.currentTime-t)<=.5/fps)return;
  const now=performance.now();
  clearTimeout(seekTimer);
  if(nextSeek>now){
   seekTimer=setTimeout(()=>{if(following)resolveSeek();else if(previewing)scrub()},nextSeek-now+1);
   return;
  }
  nextSeek=now+1000/fps;
  seek((Math.floor(t*fps+.001)+.25)/fps);
 }
 function frameCrop(t){
  if(!tall.matches)return;
  const pan=clamp((t-8)/1.08);
  const x=t<3.75?50:100-50*pan*pan*(3-2*pan);
  const pos=x.toFixed(2)+'%';
  if(imageStage.style.getPropertyValue('--framing')!==pos)imageStage.style.setProperty('--framing',pos);
 }

 let crossed=null;
 function cancelCrossing(){
  if(crossed)cancelAnimationFrame(crossed.id);
  crossed=null;
 }
 function releaseScroll(){
  cancelCrossing();
  clearTimeout(bridgeTimer);bridgeTimer=0;
  clearTimeout(seekTimer);
  handoff=null;
  clearTimeout(idle);cancelAnimationFrame(settle);
  following=false;
  queued=-1;
 }
 function fallback(i){
  if(shell.dataset.cue!==shots[i])shell.dataset.cue=shots[i];
  if(showing()||shell.classList.contains('p-decoded'))return;
  const img=plates[i-1]?.querySelector('img');
  if(img&&(!img.complete||!img.naturalWidth)){
   if(img.loading==='lazy')img.loading='eager';
   if(!img.dataset.queued){
    img.dataset.queued='1';
    img.decode().then(()=>{
     delete img.dataset.queued;
     if(shell.dataset.cue===shots[i]&&img.naturalWidth){fallback(i);if(following&&queued>=0&&shotAt(queued)===i)bridge(i)}
    }).catch(()=>{});
   }
   return;
  }
  plates.forEach((el,k)=>{const hide=k!==i-1;if(el.hidden!==hide)el.hidden=hide});
 }
 function paintFrame(t){
  if(shell.dataset.bridge)delete shell.dataset.bridge;
  if(aim>=0||showing())releasePlane();
  shell.classList.remove('p-hold-end');
  const i=shotAt(t);
  fallback(i);
  shell.classList.add('p-decoded');
  showTime(t);
 }
 function resolveSeek(){
  if(!following||!playingZone||ended||queued<0)return;
  if(buffer(queued))return;
  if(lastDir<0||shell.classList.contains('p-hold-end')||shell.dataset.bridge)bridge(shotAt(queued));
  if(video.readyState>=2&&!video.seeking&&(!shell.dataset.bridge||shotAt(video.currentTime)===shotAt(queued))){
   if(shell.dataset.bridge)delete shell.dataset.bridge;
   shell.classList.add('p-decoded');
   if(showing())releasePlane();
   if(shotAt(video.currentTime)===shotAt(queued))shell.classList.remove('p-hold-end');
   frameCrop(video.currentTime);
  }
  scrubNative(queued);
 }
 function follow(pos){
  // A single delayed scroll update can jump directly from the
  // reflected lens to the portrait. In that case give the real hinge
  // exposure one short presentation, without queuing skipped positions.
  // Reversals, jumps into the next cut and player controls cancel it.
  if(crossed){
   if(pos>=crossed.to&&pos<164){crossed.to=pos;return}
   cancelCrossing();
  }
  if(following&&!handoff&&lastPos>=screen&&lastPos<125&&
     pos>=141&&pos<157&&visible&&canBuffer&&(junctions.has(42)||bridges[1]?.naturalWidth)){
   const cut=crossed={to:pos,started:performance.now(),id:0};
   const advance=()=>{
    if(crossed!==cut)return;
    if(performance.now()-cut.started<36){cut.id=requestAnimationFrame(advance);return}
    crossed=null;
    if(live&&following&&!covered&&visible&&!document.hidden)follow(cut.to);
   };
   cut.id=requestAnimationFrame(advance);
   pos=125.1;
  }
  if(lastPos!==null&&Math.abs(lastPos-pos)<.001)return;
  const entering=!playingZone;
  const previous=lastPos;
  const f=frameAt(pos);
  const direct=entering&&!hasIntro&&pos<125;
  let time=direct?0:f===299?duration():(f+.01)/fps;
  lastPos=pos;
  // A slight reverse wheel tick or the rebound of a finger must not
  // rewind a film that has been playing for several seconds on its own.
  if(entering)handoff=null;
  if(!entering&&!following&&(wantsPlay||ended||pausedByUser)&&clock>time){
   if(!handoff)handoff={pos:previous??pos,waiting:true};
   if(handoff.waiting){
    handoff.pos=Math.max(handoff.pos,pos);
    const slack=Math.max(.32,Math.min(2.6,(handoff.pos-screen)*.44));
    if(pos>handoff.pos-slack)return;
    handoff={pos:handoff.pos-slack,time:clock};
   }
  }
  if(handoff?.waiting)handoff=null;
  if(handoff){
   const a=handoff;
   // Meet the original registration at both ends of the scrub range.
   const q=pos<a.pos?(a.pos-pos)/Math.max(.001,a.pos-screen)
     :(pos-a.pos)/Math.max(.001,archEnd-a.pos);
   const target=pos<a.pos?reflection:duration();
   time=a.time+(target-a.time)*clamp(q);
   if(pos>=archEnd)handoff=null;
  }
  // A small scroll can stay on one 24 fps sample for several ticks.
  // Delay autoplay without redrawing the frame, updating the range or waking the worker.
  if(!entering&&following&&clock===time&&(ended||showing()&&aim===f)){schedulePlayback();return}
  if(entering||!following){
   pause();
   playingZone=true;
   wantsPlay=false;
   following=true;
   if(!video.error&&visible&&!navigator.connection?.saveData)load(time);
  }
  const i=shotAt(time);
  // Keep the last complete exposure visible until its replacement is ready.
  fallback(i);
  const wasEnded=ended;
  if(wasEnded&&playingZone&&shell.classList.contains('p-settled')&&time<duration())shell.classList.add('p-hold-end');
  ended=time>=duration();
  if(entering||wasEnded!==ended)state();
  showTime(time);
  queued=pendingTime=ended?duration()-1/fps:time;
  if(ended){
   if(shell.dataset.bridge)delete shell.dataset.bridge;
   clearTimeout(seekTimer);
   if(!wasEnded||showing()){
    releasePlane();
    // Prioritize the last groups immediately, including a direct jump.
    if(reader){fromEnd=true;armed=enabled=true;reserve(true,true)}
   }
  }else resolveSeek();
  schedulePlayback();
 }

 // A timer expiring while the compositor is still moving is not a pause.
 // Allow input and the scroll trigger to settle before waking the player.
 let touching=false,settle=0,scrollSerial=0;
 // Scroll has already been measured by ScrollTrigger. Reading scrollY
 // here after updating the progress range forces a layout for each frame.
 addEventListener('scroll',()=>{scrollSerial++},{passive:true});
 function schedulePlayback(){
  clearTimeout(idle);
  cancelAnimationFrame(settle);
  if(touching||!following||ended||pausedByUser||navigator.connection?.saveData||video.error)return;
  const serial=scrollSerial;
  idle=setTimeout(()=>{
   settle=requestAnimationFrame(()=>{
    settle=requestAnimationFrame(()=>{
     if(!following||!live||!playingZone||covered||pausedByUser||ended||touching||document.hidden)return;
     if(scrollSerial!==serial){schedulePlayback();return}
     const time=queued;
     releaseScroll();
     wantsPlay=true;
     if(Math.abs(time-video.currentTime)>.5/fps)seek(time);
     sync();
    });
   });
  },280);
 }
 function contact(e){
  touching=!!e.touches.length;
  if(following)schedulePlayback();
 }
 for(const name of ['touchstart','touchend','touchcancel'])
  window.addEventListener(name,contact,{passive:true,capture:true});

 const canPlay=()=>!covered&&playingZone&&(visible||document.fullscreenElement===shell)&&!menu.open&&!document.hidden;
 const source=()=>tall.matches?video.dataset.tall:video.dataset.wide;
 const duration=()=>Number.isFinite(video.duration)?video.duration:12.5;
 let clockDrawn=-1,lengthDrawn=-1,titleProgress=-1,lightOpacity=-1;
 const showTime=t=>{
  clock=t;
  const total=duration();
  const progress=clamp(t/total);
  if(clockDrawn!==t||lengthDrawn!==total){
   clockDrawn=t;lengthDrawn=total;
   if(!range.matches(':active'))range.value=String(t);
   line.style.transform='scaleX('+progress+')';
  }
  const hint=t.toFixed(1)+'초 / '+total.toFixed(1)+'초';
  if(range.getAttribute('aria-valuetext')!==hint)range.setAttribute('aria-valuetext',hint);
  if(!showing()&&(!following||!shell.classList.contains('p-decoded')))frameCrop(t);
  const cue=live?clamp((t-11.05)/.78):Number(ended);
  if(titleProgress!==cue){heading.progress(cue);titleProgress=cue}
  const opacity=playingZone?1-cue:0;
  if(opacity!==lightOpacity){shade.style.opacity=opacity;lightOpacity=opacity}
 };
 function state(){
  const playing=!video.paused&&!ended;
  const label=ended?'브랜드 필름 다시 재생':playing?'브랜드 필름 일시 정지':'브랜드 필름 재생';
  toggle.setAttribute('aria-label',label);
  surface.setAttribute('aria-label',label);
  shell.classList.toggle('p-playing',playing);
  shell.classList.toggle('p-settled',ended);
  shell.classList.toggle('p-screen',playingZone);
  shell.classList.toggle('p-fold',live&&!playingZone);
  document.body.classList.toggle('p-running',!covered&&playingZone&&!ended&&visible);
  if(ended&&find('.p-controls').contains(document.activeElement))surface.focus({preventScroll:true});
 }
 function stopTick(){
  if(!frameHandle)return;
  if(video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(frameHandle);
  else cancelAnimationFrame(frameHandle);
  frameHandle=0;
 }
 function tick(){
  if(frameHandle||video.paused||!canPlay())return;
  const draw=(now,frame)=>{
   frameHandle=0;
   if(!canPlay()||video.paused)return;
   if(!video.seeking)paintFrame(frame?.mediaTime??video.currentTime);
   tick();
  };
  frameHandle=video.requestVideoFrameCallback?video.requestVideoFrameCallback(draw):requestAnimationFrame(draw);
 }
 function pause(){
  sequence++;
  loading=false;
  stopTick();
  video.pause();
 }
 function load(time){
  const path=source();
  link.href=path;
  if(pathLoaded===path&&!video.error)return false;
  pause();
  shell.classList.remove('p-decoded','p-failed');
  video.muted=true;
  pendingTime=time;
  video.preload=canBuffer&&live&&!wantsPlay?'metadata':'auto';
  setMedia(path);
  return true;
 }
 function seek(t){
  pendingTime=t;
  if(video.readyState>=1&&Math.abs(t-video.currentTime)>.001)video.currentTime=t;
 }
 function resume(){
  if(!wantsPlay||!canPlay()||loading||!video.paused||ended)return;
  load(pendingTime);
  if(downloading)return;
  const id=++sequence;
  loading=true;
  video.play().catch(()=>{
   if(id!==sequence)return;
   wantsPlay=false;
   // Low power mode and autoplay policies leave a real play button available.
   state();
  }).finally(()=>{if(sequence===id)loading=false});
 }
 function sync(){
  if(!canPlay()){
   pause();
   if(reader&&(!visible||document.hidden)){
    if(sent>=0){sent=-1;reader.postMessage({n:-1,rev:++turn})}
    if(document.hidden&&!downloading)asleep();
    else park();
   }
  }
  else resume();
  state();
 }
 function toggleFilm(){
  const land=following?queued:-1;
  releaseScroll();
  if(land>=0&&!ended)seek(land);
  if(!playingZone)return;
  if(!video.paused&&!ended){
   wantsPlay=false;pausedByUser=true;pause();
  }else{
   if(ended||video.error){load(0);seek(0);showTime(0)}
   ended=false;wantsPlay=true;pausedByUser=false;
   resume();
  }
  state();
 }
 // Only seek one frame at a time. The video continues from the matching
 // reflection when the lens fills the viewport. A direct film link starts at zero.
 function scrub(){
  if(!playingZone&&!buffer(scrubTime))scrubNative(scrubTime);
 }
 function update(t){
  if(!live)return;
  // A fragment can land before the first observer callback. During a
  // refresh this playhead can also be transiently active off screen.
  if(t>0&&t<=filmEnd&&!visible)measureVisibility();
  if(t>32&&t<screen&&visible&&pathLoaded!==source()&&!navigator.connection?.saveData){
   load(0);
   for(const i of [find('.p-lens img'),find('.p-end img')])if(i){i.loading='eager';i.decode().catch(()=>{})}
   if(canBuffer&&t<first)buffer(0);
  }
  if(t>0)prepareFilm(t);
  // A few CSS pixels of touch recoil at the open lens must not reset
  // playback to the reflection, or toggle the video and poster each tick.
  if(playingZone&&t<screen&&t>screen-.32)return;
  if(t<screen){
   if(shell.dataset.bridge)delete shell.dataset.bridge;
   shell.classList.remove('p-hold-end');
   if(playingZone){
    releaseScroll();lastPos=null;
    pause();
    wantsPlay=pausedByUser=playingZone=ended=false;
    if(showing()||aim>=0)releasePlane();
    shell.classList.remove('p-decoded');fallback(0);
    state();
    showTime(0);
   }
   if(t>60&&t<first&&visible&&blob&&!reader)prepare(0);
   hasIntro=t>=first;
   scrubTime=Math.round(34*clamp((t-first)/(focus-first)))/fps;
   previewing=hasIntro&&t<focus-.2&&!video.error;
   if(visible&&previewing&&!navigator.connection?.saveData){
    if(pathLoaded!==source())load(scrubTime);
    scrub();
    if(!canBuffer&&video.readyState>=2&&!video.seeking)shell.classList.add('p-decoded');
   }else{
    if(showing()||aim>0||aim===0&&t<30)releasePlane();
    shell.classList.remove('p-decoded');
   }
   return;
  }
  follow(t);
 }
 function configure(enabled){
  if(live===enabled&&shell.classList.contains('p-live'))return;
  pause();
  releaseScroll();lastPos=null;fallback(0);
  if(shell.dataset.bridge)delete shell.dataset.bridge;
  if(!enabled||pathLoaded!==source())stopBuffer();
  shell.classList.remove('p-hold-end');
  live=enabled;
  if(live&&approaching)queueMicrotask(()=>prepare(covered?299:0));
  wantsPlay=pausedByUser=hasIntro=false;
  ended=playingZone=!live;
  shell.classList.add('p-live');
  shell.classList.remove('p-decoded');
  state();
  showTime(ended?duration():0);
 }
 video.addEventListener('loadedmetadata',()=>{
  range.max=String(duration());
  if(!canBuffer||(!following&&playingZone&&!ended))seek(playingZone?pendingTime:scrubTime);
  if(wantsPlay)resume();
 });
 video.addEventListener('seeked',()=>{
  if(!playingZone){
   if(previewing&&!canBuffer&&video.readyState>=2){
    releasePlane();shell.classList.add('p-decoded');scrub();
   }
   return;
  }
  if(following){resolveSeek();return}
  if(!ended&&!video.seeking&&(!wantsPlay||!video.requestVideoFrameCallback))paintFrame(video.currentTime);
 });
 video.addEventListener('playing',()=>{
  if(!canPlay()||!wantsPlay){pause();return}
  if(!video.seeking&&(!showing()||!video.requestVideoFrameCallback))paintFrame(video.currentTime);
  state();tick();
 });
 video.addEventListener('pause',()=>{stopTick();state()});
 video.addEventListener('ended',()=>{
  if(!playingZone||following||!video.ended)return;
  stopTick();
  fallback(4);
  wantsPlay=false;ended=true;
  showTime(duration());state();
 });
 video.addEventListener('error',()=>{
  releasePlane();wantsPlay=false;pause();
  if(playingZone){
   ended=true;
   showTime(duration());
  }
  shell.classList.remove('p-decoded');
  shell.classList.add('p-failed');
  state();
 });
 range.addEventListener('input',()=>{
  releaseScroll();
  const t=range.valueAsNumber;
  if(ended){ended=false;state()}
  load(t);seek(t);showTime(t);
 });
 find('.p-restart').addEventListener('click',replay);
 toggle.addEventListener('click',toggleFilm);
 surface.addEventListener('click',toggleFilm);
 wide.hidden=!(shell.requestFullscreen||video.webkitEnterFullscreen);
 wide.addEventListener('click',async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(shell.requestFullscreen)await shell.requestFullscreen();
   else video.webkitEnterFullscreen();
  }catch{if(video.webkitEnterFullscreen)video.webkitEnterFullscreen()}
 });
 document.addEventListener('fullscreenchange',()=>{
  const on=document.fullscreenElement===shell;
  wide.classList.toggle('p-exit',on);
  wide.setAttribute('aria-label',on?'전체 화면 종료':'전체 화면');
 });
 function measureVisibility(){
  const rect=shell.getBoundingClientRect();
  const height=Math.min(rect.bottom,innerHeight)-Math.max(rect.top,0);
  visible=height>0&&height>=Math.min(innerHeight,shell.offsetHeight)*.49;
  sync();
 }
 new IntersectionObserver(measureVisibility,{threshold:[0,.5]}).observe(shell);
 new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&approaching)prepare(covered?299:0);
  if(!document.hidden&&aim>=0&&!wantsPlay)send(aim);
  sync();
 });
 window.addEventListener('pagehide',()=>{touching=false;pause()});
 window.addEventListener('pageshow',sync);
 tall.addEventListener('change',()=>{
  link.href=source();
  if(live||!video.hasAttribute('src'))return;
  const t=playingZone?video.currentTime:scrubTime;
  load(t);
  if(!ended&&!pausedByUser)resume();
 });
 function snapshot(){
  return playingZone?{time:clock,wantsPlay:wantsPlay||(following&&!pausedByUser&&!ended),ended}:null;
 }
 function restore(saved){
  if(!playingZone)return;
  pause();
  releaseScroll();
  ended=saved.ended;
  fallback(shotAt(saved.time));
  wantsPlay=saved.wantsPlay;
  pausedByUser=!ended&&!wantsPlay;
  load(saved.time);
  seek(saved.time);
  showTime(saved.time);
  sync();
 }
 // The reader stays on screen while its next spread covers the film.
 // An intersection observer alone cannot tell when this surface is hidden.
 function cover(value){
  if(covered===value)return;
  if(value&&live){
   if(shell.dataset.bridge)delete shell.dataset.bridge;
   releaseScroll();
   releasePlane();lastPos=filmEnd;
   playingZone=ended=true;
   pausedByUser=wantsPlay=false;
   fallback(4);
   showTime(duration());
  }
  covered=value;
  shell.inert=value;
  sync();
 }
 function replay(){
  if(shell.dataset.bridge)delete shell.dataset.bridge;
  shell.classList.remove('p-hold-end');
  if(!playingZone)return;
  pause();
  releaseScroll();
  ended=pausedByUser=false;
  fallback(0);
  releasePlane();shell.classList.remove("p-decoded");
  wantsPlay=true;
  load(0);seek(0);showTime(0);
  measureVisibility();
 }
 return {configure,update,snapshot,restore,measureVisibility,cover,replay};
}
