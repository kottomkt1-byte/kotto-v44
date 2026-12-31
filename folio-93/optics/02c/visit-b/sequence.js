/* V44 · Marketing, B. Each spread permits at most one moving photograph.
   The six cuts use 24 fps sources. The original film remains on demand. */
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
 const films=pages.map(page=>page.querySelector('.frame video'));
 const reducedData=()=>!!navigator.connection?.saveData;
 let live=false, active=false, current=-1, lastTime=-100;
 let route,sequence,at=0,travel=0,width=0,height=0,portrait=false;
 let serial=0, cue=0, selected=-1, moving=-1;
 const shots=pages.map(page=>Number(page.dataset.position));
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
  if(!v)return;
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
 // The first 6 units run over the end of the hinge. Thereafter one unit
 // equals one percent of the 8.2-screen marketing chapter.
 const lead=6, radius=2.25, cuts=[16,28,39,50,62,74,86];
 const pageAt=t=>cuts.filter(c=>t>=lead+c).length;
 const line=p=>[...p.querySelectorAll(p===pages[1]&&portrait?'.w1,.split':'.word')];
 const clamp=gsap.utils.clamp;
 const inset=(x,y,w,h)=>'inset('+[y,width-x-w,height-y-h,x].map(n=>n+'px').join(' ')+')';
 function area(x,y,w,h,axis=.5,ay=.5){
  const sw=Math.max(w,h*7/3);
  return {x,y,w,h,crop:inset(x,y,w,h),shift:{x:x+(w-sw)*axis,y:y+(h-sw*3/7)*ay,scale:sw/width}};
 }
 function measureFrame(button){
  const css=getComputedStyle(button);
  const axis=key=>parseFloat(css.getPropertyValue(key))*.01;
  return area(button.offsetLeft,button.offsetTop,button.offsetWidth,button.offsetHeight,axis('--axis'),axis('--ay'));
 }
 function compose(){
  sequence?.revert();
  seam.replaceChildren();
  const box=pair.map(p=>p.map(measureFrame));
  const tl=sequence=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}});
  const show=(node,t)=>tl.set(node,{autoAlpha:1},t);
  const hide=(node,t)=>tl.set(node,{autoAlpha:0},t);
  const reveal=(node,mask,start,duration)=>tl.fromTo(node,{clipPath:mask},{clipPath:clear,duration},start);
  const fold=(node,mask,start,duration)=>tl.to(node,{clipPath:mask,duration,immediateRender:false},start);
  const write=(i,start)=>tl.fromTo(line(pages[i]),{y:16,clipPath:down},{y:0,clipPath:clear,duration:1.03,stagger:.11,ease:'power3.out'},start);
  const remove=(i,start)=>tl.to(line(pages[i]),{y:-14,clipPath:up,duration:.73,stagger:.06,ease:'power2.in',immediateRender:false},start);

  // Each mask has its own register. Move the uncropped image at a uniform
  // scale, then trim it to the new window. This keeps the faces undistorted.
  function plane(source,from,to,start,duration){
   const mask=document.createElement('div');
   const img=source.querySelector('img').cloneNode();
   img.alt='';
   mask.append(img);
   seam.append(mask);
   const end=start+duration;
   tl.set(mask,{clipPath:from.crop,visibility:'visible'},start)
     .set(img,from.shift,start)
     .to(mask,{clipPath:to.crop,duration},start)
     .to(img,{...to.shift,duration},start);
   hide(mask,end);
  }

  // The white split opens directly from the gap in the hinge.
  tl.addLabel('hinge',0);
  tl.fromTo(optical,{'--hinge-ink':1},{'--hinge-ink':0,duration:.88,ease:'sine.out'},0);
  reveal(paper,'inset(0% 50% 0% 50%)',.63,2.78);
  show(pages[0],0);
  reveal(pair[0][0],right,1.01,2.8);
  reveal(pair[0][1],left,1.23,2.83);
  write(0,3.7);
  pages.forEach((page,i)=>tl.addLabel(page.dataset.target,lead+shots[i]*100));

  // For each edit, keep one image present while the other closes and
  // opens. The entries specify the outgoing and incoming photo indices.
  const edits=[
   [1,1,portrait?down:left,right], // optician to the lens on the phone
   [1,0,portrait?up:left,portrait?down:right], // circle of light to shop
   [1,1,portrait?up:left,portrait?right:left], // same shop, customer's eyes
   [0,0,portrait?down:up,right], // a second expression in the portrait
   [1,0,left,portrait?up:left], // counter to street and entrance
   [1,0,portrait?up:right,portrait?down:left] // door to the consultation
  ];
  edits.forEach(([a,b,shut,open],i)=>{
   const start=lead+cuts[i]-radius,end=start+2*radius;
   const from=pair[i][a],to=pair[i+1][b];
   remove(i,start);
   fold(pair[i][1-a],shut,start+.26,1.32);
   show(pages[i+1],start+1.24);
   const fly=start+1.06,land=start+3.27;
   hide(from,fly);
   // For the shop-to-portrait transition the first movie frame and the
   // previous still are identical. Hand over without a jump in distance.
   plane(from,box[i][a],box[i+1][b],fly,land-fly);
   show(to,land);
   hide(pages[i],land);
   reveal(pair[i+1][1-b],open,start+2.62,1.58);
   write(i+1,end-1.32);
  });

  // Join both masks at the exact same pixel of F383. The final surface is
  // one image, including on narrow screens where the masks stack vertically.
  const join=lead+cuts[6]-radius,final=pair[7][0],target=box[7][0];
  const {x,y,w,h}=target;
  const edge=portrait?Math.round(h*.47):Math.round(w*.446);
  const parts=portrait?[inset(x,y,w,edge),inset(x,y+edge,w,h-edge)]:
                       [inset(x,y,edge,h),inset(x+edge,y,w-edge,h)];
  remove(6,join);
  const closed=portrait?inset(0,y+edge,width,0):inset(x+edge,0,0,height);
  pair[6].forEach((node,i)=>{
   const t=join+1,d=2.62,from=box[6][i],to={...target,crop:parts[i]};
   hide(node,t);
   plane(node,from,to,t,d);
   // Keep the two halves of the lens in register. Open from the shared
   // edge without dissolving the optician's face through the glass.
   const mask=document.createElement('div'),shutter=document.createElement('div');
   const img=final.querySelector('img').cloneNode();
   img.alt='';
   shutter.className='shutter';
   shutter.append(img);mask.append(shutter);seam.append(mask);
   tl.set(mask,{visibility:'visible',clipPath:from.crop},t)
     .set(img,target.shift,t)
     .to(mask,{clipPath:to.crop,duration:d},t);
   reveal(shutter,closed,t+1.09,1.49);
   hide(mask,t+d);
  });
  hide(pages[6],join+3.62);
  show(pages[7],join+3.62);
  write(7,join+3.22);

  // The search chapter begins on its own full-size copy of the same F383.
  // Expand the native still first and match the mobile crop before the O.
  const finish=lead+94.9,move=finish+.87;
  tl.addLabel('lens',finish);
  remove(7,finish);
  hide(final,move);
  plane(final,target,area(0,0,width,height),move,lead+100-move);
  show(lens,lead+99.22);
  tl.fromTo(lens,{opacity:0},{opacity:1,duration:.78,ease:'power2.in'},lead+99.22);
  hide(pages[7],lead+100);
  gsap.set([...pages,...edits.map((e,i)=>pair[i+1][e[1]]),lens],{visibility:'hidden'});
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
   section.dataset.visit=lastTime>lead+95?'lens':'turn';
   selected=-1;
   return;
  }
  section.dataset.visit=pages[i].dataset.page;
  pages.forEach((p,n)=>p.inert=n!==i);
  if(focused!==-1&&focused!==i)pages[i].querySelector('[tabindex]').focus({preventScroll:true});
  selected=forward?i:-1;
  if(change&&forward&&films[i]&&!blocked()){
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
  if(!active||!live||t===lastTime)return;
  const forward=t>lastTime;
  lastTime=t;
  sequence.time(t,true);
  const dark=t<2||t>lead+98.3;
  body.classList.toggle('visit-light',dark);
  if(!body.classList.contains('on-search'))theme.content=dark?'#10151a':'#fdfefe';
  const u=t-lead;
  const turn=cuts.findIndex(c=>u>=c-radius+.63&&u<c+1.04);
  const page=t<3.1||turn>=0||u>=95.54?-1:pageAt(t);
  select(page,forward);
  if(page<0&&forward){
   if(t<3.1)prepare(0);
   else if(turn>=0)prepare(turn+1);
  }else if(page<0&&!forward&&primed>=0)halt();
 }
 // Only settle the narrow intervals between spreads. Whole reading
 // windows, the adjacent optical chapters and open dialogs scroll freely.
 function settle(ratio,self){
  if(!live||!active||!travel||document.hidden||menu.open||theatre.open)return ratio;
  const y=self.start+ratio*(self.end-self.start);
  const rel=100*(y-at)/travel;
  const dir=self.direction;
  const edge=height*.51*100/travel;
  // A single short wheel step should complete, not undo, a page turn.
  if(rel>-.91*edge&&rel<-.19*edge){
   return (at+(dir>0?0:-height*.52)-self.start)/(self.end-self.start);
  }
  if(rel>95.04&&rel<99.63){
   return (at+travel*(dir>0?1:.947)-self.start)/(self.end-self.start);
  }
  const c=cuts.find(boundary=>Math.abs(rel-boundary)<radius-.16);
  if(c===undefined)return ratio;
  const rest=c+dir*(radius+.16);
  return (at+travel*rest*.01-self.start)/(self.end-self.start);
 }
 let glide;
 function track(){
  if(!live||!travel)return;
  const y=scrollY-at,pre=height*.51;
  const time=y<0?lead*(1+y/pre):lead+clamp(0,100,y/travel*100);
  if(y>=-height*1.65&&y<travel){
   const nearest=pageAt(time);
   warm(nearest);
   if(y>=-pre)warm(nearest+1);
  }
  if(y<=-pre||y>travel+height*.97){
   if(active){glide.tween.pause();leave()}
   return;
  }
  const fresh=!active;
  if(fresh)enter();
  stage.style.transform=y<0?'translate3d(0,'+y+'px,0)':'';
  if(fresh||y<0||y>=travel||Math.abs(time-lastTime)>5){
   glide.tween.pause();glide.state.t=time;paint(time);
  }else glide(time);
 }

 function jump(index){
  if(index<0||index>=pages.length){el(index<0?'#hinge':'#search').scrollIntoView({behavior:'smooth'});return}
  scrollTo({top:at+travel*shots[index],behavior:'smooth'});
 }
 document.addEventListener('keydown',e=>{
  if(!active||!live||body.classList.contains('on-search')||el('dialog[open]')||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('input,textarea,select,[contenteditable]'))return;
  e.preventDefault();
  jump(pageAt(lastTime)+(e.key==='ArrowRight'?1:-1));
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
  const index=live?pageAt(lastTime):
   clamp(0,pages.length-1,pages.findLastIndex(p=>p.getBoundingClientRect().top<=innerHeight*.45));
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
  const i=pages.findIndex(page=>'#'+page.dataset.target===hash);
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
