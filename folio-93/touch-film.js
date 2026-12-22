// The browser owns drag, momentum, interruption, zoom, and back/forward.
// A time-based follower applies only to the photographic exposure. Never
// write scrollTop in the animation loop or delay the native document.
export function touchFilm(root,queue){
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&matchMedia('(hover:none)').matches;
 if(!touch)return null;
 let width=0,base=0,height=0,down=false,previous=null,last=0,frame=0;
 let settling=0;
 function coast(){
   clearTimeout(settling);
   settling=setTimeout(()=>{settling=0;queue()},155);
 }
 function fit(force=false){
   const w=innerWidth,h=innerHeight;
   if(!force&&width===w&&Math.abs(h-base)<Math.min(215,base*.32))return false;
   if(window.visualViewport&&Math.abs(visualViewport.scale-1)>.02)return false;
   // svh keeps the length of the scroll track stable. lvh covers the exposed
   // area when the URL bar collapses. Measure once per real layout change.
   const gauge=document.createElement('div');
   gauge.style.cssText='position:fixed;opacity:0;pointer-events:none;width:1px;height:100svh;top:0';
   document.body.append(gauge);
   const page=gauge.offsetHeight||h;
   gauge.style.height='100lvh';
   height=Math.max(page,gauge.offsetHeight||h);
   gauge.remove();
   width=w;base=h;previous=null;
   root.style.setProperty('--page-height',page+'px');
   root.style.setProperty('--frame-height',height+'px');
   root.style.setProperty('--lens-pages',w<=page?'8.90':'9.25');
   root.classList.add('touch-film');
   return true
 }
 function reset(){previous=null;down=false;last=0}
 function sample(y,now,active){
   const dt=last?Math.min(54,Math.max(1,now-last)):16.67;
   last=now;
   if(!active||previous===null||Math.abs(y-previous)>height*.54){
     frame=y
   }else{
     // On reversal drop all lag from the preceding stroke. The new
     // exposure is always between the preceding one and the finger.
     const delta=y-previous;
     if(delta*(previous-frame)<0)frame=y;
     const tau=down?22:52;
     frame+=(y-frame)*(-Math.expm1(-dt/tau));
     if(Math.abs(frame-y)<.32)frame=y;
     else queue()
   }
   previous=y;
   return frame
 }
 function start(e){down=e.touches.length===1;if(!down)reset()}
 function release(){down=false;coast()}
 addEventListener('scroll',coast,{passive:true});
 addEventListener('touchstart',start,{passive:true});
 addEventListener('touchend',release,{passive:true});
 addEventListener('touchcancel',release,{passive:true});
 for(const event of ['pageshow','hashchange','orientationchange'])addEventListener(event,reset);
 document.addEventListener('visibilitychange',reset);
 fit(true);
 return {fit,sample,reset,get height(){return height},get moving(){return down||!!settling}}
}
