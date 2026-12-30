// V44 / ⑤. Coordinate systems of the two different Paris lens plates at 40%.
// The clipped type is an editorial treatment, not a ray-traced optical model.
const forms={
 wide:{w:768,h:432,x:228,y:224,commands:[
  ['M',228,224],['C',229,144,298,93,399,78],['C',535,58,624,77,664,145],
  ['C',710,226,661,333,571,378],['C',480,422,351,422,286,355],
  ['C',250,319,227,266,228,224],['Z']]},
 tall:{w:243,h:432,x:16,y:218,commands:[
  ['M',16,218],['C',16,158,85,130,148,128],['C',211,124,256,150,259,202],
  ['C',261,272,188,307,133,311],['C',70,316,17,288,16,218],['Z']]}
};
const stops=['맞춤형 홈페이지 디자인','안경테·선글라스 모델 화보','고급 타이포그래피'];
const full='inset(0% 0% 0% 0%)',up='inset(100% 0% 0% 0%)',right='inset(0% 0% 0% 100%)';
const pct=value=>value.toFixed(3)+'px';

export function createStudio(reader,tall){
 const stage=reader.querySelector('.folio16');
 const find=sel=>stage.querySelector(sel);
 const pages=[...stage.querySelectorAll('.f-page')],windowImage=find('.f-print picture');
 const inverse=document.createElement('div');
 inverse.className='f-invert';inverse.setAttribute('aria-hidden','true');
 const inked=find('.f-design').cloneNode(true);
 inked.removeAttribute('data-copy');inverse.append(inked);pages[0].append(inverse);
 const replay=find('[data-replay]'),film=reader.querySelector('#paris');
 function filmLink(){replay.href=tall.matches?film.dataset.tall:film.dataset.wide}
 filmLink();tall.addEventListener('change',filmLink);
 const doors=Array.from({length:6},(_,i)=>{
  const door=document.createElement('div');
  door.className='f-door';door.style.setProperty('--i',i);
  door.append(windowImage.cloneNode(true),document.createElement('i'));
  find('.f-doors').append(door);return door;
 });
 const plate=find('.f-plate'),outer=find('.f-out'),inner=find('.f-inside');
 const word=find('.f-word'),glass=word.cloneNode(true);
 inner.append(glass);
 const supports=CSS.supports('clip-path','path(evenodd, "M0 0H2V2H0ZM1 1H2V2H1Z")');
 let timeline=null,last=-1,current=-2,portrait=false;
 function align(){
  if(!timeline||!supports)return;
  const box=pages[2],w=box.clientWidth,h=box.clientHeight;
  if(!w||!h)return;
  const u=portrait?forms.tall:forms.wide;
  const gap=parseFloat(getComputedStyle(word).left);
  const advance=word.getBoundingClientRect().width/6;
  const boundary=gap+(portrait?1:2)*advance;
  const axis=h*.51;
  const zoom=Math.max((w-boundary)/(u.w-u.x),axis/u.y,(h-axis)/(u.h-u.y),portrait?0:boundary/u.x);
  const x=boundary-u.x*zoom,y=axis-u.y*zoom;
  Object.assign(plate.style,{inset:'auto',left:pct(x),top:pct(y),width:pct(u.w*zoom),height:pct(u.h*zoom)});
  const curve=u.commands.map(([op,...values])=>op+values.map((v,i)=>(v*zoom+(i%2?y:x)).toFixed(2)).join(' ')).join(' ');
  const rect='M0 0H'+w+'V'+h+'H0Z ';
  inner.style.clipPath='path("'+curve+'")';
  outer.style.clipPath='path(evenodd,"'+rect+curve+'")';
  inner.style.display='block';
  glass.style.transformOrigin=pct(boundary-gap)+' 50%';
  glass.style.scale=portrait?'1.068':'1.095';
 }
 const sizes=new ResizeObserver(align);
 document.fonts.ready.then(align);
 document.fonts.addEventListener('loadingdone',align);
 function compose(phone){
  portrait=phone;
  const tl=timeline=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}});
  const wipe=(el,from,start,duration)=>tl.fromTo(el,{clipPath:from},{clipPath:full,duration},start);
  const titleLines=stage.querySelectorAll('.f-design > span');
  tl.addLabel('print',22).addLabel('portrait',52).addLabel('letter',82).addLabel('passage',100);
  tl.fromTo(stage,{autoAlpha:0},{autoAlpha:1,duration:5},0)
    .fromTo(find('.f-print'),{'--aperture':0},{'--aperture':1,duration:12},4)
    .fromTo(find('.f-print'),{'--shade':0},{'--shade':1,duration:8},0);
  // Match the two ink layers exactly, even if scrolling is reversed mid-reveal.
  titleLines.forEach((el,index)=>tl.fromTo(el,{clipPath:up,yPercent:17},
    {clipPath:full,yPercent:0,duration:6.1,ease:'power3.out'},10.5+index%3*1.14));
  tl.fromTo(find('.f-direction'),{opacity:0,y:9},{opacity:1,y:0,duration:4.5},15.75);
  tl.to([find('.f-direction'),...titleLines],{opacity:0,duration:4.8},29.5);
  wipe(pages[1],phone?up:right,31,9);
  wipe(find('.f-still'),phone?'inset(0% 0% 100% 0%)':right,33,8);
  wipe(find('.f-contact'),up,38,6.2);
  tl.fromTo(find('.f-portrait'),{clipPath:up,y:18},{clipPath:full,y:0,duration:6.8},38.5)
    .fromTo(replay,{opacity:0},{opacity:1,duration:4},42);
  // The two shots of the frame never ghost into one another.
  tl.to([find('.f-portrait'),replay],{opacity:0,duration:4},59)
    .to(find('.f-contact'),{clipPath:'inset(0% 0% 100% 0%)',duration:4.4},59.5);
  wipe(pages[2],phone?up:right,61.1,7.9);
  const group=[word,glass];
  tl.fromTo(group,{xPercent:phone?-14:-27},{xPercent:0,duration:10.7,ease:'power2.out'},68.6)
    .fromTo([outer,inner],{opacity:0},{opacity:1,duration:4},68.8)
    .fromTo(find('.f-type .f-small'),{opacity:0,y:9},{opacity:1,y:0,duration:5},70)
    .fromTo(find('.f-index'),{opacity:0,y:11},{opacity:1,y:0,duration:5.4},72)
    .to([find('.f-index'),find('.f-type'),inner],{opacity:0,duration:5},87.5)
    .to(group,{xPercent:12,duration:5.6,ease:'power2.in'},87.5);
  tl.fromTo(find('.f-doors'),{opacity:0},{opacity:1,duration:1.5},90.4);
  for(let i=0;i<doors.length;i++){
   const at=91.4+Math.abs(i-2.5)*1.34;
   wipe(doors[i],i<3?right:'inset(0% 100% 0% 0%)',at,4.3);
   tl.fromTo(doors[i].querySelector('i'),{opacity:.84},{opacity:0,duration:4,ease:'sine.inOut'},at+1.1);
  }
  sizes.observe(pages[2]);align();last=-1;current=-2;
 }
 function frame(progress){
  const pos=gsap.utils.clamp(0,100,progress);
  if(!timeline||pos===last)return;
  timeline.time(pos);
  const next=pos<7?-1:pos<39?0:pos<69?1:pos<92?2:3;
  if(current!==next){
   stage.dataset.frame=next;
   stage.inert=next<0;
   pages.forEach((el,i)=>{el.inert=next!==i});
   current=next;
  }
  last=pos
 }
 function reset(){
  sizes.disconnect();timeline=null;last=-1;current=-2;
  stage.inert=false;stage.removeAttribute('data-frame');
  pages.forEach(el=>el.inert=false);
  for(const el of [plate,inner,outer,glass])el.removeAttribute('style');
  document.body.removeAttribute('data-studio');
 }
 function ink(pos,phone){return !phone&&pos>=7&&pos<39?'paper':'night'}
 return {compose,frame,reset,ink,replay,names:stops};
}
