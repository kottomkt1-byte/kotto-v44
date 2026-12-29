import {byId, image, media, stories, arrow} from './model-looks.js?v=3';

// The bridge and trace share the original thumbnail's 900 × 1125 coordinate space.
// These are illustration paths for the cover photographs, not measurement data.
const traces={
 'tf1380-01a-women-02':[311,355,634,'M126 351 C155 333 220 325 254 330 Q274 332 292 346 L328 341 C337 337 342 317 385 309 Q444 295 516 304 L539 308 L535 335 Q526 335 525 350 C519 406 518 448 491 460 Q468 475 409 474 C353 471 349 427 326 371 Q321 363 306 367 Q302 367 300 375 C296 419 284 462 266 478 C243 493 187 497 169 480 C154 469 145 414 139 392 Q137 382 126 380Z'],
 'tf1380-01a-men-01':[326,247,459,'M197 266 Q234 241 290 238 Q305 237 311 243 L341 236 Q363 199 462 197 L482 198 L479 218 Q467 219 469 235 C468 296 460 310 420 316 C378 326 360 302 339 256 Q332 252 321 260 Q316 320 301 338 Q286 354 248 351 Q221 350 207 289 L199 287Z'],
 'tf1387-52f-men-02':[402,379,625,'M195 361 Q234 344 301 341 C372 336 372 383 424 360 C458 314 524 305 614 303 L621 352 Q605 354 604 394 C602 446 584 459 525 465 Q456 476 428 397 Q417 387 400 394 C390 457 380 491 308 492 C248 496 241 467 211 414 L202 410Z'],
 'tf1387-52f-women-02':[545,383,611,'M328 350 Q414 325 487 349 C523 354 532 385 563 363 Q611 301 732 313 L734 358 C705 384 716 441 678 458 Q595 493 567 401 Q557 388 534 396 C519 442 521 490 445 487 C386 486 380 451 349 402 L336 397Z'],
 'tf5922-020-women-02':[406,389,621,'M194 380 Q324 351 378 383 L433 381 Q461 347 607 357 L608 380 L595 385 C589 442 590 492 503 489 C449 486 444 451 427 399 L389 402 C382 471 366 501 309 503 C231 505 233 458 218 409 L196 410Z'],
 'tf5922-020-men-02':[398,374,550,'M207 375 Q313 336 366 366 L419 362 Q449 327 589 334 L587 357 L576 359 C572 430 567 459 500 461 Q445 464 418 378 L386 383 Q384 478 310 480 C245 481 249 444 222 403 L211 399Z'],
 'tf1289-01a-women-02':[320,342,553,'M142 365 Q218 308 275 319 Q292 323 297 332 Q318 320 345 321 Q357 269 516 269 L520 300 C507 308 531 389 474 416 C401 447 362 409 346 354 Q328 349 305 365 Q294 455 261 464 C187 501 175 427 154 387 L143 384Z'],
 'tf6032-001-women-01':[463,300,505,'M297 284 Q399 270 445 291 L480 289 Q519 271 632 281 L630 304 L615 313 C596 365 616 383 533 381 Q495 381 478 311 L450 312 Q440 380 390 381 C323 385 332 366 314 309 L298 303Z'],
 'tf6032-001-women-02':[560,371,501,'M360 371 Q500 331 532 360 L581 354 Q633 324 746 336 L748 362 Q735 367 724 408 Q719 466 645 462 C604 460 595 412 575 378 L546 383 C525 444 534 481 452 481 Q392 482 378 401 L361 394Z']
};

const proofImage=stories[0].close[0];
export function frontMatter(){
  return `<div class="v-opening" aria-hidden="true" hidden>${stories[0].close.map(p=>`<img alt="" src="${p.src}" fetchpriority="high">`).join('')}</div>`;
}
export function rimArtwork(){
  return `<svg class="v-outline" viewBox="0 0 900 1125" fill="none" aria-hidden="true"><path d="${traces[proofImage.id][3]}" vector-effect="non-scaling-stroke"/></svg>`;
}
export function proofSetup(photo,gsap){
  const shot=photo.querySelector('.v-shot'),path=shot.querySelector('path');
  let pulse, current;
  function size(){
    if(!current)return;
    const [x,y,w]=traces[current];
    const px=shot.clientWidth,py=shot.clientHeight;
    if(!px||!py)return;
    const cx=px*(x>470?.55:.45);
    const scale=Math.max(px/w,py/1100,cx/x,(px-cx)/(900-x));
    const left=Math.min(0,Math.max(px-900*scale,cx-x*scale));
    const top=Math.min(0,Math.max(py-1125*scale,py*.408-y*scale));
    shot.style.setProperty('--photo-w',900*scale+'px');
    shot.style.setProperty('--photo-x',left+'px');
    shot.style.setProperty('--photo-y',top+'px');
  }
  const observer=new ResizeObserver(size);
  observer.observe(shot);
  function reset(){
    pulse?.kill();
    gsap.set(path,{opacity:0,clearProps:'strokeDasharray,strokeDashoffset'});
  }
  function set(p){
    if(current===p.id)return;
    reset();
    current=p.id;
    path.setAttribute('d',traces[p.id][3]);
    size();
  }
  function draw(){
    if(!window.DrawSVGPlugin||!photo.offsetWidth)return;
    reset();
    pulse=gsap.timeline().fromTo(path,{drawSVG:'0% 0%',opacity:1},
      {drawSVG:'0% 100%',duration:.88,ease:'power2.inOut'})
      .to(path,{opacity:0,duration:.46,ease:'sine.out'},'+=1.15');
  }
  return {set,draw,reset,destroy(){reset();observer.disconnect();}};
}

// A single uniform transform keeps both hinges and the bridge in proportion.
// The last frame is calculated from the live picture, including object-fit.
export function aperture({gsap,cover,mobile,signal}){
  const layer=cover.querySelector('.v-opening');
  const [a,b]=layer.children;
  const title=cover.querySelector('.v-mast svg');
  const second=cover.querySelector('.v-photos .v-shot:nth-child(2) img');
  let clock,sequence=0;
  function end(){
    sequence++;
    clock?.kill();clock=null;
    layer.hidden=true;
    cover.classList.remove('in-motion');
    gsap.set(title,{clearProps:'transform'});
  }
  async function play(){
    const key=++sequence;
    const w=cover.offsetWidth,h=cover.offsetHeight,vertical=mobile.matches;
    const cy=vertical?.277*h:.38*h,cx=w*.45;
    const s=Math.max(w/(vertical?530:684),cx/310,cy/350,(h-cy)/756);
    const place=(img,anchorX,anchorY,scale,angle)=>{
      gsap.set(img,{transformOrigin:anchorX+'px '+anchorY+'px',x:cx-anchorX,y:cy-anchorY,scale,rotation:angle});
    };
    gsap.set(a,{visibility:'visible'});
    place(a,311,355,s*1.094,0);
    place(b,326,247,s*1.47,6.6);
    gsap.set(b,{visibility:'hidden'});
    gsap.set(layer,{clipPath:'inset(0% 0% 0% 0%)'});
    layer.hidden=false;
    cover.classList.add('in-motion');
    gsap.set(title,{yPercent:108});
    // Share the poster's two high-priority resources. A delayed image must not
    // obstruct the navigation or hold a view transition over a loading screen.
    const gate=Promise.all([a.decode(),b.decode(),document.fonts.load('400 32px VAnton')]).then(()=>true,()=>false);
    if(document.activeViewTransition)await document.activeViewTransition.finished.catch(()=>{});
    const ready=await Promise.race([gate,new Promise(r=>setTimeout(()=>r(false),1300))]);
    if(key!==sequence)return;
    if(!ready){end();return;}
    const outer=cover.getBoundingClientRect(),box=second.getBoundingClientRect();
    const dx=box.x-outer.x,dy=box.y-outer.y;
    const [ox,oy]=getComputedStyle(second).objectPosition.split(' ').map(v=>parseFloat(v)/100);
    const z=Math.max(box.width/900,box.height/1125);
    const x=dx+(box.width-900*z)*ox+326*(z-1);
    const y=dy+(box.height-1125*z)*oy+247*(z-1);
    const clip=`inset(${dy}px 0px 0px ${dx}px)`;
    clock=gsap.timeline({onComplete:end})
      .addLabel('cut',.51).addLabel('open',.84)
      .to(a,{scale:s,duration:.51,ease:'sine.out'},0)
      .set(b,{visibility:'visible'},'cut').set(a,{visibility:'hidden'},'cut')
      .to(b,{rotation:0,x,y,scale:z,duration:.68,ease:'power3.inOut'},'open')
      .to(layer,{clipPath:clip,duration:.68,ease:'power3.inOut'},'open')
      .to(title,{yPercent:0,duration:.34,ease:'power3.out'},'open+=.39');
  }
  for(const type of ['pointerdown','touchstart','keydown','wheel','scroll','resize','pagehide']){
    window.addEventListener(type,()=>{if(!layer.hidden)end();},{passive:true,signal});
  }
  return {play,end};
}

// The title is a window into the next photograph. The photo isn't stretched
// when the masthead switches between a phone and a landscape spread.
export function letterpress(node,p,gsap,dir,commit,finish,header){
  const [x,y]=traces[p.id];
  const w=node.parentElement.offsetWidth,h=node.parentElement.offsetHeight;
  const scale=Math.max(w/630,w*.5/x,w*.5/(900-x),h*.36/y);
  const word=node.firstElementChild;
  word.style.setProperty('--picture',`url("${new URL(media(p.src),document.baseURI).href}")`);
  word.style.backgroundSize=`${900*scale}px ${1125*scale}px`;
  word.style.backgroundPosition=`${w*.5-x*scale}px ${h*.5-y*scale}px`;
  node.hidden=false;
  return gsap.timeline({onComplete:finish})
    .fromTo(node,{yPercent:dir*101},{yPercent:0,duration:.215,ease:'power2.inOut'},0)
    .fromTo(word,{scale:.92},{scale:1.06,duration:.53,ease:'sine.inOut'},0)
    .call(()=>header.classList.add('on-yellow'),[],dir>0?.15:.069)
    .call(commit,[],.218)
    .call(()=>header.classList.remove('on-yellow'),[],dir>0?.462:.373)
    .to(node,{yPercent:-dir*101,duration:.225,ease:'power3.inOut'},.306);
}

export function pressArtwork(){
  return `<div class="v-press" aria-hidden="true" hidden><div>
    <svg viewBox="0 0 240 100" preserveAspectRatio="none" width="100%" height="100%">
      <defs><mask id="v-type" x="0" y="0" width="100%" height="100%" maskUnits="userSpaceOnUse">
        <rect width="240" height="100" fill="white"/><text x="4" y="82" font-size="74" fill="black" textLength="232" lengthAdjust="spacingAndGlyphs">KOTTO</text>
      </mask></defs>
      <rect width="240" height="100" mask="url(#v-type)" fill="#ffef28"/>
    </svg>
  </div></div>`;
}

// One contact sheet. Every image links to its own photo in the existing viewer.
const layout=[9,12,24,23,22,18,21,27,16,29,28,20,26,25,30,31,15,13,10,0,1,2,19,6,11,8,14,7,3,4,5,17];
const sorted=Array.from(byId.keys()).sort();
const sequence=layout.map(n=>byId.get(sorted[n]));
export function wallMarkup(){
  return `<section class="v-wall" aria-label="전체 화보 32컷">
    <div class="v-edition">
      <div class="v-grid-head"><h2>전체 화보 <small>32컷</small></h2><a href="#model-portfolio" data-index>제품별 보기 ${arrow}</a></div>
      <div class="v-wall-grid">${sequence.map(p=>`<a href="${p.fullSrc}" data-view="${p.id}" aria-label="${p.title} 사진 확대">${image(p)}</a>`).join('')}</div>
    </div>
  </section>`;
}
export function sheetSetup({root,gsap,mobile,signal}){
  const sheet=root.querySelector('.v-wall'),grid=sheet.querySelector('.v-wall-grid');
  const cells=[...grid.children];
  const node=new Map(cells.map(el=>[el.dataset.view,el]));
  const heading=sheet.querySelector('.v-grid-head');
  let featured,anim;
  function arrange(pair=featured){
    featured=pair;
    const next=sequence.slice();
    const slots=mobile.matches?[13,17]:[11,12];
    for(const [i,p] of pair.entries()){
      const idx=next.indexOf(p),slot=slots[i];
      [next[idx],next[slot]]=[next[slot],next[idx]];
    }
    next.forEach((p,i)=>{
      const el=node.get(p.id);
      el.classList.toggle('v-principal',slots.includes(i));
      if(grid.children[i]!==el)grid.insertBefore(el,grid.children[i]);
    });
  }
  // Load the surrounding pictures on approach, without competing for bandwidth
  // with the two opening images. Reuse these files in the product selector.
  const approach=new IntersectionObserver(entries=>{
    if(!entries.some(e=>e.isIntersecting))return;
    // Chromium can defer a first paint of offscreen, asynchronously decoded
    // tiles until after they enter a rapidly shrinking sheet. Warm the images
    // in reading order from the featured pair and keep each tile's paint atomic.
    const ordered=[...grid.children];
    const center=ordered.findIndex(cell=>cell.classList.contains('v-principal'));
    const queue=ordered.map((cell,i)=>({cell,distance:Math.abs(i-center)}))
      .sort((a,b)=>a.distance-b.distance);
    for(const {cell} of queue){
      const img=cell.firstElementChild;
      img.fetchPriority=cell.classList.contains('v-principal')?'auto':'low';
      img.decoding='sync';
      img.loading='eager';
      img.decode().catch(()=>{}); // Normal <img> fallback remains available.
    }
    approach.disconnect();
  },{rootMargin:'80% 0px'});
  approach.observe(sheet);
  signal.addEventListener('abort',()=>approach.disconnect(),{once:true});
  mobile.addEventListener('change',()=>arrange(),{signal});
  function reveal(){
    // Tab immediately shows the entire sheet, even in the middle of a zoom.
    if(!anim||anim.progress()===1||sheet.classList.contains('v-unfolded'))return;
    sheet.classList.add('v-unfolded');
    anim.scrollTrigger?.disable(false);
    anim.progress(1);
  }
  sheet.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))reveal();},{signal});
  sheet.addEventListener('keydown',reveal,{signal});
  function unfold(){
    if(sheet.classList.contains('v-unfolded'))return;
    // Scale one bounded contact sheet, anchored midway between the hero cuts.
    // The natural screen scroll still works without a pinned JS scroller.
    const pane=sheet.querySelector('.v-edition');
    let geom;
    function measure(){
      const a=mobile.matches;
      const cell=grid.children[a?13:11];
      if(!cell.offsetWidth||!cell.offsetHeight)return {scale:1,x:0,y:0};
      const ox=cell.offsetLeft+cell.offsetWidth*(a?.5:1);
      const oy=cell.offsetTop+cell.offsetHeight*(a?1:.5);
      const scale=Math.max(pane.offsetWidth/(cell.offsetWidth*(a?1:2)),pane.offsetHeight/(cell.offsetHeight*(a?2:1)));
      return {scale,x:pane.offsetWidth/2-grid.offsetLeft-ox*scale,y:pane.offsetHeight/2-grid.offsetTop-oy*scale};
    }
    anim=gsap.timeline({scrollTrigger:{
      trigger:sheet,start:'top 54%',end:()=>'+='+Math.round(.94*pane.offsetHeight),
      scrub:.26,invalidateOnRefresh:true
    }});
    anim.fromTo(grid,{transformOrigin:'0 0',scale:()=>{geom=measure();return geom.scale;},
      x:()=>geom.x,y:()=>geom.y},{scale:1,x:0,y:0,duration:1,ease:'power1.inOut'},0)
      .fromTo(heading,{autoAlpha:0,yPercent:30},{autoAlpha:1,yPercent:0,duration:.18,ease:'power2.out'},.82);
    return ()=>{anim=null;};
  }
  return {arrange,unfold};
}
