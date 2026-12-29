// In the second scene the light starts at the illuminated shop. The same point
// then follows the edge of the selected lens, the local roads and the shop sign.
const lightPath=(()=>{
 const out=$('#light'),c=out.getContext('2d');
 const views=$$('.reflections canvas'),maps=$$('.maps img'),wall=$('#wall').getContext('2d');
 const rim=curve(lensOutline),gateWidth=2200,gateHeight=1320;
 // Source coordinates in the school, workplace and river plates. Each scene
 // keeps its original aspect ratio. Only the image inside the glass is sampled.
 const crops=[[1189,521,499],[1160,492,569],[1173,462,556]];
 function throughLens(i,x,y){
  const [u,v,width]=crops[i],[left,top,w,h]=lensBox;
  return [left+w/2+(x-u)*w/width,top+h/2+(y-v)*w/width]
 }
 function prepareGlass(){
  const [left,top,w,h]=lensBox;
  Object.assign($('.reflections').style,{
   left:100*left/gateWidth+'%',top:100*top/gateHeight+'%',
   width:100*w/gateWidth+'%',height:100*h/gateHeight+'%'
  });
  views.forEach((pane,i)=>{
   const source=pane.querySelector('img');
   pane.width=w;pane.height=h;
   if(!source.naturalWidth)return;
   const g=pane.getContext('2d'),[u,v,width]=crops[i],height=width*h/w;
   g.save();g.translate(-left,-top);g.clip(rim.path);g.translate(left,top);
   g.drawImage(source,u-width/2,v-height/2,width,height,0,0,w,h);
   // Leave the rim, the pad and the studio highlights visible through the edges.
   g.globalCompositeOperation='destination-in';
   g.translate(w/2,h/2);g.scale(w/2,h/2);
   // Only the feather follows the slant of the original school window.
   if(i===0)g.transform(1,0,-.17,1,0,0);
   const falloff=g.createRadialGradient(0,0,0,0,0,i===0?1.018:1.09);
   for(const [offset,alpha] of [[0,1],[.6,1],[.75,.96],[.85,.68],[.93,.19],[1,0]])
    falloff.addColorStop(offset,'rgba(0,0,0,'+alpha+')');
   g.fillStyle=falloff;g.fillRect(-2,-2,4,4);g.restore()
  })
 }
 const pi=Math.PI;
 let W,H,D,mapMask,focus,district,atlas,studio,entry,trail,forward,print;
 let chapter=0,item=0,room=0,tween,initialized=false,blank=true;
 const pulse={t:1};
 function curve(d){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',d);
  const len=path.getTotalLength();
  const sample=p=>{const v=path.getPointAtLength(clamp(p)*len);return [v.x,v.y]};
  return {path:new Path2D(d),sample,len}
 }
 const hubs=[[1195,460],[532,465],[1190,461]];
 const roads=[
  [['M1414 318 C1355 336 1271 387 1240 477 Q1225 503 1192 490 L1195 462',0],['M1570 485 L1241 491 L1190 492 L1195 463',.1],['M1056 665 Q1120 626 1155 534 Q1162 509 1190 492',.16]],
  [['M68 500 L255 502 L488 502 Q535 503 532 472',0],['M427 711 Q589 593 596 511 Q596 500 535 502 L532 468',.1],['M911 504 L596 502 L535 501 L532 466',.18],['M458 329 Q566 413 603 496 L532 502 L532 466',.24]],
  [['M886 822 Q979 772 1100 740 C1216 681 1442 653 1293 532 Q1253 497 1190 486 L1190 461',0],['M1002 204 Q986 246 1108 336 Q1198 385 1144 470 Q1157 492 1190 484 L1190 462',.15],['M461 621 C578 538 836 572 930 509 Q1034 464 1195 489 L1190 461',.19]]
 ].map(set=>set.map(([s,delay])=>[curve(s),delay]));
 const sign=curve('M1141 122 L1158 124 C1160 89 1257 91 1247 135 C1242 184 1177 201 1161 137 Q1153 96 1200 103 Q1248 100 1247 135 Q1258 116 1276 132 C1281 89 1370 95 1359 139 C1350 185 1282 198 1276 133 C1270 96 1358 85 1360 126 L1371 124');
 const viewer=new Path2D('M358 394 L358 382 L352 370 L355 354 Q355 348 363 343 L368 338 Q363 334 364 327 Q365 318 373 319 Q381 319 380 329 L381 333 Q380 339 377 339 L377 343 L382 347 Q384 348 384 355 L383 369 L382 374 L384 394Z');
 const lamps=[[398,257],[752,293],[519,640],[746,555]];
 const table=[[429,313],[811,348],[447,647],[739,681]];
 const P=(f,x,y)=>[f.x+x*f.k,f.y+y*f.k];
 function slot(selector,w){
  const r=$(selector).getBoundingClientRect();
  return {k:r.width/w,x:r.x,y:r.y}
 }
 function link(){
  // The district image uses the same normalized crop as the opening shader.
  const a=P(district,569,515),b=P(district,566,564),d=P(district,529,595),e=P(district,634,671);
  const tip=P(focus,...rim.sample(0)),reach=W>H?.16:.04;
  const shop='M'+a+' Q'+P(district,572,546)+' '+b+' L'+d;
  const street=W>H?' Q'+P(district,550,616)+' '+e+' C'+[e[0]+W*reach,e[1]+H*.178]+' '+[tip[0]-W*.124,tip[1]]
    :' C'+[d[0]-.27*W,d[1]+.054*H]+' '+[tip[0]-.34*W,tip[1]-.038*H];
  trail=curve(shop+street+' '+tip);
  const start=P(focus,...throughLens(item,...[[1195,665],[1138,676],[1172,603]][item])),end=P(atlas,...hubs[item]);
  forward=curve('M'+start+' C'+[start[0]-.015*W,start[1]-.15*H]+' '+[end[0]+.045*W,end[1]+.053*H]+' '+end);
  linkRoom()
 }
 function linkRoom(){
  const end=P(atlas,...hubs[item]),dest=P(studio,...table[room]);
  print=curve('M'+end+' C'+[end[0]-.035*W,end[1]-.04*H]+' '+[dest[0]+.04*W,dest[1]+.084*H]+' '+dest)
 }
 function resize(){
  W=stage.clientWidth;H=stage.clientHeight;
  D=Math.min(devicePixelRatio||1,2,Math.sqrt(2650000/(W*H)));
  const width=Math.round(W*D),height=Math.round(H*D);
  if(out.width!==width||out.height!==height){out.width=width;out.height=height}
  c.setTransform(D,0,0,D,0,0);
  const b=shots[1];
  if(!b)return;
  district={k:W*b.ww/1672,x:-b.x*W*b.ww,y:-b.y*H*b.hh};
  focus=slot('.optics',gateWidth);
  studio=slot('#facade',1672);entry=slot('.entry',1672);
  const box=$('.maps').getBoundingClientRect();
  const k=Math.max(box.width/1672,box.height/941);
  atlas={k,x:box.left+(box.width-1672*k)*.5,y:box.top+(box.height-941*k)*(W>H?.526:.52)};
  mapMask=c.createLinearGradient(0,0,0,H);
  // Fade the roads before the first line of copy, including short landscape screens.
  const [a1,a2,b1]=W>H?[.31,.414,.557]:[.363,.427,.548];
  const b2=clamp(($('#basis').getBoundingClientRect().top-5)/H,b1+.01,.65);
  for(const [n,color] of [[a1,'transparent'],[a2,'black'],[b1,'black'],[b2,'transparent']])mapMask.addColorStop(n,color);
  link();initialized=true;wallPrint();paint()
 }
 function plane(f){
  c.save();c.translate(f.x,f.y);c.scale(f.k,f.k)
 }
 function halo(x,y,r,p=1,streak=false){
  if(p<.001||r<=0)return;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=clamp(p);c.translate(x,y);
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,'#fff8d4');g.addColorStop(.055,'#ffd58be0');
  g.addColorStop(.21,'#ffb25a72');g.addColorStop(.51,'#fc8e391c');g.addColorStop(1,'#fc813800');
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);
  if(streak){c.rotate(-.105);c.scale(1.67,.044);c.fillRect(-r,-r,2*r,2*r)}
  c.restore()
 }
 function ray(line,p,alpha,length=.34,s=1,tip=true){
  if(alpha<.001||p<=0)return;
  const at=clamp(p),[x,y]=line.sample(at);
  c.save();c.globalAlpha*=clamp(alpha);c.globalCompositeOperation='lighter';
  c.lineCap='round';c.lineJoin='round';
  const bright=c.globalAlpha;
  // Multiple short strokes keep the tail tangential even around the saddle bridge.
  for(const [fraction,size,a,color] of [[1,2.3,.3,'#ffb454'],[.76,13,.09,'#ff993b'],[.55,1.6,.62,'#ffd394'],[.34,5.2,.3,'#ff9c42'],[.24,1.25,.97,'#fff3cc']]){
   const dist=Math.min(length*fraction,at);
   c.setLineDash([dist*line.len,line.len*1.01]);
   c.lineDashOffset=-(at-dist)*line.len;
   c.lineWidth=size*s;c.strokeStyle=color;c.globalAlpha=bright*a;c.stroke(line.path)
  }
  c.globalAlpha=bright;
  if(tip){halo(x,y,64*s,.86,true);halo(x,y,16*s,1)}
  c.restore()
 }
 function wallPrint(){
  if(!maps[item].naturalWidth||!$('#facade img').naturalWidth)return;
  wall.save();wall.setTransform(2,0,0,2,-666,-530);
  wall.drawImage(maps[item],333,265,190,113);
  wall.fillStyle='#e0a86e44';wall.fillRect(333,265,190,113);
  wall.save();wall.translate(333,265);wall.scale(190/1672,113/941);
  wall.lineWidth=6;wall.strokeStyle='#ffdb9d';
  for(const [line] of roads[item])wall.stroke(line.path);
  wall.restore();wall.clip(viewer);wall.drawImage($('#facade img'),0,0,1672,941);wall.restore()
 }
 function street(t){
  const k=clamp(H/820,.68,1.6),release=1-ramp(t,.345,.52);
  halo(...P(district,569,516),78*k,(.22+.76*ramp(t,0,.1))*(1-ramp(t,.1,.28)),true);
  if(t>.01)ray(trail,ramp(t,.01,.386),release,.72,k,t<.376)
 }
 function reflection(t,arrival){
  const p=ramp(t,.01,.928),a=Math.sin(pi*ramp(t,0,1));
  if(t<=0||t>=1)return;
  plane(focus);
  if(arrival){
   c.save();c.clip(rim.path);
   c.globalAlpha=ramp(t,.12,.56)*(1-ramp(t,.52,.98))*.89;
   c.drawImage(views[item],...lensBox);
   c.restore()
  }
  const s=clamp(.86/focus.k,1.35,3.2);
  ray(rim,p,(arrival?1:.86)*(1-ramp(t,.85,.99)),arrival?.42:.21,s);
  c.save();c.clip(rim.path);
  if(item===0){
   for(let n=0;n<4;n++){
    const z=Math.sin(pi*ramp(t,.43+n*.063,.708+n*.08));
    c.save();c.translate(...throughLens(item,1190+5*n,701-12*n));c.rotate(.061);c.scale(1.12,.105);
    halo(0,0,164,z*.57);c.restore()
   }
  }else if(item===1){
   halo(...throughLens(item,1138,321+330*p),154,a*.3,true)
  }else{
   for(let i=0;i<33;i++){
    const [x,y]=throughLens(item,1388+Math.sin(i*18)*19,457+i*3.24);
    const wave=Math.sin(.13*y-16*t);
    c.strokeStyle='rgba(255,210,157,'+(.65*a*(.5+.5*wave))+')';c.lineWidth=1.72;
    c.beginPath();c.moveTo(x+wave*5,y);c.lineTo(x+18+12*Math.sin(i),y-.93);c.stroke()
   }
  }
  c.restore();c.restore()
 }
 function mapLights(t,flow){
  plane(atlas);
  const [x,y]=hubs[item],release=ramp(t,.72,.99);
  const scale=clamp(.84/atlas.k,1.15,2.72);
  for(const [line,delay] of roads[item]){
   const p=ramp(t,.28+delay*.57,.88+delay*.44);
   if(p===0)continue;
   c.save();
   c.lineCap='round';c.strokeStyle='#ffc375';c.lineWidth=1.35*scale;c.globalAlpha*=.77;
   c.setLineDash([line.len*p,line.len*1.1]);c.stroke(line.path);c.restore();
   if(p<1)ray(line,p,1-ramp(p,.92,1),.59,scale);
   if(flow>0&&flow<1){
    const u=ramp(flow,.02+delay*.68,.83+delay*.61);
    ray(line,u,Math.sin(pi*ramp(u,0,1)),.54,scale)
   }
  }
  halo(x,y,74*scale,release*(.51+.46*Math.sin(pi*ramp(flow,.65,1))),true);
  c.beginPath();c.arc(x,y,Math.min(25,13/atlas.k),-pi/2,-pi/2+2*pi*release);
  c.lineWidth=.94/atlas.k;c.strokeStyle='#ffdf9f';c.globalAlpha*=.95*release;c.stroke();
  c.restore();
  c.save();c.globalCompositeOperation='destination-in';c.globalAlpha=1;
  c.fillStyle=mapMask;c.fillRect(0,0,W,H);c.restore()
 }
 function lamp(t){
  const a=Math.sin(pi*t);
  plane(studio);
  halo(...lamps[room],113,.23+.29*a,true);
  if(room===0)halo(401+51*t,335-14*t,19,.9*a);
  if(room===1)halo(818,324,121,.85*a**5,true);
  if(room===2)halo(446,650,90,.17+.32*a);
  if(room===3)halo(724+31*t,681,35,.75*a,true);
  c.restore()
 }
 function doorway(t){
  plane(entry);
  if(t>0&&t<1)ray(sign,ramp(t,0,.9),ramp(t,0,.16)*(1-ramp(t,.82,1)),.37,1.88,t<.9);
  halo(1256,144,168,ramp(t,.42,1)*.28,true);
  halo(1260,745,182,ramp(t,.5,1)*.105);c.restore()
 }
 function paint(){
  if(!initialized)return;
  if(!blank)c.clearRect(0,0,W,H);
  blank=true;
  const q=chapter,t=pulse.t;
  if(q<.89)return;
  blank=false;
  if(q<2){
   if(!low)street(clamp(q-1));
   if(q>1.34)reflection((q-1.34)/.66,true)
  }else if(q<3){
   const r=q-2;
   if(r===0)reflection(t,false);
   if(r>.28)mapLights(r,1);
   if(r>0&&r<.56)ray(forward,ramp(r,.02,.473),Math.sin(pi*ramp(r,.014,.56)),.47,1.27)
  }else if(q<4){
   const r=q-3;
   if(r<.57){
    c.save();c.globalAlpha=1-ramp(r,.09,.57);mapLights(1,r===0?t:1);c.restore()
   }
   if(r>0&&r<.92)ray(print,ramp(r,.02,.78),.92*Math.sin(pi*ramp(r,0,.92)),.4,1.1);
   if(r>.65){c.save();c.globalAlpha=ramp(r,.65,1);lamp(1);c.restore()}
  }else{
   const r=q-4;
   if(r<.33){c.save();c.globalAlpha=1-ramp(r,0,.33);lamp(t);c.restore()}
   // On narrow screens the sign shares the outgoing answer's coordinates.
   // Let the copy clear at .32 and the storefront develop before tracing it.
   if(r>.36)doorway((r-.36)/.64)
  }
 }
 // One light pass per arrival or deliberate selection, with no idle replay.
 function cancel(){
  tween?.kill();tween=null;pulse.t=1
 }
 function run(duration){
  cancel();
  if(low||document.hidden||$('dialog[open]')){paint();return}
  pulse.t=0;
  tween=gsap.to(pulse,{t:1,duration,ease:'none',onUpdate:paint})
 }
 function show(q){
  if(chapter===q)return;
  const skip=Math.abs(chapter-q)>.18;
  cancel();chapter=q;
  if(skip&&(q===2||q===3))run(1.65);
  paint()
 }
 function choose(i,animate){
  const changed=i!==item;
  item=i;
  if(initialized&&changed){link();wallPrint()}
  if(animate&&chapter===2)run(1.52);
  else if(animate&&chapter===3&&changed)run(1.41);
  else if(changed||!animate){cancel();paint()}
 }
 function select(n,animate){
  const changed=room!==n;
  room=n;
  if(initialized&&changed)linkRoom();
  if(animate&&chapter===4)run(.55);
  else paint()
 }
 function reset(){cancel();paint()}
 function hold(paused){tween?.paused(paused)}
 document.addEventListener('visibilitychange',reset);
 document.addEventListener('motionchange',reset);
 return {prepareGlass,resize,show,select,choose,hold}
})();
