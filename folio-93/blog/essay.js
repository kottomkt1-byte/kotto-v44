// A positive lens with a ground edge. All dimensions are expressed in CSS
// pixels except the unit sphere normal. No full-screen or per-frame readback.
function createInkLens(canvas, wake){
 const vertex=`attribute vec2 p;
 varying vec2 q;
 void main(){q=vec2(p.x,-p.y)*1.16;gl_Position=vec4(p,0.,1.);}`
 const fragment=`precision highp float;
 varying vec2 q;
 uniform sampler2D pigment;
 uniform sampler2D letters;
 uniform vec4 page, block;
 uniform vec2 center, tilt;
 uniform float radius, pixel;
 float shine(float t,float w){return 1.-smoothstep(0.,w,abs(t));}
 vec3 paper(vec2 p,float d){
   vec2 uv=(p+page.xy)/page.zw;
   vec2 spread=q*radius*(.00065+d*.0024)/page.zw;
   vec3 ink=vec3(texture2D(pigment,uv+spread).r,texture2D(pigment,uv).g,texture2D(pigment,uv-spread).b);
   vec2 t=(p-block.xy)/block.zw;
   vec2 edge=min(t,1.-t);
   float milk=smoothstep(0.,.21,min(edge.x,edge.y));
   return mix(mix(ink,vec3(.987,.941,.88),milk*.65),vec3(.086,.071,.058),texture2D(letters,t).a);
 }
 void main(){
   float d=length(q);
   float e=pixel;
   float shadow=length(q-vec2(.027,.055));
   if(d>1.+e){
     gl_FragColor=vec4(.069,.048,.034,.29*shine(shadow-.979,.112));return;
   }
   vec2 xy=q*.735+tilt;
   vec3 n=vec3(xy,sqrt(max(.001,1.-dot(xy,xy))));
   vec3 ray=refract(vec3(0.,0.,-1.),n,1./1.523);
   float bevel=smoothstep(.960,.986,d);
   vec2 ground=q+ray.xy/(-ray.z)*1.14+q*bevel*.28;
   // Ease the magnification to unity near a glyph crossing the bevel.
   // The two halves of a Hangul syllable then meet at the physical rim.
   vec2 offset=abs((center+radius*q-block.xy)/block.zw-.5);
   float textArea=1.-smoothstep(.41,.67,max(offset.x,offset.y));
   ground=mix(ground,q,textArea*(.32+.68*smoothstep(.55,.96,d)));
   vec3 rgb=paper(center+radius*ground,d);
   float side=dot(q,vec2(-.58,-.815));
   float fresnel=pow(d,6.);
   float beam=dot(q,vec2(.819,.574))+.64+tilt.x*2.+.16*q.y*q.y;
   float strip=shine(beam,.31)+.58*shine(beam+.148,.068)+.32*shine(beam+.249,.016);
   float glint=pow(max(0.,side),15.)+.8*pow(max(0.,-side),27.);
   vec3 white=vec3(.988,.975,.942);
   rgb=rgb*vec3(.994,.999,1.)+vec3(.76,.896,1.)*(.079*strip+.083*fresnel+.42*glint);
   rgb*=1.-.38*shine(d-.951,.024);
   rgb=mix(rgb,white,shine(d-.967,.005+e)*(.20+.75*abs(side)));
   rgb*=1.-.70*shine(d-.98,.01+e);
   rgb=mix(rgb,white,shine(d-.992,.007+e)*(.27+.72*abs(side)));
   rgb+=vec3(1.,.88,.68)*glint*shine(d-.935,.069)*.37;
   gl_FragColor=vec4(rgb,1.-smoothstep(1.-e,1.+e,d));
 }`
 let gl, program, tex, font, loc, lastSize, src,stamp, bad=false, active=false, start=0, last=0, dx=0,dy=0,cache=''
 function setup(){
   gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,depth:false,powerPreference:'low-power'})
   if(!gl)return
   program=gl.createProgram()
   for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
     const s=gl.createShader(type)
     gl.shaderSource(s,code);gl.compileShader(s);gl.attachShader(program,s);gl.deleteShader(s)
   }
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Lens unavailable')
   gl.useProgram(program)
   const buffer=gl.createBuffer(), pos=gl.getAttribLocation(program,'p')
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
   gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
   loc={}
   for(const key of ['page','block','center','tilt','radius','pixel','pigment','letters'])loc[key]=gl.getUniformLocation(program,key)
   function texture(unit,name){
     const t=gl.createTexture()
     gl.activeTexture(gl.TEXTURE0+unit)
     gl.bindTexture(gl.TEXTURE_2D,t)
     for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
     for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR)
     gl.uniform1i(loc[name],unit)
     return t
   }
   tex=texture(0,'pigment');font=texture(1,'letters')
 }
 function upload(unit,t,img){
   gl.activeTexture(gl.TEXTURE0+unit)
   gl.bindTexture(gl.TEXTURE_2D,t)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 }
 function typeplate(){
   const title=canvas.parentElement.querySelector('h2')
   const rect=title.getBoundingClientRect(), style=getComputedStyle(title)
   const el=document.createElement('canvas'),ctx=el.getContext('2d')
   const pad=parseFloat(style.fontSize)*.75
   const width=rect.width+pad*2,height=rect.height+pad*2
   el.width=Math.ceil(width*2);el.height=Math.ceil(height*2)
   ctx.scale(2,2);ctx.fillStyle='#16120f';ctx.textBaseline='middle'
   ctx.font=style.fontSize+' '+style.fontFamily
   ctx.letterSpacing=style.letterSpacing
   const view=canvas.parentElement.getBoundingClientRect()
   for(const line of title.children){
     if(line.tagName!=='SPAN')continue
     const box=line.getBoundingClientRect()
     ctx.fillText(line.textContent,pad+box.left-rect.left,pad+box.top-rect.top+box.height*.5,box.width)
   }
   upload(1,font,el)
   gl.uniform4f(loc.block,rect.left-view.left-pad,rect.top-view.top-pad,width,height)
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.style.display='none';bad=true})
 canvas.addEventListener('webglcontextrestored',()=>{bad=false;gl=src=lastSize=null;cache='';wake()})
 document.fonts.ready.then(()=>{lastSize=null;wake()})
 return (p,now,w,h,picture,point,quiet,frame,quality)=>{
   if(!quiet&&!bad&&gl===undefined&&p>1.5&&p<2.0){try{setup()}catch{bad=true}}
   if(p<4.49||p>5.445){
     if(active){canvas.style.display='none';active=false;cache=''}
     return
   }
   const img=picture(),iw0=img.naturalWidth||img.width,ih0=img.naturalHeight||img.height
   if(!iw0||bad)return
   if(!active){active=true;start=last=now;dx=dy=0}
   const tall=w<=h
   const t=quiet?1:Math.min(1,(now-start)/870)
   const travel=(1-t)*(1-t)*(1+1.15*t)
   const gaze=quiet?0:Math.max(0,Math.min(1,(point.t+1950-now)/950))||0
   const k=quiet?1:1-Math.exp(-Math.min(36,now-last)/131)
   last=now
   dx+=((point.x-.5)*gaze-dx)*k;dy+=((point.y-.5)*gaze-dy)*k
   if(t<1||gaze||Math.abs(dx)+Math.abs(dy)>.001)wake()
   const scroll=quiet?0:Math.min(.5,Math.max(-.5,p-5))
   const radius=tall?Math.min(w*.32,h*.159):Math.min(w*.232,h*.368)
   const x=tall?w*(.57+dx*.12-scroll*.115):w*(.704-.356*travel+dx*.1+scroll*.055)
   const y=tall?h*(.267+.22*travel+dy*.034-scroll*.026):h*(.485+dy*.105-scroll*.093)
   const size=radius*2.32,scale=Math.min(devicePixelRatio,2,980/size)
   const side=Math.round(size*scale)
   const key=[x.toFixed(2),y.toFixed(2),side,w,h,frame,quality]
   if(cache===key.join()&&lastSize)return
   cache=key.join()
   const fit=Math.max(w/iw0,h/ih0)
   const iw=iw0*fit,ih=ih0*fit
   const ox=(iw-w)*(tall?.51:.48),oy=(ih-h)*(tall?.53:.52)
   try{
     if(gl===undefined||gl===null&&program)setup()
     if(lastSize!==w+'x'+h||src!==img||canvas.width!==side){
       canvas.width=canvas.height=side
       canvas.style.width=canvas.style.height=size+'px'
       if(gl){
         gl.viewport(0,0,side,side)
         gl.uniform4f(loc.page,ox,oy,iw,ih)
         gl.uniform1f(loc.radius,radius);gl.uniform1f(loc.pixel,1/(scale*radius))
         if(src!==img){upload(0,tex,img);stamp=frame*10+quality}
         typeplate()
       }
       src=img;lastSize=w+'x'+h
     }
     canvas.style.transform='translate3d('+(x-size*.5)+'px,'+(y-size*.5)+'px,0)'
     canvas.style.opacity=quiet?1:Math.min(1,t*6,Math.max(0,(5.44-p)*5))
     if(gl){
       if(stamp!==frame*10+quality){upload(0,tex,img);stamp=frame*10+quality}
       gl.uniform2f(loc.center,x,y)
       gl.uniform2f(loc.tilt,dx*.115-scroll*.068,dy*.12+scroll*.1)
       gl.drawArrays(gl.TRIANGLES,0,3)
     }else{
       // A magnifier for browsers with WebGL switched off.
       const ctx=canvas.getContext('2d')
       if(!ctx)return
       ctx.clearRect(0,0,side,side);ctx.save();ctx.scale(scale,scale)
       ctx.translate(size*.5,size*.5);ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2)
       ctx.clip();ctx.scale(1.38,1.38);ctx.drawImage(img,-ox-x,-oy-y,iw,ih)
       ctx.lineWidth=4;ctx.strokeStyle='#fff6dfcf';ctx.stroke();ctx.restore()
       canvas.style.zIndex=0
     }
     canvas.style.display='block'
   }catch{bad=true;canvas.style.display='none'}
 }
}

// One virtual camera, nine reading positions. Keep the browser's own scroll,
// touch momentum and history. No wheel or touch cancellation.
;(() => {
 const $ = s=>document.querySelector(s)
 const root=document.documentElement, wrap=$('#column'), stage=$('.ink-stage')
 const scenes=[...wrap.querySelectorAll('.scene')], shots=scenes.map(s=>+s.dataset.shot-1)
 const lead=$('.spread-lead'), intro=$('#column video'), reel=$('#reel'), next=$('.advance')
 const ctxFilm=reel.getContext('2d'), tall=matchMedia('(max-aspect-ratio:1/1)')
 if(!ctxFilm || !CSS.supports('height','100dvh'))return
 const clamp=x=>Math.max(0,Math.min(1,x))
 const range=(x,a,b)=>clamp((x-a)/(b-a)), mix=(a,b,t)=>a+(b-a)*t
 const ease=(x,a,b)=>{const t=range(x,a,b);return t*t*(3-2*t)}
 const quiet=()=>root.classList.contains('paused')||matchMedia('(prefers-reduced-motion:reduce)').matches
 const open=()=>!document.hidden&&!$('#navigation').open
 const enabled=()=>!quiet()&&!navigator.connection?.saveData
 const motion=()=>enabled()&&location.protocol!=='file:'&&'createImageBitmap' in window
 let w,h,unit,position=0,progress=0,raf=0,last=0,mode,epoch=0,dir=1,drawn=-1,wanted=0
 const wake=()=>{if(!raf)raf=requestAnimationFrame(paint)}
 const lens=createInkLens($('#optic'),wake)
 const authorInk=()=>drawn>=216&&drawn<288?reel:poster(4)
 const url=s=>'blog/ink/'+mode+'-'+s+'?v=flow2'
 const posters=[],packs=new Map(),decoded=new Map(),decoding=new Set()
 let active=0,bank,playing=false,blocked=false,level=0,fast=false,previous=-1,arrowTimer,detailTimer
 function poster(n){
   if(!posters[n]){
     const img=new Image()
     img.decoding='async'
     img.onload=()=>{if(posters[n]===img)wake()}
     img.src=url((n+1)+'.webp')
     posters[n]=img
   }
   return posters[n]
 }
 // Each cut has a lightweight, full-cadence pass. Start that first, then
 // use 12-frame detail packs where bandwidth allows, on the same timeline.
 function readPack(data,count){
   const header=new DataView(data),part=[]
   let p=0
   while(p<data.byteLength&&part.length<count){
     if(header.getUint32(p)!==0x52494646)throw Error('Invalid WebP')
     const size=8+header.getUint32(p+4,true)
     part.push(new Blob([new Uint8Array(data,p,size)],{type:'image/webp'}))
     p+=size
   }
   if(part.length!==count||p!==data.byteLength)throw Error('Incomplete track')
   return part
 }
 // Start showing complete frames as they arrive. A first scroll need not
 // wait for all 72 WebPs or a second round trip. Keep a partial response
 // separate from completed tracks so the next shot cannot take its bandwidth.
 let opening=[]
 async function openingStream(response,token){
   const stream=response.body.getReader(),bytes=new Uint8Array(1024*1024)
   const header=new DataView(bytes.buffer)
   let count=0,pos=0
   const frames=[]
   for(;;){
     const {value,done}=await stream.read()
     if(token!==epoch){await stream.cancel();return}
     if(done)break
     bytes.set(value,count);count+=value.length
     const prev=frames.length
     while(pos+12<=count&&frames.length<72){
       if(header.getUint32(pos)!==0x52494646)throw Error('Invalid opening')
       const size=8+header.getUint32(pos+4,true)
       if(pos+size>count)break
       frames.push(new Blob([bytes.subarray(pos,pos+size)],{type:'image/webp'}))
       pos+=size
     }
     opening=frames
     if(frames.length!==prev&&(prev<4||wanted>0&&wanted<72))wake()
   }
   if(pos!==count||frames.length!==72)throw Error('Incomplete opening')
   return {frames,byteLength:count}
 }
 function fetchTrack(key,priority){
   const token=epoch,start=performance.now(),base=typeof key==='string'
   active++
   packs.set(key,null)
   fetch(url(key+'.bin'),{signal:bank.signal,priority})
    .then(r=>{if(!r.ok)throw Error('Track unavailable');return key==='pass0'&&r.body?.getReader?openingStream(r,token):r.arrayBuffer()})
    .then(data=>{
      if(token!==epoch)return
      packs.set(key,data.frames||readPack(data,base?72:12))
      if(base&&data.byteLength/(performance.now()-start)>2200)fast=true
    })
    .catch(()=>{if(token===epoch)packs.set(key,false)})
    .finally(()=>{if(token===epoch){active--;wake()}})
 }
 function warm(frame){
   // If the connection is constrained, sharpen just the frame where
   // the visitor stopped. Keep downloading transitions ahead of detail.
   const cut=Math.min(4,Math.floor(frame/72)),key='pass'+cut
   if(!packs.has(key)&&active<3)fetchTrack(key,'high')
   if(packs.get(key)==null)return
   if(frame===0&&!fast&&intro.readyState<2&&!blocked)return
   const target=Math.min(29,Math.floor(frame/12))
   for(const delta of [1,2,-1,3,-2,4,-3,-4]){
     const idx=cut+delta*dir
     if(idx>=0&&idx<5&&!packs.has('pass'+idx)){
       if(!fast&&Math.abs(delta)>1)break
       if(active<(fast?2:1))fetchTrack('pass'+idx,'high')
       break
     }
   }
   if(!fast&&packs.get(key)!==false)return
   for(const d of [0,1,2,3,4,5,-1]){
     if(frame===0&&d>1)break
     const i=target+d*dir
     if(active>=3||(!fast&&d!==0))break
     if(i>=0&&i<30&&!packs.has(i))fetchTrack(i,d===0?'auto':'low')
   }
 }
 function decode(n){
   if(n<=0||n>=360||n%72===0||decoding.has(n)||decoding.size>=5)return
   const pack=Math.floor(n/12),hi=packs.get(pack)?.[n%12]
   const key=hi?pack:'pass'+Math.floor(n/72)
   const blob=hi||packs.get(key)?.[n%72]||(n<72&&opening[n]),quality=hi?2:1
   if(!blob||(decoded.get(n)?.quality||0)>=quality)return
   const token=epoch
   decoding.add(n)
   createImageBitmap(blob).then(pic=>{
     if(epoch!==token||Math.abs(n-wanted)>10){pic.close();return}
     decoded.get(n)?.pic.close()
     decoded.set(n,{pic,quality})
     for(const [i,obj] of decoded)if(Math.abs(i-wanted)>7){obj.pic.close();decoded.delete(i)}
   }).catch(()=>{if(epoch===token)packs.set(key,false)})
     .finally(()=>{if(epoch===token){decoding.delete(n);wake()}})
 }
 function blit(image,id,quality){
   if(!image?.width||image.naturalWidth===0||drawn===id&&level>=quality)return
   if(drawn>=0&&(id-drawn)*dir<0)return
   ctxFilm.drawImage(image,0,0,reel.width,reel.height)
   drawn=id;level=quality
 }
 function loop(on){
   if(playing===on||(on&&blocked))return
   playing=on
   if(!on){intro.pause();intro.classList.remove('playing');return}
   if(!intro.getAttribute('src'))intro.src=url('intro.mp4')
   intro.muted=true
   const token=epoch
   intro.play().then(()=>{if(playing&&token===epoch)intro.classList.add('playing')}).catch(e=>{
     if(token!==epoch||e.name==='AbortError')return
     blocked=true;playing=false
   })
 }
 function film(frame,p){
   if(frame!==wanted){
     dir=frame>wanted?1:-1
     clearTimeout(detailTimer)
     if(frame%72&&!fast&&motion())detailTimer=setTimeout(()=>{
       const key=Math.floor(frame/12)
       if(!packs.has(key)&&open()&&motion()&&wanted===frame)fetchTrack(key,'low')
     },520)
   }
   wanted=frame
   const cut=Math.min(4,Math.floor(frame/72)),key=frame%72===0
   const motionOn=motion()&&open()
   if(motionOn)warm(frame)
   const ready=packs.get('pass0')!=null
   loop(p<.16&&enabled()&&open()&&(ready||!motionOn))
   if(p<.005){
     reel.style.opacity=0;drawn=-1;level=0
     if(motionOn&&(ready||opening.length>1)){decode(1);decode(2);decode(3)}
     return
   }
   reel.style.opacity=ease(p,.005,.16)
   const a=poster(cut),b=poster(cut+1)
   if(motionOn){
     for(const d of [0,1,2,3,-1])decode(frame+d*dir)
   }
   if(key){
     blit(frame===360?b:a,frame,3)
     if(motionOn)for(const d of [1,2,3,4])decode(frame+d*dir)
     return
   }
   if(motionOn){
     for(let diff=0;diff<=4;diff++){
       const i=frame-diff*dir,entry=decoded.get(i)
       if(entry&&(drawn<0||(i-drawn)*dir>=0)){
         blit(entry.pic,i,entry.quality);return
       }
     }
     if(cut===0&&opening.length>frame||packs.get('pass'+cut)||packs.get(Math.floor(frame/12))||drawn>=0&&Math.abs(drawn-frame)<12)return
   }
   // With no matching bitmap yet, dissolve the endpoints in scroll order.
   // Never show the next poster early and then seek backwards.
   if(!a.naturalWidth||!b.naturalWidth||drawn===frame)return
   if(drawn>=0&&(frame-drawn)*dir<0)return
   ctxFilm.drawImage(a,0,0,reel.width,reel.height)
   ctxFilm.globalAlpha=frame/72-cut
   ctxFilm.drawImage(b,0,0,reel.width,reel.height)
   ctxFilm.globalAlpha=1
   drawn=frame;level=0
 }
 function setup(){
   epoch++;clearTimeout(detailTimer);blocked=false;active=0;fast=false
   bank?.abort();bank=new AbortController()
   opening=[];packs.clear();decoding.clear()
   for(const obj of decoded.values())obj.pic.close()
   decoded.clear();posters.length=0;drawn=previous=-1
   loop(false);intro.removeAttribute('src');intro.load()
   mode=tall.matches?'m':'w'
   reel.width=tall.matches?720:1280
   reel.height=tall.matches?1280:720
 }
 // Reuse V44's bending paper and the same silver particle renderer as home.
 const aisle=$('#aisle')
 let archive=0, staged=false, primed=false, warmAt=0
 // Use the interval before the first scroll, or the still ink behind the
 // two draft lines. Do not interrupt a moving shot with a hidden draw.
 function primeLayer(layer){
   layer.classList.add('warming')
   requestAnimationFrame(()=>requestAnimationFrame(()=>layer.classList.remove('warming')))
 }
 function stageProofs(p,now){
   if(!motion()||!window.WebGL2RenderingContext||!open())return
   const held=p>1.02&&p<1.94
   const available=held||p===0&&fast&&intro.readyState>=2&&active===0
   if(!available)return
   if(!glitter)prepareSilver()
   if(!archive&&(fast||held))prepareArchive()
   if(!primed&&glitter?.paint){
     primed=true
     primeLayer($('#returning'))
     try{glitter.paint(w,h,.33,0,box,null,now,[0,0,1]);glitter.sleep()}catch{glitter=-1}
     warmAt=now+225
     wake()
   }else if(!staged&&archive?.paint){
     if(now<warmAt){wake();return}
     staged=true
     primeLayer(lead)
     fallFrame(.46);lastFall=-1
     try{archive.paint({k:.002,now,key:w+'x'+h,top:0,left:0,scale:1});archive.clear()}catch{archive=-1}
   }
 }
 async function prepareArchive(){
   archive=-1
   try{
     const lib=await import('../archive.js?v=39.2')
     archive=await lib.mount(aisle)||-1
     wake()
   }catch{archive=-1}
 }
 aisle.addEventListener('webglcontextlost',()=>{archive=-1;wake()})
 const fall=$('#fall'),ctx=fall.getContext('2d'),dust=$('#particles'),metal=$('.metal')
 let state=577,glitter=0,box,point,lastFall=-1
 function rand(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 const leaves=Array.from({length:26},(_,n)=>({
  side:n%2?1:-1, phase:n*.071+rand()*.21,px:rand(),spin:rand()*1.85-.925,
  flex:rand()*1.25-.6,depth:rand()*.48,shade:rand()*14
 }))

 function curl(cx,cy,width,length,roll,yaw,bend,tint){
  const cols=[],N=18,s=Math.sin(roll),c=Math.cos(roll),sy=Math.sin(yaw),co=Math.cos(yaw)
  const depth=Math.max(w,h)*1.63
  let x=0,z=0
  for(let j=0;j<=N;j++){
   const a=(j/N-.5)*bend+yaw
   if(j){x+=Math.cos(a)*width/N;z+=Math.sin(a)*width/N}
   const v=x-width*.5*co, scale=depth/(depth-z+width*sy*.5)
   cols.push([-1,1].map(side=>[cx+(v*c-side*length*.5*s)*scale,cy+(v*s+side*length*.5*c)*scale]))
  }
  const left=cols[0][0],right=cols[N][0]
  const light=ctx.createLinearGradient(left[0],left[1],right[0],right[1])
  for(let i=0;i<=6;i++){
   const a=yaw+(i/6-.5)*bend
   const shade=Math.min(252,224+30*Math.cos(a+.83)-tint)
   light.addColorStop(i/6,'rgb('+shade+','+(shade-6)+','+(shade-18)+')')
  }
  ctx.fillStyle=light;ctx.beginPath()
  for(let i=0;i<=N;i++)ctx.lineTo(...cols[i][0])
  for(let i=N;i>=0;i--)ctx.lineTo(...cols[i][1])
  ctx.closePath()
  ctx.shadowColor='#24170747';ctx.shadowBlur=Math.max(2,Math.min(13,width*.03));ctx.shadowOffsetY=width*.022
  ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='#fff6df91';ctx.lineWidth=.8;ctx.stroke()
 }
 function fallFrame(p){
  ctx.clearRect(0,0,w,h)
  const unit=Math.min(w,h*1.24), mobile=w<h
  for(let n=0;n<leaves.length;n++){
   const b=leaves[n], t=range(p,.03+.006*n,.89+.004*n)
   if(!t)continue
   const u=ease(t,0,1), lift=Math.sin(t*Math.PI),r=(n+1)/leaves.length
   const width=unit*(.08+r*.18+b.depth*.1)
   const length=width*1.4
   const from=w*.55+width*.98, end=w*(.08+b.px*.52)
   const cx=w*.5+b.side*mix(from,end,u)+unit*.09*Math.sin((t+b.phase)*4)*lift
   const cy=h+length*.19-unit*(.15+(1-r)*.32+b.depth*.5)*u-h*.26*lift
   curl(cx,cy,width,length,b.spin*(1.35-u*.8)+b.side*lift*.63,b.side*(1.36-u*1.08)+b.flex*.35,(1-u)*2.3*b.flex+lift*1.6,b.shade)
  }

 }
 async function prepareSilver(){
   glitter=-1
   try{
     const lib=await import('../folio.js?v=42.4')
     glitter=await lib.illuminate(dust,restored=>{dust.classList.remove('loaded');if(restored)glitter=0;wake()})||-1
     wake()
   }catch{glitter=-1}
 }
 function proofs(p,now){
   if(p<2&&(!staged||!primed))stageProofs(p,now)
   if(p>3.85&&p<6.7&&motion()&&!archive&&window.WebGL2RenderingContext)prepareArchive()
   let showing=false
   if(archive?.paint&&p>5.18&&p<6.9&&enabled()&&open()){
     try{
       const k=.409*ease(p,5.12,6.56)
       if(archive.paint({k,now,key:w+'x'+h,point,top:0,left:0,scale:1}))wake()
       showing=true
     }catch{archive.clear();archive=-1}
   }else archive?.clear?.()
   lead.style.setProperty('--archive',showing?ease(p,5.12,5.87)*(1-ease(p,6.13,6.87)):0)
   const peak=showing ? .60:.90
   const shade=peak*ease(p,5.12,5.54)+(.98-peak)*ease(p,6.12,6.70)-.98*ease(p,7.14,7.72)
   lead.style.setProperty('--shade',clamp(shade))
   const paper=enabled()?ease(p,5.06,5.41)*(1-ease(p,5.43,showing?5.84:6.16)):0
   lead.style.setProperty('--paper',paper)
   if(paper&&lastFall!==p){fallFrame(range(p,5.04,5.91));lastFall=p}
   if(p>5.35&&p<7.45&&motion()&&!glitter&&window.WebGL2RenderingContext)prepareSilver()
   if(p>6.14&&p<7.57&&glitter?.paint&&enabled()&&open()){
     // Reuse the original 97% renderer's paper anchors and iris trajectory.
     const k=.04+.96*ease(p,6.14,6.86)
     const drift=ease(p,7.16,7.59)
     const iris=mode==='m'?[w*.73,h*.731,w*.115]:[w*.691,h*.584,h*.154]
     metal.style.setProperty('--etched',Math.min(1,.98-.5*ease(k,.68,.99)+.30*drift))
     const on=glitter.paint(w,h,k,drift*.595,box,point,now,iris,archive?.anchors)
     dust.classList.toggle('loaded',!!on)
   }else{
     glitter?.sleep?.()
     dust.style.opacity=''
     dust.classList.remove('loaded')
   }
 }
 // Repeated shot numbers give copy and the two home sequences time to play
 // without advancing the ink until the final camera pullback.
 function expose(p){
   const index=Math.min(7,Math.floor(p)),t=p-index
   const k=ease(t,index===7 ? .06:.09,.91)
   const time=mix(shots[index],shots[index+1],k)
   const tallView=mode==='m'
   const frame=Math.round(time*72)
   const pose=Math.round(time)
   const proof=p>5.39&&p<7.53
   const light=proof||(time>(tallView ? .54:.37)&&time<(tallView ? 1.60:1.68)&&(tallView||w/h>1.9||time<.77||time>1.34))
   document.body.classList.toggle('in-wash',Math.abs(time-pose)>.18)
   const dark=!proof&&(pose===3||pose===5||(!tallView&&time>1.69&&pose===2)||tallView&&pose===0)
   document.body.classList.toggle('light-left',light)
   document.body.classList.toggle('dark-right',dark)
   stage.classList.toggle('pale-arrow',proof||pose===1||pose===3||pose===4||tallView&&pose===2)
   const pos=tallView?[48,52,49,51,51,48]:[48,52,50,50,48,50]
   const vertical=tallView?[50,52,40,47,53,60]:[62,50,54,14,52,76]
   const a=Math.floor(time),b=Math.ceil(time),u=time-a
   lead.style.setProperty('--frame-x',mix(pos[a],pos[b],u)+'%')
   lead.style.setProperty('--frame-y',mix(vertical[a],vertical[b],u)+'%')
   // Time-based dissolves finish even with the wheel or finger at rest.
   // Let each cut choose its own handoff. Keep native scroll fully reversible.
   const cuts=[tallView ? .525:.44,1.48,2.59,3.47,4.49,5.445,6.475,7.565]
   const page=cuts.filter(edge=>p>=edge).length
   if(page!==previous){
     const instant=previous<0||quiet()||Math.abs(previous-page)>1
     stage.classList.toggle('instant',instant)
     for(const [i,scene] of scenes.entries()){
       const show=page===i
       scene.classList.toggle('present',show)
       scene.style.opacity=show?'1':'0'
       if(i===8)scene.inert=!show
     }
     if(next===document.activeElement&&page===8)$('#invitation .act').focus({preventScroll:true})
     clearTimeout(arrowTimer)
     if(page!==8)next.hidden=false
     else if(instant)next.hidden=true
     else arrowTimer=setTimeout(()=>{next.hidden=true},275)
     previous=page
   }
   const crossing=1-ease(Math.abs(t-.5),.09,.30)
   const density=[.84,1,1,1,.20,.74,.72,1,1][page]
   const veil=index===1||index===6 ? 0:crossing*density
   scenes[page].style.setProperty('--veil',veil.toFixed(2))
   film(frame,p)
 }
 function paint(now){
   raf=0
   if(!open()){loop(false);glitter?.sleep?.();archive?.clear?.();return}
   const aim=position=clamp(scrollY/(8*unit))*8
   const dt=Math.max(1,Math.min(28,now-last))
   last=now
   if(quiet()||Math.abs(aim-progress)>1.65||Math.abs(aim-progress)<.002)progress=aim
   else progress=mix(progress,aim,1-Math.exp(-dt/(mode==='m'?60:94)))
   if(progress!==aim)wake()
   const p=quiet()?Math.round(progress):progress
   expose(p)
   lens(p,now,w,h,authorInk,point||{x:.5,y:.5,t:-5000},!enabled(),drawn,level)
   proofs(p,now)
 }
 function measure(){
   const turned=!!mode&&mode!==(tall.matches?'m':'w')
   if(!mode||turned)setup()
   const rect=stage.getBoundingClientRect()
   w=rect.width;h=rect.height
   unit=(wrap.offsetHeight-stage.offsetHeight)/8
   if(turned)scrollTo({top:position*unit,behavior:"instant"})
   const pixel=Math.min(devicePixelRatio,1.5,Math.sqrt(1450000/(w*h)))
   fall.width=Math.round(w*pixel);fall.height=Math.round(h*pixel)
   ctx.setTransform(fall.width/w,0,0,fall.height/h,0,0)
   lastFall=-1
   const m=metal.getBoundingClientRect()
   box=[(m.left-rect.left)/w,(m.top-rect.top)/h,m.width/w,m.height/h]
   progress=clamp(scrollY/(8*unit))*8
   wake()
 }
 function advance(){
   const target=Math.min(8,(quiet()?Math.round(scrollY/unit):previous)+1)
   scrollTo({top:unit*target,behavior:quiet()?'instant':'smooth'})
 }
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',wake)
 intro.addEventListener('loadeddata',wake)
 intro.addEventListener('error',()=>{if(intro.getAttribute('src')){blocked=true;wake()}})
 next.addEventListener('click',advance)
 document.addEventListener('keydown',e=>{
   if(!open()||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return
   if(e.key==='PageDown'||e.key==='PageUp'){
     e.preventDefault()
     const target=Math.round(scrollY/unit)+(e.key==='PageDown'?1:-1)
     scrollTo({top:target*unit,behavior:quiet()?'instant':'smooth'})
   }
 })
 function brush(e){
   if(progress<4.49||progress>7.5||!open())return
   point={x:e.clientX/w,y:e.clientY/h,t:performance.now()};wake()
 }
 addEventListener('pointermove',brush,{passive:true})
 addEventListener('scroll',wake,{passive:true})
 addEventListener('pageshow',measure)
 addEventListener('pagehide',()=>{loop(false);glitter?.sleep?.()})
 document.addEventListener('visibilitychange',wake)
 const stateObserver=new MutationObserver(()=>{previous=-1;wake()})
 stateObserver.observe(root,{attributes:true,attributeFilter:['class']})
 stateObserver.observe($('#navigation'),{attributes:true,attributeFilter:['open']})
 addEventListener('resize',measure,{passive:true})
 wrap.classList.add('live')
 measure()
 cancelAnimationFrame(raf)
 paint(performance.now())
 document.fonts.ready.then(measure)
})()
