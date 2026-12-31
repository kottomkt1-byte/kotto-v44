// The browser owns drag, momentum, interruption, zoom, and back/forward.
// Use the same scroll offset for the sticky elements and the photographic
// exposure. A second easing pass can keep moving after a finger reverses.
export function touchFilm(root,queue){
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&matchMedia('(hover:none)').matches;
 if(!touch)return null;
 let width=0,base=0,height=0,down=false;
 let settling=0,dragging=false;
 function coast(){
   dragging=down;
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
   width=w;base=h;
   root.style.setProperty('--page-height',page+'px');
   root.style.setProperty('--frame-height',height+'px');
   root.classList.add('touch-film');
   return true
 }
 function reset(){down=dragging=false;clearTimeout(settling);settling=0}
 function start(e){down=e.touches.length===1;if(!down)reset()}
 function release(){down=false;if(dragging)coast()}
 addEventListener('scroll',coast,{passive:true});
 addEventListener('touchstart',start,{passive:true});
 addEventListener('touchend',release,{passive:true});
 addEventListener('touchcancel',release,{passive:true});
 for(const event of ['pageshow','hashchange','orientationchange'])addEventListener(event,reset);
 document.addEventListener('visibilitychange',reset);
 fit(true);
 return {fit,reset,get height(){return height},get moving(){return dragging||!!settling}}
}
