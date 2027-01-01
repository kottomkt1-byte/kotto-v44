(() => {
 'use strict';
 const root=document.documentElement,body=document.body;
 if(!window.gsap||!window.ScrollTrigger||!root.classList.contains('visit-ready'))return;
 const find=q=>document.querySelector(q),get=q=>find('.search-'+q);
 const section=find('#search'),stage=get('stage'),plate=get('plate'),negative=get('negative');
 const focus=get('focus'),glass=get('glass'),iris=get('iris'),picture=iris.querySelector('picture');
 const heading=get('heading'),terms=get('terms'),tools=get('tools');
 const pen=get('pen');
 const [back,next]=tools.querySelectorAll('button');
 const rows=[...terms.querySelectorAll('dl>div')],labels=rows.map(r=>r.querySelector('dt').textContent);
 const reel=find('.visit-reel'),visit=find('.visit-stage'),intro=find('#search-intro');
 const tall=matchMedia('(max-aspect-ratio:11/10)'),directory=new URL('../visit/',document.currentScript.src);
 const theme=find('meta[name=theme-color]');
 const {clamp}=gsap.utils;
 const mark=focus.querySelector('.initial'),shifter=mark.querySelector('.shifter');

 // The O is a thick polished ring, drawn in the same proportions as the
 // E. It shares the marketing lens's two photographed light centres.
 const rim='M388 -18C598 -18 726 132 726 367C726 603 598 753 388 753C179 753 51 603 51 367C51 132 179 -18 388 -18Z';
 const counter='M388 128C270 128 216 226 216 367C216 508 270 607 388 607C506 607 561 508 561 367C561 226 506 128 388 128Z';
 const plates={
  w:{w:2240,h:960,gx:1129.24,gy:574.88},
  m:{w:1152,h:864,gx:586.48,gy:516.66}
 };
 const url=id=>`url(#search-${id})`;
 const rect=(w,h,id,opacity=1)=>`<rect width="${w}" height="${h}" fill="${id}" opacity="${opacity}"/>`;
 const grad=(id,stops,coords=[0,0,100,0],radial=false)=>{
  const type=radial?'radialGradient':'linearGradient';
  const attr=radial?'':coords.map((v,i)=>`${['x1','y1','x2','y2'][i]}="${v}%"`).join(' ');
  return `<${type} id="search-${id}" ${attr}>${stops.map(([p,c,o])=>`<stop offset="${p}%" stop-color="#${c}" stop-opacity="${o}"/>`).join('')}</${type}>`;
 };
 const mask=(id,d,transform)=>`<clipPath id="search-${id}"><path d="${d}" transform="${transform}"/></clipPath>`;
 // Generate a single opaque-area backdrop for the three focal positions.
 // Match CSS pixel geometry, including bleed, at full display density.
 const workerURL=new URL('../step22-8/room-worker.js',document.currentScript.src);
 let task=null,queued=0,near=false,job,key='';
 function warm(){
  clearTimeout(queued);
  if(!job||!near||navigator.deviceMemory<4||!window.Worker||!window.OffscreenCanvas||navigator.connection?.saveData)return;
  const options=job;
  queued=setTimeout(()=>{
   if(!live||job!==options||document.hidden)return;
   try{
    const worker=task=new Worker(workerURL);
    const done=()=>{worker.terminate();if(task===worker)task=null};
    worker.onerror=done;
    worker.onmessage=({data:{bitmap}})=>{
     done();
     if(!bitmap)return;
     try{
      if(options!==job||!live)return;
      const canvas=document.createElement('canvas');
      canvas.width=bitmap.width;canvas.height=bitmap.height;
      const surface=canvas.getContext('bitmaprenderer');
      if(!surface)return;
      surface.transferFromImageBitmap(bitmap);
      canvas.addEventListener('contextlost',()=>{
       if(canvas.parentElement===negative){negative.classList.remove('negative-ready');canvas.remove()}
      },{once:true});
      negative.replaceChildren(canvas);
      negative.classList.add('negative-ready');
     }finally{bitmap.close()}
    };
    worker.postMessage(options);
   }catch{task?.terminate();task=null}
  },130);
 }
 if(window.IntersectionObserver){
  const approach=new IntersectionObserver(([e])=>{
   if(e.isIntersecting){near=true;warm();approach.disconnect()}
  },{rootMargin:'3700px 0px'});
  approach.observe(section);
 }
 function composeGlass(w,h,phone){
  const type=phone?'m':'w',f=plates[type];
  const src=new URL(type+'7.webp',directory).href;
  const paint=(x,y,k)=>`<image href="${src}" x="${x-f.gx*k}" y="${y-f.gy*k}" width="${f.w*k}" height="${f.h*k}" preserveAspectRatio="none"/>`;
  // The letters and lens share a cap height. Hold the optical axis still,
  // shifting only the subject behind it as each answer comes into focus.
  const em=Math.min(w*(phone?.323:.309),h*(phone?.284:.394));
  const x=(w-em*2.776)/2,cy=h*(phone?.437:.481);
  const ow=em*.92,oh=em*1.024,cx=x+em*2.313;
  Object.assign(mark.style,{width:em*1.82+'px',height:em*1.024+'px',
   left:x+'px',top:(cy-.512*em)+'px'});
  const s=Math.max(w/f.w*1.17,h/f.h*1.38,(cx+26)/f.gx);
  const u=ow/(phone?245:447),b=u*(phone?.42:1);
  const t=`translate(${cx-ow*388.5/675} ${cy+oh*367.5/771}) scale(${ow/675} ${-ow/675})`;
  const baseline='translate(0 753) scale(1 -1)';
  const stroke=(d,fill,width,opacity=1,dx=0,dy=0)=>
    `<g transform="translate(${dx*b} ${dy*b})"><path d="${d}" transform="${t}" fill="none" stroke="${fill}" stroke-width="${width*b}" vector-effect="non-scaling-stroke" opacity="${opacity}"/></g>`;
  const mini=(x,y,k)=>paint(x,y,k*1.01*(phone?1.235:1));
  const wash=(id,o=1)=>rect(777,771,url(id),o);
  const edge=url('edge');
  const glaze=id=>`<rect y="${-shift}" width="${w}" height="${h+2*shift}" fill="${url(id)}"/>`;
  // No per-frame SVG filters. The soft negative, rim and clear counter reuse one decoded photograph.
  const y=cy+em*.066;
  const shift=h*(phone?.038:.065);
  const dx=cx-f.gx*s,dy=Math.max(h+shift+18-f.h*s,Math.min(-shift-18,y-f.gy*s));
  const over=Math.ceil(shift+16);
  Object.assign(negative.style,{
   inset:`-${over}px -16px`,
   backgroundImage:`linear-gradient(#071c263d,#071c263d),url("${src}")`,
   backgroundPosition:`0 0,${dx+16}px ${dy+over}px`,
   backgroundSize:`100% 100%,${f.w*s}px ${f.h*s}px`
  });
  const k=Math.max(1,devicePixelRatio||1,1/s);
  const id=[src,w,h,k].join('|');
  if(key!==id){
   key=id;clearTimeout(queued);task?.terminate();task=null;
   negative.classList.remove('negative-ready');
   negative.replaceChildren();
   job=(w+32)*(h+2*over)*k*k<=6000000?
    {negative:true,src,width:w+32,height:h+2*over,k,x:dx+16,y:dy+over,sw:f.w*s,sh:f.h*s}:null;
   warm();
  }
  glass.style.transformOrigin=`${cx}px ${cy}px`;
  glass.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 ${w} ${h}">
   <defs>
    ${mask('outside',rim,t)}${mask('inside',counter,t)}
    ${mask('face',rim,baseline)}${mask('clear',counter,baseline)}
    ${grad('crystal',[[0,'f9f3e4',.9],[8,'e8e5df',.22],[20,'09202b',.24],[31,'456565',.15],[58,'efece1',.02],[72,'eaf5ee',.17],[84,'063338',.07],[100,'e3f0ec',.48]],[0,5,100,95])}
    ${grad('edge',[[0,'fffffa',.98],[19,'ffeddf',.39],[31,'173241',.24],[43,'ccecea',.32],[53,'fff8e8',1],[66,'faf1e1',.37],[77,'122a31',.58],[84,'203537',.27],[98,'fcf6e6',.95]],[32,0,63,100])}
    ${grad('bevel',[[0,'a7c6c6',.31],[3,'fcfbf0',.54],[9,'00121e',.24],[21,'4c7b7c',.09],[43,'173c45',.05],[88,'607f81',.25],[93,'0c3743',.36],[98,'c5d5d8',.41],[100,'fff8ec',.63]])}
    ${grad('spark',[[0,'fffdec',.98],[8,'fff9e0',.9],[21,'f9e8c6',.44],[51,'f1ddbd',.14],[100,'ffdd95',0]],null,true)}
    ${grad('shine',[[0,'f8f2e4',.18],[8,'fff9f1',1],[30,'665339',.6],[44,'af8b5d',.83],[51,'f9f0df',.92],[59,'fffaec',1],[78,'bb9763',.42],[100,'fff3da',.91]],[0,0,74,100])}
    ${grad('coat',[[0,'e4f2ec',.48],[14,'d9f2ea',.2],[34,'a5d3cb',0],[58,'173a44',.02],[82,'14343b',.22],[100,'fcfbeb',.8]],[0,0,100,10])}
    ${grad('light',[[0,'fafeff',.22],[22,'edf5f0',.67],[35,'e5e9df',.58],[46,'d3c7a3',.12],[49,'fff7e4',.22],[54,'fffdf7',.1],[66,'f0efe4',.29],[83,'f8f5e8',.65],[100,'e8f0ee',.6]],[23,0,82,100])}
    <g id="search-o">
     <g clip-path="${url('face')}">${mini(395,553,1.41)}${rect(777,771,'#08171a',.57)}${wash('coat',.54)}</g>
     <g clip-path="${url('clear')}">${mini(396,441,.98)}${wash('coat',.46)}${wash('light')}</g>
     <g transform="${baseline}" fill="none" stroke-width="12">
      <path d="${rim}" stroke="#2d2b26"/><path d="${counter}" stroke="${url('shine')}"/>
      <path d="${rim}" stroke="${url('shine')}" opacity=".55" stroke-width="5"/>
     </g>
    </g>
   </defs>
   ${stroke(rim,'#000f17',6,.35,-4,5)}
   <g clip-path="${url('outside')}">
    ${paint(cx+(phone?9:16)*u,cy+(phone?45:109)*u,s*1.47)}
    ${glaze('crystal')}${glaze('bevel')}
   </g>
   <g clip-path="${url('inside')}">${paint(cx-(phone?0:4*u),cy+(phone?21:37)*u,s*(phone?.98:.94))}</g>
   ${stroke(rim,edge,2.05,.98)}${stroke(rim,edge,.7,.58,5,-2)}${stroke(rim,edge,.85,.62,-5,7)}
   ${stroke(counter,'#03131a',3,.28)}${stroke(counter,edge,1.28,.98)}${stroke(counter,edge,.81,.85,4,4)}
   <g transform="translate(${cx+ow*.4735} ${cy+oh*.174}) rotate(-73)" fill="${url('spark')}">
    <ellipse rx="${69*b}" ry="${10*b}"/><ellipse rx="${83*b}" ry="${1.9*b}"/>
   </g>
  </svg>`;
  // Limit repaint to the rim with a margin around the bevel and its glint.
  // ViewBox units stay in viewport pixels, with no scaling of either plate.
  const frame=glass.firstElementChild;
  const left=Math.floor(cx-ow*.63),top=Math.floor(cy-oh*.63);
  const width=Math.ceil(ow*1.26),height=Math.ceil(oh*1.26);
  frame.setAttribute('viewBox',[left,top,width,height].join(' '));
  Object.assign(frame.style,{position:'absolute',left:left+'px',top:top+'px',width:width+'px',height:height+'px',maxWidth:'none'});
  return {f,cx,cy,dx,dy:dy-shift,s,shift};
 }

 let timeline,trigger,active=-1,width=0,height=0,unit=0,distance=0,live=false,phone;
 let moveFocus=false;
 const shade=['#a3afb8','#fff'];
 function setTerm(i){
  if(i===active)return;
  active=i;
  section.dataset.focus=labels[i];
  rows.forEach((row,n)=>row.querySelector('button').setAttribute('aria-pressed',String(i===n)));
  back.setAttribute('aria-label',i?labels[i-1]+'로 이동':'마케팅 마지막 장면으로');
  next.setAttribute('aria-label',i<2?labels[i+1]+'로 이동':'홈페이지에 들어갈 글까지 직접 기획합니다.');
 }

 // One screen for the aperture, followed by three equal reading spans.
 // Movement only occupies part of each span, leaving room to read at rest.
 function compose(){
  timeline?.revert();
  width=stage.offsetWidth;height=stage.offsetHeight;phone=tall.matches;
  distance=section.offsetHeight;
  unit=(distance-2*height)/3;
  const w=plate.clientWidth,h=plate.clientHeight,top=plate.offsetTop;
  const start={x:reel.offsetLeft,y:reel.offsetTop,w:reel.offsetWidth,h:reel.offsetHeight};
  const {f,cx,cy,dx,dy,s,shift}=composeGlass(w,h,phone);
  const k=Math.max(start.w/f.w,start.h/f.h);
  const px=start.x+start.w/2+(f.gx-f.w/2)*k,py=start.y+start.h/2+(f.gy-f.h/2)*k;
  const inset=(x,y,r,b)=>'inset('+[y,width-x-r,height-y-b,x].map(n=>n+'px').join(' ')+')';
  const tl=timeline=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}});
  const from=(target,a,b,at)=>tl.fromTo(target,a,b,at);
  // Match the actual highlight in both source plates. The glass is on
  // the same transform curve as the photograph until it reaches the O.
  const tx=px-cx,ty=py-(cy+top);
  const zoom={duration:.692,ease:'power2.inOut'};
  from(iris,{opacity:0,clipPath:inset(start.x,start.y,start.w,start.h)},
   {opacity:1,duration:.085},0);
  tl.to(iris,{clipPath:inset(0,top,w,h),...zoom},.044);
  const lit=!phone&&width>=height*1.4;
  tl.set(picture,{width:start.w,height:start.h,'--shade':lit?1:0},0);
  from(picture,{x:start.x,y:start.y,scale:1},{x:dx,y:top+dy,scale:s/k,...zoom},.044);
  if(lit)tl.to(picture,{'--shade':0,...zoom},.044);
  from(get('sheet'),{opacity:0},{opacity:1,duration:.16},.085);
  from(plate,{opacity:0},{opacity:1,duration:.39},.109);
  from(negative,{opacity:0},{opacity:1,duration:.42},.315);
  tl.to(iris,{opacity:0,duration:.155},.744);
  from(glass,{x:tx,y:ty,scale:1.78},{x:0,y:0,scale:1,...zoom},.044);
  from(glass,{opacity:0},{opacity:1,duration:.33,ease:'sine.inOut'},.136);
  from(mark,{clipPath:'inset(0 0 0 100%)',x:19},{clipPath:'inset(0 0 0 0%)',x:0,duration:.31,ease:'power2.inOut'},.491);
  from([heading.querySelector('span'),heading.querySelector('strong')],
   {opacity:0,y:10},{opacity:1,y:0,duration:.224,stagger:.05,ease:'power2.out'},.447);
  from(terms,{opacity:0},{opacity:1,duration:.136},.56);
  from(rows,{opacity:0},{opacity:1,duration:.18,stagger:.058},.567);
  from(tools,{autoAlpha:0},{autoAlpha:1,duration:.166},.782);


  // Items remain interactive at the bottom, separate from the enlarged
  // initials. No slide is positioned using the width of its translation.
  from(shifter,{y:0},{y:0,duration:.001},0);
  const planes=glass.querySelectorAll('svg > g > image');
  from(planes,{y:-shift*.75},{y:-shift*.75,duration:.001},0);
  from(negative,{y:-shift},{y:-shift,duration:.001},0);
  function select(i,on,at,duration){
   const row=rows[i],definition=row.querySelector('dd');
   tl.to(row,{color:shade[on],'--weight':on,duration},at);
   if(on){
    from(definition,{autoAlpha:0,y:18},{autoAlpha:1,y:0,duration,ease:'power1.out'},at);
   }else{
    tl.to(definition,{autoAlpha:0,y:-14,duration},at);
   }
  }
  select(0,1,.68,.31);
  for(let i=1;i<3;i++){
   const at=i+.36;
   select(i-1,0,at,.31);
   select(i,1,at+.217,.30);
   tl.to(negative,{y:(i-1)*shift,duration:.59},at)
     .to(planes,{y:(i-1)*shift*.75,duration:.59},at)
     .to(glass,{scale:1.049,opacity:.74,duration:.295,repeat:1,yoyo:true},at)
     .to(shifter,{y:-i*1024,duration:.57,ease:'power2.inOut'},at);
  }
  tl.to(tools,{autoAlpha:0,duration:.18},4.4);
 }
 function ownHeader(on){
  if(body.classList.contains('on-search')===on)return;
  body.classList.toggle('on-search',on);
  if(on){
   moveFocus=visit.contains(document.activeElement);
   if(body.classList.contains('on-visit'))visit.inert=true;
   document.dispatchEvent(new Event('kotto:search'));
  }else if(body.classList.contains('on-visit'))visit.inert=false;
  if(!on){document.dispatchEvent(new Event('kotto:search'));if(!body.classList.contains('on-visit'))document.dispatchEvent(new Event('kotto:visit'))}
  if(!body.classList.contains('on-visit'))theme.content=on?'#0b2029':'#f7f8fa';
 }
 // compose() owns width and height. The existing ResizeObserver also
 // handles address-bar movement without a synchronous layout on scroll.
 function render(dist){
  if(!live||!timeline)return;
  const released=height+3*unit;
  const t=dist<height?dist/height:dist<released?1+(dist-height)/unit:4+(dist-released)/height;
  const visible=t>0&&t<5;
  const visibility=visible?'visible':'hidden';
  if(stage.style.visibility!==visibility)stage.style.visibility=visibility;
  const ready=t>.62&&t<4.82;
  if(stage.inert===ready)stage.inert=!ready;
  ownHeader(t>.26&&t<4.99);
  body.classList.toggle('search-unpin',t>4.015&&t<4.99);
  if(ready&&moveFocus){
   find('#sh').focus({preventScroll:true});moveFocus=false;
  }
  timeline.time(t);
  setTerm(t<1.65?0:t<2.65?1:2);
 }
 function run(){
  const data={progress:0};
  const scrub=gsap.to(data,{progress:1,duration:1,ease:'none',paused:true,
   onUpdate:()=>render(data.progress*distance)});
  trigger=ScrollTrigger.create({
   id:'02c-search',trigger:section,start:'top top',end:'bottom top',
   animation:scrub,scrub:true,
   onRefresh:self=>{scrub.progress(self.progress);render(self.progress*distance)}
  });
  render(trigger.progress*distance);
 }
 function go(i){
  if(i<0){intro.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(i>2){find('#writing').scrollIntoView({behavior:'smooth',block:'start'});return}
  window.scrollTo({top:trigger.start+height+(i+.12)*unit,behavior:'smooth'});
 }
 back.addEventListener('click',()=>go(active-1));
 next.addEventListener('click',()=>go(active+1));
 document.addEventListener('keydown',e=>{
  if(!live||stage.inert||!body.classList.contains('on-search')||find('dialog[open]'))return;
  if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  if(e.target.closest('input,textarea,select,[contenteditable]'))return;
  e.preventDefault();go(active+(e.key==='ArrowRight'?1:-1));
 });
 // The upstream sections use svh. Keep the reading position across a real
 // layout change, but let the browser's moving address bar scroll naturally.
 function restoreStep(t){
  if(window.v44Position?.active)return;
  const d=t<=1?t*height:height+(t-1)*unit;
  const start=section.getBoundingClientRect().top+window.scrollY;
  window.scrollTo({top:start+d,behavior:'instant'});
  ScrollTrigger.update();
  trigger.getTween()?.progress?.(1);
  render(d);
 }
 const observer=new ResizeObserver(()=>{
  if(!live||(width===stage.offsetWidth&&height===stage.offsetHeight&&phone===tall.matches))return;
  const position=timeline.time(),turn=width!==stage.offsetWidth,oldUnit=unit;
  compose();
  trigger.refresh();
  if(position>0&&position<4&&(turn||Math.abs(oldUnit-unit)>2))restoreStep(position);
  else render(trigger.progress*distance);
 });
 function start(){
  live=true;
  root.classList.add('search-live');
  rows.forEach((row,i)=>{
   const label=labels[i],dt=row.querySelector('dt');
   const button=document.createElement('button');
   button.type='button';button.textContent=label;button.setAttribute('aria-label',label);
   dt.replaceChildren(button);
   row.onclick=event=>{
    if(event.target.closest('button')||window.getSelection()?.isCollapsed)go(i);
   };
  });
  compose();
  run();
  observer.observe(stage);
  document.fonts.ready.then(()=>{
   if(!live)return;
   compose();
   render(trigger.progress*distance);
  });
  ScrollTrigger.refresh();
 }
 function stop(){
  live=false;observer.disconnect();
  clearTimeout(queued);task?.terminate();task=null;key='';job=null;
  negative.replaceChildren();negative.classList.remove('negative-ready');
  trigger.kill();timeline.revert();
  ownHeader(false);
  body.classList.remove('search-unpin');
  stage.inert=false;
  active=-1;
  delete section.dataset.focus;
  glass.replaceChildren();
  rows.forEach((r,i)=>{r.onclick=null;r.querySelector('dt').textContent=labels[i]});
  for(const el of [pen,stage,...stage.querySelectorAll('[style]')])el.removeAttribute('style');
  root.classList.remove('search-live');
  ScrollTrigger.refresh();
 }
 // Capture the reading position before the preceding 8 stops change height.
 let restore=false,bookmark=0,reading=false;
 function inArticle(){
  const r=section.getBoundingClientRect();
  return r.top<=find('.mast').offsetHeight+6&&r.bottom>innerHeight*.32;
 }
 window.addEventListener('scroll',()=>{if(!live)reading=inArticle()},{passive:true});
 document.addEventListener('kotto:before-visit-layout',()=>{
  restore=live?body.classList.contains('on-search'):reading||inArticle();
  if(restore&&live)bookmark=active;
 });
 function configure(){
  const enabled=root.classList.contains('visit-live');
  if(live===enabled)return;
  if(enabled)start();else stop();
  if(restore){
   restore=false;
   if(enabled)restoreStep(1.12+bookmark);
   else{
    section.scrollIntoView({behavior:'instant',block:'start'});
    reading=true;
   }
  }
 }
 new MutationObserver(configure).observe(root,{attributes:true,attributeFilter:['class']});
 configure();
})();
