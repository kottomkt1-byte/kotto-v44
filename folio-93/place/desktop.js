/* V44 · 안경원은 문을 닫아도
 * One scroll timeline for the street, prints, evening and article.
 * The pencil has its own clock. Scrolling past uses a neutral cover.
 */
(()=>{
'use strict';
gsap.registerPlugin(ScrollTrigger);
const id=s=>document.getElementById(s), all=s=>[...document.querySelectorAll(s)];
const stage=id('stage'),picker=id('picker'),prints=all('.print'),shots=all('.shot');
const street=id('street'),phone=id('phone'),surface=id('surface'),hand=id('hand'),drawing=id('drawing');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-width:740px),(max-aspect-ratio:11/10)');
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
 photos[i].img=photo;photos[i].frame=el.querySelector('.window');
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
const origin=[836,470.5],pivot=[1015,541],whole=[[0,0],[1672,0],[1672,941],[0,941]];
const flightEnd=2.88,finish=3.20,clock={page:0,action:0},over=[0,0,0];
const stops={top:0,desk:.972,leave:1.107,day:1.38,night:1.804,news:2.30,town:2.76,naver:3.23,kakao:3.65,google:4.07,shop:4.51,lens:4.86,end:5.51};
const thumbs=all('#album button'),tabs=all('#tabs button'),lines=all('#statement span');
thumbs.forEach((el,i)=>el.firstElementChild.src=photos[i].img.src);
id('story').querySelector('img').src=photos[2].img.src;
const signal=id('signal').querySelector('b'),bar=id('tabs').querySelector('i');
let preview=-1,previousTime='',seen=-1;
let W,H,scale,pw,rim,cap,side,ph,centers,angles,margin,compact;
let choice=-1,mode='intro',travel,action,controller,returning=false,usingKeys=false,resizing=false;
const locked=()=>mode==='drawing'||mode==='returning';
function size(){
 W=stage.clientWidth;H=stage.clientHeight;compact=narrow.matches;
 scale=Math.max(W/1672,H/941);
 pw=compact?Math.min(.408*W,.27*H):Math.min(.269*W,.487*H);
 rim=.039*pw;cap=Math.max(compact?29:36,.17*pw);side=pw-2*rim;ph=side+rim+cap;
 const pitch=compact?.548*pw:1.132*pw;
 const cy=H*.552;
 centers=compact?[[W*.5-pitch,H*.338],[W*.5+pitch,H*.345],[W*.5,H*.69]]:
    [[W*.5-pitch,cy],[W*.5,cy-.019*H],[W*.5+pitch,cy+.002*H]];
 angles=compact?[-4,3.1,-2.2]:[-3.7,1.5,3.45];
 margin=centers[0][0]-pw/2;
 for(const [key,value] of Object.entries({pw,ph,rim,cap,image:side,margin,head:H*.153})){
    stage.style.setProperty('--'+key,value+'px');
 }
 district.measure(W,H);
}
// Draw the pencil mark once with multiple slightly offset, irregular fibers.
// Paper, stroke and tip stay in a common coordinate system through resizes.
const track=id('track'),grain=id('grain'),len=track.getTotalLength();
const sample=t=>track.getPointAtLength(clamp(t)*len);
const pts=Array.from({length:640},(_,i)=>sample(i/639));
// Keep the same start point, pressure and overlap, but lay the stroke on the rim.
const ring=pts.map(p=>{
 const r=Math.hypot(p.x,p.y),k=(260+.13*(r-260))/r;
 return {x:p.x*k,y:p.y*k};
});
let seed=39412;
const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
for(let j=0;j<17;j++){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 let d='',rimPath='';
 pts.forEach((p,i)=>{
   const from=pts[Math.max(0,i-1)],to=pts[Math.min(639,i+1)],angle=Math.atan2(to.y-from.y,to.x-from.x);
   const delta=(j-8)*.66*(.9+.13*Math.cos(i*.052)+.09*Math.sin(i*.13))+(random()-.5)*(j%3===0?3.1:1.7);
   const point=v=>(i?'L':'M')+(v.x-Math.sin(angle)*delta).toFixed(2)+' '+(v.y+Math.cos(angle)*delta).toFixed(2);
   d+=point(p);rimPath+=point(ring[i]);
 });
 path.setAttribute('d',d);path.setAttribute('stroke-width',.75+random()*.9);
 path.setAttribute('pathLength',len);path.setAttribute('stroke',['#e32816','#fb311a','#c8170c'][j%3]);
 path.setAttribute('opacity',j>2&&j<14?.88:.48);grain.appendChild(path);
 const rimStroke=path.cloneNode();
 rimStroke.setAttribute('d',rimPath);rimStroke.setAttribute('pathLength',1);
 id('lensGrain').appendChild(rimStroke);
}
grain.setAttribute('stroke-dasharray',len+' '+len);
// The same pencil texture returns under the owner's sentence.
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
function draw(q,card){
 const enter=s(q,0,.33),stroke=s(q,.33,1.53),out=s(q,1.54,1.86);
 const drawingPose=pose(...card.c,side/500,card.angle);
 place(drawing,drawingPose);
 const strokeLength=returning?1:stroke;
 grain.setAttribute('stroke-dashoffset',(1-strokeLength)*len);
 drawing.style.opacity=returning?s(q,1.82,2.08):1;
 if(q<=0||out===1||returning||reduce.matches){visible(hand,false);return}
 visible(hand,true);
 const loc=sample(stroke), [x,y]=map(drawingPose,[loc.x,loc.y]),rise=1-enter+out;
 const k=Math.max(pw*.00170,H*.00079)*(1+rise*.105+.014*Math.cos(stroke*2*Math.PI));
 const base=[35,24,8][choice];
 const wrist=base-.015*loc.x-.012*loc.y+2.3*Math.sin(2*Math.PI*stroke)+7*rise;
 // Keep the open end of the sleeve outside the stage, even for the far left print.
 const bottom=Math.asin(clamp((H+12-y)/(k*1620)))/deg-2.5;
 const angle=Math.max(wrist,!compact&&choice===2?0:bottom);
 const dx=rise*W*(choice===0?.15:.23)+pw*.13*Math.sin(Math.PI*rise);
 const dy=rise*(H-y+H*.18)-pw*.114*Math.sin(Math.PI*rise);
 place(hand,pose(x+dx,y+dy,k,angle,[47,337]));
}
function textBlock(name,alpha,y){
 const el=id(name);
 el.style.opacity=alpha;visible(el,alpha>.002);
 el.style.transform='translateY('+y.toFixed(1)+'px)';
 el.inert=alpha<.75||locked();
}
function show(i,m,frame,z=0,alpha=1,shadow=0){
 const shot=shots[i];
 visible(shot,true);shot.style.opacity=alpha;shot.style.zIndex=z;
 place(photos[i].img,m);
 photos[i].frame.style.clipPath=polygon(frame);
 shot.style.filter=shadow>.001?'drop-shadow(0 '+(H*.021*shadow)+'px '+(H*.021*shadow)+'px rgba(38,15,2,'+(.31*shadow)+'))':'';
}
// All three moving photos retain the same element and source from paper to phone.
function onPaper(i,card,alpha){
 const mat=pose(...card.c,card.scale,card.angle);
 const view=pose(...card.c,side*card.scale/photos[i].crop,card.angle,photos[i].anchor);
 show(i,view,rect(side,side).map(p=>map(mat,p)),0,alpha);
}
function transfer(i,fly,palm){
 const src=photos[i];
 const kEnd=Math.hypot(palm.a,palm.b)*266/src.crop;
 const start=centers[i],end=map(palm,pivot),r=Math.sin(Math.PI*fly);
 // Aim for the final opening while the phone is still rising into view.
 end[1]=compact?H*.735:H*.566;
 const xy=pair(start,end,fly);
 xy[0]+=W*r*[.023,.046,-.045][i];
 xy[1]-=H*r*(i===0?.135:.102);
 const k=mix(side/src.crop,kEnd,fly)*(1+.098*r);
 const theta=mix(angles[i],Math.atan2(palm.b,palm.a)/deg,fly)+(i===2?4.4:-4.4)*r;
 const photo=pose(...xy,k,theta,src.anchor);
 // The selected print changes its crop by only the difference between
 // the square paper image and the opening of the phone.
 const frame=rect(src.crop,src.crop).map((a,n)=>{
   const b=[(phoneSlot[n][0]-pivot[0])*src.crop/266,(phoneSlot[n][1]-pivot[1])*src.crop/266];
   return map(photo,[src.anchor[0]+mix(a[0],b[0],fly),src.anchor[1]+mix(a[1],b[1],fly)]);
 });
 show(i,photo,frame,4,1,r);
}
// The storefront sits behind the hand. The room and round projecting sign
// change independently so the display can keep its own white point.
const fade=(el,v)=>{el.style.opacity=v;visible(el,v>.0005)};
function evening(p,night,reading){
 const dusk=s(p,1.38,1.626);
 const warm=Math.sin(Math.PI*dusk);
 const dark=s(p,1.419,1.65);
 const out=s(p,1.584,1.601);
 id('sunset').style.opacity=.72*warm;
 id('blueHour').style.opacity=dark;
 id('lights').style.opacity=s(p,1.39,1.552);
 id('lampSign').style.opacity=s(p,1.468,1.585);
 id('lamps').style.opacity=1-out;
 id('unlit').style.opacity=out;
 id('falloff').style.opacity=dark;
 id('grip').style.filter=dark>0?'brightness('+(1-.27*dark)+') saturate('+(1-.105*dark)+') contrast('+(1+.13*dark)+')':'';
 id('bounce').style.opacity=dark;
 const shown=s(p,1.496,1.569);
 const text=id('afterHours');
 fade(text,shown);
 text.inert=shown<.82;
 text.style.transform=compact?'none':'translateY(-50%)';
 if(shown>0){
   lines.forEach((el,n)=>{
    const v=n?s(p,1.525+n*.066,1.608+n*.066):s(p,1.488,1.562);
    el.style.opacity=v;el.style.transform='translateY('+(1-v)*.43+'em)';
   });
   const readTime=reading>.53,stamp=readTime?'16':'14';
   if(stamp!==previousTime){
    signal.textContent='22:'+stamp;
    id('timeLabel').textContent='밤 10시 '+stamp+'분';
    previousTime=stamp;
   }
   fibers.setAttribute('stroke-dashoffset',1-s(p,1.672,1.801));
   textBlock('browse',s(p,1.661,1.773)*(1-s(reading,.08,.47)),H*(.03*(1-night)-.035*reading));
   textBlock('explain',s(reading,.46,.93),.04*H*(1-reading));
 }
}
function listingFor(i){
 if(i===seen)return;
 seen=i;
 id('choiceName').textContent=photos[i].label;
 id('reason').innerHTML=photos[i].detail;
}
function markThumbnail(i){
 thumbs.forEach((el,n)=>el.setAttribute('aria-pressed',String(i===n)));
}
function screenLayout(open,reading,showIndex){
 const ui=id('nightUi');
 fade(ui,s(open,.24,.72));
 ui.inert=open<.94||locked();
 id('dayBar').style.opacity=1-s(open,0,.21);
 id('dayMap').style.transform='translateY('+(11*open-120*reading)+'px)';
 // Reserve a one-pixel overlap between the photo and the sheet to avoid
 // fractional seams when the whole phone tilts and translates.
 const top=mix(211,156,open)-125*reading;
 const bottom=mix(489.5,362,open)-224*reading;
 if(open>0){
   id('query').style.transform='translateY('+(-110*reading)+'px)';
   id('business').style.transform='translateY('+(bottom-1)+'px)';
   const pan=s(reading,.09,.85);
   id('album').style.transform='translateX('+(-100*pan)+'%)';
   id('album').inert=pan>.49;
   id('story').style.transform='translateX('+(100-100*pan)+'%)';
   id('story').inert=pan<.5;
   tabs[0].setAttribute('aria-pressed',String(pan<.5));
   tabs[1].setAttribute('aria-pressed',String(pan>=.5));
   bar.style.transform='translateX('+(pan*100)+'%)';
   markThumbnail(showIndex);
 }
 return [top+190,bottom+190];
}
function coverOnPhone(i,palm,crop,open){
 const [y1,y2]=crop;
 const k=Math.hypot(palm.a,palm.b)*266/photos[i].crop;
 const frame=phoneSlot.map(([x,y],n)=>map(palm,[x,(n<2?y1:y2)+(1-open)*(y-(n<2?401:679.5))]));
 const [x,y]=map(palm,[1015,(y1+y2)*.5+.75*(1-open)]);
 const mat=pose(x,y,k,Math.atan2(palm.b,palm.a)/deg,photos[i].anchor);
 show(i,mat,frame,4,1);
}
const district=makeDistrict({photos,stops,go,reduce,ring});
function paint(){
 stage.classList.toggle('atStart',clock.page<.095);
 stage.classList.toggle('atFinish',clock.page>stops.end-.065);
 if(!W||resizing)return;
 const progress=clock.page;
 if(progress>=stops.news && locked())goToResult();
 if(district.update(progress,Math.max(0,choice),W,H,compact)) {
   mode='town';stage.dataset.state=mode;return;
 }
 const t=reduce.matches?(progress<.32?0:progress<.66?.355:.62):Math.min(.62,progress*.677);
 const p=reduce.matches?(progress<stops.leave?1:progress<1.5?stops.day:progress<2.03?stops.night:stops.news):progress;
 const riding=p>stops.leave;
 if(locked()&&Math.abs(progress-stops.day)>.025){
   action?.kill();action=null;clock.action=finish;returning=false;mode='result';
 }
 if(!locked()&&!riding&&choice!==-1)clearChoice();
 const natural=riding?mix(1.86,finish,s(p,stops.leave,stops.day)):0;
 const q=locked()?clock.action:natural;
 const fin=q>=flightEnd,closing=q>1.8;
 const selected=choice<0?0:choice;
 if(p<1.525)preview=-1;
 const active=preview>=0?preview:selected;
 const push=s(t,.018,.222),ap=s(t,.124,.321),back=s(t,.406,.60),open=s(t,.413,.528);
 const fly=s(q,1.86,flightEnd),drop=s(q,1.89,2.76),arrive=s(q,1.82,2.64);
 const deskVisible=t>=.306&&drop<1;
 const night=s(p,1.414,1.753),reading=s(p,1.91,2.235);
 const profile=s(p,1.531,1.755);
 if(!locked())mode=p>2.07?'news':p>=1.55?'night':riding?'result':t>=.60?'choose':'intro';
 stage.dataset.state=mode;
 const ready=mode==='choose';
 const base=pose(W/2,H/2,scale,0,origin);
 const initial=compact?[W*.53,H*.726]:map(base,pivot);
 const endScale=compact?Math.min(H*.000934,W*.00200):Math.min(W*.001148,H*.00139);
 const endX=compact?W*.518:W*.668,endY=compact?H*.735:H*.566;
 const streetZoom=closing?1.098:1+push*.052;
 const streetPose=compact?pose(W*.94,H*.704,scale*streetZoom,0,[1417,395]):
    pose(W/2-W*(streetZoom-1)*.41,H/2,scale*streetZoom,0,origin);
 if(night>0){
   // Keep both sides covered when the illuminated sign is framed on the right.
   const targetSign=W*((W/H<1.38?.872:.804)+.035*reading);
   const k=Math.max(scale*(1.021+.042*reading),compact?0:(targetSign+2)/1248);
   const signX=compact?W-68*k:Math.max(W-424*k,targetSign);
   const late=pose(signX,Math.min(-.01*H,-.04*(k*941-H)),k,0,[1248,0]);
   for(const key of ['a','x','y'])streetPose[key]=mix(streetPose[key],late[key],night);
 }
 place(street,streetPose);
 const zoom=1+.407*push+6.27*ap*ap;
 const ns=compact?Math.min(W*.00208,H*.000795):Math.min(H*.001254,W*.00102);
 const finalX=compact?.474:W/H<1.38?.68:.623;
 const finalY=compact?Math.max(H*.732,H-392*ns):Math.max(.552*H,H-394*ns);
 const ps=closing?mix(endScale,ns*(1+.138*reading),night):compact?mix(Math.min(H*.00086,W*.00189),scale*zoom,s(t,.04,.226)):scale*zoom;
 const px=closing?mix(endX,W*(finalX+.024*reading),night):mix(mix(initial[0],W*.544,push),W*.5,ap);
 const py=closing?mix(endY,finalY+H*(compact?.014:.038)*reading,night)+H*1.17*(1-arrive):mix(mix(initial[1],H*.551,push),H*.5,ap);
 const pa=closing?5.6*(1-arrive)-night*2.75+3.8*reading:-2.38*push*(1-ap);
 const palm=pose(px,py,ps,pa,pivot);
 place(phone,palm);
 visible(id('streetView'),t<.307||closing);
 const lead=s(t,.01,.108)*(1-s(p,1.438,1.622));
 id('route').setAttribute('stroke-dashoffset',1-lead);id('origin').style.opacity=lead;
 const fade0=s(t,.014,.111),in1=s(t,.284,.331),out1=s(t,.392,.445),in2=s(t,.536,.594),in3=s(q,2.70,3.12)*(1-s(p,1.405,1.492));
 textBlock('opening',1-fade0,-fade0*H*.1);
 textBlock('arrival',in1*(1-out1),H*.043*(1-in1)-out1*H*.085);
 listingFor(selected);
 textBlock('listing',in3,(1-in3)*H*(night>0?-.04:.041));
 id('light').style.opacity=compact?1-fade0+in1*(1-out1)+in3:.92*in1*(1-out1)+.14*in3;
 evening(p,night,reading);
 const crop=screenLayout(profile,reading,active);
 visible(picker,deskVisible);visible(id('worktop'),deskVisible);
 picker.inert=!ready;
 const labelAlpha=in2*(1-s(q,1.8,2.15));
 id('editor').style.opacity=labelAlpha;
 id('editor').style.transform='translateY(calc(-50% + '+(H*.052*(1-in2)+H*.20*drop)+'px))';
 picker.querySelector('.back').style.opacity=labelAlpha;
 picker.querySelector('.skip').style.opacity=labelAlpha;
 const slide=pose(W*.5-.117*W*drop,H*.5+1.35*H*drop,1,6*drop,[W*.5,H*.5]);
 const bgCenter=map(slide,[W*.5,H*.5]);
 const sizeBg=(compact?Math.max(W/1672,H/941):scale)*(1.001+.32*(1-back));
 place(surface,pose(...bgCenter,sizeBg,6*drop,origin));
 const fullScale=scale*1.036;
 const full=compact?pose(W*.53,H*.638,scale*1.06,0,[1151,445]):pose(W*.5,H*.5,fullScale,0,origin);
 const focus=map(full,photos[0].anchor);
 const p0=pair(focus,centers[0],back);
 const firstK=mix(compact?scale*1.06:fullScale,side/photos[0].crop,back);
 const cards=[];
 for(let i=0;i<3;i++){
   const reveal=i===0?1:s(t,i===1?.475:.489,i===1?.579:.595);
   let c=i===0?p0.slice():[centers[i][0]+(1-reveal)*W*(.28+.1*i),centers[i][1]+(1-reveal)*H*.096];
   const k=i===0?firstK*photos[0].crop/side:1;
   const hover=ready?over[i]:choice>=0?over[i]*(1-s(q,0,.20)):0;
   c[1]-=pw*.027*hover;
   let angle=(i===0?angles[0]*back:angles[i]+9*(1-reveal))*(1-hover*.39);
   if(drop){c=map(slide,c);angle+=6*drop}
   const card={c,scale:k,angle};cards.push(card);
   const mat=pose(...c,k,angle,[pw/2,rim+side/2]);
   place(prints[i],mat);
   const dim=choice>=0&&i!==choice?1-.24*s(q,0,.32):1;
   prints[i].style.opacity=(i===0?s(t,.49,.527):reveal)*(i===selected?1-s(q,1.86,2.08):1);
   if(closing&&i===active&&fin){
    coverOnPhone(i,palm,crop,profile);
   }else if(i===selected&&q>1.86&&!fin){
    transfer(i,fly,palm);
   }else if(i!==0){
    if(deskVisible&&reveal)onPaper(i,card,dim*reveal);else visible(shots[i],false);
   }else if(t<.307){
    const k=Math.min(ps*266/photos[0].crop,compact?scale*1.06:fullScale);
    const target=compact?pair([px,py],focus,s(ap,.33,.79)):
     [mix(px,focus[0],s(ap,.437,.911)),mix(py,focus[1],s(ap,.48,.602))];
    const imgPose=pose(...target,k,pa,photos[0].anchor);
    show(0,imgPose,phoneSlot.map(p=>map(palm,p)),1);
   }else if(deskVisible&&open<1){
    const m=pose(...c,firstK,angle,photos[0].anchor);
    const win=rect(side,side).map(p=>map(pose(...c,k,angle),p));
    show(0,m,whole.map((p,j)=>pair(map(m,p),win[j],open)),1);
   }else if(deskVisible)onPaper(0,card,dim);
   else visible(shots[0],false);
 }
 const marking=choice>=0&&q>0&&!fin&&drop<1&&locked();
 visible(id('artist'),marking);
 id('artist').style.opacity=1-s(q,1.86,2.062);
 if(marking)draw(q,cards[choice]);else visible(hand,false);
 if(progress>stops.news){
   const [x,y]=map(palm,[1015,(crop[0]+crop[1])/2]);
   district.bridge([x,y,ps*266,(crop[1]-crop[0])*ps,pa],active);
 }
}

function clearChoice(){
 action?.kill();action=null;choice=-1;returning=false;clock.action=0;
 gsap.killTweensOf(over);over.fill(0);
 prints.forEach(el=>el.setAttribute('aria-pressed','false'));
 stage.removeAttribute('data-selected');id('status').textContent='';
}
function stopTravel(){travel?.kill();travel=null}
function jump(page){
 resizing=true;
 const y=Math.round(page/stops.end*controller.end);
 scrollTo(0,y);
 ScrollTrigger.update();
 controller.getTween()?.progress?.(1);
 timeline.progress(page/stops.end);
 clock.page=page;
 resizing=false;
 paint();
}
function select(i){
 if(mode!=='choose'||choice!==-1)return;
 stopTravel();
 choice=i;returning=false;mode='drawing';clock.action=0;
 stage.dataset.selected=photos[i].key;
 gsap.killTweensOf(over);
 prints.forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)));
 jump(stops.day);
 const done=()=>{
   mode='result';clock.action=finish;paint();
   id('status').textContent=photos[i].label+' 사진이 휴대폰에 표시되었습니다.';
   if(usingKeys)id('listing').querySelector('button').focus({preventScroll:true});
 };
 if(reduce.matches){done();return}
 action=gsap.to(clock,{action:finish,duration:finish,ease:'none',onUpdate:paint,onComplete:done});
}
function go(to){
 if(locked())return;
 stopTravel();
 const page=stops[to],prev=choice;
 const y=Math.round(page/stops.end*controller.end),scroll={y:scrollY};
 function done(){
   travel=null;jump(page);
   if(usingKeys||document.activeElement?.closest('[inert]')){
    const target=stops[to]>=stops.town?district.target(to):to==='top'?id('opening').querySelector('button'):
     to==='desk'?prints[Math.max(0,prev)]:to==='news'?id('explain').querySelector('button'):id('browse').querySelector('button');
    target.focus({preventScroll:true});
   }
 }
 if(reduce.matches||Math.abs(y-scroll.y)<2){done();return}
 const throughLens=Math.min(page,clock.page)>=stops.shop-.09;
 const duration=throughLens?Math.max(.7,4.65*Math.abs(page-clock.page)):
   Math.max(.74,Math.min(3.1,Math.abs(y-scroll.y)/H*1.03));
 travel=gsap.to(scroll,{y,duration,ease:throughLens?'none':'power1.inOut',onUpdate:()=>scrollTo(0,scroll.y),onComplete:done});
}
function rewind(){
 if(locked())return;
 if(mode!=='result'||choice<0||clock.page<stops.day-.031){go('desk');return}
 stopTravel();
 const last=choice;returning=true;mode='returning';clock.action=finish;
 jump(stops.day);
 const done=()=>{
  clearChoice();mode='choose';jump(stops.desk);
  if(usingKeys)prints[last].focus({preventScroll:true});
 };
 if(reduce.matches)return done();
 action=gsap.to(clock,{action:1.815,duration:.93,ease:'none',onUpdate:paint,onComplete:done});
}
thumbs.forEach((el,i)=>el.addEventListener('click',()=>{
 preview=i;paint();
 id('status').textContent=photos[i].label+' 사진을 보고 있습니다.';
}));
function setSaved(saved){
 const el=id('save');
 el.setAttribute('aria-pressed',String(saved));
 el.querySelector('span').textContent=saved?'저장됨':'저장';
 id('status').textContent=saved?'이 시안에서 안경원을 저장했습니다.':'저장을 취소했습니다.';
}
id('save').addEventListener('click',e=>setSaved(e.currentTarget.getAttribute('aria-pressed')!=='true'));
prints.forEach((btn,i)=>{
 const hover=v=>{if(mode!=='choose'&&v)return;
    gsap.to(over,{[i]:v,duration:reduce.matches?0:.24,ease:'power2.out',overwrite:'auto',onUpdate:paint});
 };
 btn.addEventListener('click',()=>select(i));
 btn.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')hover(1)});
 btn.addEventListener('pointerleave',()=>hover(0));
 btn.addEventListener('focus',()=>{if(usingKeys)hover(1)});
 btn.addEventListener('blur',()=>hover(0));
 btn.addEventListener('keydown',e=>{
 if(document.getElementById('placeNav').open)return;
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
    e.preventDefault();prints[(i+(e.key==='ArrowLeft'?2:1))%3].focus({preventScroll:true});
 });
});
id('again').addEventListener('click',rewind);
all('[data-go]').forEach(el=>el.addEventListener('click',()=>go(el.dataset.go)));
addEventListener('keydown',e=>{
 usingKeys=true;
 if(mode==='town'&&district.key(e,clock.page))return;
 if(e.key==='Escape'&&mode==='news'){go('night');return}
 if(e.key==='Escape'&&mode==='night'){go('desk');return}
 if(e.key==='Escape'&&mode==='result'){rewind();return}
 if(['PageUp','PageDown','ArrowDown','ArrowUp','Home','End',' '].includes(e.key))stopTravel();
});
addEventListener('pointerdown',()=>{usingKeys=false;stopTravel()},{passive:true});
for(const evt of ['wheel','touchstart'])addEventListener(evt,stopTravel,{passive:true});
size();
const timeline=gsap.timeline({paused:true,onUpdate:paint});
timeline.addLabel('street',0).addLabel('entrance',.52).addLabel('selection',stops.desk)
 .addLabel('listing',stops.day).addLabel('night',stops.night).addLabel('news',stops.news)
 .addLabel('town',stops.town).addLabel('naver',stops.naver).addLabel('kakao',stops.kakao)
 .addLabel('google',stops.google).addLabel('shop',stops.shop).addLabel('lens',stops.lens)
 .addLabel('pencil',4.9).addLabel('paper',5.08).addLabel('copy',stops.end)
 .to(clock,{page:stops.end,duration:stops.end,ease:'none'},0);
ScrollTrigger.config({autoRefreshEvents:'DOMContentLoaded,load',ignoreMobileResize:true});
controller=ScrollTrigger.create({trigger:'#reel',start:'top top',end:'bottom bottom',animation:timeline,scrub:reduce.matches?true:.18});
function entryPoint(){
 const key=location.hash.slice(1)||document.body.dataset.start;
 return ({choose:stops.desk,night:stops.night,...stops,top:0})[key];
}
function init(){
 resizing=true;
 controller.refresh();size();
 resizing=false;
 const startAt=entryPoint();
 if(Number.isFinite(startAt))jump(startAt);else paint();
}
addEventListener('hashchange',()=>{
 const page=entryPoint();
 if(!Number.isFinite(page))return;
 stopTravel();
 if(locked())goToResult();
 jump(page);
});
if(document.readyState==='complete')init();else addEventListener('load',init,{once:true});
document.fonts.ready.then(()=>{size();paint()});
reduce.addEventListener('change',()=>{
 // A media change may arrive after the user's next key press. Finish a
 // running transition only when motion has been switched off.
 if(reduce.matches){
   travel?.progress(1);
   if(locked())action?.progress(1);
 }
 controller.scrubDuration(reduce.matches?0:.18);
 paint();
});
function goToResult(){action?.kill();clock.action=finish;mode='result';returning=false}
let resizeFrame;
function resize(){
 stopTravel();
 const page=clock.page;
 resizing=true;
 cancelAnimationFrame(resizeFrame);
 resizeFrame=requestAnimationFrame(()=>{
   size();controller.refresh();jump(page);
 });
}
addEventListener('resize',resize);
addEventListener('pageshow',e=>{if(e.persisted)resize()});
paint();
})();
