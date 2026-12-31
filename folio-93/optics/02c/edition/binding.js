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
 const state={amount:0};
 const mix=(a,b,t)=>a+(b-a)*t;
 const $=name=>sheet.querySelector(name);
 let frame,story,ctx,trigger,sizeFrame=0;
 let lastHeader=null;


 // Offset from the paper, independent of the current sticky position
 // and of the animation being measured.
 function offset(el){
  let y=0;
  for(let node=el;node&&node!==sheet;node=node.offsetParent)y+=node.offsetTop;
  return y;
 }

 function measure(){
  const panel=room.getBoundingClientRect(),paper=sheet.getBoundingClientRect();
  const w=stage.clientWidth,h=stage.clientHeight;
  const left=panel.left,top=panel.top-paper.top;
  const scale=Math.max(panel.width/width,panel.height/height);
  const origin=left+(panel.width-width*scale)*(portrait?.48:.46);
  frame={w,h,left,top,right:w-panel.right,bottom:h-top-panel.height,
   scale,origin,bar:mast.offsetHeight,stack:portrait,
   title:offset(heading),height:heading.offsetHeight,closing:offset($('.terms h3'))};
 }
 function compose(){
  ctx?.revert();
  ctx=gsap.context(()=>{
   const stack=frame.stack;
   const tl=story=gsap.timeline({paused:true,defaults:{ease:'power2.out'}});
   const reveal=(el,at,time,y=12)=>tl.fromTo(el,{opacity:0,y},{opacity:1,y:0,duration:time},at);
   const print=(el,at,duration)=>tl.fromTo(el,{clipPath:'inset(0% 0% 100% 0%)'},
      {clipPath:'inset(0% 0% 0% 0%)',duration,ease:'power2.inOut'},at);

   tl.addLabel('still',0).addLabel('window',16).addLabel('paper',64).addLabel('read',100)
    .fromTo(stage.querySelector('.arrows'),{opacity:1},{opacity:0,duration:6},0)
    .fromTo(stage,{'--question':1},{'--question':0,duration:11,ease:'sine.inOut'},0)
    .fromTo(stage.querySelector('.plates'),{opacity:1},{opacity:0,duration:portrait?45:29,ease:'sine.inOut'},11)
    .fromTo(stage,{'--edge-wash':0},{'--edge-wash':1,duration:12},14)
    .to(stage,{'--edge-wash':0,duration:11,ease:'sine.inOut'},43)
    .fromTo(state,{amount:0},{amount:1,duration:48,ease:'sine.inOut'},'window');
   // The caption lives on the paper while the image settles, then yields to the headline.
   tl.fromTo($('.ledger'),{autoAlpha:0,y:14},{autoAlpha:1,y:0,duration:7},stack?44:37)
     .to($('.ledger'),{autoAlpha:0,y:-8,duration:6},stack?56:52);
   reveal(heading,stack?61:56,14,14);
   reveal($('.room figcaption'),64,10,5);
   print($('.craft .sheet'),65,13);
   if(!stack)print($('.craft .detail'),67,14);
   reveal($('.craft figcaption'),73,9,5);
   print($('.face picture'),71,16);
   reveal($('.face figcaption'),81,8,5);
   reveal($('.terms h3'),75,13);
   reveal($('.terms h4'),80,12);reveal($('.terms p'),81,12);
   tl.fromTo($('.cta'),{autoAlpha:0,y:9,'--rule':0},{autoAlpha:1,y:0,'--rule':1,duration:11},85);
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
  const ready=p>=.64;
  stage.toggleAttribute('data-printed',ready);
  stage.inert=p>.06;
  sheet.inert=p<.83;
  if(p===0){
   stage.style.removeProperty('clip-path');
   header(null);
   // At earlier scroll positions the mirror timeline owns the camera.
   if(ScrollTrigger.getById('02c-channels')?.progress===1)reel.set({...cameraAtRest(),frame:144});
   return;
  }
  const {left,right,top,bottom,scale,origin,bar}=frame;
  const a=state.amount;
  if(!ready){
   const from=cameraAtRest();
   reel.set({frame:144,x:mix(from.x,origin,a),y:mix(from.y,top,a),scale:mix(from.scale,scale,a)});
   stage.style.clipPath='inset('+[top,right,bottom,left].map(n=>(n*a).toFixed(3)+'px').join(' ')+')';
  }
  // At the moving edge part of the masthead is still on the dark photo.
  // Change the contrast per pixel until the entire nav is on paper.
  header(ready?'paper':top*a>bar*.82?'edge':a>.045?'crossing':'window');
 }
 function measureAndDraw(){
  sizeFrame=0;
  const stacked=frame?.stack;
  measure();
  if(frame.stack!==stacked)compose();
  draw(trigger?.progress||0);
 }
 function schedule(){
  if(!sizeFrame)sizeFrame=requestAnimationFrame(measureAndDraw);
 }
 measure();compose();
 const update=self=>draw(self.progress);
 trigger=ScrollTrigger.create({
  id:'02c-archive',trigger:section,start:'top top',
  end:()=>'+='+(section.offsetHeight-sheet.offsetHeight),
  onUpdate:update,onRefresh:self=>{measure();update(self)}
 });
 const sizes=new ResizeObserver(schedule);
 sizes.observe(sheet);sizes.observe(room);
 const previous=()=>{const st=ScrollTrigger.getById('02c-channels');return st.start+(st.end-st.start)*.96};
 function keys(event){
  if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||document.fullscreenElement||document.querySelector('dialog[open]'))return;
  if(event.target.closest('input,textarea,select,[contenteditable]')||scrollY<trigger.start)return;
  const back=event.key==='ArrowLeft';
  if(!back&&event.key!=='ArrowRight')return;
  const y=scrollY;
  const stops=[previous(),...([.14,.53,.78,1].map(n=>trigger.start+(trigger.end-trigger.start)*n))];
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
