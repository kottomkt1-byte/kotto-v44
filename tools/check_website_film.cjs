// Run with Playwright against an HTTP server with byte-range support.
// CHROMIUM_PATH=/usr/bin/chromium node tools/check_website_film.cjs http://127.0.0.1:8000/folio-93/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2]||'http://127.0.0.1:8000/folio-93/');

async function check(browser,mobile,native){
 const context=await browser.newContext({
  viewport:mobile?{width:390,height:720}:{width:1366,height:768},
  deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'
 });
 const page=await context.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 const go=y=>page.evaluate(top=>scrollTo({top,behavior:'instant'}),y);
 const see=async (test,n)=>page.waitForFunction(test,n,{timeout:10000});
 const visitFrame=n=>see(target=>Number(document.querySelector('.cinema208').dataset.frame)===target,n);
 const exposed=n=>see(target=>document.querySelector('.w-join').classList.contains('p-buffered')&&
  Number(document.querySelector('.p-motion').dataset.n)===target,n);
 try{
  const path=mobile?'service-website.html':'service-website-22-9.html';
  await page.goto(new URL(path+(native?'?native':''),base).href);
  await see(()=>window.ScrollTrigger?.getById('02c-channels'));
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(650);
  await see(()=>document.querySelector('#openingFilm').currentTime>0);
  const {x,travel,writing,scale,mirror,step}=await page.evaluate(()=>{
   const x=document.querySelector('#marketing').getBoundingClientRect().top+scrollY;
   const a=ScrollTrigger.getById('02c-writing'),b=ScrollTrigger.getById('02c-channels');
   return {x,travel:ScrollTrigger.getById('02c-search').start-x,
    writing:a.start,scale:(a.end-a.start)/a.animation.duration(),
    mirror:b.start,step:(b.end-b.start)/100};
  });
  const visit=t=>go(x+t*travel),film=t=>go(writing+t*scale);
  await visit(.04);
  await visitFrame(8);
  await visit(.15);
  await visitFrame(47);
  await visit(.28);
  await visitFrame(75);
  assert.equal(await page.locator('.cinema208').getAttribute('data-decoder'),native?'native':'codec');

  // A fast fling should only advance the film. The old automatic
  // five-question screen and its trigger must never cover a scene.
  await visit(.29);
  await page.waitForTimeout(230);
  await visit(.53);
  await page.waitForTimeout(100);
  assert.equal(await page.locator('.list211,.guide211,.contents211,.scanning211').count(),0);
  await visit(.55);
  await visitFrame(103);
  await page.locator('.cinema208').evaluate(el=>el.click());
  await see(()=>document.querySelector('#visit-theatre').open);
  assert.match(await page.locator('#visit-theatre video').getAttribute('src'),/\/visit\/visit-[mw]\.mp4$/);
  await page.locator('#visit-theatre').evaluate(el=>el.close());
  await page.waitForTimeout(600);
  await visit(.587+7.4*.045/45);
  await visitFrame(110);
  await visit(.587+8.4*.045/45);
  await visitFrame(111);
  await visit(.647);
  await see(()=>{
   const {state,frame,aim}=document.querySelector('.cinema208').dataset;
   return state==='read'&&aim===frame;
  });
  const settled=await page.locator('.cinema208').evaluate(el=>[+el.dataset.aim,+el.dataset.frame]);
  assert.ok(settled[0]>152&&settled[0]===settled[1],'visit rewound after a pause '+settled);
  // A backwards presentation timestamp can silently stall some decoders.
  // Verify displayed frames, not just the requested scroll positions.
  for(const n of [273,262,256,251,233,232,245]){
   await visit(.731+(n+.45-205)*.044/73);
   await visitFrame(n);
  }
  await visit(.9);
  await visitFrame(383);

  // The finger remains down until the scrub tests finish. No autoplay
  // timer should compete with these single-frame forward/reverse seeks.
  await film(80);
  await page.evaluate(()=>{
   const touch=new Event('touchstart');
   Object.defineProperty(touch,'touches',{value:[{clientX:60,clientY:500}]});
   window.dispatchEvent(touch);
  });
  if(!native){
   for(const n of [13,14,15,14]){
    await film(85+n*12/34);
    await exposed(n);
   }
   for(const n of [105,106,107,106,105,104,143,144,143]){
    await film(141+(n+.4-90)*26/110);
    await exposed(n);
   }
  }
  await film(112);
  await page.waitForTimeout(120);
  await film(115.15);
  await page.evaluate(()=>{
   const touch=new Event('touchend');
   Object.defineProperty(touch,'touches',{value:[]});
   window.dispatchEvent(touch);
  });
  await see(()=>!document.querySelector('#paris').paused&&document.querySelector('#paris').currentTime>2.2);
  for(const pos of [115.02,114.98,115.04,114.99]){
   await film(pos);
   await page.waitForTimeout(90);
   assert.ok(await page.evaluate(()=>document.querySelector('.w-join').classList.contains('p-screen')&&
    !document.querySelector('#paris').paused&&document.querySelector('#paris').currentTime>2),
   'touch recoil reset Paris playback');
  }
  await film(112);
  await see(()=>document.querySelector('.w-join').classList.contains('p-fold'));
  const edge=mirror+61.5*step;
  await go(edge-35);
  const selected=()=>page.locator('.showcase [aria-pressed=true]').getAttribute('data-ch');
  await see(()=>document.querySelector('.showcase [aria-pressed=true]')?.dataset.ch==='2');
  for(const delta of [2,-3,3,-2]){
   await go(edge+delta);
   await page.waitForTimeout(155);
   assert.equal(await selected(),'2');
  }
  await go(edge+35);
  await see(()=>document.querySelector('.showcase [aria-pressed=true]')?.dataset.ch==='3');
  for(const n of [96,132,116,114,115]){
   await go(mirror+(78.3+(n-80)*13.5/64)*step);
   await see(({n,native})=>{
    const scene=document.querySelector('.projection');
    const video=scene.querySelector('video');
    const shown=native?1+Math.floor(video.currentTime*24):+scene.querySelector('.salon-frame')?.dataset.n;
    return scene.classList.contains('live')&&shown===n&&(!native||!video.seeking);
   },{n,native});
  }
  const fonts=await page.evaluate(()=>performance.getEntriesByType('resource')
   .map(r=>r.name.split('/').pop()).filter(n=>n.endsWith('.woff2')));
  assert.ok(fonts.includes('wanted-website.woff2')&&!fonts.includes('WantedSansVariable.woff2'),fonts.join(', '));
  assert.deepEqual(errors,[]);
  console.log('PASS',path,mobile?'mobile':'desktop',native?'native':'WebCodecs');
 }catch(error){
  console.error(await page.evaluate(()=>({y:scrollY,visit:{...document.querySelector('.cinema208')?.dataset},
   paris:document.querySelector('.w-join')?.className,n:document.querySelector('.p-motion')?.dataset.n})),errors);
  throw error;
 }finally{await context.close()}
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true});
 try{
  await check(browser,true,false);
  await check(browser,false,false);
  await check(browser,true,true);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
