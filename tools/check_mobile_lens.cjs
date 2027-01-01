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
  const {enable,uniform3f,scissor,useProgram,checkFramebufferStatus}=gl;
  let program,initial;
  window.poses=[];window.regions=[];
  if(fallback)gl.checkFramebufferStatus=function(target){
   return this.canvas.id==='wall'?this.FRAMEBUFFER_UNSUPPORTED:checkFramebufferStatus.call(this,target);
  };
  gl.useProgram=function(p){
   if(this.canvas.id==='wall')program=p;
   return useProgram.call(this,p);
  };
  gl.uniform3f=function(loc,x,y,strength){
   if(this.canvas.id==='wall'){
    initial??=program;
    poses.push({x:x*innerWidth,y:y*innerHeight,strength,scrollY,pan:program!==initial});
   }
   return uniform3f.apply(this,arguments);
  };
  gl.enable=function(cap){
   if(this.canvas.id==='wall'&&cap===this.SCISSOR_TEST)regions.length=0;
   return enable.call(this,cap);
  };
  gl.scissor=function(x,y,w,h){
   if(this.canvas.id==='wall')regions.push({x,y,w,h});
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
 // The moving lens and surrounding strips must cover every pixel once.
 const parts=await page.evaluate(()=>regions);
 if(fallback)assert.equal(parts.length,0);
 else{
  const [width,height]=initial;
  assert.ok(parts.length>1);
  assert.equal(parts.reduce((total,p)=>total+p.w*p.h,0),width*height);
  for(const [i,a] of parts.entries()){
   assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=width&&a.y+a.h<=height);
   for(const b of parts.slice(i+1)){
    assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y,
     'Lens and surround overlap');
   }
  }
 }
 await send('touchEnd');
 // Reuse the identifier while the previous pressure imprint still exists.
 await send('touchStart',321);
 await at(321);
 assert.equal(await page.evaluate(()=>Math.round(poses[0].x)),321);
 await send('touchCancel');
 await page.waitForFunction(()=>poses.at(-1)?.strength===0);
 // A scroll update can arrive without a corresponding touchmove. The
 // finger stays over its point in the document until a new sample arrives.
 await page.evaluate(async()=>{
  const stage=document.querySelector('#intro');
  const emit=(type,y)=>stage.dispatchEvent(Object.assign(new Event(type,{bubbles:true}),{
   touches:y==null?[]:[{clientX:160,clientY:y,identifier:3}]
  }));
  const frame=()=>new Promise(requestAnimationFrame);
  emit('touchstart',504);
  emit('touchmove',502);
  await frame();await frame();
  emit('touchmove',501);
  scrollTo({top:1,behavior:'instant'});
  await frame();
  scrollTo({top:40,behavior:'instant'});
  await frame();await frame();await frame();await frame();
  // Conversely, the touch can lead the page by one frame. The next
  // scroll must not count this movement twice.
  emit('touchmove',442);
  await frame();
  scrollTo({top:60,behavior:'instant'});
  await frame();await frame();await frame();await frame();
  emit('touchcancel');
 });
 assert.ok(await page.evaluate(()=>poses.some(p=>p.scrollY===40&&p.strength>0&&p.y<475)),
  'Lens stalled between vertical touch samples');
 assert.ok(await page.evaluate(()=>poses.filter(p=>p.scrollY===60&&p.strength>0).at(-1)?.y>439),
  'Early touch sample was applied twice');
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
 await page.waitForFunction(()=>scrollY===0&&poses.at(-1)?.strength===0);
 await send('touchStart',170,510);
 for(const y of [480,438,400,370,325])await send('touchMove',170,y);
 await page.waitForFunction(()=>poses.some(p=>p.scrollY>60&&p.y<435&&p.strength>0));
 assert.equal(await page.evaluate(()=>poses.find(p=>p.scrollY>60).pan),!fallback);
 await page.waitForTimeout(180);
 await send('touchEnd');
 await page.waitForFunction(()=>scrollY>50&&poses.at(-1)?.strength===0);
 assert.equal(await page.evaluate(()=>Math.round(poses.at(-1).y)),325);
 // Reverse the native pan on a diagonal, including the edge at the top.
 await send('touchStart',110,191);
 for(let i=1;i<=12;i++)await send('touchMove',110+i*8,191+i*22);
 await send('touchEnd');
 await page.waitForFunction(()=>scrollY===0&&poses.at(-1)?.strength===0);
 const end=await page.evaluate(()=>poses.at(-1));
 assert.deepEqual([Math.round(end.x),Math.round(end.y)],[206,455]);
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
