'use strict';
// Only instantiate one layout. The other template loads no images and
// never registers handlers that could compete with the active scroll.
function placeFinish(t){
 const bar=document.querySelector('.lastLinks');
 const amount=Math.min(1,Math.max(0,(t-.74)/.24));
 bar.inert=amount<.9;
 bar.style.opacity=amount;
 bar.style.visibility=amount?'visible':'hidden';
}
(()=>{
 const touch=matchMedia('(max-width:760px), (max-aspect-ratio:11/10), (pointer:coarse) and (max-height:560px)').matches;
 const name=touch?'mobile':'desktop';
 // The templates, styles and animation share the same release.
 const revision=new URL(document.currentScript.src).search;
 const load=(path,style=false)=>new Promise((ok,fail)=>{
   const node=document.createElement(style?'link':'script');
   const url='place/'+path+revision;
   if(style){node.rel='stylesheet';node.href=url}
   else{node.src=url;node.async=false}
   node.onload=ok;node.onerror=()=>fail(new Error('Could not load '+path));document.head.append(node);
 });
 const id=n=>document.getElementById(n);
 const nav=id('placeNav');
 const footer=id('fallback');
 function fallback(e){
   console.error(e);
   id('reel')?.remove();
   footer.hidden=false;
   document.documentElement.classList.remove('loading');
 }
 async function mount(){
   if(!window.gsap||!window.ScrollTrigger)throw Error('ScrollTrigger unavailable');
   document.documentElement.classList.add('loading',name);
   const css=load(name+'.css',true);
   const model=load(touch?'district.js':'theatre.js');
   const main=id(name).content;
   main.querySelector('#unfold, #vellum').before(id('outro').content);
   id('outro').remove();
   document.body.insertBefore(main,nav);
   id('desktop').remove();id('mobile').remove();
   document.querySelector('.navKey').onclick=()=>nav.showModal();
   id('closeNav').onclick=()=>nav.close();
   nav.addEventListener('click',e=>{
     if(e.target===nav||e.target.closest('[data-go],a'))nav.close();
   });
   await Promise.all([css,model,touch?null:load('atlas.js')]);
   await load(name+'.js');
   footer.hidden=true;
   document.documentElement.classList.remove('loading');
 }
 mount().catch(fallback);
})();
