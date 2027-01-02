'use strict';
// Measurements are in the 911 x 1726 miniature, not the viewport.
function createTown({photos,stops,go,reduce,stopTravel,jump,ring,lifetime}){
 const $=id=>document.getElementById(id), many=sel=>[...document.querySelectorAll(sel)];
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
 const ramp=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
 const mix=(a,b,t)=>a+(b-a)*t;
 const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 const px=v=>v.toFixed(2)+'px';
 const move=(el,x,y,k=1,d=0)=>el.style.transform='translate3d('+px(x)+','+px(y)+',0) scale('+k+') rotate('+d+'deg)';
 function fade(el,v,control=false){
    el.style.opacity=v;
    el.style.visibility=v>.0001?'visible':'hidden';
    if(control)el.inert=v<.6;
 }
 const town=$('nocturne'),previous=$('prior'),building=$('theatre'),rail=$('elevator'),sky=$('hills'),bill=$('lightbox'),cover=$('placard');
 const optics=makeOptics({photos,ring,mix,ramp,show:(el,v)=>fade(el,v,el.id==='ending')});
 // Keep the miniature print behind the existing storefront light and shadow.
 $('captionNight').before(bill);
 const hands=many('#elevator button');
 for(const key of ['aerials','leaves']){
    const fragment=$('tenement').cloneNode();
    fragment.removeAttribute('id');$(key).appendChild(fragment);
 }
 const names=['naver','kakao','google','shop'];
 const chapters=['town',...names,'end','map'];
 const sequence=['news','town',...names,'lens','end','map'];
 const labels=['네이버 플레이스','카카오맵','구글 지도','빨간문안경원'];
 const quotes=[
   ['누진렌즈 처음인데,','뭘 가져가야 하지?'],
   ['주차하고 나면','어디로 들어가지?'],
   [],
   ['세 사람이 찾은 곳은','같은 안경원입니다.']
 ];
 const answers=[
   '지금 쓰는 안경을 가져오세요.<br>첫 상담 준비물을 네이버 소식에 올립니다.',
   '주차장에서 어느 쪽으로 걸어가야 하는지<br>입구 사진과 함께 안내합니다.',
   '',
   '고또마케팅은 네이버 플레이스와 카카오맵,<br>구글 지도에 등록된 안경원 정보를 관리합니다.'
 ];
 const variants=[
   {ask:['어떤 건물인지','사진부터 볼까?'],body:'길에서 매장을 바로 알아볼 수 있도록<br>간판과 입구가 함께 나온 사진을 올립니다.'},
   {ask:['앉아서 천천히','골라볼 수 있을까?'],body:'상담 테이블과 진열장을 한 장에 담아<br>안경테를 고르는 공간을 보여줍니다.'},
   {ask:['시력 검사는','어디서 받지?'],body:'검안실이 어떻게 생겼는지 볼 수 있도록<br>검안 장비와 의자가 함께 나온 사진을 올립니다.'}
 ];
 const height=[278,590,896,1213],base=[568,874,1175,1618];
 const cent=[426,734,1037,1413];
 const sources=[[580,437,665,409],[537,735,226,655],[523,1051,473,976],[0,0,265,1224]];
 let seed=2296;
 const rand=()=>(seed=48271*seed%2147483647)/2147483647;
 for(let i=0;i<49;i++){
   const b=document.createElement('b');
   const size=i%11?rand()*1.6+.58:rand()*6+6;
   b.className=(i%11?'':'cross ')+(i%4?'':'breathe');
   b.style.cssText='top:'+rand()*60+'%;left:'+rand()*100+'%;animation-delay:'+(-rand()*5)+'s;width:'+size+'px;height:'+size+'px;opacity:'+(rand()*.56+.16);
   $('celestial').append(b);
 }
 const paper=[
  ['누진렌즈 첫 상담 준비물','지금 쓰는 안경을 가져오세요. 책이나 모니터를 볼 때 언제 불편한지도 알려 주세요.'],
  ['주차장에서 오는 길','주차장 출구에서 오른쪽으로 돌아 건물 모퉁이까지 오세요. 계단 위 빨간 문이 입구입니다.']
 ];
 const captions=[
  ['빨간 문이 입구입니다','길에서 둥근 간판을 찾아보세요. 간판 오른쪽 계단을 세 칸 올라오시면 됩니다.'],
  ['안경테를 고르는 곳','창가에 있는 거울 앞에서 안경테를 써 보세요. 마음에 드는 안경테를 나란히 놓고 비교할 수 있습니다.'],
  ['시력을 검사하는 곳','검안실에서는 먼 곳과 가까운 곳을 볼 때 각각 어떤 점이 불편한지 여쭤봅니다.']
 ];
 const proofLabels=['소식 보기','길 안내 보기','등록 사진 보기'];
 let selected=-1,level=0,live=false,shown=-1,frame,sceneTime=0;
 let width,h,top,bottom,wide,pitches,flight;
 function plan(from,to){
   flight=null;
   if(reduce.matches||from<stops.town-.05)return;
   const start=chapters.findIndex(key=>Math.abs(stops[key]-from)<.059);
   const dest=chapters.indexOf(to);
   if(start<0||dest<0||Math.abs(dest-start)<2)return;
   const low=Math.min(start,dest),high=Math.min(4,Math.max(start,dest));
   if(high-low>1)flight={low,high};
 }
 const roomButtons=[],lines=[],bulbs=[],mini=['네이버','카카오맵','구글 지도','안경원'];
 const floorDots=['서재','거실','주방','매장'];
 const floorAction=i=>{
    if(open)return;
    if(i<3&&Math.round(level)===i+1)reveal(i);
    else go(names[i]);
 };
 const shades=names.map((key,i)=>{
   const row=document.createElement('div');
   row.className='paint';row.style.top=px(height[i]);row.style.height=px(base[i]-height[i]);
   if(i===3){row.style.left='66px';row.style.width='780px';row.style.boxShadow='none'}
   const [x,y]=sources[i];
   row.innerHTML='<div class="shade"></div><button tabindex="-1" class="lit" aria-label="'+floorDots[i]+' 열기"></button>';
   const room=row.lastElementChild;
   if(i<3){
     row.insertAdjacentHTML('beforeend','<div class="pinprick" style="left:'+px(x-107)+';top:'+px(y-height[i])+';animation-delay:-'+i+'.15s"></div>');
     bulbs.push($('lamp'+i));
   }
   $('rooms').append(row);
   const sign=document.createElement('button');
   sign.className='bracket';
   sign.setAttribute('aria-label',(4-i)+'층 '+floorDots[i]+', '+labels[i]+' 보기');
   sign.innerHTML='<span class="plaque"><b>'+mini[i]+'</b></span>';
   $('signs').append(sign);roomButtons.push(sign);
   for(const key of [room,sign]){
     key.onclick=()=>floorAction(i);
     // A touch down can be the start of a pan. Only click commits a tap.
     key.onpointerdown=e=>{if(e.pointerType==='mouse'&&level<.08)town.dataset.lit=i};
     key.onpointerleave=key.onpointerup=key.onpointercancel=()=>delete town.dataset.lit;
   }
   const a=document.createElement('article');a.className='chapter';a.inert=true;
   a.tabIndex=-1;
   a.innerHTML='<p class="floorhead"><em>'+(4-i)+'층</em><i></i>'+labels[i]+'</p><h3><span><b></b></span><span><b></b></span></h3><p class="answer"></p>';
   let read=null;
   if(i<3){
     read=document.createElement('button');read.className='read';
     read.setAttribute('aria-haspopup','dialog');
     read.innerHTML=proofLabels[i]+'<svg aria-hidden="true"><use href="#arrow"/></svg>';
     read.onclick=()=>floorAction(i);
     a.appendChild(read);
   }
   $('narrative').append(a);
   lines.push({a,read,question:[...a.querySelectorAll('h3 b')],body:a.querySelector('.answer')});
   return row.firstElementChild;
 });
 // The wall and the lens always carry the photo chosen on the first screen.
 function pick(i){
    if(i===selected)return;
    selected=i;
    const photo=photos[i],v=variants[i];
    cover.src=photo.img.src;
    optics.select(i);
    const k=202/photo.crop;
    cover.style.width=px(photo.size[0]*k);cover.style.height=px(photo.size[1]*k);
    cover.style.left=px(101-photo.anchor[0]*k);cover.style.top=px(103-photo.anchor[1]*k);
    quotes[2]=v.ask;answers[2]=v.body;
    lines.forEach(({question,body},j)=>{
       question.forEach((b,n)=>b.textContent=quotes[j][n]);body.innerHTML=answers[j];
    });
    town.dataset.photo=photo.key;
    $('lightbox').setAttribute('aria-label',photo.label+' 대표 사진');
 }
 function resize(opts){
   width=opts.W;top=opts.top;bottom=opts.bottom;h=opts.frameHeight-top-bottom;wide=opts.wide;
   town.style.setProperty('--h',h/100+'px');
   // Both ends of every move are recomputed from the safe, visible height.
   // The title sits below the shared navigation and above the antenna.
   const mast=50,foot=Math.max(18,h*.032);
   const titleSpace=mast+Math.min(width*.39,h*.174);
   const overview=wide?Math.min(h*.925/1703,width*.387/854):Math.min((h-foot-titleSpace)/1703,width*.767/856);
   const oX=wide?width*.674:width*.579;
   const titleY=wide?top+h*.44:top+h-foot-overview*1703;
   const y=wide?top+h*.487-840*overview:titleY;
   const z=wide?Math.min(width*.535/480,h*.65/286):Math.min(width/456,h*.343/288);
   const cz=wide?Math.min(width*.54/620,h*.74/422):Math.min(width/613,h*.364/419);
   const target=wide?width*.714:width*.5;
   const baseline=wide?top+h*.515:top+h*.276;
   const x=[557,425,509,454];
   pitches=[[oX-455*overview,y,overview]];
   for(let i=0;i<4;i++){
     const u=i===3?cz:z;
     const mark=i===3?baseline-(wide?0:.01*h):baseline;
     pitches.push([target-u*x[i],mark-u*cent[i],u]);
   }
   optics.measure(width,opts.H,opts);
   const space=wide?0:titleY-top;
   const mid=wide?titleY:top+mast+(space-mast)*.5;
   town.style.setProperty('--titleY',px(mid));
   const signX=pitches[0][0]+77*overview;
   const signW=wide?Math.min(79,width*.119):Math.min(width*.202,signX-10,95);
   town.style.setProperty('--sign',px(signW));
   roomButtons.forEach((sign,i)=>{
      sign.style.left=px(signX-signW);sign.style.top=px(y+cent[i]*overview);
   });
   if(open)placePaper(0);
 }
 function renderPhoto(box,opacity){
    const [x,y,w,b,ang]=box;
    const z=w/202;
    move(bill,x-101*z,y-103*z,z,ang);
    const pct=clamp((1-b/(z*206))*50,0,49.9);
    bill.style.clipPath=pct>.08?'inset('+pct+'% 0)':'none';
    $('varnish').style.opacity=ramp(sceneTime,2.65,3.01);
    fade(bill,opacity);
 }
 function transfer(source,preview){
    if(!frame||sceneTime<=stops.news||sceneTime>=stops.town)return;
    const t=ramp(sceneTime,2.57,3.076),m=lerp(source,frame,t);
    m[0]+=Math.sin(t*Math.PI)*width*.094;m[1]-=Math.sin(t*Math.PI)*h*.08;
    m[4]+=Math.sin(t*Math.PI)*-3.2;
    renderPhoto(m,ramp(sceneTime,2.52,preview===selected?2.56:2.67));
 }
 function exit(){
   if(!live)return;
   live=false;town.hidden=true;town.inert=true;
   previous.hidden=false;previous.inert=false;previous.style.opacity=1;
   if(open)closeSheet(true);
 }
 function paint(raw,pic){
   if(!live){town.hidden=false;town.inert=false;town.style.visibility='visible';live=true}
   // A rounded scroll offset at the 04/05 boundary should still show 04.
   const pos=reduce.matches?stops[sequence.reduce((a,b)=>Math.abs(raw-stops[a])<Math.abs(raw-stops[b])?a:b)]:
     Math.abs(raw-stops.end)<.001?stops.end:raw;
   sceneTime=pos;pick(pic);
   const arrival=ramp(pos,stops.news,2.847);
   previous.style.opacity=1-arrival;
   previous.inert=arrival>.2;
   if(previous.hidden!==(arrival===1))previous.hidden=arrival===1;
   town.inert=arrival<.94;
   const a=ramp(pos,2.594,2.975);
   fade(sky,arrival);fade($('celestial'),arrival);fade($('aerial'),arrival);
   level=chapters.slice(1).reduce((v,id,i)=>v+clamp((pos-stops[chapters[i]])/(stops[id]-stops[chapters[i]])),0);
   // A direct tap frames the room in one camera move. The normal vertical
   // scroll still travels through each room, in the order of the floors.
   const direct=flight&&level>flight.low&&level<flight.high;
   const u=direct?(level-flight.low)/(flight.high-flight.low):0;
   const arrivalLevel=direct&&!flight.low?u:level;
   const depth=ramp(level,0,4),zoom=ramp(arrivalLevel,.08,.94),last=clamp(level-4),route=clamp(level-5);
   let [x,y,z]=pitches[0];
   if(direct){
     [x,y,z]=lerp(pitches[flight.low],pitches[flight.high],ramp(u,.061,.94));
   }else for(let i=1;i<=4;i++){
     const t=ramp(level-i+1,.095,.905);
     if(t)[x,y,z]=lerp([x,y,z],pitches[i],t);
   }
   // A gentle tilt up on entry. The sky and windows have separate parallax.
   y+=h*.058*(1-a);
   move(building,x,y,z);fade(building,a);
   move($('foundation'),x-310*z,y+1617*z,z);fade($('foundation'),a);
   sky.firstElementChild.style.transform='translate3d(-50%,'+px(h*(.028*(1-a)+.064*zoom-.205*depth))+',0) scale('+(1+.13*zoom)+')';
   move($('celestial'),0,-h*.21*depth);
   frame=[x+z*267.4,y+z*1377,202*z,206*z,0];
   if(pos>=stops.town-.002)renderPhoto(frame,1);
   const title=ramp(pos,2.733,3.05)*(1-ramp(arrivalLevel,.05,.48));
   fade($('titles'),title);
   $('titles').style.transform='translateY(calc(-50% + '+px(h*(.022*(1-a)-.055*zoom))+'))';
   fade($('signs'),a*(1-ramp(arrivalLevel,.04,.36)),true);
   const focus=ramp(arrivalLevel,.09,.83);
   const active=direct?(u<.5?flight.low:flight.high):route>.24?6:last>.19?5:Math.round(level);
   if(active!==shown){
      shown=active;
      if(shown)delete town.dataset.lit;
      town.dataset.floor=chapters[shown];
      hands.forEach((el,i)=>el.setAttribute('aria-current',i+1===active?'step':'false'));
      if(!open&&shown>0)$('status').textContent=shown===6?'안경원 지도 링크를 보내 주세요.':
        shown===5?'안경을 이해하고 플레이스를 관리합니다.':labels[shown-1]+' '+quotes[shown-1].join(' ');
   }
   const visible=focus*(1-ramp(last,.005,.125));
   fade($('captionNight'),focus);
   fade(rail,visible,true);
   $('spark').style.transform='translate3d('+((clamp(level,1,4)-1)*100)+'%,0,0)';
   lines.forEach(({a,question,body},i)=>{
      const d=direct?(i+1===flight.low?u:i+1===flight.high?u-1:2):level-(1+i);
      const dist=Math.abs(d);
      const on=ramp(pos,2.635+i*.056,2.832+i*.056);
      // A direct trip from the overview can target any floor.
      const entering=direct?flight.low===0&&flight.high===i+1:i===0&&level<=1;
      const dim=entering?0:ramp(dist,.1,.82);
      const cold=(1-on)*.95+focus*dim*(i===3?.67:.91);
      shades[i].style.opacity=clamp(cold);
      shades[i].nextElementSibling.inert=(level>.14&&(i===3||active!==i+1))||last>.035;
      if(i<3)bulbs[i].style.opacity=clamp(1-cold);
      roomButtons[i].style.opacity=ramp(pos,2.723+i*.048,2.962+i*.047);
      // Match the caption to the selected floor on the rail. A slow pan can
      // stop anywhere, so never fade both neighbouring captions out together.
      const intro=i===0?ramp(d,-.59,-.15):d<-.5?0:.70+.30*ramp(d,-.5,-.32);
      const done=i===3?ramp(last,.018,.15):d>=.5?1:.30*ramp(d,.32,.50);
      const weight=intro*(1-done);
      fade(a,weight,true);
      if(weight>0){
        a.style.transform='translateY(calc(-50% + '+px((1-intro-done)*h*.045)+'))';
        question.forEach((b,k)=>{
          const enter=i===0?86*(1-ramp(d,-.59+k*.07,-.14+k*.039)):16*(1-ramp(d,-.50,-.32));
          b.style.transform='translateY('+(enter-done*20)+'%)';
        });
        body.style.opacity=i===0?ramp(d,-.48,-.13):1;
      }
   });
   optics.paint(last,{x,y,z},route);
   $('vellum').style.opacity=.041*arrival;
   return pos>=stops.town-.002;
 }
 // The lift accepts a horizontal drag or a tap. Vertical drags are the
 // browser's own, including a touch that starts on a floor number.
 let slide=null,suppress=0;
 const atLevel=n=>{
    const low=Math.min(3,Math.floor(n));
    return mix(stops[chapters[low]],stops[chapters[low+1]],n-low);
 };
 function levelOf(x,r){return clamp(.5+(x-r.left)*4/r.width,1,4)}
 rail.addEventListener('pointerdown',e=>{
    if(open||!e.isPrimary||e.button!==0)return;
    suppress=0;stopTravel();
    slide={id:e.pointerId,x:e.clientX,y:e.clientY,origin:level,rect:rail.getBoundingClientRect(),active:false};
 });
 rail.addEventListener('pointermove',e=>{
   if(!slide||e.pointerId!==slide.id)return;
   const dx=e.clientX-slide.x,dy=e.clientY-slide.y;
   if(!slide.active){
      if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
      if(Math.abs(dx)<Math.abs(dy)){slide=null;return}
      slide.active=true;rail.setPointerCapture(e.pointerId);rail.classList.add('seeking');
   }
   const value=levelOf(e.clientX,slide.rect);
   jump(atLevel(reduce.matches?Math.round(value):value));
 });
 function release(e,aborted){
   if(!slide||slide.id!==e.pointerId)return;
   const last=slide;slide=null;
   rail.classList.remove('seeking');
   if(!last.active)return;
   suppress=performance.now()+380;
   if(rail.hasPointerCapture(e.pointerId))rail.releasePointerCapture(e.pointerId);
   const snap=aborted?last.origin:levelOf(e.clientX,last.rect);
   go(chapters[clamp(Math.round(snap),1,4)]);
 }
 rail.addEventListener('pointerup',e=>release(e,false));
 rail.addEventListener('pointercancel',e=>release(e,true));
 hands.forEach((btn,i)=>btn.onclick=e=>{if(e.detail&&performance.now()<suppress)return;go(names[i])});

 // On a real handset the post becomes a full-width pull-down sheet. A
 // horizontal turn reveals the other two posts; the chosen photo is retained.
 const drawer=$('drawer'),sheet=$('sheet'),backdrop=$('shadow');
 let open=false,pulling=null,page=0,home=0,lastFocus,turn=null,restY=0,dismissing=false;
 const card=$('article'),image=$('pressPhoto').firstElementChild;
 const draggable=[$('pressPhoto'),card],turnKeys=many('#pages button');
 const state={dy:0};
 const types=['매장 소식','오시는 길','매장 사진'];
 function setPage(i){
   page=(i+3)%3;
   const data=page===2?captions[selected]:paper[page];
   const pic=page===2?selected:page===0?2:0;
   image.src=photos[pic].img.src;image.alt=photos[pic].label;
   image.style.objectPosition=['88% 56%','53% 56%','50% 42%'][pic];
   $('sheetName').textContent=labels[page];
   sheet.querySelector('.byline span').textContent=types[page]+' 예시';
   card.querySelector('h3').textContent=data[0];$('articleText').textContent=data[1];
   $('pageNo').textContent='0'+(page+1)+'   /   03';
   $('status').textContent=labels[page]+'. '+data.join('. ');
 }
 function placePaper(dy){
    state.dy=dy;move(sheet,0,dy);backdrop.style.opacity=clamp(1-dy/(h*.75));
 }
 function land(dy,seconds,done){
   gsap.killTweensOf(state);
   gsap.to(state,{dy,duration:reduce.matches?0:seconds,ease:'power3.out',onUpdate:()=>placePaper(state.dy),onComplete:done});
 }
 function pageTurn(dir){
   if(!open||dismissing)return;
   turn?.kill();
   const swap=()=>{setPage(page+dir);gsap.set(draggable,{x:dir*width*.09,opacity:0})};
   if(reduce.matches){setPage(page+dir);gsap.set(draggable,{x:0,opacity:1});return}
   turn=gsap.timeline().to(draggable,{x:-dir*width*.13,opacity:0,duration:.132,ease:'power1.in'})
     .call(swap).to(draggable,{x:0,opacity:1,duration:.26,ease:'power2.out'});
 }
 function reveal(i){
   if(open)return;
   stopTravel();open=true;home=i;
   lastFocus=lines[i].read;restY=scrollY;
   drawer.hidden=false;drawer.inert=false;dismissing=false;
   for(const el of Array.from(town.children))if(el!==drawer)el.inert=true;
   gsap.set(draggable,{x:0,opacity:1});
   setPage(i);placePaper(h+bottom);land(0,.5);
   $('close').focus({preventScroll:true});
 }
 function closeSheet(skip=false){
   if(!open||dismissing&&!skip)return;
   dismissing=true;turn?.kill();pulling=null;
   const cleanup=()=>{
     open=false;drawer.hidden=true;drawer.inert=true;dismissing=false;
     for(const el of Array.from(town.children))if(el!==drawer)el.inert=false;
     if(skip)return;
     const stay=page===home;
     if(stay){jump(sceneTime);lastFocus?.focus({preventScroll:true})}
     else go(names[page]);
   };
   if(skip){gsap.killTweensOf(state);cleanup();return}
   land(h+bottom,.315,cleanup);
 }
 $('close').onclick=backdrop.onclick=()=>closeSheet();
 turnKeys.forEach((el,i)=>el.onclick=()=>pageTurn(i?1:-1));
 drawer.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
 sheet.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||dismissing||e.target.closest('button'))return;
   if(turn?.isActive())turn.progress(1);
   pulling={x:e.clientX,y:e.clientY,id:e.pointerId,time:e.timeStamp,dir:''};
 });
 sheet.addEventListener('pointermove',e=>{
   if(!pulling||pulling.id!==e.pointerId)return;
   const dx=e.clientX-pulling.x,dy=e.clientY-pulling.y;
   if(!pulling.dir){
     if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
     pulling.dir=Math.abs(dx)>Math.abs(dy)*1.21?'x':'y';
     sheet.setPointerCapture(e.pointerId);gsap.killTweensOf(state);
   }
   if(pulling.dir==='y')placePaper(Math.max(-10,dy<0?dy*.055:dy));
   if(pulling.dir==='x'&&!reduce.matches)gsap.set(draggable,{x:dx*.54,opacity:1-clamp(Math.abs(dx)/width)*.68});
 });
 function releaseSheet(e,aborted=false){
   if(!pulling||pulling.id!==e.pointerId)return;
   const {x,y,dir,time}=pulling;pulling=null;
   const dx=e.clientX-x,dy=e.clientY-y,duration=Math.max(e.timeStamp-time,1);
   if(dir==='y'&&!aborted&&(dy>h*.123||(dy>26&&dy/duration>.62)))closeSheet();
   else if(dir==='x'&&!aborted&&(Math.abs(dx)>width*.145||(Math.abs(dx)>22&&Math.abs(dx)/duration>.53)))pageTurn(dx<0?1:-1);
   else if(dir){
     land(0,.27);gsap.to(draggable,{x:0,opacity:1,duration:reduce.matches?0:.24,overwrite:true});
   }
 }
 sheet.addEventListener('pointerup',e=>releaseSheet(e));
 sheet.addEventListener('pointercancel',e=>releaseSheet(e,true));
 // Keep the same underlying floor when a device keyboard or wheel scrolls.
 addEventListener('scroll',()=>{if(open&&Math.abs(scrollY-restY)>1)scrollTo(0,restY)},{passive:true,signal:lifetime});
 function key(e){
    if(open){
       if(e.key==='Escape')closeSheet();
       else if(e.key==='ArrowLeft'||e.key==='ArrowRight')pageTurn(e.key==='ArrowLeft'?-1:1);
       else if(e.key==='Tab'){
         const opts=[$('close'),...turnKeys];
         const i=opts.indexOf(document.activeElement);
         opts[(i+(e.shiftKey?2:1))%3].focus({preventScroll:true});
       }else if(!['PageUp','PageDown','Home','End','ArrowUp','ArrowDown'].includes(e.key))return true;
       e.preventDefault();return true;
    }
    if(!live||sceneTime<stops.town-.12)return false;
    const to=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
    if(!to)return false;
    go(chapters[clamp(Math.round(level)+to,0,chapters.length-1)]);e.preventDefault();return true;
 }
 function cancel(){
    delete town.dataset.lit;slide=null;flight=null;rail.classList.remove('seeking');
    if(open)closeSheet(true);
 }
 function control(key){
   if(key==='map')return $('mapNote').querySelector('a');
   if(key==='town')return roomButtons[0];
   if(key==='end'||key==='lens')return $('ending');
   const line=lines[names.indexOf(key)];return line?.read||line?.a;
 }
 function destroy(){
   cancel();turn?.kill();
   gsap.killTweensOf(state);gsap.killTweensOf(draggable);
 }
 return {resize,paint,transfer,exit,cancel,destroy,key,plan,control,free:()=>{flight=null},busy:()=>open||!!slide?.active};
}
