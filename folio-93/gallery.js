import {mountDirectory,bindControls} from './directory.js?v=scroll-1';
import {startWall} from '../pair-93/wall.js?v=39.3';
import {exhibit} from './horizon.js?v=44.15';
import {touchFilm} from './touch-film.js?v=44.15';
const root=document.documentElement;
const film=touchFilm(root,queue);
// Opening a scene link should not play the whole scroll from the top.
if(['#writing','#archive','#renewal','#optics','#sea','#reflection','#mirrors','#services','#store','#brand'].includes(location.hash)){
  root.style.scrollBehavior='auto';
  addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    root.style.removeProperty('scroll-behavior');
  })),{once:true});
}
const el=s=>document.querySelector(s);
const menu=el('#navigation'),channels=el('#channels'),motion=el('#motion');
const show=exhibit(queue,!!film);
const marker=el('.journey i'),contact=el('#contact button');
let recentTime=0,cooling=0,lastReflection=-Infinity;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const state={active:!reduce.matches,w:0,h:0,scroll:0,point:null,metrics:{},intro:1,restore:loadWall};
let render=null,raf=0,entered=-1,lastY=-1,glide=null,drawn=0;
let wallMoving=true;
let lens=null;
const limit=(x,l,h)=>Math.min(h,Math.max(l,x));
function queue(){
  if(!raf&&!document.hidden)raf=requestAnimationFrame(tick);
}
function measure(){
  state.w=innerWidth;state.h=film&&state.active?film.height:innerHeight;
  const top=s=>el(s).getBoundingClientRect().top+scrollY;
  state.metrics={studio:top('#studio'),bio:el('.biography').offsetTop,archive:top('#archive'),end:top('#contact')};
  state.metrics.services=el('#services').offsetTop;
  state.metrics.span=Math.max(1,root.scrollHeight-state.h);
  show.measure();
  const {studio,bio,archive,services,end,span}=state.metrics;
  // In motion the offers occupy the last viewport of the optics track.
  // In reading mode they have their own height before the contact section.
  sceneRange={width:state.w,stops:[0,studio,bio,archive,el('#optics').offsetTop,
    state.active?services-state.h:services,end,span]};
  lastY=-1;wallMoving=true;queue();
}
function pointer(x,y,touch=false){
  if(!state.active||document.querySelector('dialog[open]'))return;
  state.point={touch,x:limit(x/state.w,0,1),y:limit(y/state.h,0,1),t:performance.now()};
  queue();
}
document.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'){state.point=null;queue()}},{passive:true});
function tick(now){
  raf=0;
  const {h,point,active}=state;
  if(document.hidden)return;
  // Advance the document and its pinned scenes in the same frame.
  const y=limit(glide?advanceWheel(now):scrollY,0,state.metrics.span);
  state.scroll=y;
  // On high refresh displays the small water loop is already composited
  // independently. Only rate-limit a stationary tower highlight, never scroll.
  if(active&&y>state.metrics.services-h*2.01&&y<=state.metrics.services-h){
    if(y===lastY&&now-lastReflection<15){queue();return}
    lastReflection=now;
  }
  const intro=entered<0?1:limit((now-entered)/1420,0,1);
  state.intro=1-Math.pow(1-intro,3);
  if(y!==lastY){
    const progress=limit(y/state.metrics.span,.001,1);
    marker.style.transform='scaleX('+progress.toFixed(5)+')';
    marker.style.setProperty('--inverse',String(1/progress));
    const flying=active&&lastY>=0&&Math.abs(y-lastY)>h*.006*Math.max(8,now-recentTime);
    recentTime=now;
    if(flying){
      state.quick=true;clearTimeout(cooling);
      cooling=setTimeout(()=>{state.quick=false;queue()},148);
    }
    root.classList.toggle('inside',y>h*.68);
    root.classList.toggle('in-gallery',y>=state.metrics.services-h*.14&&y<state.metrics.end-h*.12);
    root.classList.toggle('last-leaf',y>=state.metrics.end-h*.29);
    const margin=(film&&root.classList.contains('reading')) ? .04 : 0;
    root.classList.toggle('reading',y>h*(.19-margin)&&y<state.metrics.end-h*(.08-margin));
    lastY=y;
  }
  state.swiping=!!film?.moving;
  const covered=show.draw(state,now);
  if(glide)queue();
  const end=el('#contact .end');
  end.inert=active&&Number(end.style.opacity||1)<.35;
  el('.identity').inert=active&&y>h*.93;
  if(menu.open)return;
  if(covered)return;
  // Preserve scroll updates but avoid sending identical pointer poses at 144 Hz.
  // Only the relief sees the opening finger. Keep the coast and later
  // scenes independent of finger travel during a native scroll.
  if(lens&&(y>=h*1.25||(!lens.held&&now-lens.t>1400)))lens=null;
  const focus=lens||point;
  // A decoder callback or a settling lens does not change the plaster.
  if(film&&active&&!wallMoving&&!focus&&intro===1&&y<state.metrics.services&&state.lastDrawY===state.scroll)return;
  const throttle=focus&&now-focus.t<280?15:27;
  if(active&&now-drawn<throttle&&state.lastDrawY===state.scroll){queue();return}
  state.lastDrawY=state.scroll;drawn=now;
  const more=render?.(now,focus);
  wallMoving=more||intro<1;
  if(more||(state.active&&intro<1))queue();
}
function setMotion(on){
  const place=show.place();
  state.active=on;
  state.point=lens=null;
  motion.setAttribute('aria-pressed',String(!on));
  motion.title=on?'화면 움직임 끄기':'화면 움직임 켜기';
  root.classList.toggle('paused',!on);
  film?.reset();stopWheel();show.restore(place);measure();
}
function stopWheel(){glide=null}
function easeWheel(e){
  const mode=e.deltaMode;
  if(film||!state.active||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||
     e.defaultPrevented||!e.cancelable||Math.abs(e.deltaX)>=Math.abs(e.deltaY)||
     e.target.closest?.('#work-links')||document.querySelector('dialog[open]'))return stopWheel();
  const pixels=e.deltaY*(mode===1?34:mode===2?state.h:1);
  const y=scrollY,span=state.metrics.span;
  if((pixels<0&&y<=0)||(pixels>0&&y>=span))return stopWheel();
  e.preventDefault();
  // Each notch extends the destination without restarting the acceleration.
  // Reverse immediately. Fine pixel gestures already have some OS momentum.
  const time=performance.now();
  if(!glide||Math.abs(y-glide.y)>1||pixels*(glide.target-glide.y)<=0){
    const fine=mode===0&&(Math.abs(pixels)<36||!Number.isInteger(pixels));
    glide={y,target:y,speed:0,time,tau:fine?28:88};
  }
  glide.input=time;
  glide.target=limit(glide.target+pixels,0,span);
  queue();
}
function advanceWheel(now){
  const g=glide;
  if(Math.abs(scrollY-g.y)>1){stopWheel();return scrollY}
  // Exact critical damping in elapsed time. Catch up over a few paints
  // after a long stall, so the whole scroll never lands in a single jump.
  const dt=limit(now-g.time,0,120);
  g.time+=dt;
  const gap=g.target-g.y;
  const slope=g.speed-gap/g.tau;
  const decay=Math.exp(-dt/g.tau);
  g.y=g.target-(gap-slope*dt)*decay;
  g.speed=(g.speed-slope*dt/g.tau)*decay;
  // Keep fractional deltas across consecutive fine trackpad samples.
  if(Math.abs(g.target-g.y)<.5&&now-g.input>50){
    scrollTo({top:g.target,behavior:'instant'});
    stopWheel();
    return scrollY;
  }
  scrollTo({top:g.y,behavior:'instant'});
  return g.y;
}
function openDialog(dialog){
  stopWheel();state.point=lens=null;
  dialog.showModal();queue();
}
let hover=false,held=false;
function breathe(){
  state.attention=hover||held||contact.matches(':focus-visible')||channels.open;
  queue();
}
contact.addEventListener('pointerenter',e=>{hover=e.pointerType!=='touch';breathe()});
contact.addEventListener('pointerleave',()=>{hover=false;breathe()});
contact.addEventListener('pointerdown',()=>{held=true;breathe()});
for(const key of ['pointercancel','pointerup'])addEventListener(key,()=>{if(held){held=false;breathe()}},{passive:true});
for(const key of ['focus','blur'])contact.addEventListener(key,breathe);
channels.addEventListener('close',breathe);
const trigger=el('#menu');
trigger.onclick=()=>{if(!menu.open)openDialog(menu)};
// A fling can consume the compatibility click after a real tap. Accept a
// short stationary touch over this control only, never a drag or pinch.
// Skip the long pinned chapters when a visitor has already chosen a service.
// During the reveal the playbill is visually pinned to the glass. Navigate
// to its layout position, never to its temporarily translated paint box.
menu.querySelector('a[href="#services"]').addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  e.preventDefault();stopWheel();
  if(location.hash!=='#services')history.pushState(null,'','#services');
  const dest=el('#services');
  dest.scrollIntoView({behavior:'instant',block:'start'});
  requestAnimationFrame(()=>el('#services [data-work]').focus({preventScroll:true}));
});
let press=null;
trigger.addEventListener('touchstart',e=>{
  press=e.touches.length===1?e.touches[0]:null;
},{passive:true});
trigger.addEventListener('touchcancel',()=>{press=null},{passive:true});
trigger.addEventListener('touchend',e=>{
  const p=press,t=e.changedTouches[0];press=null;
  if(!p||!t||e.touches.length||t.identifier!==p.identifier||Math.hypot(t.clientX-p.clientX,t.clientY-p.clientY)>8)return;
  if(e.cancelable)e.preventDefault();
  if(!menu.open)openDialog(menu);
},{passive:false});
for(const d of [channels,menu]){
  d.addEventListener('close',queue);
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('nav a'))d.close()});
}
const directory=mountDirectory(menu,()=>openDialog(menu));
contact.onclick=()=>directory.showContact();
for(const button of document.querySelectorAll('[data-work]'))button.onclick=()=>directory.showWork(!!button.closest('#services'));
addEventListener('pagehide',()=>{show.hide();stopWheel()});
if(location.protocol==='file:'){
  for(const a of document.querySelectorAll('.main-links a'))a.href='dist/folio-93/'+a.getAttribute('href');
}

function bindWorkLinks(){
  const group=el('.work-group'),toggle=el('.work-toggle'),panel=el('#work-links');
  let leaving;
  function setOpen(open){
    clearTimeout(leaving);
    if(panel.hidden===!open)return;
    panel.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    if(open){stopWheel();panel.scrollTop=0}
  }
  group.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse')setOpen(true);
  });
  group.addEventListener('pointerleave',e=>{
    if(e.pointerType!=='mouse')return;
    leaving=setTimeout(()=>{
      if(!panel.querySelector(':focus-visible'))setOpen(false);
    },160);
  });
  toggle.addEventListener('click',()=>setOpen(panel.hidden));
  // On hybrid laptops a finger can tap the desktop link beside the chevron.
  el('.work-quick').addEventListener('click',e=>{
    if(e.pointerType==='touch'){e.preventDefault();setOpen(panel.hidden)}
  });
  group.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'&&!panel.contains(e.target)){
      e.preventDefault();setOpen(true);panel.firstElementChild.focus();
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||panel.hidden)return;
    if(panel.contains(document.activeElement))toggle.focus({preventScroll:true});
    setOpen(false);
  });
  const outside=e=>{if(!panel.hidden&&!group.contains(e.target))setOpen(false)};
  document.addEventListener('pointerdown',outside,{passive:true});
  document.addEventListener('focusin',outside);
  addEventListener('pagehide',()=>setOpen(false));
}
bindWorkLinks();

addEventListener('scroll',queue,{passive:true});
addEventListener('wheel',easeWheel,{passive:false});
for(const event of ['pointerdown','keydown','touchstart','blur','hashchange'])addEventListener(event,stopWheel,{passive:true});
// The opening lens observes touches passively, even when the browser
// cancels pointer events to pan. Later chapters still accept taps only.
for(const event of ['pointermove','pointerdown'])addEventListener(event,e=>{
  if(e.pointerType!=='touch')pointer(e.clientX,e.clientY);
},{passive:true});
let tap=null;
addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch')return;
 tap=e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
 if(state.point||lens){state.point=lens=null;queue()}
},{passive:true});
addEventListener('pointercancel',()=>{tap=null},{passive:true});
addEventListener('pointerup',e=>{
 if(e.pointerType!=='touch')return;
 if(tap&&tap.id===e.pointerId&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<7)pointer(e.clientX,e.clientY,true);
 tap=null
},{passive:true});
function follow(t){
  lens.x=limit(t.clientX/state.w,0,1);
  lens.y=limit(t.clientY/state.h,0,1);
  lens.t=performance.now();
  queue();
}
function cancelLens(){
  if(lens){lens=null;queue()}
}
addEventListener('touchstart',e=>{
  if(e.touches.length!==1){tap=null;cancelLens();return}
  if(!state.active||scrollY>=state.h||document.querySelector('dialog[open]')||
     e.target.closest('a,button,dialog,nav'))return;
  tap=null;
  const t=e.touches[0];
  lens={id:t.identifier,held:true};
  follow(t);
},{passive:true});
addEventListener('touchmove',e=>{
  if(!lens?.held)return;
  const t=e.touches[0];
  if(e.touches.length!==1||t.identifier!==lens.id){cancelLens();return}
  follow(t);
},{passive:true});
addEventListener('touchend',e=>{
  if(!lens?.held)return;
  if(e.touches.length){cancelLens();return}
  lens.held=false;
  lens.t=performance.now();
  queue();
},{passive:true});
for(const event of ['touchcancel','pagehide','blur','orientationchange'])addEventListener(event,cancelLens,{passive:true});
// Keep the same scene and relative progress when the layout changes width.
// Browser toolbar height changes alone should never interrupt a native swipe.
let sceneRange;
function resize(){
  if(film&&!film.fit()&&state.active){queue();return}
  stopWheel();
  const prev=sceneRange,from=lastY;
  measure();
  if(!prev||prev.width===innerWidth||from<0)return;
  const hi=prev.stops.findIndex(y=>y>=from && y>0);
  if(hi<1)return;
  const lo=hi-1,stops=sceneRange.stops;
  const fraction=limit((from-prev.stops[lo])/(prev.stops[hi]-prev.stops[lo]),0,1);
  scrollTo({top:stops[lo]+fraction*(stops[hi]-stops[lo]),behavior:'instant'});
}
addEventListener('resize',resize);
let bodyWidth=0,bodyHeight=0;
new ResizeObserver(([entry])=>{
 const {width,height}=entry.contentRect;
 if(width===bodyWidth&&Math.abs(height-bodyHeight)<1)return;
 bodyWidth=width;bodyHeight=height;
 if(film&&state.active&&state.w===innerWidth&&Math.abs(height-state.metrics.span-state.h)<2)return;
 measure()
}).observe(document.body);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){show.hide();cancelAnimationFrame(raf);raf=0;stopWheel();state.point=lens=null}
  else measure();
});
async function loadWall(){
  try{
    render=await startWall(el('#wall'),state,queue);
    if(render){entered=performance.now();queue()}else stillWall();
  }catch(err){stillWall();console.warn('Using still plaster background.',err)}
}
function stillWall(){
  root.classList.add('still');setMotion(false);motion.hidden=true;
}
bindControls(disabled=>setMotion(!disabled));measure();loadWall();
document.fonts.ready.then(measure);
