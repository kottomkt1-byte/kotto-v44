(() => {
 'use strict';
 const root=document.documentElement;
 const stage=document.querySelector('.lens-passage');
 if(!stage||!window.gsap||!window.ScrollTrigger)return;
 gsap.registerPlugin(ScrollTrigger);
 const one=s=>stage.querySelector(s);
 const deck=one('.lens-deck'),end=one('.end-paper'),pose=one('.end-pose');
 const opening=one('.opening'),filmFoot=one('.film-foot'),intro=one('#intro');
 const print=one('.print-scene'),plate=one('.print-field'),lens=one('.print-lens');
 const outside=one('#print-title span:first-child b'),inside=one('#print-title span+span b');
 const controls=one('.print-foot'),again=one('.refocus');
 const light=one('.lens-light'),edge=one('.lens-edge');
 const portrait=matchMedia('(max-aspect-ratio:9/10)');
 const theme=document.querySelector('meta[name=theme-color]');
 const mast=document.querySelector('body>.mast');
 let quiet=root.classList.contains('quiet'),reading=false,sequence,control;
 root.classList.add('has-print');
 controls.inert=true;
 again.hidden=false;
 // Place the left (upper on phones) opening of the original end plate
 // over the inner contour in the Seedream image before changing focus.
 function registration(){
  const w=deck.clientWidth,h=deck.clientHeight,m=portrait.matches;
  const pw=pose.clientWidth,ph=pose.clientHeight;
  const factor=Math.max(pw/(m?1080:1920),ph/(m?2340:1080));
  const x=w*.5+(m?-90:-393)*factor;
  const y=h*.5+(m?-134:117)*factor;
  const targetX=lens.offsetLeft,targetY=lens.offsetTop;
  // Width across the rim in the photograph, before the mobile rotation.
  const targetWidth=lens.offsetWidth*.409;
  const scale=targetWidth/((m?580:542)*factor);
  const tilt=parseFloat(getComputedStyle(lens).getPropertyValue('--tilt'))||0;
  const origin=(x+(pw-w)/2)+'px '+(y+(ph-h)/2)+'px';
  return {origin,x:targetX-x,y:targetY-y,scale,turn:tilt+(m?-68:11)};
 }
 // The timeline settles on its own even if a short wheel or touch stops
 // while the focal plane is crossing the acetate.
 function build(){
  const a=registration();
  const tl=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}});
  gsap.set(pose,{transformOrigin:a.origin});
  tl.fromTo([intro,filmFoot],{opacity:1},{opacity:0,duration:.26},0)
    .fromTo(end,{opacity:0},{opacity:1,duration:.22},.07)
    .fromTo(opening,{opacity:1},{opacity:0,duration:.09},.28)
    .fromTo(pose,{x:0,y:0,rotation:0,scale:1},
        {x:a.x,y:a.y,rotation:a.turn,scale:a.scale,duration:.97,ease:'power2.inOut'},.14)
    .fromTo(pose,{filter:'blur(0px)'},{filter:'blur(9px)',duration:.42},.52)
    .fromTo(print,{opacity:0},{opacity:1,duration:.46},.70)
    .fromTo(plate,{filter:'blur(8px)'},{filter:'blur(0px)',duration:.65,ease:'power2.out'},.82)
    .to(end,{opacity:0,duration:.03},1.16)
    .addLabel('paper',1.02)
    .fromTo(outside,{opacity:0,filter:'blur(5px)'},{opacity:1,filter:'blur(0px)',duration:.60,ease:'sine.inOut'},'paper')
    .fromTo(light,{x:307,opacity:0},{x:521,opacity:.74,duration:.52,ease:'sine.in'},'paper-=.15')
    .to(light,{x:885,opacity:0,duration:.8,ease:'sine.out'},'paper+=.37')
    .fromTo(edge,{strokeDashoffset:112,opacity:0},{strokeDashoffset:-560,opacity:.65,duration:.68},'paper-=.04')
    .to(edge,{strokeDashoffset:-750,opacity:0,duration:.47,ease:'sine.out'},'paper+=.64')
    .fromTo(inside,{opacity:0,filter:'blur(12px)'},{opacity:1,filter:'blur(0px)',duration:.76,ease:'sine.inOut'},'paper+=.35')
    .fromTo(controls,{opacity:0},{opacity:1,duration:.42},'paper+=.79')
    .addLabel('read',2.23);
  return tl;
 }
 function switchTo(next,immediate=false){
  if(reading===next&&!immediate)return;
  const wasFocused=(next?filmFoot:controls).contains(document.activeElement);
  reading=next;
  deck.classList.toggle('is-reading',next);
  filmFoot.inert=next;
  controls.inert=!next;
  if(wasFocused){
   const target=next?(quiet?one('.print-foot a'):again):one('.film-foot a');
   target.focus({preventScroll:true});
  }
  document.dispatchEvent(new CustomEvent('kotto:paper',{detail:{active:next}}));
  if(next)theme.content='#ebe4da';
  else theme.content=root.dataset.film==='dark'?'#0b0c0f':'#e6e5e3';
  if(quiet||immediate)sequence.pause().progress(next?1:0);
  else if(next)sequence.timeScale(1).play();
  else sequence.timeScale(2.1).reverse();
 }
 // The lens, the clear edge and the joint are consecutive exposures. Leave the
 // source photo registered from "seat" onward. Only the light and text change.
 const fitting=one('.pad-scene'),visual=one('.pad-visual');
 const negative=one('.pad-dusk'),switcher=one('.pad-play'),fitControls=one('.pad-foot');
 const captions=one('#fit-title').querySelectorAll('span');
 const menu=document.getElementById('navigation');
 const replayText={play:'연출 일시정지',held:'연출 이어 보기',end:'연출 다시 보기'};
 const focalFalloff=one('.pad-day').cloneNode(true);
 focalFalloff.className='pad-field pad-focus';
 negative.before(focalFalloff);
 let atPad=false,atRim=false,userPaused=false,inFrame=true;
 const held=()=>quiet||userPaused||!inFrame||document.hidden||menu.open;
 function playState(name,button=switcher){
  if(button.dataset.state===name)return;
  button.dataset.state=name;
  button.setAttribute('aria-label',(button===switcher?'코받침 ':'림 ')+replayText[name]);
 }
 function meter(){
  const t=shot.time(),dark=t>=1.02;
  if(document.body.classList.contains('on-fitting')!==dark){
   document.body.classList.toggle('on-fitting',dark);
   if(reading)theme.content=dark?'#161310':'#ebe4da';
  }
  switcher.style.setProperty('--remaining',1-shot.progress());
  if(shot.progress()===1)playState('end');
 }
 const shot=gsap.timeline({paused:true,id:'02c-fitting',defaults:{ease:'sine.inOut'},onUpdate:meter});
 shot
  .addLabel('paper',0)
  .fromTo(one('#print-title'),{opacity:1},{opacity:0,duration:.38},.48)
  .fromTo(controls,{visibility:'visible'},{visibility:'hidden',duration:.01},.44)
  .fromTo(lens,{filter:'blur(0px)'},{filter:'blur(12px)',duration:.36},.67)
  .addLabel('edge',.91)
  .fromTo(fitting,{opacity:0},{opacity:1,duration:.45,ease:'power2.out'},'edge')
  .fromTo(visual,{filter:'blur(11px)'},{filter:'blur(0px)',ease:'power2.out',duration:.57},'edge')
  .fromTo(visual,{scale:1.23},{scale:1,duration:2.31,ease:'power2.out'},'edge')
  .fromTo(focalFalloff,{opacity:1},{opacity:0,duration:.49},2.16)
  .fromTo(fitControls,{opacity:0},{opacity:1,duration:.38},1.14)
  .addLabel('seat',2.39)
  .addLabel('flag',3.22)
  .fromTo(negative,{'--sweep':'-45%'},{'--sweep':'146%',duration:1.72},'flag')
  .addLabel('words',4.20)
  .fromTo(captions[0],{opacity:0,filter:'blur(6px)'},{opacity:1,filter:'blur(0px)',duration:.65},'words')
  .fromTo(captions[1],{opacity:0,filter:'blur(6px)'},{opacity:1,filter:'blur(0px)',duration:.68},'words+=0.36')
  .addLabel('read',5.24)
  .to({p:0},{p:1,duration:1.51,ease:'none'},'read');
 // A failed download still leaves a single usable plate and live copy.
 const sun=one('.pad-day img'),night=one('.pad-dusk img');
 let loadLimit;
 const ready=()=>sun.complete&&night.complete;
 function imageState(){
  const lost=img=>img.complete&&!img.naturalWidth;
  const missing=lost(sun)||lost(night);
  fitting.classList.toggle('missing-day',lost(sun));
  fitting.classList.toggle('missing-night',lost(night));
  fitting.classList.toggle('no-pad-image',lost(sun)&&lost(night));
  switcher.hidden=missing;
  if(ready()||missing)clearTimeout(loadLimit);
  if(atPad&&missing)shot.pause().progress(1);
  else if(atPad&&ready()&&shot.time()===0)resume();
 }
 for(const img of [sun,night]){
  img.addEventListener('load',imageState);
  img.addEventListener('error',imageState);
 }
 imageState();
 fitControls.inert=true;
 function resume(){
  if(!atPad)return;
  if(atRim){resumeRim();return}
  if(held()||shot.progress()===1||(!ready()&&shot.time()===0))shot.pause();
  else{playState('play');shot.timeScale(1).play()}
 }
 function startShot(){
  // On a cold link, hold on the lens until both exposures are available.
  // A stalled request must not leave the fitting copy out of view.
  if(!ready()){
   sun.fetchPriority=night.fetchPriority='high';
   loadLimit=setTimeout(()=>{
    if(atPad&&!ready())shot.pause().progress(1);
   },3200);
  }
  shot.pause(0);meter();resume();
 }
 function selectPad(next,jump){
  clearTimeout(loadLimit);
  const active=document.activeElement;
  const moveFocus=(next?controls:fitControls).contains(active);
  atPad=next;
  userPaused=false;
  deck.classList.toggle('is-fitting',next);
  fitControls.inert=!next;
  controls.inert=next||!reading;
  if(moveFocus && reading){
   const target=next?((quiet||switcher.hidden)?one('.pad-foot a'):switcher):one('.print-foot a');
   if(!next)controls.style.visibility='visible';
   target.focus({preventScroll:true});
  }
  if(next){
   sequence.pause().progress(1);
   if(jump||quiet||switcher.hidden){shot.pause().progress(1);meter()}
   else startShot();
  }else{
   if(jump||quiet||!reading){shot.pause().progress(0);meter()}
   else shot.timeScale(4.5).reverse();
  }
 }
 // Keep the lens and pad on their final frames under the bevel. Move the
 // camera along the departing tangent, then illuminate the registered rim.
 const rim=one('.rim-scene'),rimControls=one('.rim-foot'),rimButton=one('.rim-play');
 const rimImages=[...rim.querySelectorAll('img')];
 const [key,,flash]=rimImages;
 const axis=(landscape,tall)=>()=>portrait.matches?tall:landscape;
 const rimShot=gsap.timeline({paused:true,id:'02c-rim',defaults:{ease:'sine.inOut'},onUpdate:rimMeter});
 rimShot
  .addLabel('seat',0)
  .fromTo(one('#fit-title'),{opacity:1},{opacity:0,duration:.48},.2)
  .fromTo(one('.pad-track'),{xPercent:0,yPercent:0,scale:1},
    {xPercent:axis(-8,1),yPercent:axis(2,-8),scale:axis(1.68,1.26),duration:1.61},.24)
  .fromTo(one('.pad-track'),{opacity:1},{opacity:.12,duration:.66},.81)
  .addLabel('rim',.78)
  .fromTo(one('.rim-film'),{opacity:0},{opacity:1,duration:.8},'rim')
  .fromTo(one('.rim-track'),{scale:axis(1.60,1.9),xPercent:axis(27,-10),yPercent:axis(-1,30)},
    {scale:1,xPercent:0,yPercent:0,duration:3.71,ease:'sine.inOut'},'rim')
  .addLabel('light',1.05)
  .fromTo(one('.rim-dark'),{opacity:1},{opacity:0,duration:1.89},'light')
  .fromTo(one('.rim-flash'),{opacity:0},{opacity:1,duration:.67},'light+=.29')
  .fromTo(one('.rim-flash'),{maskPosition:'0% 100%'},{maskPosition:'100% 0%',duration:2.46},'light+=.42')
  .to(one('.rim-flash'),{opacity:0,duration:.55},3.65)
  .addLabel('words',3.15)
  .fromTo(one('#rim-title span'),{opacity:0,filter:'blur(5px)'},
    {opacity:1,filter:'blur(0px)',duration:.71},'words')
  .fromTo(one('#rim-title strong'),{opacity:0,filter:'blur(10px)'},
    {opacity:1,filter:'blur(0px)',duration:1.02},'words+=.41')
  .addLabel('hold',4.58)
  .to({p:0},{p:1,duration:1.67,ease:'none'},'hold');
 function rimMeter(){
  rimButton.style.setProperty('--remaining',1-rimShot.progress());
  if(rimShot.progress()===1)playState('end',rimButton);
 }
 let rimLimit;
 const rimReady=()=>rimImages.every(img=>img.complete);
 function rimImageState(){
  const failed=img=>img.complete&&!img.naturalWidth;
  rim.classList.toggle('no-key',failed(key));
  rim.classList.toggle('no-flash',failed(flash));
  rimButton.hidden=rimImages.some(failed);
  if(rimReady()||rimButton.hidden)clearTimeout(rimLimit);
  if(atRim&&rimButton.hidden)rimShot.pause().progress(1);
  else if(atRim&&rimReady())resumeRim();
 }
 for(const img of rimImages){
  img.addEventListener('load',rimImageState);
  img.addEventListener('error',rimImageState);
 }
 rimImageState();
 rimControls.inert=true;
 function resumeRim(){
  if(held()||rimShot.progress()===1||!rimReady())rimShot.pause();
  else{playState('play',rimButton);rimShot.timeScale(1).play()}
 }
 function startRim(){
  playState('play',rimButton);
  if(!rimReady()){
   for(const img of rimImages)img.fetchPriority='high';
   rimLimit=setTimeout(()=>{
    if(atRim&&!rimReady())rimShot.pause().progress(1);
   },3200);
  }
  rimShot.pause(0);
  rimMeter();
  resumeRim();
 }
 function selectRim(next,jump){
  clearTimeout(rimLimit);
  const moveFocus=(next?fitControls:rimControls).contains(document.activeElement);
  atRim=next;
  userPaused=false;
  deck.classList.toggle('is-rim',next);
  rimControls.inert=!next;
  fitControls.inert=next||!atPad;
  if(moveFocus&&reading){
   const target=next?((quiet||rimButton.hidden)?one('.rim-foot a'):rimButton):one('.pad-foot a');
   target.focus({preventScroll:true});
  }
  if(next){
   clearTimeout(loadLimit);
   shot.pause().progress(1);meter();
   if(jump||quiet||rimButton.hidden)rimShot.pause().progress(1);
   else startRim();
  }else if(jump||quiet||rimButton.hidden)rimShot.pause().progress(0);
  else rimShot.timeScale(4.5).reverse();
 }
 for(const [button,tl,restart] of [[switcher,shot,startShot],[rimButton,rimShot,startRim]]){
  button.addEventListener('click',()=>{
   if(!atPad||quiet||atRim!==(button===rimButton))return;
   if(tl.progress()===1){userPaused=false;restart()}
   else if(userPaused){userPaused=false;resume()}
   else{userPaused=true;tl.pause();playState('held',button)}
  });
 }
 document.addEventListener('visibilitychange',resume);
 new MutationObserver(resume).observe(menu,{attributes:true,attributeFilter:['open']});
 let lastWidth=deck.clientWidth,lastHeight=deck.clientHeight;
 function update(){
  const h=deck.clientHeight,y=-stage.getBoundingClientRect().top;
  // On rotation, let the observer move the active anchor before interpreting
  // the old scroll offset in the new, much shorter or taller viewport.
  if(deck.clientWidth!==lastWidth&&h!==lastHeight)return;
  const threshold=Math.min(48,h*.055);
  const enter=y>(reading?threshold*.52:threshold);
  // Use the actual travel available to a sticky deck. Browser chrome changes
  // the visible height on touch devices without changing the scroll anchors.
  const travel=stage.offsetHeight-h;
  const near=y>h+travel*(atPad ? .004 : .03);
  const bevel=y>h+travel*(atRim ? .286 : .321);
  const inPassage=y<=stage.offsetHeight-h*.85;
  const restoring=y>h*1.33||(enter&&location.hash==='#knowledge'&&y>h*.6);
  if(enter!==reading)switchTo(enter,restoring||near||atPad);
  if(!enter&&shot.time()>0&&!atPad){shot.pause().progress(0);meter()}
  if(atRim&&!bevel)selectRim(false,!near);
  if(!near&&rimShot.time()>0)rimShot.pause().progress(0);
  if(near!==atPad)selectPad(near,!inPassage||!enter||bevel);
  if(bevel&&!atRim)selectRim(true,!inPassage||y>h+travel*.96);
  if(inFrame!==inPassage){
   inFrame=inPassage;
   if(!inFrame&&atRim)rimShot.pause().progress(1);
   else if(!inFrame&&atPad)shot.pause().progress(1);
   else resume();
  }
  document.body.classList.toggle('on-paper',reading&&y<stage.offsetHeight-mast.offsetHeight);
 }
 sequence=build();
 control=ScrollTrigger.create({
  trigger:stage,start:'top top',end:'bottom top',onUpdate:update,onRefresh:update,
  onLeave:update,onEnterBack:update,onLeaveBack:update
 });
 again.addEventListener('click',()=>{
  if(reading&&!atPad&&!quiet)sequence.timeScale(1).play('paper');
 });
 document.addEventListener('kotto:motion',event=>{
  quiet=event.detail.reduce;
  if(quiet){
   sequence.pause().progress(reading?1:0);
   shot.pause().progress(atPad?1:0);
   rimShot.pause().progress(atRim?1:0);
   meter();
  }
 });
 portrait.addEventListener('change',()=>{
  const t=rimShot.time();
  rimShot.invalidate().time(t,true);
  if(atRim)resumeRim();
 });
 // Keep the match point registered when the browser chrome changes height.
 const reframe=new ResizeObserver(()=>{
  const width=deck.clientWidth,height=deck.clientHeight;
  if(width===lastWidth&&height===lastHeight)return;
  const turned=width!==lastWidth&&(width>height)!==(lastWidth>lastHeight);
  lastWidth=width;lastHeight=height;
  if(turned&&inFrame&&reading){
   const target=one(atRim?'#rim':atPad?'#fitting':'#knowledge');
   target.scrollIntoView({behavior:'instant',block:'start'});
  }
  const time=sequence.progress(),wasPlaying=sequence.isActive();
  sequence.revert();sequence=build();
  sequence.progress(time);
  if(wasPlaying&&!quiet){
   if(reading)sequence.play();else sequence.timeScale(2.1).reverse();
  }else sequence.pause().progress(reading?1:0);
  control.refresh();
  update();
 });
 reframe.observe(deck);
 for(const link of deck.querySelectorAll('a.next-scene')){
  link.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   const target=document.getElementById(link.hash.slice(1));
   if(!target)return;
   e.preventDefault();
   target.scrollIntoView({behavior:quiet?'instant':'smooth',block:'start'});
   if(target.id==='craft')target.querySelector('button').focus({preventScroll:true});
  });
 }
 window.addEventListener('pageshow',update);
 update();
 ScrollTrigger.refresh();
})();
