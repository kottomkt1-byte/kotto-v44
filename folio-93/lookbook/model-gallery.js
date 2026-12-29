import { groups, byId, draftFor, order, arrow, cross, external, media, image, pad, sku, swipe } from './model-looks.js';

const inquiryLink = 'contact.html?service=model-images';
const bigPhoto = p => `<a class="v-enlarge" href="${p.fullSrc}" data-view="${p.id}" aria-label="${p.title} 사진 확대">${image(p)}${cross}</a>`;

function album(p, detail=false) {
  const list = groups.get(sku(p));
  const picks = list.length === 1
    ? `<button class="v-rim" data-view="${p.id}" aria-label="${sku(p)} 안경 확대">${image(p)}</button>`
    : `<div class="v-picks">${list.map(pic=>`<button data-id="${pic.id}" aria-label="${pic.title} 선택" aria-pressed="${pic===p}">${image(pic)}</button>`).join('')}</div>`;
  return `${bigPhoto(p)}
   <div class="v-index"><h3>${sku(p)}</h3><span>사진 ${pad(list.indexOf(p)+1)} / ${pad(list.length)}</span>${detail ? `<button data-collapse aria-label="${sku(p)} 상세 닫기">닫기 ${cross}</button>` : ''}</div>
   ${picks}
   <div class="v-actions"><button data-view="${p.id}">사진 확대 ${cross}</button><button class="v-yellow" data-use="${p.id}">이 사진으로 문의 ${external}</button></div>`;
}
function spread(name) {
  const set=groups.get(name);
  const right=set.find(p=>p.id.split('-')[2]!==set[0].id.split('-')[2]) || set[1];
  return `<button class="v-spread" data-group="${name}" data-type="${set[0].category}" aria-controls="v-detail" aria-expanded="false">
    <span class="v-strip">${image(set[0])}${right?image(right):''}</span>
    <span>${name} <small>${set.length}컷</small>${cross}</span>
  </button>`;
}
export function renderModelGallery() {
  const lead = groups.get(order[0])[0];
  const names = [['all','전체'],['optical','안경테'],['sunglasses','선글라스']];
  return `<section id="model-portfolio" class="v-gallery" aria-labelledby="v-title">
    <div class="v-tabs"><h2 id="v-title" aria-live="polite"><span>제품별 화보</span> <sup>${byId.size}컷</sup></h2><div role="group" aria-label="화보 분류">${names.map(([key,label])=>`<button data-filter="${key}" aria-pressed="${key==='all'}">${label}</button>`).join('')}</div></div>
    <div id="v-album" class="v-album" tabindex="-1" aria-label="선택한 제품의 화보" role="region">${album(lead)}</div>
    <div class="v-collection">${order.map(spread).join('')}<div id="v-detail" class="v-album" tabindex="-1" role="region" aria-label="제품 상세" hidden></div></div>
    <noscript><div class="v-static">${[...byId.values()].map(bigPhoto).join('')}</div></noscript>
    </section>
    <dialog class="v-viewer" aria-label="화보 확대">
      <div class="v-tools"><span id="v-photo-title" aria-live="polite"></span><button aria-label="확대 화면 닫기" class="v-close">${cross}</button></div>
      <div class="v-frame" tabindex="0" role="group" aria-label="확대 사진"><img alt="" draggable="false"><button id="v-retry" class="v-yellow" hidden>원본 다시 불러오기</button></div>
      <div class="v-tools"><div class="v-paging"><button aria-label="이전 사진" data-zoom-step="-1">${arrow}</button><span id="v-photo-count"></span><button aria-label="다음 사진" data-zoom-step="1">${arrow}</button></div>
      <button id="v-zoom">사진 전체 보기</button><button data-use class="v-yellow">이 사진으로 문의 ${external}</button></div>
    </dialog>
    <dialog class="v-inquiry" aria-labelledby="v-ask-h">
      <div class="v-in-head"><h2 id="v-ask-h">제작 문의</h2><button class="v-close" aria-label="문의 창 닫기">${cross}</button></div>
      <figure><img alt=""><figcaption><strong></strong><span></span><button id="v-remove">선택 해제</button></figcaption></figure>
      <div class="v-channels"><button id="v-copy">문의 문구 복사 ${cross}</button>
        <a href="https://open.kakao.com/o/sBj11zAf" target="_blank" rel="noopener noreferrer">카카오톡 열기 ${external}</a>
        <p class="v-hint">복사한 내용을 채팅창에 붙여 넣어 주세요.</p>
        <a id="v-mail" href="mailto:communication@kotto.kr">이메일로 문의 ${external}</a></div>
      <div role="status"></div>
      <textarea aria-label="문의 내용" rows="4" readonly hidden></textarea>
      <a class="v-form" data-contact href="${inquiryLink}">상담 신청서 작성 ${external}</a>
    </dialog>
    <div id="v-notice" role="status" hidden></div>`;
}

export function initModelGallery({gsap,reduced,signal}) {
  const $ = selector=>document.querySelector(selector);
  const $$ = selector=>[...document.querySelectorAll(selector)];
  const lead=$('#v-album'), detail=$('#v-detail'), inquiry=$('.v-inquiry'), viewer=$('.v-viewer');
  const frame=$('.v-frame'), large=$('.v-frame img'), zoom=$('#v-zoom');
  const spreads=$$('.v-spread'), tabs=$$('[data-filter]');
  let selected=null, category='all', viewing, expanded, activeAlbum=lead;
  const albumState = new Map([[lead,groups.get(order[0])[0]]]);
  let drawer, alertTimer, draft, loadSeq=0, anim, returnTop=0;
  const matches = p=>category==='all'||p.category===category;
  const pictures = ()=>order.flatMap(k=>groups.get(k)).filter(matches);
  function notice(message) {
    const el=$('#v-notice');
    clearTimeout(alertTimer);
    el.textContent=message;
    el.hidden=false;
    alertTimer=setTimeout(()=>{el.hidden=true;},3200);
  }
  function select(p) {
    selected=p;
    const link=inquiryLink+(p?'&photo='+encodeURIComponent(p.id):'');
    for(const a of $$('[data-contact]')) a.setAttribute('href', link);
    // Keep only the public photo id on this navigation entry, never a draft.
    const id=p?.id||null;
    if(history.state?.modelPhoto!==id) {
      try{history.replaceState({...history.state,modelPhoto:id},'');}catch{}
    }
  }
  function setAlbum(el,p,animate=false) {
    const prev=albumState.get(el);
    const same=prev && sku(p)===sku(prev);
    albumState.set(el,p);
    if(!same) el.innerHTML=album(p,el===detail);
    else if(p!==prev) {
      const img=el.querySelector('.v-enlarge img');
      img.src=p.src;
      img.alt=p.alt;
      img.parentNode.href=p.fullSrc;
      img.parentNode.setAttribute('aria-label',p.title+' 사진 확대');
      el.querySelectorAll('[data-view]').forEach(item=>item.dataset.view=p.id);
      el.querySelector('[data-use]').dataset.use=p.id;
      const list=groups.get(sku(p));
      el.querySelector('.v-index span').textContent='사진 '+pad(list.indexOf(p)+1)+' / '+pad(list.length);
      el.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===p.id));
    }
    el.classList.toggle('single',groups.get(sku(p)).length===1);
    el.classList.toggle('outfit',p.id.endsWith('-03'));
    if(animate && !reduced.matches && p!==prev) {
      const target=el.querySelector('.v-enlarge');
      const start=anim?.isActive() && anim.targets()[0]===target ? getComputedStyle(target).clipPath : 'inset(0% 0% 100% 0%)';
      anim?.progress(1).kill();
      anim=gsap.fromTo(target,{clipPath:start},{clipPath:'inset(0% 0% 0% 0%)',duration:.24,ease:'power3.out',clearProps:'clipPath'});
    }
  }

  // Only one detail shelf is open. Place it after its row, in DOM and tab order.
  const portrait=matchMedia('(max-width:760px) and (orientation:portrait), (max-aspect-ratio:4/5)');
  const visible=()=>spreads.filter(b=>!b.hidden);
  function positionShelf() {
    if(!expanded)return;
    const list=visible(), n=list.indexOf(expanded);
    const last=!portrait.matches && n%2===0 ? list[n+1]||expanded : expanded;
    if(last.nextElementSibling!==detail) last.after(detail);
  }
  function restore(el,y) {
    window.scrollBy({top:el.getBoundingClientRect().top-y,behavior:'instant'});
  }
  function closeShelf(focus=true) {
    if(!expanded)return;
    const item=expanded;
    item.setAttribute('aria-expanded','false');
    expanded=null;
    detail.hidden=true;
    if(focus) {
      item.focus({preventScroll:true});
      restore(item,Math.min(returnTop,Math.max(0,innerHeight-50)));
    }
    activeAlbum=lead;
    if(focus)requestAnimationFrame(refresh);
  }
  function openShelf(item,keyboard) {
    if(expanded===item){closeShelf();return;}
    const anchor=item.getBoundingClientRect().top;
    closeShelf(false);
    expanded=item;
    returnTop=anchor;
    positionShelf();
    const key=item.dataset.group;
    const p=selected && sku(selected)===key ? selected : groups.get(key)[0];
    setAlbum(detail,p,!keyboard);
    detail.hidden=false;
    detail.setAttribute('aria-label',key+' 제품 상세');
    item.setAttribute('aria-expanded','true');
    activeAlbum=detail;
    refresh();
    restore(item,anchor);
    // Keep the selected product label on screen. Avoid a page-length scroll.
    const offset=detail.getBoundingClientRect().top;
    const label=item.lastElementChild.getBoundingClientRect();
    const inset=Math.max(72,Math.ceil(offset-label.top)+4);
    if(offset>Math.max(inset,innerHeight-detail.offsetHeight-20)){
      window.scrollBy({top:offset-inset,behavior:reduced.matches||keyboard?'instant':'smooth'});
    }
    if(keyboard) detail.querySelector('[data-collapse]').focus({preventScroll:true});
  }
  function refresh() {
    window.ScrollTrigger?.refresh();
  }
  portrait.addEventListener('change',positionShelf,{signal});
  function feature(p,animate=false) {
    closeShelf(false);
    setAlbum(lead,p,animate);
    const title={all:'제품별 화보',optical:'안경테',sunglasses:'선글라스'};
    $('#v-title span').textContent=title[category];
    $('#v-title sup').textContent=pictures().length+'컷';
    tabs.forEach(t=>t.setAttribute('aria-pressed',t.dataset.filter===category));
    spreads.forEach(b=>{b.hidden=b.dataset.group===sku(p)||category!=='all'&&b.dataset.type!==category;});
    const list=visible();
    list.forEach((b,i)=>{
      b.classList.toggle('last-wide',i===list.length-1 && i%2===0);
      b.classList.toggle('alternate',i%4===1 || i%4===2);
    });
    requestAnimationFrame(refresh);
  }
  function filter(key,animate) {
    category=key;
    feature(selected && matches(selected) ? selected : pictures()[0],animate);
  }
  for(const el of [lead,detail]) swipe(el,d=>{
    const current=albumState.get(el);
    const list=groups.get(sku(current));
    if(list.length<2)return;
    const p=list[(list.indexOf(current)+d+list.length)%list.length];
    select(p);
    setAlbum(el,p,true);
  },signal);
  $('.v-collection').addEventListener('keydown',e=>{
    if(expanded && e.key==='Escape' && !viewer.open && !inquiry.open)closeShelf();
  },{signal});

  // Scale from the actual opening crop. The preview stays in place until the
  // larger file is decoded. Zooming and dragging never change the aspect ratio.
  let ratio=1,min=1,max=3,x=0,y=0,openingWidth=0,focusY=0.32;
  const pointers=new Map();
  let drag, pinching=false;
  const clip=(value,a,b)=>Math.min(Math.max(value,a),b);
  function position() {
    const xRange=Math.max(0,(viewing.width*ratio-frame.clientWidth)/2);
    const yRange=Math.max(0,(viewing.height*ratio-frame.clientHeight)/2);
    x=clip(x,-xRange,xRange);y=clip(y,-yRange,yRange);
    large.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px) scale(${ratio})`;
    zoom.textContent=ratio>min+.0001?'사진 전체 보기':'안경 확대';
    frame.classList.toggle('magnified',ratio>min+.0001);
  }
  function fit(full=false) {
    const p=viewing;
    min=Math.min(frame.clientWidth/p.width,frame.clientHeight/p.height);
    max=Math.max(3,openingWidth/p.width*2.1,min*2.5);
    ratio=full?min:Math.min(max,Math.max(min*(frame.clientWidth<640?1.25:1.55),openingWidth/p.width*1.12));
    x=0;y=(.5-focusY)*p.height*ratio;
    position();
  }
  function showPhoto(p,width) {
    viewing=p;
    select(p);
    if(activeAlbum && sku(albumState.get(activeAlbum))===sku(p)) setAlbum(activeAlbum,p);
    const group=groups.get(sku(p));
    const request=++loadSeq;
    $('#v-photo-title').textContent=p.title;
    $('#v-photo-count').textContent='사진 '+pad(group.indexOf(p)+1)+' / '+pad(group.length);
    $('.v-viewer .v-paging').hidden=group.length<2;
    $('.v-viewer [data-use]').dataset.use=p.id;
    $('#v-retry').hidden=true;
    large.alt=p.alt;large.style.width=p.width+'px';large.style.height=p.height+'px';
    large.src=media(p.src);
    openingWidth=width;
    focusY=p.id.endsWith('03') ? .205 : .325;
    if(!viewer.open)viewer.showModal();
    fit();
    const original=new Image();
    original.src=media(p.fullSrc);
    original.decode().then(()=>{
      if(request===loadSeq)large.src=original.src;
    }).catch(()=>{if(request===loadSeq)$('#v-retry').hidden=false;});
  }
  function view(id,source) {
    activeAlbum=source.closest('.v-album');
    const img=source?.querySelector('img') || activeAlbum.querySelector('img');
    const width=Math.max(img.clientWidth,img.clientHeight*.8);
    showPhoto(byId.get(id),width);
  }
  function step(d) {
    const list=groups.get(sku(viewing));
    if(list.length>1) showPhoto(list[(list.indexOf(viewing)+d+list.length)%list.length],0);
  }
  function zoomAt(factor,dx,dy) {
    const next=clip(ratio*factor,min,max);
    x=(x-dx)*next/ratio+dx;
    y=(y-dy)*next/ratio+dy;
    ratio=next;position();
  }
  function local(e) {
    const box=frame.getBoundingClientRect();
    return {x:e.clientX-box.left-box.width/2,y:e.clientY-box.top-box.height/2};
  }
  const distance=()=>{
    const [a,b]=pointers.values();
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  };
  frame.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('button'))return;
    frame.setPointerCapture(e.pointerId);
    const pos=local(e);
    pointers.set(e.pointerId,pos);
    if(pointers.size===2){pinching=true;drag.dist=distance();}
    if(pointers.size===1){pinching=false;drag={...pos,tx:x,ty:y};}
  },{signal});
  frame.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    const pos=local(e);
    pointers.set(e.pointerId,pos);
    if(pointers.size===2){
      const d=distance(),[a,b]=pointers.values();
      zoomAt(d/drag.dist,(a.x+b.x)/2,(a.y+b.y)/2);drag.dist=d;
    }else if(!pinching){
      x=drag.tx+pos.x-drag.x;y=drag.ty+pos.y-drag.y;position();
    }
  },{signal});
  frame.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId),{signal});
  frame.addEventListener('pointerup',e=>{
    if(!pointers.delete(e.pointerId)||pinching)return;
    const pos=local(e),dx=pos.x-drag.x,dy=pos.y-drag.y;
    if(Math.hypot(dx,dy)<6) {
      if(ratio>min+.0001)fit(true);else zoomAt(2,pos.x,pos.y);
    }else if(ratio<=min+.0001&&Math.abs(dx)>48&&Math.abs(dx)>1.5*Math.abs(dy))step(dx<0?1:-1);
  },{signal});
  frame.addEventListener('wheel',e=>{
    if(e.ctrlKey)return;
    e.preventDefault();const pos=local(e);
    zoomAt(Math.exp(-e.deltaY*.0015),pos.x,pos.y);
  },{passive:false,signal});
  zoom.addEventListener('click',()=>fit(ratio>min+.0001),{signal});
  $('#v-retry').addEventListener('click',()=>showPhoto(viewing,openingWidth),{signal});
  window.addEventListener('resize',()=>{if(viewer.open)fit(ratio<=min+.0001);},{signal});
  viewer.addEventListener('close',()=>{if(viewer.open)return;loadSeq++;large.removeAttribute('src');pointers.clear();},{signal});
  viewer.addEventListener('keydown',e=>{
    if(inquiry.open)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
    }
    if(e.key==='+'||e.key==='-'){e.preventDefault();zoomAt(e.key==='+'?1.3:1/1.3,0,0);}
  },{signal});

  function updateInquiry() {
    const figure=inquiry.querySelector('figure');
    figure.hidden=!selected;
    if(selected){
      const [name,cut]=selected.title.split(' · ');
      figure.querySelector('strong').textContent=name;
      figure.querySelector('span').textContent=cut;
      figure.querySelector('img').src=media(selected.src);
      figure.querySelector('img').alt=selected.alt;
    }
    draft=draftFor(selected);
    $('#v-mail').href='mailto:communication@kotto.kr?subject='+encodeURIComponent('모델 이미지 제작 문의')+'&body='+encodeURIComponent(draft);
    inquiry.querySelector('[role=status]').textContent='';
    inquiry.querySelector('textarea').hidden=true;
  }
  const sheet=matchMedia('(max-width: 760px)');
  reduced.addEventListener('change',()=>{
    if(reduced.matches){anim?.progress(1);drawer?.progress(1);}
  },{signal});
  function ask(instant) {
    updateInquiry();
    const wasOpen=inquiry.open;
    if(!wasOpen)inquiry.showModal();
    drawer?.kill();
    if(instant||reduced.matches){gsap.set(inquiry,{clearProps:'transform'});return;}
    if(!wasOpen)gsap.set(inquiry,{xPercent:sheet.matches?0:100,yPercent:sheet.matches?100:0});
    drawer=gsap.to(inquiry,{xPercent:0,yPercent:0,duration:.32,ease:'power3.out',clearProps:'transform'});
  }
  function dismiss(instant) {
    drawer?.kill();
    if(instant||reduced.matches){inquiry.close();return;}
    drawer=gsap.to(inquiry,{xPercent:sheet.matches?0:100,yPercent:sheet.matches?100:0,duration:.24,ease:'power2.inOut',onComplete:()=>inquiry.close()});
  }
  inquiry.addEventListener('cancel',()=>{drawer?.kill();},{signal});
  inquiry.addEventListener('close',()=>{if(inquiry.open)return;gsap.set(inquiry,{clearProps:'transform'});},{signal});
  inquiry.addEventListener('click',e=>{
    if(e.target!==inquiry)return;
    const r=inquiry.getBoundingClientRect();
    if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dismiss(false);
  },{signal});
  $('#v-remove').addEventListener('click',()=>{
    select(null);updateInquiry();$('#v-copy').focus();
  },{signal});
  $('#v-copy').addEventListener('click',async()=>{
    const msg=inquiry.querySelector('[role=status]');
    try {
      await navigator.clipboard.writeText(draft);
      msg.textContent='문의 문구를 복사했습니다.';
    } catch {
      const field=inquiry.querySelector('textarea');
      field.value=draft;field.hidden=false;field.focus();field.select();
      msg.textContent='아래 문구를 직접 복사해 주세요.';
    }
  },{signal});
  document.addEventListener('click',e=>{
    const el=e.target.closest('button,a');
    if(!el)return;
    const data=el.dataset;
    if(data.filter){
      filter(data.filter,e.detail!==0);
      gsap.set('.v-strip img',{clearProps:'clipPath,transform'});
    }
    if(data.group)openShelf(el,e.detail===0);
    if(el.hasAttribute('data-collapse'))closeShelf();
    if(data.id){
      const p=byId.get(data.id);
      select(p);
      setAlbum(el.closest('.v-album'),p,e.detail!==0);
    }
    if(data.view){e.preventDefault();view(data.view,el);}
    if(data.zoomStep)step(Number(data.zoomStep));
    if(data.use || el.hasAttribute('data-ask')){
      e.preventDefault();
      if(data.use)select(byId.get(data.use));
      ask(e.detail===0);
    }
    if(el.classList.contains('v-close')){
      if(el.closest('dialog')===inquiry)dismiss(!e.detail);
      else viewer.close();
    }
  },{signal});
  let returning=byId.get(history.state?.modelPhoto);
  if(returning)select(returning);
  function showLead(p) {
    category='all';
    feature(returning||p);
    returning=null;
  }
  return {view,feature:showLead,notice,destroy:()=>{clearTimeout(alertTimer);anim?.kill();drawer?.kill();loadSeq++;}};
}
