import {motionBudget} from '../folio-93/motion-budget.js?v=44.26';
// A fixed plaster wall. The low-resolution mask holds pressure alone, never text.
const vertex=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID << 1) & 2,gl_VertexID & 2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const fragment=`#version 300 es
precision highp float;
uniform sampler2D bird,flowers,frame,elevation,pressure;
uniform vec2 viewport,light;
uniform vec4 mixArt;
uniform float drift,finale,attention;
uniform vec3 focus;
in vec2 uv;
out vec4 outColor;

float bell(vec2 d,vec2 radius){
  vec2 p=d/radius;
  return exp(-dot(p,p)*1.65);
}
void main(){
  float aspect=viewport.x/viewport.y;
  float mobile=1.-smoothstep(.82,1.16,aspect);
  // Trace a shallow biconvex patch in screen space. Only the relief is
  // sampled through it. The type and the grain of the plaster stay still.
  vec2 metric=vec2(aspect,1.);
  float radius=min(.229,aspect*.316);
  vec2 ray=(uv-focus.xy)*metric/radius;
  float rr=dot(ray,ray);
  float power=focus.z*max(mixArt.x,finale);
  float pupil=power*(1.-smoothstep(.52,1.04,rr));
  float rim=power*(1.-smoothstep(.0,.042,abs(rr-.811)));
  vec2 view=uv-(uv-focus.xy)*(.057+.034*(1.-min(1.,rr)))*pupil;
  float a=aspect/(1672./941.);
  vec2 cover=vec2(min(a,1.),min(1./a,1.));
  vec2 p=(view-.5)*cover+vec2(.5+.114*mobile,.50+mobile*.086+drift);
  float vertical=step(aspect,1.08);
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
  float chalk=texture(bird,paperuv).g-.873;
  float noise=texture(flowers,paperuv*.73+.12).g-.887;
  float wall=.90+chalk*.31+.02*(1.-uv.y-uv.x*.7);
  float mask=texture(pressure,uv).r;
  float force=smoothstep(.015,1.,mask*(.974+noise*.42));
  // The optical and floral panels trade places behind the opening swallow.
  float left=1.-smoothstep(.33,.449,p.x);
  float first=mixArt.x*cut;
  float lens=mixArt.y*edge;
  vec3 weight=vec3(first*(1.-left),1.-first*(1.-left)-lens,lens);
  float trace=opening*edge*clamp(.91*pupil+.54*force+.37*sin(3.14159*opening),0.,1.);
  weight=mix(weight,vec3(0.,0.,1.),trace);
  vec3 ink=vec3(texture(bird,p).g-.863,texture(flowers,q).g-.887,texture(frame,f).g-.89);
  vec3 data=vec3(texture(elevation,p).r,texture(elevation,q).g,texture(elevation,f).b)-.498;
  float high=dot(data,weight);
  float shade=dot(ink,weight);
  // Each unvisited area stays calm. Broad, broken highlights give the first clue.
  float lead=bell(p-vec2(.605,.287),vec2(.237,.243));
  float petal=bell(p-vec2(.8,.78),vec2(.241,.265));
  float corner=bell(q-vec2(.071,.97),vec2(.19,.27));
  float quiet=mix(.028,.72,lead)+.66*petal;
  quiet*=1.-.77*bell(uv-vec2(.51,.504),vec2(.42,.08))*(1.-vertical);
  float untouched=first*mix(quiet,.018+.62*corner,left);
  untouched+=weight.y*(1.-first)*(.025+.24*bell(q-vec2(.2,.37),vec2(.23,.29))+.14*bell(q-vec2(.8,.84),vec2(.24,.24)));
  untouched+=lens*mixArt.z*(.22+.54*bell(f-vec2(.59,.5),vec2(.48,.4)));
  // Mobile text and controls sit in the still band of the relief.
  float band=1.-.72*mobile*bell(uv-vec2(.35,.498),vec2(.65,.15));
  float title=1.-.82*bell(uv-vec2(.5,.486),vec2(.39,.332))*finale;
  title*=1.-.63*mobile*bell(uv-vec2(.37,.476),vec2(.85,.173))*mixArt.x;
  // Leave enough negative space to read the type when the pointer is over it.
  float line=bell(uv-vec2(.258,.492),vec2(.323,.149))*(1.-vertical)*mixArt.x;
  float reveal=mix(.43,1.,max(first,lens))*(1.-.71*line);
  float lift=clamp(untouched*band*mixArt.w+(1.06-untouched*.78)*force*reveal+.165*pupil,0.,1.16)*title;
  lift=max(lift,trace*(1.-.66*line)*(.72+.21*band));
  lift+=gesture*(.23*wing+.135*curl);
  float depth=high*lift;
  vec2 slope=vec2(dFdx(depth),dFdy(depth))*clamp(viewport.x/1700.,.54,1.37);
  vec3 N=normalize(vec3(-slope*5.,1.));
  vec3 key=normalize(vec3(-.68+light.x*.48,.68-light.y*.38,1.06));
  float matte=.89+.04*noise;
  float raking=dot(N,key)-key.z;
  float value=wall+shade*lift*1.42+(.125*raking+(N.z-1.)*.04)*matte;
  value+=max(0.,depth)*.046;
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
  value-=.018*length(uv-.47);
  float grain=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.012;
  outColor=vec4(vec3(value+grain)+vec3(.014,.005,-.017),1.);
}`;
const sat=x=>Math.min(1,Math.max(0,x));
function ramp(a,b,t){const x=sat((t-a)/(b-a));return x*x*(3-2*x)}
export async function startWall(canvas, state, schedule){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'low-power'});
  if(!gl)return;
  const program=gl.createProgram();
  for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,code);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const u=name=>gl.getUniformLocation(program,name);
  const size=u('viewport'),aim=u('light'),mix=u('mixArt'),yOffset=u('drift');
  const focus=u('focus'),finale=u('finale'),attention=u('attention');
  let response=0;
  let fx=.5,fy=.5,strength=0,dirty=true;
  const pad=document.createElement('canvas');
  const ctx=pad.getContext('2d');
  const brush=document.createElement('canvas');brush.width=brush.height=128;
  const b=brush.getContext('2d');
  const g=b.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#ffffff');g.addColorStop(.32,'#d9d9d9');g.addColorStop(.72,'#535353');g.addColorStop(1,'#000000');
  b.fillStyle=g;b.fillRect(0,0,128,128);
  const maps=await Promise.all(['swallow','garden','optics','height'].map(async n=>{
    const img=new Image();img.src='../iris/'+n+'.webp';await img.decode();return img;
  }));
  const textures=['bird','flowers','frame','elevation','pressure'].map((name,i)=>{
    const tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    if(i<4)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,maps[i]);
    gl.uniform1i(u(name),i);
    return tex;
  });
  let width=0,height=0,moving=false,x=-1,y=-1,last=0,stamp=0,alive=false,hx=0,hy=0;
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.classList.remove('ready');document.documentElement.classList.remove('live-art')},{once:true});
  canvas.addEventListener('webglcontextrestored',state.restore,{once:true});
  function draw(now,point=state.point){
    if(gl.isContextLost())return false;
    gl.useProgram(program);gl.viewport(0,0,canvas.width,canvas.height);
    const {w,h,scroll,metrics,active}=state;
    const held=point?.held;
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
      gl.uniform2f(size,Math.ceil(w*full),Math.ceil(h*full));
    }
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
    if(active&&!state.quick&&point&&(held||now-point.t<110)){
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
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pad);
      dirty=false;
    }
    if(alive){
      const lag=1-Math.exp(-dt/65);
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
    gl.uniform4f(mix,Math.max(first,ending),optics*(1-first),.34,.42+.58*intro);
    gl.uniform1f(yOffset,active ? .105*Math.sin(scroll/h*1.5)*(1-ending) : 0);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(!canvas.classList.contains('ready'))canvas.classList.add('ready');
    // A still finger keeps the last frame until it moves or lifts.
    return repeat&&!(held&&now-point.t>1350&&strength>.999);
  }
  return draw;
}
