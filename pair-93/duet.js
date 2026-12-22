// Each exhibit shares the wall's existing drawing context. The source contains a
// matched pair photographed in the same light; each half gets a small viewport.
const fs=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D works;
uniform sampler2D leaves;
uniform vec3 touch;
uniform float tier;
uniform vec4 pose;
uniform float sheet;
out vec4 color;

float oval(vec2 p,vec2 c,vec2 r,float k){
  vec2 d=p-c;
  d.y+=k*d.x;
  d/=r;
  return 1.-smoothstep(.48,1.07,dot(d,d));
}
void main(){
  float open=pose.z, lift=pose.y;
  vec2 p=uv;
  float foot=smoothstep(.926,.955,p.y);
  float height=1.-foot;
  float sparkle=0.;
  float shade=0.;
  if(sheet<.5){
    // Each part is a separately rendered layer of the same Blender scene.
    // Assemble from the crease at the middle of the metal into a loose stack.
    float k=tier*.25;
    vec2 centre=vec2(.49+.113*sin(k*4.76),.732-.515*k);
    float delay=.167+.833*smoothstep(.021*k,.89+.105*k,open);
    float alone=1.-smoothstep(.04,.215,abs(touch.y-centre.y));
    float weight=alone*touch.z;
    float turn=(1.-delay)*(.61-.38*k)+weight*.012*pose.x;
    vec2 offset=(vec2(.56,.52)-centre)*(1.-delay);
    offset.y-=k*lift*.017+weight*.026;
    offset.x+=k*.013*pose.x;
    p=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*(p-centre-offset);
    p/=vec2(.65+.35*delay,.31+.69*delay);
    p+=centre;
    float angle=sin((p.x-.15)*3.81);
    p.y+=angle*(.010*lift+.038*(1.-delay)+.011*weight);
    vec2 atlas=(clamp(p,0.,1.)+vec2(mod(tier,2.),floor(tier/2.)))/vec2(2.,3.);
    vec4 leaf=texture(leaves,atlas);
    float ridge=exp(-abs(p.x-.36-.26*pose.x-.10*k)*10.);
    float shine=(.085*ridge+.012)*weight+.047*lift*ridge;
    leaf.rgb=leaf.rgb*vec3(.988,.977,.96)+vec3(.015,.011,.008);
    leaf.rgb+=shine*vec3(1.,.956,.87)+.019*(1.-delay);
    leaf.rgb+=weight*.16*(leaf.rgb-.71);
    leaf.a*=smoothstep(0.,.24,open+.045-.014*tier)*pose.w;
    color=leaf;
    if(tier<.5){
      vec2 foot=(uv-vec2(.484,.953))/vec2(.23,.017);
      float penumbra=.296*exp(-dot(foot,foot)*2.05)*pose.w*open;
      color.rgb=mix(vec3(.27,.211,.165),color.rgb,leaf.a);
      color.a+=penumbra*(1.-leaf.a);
    }
    return;
  }else{
    // A graded stack of separate polished lenses. Shallow parallax and a
    // directional caustic move over the optical surfaces, away from the wire.
    float ring=oval(p,vec2(.541,.144),vec2(.039,.018),.23)
            +oval(p,vec2(.488,.229),vec2(.069,.023),-.19)
            +oval(p,vec2(.412,.34),vec2(.103,.036),-.15)
            +oval(p,vec2(.34,.46),vec2(.116,.046),-.08)
            +oval(p,vec2(.399,.605),vec2(.149,.06),.35)
            +oval(p,vec2(.527,.768),vec2(.222,.113),.245);
    float nearFace=(1.-smoothstep(.015,.154,abs(p.y-touch.y)))*touch.z;
    float d=(.77-p.y);
    p.x+=d*(.027*pose.x+.037*(1.-open));
    p.y+=d*(.133*(1.-open)-.026*lift);
    float shine=p.x+p.y*.41-.712-.151*pose.x;
    sparkle=(.07+.16*lift)*ring*exp(-abs(shine)*16.);
    sparkle+=nearFace*ring*(.057+.13*exp(-abs(p.x-touch.x)*11.));
    p.x+=.004*ring*pose.x;
    p.y+=.006*nearFace*ring;
    shade=-ring*.052*lift;
  }
  // Leave both shadows on the gallery floor.
  p=mix(uv,p,height);
  p.y+=height*(lift*.014-.025*(1.-open));
  vec2 v=vec2((p.x+sheet)*.5,p.y);
  vec3 sampleArt=texture(works,v).rgb;
  float difference=length(sampleArt-vec3(.925,.898,.864));
  float opacity=smoothstep(.017,.122,difference);
  opacity*=smoothstep(0.,.032,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  vec3 result=sampleArt*(1.+shade)+vec3(1.,.942,.81)*sparkle;
  float emerge=smoothstep(-.26,.04,open-.76*abs(uv.y-.53));
  color=vec4(result,opacity*pose.w*emerge);
}`;
const clamp=x=>Math.max(0,Math.min(1,x));
function step(x){x=clamp(x);return x*x*(3-2*x)}
export function exhibits(gl,vertex,redraw){
  const stock=document.querySelector('.optics-stock'),pages=document.querySelector('.leaves'),root=document.documentElement;
  pages.addEventListener('load',redraw);
  stock.addEventListener('load',redraw);
  let program,uPose,index,texture,leafMap,uTier,uTouch,prev=0,off=false;
  const mx=[.44,.51],my=[.44,.61],amps=[0,0];
  const lifts=[0,0];
  let parallel;
  function link(){
    parallel=gl.getExtension('KHR_parallel_shader_compile');
    program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);gl.flush();
  }
  function optics(){
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    index=gl.getUniformLocation(program,'sheet');uPose=gl.getUniformLocation(program,'pose');
    texture=gl.createTexture();gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,stock);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program,'works'),5);
    uTier=gl.getUniformLocation(program,'tier');uTouch=gl.getUniformLocation(program,'touch');
  }
  function leaves(){
    gl.useProgram(program);
    leafMap=gl.createTexture();gl.activeTexture(gl.TEXTURE6);
    gl.bindTexture(gl.TEXTURE_2D,leafMap);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pages);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program,'leaves'),6);
  }
  function draw(s,time,dx){
    if(off||!pages.complete||!pages.naturalWidth||!stock.complete||!stock.naturalWidth||!s.active)return false;
    const {w,h,scroll,metrics:m}=s;
    const gap=m.services-scroll;
    if(gap>1.23*h||scroll>m.end)return false;
    try{
      if(!program)link();
      if(!texture)optics();
      if(!leafMap)leaves();
      const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
      let active=false;
      gl.useProgram(program);gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      const damp=1-Math.exp(-Math.min(48,time-prev)/152);prev=time;
      const join=s.handoff??1;
      const reach=step((join-.17)/.53);
      const gust=Math.sin(reach*Math.PI);
      for(const [i,[x,y,rw,rh]] of m.works.entries()){
        const top=y+gap+(s.workShift||0);
        if(top+rh<0||top>h)continue;
        const y0=(top+rh*.5)/h;
        const proximity=1-step((Math.abs(y0-.495)-.05)/.32);
        const touched=s.near===i||s.chosen===i;
        const desired=s.quick?0:touched?1:.12+.39*proximity;
        lifts[i]+=(desired-lifts[i])*damp;
        const tx=s.point?(s.point.x*w-x)/rw:.5;
        const ty=s.point?(s.point.y*h-top)/rh:.5;
        const inside=tx>=0&&tx<=1&&ty>=0&&ty<=1;
        const amp=inside&&s.point&&time-s.point.t<960?1:touched?.66:0;
        amps[i]+=(amp-amps[i])*damp;
        const prevX=mx[i],prevY=my[i];
        mx[i]+=((inside?tx:.52)-mx[i])*damp;
        my[i]+=((inside?ty:.54)-my[i])*damp;
        if(Math.abs(amp-amps[i])+Math.abs(desired-lifts[i])>.009||
          (amp>0&&Math.abs(prevX-mx[i])+Math.abs(prevY-my[i])>.001))active=true;
        const drift=1-reach;
        const fromX=(w*(i?.558:.442)-x-rw*.5)*drift+(i?1:-1)*w*.026*gust;
        const fromY=(h*(w>h?.49:.394)-top-rh*.5)*drift-.054*h*gust;
        const px=Math.round((x+fromX)*width/w);
        gl.viewport(px,Math.round((h-top-fromY-rh)*height/h),Math.round(rw*width/w),Math.round(rh*height/h));
        gl.uniform4f(uPose,dx*(.25+.75*lifts[i]),lifts[i],reach,(s.workOpacity??1));
        gl.uniform1f(index,i);
        gl.uniform3f(uTouch,mx[i],my[i],amps[i]);
        for(let layer=0;layer<(i?1:5);layer++){
          gl.uniform1f(uTier,layer);gl.drawArrays(gl.TRIANGLES,0,3);
        }
      }
      root.classList.add('live-art');
      return active;
    }catch(err){
      off=true;root.classList.remove('live-art');console.warn('Using static sculptures',err);return false;
    }finally{gl.disable(gl.BLEND)}
  }
  draw.prepare=step=>{
    if(off||leafMap||gl.isContextLost())return;
    try{
      if(!program){
        stock.loading=pages.loading='eager';
        link();
        return;
      }
      if(parallel&&!gl.getProgramParameter(program,parallel.COMPLETION_STATUS_KHR))return;
      if(!texture&&stock.complete&&stock.naturalWidth)optics();
      else if(step>1&&texture&&pages.complete&&pages.naturalWidth)leaves();
    }catch(err){
      off=true;root.classList.remove('live-art');console.warn('Using static sculptures',err);
    }
  };
  return draw;
}
