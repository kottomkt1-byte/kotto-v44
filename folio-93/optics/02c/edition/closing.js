// V44 ⑦. The interactive index is also available with motion disabled.
export function initCatalogue(section){
 const figure=section.querySelector('#library-photo');
 const buttons=Array.from(section.querySelectorAll('[data-item]'));
 const images=Array.from(figure.querySelectorAll('img'));
 const alt=[figure.getAttribute('aria-label'), ...images.map(i=>i.alt)];
 section.querySelector('.cover-note').dataset.caption=buttons[0].textContent.trim();
 function pick(i){
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  figure.dataset.current=String(i);
  figure.setAttribute('aria-label',alt[i]);
 }
 buttons.forEach((button,i)=>{
  button.addEventListener('click',()=>pick(i));
  button.addEventListener('keydown',event=>{
   const key=event.key;
   const diff=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1})[key];
   if(!diff || event.altKey||event.ctrlKey||event.metaKey)return;
   event.preventDefault();
   const next=(i+diff+buttons.length)%buttons.length;
   buttons[next].focus({preventScroll:true});
   pick(next);
  });
 });
 // Load just before the last mirror reaches its reading position.
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting))return;
   observer.disconnect();
   section.querySelectorAll('img').forEach(img=>{img.loading='eager'});
  },{rootMargin:'3600px 0px'});
  observer.observe(section);
 }
}

// A single, measured window holds frame 144 from the salon, the cover and the
// first index item. Only its mask and the transform of the full-size master move.
export function bindArchive(section,stage,reel,cameraAtRest,portrait){
 const q=s=>section.querySelector(s);
 const sheet=q('.last-page'), group=q('.collection'), pane=q('.paper-window'), photo=q('picture');
 const note=q('.cover-note'), title=q('.reading-title'), list=q('.catalogue'), slot=q('#library-photo');
 const ending=q('.closing'), headline=q('#ah'), terms=q('.imprint'), link=q('.cta'), back=q('.start-over');
 const mast=document.querySelector('.mast'), classes=document.body.classList;
 const theme=document.querySelector('meta[name=theme-color]'),arrows=stage.querySelector('.arrows');
 const mobile=matchMedia('(max-aspect-ratio:9/10),(max-width:740px) and (max-aspect-ratio:1/1)');
 const px=x=>x.toFixed(3)+'px';
 const mix=(a,b,p)=>a+(b-a)*p;
 const cap=x=>Math.min(1,Math.max(x,0));
 const size=portrait?1080:1920, ratio=portrait?9/16:16/9;
 const clip=gsap.quickSetter(pane,'clipPath');
 const project=value=>{photo.style.transform=value};
 const state={inX:0,inY:0,turn:0};
 let raf=0,ctx,tl,geometry,trigger,mode='',inIndex,canRead,removed=false;
 const marks=[.268,.605,.844,1];
 // Keep one accessible heading. The small running title is visible only while
 // the large line below the index is off-screen.
 title.replaceChildren(...Array.from(headline.childNodes,n=>n.cloneNode(true)));

 function measure(){
  ctx?.revert();
  title.classList.remove('on-cover');
  const w=stage.clientWidth,h=stage.clientHeight,bar=mast.offsetHeight;
  const m=mobile.matches;
  const base=sheet.getBoundingClientRect().top;
  const box=el=>{
   const r=el.getBoundingClientRect();
   return {x:r.left,y:r.top-base,w:r.width,h:r.height,bottom:r.bottom-base};
  };
  // Fit the photograph to the free space between the running title and
  // the last choice. Measure against the loaded type and actual masthead.
  slot.style.removeProperty('--fit');
  const last=box(headline),tiny=box(title);
  const foot=Math.min(h*.036,30);
  if(m){
   const extra=box(list).bottom+foot-h+Math.max(0,bar+9-tiny.y);
   if(extra>0)slot.style.setProperty('--fit',px(Math.max(124,slot.offsetHeight-extra)));
  }
  const b=box(slot),menu=box(list);
  const gap=m?12:Math.max(13,16*w/1440);
  const margin=parseFloat(getComputedStyle(group).paddingLeft);
  const headroom=Math.max(bar+2,m?Math.min(w*72/390,90):w*88/1440);
  const labelHeight=note.offsetHeight;
  const titleHeight=m?tiny.h:w*56/1440*2*1.16;
  const roomForTitle=h-headroom-gap-labelHeight-titleHeight-(m?36:46);
  const normal=m?Math.min(w*428/390,.56*h):Math.min(w*560/1440,.653*h);
  const height=roomForTitle>normal*.76?Math.min(normal,roomForTitle):normal;
  const cover={x:margin,y:headroom,w:w-2*margin,h:height};
  // Keep every choice reachable on shorter phones and in landscape.
  const overflow=Math.max(0,menu.bottom+foot-h);
  const slide=m?Math.min(overflow,tiny.y-bar-9):Math.min(overflow,Math.min(tiny.y,b.y)-bar-7);
  b.y-=slide;b.bottom-=slide;
  const baseY=Math.max(b.bottom,menu.bottom-slide);
  const distance=Math.max(0,baseY+(m?.135:.16)*h-last.y);
  const offset=m?0:Math.max(0,(b.h-tiny.h)/2-12);
  const available=h- (cover.y+cover.h+gap+note.offsetHeight)-14;
  const coverTitle=available>titleHeight+(m?18:24);
  const titleY=cover.y+cover.h+gap+note.offsetHeight+Math.min(w*(m?.1:.039),(available-titleHeight)*(m?1:.64))-tiny.y+slide;
  geometry={w,h,bar,cover,b,slide,m,distance,offset,coverTitle,titleY};
  note.style.top=px(cover.y+cover.h+gap);
  compose();
 }
 function compose(){
  const {m,distance,offset,slide,coverTitle,titleY}=geometry;
  ctx=gsap.context(()=>{
   tl=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}});
   const show=(el,start,duration,y=12)=>tl.fromTo(el,{opacity:0,y},{opacity:1,y:0,duration,ease:'power2.out'},start);
   tl.addLabel('question',0).addLabel('window',8).addLabel('cover',23)
     .addLabel('fold',29).addLabel('index',53).addLabel('reading',63)
     .addLabel('conclusion',78).addLabel('contact',94)
     .fromTo(arrows,{opacity:1},{opacity:0,duration:3},0)
     .fromTo(stage,{'--question':1},{'--question':0,duration:5},0)
     .fromTo(stage,{opacity:1},{opacity:0,duration:4.5},3.5)
     .fromTo(state,{inX:0},{inX:1,duration:13},8)
     .fromTo(state,{inY:0},{inY:1,duration:13},10)
     .fromTo(state,{turn:0},{turn:1,duration:15},'fold');
   show(note,21,3.5,6);
   tl.to(note,{opacity:0,y:-6,duration:2.5},28);
   if(coverTitle){
    tl.fromTo(title,{opacity:0,y:titleY+14},{opacity:1,y:titleY,duration:4,ease:'power2.out'},22);
    // Keep the whole Korean line legible as the photo crosses its baseline.
    tl.to(title,{y:titleY-14,opacity:0,duration:3.5},28.5)
      .set(title,{y:offset},35)
      .to(title,{opacity:1,duration:m?4:5,ease:'power1.out'},m?41.8:40.7);
   }else{
    tl.fromTo(title,{opacity:0,y:m?10:offset},{opacity:1,y:offset,duration:5,ease:'power1.out'},m?42:40);
   }
   tl.to(title,{y:0,duration:7},45)
     .fromTo(list,{opacity:0},{opacity:1,duration:4},47)
     .fromTo(list.querySelector('h3'),{opacity:0,y:8},{opacity:1,y:0,duration:4},47)
     .fromTo(list.querySelectorAll('button'),{opacity:0,y:10},{opacity:1,y:0,stagger:1.05,duration:4.3,ease:'power2.out'},48)
     .fromTo(slot,{opacity:0},{opacity:1,duration:3},45);
   // The index and its selected image move as one printed page. The last
   // statement enters at reading speed after the running title has gone.
   tl.to(title,{opacity:0,duration:m?3:5,ease:'sine.inOut'},m?65.5:67)
     .fromTo(group,{y:0},{y:-distance,duration:34,ease:'power1.inOut'},65)
     .fromTo(ending,{y:distance},{y:0,duration:34,ease:'power1.inOut'},65)
     .fromTo(headline,{opacity:0,y:23},{opacity:1,y:0,duration:7,ease:'power1.out'},77.5)
     .fromTo(terms,{opacity:0,y:16},{opacity:1,y:0,duration:8,ease:'power2.out'},86)
     .fromTo(link,{'--line-progress':0,opacity:0},{'--line-progress':1,opacity:1,duration:7},92)
     .to({},{duration:1},99);
   gsap.set(q('.library'),{top:-slide});
  });
 }
 function header(next){
  if(next===mode)return;
  mode=next;
  classes.toggle('on-archive',!!next);
  classes.toggle('open-plate',next==='glass'||next==='edge');
  classes.toggle('crossing-edge',next==='edge');
  classes.toggle('white-edge',next==='light');
  if(next)theme.content=next==='glass'?'#180e09':'#f3efe7';
 }
 function render(t){
  if(!tl)return;
  tl.time(t,true);
  const {w,h,bar,cover:a,b}=geometry;
  const coverText=!geometry.m && geometry.coverTitle && t<34;
  if(title.classList.contains('on-cover')!==coverText)title.classList.toggle('on-cover',coverText);
  const visible=t>=8;
  if(stage.hasAttribute('data-printed')!==visible)stage.toggleAttribute('data-printed',visible);
  if(stage.inert!==(t>3))stage.inert=t>3;
  const interactive=t>=48 && t<89;
  if(inIndex!==interactive){group.inert=!interactive;inIndex=interactive}
  const close=t>=92;
  if(canRead!==close){ending.inert=back.inert=!close;canRead=close}
  if(!t){header('');return}
  const from=cameraAtRest(),ax=state.inX,ay=state.inY,k=state.turn;
  const x=mix(a.x*ax,b.x,k),y=mix(a.y*ay,b.y,k);
  const dw=mix(mix(w,a.w,ax),b.w,k),dh=mix(mix(h,a.h,ay),b.h,k);
  const z=(ax+ay)/2;
  const begin=from.scale*size;
  const fit=r=>Math.max(r.w,r.h*ratio*(portrait?1.02:1));
  const aw=fit(a),bw=fit(b);
  const iw=Math.max(dw,portrait?0:dh*ratio,mix(mix(begin,aw,z),bw,k));
  // The central bar lies at 668/1080 in Mobile144 and 1237/1920 in PC144.
  const anchor=portrait?668/1080:1237.25/1920;
  const cx=portrait?a.w*.5-aw*anchor:(a.w-aw)*.5;
  const bx=b.w*.5-bw*anchor;
  const px0=mix(mix(from.x,cx,z),bx,k);
  const ix=portrait?px0:Math.min(0,Math.max(dw-iw,px0));
  const iy=portrait?mix(from.y,-iw*24/size,z):Math.min(0,Math.max(dh-iw/ratio,mix(from.y,0,z)));
  const mask='inset('+[y,Math.max(0,w-x-dw),Math.max(0,h-y-dh),x].map(px).join(' ')+')';
  if(geometry.mask!==mask){
   geometry.mask=mask;
   clip(mask);
   project('translate3d('+px(x+ix)+','+px(y+iy)+',0) scale('+(iw/size).toFixed(8)+')');
   pane.style.setProperty('--shade',1-cap(y/bar));
   if(portrait){
    photo.style.setProperty('--mask-width',(115-15*cap(z*1.4))+'%');
    photo.style.setProperty('--floor',1-cap(((iy+iw/ratio)/dh-1)/.26));
   }
  }
  header(t>=23?'paper':y>=bar*.86?'light':ax>.025?'edge':'glass');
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
 [sheet,slot,headline,list].forEach(el=>observer.observe(el));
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
   trigger.kill();ctx.revert();header('');
   stage.removeAttribute('data-printed');stage.inert=group.inert=ending.inert=back.inert=false;
   for(const el of [pane,photo,note])el.removeAttribute('style');
   slot.style.removeProperty('--fit');
   title.replaceChildren();title.classList.remove('on-cover');
  }
 };
}
