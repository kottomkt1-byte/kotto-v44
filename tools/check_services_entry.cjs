// Open Services through the home menu. Direct navigation misses the cross-document transition.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = new URL(process.argv[2] || 'http://127.0.0.1:8000/folio-93/');

async function check(browser, service, at) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }, locale: 'ko-KR', reducedMotion: 'no-preference'
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(15000);
    const early = at === 'transition' || at === 'drag';
    if (early) {
      await page.addInitScript(() => {
        window.addEventListener('pagereveal', event => {
          if (event.viewTransition) event.viewTransition.ready.then(() => { window.transitionReady = true; });
        });
      });
    }
    await page.goto(base.href, { waitUntil: 'domcontentloaded' });
    await page.locator('#menu').click();
    await page.locator('#navigation[open] a[href="services.html"]').click();
    await page.waitForURL(new URL('services.html', base).href, { waitUntil: 'domcontentloaded' });

    const link = page.locator('#work .item[href="' + service + '"]');
    await link.waitFor({ state: 'visible' });
    await page.waitForSelector('#book.open-spread');
    // On affected Chromium versions the late font-preload timer fires at navigation + 1500 ms.
    // Test the vulnerable interval even if a slow or a very fast load changes DOMContentLoaded.
    const now = () => page.evaluate(() => performance.now());
    if (early) await page.waitForFunction(() => window.transitionReady);
    else await page.waitForTimeout(Math.max(0, at - 490 - await now()));
    const { x, y, width, height } = await link.boundingBox();
    const cx = x + width / 2, cy = y + height / 2;
    await page.mouse.move(cx, cy, { steps: early ? 1 : 12 });
    if (!early) await page.waitForTimeout(Math.max(0, at - await now()));
    const sample = await link.evaluate((a, point) => ({
      ms: Math.round(performance.now()),
      hit: a.contains(document.elementFromPoint(...point)),
      transition: !!document.activeViewTransition,
      loaded: document.fonts.check('350 54px KText', '플레이스 관리'),
      fontPreload: !!document.querySelector('link[rel="preload"][as="font"][href="sans.woff2"]')
    }), [cx, cy]);
    if (early) {
      assert.ok(sample.transition, 'Missed the incoming transition: ' + JSON.stringify(sample));
    } else {
      assert.ok(sample.loaded && (sample.hit || sample.transition), JSON.stringify(sample));
      assert.ok(sample.ms >= 1500 && sample.ms < 1920, 'Outside test interval: ' + sample.ms);
    }
    await page.mouse.down();
    if (at === 'drag') {
      await page.mouse.move(cx, cy - height, { steps: 5 });
      await page.mouse.up();
      await page.waitForTimeout(550);
      assert.equal(page.url(), new URL('services.html', base).href);
      assert.deepEqual(errors, []);
      console.log('Dragging off did not activate a service');
      return;
    }
    await page.waitForTimeout(80);
    await page.mouse.up();
    await page.waitForURL(new URL(service, base).href, { waitUntil: 'domcontentloaded', timeout: 7000 });
    // Some Chromium builds do not reproduce input suppression. Guard the markup as well.
    assert.equal(sample.fontPreload, false, 'Keep KText in directory.css without a font preload on Services');
    assert.deepEqual(errors, []);
    console.log('First click passed', service, sample.ms + 'ms');
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    await check(browser, 'service-place.html', 'transition');
    await check(browser, 'service-place.html', 'drag');
    await check(browser, 'service-place.html', 1620);
    await check(browser, 'service-hpblog.html', 1800);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
