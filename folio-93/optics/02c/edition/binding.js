// Frame 144 stays on the same projection until its four edges match the
// photograph in the document. The untransformed picture then takes over.
export function bindArchive(section,stage,reel,cameraAtRest,portrait) {
 const sheet=section.querySelector('.a-sheet');
 const room=sheet.querySelector('.room picture');
 const heading=sheet.querySelector('#ah');
 const mast=document.querySelector('.mast');
 const theme=document.querySelector('meta[name=theme-color]');
 const classes=document.body.classList;

 const width=portrait?1080:1920,height=portrait?1920:1080;
 const state={amount:0,crop:0};
 const mix=(a,b,t)=>a+(b-a)*t;
 const $=name=>sheet.querySelector(name);
 const ledger=$('.ledger');
 const shrinkStart=9, edgeAt=37, captionExit=70, paperAt=74;
 let frame,story,ctx,trigger,sizeFrame=0;
 let lastHeader=null;

 function measure(){
  const panel=room.getBoundingClientRect(),paper=sheet.getBoundingClientRect();
  const w=stage.clientWidth,h=stage.clientHeight;
  const left=panel.left,top=panel.top-paper.top;
  const scale=Math.max(panel.width/width,panel.height/height);
  const origin=left+(panel.width-width*scale)*(portrait?.48:.46);
  // Read the untransformed caption box on layout changes only. Invert the
  // same sine ease used for the moving edge. Include the 6px entrance lift.
  const above=portrait||matchMedia('(max-height:549px)').matches;
  const edge=above?top:left;
  const clearance=above?ledger.offsetTop+ledger.offsetHeight+6+12
                          :ledger.offsetLeft+ledger.offsetWidth+16;
  const fraction=gsap.utils.clamp(0,1,clearance/Math.max(1,edge));
  const clearAt=shrinkStart+(edgeAt-shrinkStart)*Math.acos(1-2*fraction)/Math.PI;
  const captionAt=Math.max(27,Math.ceil(clearAt*10)/10);
  const rebuild=frame?.captionAt!==captionAt;
  frame={w,h,left,top,right:w-panel.right,bottom:h-top-panel.height,
   scale,origin,above,bar:mast.offsetHeight,stack:portrait,captionAt};
  if(rebuild)compose();
 }
 function compose(){
  ctx?.revert();
  ctx=gsap.context(()=>{
   const stack=frame.stack;
   const tl=story=gsap.timeline({paused:true,defaults:{ease:'power2.out'}});
   const reveal=(el,at,time,y=12)=>tl.fromTo(el,{opacity:0,y},{opacity:1,y:0,duration:time},at);
   const print=(el,at,duration)=>tl.fromTo(el,{clipPath:'inset(0% 0% 100% 0%)'},
      {clipPath:'inset(0% 0% 0% 0%)',duration,ease:'power2.inOut'},at);

   tl.addLabel('window',shrinkStart).addLabel('paper',paperAt)
    .addLabel('caption',frame.captionAt).addLabel('heading',captionExit+4)
    .fromTo(stage.querySelector('.arrows'),{opacity:1},{opacity:0,duration:5},0)
    .fromTo(stage,{'--question':1},{'--question':0,duration:8,ease:'sine.inOut'},0)
    .fromTo(stage.querySelector('.plates'),{opacity:1},{opacity:0,duration:portrait?22:16,ease:'sine.inOut'},8)
    .fromTo(stage,{'--edge-wash':0},{'--edge-wash':1,duration:8},8)
    .to(stage,{'--edge-wash':0,duration:8,ease:'sine.inOut'},24)
    // Clear the text first. The remaining edges keep moving until the
    // photograph and its fixed counterpart coincide as the heading enters.
    .fromTo(state,{amount:0},{amount:1,duration:edgeAt-shrinkStart,ease:'sine.inOut'},'window')
    .fromTo(state,{crop:0},{crop:1,duration:paperAt-shrinkStart,ease:'sine.inOut'},'window');
   tl.fromTo(ledger,{autoAlpha:0,y:6},{autoAlpha:1,y:0,duration:4},'caption')
     .to(ledger,{autoAlpha:0,y:-6,duration:4,ease:'sine.inOut'},captionExit);
   reveal(heading,'heading',8,12);
   reveal($('.room figcaption'),75,7,5);
   print($('.craft .sheet'),76,10);
   if(!stack)print($('.craft .detail'),77,10);
   reveal($('.craft figcaption'),81,7,5);
   print($('.face picture'),80,11);
   reveal($('.face figcaption'),86,6,5);
   reveal($('.terms h3'),82,9);
   reveal($('.terms h4'),85,8);reveal($('.terms p'),86,8);
   tl.fromTo($('.cta'),{autoAlpha:0,y:9,'--rule':0},{autoAlpha:1,y:0,'--rule':1,duration:9},90);
   tl.to({},{duration:1},99);
  });
 }

 function header(mode){
  if(mode===lastHeader)return;
  lastHeader=mode;
  classes.toggle('on-archive',!!mode);
  classes.toggle('open-plate',mode==='window'||mode==='crossing');
  classes.toggle('crossing-edge',mode==='crossing');
  classes.toggle('white-edge',mode==='edge');
  if(mode)theme.content=mode==='window'?'#180e09':'#f3efe6';
 }
 function draw(p){
  if(!story)return;
  story.time(p*100);
  const ready=p*100>=paperAt;
  stage.toggleAttribute('data-printed',ready);
  stage.inert=p>.06;
  sheet.inert=p<.90;
  if(p===0){
   stage.style.removeProperty('clip-path');
   header(null);
   // At earlier scroll positions the mirror timeline owns the camera.
   if(ScrollTrigger.getById('02c-channels')?.progress===1)reel.set({...cameraAtRest(),frame:144});
   return;
  }
  const {left,right,top,bottom,scale,origin,bar,above}=frame;
  const a=state.amount,z=state.crop;
  const y=top*(above?a:z),x=left*(above?z:a);
  if(!ready){
   const from=cameraAtRest();
   reel.set({frame:144,x:mix(from.x,origin,z),y:from.y*(1-z)+y,scale:mix(from.scale,scale,z)});
   stage.style.clipPath='inset('+[y,right*z,bottom*z,x].map(n=>n.toFixed(3)+'px').join(' ')+')';
  }
  // At the moving edge part of the masthead is still on the dark photo.
  // Change the contrast per pixel until the entire nav is on paper.
  header(ready?'paper':y>bar*.82?'edge':a>.045?'crossing':'window');
 }
 function measureAndDraw(){
  sizeFrame=0;
  measure();
  draw(trigger?.progress||0);
 }
 function schedule(){
  if(!sizeFrame)sizeFrame=requestAnimationFrame(measureAndDraw);
 }
 measure();
 const update=self=>draw(self.progress);
 trigger=ScrollTrigger.create({
  id:'02c-archive',trigger:section,start:'top top',
  end:()=>'+='+(section.offsetHeight-sheet.offsetHeight),
  onUpdate:update,onRefresh:self=>{measure();update(self)}
 });
 const sizes=new ResizeObserver(schedule);
 sizes.observe(sheet);sizes.observe(room);sizes.observe(ledger);
 const previous=()=>{const st=ScrollTrigger.getById('02c-channels');return st.start+(st.end-st.start)*.96};
 function keys(event){
  if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||document.fullscreenElement||document.querySelector('dialog[open]'))return;
  if(event.target.closest('input,textarea,select,[contenteditable]')||scrollY<trigger.start)return;
  const back=event.key==='ArrowLeft';
  if(!back&&event.key!=='ArrowRight')return;
  const y=scrollY;
  const stops=[previous(),...([.09,.51,.84,1].map(n=>trigger.start+(trigger.end-trigger.start)*n))];
  const bottom=ScrollTrigger.maxScroll(window);
  const dest=back?stops.reverse().find(stop=>stop<y-4):stops.find(stop=>stop>y+4);
  event.preventDefault();
  window.scrollTo({top:Math.min(bottom,dest??bottom),behavior:'smooth'});
 }
 document.addEventListener('keydown',keys);
 draw(trigger.progress);
 return {
  refresh:schedule,
  destroy(){
   sizes.disconnect();
   cancelAnimationFrame(sizeFrame);
   document.removeEventListener('keydown',keys);
   trigger.kill();ctx.revert();header(null);
   stage.inert=false;sheet.inert=false;
   stage.removeAttribute('data-printed');
   stage.style.removeProperty('clip-path');
  }
 };
}
