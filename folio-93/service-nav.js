import { mountDirectory } from './directory.js?v=scroll-1';

// Retain native open/close handlers so each scene still pauses during navigation.
const key = document.body.dataset.key;
const opener = document.querySelector('#menu, #nav, .navKey, [data-menu-open]');
const dialog = document.getElementById(opener?.getAttribute('aria-controls'));
if (dialog) {
  const localLabel = {
    website:'목차 보기', blog:'장면 보기', place:'장면 보기', cafe:'장면 보기', 'model-images':'화보 메뉴'
  }[key];
  dialog.dataset.directory = '';
  if (localLabel) dialog.classList.add("has-local");
  if (key === 'website') {
    // Release the modal scroll lock before the native fragment navigation.
    dialog.addEventListener('click', event => {
      if (event.target.closest('a[href^="#"]') && !event.metaKey && !event.ctrlKey &&
          !event.shiftKey && !event.altKey) dialog.close();
    });
  }
  if (key === 'instagram') opener.onclick = () => dialog.showModal();
  mountDirectory(dialog, () => opener.click(), {opener, localLabel});
  opener.setAttribute('aria-label', '전체 메뉴');
  opener.setAttribute('aria-expanded', 'false');
  new MutationObserver(() => {
    opener.setAttribute('aria-expanded', String(dialog.open));
  }).observe(dialog, {attributes:true, attributeFilter:['open']});
}

// Use the page's own switch. Do not replace the blog's gesture/reading-mode logic.
if (key === 'blog') {
  const motion = document.getElementById('motion');
  const system = matchMedia('(prefers-reduced-motion:reduce)');
  const storageKey = 'kotto.V43.pause';
  function restore(event) {
    if (!document.body.classList.contains('loaded') || motion.disabled || system.matches) return;
    try {
      const value = sessionStorage.getItem(storageKey);
      const paused = motion.getAttribute('aria-pressed')==='true';
      if ((value==='1' && !paused) || (event?.persisted && value==='0' && paused)) motion.click();
    } catch {}
  }
  // The film may initialise after pageshow, once its images have decoded.
  if (!document.body.classList.contains('loaded')) {
    const ready = new MutationObserver(() => {
      if (!document.body.classList.contains('loaded')) return;
      ready.disconnect();
      restore();
    });
    ready.observe(document.body, {attributes:true, attributeFilter:['class']});
  }
  motion.addEventListener('click', event => queueMicrotask(() => {
    if (!event.isTrusted || system.matches || motion.disabled) return;
    try { sessionStorage.setItem(storageKey, motion.getAttribute('aria-pressed')==='true'?'1':'0'); } catch {}
  }));
  window.addEventListener('pageshow', restore);
}
