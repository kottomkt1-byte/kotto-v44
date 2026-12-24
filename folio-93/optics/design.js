(() => {
 'use strict';
 const $ = (q, n=document) => n.querySelector(q);
 const all = (q, n=document) => Array.from(n.querySelectorAll(q));
 const root=document.documentElement, motion=$('#motion'), menu=$('#navigation');
 const cap = matchMedia('(prefers-reduced-motion: reduce)');
 const phone = matchMedia('(max-width:850px)');
 const pausedKey = 'kotto.V43.pause';
 let reduce=false, animation, currentWork=0;
 let preference=false;
 try{preference=sessionStorage.getItem(pausedKey)==='1'}catch{}
 function toggleMotion(){
  if(cap.matches)return;
  preference=!preference;
  try{sessionStorage.setItem(pausedKey,preference?'1':'0')}catch{}
  sync();
 }
 const pressed=(el,value)=>el.setAttribute('aria-pressed',String(value));
 const reveal=(el)=>{if (!reduce && window.gsap) gsap.fromTo(el,{opacity:0},{opacity:1,duration:.22,ease:'power1.out',overwrite:true,clearProps:'opacity'})};
 root.classList.add('js');

 // Mirror the live hero; measurements come from the same text and call to action.
 const mini = $('.mini'), proof = $('.proof');
 mini.inert=true;
 mini.append($('body>.mast').cloneNode(true),$('.heroContainer').cloneNode(true));
 const title=$('h1',mini), copy=document.createElement('div');
 copy.className=title.className;copy.append(...title.childNodes);title.replaceWith(copy);
 all('[id]',mini).forEach(n=>n.removeAttribute('id'));
 all('a,button',mini).forEach(n=>{n.removeAttribute('href');n.tabIndex=-1});
 const marks=all('.proof>b');
 function annotate(){
  const scale=proof.clientWidth/1440;
  mini.style.transform='scale('+scale+')';
  const base=mini.getBoundingClientRect();
  ['.kicker','.roles p','.roles .cta'].forEach((sel,i)=>{
   const node=$(sel,mini), range=document.createRange();
   range.selectNodeContents(node);
   const textBox=range.getBoundingClientRect();
   const box=node.getBoundingClientRect(), half=marks[i].offsetWidth/2;
   const right=i===2?box.right:Math.max(...Array.from(range.getClientRects()).map(x=>x.right));
   marks[i].style.left=(right-base.left+half+Math.max(5,scale*19))+'px';
   marks[i].style.top=(textBox.top-base.top+textBox.height/2)+'px';
  })
 }
 const designButtons=all('[data-annotate]');
 function changeMode(active){
  $('.plan').classList.toggle('clean',!active);
  $('#notes').hidden=!active;$('#finished').hidden=active;
  designButtons.forEach((button,i)=>pressed(button,active===(i===0)));
  reveal($(active?'#notes':'#finished'));
 }
 designButtons.forEach((b,i)=>b.onclick=()=>changeMode(i===0));

 // Keep the image and the outline in a shared viewBox coordinate system.
 const split=$('#splitter'), art=$('#portrait'), frame=$('svg',art);
 function compare(){
  if(art.hidden)return;
  const a=art.getBoundingClientRect(), s=frame.getBoundingClientRect();
  if(!s.width)return;
  const fraction=split.valueAsNumber/100, width=frame.viewBox.baseVal.width;
  const x=(a.left-s.left+a.width*fraction)*width/s.width;
  $('#limit').setAttribute('width',Math.max(0,Math.min(width,x)));
  art.style.setProperty('--boundary',split.value+'%');
  split.setAttribute('aria-valuetext','착용 사진 '+split.value+'%');
 }
 split.addEventListener('input',compare);
 const adapt=()=>{annotate();compare()};
 const observer=new ResizeObserver(adapt);
 observer.observe(proof);observer.observe(art);observer.observe(frame);
 document.fonts.ready.then(adapt);
 adapt();

 const visit=$('#visitFilm'), detail=$('#detailFilm');
 detail.addEventListener('ended',()=>detail.classList.remove('ready'));
 const players=all('video'), controls=all('[data-play]');
 const steps=all('[data-time]'), captions=all('[data-frame]');
 const times=steps.map(s=>Number(s.dataset.time)).concat([13]);
 const entered=new Set();
 let selected=-1, stopAt=Infinity, segmentOnly=false, resumeFilm=false;
 function caption(index) {
  if(index===selected)return;
  selected=index;
  visit.parentElement.dataset.chapter=index;
  captions.forEach((el,i)=>el.classList.toggle('current',i===index));
  steps.forEach((b,i)=>pressed(b,index===i));
 }
 function progress(){
  const t=visit.currentTime;
  if(segmentOnly && t>=stopAt-.06){
   visit.pause();
   if (t>=stopAt) visit.currentTime=stopAt-.08;
   return;
  }
  if(!segmentOnly)caption(t<3?0:t<7?1:t<10?2:3);
  steps.forEach((b,i)=>b.style.setProperty('--progress',Math.max(0,Math.min(1,(t-times[i])/(times[i+1]-times[i])))));
 }
 caption(0);
 visit.addEventListener('timeupdate',progress);
 visit.addEventListener('seeked',progress);
 let raf=0;
 function tick(){
  if(!visit.paused && !visit.ended){progress();raf=requestAnimationFrame(tick)}
 }
 visit.addEventListener('playing',()=>{cancelAnimationFrame(raf);tick()});
 visit.addEventListener('pause',()=>cancelAnimationFrame(raf));
 const wordList=$('#transcript');
 captions.forEach(cap=>{
  const li=document.createElement('li');
  li.append($('p',cap).cloneNode(true));wordList.append(li);
 });
 $('#filmText').onclick=event=>{
  wordList.hidden=!wordList.hidden;
  event.currentTarget.setAttribute('aria-expanded',String(!wordList.hidden));
  event.currentTarget.textContent=wordList.hidden?'전체 문구 보기　＋':'전체 문구 닫기　−';
 };
 // For short films make seeking independent of the server's range support.
 const clipCache = new Map();
 let intent = 0;
 const track = v => phone.matches && v.dataset.phone?v.dataset.phone:v.dataset.source;
 function cacheFilm(){
  const path=track(visit);
  if(!/^https?:$/.test(location.protocol) || /^(blob:|data:)/.test(path))return;
  if(!clipCache.has(path)){
   clipCache.set(path,fetch(path).then(r=>{
    if(!r.ok)throw Error('media');
    return r.blob();
   }).then(blob=>{
    const url=URL.createObjectURL(blob);
    clipCache.set(path,url);
    return url;
   }).catch(()=>{clipCache.set(path,path);return path}));
  }
  return clipCache.get(path);
 }
 function source(v){
  const media=track(v);
  const cached=clipCache.get(media);
  const name=typeof cached==='string'?cached:media;
  if(v.getAttribute('src')!==name){
   v.classList.remove('ready');v.muted=true;v.src=name;
  }
 }
 function updateControl(v){
  const b=$('[data-play="'+v.id+'"]');
  if(v===visit && v.ended)resumeFilm=false;
  b.textContent=v.paused||v.ended ? (v===visit?(resumeFilm?'이어 보기':'전체 재생'):v.ended?'다시 재생':'영상 재생'):'일시 정지';
 }
 function stopAll(except){
  if(except!==visit) intent++;
  for(const v of players)if(v!==except&&!v.paused)v.pause();
 }
 function play(v,start,still=false){
  stopAll(v);
  if(v===visit){
   const id=++intent, pending=cacheFilm();
   if(pending instanceof Promise){
    pending.then(()=>{if(intent===id)play(v,start,still)});
    return;
   }
  }
  source(v);
  if(Number.isFinite(start))v.currentTime=start;
  if(still){v.pause();return}
  v.play().then(()=>{if(document.hidden||menu.open||v.closest('[hidden]'))v.pause()}).catch(()=>updateControl(v));
 }
 players.forEach(v=>{
  v.muted=true;
  if(v!==detail)v.addEventListener('loadeddata',()=>v.classList.add('ready'));
  v.addEventListener('playing',()=>v.classList.add('ready'));
  for(const state of ['pause','play','ended'])v.addEventListener(state,()=>updateControl(v));
  v.addEventListener('error',()=>{v.classList.remove('ready');updateControl(v)});
 });
 controls.forEach(button=>{
  const v=$('#'+button.dataset.play);
  button.onclick=()=>{
   if(!v.paused){if(v===visit && !segmentOnly)resumeFilm=true;v.pause();return}
   let start;
   if(v===visit){
    start=resumeFilm?v.currentTime:0;resumeFilm=false;segmentOnly=false;stopAt=Infinity;if(!start)caption(0);
   } else if(v.ended)start=0;
   entered.add(v);play(v,start);
  }
 });
 steps.forEach((button,index)=>button.onclick=()=>{
  resumeFilm=false;entered.add(visit);stopAll(visit);
  stopAt=times[index+1];segmentOnly=true;caption(index);
  if(reduce){
   play(visit,times[index]+.65,true);
  }else play(visit,times[index]+.04);
 });
 // Starting a chapter, choosing a work or leaving the page stops other playback.
 const watch=new IntersectionObserver(entries=>entries.forEach(e=>{
  const v=e.target;
  if(e.intersectionRatio>=.32){
   if((v===detail||v===visit)&&!entered.has(v)&&!reduce&&!menu.open&&!document.hidden){
    entered.add(v);play(v,0);
   }
  }else if(e.intersectionRatio<.10){if(v===visit)intent++;v.pause()}
 }),{threshold:[0,.09,.32,.65]});
 players.forEach(v=>watch.observe(v));
 phone.addEventListener('change',()=>{
  players.filter(v=>v.dataset.phone&&v.hasAttribute('src')).forEach(v=>{
   const t=v.currentTime, active=!v.paused;
   v.pause();if(v===visit)play(v,t,!active);else{source(v);v.currentTime=t;if(active)play(v,t)}
  });
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll()});
 window.addEventListener('pagehide',()=>stopAll());

 const picks=all('.selection button'), panels=all('.artwork');
 function showWork(index){
  const b=picks[index];
  currentWork=index;
  stopAll();
  panels.forEach((p,i)=>{p.hidden=i!==index;pressed(picks[i],i===index)});
  $('#artTitle').textContent=b.dataset.title;$('#hint').textContent=b.dataset.hint;
  $('#original').setAttribute('href',b.dataset.link);
  compare();reveal(panels[index]);
  const player=$('video',panels[index]);
  if(player&&!reduce)play(player,0);
 }
 picks.forEach((b,i)=>b.onclick=()=>{if(i!==currentWork)showWork(i)});

 const menuButton=$('#menu');
 menuButton.onclick=()=>{stopAll();menu.showModal()};
 menu.addEventListener('click',ev=>{if(ev.target===menu&&ev.clientX<menu.getBoundingClientRect().left)menu.close()});
 function sync(){
  reduce=cap.matches||preference;
  root.classList.toggle('quiet',reduce);
  pressed(motion,reduce);motion.setAttribute('aria-disabled',String(cap.matches));
  motion.title=cap.matches?'기기에서 동작 줄이기 사용 중':reduce?'움직임 켜기':'움직임 줄이기';
  if(reduce)stopAll();
  if(animation){animation.revert();animation=null}
  if(reduce||!window.gsap||!window.ScrollTrigger)return;
  gsap.registerPlugin(ScrollTrigger);
  animation=gsap.context(()=>{
   const tl=gsap.timeline({defaults:{ease:'power2.inOut'}});
   for(const [sel,duration] of [['.front',.45],['.side',.35]]){
    const lines=all('#optical '+sel+' path');
    lines.forEach(p=>{const len=p.getTotalLength()+1;gsap.set(p,{strokeDasharray:len,strokeDashoffset:len})});
    tl.to(lines,{strokeDashoffset:0,duration,clearProps:'strokeDasharray,strokeDashoffset'});
   }
   const scene=$('.macro');
   gsap.fromTo($('.bleed'),{clipPath:'inset(0% 9% 0% 9%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:scene,start:'top 95%',end:'top 38%',scrub:true}});
   gsap.fromTo($('.joint'),{strokeWidth:1},{strokeWidth:3.2,scrollTrigger:{trigger:scene,start:'top 100%',end:'top 76%',scrub:true}});
   gsap.from('.knowledge',{y:25,duration:.65,ease:'power2.out',scrollTrigger:{trigger:'.knowledge',start:'top 91%',once:true},clearProps:'transform'});
  })
 }
 sync();
 motion.onclick=toggleMotion;
 cap.addEventListener('change',sync);
})();
