// Copy the seven source frames used by the last lens approach away from
// the hinge animation. Keep their unscaled dimensions and colour conversion.
let ctx;
onmessage=({data:{f,n}})=>{
 try{
  if(!ctx)ctx=new OffscreenCanvas(f.displayWidth,f.displayHeight).getContext('2d',{alpha:false});
  ctx.drawImage(f,0,0);
  const bitmap=ctx.canvas.transferToImageBitmap();
  postMessage({n,bitmap},[bitmap]);
 }catch{postMessage({n})}
 finally{f.close()}
};
