// Each chapter has one clock shared by the scroll position and the chapter buttons.
// Only the opening plays by itself. The remaining clocks are scrubbed in either direction.
const typography=(()=>{
 const lengths=[2.20,2.78,2.56,2.40,1.86,2.16];
 const cues=[
  [
   ['premise','#question .mask:first-child',.12,.46,10],
   ['question','#question .mask:last-child',.30,.56,13],
   ['region','#street .copyrun',.80,.43,6]
  ],[
   ['district','#conclusion .mask:first-child',1.97,.38,8],
   ['conclusion','#conclusion .mask:last-child',2.08,.40,10],
   ['list','#city .sub .copyrun',2.30,.32,5],
   ['customers','#city .finish .copyrun',2.46,.32,4]
  ],[
   ['frame','#choose .clause:first-child',1.24,.41,7],
   ['question','#choose .clause:last-child',1.38,.46,9],
   ['products','.turret',1.74,.38,4],
   ['compare','.compare-link',2.03,.34]
  ],[
   ['product','#scope',.88,.29],
   ['question','#criteriahead',.99,.40,8],
   ['measure','.bearing, .stops',1.20,.34],
   ['values','.cafe',1.43,.32],
   ['reason','#basis',1.67,.29],
   ['recommendation','.choice',1.86,.32],
   ['table','.measure .read, #criteria .note',2.08,.32]
  ],[
   ['studio','#faqtitle',.82,.36,7],
   ['questions','.questions',1.03,.34,5],
   ['answer','#explained',1.31,.36]
  ],[
   ['location','#ctatitle .clause:first-child',.84,.36,7],
   ['product','#ctatitle .clause:last-child',1.02,.42,9],
   ['invitation','.invitation p',1.31,.31,4],
   ['inquiry','.mainlink',1.60,.38],
   ['channels','.external a',1.84,.32]
  ]
 ];
 const portrait=matchMedia('(max-aspect-ratio:1/1)');
 const clocks=cues.map((lines,n)=>{
  const clock=gsap.timeline({paused:true,defaults:{ease:'power2.out'}});
  for(const [label,selector,at,duration,offset] of lines){
   const start={opacity:0},end={opacity:1,duration};
   if(offset){
    start.y=()=>offset*(portrait.matches ? .64 : 1);
    end.y=0;
   }
   clock.addLabel(label,at).fromTo(selector,start,end,label)
  }
  if(n===0)clock.fromTo('#street b',{color:'#e8e5df'},
   {color:'#f4d2a5',duration:.44,ease:'sine.inOut'},1.12);
  if(n===2||n===5)clock.fromTo(n===2?'.compare-link':'.mainlink',
   {'--rule':0},{'--rule':1,duration:.36},n===2?2.20:1.80);
  return clock
 });
 // Keep chapters outside the viewport at an endpoint. No animation queues on fast reversals.
 function seek(index){
  for(let i=1;i<clocks.length;i++){
   const at=Math.min(1,Math.max(0,index-i+1));
   clocks[i].time(at*lengths[i],true)
  }
 }
 portrait.addEventListener('change',()=>{
  for(const clock of clocks)clock.invalidate().time(clock.time(),true)
 });
 return {lengths,seek,opening:clocks[0]}
})();
