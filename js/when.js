/* ============================================================
   when.js · v5.0 언제 볼지 · 상태
   (작가 12/12 12:29 v5 물음 답 — 1 ‘가. 특별한 영상이 아니면 날짜를 안 정할 것이니 없는 건 없다거나 언제 볼지 같은 설정 압박이 없게 ·
     안 정한 건 자연스러워 보여야 · 마우스를 올리면 언제 볼지가 뜨는 식’ · 2 ‘나. 다 봄 말고 정리 중(중요한 내용은 여러 번 봄) ·
     찾기에서 볼 것 · 보는 중 · 정리 중 · 다시 볼 것으로 분류(또는 캔버스에서 고른 상태 말고는 흐리게) · 볼 것은 표시 없게’)
   자료: 영상(판의 영상 위젯 · 타래의 영상 장)에만 when = 'YYYY-MM-DD'(볼 날 — 안 정하면 칸 없음) · st = 'ing' | 'sort' | 'again'(없으면 볼 것).
     새 칸만 더함(이사 없음 — 옛 판은 이 칸을 모른 채 그대로 둠). 복사 · 타래 복사 · 백업은 위젯 문서째라 함께 감.
   보이는 것:
     언제 볼지 = 아래 줄(채널 줄) 오른쪽 끝 — 오늘(남색 굵게) · 내일(남색) · 엿새 안은 요일 · 그 뒤는 ‘12/24 목’ · 지나면 ‘12/10 지남’(붉게).
       날짜를 안 정한 영상은 아무것도 안 보임 — 마우스를 위젯에 올린 동안만 흐린 ‘언제 볼지’(자리는 늘 잡아 둠 · 줄이 움찔하지 않게) → 누르면 작은 창
       (빠른 날 넷 · 달력 · 날짜 지우기). 바깥 · Esc · 굴리면 닫힘.
     상태 = 썸네일 왼쪽 위 알약(보는 중 남색 · 정리 중 초록 · 다시 볼 것 테라코타). 볼 것은 표시 없음 — 썸네일에 마우스를 올린 동안만 흐린 ‘상태’ → 누르면 고르기.
     우클릭 메뉴(판의 위젯 · 타래 장 ⋯) ‘언제 볼지…’ · ‘상태 ›’ — 마우스가 없는 폰 · 아이패드는 이 길로(길게 누르면 같은 메뉴). 보기 창 머리줄에도 상태 단추.
     전체 보기 카드 · 찾기 줄은 보기만(같은 알약 · 날짜). 찾기 창의 상태 칩 = 그 상태의 영상만(find.js).
   날이 바뀌면(1분마다 봄) 다시 그림 — ‘내일’이 ‘오늘’로, ‘오늘’이 ‘지남’으로.
   ============================================================ */
const When = (() => {
  const { esc } = U;
  const ST = {
    ing:   { n: '보는 중',    ic: 'play' },
    sort:  { n: '정리 중',    ic: 'edit' },
    again: { n: '다시 볼 것', ic: 'redo' },
  };
  const ORDER = ['ing', 'sort', 'again'];
  const isVid = w => !!w && (w.kind || 'video') === 'video' && !!w.vid;
  const stOf = w => (w && ST[w.st] ? w.st : '');
  const nameOf = st => (ST[st] ? ST[st].n : '볼 것');

  /* ---------- 날짜 ---------- */
  const pad = n => String(n).padStart(2, '0');
  const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = k => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(k || '')); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3]); return isNaN(d) || d.getMonth() !== +m[2] - 1 ? null : d; };
  const today = () => keyOf(new Date());
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const gap = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);   // b − a (날 수)
  const whenOf = w => (w && parse(w.when) ? w.when : '');
  // 보이는 글 — t = 칩 글자 · c = 모양(today · soon · late · '') · full = 덧말
  function label(k) {
    const d = parse(k); if (!d) return null;
    const t0 = parse(today()), n = gap(t0, d), yr = d.getFullYear() !== t0.getFullYear() && Math.abs(n) > 180 ? `${String(d.getFullYear()).slice(2)}년 ` : '';   // 해가 바뀌어도 반년 안이면 달/날만
    const md = `${yr}${d.getMonth() + 1}/${d.getDate()}`, wd = WD[d.getDay()];
    if (n === 0) return { t: '오늘', c: 'today', full: `오늘(${md} ${wd})` };
    if (n === 1) return { t: '내일', c: 'soon', full: `내일(${md} ${wd})` };
    if (n > 1 && n < 7) return { t: `${wd}요일`, c: '', full: `${md} ${wd}요일` };
    if (n < 0) return { t: `${md} 지남`, c: 'late', full: `${md} ${wd}요일 — 지났어요` };
    return { t: `${md} ${wd}`, c: '', full: `${md} ${wd}요일` };
  }
  let day = today();
  setInterval(() => { const k = today(); if (k !== day) { day = k; if (typeof scheduleRender === 'function') scheduleRender(); } }, 60000);   // 날이 바뀌면 다시 그림(그림 표시 sig에 day가 들어감)

  /* ---------- 그리기 ---------- */
  const cal = () => Icons.svg('calendar', 'ic');
  const stIc = st => Icons.ui(ST[st].ic, 'ic');
  // 아래 줄 오른쪽 끝 날짜 칩 — meta = .vb-meta · can = 누를 수 있음(판 · 타래 창) / 아니면 보기만(카드)
  function chip(meta, w, can = true, before = null) {
    if (!meta) return null;
    let b = meta.querySelector(':scope > .vb-when');
    const k = isVid(w) ? whenOf(w) : '', L = k ? label(k) : null;
    if ((!can && !L) || !isVid(w)) { if (b) b.remove(); return null; }
    if (!b) {
      b = document.createElement(can ? 'button' : 'span'); b.className = 'vb-when'; if (before && before.parentNode === meta) meta.insertBefore(b, before); else meta.appendChild(b);
      if (can) { b.type = 'button'; b._id = w.id;
        b.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); if (pk && pk.id === b._id && pk.anchor === b) { closePicker(); return; } openPicker(b._id, b); });
        b.addEventListener('pointerdown', ev => ev.stopPropagation());   // 판 · 타래 창의 누르기(고르기 · 끌기)와 섞이지 않게
        b.addEventListener('keydown', ev => ev.stopPropagation()); }
    }
    const cls = 'vb-when' + (L ? (L.c ? ' ' + L.c : '') : ' ghost') + (pk && pk.anchor === b ? ' on' : '');
    if (b.className !== cls) b.className = cls;
    const html = `${cal()}<span>${esc(L ? L.t : '언제 볼지')}</span>`;
    if (b._h !== html) { b.innerHTML = html; b._h = html; }
    const tt = L ? `언제 볼지 — ${L.full}${can ? ' · 누르면 바꾸기' : ''}` : '언제 볼지 — 누르면 날짜 고르기';
    if (b.title !== tt) { b.title = tt; if (can) b.setAttribute('aria-label', tt); }
    return b;
  }
  // 썸네일 왼쪽 위 상태 알약 — th = .vb-th(판 · 타래 그림 칸 · 카드) · can = 누를 수 있음 / 아니면 보기만(볼 것이면 아무것도)
  function badge(th, w, can = true) {
    if (!th) return null;
    let b = th.querySelector(':scope > .vb-st');
    const st = isVid(w) ? stOf(w) : '';
    if ((!can && !st) || !isVid(w)) { if (b) b.remove(); return null; }
    if (!b) {
      b = document.createElement('span'); b.className = 'vb-st'; th.appendChild(b);
      if (can) { b.setAttribute('role', 'button'); b.tabIndex = 0; b._id = w.id;
        const go = ev => { ev.preventDefault(); ev.stopPropagation(); const r = b.getBoundingClientRect(); stMenu(b._id, r.left, r.bottom + 4); };
        b.addEventListener('click', go);
        b.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') go(ev); else ev.stopPropagation(); });
        b.addEventListener('pointerdown', ev => ev.stopPropagation());
        b.addEventListener('dragstart', ev => ev.preventDefault()); }
    }
    const cls = 'vb-st ' + (st ? 'st-' + st : 'ghost');
    if (b.className !== cls) b.className = cls;
    const html = st ? `${stIc(st)}<span>${ST[st].n}</span>` : '<i></i><span>상태</span>';
    if (b._h !== html) { b.innerHTML = html; b._h = html; }
    const tt = st ? `상태 — ${ST[st].n}${can ? ' · 누르면 바꾸기' : ''}` : '상태 — 누르면 고르기(보는 중 · 정리 중 · 다시 볼 것)';
    if (b.title !== tt) { b.title = tt; if (can) b.setAttribute('aria-label', tt); }
    return b;
  }
  const dot = st => `<i class="vb-sdot ${st && ST[st] ? 'st-' + st : 'st-none'}" aria-hidden="true"></i>`;   // <i> — 메뉴 줄의 첫 <span>(이름)을 가리지 않게
  // 찾기 줄 · 레이어 같은 작은 줄에 붙이는 글(보기만) — { st: 알약 html, when: 날짜 글 }
  function tags(w) {
    if (!isVid(w)) return { st: '', when: '' };
    const st = stOf(w), k = whenOf(w), L = k ? label(k) : null;
    return { st: st ? `<em class="vb-fx st-${st}">${ST[st].n}</em>` : '', when: L ? L.t : '', late: !!L && L.c === 'late' };
  }

  /* ---------- 바꾸기(되돌리기 한 번 · 알림 없이 — 바뀐 것이 그 자리에서 보임) ---------- */
  function setWhen(id, k) {
    const w = S.items[id]; if (!isVid(w)) return false;
    k = parse(k) ? k : ''; if (k === whenOf(w)) return false;
    const nw = Object.assign({}, w); if (k) nw.when = k; else delete nw.when;
    tx(k ? `언제 볼지 — ${label(k).full}` : '언제 볼지 지움', put => put('items', id, nw), { quiet: true });
    return true;
  }
  function setSt(id, st) {
    const w = S.items[id]; if (!isVid(w)) return false;
    st = ST[st] ? st : ''; if (st === stOf(w)) return false;
    const nw = Object.assign({}, w); if (st) nw.st = st; else delete nw.st;
    tx(`상태 — ${nameOf(st)}`, put => put('items', id, nw), { quiet: true });
    return true;
  }

  /* ---------- 상태 고르기(작가 U.menu) ---------- */
  const stItems = cur => [...ORDER.map(k => ({ id: 'st:' + k, label: ST[k].n, ihtml: dot(k), hint: cur === k ? '지금' : '' })), 'sep', { id: 'st:', label: '볼 것 — 표시 없음', ihtml: dot(''), dim: !!cur, hint: cur ? '' : '지금' }];
  async function stMenu(id, x, y) {
    const w = S.items[id]; if (!isVid(w)) return;
    const r = await U.menu([{ header: '상태' }, ...stItems(stOf(w))], x, y);
    if (typeof r === 'string' && r.startsWith('st:')) setSt(id, r.slice(3));
  }
  // 우클릭 메뉴 줄(판의 영상 위젯 · 타래의 영상 장) — ‘언제 볼지…’ · ‘상태 ›’(옆 메뉴)
  function menuItems(w) {
    if (!isVid(w)) return [];
    const k = whenOf(w), L = k ? label(k) : null, st = stOf(w);
    return [{ id: 'when', label: '언제 볼지…', ihtml: cal(), hint: L ? L.t : '' }, { id: 'stmenu', label: '상태', ihtml: dot(st), hint: nameOf(st), kids: stItems(st) }];
  }
  // 메뉴가 돌려준 것 — 이 모듈 것이면 하고 true
  function onMenu(id, r, x, y) {
    if (r === 'when') { const a = anchorOf(id); openPicker(id, a, a ? null : { x, y }); return true; }
    if (typeof r === 'string' && r.startsWith('st:')) { setSt(id, r.slice(3)); return true; }
    return false;
  }
  // 그 영상의 날짜 칩(판 위젯 · 열린 타래 창의 장 · v6.0.2 타임라인 카드) — 보이는 것이 있으면 거기에 작은 창을 붙임(없으면 누른 자리)
  function anchorOf(id) {
    const q = CSS.escape(id);
    for (const b of document.querySelectorAll(`.trl-pg[data-pg="${q}"] .vb-when, #st-inner .wbw[data-wb="${q}"] .vb-when, .vb-tl .vb-card[data-card="${q}"] .vb-when`)) { const r = b.getBoundingClientRect(); if (r.width && r.height && r.bottom > 0 && r.top < innerHeight) return b; }   // 타임라인을 연 동안 판은 숨어 있음(크기 0) — 보이는 것만
    return null;
  }

  /* ---------- 언제 볼지 작은 창 ---------- */
  let pk = null;   // { el, id, y, m, anchor, pt, off }
  function quick() {
    const t = parse(today()), dw = t.getDay(), wk = dw === 6 || dw === 0;
    return [
      { n: '오늘', d: t },
      { n: '내일', d: addDays(t, 1) },
      { n: '다음 주', d: addDays(t, ((8 - dw) % 7) || 7) },   // 다음 월요일
      { n: wk ? '다음 주말' : '이번 주말', d: addDays(t, wk ? (dw === 6 ? 7 : 6) : 6 - dw) },   // 토요일
    ];
  }
  function draw() {
    if (!pk) return; if (!pk.alive()) { closePicker(); return; }
    const sel = pk.get(), tk = today(), first = new Date(pk.y, pk.m, 1), start = addDays(first, -first.getDay());
    const q = quick().map(o => { const k = keyOf(o.d); return `<button type="button" class="q${k === sel ? ' s' : ''}" data-d="${k}"><b>${o.n}</b><small>${o.d.getMonth() + 1}/${o.d.getDate()} ${WD[o.d.getDay()]}</small></button>`; }).join('');
    let g = WD.map((d, i) => `<span class="wd${i === 0 ? ' sun' : ''}">${d}</span>`).join('');
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i), k = keyOf(d); if (i >= 35 && d.getMonth() !== pk.m) break;   // 다섯 줄로 끝나는 달은 여섯째 줄 없음
      const c = [d.getMonth() !== pk.m ? 'o' : '', k < tk ? 'p' : '', k === tk ? 't' : '', k === sel ? 's' : ''].filter(Boolean).join(' ');
      g += `<button type="button" class="d${c ? ' ' + c : ''}" data-d="${k}" aria-label="${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일${k === tk ? ' — 오늘' : ''}${k === sel ? ' — 고른 날' : ''}">${d.getDate()}</button>`;
    }
    pk.el.innerHTML = `<div class="vb-whq">${q}</div><div class="vb-whm"><button type="button" data-nav="-1" aria-label="앞 달">${Icons.ui('left', 'ic')}</button><b>${pk.y}년 ${pk.m + 1}월</b><button type="button" data-nav="1" aria-label="다음 달">${Icons.ui('right', 'ic')}</button></div><div class="vb-whg">${g}</div><div class="vb-whf"><button type="button" data-clear${sel ? '' : ' disabled'}>${esc(pk.clear || '날짜 지우기')}</button><span class="vb-whk">Esc 닫기</span></div>`;
  }
  function place() {
    if (!pk) return; const el = pk.el, a = pk.anchor && pk.anchor.isConnected ? pk.anchor.getBoundingClientRect() : null;
    const W = el.offsetWidth, H = el.offsetHeight, vw = innerWidth, vh = innerHeight;
    let x = a ? a.right - W + 4 : (pk.pt ? pk.pt.x : (vw - W) / 2), y = a ? a.bottom + 6 : (pk.pt ? pk.pt.y : (vh - H) / 2);
    if (y + H > vh - 8) y = a ? a.top - 6 - H : vh - 8 - H;
    el.style.left = Math.round(Math.max(8, Math.min(vw - 8 - W, x))) + 'px'; el.style.top = Math.round(Math.max(8, y)) + 'px';
  }
  function openPicker(id, anchor, pt) {
    const w = S.items[id]; if (!isVid(w)) { closePicker(); return; }
    open({ id, label: `언제 볼지 — ${w.title || '영상'}`, anchor, pt, alive: () => isVid(S.items[id]), get: () => whenOf(S.items[id]), set: k => setWhen(id, k) });
  }
  // v8.4 같은 작은 창을 다른 날짜 고르기에도(퀘스트 기한 — quest.js) — o { value, anchor, pt, label, clear(지우기 단추 글), onPick(k | '') }
  function pickDate(o = {}) {
    let v = parse(o.value) ? o.value : '';
    open({ label: o.label || '날짜', anchor: o.anchor, pt: o.pt, clear: o.clear, z: o.z, alive: () => true, get: () => v, set: k => { v = k; if (o.onPick) o.onPick(k); } });
  }
  function open(o) {
    closePicker();
    const d0 = parse(o.get()) || new Date();
    const el = document.createElement('div'); el.className = 'vb-whp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', o.label || '날짜');
    if (o.z) el.style.zIndex = o.z;
    document.body.appendChild(el);
    pk = { el, id: o.id || null, y: d0.getFullYear(), m: d0.getMonth(), anchor: o.anchor || null, pt: o.pt || null, off: null, alive: o.alive, get: o.get, set: o.set, clear: o.clear };
    const anchor = pk.anchor;
    if (anchor) anchor.classList.add('on');
    draw(); place();
    el.addEventListener('pointerdown', ev => ev.stopPropagation());
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b || b.disabled || !pk) return; ev.stopPropagation();
      if (b.dataset.nav) { pk.m += +b.dataset.nav; if (pk.m < 0) { pk.m = 11; pk.y--; } else if (pk.m > 11) { pk.m = 0; pk.y++; } draw(); place(); return; }
      if (b.hasAttribute('data-clear')) { const set = pk.set; closePicker(); set(''); return; }
      if (b.dataset.d) { const set = pk.set, d = b.dataset.d; closePicker(); set(d); }
    });
    const onDown = ev => { if (!pk || pk.el.contains(ev.target) || (pk.anchor && pk.anchor.contains(ev.target))) return; closePicker(); };
    const onKey = ev => { if (ev.key === 'Escape' && pk) { ev.preventDefault(); ev.stopPropagation(); const a = pk.anchor; closePicker(); if (a && a.isConnected && a.focus) a.focus({ preventScroll: true }); } };
    const onScroll = ev => { if (pk && !pk.el.contains(ev.target)) closePicker(); };
    document.addEventListener('pointerdown', onDown, true); document.addEventListener('keydown', onKey, true);
    window.addEventListener('scroll', onScroll, true); window.addEventListener('resize', closePicker);
    pk.off = () => { document.removeEventListener('pointerdown', onDown, true); document.removeEventListener('keydown', onKey, true); window.removeEventListener('scroll', onScroll, true); window.removeEventListener('resize', closePicker); };
    const f = el.querySelector('.q.s, .d.s, .d.t'); if (f && matchMedia('(hover: hover) and (pointer: fine)').matches) f.focus({ preventScroll: true });
  }
  function closePicker() {
    if (!pk) return; const p = pk; pk = null;
    if (p.off) p.off(); p.el.remove();
    if (p.anchor) p.anchor.classList.remove('on');
  }

  /* ---------- 보기 창 머리줄 상태 단추(watch.js build · paint) ---------- */
  function watchBtn(h) {
    if (!h || h.querySelector('.vw-st')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'wbl-b vw-st';
    b.addEventListener('pointerdown', ev => ev.stopPropagation());   // 머리줄 끌기와 섞이지 않게
    b.addEventListener('click', ev => { ev.stopPropagation(); const id = typeof Watch !== 'undefined' ? Watch.id : null; if (!id) return; const r = b.getBoundingClientRect(); stMenu(id, Math.max(8, r.right - 200), r.bottom + 4); });
    const big = h.querySelector('[data-big]'); if (big) big.before(b); else h.querySelector('.wbl-h').appendChild(b);
  }
  function paintWatch(h, w) {
    const b = h && h.querySelector('.vw-st'); if (!b) return;
    const st = isVid(w) ? stOf(w) : ''; b.hidden = !isVid(w);
    const cls = 'wbl-b vw-st' + (st ? ' st-' + st : '');
    if (b.className !== cls) b.className = cls;
    const html = st ? `${stIc(st)}<span>${ST[st].n}</span>` : '<i></i><span>상태</span>';
    if (b._h !== html) { b.innerHTML = html; b._h = html; }
    const tt = st ? `상태 — ${ST[st].n} · 누르면 바꾸기` : '상태 — 누르면 고르기(보는 중 · 정리 중 · 다시 볼 것)';
    if (b.title !== tt) { b.title = tt; b.setAttribute('aria-label', tt); }
  }

  return { ST, ORDER, isVid, stOf, nameOf, whenOf, label, today, keyOf, parse, chip, badge, dot, tags, setWhen, setSt, stMenu, menuItems, onMenu, openPicker, pickDate, closePicker, watchBtn, paintWatch,
    get day() { return day; }, get open() { return pk ? pk.id : null }, quick };
})();
