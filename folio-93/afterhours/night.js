(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const page = document.documentElement, story = $('#after-hours');
  const narrow = matchMedia('(max-aspect-ratio:1/1)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const paused = () => reduced.matches || page.classList.contains('paused');
  const covered = () => !!$('dialog[open]') || document.hidden;
  const bound = n => Math.min(1, Math.max(0, n));
  const ease = n => (n=bound(n), n*n*(3-2*n));
  const room = $('.room'), leaf = $('.leaf'), door = $('.doorway');
  const arrival = $('#arrival'), threshold = $('#threshold'), visitor = $('#visitor');
  const advance = $('.advance'), title = $('.headline'), copy = $('.visitor-copy');
  const glass = $('.loupe'), desk = $('.workbench img'), judgement = $('#judgement');
  const films = all('video[data-film]');
  const motionEvents = new Set();
  const trackMotion = animation => {
    if (!animation) return;
    motionEvents.add(animation);
    animation.oncancel = animation.onfinish = () => motionEvents.delete(animation);
  };
  const stopMotion = () => { for (const a of motionEvents) a.cancel(); motionEvents.clear(); };

  // A strand is a curve in the same coordinates as the two glass landscapes.
  // Project it in the doorway's camera so the moving glints follow the bend.
  const canvas = $('.light'), pen = canvas.getContext('2d');
  let width, height, tall, onScreen = false, phase=0, lightFrame, lastTime=0, hover=0, target=0;
  let xShift=0, pointer=0, previousProgress=-1;
  const beads = Array.from({length:220},(_,i)=>({
    seed:(.58+i*.618034)%1, d:Math.sin(i*2.718)*Math.cos(i*.707), k:Math.sin(i*43.127), offset:i*.032
  }));
  function size(){
    width=room.clientWidth; height=room.clientHeight; tall=narrow.matches;
    const scale=Math.min(devicePixelRatio||1, 1840/Math.max(width,height));
    if (pen) {
      canvas.width=width*scale; canvas.height=height*scale;
      pen.setTransform(scale,0,0,scale,0,0);
    }
    door.style.perspective=door.offsetWidth*3.5+'px';
    previousProgress=-1;
  }
  function river(t, strand) {
    const bend=tall?.548+.15*Math.sin(5.9*t)-.27*t*t:.702+.108*Math.sin(5.7*t)-.413*t*t;
    const spread=(tall?.065:.024)+(tall?.38:.17)*Math.pow(t,1.41);
    return width*(bend+strand*spread);
  }
  function draw(time) {
    lightFrame=0;
    if(!onScreen||paused()||covered()||!pen)return;
    const dt=Math.min(.046,(time-lastTime)*.001);
    if(dt<.03){lightFrame=requestAnimationFrame(draw);return}
    lastTime=time;phase+=dt;
    hover+=(target-hover)*.085;xShift+=(pointer-xShift)*.066;
    const x=width*(tall?.548:.702), y=height*(tall?.677:.628), depth=height-y;
    const r=door.offsetHeight*.35;
    leaf.style.transform='rotateY('+(39+hover*19+ease(previousProgress/.53)*48+1.15*Math.sin(phase*.83))+ 'deg)';
    pen.clearRect(0,0,width,height);
    pen.globalCompositeOperation='lighter';
    const fire=pen.createRadialGradient(x,y,0,x,y,r*1.3);
    fire.addColorStop(0,'rgba(255,215,164,'+(.17+.07*Math.cos(phase*1.42)+hover*.15)+')');
    fire.addColorStop(1,'rgba(255,167,103,0)');
    pen.fillStyle=fire;pen.fillRect(x-r*1.31,y-r*1.31,2.62*r,2.62*r);
    const speed=.095*phase+previousProgress*.85;
    for(const [i,b] of beads.entries()){
      const t=1-((b.seed+speed*(1+.18*b.k))%1);
      pen.beginPath();
      if(i<140){
        const lane=b.d*.81 + xShift*.17*t;
        const len=(.003+.024*b.k*b.k)*(1+.47*hover)*(t+.15);
        for(let j=0;j<=4;j++){
          const a=t+len*j/4;
          pen.lineTo(river(a,lane), y+a*depth);
        }
        pen.strokeStyle='rgba(255,230,178,'+(Math.sin(t*Math.PI)*(.53+.26*b.k))+')';
        pen.lineWidth=.5+t*.85;pen.stroke();
      } else {
        const xx=x+b.d*width*.5+Math.sin(b.offset+phase*.41)*8;
        const yy=y+(b.seed-.5)*r*3.7-Math.sin(phase*.37+b.k)*8;
        pen.fillStyle='rgba(255,230,193,'+(.33+.32*Math.sin(i+phase*(.8+b.seed)))+')';
        pen.arc(xx,yy,.48+b.k*b.k*.91,0,Math.PI*2);pen.fill();
      }
    }
    lightFrame=requestAnimationFrame(draw);
  }
  function wake() {
    if (onScreen&&!paused()&&!covered()&&!lightFrame&&pen) lightFrame=requestAnimationFrame(draw);
  }
  arrival.addEventListener('pointermove',e=>{
    pointer=e.clientX/innerWidth-.5;
    const box=door.getBoundingClientRect();
    target=bound(1-Math.hypot((e.clientX-box.x)/box.width-.5,(e.clientY-box.y)/box.height-.5)*.72);
  },{passive:true});
  arrival.addEventListener('pointerleave',()=>pointer=target=0);
  function syncFilms(){
    for (const film of films) {
      const box=film.getBoundingClientRect();
      const disabled=paused() || navigator.connection?.saveData || (tall&&film.parentElement.classList.contains('hinge'));
      const visible=Math.min(innerHeight,box.bottom)-Math.max(0,box.top)>=Math.min(innerHeight,box.height)*.42;
      if(disabled || covered() || !visible || (film.closest('#visitor') && previousProgress<.58)){
        if(!film.paused)film.pause();
        if(disabled)film.classList.remove('on');
      }else if(film.paused&&!film.ended&&!film.error){
        if(!film.hasAttribute('src')){film.muted=true;film.src=film.dataset.film}
        film.play().catch(()=>{});
      }
    }
  }
  films.forEach(v=>{
    v.addEventListener('playing',()=>v.classList.add('on'));
    v.addEventListener('error',()=>v.classList.remove('on'));
  });

  let raf=0;
  function layout(){
    raf=0;
    const fixed=page.classList.contains('walking');
    const range=threshold.offsetHeight-arrival.offsetHeight;
    const top=threshold.getBoundingClientRect().top;
    const p=bound(-top/Math.max(1,range));
    const dayProgress=fixed ? p : bound(-top/arrival.offsetHeight);
    onScreen=top<=innerHeight&&p<.76&&fixed;
    if(p!==previousProgress){
      previousProgress=p;
      const zoom=ease((p-.1)/.63), fade=ease((p-.43)/.28);
      const a=(room.offsetWidth*(tall?.048:.202));
      const b=room.offsetHeight*(tall?.0655:-.0345);
      room.style.transform=fixed?'translate(-50%, -50%) translate('+(-a*zoom)+'px,'+(-b*zoom)+'px) scale('+(1+5.1*zoom*zoom)+')':'';
      title.style.opacity=advance.style.opacity=fixed?1-ease((p-.05)/.23):1;
      title.style.translate=fixed?'0 '+(-5*ease(p/.35))+'svh':'';
      arrival.style.opacity=fixed?1-fade:1;
      arrival.style.pointerEvents=fixed&&fade>.52?'none':'';
      arrival.style.visibility=fixed&&p>=.76?'hidden':'';
      advance.tabIndex=fixed&&p>.3?-1:0;
      copy.style.opacity=fixed?ease((p-.58)/.25):1;
      leaf.style.transform='rotateY('+(39+(fixed?ease(p/.53)*48:0))+'deg)';
    }
    const y=innerHeight*.05;
    const past=s=>$(s).getBoundingClientRect().top<=y;
    const onSample=past('#demos')&&!past('.directions');
    const fitting=onSample&&story.dataset.first==='fit';
    const light=(dayProgress>.59&&!past('#find'))||(past('#showroom')&&!fitting);
    document.body.classList.toggle('on-fit',fitting);
    document.body.classList.toggle('day',light);
    document.body.classList.toggle('ink-right',!tall&&dayProgress>.59&&!past('#judgement'));
    const j=judgement.getBoundingClientRect();
    if(j.top<=innerHeight&&j.bottom>=0){
      const s=bound((innerHeight-j.top)/(innerHeight+j.height));
      judgement.style.setProperty('--cross',paused()?1:ease((s-.105)/.19));
      if(fixed&&innerWidth>=900&&!navigator.connection?.saveData){
        const f=ease((s-.26)/.41);
        glass.style.setProperty('--cx',(49-25*f)+'%');
        glass.style.setProperty('--cy',(27+38*f)+'%');
        glass.style.opacity=ease((s-.11)/.13)*(1-ease((s-.72)/.13));
        if(desk.naturalWidth&&!glass.style.backgroundImage)glass.style.backgroundImage='url("'+desk.currentSrc+'")';
      } else glass.style.opacity=0;
    }
    syncFilms();wake();
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(layout)}
  function preferences(){
    const was=page.classList.contains('walking');
    const enable=!paused()&&innerHeight>=470;
    const y=threshold.getBoundingClientRect().bottom;
    const here=scrollY;
    page.classList.toggle('walking',enable);
    size();
    if(!enable){stopMotion();pen?.clearRect(0,0,width,height)}
    if(was!==enable&&here>0){
      if(y<=0)scrollBy({top:threshold.getBoundingClientRect().bottom-y,behavior:'instant'});
      else if(here>arrival.offsetHeight*.48)scrollTo({top:threshold.offsetHeight-arrival.offsetHeight,behavior:'instant'});
      else scrollTo({top:0,behavior:'instant'});
    }
    layout();
  }
  advance.addEventListener('click',e=>{
    e.preventDefault();
    scrollTo({top:threshold.offsetTop+threshold.offsetHeight-arrival.offsetHeight,behavior:paused()?'instant':'smooth'});
  });
  let quiet=paused();
  new MutationObserver(()=>{if(quiet!==paused()){quiet=paused();preferences()}}).observe(page,{attributes:true,attributeFilter:['class']});
  for(const dialog of all('dialog'))new MutationObserver(schedule).observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',schedule);
  navigator.connection?.addEventListener?.('change',schedule);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',preferences);
  window.addEventListener('pageshow',schedule);
  reduced.addEventListener('change',preferences);
  desk.addEventListener('load',schedule);
  document.fonts.ready.then(schedule);
  document.addEventListener('toggle',schedule,true);
  document.addEventListener('focusin',e=>{
    if(e.target.matches('summary,a,button')&&e.target.matches(':focus-visible')&&e.target.closest('main')&&e.target.getBoundingClientRect().top<$('.mast').offsetHeight){
      e.target.scrollIntoView({block:'center',behavior:'instant'});
    }
  });

  // Only fixed demo ids and an opt-in are carried into the inquiry.
  const samples=all('.design'), buttons=all('[data-design]');
  const fit=$('#fit'), frame=$('#frame'), shots=all('[data-wearer]');
  const include=$('#include'), consult=$('#consult-page');
  const selected=(selector,key,value)=>all(selector).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===value)));
  const remembered=history.state?.kottoAfterHours;
  const choice=remembered||{mode:'fit',spot:'nose',angle:'1',include:false};
  function remember(){
    try {history.replaceState({...history.state,kottoAfterHours:choice},'')}catch{}
  }
  function inquiry(){
    choice.include=include.checked;
    $('#dawn b').textContent=choice.mode==='fit'?'피팅':'안경테';
    consult.href='contact.html?service=website'+(include.checked?'&direction='+choice.mode:'');
    remember();
  }
  function change(mode,animate){
    if(animate&&choice.mode===mode)return;
    stopMotion();
    const next=mode==='frame'?frame:fit;
    choice.mode=next.id;
    story.dataset.first=choice.mode;
    samples.forEach(panel=>panel.hidden=next!==panel);
    selected('[data-design]','design',choice.mode);
    if(animate&&!paused()){
      const from=mode==='frame'?'left':'right';
      trackMotion(next.animate([{clipPath:'inset(0 '+(from==='left'?'0 0 92%':'92% 0 0')+')',opacity:.46},{clipPath:'inset(0)',opacity:1}],{duration:tall?280:530,easing:'cubic-bezier(.2,.71,.22,1)'}));
      trackMotion(next.querySelector('.sample-copy').animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:tall?290:540,easing:'ease-out'}));
    }
    inquiry();schedule();
  }
  buttons.forEach(b=>b.onclick=()=>change(b.dataset.design,true));
  function photos(n){
    const caption=['','정면','근접','화보'][n];
    for(const a of shots){
      const source='afterhours/tf5922-020-'+a.dataset.wearer+'-0'+n+'.webp';
      const img=a.querySelector('img');
      a.href=source;
      if(img.getAttribute('src')!==source)img.src=source;
      img.alt=(a.dataset.wearer==='men'?'남성':'여성')+' 착용 '+caption;
    }
    if(n!=='3')choice.angle=n;
    selected('[data-angle]','angle',choice.angle);remember();
  }
  function focusPoint(point){
    choice.spot=fit.dataset.point=point;
    selected('[data-spot]','spot',point);
    $('#fit .explain').textContent=point==='ear'?'안경다리가 귀 뒤로 이어지는 부분을 살펴봅니다.':'코받침이 닿는 위치를 살펴봅니다.';
    remember();
  }
  all('[data-angle]').forEach(b=>b.onclick=()=>photos(b.dataset.angle));
  all('[data-spot]').forEach(b=>b.onclick=()=>focusPoint(b.dataset.spot));
  samples.forEach(panel=>{
    const enter=panel.querySelector('.show'), extra=panel.querySelector('.inspection');
    function reveal(open,focus){
      choice[panel.id+'Open']=open;
      if(panel===frame)photos(open?choice.angle:'3');
      if(panel===fit)focusPoint(open?choice.spot:'nose');
      panel.classList.toggle('open',open);extra.hidden=!open;
      enter.setAttribute('aria-expanded',String(open));
      if(!open)extra.querySelector('details').open=false;
      if(focus){
        (open?extra.querySelector('[aria-pressed=true]'):enter).focus({preventScroll:true});
        if(tall)panel.scrollIntoView({block:'nearest',behavior:'instant'});
      }
      schedule();
    }
    reveal(!!choice[panel.id+'Open'],false);
    enter.onclick=()=>reveal(true,true);
    panel.querySelector('.return').onclick=()=>reveal(false,true);
  });
  const zoom=$('#enlarge');
  let index,opener;
  function zoomPhoto(i){
    index=i;
    const image=shots[i].querySelector('img').cloneNode();
    image.loading='eager';
    $('#enlarge figure').replaceChildren(image);
  }
  shots.forEach((a,i)=>a.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||!zoom.showModal)return;
    e.preventDefault();opener=a;zoomPhoto(i);zoom.showModal();
  });
  zoom.addEventListener('close',()=>opener?.focus({preventScroll:true}));
  zoom.addEventListener('click',e=>{if(e.target===zoom)zoom.close()});
  $('.close-image').onclick=()=>zoom.close();
  $('.other-photo').onclick=()=>zoomPhoto(1-index);
  zoom.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key))zoomPhoto(1-index)};
  include.checked=choice.include;
  include.onchange=inquiry;
  const examples=[
    ['주차와 길찾기','매장 입구 사진과 주차 위치, 영업시간, 지도를 함께 표시합니다.'],
    ['상담 준비물','평소 쓰시던 안경을 가져오세요. 불편했던 순간도 함께 알려주세요.'],
    ['제품 문의 예시','“TF5922 020을 매장에서 써 보고 싶어요. 재고가 있나요?”']
  ];
  const origins=all('.origins details');
  origins.forEach((d,i)=>d.addEventListener('toggle',()=>{
    if(!d.open)return;
    origins.forEach(o=>{if(o!==d)o.open=false});
    $('.example').open=false;
    $('.example summary').textContent=examples[i][0];
    $('.example p').textContent=examples[i][1];
  }));
  page.classList.add('has-night');
  change(choice.mode,false);preferences();
})();
