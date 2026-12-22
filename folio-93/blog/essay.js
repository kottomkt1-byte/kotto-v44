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
 const url=s=>'blog/ink/'+mode+'-'+s
 const posters=[],packs=new Map(),decoded=new Map(),decoding=new Set()
 let queue=[],active=0,bank,previous=-1,playing=false,blocked=false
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
 // Keep only a few adjacent full-resolution frames in GPU memory. The other
 // frames stay compressed in the HTTP cache and a map of the current reel.
 function readPack(i,data){
   const header=new DataView(data), part=[]
   let p=0
   while(p<data.byteLength&&part.length<12){
     if(header.getUint32(p)!==0x52494646)throw Error('Invalid WebP frame')
     const size=8+header.getUint32(p+4,true)
     part.push(new Blob([new Uint8Array(data,p,size)],{type:'image/webp'}))
     p+=size
   }
   if(part.length!==12||p!==data.byteLength)throw Error('Incomplete reel')
   packs.set(i,part)
 }
 function pump(){
   while(open()&&motion()&&active<3&&queue.length){
     const i=queue.shift(), token=epoch
     if(packs.has(i))continue
     active++
     packs.set(i,null)
     fetch(url(i+'.bin'),{signal:bank.signal,priority:i===Math.floor(wanted/12)?'high':'low'})
       .then(r=>{if(!r.ok)throw Error('Reel unavailable');return r.arrayBuffer()})
       .then(buf=>{if(epoch===token)readPack(i,buf)})
       .catch(()=>{if(token===epoch)packs.set(i,false)})
       .finally(()=>{active--;pump();wake()})
   }
 }
 function warm(frame){
   if(!motion())return
   const k=Math.min(29,Math.floor(frame/12))
   if(k===previous)return
   previous=k
   queue=[]
   for(const d of [0,1,-1,2,3,4,5,6,7,8,-2]){
     const i=k+d*dir
     if(i>=0&&i<30&&!packs.has(i))queue.push(i)
   }
   pump()
 }
 function decode(n){
   const blob=packs.get(Math.floor(n/12))?.[n%12]
   if(!blob||decoded.has(n)||decoding.has(n)||decoding.size>=3)return
   const token=epoch
   decoding.add(n)
   createImageBitmap(blob).then(pic=>{
     if(epoch!==token||Math.abs(n-wanted)>10){pic.close();return}
     decoded.set(n,pic)
     for(const [i,bitmap] of decoded){
       if(Math.abs(i-wanted)>5){bitmap.close();decoded.delete(i)}
     }
   }).catch(()=>{if(epoch===token)packs.set(Math.floor(n/12),false)})
     .finally(()=>{if(epoch===token){decoding.delete(n);wake()}})
 }
 function blit(image,id){
   if(drawn===id||!image?.width||image.naturalWidth===0)return
   ctxFilm.drawImage(image,0,0,reel.width,reel.height)
   drawn=id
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
   if(frame!==wanted)dir=frame>wanted?1:-1
   wanted=frame
   const still=Math.round(frame/72),key=frame%72===0
   const photo=poster(still)
   if(p<.005){
     reel.style.opacity=0
     drawn=-1
   }else{
     reel.style.opacity=ease(p,.005,.138)
   }
   loop(p<.14&&enabled()&&open())
   if(!quiet()&&p<.24)poster(1)
   if(!quiet()&&still<5&&p>.1)poster(still+1)
   if(!quiet()&&still>0)poster(still-1)
   if(motion()&&open()){
     if(p>0||intro.readyState>=2||blocked)warm(frame)
     if(!key){decode(frame);decode(frame+dir);decode(frame+2*dir)}
   }
   if(p<.005)return
   if(!key&&motion()){
     for(let diff=0;diff<=5;diff++){
       const i=frame-diff*dir
       if(decoded.has(i)){blit(decoded.get(i),i);return}
     }
     if(drawn>=0&&Math.abs(drawn-frame)<12)return
   }
   if(photo.naturalWidth)blit(photo,400+still)
 }
 function setup(){
   epoch++;blocked=false
   bank?.abort();bank=new AbortController()
   packs.clear();queue=[];decoding.clear()
   for(const bitmap of decoded.values())bitmap.close()
   decoded.clear();posters.length=0;previous=drawn=-1
   loop(false);intro.removeAttribute('src');intro.load()
   mode=tall.matches?'m':'w'
   reel.width=tall.matches?810:1440
   reel.height=tall.matches?1440:810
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
       const k=.409*ease(p,5.32,6.52)
       if(archive.paint({k,now,key:w+'x'+h,point,top:0,left:0,scale:1}))wake()
       showing=true
     }catch{archive.clear();archive=-1}
   }else archive?.clear?.()
   lead.style.setProperty('--archive',showing?ease(p,5.2,5.61)*(1-ease(p,6.25,6.83)):0)
   const peak=showing ? .57:.89
   const shade=peak*ease(p,5.2,5.72)+(.99-peak)*ease(p,6.16,6.68)-.99*ease(p,7.12,7.63)
   lead.style.setProperty('--shade',clamp(shade))
   const paper=enabled()&&!showing?ease(p,5.14,5.45)*(1-ease(p,5.49,5.71)):0
   lead.style.setProperty('--paper',paper)
   if(paper&&lastFall!==p){fallFrame(range(p,5.1,5.96));lastFall=p}
   if(p>5.35&&p<7.45&&motion()&&!glitter&&window.WebGL2RenderingContext)prepareSilver()
   if(p>6.4&&p<7.56&&glitter?.paint&&enabled()&&open()){
     const k=.25+.75*ease(p,6.38,6.92)
     metal.style.setProperty('--etched',.48*ease(k,.78,.99))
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
   const k=ease(t,index===7 ? .16:.135,.85)
   const time=mix(shots[index],shots[index+1],k)
   const tallView=mode==='m'
   const frame=Math.round(time*72)
   const pose=Math.round(time)
   const proof=p>5.4&&p<7.44
   const light=proof||(time>.36&&time<1.58&&(tallView||w/h>1.9||time<.77))
   document.body.classList.toggle('in-wash',Math.abs(time-pose)>.18)
   const dark=!proof&&(pose===3||pose===5||(!tallView&&pose===2)||tallView&&pose===0)
   document.body.classList.toggle('light-left',light)
   document.body.classList.toggle('dark-right',dark)
   stage.classList.toggle('pale-arrow',proof||pose===1||pose===3||pose===4||tallView&&pose===2)
   const pos=tallView?[48,52,49,51,51,48]:[48,52,50,50,48,50]
   const vertical=tallView?[50,52,40,47,53,60]:[62,50,54,14,52,76]
   const a=Math.floor(time),b=Math.ceil(time),u=time-a
   lead.style.setProperty('--frame-x',mix(pos[a],pos[b],u)+'%')
   lead.style.setProperty('--frame-y',mix(vertical[a],vertical[b],u)+'%')
   for(let i=0;i<scenes.length;i++){
     const scene=scenes[i],d=p-i
     const incoming=i===2||i===6||i===7
     const outgoing=i===1||i===5||i===6
     const enter=ease(d,incoming?-.58:-.41,-.17)
     const leave=ease(d,.18,outgoing ? .49:.40)
     const alpha=enter*(1-leave)
     scene.style.opacity=alpha.toFixed(3)
     scene.classList.toggle('present',alpha>.5)
     if(alpha>0){
       scene.style.transform='translate3d(0,'+((1-enter)*19-leave*15).toFixed(2)+'px,0)'
     }
     if(i===8)scene.inert=alpha<.5
   }
   $('#optician .voice').style.opacity=ease(p,3.75,3.965)
   $('#author p').style.opacity=ease(p,4.75,4.965)
   next.hidden=p>7.55
   next.style.opacity=1-.62*Math.sin(t*Math.PI)**4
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
   const target=Math.min(8,(quiet()?Math.round(scrollY/unit):Math.floor(scrollY/unit+.21))+1)
   scrollTo({top:unit*target,behavior:quiet()?'instant':'smooth'})
 }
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
