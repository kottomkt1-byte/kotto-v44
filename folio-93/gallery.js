import {mountDirectory,bindControls} from './directory.js?v=scroll-1';
import {startWall} from '../pair-93/wall.js?v=44.31';
import {exhibit} from './horizon.js?v=44.31';
import {touchFilm} from './touch-film.js?v=44.18';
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
let lens=null;
const show=exhibit(queue,!!film,()=>!!lens?.held);
const marker=el('.journey i'),contact=el('#contact button');
const endCard=el('#contact .end'),identity=el('.identity');
let settle=0,settleFrame=0,recentTime=0,cooling=0,lastReflection=-Infinity;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const state={active:!reduce.matches,moving:false,w:0,h:0,scroll:0,point:null,metrics:{},intro:1,restore:loadWall};
let render=null,raf=0,entered=-1,lastY=-1,drawn=0;
let wallMoving=true;
const limit=(x,l,h)=>Math.min(h,Math.max(l,x));
function queue(){
  if(!raf&&!document.hidden)raf=requestAnimationFrame(tick);
}
function measure(){
  state.w=innerWidth;state.h=film&&state.active?film.height:innerHeight;
  const top=s=>el(s).getBoundingClientRect().top+scrollY;
  state.metrics={studio:top('#studio'),bio:el('.biography').offsetTop,archive:top('#archive'),end:top('#contact')};
  state.metrics.services=el('#services').offsetTop;
  // The mobile root can include a toolbar spacer outside the scene track.
  const length=film&&state.active?document.body.offsetHeight:root.scrollHeight;
  state.metrics.span=Math.max(1,length-state.h);
  show.measure();
  const {studio,bio,archive,services,end,span}=state.metrics;
  // In motion the offers occupy the last viewport of the optics track.
  // In reading mode they have their own height before the contact section.
  sceneRange={width:state.w,height:state.h,stops:[0,studio,bio,archive,el('#optics').offsetTop,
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
  // Mouse, trackpad and touch share the native scroll position.
  if(film&&active&&lastY===state.metrics.span&&scrollY<lastY)film.keepEnd(lastY,state.metrics.span);
  const y=limit(scrollY,0,state.metrics.span);
  state.scroll=y;
  // On high refresh displays the small water loop is already composited
  // independently. Only rate-limit a stationary tower highlight, never scroll.
  if(active&&y>state.metrics.services-h*2.01&&y<=state.metrics.services-h){
    if(y===lastY&&now-lastReflection<15){queue();return}
    lastReflection=now;
  }
  const intro=entered<0?1:limit((now-entered)/1420,0,1);
  state.intro=1-Math.pow(1-intro,3);
  // While the finger is on the opening wall, the rest of the gallery has
  // the same pose up to the first coast cue. Always run the first update
  // after measuring, opening the page or crossing back into this region.
  const coast=state.metrics.studio-h*.48;
  const lensOnly=active&&lens&&state.lastFocus===lens&&(lens.held||intro===1)&&!point&&
    lastY>=0&&lastY<coast&&y<coast;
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
  if(!lensOnly){
    const covered=show.draw(state,now);
    const hideEnd=active&&Number(endCard.style.opacity||1)<.35;
    const hideIdentity=active&&y>h*.93;
    if(endCard.inert!==hideEnd)endCard.inert=hideEnd;
    if(identity.inert!==hideIdentity)identity.inert=hideIdentity;
    if(covered)return;
  }
  if(menu.open)return;
  // Only the relief sees the opening finger. Keep the coast and later
  // scenes independent of finger travel during a native scroll.
  if(lens&&(y>=h*1.25||(!lens.held&&now-lens.t>1400)))lens=null;
  if(lens?.held&&lens.pointerId===null)trackPan(lens,y,now);
  const focus=lens||point;
  // A decoder callback or a settling lens does not change the plaster.
  if(active&&!wallMoving&&!lens&&focus===state.lastFocus&&intro===1&&y<state.metrics.services&&
     state.lastDrawY===y&&state.lastMoving===state.moving)return;
  const throttle=focus&&now-focus.t<280?15:27;
  // queue() already merges touch samples into one pose per display frame.
  // Don't skip a frame when a finger moves again after a pause.
  if(active&&!lens&&state.lastMoving===state.moving&&now-drawn<throttle&&state.lastDrawY===y){queue();return}
  state.lastFocus=focus;state.lastMoving=state.moving;state.lastDrawY=y;drawn=now;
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
  film?.reset();finishScroll();show.restore(place);measure();
}
function openDialog(dialog){
  state.point=lens=null;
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
  e.preventDefault();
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
addEventListener('pagehide',()=>{show.hide()});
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
    if(open)panel.scrollTop=0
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

// A short pause between wheel notches or flicks should not resize every
// canvas twice. The video playhead still settles on its own shorter clock.
function cancelSettle(){
  clearTimeout(settle);cancelAnimationFrame(settleFrame);
  settle=settleFrame=0;
}
function finishScroll(){
  cancelSettle();
  state.moving=false;
  queue();
}
addEventListener('scroll',()=>{
  if(state.active){
    state.moving=true;
    cancelSettle();
    // A busy renderer can delay the next scroll event past the timeout.
    // Give native input a paint to cancel before reallocating full buffers.
    settle=setTimeout(()=>{
      settleFrame=requestAnimationFrame(()=>{
        settleFrame=requestAnimationFrame(finishScroll);
      });
    },310);
  }
  queue();
},{passive:true});
// The opening lens observes touches passively, even when the browser
// cancels pointer events to pan. Later chapters still accept taps only.
for(const event of ['pointermove','pointerdown'])addEventListener(event,e=>{
  if(e.pointerType!=='touch')pointer(e.clientX,e.clientY);
  // Some browsers wait for a minimum drag distance before touchmove.
  // Follow the primary pointer during that gap, then use touch events
  // alone: a native pan may deliver pointercancel but keep the touch.
  else if(event==='pointermove'&&lens?.held&&e.pointerId===lens.pointerId)follow(e);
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
// A native pan can deliver scroll and touchmove on different frames.
// Anchor at the last scroll position, so an early touch sample cannot
// also be applied as a scroll delta. A real sample always wins.
function trackPan(finger,y,now){
  const {w,h}=state;
  const dy=y-finger.scroll;
  if(dy){
    // A late sample may merely confirm the position bridged on the last
    // frame. It doesn't account for the new scroll delta as well.
    const confirmed=finger.bridged&&Math.abs(finger.x*w-finger.anchorX)<.25&&
      Math.abs(finger.y*h+finger.scroll-finger.anchor)<.25;
    finger.bridged=false;
    if((!finger.fresh||confirmed)&&finger.anchor!=null&&now-finger.t<180&&Math.abs(dy)<h*.16){
      const gap=finger.y*h+y-finger.anchor;
      if(gap*dy>0&&Math.abs(gap)<=Math.abs(dy)*2.5){
        const step=Math.abs(gap)<Math.abs(dy)?gap:dy;
        finger.y=limit(finger.y-step/h,0,1);
        finger.bridged=true;
        // Include shallow diagonals. Bound the estimate by the last
        // measured segment as well as the maximum horizontal distance.
        const travel=finger.y*h-finger.clientY;
        if(travel*finger.dy>0){
          const advance=finger.dx*Math.min(1,travel/finger.dy);
          finger.x=limit((finger.clientX+limit(advance,-14,14))/w,0,1);
        }
      }
    }
    finger.anchor=finger.y*h+y;
    finger.anchorX=finger.x*w;
    finger.scroll=y;
  }
  finger.fresh=false;
}
function follow(t){
  lens.dx=t.clientX-(lens.clientX??t.clientX);
  lens.dy=t.clientY-(lens.clientY??t.clientY);
  lens.clientX=t.clientX;lens.clientY=t.clientY;
  lens.x=limit(t.clientX/state.w,0,1);
  lens.y=limit(t.clientY/state.h,0,1);
  lens.fresh=true;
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
  const t=e.touches[0];
  lens={id:t.identifier,held:true,pointerId:tap?.id,scroll:Math.max(0,scrollY)};
  tap=null;
  follow(t);
},{passive:true});
addEventListener('touchmove',e=>{
  if(!lens?.held)return;
  const t=e.touches[0];
  if(e.touches.length!==1||t.identifier!==lens.id){cancelLens();return}
  lens.pointerId=null;
  follow(t);
},{passive:true});
addEventListener('touchend',e=>{
  if(!lens?.held)return;
  if(e.touches.length){cancelLens();return}
  const t=e.changedTouches?.[0];
  if(t&&t.identifier===lens.id)follow(t);
  lens.held=false;
  lens.t=performance.now();
  queue();
},{passive:true});
for(const event of ['touchcancel','pagehide','blur','orientationchange'])addEventListener(event,cancelLens,{passive:true});
// Keep the same scene and relative progress when the layout changes width.
// Browser toolbar height changes alone should never interrupt a native swipe.
let sceneRange;
function resize(){
  if(film&&!film.fit()&&state.active){
    film.keepEnd(lastY,state.metrics.span);
    queue();return;
  }
  // ResizeObserver can invalidate lastY between two resize events, before
  // the next paint. Keep the previous pose for the second projection.
  const prev=sceneRange,from=lastY<0?state.scroll:lastY;
  measure();
  // A desktop window can change only its height. All tracks scale with it.
  // fit() above already filtered mobile toolbar and zoom changes.
  if(!prev||from<0||(prev.width===state.w&&prev.height===state.h))return;
  const hi=prev.stops.findIndex(y=>y>=from && y>0);
  if(hi<1)return;
  const lo=hi-1,stops=sceneRange.stops;
  const fraction=limit((from-prev.stops[lo])/(prev.stops[hi]-prev.stops[lo]),0,1);
  const target=stops[lo]+fraction*(stops[hi]-stops[lo]);
  if(Math.abs(scrollY-target)>.5)scrollTo({top:target,behavior:'instant'});
  state.scroll=target;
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
  if(document.hidden){finishScroll();show.hide();cancelAnimationFrame(raf);raf=0;state.point=lens=null}
  else measure();
});
async function loadWall(){
  try{
    render=await startWall(el('#wall'),state,queue);
    if(render){wallMoving=true;entered=performance.now();queue()}else stillWall();
  }catch(err){stillWall();console.warn('Using still plaster background.',err)}
}
function stillWall(){
  root.classList.add('still');setMotion(false);motion.hidden=true;
}
bindControls(disabled=>setMotion(!disabled));measure();loadWall();
document.fonts.ready.then(measure);
