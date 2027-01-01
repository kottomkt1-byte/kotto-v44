'use strict';
// All 384 samples are independent, including the typography and matte.
// Keep only the latest scroll request, one decode and one transferred bitmap.
let index,source,bytes,received=0,decoder,job,drain,serial=0;
let target=-1,shown=-1,waiting=false,failed=false;
let urgent,timer,rangeStart=0,rangeEnd=0;

function closeDecoder(){
 clearTimeout(drain);
 if(decoder&&decoder.state!=='closed')decoder.close();
 decoder=null;job=null;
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
 const first=Math.max(0,target-12),last=Math.min(383,target+32);
 const start=index.frames[first][1],end=index.frames[last][1]+index.frames[last][2];
 if(start<=received)return;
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
 clearTimeout(drain);
 try{
  if(!owner||!useful(owner.n))return;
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
 const [,pos,length]=index.frames[target];
 if(received<pos+length&&(pos<rangeStart||pos+length>rangeEnd)){
  if(!timer&&!urgent)timer=setTimeout(fetchTarget,250);
  return
 }
 clearTimeout(timer);timer=0;
 const request=job={n:target};
 try{
  if(!decoder){
   decoder=new VideoDecoder({output:deliver,error:fail});
   decoder.configure({codec:index.codec,description:new Uint8Array(index.cfg),
    codedWidth:index.width,codedHeight:index.height,optimizeForLatency:true});
  }
  // Decoder timestamps always increase. Scroll direction is independent.
  const owner=decoder;
  decoder.decode(new EncodedVideoChunk({type:'key',timestamp:Math.round(serial++*1e6/24),
   data:bytes.subarray(pos,pos+length)}));
  drain=setTimeout(()=>{
   if(job!==request)return;
   drain=setTimeout(()=>{if(job===request)fail()},800);
   owner.flush().catch(()=>{if(owner===decoder)fail()});
  },32);
 }catch{fail()}
}

async function load(name){
 source=name+'.mp4';
 const [meta,film]=await Promise.all([fetch(name+'.json'),fetch(source)]);
 if(!meta.ok||!film.ok)throw Error('Visit unavailable');
 index=await meta.json();bytes=new Uint8Array(index.size);
 if(film.body?.getReader){
  const reader=film.body.getReader();
  while(!failed){
   const {done,value}=await reader.read();
   if(done)break;
   bytes.set(value,received);received+=value.byteLength;pump();
  }
 }else{
  bytes=new Uint8Array(await film.arrayBuffer());received=bytes.length;
 }
 if(received!==index.size)throw Error('Incomplete visit');
 urgent?.abort();pump();
}
onmessage=({data})=>{
 if(data.name){load(data.name).catch(fail);return}
 if(data.idle){target=-1;clearTimeout(timer);timer=0;urgent?.abort();closeDecoder();return}
 if(data.ack){waiting=false;shown=data.shown}
 if(data.n!==undefined)target=data.n;
 pump();
};
