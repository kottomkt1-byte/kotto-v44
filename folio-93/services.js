// Keep one photo per service, including during a resize or a page transition.
(() => {
  const items = Array.from(document.querySelectorAll('#work .item'));
  const spread = document.querySelector('#book .spread');
  const summary = document.getElementById('summary');
  const brief = document.getElementById('brief');
  const link = document.getElementById('link');
  const wide = matchMedia('(min-width:921px) and (aspect-ratio > 1/1) and (min-height:560px) and (hover:hover) and (pointer:fine)');
  const key = 'kotto.V43.index44';
  let selected = -1;
  const photos = items.map(item => item.querySelector('.sample'));
  const covers = items.map((item, i) => {
    const cover = document.createElement('a');
    cover.href = item.href;
    cover.tabIndex = -1; // The same destination is in the tab order on the left.
    cover.setAttribute('aria-label', item.querySelector('.service-name').textContent);
    const caption = document.createElement('span');
    caption.className = 'caption';
    caption.textContent = cover.getAttribute('aria-label') + '　↗';
    cover.append(caption);
    for (const target of [item, cover]) {
      target.addEventListener('pointerenter', e => {
        if (wide.matches && e.pointerType === 'mouse') select(i);
      });
      target.addEventListener('focus', () => select(i));
      target.addEventListener('click', () => select(i));
    }
    return cover;
  });

  function select(i) {
    if (!items[i] || selected === i) return;
    selected = i;
    items.forEach((item, n) => {
      item.classList.toggle('lit', n === i);
      covers[n].classList.toggle('lit', n === i);
    });
    brief.textContent = items[i].dataset.copy;
    link.href = items[i].href;
    link.firstChild.textContent = covers[i].getAttribute('aria-label') + ' ';
    try { sessionStorage.setItem(key, String(i)); } catch {}
  }

  function layout() {
    const desktop = wide.matches;
    spread.hidden = summary.hidden = !desktop;
    photos.forEach((photo, i) => {
      if (desktop) {
        covers[i].prepend(photo);
        spread.append(covers[i]);
      } else {
        items[i].append(photo);
        covers[i].remove();
      }
    });
    document.getElementById('book').classList.toggle('open-spread', desktop);
    if (desktop && selected < 0) select(3);
  }

  function restore() {
    let previous;
    try { previous = sessionStorage.getItem(key); } catch {}
    if (previous == null || !items[previous]) return;
    select(Number(previous));
    if (!wide.matches) {
      const r = items[selected].getBoundingClientRect();
      if (r.bottom > innerHeight || r.top < 0) {
        items[selected].scrollIntoView({block:'nearest', behavior:'instant'});
      }
    }
  }
  restore();
  layout();
  wide.addEventListener('change', layout);
  window.addEventListener('pageshow', restore);
})();
