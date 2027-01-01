// Usage: node tools/check_scroll_recovery.cjs http://127.0.0.1:8000/folio-93/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8000/folio-93/';

// Hold back the last bytes to distinguish progressive playback from a
// poster. Exercise the same export again through the native video fallback.
async function checkSea(page,mobile){
 await page.goto(new URL('about.html',base).href);
 const result=await page.evaluate(async mobile=>{
  const {seaFrames}=await import('./swell.js');
  const original=window.fetch,decoder=window.VideoDecoder;
  const sleep=()=>new Promise(resolve=>setTimeout(resolve,30));
  const video=document.createElement('video');
  const data=await (await original(mobile?'current-tall.mp4':'current-wide.mp4')).arrayBuffer();
  const cut=Math.floor(data.byteLength*.43);
  let finish,requests=0;
  window.fetch=(path,...args)=>{
   if(!String(path).includes('current-'))return original(path,...args);
   requests++;
   return Promise.resolve(new Response(new ReadableStream({start(controller){
    controller.enqueue(new Uint8Array(data,0,cut));
    finish=()=>{controller.enqueue(new Uint8Array(data,cut));controller.close()};
   }}),{headers:{'Content-Type':'video/mp4','Content-Length':data.byteLength}}));
  };
  const frames=[];
  try{
   for(const native of [false,true]){
    if(native)window.VideoDecoder=undefined;
    // The preview uses whole frames. Hold a finger at a fractional position
    // after a fast swipe, without sending a touchend to force a refresh.
    const sheets=mobile?{warm(){},clear(){},get:n=>n===246?{page:{},frame:n}:null}:null;
    const sea=seaFrames(video,()=>{},mobile,sheets);
    const expect=async n=>{
     for(let i=0;i<150;i++){
      const sample=sea.sample(n,false);
      sea.seek(!!sample.image,sample.hold);
      if(sample.frame===n&&sample.fresh){frames.push(n);return}
      await sleep();
     }
     throw Error('Sea frame unavailable '+n);
    };
    try{
     sea.warm(mobile?.46:1.6);
     if(!native)await expect(42);
     sea.sample(250,false);
     finish();
     await expect(250);await expect(176);await expect(327);await expect(0);
     if(mobile){
      if(!sea.sample(245.75,true).page)throw Error('Expected a fast swipe preview');
      for(let i=0;;i++){
       const sample=sea.sample(245.75,true);
       sea.seek(!!sample.image,sample.hold);
       if(sample.fresh&&sample.image&&Math.round(sample.frame+(sample.blend||0))===246)break;
       if(i>=120)throw Error('Preview outlasted the fast swipe');
       await sleep();
      }
     }
    }finally{sea.hide(true)}
   }
  }finally{window.fetch=original;window.VideoDecoder=decoder}
  return {requests,frames};
 },mobile);
 assert.deepEqual(result,{requests:2,frames:[42,250,176,327,0,250,176,327,0]});
}

async function checkResolution(page){
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
 await page.waitForSelector('#wall.ready');
 const sizes=await page.evaluate(async()=>{
  const section=document.querySelector('#optics');
  const top=section.getBoundingClientRect().top+scrollY;
  const run=section.offsetHeight-section.querySelector('.pin').clientHeight;
  const tick=()=>new Promise(requestAnimationFrame);
  const result=[];
  for(const progress of [0,.48,.79,.91]){
   const c=document.querySelector(progress?'.refraction':'#wall');
   const size=()=>[c.width,c.height];
   scrollTo({top:progress?top+run*progress:0,behavior:'instant'});
   for(let i=0;progress&&c.style.opacity!=='1'&&i<200;i++)await tick();
   if(progress&&c.style.opacity!=='1')throw Error('Lost the wave or tower canvas');
   await new Promise(resolve=>setTimeout(resolve,700));
   await tick();await tick();
   const rest=size();
   for(const dy of [8,-4]){
    scrollBy({top:dy,behavior:'instant'});
    await tick();await tick();
    result.push({progress,rest,drag:size()});
   }
  }
  return result;
 });
 for(const {progress,rest,drag} of sizes)assert.deepEqual(drag,rest,'Resolution changed at '+progress);
}

async function check(browser,mobile){
 const context=await browser.newContext({
  viewport:mobile?{width:390,height:844}:{width:1440,height:900},
  deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,locale:'ko-KR',
  reducedMotion:'no-preference'
 });
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base);
 if(!mobile){
  await page.evaluate(()=>{
   window.cancelled=[];
   addEventListener('wheel',e=>cancelled.push(e.defaultPrevented),{passive:true});
  });
  let y=0;
  for(const delta of [120,120,-120,120,-120,-120]){
   await page.mouse.wheel(0,delta);
   y+=delta;
   await page.waitForFunction(y=>Math.abs(scrollY-y)<2,y);
  }
  assert.deepEqual(await page.evaluate(()=>cancelled),Array(6).fill(false));
  // Resizing only the height used to push the reader several shots ahead.
  for(const [id,offset] of [['archive',.3],['optics',3]]){
   await page.evaluate(([id,offset])=>{
    scrollTo({top:document.getElementById(id).offsetTop+offset*innerHeight,behavior:'instant'});
   },[id,offset]);
   await page.waitForFunction(([id,offset])=>Math.abs(document.getElementById(id).getBoundingClientRect().top+offset*innerHeight)<2,[id,offset]);
   await page.waitForTimeout(500);
   for(const height of [790,900]){
    await page.setViewportSize({width:1440,height});
    await page.waitForFunction(([id,offset,height])=>innerHeight===height&&
     Math.abs(document.getElementById(id).getBoundingClientRect().top+offset*height)<2,[id,offset,height]);
   }
  }
 }
 await page.evaluate(()=>scrollTo({top:document.querySelector('#archive').offsetTop+60,behavior:'instant'}));
 const paper=page.locator('.memory canvas');
 const ready=()=>page.waitForFunction(()=>{
  const c=document.querySelector('.memory canvas');
  return c.closest('.passage.ready')&&getComputedStyle(c).opacity==='1'&&Number(c.dataset.pages)===1325;
 });
 await ready();
 const supported=await paper.evaluate(c=>{
  window.loss=c.getContext('webgl2').getExtension('WEBGL_lose_context');
  return !!window.loss;
 });
 assert.ok(supported,'Test requires WEBGL_lose_context');
 for(let n=0;n<2;n++){
  await page.evaluate(()=>loss.loseContext());
  await page.waitForFunction(()=>!document.querySelector('.passage.ready'));
  await page.evaluate(()=>loss.restoreContext());
  await ready();
  await page.evaluate(()=>scrollBy({top:60,behavior:'instant'}));
  await ready();
  assert.equal(await paper.evaluate(c=>c.getContext('webgl2').isContextLost()),false);
 }
 await checkResolution(page);
 await checkSea(page,mobile);
 assert.deepEqual(errors,[]);
 await context.close();
 console.log((mobile?'Mobile':'Desktop')+' scroll recovery passed');
}

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 try{for(const mobile of [false,true])await check(browser,mobile)}
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
