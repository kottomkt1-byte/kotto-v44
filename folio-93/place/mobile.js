/* V44 · 사진 선택에서 같은 동네의 네 층까지 */
(()=>{
'use strict';
gsap.registerPlugin(ScrollTrigger);
const id=s=>document.getElementById(s), all=s=>[...document.querySelectorAll(s)];
const stage=id('stage'),picker=id('picker'),prints=all('.print'),shots=all('.shot'),mounts=all('.mount'),caps=all('.caption');
const street=id('street'),phone=id('phone'),hand=id('hand'),drawing=id('drawing');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const photos=[
 {key:'entrance',label:'매장 외관',size:[1672,941],anchor:[1148,460],crop:846,
  detail:'빨간 문과 계단이 보여<br>처음 오는 고객도 입구를 찾기 쉽습니다.'},
 {key:'inside',label:'실내',size:[1254,1254],anchor:[627,627],crop:1180,
  detail:'상담 테이블과 진열장이 한눈에 보여<br>매장 분위기를 미리 살펴볼 수 있습니다.'},
 {key:'exam',label:'검안실',size:[1254,1254],anchor:[627,627],crop:1180,
  detail:'검안 장비와 의자가 함께 보여<br>시력 검사를 받는 공간을 미리 볼 수 있습니다.'}
];
shots.forEach((el,i)=>{
 const [w,h]=photos[i].size;
 const photo=el.querySelector('img');photo.width=w;photo.height=h;
 photos[i].img=photo;photos[i].frame=el;
});
const clamp=x=>Math.min(1,Math.max(0,x));
const s=(t,a,b)=>{const v=clamp((t-a)/(b-a));return v*v*(3-2*v)};
const mix=(x,y,k)=>x+(y-x)*k, pair=(p,q,k)=>[mix(p[0],q[0],k),mix(p[1],q[1],k)];
const deg=Math.PI/180;
const map=(m,[x,y])=>[m.a*x-m.b*y+m.x,m.b*x+m.a*y+m.y];
function pose(x,y,k=1,d=0,origin=[0,0]){
 const a=Math.cos(d*deg)*k,b=Math.sin(d*deg)*k;
 return {a,b,x:x-a*origin[0]+b*origin[1],y:y-b*origin[0]-a*origin[1]};
}
function place(el,m){el.style.transform='matrix('+[m.a,m.b,-m.b,m.a,m.x,m.y].join(',')+')'}
const rect=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
const polygon=pts=>'polygon('+pts.map(p=>p.map(v=>v.toFixed(2)+'px').join(' ')).join(',')+')';
const visible=(el,ok)=>{el.style.visibility=ok?'visible':'hidden'};
const phoneSlot=[[882,402],[1148,400],[1148,679],[882,680]];
const {grain,len,sample,random,ring}=createPlacePencil(true);

const cards=id('cards'),desk=id('desk'),artist=id('artist'),browse=id('browse'),editor=id('editor');
const rotIndex=i=>(i%3+3)%3,primary=()=>rotIndex(Math.round(clock.turn));
const clock={page:0,turn:0,q:0,press:0};
const stops={top:0,desk:1,day:1.4,night:1.99,news:2.52,town:3.14,naver:3.82,kakao:4.44,google:5.06,shop:5.68,lens:6.08,end:6.88};
// Extend the original 1031.46svh by 108svh, keeping the existing stops in place.
stops.map=stops.end*(1+108/1031.46);
const waypoints=Object.keys(stops);
const nearest=(page,ids=waypoints)=>ids.reduce((a,b)=>Math.abs(page-stops[a])<Math.abs(page-stops[b])?a:b);
let preview=-1,booted=false,settling=0;
const inAction=()=>mode==='drawing'||mode==='returning';
const lift=1.49,land=2.35,end=2.59;
let W,H,topPad,bottomPad,pw,layout,wide,hero,finalPhone,nightPhone,arrivalPrint;
let mode='intro',choice=-1,automatic=false,reverse=false,drag=null,turnTween,actor,travel,pressed=-1;
let controller,navKeys=false,refreshing=false,ignoreClick=0;
const state=v=>{mode=v;stage.dataset.state=v};
const setText=(key,msg)=>{id(key).textContent=msg};
function size(){
 // The building hides earlier scenes. Restore their layout for measurement
 // when a rotation occurs there and the reader later scrolls back.
 const prior=id('prior'),wasHidden=prior.hidden;
 if(wasHidden)prior.hidden=false;
 wide=innerWidth/innerHeight>1.23&&innerHeight<=560;
 stage.classList.toggle('wide',wide);
 W=stage.clientWidth;H=stage.clientHeight;topPad=id('safe').offsetTop;
 bottomPad=Math.max(0,H-topPad-id('safe').offsetHeight);
 const h=H-topPad-bottomPad;
 stage.style.setProperty('--h',h/100+'px');stage.style.setProperty('--w',W/100+'px');
 const head=topPad+Math.max(wide?56:61,h*(wide?.16:.074));
 const top=wide?topPad+46:head+editor.offsetHeight+Math.max(12,h*.023);
 const space=H-bottomPad-top-Math.max(wide?10:16,h*.041);
 const center=wide?.708*W:.50*W;
 pw=Math.min(wide?.32*W:Math.min(.709*W,W-112),space/2.05);
 const small=Math.min(pw*.605,wide?.189*W:W*.399);
 const gap=Math.min(h*.037,Math.max(7,(space-1.16*(pw+small))*.46));
 const extra=space-1.16*(pw+small)-gap;
 const py=top+extra*.42+pw*.50;
 const my=py+.66*pw+gap+small*.5;
 const off=Math.min(small*.585,(wide?.24*W:W*.465)-small*.5);
 layout=[
  {x:center,y:py,w:pw,d:-2.65},
  {x:center+off,y:my+small*.02,w:small,d:4.8},
  {x:center-off,y:my-small*.02,w:small,d:-5.2}
 ];
 const arrowX=pw*.5+Math.min(38,(W-pw)*.235);
 const vars={main:pw,arrow:py,box:Math.max(24,center-arrowX),rightBox:Math.max(24,W-center-arrowX),
   copy:topPad+Math.max(54,h*(wide?.185:.08)),header:head,bottom:Math.max(bottomPad+3,12,h*.025)};
 Object.entries(vars).forEach(([k,v])=>stage.style.setProperty('--'+k,v+'px'));
 // Measure once per resize. The 01 and 02 actions must clear the tilted
 // rim even if the browser bars change height or a fallback font wraps.
 const opening=id('opening'),arrival=id('arrival'),lines=id('nightLines');
 const firstBottom=opening.offsetTop+opening.offsetHeight;
 const printWidth=Math.min(W*(wide?.335:.822),h*(wide?.565:.478));
 const printTop=wide?topPad+47:arrival.offsetTop+arrival.offsetHeight+18;
 arrivalPrint={w:printWidth,y:Math.max(H*(wide?.412:.567),printTop+printWidth*.52)};
 const listing=id('listing'),details=listing.querySelector('.copy');
 const dayTop=details.offsetTop+details.offsetHeight+11;
 const dayBottom=listing.querySelector('.evening').offsetTop-9;
 const nightBottom=id('afterHours').offsetTop+lines.offsetTop+Math.max(id('late').offsetHeight,id('later').offsetHeight);
 if(wasHidden)prior.hidden=true;
 const hk=wide?Math.min((h-58)/626,W*.00197):Math.min(h*.00086,W*.00198);
 const fk=wide?hk:Math.min(H*.00089,W*.00216,(dayBottom-dayTop)/624);
 const wideY=topPad+Math.max(h*.57,48+hk*370);
 hero={x:W*(wide?.69:.402),y:wide?wideY:Math.max(topPad+.702*h,H-hk*366,firstBottom+10+hk*372),k:hk,d:-2.1};
 const dayY=Math.min(dayBottom-259*fk,Math.max(dayTop+365*fk,H-394*fk));
 finalPhone={x:W*(wide?.69:.442),y:wide?wideY:dayY,k:fk,d:0};
 const rim=wide?topPad+48:Math.max(nightBottom+10,topPad+h*.378);
 const nk=wide?Math.min((h-55)/620,W*.00165):Math.min(h*.000965,W*.00236,(H-bottomPad-rim)/624);
 nightPhone={k:nk,y:wide?Math.max(topPad+h*.596,rim+nk*365):Math.max(H-nk*397,rim+nk*365)};
 const pad=wide?12+Math.max(id('safe').offsetLeft,W-id('safe').offsetLeft-id('safe').offsetWidth):0;
 district.resize({W,H,top:topPad,bottom:bottomPad,wide,pad});
}
function photo(i,x,y,width,angle,slot=0,alpha=1){
 const src=photos[i],k=width/src.crop;
 place(src.img,pose(x,y,k,angle,src.anchor));
 const mat=pose(x,y,width/266,angle);
 const pts=rect(266,266).map((r,n)=>map(mat,[r[0],mix(r[1],phoneSlot[n][1]-541,slot)]));
 shots[i].style.clipPath=polygon(pts);
 shots[i].style.opacity=alpha;
}
function card(i,progress,phase){
 // A finger moves the large print to one of the two smaller positions.
 // Dragging back reverses exactly the same arc, even before release.
 const part=phase-Math.floor(phase),index=rotIndex(i-Math.floor(phase));
 const a=layout[index],b=layout[rotIndex(index-1)],arc=Math.sin(Math.PI*part);
 const mixKey=k=>mix(a[k],b[k],part);
 const row=index===2;
 const push=(pressed===i?clock.press:0);
 const v={x:mixKey('x')+(row?0:index===0?-1:1)*arc*pw*.219,
    y:mixKey('y')+arc*pw*(row?.071:-.228)+push*2,
    w:mixKey('w')*(1-.035*push)*(row?1:1-.154*arc),d:mixKey('d')+(row?2:index===0?-6:5)*arc};
 if(progress<1&&i===0){
   v.x=mix(layout[0].x,v.x,progress);
   v.y=mix(arrivalPrint.y,v.y,progress);
   v.w=mix(arrivalPrint.w,v.w,progress);
   v.d=mix(1.8,v.d,progress);
 }else if(progress<1){
   v.y+=(1-progress)*H*.24;
   v.x+=(1-progress)*(i===1?1:-1)*W*.125;
   v.d+=(1-progress)*(i===1?13:-16);
 }
 return v;
}
function circle(q,c){
 const enter=s(q,0,.25),ink=s(q,.25,1.17),out=s(q,1.19,lift);
 const mat=pose(c.x,c.y,c.w*.92/500,c.d);
 place(drawing,mat);
 const offset=reverse?0:(1-ink)*len;
 grain.setAttribute('stroke-dashoffset',offset);
 drawing.style.opacity=reverse?s(q,lift,lift+.23):1;
 const writing=q>0&&out<1&&!reverse&&!reduce.matches;
 visible(hand,writing);
 if(!writing)return;
 const point=sample(ink);
 const [x,y]=map(mat,[point.x,point.y]);
 const rise=1-enter+out;
 const k=(c.w*.00152)*(1+.09*rise);
 const angle=20-.023*point.x-.018*point.y+1.6*Math.sin(ink*Math.PI*2)+rise*8;
 place(hand,pose(x+rise*W*.85,y+rise*H*.28,k,angle,[47,337]));
}
function block(el,opacity,dy=0,active=true){
 visible(el,opacity>.001);
 el.style.opacity=opacity;
 if(el.classList.contains('copy'))el.style.transform='translateY('+dy.toFixed(2)+'px)';
 el.inert=!active||opacity<.80;
}
const fibers=id('fibers'),guide=id('underlineGuide'),run=guide.getTotalLength();
for(let i=0;i<12;i++){
 const el=document.createElementNS('http://www.w3.org/2000/svg','path');
 let d='';
 for(let j=0;j<=220;j++){
   const p=guide.getPointAtLength(run*j/220);
   d+=(j?'L':'M')+(p.x+random()*1.3).toFixed(1)+' '+(p.y+(i-5)*.61*Math.sin(.21+2.95*j/220)+(random()-.5)*2.1).toFixed(1);
 }
 el.setAttribute('d',d);el.setAttribute('pathLength',1);
 el.setAttribute('stroke-width',1.1+random()*.62);
 el.setAttribute('stroke',['#f94030','#ff6749','#ff4939'][i%3]);
 el.setAttribute('opacity',.44+random()*.41);
 fibers.appendChild(el);
}
fibers.setAttribute('stroke-dasharray','1 1');

const district=createTown({photos,stops,go,reduce,stopTravel,jump,ring});
const thumbs=all('#album button'),tabs=all('#tabs button');
thumbs.forEach((el,i)=>{
 el.querySelector('img').src=photos[i].img.src;
 el.addEventListener('click',()=>{preview=i;paint();setText('status',photos[i].label+' 사진을 보고 있습니다.')});
});
id('story').querySelector('img').src=photos[2].img.src;
id('save').onclick=()=>{
 const saved=id('save').getAttribute('aria-pressed')!=='true';
 id('save').setAttribute('aria-pressed',String(saved));
 id('save').querySelector('span').textContent=saved?'저장됨':'저장';
 setText('status',saved?'안경원을 저장했습니다.':'저장을 취소했습니다.');
};
function adopt(i,asDefault=false){
 turnTween?.kill();turnTween=null;
 choice=i;automatic=asDefault;
 if(!automatic)clock.turn=i;
 stage.dataset.selected=photos[i].key;setText('choiceName',photos[i].label);id('reason').innerHTML=photos[i].detail;
 setText('coverLabel',automatic?'플레이스 기본 사진':'플레이스 대표 사진');
 prints.forEach((el,n)=>el.setAttribute('aria-pressed',String(!automatic&&n===i)));
}
let eveningOn=false;
function nightOff(){
 if(!eveningOn)return;
 eveningOn=false;preview=-1;id('dusk').style.opacity=0;
 id('grip').style.filter='';id('toolbar').style.opacity=1;
 block(id('nightUi'),0);block(id('afterHours'),0);id('homeBar').style.opacity=0;
 prints.forEach(el=>el.style.visibility='');
 id('streetView').style.visibility='';
}
function night(raw){
 const p=reduce.matches?stops[nearest(raw,['day','night','news'])]:raw;
 const dark=s(p,1.42,1.82),opened=s(p,1.53,1.93),reading=s(p,2.05,2.45);
 const n=preview<0?choice:preview;
 const h=H-topPad-bottomPad;
 if(!eveningOn){
    [desk,picker,artist,id('opening'),id('arrival'),id('hand')].forEach(el=>{el.style.visibility='hidden';el.inert=true});
    picker.querySelectorAll('.back,.print,#editor,#browse').forEach(el=>el.style.visibility='hidden');
    id('artist').style.opacity=0;visible(id('streetView'),true);
    id('route').setAttribute('stroke-dashoffset',0);id('origin').style.opacity=1;
    eveningOn=true;
 }
 // Only the selected image stays in the physical display.
 const streetScale=wide?Math.max(W/1672,H/941):Math.max(W/863,H/1823);
 place(street,wide?pose(W*.5,H*.5,streetScale,0,[836,470.5]):pose(W*.5,H*.373,streetScale*(1+.055*dark),0,[431.5,680]));
 id('dusk').style.opacity=dark;
 id('grip').style.filter='brightness('+(1-.31*dark)+') saturate('+(1-.18*dark)+')';
 id('toolbar').style.opacity=1-s(opened,0,.18);
 const k=mix(finalPhone.k,nightPhone.k,dark);
 const x=mix(finalPhone.x,W*(wide?.718:.469),dark);
 const y=mix(finalPhone.y,nightPhone.y,dark);
 const theta=-1.03*dark+1.36*reading;
 const mat=pose(x,y,k,theta,[1015,541]);
 place(phone,mat);
 const btm=mix(490,354,opened)-217*reading,top=mix(211,151,opened)-119*reading;
 const vis=s(opened,.1,.68);
 block(id('listing'),1-s(p,1.405,1.596),0,mode==='result');
 block(id('afterHours'),s(p,1.545,1.79),h*.026*(1-dark));
 block(id('late'),1-s(reading,.13,.48));block(id('later'),s(reading,.48,.88));
 fibers.setAttribute('stroke-dashoffset',1-s(p,1.676,1.95));
 block(id('nightUi'),vis);id('homeBar').style.opacity=vis;
 id('query').style.transform='translateY('+(-reading*112)+'px)';
 id('business').style.transform='translateY('+(btm-1)+'px)';
 const slide=s(reading,.08,.89);
 id('album').style.transform='translateX('+(-slide*100)+'%)';
 id('story').style.transform='translateX('+((1-slide)*100)+'%)';
 id('album').inert=slide>.48;id('story').inert=slide<=.48;
 id('tabs').querySelector('i').style.transform='translateX('+slide*100+'%)';
 tabs.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===Math.round(slide))));
 thumbs.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===n)));
 const time=reading>.49?'16':'14';
 id('signal').querySelector('b').textContent='22:'+time;
 setPlaceTime(time);
 for(let i=0;i<3;i++){
    visible(mounts[i],n===i);prints[i].style.opacity=0;
    if(n!==i)continue;
    const [cx,cy]=map(mat,[1015,190+(top+btm)*.5]);
    place(photos[i].img,pose(cx,cy,k*266/photos[i].crop,theta,photos[i].anchor));
    shots[i].style.clipPath=polygon([[882,190+top],[1148,190+top],[1148,190+btm],[882,190+btm]].map(v=>map(mat,v)));
    shots[i].style.opacity=1;
    if(raw>stops.news)district.transfer([cx,cy,266*k,(btm-top)*k,theta],n);
 }
}

function paint(){
 stage.classList.toggle('atStart',clock.page<.095);
 stage.classList.toggle('atFinish',clock.page>stops.end-.065);
 if(!W||refreshing)return;
 const p=clock.page;
 let t=Math.min(p,1),q=clock.q;
 if(reduce.matches) t=p<.48?0:1;
 // Browsing enlarges a print. Only a tap chooses the cover.
 if(p>stops.news&&district.paint(p,Math.max(0,choice))){state('town');return}
 if(p<=stops.news)district.exit();
 if(p>=stops.day&&!inAction()){
    if(choice<0)adopt(0,true);
    q=end;
    if(p>stops.day+.001) {state(p>2.24?'news':p>1.65?'night':'result');night(p);return}
    state('result');
 }
 nightOff();
 if(!inAction()){
   if(p<=1.075&&choice>=0){reset();q=clock.q}
   if(p>1.075&&p<stops.day){
     if(choice<0)adopt(0,true);
     state('transfer');reverse=false;
     const start=automatic&&Math.abs(clock.turn-3*Math.round(clock.turn/3))>.01?1.19:1.075;
     q=reduce.matches?(p>1.22?end:0):p<start?0:mix(lift,end,s(p,start,stops.day));
   }
 }
 if(p<=1.075&&choice<0&&mode!=='intro'&&mode!=='choose')state('choose');
 if(choice<0){
   const ready=t>=.796;
   if(!ready&&mode==='choose'){
     cancelGesture();turnTween?.kill();clock.turn=Math.round(clock.turn);
   }
   if(t<.7)clock.turn=0;
   if(ready!==(mode==='choose'))state(ready?'choose':'intro');
 }
 const ready=mode==='choose';
 // One photograph is shared by the screen and the print. During the
 // change of scene the world moves under the photo, never through it.
 const spread=s(t,.595,.811),rise=s(t,.038,.335);
 const fromSlot=s(t,.269,.426);
 const leave=s(q,lift,1.97),go=s(q,lift,land),finish=s(q,2.17,end);
 const isEnd=q>=lift;
 const camera=isEnd?go:1-rise;
 const bgZoom=1+.083*(1-camera);
 const bgScale=(wide?Math.max(W/1672,H/941):Math.max(W/863,H/1823))*bgZoom;
 place(street,wide?pose(W*.5,H*.50,bgScale,0,[836,470.5]):
   pose(W*.5,H*.373,bgScale,0,[431.5,680]));
 const v=isEnd?layout[0]:card(0,0,0);
 const dock=isEnd?finalPhone:hero;
 const blend=isEnd?go:1-rise;
 const hover=isEnd?Math.sin(Math.PI*go):Math.sin(Math.PI*rise);
 const flyX=mix(v.x,dock.x,blend)+hover*(isEnd?pw*.082:-pw*.04);
 const flyY=mix(v.y,dock.y,blend)-hover*(isEnd?H*.044:H*.021);
 const flyAngle=mix(v.d,dock.d,blend)+(isEnd?3.4:-1.25)*hover;
 const flySize=mix(v.w*.92,dock.k*266,blend)*(1+(isEnd?.16:.05)*hover);
 const attach=isEnd?s(q,1.69,2.27):1-fromSlot;
 // The phone catches the print by its centre. The same matrix controls
 // the physical handset, the SVG display and the bounds of the photo.
 const push=isEnd?1-s(q,1.614,2.024):s(t,.3,.427);
 const phoneK=flySize/266*(1-.133*push);
 const phoneY=flyY+H*push*.18;
 place(phone,pose(flyX+push*W*.042,phoneY,phoneK,flyAngle+push*4,[1015,541]));
 const route=isEnd?1:s(t,.002,.174);
 id('route').setAttribute('stroke-dashoffset',1-route);
 id('origin').style.opacity=route;
 const cover=isEnd?1-s(q,1.66,2.06):s(t,.242,.413);
 visible(id('streetView'),cover<1);
 // Reveal the paper desk from beneath the print. The opaque cut stops
 // the previous phone, icons and street from bleeding through the paper.
 visible(desk,cover>0);
 if(cover>0&&cover<1){
   const panel=pose(flyX,flyY,1,flyAngle);
   const corners=rect(flySize*.96,flySize*.96).map(p=>map(panel,p));
   const full=[[-10,-16],[W+10,-16],[W+10,H+16],[-10,H+16]];
   desk.style.clipPath=polygon(corners.map((point,i)=>pair(point,full[i],cover)));
 }else desk.style.clipPath='none';
 const table=isEnd?leave:1-s(t,.239,.53);
 id('foldout').style.transform='translate3d('+(-table*32)+'%,'+(table*20)+'%,0) rotate('+(-12-table*6+spread*2)+'deg)';
 id('dapple').style.transform='translate3d('+(4*table)+'%,'+(-table*6)+'%,0)';
 const faded=s(t,.012,.17);
 block(id('opening'),1-faded,-H*.075*faded);
 block(id('arrival'),s(t,.363,.469)*(1-s(t,.558,.652)),H*(.042*(1-rise)-.065*spread));
 const title=s(t,.668,.803)*(1-s(q,1.37,1.72));
 block(editor,title,H*(.05*(1-spread)-.036*leave));
 block(picker.querySelector('.back'),title*(1-s(q,0,.21)),0,ready);
 const restore=automatic?(reduce.matches?1:s(p,1.075,1.19)):0;
 const phase=(clock.turn-3*Math.round(clock.turn/3))*s(t,.68,.794)*(1-restore);
 const exchanging=Math.abs(Math.sin(Math.PI*phase));
 block(browse,s(t,.753,.825)*(1-s(q,0,.21))*(1-s(exchanging,0,.44)),0,ready);
 block(id('listing'),finish,0,mode==='result');
 const resultText=id('listing').querySelector('.copy');
 resultText.style.transform='translateY('+(H*.024*(1-finish))+'px)';
 visible(picker,true);picker.inert=!ready;
 picker.setAttribute('aria-hidden',String(!ready));
 const front=rotIndex(Math.round(phase));
 stage.dataset.front=photos[front].key;
 let selected;
 for(let i=0;i<3;i++){
   const chosen=choice===i;
   const reveal=!i?1:s(t,i===1?.64:.611,i===1?.807:.789);
   const remaining=1-s(q,1.65,1.87);
   const active=reveal>0&&(remaining>0||chosen);
   visible(mounts[i],active);if(!active)continue;
   const c=card(i,spread,phase);
   if(leave&&!chosen){
     c.y+=H*.39*leave;
     c.x+=Math.sign(c.x-layout[0].x)*pw*.18*leave;
     c.d+=Math.sign(c.d)*leave*6;
   }
   const travelling=(isEnd&&chosen)||(!isEnd&&i===0&&t<.473);
   if(travelling){
     if(isEnd){
       // The white frame stays behind with the red mark. It fades
       // before the moving photograph can uncover an empty rectangle.
       c.y+=leave*pw*.028;c.w*=1-.06*leave;
     }else{
       c.x=flyX;c.y=flyY;c.d=flyAngle;c.w=flySize/.92;
     }
   }
   mounts[i].style.zIndex=chosen?4:i===front?3:rotIndex(i-Math.floor(phase))===2?1:2;
   const alpha=reveal*(choice>=0&&!chosen&&!automatic?1-.17*s(q,0,.22):1);
   const matte=chosen?1-s(q,1.49,1.703):(i===0?s(t,.284,.422):reveal)*remaining;
   place(prints[i],pose(c.x,c.y,c.w/pw,c.d,[pw*.5,pw*.5]));
   prints[i].style.opacity=matte;
   if(i===0)prints[i].classList.toggle('narrow',c.w<110);
   const labelSize=Math.min(c.w*.166,16,Math.max(13.5,pw*.056));
   caps[i].style.fontSize=Math.max(pw*.074,labelSize*pw/c.w).toFixed(1)+'px';
   if(chosen)selected=c;
   const shadow=travelling?(isEnd?hover:.55*Math.sin(fromSlot*Math.PI)):0;
   mounts[i].style.filter=shadow>.005?'drop-shadow(0 '+(shadow*H*.011)+'px '+(shadow*H*.012)+'px rgba(39,15,0,'+shadow*.28+'))':'';
   if(travelling)photo(i,flyX,flyY,flySize,flyAngle,attach);
   else photo(i,c.x,c.y,c.w*.92,c.d,0,alpha*remaining);
 }
 const marking=choice>=0&&!automatic&&q>0&&q<1.696;
 visible(artist,marking);
 artist.style.opacity=1-s(q,lift,1.696);
 if(marking)circle(q,selected);else visible(hand,false);
}

function stopTravel(){travel?.kill();travel=null;district.free();clearTimeout(settling)}
function settle(value,seconds,onDone){
 turnTween?.kill();
 const complete=()=>{
   clock.turn=rotIndex(Math.round(value));
   turnTween=null;paint();
   if(onDone)onDone();
   else setText('status',photos[primary()].label+' 사진을 크게 보고 있습니다.');
 };
 if(reduce.matches||Math.abs(clock.turn-value)<.001)return complete();
 turnTween=gsap.to(clock,{turn:value,duration:seconds,ease:'power2.out',onUpdate:paint,onComplete:complete});
}
function browseBy(dir,keys=false){
 if(mode!=='choose'||drag)return;
 settle(Math.round(clock.turn)+dir,.39,()=>{setText('status',photos[primary()].label+' 사진을 크게 보고 있습니다.');
   if(keys)prints[primary()].focus({preventScroll:true})});
}
function reset(){
 actor?.kill();turnTween?.kill();actor=null;turnTween=null;choice=-1;reverse=false;automatic=false;
 clock.q=0;clock.turn=Math.round(clock.turn);clock.press=0;
 prints.forEach(btn=>btn.setAttribute('aria-pressed','false'));
 setText('status','');stage.removeAttribute('data-selected');state('choose');
}
function rewind(top=false){
 if(mode!=='result')return;
 if(automatic)clock.turn=0;
 const done=()=>{
   reset();jump(stops.desk);
   if(top)go("top");
   else if(navKeys)prints[primary()].focus({preventScroll:true});
 };
 if(reduce.matches){done();return}
 reverse=true;state('returning');
 actor=gsap.to(clock,{q:lift,duration:.69,ease:'none',onUpdate:paint,onComplete:done});
}
function pick(i){
 if(mode!=='choose'||drag)return;
 stopTravel();
 gsap.killTweensOf(clock,'press');
 const from=clock.turn,aim=i+3*Math.round((from-i)/3);
 const promote=Math.abs(aim-from)>.01;
 adopt(i);clock.turn=from;clock.q=0;pressed=i;
 state('drawing');jump(stops.day);
 const selected=()=>{
   finishMotion();paint();
   setText('status',photos[i].label+' 사진이 휴대폰에 표시되었습니다.');
   if(navKeys)id('listing').querySelector('.evening').focus({preventScroll:true});
 };
 if(reduce.matches){selected();return}
 // The pencil enters as the smaller print comes forward. Its tip touches
 // down only after that print is centred and has stopped rotating.
 actor=gsap.timeline({defaults:{ease:'none'},onUpdate:paint,onComplete:selected})
  .addLabel('press',0)
  .to(clock,{press:0,duration:.15,ease:'power2.out'},'press')
  .to(clock,{turn:aim,duration:promote?.30:0,ease:'power2.inOut'},'press')
  .addLabel('approach',promote?.10:0).to(clock,{q:.25,duration:.205},'approach')
  .addLabel('circle').to(clock,{q:1.19,duration:.70})
  .addLabel('release').to(clock,{q:lift,duration:.205})
  .addLabel('transfer').to(clock,{q:land,duration:.635})
  .addLabel('land').to(clock,{q:end,duration:.155});
}
function finishMotion(){
 actor?.kill();turnTween?.kill();actor=turnTween=null;
 reverse=false;pressed=-1;clock.press=0;clock.q=end;clock.turn=Math.max(0,choice);
 state('result');
}
// Vertical movement belongs to the browser. We capture only horizontal drags.
// Keep programmatic and keyboard activation available on the actual buttons.
function releasePress(){
 prints[pressed]?.classList.remove('pressing');
 gsap.killTweensOf(clock,'press');
 if(!clock.press){pressed=-1;return}
 gsap.to(clock,{press:0,duration:reduce.matches?0:.11,onUpdate:paint});
}
function cancelGesture(){
 if(!drag)return;
 const prev=drag;drag=null;releasePress();
 if(cards.hasPointerCapture(prev.id))cards.releasePointerCapture(prev.id);
 if(prev.axis==='x'&&mode==='choose')settle(Math.round(prev.origin),.22);
}
cards.addEventListener('pointerdown',e=>{
 if(mode!=='choose'||e.button!==0)return;
 if(!e.isPrimary){cancelGesture();return}
 const button=e.target.closest('.print');
 pressed=prints.indexOf(button);
 button?.classList.add('pressing');
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,origin:clock.turn,axis:null,time:e.timeStamp};
 if(pressed!==-1&&!reduce.matches)
  gsap.to(clock,{press:1,duration:.09,ease:'power1.out',overwrite:'auto',onUpdate:paint});
});
cards.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>=8){
   drag.axis=Math.abs(dx)>Math.abs(dy)*1.15?'x':'y';
   releasePress();
   if(drag.axis==='x'){
     turnTween?.kill();drag.origin=clock.turn;
     cards.setPointerCapture(e.pointerId);
   }
 }
 if(drag.axis==='x'&&!reduce.matches){
   const turn=Math.max(-1,Math.min(1,-dx/(pw*.87)));
   clock.turn=drag.origin+turn;paint();
 }
});
addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const g=drag;drag=null;releasePress();
 const dx=g.x-e.clientX,dy=g.y-e.clientY;
 const moved=Math.abs(dx)>10||Math.abs(dy)>10||g.axis;
 if(moved)ignoreClick=performance.now()+370;
 if(g.axis==='x'||(!g.axis&&Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>10)){
   const commit=Math.abs(dx)>Math.min(52,pw*.24)||(Math.abs(dx)>19&&Math.abs(dx)/(e.timeStamp-g.time)>.43);
   settle(Math.round(g.origin)+(commit?Math.sign(dx):0),.295);
 }
});
cards.addEventListener('pointercancel',cancelGesture);
addEventListener('blur',cancelGesture);
prints.forEach((el,i)=>{
 el.addEventListener('click',e=>{
   if(e.detail&&performance.now()<ignoreClick)return;
   pick(i);
 });
});
id('prev').addEventListener('click',()=>browseBy(-1));
id('next').addEventListener('click',()=>browseBy(1));
id('again').addEventListener('click',()=>rewind());
// Vertical position always comes from native scrolling. The pencil, lift and
// sample paper run on separate clocks and never intercept a vertical pan.
function jump(page){
 refreshing=true;
 scrollTo(0,Math.round(controller.end*page/stops.map));
 ScrollTrigger.update();controller.getTween()?.progress?.(1);
 timeline.progress(page/stops.map);clock.page=page;refreshing=false;paint();
}
function go(name,instant=false){
 if(!booted||inAction()||!Object.hasOwn(stops,name))return;
 stopTravel();
 if(name==='desk'&&choice>=0)clock.turn=choice;
 const target=stops[name];
 const previous=clock.page;
 const done=()=>{
   travel=null;district.free();jump(target);
   if(navKeys){
     const el=name==='desk'?prints[primary()]:name==='top'?id('opening').querySelector('button'):
       name==='night'?id('late').querySelector('button'):name==='news'?id('later').querySelector('button'):district.control(name);
     el?.focus({preventScroll:true});
   }
 };
 if(reduce.matches||instant||Math.abs(previous-target)<.014)return done();
 const isCut=(name==='desk'||name==='top')&&previous>2.25;
 if(isCut){
    // Return directly to the prints with the last choice on top.
    travel=gsap.timeline({onComplete:done,onInterrupt:()=>stage.style.opacity=1})
      .to(stage,{opacity:0,duration:.18,ease:'power1.in'}).call(()=>jump(target))
      .to(stage,{opacity:1,duration:.23,ease:'power1.out'});
    return;
 }
 const pc={page:previous};
 district.plan(previous,name);
 const limit=name==='town'&&previous>stops.shop+.1?1.42:target>=stops.town?1.07:1.75;
 const throughLens=Math.min(previous,target)>=stops.shop-.07;
 const distance=Math.abs(target-previous);
 const throughMap=Math.min(previous,target)>=stops.end-.025;
 const duration=throughMap?Math.max(.28,3.65*distance/(stops.map-stops.end)):
   throughLens?Math.max(.28,4.35*distance/(stops.end-stops.shop)):
   Math.min(limit,Math.max(.44,Math.sqrt(distance)*1.055));
 travel=gsap.to(pc,{page:target,duration,ease:throughLens?'none':'power2.inOut',onUpdate:()=>jump(pc.page),onComplete:done});
}
all('[data-go]').forEach(el=>el.addEventListener('click',()=>{
 const key=el.dataset.go;
 if(mode==='result'&&key==='desk')rewind();
 else go(key);
}));
addEventListener('keydown',e=>{
 if(document.getElementById('placeNav').open)return;
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 navKeys=true;
 if(district.key(e))return;
 if(e.key==='Escape'){
    if(mode==='result')rewind();
    else if(mode==='night'||mode==='news')go(mode==='news'?'night':'desk');
    else if(mode==='town')go(clock.page>stops.town+.11?'town':'news');
    return;
 }
 if(mode==='choose'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
   e.preventDefault();browseBy(e.key==='ArrowLeft'?-1:1,true);
 }
 if(['Home','End','PageUp','PageDown','ArrowUp','ArrowDown',' '].includes(e.key))stopTravel();
});
addEventListener('pointerdown',()=>{stopTravel();navKeys=false;ignoreClick=0},{passive:true,capture:true});
addEventListener('wheel',stopTravel,{passive:true});
let touches=0,panStart=null;
addEventListener('touchstart',e=>{
 touches=e.touches.length;clearTimeout(settling);
 panStart=touches===1&&!district.busy()&&clock.page>stops.night-.09?clock.page:null;
},{passive:true});
function gentleSettle(){
 clearTimeout(settling);
 if(!booted||inAction()||travel||reduce.matches||touches||refreshing||district.busy())return;
 // Settle only when a release leaves the reader between two scenes.
 settling=setTimeout(()=>{
    if(travel||inAction()||touches||refreshing||district.busy()||reduce.matches)return;
    const p=clock.page;
    if(p<stops.desk-.113)return;
    // Let the reader pause in the lens or reverse a partial pencil stroke.
    // Only settle the short, static tail so the final actions are available.
    if(p>stops.shop){
       panStart=null;
       if(p>stops.end-.102&&p<stops.end-.015)go('end');
       return;
    }
    let name=nearest(p);
    // Native momentum can cover several floors. Give only the first
    // quarter of a deliberate, slow swipe a shorter activation threshold.
    if(panStart!==null){
       const home=nearest(panStart),motion=p-panStart;
       const step=waypoints[waypoints.indexOf(home)+Math.sign(motion)];
       if(name===home&&step&&Math.abs(motion)>=.225*Math.abs(stops[step]-stops[home]))name=step;
       panStart=null;
    }
    const delta=Math.abs(stops[name]-p);
    if(delta>(p>stops.news-.09?.053:.104)||(p>1.07&&p<1.34))go(name);
 },167);
}
for(const e of ['touchend','touchcancel'])addEventListener(e,ev=>{touches=ev.touches.length;gentleSettle()},{passive:true});
addEventListener('scroll',gentleSettle,{passive:true});
addEventListener('wheel',()=>{panStart=null},{passive:true});
let resizeFrame,resizeFrom=null;
const timeline=gsap.timeline({paused:true,onUpdate:()=>{
 if(refreshing||!booted||travel||district.busy()||resizeFrom!==null)return;
 if(inAction()&&Math.abs(clock.page-stops.day)>.045)finishMotion();
 paint();
}});
Object.entries(stops).forEach(([key,v])=>timeline.addLabel(key,v));
timeline.to(clock,{page:stops.map,duration:stops.map,ease:'none'},0);
ScrollTrigger.config({autoRefreshEvents:'none',ignoreMobileResize:true});
size();
controller=ScrollTrigger.create({trigger:'#reel',start:'top top',end:'bottom bottom',
 animation:timeline,scrub:reduce.matches?true:.105,invalidateOnRefresh:false});
function startPage(){
 const key=location.hash.slice(1)||document.body.dataset.start||'top';
 return key==='choose'?1:typeof stops[key]==='number'?stops[key]:0;
}
function refresh(page){
 refreshing=true;size();controller.refresh();refreshing=false;
 jump(page);
}
async function boot(){
 await document.fonts.ready;
 if(booted)return;
 const restored=returnPhoto(photos);
 if(restored>=0)adopt(restored);
 booted=true;refresh(startPage());stage.classList.add('ready');
 startMapPreview({go,jump,stops,reduce});
}
function resized(){
 if(!booted)return;
 // Capture the reading position before the shorter scroll range clamps
 // scrollY and triggers ScrollTrigger's own orientation refresh.
 resizeFrom??=clock.page;
 cancelAnimationFrame(resizeFrame);
 resizeFrame=requestAnimationFrame(()=>{
   const oldW=W,oldH=H,page=resizeFrom;
   resizeFrom=null;
   const rotate=Math.abs(stage.clientWidth-oldW)>2||Math.abs(stage.clientHeight-oldH)>Math.max(145,.27*oldH);
   if(rotate){stopTravel();cancelGesture();district.cancel()}
   // The scroll runway uses svh and remains stable when browser chrome
   // retracts. Updating the stage must not interrupt a touch in progress.
   if(rotate)refresh(page);else{size();paint()}
 });
}
addEventListener('resize',resized);
addEventListener('orientationchange',resized);
addEventListener('pageshow',e=>{if(e.persisted)resized()});
reduce.addEventListener('change',()=>{
 stopTravel();cancelGesture();district.cancel();
 if(inAction())finishMotion();
 controller.scrubDuration(reduce.matches?0:.105);
 refresh(stops[nearest(clock.page)]);
});
addEventListener('hashchange',()=>{stopTravel();cancelGesture();if(inAction())finishMotion();district.cancel();jump(startPage())});
if(document.readyState==='complete')boot();else addEventListener('load',boot,{once:true});
})();
