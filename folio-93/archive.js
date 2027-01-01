import {motionBudget} from './motion-budget.js?v=44.26';
// Ivory stock for the Folio edition. Retain the established suspension
// points, camera registration, and wind model of the original passage.
const yieldRender=()=>new Promise(resolve=>setTimeout(resolve,0));
const split=matchMedia('(max-aspect-ratio: 1/1)');
const clamp=x=>Math.min(1,Math.max(0,x));
const decode=async name=>{const img=new Image();img.src='../assets/'+name+'.webp';await img.decode();return img};
async function finishLink(gl,program,signal){
 const ext=gl.getExtension('KHR_parallel_shader_compile');
 gl.linkProgram(program);
 if(ext){
   gl.flush();
   while(!gl.getProgramParameter(program,ext.COMPLETION_STATUS_KHR)){
     if(signal?.aborted||gl.isContextLost())throw Error('Lost graphics context');
     await new Promise(resolve=>setTimeout(resolve,12))
   }
 }else await yieldRender();
 if(signal?.aborted)throw Error('Lost graphics context');
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'Shader link failed');
}
// Restore the full device budget when the scroll settles.
const lean=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4||!!navigator.connection?.saveData;
const compact=matchMedia('(pointer:coarse)').matches||lean;
const pixelBudget=lean?660000:compact?900000:1460000;
export async function mount(canvas,signal){
let inView=false,brushing=false,viewLeft=0,viewTop=0,viewScale=1;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');

const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
const image=decode;
let state=12731;
function rnd(){
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  return state/4294967296;
}
// Drawing 18,500 strokes and generating grain is independent of scroll.
 // Render once off the main thread and transfer the resulting texture.
 async function paperStock(){
   if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function')return paperTexture();
   let job,url,deadline;
   try{
     const source=[
       "'use strict';let state;const yieldRender=()=>Promise.resolve();",
       rnd.toString(),paperTexture.toString(),
       "self.onmessage=async event=>{state=event.data;try{const map=(await paperTexture()).transferToImageBitmap();postMessage(map,[map])}catch{postMessage(null)}};"
     ].join('\n');
     url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
     job=new Worker(url);
     const map=await new Promise(resolve=>{
       job.onmessage=e=>resolve(e.data);
       job.onerror=e=>{e.preventDefault();resolve(null)};
       deadline=setTimeout(()=>resolve(null),1500);
       job.postMessage(state);
     });
     if(map)return map;
   }catch{}finally{
     clearTimeout(deadline);job?.terminate();if(url)URL.revokeObjectURL(url);
   }
   return paperTexture();
 }
async function paperTexture(){
  const w=512,h=768;
  const c=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');
  c.width=w;c.height=h;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  const pixels=ctx.createImageData(w,h);
  for(let y=0;y<h;y++){if(y%96===0)await yieldRender();for(let x=0;x<w;x++){
    const i=4*(y*w+x);
    pixels.data[i]=127+(rnd()-.5)*84+Math.sin(x*.11+2.7*Math.sin(y*.01))*8;
    pixels.data[i+1]=127;
    pixels.data[i+2]=126+(rnd()-.5)*54;
    pixels.data[i+3]=255;
  }}
  ctx.putImageData(pixels,0,0);
  function mark(x,y,x2,y2,style,wide){
    ctx.strokeStyle=style;ctx.lineWidth=wide;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
  }
  for(let i=0;i<18500;i++){
    if(i%1800===0)await yieldRender();
    const x=rnd()*w,y=rnd()*h,len=1+Math.pow(rnd(),3)*33,ang=rnd()*6.28;
    mark(x,y,x+Math.cos(ang)*len,y+Math.sin(ang)*len,rnd()>.5?'#f07fff63':'#0a7f0060',.6+1.13*rnd());
  }
  for(let i=0;i<12;i++){
    let y=131+i*45;
    mark(58,y,454,y,'#7f187f49',1.5);
    if(i===3||i===7)continue;
    let x=68,end=170+rnd()*250;
    while(x<end){
      const len=rnd()*16+5;
      mark(x,y-10+rnd()*4,x+len,y-10+rnd()*3,'#7f187f56',2+rnd()*4);
      x+=len+rnd()*7;
    }
  }
  mark(55,89,446,89,'#7f007f7a',2.4);
  mark(59,61,157,61,'#7f107f8a',5.7);
  return c;
}
function archive(){
  const sheets=[];
  function hang(x,y,z,h,yaw,seed=rnd()*31,lum=rnd(),aspect=.61+rnd()*.12){
    sheets.push([x,y,z,h,yaw,seed,lum,aspect]);
  }
  for(const s of [-1,1]){
    for(let row=0;row<24;row++){
      const center=1.91+row*.409;
      for(let col=0;col<6;col++){
        const x=1.47+.43*col+.21*rnd()+.11*Math.cos(row*.51);
        const z=center+(rnd()-.5)*.32;
        const cap=1.06+.50*x+2.15*smooth((x/z-.275)/.26)+.44*(rnd()-.45);
        for(let y=.683+.42*rnd();y<cap;y+=.362+.345*rnd()){
          if(rnd()<.16)continue;
          hang(s*(x+.094*(rnd()-.5)),y,z+.098*(rnd()-.5),(.196+.131*rnd())*(1-.14*smooth((z-7.6)/4)),(rnd()-.5)*2.85);
        }
      }
    }
    // Independently suspended sheets punctuate the gap between rows.
    for(let j=0;j<15;j++){
      let z=2.08+j*.532+.18*rnd();
      let x=1.356+.091*Math.cos(j*.74);
      hang(s*x,.75+.21*rnd()+.78*rnd(),z,.37+.12*rnd(),(rnd()-.5)*1.98);
    }
  }
  hang(-.833,1.625,.985,.633,1.11,2.1,.64);
  hang(.888,1.69,1.08,.632,-1.15,9.4,.77);
  hang(-1.174,1.031,1.77,.519,.67,2.02,.54);
  hang(1.109,.73,1.53,.53,-.54,19.9,.64);
  hang(-1.16,2.31,1.98,.50,-.84,4.32,.5);
  hang(1.21,2.37,2.19,.55,.61,3.23,.68);
  // Taller sheets mark three points along the approach. Their bases clear the desk.
  hang(-1.10,1.97,3.27,.479,.76,21.7,.74);
  hang(1.19,1.74,3.99,.49,-.57,6.86,.62);
  hang(-1.13,1.88,5.04,.57,-.27,12.4,.66);
  hang(1.13,1.91,5.65,.484,.78,31.5,.49);
  hang(-.986,1.83,5.99,.537,.49,3.67,.74);
  hang(1.063,1.76,6.71,.535,-.35,13.17,.81);
  hang(-1.09,1.68,7.71,.45,.61,7.6,.68);
  hang(1.24,1.87,8.62,.50,.6,18.2,.46);
  hang(-1.16,1.75,9.19,.48,.47,25.1,.68);
  hang(1.30,1.82,9.75,.47,-.58,21.48,.69);
  return sheets.sort((a,b)=>b[2]-a[2]);
}
// Keep swipes in CSS pixels so the radius is independent of screen density.
// Native page pan may cancel pointermove. Touch samples keep arriving in a
// passive listener, and never compete with the browser for the scroll.
function makeBrush(){
  const strokes=[];
  let active=null, speed=0;
  function forget(){active=null;speed=0}
  function cancel(){forget();strokes.length=0}
  function sample(x,y,time,id,touch){
    const before=active;
    active={x,y,time,id};
    if(!before||before.id!==id){speed=0;return}
    const dx=x-before.x,dy=y-before.y,len=Math.hypot(dx,dy);
    if(len<.05)return;
    const gap=time-before.time;
    if(gap>220&&len>140){speed=0;return}
    const msec=Math.min(48,Math.max(4,gap));
    const current=Math.min(2.4,len/msec);
    speed+= (current-speed)*(gap>98?1:1-Math.exp(-msec/21));
    const intensity=.26+.97*smooth((speed-.03)/1.08);
    const weight=touch?1.18-.65*smooth((Math.abs(dy)/len-.58)/.4):1;
    if(strokes.length>=32)strokes.shift();
    strokes.push({x:before.x,y:before.y,dx,dy,len,touch,power:weight*intensity,soft:touch?1-smooth(speed/.66):0});
  }
  const passive={passive:true,signal};
  const allowed=e=>brushing&&inView&&!document.querySelector('dialog[open]')&&!document.hidden&&!reduce.matches&&
    !e.target.closest?.('button,input,dialog,header,footer');
  addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||!e.isPrimary)return;
    if(!allowed(e))return forget();
    sample((e.clientX-viewLeft)/viewScale,(e.clientY-viewTop)/viewScale,e.timeStamp,e.pointerId,false);
  },passive);
  addEventListener('pointerout',e=>{if(e.pointerType!=='touch'&&!e.relatedTarget)forget()},passive);
  addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')forget()},passive);
  let stroke=null,axis='';
  function finger(e){
    if(e.touches.length!==1||!allowed(e)||axis==='y')return forget();
    const p=e.touches[0];
    if(stroke&&!axis){
      const dx=Math.abs(p.clientX-stroke.clientX),dy=Math.abs(p.clientY-stroke.clientY);
      if(Math.max(dx,dy)<7)return;
      axis=dx>dy*1.2?'x':'y';
      if(axis==='y')return cancel()
    }
    sample((p.clientX-viewLeft)/viewScale,(p.clientY-viewTop)/viewScale,e.timeStamp,'finger'+p.identifier,true);
  }
  addEventListener('touchstart',e=>{
    forget();stroke=null;axis='';finger(e);stroke=e.touches[0]
  },passive);
  addEventListener('touchmove',finger,passive);
  for(const type of ['touchend','touchcancel'])addEventListener(type,forget,passive);
  for(const type of ['blur','orientationchange','pagehide'])addEventListener(type,cancel,passive);
  document.addEventListener('visibilitychange',cancel,passive);
  reduce.addEventListener('change',cancel,passive);
  return {strokes,sample,forget,cancel};
}
const brush=makeBrush();

// Forces are attached to individual sheets in world space. A brush stroke is
// projected once when it lands. Moving the camera cannot move that force to a
// different sheet. The first two channels drive the pin, the last two the tip.
function makeWake(pages){
  const count=pages.length,step=1/120,slots=26,stride=count*2;
  const queue=new Float32Array(slots*stride);
  const motion=new Float32Array(count*8),wave=new Float32Array(count*4);
  const tension=pages.map(q=>9.7+.91*Math.cos(q[5])+.82*q[6]-2.7*(q[3]-.31));
  let tick=0,remaining=0,clock=0,carry=0,changed=false;
  function clear(){
    queue.fill(0);wave.fill(0);motion.fill(0);
    carry=remaining=tick=0;changed=true;
  }
  function deposit(eye,lens,narrow,n,t,w,h){
    const [cx,cy,cz,f]=eye,[a,horizon,shift]=lens;
    const ratio=a*.596/f;
    const reach=Math.max(54,Math.min(123,Math.min(w,h)*.128));
    const time=t*.838;
    for(let i=0;i<n;i++){
      const [X,Y,Z,height,yaw,seed,stock,aspect]=pages[i];
      const d=Z-cz;
      if(d<.28)continue;
      const side=Math.sign(X),bridle=1-smooth((Z-1.085)/.135);
      const H=height*(1-.325*narrow),scale=f*h/d,span=H*scale;
      const px=X*ratio+side*narrow*(.31*smooth((Z-8.6)/2.75)+.093+
        Z*.081*smooth(((Y-.89)/Z-.12)/.26)*smooth((Z-1.1)/.8)+.043*bridle);
      const py=Y+.14*narrow*smooth((Y-1.56)/.42);
      let x=(.5+shift)*w+(px-cx)*scale,y=horizon*h-(py-cy)*scale;
      if(x< -span||x>w+span||y< -span*1.3||y>h+span*.38)continue;
      // Match the camera and the pendulum at this instant. A broadphase
      // above keeps the off-screen forest out of the hit calculation.
      const phase=seed+1.1*time,wind=time*1.46-Z*.96+X*.78-Y*.36;
      const cross=time*.71+X*1.3+Z*.39;
      const breeze=.55*Math.sin(wind)+.29*Math.sin(cross)+.16*Math.sin(2.2*time+seed);
      const swing=.39*Math.sin(wind-.49)+.36*Math.sin(phase)+.25*Math.cos(cross-.35);
      const ang=yaw+.46*swing+.13*Math.cos(phase*1.77);
      const pitch=(.13*Math.sin(seed)+.39*breeze+.17*Math.cos(phase-.85))*(1-bridle*(.28+.38*narrow));
      const yawSin=Math.sin(ang),yawCos=Math.cos(ang);
      const dz=H*( .095*swing+.09*yawCos*Math.sin(phase)+.46*yawCos*pitch);
      const correction=d/Math.max(.22,d+dz);
      x=(.5+shift)*w+(x-(.5+shift)*w+span*(.15*breeze-.09*yawSin*Math.sin(phase)-.46*yawSin*pitch+.18*wave[4*i]))*correction;
      y=horizon*h+(y-horizon*h+span*(.485-.10*pitch*pitch))*correction;
      const halfWidth=span*(.15+.27*Math.abs(yawCos)*aspect);
      const halfHeight=.48*span;
      if(x< -halfWidth-7||x>w+halfWidth+7||y< -halfHeight||y>h+halfHeight)continue;
      const depth=smooth((d-.9)/8.3);
      for(const s of brush.strokes){
        const r=reach*(s.touch?1.10:1)*(.99-.23*depth);
        const rx=r+halfWidth,ry=r+halfHeight;
        const u=(x-s.x)/rx,v=(y-s.y)/ry,dx=s.dx/rx,dy=s.dy/ry;
        const k=Math.max(0,Math.min(1,(u*dx+v*dy)/(dx*dx+dy*dy)));
        const xx=u-k*dx,yy=v-k*dy,dist2=xx*xx+yy*yy;
        if(dist2>=1)continue;
        const distance=Math.sqrt(dist2);
        const near=(1-dist2)**2;
        const delay=Math.round((.118*distance+.078*depth+.009*stock)/step);
        const j=((tick+delay)%slots)*stride+i*2;
        const mass=(1-.66*depth)*(.86+.27*stock);
        const strength=near*mass*s.power*(1+1.07*s.soft*near)*27/Math.max(48,r+.37*halfWidth);
        const slip=Math.min(1,1.7*rx/s.len);
        queue[j]+=strength*slip*(s.dx-.16*s.dy*Math.sin(seed));
        queue[j+1]+=strength*slip*(-s.dy+.24*s.dx*yawSin);
        remaining=1.42;
      }
    }
    brush.strokes.length=0;
  }
  function advance(){
    const row=tick*stride;
    for(let i=0;i<count;i++){
      const j=row+2*i,b=i*8;
      if(!motion[b]&&!motion[b+1]&&!motion[b+2]&&!motion[b+3]&&
         !motion[b+4]&&!motion[b+5]&&!motion[b+6]&&!motion[b+7]&&!queue[j]&&!queue[j+1])continue;
      const freq=tension[i];
      for(let axis=0;axis<2;axis++){
        const c=b+axis,q=j+axis;
        const x=motion[c],tail=motion[c+4];
        const v=Math.max(-30,Math.min(30,motion[c+2]+queue[q]));
        queue[q]=0;
        const a=v-step*(freq*freq*x+8.65*v);
        motion[c+2]=a;motion[c]=x+a*step;
        const tv=motion[c+6]+step*(275*(x-tail)-17.8*motion[c+6]);
        motion[c+6]=tv;motion[c+4]=tail+tv*step;
      }
    }
    tick=(tick+1)%slots;
  }
  function apply(eye,lens,narrow,n,t,w,h){
    const dt=Math.max(0,Math.min(.32,t-clock));clock=t;
    if(reduce.matches){
      if(remaining)clear();
      brush.cancel();
    }else if(brush.strokes.length)deposit(eye,lens,narrow,n,t,w,h);
    if(remaining>0){
      remaining-=dt;carry+=dt;
      while(carry>=step){advance();carry-=step}
      const fade=smooth(remaining/.34);
      for(let i=0;i<count;i++){
        const j=i*4,b=i*8;
        wave[j]=fade*Math.tanh(motion[b]);
        wave[j+1]=fade*Math.tanh(motion[b+1]);
        wave[j+2]=fade*Math.tanh(motion[b+4]);
        wave[j+3]=fade*Math.tanh(motion[b+5]);
      }
      changed=true;
      if(remaining<=0)clear();
    }
    if(changed){changed=false;return wave}
    return null;
  }
  return {apply,clear,wave,get moving(){return remaining>0||brush.strokes.length>0}};
}

async function makeScene(){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
  if(!gl)throw Error('WebGL2 unavailable');
  state=12731;
  const pages=archive(),sheets=Promise.all([image('tide'),image('scribe'),paperStock()]);
  const common=`#version 300 es
precision highp float;
uniform vec4 eye;     // camera xyz, vertical focal length
uniform vec4 lens;    // aspect, horizon, shift, frame height in pixels
uniform vec4 beat;    // travel, wind clock, portrait mix, chair line
uniform vec4 unfold;  // paper reveal, portrait mix, axis, visitor impulse
// The projector looks down the same diagonal as the key light.
vec3 lightSpace(vec3 point){
  return vec3(.515+(point.x-.39*point.y)/10.8,
              .146+(point.z-.71*point.y)/14.5,.934-point.y*.151);
}
const float desk=11.4;
const float width=2.18;
const float pi=3.14159265;
float sat(float a){return clamp(a,0.,1.);}
vec4 project(vec3 P){
  float d=P.z-eye.z;
  vec2 clip=(P.xy-eye.xy)*eye.w*2./vec2(lens.x,1.)+vec2(2.*lens.z,1.-2.*lens.y)*d;
  return vec4(clip,1.001*d-.12,d);
}
mat2 rotation(float r){return mat2(cos(r),sin(r),-sin(r),cos(r));}
float noise(vec2 xy){return fract(52.982*fract(dot(xy,vec2(.06711056,.00583715))));}
`;
  const quad=`out vec2 uv;
void main(){
  vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(q*2.-1.,0.,1.);
  uv=vec2(q.x,1.-q.y);
}`;
  const leaf=`layout(location=0) in vec2 coords;
layout(location=1) in vec4 pin;       // rest position, length
layout(location=2) in vec4 shape;     // yaw, phase, stock, aspect
layout(location=3) in vec4 wake;      // local pin and trailing-edge response
out vec2 uv;
out vec3 pos;
out vec3 N;
out vec4 fiber;
void main(){
  float t=beat.y*.838;
  float narrow=beat.z;
  float seed=shape.y;
  float side=sign(pin.x);
  float ratio=lens.x*.596/eye.w;
  float shrink=mix(1.,.675,narrow);
  float clearance=smoothstep(8.6,11.35,pin.z);
  vec3 hook=pin.xyz;
  hook.x*=ratio;
  hook.x+=side*narrow*(.31*clearance+.093+pin.z*.081*smoothstep(.12,.38,(pin.y-.89)/pin.z)*smoothstep(1.1,1.9,pin.z));
  float H=pin.w*shrink;
  float W=H*shape.w;
  // The foremost pair has shorter stays to keep the opening legible in portrait.
  float bridle=1.-smoothstep(1.085,1.22,pin.z);
  hook.x+=side*narrow*.043*bridle;
  hook.y+=.14*narrow*smoothstep(1.56,1.98,hook.y);
  // Advection along the path and a second current across the strings.
  float incoming=t*1.46-pin.z*.96+pin.x*.78-pin.y*.36;
  float crossWind=t*.71+pin.x*1.3+pin.z*.39;
  float phase=seed+1.1*t;
  float gust=.55*sin(incoming)+.29*sin(crossWind)+.16*sin(2.2*t+seed);
  float swing=.39*sin(incoming-.49)+.36*sin(phase)+.25*cos(crossWind-.35);
  float yaw=shape.x+.46*swing+.13*cos(phase*1.77);
  // Keep the two large sheets out of the headline as the user brushes inward.
  float draft=(1.-bridle*(.57+.19*narrow))*(1.-.14*smoothstep(7.,11.,pin.z-eye.z));

  vec2 lead=wake.xy*draft,tail=wake.zw*draft;
  vec2 lag=lead-tail;
  yaw+=.38*lead.x*(.48+.52*sin(seed))+.28*lead.y*cos(seed)+.23*lag.x;
  vec3 axis=vec3(cos(yaw),0.,sin(yaw));
  vec3 normal=vec3(-axis.z,0.,axis.x);
  vec3 displacement=(vec3(.15*gust,.016*swing*swing,.095*swing)+.09*normal*sin(phase)) * H;
  displacement*=1.-.46*narrow*bridle;
  vec2 push=vec2(.213*lead.x,.103*lead.y+.053*lead.x*sin(seed+.7));
  displacement+=H*vec3(push.x,.035*lead.y+.35*dot(push,push),push.y);
  hook+=displacement;
  uv=coords;
  #ifdef WIRE
    float span=5.8-hook.y;
    pos=hook-displacement*coords.y+vec3(0.,span*coords.y,0.);
    float pixel=(pos.z-eye.z)/(eye.w*lens.w);
    pos.x+=(coords.x-.5)*max(.00069,pixel*1.46);
    fiber=vec4(0.,0.,0.,(.082+.076*shape.z)*mix(.038,1.,1.-smoothstep(1.8,5.8,pin.z-eye.z)));
  #else
    float u=coords.x-.5;
    float v=coords.y;
    float twist=(.40*sin(phase+1.5)+.27*gust+.15*sin(incoming-2.55*v))*v;
    float pitch=.13*sin(seed)+.39*gust+.17*cos(phase-.85);
    float curl=.55*sin(incoming+seed*.14-1.9*v)+.25*cos(seed+v*1.5)+.21*sin(t*2.64+seed);
    pitch*=1.-bridle*(.28+.38*narrow);
    curl*=1.-bridle*(.3+.38*narrow);
    float flutter=.23*sin(4.2*t+seed-4.4*v+u);
    // Upper fibres move first. The lower edge catches up and briefly overshoots.
    float pressure=.39*lead.y-.18*lead.x*axis.z;
    pitch+=pressure;
    twist+=v*(.43*tail.x*cos(seed)+.31*tail.y*sin(seed)+.40*lag.x);
    curl+=.47*tail.y-.18*tail.x*axis.z+.27*lag.y;
    flutter+=(.52*lag.y+.32*lag.x)*sin(4.6*v+2.*u+seed);
    // Integrate the tangent of the bending strip, so it cannot stretch in a gust.
    vec2 drop=vec2(0.);
    for(int i=0;i<4;i++){
      float s=(float(i)+.5)*.25*v;
      float angle=pitch+s*(curl+s*flutter)+.08*sin(6.2*s+phase);
      drop+=vec2(cos(angle),sin(angle))*.25*v*H;
    }
    vec3 across=axis*cos(twist)+normal*sin(twist);
    float roll=(.115*swing+.078*cos(phase)*v+.06*sin(seed))*(1.-.64*bridle*narrow);
    roll+=.235*mix(lead.x,tail.x,v)+.067*lag.y*cos(seed);
    float edge=(.059*sin(seed+v*1.9)+.055*cos(t*2.08-3.4*v+seed))*4.*u*u;
    float tension=exp(-v*7.)*sin(3.14159*abs(u))*sin(seed);
    float crinkle=.006*sin(16.*u+v*3.8+seed)+.005*sin(9.*u+8.*v+phase)+.017*tension;
    pos=hook+across*(W*u*cos(roll)+sin(roll)*drop.x)
        +vec3(0.,-drop.x*cos(roll)+u*W*sin(roll),0.)
        +normal*(drop.y+(edge+crinkle)*W);
    float slope=pitch+v*(curl+v*flutter)+.08*sin(6.2*v+phase);
    float ripple=(.059*sin(seed+v*1.9)+.055*cos(t*2.08-3.4*v+seed))*8.*u+.096*cos(16.*u+v*3.8+seed)+.045*cos(9.*u+8.*v+phase)+.05*exp(-v*7.)*sign(u)*cos(3.14159*u)*sin(seed);
    N=normalize(cross(across+ripple*normal+vec3(0.,sin(roll),0.),
      normal*sin(slope)+vec3(0.,-cos(slope),0.)+across*sin(roll)));
    fiber=vec4(shape.z,seed,.6*gust,side);
  #endif
  #ifdef LIGHT_PASS
    gl_Position=vec4(lightSpace(pos)*2.-1.,1.);
  #else
    gl_Position=project(pos);
  #endif
}`;
  const compile=(kind,code)=>{
    const sh=gl.createShader(kind);gl.shaderSource(sh,common+code);gl.compileShader(sh);
    return sh;
  };
  const pending=[];
  const program=(v,f)=>{
    const pr=gl.createProgram();
    const vert=compile(gl.VERTEX_SHADER,v),frag=compile(gl.FRAGMENT_SHADER,f);
    gl.attachShader(pr,vert);gl.attachShader(pr,frag);
    gl.deleteShader(vert);gl.deleteShader(frag);
    const material={pr};
    pending.push(finishLink(gl,pr,signal).then(()=>{
      gl.useProgram(pr);
      for(const [unit,n] of ['tide','writer','stock','picture','zbuffer','shadowMap'].entries()){
        gl.uniform1i(gl.getUniformLocation(pr,n),unit);
      }
      material.loc=['eye','lens','beat','unfold'].map(n=>gl.getUniformLocation(pr,n));
    }));
    return material;
  };
  const backdrop=program(quad,`in vec2 uv;
out vec4 color;
uniform sampler2D tide;
uniform sampler2D writer;
float shade(vec2 q,vec2 s){q/=s;return exp(-dot(q,q));}
void main(){
  float p=beat.x,t=beat.y,h=lens.y,b=beat.w;
  float depth=desk-eye.z;
  float unit=eye.w*width/depth;
  float shore=h+(b-h)*.54;
  float sky=min(1.,uv.y/h);
  float sea=sat((uv.y-h)/(shore-h));
  float land=sat((uv.y-shore)/(1.-shore));


  float wave=sin(uv.x*52.+sea*23.+t*.85)*sin(16.*sea-t*.94)*.0017;
  float ripple=sin(pi*sea)*wave;
  float v=.599*sky+.14*sea+.261*land*(1.-.32*p)+ripple;
  float u=.5+(uv.x-.5)*min(1.,lens.x/1.68)*(1.-p*.18-.34*land*p)+lens.z*.67;
  vec3 rgb=texture(tide,vec2(u,v)).rgb;
  float reveal=smoothstep(.23,.348,unfold.x);
  vec2 q=(uv-vec2(.5+unfold.z,b))*vec2(lens.x,1.)/unit;
  vec3 shoreColor=rgb;
  float center=exp(-.85*pow(abs(q.x),2.));
  vec2 ref=vec2(.5+q.x+wave*18.,.97-q.y*2.15+wave*15.);
  vec4 mirror=texture(writer,clamp(ref,0.,1.));
  float pools=smoothstep(.09,.43,rgb.r)*smoothstep(-.014,.025,q.y)*(1.-smoothstep(.08,.48,q.y));
  rgb=mix(rgb,mix(rgb,mirror.rgb,.42),mirror.a*pools);
  rgb*=1.-.47*shade(q+vec2(0.,.006),vec2(.55,.032))-.42*shade(q+vec2(.07,0.),vec2(.16,.012));
  rgb*=1.-.52*shade(vec2(abs(q.x)-.407,q.y+.013),vec2(.10,.009));
  float pool=.62+.38*sin(land*156.+sin(uv.x*18.)*2.+t*.3);
  rgb+=vec3(.20,.114,.03)*pools*center*pool;
  rgb=mix(shoreColor,rgb,reveal);
  float haze=exp(-abs(h-uv.y)*12.);
  rgb=mix(rgb,vec3(.63,.55,.51),.09*haze);
  rgb+=vec3(.125,.073,.019)*haze*sat(abs(uv.x-.5)*4.)*(1.-p);
  color=vec4(rgb,1.);
}`);
  const figure=program(`layout(location=0) in vec2 coords;
out vec2 uv;
void main(){
  uv=coords;
  vec2 pt=uv*vec2(1536.,1024.);
  float t=beat.y;
  float lift=sin(t*1.48-.65);
  float head=1.-smoothstep(164.,242.,pt.y);
  float sleeve=smoothstep(797.,992.,pt.x)*(1.-smoothstep(447.,502.,pt.y));
  float pen=smoothstep(956.,1014.,pt.x)*(1.-smoothstep(405.,446.,pt.y));
  float phase=fract(t/3.78);
  float write=smoothstep(.01,.09,phase)*(1.-smoothstep(.72,.81,phase));
  float line=smoothstep(.015,.79,phase)-smoothstep(.815,.99,phase);
  float stroke=sin(18.3*t+sin(4.4*t)*2.)+.45*sin(27.4*t);
  float pause=sin(smoothstep(.79,1.,phase)*pi);
  pt+=((rotation(.023*lift+.012*pause)-mat2(1.))*(pt-vec2(746.,179.)))*head;
  pt.x+=sleeve*(31.*line-8.+stroke*2.67*write);
  pt.y+=sleeve*(2.84*cos(t*16.7)*write-6.7*pause-1.6*line);
  pt+=pen*((rotation(.048*stroke*write-.13*pause)-mat2(1.))*(pt-vec2(1020.,417.)));
  float torso=exp(-pow(abs((pt.x-684.)/217.),4.))*(1.-smoothstep(284.,480.,pt.y));
  pt.xy+=vec2(1.8*lift+3.*line,-1.5*lift)*torso;
  vec2 local=vec2(pt.x-768.,1008.-pt.y)*width/1536.;
  float relief=.047*torso-.07*exp(-pow(abs((pt.x-673.)/211.),4.))*smoothstep(482.,757.,pt.y)*(1.-smoothstep(770.,966.,pt.y));
  gl_Position=project(vec3(local,desk+relief));
}`,`in vec2 uv;
uniform sampler2D writer;
out vec4 color;
void main(){
  vec4 c=texture(writer,uv,-.62);
  if(c.a<.038) discard;
  c.rgb=mix(c.rgb*vec3(.986,.986,.99),vec3(.44,.47,.55)*c.a,.075-.053*beat.x);
  color=c;
}`);
  // Orthographic coordinates shared between the overhead diffuse light and
  // the viewer. Store only the first paper surface seen from the light.
  const shadow=program('#define LIGHT_PASS\n'+leaf,`void main(){}`);
  const sheet=program(leaf,`in vec2 uv;
in vec4 fiber;
in vec3 pos;
in vec3 N;
uniform sampler2D stock;
uniform highp sampler2DShadow shadowMap;
out vec4 color;
float visibility(vec3 p,float face){
  vec3 tc=lightSpace(p);
  // Depth bias grows as the receiving paper turns away from the softbox.
  tc.z-=.0051+.010*(1.-face);
  vec2 stepUV=1.34/vec2(textureSize(shadowMap,0));
  vec2 diag=stepUV*vec2(1.,-1.);
  return .36*texture(shadowMap,tc)+.16*(
    texture(shadowMap,tc+vec3(stepUV,0.))+texture(shadowMap,tc-vec3(stepUV,0.))+
    texture(shadowMap,tc+vec3(diag,0.))+texture(shadowMap,tc-vec3(diag,0.)));
}
void main(){
  vec3 surface=normalize(N);
  vec3 dir=normalize(eye.xyz-pos);
  float d=pos.z-eye.z;
  float seed=fiber.y;
  vec3 L=normalize(vec3(.39,1.,.71));
  float lit=abs(dot(L,surface));
  float facing=abs(dot(surface,dir));
  float sky=abs(surface.y);
  float fresnel=pow(1.-facing,2.8);
  float sun=visibility(pos,lit);
  float shade=1.-sun;
  vec2 pitch=max(fwidth(uv),vec2(.00005));
  // The red channel is the paper pulp. Green holds low-pressure marks,
  // blue holds the longer strands which scatter light at the deckle.
  vec3 stock0=texture(stock,uv,-.28).rgb;
  vec2 offset=vec2(fract(seed*.164),fract(seed*.275));
  vec3 stock1=texture(stock,uv*2.09+offset,-.34).rgb;
  float fibres=(stock0.r-.50)*.148+(stock1.r-.50)*.118+(stock0.b-.50)*.062;
  float impression=(stock0.g-.5)*(.25+.295*fiber.x);
  float soft=smoothstep(.003,.032,max(pitch.x,pitch.y));
  vec2 edge=min(uv,1.-uv);
  float burr=(stock0.b-.5)*.007+(stock1.r-.5)*.003;
  vec2 dist=(edge-vec2(.00128+burr))/pitch;
  float rim=min(dist.x,dist.y);
  float feather=smoothstep(-.52,.82,rim);
  float thin=1.-smoothstep(.26,1.34,rim);
  // A tiny punched suspension point and pressed lip, only large enough
  // to resolve on the nearest sheets. Keep the thread aligned to the pin.
  vec2 eyelet=(uv-vec2(.5,.021))*vec2(.683,1.);
  float hole=length(eyelet);
  float key=smoothstep(.001,.005,.006-min(.006,pitch.y));
  float holeAA=max(.00015,fwidth(hole));
  float cutout=(1.-smoothstep(.0036-holeAA,.0036+holeAA,hole))*key;
  float ring=(1.-smoothstep(.0005,.002+holeAA,abs(hole-.006)))*key;
  float lip=ring*clamp(-eyelet.y*166.,-1.,1.);
  feather*=1.-.9*cutout;
  float deckle=exp(-min(edge.x,edge.y)*143.);
  // Gentle tension at the hanging point and a slight curl on the low edge.
  float pressure=exp(-length((uv-vec2(.5,.021))*vec2(38.,52.)));
  float roll=sin(5.8*uv.y+seed+fiber.z);
  float wash=sin(2.92*uv.x+3.87*uv.y+seed*.73);
  float trough=exp(-abs(uv.y-.91-.083*roll)*11.);
  float bounce=1.-smoothstep(.12,.92,uv.y);
  float depth=smoothstep(2.,11.,d);
  float rimSky=abs(dot(surface,normalize(vec3(-.79*fiber.w,.29,.53))));
  float daylight=.53+.136*fiber.x+.139*rimSky+.096*lit+.061*sky;
  daylight+=(.075+.124*lit*lit)*sun-.095*shade;
  daylight+=.051*wash+.045*roll-.038*trough+.046*uv.y;
  daylight-=.068*bounce+.082*pressure;
  daylight+=.115*fresnel+.064*deckle+.104*thin+.095*lip-.098*cutout;
  // Use the existing pulp and embossed marks, with a near-plane depth gate.
  vec2 finger=(gl_FragCoord.xy/vec2(lens.w*lens.x,lens.w)-vec2(unfold.x,1.-unfold.y))*vec2(lens.x,1.);
  float crisp=(1.-smoothstep(.034,.227,length(finger)))*unfold.z*(1.-smoothstep(2.7,8.,d));
  daylight+=(fibres*(1.-.32*soft)+impression*(1.-.5*soft))*(1.+crisp*.83)+crisp*(.021+.035*deckle);
  daylight-=.054*(1.-smoothstep(.66,2.14,d));
  // Compress the high values into pearl white, retaining relief in the
  // transmitted highlights. Cool sky in the hollows, warm rim near the sea.
  float catchInk=smoothstep(.145,.32,beat.x)*(1.-smoothstep(.39,.472,beat.x));
  float silver=1.-smoothstep(.0,.235,abs(uv.y-((beat.x-.19)*5.1+.085*sin(seed))));
  daylight+=catchInk*((.57-2.1*impression)*silver*.17+impression*.62+thin*.065);
  float softWhite=max(0.,daylight-.816);
  float value=min(.816,daylight)+.146*(1.-exp(-softWhite*6.84));
  vec3 c=vec3(value);
  float warmth=smoothstep(.58,.966,value)*(.69+.31*sun);
  c+=mix(vec3(-.004,-.005,.002),vec3(.022,.006,-.026),warmth);
  float horizon=exp(-1.9*abs(pos.y-.82));
  c+=horizon*(.35+.65*sun)*vec3(.022,.004,-.015);
  c=mix(c,vec3(.552,.573,.611),depth*.21);
  float alpha=(.943+.043*fiber.x-.035*sky)*feather;
  color=vec4(c*alpha,alpha);
}`);
  const wire=program('#define WIRE\n'+leaf,`in vec2 uv;
in vec4 fiber;
in vec3 pos;
out vec4 color;
void main(){
  float alpha=fiber.w*(1.-smoothstep(.04,.49,abs(uv.x-.5)))*1.56;
  alpha*=smoothstep(.62,2.4,pos.z-eye.z);
  alpha*=smoothstep(.11,.31,abs(gl_FragCoord.x/(lens.w*lens.x)-.5))+.18;
  alpha*=1.-beat.z*.66;
  float sweep=1.-smoothstep(.0,.18,abs(uv.y+.035*pos.z-.93+beat.x*3.36));
  alpha*=1.+smoothstep(.055,.145,beat.x)*sweep*3.4;

  color=vec4(vec3(.906,.919,.953)*alpha,alpha);
}`);
  const film=program(quad,`in vec2 uv;
uniform sampler2D picture;
uniform highp sampler2D zbuffer;
out vec4 color;
void main(){
  vec2 st=vec2(uv.x,1.-uv.y);
  vec2 px=1./vec2(textureSize(picture,0));
  float depth=texture(zbuffer,st).r;
  float inverse=(2.001-2.*depth)*8.3333;
  float lensRadius=clamp((inverse-.379)*3.16,0.,5.)*lens.w/940.;
  // Preserve the actual micro-texture on the focused rows. Only paper
  // passing very close to the camera gets the shallow optical falloff.
  vec3 c=textureLod(picture,st,0.).rgb;
  if(unfold.z>0.){
    float focus=1.-smoothstep(.038,.22,length((uv-unfold.xy)*vec2(lens.x,1.)));
    lensRadius*=1.-.72*focus*unfold.z;
  }
  if(lensRadius>.21){
    vec2 r=px*lensRadius*.557;
    float lod=clamp(log2(1.+lensRadius*.62),0.,3.3);
    vec3 b=textureLod(picture,st+vec2(r.x,r.y),lod).rgb
          +textureLod(picture,st-vec2(r.x,r.y),lod).rgb
          +textureLod(picture,st+vec2(r.x,-r.y),lod).rgb
          +textureLod(picture,st+vec2(-r.x,r.y),lod).rgb;
    c=mix(c,b*.25,smoothstep(.21,1.94,lensRadius));
  }
  vec3 halation=textureLod(picture,st,4.8).rgb;
  c+=max(halation-.636,vec3(0.))*.063;
  c*=1.-.095*smoothstep(.31,.78,length(uv-.5));
  float y=dot(c,vec3(.213,.715,.072));
  c=mix(vec3(y),c,.936)+mix(vec3(.007,.008,.014),vec3(.011,.008,.004),smoothstep(.25,.84,y));
  c+=(noise(gl_FragCoord.xy)-.5)*.009;
  color=vec4(c,1.);
}`);
  const [[sea,author,stock]]=await Promise.all([sheets,Promise.all(pending)]);
  await yieldRender();
  if(signal?.aborted){stock.close?.();return}
  const gusts=makeWake(pages),dynamic=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);
  gl.bufferData(gl.ARRAY_BUFFER,gusts.wave,gl.DYNAMIC_DRAW);
  // Keep every sheet in the light pass, the wire pass and hit testing.
  // For the camera, reject only sheets whose entire swept volume lies
  // outside the frustum. Front and back retain their original draw order.
  function bank(start,end){
    const buffer=gl.createBuffer(),data=new Float32Array((end-start)*12);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
    function visible(eye,lens,narrow,count){
      const [x,y,z,f]=eye,[aspect,horizon,shift]=lens;
      const scale=aspect/f,ratio=scale*.596;
      const side=scale*(.5+Math.abs(shift)),up=horizon/f,down=(1-horizon)/f;
      const shrink=1-.325*narrow;
      let offset=0;
      for(let i=start;i<Math.min(count,end);i++){
        const page=pages[i],h=page[3]*shrink;
        // A strip can bend by at most its length, plus width, roll,
        // displacement and brush. Portrait pushes the banks farther out.
        const reach=2.2*h,far=page[2]-z+reach;
        if(far<=0||Math.abs(page[0]*ratio-x)>side*far+reach)continue;
        const dy=page[1]-y;
        if(dy>up*far+1.4*h||dy< -down*far-1.4*h-.14*narrow)continue;
        data.set(page,offset);
        for(let j=0;j<4;j++)data[offset+8+j]=gusts.wave[4*i+j];
        offset+=12;
      }
      if(offset){
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,offset);
      }
      return offset/12;
    }
    return {buffer,visible};
  }
  function mesh(cols,rows,instances){
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    const verts=new Float32Array((rows+1)*(cols+1)*2),idx=new Uint16Array(rows*cols*6);
    let v=0,z=0;
    for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
      verts[v++]=x/cols;verts[v++]=y/rows;
      const i=y*(cols+1)+x;
      if(x<cols&&y<rows){
        idx[z++]=i;idx[z++]=i+cols+1;idx[z++]=i+1;
        idx[z++]=i+1;idx[z++]=i+cols+1;idx[z++]=i+cols+2;
      }
    }
    const buffer=(data,type=gl.ARRAY_BUFFER)=>{
      gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW);
    };
    buffer(verts);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0);
    buffer(idx,gl.ELEMENT_ARRAY_BUFFER);
    if(instances){
      const packed=instances.buffer;
      if(packed)gl.bindBuffer(gl.ARRAY_BUFFER,packed);
      else buffer(new Float32Array(instances.flat()));
      const attribute=(i,stride,offset)=>{
        gl.vertexAttribPointer(i,4,gl.FLOAT,false,stride,offset);
        gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1);
      };
      const stride=packed?48:32;
      attribute(1,stride,0);attribute(2,stride,16);
      if(packed)attribute(3,stride,32);
      else{
        gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);
        attribute(3,0,0);
      }
    }
    gl.bindVertexArray(null);
    return n=>{if(!n)return;gl.bindVertexArray(vao);gl.drawElementsInstanced(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0,n);gl.bindVertexArray(null)};
  }
  const threads=mesh(1,1,pages),proxy=mesh(2,4,pages),actor=mesh(128,88);
  const cut=pages.findIndex(p=>p[2]<6.24);
  const farBank=bank(0,cut),nearBank=bank(cut,pages.length);
  const back=mesh(compact?4:5,compact?7:8,farBank);
  const front=mesh(compact?9:12,compact?14:19,nearBank);
  const movingBack=mesh(2,4,farBank);
  // Distant pages still use the same pins, wind, light and front/back order.
  // At low pixel counts the smaller bends fall below the size of a pixel.
  const distant=mesh(1,2,farBank),close=mesh(3,5,nearBank);
  const movingActor=mesh(48,32),movingShadow=mesh(1,2,pages);
  const movingFront=mesh(compact?4:5,compact?6:8,nearBank);
  const tex=gl.TEXTURE_2D;
  function texture(unit,img,depth=false){
    gl.activeTexture(gl.TEXTURE0+unit);
    const e=gl.createTexture();gl.bindTexture(tex,e);
    const filter=depth?gl.NEAREST:gl.LINEAR;
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,axis,gl.CLAMP_TO_EDGE);
    gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,filter);gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,filter);
    if(img){
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,unit===1);
      gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(tex);
    }
    return e;
  }
  let materialTexture;
  try{
    for(const [unit,image] of [sea,author,stock].entries()){
      await yieldRender();
      if(signal?.aborted)return;
      materialTexture=texture(unit,image);
    }
  }finally{stock.close?.()}
  const rgb=texture(3),depth=texture(4,null,true),fb=gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(tex,materialTexture);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,k,gl.MIRRORED_REPEAT);
  const shadowSize=compact?768:1152;
  const lightDepth=texture(5),projector=gl.createFramebuffer();
  gl.texImage2D(tex,0,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  gl.texParameteri(tex,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(tex,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  gl.bindFramebuffer(gl.FRAMEBUFFER,projector);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,lightDepth,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow target incomplete');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  let W=0,H=0,cssW=0,cssH=0,coarse=false;
  function budget(moving){
    return motionBudget(gl,moving,pixelBudget,compact?365000:595000,165000);
  }
  function resize(pixels){
    coarse=pixels<=180000;
    const w=cssW=canvas.clientWidth,h=cssH=canvas.clientHeight;
    const scale=Math.min(2.25,Math.max(devicePixelRatio||1,1.14),Math.sqrt(pixels/(w*h)));
    const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
    if(width===W&&height===H)return;
    W=canvas.width=width;H=canvas.height=height;
    gl.viewport(0,0,W,H);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.activeTexture(gl.TEXTURE3);
    gl.texImage2D(tex,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(tex,gl.TEXTURE_MAX_LEVEL,Math.max(0,Math.min(5,Math.floor(Math.log2(Math.max(W,H))))));
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,rgb,0);
    gl.activeTexture(gl.TEXTURE4);
    gl.texImage2D(tex,0,gl.DEPTH_COMPONENT24,W,H,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tex,depth,0);
  }
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  // Choose a stable set of pages once per aspect, then project their pins
  // with the paper camera. IDs must not change if the scroll reverses.
  const anchors=new Float32Array(32*4);
  let pinned=[],pinAspect=0;
  function pins(e,l,narrow,t){
    const [x,y,z,f]=e,[a,horizon,shift]=l;
    function project(i,cx,cy,cz,base,offset){
      const [X,Y,Z,h,yaw,seed,stock,aspect]=pages[i],d=Z-cz;
      if(d<.35)return [0,0,0,0];
      const px=X*a*.596/f+Math.sign(X)*narrow*(.31*smooth((Z-8.6)/2.75)+.093+
        Z*.081*smooth(((Y-.89)/Z-.12)/.26)*smooth((Z-1.1)/.8));
      const py=Y+.14*narrow*smooth((Y-1.56)/.42);
      const height=h*(1-.325*narrow)*f/d;
      return [.5+offset+(px-cx)*f/(a*d),base-(py-cy)*f/d,
              height*aspect*(.5+.29*Math.abs(Math.cos(yaw)))/a,height];
    }
    if(pinAspect!==a){
      pinAspect=a;pinned=[];
      const p=smooth(.319*(1.245-.245*.319));
      const cz=(11.4-Math.max(2.41,2.18*f/(a*1.36)))*p;
      const cy=.94+.034*p+.028*Math.sin(p*6.28);
      const base=.844+.029*p-.061*narrow-.034*narrow*p-cy*f/(11.4-cz);
      const banks=[[],[]];
      for(let i=0;i<pages.length;i++){
        const [u,v,,height]=project(i,0,cy,cz,base,0);
        if(u>.025&&u<.975&&Math.abs(u-.5)>.128&&height>.034&&height<.32&&v+height*.5>.02&&v+height*.5<.985)
          banks[Number(u>.5)].push([i,v+height*.5]);
      }
      for(const bank of banks){
        bank.sort((a,b)=>a[1]-b[1]);
        for(let j=0;j<16;j++)pinned.push(bank[Math.floor((j+.5)*bank.length/16)]?.[0]??-1);
      }
    }
    for(let j=0;j<32;j++){
      const i=pinned[j];
      if(i<0){anchors[j*4+3]=0;continue}
      const pin=project(i,x,y,z,horizon,shift);
      const [X,Y,Z,,yaw,seed]=pages[i],time=t*.838;
      const wind=time*1.46-Z*.96+X*.78-Y*.36,phase=seed+1.1*time;
      const breeze=.55*Math.sin(wind)+.29*Math.sin(time*.71+X*1.3+Z*.39)+.16*Math.sin(2.2*time+seed);
      pin[0]+=pin[3]*(.15*breeze-.09*Math.sin(yaw)*Math.sin(phase))/a;
      anchors.set(pin,4*j);
    }
  }
  let shadowTime=-1,shadowAspect=0;
  function draw(k,t,point,accent,moving){
    const turn=1;
    const a=cssW/cssH,m=smooth((1.47-a)/.98);
    const f=1.134-.326*m;
    const finalDistance=Math.max(2.41,2.18*f/(a*1.36));
    const p=smooth(k*(1.245-.245*k));
    const phone=Number(split.matches);
    const axis=0;
    const x=(.092*Math.sin(7.3*p)+.015*Math.sin(12.63*p))*Math.sin(p*Math.PI)*(1.-.53*m);
    const z=(11.4-finalDistance)*p,y=.94+.034*p+.028*Math.sin(p*6.28);
    const foot=.844+.029*p-.061*m-.034*m*p;
    const e=[x,y,z,f],l=[a,foot-y*f/(11.4-z),x*f/(a*(11.4-z)),H],b=[p,t,m,foot];
    if(k>.116)pins(e,l,m,t);
    let count=pages.length;
    while(count>0&&pages[count-1][2]<z-.55)count--;
    const wake=brushing&&gusts.apply(e,l,m,count,t,cssW,cssH);
    if(wake){
      gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,wake);
    }
    function use(mtl){
      gl.useProgram(mtl.pr);gl.uniform4fv(mtl.loc[0],e);gl.uniform4fv(mtl.loc[1],l);gl.uniform4fv(mtl.loc[2],b);
      if(mtl.loc[3]){
        if(mtl===film||mtl===sheet)gl.uniform4f(mtl.loc[3],point?.x??.5,point?.y??.5,accent,0);
        else gl.uniform4f(mtl.loc[3],turn,phone,axis,0);
      }
    }
    // Depth-only pass. No screen-space shadow pasted on the sea or the sky.
    // The light is in world space. The camera can move between shadow
    // updates, but a change of aspect or a stationary view needs a fresh map.
    if(!moving||a!==shadowAspect||t-shadowTime>=(coarse?.16:.08)){
      gl.bindFramebuffer(gl.FRAMEBUFFER,projector);
      gl.viewport(0,0,shadowSize,shadowSize);
      gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);use(shadow);(coarse?movingShadow:proxy)(pages.length);
      shadowTime=t;shadowAspect=a;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W,H);
    gl.disable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    use(backdrop);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.BLEND);gl.enable(gl.DEPTH_TEST);
    use(figure);(moving?movingActor:actor)(1);
    gl.depthMask(false);use(wire);threads(count);gl.depthMask(true);
    use(sheet);
    (coarse?distant:moving?movingBack:back)(farBank.visible(e,l,m,count));
    (coarse?close:moving?movingFront:front)(nearBank.visible(e,l,m,count));
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
    gl.activeTexture(gl.TEXTURE3);gl.generateMipmap(tex);
    use(film);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {draw,resize,budget,count:pages.length,gusts,anchors};
}
const scene=await makeScene();
if(signal?.aborted)return;
let size='',previous=0,clock=0,rendered='',last=-100;
return {
 count:scene.count,anchors:scene.anchors,
 clear(){if(inView){inView=brushing=false;previous=0;brush.cancel();scene.gusts.clear();rendered=''}},
 paint({k,now,left,top,scale,key,point,moving=false}){
   brushing=true;
   inView=true;viewLeft=left;viewTop=top;viewScale=scale;
   const pixels=scene.budget(moving);
   const raster=key+'/'+pixels;
   if(size!==raster){scene.resize(pixels);size=raster;rendered=''}
   const age=point?Math.max(0,now-point.t):2000;
   const accent=1-smooth((age-145)/660);
   const signature=(moving?'moving':'still')+k.toFixed(5)+(accent>0?'/'+point.x.toFixed(3)+'/'+point.y.toFixed(3)+'/'+Math.round(36*accent):'');
   if(signature===rendered&&!scene.gusts.moving)return accent>0;
   if(rendered&&now-last<(signature===rendered?28:12))return true;
   last=now;
   clock+=previous?Math.max(.004,Math.min((now-previous)/1000,.06)):0;
   previous=now;
   scene.draw(k,clock,point,accent,moving);
   rendered=signature;
   return scene.gusts.moving||accent>0;
 }
}
}
