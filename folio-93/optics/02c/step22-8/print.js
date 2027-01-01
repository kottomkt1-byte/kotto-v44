(() => {
 'use strict';
 const root=document.documentElement;
 const printURL=new URL('../step22-2/print.js',document.currentScript.src);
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
    .fromTo(pose,{opacity:1},{opacity:.86,duration:.36},.55)
    .fromTo(print,{opacity:0},{opacity:1,duration:.49,ease:'sine.inOut'},.65)
    .set(end,{visibility:'hidden'},1.16)
    .to(end,{opacity:0,duration:.03},1.16)
    .addLabel('paper',.89)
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
  else if(next)sequence.timeScale(1.45).play();
  else sequence.timeScale(8).reverse();
 }
 // The lens, the clear edge and the joint are consecutive exposures. Leave the
 // source photo registered from "seat" onward. Only the light and text change.
 const fitting=one('.pad-scene'),visual=one('.pad-visual');
 const negative=one('.pad-dusk'),switcher=one('.pad-play'),fitControls=one('.pad-foot');
 const captions=one('#fit-title').querySelectorAll('span');
 const menu=document.getElementById('navigation');
 const replayText={play:'연출 일시정지',held:'연출 이어 보기',end:'연출 다시 보기'};
 // Only the selected picture source is prepared. Keep all original rasters.
 const photos=[...deck.querySelectorAll('.print-lens img,.pad-field img,.rim-film img,.hinge-film img')];
 for(const img of photos)img.decoding='async';
 const focalFalloff=one('.pad-day').cloneNode(true);
 focalFalloff.className='pad-field pad-focus';
 negative.before(focalFalloff);
 let atPad=false,atRim=false,atHinge=false,userPaused=false,inFrame=true;
 const held=()=>quiet||userPaused||!inFrame||document.hidden||menu.open;
 function playState(name,button=switcher){
  if(button.dataset.state===name)return;
  button.dataset.state=name;
  button.setAttribute('aria-label',(button===switcher?'코받침 ':button===rimButton?'림 ':'경첩 ')+replayText[name]);
 }
 let sweepState;
 function meter(){
  const t=shot.time(),dark=t>=1.02;
  // The light sweep has a fully transparent lead and an opaque tail.
  // Avoid painting the invisible layer at either end, also in reverse.
  const state=t<=1.41?'day':t>=2.7?'night':'move';
  if(sweepState!==state){sweepState=state;visual.dataset.sweep=state}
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
  .set(print,{visibility:'hidden'},1.37)
  .addLabel('edge',.91)
  .fromTo(fitting,{opacity:0},{opacity:1,duration:.45,ease:'power2.out'},'edge')
  .set(focalFalloff,{visibility:'hidden'},2.66)
  .fromTo(visual,{scale:1.23},{scale:1,duration:2.31,ease:'power2.out'},'edge')
  .fromTo(focalFalloff,{opacity:1},{opacity:0,duration:.49},2.16)
  .fromTo(fitControls,{opacity:0},{opacity:1,duration:.38},1.14)
  .addLabel('seat',2.39)
  .addLabel('flag',1.41)
  .fromTo(negative,{'--sweep':'-45%'},{'--sweep':'146%',duration:1.29},'flag')
  .addLabel('words',2.08)
  .fromTo(captions[0],{opacity:0,filter:'blur(6px)'},{opacity:1,filter:'blur(0px)',duration:.38},'words')
  .fromTo(captions[1],{opacity:0,filter:'blur(6px)'},{opacity:1,filter:'blur(0px)',duration:.44},'words+=.11')
  .addLabel('read',5.24)
  .to({p:0},{p:1,duration:1.51,ease:'none'},'read');
 // A failed download still leaves a single usable plate and live copy.
 const sun=one('.pad-day img'),night=one('.pad-dusk img');
 // Cache only the intentionally defocused duplicate, never the sharp negative.
 // The CSS version stays in place for uncovered corners, non-matching crops,
 // low-memory devices and during a resize. All coordinates are source pixels.
 let softWorker,softLayer,generation=0;
 function clearSoft(){
  ++generation;
  softWorker?.terminate();
  softWorker=null;
  softLayer?.remove();
  softLayer=null;
  focalFalloff.classList.remove('developed');
 }
 async function develop(){
  clearSoft();
  const token=generation;
  if(quiet||!inFrame||navigator.connection?.saveData||!window.OffscreenCanvas||
    !window.Worker||!window.createImageBitmap||!sun.decode||navigator.deviceMemory<4)return;
  try{
   await sun.decode();
   if(token!==generation||!inFrame||document.hidden)return;
   const box=getComputedStyle(sun),w=visual.clientWidth,h=visual.clientHeight;
   const matrix=new DOMMatrixReadOnly(box.transform);
   const x=parseFloat(box.left)+matrix.m41,y=parseFloat(box.top)+matrix.m42;
   const scale=sun.naturalWidth/parseFloat(box.width);
   const radius=parseFloat(getComputedStyle(focalFalloff).filter.slice(5));
   if(!(scale>0&&radius>0&&x<=0&&y<=0)||w>h*1.86||box.maskImage!=='none'||
     (w-x)*scale>sun.naturalWidth+.1||(h-y)*scale>sun.naturalHeight+.1)return;
   const iw=Math.round(w*scale),ih=Math.round(h*scale);
   const layer=document.createElement('canvas'),surface=layer.getContext('bitmaprenderer');
   if(!surface)return;
   const bitmap=await createImageBitmap(sun);
   if(token!==generation){bitmap.close();return}
   const worker=softWorker=new Worker(new URL('falloff-worker.js',printURL));
   worker.onerror=e=>{e.preventDefault();worker.terminate()};
   worker.onmessage=({data})=>{
    worker.terminate();
    if(!data)return;
    if(token!==generation||w!==visual.clientWidth||h!==visual.clientHeight||
      shot.time()>.88&&shot.time()<2.66){data.close();return}
    layer.width=iw;layer.height=ih;
    layer.setAttribute('aria-hidden','true');
    layer.addEventListener('contextlost',clearSoft,{once:true});
    surface.transferFromImageBitmap(data);
    softLayer=layer;
    focalFalloff.append(layer);
    focalFalloff.classList.add('developed');
   };
   worker.postMessage({bitmap,iw,ih,x:x*scale,y:y*scale,radius:radius*scale},[bitmap]);
  }catch{if(token===generation)clearSoft()}
 }
 let timer;
 const crop=new ResizeObserver(()=>{
  clearSoft();clearTimeout(timer);
  timer=setTimeout(develop,320);
 });
 crop.observe(visual);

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
  if(atHinge){hingePlayer.resume();return}
  if(atRim){rimPlayer.resume();return}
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
 // The final label begins a motionless reading hold. Skip only this
 // hold on touch so reverse motion starts immediately at a gentler rate.
 const touch=matchMedia('(pointer:coarse)');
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
   // The rim and hinge each retain an immediate load path when reached.
   sequence.pause().progress(1);
   if(jump||quiet||switcher.hidden){shot.pause().progress(1);meter()}
   else if(shot.reversed()&&shot.time()>0)resume();
   else startShot();
  }else{
   if(jump||quiet||!reading){shot.pause().progress(0);meter()}
   else rewind(shot,2.78);
  }
 }
 // Keep the lens and pad on their final frames under the bevel. Move the
 // camera along the departing tangent, then illuminate the registered rim.
 const rim=one('.rim-scene'),rimControls=one('.rim-foot'),rimButton=one('.rim-play');
 const rimImages=[...rim.querySelectorAll('img')];
 const [key,,flash]=rimImages;
 const axis=(landscape,tall)=>()=>portrait.matches?tall:landscape;
 const rimShot=gsap.timeline({paused:true,id:'02c-rim',defaults:{ease:'sine.inOut'}});
 rimShot
  .addLabel('seat',0)
  .fromTo(one('#fit-title'),{opacity:1},{opacity:0,duration:.48},.2)
  .fromTo(one('.pad-track'),{xPercent:0,yPercent:0,scale:1},
    {xPercent:axis(-8,1),yPercent:axis(2,-8),scale:axis(1.68,1.26),duration:1.61},.24)
  .fromTo(one('.pad-track'),{opacity:1},{opacity:.12,duration:.66},.81)
  .set(fitting,{visibility:'hidden'},1.59)
  .addLabel('rim',.78)
  .fromTo(one('.rim-film'),{opacity:0},{opacity:1,duration:.8},'rim')
  .fromTo(one('.rim-track'),{scale:axis(1.60,1.9),xPercent:axis(27,-10),yPercent:axis(-1,30)},
    {scale:1,xPercent:0,yPercent:0,duration:3.71,ease:'sine.inOut'},'rim')
  .addLabel('light',1.05)
  .fromTo(one('.rim-dark'),{opacity:1},{opacity:0,duration:1.89},'light')
  .fromTo(one('.rim-flash'),{opacity:0},{opacity:1,duration:.67},'light+=.29')
  .fromTo(one('.rim-flash'),{maskPosition:'0% 100%'},{maskPosition:'100% 0%',duration:2.46},'light+=.42')
  .to(one('.rim-flash'),{opacity:0,duration:.55},3.65)
  .addLabel('words',1.53)
  .fromTo(one('#rim-title span'),{opacity:0,filter:'blur(5px)'},
    {opacity:1,filter:'blur(0px)',duration:.38},'words')
  .fromTo(one('#rim-title strong'),{opacity:0,filter:'blur(10px)'},
    {opacity:1,filter:'blur(0px)',duration:.44},'words+=.13')
  .addLabel('hold',4.58)
  .to({p:0},{p:1,duration:1.67,ease:'none'},'hold');
 // The camera follows the rim to the joint. Only the region around the
 // moving leaf changes during the 36-frame, 24fps Blender exposure.
 const hinge=one('.hinge-scene'),hingeControls=one('.hinge-foot'),hingeButton=one('.hinge-play');
 const satin=one('.hinge-satin img'),strip=one('.hinge-window img'),mark=one('.hinge-mark');
 const exposures=[...hinge.querySelectorAll('[data-exposure]')];
 const paperURL=new URL('.',satin.src);
 let lastFrame=-1;
 function prepareHinge(){
  if(quiet)return;
  for(const img of exposures){
   const name='hinge-'+(portrait.matches?'m-':'')+img.dataset.exposure+'.webp';
   const url=new URL(name,paperURL).href;
   if(img.src!==url){
    img.src=url;
    img.decode?.().catch(()=>{});
   }
  }
 }

 // Keep the initial movie and fonts first. Warm one detail per idle slot,
 // in viewing order. selectDetail still handles jumps, cold loads and turns.
 let turn=0;
 function warmPrint(){
  const run=++turn;
  if(quiet||navigator.connection?.saveData||!inFrame)return;
  const queue=photos.slice();
  const next=()=>{
   if(run!==turn||!inFrame||quiet||!queue.length)return;
   if(document.hidden){document.addEventListener('visibilitychange',next,{once:true});return}
   const img=queue.shift();
   if(img.dataset.exposure && !img.getAttribute('src')){
    img.fetchPriority='low';
    img.src=new URL('hinge-'+(portrait.matches?'m-':'')+img.dataset.exposure+'.webp',paperURL).href;
   }
   if(!img.decode){schedule();return}
   img.decode().catch(()=>{}).then(schedule);
  };
  function schedule(){
   if(window.requestIdleCallback)requestIdleCallback(next,{timeout:150});
   else setTimeout(next,24);
  }
  schedule();
 }
 setTimeout(warmPrint,180);
 portrait.addEventListener('change',warmPrint);
 function advanceLeaf(time){
  const i=Math.min(35,Math.max(0,Math.floor((time-1.1)*24+1e-6)));
  if(lastFrame===i)return;
  lastFrame=i;
  strip.style.transform='translate3d('+(-100*(i%6)/6)+'%,'+(-100*Math.floor(i/6)/6)+'%,0)';
 }
 const hingeShot=gsap.timeline({paused:true,id:'02c-hinge',defaults:{ease:'sine.inOut'}});
 hingeShot
  .addLabel('rim',0)
  .fromTo(one('#rim-title'),{opacity:1},{opacity:0,duration:.51},.16)
  .fromTo(one('.rim-film'),{scale:1},{scale:1.26,duration:1.36},.12)
  .fromTo(one('.hinge-film'),{opacity:0},{opacity:1,duration:.87},.49)
  .set(rim,{visibility:'hidden'},1.37)
  .addLabel('pivot',1.1)
  .fromTo(one('.hinge-open'),{opacity:1},{opacity:0,duration:.98},'pivot+=1.49')
  .addLabel('edge',2.59)
  .fromTo(mark,{opacity:0},{opacity:1,duration:.64},'edge')
  .fromTo(mark,{maskPosition:'100% 50%'},{maskPosition:'0% 50%',duration:2.12},'edge')
  .to(mark,{opacity:0,duration:.41},4.27)
  .addLabel('words',1.28)
  .fromTo(one('#hinge-title span'),{opacity:0,filter:'blur(5px)'},{opacity:1,filter:'blur(0px)',duration:.38},'words')
  .fromTo(one('#hinge-title strong'),{opacity:0,filter:'blur(9px)'},{opacity:1,filter:'blur(0px)',duration:.45},'words+=.11')
  .fromTo(hinge.querySelectorAll('li'),{opacity:0,y:7},{opacity:1,y:0,stagger:.09,duration:.39},1.56)
  .addLabel('hold',5.71)
  .to({p:0},{p:1,duration:1.79,ease:'none'},'hold');

 // Both detail scenes hold the preceding view while loading. A missing or
 // stalled exposure must never hide the copy or block the next chapter.
 function detailPlayer(tl,button,images,current,paint){
  let timeout;
  const failed=img=>img.hasAttribute('src')&&img.complete&&!img.naturalWidth;
  const ready=()=>images.every(img=>img.hasAttribute('src')&&img.complete);
  function meter(){
   button.style.setProperty('--remaining',1-tl.progress());
   if(tl===hingeShot)advanceLeaf(tl.time());
   if(tl.progress()===1)playState('end',button);
  }
  function settle(end){
   clearTimeout(timeout);
   tl.pause().progress(end?1:0);
   meter();
  }
  function resume(){
   if(held()||tl.progress()===1||!ready())tl.pause();
   else{playState('play',button);tl.timeScale(1).play()}
  }
  function loaded(){
   paint(failed);
   button.hidden=images.some(failed);
   if(ready()||button.hidden)clearTimeout(timeout);
   if(!current())return;
   if(button.hidden)settle(true);
   else if(ready())resume();
  }
  function start(){
   settle(false);
   playState('play',button);
   if(!ready()){
    for(const img of images)img.fetchPriority='high';
    timeout=setTimeout(()=>{if(current()&&!ready())settle(true)},3200);
   }
   resume();
  }
  function enter(jump){
   if(jump||quiet||button.hidden)settle(true);
   else if(tl.reversed()&&tl.time()>0)resume();
   else start();
  }
  function leave(jump){
   clearTimeout(timeout);
   if(jump||quiet||button.hidden)settle(false);
   else rewind(tl,tl===hingeShot?3.63:4.5);
  }
  for(const img of images){
   img.addEventListener('load',loaded);
   img.addEventListener('error',loaded);
  }
  tl.eventCallback('onUpdate',meter);
  loaded();
  return {start,resume,enter,leave,settle};
 }
 const rimPlayer=detailPlayer(rimShot,rimButton,rimImages,()=>atRim&&!atHinge,failed=>{
  rim.classList.toggle('no-key',failed(key));
  rim.classList.toggle('no-flash',failed(flash));
 });
 const hingePlayer=detailPlayer(hingeShot,hingeButton,[satin,...exposures],()=>atHinge,failed=>{
  hinge.classList.toggle('no-satin',failed(satin));
  hinge.classList.toggle('no-mark',failed(mark));
  for(const img of exposures)img.classList.toggle('lost',failed(img));
  if(failed(satin)&&!mark.hasAttribute('src'))mark.src=new URL('hinge-'+(portrait.matches?'m-':'')+'mark.webp',paperURL);
 });
 rimControls.inert=hingeControls.inert=true;
 function selectDetail(name,next,jump){
  const last=name==='hinge';
  const [prev,foot,button,player]=last
   ?[rimControls,hingeControls,hingeButton,hingePlayer]
   :[fitControls,rimControls,rimButton,rimPlayer];
  const moveFocus=(next?prev:foot).contains(document.activeElement);
  if(last)atHinge=next;else atRim=next;
  userPaused=false;
  deck.classList.toggle('is-'+name,next);
  foot.inert=!next;
  prev.inert=next||!(last?atRim:atPad);
  if(moveFocus&&reading){
   const target=next?((quiet||button.hidden)?foot.querySelector('a'):button):prev.querySelector('a');
   target.focus({preventScroll:true});
  }
  if(next){
   if(last)rimPlayer.settle(true);
   else{clearTimeout(loadLimit);shot.pause().progress(1);meter()}
   prepareHinge();
   player.enter(jump);
  }else player.leave(jump);
 }
 for(const [button,tl,restart] of [[switcher,shot,startShot],[rimButton,rimShot,rimPlayer.start],[hingeButton,hingeShot,hingePlayer.start]]){
  button.addEventListener('click',()=>{
   if(!atPad||quiet||button!==(atHinge?hingeButton:atRim?rimButton:switcher))return;
   if(tl.progress()===1){userPaused=false;restart()}
   else if(userPaused){userPaused=false;resume()}
   else{userPaused=true;tl.pause();playState('held',button)}
  });
 }
 document.addEventListener('visibilitychange',resume);
 new MutationObserver(resume).observe(menu,{attributes:true,attributeFilter:['open']});
 let lastWidth=deck.clientWidth,lastHeight=deck.clientHeight;
 // Keep the lamp, acetate and hinge running at film speed once copy is in
 // focus. A fast scroll can advance the entrance but never rewind that light.
 function advance(tl,progress,readTime){
  // The static exposure can carry the copy while the optional glint loads.
  // Do not wait for the animation strip on a slow connection.
  if(tl.paused()&&tl.progress()===0&&progress>=1&&
    ((tl===hingeShot&&satin.naturalWidth)||(tl===rimShot&&key.naturalWidth)))tl.progress(1);
  if(tl.paused()||tl.reversed())return;
  const floor=gsap.utils.clamp(0,1,progress)*readTime;
  if(tl.time()<floor)tl.time(floor,false);
 }
 function rewind(tl,edge){
  // Skip the long stationary tail on the way back into a previous detail.
  tl.time(Math.min(tl.time(),edge),false).timeScale(touch.matches?5.5:8).reverse();
 }

 // #optical sticks to the end of its travel during the marketing reel.
 // A resize of the mast here must not move the origin to the active
 // scroll position and restart the opening movie under the other film.
 const origin=stage.closest('.optical-visit')||stage;
 let top=0,passageHeight=0,mastHeight=0;
 function measurePaper(){
  top=origin.getBoundingClientRect().top+scrollY;
  passageHeight=stage.offsetHeight;mastHeight=mast.offsetHeight;
 }
 function refreshPaper(){
  measurePaper();
  if(deck.clientWidth===lastWidth||deck.clientHeight===lastHeight)update();
 }
 measurePaper();
 const paperSizes=new ResizeObserver(measurePaper);
 paperSizes.observe(stage);paperSizes.observe(mast);
 function update(self){
  const h=lastHeight,y=(self?.scroll?.()??control?.scroll()??scrollY)-top;
  if(!inFrame&&y>passageHeight){document.body.classList.remove('on-paper');return}
  const threshold=h*.28;
  const enter=y>(reading?threshold*.52:threshold);
  // Use the actual travel available to a sticky deck. Browser chrome changes
  // the visible height on touch devices without changing the scroll anchors.
  const unit=(passageHeight-h)/4.6;
  const near=y>h+unit*(atPad ? .25 : .345);
  const bevel=y>h+unit*(atRim ? 1.22 : 1.34);
  const joint=y>h+unit*(atHinge ? 2.30 : 2.42);

  const inPassage=y<=passageHeight-h*.85&&!document.body.classList.contains('on-visit');
  const restoring=y>h*1.33||(enter&&location.hash==='#knowledge'&&y>h*.6);
  if(enter!==reading)switchTo(enter,restoring||near||atPad);
  if(!enter&&shot.time()>0&&!atPad){shot.pause().progress(0);meter()}
  if(atHinge&&!joint)selectDetail('hinge',false,!bevel);
  if(!bevel&&hingeShot.time()>0)hingePlayer.settle(false);
  if(atRim&&!bevel)selectDetail('rim',false,!near);
  if(!near&&rimShot.time()>0)rimShot.pause().progress(0);
  if(near!==atPad)selectPad(near,!inPassage||!enter||bevel);
  if(bevel&&!atRim)selectDetail('rim',true,!inPassage||joint);
  if(joint&&!atHinge)selectDetail('hinge',true,!inPassage||y>h+unit*3.42);
  if(inFrame!==inPassage){
   inFrame=inPassage;
   if(!inFrame&&atHinge)hingePlayer.settle(true);
   else if(!inFrame&&atRim)rimPlayer.settle(true);
   else if(!inFrame&&atPad)shot.pause().progress(1);
   else resume();
  }
  if(reading&&inPassage&&!held()){
   const pos=(y-h)/unit;
   if(atHinge)advance(hingeShot,(pos-2.42)/.305,2.16);
   else if(atRim)advance(rimShot,(pos-1.34)/.245,2.18);
   else if(atPad)advance(shot,(pos-.345)/.312,2.76);
   else advance(sequence,(y-threshold)/(.37*h),2.17);
  }
  document.body.classList.toggle('on-paper',reading&&y<passageHeight-mastHeight);
 }
 sequence=build();
 control=ScrollTrigger.create({
  trigger:origin,start:'top top',end:()=>'+='+stage.offsetHeight,onUpdate:update,onRefresh:refreshPaper,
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
   rimPlayer.settle(atRim);
   hingePlayer.settle(atHinge);
   meter();
  }else if(atRim)prepareHinge();
 });
 portrait.addEventListener('change',()=>{
  const t=rimShot.time();
  rimShot.invalidate().time(t,true);
  if(atRim){prepareHinge();resume()}
 });
 // Keep the match point registered when the browser chrome changes height.
 const reframe=new ResizeObserver(()=>{
  const width=deck.clientWidth,height=deck.clientHeight;
  if(width===lastWidth&&height===lastHeight)return;
  const turned=width!==lastWidth&&(width>height)!==(lastWidth>lastHeight);
  lastWidth=width;lastHeight=height;
  if(!window.v44Position?.active&&turned&&inFrame&&reading){
   const target=one(atHinge?'#hinge':atRim?'#rim':atPad?'#fitting':'#knowledge');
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
   if(target.id==='marketing')target.querySelector('h2').focus({preventScroll:true});
  });
 }
 document.addEventListener('kotto:visit',update);
 window.addEventListener('pageshow',update);
 update();
 ScrollTrigger.refresh();
})();
