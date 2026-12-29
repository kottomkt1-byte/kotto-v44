(() => {
  const guide = {
    "blog": [
      "블로그 주소와 주로 취급하는 제품을 알려주세요.",
      "발행 횟수와 사진 편집, 이웃 관리 범위를 상의합니다."
    ],
    "hpblog": [
      "블로그 주소와 첫 화면에 올릴 글을 보내 주세요.",
      "로고와 사진의 사용 범위, 편집 권한을 확인합니다. 대표 글과 메뉴를 바꾸는 방법도 안내합니다."
    ],
    "website": [
      "원하시는 메뉴와 제품 자료를 알려주세요. 운영 중인 사이트가 있다면 주소도 적어 주세요.",
      "도메인과 호스팅, 개발 범위와 공개 일정, 유지보수에 관해 상의합니다. 검색 순위나 AI 답변 인용은 보장하지 않습니다."
    ],
    "model-images": [
      "모델명과 색상, 제품의 정면과 옆면 사진을 준비해 주세요.",
      "원하는 구도와 수량, 사용 권리, 수정 횟수와 파일 규격을 정합니다. 선글라스는 렌즈의 색과 투명도가 보이는 사진도 필요합니다."
    ],
    "instagram": [
      "계정 주소와 소개할 제품을 알려주세요. 신제품이라면 공개 예정일도 적어 주세요.",
      "게시 주기와 편집 범위, 댓글 관리를 상의합니다. 방문 촬영 가능 여부와 비용은 장소와 일정을 확인한 뒤 안내합니다. 팔로워 수와 도달 범위는 보장하지 않습니다."
    ],
    "cafe": [
      "검토할 게시판 주소와 제품 자료, 매장 정보를 알려주세요.",
      "원하는 지역과 기간, 게시 횟수와 댓글에 답할 범위를 정합니다. 게시판 규정과 광고 표시 방법을 확인합니다."
    ],
    "place": [
      "지도 링크와 수정할 내용을 보내 주세요. 매장 외관이나 입구 사진도 도움이 됩니다.",
      "서비스별 관리 권한을 확인하고 소식과 리뷰 답변을 어디까지 맡길지 정합니다. 검색 순위는 보장하지 않습니다."
    ],
    "daangn": [
      "비즈프로필 주소와 매장 위치, 알릴 소식과 희망 일정을 알려주세요.",
      "광고할 동네와 기간을 정하고 광고비와 운영비를 구분해 안내합니다. 댓글과 상담 문의, 방문 기록은 따로 확인합니다."
    ],
    "visit": [
      "방문을 원하시는 날짜와 시간을 알려주세요.",
      "경기도 남양주시 순화궁로 249, 파라곤스퀘어 M동 1528호"
    ]
  };
  const topic = document.getElementById('topic');
  const draft = document.getElementById('draft');
  const note = document.getElementById('note');
  const status = document.querySelector('#desk .status');
  const manual = document.querySelector('#desk [readonly]');
  const chat = document.getElementById('chat');
  const mail = document.getElementById('email');
  const params = new URLSearchParams(location.search);
  const requested = params.get('visit') === '1' ? 'visit' : params.get('service');
  const initial = Object.hasOwn(guide, requested) ? requested : '';
  const drafts = new Map(); // Keep private text only for this page's lifetime.
  let active = topic.value = initial;
  let revision = 0;

  function title() {
    return active ? topic.selectedOptions[0].textContent : '광고 문의';
  }

  function render() {
    revision++;
    const text = note.value.trim();
    const guideForTopic = guide[active];
    document.getElementById('prepare').textContent = guideForTopic?.[0] ||
      '업무를 고르지 않아도 바로 문의하실 수 있습니다.';
    document.getElementById('terms').textContent = guideForTopic?.[1] || '';
    const url = 'mailto:communication@kotto.kr?subject=' + encodeURIComponent(title())
      + '&body=' + encodeURIComponent(text);
    mail.href = document.querySelector('#desk .address').href = url;
    chat.firstElementChild.textContent = text ? '복사 후 카카오톡 열기' : '카카오톡 상담';
    document.getElementById('chat-help').textContent = text
      ? '카카오톡은 대화창에 붙여 넣어 보내세요. 이메일은 메일 앱에서 내용을 확인하고 보내세요.'
      : '카카오톡 대화창이나 메일 앱에서 직접 보내 주세요.';
    delete chat.dataset.copied;
    manual.hidden = true;
    manual.value = '';
    status.textContent = '';
  }

  topic.addEventListener('change', () => {
    if (active === topic.value) return;
    drafts.set(active, { value:note.value, open:draft.open });
    active = topic.value;
    const next = drafts.get(active);
    note.value = next?.value ?? '';
    draft.open = next?.open ?? false;
    const url = new URL(location.href);
    for (const key of ['service', 'visit', 'photo', 'direction']) url.searchParams.delete(key);
    if (active === 'visit') url.searchParams.set('visit', '1');
    else if (active) url.searchParams.set('service', active);
    if (active && active === initial) {
      const option = {website:'direction', 'model-images':'photo'}[initial];
      if (option && params.has(option)) url.searchParams.set(option, params.get(option));
    }
    try { history.replaceState(history.state, '', url); } catch {}
    render();
  });

  // Start copying in the actual user gesture. If the platform blocks access,
  // keep the conversation link and let the user copy the selected text by hand.
  chat.addEventListener('click', async event => {
    const text = note.value.trim();
    if (!text || !manual.hidden || chat.dataset.copied) return;
    const body = '[' + title() + ']\n' + text;
    event.preventDefault();
    const pending = revision;
    function fallback() {
      manual.hidden = false;
      manual.value = body;
      manual.focus();
      manual.select();
      chat.firstElementChild.textContent = '카카오톡 열기';
      status.textContent = '자동 복사가 차단됐습니다. 아래 내용을 복사한 뒤 카카오톡에 붙여 넣어 주세요.';
    }
    if (!navigator.clipboard?.writeText) {
      fallback();
      return;
    }
    try {
      await navigator.clipboard.writeText(body);
      if (pending !== revision) return;
      status.textContent = '복사했습니다. 카카오톡에 붙여 넣어 주세요. 창이 열리지 않으면 버튼을 다시 눌러 주세요.';
      chat.firstElementChild.textContent = '카카오톡 다시 열기';
      chat.dataset.copied = 'true';
      window.open(chat.href, '_blank', 'noopener');
    } catch {
      if (pending === revision) fallback();
    }
  });

  note.addEventListener('input', render);
  window.addEventListener('pageshow', render);
  render();
})();
