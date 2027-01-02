// Ease discrete desktop wheel inputs on the document. Keep the real scroll
// position as the only clock for sticky content, GSAP and the address bar.
(() => {
  const desktop = matchMedia('(min-width: 821px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)');
  const root = document.documentElement;
  const duration = 200;
  let frame = 0, start = 0, last = 0, direction = 0, fineUntil = 0;
  const steps = [];
  let lastInput = 0, limit = 0;

  function cancel() {
    cancelAnimationFrame(frame);
    frame = direction = 0;
    steps.length = 0;
  }

  function locked() {
    return document.hidden || root.matches('.paused,.touch-film') ||
      !!document.querySelector('dialog[open]');
  }

  function ownsWheel(event) {
    for (const node of event.composedPath()) {
      if (node === document.body || node === root) break;
      if (!(node instanceof Element)) continue;
      if (node.matches('select,textarea,input,iframe,video,[role="slider"],[contenteditable]:not([contenteditable="false"])')) return true;
      if (node.scrollHeight > node.clientHeight + 1 &&
          /auto|scroll|overlay/.test(getComputedStyle(node).overflowY)) return true;
    }
    return false;
  }

  function draw(now) {
    frame = 0;
    // Native keys, anchor jumps, layout changes and script navigation win.
    if (Math.abs(scrollY - last) > 1 || locked()) return cancel();
    while (steps.length && now - steps[0].time >= duration) {
      start += steps.shift().distance;
    }
    let y = start;
    for (const step of steps) {
      const t = Math.max(0, (now - step.time) / duration);
      y += step.distance * t * (.45 + t * (2.1 - 1.55 * t));
    }
    // Under load two overlapping pulses may otherwise land in one frame.
    // Bound that jump, without making the user wait for a queue to drain.
    const gap = y - last;
    const pending = Math.abs(gap) > limit && now - lastInput < duration + 80;
    if (pending) y = last + Math.sign(gap) * limit;
    window.scrollTo({top: y, behavior: 'instant'});
    last = scrollY;
    if (pending || steps.length) frame = requestAnimationFrame(draw);
    else direction = 0;
  }

  function wheel(event) {
    if (event.defaultPrevented || !event.cancelable || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey) return cancel();
    const now = performance.now();
    const mode = event.deltaMode, delta = event.deltaY;
    // No browser API identifies a mouse. Leave small, fractional and diagonal
    // streams (including their higher-speed tail) with the native scroller.
    if (event.deltaX || !delta || mode === 2 || (mode === 0 &&
        (Math.abs(delta) < 56 || Math.abs(delta - Math.round(delta)) > .01))) {
      fineUntil = now + 200;
      return cancel();
    }
    if (now < fineUntil || locked() || ownsWheel(event)) return cancel();
    const scroller = document.scrollingElement;
    if (!scroller || /hidden|clip/.test(getComputedStyle(root).overflowY) ||
        /hidden|clip/.test(getComputedStyle(document.body).overflowY)) return cancel();
    const max = scroller.scrollHeight - scroller.clientHeight;
    const sign = Math.sign(delta);
    if (max <= 0 || (sign < 0 ? scrollY <= 0 : scrollY >= max - .5)) return cancel();

    event.preventDefault();
    if (direction !== sign || Math.abs(scrollY - last) > 1) {
      cancel();
      start = last = scrollY;
      direction = sign;
    }
    const distance = mode === 1 ? delta * 32 : delta;
    lastInput = now;
    limit = Math.max(48, Math.abs(distance) * .55);
    steps.push({distance, time: now - 8});
    if (!frame) frame = requestAnimationFrame(draw);
  }

  const interrupts = ['pointerdown','touchstart','keydown','resize','hashchange','popstate','pagehide','blur'];
  function sync() {
    cancel();
    const bind = desktop.matches ? 'addEventListener' : 'removeEventListener';
    // Element handlers run first. The scene's window listener can then
    // distinguish this path from a native scroll even after a resize.
    document[bind]('wheel', wheel, {passive:false});
    for (const type of interrupts) window[bind](type, cancel, {passive:true, capture:true});
    document[bind]('visibilitychange', cancel);
  }
  desktop.addEventListener('change', sync);
  sync();
})();
