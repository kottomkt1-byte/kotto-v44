'use strict';
importScripts('media.js');
// Each scroll sample is independently decodable. Keep one decoder, one
// outstanding image and the latest request, even during long reverse flings.
let clip,bytes,received=0,mirror=false,enabled=false,failed=false;
let target=-1,shown=-1,turn=0,waiting=false,decoder,job=null,serial=0,drain;
const offset=()=>mirror?1:0;

function release(){
 clearTimeout(drain);
 if(decoder&&decoder.state!=='closed')decoder.close();
 decoder=null;job=null;
}
function fail(){
 if(failed)return;
 failed=true;
 release();
 postMessage({fallback:true});
}

function pump(){
 if(failed||job||waiting||!enabled||target===shown)return;
 const packet=clip.frames[target-offset()];
 if(!packet)return;
 const [,start,length]=packet;
 if(start+length>received)return;
 const sample=job={n:target,rev:turn};
 try{
  if(!decoder){
   decoder=new VideoDecoder({output:deliver,error:fail});
   decoder.configure({codec:clip.codec,description:new Uint8Array(clip.cfg),
    codedWidth:clip.width,codedHeight:clip.height,optimizeForLatency:true});
  }
  const owner=decoder;
  // Keep decoder timestamps increasing even on reverse seeks. Some
  // WebKit pipelines drop a packet with a backwards presentation time.
  owner.decode(new EncodedVideoChunk({type:'key',timestamp:Math.round(serial++*1e6/24),
   data:bytes.subarray(start,start+length)}));
  drain=setTimeout(()=>{
   if(job!==sample)return;
   drain=setTimeout(()=>{if(job===sample)fail()},800);
   owner.flush().catch(()=>{if(owner===decoder)fail()});
  },32);
 }catch{fail()}
}

async function deliver(frame){
 clearTimeout(drain);
 const owner=decoder,{rev,n}=job;
 try{
  if(!enabled||rev!==turn||target<0||target===shown)return;
  const raster=await createImageBitmap(frame);
  if(decoder!==owner||!enabled||target<0||rev!==turn||target===shown){
   raster.close();return;
  }
  waiting=true;
  postMessage({n,rev,raster},[raster]);
 }catch{if(decoder===owner)fail()}
 finally{
  frame.close();
  if(decoder===owner){job=null;pump()}
 }
}

async function load(data){
 mirror=data.mirror===true;
 clip=self.v44Clips[(mirror?'salon-':'Paris-')+data.format];
 enabled=!data.prefetch;
 if(mirror)target=data.n;
 let progress=0;
 if(data.blob){
  bytes=new Uint8Array(await data.blob.arrayBuffer());received=bytes.length;
 }else{
  const response=await fetch(data.url);
  if(!response.ok)throw Error('Film unavailable');
  if(response.body?.getReader){
   bytes=new Uint8Array(clip.size);
   const reader=response.body.getReader();
   for(;;){
    const {value,done}=await reader.read();
    if(done)break;
    bytes.set(value,received);received+=value.length;
    if(mirror){
     const before=progress;
     while(progress<clip.frames.length){
      const [,start,length]=clip.frames[progress];
      if(start+length>received)break;
      progress++;
     }
     if(progress!==before)postMessage({progress});
    }
    pump();
   }
  }else{
   bytes=new Uint8Array(await response.arrayBuffer());received=bytes.length;
  }
 }
 if(received!==clip.size)throw Error('Incomplete film');
 if(!mirror&&!data.blob)postMessage({master:new Blob([bytes],{type:'video/mp4'})});
 pump();
}

onmessage=({data})=>{
 if(data.format){load(data).catch(fail);return}
 if(data.trim){if(target<0)release();return}
 if(data.begin)enabled=true;
 if(data.ack){waiting=false;shown=data.displayed}
 if(data.n!==undefined){
  target=data.n;
  if(!mirror){turn=data.rev;shown=data.displayed??-1}
 }
 pump();
};
