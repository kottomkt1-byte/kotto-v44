// The moving caustic is shared by the camera pass and the point pass.
// All spatial input is in CSS pixels; progression is reversible, including when seeking.
export const shared=`
float S(float a,float b,float t){return smoothstep(a,b,t);}
float sq(float x){return x*x;}
float bell(float x){return exp(-x*x);}
float luma(vec3 c){return dot(c,vec3(.213,.715,.072));}
// Register the first spray with the window reflected in the demo lens.
// Coordinates are relative to the centre of the optic, in lens radii.
const vec2 windowLight=vec2(.37,-.36);
// Propagate the exposure outwards from the rim, faster along the swell.
// The bounded delay lets the wash reach even the widest viewport by .133.
float tideOpening(vec2 q,float r,float t){
  if(t>=.133)return 1.;
  if(t<=0.)return 0.;
  vec2 dir=q/max(r,1.);
  float crossWave=dir.y+.48*dir.x;
  float ripple=.12*sin(4.7*q.y+2.3*q.x-27.*t)+.06*sin(8.2*q.x-3.5*q.y+23.*t);
  float distanceOut=max(0.,r-1.)*(.84+.47*sq(crossWave)-.29*dir.x+ripple);
  float delay=.088*distanceOut/(1.38+distanceOut);
  return S(delay,delay+.045,t);
}
float releaseGlass(vec2 q,float t){
  float delay=.025*length(q-windowLight)+.003*sin(7.*q.x+4.*q.y);
  return S(.085,.184,t-delay);
}
vec2 filmUV(vec2 p){
  vec2 ray=(p-lens.xy)/lens.z;
  float d=dot(ray,ray);
  vec2 offset=(-.107*ray+.016*control.xy)*max(0.,1.-d)*control.z;
  vec2 st=(p+lens.z*offset-film.xy)/film.zw;
  float margin=S(.115,.495,abs(p.x/viewport.x-.5));
  float widening=road.z*.115*margin*S(.31,.59,beat.x)*(1.-S(.76,.94,viewport.x/viewport.y));
  st.x+=(st.x-.5)*widening;
  return st;
}
uniform sampler2D rewindPage;
uniform vec2 rewindCell;
// The two mobile cuts use studio-range BT.709. Clamp each component to
// half a texel inside its own tile, including during the full-screen zoom.
vec3 rewindColor(vec2 uv){
  vec2 dim=vec2(textureSize(rewindPage,0))/vec2(4.,6.);
  vec2 edge=1./dim;
  vec2 cell=rewindCell*.25;
  vec2 luma=clamp(uv,edge*.5,1.-edge*.5)/vec2(4.,6.);
  vec2 chroma=clamp(uv,edge,1.-edge)/vec2(8.,12.)+vec2(0.,1./6.);
  // These WebP sheets encode neutral Cr as 127. Restore the two code
  // values lost when the browser expands their single red channel.
  const float bias=2.;
  float y=(textureLod(rewindPage,cell+luma,0.).r*255.+bias-16.)/219.;
  float u=(textureLod(rewindPage,cell+chroma,0.).r*255.+bias-128.)/224.;
  float v=(textureLod(rewindPage,cell+chroma+vec2(.125,0.),0.).r*255.+bias-128.)/224.;
  return clamp(vec3(y+1.5748*v,y-.18732*u-.46812*v,y+1.8556*u),0.,1.);
}
vec3 waves(vec2 uv){
  if(rewindCell.x>=0.)return rewindColor(uv);
  vec3 a=textureLod(swell,uv,0.).rgb;
  if(dissolve>0.)a=mix(a,textureLod(nextStill,uv,0.).rgb,dissolve);
  return a;
}
float crestLine(float x,float t,float mobile){
  float s=S(.01,.23,t);
  float u=x+.065*s-.074*mobile;
  float lift=S(.574,.964,u);
  float left=bell((x-.11+.115*s)*5.6);
  return .562-lift*.421-left*mix(.183,.207,mobile)+.044*sin(9.25*u-s*1.59)
       +.031*sin(16.3*x+1.62*s)-.074*S(.05,.23,t);
}
// Match the diagonal of the first crest. The foreground rises on the right.
float breaker(vec2 loc,float t){
  float x=(loc.x-.5)*mix(1.,.67,road.z);
  float reach=mix(-.51,1.54,S(.151,.356,t));
  float y=reach-x*.535+.083*sin(7.5*x+6.3*reach)+.024*sin(x*19.-reach*7.);
  float r=length((loc*viewport-lens.xy)/lens.z);
  float refractDelay=.086*S(.8,1.32,r)*(1.-S(.26,.325,t));
  return y-loc.y-refractDelay;
}
float toFilm(float t,vec2 pos,float y){
  // Resolve the brightest water first, then the dark trough directly under it.
  float begin=.377+.051*(pos.y-.58)+.024*(pos.x-.5)-.053*S(.24,.93,y);
  return S(begin,begin+.078,t);
}
`;

export const exposure=`
float rnd(vec2 v){
  vec3 i=fract(vec3(v.xyx)*vec3(.11369,.13787,.11987));
  i+=dot(i,i.yzx+19.19);return fract((i.x+i.y)*i.z);
}
vec3 air(vec2 xy,float t){
  float y=xy.y+.025*sin(3.9*xy.x+t*6.)-.064*(xy.x-.5);
  vec3 cold=vec3(.696,.747,.793), pearl=vec3(.964,.934,.88);
  vec3 sky=mix(cold,pearl,S(-.13,.57,y));
  sky+=.06*bell((xy.x-.25)*2.)*vec3(1.,.872,.72);
  float v=xy.y-crestLine(xy.x,t,road.z);
  float night=S(-.072,.30,v);
  vec3 shadow=mix(vec3(.184,.293,.341),vec3(.033,.097,.135),S(.13,.7,v));
  sky=mix(sky,shadow,night*.95);
  sky+=vec3(.066,.054,.037)*bell((v+.062)*7.7);
  sky=mix(sky,vec3(.053,.093,.125),.59*S(.766,1.0,y));
  return sky;
}
vec4 negative(vec2 p){
  float t=road.w;
  vec2 q=(p-lens.xy)/lens.z;
  float r=length(q),width=max(1./lens.z,.001);
  // Sample near screen resolution to keep the fine lashes and pen tip stable.
  float detail=max(0.,log2(fwidth(q.x)*.42*float(textureSize(windowPlate,0).x)));
  float show=tideOpening(q,r,t);
  // A feathered contact shadow on the paper. At rest, no photograph or
  // particles are visible beyond the polished rim.
  float shadow=0.;
  if(show<1.){
    float edge=max(0.,length(q-vec2(.013,.047))-1.);
    shadow=.155*bell(edge*8.5)+.14*bell((r-1.02)*52.);
    if(show<=0. && r>1.045)return vec4(vec3(.103,.126,.164)*shadow,shadow);
  }
  vec3 ink=air(pos,t);
  if(t>0. && t<.145 && (r>.98 || t>.085)){
    // Carry the light into the first swell without duplicating the eye.
    vec3 soft=textureLod(windowPlate,.5+q*.35,6.7).rgb;
    float shade=S(-1.27,1.17,q.y+.38*q.x);
    soft=mix(vec3(.84,.84,.825),vec3(.17,.25,.31),shade)+.24*(luma(soft)-.53);
    ink=mix(soft,ink,S(.035,.145,t));
  }
  float d=breaker(pos,t);
  float inside=0.;
  vec3 ground=ink;
  if(r<1.045 && t<.24){
    vec2 n=q*.81;
    vec3 normal=vec3(n,sqrt(max(0.,1.-dot(n,n))));
    vec3 bent=refract(vec3(0.,0.,-1.),normal,1./1.51);
    float focus=max(0.,1.-r*r);
    // Anchor the pupil, mark and pen together. Only the reflected window
    // and rim respond to the pointer, keeping the sight line undistorted.
    vec2 ray=q+focus*bent.xy*.105;
    vec2 at=.5+ray*mix(.499,.457,S(.03,.18,t));
    vec3 view=daylight(textureLod(windowPlate,at,detail).rgb);
    vec2 gleam=q-windowLight-control.xy*.063;
    float spread=mix(.18,.68,S(.06,.16,t));
    float reflection=bell(length(gleam)/spread);
    view=mix(view,vec3(.928,.963,1.),reflection*(.16+.46*S(.064,.153,t)));
    // Twin polished bevels and a glancing, slightly chromatic reflection.
    float angle=atan(q.y,q.x);
    float s=angle-.48*control.x+.36*control.y-.33*sin(t*22.);
    float flare=pow(abs(cos(s+.83)),14.);
    float chase=-2.83+4.26*S(.035,.864,accent.z);
    float catchRim=pow(max(0.,cos(angle-chase)),32.)*(1.-S(.62,.94,accent.z));
    flare+=.72*catchRim;
    float metal=.46+.23*cos(3.*s)+.18*sin(8.*s+.26)+flare*.46;
    vec3 edge=mix(vec3(.181,.222,.24),vec3(1.03,.975,.863),metal);
    float outer=1.-S(1.018-width,1.018+width,r);
    float inner=S(.998-width,.998+width,r);
    float bead=bell((r-1.001)/max(width,.0045))+.84*bell((r-1.015)/max(width,.0035));
    edge+=vec3(.9,.889,.81)*(.34+.52*flare)*bead;
    view+=S(.86,1.,r)*(.027+.205*flare)-.043*bell((r-.982)*67.);
    vec3 band=mix(view,edge,inner);
    ground=mix(ink,band,outer);
    ground+=vec3(1.,.93,.82)*flare*.12*bell((r-1.006)*33.)*outer;
    ground+=vec3(.41,.46,.54)*catchRim*bell((r-.989)*21.)*outer;
    ground=mix(ground,ink,releaseGlass(q,t));
    inside=outer;
  }
  if(show<1.){
    // Composite premultiplied layers, so a partially open plate cannot
    // leave a light fringe or a second outline around the moving lens.
    vec3 base=mix(vec3(.103,.126,.164)*shadow,ink,show);
    vec3 rgb=ground-(1.-inside)*ink+(1.-inside)*base;
    float aperture=mix(inside+(1.-inside)*shadow,1.,show);
    return vec4(rgb,aperture);
  }
  if(t>.135){
    vec2 uv=filmUV(p);
    vec3 raw=waves(uv);
    float y=luma(raw);
    float wet=toFilm(t,pos,y);
    vec3 deep=vec3(.027,.067,.093)+raw*vec3(.12,.178,.205);
    deep+=vec3(.066,.104,.128)*S(.35,.91,y);
    float veil=S(-.116,.132,d+(y-.44)*.145);
    ground=mix(ground,deep,veil);
    ground+=vec3(.072,.09,.102)*bell((d+(y-.44)*.145)*12.);
    ground=mix(ground,seaTone(raw),wet);
  }
  ground+=(rnd(floor(gl_FragCoord.xy))-.5)*.011*(1.-S(.34,.46,t));
  return vec4(ground,1.);
}
`;
const particles=`#version 300 es
precision highp float;
precision highp int;
uniform vec3 control,lens;
uniform vec2 beat;
uniform vec4 road,film;
uniform vec2 viewport;
uniform vec3 lattice;
uniform int spacing;
uniform sampler2D swell,nextStill;
uniform float dissolve;
out vec4 drop;
out float blur;
${shared}
uint hash(uint x){
  x^=x>>16u;x*=0x7feb352du;x^=x>>15u;x*=0x846ca68bu;x^=x>>16u;
  return x;
}
float rand(uint k){return float(hash(uint(gl_VertexID*spacing)*11u+k)&65535u)/65535.;}
void main(){
  float t=road.w,m=road.z,sz=lattice.z;
  float a=rand(0u),b=rand(1u),c=rand(2u),e=rand(3u),f=rand(4u);
  float g=rand(5u),j=rand(6u),k=rand(7u),l=rand(8u);
  float id=float(gl_VertexID*spacing);
  vec2 grid=vec2(mod(id,lattice.x),floor(id/lattice.x));
  vec2 target=(grid+.5+(vec2(a,b)-.5)*1.2)/lattice.xy;
  vec2 grain=vec2(e+g-1.,c+j-1.);
  float plume=pow(g,8.);
  float z=fract(target.y*13.0+.27*f);
  float x=target.x*1.29-.145;
  float s=S(.005,.27,t);
  float side=x-.5,u=x;
  // The rear lip rolls in front of a lower, receding surface. Distance along the
  // crest and distance from its lip give stable neighbours, even on reverse seek.
  float v=z*z;
  float wave=crestLine(x,t,m);
  float lift=S(.51,.94,x+.057*s-.074*m);
  float head=1.-S(.014,.24,v);
  float phase=4.*z+1.6*s+x*8.;
  float bite=sin(28.*x+2.7*phase);
  float fine=sin(x*82.+z*10.+s*4.)+.49*sin(148.*x+31.*z+7.*s);
  float slope=sin(9.*x-16.*z+s*3.1);
  float crest=sin(24.*z-7.8*x+s*2.3+.67*phase);
  float broken=(.005*fine+.014*bite)*(.34+.93*head);
  float foam=1.-S(.004,.092,v);
  float curl=bell((z-.247)*6.7);
  float tilt=lift*.168-.042;
  float drift=.017*sin(phase*2.-s)+.012*crest;
  float run=wave+.83*v+.022*crest+broken+.041*slope*(.26+z);
  run+=.04*sin(36.*z+4.*phase)*(.1+v);
  run+=.022*sin(18.*z+.96*sin(3.8*x)-2.2*s);
  run+=.046*lift*curl-.02*foam;
  x+=tilt*curl-.054*head*lift+drift+.013*control.x*z;
  x+=.032*sin(x*8.+7.*z+2.*s)*z;
  float tossed=foam*plume;
  float lace=.0021+.003*e*z+foam*(.008+.084*plume);
  vec2 position=vec2(x,run)+grain*lace;
  position.y-=tossed*(.031+.064*lift);
  position.x-=tossed*.089*lift;
  position.x+=.0014*sin(grid.y*.115+z*4.+x*19.);
  position.y+=.0018*sin(grid.x*.149+phase*5.);
  float nearZ=z*z;
  float dolly=S(.13,.29,t);
  position=(position-.5)*(1.+(.75*nearZ+.105)*dolly)+.5;
  position+=control.xy*(.004+nearZ*.015)+vec2(-.012,.017)*dolly;
  // The front edge of the mist breaks away in depth before meeting the new wave.
  float loose=pow(k,18.);
  float depart=.137+.068*target.y+.018*e+.032*side;
  float join=.248+.078*target.y+.019*side+.028*loose;
  float morph=S(depart,join,t);
  float arc=sin(morph*3.14159265);
  float turbulence=arc*(.036+.112*plume+.176*loose);
  vec2 turn=vec2(cos(11.*u+phase+4.*morph),sin(7.*u+3.*phase+4.*morph));
  vec2 p=mix(position,target,morph)+turbulence*(turn+.58*grain);
  float visibility=1.,glint=0.;
  if(t<.24){
    vec2 q=(p*viewport-lens.xy)/lens.z;
    float r=length(q);
    visibility=mix(S(1.02,1.033,r),1.,S(.34,1.,releaseGlass(q,t)));
    // Let the finer droplets catch the light just ahead of the water.
    visibility*=tideOpening(q,r,t+.006+.012*b);
    // Keep the type clear until its last stroke fades, above on portrait
    // screens and to the left on desktop. Feather the advancing spray.
    float margin=S(.32,.59,mix(p.x,p.y,m));
    visibility*=mix(margin,1.,S(.058,.081,t));
    visibility*=mix(S(.067,.164,p.y),1.,S(.104,.176,t));
  }
  // A small share of the wave starts in the highlight above the pen.
  // Keep the eye clear until the reflection has washed over the lens.
  if(a<.105 && t<.24){
    float start=.099+.036*b;
    float rise=S(start,start+.101,t);
    vec2 light=windowLight+.063*control.xy+.16*grain;
    vec2 origin=(lens.xy+light*lens.z)/viewport;
    float loft=sin(3.14159265*rise);
    p=mix(origin,p,rise)+loft*vec2(.025*grain.x,-.055-.092*plume+.04*grain.y);
    glint=S(start,start+.024,t)*(1.-S(.48,1.,rise));
    visibility*=rise;
  }
  float breaking=breaker(p,t);
  float enter=S(-.19,.15,breaking);
  visibility=mix(visibility,1.,enter);
  // In the still, dark grains read against silk, the near sheet catches silver light.
  float ridge=S(-.5,1.,crest+.16*slope);
  float silver=S(.073,.24,v)+.23*curl;
  float flicker=S(.71,.97,k)*foam;
  vec3 ink=mix(vec3(.018,.068,.091),vec3(.56,.732,.777),clamp(silver,0.,1.));
  ink=mix(ink,vec3(1.,.97,.894),min(1.,flicker+.59*ridge*silver));
  ink+=.039*(a-.5);
  float size=(.87+1.34*c*c+.64*foam+.55*plume)*mix(1.,1.27,z);
  float opacity=(.51+.19*head+.14*f+.13*ridge);
  if(t>.121){
    vec2 uv=filmUV(target*viewport);
    vec3 raw=waves(uv);
    float y=luma(raw),lit=S(.12,.81,y);
    float wet=toFilm(t,target,y);
    float spray=pow(c,5.)*S(.31,.81,y);
    float freedom=(1.-S(.311,.427,t))*(.018+.092*plume);
    // Carry the upper edge of the veil along the moving foam, out toward the eye.
    float pass=bell((t-.284)*13.);
    p+=morph*pass*vec2(.013*cos(12.*u+25.*t+z),-.017*sin(15.*u+37.*t+z))*(.2+f);
    p+=morph*freedom*(.81*grain+vec2(.06,-.93))*spray;
    p.x+=morph*freedom*.17*sin(20.*target.y+53.*t+4.*u);
    vec3 droplet=mix(vec3(.088,.176,.214),vec3(.972,.991,1.),pow(lit,.77));
    droplet+=.17*spray*vec3(1.,.96,.91);
    float seam=bell((breaking+.055)*9.2);
    float white=S(-.061,.164,breaking+.17*(y-.43));
    ink=mix(ink,droplet,max(white,morph*.60));
    ink+=vec3(.38,.42,.46)*seam*(.58+.66*b);
    float bridge=S(-.131,.084,breaking);
    visibility=mix(visibility,1.,bridge);
    size=mix(size,(.59+1.49*a+lit*.96+.71*spray),morph);
    opacity=mix(opacity,.33+.47*lit+.17*e,white);
    opacity*=1.-S(.06,1.,wet-.41*spray);
    opacity*=1.-S(.405,.469,t);
    opacity*=1.-.49*arc;
    // Rare out-of-focus droplets have their own parallax past the eye.
    float close=pow(l,54.)*bell((t-.278-.066*b)*19.);
    p+=(p-.5)*close*(t-.25)*5.9;
    size+=close*(5.+11.*k);opacity*=1.-.79*close;
    blur=close;
  }else{blur=0.;}
  ink=mix(ink,vec3(.926,.966,1.),glint);
  visibility=max(visibility,glint*.46);
  float header=1.-S(.035,.144,p.y);
  opacity*=1.-header*mix(.966,.48,S(.177,.239,t));
  opacity*=visibility*S(.005,.071,t);
  drop=vec4(ink,opacity);
  gl_PointSize=clamp(size*sz,1.,46.);
  gl_Position=vec4((p-.5)*vec2(2.,-2.),0.,1.);
  if(opacity<.004)gl_Position=vec4(3.,3.,0.,1.);
}`;
const grain=`#version 300 es
precision highp float;
in vec4 drop;
in float blur;
out vec4 frag;
void main(){
  vec2 d=gl_PointCoord*2.-1.;
  float r=dot(d,d);
  float opacity=drop.a*(1.-smoothstep(.29-.28*blur,1.,r));
  frag=vec4(drop.rgb*opacity,opacity);
}`;
export function linkSpray(link){return link(particles,grain)}
export function makeSpray(gl,dots){
  gl.useProgram(dots);
  const loc=k=>gl.getUniformLocation(dots,k);
  const touch=matchMedia('(pointer:coarse)').matches;
  gl.uniform1i(loc('swell'),1);gl.uniform1i(loc('nextStill'),2);
  gl.uniform1i(loc('rewindPage'),5);
  const cell=loc('rewindCell'),spacing=loc('spacing');
  const [vp,L,C,F,R,A,D,B]=['viewport','lens','control','film','road','lattice','dissolve','beat'].map(loc);
  return function spray(w,h,circle,angle,film,road,scale,blend,beat,id,budget){
    if(road[3]<=.005||road[3]>=.469)return;
    const ratio=w/h;
    // Keep one grid for the whole passage, including the moment a swipe
    // stops. Particle size below compensates for the lower phone density.
    const total=road[2]?(touch&&w<600?54000:82000):183000;
    const nx=Math.round(Math.sqrt(total*ratio)),ny=Math.round(total/nx);
    // Stable subsampling keeps surviving droplets on the same trajectories.
    // Avoid strides dividing nx so every column remains populated.
    const strides=budget<=200000?[5,3,2,7]:budget<1000000&&total>100000?[3,2]:[];
    const step=strides.find(n=>nx%n)||1;
    const size=Math.sqrt(step*w*h/(nx*ny))*.433*scale;
    gl.useProgram(dots);
    gl.uniform2f(vp,w,h);gl.uniform3fv(L,circle);gl.uniform3fv(C,angle);
    gl.uniform4fv(F,film);gl.uniform4fv(R,road);gl.uniform3f(A,nx,ny,size);
    gl.uniform1f(D,blend);gl.uniform2fv(B,beat);
    gl.uniform2f(cell,id%4,Math.floor(id/4));
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(spacing,step);
    gl.drawArrays(gl.POINTS,0,Math.ceil(nx*ny/step));
    gl.disable(gl.BLEND);
  }
}
