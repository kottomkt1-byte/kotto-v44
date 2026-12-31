// The Blender frame numbers are one-based. Short GOPs and one outstanding
// seek keep reverse scrubbing responsive, even if several events arrive at once.
const marks = [1, 42, 80, 95, 144];
const url = path => new URL(path, import.meta.url).href;

export function createReel(projection, portrait) {
 const video = projection.querySelector('video');
 const format = portrait ? 'Mobile' : 'PC';
 const width = portrait ? 1080 : 1920;
 const height = portrait ? 1920 : 1080;
 // Extend only the outer wall and floor pixels of the current frame on
 // unusually tall screens. Never expose a reflected arch or a second chair.
 function edge(className, fraction) {
  const strip=document.createElement('canvas');
  strip.className=className;
  strip.width=width;
  strip.height=Math.round(height*fraction);
  projection.prepend(strip);
  const ctx=strip.getContext('2d',{alpha:false});
  return {strip,draw(src,y){
   ctx?.drawImage(src,0,y,width,strip.height,0,0,width,strip.height);
  }};
 }
 const top=edge('wall-end',.043),bottom=edge('floor-end',.023);
 let edges=null;
 const stills = marks.map((n,i) => ({
   frame:n, ready:false, href:url(i ? format+n+'.jpg' : '../paris/window-'+format+'.webp')
 }));
 let requested = 1, displayed = 0, started = false, disposed = false;
 let image = null, lastTransform = '', raf = 0;
 projection.style.width = width+'px';
 projection.style.height = height+'px';

 function showPlate() {
  if(disposed)return;
  const best = stills.reduce((prev, item) =>
   item.ready && Math.abs(requested - item.frame) < Math.abs(requested - prev.frame) ? item : prev,
   stills.find(s=>s.ready)||stills[0]);
  if(image !== best){
   image = best;
   projection.style.setProperty('--still', 'url("'+best.href+'")');
  }
  // Always retain the sharp render for a reading stop. The same plate stays
  // underneath while the browser catches up after a discontinuous jump.
  const held = best.ready && best.frame === requested;
  const visible = !held && displayed && !video.error && Math.abs(displayed-requested) <= 16;
  const source = visible ? video : best.ready ? best.img : null;
  const stamp = visible ? displayed : source;
  if(source && stamp!==edges){
   edges=stamp;
   top.draw(source,0);
   bottom.draw(source,height-bottom.strip.height);
  }
  projection.classList.toggle('live',Boolean(visible));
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

 function load() {
  if(started || disposed)return;
  started=true;
  // Load the nearest plates first on deep links.
  showPlate();
  for(const ref of stills.slice().sort((a,b)=>Math.abs(a.frame-requested)-Math.abs(b.frame-requested))){
   const img=ref.img=new Image();
   img.decoding='async';
   img.onload=()=>{ref.ready=true;showPlate()};
   img.src=ref.href;
  }
  if(navigator.connection?.saveData || !video.canPlayType('video/mp4'))return;
  video.addEventListener('loadedmetadata',queue);
  video.addEventListener('loadeddata',presented);
  video.addEventListener('seeked',presented);
  video.addEventListener('error',failed);
  video.preload='auto';
  video.src=url('salon-'+format+'.mp4');
  video.load();
 }

 function set(camera) {
  const t='translate3d('+camera.x+'px,'+camera.y+'px,0) scale('+camera.scale+')';
  if(lastTransform!==t){projection.style.transform=t;lastTransform=t}
  const target=Math.round(camera.frame);
  if(target===requested)return;
  requested=target;
  if(!started)return;
  showPlate();
  if(!video.error && video.hasAttribute('src'))queue();
 }
 function release(){
  disposed=true;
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
  top.strip.remove();bottom.strip.remove();
  projection.classList.remove('live');
  projection.style.removeProperty('--still');
 }
 return {load,set,release};
}
