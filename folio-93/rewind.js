// Source frames 76..327 at 24 fps, Lanczos scaled to 352x352 or 464x264.
// Each 4x4 WebP sheet packs Y above half-size U and V (libwebp quality 79).
// The first three sheets cover the whole cut at stride four, the next three
// fill in the even frames, then six more fill in the odd frames.
// Pages 12 and 13 hold every other frame of the earlier full-screen wave.
export function createRewind(){
  let gl,variant,job;
  const pages=[],samples=[];
  const phases=[0,2,1,3];
  function release(){
    job?.abort();
    job=null;
    if(gl)for(const page of pages)if(page)gl.deleteTexture(page);
    pages.length=samples.length=0;
  }
  async function fill(signal){
    // Start each pass at the two towers. Keep at most two bitmaps in flight
    // and upload just one per paint, releasing the bitmap immediately.
    const order=[2,1,0,12,13,5,4,3,8,7,6,11,10,9];
    let lastUpload=-1;
    async function worker(){
      while(order.length&&!signal.aborted){
        const index=order.shift();
        const url=new URL('fast-rewind/'+variant+'-'+index+'.webp',import.meta.url);
        let bitmap;
        try{
          const response=await fetch(url,{signal,priority:'low'});
          if(!response.ok)continue;
          bitmap=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none'});
          if(signal.aborted)return;
          let stamp;
          do{
            stamp=await new Promise(resolve=>requestAnimationFrame(resolve));
            if(signal.aborted||gl.isContextLost())return;
          }while(stamp===lastUpload);
          lastUpload=stamp;
          const page=gl.createTexture();
          gl.activeTexture(gl.TEXTURE5);
          gl.bindTexture(gl.TEXTURE_2D,page);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,bitmap);
          if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(page);return}
          pages[index]=page;
          const early=index>=12;
          const start=early?76+32*(index-12):136+64*(index%3)+phases[Math.floor(index/3)];
          for(let cell=0;cell<16;cell++){
            const frame=start+cell*(early?2:4);
            if(early&&frame>=136)break;
            samples[frame]={page,cell,frame};
          }
        }catch{
          // Missing pages, unsupported formats and cancellations use the movie.
          if(signal.aborted)return;
        }finally{bitmap?.close()}
      }
    }
    await Promise.all([worker(),worker()]);
  }
  function warm(name){
    if(variant!==name){release();variant=name}
    if(!name||!gl||job||!window.createImageBitmap||gl.isContextLost())return;
    job=new AbortController();
    fill(job.signal);
  }
  function attach(context){
    release();gl=context;warm(variant);
  }
  function get(n,forward=false){
    // The earlier spray still samples video textures. Only use sheets
    // after the full-screen wave covers it, and never lead the gesture.
    if(n<78||n>327)return null;
    const step=forward?-1:1;
    return samples[n]||samples[n+step]||samples[n+2*step]||samples[n+3*step];
  }
  return {attach,warm,get,clear:()=>warm(null)};
}
