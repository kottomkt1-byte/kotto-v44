import { arrow, cross, external, image, media, pad, sku, stories, swipe } from './model-looks.js';
import { renderModelGallery, initModelGallery } from './model-gallery.js';

export function modelHeader() {
  return `<header class="site-header v-head">
    <a class="v-logo" href="index.html" aria-label="고또마케팅 홈"><svg viewBox="0 0 76 32" aria-hidden="true"><path d="M3 10c-2 9 4 19 14 19 9 0 13-3 16-12 2-6 8-6 10 0 3 9 7 12 16 12 10 0 13-11 14-19C71 0 46 2 38 8 30 2 5 0 3 10Z"/></svg>고또마케팅</a>
    <nav aria-label="화보 메뉴"><a href="#model-portfolio" data-gallery>전체 화보</a><a class="v-ask" data-ask data-contact href="contact.html?service=model-images">제작 문의 ${external}</a>
    <button type="button" class="menu-open" data-menu-open aria-expanded="false" aria-haspopup="dialog" aria-controls="site-menu" aria-label="전체 메뉴 열기"><span class="menu-lines" aria-hidden="true"><i></i><i></i></span></button></nav>
  </header>`;
}

function shot(p, primary = false) {
  return `<button type="button" class="v-shot" data-shot="${p.id}" aria-label="${p.title} 크게 보기">${image(p, primary ? 'hero' : 'lazy')}</button>`;
}
function paging() {
  return `<div class="v-paging"><button data-step="-1" aria-label="이전 제품">${arrow}</button><span class="v-unit">제품</span><span data-counter>01</span><span class="v-sep">/</span>${pad(stories.length)}<button data-step="1" aria-label="다음 제품">${arrow}</button></div>`;
}
export function renderModelImages() {
  const first = stories[0];
  return `<article class="v44">
    <section class="v-cover" data-look="0" aria-label="대표 화보">
      <div class="v-poster">
        <div class="v-photos stage">${first.cover.map(p=>shot(p,true)).join('')}</div>
        <div class="v-headline"><div class="v-mast"><svg role="img" lang="en" aria-label="KOTTO" viewBox="0 0 240 90" preserveAspectRatio="none"><text x="-2" y="88" font-size="100" textLength="241" lengthAdjust="spacingAndGlyphs">KOTTO</text></svg></div>
        <h1 id="mi-title">안경테·선글라스<br>모델 이미지 제작</h1></div>
        <div class="v-rail"><button class="v-yellow" id="compare" aria-controls="v-compare" aria-expanded="false"><span>착용 비교</span>${cross}</button>
        <span class="v-sku" data-sku>${sku(first.cover[0])}</span>${paging()}</div>
      </div>
      <div id="v-compare" hidden>
        <div class="v-comp-top"><h2>착용 비교</h2><button id="back-cover">표지로 ${cross}</button></div>
        <div class="v-pair">${first.close.map(p=>shot(p)).join('')}<i class="v-seam" aria-hidden="true"></i></div>
        <div class="v-comp-bottom"><span data-sku>${sku(first.cover[0])}</span>${paging()}</div>
      </div>
      <div class="v-doors" aria-hidden="true" hidden><i></i><i></i></div>
      <div class="v-status" role="status" hidden></div>
      <div class="v-live" role="status" aria-atomic="true"></div>
    </section>
    <section class="v-proof" id="mi-approach" aria-label="제작과 검수">
      <i class="v-bridge" aria-hidden="true"></i>
      <div class="v-paper">
        <span class="v-reference" data-sku>${sku(first.cover[0])}</span>
        <div class="v-claims">
          <p>안경테 모양이 실제 제품과 같은지 <strong>안경사가 직접 검수합니다.</strong></p>
          <p>자체 개발한 프로그램으로 <br>모델 착용 이미지를 만듭니다.</p>
        </div>
        <a data-portfolio href="#model-portfolio">전체 화보 ${arrow}</a>
      </div>
      <div class="v-proof-photo">${shot(first.close[0])}</div>
    </section>
    ${renderModelGallery()}
    <footer class="v-footer"><div><a class="v-sign" href="index.html" aria-label="고또마케팅 홈">KOTTO</a>
      <button data-ask>제작 문의 ${external}</button><button data-top>맨 위로 ${arrow}</button></div>
      <div class="v-legal"><p>세모기획 · 대표 고강일 · 사업자등록번호 791-07-02592<br>경기도 남양주시 순화궁로 249 파라곤스퀘어 M동 1528호</p>
      <nav aria-label="사이트 안내"><a href="services.html">전체 서비스</a><a data-contact href="contact.html?service=model-images">상담 신청서</a><a href="location.html">오시는 길</a></nav></div>
    </footer>
  </article>`;
}

export function initModelImages({gsap,ScrollTrigger,reduced}) {
  const root = document.querySelector('.v44');
  if (!root) return () => {};
  const $ = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const cover = $('.v-cover'), poster = $('.v-poster'), comparison = $('#v-compare');
  const doors = $('.v-doors'), header = document.querySelector('.v-head');
  const mobile = matchMedia('(max-width: 760px) and (orientation: portrait), (max-aspect-ratio: 4/5)');
  const events=new AbortController(), {signal}=events;
  const gallery=initModelGallery({gsap,reduced,signal});
  const first=all('.v-photos .v-shot'), second=all('.v-pair .v-shot');
  const proof=$('.v-proof'), collection=$('#model-portfolio');
  const wrap=i=>(i+stories.length)%stories.length;
  const swapMark=document.createElement('span');
  swapMark.className='v-swap';
  swapMark.innerHTML='사진 바꾸기 <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 8h19l-5-5M22 16H3l5 5"/></svg>';
  first[1].append(swapMark);
  const leaves=[...doors.children], status=$('.v-status');
  const seam=$('.v-seam');
  const focusFrame=document.createElement('span');
  focusFrame.className='v-focus';
  focusFrame.append(second[0].querySelector('img'));
  second[0].append(focusFrame);
  let open, turn, morph, swap, loadingTimer;
  let revision=0, visited=false, ready=false;
  let shown={index:0,comparing:false,swapped:false}, target=shown;

  function photos(s) {
    const story=stories[s.index];
    const reversed=mobile.matches && Boolean(story.portraitFirst)!==s.swapped;
    const order=reversed?[1,0]:[0,1];
    return {story, order, cover:order.map(i=>story.cover[i]), pair:order.map(i=>story.close[i])};
  }
  function replace(el,p,small=false) {
    const img=el.querySelector('img');
    if(el.dataset.shot!==p.id){
      img.src=media(p.src);
      img.alt=p.alt;
      el.dataset.shot=p.id;
    }
    el.setAttribute('aria-label',p.title+(small?' 대표 사진으로 바꾸기':' 크게 보기'));
  }
  function render(s,updateLead=true) {
    const group=photos(s);
    const {story, order}=group;
    const label=sku(story.cover[0]);
    cover.dataset.look=s.index;
    cover.classList.toggle('swapped',mobile.matches && !!order[0]);
    $('#compare span').textContent=$('.v-comp-top h2').textContent=story.compare;
    for(const i of [0,1]) {
      replace(first[i],group.cover[i],mobile.matches && i===1);
      replace(second[i],group.pair[i]);
      const positions=story.positions[order[i]];
      ['scale','x','y','mscale','mx','my'].forEach((key,j)=>{
        second[i].style.setProperty('--'+key,positions[j]+'%');
      });
    }
    const close=group.pair.find(p=>!p.id.endsWith('-03')) || group.pair[0];
    replace($('.v-proof-photo .v-shot'),close);
    proof.dataset.look=s.index;
    all('[data-sku]').forEach(el=>el.textContent=label);
    all('[data-counter]').forEach(el=>el.textContent=pad(s.index+1));
    if(updateLead)gallery.feature(group.cover[0]);
  }
  function activate(s,moveFocus=false) {
    const {story}=photos(s);
    const inside=cover.contains(document.activeElement) || header.contains(document.activeElement);
    header.hidden=s.comparing;
    poster.inert=s.comparing;
    comparison.inert=!s.comparing;
    $('#compare').setAttribute('aria-expanded',s.comparing);
    $('.v-live').textContent=sku(story.cover[0])+' '+(s.comparing?story.compare:'대표 화보')+' '+(s.index+1)+' / '+stories.length;
    if(moveFocus && inside) $(s.comparing?'#back-cover':'#compare').focus({preventScroll:true});
  }
  function finishComparison(s) {
    poster.hidden=s.comparing;
    comparison.hidden=!s.comparing;
  }
  const compareParts=[$('.v-comp-top'),$('.v-comp-bottom'),...second,seam,focusFrame];
  function clearComparison(){
    morph?.kill();
    morph=null;
    gsap.set(compareParts,{clearProps:'clipPath,transform,opacity'});
  }
  // The primary model stays visible as the second image and the two rails open.
  // The same timeline plays backwards, even if the reveal hasn't finished.
  function compareTo(s,instant) {
    comparison.hidden=poster.hidden=false;
    if(instant) {
      clearComparison();
      finishComparison(s);
    } else {
      if(!morph){
        const vertical=mobile.matches;
        const bounds=second[0].getBoundingClientRect();
        const delta=vertical?0:first[0].offsetWidth-bounds.width;
        // Match the visible area of an object-fit cover to the comparison crop.
        // Move a wrapper so the image's aspect ratio and optical anchors never change.
        function pictureBox(img){
          const r=img.getBoundingClientRect();
          const pos=getComputedStyle(img).objectPosition.split(' ').map(n=>parseFloat(n)/100);
          const w=Math.max(r.width,r.height*1122/1402), h=w*1402/1122;
          return {x:r.x+(r.width-w)*pos[0],y:r.y+(r.height-h)*pos[1],w};
        }
        const from=pictureBox(first[0].querySelector('img'));
        const to=pictureBox(focusFrame.firstElementChild);
        const scale=from.w/to.w;
        const anchor=first[0].dataset.shot===second[0].dataset.shot ? {
          scale, x:from.x-bounds.x-(to.x-bounds.x)*scale,
          y:from.y-bounds.y-(to.y-bounds.y)*scale
        } : {scale:1.065,x:0,y:0};
        const closed=vertical?'inset(100% 0% 0% 0%)':'inset(0% 100% 0% 0%)';
        const full='inset(0% 0% 0% 0%)';
        morph=gsap.timeline({paused:true,defaults:{ease:'power3.out',duration:.32},
          onComplete:()=>{poster.hidden=true;},
          onReverseComplete:()=>{comparison.hidden=true;}
        }).addLabel('frame')
          .fromTo(focusFrame,anchor,{x:0,y:0,scale:1},'frame')
          .fromTo($('.v-comp-top'),{yPercent:-102},{yPercent:0,duration:.24},'frame')
          .fromTo($('.v-comp-bottom'),{yPercent:102},{yPercent:0,duration:.24},'frame')
          .fromTo(seam,{x:delta,scaleX:vertical?0:1,scaleY:vertical?1:0},{x:0,scaleX:1,scaleY:1},'frame')
          .fromTo(second[0],{clipPath:'inset(0% '+(-delta/bounds.width*100)+'% 0% 0%)'},
            {clipPath:full},'frame')
          .fromTo(second[1],{clipPath:closed},{clipPath:full},'frame');
        if(!s.comparing)morph.progress(1,true);
      }
      if(s.comparing)morph.play();else morph.reverse();
    }
    activate(s,true);
    shown=s;
  }

  // A thumbnail swap is a local wipe. No page-wide shutter or double exposure.
  function swapTo(s,instant) {
    clearComparison();
    const old=instant?[]:first.map(el=>{
      const still=document.createElement('span');
      const copy=el.firstElementChild.cloneNode();
      const style=getComputedStyle(el.firstElementChild);
      copy.style.objectPosition=style.objectPosition;
      copy.style.scale=style.scale;
      copy.style.transformOrigin=style.transformOrigin;
      still.append(copy);
      still.setAttribute('aria-hidden','true');
      still.className='v-old';
      el.append(still);
      return still;
    });
    render(s);
    shown=s;
    activate(s);
    if(old.length)swap=gsap.to(old,{
      yPercent:i=>i?102:-102,duration:.32,ease:'power3.out',onComplete:()=>old.forEach(el=>el.remove())});
  }
  function endOpening(){
    ready=true;
    if(open){open.progress(1).kill();open=null;}
  }
  function clearDoors() {
    doors.hidden=true;
    gsap.set(leaves,{clearProps:'transform,clipPath'});
  }
  function refreshCrop() {
    if(morph) {
      clearComparison();
      finishComparison(shown);
    }
  }
  window.addEventListener('resize',refreshCrop,{signal});
  function settle() {
    revision++;
    endOpening();
    showStatus();
    target=shown;
    turn?.kill();
    swap?.kill();
    all('.v-old').forEach(el=>el.remove());
    clearComparison();
    clearDoors();
    render(shown,false);
    finishComparison(shown);
    activate(shown);
  }
  function showStatus(msg=''){
    clearTimeout(loadingTimer);
    status.hidden=!msg;
    status.textContent=msg;
  }
  function productTo(s,instant,back) {
    const commit=()=>{
      clearComparison();
      render(s);
      finishComparison(s);
      activate(s,shown.comparing!==s.comparing);
      shown=s;
    };
    if(instant){turn?.kill();clearDoors();commit();return;}
    const direction=back?-1:1;
    if(doors.hidden){
      doors.hidden=false;
      gsap.set(leaves,{xPercent:i=>direction*(i?100:-100)});
    }
    // Each leaf stays in its own half. The closing edge is a fine yellow rule.
    const clip=()=>leaves.forEach((el,i)=>{
      const d=Number(gsap.getProperty(el,'xPercent'));
      const hidden=Math.max(0,i?-d:d);
      el.style.clipPath=i?'inset(0 0 0 '+hidden+'%)':'inset(0 '+hidden+'% 0 0)';
    });
    doors.classList.toggle('reverse',back);
    clip();
    turn?.kill();
    turn=gsap.timeline({onUpdate:clip,onComplete:clearDoors})
      .addLabel('close').to(leaves,{xPercent:0,duration:.12,ease:'power2.inOut'},'close')
      .addLabel('exchange').call(commit,[],'exchange')
      .addLabel('open').to(leaves,{xPercent:i=>direction*(i?100:-100),duration:.12,ease:'power3.out'},'open');
  }

  // Decode the next pair with the current product still visible. A newer intent
  // supersedes a slow response. Never hold the shutters closed over a request.
  function load(p) {
    const img=new Image();
    img.src=media(p.src);
    return img.decode();
  }
  async function change(type,dir=1,instant=false) {
    endOpening();
    const id=++revision;
    const s={...target};
    if(type==='step'){s.index=wrap(s.index+dir);s.swapped=false;}
    if(type==='compare')s.comparing=!s.comparing;
    if(type==='swap')s.swapped=!s.swapped;
    target=s;
    showStatus();
    if(turn?.isActive()) {
      turn.kill();
      turn=gsap.to(leaves,{xPercent:i=>i?100:-100,duration:.12,ease:'power3.out',onComplete:clearDoors});
    }
    if(s.index===shown.index && s.comparing===shown.comparing && s.swapped===shown.swapped)return;
    const group=photos(s);
    loadingTimer=setTimeout(()=>showStatus('사진을 불러오는 중입니다.'),400);
    try{
      await Promise.all((s.comparing?group.pair:group.cover).map(load));
    } catch {
      if(id!==revision)return;
      target=shown;
      showStatus('사진을 불러오지 못했습니다. 다시 시도해 주세요.');
      return;
    }
    if(id!==revision)return;
    showStatus();
    swap?.kill();
    all('.v-old').forEach(el=>el.remove());
    const fast=instant||reduced.matches;
    if(s.index!==shown.index)productTo(s,fast,dir<0);
    else if(s.comparing!==shown.comparing)compareTo(s,fast);
    else swapTo(s,fast);
  }

  root.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const keyboard=e.detail===0;
    if(btn.hasAttribute('data-step'))change('step',Number(btn.dataset.step),keyboard);
    if(btn.id==='compare'||btn.id==='back-cover')change('compare',1,keyboard);
    if(btn.hasAttribute('data-shot')){
      if(mobile.matches && btn===first[1])change('swap',1,keyboard);
      else gallery.view(btn.dataset.shot,btn);
    }
    if(btn.hasAttribute('data-top')){
      if(target.comparing)change('compare',1,true);
      if(location.hash==='#model-portfolio')history.replaceState(history.state,'',location.pathname+location.search);
      document.getElementById('main').focus({preventScroll:true});
      window.scrollTo({top:0,behavior:reduced.matches||keyboard?'instant':'smooth'});
    }
  },{signal});
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
    if(cover.getBoundingClientRect().bottom<innerHeight*.45)return;
    if(e.key==='Escape'&&target.comparing)change('compare',1,true);
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();change('step',e.key==='ArrowRight'?1:-1,true);
    }
  },{signal});
  swipe(cover,d=>change('step',d),signal);
  mobile.addEventListener('change',settle,{signal});
  window.addEventListener('pageshow',e=>{if(e.persisted)settle();},{signal});
  for(const event of ['pointerdown','keydown','wheel','touchstart','scroll']){
    window.addEventListener(event,endOpening,{signal,once:true,passive:true});
  }
  try{visited=sessionStorage.getItem('v44-look-enter');sessionStorage.setItem('v44-look-enter','1');}catch{}
  render(shown);
  activate(shown);
  if(!visited && !reduced.matches && !location.hash && !scrollY){
    const mask=mobile.matches?'inset(0% 50% 0% 50%)':'inset(0% 45% 0% 55%)';
    open=gsap.timeline({paused:true}).addLabel('spread')
      .fromTo($('.v-photos'),{clipPath:mask},{clipPath:'inset(0% 0% 0% 0%)',duration:.48,ease:'power3.out',clearProps:'clipPath'},'spread')
      .fromTo($('.v-mast svg'),{yPercent:106},{yPercent:0,duration:.24,ease:'power3.out',clearProps:'transform'},'spread+=0.42');
    Promise.race([Promise.allSettled(first.map(b=>b.firstElementChild.decode())),new Promise(r=>setTimeout(r,450))])
      .then(()=>{if(!ready)open?.play();});
  }
  // Reserve the space used by the proof and filters instead of assuming
  // that a fixed photograph height fits on every browser or in every font.
  const tabs=$('.v-tabs'), lead=$('#v-album');
  function measure() {
    const direct=root.classList.contains('v-direct');
    const height=direct?proof.offsetHeight:0;
    const room=height+lead.getBoundingClientRect().top-collection.getBoundingClientRect().top;
    collection.style.scrollMarginTop=height+'px';
    root.style.setProperty('--v-header',Math.ceil(room)+'px');
  }
  function compact(yes) {
    root.classList.toggle('v-direct',yes);
    measure();
    // A synchronous refresh during the return scroll can interrupt native smooth scrolling.
    ScrollTrigger.refresh(!yes);
  }
  const sizes=new ResizeObserver(measure);
  sizes.observe(proof);
  sizes.observe(tabs);
  function jump(e) {
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    if(e.currentTarget.hasAttribute('data-gallery'))compact(true);
    measure();
    collection.scrollIntoView({behavior:reduced.matches||!e.detail?'instant':'smooth',block:'start'});
    collection.setAttribute('tabindex','-1');
    collection.focus({preventScroll:true});
    history.replaceState(history.state,'','#model-portfolio');
  }
  header.querySelector('[data-gallery]').addEventListener('click',jump,{signal});
  $('[data-portfolio]').addEventListener('click',jump,{signal});
  let passed=false;
  window.addEventListener('scroll',()=>{
    if(scrollY>cover.offsetHeight*.6)passed=true;
    if(passed && scrollY<cover.offsetHeight*.27){
      passed=false;
      if(root.classList.contains('v-direct'))compact(false);
    }
  },{passive:true,signal});
  window.addEventListener('resize',measure,{signal});
  measure();
  if(location.hash==='#model-portfolio'&&!scrollY){
    compact(true);
    document.fonts.ready.then(()=>collection.scrollIntoView({block:'start'}));
  }

  let mm;
  function motion() {
    mm?.revert();
    if(reduced.matches)return;
    mm=gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)',()=>{
      const reveals=all('.v-strip').map(strip=>gsap.timeline({scrollTrigger:{
        trigger:strip,start:'top 96%',once:true,invalidateOnRefresh:true
      }}).fromTo(strip.querySelectorAll('img'),{
        clipPath:i=>'inset('+(i?'100% 0% 0% 0%':'0% 0% 100% 0%')+')',scale:1.065
      },{clipPath:'inset(0% 0% 0% 0%)',scale:1,duration:.48,ease:'power3.out',clearProps:'clipPath,transform'}));
      const reveal=()=>reveals.forEach(tl=>tl.progress(1));
      collection.addEventListener('focusin',reveal,{signal});
      return ()=>collection.removeEventListener('focusin',reveal);
    });
    mm.add('(min-width:761px) and (min-aspect-ratio:4/5) and (prefers-reduced-motion:no-preference)',()=>{
      const paper=$('.v-paper'), photo=$('.v-proof-photo');
      gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
        trigger:proof,start:'top bottom',end:'top 24%',scrub:true,invalidateOnRefresh:true
      }}).addLabel('rule')
        .fromTo($('.v-bridge'),{scaleX:0,transformOrigin:'100% 50%'},{scaleX:1,duration:.15},'rule')
        .addLabel('exam')
        .fromTo(paper,{clipPath:'inset(0% 0% 99.5% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.65},'exam')
        .fromTo(photo,{clipPath:'inset(0% 0% 0% 100%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.48},'exam')
        .fromTo(photo.querySelector('button'),{scale:1.12},{scale:1,duration:.85},'exam');
    });
    mm.add('(max-width:760px) and (orientation:portrait), (max-aspect-ratio:4/5)',()=>{
      gsap.fromTo($('.v-proof-photo'),{clipPath:'inset(0 0 0 100%)'},{
        clipPath:'inset(0 0 0 0%)',duration:.48,ease:'power3.out',clearProps:'clipPath',
        scrollTrigger:{trigger:proof,start:'top 78%',once:true}
      });
    });
  }
  motion();
  reduced.addEventListener('change',()=>{settle();motion();},{signal});
  document.fonts.ready.then(()=>{measure();ScrollTrigger.refresh();});
  return ()=>{events.abort();revision++;clearTimeout(loadingTimer);sizes.disconnect();
    for(const tl of [open,turn,swap,morph])tl?.kill();
    mm?.revert();gallery.destroy();};
}
