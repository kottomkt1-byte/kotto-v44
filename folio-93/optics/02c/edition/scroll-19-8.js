import { layout } from './surfaces.js?v=19-5-3';
import { createReel } from '../mirrors/reel.js?v=scroll-2';
import { bindArchive, initCatalogue } from './counter.js?v=19-8-1';

// The camera, the letterpress and the six pools of light all use a single
// 0–100 scroll score. Nothing advances on a timer while a passage is read.
function compose(stage, panels, reel) {
 const [first,index,roles,last]=panels.scenes;
 const pick=(root,selector)=>Array.from(root.querySelectorAll(selector));
 const camera={shot:0,frame:1};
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
 tl.fromTo(stage,{'--shade':0},{'--shade':1,duration:3},19.5)
   .to(stage,{'--shade':0,duration:4},29)
   .to(stage,{'--shade':1,duration:3},76)
   .to(stage,{'--shade':0,duration:4},87);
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
  draw(t){
   tl.time(t);
   const i=Math.floor(camera.shot),a=panels.cameras[i],b=panels.cameras[i+1]||a;
   const mix=k=>a[k]+(b[k]-a[k])*(camera.shot-i);
   reel.set({x:mix('x'),y:mix('y'),scale:mix('scale'),frame:camera.frame});
  },
  destroy(){tl.kill()}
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
 const mediaReady=()=>{if(!near){near=true;reel.load();reader.load()}};

 function draw(t){
  if(!score)return;
  const shown=t>0;
  if(t>0&&t<100)mediaReady();
  stage.classList.toggle('is-open',shown);

  const scene=t<22?0:t<45?1:t<78?2:3;
  group=Math.min(count-1,Math.max(0,Math.floor((t-45)*count/33)));
  // Skip the pan when less than one transition fits per channel.
  const speed=Math.abs(st?.getVelocity()||0);
  const stepSize=st?(st.end-st.start)*.33/count:0;
  reader.select(group,scene===2,speed*.28>stepSize);
  score.draw(t);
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
  if(!w||!h)return;
  if(portrait&&w===lastWidth){
   if(h===lastHeight)return;
   lastHeight=h;
   reader.fitHeight(h);
   draw((st?.progress||0)*100);
   binding?.refresh();
   return;
  }
  lastWidth=w;lastHeight=h;
  score?.destroy();
  reader?.destroy();
  reader=layout(section,w,h,portrait);
  if(near)reader.load();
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
  const on=trigger.isActive;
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
 const update=self=>draw(self.progress*100);
 st=ScrollTrigger.create({id:'02c-channels',trigger:section,
    // Read the live height even if ⑤ has not refreshed its cached end yet.
    start:()=>{
     if(!root.classList.contains('writing-live'))return 'top top';
     const writing=document.getElementById('writing');
     return Math.round(writing.getBoundingClientRect().top+window.scrollY)+writing.offsetHeight-stage.offsetHeight;
    },
    end:()=>archive?Math.round(scrollY+archive.getBoundingClientRect().top):'+='+(section.offsetHeight-stage.offsetHeight),
    onRefresh:update,onUpdate:update});
 const ink=ScrollTrigger.create({trigger:section,start:'top top',end:()=>st.end+1,onToggle:header,onRefresh:header});
 if(archive)binding=bindArchive(archive,stage,reel,()=>reader.cameras[4],portrait);
 const sizes=new ResizeObserver(resize);
 sizes.observe(stage);
 // Only the orientation in use is downloaded. Enter the scene with a still
 // if playback is unavailable, or if the user has enabled data saving.
 const upcoming=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){mediaReady();upcoming.disconnect()}
 },{rootMargin:'0px 0px 2200px'});
 upcoming.observe(section);
 let mounted=true;
 document.fonts.ready.then(()=>{if(mounted)resize()});
 return ()=>{
  mounted=false;
  cancelAnimationFrame(layoutFrame);
  sizes.disconnect();upcoming.disconnect();
  stage.removeEventListener('click',click);
  document.removeEventListener('keydown',key);
  binding?.destroy();
  ink.kill();st.kill();
  dissolve?.scrollTrigger?.kill();dissolve?.revert();
  score?.destroy();reader?.destroy();reel.release();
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
  const live=room.matches && !reduced.matches && !document.documentElement.classList.contains('quiet');
  const key=live?(tall.matches?'tall':'wide'):'off';
  if(key===current)return;
  if(unmount){unmount();unmount=null}
  current=key;
  if(live)unmount=mount(section,stage,tall.matches);
  ScrollTrigger.refresh();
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
 configure();
}
init();
