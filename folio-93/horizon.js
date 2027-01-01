import {finishLens,matchCut} from '../pair-93/atelier.js?v=44.27';
import {glassView} from './sea-glass.js?v=44.27.1';
import {graphite} from './graphite.js?v=44.26';
import {station,camera,captions,ripples} from './reflection.js?v=44.10';
import {seaFrames} from './swell.js?v=44.27';
const $=s=>document.querySelector(s);
const sat=x=>Math.max(0,Math.min(1,x));
const lerp=(a,b,p)=>a+(b-a)*p;
function ease(a,b,t){const d=sat((t-a)/(b-a));return d*d*(3-2*d)}
const wide=1672/941;
const blend=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const entire=[0,0,1,1];
function put(el,property,value){
  if(el.style[property]!==value)el.style[property]=value;
}
function opacity(el,value){put(el,'opacity',String(+sat(value).toFixed(4)))}
function bounds(node,rect){
  const [x,y,w,h]=rect;
  const pct=v=>Math.max(0,100*v).toFixed(4)+'%';
  put(node,'clipPath','inset('+[y,1-x-w,1-y-h,x].map(pct).join(' ')+')');
}
function shift(el,p,dy){
  opacity(el,p);
  put(el,'transform','translate3d(0,calc(-50% + '+dy.toFixed(1)+'px),0)');
}
export function exhibit(queue,handheld=false,lensHeld=()=>false){
  const tracks=['studio','archive','optics'].map(id=>{
    const section=document.getElementById(id);
    return {section,pin:section.querySelector('.pin'),frame:section.querySelector('.aperture')};
  });
  const [studio,archive,optics]=tracks;
  const coast=$('.plain'),ivy=$('.glass'),wind=$('.plain video');
  const junction=$('.match'),finish=finishLens($('.finish'));
  const match=matchCut(junction,coast.querySelector('img'),ivy.querySelector('img'),queue);
  const services=$('#services'),labels=captions(services,queue);
  const contact=$('#contact'),finale=contact.querySelector('.end');
  let contactCenter=0;
  const current=ripples($('.current')),routes=$('.routes');
  let gateBox=null;
  const mission=$('.mission'),bio=$('.credential'),facts=$('.capture'),expert=$('.expert');
  const passage=$('.passage'),poster=$('.passage img'),paper=$('.memory canvas'),portal=$('.portal'),gate=$('.sail');
  const writing=$('#writing'),phrase=$('#writing h2'),glow=$('.paper-light');
  const shadows=glow.querySelectorAll('.shadows');
  const grains=$('.graphite'),dust=graphite(grains,queue);
  let origin=[0,0,1,1],type=[0,0],flowing=false,primed='';
  const stop=$('.lens-stop'),refraction=$('.refraction'),glass=glassView(refraction,gate.querySelector('img'),queue,portal.querySelector('img'),handheld);
  const backup=$('.swell'),sea=seaFrames(backup,queue,handheld,glass.rewind);
  const print=$('.print'),art=$('.relief'),copy=$('.renewal-copy');
  const cloud=$('.folio'),penumbra=$('.penumbra');
  // A small colour plate is enough for this very soft, low frequency light.
  // Repaint only during the crossfade. Never redraw it for the idle grains.
  const matte=penumbra.getContext('2d',{willReadFrequently:true,alpha:true});
  let backing=null,ground=0,plateKey='';
  function exposure(x=0,y=0,begin=0,span=0){
    const key=[w,h,ground,x,y,begin,span].join('/');
    if(plateKey===key)return;
    const width=w>h?384:240,height=w>h?240:384;
    if(!backing||width!==backing.width){
      penumbra.width=width;penumbra.height=height;
      backing=document.createElement('canvas');
      backing.width=width;backing.height=height;
      const ctx=backing.getContext('2d',{willReadFrequently:true});
      ctx.setTransform(width*.69,0,0,height*1.06,width*.31,height*.47);
      const sky=ctx.createRadialGradient(0,0,0,0,0,1);
      sky.addColorStop(0,'#1e252d');sky.addColorStop(.48,'#131920');sky.addColorStop(.95,'#090d12');
      ctx.fillStyle=sky;ctx.fillRect(-2,-2,4,4);
    }
    matte.drawImage(backing,0,0);
    matte.save();matte.scale(width/w,height/h);
    if(ground>0){
      const [left,top,rw,rh]=numberBox;
      matte.save();matte.translate((left+rw*.5)*w,(top+rh*1.15)*h);
      matte.scale(rh*h,.063*rh*h);
      const shade=matte.createRadialGradient(0,0,0,0,0,1);
      shade.addColorStop(0,'#02050aba');shade.addColorStop(1,'#02050a00');
      matte.globalAlpha=ground;matte.fillStyle=shade;matte.fillRect(-1,-1,2,2);
      matte.restore();
    }
    if(span>0){
      const outside=Math.max(.01,begin+span);
      // An oblique caustic, broader along the tilted axis of the sign.
      matte.translate(x,y);matte.rotate(-.65);matte.scale(1.54,.89);
      const dim=matte.createRadialGradient(0,0,0,0,0,outside);
      const f=sat(-begin/span);
      dim.addColorStop(0,'rgba(0,0,0,'+(1-ease(0,1,f))+')');
      for(const k of [0,.125,.25,.375,.5,.625,.75,.875,1]){
        const u=(begin+k*span)/outside;
        if(u>0)dim.addColorStop(Math.min(1,u),'rgba(0,0,0,'+(1-ease(0,1,k))+')');
      }
      matte.globalCompositeOperation='destination-out';
      matte.fillStyle=dim;matte.fillRect(-outside,-outside,outside*2,outside*2);
    }
    matte.restore();plateKey=key;
  }
  let paintCloud=null,opening=null,cloudTime=0,ring=[0,0,0];
  async function prepareCloud(){
    try{
      const {illuminate,aperture}=await import('./folio.js?v=44.26');
      opening=aperture;
      paintCloud=await illuminate(cloud,restore=>{
        if(restore)prepareCloud();
        queue();
      });
      queue();
    }catch(e){console.warn('Static renewal figure',e)}
  }
  let numberBox=entire;
  const all=[...document.querySelectorAll('main>section')];
  const root=document.documentElement;
  let w=0,h=0,phone=false,stage=null,started=false,water=false,cacheKey='',lastPhase=-1;
  const saveData=!!navigator.connection?.saveData;
  // Create just one WebGL drawing surface for the corridor, irrespective of how
  // many times the viewer passes it. Its poster remains behind the live canvas.
  let paperJob,cloudStarted=false;
  async function warm(){
    if(started||saveData||!window.WebGL2RenderingContext)return;
    started=true;
    if(!cloudStarted){cloudStarted=true;prepareCloud()}
    const job=paperJob=new AbortController();
    try{
      const {mount}=await import('./archive.js?v=44.26');
      if(job.signal.aborted)return;
      const scene=await mount(paper,job.signal);
      if(job.signal.aborted)return;
      stage=scene;
      paper.dataset.pages=stage.count;
      queue();
    }catch(e){
      if(!job.signal.aborted)console.warn('Paper still active instead of 3D',e);
      job.abort();
    }
  }
  paper.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    paperJob?.abort();stage?.clear();stage=null;
    passage.classList.remove('ready');queue();
  });
  paper.addEventListener('webglcontextrestored',()=>{
    // Recreate the lost resources on the next visible frame, including
    // restoration while a dialog is open or another chapter is active.
    started=false;queue();
  });
  let settleTimer=0,lastMotionY=-1,lastPoint=-1,swiping=false,moving=false;
  function breeze(on,scroll,point){
    if(!on){
      if(!water)return;
      water=false;clearTimeout(settleTimer);wind.pause();wind.classList.remove('show');return;
    }
    if(water&&scroll===lastMotionY&&point===lastPoint)return;
    water=true;lastMotionY=scroll;lastPoint=point;
    clearTimeout(settleTimer);settleTimer=setTimeout(()=>wind.pause(),2150);
    if(!wind.paused)return;
    if(!wind.src)wind.src='../assets/wind.mp4';
    wind.muted=true;
    wind.play().then(()=>{if(water)wind.classList.add('show')}).catch(()=>{});
  }
  // Start each heavy pass near its own chapter. A link to a later section
  // skips the earlier passes. Each drawing path is still self-initializing.
  function inAdvance(work){
    let queued=false,done=false;
    return (start,stop,y)=>{
      if(done||queued||y<start||y>=stop)return;
      queued=true;
      const run=()=>{
        queued=false;
        if((work===primeCut&&(swiping||lensHeld()))||document.hidden||root.classList.contains('paused')||document.querySelector('dialog[open]')||
           scrollY<start||scrollY>=stop)return;
        done=true;work();
      };
      if(window.requestIdleCallback)window.requestIdleCallback(run,{timeout:145});
      else setTimeout(run,38);
    };
  }
  // A tiny hidden first draw warms the metal-to-acetate shader before the cut.
  const primeCut=()=>match(32,18,entire,entire,.01);
  const firstPhoto=inAdvance(primeCut);
  const reflection=inAdvance(()=>finish(phone,0,0,.8));
  const inkLink=inAdvance(()=>dust.prep(phone,true)),inkMap=inAdvance(()=>dust.prep(phone));
  const lensLink=inAdvance(()=>glass.prepare(true)),lensMap=inAdvance(()=>glass.prepare(false));
  function measure(){
    w=studio.pin.clientWidth;
    h=studio.pin.clientHeight;
    phone=matchMedia('(max-aspect-ratio:1/1)').matches;
    // Preserve room for large text even in a short landscape viewport.
    contact.style.setProperty('--end-height',finale.offsetHeight+'px');
    contactCenter=contact.getBoundingClientRect().height/2;
    labels.measure(w,h,phone);
    cacheKey=w+':'+h+':'+devicePixelRatio;
    for(const entry of tracks){
      const box=entry.section.getBoundingClientRect();
      entry.top=box.top+scrollY;
      entry.height=entry.pin.clientHeight;
      entry.len=Math.max(1,box.height-entry.height);
    }
    // The final 102svh of the photo plus the viewport before #writing.
    studio.extra=(studio.len+h)*102/410;
    studio.run=studio.len-studio.extra;
    const box=phrase.getBoundingClientRect();
    type=[box.width,box.height];
    // Both the particle grid and the aperture use the same responsive box.
    const r=art.getBoundingClientRect(),frame=print.getBoundingClientRect();
    numberBox=[(r.left-frame.left)/w,(r.top-frame.top)/h,r.width/w,r.height/h];
    for(const el of [coast,ivy,passage,portal,gate]){
      const aspect=el===passage?w/h:phone&&el===ivy?941/1672:el===portal?1:el===gate?16/9:wide;
      el.sw=Math.max(w,h*aspect);el.sh=el.sw/aspect;
      el.style.width=el.sw+'px';el.style.height=el.sh+'px';el.style.transformOrigin='0 0';
    }
    lastPhase=-1;
  }
  // Position by the point in the source that should occupy the frame's centre.
  function pose(el,r,fx=.5,fy=.5,zoom=1,offsetY=0){
    const [x,y,rw,rh]=r;
    const sc=Math.max(w*rw/el.sw,h*rh/el.sh)*zoom;
    const dx=Math.min(x*w,Math.max(w*(x+rw)-el.sw*sc,w*(x+rw/2)-el.sw*sc*fx));
    const dy=Math.min(y*h,Math.max(h*(y+rh)-el.sh*sc,h*(y+rh/2)-el.sh*sc*fy+offsetY));
    put(el,'transform','translate3d('+dx.toFixed(3)+'px,'+dy.toFixed(3)+'px,0) scale('+sc.toFixed(6)+')');
    return {left:dx,top:dy,scale:sc};
  }
  function edgeLight(section,value){
    const pct=(50+value*34).toFixed(2)+'%';
    if(section.shine!==pct){
      section.frame.style.setProperty('--glint',pct);section.shine=pct;
    }
  }
  function land(t,light,vertical,quick){
    const open=ease(phone?.122:.152,.302,t),draw=ease(.662,.86,t);
    // Narrow landscape windows need both hinges inside the photographic crop
    // before the grains take over. Preserve the V26 crop on wider screens.
    const height=Math.min(.654,.465*w/h);
    const rect=blend(blend([.0925,.443,.815,.471],entire,open),
      phone?[.068,.379,.864,.542]:[.463,(1-height)*.5,.496,height],draw);
    bounds(studio.frame,rect);
    // Keep the first route usable through a single phone swipe.
    shift(mission,1-ease(phone?.165:.157,phone?.208:.218,t),-(phone?83:46)*open);
    const pastRoute=t>(phone?.192:.201);
    if(pastRoute&&routes.contains(document.activeElement))document.activeElement.blur();
    if(routes.inert!==pastRoute)routes.inert=pastRoute;
    shift(bio,ease(.757,.878,t),17*(1-draw));
    const near=ease(.306,.476,t),away=1-ease(.507,.663,t);
    const cut=ease(.397,.584,t);
    const wash=1-Math.min(1,open/.8);
    put(coast,'filter','sepia('+(.112*wash).toFixed(3)+') saturate('+(.89-.19*wash).toFixed(3)+')');
    const air=pose(coast,rect,lerp(phone?.68:.514,.806,near),lerp(.547,.375,near),
      lerp(1+.028*open,phone?1.66:2.64,near));
    const face=pose(ivy,rect,lerp(.5,phone?.3632:.3776,away),lerp(phone?.491:.4811,phone?.455:.3722,away),
      lerp(1.+(phone?0:.025)*(1.-draw),phone?2.289:2.422,away));
    origin=[face.left,face.top,ivy.sw*face.scale,ivy.sh*face.scale];
    const norm=(el,p)=>[p.left/w,p.top/h,el.sw*p.scale/w,el.sh*p.scale/h];
    const showing=t>.265&&cut<1&&match(w,h,norm(coast,air),norm(ivy,face),cut);
    put(junction,'visibility',showing?'visible':'hidden');
    opacity(ivy,showing?0:cut);
    if(cut>.7){
      finish(phone,light,vertical,away-.22*draw);
      const ink=ivy.querySelector('.finish image');
      if(ink?.getAttribute('href')==='atelier.webp')ink.setAttribute('href','../pair-93/atelier.webp');
    }
    edgeLight(studio,light+.20*Math.sin(t*5.)+.52*near);
    return open>.998&&draw<.002;
  }
  function lettering(p){
    flowing=true;
    const running=p<.998&&dust.draw(p,w,h,phone,origin,type,tilt,moving);
    const show=running?.012+.988*ease(.006,.154,p):0;
    if(!running)dust.hide();
    const out=running?ease(.014,.15,p):ease(.116,.406,p);
    opacity(studio.frame,.994*(1-out));
    shift(bio,1-ease(.006,.136,p),-h*.024*ease(0,.17,p));
    const visible=running?ease(.391,.477,p):ease(.373,.635,p);
    opacity(phrase,visible);
    // Only the type is pinned. The paper and the archive stay off the compositor.
    put(writing,'transform','none');
    writing.classList.add('setting-type');
    put(phrase,'transform','translate3d(-50%,-50%,0)');
    opacity(glow,0);
    const edge=(p-.438)*238;
    const boundary=running?Math.max(0,Math.min(100,104-edge)):0;
    put(phrase,'clipPath','inset(-5% '+boundary.toFixed(2)+'% -5% 0)');
    opacity(grains,show*(1-ease(.894,.997,p)));
  }
  function endLettering(){
    if(!flowing)return;
    flowing=false;dust.hide();opacity(studio.frame,1);
    writing.classList.remove('setting-type');
    put(phrase,'clipPath','none');put(phrase,'transform','none');
    put(writing,'transform','none');opacity(phrase,1);
  }
  function threshold(scroll,covered=false){
    // Both panels meet in the same viewport. The archive's real anchor is
    // still the fully open passage, including on hash navigation and reloads.
    const ahead=archive.top-scroll;
    const t=sat(1-ahead/h);
    const sun=ease(.055,.72,t),enter=ease(.368,.815,t);
    if(!handheld&&scroll<=archive.top+archive.len)put(archive.pin,'transform',ahead>0&&ahead<h?'translate3d(0,'+(-Math.min(h,ahead)).toFixed(2)+'px,0)':'none');
    if(!handheld)put(writing,'transform',t>0?'translate3d(0,'+(h*t).toFixed(2)+'px,0)':'none');
    opacity(phrase,1-ease(.156,.483,t));
    put(phrase,'transform','translate3d(0,'+(-18*sun).toFixed(2)+'px,0)');
    opacity(glow,sun*(1-ease(.58,.96,t)));
    put(glow,'transform','translate3d(0,'+((1-sun)*6).toFixed(2)+'%,0)');
    for(let i=0;i<2;i++){
      const r=i?1:-1;
      put(shadows[i],'transform','translate3d('+(r*(.58-t)*21).toFixed(2)+'%,'+(-15*t).toFixed(2)+'%,0) rotate('+(r*(3-9*t)).toFixed(2)+'deg)');
    }
    opacity(archive.frame,covered?0:enter);
    // The side banks take focus just ahead of the clear strip of sky.
    put(archive.frame,'maskImage',enter>0&&t<.91?
      'linear-gradient(90deg,#000,rgba(0,0,0,'+ease(.469,.863,t).toFixed(3)+') 39% 61%,#000)':'none');
    return ease(.776,.967,t);
  }
  // The last hanging sheets give way to the light behind the particle field.
  function records(t,now,scroll,exit,point){
    const cloudStart=.223;
    const g=cloudTime=sat((t-cloudStart)/.493);
    // The last silver flecks hang in the paper banks during the pullback.
    const stop=g>=.367;
    const reveal=threshold(scroll,stop);
    // Follow the scroll through the fade-in, before the pinned track starts.
    // Rejoin the original camera as the paper turns into particles.
    const offset=scroll-archive.top;
    const lead=.074*ease(-.112,.18,offset/archive.len)*(1-ease(.116,cloudStart,t));
    const k=.409*ease(.116,.365,t)+lead;
    const after=offset-archive.len;
    if(!handheld&&after>0)put(archive.pin,'transform','translate3d(0,'+Math.min(h,after).toFixed(2)+'px,0)');
    const origin=pose(passage,entire);
    const readable=reveal*(1-ease(.111,.205,t));
    opacity(facts,readable);
    put(facts,'transform',readable>0?'translate3d(0,'+(-.12*offset).toFixed(2)+'px,0)':'none');
    put(poster,'transform',!stage&&k>0?'scale('+(1+.48*k).toFixed(5)+')':'none');
    if(stage&&!stop){
      try{
        const busy=stage.paint({k,now,key:cacheKey,point,moving,...origin});
        passage.classList.add('ready');
        if(busy)queue();
      }catch(e){
        console.warn('Paper poster fallback',e);
        paperJob?.abort();stage.clear();stage=null;passage.classList.remove('ready');
      }
    }else stage?.clear();
    const dark=ease(.0,.366,g);
    opacity(print,ease(.0,.13,g)*(1-ease(.627,.885,exit)));
    opacity(penumbra,dark);
    ground=+(ease(.6,.986,g)*(1-ease(.042,.364,exit))).toFixed(3);
    if(g>0&&exit<=.26)exposure();
    opacity(art,ease(.59,.92,g)*(1-ease(.096,.507,exit)));
    const title=ease(.581,.706,t);
    shift(copy,title*(1-ease(.028,.271,exit)),(1-title)*14-13*ease(.024,.365,exit));
    return scroll>=archive.top-.5&&exit<=.304;
  }
  // The bottom counter of the percent sign becomes the next live lens. Move
  // the real optical plate around its optical centre before opening its frame.
  function opticalFrame(){
    // Keep the whole photographed rim in view on portrait tablets and
    // on narrow desktop windows, including during the circular opening.
    const rw=Math.min(.85,.558*h/w),rh=Math.min(.766,.494*w/h);
    return phone?[(1-rw)*.5,.485,rw,.444]:[.537,(1-rh)*.5,.385,rh];
  }
  // Reveal the ivory relief from the real lens, rather than washing the
  // entire black stage to grey. Sample that same exposure for the fixed UI.
  const icons=[$('.home'),$('#menu'),$('.main-links'),$('#motion'),$('.journey')];
  let graded=false;
  function ungrade(){
    if(!graded)return;
    graded=false;for(const node of icons)node.classList.remove('lit-by-lens');
  }
  function dawn(exit,x,y){
    if(exit<=.26||exit>=.89){ungrade();return}
    const reach=Math.hypot(Math.max(x,w-x),Math.max(y,h-y));
    const width=Math.max(w,h)*.665;
    const begin=lerp(-width,reach,ease(.26,.883,exit));
    exposure(x,y,begin,width);
    const sites=[[.046,.055],[.953,.055],[phone||w<=760?.46:.77,.055],[.95,.95],[.5,.958]];
    for(let i=0;i<icons.length;i++){
      const [u,v]=sites[i];
      const dim=sat((Math.hypot(((x-w*u)*.796-(y-h*v)*.605)/1.54,((y-h*v)*.796+(x-w*u)*.605)/.89)-begin)/width)*(1-ease(.627,.885,exit));
      icons[i].classList.toggle('lit-by-lens',dim<.564);
    }
    graded=true;
  }
  function handoff(exit,cx,cy,radius,ray,progress){
    const el=optics.frame;
    if(exit>=1&&(ray||progress>=.133)){
      ungrade();put(el,'transform','none');put(stop,'clipPath','none');put(stop,'maskImage','none');
      return;
    }
    const [x,y,rw,rh]=numberBox;
    const u=(x+rw*(opening?.x??1.945/2.082))*w,v=(y+rh*(opening?.y??.832))*h;
    const startRadius=rw*w*(opening?.r??.104/2.082);
    const carry=ease(.079,.783,exit);
    const scale=lerp(startRadius/radius,1,carry);
    const dx=lerp(u,cx,carry)-cx*scale,dy=lerp(v,cy,carry)-cy*scale;
    put(el,'transform','translate3d('+dx.toFixed(2)+'px,'+dy.toFixed(2)+'px,0) scale('+scale.toFixed(6)+')');
    opacity(el,ease(.033,.239,exit));
    // The shader owns all alpha, including the shadow. Use the same opening
    // on the still image while the WebGL context is unavailable.
    const cut=radius*scale*1.019;
    const ax=dx+cx*scale,ay=dy+cy*scale;
    ring=[ax,ay,cut];
    dawn(exit,ax,ay);
    if(ray){
      put(stop,'maskImage','none');put(stop,'clipPath','none');
    }else if(progress<=0){
      put(stop,'maskImage','none');
      put(stop,'clipPath','circle('+cut.toFixed(2)+'px at '+ax.toFixed(2)+'px '+ay.toFixed(2)+'px)');
    }else{
      // Let the feather cross the last corner before releasing the CSS mask.
      const reach=Math.hypot(Math.max(ax,w-ax),Math.max(ay,h-ay));
      const inner=lerp(cut,reach,ease(.048,.133,progress));
      const outer=inner+1+reach*ease(0,.116,progress);
      put(stop,'clipPath','none');
      put(stop,'maskImage','radial-gradient(circle at '+ax.toFixed(2)+'px '+ay.toFixed(2)+'px,#000 '+inner.toFixed(2)+'px,transparent '+outer.toFixed(2)+'px)');
    }
  }
  function lens({t:progress,frame,pass,cross,phase},light,vertical,exit,leave,lights){
    // Keep the original length for the optician's page, then give the film
    // its own travel. All transitions derive from scroll, including in reverse.
    const into=ease(.041,.133,progress),push=ease(.155,.324,progress);
    const start=opticalFrame();
    const read=ease(.65,.93,exit);
    shift(expert,.996*read*(1-ease(.039,.074,progress)),(1-read)*23-30*into);
    // Use the starting layout only to place the lens. The water can travel
    // all the way to the viewport edge from the first visible droplet.
    const centre=ease(.038,.138,progress);
    const ox=(start[0]+start[2]*.5)*w,oy=(start[1]+start[3]*(phone?.5:.464))*h;
    const first=phone?.345*start[2]*w:.335*start[3]*h;
    const active=centre*(1-ease(.171,.274,progress));
    const cx=lerp(ox,w*.5,centre)+active*light*w*.013;
    const cy=lerp(oy,h*(phone?.501:.482),centre)+active*vertical*h*.011;
    const still=lerp(first,Math.min(w,h)*(phone?.385:.342),centre);
    const radius=lerp(still*(1+.06*ease(.10,.19,progress)),Math.hypot(w,h)*.581,Math.pow(push,1.48));
    const strength=1-ease(.222,.321,progress);
    gateBox=camera(w,h,phone);
    if(handheld&&cross===1&&leave<.25)sea.prepareReturn();
    const source=cross<1?sea.sample(frame,swiping):null;
    // The tower camera stops at the shader's final smoothstep. Captions
    // and reflected water continue independently without another full draw.
    const travel=Math.min(1.174,progress-.088*(1-exit)+Math.max(0,phase-.7));
    const ray=leave<.76&&glass(w,h,[cx,cy,radius],gateBox,
      [light,vertical,strength],[pass,leave,phone?1:0,travel],source,[Math.min(1,frame/192),cross],[lights[0],lights[1],exit,0],moving);
    if(source)sea.seek(ray || !source.image?.displayWidth,source.hold);
    current.draw({phase,pass},gateBox,w,h,phone,leave);
    const noGlass=!ray&&source&&exit>0;
    optics.frame.classList.toggle('still-optics',!!noGlass);
    if(noGlass){
      // Keep the entire spectacle rim visible in the CSS fallback as well.
      if(progress<.32){
        const r=radius*1.019;
        pose(portal,[(cx-r)/w,(cy-r)/h,2*r/w,2*r/h]);
      }
      const mask=strength?'circle('+radius+'px at '+cx+'px '+cy+'px)':'none';
      put(backup,'clipPath',mask);
      const url=source.image?.currentSrc;
      if(url && source.image!==backup && backup.poster!==url)backup.poster=url;
    }
    put(backup,'visibility',noGlass?'visible':'hidden');
    const mirror=ease(.202,.32,progress);
    if(noGlass)opacity(backup,(1-cross)*mirror);
    if(!ray){
      const [left,top,sw]=gateBox;
      const sc=sw/gate.sw;
      put(gate,'transform','translate3d('+left+'px,'+top+'px,0) scale('+sc+')');
      put(gate,'clipPath',strength?'circle('+(radius/sc)+'px at '+((cx-left)/sc)+'px '+((cy-top)/sc)+'px)':'none');
    }
    opacity(refraction,ray?1:0);opacity(gate,ray?0:(source?mirror*ease(0,.5,cross):1));
    put(portal,'visibility',ray||progress>=.32?'hidden':'visible');
    handoff(exit,cx,cy,radius,ray,progress);
    if(exit>=1)opacity(optics.frame,1-ease(ray?.52:.075,ray?.76:.618,leave));
    return into>.998&&leave<.02;
  }
  let tilt=0,lift=0,then=0;
  function draw(state,now){
    const {scroll,point,active}=state;
    const reduced=!active||!h;
    const blocked=document.hidden||!!document.querySelector('dialog[open]');
    // Header and footer cross the edge of the full-height print at different times.
    const offset=scroll-archive.top;
    const viewport=handheld?h:state.h;
    const inset=Math.min(54,viewport*.065);
    const exit=sat(1-(optics.top-scroll)/(h*1.52));
    if(reduced||exit<=.26||exit>=.89)ungrade();
    const onPaper=y=>reduced?y>=0&&y<=archive.height:
      offset>=-h*.316&&y<=archive.height+archive.len+h&&exit<.89;
    root.classList.toggle('on-vellum',!reduced&&exit>=.89&&scroll<optics.top);
    root.classList.toggle('paper-head',onPaper(offset+inset));
    root.classList.toggle('paper-foot',onPaper(offset+viewport-inset));
    function phase(s){return sat((scroll-s.top)/(s===studio?Math.max(1,studio.run):s.len))}
    function visible(s){return scroll+h>s.top-2&&scroll<s.top+s.len+h+2}
    const atCoast=visible(studio),atDesk=visible(archive),atLens=visible(optics)||(scroll>optics.top-h*1.545&&scroll<optics.top);
    optics.section.classList.toggle('in-frame',atLens&&!reduced);
    if(handheld){
      archive.section.classList.toggle('in-frame',atDesk&&!reduced);
      writing.classList.toggle('at-desk',!reduced&&atDesk&&offset>=-h&&offset<0);
    }
    swiping=state.swiping;
    moving=state.moving||swiping;
    // The still and video share the first crop. Avoid starting a decoder
    // while the user is flinging through the first screen.
    breeze(!reduced&&atCoast&&!blocked&&!saveData&&phase(studio)<.341&&
      (handheld?water||!swiping:!state.quick)&&scroll>studio.top-h*.48,scroll,point?.t);
    const track=phase(optics),shot=station(track,phone),lensPhase=shot.t;
    const waterline=reduced
      ? scroll>optics.top+optics.height-18&&scroll<optics.top+optics.height+optics.len-32
      : atLens&&lensPhase>.212&&shot.pass<(phone?.805:.697);
    root.classList.toggle('in-optics',!reduced&&atLens&&scroll<optics.top+optics.len+.32*h);
    root.classList.toggle('under-sea',waterline);
    root.classList.toggle('on-surf',!reduced&&atLens&&lensPhase>(phone?.074:.083)&&shot.pass<.703);
    if(!reduced&&!blocked&&scroll>archive.top+archive.len*.41&&scroll<optics.top+optics.len*1.04){
      sea.warm(w/h);
    }else sea.hide(reduced);
    if(reduced)root.classList.remove('over-gate');
    if(reduced||blocked){
      paintCloud?.sleep();current.stop(blocked&&!reduced);
      stage?.clear();root.classList.remove('cinema');lastPhase=-1;
      if(reduced){
        put(facts,'transform','none');put(poster,'transform','none');
        endLettering();dust.hide();root.classList.remove('taking-ink');
        labels.reset();routes.inert=false;opacity(finale,1);put(finale,'transform','none');
      }
      return false;
    }
    // A short optically damped follow-through, including on touch. No idle loop.
    const dx=point?point.x*2-1:0,dy=point?point.y*2-1:0;
    if(atCoast||atLens){
      const f=1-Math.exp(-Math.min(48,now-then)/84);
      tilt+=f*(dx-tilt);lift+=f*(dy-lift);then=now;
      if(Math.abs(dx-tilt)+Math.abs(dy-lift)>.004)queue();
      else{tilt=dx;lift=dy}
    }
    const light=tilt;
    // Even the tiny warmup uploads both full photos. A finger can already
    // be dragging the lens before the first native scroll event.
    const idleForPhoto=!swiping&&!lensHeld();
    if(handheld&&idleForPhoto&&state.intro>.45&&state.intro<1){
      firstPhoto(0,studio.top+studio.run*.26,scroll);
    }
    if(atCoast){
      if(idleForPhoto)firstPhoto(studio.top-.24*h,studio.top+studio.run*.26,scroll);
      reflection(studio.top+studio.run*.117,studio.top+studio.run*.359,scroll);
      inkLink(studio.top+.567*studio.run,studio.top+.845*studio.run,scroll);
      inkMap(studio.top+.733*studio.run,studio.top+.855*studio.run,scroll);
    }
    if(atDesk){
      // Give the two wave programs the full paper corridor to link. This
      // does not fetch any movie or allocate full-size textures yet.
      lensLink(archive.top-.43*h,optics.top-1.56*h,scroll);
      lensMap(archive.top+archive.len*.608,optics.top-1.55*h,scroll);
    }
    if(!started&&scroll>archive.top-1.22*h&&scroll<archive.top+archive.len+h)warm();
    let covered=false;
    const stroke=(scroll-studio.top-studio.run)/(studio.extra+h);
    if(atCoast)covered=land(phase(studio),light,lift,state.quick);
    // Pay the driver's first draw cost once, while the still is on view.
    const poised=atCoast&&stroke<=0&&phase(studio)>.858;
    root.classList.toggle('taking-ink',poised||stroke>0&&stroke<1);
    if(stroke<=0||stroke>=1)endLettering();
    if(poised){
      opacity(grains,.012);opacity(studio.frame,.994);
      if(primed!==cacheKey||grains.hidden){
        primed=cacheKey;dust.draw(0,w,h,phone,origin,type,0,moving);
      }
    }else if(stroke<0||stroke>=1){dust.hide();opacity(studio.frame,1)}
    if(atDesk)covered=records(phase(archive),now,scroll,exit,point)||covered;
    else {
      stage?.clear();
      if((stroke<=0||stroke>=1)&&scroll<=archive.top-h&&writing.style.transform!=='none')threshold(scroll);
    }
    if(stroke>0&&stroke<1)lettering(stroke);
    const leave=labels.draw(state,shot.phase);
    const lights=labels.light(state,now);
    const reveal=ease(.427,.696,leave);
    if(reveal>0){
      // Keep the original 32.9% travel using the same sampled scroll as
      // the dissolve. A document-relative layer would move twice on touch.
      const gap=state.metrics.end-scroll;
      const y=contactCenter+(gap>0?gap*.329:gap);
      put(finale,'transform','translate3d(0,calc('+y.toFixed(2)+'px - 50%),0)');
    }
    opacity(finale,reveal);
    if(atLens)covered=lens(shot,light,lift,exit,leave,lights)||covered;
    else current.stop();
    if(atDesk&&cloudTime>0&&exit<.65){
      const live=paintCloud?.paint(w,h,cloudTime,exit,numberBox,point,now,ring,stage?.anchors,swiping,moving);
      print.classList.toggle('has-cloud',!!live);
      opacity(cloud,live?1:0);
    }else{
      paintCloud?.sleep();
      opacity(cloud,0);
    }
    root.classList.toggle('over-gate',atLens&&shot.pass>=(phone?.805:.697)&&scroll<=optics.top+optics.len+h*.32);
    if(covered!==lastPhase){root.classList.toggle('cinema',covered);lastPhase=covered}
    return covered&&(handheld||Math.abs(h-viewport)<3);
  }
  function place(){
    if(!w||!scrollY)return null;
    // The pinned offers have zero layout height. Use their visible action
    // before switching layouts, while its transform is still available.
    const action=services.querySelector('[data-work]');
    const rect=action.getBoundingClientRect();
    if(!action.closest('[inert]')&&rect.bottom>0&&rect.top<innerHeight&&
       getComputedStyle(action).visibility==='visible')return [services,0];
    const y=scrollY+innerHeight/2;
    const item=all.find(s=>s.offsetTop+s.offsetHeight>y);
    if(item)return [item,sat((y-item.offsetTop)/item.offsetHeight)];
  }
  function restore(place){
    if(!place)return;
    const [item,f]=place;
    if(item===services){
      services.scrollIntoView({block:'start',behavior:'instant'});
      return;
    }
    if(item===archive.section&&f>=.505){
      // The reduced page has two panels. Centre the whole statistic instead
      // of leaving a strip of the paper corridor above the static lettering.
      const y=root.classList.contains('paused')?item.offsetHeight-innerHeight:item.offsetHeight*.642;
      scrollTo({top:item.offsetTop+y,behavior:'instant'});
      return;
    }
    scrollTo({top:item.offsetTop+item.offsetHeight*f-innerHeight/2,behavior:'instant'});
  }
  return {measure,place,restore,draw,hide(){paintCloud?.sleep();current.stop();breeze(false);sea.hide();stage?.clear()}};
}
