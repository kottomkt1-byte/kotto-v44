// Run with Playwright and an HTTP server for folio-93 or the production build.
// No form data is sent.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = new URL(process.argv[2] || 'http://127.0.0.1:8000/folio-93/');

async function check(browser, mobile) {
  const viewport = mobile ? {width:390, height:844} : {width:1440, height:900};
  const sizes = mobile ? [[844,390]] : [[1280,720],[820,960]];
  const context = await browser.newContext({
    viewport, isMobile:mobile, hasTouch:mobile, locale:'ko-KR', reducedMotion:'no-preference'
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(12000);
    const open = async path => {
      await page.goto(new URL(path+'.html', base).href);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(700);
    };
    const resize = async size => {
      await page.setViewportSize(size);
      await page.waitForTimeout(600);
    };
    const act = selector => mobile ? page.locator(selector).tap() : page.locator(selector).click();
    const sample = () => page.evaluate(() => {
      const e = document.elementFromPoint(innerWidth*.42, innerHeight/2);
      return {y:scrollY, item:e.closest('[data-group]')?.dataset.group ||
        e.closest('article,section,footer')?.id || e.closest('.street')?.className};
    });
    const jump = async ratio => {
      await page.evaluate(f => scrollTo({top:(document.scrollingElement.scrollHeight-innerHeight)*f,
        behavior:'instant'}), ratio);
      await page.waitForTimeout(600);
    };

    for (const path of ['service-model-images','service-hpblog']) {
      await open(path);
      const model = path==='service-model-images';
      for (const ratio of model ? [.75,.88] : [.75,mobile ? .87 : .88]) {
        await jump(ratio);
        const before = await sample();
        if (ratio>.8) assert.ok(model ? before.item?.startsWith('TF') : before.item==='street');
        for (const [width,height] of sizes) await resize({width,height});
        await resize(viewport);
        const after = await sample();
        assert.equal(after.item,before.item,path+' content changed');
        assert.ok(Math.abs(before.y-after.y)<=1, path+' position changed '+JSON.stringify({before,after}));
        if (mobile) {
          await resize({width:390,height:764});
          const shorter = await sample();
          assert.equal(shorter.item,before.item,path+' height reflow changed the visible item');
          await resize(viewport);
          const restored = await sample();
          assert.ok(Math.abs(restored.y-before.y)<=1, path+' height round trip '+
            JSON.stringify({before,shorter,restored}));
        }
      }
      // A new scroll on the intermediate layout supersedes the saved position.
      await resize({width:sizes[0][0],height:sizes[0][1]});
      await jump(0);
      await resize(viewport);
      assert.equal((await sample()).y,0);
    }

    await open('service-website');
    await jump(1);
    await act('#archive .start-over');
    await page.waitForFunction(() => scrollY < 2);
    // Negative scroll margins align each chapter with its animation cue.
    const chapters = {marketing:'on-visit', search:'on-search', writing:'on-writing',
      'paris-film':'p-ink', channels:'on-six', archive:'on-archive', content:'on-film'};
    for (const [id,state] of Object.entries(chapters)) {
      await act('#menu');
      await act('#folio-menu .local');
      await act('#navigation a[href="#'+id+'"]');
      await page.waitForFunction(([k,c]) => !document.querySelector('dialog[open]') &&
        location.hash==='#'+k && document.body.classList.contains(c),[id,state]);
    }
    assert.deepEqual(errors,[]);
    console.log(viewport.width+'px reading positions, menu and back to top passed');
  } finally {
    await context.close();
  }
}
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    for (const mobile of [true,false]) await check(browser,mobile);
  } finally {
    await browser.close();
  }
})().catch(e => {console.error(e); process.exitCode=1});
