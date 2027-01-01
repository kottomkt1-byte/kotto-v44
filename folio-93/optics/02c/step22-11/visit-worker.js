'use strict';
// Only a displayable exposure crosses to the main thread. Reuse a small
// window around the playhead for small movements in either direction.
const revision=self.location.search,cache=new Map();
function clearCache(){
 for(const frame of cache.values())frame.close();
 cache.clear();
}
let index,source,bytes,received=0,decoder,job,conversion,drain,serial=0;
let target=-1,shown=-1,decoded=-1,waiting=false,failed=false;
let urgent,timer,rangeStart=0,rangeEnd=0;
let cacheLimit=8,stride=0,steady=false,lastInput=-Infinity,settle=0;

function closeDecoder(){
 clearTimeout(drain);clearTimeout(settle);settle=0;stride=0;steady=false;lastInput=-Infinity;
 clearCache();
 if(decoder&&decoder.state!=='closed')decoder.close();
 decoder=null;job=conversion=null;decoded=-1;
}
function keyAt(n){
 while(n>0&&!index.frames[n][3])n--;
 return n;
}
// A fling can cross an entire group per refresh. Present the newest
// independently decodable frame already passed, without overshooting.
// The exact destination remains pending even if the gesture stops here.
function exposure(){
 if(shown<0||Math.abs(stride)<12||performance.now()-lastInput>=22)return target;
 if(stride>0){
  const key=keyAt(target);
  if(key>shown)return key;
 }else{
  for(let n=target;n<shown;n++)if(index.frames[n][3])return n;
 }
 return target;
}
function fail(){
 if(failed)return;
 failed=true;closeDecoder();clearTimeout(timer);urgent?.abort();
 postMessage({fallback:true});
}

// On a cold deep link, request the area under the finger without waiting
// for the rest of the film. The ordinary progressive download stays valid
// on servers which ignore or disallow byte ranges.
async function fetchTarget(){
 timer=0;
 if(failed||urgent||!index||target<0||received===bytes.length)return;
 const first=keyAt(Math.max(0,target-160)),last=Math.min(index.frames.length-1,target+400);
 const start=index.frames[first][1],end=index.frames[last][1]+index.frames[last][2];
 if(start-received<512*1024)return;
 const controller=urgent=new AbortController();
 try{
  const reply=await fetch(source,{headers:{Range:'bytes='+start+'-'+(end-1)},signal:controller.signal});
  if(reply.status!==206||reply.headers.get('Content-Range')!=='bytes '+start+'-'+(end-1)+'/'+bytes.length){
   await reply.body?.cancel();return;
  }
  const chunk=new Uint8Array(await reply.arrayBuffer());
  if(chunk.length===end-start){
   bytes.set(chunk,start);rangeStart=start;rangeEnd=end;
  }
 }catch{}finally{urgent=null;pump()}
}

function useful(n){
 return target>=0&&target!==shown&&(shown<0||n===target||
  (n-shown)*(target-shown)>0&&Math.abs(n-shown)<Math.abs(target-shown));
}
function deliver(frame){
 const owner=job;
 if(!owner){frame.close();return}
 owner.progress=performance.now();
 const done=frame.timestamp===owner.stamp;
 if(done){clearTimeout(drain);job=null}
 if(owner.fill||!done){
  const distance=Math.round((owner.stamp-frame.timestamp)*24/1e6);
  const n=owner.n-distance;
  const offset=owner.direction*(n-(owner.fill?shown:owner.n));
  // Rapid direction changes can replay a dependency we still hold.
  // Release the duplicate instead of losing the old decoder surface.
  if(offset>0&&offset<=cacheLimit&&!cache.has(n)&&cache.size<cacheLimit){
   cache.set(n,frame);
  }else frame.close();
  if(done)pump();
  return
 }
 present(frame,owner);
}

async function present(frame,owner){
 conversion=owner;
 try{
  if(!useful(owner.n))return;
  const image=await createImageBitmap(frame);
  if(conversion!==owner||!useful(owner.n)){image.close();return}
  if(owner.preview===target){
   const delay=22-(performance.now()-lastInput);
   if(delay>0)settle=setTimeout(()=>{settle=0;pump()},delay);
  }
  waiting=true;
  postMessage({n:owner.n,image},[image]);
 }catch{if(owner===conversion)fail()}
 finally{
  frame.close();
  if(owner===conversion){conversion=null;pump()}
 }
}

function pump(){
 if(!index||failed||waiting||conversion||target<0)return;
 // Give the next input one refresh to arrive after a fast key-frame
 // presentation. Slow scrubs and changes of direction never wait.
 if(settle||(job&&!job.fill))return;
 if(target!==shown&&cache.has(target)&&(!job||job.direction>0||target>job.n)){
  const direction=Math.sign(target-shown);
  const frame=cache.get(target);
  cache.delete(target);
  for(const [n,item] of cache)if((n-target)*direction<0){item.close();cache.delete(n)}
  present(frame,{n:target});return
 }
 if(job)return;
 // Only use local bytes. Decode a few frames ahead at low speed, or
 // prepare the preceding key group while earlier frames are on screen.
 const fill=shown===target,forward=fill&&stride>0;
 let n;
 if(fill){
  if(!stride||Math.abs(stride)>4||cacheLimit<=2||performance.now()-lastInput>24)return;
  if(forward){
   // Reserve time for a reversal. Skip speculative work if this
   // frame has already used most of the 60 Hz refresh interval.
   if(!steady||performance.now()-lastInput>11)return;
   n=Math.min(shown+stride,index.frames.length-1);
   if(decoded<shown||n<=decoded)return;
  }else{
   if(cache.size>4)return;
   n=shown-1;
   while(cache.has(n))n--;
   if(n<0)return;
  }
 }else{
  clearCache();n=exposure();
 }
 const [,pos,length]=index.frames[n],key=keyAt(n);
 if(received<pos+length&&(index.frames[key][1]<rangeStart||pos+length>rangeEnd)){
  if(!fill&&!timer&&!urgent)timer=setTimeout(fetchTarget,250);
  return
 }
 clearTimeout(timer);timer=0;
 const direction=forward?1:(shown>n&&shown-n<=8?-1:0);
 const request=job={n,fill,direction,preview:n===target?null:target};
 try{
  if(!decoder){
   decoder=new VideoDecoder({output:deliver,error:fail});
   decoder.configure({codec:index.codec,description:new Uint8Array(index.cfg),
    codedWidth:index.width,codedHeight:index.height,optimizeForLatency:true});
  }
  // Continue forward inside a group without re-decoding its key. For
  // backwards or distant seeks only replay this target's dependencies.
  const owner=decoder;
  const start=(forward||(decoded>=key&&decoded<n))?decoded+1:key;
  for(let i=start;i<=n;i++){
   const [,offset,len,intra]=index.frames[i];
   request.stamp=Math.round(serial++*1e6/24);
   decoder.decode(new EncodedVideoChunk({type:intra?'key':'delta',timestamp:request.stamp,
    data:bytes.subarray(offset,offset+len)}));
  }
  decoded=n;
  // Allow a longer group to finish while outputs are still arriving.
  // Flush only when there has been no progress for two refresh periods.
  request.progress=performance.now();
  drain=setTimeout(function check(){
   if(job!==request)return;
   const remaining=32-(performance.now()-request.progress);
   if(remaining>0){drain=setTimeout(check,remaining);return}
   // Some hardware decoders have a small output surface pool. Release
   // references before draining and keep fewer on subsequent seeks.
   if(cache.size){cacheLimit=2;clearCache()}
   drain=setTimeout(()=>{if(job===request)fail()},800);
   decoded=-1; // WebCodecs requires a new key frame after flush().
   owner.flush().catch(()=>{if(owner===decoder)fail()});
  },32);
 }catch{fail()}
}

async function load(name,count,light=false){
 source=name+'.mp4'+revision;
 const [meta,film]=await Promise.all([fetch(name+'.json'+revision),fetch(source)]);
 if(!meta.ok||!film.ok)throw Error('Visit unavailable');
 const info=await meta.json();
 if(count&&count!==info.frames.length)throw Error('Visit timing mismatch');
 received=0;
 if(film.body?.getReader){
  const reader=film.body.getReader();
  bytes=new Uint8Array(info.size);
  let start,initial;
  while(!failed){
   const {done,value}=await reader.read();
   if(done)break;
   bytes.set(value,received);received+=value.byteLength;
   if(!index){
    // Measure delivery after the first packet, excluding connection setup.
    // Pick once, before painting: no quality changes mid-drag and no need
    // to fetch both full tracks on a constrained mobile connection.
    if(start===undefined){start=performance.now();initial=received}
    const dt=performance.now()-start;
    if(!light&&count&&received<info.size){
     if(dt<170&&received<512*1024)continue;
     if(dt>=80&&(received-initial)*5300<dt*info.size){
      await reader.cancel();
      return load(name+'-light',count,true);
     }
    }
    index=info;
   }
   pump();
  }
 }else{
  bytes=new Uint8Array(await film.arrayBuffer());received=bytes.length;
 }
 index=info;
 if(received!==index.size)throw Error('Incomplete visit');
 urgent?.abort();pump();
}
onmessage=({data})=>{
 if(data.name){load(data.name,data.count).catch(fail);return}
 if(data.idle){target=-1;clearTimeout(timer);timer=0;urgent?.abort();closeDecoder();return}
 if(data.ack){waiting=false;shown=data.shown}
 if(data.n!==undefined){
  const now=performance.now();
  const step=target>=0&&now-lastInput<60?data.n-target:0;
  steady=step*stride>0&&Math.abs(step-stride)<=1;
  stride=step;
  lastInput=now;target=data.n;
  clearTimeout(settle);settle=0;
 }
 pump();
};
