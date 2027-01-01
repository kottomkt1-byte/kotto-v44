// Link the copy in the manuscript to photographs already in the film.
const copy=document.querySelector('#writing .w-contents');
const print=copy.querySelector('.w-prints');
const lines=[...copy.querySelectorAll('.w-toc li')];
const reader=document.querySelector('#writing');
const plates=[
 ['visit/w2.webp','창 너머의 안경원','49% 49%'],
 ['visit/w0.webp','렌즈를 살펴보는 안경사','58% 37%'],
 ['paper/fitting-dusk.webp','안경테 코받침과 연결부','69% 45%'],
 ['writing/proof-1920.jpg','교정지에 실린 안경 가공 장비','88% 50%'],
 ['visit/w7.webp','빛을 투과하는 안경렌즈','52% 47%'],
 ['paper/hinge-satin.webp','안경 다리의 경첩','75% 42%'],
 ['visit/w4.webp','매장에서 상담하는 모습','27% 45%'],
 ['writing/cover.jpg','안경테가 새겨진 원고 표지','57% 50%']
];
const images=plates.map(([url,alt,origin])=>{
 const img=new Image();
 img.alt=alt;
 img.loading='lazy';img.decoding='async';
 img.src=new URL('../'+url,import.meta.url).href;
 img.style.setProperty('--origin',origin);
 print.append(img);
 return img;
});
let current=-1;
const buttons=lines.map((item,i)=>{
 const button=document.createElement('button');
 button.type='button';button.setAttribute('aria-controls','manuscript-photos');
 button.append(item.firstElementChild);
 item.replaceChildren(button);
 button.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')pick(i)});
 button.addEventListener('click',()=>pick(i));
 button.addEventListener('focus',()=>pick(i));
 return button;
});
print.id='manuscript-photos';
print.querySelectorAll('figure').forEach(figure=>figure.setAttribute('aria-hidden','true'));
function pick(i){
 if(i===current)return;
 current=i;
 buttons.forEach((button,n)=>{
  button.setAttribute('aria-pressed',String(i===n));
  images[n].setAttribute('aria-hidden',String(i!==n));
 });
 const next=images[i];
 next.loading='eager';
 const show=()=>{if(current===i)images.forEach(img=>img.classList.toggle('visible',img===next))};
 if(next.complete&&next.naturalWidth)show();
 else next.decode().then(show,()=>{});
}
pick(1);

// Measured in the manuscript's existing GSAP time units. Reversing the
// scroll undraws each mark. A static reader sees the finished ink.
let raf=0,last='',y=scrollY,height=innerHeight;
function sync(){
 raf=0;
 const track=window.ScrollTrigger?.getById('02c-writing');
 const anim=track?.animation;
 const t=anim?anim.time():null;
 const reveal=(a,b)=>{
  if(t===null)return '0';
  const s=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return (1-s*s*(3-2*s)).toFixed(4);
 };
 const loop=anim&&t===0?Math.max(0,Math.min(1,(track.start-y)/(height*.36))).toFixed(4):'0',line=reveal(21.5,26);
 const live=t===null||t>45&&t<62;
 const key=loop+line+live;
 if(key===last)return;
 last=key;
 reader.querySelector('.marked')?.style.setProperty('--loop',loop);
 reader.querySelector('.w-copy')?.style.setProperty('--line',line);
 copy.inert=!live;
}
// The reader's trigger starts at its document top. A scroll readback
// from the animated DOM here would force layout across unrelated chapters.
function queue(e){
 // Snapshot before the GSAP scroll handlers write this frame's film styles.
 if(e?.type==='scroll')y=scrollY;
 else if(e?.type==='resize'||e?.type==='pageshow'||e?.type==='v44:viewport'){height=innerHeight;y=scrollY}
 if(raf)return;
 if(e?.type==='scroll'&&last){
  const track=window.ScrollTrigger?.getById('02c-writing');
  // Only the first 62 units of the manuscript draw marks. Do not read
  // the window after a film or studio style update just to rediscover that.
  if(track&&last==='00.0000false'&&track.animation?.time()>62)return;
  if(track&&last==='1.00001.0000false'&&!track.progress&&y<track.start-height)return;
 }
 raf=requestAnimationFrame(sync)
}
addEventListener('scroll',queue,{capture:true,passive:true});
// Use the same viewport changes as the pinned manuscript. Changing the
// height mid-stroke would redraw the loop with no change in scroll offset.
if(window.v44Viewport)document.addEventListener('v44:viewport',queue);
else addEventListener('resize',queue);
addEventListener('pageshow',queue);
window.ScrollTrigger?.addEventListener('refresh',queue);
new MutationObserver(queue).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
queue();


// Scope the edition's lettering to this instance of the shared directory.
// Other services mount their own shadow trees, including their original CSS.
function setDirectoryType(){
 const root=document.querySelector('#folio-menu')?.shadowRoot;
 if(!root)return;
 const style=document.createElement('style');
 style.textContent=`
  .hub{--paper:#f8fafa;--ink:#090b0d;--blue:#1538d1;font-family:var(--typeface)}
  .hub[data-mode=b]{background:#081923;color:#fff}
  .hub .logotype{font-family:var(--typeface);font-weight:910;letter-spacing:-.067em;gap:.28em}
  .hub .sections em{font-family:var(--typeface);font-weight:550;letter-spacing:-.035em;font-variant-numeric:tabular-nums}
  .hub .sections a,.hub[data-mode=b] .sections a,.hub .read h2{font-family:var(--typeface);font-weight:715;letter-spacing:-.061em}
  .hub .inside{background:var(--paper);color:var(--ink)}
 `;
 root.append(style);
}
if(document.readyState==='complete')setDirectoryType();
else document.addEventListener('DOMContentLoaded',setDirectoryType,{once:true});
