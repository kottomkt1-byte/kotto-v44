// Keep a point on the item being read, before resize can clamp scrollY to
// the end of a shorter document. Items remain in the DOM across reflows.
export function trackReadingPosition(items, {signal, grid} = {}) {
  const touch = matchMedia('(pointer: coarse)');
  let width = innerWidth, height = innerHeight, anchor, restoredY;
  function remember() {
    if (width !== innerWidth || height !== innerHeight || scrollY === restoredY) return;
    restoredY = undefined;
    anchor = null;
    const center = height / 2;
    // The center can fall between two portfolio rows. In a gap, keep
    // the offset from the closer row instead of losing the reading point.
    let nearest = grid ? parseFloat(getComputedStyle(grid).rowGap) : 0;
    for (const item of items) {
      const rect = item.getBoundingClientRect();
      if (!rect.height) continue;
      const distance = Math.max(0, rect.top - center, center - rect.bottom);
      if (distance <= nearest) {
        nearest = distance;
        anchor = {item, docTop: scrollY + rect.top, size: rect.height,
          fraction: (center - rect.top) / rect.height,
          end: scrollY + height >= document.scrollingElement.scrollHeight - 1};
        if (!distance) break;
      }
    }
  }
  window.addEventListener('scroll', remember, {passive: true, signal});
  remember();
  return function restore() {
    if (width === innerWidth && height === innerHeight) return false;
    const heightOnly = width === innerWidth;
    width = innerWidth;
    height = innerHeight;
    if (!anchor) return false;
    const {item, fraction, end} = anchor;
    const rect = item.getBoundingClientRect();
    if (!rect.height) {
      anchor = null;
      return false;
    }
    const docTop = scrollY + rect.top;
    // Leave a toolbar gesture alone unless the content itself reflowed.
    if (heightOnly && touch.matches && Math.abs(anchor.docTop - docTop) < 1 &&
        anchor.size === rect.height) return false;
    anchor.docTop = docTop;
    anchor.size = rect.height;
    const top = end ? document.scrollingElement.scrollHeight :
      docTop + fraction * rect.height - height / 2;
    window.scrollTo({top, behavior: 'instant'});
    // Preserve the original item across intermediate layouts, even if the
    // last row could not be centered. The next real scroll takes priority.
    restoredY = scrollY;
    return true;
  };
}
