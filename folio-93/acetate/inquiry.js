// Use V44's existing compose and copy handlers. Only explicit clicks edit the note.
(() => {
  const topic = document.querySelector('#topic');
  const draft = document.querySelector('#draft');
  const note = document.querySelector('#note');
  const hint = document.querySelector('#prepare');
  if (!topic || !draft || !note || !hint) return;
  const options = ['매장에서 자주 받는 질문', '안경을 맞추는 과정', '새로 들어온 제품', '운영 방법'];
  const intro = document.createElement('div');
  intro.style.margin = '1.25em 0';
  const lead = document.createElement('p');
  lead.textContent = '매장에서 주로 만나는 손님과 알리고 싶은 업무에 맞춰 게시물 주제와 운영 방법을 제안합니다.';
  const list = document.createElement('div');
  list.setAttribute('role', 'group');
  list.setAttribute('aria-label', '문의 내용에 추가할 주제');
  list.style.cssText = 'display:flex;flex-wrap:wrap;gap:.25em 1.1em;margin-top:.7em;font-size:max(15px,.87em)';
  const label = document.createElement('p');
  label.className = 'select-subject';
  label.textContent = '문의 내용에 넣을 주제를 골라 주세요. 여러 개를 선택할 수 있습니다.';
  intro.append(lead, label, list);
  hint.before(intro);
  const buttons = options.map(text => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.style.cssText = 'min-height:44px;color:inherit;text-decoration:underline;text-underline-offset:.32em';
    button.addEventListener('click', () => {
      const lines = note.value.split('\n');
      const n = lines.indexOf(text);
      if (n >= 0) lines.splice(n, 1);
      else if (lines.at(-1)) lines.push(text);
      else lines[lines.length-1] = text;
      if (lines.join('\n').length > note.maxLength) return;
      note.value = lines.join('\n');
      draft.open = true;
      note.dispatchEvent(new Event('input', {bubbles:true}));
    });
    list.append(button);
    return button;
  });
  function display(){
    const active = topic.value === 'instagram';
    intro.hidden = !active;
    const selected = note.value.split('\n');
    hint.hidden = active && !selected.includes(options[2]);
    buttons.forEach(b => {
      const checked = selected.includes(b.textContent);
      b.setAttribute('aria-pressed', checked);
      b.style.fontWeight = checked ? '750' : '450';
      b.style.textDecorationColor = checked ? '#a92540' : '#94897577';
      b.style.textDecorationThickness = checked ? '2px' : '1px';
    });
  }
  topic.addEventListener('change',display);
  note.addEventListener('input',display);
  window.addEventListener('pageshow',display);
  display();
})();
