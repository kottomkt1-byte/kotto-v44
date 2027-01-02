import { initModelImages } from './model-images.js?v=44.35';
const {gsap,ScrollTrigger}=window;
const menu=document.querySelector('#site-menu');
const opener=document.querySelector('[data-menu-open]');
const pause=document.querySelector('#v-motion');
const system=matchMedia('(prefers-reduced-motion:reduce)');
const reduced=new EventTarget();
const key='kotto.V43.pause';
let saved=false;
try{ saved=sessionStorage.getItem(key)==='1'; }catch{}
function setMotion(){
  reduced.matches=system.matches || saved || !gsap || !ScrollTrigger;
  document.documentElement.classList.toggle('paused',reduced.matches);
  pause.setAttribute('aria-pressed',reduced.matches);
  pause.textContent=system.matches?'기기 설정에 따라 동작 줄임':reduced.matches?'동작 켜기':'동작 줄이기';
  pause.disabled=system.matches;
  reduced.dispatchEvent(new Event('change'));
}
system.addEventListener('change',setMotion);
addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  try{saved=sessionStorage.getItem(key)==='1'}catch{}
  if(reduced.matches!==(system.matches||saved||!gsap||!ScrollTrigger))setMotion();
});
pause.addEventListener('click',()=>{
  saved=!saved;
  try{sessionStorage.setItem(key,saved?'1':'0');}catch{}
  setMotion();
});
setMotion();
opener.addEventListener('click',()=>{
  menu.showModal();
  opener.setAttribute('aria-expanded','true');
  if(!reduced.matches)gsap.fromTo(menu.querySelectorAll('nav'),{y:14,opacity:.4},{opacity:1,y:0,duration:.32,stagger:.06,ease:'power3.out',overwrite:true,clearProps:'opacity,transform'});
});
document.querySelector('[data-menu-close]').onclick=()=>menu.close();
menu.addEventListener('close',()=>{
  opener.setAttribute('aria-expanded','false');
  opener.focus({preventScroll:true});
});
if(gsap && ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  if(window.DrawSVGPlugin)gsap.registerPlugin(window.DrawSVGPlugin);
  document.documentElement.classList.remove('no-js');
  const destroy=initModelImages({gsap,ScrollTrigger,reduced});
  addEventListener('pagehide',e=>{if(!e.persisted)destroy();});
}
