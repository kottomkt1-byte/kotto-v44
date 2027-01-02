'use strict';
// One continuous shot. All coordinates are in the model's native 911 × 1726 plane.
function makeDistrict({photos,stops,go,reduce,ring}){
 const $=id=>document.getElementById(id);
 const clamp=v=>Math.max(0,Math.min(v,1));
 const ramp=(x,l,h)=>{const y=clamp((x-l)/(h-l));return y*y*(3-2*y)};
 const mix=(a,b,t)=>a+(b-a)*t, lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 const show=(el,k)=>{
   el.style.opacity=clamp(k);
   el.style.visibility=k>.0001?'visible':'hidden';
   if(el.tagName==='NAV'||el.tagName==='ARTICLE'||el.id==='titles'||el.id==='ending')el.inert=k<.51;
 };
 const px=n=>n.toFixed(2)+'px';
 const move=(el,x,y,s=1)=>el.style.transform='translate3d('+px(x)+','+px(y)+',0) scale('+s+')';
 const start=$('prior'),town=$('nocturne'),house=$('theatre'),floorList=$('directory'),mainText=$('titles');
 const print=$('lightbox'),img=$('placard'),patina=print.querySelector('.patina'),street=$('hills').firstElementChild;
 const optics=makeOptics({photos,ring,ramp,mix,show});
 for(const slot of ['aerials','leaves']){
  const img=$('tenement').cloneNode();img.removeAttribute('id');$(slot).append(img);
 }
 const names=['naver','kakao','google','shop'];
 const chapters=['town',...names,'end','map'];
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
 for(let i=0;i<86;i++){
   const b=document.createElement('b');
   const size=i%11?rand()*1.6+.58:rand()*6+6;
   b.className=(i%11?'':'cross ')+(i%4?'':'breathe');
   b.style.cssText='top:'+rand()*60+'%;left:'+rand()*100+'%;animation-delay:'+(-rand()*5)+'s;width:'+size+'px;height:'+size+'px;opacity:'+(rand()*.56+.16);
   $('celestial').append(b);
 }
 const floors=names.map((id,i)=>{
   const room=document.createElement('div'),button=document.createElement('button'),text=document.createElement('article');
   room.className='paint';room.style.top=px(height[i]);room.style.height=px(base[i]-height[i]);
   const [x,y,lampX,lampY]=sources[i];
   if(i===3){room.style.left='65px';room.style.width='779px';room.style.boxShadow='none'}
   room.innerHTML='<div class="shade"></div><div class="spec"></div><button class="lit" data-go="'+id+'" tabindex="-1" aria-label="'+labels[i]+' 보기"></button>';
   if(i<3){
    room.insertAdjacentHTML('beforeend','<div class="pinprick" style="left:'+px(x-107)+';top:'+px(y-height[i])+';animation-delay:-'+i+'.2s"></div>');
   }
   const spec=room.querySelector('.spec');
   spec.style.background='radial-gradient(ellipse 190px 130px at '+(lampX-107)+'px '+(lampY-height[i])+'px,#ff99385c,transparent)';
   $('rooms').appendChild(room);
   button.dataset.go=id;
   button.innerHTML='<span class="tie"></span><span class="floor">'+(4-i)+'층</span><strong>'+labels[i]+'</strong><svg aria-hidden="true"><use href="#arrow"/></svg>';
   floorList.append(button);
   text.className='speech';text.dataset.scene=id;text.inert=true;
   text.tabIndex=-1;
   text.innerHTML='<p class="folio"><em>'+(4-i)+'층</em><span></span>'+labels[i]+'</p><h3><span><b></b></span><span><b></b></span></h3><p class="reply"></p>';
   $('chapters').append(text);
   const entry={text,button,shade:room.querySelector('.shade'),spec,lit:room.querySelector('button'),reply:text.querySelector('.reply'),title:[...text.querySelectorAll('h3 b')]};
   [entry.lit,entry.button].forEach(b=>{
    const on=()=>spotlight(i);
    const off=()=>spotlight(-1);
    b.addEventListener('pointerenter',on);b.addEventListener('pointerleave',off);
    b.addEventListener('focus',on);b.addEventListener('blur',off);
   });
   return entry;
 });
 let chosen=-1,period=0,cam,store,now=0,hover=-1,lastSmall=false,first=false,ending=0;
 const look={a:0,b:0,c:0,d:0};
 const keys=Object.keys(look);
 function spotlight(i){
  // Zooming moves windows under a stationary pointer.
  if(i!==-1&&period>.04)return;
  if(hover===i)return;hover=i;
  const opt={duration:reduce.matches?0:.38,ease:'power2.out',overwrite:true,onUpdate:light};
  keys.forEach((k,j)=>opt[k]=j===i?1:0);gsap.to(look,opt);
 }
 function content(pic){
   if(chosen===pic)return;chosen=pic;
   const v=variants[pic],p=photos[pic];
   img.src=p.img.src;img.width=p.size[0];img.height=p.size[1];
   optics.select(pic);
   quotes[2]=v.ask;answers[2]=v.body;
   floors.forEach((f,i)=>{
     f.title.forEach((el,j)=>el.textContent=quotes[i][j]);
     f.reply.innerHTML=answers[i];
   });
 }
 function light(){
   const focus=ramp(period,.03,.94);
   const hovered=keys.reduce((m,k)=>Math.max(m,look[k]),0);
   floors.forEach((f,i)=>{
     const hot=1-ramp(Math.abs(period-i-1),.05,.92);
     const on=ramp(now,2.353+i*.048,2.47+i*.048);
     // Keep the destination lit from the overview through the first zoom.
     const dim=i===0&&period<=1?0:1-hot;
     const cold=(1-on)*.95+on*mix((hovered-look[keys[i]])*.48,dim*(i===3?.68:.87),focus);
     f.shade.style.opacity=clamp(cold);
     f.spec.style.opacity=i===3?0:(.19+look[keys[i]]*.82+hot*.43)*(1-cold);
     if(i<3)$('lamp'+i).style.opacity=1-cold;
   });
 }
 function mount(box,visibility=1){
   const p=photos[chosen],[x,y,w,h,angle]=box;
   // Keep the print in its original 202px coordinate system. The crop
   // changes shape only on the short hand-off from the phone.
   const scale=w/202,k=202/p.crop;
   const height=now>=stops.town-.003?206:h/scale;
   print.style.height=px(height);
   print.style.transform='translate3d('+px(x-101)+','+px(y-height/2)+',0) rotate('+angle+'deg) scale('+scale+')';
   img.style.width=px(k*p.size[0]);img.style.height=px(k*p.size[1]);
   img.style.left=px(101-k*p.anchor[0]);img.style.top=px(height/2-k*p.anchor[1]);
   patina.style.opacity=ramp(now,2.4,2.685);
   show(print,visibility);
 }
 function bridge(box,active){
   if(now<=stops.news||now>=stops.town-.003||!store)return;
   const q=ramp(now,2.34,2.71);
   const pose=lerp(box,store,q);
   pose[1]-=Math.sin(q*Math.PI)*Math.min(.093*cam.h,.1*cam.w);
   mount(pose,ramp(now,2.305,active===chosen?2.347:2.43));
 }
 function moveView(w,h,small){
   const z0=small?Math.min(h*.69/1726,w*.615/911):Math.min(h*.94/1726,w*.335/911);
   const baseX=small?w*.328:w*.5,baseY=h*.96-z0*1703;
   const firstFocus=ramp(period,0,1);
   const z1=small?Math.min(w*.995/790,h*.53/360):Math.min(w*.548/846,h*.502/295);
   const lastFocus=ramp(period,3,4);
   const z2=small?Math.min(w*.989/788,h*.44/417):Math.min(w*.533/810,h*.74/430);
   const zoom=mix(mix(z0,z1,firstFocus),z2,lastFocus);
   const focusX=mix(baseX,small?w*.5:w*.712,firstFocus);
   const spotY=cent.reduce((v,y,i)=>i===0?y:v+(y-cent[i-1])*ramp(period,i,i+1),0);
   const focusY=mix(baseY+z0*cent[0],mix((small?.682:.491)*h,.958*h-(1703-cent[3])*z2,lastFocus),firstFocus);
   const y=focusY-spotY*zoom;
   const x=focusX-455.5*zoom;
   return {x,y,z:zoom,h,w};
 }
 function update(progress,pic,w,h,small){
    const behind=progress>=stops.town-.003;
    if(start.hidden!==behind)start.hidden=behind;
    if(progress<=stops.news){
      hideProof(true);
      if(first){
        town.inert=true;
        town.style.display='none';start.inert=false;
        start.style.visibility='';start.style.opacity='1';start.style.transform='none';
      }
      first=false;return false;
    }
    if(!first){town.style.display='block';town.style.visibility='visible';first=true}
    lastSmall=small;
    content(pic);
    // Native scroll offsets are rounded to pixels. Keep the exact scene
    // boundary when returning to the shop or to the circled word.
    now=Math.abs(progress-stops.shop)<.001?stops.shop:
        Math.abs(progress-stops.end)<.001?stops.end:progress;
    if(reduce.matches){
      const options=['news',...chapters].map(id=>stops[id]);
      now=options.reduce((a,n)=>Math.abs(progress-a)<Math.abs(progress-n)?a:n);
      if(now===stops.news){town.style.display='none';start.inert=false;start.style.visibility='';start.style.opacity='1';start.style.transform='none';return false}
      town.style.display='block';
    }
    const enter=ramp(now,stops.news,2.66),out=ramp(now,2.316,2.568);
    start.style.opacity=1-out;start.style.visibility=out>.998?'hidden':'';
    start.style.transform='scale('+(1-.105*out)+')';
    if(start.inert!==(out>.28))start.inert=out>.28;
    if(town.inert!==(enter<.84))town.inert=enter<.84;
    show($('hills'),ramp(now,2.319,2.555));
    const unit=names.reduce((a,id,i)=>a+clamp((now-stops[chapters[i]])/(stops[id]-stops[chapters[i]])),0);
    period=unit;
    house.classList.toggle("overview",unit<=.04);
    if(unit>.04&&hover!==-1)spotlight(-1);
    const focus=ramp(unit,0,1),zoom=ramp(unit,0,4);
    ending=clamp((now-stops.shop)/(stops.end-stops.shop));
    const inhouse=ramp(now,2.38,2.635);
    cam=moveView(w,h,small);
    if(openRoom>=0){
       if(Math.round(unit)!==openRoom+1)hideProof(true);else positionProof();
    }
    const {x,y,z}=cam;
    const baseY=y+z*1695;
    store=[x+z*267.5,y+z*1377,202*z,206*z,0];
    street.style.transform='translate3d(-50%, '+px(h*(.017*(1-enter)+.13*focus-.149*zoom)) +',0) scale('+(1+.065*focus-.029*zoom)+')';
    const bodyIn=(1-inhouse)*.066*h;
    move(house,x,y+bodyIn,z);
    show(house,inhouse);show($('foundation'),inhouse);
    move($('foundation'),x-310*z,baseY-78*z,z);
    move($('celestial'),0,(-zoom*.41+focus*.15)*h);
    show($('celestial'),enter*(1-ending));show($('aerial'),enter);
    show($('curtain'),small?0:focus*.94);show($('captionNight'),focus);
    light();
    const cover=ramp(now,2.485,2.684)*(1-ramp(unit,.07,.55));
    show(mainText,cover);
    mainText.style.transform=small?'translateY('+px((1-cover)*13)+')':'translate3d(0,calc(-50% + '+px((1-cover)*24)+'),0)';
    show(floorList,cover);
    const newsky=ramp(unit,.51,.94)*(1-ramp(ending,0,.103));
    show($('topline'),newsky);
    floors.forEach((f,i)=>{
       const center=y+cent[i]*z+bodyIn;
       f.button.style.transform='translate3d('+px(x+z*844)+',calc('+px(center)+' - 50%),0)';
       const showMe=ramp(now,2.48+.04*i,2.64+.04*i)*(1-ramp(unit,.03,.44));
       f.button.style.opacity=showMe;
       f.button.style.translate=px((1-showMe)*22)+' 0';
       f.lit.inert=(i===3&&cover<.54&&Math.abs(i+1-unit)<.4)||ending>.05;
       const d=unit-1-i;
       // Keep one readable caption at a time, even halfway between floors.
       // The opening shot and the shop-to-lens transition keep their full fades.
       const arrive=i===0?ramp(d,-.57,-.075):d<-.5?0:.70+.30*ramp(d,-.50,-.29);
       const leave=i===3?ramp(ending,.005,.13):d>=.5?1:.30*ramp(d,.29,.50);
       const k=arrive*(1-leave);
       show(f.text,k);
       if(k<.0001)return;
       f.text.style.transform=small?'translateY('+px((1-arrive-leave)*17)+')':'translateY(calc(-50% + '+px((1-arrive-leave)*36)+'))';
       f.title.forEach((line,n)=>{
        const a=i===0?ramp(d,-.57+.062*n,-.072+.05*n):.86+.14*ramp(d,-.5,-.29);
        line.style.transform='translateY('+((1-a)*93-leave*24)+'%)';
       });
       f.reply.style.opacity=i===0?ramp(d,-.39,-.04):1;
    });
    if(now>=stops.town-.003||reduce.matches)mount(store);
    const route=clamp((now-stops.end)/(stops.map-stops.end));
    optics.paint(ending,cam,route);
    $('vellum').style.opacity=.044*enter;
    const floor=route>.2?'map':chapters[Math.round(unit)+(ending>.16?1:0)];
    if(town.dataset.floor!==floor)town.dataset.floor=floor;
    return now>stops.town-.003;
 }
 // Open an actual sample from the phone in a lit room. The owner choice is
 // independent of any thumbnail the visitor inspected in the preceding scene.
 const proof=document.createElement('div');
 proof.className='proof';proof.hidden=true;
 proof.innerHTML=`<div class="proofShade"></div>
  <button id="readingGlass" aria-label="고객 화면 닫기">
   <div class="black"><div class="display">
    <div class="statusline">22:16<svg viewBox="0 0 52 14" fill="currentColor" aria-hidden="true"><path d="M1 13V9H4V13 M6 13V6H9V13 M11 13V3H14V13 M16 13V0H19V13"/><rect x="28" y="2" width="21" height="10" rx="3" fill="none" stroke="currentColor"/><rect x="30" y="4" width="17" height="6" rx="1"/><path d="M51 5v4" stroke="currentColor"/></svg></div>
    <div class="albumView"><img alt=""></div>
    <div class="captionHere"><div class="caphead"><svg><use href="#pin"/></svg> 빨간문안경원</div>
      <h4></h4><p></p></div>
    <div class="progress"><i></i><i></i><i></i></div>
   </div></div><span class="closeLabel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m4 4 16 16 M4 20 20 4"/></svg></span>
  </button>`;
 town.append(proof);
 const pane=$('readingGlass'), shade=proof.querySelector('.proofShade'), image=pane.querySelector('img');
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
 let openRoom=-1,reader={t:0};
 function positionProof(){
   if(openRoom<0||!cam)return;
   const {x,y,z,w,h}=cam;
   const [sx,sy]=sources[openRoom];
   const toSize=lastSmall?Math.min(.43*h/483,.52*w/278):Math.min(.667*h/483,.319*w/278);
   const t=reader.t;
   const k=mix(z*.055,toSize,t);
   const cx=mix(x+z*sx,w*(lastSmall?.49:.71),t),cy=mix(y+z*sy,h*(lastSmall?.70:.50),t);
   pane.style.height='483px';
   pane.style.transform='translate3d('+px(cx)+','+px(cy)+',0) rotate('+((openRoom===0?44:-40)*(1-t))+'deg) scale('+k+') translate(-50%,-50%)';
   shade.style.opacity=t;
   pane.style.opacity=ramp(t,0,.16);
 }
 function hideProof(immediate=false){
   if(openRoom<0)return;
   const prev=openRoom,btn=floors[prev].example;
   if(pane===document.activeElement)btn.focus({preventScroll:true});
   btn.setAttribute('aria-expanded','false');btn.textContent=proofLabels[prev];
   proof.inert=true;
   const done=()=>{openRoom=-1;proof.hidden=true;reader.t=0};
   gsap.killTweensOf(reader);
   if(immediate||reduce.matches){done();return}
   gsap.to(reader,{t:0,duration:.44,ease:'power2.inOut',onUpdate:positionProof,onComplete:done});
 }
 function read(i){
   if(i===openRoom&&!proof.inert){hideProof();return}
   hideProof(true);openRoom=i;proof.hidden=false;proof.inert=false;
   const el=floors[i].example;
   el.textContent='화면 닫기';el.setAttribute('aria-expanded','true');
   const words=i===2?captions[chosen]:paper[i];
   const photo=i===2?chosen:i===0?2:0;
   image.src=photos[photo].img.src;
   image.style.objectPosition=photo===0?'93% 50%':'50% 50%';
   pane.querySelector('h4').textContent=words[0];pane.querySelector('p').textContent=words[1];
   pane.querySelectorAll('.progress i').forEach((dot,j)=>dot.classList.toggle('active',i===j));
   positionProof();
   gsap.to(reader,{t:1,duration:reduce.matches?0:.71,ease:'power3.inOut',onUpdate:positionProof});
   $('status').textContent=labels[i]+' 예시. '+words.join('. ');
 }
 pane.addEventListener('click',()=>hideProof());
 floors.forEach((f,i)=>{
    if(i===3)return;
    const btn=document.createElement('button');btn.className='example';btn.textContent=proofLabels[i];
    btn.setAttribute('aria-controls','readingGlass');btn.setAttribute('aria-expanded','false');
    btn.addEventListener('click',()=>read(i));
    f.example=btn;f.text.appendChild(btn);
    f.lit.removeAttribute('data-go');
    f.lit.addEventListener('click',()=>{
       if(Math.round(period)===i+1)read(i);
       else go(names[i]);
    });
 });

 function target(key){
   if(key==='map')return $('mapNote').querySelector('a');
   if(key==='end'||key==='lens')return $('ending');
   if(key==='town')return floorList.querySelector('button');
   const f=floors[names.indexOf(key)];return f?.example||f?.text;
 }
 function key(e,page){
   if(e.altKey||e.metaKey||e.ctrlKey)return false;
   if(openRoom>=0&&e.key==='Escape'){hideProof();e.preventDefault();return true;}
   const active=chapters.reduce((a,id)=>Math.abs(page-stops[id])<Math.abs(page-stops[a])?id:a,'town');
   const n=chapters.indexOf(active);
   let to=null;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')to=chapters[n+(e.key==='ArrowLeft'?-1:1)];
   if(e.key==='Escape')to=n===0?'news':'town';
   if(!to)return false;
   e.preventDefault();go(to);return true;
 }
 function destroy(){
   gsap.killTweensOf(look);gsap.killTweensOf(reader);
 }
 return {update,bridge,key,target,measure:optics.measure,destroy};
}
