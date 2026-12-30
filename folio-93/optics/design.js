(() => {
 'use strict';
 const $ = (q, n=document) => n.querySelector(q);
 const root=document.documentElement, motion=$('#motion'), menu=$('#navigation');
 const cap = matchMedia('(prefers-reduced-motion: reduce)');
 const pausedKey = 'kotto.V43.pause';
 let reduce=false;
 let preference=false;
 try{preference=sessionStorage.getItem(pausedKey)==='1'}catch{}
 function toggleMotion(){
  if(cap.matches)return;
  preference=!preference;
  try{sessionStorage.setItem(pausedKey,preference?'1':'0')}catch{}
  sync();
 }
 const pressed=(el,value)=>el.setAttribute('aria-pressed',String(value));
 root.classList.add('js');

 const menuButton=$('#menu');
 menuButton.onclick=()=>{menu.showModal()};
 menu.addEventListener('click',ev=>{if(ev.target===menu&&ev.clientX<menu.getBoundingClientRect().left)menu.close()});
 function sync(){
  reduce=cap.matches||preference;
  root.classList.toggle('quiet',reduce);
  document.dispatchEvent(new CustomEvent('kotto:motion',{detail:{reduce}}));
  pressed(motion,reduce);motion.setAttribute('aria-disabled',String(cap.matches));
  motion.title=cap.matches?'기기에서 동작 줄이기 사용 중':reduce?'움직임 켜기':'움직임 줄이기';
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
