/* 고또 20-7. One take shared by the third and fourth questions.
   The first 24 frames come from 02, the next 18 hold her gaze, then 03 starts. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const stage = $('.stage'), film = $('.film'), video = $('video');
  const motion = $('#motion'), menu = $('#menu'), nav = $('#nav');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const automatic = new URLSearchParams(location.search).get('play') === '1';
  const {gsap,ScrollTrigger} = window;
  const clamp = v => Math.max(0,Math.min(1,v));
  const mix = (a,b,v) => a + (b-a)*v;
  const ease = x => (x=clamp(x), x*x*(3-2*x));
  const within = (v,lo,hi) => ease((v-lo)/(hi-lo));
  const gaze = 1.004, step = 1.75;
  const scrollAt = t => clamp((t-.63)/1.62);
  const q = $('.question'), c = $('.consult');
  let portrait, first, second, travelled=1, timeline, trigger;
  let mode='read', position=0, clock=0, visibleTime=0, frame=0;
  let paused=false, lost=false, passed=false, blocked=false;
  let easeInput=false, follower;
  const follow={p:0};
  let hiddenResume=false, priorWidth=0, priorHeight=0, anim;
  const staticMode=()=>still.matches && mode!=='play';
  const label=(button,txt)=>{button.title=txt;button.setAttribute('aria-label',txt)};
  function buttons(){
    const running = !paused && !blocked && !video.paused && !video.ended;
    motion.classList.toggle('running',running);
    label(motion,running?'일시 정지':(paused?'이어서 재생':'처음부터 재생'));
    label(film,mode==='play'&&running?'영상 일시 정지':(paused?'영상 이어서 재생':'의문에서 상담까지 4.75초 재생'));
  }
  // Open and closed typesetting are measured from the same strings. Word
  // groups stay in the DOM at native text resolution while they change rows.
  const rows = [q,c].map((row,i)=> {
    const heads=[...row.querySelectorAll('.open b')];
    const tails=[...[c,q][i].querySelectorAll('.closed b')];
    return heads.map((head,j)=>{
      const el=document.createElement('span');
      el.className='type-run';
      el.setAttribute('aria-hidden','true');
      el.append(...Array.from(head.childNodes,n=>n.cloneNode(true)));
      stage.append(el);
      return {head,tail:tails[j],el};
    });
  });
  const outer=[...document.querySelectorAll('.page>.row')];
  function measure(){
    const base=stage.getBoundingClientRect();
    const box = node=>{const b=node.getBoundingClientRect();
      return {x:b.left-base.left,y:b.top-base.top,w:b.width,h:b.height}};
    const metrics = node=>{
      const b=box(node),s=getComputedStyle(node);
      return {x:b.x+.5*b.w,y:b.y+.5*b.h,px:parseFloat(s.fontSize),
        weight:Number(s.fontWeight),tracking:parseFloat(s.letterSpacing)};
    };
    portrait = getComputedStyle(stage).getPropertyValue('--narrow').trim()==='1';
    first=box($('.question .slot')); second=box($('.consult .slot'));
    travelled=Math.max(1,document.documentElement.scrollHeight-document.documentElement.clientHeight);
    film.style.height=first.h+'px';film.classList.add('mounted');
    for(const row of rows)for(const w of row){
      w.a=metrics(w.head);w.b=metrics(w.tail);
    }
    stage.classList.add('moving');
    if(timeline)timeline.kill();
    const u=rows[0][0].a.px/(portrait?30:54),dial={t:0};
    const aShade=[255,244,248],bShade=[214,143,168];
    function set(w,t,x,y,alpha=1){
      const {a,b,el}=w,s=el.style;
      s.fontSize=mix(a.px,b.px,t)+'px';
      s.letterSpacing=mix(a.tracking,b.tracking,t)+'px';
      s.fontWeight=Math.round(mix(a.weight,b.weight,t));
      s.color='rgb('+aShade.map((v,i)=>Math.round(mix(v,bShade[i],t))).join(',')+')';
      s.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
      s.opacity=alpha;
    }
    // On desktop the outside words move around, not across, the film corners.
    // At the midpoint all five sentences are typeset on uninterrupted lines.
    function desktop(row,bottom,r){
      row.forEach((w,i)=>{
        const {a,b}=w;
        let x,y;
        if(!bottom){
          const hor=[[.50,1],[.43,.84],[.69,1]][i];
          const ver=[[0,.49],[0,.32],[.24,.77]][i];
          x=mix(a.x,b.x,within(r,...hor));
          y=mix(a.y,b.y,within(r,...ver));
        }else{
          const bend=[8,-43,122][i]*u;
          const swing=within(r,i===1 ? .24 : 0,i===2 ? .35 : .54),travel=within(r,.54,1);
          x=mix(a.x+bend*swing,b.x,travel);
          y=mix(a.y,b.y,within(r,0,[.56,.55,.37][i]));
        }
        set(w,within(r,.02,.83),x,y)
      });
    }
    function mobile(row,bottom,r,lift){
      // Keep one lead group on its own side of the picture. The other
      // phrase passes behind the picture as a unit, never as cut glyphs.
      row.forEach((w,i)=>{
        const {a,b}=w,usesOtherSide=bottom?i===0:i!==0;
        let v=within(r,.02,.87),alpha=1,x,y;
        if(usesOtherSide){
          const start=r<.46;
          alpha=start?1-within(r,.02,.43):within(r,.46,.92);
          v=+!start;
          x=start?a.x:b.x+(bottom?-1:1)*24*(1-alpha)*u;
          y=(start?a.y:b.y)+(bottom?1:-1)*(1-alpha)*u*(start?10:6);
        }else{
          v=within(r,0,.60);
          x=mix(a.x,b.x,v);
          y=mix(a.y,b.y,within(r,bottom ? .38 : .15,.95));
        }
        set(w,v,x,y+lift,alpha);
      });
    }
    function compose(t){
      const f=within(t,.04,.96);
      const mid=Math.sin(Math.PI*t)**2,guard=32*Math.sin(Math.PI*t)**1.15;
      const left=mix(first.x,second.x,f),top=mix(first.y,second.y,f);
      film.style.width=mix(first.w,second.w,f)+'px';
      film.style.transform='translate3d('+left+'px,'+top+'px,0)';
      film.style.clipPath=portrait?'none':'inset('+(guard*u)+'px '+(24*mid*u)+'px)';
      const ra=clamp(t/.475),rb=clamp((1-t)/.475);
      const liftA=portrait?mid*19*u:0,liftB=portrait?-mid*37*u:0;
      outer.forEach((el,i)=>el.style.transform='translateY('+(i===2?liftB:liftA)+'px)');
      (portrait?mobile:desktop)(rows[0],false,ra,liftA);
      (portrait?mobile:desktop)(rows[1],true,rb,liftB);
    }
    if(gsap){
      timeline=gsap.timeline({paused:true}).to(dial,{t:1,ease:'none',duration:1,onUpdate:()=>compose(dial.t)});
    }
    anim=t=>{if(timeline)timeline.progress(t);else compose(t)};
    compose(staticMode()?+(position>=.5):within(position,.08,.92));
    focus(visibleTime);
  }

  function focus(t){
    // Reframe only as the shoulder crosses the counter, never during the eye match.
    const start=portrait?6:8;
    const offset=mix(start,portrait?44:41,within(t,step+.28,step+1.13));
    const amount=mix(offset,portrait?34:36,within(t,step+1.38,step+2.4));
    film.style.setProperty('--focal',amount+'%');
  }
  function render(p){
    position=clamp(p);
    const reduced=staticMode();
    anim(reduced?+(position>=.5):within(position,.08,.92));
    film.classList.toggle('last',position>=.5);
    film.classList.toggle('fallback',reduced||lost||blocked);
    if(reduced||lost||blocked)film.classList.remove('shown');
  }
  function setPoint(p){
    const y=Math.round(travelled*clamp(p));
    if(window.scrollY!==y)window.scrollTo({top:y,behavior:'instant'});
    render(p);
  }
  function seek(t){
    if(Math.abs(video.currentTime-t)<.006)return;
    try{video.currentTime=t}catch{}
  }
  function show(t){
    visibleTime=t;
    if(!lost && !blocked && !staticMode() && video.readyState>=2){film.classList.remove('fallback');film.classList.add('shown')}
    focus(t);
  }
  function observe(){
    if(!video.requestVideoFrameCallback)return;
    video.requestVideoFrameCallback((_,m)=>{show(m.mediaTime);observe()});
  }
  const tick=()=>{
    if(paused||video.paused||document.hidden||nav.open)return;
    const t=video.currentTime;
    if(!video.requestVideoFrameCallback||!film.classList.contains('shown'))show(t);
    if(mode==='play'){
      setPoint(scrollAt(t));
    }else if(!passed&&t>=gaze){
      video.pause();if(t>1.2)seek(gaze);buttons();return;
    }
    frame=requestAnimationFrame(tick);
  };
  function run(){
    if(paused||nav.open||lost||document.hidden||staticMode())return;
    blocked=false;
    const id=++clock;
    video.muted=true;
    video.play().then(()=>{
      if(id!==clock||video.paused)return;
      buttons();cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);
    }).catch(error=>{
      if(id!==clock||error.name==='AbortError')return;
      mode='read';blocked=true;render(position);buttons();
    });
  }
  function manual(p){
    render(p);
    if(staticMode()||lost||paused)return;
    if(!passed&&p>=.6){
      passed=true;
      if(video.currentTime<step-.12)seek(step-.08);
      run();
    }else if(passed&&p<.44){
      passed=false;video.pause();seek(gaze);buttons();
    }
  }
  function track(p){
    if(mode!=='read')return;
    if(!easeInput||!gsap||still.matches||paused){manual(p);return}
    if(!follower){
      follow.p=position;
      follower=gsap.quickTo(follow,'p',{duration:portrait ? .22 : .33,ease:'power2.out',
        onUpdate:()=>{if(mode==='read')manual(follow.p)}});
    }
    follower(p);
  }
  function input(){
    easeInput=true;
    if(mode!=='play')return;
    mode='read';passed=video.currentTime>=step;
    if(!paused)manual(window.scrollY/travelled);
  }
  function replay(){
    if(lost){video.load();lost=false}
    follower?.tween.kill();follower=null;easeInput=false;
    mode='play';paused=blocked=passed=false;video.pause();setPoint(0);seek(0);run();
  }
  function toggle(){
    if(!video.paused){paused=true;video.pause();buttons();return}
    if(paused){
      paused=false;
      if(mode==='read'&&position<.44&&video.currentTime>=gaze){replay();return}
      if(mode==='read'&&position>=.6&&!passed){manual(position);return}
      run();
    }else replay();
  }
  function layout(){
    if(!anim)return;
    measure();
    if(mode==='play')setPoint(scrollAt(video.currentTime));
    else render(window.scrollY/travelled);
    trigger?.refresh();
  }
  function suspend(){
    if(!document.hidden&&!nav.open){
      if(hiddenResume){hiddenResume=false;run()}
    }else if(!video.paused){hiddenResume=true;video.pause();buttons()}
  }
  function start(){
    measure();observe();
    if(gsap&&ScrollTrigger){
      gsap.registerPlugin(ScrollTrigger);
      trigger=ScrollTrigger.create({id:'marketing-20-7',trigger:'#story',start:'top top',end:()=>'+='+travelled,
        onUpdate:self=>track(self.progress)});
    }else addEventListener('scroll',()=>{track(scrollY/travelled)},{passive:true});
    const size=new ResizeObserver(()=>{
      if(priorWidth===stage.clientWidth&&priorHeight===stage.clientHeight)return;
      priorWidth=stage.clientWidth;priorHeight=stage.clientHeight;
      layout();
    });
    size.observe(stage);
    document.fonts.ready.then(layout);
    if(automatic&&!still.matches&&!lost)replay();
    else {
      const p=clamp(scrollY/travelled);passed=p>=.6;render(p);
      if(!still.matches){if(passed)seek(step);run()}
    }
  }
  video.addEventListener('ended',()=>{
    if(mode==='play')setPoint(1);
    passed=true;mode='read';buttons();
  });
  video.addEventListener('error',()=>{lost=true;mode='read';film.classList.add('fallback');film.classList.remove('shown');buttons()});
  video.addEventListener('seeked',()=>{
    if(!video.requestVideoFrameCallback||video.paused)show(video.currentTime);
    if(mode==='play'&&video.paused)setPoint(scrollAt(video.currentTime));
  });
  video.addEventListener('playing',buttons);
  video.addEventListener('pause',buttons);
  motion.addEventListener('click',toggle);
  film.addEventListener('click',()=>{if(mode==='play'||paused)toggle();else replay()});
  menu.addEventListener('click',()=>{nav.showModal();suspend()});
  nav.addEventListener('close',suspend);
  nav.addEventListener('click',e=>{if(e.target===nav)nav.close()});
  document.addEventListener('visibilitychange',suspend);
  for(const name of ['wheel','touchmove'])addEventListener(name,input,{passive:true});
  addEventListener('keydown',e=>{
    if(nav.open||e.altKey||e.metaKey||e.ctrlKey)return;
    if(['ArrowUp','ArrowDown','Home','End','PageUp','PageDown',' '].includes(e.key))input();
    if(e.key===' '&&e.target===document.body){e.preventDefault();toggle()}
  });
  still.addEventListener('change',()=>{
    mode='read';paused=passed=false;video.pause();
    follower?.tween.kill();follower=null;
    const at=position;
    layout();setPoint(at);buttons();
    if(!still.matches){seek(position>=.6?step:0);passed=position>=.6;run()}
  });
  if('scrollRestoration' in history&&automatic)history.scrollRestoration='manual';
  if(video.error)lost=true;
  document.fonts.load('500 22px Wanted','의문을').catch(()=>{}).then(start);
})();
