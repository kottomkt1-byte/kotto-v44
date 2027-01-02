// Six scenes. Both product selectors and the comparison table share one choice.
(()=>{
const routes=['opening','city','eyewear','criteria','faq','contact'];
const last=routes.length-1;
const labels=['','품목 선택','카페 비교','자주 묻는 질문','상담 문의','맨 위로 ↑'];
const stageImage=$('#stage'), firstText=$('#overture');
const criteria=$('#criteria'), faq=$('#faq'), entrance=$('#contact'), turn=$('.turn');
const summary=$('.comparison-copy'),copy=$('.script'),invitation=$('.invitation'),external=$('.external');
const meter=$('.index'), hand=$('.hand'), route=$('.route'), links=$$('.scene');
const rooms=$$('.room'),questions=$$('.q'),answers=$$('#explained p');
const eyewear=$('#eyewear'),optics=$('.optics'),selector=$('.selector');
const items=$$('.tabs button'),reflections=$$('.reflections canvas'),doors=$$('.entry img');
let height=stage.offsetHeight,position=0,part=-1,selected=0,productIndex=0;
$('.scale').setAttribute('d',Array.from({length:43},(_,i)=>'M0 '+(3.4+3.98*i)+'h'+(i%14===7?22:i%7===0?13:6)).join(' '));
cafeComparison.watch((index,choice,animate)=>{
 if(choice){
  const changed=index!==productIndex;
  if(animate&&changed&&part===2)
   reflections.forEach(pane=>pane.style.opacity=getComputedStyle(pane).opacity);
  productIndex=index;
  items.forEach((tab,n)=>{
   const on=n===index;
   tab.setAttribute('aria-pressed',on);
   doors[n].classList.toggle('chosen',on);
   reflections[n].classList.toggle('chosen',on)
  });
  $('.indicator').style.transform='translateY('+(58*index)+'px)';
  gsap.killTweensOf(reflections);
  if(animate&&changed&&part===2){
   sounds.pulse('glass');
   gsap.to(reflections,{opacity:i=>i===index?1:0,duration:.67,ease:'sine.inOut',overwrite:true,clearProps:'opacity'})
  }else gsap.set(reflections,{clearProps:'opacity'})
 }
 lightPath.choose(index,animate)
});
items.forEach((btn,n)=>btn.onclick=()=>cafeComparison.choose(n));
let waiting,holding=false,lastY=scrollY,wheel=false;
const coarse=matchMedia('(pointer:coarse)');
const touchScroll=()=>coarse.matches&&!wheel;
let origin=Math.round(indexAt(scrollY)),furthest=0;
// Count native travel only. Returning to a snap point must not erase a
// deliberate series of short swipes, or count the tween as another swipe.
let travel=0;
let followFrame=0,lastFrame=0,goal=0;

function indexAt(y){
 return clamp(y/height,0,last)
}
function frameAt(y){
 const q=indexAt(y),i=Math.floor(q);
 const pause=i===0?.055:.12;
 return i+clamp((q-i-pause)/(1-2*pause))
}
function controls(q){
 const nearest=Math.round(q);
 hand.setAttribute('transform','translate('+(100*q/last)+' 0)');
 if(part!==nearest){
  part=nearest;
  meter.textContent='0'+(part+1);
  turn.classList.toggle('back',part===last);
  turn.setAttribute('aria-label',part===last?'맨 위로':'다음 장면');
  route.hidden=!part||part===2;
  route.textContent=labels[part];
  route.setAttribute('href','#'+routes[(part+1)%routes.length]);
  links.forEach((node,i)=>{
   if(i===part)node.setAttribute('aria-current','step');
   else node.removeAttribute('aria-current')
  })
 }
 if(part)visible(route,1-ramp(Math.abs(q-part),.08,.36))
}
function activate(node,on){
 if(node.inert===on)node.inert=!on;
 node.classList.toggle('active',on)
}
// Keep text on a linear clock. The turning glass and the light use their own
// easing curves without changing the punctuation or order of the text.
function paint(q){
 position=low?Math.round(q):q;
 const scene=Math.floor(position),t=position-scene;
 const at=scene===0?clamp((pageTurn(t)-.055)/.89):scene+smooth(t);
 const inFrame=at-1,inMap=at-2,inStudio=at-3,atDoor=at-4;
 typography.seek(position);
 visible(targets[0],1-ramp(at,.015,.23));
 visible(targets[1],ramp(at,.62,.74));
 turnPage(at>=.5?1:0);
 if(state.p!==clamp(at)){
  progress(clamp(at));
  // Paint the lens in the same tick as the copy instead of trailing by one pose.
  if(raf){
   cancelAnimationFrame(raf);raf=0;render()
  }
 }
 visible(firstText,1-ramp(inFrame,.025,.34));
 firstText.inert=at>1.34;
 visible(stageImage,1-ramp(inFrame,.1,.54));
 visible(eyewear,ramp(inFrame,.12,.53)*(1-ramp(inMap,.14,.61)));
 visible(optics,ramp(inFrame,.55,.92));
 visible(selector,ramp(inFrame,.27,.45)*(1-ramp(inMap,.01,.33)));
 visible(criteria,ramp(inMap,.17,.61)*(1-ramp(inStudio,.17,.72)));
 visible(summary,ramp(inMap,.18,.31)*(1-ramp(inStudio,.01,.31)));
 visible(faq,ramp(inStudio,.32,.83)*(1-ramp(atDoor,.055,.44)));
 visible(copy,ramp(inStudio,.35,.41)*(1-ramp(atDoor,.01,.32)));
 visible(entrance,ramp(atDoor,.18,.62));
 visible(invitation,ramp(atDoor,.18,.33));
 visible(external,ramp(atDoor,.59,.79));
 activate(eyewear,position>=1.76&&position<2.13);
 activate(criteria,position>=2.71&&position<3.12);
 activate(faq,position>=3.66&&position<4.12);
 activate(entrance,position>=4.83);
 lightPath.show(at);
 controls(at)
}

// Follow slow drags directly. A large wheel step crosses the intervening light
// cues over several frames. New input replaces the target, never queues a tween.
function follow(now){
 followFrame=0;
 if(touchScroll()){paint(goal);return}
 const dt=clamp((now-lastFrame)/1000,0,.065);
 lastFrame=now;
 const gap=goal-position;
 const stride=dt*Math.max(1.12,Math.abs(gap)*2.5);
 if(Math.abs(gap)<=stride+.002){paint(goal);return}
 paint(position+Math.sign(gap)*stride);
 followFrame=requestAnimationFrame(follow)
}
function stop(){
 clearTimeout(waiting);
 cancelAnimationFrame(followFrame);followFrame=0;
 interrupt()
}
function shift(y){
 scrollTo(0,y);
 lastY=scrollY;
 origin=Math.round(indexAt(y));furthest=0;wheel=false;
 paint(frameAt(y))
}
function visit(n,quick=false,settling=false){
 const moving=!!followFrame;
 stop();
 const to=clamp(n,0,last);
 if(!settling||to!==origin)travel=0;
 if(menu.open)menu.close();
 const arrive=()=>shift(to*height);
 const distance=Math.abs(position-to);
 if(quick||low||distance<.002){arrive();return}
 if(!settling)sounds.pulse(to===last?'door':to>2?'paper':'glass');
 function finish(){
  stage.style.opacity='';
  arrive();
  move=null
 }
 // Menu jumps do not play the chapters in between.
 if(!settling&&distance>1.02){
  move=gsap.timeline({onComplete:finish})
   .to(stage,{opacity:0,duration:.17,ease:'power1.in'})
   .call(arrive)
   .to(stage,{opacity:1,duration:.29,ease:'sine.out'});
  return
 }
 const start=position,startIndex=scrollY/height;
 const seconds=typography.lengths[Math.ceil(Math.max(start,to))];
 const duration=settling
   ? .21+Math.min(1,distance)*(touchScroll()?.64:1.46)
   : Math.max(.28,distance*seconds);
 // Keep native scroll moving from its actual location during catch-up.
 // Chapter buttons still use the full, authored timeline and its margins.
 const clock={value:start};
 move=gsap.to(clock,{value:to,duration,ease:settling?(moving?'sine.out':'sine.inOut'):'none',
   onUpdate:()=>{
    const value=clock.value,i=Math.floor(value),pause=i===0?.055:.12;
    const fraction=pause+(value-i)*(1-pause*2);
    const index=settling?mix(startIndex,to,(value-start)/(to-start)):Math.min(last,i+fraction);
    scrollTo(0,index*height);
    lastY=scrollY;
    paint(value)
   },onComplete:finish
 })
}
function settle(){
 clearTimeout(waiting);
 if(holding||move||$('dialog[open]'))return;
 waiting=setTimeout(()=>{
  if(holding||move||$('dialog[open]'))return;
  const raw=indexAt(scrollY),delta=raw-origin,distance=Math.abs(delta);
  // Commit on distance, independent of the speed of the last input event.
  // A deliberate reversal or overshoot settles at the closest stop.
  const threshold=touchScroll()?Math.min(.14,110/height):Math.min(.28,(wheel?96:260)/height);
  const repeated=travel*delta>0&&Math.abs(travel)>=threshold*height;
  const advance=(distance>=threshold||repeated)&&distance<.5&&furthest-distance<.065;
  let target=advance?origin+Math.sign(delta):Math.round(raw);
  // A full reverse notch must not complete a tween in the old direction.
  if(wheel&&!coarse.matches&&!low&&Math.abs(travel)>=threshold*height&&
     (target-raw)*travel<0)target=travel>0?Math.ceil(raw):Math.floor(raw);
  // Without animation keep even small native offsets. Never rewind a
  // reduced-motion user's scroll just because they lifted their finger.
  if(target===origin&&(low||(touchScroll()&&distance<threshold))){furthest=distance;return}
  if(raw===target&&!followFrame&&position===target){
   origin=target;furthest=0;wheel=false;return
  }
  visit(target,false,true)
 },165)
}
function track(){
 if(lastY===last*height&&scrollY<lastY)window.v44Frame?.keepEnd(lastY,last*height,holding||move);
 const y=scrollY;
 if(move||y===lastY||$('dialog[open]'))return;
 const delta=y-lastY;
 if(travel*delta<0)travel=0;
 travel+=delta;
 furthest=Math.max(furthest,Math.abs(indexAt(y)-origin));
 goal=frameAt(y);
 lastY=y;
 if(low)paint(goal);
 else if(!followFrame){
  lastFrame=performance.now()-16;
  followFrame=requestAnimationFrame(follow)
 }
 settle()
}
let geometry;
function align(){
 const before=height;
 height=stage.offsetHeight;
 geometry=[stage.offsetWidth,height,devicePixelRatio].join('/');
 lightPath.resize();
 if(before!==height&&(move||followFrame)){
  // The painted scene can trail the native scroll target. Keep the current
  // tween or follow loop running and rebase only its scroll coordinates.
  scrollTo(0,lastY/before*height);
  lastY=scrollY;
  paint(position)
 }else if(before!==height){
  stop();
  travel=0;
  shift(Math.max(0,part)*height)
 }else if(!move&&!followFrame)paint(frameAt(scrollY))
}
function fromHash(){
 const n=location.hash==='#examples'?2:routes.indexOf(location.hash.slice(1));
 if(n!==-1)visit(n,true)
}
$('#criteria .read').onclick=()=>{stop();cafeComparison.open()};
turn.onclick=()=>visit((part+1)%routes.length);
for(const a of $$('a[href^="#"]')){
 a.addEventListener('click',e=>{
  const i=routes.indexOf(a.hash.slice(1));
  if(i!==-1){e.preventDefault();visit(i)}
 })
}
// Freeze the scene behind an open dialog, including a lens turn or a tab fade.
let suspended=[];
function syncDialogs(){
 if($('dialog[open]')){
  stop();
  travel=0;
  const tweens=[enter,qx.tween,qy.tween,...gsap.getTweensOf([...reflections,...answers,...$$('.cafe strong,.datum')])];
  for(const anim of [...tweens,...stage.getAnimations({subtree:true})]){
   if(anim.playState==='running'||anim.isActive?.()){
    anim.pause();suspended.push(anim)
   }
  }
  lightPath.hold(true)
 }else{
  for(const anim of suspended){
   if(anim.playState==='paused'||anim.parent&&anim.paused())anim.play()
  }
  suspended=[];
  lightPath.hold(false);
  if(!low&&window.stageReady&&enter.progress()<1)enter.play();
  settle()
 }
}
const dialogWatch=new MutationObserver(syncDialogs);
for(const dialog of $$('dialog'))dialogWatch.observe(dialog,{attributes:true,attributeFilter:['open']});
addEventListener('hashchange',fromHash);
addEventListener('pagehide',()=>{travel=0});
// A URL bar resize does not move the six stops. Rebuilding the lens or
// aligning to the nearest stop here would interrupt a finger mid-swipe.
addEventListener('resize',()=>{
 if(geometry===[stage.offsetWidth,stage.offsetHeight,devicePixelRatio].join('/')){
  window.v44Frame?.keepEnd(lastY,last*height,holding||move);
  return;
 }
 compose();
 align();
});
addEventListener('wheel',event=>{
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!event.deltaY||$('dialog[open]'))return;
 wheel=true;settle()
},{passive:true});
addEventListener('scroll',track,{passive:true});
document.addEventListener('motionchange',()=>{
 if(low){
  const elements=[...reflections,...answers,...$$('.cafe strong,.datum')];
  gsap.killTweensOf(elements);gsap.set(elements,{clearProps:'opacity'})
 }
 visit(part,true)
});
ScrollTrigger.create({trigger:'#opening',start:'top top',end:'bottom bottom',onUpdate:track});

// The windows and the list operate the same set of answers.
function illuminate(i,animate=true){
 const changed=i!==selected;
 selected=i;
 for(let n=0;n<questions.length;n++){
  const on=n===i;
  questions[n].setAttribute('aria-pressed',on);
  rooms[n].setAttribute('aria-pressed',on);
  answers[n].hidden=!on
 }
 lightPath.select(i,changed&&animate);
 if(changed&&animate){
  sounds.pulse('switch');
  gsap.killTweensOf(answers);
  if(!low)gsap.fromTo(answers[i],{opacity:.12},{opacity:1,duration:.26,ease:'sine.out',clearProps:'opacity'})
 }
}
questions.forEach((button,i)=>{
 rooms[i].onclick=button.onclick=()=>illuminate(i)
});
function stepWithin(direction){
 if(part===2)cafeComparison.choose((productIndex+direction+items.length)%items.length);
 else if(part===3)cafeComparison.step(direction);
 else if(part===4)illuminate((selected+direction+questions.length)%questions.length)
}
let touch;
stage.addEventListener('touchstart',e=>{
 wheel=false;
 holding=true;
 clearTimeout(waiting);
 touch=e.touches.length===1?e.touches[0]:null
},{passive:true});
function release(){holding=false;settle()}
stage.addEventListener('touchcancel',()=>{touch=null;release()},{passive:true});
stage.addEventListener('touchend',e=>{
 release();
 if(!touch||e.touches.length||!(part>=2&&part<=4))return;
 const finger=e.changedTouches[0];
 const dx=finger.clientX-touch.clientX,dy=finger.clientY-touch.clientY;
 const target=e.target.closest('.room,.q,#criteria button,.tabs button,.compare-link');
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6){
  if(e.cancelable)e.preventDefault();
  stepWithin(dx<0?1:-1)
 }else if(target&&e.cancelable&&Math.hypot(dx,dy)<9){
  // A tap immediately following a swipe may not generate a synthetic click.
  e.preventDefault();
  target.click()
 }
 touch=null
},{passive:false});
addEventListener('keydown',e=>{
 if(e.defaultPrevented||$('dialog[open]')||e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('select,input,textarea'))return;
 const keys={PageDown:part+1,PageUp:part-1,ArrowDown:part+1,ArrowUp:part-1,Home:0,End:last};
 if(Object.hasOwn(keys,e.key)){e.preventDefault();visit(keys[e.key]);return}
 if((part>=2&&part<=4)&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
  e.preventDefault();
  stepWithin(e.key==='ArrowRight'?1:-1);
  if(items.includes(document.activeElement))items[productIndex].focus({preventScroll:true});
  if(questions.includes(document.activeElement))questions[selected].focus({preventScroll:true})
 }
});

// The inquiry contains only text entered in this tab.
const contact=$('#form'),result=$('#result'),fallback=$('#fallback');
const address=$('#where'),product=$('#what'),message=$('#how');
function draft(){
 const item=product.value.trim();
 return ['안녕하세요. 카페 광고 상담을 받고 싶습니다.',address.value.trim(),
   item?'관심 품목  '+item:'',message.value.trim()].filter(Boolean).join('\n')
}
function composeMail(){
 result.textContent='';
 fallback.hidden=true;
 $('#compose').href='mailto:communication@kotto.kr?subject='+encodeURIComponent('카페 광고 문의')+'&body='+encodeURIComponent(draft())
}
$('#start').onclick=()=>{
 stop();composeMail();
 contact.showModal();contact.scrollTop=0;
 if(!low)contact.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'})
};
$('#close').onclick=()=>contact.close();
contact.addEventListener('click',e=>{if(e.target===contact)contact.close()});
contact.addEventListener('input',composeMail);
$('#copy').onclick=async()=>{
 if(!address.value.trim()){result.textContent='안경원 이름과 위치를 먼저 적어주세요.';address.focus();return}
 if(!product.value.trim()){result.textContent='알리고 싶은 품목을 적어주세요.';product.focus();return}
 const text=draft();
 try{await navigator.clipboard.writeText(text);result.textContent='문의 내용을 복사했습니다.'}
 catch{
  fallback.hidden=false;fallback.value=text;fallback.focus();fallback.select();
  let ok=false;
  try{ok=document.execCommand('copy')}catch{}
  fallback.hidden=ok;
  result.textContent=ok?'문의 내용을 복사했습니다.':'아래 내용을 선택해 복사해 주세요.'
 }
};
illuminate(0,false);paint(frameAt(scrollY));
Promise.allSettled([document.fonts.ready,...images.map(img=>img.decode()),...$$('.act img').map(img=>img.decode())]).then(()=>{
 if(!shots[1])compose();
 lightPath.prepareGlass();align();fromHash();window.filmReady=true
});
window.performanceReview={paint,visit,illuminate,compare:cafeComparison}
})();
