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
 function fetchTrack(key,priority){
   const token=epoch,start=performance.now(),base=typeof key==='string'
   active++
   packs.set(key,null)
   fetch(url(key+'.bin'),{signal:bank.signal,priority})
    .then(r=>{if(!r.ok)throw Error('Track unavailable');return r.arrayBuffer()})
    .then(data=>{
      if(token!==epoch)return
      packs.set(key,readPack(data,base?72:12))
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
   const target=Math.min(29,Math.floor(frame/12))
   for(const delta of [1,2,-1,3,-2,4,-3,-4]){
     const idx=cut+delta*dir
     if(idx>=0&&idx<5&&!packs.has('pass'+idx)){
       if(active<(fast?2:1))fetchTrack('pass'+idx,'high')
       break
     }
   }
   if(!fast&&packs.get(key)!==false)return
   for(const d of [0,1,2,3,4,5,-1,6,7]){
     const i=target+d*dir
     if(active>=3||(!fast&&d!==0))break
     if(i>=0&&i<30&&!packs.has(i))fetchTrack(i,d===0?'auto':'low')
   }
 }
 function decode(n){
   if(n<=0||n>=360||n%72===0||decoding.has(n)||decoding.size>=5)return
   const pack=Math.floor(n/12),hi=packs.get(pack)?.[n%12]
   const key=hi?pack:'pass'+Math.floor(n/72)
   const blob=hi||packs.get(key)?.[n%72],quality=hi?2:1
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
   if(p<.005){reel.style.opacity=0;drawn=-1;level=0;return}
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
     if(packs.get('pass'+cut)||packs.get(Math.floor(frame/12))||drawn>=0&&Math.abs(drawn-frame)<12)return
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
   packs.clear();decoding.clear()
   for(const obj of decoded.values())obj.pic.close()
   decoded.clear();posters.length=0;drawn=previous=-1
   loop(false);intro.removeAttribute('src');intro.load()
   mode=tall.matches?'m':'w'
   reel.width=tall.matches?720:1280
   reel.height=tall.matches?1280:720
 }
 // Reuse V44's bending paper and the same silver particle renderer as home.
 const aisle=$('#aisle')
 let archive=0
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
   if(p>6.28&&p<7.56&&glitter?.paint&&enabled()&&open()){
     const k=.48+.52*ease(p,6.29,6.82)
     metal.style.setProperty('--etched',.84-.36*ease(k,.7,.99))
     const on=glitter.paint(w,h,k,0,box,point,now,[0,0,1],archive?.anchors)
     dust.classList.toggle('loaded',!!on)
   }else{
     glitter?.sleep?.()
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
   const dt=Math.max(1,Math.min(70,now-last))
   last=now
   if(quiet()||Math.abs(aim-progress)>1.65||Math.abs(aim-progress)<.002)progress=aim
   else progress=mix(progress,aim,1-Math.exp(-dt/(mode==='m'?60:94)))
   if(progress!==aim)wake()
   const p=quiet()?Math.round(progress):progress
   expose(p)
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
   if(progress<5.12||progress>7.5||!open())return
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
