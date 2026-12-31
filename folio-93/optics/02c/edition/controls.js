// Only the preview page uses this film transport. Existing playback and
// reduced-motion preferences stay under the V44 controllers.
(() => {
 const video=document.getElementById('openingFilm');
 const outer=video.closest('.opening');
 const foot=outer.querySelector('.film-foot');
 const slider=foot.querySelector('input');
 const play=foot.querySelector('button');
 const line=foot.querySelector('.playline i');
 const clock=foot.querySelector('.time b');
 const label=t=>'00:'+String(Math.floor(t)).padStart(2,'0');
 let dragging=false,resume=false;
 function display(t){
  line.style.width=(100*t/9)+'%';
  const value=label(t);
  if(clock.textContent!==value)clock.textContent=value;
  if(!dragging)slider.value=t;
  slider.setAttribute('aria-valuetext',value+' / 00:09');
 }
 function sync(){
  if(!dragging)display(video.ended?9:video.currentTime);
 }
 for(const key of ['timeupdate','ended','loadedmetadata','seeked'])video.addEventListener(key,sync);
 const ready=()=>{
  slider.disabled=!video.readyState||outer.dataset.playback==='still';
  if(slider.disabled)display(0);
 };
 new MutationObserver(ready).observe(outer,{attributes:true,attributeFilter:['data-playback']});
 video.addEventListener('loadeddata',ready);
 ready();
 slider.addEventListener('pointerdown',e=>{
  dragging=true;resume=!video.paused;
  if(resume)play.click();
  slider.setPointerCapture(e.pointerId);
 });
 slider.addEventListener('lostpointercapture',()=>{
  dragging=false;
  if(resume&&slider.valueAsNumber<9){
   const go=()=>{if(!dragging&&outer.dataset.playback==='paused'&&!document.querySelector('dialog[open]'))play.click()};
   if(video.seeking)video.addEventListener('seeked',go,{once:true});
   else go();
  }
  resume=false;
 });
 slider.addEventListener('input',()=>{
  const t=slider.valueAsNumber;
  if(outer.dataset.playback==="ended"&&t<9){outer.dataset.playback="paused";play.setAttribute("aria-label","오프닝 이어 보기")}
  video.currentTime=t;
  display(t);
 });
 // Make the page's existing movement preference available in the shared menu.
 window.addEventListener('DOMContentLoaded',()=>{
  const hub=document.getElementById('folio-menu')?.shadowRoot;
  const close=hub?.querySelector('.dismiss');
  if(!close)return;
  const motion=document.getElementById('motion');
  const button=document.createElement('button');
  button.type='button';
  button.style.cssText='min-height:44px;margin-left:auto;margin-right:clamp(12px,3vw,42px);font-size:clamp(13px,1vw,17px);text-decoration:underline;text-underline-offset:.34em';
  const update=()=>{
   button.textContent=motion.title;
   button.disabled=motion.getAttribute('aria-disabled')==='true';
   if(button.disabled)button.textContent='동작 줄임';
  };
  button.addEventListener('click',()=>{motion.click();update()});
  close.before(button);update();
  new MutationObserver(update).observe(motion,{attributes:true});
  document.body.classList.add('edition-menu');
 });
})();
