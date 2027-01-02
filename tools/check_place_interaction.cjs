// Exercise public controls, including detents where the picker used to be inert.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2] || 'http://127.0.0.1:4190/folio-93/');
const url=new URL('service-place.html',base);

async function ready(page,layout){
 await page.waitForFunction(name=>{
   const triggers=window.ScrollTrigger?.getAll();
   const stage=document.querySelector('#stage');
   return document.documentElement.classList.contains(name)&&
      (name==='desktop'||stage?.classList.contains('ready'))&&
      document.querySelector('#fallback').hidden&&triggers?.length===1&&
      triggers[0].end===document.scrollingElement.scrollHeight-document.documentElement.clientHeight;
 },layout);
}

async function waitPosition(page,label){
 await page.waitForFunction(key=>{
   const t=ScrollTrigger.getAll()[0];
   const target=t.animation.labels[key]/t.animation.duration();
   return Math.abs(target*t.end-scrollY)<1.5&&Math.abs(t.animation.progress()-target)*t.end<1.5;
 },label);
}

async function swipe(page,distance){
 const session=await page.context().newCDPSession(page);
 try{
   const send=(type,i=0)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:
     type==='touchEnd'?[]:[{x:180,y:Math.round(430+distance*(.5-i/8))}]});
   await send('touchStart');
   for(let i=1;i<=8;i++){await send('touchMove',i);await page.waitForTimeout(30)}
   await page.waitForTimeout(175);
   await send('touchEnd');
 } finally {await session.detach()}
}

async function checkPicker(page,mobile){
 await page.goto(url.href);
 await ready(page,mobile?'mobile':'desktop');
 const menuY=()=>page.locator('.navKey svg').evaluate(el=>el.getBoundingClientRect().top);
 const top=await menuY();
 if(mobile)await swipe(page,230);
 else await page.mouse.wheel(0,240);
 await page.waitForSelector('#stage:not(.atStart)');
 assert.equal(await menuY(),top,'Menu shifted on leaving the opening');
 await page.evaluate(()=>location.hash='desk');
 await waitPosition(page,'desk');
 const y=await page.evaluate(()=>scrollY);
 if(mobile)await swipe(page,87);
 else await page.mouse.wheel(0,120);
 await page.waitForFunction(start=>scrollY>start+65,y);
 await page.waitForTimeout(500);
 const print=page.locator('.print[data-photo=inside]');
 const pos=await print.evaluate(el=>{
   const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
   const prompt=document.getElementById('editor');
   return {x,y,hit:el.contains(document.elementFromPoint(x,y)),opacity:+getComputedStyle(prompt).opacity,scroll:scrollY};
 });
 assert.ok(pos.opacity>.5&&pos.hit,JSON.stringify(pos));
 if(mobile)await page.touchscreen.tap(pos.x,pos.y);
 else await page.mouse.click(pos.x,pos.y);
 await page.waitForFunction(()=>document.querySelector('#stage[data-selected=inside][data-state=result]')&&
   document.getElementById('choiceName').textContent==='실내');
 await page.keyboard.press('End');
 await waitPosition(page,'map');
 assert.equal(await menuY(),top);
 assert.equal(await page.locator('#photoPin').getAttribute('data-photo'),'inside');
 await page.keyboard.press('Home');
 await waitPosition(page,'top');
 assert.equal(await menuY(),top);
 console.log(mobile?'Touch':'Wheel',pos.scroll,'selected inside, fixed menu',top);
}

async function checkLayouts(page){
 let navigations=0;
 page.on('framenavigated',frame=>{if(frame===page.mainFrame())navigations++});
 await page.goto(url.href+'#desk');
 await ready(page,'mobile');
 await waitPosition(page,'desk');
 const entries=navigations;
 const resize=async(width,layout,key)=>{
   await page.setViewportSize({width,height:900});
   await ready(page,layout);
   await waitPosition(page,key);
   assert.equal(await page.locator('#stage').evaluate(e=>e.clientWidth),layout==='desktop'?width:560);
   assert.equal(await page.locator('#reel').count(),1);
 };
 await resize(1440,'desktop','desk');
 await page.locator('.print[data-photo=exam]').click();
 await page.waitForSelector('#stage[data-selected=exam][data-state=result]');
 await resize(760,'mobile','day');
 assert.equal(await page.locator('#choiceName').textContent(),'검안실');
 await page.evaluate(()=>{
   const t=ScrollTrigger.getAll()[0];
   scrollTo(0,Math.round(t.end*t.animation.labels.night/t.animation.duration()));
 });
 await waitPosition(page,'night');
 await page.locator('#save').click();
 await resize(1440,'desktop','night');
 assert.equal(await page.locator('#save').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#save span').textContent(),'저장됨');
 await resize(760,'mobile','night');
 assert.equal(await page.locator('#save').getAttribute('aria-pressed'),'true');
 await page.keyboard.press('End');
 await waitPosition(page,'map');
 for(const width of [1440,760,1440]){
   await resize(width,width===760?'mobile':'desktop','map');
   assert.equal(await page.locator('#photoPin').getAttribute('data-photo'),'exam');
   assert.equal(await page.locator('#placeMap').evaluate(el=>el.hidden||el.inert),false);
 }
 assert.equal(navigations,entries,'Changing layouts reloaded the document');
 await page.locator('.navKey').click();
 await page.locator('#placeNav .local').click();
 await page.locator('#placeNav [data-go=desk]').click();
 await waitPosition(page,'desk');
 await page.waitForSelector('#picker:not([inert])');
 assert.equal(await page.locator('#placeNav').evaluate(nav=>nav.open),false);
 console.log('Layout changes kept one trigger, selected photo, scene and menu');
}

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
   for(const [width,height,touch] of [[1440,900,false],[390,844,true],[760,900,false]]){
     const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'no-preference'});
     page.setDefaultTimeout(8000);
     const errors=[];
     page.on('pageerror',error=>errors.push(error.message));
     page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),new URL(r.url()).pathname])});
     if(width===760)await checkLayouts(page);
     else await checkPicker(page,touch);
     assert.deepEqual(errors,[]);
     await page.close();
   }
 } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
