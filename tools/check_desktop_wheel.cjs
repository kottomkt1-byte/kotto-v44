// node tools/check_desktop_wheel.cjs http://127.0.0.1:4186/
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const base = new URL(process.argv[2] || 'http://127.0.0.1:4190/folio-93/');
const width = 1440, height = 900;

async function check(browser) {
  const page = await browser.newPage({viewport:{width, height}, reducedMotion:'no-preference'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  async function open(name) {
    await page.goto(new URL(name,base).href);
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(600,390);
  }
  await open('service-hpblog.html');
  await page.evaluate(() => {
    window.positions = [];
    addEventListener('scroll', () => positions.push(scrollY), {passive:true});
  });
  await page.mouse.wheel(0,120);
  await page.waitForFunction(() => scrollY === 120);
  const y = await page.evaluate(() => positions);
  assert.ok(y.some(v=>v>0 && v<120), 'A detent needs intermediate positions');
  assert.ok(y.every((v,i)=>!i || v>=y[i-1]), 'Travel reversed unexpectedly');
  await page.mouse.wheel(0,120);
  await page.waitForFunction(() => scrollY>125);
  await page.mouse.wheel(0,-120);
  const at = await page.evaluate(() => scrollY);
  await page.waitForTimeout(550);
  assert.ok((await page.evaluate(() => scrollY)) < at, 'Wheel reversal ignored');

  // Check ownership without issuing a real browser zoom or opening a site form.
  const skipped = await page.evaluate(() => {
    const wheel = (target,props={}) => target.dispatchEvent(new WheelEvent('wheel',
      {bubbles:true,cancelable:true,deltaY:120,...props}));
    const guest=document.createElement('div');
    guest.style.cssText='position:fixed;top:0;height:40px;overflow-y:auto';
    guest.innerHTML='<div style="height:400px">scroll</div>';
    document.body.append(guest);
    const ok=[wheel(guest),wheel(document.body,{ctrlKey:true}),wheel(document.body,{metaKey:true}),
      wheel(document.body,{shiftKey:true}),wheel(document.body,{deltaX:1}),wheel(document.body,{deltaY:12})];
    guest.remove();
    return ok;
  });
  assert.ok(skipped.every(Boolean), 'Modified, nested or fine input was intercepted');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(330);
  assert.ok(await page.evaluate(()=>document.body.dispatchEvent(new WheelEvent('wheel',
    {bubbles:true,cancelable:true,deltaY:120}))));
  await page.emulateMedia({reducedMotion:'no-preference'});
  console.log('Wheel, reverse, nested scrolling, zoom and reduced motion passed');

  await open('index.html');
  await page.evaluate(() => scrollTo({top:document.getElementById('archive').offsetTop-185,behavior:'instant'}));
  await page.waitForFunction(()=>document.querySelector('#archive.in-frame .pin'));
  await page.waitForTimeout(650);
  await page.evaluate(()=>{
    const layer=document.querySelector('#archive .pin');
    window.offsets=[];
    addEventListener('scroll',()=>offsets.push(layer.getBoundingClientRect().top),{passive:true});
  });
  for (const delta of [120,120,-120,-120]) {
    await page.mouse.wheel(0,delta);
    await page.waitForTimeout(460);
  }
  const top=await page.evaluate(()=>offsets);
  assert.ok(top.length>=4 && top.every(y=>Math.abs(y)<.5), 'Archive bounced');
  console.log('Archive alignment passed',top.length);

  await open('service-blog.html');
  await page.waitForFunction(()=>document.body.classList.contains('loaded') && document.querySelector('#beam').width>=1400);
  await page.evaluate(()=>{
    const canvas=document.getElementById('beam');
    window.sizes=[[canvas.width,canvas.height]];
    new MutationObserver(()=>sizes.push([canvas.width,canvas.height]))
      .observe(canvas,{attributes:true,attributeFilter:['width','height']});
    window.initial=+document.querySelector('#scrub').value;
  });
  for(const d of [120,120,120,120,-120]){
    await page.mouse.wheel(0,d);
    await page.waitForTimeout(145);
  }
  await page.waitForFunction(()=>+document.querySelector('#scrub').value!==initial);
  await page.waitForTimeout(1850);
  assert.deepEqual(await page.evaluate(()=>sizes),[[width,height]]);
  assert.deepEqual(errors,[]);
  console.log('Blog moved at stable desktop resolution',width,height);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try { await check(browser); } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
