'use strict';
// The reel starts at the top of the document. A single trigger refresh can
// still use ScrollTrigger's previous viewport height for "bottom bottom".
function placeScrollEnd(){
 return document.getElementById('reel').offsetHeight-document.documentElement.clientHeight;
}

// Each pair is [scene time, distance in viewport heights]. Reading and seeking
// use opposite directions of the same curve, including after a resize.
function createPlaceScroll(clock,onUpdate,points,labels,signal){
 const [end,distance]=points[points.length-1];
 function interpolate(value,axis){
   let n=1;
   while(n<points.length-1&&value>points[n][axis])n++;
   const a=points[n-1],b=points[n];
   const fraction=(value-a[axis])/(b[axis]-a[axis]);
   return a[1-axis]+(b[1-axis]-a[1-axis])*fraction;
 }
 const position=scene=>interpolate(scene,0);
 const timeline=gsap.timeline({paused:true,onUpdate});
 for(const [label,scene] of Object.entries(labels))timeline.addLabel(label,position(scene));
 timeline.to(clock,{page:end,duration:distance,ease:t=>interpolate(t*distance,1)/end});
 // The two layouts have different timelines. Store the shared stop names
 // and local progress on this history entry, leaving map photo data intact.
 const stops=['top','desk','leave','day','night','news','town','naver','kakao','google','shop','lens','end','map'];
 function capture(scene=clock.page){
   const i=stops.findIndex((key,n)=>n>0&&scene<=labels[key]);
   if(i<1)return;
   const from=stops[i-1],to=stops[i];
   const fraction=(scene-labels[from])/(labels[to]-labels[from]);
   return {from,to,fraction};
 }
 function restorePosition(controller,saved){
   addEventListener('pagehide',()=>{
     if(!(controller.end>0))return;
     const scene=interpolate(Math.max(0,Math.min(1,scrollY/controller.end))*distance,1);
     try{history.replaceState({...history.state,placePosition:capture(scene)},'')}catch{}
   },{capture:true,signal});
   if(!saved&&performance.getEntriesByType('navigation')[0]?.type==='back_forward'){
     saved=history.state?.placePosition;
   }
   if(!saved||!stops.includes(saved.from)||!stops.includes(saved.to)||
      !Number.isFinite(saved.fraction)||saved.fraction<0||saved.fraction>1)return;
   return labels[saved.from]+(labels[saved.to]-labels[saved.from])*saved.fraction;
 }
 return {timeline,progressFor:scene=>position(scene)/distance,restorePosition,capture};
}

// Both templates show the same clock as the listing and the next scene.
function setPlaceTime(minutes){
 const label=document.getElementById('timeLabel');
 if(label.dateTime==='22:'+minutes)return;
 label.textContent=label.dateTime='22:'+minutes;
 label.setAttribute('aria-label','밤 10시 '+minutes+'분');
}

// Only the outgoing map has an element shared with the inquiry page.
function connectMapInquiry(signal){
 const link=document.querySelector('#mapNote a'),pin=document.getElementById('photoPin');
 link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   // A browser can rebuild the page on Back instead of restoring the DOM.
   try{history.replaceState({...history.state,placePhoto:pin.dataset.photo},'','#map')}catch{}
 });
 addEventListener('pageswap',event=>{
   const transition=event.viewTransition;
   if(!transition)return;
   // Skipping or superseding an in-flight transition rejects ready.
   transition.ready.catch(()=>{});
   if(event.activation?.entry?.url!==link.href||document.getElementById('placeMap').inert||
      matchMedia('(prefers-reduced-motion:reduce)').matches){
     transition.skipTransition();return;
   }
   pin.style.viewTransitionName='place-pin';
   const clear=()=>pin.style.viewTransitionName='';
   transition.finished.then(clear,clear);
 },{signal});
}

function returnPhoto(photos){
 if(location.hash!=='#map')return -1;
 return photos.findIndex(p=>p.key===history.state?.placePhoto);
}

// The review link plays the regular transition from the heading to the map.
// Leave ordinary visits, manual deep links and reduced-motion navigation alone.
function startMapPreview({go,jump,stops,reduce,signal}){
 if(document.body.dataset.start!=='end'||reduce.matches)return;
 const replay=document.createElement('button');
 replay.type='button';replay.id='mapReplay';replay.textContent='다시 보기';
 document.getElementById('placeMap').append(replay);
 function cue(){
   const events=new AbortController();
   let timer;
   function cancel(){clearTimeout(timer);events.abort()}
   function ready(){
     clearTimeout(timer);
     if(!document.hidden)timer=setTimeout(()=>{
       cancel();
       if(!reduce.matches)go('map');
     },680);
   }
   signal.addEventListener('abort',cancel,{signal:events.signal});
   const opts={signal:events.signal,passive:true};
   for(const name of ['pointerdown','touchstart','wheel','keydown','hashchange','pagehide'])addEventListener(name,cancel,opts);
   document.addEventListener('visibilitychange',ready,opts);
   ready();
 }
 replay.addEventListener('click',()=>{jump(stops.end);cue()});
 reduce.addEventListener('change',()=>{replay.hidden=reduce.matches},{signal});
 cue();
}
// Load each layout once. Keep the current scene usable while its replacement
// is loading, and only swap if the viewport still calls for that layout.
(()=>{
 if(!location.hash && new URLSearchParams(location.search).get('play')==='map')document.body.dataset.start='end';
 const compact=matchMedia('(max-width:760px), (max-aspect-ratio:11/10), (pointer:coarse) and (max-height:560px)');
 const layout=()=>compact.matches?'mobile':'desktop';
 const revision=new URL(document.currentScript.src).search;
 const id=n=>document.getElementById(n);
 const root=document.documentElement,nav=id('placeNav'),footer=id('fallback');
 const resources=new Map();
 let active,markup,routes,timer;
 function load(path,style=false){
   const node=document.createElement(style?'link':'script');
   const url='place/'+path+revision;
   if(style){node.rel='stylesheet';node.media='not all';node.href=url}
   else{node.src=url;node.async=false}
   return new Promise((ok,fail)=>{
     node.onload=()=>ok(node);
     node.onerror=()=>fail(new Error('Could not load '+path));
     document.head.append(node);
   });
 }
 function insert(name){
   const fragment=id(name).content.cloneNode(true);
   fragment.querySelector('#vellum').before(id('outro').content.cloneNode(true));
   // The shared directory owns focus and aria-expanded on this exact button.
   if(routes)fragment.querySelector('.place-routes').replaceWith(routes);
   else routes=fragment.querySelector('.place-routes');
   if(markup)for(const node of markup)node.remove();
   markup=[...fragment.childNodes];
   document.body.insertBefore(fragment,nav);
   root.classList.remove('desktop','mobile');
   root.classList.add(name);
 }
 async function mount(){
   const name=layout();
   if(active?.name===name)return;
   if(!resources.has(name)){
     resources.set(name,Promise.all([load(name+'.css',true),
       load(name==='mobile'?'district.js':'theatre.js'),load(name+'.js'),atlas])
       .catch(error=>{resources.delete(name);throw error}));
   }
   const [style]=await resources.get(name);
   if((active&&layout()!==name)||active?.name===name)return;
   const resume=active?.snapshot();
   if(active){
     const saved=id('save').getAttribute('aria-pressed')==='true';
     active.events.abort();
     active.style.media='not all';
     insert(name);
     if(saved){
       id('save').setAttribute('aria-pressed','true');
       id('save').querySelector('span').textContent='저장됨';
     }
   }
   style.media='all';
   const events=new AbortController();
   connectMapInquiry(events.signal);
   const start=name==='mobile'?mountPlaceMobile:mountPlaceDesktop;
   const snapshot=start(events.signal,resume);
   active={name,style,events,snapshot};
   footer.hidden=true;
   root.classList.remove('loading');
   if(layout()!==name)schedule();
 }
 function fallback(error){
   console.error(error);
   if(active&&!active.events.signal.aborted)return;
   id('reel')?.remove();
   footer.hidden=false;
   root.classList.remove('loading');
 }
 function schedule(){
   clearTimeout(timer);
   timer=setTimeout(()=>mount().catch(fallback),100);
 }
 // Insert the header synchronously, before the shared navigation module runs.
 root.classList.add('loading');
 insert(layout());
 routes.querySelector('.navKey').onclick=()=>nav.showModal();
 id('closeNav').onclick=()=>nav.close();
 nav.addEventListener('click',e=>{
   if(e.target===nav||e.target.closest('[data-go],a'))nav.close();
 });
 if(!window.gsap||!window.ScrollTrigger)return fallback(new Error('ScrollTrigger unavailable'));
 const atlas=load('atlas.js');
 mount().then(()=>compact.addEventListener('change',schedule)).catch(fallback);
})();
