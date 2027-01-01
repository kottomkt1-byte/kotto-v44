// Run with Playwright against an HTTP server with byte-range support.
// CHROMIUM_PATH=/usr/bin/chromium node tools/check_website_film.cjs http://127.0.0.1:8000/folio-93/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2]||'http://127.0.0.1:8000/folio-93/');

async function check(browser,mobile,native){
 const context=await browser.newContext({
  viewport:mobile?{width:390,height:720}:{width:1366,height:768},
  ...(mobile&&native?{screen:{width:390,height:844}}:{}),
  deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'
 });
 const page=await context.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 const go=y=>page.evaluate(top=>scrollTo({top,behavior:'instant'}),y);
 const see=async (test,n)=>page.waitForFunction(test,n,{timeout:10000});
 const visitFrame=n=>see(target=>Number(document.querySelector('.cinema208').dataset.frame)===target,n);
 const visitSample=n=>see(target=>Number(document.querySelector('.cinema208').dataset.sample)===target,n);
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
   const section=document.querySelector('#marketing');
   const x=section.getBoundingClientRect().top+scrollY;
   const a=ScrollTrigger.getById('02c-writing'),b=ScrollTrigger.getById('02c-channels');
   return {x,travel:section.offsetHeight-2*document.querySelector('.visit-stage').offsetHeight,
    writing:a.start,scale:(a.end-a.start)/a.animation.duration(),
    mirror:b.start,step:(b.end-b.start)/100};
  });
  const visit=t=>go(x+t*travel),film=t=>go(writing+t*scale);
  await visit(.04);
  await visitFrame(8);
  // At one CSS pixel per refresh, a close-up must not repeat the same
  // exposure. Check actual displayed frames on both sides of each join.
  async function onePixel(t,start,before,after,caption){
   const anchor=x+travel*t;
   // Approach quickly in both directions. A preview key on release must
   // settle on the exact exposure, even without another scroll event.
   for(const dir of [1,-1]){
    await page.evaluate(async({y,dir})=>{
     for(let i=5;i>=0;i--){
      scrollTo({top:y-32*i*dir,behavior:'instant'});
      await new Promise(requestAnimationFrame);
     }
    },{y:Math.round(anchor),dir});
    const distance=await page.evaluate(()=>scrollY)-anchor;
    await visitSample(start+Math.round(distance*(distance<0?before:after)/travel));
   }
   let prior;
   for(const i of [-4,-3,-2,-1,0,1,2,3,4,3,2,1,0,-1,-2,-3,-4]){
    await go(Math.round(anchor)+i);
    const distance=await page.evaluate(()=>scrollY)-anchor;
    const sample=start+Math.round(distance*(distance<0?before:after)/travel);
    await visitSample(sample);
    assert.notEqual(sample,prior);
    prior=sample;
    if(caption){
     assert.equal(await page.locator('#marketing').getAttribute('data-visit'),sample<start?'04':'05');
     assert.equal(await page.locator('.passage208.chosen211').count(),1);
    }
   }
  }
  await onePixel(.04,512,512/.08,592/.091);
  assert.equal(+await page.locator('.cinema208').getAttribute('data-frame'),8);
  await visit(.258);
  await visitFrame(47);
  await visit(.3875);
  await visitFrame(75);
  // Step over both matched joins; the old and new captions must never
  // appear together, and reversing must recover exactly the same exposure.
  await onePixel(.522,3063,840/.13,182/.028,true);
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
  if(mobile&&native){
   // A custom tab reserves 124px for browser UI. The caption must stay
   // clear of it without following every toolbar movement during a swipe.
   const pose=()=>page.evaluate(()=>{
    const box=document.querySelector('.rush211').getBoundingClientRect();
    return [scrollY,+document.querySelector('.cinema208').dataset.frame,box.top,box.height];
   });
   const initial=await pose();
   assert.ok(initial[2]+.89*initial[3]<720,'caption covered by browser toolbar');
   for(const height of [844,720]){
    await page.setViewportSize({width:390,height});
    await page.waitForTimeout(260);
    assert.deepEqual(await pose(),initial,'toolbar shifted the visit');
   }
  }
  await page.locator('.cinema208').evaluate(el=>el.click());
  await see(()=>document.querySelector('#visit-theatre').open);
  assert.match(await page.locator('#visit-theatre video').getAttribute('src'),/\/visit\/visit-[mw]\.mp4$/);
  await page.locator('#visit-theatre').evaluate(el=>el.close());
  await page.waitForTimeout(600);
  await visit(.55+7*.102/65);
  await visitFrame(110);
  await visit(.55+8*.102/65);
  await visitFrame(111);
  await visit(.647);
  await visitFrame(165);
  await page.waitForTimeout(450);
  const settled=await page.locator('.cinema208').evaluate(el=>[+el.dataset.aim,+el.dataset.frame]);
  assert.deepEqual(settled,[165,165],'visit moved after a pause');
  // A backwards presentation timestamp can silently stall some decoders.
  // Verify displayed frames, not just the requested scroll positions.
  for(const n of [273,262,256,251,233,232,245]){
   await visit(.717+(n-205)*.079/73);
   await visitFrame(n);
  }
  await onePixel(.796+34*.083/56,4692,560/.083,560/.083);
  await visit(.978);
  await visitFrame(383);
  await visitSample(5353);
  // Reversing through the last and first shots used to restart autoplay.
  // Each shot must stay on the selected frame until the user scrolls.
  for(const [t,n] of [[.929,359],[.83,301],[.717,205],[.55,103],[.392,76],[.262,48],[.131,16],[.04,8]]){
   await visit(t);
   await visitFrame(n);
   await page.waitForTimeout(180);
   assert.equal(+await page.locator('.cinema208').getAttribute('data-frame'),n);
  }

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
