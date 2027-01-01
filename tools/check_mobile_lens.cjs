// Usage: node tools/check_mobile_lens.cjs http://127.0.0.1:8000/folio-93/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8000/folio-93/';

// The animation can draw at 60 Hz while alternating between a large and
// a small displacement. Feed the actual renderer a regular 30 Hz trace,
// using a deterministic display clock independent of the test machine.
async function checkCadence(page){
 const result=await page.evaluate(async()=>{
  const src=performance.getEntriesByType('resource').find(r=>r.name.includes('/pair-93/wall.js'));
  const {startWall}=await import(src.name);
  const canvas=document.createElement('canvas');
  const w=96,h=208;
  const state={w,h,active:true,moving:false,intro:1,scroll:0,
   metrics:{studio:h,bio:h*6,end:h*20}};
  const draw=await startWall(canvas,state,()=>{});
  const gl=canvas.getContext('webgl2'),uniform=gl.uniform3f;
  let x,y,now=0,worst=0,startError=0;
  gl.uniform3f=function(loc,a,b,s){
   x=a*w;y=b*h;
   return uniform.call(this,loc,a,b,s);
  };
  for(const hz of [60,90,120]){
   const n=hz/30;
   for(const [dx,dy] of [[0,-4],[0,4],[4,0],[-4,0],[4,-2],[-4,-2],[2,4],[-2,4]]){
    const point={held:true};
    for(let i=0;i<n*11;i++){
     const k=Math.floor(i/n)-5,px=w/2+dx*k,py=h/2+dy*k;
     state.scroll=dy?h/2-py+26:0;
     const a=x,b=y;
     point.x=px/w;point.y=py/h;point.t=now+=1000/hz;
     draw(now,point);
     if(i===0)startError=Math.max(startError,Math.hypot(x-px,y-py));
     if(i>=n*6)worst=Math.max(worst,Math.hypot(x-a-dx/n,y-b-dy/n));
    }
   }
  }
  // The same finger can stop the render loop without lifting. The first
  // new sample should move the lens, but should not jump the entire gap.
  const point={held:true,x:.5,y:.5,t:now};
  let running=true;
  for(let i=0;i<95&&running;i++)running=draw(now+=1000/60,point);
  const from=x;
  point.x+=8/w;
  point.t=now+=380;
  draw(now,point);
  const resumed=x-from;
  const error=gl.getError();
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return {worst,startError,error,running,resumed};
 });
 assert.equal(result.error,0);
 assert.ok(result.startError<.01,'Stale position at the start of a new gesture');
 assert.ok(result.worst<.05,'Uneven frame steps: '+result.worst);
 assert.ok(!result.running&&result.resumed>1&&result.resumed<5,'Jump after a stationary touch');
 console.log('Opening lens step checks passed at 60, 90 and 120 Hz');
}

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
  const emit=(type,y,x=160)=>stage.dispatchEvent(Object.assign(new Event(type,{bubbles:true}),{
   touches:y==null?[]:[{clientX:x,clientY:y,identifier:3}]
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
  // A shallow diagonal continues horizontally between samples. A late
  // confirmation of the bridged position must not stall the next step.
  emit('touchmove',436,172);
  scrollTo({top:66,behavior:'instant'});
  await frame();
  scrollTo({top:72,behavior:'instant'});
  await frame();
  emit('touchmove',430,184);
  scrollTo({top:78,behavior:'instant'});
  await frame();await frame();await frame();await frame();await frame();
  emit('touchcancel');
 });
 assert.ok(await page.evaluate(()=>poses.some(p=>p.scrollY===40&&p.strength>0&&p.y<475)),
  'Lens stalled between vertical touch samples');
 assert.ok(await page.evaluate(()=>poses.filter(p=>p.scrollY===60&&p.strength>0).at(-1)?.y>439),
  'Early touch sample was applied twice');
 assert.ok(await page.evaluate(()=>poses.some(p=>p.scrollY===78&&p.x>190&&p.y<428)),
  'Lens stalled on a shallow diagonal');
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
 if(!fallback)await checkCadence(page);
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
