// node tools/render_visit.cjs [profile ...] · FFmpeg, ffprobe and @napi-rs/canvas
// Render the existing Visit artwork once per framing instead of compositing
// 97 masks, glyph paths and the film on the phone during a scroll.
'use strict';
const {createCanvas,ImageData,Path2D,loadImage}=require('@napi-rs/canvas');
const {spawn,execFileSync}=require('node:child_process');
const {once}=require('node:events');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../folio-93/optics/02c');
const output=path.join(root,'step22-11');
global.OffscreenCanvas=createCanvas;
global.Path2D=Path2D;
const {source,drawComposite,lensCamera}=require(path.join(root,'step22-9/compositor.js'));
const blocks=source.groups.map(name=>fs.readFileSync(path.join(root,'visit-20-12-6',name+'.bin')));
const legacy=fs.readFileSync(path.join(root,'step22-9/sequence.js'),'utf8');
const offsets=JSON.parse(legacy.match(/const portraitOffsets=(\[[^\]]+\])/)[1]);
const profiles={
 tall:[648,1404,true], phone:[720,1280,true], laptop:[1440,810,false],
 tablet:[810,1080,true], compact:[1152,864,false], wide:[1728,810,false],
 square:[912,960,true]
};
async function image(record){
 const [group,start,len]=record;
 return loadImage(blocks[group].subarray(start,start+len));
}
// Match the CSS framing of the opening, handset, store and final lens.
function expose(ctx,src,n,w,h,m){
 const pan=(a,b,i,j)=>{
  const t=Math.min(1,Math.max(0,(n-i)/(j-i)));
  return a+(b-a)*t*t*(3-2*t);
 };
 const W=w*960/h;
 const frame=i=>{
  let x=50,y=50;
  if(i<48){x=m?pan(44,49,10,34):pan(52,50,11,37);y=m?38:45}
  else if(i>=289&&i<334){x=m?pan(78,57,314,334):57;y=36}
  else if(i>=334)x=m?pan(57,50,334,348):50;
  const height=m?(i<48?pan(.76,.8,8,16):pan(.8,1,318,334)):1;
  const sw=m?1280:2240,k=Math.max(W/sw,height);
  return [(m?offsets[i]:0)+(sw-W/k)*x/100,k,(height-k)*960*y/100];
 };
 // The type changes at 76 and 278, but the underlying camera does not
 // cut there. Keep its framing continuous until the real cut at 289.
 let crop;
 if(n>=278&&n<289)crop=lensCamera(277,W,m);
 else if(n>=62&&n<76){
  const from=frame(62),to=lensCamera(76,W,m);
  crop=from.map((v,i)=>pan(v,to[i],62,76));
 }else crop=frame(n);
 const [sx,k,top]=crop;
 const scale=h*k/960;
 ctx.fillStyle='#050c14';ctx.fillRect(0,0,w,h);
 ctx.drawImage(src,-sx*scale,top*h/960,2240*scale,960*scale);
}
function index(name,w,h){
 const file=path.join(output,name+'.mp4');
 const probe=(section,entries,extra=[])=>JSON.parse(execFileSync('ffprobe',[
  '-v','error','-select_streams','v:0',...extra,'-show_entries',section+'='+entries,'-of','json',file
 ],{stdio:["ignore","pipe","pipe"]}));
 const s=probe('stream','extradata,nb_frames,r_frame_rate',['-show_data']).streams[0];
 const hex=s.extradata.trim().split('\n').map(row=>row.split(': ')[1].split('  ')[0]).join('').replaceAll(' ','');
 const cfg=Array.from(Buffer.from(hex,'hex'));
 const frames=probe('packet','pts_time,pos,size,flags').packets.map((p,n)=>{
  if(!p.flags.includes('K')||Math.round(p.pts_time*24)!==n)throw Error('Non-independent frame '+n);
  return [n,+p.pos,+p.size,1];
 });
 if(frames.length!==384||s.r_frame_rate!=='24/1')throw Error('Visit length changed');
 const size=fs.statSync(file).size;
 fs.writeFileSync(path.join(output,name+'.json'),JSON.stringify({width:w,height:h,codec:'avc1.'+hex.slice(2,8),cfg,frames,size})+'\n');
 console.log(name,w,h,frames.length,size);
}
async function render(name){
 const [w,h,m]=profiles[name],canvas=createCanvas(w,h);
 const surface={view:canvas,ink:createCanvas(w,h)},ctx=canvas.getContext('2d',{alpha:false});
 const src=createCanvas(2240,960),sourceContext=src.getContext('2d',{alpha:false});
 const raw=new Uint8ClampedArray(2240*960*4);
 const decoder=spawn('ffmpeg',['-loglevel','error','-threads','2','-i',path.join(root,'visit/visit-w.mp4'),
  '-threads','1','-f','rawvideo','-pix_fmt','rgba','pipe:1'],{stdio:['ignore','pipe','inherit']});
 const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',w+'x'+h,'-r','24','-i','pipe:0',
  '-c:v','libx264','-threads','3','-pix_fmt','yuv420p','-preset','veryfast','-crf','21','-g','1','-bf','0',
  '-movflags','+faststart',path.join(output,name+'.mp4')],{stdio:['pipe','ignore','inherit']});
 const finished=Promise.all([once(decoder,'exit'),once(encoder,'exit')]);
 let n=0,at=0;
 for await(const chunk of decoder.stdout){
  let start=0;
  while(start<chunk.length){
   const length=Math.min(raw.length-at,chunk.length-start);
   raw.set(chunk.subarray(start,start+length),at);at+=length;start+=length;
   if(at!==raw.length)continue;
   at=0;
   sourceContext.putImageData(new ImageData(raw,2240,960),0,0);
   if(n>=76&&n<278){
    const mask=source.masks[n];
    const item={image:source.rgb[n]?await image(source.rgb[n]):src};
    if(mask){item.mask=await image(mask);item.x=mask[3];item.y=mask[4]}
    drawComposite(surface,item,n,m,w,h,1);
   }else{
    ctx.resetTransform();
    expose(ctx,src,n,w,h,m);
   }
   if(!encoder.stdin.write(canvas.data()))await once(encoder.stdin,'drain');
   n++;
  }
 }
 encoder.stdin.end();
 if((await finished).some(([code])=>code)||n!==384||at)throw Error('Incomplete output '+name);
 index(name,w,h);
}
(async()=>{
 fs.mkdirSync(output,{recursive:true});
 for(const name of process.argv.length>2?process.argv.slice(2):Object.keys(profiles)){
  if(process.env.INDEX_ONLY)index(name,...profiles[name]);else await render(name);
 }
})().catch(e=>{console.error(e);process.exit(1)});
