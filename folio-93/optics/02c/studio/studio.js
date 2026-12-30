const views=['정면','사선','측면','금장 접사'];
const products=['front','angle','side','detail'];
const stills='../lab/15-5/';
const headings={A:['맞춤형 홈페이지 디자인','안경테·선글라스 모델 화보','고급 타이포그래피'],
 B:['안경테·선글라스 모델 화보','스크롤에 반응하는 애니메이션','맞춤형 홈페이지 디자인'],
 C:['스크롤에 반응하는 애니메이션','시네마틱 브랜드 필름','맞춤형 홈페이지 디자인']};

// The public route uses the server-rendered A sequence. The other two layouts
// reuse the same seven text nodes and stay off the initial image request path.
function arrange(stage,edition){
 if(edition==='A')return;
 const slots=[...stage.querySelectorAll('.s-scene')];
 const words=new Map([...stage.querySelectorAll('[data-copy]')].map(el=>[+el.dataset.copy,el]));
 const room=stage.querySelector('.s-room').parentNode;
 const model=stage.querySelector('.s-model').parentNode;
 const shade=stage.querySelector('.s-shade');
 const create=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
 const line=(n,cut,tag='p')=>{
  const origin=words.get(n);
  const text=origin.textContent;
  const node=tag==='a'?origin:create(tag,origin.className);
  node.dataset.copy=n;
  node.textContent=text;
  if(cut){
   const index=text.indexOf(cut);
   const start=create('span',''),end=create('strong','');
   start.textContent=text.slice(0,index).trim();
   end.textContent=text.slice(index).trim();
   node.replaceChildren(start,' ',end);
  }
  return node;
 };
 function still(i){
  const el=create('img','s-'+products[i]);
  el.alt='트리옹프 01 '+views[i];
  el.loading='lazy';el.decoding='async';
  el.src=stills+products[i]+'.jpg';
  return el;
 }
 const mount=(n,name,...children)=>{
  slots[n].className='s-scene '+name;
  slots[n].replaceChildren(...children);
 };
 if(edition==='B'){
  mount(0,'s-pair',model,still(3),words.get(3),words.get(2));
  mount(1,'s-study',still(0),still(2),line(5,'애니메이션','h3'),words.get(4));
  mount(2,'s-panorama',room,line(1,null,'h3'),line(6),words.get(7));
 }else{
  const product=create('div','s-angles'),choose=create('div','s-select');
  choose.setAttribute('role','group');
  choose.setAttribute('aria-label','트리옹프 01 제품 사진');
  views.forEach((view,i)=>{
   const img=still(i),btn=create('button','');
   btn.type='button';
   btn.setAttribute('aria-label',view);
   btn.setAttribute('aria-pressed',String(!i));
   const sample=img.cloneNode();
   sample.alt='';btn.append(sample);
   choose.append(btn);
   img.hidden=i!==0;product.append(img);
  });
  const picture=model.querySelector('source');
  picture.srcset=stills+'film-Mobile.png';
  model.querySelector('img').src=stills+'film-PC.png';
  const arch=room.querySelector('img');
  mount(0,'s-explore',product,choose,line(5,'애니메이션','h3'));
  mount(1,'s-cinema',model,shade,line(2,'브랜드','a'),line(3),words.get(7));
  mount(2,'s-finish',arch,line(1,'홈페이지','h3'),line(6),words.get(4));
 }
 stage.dataset.art=edition;
}

export function createStudio(reader,tall){
 const stage=reader.querySelector('.s-studio');
 const view=new URLSearchParams(location.search).get('studio')?.toUpperCase();
 const edition=view==='B'||view==='C'?view:'A';
 arrange(stage,edition);
 const replay=stage.querySelector('[data-replay]');
 const scenes=[...stage.querySelectorAll('.s-scene')];
 const buttons=[...stage.querySelectorAll('.s-select button')];
 const shots=[...stage.querySelectorAll('.s-angles img')];
 const film=reader.querySelector('#paris');
 const source=()=>{replay.href=tall.matches?film.dataset.tall:film.dataset.wide};
 source();tall.addEventListener('change',source);
 let selected=0;
 function select(i){
  if(i===selected)return;
  selected=i;
  buttons.forEach((el,j)=>{
   el.setAttribute('aria-pressed',String(i===j));
   shots[j].hidden=i!==j;
  });
 }
 buttons.forEach((el,i)=>el.addEventListener('click',()=>select(i)));

 let timeline,last=-1,active=-1;
 const find=sel=>stage.querySelector(sel);
 function compose(phone){
  const tl=timeline=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}});
  const full='inset(0% 0% 0% 0%)',up='inset(100% 0% 0% 0%)',left='inset(0% 0% 0% 100%)';
  const wipe=(el,clipPath,at,duration)=>tl.fromTo(el,{clipPath},{clipPath:full,duration},at);
  tl.addLabel('layout',22).addLabel('campaign',52).addLabel('type',82).addLabel('mirrors',100);
  tl.fromTo(stage,{autoAlpha:0},{autoAlpha:1,duration:edition==='A'?6:9},0);
  if(edition==='A'){
   // Keep the decoded end plate at the same scale and position as the live film.
   tl.fromTo(find('.s-room'),{clipPath:full},{clipPath:phone?'inset(0% 0% 37% 0%)':'inset(0% 18.33% 0% 44.44%)',duration:14},4);
   wipe(scenes[1],phone?up:'inset(0% 36.94% 0% 63.06%)',32,15);
   tl.fromTo(scenes[2],{opacity:0},{opacity:1,duration:12},62);
  }else if(edition==='B'){
   wipe(find('.s-model'),phone?up:left,4,12);
   wipe(find('.s-detail'),up,8,11);
   wipe(scenes[1],up,32,13);
   wipe(scenes[2],phone?up:'inset(50% 0% 50% 0%)',62,13);
  }else{
   wipe(find('.s-angles'),phone?up:'inset(0% 100% 0% 0%)',4,12);
   tl.fromTo(find('.s-select'),{autoAlpha:0},{autoAlpha:1,duration:6},11);
   wipe(scenes[1],phone?up:left,32,14);
   tl.fromTo(scenes[2],{opacity:0},{opacity:1,duration:12},62);
  }
  scenes.forEach((scene,i)=>{
   const lines=scene.querySelectorAll('.s-line');
   tl.fromTo(lines,{opacity:0,y:phone?12:24,clipPath:up},
    {opacity:1,y:0,clipPath:full,duration:6,stagger:1},[11,39,69][i]);
   tl.to(lines,{opacity:0,duration:5},[29,59,87][i]);
  });
  tl.fromTo(find('.s-return'),{opacity:0},{opacity:1,duration:7},88)
    .fromTo(stage.querySelectorAll('.s-glass i'),{scaleY:0},{scaleY:1,duration:5,stagger:.4},93);
  last=active=-1;
 }
 function reset(){
  stage.inert=false;
  stage.removeAttribute('data-frame');
  scenes.forEach(el=>el.inert=false);
  timeline=null;last=active=-1;
  document.body.removeAttribute('data-studio');
 }
 function frame(progress){
  const pos=Math.max(0,Math.min(100,progress));
  if(!timeline||pos===last)return;
  timeline.time(pos,false);
  if(buttons.length)select(pos<20?0:pos<24?1:pos<28?2:3);
  const k=pos<7?-1:pos<39?0:pos<69?1:pos<92?2:3;
  if(k!==active||last<0){
   active=k;
   stage.inert=k===-1;
   scenes.forEach((scene,i)=>scene.inert=k!==i);
   stage.dataset.frame=String(k);
  }
  last=pos;
 }
 function ink(pos,phone){
  if(pos<7||pos>91)return 'night';
  if(pos<39)return edition==='C'?'paper':phone?'night':edition==='B'?'split':'paper';
  if(pos<69)return 'night';
  return edition==='A'?'night':'paper';
 }
 return {compose,reset,frame,ink,replay,names:headings[edition]};
}
