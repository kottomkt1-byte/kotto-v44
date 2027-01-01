'use strict';
// Only the requested exposure crosses to the main thread. Keep two
// already decoded dependencies during a slow reverse scrub.
const revision=self.location.search,previous=new Map();
function clearPrevious(){
 for(const frame of previous.values())frame.close();
 previous.clear();
}
let index,source,bytes,received=0,decoder,job,drain,serial=0;
let target=-1,shown=-1,decoded=-1,waiting=false,failed=false;
let urgent,timer,rangeStart=0,rangeEnd=0;

function closeDecoder(){
 clearTimeout(drain);
 clearPrevious();
 if(decoder&&decoder.state!=='closed')decoder.close();
 decoder=null;job=null;decoded=-1;
}
function keyAt(n){
 while(n>0&&!index.frames[n][3])n--;
 return n;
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
 const first=keyAt(Math.max(0,target-56)),last=Math.min(index.frames.length-1,target+144);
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
async function deliver(frame){
 const owner=job;
 if(!owner){frame.close();return}
 if(frame.timestamp!==owner.stamp){
  const distance=Math.round((owner.stamp-frame.timestamp)*24/1e6);
  if(owner.reverse&&distance>0&&distance<=2){
   previous.set(owner.n-distance,frame);
  }else frame.close();
  return
 }
 clearTimeout(drain);
 try{
  if(!useful(owner.n))return;
  const image=await createImageBitmap(frame);
  if(job!==owner||!useful(owner.n)){image.close();return}
  waiting=true;
  postMessage({n:owner.n,image},[image]);
 }catch{if(owner===job)fail()}
 finally{
  frame.close();
  if(owner===job){job=null;pump()}
 }
}

function pump(){
 if(!index||failed||waiting||job||target<0||target===shown)return;
 if(previous.has(target)){
  const frame=previous.get(target);
  previous.delete(target);
  job={n:target,stamp:frame.timestamp};
  deliver(frame);return
 }
 clearPrevious();
 const [,pos,length]=index.frames[target],key=keyAt(target);
 if(received<pos+length&&(index.frames[key][1]<rangeStart||pos+length>rangeEnd)){
  if(!timer&&!urgent)timer=setTimeout(fetchTarget,250);
  return
 }
 clearTimeout(timer);timer=0;
 const request=job={n:target,reverse:shown>target&&shown-target<=4};
 try{
  if(!decoder){
   decoder=new VideoDecoder({output:deliver,error:fail});
   decoder.configure({codec:index.codec,description:new Uint8Array(index.cfg),
    codedWidth:index.width,codedHeight:index.height,optimizeForLatency:true});
  }
  // Continue forward inside a group without re-decoding its key. For
  // backwards or distant seeks only replay this target's dependencies.
  const owner=decoder;
  const start=decoded>=key&&decoded<target?decoded+1:key;
  for(let i=start;i<=target;i++){
   const [,offset,len,intra]=index.frames[i];
   request.stamp=Math.round(serial++*1e6/24);
   decoder.decode(new EncodedVideoChunk({type:intra?'key':'delta',timestamp:request.stamp,
    data:bytes.subarray(offset,offset+len)}));
  }
  decoded=target;
  drain=setTimeout(()=>{
   if(job!==request)return;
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
 if(data.n!==undefined)target=data.n;
 pump();
};
