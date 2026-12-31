/* V44 / B. A shared photographic plane carries the eye line between layouts.
   Only the right-hand print may play. All time references are local to the
   short 24 fps cuts. The 16-second original is opened explicitly. */
(() => {
 'use strict';
 const root=document.documentElement,body=document.body;
 const el=s=>document.querySelector(s);
 const section=el('#marketing'),stage=section.querySelector('.visit-stage'),paper=el('.spreads');
 const pages=[...section.querySelectorAll('.spread')], lens=el('.visit-reel');
 const seam=section.querySelector('.transfer'),optical=el('#optical');
 const menu=el('#navigation'),theatre=el('#visit-theatre'),player=theatre.querySelector('video');
 const theme=el('meta[name=theme-color]');
 const phone=matchMedia('(max-aspect-ratio:9/10)');
 const space=matchMedia('(min-width:310px) and (min-height:520px) and (max-aspect-ratio:23/10)');
 const pair=pages.map(a=>[...a.querySelectorAll('.frame')]);
 const films=pair.map(p=>p[1].querySelector('video'));
 const reducedData=()=>!!navigator.connection?.saveData;
 let live=false, active=false, current=-1, lastTime=-100;
 let route,sequence,at=0,travel=0,width=0,height=0,portrait=false;
 let serial=0, cue=0, selected=-1, moving=-1;
 const shots=[.105,.45,.79];
 let primed=-1;
 const blocked=()=>!live || !active || document.hidden || menu.open || theatre.open ||
  body.classList.contains('on-search') || reducedData();

 // The full-length film and all nine original passages are also available
 // from the non-animated layout. No second player is started in the background.
 for(const button of pair.flat()){
  button.addEventListener('click',()=>{
   if(live&&(!active||button.closest('[inert]')))return;
   halt();
   const src='optics/02c/visit/visit-'+(phone.matches?'m':'w')+'.mp4';
   if(player.getAttribute('src')!==src)player.src=src;
   player.muted=true;
   player.currentTime=0;
   theatre.querySelector('.screening').scrollTop=0;
   theatre.showModal();
   player.play().catch(()=>{ /* The native play button stays available. */ });
  });
 }
 theatre.addEventListener('close',()=>{
  player.pause();theatre.querySelector('details').open=false;
 });
 function halt(){
  serial++;
  clearTimeout(cue);
  if(primed!==-1){
   films[primed].classList.remove('ready');
   primed=-1;
  }
  if(moving<0)return;
  const v=films[moving];
  v.classList.remove('rolling');
  v.pause();
  moving=-1;
 }
 function warm(n){
  const v=films[n];
  if(!v || v.hasAttribute('src') || reducedData() || !live)return;
  v.muted=true;
  v.preload='auto';
  v.src=v.dataset.movie;
 }
 // During the reveal, show the actual first video frame rather than
 // flashing the end photograph before playback. Reverse seeks use stills.
 function prepare(i){
  if(i===primed||moving>=0||blocked())return;
  const v=films[i];
  if(!v||v.readyState<2||v.error)return;
  if(primed>=0)films[primed].classList.remove('ready');
  v.style.transition='';
  primed=i;
  if(v.currentTime>0)v.currentTime=0;
  v.classList.add('ready');
 }
 function run(i){
  if(blocked() || i!==current || i!==selected || moving===i)return;
  const v=films[i];
  if(v.readyState<2 || v.error)return;
  const id=++serial;
  moving=i;
  const show=()=>{
   if(id!==serial||moving!==i||blocked()||v.paused)return;
   v.classList.add('rolling');
   v.classList.remove('ready');
   primed=-1;
  };
  try{
   v.muted=true;
   if(v.currentTime>0)v.currentTime=0;
   v.play().then(()=>{
    if(id!==serial)return;
    if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(show);
    else requestAnimationFrame(show);
   }).catch(()=>{if(id===serial)halt()});
  }catch{halt()}
 }
 films.forEach((v,i)=>{
  v.addEventListener('loadeddata',()=>{
   if(selected===i&&current===i&&moving<0)run(i);
  });
  v.addEventListener('ended',()=>{
   if(moving!==i)return;
   // Ease the short opening gesture back onto the approved frame.
   if(i===0)v.style.transition='opacity .14s';
   v.classList.remove('rolling','ready');
   primed=-1;
   moving=-1;
  });
  v.addEventListener('error',()=>{if(moving===i)halt()});
 });
 function suspend(){
  if(document.hidden||menu.open||theatre.open||body.classList.contains('on-search')){
   halt();
   if(document.hidden)player.pause();
  }
 }
 document.addEventListener('visibilitychange',suspend);
 window.addEventListener('pagehide',()=>{halt();player.pause()});
 new MutationObserver(suspend).observe(menu,{attributes:true,attributeFilter:['open']});
 document.addEventListener('kotto:search',suspend);
 if(!window.gsap||!window.ScrollTrigger||!root.classList.contains('has-print'))return;
 gsap.registerPlugin(ScrollTrigger);
 const clear='inset(0% 0% 0% 0%)', down='inset(0% 0% 100% 0%)';
 const left='inset(0% 100% 0% 0%)', right='inset(0% 0% 0% 100%)';
 const up='inset(100% 0% 0% 0%)';
 const line=p=>p.querySelectorAll('.word');
 const clamp=gsap.utils.clamp;

 // Match object-fit:cover using one uniform image scale. The crop and the
 // photographic plane move independently, so faces never stretch in transit.
 function measureFrame(button){
  const {offsetLeft:x,offsetTop:y,offsetWidth:w,offsetHeight:h}=button;
  const xAxis=parseFloat(getComputedStyle(button).getPropertyValue('--axis'))/100;
  const sw=Math.max(w,h*7/3);
  return {
   crop:'inset('+[y,width-x-w,height-y-h,x].map(n=>n+'px').join(' ')+')',
   shift:{x:x+(w-sw)*xAxis,y:y+(h-sw*3/7)*.5,scale:sw/width}
  };
 }
 function compose(){
  sequence?.revert();
  seam.replaceChildren();
  const box=pair.map(p=>p.map(measureFrame));
  const [one,question,design]=pages;
  const [first,second,third]=pair;
  const tl=sequence=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}});
  // 0..16 overlaps the real hinge. The remaining 100 units are scroll, not seconds.
  const bridge=(from,to,src,when,d)=>{
   const image=src.querySelector('img').cloneNode();
   image.alt=''; seam.append(image);
   tl.set(seam,{visibility:'visible',clipPath:from.crop},when)
     .to(seam,{clipPath:to.crop,duration:d},when)
     .set(image,{...from.shift,visibility:'visible'},when)
     .to(image,{...to.shift,duration:d},when)
     .set(image,{visibility:'hidden'},when+d)
     .set(seam,{visibility:'hidden'},when+d);
   gsap.set(image,{visibility:'hidden'});
  };
  const print=(photo,mask,start,dur)=>tl.fromTo(photo,{clipPath:mask},{clipPath:clear,duration:dur},start);
  const fold=(photo,mask,start,dur)=>tl.fromTo(photo,{clipPath:clear},{clipPath:mask,duration:dur,immediateRender:false},start);
  const write=(page,start)=>tl.fromTo(line(page),{y:19,clipPath:down},{clipPath:clear,y:0,duration:5,stagger:.58,ease:'power3.out'},start);
  const remove=(page,start)=>tl.to(line(page),{y:-17,clipPath:up,duration:3.7,stagger:.22,ease:'power2.in',immediateRender:false},start);
  tl.fromTo(paper,{clipPath:'inset(0% 50% 0% 50%)'},{clipPath:clear,duration:8},0)
    .set(one,{visibility:'visible'},0);
  print(first[0],right,4.3,7.45);
  print(first[1],left,5.25,7.45);
  write(one,8.35);
  // Hold 01. Let the customer remain visible while the optician gives way
  // to the street window. The portrait is cropped again at the destination.
  remove(one,35);
  fold(first[1],portrait?up:down,37,6.4);
  tl.set(question,{visibility:'visible'},39);
  tl.set(first[0],{visibility:'hidden'},39.6);
  bridge(box[0][0],box[1][0],first[0],39.6,9.1);
  tl.fromTo(second[0],{visibility:'hidden'},{visibility:'visible',duration:0,immediateRender:false},48.7);
  print(second[1],portrait?right:left,46.6,5.1);
  write(question,46.3);
  tl.set(one,{visibility:'hidden'},49);
  // Hold 04. The shop moves down and across to the opposite column.
  // A single editorial cut takes us inside, before the close-up opens.
  remove(question,70);
  fold(second[0],portrait?down:left,71,5.8);
  tl.set(design,{visibility:'visible'},74)
    .set(second[1],{visibility:'hidden'},74.55);
  bridge(box[1][1],box[2][0],second[1],74.55,8.8);
  tl.set(third[0],{visibility:'visible'},83.35)
    .set(question,{visibility:'hidden'},83.35);
  print(third[1],portrait?up:right,80.9,5.9);
  write(design,81.85);
  // A single slice of the actual search photograph opens through the
  // gutter. focus.js measures this same box to align the optical O.
  remove(design,103.5);
  const gap=portrait?'inset(41.7% 0% 58.3% 0%)':'inset(0% 55.6% 0% 44.4%)';
  tl.fromTo(lens,{clipPath:gap},{clipPath:clear,duration:8.7,immediateRender:false},106.5)
    .set(lens,{visibility:'visible'},106.5)
    .set(design,{visibility:'hidden'},115.3)
    .set(paper,{opacity:1},116);
  gsap.set([one,question,design,second[0],third[0],lens],{visibility:'hidden'});
  // Explicit initial states make a seek into any chapter reversible.
  tl.invalidate().pause(0);
 }

 function select(i,forward){
  if(i===current)return;
  const focused=pages.findIndex(p=>p.contains(document.activeElement));
  if(i<0||i!==primed||!forward)halt();
  current=i;
  const change=selected!==i;
  if(i<0){
   pages.forEach(p=>p.inert=true);
   section.dataset.visit=lastTime>104?'lens':'turn';
   selected=-1;
   return;
  }
  section.dataset.visit=pages[i].dataset.page;
  pages.forEach((p,n)=>p.inert=n!==i);
  if(focused!==-1&&focused!==i)pages[i].querySelector('[tabindex]').focus({preventScroll:true});
  selected=forward?i:-1;
  if(change&&forward&&!blocked()){
   films[i].style.transition='';
   warm(i);
   prepare(i);
   const stamp=serial;
   cue=setTimeout(()=>{if(stamp===serial)run(i)},90);
  }
 }
 function enter(){
  active=true;body.classList.add('on-visit');
  document.dispatchEvent(new Event('kotto:visit'));
  if(optical.contains(document.activeElement))el('#mh').focus({preventScroll:true});
  optical.inert=true;stage.inert=body.classList.contains('on-search');
  stage.style.visibility='visible';
 }
 function leave(){
  active=false; halt();
  current=selected=-1;lastTime=-100;
  body.classList.remove('on-visit','visit-light');
  optical.inert=false; stage.inert=true;
  stage.style.visibility='hidden'; stage.style.transform='';
  if(!body.classList.contains('on-search'))theme.content='#161310';
  document.dispatchEvent(new Event('kotto:visit'));
 }
 function measure(){
  width=stage.offsetWidth; height=stage.offsetHeight;
  at=section.getBoundingClientRect().top+scrollY;
  travel=section.offsetHeight-height*(root.classList.contains('search-live')?2:1);
  portrait=phone.matches;
 }
 function paint(t){
  if(!active||!live)return;
  if(t===lastTime)return;
  const forward=t>lastTime;
  lastTime=t;
  sequence.time(t,true);
  const white=t<5.1||t>112.5;
  body.classList.toggle('visit-light',white);
  if(!body.classList.contains('on-search'))theme.content=white?'#10151a':'#fdfefe';
  // Stable ranges, with no cue for a shot crossed during a fast pass.
  let page=t>=107?-1:t>=83.5?2:t>=48.8?1:0;
  if(t<9||(t>=37&&t<48.8)||(t>=72&&t<83.5))page=-1;
  select(page,forward);
  if(page<0&&forward){
   if(t<9)prepare(0);
   else if(t<48.8)prepare(1);
   else if(t<83.5)prepare(2);
  }else if(page<0&&!forward&&primed>=0)halt();
 }
 // Both transfers take about a third of one viewport. Leave the rest
 // of each viewport free so a single swipe lands on a readable spread.
 const beats=[[0,16],[17,35],[29,53],[48,70],[60,89],[87,103],[100,116]];
 function timeAt(percent){
  for(let i=1;i<beats.length;i++){
   const [end,b]=beats[i];
   if(percent<=end){
    const [start,a]=beats[i-1];
    return a+(b-a)*(percent-start)/(end-start);
   }
  }
  return 116;
 }
 // Settle only between the two layouts, never in the neighbouring chapters.
 function settle(ratio,self){
  if(!live||!active||!travel||document.hidden||menu.open||theatre.open)return ratio;
  const y=self.start+ratio*(self.end-self.start);
  const rel=(y-at)/travel;
  let rest;
  if(rel>.184&&rel<.288)rest=rel<.225?.17:.293;
  else if(rel>.493&&rel<.598)rest=rel<.535?.48:.61;
  else return ratio;
  return (at+travel*rest-self.start)/(self.end-self.start);
 }
 let glide;
 function track(){
  if(!live||!travel)return;
  const y=scrollY-at,pre=height*.51;
  if(y>=-height*1.65&&y<travel+height){
   warm(0);
   if(y>-pre)warm(1);
   if(y>travel*.28)warm(2);
  }
  if(y<=-pre||y>travel+height*.97){
   if(active){glide.tween.pause();leave()}
   return;
  }
  const fresh=!active;
  if(fresh)enter();
  stage.style.transform=y<0?'translate3d(0,'+y+'px,0)':'';
  const time=y<0?16*(1+y/pre):timeAt(clamp(0,100,y/travel*100));
  // Only the small distance within a transition is eased. A large seek
  // renders its destination immediately, without flashing skipped videos.
  if(fresh||y<0||y>=travel||Math.abs(time-lastTime)>12){
   glide.tween.pause();glide.state.t=time;paint(time);
  }else glide(time);
 }
 function jump(index){
  if(index<0||index>2){el(index<0?'#hinge':'#search').scrollIntoView({behavior:'smooth'});return}
  scrollTo({top:at+travel*shots[index],behavior:'smooth'});
 }
 document.addEventListener('keydown',e=>{
  if(!active||!live||body.classList.contains('on-search')||el('dialog[open]')||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('input,textarea,select,[contenteditable]'))return;
  e.preventDefault();
  jump((lastTime<43?0:lastTime<78?1:2)+(e.key==='ArrowRight'?1:-1));
 });
 function resize(){
  if(!live||width===stage.offsetWidth&&height===stage.offsetHeight&&portrait===phone.matches)return;
  const preserve=active&&!body.classList.contains('on-search')&&width!==stage.offsetWidth;
  const fraction=(scrollY-at)/travel;
  glide.tween.pause();measure();compose();
  if(preserve&&fraction>=0&&fraction<=1)scrollTo({top:at+fraction*travel,behavior:'instant'});
  lastTime=-100;
  route?.refresh();track();
 }
 const observer=new ResizeObserver(resize);
 function enable(){
  root.classList.add('visit-live');
  live=true;stage.inert=true;
  measure();compose();
  const state={t:0};
  glide=gsap.quickTo(state,'t',{duration:.2,ease:'power2.out',onUpdate:()=>paint(state.t)});
  glide.state=state;
  route=ScrollTrigger.create({
   id:'02c-visit',trigger:section,start:'top 265%',end:'bottom top',
   snap:{snapTo:settle,inertia:false,delay:.17,duration:{min:.18,max:.33},ease:'power2.out'},
   onUpdate:track,onLeave:track,onLeaveBack:track,onEnter:track,onEnterBack:track,
   onRefresh:()=>{if(live&&width===stage.offsetWidth&&height===stage.offsetHeight){measure();track()}}
  });
  observer.observe(stage);
  track();
 }
 function disable(){
  observer.disconnect();
  route?.kill();glide.tween.kill();
  if(active)leave();
  live=false;sequence?.revert();seam.replaceChildren();
  root.classList.remove('visit-live');
  stage.inert=false;pages.forEach(p=>p.inert=false);
  for(const target of [stage,...stage.querySelectorAll('[style]')])target.removeAttribute('style');
 }
 function readBar(){
  if(live)return;
  const box=section.getBoundingClientRect();
  body.classList.toggle('spread-reading',box.top<55&&box.bottom>75);
 }
 function configure(){
  const enabled=space.matches&&!root.classList.contains('quiet');
  if(enabled){
   window.removeEventListener('scroll',readBar);
   body.classList.remove('spread-reading');
  }else window.addEventListener('scroll',readBar,{passive:true});
  if(enabled===live){readBar();return}
  const r=section.getBoundingClientRect();
  const restore=live?active&&!body.classList.contains('on-search'):r.top<=0&&r.bottom>innerHeight*.4;
  const index=live?(lastTime<43?0:lastTime<78?1:2):
   clamp(0,2,pages.findLastIndex(p=>p.getBoundingClientRect().top<=innerHeight*.45));
  document.dispatchEvent(new Event('kotto:before-visit-layout'));
  if(enabled)enable();else disable();
  if(restore){
   if(enabled)scrollTo({top:at+travel*shots[index],behavior:'instant'});
   else pages[index].scrollIntoView({block:'start',behavior:'instant'});
  }
  ScrollTrigger.refresh();
  readBar();
 }
 function anchor(){
  const hash=location.hash;
  const i=['#marketing','#marketing-question','#marketing-design'].indexOf(hash);
  if(i<0)return;
  const target=live?el(hash):pages[i];
  target.scrollIntoView({behavior:'instant',block:'start'});
  track();
 }
 root.classList.add('visit-ready');
 document.addEventListener('kotto:motion',configure);
 window.addEventListener('pageshow',track);
 window.addEventListener('hashchange',anchor);
 // Resolve the fragment once the chapter layout exists. Waiting on the
 // last photo would rewind a visitor who has already started scrolling.
 document.addEventListener('DOMContentLoaded',()=>{
  if(performance.getEntriesByType('navigation')[0]?.type!=='back_forward')anchor();
 },{once:true});
 space.addEventListener('change',configure);
 configure();
})();
