import {layout as plan} from '../mirrors/panels.js?v=scroll-2';
import {poses} from '../mirrors/corners.js';

// Retain the original opening, six-channel index and final question.
// The close-up uses the same six physical edges as the index at frame 80.
export function layout(section,w,h,portrait){
 const planView=plan(section,w,h,portrait);
 const scene=planView.scenes[2];
 const format=portrait?'Mobile':'PC',panels=poses[format][1];
 const base=portrait?1080:1920,depth=portrait?1920:1080;
 const media=path=>new URL(path,import.meta.url).href;
 const stills=['../writing/proof-1920.jpg','../mirrors/Mobile144.jpg','../../../../lab/15-5/portrait-Mobile.png',
              '../visit/m5.webp','../visit/m6.webp','../visit/m2.webp'];
 const focus=['69%','59%',null,'47%','79%','50%'];
 const labels=Array.from(section.querySelectorAll('tbody tr'),tr=>[...tr.cells].map(el=>el.textContent.trim()));
 const title=section.querySelector('#channelTitle').textContent.trim();
 const cut=title.indexOf('하나로');
 const px=x=>x+'px';
 scene.className='scene showcase';
 scene.innerHTML='<div class="set" aria-hidden="true"><picture><img alt="" decoding="async"></picture></div>'+
  '<div class="curtain"></div><div class="ch-heading"><h2><span></span> <strong></strong></h2></div>'+
  '<div class="channels" role="group" aria-label="채널 선택"></div><div class="feature" aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>';
 const $=s=>scene.querySelector(s);
 $('.ch-heading span').textContent=title.slice(0,cut).trim();
 $('.ch-heading strong').textContent=title.slice(cut);
 const set=$('.set'),bg=$('picture img'),rail=$('.channels'),feature=$('.feature');
 const tiles=labels.map(([name,role],i)=>{
  const button=document.createElement('button');
  button.type='button';button.dataset.ch=i;
  button.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b><span></span>';
  button.lastChild.textContent=name;button.setAttribute('aria-label',name+' · '+role);
  rail.append(button);
  const pane=document.createElement('div');
  pane.className='pane';pane.innerHTML='<img alt="" decoding="async"><b></b><div class="glow"></div>';
  const img=pane.firstElementChild;
  if(focus[i])img.style.objectPosition=focus[i]+' center';
  set.append(pane);
  return {pane,button,img};
 });
 let index=-1,scale=1,y=0,centers=[],x=0,started=false,disposed=false,shown=false;
 function load(){
  if(started)return;
  started=true;
  const fallback=media('../mirrors/'+format+'80.jpg');
  bg.src=fallback;
  tiles.forEach(({img},i)=>img.src=media(stills[i]));
  if(navigator.connection?.saveData||devicePixelRatio<1.2&&w<=1500&&!portrait)return;
  // Decode independently. Never clear a visible plate to start a download.
  const hd=new Image();hd.decoding='async';hd.fetchPriority='low';
  hd.src=media(format+'80.webp');
  hd.decode().then(()=>{if(!disposed)bg.src=hd.src}).catch(()=>{});
 }
 let current=-1,transition;
 function align(i,move){
  if(i<0)return;
  const left=portrait?w/2-centers[i]:x;
  // The room behind the six mirrors uses the same crop at both dissolves.
  Object.assign(planView.cameras[3],{x:left,y,scale});
  if(move&&portrait)move.to(set,{x:left,duration:.26,ease:'power3.out'},0);
  else gsap.set(set,{x:left,overwrite:true});
  scene.style.setProperty('--center',px(centers[i]+left));
 }
 // A caption and its button describe the brighter of the two panes. Keep
 // these writes together, including when a swipe reverses during a fade.
 function publish(i){
  if(current===i)return;
  current=i;
  tiles.forEach(({pane,button},k)=>{
   button.classList.toggle('selected',k===i);
   button.setAttribute('aria-pressed',String(k===i));
   pane.classList.toggle('lit',k===i);
  });
  feature.firstChild.textContent=labels[i][0];
  feature.lastChild.textContent=labels[i][1];
 }
 function settle(){
  transition?.kill();
  transition=null;
  for(const {pane} of tiles)pane.style.removeProperty('opacity');
  if(index>=0)publish(index);
 }
 function measure(height){
  h=height;
  scale=portrait?Math.min(w*2.4/base,h*1.81/depth):Math.min(w*1.108/base,Math.max(w*1.061/base,h*.97/depth));
  x=(w-base*scale)/2;y=h*(portrait?.29:.115)-panels[2][0][1]*scale;
  Object.assign(set.style,{width:px(base*scale),height:px(depth*scale),left:'0',top:px(y)});
  centers=panels.map((q,i)=>{
   const [l,t]=q[0],center=(l+q[1][0])*.5*scale;
   const {pane,button}=tiles[i];
   Object.assign(pane.style,{left:px(l*scale),top:px(t*scale),width:px((q[1][0]-l)*scale),
    height:px((q[3][1]-t)*scale),clipPath:'polygon('+q.map(([u,v])=>px((u-l)*scale)+' '+px((v-t)*scale)).join(',')+')'});
   if(!portrait)button.style.left=px(x+center);
   return center;
  });
  settle();
  align(index);
 }
 function select(i,active,instant){
  if(active&&!started)load();
  if(index!==i||transition&&(!active||instant)){
   const smooth=active&&shown&&!instant&&!transition&&Math.abs(index-i)===1;
   index=i;
   if(!smooth){
    settle();
    align(i);
   }else{
    // Cross at the same brightness on PC and late enough in the mobile
    // pan that the incoming pane is already within a few pixels of centre.
    const fadeStart=portrait?.08:0;
    const outgoing=tiles[current].pane,incoming=tiles[i].pane;
    const tl=transition=gsap.timeline({paused:true,defaults:{duration:.16,ease:'sine.inOut'},
     onComplete:settle});
    align(i,tl);
    tl.fromTo(outgoing,{opacity:1},{opacity:0},fadeStart)
      .fromTo(incoming,{opacity:0},{opacity:1},fadeStart)
      .call(()=>publish(i),null,fadeStart+.08)
      .play();
   }
  }
  shown=active;
 }
 measure(h);
 return {...planView,load,select,fitHeight(height){planView.fitHeight(height);measure(height)},
  destroy(){disposed=true;transition?.kill();gsap.killTweensOf(set)}};
}
