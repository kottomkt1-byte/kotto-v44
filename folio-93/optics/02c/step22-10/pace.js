/* Fill the gaps between coarse wheel/touch samples without moving the page.
   Keep only the latest destination and land exactly at the authored stop. */
window.v44Pace=function(render){
 let value,target,raf=0,previous=0,until=0;
 function cancel(){
  cancelAnimationFrame(raf);
  raf=0;value=target=undefined;
 }
 function tick(now){
  raf=0;
  const dt=Math.max(0,now-previous);
  previous=now;
  const distance=target-value;
  const next=now>=until||Math.abs(distance)<.02?target:value+distance*(1-Math.exp(-dt/29));
  value=next;
  if(value!==target)raf=requestAnimationFrame(tick);
  render(value);
 }
 function push(n,instant=false){
  if(instant||value===undefined){
   cancel();value=target=n;render(n);return;
  }
  if(n===target)return;
  const reversed=(target-value)*(n-target)<0;
  target=n;
  // Never keep travelling in the old direction after a reversal.
  if(reversed||Math.abs(n-value)<=1){
   cancel();value=target=n;render(n);return;
  }
  const now=performance.now();
  until=now+91;
  if(!raf){
   previous=now;
   raf=requestAnimationFrame(tick);
  }
 }
 push.cancel=cancel;
 return push;
};
