// Six scenes. Both product selectors and the comparison table share one choice.
(()=>{
const routes=['opening','city','eyewear','criteria','faq','contact'];
const stops=[0,1.45,2.45,3.45,4.45,5.45];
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
let waiting,holding=false,lastY=scrollY,velocity=0,lastTime=0;

function indexAt(y){
 const n=y/height;
 return clamp(n<=stops[1]?n/stops[1]:n-stops[1]+1,0,last)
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
 node.inert=!on;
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
  // A direct jump can land just before the scheduled animation frame.
  if((at===0||at===1)&&!low&&raf){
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
 visible(faq,ramp(inStudio,.32,.83)*(1-ramp(atDoor,.055,.5)));
 visible(copy,ramp(inStudio,.35,.41)*(1-ramp(atDoor,.01,.32)));
 visible(entrance,ramp(atDoor,.15,.71));
 visible(invitation,ramp(atDoor,.18,.33));
 visible(external,ramp(atDoor,.59,.79));
 activate(eyewear,position>=1.76&&position<2.13);
 activate(criteria,position>=2.71&&position<3.12);
 activate(faq,position>=3.66&&position<4.12);
 activate(entrance,position>=4.83);
 lightPath.show(at);
 controls(at)
}

function stop(){
 clearTimeout(waiting);
 interrupt()
}
function shift(y){
 scrollTo(0,y);
 lastY=scrollY;
 paint(frameAt(y))
}
function visit(n,quick=false,settling=false){
 stop();
 const to=clamp(n,0,last);
 if(menu.open)menu.close();
 const end=Math.round(stops[to]*height);
 const distance=Math.abs(position-to);
 if(quick||low||distance<.002){shift(end);return}
 if(!settling)sounds.pulse(to===last?'door':to>2?'paper':'glass');
 function finish(){
  stage.style.opacity='';
  shift(end);
  move=null
 }
 // Menu jumps do not play the chapters in between.
 if(distance>1.02){
  move=gsap.timeline({onComplete:finish})
   .to(stage,{opacity:0,duration:.17,ease:'power1.in'})
   .call(()=>shift(end))
   .to(stage,{opacity:1,duration:.29,ease:'sine.out'});
  return
 }
 const start=position;
 const seconds=typography.lengths[Math.ceil(Math.max(start,to))];
 const duration=settling?.22+distance*1.16:Math.max(.28,distance*seconds);
 // Map each beat back to its scroll position, including the stationary margins.
 // Rendering from the same clock keeps the final line smooth on low-height screens.
 const clock={value:start};
 move=gsap.to(clock,{value:to,duration,ease:settling?'sine.inOut':'none',
   onUpdate:()=>{
    const value=clock.value,i=Math.floor(value),pause=i===0?.055:.12;
    const fraction=pause+(value-i)*(1-pause*2);
    const y=i===last?stops[last]:mix(stops[i],stops[i+1],fraction);
    scrollTo(0,y*height);
    lastY=scrollY;
    paint(value)
   },onComplete:finish
 })
}
function settle(){
 clearTimeout(waiting);
 if(holding||move||$('dialog[open]'))return;
 const raw=indexAt(scrollY);
 if(Math.abs(raw-Math.round(raw))<.003)return;
 const target=Math.round(raw+clamp(velocity*.087,-.15,.15));
 waiting=setTimeout(()=>{
  if(!holding&&!move&&!$('dialog[open]'))visit(target,false,true)
 },190)
}
function track(){
 const y=scrollY;
 if(move||y===lastY||$('dialog[open]'))return;
 const time=performance.now();
 velocity=(y-lastY)/clamp(time-lastTime,16,120);
 lastTime=time;
 lastY=y;
 paint(frameAt(y));
 settle()
}
function align(){
 const before=height;
 height=stage.offsetHeight;
 lightPath.resize();
 if(before!==height){
  stop();
  shift(Math.round(stops[Math.max(0,part)]*height))
 }else if(!move)paint(frameAt(scrollY))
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
addEventListener('resize',align);
addEventListener('wheel',settle,{passive:true});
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
