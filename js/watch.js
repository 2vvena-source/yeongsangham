/* ============================================================
   watch.js · 보면서 메모(v4.10 — 작가 12/11 11:13 답: ① ‘가, 나 선택 모드 먼저 나오게 해 주세요. 거기서 고르게’ ② ‘창 모양: 가, 나 둘 다 가능했으면 함’)
     ① 고르는 칸 — 영상 썸네일(판의 영상 위젯 · ‘전체’ 카드 · 타래 창의 영상 장)을 누르면 작은 메뉴가 먼저 뜬다: ‘보면서 메모’(앱 안 보기 창) · ‘유튜브에서 보기’(새 탭).
        Ctrl · Shift · Alt를 누른 채 누르면 전처럼 바로 새 탭. 위젯 이름 줄의 ↗ · 메뉴의 ‘유튜브에서 보기’는 그대로(묻지 않음).
        메모 속 시각 단추(▶ 12:40)도 같은 칸(‘12:40부터’) — 보기 창이 그 영상으로 열려 있으면 묻지 않고 그 장면으로(vtime.js wireMemo → chip).
     ② 보기 창(#vw) — 화면에 붙박이(fixed)로 뜨는 창 하나, 모양 둘:
          작은 창(.float — 레이어 창 결 .wbl.float · 머리줄을 끌어 옮기고 오른쪽 아래 모서리로 크기 · 폰은 화면 위쪽에 폭 가득)
        ↔ 큰 창(.big — 화면 가운데 · 왼쪽 영상 · 오른쪽 메모 · 뒤에 어두운 막 — 막을 누르거나 Esc면 작은 창으로 · 폰은 화면 가득).
        머리줄의 단추로 오간다. 같은 iframe을 CSS로만 자리 바꿈 — 영상이 끊기지 않음. 마지막 모양 · 자리 · 크기는 이 기기에 기억(vbox.ui의 vw = { big, x, y, w, mh }).
        타래 창 같은 대화상자(z 70)보다 위(72 · 큰 창의 막 71) · 알림(80) · 메뉴(100)보다 아래.
        영상 = 유튜브 영상 칸(iframe youtube.com/embed/… 하나 — 아래 ‘영상’ 절). 여기서 틀 수 없는 영상(유튜브 밖 재생을 막아 둠 등) · 지워진 영상 · 영상 칸과 이어지지 않음 → 영상 자리에 까닭 + ‘유튜브에서 열기’(그때 메모의 ▶ 시각은 그 장면부터 유튜브 새 탭).
        ‘@ 지금 시각’ = 보고 있는 시각을 @3:27로 메모에(쓰는 중이면 커서 자리 · 아니면 맨 끝 새 줄 → 바로 이어 쓰게 커서를 둠).
        메모 = 그 영상 위젯(타래의 영상 장)의 메모 칸 그대로(memo — 멈추면 · 나가면 저장 · 판의 위젯에도 바로). 메모의 ▶ 시각을 누르면 창이 그 장면으로.
        머리줄 ↗ = 보던 곳부터 유튜브 새 탭(창의 영상은 멈춤). 창은 하나 — 다른 영상을 열면 그 영상으로 바뀜. 그 위젯이 지워지면 창도 닫힘.
   새 칸 없음 · 자료 이사 없음(v4.11부터 서식 있는 메모에만 mat — memo.js).
   v4.11(작가 12/11 14:04 ‘영상 안에 메모하는 게 불편 — 좀 더 문서에 가깝게 · 쓰기 쉽게 · 당연히 서식 등이 가능해야 · 크게 보기 등도 잘 작성할 수 있어야’):
     메모 칸 = 작가 편집기(js/ed — 문서 · 글 위젯과 같은 것: / 메뉴 · 자동 대치 · 목록 · 제목 · 표 · Ctrl+B …) + 그 위에 늘 보이는 서식 줄(작가 앱 도구바 edbar.js의 단추 모양 그대로 — 블록 종류 · 굵게 … · 글자색 · 형광 · 목록 · 인용 · 링크 · 서식 지우기).
       고른 글자 위에 뜨던 꾸밈 막대는 이 창에서는 띄우지 않는다(좁은 칸을 가림 — 서식 줄이 그 일을 함).
     ‘@ 지금 시각’ = 커서 자리(쓰는 중이 아니면 맨 끝 새 줄)에 그 영상의 시각 링크(▶ 3:27 — 누르면 그 장면 · 우클릭 = 시각 바꾸기 · 링크 지우기).
     큰 창 = 화면 높이에 맞춰 키를 키우고 오른쪽 글 칸을 넓게(문서처럼 — 글자도 조금 크게).
     글과 서식의 저장은 memo.js(서식이 없으면 전처럼 memo 글만 · 서식이 생기면 본문 + mat). 편집기를 못 불러오면 전처럼 글만 쓰는 칸으로.
     판 · 타래의 메모 칸에서 서식 있는 메모를 누르면 이 창이 그 영상으로 열린다(edit — 영상은 틀지 않고 세워 둔 채 · 메모 끝에 커서).
   영상함 열쇠(이 화면 주소의 #b=…)는 유튜브로 가지 않는다 — 유튜브로 가는 것은 영상 id · 틀기 설정 · 사이트 이름(origin)까지:
     v4.10.1: 유튜브 재생기 script(iframe_api)는 전역에 var YT를 둔다 — 영상함의 링크 읽기 묶음이 같은 이름(const YT)이라 script가 서지 않던 것. 묶음 이름을 YTL로(그대로 둠).
     v4.10.3: 그 script에 빈 자리를 주면 script가 iframe 주소에 이 화면의 주소 전체를 forigin으로 실어 유튜브에 보낸다(v4.10~v4.10.2) → iframe을 여기서 직접 만든다.
     v4.10.4: 그 script를 아예 쓰지 않는다 — 남의 script가 영상함 화면 안에서 돌면 이 화면의 주소를 언제든 읽을 수 있다(script는 유튜브가 그때그때 바꾼다). 영상 칸과는 postMessage로 직접 말한다.
   v5.1(작가 12/12 12:29 v5 물음 3 ‘가 — 창에서 썼으면’): 스크랩존의 링크 · 그림 · 파일 메모도 이 창에서 — 위 = 그 링크 카드(대표 그림 · 제목 · 설명 · 주소 — 누르면 새 탭) ·
     그림(누르면 크게) · 파일(종류 · 크기 — 누르면 새 탭), 아래 = 영상 메모와 같은 서식 줄 + 편집기 · 크게 보기(왼쪽 그 얼굴 · 오른쪽 메모). ‘@ 지금 시각’ 자리에는 ‘링크를 보면서 메모’.
     여는 길 = 판 · 타래 메모 칸 오른쪽 위 ‘창으로’(memo.js winBtn) · 우클릭 ‘창에서 메모 쓰기’ · 서식 있는 메모 누르기(edit). 저장은 영상 메모와 같은 memo.js(서식이 없으면 memo 글만).
   ============================================================ */
const Watch = (() => {
  const { $, el, esc } = U;
  const ic = n => Icons.ui(n, 'ic');
  if (!Icons.UI.play) Icons.UI.play = '<path d="M8 5.5v13l10-6.5z"/>';
  Icons.UI.vsmall = '<path d="M4 9h5V4M15 4v5h5M9 20v-5H4M20 15h-5v5"/>';   // 작게 보기 — 안쪽으로 모이는 모서리 넷(작가 ‘full’의 짝)
  const MINW = 360, DEFW = 480, MINMH = 112, DEFMH = 208;   // v4.11 처음 폭 480(서식 줄의 도구가 한 줄에 다 보이는 폭 — 전에는 400) · 메모 상자 = 서식 줄(38) + 글 칸: 처음 높이를 넉넉히(글 일곱 줄쯤 · 기억은 mh2 — 옛 mh는 서식 줄이 없던 때의 값)
  const YTO = 'https://www.youtube.com';   // 영상 칸의 출처 — 이 출처의 그 iframe과만 말한다
  const narrow = () => matchMedia('(max-width:760px)').matches;
  const short = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  // 앱 안에서 틀 수 있는 것 = 영상 하나(재생목록 위젯은 아님) — 판의 위젯 · 타래의 장 둘 다 items의 한 줄
  const okVid = w => (w && (w.kind || 'video') === 'video' && w.vid && /^[\w-]{11}$/.test(w.vid) && (w.kind2 || 'video') !== 'playlist' ? w.vid : '');
  const DOCK = /^(link|image|file)$/;   // v5.1 영상이 아닌 것 — 위에 그 얼굴(링크 카드 · 그림 · 파일) · 아래에 메모
  const okDoc = w => !!(w && DOCK.test(w.kind || ''));
  const vidOf = id => { const w = id ? S.items[id] : null; return okVid(w) ? w : null; };   // 틀 수 있는 영상
  const itemOf = id => { const w = id ? S.items[id] : null; return okVid(w) || okDoc(w) ? w : null; };   // 이 창에 뜰 수 있는 것(v5.1 링크 · 그림 · 파일도)
  const can = w => !!okVid(w);
  const nameOf = w => (okDoc(w) ? (w.kind === 'link' ? Scrap.title(w) : (w.name || (w.kind === 'image' ? '그림' : '파일'))) : (w.title || `제목 없음 · ${w.vid}`));
  const SAY = { link: '링크를 보면서 메모', image: '그림을 보면서 메모', file: '파일을 보면서 메모' };   // v5.1 ‘@ 지금 시각’ 자리의 글
  const PH = { video: '보면서 메모 — ‘@ 지금 시각’을 누르면 그 장면이 적혀요', doc: '메모 — 굵게 · 목록 · 색은 위 서식 줄에서' };
  const urlOf = (w, t) => (t > 0 ? VTime.urlT(w.vid, t) : (w.url || `https://www.youtube.com/watch?v=${w.vid}`));

  let h = null, bd = null, memo = null, mbox = null;   // 창 · 큰 창의 뒤 막 · 메모 칸 · 메모 상자
  let cur = null;      // { id(위젯 · 장), vid, state: 'load' | 'ok' | 'err', pend(준비되면 갈 시각) }
  let link = null, seq = 0, pid = 0, tk = 0, st = 0;   // link = 지금 영상 칸과의 이음(아래 ‘영상’ 절)
  let ms = null;       // v4.11 메모 쓰기 { id, ed(편집기), host, base(이 화면이 아는 memo 글), mat, plain(편집기 없이 글만 쓰는 중) }
  const isOpen = () => !!(h && !h.hidden && cur);
  const isBig = () => !!(UI.vw && UI.vw.big);
  const keep = o => { UI.vw = Object.assign({}, UI.vw || {}, o); saveUI(); };

  /* ---------- ① 고르는 칸 ---------- */
  // 고른 그 누름 안에서 바로 연다(메뉴가 닫히며 내는 알림 u-menuclose는 누름 처리 중에 옴) — 사파리는 누름 밖에서 여는 새 탭을 막는다
  function ask(id, x, y, t) {
    const w = vidOf(id); if (!w) return false;
    const at = t != null ? `${VTime.fmt(t)}부터 · ` : '';
    U.menu([{ header: short(nameOf(w), 26) }, { id: 'in', label: '보면서 메모', icon: 'play', hint: at + '앱 안에서' }, { id: 'yt', label: '유튜브에서 보기', icon: 'out', hint: at + '새 탭' }], x, y);
    const m = U.menuEl(); if (!m) return true;
    m.classList.add('vw-ask');
    const on = ev => {
      if (!ev.detail || ev.detail.el !== m) return;
      document.removeEventListener('u-menuclose', on);
      const r = ev.detail.id, c = vidOf(id); if (!c) return;
      if (r === 'in') open(id, t); else if (r === 'yt') window.open(urlOf(c, t || 0), '_blank', 'noopener');
    };
    document.addEventListener('u-menuclose', on);
    return true;
  }
  // 썸네일을 눌렀을 때(canvas.js · tarae.js) — 보통 누름만. 받았으면 true(브라우저의 새 탭은 막음)
  function thumb(id, ev, at) {
    if (!ev || ev.defaultPrevented || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return false;
    if (!vidOf(id)) return false;
    ev.preventDefault();
    let x = ev.clientX, y = ev.clientY;
    if (!x && !y && at && at.getBoundingClientRect) { const r = at.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }   // 자판(Enter)으로 누른 것 — 썸네일 가운데
    const w0 = vidOf(id); return ask(id, x, y, w0 && w0.seed && w0.t != null ? w0.t : null);   // v8.0 영감 카드는 그 장면부터
  }
  // 메모 속 시각 단추(vtime.js) — 그 영상이 보기 창에 떠 있으면 그 장면으로, 아니면 고르는 칸
  function chip(w, t, ev) {
    if (!okVid(w) || !w.id || !vidOf(w.id)) return false;
    if (isOpen() && cur.vid === w.vid && cur.state !== 'err') { open(w.id, t); return true; }
    const r = ev && ev.target && ev.target.getBoundingClientRect ? ev.target.getBoundingClientRect() : null;
    return ask(w.id, r ? r.left : (ev ? ev.clientX : 0), r ? r.bottom + 4 : (ev ? ev.clientY : 0), t);
  }

  /* ---------- ② 보기 창 ---------- */
  function build() {
    if (h) return;
    bd = el('<div id="vw-bd" hidden></div>');
    h = el(`<aside class="wbl float" id="vw" aria-label="보기 창" hidden>
      <div class="wbl-h"><span class="wbl-grip" title="끌어서 옮기기">${ic('grip')}</span><span class="wbl-ic">${ic('play')}</span><b></b><span class="sp"></span><button type="button" class="wbl-b" data-big aria-pressed="false"></button><button type="button" class="wbl-b" data-out title="유튜브에서 열기(새 탭) — 보던 곳부터" aria-label="유튜브에서 열기">${ic('out')}</button><button type="button" class="wbl-b" data-close title="닫기" aria-label="닫기">${ic('x')}</button></div>
      <div class="vw-main"><div class="vw-pl"></div><div class="vw-side"><div class="vw-tools"><button type="button" class="vw-now" title="보고 있는 시각을 메모에 넣기"><span>@ 지금 시각</span><b>0:00</b></button><span class="vw-inspw"><button type="button" class="vw-insp" title="영감 카드 — 이 장면(지금 시각)의 링크가 담긴 카드를 정해 둔 곳에(어느 존이든 · 처음 한 번 고름)">${Icons.svg('three', 'ic')}<span>영감</span></button><button type="button" class="vw-inspm" title="영감 카드 — 놓을 곳 바꾸기 · 이번만 상자에" aria-label="영감 카드 메뉴">${Icons.ui('down', 'ic')}</button></span><small>누르면 메모에 들어가요</small><span class="vw-save" aria-live="polite"></span></div><div class="vw-mbox"><div class="vw-bar ebar" hidden><div class="wr-bar" role="toolbar" aria-label="메모 서식"><div class="wr-toolsw"><div class="wr-tools" role="group" aria-label="도구"></div></div></div></div><div class="vb-memo vw-memo" contenteditable="false" spellcheck="false" aria-label="메모" data-ph="보면서 메모 — ‘@ 지금 시각’을 누르면 그 장면이 적혀요"></div></div></div></div>
      <span class="wbl-rz" aria-hidden="true" title="끌어서 크기"></span></aside>`);
    document.body.append(bd, h);
    When.watchBtn(h);   // v5.0 머리줄 상태 단추(보는 중 · 정리 중 · 다시 볼 것 — 볼 것이면 흐린 ‘상태’)
    memo = $('.vw-memo', h); mbox = $('.vw-mbox', h);
    $('[data-close]', h).addEventListener('click', () => close());
    $('[data-big]', h).addEventListener('click', () => setBig(!isBig()));
    $('[data-out]', h).addEventListener('click', out);
    bd.addEventListener('pointerdown', ev => { ev.preventDefault(); setBig(false); });
    // 머리줄을 끌어 옮기기 · 모서리로 크기(작은 창 · 넓은 화면만) — 끄는 동안 영상(iframe)이 손을 가로채지 않게 .moving
    const head = $('.wbl-h', h); let s0 = null, r0 = null, dn = null;   // dn = 누른 자리(U.drag는 7px 움직인 뒤에 시작을 알림 — 창이 손을 처음부터 그대로 따라오게)
    const free = () => !isBig() && !narrow();
    U.drag(head, { skip: ev => { dn = { x: ev.clientX, y: ev.clientY }; return !!ev.target.closest('button') || !free(); },
      onStart: mv => { s0 = { x: h.offsetLeft, y: h.offsetTop, cx: dn ? dn.x : mv.clientX, cy: dn ? dn.y : mv.clientY }; h.classList.add('moving'); },
      onMove: mv => { if (!s0) return; const x = Math.max(80 - h.offsetWidth, Math.min(innerWidth - 80, s0.x + mv.clientX - s0.cx)), y = Math.max(0, Math.min(innerHeight - 42, s0.y + mv.clientY - s0.cy)); h.style.left = x + 'px'; h.style.top = y + 'px'; },
      onEnd: () => { h.classList.remove('moving'); if (!s0) return; s0 = null; keep({ x: h.offsetLeft, y: h.offsetTop }); } });
    U.drag($('.wbl-rz', h), { skip: ev => { dn = { x: ev.clientX, y: ev.clientY }; return !free(); },
      onStart: mv => { r0 = { w: h.offsetWidth, hh: h.offsetHeight, rest: h.offsetHeight - mbox.offsetHeight - $('.vw-pl', h).offsetHeight, cx: dn ? dn.x : mv.clientX, cy: dn ? dn.y : mv.clientY }; h.classList.add('moving'); },
      onMove: mv => { if (!r0) return; const w = Math.max(MINW, Math.min(innerWidth - h.offsetLeft - 8, r0.w + mv.clientX - r0.cx)); h.style.width = w + 'px'; const ph = $('.vw-pl', h).offsetHeight; mbox.style.height = Math.max(MINMH, Math.min(innerHeight - h.offsetTop - 8, r0.hh + mv.clientY - r0.cy) - r0.rest - ph) + 'px'; fade(); },
      onEnd: () => { h.classList.remove('moving'); if (!r0) return; r0 = null; keep({ w: h.offsetWidth, mh2: mbox.offsetHeight }); barFade(); } });
    // ‘@ 지금 시각’ — 누를 때 메모의 커서를 빼앗지 않음
    // v8.0 영감 — 이 장면 → 영감 카드(이야기존의 정해 둔 곳 · ▾ = 바꾸기 · 이번만 상자에) · 영상은 그대로 흐름
    { const ib = $('.vw-insp', h), im = $('.vw-inspm', h);
      [ib, im].forEach(b => { b.addEventListener('pointerdown', ev => ev.preventDefault()); b.addEventListener('mousedown', ev => ev.preventDefault()); });
      ib.addEventListener('click', () => { if (!cur || !cur.vid || typeof Story === 'undefined') return; ib.classList.remove('vw-did'); void ib.offsetWidth; ib.classList.add('vw-did'); Story.inspire(cur.id, now()); });
      im.addEventListener('click', () => { if (!cur || !cur.vid || typeof Story === 'undefined') return; const r = im.getBoundingClientRect(); Story.inspireMenu(cur.id, now(), r.left - 120, r.bottom + 4); });
      ib.addEventListener('contextmenu', ev => { ev.preventDefault(); im.click(); }); }
    const nb = $('.vw-now', h);
    nb.addEventListener('pointerdown', ev => ev.preventDefault());
    nb.addEventListener('mousedown', ev => ev.preventDefault());
    nb.addEventListener('click', stamp);
    // 메모 칸 — v4.11 작가 편집기가 이 안에 선다(memoOpen). 편집기가 쓰지 않은 키 · 붙여넣기 · 복사는 여기서 끝(판 · 아래에 떠 있는 타래 창이 받지 않게)
    memo.addEventListener('input', () => { fade(); if (!ms || !ms.plain) return; clearTimeout(st); st = setTimeout(save, 600); });   // 편집기는 제가 저장 — 여기는 글만 쓰는 칸(편집기를 못 불러옴)일 때만
    memo.addEventListener('blur', () => { if (ms && ms.plain) save(); });
    // 메모에서 @는 시각(@12:40)을 쓰는 글자(v4.6.2) — 작가 편집기가 @에 띄우는 ‘문서 링크’ 찾기는 이 창에서는 바로 닫는다(편집기의 Esc = ‘그냥 @ 글자로’ · 화면에 그려지기 전에 닫혀 보이지 않음)
    memo.addEventListener('input', ev => {
      if (!ms || !ms.ed || !cur || !cur.vid || ev.inputType !== 'insertText' || !ev.data || !String(ev.data).endsWith('@') || !document.querySelector('.slash.atm')) return;   // v5.1 링크 · 그림 · 파일 메모는 편집기 그대로(@ = 문서 링크 — 글 위젯과 같음)
      const a = document.activeElement; if (a && ms.host && ms.host.contains(a)) a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    // v4.11.3 글자로 친 @1:20 — 뒤에 띄어쓰기 · 문장부호(숫자 · 쌍점이 아닌 글자)를 치거나 Enter를 누르면 바로 단추(▶ 1:20)로(vtime.js typed).
    //   작가 12/11 21:21 검수 4 ‘창 머리(영상 이름 줄)가 뭔지 모르겠음 · 큰 창에선 되고 작은 창에선 안 됨’ → 누를 곳을 찾지 않아도 되게. 메모에서 나올 때 바꾸는 것(아래)은 그대로 — 뒤에 아무것도 안 친 것.
    //   자판이 조합으로 넣은 글(한글 조합 중 · 누른 키가 229 — 폰 자판은 늘 229)에서는 바꾸지 않음(조합 중에 화면 글을 바꾸면 자판이 글자를 겹쳐 넣기도 함) → 메모에서 나올 때 바뀜
    let kd = null;
    const typedNow = k => {
      const my = ms; if (!my || !my.ed || my.plain || my.hold || imeOn || my.ed.popOpen || document.querySelector('.slash, body > .menu, .pick')) return;
      const w = vidOf(my.id); if (!w) return;   // 영상 메모만(v5.1 링크 · 그림 · 파일 메모에는 시각이 없음)
      let r = null; try { r = VTime.typed(memo, w, k); } catch (e) { console.warn('typed', e); r = null; }
      if (r && r.far) U.toast(`@${r.far} — 이 영상(${r.max})보다 뒤라 단추로 바꾸지 않았어요`, 3200);
    };
    memo.addEventListener('keydown', ev => {
      kd = { c: ev.keyCode, t: Date.now() };
      if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) typedNow(0);   // 편집기가 줄을 나누기 전에(편집기의 키는 이 칸 안쪽에서 들음)
    }, true);
    memo.addEventListener('input', ev => {
      if (ev.inputType !== 'insertText' || !ev.data || ev.isComposing || /^[\d:]/.test(ev.data) || (kd && kd.c === 229 && Date.now() - kd.t < 1500)) return;
      typedNow(ev.data.length);
    });
    // 글자로 친 @12:40은 메모에서 나올 때 그 장면의 링크(▶ 12:40)로 — 편집기의 메뉴 · 작은 창 · 대화상자로 간 것은 나온 것이 아님(고른 글자를 되살려야 하므로 그대로 둠)
    memo.addEventListener('focusout', ev => {
      const my = ms; if (!my || !my.ed || my.hold) return;
      const to = ev.relatedTarget; if (to && to.closest && (memo.contains(to) || to.closest('.menu, .pick, .bpop, .slash, .backdrop, .bselbar'))) return;
      setTimeout(() => linkNow(my), 0);
    });
    // Esc = 메모에서 나옴(v4.10 그대로 — 아래에 떠 있는 타래 창은 그대로 · 큰 창이면 한 번 더 Esc가 작은 창). 작가 편집기는 커서만 있을 때의 Esc로 그 블록을 고르는데(다시 Esc면 커서로 — 끝없이 오감)
    //   이 창에서는 그 Esc를 ‘나가기’로 쓴다: 편집기의 것(/ 메뉴 · @ 찾기 · 작은 창 · 블록을 고른 채 · 블록을 넘어 고른 글)이 떠 있을 때만 편집기가 먼저 받음. 블록 고르기는 손잡이로
    memo.addEventListener('keydown', ev => {
      if (ev.key !== 'Escape' || ev.isComposing || !ms || !ms.ed || !ms.host) return;
      if (document.querySelector('body > .menu, .pick')) return;   // 떠 있는 메뉴 · 색 창이 먼저(그쪽이 닫힘)
      const hs = ms.host.classList; if (hs.contains('selmode') || hs.contains('xsel') || ms.ed.popOpen || document.querySelector('.slash')) return;
      ev.preventDefault(); ev.stopPropagation(); const a = document.activeElement; if (a && a !== document.body && memo.contains(a)) a.blur();
      const sl = getSelection(); if (sl && sl.rangeCount && memo.contains(sl.anchorNode)) sl.removeAllRanges();   // 커서도 걷음 — 남겨 두면 시각 링크 뒤 자리 정리(vtime.js guard)가 커서를 다시 놓으며 메모가 도로 쓰는 중이 됨
    }, true);
    memo.addEventListener('keydown', ev => {   // 편집기가 쓰지 않은 키는 여기서 끝(판의 단축키 · 아래 창이 받지 않게) · 글만 쓰는 칸의 Esc
      if (ev.key === 'Escape' && document.querySelector('body > .menu, .pick')) return;   // 메모에서 연 메뉴(시각 링크의 메뉴 등)가 떠 있으면 Esc는 그 메뉴의 것 — 막지 않고 올려 보냄
      if (ev.key === 'Escape' && !ev.defaultPrevented && !ev.isComposing) { ev.preventDefault(); const a = document.activeElement; if (a && (a === memo || memo.contains(a))) a.blur(); }
      ev.stopPropagation(); });
    ['paste', 'copy', 'cut'].forEach(k => memo.addEventListener(k, ev => ev.stopPropagation()));   // 메모의 붙여넣기 · 복사는 글(상자 · 판의 위젯 복사로 가지 않음)
    memo.addEventListener('scroll', fade, { passive: true });
    memo.addEventListener('pointerdown', ev => {   // 글 아래 빈 곳(메모 칸의 여백)을 눌러도 맨 끝에서 이어 씀(새 줄을 만들지 않음 — 빈 줄이 쌓이지 않게)
      if (ev.target !== memo || ev.button || !ms || !ms.ed || ms.hold) return;
      ev.preventDefault(); toEnd(ms); });
    VTime.wireMemo(memo, () => (cur ? itemOf(cur.id) : null), (vid, t) => { const w = cur && itemOf(cur.id); if (w && cur.state === 'err') window.open(urlOf(w, t), '_blank', 'noopener'); else seek(t); });   // v4.10.2 틀 수 없는 영상이면 그 장면부터 유튜브 새 탭(편집기가 뜨기 전 · 글만 쓰는 칸의 시각 표)
    memo.addEventListener('mousedown', ev => {   // 쓰는 중이 아닐 때 그 영상의 시각 링크(▶ 3:27)를 누르면 그 장면만 — 커서를 두지 않음(v4.10의 시각 표처럼 · 폰에서는 자판이 올라오지 않게)
      if (ev.button || !ms || !ms.ed || !cur) return; const sp = ev.target.closest && ev.target.closest('.r.lk'); if (!sp) return;
      const a = document.activeElement; if (a && a !== document.body && memo.contains(a)) return;
      let m = {}; try { m = JSON.parse(sp.dataset.m || '{}') || {}; } catch (e) { m = {}; }
      const L = m.link ? VTime.parseLink(m.link) : null; if (L && L.vid === cur.vid) ev.preventDefault();
    }, true);
    // v4.11 서식 줄 — 편집기의 도구를 단추로(작가 앱 edbar.js와 같은 손놀림: 누르는 동안 본문의 고른 글자 · 커서를 잃지 않게 · 넘치면 이 줄만 가로로 굴림 · 잘린 쪽은 옅게)
    const bar = $('.vw-bar', h), tb = $('.wr-tools', bar);
    ['pointerdown', 'mousedown'].forEach(tp => bar.addEventListener(tp, ev => { if (ev.target.closest('[data-tool]')) ev.preventDefault(); }));
    bar.addEventListener('click', ev => {
      const b = ev.target.closest('[data-tool]'); if (!b) return;
      if (!ms || !ms.ed || ms.hold) { U.toast('메모를 여는 중이에요 — 잠시 뒤에 눌러 주세요', 2400); return; }
      try { ms.ed.tool(b.dataset.tool, b); } catch (e) { console.warn('tool', e); }
      requestAnimationFrame(barPaint);
    });
    tb.addEventListener('wheel', ev => { if (tb.scrollWidth <= tb.clientWidth + 1) return; const d = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY; if (!d) return; ev.preventDefault(); tb.scrollLeft += d * 0.6; }, { passive: false });
    tb.addEventListener('scroll', barFade, { passive: true });
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { barFade(); fade(); }).observe(mbox);
    // 영상 자리의 단추(틀 수 없을 때)
    $('.vw-pl', h).addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.classList.contains('vw-img')) { if (cur && !cur.vid) Scrap.view(cur.id); return; } if (b.hasAttribute('data-yt')) out(); else if (b.hasAttribute('data-retry')) { const w = cur && vidOf(cur.id); if (w) { cur.state = 'load'; load(w, 0); } } });   // v5.1 그림 = 누르면 크게 보기
  }
  // Esc — 큰 창에서는 작은 창으로(메모를 쓰는 중 · 떠 있는 메뉴 · 작은 창 · 대화상자는 제 Esc 먼저)
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape' || ev.isComposing || !isOpen()) return;
    // v4.11 서식 줄에서 연 작은 창(글자색 · 블록 종류)이 떠 있고 아래에 타래 창이 깔려 있을 때 — 편집기는 그 창을 ‘위에 뜬 것’으로 보고 Esc를 넘긴다(그러면 타래 창이 닫힘). 여기서 그 작은 창만 닫는다
    if (ms && ms.ed && ms.ed.popOpen && !document.querySelector('body > .menu, .pick') && document.querySelector('.backdrop:not([hidden])')) {
      ev.preventDefault(); ev.stopPropagation();
      const at = $('.vw-tools small', h); if (at) at.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));   // 편집기의 ‘바깥을 누르면 닫음’ 그대로
      return;
    }
    if (!isBig()) return;
    if ((memo && ev.target && ev.target.nodeType === 1 && memo.contains(ev.target)) || document.querySelector('body > .menu, body > .pick, body > .bpop, body > .slash, body > .vb-lb, .backdrop:not([hidden]) .dlg:not(.trl-dlg)')) return;   // v5.1 그림 크게 보기(.vb-lb)는 제 Esc
    ev.preventDefault(); ev.stopPropagation(); setBig(false);
  }, true);
  window.addEventListener('resize', () => { if (isOpen()) place(); });
  // 서식 줄의 단추 모양을 고른 글자 · 커서 블록에 맞춤
  let selRaf = 0;
  document.addEventListener('selectionchange', () => { if (!ms || !ms.ed || !isOpen()) return; edgeNow(); if (selRaf) return; selRaf = requestAnimationFrame(() => { selRaf = 0; barPaint(); }); });
  // v4.11.1 시각 단추(▶ 3:27 — 글자가 시각뿐인 그 영상의 시각 링크)의 가장자리에 놓인 커서는 단추 밖으로(vtime.js edge) — 바로 뒤 · 줄 맨 앞 단추의 바로 앞에서 치는 글이 단추 글자에 붙지 않게.
  //   자판 조합 중 · 누르고 있는 동안(끌어 고르는 중)은 쉼 → 손을 뗄 때 한 번. 쓰다 만 단추(끝 숫자를 지워 1:0 — 시각을 고치는 중)는 열어 둠: 이어 친 숫자가 단추에 붙어 1:05가 되면 그 시각의 링크로(memo.js tidy)
  let imeOn = false, pdn = false;
  const chipOf = sp => { if (!cur) return false; let m = {}; try { m = JSON.parse(sp.dataset.m || '{}') || {}; } catch (e) { m = {}; } const L = m.link ? VTime.parseLink(m.link) : null; if (!L || L.vid !== cur.vid) return false; const T = sp.textContent.replace(/\u200b/g, ''), x = VTime.whole(T); return x != null && VTime.fmt(x) === T; };
  function edgeNow() { if (!ms || !ms.ed || ms.plain || ms.hold || imeOn || pdn || !memo) return; try { VTime.edge(memo, chipOf); } catch (e) { /* 다음에 */ } }
  document.addEventListener('compositionstart', () => { imeOn = true; }, true);
  document.addEventListener('compositionend', () => { imeOn = false; }, true);
  document.addEventListener('pointerdown', () => { pdn = true; }, true);
  document.addEventListener('keydown', () => { pdn = false; }, true);   // 자판을 치면 누르던 것은 끝난 것(창 밖에서 뗀 손은 알 수 없으므로)
  ['pointerup', 'pointercancel'].forEach(k => document.addEventListener(k, () => { pdn = false; if (ms && ms.ed && isOpen()) setTimeout(edgeNow, 0); }, true));

  function shape() {
    const big = isBig(); h.classList.toggle('big', big); h.classList.toggle('float', !big); bd.hidden = !big || h.hidden;
    const b = $('[data-big]', h); b.innerHTML = ic(big ? 'vsmall' : 'full'); b.title = big ? '작게 보기 — 판 위에 떠 있는 작은 창으로' : '크게 보기 — 화면 가운데 큰 창으로'; b.setAttribute('aria-label', big ? '작게 보기' : '크게 보기'); b.setAttribute('aria-pressed', String(big));
    place();
  }
  // 작은 창의 자리 · 크기 — 기억해 둔 것을 화면 안으로(큰 창 · 폰은 CSS가 정함)
  function place() {
    const v = UI.vw || {}, W = innerWidth, H = innerHeight;
    const w = Math.max(Math.min(MINW, W - 16), Math.min(v.w || DEFW, W - 16));
    h.style.width = w + 'px'; mbox.style.height = Math.max(MINMH, v.mh2 || DEFMH) + 'px';
    if (!isBig() && !narrow()) { const over = h.offsetHeight - (H - 16); if (over > 0) mbox.style.height = Math.max(MINMH, mbox.offsetHeight - over) + 'px'; }   // 화면보다 키가 크면 메모 칸을 줄임
    const hm = v.x == null || v.y == null ? home(w) : null;
    const x = Math.max(8, Math.min(v.x != null ? v.x : hm.x, W - w - 8)), y = Math.max(8, Math.min(v.y != null ? v.y : hm.y, H - h.offsetHeight - 8));
    h.style.left = x + 'px'; h.style.top = y + 'px';
    fade(); barFade();
  }
  // 처음 자리(옮긴 적이 없을 때) — 판의 오른쪽 위: 소분류 이름 줄(찾기 단추) 아래 · 열려 있는 레이어 창 · 상자의 왼쪽(레이어 창의 처음 자리와 같은 높이)
  function home(w) {
    const st = document.getElementById('cstage'), r = st ? st.getBoundingClientRect() : { left: 0, top: 58, right: innerWidth };
    const y = r.top + 58; let right = r.right - 16;
    ['#wbl', '#vbx'].forEach(sel => { const e = document.querySelector(sel); if (!e || e.hidden) return; const q = e.getBoundingClientRect(); if (q.width && q.height && q.left < right && q.left > r.left + 200 && q.bottom > y) right = Math.min(right, q.left - 12); });
    return { x: Math.max(r.left + 8, right - w), y };
  }
  // 메모가 넘치면 더 있는 쪽 끝만 흐리게(작가 앱 .sf-s · .sf-e — 스크롤 막대 없음)
  function fade() { if (!memo) return; const max = memo.scrollHeight - memo.clientHeight, a = memo.scrollTop; memo.classList.toggle('sf-s', max > 2 && a > 2); memo.classList.toggle('sf-e', max > 2 && a < max - 2); }
  function setBig(on) { if (!h) return; keep({ big: !!on }); shape(); }

  function paint() {
    const w = cur && itemOf(cur.id); if (!w) return;
    const b = $('.wbl-h b', h), nm = nameOf(w); if (b.textContent !== nm) { b.textContent = nm; b.title = nm; }
    head(w);   // v5.1 머리 그림 · ↗ 단추(영상 · 링크 · 그림 · 파일)
    When.paintWatch(h, w);   // v5.0(영상이 아니면 숨김)
    if (!cur.vid && faceSig(w) !== cur.fs) { face(w); place(); }   // v5.1 링크 제목 · 대표 그림 · 파일 올리기가 바뀌면(다른 기기 · 다 오름)
    memoSync(w); fade();
  }
  // v5.1 머리줄 — 그림(영상 ▶ · 링크는 사이트 그림 · 그림 · 파일 종류 표)과 ↗(영상 = 유튜브 · 링크 · 파일 = 새 탭 · 그림은 없음 — 위의 그림을 누르면 크게)
  function head(w) {
    const ico = $('.wbl-ic', h), K = okDoc(w) ? w.kind : 'video';
    const hi = K === 'link' ? Scrap.iconHtml(w) : K === 'file' ? Scrap.fileBadge(w) : ic(K === 'image' ? 'image' : 'play');
    if (ico._h !== hi) { ico.innerHTML = hi; ico._h = hi; if (K === 'link') Scrap.wireIcon(ico); }
    const ob = $('[data-out]', h), fok = K !== 'file' || Scrap.fileState(w) === 'ok';
    const tt = K === 'video' ? '유튜브에서 열기(새 탭) — 보던 곳부터' : K === 'link' ? '링크 열기(새 탭)' : K === 'file' ? (fok ? '파일 열기(새 탭)' : '올리는 중이에요') : '';
    ob.hidden = K === 'image'; ob.disabled = !fok;
    if (ob.title !== tt) { ob.title = tt; ob.setAttribute('aria-label', K === 'video' ? '유튜브에서 열기' : K === 'link' ? '링크 열기' : '파일 열기'); }
  }
  // v5.1 위 칸의 모양 — 영상(영상 칸) ↔ 링크 · 그림 · 파일(그 얼굴). 바뀔 때만 위 칸을 비우고 ‘@ 지금 시각’ · 메모 안내 글을 맞춤
  function setKind(k) {
    if (h.dataset.k === k) return;
    h.dataset.k = k;
    const v = k === 'video', pl = $('.vw-pl', h);
    $('.vw-now', h).hidden = !v; $('.vw-inspw', h).hidden = !v;   // v8.0 영감도 영상일 때만
    memo.dataset.ph = v ? PH.video : PH.doc;
    pl.innerHTML = ''; pl.style.removeProperty('--ar');
  }
  const shortUrl = u => { let t = String(u || ''); try { t = decodeURI(t); } catch (e) { /* 그대로 */ } return t.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''); };
  const faceSig = w => JSON.stringify([w.kind, w.url, w.title, w.desc, w.image, w.icon, w.blob, w.iw, w.ih, w.name, w.size, w.kind === 'file' ? Scrap.fileState(w) : '']);
  // v5.1 위 칸 = 그 링크 · 그림 · 파일의 얼굴(판의 위젯 카드와 같은 부품 — scrap.js lthHtml · fileBan)
  function face(w) {
    const pl = $('.vw-pl', h); if (cur) cur.fs = faceSig(w);
    if (w.kind === 'image') {   // 그림 — 그 비율대로(작은 창은 키를 줄여 둠) · 누르면 크게 보기
      const ar = w.iw && w.ih ? w.iw / w.ih : w.ow && w.oh ? w.ow / w.oh : 4 / 3;
      pl.style.setProperty('--ar', String(Math.round(ar * 1000) / 1000));
      pl.innerHTML = `<button type="button" class="vw-img" title="크게 보기" aria-label="그림 크게 보기"><span class="vb-iload">${ic('image')}</span></button>`;
      const id = w.id, put = d => { const b = $('.vw-img', pl); if (!b || !cur || cur.id !== id) return; b.innerHTML = d ? `<img src="${d}" alt="" decoding="async" draggable="false">` : `<span class="vb-iload bad">${ic('image')}<small>그림을 불러오지 못했어요</small></span>`; };
      const d = Scrap.cached(w.blob); if (d) put(d); else Scrap.blob(w.blob).then(put);
      return;
    }
    pl.style.removeProperty('--ar');
    if (w.kind === 'link') {   // 링크 카드 — 대표 그림(없으면 사이트 색 바탕 + 사이트 그림) · 제목 · 설명 · 주소, 누르면 새 탭
      pl.innerHTML = `<a class="vw-card" href="${esc(w.url || '#')}" target="_blank" rel="noopener" title="링크 열기(새 탭)" draggable="false"><span class="vw-ban vb-lth">${Scrap.lthHtml(w)}</span><span class="vw-ctx"><b>${esc(Scrap.title(w))}</b>${w.desc ? `<span class="d">${esc(w.desc)}</span>` : ''}<span class="u">${esc(shortUrl(w.url))}</span></span></a>`;
      Scrap.wireLth($('.vw-ban', pl), w);
      return;
    }
    const st = Scrap.fileState(w), ok = st === 'ok' && !!w.url, tag = ok ? 'a' : 'div';   // 파일 — 종류 표(그림 파일은 그 그림) · 이름 · 종류 · 크기, 다 오른 뒤 누르면 새 탭
    pl.innerHTML = `<${tag} class="vw-card"${ok ? ` href="${esc(w.url)}" target="_blank" rel="noopener" title="파일 열기(새 탭)"` : ' title="올리는 중이에요"'} draggable="false"><span class="vw-ban vb-lth">${Scrap.fileBan(w)}</span><span class="vw-ctx"><b>${esc(w.name || '파일')}</b><span class="u">${esc(Scrap.metaText(w, st))}</span></span></${tag}>`;
  }
  // 앱이 다시 그릴 때마다(app.js render) — 이름 · 메모를 맞추고, 그 위젯이 없어졌으면 닫음
  function render() { if (!isOpen()) return; if (!itemOf(cur.id)) { close(); return; } paint(); }

  // o = { quiet: 영상을 틀지 않고 세워 둠(메모를 고치려고 연 것), focus: 메모 끝에 커서 }
  function open(id, t, o) {
    const w = itemOf(id); if (!w) return false;
    build();
    if (!okVid(w)) return openDoc(w, o);   // v5.1 링크 · 그림 · 파일
    const sameVid = isOpen() && !!cur.vid && cur.vid === w.vid && cur.state !== 'err', sameId = isOpen() && cur.id === id;
    if (!isOpen() || !cur.vid) setKind('video');   // v5.1 링크 · 그림 · 파일을 보던 창이면 그 얼굴을 걷고 영상 자리로
    h.hidden = false; shape(); tick();
    if (sameVid) {   // 같은 영상(판의 위젯 ↔ 타래의 장) — 영상은 그대로 두고 메모만 그 자리 것으로(쓰던 메모는 그 위젯에 먼저 저장 — memoOpen)
      if (!sameId) { cur.id = id; memoOpen(w, o); } else if (o && o.focus) memoFocus();
      paint(); if (t != null) seek(t); return true;
    }
    cur = { id, vid: w.vid, state: 'load', pend: null };
    memoOpen(w, o); paint(); load(w, t || 0, !!(o && o.quiet));
    return true;
  }
  // v5.1 링크 · 그림 · 파일 — 영상은 멈추고 치운 뒤 위 칸에 그 얼굴 · 아래에 그 메모(이미 그것이면 메모 끝에 커서만)
  function openDoc(w, o) {
    const id = w.id;
    if (isOpen() && cur.id === id) { h.hidden = false; if (o && o.focus) memoFocus(); paint(); return true; }
    kill(); clearInterval(tk); tk = 0;
    cur = { id, vid: '', kind: w.kind, state: 'doc', pend: null, fs: '' };
    setKind(w.kind); face(w);
    h.hidden = false; shape();
    memoOpen(w, o); paint(); sync();
    return true;
  }
  // 판 · 타래의 서식 있는 메모를 누름(memo.js) — 그 영상으로 열고(틀지는 않음) 메모 끝에 커서 · v5.1 링크 · 그림 · 파일은 그 얼굴과 메모(‘창으로’ · ‘창에서 메모 쓰기’도 이 길)
  const edit = id => open(id, null, { quiet: true, focus: true });
  function close() {
    if (!h || h.hidden) return;
    memoClose();   // 쓰던 메모를 저장하고 편집기를 내림
    kill(); $('.vw-pl', h).innerHTML = '';
    h.hidden = true; bd.hidden = true; clearInterval(tk); tk = 0; cur = null;
  }

  /* ---------- 영상(유튜브 영상 칸 — iframe 하나 + postMessage) ---------- */
  // 영상 칸(iframe)의 주소 — 영상 id · 틀기 설정 · 이 사이트의 이름(origin)까지만. 이 화면의 주소(#b=… 영상함 열쇠)는 넣지 않는다.
  const embedUrl = (vid, t, quiet) => `${YTO}/embed/${vid}?enablejsapi=1&origin=${encodeURIComponent(location.origin)}&autoplay=${quiet ? 0 : 1}&playsinline=1&rel=0${t > 0 ? '&start=' + Math.floor(t) : ''}`;   // quiet(v4.11) = 틀지 않고 세워 둠(메모를 고치려고 연 것)
  function frame(w, t, quiet) {
    const f = document.createElement('iframe'); f.className = 'vw-yt'; f.title = '유튜브 영상';
    f.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'); f.setAttribute('allowfullscreen', '');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');   // 유튜브에는 사이트 이름까지만(주소 전체 · # 뒤는 가지 않음)
    f.src = embedUrl(w.vid, t, quiet);
    return f;
  }
  // 영상 칸과 말하기 — 유튜브 재생기 script가 영상 칸과 주고받는 것과 같은 말을 직접 한다(그 script는 쓰지 않음):
  //   보냄 → { event: 'listening' }(이어질 때까지 0.25초마다) · { event: 'command', func: 'seekTo' | 'playVideo' | 'pauseVideo' | 'addEventListener', args } — 모두 id · channel: 'widget'을 붙여 유튜브 출처로만
  //   받음 ← initialDelivery · infoDelivery(info = { currentTime, currentTimeLastUpdated_, playerState, playbackRate … }) · onReady · onError(info = 번호) — 유튜브 출처의 그 iframe에서 온 것만
  const WAIT_AFTER_LOAD = 8000, WAIT_CAP = 30000;   // 영상 칸의 쪽은 떴는데 8초 동안 아무 말이 없으면(인터넷 끊김 · 막힘) · 30초가 지나도 안 뜨면 → 까닭 글
  function connect(f, hooks) {
    const L = { f, id: ++pid, on: false, got: false, q: [], info: {}, poll: 0, t1: 0, t2: 0, hooks };
    L.post = m => { m.id = L.id; m.channel = 'widget'; try { if (f.contentWindow) f.contentWindow.postMessage(JSON.stringify(m), YTO); } catch (e) { /* 아직 뜨기 전 */ } };
    L.cmd = (func, args) => { const m = { event: 'command', func, args: args || [] }; if (L.on) L.post(m); else L.q.push(m); };   // 이어지기 전의 명령은 모아 두었다가
    const blank = () => { const cw = f.contentWindow; if (!cw) return true; try { return cw.location.href === 'about:blank'; } catch (e) { return false; } };   // 아직 빈 쪽인가 — 읽을 수 없으면 다른 출처(영상 칸의 쪽)가 뜬 것
    const knock = () => { if (!blank()) L.post({ event: 'listening' }); };   // 빈 쪽이면 두드리지 않음(브라우저가 ‘출처가 다르다’는 알림을 콘솔에 쌓지 않게)
    const start = () => { clearInterval(L.poll); L.poll = setInterval(knock, 250); knock(); };
    L.stop = () => { clearInterval(L.poll); L.poll = 0; };
    L.end = () => { L.stop(); clearTimeout(L.t1); clearTimeout(L.t2); L.dead = true; };
    const none = () => { if (!L.dead && !L.on) hooks.none(); };
    f.addEventListener('load', () => { if (L.dead || blank()) return; start(); clearTimeout(L.t1); L.t1 = setTimeout(none, WAIT_AFTER_LOAD); });   // 영상 칸의 쪽이 (다시) 떴으면 다시 두드림 — 이미 이어져 있으면 영상 칸이 alreadyInitialized로 답하고 멈춘다
    L.t2 = setTimeout(none, WAIT_CAP);
    L.subs = () => ['onReady', 'onError'].forEach(n => L.cmd('addEventListener', [n]));   // 알려 달라고 청하는 일: 준비됨 · 틀 수 없음
    L.subs(); start();
    return L;
  }
  window.addEventListener('message', ev => {
    const L = link; if (!L || L.dead || ev.origin !== YTO || ev.source !== L.f.contentWindow) return;
    let m; try { m = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data; } catch (e) { return; }
    if (!m || typeof m !== 'object' || !m.event) return;
    if (!L.on) { L.on = true; clearTimeout(L.t1); clearTimeout(L.t2); const q = L.q; L.q = []; q.forEach(L.post); }   // 첫 말을 들었으면 이어진 것 — 모아 둔 명령을 보냄
    const info = m.info, merge = () => { if (info && typeof info === 'object') Object.assign(L.info, info); };
    switch (m.event) {
      case 'initialDelivery': L.stop(); if (L.got) L.subs(); L.got = true; L.info = {}; merge(); break;   // 두 번째부터는 영상 칸의 쪽이 새로 뜬 것 — 알림을 다시 청함
      case 'infoDelivery': merge(); break;
      case 'alreadyInitialized': L.stop(); break;
      case 'readyToListen': L.post({ event: 'listening' }); break;
      case 'onReady': L.hooks.ready(); return;
      case 'onError': L.hooks.error(+info || 0); return;
      default: return;
    }
    // onReady가 오지 않더라도 시각이 오고 있고 영상이 돌고 있으면(재생 · 멈춤) 준비된 것으로
    const ps = L.info.playerState; if (typeof L.info.currentTime === 'number' && (ps === 1 || ps === 2)) L.hooks.ready();
  });
  function kill() { seq++; if (!link) return; link.end(); try { link.f.remove(); } catch (e) { /* 이미 없음 */ } link = null; }
  function load(w, t, quiet) {
    const pl = $('.vw-pl', h), my = cur, src = M.thumbSrc(w);
    kill(); const gen = seq, live = () => gen === seq && cur === my && !h.hidden;
    pl.innerHTML = `<div class="vw-ph">${src ? `<img src="${esc(src)}" alt="">` : ''}<span>영상을 불러오는 중…</span></div>`;
    const f = frame(w, t, quiet);
    link = connect(f, {
      ready: () => { if (!live() || my.state !== 'load') return; my.state = 'ok'; sync(); const ph = $('.vw-ph', pl); if (ph) ph.remove(); if (my.pend != null) { const s = my.pend; my.pend = null; seek(s); } },
      error: code => { if (live()) fail(code); },
      none: () => { if (live() && my.state === 'load') fail('net'); } });
    pl.appendChild(f);
    sync();
  }
  function fail(code) {
    if (!cur) return; cur.state = 'err'; cur.pend = null; sync();
    const pl = $('.vw-pl', h); const ph = $('.vw-ph', pl); if (ph) ph.remove(); const old = $('.vw-err', pl); if (old) old.remove();
    const net = code === 'net';
    if (net) kill();   // 영상 칸과 이어지지 않음 — 영상 칸도 치움(까닭 글 뒤에서 소리만 나지 않게)
    // 유튜브가 알려 주는 번호: 100 = 없음(지워짐 · 비공개) · 101 · 150 = 유튜브 밖 재생을 막아 둠(나이 · 지역 제한 때도 옴 — v4.10.2 잘라 말하지 않음) · 그 밖(2 · 5 · 153 …)은 번호를 같이 보임(캡처로 까닭을 알 수 있게)
    const msg = net ? '영상을 불러오지 못했어요. 인터넷을 확인해 주세요.' : (code === 101 || code === 150) ? '이 영상은 여기서 틀 수 없어요. 유튜브 밖 재생을 막아 둔 영상일 수 있어요.' : code === 100 ? '이 영상을 틀 수 없어요. 지워졌거나 비공개일 수 있어요.' : `이 영상을 여기서 틀지 못했어요.${code ? ` (유튜브 알림 ${esc(String(code))})` : ''}`;
    pl.appendChild(el(`<div class="vw-err" role="alert"><p>${msg}</p><div class="vw-errb">${net || (code !== 100 && code !== 101 && code !== 150) ? '<button type="button" class="ibtn" data-retry><span>다시 시도</span></button>' : ''}<button type="button" class="ibtn primary" data-yt>${ic('out')}<span>유튜브에서 열기</span></button></div></div>`));
  }
  // 보고 있는 시각 — 영상 칸이 알려 준 마지막 시각 + (재생 중이면) 그 뒤로 흐른 만큼(1초까지 — 유튜브 재생기 script의 셈과 같게)
  const now = () => {
    const L = link; if (!cur || cur.state !== 'ok' || !L) return 0;
    const i = L.info; let t = +i.currentTime || 0;
    if (i.playerState === 1) { const k = (Date.now() / 1000 - i.currentTimeLastUpdated_) * i.playbackRate; if (k > 0) t += Math.min(k, 1); }
    return Math.max(0, t);
  };
  function seek(t) {
    t = Math.max(0, Math.floor(+t || 0)); if (!cur || cur.state === 'err') return;
    if (cur.state !== 'ok' || !link) { cur.pend = t; return; }   // 아직 준비 전 — 준비되면 그 장면으로
    link.cmd('seekTo', [t, true]); link.cmd('playVideo');
    link.info.currentTime = t; link.info.currentTimeLastUpdated_ = Date.now() / 1000;   // 영상 칸의 다음 알림이 오기 전에도 시각 표시가 옛 시각으로 되돌아가지 않게
    const b = $('.vw-now b', h); if (b) b.textContent = VTime.fmt(t);
  }
  function tick() { if (tk) return; tk = setInterval(() => { if (!isOpen()) return; const b = $('.vw-now b', h), s = VTime.fmt(now()); if (b.textContent !== s) b.textContent = s; }, 500); }
  // ‘@ 지금 시각’은 영상이 준비된 동안만(불러오는 중 · 틀 수 없을 때는 쉼)
  function sync() { if (!h) return; if (cur && !cur.vid) { $('.vw-now', h).disabled = true; const sm = $('.vw-tools small', h), t = SAY[cur.kind] || ''; if (sm.textContent !== t) sm.textContent = t; return; }   // v5.1 링크 · 그림 · 파일 — ‘링크를 보면서 메모’
    const ok = !!(cur && cur.state === 'ok'), nb = $('.vw-now', h); nb.disabled = !ok; U.$$('.vw-insp, .vw-inspm', h).forEach(b => { b.disabled = !ok; }); if (!ok) $('b', nb).textContent = '0:00'; $('.vw-tools small', h).textContent = ok ? '누르면 메모에 들어가요' : cur && cur.state === 'err' ? '영상을 틀 수 없어요' : '영상을 불러오는 중…'; }
  // 머리줄 ↗ — 보던 곳부터 유튜브 새 탭(창의 영상은 멈춤 — 소리가 겹치지 않게)
  function out() {
    const w = cur && itemOf(cur.id); if (!w) return;
    if (!cur.vid) { if (w.kind === 'image') Scrap.view(w.id); else if (w.url && (w.kind !== 'file' || Scrap.fileState(w) === 'ok')) window.open(w.url, '_blank', 'noopener'); return; }   // v5.1
    const t = Math.floor(now());
    if (cur.state === 'ok' && link) link.cmd('pauseVideo');
    window.open(urlOf(w, t), '_blank', 'noopener');
  }

  /* ---------- 메모(v4.11 — 작가 편집기 + 서식 줄 · 글과 서식의 저장은 memo.js) ---------- */
  // 서식 줄의 도구 · 차례('-' = 구분선). 단추 모양 · 켜짐 셈은 작가 앱 도구바(edbar.js html · paint) 그대로
  const BAR = ['type', '-', 'b', 'i', 'u', 's', 'color', 'hl', '-', 'bullet', 'number', 'check', 'quote', '-', 'link', 'clear'];
  const MARK_TOOL = { b: 'b', i: 'i', u: 'u', s: 's', code: 'code', link: 'link', doc: 'doc', hd: 'hd', font: 'f' };
  const BLK_TOOL = /^(p|h1|h2|h3|sm1|sm2|sm3|bullet|number|check|quote|toggle|callout|codeb)$/;
  function barBuild() {
    const box = $('.vw-bar .wr-tools', h); if (!box || box.childElementCount || typeof Editor === 'undefined') return;
    const by = Object.fromEntries(Editor.tools().map(t => [t.id, t])); let hs = '', sep = false;
    for (const k of BAR) {
      if (k === '-') { sep = !!hs; continue; }
      const t = by[k]; if (!t) continue;
      if (sep) hs += '<i class="wr-sep" aria-hidden="true"></i>';
      const inner = k === 'type' ? `<span class="tyn">글</span>${Icons.ui('chevron', 'ic dd')}` : t.html;
      hs += `<button type="button" class="wr-tb wr-tt g-${esc(t.g)}" data-tool="${esc(t.id)}" title="${esc(t.n)}${t.key ? ` (${esc(t.key)})` : ''}" aria-label="${esc(t.n)}"${k === 'type' ? ' aria-haspopup="menu"' : ''}>${inner}</button>`; sep = false;
    }
    box.innerHTML = hs;
  }
  function barPaint() {
    const bar = h && $('.vw-bar', h), ed = ms && ms.ed; if (!bar || bar.hidden || !ed) return;
    let stt = null; try { stt = ed.toolState(); } catch (e) { stt = null; } if (!stt) return;
    U.$$('[data-tool]', bar).forEach(x => {
      const id = x.dataset.tool; let on = null;
      if (MARK_TOOL[id]) on = !!(stt.text && stt.marks[MARK_TOOL[id]]);
      else if (BLK_TOOL.test(id)) on = stt.block && (id === 'codeb' ? stt.type === 'code' : stt.type === 'toggle' && stt.h ? id === 'h' + stt.h : stt.type === id);
      if (on !== null) { x.classList.toggle('on', !!on); x.setAttribute('aria-pressed', String(!!on)); }
      if (id === 'type') { const n = $('.tyn', x), t = stt.name || '글'; if (n && n.textContent !== t) n.textContent = t; }
      if (id === 'color' || id === 'hl') { const g = $('.tgl', x), v = stt.text ? stt.marks[id === 'color' ? 'c' : 'h'] : null; if (g) { if (v) g.style.setProperty('--tc', /^#/.test(v) ? (id === 'hl' && v.length === 7 ? v + '59' : v) : id === 'hl' ? `color-mix(in srgb, var(--${v}) 28%, transparent)` : `var(--${v})`); else g.style.removeProperty('--tc'); } }
    });
  }
  function barFade() { const t = h && $('.vw-bar .wr-tools', h); if (!t) return; const max = t.scrollWidth - t.clientWidth; t.classList.toggle('ovl', max > 1 && t.scrollLeft > 1); t.classList.toggle('ovr', max > 1 && max - t.scrollLeft > 1); }
  // 편집기의 저장 상태 글(‘저장됨 · 12자’ · ‘고치는 중’ · ‘저장 못 함 …’) — 앞 토막만 ‘@ 지금 시각’ 줄의 오른쪽 끝에(서식 줄 안에 두면 글자 수가 바뀔 때마다 도구가 밀림)
  const stEl = { _t: '', set textContent(t) { let v = String(t || '').split(' · ')[0]; if (/^[\d,]+자$/.test(v)) v = '';   /* 읽기만일 때 편집기가 적는 글자 수(‘12자’)는 저장 상태가 아님 */ this._t = v; const e = h && $('.vw-save', h); if (!e) return; if (e.textContent !== v) e.textContent = v; e.dataset.st = /못 함/.test(v) ? 'err' : /저장됨/.test(v) ? 'ok' : v ? 'busy' : ''; }, get textContent() { return this._t; } };
  // / 메뉴 · @ 문서 찾기는 편집기가 글 칸 안에 띄움 — 메모 칸에 잘리므로 같은 자리 그대로 화면 맨 위 층으로 꺼냄(docs.js 글 위젯과 같은 일 · 아래가 모자라면 그 줄 위로)
  function lift(m) {
    const r0 = m.getBoundingClientRect(); m.classList.add('vb-lift'); document.body.appendChild(m);
    const put = () => {
      if (!m.isConnected) { mo.disconnect(); return; }
      const hh = m.offsetHeight, ww = m.offsetWidth; let top = r0.top;
      if (top + hh > innerHeight - 8) { const sl = getSelection(); const cr = sl && sl.rangeCount ? sl.getRangeAt(0).getBoundingClientRect() : null; const lt = cr && cr.height ? cr.top : r0.top - 26; top = Math.max(8, lt - hh - 4); }
      m.style.top = top + 'px'; m.style.left = Math.max(8, Math.min(r0.left, innerWidth - ww - 8)) + 'px';
    };
    const mo = new MutationObserver(put); mo.observe(m, { childList: true }); put();
  }
  // 편집기의 블록이 화면에 선 뒤에(편집기는 글을 한 박자 뒤에 그린다)
  function whenUp(my, fn) { let n = 0; const go = () => { if (ms !== my || !my.host) return; if (!my.host.querySelector('.blk')) { if (n++ < 80) setTimeout(go, 25); return; } fn(); }; setTimeout(go, 0); }
  // 빈 메모인가(빈 글 줄 하나) — 그때만 칸의 안내 글(‘보면서 메모 — …’)
  function memoMark(my) {
    if (ms !== my || !my.ed || !memo) return;
    const b = my.ed.blocks || [], b0 = b[0];
    memo.classList.toggle('vw-none', b.length === 1 && b0.type === 'p' && !(b0.kids && b0.kids.length) && !(b0.runs || []).some(r => r.t));
    fade();
  }
  // 메모 맨 끝에 커서 — 새 줄을 만들지 않고 끝 줄의 끝에(끝이 글을 쓸 수 없는 블록 — 표 · 구분선 · 그림 … — 이면 그 아래 새 줄: 편집기의 ‘끝 빈자리 누르기’)
  function toEnd(my) {
    if (!my || !my.ed || my.hold) return;
    const bl = my.ed.blocks || [], last = bl[bl.length - 1], end = $('.eend', my.host);
    if (end && (!last || /^(hr|table|cols|bookmark|image)$/.test(last.type) || (last.kids && last.kids.length))) end.click(); else { try { my.ed.focusEnd(); } catch (e) { /* */ } }
  }
  function memoFocus() { const my = ms; if (!my || !my.ed || my.hold) return; whenUp(my, () => { toEnd(my); memo.scrollTop = memo.scrollHeight; fade(); }); }
  const goDoc = did => { if (isBig()) setBig(false); if (typeof Tarae !== 'undefined' && Tarae.close && document.querySelector('.backdrop:not([hidden]) .trl-dlg')) Tarae.close(); Docs.open(did); };   // 메모 속 문서 링크 — 문서 창이 보이게(큰 창은 작게 · 타래 창은 닫고)
  // 글자로 친 @시각을 시각 링크로(Memo.linkify) — 쓰는 중이 아니고 편집기의 일(메뉴 · 작은 창 · / 메뉴 · 대화상자)이 떠 있지 않을 때만. 바꾼 글은 바로 저장
  function linkNow(my, closing) {
    if (!my || !my.ed || my.hold || (ms !== my && !closing)) return false;
    if (!closing) {
      const a = document.activeElement; if (a && a !== document.body && memo.contains(a)) return false;   // 다시 쓰는 중
      if (my.ed.popOpen || document.querySelector('body > .menu, .pick, .slash') || [...document.querySelectorAll('.backdrop')].some(x => !x.hidden && !x.querySelector('.trl-dlg'))) return false;
    }
    const w = itemOf(my.id); if (!w) return false;
    let nb = null; try { nb = Memo.linkify(my.ed.blocks, w); } catch (e) { nb = null; } if (!nb) return false;
    my.ed.reset(nb); Memo.put(my.id, my.ed.blocks, my.ed.count(), my);
    if (!closing) whenUp(my, () => { memoMark(my); barPaint(); });
    return true;
  }
  // 그 위젯(장)의 메모를 메모 칸에 — 쓰던 메모는 먼저 저장하고 내린 뒤. 편집기를 불러오는 동안은 글만 먼저 보임
  function memoOpen(w, o) {
    memoClose();
    const my = ms = { id: w.id, ed: null, host: null, base: String(w.memo || ''), mat: w.mat || 0, plain: false, hold: false, mo: null, rt: 0 };
    memo.setAttribute('contenteditable', 'false'); VTime.fill(memo, w.memo, w); fade();
    const fallback = () => {   // 편집기를 불러오지 못함 — 전처럼 글만 쓰는 칸(서식 있는 메모는 읽기만: 글로 덮어쓰지 않게)
      if (ms !== my) return; my.plain = true; const wn = itemOf(my.id);
      if (wn && !wn.mat) memo.setAttribute('contenteditable', 'plaintext-only');
    };
    Docs.ready().then(() => Memo.load(w)).then(r => {
      if (ms !== my || !isOpen()) return;
      const wn = itemOf(my.id); if (!wn) return;
      if (String(wn.memo || '') !== my.base || (wn.mat || 0) !== my.mat) { my.base = String(wn.memo || ''); my.mat = wn.mat || 0; return Memo.load(wn).then(r2 => memoMount(my, r2, o)); }   // 불러오는 사이 바뀜 — 그 글로
      memoMount(my, r, o);
    }).catch(e => { console.warn('memo', e); fallback(); });
  }
  function memoMount(my, r, o) {
    if (ms !== my || !isOpen()) return;
    barBuild();
    memo.innerHTML = ''; memo._vt = null; memo.scrollTop = 0;
    my.hold = !!r.wait; memo.classList.toggle('vw-hold', my.hold);
    if (my.hold) memo.appendChild(el('<p class="vw-wait">서식을 불러오는 중이에요 — 불러오면 고칠 수 있어요</p>'));
    const host = el('<div class="vw-ed"></div>'); host.dataset.ph = memo.dataset.ph || ''; memo.appendChild(host); my.host = host;
    my.ed = Editor.mount(host, { doc: { id: my.id, name: '', styles: null, fmt: null }, readOnly: my.hold, statusEl: stEl,
      load: async () => ({ blocks: r.blocks, chars: r.chars }),
      save: (blocks, chars) => { Memo.put(my.id, blocks, chars, my); },   // 서식이 없으면 memo 글만 · 있으면 본문 + mat(my.base · my.mat도 맞춰 줌 — 다시 그릴 때 ‘남이 고친 것’으로 보지 않게)
      onEdit: () => memoMark(my), docs: Docs.docList, onGoDoc: goDoc });
    my.mo = new MutationObserver(rs => rs.forEach(x => x.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('slash')) lift(n); })));
    my.mo.observe(host, { childList: true });
    my.mo2 = VTime.chipWatch(host);   // v4.11.2 시각 단추(▶ 3:27)는 줄 끝에서 갈라지지 않게
    const bar = $('.vw-bar', h); bar.hidden = my.hold; stEl.textContent = '';
    whenUp(my, () => { memoMark(my); barPaint(); barFade(); if (o && o.focus) memoFocus(); });
    if (my.hold) { const n = (o && o.tries) || 0; my.rt = setTimeout(() => { if (ms !== my || !isOpen()) return; const wn = itemOf(my.id); if (wn) memoOpen(wn, { tries: n + 1 }); }, Math.min(20000, 4000 * (n + 1))); }   // 본문이 아직 안 옴(다른 기기가 막 고침 · 인터넷) — 조금 뒤 다시(4초 · 8초 … 20초마다 · 커서는 다시 빼앗지 않음)
    else { const wn = itemOf(my.id); if (wn) memoSync(wn); }
  }
  function memoClose() {
    const my = ms; ms = null; if (!my) return;
    clearTimeout(my.rt); clearTimeout(st); st = 0;
    if (my.plain && memo && memo.getAttribute('contenteditable') === 'plaintext-only') savePlain(my.id);
    if (my.mo) my.mo.disconnect();
    if (my.mo2) my.mo2.disconnect();
    if (my.ed) { try { linkNow(my, true); } catch (e) { console.warn('memo', e); } try { my.ed.destroy(); } catch (e) { console.warn('memo', e); } }   // 글자로 친 @시각을 링크로 → 남은 글을 저장하고(편집기 destroy = flush) 내림
    if (memo) { memo.innerHTML = ''; memo._vt = null; memo.classList.remove('vw-none', 'vw-hold'); memo.setAttribute('contenteditable', 'false'); }
    const bar = h && $('.vw-bar', h); if (bar) bar.hidden = true;
  }
  // 다시 그릴 때마다 — 다른 곳(판의 메모 칸 · 다른 기기)이 이 메모를 고쳤으면 그 글로. 여기서 고치는 중이면 그대로(내 글이 다음 저장에 이김 — 전과 같음)
  function memoSync(w) {
    const my = ms; if (!my || my.id !== w.id) return;
    const text = String(w.memo || ''), mat = w.mat || 0;
    if (my.plain) { if (memo.getAttribute('contenteditable') === 'plaintext-only' && w.mat) { memo.blur(); memo.setAttribute('contenteditable', 'false'); } VTime.fill(memo, w.memo, w); return; }
    if (!my.ed) return;   // 불러오는 중 — 뜰 때 그때의 글과 견줌(memoOpen)
    if (text === my.base && mat === my.mat) return;
    if (my.hold) return;   // 본문을 기다리는 중 — 곧 다시 읽음
    if (my.ed.dirty || my.ed.saving) return;
    my.base = text; my.mat = mat;
    Memo.load(w).then(r => {
      if (ms !== my || !my.ed || my.ed.dirty || my.base !== text || my.mat !== mat) return;
      if (r.wait) { const wn = itemOf(my.id); if (wn) memoOpen(wn); return; }
      my.ed.reset(r.blocks); whenUp(my, () => { memoMark(my); barPaint(); });
    }).catch(() => { /* 다음에 다시 */ });
  }
  // 글만 쓰는 칸(편집기를 불러오지 못했을 때)의 저장 — v4.10 그대로
  function savePlain(id) {
    const w = itemOf(id); if (!w || !memo || w.mat) return;
    const v = memo.textContent; if ((w.memo || '') === v) return;
    Store.write('items', id, Object.assign({}, w, { memo: v }));
  }
  function save() { clearTimeout(st); st = 0; if (ms && ms.plain && cur && ms.id === cur.id && memo.getAttribute('contenteditable') === 'plaintext-only') savePlain(ms.id); }
  // ‘@ 지금 시각’ — 보고 있는 시각을 그 영상의 시각 링크(▶ 3:27)로: 쓰는 중이면 커서 자리에, 아니면 맨 끝 새 줄에 넣고 바로 이어 쓰게 둠
  function stamp() {
    if (!cur || cur.state !== 'ok' || !ms) return;
    const w = vidOf(cur.id); if (!w) return;
    if (ms.plain) { stampPlain(); return; }
    if (!ms.ed || ms.hold) { U.toast('메모를 여는 중이에요 — 잠시 뒤에 눌러 주세요', 2400); return; }
    const host = ms.host, t = Math.floor(now()), inMemo = a => (a && host.contains(a.bt) ? a : null);
    let at = inMemo(VTime.caret());
    if (at) {
      at.r.collapse(false);   // 고른 글자가 있으면 지우지 않고 그 뒤에
      VTime.out(at);          // v4.11.1 커서가 링크 글자 안(끝 · 가운데)이면 그 링크 밖에 — 속에 넣으면 앞의 띄어쓰기 · 이어 치는 글이 그 링크가 됨
      const pr = at.r.cloneRange(); pr.setStart(at.bt, 0); const pre = pr.toString().replace(/​/g, '');
      if (pre && !/\s$/.test(pre)) { const sp = document.createTextNode(' '); at.r.insertNode(sp); at.r.setStartAfter(sp); at.r.collapse(true); }   // 앞 글자와 한 칸 띄움
    } else {   // 쓰는 중이 아님 — 맨 끝 새 줄(맨 끝이 빈 줄이면 그 줄)
      const end = $('.eend', host); if (end) end.click();
      at = inMemo(VTime.caret());
      if (!at) { try { ms.ed.focusEnd(); } catch (e) { /* */ } at = inMemo(VTime.caret()); }
      if (!at) { U.toast('메모에서 넣을 자리를 한 번 누른 뒤 눌러 주세요', 2600); return; }
    }
    if (!VTime.put(at, VTime.urlT(w.vid, t), VTime.fmt(t))) return;
    // 링크 뒤에 한 칸 — 바로 이어 쓰게(커서는 링크 밖 · 그 칸 뒤)
    const s = getSelection(), z = s && s.anchorNode;
    if (z && z.nodeType === 3 && at.bt.contains(z) && !(z.parentElement && z.parentElement.closest('.r.lk'))) {
      z.data += ' '; const c = document.createRange(); c.setStart(z, z.data.length); c.collapse(true); s.removeAllRanges(); s.addRange(c);
      at.bt.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: ' ' }));
    }
    const br = at.bt.getBoundingClientRect(), mr = memo.getBoundingClientRect();   // 넣은 줄이 보이게
    if (br.bottom > mr.bottom - 6) memo.scrollTop += br.bottom - mr.bottom + 10; else if (br.top < mr.top + 2) memo.scrollTop -= mr.top - br.top + 8;
    fade();
  }
  // 글만 쓰는 칸일 때(v4.10 그대로) — @3:27 글로
  function stampPlain() {
    if (memo.getAttribute('contenteditable') !== 'plaintext-only') return;
    const tok = '@' + VTime.fmt(now()), sel = window.getSelection();
    const focused = document.activeElement === memo && sel && sel.rangeCount && memo.contains(sel.anchorNode);
    let ins = tok + ' ', nl = false;
    if (focused) { const r = sel.getRangeAt(0).cloneRange(); r.collapse(true); r.setStart(memo, 0); const pre = r.toString(); if (pre && !/\s$/.test(pre)) ins = ' ' + ins; }
    else { memo.focus(); sel.selectAllChildren(memo); sel.collapseToEnd(); const txt = memo.textContent; nl = !!txt && !/\n$/.test(txt); }
    const put = t => {   // 브라우저의 글 넣기(메모 칸의 Ctrl+Z가 살아 있게) — 안 되면 손으로
      const before = memo.textContent; let ok = false;
      try { ok = t === '\n' ? document.execCommand('insertLineBreak') : document.execCommand('insertText', false, t); } catch (e) { ok = false; }
      if (ok && memo.textContent.length === before.length + t.length) return;
      if (memo.textContent !== before) return;   // 넣기는 했는데 길이가 다름(브라우저가 줄바꿈을 제 식으로) — 그대로 둠
      const r = sel.getRangeAt(0); r.deleteContents(); const n = document.createTextNode(t); r.insertNode(n); r.setStartAfter(n); r.collapse(true); sel.removeAllRanges(); sel.addRange(r); memo.dispatchEvent(new Event('input', { bubbles: true }));
    };
    if (nl) put('\n');
    put(ins);
    memo.scrollTop = memo.scrollHeight; fade();
  }
  // 서식 메모 속 그 영상의 시각 링크(vtime.js가 누름을 넘겨줌) — 보기 창의 메모면 그 장면으로 · 판 · 타래의 메모 칸(memo.js가 data-mid를 적어 둠)이면 시각 표처럼(그 영상이 떠 있으면 그 장면 · 아니면 고르는 칸)
  const ownerOf = sp => { if (memo && memo.contains(sp)) return cur ? itemOf(cur.id) : null; const box = sp.closest('[data-mid]'); return box ? itemOf(box.dataset.mid) : null; };
  function tlink(sp, L, ev) {
    const w = ownerOf(sp); if (!w || w.vid !== L.vid) return false;
    if (memo && memo.contains(sp)) {
      let t = L.t; { const x = VTime.whole(sp.textContent.replace(/\u200b/g, '').trim()), max = VTime.durSec(w.dur); if (x != null && !(max && x > max)) t = x; }   // v4.11.1 방금 글자로 고친 단추(0:30 → 0:35 — 링크는 메모에서 나올 때 맞춰짐)는 보이는 그 시각으로
      if (cur.state === 'err') window.open(urlOf(w, t), '_blank', 'noopener'); else seek(t); return true;
    }
    return chip(w, L.t, ev);
  }
  const mine = (sp, L) => { const w = ownerOf(sp); return !!(w && w.vid === L.vid); };

  return { ask, thumb, chip, open, edit, close, render, setBig, can, isOpen, link: tlink, mine, get big() { return isBig(); }, get id() { return cur ? cur.id : null; }, get kind() { return cur ? (cur.vid ? 'video' : cur.kind) : null; }, get memoEd() { return ms ? ms.ed : null; }, now };
})();
