// A brief glass tap, shutter, paper rustle or latch. Audio is created only on request.
const sounds=(()=>{
 let ctx,enabled=false,noise,bus;
 const key=$('#sound');
 function pulse(id){
  if(!enabled||!ctx)return;
  const t=ctx.currentTime;
  const impulse=(hz,amp,length,when=0)=>{
   const tone=ctx.createOscillator(),env=ctx.createGain(),a=t+when;
   tone.frequency.setValueAtTime(hz,a);env.gain.setValueAtTime(0,a);
   env.gain.linearRampToValueAtTime(amp,a+.003);env.gain.exponentialRampToValueAtTime(.00005,a+length);
   tone.connect(env).connect(bus);tone.start(a);tone.stop(a+length+.01);
  };
  const slide=(hz,gain,duration,delay=0)=>{
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain(),a=t+delay;
   src.buffer=noise;filter.type='bandpass';filter.frequency.setValueAtTime(hz,a);
   filter.frequency.exponentialRampToValueAtTime(hz*.53,a+duration);filter.Q.value=.85;
   env.gain.setValueAtTime(0,a);env.gain.linearRampToValueAtTime(gain,a+duration*.23);
   env.gain.exponentialRampToValueAtTime(.0001,a+duration);
   src.connect(filter).connect(env).connect(bus);src.start(a);src.stop(a+duration)
  };
  if(id==='glass'){impulse(1478,.066,.46);impulse(3721,.021,.235);slide(770,.041,.29)}
  if(id==='switch'){slide(2380,.27,.041);impulse(427,.087,.063);slide(950,.18,.042,.039)}
  if(id==='paper'){slide(1630,.092,.25);slide(4250,.05,.28,.075)}
  if(id==='door'){slide(630,.12,.53);slide(1390,.22,.084,.28);impulse(285,.15,.115,.32)}
 }
 key.onclick=async()=>{
  if(!ctx){
   const C=window.AudioContext||window.webkitAudioContext;
   if(!C){key.hidden=true;return}
   ctx=new C();bus=ctx.createGain();bus.gain.value=.57;bus.connect(ctx.destination);
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
   const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
  }
  enabled=!enabled;
  key.setAttribute('aria-pressed',String(enabled));
  key.title=enabled?'효과음 끄기':'효과음 켜기';key.setAttribute('aria-label',key.title);
  if(enabled){await ctx.resume();pulse('glass')}else await ctx.suspend();
 };
 return {pulse}
})();
