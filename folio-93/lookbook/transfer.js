// The same "exposure" transition as the V44 service directory.
(()=>{
 const root=document.documentElement;
 function expose(e,out){
   const vt=e.viewTransition;
   if(!vt)return;
   let paused=matchMedia('(prefers-reduced-motion:reduce)').matches||root.classList.contains('paused');
   try{paused||=sessionStorage.getItem('kotto.V43.pause')==='1'}catch{}
   if(paused||location.protocol==='file:'){vt.skipTransition();return}
   if(!out){const stop=()=>vt.skipTransition(),release=()=>{removeEventListener('pointerdown',stop,true);removeEventListener('keydown',stop,true)};addEventListener('pointerdown',stop,true);addEventListener('keydown',stop,true);vt.finished.then(release,release)}
   const step=out?e.activation:window.navigation?.activation;
   if(step?.navigationType==='traverse')return;
   const url=out?step?.entry?.url:step?.from?.url;
   if(!url||document.querySelector('dialog[open]'))return;
   const dest=new URL(url).pathname.split('/').pop();
   const seen=n=>{if(!n)return false;const r=n.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight};
   let shot;
   if(dest==='services.html'&&seen(document.querySelector('.stage')))shot=document.querySelector('.stage');
   if(/^service-[a-z-]+\.html$/.test(dest)){
     const row=document.querySelector('.item[href="'+dest+'"]');
     const peek=row && document.getElementById(row.dataset.preview);
     if(seen(peek))shot=peek;
     else if(row&&seen(row)&&document.querySelector('.index-cover img')?.getAttribute('src')===row.dataset.image)shot=document.querySelector('.index-cover .print');
     else if(!row){
       const c=document.querySelector('.also a[href="'+dest+'"]');
       if(seen(c))shot=c;
       else if(seen(document.querySelector('.stage')))shot=document.querySelector('.stage')
     }
   }
   if(!shot)return;
   shot.style.viewTransitionName='exposure';
   const clear=()=>{shot.style.viewTransitionName=''};
   (out?vt.finished:vt.ready).then(clear,clear);
   if(!out){root.classList.add('arriving');vt.finished.then(()=>root.classList.remove('arriving'),clear)}
 }
 addEventListener('pageswap',e=>expose(e,true));
 addEventListener('pagereveal',e=>expose(e,false));
})();
