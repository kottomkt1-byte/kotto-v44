// Run prepare_visit.py first. VISIT_MASTER=/tmp/visit-master node tools/render_visit.cjs [profile ...] · Node 24, FFmpeg, ffprobe and @napi-rs/canvas
// Render the existing Visit artwork once per framing instead of compositing
// 97 masks, glyph paths and the film on the phone during a scroll.
'use strict';
const {createCanvas,ImageData,Path2D}=require('@napi-rs/canvas');
const {spawn,execFileSync}=require('node:child_process');
const {once}=require('node:events');
const {zstdDecompressSync}=require('node:zlib');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../folio-93/optics/02c');
const output=path.join(root,'step22-12');
const master=process.env.VISIT_MASTER;
if(!master)throw Error('Set VISIT_MASTER to the directory produced by prepare_visit.py');
const {positions,masks,sizes}=JSON.parse(fs.readFileSync(path.join(master,'times.json')));
const masked=new Set(masks);
global.OffscreenCanvas=createCanvas;
global.Path2D=Path2D;
const {drawComposite,lensCamera}=require(path.join(root,'step22-9/compositor.js'));
const legacy=fs.readFileSync(path.join(root,'step22-9/sequence.js'),'utf8');
const offsets=JSON.parse(legacy.match(/const portraitOffsets=(\[[^\]]+\])/)[1]);
const profiles={
 tall:[648,1404,true], phone:[720,1280,true], laptop:[1440,810,false],
 tablet:[810,1080,true], compact:[1152,864,false], wide:[1728,810,false],
 square:[912,960,true]
};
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
  const a=Math.floor(i),b=Math.ceil(i);
  const offset=offsets[a]+(offsets[b]-offsets[a])*(i-a);
  return [(m?offset:0)+(sw-W/k)*x/100,k,(height-k)*960*y/100];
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
// Keep a similar number of independent entry points per scroll distance
// as the original 1,916-exposure reel despite the finer timeline.
const keyInterval=light=>light?24:16;
function index(name,w,h){
 const file=path.join(output,name+'.mp4');
 const probe=(section,entries,extra=[])=>JSON.parse(execFileSync('ffprobe',[
  '-v','error','-select_streams','v:0',...extra,'-show_entries',section+'='+entries,'-of','json',file
 ],{stdio:["ignore","pipe","pipe"]}));
 const s=probe('stream','extradata,nb_frames,r_frame_rate',['-show_data']).streams[0];
 const hex=s.extradata.trim().split('\n').map(row=>row.split(': ')[1].split('  ')[0]).join('').replaceAll(' ','');
 const cfg=Array.from(Buffer.from(hex,'hex'));
 const frames=probe('packet','pts_time,pos,size,flags').packets.map((p,n)=>{
  if(Math.round(p.pts_time*24)!==n)throw Error('Out-of-order frame '+n);
  return [positions[n],+p.pos,+p.size,+p.flags.includes('K')];
 });
 let key=-Infinity;
 for(let n=0;n<frames.length;n++){
  if(frames[n][3])key=n;
  if(n-key>=keyInterval(name.endsWith('-light')))throw Error('Seek requires too many dependencies');
 }
 if(frames.length!==positions.length||s.r_frame_rate!=='24/1')throw Error('Visit length changed');
 const size=fs.statSync(file).size;
 fs.writeFileSync(path.join(output,name+'.json'),JSON.stringify({width:w,height:h,codec:'avc1.'+hex.slice(2,8),cfg,frames,size})+'\n');
 console.log(name,w,h,frames.length,size);
}
const edits=[48,289].map(n=>positions.indexOf(n)/24).join(',');
const small={
 phone:[468,832],tall:[396,858],laptop:[896,504],compact:[768,576],
 tablet:[594,792],wide:[960,450],square:[646,680]
};
function outputFlags(name,light){
 return ['-c:v','libx264','-threads','1','-pix_fmt','yuv420p','-preset','veryfast',
  '-crf',light?'26':'23','-g',String(keyInterval(light)),'-bf','0','-refs','1',
  '-force_key_frames',edits,'-movflags','+faststart',path.join(output,name+'.mp4')];
}
function framing(name){
 const [w,h,m]=profiles[name],canvas=createCanvas(w,h);
 const surface={view:canvas,ink:createCanvas(w,h)},ctx=canvas.getContext('2d',{alpha:false});
 const [sw,sh]=small[name];
 // Encode both deliveries from the same uncompressed render. This keeps
 // the short scroll groups in sync without compressing the captions twice.
 const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba',
  '-s',w+'x'+h,'-r','24','-i','pipe:0','-filter_complex_threads','1','-filter_complex',
  '[0:v]split=2[full][low];[low]scale='+sw+':'+sh+':flags=bicubic[light]',
  '-map','[full]',...outputFlags(name,false),'-map','[light]',...outputFlags(name+'-light',true)],
  {stdio:['pipe','ignore','inherit']});
 const finished=once(encoder,'exit');
 return {
  write(item,n){
   if(n>=76&&n<278)drawComposite(surface,item,n,m,w,h,1);
   else{
    ctx.resetTransform();
    expose(ctx,item.image,n,w,h,m);
   }
   if(!encoder.stdin.write(canvas.data()))return once(encoder.stdin,'drain');
  },
  async close(){
   encoder.stdin.end();
   if((await finished)[0]!==0)throw Error('Incomplete output '+name);
   index(name,w,h);index(name+'-light',sw,sh);
  }
 };
}
async function render(names){
 const outputs=names.map(framing);
 const src=createCanvas(2240,960),sourceContext=src.getContext('2d',{alpha:false});
 const rgba=new Uint8Array(2240*960*4),raw=new Uint8ClampedArray(rgba.buffer);
 const matte=createCanvas(2240,960),alpha=matte.getContext('2d');
 const input=fs.openSync(path.join(master,'master.delta.zst'),'r');
 const packet=Buffer.allocUnsafe(Math.max(...sizes));
 if(sizes.length!==positions.length||fs.fstatSync(input).size!==sizes.reduce((a,b)=>a+b,0))throw Error('Incomplete master');
 for(let i=0;i<positions.length;i++){
  const n=positions[i];
  if(fs.readSync(input,packet,0,sizes[i])!==sizes[i])throw Error('Incomplete frame '+i);
  const delta=zstdDecompressSync(packet.subarray(0,sizes[i]),{chunkSize:rgba.length});
  if(delta.length!==rgba.length)throw Error('Invalid delta '+i);
  for(let p=0;p<rgba.length;p++)rgba[p]+=delta[p];
  const item={image:src};
  // Keep the reconstructed matte for the next delta. Paint type from a
  // separate opaque copy only on exposures where an occluder is present.
  let opaque=raw;
  if(masked.has(i)){
   alpha.putImageData(new ImageData(raw,2240,960),0,0);
   item.mask=matte;item.x=item.y=0;
   opaque=raw.slice();
   for(let p=3;p<opaque.length;p+=4)opaque[p]=255;
  }
  sourceContext.putImageData(new ImageData(opaque,2240,960),0,0);
  if(i%400===0)console.log(names.join(','),i,'/',positions.length);
  await Promise.all(outputs.map(profile=>profile.write(item,n)));
 }
 fs.closeSync(input);
 await Promise.all(outputs.map(profile=>profile.close()));
}
(async()=>{
 fs.mkdirSync(output,{recursive:true});
 const names=process.argv.length>2?process.argv.slice(2):['phone','tall','laptop','compact','tablet','wide','square'];
 for(const name of names)if(!profiles[name])throw Error('Unknown profile '+name);
 // Unpack the lossless master just once for all requested framings.
 await render(names);
})().catch(e=>{console.error(e);process.exit(1)});
