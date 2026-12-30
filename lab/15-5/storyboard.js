'use strict'
const SOURCE={
  "PC": {
    "end": "end-PC.png",
    "room": "../../folio-93/optics/02c/paris/window-PC.webp",
    "model": "portrait-PC.png",
    "lens": "../../folio-93/optics/02c/paris/lens-PC.webp",
    "shot": "film-PC.png"
  },
  "Mobile": {
    "end": "end-Mobile.png",
    "room": "../../folio-93/optics/02c/paris/window-Mobile.webp",
    "model": "portrait-Mobile.png",
    "lens": "../../folio-93/optics/02c/paris/lens-Mobile.webp",
    "shot": "film-Mobile.png"
  },
  "goods": [
    "front.jpg",
    "angle.jpg",
    "side.jpg",
    "detail.jpg"
  ]
},seal="\n      <g fill=\"none\" stroke=\"currentColor\">\n        <ellipse cx=\"21\" cy=\"25\" rx=\"19\" ry=\"22.5\" stroke-width=\"1.35\"/>\n        <path d=\"M15 4v42m1-18L36 5M21 22l14 18q3 4 8 3\" stroke-width=\"1.7\"/>\n        <path d=\"M9 5h13M9 45h13M29 5h12\" stroke-width=\"1.25\"/>\n      </g>\n      <path d=\"M14 4h3v42h-3zM20.5 21l14 17q5 6 10 5-5 3-11-1l-15-18z\" fill=\"currentColor\"/>\n    ",lines=["맞춤형 홈페이지 디자인","시네마틱 브랜드 필름","안경테·선글라스 모델 화보","제품 중심의 3D 인터랙션","스크롤에 반응하는 애니메이션","고급 타이포그래피","매장의 분위기에 맞는 아트 디렉션"];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const frame=$('#frame'), slider=$('#slider'), board=$('#board')
const steps=[0,22,52,82,100],label={
 A:['전경','맞춤 설계','인물 화보','렌즈','거울'],
 B:['전경','두 사진','제품 편집','공간','거울'],
 C:['전경','네 각도','브랜드 필름','설계','거울']
}
const note={
 A:['제목과 사진은 기존 영상의 마지막 화면입니다. 아래로 스크롤하거나 재생선을 옮겨 보세요.','창의 위치는 그대로 두고 종이의 여백만 넓힙니다. 사진의 가장자리가 홈페이지의 지면을 나눕니다.','여백을 걷어 내면 화보가 펼쳐집니다. 눈과 다리 장식은 비우고 어두운 곳에 문구를 둡니다.','렌즈 속에 아치창이 다시 보입니다. 처음 사진과 같은 축에 글줄을 맞춥니다.','창에 들어온 빛을 세로로 나눕니다. ⑥의 여섯 거울이 놓일 위치입니다.'],
 B:['같은 전경에서 시작합니다. 스크롤하면 화보를 먼저 보여 주는 편집으로 바뀝니다.','착용 모습과 실제 금장을 함께 봅니다. 모바일에서는 인물 하단에 접사를 걸칩니다.','정면 사진과 옆모습을 한 지면에 배치합니다. 사진 사이에서 제품을 변형하지 않습니다.','창이 있는 가로 사진이 두 지면을 잇습니다. 글자를 상하 여백에 다시 배치합니다.','두 장의 지면이 닫히고 여섯 면이 나타납니다. ⑥이 시작되기 직전의 위치입니다.'],
 C:['같은 전경에서 시작합니다. 다음 장면에서 네 장의 제품 사진을 직접 선택할 수 있습니다.','원하는 사진을 누르세요. 정면, 사선, 측면, 금장 접사를 사용했습니다. 스크롤하면 정해진 순서로 돌아갑니다.','제품 사진 다음에 필름 속 착용 순간을 놓습니다. 선글라스 위를 비워 장식과 착용 비율이 보입니다.','상품에서 매장으로 시선을 돌립니다. 3D는 고또의 제작 분야이며 앞의 제품 사진은 네 컷입니다.','아치 사진을 전경으로 넓힌 뒤 창을 세로로 나눠 ⑥의 시작점을 만듭니다.']
}
const stops=$('.stops'),motion=matchMedia('(prefers-reduced-motion: reduce)')
const chosen = new URLSearchParams(location.search).get('view')?.toUpperCase()
const direct = ['A','B','C'].includes(chosen)
let v=direct?chosen:'A',d=matchMedia('(max-width:670px)').matches?'Mobile':'PC',t,manual=-1,pc,progress=direct?22:0,current=-1,run,dist=0,rendered=-1
const photo=(src,cls='')=>`<img class="${cls}" src="${typeof src==='number'?SOURCE.goods[src]:SOURCE[d][src]}" alt="" draggable="false">`
const cap=(n,inner)=>`<div class="typo n${n}" data-copy="${n}">${inner||lines[n-1]}</div>`
const divide=(n,at,css='')=>cap(n,`<span>${lines[n-1].slice(0,at).trim()}</span> <em class="${css}">${lines[n-1].slice(at).trim()}</em>`)
const mark=(tone='',other='')=>`<div class="folio ${tone}"><div class="word"><svg viewBox="0 0 45 50">${seal}</svg>KOTTO</div><div class="no ${other}"><i></i>05</div></div>`
const mask=(n,s)=>`<section class="page p${n}" aria-label="${label[v][n]}">${s}</section>`
const plain=(n,at)=>divide(n,lines[n-1].indexOf(at))
function goods(){
 const names=['정면','사선','측면','금장 접사']
 return `<div class="product">${names.map((name,i)=>photo(i,'angle view'+i)).join('')}</div>
 <div class="chooser" role="group" aria-label="셀린느 트리옹프 01 제품 사진">${names.map((name,i)=>`<button data-g="${i}" aria-label="${name}" title="${name}">${photo(i)}</button>`).join('')}</div>`
}
function layout(){
 const dark='dark',light='light'
 let art=[]
 if(v=='A')art=[
 photo('room','room full')+mark(dark)+cap(1,'<span>맞춤형</span> <em>홈페이지</em> <em>디자인</em>')+cap(7),
 photo('model','full portrait')+'<div class="shade"></div>'+mark(light)+plain(3,'모델')+cap(2),
 photo('lens','full')+'<div class="shade"></div>'+mark(light)+plain(6,'타이포그래피')+cap(5)+cap(4)
 ]
 if(v=='B')art=[
 photo('model','portrait')+photo(3,'detail')+mark(light,dark)+plain(3,'모델')+cap(2),
 photo(0,'front')+photo(2,'side')+mark(dark)+plain(5,'애니메이션')+cap(4),
 photo('room','panorama')+mark(dark)+cap(1)+cap(6)+cap(7)
 ]
 if(v=='C')art=[
 goods()+mark(dark)+plain(5,'애니메이션'),
 photo('shot','full portrait')+'<div class="shade"></div>'+mark(light)+plain(2,'브랜드')+cap(3)+cap(7),
 '<img class="alcove" src="'+SOURCE.PC.room+'" alt="">'+mark(dark)+plain(1,'홈페이지')+cap(6)+cap(4)
 ]
 return art.map((a,i)=>mask(i+1,a)).join('')+`<section class="end">${photo('room','full')}<div class="glass">${'<b></b>'.repeat(6)}</div></section>`+photo('end','film full')
}
function init(){
 if(t)t.kill()
 pc=d==='PC'
 frame.setAttribute('class',v+' '+d)
 frame.style.width=(pc?1440:390)+'px'
 frame.style.height=(pc?900:844)+'px'
 frame.innerHTML=layout()
 const priority=frame.querySelector(progress<10?'.film':'.p1 img')
 if(priority)priority.fetchPriority='high'
 for(const c of $$('.typo'))if(c.textContent.trim().replace(/\s+/g,' ')!==lines[c.dataset.copy-1])throw Error(c.textContent)
 document.documentElement.style.setProperty('--stage',(pc?320:270)+'svh')
 fit()
 stops.innerHTML=label[v].map((x,i)=>`<button data-i="${i}">${x}</button>`).join('')
 $$('[data-k],[data-d]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.k?n.dataset.k===v:n.dataset.d===d))
 const zero='inset(0% 0% 0% 0%)',bottom='inset(100% 0% 0% 0%)',left='inset(0% 100% 0% 0%)',right='inset(0% 0% 0% 100%)'
 t=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}})
 steps.forEach((s,i)=>t.addLabel(['film','one','two','three','mirrors'][i],s))
 t.to({x:0},{x:1,duration:100,ease:'none'},0)
 t.fromTo('.film',{opacity:1},{opacity:0,duration:v==='A'?6:9},0)
 const enter=(sel,opts,n,len)=>t.fromTo(sel,opts,{clipPath:zero,x:0,y:0,opacity:1,duration:len},n)
 if(v==='A'){
 t.fromTo('.p1 .room',{clipPath:zero},{clipPath:pc?'inset(0% 18.33% 0% 44.44%)':'inset(0% 0% 37% 0%)',duration:14},4)
 enter('.p2',{clipPath:pc?'inset(0% 36.94% 0% 63.06%)':bottom},32,15)
 t.fromTo('.p3',{opacity:0},{opacity:1,duration:12},62)
 }else if(v==='B'){
 enter('.p1 .portrait',{clipPath:pc?right:bottom},4,12)
 enter('.p1 .detail',{clipPath:bottom},8,11)
 enter('.p2',{clipPath:bottom},32,13)
 enter('.p3',{clipPath:pc?'inset(50% 0% 50% 0%)':bottom},62,13)
 }else{
 enter('.product',{clipPath:pc?left:bottom},4,12)
 enter('.p1 .chooser',{opacity:0},11,6)
 enter('.p2',{clipPath:pc?right:bottom},32,14)
 t.fromTo('.p3',{opacity:0},{opacity:1,duration:12},62)
 }
 ;[11,39,69].forEach((start,i)=>{
 const s='.p'+(i+1)
 t.fromTo(s+' .folio',{opacity:0},{opacity:1,duration:5},start)
 t.fromTo(s+' .typo',{opacity:0,y:pc?24:12,clipPath:bottom},{opacity:1,y:0,clipPath:zero,duration:6,stagger:1},start)
 t.to(s+' .typo, '+s+' .folio',{opacity:0,duration:5},[29,59,87][i])
 })
 t.fromTo('.end',{opacity:0},{opacity:1,duration:7},88)
 t.fromTo('.glass b',{scaleY:0},{scaleY:1,duration:5,stagger:.4},93)
 manual=-1;current=-1;rendered=-1
 render(progress);sync()
}
function fit(){
 const a=board.getBoundingClientRect(),f=Math.min(a.width/(pc?1440:390),a.height/(pc?900:844))
 frame.style.transform='translate(-50%,-50%) scale('+f+')'
 dist=Math.max(1, document.documentElement.scrollHeight-innerHeight)
}
function angle(i){
 if(rendered===i)return
 $$('.angle').forEach((p,k)=>p.hidden=k!==i)
 $$('[data-g]').forEach((p,k)=>p.setAttribute('aria-pressed',i===k))
 rendered=i
}
function render(raw){
 progress=Math.min(100,Math.max(0,raw))
 const n=progress<12?0:progress<39?1:progress<69?2:progress<93?3:4
 const time=motion.matches?steps[n]:progress
 t.time(time,false)
 if(v==='C'){
 angle(manual>=0?manual:progress<20?0:progress<24?1:progress<28?2:3)
 }
 if(n!==current){
 current=n
 $$('.page').forEach((s,i)=>{s.inert=n!==i+1;s.setAttribute('aria-hidden',n!==i+1)})
 $$('.stops button').forEach((b,i)=>b.setAttribute('aria-current',n===i))
 $('#direction').textContent=note[v][n]
 $('#prev').disabled=n===0
 $('#next').disabled=n===4
 if(n===0)frame.querySelector('.film').alt='브랜드의 수준을 보여주는 디자인과 영상'
 else frame.querySelector('.film').alt=''
 frame.setAttribute('aria-label',v+'안 '+label[v][n]+' · '+(pc?'PC':'모바일'))
 }
 slider.value=Math.round(progress*10)
 $('#pct').textContent=Math.round(progress)+'%'
 $('.range').style.setProperty('--pos',progress+'%')
 slider.setAttribute('aria-valuetext',Math.round(progress)+'% '+label[v][n])
}
function sync(){window.scrollTo({top:progress/100*dist,behavior:'instant'})}
function halt(){run?.kill();run=null}
function seek(a,slow=true){
 halt();manual=-1
 if(motion.matches||!slow){render(a);sync();return}
 let val={p:progress}
 run=gsap.to(val,{p:a,duration:Math.min(1.6,.38+Math.abs(a-progress)*.02),ease:'sine.inOut',onUpdate:()=>{render(val.p);sync()},onComplete:()=>run=null})
}
function move(delta){seek(steps[Math.min(4,Math.max(0,current+delta))])}
function setMode(key,device){
 halt();v=key;d=device;init()
}
window.review={setMode,seek:k=>seek(k,false),current:()=>[progress,current,v,d,rendered]}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.k)setMode(b.dataset.k,d)
 if(b.dataset.d)setMode(v,b.dataset.d)
 if(b.dataset.g!=null){halt();manual=+b.dataset.g;angle(manual)}
 if(b.dataset.i!=null)seek(steps[+b.dataset.i])
 if(b.id==='next'||b.id==='prev')move(b.id==='next'?1:-1)
 if(b.id==='about')$('dialog').showModal()
 if(b.id==='close')$('dialog').close()
})
window.addEventListener('keydown',e=>{
 if($('dialog').open||e.target===slider||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
 else halt()
})
slider.addEventListener('input',e=>seek(+e.target.value/10,false))
for(const event of ['wheel','touchstart','pointerdown'])window.addEventListener(event,halt,{passive:true})
let queued=false
addEventListener('scroll',()=>{
 if(run||queued)return
 queued=true
 requestAnimationFrame(()=>{
 queued=false
 if(run)return
 const now=100*scrollY/(dist||1)
 if(Math.abs(now-progress)>.03){manual=-1;render(now)}
 })
},{passive:true})
let resize
addEventListener('resize',()=>{cancelAnimationFrame(resize);resize=requestAnimationFrame(()=>{fit();sync()})})
motion.addEventListener('change',()=>render(progress))
history.scrollRestoration='manual'
init()
requestAnimationFrame(()=>{fit();sync()})
new ResizeObserver(()=>fit()).observe(board)
