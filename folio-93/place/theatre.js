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
 const chapters=['town',...names,'end'];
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
   button.innerHTML='<span class="tie"></span><span class="floor">'+(4-i)+'F</span><strong>'+labels[i]+'</strong><svg aria-hidden="true"><use href="#arrow"/></svg>';
   floorList.append(button);
   text.className='speech';text.dataset.scene=id;text.inert=true;
   text.innerHTML='<p class="folio"><em>'+(4-i)+'F</em><span></span>'+labels[i]+'</p><h3><span><b></b></span><span><b></b></span></h3><p class="reply"></p><button class="trail" data-go="'+chapters[i+2]+'"><span></span>'+['한 층 아래로','한 층 아래로','1층 안경원으로','계속 보기'][i]+'</button>';
   $('chapters').append(text);
   const entry={text,button,shade:room.querySelector('.shade'),spec,lit:room.querySelector('button'),reply:text.querySelector('.reply'),title:[...text.querySelectorAll('h3 b')],foot:text.lastElementChild};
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
     const cold=(1-on)*.95+on*mix((hovered-look[keys[i]])*.48,(1-hot)*(i===3?.68:.87),focus);
     f.shade.style.opacity=clamp(cold);
     f.spec.style.opacity=i===3?0:(.19+look[keys[i]]*.82+hot*.43)*(1-cold);
     if(i<3)$('lamp'+i).style.opacity=1-cold;
   });
 }
 function mount(box,visibility=1){
   const p=photos[chosen],[x,y,w,h,angle]=box;
   const k=w/p.crop;
   print.style.width=px(w);print.style.height=px(h);
   print.style.transform='translate3d('+px(x-w/2)+','+px(y-h/2)+',0) rotate('+angle+'deg)';
   img.style.width=px(k*p.size[0]);img.style.height=px(k*p.size[1]);
   img.style.left=px(w/2-k*p.anchor[0]);img.style.top=px(h/2-k*p.anchor[1]);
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
    start.hidden=progress>=stops.town-.003;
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
    now=progress;
    if(reduce.matches){
      const options=['news',...chapters].map(id=>stops[id]);
      now=options.reduce((a,n)=>Math.abs(progress-a)<Math.abs(progress-n)?a:n);
      if(now===stops.news){town.style.display='none';start.inert=false;start.style.visibility='';start.style.opacity='1';start.style.transform='none';return false}
      town.style.display='block';
    }
    const enter=ramp(now,stops.news,2.66),out=ramp(now,2.316,2.568);
    start.style.opacity=1-out;start.style.visibility=out>.998?'hidden':'';
    start.style.transform='scale('+(1-.105*out)+')';
    start.inert=out>.28;town.inert=enter<.84;
    show($('hills'),ramp(now,2.319,2.555));
    const unit=names.reduce((a,id,i)=>a+clamp((now-stops[chapters[i]])/(stops[id]-stops[chapters[i]])),0);
    period=unit;
    if(unit>.04&&hover!==-1)spotlight(-1);
    const focus=ramp(unit,0,1),zoom=ramp(unit,0,4);
    ending=clamp((now-stops.shop)/(stops.end-stops.shop));
    const inhouse=ramp(now,2.38,2.635);
    cam=moveView(w,h,small);
    if(openRoom>=0){
       if(Math.abs(unit-openRoom-1)>.23)hideProof(true);else positionProof();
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
       f.button.style.left=px(x+z*844);
       f.button.style.top=px(center);
       const showMe=ramp(now,2.48+.04*i,2.64+.04*i)*(1-ramp(unit,.03,.44));
       f.button.style.opacity=showMe;
       f.button.style.translate=px((1-showMe)*22)+' 0';
       f.lit.inert=(i===3&&cover<.54&&Math.abs(i+1-unit)<.4)||ending>.05;
       const d=unit-1-i;
       const arrive=ramp(d,-.57,-.075);
       const leave=i===3?ramp(ending,.005,.13):ramp(d,.095,.48);
       const k=arrive*(1-leave);
       show(f.text,k);
       if(k<.0001)return;
       f.text.style.transform=small?'translateY('+px((1-arrive-leave)*17)+')':'translateY(calc(-50% + '+px((1-arrive-leave)*36)+'))';
       f.title.forEach((line,n)=>{
        const a=ramp(d,-.57+.062*n,-.072+.05*n);
        line.style.transform='translateY('+((1-a)*93-leave*24)+'%)';
       });
       f.reply.style.opacity=ramp(d,-.39,-.04);
    });
    if(now>=stops.town-.003||reduce.matches)mount(store);
    optics.paint(ending,cam);
    $('vellum').style.opacity=.044*enter;
    town.dataset.floor=chapters[Math.round(unit)+(ending>.16?1:0)];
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
    const row=document.createElement('div');row.className='commands';
    f.text.appendChild(row);row.append(f.foot);
    if(i===3)return;
    const btn=document.createElement('button');btn.className='example';btn.textContent=proofLabels[i];
    btn.setAttribute('aria-controls','readingGlass');btn.setAttribute('aria-expanded','false');
    btn.addEventListener('click',()=>read(i));
    f.example=btn;row.prepend(btn);
    f.lit.removeAttribute('data-go');
    f.lit.addEventListener('click',()=>{
       if(Math.abs(period-1-i)<.23)read(i);
       else go(names[i]);
    });
 });

 function target(key){
   if(key==='end')return $('ending');
   if(key==='town')return mainText.querySelector('button');
   const f=floors[names.indexOf(key)];return f?.example||f?.foot;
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
 return {update,bridge,key,target,measure:optics.measure};
}

// Both the lens and its pencil outline follow the existing page clock. Seek and
// reverse use the same geometry as normal scroll, including halfway round the rim.
function makeOptics({photos,ring,mix,ramp,show}){
 const id=s=>document.getElementById(s);
 const plane=id('optics'),field=id('focusField'),paper=id('dawn');
 const lens=id('shopLens'),picture=id('lensPhoto'),shine=id('lensShine'),glow=id('lensGlow');
 const outline=id('lensPencil'),stroke=id('lensGrain'),light=id('rimLight');
 const heading=id('ending'),word=id('opticalWord');
 const rows=[...heading.querySelectorAll('.inkLine')];
 const pos=(x,y)=>'translate3d('+x+'px,'+y+'px,0)';
 let w,h,photo,layout,previous=-1;

 function fitPhoto(){
   if(!photo||!layout)return;
   const [iw,ih]=photo.size,[ax,ay]=photo.anchor;
   const k=Math.max(w/iw,h/ih)*1.105;
   const left=Math.max(w-iw*k,Math.min(0,w*.71-ax*k));
   const top=Math.max(h-ih*k,Math.min(0,h*.5-ay*k));
   field.firstElementChild.style.transform=pos(left,top)+' scale('+k+')';
 }
 function select(index){
   photo=photos[index];
   for(const el of [picture,field.firstElementChild]){
     el.src=photo.img.src;
     [el.width,el.height]=photo.size;
   }
   fitPhoto();
 }
 // Read layout only on resize and font load. The final target is the actual
 // first word, independent of the position or scale applied to the headline.
 function measure(width,height){
   w=width;h=height;
   // Resizing while revisiting 01 can leave the entire district display:none.
   if(!heading.offsetWidth){layout=null;return}
   const widths=rows.map(el=>el.offsetWidth);
   const endX=(w-widths[0])/2+word.offsetWidth*.486;
   const endY=(h-heading.offsetHeight)/2+rows[0].offsetTop+rows[0].offsetHeight*.527;
   const radius=Math.min(w*.216,h*.382);
   const cx=w*.716;
   const left=w*(w/h<1.4?.054:.069);
   const initialScale=Math.min(.63,(cx-radius-left-w*.032)/widths[1]);
   layout={cx,radius,widths,left,initialScale,endX,endY,lineHeight:rows[0].offsetHeight,
     rx:word.offsetWidth*.585,ry:rows[0].offsetHeight*.565};
   fitPhoto();
 }
 function paint(t,cam){
   if(t===0&&previous===0)return;
   previous=t;
   plane.hidden=t===0;
   if(t===0){
     show(heading,0);placeFinish(0);return;
   }
   if(!layout)measure(cam.w,cam.h);
   const {cx,radius,widths,left,initialScale,endX,endY,rx,ry,lineHeight}=layout;
   const approach=ramp(t,.014,.282),turn=ramp(t,.012,.17);
   const focus=ramp(t,.069,.285),copy=ramp(t,.203,.307);
   const write=ramp(t,.361,.588),lift=ramp(t,.569,.718);
   const across=ramp(t,.594,.827),land=ramp(t,.729,.926);
   const unfold=ramp(t,.5,.72),compose=ramp(t,.61,.803);
   const settle=ramp(t,.668,.911);
   const lampX=cam.x+cam.z*484,lampY=cam.y+cam.z*1271;
   const midRadius=Math.min(h*.12,rx*.94);
   const x=mix(mix(lampX,cx,approach),endX,across);
   const y=mix(mix(mix(lampY,h*.5,approach),h*.227,lift),endY,land);
   const r=mix(mix(cam.z*42,radius,approach),midRadius,lift);
   const center=pos(x,y);
   plane.style.visibility='visible';
   show(field,ramp(t,.069,.217)*(1-ramp(t,.727,.773)));

   // The lamp is foreshortened on the wall. Turn it face-on before the
   // photo comes into focus. Its edge and the red stroke share a radius.
   show(lens,ramp(t,.007,.068)*(1-ramp(t,.58,.772)));
   lens.style.transform=center+' perspective(1500px) rotateY('+(-48*(1-turn))+'deg) scale('+r/260+')';
   const zoom=(1.19-.19*focus)*520/photo.crop;
   const [ax,ay]=photo.anchor;
   picture.style.transform=pos(260-ax*zoom,260-ay*zoom)+' scale('+zoom+')';
   picture.style.opacity=ramp(t,.054,.16);
   glow.style.opacity=1-ramp(t,.083,.214);
   shine.style.transform=pos(mix(-550,595,ramp(t,.144,.384)),0);

   // One continuous line is drawn on the bevel. The light follows the same
   // path as the fibres, including the short overlap at the closing point.
   stroke.setAttribute('stroke-dashoffset',1-write);
   const offset=(ring.length-1)*write;
   const i=Math.min(ring.length-2,Math.floor(offset));
   const tipX=mix(ring[i].x,ring[i+1].x,offset-i);
   const tipY=mix(ring[i].y,ring[i+1].y,offset-i);
   light.style.transform=pos(x+r*tipX/260,y+r*tipY/260)+' scale('+radius/315+')';
   show(light,ramp(t,.341,.386)*(1-ramp(t,.55,.603)));
   show(outline,ramp(t,.361,.378));
   const sx=mix(r*.987,rx,land)/260,sy=mix(r*.987,ry,land)/260;
   outline.style.transform=center+' rotate('+(-6*land)+'deg) scale('+sx+','+sy+')';

   // The same light edge changes the paper and the ink on both lines. The
   // stroke travels above the letters, then settles around 안경 as they align.
   const edge=unfold*(Math.hypot(cx,h*.5)+w*.09);
   const mask='radial-gradient(circle at '+cx+'px '+(h*.5)+'px,#000 '+Math.max(0,edge-.07*w)+'px,transparent '+(edge+.07*w)+'px)';
   paper.style.maskImage=unfold===1?'none':mask;
   show(paper,unfold>0?1:0);
   show(heading,copy);
   const centerY=h*.5+(1-copy)*h*.022+.066*h*Math.sin(Math.PI*ramp(t,.597,.917));
   const scale=mix(initialScale,1,settle);
   const kern=lineHeight*.103*(1-settle);
   word.style.left=kern+'px';
   rows.forEach((row,n)=>{
     const centerX=mix(left+(widths[n]/2-(n?0:kern))*initialScale,w/2,compose);
     const shiftY=(n?1:-1)*lineHeight*.5*(scale-1);
     row.style.transform=pos(centerX-w*.5,centerY-h*.5+shiftY)+' scale('+scale+')';
     const localX=(cx-centerX)/scale+widths[n]/2;
     const localY=(h*.5-centerY)/scale+(1-n)*lineHeight;
     row.style.setProperty('--center',localX+'px '+localY+'px');
     row.style.setProperty('--cut',edge/scale+'px');
   });
   placeFinish(ramp(t,.843,.983));
 }
 return {paint,select,measure};
}
