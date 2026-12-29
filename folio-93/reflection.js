const sat=x=>Math.max(0,Math.min(1,x));
function ease(a,b,x){const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t;
const put=(node,k,v)=>{if(node.style[k]!==v)node.style[k]=v};

// Keep the original travel up to the final frame of the sea (.845).
// Finish the captions within the seven screens before the contact dissolve.
function pace(track,mobile){
  const knee=(d,r)=>d<=-r?0:d>=r?d:(d+r)*(d+r)/(4*r);
  const k=mobile?.88:.866, b=.911/(k-.08);
  const span=7/(mobile?7.9:8.25);
  const pullback=x=>.30*x+(b-.30)*knee(x-.08,.029);
  const phase=pullback(track*span),end=pullback(span);
  return sat(phase+(1-end)*ease(.845,end,phase));
}
// Distance per source frame. The crest and the widening sky move much
// faster than the nearly vertical seam. Give them more of the same scroll
// travel. The four long steps each cover almost two exposures in both cuts.
const splitTimes=[0];
const weights=[[146,.97],[156,.9],[180,.78],[194,1.02],[206,1.36],[210,1.36],
  [222,.93],[242,.74],[252,.74],[260,.82],[268,.98],[280,1.30],[290,1.32],[298,1.26],[312,1.26]];
for(let i=1;i<weights.length;i++){
  const [a,lo]=weights[i-1], [b,hi]=weights[i];
  for(let n=a+1;n<=b;n++){
    const step=mix(lo,hi,(n-.5-a)/(b-a));
    const span=[208,232,279,303].includes(n)?1.88:1;
    splitTimes.push(splitTimes[splitTimes.length-1]+span*step);
  }
}
function splitFrame(raw,phase,base){
  if(raw<=146||raw>=312)return raw;
  // Join the existing zoom on both sides, including its endpoint velocity.
  const start=.684*base,end=mix(.816*base,.845,.792);
  let lo=0,hi=splitTimes.length-1;
  const x=sat((phase-start)/(end-start))*splitTimes[hi];
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(splitTimes[mid]<=x)lo=mid;else hi=mid;
  }
  const pose=146+lo+(x-splitTimes[lo])/(splitTimes[hi]-splitTimes[lo]);
  return mix(raw,pose,ease(146,158,raw)*(1-ease(306,312,raw)));
}
export function station(track,mobile){
  const phase=pace(track,mobile);
  const base=mobile?5.1/7.9:5.4/8.25;
  const t=sat(phase/base);
  const u=sat((t-.214)/.602);
  const v=sat((phase-.816*base)/(.845-.816*base));
  const raw=192*u*(.88+.12*u)+135*(v+.63*ease(.42,.98,v)*(1-v));
  const frame=splitFrame(raw,phase,base);
  return {t,frame,phase,pass:sat((frame-184)/143),cross:ease(.832,.845,phase)};
}
export function camera(w,h,mobile){
  const sh=h*(mobile?Math.min(.665,.566+.099*ease(550,755,h),Math.max(.52,w/h*1.23)):1);
  const sw=sh*16/9;
  return [(w-sw)/2,mobile?h*.875-sh*.826:0,sw,sh];
}

// Artwork remains part of the paused camera. Only the two water reflections
// are played by the compositor in a shared, masked, silent 464px video.
export function ripples(video){
  let requested=false,settle=0,resting=false,phaseAtRest=-1;
  function settleLight(phase){
    if(phase===phaseAtRest)return;
    phaseAtRest=phase;resting=false;
    clearTimeout(settle);
    settle=setTimeout(()=>{video.pause();resting=true;requested=false},3600);
  }
  const economical=navigator.connection?.saveData;
  const supported=CSS.supports('mask-image','url("silver.svg")')||CSS.supports('-webkit-mask-image','url("silver.svg")');
  function stop(hold=false){
    clearTimeout(settle);resting=false;phaseAtRest=-1;
    if(requested)video.pause();
    requested=false;
    if(!hold)put(video,'opacity','0');
  }
  function draw(shot,box,w,h,phone,leave){
    const {phase,pass}=shot;
    // Load the reflection before the sky opens, without starting playback.
    if(!supported||economical||phase<.39||leave>.44){stop();return}
    if(!video.hasAttribute('src')){
      video.muted=true;video.src=new URL('silver.mp4',import.meta.url);
      video.preload='auto';video.load();
    }
    if(phase<.757){stop();return}
    settleLight(phase);
    if(!requested&&!resting){
      requested=true;
      video.play().catch(()=>{requested=false});
    }
    const [,top,,sh]=box;
    const zoom=ease(.767,.874,phase)*ease(.853,.896,pass);
    const initial=phone?Math.max(h,w/.75):Math.max(h,w*9/16);
    const height=1/mix(1/initial,1/sh,zoom);
    const y=height*mix(.884*(h-initial)/initial,top/sh,zoom);
    // In the final 22 camera frames both sails shrink around their base.
    const magnification=1+.146*Math.pow(sat((1-pass)*143/22),1.4);
    const size=height*464/900*magnification;
    const x=(w-size)/2;
    const offset=y+height*(.827+(.213333-.827)*magnification);
    put(video,'transform','translate3d('+x.toFixed(2)+'px,'+offset.toFixed(2)+'px,0) scale('+(size/464).toFixed(6)+')');
    const level=.69*ease(.764,.857,phase)*(1-ease(.061,.347,leave));
    put(video,'opacity',level.toFixed(4));
  }
  return {draw,stop};
}

// Both audiences enter together, with a single action for all services.
export function captions(section,queue){
  const stage=section.querySelector('.ad-pair'),threads=stage.querySelector('.threads');
  const blocks=Array.from(stage.querySelectorAll('.offer'));
  const action=stage.querySelector('[data-work]');
  const nodes=[...blocks.flatMap(b=>Array.from(b.children)),action];
  const leaders=Array.from(threads.children);
  let bounds=[],dims,prior='',ready=false,time=0,expire=0,lastTouch=-1;
  const power=[0,0];
  for(const e of ['focus','blur'])action.addEventListener(e,queue);
  function reset(){
    prior='';ready=false;clearTimeout(expire);
    stage.inert=false;action.inert=false;
    for(const el of [stage,...nodes,...leaders])el.removeAttribute('style');
    for(const line of leaders)line.classList.remove('lit');
    power.fill(0);
  }
  function measure(w,h,phone){
    prior='';dims={w,h,phone};
    if(document.documentElement.classList.contains('paused'))return;
    stage.style.height=h+'px';
    const [l,t,sw,sh]=camera(w,h,phone);
    const both=sw>w*1.29;
    const offset=phone?.5:both?.155:.195;
    const centre=h*(phone?.238:.363);
    stage.style.setProperty('--x',offset*w+'px');
    stage.style.setProperty('--y',centre+'px');
    threads.setAttribute('viewBox','0 0 '+w+' '+h);
    bounds=blocks.map((block,i)=>{
      const cx=i?w*(1-offset):w*offset;
      const y=phone?stage.offsetTop+block.offsetTop:centre-block.offsetHeight/2;
      const end=[l+sw*(i?.555:.458),t+sh*(i?.344:.374)];
      const half=block.offsetWidth/2;
      const start=[cx+(i?-1:1)*(half+Math.min(w*.014,24)),centre];
      const mid=[end[0]+(i?1:-1)*w*.044,centre];
      const leader=leaders[i];
      leader.firstElementChild.setAttribute('d','M'+end+' L'+mid+' L'+start);
      leader.lastElementChild.setAttribute('cx',end[0]);leader.lastElementChild.setAttribute('cy',end[1]);
      return [cx-half,cx+half,y,y+block.offsetHeight];
    });
  }
  function light(state,now){
    const {w,h,phone}=dims,p=state.point;
    let at=-1;
    if(ready){
      if(p&&(!p.touch||now-p.t<810)){
        const x=w*p.x,y=h*p.y;
        if(phone){
          if(y>h*.08&&y<h*.335&&Math.abs(p.x-.5)<.41)at=2;
        }else if(bounds.some(([a,b,c,d])=>x>=a&&x<=b&&y>=c&&y<=d))at=2;
        if(at<0){
          const [l,t,sw,sh]=camera(w,h,phone),u=(x-l)/sw-.5,v=(y-t)/sh;
          if(v>.185&&v<.815&&Math.abs(Math.abs(u)-((v-.22)*.23+.026))<.055)at=u<0?0:1;
        }
        if(p.touch&&p.t!==lastTouch){
          lastTouch=p.t;clearTimeout(expire);expire=setTimeout(queue,840);
        }
      }
      if(action.matches(':focus-visible'))at=2;
    }
    if(at===-1&&!power[0]&&!power[1])return power;
    const step=1-Math.exp(-Math.max(1,Math.min(44,now-time))/126);time=now;
    for(let i=0;i<2;i++){
      const goal=at===2?.76:Number(at===i);
      leaders[i].classList.toggle('lit',goal>0);
      power[i]+=step*(goal-power[i]);
      if(!ready||Math.abs(power[i]-goal)<.004)power[i]=goal;
      else queue();
    }
    return power;
  }
  function draw(state,phase){
    const {h,phone}=dims;
    const gap=state.metrics.services-state.scroll;
    const leave=sat(1-gap/h),visible=phase>.792&&leave<.359;
    ready=visible&&phase>.834&&leave<.18;
    const key=visible?phase+'/'+gap:'out';
    if(key===prior)return leave;
    prior=key;stage.inert=!visible;
    stage.querySelector('.axis').style.opacity=String(ease(.829,.929,phase)*(1-ease(.03,.27,leave)));
    put(stage,'visibility',visible?'visible':'hidden');
    if(!visible)return leave;
    if(!document.documentElement.classList.contains('touch-film'))put(stage,'transform','translate3d(0,'+(-gap).toFixed(2)+'px,0)');
    const lead=phase-(phone?.021:0);
    if(!phone)leaders.forEach((line,i)=>{
      put(line,'opacity',String(ease(.796,.863,lead-i*.01)*(1-ease(.018,.19,leave))));
      put(line.firstElementChild,'strokeDashoffset',String(1-ease(.802,.878,lead-i*.01)));
    });
    const settle=Math.min(12,h*.016)*(1-ease(.865,1,phase));
    nodes.forEach(node=>{
      const k=node===action?1:node.tagName==='H3'?0:.5;
      const on=ease(.812+k*.044,.858+k*.048,lead);
      const off=ease(.016+.034*k,.226+.07*k,leave);
      const alpha=on*(1-off);
      put(node,'opacity',alpha.toFixed(4));
      if(node===action)action.inert=alpha<.62;
      put(node,'transform','translateY('+((1-on)*13+settle-off*h*.053).toFixed(2)+'px)');
    });
    return leave;
  }
  return {measure,draw,reset,light};
}
