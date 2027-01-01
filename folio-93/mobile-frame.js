// Touch scenes have two heights. The short one determines the scroll distance
// and typography. The large one covers the screen when browser controls hide.
(()=>{
 const touch=matchMedia('(pointer:coarse)').matches||
   navigator.maxTouchPoints>0&&matchMedia('(hover:none)').matches;
 if(!touch)return;
 const root=document.documentElement,queries=[];
 // Only the scene sheets opt in. Leave dialogs, browser controls and the
 // native viewport at the end of a scroll track free to follow the keyboard.
 function bind(rules){
  for(const rule of rules){
   if(rule.type===CSSRule.MEDIA_RULE){
    const text=rule.media.mediaText;
    if(/(?:max|min)-height:/.test(text))queries.push([rule.media,text]);
    bind(rule.cssRules);
   }else if(rule.type===CSSRule.STYLE_RULE){
    if(/dialog|#navigation|#report|#form/.test(rule.selectorText))continue;
    const css=rule.style.cssText;
    if(!css.includes('svh'))continue;
    const stable=css.replace(/(-?(?:\d+\.?\d*|\.\d+))svh\b/g,
      (_,n)=>'calc('+n+' * var(--page-unit, 1svh))');
    if(css!==stable)rule.style.cssText=stable;
   }
  }
 }
 for(const link of document.querySelectorAll('link[data-frame]')){
  if(!link.sheet)continue;
  try{bind(link.sheet.cssRules)}catch{/* Keep native units if CSSOM access is restricted. */}
 }
 let view;
 // WebKit can clamp to the previous document height before laying out a
 // taller viewport. Either scroll or resize can arrive first. Consume each
 // height change once, before the scene samples the new scroll offset.
 function endGuard(visible){
  return (lastY,end,busy,reserved=0)=>{
   const next=innerHeight,growth=next-Math.max(visible,reserved);
   visible=next;
   if(!busy&&growth>0&&lastY===end&&Math.abs(scrollY+growth-end)<.5&&
      Math.abs((window.visualViewport?.scale??1)-1)<.02){
    scrollTo({top:end,behavior:'instant'});
   }
  };
 }
 function fit(){
  const width=innerWidth,h=innerHeight;
  if(!width||!h)return;
  if(view&&width===view.width&&Math.abs(h-view.initial)<Math.min(215,Math.max(165,view.initial*.32)))return;
  if(view&&window.visualViewport&&Math.abs(visualViewport.scale-1)>.02)return;
  const probe=document.createElement('div');
  probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;inset:0 auto auto 0;width:0;height:100svh';
  document.body.append(probe);
  const page=probe.offsetHeight||h;
  probe.style.height='100lvh';
  const frame=Math.max(page,probe.offsetHeight||h);
  probe.remove();
  if(view&&width===view.width&&view.page===page&&view.frame===frame)return;
  root.style.setProperty('--page-height',page+'px');
  root.style.setProperty('--page-unit',page/100+'px');
  root.style.setProperty('--frame-height',frame+'px');
  // Resolve only height breakpoints against the same page as the type.
  // Width, orientation and motion preferences remain native media queries.
  for(const [media,text] of queries){
   const stable=text.replace(/\((max|min)-height:\s*([\d.]+)px\)/g,(_,kind,n)=>
    (kind==='max'?page<=+n:page>=+n)?'(min-width: 0px)':'(max-width: 0px)');
   if(media.mediaText!==stable)media.mediaText=stable;
  }
  window.v44Frame=view={width,initial:h,page,frame,keepEnd:endGuard(h)};
 }
 fit();
 window.addEventListener('resize',fit,{capture:true,passive:true});
})();
