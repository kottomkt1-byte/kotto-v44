// Frame 144 stays on the same projection until its four edges match the
// photograph in the document. The untransformed picture then takes over.
export function bindArchive(section,stage,reel,cameraAtRest,portrait) {
 const sheet=section.querySelector('.a-sheet');
 const room=sheet.querySelector('.a-room picture');
 const heading=sheet.querySelector('#ah');
 const mast=document.querySelector('.mast');
 const theme=document.querySelector('meta[name=theme-color]');
 const classes=document.body.classList;
 const narrow=matchMedia('(max-width:740px)');
 const width=portrait?1080:1920;
 const state={amount:0};
 const mix=(a,b,t)=>a+(b-a)*t;
 const $=name=>sheet.querySelector(name);
 let frame,story,ctx,trigger,sizeFrame=0;
 let lastHeader=null;
 const endOfPin=()=>Math.round(scrollY+section.getBoundingClientRect().top)+section.offsetHeight-sheet.offsetHeight;
 const limit=t=>Math.min(1,Math.max(0,t));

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
  frame={w,h,left,top,right:w-panel.right,bottom:h-top-panel.height,
   scale:panel.width/width,bar:mast.offsetHeight,stack:portrait||narrow.matches,
   title:offset(heading),height:heading.offsetHeight,closing:offset($('.a-close h3'))};
 }
 function settle(distance){
  if(frame.stack||distance<=0){
   heading.style.removeProperty('opacity');
   heading.style.removeProperty('transform');
   return;
  }
  const wide=frame.w/frame.h>=1.64;
  const inset=frame.bar+(wide?16:24);
  const move=Math.max(0,distance-frame.title+inset);
  const scale=limit((frame.closing-distance-inset-(wide?26:42))/frame.height);
  heading.style.transform='translate3d(0,'+move+'px,0) scale('+Math.max(.54,scale)+')';
  heading.style.opacity=limit((scale-.38)/.16);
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
   reveal($('.a-number'),stack?55:31,14,6);
   const lines=heading.querySelectorAll(stack?'span':'i');
   tl.fromTo(lines,{opacity:0,y:stack?13:16},
    {opacity:1,y:0,stagger:stack?4:3.5,duration:15,ease:'power2.out'},stack?57:46.5);
   if(!stack){
    reveal($('.a-index'),55,12,8);
    reveal($('.a-room figcaption'),64,11,7);
    reveal($('.a-making figcaption'),68,12);
    print($('.a-proof'),69,19);
    print($('.a-joint'),80,14);
    reveal($('.a-portrait figcaption'),77,12);
    print($('.a-portrait picture'),77,21);
    reveal($('.a-close h3'),81,17);
   }
   tl.to({},{duration:1},99);
   // Below the fixed photograph, reveal each item when the reader gets
   // there. All the text and links stay in the original document order.
   const position=(el,f)=>()=>Math.min(ScrollTrigger.maxScroll(window),endOfPin()+offset(el)-innerHeight*f);
   const enter=(el,props,from=.94,to=.66)=>{
    gsap.fromTo(el,props,{opacity:1,y:0,clipPath:'inset(0% 0% 0% 0%)',ease:'power1.out',
     scrollTrigger:{trigger:el,start:position(el,from),end:position(el,to),scrub:true}});
   };
   const rise={opacity:0,y:12};
   if(stack){
    enter($('.a-index'),rise);
    enter($('.a-room figcaption'),rise);
    enter($('.a-proof'),{clipPath:'inset(0% 0% 100% 0%)'},.97,.60);
    enter($('.a-joint'),{clipPath:'inset(0% 0% 100% 0%)'},.93,.72);
    enter($('.a-portrait picture'),{clipPath:'inset(0% 0% 100% 0%)'},1.05,.44);
    enter($('.a-close h3'),rise,.96,.74);
   }else{
    const follow=self=>settle((self.end-self.start)*self.progress);
    ScrollTrigger.create({start:endOfPin,end:'max',onUpdate:follow,onRefresh:follow});
   }
   enter($('.a-questions'),rise,1,.80);
   enter($('.a-cost'),rise,.94,.71);
   gsap.fromTo($('.cta'),{'--rule':0},{'--rule':1,ease:'sine.inOut',
    scrollTrigger:{trigger:$('.cta'),start:position($('.cta'),1),end:position($('.cta'),.81),scrub:true}});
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
  if(p===0){
   stage.style.removeProperty('clip-path');
   header(null);
   // At earlier scroll positions the mirror timeline owns the camera.
   if(ScrollTrigger.getById('02c-channels')?.progress===1)reel.set({...cameraAtRest(),frame:144});
   return;
  }
  const {left,right,top,bottom,scale,bar}=frame;
  const a=state.amount;
  if(!ready){
   const from=cameraAtRest();
   reel.set({frame:144,x:mix(from.x,left,a),y:mix(from.y,top,a),scale:mix(from.scale,scale,a)});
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
  if(frame.stack!==stacked){settle(0);compose()}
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
  const stops=[previous(),trigger.start+(trigger.end-trigger.start)*.14,trigger.end];
  for(const selector of ['.a-index','.a-portrait','.a-close']){
   const el=$(selector);
   const pos=trigger.end+el.getBoundingClientRect().top-sheet.getBoundingClientRect().top-frame.bar-18;
   if(pos>stops.at(-1)+60)stops.push(pos);
  }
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
   trigger.kill();ctx.revert();settle(0);header(null);
   stage.inert=false;
   stage.removeAttribute('data-printed');
   stage.style.removeProperty('clip-path');
  }
 };
}
