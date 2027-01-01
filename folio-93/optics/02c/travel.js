// Only the distance between stops is fixed. The sticky frames, film masks,
// controls and dialog keep adapting to the currently visible viewport.
(()=>{
 const root=document.documentElement;
 if(!matchMedia('(pointer:coarse)').matches&&!navigator.maxTouchPoints)return;
 const probe=document.createElement('div');
 probe.style.cssText='position:fixed;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
 document.body.append(probe);
 let width=0,height=0,refresh=0;
 function measure(){
  const w=innerWidth,h=innerHeight;
  if(window.visualViewport&&Math.abs(visualViewport.scale-1)>.02)return;
  if(width===w&&(w<h)===(width<height)&&Math.abs(h-height)<Math.min(200,height*.3))return;
  const initial=!width;
  width=w;height=h;
  const unit=(probe.getBoundingClientRect().height||h)/100;
  root.style.setProperty('--travel-unit',unit+'px');
  root.style.setProperty('--travel-screen',height+'px');
  root.classList.add('fixed-travel');
  if(initial)return;
  cancelAnimationFrame(refresh);
  refresh=requestAnimationFrame(()=>{
   const writing=window.ScrollTrigger?.getById('02c-writing');
   const channels=window.ScrollTrigger?.getById('02c-channels');
   const top=id=>document.getElementById(id).getBoundingClientRect().top+scrollY;
   if((writing&&Math.abs(top('writing')-writing.start)>1)||
      (channels&&(Math.abs(top('channels')-channels.start)>1||Math.abs(top('archive')-channels.end)>1))){
    ScrollTrigger.refresh();
   }
  });
 }
 measure();
 addEventListener('resize',measure,{capture:true,passive:true});
 addEventListener('pageshow',measure);
})();
