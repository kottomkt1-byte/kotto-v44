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
 function update(){
  const threshold=Math.min(48,deck.clientHeight*.055);
  const y=-stage.getBoundingClientRect().top;
  const enter=y>(reading?threshold*.52:threshold);
  const restoring=y>deck.clientHeight*1.33 || (enter&&location.hash==='#knowledge'&&y>deck.clientHeight*.6);
  if(enter!==reading)switchTo(enter,restoring);
  document.body.classList.toggle('on-paper',reading && y<stage.offsetHeight-mast.offsetHeight);
 }
 sequence=build();
 control=ScrollTrigger.create({
  trigger:stage,start:'top top',end:'bottom top',onUpdate:update,onRefresh:update,
  onLeave:update,onEnterBack:update,onLeaveBack:update
 });
 again.addEventListener('click',()=>{
  if(reading&&!quiet)sequence.timeScale(1).play('paper');
 });
 document.addEventListener('kotto:motion',event=>{
  quiet=event.detail.reduce;
  if(quiet)sequence.pause().progress(reading?1:0);
 });
 // Keep the match point registered when the browser chrome changes height.
 let lastWidth=deck.clientWidth,lastHeight=deck.clientHeight;
 const reframe=new ResizeObserver(()=>{
  const width=deck.clientWidth,height=deck.clientHeight;
  if(width===lastWidth&&height===lastHeight)return;
  lastWidth=width;lastHeight=height;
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
 const down=one('.opening a.next-scene');
 down.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  one('#knowledge').scrollIntoView({behavior:quiet?'instant':'smooth',block:'start'});
 });
 one('.print-foot a').addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const craft=document.getElementById('craft');
  craft.scrollIntoView({behavior:quiet?'instant':'smooth',block:'start'});
  craft.querySelector('button').focus({preventScroll:true});
 });
 window.addEventListener('pageshow',update);
 update();
 ScrollTrigger.refresh();
})();
