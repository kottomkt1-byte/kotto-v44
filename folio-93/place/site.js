'use strict';
// The reel starts at the top of the document. A single trigger refresh can
// still use ScrollTrigger's previous viewport height for "bottom bottom".
function placeScrollEnd(){
 return document.getElementById('reel').offsetHeight-document.documentElement.clientHeight;
}

// Each pair is [scene time, distance in viewport heights]. Reading and seeking
// use opposite directions of the same curve, including after a resize.
function createPlaceScroll(clock,onUpdate,points,labels){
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
 const stops=['top','desk','day','night','news','town','naver','kakao','google','shop','lens','end','map'];
 function restorePosition(controller){
   addEventListener('pagehide',()=>{
     if(!(controller.end>0))return;
     const scene=interpolate(Math.max(0,Math.min(1,scrollY/controller.end))*distance,1);
     const i=stops.findIndex((key,n)=>n>0&&scene<=labels[key]);
     if(i<1)return;
     const from=stops[i-1],to=stops[i];
     const fraction=(scene-labels[from])/(labels[to]-labels[from]);
     try{history.replaceState({...history.state,placePosition:{from,to,fraction}},'')}catch{}
   },{capture:true});
   if(performance.getEntriesByType('navigation')[0]?.type!=='back_forward')return;
   const saved=history.state?.placePosition;
   if(!saved||!stops.includes(saved.from)||!stops.includes(saved.to)||
      !Number.isFinite(saved.fraction)||saved.fraction<0||saved.fraction>1)return;
   return labels[saved.from]+(labels[saved.to]-labels[saved.from])*saved.fraction;
 }
 return {timeline,progressFor:scene=>position(scene)/distance,restorePosition};
}

// Both templates show the same clock as the listing and the next scene.
function setPlaceTime(minutes){
 const label=document.getElementById('timeLabel');
 if(label.dateTime==='22:'+minutes)return;
 label.textContent=label.dateTime='22:'+minutes;
 label.setAttribute('aria-label','밤 10시 '+minutes+'분');
}

// Only the outgoing map has an element shared with the inquiry page.
function connectMapInquiry(){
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
 });
}

function returnPhoto(photos){
 if(location.hash!=='#map')return -1;
 return photos.findIndex(p=>p.key===history.state?.placePhoto);
}

// The review link plays the regular transition from the heading to the map.
// Leave ordinary visits, manual deep links and reduced-motion navigation alone.
function startMapPreview({go,jump,stops,reduce}){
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
   const opts={signal:events.signal,passive:true};
   for(const name of ['pointerdown','touchstart','wheel','keydown','hashchange','pagehide'])addEventListener(name,cancel,opts);
   document.addEventListener('visibilitychange',ready,opts);
   ready();
 }
 replay.addEventListener('click',()=>{jump(stops.end);cue()});
 reduce.addEventListener('change',()=>{replay.hidden=reduce.matches});
 cue();
}
// The other layout stays in a template and never registers scroll handlers.
(()=>{
 if(!location.hash && new URLSearchParams(location.search).get('play')==='map')document.body.dataset.start='end';
 const touch=matchMedia('(max-width:760px), (max-aspect-ratio:11/10), (pointer:coarse) and (max-height:560px)').matches;
 const name=touch?'mobile':'desktop';
 // The templates, styles and animation share the same release.
 const revision=new URL(document.currentScript.src).search;
 const load=(path,style=false)=>new Promise((ok,fail)=>{
   const node=document.createElement(style?'link':'script');
   const url='place/'+path+revision;
   if(style){node.rel='stylesheet';node.href=url}
   else{node.src=url;node.async=false}
   node.onload=ok;node.onerror=()=>fail(new Error('Could not load '+path));document.head.append(node);
 });
 const id=n=>document.getElementById(n);
 const nav=id('placeNav');
 const footer=id('fallback');
 function fallback(e){
   console.error(e);
   id('reel')?.remove();
   footer.hidden=false;
   document.documentElement.classList.remove('loading');
 }
 async function mount(){
   if(!window.gsap||!window.ScrollTrigger)throw Error('ScrollTrigger unavailable');
   document.documentElement.classList.add('loading',name);
   const css=load(name+'.css',true);
   const model=load(touch?'district.js':'theatre.js');
   const main=id(name).content;
   main.querySelector('#vellum').before(id('outro').content);
   id('outro').remove();
   document.body.insertBefore(main,nav);
   id('desktop').remove();id('mobile').remove();
   connectMapInquiry();
   document.querySelector('.navKey').onclick=()=>nav.showModal();
   id('closeNav').onclick=()=>nav.close();
   nav.addEventListener('click',e=>{
     if(e.target===nav||e.target.closest('[data-go],a'))nav.close();
   });
   await Promise.all([css,model,load('atlas.js')]);
   await load(name+'.js');
   footer.hidden=true;
   document.documentElement.classList.remove('loading');
 }
 mount().catch(fallback);
})();
