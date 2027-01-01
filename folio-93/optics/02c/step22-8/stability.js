// One owner for the page position when the browser changes geometry.
// Read the last stable coordinates before any sticky section is rebuilt.
(() => {
 'use strict';
 const root=document.documentElement;
 const get=id=>document.getElementById(id);
 const stage=id=>window.ScrollTrigger?.getById('02c-'+id);
 const top=id=>get(id).getBoundingClientRect().top+scrollY;
 const enabled=()=>!root.classList.contains('quiet')&&!!stage('writing')&&!!stage('archive');
 let lastMotion=-Infinity;
 let view,mark,reader,frame=0,timer=0,serial=0;
 window.v44Position={
  get active(){return !!mark},
  reader(api){reader=api}
 };
 const sameSize=()=>view&&view.w===innerWidth&&view.h===innerHeight;
 function bounds(){
  const writing=top('writing');
  const studio=get('writing'),end=writing+studio.offsetHeight-studio.querySelector('.w-reader').offsetHeight;
  const tail=matchMedia('(max-aspect-ratio:9/10)').matches?270:320;
  const projection=writing+(end-writing)*963.5/(963.5+tail);
  const max=Math.max(0,root.scrollHeight-innerHeight);
  const archive=top('archive'),pin=Math.min(max,archive+get('archive').offsetHeight-get('archive').querySelector('.a-sheet').offsetHeight);
  // #marketing and #search overlap by one viewport. Use the actual pin
  // positions rather than their individual, overlapping trigger ranges.
  const stops=[0,top('knowledge'),top('marketing'),top('search'),writing,projection,end,archive,pin,max];
  return {w:innerWidth,h:innerHeight,stops,y:scrollY};
 }
 function remember(){
  if(!mark&&enabled()&&!document.fullscreenElement)view=bounds();
 }
 function settle(ticket,last){
  if(!mark||ticket!==serial)return;
  if(!enabled()||document.fullscreenElement){cancel();return}
  const {index,ratio,bottom,film}=mark;
  const b=bounds(),a=b.stops,st=window.ScrollTrigger;
  const y=bottom?a.at(-1):a[index]+ratio*(a[index+1]-a[index]);
  if(Math.abs(scrollY-y)>.9)scrollTo({top:y,behavior:'instant'});
  st.update();
  const salon=stage('channels');
  if(salon)document.body.classList.toggle('on-six',scrollY>=salon.start&&scrollY<salon.end);
  if(film&&reader&&!mark.resumed&&index===4){
   reader.measure();
   reader.restore(film);
   mark.resumed=true;
  }
  if(last){mark=null;remember()}
 }
 function resize(){
  if(!view||(!mark&&sameSize())||document.fullscreenElement||!enabled())return;
  // Mobile URL bars can emit a resize on every frame of a fling.
  // Do not seek the movie or pull the document back to an old bookmark.
  if(!mark&&performance.now()-lastMotion<200&&view.w===innerWidth&&matchMedia('(pointer:coarse)').matches&&
     Math.abs(view.h-innerHeight)<=Math.max(155,view.h*.21)&&
     (innerHeight>innerWidth)===(view.h>view.w)&&
     !document.activeElement?.matches('input,textarea,[contenteditable]')){
   clearTimeout(timer);
   view.h=innerHeight;
   timer=setTimeout(remember,240);
   return;
  }
  if(!mark){
   const {y,stops}=view;
   const index=Math.max(0,stops.findLastIndex((n,i)=>i<stops.length-1&&n<=y+.1));
   const ratio=Math.max(0,Math.min(1,(y-stops[index])/Math.max(1,stops[index+1]-stops[index])));
   mark={index,ratio,bottom:y>=stops.at(-1)-1,film:index===4?reader?.snapshot():null};
  }
  const ticket=++serial;
  cancelAnimationFrame(frame); clearTimeout(timer);
  // Reconcile after all media queries, then again after ResizeObserver
  // and ScrollTrigger's delayed refresh. Never trap a new scroll gesture.
  frame=requestAnimationFrame(()=>{
   frame=requestAnimationFrame(()=>{
    if(ticket!==serial||!mark)return;
    if(view.w!==innerWidth||Math.abs(stage('writing').start-top('writing'))>1||Math.abs(stage('archive').start-top('archive'))>1)ScrollTrigger.refresh();
    settle(ticket,false);
   });
  });
  timer=setTimeout(()=>settle(ticket,true),290);
 }
 function cancel(){
  if(!mark)return;
  ++serial;mark=null;
  cancelAnimationFrame(frame);clearTimeout(timer);remember();
 }
 window.addEventListener('resize',resize,{passive:true,capture:true});
 window.addEventListener('scroll',()=>{
  if(mark||!view)return;
  lastMotion=performance.now();view.y=scrollY;
 },{passive:true,capture:true});
 for(const name of ['wheel','touchmove','keydown','pointerdown','hashchange'])
  window.addEventListener(name,cancel,{passive:true,capture:true});
 window.addEventListener('pageshow',remember);
 window.addEventListener('DOMContentLoaded',()=>{
  if(!window.ScrollTrigger)return;
  ScrollTrigger.addEventListener('refresh',()=>{
   if(!mark&&sameSize())remember();
  });
  requestAnimationFrame(remember);
 });
 document.addEventListener('kotto:motion',()=>requestAnimationFrame(remember));
})();

// The vector shadow of the arch moves as a single piece. Rasterize that
// decoration once at device density, never the typography, photo or movie.
(() => {
 const page=document.querySelector('#writing .p-projection');
 const svg=page?.querySelector('svg');
 if(!svg||!window.IntersectionObserver||!window.ResizeObserver)return;
 const tall=matchMedia('(max-aspect-ratio:9/10)');
 let nearby=false,version=0,key='',timer;
 function clear(){
  version++;
  page.querySelector('canvas')?.remove();
  page.classList.remove('shadow-ready');
  key='';
 }
 async function cache(w,h,dpr){
  const id=++version;
  const box=getComputedStyle(svg),w0=parseFloat(box.width),h0=parseFloat(box.height);
  // The transform here is internal to the SVG's parent. Its own scroll
  // translation is applied by the existing timeline, including in reverse.
  const matrix=new DOMMatrix(box.transform);
  const [ox,oy]=box.transformOrigin.split(' ').map(parseFloat);
  const x=parseFloat(box.left)+ox,y=parseFloat(box.top)+oy;
  const opacity=Number(box.opacity);
  const blur=parseFloat(box.filter.match(/blur\(([\d.]+)px\)/)?.[1]);
  const plain=tall.matches&&box.filter==='none';
  if(!(blur||plain)||!w0||!h0||!Number.isFinite(x+y))return;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx||!('filter' in ctx))return;
  // Include the complete off-screen travel of the projected light.
  canvas.width=Math.ceil(w*1.24*dpr);canvas.height=Math.ceil(h*(plain?1.17:1)*dpr);
  canvas.style.width=canvas.width/dpr+'px';
  canvas.style.height=canvas.height/dpr+'px';
  const clone=svg.cloneNode(true);
  clone.setAttribute('width',String(Math.ceil(w0*dpr)));
  clone.setAttribute('height',String(Math.ceil(h0*dpr)));
  const img=new Image();
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone));
  await img.decode();
  if(version!==id)return;
  ctx.scale(dpr,dpr);
  ctx.translate(x,y);ctx.transform(matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f);
  ctx.globalAlpha=opacity;
  ctx.filter=plain?'grayscale(1)':'blur('+blur*dpr+'px) grayscale(1)';
  ctx.drawImage(img,-ox,-oy,w0,h0);
  if(version!==id)return;
  page.append(canvas);
  page.classList.add('shadow-ready');
 }
 function plan(){
  const w=page.clientWidth,h=page.clientHeight,dpr=devicePixelRatio||1;
  const next=[w,h,dpr].join('/');
  if(next===key)return;
  clearTimeout(timer);
  clear();
  // The mobile projection travels both left and up so it also
  // needs extra backing below its initial frame.
  // Keep vector rendering if a native-size cache would exceed the budget.
  if(!nearby||!w||!h||w*h*dpr*dpr>9000000)return;
  key=next;
  timer=setTimeout(()=>cache(w,h,dpr).catch(clear),120);
 }
 new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  nearby=true;
  plan();
 },{rootMargin:'4300px 0px'}).observe(document.getElementById('writing'));
 new ResizeObserver(plan).observe(page);
 tall.addEventListener('change',plan);
 window.addEventListener('resize',plan,{passive:true});
})();
