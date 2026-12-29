(() => {
  'use strict';
  const $ = query => document.querySelector(query);
  const page = document.body;
  const film = $('#film');
  const opening = $('#opening');
  const lead = $('.lead');
  const play = $('#play');
  const sequence = $('#sequence');
  const expand = $('#expand');
  const slider = $('input');
  const status = $('[role=status]');
  const clock = $('.clock span');
  const duration = $('.clock span:last-child');
  const lines = lead.querySelectorAll('span');
  const views = [...document.querySelectorAll('nav button')];
  const portrait = matchMedia('(max-aspect-ratio:9/10)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const base = 'optics/02c/';
  const fps = 30;
  let active = film, animation, serial = 0, timer, dragging = false, resume = false;
  const param = () => new URL(location.href).searchParams.get('view');
  const variant = () => ['pc','mobile'].includes(param()) ? param() : portrait.matches ? 'mobile' : 'pc';
  const source = () => page.dataset.view === 'mobile' ? 'tall' : 'wide';
  const seconds = () => active === film ? 4 : 9;

  function paint() {
    const t = active.currentTime || 0;
    if (!dragging) slider.value = Math.round(t * fps);
    slider.style.setProperty('--fill', 100 * slider.value / slider.max + '%');
    clock.textContent = t.toFixed(2);
    slider.setAttribute('aria-valuetext', clock.textContent + '초');
    if (active === opening) {
      // The original 02-C opening uses live type on frames 194–222.
      lines.forEach((line, n) => {
        const x = Math.min(1, Math.max(0, (1 + fps*t - (n ? 202 : 194)) / (n ? 20 : 18)));
        const shown = x*x*(3-2*x);
        line.style.setProperty('--shown',shown);
        line.style.setProperty('--rise',(1-shown)**2 * (source()==='tall' ? .9 : 1.3) + 'cqh');
      });
    }
  }
  function tick() {
    paint();
    if (!active.paused) animation = requestAnimationFrame(tick);
  }
  function controls() {
    cancelAnimationFrame(animation);
    const icon = active.ended ? 'again' : active.paused ? 'start' : 'pause';
    play.dataset.icon = icon;
    const label = {start:'재생', pause:'일시 정지', again:'다시 보기'}[icon];
    play.setAttribute('aria-label',label);
    play.title = label;
    $('#tap').title = label;
    tick();
  }
  function start() {
    const id = ++serial;
    const take = active;
    take.muted = true;
    status.hidden = true;
    if (take.error) take.load();
    if (take.ended || take.currentTime >= seconds()) take.currentTime = 0;
    take.play().catch(() => {
      if (id !== serial || take !== active) return;
      controls();
      if (take.error) showError();
    });
  }
  function showError() {
    status.textContent = active === opening ? '오프닝을 불러오지 못했습니다. 본편을 바로 볼 수 있습니다.' :
      '영상을 불러오지 못했습니다. 재생 버튼으로 다시 시도하거나 상단에서 영상을 저장해 주세요.';
    status.hidden = false;
  }
  function pause() {
    ++serial;
    active.pause();
    controls();
  }
  function toggle() {
    if (active.paused) start();
    else pause();
  }
  function select(take, fade = false) {
    clearTimeout(timer);
    pause();
    dragging = resume = false;
    active = take;
    const intro = active === opening;
    sequence.textContent = intro ? '본편 보기' : '오프닝부터';
    duration.textContent = seconds().toFixed(2);
    slider.max = fps*seconds();
    status.hidden = true;
    lead.classList.toggle('dismiss',fade);
    if (fade) timer = setTimeout(() => { lead.hidden = true; },240);
    else lead.hidden = !intro;
    active.currentTime = 0;
    controls();
  }
  function choose(autoplay) {
    page.dataset.view = variant();
    for (const button of views) button.setAttribute('aria-pressed',button.dataset.view === page.dataset.view);
    const path = base + 'focus/' + source();
    select(film);
    film.poster = path + '.webp';
    film.src = path + '.mp4';
    $('.download').href = film.src;
    $('.download').download = 'KOTTO-02C-' + page.dataset.view + '.mp4';
    if (autoplay) start();
  }
  for (const take of [film, opening]) {
    for (const event of ['playing','pause','seeked','loadedmetadata']) {
      take.addEventListener(event,() => { if (active === take) controls(); });
    }
    take.addEventListener('error',() => { if (active === take) showError(); });
    take.addEventListener('ended',() => {
      if (active !== take) return;
      if (active === opening && !dragging) { select(film,true); start(); }
      else controls();
    });
  }
  sequence.addEventListener('click',() => {
    if (active === opening) select(film);
    else {
      const path = base + source();
      if (opening.getAttribute('src') !== path + '.mp4') {
        opening.poster = path + '-start.webp';
        opening.src = path + '.mp4';
      }
      film.currentTime = 0;
      select(opening);
    }
    start();
  });
  for (const button of views) button.addEventListener('click',() => {
    const url = new URL(location.href);
    url.searchParams.set('view',button.dataset.view);
    history.replaceState(null,'',url);
    choose(true);
  });
  portrait.addEventListener('change',() => { if (variant() !== page.dataset.view) choose(!reduced.matches); });
  reduced.addEventListener('change',() => { if (reduced.matches) pause(); });
  play.addEventListener('click',toggle);
  $('#tap').addEventListener('click',toggle);
  slider.addEventListener('pointerdown',() => {
    dragging = true;
    resume = !active.paused;
    pause();
  });
  slider.addEventListener('input',() => {
    const t = slider.valueAsNumber / fps;
    if (!dragging) pause();
    active.currentTime = t;
    paint();
  });
  function release() {
    if (!dragging) return;
    dragging = false;
    if (resume && active.currentTime < seconds()) start();
    else controls();
    resume = false;
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  document.addEventListener('keydown',e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.target.matches('input')) return;
    if (e.key === ' ' && !e.target.matches('button,a')) { e.preventDefault(); toggle(); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      pause();
      const frame = Math.round(active.currentTime*fps) + (e.key === 'ArrowRight' ? 1 : -1);
      active.currentTime = Math.min(seconds(),Math.max(0,frame/fps));
      paint();
    }
  });
  document.addEventListener('visibilitychange',() => { if (document.hidden) pause(); });
  expand.hidden = !(document.fullscreenEnabled || film.webkitEnterFullscreen);
  expand.addEventListener('click',async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.fullscreenEnabled) await $('.viewer').requestFullscreen();
      else active.webkitEnterFullscreen();
    } catch { expand.hidden = true; }
  });
  $('#exit').addEventListener('click',() => document.exitFullscreen());
  document.addEventListener('fullscreenchange',() => {
    $('#exit').hidden = !document.fullscreenElement;
  });
  choose(!reduced.matches);
})();
