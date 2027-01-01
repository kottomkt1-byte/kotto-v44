import {motionBudget} from './motion-budget.js?v=44.26';
import {portrait,landscape} from './graphite-data.js';

// A reversible transfer in one point draw. All positions are functions of travel
// and of immutable grain indices, including the tiny chips that land last.
const vertex=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec4 map;
layout(location=1) in vec2 acetate;
uniform vec4 plate,layoutSize;
uniform vec4 travel;
uniform vec2 format;
out vec2 pigment;
uint hash(uint x) {
  x^=x>>16u; x*=0x7feb352du; x^=x>>15u; x*=0x846ca68bu; x^=x>>16u;
  return x;
}
float rnd(uint i){return float(hash(uint(gl_VertexID)*11u+i)&65535u)/65535.;}
float S(float a,float b,float t){return smoothstep(a,b,t);}
void main(){
  float t=travel.x,phone=travel.y,dpr=travel.z;
  vec2 screen=layoutSize.xy;
  float W=screen.x;
  float size=format.x;
  float u=map.z, x=map.x, v=map.y;
  float r=rnd(0u),g=rnd(1u),c=rnd(2u),seed=rnd(3u),k=rnd(4u),b=rnd(5u);
  float fine=pow(g,4.);
  float loose=pow(rnd(6u),9.);
  float dust=pow(rnd(7u),13.);
  vec2 jitter=vec2(r+k-1.,seed+b-1.);
  float pi=3.14159265;
  vec2 local=(map.xy-mix(vec2(.5,.4775),vec2(.4985,.486),phone))
      *mix(vec2(2.076,1.168),vec2(1.552,2.76),phone);
  // Actual hinge, temples, and slightly cambered front, in frame widths.
  float z=.025-.182*local.x*local.x-.38*acetate.x+.009*(g-.5);
  float lift=S(.138,.366,t);
  float swing=sin(pi*S(.118,.702,t));
  float yaw=(-.335+.045*travel.w)*swing, pitch=.132*swing;
  float X=local.x*cos(yaw)+z*sin(yaw);
  float Z=z*cos(yaw)-local.x*sin(yaw);
  float Y=local.y*cos(pitch)-Z*sin(pitch);
  float roll=mix(-.098,.118,phone)*swing;
  vec2 frame=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*vec2(X,Y)/(1.-Z*.53*swing);
  vec2 home=screen*.5+size*(frame+vec2(.009,-.025*sin(lift*pi)-.018*swing));
  vec2 pos=mix(plate.xy+plate.zw*map.xy,home,lift);
  vec2 dest=screen*.5+(map.zw-.5)*layoutSize.zw;
  float arc=sin(pi*S(.095,.913,t));
  float U=clamp(.57*u+.43*(local.x+.5),0.,1.);
  float ridge=.024*sin(13.*local.x+7.3*local.y)+.056*local.y;
  float start=.310+.339*U+ridge*.63-.108*loose-.078*dust+.021*(seed-.5);
  float stop=max(start+.116,.447+.419*u+.022*(b-.5)+.046*loose+.081*dust);
  float q=clamp((t-start)/(stop-start),0.,1.);
  float a=q*q*(3.-2.*q);
  float breath=sin(pi*q);
  float mist=sin(pi*a);
  // The first soft dust separates from the rims as the last sky goes away.
  float shed=S(.044,.24,t)*(1.-S(.32,.58,t))*(.0019+.027*fine+.089*dust);
  pos+=size*shed*(jitter+vec2(.11,-.37));
  vec2 point=mix(pos,dest,a);
  float tier=local.y*5.8+.42*acetate.x;
  float theta=4.9*q+U*6.1+tier*.47+fine*.31;
  float curl=sin(theta)+.17*sin(2.*theta);
  float swell=sin(U*6.94-2.25+t*2.2);
  vec2 wind;
  wind.x=mix(-.031,-.099,smoothstep(.01,.33,U))+.074*cos(theta)+.028*swell;
  wind.x*=mix(1.,.55,phone);
  wind.y=(.104*curl+.037*tier-.127+.062*swell)*mix(1.,1.43,phone);
  float veil=.006+.06*fine+.13*loose+.16*dust;
  // Two wisps follow the leading edge. The low one is the counterstroke.
  float counter=step(.765,rnd(8u));
  wind.y=mix(wind.y,-.51*wind.y+.043*tier,counter);
  wind.x+=counter*.052;
  point+=size*(wind*mist+jitter*veil*breath);
  // A small population skims past the focal plane and coasts to rest on paper.
  float depth=(.4+Z)*swing*(1.-a)+mist*(.49*cos(theta)+.44*jitter.y);
  float spread=(.6+1.25*c*c);
  float radius=clamp(size*mix(.00192,.00323,phone),.83,2.55)*spread;
  radius*=1.+.24*depth+.23*mist+.93*dust*breath;
  radius*=1.-.46*a;
  gl_PointSize=max(1.,radius*dpr);
  gl_Position=vec4((point/screen-.5)*vec2(2.,-2.),0.,1.);
  float shade=clamp(.05+.42*acetate.y+.15*r+.055*depth,0.,1.);
  float body=mix(.91,.63,lift)+.24*a;
  float ink=body*(1.-.46*mist)*(.74+.26*k);
  ink*=1.-S(stop+.005,stop+.06,t);
  ink*=1.-(.28*fine+.27*dust)*arc;
  pigment=vec2(shade*(1.-.56*a),ink);
}`;
const fragment=`#version 300 es
precision highp float;
in vec2 pigment;
out vec4 col;
void main(){
  vec2 p=2.*gl_PointCoord-1.;
  float opacity=pigment.y*(1.-smoothstep(.18,1.,dot(p,p)));
  col=vec4(mix(vec3(.057,.054,.052),vec3(.49,.462,.418),pigment.x),opacity);
}`;
export function graphite(canvas,queue){
  let gl,program,locations,buffer,variant=-1,count=0,last='',failed=false;
  function init(){
    gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
    if(!gl)throw Error('WebGL 2 not available');
    program=gl.createProgram();
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    gl.flush();
  }
  function bind(){
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    locations=['plate','layoutSize','travel','format'].map(k=>gl.getUniformLocation(program,k));
    buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.UNSIGNED_SHORT,true,10,0);
    gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.UNSIGNED_BYTE,true,10,8);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  }
  function prep(phone,linkOnly=false){
    if(failed)return false;
    try{
      if(!gl)init();
      if(gl.isContextLost())return false;
      if(linkOnly)return true;
      if(!buffer)bind();
      if(variant!==phone){
        const raw=atob(phone?portrait:landscape);
        const bytes=new Uint8Array(raw.length);
        for(let i=0;i<raw.length;++i)bytes[i]=raw.charCodeAt(i);
        gl.bufferData(gl.ARRAY_BUFFER,bytes,gl.STATIC_DRAW);
        count=bytes.length/10;variant=phone;last='';
      }
      return true;
    }catch(e){failed=true;console.warn('Static lettering fallback',e);return false}
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();last='';queue()});
  canvas.addEventListener('webglcontextrestored',()=>{variant=-1;gl=buffer=null;failed=false;queue()});
  function hide(){canvas.hidden=true;last=''}
  function draw(p,w,h,phone,plate,type,x,moving=false){
    if(!prep(phone)){hide();return false}
    const scale=Math.min(1.85,Math.max(1.45,devicePixelRatio),Math.sqrt(motionBudget(gl,moving,2950000,1120000,385000)/(w*h)));
    const ww=Math.round(w*scale),hh=Math.round(h*scale);
    const key=[w,h,ww,hh,p,...plate,...type,x].join('/');
    canvas.hidden=false;
    if(key===last)return true;
    if(ww!==canvas.width||hh!==canvas.height){
      canvas.width=ww;canvas.height=hh;gl.viewport(0,0,ww,hh);
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4fv(locations[0],plate);
    gl.uniform4f(locations[1],w,h,type[0],type[1]);
    gl.uniform4f(locations[2],p,+phone,scale,x);
    gl.uniform2f(locations[3],Math.min(w*(phone?.749:.512),h*1.06),0);
    gl.drawArrays(gl.POINTS,0,count);
    last=key;return true;
  }
  return {prep,draw,hide};
}
