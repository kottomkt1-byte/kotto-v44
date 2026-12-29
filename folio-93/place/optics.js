'use strict';
// Use the same pencil pressure and overlap on the print and the optical rim.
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
     d+=point(p,1);rimPath+=point(ring[i],mobile?1.21:1);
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
 const tap=id('lensTap');
 let w,h,photo,layout,insets,previous=-1;

 function fitPhoto(){
   if(!photo||!layout)return;
   const [iw,ih]=photo.size,[ax,ay]=photo.anchor;
   const k=Math.max(w/iw,h/ih)*1.105;
   const left=Math.max(w-iw*k,Math.min(0,(tap?layout.cx:w*.71)-ax*k));
   const top=Math.max(h-ih*k,Math.min(0,layout.cy-ay*k));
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
 function measure(width,height,safe){
   w=width;h=height;insets=safe;
   // Resizing while revisiting 01 can leave the entire district display:none.
   if(!heading.offsetWidth){layout=null;return}
   const {top=0,bottom=0,wide=false,pad=0}=safe||{};
   const portrait=!!safe&&!wide;
   const usable=h-top-bottom;
   const widths=rows.map(el=>el.offsetWidth);
   const endX=(w-widths[0])/2+word.offsetWidth*.486;
   const finalY=top+usable*(portrait?.482:.5);
   const endY=finalY-heading.offsetHeight/2+rows[0].offsetTop+rows[0].offsetHeight*.527;
   const radius=portrait?Math.min(w*.415,usable*.222):
     wide?Math.min(w*.202,usable*.342):Math.min(w*.216,h*.382);
   const cx=portrait?w*.5:wide?Math.min(w*.73,w-pad-radius-w*.024):w*.716;
   const cy=top+usable*(portrait?.342:.5);
   const left=Math.max(pad,w*(w/h<1.4?.054:.069));
   const initialScale=portrait?.927:Math.min(wide?.78:.63,(cx-radius-left-w*.032)/widths[1]);
   layout={cx,cy,radius,widths,left,initialScale,endX,endY,top,usable,finalY,portrait,lineHeight:rows[0].offsetHeight,
     rx:word.offsetWidth*.585,ry:rows[0].offsetHeight*.565};
   if(tap){
     Object.assign(tap.style,{left:cx+'px',top:cy+'px',width:radius*2+'px',height:radius*2+'px'});
   }
   fitPhoto();
 }
 function paint(t,cam,route=0){
   if(t===0&&previous===0)return;
   previous=t;
   plane.hidden=t===0;
   if(tap)tap.hidden=t<.27||t>.565;
   if(t===0){
     show(heading,0);placeFinish(0);return;
   }
   if(!layout)measure(w,h,insets);
   const {cx,cy,radius,widths,left,initialScale,endX,endY,rx,ry,lineHeight,top,usable,finalY,portrait}=layout;
   const approach=ramp(t,.014,.282),turn=ramp(t,.012,.17);
   const focus=ramp(t,.069,.285),copy=ramp(t,.203,.307);
   const write=ramp(t,.361,.588),lift=ramp(t,.569,.718);
   const across=ramp(t,.594,.827),land=ramp(t,.729,.926);
   const unfold=ramp(t,.5,.72),compose=ramp(t,.61,.803);
   const settle=ramp(t,.668,.911);
   const lampX=cam.x+cam.z*484,lampY=cam.y+cam.z*1271;
   const midRadius=Math.min(h*.12,rx*.94);
   // On a phone the photo and its outline lower together to meet the type.
   // In landscape the line travels over the type from the right instead.
   const lower=ramp(t,.568,.911);
   const x=mix(mix(lampX,cx,approach),endX,portrait?ramp(t,.586,.843):across);
   const originY=mix(lampY,cy,approach);
   const y=portrait?mix(originY,endY,lower):
      mix(mix(originY,top+usable*.227,lift),endY,land);
   const r=mix(mix(cam.z*42,radius,approach),midRadius,portrait?ramp(t,.556,.81):lift);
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
   const edge=unfold*(Math.hypot(cx,Math.max(cy,h-cy))+w*.09);
   const mask='radial-gradient(circle at '+cx+'px '+cy+'px,#000 '+Math.max(0,edge-.07*w)+'px,transparent '+(edge+.07*w)+'px)';
   paper.style.maskImage=paper.style.webkitMaskImage=unfold===1?'none':mask;
   show(paper,unfold>0?1:0);
   const leave=ramp(route,.012,.295);
   show(heading,copy*(1-leave));
   const centerY=(portrait?mix(top+usable*.704,finalY,ramp(t,.569,.924)):
      finalY+.066*usable*Math.sin(Math.PI*ramp(t,.597,.917)))+(1-copy)*usable*.022;
   const scale=mix(initialScale,1,settle);
   const kern=lineHeight*.103*(1-settle);
   word.style.left=kern+'px';
   rows.forEach((row,n)=>{
     const centerX=portrait?w/2-(n?0:kern*scale/2):
        mix(left+(widths[n]/2-(n?0:kern))*initialScale,w/2,compose);
     const shiftY=(n?1:-1)*lineHeight*.5*(scale-1);
     const dx=portrait?0:w*(tap?-.035:.035)*leave;
     const dy=portrait?usable*.035*leave:-h*.012*leave;
     row.style.transform=pos(centerX-w*.5+dx,centerY-h*.5+shiftY+dy)+' scale('+(scale-.055*leave)+')';
     const localX=(cx-centerX)/scale+widths[n]/2;
     const localY=(cy-centerY)/scale+(1-n)*lineHeight;
     row.style.setProperty('--center',localX+'px '+localY+'px');
     row.style.setProperty('--cut',edge/scale+'px');
   });
   placeFinish(ramp(t,.843,.983)*(1-ramp(route,.016,.22)));
   // The next scene continues this physical stroke from the measured word.
   return layout;
 }
 return {paint,select,measure};
}
