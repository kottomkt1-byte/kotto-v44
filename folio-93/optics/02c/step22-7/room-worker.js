'use strict';
// A JPEG or WebP can be much larger than the physical display. Cut the
// original into independently owned, unscaled bitmaps away from scrolling.
// Overlap six source pixels at each join for fractional CSS positioning.
onmessage=async({data:blob})=>{
 let source;
 const parts=[];
 try{
  source=await createImageBitmap(blob);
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
