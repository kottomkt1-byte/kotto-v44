// Use one coordinate space for the entire mobile shot. A change in browser
// chrome must never run a new timeline, a seek or a scroll restoration.
(()=>{
 'use strict';
 const root=document.documentElement;
 const touch=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0;
 if(!touch&&!matchMedia('(max-width:540px) and (orientation:portrait)').matches)return;
 const phone=matchMedia('(max-aspect-ratio:9/10)');
 const probe=document.createElement('div');
 probe.style.cssText='position:fixed;inset:0 auto auto 0;visibility:hidden;pointer-events:none;contain:strict;width:0;height:100vh;height:100lvh;min-height:0';
 const small=probe.cloneNode(false);
 small.style.height='100svh';
 document.body.append(probe,small);

 // Preserve the original selectors, cascade, URLs and legal unit fallbacks.
 // This pass runs once before the scene scripts start. It never runs on scroll.
 const heightQueries=[];
 function bindUnits(rules){
  for(const rule of rules){
   if(rule.type===CSSRule.STYLE_RULE){
    const style=rule.style;
    const css=style.cssText;
    if(!css.includes('vh')||rule.selectorText.includes('#visit-theatre')||rule.selectorText.includes('dialog'))continue;
    const stable=css.replace(/(-?(?:\d+\.?\d*|\.\d+))(s?vh|dvh)\b/g,(_,n,unit)=>
     'calc('+n+' * var(--v44-'+unit+', 1'+unit+'))');
    if(stable!==css)style.cssText=stable;
   }else if(rule.cssRules){
    if(rule.type===CSSRule.MEDIA_RULE&&/(?:max|min)-height:/.test(rule.conditionText)){
     heightQueries.push([rule.media,rule.conditionText]);
    }
    bindUnits(rule.cssRules);
   }
  }
 }
 for(const sheet of document.styleSheets){
  if(!sheet.href||!sheet.href.startsWith(new URL('./',document.baseURI).href))continue;
  try{bindUnits(sheet.cssRules)}catch{/* A cross-origin sheet keeps its native viewport units. */}
 }

 let w=0,h=0,portrait,frame=0,base=0;
 function measure(){
  const width=innerWidth,height=innerHeight;
  const tall=height>width;
  const same=w===width&&tall===portrait;
  if(same&&Math.abs(height-h)<=Math.max(165,h*.24))return;
  const existing=!!w;
  portrait=tall;w=width;h=height;
  const short=small.offsetHeight||height;
  const long=Math.max(short,probe.offsetHeight,height);
  // Some in-app browsers expose only the current height for all CSS units.
  // Reserve the available screen only if it describes a plausible toolbar.
  const spare=screen.availHeight-long;
  const fallback=long===short&&Math.abs(width-screen.width)<3&&spare>0&&
      spare<=Math.min(155,short*.2)&&phone.matches&&!matchMedia('(display-mode: standalone)').matches;
  frame=fallback?screen.availHeight:long;
  base=Math.min(short,height);
  root.style.setProperty('--v44-dvh',frame/100+'px');
  root.style.setProperty('--v44-svh',base/100+'px');
  root.style.setProperty('--v44-vh',frame/100+'px');
  root.style.setProperty('--v44-cover',(frame-base)+'px');
  // A toolbar crossing a height breakpoint must not swap in a different
  // page mid-gesture. Keep width, motion preference and print queries native.
  for(const [media,text] of heightQueries){
   const value=text.replace(/\((max|min)-height:\s*([\d.]+)px\)/g,(_,kind,cut)=>
    (kind==='max'?frame<=+cut:frame>=+cut)?'(min-width: 0px)':'(max-width: 0px)');
   if(value!==media.mediaText)media.mediaText=value;
  }
  root.classList.add('stable-phone');
  if(existing)document.dispatchEvent(new Event('v44:viewport'));
 }
 measure();
 window.addEventListener('resize',measure,{capture:true,passive:true});
 window.v44Viewport={
  get frame(){return frame},
  get base(){return base},
  get room(){return w>=314&&(frame>=550||(w/frame>=.901&&frame>=350))},
  get cover(){return phone.matches?frame-base:0}
 };
 // Only a genuine layout change gets a global refresh, managed by stability.js.
 // During a toolbar change the native scrolling thread stays in sole control.
 document.addEventListener('DOMContentLoaded',()=>{
  if(window.ScrollTrigger)ScrollTrigger.config({ignoreMobileResize:true,autoRefreshEvents:'visibilitychange,DOMContentLoaded,load'});
 });
})();


// One owner for the page position when the browser changes geometry.
// Read the last stable coordinates before any sticky section is rebuilt.
(() => {
 'use strict';
 const root=document.documentElement;
 const get=id=>document.getElementById(id);
 const stage=id=>window.ScrollTrigger?.getById('02c-'+id);
 const top=id=>get(id).getBoundingClientRect().top+scrollY;
 const enabled=()=>!root.classList.contains('quiet')&&!!stage('writing')&&!!stage('archive');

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
  return {w:innerWidth,h:innerHeight,frame:window.v44Viewport?.frame,base:window.v44Viewport?.base,stops,y:scrollY};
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
  // The viewport and the scene sizes can differ while a browser bar moves.
  // Same-width changes must be ignored even well after the last touch.
  const vp=window.v44Viewport;
  if(vp&&!mark&&view.w===innerWidth&&view.frame===vp.frame&&view.base===vp.base&&
    (innerHeight>innerWidth)===(view.h>view.w)){
   view.h=innerHeight;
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
    // Compact layouts and motion preferences may remove the triggers
    // between the resize event and this frame.
    if(!enabled()||document.fullscreenElement){cancel();return}
    if(view.w!==innerWidth||view.frame!==window.v44Viewport?.frame||Math.abs(stage('writing').start-top('writing'))>1||Math.abs(stage('archive').start-top('archive'))>1)ScrollTrigger.refresh();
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
  view.y=scrollY;
 },{passive:true,capture:true});
 for(const name of ['wheel','touchstart','touchmove','keydown','pointerdown','hashchange'])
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
