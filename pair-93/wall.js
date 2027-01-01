import {motionBudget} from '../folio-93/motion-budget.js?v=44.26';
// A fixed plaster wall. The low-resolution mask holds pressure alone, never text.
const vertex=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID << 1) & 2,gl_VertexID & 2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const plaster=`
uniform vec2 viewport,light;
uniform sampler2D pressure;
in vec2 uv;
layout(location=0) out vec4 outColor;
float pressureAt(float noise){
  float mask=texture(pressure,uv).r;
  return smoothstep(.015,1.,mask*(.974+noise*.42));
}
float relief(float untouched,float band,float force,float reveal,float pupil,float title,float trace,float line,float fade){
  float lift=clamp(untouched*band*fade+(1.06-untouched*.78)*force*reveal+.165*pupil,0.,1.16)*title;
  lift=max(lift,trace*(1.-.66*line)*(.72+.21*band));
  return lift;
}
float surface(float high,float shade,float lift,float wall,float noise,out float raking){
  float depth=high*lift;
  vec2 slope=vec2(dFdx(depth),dFdy(depth))*clamp(viewport.x/1700.,.54,1.37);
  vec3 N=normalize(vec3(-slope*5.,1.));
  vec3 key=normalize(vec3(-.68+light.x*.48,.68-light.y*.38,1.06));
  float matte=.89+.04*noise;
  raking=dot(N,key)-key.z;
  float value=wall+shade*lift*1.42+(.125*raking+(N.z-1.)*.04)*matte;
  value+=max(0.,depth)*.046;
  return value;
}`;
const highlights=`
float bell(vec2 d,vec2 radius){
  vec2 p=d/radius;
  return exp(-dot(p,p)*1.65);
}
float birdLight(vec2 p){
  float lead=bell(p-vec2(.605,.287),vec2(.237,.243));
  float petal=bell(p-vec2(.8,.78),vec2(.241,.265));
  return mix(.028,.72,lead)+.66*petal;
}
vec2 gardenLight(vec2 q){
  float corner=.018+.62*bell(q-vec2(.071,.97),vec2(.19,.27));
  float soft=.025+.24*bell(q-vec2(.2,.37),vec2(.23,.29))+.14*bell(q-vec2(.8,.84),vec2(.24,.24));
  return vec2(soft,corner);
}`;

// The three images drift at different rates. Cache material properties
// in artwork coordinates, so a native pan never reuses a frozen screen.
// Keep the original green channel for the full shader and stationary lens.
const materials=`#version 300 es
precision highp float;
${highlights}
uniform highp sampler2D bird,flowers,frame,elevation;
layout(location=0) out vec4 swallow;
layout(location=1) out vec4 garden;
layout(location=2) out vec4 glasses;
void main(){
  vec2 p=gl_FragCoord.xy/vec2(textureSize(bird,0));
  ivec2 pixel=ivec2(gl_FragCoord.xy);
  vec3 height=texture(elevation,p).rgb;
  float noise=texture(flowers,p*.73+.12).g;
  swallow=vec4(height.r,texelFetch(bird,pixel,0).g,birdLight(p),noise);
  garden=vec4(height.g,texelFetch(flowers,pixel,0).g,gardenLight(p));
  glasses=vec4(height.b,texelFetch(frame,pixel,0).g,0.,1.);
}`;

const fragment=pan=>`#version 300 es
${pan?'#define PAN':''}
precision highp float;
${highlights}
${plaster}
uniform sampler2D bird,flowers,frame,elevation;
#ifdef PAN
const bool prepare=false;
const float finale=0.,attention=0.;
#else
uniform bool prepare;
uniform float finale,attention;
#endif
layout(location=1) out vec4 levels;
layout(location=2) out vec4 backing;
uniform vec4 mixArt;
uniform float drift;
uniform vec3 focus;

void main(){
  float aspect=viewport.x/viewport.y;
#ifdef PAN
  const float mobile=1.,vertical=1.;
#else
  float mobile=1.-smoothstep(.82,1.16,aspect);
  float vertical=step(aspect,1.08);
#endif
  // Trace a shallow biconvex patch in screen space. Only the relief is
  // sampled through it. The type and the grain of the plaster stay still.
  vec2 metric=vec2(aspect,1.);
  float radius=min(.229,aspect*.316);
  vec2 ray=(uv-focus.xy)*metric/radius;
  float rr=dot(ray,ray);
  float power=prepare?0.:focus.z*max(mixArt.x,finale);
  float pupil=power*(1.-smoothstep(.52,1.04,rr));
  float rim=power*(1.-smoothstep(.0,.042,abs(rr-.811)));
  vec2 view=uv-(uv-focus.xy)*(.057+.034*(1.-min(1.,rr)))*pupil;
  float a=aspect/(1672./941.);
  vec2 cover=vec2(min(a,1.),min(1./a,1.));
  vec2 p=(view-.5)*cover+vec2(.5+.114*mobile,.50+mobile*.086+drift);
  float cut=1.;
  if(vertical>.5){
    // Give a narrow screen two undistorted views of the wall, joined in negative space.
    float upper=1.-step(.475,uv.y);
    float span=mix(.468,.522,upper);
    p=vec2(mix(.453,.369,upper)+view.x*span,
      mix(.725,.398,upper)+(view.y-mix(.819,.239,upper))*span/a+drift*.44);
    cut=smoothstep(.014,.145,abs(uv.y-.475))*
      smoothstep(-.01,.079,p.y)*(1.-smoothstep(.9,1.,p.y));
    float split=smoothstep(.53,.667,p.y+.49*(p.x-.615));
    cut*=mix(split,1.-split,upper);
  }
  // On the last leaf the swallow rises above the monogram.
  // Leave quiet space for the seal while avoiding reflected seams at the edges.
  p=mix(p,(p-.5)*.875+vec2(.362,.554),finale*(1.-vertical));
  p.y+=finale*vertical*.046;
  // Lift the far end of the wing around the shoulder. Let the shadow
  // lag behind the upper surface, leaving the engraved body in place.
  vec2 off=(p-vec2(.53,.391))*vec2(1.777,1.);
  float lengthwise=dot(off,vec2(.68,-.733));
  float across=dot(off,vec2(.733,.68));
  float wing=smoothstep(.025,.48,lengthwise)*(1.-smoothstep(.085,.24,abs(across)));
  float curl=bell(p-vec2(.812,.776),vec2(.19,.229));
  float gesture=finale*(.26*finale+attention*.72+.31*pupil);
  p+=gesture*(vec2(-.008,.022)*wing+vec2(.005,-.01)*curl);
  vec2 q=(view-.5)*cover+vec2(.5-.135*mobile+.08*sin(drift*5.),.5+drift*.81);
  q=mix(q,(q-.5)*.87+vec2(.506,.45),finale*(1.-vertical));
  float spread=mix(1.,.83,vertical);
  float opening=mixArt.x*(1.-finale);
  vec2 f=(view-.5)*vec2(spread,spread/a)+vec2(.5,.497+drift*.36);
  vec2 focal=mix(vec2(.652,.455),vec2(.525,.284),vertical);
  vec2 optical=(view-focal)*vec2(.76,.76/a)+vec2(.5,.458+drift*.42);
  f=mix(f,optical,opening);
  float edge=smoothstep(.0,.13,f.y)*(1.-smoothstep(.86,1.,f.y));
  vec2 paperuv=vec2(.046,.057)+vec2(.335,.62)*abs(fract((uv*viewport+vec2(0.,drift*440.))/vec2(1120.,1160.))*2.-1.);
#ifdef PAN
  vec4 paper=texture(bird,paperuv);
  float chalk=paper.g-.873,noise=paper.a-.887;
#else
  float chalk=texture(bird,paperuv).g-.873;
  float noise=texture(flowers,paperuv*.73+.12).g-.887;
#endif
  float wall=.90+chalk*.31+.02*(1.-uv.y-uv.x*.7);
  float force=pressureAt(noise);
  // The optical and floral panels trade places behind the opening swallow.
  float left=1.-smoothstep(.33,.449,p.x);
  float first=mixArt.x*cut;
  float lens=mixArt.y*edge;
  vec3 weight=vec3(first*(1.-left),1.-first*(1.-left)-lens,lens);
  float trace=prepare?0.:opening*edge*clamp(.91*pupil+.54*force+.37*sin(3.14159*opening),0.,1.);
  weight=mix(weight,vec3(0.,0.,1.),trace);
#ifdef PAN
  vec4 swallow=texture(bird,p),gardenMap=texture(flowers,q);
  vec2 glasses=texture(frame,f).rg;
  vec3 ink=vec3(swallow.g,gardenMap.g,glasses.g)-vec3(.863,.887,.89);
  vec3 data=vec3(swallow.r,gardenMap.r,glasses.r)-.498;
  float quiet=swallow.b;
  vec2 petals=gardenMap.ba;
#else
  vec3 ink=vec3(texture(bird,p).g-.863,texture(flowers,q).g-.887,texture(frame,f).g-.89);
  vec3 data=vec3(texture(elevation,p).r,texture(elevation,q).g,texture(elevation,f).b)-.498;
  float quiet=birdLight(p);
  vec2 petals=gardenLight(q);
#endif
  float high=dot(data,weight);
  float shade=dot(ink,weight);
  // Each unvisited area stays calm. Broad, broken highlights give the first clue.
  quiet*=1.-.77*bell(uv-vec2(.51,.504),vec2(.42,.08))*(1.-vertical);
  float untouched=first*mix(quiet,petals.y,left);
  float garden=weight.y*(1.-first)*petals.x;
  untouched+=lens*mixArt.z*(.22+.54*bell(f-vec2(.59,.5),vec2(.48,.4)));
  // Mobile text and controls sit in the still band of the relief.
  float band=1.-.72*mobile*bell(uv-vec2(.35,.498),vec2(.65,.15));
  float title=1.-.82*bell(uv-vec2(.5,.486),vec2(.39,.332))*finale;
  title*=1.-.63*mobile*bell(uv-vec2(.37,.476),vec2(.85,.173))*mixArt.x;
  // Leave enough negative space to read the type when the pointer is over it.
  float line=bell(uv-vec2(.258,.492),vec2(.323,.149))*(1.-vertical)*mixArt.x;
  float reveal=mix(.43,1.,max(first,lens))*(1.-.71*line);
  float grain=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.012;
  wall+=grain-.018*length(uv-.47);
  if(prepare){
    // Store the undistorted opening at the exact screen texel. The trace
    // changes the garden contribution as well as the blended height.
    outColor=vec4(high,shade,data.z,ink.z);
    levels=vec4(untouched,garden,edge,reveal);
    backing=vec4(wall,noise,band,title);
    return;
  }
  untouched+=garden;
  float lift=relief(untouched,band,force,reveal,pupil,title,trace,line,mixArt.w);
  lift+=gesture*(.23*wing+.135*curl);
  float raking;
  float value=surface(high,shade,lift,wall,noise,raking);
  value+=rim*(.036-.052*clamp(dot(ray,vec2(.58,.78)),-1.,1.));
  value+=pupil*(.012+.078*raking);
  if(gesture>.001){
    float shadow=texture(elevation,p-vec2(.006,.013)*gesture).r-.498;
    value-=gesture*(.116*wing+.058*curl)*max(0.,shadow-data.x);
    value+=gesture*(.033*wing+.02*curl)*raking;
    float glide=(lengthwise+.29*across-mix(-.045,.50,attention))/.048;
    float feather=smoothstep(.011,.14,abs(high)+abs(raking)*.67);
    value+=finale*wing*feather*exp(-glide*glide)*(.087+.12*max(0.,raking));
  }
  value+=.055*rim*trace*pow(max(0.,dot(ray,vec2(-.76,-.65))),6.);
  outColor=vec4(vec3(value)+vec3(.014,.005,-.017),1.);
}`;
// Outside the moving pupil only pressure and light change. Read the
// three fixed terms at 1:1 and still compute the normals every frame.
const surround=`#version 300 es
precision highp float;
${plaster}
uniform highp sampler2D reliefMap,levelsMap,paperMap;
uniform float fade;
void main(){
  ivec2 pixel=ivec2(gl_FragCoord.xy);
  vec4 art=texelFetch(reliefMap,pixel,0);
  vec4 tones=texelFetch(levelsMap,pixel,0);
  vec4 paper=texelFetch(paperMap,pixel,0);
  float force=pressureAt(paper.y);
  float trace=tones.z*.54*force;
  vec2 field=mix(art.xy,art.zw,trace);
  float untouched=tones.x+tones.y*(1.-trace);
  float lift=relief(untouched,paper.z,force,tones.w,0.,paper.w,trace,0.,fade);
  float raking;
  float value=surface(field.x,field.y,lift,paper.x,paper.y,raking);
  outColor=vec4(vec3(value)+vec3(.014,.005,-.017),1.);
}`;
const sat=x=>Math.min(1,Math.max(0,x));
function ramp(a,b,t){const x=sat((t-a)/(b-a));return x*x*(3-2*x)}
function link(gl,fragment){
  const program=gl.createProgram();
  for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,code);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    const log=gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(log);
  }
  return program;
}
const sources=['bird','flowers','frame','elevation','pressure'];
function bindMaps(gl,program){
  gl.useProgram(program);
  sources.forEach((name,i)=>gl.uniform1i(gl.getUniformLocation(program,name),i));
}
function wallProgram(gl,pan=false){
  const program=link(gl,fragment(pan));
  bindMaps(gl,program);
  const u=name=>gl.getUniformLocation(program,name);
  return {program,size:u('viewport'),aim:u('light'),mix:u('mixArt'),yOffset:u('drift'),
    focus:u('focus'),finale:u('finale'),attention:u('attention')};
}
function imageTexture(gl,index){
  const tex=gl.createTexture();
  if(!tex)return null;
  gl.activeTexture(gl.TEXTURE0+index);
  gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.MIRRORED_REPEAT);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
  return tex;
}
function panProgram(gl,maps,textures){
  const {width,height}=maps[0];
  if(!navigator.maxTouchPoints||maps.slice(1,3).some(m=>m.width!==width||m.height!==height))return;
  // One GPU pass at the source resolution. These replace the RGB images
  // so the temporary textures can be released immediately.
  let maker,pan;
  try{
    maker=link(gl,materials);
    pan=wallProgram(gl,true);
  }catch{
    if(maker)gl.deleteProgram(maker);
    return;
  }
  const target=gl.createFramebuffer();
  const slots=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1,gl.COLOR_ATTACHMENT2];
  const plates=[];
  let ready=false;
  if(target){
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    for(const [i,slot] of slots.entries()){
      const tex=imageTexture(gl,5+i);
      if(!tex)break;
      plates.push(tex);
      gl.texStorage2D(gl.TEXTURE_2D,1,i===2?gl.RG8:gl.RGBA8,width,height);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,slot,gl.TEXTURE_2D,tex,0);
    }
    if(plates.length===3&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE){
      gl.drawBuffers(slots);
      bindMaps(gl,maker);
      gl.viewport(0,0,width,height);
      gl.drawArrays(gl.TRIANGLES,0,3);
      ready=true;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.deleteFramebuffer(target);
  }
  gl.deleteProgram(maker);
  if(!ready){
    for(const tex of plates)gl.deleteTexture(tex);
    gl.deleteProgram(pan.program);
    return;
  }
  plates.forEach((tex,i)=>{
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.deleteTexture(textures[i]);
    textures[i]=tex;
  });
  return pan;
}
function openingCache(gl,program){
  const prepare=gl.getUniformLocation(program,'prepare');
  const {canvas}=gl;
  const supported=navigator.maxTouchPoints>0&&
    (gl.getExtension('EXT_color_buffer_half_float')||gl.getExtension('EXT_color_buffer_float'));
  let cache=null,fast=null,failed=false;
  function discard(){
    if(!cache)return;
    for(const t of cache)gl.deleteTexture(t);
    cache=null;
  }
  function build(){
    if(!fast){
      let p;
      try{p=link(gl,surround)}catch{failed=true;return}
      gl.useProgram(p);
      const loc=n=>gl.getUniformLocation(p,n);
      ['pressure','reliefMap','levelsMap','paperMap'].forEach((name,i)=>gl.uniform1i(loc(name),4+i));
      fast={program:p,aim:loc('light'),size:loc('viewport'),fade:loc('fade')};
      gl.useProgram(program);
    }
    const target=gl.createFramebuffer();
    if(!target){failed=true;return}
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    const attachments=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1,gl.COLOR_ATTACHMENT2];
    cache=attachments.map((slot,i)=>{
      const t=gl.createTexture();
      gl.activeTexture(gl.TEXTURE5+i);
      gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,canvas.width,canvas.height);
      for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,slot,gl.TEXTURE_2D,t,0);
      return t;
    });
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE){
      gl.drawBuffers(attachments);
      gl.uniform1i(prepare,1);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.uniform1i(prepare,0);
    }else{failed=true;discard()}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.deleteFramebuffer(target);
  }

  function paint(fx,fy,strength,hx,hy,fade){
    const W=canvas.width,H=canvas.height;
    // Three half-float textures, at most 21 MiB. Use the original full
    // draw on larger screens or when renderable half floats are missing.
    if(!supported||failed||W*H>900000)return false;
    if(!cache)build();
    if(!cache)return false;
    gl.useProgram(fast.program);
    gl.uniform2f(fast.size,W,H);
    gl.uniform2f(fast.aim,hx,hy);
    gl.uniform1f(fast.fade,fade);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(strength>0){
      // The pupil ends at rr=1.04. Include a guard for derivative quads
      // and sample the original artwork, never a resized lens image.
      const radius=Math.min(H*.229,W*.316)*Math.sqrt(1.04)+2;
      const side=Math.ceil(2*radius)+1;
      gl.useProgram(program);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(Math.floor(fx*W-radius),Math.floor((1-fy)*H-radius),side,side);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.disable(gl.SCISSOR_TEST);
    }
    return true;
  }
  return {paint,discard};
}
export async function startWall(canvas, state, schedule){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'low-power'});
  if(!gl)return;
  const normal=wallProgram(gl);
  const opening=openingCache(gl,normal.program);
  let response=0;
  let fx=.5,fy=.5,strength=0,dirty=true;
  const pad=document.createElement('canvas');
  const ctx=pad.getContext('2d',{willReadFrequently:true});
  const brush=document.createElement('canvas');brush.width=brush.height=128;
  const b=brush.getContext('2d');
  const g=b.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#ffffff');g.addColorStop(.32,'#d9d9d9');g.addColorStop(.72,'#535353');g.addColorStop(1,'#000000');
  b.fillStyle=g;b.fillRect(0,0,128,128);
  const maps=await Promise.all(['swallow','garden','optics','height'].map(async n=>{
    const img=new Image();img.src='../iris/'+n+'.webp';await img.decode();return img;
  }));
  const textures=sources.map((name,i)=>{
    const tex=imageTexture(gl,i);
    if(i<4)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,maps[i]);
    return tex;
  });
  const pan=panProgram(gl,maps,textures);
  let width=0,height=0,moving=false,x=-1,y=-1,last=0,stamp=0,alive=false,hx=0,hy=0;
  let contact=null;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.classList.remove('ready');document.documentElement.classList.remove('live-art')},{once:true});
  canvas.addEventListener('webglcontextrestored',state.restore,{once:true});
  function draw(now,point=state.point){
    if(gl.isContextLost())return false;
    const {w,h,scroll,metrics,active}=state;
    const painting=pan&&active&&scroll>0&&scroll<h*1.25&&w<=h*.82?pan:normal;
    const {program,size,aim,mix,yOffset,focus,finale,attention}=painting;
    gl.useProgram(program);
    gl.viewport(0,0,canvas.width,canvas.height);
    const held=point?.held, finger=held!==undefined;
    // The same touch identifier can be recycled while the old imprint fades.
    if(finger&&contact!==point){
      contact=point;
      x=-1;fx=point.x;fy=point.y;
    }else if(!finger)contact=null;
    const dt=Math.max(1,Math.min(75,now-last));last=now;
    const resize=width!==w||height!==h;
    // The engraved surface is the artwork on the opening screen. Keep its
    // settled resolution until the studio photograph covers the entire wall.
    const background=scroll>=metrics.studio+h;
    const pixels=motionBudget(gl,state.moving&&background,1880000,w<h?375000:630000,144000);
    if(resize||moving!==state.moving||pixels!==draw.pixels){
      draw.pixels=pixels;
      width=w;height=h;moving=state.moving;
      // Keep the plaster and pressure map in their original coordinates
      // when the moving buffer is smaller. Preserve the live finger trail.
      const full=Math.min(1.35,devicePixelRatio,Math.sqrt(1880000/(w*h)));
      const scale=Math.min(full,Math.sqrt(pixels/(w*h)));
      const W=Math.ceil(w*scale),H=Math.ceil(h*scale);
      if(canvas.width!==W||canvas.height!==H){
        canvas.width=W;canvas.height=H;
        gl.viewport(0,0,W,H);
      }
      draw.fullW=Math.ceil(w*full);draw.fullH=Math.ceil(h*full);
    }
    gl.uniform2f(size,draw.fullW,draw.fullH);
    if(resize){
      pad.width=Math.ceil(w/6);pad.height=Math.ceil(h/6);
      dirty=true;ctx.fillStyle="#000";ctx.fillRect(0,0,pad.width,pad.height);x=-1;
    }
    let repeat=false;
    if(alive)dirty=true;
    if(!active||!point||(now-stamp>1300&&!held&&now-point.t>=110)){
      if(alive)ctx.clearRect(0,0,pad.width,pad.height);
      alive=false;x=-1;hx=hy=0;
    }else if(alive){
      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=1-Math.exp(-dt/363);
      ctx.fillRect(0,0,pad.width,pad.height);
      ctx.globalAlpha=1;
      repeat=true;
    }
    // A fast pan can suppress a hover imprint, but never a held finger.
    const canStamp=!state.quick||held;
    if(active&&canStamp&&point&&(held||now-point.t<110)){
      const tx=point.x*pad.width,ty=point.y*pad.height;
      if(x<0||now-stamp>225){x=tx;y=ty}
      const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy);
      const r=Math.min(pad.width*.57,pad.height*.32)*(1+.24*sat(d/16));
      ctx.globalCompositeOperation='lighten';
      const n=Math.max(1,Math.min(9,Math.ceil(d/(r*.42))));
      for(let j=1;j<=n;j++)ctx.drawImage(brush,x+dx*j/n-r,y+dy*j/n-r,r*2,r*2);
      ctx.globalCompositeOperation='source-over';
      if(!alive){fx=point.x;fy=point.y}
      x=tx;y=ty;stamp=now;alive=true;repeat=dirty=true;
    }
    const speed=1-Math.exp(-dt/125);
    hx+=((alive?point.x*2-1:0)-hx)*speed;hy+=((alive?point.y*2-1:0)-hy)*speed;
    if(dirty){
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D,textures[4]);
      if(resize)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,pad.width,pad.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,pad);
      dirty=false;
    }
    if(alive){
      // Short, time-based damping follows a finger across refresh rates.
      // Lighting, pressure decay and the original mouse easing stay separate.
      const lag=1-Math.exp(-dt/(finger?22:65));
      fx+=(point.x-fx)*lag;fy+=(point.y-fy)*lag;
      strength+=((held?1:1-ramp(90,980,now-point.t))-strength)*speed;
    }else strength=0;
    gl.uniform3f(focus,fx,fy,strength);
    const first=1-ramp(.12,1.25,scroll/h);
    const ending=ramp(metrics.end-h*.96,metrics.end-h*.08,scroll);
    const optics=ramp(metrics.studio-h*.15,metrics.studio+h*1.38,scroll)*(1-ramp(metrics.bio-h*2.19,metrics.bio-h*1.59,scroll));
    const intro=active?state.intro:1;
    gl.uniform2f(aim,hx,hy);
    const target=active&&ending&&state.attention?1:0;
    response+=(target-response)*(1-Math.exp(-dt/174));
    if(ending&&Math.abs(response-target)>.003)repeat=true;
    else response=target;
    gl.uniform1f(attention,response);
    gl.uniform1f(finale,ending);
    const fade=.42+.58*intro;
    gl.uniform4f(mix,Math.max(first,ending),optics*(1-first),.34,fade);
    gl.uniform1f(yOffset,active ? .105*Math.sin(scroll/h*1.5)*(1-ending) : 0);
    // The portrait opening has zero drift, line and finale. As soon
    // as the page scrolls the full artwork must move with it.
    if(resize||!active||scroll>=h)opening.discard();
    if(!active||scroll!==0||w>h||!opening.paint(fx,fy,strength,hx,hy,fade)){
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    if(!canvas.classList.contains('ready'))canvas.classList.add('ready');
    // A still finger keeps the last frame until it moves or lifts.
    return repeat&&!(held&&now-point.t>1350&&strength>.999);
  }
  return draw;
}
