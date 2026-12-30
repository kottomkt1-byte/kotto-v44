import {createFilm,compose} from '../paris/paris.js?v=scroll-1';
(() => {
 'use strict';
 const root=document.documentElement,body=document.body;
 const section=document.getElementById('writing');
 const reader=section.querySelector('.w-reader'),pages=[...reader.querySelectorAll('.w-leaf')];
 const buttons=[...reader.querySelectorAll('.w-steps button')];
 const tall=matchMedia('(max-aspect-ratio:9/10)');
 const film=createFilm(section,tall);
 const markers=[...reader.querySelectorAll('.p-stop')];
 const theme=document.querySelector('meta[name=theme-color]');
 // Keep the 4K photograph off the opening request path, but decode it before the cover lifts.
 if('IntersectionObserver' in window){
  const preload=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return;
   preload.disconnect();
   for(const image of reader.querySelectorAll('img')){
    image.loading='eager';
    image.decode?.().catch(()=>{});
   }
  },{rootMargin:'2400px 0px'});
  preload.observe(section);
 }
 if(!window.gsap||!window.ScrollTrigger)return;
 gsap.registerPlugin(ScrollTrigger);

 const room=matchMedia('(min-width:314px) and (min-height:550px), (min-width:314px) and (min-height:350px) and (min-aspect-ratio:901/1000)');
 const motion=matchMedia('(prefers-reduced-motion:reduce)');
 // Each unit is 4.7svh. The first three stops retain the original scroll positions.
 const stops=[0,29,54.2,80,99.5,119].map(offset=>offset/140);
 const names=['표지','교정지','원고 목차','원장님께 드리는 말','렌즈에 비친 아치창','디자인과 영상'];
 let ctx,trigger,portrait,glimpse=false,night=false,inside=false,step=-1,bookmark=null;
 function frame(p){
  const t=p*140;
  reader.classList.toggle('p-bound',!!trigger&&t>=67&&t<140);
  const index=t<17?0:t<40?1:t<67.8?2:t<91?3:t<108.5?4:5;
  if(step!==index){
   step=index;
   pages.forEach((leaf,i)=>leaf.classList.toggle('w-current',i===Math.min(index,4)));
   buttons[0].ariaLabel=index?names[index-1]+' 장면으로':'GEO로 돌아가기';
   buttons[1].ariaLabel=index<5?names[index+1]+' 장면으로':'고또 작업 보기';
   body.classList.toggle('p-ink',inside&&step>=3);
  }
  film.update(t);
  const dark=t>(portrait?108:109),edge=!dark&&t>(portrait?88:89);
  if(glimpse===edge&&night===dark)return;
  glimpse=edge;night=dark;
  if(inside)ink();
 }
 function ink(){
  body.classList.toggle('on-writing',inside);
  body.classList.toggle('p-ink',inside&&step>=3);
  body.classList.toggle('w-glimpse',inside&&glimpse);
  body.classList.toggle('w-negative',inside&&night);
  if(inside)theme.content=night?'#1d1815':'#f3efe6';
  else if(!body.classList.contains('on-search'))theme.content='#f2f5ee';
 }
 function direct(to){
  if(to<0||to>5){
   const dest=to>5?'studio':root.classList.contains('search-live')?'writing-intro':'search';
   document.getElementById(dest).scrollIntoView({behavior:'smooth',block:'start'});
   return;
  }
  window.scrollTo({top:trigger.start+stops[to]*(trigger.end-trigger.start),behavior:'smooth'});
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>direct(step+(i?1:-1))));
 document.addEventListener('keydown',e=>{
  if(!trigger||!trigger.isActive||document.querySelector('dialog[open]')||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
  if(e.target.closest('input,select,textarea,[contenteditable]')||document.fullscreenElement)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();
   direct(step+(e.key==='ArrowRight'?1:-1));
  }
 });

 function start(){
  portrait=tall.matches;
  reader.before(...markers);
  root.classList.add('writing-live');
  film.configure(true);
  ctx=gsap.context(()=>{
   const phone=portrait;
   const tl=gsap.timeline({defaults:{ease:'power2.inOut'},scrollTrigger:{
    id:'02c-writing',trigger:section,start:'top top',scrub:true,invalidateOnRefresh:true,
    end:()=>'+='+(section.offsetHeight-reader.offsetHeight),
    onUpdate:st=>frame(st.progress),onRefresh:st=>frame(st.progress)
   }});
   trigger=tl.scrollTrigger;
   const fadeIn={opacity:0,y:22};
   tl.addLabel('cover',0).addLabel('proof',15).addLabel('contents',37);
   tl.fromTo('.w-cover .w-flag i',{scaleX:.42},{scaleX:1,duration:7},0)
   .fromTo('.w-beam',{xPercent:-4.286},{xPercent:-38.571,duration:16,ease:'none'},0)
   .to('.w-jacket',{scale:1.085,xPercent:3.5,yPercent:-3,duration:12},5)
   .to('.w-title',{opacity:0,y:-26,duration:6},10)
   .from('.w-proof',{opacity:0,duration:7},12)
   .from('.w-table',{scale:1.045,yPercent:0,duration:12},12)
   .from('.w-copy .w-flag',{opacity:0,duration:5},16)
   .from('.w-copy p span',{...fadeIn,duration:5.5,stagger:.72},16)
   .to('.w-copy',{opacity:0,y:-20,duration:5.5},34)
   .from('.w-contents',{opacity:0,duration:7},37)
   .from('.w-film',{xPercent:phone?-29:54,yPercent:phone?38:24,rotation:7,opacity:0,duration:10},37)
   .from('.w-instrument',{xPercent:54,yPercent:-34,rotation:7,opacity:0,duration:9},38)
   .from('.w-optician',{xPercent:-26,yPercent:32,rotation:-11,opacity:0,duration:9},39)
   .from('.w-toc p',{...fadeIn,duration:6},39)
   .from('.w-toc ol',{opacity:0,duration:4},41)
   .from('.w-toc li',{opacity:0,y:9,duration:4.6,stagger:.6},41)
   .to('.w-prints figure',{xPercent:phone?0:-22,yPercent:phone?-12:0,opacity:0,stagger:.44,duration:6.5},60.5)
   .to('.w-toc',{opacity:0,y:-14,duration:5},61.5);
   const cleanup=compose(tl,reader,phone);
   // Move the title out of the way as the portfolio travels under the mast.
   gsap.timeline({scrollTrigger:{trigger:section,start:'bottom 78%',end:'bottom 28%',scrub:true}})
    .to('.w-caption',{opacity:0,duration:.48,ease:'sine.inOut'},0)
    .to('.w-steps',{autoAlpha:0,duration:.36,ease:'sine.inOut'},.64);
   function header(st){
    if(inside===!!st.isActive)return;
    inside=!!st.isActive;
    ink();
   }
   ScrollTrigger.create({trigger:section,start:'top 17%',end:'bottom 11%',onToggle:header,onRefresh:header});
   frame(trigger.progress);
   return cleanup;
  },section);
 }
 function stop(){
  ctx.revert();ctx=trigger=null;
  root.classList.remove('writing-live');
  film.configure(false);
  reader.classList.remove('p-bound');
  pages[3].before(markers[0]);
  pages[4].before(...markers.slice(1));
  pages.forEach(el=>el.classList.remove('w-current'));
  step=-1;
  if(inside){inside=false;ink()}
 }
 // The marketing and search chapters change height together. Remember the
 // reader's page before they switch to or from their in-flow versions.
 let resizeFrame=0,windowWidth=innerWidth,playhead=null;
 // Cache the reading position before a shorter landscape layout clamps
 // scrollY. The chapters after the film are ordinary flow, without triggers.
 const chapters=[...document.querySelectorAll('main > :is(#studio,#channels,#archive)')];
 let chapter=null;
 function rememberChapter(){
  if(resizeFrame||windowWidth!==innerWidth)return;
  chapter=null;
  // The writing header stays active into the first part of the portfolio.
  // Resolve this overlap by the centre of the viewport, not the header.
  if(trigger&&scrollY<trigger.end-1)return;
  const middle=innerHeight/2;
  for(const node of chapters){
   const r=node.getBoundingClientRect();
   if(r.top<=middle&&r.bottom>middle){
    chapter={node,fraction:(middle-r.top)/r.height,end:scrollY+innerHeight>=root.scrollHeight-1};
    break;
   }
  }
 }
 window.addEventListener('scroll',rememberChapter,{passive:true});
 window.addEventListener('pageshow',rememberChapter);
 function remember(){
  if(resizeFrame||chapter||bookmark!==null)return;
  if(trigger){
   if(inside){bookmark=trigger.progress;playhead=film.snapshot()}
   return;
  }
  const y=innerHeight*.45;
  const i=pages.findIndex(el=>{
   const r=el.getBoundingClientRect();
   return r.top<=y&&r.bottom>y;
  });
  if(i>=0)bookmark=stops[i===4?5:i];
 }
 function configure(){
  const live=room.matches&&!motion.matches&&!root.classList.contains('quiet');
  const changed=live!==!!ctx||(live&&portrait!==tall.matches);
  const carry=changed&&live&&ctx?(playhead||film.snapshot()):null;
  playhead=null;
  if(!changed&&bookmark===null)return;
  if(changed){
   if(ctx)stop();
   if(live)start();
   ScrollTrigger.refresh();
  }else if(trigger)trigger.refresh();
  if(bookmark!==null){
   const pos=bookmark;bookmark=null;
   if(live){
    const top=window.scrollY+section.getBoundingClientRect().top;
    window.scrollTo({top:top+pos*(section.offsetHeight-reader.offsetHeight),behavior:'instant'});
    ScrollTrigger.update();
    if(carry)film.restore(carry);
   }else{
    frame(pos);
    pages[Math.min(step,4)].scrollIntoView({block:'start',behavior:'instant'});
   }
  }
 }
 // Read the old playhead in the capture phase, before a film or search
 // refresh can clamp scrollY to the end of the new, shorter document.
 // The changing height of mobile browser chrome is not a rotation.
 window.addEventListener('resize',()=>{
  if(innerWidth===windowWidth)return;
  windowWidth=innerWidth;
  if(resizeFrame)return;
  const anchor=chapter;
  remember();
  resizeFrame=requestAnimationFrame(()=>{
   configure();
   if(anchor){
    const r=anchor.node.getBoundingClientRect();
    const top=anchor.end?root.scrollHeight:scrollY+r.top+r.height*anchor.fraction-innerHeight/2;
    window.scrollTo({top,behavior:'instant'});
    ScrollTrigger.update();
    // A refresh can cross the film and leave it outside the viewport in
    // the same frame, without a new intersection callback.
    film.measureVisibility();
   }
   resizeFrame=0;
   rememberChapter();
  });
 },{capture:true,passive:true});
 function sync(){queueMicrotask(()=>{if(!resizeFrame)configure()})}
 document.addEventListener('kotto:before-visit-layout',remember);
 document.addEventListener('kotto:motion',remember,true);
 document.addEventListener('kotto:motion',sync);
 for(const query of [tall,motion,room])query.addEventListener('change',sync);
 film.configure(false);
 configure();
})();
