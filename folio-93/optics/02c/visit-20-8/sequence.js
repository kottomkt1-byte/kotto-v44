/* V44 · 02. One silent 24 fps reel, eight cuts and five readings of a line. */
(() => {
 'use strict';
 const root=document.documentElement, body=document.body;
 const el=s=>document.querySelector(s);
 const section=el('#marketing'),stage=el('.visit-stage'),paper=el('.folio208');
 const optical=el('#optical'),lens=el('.visit-reel'),rack=el('.compositor208');
 const film=el('.cinema208'),video=film.querySelector('video'),standby=film.querySelector('img');
 const pages=[...paper.querySelectorAll('.passage208')],shots=pages.map(p=>+p.dataset.position);
 const stills=pages.map(p=>p.querySelector('img'));
 const menu=el('#navigation'),theatre=el('#visit-theatre'),player=theatre.querySelector('video');
 const theme=el('meta[name=theme-color]');
 const phone=matchMedia('(max-aspect-ratio:11/10)');
 const space=matchMedia('(min-width:310px) and (min-height:340px)');
 const clamp=t=>Math.min(1,Math.max(0,t));
 const mix=(a,b,t)=>a+(b-a)*t;
 const ease=t=>(t=clamp(t), t*t*(3-2*t));
 const within=(t,a,b)=>ease((t-a)/(b-a));
 const moves=[[11.4,19],[24,30.8],[35.4,42.4],[46.5,54],[58.15,65.3],[70.4,78.4],[84.1,88.8]];
 const stops=[8,44,58,95,164,206,310,383];
 const pageAt=t=>moves.filter(([a,b])=>t>=(a+b)/2).length;
 let live=false,active=false,route,glide,at=0,travel=0,width=0,height=0,portrait=false;
 let current=-1,lastTime=-100,layouts,unit;
 const blocked=()=>!live||!active||document.hidden||menu.open||theatre.open||
  body.classList.contains('on-search')||navigator.connection?.saveData;
 for(const button of [film,...paper.querySelectorAll('.print208')]){
  button.addEventListener('click',()=>{
   if(live&&(!active||stage.inert))return;
   video.pause();
   const src='optics/02c/visit/visit-'+(matchMedia('(max-aspect-ratio:9/10)').matches?'m':'w')+'.mp4';
   if(player.getAttribute('src')!==src)player.src=src;
   player.muted=true;
   player.currentTime=0;
   theatre.querySelector('.screening').scrollTop=0;
   theatre.showModal();
   player.play().catch(()=>{ /* Native controls remain available. */ });
  });
 }
 theatre.addEventListener('close',()=>{
  player.pause();theatre.querySelector('details').open=false;
  resume();
 });
 if(!window.gsap||!window.ScrollTrigger||!root.classList.contains('has-print'))return;
 gsap.registerPlugin(ScrollTrigger);

 // F0–47 optician → phone, F48–95 storefront → gaze, F96–167 street,
 // F168–263 doorway, F264–311 counter, F312–383 optician → glass.
 // Pause between cues. Do not repeatedly seek a long GOP on every wheel tick.
 let serial=0,clock=0,alarm=0,shown=0,autoplay=true;
 standby.decoding='sync';
 const stamp=n=>(n+.17)/24;
 const frame=()=>Math.floor(video.currentTime*24+.001);
 function focus(n){
  let x;
  if(n<48)x=mix(41.3,51.5,within(n,9,32));
  else if(n<96)x=mix(50,portrait?6:8,within(n,65,80));
  else if(n<168){
   x=mix(portrait?6:8,portrait?44:41,within(n,103,123));
   x=mix(x,portrait?34:36,within(n,129,153));
  }else if(n<264){
   x=mix(36,62,within(n,170,204));
   x=mix(x,39,within(n,209,244));
  }else if(n<289)x=40;
  else x=mix(portrait?43:34,50,within(n,327,367));
  shown=n;
  film.style.setProperty('--look',x+'%');
 }
 function warm(){
  if(video.hasAttribute('src')||navigator.connection?.saveData)return;
  video.muted=true;video.preload='auto';video.src=video.dataset.src;
 }
 function cancel(){
  serial++;clearTimeout(alarm);
  if(clock)video.cancelVideoFrameCallback?.(clock);
  clock=0;
  video.pause();
 }
 function hold(i){
  cancel();
  film.classList.remove('running');
  if(standby.src!==stills[i].src)standby.src=stills[i].src;
  focus([6,44,52,90,157,206,310,383][i]);
 }
 function show(n){
  focus(n);
  film.classList.add('running');
 }
 function land(i){
  cancel();
  if(video.readyState<1||video.error||blocked())return hold(i);
  if(frame()!==stops[i])video.currentTime=stamp(stops[i]);
  if(!video.seeking)show(stops[i]);
 }
 function project(i,advance){
  cancel();
  if(blocked()||video.readyState<1||video.error||!autoplay)return hold(i);
  if(!advance){hold(i);land(i);return}
  const start=[0,8,48,59,96,168,207,311][i],end=stops[i];
  const now=frame();
  const skip=now<start-6||now>end||(video.ended&&i!==7);
  if(skip){
   hold(i);
   video.currentTime=stamp([0,8,48,72,96,168,264,345][i]);
  }
  if(!skip&&now>=end-1)return land(i);
  const token=serial;
  // On busy devices the compositor may coalesce frame callbacks. The
  // independent media clock must still stop before the following shot.
  function deadline(){
   if(token!==serial||blocked()||video.paused)return;
   const remain=stamp(end)-video.currentTime;
   if(!video.seeking&&remain<=.012){land(i);return}
   alarm=setTimeout(deadline,Math.max(28,Math.min(320,remain*1000-5)));
  }
  function draw(time,meta){
   if(token!==serial||blocked())return;
   if(!video.seeking){
    const n=Math.floor(meta.mediaTime*24+.01);
    if(n>=end){land(i);return}
    if(n>=start-6)show(n);
   }
   clock=video.requestVideoFrameCallback(draw);
  }
  if(video.requestVideoFrameCallback)clock=video.requestVideoFrameCallback(draw);
  video.muted=true;
  video.play().then(deadline).catch(()=>{
   if(token!==serial)return;
   autoplay=false;hold(i);
  });
 }
 function select(i,forward){
  if(i===current)return;
  current=i;
  section.dataset.visit=pages[i].dataset.page;
  if(!film.classList.contains('running'))hold(i);
  project(i,forward);
 }
 video.addEventListener('loadeddata',()=>{
  if(!blocked()&&current>=0&&video.paused)project(current,lastTime<97);
 });
 video.addEventListener('seeked',()=>{
  if(!blocked()&&current>=0&&autoplay&&video.paused&&Math.abs(frame()-stops[current])<=1)show(stops[current]);
 });
 video.addEventListener('timeupdate',()=>{
  if(blocked()||current<0||video.seeking||video.paused)return;
  if(frame()>=stops[current])land(current);
  else if(!video.requestVideoFrameCallback)show(frame());
 });
 video.addEventListener('ended',()=>{if(!blocked()&&current===7)show(383)});
 video.addEventListener('error',()=>{if(current>=0)hold(current)});
 function resume(){
  if(!blocked()&&current>=0)project(current,lastTime<97);
 }
 function suspend(){
  if(!blocked())return resume();
  cancel();
  if(document.hidden)player.pause();
 }
 document.addEventListener('visibilitychange',suspend);
 window.addEventListener('pagehide',()=>{cancel();player.pause()});
 new MutationObserver(suspend).observe(menu,{attributes:true,attributeFilter:['open']});
 document.addEventListener('kotto:search',suspend);

 // Measure the five native layouts once after a font or viewport change.
 // Each phrase has just one moving copy. Reading order stays in the HTML.
 const questions=pages.slice(1,6).map(p=>[...p.querySelectorAll('b')].map(b=>b.textContent));
 function node(tag,parent,name,text){
  const item=document.createElement(tag);
  if(name)item.className=name;
  if(text)item.textContent=text;
  parent.append(item);return item;
 }
 const rules=questions.map((_,j)=>{
  const rule=node('div',rack,'ruler208');
  rule.style.setProperty('--frame',[574,641,512,586,485][j]);
  questions.forEach((parts,i)=>{
   const row=node('div',rule,i===j?'split208':'');
   node('b',row,'',parts[0]);
   if(i===j){
    node('i',row);
    const wrap=node('span',row);
    node('b',wrap,'',parts[1]);node('b',wrap,'',parts[2]);
   }else{
    row.append(' ');node('b',row,'',parts[1]);
    row.append(' ');node('b',row,'',parts[2]);
   }
  });
  return rule;
 });
 const runs=questions.map(parts=>parts.map(text=>node('span',rack,'run208',text)));
 function compose(){
  const base=stage.getBoundingClientRect();
  function box(item){
   const b=item.getBoundingClientRect();
   return {x:b.x-base.x,y:b.y-base.y,w:b.width,h:b.height};
  }
  function measureText(item){
   const b=box(item),s=getComputedStyle(item);
   return {x:b.x+b.w/2,y:b.y+b.h/2,w:b.w,px:parseFloat(s.fontSize),
    weight:Number(s.fontWeight),tracking:parseFloat(s.letterSpacing)};
  }
  layouts=rules.map(rule=>({
   film:box(rule.querySelector('i')),
   rows:[...rule.children].map(row=>[...row.querySelectorAll('b')].map(measureText))
  }));
  unit=layouts[0].rows[0][0].px/(portrait?30:54);
 }
 function typeset(item,a,b,t,x,y,alpha){
  const style=item.style;
  style.fontSize=mix(a.px,b.px,t)+'px';
  style.letterSpacing=mix(a.tracking,b.tracking,t)+'px';
  style.fontWeight=Math.round(mix(a.weight,b.weight,t));
  style.color='rgb('+[255,244,248].map((v,i)=>Math.round(mix(v,[214,143,168][i],t))).join(',')+')';
  style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
  style.opacity=alpha;
 }
 // The outer words follow the corners of the moving image. At the midpoint
 // both lines read straight across, clear of the film's top and bottom.
 function clearance(r){
  return 56*unit*within(r,.08,.36)*(1-within(r,.75,.97));
 }
 function shift(j,top,open,closed,r,lift){
  runs[j].forEach((item,i)=>{
   const a=open[i],b=closed[i];
   let x,y,t=within(r,.02,.83),alpha=1;
   if(portrait){
    if(top?i!==0:i===0){
     const before=r<.46;
     alpha=before?1-within(r,.02,.43):within(r,.46,.92);
     t=+!before;
     x=before?a.x:b.x+(top?1:-1)*24*(1-alpha)*unit;
     y=(before?a.y:b.y)+(top?-1:1)*(1-alpha)*unit*(before?10:6);
    }else{
     t=within(r,0,.60);
     x=mix(a.x,b.x,t);
     y=mix(a.y,b.y,within(r,top ? .15 : .38,.95));
    }
   }else if(top){
    const hor=[[.50,1],[.43,.84],[.69,1]][i];
    const ver=[[0,.49],[0,.32],[.24,.77]][i];
    x=mix(a.x,b.x,within(r,...hor));
    y=mix(a.y,b.y,within(r,...ver));
   }else if(j!==3){
    // A longer second line cannot swing out without crossing the right
    // margin. Drop a baseline, then let the first word turn the corner.
    x=mix(a.x,b.x,within(r,.54,i===1 ? .81 : 1));
    y=mix(a.y,b.y,within(r,0,[.56,.55,.37][i]));
    if(i===2)y+=clearance(r);
   }else{
    const bend=Math.min([8,-43,122][i]*unit,width-a.x-a.w/2-10*unit);
    const swing=within(r,i===1 ? .24 : 0,i===2 ? .35 : .54);
    x=mix(a.x+bend*swing,b.x,within(r,.54,1));
    y=mix(a.y,b.y,within(r,0,[.56,.55,.37][i]));
   }
   typeset(item,a,b,t,x,y+lift,alpha);
  });
 }

 // The first and fifth lines stay attached to the live bounds during
 // the pullback and the return to full frame. No glyph crosses the crop.
 function edges(first,slip){
  const index=first?0:4,layout=layouts[index],b=layout.film;
  const down=(height-b.y-b.h)*slip,up=b.y*slip;
  runs.forEach((row,i)=>row.forEach((item,n)=>{
   const a=layout.rows[i][n],hot=i===index;
   let x=a.x,y=a.y,alpha=1;
   if(hot&&!portrait){
    x+=slip*(n?width-b.x-b.w:-b.x);
    alpha=1-within(slip,0,first ? .16:.105);
   }else if(hot?n===0:!first){
    y-=up;
    alpha=1-within(slip,0,portrait ? .18+i*.08:.075+i*.138);
   }else{
    y+=down;
    alpha=1-within(slip,0,first ? .295-i*.055:.445);
   }
   typeset(item,a,a,hot?0:1,x,y,alpha);
  }));
 }
 function questionsAt(t,amount,reveal,exit){
  const j=moves.slice(1,4).filter(([,b])=>t>=b).length;
  const k=within(t,...moves[j+1]);
  const from=layouts[j],to=layouts[j+1];
  const f=within(k,.04,.96),sine=Math.sin(Math.PI*k),mid=sine*sine;
  const upper=portrait?mid*19*unit:0,lower=portrait?-mid*37*unit:0;
  const room=(portrait||j===2)?0:clearance(clamp((1-k)/.475));
  if(amount>.001&&(reveal<1||exit>0))edges(reveal<1,reveal<1?1-reveal:exit);
  else if(amount>.001){
   runs.forEach((row,i)=>{
    if(i===j)shift(i,true,from.rows[i],to.rows[i],clamp(k/.475),upper);
    else if(i===j+1)shift(i,false,to.rows[i],from.rows[i],clamp((1-k)/.475),lower);
    else row.forEach((item,n)=>{
     const a=from.rows[i][n];
     typeset(item,a,a,1,a.x,a.y+(i<j?upper:lower+room),1);
    });
   });
  }
  rack.style.opacity=amount;

  const windowAt=(name,outside)=>mix(outside,mix(from.film[name],to.film[name],f),reveal*(1-exit));
  film.style.width=windowAt('w',width)+'px';
  film.style.height=windowAt('h',height)+'px';
  film.style.transform='translate3d('+windowAt('x',0)+'px,'+windowAt('y',0)+'px,0)';
  film.style.clipPath=portrait?'none':'inset('+(32*unit*sine**1.15)+'px '+(24*mid*unit)+'px)';
 }
 function lettering(index,alpha,lift){
  const style=pages[index].style;
  style.opacity=alpha;
  style.transform='translateY('+lift*unit+'px)';
 }
 function paint(t){
  if(!active||!live||t===lastTime)return;
  const forward=t>lastTime;
  lastTime=t;
  // Open on the highlight of the last hinge. Its own copy clears first.
  const seam=within(t,-8.4,-.45);
  optical.style.setProperty('--hinge-ink',1-within(t,-10,-7.3));
  paper.style.clipPath=seam>=1?'none':'inset(0 '+((1-seam)*45)+'% 0 '+((1-seam)*55)+'%)';
  const intro=within(t,-3.2,2.4),wipe=within(t,11.4,14.8);
  const small=within(t,12.75,17.85),exit=within(t,71.4,78);
  const plan=within(t,75.8,79),drop=within(t,84,86);
  const promise=within(t,86.8,89.8),out=within(t,95.2,97.8);
  const handoff=within(t,97.1,99.9);
  const poster=portrait?Math.min(.76,Math.max(.54,width*1.14/height)):1;
  const bottom=mix(poster,1,small)-exit*(1-drop)*(1-poster);
  film.style.setProperty('--exposure',bottom*100+'%');
  film.style.setProperty('--lower',1-small+exit*(1-drop));
  film.style.setProperty('--upper',drop*(1-handoff));
  lettering(0,intro*(1-wipe*.9),34*(1-intro)+23*wipe);
  pages[0].style.clipPath='inset(0 0 '+(wipe*50)+'% 0)';
  lettering(6,plan*(1-drop),65*(1-plan)-35*drop);
  lettering(7,promise*(1-out),38*(1-promise)-72*out);
  lens.style.visibility=handoff?'visible':'hidden';
  lens.style.opacity=handoff;
  questionsAt(t,within(t,15.45,17.65)*(1-within(t,70.45,74.6)),small,exit);
  const cut=t>=84.6?7:t>=70.8?6:t>=11.5&&t<24?1:pageAt(t);
  if(cut!==current){
   if(!body.classList.contains('on-search'))theme.content=cut===0||cut>5?'#08131d':'#350e22';
   select(cut,forward);
  }
  if(t>=97&&shown<377&&current===7&&!blocked()&&!video.seeking&&!video.paused)land(7);
  section.dataset.visit=t>=99.9?'lens':pages[cut].dataset.page;
 }
 function enter(){
  active=true;body.classList.add('on-visit');
  document.dispatchEvent(new Event('kotto:visit'));
  if(optical.contains(document.activeElement))el('#mh').focus({preventScroll:true});
  optical.inert=true;stage.inert=body.classList.contains('on-search');
  stage.style.visibility='visible';
 }
 function leave(){
  active=false;cancel();
  current=-1;lastTime=-100;
  body.classList.remove('on-visit');
  optical.style.removeProperty('--hinge-ink');
  optical.inert=false;stage.inert=true;
  stage.style.visibility='hidden';stage.style.transform='';
  if(!body.classList.contains('on-search'))theme.content='#161310';
  document.dispatchEvent(new Event('kotto:visit'));
 }
 function measure(){
  width=stage.offsetWidth;height=stage.offsetHeight;
  at=section.getBoundingClientRect().top+scrollY;
  travel=section.offsetHeight-height*(root.classList.contains('search-live')?2:1);
  portrait=phone.matches;
 }
 // Finish only an interrupted line exchange. The reading spaces and both
 // neighbouring chapters are free to scroll. No wheel or touch interception.
 function settle(ratio,self){
  if(!live||!active||!travel||document.hidden||menu.open||theatre.open)return ratio;
  const span=self.end-self.start;
  const rel=100*(self.start+ratio*span-at)/travel;
  const phase=[[-9.8,-.2],...moves,[95.25,99.9]].find(([a,b])=>rel>a+.05&&rel<b-.05);
  if(!phase)return ratio;
  const rest=self.direction>0?phase[1]+.2:phase[0]-.2;
  return (at+travel*rest/100-self.start)/span;
 }
 function track(){
  if(!live||!travel)return;
  const y=scrollY-at,time=100*y/travel;
  if(time>-37&&time<100)warm();
  if(time<=-10||y>travel+height*.97){
   if(active){glide.tween.pause();leave()}
   return;
  }
  const fresh=!active;
  if(fresh)enter();
  stage.style.transform=y<0?'translate3d(0,'+y+'px,0)':'';
  if(fresh||y<0||y>=travel||Math.abs(time-lastTime)>5){
   glide.tween.pause();glide.state.t=Math.min(time,100);paint(glide.state.t);
  }else if(time!==glide.state.t)glide(time,glide.state.t);
 }

 function jump(index){
  if(index<0||index>=pages.length){el(index<0?'#hinge':'#search').scrollIntoView({behavior:'smooth'});return}
  scrollTo({top:at+travel*shots[index],behavior:'smooth'});
 }
 document.addEventListener('keydown',e=>{
  if(!active||!live||body.classList.contains('on-search')||el('dialog[open]')||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('input,textarea,select,[contenteditable]'))return;
  e.preventDefault();
  jump(pageAt(lastTime)+(e.key==='ArrowRight'?1:-1));
 });
 function resize(){
  if(!live||width===stage.offsetWidth&&height===stage.offsetHeight&&portrait===phone.matches)return;
  const preserve=active&&!body.classList.contains('on-search')&&width!==stage.offsetWidth;
  const fraction=(scrollY-at)/travel;
  glide.tween.pause();measure();compose();
  if(preserve&&fraction>=0&&fraction<=1)scrollTo({top:at+fraction*travel,behavior:'instant'});
  lastTime=-100;
  route?.refresh();track();
 }
 const observer=new ResizeObserver(resize);
 function enable(){
  root.classList.add('visit-live');
  live=true;stage.inert=true;
  measure();compose();
  const state={t:0};
  glide=gsap.quickTo(state,'t',{duration:.2,ease:'power2.out',onUpdate:()=>paint(state.t)});
  glide.state=state;
  route=ScrollTrigger.create({
   id:'02c-visit',trigger:section,start:'top 265%',end:'bottom top',
   snap:{snapTo:settle,inertia:false,delay:.17,duration:{min:.18,max:.33},ease:'power2.out'},
   onUpdate:track,onLeave:track,onLeaveBack:track,onEnter:track,onEnterBack:track,
   onRefresh:()=>{if(live&&width===stage.offsetWidth&&height===stage.offsetHeight){measure();track()}}
  });
  observer.observe(stage);
  track();
 }
 function disable(){
  observer.disconnect();
  route?.kill();glide.tween.kill();
  if(active)leave();
  live=false;film.classList.remove('running');
  root.classList.remove('visit-live');
  stage.inert=false;
  for(const target of [stage,...stage.querySelectorAll('[style]:not(.ruler208)')])target.removeAttribute('style');
 }
 function readBar(){
  if(live)return;
  const box=section.getBoundingClientRect();
  body.classList.toggle('spread-reading',box.top<55&&box.bottom>75);
 }
 function configure(){
  const enabled=space.matches&&!root.classList.contains('quiet');
  if(enabled){
   window.removeEventListener('scroll',readBar);
   body.classList.remove('spread-reading');
  }else window.addEventListener('scroll',readBar,{passive:true});
  if(enabled===live){readBar();return}
  const r=section.getBoundingClientRect();
  const restore=live?active&&!body.classList.contains('on-search'):r.top<=0&&r.bottom>innerHeight*.4;
  const index=live?pageAt(lastTime):
   Math.max(0,pages.findLastIndex(p=>p.getBoundingClientRect().top<=innerHeight*.45));
  document.dispatchEvent(new Event('kotto:before-visit-layout'));
  if(enabled)enable();else disable();
  if(restore){
   if(enabled)scrollTo({top:at+travel*shots[index],behavior:'instant'});
   else pages[index].scrollIntoView({block:'start',behavior:'instant'});
  }
  ScrollTrigger.refresh();
  readBar();
 }
 function anchor(){
  const hash=location.hash;
  const i=pages.findIndex(page=>'#'+page.dataset.target===hash);
  if(i<0)return;
  const target=live?el(hash):pages[i];
  target.scrollIntoView({behavior:'instant',block:'start'});
  track();
 }
 root.classList.add('visit-ready');
 document.addEventListener('kotto:motion',configure);
 window.addEventListener('pageshow',()=>{track();resume()});
 document.fonts.ready.then(()=>{if(live){measure();compose();lastTime=-100;track()}});
 window.addEventListener('hashchange',anchor);
 // Resolve the fragment once the chapter layout exists. Waiting on the
 // last photo would rewind a visitor who has already started scrolling.
 document.addEventListener('DOMContentLoaded',()=>{
  if(performance.getEntriesByType('navigation')[0]?.type!=='back_forward')anchor();
 },{once:true});
 space.addEventListener('change',configure);
 configure();
})();
