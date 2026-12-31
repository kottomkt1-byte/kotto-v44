(() => {
 'use strict';
 const root=document.documentElement, body=document.body;
 if(!window.gsap||!window.ScrollTrigger||!root.classList.contains('has-print'))return;
 gsap.registerPlugin(ScrollTrigger);
 const find=q=>document.querySelector(q);
 const section=find('#marketing'), stage=find('.visit-stage'), sheet=find('.visit-sheet');
 const edge=find('.visit-glint'), portraitBox=find('.visit-portrait');
 const aperture=find('.visit-window'), reel=find('.visit-reel'), video=find('#visitFilm');
 const views=[...section.querySelectorAll('.visit-view')], rule=find('.visit-rule i');
 const heading=find('#mh'), lead=find('.visit-words p'), tools=find('.visit-tools');
 const back=find('.visit-prev'), next=find('.visit-next'), play=find('.visit-play');
 const hingeFoot=find('.hinge-foot'), hingeCopy=find('.hinge-copy'), opt=find('#optical');
 const menu=find('#navigation'), theatre=find('#visit-theatre'), screening=theatre.querySelector('video');
 const theme=find('meta[name=theme-color]'), topbar=find('body>.mast');
 const tall=matchMedia('(max-aspect-ratio:9/10)');
 const room=matchMedia('(min-height:540px) and (min-width:310px) and (max-aspect-ratio: 23/10)');
 const touch=matchMedia('(pointer:coarse)');
 const canMove=()=>room.matches&&!root.classList.contains('quiet');
 const clip=()=>new URL('visit-'+(tall.matches?'m':'w')+'.mp4',directory).href;
 const directory=new URL('../visit/',document.currentScript.src);
 const fps=24, stops=[0,...views.map(view=>Number(view.dataset.stop))], last=stops.length-1;
 const clamp=gsap.utils.clamp;
 let active=false, current=0, live=false, readingPosition=null, trigger, handoff, open, words;
 let width,height, travel, stride, start, previousTall;
 let waiting, ticket=0, callback=0, target=-1, warmed=false;
 const held=()=>!live||!active||body.classList.contains('on-search')||document.hidden||menu.open||theatre.open;
 const shine=white=>{
  body.classList.toggle('visit-light',white);
  if(active){const color=white?'#151c20':'#f3efe6';if(theme.content!==color)theme.content=color}
 };

 // A webp from the exact encoded frame keeps each stop sharp when a browser
 // suspends its video layer. Leave the source pictures in flow in reading mode.
 const plates=[reel.querySelector('picture'),...views.map(el=>el.querySelector('picture'))];
 // Keep the last painted frame behind the incoming plate. A late decode
 // must not change the picture after the next stop or a change of mode.
 let plate=0, plateRequest=0, dissolve;
 function showPlate(index,blend=false){
  const id=++plateRequest, next=plates[index], img=next.querySelector('img');
  function reveal(){
   if(!live||id!==plateRequest)return;
   const previous=plates[plate], fromVideo=reel.classList.contains('exposed');
   const finish=()=>{
    plates.forEach(el=>el.hidden=el!==next);
    reel.classList.remove('exposed');
    dissolve=null;
   };
   plate=index;
   next.hidden=false;
   if(blend&&touch.matches&&next.animate&&(next!==previous||fromVideo)){
    // The outgoing layer stays opaque throughout, even if the video is paused.
    dissolve=next.animate([{opacity:0,zIndex:1},{opacity:1,zIndex:1}],
     {duration:190,easing:'ease-out'});
    dissolve.onfinish=finish;
   }else finish();
  }
  if(!warmed||!active||!img.decode||!touch.matches){reveal();return}
  img.decode().then(reveal,()=>{
   if(id!==plateRequest||!live)return;
   if(img.complete){if(img.naturalWidth)reveal()}
   else img.addEventListener('load',reveal,{once:true});
  });
 }
 // Cache this short cut as a Blob so exact seeking also works when a
 // server or a service worker responds to a Range request with the whole file.
 const sources=new Map();
 function warm(){
  if(!live)return;
  if(!warmed){
   warmed=true;
   plates.forEach(pic=>pic.querySelector('img').loading='eager');
  }
  if(navigator.connection?.saveData)return;
  const url=clip();
  if(!sources.has(url)){
   const load=fetch(url).then(response=>{
    if(!response.ok)throw Error('film');
    return response.blob();
   }).then(blob=>URL.createObjectURL(blob)).catch(()=>url);
   sources.set(url,load);
   load.then(path=>{
    if(!live||url!==clip())return;
    video.muted=true;
    video.preload='auto';
    video.src=path;
   });
  }else if(video.dataset.port!==url){
   sources.get(url).then(path=>{
    if(live&&url===clip()&&video.src!==path)video.src=path;
   });
  }
  video.dataset.port=url;
 }
 function cancel(){
  if(dissolve){
   const finish=dissolve.onfinish;
   dissolve.onfinish=null;
   dissolve.cancel();
   finish();
  }
  plateRequest++;
  ticket++;
  clearTimeout(idle);
  clearTimeout(waiting);
  if(video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(callback);
  else cancelAnimationFrame(callback);
  target=-1;
  video.pause();
 }
 function still(index,blend=false){
  cancel();
  showPlate(index,blend);
 }
 // Only a frame from the selected shot can replace its still. The cut to
 // the storefront is frame 48, the counter conversation starts on 288.
 // At the final lens we let the last shimmer settle onto the search plate.
 const finishFrame=[0,46,67,98,116,234,323,383];
 let idle=0,placedAt=0,settled=-1;
 function cueMotion(index){
  if(!index||index===settled||held()||navigator.connection?.saveData||video.error)return;
  clearTimeout(idle);
  const id=ticket;
  idle=setTimeout(()=>{
   if(id!==ticket||held()||index!==current)return;
   if(video.readyState<2)return; // loadeddata retries a cold link
   settled=index;
   animateShot(index);
  },140);
 }
 video.addEventListener('loadeddata',()=>{if(live&&active)cueMotion(current)});
 // With a deliberate forward scroll use the action leading *into* the
 // still, in the original cadence. A faster pass starts on the still.
 const approach=[0,27,48,73,86,158,288,350];
 function animateShot(index,drifting=false){
  const id=ticket;
  drifting=drifting||index===3;
  const first=drifting?approach[index]:index===last?369:stops[index];
  const stop=drifting&&index!==2?stops[index]:finishFrame[index];
  const valid=()=>id===ticket&&current===index&&!held();
  target=index;
  function finish(){
   if(id!==ticket)return;
   if(index===last||index===3||(drifting&&index!==2)||!reel.classList.contains('exposed'))still(index);
   else cancel(); // leave the actual last decoded frame on screen
  }
  function tick(time,frame){
   if(!valid())return;
   const f=frame?Math.round(frame.mediaTime*fps):Math.floor(video.currentTime*fps);
   if(f>=stop){finish();return}
   if(f>=first&&!video.seeking&&video.readyState>=2)reel.classList.add('exposed');
   callback=video.requestVideoFrameCallback?video.requestVideoFrameCallback(tick):requestAnimationFrame(tick);
  }
  try{
   video.currentTime=(first+.01)/fps;
   tick();
   video.play().catch(finish);
   waiting=setTimeout(finish,1300+(stop-first)*1000/fps);
  }catch{finish()}
 }

 video.addEventListener('ended',()=>{if(target>=0)still(target)});
 video.addEventListener('error',()=>{if(active)still(current)});
 function hold(){
  if(!held())return;
  if(live&&active){still(current);showWords(current,true)}
  if(document.hidden)screening.pause();
 }
 document.addEventListener('visibilitychange',hold);
 document.addEventListener('kotto:search',hold);
 window.addEventListener('pagehide',()=>{cancel();screening.pause()});
 new MutationObserver(hold).observe(menu,{attributes:true,attributeFilter:['open']});
 play.addEventListener('click',()=>{
  if(live){still(current);showWords(current,true)}
  const path=video.src||clip();
  if(screening.src!==path)screening.src=path;
  screening.muted=true;
  screening.currentTime=0;
  theatre.showModal();
  screening.play().catch(()=>{ /* Native controls remain available. */ });
 });
 theatre.addEventListener('close',()=>screening.pause());

 // Measure the tangent on the actual hinge plate, including its responsive
 // crop. A transform and an aperture reveal the first frame without a cut.
 function box(el){
  const {offsetLeft:x,offsetTop:y,offsetWidth:w,offsetHeight:h}=el;
  return {x,y,w,h};
 }
 function inset(r){
  return 'inset('+[r.y,width-r.x-r.w,height-r.y-r.h,r.x].map(v=>v+'px').join(' ')+')';
 }
 function compose(){
  handoff?.kill();open?.kill();
  const phone=tall.matches;
  const print=box(portraitBox),full=box(reel);
  print.y=portraitBox.getBoundingClientRect().top-stage.getBoundingClientRect().top;
  const satin=find('.hinge-plate').getBoundingClientRect();
  const base=find('.hinge-film').getBoundingClientRect();
  const ax=satin.left-base.left+satin.width*(phone ? .26 : .566);
  const ay=satin.top-base.top+satin.height*(phone ? .169 : .224);
  const edgeLength=satin.width*(phone ? .54 : .304);
  const zoom=Math.max(print.w/full.w,print.h/full.h);
  // Lens and pupil share the narrow portrait aperture, then the mask
  // opens left to expose the customer's hands at the native film ratio.
  const dx=clamp(print.x+print.w-full.w*zoom,print.x,print.x+print.w/2-full.w*.442*zoom)-full.x;
  const dy=print.y+(print.h-full.h*zoom)/2-full.y;
  const zero={...print,h:0};
  const ease='power3.inOut';
  const h=handoff=gsap.timeline({paused:true,id:'02c-visit-in',defaults:{ease:'sine.inOut'}});
  h.fromTo([hingeFoot,hingeCopy],{opacity:1},{opacity:0,duration:.35},0)
   .fromTo(edge,{x:ax,y:ay,rotation:phone?37:34,scaleX:0,opacity:0},
     {scaleX:edgeLength/width,opacity:1,duration:.35},0)
   .to(edge,{x:print.x,y:print.y,scaleX:print.w/width,rotation:0,duration:.55,ease},.35)
   .fromTo(sheet,{opacity:0},{opacity:1,duration:.74},.56)
   .to(edge,{y:print.y+print.h,duration:.58,ease},.90)
   .to(edge,{opacity:0,duration:.29},1.19)
   .fromTo(aperture,{clipPath:inset(zero)},{clipPath:inset(print),duration:.58,ease},.90)
   .fromTo(heading.querySelectorAll('span,strong'),{opacity:0,y:14},{opacity:1,y:0,stagger:.12,duration:.51,ease:'power2.out'},1.06)
   .fromTo(lead,{opacity:0,y:10},{opacity:1,y:0,duration:.46,ease:'power2.out'},1.34)
   .fromTo(tools,{autoAlpha:0},{autoAlpha:1,duration:.32},1.48);
  h.eventCallback('onReverseComplete',()=>{
   if(returning&&active)leave(false);
  });
  h.eventCallback('onUpdate',()=>{
   if(active&&!current)shine(h.time()<.95);
  });
  open=gsap.timeline({paused:true,id:'02c-visit-wide',defaults:{ease}})
   .fromTo(aperture,{clipPath:inset(print)},{clipPath:inset(full),duration:.93,immediateRender:false},0)
   .fromTo(reel,{x:dx,y:dy,scale:zoom,'--shade':0},
     {x:0,y:0,scale:1,'--shade':phone||width<height*1.4?0:1,duration:.93},0)
   .fromTo(lead,{opacity:1,y:0},{opacity:0,y:-9,duration:.25,immediateRender:false},0);
  open.fromTo(heading,{opacity:1,y:0},{opacity:0,y:-10,duration:.28},0);

 }
 function showWords(index,instant=false){
  words?.kill();
  const view=views[index-1],bars=section.querySelector('.visit-rule');
  gsap.set(views,{autoAlpha:0});
  gsap.set(bars,{opacity:index?1:0});
  gsap.set(rule,{scaleX:index/last});
  if(!view)return;
  gsap.set(view,{autoAlpha:1});
  const lines=view.querySelectorAll('span,strong');
  if(instant)gsap.set(lines,{opacity:1,y:0});
  else words=gsap.fromTo(lines,{opacity:.86,y:4},{opacity:1,y:0,duration:.19,stagger:.035,ease:'power2.out'});
 }
 function setSection(index,instant=false){
  const prev=current;
  current=index;
  settled=-1;
  placedAt=window.scrollY;
  // Image, visible words, progress and button labels change in the same paint.
  still(index,!instant&&Math.abs(prev-index)===1);
  section.dataset.visit=String(index);
  stage.classList.toggle("reading",index>0);
  tools.querySelector(".film-index em").textContent=String(index||1).padStart(2,"0");
  tools.querySelectorAll("[data-take]").forEach((button,i)=>{
   button.setAttribute("aria-current",String(i+1===index));
   button.classList.toggle("played",i+1<=index);
  });
  if(index>0||instant)handoff.pause().progress(1);
  shine(index>0);
  next.setAttribute('aria-label',index===last?'AI 검색 시대를 고려한 홈페이지 제작':'다음 장면');
  back.setAttribute('aria-label',index?'이전 장면':'경첩으로 돌아가기');
  const cut=instant||Math.abs(prev-index)>1;
  if(cut)open.pause().progress(index?1:0);
  else if(!index)open.timeScale(4.5).reverse();
  else if(!prev)open.timeScale(3.4).play();
  else open.pause().progress(1);
  showWords(index,cut);
  const speed=trigger?.getVelocity()||0;
  if(!cut&&index>prev&&speed>0&&speed<height*.72&&video.readyState>=2&&!held()){
   settled=index;
   animateShot(index,true);
  }else cueMotion(index);
 }

 function enter(index,animate){
  const moveFocus=hingeFoot.contains(document.activeElement);
  active=true;
  body.classList.add('on-visit');
  document.dispatchEvent(new Event('kotto:visit'));
  opt.inert=true;
  stage.inert=false;
  stage.style.visibility='visible';
  if(moveFocus)heading.focus({preventScroll:true});
  warm();
  setSection(index,true);
  if(animate&&!index){
   shine(true);
   handoff.timeScale(1.6).restart();
  }
 }
 let returning=false;
 function leave(below){
  returning=false;
  stage.style.transform='';
  active=false;
  body.classList.remove('on-visit','visit-light');
  opt.inert=false;
  stage.inert=true;
  document.dispatchEvent(new Event('kotto:visit'));
  theme.content=below?'#f2f5ee':'#161310';
  stage.style.visibility='hidden';
  gsap.set(views,{autoAlpha:0});
  open.pause().progress(0);
  handoff.pause().progress(0);
  words?.kill();
  still(0);
 }
 // Give the opening paragraph its own 40svh before the seven shots.
 // The original step is 74svh. Keep its width and the search handoff.
 const extra=40/74, holdIn=.46+extra, spacing=.94;
 const point=n=>n?stride*(holdIn+n*spacing):0;
 function track(){
  if(!live||!stride)return;
  const offset=window.scrollY-start;
  if(offset>=-height*1.2&&offset<travel+height-1)warm();
  // Keep the sticky stage aligned while the top of its section moves
  // down. Small scroll jitter must not replay the entire hinge reveal.
  const mobile=touch.matches;
  if(mobile&&active&&offset<0&&offset>= -height*.62){
   stage.style.transform='translateY('+offset+'px)';
   if(offset< -Math.min(24,height*.026)){
    if(!returning){
     if(current)setSection(0,true);
     returning=true;
     if(handoff.time()===0){leave(false);return}
     handoff.timeScale(1.85).reverse();
    }
    // A fast return must clear the light sheet before the hinge itself
    // starts to leave. Slow strokes still use the original easing.
    const ceiling=clamp(0,1,1+(offset+height*.12)/(height*.5));
    if(handoff.progress()>ceiling)handoff.progress(ceiling);
    return;
   }
   if(returning)return;
  }else if(stage.style.transform)stage.style.transform='';
  const top=mobile&&active?-height*.62:-1;
  if(offset<top||offset>=travel+height-1){
   if(active)leave(offset>0);
   return;
  }
  if(returning){
   returning=false;
   handoff.timeScale(1).play();
  }
  if(!held()&&offset>travel&&section.getBoundingClientRect().bottom<topbar.offsetHeight)shine(false);
  const position=(offset/stride-holdIn)/spacing;
  let index=clamp(0,last,Math.floor(position+.5));
  if(active&&Math.abs(position-current)<.535)index=current;
  if(!active){enter(index,index===0);return}
  if(index!==current)setSection(index);
  if(!index&&handoff.isActive()){
   const min=clamp(0,1,offset/(stride*.255));
   if(handoff.progress()<min)handoff.progress(min);
  }
  if(index&&placedAt!==window.scrollY){
   placedAt=window.scrollY;
   if(target===index&&Math.abs(trigger?.getVelocity()||0)>height*1.1){
    still(index);settled=-1;
   }
   cueMotion(index);
  }
 }
 function measure(){
  if(!live)return;
  start=section.getBoundingClientRect().top+window.scrollY;
  height=stage.offsetHeight;width=stage.offsetWidth;
  // The last sticky page is shared with the search aperture.
  travel=section.offsetHeight-height*(root.classList.contains('search-live')?2:1);
  stride=travel/(last+1+extra);
  previousTall=tall.matches;
 }
 function navigate(n){
  if(!active)return;
  if(n<0||n>last){
   const el=n<0?find('#hinge'):find('#search');
   el.scrollIntoView({behavior:'smooth',block:'start'});
   return;
  }
  // Only change the native offset. Never lock the wheel or hijack touch input.
  window.scrollTo({top:start+point(n)+3,behavior:'instant'});
  track();
 }
 for(const control of tools.querySelectorAll("[data-take]")){
  const index=Number(control.dataset.take);
  control.setAttribute("aria-label",index+" · "+views[index-1].querySelector("p,blockquote").textContent.trim());
  control.addEventListener("click",()=>navigate(index));
 }
 next.addEventListener('click',()=>navigate(current+1));
 back.addEventListener('click',()=>navigate(current-1));
 document.addEventListener('keydown',e=>{
  if(!active||body.classList.contains('on-search')||menu.open||theatre.open||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
  if(e.target.closest('input,textarea,select,[contenteditable]'))return;
  e.preventDefault();
  navigate(current+(e.key==='ArrowRight'?1:-1));
 });
 function reposition(){
  if(!live)return;
  const turned=previousTall!==tall.matches;
  if(width===stage.offsetWidth&&height===stage.offsetHeight&&!turned)return;
  const keep=active&&window.scrollY<=start+travel;
  const was=current,resize=width!==stage.offsetWidth;
  const oldTravel=travel, relative=(window.scrollY-start)/stride;
  const inTime=handoff.time(),openTime=open.progress();
  measure();
  compose();
  if(keep){
   if(turned)warm();
   if(resize||Math.abs(oldTravel-travel)>80)
    window.scrollTo({top:start+Math.max(3,stride*relative),behavior:'instant'});
   if(!turned&&!resize){
    // A phone's address bar can move during a shot. Resizing the mask must
    // not interrupt playback, skip a sentence or restart the hinge glint.
    if(returning)handoff.time(inTime).timeScale(1.85).reverse();
    else if(was===0&&inTime<handoff.duration())handoff.play(inTime);
    else{
     handoff.pause().progress(1);
     open.progress(openTime);
     if(was&&openTime<1)open.play();
     if(!was&&openTime>0)open.reverse();
    }
   }else setSection(was,true);
  }
  trigger?.refresh();
  track();
 }
 const sizes=new ResizeObserver(reposition);
 function enable(){
  root.classList.add('visit-live');
  live=true;
  stage.inert=true;
  plates.slice(1).forEach(pic=>reel.insertBefore(pic,video));
  showPlate(0);
  measure();
  compose();
  sizes.observe(stage);
  trigger=ScrollTrigger.create({
   id:'02c-visit',trigger:section,start:'top 220%',end:'bottom top',
   onUpdate:track,onEnter:track,onEnterBack:track,onLeave:track,onLeaveBack:track,
   onRefresh:()=>{
    if(width!==stage.offsetWidth||height!==stage.offsetHeight||previousTall!==tall.matches)return;
    measure();track();
   }
  });
  track();
 }
 function disable(){
  stage.classList.remove("reading");
  live=false;
  sizes.disconnect();
  trigger?.kill();trigger=null;
  if(active)leave(false);
  cancel();
  words?.kill();handoff?.kill();open?.kill();
  if(theatre.open)theatre.close();
  opt.inert=stage.inert=false;
  delete video.dataset.port;
  if(video.hasAttribute('src')){video.removeAttribute('src');video.load()}
  for(const [i,pic] of plates.entries()){
   pic.hidden=false;
   if(i)views[i-1].prepend(pic);
  }
  for(const el of [hingeFoot,hingeCopy,stage,...section.querySelectorAll('[style]')])
   el.removeAttribute('style');
  root.classList.remove('visit-live');
 }
 function readPosition(){
  let position=0;
  for(const [index,view] of views.entries()){
   if(view.getBoundingClientRect().top<=innerHeight*.42)position=index+1;
  }
  return position;
 }
 window.addEventListener('scroll',()=>{
  if(live||canMove())return;
  const bounds=section.getBoundingClientRect();
  if(bounds.top<=2&&bounds.bottom>0)readingPosition=readPosition();
 },{passive:true});
 function configure(){
  if(live===canMove())return;
  document.dispatchEvent(new Event('kotto:before-visit-layout'));
  const restore=active||(!live&&section.getBoundingClientRect().top<=2&&section.getBoundingClientRect().bottom>0);
  if(restore&&!live){
   current=readingPosition??readPosition();
  }
  const carry=current;
  readingPosition=live?current:null;
  if(live)disable();else enable();
  if(restore){
   if(live){window.scrollTo({top:start+3+point(carry),behavior:'instant'});track()}
   else (current?views[current-1]:section).scrollIntoView({block:'start',behavior:'instant'});
  }
  ScrollTrigger.refresh();
 }
 root.classList.add('visit-ready');
 room.addEventListener('change',configure);
 tall.addEventListener('change',reposition);
 document.addEventListener('kotto:motion',configure);
 window.addEventListener('pageshow',track);
 configure();
})();
