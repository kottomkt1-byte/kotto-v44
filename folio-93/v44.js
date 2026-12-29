(()=>{var pe="kotto.V43.";function C(e,n){try{return n!==void 0&&sessionStorage.setItem(pe+e,n),sessionStorage.getItem(pe+e)}catch{return null}}var Te=location.protocol==="file:"&&!document.body.dataset.edition,$=matchMedia("(prefers-reduced-motion:reduce)"),j=()=>$.matches||C("pause")==="1",Ae=()=>document.querySelector("[data-inquiry]")?.getAttribute("href")||"contact.html";function ue(e){let n=document.getElementById("sound"),i=document.getElementById("motion"),a,s=0,l=()=>{e(j()),i.setAttribute("aria-pressed",String(j())),i.setAttribute("aria-label","\uC6C0\uC9C1\uC784 \uC904\uC774\uAE30"),i.setAttribute("aria-disabled",String($.matches)),i.title=$.matches?"\uAE30\uAE30\uC5D0\uC11C \uB3D9\uC791 \uC904\uC774\uAE30 \uC0AC\uC6A9 \uC911":j()?"\uC6C0\uC9C1\uC784 \uCF1C\uAE30":"\uC6C0\uC9C1\uC784 \uB044\uAE30"};function c(d){let v=++s,w=L=>{n.setAttribute("aria-pressed",String(L)),n.title=L?"\uC18C\uB9AC \uB044\uAE30":"\uC18C\uB9AC \uCF1C\uAE30"};if(!d||document.hidden){a?.pause(),w(!1);return}a||(a=new Audio((Te?"dist/folio-93/":"")+"pad.mp3"),a.loop=!0,a.volume=.105),w(!0),a.play().catch(()=>{s===v&&(w(!1),n.title="\uC18C\uB9AC \uC7AC\uC0DD \uB2E4\uC2DC \uC2DC\uB3C4")})}let h=()=>c(C("sound")==="1");n.hidden=!1,n.onclick=()=>{let d=n.getAttribute("aria-pressed")!=="true";C("sound",d?"1":"0"),c(d)},document.addEventListener("visibilitychange",h),i.onclick=()=>{$.matches||(C("pause",j()?"0":"1"),l())},$.addEventListener("change",l);let f="a,button,summary,input,select,textarea",t=d=>{d instanceof HTMLImageElement&&!d.naturalWidth&&(d.style.visibility="hidden")};document.addEventListener("error",d=>t(d.target),!0);for(let d of document.images)d.complete&&t(d);let m=null,b=null;document.addEventListener("click",d=>{let v=d.target.closest?.("a[href],button[data-work]");m=v&&!d.metaKey&&!d.ctrlKey&&!v.target&&(!v.hash||v.pathname!==location.pathname)?v:null,b=m?scrollY:null},!0);function g(){let d=Array.from(document.querySelectorAll(f)).indexOf(m||document.activeElement),v={...history.state,kotto:{top:b??scrollY,focus:d,pick:document.querySelector(".study,.spread42")?.dataset.choice,open:[...document.querySelectorAll("details")].map(w=>w.open)}};try{history.replaceState(v,"")}catch{}}addEventListener("pagehide",()=>{g(),c(!1)},{capture:!0}),addEventListener("pageshow",d=>{d.persisted&&(l(),h()),b=null,m=null;let v=history.state?.kotto;!v||!d.persisted&&performance.getEntriesByType("navigation")[0]?.type!=="back_forward"||(document.querySelectorAll("details").forEach((w,L)=>w.open=!!v.open[L]),v.pick&&document.dispatchEvent(new CustomEvent("restore-pick",{detail:+v.pick})),requestAnimationFrame(()=>{scrollTo({top:v.top,behavior:"instant"});let w=document.querySelectorAll(f)[v.focus];w?.focus({preventScroll:!0}),w?.matches(".compare a,.item")&&w.classList.add("returned")}))}),h(),l()}function Se(e,n,i){let a=e("canvas"),s=e(".plates"),l=e(".proof"),c={0:"../assets/tide.webp",7:"../assets/Ivy.webp",8:"../pair-93/atelier.webp",11:"swell-192.webp",14:"swell-327.webp"},h={},f=p=>{if(!h[p]){let x=new Image;x.src=document.getElementById("stock-"+p)?.textContent||c[p],h[p]=x}return h[p]},t,m,b,g,d,v=!1,w=!1,L=`#version 300 es
 out vec2 uv;
 void main(){
   vec2 pos=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
   uv=vec2(pos.x,1.-pos.y);
   gl_Position=vec4(pos*2.-1.,0.,1.);
 }`,V=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 result;
uniform sampler2D plate;
uniform sampler2D lastPlate;
uniform vec2 frame;
uniform vec3 touch;
uniform vec4 cue; // style, work, transition, open folio
uniform float ratio;
#define S smoothstep
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float bell(float x){return exp(-x*x);}
float value(vec3 x){return dot(x,vec3(.23,.69,.08));}
float pulse(vec2 p){
 vec2 i=floor(p),d=fract(p);d=d*d*(3.-2.*d);
 return mix(mix(hash(i),hash(i+vec2(1,0)),d.x),mix(hash(i+vec2(0,1)),hash(i+1.),d.x),d.y);
}
float rag(vec2 p){return .53*pulse(p*8.)+.26*pulse(p*19.)+.14*pulse(p*57.)+.07*pulse(p*160.);}
vec2 cover(vec2 p,float a,float r){return p*min(vec2(1),vec2(a/r,r/a));}
vec3 vista(vec2 p,int n,float grain){
 float a=frame.x/frame.y;
 vec2 anchor=vec2(.5,.46);
 if(n==1)anchor=vec2(.5,.455);
 if(n==2||n==3)anchor=vec2(.5,.605);
 vec2 q=cover(p-.5,a,ratio);
 vec2 halfImage=cover(vec2(.5),a,ratio);
 anchor=clamp(anchor,halfImage,1.-halfImage);
 q+=anchor;
 vec2 light=touch.xy-.5;
 float drift=touch.z;
 q=(q-.5)*.964+.5+.021*light;
 vec2 off=(p-touch.xy)*vec2(a,1.);
 float d=length(off);
 float gate=1.-S(.168,.218,d);
 float scale=.095*drift*gate;
 vec3 color=texture(plate,q-cover(p-touch.xy,a,ratio)*scale).rgb;
 color+=drift*(.094*bell((d-.199)*173.)+.039*bell((d-.191)*42.))*(.4+.59*abs(off.x+off.y)*3.2);
 return mix(vec3(value(color)),color,.95)*vec3(.981,.999,1.024)+.019*grain;
}
void main(){
 int n=int(cue.y+.1);
 float grain=hash(gl_FragCoord.xy)-.5;
 vec3 color=vista(vec2(uv.x+.235*cue.w,uv.y),n,grain);
 if(cue.z<1.){
   float u=cue.z*1.94-.47;
   float diagonal=(1.-uv.x)*.61+uv.y*.39;
   float paint=S(-.44,.44,u-diagonal+.08*(rag(uv)-.5));
   color=mix(texture(lastPlate,vec2(uv.x,1.-uv.y)).rgb,color,paint);
 }
 result=vec4(color,1.);
}
`;function K(){if(t=a.getContext("webgl2",{antialias:!1,alpha:!0,depth:!1,preserveDrawingBuffer:!0,powerPreference:"low-power"}),!t)return!1;m=t.createProgram();for(let[p,x]of[[t.VERTEX_SHADER,L],[t.FRAGMENT_SHADER,V]]){let T=t.createShader(p);t.shaderSource(T,x),t.compileShader(T),t.attachShader(m,T),t.deleteShader(T)}if(t.linkProgram(m),!t.getProgramParameter(m,t.LINK_STATUS))throw Error(t.getAttachedShaders(m).map(p=>t.getShaderInfoLog(p)).join(" "));t.useProgram(m),b={};for(let p of["frame","touch","ratio","cue"])b[p]=t.getUniformLocation(m,p);g=new Map;for(let[p,x]of["plate","lastPlate"].entries())t.uniform1i(t.getUniformLocation(m,x),p);return d=O(1),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,null),!0}function O(p){let x=t.createTexture();R(x,p);for(let T of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,T,t.CLAMP_TO_EDGE);for(let T of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,T,t.LINEAR);return x}function R(p,x){t.activeTexture(t.TEXTURE0+x),t.bindTexture(t.TEXTURE_2D,p)}function Z(p,x){if(g.has(p)){R(g.get(p),x);return}let T=O(x);t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,p),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),g.set(p,T)}function D(p){p&&console.warn("Menu artwork:",p.message),w=!0,s.classList.remove("ready")}let q=!1,I=!1,_=!1,A=0,M=0,U=0,S=0,Y=-1,B=0,te=0,F=0,J=0,ne=1,o=0,r=[.5,.5,0],u=r.slice();function y(){_&&I&&!w&&!A&&(A=requestAnimationFrame(Le))}function N(){let p=n.clientWidth,x=n.clientHeight;if(!p||!x)return;let T=Math.min(devicePixelRatio,2,Math.sqrt(2073600/(p*x))),P=Math.round(p*T),X=Math.round(x*T);(P!==a.width||X!==a.height)&&(a.width=P,a.height=X,v=!1,Y=-1,t.viewport(0,0,P,X)),o=T}function Le(p){if(A=0,!_||!I||w)return;let x=i();if(!x&&p-S<15){y();return}let T=Math.min(46,p-S);S=p;let P=!1;function X(z,H,Q){let de=x?H:H+(z-H)*Math.exp(-T/Q);return Math.abs(de-H)<.001?H:(P=!0,de)}for(let z=0;z<3;z++)r[z]=X(r[z],u[z],z===2?120:98);F=X(F,J,92);let W=x||Y===-1?1:Math.min(1,Math.max(0,(p-Y)/530));t.uniform2f(b.frame,a.width,a.height),t.uniform3fv(b.touch,r),t.uniform1f(b.ratio,ne),t.uniform4f(b.cue,B,te,W,F),t.drawArrays(t.TRIANGLES,0,3),v=!0,s.classList.add("ready"),(P||W<1)&&y()}let Me=[11,7,14,0];async function ae(p,x){let P=p===1&&n.clientWidth<=n.clientHeight?8:Me[p],X=++U;if(!I)return;q=n.clientWidth<=n.clientHeight;let W=f(P);if(l.style.backgroundImage='url("'+W.src+'")',l.style.backgroundSize="cover",l.style.backgroundPosition="center",!w)try{let z=[W];if(await Promise.all(z.map(Q=>Q.complete&&Q.naturalWidth?null:Q.decode())),!I||X!==U)return;if(!m&&!K()){D();return}N();let H=v&&!i()&&!x;H&&(R(d,1),t.copyTexImage2D(t.TEXTURE_2D,0,t.RGBA,0,0,a.width,a.height,0)),z.forEach(Z),B=1,te=p,ne=W.naturalWidth/W.naturalHeight,Y=H?performance.now():-1,x&&(r[0]=u[0]=.5,r[1]=u[1]=.5,r[2]=u[2]=0),_=!0,y()}catch(z){D(z)}}function ie(){clearTimeout(M),u[2]=0,u[0]=u[1]=.5,y()}return a.addEventListener("webglcontextlost",p=>{p.preventDefault(),_=!1,v=!1,s.classList.remove("ready")}),a.addEventListener("webglcontextrestored",()=>{m=null,w=!1,ae(+n.dataset.current,!0)}),{select:ae,rest:ie,cover:()=>f(8).src,start(){I=!0,J=F=0},stop(){I=_=v=!1,U++,cancelAnimationFrame(A),A=0,clearTimeout(M)},point(p,x){!I||i()||!_||(u[0]=p/n.clientWidth,u[1]=x/n.clientHeight,u[2]=1,clearTimeout(M),M=setTimeout(ie,1440),y())},resize(){_&&I&&n.clientWidth&&(q!==n.clientWidth<=n.clientHeight?ae(+n.dataset.current,!0):(N(),y()))},align(p){J=Number(p),ie()}}}function me(e,n){let i=document.createElement("div");i.id="folio-menu",e.append(i);let a=i.attachShadow({mode:"open"});a.innerHTML=`<style>:host{display:block;position:absolute;inset:0;text-rendering:optimizeLegibility;isolation:isolate}
*,*:before,*:after{box-sizing:border-box}
[hidden]{display:none!important}
.hub:focus{outline:none}
.hub{--paper:#ede9df;--ink:#272824;--blue:#183e61;--edge:4.7vw;--rim:clamp(15px,4.8vh,64px);position:relative;isolation:isolate;width:100%;height:100%;overflow:hidden;background:var(--paper);color:var(--ink);font:400 16px/1.6 KText,sans-serif;letter-spacing:-.035em;text-align:left;word-break:keep-all;-webkit-font-smoothing:antialiased}
.hub[data-mode=b]{background:#17272d;color:#fffdf7}
button,a{color:inherit;text-decoration:none;cursor:pointer;background:none;outline-offset:3px;font:inherit;text-align:left;letter-spacing:inherit;border:none;appearance:none;padding:0;display:inline-flex;align-items:center;flex:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
button:focus-visible,a:focus-visible,summary:focus-visible{outline:1px solid currentColor}
svg{fill:none;stroke:currentColor;stroke-width:1.15;flex:none}
.head,.foot{display:flex;align-items:center;justify-content:space-between;position:absolute;left:var(--edge);right:var(--edge);z-index:3;pointer-events:none}
.head>* , .foot>*{pointer-events:auto}
.head{top:var(--rim);height:40px}
.logotype svg{width:35px;height:40px;stroke:none}
.logotype{gap:13px;font:400 22px KLatin,serif;letter-spacing:.174em;line-height:1}
.dismiss,.exit,.back,.tour,.other a{gap:14px;min-height:44px;font-size:15px;font-weight:500;line-height:1.2}
.dismiss svg,.exit svg{transition:transform .45s}
.dismiss:hover svg,.exit:hover svg{transform:rotate(90deg)}
.foot{bottom:calc(var(--rim) - 4px);height:44px}
.other{display:flex;align-items:center;gap:32px}.other a{gap:5px}.other a span{display:inline-block;font-size:16px;font-family:Arial,sans-serif;transition:transform .3s}
.other a:hover span{transform:translate(2px,-2px)}
.plates,.shade,.proof,canvas,.spread{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.proof{background-size:cover;background-position:60% 50%}
.plates.ready .proof{visibility:hidden}
.plates:not(.ready) canvas{visibility:hidden}
[data-mode=b] .shade{background:linear-gradient(180deg,rgba(5,19,24,.55),transparent 22%,transparent 46%,rgba(6,17,21,.20) 55%,rgba(3,12,15,.78) 91%,rgba(5,10,11,.85))}
.sections{position:absolute;pointer-events:auto}
.sections a{position:relative;display:flex;line-height:1.3;white-space:nowrap;align-items:center;min-height:44px}
.sections em{font-family:KItalic,serif;font-weight:400;font-style:normal;letter-spacing:.02em;font-variant-numeric:lining-nums}
.sections b{font-weight:400}
.sections svg{opacity:0;stroke-width:1.22;transition:transform .48s,opacity .4s}
.sections a.on svg{opacity:1}
[data-mode=b] .sections{inset:auto var(--edge) 18%;display:flex;justify-content:space-between;gap:2.5vw;align-items:flex-start}
[data-mode=b] .sections a{flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:20px;font:400 min(2.52vw,5.3vh)/1.32 KMyeong,serif;letter-spacing:-.066em;padding:0 0 .62em}
[data-mode=b] .sections em{font-size:.54em}
[data-mode=b] .sections a:after,[data-mode=b] .sections a:before{content:'';position:absolute;bottom:0;width:100%;height:1px;background:currentColor;opacity:.43}
[data-mode=b] .sections a:after{transform-origin:0 0;transform:scaleX(0);transition:transform .47s;opacity:1;height:2px}
[data-mode=b] .sections a.on:after{transform:scaleX(1)}
[data-mode=b] .sections svg{position:absolute;right:0;top:.07em;width:.95em;height:.5em;transform:translateX(-10px)}
[data-mode=b] .sections a.on svg{transform:translateX(0)}
.inside{position:absolute;inset:0 0 0 auto;z-index:5;width:clamp(530px,48%,990px);display:flex;flex-direction:column;background:#f3f0e8;color:#242521;padding:var(--rim) var(--edge) 0;box-shadow:-11vw 0 24vw #070e1524;animation:slide .46s cubic-bezier(.17,.8,.2,1) both}
.hub.detail .spread,.hub.detail .foot,.hub.detail .head{visibility:hidden}
.hub.detail .shade{background:linear-gradient(90deg,transparent,#10111322)}
@keyframes slide{from{opacity:.4;transform:translateX(9%)}to{opacity:1;transform:none}}
.bar{display:flex;justify-content:space-between;align-items:center;gap:1em;padding-bottom:2.6vh}
.read{overflow-y:auto;flex:auto;overscroll-behavior:contain;padding:2.5vh 4px 8vh;scrollbar-width:thin}
.read h2{font:400 clamp(32px,3.65vw,65px)/1.3 KMyeong,serif;letter-spacing:-.075em;margin:0 0 .62em}
.read p,.read address{font-size:clamp(16px,1.18vw,22px);line-height:1.85;max-width:31em;font-style:normal;margin:.85em 0 1.65em}
summary,.read .jump{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;font-size:clamp(18px,1.43vw,26px);letter-spacing:-.046em;min-height:max(51px,6.8vh);gap:10px;width:100%}
summary::-webkit-details-marker{display:none}
summary:after{content:'+';font-size:1.3em;font-weight:200}
details[open] summary:after{content:'\u2212'}
.read .jump{border-bottom:1px solid #292b262d}
.read .jump:after{content:'\u2197';font:400 20px Arial}
.read .action{display:inline-flex;margin-top:1.9em;font-size:clamp(16px,1.17vw,19px);border-bottom:1px solid;padding:.44em 0;gap:16px}
.read .action:after{content:'\u2192';font:400 24px/1 Arial}
@media(max-aspect-ratio:1/1){
 .hub{--edge:6.1vw;--rim:max(2.75svh,env(safe-area-inset-top))}
 .head{height:34px}.logotype svg{width:26px;height:31px}.logotype{font-size:17px;gap:9px}
 .dismiss,.tour,.exit,.back,.other a{font-size:14px;gap:7px}.dismiss svg{width:21px}.tour svg{width:19px}.other .blog{display:none}
 .foot{bottom:max(1.75svh,env(safe-area-inset-bottom))}.other{gap:0}
 [data-mode=b] .sections{bottom:12.5%;flex-direction:column;gap:0;left:8%;right:8%}
 [data-mode=b] .sections a{flex:none;display:flex;flex-direction:row;align-items:center;height:min(6.87svh,12vw);width:100%;font-size:min(6vw,3.8svh);gap:5.6vw;padding:0}
 [data-mode=b] .sections svg{width:1.5em;height:1em;top:50%;transform:translate(-10px,-50%)}
 [data-mode=b] .sections a.on svg{transform:translate(0,-50%)}
 [data-mode=b] .sections a:after{height:1.4px}
 [data-mode=b] .sections em{font-size:.61em}
 [data-mode=b] .shade{background:linear-gradient(#05101991,transparent 19%,transparent 33%,#051019ad 57%,#060e12db 89%)}
 .inside{width:100%;padding:var(--rim) 7vw 0}
 .read h2{font-size:clamp(30px,7.6vw,43px)}
}
@media(max-height:580px) and (orientation:landscape){
 .hub{--rim:10px;--edge:4vw}.head{height:32px}.foot{bottom:4px}
 .logotype{font-size:16px;gap:8px}.logotype svg{width:26px}.dismiss,.other a,.tour{font-size:13px}.other{gap:14px}
 [data-mode=b] .sections{bottom:21%}
 [data-mode=b] .sections a{gap:11px;font-size:2.6vw}
 .inside{width:60%;min-width:395px}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}

[data-mode=b] .sections a{font-size:min(2.94vw,5.2svh)}
[data-mode=b] .sections{gap:3.35vw}
@media(max-aspect-ratio:1/1),(max-width:890px){
}
@media(max-aspect-ratio:1/1){
 [data-mode=b] .sections{gap:0;bottom:13.7%}
 [data-mode=b] .sections a{height:min(8.18svh,14.62vw);font-size:min(6.48vw,4svh)}
 [data-mode=b] .other{gap:18px}
 [data-mode=b] .other .blog{display:inline-flex}
}
@media(orientation:landscape) and (max-height:580px){[data-mode=b] .sections a{font-size:min(3.04vw,5.9vh)}}
@media(max-width:355px){[data-mode=b] .other{gap:11px}.other a,.tour{font-size:13px}.other a{gap:1px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style><div class="hub" data-mode="b" data-current="0">
  <div class="plates" aria-hidden="true">
    <div class="proof"></div>
    <canvas></canvas>
  </div>
  <div class="shade"></div>
  <div class="head">
    <button type="button" class="logotype" data-go="intro" aria-label="\uACE0\uB610\uB9C8\uCF00\uD305 \uD648"><svg viewBox="0 0 45 50" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <ellipse cx="21" cy="25" rx="19" ry="22.5" stroke-width="1.35"/>
        <path d="M15 4v42m1-18L36 5M21 22l14 18q3 4 8 3" stroke-width="1.7"/>
        <path d="M9 5h13M9 45h13M29 5h12" stroke-width="1.25"/>
      </g>
      <path d="M14 4h3v42h-3zM20.5 21l14 17q5 6 10 5-5 3-11-1l-15-18z" fill="currentColor"/>
    </svg><span>KOTTO</span></button>
    <button type="button" class="dismiss" aria-label="\uBA54\uB274 \uB2EB\uAE30"><span>\uB2EB\uAE30</span><svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 3l20 20M3 23L23 3"/></svg></button>
  </div>
  <div class="spread">
    <nav class="sections" aria-label="\uC804\uCCB4 \uBA54\uB274"></nav>
  </div>
  <div class="foot">
    <button class="tour"><svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="m8.75 15.9 2-5.45 4.7-2.8-2.1 5.5z"/></svg>\uD648 \uB458\uB7EC\uBCF4\uAE30</button>

    <div class="other"><a class="blog" href="https://m.blog.naver.com/kottorai" target="_blank" rel="noopener">\uBE14\uB85C\uADF8 <span>\u2197</span></a>
      <a href="https://open.kakao.com/o/sBj11zAf" target="_blank" rel="noopener">\uCE74\uCE74\uC624\uD1A1 <span>\u2197</span></a>
    </div>
  </div>
  <aside class="inside" hidden aria-label="\uC138\uBD80 \uBA54\uB274">
    <div class="bar"><button class="back"><svg width="27" height="18" viewBox="0 0 27 18"><path d="M26 9H1m8-8L1 9l8 8"/></svg>\uC804\uCCB4 \uBA54\uB274</button><button class="exit">\uB2EB\uAE30<svg width="21" height="21" viewBox="0 0 26 26"><path d="M3 3l20 20M3 23L23 3"/></svg></button></div>
    <div class="read"></div>
  </aside>
</div>
`;let s=o=>a.querySelector(o),l=o=>Array.from(a.querySelectorAll(o)),c=s(".hub"),h=s(".sections"),f=s(".inside"),t=s(".read"),m=(o,r,u="jump")=>'<button class="'+u+'" data-go="'+o+'">'+r+"</button>",b=(o,r)=>'<a class="jump" href="'+o+'" target="_blank" rel="noopener">'+r+"</a>",g=[["intro","\uCCAB \uD654\uBA74"],["studio","\uACE0\uB610\uB9C8\uCF00\uD305"],["archive","7,000\uAC74\uC758 \uAE30\uB85D"],["renewal","\uC7AC\uACC4\uC57D\uB960"],["optics","\uC548\uACBD \uC774\uC57C\uAE30"],["services","\uD558\uB294 \uC77C"],["contact","\uAD11\uACE0 \uBB38\uC758"]],d=["\uACE0\uB610\uB9C8\uCF00\uD305","\uD558\uB294 \uC77C","\uCC3E\uC544\uC624\uC2DC\uB294 \uAE38","\uAD11\uACE0 \uBB38\uC758"],v=["about","services","location","contact"],w=location.protocol==="file:"&&!document.body.dataset.edition?"dist/folio-93/":"",L=o=>w+(o==="contact"?Ae():o+".html"),V=location.protocol==="file:"?"../../KOTTO-V44.html":"index.html",K=!!document.body.dataset.edition,O='<svg viewBox="0 0 62 26" aria-hidden="true"><path d="M0 13H60M48 1l12 12-12 12"/></svg>',R=o=>"0"+(o+1);function Z(){return"<h2>\uD648 \uB458\uB7EC\uBCF4\uAE30</h2>"+g.map(o=>m(...o)).join("")+b("https://m.blog.naver.com/kottorai","\uBE14\uB85C\uADF8")}let D=matchMedia("(prefers-reduced-motion:reduce)"),q=Math.max(0,v.indexOf(document.body.dataset.edition)),I=null,_=!1,A=null,M=Se(s,c,()=>D.matches||document.documentElement.classList.contains("paused")),U=d.map((o,r)=>{let u=document.createElement("a");return u.href=L(v[r]),u.innerHTML='<em aria-hidden="true">'+R(r)+"</em><b>"+o+"</b>"+O,u.addEventListener("pointerenter",y=>{y.pointerType!=="touch"&&S(r)}),u.addEventListener("pointerdown",()=>S(r)),u.addEventListener("focus",()=>{u.matches(":focus-visible")&&S(r)}),u.addEventListener("click",y=>{!y.metaKey&&!y.ctrlKey&&!y.shiftKey&&!y.altKey&&e.close()}),h.append(u),u});f.id="contents";function S(o,r=!1){!r&&o===q||(q=o,c.dataset.current=String(o),U.forEach((u,y)=>u.classList.toggle("on",o===y)),M.select(q,r))}function Y(o,r){I=r,o>=0&&S(o),r.setAttribute("aria-expanded","true"),f.hidden=!1,f.setAttribute("aria-label",d[o]||"\uD648 \uB458\uB7EC\uBCF4\uAE30"),t.innerHTML=Z(o),t.scrollTop=0,s(".spread").inert=s(".head").inert=s(".foot").inert=!0,c.classList.add("detail"),M.align(!0),s(".back").focus({preventScroll:!0})}function B(o=!0){f.hidden||(c.classList.remove("detail"),f.hidden=!0,s(".spread").inert=s(".head").inert=s(".foot").inert=!1,t.replaceChildren(),I?.setAttribute("aria-expanded","false"),M.align(!1),o&&I?.focus({preventScroll:!0}))}let te=o=>{if(K){e.close(),location.assign(o==="contact"?L(o):V+"#"+o);return}if(o==="contact"){e.close(),location.assign(L("contact"));return}let r=e.querySelector('a[href="#'+o+'"]');r&&(e.close(),o==="services"?r.click():(location.hash!=="#"+o&&history.pushState(null,"","#"+o),document.getElementById(o).scrollIntoView({behavior:"instant",block:"start"})),requestAnimationFrame(()=>{let u=o==="renewal"?document.querySelector(".renewal-copy"):document.getElementById(o);u&&!u.hasAttribute("aria-hidden")&&(u.tabIndex=-1,u.focus({preventScroll:!0}))}))};a.addEventListener("click",async o=>{let r=o.target.closest("button");r&&(r.matches(".exit,.dismiss")?e.close():r.matches(".back")?B():r.matches(".tour")?Y(-1,r):r.dataset.go&&te(r.dataset.go))}),e.addEventListener("cancel",o=>{f.hidden||(o.preventDefault(),B())}),e.addEventListener("keydown",o=>{if(o.metaKey||o.altKey||o.ctrlKey||!f.hidden)return;let r=o.key.toLowerCase();if(!r.startsWith("arrow"))return;o.preventDefault();let y=(q+(r==="arrowup"||r==="arrowleft"?-1:1)+d.length)%d.length;S(y),U[y].focus({preventScroll:!0})}),c.addEventListener("pointermove",o=>{o.pointerType!=="touch"&&f.hidden&&M.point(o.clientX,o.clientY)},{passive:!0}),c.addEventListener("pointerleave",()=>M.rest(),{passive:!0}),c.addEventListener("touchstart",o=>{if(!f.hidden||o.touches.length!==1){A=null;return}let r=o.touches[0];M.point(r.clientX,r.clientY),A=o.target.closest("button,a")?null:{x:r.clientX,y:r.clientY,k:q}},{passive:!0}),c.addEventListener("touchmove",o=>{if(!f.hidden||o.touches.length!==1)return;let r=o.touches[0];if(M.point(r.clientX,r.clientY),A){let u=A.x-r.clientX,y=A.y-r.clientY,N=Math.trunc((Math.abs(u)>Math.abs(y)?u:y)/Math.max(63,c.clientWidth*.2));S((A.k+N%d.length+d.length)%d.length)}else{let u=a.elementFromPoint(r.clientX,r.clientY)?.closest(".sections a");u&&S(U.indexOf(u))}},{passive:!0});for(let o of["touchcancel","touchend"])c.addEventListener(o,()=>{A=null,M.rest()},{passive:!0});c.addEventListener("click",o=>{o.target===c&&!f.hidden&&B()}),t.addEventListener("toggle",o=>{if(!o.target.open||o.target.localName!=="details")return;let r=o.target;requestAnimationFrame(()=>{if(!r.isConnected||!r.open)return;let u=r.getBoundingClientRect(),y=t.getBoundingClientRect(),N=u.top<y.top?u.top-y.top:Math.max(0,Math.min(u.top-y.top,u.bottom-y.bottom+20));N&&t.scrollBy({top:N,behavior:D.matches?"instant":"smooth"})})},!0);let F=location.hash;e.addEventListener("close",()=>document.getElementById("menu").focus({preventScroll:!0}));function J(){e.open!==_&&(_=e.open,_?(f.hidden||B(!1),c.classList.remove("detail"),M.start(),S(q,!0),c.tabIndex=-1,c.focus({preventScroll:!0})):(B(!1),M.stop()))}new MutationObserver(J).observe(e,{attributes:!0,attributeFilter:["open"]}),new ResizeObserver(()=>M.resize()).observe(c),D.addEventListener("change",()=>M.resize()),document.addEventListener("visibilitychange",()=>{_&&(document.hidden?M.stop():(M.start(),S(q,!0)))});function ne(o=!1){o&&C("gate","1"),location.assign(L("services"))}return!K&&F==="#work"&&location.replace(L("services")),!K&&F==="#menu"&&requestAnimationFrame(n),{showWork:ne,showContact(){location.assign(L("contact"))}}}function fe(e,n,i){e(n,()=>n.showModal()),i("#menu").onclick=()=>n.showModal(),n.addEventListener("keydown",a=>{if(a.key!=="Tab"||a.altKey||a.metaKey||a.ctrlKey)return;let s=n.querySelector("#folio-menu").shadowRoot,l=[...s.querySelectorAll("a[href],button:not([disabled])")].filter(h=>h.getClientRects().length&&getComputedStyle(h).visibility==="visible"&&!h.closest("[inert]")),c=l.indexOf(s.activeElement);l.length&&(c<0||!a.shiftKey&&c===l.length-1||a.shiftKey&&c===0)&&(a.preventDefault(),l[a.shiftKey?l.length-1:0].focus())})}var k=e=>document.querySelector(e),ze=e=>[...document.querySelectorAll(e)];function he(e){let n=k("#etch"),i=k("#splitter"),a=k(".drawing");function s(){let c=n.viewBox.baseVal,h=Number(i.value)/1e3,f=e()?.1+.81*h:.44+.51*h;k("#slip").setAttribute("width",c.x+c.width*f),a.style.setProperty("--x",f*100+"%"),i.setAttribute("aria-valuetext","\uC0AC\uC9C4 \uC601\uC5ED "+Math.round(f*100)+"%")}i.oninput=s;function l(){let c=a.offsetWidth/a.offsetHeight,h=Math.min(1672,941*c),f=h/c,t=e()?Math.max(0,Math.min(1672-h,1110-h/2)):0,m=Math.max(0,Math.min(941-f,343-f*.4));n.setAttribute("viewBox",[t,m,h,f].join(" ")),ze("#etch text").forEach(b=>b.style.fontSize=(e()?Math.min(34,h*.034):21)+"px"),s()}addEventListener("resize",l),l()}function ge(){let e=k("#edit"),n={portrait:"portrait.webp",amber:"amber.webp"},i=0,a=0,s=k(".strip"),l=k("#play"),c=k("#film input"),h=k("#edit figure img"),f=k(".counter i");e.style.setProperty("--still","url("+n.amber+")");for(let g=0;g<8;g++){let d=new Image;d.src=n.portrait,d.style.objectPosition=[72,74,80,89,96,98,85,83][g]+"% 32%",d.alt="",k(".strip div").append(d)}function t(){let g=i<215?0:i<410?1:2,d=(i-[0,215,410][g])/[215,195,190][g],v=d*d*(3-2*d);c.value=i,c.setAttribute("aria-valuetext",(i/100).toFixed(1)+"\uCD08"),f.textContent="0"+(i/100).toFixed(1),s.style.setProperty("--time",i/6+"%");let w=h.parentElement.clientWidth,L=h.parentElement.clientHeight,V=g===0?1+v*.04:g===1?2.19-v*.27:1.12-v*.12,K=g===0?993+v*8:g===1?1238+v*102:1096-24*v,O=g===0?306:g===1?255:288,R=Math.max(w/1672,L/941)*V,Z=Math.max(w-1672*R,Math.min(0,w*.5-K*R)),D=g===0?(L-941*R)*.35:Math.max(L-941*R,Math.min(0,L*.31-O*R));h.parentElement.style.background=g===0?"#140c09":"#240a08",h.style.cssText="width:1672px;height:941px;transform-origin:0 0;transform:translate("+Z+"px,"+D+"px) scale("+R+")"}function m(){cancelAnimationFrame(a),a=0,l.setAttribute("aria-label",i>=600?"\uB2E4\uC2DC \uC7AC\uC0DD":"\uC7AC\uC0DD"),k("#play path").setAttribute("d","M2 1L17 10L2 19Z")}l.onclick=()=>{if(a){m();return}i>=600&&(i=0);let g=performance.now()-i*10;l.setAttribute("aria-label","\uC77C\uC2DC \uC815\uC9C0"),k("#play path").setAttribute("d","M3 1h4v18H3ZM11 1h4v18h-4Z");function d(v){i=Math.min(600,Math.max(0,Math.round((v-g)/10))),t(),i>=600?m():a=requestAnimationFrame(d)}a=requestAnimationFrame(d)},c.oninput=()=>{i=Number(c.value),m(),t()},document.addEventListener("visibilitychange",()=>{document.hidden&&m()});function b(g){m(),e.classList.toggle("closing",g),k("#end").hidden=!g,g&&k("#end").focus({preventScroll:!0})}return k(".brief-open").onclick=()=>b(!0),k(".rewind").onclick=()=>{b(!1),i=0,t(),l.focus(),l.click()},t(),addEventListener("resize",t),addEventListener("pagehide",m),document.addEventListener("keydown",g=>{g.key==="Escape"&&!k("#end").hidden&&!k("dialog[open]")&&(b(!1),k(".brief-open").focus())}),m}var G=e=>Math.min(1,Math.max(0,e)),ve=e=>e*e*(3-2*e);function be(e,n,i){let a=e("[readonly]"),s=e(".status");e("#copy").onclick=async()=>{let l=n();if(!l){s.textContent="\uBA3C\uC800 \uBB38\uC758 \uB0B4\uC6A9\uC744 \uC801\uC5B4 \uC8FC\uC138\uC694.",e("#note").focus();return}try{await navigator.clipboard.writeText(l),a.hidden=!0,s.textContent=i}catch{s.textContent="\uC790\uB3D9\uC73C\uB85C \uBCF5\uC0AC\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uC544\uB798 \uB0B4\uC6A9\uC744 \uC9C1\uC811 \uBCF5\uC0AC\uD574 \uC8FC\uC138\uC694.",a.value=l,a.hidden=!1,a.focus(),a.select()}}}function xe({key:e,$:n,$$:i,track:a}){if(e==="location"&&be(n,()=>n("[readonly]").value,"\uC8FC\uC18C\uB97C \uBCF5\uC0AC\uD588\uC2B5\uB2C8\uB2E4."),e==="blog"&&a(n("#column"),(s,l)=>{n(".spread-lead img").style.transform=l?"none":"translateY("+s*20+"%) scale("+(1+s*.17)+")"}),e==="place"&&a(n("#street"),(s,l)=>{let c=l?0:ve(G(s*1.8)),h=l?1:G((s-.04)*3.2);n("#miniature").style.transform="scale("+(1+c*1.24)+")",n(".line").style.strokeDashoffset=1-h,n(".door").style.strokeDashoffset=l?0:1-G((s-.31)*5)}),e==="daangn"&&a(n("#town"),(s,l)=>{let c=l?1:ve(G(s*1.05));n("#terrain").style.transform="scale("+(2.58-1.58*c)+")",n("#terrain").style.strokeDashoffset=1-c}),e==="cafe"){let s=i(".thread path");a(n("#spool"),(l,c)=>{let h=c?1:G(l*2.8),f=c?1:G((l-.54)*2.9);s[0].style.strokeDashoffset=1-h,s[1].style.strokeDashoffset=1-f,n(".thread").style.transform=c?"none":"translateX("+-8*l+"%) scale("+(1+.25*l)+")"})}if(e==="website"){let s=i(".screen img"),l=i(".following>div");a(n("#pass"),(c,h)=>{let f=(n(".display").offsetHeight===innerHeight?0:n(".display").offsetHeight)/2+innerHeight/2,t=l.reduce((m,b,g)=>b.getBoundingClientRect().top<=f?g:m,0);s.forEach((m,b)=>{m.style.opacity=+(b<=t),m.style.transform=h?"none":"translateY("+(b>t?7:0)+"%)",m.setAttribute("aria-hidden",String(b!==t))}),l.forEach((m,b)=>m.classList.toggle("current",b===t))})}}var E=e=>document.querySelector(e),ye=e=>[...document.querySelectorAll(e)],oe=E("#navigation"),ee=document.body.dataset.key,we=()=>matchMedia("(max-width:920px),(max-aspect-ratio:1/1)").matches&&!matchMedia("(max-height:560px) and (min-width:650px)").matches;fe(me,oe,E);var ce=()=>{},Ee=[];location.protocol==="file:"&&(E(".logo").href="../../KOTTO-V44.html");ue(e=>{document.documentElement.classList.toggle("paused",e),e&&ce(),le()});function le(){for(let e of Ee)e()}function ke(e,n){Ee.push(()=>{let i=e.getBoundingClientRect();n(Math.min(1,Math.max(0,-i.top/Math.max(1,i.height-innerHeight))),j())})}ee==="model-images"&&he(we);ee==="instagram"&&(ce=ge(),new MutationObserver(()=>{oe.open&&ce()}).observe(oe,{attributes:!0,attributeFilter:["open"]}));addEventListener("pagehide",()=>{let e={split:E("#splitter")?.value,time:E("#film input")?.value,closing:E("#edit")?.classList.contains("closing"),zoom:E("#check")?.classList.contains("zoomed")};try{history.replaceState({...history.state,view:e},"")}catch{}});addEventListener("pageshow",e=>{let n=history.state?.view;if(!(e.persisted||!n||performance.getEntriesByType("navigation")[0]?.type!=="back_forward")){for(let[i,a]of[["#splitter",n.split],["#film input",n.time]])a&&E(i)&&(E(i).value=a,E(i).dispatchEvent(new Event("input")));n.closing&&E(".brief-open")?.click(),n.zoom&&E(".lens")?.click()}});if(ee==="about"){let e=E(".lens");e.onclick=()=>{let n=E("#check").classList.toggle("zoomed");e.setAttribute("aria-expanded",String(n)),e.setAttribute("aria-label",n?"\uD655\uB300 \uB05D\uB0B4\uAE30":"\uACBD\uCCA9 \uD655\uB300"),e.firstChild.textContent=n?"\u2212":"+"},document.addEventListener("keydown",n=>{n.key==="Escape"&&!oe.open&&E("#check").classList.contains("zoomed")&&e.click()}),ke(E("#about"),(n,i)=>E(".paper").style.transform="scale("+(1+(i?0:.12*n))+")")}xe({key:ee,$:E,$$:ye,quiet:j,track:ke,small:we,memory:C});var re=!1,_e=()=>{re||(re=!0,requestAnimationFrame(()=>{re=!1,le()}))};for(let e of["resize","scroll","pageshow"])addEventListener(e,_e,{passive:!0});le();})();
