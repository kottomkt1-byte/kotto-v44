// The two paths are registered to the bright inner folds in the wide and
// portrait gate photographs. The endpoints are measured from the live works.
const S=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const mix=(a,b,k)=>a+(b-a)*k;
const ns='http://www.w3.org/2000/svg';
export function transfer(svg){
  const strands=[];
  for(let i=0;i<2;i++){
    strands[i]=[];
    for(let j=0;j<5;j++){
      const path=document.createElementNS(ns,'path');
      path.setAttribute('fill','url(#foil)');svg.appendChild(path);
      strands[i].push(path);
    }
  }
  let active=false;
  return (state,w,h,m,box)=>{
    let t=state.handoff;
    if(!box||t<=.065||t>=.81){
      if(active){svg.style.display='none';active=false}
      return;
    }
    if(!active){svg.style.display='block';active=true}
    const [left,top,sw,sh]=box;
    svg.setAttribute('width',w);svg.setAttribute('height',h);
    const b=state.metrics.services-state.scroll+state.workShift;
    const bloom=S((t-.18)/.36);
    for(let i=0;i<2;i++){
      const d=i?1:-1;
      const [x,y,rw,rh]=state.metrics.works[i];
      const target=[x+rw*(i?.51:.48),y+b+rh*.52];
      const at=([u,v])=>[left+sw*u,top+sh*v-b];
      const origin=i?[[.538,.093],[.491,.338],[.578,.754],[.715,.804]]:
                     [[.498,.215],[.456,.444],[.423,.753],[.294,.793]];
      const [a,c,e,z]=origin.map(at);
      const line=(p,q,k)=>p.map((v,j)=>mix(v,q[j],k));
      const vec=(dx,dy)=>[target[0]+rw*dx*d,target[1]+rh*dy-b];
      for(let n=0;n<5;n++){
        const lane=(n-2)/2;
        const u=S((t-.095-.016*n)/.56);
        const width=Math.min(w,h)*(.0014+.0048*Math.sin(Math.PI*u))*(1-.28*Math.abs(lane));
        const start=line(a,vec(.10+lane*.024,-.393+lane*.066),u);
        const p=line(c,vec(.35,-.110+lane*.12),u);
        const q=line(e,vec(-.72,.044+lane*.146),u);
        const end=line(z,vec(.09,.32+lane*.092),u);
        const spread=lane*Math.min(w,h)*(.004+.054*Math.sin(Math.PI*u));
        p[0]+=d*spread;q[1]+=spread;
        q[0]-=d*rw*.19*bloom*(1-u);
        const str=arr=>arr.map(v=>v.toFixed(1)).join(' ');
        const path=strands[i][n];
        path.setAttribute('d','M'+str(start)+' C'+str(p)+' '+str(q)+' '+str(end)+' C'+str([q[0]+d*width,q[1]+width])+' '+str([p[0]+d*width*1.7,p[1]])+' '+str(start)+'Z');
        path.style.opacity=String((.64-.195*Math.abs(lane))*S((t-.066)/.144)*(1-S((t-.33)/.247)));
      }
    }
  };
}
