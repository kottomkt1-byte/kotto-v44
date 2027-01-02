// Run with the same local server as check_mobile_scroll.cjs.
// ENGINE=webkit selects Playwright's WebKit when installed.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2]||'http://127.0.0.1:8000/folio-93/');
const apple=process.env.ENGINE==='webkit';

async function check(browser){
 const width=390,height=665;
 const context=await browser.newContext({
  viewport:{width,height},screen:{width,height:844},deviceScaleFactor:2,
  hasTouch:true,isMobile:true,reducedMotion:'no-preference',locale:'ko-KR'
 });
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const open=async url=>{
  await page.goto(new URL(url,base).href);
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(650);
 };
 const jump=async top=>{
  await page.evaluate(top=>scrollTo({top,behavior:'instant'}),top);
  await page.waitForTimeout(600);
 };
 // Cross both the 690px and 730px breakpoints in small steps and reverse.
 // Each stop measures the real DOM, including text and the canvas, at rest.
 async function toolbar(name,selectors,heights=[683,707,754,710,height]){
  const read=()=>page.evaluate(list=>[scrollY,...list.flatMap(s=>{
   const box=document.querySelector(s).getBoundingClientRect();
   return [box.top,box.width,box.height];
  })],selectors);
  const start=await read();
  for(const next of heights){
   await page.setViewportSize({width,height:next});
   await page.waitForTimeout(360);
   const values=await read();
   assert.ok(values.every((n,i)=>Math.abs(n-start[i])<1.1),
    name+' shifted at '+next+'px '+JSON.stringify({start,values}));
  }
 }
 await open('');
 await page.waitForSelector('html.touch-film');
 // Enter and leave both scroll states without moving the navigation row.
 const header=()=>page.locator('.home-header').evaluate(el=>{
  const center=e=>{const r=e.getBoundingClientRect();return r.top+r.height/2};
  return [el.getBoundingClientRect().top,center(el.querySelector('.work-toggle')),center(el.querySelector('#menu'))];
 });
 const initialRow=await header();
 for(const fraction of [.1,.25,.75,1.65,.5,.1,0]){
  await jump(height*fraction);
  const actual=await header();
  assert.ok(actual.every((v,i)=>Math.abs(v-initialRow[i])<.5),
   'Home header moved at '+fraction+' screens: '+JSON.stringify({initialRow,actual}));
 }
 await jump(await page.locator('#studio').evaluate(el=>el.offsetTop+30));
 await toolbar('Studio',['.home-header','.mission h2','.mission .routes']);
 await jump(await page.evaluate(()=>document.querySelector('#services').offsetTop-
   document.querySelector('#optics .pin').clientHeight));
 await toolbar('Offers',['.ad-pair .work-link','.ad-pair .offer h3']);
 await jump(await page.evaluate(()=>document.documentElement.scrollHeight));
 await toolbar('Contact',['#contact .end button']);

 await open('service-cafe.html');
 await page.waitForFunction(()=>window.filmReady);
 // Hold the cafe's snap timer while the native scroll is between two stops.
 await page.evaluate(()=>{
  const stage=document.querySelector('.frame');
  stage.dispatchEvent(Object.assign(new Event('touchstart'),{touches:[{clientX:80,clientY:400}]}));
  window.resets=0;
  new MutationObserver(entries=>window.resets+=entries.length).observe(document.getElementById('glass'),
   {attributes:true,attributeFilter:['width','height']});
 });
 await jump(height*.41);
 await toolbar('Cafe',['.frame','#glass']);
 assert.equal(await page.evaluate(()=>window.resets),0,'Cafe canvas resized mid-swipe');
 await page.locator('.frame').dispatchEvent('touchcancel');
 await page.evaluate(()=>window.performanceReview.visit(5,true));
 await page.waitForTimeout(360);
 await toolbar('Cafe contact',['.frame'],[701,747,height]);

 await open('service-blog.html');
 await page.waitForFunction(()=>document.querySelector('.film-scroll .stage.drawn'));
 await jump(await page.evaluate(()=>(document.documentElement.scrollHeight-innerHeight)*.41));
 // 390/609 also crosses the 5:8 typography breakpoint.
 await toolbar('Blog',['.stage','.world .word'],[609,685,754,height]);

 await open('service-website.html');
 await page.waitForFunction(()=>window.ScrollTrigger?.getById('02c-writing'));
 await jump(await page.evaluate(()=>ScrollTrigger.getById('02c-writing').start-innerHeight*.18));
 const stroke=()=>page.locator('#writing .marked path').first().evaluate(e=>parseFloat(getComputedStyle(e).strokeDashoffset));
 const initial=await stroke();
 assert.ok(initial>0&&initial<1,'Expected the stroke to be partly drawn');
 await toolbar('Writing',['.w-reader'],[754]);
 assert.equal(await stroke(),initial,'Toolbar redrew the ink');
 assert.deepEqual(errors,[]);
 await context.close();
 console.log('Mobile toolbar checks passed');
}

(async()=>{
 const browser=apple?await webkit.launch():await chromium.launch({
  executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']
 });
 try{await check(browser)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
