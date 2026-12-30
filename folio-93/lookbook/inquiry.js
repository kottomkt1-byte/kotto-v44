// Keep the selected photo and its caption tied to the model inquiry only.
const params = new URLSearchParams(location.search);
const topic = document.querySelector('#topic');
if (topic?.value === 'model-images') {
  const { byId, draftFor } = await import('./model-looks.js');
  const photo = byId.get(params.get('photo'));
  const draft = document.querySelector('#draft');
  const summary = draft.querySelector('summary');
  const note = document.querySelector('#note');
  let preview;
  if (photo) {
    preview = document.createElement('figure');
    preview.style.cssText='display:flex;align-items:center;gap:1em;margin:1em 0;font-size:1rem';
    const img = new Image();
    img.src = photo.src;
    img.alt = photo.alt;
    img.style.cssText = 'width:5rem;height:auto;position:static';
    const label = document.createElement('figcaption');
    label.textContent = photo.title;
    preview.append(img,label);
    document.querySelector('#prepare').after(preview);
  }
  let initialized = false;
  function display() {
    const active = topic.value === 'model-images';
    if (preview) preview.hidden = !active;
    // contact.js supplies the summary for the other services.
    if (active) summary.textContent = '상담 신청서';
    if (!active || initialized) return;
    initialized = true;
    if (!note.value) note.value = draftFor(photo);
    draft.open = true;
    note.dispatchEvent(new Event('input', {bubbles:true}));
  }
  topic.addEventListener('change', display);
  display();
}
