// The printed list and the moving version share their buttons and image sources.
export function initCatalogue(section){
 const figure=section.querySelector('#library-photo');
 const buttons=Array.from(section.querySelectorAll('[data-item]'));
 const images=Array.from(figure.querySelectorAll('.paper-window > img'));
 const descriptions=[figure.getAttribute('aria-label'),...images.map(i=>i.alt)];
 function select(i){
  if(figure.dataset.current===String(i))return;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  figure.dataset.current=String(i);
  figure.setAttribute('aria-label',descriptions[i]);
  figure.dispatchEvent(new CustomEvent('photochange',{detail:i}));
 }
 buttons.forEach((button,i)=>{
  button.addEventListener('click',()=>select(i));
  button.addEventListener('keydown',event=>{
   const step=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1})[event.key];
   if(!step || event.altKey||event.ctrlKey||event.metaKey)return;
   event.preventDefault();
   const next=(i+step+buttons.length)%buttons.length;
   buttons[next].focus({preventScroll:true});
   select(next);
  });
 });
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting))return;
   observer.disconnect();
   section.querySelectorAll('img').forEach(img=>{img.loading='eager'});
  },{rootMargin:'4000px 0px'});
  observer.observe(section);
 }
}

const mix=(a,b,t)=>a+(b-a)*t;
const px=x=>x.toFixed(3)+'px';
const ease=(a,b,t)=>{
 const k=Math.min(1,Math.max(0,(t-a)/(b-a)));
 return k*k*(3-2*k);
};
const morph=(a,b,k)=>({x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),w:mix(a.w,b.w,k),h:mix(a.h,b.h,k)});
const translate=(x,y,z)=>'translate3d('+px(x)+','+px(y)+',0) scale('+z.toFixed(7)+')';

// The room at the end of ⑥, the two rows of type, the first entry and
// the counter of ㅁ use the same 144th frame. A single clip tracks its edges.
export function bindArchive(section,stage,reel,cameraAtRest,portrait){
 const q=s=>section.querySelector(s);
 const sheet=q('.last-page'),movie=q('.collection'),pane=q('.paper-window'),slot=q('#library-photo');
 const catalogue=q('.catalogue'),mask=q('.exposure'),intro=q('.overture');
 const rows=Array.from(mask.querySelectorAll('text'));
 const closing=q('.closing'),headline=q('.lead-in'),word=q('.lettering'),terms=q('.imprint'),back=q('.start-over'),cta=q('.cta');
 // Use the original vector paths at viewport resolution. The viewBox
 // moves through ㅁ without ever allocating a screen-sized bitmap at 50x.
 const zoomWord=word.cloneNode(true);
 zoomWord.setAttribute('class','type-pullback');
 zoomWord.setAttribute('preserveAspectRatio','none');
 zoomWord.style.visibility='hidden';
 movie.append(zoomWord);
 const mast=document.querySelector('.mast'),body=document.body.classList;
 const theme=document.querySelector('meta[name=theme-color]'),arrows=stage.querySelector('.arrows');
 const mobile=matchMedia('(max-aspect-ratio:9/10),(max-width:740px) and (max-aspect-ratio:1/1)');
 const parts=Array.from(headline.children,s=>s.textContent.trim());
 intro.replaceChildren(...parts.slice(0,2).map(t=>{
  const span=document.createElement('span');span.textContent=t;return span;
 }));
 parts[2].split(' ').forEach((s,i)=>rows[i].textContent=s);
 const size=portrait?[1080,1920]:[1920,1080];
 const strips=[size,[1847,1038],[1672,941],[1920,1080]].map(([w,h],i)=>{
  const el=pane.children[i];
  el.style.width=w+'px';el.style.height=h+'px';
  return {el,w,h};
 });
 const active=()=>strips.map((_,i)=>+(i===Number(slot.dataset.current)));
 const weights=active();
 let raf=0,metrics,trigger,tl,ctx,mode='',removed=false,now=0;
 const marks=[.211,.594,.874,1];
 // Keep the image inside its column for the entire time the list is
 // visible. A paused scroll must never crop the start of a word.
 const dock=51, release=69.8;
 // The bounding boxes of Korean ink differ from Latin cap heights. Use
 // actual loaded glyphs for both lines and keep positioning independent of DPR.
 function setType({w,h,bar,m,margin}){
  const pen=document.createElement('canvas').getContext('2d');
  pen.font='980 100px WebsiteWanted, KottoGrotesk, Optic, sans-serif';
  // Arrange by the painted edges of each syllable, including the
  // sidebearings in 자산 and the two long horizontal strokes of 으로.
  const ink=parts[2].split(' ').map(line=>Array.from(line,t=>pen.measureText(t)));
  const widths=[],heights=[],accents=[];
  ink.forEach((line,i)=>{
   let x=0,dy=Math.max(...line.map(c=>c.actualBoundingBoxAscent));
   const gap=i?[3.1,2.7,3.7,0]:[3.7,3.5,0];
   heights[i]=dy+Math.max(...line.map(c=>c.actualBoundingBoxDescent));
   accents[i]=dy;
   const pos=line.map((c,j)=>{
    const start=x+c.actualBoundingBoxLeft;
    x+=c.actualBoundingBoxLeft+c.actualBoundingBoxRight+gap[j];
    return start;
   });
   rows[i].setAttribute('x',pos.join(' '));
   widths[i]=x;
  });
  const top=bar+(m?.035:.024)*h,area=w-2*margin;
  const room=h-top-h*(m?.112:.058);
  const above=m?intro.offsetHeight+Math.min(w*.062,32):0;
  const r=m?widths[1]/widths[0]:1;
  const lineGap=m?5.4:4.15;
  const lines=heights[0]*r+lineGap+heights[1];
  const size=Math.min(area/widths[1],(room-above)/lines);
  const x=(w-size*widths[1])/2;
  const y=top+(room-size*lines-above)*.49+above;
  rows.forEach((el,i)=>{
   const z=i?size:r*size;
   const dx=w-x-widths[i]*z;
   const dy=y+(i?(heights[0]*r+lineGap)*size:0)+accents[i]*z;
   el.setAttribute('transform','translate('+dx+' '+dy+') scale('+z+')');
  });
  const scale=m?1:Math.min(1,(widths[1]-widths[0]-6)*size/intro.offsetWidth);
  intro.style.transformOrigin='top left';
  intro.style.transform='scale('+scale+')';
  intro.style.left=px(x);
  intro.style.top=px(m?y-above:y+(heights[0]*size-intro.offsetHeight*scale)*.5);
 }
 function measure(){
  ctx?.revert();
  const w=stage.clientWidth,h=stage.clientHeight,bar=mast.offsetHeight,m=mobile.matches;
  const base=sheet.getBoundingClientRect().top;
  const box=el=>{
   const r=el.getBoundingClientRect();
   return {x:r.left,y:r.top-base,w:r.width,h:r.height};
  };
  slot.style.removeProperty('--fit');
  if(m){
   const list=box(catalogue),img=box(slot);
   const excess=list.y+list.h+Math.min(h*.038,42)-h;
   if(excess>0)slot.style.setProperty('--fit',px(Math.max(94,img.h-excess)));
  }
  // On a short landscape screen the toolbar and the financing copy can
  // leave less room than the lettering's regular aspect ratio requires.
  const lockup=word.parentElement;
  lockup.style.removeProperty('max-width');
  const over=box(closing).h-h;
  if(over>0 && !m){
   const natural=box(word);
   lockup.style.maxWidth=px(Math.max(natural.w*.43,natural.w-(over+4)*1710/432));
  }
  const b=box(slot),a=box(word);
  // ViewBox of the custom lettering is 1710 × 432. These are the exact
  // four edges of the negative space in the final consonant of 남.
  const scale=a.w/1710;
  const hole={x:a.x+82*scale,y:a.y+299*scale,w:170*scale,h:75*scale};
  const full={x:0,y:0,w,h};
  const margin=b.x;
  metrics={w,h,m,bar,margin,b,hole,full,scale};
  setType(metrics);
  ctx=gsap.context(()=>{
   tl=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}});
   tl.addLabel('question',0).addLabel('phototype',17).addLabel('catalogue',53)
     .addLabel('return',68).addLabel('counter',81).addLabel('contact',95)
     .fromTo(arrows,{opacity:1},{opacity:0,duration:3},0)
     .fromTo(stage,{'--question':1},{'--question':0,duration:5},0)
     .fromTo(stage,{opacity:1},{opacity:0,duration:4.5},3.5)
     .fromTo(mask,{opacity:0},{opacity:1,duration:8.7},8.1)
     .fromTo(intro,{opacity:0},{opacity:1,duration:3.6},15.9)
     .to(intro,{opacity:0,duration:3},39)
     .to(mask,{opacity:0,duration:5.4},40.6)
     .fromTo(catalogue,{opacity:0,y:12},{opacity:1,y:0,duration:3.2,ease:'power1.out'},dock)
     .fromTo(catalogue.querySelectorAll('button'),{opacity:0,y:7},
       {opacity:1,y:0,duration:3.2,stagger:.39,ease:'power2.out'},dock+.1)
     .to(catalogue,{opacity:0,y:-9,duration:3.2},release-3.2)
     .fromTo(headline,{y:9,opacity:0},{y:0,opacity:1,duration:3.7,ease:'power1.out'},91.4)
     .fromTo(terms,{opacity:0,y:15},{opacity:1,y:0,duration:5.3,ease:'power2.out'},92)
     .fromTo(cta,{'--underline':0},{'--underline':1,duration:5},94)
     .to({},{duration:1},99);
  });
 }


 function paint(t){
  if(!metrics||removed)return;
  const {w,h,m,b,hole,full,scale}=metrics;
  const open=ease(43.6,dock,t),returning=ease(release,77.8,t),shut=ease(78.6,92.5,t);
  const fit=open*(1-returning);
  let crop=morph(full,b,fit),edge=crop;

  const pulling=shut>0 && shut<1;
  zoomWord.style.visibility=pulling?'visible':'hidden';
  word.style.visibility=shut===1?'visible':'hidden';
  if(shut>0){
   // Start inside the counter with the camera facing the window. Pull
   // back exponentially so its frame and the outline never cross.
   const magnification=Math.pow(Math.max(w/hole.w,h/hole.h),1-shut);
   const unit=scale*magnification;
   const dx=mix(w*.5,hole.x+hole.w*.5,shut)-85*unit;
   const dy=mix(h*.5,hole.y+hole.h*.5,shut)-37.5*unit;
   edge={x:dx,y:dy,w:170*unit,h:75*unit};

   const x=Math.max(0,dx),y=Math.max(0,dy);
   crop={x,y,w:Math.min(dx+edge.w,w)-x,h:Math.min(dy+edge.h,h)-y};
   if(pulling)zoomWord.setAttribute('viewBox',[82-dx/unit,299-dy/unit,w/unit,h/unit].join(' '));
  }
  // Bleed by half a pixel beneath the actual quadratic corner of ㅁ.
  const bleed=shut*.5;
  const clip='inset('+[edge.y,w-edge.x-edge.w,h-edge.y-edge.h,edge.x].map(x=>px(x-bleed)).join(' ')+')';
  if(clip!==metrics.clip){pane.style.clipPath=clip;metrics.clip=clip}
  const letters=ease(8,17,t)*(1-ease(40,46,t));
  pane.style.setProperty('--wash',letters*(.169+.188*ease(23,27,t)*(1-ease(33,37,t))));
  pane.style.setProperty('--veil',1-ease(8,17,t));
  pane.style.setProperty('--canopy',Math.max(ease(39,45,t)*(1-ease(45,51,t)),ease(70,75,t)*(1-ease(79,82,t))));
  // The scroll proof is separate from the reader's selection. It never
  // presses a button. Reversing through the list restores the same image.
  const reel=[ease(23,26.5,t)*(1-ease(28,31.6,t)),ease(28,31.6,t)*(1-ease(33,36.6,t)),ease(33,36.6,t)*(1-ease(39,43.5,t))];
  const pick=ease(44,49,t)*(1-ease(69,74,t));
  const op=[1,...reel.map((v,i)=>v+weights[i+1]*pick)];
  // Over-composite the two plates without a dip in brightness.
  let rest=1;
  for(let i=3;i>0;i--){
   const val=op[i];op[i]=rest>.00001?Math.min(1,val/rest):0;rest-=val;
  }
  const from=cameraAtRest();
  const close=ease(7.5,19,t);
  const focus=m?[[.53,.08],[.80,.52],[.53,.32],[.66,.58]]:[[.71,.3],[.89,.5],[.53,.39],[.72,.5]];
  for(let i=0;i<strips.length;i++){
   const {el,w:sw,h:sh}=strips[i];
   if(i)el.style.opacity=op[i].toFixed(5);
   if(i&&!op[i])continue;
   let s=Math.max(crop.w/sw,crop.h/sh);
   let x=crop.x+(crop.w-sw*s)*focus[i][0],y=crop.y+(crop.h-sh*s)*focus[i][1];
   if(i>0 && letters>0){
    const drift=ease([0,23,28,33][i],[0,31.6,36.6,43.5][i],t);
    const zoom=m?[1,1.04,1.12,1.02][i]:[1,1.24,1.31,1.07][i];
    s*=mix(1,zoom+drift*.04,letters);
    const fx=m?[0,.765,.50,.61][i]:[0,.915,.401,.72][i];
    const fy=m?[0,.55,.035,.45][i]:[0,.56,.23,.62][i];
    x=crop.x+(crop.w-sw*s)*mix(focus[i][0],fx+(drift-.5)*.087,letters);
    y=crop.y+(crop.h-sh*s)*mix(focus[i][1],fy,letters);
   }
   if(i===0){
    // Centre the window mullion, including the final thumbnail, using
    // the same camera coordinates as the six-mirror room.
    const anchor=portrait?668/1080:1237.25/1920;
    const zoom=1+letters*(portrait?.035:.10)+shut*(portrait?.331:.45)+fit*(portrait?.331:0);
    s*=zoom;
    const left=Math.min(0,Math.max(crop.w-sw*s,crop.w*.5-sw*s*anchor));
    const top=Math.min(0,Math.max(crop.h-sh*s,crop.h*.5-sh*s*(portrait?.22-.087*fit-.109*shut:.32-.065*shut)));
    x=mix(from.x,crop.x+left,close);
    y=mix(from.y,crop.y+top,close);
    s=mix(from.scale,s,close);
    if(portrait)el.style.setProperty('--floor',(1-ease(7.5,18,t)));
   }
   const trans=translate(x,y,s);
   if(strips[i].trans!==trans){strips[i].trans=trans;el.style.transform=trans}
  }
 }
 function choose(e){
  const i=e.detail;
  const prev=weights.slice(),value={p:0};
  selection?.kill();
  selection=gsap.to(value,{p:1,duration:.32,ease:'sine.inOut',onUpdate:()=>{
   weights.forEach((_,j)=>{weights[j]=mix(prev[j],+(i===j),value.p)});
   paint(now);
  }});
 }
 let selection;
 slot.addEventListener('photochange',choose);
 function header(next){
  if(next===mode)return;
  mode=next;
  body.toggle('on-archive',!!next);
  body.toggle('crossing',next==='cross');
  body.toggle('on-white',next==='white');
  if(next)theme.content=next==='white'?'#f9fafa':'#0a0b0d';
 }
 function render(t){
  now=t;
  tl.time(t,true);
  const printed=t>=8;
  if(stage.hasAttribute('data-printed')!==printed)stage.toggleAttribute('data-printed',printed);
  if(stage.inert!==(t>3))stage.inert=t>3;
  const off=t<dock+1.6||t>release-.45;
  if(movie.inert!==off)movie.inert=off;
  if(closing.inert!==(t<92))closing.inert=back.inert=t<92;
  paint(t);
  if(t<=0)header('');
  else if(t<45 || t>75&&t<80)header('dark');
  else if(t<51 || t>69&&t<91)header('cross');
  else header('white');
 }
 function sync(){
  raf=0;
  if(removed)return;
  measure();
  render((trigger?.progress||0)*100);
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(sync)}
 measure();
 trigger=ScrollTrigger.create({
   id:'02c-archive',trigger:section,start:'top top',end:()=>'+='+(section.offsetHeight-sheet.offsetHeight),
   onUpdate:s=>render(s.progress*100),onRefresh:s=>{measure();render(s.progress*100)}
 });
 const observer=new ResizeObserver(schedule);
 [sheet,slot,word,catalogue].forEach(el=>observer.observe(el));
 document.fonts.ready.then(()=>{if(!removed)schedule()});
 const at=p=>trigger.start+(trigger.end-trigger.start)*p;
 function key(event){
  if(event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey||document.fullscreenElement||
    document.querySelector('dialog[open]')||scrollY<trigger.start-1||event.target.closest('input,textarea,select,[contenteditable]'))return;
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
  const mirror=ScrollTrigger.getById('02c-channels');
  const prev=mirror.start+(mirror.end-mirror.start)*.96;
  const stops=[prev,...marks.map(at),ScrollTrigger.maxScroll(window)];
  const next=event.key==='ArrowLeft'?stops.reverse().find(y=>y<scrollY-3):stops.find(y=>y>scrollY+3);
  if(next!==undefined){event.preventDefault();scrollTo({top:next,behavior:'smooth'})}
 }
 document.addEventListener('keydown',key);
 render(trigger.progress*100);
 return {
  enter(){scrollTo({top:at(marks[0]),behavior:'smooth'})},
  refresh:schedule,
  destroy(){
   removed=true;cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener('keydown',key);
   slot.removeEventListener('photochange',choose);
   selection?.kill();trigger.kill();ctx.revert();header('');
   stage.removeAttribute('data-printed');stage.inert=movie.inert=closing.inert=back.inert=false;
   for(const el of [pane,intro,...strips.map(s=>s.el)])el.removeAttribute('style');
   slot.style.removeProperty('--fit');
   word.parentElement.style.removeProperty('max-width');
   word.style.removeProperty('visibility');zoomWord.remove();
  }
 };
}
