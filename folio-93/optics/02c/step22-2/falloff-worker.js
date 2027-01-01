// Compute the existing CSS blur once, in the photograph's native coordinates.
onmessage=({data:{bitmap,iw,ih,x,y,radius}})=>{
 try{
  const crop=new OffscreenCanvas(iw,ih),result=new OffscreenCanvas(iw,ih);
  const c=crop.getContext('2d'),fx=result.getContext('2d');
  if(!c||!fx||!('filter' in fx))return postMessage(null);
  c.drawImage(bitmap,x,y);
  fx.filter='blur('+radius+'px)';
  fx.drawImage(crop,0,0);
  const raster=result.transferToImageBitmap();
  postMessage(raster,[raster]);
 }catch{postMessage(null)}
 finally{bitmap.close();close()}
};
