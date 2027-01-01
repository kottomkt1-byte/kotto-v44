'use strict';
// Cache only the deliberately defocused photograph. The lens, its
// highlight and all typography stay in the live vector composition.
async function negative({src,width,height,k,x,y,sw,sh}){
 const image=await createImageBitmap(await (await fetch(src,{priority:'low'})).blob());
 try{
  const W=Math.ceil(width*k),H=Math.ceil(height*k);
  const input=new OffscreenCanvas(W,H),output=new OffscreenCanvas(W,H);
  const a=input.getContext('2d'),b=output.getContext('2d');
  if(!a||!b||!('filter' in b))throw Error();
  a.drawImage(image,x*k,y*k,sw*k,sh*k);
  a.fillStyle='#071c263d';a.fillRect(0,0,W,H);
  b.filter='blur('+(3*k)+'px) brightness(.59) saturate(.89)';
  b.drawImage(input,0,0);
  const bitmap=output.transferToImageBitmap();
  postMessage({bitmap},[bitmap]);
 }finally{image.close()}
}
// A JPEG or WebP can be much larger than the physical display. Cut the
// photograph into independently owned bitmaps away from scrolling.
// Overlap six source pixels at each join for fractional CSS positioning.
onmessage=async({data:blob})=>{
 if(blob.negative){
  try{await negative(blob)}catch{postMessage({failed:true})}
  return;
 }
 let source;
 const parts=[];
 try{
  // Earlier editions send a bare Blob and use the full source size.
  source=await (blob.options?createImageBitmap(blob.image,blob.options):createImageBitmap(blob.image||blob));
  const W=source.width,H=source.height;
  // The first band contains the complete view on most phones. The
  // lower band is retained for narrow windows and toolbar changes.
  const cols=6,rows=2,cut=[0,Math.ceil(.602*H),H];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=Math.max(0,Math.floor(W*i/cols)-6),y=Math.max(0,cut[j]-6);
   const w=Math.min(W,Math.ceil(W*(i+1)/cols)+6)-x;
   const h=Math.min(H,cut[j+1]+6)-y;
   const canvas=new OffscreenCanvas(w,h);
   const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
   ctx.drawImage(source,x,y,w,h,0,0,w,h);
   const bitmap=canvas.transferToImageBitmap();
   parts.push({x,y,bitmap});
   canvas.width=canvas.height=0;
  }
  postMessage({W,H,parts},parts.map(p=>p.bitmap));
 }catch{
  for(const part of parts)part.bitmap.close();
  postMessage({failed:true});
 }finally{source?.close()}
};
