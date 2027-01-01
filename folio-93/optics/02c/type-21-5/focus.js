(()=>{
'use strict'
const root=document.documentElement,body=document.body
if(!window.gsap||!window.ScrollTrigger||!root.classList.contains('visit-ready'))return
gsap.registerPlugin(ScrollTrigger)
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const section=$('#search'),stage=$('.b-stage'),entry=$('.b-entry'),frame=$('.b-frame'),quote=entry.querySelector('blockquote')
const paper=$('#writing'),reader=$('.w-reader'),mark=$('#wh .marked path'),visit=$('.visit-stage')
const cover=$('#writing .w-jacket img'),theme=$('meta[name=theme-color]')
const head=$('#sh'),terms=all('#search .phrase'),controls=$('#search .b-controls'),labels=all('#search .search-nav button')
const summary=$('#search .b-all'),line=$('#search .indexline'),arrows=$('#search .b-arrows')
const canvas=$('#search .b-ray'),ctx=canvas.getContext('2d'),light=$('#search .b-light')
if(!ctx)return
const dir=new URL('.',document.currentScript.src)
const mobile=matchMedia('(max-width:760px),(max-aspect-ratio:11/10)')
const source=[[[1,0.640725,0.934604,0.755086,0.869209,0.869448,0.75525,0.934727,0.641292,1,0.500066,1,0.360179,1,0.245597,0.934727,0.131021,0.869448,0.065514,0.755086,0,0.640725,0,0.5,0,0.359043,0.065514,0.244681,0.131021,0.130319,0.245597,0.06516,0.360179,0,0.500066,0,0.641292,0,0.75525,0.06516,0.869209,0.130319,0.934604,0.244681,1,0.359043,1,0.5],[0.245898,0.576456,0.278645,0.636981,0.311393,0.697507,0.369097,0.731463,0.426795,0.765426,0.5,0.765426,0.573205,0.765426,0.63091,0.731463,0.688607,0.697507,0.721355,0.636981,0.754102,0.576456,0.754102,0.5,0.754102,0.422899,0.721355,0.36258,0.688607,0.302261,0.63091,0.268418,0.573205,0.234574,0.5,0.234574,0.426795,0.234574,0.369097,0.268418,0.311393,0.302261,0.278645,0.36258,0.245898,0.422899,0.245898,0.5]],[[1,0.645713,0.935581,0.759796,0.871163,0.873889,0.757046,0.93695,0.642918,1,0.499577,1,0.356659,1,0.242531,0.93695,0.128414,0.873889,0.064213,0.759796,0,0.645713,0,0.501833,0,0.356508,0.064213,0.242414,0.128414,0.128332,0.242531,0.064171,0.356659,0,0.499577,0,0.642918,0,0.757046,0.064171,0.871163,0.128332,0.935581,0.242414,1,0.356508,1,0.501833],[0.344694,0.568303,0.364213,0.61426,0.383732,0.660207,0.418298,0.681675,0.452864,0.703132,0.499577,0.703132,0.54629,0.703132,0.581061,0.681675,0.615845,0.660207,0.635581,0.61426,0.655306,0.568303,0.655306,0.501833,0.655306,0.43353,0.635581,0.387583,0.615845,0.341626,0.581061,0.319436,0.54629,0.297257,0.499577,0.297257,0.452864,0.297257,0.418298,0.319436,0.383732,0.341626,0.364213,0.387583,0.344694,0.43353,0.344694,0.501833]],[[1,0.643004,0.935218,0.757485,0.870446,0.871977,0.755918,0.935988,0.6414,1,0.499327,1,0.357254,1,0.24345,0.935811,0.129647,0.871633,0.064823,0.757318,0,0.643004,0,0.499106,0,0.355196,0.064823,0.241782,0.129647,0.128367,0.244299,0.064178,0.358962,0,0.499327,0,0.6414,0,0.755877,0.064178,0.870353,0.128367,0.935177,0.241782,1,0.355196,1,0.499106],[0.319354,0.567794,0.342291,0.614875,0.365227,0.661945,0.406058,0.686163,0.446878,0.710382,0.499327,0.710382,0.553485,0.710382,0.593269,0.686163,0.633064,0.661945,0.656001,0.614875,0.678938,0.567794,0.678938,0.499083,0.678938,0.430373,0.656001,0.384214,0.633064,0.338055,0.593269,0.314759,0.553485,0.291451,0.499327,0.291451,0.446878,0.291451,0.406058,0.314759,0.365227,0.338055,0.342291,0.384214,0.319354,0.430373,0.319354,0.499083]],[[1,0.655939,0.93866,0.767265,0.877321,0.878591,0.764325,0.939296,0.651329,1,0.500473,1,0.349873,1,0.236877,0.939296,0.123881,0.878591,0.061937,0.767265,0,0.655939,0,0.50366,0,0.348619,0.061937,0.235014,0.123881,0.121409,0.236877,0.060704,0.349873,0,0.500473,0,0.651329,0,0.764325,0.060704,0.877321,0.121409,0.93866,0.235014,1,0.348619,1,0.50366],[0.245286,0.560152,0.274168,0.595207,0.303058,0.630249,0.359083,0.646547,0.415107,0.662845,0.500473,0.662845,0.586094,0.662845,0.642119,0.646547,0.698143,0.630249,0.727026,0.595207,0.755916,0.560152,0.755916,0.50366,0.755916,0.44489,0.727157,0.409599,0.698398,0.374309,0.642847,0.35826,0.587295,0.342196,0.500473,0.342196,0.413651,0.342196,0.358231,0.35826,0.302803,0.374309,0.274044,0.409599,0.245286,0.44489,0.245286,0.50366]]]
// Optical pair spacing in thousandths of the current em. The text stays selectable.
function opticalPairs(root){
 const heading={'홈페':58,'제작':24}
 const first={'하는':76,'순간':54,'부터':17,'견하':-6}
 const last={'문을':59,'결정':8,'정하':8,'하는':78,'순간':68,'간까':29,'생각':31,'각합':64,'합니':30}
 const lead={'버·':-12,'·구':50,'구글':53,'이버':-12,'진이':-7,'문에':50,'체적':14,'생성':12,'AI':24,'I가':31,'참고':-18,'하고':-18}
 const second={'홈페':68,'명확':14,'확하':78,'하게':-9}
 const tail={'있는':14,'구조':52,'콘텐':41,'텐츠':53}
 const right={'보와':45,'근거':-30,'구성':51}
 const table={'홈페':46,'문에':27,'구글':27,'·구':23,'확하':43,'구조':31,'콘텐':20,'텐츠':34,'보와':31,'구성':30}
 const cover={'홈페':54,'들어':35,'합니':36,'직접':10,'획합':8}
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 const original=[]
 while(walker.nextNode())original.push(walker.currentNode)
 for(const node of original){
  const e=node.parentElement
  const pairs=e.closest('blockquote')?(e.matches('blockquote > span:nth-child(n+3)')?last:first)
   :e.closest('#sh')?heading:e.closest('.lead b')?second:e.closest('.lead')?lead:e.closest('.tail')?tail
   :e.closest('.result')?right:e.closest('.row dd')&&!e.closest('b,.bigword')?table:e.closest('#wh')?cover:null
  if(!pairs)continue
  const runs=[],str=node.data
  let start=0
  for(let i=1;i<str.length;i++){
   const add=pairs[str.slice(i-1,i+1)]
   if(!add)continue
   const c=document.createElement('span')
   c.className='pair'
   c.style.marginLeft=(add/1000)+'em'
   c.textContent=str[i]
   runs.push(str.slice(start,i),c)
   start=i+1
  }
  if(runs.length)node.replaceWith(...runs,str.slice(start))
 }
}

for(const e of [stage,$('#marketing .promise208'),$('#wh')])opticalPairs(e)
const clamp=gsap.utils.clamp(0,1),mix=(a,b,t)=>a+t*(b-a),step=(a,b,p)=>clamp((p-a)/(b-a))
const ease=gsap.parseEase('power2.inOut')
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const move=(el,x=0,y=0,s=1,h=s)=>el.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+s+','+h+')'
const show=(el,yes)=>{el.style.visibility=yes?'visible':'hidden'}
const gates=(el,yes)=>{if(el.inert===yes)el.inert=!yes}
const alpha=(el,p)=>{el.style.opacity=p;show(el,p>.0001)}
const lists=all('#search .collect')
let trigger,live=false,w=0,h=0,phone=false,view,slots,target,targets,axis,rows,inkStart
let loaded=false,refit=0,last=-2,focused=-1,remember=-1,returnFocus=false,previous=-1,pathKey='',activeAtlas=null
const images=new Map()
const get=name=>images.get(name)?.ready?images.get(name):null
const asset=name=>{
 if(images.has(name))return
 const img=new Image()
 images.set(name,img)
 img.decoding='async'
 img.onload=async()=>{
  try{await img.decode()}catch{}
  img.ready=true
  if(!live)return
  if(name==='frame')frame.style.backgroundImage='url("'+img.src+'")'
  if(last>=0&&last<1){pathKey='';paint(last,true)}
 }
 img.src=new URL(name+'.webp',dir).href
}
function prepare(){
 if(!live)return
 asset('material-'+view)
 if(loaded)return
 loaded=true
 for(const n of ['frame','material-0','material-1','material-2','pass0','pass1','pass2'])asset(n)
 for(const el of all('#search image[data-href]'))el.setAttribute('href',new URL(el.dataset.href,dir).href)
 cover.loading='eager'
}
const observer=new IntersectionObserver(events=>{if(events.some(e=>e.isIntersecting))prepare()},{rootMargin:'3200px 0px'})
const seq={o:0,opening:0,first:0,second:0,group:0,out:0,ink:0}
const tl=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}})
for(const [key,a,b] of [['o',0,.031],['opening',.059,.12],['first',.29,.39],['second',.51,.61],['group',.725,.8],['out',.887,.967],['ink',.96,1]]){
 tl.to(seq,{[key]:1,duration:b-a,ease:key==='ink'?'sine.inOut':'power2.inOut'},a)
}
// Interpolate 12 outer and 12 inner quadratics. All positions come from the
// typeset words. The only raster surface we redraw is the moving stroke.
function stroke(points,W,H){
 const a=points.map((v,i)=>v*(i%2?H:W))
 ctx.moveTo(a[46],a[47])
 for(let i=0;i<48;i+=4)ctx.quadraticCurveTo(a[i],a[i+1],a[i+2],a[i+3])
 ctx.closePath()
}
function draw(j,t,rect,opacity,full=false){
 if(opacity<.002){show(canvas,false);return}
 const [x,y,r,s]=rect
 const key=[j,t.toFixed(5),full?1:0,view].join('/')
 if(pathKey!==key){
  const [W,H]=[canvas.width,canvas.height]
  ctx.clearRect(0,0,W,H)
  ctx.save()
  ctx.beginPath()
  const outline=source[j].map((a,k)=>blend(a,source[j+1][k],t))
  stroke(outline[0],W,H)
  if(!full)stroke(outline[1],W,H)
  ctx.clip('evenodd')
  ctx.fillStyle='#070b0e'
  ctx.fillRect(0,0,W,H)
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  const atlas=get('pass'+j)
  const texture=(k,weight)=>{
   if(weight===0)return
   const name=k===0?j-1:j
   const img=k>0&&k<25&&atlas?atlas:get('material-'+(name<0?view:name))||get('frame')
   if(!img)return
   ctx.globalAlpha=weight
   if(img===atlas){
    const tile=img.naturalWidth/8
    ctx.drawImage(img,(k-1)%8*tile,Math.floor((k-1)/8)*tile,tile,tile,0,0,W,H)
   }else ctx.drawImage(img,0,0,W,H)
  }
  const frameID=t*25,i=Math.floor(frameID)
  texture(i,1)
  if(i<25)texture(i+1,frameID-i)
  ctx.restore()
  pathKey=key
 }
 move(canvas,x,y,r/canvas.width,s/canvas.height)
 alpha(canvas,opacity)
}
function owner(on,dark){
 body.classList.toggle('b-dark',on&&dark)
 if(body.classList.contains('on-search')!==on){
  body.classList.toggle('on-search',on)
  if(on)returnFocus=visit.contains(document.activeElement)
  if(body.classList.contains('on-visit'))visit.inert=on
  document.dispatchEvent(new Event('kotto:search'))
  if(!on&&!body.classList.contains('on-visit'))document.dispatchEvent(new Event('kotto:visit'))
 }
 if(on){
  const tone=dark?'#071923':'#f8fafa'
  if(theme.content!==tone)theme.content=tone
 }
}
function box(el,r){
 const b=el.getBoundingClientRect()
 return [b.x-r.x,b.y-r.y,b.width,b.height]
}
function measure(){
 if(!live)return
 w=stage.offsetWidth;h=stage.offsetHeight;phone=mobile.matches
 view=phone?(w<=360?'small':'phone'):'pc'
 if(loaded)asset('material-'+view)
 const variant=phone?'phone':'pc'
 rows=all('#search .collect.'+variant+' .row')
 targets=rows.map(row=>row.querySelector(phone?'dd b':'.bigword'))
 for(const el of [...lists,...terms,...terms.map(t=>t.querySelector(".bigword")),summary,...targets,...rows,...rows.map(r=>r.querySelector('dt'))])el.style.removeProperty('transform')
 for(const b of labels)b.removeAttribute('aria-current')
 const r=stage.getBoundingClientRect()
 const cx=w*.5,cy=h*(phone?(view==='small'?308/568:444/844):462/900)
 const scale=Math.max(cy/491,(h-cy)/469,cx/1110,cx/1130)+.004
 const d=phone?Math.min(w*(view==='small'?110/320:144/390),h*.195):Math.min(h*250/900,w*.25),dh=d*1504/1523.8
 Object.assign(frame.style,{width:scale*2240+'px',height:scale*960+'px',left:cx-1110*scale+'px',top:cy-491*scale+'px'})
 slots=[[cx-d/2,cy-dh/2,d,dh],...terms.map(e=>box(e.querySelector('.glass'),r))]
 const px=Math.min(3,window.devicePixelRatio||1)
 canvas.width=Math.min(1024,Math.ceil(px*Math.max(...slots.map(b=>b[2]))*1.05))
 canvas.height=Math.min(1024,Math.ceil(px*Math.max(...slots.map(b=>b[3]))*1.05))
 pathKey=''
 home=terms.map(el=>box(el,r));heroBoxes=terms.map(el=>box(el.querySelector('.bigword'),r));const start=box(terms[2].querySelector('.bigword'),r)
 axis=rows.map((row,i)=>{
  const [x,y,ww,hh]=box(targets[i],r),dt=box(row.querySelector('dt'),r),tab=box(labels[i],r)
  return {x,y,ww,hh,dx:tab[0]-dt[0],dy:tab[1]-dt[1],sx:start[2]/ww,sy:start[3]/hh,tx:start[0]-x,ty:start[1]-y}
 })
 target=box(phone?targets[2]:rows[2].querySelector('.glass'),r)
 const origin=mark.getPointAtLength(0).matrixTransform(mark.getScreenCTM())
 const page=reader.getBoundingClientRect()
 inkStart=[origin.x-page.left,origin.y-page.top]
 focused=-1
}
function index(i){
 if(i===focused)return
 focused=i
 section.dataset.focus=i>2?'ALL':labels[i].textContent
 labels.forEach((b,j)=>{if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})
}

function contract(g){
 const k=ease(step(0,.79,g))
 show(summary,g>.002)
 if(g<=.002)return
 const [x,y,ww,hh]=heroBoxes[2],a=axis[2]
 if(phone){
  const b=terms[2].querySelector('.bigword')
  const fit=a.ww/ww
  const dy=(a.hh-hh*fit)/2
  move(b,(a.x-x)*k,(a.y+dy-y)*k,mix(1,fit,k))
  const [l,t,w,h]=slots[3]
  const z=mix(1,fit,k)
  draw(2,1,[l+(a.x-x)*k+(l-x)*(z-1),t+(a.y+dy-y)*k+(t-y)*(z-1),w*z,h*z],1-step(.71,.78,g))
 }
 for(let i=0;i<3;i++){
  const m=axis[i],row=rows[i],dt=row.querySelector('dt'),dd=row.querySelector('dd')
  const travel=phone?ease(step(.01,.365,g)):ease(step(.04,.66,g))
  // Travel along the margin before the new captions occupy it.
  move(dt,m.dx*(1-travel),m.dy*(1-travel),mix(.8,1,g))
  dt.style.opacity=phone?step(.32,.45,g):step(.13,.3,g)
  if(i<2){
   const q=step(i===0?.385:.68,i===0?.695:.94,g)
   move(dd,(1-q)*w*-.027,0,.99+.01*q)
   dd.style.opacity=q
  }else if(phone){
   dd.style.opacity=step(.78,.94,g)
  }else{
   for(const e of dd.children)if(!e.contains(targets[2]))e.style.opacity=step(.78,.94,g)
   move(targets[i],m.tx*(1-k),m.ty*(1-k),mix(m.sx,1,k),mix(m.sy,1,k))
   targets[i].style.opacity=1
  }
 }
 alpha(arrows,step(.69,.94,g))
}
function handoff(p,out,ink){
 // The real reader takes the place of the search sheet; no duplicate cover.
 const lift=Math.max(0,(1-p)*run())
 const targetY=h*(1-out)
 const adjust=p>.86&&p<1?targetY-lift:0
 paper.style.setProperty('--paper-shift',adjust+'px')
 paper.style.setProperty('--ink-turn',1-ink)
 paper.style.setProperty('--steps-visible',step(.927,.958,p))
 stage.style.setProperty('--paper-opacity',1-step(.901,.924,p))
 // Typeset rows travel with the actual book instead of dissolving
 // across it. Fade in the header gutter before leaving the page.
 for(const list of lists)move(list,0,-h*out)
 summary.style.maskImage=out>0?'linear-gradient(transparent 11%,#000 19%)':'none'
 if(p>.86){
  alpha(arrows,1-step(.881,.904,p))
  alpha(summary,1-step(.70,.84,out))
  alpha(head,1-step(.885,.91,p))
 }
 if(p>.886&&p<.964){
  const q=ease(step(.887,.957,p))
  const x=mix(target[0]+target[2]*(phone?.51:.65),inkStart[0],q)
  const y=mix(target[1]+target[3]*(phone?.5:.19)-h*out,inkStart[1]+targetY,q)-Math.sin(q*Math.PI)*h*.105
  const k=(phone?.62:1)*mix(1.06,.33,q)
  light.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+(-17+q*56)+'deg) scale('+k+')'
  alpha(light,step(.886,.902,p)*(1-step(.954,.963,p)))
 }else show(light,false)
}
let length=0,heroBoxes,home
function run(){return length}
function paint(p,force=false){
 if(!live||!slots)return
 p=clamp(p)
 if(!force&&last===p)return
 const was=last
 last=p
 tl.progress(p,true)
 const {o,opening:firstLight,first,second,group:g,out,ink}=seq
 const visible=p>0&&p<1
 const dark=p<.081
 const i=p<.34?0:p<.56?1:2
 show(stage,visible);stage.toggleAttribute('data-off',!visible)
 if(visible&&!loaded)prepare()
 owner(visible,dark)
 const tools=p>.10&&p<.761,allOn=p>=.761&&p<.91
 gates(controls,tools);gates(summary,allOn)
 if(!visible){show(light,false);show(controls,false);show(summary,false);show(canvas,false)}
 if(returnFocus&&tools){head.focus({preventScroll:true});returnFocus=false}
 if(!visible){
  for(const list of lists)move(list)
  summary.style.maskImage="none"
  paper.style.removeProperty('--paper-shift')
  paper.style.removeProperty('--steps-visible')
  paper.style.removeProperty('--ink-turn')
  return
 }
 index(allOn?3:i)
 const phase=p<.12?'lens':p<.34?'SEO':p<.56?'AEO':p<.78?'GEO':p<.90?'all':'cover'
 if(section.dataset.scene!==phase)section.dataset.scene=phase
 if(firstLight<1){
  const panel=step(.069,.109,p)
  // A feathered horizontal opening keeps the photo clear at its axis.
  const edge=82*panel-38,feather=Math.min(edge+38,50)
  entry.style.maskImage=panel>0?'linear-gradient(90deg,transparent '+edge+'%,#000 '+feather+'%,#000 '+(100-feather)+'%,transparent '+(100-edge)+'%)':'none'
  quote.style.opacity=1-step(.062,.077,p)
  entry.style.opacity=ease(step(0,.014,p))*(1-step(.082,.099,p))
  show(entry,true)
 }else show(entry,false)
 const reading=step(.089,.106,p)
 alpha(head,reading)
 controls.style.opacity=reading*(1-step(.02,.17,g))
 show(controls,reading>0&&g<.17)
 line.style.setProperty('--fill',(1+first+second)/3)
 const j=p<.24?0:p<.46?1:2,t=[firstLight,first,second][j]
 const r=blend(slots[j],slots[j+1],t)
 const arch=Math.sin(Math.PI*t)
 const flying=j>0&&t>.00001&&t<.99999
 // The matched cut is locked to the centre of the moving stroke; the
 // Korean outlines and their counter travel around the same point.
 const scale=1-(j===2?.242:.065)*arch
 if(flying){
  r[0]+=r[2]*(1-scale)/2
  r[1]+=r[3]*(1-scale)/2
  r[2]*=scale
  r[3]*=scale
 }
 for(let k=0;k<3;k++){
  const node=terms[k]
  const main=k===i&&g<(phone?.78:.44)&&reading>0
  show(node,main)
  if(!main)continue
  if(flying){
   const [x,y]=home[k],[l,v,a,b]=slots[k+1]
   move(node,r[0]+r[2]/2-x-(l+a/2-x)*scale,r[1]+r[3]/2-y-(v+b/2-y)*scale,scale)
  }else move(node)
  node.style.opacity=reading
  for(const part of node.children){
   if(part.classList.contains('bigword')){
    if(!g)move(part)
    part.style.opacity=phone?1-step(.70,.78,g):g>.002?0:1
   }else part.style.opacity=1-step(.01,.32,g)
  }
 }
 contract(g)
 if(g>0||was>.885||force){move(summary);summary.style.opacity=1}
 if(p>.86||was>.86||force)handoff(p,out,ink)
 if(g>.002){if(!phone||g>=.78)show(canvas,false);return}
 draw(j,t,r,o,j===0&&t<.001)
}
const stops=[.042,.216,.443,.657,.842,1]
function go(i,instant=false){
 const dest=trigger.start+length*stops[i]
 scrollTo({top:dest,behavior:instant?'instant':'smooth'})
}
section.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn||!live)return
 if(btn.dataset.to)go(Number(btn.dataset.to)-1)
 else go(btn===arrows.firstElementChild?3:5)
})
document.addEventListener('keydown',e=>{
 if(!live||last<=0||last>=1||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||$('dialog[open]')||
 e.target.closest('input,textarea,select,[contenteditable]')||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 const k=last<.12?0:last<.34?1:last<.56?2:last<.78?3:last<.9?4:5
 if(!k&&e.key==='ArrowLeft')$('#search-intro').scrollIntoView({behavior:'smooth'})
 else go(Math.max(0,Math.min(5,k+(e.key==='ArrowLeft'?-1:1))))
})
function geometry(){
 measure()
 length=section.offsetHeight-stage.offsetHeight
}
const resize=new ResizeObserver(()=>{
 if(!live||w===stage.offsetWidth&&h===stage.offsetHeight&&mobile.matches===phone)return
 const pos=last,turn=w!==stage.offsetWidth
 geometry()
 trigger.refresh()
 if(turn&&pos>0&&pos<1){
  scrollTo({top:trigger.start+pos*length,behavior:'instant'})
  ScrollTrigger.update()
 }
 paint(trigger.progress,true)
})
function start(){
 live=true
 root.classList.add('search-live')
 geometry()
 trigger=ScrollTrigger.create({id:'02c-search',trigger:section,start:'top top',
  end:()=>'+='+(section.offsetHeight-stage.offsetHeight),onUpdate:st=>paint(st.progress),
  onRefresh:st=>{geometry();paint(st.progress,true)}})
 resize.observe(stage)
 observer.observe(section)
 paint(trigger.progress,true)
 document.fonts.ready.then(()=>{if(live){geometry();paint(trigger.progress,true)}})
 ScrollTrigger.refresh()
}
function stop(){
 live=false;resize.disconnect();observer.disconnect();trigger.kill()
 owner(false,false)
 root.classList.remove('search-live')
 for(const p of ['--ink-turn','--steps-visible','--paper-shift'])paper.style.removeProperty(p)
 for(const node of [stage,head])node.removeAttribute('style')
 stage.removeAttribute('data-off')
 last=-1;focused=-1
}
document.addEventListener('kotto:before-visit-layout',()=>{
 if(live)remember=last>0&&last<1?last:-1
 else{const r=section.getBoundingClientRect();remember=r.top<innerHeight*.25&&r.bottom>innerHeight*.5?.842:-1}
})
function sync(){
 const enabled=root.classList.contains('visit-live')
 if(enabled===live)return
 if(enabled)start();else stop()
 if(remember>0){
  const p=remember;remember=-1
  if(live)scrollTo({top:trigger.start+p*length,behavior:'instant'})
  else section.scrollIntoView({block:'start',behavior:'instant'})
 }
}
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']})
sync()
})()
