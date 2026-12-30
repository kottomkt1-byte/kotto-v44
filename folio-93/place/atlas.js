// A folded paper map, in the same warm inks as the print on the first desk.
// Coordinates describe the illustration; they are independent of any map service.
function foldMap(svg){
 let seed=763;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 // Batch the static print by ink colour so the moving sheet only needs a
 // handful of paths, even on a phone. The route is a separate stroke.
 const blocks=new Map(),trees=new Map();
 const add=(ink,c,d)=>ink.set(c,(ink.get(c)||'')+d);
 const print=ink=>Array.from(ink,([c,d])=>'<path fill="'+c+'" d="'+d+'"/>').join('');
 const rect=(x,y,w,h,c)=>add(blocks,c,'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z');
 let roads='',minor='',walks='',fords='',trails='';
 const X=[-15,106,232,370,505,621,716,836,967,1125],Y=[-12,114,215,392,521,628,738,805,954,1075,1171,1275,1392];
 for(let i=0;i<X.length-1;i++)for(let j=0;j<Y.length-1;j++){
   const l=X[i]+8,t=Y[j]+8,r=X[i+1]-8,b=Y[j+1]-8;
   if([6,14,20,28,43,49,50,63,70,87,95,98].includes(12*i+j)){
     rect(l,t,r-l,b-t,'#bdcd9d');
     for(let n=0;n<29;n++){
       const x=Math.floor(l+8+random()*(r-l-16)),y=Math.floor(t+8+random()*(b-t-16));
       const radius=(random()*6+2).toFixed(2),arc='a'+radius+' '+radius+' 0 1 0 ';
       add(trees,random()>.51?'#a0bd89':'#b3c488','M'+x+' '+y+'m-'+radius+' 0'+arc+2*radius+' 0'+arc+(-2*radius)+' 0Z');
     }
     trails+='M'+l+' '+(t+6)+'Q'+r+' '+(t+5)+' '+(r-9)+' '+b;
     continue;
   }
   const h=b-t>100?3:2, w=r-l>105?3:2;
   const row=Math.floor((b-t)/h),col=Math.floor((r-l)/w);
   for(let cy=0;cy<h;cy++)for(let cx=0;cx<w;cx++){
     if(random()<.066)continue;
     const x=l+cx*col, y=t+cy*row;
     rect(x+3,y+3,col-5-Math.floor(random()*8),row-6-Math.floor(random()*6),['#ded9ce','#d3cbbe','#d6d1c7','#d5d2ca','#dedad1'][Math.floor(random()*5)]);
     if(random()<.48)rect(x+2,y+2,Math.floor(col*.44),Math.floor(row*.35),'#ece7dc');
   }
   if(i%3)minor+='M'+l+' '+(t+row)+'h'+(r-l);
   if(j%2)minor+='M'+(l+col)+' '+t+'v'+(b-t);
 }
 for(const x of X){if([370,836].includes(x))roads+='M'+x+' 0V1380';else minor+='M'+x+' 0V1380'}
 for(const y of Y){if([392,805,1171].includes(y))roads+='M0 '+y+'H1120';else minor+='M0 '+y+'H1120'}
 for(let x of [370,836])for(let y of [392,805,1171])walks+='<path d="M'+(x-21)+' '+(y-11)+'v22m42 0v-22M'+(x-11)+' '+(y-21)+'h22m0 42h-22" stroke="#d4c6b0" stroke-width="7" stroke-dasharray="2 2"/>';
 const water='M-70 647C215 680 335 930 552 990S911 999 1186 1297';
 for(let [w,c] of [[128,'#c3cf9a'],[104,'#f9f2d5'],[96,'#83b6c5'],[91,'#99c6d0']])fords+='<path d="'+water+'" stroke-width="'+w+'" stroke="'+c+'"/>';
 const bridges='M370 754V1038M836 969V1206M112 805H445M621 923V1115';
 const route='M-16 1171H365Q370 1171 370 1166V813Q370 805 378 805H716';
 svg.innerHTML='<path d="M0 0H1120V1380H0Z" fill="#ebe7dc"/>'+print(blocks)+print(trees)+
   '<g fill="none"><path d="'+trails+'" stroke="#fff6cf" stroke-width="3"/><path d="'+minor+'" stroke="#fffcf3" stroke-width="5"/><path d="'+roads+'" stroke="#d9cbb5" stroke-width="31"/><path d="'+roads+'" stroke="#fff9e9" stroke-width="27"/>'+
   fords+'<path d="'+bridges+'" stroke="#b3a996" stroke-width="30"/><path d="'+bridges+'" stroke="#fff8e7" stroke-width="26"/>'+walks+
   '<path d="M48 -20L919 1410" stroke="#eeeadd" stroke-width="27"/><path d="M48 -20L919 1410" stroke="#bcac97" stroke-width="10"/><path d="M48 -20L919 1410" stroke="#fff9f2" stroke-width="6" stroke-dasharray="13 7"/>'+
   '<path d="'+route+'" stroke-width="12" stroke="#fff8dd"/><path id="way" d="'+route+'" stroke="#ce2f1e" stroke-width="8.2" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/></g>';
}

function makePlaceMap({ramp,mix,show}){
 const id=key=>document.getElementById(key);
 const scene=id('placeMap'),paper=id('mapPaper'),arrow=id('unfold');
 const pin=id('photoPin'),shape=id('pinOutline'),shadow=id('pinShade'),photo=id('pinPhoto');
 const pencil=id('lensPencil'),rim=id('pinRim'),note=id('mapNote'),cta=note.querySelector('a');
 const pos=(x,y)=>'translate3d('+x+'px,'+y+'px,0)';
 // The illustration is built once. The red route is the only animated part of the sheet.
 foldMap(id('mapRoads'));
 const road=id('way');
 let phone=null,lastInk=-1,lastTip=-1;
 // The paper has a separate cut and a different street intersection for
 // each orientation. Its transform origin is always the tip of the pin.
 function resize({W:w,H,top,bottom,wide}){
   const h=H-top-bottom;
   const origin=wide?370:621;
   const tx=w*(wide?.742:.50),ty=top+h*(wide?.65:.394);
   const angle=wide?6:-6;
   const unit=(wide?Math.min(w*.117,h*.151):Math.min(w*.226,h*.107))/128;
   const scale=wide?Math.max(w*.00069,H*.00094):Math.max(w/690,(ty+.13*w)/794);
   // In portrait the lower edge of the sheet is visible just above the copy.
   // Keep that edge centered at 55.6% of the unobstructed reading height.
   const edge=wide?575:Math.min(575,.162*h*Math.cos(angle*Math.PI/180)/scale);
   paper.style.height=(805+edge)+'px';
   paper.style.left=-origin+'px';
   paper.style.transformOrigin=origin+'px 805px';
   const path=wide?'M621 1171V813Q621 805 613 805H370':'M370 1171V813Q370 805 378 805H621';
   if(road.getAttribute('d')!==path){
     road.previousElementSibling.setAttribute('d',path);
     road.setAttribute('d',path);
   }
   phone={wide,tx,ty,angle,unit,scale,edge,h};
 }
 function select(p){
   pin.dataset.photo=p.key;
   photo.src=p.img.src;
   // Keep the same local crop as the 01 print and the 04 lens.
   const scale=214/p.crop;
   [photo.width,photo.height]=p.size;
   photo.style.transform=pos(107-p.anchor[0]*scale,107-p.anchor[1]*scale)+' scale('+scale+')';
 }
 function paint(t,start,w,h,ending){
   const cue=ramp(ending,.918,.991)*(1-ramp(t,0,.12));
   arrow.hidden=cue<.01;
   if(!arrow.hidden){arrow.style.opacity=cue;arrow.inert=cue<.7}
   if(t===0){
     if(!scene.hidden){scene.hidden=true;scene.inert=true}
     return;
   }
   scene.hidden=false;
   const portrait=phone&&!phone.wide;
   const desktopWidth=ramp(w/h,1.1,1.6);
   const unit=phone?phone.unit:Math.min(w/1600,h/830);
   const scale=phone?phone.scale:Math.max(w/1600,h/1240);
   const tx=phone?phone.tx:w*mix(.236,.285,desktopWidth),ty=phone?phone.ty:h*.604;
   const slide=ramp(t,portrait?.18:.12,.55);
   const angle=phone?mix(phone.wide?14:-13,phone.angle,slide):mix(-18,mix(-7,-10,desktopWidth),slide);
   const fromX=portrait?tx-w*.19:phone?w+610*scale:-660*scale;
   const fromY=portrait?-(phone.edge+180)*scale:phone?ty+h*.07:h+440*scale;
   // The transform origin is the route's final printed intersection. This
   // point lands under the pin even when the paper is rotated or resized.
   paper.style.transform=pos(mix(fromX,tx,slide),mix(fromY,ty,slide))+
     ' rotate('+angle+'deg) scale('+scale+')';
   const ink=phone?ramp(t,.64,.82):ramp(t,.63,.81);
   if(ink!==lastInk){
     road.setAttribute('stroke-dashoffset',1-ink);
     road.style.visibility=ink?'visible':'hidden';
     lastInk=ink;
   }

   // Keep the original pencil stroke centred on the print until its rim
   // takes over. The point and its shadow land at the same intersection.
   const round=portrait?ramp(t,.18,.48):ramp(t,.12,.46);
   const fill=portrait?ramp(t,.245,.45):ramp(t,.225,.445);
   const tip=phone?ramp(t,.51,.67):ramp(t,.49,.65);
   const settle=portrait?ramp(t,.07,.654):ramp(t,.085,.64);
   const x=mix(start.endX,tx,portrait?ramp(t,.126,.57):settle);
   const y=mix(start.endY,ty-195*unit,settle)-Math.sin(Math.PI*settle)*h*(portrait?.085:.054);
   const sx=mix(start.rx/128,unit,round),sy=mix(start.ry/128,unit,round);
   const center=pos(x,y)+' rotate('+(-6*(1-round))+'deg) ';
   pencil.style.transform=center+'scale('+(128*sx/260)+','+(128*sy/260)+')';
   const handoff=ramp(t,.398,.513);
   show(pencil,1-handoff);
   show(rim,handoff);
   pin.style.transform=center+'scale('+sx+','+sy+')';
   show(pin,fill);
   // Ease the bottom of a circular cubic into a single pointed tip.
   if(tip!==lastTip){
     const bottom=mix(128,195,tip),control=mix(71,25,tip),by=mix(128,153,tip);
     shape.setAttribute('d','M0 '+bottom+' C'+(-control)+' '+by+' -128 74 -128 0 C-128 -171 128 -171 128 0 C128 74 '+control+' '+by+' 0 '+bottom+' Z');
     lastTip=tip;
   }
   shadow.style.transform=pos(tx,ty)+' scale('+unit+')';
   show(shadow,ramp(tip,.18,1)*.82);
   const text=ramp(t,.795,phone?.92:.91);
   const action=ramp(t,.86,phone?.967:.956);
   note.style.transform=portrait?pos(0,h*.042*(1-text)):pos(w*(phone?-.028:.028)*(1-text),0);
   show(note,text);
   show(cta,action);
   scene.inert=action<.82;
 }
 return {select,paint,resize};
}
