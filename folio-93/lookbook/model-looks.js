import { modelPortfolio } from './model-portfolio-data.js';

export const pad = n => String(n).padStart(2, '0');
export const byId = new Map(modelPortfolio.map(p => [p.id, p]));
export const sku = p => p.title.split(' · ')[0];
export const media = path => window.__KOTTO_ASSETS__?.[path] || path;
export const arrow = '<svg viewBox="0 0 48 22" class="v-arrow" aria-hidden="true"><path d="M1 11h45M36 1l10 10-10 10"/></svg>';
export const cross = '<svg viewBox="0 0 22 22" class="v-cross" aria-hidden="true"><path d="M1 11h20M11 1v20"/></svg>';
export const external = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 19 19 3M4 3h15v15"/></svg>';
export function image(p, priority = 'lazy') {
  const attr = priority === 'hero' ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<img src="${p.src}" alt="${p.alt}" width="${p.width}" height="${p.height}" draggable="false" ${attr}>`;
}

// Coordinates are [width, x, y] percentages for desktop then portrait.
// The crop and product follow the same photograph when the order changes.
function story(key, cover, close, positions, compare='착용 비교', portraitFirst=0) {
  const pair = ids => ids.map(suffix => byId.get(key + '-' + suffix));
  return { cover: pair(cover), close: pair(close), positions, compare, portraitFirst };
}
export const stories = [
  story('tf1380-01a', ['women-02','men-01'], ['women-02','men-01'],
    [[110,50,17,112,30,16],[146,30,5.5,160,28,11]]),
  story('tf1387-52f', ['men-02','women-03'], ['men-02','women-02'],
    [[105,50,10,104,50,14],[110,54,14,108,54,22]]),
  story('tf5922-020', ['women-01','men-03'], ['women-02','men-02'],
    [[111,51,12,110,51,16],[113,45,5,118,45,16]]),
  story('tf1289-01a', ['women-02','women-03'], ['women-02','women-03'],
    [[106,32,0,104,32,8],[100,50,3,100,50,0]], '구도 비교',1),
  story('tf6032-001', ['women-01','women-02'], ['women-01','women-02'],
    [[136,50,3,134,50,5],[110,65,6,110,65,8]], '각도 비교'),
];
export function draftFor(pic) {
  return pic ? `${pic.title}을 참고해 모델 착용 이미지를 제작하고 싶습니다. 비용과 일정을 알려주세요.\n화보 번호 ${pic.id}`
    : '안경테·선글라스 모델 이미지 제작에 대해 상담받고 싶습니다.';
}
const featured = stories.map(s => sku(s.cover[0]));
export const groups = new Map();
for (const p of modelPortfolio) {
  if (!groups.has(sku(p))) groups.set(sku(p), []);
  groups.get(sku(p)).push(p);
}
for (const [i, name] of featured.entries()) {
  const story = stories[i];
  groups.set(name, [...new Set([...story.cover, ...story.close, ...groups.get(name)])]);
}
export const order = [...new Set([...featured, ...groups.keys()])];

export function swipe(el, callback, signal) {
  let start;
  el.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true, signal });
  el.addEventListener('touchcancel',()=>{start=null;},{signal});
  el.addEventListener('touchend', e => {
    if (!start || e.touches.length || window.visualViewport?.scale > 1) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)*1.5) callback(dx < 0 ? 1 : -1);
  }, { passive: true, signal });
}
