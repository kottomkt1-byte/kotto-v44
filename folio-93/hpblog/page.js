import {trackReadingPosition} from '../reading-position.js?v=44.35';
(() => {
'use strict';
const $ = (q,el=document)=>el.querySelector(q);
const $$ = (q,el=document)=>[...el.querySelectorAll(q)];
const intro=$('.opening'), about=$('#hp-details'), works=$('#works'), track=$('.track');
const steps=$$('.steps>div'), choices=$$('.selector button'), slides=$$('.track article');
const root=document.documentElement;
// Load the detailed menu close-up on approach. Keep the first screen on its small preview.
const detail=$('.focusPrint');
if('IntersectionObserver' in window){
 const preload=new IntersectionObserver(([entry],observer)=>{
  if(!entry.isIntersecting)return;
  $('img',detail).src=detail.href;
  observer.disconnect();
 },{rootMargin:'40% 0px'});
 preload.observe(about);
}else $('img',detail).src=detail.href;
const still=()=>root.classList.contains('paused');
const span=el=>Math.max(1,el.offsetHeight-el.firstElementChild.offsetHeight);
const progress=el=>Math.min(1,Math.max(0,-el.getBoundingClientRect().top/span(el)));
const narrow=()=>getComputedStyle(track).display==='block';
let step=-1,slide=-1,pending=false,stacked=false;
// Use whole panels as animation targets. A small dead band at each midpoint
// keeps trackpad momentum from reversing a transition on its last few pixels.
function nearest(el,panels,current){
 const position=progress(el)*(panels.length-1);
 if(current>=0 && Math.abs(position-current)<.51)return current;
 return Math.round(position);
}
function selectStep(i){
 if(i===step)return;
 step=i;
 about.dataset.step=i;
 choices.forEach((bt,j)=>{bt.setAttribute('aria-pressed',i===j);steps[j].classList.toggle('on',i===j)});
}
function selectSlide(i){
 if(i===slide)return;
 slide=i;
 track.style.transform=i<0?'none':'translate3d('+(-100*i)+'%,0,0)';
 slides.forEach((pane,j)=>{pane.inert=(i>=0 && i!==j)});
 $('#prev').disabled=i===0;$('#next').disabled=i===slides.length-1;
}
function paint(){
 pending=false;
 const paused=still();
 const threshold=intro.classList.contains('closeup') ? .22 : .32;
 const closeup=!paused && progress(intro)>threshold;
 const nextStep=paused?Math.max(0,step):nearest(about,steps,step);
 const nextSlide=stacked?-1:nearest(works,slides,slide);
 intro.classList.toggle('closeup',closeup);
 selectStep(nextStep);
 selectSlide(nextSlide);
 rememberPanel();
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(paint)}}
function go(el,panels,i){
 const offset=el.getBoundingClientRect().top,range=span(el);
 // Within a pinned section only the panel needs to animate. Going directly
 // to its scroll position avoids flashing the middle step on a 1 → 3 tap.
 const pinned=offset<=1 && offset>=-range-1;
 scrollTo({top:scrollY+offset+range*i/(panels.length-1),behavior:pinned?'instant':'smooth'});
 schedule();
}
choices.forEach((btn,i)=>btn.onclick=()=>{
 if(still()){selectStep(i);rememberPanel()}
 else go(about,steps,i);
});
function move(i){go(works,slides,Math.max(0,Math.min(slides.length-1,i)))}
$('#prev').onclick=()=>move(slide-1);$('#next').onclick=()=>move(slide+1);
window.addEventListener('scroll',schedule,{passive:true});
// Cache the panel while the old layout still exists. By the resize event
// the browser can already have clamped scrollY to the new document end.
let width=innerWidth,height=innerHeight,paused=still(),panel=null,restoredY;
function rememberPanel(){
 if(width!==innerWidth||height!==innerHeight||paused!==still())return;
 if(panel?.section===works&&restoredY===scrollY)return;
 restoredY=undefined;
 const center=innerHeight/2;
 const contains=el=>{
  const r=el.getBoundingClientRect();
  return r.top<=center&&r.bottom>center;
 };
 if(contains(about)){panel={section:about,index:step};return}
 if(!contains(works)){panel=null;return}
 const index=stacked?slides.findIndex(contains):slide;
 panel={section:works,index:Math.max(0,index),width,height,paused,y:scrollY,
   start:scrollY+works.getBoundingClientRect().top};
}
// The street photo and the content after the slides flow normally.
const restorePosition=trackReadingPosition([...$$('.archive article'),$('.street'),$('#all'),$('#hp-contact')]);
function layout(){
 const changed=width!==innerWidth||paused!==still()||
   (height!==innerHeight&&panel?.section===works&&
     Math.abs(works.getBoundingClientRect().top+scrollY-panel.start)>1);
 width=innerWidth;height=innerHeight;paused=still();stacked=narrow();
 const restored=restorePosition();
 if(changed&&panel&&!restored){
  const {section,index}=panel;
  let top=scrollY+section.getBoundingClientRect().top;
  if(section===works&&width===panel.width&&height===panel.height&&paused===panel.paused){
   top=panel.y;
  }else if(section===works&&stacked){
   const r=slides[index].getBoundingClientRect();
   top=scrollY+r.top+(r.height-innerHeight)/2;
  }else if(section===about&&paused){
   selectStep(index);
  }else{
   const count=section===about?steps.length:slides.length;
   top+=span(section)*index/(count-1);
  }
  scrollTo({top,behavior:'instant'});
  restoredY=scrollY;
  if(section===works)panel.start=scrollY+works.getBoundingClientRect().top;
 }
 schedule();
}
window.addEventListener('resize',layout);
window.addEventListener('pageshow',layout);
new MutationObserver(layout).observe(root,{attributes:true,attributeFilter:['class']});
new ResizeObserver(layout).observe(about);
stacked=narrow();
document.fonts.ready.then(schedule);
const list=$('#all details');
list.ontoggle=()=>{$('.label',list).textContent=list.open?'접기':'전체 보기';schedule()};
function syncHash(){if(location.hash==='#all')list.open=true}
syncHash();
addEventListener('hashchange',syncHash);
$$('.allLink').forEach(a=>a.addEventListener('click',()=>{list.open=true}));
const viewer=$('#viewer'), port=$('#viewport'), full=$('#full');
$('.cross',viewer).onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{
 if(e.target!==viewer)return;
 const r=viewer.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close();
});
// The shared V44 directory hides failed images. Recover the viewer when a different photo loads.
full.addEventListener('load',()=>full.style.removeProperty('visibility'));
const archive=$$('.archive article');
let selected=0;
const zoomed=()=>port.classList.contains('zoom');
function zoom(on, point){
 const r=full.getBoundingClientRect();
 const x=point && r.width ? (point.clientX-r.left)/r.width : .5;
 const y=point && r.height ? (point.clientY-r.top)/r.height : 0;
 port.classList.toggle('zoom',on);
 $('#scale').textContent=on?'화면 맞춤':'확대';
 $('#scale').setAttribute('aria-pressed',String(on));
 port.scrollTo({top:on?full.offsetHeight*y-port.clientHeight/2:0,left:on?full.offsetWidth*x-port.clientWidth/2:0,behavior:'instant'});
}
function show(n){
 selected=(n+archive.length)%archive.length;
 const art=archive[selected],source=$('img',art);
 $('#counter').textContent=String(selected+1).padStart(2,'0')+' / '+String(archive.length).padStart(2,'0');
 $('#viewtitle').textContent=$('h3',art).textContent.replace(' ↗','');
 full.width=Number(source.getAttribute('width'));
 full.height=Number(source.getAttribute('height'));
 full.alt=source.alt;
 full.src=$('a.proof',art).href;
 $('#newTab').href=full.src;
 if(!viewer.open)viewer.showModal();
 zoom(false);
}
$$('[data-work]').forEach(a=>a.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!viewer.showModal)return;
 e.preventDefault();
 show(Number(a.dataset.work));
}));
$('#scale').onclick=()=>zoom(!zoomed());
full.onclick=e=>zoom(!zoomed(),e);
$('#following').onclick=()=>show(selected+1);
$('#preceding').onclick=()=>show(selected-1);
// Only use single-finger horizontal gestures at fit size. Leave pinching and panning to the browser.
let start;
port.addEventListener('touchstart',e=>{
 start=!zoomed()&&e.touches.length===1&&(window.visualViewport?.scale||1)<=1?e.touches[0]:null;
},{passive:true});
// A fast swipe can start browser momentum and consume the next tap. Only claim horizontal swipes across the fitted image.
port.addEventListener('touchmove',e=>{
 if(!start||!e.cancelable||e.touches.length!==1)return;
 const point=e.touches[0],x=Math.abs(point.clientX-start.clientX),y=Math.abs(point.clientY-start.clientY);
 if(x>Math.max(6,y*1.5))e.preventDefault();
},{passive:false});
port.addEventListener('touchcancel',()=>{start=null});
port.addEventListener('touchend',e=>{
 if(!start)return;
 const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
 start=null;
 if(Math.abs(dx)>Math.max(46,Math.abs(dy)*1.5))show(selected+(dx<0?1:-1));
},{passive:true});
document.addEventListener('keydown',e=>{
 const dir=({ArrowLeft:-1,ArrowRight:1})[e.key];
 if(!dir||e.altKey||e.ctrlKey||e.metaKey)return;
 if(viewer.open){if(zoomed() && document.activeElement===port)return;e.preventDefault();show(selected+dir)}
 else if(!$('dialog[open]') && !stacked && works.getBoundingClientRect().top<=1 && works.getBoundingClientRect().bottom>=innerHeight-1){e.preventDefault();move(slide+dir)}
});
paint();
})();
