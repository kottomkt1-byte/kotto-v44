(() => {
 'use strict';
 const root=document.documentElement;
 const hero=document.querySelector('.opening');
 const film=hero.querySelector('video');
 const lines=hero.querySelectorAll('#intro span');
 const toggle=hero.querySelector('.film-toggle');
 const menu=document.getElementById('navigation');
 const theme=document.querySelector('meta[name="theme-color"]');
 const portrait=matchMedia('(max-aspect-ratio:9/10)');
 const track=()=> 'optics/02c/step22-10/'+(portrait.matches?'tall':'wide')+'.mp4';
 const labels={playing:'오프닝 일시 정지',paused:'오프닝 이어 보기',ended:'오프닝 다시 보기',still:'오프닝 재생'};
 let reduced=!root.dataset.film;
 let wantsPlay=!reduced, visible=true;
 let token=0, frameId, loadingTimer, lastTime=0;
 let onPaper=false;
 // Fragment navigation happens after the first intersection callback.
 // Do not start a full opening download behind an optical detail.
 let landing=!!document.querySelector('.lens-passage') &&
  ['#knowledge','#fitting','#rim','#hinge','#craft','#marketing','#search-intro','#search',
   '#writing-intro','#writing','#writing-proof','#writing-quote','#writing-lens','#paris-film','#studio','#refraction','#channels','#archive'].includes(location.hash);
 // IntersectionObserver sees the sticky hero even behind the marketing
 // section. Grant playback to a single visible section, including on Back.
 const onScreen=()=>visible && !landing && !onPaper && !document.hidden && !menu.open &&
   !document.body.classList.contains('on-visit');
 const state=key=>{
  if(hero.dataset.playback!==key)hero.dataset.playback=key;
  toggle.setAttribute('aria-label',labels[key]);
 };
 function tone(key){
  if(key && root.dataset.film===key)return;
  if(key)root.dataset.film=key;else delete root.dataset.film;
  theme.content=key==='dark'?'#0b0c0f':'#e6e5e3';
 }
 // Match the original Blender edit. The first encoded frame is numbered 1.
 function showLine(line,f,start,end){
  const t=Math.max(0,Math.min(1,(f-start)/(end-start)));
  const value=t*t*(3-2*t);
  if(line.style.getPropertyValue('--shown')===String(value))return;
  line.style.setProperty('--shown',value);
  line.style.setProperty('--rise',(1-value)**2*(portrait.matches ? .9 : 1.3)+'cqh');
 }
 // The visitor can turn the page before the edit reaches the white plate.
 // Keep the complete thought visible through that first wheel or touch.
 let complete=false;
 function reveal(f){
  showLine(lines[0],f,25,44);
  showLine(lines[1],f,103,125);
 }
 function onTurn(){
  if(!complete&&scrollY>=8){complete=true;reveal(125)}
 }
 window.addEventListener('scroll',onTurn,{capture:true,passive:true});
 function paint(time){
  lastTime=time;
  const f=1+30*time;
  tone(f<174?'dark':'light');
  // Change the crop only on camera cuts. Keep the full silhouette on the white plate.
  const shot=f<55?'hinge':f<103?'frame':f<179?'rim':'white';
  if(shot!==hero.dataset.shot)hero.dataset.shot=shot;
  toggle.style.setProperty('--remaining',Math.max(0,1-time/9));
  reveal(complete?125:f);
 }
 // Video frames drive both the type and the light/dark controls, including after a seek.
 function cancelTick(){
  if(film.cancelVideoFrameCallback)film.cancelVideoFrameCallback(frameId);
  else cancelAnimationFrame(frameId);
 }
 function tick(){
  if(film.paused || film.ended)return;
  if(film.requestVideoFrameCallback){
   frameId=film.requestVideoFrameCallback((now,meta)=>{paint(meta.mediaTime);tick()});
  }else{
   frameId=requestAnimationFrame(()=>{paint(film.currentTime);tick()});
  }
 }
 function still(){
  ++token;wantsPlay=false;
  clearTimeout(loadingTimer);cancelTick();
  film.pause();hero.classList.remove('has-frame');
  delete hero.dataset.shot;lastTime=0;tone('');
  toggle.style.setProperty('--remaining',1);
  for(const line of lines)line.removeAttribute('style');
  state('still');
 }
 function watchLoading(){
  const id=token;
  clearTimeout(loadingTimer);
  loadingTimer=setTimeout(()=>{if(id===token && wantsPlay && onScreen())still()},5000);
 }
 function start(time=0){
  const id=++token;
  wantsPlay=true;
  if(film.getAttribute('src')!==track() || film.error){
   hero.classList.remove('has-frame');
   film.src=track();
  }
  if(time===0&&film.ended||Math.abs(time-film.currentTime)>1/24)film.currentTime=time;
  paint(time);state('playing');
  film.muted=true;
  watchLoading();
  film.play().catch(()=>{
   if(id!==token)return;
   if(hero.classList.contains('has-frame')&&film.readyState>=2){
    wantsPlay=false;pause();
   }else still();
  });
 }
 function pause(){
  ++token;clearTimeout(loadingTimer);cancelTick();film.pause();
  state('paused');
 }
 // The return through the printed plate reverses before its alpha
 // uncovers the opening. Keep the paused source frame during that
 // overlap and restart the decoder at the first exposed frame.
 const unveil=new MutationObserver(refresh);
 function refresh(){
  unveil.disconnect();
  if(!wantsPlay)return;
  if(onScreen()&&film.paused&&hero.style.opacity==='0'){
   unveil.observe(hero,{attributes:true,attributeFilter:['style']});
   return;
  }
  if(!onScreen())pause();
  else if(film.paused)start(film.getAttribute('src')===track()&&film.readyState>=2?film.currentTime:lastTime);
 }
 film.addEventListener('waiting',()=>{if(wantsPlay && !film.paused)watchLoading()});
 film.addEventListener('playing',()=>{
  if(!wantsPlay || !onScreen()){film.pause();return}
  clearTimeout(loadingTimer);
  state('playing');hero.classList.add('has-frame');
  paint(film.currentTime);cancelTick();tick();
 });
 film.addEventListener('pause',()=>{
  if(!film.paused)return;
  cancelTick();
  if(!film.ended && hero.dataset.playback==='playing')state('paused');
 });
 film.addEventListener('ended',()=>{
  wantsPlay=false;cancelTick();paint(9);state('ended');
 });
 film.addEventListener('seeked',()=>{
  if(hero.dataset.playback==='still'||!onScreen()||film.seeking||film.readyState<2)return;
  hero.classList.add('has-frame');paint(film.currentTime);
 });
 film.addEventListener('error',still);
 toggle.addEventListener('click',()=>{
  if(hero.dataset.playback==='playing'){wantsPlay=false;pause()}
  else{
   if(hero.dataset.playback!=='paused'&&scrollY<8)complete=false;
   start(hero.dataset.playback==='paused'?lastTime:0);
  }
 });
 toggle.hidden=false;
 portrait.addEventListener('change',()=>{
  const time=lastTime;
  if(['still','ended'].includes(hero.dataset.playback)){still();return}
  if(wantsPlay && onScreen()){start(time);return}
  if(onPaper||!film.hasAttribute('src'))return;
  film.src=track();film.preload='auto';film.currentTime=time;
 });
 document.addEventListener('kotto:motion',e=>{
  if(reduced===e.detail.reduce)return;
  reduced=e.detail.reduce;
  if(reduced)still();
  else{wantsPlay=true;refresh()}
 });
 new MutationObserver(refresh).observe(menu,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('pagehide',()=>{if(wantsPlay)pause()});
 window.addEventListener('pageshow',()=>{
  if(!landing){refresh();return}
  requestAnimationFrame(()=>requestAnimationFrame(()=>{landing=false;refresh()}));
 });
 // Hand playback to the next section before its own video can start.
 new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.7;
  refresh();
 },{threshold:.7}).observe(hero);
 document.addEventListener('kotto:visit',refresh);
 document.addEventListener('kotto:paper',e=>{
  landing=false;
  onPaper=e.detail.active;
  headerMode();refresh();
 });
 const headerMode=()=>document.body.classList.toggle('on-film',!onPaper && (root.classList.contains('has-print') || scrollY<24));
 window.addEventListener('scroll',headerMode,{passive:true});
 headerMode();
 if(reduced)still();
})();
