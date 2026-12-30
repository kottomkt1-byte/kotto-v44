// Keep one photo per service, including during a resize or a page transition.
(() => {
  const book = document.getElementById('book');
  const items = Array.from(book.querySelectorAll('#work .item'));
  const labels = items.map(item => item.querySelector('.service-name'));
  const spread = book.querySelector('.spread');
  const summary = document.getElementById('summary');
  const brief = document.getElementById('brief');
  const link = document.getElementById('link');
  const wide = matchMedia('(min-width:921px) and (aspect-ratio > 1/1) and (min-height:560px) and (hover:hover) and (pointer:fine)');
  const key = 'kotto.V43.index44';
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const quiet = () => reduced.matches || document.documentElement.classList.contains('paused');
  // Preferred first-line lengths in words. The source copy stays in the HTML.
  const breaks = [5, 4, 5, 4, 4, 3, 5, 4];
  let selected = -1;
  let hoverTimer, fade;
  const cancelHover = () => clearTimeout(hoverTimer);
  const photos = items.map(item => item.querySelector('.sample'));
  const covers = items.map((item, i) => {
    const cover = document.createElement('a');
    cover.href = item.href;
    cover.tabIndex = -1; // The same destination is in the tab order on the left.
    cover.setAttribute('aria-label', labels[i].textContent);
    const caption = document.createElement('span');
    caption.className = 'caption';
    caption.textContent = cover.getAttribute('aria-label') + '　↗';
    cover.append(caption);
    // Skip labels the pointer only crosses. Photo entry, focus and clicks stay immediate.
    item.addEventListener('pointerenter', e => {
      if (!wide.matches || e.pointerType !== 'mouse') return;
      cancelHover();
      if (quiet()) select(i);
      else hoverTimer = setTimeout(() => select(i), 55);
    });
    item.addEventListener('pointerleave', cancelHover);
    cover.addEventListener('pointerenter', e => {
      if (wide.matches && e.pointerType === 'mouse') select(i);
    });
    for (const target of [item, cover]) {
      target.addEventListener('focus', () => select(i));
      target.addEventListener('click', () => select(i));
    }
    return cover;
  });

  function select(i) {
    cancelHover();
    if (!items[i] || selected === i) return;
    const animate = selected >= 0 && wide.matches && !quiet();
    selected = i;
    items.forEach((item, n) => {
      item.classList.toggle('lit', n === i);
      covers[n].classList.toggle('lit', n === i);
    });
    const copy = items[i].dataset.copy;
    const cut = copy.split(' ').slice(0, breaks[i]).join(' ').length;
    const next = document.createElement('span');
    next.className = 'continuation';
    next.textContent = copy.slice(cut + 1);
    fade?.cancel();
    brief.replaceChildren(copy.slice(0, cut + 1), next);
    if (animate && brief.animate) {
      fade = brief.animate([{opacity: .25}, {opacity: 1}], {duration: 140, easing: 'ease-out'});
    }
    link.href = items[i].href;
    link.firstChild.textContent = covers[i].getAttribute('aria-label') + ' ';
    try { sessionStorage.setItem(key, String(i)); } catch {}
  }

  function alignLabels() {
    if (!wide.matches || spread.hidden) return;
    const {width, height} = book.getBoundingClientRect();
    const radiusX = spread.getBoundingClientRect().width;
    const radiusY = height * (matchMedia('(max-height:560px)').matches ? .79 : .73);
    const gap = parseFloat(getComputedStyle(spread).rowGap);
    const edge = parseFloat(getComputedStyle(book).paddingLeft);
    const margin = Math.max(40, Math.min(width * .05, 96));
    const widest = Math.max(...labels.map(label => label.getBoundingClientRect().width));

    // Use the settled flex ratio, never the moving edges of an expanding photo.
    const expanded = 5.3;
    const folded = (height - gap * (items.length - 1)) / (expanded + items.length - 1);
    const first = folded * expanded / 2;
    const pitch = folded + gap;
    const endAt = y => width - radiusX * Math.sqrt(1 - ((y - height / 2) / radiusY) ** 2) - margin;
    book.style.setProperty('--pitch', pitch + 'px');
    book.style.setProperty('--hit-width', (Math.ceil(widest) + 26) + 'px');
    book.style.setProperty('--foot-width', (endAt(first) - edge) + 'px');
    items.forEach((item, i) => {
      const y = first + i * pitch;
      item.style.setProperty('--row-top', (y - pitch / 2) + 'px');
      item.style.setProperty('--end', endAt(y) + 'px');
    });
  }

  function layout() {
    cancelHover();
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
    book.classList.toggle('open-spread', desktop);
    if (desktop && selected < 0) select(3);
    alignLabels();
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
  new ResizeObserver(alignLabels).observe(book);
  document.fonts.ready.then(alignLabels);
  window.addEventListener('blur', cancelHover);
  wide.addEventListener('change', layout);
  window.addEventListener('pageshow', restore);
})();
