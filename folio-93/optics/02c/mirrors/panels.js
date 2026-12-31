import { poses } from './corners.js';

// Read the V44 copy once. The static table remains the canonical accessible text.
function copy(section) {
 const read = el => el.textContent.replace(/\s+/g,' ').trim()
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 return {
  title:read(section.querySelector('#channelTitle')),
  question:read(section.querySelector('.question h3')),
  p:Array.from(section.querySelectorAll('.question p'), read),
  pairs:Array.from(section.querySelectorAll('tbody tr'), tr=>Array.from(tr.cells,read))
 };
}

const num=n=>String(n).padStart(2,'0')
const seq=['dawn','plate-index','focus','united']
const div=(cls,content='',style='')=>'<div class="'+cls+'" style="'+style+'">'+content+'</div>'
const empty='<div class="topshade"></div><div class="footshade"></div>'

// Reproject the actual corners into the CSS viewport, including the art-directed crop.
export function layout(section, W, H, m) {
 const stage=section.querySelector('.plates')
 const $=s=>stage.querySelector(s)
 const source=copy(section)
 const v=m?1080:1920, t=m?1920:1080
 function opening(height){
   const scale=Math.max(W/v,height/t)
   return {x:(W-v*scale)/2,y:(height-t*scale)/2,scale}
 }
 const cameras=[opening(H)]
 const mobileY=[.395,.198,.122,0]
 let page,verts
function project(){
 let scaleWidth,x,y
 if(m){
   scaleWidth=[1.045,1.047,1.027,1.015][page-1]*W
   const topY=mobileY[page-1]*H
   x=(W-scaleWidth)/2
   y=page===4?0:topY-poses['Mobile'][page-1][2][0][1]*scaleWidth/v
 }else{
   scaleWidth=[1.333,1.075,1.08,1.16][page-1]*W
   if(page===1||page===4)scaleWidth=Math.max(scaleWidth,H*v/t*1.02)
   x=(W-scaleWidth)/2+(page===1?.124:page===4?.034:0)*W
   y=[.54,.506,.432,.5][page-1]*H-scaleWidth*t/v/2
   if(page===1)y=Math.min(y,-1)
 }
 const r=scaleWidth/v
 cameras.push({x,y,scale:r})
 verts=poses[m?'Mobile':'PC'][page-1].map(points=>points.map(([a,b])=>[a*r+x,b*r+y]))
}
function poly(k){return 'clip-path:polygon('+verts[k].map(c=>c[0]+'px '+c[1]+'px').join(',')+');'}
function placard(k){
 const p=verts[k],width=p[1][0]-p[0][0],x=p[0][0]+.5*width
 return {x,width}
}

function light(){
 let a=''
 for(let i=0;i<6;i++){
  const p=placard(i)
  let v
  if(page===1){
    const alpha=m?[.08,.006,.073,.019,0,.046]:[.13,.032,.135,.014,.017,.072]
    v='linear-gradient(102deg,rgba(20,6,3,'+alpha[i]+'),rgba(32,11,4,'+alpha[i]*.82+'))'
  }else if(page===2){
    const l=m?[.28,.29,.4,.67,.69,.57]:[.06,.26,.43,.74,.72,.38]
    const t=l[i]
    v='linear-gradient(180deg, transparent 5%,rgba(27,12,6,'+t*.84+') 28%,rgba(27,13,6,'+t+') 41%,rgba(22,11,6,'+t*.68+') 51%,transparent 69%)'
    if(m)v='linear-gradient(180deg,transparent 12%,rgba(26,12,6,'+t+') 27%,rgba(27,12,6,'+Math.min(.81,t+.12)+') 48%,rgba(22,10,5,'+t*.72+') 59%,transparent 67%)'
  }else if(page===3){
    const strength=(m?[.37,.57,.38,.64,.84,.84]:[.28,.55,.57,.856,.876,.685])[i]
    const tint=(t)=>'rgba(20,10,6,'+t*strength+')'
    v='linear-gradient(180deg,'+tint(.885)+' 10%,'+tint(1)+' 44%,'+tint(.99)+' 75%)'
    a+=div('glow','',poly(i)+'background:linear-gradient(103deg, transparent 36%, #f7c68712 45%,#fee0b638 50%,transparent 56%),radial-gradient(ellipse '+p.width*.9+'px '+.35*H+'px at '+p.x+'px '+(m?.32:.4)*H+'px,#ffcf874a,transparent); opacity:.73')
  }
  if(v)a+=div('face','',poly(i)+'background:'+v)
 }
 return div('lightmap',a)
}

function spark(x,y,w,index){
 const c='salon-spark-'+page+'-'+index
 return '<defs><radialGradient id="'+c+'"><stop stop-color="#fffbda"/><stop offset=".09" stop-color="#ffde96" stop-opacity=".69"/><stop offset=".4" stop-color="#ffb859" stop-opacity=".18"/><stop offset="1" stop-color="#ffb662" stop-opacity="0"/></radialGradient></defs>'+
 '<g transform="translate('+x+' '+y+')"><ellipse rx="'+w*.85+'" ry="'+w*.63+'" fill="url(#'+c+')"/><ellipse rx="'+w+'" ry="1.03" fill="url(#'+c+')"/><circle r="1.1" fill="#fff7e6"/></g>'
}
function copper(str){return '<svg class="engrave" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 '+W+' '+H+'">'+str+'</svg>'}
function title(){
 const w=source.title.split(" ")
 const body='<span class="ra">'+w.slice(0,2).join(' ')+'</span> <span class="rb">'+w.slice(2,4).join(' ')+'</span> <span class="rc"><em>'+w[4]+'</em> '+w.slice(5).join(' ')+'</span>'
 return div('content','<div class="chapter"><span class="number">06</span></div><div class="titlebody"><div class="title-line">'+body+'</div></div>')
}
function split(){
 if(m)return
 const box=$('.titlebody'),head=box.querySelector('.title-line'),rect=head.getBoundingClientRect()
 const cuts=first.slice(0,4).map(leaf=>leaf[0][0]-rect.x).filter(n=>n>5&&n<rect.width-5)
 const segments=[-24,...cuts,rect.width+24],step=window.devicePixelRatio
 head.style.opacity='0'
 segments.slice(0,-1).forEach((x,j)=>{
   const b=segments[j+1],pane=document.createElement('div')
   pane.className='etched-shift'
   pane.setAttribute('aria-hidden','true')
   pane.style.clipPath='inset(-10px '+(rect.width-b)+'px -10px '+x+'px)'
   const cut=head.cloneNode(true);cut.style.opacity='1'
   const dx=([-.24,1.33,-.8,.85][j]||0)*W/1440,dy=([0,1.05,-.96,0][j]||0)*W/1440
   cut.style.transform='translate('+Math.round(dx*step)/step+'px,'+Math.round(dy*step)/step+'px)'
   cut.style.opacity=[1,.948,.995,.96][j]
   pane.append(cut);box.appendChild(pane)
 })
}


function legend(){
 let s='',g=''
 const arc=m?H*.327:H*.316,drift=m?.011*H:.041*H
 const curve=x=>arc+drift*(1-4*(x/W-.5)**2)
 const d='M0 '+arc+' Q '+(W/2)+' '+(arc+2*drift)+' '+W+' '+arc
 g+='<defs><linearGradient id="salon-wire"><stop stop-color="#eece9c" stop-opacity="0"/><stop offset=".15" stop-color="#eece9c" stop-opacity=".65"/><stop offset=".64" stop-color="#ffe0a9" stop-opacity=".81"/><stop offset=".95" stop-color="#fff6da" stop-opacity=".4"/><stop offset="1" stop-color="#f9d8a4" stop-opacity="0"/></linearGradient></defs>'
 g+='<path fill="none" stroke="url(#salon-wire)" stroke-width=".85" d="'+d+'"/>'
 source.pairs.forEach(([text],i)=>{
   const {x,width}=placard(i)
   const y=curve(x),mid=y+(m ? .121 : .051)*H
   s+='<button type="button" class="inscription" style="--x:'+x+'px;--pane:'+width+'px;--ry:'+mid/H*100+'%;--ht:43%" data-ch="'+i+'">'+
   '<i class="pin" style="top:calc(50% - '+(m?.175:.116)/.43*100+'%)">'+num(i+1)+'</i>'+
   '<span class="metal cut">'+text+'</span></button>'
   g+=spark(x,y,m?6:10,i)
 })
 let txt=source.p[0]
 if(m)txt=txt.replace('여러 ','여러<br> ')
 return div('names',s)+copper(g)+div('content linecopy',txt)
}

function roles(){
 let buttons='',lights='',slides='',lines=''
 const icon='<svg viewBox="0 0 64 20" fill="none" stroke="currentColor" stroke-width="1.28" aria-hidden="true"><path d="M0 10H62M53 1l9 9-9 9"/></svg>'
 source.pairs.forEach(([label,desc],i)=>{
  const {x,width}=placard(i)
  buttons+='<button type="button" class="station" data-ch="'+i+'" aria-label="'+label+' · '+desc+'" aria-pressed="false" style="--x:'+x+'px;--pane:'+width+'px"><span class="nums">'+num(i+1)+'</span></button>'
  const z=H*(m?.552:.688)
  lights+='<g class="ray"><path fill="none" stroke="#ebca9c" stroke-width=".75" opacity=".72" d="M'+x+' '+z+'v'+H*(m?.019:.056)+'"/>'+spark(x,z,m?6:10,i)+'</g>'
  lines+=div('hero-line',div('role-card',(m?'<i>'+num(i+1)+'</i>':'')+'<h3 class="role">'+label+'</h3>')+(m?'':'<span class="hinge"></span>')+'<p class="lead">'+desc+'</p>')
  if(!m||i%2===1){slides+=div('slides',lines);lines=''}
 })
 const turn=div('turn','<button type="button" aria-label="이전 채널" data-d="-1">'+icon+'</button><button type="button" aria-label="다음 채널" data-d="1">'+icon+'</button>')
 return div('names',buttons)+copper(lights)+div('content','<div aria-hidden="true">'+slides+'</div>'+turn)
}
function united(){
 let question=source.question.replace('있는데 ','있는데<br> ')
 let qa=source.p[1],explanation=source.p[2]
 if(m){
  qa=qa.replace('준비하며 ','준비하며<br> ')
  explanation=explanation.replace('근거를 ','근거를<br> ').replace('AI가 ','AI가<br> ')
 }else explanation=explanation.replace('공개하면 ','공개하면<br> ')
 return div('content','<blockquote class="quote"><span class="l">“</span>'+question+'<span class="r">”</span></blockquote>'+div('answers','<p class="first">'+qa+'</p><p class="detail">'+explanation+'</p>'))
}

 let first
 stage.innerHTML=[title,legend,roles,united].map((build,i)=>{
   page=i+1
   project()
   if(i===0) first=verts
   return '<div class="scene '+seq[i]+'" inert>'+light()+div('wash')+empty+build()+'</div>'
 }).join('')
 // Avoid duplicate reading of the purely typographic layers.
 for(const n of stage.querySelectorAll('.dawn,.linecopy,.united'))n.setAttribute('aria-hidden','true')
 split()
 const list=q=>Array.from(stage.querySelectorAll(q))
 const surfaces=['.face','.glow','.ray'].map(s=>list('.focus '+s))
 const targets=list('.station'),groups=list('.slides')
 let lastGroup=-1
 function select(group) {
  if(group===lastGroup)return
  lastGroup=group
  groups.forEach((slide,i)=>slide.classList.toggle('selected',i===group))
  targets.forEach((btn,i)=>{
   const lit=(m?Math.floor(i/2):i)===group
   btn.classList.toggle('current',lit)
   btn.setAttribute('aria-pressed',String(lit))
   surfaces.forEach(panes=>panes[i].classList.toggle('lit',lit))
  })
 }
 // On portrait phones the camera width and all six mirror contours are
 // invariant as the URL bar slides. Only the vertical origin changes.
 const lights=list('.lightmap')
 const baseY=cameras.slice(1).map(c=>c.y)
 function fitHeight(height){
  cameras[0]=opening(height)
  for(let i=0;i<4;i++){
   const shift=mobileY[i]*(height-H)
   cameras[i+1].y=baseY[i]+shift
   lights[i].style.transform='translateY('+shift+'px)'
  }
 }
 return {cameras,select,fitHeight,scenes:list('.scene'),names:source.pairs.map(pair=>pair[0])}
}
