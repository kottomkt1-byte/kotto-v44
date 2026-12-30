import {createRewind} from './rewind.js?v=44.13';
import {shared,exposure,linkSpray,makeSpray} from './tide.js?v=44.8';
// The registered photograph, moving reflection, and opening to the field
// share a single canvas and camera, in CSS pixel coordinates.
const vertex=`#version 300 es
out vec2 pos;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  pos=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const fragment=`#version 300 es
precision highp float;
in vec2 pos;
out vec4 color;
uniform sampler2D scene;
uniform sampler2D windowPlate;
uniform sampler2D swell;
uniform sampler2D nextStill;
uniform sampler2D drift;
uniform sampler2D rewindPage;
uniform vec2 rewindCell;
uniform vec2 driftTile;
uniform float dissolve;
uniform vec4 film;
uniform vec2 beat;
uniform vec2 viewport;
uniform vec3 lens;
uniform vec4 plate;
uniform vec3 control;
uniform vec4 road;
uniform vec4 accent;

// One grade across the landscape and its reflection. Retain blue in the sea,
// neutralise yellow in the field and let the foam land on warm paper white.
float value(vec3 c){return dot(c,vec3(.213,.715,.072));}
vec3 seaTone(vec3 c){
  float y=value(c);
  return mix(vec3(y),c,.84)*vec3(1.018,1.001,.983)
    +vec3(.014,.012,.017)*(1.-y);
}
vec3 daylight(vec3 c){
  return (mix(vec3(value(c)),c,.81)-.5)*1.025+.5;
}
${shared}
${exposure}
// Project both the last exposure and the film onto the same camera plane.
// Extra headroom in portrait is sampled from the open sky beside the sails.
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
vec4 clearing(vec2 p){
  float a=road.x, leave=road.y;
  vec2 raw=filmUV(p);
  if(a<.001){
    float rim=.729-.496*pow(clamp(raw.x,0.,1.),1.6);
    float light=bell((raw.y-rim)*92.)*bell((pos.x-.55-.34*control.x)*6.);
    return vec4(seaTone(rewindCell.x>=0.?rewindColor(raw):waves(raw))+light*S(.58,.88,beat.x)*vec3(.065,.061,.05),1.);
  }
  // Never expose the source's upper crop until BOTH tips clear it (frame 309).
  float ride=S(1.067,1.174,road.w)*S(.853,.896,a);
  // Normalized 16:9 image coordinates, including for the central mobile crop.
  float ratio=film.z/film.w*.5625;
  vec2 start=vec2(.5+(raw.x-.5)*ratio,raw.y);
  vec2 end=(p-plate.xy)/plate.zw;
  if(viewport.x>plate.z && abs(end.x-.5)>.23){
    float wing=abs(end.x-.5)-.23;
    float span=.5*viewport.x/plate.z-.23;
    end.x=.5+sign(end.x-.5)*(.23+wing/(1.+wing*(1./.27-1./span)));
  }
  vec2 uv=mix(start,end,ride);
  // Preserve the figure's proportions. Close the lower edge in the grass only.
  float edge=max(0.,uv.y-.865);
  uv.y+=edge/(1.+2.8*edge)-edge;
  float grass=S(.82,.94,uv.y)*S(.012,.073,abs(uv.x-.5));
  uv.x+=.0028*control.x*grass*sin(uv.y*37.+uv.x*12.+control.y);
  vec2 st=vec2(.5+(uv.x-.5)/ratio,uv.y);
  vec3 c;
  if(beat.y>=1.) c=texture(scene,uv).rgb;
  else {
    if(rewindCell.x>=0.) c=rewindColor(st);
    else if(driftTile.x<0.) c=waves(st);
    else {
      // 16 x 8 midpoint motion fields, each 80 x 45. The portrait cut
      // is the centre crop of the same film. One unit is a 1600px pixel.
      vec2 pad=.5/vec2(80.,45.);
      vec2 at=(driftTile+clamp(uv,pad,1.-pad))/vec2(16.,8.);
      vec2 shift=(textureLod(drift,at,0.).rg*255.-128.)/vec2(1600.*ratio,900.);
      c=mix(textureLod(swell,st-dissolve*shift,0.).rgb,
            textureLod(nextStill,st+(1.-dissolve)*shift,0.).rgb,dissolve);
    }
    if(beat.y>0.) c=mix(c,texture(scene,uv).rgb,beat.y);
  }
  if(uv.y<.151 && ride>.001 && road.z>0.){
    // Continue the silver sky above the photographic edge without duplicating a tip.
    float xDist=abs(uv.x-.5);
    vec2 s=vec2(.08+.259*pos.x,.043+.35*abs(uv.y));
    vec3 haze=texture(scene,s).rgb;
    haze=mix(haze,vec3(.922,.915,.889),.23+.6*S(-.03,.78,-uv.y));
    c=mix(c,haze,(1.-S(.0,mix(.058,.149,S(.071,.189,xDist)),uv.y))*S(.0,.09,ride));
  }
  vec3 rgb=seaTone(c);
  float x=abs(uv.x-.5);
  float steel=(1.-S(.44,.69,value(c)))*S(.009,.053,x)*(1.-S(.13,.246,x))*
              S(.12,.37,uv.y)*(1.-S(.75,.855,uv.y))*S(.37,.79,a);
  float sheen=bell(42.*(x-.087*uv.y-.027-.059*control.x*sign(uv.x-.5)+.028*control.y));
  rgb+=steel*sheen*vec3(.108,.098,.077);
  // Lift the open sky for the real, selectable audience text.
  float space=1.-S(.31,.68,pos.y);
  rgb=mix(rgb,vec3(.963,.952,.919),space*S(.85,1.,a)*.22);
  // Only the silver of the corresponding tower catches the selected light.
  float side=step(.5,uv.x);
  float activeSide=mix(accent.x,accent.y,side);
  float arc=x-.22*(uv.y-.245)-.021;
  float glint=bell(39.*(arc+.065-.096*activeSide));
  rgb+=steel*activeSide*(.084+.31*glint)*vec3(.91,.966,1.);
  if(leave<=.043) return vec4(rgb,1.);
  // Re-light the very same photographic silhouettes as shallow plaster.
  // The open sky falls away first, retaining a fine shadow on the contours.
  float ridge=steel*S(.04,.68,1.-abs(arc)*8.);
  vec2 slope=vec2(dFdx(ridge),dFdy(ridge));
  float carve=clamp(dot(slope,vec2(-1.,.78))*1.24,-.24,.21);
  float lead=leave-.076*pos.y-.094*ridge-.032*abs(pos.x-.5);
  float toChalk=S(.043,.317,lead);
  vec3 plaster=vec3(.935,.923,.895)+carve+ridge*(.026-.115*S(.006,.062,arc))-.024*pos.y;
  plaster+=ridge*bell((lead-.211-.053*uv.y)*14.)*.085;
  rgb=mix(rgb,plaster,toChalk);
  float alpha=1.-S(.211,.434+.168*ridge,lead);
  // Keep the silhouettes behind the words until the headroom is clear.
  alpha*=1.-S(.379,.555,leave)*(.97-.66*S(.14,.37,abs(pos.x-.5)));
  return vec4(rgb*alpha,alpha);
}
void main(){
  vec2 p=pos*viewport;
  color=road.w<.469?negative(p):clearing(p);
  float head=1.-S(.0,max(.14,105./viewport.y),pos.y);
  float dark=S(.202,.22,road.w)*(1.-S(.625,.733,road.x));
  float foot=S(.842,1.,pos.y)*S(.089,.127,road.w);
  color.rgb*=1.-.48*head*dark-.23*foot;
}`;
export function glassView(canvas,img,notify,windowImage,handheld){
  let portalMap,portalSrc,filmRatio=16/9,driftReady=false;
  const driftImage=new Image();
  driftImage.decoding='async';
  let gl,program,map,sea,plateB,lastB,params,src,lastImage,lastFrame=-1,previous='',spray,dots;
  function link(vs,fs){
    const obj=gl.createProgram();
    for(const [k,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(k);
      gl.shaderSource(shader,s);gl.compileShader(shader);gl.attachShader(obj,shader);

      gl.deleteShader(shader);
    }
    gl.linkProgram(obj);
    return obj;
  }
  // Submit both programs together. Querying individual shaders here blocked
  // the first lens frame on the driver's shader compiler.
  let parallel;
  function compile(){
    if(gl!==undefined)return !!gl&&!gl.isContextLost();
    gl=canvas.getContext('webgl2',{alpha:true,depth:false,stencil:false,antialias:false,powerPreference:'low-power'});
    if(!gl)return false;
    parallel=gl.getExtension('KHR_parallel_shader_compile');
    program=link(vertex,fragment);
    dots=linkSpray(link);
    gl.flush();
    return true;
  }
  function init(early=false){
    if(!compile())return false;
    if(params)return true;
    if(early&&parallel&&[program,dots].some(obj=>!gl.getProgramParameter(obj,parallel.COMPLETION_STATUS_KHR)))return false;
    for(const obj of [program,dots]){
      if(!gl.getProgramParameter(obj,gl.LINK_STATUS))throw Error(gl.getAttachedShaders(obj).map(s=>gl.getShaderInfoLog(s)).join(' ')+' '+gl.getProgramInfoLog(obj));
    }
    spray=makeSpray(gl,dots);
    gl.useProgram(program);
    params=['viewport','lens','plate','control','road','film','beat','dissolve','accent','driftTile','rewindCell'].map(key=>gl.getUniformLocation(program,key));
    function surface(slot,name){
      const texture=gl.createTexture();
      gl.activeTexture(gl.TEXTURE0+slot);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.uniform1i(gl.getUniformLocation(program,name),slot);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      return texture;
    }
    map=surface(0,'scene');
    sea=surface(1,'swell');
    plateB=surface(2,'nextStill');
    portalMap=surface(3,'windowPlate');
    const drift=surface(4,'drift');
    surface(5,'rewindPage');
    render.rewind?.attach(gl);
    driftReady=false;
    if(!navigator.connection?.saveData && !/(^|-)2g$/.test(navigator.connection?.effectiveType||'')){
      // Upload once during lens warm-up. A missing map falls back to the
      // regular two-frame dissolve without delaying the first paint.
      const context=gl;
      const upload=()=>{
        if(context!==gl||context.isContextLost())return;
        gl.activeTexture(gl.TEXTURE4);
        gl.bindTexture(gl.TEXTURE_2D,drift);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,driftImage);
        driftReady=true;previous='';notify();
      };
      if(driftImage.naturalWidth)upload();
      else{
        driftImage.onload=upload;
        driftImage.src=new URL('drift.webp',import.meta.url);
      }
    }
    return true;
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();render.rewind?.attach(null);notify()});
  canvas.addEventListener('webglcontextrestored',()=>{gl=params=src=portalSrc=lastImage=lastB=undefined;lastFrame=-1;previous='';failed=false;notify()});
  img.addEventListener('load',notify);
  windowImage.addEventListener('load',notify);
  let failed=false;
  // Limit the moving raster only if the device falls behind. Once scrolling
  // stops, render the same pose at full resolution, including on high-DPI phones.
  let lastPose=-1,probe=0,slow=0,restore=0,light=false;
  function pixelBudget(position){
    if(position!==lastPose){
      lastPose=position;
      clearTimeout(restore);
      // Only lower resolution on a new pose, never on a stationary image.
      light=position>=0&&slow>=2;
      if(position<0){
        cancelAnimationFrame(probe);
        probe=slow=0;
      }else{
        // Measure a paint interval, not the time between two wheel events.
        if(!probe){
          const start=performance.now();
          probe=requestAnimationFrame(()=>{
            probe=0;
            const elapsed=performance.now()-start;
            if(slow<2)slow=elapsed>90?2:elapsed>34?slow+1:0;
            // Count idle time from the paint, even when it took longer
            // than the settling delay to render the moving spray.
            restore=setTimeout(()=>{
              slow=0;
              if(light){light=false;notify()}
            },380);
          });
        }
      }
    }
    return light?540000:1990000;
  }
  function portalTexture(){
    if(!windowImage.complete||!windowImage.naturalWidth)return false;
    if(portalSrc!==windowImage.currentSrc){
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D,portalMap);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,windowImage);
      // The soft field outside the optic uses the same frame at lower resolution.
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      portalSrc=windowImage.currentSrc;previous='';
    }
    return true;
  }
  function render(w,h,circle,box,angle,road,source,beat,accent){
    if(failed)return false;
    try{
      if(!init())return false;
      const [progress,cross]=beat;
      if(road[3]<.34&&!portalTexture())return false;
      const direct=source?.page;
      if(direct){
        gl.activeTexture(gl.TEXTURE5);
        gl.bindTexture(gl.TEXTURE_2D,direct);
        filmRatio=w/h<=.75?1:16/9;
      }else if(cross<1){
        const {image,frame,fresh}=source;
        if(!image)return false;
        const width=image.displayWidth||image.videoWidth||image.naturalWidth;
        const height=image.displayHeight||image.videoHeight||image.naturalHeight;
        if(!width||!height)return false;
        // Adjacent samples share a frame. Swap its texture into place on
        // either scroll direction instead of sending those pixels twice.
        if (image===lastB || (source.other && source.other===lastImage)) {
          [sea,plateB]=[plateB,sea];
          [lastImage,lastB]=[lastB,lastImage];
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D,sea);
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D,plateB);
          lastFrame=image===lastImage?frame:-1;
          previous='';
        }
        const dirty=image!==lastImage||frame!==lastFrame;
        if(dirty && fresh){
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D,sea);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
          filmRatio=width/height;
          lastImage=image;lastFrame=frame;previous='';
        }
        if(source.other && source.other!==lastB){
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D,plateB);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source.other);
          lastB=source.other;previous='';
        }
        if(!lastImage)return false;
      }
      if(img.complete && img.naturalWidth && src!==img.currentSrc){
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D,map);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
        src=img.currentSrc;previous='';
      }
      if(cross>0&&!src)return false;
      const ratio=filmRatio;
      // The crop is identical for a sampled droplet and its final video pixel.
      // Fit the same focal height in both the video and its poster, even
      // on nearly square portrait displays or when rotating back.
      const minHeight=road[2]?Math.max(h,w/.75):h;
      const fw=Math.max(w,minHeight*ratio),fh=fw/ratio;
      // Crop extra width symmetrically, never the feet in a wide browser.
      const film=[(w-fw)*.5,(h-fh)*.884,fw,fh];
      // Include the moving lens and spray in the same slow-frame check as
      // the film. The initial lens pose can be slightly below zero.
      // Include the tower zoom and dissolve in the moving-frame budget on
      // touch screens. Dropping the cost probe here forced full resolution
      // at the most expensive point of a reverse swipe.
      const budget=pixelBudget(cross&&!handheld ? -1 : 1+road[3]+progress+road[0]+road[1]);
      const scale=Math.min(devicePixelRatio,1.85,Math.sqrt(budget/(w*h)));
      const width=Math.round(w*scale),height=Math.round(h*scale);
      // During the full-screen film, redraw for a decoded frame or a change in
      // reflection. A 120 Hz display does not need five copies of a 24 Hz frame.
      const onlyFilm=road[3]>=.469&&cross===0;
      const frameId=direct?source.frame:lastFrame;
      const delivered=frameId+(source?.blend||0);
      const frameTime=onlyFilm&&frameId>=0?Math.min(1,delivered/192):progress;
      const key=onlyFilm?[width,height,...film,frameId,!!direct,frameId<0?road[0]:0,road[3]>1.067?road[3]:0,source?.blend,
        frameTime>.58?angle[0]:0,frameTime>.58?angle[1]:0].join('/'):
        [width,height,...circle,...box,...angle,...road,...film,...accent,frameId,!!direct,cross,source?.blend].join('/');
      if(key===previous)return true;
      previous=key;
      if(width!==canvas.width||height!==canvas.height){
        canvas.width=width;canvas.height=height;
        gl.viewport(0,0,width,height);
      }
      gl.useProgram(program);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(params[0],w,h);
      gl.uniform3fv(params[1],circle);
      gl.uniform4fv(params[2],box);
      gl.uniform3fv(params[3],angle);
      // Keep the camera in step with the frame actually delivered by the decoder.
      const stage = onlyFilm && frameId>=0 ? Math.min(1,Math.max(0,(delivered-184)/143)) : road[0];
      gl.uniform4f(params[4],stage,road[1],road[2],road[3]);
      gl.uniform4fv(params[5],film);
      gl.uniform2f(params[6],frameTime,cross);
      gl.uniform1f(params[7],source?.blend||0);
      gl.uniform4fv(params[8],accent);
      const id=direct?source.cell:-1;
      gl.uniform2f(params[10],id%4,Math.floor(id/4));
      const tile=frameId-184;
      const moving=driftReady && source?.blend && tile>=0 && tile<128;
      gl.uniform2f(params[9],moving?tile%16:-1,moving?Math.floor(tile/16):0);
      gl.drawArrays(gl.TRIANGLES,0,3);
      spray(w,h,circle,angle,film,road,scale,source?.blend||0,beat);
      return true;
    }catch(error){
      // Older WebGL implementations may only support a video element.
      if(source?.image?.displayWidth)return false;
      failed=true;console.warn('Using the static lens mask.',error);return false;
    }
  }
  render.rewind=handheld?createRewind():null;
  render.prepare=linkOnly=>{
    if(failed)return;
    try{
      if(linkOnly)compile();
      else if(init(true))portalTexture();
    }catch(error){
      failed=true;console.warn('Using the static lens mask.',error);
    }
  };
  return render;
}
