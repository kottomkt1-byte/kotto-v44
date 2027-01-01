import {layout as plan} from '../mirrors/panels.js?v=scroll-2';
import {poses} from '../mirrors/corners.js';

// Retain the original opening, six-channel index and final question.
// The close-up uses the same six physical edges as the index at frame 80.
export function layout(section,w,h,portrait){
 const planView=plan(section,w,h,portrait);
 const scene=planView.scenes[2];
 const format=portrait?'Mobile':'PC',panels=poses[format][1];
 const base=portrait?1080:1920,depth=portrait?1920:1080;
 const media=path=>new URL('../edition/'+path,import.meta.url).href;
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
 let backing,original,cutter;
 const lifetime=new AbortController();
 // The portrait set never exceeds 2.4 viewport widths. Retain one
 // physical pixel per displayed pixel and keep the original 9:16 crop.
 const pixels=portrait?Math.min(3240,Math.ceil(w*2.4*devicePixelRatio/9)*9):0;
 const options=pixels&&pixels<3240?{resizeWidth:pixels,resizeHeight:pixels/9*16,resizeQuality:'high'}:null;
 const bounds=new WeakMap();
 function expose(){
  if(!portrait||!backing)return;
  const W=base*scale,H=depth*scale;
  for(const tile of backing){
   const rect=bounds.get(tile);
   const off=rect.top*H+y>h+3||rect.right*W+pan.x< -36||rect.left*W+pan.x>w+36;
   if(off!==(tile.style.visibility==='hidden')){
    tile.style.visibility=off?'hidden':'';
   }
  }
 }
 function split(blob){
  let cancel;
  return new Promise((resolve,reject)=>{
   cutter=new Worker(new URL('../step22-8/room-worker.js?v=scroll-3',import.meta.url));
   cancel=()=>resolve(null);
   lifetime.signal.addEventListener('abort',cancel,{once:true});
   cutter.onmessage=({data})=>data.failed?reject():resolve(data);
   cutter.onerror=e=>{e.preventDefault();reject()};
   cutter.postMessage({image:blob,options});
  }).finally(()=>{
   lifetime.signal.removeEventListener('abort',cancel);
   cutter?.terminate();cutter=null;
  });
 }
 async function whole(blob){
  const bitmap=await (options?createImageBitmap(blob,options):createImageBitmap(blob));
  return {W:bitmap.width,H:bitmap.height,parts:[{x:0,y:0,bitmap}]};
 }
 function receive(){
  if(backing||original||disposed||navigator.connection?.saveData||devicePixelRatio<1.2&&w<=1500&&!portrait)return;
  // Fetch the photograph once at low priority. Decompression waits until
  // the cut to the room and never competes with the running film.
  original=fetch(media(format+'80.webp'),{priority:'low',signal:lifetime.signal}).then(r=>r.ok?r.blob():null).catch(()=>null);
 }
 let index=-1,scale=1,y=0,centers=[],x=0,started=false,disposed=false,shown=false;
 function load(){
  if(started||disposed)return;
  started=true;
  const fallback=media('../mirrors/'+format+'80.jpg');
  bg.src=fallback;
  bg.decode?.().catch(()=>{});
  // Leave headroom for the film's return path. Each pane keeps its
  // original image and crop, including when jumping to the room directly.
  (async()=>{
   for(const [i,{img}] of tiles.entries()){
    if(disposed)return;
    img.src=media(stills[i]);
    try{await img.decode?.()}catch{}
    if(!shown)await new Promise(ok=>setTimeout(ok,48));
   }
  })();
  if(navigator.connection?.saveData||devicePixelRatio<1.2&&w<=1500&&!portrait)return;
  // A return swipe may otherwise synchronously decompress the 18.7MP
  // room on the first visible frame. Keep the display-sized tiles resident.
  const source=media(format+'80.webp');
  const useImage=()=>{
   if(disposed)return;
   const hd=new Image();hd.decoding='async';hd.fetchPriority='low';hd.src=source;
   hd.decode().then(()=>{if(!disposed)bg.src=source}).catch(()=>{});
  };
  if(!window.createImageBitmap){useImage();return}
  // Decode compressed bytes off the main thread. Creating a bitmap from
  // an HTMLImageElement can force a second synchronous WebP decode.
  receive();
  original.then(async blob=>{
   if(disposed)return;
   if(!blob)throw Error('Mirror image unavailable');
   const cut=portrait&&window.Worker&&window.OffscreenCanvas;
   const decoded=await (cut?split(blob).catch(()=>disposed?null:whole(blob)):whole(blob));
   if(!decoded)return;
   const {W,H,parts}=decoded;
   const batch=document.createDocumentFragment(),tiles=[];
   const lost=()=>{
    if(disposed||backing!==tiles)return;
    backing=null;
    for(const item of tiles){item.remove();item.width=item.height=0}
    if(!disposed)useImage();
   };
   try{
    if(disposed)return;
    for(const {x,y,bitmap} of parts){
     const canvas=document.createElement('canvas');
     const surface=canvas.getContext('bitmaprenderer',{alpha:false});
     if(!surface)throw Error('No bitmap rendering context');
     const w=bitmap.width,h=bitmap.height;
     canvas.width=w;canvas.height=h;
     canvas.style.cssText='left:'+x*100/W+'%;top:'+y*100/H+'%;width:'+w*100/W+'%;height:'+h*100/H+'%;object-fit:fill';
     surface.transferFromImageBitmap(bitmap);
     canvas.addEventListener('contextlost',lost,{once:true});
     bounds.set(canvas,{top:y/H,right:(x+w)/W,left:x/W});
     tiles.push(canvas);batch.append(canvas);
    }
    backing=tiles;expose();
    bg.after(batch);
   }finally{for(const part of parts)part.bitmap.close()}
  }).catch(useImage).finally(()=>{original=null});
 }
 let current=-1,transition;
 // The whole set travels over the same solid umber backing. Each
 // edge fade can therefore live in its own coordinate system. The
 // vertical fades remain fixed. The horizontal pair travels with the
 // room so a pan never repaints a full-screen mask or reads layout.
 const pan={x:0};
 const matte=portrait?document.createElement('div'):null;
 if(matte){
  matte.className='room-matte';
  set.before(matte);
  matte.append(set);
 }
 const translate=()=>{
  set.style.transform='translate3d('+pan.x+'px,0,0)';
  expose();
 };
 function align(i,move){
  if(i<0)return;
  const left=portrait?w/2-centers[i]:x;
  // The room behind the six mirrors uses the same crop at both dissolves.
  Object.assign(planView.cameras[3],{x:left,y,scale});
  if(move&&portrait)move.to(pan,{x:left,duration:.26,ease:'power3.out',onUpdate:translate},0);
  else {pan.x=left;translate()}
  feature.style.setProperty('--center',px(centers[i]+left));
 }
 // A caption and its button describe the brighter of the two panes. Keep
 // these writes together, including when a swipe reverses during a fade.
 function publish(i){
  if(current===i)return;
  current=i;
  tiles.forEach(({pane,button},k)=>{
   button.classList.toggle('selected',k===i);
   if(button.getAttribute('aria-pressed')!==String(k===i))button.setAttribute('aria-pressed',String(k===i));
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
  if(matte){
   matte.style.setProperty('--room-y',px(y));
   matte.style.setProperty('--room-h',px(depth*scale));
  }
  centers=panels.map((q,i)=>{
   const [l,t]=q[0],center=(l+q[1][0])*.5*scale;
   const {pane,button}=tiles[i];
   Object.assign(pane.style,{left:px(l*scale),top:px(t*scale),width:px((q[1][0]-l)*scale),
    height:px((q[3][1]-t)*scale),clipPath:'polygon('+q.map(([u,v])=>px((u-l)*scale)+' '+px((v-t)*scale)).join(',')+')'});
   if(!portrait)button.style.left=px(x+center);
   return center;
  });
  settle();
  align(index);expose();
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
 return {...planView,receive,load,select,fitHeight(height){planView.fitHeight(height);measure(height)},
  destroy(){
   disposed=true;lifetime.abort();cutter?.terminate();
   if(backing)for(const tile of backing){tile.remove();tile.width=tile.height=0}
   transition?.kill();gsap.killTweensOf(pan);
  }};
}

import { createReel } from '../step22-8/reel.js?v=film-3';
import { bindArchive, initCatalogue } from '../edition/counter.js?v=film-1';

// The camera, the letterpress and the six pools of light all use a single
// 0–100 scroll score. Nothing advances on a timer while a passage is read.
function compose(stage, panels, reel) {
 const [first,index,roles,last]=panels.scenes;
 const pick=(root,selector)=>Array.from(root.querySelectorAll(selector));
 const camera={shot:0,frame:1};
 const shade=document.createElement('div');
 shade.className='salon-vignette';shade.setAttribute('aria-hidden','true');
 stage.append(shade);
 const tl=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}});
 const shot=(n,frame,start,end)=>{
  tl.to(camera,{frame,duration:end-start,ease:'none'},start)
    .to(camera,{shot:n,duration:end-start},start);
 };
 const reveal=(node,from,to)=>tl.fromTo(node,{autoAlpha:0},{autoAlpha:1,duration:to-from},from);
 const leave=(node,from,to)=>tl.to(node,{autoAlpha:0,duration:to-from},from);

 // Keep frame 1 in the exact crop of the six doors at the end of ⑤.
 shot(1,42,0,14);
 tl.fromTo(stage.querySelector('.threshold'),{opacity:1},{opacity:0,duration:8},0);
 // Maintain the contrast of the fixed navigation between the caption layers.
 tl.fromTo(shade,{opacity:0},{opacity:1,duration:3},19.5)
   .to(shade,{opacity:0,duration:4},29)
   .to(shade,{opacity:1,duration:3},76)
   .to(shade,{opacity:0,duration:4},87);
 reveal(first,3,9);
 const lines=['.chapter','.ra','.rb','.rc'];
 lines.forEach((s,i)=>tl.fromTo(pick(first,s),{opacity:0,y:10},
   {opacity:1,y:0,duration:3.9,ease:'power2.out'},6.1+1.4*i));
 leave(first,19.7,22.7);

 shot(2,80,22,32.2);
 reveal(index,28,33.3);
 tl.fromTo(index.querySelector('.engrave'),{clipPath:'inset(0% 100% 0% 0%)'},
    {clipPath:'inset(0% 0% 0% 0%)',duration:5.6,ease:'power1.inOut'},30)
   .fromTo(pick(index,'.inscription'),{opacity:0},{opacity:1,stagger:.62,duration:2.35},31.4)
   .fromTo(index.querySelector('.linecopy'),{opacity:0,y:8},{opacity:1,y:0,duration:2.4},35.4);
 leave(index,41.1,43.1);

 shot(3,80,42.3,45.75);
 reveal(roles,45.25,47.1);
 leave(roles,76.8,78.3);
 shot(4,144,78.3,91.8);
 reveal(last,86.9,91.3);
 tl.fromTo(pick(last,'.quote,.first,.detail'),{opacity:0,y:12},
    {opacity:1,y:0,stagger:1.48,duration:3.25,ease:'power2.out'},88.6);
 tl.to({},{duration:1},99);

 return {
  draw(t,screenHeight){
   tl.time(t);
   // The channel photo is fully opaque between the two dissolves.
   // Keep the concealed projection stationary while the mirrors move.
   if(t>=47.1&&t<=76.8)return;
   const i=Math.floor(camera.shot),a=panels.cameras[i],b=panels.cameras[i+1]||a;
   const mix=k=>a[k]+(b[k]-a[k])*(camera.shot-i);
   reel.set({x:mix('x'),y:mix('y'),scale:mix('scale'),frame:camera.frame},screenHeight);
  },
  destroy(){tl.kill();shade.remove()}
 };
}

function mount(section, stage, portrait) {
 const root=document.documentElement;
 const frame=stage.querySelector('.projection');
 const reel=createReel(frame,portrait);
 const buttons=stage.querySelectorAll('.arrows button');
 const theme=document.querySelector('meta[name=theme-color]');
 const count=6;
 const groupStops=Array.from({length:count},(_,i)=>45+33*(i+.5)/count);
 const stops=[16.8,39,...groupStops,96];
 const archive=document.getElementById('archive');
 let reader,score,st,binding,near=false,layoutFrame=0;
 let page=-1,step=-1,group=0,labels=[];
 
 // Separate the movie transfer from the large room plate and six panes.
 // Begin receiving the movie before reaching the final lens.
 const preflight=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
   reel.prefetch();reader?.receive();preflight.disconnect();
  }
 },{rootMargin:'0px 0px '+Math.round(innerHeight*(portrait?8.8:9.75))+'px'});
 preflight.observe(section);
 const mediaReady=()=>{
  if(!near){near=true;reel.load()}
 };

 const pace=window.v44Pace(at=>score.draw(at/4,lastHeight));
 function draw(t){
  if(!score)return;
  const shown=t>0;
  if(t>0&&t<100){
   if(!near)mediaReady();
   // Decode the room and its six pane photos in a still interval.
   // During the opening camera move they compete with every video frame.
   if(t>=14&&t<=22||t>=32.2&&t<78.3)reader.load();
  }
  if(stage.classList.contains('is-open')!==shown)stage.classList.toggle('is-open',shown);

  const scene=t<22?0:t<45?1:t<78?2:3;
  const position=(t-45)*count/33;
  const next=Math.min(count-1,Math.max(0,Math.floor(position)));
  const stepSize=st?(st.end-st.start)*.33/count:0;
  // A few pixels of finger recoil must not restart a full-width pan.
  // Use the same accepted group for the picture, label and arrow keys.
  if(!stepSize||Math.abs(next-group)!==1||Math.abs(position-Math.max(next,group))*stepSize>=9)group=next;
  // Skip the pan when less than one transition fits per channel.
  const speed=Math.abs(st?.getVelocity()||0);
  reader.select(group,scene===2,speed*.28>stepSize);
  const moving=t>0&&t<14||t>22&&t<32.2||t>78.3&&t<91.8;
  pace(t*4,!moving||scene!==page);
  if(page!==scene){
   page=scene;
   reader.scenes.forEach((el,i)=>{el.inert=i!==page});
   stage.dataset.scene=String(page+1);
  }
  const current=scene===3?stops.length-1:scene===2?group+2:scene;
  if(step!==current){
   step=current;
   buttons[0].setAttribute('aria-label',(labels[step-1]||'고급 타이포그래피')+' 장면으로');
   buttons[1].setAttribute('aria-label',(labels[step+1]||'홈페이지 콘텐츠 자산')+' 장면으로');
  }
 }

 let lastWidth=0,lastHeight=0;
 // A toolbar resize must not rebuild scenes, reset focus or replay the text.
 function rebuild(){
  layoutFrame=0;
  const w=stage.clientWidth,h=stage.clientHeight;
  // Fonts and the initial ResizeObserver can both fire after mount.
  // Keep the decoded room and live timeline when the box is unchanged.
  if(!w||!h||(w===lastWidth&&h===lastHeight))return;
  if(portrait&&w===lastWidth){
   lastHeight=h;
   reader.fitHeight(h);
   draw((st?.progress||0)*100);
   binding?.refresh();
   return;
  }
  lastWidth=w;lastHeight=h;
  pace.cancel();score?.destroy();
  reader?.destroy();
  reader=layout(section,w,h,portrait);
  score=compose(stage,reader,reel);
  const names=reader.names;
  labels=['마케팅 채널 소개','여섯 채널',...names,'홈페이지가 필요한 이유'];
  page=step=-1;
  draw((st?.progress||0)*100);
  binding?.refresh();
 }
 function resize(){if(!layoutFrame)layoutFrame=requestAnimationFrame(rebuild)}

 function go(index){
  if(index>=stops.length && binding){binding.enter();return}
  if(index<0 || index>=stops.length){
   const target=index<0?(document.getElementById('refraction')||document.getElementById('studio')):document.getElementById('archive');
   target?.scrollIntoView({behavior:'smooth',block:'start'});
   return;
  }
  const local=page===2 && index>=2 && index<count+2;
  window.scrollTo({top:st.start+(st.end-st.start)*stops[index]/100,behavior:local?'instant':'smooth'});
  ScrollTrigger.update();
 }
 function click(e) {
  const b=e.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-ch'))go(2+Number(b.dataset.ch));
  else if(b.hasAttribute('data-d'))go(2+(group+Number(b.dataset.d)+count)%count);
  else if(b===buttons[0]||b===buttons[1])go(step+(b===buttons[0]?-1:1));
 }
 function key(e){
  if(!st?.isActive||e.defaultPrevented||e.altKey||e.shiftKey||e.ctrlKey||e.metaKey)return;
  if(document.querySelector('dialog[open]')||document.fullscreenElement||e.target.closest('input,select,textarea,[contenteditable]'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();
   go(step+(e.key==='ArrowLeft'?-1:1));
  }
 }
 function header(trigger){
  // The colour and image must use the very same position. A second
  // trigger ending one pixel later can miss a reverse entry exactly
  // at the archive boundary and leave the light menu over the room.
  const on=trigger.progress>0&&trigger.progress<1;
  if(document.body.classList.contains('on-six')===on)return;
  document.body.classList.toggle('on-six',on);
  if(on)theme.content='#180e09';
  else if(trigger.progress===1 && !document.body.classList.contains('on-archive'))theme.content='#0a0b0d';
 }

 root.classList.add('mirrors-live');
 if(archive)root.classList.add('archive-live');
 stage.hidden=false;
 stage.addEventListener('click',click);
 document.addEventListener('keydown',key);
 rebuild();
 const doors=document.querySelector('.f-doors');
 const dissolve=doors && gsap.fromTo(doors,{'--seams':1},{'--seams':0,ease:'none',
   scrollTrigger:{trigger:section,start:'top 5%',end:'top top',scrub:true}});
 const update=self=>{draw(self.progress*100);header(self)};
 st=ScrollTrigger.create({id:'02c-channels',trigger:section,
    // Read the live height even if ⑤ has not refreshed its cached end yet.
    start:()=>{
     if(!root.classList.contains('writing-live'))return 'top top';
     const writing=document.getElementById('writing');
     return Math.round(writing.getBoundingClientRect().top+window.scrollY)+writing.offsetHeight-stage.offsetHeight;
    },
    end:()=>archive?Math.round(scrollY+archive.getBoundingClientRect().top):'+='+(section.offsetHeight-stage.offsetHeight),
    onRefresh:update,onUpdate:update});
 header(st);
 if(archive)binding=bindArchive(archive,stage,reel,()=>reader.cameras[4],portrait);
 const sizes=new ResizeObserver(resize);
 sizes.observe(stage);
 // Only the orientation in use is downloaded. Enter the scene with a still
 // if playback is unavailable, or if the user has enabled data saving.
 const upcoming=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){mediaReady();upcoming.disconnect()}
 },{rootMargin:'0px 0px '+Math.round(innerHeight*(portrait?2.14:1.12))+'px'});
 upcoming.observe(section);
 let mounted=true;
 document.fonts.ready.then(()=>{if(mounted)resize()});
 return ()=>{
  mounted=false;
  cancelAnimationFrame(layoutFrame);
  sizes.disconnect();upcoming.disconnect();preflight.disconnect();
  stage.removeEventListener('click',click);
  document.removeEventListener('keydown',key);
  binding?.destroy();
  st.kill();
  dissolve?.scrollTrigger?.kill();dissolve?.revert();
  pace.cancel();score?.destroy();reader?.destroy();reel.release();
  stage.querySelector('.plates').replaceChildren();
  stage.style.removeProperty('--shade');
  stage.hidden=true;stage.classList.remove('is-open');
  root.classList.remove('mirrors-live','archive-live');
  document.body.classList.remove('on-six');
 };
}

function init(){
 const section=document.getElementById('channels');
 const stage=section?.querySelector('.salon');
 const archive=document.getElementById('archive');
 if(archive)initCatalogue(archive);
 if(!stage || !window.gsap || !window.ScrollTrigger || !window.ResizeObserver || !window.IntersectionObserver)return;
 gsap.registerPlugin(ScrollTrigger);
 const tall=matchMedia('(max-aspect-ratio:9/10)');
 const room=matchMedia('(min-width:314px) and (min-height:550px), (min-width:314px) and (min-height:350px) and (min-aspect-ratio:901/1000)');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let unmount=null,current=null,anchor=null,bookmark=.168;
 function remember(){
  const r=section.getBoundingClientRect();
  if(archive&&archive.getBoundingClientRect().top<=1){
   const t=ScrollTrigger.getById('02c-archive');
   const bounds=archive.getBoundingClientRect();
   const extent=bounds.height-innerHeight-(t?t.end-t.start:0);
   anchor={pin:t?.progress,seen:Math.max(0,-bounds.top)/bounds.height,
      bottom:scrollY+innerHeight>=document.documentElement.scrollHeight-2,
      page:Math.max(0,Math.min(1,(t?scrollY-t.end:-bounds.top)/Math.max(1,extent)))};
   return;
  }
  if(r.top<=innerHeight*.45 && r.bottom>=innerHeight*.45){
   const progress=ScrollTrigger.getById('02c-channels')?.progress;
   if(progress!=null && progress>0)bookmark=progress;
   anchor=bookmark;
  } else anchor=null;
 }
 function configure(){
  const live=(window.v44Viewport?.room??room.matches) && !reduced.matches && !document.documentElement.classList.contains('quiet');
  const key=live?(tall.matches?'tall':'wide'):'off';
  if(key===current)return;
  if(unmount){unmount();unmount=null}
  current=key;
  if(live)unmount=mount(section,stage,tall.matches);
  ScrollTrigger.refresh();
  if(window.v44Position?.active)anchor=null;
  if(anchor!==null){
   const applied=anchor;
   anchor=null;
   if(typeof applied==='object'){
    const t=ScrollTrigger.getById('02c-archive');
    const bounds=archive.getBoundingClientRect();
    const end=t?t.end:scrollY+bounds.top;
    const target=applied.bottom?document.documentElement.scrollHeight:t?
       t.start+(t.end-t.start)*(applied.pin??(applied.seen>.32?.95:.60)):
       end+(applied.pin>.76?archive.querySelector('.closing').offsetTop:0);
    window.scrollTo({top:target,behavior:'instant'});
   }else if(live){
    const st=ScrollTrigger.getById('02c-channels');
    window.scrollTo({top:st.start+applied*(st.end-st.start),behavior:'instant'});
   }else section.scrollIntoView({block:'start',behavior:'instant'});
   ScrollTrigger.update();
  }
 }
 const sync=()=>queueMicrotask(configure);
 for(const mq of [room,reduced,tall])mq.addEventListener('change',sync);
 document.addEventListener('kotto:motion',remember,true);
 document.addEventListener('kotto:motion',sync);
 document.addEventListener('v44:viewport',sync);
 configure();
}
init();
