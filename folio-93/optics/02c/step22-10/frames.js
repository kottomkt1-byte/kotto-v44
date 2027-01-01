'use strict';
importScripts('media.js');
// Each scroll sample is independently decodable. Keep one decoder, one
// outstanding image and the latest request, even during long reverse flings.
let clip,bytes,received=0,mirror=false,enabled=false,failed=false;
let target=-1,shown=-1,turn=0,waiting=false,decoder,job=null,serial=0,drain;
const offset=()=>mirror?1:0;
// Only look one source frame ahead, after consecutive single-frame moves.
// This never advances the scroll position or emits a speculative exposure.
let next=null,expiry=0,step=0,previousStep=0,changed=0;
function discard(){
 clearTimeout(expiry);
 next?.raster.close();
 next=null;
}
function post(n,rev,raster){
 waiting=true;
 postMessage({n,rev,raster},[raster]);
}

function release(){
 discard();step=previousStep=0;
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
 if(failed||job||waiting||!enabled||target<offset())return;
 const ahead=target===shown;
 if(ahead&&(!step||next||performance.now()-changed>55))return;
 if(next?.n===target&&next.rev===turn){
  const {raster}=next;
  clearTimeout(expiry);next=null;
  post(target,turn,raster);
  return;
 }
 const n=ahead?target+step:target;
 const packet=clip.frames[n-offset()];
 if(!packet)return;
 const [,start,length]=packet;
 if(start+length>received)return;
 const sample=job={n,rev:turn,ahead};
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
 if(!job){frame.close();return}
 const owner=decoder,{rev,n,ahead}=job;
 const wanted=()=>owner===decoder&&enabled&&rev===turn&&target>=offset()&&(
   ahead?(target===n||target===shown&&target+step===n):target!==shown);
 try{
  if(!wanted())return;
  const raster=await createImageBitmap(frame);
  if(!wanted()){raster.close();return}
  if(ahead&&target!==n){
   next={n,rev,raster};
   expiry=setTimeout(discard,220);
  }else post(n,rev,raster);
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
  if(data.n!==target){
   const delta=data.n-target,now=performance.now();
   step=Math.abs(delta)===1&&previousStep===delta&&now-changed<180?delta:0;
   previousStep=delta;changed=now;
  }
  target=data.n;
  if(!mirror){turn=data.rev;shown=data.displayed??-1}
  if(next&&(next.n!==target||next.rev!==turn))discard();
 }
 pump();
};
