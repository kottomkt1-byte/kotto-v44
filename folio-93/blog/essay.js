/* Keep native document scrolling, keyboard navigation and history restoration.
   The two gallery renderers are shared, never recompiled into the home bundle. */
;(()=>{
 const $=q=>document.querySelector(q), root=document.documentElement
 const wrap=$('#column'), theatre=$('.theatre'), sheet=$('.paperbound'), fall=$('#fall'), aisle=$('#aisle')
 const metal=$('.metal'), dust=$('#particles'), silver=$('.silver-stage'), author=$('#author'), written=$('#written'), one=$('#one')
 const range=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)))
 const mix=(a,b,t)=>a+(b-a)*t, ease=(x,a,b)=>{const v=range(x,a,b);return v*v*(3-2*v)}
 const active=()=>!document.hidden&&!document.querySelector('dialog[open]')&&!root.classList.contains('paused')
 const ok=!!window.WebGL2RenderingContext&&!navigator.connection?.saveData&&location.protocol!=='file:'
 const ctx=fall.getContext('2d',{alpha:true})
 let state=577,w=0,h=0,key='',page=0,glitter=0,point,request=0,box,canvasBox,queued=false,rects
 function rand(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 const leaves=Array.from({length:26},(_,n)=>({
  side:n%2?1:-1, phase:n*.071+rand()*.21,px:rand(),spin:rand()*1.85-.925,
  flex:rand()*1.25-.6,depth:rand()*.48,shade:rand()*14
 }))
 function paperTexture(){
  const tile=document.createElement('canvas');tile.width=tile.height=180
  const c=tile.getContext('2d'),ink=c.createImageData(180,180)
  for(let j=0;j<ink.data.length;j+=4){
   ink.data[j]=ink.data[j+1]=ink.data[j+2]=50+rand()*198;ink.data[j+3]=80
  }
  c.putImageData(ink,0,0)
  wrap.style.setProperty('--stock','url('+tile.toDataURL()+')')
 }
 function size(){
  w=theatre.clientWidth;h=Math.min(theatre.clientHeight,Math.max(innerHeight,document.documentElement.clientHeight,fall.clientHeight));key=w+'x'+h
  const pixel=Math.min(devicePixelRatio||1,1.65,Math.sqrt(1450000/(w*h)))
  fall.width=w*pixel;fall.height=h*pixel
  ctx.setTransform(fall.width/w,0,0,fall.height/h,0,0)
  const place=el=>{const b=el.getBoundingClientRect();return {y:b.top+scrollY,h:b.height}}
  rects=[sheet,author,written,silver,one,focus,opening,prose,invitation].map(place)
  const pathBox=proof.ownerSVGElement.getBoundingClientRect()
  const local=thought.getBoundingClientRect()
  mark={x:pathBox.left-local.left,y:pathBox.top-local.top,sx:pathBox.width/500,sy:pathBox.height/188}
  // The static composition must use the same resting point as the moving nib.
  pencil.style.setProperty('--rest-x',(mark.x+374*mark.sx)+'px')
  pencil.style.setProperty('--rest-y',(mark.y-20*mark.sy)+'px')
  canvasBox=silver.getBoundingClientRect()
  const m=metal.getBoundingClientRect()
  box=[(m.left-canvasBox.left)/canvasBox.width,(m.top-canvasBox.top)/canvasBox.height,m.width/canvasBox.width,m.height/canvasBox.height]
  schedule()
 }
 // A developable surface, bent along the fibres. Project both edges from the
 // same arc length; changing the bend never stretches the paper stock.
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
   const width=unit*(.12+r*.32+b.depth*.15)
   const length=width*1.4
   const from=w*.55+width*.98, end=w*(.08+b.px*.52)
   const cx=w*.5+b.side*mix(from,end,u)+unit*.09*Math.sin((t+b.phase)*4)*lift
   const cy=h+length*.19-unit*(.15+(1-r)*.32+b.depth*.5)*u-h*.065*lift
   curl(cx,cy,width,length,b.spin*(1.35-u*.8)+b.side*lift*.63,b.side*(1.36-u*1.08)+b.flex*.35,(1-u)*2.3*b.flex+lift*1.6,b.shade)
  }
  // The last sheet settles flat at the seam with the readable, live HTML page.
  const r=ease(p,.59,.98)
  if(r>0)curl(w*.5,h+h*.49-h*(mobile?.52:.55)*r,w*1.35,h*.98,-.15*(1-r),.16*(1-r),-.83*(1-r),0)
 }
 async function prepareAisle(){
  page=-1
  try{
   const lib=await import('../archive.js?v=39.2')
   page=await lib.mount(aisle)
   schedule()
  }catch{page=-1}
 }
 async function prepareSilver(){
  glitter=-1
  try{
   const lib=await import('../folio.js?v=42.4')
   glitter=await lib.illuminate(dust,restored=>{dust.classList.remove('loaded');if(restored)glitter=0;schedule()})||-1
   schedule()
  }catch{glitter=-1}
 }
 function schedule(){
  if(!request)request=requestAnimationFrame(paint)
 }
 const set=(n,k,v)=>{const f=v.toFixed(4);if(n.style.getPropertyValue(k)!==f)n.style.setProperty(k,f)}
 const opening=$('.opening'),prose=$('.corrections'),focus=$('.focus'),optician=$('#optician'),invitation=$('#invitation'),thought=$('#thought')
 const proof=$('#thought path'),pencil=$('.pencil'),length=proof.getTotalLength()
 let lastFall=-1,mark,started=null,gesture=0
 // Use the same arc length for the visible graphite and the sharpened tip.
 // Finish the stroke if scrolling stops. A quick jump never blocks reading.
 function proofread(u,now){
  if(u<.03){started=null;gesture=0}
  if(u<-.1||u>2.4)return
  if(u>.42&&started===null)started=now
  if(started!==null){
   gesture=Math.max(gesture,range(now,started,started+1060),ease(u,.53,.94))
   if(gesture<1)schedule()
  }
  const ink=ease(gesture,.08,.87)
  const reach=ease(gesture,0,.08),lift=ease(gesture,.87,1)
  const pos=proof.getPointAtLength(ink*length)
  const x=mark.x+mark.sx*(pos.x+97*lift)+(1-reach)*.32*w
  const y=mark.y+mark.sy*(pos.y-32*lift)-(1-reach)*.045*h
  const angle=(w<h?-53:-32)+Math.sin(ink*Math.PI)*8
  set(thought,'--stroke',1-ink)
  pencil.style.setProperty('--px',x.toFixed(2)+'px')
  pencil.style.setProperty('--py',y.toFixed(2)+'px')
  pencil.style.setProperty('--incline',angle.toFixed(2)+'deg')
 }
 function paint(now){
  request=0
  const [paper,a,t,s,desk,lens,first,edits,note]=rects
  const y=scrollY, u=(y+h-paper.y)/h, v=(y+h-a.y)/h
  const stop=!active()
  if(stop){
   page?.clear?.();glitter?.sleep?.()
   if(root.classList.contains('paused')){
    set(opening,'opacity',1);set(prose,'opacity',1)
    set(one,'--bulb',1);set(one,'--near',1)
   }
   return
  }
  const intro=range(y,0,paper.y), title=ease(y,first.y,first.y+.63*first.h)
  const end=(y+h-s.y)/h, visible=y<a.y+a.h+t.h&&!(u>=1&&v<0)
  const retreat=ease(y,a.y-.2*h,t.y-.19*h)
  const k=(v<0?.35*intro:.64+.17*ease(y,a.y-.7*h,a.y+.12*h)-.66*ease(y,a.y+.12*h,t.y-.04*h))
  const covering=ease(y,0,h*.79)
  set(opening,'opacity',1-title)
  set(prose,'opacity',1-ease(y,edits.y,edits.y+edits.h*.8))
  set(theatre,'--dusk',v<0?.68*covering:.32*retreat)
  set(theatre,'--side',v<0?0:1-retreat)
  // Track the type block rather than the horizon during both camera moves.
  set(author,'--shade',1-ease(y,a.y-h*.48,a.y)+.2*ease(y,a.y,a.y+h*.3))
  set(written,'--shade',1-ease(y,t.y-h*.39,t.y))
  proofread(u,now)
  // The proofreader's mark, the rim and the light move on the same paper.
  const distance=(lens.y+.5*lens.h-y)/h
  const offset=point?(point.x-.5)*.9:0
  set(optician,'--approach',ease(distance,.52,1.26))
  set(optician,'--line',1-ease(distance,.77,.36))
  set(optician,'--refl',Math.max(-1.25,Math.min(1.25,(distance-.4)*2.5+offset)))
  set(invitation,'--arrive',1-ease(y+h-note.y,.05*h,.91*h))
  if(u>-.52&&u<1){
   const progress=range(u,-.49,1)
   if(lastFall!==progress){fallFrame(progress);lastFall=progress}
  }
  if(visible&&ok&&page===0)prepareAisle()
  if(page?.paint&&visible){
   const view=theatre.getBoundingClientRect()
   try{
    const more=page.paint({k,now,key,top:view.top,left:0,scale:1,point})
    aisle.classList.add('loaded')
    if(more)schedule()
   }catch{aisle.classList.remove('loaded');page=-1}
  }else page?.clear?.()
  if(end>-.7&&end<2.8&&ok&&!glitter)prepareSilver()
  if(end>0&&y<s.y+s.h&&glitter?.paint){
   const pos=point?{...point,y:(point.y*h-s.y+y)/s.h}:null
   const progress=mix(.25,1,ease(end,.06,.78))
   set(metal,'--etched',.48*ease(progress,.78,.99))
   const on=glitter.paint(canvasBox.width,canvasBox.height,progress,0,box,pos,now,[0,0,1],page?.anchors)
   dust.classList.toggle('loaded',on)
  }else glitter?.sleep?.()
  const near=(y+h-desk.y)/h
  set(one,'--bulb',.5+.5*ease(near,.08,.93))
  set(one,'--near',.78+.22*ease(near,.08,1.45))
 }
 function brush(x,y){
  if(!active())return
  point={x:x/w,y:y/h,t:performance.now()};schedule()
 }
 addEventListener('pointermove',e=>brush(e.clientX,e.clientY),{passive:true})
 addEventListener('touchmove',e=>{if(e.touches.length===1)brush(e.touches[0].clientX,e.touches[0].clientY)},{passive:true})
 addEventListener('scroll',schedule,{passive:true})
 document.addEventListener('visibilitychange',schedule)
 addEventListener('pageshow',size)
 addEventListener('pagehide',()=>{glitter?.sleep?.();page?.clear?.()})
 aisle.addEventListener('webglcontextlost',()=>{aisle.classList.remove('loaded');page=-1})
 const observer=new MutationObserver(schedule)
 observer.observe(root,{attributes:true,attributeFilter:['class']})
 observer.observe($('#navigation'),{attributes:true,attributeFilter:['open']})
 function relayout(){
  if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;lastFall=-1;size()})}
 }
 if(window.ResizeObserver){const ro=new ResizeObserver(relayout);for(const el of [wrap,theatre,focus,silver,one])ro.observe(el)}
 addEventListener('resize',relayout,{passive:true})
 document.fonts.ready.then(relayout)
 size()
 if('requestIdleCallback' in window)requestIdleCallback(paperTexture);else setTimeout(paperTexture,180)
})()
