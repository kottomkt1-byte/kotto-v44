'use strict';
// The print and the optical rim share a trajectory and a short overlap.
// The phone has fewer fibres and a slightly heavier mark at text size.
function createPlacePencil(mobile){
 const id=s=>document.getElementById(s);
 const track=id('track'),grain=id('grain'),len=track.getTotalLength();
 const sample=t=>track.getPointAtLength(Math.max(0,Math.min(1,t))*len);
 const count=mobile?384:640,fibres=mobile?13:17;
 const pts=Array.from({length:count},(_,i)=>sample(i/(count-1)));
 const ring=pts.map(p=>{
   const r=Math.hypot(p.x,p.y),k=(260+.13*(r-260))/r;
   return {x:p.x*k,y:p.y*k};
 });
 let seed=39412;
 const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 for(let j=0;j<fibres;j++){
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   let d='',rimPath='';
   pts.forEach((p,i)=>{
     const from=pts[Math.max(0,i-1)],to=pts[Math.min(count-1,i+1)],angle=Math.atan2(to.y-from.y,to.x-from.x);
     const spread=mobile?(j-6)*.9:(j-8)*.66;
     const delta=spread*(.9+.13*Math.cos(i*.052)+.09*Math.sin(i*.13))+(random()-.5)*(j%3===0?3.1:1.7);
     const point=(v,k)=>(i?'L':'M')+(v.x-Math.sin(angle)*delta*k).toFixed(2)+' '+(v.y+Math.cos(angle)*delta*k).toFixed(2);
     // Let the fibres spread under pressure, tapering as the pencil lifts.
     // The larger optical rim retains its own uniform width.
     const arc=i/(count-1);
     const pressure=(.63+.37*Math.min(1,arc*11,(1-arc)*9))*(1+.22*Math.sin(arc*16-.6));
     d+=point(p,pressure);rimPath+=point(ring[i],mobile?1.21:1);
   });
   const lineWidth=.75+random()*.9;
   path.setAttribute('d',d);path.setAttribute('stroke-width',lineWidth);
   path.setAttribute('pathLength',len);path.setAttribute('stroke',['#e32816','#fb311a','#c8170c'][j%3]);
   path.setAttribute('opacity',j>2&&j<(mobile?11:14)?.88:.48);grain.appendChild(path);
   const rimStroke=path.cloneNode();
   rimStroke.setAttribute('d',rimPath);rimStroke.setAttribute('pathLength',1);
   if(mobile)rimStroke.setAttribute('stroke-width',lineWidth*1.42);
   id('lensGrain').appendChild(rimStroke);
 }
 grain.setAttribute('stroke-dasharray',len+' '+len);
 return {grain,len,sample,random,ring};
}

// The lamp, the initial ㅇ and the map pin are one moving photograph.
// In particular, reversing a partial transition never switches image layers.
function makeOptics({photos,ring,mix,ramp,show}){
 const id=k=>document.getElementById(k);
 const stage=id('stage'),town=id('nocturne');
 const plane=id('optics'),field=id('focusField'),wall=id('dawn');
 const pin=id('photoPin'),print=id('pinPrint'),picture=id('pinPhoto'),drop=id('pinOutline');
 const shine=id('lensShine'),glow=id('lensGlow'),bevel=id('lensRim');
 const film=pin.querySelector('.glassFilm'),pressure=id('lensPressure');
 const pencil=id('lensPencil'),stroke=id('lensGrain'),light=id('rimLight');
 const title=id('ending'),spot=id('lensSpot'),tap=id('lensTap');
 const atlas=makePlaceMap({ramp,mix,show});
 const pos=(x,y)=>'translate3d('+x+'px,'+y+'px,0)';
 let photo,screen,layout,previous=-1,lastTip=-1;

 function select(index){
   photo=photos[index];
   pin.dataset.photo=photo.key;
   for(const el of [picture,field.firstElementChild]){
     el.src=photo.img.src;
     [el.width,el.height]=photo.size;
   }
   fitPhoto();
 }
 function fitPhoto(){
   if(!photo||!layout)return;
   const {w,h}=screen;
   const [iw,ih]=photo.size,[ax,ay]=photo.anchor;
   const k=Math.max(w/iw,h/ih)*1.105;
   const left=Math.max(w-iw*k,Math.min(0,layout.cx-ax*k));
   const top=Math.max(h-ih*k,Math.min(0,layout.cy-ay*k));
   field.firstElementChild.style.transform=pos(left,top)+' scale('+k+')';
 }

 function measure(w,h,safe){
   const {top=0,bottom=0,wide=false,pad=0}=safe||{};
   const portrait=!!safe&&!wide,usable=h-top-bottom;
   const left=Math.max(pad,w*(portrait?.0718:.08));
   const u=portrait?Math.min(w/390,usable/705):Math.min(w/1440,usable/802);
   const y=top+Math.max(wide?55:68,usable*(portrait?.15:.261));
   screen={w,h,safe,top,usable,u,portrait};
   town.style.setProperty('--u',u+'px');
   town.style.setProperty('--outLeft',left+'px');
   town.style.setProperty('--outY',y+'px');
   // During 01–02 the building can be display:none. Measure on its next entry.
   if(!spot.offsetWidth){layout=null;return}
   const th=title.offsetHeight,tw=title.offsetWidth;
   town.style.setProperty('--unfoldY',y+th+(portrait?28:66)*u+'px');
   // Read the untransformed glyph at subpixel precision, including after rotation.
   const pose=title.style.transform;
   title.style.transform='none';
   const box=spot.getBoundingClientRect(),frame=town.getBoundingClientRect();
   title.style.transform=pose;
   const endX=box.left+box.width/2-frame.left,endY=box.top+box.height/2-frame.top;
   const endRadius=box.width*.486;
   const radius=portrait?Math.min(w*.415,usable*.222):
      wide?Math.min(w*.202,usable*.342):Math.min(w*.216,h*.382);
   const cx=portrait?w*.5:wide?Math.min(w*.73,w-pad-radius-w*.024):w*.716;
   const cy=top+usable*(portrait?.342:.5);
   const scale=portrait?.886:Math.min(.78,(cx-radius-left-w*.035)/tw);
   const dx=portrait?(w-tw*scale)*.5-left:0;
   const dy=top+usable*(portrait?.731:.5)-th*scale*.5-y;
   layout={cx,cy,radius,endX,endY,endRadius,dx,dy,scale};
   if(tap)Object.assign(tap.style,{left:cx+'px',top:cy+'px',width:radius*2+'px',height:radius*2+'px'});
   fitPhoto();
   atlas.measure(screen);
 }

 function paint(t,cam,route=0){
   if(!t&&!previous)return;
   previous=t;
   plane.hidden=!t;
   if(tap)tap.hidden=t<.27||t>.515;
   if(!t){
     stage.classList.remove('blueWall');
     show(title,0);atlas.paint(0,0);
     return;
   }
   if(!layout)measure(screen.w,screen.h,screen.safe);
   if(!layout)return;
   const {w,h,usable,portrait}=screen;
   const {cx,cy,radius,endX,endY,endRadius,scale,dx,dy}=layout;
   const flight=atlas.paint(route,t,layout);
   const approach=ramp(t,.014,.282),turn=ramp(t,.012,.17);
   const focus=ramp(t,.069,.285),write=ramp(t,.361,.565);
   const land=ramp(t,.534,.858),contract=ramp(t,.522,portrait?.828:.747);
   const lock=ramp(t,.67,.848),day=ramp(t,.498,.746);
   const lampX=cam.x+cam.z*484,lampY=cam.y+cam.z*1271;
   const x=flight?flight.x:mix(mix(lampX,cx,approach),endX,land);
   const y=flight?flight.y:mix(mix(lampY,cy,approach),endY,land)-
      (portrait?0:.126*usable)*Math.sin(Math.PI*land);
   const r=flight?flight.r:mix(mix(cam.z*42,radius,approach),endRadius,contract);
   const center=pos(x,y);
   plane.style.visibility='visible';
   stage.classList.toggle('blueWall',day>(portrait?.43:.74)&&route<.38);
   show(field,ramp(t,.069,.217)*(1-ramp(t,.733,.748)));

   // Reveal the same wall used in the opening through the focused lens.
   const edge=day*(Math.hypot(cx,Math.max(cy,h-cy))+w*.09);
   const mask='radial-gradient(circle at '+cx+'px '+cy+'px,#000 '+Math.max(0,edge-.07*w)+'px,transparent '+(edge+.07*w)+'px)';
   wall.style.maskImage=day===1?'none':mask;
   wall.style.transform='scale('+(1+.104*ramp(route,0,.57))+')';
   show(wall,day>0?1:0);

   // Pull back from the focused detail to show the full print inside the letter.
   const [iw,ih]=photo.size;
   const crop=Math.min(iw,ih);
   const zoom=(1.19-.19*focus)*520/mix(photo.crop,crop,lock);
   const ax=mix(photo.anchor[0],crop/2+(iw-crop)*.878,lock);
   const ay=mix(photo.anchor[1],ih/2,lock);
   picture.style.transform=pos(260-ax*zoom,260-ay*zoom)+' scale('+zoom+')';
   picture.style.opacity=ramp(t,.054,.16);
   glow.style.opacity=1-ramp(t,.083,.214);
   shine.style.transform=pos(mix(-550,595,ramp(t,.144,.384)),0);
   bevel.style.opacity=1-lock;
   const release=ramp(route,.143,.34);
   film.style.opacity=1-release;
   const disc=mix(128/107,.88,lock)+.12*release;
   print.style.transform='scale('+disc+')';
   print.style.setProperty('--lip',lock);
   show(pin,ramp(t,.007,.068));
   pin.style.transform=center+' perspective(1500px) rotateY('+(-48*(1-turn))+'deg) scale('+r/128+')';

   // The dark edge of ㅇ takes the pencil colour before it grows a tip.
   const tip=ramp(route,.476,.65);
   if(tip!==lastTip){
     const foot=128+70.4*tip,k=70-54*tip,b=128+30*tip;
     drop.setAttribute('d','M0 '+foot+'C-'+k+' '+b+' -128 72 -128 0C-128 -170.67 128 -170.67 128 0C128 72 '+k+' '+b+' 0 '+foot+'Z');
     lastTip=tip;
   }
   drop.style.fill='rgb('+[mix(15,224,release),mix(42,43,release),mix(58,24,release)].join(',')+')';
   const rim=r*mix(.986,1.095,lock)-r*.095*release;
   pencil.style.transform=center+' rotate('+(-6*lock*(1-release))+'deg) scale('+rim/260+')';
   stroke.setAttribute('stroke-dashoffset',1-write);
   // A second pass keeps the pencil visible as it shrinks to the size of ㅇ.
   pressure.style.opacity=lock;
   show(pencil,ramp(t,.361,.378)*(1-ramp(route,.33,.532)));
   const index=(ring.length-1)*write,i=Math.min(ring.length-2,Math.floor(index));
   const tipX=mix(ring[i].x,ring[i+1].x,index-i),tipY=mix(ring[i].y,ring[i+1].y,index-i);
   light.style.transform=pos(x+rim*tipX/260,y+rim*tipY/260)+' scale('+radius/315+')';
   show(light,ramp(t,.341,.386)*(1-ramp(t,.53,.572)));

   // The shop sign is read in the dark first. Recompose while the daylight
   // moves across the wall. The rest of the lettering follows the landing.
   const early=t<.642,leave=ramp(route,.008,.193);
   title.classList.toggle('focusing',early);
   title.style.transform=early?pos(dx,dy+usable*.02*(1-ramp(t,.21,.32)))+' scale('+scale+')':
      pos(0,(portrait?-5:-11)*leave);
   show(title,early?ramp(t,.20,.313)*(1-ramp(t,.476,.59)):
      ramp(t,.804,.905)*(1-leave));
 }
 return {paint,select,measure};
}
