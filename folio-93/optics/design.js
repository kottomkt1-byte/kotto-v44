(() => {
 'use strict';
 const $ = (q, n=document) => n.querySelector(q);
 const all = (q, n=document) => Array.from(n.querySelectorAll(q));
 const root=document.documentElement, motion=$('#motion'), menu=$('#navigation');
 const cap = matchMedia('(prefers-reduced-motion: reduce)');
 const phone = matchMedia('(max-width:850px)');
 const pausedKey = 'kotto.V43.pause';
 let reduce=false, currentWork=0;
 let preference=false;
 try{preference=sessionStorage.getItem(pausedKey)==='1'}catch{}
 function toggleMotion(){
  if(cap.matches)return;
  preference=!preference;
  try{sessionStorage.setItem(pausedKey,preference?'1':'0')}catch{}
  sync();
 }
 const pressed=(el,value)=>el.setAttribute('aria-pressed',String(value));
 const reveal=(el)=>{if (!reduce && window.gsap) gsap.fromTo(el,{opacity:0},{opacity:1,duration:.22,ease:'power1.out',overwrite:true,clearProps:'opacity'})};
 root.classList.add('js');

 // Keep the image and the outline in a shared viewBox coordinate system.
 const split=$('#splitter'), art=$('#portrait'), frame=$('svg',art);
 function compare(){
  if(art.hidden)return;
  const a=art.getBoundingClientRect(), s=frame.getBoundingClientRect();
  if(!s.width)return;
  const fraction=split.valueAsNumber/100, width=frame.viewBox.baseVal.width;
  const x=(a.left-s.left+a.width*fraction)*width/s.width;
  $('#limit').setAttribute('width',Math.max(0,Math.min(width,x)));
  art.style.setProperty('--boundary',split.value+'%');
  split.setAttribute('aria-valuetext','착용 사진 '+split.value+'%');
 }
 split.addEventListener('input',compare);
 const adapt=compare;
 const observer=new ResizeObserver(adapt);
 observer.observe(art);observer.observe(frame);
 document.fonts.ready.then(adapt);
 adapt();

 // The design portfolio videos play independently of the scroll film.
 const players=all('video[data-source]'), controls=all('[data-play]');
 function source(v){
  const name=phone.matches && v.dataset.phone?v.dataset.phone:v.dataset.source;
  if(v.getAttribute('src')!==name){
   v.classList.remove('ready');v.muted=true;v.src=name;
  }
 }
 function updateControl(v){
  const b=$('[data-play="'+v.id+'"]');
  b.textContent=v.paused||v.ended ? (v.ended?'다시 재생':'영상 재생'):'일시 정지';
 }
 function stopAll(except){
  for(const v of players)if(v!==except&&!v.paused)v.pause();
 }
 function play(v,start){
  stopAll(v);
  source(v);
  if(Number.isFinite(start))v.currentTime=start;
  v.play().then(()=>{if(document.hidden||menu.open||v.closest('[hidden]'))v.pause()}).catch(()=>updateControl(v));
 }
 players.forEach(v=>{
  v.muted=true;
  v.addEventListener('loadeddata',()=>v.classList.add('ready'));
  v.addEventListener('playing',()=>v.classList.add('ready'));
  for(const state of ['pause','play','ended'])v.addEventListener(state,()=>updateControl(v));
  v.addEventListener('error',()=>{v.classList.remove('ready');updateControl(v)});
 });
 controls.forEach(button=>{
  const v=$('#'+button.dataset.play);
  button.onclick=()=>{if(v.paused)play(v,v.ended?0:undefined);else v.pause()};
 });
 const watch=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.intersectionRatio<.1)e.target.pause();
 }),{threshold:[0,.1]});
 players.forEach(v=>watch.observe(v));
 phone.addEventListener('change',()=>{
  players.filter(v=>v.dataset.phone&&v.hasAttribute('src')).forEach(v=>{
   const t=v.currentTime, active=!v.paused;
   v.pause();source(v);v.currentTime=t;if(active)play(v,t);
  });
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll()});
 window.addEventListener('pagehide',()=>stopAll());

 const picks=all('.selection button'), panels=all('.artwork');
 function showWork(index){
  const b=picks[index];
  currentWork=index;
  stopAll();
  panels.forEach((p,i)=>{p.hidden=i!==index;pressed(picks[i],i===index)});
  $('#artTitle').textContent=b.dataset.title;$('#hint').textContent=b.dataset.hint;
  $('#original').setAttribute('href',b.dataset.link);
  compare();reveal(panels[index]);
  const player=$('video',panels[index]);
  if(player&&!reduce)play(player,0);
 }
 picks.forEach((b,i)=>b.onclick=()=>{if(i!==currentWork)showWork(i)});

 const menuButton=$('#menu');
 menuButton.onclick=()=>{stopAll();menu.showModal()};
 menu.addEventListener('click',ev=>{if(ev.target===menu&&ev.clientX<menu.getBoundingClientRect().left)menu.close()});
 function sync(){
  reduce=cap.matches||preference;
  root.classList.toggle('quiet',reduce);
  document.dispatchEvent(new CustomEvent('kotto:motion',{detail:{reduce}}));
  pressed(motion,reduce);motion.setAttribute('aria-disabled',String(cap.matches));
  motion.title=cap.matches?'기기에서 동작 줄이기 사용 중':reduce?'움직임 켜기':'움직임 줄이기';
  if(reduce)stopAll();
 }
 sync();
 motion.onclick=toggleMotion;
 cap.addEventListener('change',sync);
 addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  try{preference=sessionStorage.getItem(pausedKey)==='1'}catch{}
  if(reduce!==(cap.matches||preference))sync();
 });
})();
