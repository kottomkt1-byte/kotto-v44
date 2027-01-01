(() => {
 'use strict';
 const root=document.documentElement,body=document.body;
 if(!window.gsap||!window.ScrollTrigger||!root.classList.contains('visit-ready'))return;
 const find=q=>document.querySelector(q),get=q=>find('.search-'+q);
 const section=find('#search'),stage=get('stage'),plate=get('plate'),negative=get('negative');
 const focus=get('focus'),glass=get('glass'),iris=get('iris'),picture=iris.querySelector('picture');
 const heading=get('heading'),terms=get('terms'),tools=get('tools'),guide=get('guide'),glint=get('glint');
 const pen=get('pen'),nextRule=find('#writing .w-rule');
 const [back,next]=tools.querySelectorAll('button');
 const rows=[...terms.querySelectorAll('dl>div')],labels=rows.map(r=>r.querySelector('dt').textContent);
 const reel=find('.visit-reel'),visit=find('.visit-stage'),intro=find('#search-intro');
 const tall=matchMedia('(max-aspect-ratio:9/10)'),directory=new URL('../visit/',document.currentScript.src);
 const theme=find('meta[name=theme-color]');
 const {clamp}=gsap.utils;

 // The outline and counter are from the O of this page's book.woff2 (1000 UPM).
 // The two light centres were measured separately on frame 383 of each cut.
 const rim='M389 -18Q321 -18 260.0 7.5Q199 33 152.0 82.0Q105 131 78.0 203.0Q51 275 51 368Q51 460 78.0 531.5Q105 603 152.0 652.5Q199 702 260.0 727.5Q321 753 389 753Q457 753 517.5 728.0Q578 703 625.0 653.5Q672 604 699.0 532.5Q726 461 726 368Q726 276 699.0 204.0Q672 132 625.0 82.5Q578 33 517.5 7.5Q457 -18 389 -18Z';
 const counter='M389 18Q442 18 481.5 45.0Q521 72 547.0 119.5Q573 167 586.0 231.0Q599 295 599 368Q599 441 586.0 504.0Q573 567 547.0 615.0Q521 663 481.5 690.0Q442 717 389 717Q336 717 296.5 690.0Q257 663 230.5 615.0Q204 567 190.5 504.0Q177 441 177 368Q177 295 190.5 231.0Q204 167 230.5 119.5Q257 72 296.5 45.0Q336 18 389 18Z';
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
 function composeGlass(w,h,phone){
  const type=phone?'m':'w',f=plates[type];
  const src=new URL(type+'7.webp',directory).href;
  const paint=(x,y,k)=>`<image href="${src}" x="${x-f.gx*k}" y="${y-f.gy*k}" width="${f.w*k}" height="${f.h*k}" preserveAspectRatio="none"/>`;
  const s=Math.max(w/f.w,h/f.h)*(phone?1.28:1.27);
  const cx=w*(phone?.5091:.50694),cy=h*(phone?.48864:.49444);
  const ow=Math.min(w*(phone?.62821:.77604),h*(phone?1.55:.62)),oh=ow*771/675;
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
  const y=cy+(phone?19:65)*u;
  const dx=cx-f.gx*s,dy=y-f.gy*s;
  const shift=h*(phone?.03977:.06);
  const over=Math.ceil(shift+16);
  Object.assign(negative.style,{
   inset:`-${over}px -16px`,
   backgroundImage:`linear-gradient(#071c263d,#071c263d),url("${src}")`,
   backgroundPosition:`0 0,${dx+16}px ${dy+over}px`,
   backgroundSize:`100% 100%,${f.w*s}px ${f.h*s}px`
  });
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
  return {f,dx,dy:dy-shift,s,shift};
 }

 let timeline,trigger,active=-1,width=0,height=0,unit=0,distance=0,live=false,phone;
 let lenses,moveFocus=false;
 const shade=['#696158','#242322'];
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
  const bounds=stage.getBoundingClientRect();
  width=stage.offsetWidth;height=stage.offsetHeight;phone=tall.matches;
  distance=section.offsetHeight;
  unit=(distance-2*height)/3;
  const w=plate.clientWidth,h=plate.clientHeight,top=plate.offsetTop;
  const start={x:reel.offsetLeft,y:reel.offsetTop,w:reel.offsetWidth,h:reel.offsetHeight};
  const points=lenses.map(el=>{
   const r=el.getBoundingClientRect();
   return {x:r.left-bounds.left+r.width/2,y:r.top-bounds.top+r.height/2};
  });
  const [seo,,geo]=points;
  // Measure in the book's coordinate system even if the reader is already pinned.
  // The rule's wrapper never inherits the title's vertical scroll offset here.
  const title=nextRule.closest('.w-title'),rule=nextRule.getBoundingClientRect();
  const line=title.offsetTop-title.offsetHeight/2+rule.top-title.getBoundingClientRect().top+.5;
  const {f,dx,dy,s,shift}=composeGlass(w,h,phone);
  const k=Math.max(start.w/f.w,start.h/f.h);
  const px=start.x+start.w/2+(f.gx-f.w/2)*k,py=start.y+start.h/2+(f.gy-f.h/2)*k;
  const inset=(x,y,r,b)=>'inset('+[y,width-x-r,height-y-b,x].map(n=>n+'px').join(' ')+')';
  const tl=timeline=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}});
  const from=(target,a,b,at)=>tl.fromTo(target,a,b,at);
  from(iris,{opacity:0,clipPath:inset(start.x,start.y,start.w,start.h)},
   {opacity:1,duration:.105},0);
  tl.to(iris,{clipPath:inset(0,top,w,h),duration:.54,ease:'power2.inOut'},.1);
  from(picture,{x:start.x,y:start.y,width:start.w,height:start.h,scale:1,'--shade':!phone&&width>=height*1.4?1:0},
   {x:dx,y:top+dy,width:start.w,height:start.h,scale:s/k,'--shade':0,duration:.54,ease:'power2.inOut'},.1);
  from(get('sheet'),{opacity:0},{opacity:1,duration:.18},.05);
  from(plate,{opacity:0},{opacity:1,duration:.19},.62);
  tl.to(iris,{opacity:0,duration:.08},.81);
  from(glass,{scale:.80,opacity:0},{scale:1,opacity:1,duration:.31,ease:'power2.out'},.68);
  from([heading.querySelector('span'),heading.querySelector('strong'),get('index')],
   {opacity:0,y:12},{opacity:1,y:0,duration:.22,stagger:.052,ease:'power2.out'},phone?.355:.481);
  from(terms,{opacity:0},{opacity:1,duration:.12},.49);
  from(rows,{opacity:0},{opacity:1,duration:.18,stagger:.068},.50);
  from(tools,{autoAlpha:0},{autoAlpha:1,duration:.15},.81);

  // Leave a reflection at the source point while the underlying plate moves.
  // In the 1440 x 900 layout it coincides with the first O. On a phone it
  // meets the first rule, then turns down into the first line of type.
  from(glint,{x:px,y:py,xPercent:-50,yPercent:-50,rotation:-26,scale:.15,opacity:0},
   {opacity:1,scale:phone?.78:1.12,duration:.18},.065);
  tl.to(glint,{rotation:0,x:phone?px:seo.x,y:phone?terms.offsetTop:seo.y,duration:.23},.245)
    .to(glint,{x:seo.x,y:seo.y,scale:.6,rotation:-26,duration:.22,ease:'power2.inOut'},.475)
    .to(glint,{opacity:0,scale:.12,duration:.13},.69);
  from(focus,{y:-shift},{y:-shift,duration:.01},0);
  from(guide,{scaleX:0,y:0},{scaleX:1,duration:.19},.695);
  function select(i,on,at,duration){
   const r=rows[i];
   tl.to(r,{color:shade[on],'--weight':on,duration},at)
     .to(r.querySelector('dd'),{fontWeight:on?495:400,duration},at)
     .to(lenses[i],{opacity:on,duration},at);
  }
  select(0,1,.568,.178);
  for(let i=1;i<3;i++){
   const at=i+.36,to=points[i];
   select(i-1,0,at,.32);
   select(i,1,at+.26,.32);
   tl.to(focus,{y:(i-1)*shift,duration:.59},at)
     .to(glass,{scale:1.039,opacity:.79,duration:.295,repeat:1,yoyo:true},at)
     .to(guide,{y:to.y-seo.y,duration:.54},at+.025)
     .to(guide,{scaleX:.27,duration:.27,repeat:1,yoyo:true},at+.025)
     .to(glint,{opacity:1,scale:phone?.4:.67,duration:.16},at+.04)
     .to(glint,{x:to.x,y:to.y,rotation:-26,duration:.50},at+.055)
     .to(glint,{opacity:0,scale:.08,duration:.14},at+.45);
  }
  // The last highlight runs along the gutter into the actual 04 heading rule.
  // The pen is anchored to normal document flow after the sticky stage.
  const gutter=phone?rule.left:width*.37;
  from(pen,{x:geo.x,y:geo.y-height,xPercent:-50,yPercent:-50,opacity:0,rotation:-26,scale:.15},
   {opacity:1,scale:.75,duration:.17},3.82);
  tl.to(pen,{x:gutter,y:-5,rotation:-69,duration:.37},3.99)
    .to(pen,{x:rule.left,y:line,rotation:0,duration:.35},4.36)
    .to(tools,{autoAlpha:0,duration:.19},4.60)
    .fromTo(nextRule,{scaleX:0,transformOrigin:'left center'},{scaleX:1,duration:.29},4.71)
    .to(pen,{x:rule.left+nextRule.offsetWidth*.42,scale:phone?.68:1.15,duration:.29},4.71)
    .to(pen,{opacity:0,duration:.09},4.91);
 }
 function ownHeader(on){
  if(body.classList.contains('on-search')===on)return;
  body.classList.toggle('on-search',on);
  if(on){
   moveFocus=visit.contains(document.activeElement);
   if(body.classList.contains('on-visit'))visit.inert=true;
   document.dispatchEvent(new Event('kotto:search'));
  }else if(body.classList.contains('on-visit'))visit.inert=false;
  if(!on&&!body.classList.contains('on-visit'))document.dispatchEvent(new Event('kotto:visit'));
  if(!body.classList.contains('on-visit'))theme.content=on?'#f3efe6':'#f2f5ee';
 }
 function render(dist){
  if(!live||!timeline)return;
  const released=height+3*unit;
  const t=dist<height?dist/height:dist<released?1+(dist-height)/unit:4+(dist-released)/height;
  const visible=t>0&&t<5;
  stage.style.visibility=visible?'visible':'hidden';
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
   animation:scrub,scrub:.22,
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
  const d=t<=1?t*height:height+(t-1)*unit;
  const start=section.getBoundingClientRect().top+window.scrollY;
  window.scrollTo({top:start+d,behavior:'instant'});
  ScrollTrigger.update();
  trigger.getTween()?.progress(1);
  render(d);
 }
 const observer=new ResizeObserver(()=>{
  if(!live||(width===stage.offsetWidth&&height===stage.offsetHeight&&phone===tall.matches))return;
  const position=timeline.time(),turn=width!==stage.offsetWidth,oldUnit=unit;
  compose();
  trigger.refresh();
  // Moving browser chrome changes the aperture, not the reader's scroll.
  if(position>0&&position<4&&(turn||(!root.classList.contains('fixed-travel')&&Math.abs(oldUnit-unit)>2)))restoreStep(position);
  else render(trigger.progress*distance);
 });
 function start(){
  live=true;
  root.classList.add('search-live');
  rows.forEach((row,i)=>{
   const label=labels[i],dt=row.querySelector('dt');
   dt.innerHTML=`<button type="button" aria-label="${label}">${label.slice(0,2)}<span class="search-o"><i aria-hidden="true"><svg viewBox="0 0 777 771"><use href="#search-o"/></svg></i>O</span></button>`;
   row.onclick=event=>{
    if(event.target.closest('button')||window.getSelection()?.isCollapsed)go(i);
   };
  });
  lenses=rows.map(r=>r.querySelector('.search-o svg'));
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
