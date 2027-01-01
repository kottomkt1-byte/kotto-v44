import {motionBudget} from '../folio-93/motion-budget.js?v=44.26';
// Registration in original photo pixels, well inside the acetate's inner bevel.
// Keep the two moving optical windows independent of the specular strokes.
const wide={
  width:1672,height:941,src:'../assets/Ivy.webp',
  lenses:[
    'M459 439 C456 392 525 354 611 354 C711 354 766 389 768 434 C770 505 690 545 616 545 C525 545 466 494 459 439Z',
    'M908 437 C905 383 975 351 1064 351 C1153 351 1215 386 1216 433 C1219 481 1150 542 1058 543 C973 543 916 504 908 437Z'
  ],
  edges:['M417 404 C470 397 488 345 605 342 C701 339 736 364 775 391','M891 396 C938 358 994 340 1069 339 C1142 336 1199 366 1249 396',
    'M486 504 C542 570 693 582 763 494','M915 484 C977 563 1127 592 1203 502'],
  seat:'M487 534Q500 541 514 545 M1264 402L1281 405'
};
const tall={
  width:941,height:1672,src:'../pair-93/atelier.webp',
  lenses:[
    'M185 847 C184 807 251 766 326 766 C396 765 429 793 421 836 C412 882 355 916 285 918 C227 920 183 887 185 847Z',
    'M527 788 C528 744 597 703 671 703 C731 703 767 732 756 775 C744 821 687 854 625 856 C565 857 526 830 527 788Z'
  ],
  edges:['M154 833 Q291 711 421 781','M513 761 C560 712 648 669 760 711',
    'M195 895 C244 953 377 929 423 865','M531 835 C600 906 732 856 760 799'],
  seat:'M246 922 L275 928 M765 718 L794 730'
};
export function finishLens(svg){
  let last='',model,reflection,flare,sliver;
  return (phone,light,up,turn)=>{
    const shape=phone?tall:wide;
    const {width,height,src,lenses,edges,seat}=shape;
    if(model!==shape){
      model=shape;last='';
      svg.setAttribute('viewBox','0 0 '+width+' '+height);
      svg.setAttribute('preserveAspectRatio','none');
      svg.innerHTML=`<defs>
        <clipPath id="glass-cuts"><path d="${lenses.join(' ')}"/></clipPath>
        <linearGradient id="sky-in-glass" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${width*.37}" y2="${width*.09}" spreadMethod="reflect">
          <stop stop-color="#b2c1d0" stop-opacity=".018"/>
          <stop offset=".48" stop-color="#f6e6d6" stop-opacity=".025"/>
          <stop offset=".79" stop-color="#fff7e9" stop-opacity=".139"/>
          <stop offset="1" stop-color="#eeeee8" stop-opacity=".066"/>
        </linearGradient>
        <linearGradient id="gloss" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${width*.26}" y2="0" spreadMethod="reflect">
          <stop stop-color="#fffbe9" stop-opacity="0"/><stop offset=".81" stop-color="#fff9ec" stop-opacity=".05"/>
          <stop offset=".96" stop-color="#fff4dc" stop-opacity=".88"/><stop offset="1" stop-color="white" stop-opacity=".21"/>
        </linearGradient>
      </defs>
      <g clip-path="url(#glass-cuts)">
        <image href="${src}" width="${width}" height="${height}" opacity=".68"/>
        <rect width="${width}" height="${height}" fill="url(#sky-in-glass)"/>
      </g>
      <path d="${seat}" stroke="#1b1008" stroke-width="4" opacity=".26" fill="none"/>
      <path d="${edges.join(' ')}" stroke="url(#gloss)" fill="none" stroke-width="1.9"/>`;
      reflection=svg.querySelector('image');flare=svg.querySelector('#sky-in-glass');sliver=svg.querySelector('#gloss');
    }
    const rx=light+.31*turn, ry=up+.11*turn;
    const key=rx.toFixed(3)+'/'+ry.toFixed(3);
    if(key===last)return;
    last=key;
    reflection.setAttribute('transform','translate('+(rx*2.45).toFixed(2)+' '+(ry*1.63).toFixed(2)+')');
    flare.setAttribute('gradientTransform','translate('+width*rx*.146+' '+height*ry*.017+')');
    sliver.setAttribute('gradientTransform','translate('+width*(rx*.106+.015)+' 0)');
  };
}

// Camera match. Follow the same upper contour through the two registered
// highlights. The grey sky and the curved dark material change at different rates.
const vertex=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const fragment=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform vec4 coast,lens;
uniform vec2 shift;
uniform sampler2D shore,specs;
void main(){
  vec2 p=(uv-coast.xy)/coast.zw;
  vec2 q=(uv-lens.xy)/lens.zw;
  float x=(p.x-.806)/.128;
  float t=shift.x;
  float crown=.375+min(.223,x*x*(.073+.036*clamp(x,-1.,1.)));
  float y=p.y-crown;
  float band=exp(-abs(y)*23.);
  // Material change follows the travelling highlight, never a diagonal wipe.
  float path=.46+.264*clamp(x,-1.,1.)+.07*band-.052*smoothstep(.04,.29,y);
  float edge=mix(.139,.05,band);
  float u=smoothstep(path-edge,path+edge,t);
  vec3 metal=texture(shore,p).rgb;
  vec3 frame=texture(specs,q).rgb;
  const vec3 lum=vec3(.213,.715,.072);
  metal=mix(vec3(dot(metal,lum)),metal,.89);
  frame=mix(vec3(dot(frame,lum)),frame,.89);
  float moving=sin(t*3.14159265);
  float gleam=exp(-abs(y)*246.)*exp(-pow(abs(x-(t-.53)*3.8),2.)*9.);
  vec3 base=mix(metal,frame,u);
  float crossLight=exp(-abs(y)*8.-abs(x)*.9);
  base+=vec3(1.,.946,.837)*moving*(gleam*.52+.083*crossLight)*smoothstep(.0,.4,t)*(1.-smoothstep(.72,1.,t));
  color=vec4(base,1.);
}`;
export function matchCut(canvas,scene,product,refresh){
  // Frame the photograph once at source resolution. The central image,
  // contacts and lens overlays are scaled by .9 about the same midpoint.
  // Integer outside edges keep subpixel scrolling free of hairlines.
  const plate=document.createElement('canvas');
  plate.className='plate';plate.setAttribute('aria-hidden','true');
  const ctx=plate.getContext('2d',{alpha:false});
  function framePlate(){
    const w=product.naturalWidth,h=product.naturalHeight;
    if(!w||!h||!ctx)return;
    plate.width=w;plate.height=h;
    const steps=(n,a)=>[0,Math.round(n*a),n-Math.round(n*a),n];
    const px=w<h?.1:.2;
    const sx=steps(w,px),sy=steps(h,.25),dx=steps(w,.05+.9*px),dy=steps(h,.275);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      ctx.drawImage(product,sx[i],sy[j],sx[i+1]-sx[i],sy[j+1]-sy[j],
        dx[i],dy[j],dx[i+1]-dx[i],dy[j+1]-dy[j]);
    }
    product.closest('picture').after(plate);
    refresh();
  }
  let gl,program,maps,coast,lens,shift,last='',failed=false;
  function init(){
    gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'low-power'});
    if(!gl)return false;
    program=gl.createProgram();
    for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const sh=gl.createShader(kind);gl.shaderSource(sh,code);gl.compileShader(sh);gl.attachShader(program,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc=n=>gl.getUniformLocation(program,n);
    coast=loc('coast');lens=loc('lens');shift=loc('shift');
    maps=['shore','specs'].map((sampler,i)=>{
      const map=gl.createTexture();
      gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,map);
      for(const dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.uniform1i(loc(sampler),i);
      return {map,src:''};
    });
    return true;
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();refresh()});
  canvas.addEventListener('webglcontextrestored',()=>{gl=undefined;last='';refresh()});
  product.addEventListener('load',framePlate);if(product.complete)queueMicrotask(framePlate);
  scene.addEventListener('load',refresh);
  return function paint(w,h,a,b,t,moving=false){
    if(failed||!product.complete||!product.naturalWidth||!scene.naturalWidth)return false;
    try{
      if(gl===undefined&&!init())return false;
      if(!gl||gl.isContextLost())return false;
      for(const [i,img] of [scene,product].entries()){
        if(maps[i].src===img.currentSrc)continue;
        gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,maps[i].map);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i&&plate.isConnected?plate:img);
        maps[i].src=img.currentSrc;last='';
      }
      if(t<=0||t>=1)return false;
      const scale=Math.min(devicePixelRatio,1.42,Math.sqrt(motionBudget(gl,moving,1350000,660000,170000)/(w*h)));
      const width=Math.round(w*scale),height=Math.round(h*scale);
      const key=[width,height,t,...a,...b].join('/');
      if(last===key)return true;
      if(canvas.width!==width||canvas.height!==height){
        canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);
      }
      gl.uniform4fv(coast,a);gl.uniform4fv(lens,b);gl.uniform2f(shift,t,0);
      gl.drawArrays(gl.TRIANGLES,0,3);last=key;return true;
    }catch(e){console.warn('Reflective match fallback',e);failed=true;return false}
  };
}
