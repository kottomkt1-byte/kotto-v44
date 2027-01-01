import {createRefraction} from '../scene16/refraction.js?v=16-4';
const stops=['맞춤형 홈페이지 디자인','안경테·선글라스 모델 화보','고급 타이포그래피'];
const full='inset(0% 0% 0% 0%)',up='inset(100% 0% 0% 0%)',right='inset(0% 0% 0% 100%)';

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
 const glass=createRefraction(pages[2]);
 const pass={offset:1};
 let showPass=location.hash==='#refraction',opening=null,primed=false;
 if(showPass)find('.f-plate img').fetchPriority='high';
 let timeline=null,last=-1,current=-2,portrait=false;
 function align(){
  if(!timeline||!glass)return;
  glass.layout(portrait);
  glass.draw(pass.offset);
 }
 const sizes=new ResizeObserver(align);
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
  wipe(pages[2],phone?up:right,61.1,6.2);
  // Read the full line during the crossing, then allow a quiet interval at 82%.
  tl.fromTo(pass,{offset:1},{offset:0,duration:14.6,ease:'sine.inOut'},66)
    .fromTo(find('.f-out'),{opacity:0},{opacity:1,duration:3.5,ease:'sine.out'},66.6)
    .fromTo(find('.f-type .f-small'),{opacity:0,y:9},{opacity:1,y:0,duration:4.6},68)
    .fromTo(find('.f-index'),{opacity:0,y:11},{opacity:1,y:0,duration:5.4},72)
    .to([find('.f-index'),find('.f-type')],{opacity:0,duration:4.8},87.5)
    .to(pass,{offset:-1.9,duration:5.1,ease:'power2.in'},87.5);
  tl.fromTo(find('.f-doors'),{opacity:0},{opacity:1,duration:1.5},90.4);
  for(let i=0;i<doors.length;i++){
   const at=91.4+Math.abs(i-2.5)*1.34;
   wipe(doors[i],i<3?right:'inset(0% 100% 0% 0%)',at,4.3);
   tl.fromTo(doors[i].querySelector('i'),{opacity:.84},{opacity:0,duration:4,ease:'sine.inOut'},at+1.1);
  }
  sizes.observe(pages[2]);align();last=-1;current=-2;
 }
 // Decode each original at most once per layout before its wipe starts.
 // Keep the portrait and the refraction plate out of the same render pass.
 const studioImages=['.f-still img','.f-contact img','.f-plate img'].map(find);
 const ready=new Set();
 function prepare(pos){
  if(navigator.connection?.saveData)return;
  for(let i=0;i<studioImages.length;i++){
   const img=studioImages[i];
   if(ready.has(i)||!img?.decode||pos<[10,19,48][i]||pos>[34,40,62][i])continue;
   ready.add(i);
   img.decode().catch(()=>{});
  }
 }
 // Only cull pages once the wipe over them is completely opaque.
 // Link previews can play the optical pass without changing scrollY.
 let layer=-1;
 function paint(pos){
  const next=pos>=67.4?3:pos>=40.1?2:pos>=5.2?1:0;
  if(next!==layer){layer=next;reader.dataset.spread=String(next)}
  timeline.time(pos);
  if(pos>=61)glass?.draw(pass.offset);
 }
 // On a cold deep link, show this same scroll passage once, without moving
 // the viewport. Normal scrolling always has immediate control of the shot.
 function arrive(){
  showPass=false;
  const state=opening={position:68.8};
  paint(state.position);
  const image=find('.f-plate img');
  Promise.all([image.decode().catch(()=>{}),document.fonts.ready]).then(()=>{
   if(opening!==state)return;
   state.tween=gsap.to(state,{position:82,duration:2.2,ease:'none',
    onUpdate:()=>paint(state.position),onComplete:()=>{opening=null;paint(last)}});
  });
 }
 function stopPass(){
  opening?.tween?.kill();
  opening=null;
 }
 function frame(progress){
  const pos=gsap.utils.clamp(0,100,progress);
  if(!timeline||pos===last)return;
  // An anchor can jump past the reader's preload observer on first load.
  if(pos>0&&!primed){
   primed=true;
   for(const image of stage.querySelectorAll('img[loading=lazy]'))image.loading='eager';
  }
  if(pos>0&&ready.size<3)prepare(pos);
  if(showPass&&pos>81.6&&pos<82.4)arrive();
  else if(!opening||Math.abs(pos-82)>.4){
   stopPass();
   paint(pos);
  }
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
  stopPass();
  delete reader.dataset.spread;layer=-1;
  sizes.disconnect();timeline=null;last=-1;current=-2;
  stage.inert=false;stage.removeAttribute('data-frame');
  pages.forEach(el=>el.inert=false);
  ready.clear();
  glass?.clear();
  document.body.removeAttribute('data-studio');
 }
 function ink(pos,phone){return !phone&&pos>=7&&pos<39?'paper':'night'}
 return {compose,frame,reset,ink,replay,names:stops};
}
