// 타이포그래피 — outlines for the curved glass. One unit grid per
// syllable. Subdivide long strokes so a straight stem can refract in
// the middle even if both ends have passed the edge of the lens.
const bar=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
function round(x,y,w,h,r){
 return [[x+r,y],[x+w-r,y],[x+w,y,x+w,y+r],[x+w,y+h-r],[x+w,y+h,x+w-r,y+h],
         [x+r,y+h],[x,y+h,x,y+h-r],[x,y+r],[x,y,x+r,y]];
}
function contours(...paths){
 const out=[];
 for(const pts of paths){
  let [x,y]=pts[0];
  const pt=(cmd,u,v)=>out.push([cmd,Math.round(u),Math.round(810-v)]);
  pt('M',x,y);
  for(const segment of [...pts.slice(1),pts[0]]) {
   const [a,b,h=a,k=b]=segment;
   const n=Math.max(1,Math.ceil((Math.hypot(x-a,y-b)+Math.hypot(a-h,b-k))/42));
   for(let j=1;j<=n;j++){
    const t=j/n,s=1-t;
    if(segment.length===2)pt('L',x*s+a*t,y*s+b*t);
    else pt('L',s*s*x+2*s*t*a+t*t*h,s*s*y+2*s*t*b+t*t*k);
   }
   x=h;y=k;
  }
  out.push(['Z']);
 }
 return out;
}
const upright=bar(634,4,159,880);
const pair=(x,y,w,h,b=139)=>[
 bar(x,y,w,b),bar(x+72,y+b,146,h-2*b),bar(x+w-218,y+b,146,h-2*b),
 bar(x-14,y+h-b,w+28,b)
];
export const letters=[
 contours([[31,53],[535,53],[535,193],[185,193],[185,313],[510,313],[510,449],[185,449],[185,570],[185,605,219,605],[377,605],[474,605,565,588],[580,722],[476,749,337,749],[155,749],[31,749,31,622]],
  [[636,4],[792,4],[792,332],[910,332],[910,476],[792,476],[792,884],[636,884]]),
 contours(round(38,37,526,754,262),
  [[303,184],[184,184,184,370],[184,455],[184,647,303,647],[419,647,419,455],[419,370],[419,184,303,184]],
  upright),
 contours(...pair(80,63,746,474,125),[[379,583],[527,583],[527,695],[896,695],[896,836],[8,836],[8,695],[379,695]]),
 contours([[84,65],[777,65],[777,264],[777,471,740,620],[579,604],[615,434,615,212],[84,212]],bar(11,692,850,143)),
 contours([[21,60],[406,60],[406,459],[170,459],[170,593],[170,614,196,614],[337,614,451,595],[467,724],[363,748,154,748],[21,748,21,623],[21,329],[262,329],[262,194],[21,194]],
  [[491,15],[628,15],[628,315],[706,315],[706,1],[846,1],[846,887],[706,887],[706,451],[628,451],[628,840],[491,840]]),
 contours(...pair(36,63,491,670),upright)
];
