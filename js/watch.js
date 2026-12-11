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
        영상 = 유튜브 IFrame Player(youtube.com/iframe_api — 처음 열 때 한 번 불러옴). 여기서 틀 수 없는 영상(유튜브 밖 재생을 막아 둠 등) · 지워진 영상 · 재생기를 못 불러옴 → 영상 자리에 까닭 + ‘유튜브에서 열기’(그때 메모의 ▶ 시각은 그 장면부터 유튜브 새 탭).
        ‘@ 지금 시각’ = 보고 있는 시각을 @3:27로 메모에(쓰는 중이면 커서 자리 · 아니면 맨 끝 새 줄 → 바로 이어 쓰게 커서를 둠).
        메모 = 그 영상 위젯(타래의 영상 장)의 메모 칸 그대로(memo — 멈추면 · 나가면 저장 · 판의 위젯에도 바로). 메모의 ▶ 시각을 누르면 창이 그 장면으로.
        머리줄 ↗ = 보던 곳부터 유튜브 새 탭(창의 영상은 멈춤). 창은 하나 — 다른 영상을 열면 그 영상으로 바뀜. 그 위젯이 지워지면 창도 닫힘.
   새 칸 없음 · 자료 이사 없음.
   v4.10.3: 영상 칸(iframe)은 여기서 직접 만든다 — 재생기 script에 빈 자리를 주면 script가 iframe 주소에 이 화면의 주소 전체(#b=… 영상함 열쇠)를 forigin으로 실어 유튜브에 보낸다. 유튜브로 가는 것은 영상 id · 사이트 이름까지.
   v4.10.1: 재생기 script는 전역에 var YT를 둔다 — 영상함의 링크 읽기 묶음이 같은 이름(const YT)이라 script가 서지 않던 것(진짜 사이트에서 ‘재생기를 불러오지 못했어요’). 묶음 이름을 YTL로.
   ============================================================ */
const Watch = (() => {
  const { $, el, esc } = U;
  const ic = n => Icons.ui(n, 'ic');
  if (!Icons.UI.play) Icons.UI.play = '<path d="M8 5.5v13l10-6.5z"/>';
  Icons.UI.vsmall = '<path d="M4 9h5V4M15 4v5h5M9 20v-5H4M20 15h-5v5"/>';   // 작게 보기 — 안쪽으로 모이는 모서리 넷(작가 ‘full’의 짝)
  const MINW = 360, DEFW = 400, MINMH = 72, DEFMH = 96;
  const API = 'https://www.youtube.com/iframe_api';
  const narrow = () => matchMedia('(max-width:760px)').matches;
  const short = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  // 앱 안에서 틀 수 있는 것 = 영상 하나(재생목록 위젯은 아님) — 판의 위젯 · 타래의 장 둘 다 items의 한 줄
  const okVid = w => (w && (w.kind || 'video') === 'video' && w.vid && /^[\w-]{11}$/.test(w.vid) && (w.kind2 || 'video') !== 'playlist' ? w.vid : '');
  const itemOf = id => { const w = id ? S.items[id] : null; return okVid(w) ? w : null; };
  const can = w => !!okVid(w);
  const nameOf = w => w.title || `제목 없음 · ${w.vid}`;
  const urlOf = (w, t) => (t > 0 ? VTime.urlT(w.vid, t) : (w.url || `https://www.youtube.com/watch?v=${w.vid}`));

  let h = null, bd = null, memo = null, mbox = null;   // 창 · 큰 창의 뒤 막 · 메모 칸 · 메모 상자
  let cur = null;      // { id(위젯 · 장), vid, state: 'load' | 'ok' | 'err', pend(준비되면 갈 시각) }
  let player = null, seq = 0, apiP = null, tk = 0, st = 0;
  const isOpen = () => !!(h && !h.hidden && cur);
  const isBig = () => !!(UI.vw && UI.vw.big);
  const keep = o => { UI.vw = Object.assign({}, UI.vw || {}, o); saveUI(); };

  /* ---------- ① 고르는 칸 ---------- */
  // 고른 그 누름 안에서 바로 연다(메뉴가 닫히며 내는 알림 u-menuclose는 누름 처리 중에 옴) — 사파리는 누름 밖에서 여는 새 탭을 막는다
  function ask(id, x, y, t) {
    const w = itemOf(id); if (!w) return false;
    const at = t != null ? `${VTime.fmt(t)}부터 · ` : '';
    U.menu([{ header: short(nameOf(w), 26) }, { id: 'in', label: '보면서 메모', icon: 'play', hint: at + '앱 안에서' }, { id: 'yt', label: '유튜브에서 보기', icon: 'out', hint: at + '새 탭' }], x, y);
    const m = U.menuEl(); if (!m) return true;
    m.classList.add('vw-ask');
    const on = ev => {
      if (!ev.detail || ev.detail.el !== m) return;
      document.removeEventListener('u-menuclose', on);
      const r = ev.detail.id, c = itemOf(id); if (!c) return;
      if (r === 'in') open(id, t); else if (r === 'yt') window.open(urlOf(c, t || 0), '_blank', 'noopener');
    };
    document.addEventListener('u-menuclose', on);
    return true;
  }
  // 썸네일을 눌렀을 때(canvas.js · tarae.js) — 보통 누름만. 받았으면 true(브라우저의 새 탭은 막음)
  function thumb(id, ev, at) {
    if (!ev || ev.defaultPrevented || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return false;
    if (!itemOf(id)) return false;
    ev.preventDefault();
    let x = ev.clientX, y = ev.clientY;
    if (!x && !y && at && at.getBoundingClientRect) { const r = at.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }   // 자판(Enter)으로 누른 것 — 썸네일 가운데
    return ask(id, x, y, null);
  }
  // 메모 속 시각 단추(vtime.js) — 그 영상이 보기 창에 떠 있으면 그 장면으로, 아니면 고르는 칸
  function chip(w, t, ev) {
    if (!okVid(w) || !w.id || !itemOf(w.id)) return false;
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
      <div class="vw-main"><div class="vw-pl"></div><div class="vw-side"><div class="vw-tools"><button type="button" class="vw-now" title="보고 있는 시각을 메모에 넣기"><span>@ 지금 시각</span><b>0:00</b></button><small>누르면 메모에 들어가요</small></div><div class="vw-mbox"><div class="vb-memo vw-memo" contenteditable="plaintext-only" spellcheck="false" aria-label="메모" data-ph="보면서 메모 — ‘@ 지금 시각’을 누르면 그 장면이 적혀요"></div></div></div></div>
      <span class="wbl-rz" aria-hidden="true" title="끌어서 크기"></span></aside>`);
    document.body.append(bd, h);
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
      onEnd: () => { h.classList.remove('moving'); if (!r0) return; r0 = null; keep({ w: h.offsetWidth, mh: mbox.offsetHeight }); } });
    // ‘@ 지금 시각’ — 누를 때 메모의 커서를 빼앗지 않음
    const nb = $('.vw-now', h);
    nb.addEventListener('pointerdown', ev => ev.preventDefault());
    nb.addEventListener('mousedown', ev => ev.preventDefault());
    nb.addEventListener('click', stamp);
    // 메모 — 판의 영상 위젯 메모와 같은 칸(멈추면 · 나가면 저장)
    memo.addEventListener('input', () => { clearTimeout(st); st = setTimeout(save, 600); fade(); });
    memo.addEventListener('blur', save);
    memo.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.preventDefault(); memo.blur(); } ev.stopPropagation(); });   // Esc = 메모에서 나옴(아래에 떠 있는 타래 창은 그대로)
    memo.addEventListener('paste', ev => ev.stopPropagation());   // 메모에 붙여넣는 것은 글(상자로 가지 않음)
    memo.addEventListener('scroll', fade);
    VTime.wireMemo(memo, () => (cur ? itemOf(cur.id) : null), (vid, t) => { const w = cur && itemOf(cur.id); if (w && cur.state === 'err') window.open(urlOf(w, t), '_blank', 'noopener'); else seek(t); });   // v4.10.2 틀 수 없는 영상이면 그 장면부터 유튜브 새 탭
    // 영상 자리의 단추(틀 수 없을 때)
    $('.vw-pl', h).addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.hasAttribute('data-yt')) out(); else if (b.hasAttribute('data-retry')) { const w = cur && itemOf(cur.id); if (w) { apiP = null; cur.state = 'load'; load(w, 0); } } });
  }
  // 큰 창에서 Esc = 작은 창으로(메모 칸 · 떠 있는 메뉴는 제 Esc 먼저)
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape' || !isOpen() || !isBig()) return;
    if (ev.target === memo || document.querySelector('body > .menu')) return;
    ev.preventDefault(); ev.stopPropagation(); setBig(false);
  }, true);
  window.addEventListener('resize', () => { if (isOpen()) place(); });

  function shape() {
    const big = isBig(); h.classList.toggle('big', big); h.classList.toggle('float', !big); bd.hidden = !big || h.hidden;
    const b = $('[data-big]', h); b.innerHTML = ic(big ? 'vsmall' : 'full'); b.title = big ? '작게 보기 — 판 위에 떠 있는 작은 창으로' : '크게 보기 — 화면 가운데 큰 창으로'; b.setAttribute('aria-label', big ? '작게 보기' : '크게 보기'); b.setAttribute('aria-pressed', String(big));
    place();
  }
  // 작은 창의 자리 · 크기 — 기억해 둔 것을 화면 안으로(큰 창 · 폰은 CSS가 정함)
  function place() {
    const v = UI.vw || {}, W = innerWidth, H = innerHeight;
    const w = Math.max(Math.min(MINW, W - 16), Math.min(v.w || DEFW, W - 16));
    h.style.width = w + 'px'; mbox.style.height = Math.max(MINMH, v.mh || DEFMH) + 'px';
    if (!isBig() && !narrow()) { const over = h.offsetHeight - (H - 16); if (over > 0) mbox.style.height = Math.max(MINMH, mbox.offsetHeight - over) + 'px'; }   // 화면보다 키가 크면 메모 칸을 줄임
    const hm = v.x == null || v.y == null ? home(w) : null;
    const x = Math.max(8, Math.min(v.x != null ? v.x : hm.x, W - w - 8)), y = Math.max(8, Math.min(v.y != null ? v.y : hm.y, H - h.offsetHeight - 8));
    h.style.left = x + 'px'; h.style.top = y + 'px';
    fade();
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
    VTime.fill(memo, w.memo, w); fade();
  }
  // 앱이 다시 그릴 때마다(app.js render) — 이름 · 메모를 맞추고, 그 위젯이 없어졌으면 닫음
  function render() { if (!isOpen()) return; if (!itemOf(cur.id)) { close(); return; } paint(); }

  function open(id, t) {
    const w = itemOf(id); if (!w) return false;
    build();
    if (cur && cur.id !== id) { if (document.activeElement === memo) memo.blur(); save(); }   // 쓰던 메모는 그 위젯에 먼저 저장
    const sameVid = isOpen() && cur.vid === w.vid && cur.state !== 'err';
    h.hidden = false; shape(); tick();
    if (sameVid) { cur.id = id; paint(); if (t != null) seek(t); return true; }   // 같은 영상(판의 위젯 ↔ 타래의 장) — 영상은 그대로 두고 메모만 그 자리 것으로
    cur = { id, vid: w.vid, state: 'load', pend: null };
    paint(); load(w, t || 0);
    return true;
  }
  function close() {
    if (!h || h.hidden) return;
    if (document.activeElement === memo) memo.blur(); save();
    kill(); $('.vw-pl', h).innerHTML = '';
    h.hidden = true; bd.hidden = true; clearInterval(tk); tk = 0; cur = null;
  }

  /* ---------- 영상(유튜브 IFrame Player) ---------- */
  function api() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (apiP) return apiP;
    apiP = new Promise((res, rej) => {
      const prev = window.onYouTubeIframeAPIReady; let done = false;
      const ok = () => { if (done) return; done = true; res(window.YT); };
      window.onYouTubeIframeAPIReady = () => { try { if (typeof prev === 'function') prev(); } catch (e) { /* 남의 것 */ } ok(); };
      try { if (window.YT && !window.YT.Player && window.YT.loading) window.YT.loading = 0; } catch (e) { /* 재생기 쪽 것 */ }   // 앞서 반만 불러온 채 멈췄으면(다시 시도) 처음부터 다시 받게
      const s = document.createElement('script'); s.src = API; s.async = true;
      const bad = () => { if (done) return; done = true; apiP = null; s.remove(); rej(new Error('api')); };
      s.onerror = bad; setTimeout(() => { if (window.YT && window.YT.Player) ok(); else bad(); }, 12000);
      document.head.appendChild(s);
    });
    return apiP;
  }
  function kill() { seq++; try { if (player && player.destroy) player.destroy(); } catch (e) { /* 이미 없음 */ } player = null; }
  // 영상 칸(iframe)의 주소 — 영상함이 직접 짓는다: 영상 id · 틀기 설정 · 이 사이트의 이름(origin)까지만. 이 화면의 주소(#b=… 영상함 열쇠)는 넣지 않는다
  //   v4.10.3: 재생기 script(YT.Player)에 빈 자리를 주면 script가 iframe 주소를 지으면서 이 화면의 주소 전체를 forigin으로 실어 유튜브에 보낸다(v4.10~v4.10.2) — iframe을 직접 만들어 넘기면 script는 주소를 건드리지 않는다
  const embedUrl = (vid, t) => `https://www.youtube.com/embed/${vid}?enablejsapi=1&origin=${encodeURIComponent(location.origin)}&autoplay=1&playsinline=1&rel=0${t > 0 ? '&start=' + Math.floor(t) : ''}`;
  function frame(w, t) {
    const f = document.createElement('iframe'); f.className = 'vw-yt'; f.title = '유튜브 영상';
    f.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'); f.setAttribute('allowfullscreen', '');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');   // 유튜브에는 사이트 이름까지만(주소 전체 · # 뒤는 가지 않음)
    f.src = embedUrl(w.vid, t);
    return f;
  }
  function load(w, t) {
    const pl = $('.vw-pl', h), my = cur, src = M.thumbSrc(w);
    kill(); const gen = seq;
    pl.innerHTML = `<div class="vw-ph">${src ? `<img src="${esc(src)}" alt="">` : ''}<span>영상을 불러오는 중…</span></div>`;
    const f = frame(w, t); pl.appendChild(f);
    sync();
    api().then(YT => {
      if (cur !== my || gen !== seq || h.hidden || !f.isConnected) return;
      player = new YT.Player(f, { events: {
        onReady: () => { if (gen !== seq || cur !== my || my.state === 'err') return; my.state = 'ok'; sync(); const ph = $('.vw-ph', pl); if (ph) ph.remove(); if (my.pend != null) { const s = my.pend; my.pend = null; seek(s); } },
        onError: e => { if (gen !== seq || cur !== my) return; fail(e ? e.data : 0); } } });
    }).catch(() => { if (cur === my && gen === seq) fail('api'); });
  }
  function fail(code) {
    if (!cur) return; cur.state = 'err'; cur.pend = null; sync();
    const pl = $('.vw-pl', h); const ph = $('.vw-ph', pl); if (ph) ph.remove(); const old = $('.vw-err', pl); if (old) old.remove();
    const noApi = code === 'api';
    if (noApi) { const f = $('iframe', pl); if (f) f.remove(); }   // 재생기 script를 못 받았으면 영상 칸도 치움(까닭 글 뒤에서 소리만 나지 않게)
    const msg = noApi ? '재생기를 불러오지 못했어요. 인터넷을 확인해 주세요.' : (code === 101 || code === 150) ? '이 영상은 여기서 틀 수 없어요. 유튜브 밖 재생을 막아 둔 영상일 수 있어요.' : '이 영상을 틀 수 없어요. 지워졌거나 비공개일 수 있어요.';   // v4.10.2 까닭을 잘라 말하지 않음(101 · 150은 나이 제한 · 지역 제한 때도 옴)
    pl.appendChild(el(`<div class="vw-err" role="alert"><p>${msg}</p><div class="vw-errb">${noApi ? '<button type="button" class="ibtn" data-retry><span>다시 시도</span></button>' : ''}<button type="button" class="ibtn primary" data-yt>${ic('out')}<span>유튜브에서 열기</span></button></div></div>`));
  }
  const now = () => { try { return cur && cur.state === 'ok' && player && player.getCurrentTime ? Math.max(0, +player.getCurrentTime() || 0) : 0; } catch (e) { return 0; } };
  function seek(t) {
    t = Math.max(0, Math.floor(+t || 0)); if (!cur || cur.state === 'err') return;
    if (cur.state !== 'ok' || !player || !player.seekTo) { cur.pend = t; return; }   // 아직 준비 전 — 준비되면 그 장면으로
    try { player.seekTo(t, true); player.playVideo(); } catch (e) { /* 재생기 쪽 일 */ }
    const b = $('.vw-now b', h); if (b) b.textContent = VTime.fmt(t);
  }
  function tick() { if (tk) return; tk = setInterval(() => { if (!isOpen()) return; const b = $('.vw-now b', h), s = VTime.fmt(now()); if (b.textContent !== s) b.textContent = s; }, 500); }
  // ‘@ 지금 시각’은 영상이 준비된 동안만(불러오는 중 · 틀 수 없을 때는 쉼)
  function sync() { if (!h) return; const ok = !!(cur && cur.state === 'ok'), nb = $('.vw-now', h); nb.disabled = !ok; if (!ok) $('b', nb).textContent = '0:00'; $('.vw-tools small', h).textContent = ok ? '누르면 메모에 들어가요' : cur && cur.state === 'err' ? '영상을 틀 수 없어요' : '영상을 불러오는 중…'; }
  // 머리줄 ↗ — 보던 곳부터 유튜브 새 탭(창의 영상은 멈춤 — 소리가 겹치지 않게)
  function out() {
    const w = cur && itemOf(cur.id); if (!w) return; const t = Math.floor(now());
    try { if (cur.state === 'ok' && player && player.pauseVideo) player.pauseVideo(); } catch (e) { /* 재생기 쪽 일 */ }
    window.open(urlOf(w, t), '_blank', 'noopener');
  }

  /* ---------- 메모 ---------- */
  function save() {
    clearTimeout(st); st = 0; const w = cur && itemOf(cur.id); if (!w || !memo) return;
    const v = memo.textContent; if ((w.memo || '') === v) return;
    Store.write('items', cur.id, Object.assign({}, w, { memo: v }));
  }
  // ‘@ 지금 시각’ — 쓰는 중이면 커서 자리에, 아니면 맨 끝 새 줄에 @3:27 을 넣고 바로 이어 쓰게 둠
  function stamp() {
    if (!cur || cur.state !== 'ok' || !itemOf(cur.id)) return;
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

  return { ask, thumb, chip, open, close, render, setBig, can, isOpen, get big() { return isBig(); }, get id() { return cur ? cur.id : null; }, now };
})();
