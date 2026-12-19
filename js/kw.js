/* ============================================================
   kw.js · 키워드 보관함(v8.3 — 작가 12/18 01:11 ‘키워드 보관함 같은 것도 예쁘게(우리 사이트와 결이 같으면서도, 너무 심하게 심플하면 안 됨) ·
           키워드 배열은 자유배열 / 고정배열(1열 / 2, 3열 등) 특색 있게 · 이것도 페이지 기능 · 글 쓸 때 무드보드처럼 분위기를 잡거나,
           써야 할 것들 써 놓고 참고하며 적을 생각’)
     위젯 { kind: 'kw', zone, x, y, w, h, z, hidden, name, pin?(작품 내내 — side.js), pages: [{ id, name, lay, tags: [...] }] }
       lay = 'free' 자유(종이 꼬리표를 판 아무 데나 — 살짝 기울고 실이 달림) · '1' 1열(꼬리표 + 메모 + 씀 네모 — 써야 할 것 목록) · '2' · '3'(가지런한 칸)
       꼬리표 { id, t(키워드), n(메모 — 말풍선), c(색 — CK), s(크기 1 · 2 · 3), d(씀 — 원고에 쓴 것 · 빨간 도장), x(자유 — 판 너비의 몇 분의), y(자유 — 위에서 px), z(자유 — 위로 올린 차례) }
     손길: 누르기 = 고르기 · 두 번 = 고치기(키워드 · 메모 · 색 · 크기 — 미리 보기) · 마우스를 올리면 ✓(씀) · 우클릭(손가락은 길게) = 메뉴 ·
       끌기 = 자유는 아무 데나(8px 격자에 붙음 · 점 격자가 진해짐), 고정은 차례(파란 줄 = 놓일 자리) · 고른 채 Delete = 지우기 ·
       아래 칸에 쓰고 Enter(쉼표 · 줄바꿈마다 하나) · 판을 고른 채 Ctrl+V = 쉼표 · 줄마다 꼬리표 · 같은 키워드는 하나만.
   ============================================================ */
Icons.UI.tag = '<path d="M9.3 5.6h9.2a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2H9.3L3.8 12z"/><circle cx="8.9" cy="12" r="1.35"/>';
const Kw = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const short = (s, n = 18) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const CK = { ivory: { n: '상아', bg: '#F4EDE0', fg: '#5B4A31' }, rose: { n: '장미', bg: '#F5D9DF', fg: '#8A2F47' }, apricot: { n: '살구', bg: '#F7DCC9', fg: '#8A4823' }, lemon: { n: '레몬', bg: '#F3EBC0', fg: '#6B5813' }, sage: { n: '쑥', bg: '#DDE8D3', fg: '#3A5A2D' }, sky: { n: '하늘', bg: '#D9E6F3', fg: '#2A4B70' }, lilac: { n: '라벤더', bg: '#E5DEF2', fg: '#4E3E7B' }, ink: { n: '먹', bg: '#2E2A27', fg: '#F4EEE5' } };
  const CKK = Object.keys(CK), CYC = ['rose', 'apricot', 'lemon', 'sage', 'sky', 'lilac', 'ivory'];
  const SN = { 1: '작게', 2: '보통', 3: '크게' };
  const LAYS = ['free', '1', '2', '3'], LN = { free: '자유 배열', 1: '1열', 2: '2열', 3: '3열' }, LS = { free: '자유', 1: '1열', 2: '2열', 3: '3열' };
  const LT = { free: '끌어서 아무 데나 — 분위기 판', 1: '메모 · 씀 표시 — 써야 할 것 목록', 2: '가지런히 두 칸 — 끌어서 차례', 3: '가지런히 세 칸 — 끌어서 차례' };
  const sv = d => `<svg viewBox="0 0 16 16" aria-hidden="true">${d}</svg>`;
  const LIC = {
    free: sv('<rect x="1.6" y="2.6" width="6.4" height="3.6" rx="1" transform="rotate(-9 4.8 4.4)"/><rect x="8.4" y="5.4" width="6" height="3.6" rx="1" transform="rotate(7 11.4 7.2)"/><rect x="2.8" y="10.2" width="6.6" height="3.6" rx="1" transform="rotate(4 6.1 12)"/>'),
    1: sv('<rect x="1.8" y="2.4" width="12.4" height="3" rx="1"/><rect x="1.8" y="6.5" width="12.4" height="3" rx="1"/><rect x="1.8" y="10.6" width="12.4" height="3" rx="1"/>'),
    2: sv('<rect x="1.8" y="2.4" width="5.6" height="3" rx="1"/><rect x="8.6" y="2.4" width="5.6" height="3" rx="1"/><rect x="1.8" y="6.5" width="5.6" height="3" rx="1"/><rect x="8.6" y="6.5" width="5.6" height="3" rx="1"/><rect x="1.8" y="10.6" width="5.6" height="3" rx="1"/>'),
    3: sv('<rect x="1.4" y="2.4" width="3.7" height="3" rx="1"/><rect x="6.15" y="2.4" width="3.7" height="3" rx="1"/><rect x="10.9" y="2.4" width="3.7" height="3" rx="1"/><rect x="1.4" y="6.5" width="3.7" height="3" rx="1"/><rect x="6.15" y="6.5" width="3.7" height="3" rx="1"/><rect x="10.9" y="6.5" width="3.7" height="3" rx="1"/><rect x="1.4" y="10.6" width="3.7" height="3" rx="1"/>')
  };
  const TIDY = sv('<path d="M2 4h5M2 8h8M2 12h6"/><path d="M11.5 10.5l1.6 1.6 2.4-3"/>');
  const CKSVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.7 8.5l2.8 2.8 5.8-6.4"/></svg>';
  const isKw = w => !!w && w.kind === 'kw' && !w.trashed;
  // v8.4 모양(위젯마다 — 작가 12/18 ‘디자인을 현재의 스타일 그대로 두고, 우리 사이트에 어울리는 심플한 스타일 하나 더 추가해서 둘 중 선택’):
  //   'paper' 종이 꼬리표(처음 · v8.3 그대로 — 구멍 · 실 · 기울기 · 빨간 도장) · 'plain' 심플(작가 앱 칩 결 — 둥근 알약 · 가는 테 · 종이 바탕에 옅은 색 + 색 점 · 씀 = 초록 ✓ + 줄)
  const LOOKS = { paper: '종이 꼬리표', plain: '심플' };
  const lookOf = w => (w && w.look === 'plain' ? 'plain' : 'paper');
  const blankPage = () => ({ id: 'p1', name: '', lay: 'free', tags: [] });
  const pagesOf = w => (w && Array.isArray(w.pages) && w.pages.length ? w.pages : [blankPage()]);
  const pageOf = (w, pid) => { const ps = pagesOf(w), id = pid || Side.pidOf(w); return ps.find(p => p.id === id) || ps[0]; };
  const layOf = (w, pid) => { const l = String(pageOf(w, pid).lay || 'free'); return LAYS.includes(l) ? l : 'free'; };
  const tagsOf = (w, pid) => (pageOf(w, pid).tags || []).filter(t => t && t.id && t.t != null);
  const tagOf = (wid, tid) => { const w = S.items[wid]; return isKw(w) ? tagsOf(w).find(t => t.id === tid) || null : null; };
  const count = w => (isKw(w) ? tagsOf(w).length : 0);
  const countText = w => { if (!isKw(w)) return ''; const ts = tagsOf(w), d = ts.filter(t => t.d).length; return `${ts.length}개${d ? ` · 씀 ${d}` : ''}`; };
  const cOf = t => (CK[t && t.c] ? t.c : 'ivory'), sOf = t => ([1, 2, 3].includes(+(t && t.s)) ? +t.s : 2);
  const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); };
  const rot = id => ((hash(id) % 9) - 4) * 0.8;   // -3.2° ~ 3.2° — 종이 꼬리표처럼
  let nextC = null;   // ‘다음 꼬리표 색’(아래 칸 왼쪽 점) — 안 고르면 돌아가며
  const nextColor = ts => nextC || CYC[ts.length % CYC.length];
  function change(wid, label, fn, o = {}) {
    const w = S.items[wid]; if (!isKw(w)) return null;
    const nw = jcopy(w); nw.pages = jcopy(pagesOf(w));
    const pg = nw.pages.find(p => p.id === (o.pid || Side.pidOf(w))) || nw.pages[0]; pg.tags = (pg.tags || []).filter(t => t && t.id);
    if (fn(nw, pg) === false) return null;
    tx(label, put => put('items', wid, nw), { quiet: !o.loud });
    return nw;
  }

  /* ---------- 그리기 ---------- */
  function fill(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return;
    b.classList.add('kv-b'); b._sig = '';
    b.innerHTML = `<div class="kv-bar sd-keep"><div class="kv-seg" role="radiogroup" aria-label="배열">${LAYS.map(l => `<button type="button" role="radio" data-lay="${l}" data-tip="${LN[l]}" data-tip2="${LT[l]}" aria-label="${LN[l]}">${LIC[l]}<span>${LS[l]}</span></button>`).join('')}</div><span class="kv-n"></span><button type="button" class="kv-tidy" data-tip="가지런히" data-tip2="옮겨 둔 꼬리표를 빈 자리에 다시" aria-label="가지런히 놓기">${TIDY}</button></div>`
      + `<div class="kv-sc"><div class="kv-board sd-keep" role="list" aria-label="키워드"></div><p class="kv-empty"></p></div>`
      + `<div class="kv-add sd-keep"><button type="button" class="kv-dot" data-tip="다음 꼬리표 색" data-tip2="누르면 고르기 — 안 고르면 돌아가며" aria-label="다음 꼬리표 색"></button><input class="kv-inp" type="text" maxlength="300" placeholder="키워드 쓰고 Enter — 쉼표로 여러 개" enterkeyhint="done" autocomplete="off"></div><div class="mb-pgs" role="tablist" aria-label="페이지"></div>`;
    wire(e, b);
    if (e.dataset) e.dataset.sig = '';
  }
  function tagHtml(t, lay) {
    const c = cOf(t), s = sOf(t), one = lay === '1', free = lay === 'free';
    const tip = ` data-tip="${esc(t.t)}"${t.n ? ` data-tip2="${esc(t.n)}"` : ''}${!t.n || one ? ' data-tipif=".kv-x"' : ''}`;
    const pos = free && t.x != null ? ` data-x="${+t.x}" data-y="${+t.y || 0}"` : '';
    return `<div class="kv-t c-${c} s${s}${t.d ? ' done' : ''}${t.n ? ' has-n' : ''}" role="listitem" data-k="${esc(t.id)}"${pos}${tip} style="--r:${free ? rot(t.id) : 0}deg${free && t.z ? `;z-index:${Math.min(900, +t.z || 0)}` : ''}"><span class="kv-in"><span class="kv-x">${esc(t.t)}</span>${t.n && !one ? '<i class="kv-nd" aria-hidden="true"></i>' : ''}</span>${one ? `<span class="kv-note">${esc(t.n || '')}</span>` : ''}${lay === 'pv' ? '' : `<button type="button" class="kv-ck" aria-pressed="${t.d ? 'true' : 'false'}" aria-label="${t.d ? '씀 표시 지우기' : `씀 — ${M.ms()}에 썼어요`}" data-tip="${t.d ? '씀 표시 지우기' : `씀 — ${M.ms()}에 썼어요`}">${CKSVG}</button>`}${t.d ? '<i class="kv-st" aria-hidden="true">씀</i>' : ''}</div>`;
  }
  function paint(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return; if (!b.classList.contains('kv-b')) fill(e, w);
    const pid = Side.pidOf(w), ts = tagsOf(w, pid), lay = layOf(w, pid), ps = pagesOf(w), look = lookOf(w);
    b.classList.toggle('kv-plain', look === 'plain');
    const sig = JSON.stringify([pid, lay, ts, ps.map(p => [p.id, p.name || '']), look]);
    if (b._sig !== sig) { b._sig = sig; draw(b, w, ts, lay); }
    paintSel(b);
  }
  function draw(b, w, ts, lay) {
    const bd = $('.kv-board', b);
    bd.className = `kv-board sd-keep ${lay === 'free' ? 'kv-free' : 'kv-c' + lay}`;
    bd.innerHTML = ts.map(t => tagHtml(t, lay)).join('');
    $$('.kv-seg button', b).forEach(x => { const on = x.dataset.lay === lay; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); });
    const d = ts.filter(t => t.d).length;
    $('.kv-n', b).textContent = ts.length ? `${ts.length}개${d ? ` · 씀 ${d}` : ''}` : '';
    $('.kv-tidy', b).hidden = lay !== 'free' || !ts.some(t => t.x != null);
    const em = $('.kv-empty', b); em.hidden = ts.length > 0; em.textContent = '비어 있어요 — 아래 칸에 키워드를 쓰고 Enter(쉼표로 여러 개). 분위기 낱말도, 써야 할 것도 좋아요';
    $('.kv-dot', b).className = `kv-dot c-${nextColor(ts)}`;
    $('.mb-pgs', b).innerHTML = Side.pagesHtml(w);
    b.classList.toggle('kv-none', !ts.length);
    if (lay === 'free') layout(b); else bd.style.height = '';
  }
  // 자유 배열 — 옮겨 둔 것은 그 자리(판 너비에 맞춰) · 안 옮긴 것은 빈 자리에 차례로(살짝 들쭉날쭉)
  const PAD = 12, GX = 10, GY = 12, SNAP = 8;
  function layout(b) {
    const bd = $('.kv-board', b); if (!bd || !bd.classList.contains('kv-free')) return;
    const W = bd.clientWidth; if (!W) return;
    const sz = $$('.kv-t', bd).map(t => ({ t, w: t.offsetWidth, h: t.offsetHeight })), rs = [];
    sz.forEach(o => { if (o.t.dataset.x == null) return; o.x = Math.max(0, Math.min(W - o.w - 2, Math.round(+o.t.dataset.x * W))); o.y = Math.max(0, Math.round(+o.t.dataset.y || 0)); rs.push(o); });
    const hit = (x, y, w, h) => rs.some(r => x < r.x + r.w + 6 && x + w + 6 > r.x && y < r.y + r.h + 6 && y + h + 6 > r.y);
    let cx = PAD, cy = PAD, rowH = 0;
    sz.forEach(o => {
      if (o.x != null) return;
      for (let g = 0; g < 600; g++) {
        if (cx + o.w > W - PAD && cx > PAD) { cx = PAD; cy += (rowH || o.h) + GY; rowH = 0; }
        if (!hit(cx, cy, o.w, o.h)) break;
        cx += SNAP;
      }
      const j = hash(o.t.dataset.k);
      o.x = cx; o.y = cy + (j % 3) * 2; rs.push(o);
      cx += o.w + GX + (j % 4) * 2; rowH = Math.max(rowH, o.h + (j % 3) * 2);
    });
    let bottom = 0; sz.forEach(o => { o.t.style.left = o.x + 'px'; o.t.style.top = o.y + 'px'; bottom = Math.max(bottom, o.y + o.h); });
    bd.style.height = Math.max(Math.round(W * 0.5), bottom + 20) + 'px';
  }
  let sel = null;   // 고른 꼬리표 { wid, tid }
  function paintSel(b) { const id = ((b.closest('[data-wb]') || {}).dataset || {}).wb; $$('.kv-t', b).forEach(t => t.classList.toggle('sel', !!sel && sel.wid === id && sel.tid === t.dataset.k)); }
  function pick(wid, tid) { sel = wid && tid ? { wid, tid } : null; $$('.kv-b').forEach(paintSel); }
  // 화 보드 카드 — 작은 꼬리표들
  function mini(w, n = 10) {
    const ts = tagsOf(w); if (!ts.length) return '<p class="mb-mini0">빈 보관함</p>';
    return `<div class="kv-mini${lookOf(w) === 'plain' ? ' plain' : ''}">${ts.slice(0, n).map(t => `<i class="c-${cOf(t)}${t.d ? ' done' : ''}">${esc(short(t.t, 9))}</i>`).join('')}${ts.length > n ? `<em>+${ts.length - n}</em>` : ''}</div>`;
  }

  /* ---------- 손길 ---------- */
  function wire(e, b) {
    if (b._kw) return; b._kw = 1;
    const wid = () => e.dataset.wb, bd = $('.kv-board', b), inp = $('.kv-inp', b);
    let down = null;
    bd.addEventListener('pointerdown', ev => { const ae = document.activeElement; if (ae && ae.classList && ae.classList.contains('kv-inp')) ae.blur();   // 꼬리표를 누르면 아래 칸에서 나옴(Delete · Enter가 꼬리표로)
      const t = ev.target.closest('.kv-t'); down = { x: ev.clientX, y: ev.clientY, tid: t ? t.dataset.k : null }; if (t && !ev.target.closest('.kv-ck')) pick(wid(), t.dataset.k); else if (!t) pick(null); });
    bd.addEventListener('click', ev => { const ck = ev.target.closest('.kv-ck'); if (!ck) return; ev.stopPropagation(); const t = ck.closest('.kv-t'); toggleDone(wid(), t.dataset.k); });
    bd.addEventListener('dblclick', ev => { const t = ev.target.closest('.kv-t'); if (!t || ev.target.closest('.kv-ck')) return; ev.stopPropagation(); editTag(wid(), t.dataset.k); });
    bd.addEventListener('contextmenu', ev => { const t = ev.target.closest('.kv-t'); if (!t) return; ev.preventDefault(); ev.stopPropagation(); pick(wid(), t.dataset.k); tagMenu(wid(), t.dataset.k, ev.clientX, ev.clientY); });
    U.longPress(bd, ev => { const t = ev.target.closest && ev.target.closest('.kv-t'); if (t) { pick(wid(), t.dataset.k); tagMenu(wid(), t.dataset.k, ev.clientX, ev.clientY); } });
    b.addEventListener('click', ev => {
      const sb = ev.target.closest('.kv-seg button'); if (sb) { ev.stopPropagation(); setLay(wid(), sb.dataset.lay); return; }
      if (ev.target.closest('.kv-tidy')) { ev.stopPropagation(); tidy(wid()); return; }
      const dt = ev.target.closest('.kv-dot'); if (dt) { ev.stopPropagation(); const r = dt.getBoundingClientRect(); dotMenu(wid(), r.left, r.top - 8); }
    });
    inp.addEventListener('keydown', ev => {
      ev.stopPropagation(); if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Enter') { ev.preventDefault(); if (inp.value.trim()) { addTags(wid(), inp.value); inp.value = ''; } }
      else if (ev.key === 'Escape') { ev.preventDefault(); inp.value = ''; inp.blur(); }
    });
    inp.addEventListener('paste', ev => { ev.stopPropagation(); const t = ev.clipboardData ? ev.clipboardData.getData('text/plain') : ''; if (t && /[\n,，、;]/.test(t.trim())) { ev.preventDefault(); addTags(wid(), inp.value + t); inp.value = ''; } });
    inp.addEventListener('pointerdown', ev => ev.stopPropagation());
    Side.wirePages($('.mb-pgs', b), wid);
    let mv = null;
    U.drag(bd, {
      skip: ev => ev.pointerType === 'touch' || !ev.target.closest('.kv-t') || !!ev.target.closest('.kv-ck'),
      onStart: () => { mv = dragStart(e, bd, down); },
      onMove: m => { if (mv) dragMove(mv, m); },
      onEnd: () => { const s = mv; mv = null; if (s) dragEnd(s); }
    });
    if (typeof ResizeObserver !== 'undefined') { let lw = 0; new ResizeObserver(() => { const W = bd.clientWidth; if (W && W !== lw) { lw = W; layout(b); } }).observe(bd); }
  }
  function dragStart(e, bd, down) {
    const w = S.items[e.dataset.wb]; if (!w || !down || !down.tid) return null;
    const te = $(`.kv-t[data-k="${CSS.escape(down.tid)}"]`, bd); if (!te) return null;
    document.body.classList.add('vb-dragging');
    if (layOf(w) === 'free') { te.classList.add('kv-drag'); bd.classList.add('kv-snapon'); return { free: true, bd, te, wid: w.id, tid: down.tid, L: te.offsetLeft, T: te.offsetTop, x0: down.x, y0: down.y, nx: te.offsetLeft, ny: te.offsetTop }; }
    const r = te.getBoundingClientRect(), g = te.cloneNode(true); g.classList.add('kv-ghost'); g.classList.remove('sel');
    g.style.cssText += `;width:${r.width}px;height:${r.height}px;left:${r.left}px;top:${r.top}px`; document.body.appendChild(g); te.classList.add('kv-src');
    const mark = el('<i class="kv-mark" aria-hidden="true"></i>'); bd.appendChild(mark);
    return { free: false, one: layOf(w) === '1', bd, te, g, mark, wid: w.id, tid: down.tid, gx: down.x - r.left, gy: down.y - r.top, at: -1 };
  }
  function dragMove(s, m) {
    if (s.free) {
      const W = s.bd.clientWidth, tw = s.te.offsetWidth, th = s.te.offsetHeight;
      let x = Math.round((s.L + m.clientX - s.x0) / SNAP) * SNAP, y = Math.round((s.T + m.clientY - s.y0) / SNAP) * SNAP;
      x = Math.max(0, Math.min(W - tw, x)); y = Math.max(0, y); s.nx = x; s.ny = y;
      s.te.style.left = x + 'px'; s.te.style.top = y + 'px';
      if (y + th + 20 > s.bd.offsetHeight) s.bd.style.height = (y + th + 20) + 'px';
      return;
    }
    s.g.style.left = (m.clientX - s.gx) + 'px'; s.g.style.top = (m.clientY - s.gy) + 'px';
    const others = $$('.kv-t', s.bd).filter(t => t !== s.te); if (!others.length) return;
    let best = null, bd2 = Infinity;
    others.forEach((t, i) => { const r = t.getBoundingClientRect(), d = Math.hypot(m.clientX - (r.left + r.width / 2), (m.clientY - (r.top + r.height / 2)) * 1.6); if (d < bd2) { bd2 = d; best = { i, r }; } });
    const r = best.r, after = s.one ? m.clientY > r.top + r.height / 2 : m.clientX > r.left + r.width / 2, br = s.bd.getBoundingClientRect();
    s.at = best.i + (after ? 1 : 0);
    if (s.one) { s.mark.className = 'kv-mark h'; s.mark.style.cssText = `left:${r.left - br.left}px;width:${r.width}px;top:${(after ? r.bottom + 2 : r.top - 2) - br.top - 1.5}px`; }
    else { s.mark.className = 'kv-mark v'; s.mark.style.cssText = `top:${r.top - br.top}px;height:${r.height}px;left:${(after ? r.right + 3 : r.left - 4) - br.left - 1.5}px`; }
  }
  function dragEnd(s) {
    document.body.classList.remove('vb-dragging');
    if (s.free) {
      s.te.classList.remove('kv-drag'); s.bd.classList.remove('kv-snapon');
      const W = s.bd.clientWidth || 1, x = +(s.nx / W).toFixed(4), y = Math.round(s.ny), w = S.items[s.wid], zt = w ? tagsOf(w).reduce((m, t) => Math.max(m, +t.z || 0), 0) : 0;
      change(s.wid, null, (nw, pg) => { const t = pg.tags.find(q => q.id === s.tid); if (!t) return false; t.x = x; t.y = y; t.z = zt + 1; });
      pick(s.wid, s.tid); return;
    }
    s.g.remove(); s.mark.remove(); s.te.classList.remove('kv-src');
    if (s.at >= 0) moveTo(s.wid, s.tid, s.at);
    pick(s.wid, s.tid);
  }
  function moveTo(wid, tid, at) {
    change(wid, null, (nw, pg) => { const i = pg.tags.findIndex(q => q.id === tid); if (i < 0) return false; const [t] = pg.tags.splice(i, 1); const j = Math.max(0, Math.min(at, pg.tags.length)); if (j === i) { pg.tags.splice(i, 0, t); return false; } pg.tags.splice(j, 0, t); });
  }
  function nudge(wid, tid, d) { const w = S.items[wid], ts = w ? tagsOf(w) : [], i = ts.findIndex(t => t.id === tid); if (i < 0 || i + d < 0 || i + d >= ts.length) return; moveTo(wid, tid, i + d); }
  function setLook(wid, look) {
    const w = S.items[wid]; if (!isKw(w) || !LOOKS[look] || lookOf(w) === look) return;
    const nw = Object.assign({}, w); if (look === 'plain') nw.look = 'plain'; else delete nw.look;
    tx(`모양 — ${LOOKS[look]}`, put => put('items', wid, nw), { quiet: true });
  }
  function setLay(wid, lay) {
    const w = S.items[wid]; if (!isKw(w) || !LAYS.includes(lay) || layOf(w) === lay) return;
    change(wid, `배열 — ${LN[lay]}`, (nw, pg) => { pg.lay = lay; });
  }
  function tidy(wid) {
    const w = S.items[wid]; if (!isKw(w) || !tagsOf(w).some(t => t.x != null)) return;
    change(wid, '꼬리표를 가지런히 다시 놓았어요', (nw, pg) => { pg.tags.forEach(t => { delete t.x; delete t.y; delete t.z; }); }, { loud: true });
  }
  function toggleDone(wid, tid) {
    const t = tagOf(wid, tid); if (!t) return;
    change(wid, null, (nw, pg) => { const q = pg.tags.find(x => x.id === tid); if (!q) return false; if (q.d) delete q.d; else q.d = 1; });
    if (!t.d) requestAnimationFrame(() => { const te = $(`.kv-t[data-k="${CSS.escape(tid)}"] .kv-st`); if (te) te.classList.add('fresh'); });
  }
  function delTag(wid, tid) { const t = tagOf(wid, tid); if (!t) return; if (sel && sel.tid === tid) sel = null; change(wid, `‘${short(t.t)}’ 꼬리표를 지웠어요`, (nw, pg) => { pg.tags = pg.tags.filter(q => q.id !== tid); }, { loud: true }); }
  function setTag(wid, tid, o) { change(wid, null, (nw, pg) => { const q = pg.tags.find(x => x.id === tid); if (!q) return false; Object.keys(o).forEach(k => { if (o[k] == null || o[k] === '') delete q[k]; else q[k] = o[k]; }); }); }
  const splitKw = text => String(text || '').replace(/\r\n?/g, '\n').split(/[\n,，、;]+/).map(s => s.trim().replace(/^#\s*/, '').replace(/\s+/g, ' ')).filter(Boolean).map(s => s.slice(0, 60));
  function flash(wid, tid) { requestAnimationFrame(() => $$(`.kv-b .kv-t[data-k="${CSS.escape(tid)}"]`).forEach(t => { t.classList.remove('kv-fl'); void t.offsetWidth; t.classList.add('kv-fl'); })); }
  function addTags(wid, text) {
    const w = S.items[wid]; if (!isKw(w)) return 0;
    const ts0 = tagsOf(w), have = new Map(ts0.map(t => [String(t.t).toLowerCase(), t.id])), list = [], dup = [];
    splitKw(text).forEach(s => { const k = s.toLowerCase(); if (have.has(k)) dup.push(have.get(k)); else { have.set(k, ''); list.push(s); } });
    dup.filter(Boolean).forEach(id => flash(wid, id));
    if (!list.length) { if (dup.length) U.toast('이미 있는 키워드예요 — 반짝이는 꼬리표', 2200); return 0; }
    const ids = list.map(() => U.uid('k'));
    change(wid, null, (nw, pg) => { list.forEach((t, i) => pg.tags.push({ id: ids[i], t, c: nextC || CYC[(ts0.length + i) % CYC.length] })); });
    ids.forEach(id => flash(wid, id));
    if (list.length > 1 || dup.length) U.toast(`키워드 ${list.length}개를 더했어요${dup.length ? ` · 이미 있는 ${dup.length}개는 건너뜀` : ''}`, 2600, { label: '되돌리기', fn: undo });
    return list.length;
  }
  const pv = (v, plain) => `<div class="kv-pv${plain ? ' kv-plain' : ''}">${tagHtml({ id: 'pv', t: (v.t || '').trim() || '키워드', c: v.c, s: +v.s, d: v.d }, 'pv')}</div>`;
  async function editTag(wid, tid) {
    const t = tagOf(wid, tid); if (!t) return;
    const c0 = cOf(t), s0 = String(sOf(t)), plain = lookOf(S.items[wid]) === 'plain';
    const r = await U.dialog({ title: '키워드 고치기', cls: 'kv-dlg', ok: '저장', body: pv({ t: t.t, c: c0, s: s0, d: t.d }, plain),
      fields: [{ id: 't', label: '키워드', value: t.t }, { id: 'n', type: 'textarea', rows: 2, label: '메모 — 마우스를 올리면 말풍선으로(안 써도 돼요)', value: t.n || '' },
        { id: 'c', type: 'chips', label: '색', value: c0, options: CKK.map(k => ({ value: k, title: CK[k].n, ihtml: `<i class="kv-cd c-${k}"></i>`, label: CK[k].n })) },
        { id: 's', type: 'chips', label: '크기', value: s0, options: [1, 2, 3].map(v => ({ value: String(v), label: SN[v] })) }],
      onChange: (v, d) => { const p = d.querySelector('.kv-pv'); if (p) p.outerHTML = pv(Object.assign({ d: t.d }, v), plain); },
      extra: [{ id: 'del', label: '지우기', icon: 'trash', danger: true }] });
    if (!r) return;
    if (r.__extra === 'del') { delTag(wid, tid); return; }
    const nt = String(r.t || '').trim().slice(0, 60); if (!nt) return;
    setTag(wid, tid, { t: nt, n: String(r.n || '').trim().slice(0, 400), c: CK[r.c] ? r.c : c0, s: +r.s === 2 ? null : +r.s || null });
  }
  const swi = k => `<i class="kv-cd c-${k}"></i>`;
  async function tagMenu(wid, tid, x, y) {
    const w = S.items[wid], ts = w ? tagsOf(w) : [], i = ts.findIndex(q => q.id === tid), t = ts[i]; if (!t) return;
    const lay = layOf(w), c = cOf(t), s = sOf(t), story = M.storyLike(), can = story && Side.canInsert();
    const r = await U.menu([{ header: short(t.t, 24) },
      { id: 'edit', label: '고치기', icon: 'edit', hint: '두 번 누르기' },
      { id: 'col', label: '색', ihtml: swi(c), hint: CK[c].n, kids: CKK.map(k => ({ id: 'c:' + k, label: CK[k].n, ihtml: swi(k), on: k === c })) },
      { id: 'size', label: '크기', icon: 'cols', hint: SN[s], kids: [1, 2, 3].map(v => ({ id: 's:' + v, label: SN[v], on: v === s })) },
      { id: 'done', label: t.d ? '씀 표시 지우기' : `씀 — ${M.ms()}에 썼어요`, icon: 'check' },
      'sep', { id: 'copy', label: '복사', icon: 'copy' }, ...(story ? [{ id: 'ins', label: `${M.ms()}에 넣기`, icon: 'insert', dim: !can, hint: can ? '쓰던 자리' : `${M.ms()} 화면에서` }] : []),
      ...(lay === 'free' ? [] : ['sep', { id: 'up', label: '앞으로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '뒤로', icon: 'down', dim: i >= ts.length - 1 }]),
      'sep', { id: 'del', label: '지우기', icon: 'trash', danger: true, hint: 'Delete' }], x, y);
    if (!r) return;
    if (r === 'edit') editTag(wid, tid);
    else if (r.startsWith('c:')) setTag(wid, tid, { c: r.slice(2) });
    else if (r.startsWith('s:')) setTag(wid, tid, { s: +r.slice(2) === 2 ? null : +r.slice(2) });
    else if (r === 'done') toggleDone(wid, tid);
    else if (r === 'copy') Side.copy(t.t, `‘${short(t.t)}’${eulOf(short(t.t))} 복사했어요`);
    else if (r === 'ins' && can) Story.insertText(t.t, { what: `‘${short(t.t)}’` });
    else if (r === 'up') nudge(wid, tid, -1); else if (r === 'down') nudge(wid, tid, 1);
    else if (r === 'del') delTag(wid, tid);
  }
  async function dotMenu(wid, x, y) {
    const w = S.items[wid], cur = nextC;
    const r = await U.menu([{ header: '다음 꼬리표 색' }, { id: 'auto', label: '돌아가며(기본)', icon: 'redo', on: !cur }, 'sep', ...CKK.map(k => ({ id: 'c:' + k, label: CK[k].n, ihtml: swi(k), on: k === cur }))], x, y);
    if (!r) return; nextC = r === 'auto' ? null : r.slice(2);
    $$('.kv-b').forEach(b => { const e = b.closest('[data-wb]'), ww = e && S.items[e.dataset.wb]; if (ww && isKw(ww)) $('.kv-dot', b).className = `kv-dot c-${nextColor(tagsOf(ww))}`; });
    if (w) { const e = Canvas.elOf(wid), i0 = e && $('.kv-inp', e); if (i0) i0.focus(); }
  }
  // v8.4 첫 줄 ‘키워드 더하기’는 위젯 메뉴 맨 위 알약으로 올라감(story.js topItem — 작가 12/18 ‘키워드 추가를 최상단에 눈에 띄는 버튼으로’) · 둘째 줄부터 = 구분선 아래 묶음(배열 · 모양 …)
  const menuItems = w => { const lay = layOf(w), ts = tagsOf(w), look = lookOf(w); return [{ id: 'kwadd', label: '키워드 더하기', icon: 'plus' }, { id: 'kwlay', label: '배열', icon: 'cols', hint: LN[lay], kids: LAYS.map(l => ({ id: 'kwlay:' + l, label: LN[l], hint: LT[l].split(' — ')[0], on: l === lay })) }, { id: 'kwlook', label: '모양', icon: 'tag', hint: LOOKS[look], kids: [{ id: 'kwlook:paper', label: '종이 꼬리표', hint: '실 · 기울기 · 도장', on: look === 'paper' }, { id: 'kwlook:plain', label: '심플', hint: '둥근 칩 · 색 점', on: look === 'plain' }] }, ...(lay === 'free' ? [{ id: 'kwtidy', label: '가지런히 다시 놓기', icon: 'grip', dim: !ts.some(t => t.x != null) }] : []), { id: 'kwundone', label: '씀 표시 모두 지우기', icon: 'check', dim: !ts.some(t => t.d) }, { id: 'pgadd', label: '페이지 더하기', icon: 'plus' }]; };
  function onMenu(id, r) {
    const w = S.items[id]; if (!isKw(w)) return false;
    if (r === 'kwadd') { const e = Canvas.elOf(id); if (e) { if (e.classList.contains('fold')) Side.toggleFold(id); requestAnimationFrame(() => { const i0 = $('.kv-inp', Canvas.elOf(id) || e); if (i0) i0.focus(); }); } return true; }
    if (r.startsWith('kwlay:')) { setLay(id, r.slice(6)); return true; }
    if (r.startsWith('kwlook:')) { setLook(id, r.slice(7)); return true; }
    if (r === 'kwtidy') { tidy(id); return true; }
    if (r === 'kwundone') { change(id, '씀 표시를 모두 지웠어요', (nw, pg) => { pg.tags.forEach(t => { delete t.d; }); }, { loud: true }); return true; }
    return false;
  }

  /* ---------- 판에서 — 고른 꼬리표 Delete · 고른 보관함에 Ctrl+V ---------- */
  const typing = t => !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''));
  document.addEventListener('keydown', ev => {
    if (!sel || ev.defaultPrevented || typing(ev.target) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (Canvas.V.sel !== sel.wid || document.querySelector('.backdrop, body > .menu')) return;
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); ev.stopImmediatePropagation(); delTag(sel.wid, sel.tid); }
    else if (ev.key === 'Escape') pick(null);
    else if (ev.key === 'Enter') { ev.preventDefault(); ev.stopImmediatePropagation(); editTag(sel.wid, sel.tid); }
  }, true);
  document.addEventListener('paste', ev => {
    const id = Canvas.V.sel, w = S.items[id]; if (!isKw(w) || typing(ev.target) || typing(document.activeElement) || document.querySelector('.backdrop, body > .menu')) return;
    const e = Canvas.elOf(id); if (!e || !(e.classList.contains('wbw') || e.classList.contains('sd-w'))) return;
    const t = ev.clipboardData ? ev.clipboardData.getData('text/plain') : ''; if (!t || !t.trim()) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); addTags(id, t);
  }, true);

  return { CK, LOOKS, lookOf, setLook, isKw, blankPage, pagesOf, tagsOf, layOf, count, countText, fill, paint, mini, addTags, setLay, editTag, tagMenu, pick, menuItems, onMenu };
})();
