'use strict';
// The streets on blue-map.webp use a 2000 × 1800 plane. Its centre is the
// destination crossing. Round the elbows without moving either endpoint.
function tracePlaceRoute(points,corner){
 let d='M'+points[0];
 for(let i=1;i<points.length-1;i++){
   const [x,y]=points[i];
   const approach=([a,b])=>{
     const f=Math.min(.38,corner/Math.hypot(a-x,b-y));
     return [x+f*(a-x),y+f*(b-y)];
   };
   d+='L'+approach(points[i-1])+'Q'+points[i]+' '+approach(points[i+1]);
 }
 return d+'L'+points[points.length-1];
}

function makePlaceMap({ramp,mix,show}){
 const id=k=>document.getElementById(k);
 const scene=id('placeMap'),paper=id('mapPaper'),windowEl=id('mapWindow'),streets=id('mapRoads');
 const note=id('mapNote'),cta=note.querySelector('a'),unfold=id('unfold');
 const road=id('way'),border=id('wayBorder');
 let target,lastInk=-1;

 function measure({w,top,usable,portrait,u}){
   // Only expose the map to layout while measuring, never to pointer input.
   const hidden=scene.hidden;
   scene.hidden=false;
   scene.style.setProperty('--noteY',top+usable*(portrait?.166:.358)+'px');
   const left=note.offsetLeft+cta.offsetLeft+3*u;
   const bottom=note.offsetTop+cta.offsetTop+cta.offsetHeight+(portrait?7:13)*u;
   const right=left+cta.offsetWidth;
   scene.hidden=hidden;

   const angle=portrait?8:-12;
   const z=portrait?w/756:Math.max(w/1440,usable/1070);
   const x=w*(portrait?.505:.761);
   const y=portrait?top+usable*.723:Math.min(top+usable*.686,bottom+41*z);
   const r=portrait?Math.min(w*.213,usable*.107):Math.min(w*.089,usable*.152);
   target={x,y,r,portrait};
   const a=angle*Math.PI/180,c=Math.cos(a)*z,s=Math.sin(a)*z;
   const cross=(i,j)=>[x+i*c-j*s,y+j*c+i*s];
   streets.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+z+') translate(-1000px,-900px)';
   windowEl.style.transformOrigin=x+'px '+y+'px';
   // The line leaves the pin, turns clear of the print, then underlines the link.
   const points=[[x,y]];
   if(portrait){
     const north=Math.min(539,(y-bottom-42*u)/c);
     const edge=Math.max(right+7*u,w*.849);
     points.push(cross(252,0),cross(252,-north),cross(126,-north),[edge,bottom]);
   }else{
     points.push(cross(-267,0),cross(-267,-130),cross(-402,-130),[right-24*u,bottom]);
   }
   points.push([left,bottom]);
   const d=tracePlaceRoute(points,(portrait?15:16)*u);
   road.setAttribute('d',d);
   border.setAttribute('d',d);
 }

 function paint(t,ending,origin){
   const cue=ramp(ending,.914,.992)*(1-ramp(t,0,.12));
   unfold.hidden=cue<.01;
   if(!unfold.hidden){unfold.style.opacity=cue;unfold.inert=cue<.7}
   if(!t){
     if(!scene.hidden){scene.hidden=true;scene.inert=true}
     return;
   }
   scene.hidden=false;
   const {x,y,r,portrait}=target;
   const plane=ramp(t,.145,.555);
   show(paper,plane);
   windowEl.style.transform='scale('+(1.24-.24*ramp(t,.21,.64))+')';
   // Let the strokes beside the ㅇ clear before the photograph moves across them.
   const fly=ramp(t,.114,.65),bend=Math.sin(Math.PI*fly);
   const radius=mix(origin.endRadius,r,ramp(t,.13,.59))+(portrait?.29:.46)*r*bend;
   const cx=mix(origin.endX,x,fly)-(portrait?.22*r:0)*bend;
   const cy=mix(origin.endY,y-1.55*r,fly)-(portrait?.36:.78)*r*bend;
   // Wait for the tip to land. Paint only the two short paths above the map.
   const ink=ramp(t,.651,.963);
   if(ink!==lastInk){
     const offset=1-ink;
     for(const path of [border,road]){
       path.setAttribute('stroke-dashoffset',offset);
       path.style.visibility=ink?'visible':'hidden';
     }
     lastInk=ink;
   }
   const text=ramp(t,.756,.896),action=ramp(t,.804,.946);
   note.style.transform='translate3d(0,'+((portrait?20:36)*(1-text))+'px,0)';
   show(note,text);show(cta,action);
   scene.inert=action<.84;
   return {x:cx,y:cy,r:radius};
 }
 return {measure,paint};
}
