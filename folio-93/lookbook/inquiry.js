// Extend only the existing V44 model inquiry. Keep the original email and copy handlers.
const params = new URLSearchParams(location.search);
const note = document.querySelector('#note');
if (note && params.get('service') === 'model-images' && !params.has('visit')) {
  const { byId, draftFor } = await import('./model-looks.js');
  const photo = byId.get(params.get('photo'));
  const topic = document.querySelector('#topic');
  const draft = document.querySelector('#draft');
  if (topic.value === 'model-images') {
    if (!note.value) note.value = draftFor(photo);
    draft.querySelector('summary').textContent='상담 신청서';
    draft.open = true;
    topic.addEventListener('change',()=>{
      draft.querySelector('summary').textContent='문의 내용 미리 쓰기';
      if(note.value === draftFor(photo)){
        note.value='';
        note.dispatchEvent(new Event('input', {bubbles:true}));
      }
    },{once:true});
    note.dispatchEvent(new Event('input', {bubbles:true}));
    if (photo) {
      const preview = document.createElement('figure');
      preview.style.cssText='display:flex;align-items:center;gap:1em;margin:1em 0;font-size:1rem';
      const img = new Image();
      img.src = photo.src;
      img.alt = photo.alt;
      img.style.cssText = 'width:5rem;height:auto;position:static';
      const label = document.createElement('figcaption');
      label.textContent = photo.title;
      preview.append(img,label);
      document.querySelector('#prepare').after(preview);
      topic.addEventListener('change',()=>preview.remove(),{once:true});
    }
  }
}
