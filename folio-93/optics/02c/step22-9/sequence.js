/* V44 · 24 fps visit. The full-screen player keeps the original films. */
(()=>{
'use strict';
const transferURL=new URL('../step22-8/visit-loader.js?v=film-2',document.currentScript.src);
const cueURL=new URL('../step22-2/cue-worker.js',document.currentScript.src);
const baseURL=new URL('../visit-20-12-6/sequence.js',document.currentScript.src).href;
const masters={w:self.v44Clips.visit};
const scrollFilm=new URL('../step22-10/visit.mp4',baseURL).href;

// Only present decoded source frames. An epoch invalidates in-flight work
// when a new question, a backwards swipe, or a resize changes the target.
const portraitOffsets=[412,412,412,412,412,412,412,412,412,412,412,414,414,416,420,422,426,432,436,442,446,452,458,464,468,474,480,484,488,492,496,498,500,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,502,498,494,488,480,470,460,450,438,426,414,402,390,376,364,354,342,332,324,316,310,304,302,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,302,304,306,310,314,320,326,334,340,348,356,364,372,380,388,396,402,410,416,422,426,430,432,434,436,436,434,434,434,434,432,432,430,430,428,428,426,424,424,422,420,420,418,418,416,416,414,414,414,414,412,412,412,412,412,412,412,412,412,412,412,412,412,412,412,412,412,412,414,416,418,422,426,432,438,444,452,460,468,476,484,494,502,512,520,528,538,546,554,560,568,574,578,584,586,590,592,592,592,592,592,592,592,592,592,592,592,592,592,590,588,582,576,566,556,544,532,520,506,490,476,462,446,432,418,406,392,382,372,362,356,350,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,346,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,302,306,312,322,332,344,356,370,384,398,412,424,438,450,460,468,474,478,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480,480];
const APPROACH=[338,342,346,350,356,364,374];
const CUTS=[0,9,48,76,96,168,278,334,384];
class Reel{
 constructor(canvas,index,bytes,onPresent){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false,desynchronized:false});
  this.canvas.width=index.width;this.canvas.height=index.height;
  this.src=bytes;this.idx=index;this.out=onPresent;
  this.config={codec:index.codec,description:new Uint8Array(index.cfg),codedWidth:index.width,codedHeight:index.height,hardwareAcceleration:'no-preference',optimizeForLatency:true};
  this.stamp=0;this.queue=[];this.cue=-1;this.last=-1;this.clock=0;this.alive=true;this.paused=false;
  this.mode=window.VideoDecoder&&window.EncodedVideoChunk&&!new URLSearchParams(location.search).has('native')?'codec':'native';
  if(this.mode==='native')this.native();
 }
 async prime(){
  this.firsts=new Map();
  const keys=[0,9,48,278,334,383];
  if(this.mode!=='codec')return this.primeNative();
  // Keep just the first presented frame of each beat, not a future poster.
  // Cache seven more source exposures for a brief lens approach. Copy
  // to bitmaps so that the extra frames do not pin decoder surfaces.
  let grab=null,worker=null;
  if(window.Worker&&window.VideoFrame?.prototype.clone&&window.OffscreenCanvas){
   try{
    worker=this.loader=new Worker(cueURL);
    worker.onerror=e=>{e.preventDefault();worker.terminate();this.loader=null};
    let returns=0;
    worker.onmessage=({data:{n,bitmap}})=>{
     if(!this.alive){bitmap?.close();return}
     if(bitmap){
      this.firsts.get(n)?.close();
      this.firsts.set(n,bitmap);
     }
     if(++returns===APPROACH.length){worker.terminate();this.loader=null}
    };
   }catch{worker=null}
  }
  if(window.OffscreenCanvas?.prototype.transferToImageBitmap){
   const buffer=new OffscreenCanvas(this.idx.width,this.idx.height);
   grab=buffer.getContext('2d',{alpha:false});
   if(grab)keys.push(...APPROACH);
  }
  const wanted=new Set(keys),packets=this.idx.frames;
  const decoder=new VideoDecoder({output:f=>{
   const n=Math.round(f.timestamp*.000024);
   if(!this.alive||!wanted.has(n)){f.close();return}
   if(grab&&APPROACH.includes(n)){
    if(worker&&this.loader){
     // The clone refers to the same surface until its worker copy arrives.
     // This keeps deep links and instant swipes independently playable.
     const keep=f.clone();
     try{worker.postMessage({n,f},[f]);this.firsts.set(n,keep);return}
     catch{keep.close();worker.terminate();this.loader=null}
    }
    try{grab.drawImage(f,0,0);this.firsts.set(n,grab.canvas.transferToImageBitmap())}catch{}
    f.close();
   }else this.firsts.set(n,f);
  },error:()=>{}});
  try{
   decoder.configure(this.config);
   let take=false;
   for(let i=0;i<packets.length;i++){
    const [n,pos,size,key]=packets[i];
    if(key){let j=i+1;while(packets[j]&&!packets[j][3])j++;
     take=keys.some(k=>k>=n&&k<(packets[j]?.[0]??384));
    }
    if(!take)continue;
    decoder.decode(new EncodedVideoChunk({type:key?'key':'delta',timestamp:Math.round(n*1e6/24),data:this.src.subarray(pos,pos+size)}));
    if(i%10===0&&decoder.decodeQueueSize>9)await new Promise(r=>setTimeout(r,5));
    if(!this.alive)break;
   }
   await decoder.flush();
  }catch{if(this.alive){this.native();await this.primeNative()}}
  finally{if(decoder.state!=='closed')decoder.close()}
 }

 async primeNative(){
  const v=this.video;
  const once=event=>new Promise(resolve=>{
   const finish=e=>{clearTimeout(timer);v.removeEventListener(event,finish);resolve(!!e)};
   const timer=setTimeout(finish,1800);v.addEventListener(event,finish,{once:true});
  });
  if(!v.readyState&&!await once('loadedmetadata'))return;
  for(const n of [0,9,48,278,334,383]){
   if(!this.alive)break;
   if(this.firsts.has(n))continue;
   const ready=once('seeked');v.currentTime=(n+.25)/24;
   if(!await ready||!this.alive)return;
   try{const f=await createImageBitmap(v);if(this.alive)this.firsts.set(n,f);else f.close()}catch{return}
  }
 }
 cancel(){
  ++this.stamp;
  cancelAnimationFrame(this.raf);this.raf=0;
  if(this.decoder?.state==='configured')this.decoder.close();
  this.decoder=null;
  for(const f of this.queue)f.close();this.queue=[];
  this.stopVideo();
  this.want=-1;
 }
 close(){this.loader?.terminate();this.alive=false;for(const f of this.firsts?.values()||[])f.close();this.cancel();if(this.video){this.video.removeAttribute('src');this.video.load();URL.revokeObjectURL(this.url)}}
 native(){
  this.mode='native';const v=this.video=document.createElement('video');
  this.url=master===this.src?URL.createObjectURL(new Blob([this.src],{type:'video/mp4'})):scrollFilm;
  v.muted=v.defaultMuted=v.playsInline=true;v.preload='auto';v.src=this.url;
  this.useClock=!!v.requestVideoFrameCallback;
  const read=()=>{
    if(!this.alive||this.cue<0||v.readyState<2||v.seeking)return;
    if(this.want<0){if(!this.useClock)this.schedule();return}
    const n=Math.floor(v.currentTime*24);
    if(this.want===n)this.present(v,n);
    this.schedule();
  };
  v.addEventListener('seeked',read);v.addEventListener('loadeddata',()=>{if(this.cue>=0)this.tick()});
  v.addEventListener('error',()=>{if(this.alive)document.body.dataset.failure='codec'});
 }
 stopVideo(){
  if(!this.video)return;
  clearTimeout(this.stall);
  if(this.callback)this.video.cancelVideoFrameCallback(this.callback);
  this.callback=0;this.video.pause();
 }
 playVideo(){
  // A timed shot needs only one seek. Let the native decoder advance
  // between cuts and crop the actual presented frame, even at 120 Hz.
  const v=this.video,gen=this.stamp;
  const valid=()=>this.alive&&gen===this.stamp&&this.cue>=0&&!this.paused;
  const fallback=()=>{
   if(!valid())return;
   this.stopVideo();this.useClock=false;this.tick();
  };
  const next=()=>{
   clearTimeout(this.stall);
   this.stall=setTimeout(fallback,650);
   this.callback=v.requestVideoFrameCallback((_,meta)=>{
    this.callback=0;
    if(!valid())return;
    const n=Math.round(meta.mediaTime*24);
    if(v.seeking||v.readyState<2){next();return}
    if(n>=this.end){
     this.stopVideo();this.want=this.end-1;v.currentTime=(this.want+.25)/24;return;
    }
    if(n>=this.floor)this.present(v,n);
    if(this.lastInCue>=this.end-1){this.stopVideo();return}
    if(this.floor>n+3)v.currentTime=(this.floor+.25)/24;
    if(v.playbackRate!==this.rate)v.playbackRate=this.rate;
    next();
   });
  };
  this.want=-1;
  v.currentTime=(Math.max(this.floor,this.lastInCue)+.25)/24;
  v.playbackRate=this.rate;
  next();v.play().catch(fallback);
 }
 fail(gen){
  if(this.stamp!==gen||!this.alive)return;
  this.cancel();this.native();this.tick();
 }
 restart(target){
  this.cancel();const gen=this.stamp;
  if(this.mode==='native'){this.tick();return}
  const packets=this.idx.frames;let j=0;
  for(let k=0;k<packets.length;k++)if(packets[k][3]&&packets[k][0]<=target)j=k;
  this.next=j;this.inflight=0;this.flush=false;
  try{
   this.decoder=new VideoDecoder({output:frame=>{
    if(this.stamp!==gen){frame.close();return}
    this.inflight--;
    const n=Math.round(frame.timestamp*.000024);
    // A cached first exposure can precede the next decoder output by
    // several frames. Do not spend the shot's clock waiting for startup.
    if(n===this.a+1&&this.lastInCue===this.a&&this.rate===1&&!this.paused){
     this.clock=Math.max(this.clock,performance.now()-1000/24);
    }
    if(n<target||n>=this.end||n<=this.lastInCue){frame.close()}
    else this.queue.push(frame);
    if(this.first===null||this.queue.length===1)this.tick();if(gen===this.stamp)this.feed();
   },error:()=>this.fail(gen)});
   this.decoder.configure(this.config);this.feed();
  }catch{this.fail(gen)}
 }
 feed(){
  const dec=this.decoder,gen=this.stamp,packets=this.idx.frames;
  if(!dec||dec.state!=='configured'||this.flush)return;
  try{
   while(this.queue.length+this.inflight<8){
    const packet=packets[this.next];
    if(!packet||(packet[3]&&packet[0]>=this.end)){
     this.flush=true;dec.flush().catch(()=>this.fail(gen));return
    }
    const [f,at,len,key]=packet;this.next++;this.inflight++;
    dec.decode(new EncodedVideoChunk({timestamp:Math.round(f*1000000/24),type:key?'key':'delta',data:this.src.subarray(at,at+len)}));
   }
  }catch{this.fail(gen)}
 }
 select(i,at=CUTS[i]){
  if(!this.alive||i===this.cue)return;
  this.rate=1;this.cue=i;this.a=at;this.end=CUTS[i+1];this.floor=this.a;
  this.first=null;this.lastInCue=this.a-1;this.clock=0;

  const instant=this.firsts?.get(this.a);
  if(instant){this.present(instant,this.a);if(this.a===this.end-1){this.cancel();return}}
  this.restart(this.a);
 }
 land(){
  if(this.cue!==7||this.floor===383)return;
  this.floor=383;if(this.lastInCue<383){const f=this.firsts?.get(383);if(f){this.cancel();this.present(f,383)}else this.restart(383)}
 }
 present(source,n){
  if(n<this.floor||n>=this.end||n<=this.lastInCue)return;
  if(this.first===null){this.first=performance.now();this.clock=this.first}

  // The portrait pan is authored in 2240 x 960 source coordinates.
  const scale=this.idx.width/2240,sh=this.idx.height,portrait=phone.matches;
  const sw=portrait?Math.round(1280*scale):this.idx.width;
  if(this.canvas.width!==sw)this.canvas.width=sw;
  this.ctx.drawImage(source,portrait?portraitOffsets[n]*scale:0,0,sw,sh,0,0,sw,sh);
  this.last=this.lastInCue=n;this.out(n,this.cue,this.mode);
 }
 schedule(){
  if(!this.alive||this.paused||this.lastInCue>=this.end-1||this.raf)return;
  this.raf=requestAnimationFrame(()=>{this.raf=0;this.tick()});
 }
 tick(){
  if(!this.alive||this.cue<0||this.paused&&this.first!==null)return;
  if(this.mode==='native'&&this.useClock&&!this.paused){
   if(this.video.readyState>=1&&!this.callback&&this.lastInCue<this.end-1)this.playVideo();
   return;
  }
  // Let the reader see the expression before the subject rises.
  let elapsed=this.first===null?0:Math.max(0,performance.now()-this.clock)*this.rate;
  if(this.cue===4&&elapsed>305)elapsed-=Math.min(640,elapsed-305);
  const need=Math.min(this.end-1,Math.max(this.floor,this.a+Math.floor(elapsed*.024)));
  if(this.cue===7&&need-this.lastInCue>1){
   for(let i=APPROACH.length-1;i>=0;i--){
    const n=APPROACH[i];
    if(n<=need&&n>this.lastInCue&&n>=this.floor&&this.firsts.has(n)){
     this.present(this.firsts.get(n),n);break;
    }
   }
  }
  if(this.mode==='native'){
   const v=this.video;
   if(v.readyState===0||v.seeking)return;
   if(need>this.lastInCue){this.want=need;v.currentTime=(need+.12)/24;return}
   this.schedule();return;
  }
  let picked;
  while(this.queue.length&&Math.round(this.queue[0].timestamp*.000024)<=need){
   if(picked)picked.close();picked=this.queue.shift();
  }
  if(picked){this.present(picked,Math.round(picked.timestamp*.000024));picked.close();this.feed()}
  if(this.lastInCue>=this.end-1)this.cancel();else this.schedule();
 }
 freeze(flag){
  if(flag===this.paused)return;
  this.paused=flag;
  if(flag){this.frozen=performance.now();cancelAnimationFrame(this.raf);this.raf=0;this.stopVideo()}
  else{if(this.first!==null)this.clock+=performance.now()-Math.max(this.frozen,this.first);this.tick()}
 }
}

// 20-12-6. Pass the latest scroll destination to the compositor. Never
// schedule a scroll of the document when a reader stops on a covered word.
const windows=[.392,.522,.652,.775];
// Spread the motion over the drag. The reading poses still land at
// the chapter marks, but a finger need not cross a long frozen interval.
const points=[[.392,76],[.512,95],[.52198,95],[.522,96],[.587,103],[.632,148],
 [.652,168],[.725,205],[.731,205],[.775,278]];
const sourceFrame=t=>{
 for(let i=1;i<points.length;i++){
  const [t0,a]=points[i-1],[t1,b]=points[i];
  if(t<=t1)return Math.floor(a+(b-a)*Math.max(0,(t-t0)/(t1-t0))+.00001)
 }
 return 277
};
const belongs=n=>n<76||n>277?0:n<96?3:n<168?4:5;
function createStage212(host,holder){
 const view=document.createElement('canvas');
 view.setAttribute('aria-hidden','true');view.className='plate212';host.append(view);
 const sink=view.getContext('bitmaprenderer'),pixels=sink?null:view.getContext('2d',{alpha:false});
 const url=new URL('../step22-9/compositor.js?v=film-3',baseURL).href;
 const native=new URLSearchParams(location.search).has('native');
 let local=native||!window.Worker||!window.VideoDecoder||!window.OffscreenCanvas||!window.createImageBitmap;
 let send,worker,master,script,backing,actor=0,lastWarm=-1,lastReq='',size='',id=0;
 let last=-1,goal=-1,scene=0,normal=0,lastT=-1,dir=1,serial=0,w,h,m;
 let active=false,frozen=false,timer,tween,carry=null,disposeTimeout,bridgeTimer,requestLimit;
 const disabledHere=()=>navigator.connection?.saveData||matchMedia('(forced-colors:active)').matches;
 function present(msg){
  if(msg.type==='native'){retry();return}
  const {bitmap,n,mask,opacity}=msg;
  let transferred=false;
  try{
   if(!active||frozen||msg.size!==size||msg.id!==id||belongs(n)!==scene)return;
   if(last>=0&&goal!==n&&((goal>last&&(n<=last||n>goal))||(goal<last&&(n>=last||n<goal))||goal===last))return;
   if(view.width!==bitmap.width||view.height!==bitmap.height){view.width=bitmap.width;view.height=bitmap.height}
   if(sink){
    if(bitmap instanceof HTMLCanvasElement){
     if(!backing){backing=document.createElement('canvas');backing.className='plate212';backing.setAttribute('aria-hidden','true');view.replaceWith(backing)}
     if(backing.width!==bitmap.width||backing.height!==bitmap.height){backing.width=bitmap.width;backing.height=bitmap.height}
     backing.getContext('2d',{alpha:false}).drawImage(bitmap,0,0)
    }else{sink.transferFromImageBitmap(bitmap);transferred=true}
   }else pixels.drawImage(bitmap,0,0);
   last=n;clearTimeout(bridgeTimer);
   if(last===goal)clearTimeout(requestLimit);
   Object.assign(host.dataset,{frame:n,mask:mask.toFixed(3),opacity:opacity.toFixed(3),decoder:'frame',via:msg.via});
   host.classList.remove('running');host.classList.add('composed212');holder.classList.add('layered212');
  }finally{
   if(!transferred)bitmap?.close?.();
   if(worker)send({type:'ack',visible:last})
  }
 }
 function init(){
  if(send||disabledHere())return;
  const tag=++actor;
  function setup(){
   send({type:'init',base:baseURL,phone:phone.matches,index:{...masters.w,native:local}});
   if(master)send({type:'source',bytes:master});
   if(lastWarm>=0)send({type:'prepare',t:lastWarm});
   if(active){lastReq='';submit()}
  }
  if(!local){
   try{
    worker=new Worker(url);
    worker.onmessage=e=>{if(tag===actor)present(e.data);else e.data.bitmap?.close?.()};
    worker.onerror=()=>{if(tag===actor)retry()};
    send=message=>worker.postMessage(message);setup();return
   }catch{local=true}
  }
  function attach(){
   if(tag!==actor||!window.V44Ink)return;
   send=window.V44Ink(msg=>{if(tag===actor)present(msg)},true);setup();
  }
  if(window.V44Ink)attach();
  else{
   send=()=>{};script=document.createElement('script');script.src=url;
   script.onload=attach;script.onerror=()=>{if(tag===actor)send=null};document.head.append(script)
  }
 }
 function destroy(){
  ++actor;
  if(worker)worker.terminate();else send?.({type:'close'});
  worker=send=null;script?.remove();script=null;lastWarm=-1;
 }
 function retry(){
  if(local)return;
  destroy();local=true;init()
 }
 function chunk(part,at){
  if(worker&&!master)worker.postMessage({type:'partial',part,at},[part.buffer]);
 }
 function source(bytes,matte){
  if(master===bytes)return;
  master=bytes;
  if(master&&worker&&matte)worker.postMessage({type:'source',bytes:matte},[matte.buffer]);
  else if(master&&send)send({type:'source',bytes:master})
 }
 function warm(t){
  if(t<-.125||t>.805||disabledHere())return;
  clearTimeout(disposeTimeout);init();
  if(lastWarm<0||Math.abs(t-lastWarm)>.036){
   lastWarm=t;send?.({type:'prepare',t,width,height,phone:phone.matches,ratio:devicePixelRatio||1,cover:window.v44Viewport?.cover||0})
  }
 }
 function submit(allowFallback=false){
  if(!active||frozen||!send||goal<0)return;
  const n=goal;
  const read=host.dataset.state==='read';
  const key=[id,size,n,read,allowFallback].join('/');
  if(key===lastReq)return;
  lastReq=key;
  send({type:'goal',id,scene,n,w,h,m,cover:window.v44Viewport?.cover||0,ratio:devicePixelRatio||1,dir,read,size,allowFallback});
  clearTimeout(requestLimit);
  if(!allowFallback&&last!==n)requestLimit=setTimeout(()=>submit(true),235)
 }
 function frame(n){
  if(!active)return;
  const next=Math.max([76,96,168][scene-3],Math.min([95,167,277][scene-3],Math.round(n)));
  if(goal>=0&&next!==goal)dir=next>goal?1:-1;
  goal=next;
  if(+host.dataset.aim!==goal)host.dataset.aim=goal;
  submit()
 }
 const pace=window.v44Pace(frame);
 function stop(){pace.cancel();clearTimeout(timer);tween?.kill();tween=null;serial++}
 function rest(){
  if(!active||frozen)return;
  const token=++serial;
  const restFrame=scene===3?95:scene===4?(goal<=108||dir<0&&goal<128?103:148):goal<=213?205:goal<=221?222:goal;
  // Settle towards the reading frame without rewinding a shot that
  // has already passed it, even on a short pause between wheel ticks.
  // Do not advance a newly opened shot all the way to a distant hold.
  // Its next drag would then have to cross the whole skipped range.
  const near=scene===3?lastT>=.444:Math.abs(restFrame-goal)<=6;
  const to=!near||(restFrame-goal)*dir<0?goal:restFrame;
  const from=goal;
  const land=()=>{
   if(!active||serial!==token)return;
   tween=null;host.dataset.state='read';carry=to===normal?null:{t:lastT,n:to,delta:to-normal};
   frame(to)
  };
  if(Math.abs(from-to)<2){land();return}
  host.dataset.state='settling';
  const clock={n:from};
  tween=gsap.to(clock,{n:to,duration:Math.min(.4,.1+Math.abs(to-from)*.011),
   ease:'power1.inOut',onUpdate:()=>{if(token===serial)frame(clock.n)},onComplete:land})
 }
 function update(i,t,width,height,phone){
  warm(t);
  if(i<3||i>5||disabledHere()){leave();return}
  const changed=scene!==i,move=lastT!==t,prior=lastT;
  if(changed){
   stop();carry=null;goal=-1;last=-1;active=true;scene=i;id++;
   clearTimeout(bridgeTimer);
   if(host.classList.contains('composed212')||host.classList.contains('running')){
    bridgeTimer=setTimeout(()=>{
     if(last!==-1||!active)return;
     const landing=scene;
     if(landing>=3&&landing<=5)poster.decode().then(()=>{
      if(scene!==landing||last!==-1||!active)return;
      hide();host.classList.remove('running');camera(posterFrames[landing]);
     }).catch(()=>{})
    },550)
   }
  }else if(move&&tween){
   // A wheel tick may arrive before the first easing tick. A zero
   // correction would clamp every later forward frame to this one.
   carry=goal===normal?null:{t:lastT,n:goal,delta:goal-normal};stop()
  }
  w=width;h=height;m=phone;
  size=[w,h,devicePixelRatio||1].join('-');
  if(!move&&!changed){submit();return}
  if(prior>=0&&t!==prior)dir=t>prior?1:-1;else if(changed)dir=1;
  const next=sourceFrame(t);
  let draw=next;
  if(carry){
   const {t:anchor,n,delta}=carry;
   if(delta*(t-anchor)>=0)draw=delta>0?Math.max(n,next):Math.min(n,next);
   else{
    const edge=windows[scene-3+(delta<0?1:0)],span=Math.min(.034,Math.abs(anchor-edge));
    draw=next+delta*(1-Math.min(1,Math.abs(t-anchor)/Math.max(span,.0001)))
   }
   if(Math.abs(draw-next)<.5)carry=null
  }
  lastT=t;normal=next;
  if(host.dataset.state!=='scrub')host.dataset.state='scrub';
  if(+host.dataset.raw!==next)host.dataset.raw=next;
  pace(draw,changed);clearTimeout(timer);timer=setTimeout(rest,200)
 }
 function hide(){
  host.classList.remove('composed212');holder.classList.remove('layered212')
 }
 function leave(hold=false){
  if(!active)return;
  clearTimeout(bridgeTimer);clearTimeout(requestLimit);stop();
  active=false;scene=0;lastT=-1;last=goal=-1;carry=null;
  send?.({type:'idle'});if(!hold)hide();
  for(const k of ['aim','state','opacity','mask','raw','via'])delete host.dataset[k]
 }
 function freeze(flag){
  if(flag===frozen)return;
  frozen=flag;
  if(flag){
   pace.cancel();clearTimeout(timer);clearTimeout(requestLimit);tween?.pause();
   if(active)send?.({type:'idle'});
  }else if(active){if(tween)tween.resume();else timer=setTimeout(rest,200);lastReq='';submit()}
 }
 function release(){
  leave();hide();clearTimeout(disposeTimeout);
  disposeTimeout=setTimeout(()=>{
   if(active)return;
   destroy();view.width=view.height=1;
   if(backing)backing.width=backing.height=1;
  },phone.matches?1250:6500)
 }
 return {source,chunk,update,leave,hide,freeze,release,warm};
}

// V44 20-12-6. Scroll owns the chapter. Its presented frame owns the type.
const root=document.documentElement,body=document.body,el=s=>document.querySelector(s);
const section=el('#marketing'),optical=el('#optical'),stage=el('.visit-stage'),paper=el('.folio208');
const film=el('.cinema208'),screen=el('.rush211'),poster=film.querySelector('img'),lens=el('.visit-reel');
const pages=[...paper.querySelectorAll('.passage208')],shots=pages.map(p=>+p.dataset.position);
const stills=pages.map(p=>p.querySelector('img')),starts=[0,.131,.262,.392,.522,.652,.775,.879];
const menu=el('#navigation'),theatre=el('#visit-theatre'),player=theatre.querySelector('video');
const theme=el('meta[name=theme-color]'),phone=matchMedia('(max-aspect-ratio:11/10)');
const space=matchMedia('(min-width:310px) and (min-height:340px)');
const kind=()=>phone.matches?'m':'w';
const filmURL=k=>new URL('../visit/visit-'+k+'.mp4',baseURL).href;
const by=t=>Math.min(1,Math.max(0,t));
const smooth=x=>by(x)*by(x)*(3-2*by(x));
const range=(x,a,b)=>smooth((x-a)/(b-a));
const pageAt=t=>Math.max(0,starts.filter(v=>t>=v).length-1);
let live=false,active=false,route,at=0,travel=0,width=0,height=0,current=-1,lastTime=-1;
let reel=null,primed=false,loadKey='',epoch=0,download,releaseTimer,chosenFrame=-1;
let typography;
const plates=createStage212(film,paper);
const layered=i=>i>=3&&i<=5;
const blocked=()=>!active||!live||menu.open||document.hidden||theatre.open||body.classList.contains('on-search');
const resume=()=>{reel?.freeze(blocked());plates.freeze(blocked())};
for(const button of [film,...paper.querySelectorAll('.print208')]){
 button.addEventListener('click',()=>{
  if(live&&(!active||stage.inert))return;
  const src=filmURL(kind());
  if(player.src!==src)player.src=src;
  player.muted=true;player.currentTime=0;
  theatre.querySelector('.screening').scrollTop=0;
  theatre.showModal();resume();player.play().catch(()=>{});
 });
}
theatre.addEventListener('close',()=>{player.pause();theatre.querySelector('details').open=false;resume()});
if(!window.gsap||!window.ScrollTrigger||!root.classList.contains('has-print'))return;
gsap.registerPlugin(ScrollTrigger);

let master=null,near=false,deepSleep=0;
let fetchTask=null,useWorker=true;
// The page owns the display clock. Hand off just one prefix and one
// verified master. Transfer the mask worker's copy without cloning it.
function startLoader(ticket,key){
 const task=fetchTask=new Worker(transferURL);
 const finish=()=>{
  task.terminate();
  if(task===fetchTask)fetchTask=null;
 };
 function recover(){
  finish();
  if(ticket!==epoch||master)return;
  useWorker=false;unload();if(live)warm();
 }
 task.onerror=e=>{e.preventDefault();recover()};
 task.onmessage=({data})=>{
  if(ticket!==epoch||task!==fetchTask){data.picture?.close();return}
  if(data.failed){recover();return}
  if(data.done){finish();return}
  if(data.part){plates.chunk(data.part,data.at);return}
  if(data.picture){
   if(!reel?.alive){data.picture.close();return}
   reel.firsts.get(data.n)?.close();
   reel.firsts.set(data.n,data.picture);return;
  }
  const incoming=data.bytes||data.head;
  if(data.bytes){master=data.bytes;plates.source(master,data.matte)}
  const opened=!!reel;
  if(!opened){
   reel=new Reel(screen,masters[key],incoming,present);
   reel.firsts=new Map();
  }else reel.src=incoming;
  primed=true;film.dataset.source=key;
  resume();
  if(active&&(!opened||current>=3))playShot(true);
 };
 const boundary=masters[key].frames.find(([n,,,intra])=>n===CUTS[3]&&intra);
 task.postMessage({url:scrollFilm,
  index:masters[key],early:boundary?.[1]||0,layerEnd:masters[key].frames[CUTS[6]][1],
  firsts:[0,9,48,278,334,383],approach:APPROACH});
}
function unload(){
 fetchTask?.terminate();fetchTask=null;
 clearTimeout(deepSleep);++epoch;plates.source(null);clearTimeout(releaseTimer);download?.abort();download=null;
 reel?.close();reel=null;loadKey='';primed=false;
 film.classList.remove('running');screen.width=4;screen.height=3;
}
function releaseSoon(){
 clearTimeout(releaseTimer);
 // Drop output surfaces during a long absence. Keep the single, verified
 // compressed source so a reverse visit never needs a second full-body fetch.
 releaseTimer=setTimeout(()=>{
  if(active||near)return;
  // Reclaim the seven full-size approach surfaces. The six cue frames
  // remain available for a fast reverse; the main decoder fills their gaps.
  for(const n of APPROACH){
   reel?.firsts?.get(n)?.close();
   reel?.firsts?.delete(n);
  }
  deepSleep=setTimeout(()=>{if(!active&&!near)unload()},55000);
 },phone.matches?1800:8000);
}
const approach=new IntersectionObserver(entries=>{
 const entry=entries.at(-1);
 near=entry.isIntersecting;
 if(!live||navigator.connection?.saveData)return;
 if(!near){
  if(!active){releaseSoon();plates.release()}
  return;
 }
 clearTimeout(releaseTimer);clearTimeout(deepSleep);
 warm();
 if(!active)plates.warm(entry.boundingClientRect.top<0 ? .635 : .06);
},{rootMargin:Math.round(innerHeight*5)+'px 0px '+Math.round(innerHeight*2.85)+'px'});
let retryAfter=0;
async function warm(){
 if(performance.now()<retryAfter)return;
 const key='w';
 if(!live||navigator.connection?.saveData||loadKey===key)return;
 unload();loadKey=key;
 const ticket=++epoch;
 const abort=download=new AbortController();stills.slice(3,6).forEach(img=>img.decode().catch(()=>{}));
 try{
  let bytes=master;
  if(!bytes&&useWorker&&window.Worker&&window.VideoDecoder&&window.EncodedVideoChunk&&!new URLSearchParams(location.search).has('native')){
   try{startLoader(ticket,key);return}
   catch{fetchTask?.terminate();fetchTask=null;useWorker=false}
  }
  if(!bytes){
   const res=await fetch(scrollFilm,{signal:abort.signal});
   if(!res.ok)throw Error('Visit media '+res.status);
   if(res.body?.getReader&&window.VideoDecoder&&window.EncodedVideoChunk&&!new URLSearchParams(location.search).has('native')){
    // Index 76 begins a closed GOP. All packets used by the first three
    // cues precede it. Never point a native player at a partial blob.
    const boundary=masters[key].frames.find(([n,,,intra])=>n===CUTS[3]&&intra);
    const stream=res.body.getReader();
    bytes=new Uint8Array(masters[key].size);
    let offset=0;
    for(;;){
     const {value,done}=await stream.read();
     if(epoch!==ticket)return;
     if(done)break;
     bytes.set(value,offset);offset+=value.length;
     if(!reel&&boundary&&offset>=boundary[1]&&offset<bytes.length){
      reel=new Reel(screen,masters[key],bytes,present);
      primed=true;resume();
      if(active&&current<3)playShot(true);
     }
    }
    if(offset!==bytes.length)throw Error('Incomplete visit');
   }else bytes=new Uint8Array(await res.arrayBuffer());
   if(epoch!==ticket)return;
   if(bytes.byteLength!==masters[key].size)throw Error('Visit media changed');
   master=bytes;
  }
  plates.source(bytes);
  const cut=reel??=new Reel(screen,masters[key],bytes,present);
  await cut.prime();
  if(epoch!==ticket)return;
  primed=true;film.dataset.source=key;resume();
  if(active)playShot(true);
 }catch(e){
  if(epoch===ticket){unload();retryAfter=performance.now()+8000;film.dataset.source='poster';console.warn(e.message)}
 }
}
// Only advance from a frame which a visitor may have seen while loading.
const posterFrames=[1,44,52,90,102,206,310,383];
function playShot(loading=false){
 if(current<0||!primed||layered(current)||(!master&&current>=3))return;
 const start=loading?Math.max(CUTS[current],chosenFrame):CUTS[current];
 reel.select(current,start);
 if(current===7){
  if(lastTime>=.978)reel.land();
  else reel.schedule();
 }
}
function camera(n){
 const m=phone.matches;
 const pan=(a,b,i,j)=>a+(b-a)*range(n,i,j);
 let x=50,y=50;
 if(n<48){x=m?pan(44,49,10,34):pan(52,50,11,37);y=m?38:45}
 else if(n<76)x=pan(50,m?20:29,62,75);
 else if(n<102){x=m?20:32;y=37}
 else if(n<168){x=pan(m?20:32,m?65:49,104,121)+((m?13:26)-(m?65:49))*range(n,121,167);y=40}
 else if(n<278)x=n<213?pan(m?13:26,m?60:54,169,207):pan(m?60:54,m?93:66,218,245);
 else if(n<334){x=n<289?(m?93:66):m?pan(78,57,314,334):57;y=36}
 else x=m?pan(57,50,334,348):50;
 if(film.style.getPropertyValue('--look')!==x+'%')film.style.setProperty('--look',x+'%');
 if(film.style.getPropertyValue('--rise')!==y+'%')film.style.setProperty('--rise',y+'%');
}
// The timelines below are sampled by the displayed H.264 frame number.
// Their clock stops on a held expression, in a hidden tab or under the menu.
function typeset(i){
 typography?.revert();typography=null;
 if(i<1||i>2)return;
 const box=pages[i],get=s=>box.querySelector(s);
 const tl=typography=gsap.timeline({paused:true,defaults:{ease:'power2.out'}});
 tl.to({p:0},{p:1,duration:1,ease:'none'},0);
 if(i===1){
  tl.fromTo(get('.what211'),{scale:1.085,xPercent:1.4},{scale:1,xPercent:0,duration:.66,ease:'sine.inOut'},.04);
  tl.fromTo(get('.ask211 span'),{xPercent:5.4},{xPercent:0,duration:.68},.06);
 }else if(i===2){
  tl.fromTo(box.querySelectorAll('.skill211 span'),{yPercent:12,opacity:.78},
   {yPercent:0,opacity:1,duration:.37,stagger:.073},.01);
  tl.fromTo(get('.lead211'),{xPercent:-3},{xPercent:0,duration:.54},0);
  tl.fromTo(get('.end211'),{xPercent:3},{xPercent:0,duration:.53},.09);
 }
 tl.progress(0);
}
function present(n,i,decoder){
 if(!live||i!==current||layered(i))return;
 if(film.classList.contains('composed212'))plates.hide();
 camera(n);
 film.classList.add('running');film.dataset.frame=n;film.dataset.decoder=decoder;
 if(typography)typography.progress(by((n-CUTS[i])/(CUTS[i+1]-CUTS[i]-1)));
}
function select(i){
 if(i===current)return;
 // Retain the composite until the first exposure of the next shot.
 // A cold cut must not reveal the poster underneath for a single paint.
 if(!layered(i))plates.leave(primed&&!!master);
 if(layered(i)&&reel&&reel.cue!==-1){reel.cancel();reel.cue=-1}
 current=i;chosenFrame=-1;
 pages.forEach((p,n)=>p.classList.toggle('chosen211',n===i));
 section.dataset.visit=pages[i].dataset.page;
 typeset(i);
 if(primed&&!layered(i)&&(master||i<3))playShot();
 else{
  // Preserve the current video or the previous composited image until
  // the new full-size bitmap and its own typography can be committed together.
  const hold=layered(i)&&primed&&!navigator.connection?.saveData&&!matchMedia('(forced-colors:active)').matches&&
   (film.classList.contains('running')||film.classList.contains('composed212'));
  if(!hold)film.classList.remove('running');
  if(poster.src!==stills[i].src)poster.src=stills[i].src;
  if(hold)return;
  chosenFrame=posterFrames[i];camera(chosenFrame);typography?.progress(1);
 }
}
function enter(){
 active=true;clearTimeout(releaseTimer);clearTimeout(deepSleep);
 body.classList.add('on-visit');document.dispatchEvent(new Event('kotto:visit'));
 if(optical.contains(document.activeElement))el('#mh').focus({preventScroll:true});
 optical.inert=true;stage.inert=body.classList.contains('on-search');stage.style.visibility='visible';
 theme.content='#07131c';resume();
}
function leave(){
 previousSeam=-1;active=false;plates.release();current=-1;lastTime=-1;
 if(reel){reel.freeze(true);reel.cancel();reel.cue=-1}
 releaseSoon();
 body.classList.remove('on-visit');optical.style.removeProperty('--hinge-ink');
 optical.inert=false;stage.inert=true;stage.style.visibility='hidden';stage.style.transform='';
 if(!body.classList.contains('on-search'))theme.content='#161310';
 document.dispatchEvent(new Event('kotto:visit'));
}
function measure(){
 width=stage.offsetWidth;height=stage.offsetHeight;
 at=section.getBoundingClientRect().top+scrollY;
 travel=section.offsetHeight-height*(root.classList.contains('search-live')?2:1);
}
let previousSeam=-1;
function paint(t){
 if(!live||!active||t===lastTime)return;
 lastTime=t;
 const seam=range(t,-.072,-.002);
 if(t<0||previousSeam!==1){
  optical.style.setProperty('--hinge-ink',1-range(t,-.091,-.067));
  paper.style.clipPath=seam>=1?'none':'inset(0 '+(100-100*seam)+'% 0 0)';
 }
 previousSeam=seam;
  // Keep fractional wheel and rubber-band ticks from replaying a cut.
 const candidate=pageAt(t);
 const boundary=starts[Math.max(candidate,current)];
 const i=Math.abs(candidate-current)===1&&current>=0&&Math.abs(t-boundary)*travel<9?current:candidate;
 select(i);
 plates.update(i,t,width,height,phone.matches);
 pages[0].style.opacity=range(t,-.027,.018);
 pages[7].style.opacity=1-range(t,.95,.994);
 if(i===7){
  if(reel?.cue===7){
   // A visitor who resumes scrolling early brings the final plate forward.
   reel.floor=Math.max(reel.floor,334+Math.floor(48*range(t,.924,.978)));
   if(t>=.978)reel.land();
  }
  section.dataset.visit=t===1?'lens':'08';
 }
 // Same angle, scale and highlight at the last film frame and first
 // search frame. This plate stays pinned under the incoming glass.
 const finish=range(t,.978,.999);
 lens.style.visibility=finish>0?'visible':'hidden';lens.style.opacity=finish;
}
function track(self){
 // Size changes are already observed. Reading the sticky area on every
 // scroll after a movie write would synchronously flush the whole document.
 if(!live||!travel)return;
 const y=(self?.scroll?.()??scrollY)-at,t=y/travel;
 if(t>-.39&&t<1.3)warm();
 if(t<=-.091||y>travel+height*.99){
  if(active)leave();
  return;
 }
 if(!active)enter();
 if(!window.v44Viewport)stage.style.transform=y<0?'translate3d(0,'+y+'px,0)':'';
 paint(Math.min(t,1));
}
function jump(i){
 if(i<0||i>=pages.length){el(i<0?'#hinge':'#search').scrollIntoView({behavior:'smooth'});return}
 scrollTo({top:at+travel*shots[i],behavior:'smooth'});
}
document.addEventListener('keydown',e=>{
 if(!active||!live||body.classList.contains('on-search')||el('dialog[open]')||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.closest('input,textarea,select,[contenteditable]'))return;
 e.preventDefault();jump(current+(e.key==='ArrowRight'?1:-1));
});
function resize(){
 if(!live||width===stage.offsetWidth&&height===stage.offsetHeight)return;
 const position=lastTime;
 const preserve=active&&!body.classList.contains('on-search')&&width!==stage.offsetWidth;
 measure();
 if(!window.v44Position?.active&&preserve&&position>=0&&position<=1)scrollTo({top:at+position*travel,behavior:'instant'});
 if(reel&&active&&!layered(current)){reel.cancel();reel.cue=-1;current=-1}
 lastTime=-1;route?.refresh();track();
}
const observer=new ResizeObserver(resize);
function enable(){
 root.classList.add('visit-live');live=true;stage.inert=true;measure();
 route=ScrollTrigger.create({
  id:'02c-visit',trigger:section,start:'top 265%',end:'bottom top',
  onUpdate:track,onLeave:track,onLeaveBack:track,onEnter:track,onEnterBack:track,
  onRefresh:()=>{if(live&&width===stage.offsetWidth&&height===stage.offsetHeight){measure();track()}}
 });
 approach.observe(section);observer.observe(stage);track();
}
function disable(){
 approach.disconnect();near=false;observer.disconnect();route?.kill();if(active)leave();
 plates.release();unload();master=null;live=false;typography?.revert();typography=null;
 root.classList.remove('visit-live');stage.inert=false;
 for(const target of [stage,paper,film,lens,...pages])target.removeAttribute('style');
}
function readBar(){
 if(live)return;
 const box=section.getBoundingClientRect();
 body.classList.toggle('spread-reading',box.top<55&&box.bottom>75);
}
function configure(){
 // A landscape browser bar can cross 340px while all the pinned frames
 // keep their original height. Keep the visit and search in the same mode.
 const vp=window.v44Viewport;
 const fits=vp?innerWidth>=310&&vp.frame>=340:space.matches;
 const enabled=fits&&!root.classList.contains('quiet');
 if(enabled){window.removeEventListener('scroll',readBar);body.classList.remove('spread-reading')}
 else window.addEventListener('scroll',readBar,{passive:true});
 if(enabled===live){readBar();return}
 const r=section.getBoundingClientRect();
 const restore=live?active&&!body.classList.contains('on-search'):r.top<=0&&r.bottom>innerHeight*.4;
 const index=live?pageAt(lastTime):Math.max(0,pages.findLastIndex(p=>p.getBoundingClientRect().top<=innerHeight*.45));
 document.dispatchEvent(new Event('kotto:before-visit-layout'));
 if(enabled)enable();else disable();
 if(restore&&!window.v44Position?.active){
  if(enabled)scrollTo({top:at+travel*shots[index],behavior:'instant'});
  else pages[index].scrollIntoView({block:'start',behavior:'instant'});
 }
 ScrollTrigger.refresh();readBar();
}
function anchor(){
 const i=pages.findIndex(p=>'#'+p.dataset.target===location.hash);
 if(i<0)return;
 const target=live?el(location.hash):pages[i];
 target.scrollIntoView({behavior:'instant',block:'start'});track();
}
new MutationObserver(resume).observe(menu,{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause();resume()});
document.addEventListener('kotto:search',resume);
document.addEventListener('kotto:motion',configure);
root.classList.add('visit-ready');
window.addEventListener('pageshow',()=>{track();resume()});
window.addEventListener('pagehide',()=>{reel?.freeze(true);plates.freeze(true);player.pause()});
window.addEventListener('hashchange',anchor);
document.addEventListener('DOMContentLoaded',()=>{
 if(performance.getEntriesByType('navigation')[0]?.type!=='back_forward')anchor();
},{once:true});
if(window.v44Viewport)document.addEventListener('v44:viewport',()=>requestAnimationFrame(configure));
else space.addEventListener('change',configure);
configure();


})();
