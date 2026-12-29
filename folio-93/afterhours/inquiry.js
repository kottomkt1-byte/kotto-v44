(() => {
  const query = new URLSearchParams(location.search);
  const note = document.getElementById('note');
  if (document.getElementById('topic')?.value !== 'website' || !note || note.value) return;
  const mode = query.get('direction');
  if (mode !== 'fit' && mode !== 'frame') return;
  note.value = mode === 'fit'
    ? '피팅 상담 과정을 먼저 보여주는 홈페이지를 만들고 싶습니다.'
    : '안경테 착용 사진을 먼저 보여주는 홈페이지를 만들고 싶습니다.';
  document.getElementById('draft').open = true;
  note.dispatchEvent(new Event('input', {bubbles:true}));
})();
