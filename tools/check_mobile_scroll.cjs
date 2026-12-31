// Run against a locally served checkout with Playwright and Chromium.
// Usage: node tools/check_mobile_scroll.cjs http://127.0.0.1:8000/folio-93/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2] || 'http://127.0.0.1:8000/folio-93/');

async function check(browser,width,height){
 const context=await browser.newContext({
  viewport:{width,height},screen:{width,height},deviceScaleFactor:2,
  isMobile:true,hasTouch:true,locale:'ko-KR',reducedMotion:'no-preference'
 });
 const page=await context.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 const jump=async top=>{
  await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),top);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 };
 const load=async path=>{
  await page.goto(new URL(path,base).href,{waitUntil:'load'});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(700);
 };
 const visible=selector=>page.locator(selector).isVisible();

 await load('service-website.html');
 await page.waitForFunction(()=>window.ScrollTrigger?.getById('02c-channels'));
 const top=await page.locator('#marketing').evaluate(el=>Math.ceil(el.getBoundingClientRect().top+scrollY));
 const sheet=()=>page.locator('.visit-sheet').evaluate(el=>Number(getComputedStyle(el).opacity));
 await jump(top+3);
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.visit-sheet')).opacity==='1');
 for(const offset of [-1,-2,-1,-5,1]){
  await jump(top+offset);
  assert.ok(await visible('.visit-stage'),'Visit stage hidden on a tiny reversal');
  assert.equal(await sheet(),1,'Hinge animation restarted on a tiny reversal');
 }
 await jump(top-70);
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.visit-stage')).visibility==='hidden');
 assert.ok(await visible('.hinge-plate'),'Reverse reveal did not return to the hinge');
 await jump(top+5);
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.visit-sheet')).opacity==='1');

 // Preserve the salon text layer as the mobile browser toolbar changes height.
 const start=await page.evaluate(()=>{
  const {start,end}=ScrollTrigger.getById('02c-channels');
  return Math.round(start+(end-start)*.36);
 });
 await jump(start);
 const scene=await page.locator('.salon .plate-index').elementHandle();
 for(const change of [-20,-40,-60,-40,-20,0]){
  await page.setViewportSize({width,height:height+change});
  await page.waitForTimeout(200);
  assert.ok(await scene.evaluate(el=>el.isConnected),'Salon replaced its text layer');
 }
 await page.waitForFunction(()=>document.querySelector('#channels .salon').clientHeight===innerHeight);
 const stops=await page.evaluate(()=>{
  const t=ScrollTrigger.getById('02c-writing');
  return [80,91,98,106,118].map(p=>t.start+p/(140+270/4.7)*(t.end-t.start));
 });
 for(const y of [...stops,...stops.slice().reverse()]){
  await jump(y);
  const delta=await page.evaluate(()=>{
   const box=selector=>document.querySelector(selector).getBoundingClientRect();
   return Math.abs(box('.p-window').top-box('.w-reader').top);
  });
  assert.ok(delta<1.5,'Moving mask displaced the film at '+y);
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>!document.documentElement.classList.contains('mirrors-live'));
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.waitForFunction(()=>document.documentElement.classList.contains('mirrors-live'));

 await load('service-hpblog.html');
 assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollSnapType),'none');
 await load('service-cafe.html');
 // Release a short touch with little momentum. Each swipe should finish
 // in its own direction instead of snapping back to the starting page.
 const client=await context.newCDPSession(page);
 for(const direction of [1,-1]){
  const y=direction>0?height*.76:height*.27;
  const send=(type,v)=>client.send('Input.dispatchTouchEvent',{type,
   touchPoints:v==null?[]:[{id:1,x:width*.45,y:v}]});
  await send('touchStart',y);
  for(let i=1;i<=7;i++)await send('touchMove',y-direction*i*25);
  await page.waitForTimeout(160);
  await send('touchEnd');
  await page.waitForFunction(d=>Math.abs(scrollY-(d>0?document.querySelector('.frame').offsetHeight:0))<2,direction);
  await page.waitForTimeout(250);
 }

 await load('');
 await page.waitForFunction(()=>document.documentElement.classList.contains('touch-film'));
 for(const y of [1.07,1.5,1.07]){
  await jump(height*y);
  assert.equal(await page.locator('.coast-frame').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
 }
 assert.deepEqual(errors,[]);
 await context.close();
 console.log(width+'x'+height+' passed');
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,
  args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{
  for(const viewport of [[390,844],[360,800]])await check(browser,...viewport);
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
