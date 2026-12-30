// Shared by the module home, the file build and the reading bundle.
export const guide={"blog":"현재 블로그 주소와 취급 품목을 알려주세요. 제품 자료와 보유한 사진부터 살펴봅니다.","model-images":"모델명과 색상, 제품 정면과 옆면 사진을 준비해 주세요. 선글라스는 렌즈의 색과 투명도가 보이는 사진도 도움이 됩니다.","hpblog":"블로그 주소와 첫 화면에 연결할 글, 로고와 사진을 알려주세요.","instagram":"계정 주소, 공개할 제품과 사진·영상, 공개 일정을 알려주세요.","place":"현재 지도 링크와 수정할 내용, 매장 외관과 입구 사진을 보내주세요.","daangn":"비즈프로필 주소와 안경원 위치, 알릴 소식과 희망 일정을 알려주세요.","cafe":"제품 자료와 매장 정보, 희망 지역·기간과 검토할 게시판 주소를 알려주세요.","website":"기존 주소와 필요한 메뉴, 보유한 로고·제품 사양·사진을 알려주세요."};
const scope='kotto.V43.';
export function memory(name,value){
 try{if(value!==undefined)sessionStorage.setItem(scope+name,value);return sessionStorage.getItem(scope+name)}catch{return null}
}
const localHome=location.protocol==='file:'&&!document.body.dataset.edition;
const setting=matchMedia('(prefers-reduced-motion:reduce)');
export const quiet=()=>setting.matches||memory('pause')==='1';
// A query parameter belongs to one enquiry, never to a browsing session.
export const contactPath=()=>document.querySelector('[data-inquiry]')?.getAttribute('href') || 'contact.html';
export function bindControls(change){
 const sound=document.getElementById('sound'),motion=document.getElementById('motion');
 let pad,serial=0;
 const sync=()=>{
   change(quiet());
   motion.setAttribute('aria-pressed',String(quiet()));
   motion.setAttribute('aria-label','움직임 줄이기');
   motion.setAttribute('aria-disabled',String(setting.matches));
   motion.title=setting.matches?'기기에서 동작 줄이기 사용 중':quiet()?'움직임 켜기':'움직임 끄기'
 };
 function play(requested){
   const id=++serial;
   const show=on=>{sound.setAttribute('aria-pressed',String(on));sound.title=on?'소리 끄기':'소리 켜기'};
   if(!requested||document.hidden){pad?.pause();show(false);return}
   if(!pad){
     pad=new Audio((localHome?'dist/folio-93/':'')+'pad.mp3');
     pad.loop=true;pad.volume=.105;
   }
   show(true);
   pad.play().catch(()=>{if(serial===id){show(false);sound.title='소리 재생 다시 시도'}})
 }
 const audio=()=>play(memory('sound')==='1');
 sound.hidden=false;sound.onclick=()=>{const on=sound.getAttribute('aria-pressed')!=='true';memory('sound',on?'1':'0');play(on)};
 document.addEventListener('visibilitychange',audio);
 motion.onclick=()=>{if(!setting.matches){memory('pause',quiet()?'0':'1');sync()}};
 setting.addEventListener('change',sync);
 const controls='a,button,summary,input,select,textarea';
 const missing=n=>{if(n instanceof HTMLImageElement&&!n.naturalWidth)n.style.visibility='hidden'};
 document.addEventListener('error',e=>missing(e.target),true);
 for(const image of document.images)if(image.complete)missing(image);
 let lastLink=null,departure=null;
 document.addEventListener('click',e=>{
   const el=e.target.closest?.('a[href],button[data-work]');
   lastLink=el&&!e.metaKey&&!e.ctrlKey&&!el.target&&(!el.hash||el.pathname!==location.pathname)?el:null;
   departure=lastLink?scrollY:null;
 },true);
 function remember(){
   const focus=Array.from(document.querySelectorAll(controls)).indexOf(lastLink||document.activeElement);
   const state={...history.state,kotto:{top:departure??scrollY,focus,pick:document.querySelector('.study,.spread42')?.dataset.choice,open:[...document.querySelectorAll('details')].map(e=>e.open)}};
   try{history.replaceState(state,'')}catch{}
 }
 // Capture the reading position before the animation teardown removes sticky spacing.
 addEventListener('pagehide',()=>{remember();play(false)},{capture:true});
 addEventListener('pageshow',e=>{
   if(e.persisted){sync();audio()}
   departure=null;lastLink=null;const prior=history.state?.kotto;
   if(!prior||(!e.persisted&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'))return;
   document.querySelectorAll('details').forEach((x,i)=>x.open=!!prior.open[i]);
   if(prior.pick)document.dispatchEvent(new CustomEvent('restore-pick',{detail:+prior.pick}));
   requestAnimationFrame(()=>{
     scrollTo({top:prior.top,behavior:'instant'});
     const source=document.querySelectorAll(controls)[prior.focus];
     source?.focus({preventScroll:true});
     if(source?.matches('.compare a,.item'))source.classList.add('returned')
   })
 });
 audio();sync()
}

function makePlates($,hub,reduced){
 const canvas=$('canvas'),paper=$('.plates'),proof=$('.proof');
 const files={0:'../assets/tide.webp',7:'../assets/Ivy.webp',8:'../pair-93/atelier.webp',11:'swell-192.webp',14:'swell-327.webp'};
 const sources={};
 const image=id=>{
   if(!sources[id]){
     const im=new Image;
     im.src=document.getElementById('stock-'+id)?.textContent||files[id];
     sources[id]=im;
   }
   return sources[id]
 };
 let gl,program,loc,tex,history,historyValid=false,failed=false;
 const vertex=`#version 300 es
 out vec2 uv;
 void main(){
   vec2 pos=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
   uv=vec2(pos.x,1.-pos.y);
   gl_Position=vec4(pos*2.-1.,0.,1.);
 }`;
 const frag="#version 300 es\nprecision highp float;\nin vec2 uv;\nout vec4 result;\nuniform sampler2D plate;\nuniform sampler2D lastPlate;\nuniform vec2 frame;\nuniform vec3 touch;\nuniform vec4 cue; // style, work, transition, open folio\nuniform float ratio;\n#define S smoothstep\nfloat hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}\nfloat bell(float x){return exp(-x*x);}\nfloat value(vec3 x){return dot(x,vec3(.23,.69,.08));}\nfloat pulse(vec2 p){\n vec2 i=floor(p),d=fract(p);d=d*d*(3.-2.*d);\n return mix(mix(hash(i),hash(i+vec2(1,0)),d.x),mix(hash(i+vec2(0,1)),hash(i+1.),d.x),d.y);\n}\nfloat rag(vec2 p){return .53*pulse(p*8.)+.26*pulse(p*19.)+.14*pulse(p*57.)+.07*pulse(p*160.);}\nvec2 cover(vec2 p,float a,float r){return p*min(vec2(1),vec2(a/r,r/a));}\nvec3 vista(vec2 p,int n,float grain){\n float a=frame.x/frame.y;\n vec2 anchor=vec2(.5,.46);\n if(n==1)anchor=vec2(.5,.455);\n if(n==2||n==3)anchor=vec2(.5,.605);\n vec2 q=cover(p-.5,a,ratio);\n vec2 halfImage=cover(vec2(.5),a,ratio);\n anchor=clamp(anchor,halfImage,1.-halfImage);\n q+=anchor;\n vec2 light=touch.xy-.5;\n float drift=touch.z;\n q=(q-.5)*.964+.5+.021*light;\n vec2 off=(p-touch.xy)*vec2(a,1.);\n float d=length(off);\n float gate=1.-S(.168,.218,d);\n float scale=.095*drift*gate;\n vec3 color=texture(plate,q-cover(p-touch.xy,a,ratio)*scale).rgb;\n color+=drift*(.094*bell((d-.199)*173.)+.039*bell((d-.191)*42.))*(.4+.59*abs(off.x+off.y)*3.2);\n return mix(vec3(value(color)),color,.95)*vec3(.981,.999,1.024)+.019*grain;\n}\nvoid main(){\n int n=int(cue.y+.1);\n float grain=hash(gl_FragCoord.xy)-.5;\n vec3 color=vista(vec2(uv.x+.235*cue.w,uv.y),n,grain);\n if(cue.z<1.){\n   float u=cue.z*1.94-.47;\n   float diagonal=(1.-uv.x)*.61+uv.y*.39;\n   float paint=S(-.44,.44,u-diagonal+.08*(rag(uv)-.5));\n   color=mix(texture(lastPlate,vec2(uv.x,1.-uv.y)).rgb,color,paint);\n }\n result=vec4(color,1.);\n}\n";
 function link(){
   gl=canvas.getContext('webgl2',{antialias:false,alpha:true,depth:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
   if(!gl)return false;
   program=gl.createProgram();
   for(const [k,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]){
     const shader=gl.createShader(k);gl.shaderSource(shader,src);gl.compileShader(shader);
     gl.attachShader(program,shader);gl.deleteShader(shader)
   }
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getAttachedShaders(program).map(s=>gl.getShaderInfoLog(s)).join(' '));
   gl.useProgram(program);
   loc={};for(const s of ['frame','touch','ratio','cue'])loc[s]=gl.getUniformLocation(program,s);
   tex=new Map();
   for(const [i,key] of ['plate','lastPlate'].entries())gl.uniform1i(gl.getUniformLocation(program,key),i);
   history=texture(1);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   return true
 }
 function texture(i){
   const map=gl.createTexture();bind(map,i);
   for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
   for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR);
   return map
 }
 function bind(t,i){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)}
 function put(im,i){
   if(tex.has(im)){bind(tex.get(im),i);return}
   const map=texture(i);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
   gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   tex.set(im,map)
 }
 function fallback(error){
   if(error)console.warn('Menu artwork:',error.message);
   failed=true;paper.classList.remove('ready')
 }
 let mobile=false,visible=false,ready=false,request=0,timer=0,token=0,then=0,begin=-1,view=0,index=0,back=0,open=0,aspect=1,pixel=0;
 const point=[.5,.5,0],to=point.slice();
 function queue(){if(ready&&visible&&!failed&&!request)request=requestAnimationFrame(draw)}
 function size(){
   const w=hub.clientWidth,h=hub.clientHeight;if(!w||!h)return;
   const density=Math.min(devicePixelRatio,2,Math.sqrt(2073600/(w*h)));
   const width=Math.round(w*density),height=Math.round(h*density);
   if(width!==canvas.width||height!==canvas.height){
     canvas.width=width;canvas.height=height;historyValid=false;begin=-1;
     gl.viewport(0,0,width,height);
   }
   pixel=density
 }
 function draw(now){
   request=0;
   if(!ready||!visible||failed)return;
   const calm=reduced();
   if(!calm&&now-then<15){queue();return}
   const dt=Math.min(46,now-then);then=now;
   let work=false;
   function damp(a,b,ms){
     const v=calm?b:b+(a-b)*Math.exp(-dt/ms);
     if(Math.abs(v-b)<.001)return b;
     work=true;return v
   }
   for(let i=0;i<3;i++)point[i]=damp(point[i],to[i],i===2?120:98);
   back=damp(back,open,92);
   const t=calm||begin===-1?1:Math.min(1,Math.max(0,(now-begin)/530));
   gl.uniform2f(loc.frame,canvas.width,canvas.height);
   gl.uniform3fv(loc.touch,point);
   gl.uniform1f(loc.ratio,aspect);
   gl.uniform4f(loc.cue,view,index,t,back);
   gl.drawArrays(gl.TRIANGLES,0,3);
   historyValid=true;paper.classList.add('ready');
   if(work||t<1)queue()
 }
 const arrangements=[11,7,14,0];
 async function select(k,refresh){
   const v=1,id=(k===1&&hub.clientWidth<=hub.clientHeight)?8:arrangements[k],serial=++token;
   if(!visible)return;
   mobile=hub.clientWidth<=hub.clientHeight;
   const im=image(id);
   proof.style.backgroundImage='url("'+im.src+'")';
   proof.style.backgroundSize='cover';proof.style.backgroundPosition='center';
   if(failed)return;
   try{
     const maps=[im];
     await Promise.all(maps.map(im=>im.complete&&im.naturalWidth?null:im.decode()));
     if(!visible||serial!==token)return;
     if(!program&&!link()){fallback();return}
     size();
     let animate=historyValid&&!reduced()&&!refresh;
     if(animate){
       bind(history,1);
       gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA,0,0,canvas.width,canvas.height,0)
     }
     maps.forEach(put);view=v;index=k;aspect=im.naturalWidth/im.naturalHeight;
     begin=animate?performance.now():-1;
     if(refresh){point[0]=to[0]=.5;point[1]=to[1]=.5;point[2]=to[2]=0}
     ready=true;queue();
   }catch(e){fallback(e)}
 }
 function rest(){
   clearTimeout(timer);to[2]=0;to[0]=to[1]=.5;queue()
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;historyValid=false;paper.classList.remove('ready')});
 canvas.addEventListener('webglcontextrestored',()=>{program=null;failed=false;select(+hub.dataset.current,true)});
 return {
   select,rest,cover:()=>image(8).src,start(){visible=true;open=back=0},
   stop(){visible=ready=historyValid=false;token++;cancelAnimationFrame(request);request=0;clearTimeout(timer)},
   point(x,y){
     if(!visible||reduced()||!ready)return;
     to[0]=x/hub.clientWidth;to[1]=y/hub.clientHeight;to[2]=1;
     clearTimeout(timer);timer=setTimeout(rest,1440);queue()
   },
   resize(){if(ready&&visible&&hub.clientWidth){if(mobile!==(hub.clientWidth<=hub.clientHeight)){select(+hub.dataset.current,true)}else{size();queue()}}},
   align(detail){open=Number(detail);rest()}
 }
}

export function mountDirectory(nav,openMenu,{opener=document.getElementById('menu'),localLabel}={}){

 const host=document.createElement('div');
 host.id='folio-menu';nav.append(host);
 const shadow=host.attachShadow({mode:'open'});
 shadow.innerHTML="<style>:host{display:block;position:absolute;inset:0;text-rendering:optimizeLegibility;isolation:isolate}\n*,*:before,*:after{box-sizing:border-box}\n[hidden]{display:none!important}\n.hub:focus{outline:none}\n.hub{--paper:#ede9df;--ink:#272824;--blue:#183e61;--edge:4.7vw;--rim:clamp(15px,4.8vh,64px);position:relative;isolation:isolate;width:100%;height:100%;overflow:hidden;background:var(--paper);color:var(--ink);font:400 16px/1.6 KText,sans-serif;letter-spacing:-.035em;text-align:left;word-break:keep-all;-webkit-font-smoothing:antialiased}\n.hub[data-mode=b]{background:#17272d;color:#fffdf7}\nbutton,a{color:inherit;text-decoration:none;cursor:pointer;background:none;outline-offset:3px;font:inherit;text-align:left;letter-spacing:inherit;border:none;appearance:none;padding:0;display:inline-flex;align-items:center;flex:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}\nbutton:focus-visible,a:focus-visible,summary:focus-visible{outline:1px solid currentColor}\nsvg{fill:none;stroke:currentColor;stroke-width:1.15;flex:none}\n.head,.foot{display:flex;align-items:center;justify-content:space-between;position:absolute;left:var(--edge);right:var(--edge);z-index:3;pointer-events:none}\n.head>* , .foot>*{pointer-events:auto}\n.head{top:var(--rim);height:40px}\n.logotype svg{width:35px;height:40px;stroke:none}\n.logotype{gap:13px;font:400 22px KLatin,serif;letter-spacing:.174em;line-height:1}\n.dismiss,.exit,.back,.tour,.other a{gap:14px;min-height:44px;font-size:15px;font-weight:500;line-height:1.2}\n.dismiss svg,.exit svg{transition:transform .45s}\n.dismiss:hover svg,.exit:hover svg{transform:rotate(90deg)}\n.foot{bottom:calc(var(--rim) - 4px);height:44px}\n.other{display:flex;align-items:center;gap:32px}.other a{gap:5px}.other a span{display:inline-block;font-size:16px;font-family:Arial,sans-serif;transition:transform .3s}\n.other a:hover span{transform:translate(2px,-2px)}\n.plates,.shade,.proof,canvas,.spread{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n.proof{background-size:cover;background-position:60% 50%}\n.plates.ready .proof{visibility:hidden}\n.plates:not(.ready) canvas{visibility:hidden}\n[data-mode=b] .shade{background:linear-gradient(180deg,rgba(5,19,24,.55),transparent 22%,transparent 46%,rgba(6,17,21,.20) 55%,rgba(3,12,15,.78) 91%,rgba(5,10,11,.85))}\n.sections{position:absolute;pointer-events:auto}\n.sections a{position:relative;display:flex;line-height:1.3;white-space:nowrap;align-items:center;min-height:44px}\n.sections em{font-family:KItalic,serif;font-weight:400;font-style:normal;letter-spacing:.02em;font-variant-numeric:lining-nums}\n.sections b{font-weight:400}\n.sections svg{opacity:0;stroke-width:1.22;transition:transform .48s,opacity .4s}\n.sections a.on svg{opacity:1}\n[data-mode=b] .sections{inset:auto var(--edge) 18%;display:flex;justify-content:space-between;gap:2.5vw;align-items:flex-start}\n[data-mode=b] .sections a{flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:20px;font:400 min(2.52vw,5.3vh)/1.32 KMyeong,serif;letter-spacing:-.066em;padding:0 0 .62em}\n[data-mode=b] .sections em{font-size:.54em}\n[data-mode=b] .sections a:after,[data-mode=b] .sections a:before{content:'';position:absolute;bottom:0;width:100%;height:1px;background:currentColor;opacity:.43}\n[data-mode=b] .sections a:after{transform-origin:0 0;transform:scaleX(0);transition:transform .47s;opacity:1;height:2px}\n[data-mode=b] .sections a.on:after{transform:scaleX(1)}\n[data-mode=b] .sections svg{position:absolute;right:0;top:.07em;width:.95em;height:.5em;transform:translateX(-10px)}\n[data-mode=b] .sections a.on svg{transform:translateX(0)}\n.inside{position:absolute;inset:0 0 0 auto;z-index:5;width:clamp(530px,48%,990px);display:flex;flex-direction:column;background:#f3f0e8;color:#242521;padding:var(--rim) var(--edge) 0;box-shadow:-11vw 0 24vw #070e1524;animation:slide .46s cubic-bezier(.17,.8,.2,1) both}\n.hub.detail .spread,.hub.detail .foot,.hub.detail .head{visibility:hidden}\n.hub.detail .shade{background:linear-gradient(90deg,transparent,#10111322)}\n@keyframes slide{from{opacity:.4;transform:translateX(9%)}to{opacity:1;transform:none}}\n.bar{display:flex;justify-content:space-between;align-items:center;gap:1em;padding-bottom:2.6vh}\n.read{overflow-y:auto;flex:auto;overscroll-behavior:contain;padding:2.5vh 4px 8vh;scrollbar-width:thin}\n.read h2{font:400 clamp(32px,3.65vw,65px)/1.3 KMyeong,serif;letter-spacing:-.075em;margin:0 0 .62em}\n.read p,.read address{font-size:clamp(16px,1.18vw,22px);line-height:1.85;max-width:31em;font-style:normal;margin:.85em 0 1.65em}\nsummary,.read .jump{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;font-size:clamp(18px,1.43vw,26px);letter-spacing:-.046em;min-height:max(51px,6.8vh);gap:10px;width:100%}\nsummary::-webkit-details-marker{display:none}\nsummary:after{content:'+';font-size:1.3em;font-weight:200}\ndetails[open] summary:after{content:'−'}\n.read .jump{border-bottom:1px solid #292b262d}\n.read .jump:after{content:'↗';font:400 20px Arial}\n.read .action{display:inline-flex;margin-top:1.9em;font-size:clamp(16px,1.17vw,19px);border-bottom:1px solid;padding:.44em 0;gap:16px}\n.read .action:after{content:'→';font:400 24px/1 Arial}\n@media(max-aspect-ratio:1/1){\n .hub{--edge:6.1vw;--rim:max(2.75svh,env(safe-area-inset-top))}\n .head{height:34px}.logotype svg{width:26px;height:31px}.logotype{font-size:17px;gap:9px}\n .dismiss,.tour,.exit,.back,.other a{font-size:14px;gap:7px}.dismiss svg{width:21px}.tour svg{width:19px}.other .blog{display:none}\n .foot{bottom:max(1.75svh,env(safe-area-inset-bottom))}.other{gap:0}\n [data-mode=b] .sections{bottom:12.5%;flex-direction:column;gap:0;left:8%;right:8%}\n [data-mode=b] .sections a{flex:none;display:flex;flex-direction:row;align-items:center;height:min(6.87svh,12vw);width:100%;font-size:min(6vw,3.8svh);gap:5.6vw;padding:0}\n [data-mode=b] .sections svg{width:1.5em;height:1em;top:50%;transform:translate(-10px,-50%)}\n [data-mode=b] .sections a.on svg{transform:translate(0,-50%)}\n [data-mode=b] .sections a:after{height:1.4px}\n [data-mode=b] .sections em{font-size:.61em}\n [data-mode=b] .shade{background:linear-gradient(#05101991,transparent 19%,transparent 33%,#051019ad 57%,#060e12db 89%)}\n .inside{width:100%;padding:var(--rim) 7vw 0}\n .read h2{font-size:clamp(30px,7.6vw,43px)}\n}\n@media(max-height:580px) and (orientation:landscape){\n .hub{--rim:10px;--edge:4vw}.head{height:32px}.foot{bottom:4px}\n .logotype{font-size:16px;gap:8px}.logotype svg{width:26px}.dismiss,.other a,.tour{font-size:13px}.other{gap:14px}\n [data-mode=b] .sections{bottom:21%}\n [data-mode=b] .sections a{gap:11px;font-size:2.6vw}\n .inside{width:60%;min-width:395px}\n}\n@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}\n\n[data-mode=b] .sections a{font-size:min(2.94vw,5.2svh)}\n[data-mode=b] .sections{gap:3.35vw}\n@media(max-aspect-ratio:1/1),(max-width:890px){\n}\n@media(max-aspect-ratio:1/1){\n [data-mode=b] .sections{gap:0;bottom:13.7%}\n [data-mode=b] .sections a{height:min(8.18svh,14.62vw);font-size:min(6.48vw,4svh)}\n [data-mode=b] .other{gap:18px}\n [data-mode=b] .other .blog{display:inline-flex}\n}\n@media(orientation:landscape) and (max-height:580px){[data-mode=b] .sections a{font-size:min(3.04vw,5.9vh)}}\n@media(max-width:355px){[data-mode=b] .other{gap:11px}.other a,.tour{font-size:13px}.other a{gap:1px}}\n@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}\n</style><div class=\"hub\" data-mode=\"b\" data-current=\"0\">\n  <div class=\"plates\" aria-hidden=\"true\">\n    <div class=\"proof\"></div>\n    <canvas></canvas>\n  </div>\n  <div class=\"shade\"></div>\n  <div class=\"head\">\n    <button type=\"button\" class=\"logotype\" data-go=\"intro\" aria-label=\"고또마케팅 홈\"><svg viewBox=\"0 0 45 50\" aria-hidden=\"true\">\n      <g fill=\"none\" stroke=\"currentColor\">\n        <ellipse cx=\"21\" cy=\"25\" rx=\"19\" ry=\"22.5\" stroke-width=\"1.35\"/>\n        <path d=\"M15 4v42m1-18L36 5M21 22l14 18q3 4 8 3\" stroke-width=\"1.7\"/>\n        <path d=\"M9 5h13M9 45h13M29 5h12\" stroke-width=\"1.25\"/>\n      </g>\n      <path d=\"M14 4h3v42h-3zM20.5 21l14 17q5 6 10 5-5 3-11-1l-15-18z\" fill=\"currentColor\"/>\n    </svg><span>KOTTO</span></button>\n    <button type=\"button\" class=\"dismiss\" aria-label=\"메뉴 닫기\"><span>닫기</span><svg width=\"26\" height=\"26\" viewBox=\"0 0 26 26\"><path d=\"M3 3l20 20M3 23L23 3\"/></svg></button>\n  </div>\n  <div class=\"spread\">\n    <nav class=\"sections\" aria-label=\"전체 메뉴\"></nav>\n  </div>\n  <div class=\"foot\">\n    <button class=\"tour\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9.5\"/><path d=\"m8.75 15.9 2-5.45 4.7-2.8-2.1 5.5z\"/></svg>홈 둘러보기</button>\n\n    <div class=\"other\"><a class=\"blog\" href=\"https://m.blog.naver.com/kottorai\" target=\"_blank\" rel=\"noopener\">블로그 <span>↗</span></a>\n      <a href=\"https://open.kakao.com/o/sBj11zAf\" target=\"_blank\" rel=\"noopener\">카카오톡 <span>↗</span></a>\n    </div>\n  </div>\n  <aside class=\"inside\" hidden aria-label=\"세부 메뉴\">\n    <div class=\"bar\"><button class=\"back\"><svg width=\"27\" height=\"18\" viewBox=\"0 0 27 18\"><path d=\"M26 9H1m8-8L1 9l8 8\"/></svg>전체 메뉴</button><button class=\"exit\">닫기<svg width=\"21\" height=\"21\" viewBox=\"0 0 26 26\"><path d=\"M3 3l20 20M3 23L23 3\"/></svg></button></div>\n    <div class=\"read\"></div>\n  </aside>\n</div>\n";
 const $=q=>shadow.querySelector(q),all=q=>Array.from(shadow.querySelectorAll(q));
 const hub=$('.hub'),toc=$('.sections'),panel=$('.inside'),copy=$('.read');
 // Keep each page's scene selector and controls in their original dialog.
 // Switch panels without stacking modals or restarting the background film.
 if(localLabel){
   const local=document.createElement('button');
   local.className='local';
   local.textContent=localLabel;
   local.style.cssText='min-height:44px;font:500 clamp(13px,1.1vw,16px) KText,sans-serif;margin-left:auto;margin-right:clamp(12px,3vw,50px);text-decoration:underline;text-underline-offset:5px';
   $('.dismiss').before(local);
   local.addEventListener('click',()=>{
     nav.removeAttribute('data-directory');
     art.stop();
     const first=nav.querySelector('button:not([disabled]),a[href]');
     first?.focus({preventScroll:true});
   });
   nav.addEventListener('close',()=>nav.setAttribute('data-directory',''));
 }
 const link=(id,title,cls='jump')=>'<button class="'+cls+'" data-go="'+id+'">'+title+'</button>';
 const external=(url,label)=>'<a class="jump" href="'+url+'" target="_blank" rel="noopener">'+label+'</a>';
 const destinations=[['intro','첫 화면'],['studio','고또마케팅'],['archive','7,000건의 기록'],['renewal','재계약률'],['optics','안경 이야기'],['services','하는 일'],['contact','광고 문의']];
 const labels=['고또마케팅','하는 일','찾아오시는 길','광고 문의'];
 const names=['about','services','location','contact'];
 const prefix=location.protocol==='file:' && !document.body.dataset.edition?'dist/folio-93/':'';
 const address=k=>prefix+(k==='contact'?contactPath():k+'.html');
 const home=location.protocol==='file:'?'../../KOTTO-V44.html':'index.html';
 // Only the home document has the local scene anchors.
 const onPage=!!document.body.dataset.edition || !document.querySelector('main > #intro');
 const arrow='<svg viewBox="0 0 62 26" aria-hidden="true"><path d="M0 13H60M48 1l12 12-12 12"/></svg>';
 const number=i=>'0'+(i+1);
 function content(){
   return '<h2>홈 둘러보기</h2>'+destinations.map(v=>link(...v)).join('')+external('https://m.blog.naver.com/kottorai','블로그')
 }
 const motion=matchMedia('(prefers-reduced-motion:reduce)');
 let current=Math.max(0,names.indexOf(document.body.dataset.edition)),before=null,open=false,gesture=null;
 const art=makePlates($,hub,()=>motion.matches||document.documentElement.classList.contains('paused'));
 const entries=labels.map((name,i)=>{
   const el=document.createElement('a');el.href=address(names[i]);
   el.innerHTML='<em aria-hidden="true">'+number(i)+'</em><b>'+name+'</b>'+arrow;
   el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')activate(i)});
   el.addEventListener('pointerdown',()=>activate(i));
   el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))activate(i)});
   el.addEventListener('click',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)nav.close()});
   toc.append(el);return el;
 });
 panel.id='contents';
 function activate(i,refresh=false){
   if(!refresh&&i===current)return;
   current=i;hub.dataset.current=String(i);
   entries.forEach((el,k)=>el.classList.toggle('on',i===k));
   art.select(current,refresh);
 }
 function detail(i,el){
   before=el;
   if(i>=0)activate(i);
   el.setAttribute('aria-expanded','true');panel.hidden=false;
   panel.setAttribute('aria-label',labels[i]||'홈 둘러보기');
   copy.innerHTML=content(i);copy.scrollTop=0;
   $('.spread').inert=$('.head').inert=$('.foot').inert=true;hub.classList.add('detail');art.align(true);
   $('.back').focus({preventScroll:true});
 }
 function back(focus=true){
   if(panel.hidden)return;
   hub.classList.remove('detail');panel.hidden=true;$('.spread').inert=$('.head').inert=$('.foot').inert=false;copy.replaceChildren();
   before?.setAttribute('aria-expanded','false');
   art.align(false);
   if(focus)before?.focus({preventScroll:true});
 }
 const move=id=>{
   if(onPage){nav.close();location.assign(id==='contact'?address(id):home+'#'+id);return}
   if(id==='contact'){nav.close();location.assign(address('contact'));return}
   const a=nav.querySelector('a[href="#'+id+'"]');
   if(!a||!document.getElementById(id)){nav.close();location.assign(home+'#'+id);return}
   nav.close();
   if(id==='services')a.click();
   else{
     if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
     document.getElementById(id).scrollIntoView({behavior:'instant',block:'start'});
   }
   requestAnimationFrame(()=>{const n=id==='renewal'?document.querySelector('.renewal-copy'):document.getElementById(id);if(n&&!n.hasAttribute('aria-hidden')){n.tabIndex=-1;n.focus({preventScroll:true})}});
 };
 shadow.addEventListener('click',async e=>{
   const el=e.target.closest('button');if(!el)return;
   if(el.matches('.exit,.dismiss'))nav.close();
   else if(el.matches('.back'))back();
   else if(el.matches('.tour'))detail(-1,el);
   else if(el.dataset.go)move(el.dataset.go);

 });
 nav.addEventListener('cancel',e=>{if(!panel.hidden){e.preventDefault();back()}});
 nav.addEventListener('keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||!panel.hidden)return;
   if(!host.getClientRects().length)return;
   const key=e.key.toLowerCase();
   if(!key.startsWith('arrow'))return;
   e.preventDefault();
   const d=key==='arrowup'||key==='arrowleft'?-1:1;
   const i=(current+d+labels.length)%labels.length;
   activate(i);entries[i].focus({preventScroll:true})
 });
 hub.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&panel.hidden)art.point(e.clientX,e.clientY)},{passive:true});
 hub.addEventListener('pointerleave',()=>art.rest(),{passive:true});
 hub.addEventListener('touchstart',e=>{
   if(!panel.hidden||e.touches.length!==1){gesture=null;return}
   const p=e.touches[0];art.point(p.clientX,p.clientY);
   gesture=e.target.closest('button,a')?null:{x:p.clientX,y:p.clientY,k:current};
 },{passive:true});
 hub.addEventListener('touchmove',e=>{
   if(!panel.hidden||e.touches.length!==1)return;
   const p=e.touches[0];art.point(p.clientX,p.clientY);
   if(gesture){
     const dx=gesture.x-p.clientX,dy=gesture.y-p.clientY;
     const k=Math.trunc((Math.abs(dx)>Math.abs(dy)?dx:dy)/Math.max(63,hub.clientWidth*.2));
     activate((gesture.k+(k%labels.length)+labels.length)%labels.length);
   }else{
     const el=shadow.elementFromPoint(p.clientX,p.clientY)?.closest('.sections a');
     if(el)activate(entries.indexOf(el));
   }
 },{passive:true});
 for(const ev of ['touchcancel','touchend'])hub.addEventListener(ev,()=>{gesture=null;art.rest()},{passive:true});
 hub.addEventListener('click',e=>{if(e.target===hub&&!panel.hidden)back()});
 copy.addEventListener('toggle',e=>{
   if(!e.target.open||e.target.localName!=='details')return;
   const disclosure=e.target;
   requestAnimationFrame(()=>{
     if(!disclosure.isConnected||!disclosure.open)return;
     const r=disclosure.getBoundingClientRect(),frame=copy.getBoundingClientRect();
     const delta=r.top<frame.top?r.top-frame.top:Math.max(0,Math.min(r.top-frame.top,r.bottom-frame.bottom+20));
     if(delta)copy.scrollBy({top:delta,behavior:motion.matches?'instant':'smooth'});
   })
 },true);
 const route=location.hash;
 nav.addEventListener('close',()=>opener?.focus({preventScroll:true}));
 function sync(){
   if(nav.open===open)return;
   open=nav.open;
   if(open){
     entries[names.indexOf('contact')].href=address('contact');
     if(!panel.hidden)back(false);
     hub.classList.remove('detail');art.start();

     activate(current,true);hub.tabIndex=-1;hub.focus({preventScroll:true});
   }else{back(false);art.stop()}
 }
 new MutationObserver(sync).observe(nav,{attributes:true,attributeFilter:['open']});
 new ResizeObserver(()=>art.resize()).observe(hub);
 motion.addEventListener('change',()=>art.resize());
 document.addEventListener('visibilitychange',()=>{if(open&&host.getClientRects().length)document.hidden?art.stop():(art.start(),activate(current,true))});
 function showWork(gate=false){if(gate)memory('gate','1');location.assign(address('services'))}
 if(!onPage&&route==='#work')location.replace(address('services'));
 if(!onPage&&route==='#menu')requestAnimationFrame(openMenu);
 return {showWork,showContact(){location.assign(address('contact'))}}
}
