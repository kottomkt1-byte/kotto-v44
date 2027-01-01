// The Blender frame numbers are one-based. Independent frames and one outstanding
// seek keep reverse scrubbing responsive, even if several events arrive at once.
const marks = [1, 42, 80, 95, 144];
const url = path => new URL('../mirrors/'+path, import.meta.url).href;

export function createReel(projection, portrait) {
 const video = projection.querySelector('video');
 const format = portrait ? 'Mobile' : 'PC';
 const movie = new URL('../step22-10/salon-'+format+'.mp4',import.meta.url).href;
 const width = portrait ? 1080 : 1920;
 const height = portrait ? 1920 : 1080;
 // Extend only the outer wall and floor pixels of the current frame on
 // unusually tall screens. Never expose a reflected arch or a second chair.
 function edge(className, fraction) {
  const strip=document.createElement('canvas');
  strip.className=className;
  const band=Math.round(height*fraction);
  strip.width=portrait?720:1440;
  strip.height=Math.ceil(band*strip.width/width);
  const trim=document.createElement('div');
  trim.className=className+' still-trim';
  trim.style.backgroundSize='100% '+(100*height/band)+'%';
  trim.style.backgroundPosition=className==='wall-end'?'top':'bottom';
  projection.prepend(strip,trim);
  const ctx=strip.getContext('2d',{alpha:false});
  return {strip,trim,band,draw(src,y){
   const w=src.videoWidth||src.naturalWidth||src.width;
   const ratio=(src.videoHeight||src.naturalHeight||src.height)/height;
   ctx?.drawImage(src,0,y*ratio,w,band*ratio,0,0,strip.width,strip.height);
  }};
 }
 const top=edge('wall-end',.043),bottom=edge('floor-end',.023);
 let edges=null,wall=true,floor=true;
 const stills = marks.map((n,i) => ({
   frame:n, ready:false, href:url(i ? format+n+'.jpg' : '../paris/window-'+format+'.webp')
 }));
 let requested = 1, displayed = 0, started = false, disposed = false;
 let image = null, lastTransform = '', raf = 0;
 let parked = true, settle = 0, dragging = false;
 const touch = matchMedia('(pointer:coarse)').matches;
 projection.style.width = width+'px';
 projection.style.height = height+'px';

 function parkAfterMotion(){
  clearTimeout(settle);
  if(!dragging&&!parked&&marks.includes(requested)){
   settle=setTimeout(()=>{parked=true;showPlate()},220);
  }
 }
 function down(){dragging=true;clearTimeout(settle)}
 function up(event){
  dragging=!!event.touches.length;
  parkAfterMotion();
 }
 if(touch){
  document.addEventListener('touchstart',down,{passive:true});
  document.addEventListener('touchend',up,{passive:true});
  document.addEventListener('touchcancel',up,{passive:true});
 }

 function drawEdges(source,n){
  if(wall)top.draw(source,0);
  if(floor)bottom.draw(source,height-bottom.band);
  edges=n;
 }

 function showPlate() {
  if(disposed)return;
  const best = stills.reduce((prev, item) =>
   item.ready && Math.abs(requested - item.frame) < Math.abs(requested - prev.frame) ? item : prev,
   stills.find(s=>s.ready)||stills[0]);
  // Do not switch to a different pose while the decoder is catching up.
  // Reserve the sharp plates for a matching reading stop, or a failed movie.
  const live = projection.classList.contains('live');
  // A bookmark is a resting state. While the movie is in motion keep
  // the last complete exposure on screen; a new target can arrive mid-seek.
  const held = best.ready && best.frame === requested && parked && (!displayed||displayed===requested||!live);
  const gap = Math.abs(displayed-requested);
  const leavingPlate=!live&&image?.ready&&displayed===image.frame&&requested!==displayed;
  const forward = image && (displayed-image.frame)*(requested-image.frame)>0;
  const advancing = forward && gap < Math.abs(requested-image.frame);
  const visible = !held && displayed && !leavingPlate && !video.error && (gap <= 16 || live || advancing);
  if(image !== best && (held || !image || !image.ready || (!reader && !video.hasAttribute('src')) || video.error)){
   image = best;
   projection.style.setProperty('--still', 'url("'+best.href+'")');
  }
  if(!visible)edges=null;
  else if(displayed!==edges)drawEdges(plane||video,displayed);
  if(live!==Boolean(visible))projection.classList.toggle('live',Boolean(visible));
 }

 function seek() {
  raf=0;
  if(disposed || video.error || video.readyState < 1 || video.seeking || displayed === requested)return;
  // Sample inside a frame to avoid an ambiguous boundary in WebKit.
  try { video.currentTime = (requested-1+.25)/24; }
  catch { projection.classList.remove('live'); }
 }
 function queue(){
  if(!raf && !disposed)raf=requestAnimationFrame(seek);
 }
 function presented(){
  if(disposed || video.seeking || video.readyState < 2)return;
  displayed = Math.min(144,1+Math.floor(video.currentTime*24));
  showPlate();
  if(displayed!==requested)queue();
 }
 function failed(){displayed=0;showPlate()}

 // A native video remains the fallback for WebKit, low-memory decoders,
 // blocked workers, and network failures. Never seek both pipelines.
 let reader=null,plane=null,watch=0,received=0,preparing=false;
 function deadline(){
  clearTimeout(watch);
  // Time a stalled transfer separately from a decoder which has already
  // received the target. A slow connection must not restart the download.
  watch=!preparing&&reader&&displayed!==requested?setTimeout(useVideo,received<requested?15000:4000):0;
 }
 function disposeReader(){
  clearTimeout(watch);
  reader?.terminate();
  reader=null;
  plane?.remove();
  plane=null;
  projection.classList.remove('decoded');
 }
 function useVideo(){
  if(disposed||video.hasAttribute('src'))return;
  disposeReader();
  displayed=0;
  edges=null;
  showPlate();
  video.addEventListener('loadedmetadata',queue);
  video.addEventListener('loadeddata',presented);
  video.addEventListener('seeked',presented);
  video.addEventListener('error',failed);
  video.preload='auto';
  video.src=movie;
  video.load();
 }
 function requestFrame(){
  if(!reader)return;
  reader.postMessage({n:requested});
  if(displayed===requested){clearTimeout(watch);watch=0}
  else if(!watch)deadline();
 }
 function useDecoder(){
  if(new URLSearchParams(location.search).has('native')||!window.Worker||!window.VideoDecoder||!window.createImageBitmap||!window.EncodedVideoChunk)return useVideo();
  try{
   plane=document.createElement('canvas');
   plane.className='salon-frame';
   plane.width=width;
   plane.height=height;
   const surface=plane.getContext('bitmaprenderer',{alpha:false});
   if(!surface)return useVideo();
   plane.addEventListener('contextlost',useVideo,{once:true});
   const task=reader=new Worker(new URL('../step22-10/frames.js?v=44.26',import.meta.url));
   task.onerror=e=>{e.preventDefault();useVideo()};
   task.onmessage=({data})=>{
    if(disposed||reader!==task){data.raster?.close();return}
    if(data.fallback)return useVideo();
    if(data.progress){received=data.progress;deadline();return}
    clearTimeout(watch);watch=0;
    const {n,raster}=data;
    // Do not bring a stale image back over a parked full-resolution still.
    if(displayed && Math.abs(n-requested)>=Math.abs(displayed-requested)){
     raster.close();
     task.postMessage({ack:true,displayed});
     return;
    }
    try{
     // A read from the displayed canvas can force WebKit to wait for
     // the compositor. Sample only the visible strips before transfer.
     drawEdges(raster,n);
     surface.transferFromImageBitmap(raster);
     displayed=n;plane.dataset.n=n;deadline();
     task.postMessage({ack:true,displayed});
     showPlate();
    }catch{useVideo()}
   };
   projection.classList.add('decoded');
   projection.append(plane);
   task.postMessage({url:movie,mirror:true,format,n:requested,prefetch:preparing});
   deadline();
  }catch{useVideo()}
 }

 // Receive compressed bytes during the film. The mirror decoder is
 // armed separately so that its priming never competes with the portrait.
 function prefetch(){
  if(disposed||started||preparing||navigator.connection?.saveData||!video.canPlayType('video/mp4'))return;
  preparing=true;
  useDecoder();
 }
 function load() {
  if(started || disposed)return;
  prefetch();
  preparing=false;started=true;
  if(reader){reader.postMessage({begin:true});deadline()}
  // Load the nearest plates first on deep links.
  showPlate();
  let pending=0;
  for(const ref of stills.slice().sort((a,b)=>Math.abs(a.frame-requested)-Math.abs(b.frame-requested))){
   const img=ref.img=new Image();
   img.decoding='async';
   img.onload=async ()=>{
    if(img.decode)await img.decode().catch(()=>{});
    if(disposed)return;
    ref.ready=true;showPlate();
   };
   setTimeout(()=>{if(!disposed)img.src=ref.href},pending);
   pending+=105;
  }
  if(reader&&requested!==1)requestFrame();
 }

 function set(camera,screenHeight) {
  const t='translate3d('+camera.x+'px,'+camera.y+'px,0) scale('+camera.scale+')';
  if(lastTransform!==t){projection.style.transform=t;lastTransform=t}
  const target=Math.round(camera.frame);
  // Avoid reading pixels back from the decoder for edges outside the viewport.
  const needTop=camera.y>0,needBottom=camera.y+height*camera.scale<screenHeight;
  const moved=wall!==needTop||floor!==needBottom;
  if(moved){wall=needTop;floor=needBottom;edges=null}
  if(target===requested){if(moved&&started)showPlate();return}
  requested=target;
  {
   parked=false;
   parkAfterMotion();
  }
  if(!started)return;
  showPlate();
  if(reader)requestFrame();
  else if(!video.error && video.hasAttribute('src'))queue();
 }
 function release(){
  disposed=true;
  disposeReader();
  clearTimeout(settle);
  document.removeEventListener('touchstart',down);
  document.removeEventListener('touchend',up);
  document.removeEventListener('touchcancel',up);
  cancelAnimationFrame(raf);
  video.removeEventListener('loadedmetadata',queue);
  video.removeEventListener('loadeddata',presented);
  video.removeEventListener('seeked',presented);
  video.removeEventListener('error',failed);
  for(const ref of stills) if(ref.img)ref.img.onload=null;
  if(video.hasAttribute('src')){
   video.removeAttribute('src');
   video.load();
  }
  top.strip.remove();bottom.strip.remove();top.trim.remove();bottom.trim.remove();
  projection.classList.remove('live');
  projection.style.removeProperty('--still');
 }
 return {prefetch,load,set,release};
}
