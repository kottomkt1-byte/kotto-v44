'use strict';
// Feed the first complete group of scenes to the visit while receiving
// the rest. Transfer the independently seekable cuts in bounded groups.
async function run({url,index,early,firsts,approach,layerEnd=0}){
 const response=await fetch(url);
 if(!response.ok)throw Error('Visit unavailable');
 let bytes;
 if(response.body?.getReader){
  bytes=new Uint8Array(index.size);
  const stream=response.body.getReader();
  let offset=0,started=false,sent=early;
  for(;;){
   const {done,value}=await stream.read();
   if(done)break;
   if(offset+value.length>bytes.length)throw Error('Unexpected visit size');
   bytes.set(value,offset);offset+=value.length;
   if(!started&&early&&offset>=early&&offset<bytes.length){
    started=true;
    const head=bytes.slice(0,early);
    postMessage({head},[head.buffer]);
   }
   // A cold visit can reach the middle before the final shots arrive.
   // Never send an incomplete packet to the compositor's decoder.
   const end=Math.min(offset,layerEnd);
   if(end>sent&&offset<bytes.length&&(end-sent>=384*1024||end===layerEnd)){
    const part=bytes.slice(sent,end);
    postMessage({part,at:sent},[part.buffer]);
    sent=end;
   }
  }
  if(offset!==bytes.length)throw Error('Missing visit data');
 }else bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes.length!==index.size)throw Error('Unexpected visit length');
 const cues=bytes.slice(),matte=bytes.slice();
 postMessage({bytes,matte},[bytes.buffer,matte.buffer]);
 const pending=new Set([...firsts,...approach]);
 let decoder,ctx;
 try{
  if(typeof VideoDecoder!=='function')return;
  decoder=new VideoDecoder({output(f){
   const n=Math.round(f.timestamp*.000024);
   if(!pending.delete(n)){f.close();return}
   // Detach the approach plates from the decoder surfaces. Transfer
   // reference frames directly so the reel crops only on presentation.
   try{
    if(approach.includes(n)&&self.OffscreenCanvas){
     if(!ctx)ctx=new OffscreenCanvas(f.displayWidth,f.displayHeight).getContext('2d',{alpha:false});
     if(ctx){
      ctx.drawImage(f,0,0);
      const picture=ctx.canvas.transferToImageBitmap();
      f.close();postMessage({n,picture},[picture]);return;
     }
    }
    postMessage({n,picture:f},[f]);
   }catch{f.close()}
  },error(){}});
  decoder.configure({codec:index.codec,description:new Uint8Array(index.cfg),
   codedWidth:index.width,codedHeight:index.height,optimizeForLatency:true});
  const packets=index.frames;
  for(let i=0;i<packets.length;){
   let end=i+1;
   while(end<packets.length&&!packets[end][3])end++;
   // Packets are in decode order. Keep every required reference before
   // the last requested B picture. Avoid decoding unrelated group tails.
   let stop=end;
   while(stop>i&&!pending.has(packets[stop-1][0]))stop--;
   for(let k=i;k<stop;k++){
    const [n,start,len,key]=packets[k];
    decoder.decode(new EncodedVideoChunk({type:key?'key':'delta',timestamp:Math.round(n*1e6/24),data:cues.subarray(start,start+len)}));
    if(decoder.decodeQueueSize>5)await new Promise(done=>setTimeout(done,6));
   }
   i=end;
  }
  await decoder.flush();
 }finally{
  if(decoder&&decoder.state!=='closed')decoder.close();
 }
}
onmessage=({data})=>run(data).then(()=>postMessage({done:true}),()=>postMessage({failed:true}));
