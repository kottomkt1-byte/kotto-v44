'use strict';
const streams={"PC":{"codec":"avc1.640029","description":[1,100,0,41,255,225,0,30,103,100,0,41,172,217,64,120,2,39,229,192,90,129,1,0,160,0,0,3,0,32,0,0,6,1,227,6,50,192,1,0,6,104,233,56,63,44,139,253,248,248,0],"packets":[[0,2575,467381],[1,469956,16059],[5,486015,100012],[3,586027,52277],[2,638304,11091],[4,649395,30162],[6,679557,507359],[10,1186916,79340],[8,1266256,43348],[7,1309604,30398],[9,1340002,48670],[11,1388672,68906],[12,1457578,557188],[16,2014766,87932],[14,2102698,70531],[13,2173229,38938],[15,2212167,49444],[17,2261611,79345],[18,2340956,521314],[22,2862270,105569],[20,2967839,79317],[19,3047156,42787],[21,3089943,54157],[23,3144100,83034],[24,3227134,501797],[28,3728931,102068],[26,3830999,79592],[25,3910591,46604],[27,3957195,52468],[29,4009663,78614],[30,4088277,504985],[34,4593262,75467],[32,4668729,67892],[31,4736621,38297],[33,4774918,41516],[35,4816434,62196],[36,4878630,539211],[40,5417841,47722],[38,5465563,36842],[37,5502405,24664],[39,5527069,8559],[41,5535628,9469],[42,5545097,602771],[45,6147868,5871],[43,6153739,886],[44,6154625,867],[46,6155492,30355],[47,6185847,20259],[48,6206106,523601],[52,6729707,58612],[50,6788319,49090],[49,6837409,13686],[51,6851095,25465],[53,6876560,52946],[54,6929506,513255],[58,7442761,74100],[56,7516861,60088],[55,7576949,28527],[57,7605476,31099],[59,7636575,61050],[60,7697625,508081],[64,8205706,84995],[62,8290701,66850],[61,8357551,31688],[63,8389239,40051],[65,8429290,68105],[66,8497395,511172],[70,9008567,84898],[68,9093465,65935],[67,9159400,38300],[69,9197700,42285],[71,9239985,68487],[72,9308472,511847],[76,9820319,77128],[74,9897447,63112],[73,9960559,34903],[75,9995462,39744],[77,10035206,64827],[78,10100033,517784],[82,10617817,68087],[80,10685904,61121],[79,10747025,26012],[81,10773037,31046],[83,10804083,60255],[84,10864338,533966],[88,11398304,55368],[86,11453672,46098],[85,11499770,30003],[87,11529773,24118],[89,11553891,38840],[90,11592731,613116],[91,12205847,40142],[92,12245989,44296],[95,12290285,4457],[93,12294742,781],[94,12295523,1438],[96,12296961,562345],[100,12859306,51964],[98,12911270,48462],[97,12959732,15151],[99,12974883,34323],[101,13009206,48678],[102,13057884,527804],[106,13585688,65134],[104,13650822,65338],[103,13716160,36763],[105,13752923,41798],[107,13794721,60108],[108,13854829,521165],[112,14375994,80894],[110,14456888,73492],[109,14530380,41651],[111,14572031,49008],[113,14621039,73171],[114,14694210,525553],[118,15219763,97064],[116,15316827,79503],[115,15396330,45703],[117,15442033,49131],[119,15491164,77637],[120,15568801,538644],[124,16107445,92519],[122,16199964,78638],[121,16278602,42943],[123,16321545,48866],[125,16370411,72486],[126,16442897,553236],[130,16996133,68337],[128,17064470,64827],[127,17129297,36625],[129,17165922,42835],[131,17208757,58336],[132,17267093,564542],[136,17831635,50447],[134,17882082,51880],[133,17933962,27918],[135,17961880,34039],[137,17995919,47946],[138,18043865,559525],[142,18603390,69113],[140,18672503,43408],[139,18715911,25341],[141,18741252,23277],[143,18764529,23376]]},"Mobile":{"codec":"avc1.640029","description":[1,100,0,41,255,225,0,30,103,100,0,41,172,217,64,68,3,199,151,192,90,129,1,0,160,0,0,3,0,32,0,0,6,1,227,6,50,192,1,0,6,104,233,56,63,44,139,253,248,248,0],"packets":[[0,2591,418770],[4,421361,78926],[2,500287,33433],[1,533720,12088],[3,545808,32744],[5,578552,64520],[6,643072,456933],[10,1100005,96772],[8,1196777,57502],[7,1254279,24482],[9,1278761,36406],[11,1315167,61162],[12,1376329,477216],[16,1853545,117833],[14,1971378,72501],[13,2043879,37082],[15,2080961,50523],[17,2131484,82755],[18,2214239,456109],[22,2670348,141392],[20,2811740,90473],[19,2902213,47888],[21,2950101,56871],[23,3006972,84570],[24,3091542,443933],[28,3535475,136782],[26,3672257,92981],[25,3765238,50529],[27,3815767,56606],[29,3872373,84307],[30,3956680,457801],[34,4414481,96975],[32,4511456,83334],[31,4594790,45639],[33,4640429,51529],[35,4691958,69783],[36,4761741,490613],[40,5252354,63222],[38,5315576,45840],[37,5361416,31996],[39,5393412,14183],[41,5407595,14474],[42,5422069,545817],[45,5967886,14475],[43,5982361,2489],[44,5984850,3369],[47,5988219,34059],[46,6022278,7627],[48,6029905,489802],[52,6519707,60101],[50,6579808,34535],[49,6614343,23347],[51,6637690,25798],[53,6663488,54226],[54,6717714,471728],[58,7189442,85484],[56,7274926,58670],[55,7333596,28321],[57,7361917,35226],[59,7397143,67966],[60,7465109,463097],[64,7928206,101811],[62,8030017,67146],[61,8097163,37147],[63,8134310,45411],[65,8179721,75723],[66,8255444,463471],[70,8718915,105292],[68,8824207,64530],[67,8888737,39028],[69,8927765,43594],[71,8971359,73248],[72,9044607,479169],[76,9523776,84397],[74,9608173,57247],[73,9665420,31427],[75,9696847,32505],[77,9729352,61129],[78,9790481,489957],[82,10280438,72800],[80,10353238,43942],[79,10397180,24127],[81,10421307,28205],[83,10449512,48833],[84,10498345,510319],[88,11008664,56005],[86,11064669,38111],[85,11102780,17051],[87,11119831,25350],[89,11145181,39311],[90,11184492,553877],[91,11738369,57243],[92,11795612,57999],[95,11853611,12080],[93,11865691,1330],[94,11867021,2436],[96,11869457,505562],[100,12375019,61925],[98,12436944,58520],[97,12495464,30720],[99,12526184,38618],[101,12564802,58453],[102,12623255,487185],[106,13110440,83754],[104,13194194,71077],[103,13265271,42916],[105,13308187,52473],[107,13360660,72497],[108,13433157,479374],[111,13912531,139809],[109,14052340,53593],[110,14105933,49781],[113,14155714,89057],[112,14244771,54227],[114,14298998,470007],[117,14769005,160777],[115,14929782,55345],[116,14985127,52495],[119,15037622,94811],[118,15132433,55623],[120,15188056,475648],[123,15663704,147602],[121,15811306,45017],[122,15856323,43715],[125,15900038,79044],[124,15979082,42516],[126,16021598,491035],[130,16512633,78296],[128,16590929,63786],[127,16654715,32404],[129,16687119,37104],[131,16724223,51036],[132,16775259,501534],[136,17276793,46424],[134,17323217,42389],[133,17365606,22839],[135,17388445,26947],[137,17415392,38372],[138,17453764,492019],[142,17945783,45573],[140,17991356,28962],[139,18020318,15707],[141,18036025,16471],[143,18052496,24505]]}};
// Frames are addressed by presentation order. Decode the original AVC packets
// in file order, including B pictures, within two adjacent closed GOPs.
let parts, bytes, decoder, sending=false, available=0;
const ready=g=>{
 if(!parts||g<0||g+5>=parts.length)return false;
 const [,pos,len]=parts[g+5];
 return pos+len<=available;
};
let wanted=0, sent=-1, direction=1, pumping=false, broken=false, base=-1;
const cache=new Map(),recent=new Map();
// Prime the independent pictures and one early inter picture. A fast
// gesture can cross a six-picture group while its B pictures are pending.
// Give the nearest already-decoded image to the same presentation gate.
const keys=new Map();
let idle=0,priming=false,config;
let waiting=false,quick=false,settleTimer=0,lastInput=-Infinity;
function begin(){
 if(!waiting)return;
 waiting=false;
 if(!broken&&ready(0)){prime();pump()}
}
function release(){
 for(const picture of keys.values())picture.close();
 keys.clear();clearTimeout(idle);
}
function touch(){
 clearTimeout(idle);
 idle=setTimeout(release,24000);
}
async function prime(){
 if(!bytes||priming||broken||!self.VideoFrame?.prototype.copyTo)return;
 priming=true;
 const pending=[];
 async function copy(frame){
  try{
   const n=Math.round(frame.timestamp*24/1e6);
   if(broken||!frame.format||(n%6!==0&&n%6!==4))return;
   const {displayWidth,displayHeight,timestamp,format}=frame;
   const size=frame.allocationSize();
   if(size>2*displayWidth*displayHeight)return;
   const buffer=new Uint8Array(size);
   const layout=await frame.copyTo(buffer);
   if(broken)return;
   const init={format,layout,timestamp,codedWidth:displayWidth,codedHeight:displayHeight,
    colorSpace:frame.colorSpace.toJSON()};

   let picture;
   try{picture=new VideoFrame(buffer,{...init,transfer:[buffer.buffer]})}
   catch{picture=new VideoFrame(buffer,init)}
   keys.get(n)?.close();keys.set(n,picture);
   display();
  }finally{frame.close()}
 }
 let fast;
 try{
  fast=new VideoDecoder({error(){},output:frame=>pending.push(copy(frame).catch(()=>{}))});
  fast.configure(config);
  const list=[];
  for(let i=0;i<parts.length;i+=6)if(ready(i)&&!keys.has(i))list.push(i);
  list.sort((a,b)=>Math.abs(a-wanted)-Math.abs(b-wanted));
  for(const g of list){
   // The following prediction uses only the independently decodable
   // picture. Never invent a frame or retain a second decoder surface.
   const count=parts[g+1]?.[0]===g+4&&(navigator.deviceMemory||4)>=4?2:1;
   for(let j=0;j<count;j++){
    const [n,at,len]=parts[g+j];
    fast.decode(new EncodedVideoChunk({type:j?'delta':'key',timestamp:Math.round(n*1e6/24),data:bytes.subarray(at,at+len)}));
   }
   if(fast.decodeQueueSize>3)await new Promise(resolve=>setTimeout(resolve,7));
  }
  await fast.flush();
  await Promise.all(pending);
 }catch{release()}
 finally{
  if(fast?.state==='configured')fast.close();
  priming=false;touch();
 }
}

function fail(){
 release();
 if(broken)return;
 broken=true;
 for(const frame of cache.values())frame.close();
 cache.clear();
 if(decoder?.state==='configured')decoder.close();
 postMessage({fallback:true});
}
// One presentation at a time. A direction change replaces the target while
// the current full-size frame is in transit. Never build a queue of bitmaps.
async function display(){
 if(broken||sending||sent===wanted)return;
 let n=wanted;
 if(!cache.has(n)){
  // On a long swipe the exact target can move past a GOP before its final
  // B picture arrives. Present the closest requested exposure already
  // decoded in this direction. A direct jump still waits for its own frame.
  const now=performance.now();
  n=sent;
  for(const i of cache.keys()){
   if(!recent.has(i)||now-recent.get(i)>230)continue;
   if((i-n)*direction>0&&(wanted-i)*direction>=0)n=i;
  }
  // Only move toward the current target, never back to a stale sample.
  for(const key of keys.keys()){
   if((key-n)*direction>0&&(wanted-key)*direction>=0)n=key;
  }
  if(n===sent)return;
 }
 sending=true;
 try{
  const frame=cache.get(n)||keys.get(n);
  const raster=await createImageBitmap(frame);
  if(broken){raster.close();return}
  sent=n;
  postMessage({n:n+1,raster},[raster]);
 }catch{fail()}
}
async function group(g){
 if(cache.has(g))return;
 // Return the old output surfaces before feeding another random access point.
 for(const [key,value] of cache){
  if(key<base||key>=base+6){value.close();cache.delete(key)}
 }
 for(let k=g;k<g+6;k++){
  const [n,at,length]=parts[k];
  decoder.decode(new EncodedVideoChunk({type:k===g?'key':'delta',
   timestamp:Math.round(n*1e6/24),data:bytes.subarray(at,at+length)}));
 }
 await decoder.flush();
}
async function pump(){
 if(!bytes||pumping||broken||waiting)return;
 pumping=true;
 try{
  while(!broken){
   const g=6*Math.floor(wanted/6);
   if(!ready(g))break;
   // A quick pass can cross an entire GOP before flush completes.
   // Present the nearest decoded original while moving, then seek the
   // exact frame once input settles. Keep ordinary playback unchanged.
   if(quick&&keys.has(g)){display();break}
   base=g;
   if(!cache.has(g)){await group(g);continue}
   display();
   const neighbor=g+direction*6;
   if(quick||!ready(neighbor)||cache.has(neighbor))break;
   await group(neighbor);
  }
 }catch{fail()}
 finally{pumping=false}
}
async function start({url,width,height,format}){
 const {codec,description,packets}=streams[format];
 config={codec,optimizeForLatency:true,codedWidth:width,codedHeight:height,description:new Uint8Array(description)};
 if(!(await VideoDecoder.isConfigSupported(config)).supported)throw Error();
 const response=await fetch(url);
 if(!response.ok)throw Error();
 parts=packets;
 decoder=new VideoDecoder({error:fail,output(frame){
  if(broken){frame.close();return}
  const n=Math.round(frame.timestamp*24/1e6);
  cache.get(n)?.close();
  cache.set(n,frame);
  if(recent.has(n))display();
 }});
 decoder.configure(config);
 // Fetch once. A closed group becomes playable as its last packet
 // arrives, without waiting for the other end of the mirror sequence.
 const [,at,size]=packets.at(-1);
 const total=at+size;
 if(response.body?.getReader){
  const stream=response.body.getReader();
  bytes=new Uint8Array(total);
  let boundary=0;
  for(;;){
   const {value,done}=await stream.read();
   if(done)break;
   if(broken){await stream.cancel();return}
   const len=Math.min(value.length,total-available);
   if(len<=0)continue;
   bytes.set(value.subarray(0,len),available);available+=len;
   if(ready(boundary)){
    while(ready(boundary))boundary+=6;
    postMessage({progress:boundary});
    pump();
    if(!waiting&&!priming&&boundary%24===0)prime();
   }
  }
  if(available!==total)throw Error('Truncated mirror sequence');
 }else{
  bytes=new Uint8Array(await response.arrayBuffer());
  available=bytes.length;
  if(available<total)throw Error('Truncated mirror sequence');
 }
 postMessage({progress:parts.length});
 if(!waiting&&!priming)prime();
 pump();
}
onmessage=({data})=>{
 if(data.ack){
  // A late frame may have been skipped after the reader changed direction.
  // Use the frame actually shown when deciding whether a redraw is needed.
  sent=data.displayed-1;
  sending=false;display();return;
 }
 if(data.url)waiting=!!data.prefetch;
 if(data.begin){begin();return}
 if(!data.url)begin();
 const next=data.n-1;
 if(next!==wanted){
  const now=performance.now();
  quick=now-lastInput<125&&Math.abs(next-wanted)>=3;
  lastInput=now;
  clearTimeout(settleTimer);
  if(quick)settleTimer=setTimeout(()=>{quick=false;pump()},82);
 }
 if(next!==wanted){
  const dir=next>wanted?1:-1;
  if(dir!==direction||Math.abs(next-wanted)>12)recent.clear();
  direction=dir;
 }
 if(ready(0)){touch();if(!keys.size&&!priming)prime()}
 wanted=next;
 recent.set(next,performance.now());
 if(data.url)start(data).catch(fail);
 else{
  try{display();pump()}catch{fail()}
 }
};
