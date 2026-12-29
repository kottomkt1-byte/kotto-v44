import {media,sku,pad} from './model-looks.js?v=3';

// Slides are inert previews, never a second set of working links or controls.
// The only content update is the final handoff to the existing product state.
function preview(source,dir,{s,group}){
  const shell=document.createElement('div');
  shell.className='v-cover v-guest'+(dir===-1?' is-prev':'');
  shell.dataset.look=s.index;
  shell.classList.toggle('swapped',group.order[0]===1);
  shell.inert=true;
  shell.setAttribute('aria-hidden','true');
  const frame=source.cloneNode(true);
  shell.append(frame);
  frame.style.transform='';
  frame.removeAttribute('id');
  frame.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  frame.querySelector('.v-opening')?.remove();
  frame.querySelectorAll('[data-sku]').forEach(el=>el.textContent=sku(group.cover[0]));
  frame.querySelectorAll('[data-counter]').forEach(el=>el.textContent=pad(s.index+1));
  const label=frame.querySelector('.v-yellow span, .v-comp-top h2');
  if(label)label.textContent=group.story.compare;
  const shots=s.comparing?group.pair:group.cover;
  const images=[...frame.querySelectorAll('.v-shot')].map((button,i)=>{
    const photo=button.querySelector('img');
    photo.loading='eager';
    photo.src=media(shots[i].src);
    photo.alt='';
    if(s.comparing){
      const coords=group.story.positions[group.order[i]];
      ['scale','x','y','mscale','mx','my'].forEach((k,j)=>button.style.setProperty('--'+k,coords[j]+'%'));
    }
    return photo;
  });
  return {shell,s,dir,images};
}

export function dragSlides({cover,gsap,reduced,signal,start,prepare,done,request}){
  const outer=cover.parentElement;
  let active,slide,pointer,release,offset=0,width=1,block=false;
  const translate=(el,x)=>{el.style.transform=`translate3d(${x}px,0,0)`;};
  function move(x){
    offset=gsap.utils.clamp(-width,width,x);
    const dir=offset<0?1:-1;
    if(!slide||slide.dir!==dir){
      slide?.shell.remove();
      slide=preview(active,dir,prepare(dir));
      outer.append(slide.shell);
    }
    translate(active,offset);
    translate(slide.shell,offset+dir*width);
  }
  function reset(){
    if(release)gsap.ticker.remove(release);
    if(pointer && cover.hasPointerCapture(pointer.id))cover.releasePointerCapture(pointer.id);
    if(active)active.style.removeProperty('transform');
    slide?.shell.remove();
    cover.classList.remove('v-dragging');
    release=pointer=slide=active=null;
    offset=0;
  }
  function settle(advance,speed){
    const {s,dir,images}=slide;
    const target=advance?-dir*width:0;
    const initial=offset-target;
    function finish(){
      reset();
      if(!advance)return;
      if(images.every(i=>i.complete&&i.naturalWidth))done(s);
      else request(dir);
    }
    if(reduced.matches||Math.abs(initial)<1){finish();return;}
    // Critically damped spring. Preserve release speed without overshooting.
    const t0=performance.now();
    const v=gsap.utils.clamp(-width*8,width*8,speed*1000);
    const k=advance?28:35;
    release=()=>{
      const t=(performance.now()-t0)/1000;
      const x=target+(initial+(v+k*initial)*t)*Math.exp(-k*t);
      if(t>.285||Math.abs(x-target)<.65||Math.sign(x-target)!==Math.sign(initial)){finish();return;}
      move(x);
    };
    gsap.ticker.add(release);
  }
  function down(e){
    if(pointer && e.pointerId!==pointer.id){reset();return;}
    if(!e.isPrimary||e.button!==0||window.visualViewport?.scale>1)return;
    block=false;
    if(e.target.closest('button:not(.v-shot),a'))return;
    const caught=!!release;
    if(caught){
      gsap.ticker.remove(release);release=null;
      cover.setPointerCapture(e.pointerId);
      block=true;
    }
    pointer={id:e.pointerId,first:e.clientX,top:e.clientY,x:e.clientX,t:e.timeStamp,
      caught,origin:offset,velocity:0,tracking:caught};
  }
  function track(e){
    const p=pointer;
    if(!p||p.id!==e.pointerId)return;
    const dx=e.clientX-p.first,dy=e.clientY-p.top;
    if(!p.tracking){
      if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
      if(Math.abs(dx)<1.25*Math.abs(dy)){pointer=null;return;}
      const comparing=start();
      active=cover.querySelector(comparing?'#v-compare':'.v-poster');
      width=cover.offsetWidth;
      cover.classList.add('v-dragging');
      cover.setPointerCapture(p.id);
      p.tracking=true;block=true;
    }
    if(e.clientX!==p.x){
      p.velocity=(e.clientX-p.x)/Math.max(e.timeStamp-p.t,8);
      p.x=e.clientX;p.t=e.timeStamp;
    }
    move(p.origin+dx);
  }
  function up(e){
    if(e.type==='lostpointercapture'&&e.target!==cover)return;
    const p=pointer;
    if(!p||p.id!==e.pointerId)return;
    pointer=null;
    if(!p.tracking)return;
    const cancelled=e.type!=='pointerup';
    const v=cancelled||e.timeStamp-p.t>55?0:p.velocity;
    const speed=Math.sign(offset)*v;
    const next=!cancelled&&speed>-.2&&(Math.abs(offset)>.36*width||(Math.abs(offset)>12&&speed>.48));
    settle(next,v);
  }
  // Capture on the parent so a returning slide is catchable over either photo.
  outer.addEventListener('pointerdown',down,{signal});
  outer.addEventListener('pointermove',track,{signal});
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    window.addEventListener(type,up,{signal});
  }
  outer.addEventListener('click',e=>{
    if(block && e.detail){block=false;e.preventDefault();e.stopImmediatePropagation();}
  },{capture:true,signal});
  outer.addEventListener('dragstart',e=>e.preventDefault(),{signal});
  for(const type of ['resize','blur','pagehide'])window.addEventListener(type,reset,{signal});
  return {reset};
}
