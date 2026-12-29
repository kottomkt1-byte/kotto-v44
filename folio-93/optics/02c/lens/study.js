(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const original = $('.printing');
  const glass = original.cloneNode(true);
  glass.className = 'refracted';
  glass.setAttribute('aria-hidden','true');
  glass.querySelector('h1').removeAttribute('id');
  original.after(glass);

  const plate = $('.plate');
  const photo = $('picture');
  const image = $('picture img');
  const portrait = matchMedia('(max-aspect-ratio:9/10)');
  const quiet = matchMedia('(prefers-reduced-motion:reduce)');
  const choices = document.querySelectorAll('[data-to]');
  const menu = $('#navigation');
  const opening = $('.opening');
  const video = $('#openingFilm');
  const toggle = $('.film-toggle');
  const theme = $('meta[name="theme-color"]');
  let pick, timeline, ready = false, closing = false;

  // Project both 02-C contours through the same crop used for the image.
  function fit() {
    const mobile = portrait.matches;
    const W = plate.clientWidth, H = plate.clientHeight;
    if (!W || !H) return;
    const ratio = mobile ? 1080 / 2340 : 1920 / 1080;
    let w, h, x, y;
    if (pick === 'B') {
      w = mobile ? Math.max(1.04 * W, .648 * H) : Math.max(1.29 * W, H * ratio);
      h = w / ratio;
      x = W * (mobile ? .51 : .594) - w * (mobile ? .47 : .68);
      y = H * (mobile ? .457 : .50) - h * (mobile ? .29 : .524);
      x = Math.max(W-w, Math.min(0,x));
      y = Math.max(H-h, Math.min(0,y));
    } else if (mobile) {
      w = Math.max(W,H * ratio);
      h = w / ratio;
      x = (W-w)*.5;
      y = Math.min(0,.522*(H-h));
    } else {
      w = Math.min(1.34*W,Math.max(1.02*W,H*ratio));
      h = w / ratio;
      x = W*.574 - w*.413;
      y = H*.5 - h*.517;
    }
    Object.assign(photo.style,{position:'absolute',width:w+'px',height:h+'px',left:x+'px',top:y+'px'});
    const coordinates = window.OPTICS?.[mobile ? 'tall' : 'wide'];
    if (!coordinates) {
      original.style.clipPath = 'none';
      glass.hidden = true;
      return;
    }
    const outline = key => 'M' + coordinates[key].map(([u,v]) =>
      ((u*w+x)/W).toFixed(6)+' '+((v*h+y)/H).toFixed(6)
    ).join('L')+'Z';
    $('#innerEdge').setAttribute('d',outline('inside'));
    $('#outerEdge').setAttribute('d','M-1 -1H2V2H-1Z'+outline('outside'));
  }

  function playText() {
    timeline?.revert();
    timeline = null;
    if (quiet.matches || !window.gsap) return;
    const tl = timeline = gsap.timeline({defaults:{ease:'power3.out'}});
    tl.addLabel('entry',0);
    if (pick === 'B') {
      tl.fromTo('.glint b',{xPercent:-75,opacity:0},
        {xPercent:85,opacity:1,ease:'power1.inOut',duration:2.3},'entry')
        .to('.glint b',{opacity:0,duration:.88},'entry+=1.35')
        .from('.printing h1',{autoAlpha:0,filter:'blur(13px)',duration:1.65,ease:'power2.out'},'entry+=.51');
    } else {
      for (const layer of [original,glass]) {
        const dir = layer === glass ? 1 : -1;
        tl.from(layer.querySelectorAll('.run'),{
          autoAlpha:0,xPercent:i=>dir*(i%2 ? 14 : -13),
          duration:1.12,stagger:.13,ease:'expo.out'
        },'entry');
      }
    }
    tl.fromTo('footer .elapsed',{strokeDashoffset:1},
      {strokeDashoffset:0,ease:'none',duration:tl.duration()},0);
  }

  function apply() {
    pick = location.hash.toUpperCase() === '#C' ? 'C' : 'B';
    root.dataset.frame = pick;
    glass.hidden = pick !== 'C';
    document.title = pick+'안 | 안경을 아는 사람들이 만듭니다. | 고또마케팅';
    for (const button of choices) button.setAttribute('aria-pressed',button.dataset.to === pick);
    fit();
    if (opening.hidden) {
      theme.content = pick === 'C' ? '#c7c7c7' : '#0c0b0a';
      if (ready) playText();
    }
  }

  function choose(letter) {
    if (letter === pick) playText();
    else location.hash = letter;
  }

  // Keep the site's 9-second opening and media controls isolated from the study.
  function showOpening() {
    if (!opening.hidden || closing) return;
    opening.hidden = false;
    $('main').inert = true;
    document.body.classList.add('playing');
    if (video.currentTime > 0) video.currentTime = 0;
    toggle.click();
    $('.next-scene').focus({preventScroll:true});
  }
  function returnToStudy() {
    if (opening.hidden || closing) return;
    closing = true;
    if (opening.dataset.playback === 'playing') toggle.click();
    const finish = () => {
      opening.hidden = true;
      opening.style.removeProperty('opacity');
      document.body.classList.remove('playing');
      $('main').inert = false;
      closing = false;
      apply();
      $('.watch').focus({preventScroll:true});
    };
    if (quiet.matches || !window.gsap) finish();
    else {
      // The still is uncovered first, then its original type animation starts.
      original.style.visibility = glass.style.visibility = 'hidden';
      gsap.to(opening,{opacity:0,duration:.46,ease:'sine.inOut',onComplete:()=>{
        original.style.removeProperty('visibility');
        glass.style.removeProperty('visibility');
        finish();
      }});
    }
  }

  $('.replay').onclick = playText;
  $('.watch').onclick = showOpening;
  $('.next-scene').onclick = returnToStudy;
  video.addEventListener('ended',returnToStudy);
  $('.show').onclick = () => menu.showModal();
  menu.onclick = e => { if (e.target===menu && e.clientX<menu.getBoundingClientRect().left) menu.close(); };
  for (const button of choices) button.onclick = () => choose(button.dataset.to);
  window.addEventListener('hashchange',apply);
  window.addEventListener('resize',fit);
  new ResizeObserver(fit).observe(plate);
  quiet.addEventListener('change',()=>{if(opening.hidden)playText();});
  document.addEventListener('keydown',e=>{
    if (menu.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!opening.hidden) {
      if (e.key==='Escape') returnToStudy();
      return;
    }
    if (e.key==='ArrowRight' || e.key==='ArrowLeft') choose(pick==='B' ? 'C' : 'B');
    if (/^[bc]$/i.test(e.key)) choose(e.key.toUpperCase());
  });

  apply();
  Promise.allSettled([image.decode(),document.fonts.ready]).then(()=>{
    ready = true;
    root.classList.remove('loading');
    apply();
  });
})();
