// Usage: node tools/check_mobile_lens.cjs http://127.0.0.1:8000/folio-93/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8000/folio-93/';

async function check(browser,fallback){
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,
  isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(fallback=>{
  const gl=WebGL2RenderingContext.prototype;
  const {getExtension,uniform3f,scissor}=gl;
  window.poses=[];window.patches=0;
  if(fallback)gl.getExtension=function(name){
   if(this.canvas.id==='wall'&&name.includes('color_buffer'))return null;
   return getExtension.call(this,name);
  };
  gl.uniform3f=function(loc,x,y,strength){
   if(this.canvas.id==='wall')poses.push({x:x*innerWidth,y:y*innerHeight,strength});
   return uniform3f.apply(this,arguments);
  };
  gl.scissor=function(){
   if(this.canvas.id==='wall')window.patches++;
   return scissor.apply(this,arguments);
  };
  addEventListener('touchstart',()=>{poses.length=0},{passive:true});
 },fallback);
 await page.goto(base);
 await page.waitForSelector('#wall.ready');
 const size=()=>page.locator('#wall').evaluate(c=>[c.width,c.height]);
 const initial=await size();
 const client=await context.newCDPSession(page);
 const send=(type,x,y=214)=>client.send('Input.dispatchTouchEvent',{type,
  touchPoints:x==null?[]:[{x,y,id:1}]});
 const at=x=>page.waitForFunction(x=>{
  const p=poses.at(-1);
  return p?.strength>0&&Math.abs(p.x-x)<1&&Math.abs(p.y-214)<1;
 },x,{timeout:4000});
 await send('touchStart',54);
 await at(54);
 // Chromium delivers pointermove before it recognizes this as a drag.
 await send('touchMove',59);
 await at(59);
 for(const x of [80,118,162,197,155,98])await send('touchMove',x);
 await at(98);
 assert.deepEqual(await size(),initial);
 assert.equal(await page.evaluate(()=>scrollY),0);
 assert.equal(await page.evaluate(()=>patches>0),!fallback);
 await send('touchEnd');
 // Reuse the identifier while the previous pressure imprint still exists.
 await send('touchStart',321);
 await at(321);
 assert.equal(await page.evaluate(()=>Math.round(poses[0].x)),321);
 await send('touchCancel');
 await page.waitForFunction(()=>poses.at(-1)?.strength===0);
 await send('touchStart',170,510);
 for(const y of [480,438,400,370,325])await send('touchMove',170,y);
 await send('touchEnd');
 await page.waitForFunction(()=>scrollY>50&&poses.at(-1)?.strength===0);
 assert.deepEqual(await size(),initial);
 assert.equal(await page.locator('#wall').evaluate(c=>c.getContext('webgl2').getError()),0);
 assert.deepEqual(errors,[]);
 await context.close();
 console.log('Opening touch lens passed ('+(fallback?'full draw':'cached relief')+')');
}

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader']});
 try{for(const fallback of [false,true])await check(browser,fallback)}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
