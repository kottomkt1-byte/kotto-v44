import './mobile-frame.js?v=44.18';
// The browser owns drag, momentum, interruption, zoom, and back/forward.
// Use the same scroll offset for the sticky elements and the photographic
// exposure. A second easing pass can keep moving after a finger reverses.
export function touchFilm(root,queue){
 let view=window.v44Frame;
 if(!view)return null;
 root.classList.add('touch-film');
 let down=false;
 let settling=0,dragging=false;
 function coast(){
   dragging=down;
   clearTimeout(settling);
   settling=setTimeout(()=>{settling=0;queue()},155);
 }
 function fit(){
   if(view===window.v44Frame)return false;
   view=window.v44Frame;
   return true;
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
 return {fit,reset,get height(){return view.frame},
   keepEnd(lastY,end){view.keepEnd(lastY,end,down,view.frame)},
   get moving(){return dragging||!!settling}}
}
