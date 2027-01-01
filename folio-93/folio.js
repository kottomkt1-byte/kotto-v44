// V31 · C — Anamorphic silver. One static seed buffer and one GL_POINTS draw.
// The CSS proof, the animated rings and the live optical scene share a cap box.
export const aperture={x:1.945/2.082,y:.832,r:.104/2.082};
const vertex=`#version 300 es
precision highp float;
// Each reusable sample has independent phase, cross-section and disposition.
layout(location=0) in vec4 seed;
layout(location=1) in vec4 kind;
uniform vec4 screen; // width, height, resolution, drawing size scale
uniform vec4 plate;  // position, letter height, narrow
uniform vec4 cue;    // seconds, progress, alignment, exit
uniform vec4 iris;   // centre, radius, exposure
uniform vec4 brush;
uniform vec2 gaze;
uniform vec4 hooks[32];
out vec4 pigment;
out float softness;
const float TAU=6.283185307;
const vec2 mid=vec2(1.041,.5);
const vec2 eye=vec2(1.945,.832);
float sat(float v){return clamp(v,0.,1.);}
float bell(float v){return exp(-v*v);}
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
vec2 normal2(vec2 p){return vec2(-p.y,p.x);}

// Geometric foundry outlines. The entire group shares one cap height. The
// rings are sampled on a moving disc, the bars terminate on optical cuts.
vec2 glyph(float id,float u,float v,out vec2 tang){
 if(id<.5||abs(id-4.)<.5||id>5.5){
   vec2 c=id<.5?vec2(.337,.332):id<4.5?vec2(1.510,.460):eye;
   float radius=id<.5?.270:.122;
   vec2 radial=vec2(cos(TAU*u),sin(TAU*u));
   tang=normal2(radial);
   return c+radial*(radius+(id<.5?.062:.0275)*v);
 }
 if(id<1.5){
   vec2 a=vec2(.337,.332)+.270*vec2(.839,.544);
   tang=normalize(vec2(-.544,.839));
   vec2 bottom=vec2(.260-.074*v,.987);
   return mix(a+normal2(tang)*(.063*v),bottom,u);
 }
 if(id<2.5){
   tang=vec2(1,0);
   return vec2(mix(.747,1.343,u),.073+v*.059);
 }
 if(id<3.5){
   tang=normalize(vec2(-.407,.878));
   return vec2(1.278-.403*u+.064*v,.115+.872*u);
 }
 tang=normalize(vec2(.58,-1.));
 return vec2(1.533+.398*u+.027*v,.975-.662*u);
}

void main(){
 float t=cue.x,g=cue.z,leave=cue.w,h=plate.z,phone=plate.w;
 vec2 span=screen.xy;
 float id=kind.x, r=seed.w, a=seed.x, b=seed.y, c=seed.z;
 float s=kind.y,q=kind.z,m=kind.w;
 float fine=step(3.5,id);
 float entry=cue.y;
 float hand=smoothstep(.67,1.,r);
 float polar=TAU*c+t*(.25+.37*s)+a*3.;
 float v=mix((b-.5)*2.,sin(polar)*sqrt(b),.24);
 float u=a;
 bool circ=id<.5||abs(id-4.)<.5||id>5.5;
 u=circ?fract(a+.013*sin(t*.57+TAU*b)):a+sin(t*.65+TAU*b)*.04*a*(1.-a);
 vec2 tangent;
 vec2 xy=glyph(id,u,v,tangent);
 vec2 base=xy-mid;
 vec2 n=normal2(tangent);
 float z=(c-.5)*.14;
 vec2 loc=plate.xy+h*base;
 float alpha=.88,diam=mix(1.57,2.83,s)*mix(1.,.875,fine);
 float blur=.0;
 vec3 color=vec3(.075,.074,.072);
 float edge=abs(v);
 float phase=TAU*q;
 float drift=smoothstep(.76,.985,r);
 float lift=smoothstep(.916,1.,r);
 vec2 path;
 {
   // Build the sculpture in three dimensions by casting the designed letter
   // coordinates onto 23 separated, curved depth planes. Only the axial view
   // cancels the perspective offsets. Rotation really moves the camera rays.
   float layer=floor(m*23.)/22.;
   float z0=(layer-.5)*1.33+.255*sin(4.43*xy.x+xy.y*3.07+layer*1.35)+.074*cos(9.*xy.y+layer*4.4);
   z0+=.052*sin(t*.57+xy.x*4.8+layer*TAU);
   const float focal=2.96;
   vec2 target=base+normal2(tangent)*(.003+.043*lift)*sin(t*.83+TAU*q);
   vec3 pos=vec3(target*(1.-z0/focal),z0);
   float yaw=-1.285*(1.-g)+.47*smoothstep(.075,.58,leave)+.030*sin(t*.69)+gaze.x*(.056+.10*(1.-g));
   float pitch=.48*(1.-g)+.017*cos(t*.77)+gaze.y*.031;
   pos.xz=rot(yaw)*pos.xz;
   pos.yz=rot(pitch)*pos.yz;
   pos.xy=rot(.42*(1.-g))*pos.xy;
   float persp=focal/(focal-pos.z);
   float plane=.38*sin(3.6*g-.42)+.13*cos(.63*t);
   float dof=abs(pos.z-plane)*mix(1.32,.086,g*g*(3.-2.*g));
   vec2 origin=mix(span*.5,plate.xy,smoothstep(.10,.90,g));
   path=origin+pos.xy*h*persp*(1.+(1.-g)*(.35+.36*(1.-smoothstep(0.,.41,g))));
   float band=sin(6.4*xy.x+4.3*xy.y+1.57*z0-t*.98);
   float lobe=bell((band-.79)*5.1);
   float focus=bell(dof*3.1);
   float shine=.022+.132*focus+.42*(1.-v*v)+.18*z0+.45*lobe+.23*sin(12.*layer+xy.y*11.-t*.85);
   color=mix(vec3(.16,.244,.338),vec3(.986,.974,.926),sat(shine+.15*s));
   color=mix(color,vec3(1.,.842,.636),pow(s,16.)*.69);
   float beam=bell((z0-.37*sin(xy.x*3.3-t*.7))*5.);
   alpha=(.39+.44*beam+.15*c)*mix(.79,1.,g);
   diam*=mix(persp*(1.+dof*dof*1.02),1.+.46*lobe,g);
   float stripe=.5+.5*cos(layer*36.+t*1.42);
   float side=1.-smoothstep(.59,.994,g);
   float rim=smoothstep(.39,.78,abs(v));
   float glass=sat(.31+.74*stripe+.44*rim);
   alpha*=mix(1.,glass,side);
   color=mix(color,vec3(.909,.954,1.),side*sat(.85*stripe+.54*rim));
   diam*=1.+side*(.36*stripe+.17*rim);
   float glint=pow(q,18.)*sat(lobe+.78*side*stripe);
   color=mix(color,vec3(1.,.974,.882),glint);
   diam=min(10.5,diam*(1.+glint*(1.16+side*.34)));
   blur=sat(.68*dof+.36*lift);
   alpha*=(1.-.73*blur)*mix(.68+.36*focus,1.,g);
   float leafLight=bell((layer-.5-.44*sin(.8*t+xy.y*1.38))*11.);
   color=mix(color,vec3(.94,.984,1.),.30*leafLight*(1.-.58*g));
   diam*=1.+.135*leafLight;
   z=pos.z;
 }
 // A shallow arch of suspended flecks continues the two paper banks.
 // Their projection opens out to the same 23 planes used in the '97'.
 if(entry<.62){
   float depth=floor(m*23.)/22.;
   float bank=step(.5,q);
   float side=bank*2.-1.;
   float tier=(id+.5)/7.;
   float rise=a+.021*sin(.76*t+4.3*depth+TAU*q);
   float bend=.018*sin(6.3*rise+t*.84+depth*5.1);
   float strip=.318-.312*depth+.053*(tier-.5)+bend+.011*(b-.5);
   vec2 column=span*vec2(mix(strip,1.-strip,bank),rise*1.1-.052);
   // The ink is held on rows of a page before peeling off with the wind.
   if(entry<.366){
     vec4 hook=hooks[int(min(31.,floor(q*32.)))];
     if(hook.w>.0){
       float freeInk=smoothstep(.024+.07*depth,.282+.075*depth,entry);
       float row=(floor(15.*a)+.5+.15*(s-.5))/15.;
       vec2 fixedInk=hook.xy+vec2(.76*(b-.5),.105+.79*row)*hook.zw;
       float release=smoothstep(.0,.078,freeInk);
       column=mix(span*fixedInk,column,freeInk);
       column+=span*vec2(.027*side*sin(3.5*a+depth),-.082-.035*c)*release*(1.-freeInk);
     }
   }
   float turn=smoothstep(.119+.065*depth,.51+.099*depth,entry);
   float sweep=sin(3.14159*turn);
   vec2 arc=vec2(.088*side*(.65-rise),.166*cos(5.51*depth+.8*side)-.102);
   path=mix(column,path,turn)+span*arc*sweep;
   color=mix(color,vec3(.986,.947,.827),.65*(1.-turn));
   float bloom=smoothstep(.24,.616,entry);
   alpha=mix(.448+.30*depth,alpha,bloom)*smoothstep(.012+.046*s,.263,entry);
   diam=mix(1.23+1.09*s,diam,bloom);
   blur*=bloom;
 }
 // The brush acts after projection. A stable, unperturbed contour drives its hit test.
 vec2 ray=path-brush.xy;
 float pressure=brush.z*(1.-smoothstep(.02,1.,length(ray)/brush.w))*(1.-leave);
 vec2 dir=normalize(ray+vec2(.01));
 // Resolve a patch under the finger without tearing up the letter.
 float freedom=mix(.018,.37,hand);
 path+=pressure*(loc-path)*smoothstep(.78,.982,entry)*.69;
 blur*=1.-.87*pressure;
 alpha=mix(alpha,min(.977,alpha*1.44),pressure);
 diam*=1.-.11*pressure;
 path+=brush.w*freedom*pressure*(dir+.54*normal2(dir)*sin(phase+t*.84)+.21*vec2(sin(phase+t*.71),cos(phase+t*.71)));
 color=mix(color,vec3(.966,.982,1.),pressure*.29);
 // Exit through the lower counter. The original ring stays registered to the lens.
 if(leave>0.){
   float liftOff=smoothstep(.015,.27,leave);
   if(id>5.5){
     // Normalize to the real lens rim before releasing the rest of the sign.
     vec2 edgePos=iris.xy+iris.z*normalize(xy-eye)*(1.038+.041*v+.032*s);
     path=mix(path,edgePos,liftOff);
     float chase=-2.83+4.26*smoothstep(.035,.864,leave);
     float flare=pow(max(0.,dot(normalize(xy-eye),vec2(cos(chase),sin(chase)))),32.);
     color=mix(color,vec3(.994,.984,.923),flare*.85);
     diam*=1.+.59*flare;
     alpha*=1.-smoothstep(.32,.647,leave);
   }else{
     float join=smoothstep(.045+.084*s,.49+.183*c,leave);
     vec2 delta=path-iris.xy;
     float phi=TAU*a*.35+leave*(2.92+.88*c)+t*.084;
     vec2 target=iris.xy+rot(phi)*normalize(delta+vec2(.001))*
        iris.z*(1.024+.14*b*b+.22*pow(s,5.));
     path=mix(path,target,join)+normal2(target-path)*(.226*sin(3.14159*join));
     alpha*=1.-smoothstep(.21,.648,leave);
     diam*=1.-.37*join;
   }
   alpha*=mix(1.,smoothstep(.963,1.035,length(path-iris.xy)/iris.z),iris.w);
 }
 // Keep the margins clear during large, oblique projections.
 float bandY=path.y/span.y;
 float clearance=min(bandY,1.-bandY);
 float safeZone=max(56./span.y,.098);
 alpha*=mix(.019,1.,smoothstep(safeZone,safeZone+.085,clearance));
 if(phone<.5)alpha*=1.-.92*(1.-smoothstep(.477,.58,(path.y-plate.y)/h))*smoothstep(.643,.704,path.x/span.x)*smoothstep(.73,.94,entry)*(1.-smoothstep(.02,.29,leave));
 softness=blur;
 pigment=vec4(color,alpha);
 gl_Position=vec4(path/span*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
 gl_PointSize=clamp(diam*screen.z*screen.w,1.12,24.);
}
`;
const fragment=`#version 300 es
precision highp float;
in vec4 pigment;
in float softness;
out vec4 pixel;
void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float r=dot(p,p);
 float a=(1.-smoothstep(.285-.28*softness,1.,r))*pigment.a;
 pixel=vec4(pigment.rgb*a,a);
}`;
const sat=x=>Math.min(1,Math.max(0,x));
function ease(a,b,x){const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
function inGlyph(x,y){
  const segment=(ax,ay,bx,by,d)=>{
    const i=bx-ax,j=by-ay,u=sat(((x-ax)*i+(y-ay)*j)/(i*i+j*j));
    return Math.hypot(ax+u*i-x,ay+u*j-y)<d;
  };
  const annulus=(cx,cy,r,d)=>Math.abs(Math.hypot(x-cx,y-cy)-r)<d;
  return annulus(.337,.332,.270,.078)||segment(.564,.479,.253,.996,.076)||
    (x>.735&&x<1.355&&y>0&&y<.148)||segment(1.278,.131,.875,.987,.068)||
    annulus(1.51,.46,.122,.044)||annulus(1.945,.832,.122,.044)||segment(1.533,.975,1.931,.313,.049);
}

export async function illuminate(canvas,refresh){
 const gl=canvas.getContext('webgl2',{alpha:true,depth:false,stencil:false,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});
 if(!gl)return null;
 const ext=gl.getExtension('KHR_parallel_shader_compile'),program=gl.createProgram();
 const shaders=[];
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(program,sh);shaders.push(sh);
 }
 gl.linkProgram(program);gl.flush();
 while(ext&&!gl.isContextLost()&&!gl.getProgramParameter(program,ext.COMPLETION_STATUS_KHR))await new Promise(r=>setTimeout(r,14));
 if(gl.isContextLost())return null;
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(shaders.map(s=>gl.getShaderInfoLog(s)).join(' ')+gl.getProgramInfoLog(program));
 shaders.forEach(s=>gl.deleteShader(s));gl.useProgram(program);
 const uniforms={};
 for(const k of ['screen','plate','cue','iris','brush','gaze','hooks[0]'])uniforms[k]=gl.getUniformLocation(program,k);
 const modest=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4;
 let vao,buf;
 function createBuffer(){
  // A stable progressive distribution. Reducing the draw range never
  // regenerates a surface, so the same samples survive a quality change.
  const max=110000,bits=new Float32Array(max*8);
  let r=97423;
  function random(){r^=r<<13;r^=r>>>17;r^=r<<5;return (r>>>0)/4294967296}
  for(let i=0;i<max;i++){
    const f=random(),id=f<.311?0:f<.421?1:f<.529?2:f<.716?3:f<.816?4:f<.9?5:6;
    const j=i*8;
    bits[j]=random();bits[j+1]=random();bits[j+2]=random();bits[j+3]=random();
    bits[j+4]=id;bits[j+5]=random();bits[j+6]=random();bits[j+7]=random();
  }
  vao=gl.createVertexArray();gl.bindVertexArray(vao);
  buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,bits,gl.STATIC_DRAW);
  for(let j=0;j<2;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,4,gl.FLOAT,false,32,16*j)}
}

 createBuffer();
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 let w,h,H,X,Y,amount=0,narrow,scale,px,area,quality=1,slow=0,lastInput=0;
 let lookX=0,lookY=0,penX=-9999,penY=-9999,power=0,index=0,frame=null,timer=0;
 let tick=0,clock=0,live=false;
 function resize(scrolling){
    const density=narrow?Math.min(78500,Math.max(29200,H*145)):Math.min(110000,Math.max(51200,H*228));
    amount=Math.round(density*quality*(modest?.79:1));
    const dpr=Math.min(scrolling?1.15:narrow?1.8:1.9,Math.max(devicePixelRatio,1.24),Math.sqrt((modest?1370000:2810000)*quality/(w*h)));
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);
    }
    px=width/w;area=Math.max(31,Math.min(H*.249,108));
    scale=Math.max(.33,Math.min(2.3,H/388*Math.sqrt(83400/amount)));
    gl.uniform4f(uniforms.plate,X,Y,H,narrow?1:0);
 }
 function sleep(){
   if(!live)return;
   live=false;cancelAnimationFrame(index);clearTimeout(timer);index=timer=0;
   tick=lastInput=slow=0;power=lookX=lookY=0;frame=null;
 }
 // On a stationary page only repaint this canvas. Do not wake the archive,
 // wall, video decoder or lens for the ambient light passing through the grains.
 function request(){
   if(live&&!index&&!timer)index=requestAnimationFrame(ambient);
 }
 function ambient(now){
   index=0;
   if(!live||document.hidden||gl.isContextLost()){sleep();return}
   if(frame.swiping)return;
   const recent=frame.point&&now-frame.point.t<420;
   const wait=recent?14.5:modest?39:30;
   const remain=wait-(now-tick);
   if(remain<=0)render(now);
   if(remain>20)timer=setTimeout(()=>{timer=0;request()},remain-12);
   else request();
 }
 function render(now){
   const {point,t,leave,ring}=frame;
   const dt=tick?sat((now-tick)/65)*.065:1/60;
   tick=now;clock+=dt;
   const age=point?Math.max(0,now-point.t):5000;
   const reach=point&&point.y*h>Math.max(48,h*.086)&&point.y*h<h-Math.max(48,h*.086);
   const gain=reach?(1-ease(.87,1.65,age*.001))*(1-ease(.02,.32,leave)):0;
   const dx=gain?(point.x*2-1)*gain:0,dy=gain?(point.y*2-1)*gain:0;
   const k=1-Math.exp(-dt*9);
   lookX+=k*(dx-lookX);lookY+=k*(dy-lookY);
   const hit=gain&&t>.76&&age<1240&&leave<.122&&inGlyph((point.x*w-X)/H+1.041,(point.y*h-Y)/H+.5);
   if(hit){
     const follow=power<.025?1:1-Math.exp(-dt*17);
     penX+=(point.x*w-penX)*follow;penY+=(point.y*h-penY)*follow;
   }
   power+=((hit?1:0)-power)*(1-Math.exp(-dt*(hit?8:3.9)));
   if(power<.001)power=0;
   gl.uniform4f(uniforms.cue,clock,t,ease(.238,.98,t),leave);
   gl.uniform4f(uniforms.iris,ring[0],ring[1],Math.max(1,ring[2]),ease(.035,.235,leave));
   gl.uniform4f(uniforms.brush,penX,penY,power,area);
   gl.uniform2f(uniforms.gaze,lookX,lookY);
   // Keep the same progressive sample order and compensate for fewer
   // grains during a drag by increasing each point’s coverage.
   const count=frame.swiping?Math.round(amount*.72):amount;
   gl.uniform4f(uniforms.screen,w,h,px,scale*Math.sqrt(amount/count));
   gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,count);
 }
 function paint(width,height,t,leave,box,point,now,ring,anchors,swiping=false,scrolling=swiping){
   if(gl.isContextLost())return false;
   const [left,top,rw,rh]=box;
   const moving=frame&&(frame.t!==t||frame.leave!==leave);
   const jump=frame&&(Math.abs(frame.t-t)>.032||Math.abs(frame.leave-leave)>.023);
   const gap=now-lastInput;
   if(moving&&gap>36&&gap<90)slow++;
   else if(gap<26)slow=Math.max(0,slow-1);
   lastInput=now;
   const lighter=slow>=9&&quality>.65;
   if(lighter){quality*=.81;slow=0}
   // The lighter backing can outlast a swipe. Keep the original particle
   // density, hover response and ambient loop whenever the finger lets go.
   const changed=w!==width||h!==height||!live||lighter||frame?.scrolling!==scrolling||H!==rh*height;
   if(changed){
     w=width;h=height;H=rh*h;X=(left+rw*.5)*w;Y=(top+rh*.5)*h;narrow=w/h<=1.1;
     resize(scrolling);
   }
   if(anchors&&t<.366)gl.uniform4fv(uniforms['hooks[0]'],anchors);
   frame={t,leave,point,ring,swiping,scrolling};live=true;
   // On 144/240 Hz panels coalesce adjacent poses. A larger scroll jump
   // or a geometry change is painted immediately to keep the lens registered.
   if(!tick||jump||changed||now-tick>=(moving?10.8:14.5))render(now);
   if(!swiping)request();
   return true;
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();sleep();refresh()},{once:true});
 canvas.addEventListener('webglcontextrestored',()=>refresh(true),{once:true});
 return {paint,sleep};
}
