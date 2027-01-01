import {createFilm,compose,filmEnd} from '../step22-8/paris.js?v=film-1';
import {createStudio as createEditions} from '../studio/studio.js?v=v44-1';
import {createStudio} from '../step22-8/director.js';
(() => {
 'use strict';
 const root=document.documentElement,body=document.body;
 const section=document.getElementById('writing');
 const reader=section.querySelector('.w-reader'),pages=[...reader.querySelectorAll('.w-leaf')];
 const buttons=[...reader.querySelectorAll('.w-steps button')];
 const tall=matchMedia('(max-aspect-ratio:9/10)');
 // Keep existing ?studio=A/B/C review links without requesting their photos by default.
 const editions=reader.querySelector('#studio-editions');
 if(editions&&/^[abc]$/i.test(new URLSearchParams(location.search).get('studio'))){
  reader.querySelector('.folio16').replaceWith(editions.content);
 }
 editions?.remove();
 const studio=reader.querySelector('.folio16')?createStudio(reader,tall):createEditions(reader,tall);
 const film=createFilm(section,tall);
 const markers=[...reader.querySelectorAll('.p-stop')];
 const theme=document.querySelector('meta[name=theme-color]');
 // Keep the 4K photograph off the opening request path, but decode it before the cover lifts.
 if('IntersectionObserver' in window){
  const preload=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return;
   preload.disconnect();
   // Decode one original at a time. The studio reuses several copies
   // of each picture for its masks and handles direct links separately.
   const seen=new Set();
   async function prepare(){
    const images=[...reader.querySelectorAll('img')];
    // Warm the writing and five original cue plates before the studio.
    // The latter can reuse the same URLs. Yield during nearby film work.
    images.sort((a,b)=>Number(!!a.closest('.folio16'))-Number(!!b.closest('.folio16')));
    for(const image of images){
     const later=!!image.closest('.folio16');
     if(later)image.fetchPriority='low';
     image.loading='eager';
     const src=image.currentSrc||image.src;
     if(seen.has(src))continue;
     seen.add(src);
     try{await image.decode?.()}catch{/* Let the native loader retry. */}
     // Spread the large proof, cover and film still decodes over idle
     // frames. The visible leaf is always allowed to load immediately.
     if(later||!section.querySelector('.w-current:not(.w-cover)')){
      await new Promise(resolve=>setTimeout(resolve,105));
      if(window.requestIdleCallback)await new Promise(resolve=>requestIdleCallback(resolve,{timeout:130}));
     }else await new Promise(resolve=>requestAnimationFrame(resolve));
    }
   }
   prepare();
  },{rootMargin:'3100px 0px'});
  preload.observe(section);
 }
 if(!window.gsap||!window.ScrollTrigger)return;
 gsap.registerPlugin(ScrollTrigger);

 const room=matchMedia('(min-width:314px) and (min-height:550px), (min-width:314px) and (min-height:350px) and (min-aspect-ratio:901/1000)');
 const motion=matchMedia('(prefers-reduced-motion:reduce)');
 // Each unit is 4.7svh. The first three stops retain the original scroll positions.
 const filmStops=[0,29,54.2,80,99.5,119];
 const artStops=[.22,.52,.82,1];
 let tail=0,stops=filmStops.map(n=>n/filmEnd);
 const distance=()=>filmEnd+tail;
 const names=['표지','교정지','원고 목차','원장님께 드리는 말','렌즈에 비친 아치창','디자인과 영상',...studio.names,'여섯 면의 거울'];
 let ctx,trigger,portrait,glimpse=false,night=false,inside=false,step=-1,bookmark=null;
 function frame(p){
  const t=p*distance();
  const art=tail?(t-filmEnd)*100/tail:0;
  // The same sticky reader owns both the letter and the projection.
  const index=t<17?0:t<40?1:t<67.8?2:t<91?3:t<108.5?4:art<7?5:art<39?6:art<69?7:art<92?8:9;
  const changed=index!==step;
  if(changed){
   step=index;
   pages.forEach((leaf,i)=>leaf.classList.toggle('w-current',i===Math.min(index,4)));
   buttons[0].ariaLabel=index?names[index-1]+' 장면으로':'GEO로 돌아가기';
   buttons[1].ariaLabel=index<9?names[index+1]+' 장면으로':'마케팅 채널 연결 보기';
  }
  const covered=!!trigger&&art>.4;
  film.cover(covered);
  if(!covered)film.update(t);
  studio.frame(art);
  const dark=art>=7?studio.ink(art,portrait)!=='paper':t>(portrait?108:109);
  const edge=!dark&&t<filmEnd&&t>(portrait?88:89);
  if(!changed&&glimpse===edge&&night===dark)return;
  glimpse=edge;night=dark;
  if(inside)ink();
 }
 function ink(){
  if(inside&&step>=6)body.dataset.studio=studio.ink([22,52,82,100][step-6],portrait);
  else body.removeAttribute('data-studio');
  body.classList.toggle('on-writing',inside);
  body.classList.toggle('p-ink',inside&&step>=3);
  body.classList.toggle('w-glimpse',inside&&glimpse);
  body.classList.toggle('w-negative',inside&&night);
  if(inside)theme.content=night?'#1d1815':'#f3efe6';
  else if(!body.classList.contains('on-search'))theme.content='#f2f5ee';
 }
 function direct(to){
  if(to<0||to>=stops.length){
   const dest=to>=stops.length?'channels':root.classList.contains('search-live')?'writing-intro':'search';
   document.getElementById(dest).scrollIntoView({behavior:'smooth',block:'start'});
   return;
  }
  window.scrollTo({top:trigger.start+stops[to]*(trigger.end-trigger.start),behavior:'smooth'});
 }
 studio.replay.addEventListener('click',e=>{
  if(!trigger||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();
  window.scrollTo({top:trigger.start+stops[5]*(trigger.end-trigger.start),behavior:'instant'});
  ScrollTrigger.update();
  film.replay();
  section.querySelector('.p-toggle').focus({preventScroll:true});
 });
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
  tail=(portrait?270:320)/4.7;
  stops=[...filmStops,...artStops.map(p=>filmEnd+tail*p)].map(n=>n/distance());
  reader.before(...markers);
  section.style.setProperty('--film-distance',window.v44Viewport?'calc('+(filmEnd*4.7)+' * var(--v44-svh, 1svh))':(filmEnd*4.7)+'svh');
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
   .to('.w-toc',{opacity:0,duration:5},62)
   .to('.w-toc > *',{y:-14,duration:5},62);
   // Drop covered paper and grain layers once the next leaf is opaque.
   // The timeline restores each layer before its reverse dissolve begins.
   {
    tl.set('.w-cover',{visibility:'hidden'},19.1)
      .set('.w-proof',{visibility:'hidden'},44.1)
      .set('.w-contents',{visibility:'hidden'},67.6);
   }
   const cleanup=compose(tl,reader,phone);
   // Reserve the second part of the same pinned reader. Keep every existing
   // camera cue at its original absolute scroll position.
   tl.to({},{duration:tail,ease:'none'},filmEnd);
   studio.compose(phone);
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
  section.style.removeProperty('--film-distance');
  studio.reset();
  film.configure(false);
  film.cover(false);
  reader.classList.remove('p-bound');
  pages[3].before(markers[0]);
  pages[4].before(...markers.slice(1,3));
  reader.querySelector('.s-studio').before(markers[3]);
  if(markers[4])reader.querySelector('.f-macro').before(markers[4]);
  pages.forEach(el=>el.classList.remove('w-current'));
  step=-1;
  if(inside){inside=false;ink()}
 }
 // The marketing and search chapters change height together. Remember the
 // reader's page before they switch to or from their in-flow versions.
 let resizeFrame=0,windowWidth=innerWidth,playhead=null;
 // Cache the reading position before a shorter landscape layout clamps
 // scrollY. The final photograph shares its sticky travel with the salon.
 const chapters=[...document.querySelectorAll('main > :is(#channels,#archive)')];
 const sheets=[...reader.querySelectorAll('.s-scene')];
 let chapter=null;
 function rememberChapter(){
  if(window.v44Position||resizeFrame||windowWidth!==innerWidth)return;
  chapter=null;
  // The writing header stays active into the first part of the portfolio.
  // Resolve this overlap by the centre of the viewport, not the header.
  if(trigger&&trigger.progress>0&&trigger.progress<.9998)return;
  if(trigger&&scrollY<trigger.end-1)return;
  const bound=ScrollTrigger.getById('02c-archive');
  if(bound&&scrollY>=bound.start){
   const rest=root.scrollHeight-innerHeight-bound.end;
   chapter={node:bound.trigger,pin:bound.progress,
     after:Math.max(0,(scrollY-bound.end)/Math.max(1,rest)),end:rest>0&&scrollY+innerHeight>=root.scrollHeight-1};
   return;
  }
  // Use the interactive interval. The full section also includes the
  // pinned archive sheet whose height changes independently on rotation.
  const salon=ScrollTrigger.getById('02c-channels');
  if(salon && scrollY>=salon.start && scrollY<salon.end){
   chapter={node:salon.trigger,atMirror:salon.progress};
   return;
  }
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
  if(window.v44Position?.active||resizeFrame||chapter||bookmark!==null)return;
  if(trigger){
   if(inside){
    const t=trigger.progress*distance();
    bookmark=t<=filmEnd?t:filmEnd+(t-filmEnd)/tail;
    if(t<=filmEnd)playhead=film.snapshot();
   }
   return;
  }
  const y=innerHeight*.45;
  const i=pages.findIndex(el=>{
   const r=el.getBoundingClientRect();
   return r.top<=y&&r.bottom>y;
  });
  if(i>=0)bookmark=filmStops[i===4?5:i];
  else{
   const panel=sheets.findIndex(el=>{
    const r=el.getBoundingClientRect();
    return r.top<=y&&r.bottom>y;
   });
   if(panel>=0)bookmark=filmEnd+artStops[panel];
  }
 }
 function configure(){
  const live=(window.v44Viewport?.room??room.matches)&&!motion.matches&&!root.classList.contains('quiet');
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
   const time=bookmark;bookmark=null;
   const pos=(time<=filmEnd?time:filmEnd+(time-filmEnd)*tail)/distance();
   if(live){
    const top=window.scrollY+section.getBoundingClientRect().top;
    window.scrollTo({top:top+pos*(section.offsetHeight-reader.offsetHeight),behavior:'instant'});
    ScrollTrigger.update();
    if(carry)film.restore(carry);
   }else{
    frame(pos);
    const target=step>=6?sheets[Math.min(step-6,2)]:pages[Math.min(step,4)];
    target.scrollIntoView({block:'start',behavior:'instant'});
   }
  }
 }
 // Read the old playhead in the capture phase, before a film or search
 // refresh can clamp scrollY to the end of the new, shorter document.
 // The changing height of mobile browser chrome is not a rotation.
 window.addEventListener('resize',()=>{
  if(window.v44Position?.active){
   windowWidth=innerWidth;
   bookmark=null;
   if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;configure()});
   return;
  }
  if(innerWidth===windowWidth)return;
  windowWidth=innerWidth;
  if(resizeFrame)return;
  const anchor=chapter;
  remember();
  resizeFrame=requestAnimationFrame(()=>{
   configure();
   if(anchor){
    const r=anchor.node.getBoundingClientRect();
    let top;
    if(anchor.end)top=root.scrollHeight;
    else if(anchor.atMirror!=null){
     const salon=ScrollTrigger.getById('02c-channels');
     const next=r.top+scrollY;
     const end=document.getElementById('archive').getBoundingClientRect().top+scrollY;
     top=salon?next+anchor.atMirror*(end-next):next;
    }else if(anchor.pin!=null){
     const length=anchor.node.offsetHeight-anchor.node.querySelector('.a-sheet').offsetHeight;
     top=scrollY+r.top+length*anchor.pin+Math.max(0,r.height-length-innerHeight)*anchor.after;
    }else top=scrollY+r.top+r.height*anchor.fraction-innerHeight/2;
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
 document.addEventListener('v44:viewport',sync);
 for(const query of [tall,motion,room])query.addEventListener('change',sync);
 window.v44Position?.reader({snapshot:film.snapshot,restore:film.restore,measure:film.measureVisibility});
 film.configure(false);
 configure();
})();
