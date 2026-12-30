import {letters} from './letters.js?v=16-4';

// Inner eyewire traced in the original aspect ratio of each photograph.
// cx,cy identify the visual axis, x,y the resting alignment with the type.
// Each cubic segment starts at the end of the preceding segment.
const wide={w:768,h:432,x:228,y:224,cx:433,cy:230,outline:[
 [229,144,298,93,399,78],[535,58,624,77,664,145],
 [710,226,661,333,571,378],[480,422,351,422,286,355],[250,319,227,266,228,224]]};
const tall={w:243,h:432,x:16,y:218,cx:126,cy:221,outline:[
 [16,158,85,130,148,128],[211,124,256,150,259,202],
 [261,272,188,307,133,311],[70,316,17,288,16,218]]};

// A parallel viewing ray enters a positive meniscus at radius r. Refract
// into the front sphere, intersect the rear sphere, then refract into air.
// Units are mm. These are virtual surfaces, not a prescription for the frame.
function objectRadius(r,depth){
 const n=1.52,front=58,rear=130,thickness=4.6;
 const z=front-Math.sqrt(front*front-r*r);
 const u=-Math.asin(r/front)+Math.asin(r/(front*n));
 const s=Math.sin(u),c=Math.cos(u),k=thickness+rear-z;
 const b=k*c-r*s;
 const travel=b-Math.sqrt(b*b-r*r-k*k+rear*rear);
 const x2=r+travel*s,z2=z+travel*c;
 const normal=-Math.asin(x2/rear);
 const v=normal+Math.asin(n*Math.sin(u-normal));
 return x2+(thickness+depth-z2)*Math.tan(v);
}

const steps=512,turn=2*Math.PI;
// Invert the lens map once. A smooth blend at the bevel keeps the printed
// strokes continuous and tangent to their original shape at the boundary.
function magnification(depth){
 const table=new Float32Array(steps+1);
 for(let i=1;i<=steps;i++){
  const fraction=i/steps,source=fraction*24;
  let lo=source,hi=32;
  for(let j=0;j<22;j++){
   const r=(lo+hi)/2;
   if(objectRadius(r,depth)<source)lo=r;else hi=r;
  }
  const t=Math.max(0,(fraction-.23)/.77);
  table[i]=((lo+hi)/(2*source)-1)*(1-t*t*(3-2*t));
 }
 table[0]=table[1];
 return table;
}

// Parameterise the asymmetric outline by angle. Every ray from the visual
// axis meets it once. Use an interpolated radius rather than a bounding oval.
function aperture(plate){
 const p=plate,points=[];
 let x=p.x,y=p.y;
 for(const [a,b,c,d,e,f] of p.outline){
  for(let i=0;i<80;i++){
   const t=i/80,s=1-t;
   const dx=s*s*s*x+3*s*s*t*a+3*s*t*t*c+t*t*t*e-p.cx;
   const dy=s*s*s*y+3*s*s*t*b+3*s*t*t*d+t*t*t*f-p.cy;
   points.push({angle:Math.atan2(dy,dx),radius:Math.hypot(dx,dy)});
  }
  x=e;y=f;
 }
 points.sort((a,b)=>a.angle-b.angle);
 const first=points[0],last=points.at(-1);
 points.unshift({angle:last.angle-turn,radius:last.radius});
 points.push({angle:first.angle+turn,radius:first.radius});
 const table=new Float32Array(steps+1);
 let j=0;
 for(let i=0;i<=steps;i++){
  const angle=i/steps*turn-Math.PI;
  while(points[j+1].angle<angle)j++;
  const l=points[j],r=points[j+1];
  table[i]=l.radius+(r.radius-l.radius)*(angle-l.angle)/(r.angle-l.angle);
 }
 return table;
}
const sample=(a,t)=>{const i=t|0;return i>=steps?a[steps]:a[i]+(a[i+1]-a[i])*(t-i)};
function optics(plate){
 const radii=aperture(plate),gain=magnification(plate===tall?25:32);
 return (x,y)=>{
  const angle=(Math.atan2(y,x)/turn+.5)*steps;
  const r=Math.sqrt(x*x+y*y)/sample(radii,angle);
  return r>=1?0:sample(gain,r*steps);
 };
}

// Optical spacing for the six syllables. '포' and '그' need additional room
// at their nearly touching bottom strokes. Coordinates are in font units.
const offsets=[0,931,1849,2835,3784,4715];
const unit=v=>v.toFixed(2);
const px=v=>unit(v)+'px';
const svgNS='http://www.w3.org/2000/svg';
export function createRefraction(page){
 const plate=page.querySelector('.f-plate'),word=page.querySelector('.f-word');
 if(word.textContent.trim()!=='타이포그래피')return null;
 const svg=document.createElementNS(svgNS,'svg');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('focusable','false');
 svg.classList.add('f-vector');
 svg.innerHTML='<defs><radialGradient id="through-glass" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffebc9"/><stop offset="1" stop-color="#fff9ed"/></radialGradient></defs><path fill="url(#through-glass)"/>';
 const curve=svg.querySelector('path'),light=svg.querySelector('radialGradient');
 word.after(svg);
 let lens,refract,zoom,centre,axis,baseline,em,start,travel,entry,top;
 let previous=NaN;
 function layout(portrait){
  const w=page.clientWidth,h=page.clientHeight;
  if(!w||!h)return;
  const p=portrait?tall:wide;
  if(lens!==p){lens=p;refract=optics(p)}
  const style=getComputedStyle(word);
  em=parseFloat(style.fontSize);
  start=parseFloat(style.left);
  // At rest the rim sits in the inter-letter space after 타 or 타이.
  const edge=start+em*(portrait ? .992 : 1.795);
  const line=h*.51;
  zoom=Math.max((w-edge)/(p.w-p.x),line/p.y,(h-line)/(p.h-p.y),portrait?0:edge/p.x);
  const x=edge-p.x*zoom,y=line-p.y*zoom;
  centre=x+p.cx*zoom;
  axis=y+p.cy*zoom;
  baseline=line+.372*em;
  travel=Math.min(w*.365,em*(portrait?2.54:3.1));
  entry=Math.min(start*.68,em*.51);
  Object.assign(plate.style,{inset:'auto',left:px(x),top:px(y),width:px(p.w*zoom),height:px(p.h*zoom)});
  // Restrict repainting to the type band, including curved ascenders.
  top=line-.8*em;
  Object.assign(svg.style,{top:px(top),height:px(1.6*em)});
  light.setAttribute('cy',unit(axis-top));
  light.setAttribute('r',unit(centre-edge));
  previous=NaN;
 }
 function draw(pass){
  if(!lens||pass===previous)return;
  const shift=travel*Math.max(0,pass);
  const ox=centre+shift,oy=axis,left=start-entry*pass;
  const scale=em/1000;
  // Move the glass and all control points in the same scroll frame. No
  // per-frame layout reads, texture sampling, filters or second copy of type.
  let path='';
  for(let i=0;i<letters.length;i++){
   const x0=left+offsets[i]*scale;
   for(const command of letters[i]){
    path+=command[0];
    for(let j=1;j<command.length;j+=2){
     const x=x0+command[j]*scale,y=baseline-command[j+1]*scale;
     const dx=x-ox,dy=y-oy;
     const delta=refract(dx/zoom,dy/zoom);
     path+=unit(x+delta*dx)+' '+unit(y+delta*dy-top)+' ';
    }
   }
  }
  plate.style.transform='translate3d('+px(shift)+',0,0)';
  light.setAttribute('cx',unit(ox));
  curve.setAttribute('d',path);
  if(Number.isNaN(previous))page.classList.add('f-projected');
  previous=pass;
 }
 function clear(){
  page.classList.remove('f-projected');
  plate.removeAttribute('style');
  previous=NaN;
 }
 return {layout,draw,clear};
}
