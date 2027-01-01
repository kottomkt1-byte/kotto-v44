const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
gsap.registerPlugin(ScrollTrigger);
if(window.v44Frame)ScrollTrigger.config({ignoreMobileResize:true});
gsap.ticker.lagSmoothing(1100,145);
const stage=$('.frame'),can=$('#glass'), images=$$('.plate'), motion=$('.motion'),menu=$('#navigation');
const state={p:0,enter:0,ambient:0,dx:0,dy:0};
const motionSystem=matchMedia('(prefers-reduced-motion:reduce)');
const pauseKey='kotto.V43.pause';
function readPause(){
 try{
  // Import the old cafe-only preference once, without overriding the shared switch.
  const value=sessionStorage.getItem(pauseKey);
  if(value!==null)return value==='1';
  const old=sessionStorage.getItem('kotto.V44.prism.pause');
  if(old!==null)sessionStorage.setItem(pauseKey,old);
  return old==='1'
 }catch{return false}
}
let gl,program,locations={},ar=0,step=-1,low=motionSystem.matches||readPause(),ready=false,wide,raf=0;
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
const ramp=(x,s,e)=>smooth((x-s)/(e-s)),mix=(a,b,v)=>a+(b-a)*v;
const targets=[$('#street'),$('#city')];
$('#ticks').setAttribute('d',Array.from({length:21},(_,i)=>'M'+(2+i*5)+' '+(i%5===0?'5v11':'8v5')).join(' '));
function setup(){
 gl=can.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
 if(!gl)return;
 const compile=(kind,src)=>{
  const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;
 };
 program=gl.createProgram();
 gl.attachShader(program,compile(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 xy=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(xy,0.,1.);}'));
 gl.attachShader(program,compile(gl.FRAGMENT_SHADER,$('#fragment').textContent.trim()));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 for(const u of ['res','shotA','shotB','center','radius','slant','turn','flip','reveal','fade','shine','a','b'])locations[u]=gl.getUniformLocation(program,u);
 images.forEach((im,i)=>{
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.uniform1i(i?locations.b:locations.a,i);
 });
 ready=true;
}
// Reuse the two camera crops on devices with WebGL disabled or a lost GL context.
let paperLens;
const shots=[];
function flatGlass(p,cx,cy,rad,turn,slant,open){
 if(!paperLens){
  paperLens=document.createElement('canvas');
  paperLens.style.visibility='visible';can.after(paperLens)
 }
 paperLens.hidden=false;
 const W=can.width,H=can.height;
 if(paperLens.width!==W||paperLens.height!==H){paperLens.width=W;paperLens.height=H}
 const g=paperLens.getContext('2d');
 const x=cx*W,y=cy*H,r=rad*H,rw=r*(Math.abs(Math.cos(turn))+.034*Math.abs(Math.sin(turn)));
 const sky='#11151a',fade=ramp(p,.72,.938),opacity=1-ramp(open,.78,1);
 function draw(i,a){
  const box=shots[i];if(a<.001||!box||!images[i].naturalWidth)return;
  g.save();g.globalAlpha*=a;g.fillStyle=sky;g.fillRect(0,0,W,H);
  g.drawImage(images[i],-box.x*W*box.ww,-box.y*H*box.hh,W*box.ww,H*box.hh);
  if(!wide){
   const top=-box.y*H*box.hh;
   const fog=g.createLinearGradient(0,top+H*.128,0,top+H*.36);
   fog.addColorStop(0,sky);fog.addColorStop(1,'#11151a00');g.fillStyle=fog;g.fillRect(0,0,W,H)
  }
  g.restore()
 }
 g.fillStyle=sky;g.fillRect(0,0,W,H);
 draw(0,1);draw(1,fade);
 function shade(x1,y1,x2,y2,a){
  const grad=g.createLinearGradient(x1,y1,x2,y2);
  grad.addColorStop(0,'#0b1016');grad.addColorStop(1,'#0b101600');g.save();
  g.globalAlpha=a;g.fillStyle=grad;g.fillRect(0,0,W,H);g.restore()
 }
 if(wide){shade(W*.28,0,W*.65,0,.78*(1-fade));shade(W*.79,0,W*.414,0,.79*fade)}
 shade(0,0,0,H*.3,.61);shade(0,H,0,H*.74,.64);
 if(opacity<=0)return;
 const shape=new Path2D();shape.ellipse(x,y,rw,r,slant,0,Math.PI*2);
 g.save();g.globalAlpha=opacity;
 g.save();g.clip(shape);
 const z=1+.17*(1-open);
 g.translate(x*(1-z),y*(1-z));g.scale(z,z);
 draw(p<.444?0:1,1);g.restore();
 const edge=g.createLinearGradient(x-r,y-r,x+r,y+r);
 for(const [t,v] of [[0,'#141f2a'],[.16,'#eaf6ff'],[.23,'#384757'],[.52,'#b1afaa'],[.68,'#34404c'],[.86,'#fce8bb'],[1,'#6a6557']])edge.addColorStop(t,v);
 for(const [a,w,col] of [[.82, .022, '#121721'],[.94,.015,edge],[.82,.006,'#253038'],[1,.0023,edge]]){
  g.globalAlpha=opacity*a;g.lineWidth=Math.max(.88,w*r);g.strokeStyle=col;g.stroke(shape)
 }
 g.clip(shape);
 const aim=x+r*(Math.sin(turn*1.62)*1.6-.8);
 const beam=g.createLinearGradient(aim-r*.47,y-r*.28,aim+r*.47,y+r*.28);
 beam.addColorStop(0,'#cce6ff00');beam.addColorStop(.48,'#cce6ff11');beam.addColorStop(.51,'#edf5ff33');beam.addColorStop(1,'#cce6ff00');
 g.fillStyle=beam;g.fillRect(0,0,W,H);g.restore()
}
// Keep the visible canvas stable through a swipe and browser toolbar changes.
// Only the lens shader uses the smaller buffer. Text stays at native resolution.
let scratch=null,restoreGlass=0,travel=false;
function prepareGlass(w,h){
 if(!ready)return;
 if(scratch){
  gl.deleteFramebuffer(scratch.frame);
  gl.deleteRenderbuffer(scratch.color);
  scratch=null;
 }
 const ext=gl.getExtension('WEBGL_debug_renderer_info');
 const software=ext&&/swiftshader|llvmpipe|basic render/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
 const pixels=software?175000:wide?790000:450000;
 const scale=Math.sqrt(pixels/(w*h));
 if(scale>=1)return;
 const width=Math.round(w*scale),height=Math.round(h*scale);
 const frame=gl.createFramebuffer(),color=gl.createRenderbuffer();
 gl.bindFramebuffer(gl.FRAMEBUFFER,frame);
 gl.bindRenderbuffer(gl.RENDERBUFFER,color);
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,width,height);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,color);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE){
  scratch={frame,color,width,height};
 }else{
  gl.deleteFramebuffer(frame);
  gl.deleteRenderbuffer(color);
 }
 gl.bindRenderbuffer(gl.RENDERBUFFER,null);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
function compose(){
 const w=stage.clientWidth,h=stage.clientHeight;
 ar=w/h;wide=ar>1;
 const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(2950000/(w*h)));
 const width=Math.round(w*ratio),height=Math.round(h*ratio);
 if(can.width!==width)can.width=width;
 if(can.height!==height)can.height=height;
 prepareGlass(width,height);
 for(let i=0;i<2;i++){
  const img=images[i],k=img.naturalWidth/img.naturalHeight;
  const hh=wide?Math.max(1,ar/k):i?.60:.846,ww=hh*k/ar;
  const objx=i?.339:.769,objy=i?.565:.633;
  const cx=wide?(i?.34:.771):(i?.454:.526),cy=wide?(i?.55:.612):(i?.775:.703);
  const x=clamp(objx-cx/ww,0,1-1/ww);
  const y=wide?clamp(objy-cy/hh,0,1-1/hh):objy-cy/hh;
  shots[i]={x,y,ww,hh};
  if(ready)gl.uniform4f(i?locations.shotB:locations.shotA,1/ww,1/hh,x,y);
 }
 render();
}
function turnPage(p){
 if(p===step)return;
 step=p;targets.forEach((s,i)=>s.setAttribute('aria-hidden',String(p!==i)));
}
const visible=(el,t)=>{el.style.opacity=t;el.style.visibility=t>.002?'visible':'hidden'};
function render(){
 const p=low?Number(state.p>=.5):clamp(state.p),e=low?1:state.enter;

 const d=wide?Math.min(.340,ar*.222):Math.min(ar*.403,.221);
 const dir=ramp(p,.19,.735);
 const follow=(1-ramp(p,0,.16))*(wide?1:0);
 const posX=mix(wide?.755:.526,wide?.343:.46,dir)+state.dx*.010*follow;
 const posY=mix(wide?.597:.697,wide?.555:.764,dir)+state.dy*.013*follow;

 let turn=mix(1.43,.29,e)+.066*Math.sin(Math.PI*e);
 turn+=1.2807963*ramp(p,.096,.44)+1.5707963*ramp(p,.44,.83)-state.dx*.052*(1.-ramp(p,0,.16));
 let rad=d*(1+.14*(1-e)+.16*ramp(p,.15,.48));
 const open=ramp(p,.515,1);
 rad=mix(rad,Math.hypot(ar*.74,wide?.66:.84),Math.pow(open,2.37));
 const slant=mix(-.34,-.52,e)+state.dy*.071*follow+.64*dir;
 if(!ready){flatGlass(p,posX,posY,rad,turn,slant,open);return}
 if(paperLens)paperLens.hidden=true;
 const one=(id,num)=>gl.uniform1f(locations[id],num);
 gl.uniform2f(locations.center,posX,posY);one('radius',rad);
 one('slant',slant);
 one('turn',turn);
 one('flip',ramp(p,.72,.938));
 one('reveal',open);
 one('fade',ramp(p,.427,.461));
 one('shine',state.ambient+(state.dy*.64+state.dx*.49)*follow+p*4.6);
 const target=travel&&!low&&scratch;
 const {width,height}=target||can;
 if(target)gl.bindFramebuffer(gl.FRAMEBUFFER,target.frame);
 gl.viewport(0,0,width,height);
 gl.uniform2f(locations.res,width,height);
 gl.drawArrays(gl.TRIANGLES,0,3);
 if(target){
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
  gl.blitFramebuffer(0,0,width,height,0,0,can.width,can.height,gl.COLOR_BUFFER_BIT,gl.LINEAR);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
 }
}
function invalidate(){
 if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()});
}
const enter=gsap.timeline({paused:true,onUpdate:invalidate});
enter.addLabel('surface',0)
.to(state,{enter:1,duration:1.92,ease:'power3.out'},'surface')
.to(state,{ambient:1,duration:2.2,ease:'sine.inOut'},'surface')
.add(typography.opening.paused(false),'surface');
const film=gsap.timeline({paused:true,onUpdate:invalidate});
film.to(state,{p:1,duration:1,ease:'none'},0);
function progress(p){
 if(scratch&&p!==state.p&&!low){
  travel=true;
  clearTimeout(restoreGlass);
  restoreGlass=setTimeout(()=>{
   travel=false;
   render();
  },300);
 }
 film.progress(p);if(p>.025&&enter.progress()<1)enter.progress(1);
}
const maxScroll=()=>stage.offsetHeight;
// Keep the eye on the new view at 68.5% before expanding the second face.
function pageTurn(t){
 const ease=v=>.5-.5*Math.cos(Math.PI*v);
 return t<.60 ? .685*ease(t/.60) : .685+.315*ease((t-.60)/.40);
}
let move;
function interrupt(){move?.kill();move=null;stage.style.opacity=''}
addEventListener('wheel',interrupt,{passive:true});
addEventListener('touchstart',interrupt,{passive:true});
const navButton=$('#nav');
function openMenu(){
 interrupt();
 if(!menu.open)menu.showModal();
}
navButton.onclick=openMenu;
// Some touch browsers suppress the first synthetic click after a horizontal flick.
// Handle only a stationary fingertip on the menu. Leave swipes and keyboard activation intact.
let tapStart;
navButton.addEventListener('touchstart',e=>{
 tapStart=e.touches.length===1?e.touches[0]:null;
},{passive:true});
navButton.addEventListener('touchend',e=>{
 const start=tapStart,end=e.changedTouches[0];
 tapStart=null;
 if(!start||e.touches.length||Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)>9)return;
 if(e.cancelable)e.preventDefault();
 openMenu();
},{passive:false});
$('#navigation .dismiss').onclick=()=>menu.close();
menu.onclick=e=>{if(e.target===menu)menu.close()};
function reduce(enabled){
 low=enabled;
 document.documentElement.classList.toggle('paused',low);
 for(const t of [motion,$('.preference')]){
  t.setAttribute('aria-pressed',String(low));
  t.setAttribute('aria-disabled',String(motionSystem.matches));
  t.setAttribute('aria-label',motionSystem.matches?'기기 설정에 따라 동작 줄임':low?'움직임 켜기':'움직임 줄이기');
 }
 $('.preference').textContent=motion.getAttribute('aria-label');
 if(low){
  interrupt();qx.tween.pause();qy.tween.pause();
  state.dx=state.dy=0;enter.progress(1);progress(clamp(scrollY/maxScroll()));
 }
 invalidate();
 document.dispatchEvent(new Event('motionchange'));
}
motion.onclick=$('.preference').onclick=()=>{
 if(motionSystem.matches)return;
 reduce(!low);
 try{sessionStorage.setItem(pauseKey,low?'1':'0')}catch{}
};
motionSystem.addEventListener('change',()=>reduce(motionSystem.matches||readPause()));
addEventListener('pageshow',e=>{
 if(!e.persisted)return;
 const paused=motionSystem.matches||readPause();
 if(low!==paused)reduce(paused);
});
const qx=gsap.quickTo(state,'dx',{duration:.86,ease:'power2.out',onUpdate:invalidate});
const qy=gsap.quickTo(state,'dy',{duration:.86,ease:'power2.out',onUpdate:invalidate});
window.addEventListener('pointermove',ev=>{
 if(low||state.p>.055||ev.pointerType!=='mouse'||document.querySelector('dialog[open]')||!ready)return;
 qx(ev.clientX/innerWidth*2-1);qy(ev.clientY/innerHeight*2-1)
},{passive:true});
can.addEventListener('webglcontextlost',ev=>{
 ev.preventDefault();scratch=null;ready=false;document.documentElement.classList.remove('gl');render();
});
can.addEventListener('webglcontextrestored',()=>{start()});
function start(){
 try{setup()}catch(err){console.warn(err);ready=false}
 compose();document.documentElement.classList.toggle('gl',ready);
 document.documentElement.classList.remove('waiting');
 progress(clamp(scrollY/maxScroll()));
 if(low)reduce(true);
 else if(!$('dialog[open]'))enter.play();
 window.stageReady=true;
}

Promise.all([document.fonts.ready,...images.map(im=>im.decode())]).then(start).catch(err=>{document.documentElement.classList.remove('waiting');console.warn(err);enter.progress(1);compose();window.stageReady=true});
