/* One playhead for the entire optician visit. The full-size dialog still
   plays the original, unlettered 16-second film at its authored speed. */
(()=>{
'use strict';
const baseURL=document.currentScript.src;
const revision=new URL(baseURL).search;
const clips=new URL('../step22-12/',baseURL);
const root=document.documentElement,body=document.body,el=s=>document.querySelector(s);
const section=el('#marketing'),optical=el('#optical'),stage=el('.visit-stage'),paper=el('.folio208');
const film=el('.cinema208'),screen=el('.rush211'),poster=film.querySelector('img'),lens=el('.visit-reel');
const pages=[...paper.querySelectorAll('.passage208')],shots=pages.map(p=>+p.dataset.position);
const stills=pages.map(p=>p.querySelector('img'));
const menu=el('#navigation'),theatre=el('#visit-theatre'),player=theatre.querySelector('video');
const theme=el('meta[name=theme-color]'),phone=matchMedia('(max-aspect-ratio:11/10)');
const space=matchMedia('(min-width:310px) and (min-height:340px)');
const by=t=>Math.min(1,Math.max(0,t));
const smooth=x=>by(x)*by(x)*(3-2*by(x));
const range=(x,a,b)=>smooth((x-a)/(b-a));
let live=false,active=false,route,at=0,travel=0,width=0,height=0,current=-1,lastTime=-1,typography;
const blocked=()=>!active||!live||menu.open||document.hidden||theatre.open||body.classList.contains('on-search');

for(const button of [film,...paper.querySelectorAll('.print208')]){
 button.addEventListener('click',()=>{
  if(live&&(!active||stage.inert))return;
  const src=new URL('../visit/visit-'+(phone.matches?'m':'w')+'.mp4',baseURL).href;
  if(player.src!==src)player.src=src;
  player.muted=true;player.currentTime=0;
  theatre.querySelector('.screening').scrollTop=0;
  theatre.showModal();resume();player.play().catch(()=>{});
 });
}
theatre.addEventListener('close',()=>{player.pause();theatre.querySelector('details').open=false;resume()});
if(!window.gsap||!window.ScrollTrigger||!root.classList.contains('has-print'))return;
gsap.registerPlugin(ScrollTrigger);

// Piecewise film coordinates. Allow the walking and door shots more travel
// than before, without lengthening the page or moving the following search.
const frames=[[-.04,0],[.04,8],[.131,16],[.262,48],[.392,76],[.522,96],
 [.55,103],[.652,168],[.717,205],[.796,278],[.879,334],[.978,383]];
// End frame (exclusive), exposures per original frame. The build reads
// this table too. Keep the two real edits at 48 and 289 as hard cuts.
// For each long close-up, budget about one distinct exposure per CSS
// pixel on a 1,000px-tall viewport. The scroll distances stay unchanged.
const exposures=[[8,64],[16,74],[47,18],[48,1],[76,20],[96,42],[103,26],[168,7],[205,8],[278,5],[288,10],[289,1],[334,10],[383,9]];
const first=[0],times=[];
for(const [end,count] of exposures){
 for(let n=first.length-1;n<end;n++){
  for(let j=0;j<count;j++)times.push(n+j/count);
  first.push(times.length);
 }
}
times.push(383);
function sampleAt(n){
 const i=Math.floor(n);
 return i>=383?first[383]:first[i]+Math.round((n-i)*(first[i+1]-first[i]));
}
function position(t){
 for(let i=1;i<frames.length;i++){
  const [a,x]=frames[i-1],[b,y]=frames[i];
  if(t<=b)return x+(y-x)*by((t-a)/(b-a));
 }
 return 383
}
const cuts=[0,16,48,76,96,168,278,334,384];
const pageFor=n=>cuts.findIndex(end=>end>n)-1;
const pageAt=t=>pageFor(Math.round(position(t)));
const layered=i=>i>=3&&i<=5;
function typeset(i){
 typography?.revert();typography=null;
 if(i<1||i>2)return;
 const box=pages[i],get=s=>box.querySelector(s);
 const tl=typography=gsap.timeline({paused:true,defaults:{ease:'power2.out'}});
 tl.to({p:0},{p:1,duration:1,ease:'none'},0);
 if(i===1){
  tl.fromTo(get('.what211'),{scale:1.085,xPercent:1.4},{scale:1,xPercent:0,duration:.66,ease:'sine.inOut'},.04);
  tl.fromTo(get('.ask211 span'),{xPercent:5.4},{xPercent:0,duration:.68},.06);
 }else if(i===2){
  tl.fromTo(box.querySelectorAll('.skill211 span'),{yPercent:12,opacity:.78},
   {yPercent:0,opacity:1,duration:.37,stagger:.073},.01);
  tl.fromTo(get('.lead211'),{xPercent:-3},{xPercent:0,duration:.54},0);
  tl.fromTo(get('.end211'),{xPercent:3},{xPercent:0,duration:.53},.09);
 }
 tl.progress(0);
}
function chapter(i){
 if(i===current)return;
 current=i;
 pages.forEach((p,j)=>p.classList.toggle('chosen211',i===j));
 section.dataset.visit=pages[i].dataset.page;
 typeset(i)
}
function still(i){
 chapter(i);
 if(poster.src!==stills[i].src)poster.src=stills[i].src;
 film.classList.remove('inked','running');paper.classList.remove('layered212');
 typography?.progress(1);
}
function commit(sample,decoder){
 // Commit the caption, shading, and image in the same paint, only when
 // the corresponding frame is on screen. Never show the next poster first.
 shown=sample;
 const n=times[sample];
 const i=pageFor(n);
 chapter(i);
 clearToolbar(n);
 if(typography)typography.progress(by((n-cuts[i])/(cuts[i+1]-cuts[i]-1)));
 if(!film.classList.contains('running'))film.classList.add('running');
 film.classList.toggle('inked',layered(i));
 paper.classList.toggle('layered212',layered(i));
 if(film.dataset.decoder!==decoder)film.dataset.decoder=decoder;
 film.dataset.sample=sample;
 film.dataset.frame=Math.round(n);
 if(lastTime===1)section.dataset.visit='lens';
}
const sink=window.createImageBitmap&&screen.getContext('bitmaprenderer',{alpha:false});
const ctx=sink?null:screen.getContext('2d',{alpha:false});
const nativeOnly=new URLSearchParams(location.search).has('native')||!window.VideoDecoder||
 !window.EncodedVideoChunk||!window.Worker||!window.createImageBitmap;
const forcedColors=matchMedia('(forced-colors:active)');
const staticOnly=()=>navigator.connection?.saveData||forcedColors.matches;
let reader=null,video=null,profile='',goal=-1,shown=-1,sent=-1,near=false,parkTimer;
let seeking=-1,failed=false,suspended=true,captionLift=0;
function clearToolbar(n){
 // Use the reserved toolbar area once per layout, never the live visual
 // viewport. Ease the lift with the moving captions, keeping both joins
 // and the storefront lettering on their original camera coordinates.
 const offset=captionLift*(range(n,76,89)*(1-range(n,158,168))+
  range(n,205,222)*(1-range(n,277,288)));
 if(offset)screen.style.transform='translate3d(0,-'+offset+'px,0)';
 else if(screen.style.transform)screen.style.removeProperty('transform');
}
function framing(){
 const ratio=width/height;
 if(phone.matches)return ratio<.515?['tall',648/1404]:ratio<.64?['phone',720/1280]:
  ratio<.85?['tablet',810/1080]:['square',912/960];
 return ratio<1.55?['compact',1152/864]:ratio<1.94?['laptop',1440/810]:['wide',1728/810];
}
function fit(){
 const [name,aspect]=framing();
 // Keep the frame full bleed. Limit cropping to the empty margins of
 // the original lettering on intermediate aspect ratios and split screens.
 const factor=aspect*height/width;
 const x=Math.max(1,Math.min(1.072,factor)),y=Math.max(1,Math.min(1.16,1/factor));
 Object.assign(screen.style,{width:x*100+'%',height:y*100+'%',left:50*(1-x)+'%',top:70*(1-y)+'%'});
 captionLift=Math.max(0,(window.v44Viewport?.cover||0)-.04*height);
 clearToolbar(times[shown]??0);
 if(profile&&profile!==name)release();
 profile=name;
}
function release(){
 clearTimeout(parkTimer);
 reader?.terminate();reader=null;
 if(video){
  const old=video;video=null;
  old.removeAttribute('src');old.load();
 }
 sent=seeking=shown=-1;failed=false;
}
function useful(n){
 if(blocked()||goal<0||shown===goal)return false;
 return shown<0||goal===n||(n-shown)*(goal-shown)>0&&Math.abs(n-shown)<Math.abs(goal-shown)
}
function showBitmap(image,n,mode){
 if(screen.width!==image.width||screen.height!==image.height){
  screen.width=image.width;screen.height=image.height;
 }
 if(sink)sink.transferFromImageBitmap(image);
 else {ctx.drawImage(image,0,0);image.close()}
 commit(n,mode)
}
// A browser without WebCodecs seeks the same short-GOP track.
// Consume one completed seek at a time, without queuing intermediate events.
function nativeSeek(){
 if(!video||video.readyState<1||video.seeking||seeking>=0||blocked()||goal<0||goal===shown)return;
 seeking=goal;video.currentTime=(goal+.25)/24;
}
function useNative(){
 reader?.terminate();reader=null;sent=-1;
 if(video||!profile||failed)return;
 const v=video=document.createElement('video');
 v.muted=v.defaultMuted=v.playsInline=true;v.preload='auto';
 v.onloadedmetadata=()=>{if(video===v)nativeSeek()};
 v.onseeked=async()=>{
  if(video!==v||v.seeking||seeking<0)return;
  const n=seeking;
  try{
   if(useful(n)){
    if(sink){
     const bitmap=await createImageBitmap(v);
     if(video===v&&useful(n))showBitmap(bitmap,n,'native');else bitmap.close();
    }else{
     if(screen.width!==v.videoWidth||screen.height!==v.videoHeight){
      screen.width=v.videoWidth;screen.height=v.videoHeight;
     }
     ctx.drawImage(v,0,0);commit(n,'native')
    }
   }
  }catch{if(video===v)v.onerror();return}
  if(video===v){seeking=-1;nativeSeek()}
 };
 v.onerror=()=>{
  if(video!==v)return;
  failed=true;video=null;seeking=-1;
  if(active)still(pageAt(lastTime))
 };
 v.src=new URL(profile+'.mp4'+revision,clips).href;
}
function warm(){
 if(!live||reader||video||failed||staticOnly()||!profile)return;
 clearTimeout(parkTimer);
 if(nativeOnly){useNative();return}
 try{
  const worker=reader=new Worker(new URL('visit-worker.js'+revision,baseURL));
  worker.onerror=e=>{e.preventDefault();if(reader===worker)useNative()};
  worker.onmessage=({data})=>{
   const {n,image}=data;
   if(reader!==worker){image?.close();return}
   if(data.fallback){useNative();return}
   if(useful(n)){
    try{showBitmap(image,n,'codec')}
    catch{image.close();useNative();return}
   }else image.close();
   worker.postMessage({ack:true,shown});
  };
  worker.postMessage({name:new URL(profile,clips).href,count:times.length});
 }catch{useNative()}
}
function request(n){
 if(!active)return;
 goal=sampleAt(n);
 const frame=Math.round(times[goal]);
 if(+film.dataset.aim!==frame)film.dataset.aim=frame;
 if(blocked())return;
 if(failed||staticOnly()){still(pageFor(times[goal]));return}
 warm();
 if(shown<0&&!film.classList.contains('running'))still(pageFor(times[goal]));
 if(video)nativeSeek();
 else if(reader&&sent!==goal){reader.postMessage({n:goal});sent=goal}
}
const approach=new IntersectionObserver(entries=>{
 near=entries.at(-1).isIntersecting;
 if(near){clearTimeout(parkTimer);warm()}
 else if(!active)park();
},{rootMargin:Math.round(innerHeight*5)+'px 0px '+Math.round(innerHeight*6)+'px'});
function park(){
 clearTimeout(parkTimer);
 parkTimer=setTimeout(()=>{if(!active&&!near)release()},24000)
}
// Smooth coarse input in scroll coordinates. Keeping one response distance
// across all shots avoids a different lag when a caption changes.
// There is no independent playback clock. A reversal replaces the old goal.
let cursor=null,destination=null,raf=0,previous=0,deadline=0,arrival=0;
function cancel(){
 cancelAnimationFrame(raf);raf=0;cursor=destination=null;
}
function tick(now){
 raf=0;
 if(blocked())return;
 const dt=Math.max(0,now-previous);
 previous=now;
 const remaining=destination-cursor;
 cursor=now>=deadline||Math.abs(remaining)*travel<.65?destination:
  cursor+remaining*(1-Math.exp(-dt/24));
 request(position(cursor));
 if(cursor!==destination)raf=requestAnimationFrame(tick);
}
function seek(t){
 if(blocked())return;
 const next=t;
 if(next===destination)return;
 const now=performance.now(),interval=now-arrival;
 arrival=now;
 const delta=Math.abs(next-cursor)*travel;
 const reverse=cursor!==null&&(next-destination)*(destination-cursor)<0;
 // Some touch browsers coalesce two refreshes into a 2–6 px step.
 // Fill those gaps with the same curve as a longer swipe. Keep direct
 // tracking for single pixels and consecutive display-rate events.
 const sparse=interval>22&&interval<85;
 const direct=delta<=1.01||(delta<=6&&!sparse&&!raf);
 if(cursor===null||reverse||direct||delta>height*.55||t>=.978||t<=0){
  cancel();cursor=destination=next;request(position(next));return
 }
 destination=next;
 deadline=now+85;
 if(!raf){
  // Submit the first sample during this scroll update. Deferring the
  // first decode until another rendering cycle costs a frame on touch.
  previous=now-1000/60;
  tick(now);
 }
}
function resume(){
 const stop=blocked();
 if(stop===suspended)return;
 suspended=stop;
 cancel();sent=-1;
 if(stop){
  reader?.postMessage({idle:true});
 }else if(lastTime!==-1)seek(lastTime);
}
function enter(){
 active=true;clearTimeout(parkTimer);
 body.classList.add('on-visit');document.dispatchEvent(new Event('kotto:visit'));
 if(optical.contains(document.activeElement))el('#mh').focus({preventScroll:true});
 optical.inert=true;stage.inert=body.classList.contains('on-search');stage.style.visibility='visible';
 theme.content='#07131c';resume();
}
function leave(){
 previousSeam=-1;active=false;lastTime=-1;goal=-1;resume();park();
 body.classList.remove('on-visit');optical.style.removeProperty('--hinge-ink');
 optical.inert=false;stage.inert=true;stage.style.visibility='hidden';stage.style.transform='';
 if(!body.classList.contains('on-search'))theme.content='#161310';
 document.dispatchEvent(new Event('kotto:visit'));
}
function measure(){
 width=stage.offsetWidth;height=stage.offsetHeight;
 at=section.getBoundingClientRect().top+scrollY;
 travel=section.offsetHeight-height*(root.classList.contains('search-live')?2:1);
 if(width&&height)fit();
}
let previousSeam=-1;
function paint(t){
 if(!live||!active||t===lastTime)return;
 lastTime=t;
 const seam=range(t,-.072,-.002);
 if(t<0||previousSeam!==1){
  optical.style.setProperty('--hinge-ink',1-range(t,-.091,-.067));
  paper.style.clipPath=seam>=1?'none':'inset(0 '+(100-100*seam)+'% 0 0)';
 }
 previousSeam=seam;
 seek(t);
 pages[0].style.opacity=range(t,-.027,.018);
 pages[7].style.opacity=1-range(t,.95,.994);
 if(current===7)section.dataset.visit=t===1?'lens':'08';
 const finish=range(t,.978,.999);
 lens.style.visibility=finish>0?'visible':'hidden';lens.style.opacity=finish;
}
function track(self){
 // Size changes are already observed. Reading the sticky area on every
 // scroll after a movie write would synchronously flush the whole document.
 if(!live||!travel)return;
 const y=(self?.scroll?.()??scrollY)-at,t=y/travel;
 if(t>-.39&&t<1.3)warm();
 if(t<=-.091||y>travel+height*.99){
  if(active)leave();
  return;
 }
 if(!active)enter();
 if(!window.v44Viewport)stage.style.transform=y<0?'translate3d(0,'+y+'px,0)':'';
 paint(Math.min(t,1));
}
function jump(i){
 if(i<0||i>=pages.length){el(i<0?'#hinge':'#search').scrollIntoView({behavior:'smooth'});return}
 scrollTo({top:at+travel*shots[i],behavior:'smooth'});
}
document.addEventListener('keydown',e=>{
 if(!active||!live||body.classList.contains('on-search')||el('dialog[open]')||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('input,textarea,select,[contenteditable]'))return;
 e.preventDefault();jump(current+(e.key==='ArrowRight'?1:-1));
});
function resize(){
 if(!live||width===stage.offsetWidth&&height===stage.offsetHeight)return;
 const position=lastTime;
 const preserve=active&&!body.classList.contains('on-search')&&width!==stage.offsetWidth;
 measure();
 if(!window.v44Position?.active&&preserve&&position>=0&&position<=1)scrollTo({top:at+position*travel,behavior:'instant'});
 cancel();sent=-1;
 if(near)warm();
 lastTime=-1;route?.refresh();track();
}
const observer=new ResizeObserver(resize);
function enable(){
 root.classList.add('visit-live');live=true;stage.inert=true;measure();
 route=ScrollTrigger.create({
  id:'02c-visit',trigger:section,start:'top 265%',end:'bottom top',
  onUpdate:track,onLeave:track,onLeaveBack:track,onEnter:track,onEnterBack:track,
  onRefresh:()=>{if(live&&width===stage.offsetWidth&&height===stage.offsetHeight){measure();track()}}
 });
 approach.observe(section);observer.observe(stage);track();
}
function disable(){
 approach.disconnect();near=false;observer.disconnect();route?.kill();if(active)leave();
 release();cancel();live=false;typography?.revert();typography=null;current=-1;
 film.classList.remove('running','inked');paper.classList.remove('layered212');
 pages.forEach(p=>p.classList.remove('chosen211'));
 root.classList.remove('visit-live');stage.inert=false;
 for(const target of [stage,paper,film,lens,...pages])target.removeAttribute('style');
}
function readBar(){
 if(live)return;
 const box=section.getBoundingClientRect();
 body.classList.toggle('spread-reading',box.top<55&&box.bottom>75);
}
function configure(){
 // A landscape browser bar can cross 340px while all the pinned frames
 // keep their original height. Keep the visit and search in the same mode.
 const vp=window.v44Viewport;
 const fits=vp?innerWidth>=310&&vp.frame>=340:space.matches;
 const enabled=fits&&!root.classList.contains('quiet');
 if(enabled){window.removeEventListener('scroll',readBar);body.classList.remove('spread-reading')}
 else window.addEventListener('scroll',readBar,{passive:true});
 if(enabled===live){readBar();return}
 const r=section.getBoundingClientRect();
 const restore=live?active&&!body.classList.contains('on-search'):r.top<=0&&r.bottom>innerHeight*.4;
 const index=live?pageAt(lastTime):Math.max(0,pages.findLastIndex(p=>p.getBoundingClientRect().top<=innerHeight*.45));
 document.dispatchEvent(new Event('kotto:before-visit-layout'));
 if(enabled)enable();else disable();
 if(restore&&!window.v44Position?.active){
  if(enabled)scrollTo({top:at+travel*shots[index],behavior:'instant'});
  else pages[index].scrollIntoView({block:'start',behavior:'instant'});
 }
 ScrollTrigger.refresh();readBar();
}
function anchor(){
 const i=pages.findIndex(p=>'#'+p.dataset.target===location.hash);
 if(i<0)return;
 const target=live?el(location.hash):pages[i];
 target.scrollIntoView({behavior:'instant',block:'start'});track();
}
new MutationObserver(resume).observe(menu,{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause();resume()});
document.addEventListener('kotto:search',resume);
document.addEventListener('kotto:motion',configure);
root.classList.add('visit-ready');
window.addEventListener('pageshow',()=>{track();resume()});
window.addEventListener('pagehide',()=>{suspended=true;cancel();sent=-1;reader?.postMessage({idle:true});player.pause()});
window.addEventListener('hashchange',anchor);
document.addEventListener('DOMContentLoaded',()=>{
 if(performance.getEntriesByType('navigation')[0]?.type!=='back_forward')anchor();
},{once:true});
if(window.v44Viewport)document.addEventListener('v44:viewport',()=>requestAnimationFrame(configure));
else space.addEventListener('change',configure);
configure();
})();
