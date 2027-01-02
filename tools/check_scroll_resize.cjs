// Run against a local preview. No forms are submitted.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2]||'http://127.0.0.1:8000/folio-93/');

async function checkPlace(page,mobile){
 const ratio=mobile?.54:.38;
 await page.goto(new URL('service-place.html',base).href);
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForFunction(()=>document.querySelector('#fallback').hidden&&
   (!document.documentElement.classList.contains('mobile')||document.querySelector('#stage.ready')));
 await page.evaluate(f=>scrollTo(0,Math.round(f*(document.scrollingElement.scrollHeight-innerHeight))),ratio);
 await page.waitForFunction(f=>Math.abs(ScrollTrigger.getAll()[0].animation.progress()-f)<.0002,ratio);
 await page.setViewportSize(mobile?{width:390,height:760}:{width:1440,height:900});
 await page.waitForFunction(f=>{
  const root=document.scrollingElement,max=root.scrollHeight-root.clientHeight;
  return ScrollTrigger.getAll()[0].end===max&&Math.abs(scrollY-f*max)<2;
 },ratio);

 // Reach the map through native scrolling. Do not refresh or seek the trigger.
 await page.keyboard.press('End');
 await page.waitForFunction(()=>{
  const map=document.querySelector('#placeMap'),t=ScrollTrigger.getAll()[0];
  return !map.hidden&&!map.inert&&t.progress===1&&t.animation.progress()===1;
 });
 const link=page.locator('#mapNote a');
 if(mobile)await link.tap();else await link.click();
 await page.waitForURL(new URL('contact.html?service=place',base).href);
 assert.equal(await page.locator('#topic').inputValue(),'place');
}

async function checkCafe(page){
 await page.goto(new URL('service-cafe.html',base).href);
 await page.waitForFunction(()=>window.filmReady);
 await page.mouse.move(680,500);
 // Resize after the wheel reaches its destination but before the camera does.
 for(const [delta,goal,height,id] of [[2700,3,720,'criteria'],[-2160,0,900,'opening']]){
  await page.mouse.wheel(0,delta);
  await page.waitForFunction(n=>{
   const scene=Number(document.querySelector('.index').textContent);
   return scrollY===n*innerHeight&&scene>1&&scene<4;
  },goal);
  await page.setViewportSize({width:1440,height});
  await page.waitForFunction(n=>scrollY===n*innerHeight&&
    Number(document.querySelector('.index').textContent)===n+1,goal);
  assert.equal(await page.locator('.scene[aria-current]').getAttribute('href'),'#'+id);
  if(goal)await page.waitForSelector('#criteria.active:not([inert])');
 }
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  for(const [name,width,height,check] of [
   ['Place mobile',390,844,checkPlace],['Place desktop',1440,720,checkPlace],['Cafe',1440,900,checkCafe]
  ]){
   const mobile=width===390,errors=[];
   const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,
    reducedMotion:'no-preference',locale:'ko-KR'});
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(10000);
   try{
    await check(page,mobile);
    assert.deepEqual(errors,[]);
    console.log(name+' resize passed');
   }catch(error){
    console.error(name,error,errors);
    process.exitCode=1;
   }finally{await page.close()}
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
