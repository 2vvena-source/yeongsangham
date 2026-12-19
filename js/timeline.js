/* js/timeline.js · v6.0 공용 ‘타임라인’ — 날마다 담은 것(설계서 요구 16 ‘매일 어떤 영상을 저장했는지’ · 17 ‘목록을 줄줄이 늘어놓는 모양 말고 캔버스 결’)
   작가 12/12 16:53 물음 답: ‘날마다 매듭(가) + 상단에는 달력(나) — 달력은 2주씩, 딱 2분할로 1번 / 2번이 아니라 선택한 주를 기준으로 그다음 주까지’ ·
   ‘⑤ 스크랩존 칩 마음에 듦 — 링크 · 그림 · 파일 등 다른 요소도 날마다 따로 보이게’.
   · 차례 ‘공용’의 타일 → 차례는 그대로, 오른쪽 판 자리에(#cstage 안 .vb-tl — 판 · 미리보기 칸 · 레이어 창은 쉬고 상자는 그대로) · UI.tl(새로고침해도 그대로)
   · 위: 달력 두 줄 = 고른 주 + 그다음 주 — ‹ › 한 주씩 · ‘오늘’ · 날 칸 = 그날 담은 것의 썸네일 겹침 + 수 · 누르면 아래 그날로(그날의 주가 위 줄로)
     아래 날 목록을 굴리면 달력도 읽는 날의 주로(맨 위로 돌아오면 오늘의 주) · 큰 화면은 달력이 위에 붙어 있음
   · 날마다 매듭 하나 + 그날 담은 카드(전체 보기 카드 그대로 — canvas.js card) · 새것이 위 · 카드 오른쪽 아래 담은 시각 · 알약 = 소분류 › 탭
     카드(글 쪽)를 누르면 판의 그 자리로(Find.go — 닫아 둔 것은 레이어 창 · 타래의 장은 타래 창 · 상자 줄은 상자) · 썸네일은 전체 보기와 같음(영상 = 보기 창 고르기 …)
   · 칩 영상함 / 스크랩존 = 공간 바꾸기(App.setSpace — 타임라인은 그대로). 영상함 = 영상(타래의 장 · 상자 줄도) · 스크랩존 = 링크 · 그림 · 파일 · 문서 · 유튜브(날 안에서 종류별로 따로)
   · 데이터 새 칸 없음 — 담은 때 = createdAt(상자 줄은 at · 없는 것은 맨 아래 ‘날짜 모름’). 많으면 60장쯤씩 이어 그림(굴리면 더) */
const Timeline = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = U.esc;
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const KIND = { link: '링크', image: '그림', file: '파일', doc: '문서', video: '유튜브', text: '조각글', seed: '영감', get ms() { return M.space() === 'input' ? '화 문서' : '원고'; }, shots: '장면 묶음' }, KORDER = ['link', 'image', 'shots', 'file', 'doc', 'video'], KORDER_S = ['ms', 'text', 'seed', 'video', 'link', 'image', 'shots', 'file', 'doc'];   // v9.0.1 장면 묶음   // v8.2 원고 본문   // v8.0 이야기존 = 조각글 · 영감 카드가 앞
  const korder = () => (M.storyLike() ? KORDER_S : KORDER);
  const CHUNK = 60;
  let host = null;
  const st = { base: null, sel: null, days: [], byId: new Map(), sched: new Map(), shown: 0, sig: '', sp: '', hold: false, idleT: 0, capT: 0, raf: 0, io: null, fresh: false,
    hov: null, hovAt: 0, focAt: 0, dsrc: null, dg: null, flashK: null, flashT: 0, foldT: 0 };   // v6.0.2 마우스 아래 카드 · 키보드 초점(Delete — 나중 것) · 끄는 것 · 놓은 날 반짝

  /* ---------- 날짜 ---------- */
  const p2 = n => String(n).padStart(2, '0');
  const dkey = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const day0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d; };
  const sunday = t => { const d = day0(t); d.setDate(d.getDate() - d.getDay()); return d; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const hm = t => { const d = new Date(t); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const todayKey = () => dkey(day0(Date.now()));
  function dayLabel(k) {
    if (k === 'none') return { b: '날짜 모름', t: '' };
    const d = fromKey(k), now = day0(Date.now()), diff = Math.round((now - d) / 864e5);
    const y = d.getFullYear() !== now.getFullYear() ? `${d.getFullYear()}년 ` : '';
    return { b: `${y}${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}`, t: diff === 0 ? '오늘' : diff === 1 ? '어제' : diff === -1 ? '내일' : '' };
  }

  /* ---------- 모음 — 찾기(find.js pool)와 같은 모음에서 지금 공간의 것 ---------- */
  function entries() {
    const sp = M.space(), kinds = M.storyLike(sp) ? ['text', 'video', 'link', 'image', 'file', 'doc', 'shots'] : sp === 'scrap' ? KORDER : ['video'], out = [];
    for (const r of Find.pool()) {
      if (r.g) continue;
      if (r.box) { if (sp === 'video' ? !!r.b.vid : M.storyLike(sp) ? r.b.kind === 'seed' : (!r.b.vid && r.b.kind !== 'seed' && kinds.includes(r.b.kind))) out.push(r); continue; }   // v7.2 스크랩존은 상자의 링크 · 그림 줄 · v8.0 이야기존은 상자의 영감 줄
      if (r.sp !== sp || !r.i || !kinds.includes(r.i.kind) || (r.i.kind === 'text' && r.i.bare)) continue;
      out.push(r);
    }
    return out.sort((a, b) => (b.at || 0) - (a.at || 0));
  }
  function groupDays(list) {
    const map = new Map();
    for (const r of list) { const k = r.at ? dkey(new Date(r.at)) : 'none'; let g = map.get(k); if (!g) map.set(k, g = { key: k, list: [] }); g.list.push(r); }
    return [...map.values()].sort((a, b) => (a.key === 'none' ? 1 : b.key === 'none' ? -1 : a.key < b.key ? 1 : -1));
  }
  const kindOf = r => (r.box ? (r.b.kind === 'seed' ? 'seed' : r.b.vid ? 'video' : r.b.kind) : r.i.seed ? 'seed' : r.i.kind === 'text' && r.i.ms ? 'ms' : r.i.kind);
  function thumbOf(r) {
    if (r.box) return r.b.vid ? M.thumbSrc(r.b) : r.b.kind === 'image' ? (Scrap.cached(r.b.blob) || null) : r.b.kind === 'link' ? (r.b.image || null) : null;
    const i = r.i;
    if (i.kind === 'video') return M.thumbSrc(i);
    if (i.kind === 'image') return Scrap.cached(i.blob) || null;
    if (i.kind === 'link') return i.image || null;
    return null;
  }
  function counts(list) {
    if (!M.wide()) { const n = list.length, b = list.filter(r => r.box).length; return `영상 ${n}${b ? ` · 그중 상자에 ${b}` : ''}`; }
    return korder().map(k => [k, list.filter(r => kindOf(r) === k).length]).filter(x => x[1]).map(([k, n]) => `${KIND[k]} ${n}`).join(' · ');
  }

  /* ---------- 틀 ---------- */
  function build() {
    if (host) return;
    host = U.el(`<div class="vb-tl" id="vbtl" role="region" aria-label="타임라인 — 날마다 담은 것" hidden><div class="tl-in">
      <header class="tl-h"><h2>타임라인</h2><span class="tl-sub"></span>
        <span class="seg tl-chips" role="group" aria-label="어느 공간"><button type="button" data-sp="video">영상함</button><button type="button" data-sp="scrap">스크랩존</button><button type="button" data-sp="story">이야기존</button></span></header>
      <section class="tl-cal" aria-label="달력 — 고른 주와 그다음 주">
        <div class="tl-calh"><b class="tl-m"></b><span class="tl-pick" aria-live="polite"></span><span class="tl-nav">
          <button type="button" class="ibtn tl-w" data-w="-1" title="앞 주" aria-label="앞 주">${Icons.ui('back')}</button>
          <button type="button" class="ibtn tl-today" data-w="0" title="오늘이 든 주로">오늘</button>
          <button type="button" class="ibtn tl-w" data-w="1" title="다음 주" aria-label="다음 주">${Icons.ui('fwd')}</button>
          <button type="button" class="ibtn tl-fold" aria-expanded="true" title="달력 접기">${Icons.ui('chevron')}</button></span></div>
        <div class="tl-calw"><div class="tl-calg" role="grid"></div></div></section>
      <div class="tl-days"></div>
      <div class="tl-more" aria-hidden="true"></div>
      <div class="tl-empty" hidden></div>
      <div class="tl-end" aria-hidden="true"></div>
    </div></div>`);
    const cs = $('#cstage'); cs.insertBefore(host, $('#wbl', cs));
    wire();
  }
  function wire() {
    $('.tl-chips', host).addEventListener('click', ev => { const b = ev.target.closest('button[data-sp]'); if (!b || b.dataset.sp === M.space()) return; App.setSpace(b.dataset.sp); });
    $('.tl-nav', host).addEventListener('click', ev => {
      const b = ev.target.closest('button[data-w]'); if (!b) return; const w = +b.dataset.w;
      if (!w) { toToday(); return; }
      st.base = addDays(st.base || sunday(Date.now()), 7 * w); paintCal();
    });
    $('.tl-calg', host).addEventListener('click', ev => { const c = ev.target.closest('.tl-c[data-k]'); if (!c || c.disabled) return; if (c.classList.contains('plan')) planMenu(c.dataset.k, c); else jump(c.dataset.k); });
    $('.tl-fold', host).addEventListener('click', () => { UI.tlfold = !UI.tlfold; saveUI(); paintFold(); setTimeout(() => { fitEnd(); paintToday(); }, 280); });
    // 카드(글 쪽)를 누르면 판의 그 자리로 — 찾기와 같은 길(다른 공간 · 닫아 둔 것 · 타래의 장 · 상자 줄)
    host.addEventListener('click', ev => {
      const cb = ev.target.closest('.vb-cbody'); if (!cb) return; const c = cb.closest('.vb-card'); if (!c || !host.contains(c)) return;
      ev.preventDefault(); ev.stopPropagation();
      const r = st.byId.get(c.dataset.card); if (r) Find.go(r, true);
    }, true);
    host.addEventListener('scroll', () => {
      if (st.hold) { clearTimeout(st.idleT); st.idleT = setTimeout(release, 160); return; }   // 달력 · ‘오늘’로 굴러가는 동안은 따라 바꾸지 않음(멈추면 풀림)
      if (st.raf) return; st.raf = requestAnimationFrame(() => { st.raf = 0; sync(); });
    }, { passive: true });
    if ('ResizeObserver' in window) { let q = 0; new ResizeObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; fitEnd(); }); }).observe(host); }
    if ('IntersectionObserver' in window) { st.io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) more(); }, { root: host, rootMargin: '900px 0px' }); st.io.observe($('.tl-more', host)); }
    // v6.0.2 타임라인에서 바로 다루기 — 우클릭한 카드에 테(메뉴가 무엇의 것인지) · 마우스 아래 카드(Delete) · 끌어 놓기(달력의 날 = 그날 볼 것)
    host.addEventListener('contextmenu', ev => { const c = ev.target.closest && ev.target.closest('.tl-days .vb-card'); if (c) mark(c); }, true);
    host.addEventListener('pointerover', ev => { if (ev.pointerType === 'touch') return; st.hov = (ev.target.closest && ev.target.closest('.tl-days .vb-card')) || null; st.hovAt = performance.now(); });
    host.addEventListener('pointerleave', () => { st.hov = null; st.hovAt = performance.now(); });
    host.addEventListener('focusin', ev => { if (ev.target.closest && ev.target.closest('.tl-days .vb-card')) st.focAt = performance.now(); });   // Delete는 마우스 · 키보드 중 나중에 움직인 쪽의 카드(우클릭으로 초점이 남은 카드를 지우지 않게)
    document.addEventListener('keydown', onKey);
    U.drag(host, { skip: ev => !(st.dsrc = dragSrc(ev)), onStart: dragStart, onMove: dragMove, onEnd: dragEnd });
  }

  /* ---------- 그리기 ---------- */
  function render() {
    const on = !!UI.tl;
    const cs = $('#cstage'); if (cs) cs.classList.toggle('vb-tlon', on);
    if (!on) { if (host) host.hidden = true; return; }
    build(); host.hidden = false;
    try { draw(); }
    catch (e) {   // v6.0.1 그리다 막혀도 옛 공간의 그림을 남기지 않음 — 알리고 다음 그리기에서 다시
      console.error('[영상함] 타임라인을 그리다 막힘', e);
      st.sig = ''; st.sp = M.space();
      const box = $('.tl-days', host); if (box) box.innerHTML = `<p class="tl-err">타임라인을 그리다 막혔어요. 이 화면을 캡처해 보내 주시면 고칠게요.<small>${esc(String((e && e.message) || e).slice(0, 160))}</small></p>`;
    }
  }
  function draw() {
    if (st.fresh) { st.fresh = false; st.sel = todayKey(); st.base = sunday(Date.now()); st.shown = 0; st.sig = ''; host.scrollTop = 0; }   // 새로 열면 오늘부터(숨어 있던 동안의 굴림은 버림)
    const sp = M.space();
    $$('.tl-chips button', host).forEach(b => { const o = b.dataset.sp === sp; b.classList.toggle('on', o); b.setAttribute('aria-pressed', String(o)); });
    $('.tl-sub', host).textContent = `${M.SPN[sp]}에 날마다 ${M.storyLike(sp) ? '쓰고 담은' : '담은'} 것`;
    paintFold();
    const spChanged = st.sp !== sp;
    if (spChanged) { $('.tl-days', host).textContent = ''; }   // 공간이 바뀌면 옛 공간의 카드부터 걷음
    const list = entries();
    const sig = JSON.stringify([sp, todayKey(), list.map(r => [r.id, r.at, r.box ? r.b.title : [r.i.title, r.i.name, r.i.memo, r.i.mat || 0, r.i.blob, r.i.image, r.i.st || '', r.i.when || '', r.i.hidden ? 1 : 0, r.p.name, r.t.name, r.host.name || ''], r.page ? r.host.id : 0])]);
    if (sig === st.sig && !spChanged) { paintCal(); return; }
    st.sig = sig; st.sp = sp;
    st.byId = new Map(list.map(r => [r.id, r]));
    st.days = groupDays(list);
    // v6.0.1 볼 날 — ‘언제 볼지’로 날짜를 정한 영상(작가 12/12 21:11 ‘비어 있는 둘째 줄(앞날)에 그날 칸에 보이게 — 네’)
    st.sched = new Map();
    for (const r of list) { if (r.box || r.i.kind !== 'video') continue; const k = When.whenOf(r.i); if (!k) continue; let L = st.sched.get(k); if (!L) st.sched.set(k, L = []); L.push(r); }
    if (spChanged) { st.sel = todayKey(); st.base = sunday(Date.now()); st.shown = 0; host.scrollTop = 0; }
    if (!st.base) st.base = sunday(Date.now());
    if (!st.sel) st.sel = todayKey();
    const top = host.scrollTop;
    paintDays();
    host.scrollTop = top;
    paintCal();
  }
  // 달력 접기(작가 12/12 21:11 ‘위에 고정된 달력은 접는 게 가능하게’) — 접으면 머리 줄만(그달 · 고른 날 · 오늘 · 펼치기)
  function paintFold() {
    const f = !!UI.tlfold, c = $('.tl-cal', host), b = $('.tl-fold', host); if (!c || !b) return;
    c.classList.toggle('fold', f); b.setAttribute('aria-expanded', String(!f)); b.title = f ? '달력 펼치기' : '달력 접기'; b.setAttribute('aria-label', b.title);
    $('.tl-calw', host).setAttribute('aria-hidden', String(f));
    const pk = $('.tl-pick', host); if (pk) pk.textContent = f && st.sel ? dayLabel(st.sel).b : '';
  }
  function paintCal() {
    if (!host) return;
    const tk = todayKey(), now = day0(Date.now()), byKey = new Map(st.days.map(g => [g.key, g]));
    let h = WD.map((w, i) => `<span class="tl-wd${i === 0 ? ' sun' : i === 6 ? ' sat' : ''}" role="columnheader">${w}</span>`).join('');
    const dg = st.dg;
    for (let i = 0; i < 14; i++) {
      const d = addDays(st.base, i), k = dkey(d), g = byKey.get(k), n = g ? g.list.length : 0, fut = d > now;
      const lab = d.getDate() === 1 || i === 0 || i === 7 ? `${d.getMonth() + 1}/${d.getDate()}` : String(d.getDate());
      const pl = fut ? (st.sched && st.sched.get(k)) || [] : [], np = pl.length;
      const th = (g ? g.list : pl).map(thumbOf).filter(Boolean).slice(0, 3);
      const lb = dayLabel(k);
      const tip = n ? ` — ${counts(g.list)}` : np ? ` — 볼 영상 ${np}: ${pl.slice(0, 3).map(r => Canvas.title(r.i) || '영상').join(' · ')}${np > 3 ? ' …' : ''} · 끌어서 다른 날에 놓으면 그날로` : fut ? '' : ' — 담은 것 없음';
      const dz = dg ? (k >= tk && k !== dg.from ? ' dz' : '') + (dg.k === k ? ' over' : '') + (dg.from === k ? ' tl-lift' : '') : '';   // v6.0.2 끄는 동안 — 놓을 수 있는 날(오늘 · 앞날)
      h += `<button type="button" role="gridcell" class="tl-c${k === tk ? ' today' : ''}${k === st.sel ? ' sel' : ''}${fut ? ' fut' : ''}${n ? ' has' : ''}${np ? ' plan' : ''}${d.getDay() === 0 ? ' sun' : ''}${dz}${st.flashK === k ? ' tl-hit' : ''}" data-k="${k}"${n || np ? '' : ' disabled'} title="${esc(lb.b + tip)}" aria-label="${esc(lb.b + (n ? ` ${n}개` : np ? ` 볼 영상 ${np}개` : ''))}"><span class="tl-cn">${lab}</span><span class="tl-ct">${th.map(s => `<img src="${esc(s)}" alt="" loading="lazy" draggable="false">`).join('')}</span>${n > 1 || np > 1 ? `<em>${n || np}</em>` : ''}</button>`;
    }
    $('.tl-calg', host).innerHTML = h;
    const a = st.base, b = addDays(st.base, 13);
    $('.tl-m', host).textContent = a.getMonth() === b.getMonth() ? `${a.getFullYear()}년 ${a.getMonth() + 1}월` : a.getFullYear() === b.getFullYear() ? `${a.getFullYear()}년 ${a.getMonth() + 1} – ${b.getMonth() + 1}월` : `${a.getFullYear()}년 ${a.getMonth() + 1}월 – ${b.getFullYear()}년 ${b.getMonth() + 1}월`;
    paintToday();
    const pk = $('.tl-pick', host); if (pk) pk.textContent = UI.tlfold && st.sel ? dayLabel(st.sel).b : '';
  }
  // 앞날(볼 날) 칸을 누르면 — 그날 볼 영상 목록(누르면 판의 그 자리)
  async function planMenu(k, cell) {
    const L = (st.sched && st.sched.get(k)) || []; if (!L.length) return;
    const r0 = cell.getBoundingClientRect(), lb = dayLabel(k);
    const items = [{ header: `${lb.b}${lb.t ? ` · ${lb.t}` : ''} — 볼 영상 ${L.length}` }].concat(L.map(r => { const s = thumbOf(r); return { id: r.id, label: Canvas.title(r.i) || '영상', hint: r.page ? Tarae.nameOf(r.host) : `${r.p.name || ''} › ${r.t.name || ''}`, ihtml: s ? `<img class="tl-mth" src="${esc(s)}" alt="">` : '' }; }));
    const id = await U.menu(items, Math.max(8, r0.left), r0.bottom + 6);
    const r = id && L.find(x => x.id === id); if (r) Find.go(r, true);
  }
  const paintToday = () => { const b = host && $('.tl-today', host); if (b) b.disabled = +st.base === +sunday(Date.now()) && st.sel === todayKey() && host.scrollTop < 8; };
  // 굴러가는 동안 붙잡기 — 굴림이 160ms 멈추면(또는 아예 안 굴렀으면 0.35초 · 길어도 2.5초) 풀림
  function hold() { st.hold = true; clearTimeout(st.idleT); st.idleT = setTimeout(release, 350); clearTimeout(st.capT); st.capT = setTimeout(release, 2500); }
  function release() { st.hold = false; clearTimeout(st.idleT); clearTimeout(st.capT); paintToday(); }
  function cardOf(r) {
    let c;
    if (r.box) { const b = r.b, o = b.kind === 'seed' ? (b.sv ? { kind: 'video', vid: b.sv, title: b.title || '', channel: b.channel || '', seed: 1, t: b.st || 0, memo: b.body || '' } : { kind: 'text', seed: 1, body: b.body || '', name: '' }) : b; c = Canvas.card(Object.assign({}, o, { id: r.id, createdAt: b.at }), { name: '상자' }, { name: '' }); c.dataset.box = '1'; }   // v8.0 상자의 영감 줄
    else { const tr = r.page ? r.host : null, ti = tr ? Math.max(0, Tarae.pages(tr.id).findIndex(p => p.id === r.id)) : 0; c = Canvas.card(r.i, r.t, r.z, tr, ti); }
    const cw = $('.vb-cw span', c); if (cw) cw.textContent = r.box ? '상자' : `${r.p.name || ''} › ${r.t.name || ''}`;
    const cb = $('.vb-cbody', c); if (cb) { cb.title = r.box ? '상자에서 보기 · 우클릭 메뉴' : `작업대의 이 자리로${isVidR(r) ? ' · 끌어서 달력의 날에 놓으면 그날 볼 것' : ''} · 우클릭 메뉴`; cb.insertAdjacentHTML('beforeend', `<span class="tl-at">${r.at ? hm(r.at) : ''}</span>`); }   // v6.0.2 끌어 놓기 · 우클릭 귀띔
    if (!r.box) { const gp = M.liveGroup(r.host); if (r.host.hidden || (gp && gp.hidden)) { c.classList.add('tl-off'); if (cb) cb.title = '닫아 둔 것 — 누르면 레이어 창의 그 줄'; } }
    return c;
  }
  function dayEl(g) {
    const lb = dayLabel(g.key), tk = todayKey();
    const sec = U.el(`<section class="tl-day${g.key === tk ? ' today' : ''}" data-k="${g.key}" aria-label="${esc(lb.b)}"><h3 class="tl-dh"><span class="tl-knot" aria-hidden="true"></span><b>${esc(lb.b)}</b>${lb.t ? `<span class="t">${lb.t}</span>` : ''}<span class="n">· ${esc(counts(g.list))}</span></h3></section>`);
    if (M.wide()) {
      korder().forEach(k => {
        const L = g.list.filter(r => kindOf(r) === k); if (!L.length) return;
        const kd = U.el(`<div class="tl-kind" data-kind="${k}"><span class="tl-kl">${KIND[k]} ${L.length}</span><div class="tl-grid" role="list"></div></div>`);
        const gr = $('.tl-grid', kd); L.forEach(r => gr.appendChild(cardOf(r))); sec.appendChild(kd);
      });
    } else { const gr = U.el('<div class="tl-grid" role="list"></div>'); g.list.forEach(r => gr.appendChild(cardOf(r))); sec.appendChild(gr); }
    return sec;
  }
  // 그릴 날 수 — 지금 그린 만큼은 그대로, 모자라면 카드가 CHUNK장 넘을 때까지
  function upto(minDays) { let n = 0, cards = 0; for (const g of st.days) { if (n >= minDays && cards >= CHUNK) break; cards += g.list.length; n++; } return n; }
  function paintDays() {
    const box = $('.tl-days', host), keep = Math.max(st.shown, 1);
    const n = upto(keep); st.shown = n;
    box.textContent = '';
    const frag = document.createDocumentFragment(); st.days.slice(0, n).forEach(g => frag.appendChild(dayEl(g))); box.appendChild(frag);
    $('.tl-more', host).hidden = n >= st.days.length;
    const em = $('.tl-empty', host);
    em.hidden = !!st.days.length;
    if (!st.days.length) em.innerHTML = M.storyLike() ? '아직 쓴 것이 없어요.<br>조각글을 쓰거나 영감 카드를 담으면 그날 여기에 쌓여요.' : M.space() === 'scrap' ? '아직 담은 것이 없어요.<br>링크 · 그림 · 파일을 붙여넣거나(Ctrl+V) 끌어 놓으면 그날 여기에 쌓여요.' : '아직 담은 영상이 없어요.<br>유튜브 링크를 Ctrl+V로 담으면 그날 여기에 쌓여요.';
    fitEnd();
  }
  // 끝 여백 — 다 그렸으면 맨 끝 날도 달력 바로 밑까지 올라올 만큼만(내용이 한 화면에 들면 없음)
  function fitEnd() {
    if (!host || host.hidden) return;
    const sp = $('.tl-end', host); if (!sp) return;
    const cur = sp.offsetHeight, days = $$('.tl-day', host), last = st.shown >= st.days.length ? days[days.length - 1] : null;
    let h = 0;
    if (last) { const have = host.scrollHeight - cur; if (have > host.clientHeight + 2) h = Math.max(0, Math.ceil(absTop(last) - calTop() - 10 + host.clientHeight - have)); }
    if (h !== cur) sp.style.height = h + 'px';
  }
  function more(to) {
    if (!host || host.hidden || st.shown >= st.days.length) return;
    const from = st.shown; let n = to != null ? Math.max(to, from) : from, cards = 0;
    if (to == null) { while (n < st.days.length && cards < CHUNK) { cards += st.days[n].list.length; n++; } }
    n = Math.min(n, st.days.length); if (n <= from) return;
    const frag = document.createDocumentFragment(); st.days.slice(from, n).forEach(g => frag.appendChild(dayEl(g))); $('.tl-days', host).appendChild(frag);
    st.shown = n; $('.tl-more', host).hidden = n >= st.days.length;
    fitEnd();
  }
  // 달력의 날을 누름 → 그날로(아직 안 그렸으면 거기까지 그리고) · 그날의 주가 위 줄
  function jump(k) {
    const i = st.days.findIndex(g => g.key === k); if (i < 0) return;
    if (i >= st.shown) more(i + 1);
    const sec = $(`.tl-day[data-k="${CSS.escape(k)}"]`, host); if (!sec) return;
    st.sel = k; st.base = sunday(fromKey(k)); paintCal();
    hold();
    glide(Math.max(0, absTop(sec) - calTop() - 10));
    sec.classList.remove('tl-flash'); void sec.offsetWidth; sec.classList.add('tl-flash'); setTimeout(() => sec.classList.remove('tl-flash'), 1500);
  }
  // 붙어 있는 달력의 높이(큰 화면) — 날 목록은 그 아래부터 읽음 · absTop = 굴림 칸 안에서 그 날의 위치
  const calH = () => { const c = $('.tl-cal', host); return c && getComputedStyle(c).position === 'sticky' ? c.offsetHeight : 0; };
  const calTop = () => { const h = calH(); return h ? h + (parseFloat(getComputedStyle($('.tl-cal', host)).top) || 0) : 0; };
  const absTop = el => host.scrollTop + el.getBoundingClientRect().top - host.getBoundingClientRect().top;
  // 날 목록을 굴리면 — 읽는 날(달력 아래로 처음 보이는 날)의 주가 달력 위 줄 · 맨 위면 오늘의 주
  function sync() {
    if (!host || host.hidden || st.hold || st.dg) return;   // v6.0.2 끄는 동안은 달력이 손 아래에서 바뀌지 않게
    let k;
    if (host.scrollTop < 8) k = todayKey();
    else {
      const top = host.getBoundingClientRect().top + calTop() + 4;
      const sec = $$('.tl-day', host).find(s => s.getBoundingClientRect().bottom > top); if (!sec) return;
      k = sec.dataset.k; if (k === 'none') return;
    }
    if (k === st.sel && +st.base === +sunday(fromKey(k))) { paintToday(); return; }
    st.sel = k; st.base = sunday(fromKey(k)); paintCal();
  }

  /* ---------- v6.0.2 타임라인에서 바로 다루기(작가 12/12 22:43 ‘타임라인 내에서도 영상 언제 볼지 설정하는 것(드래그&드랍, 우클릭) · 삭제 등 — 조작이 더 잘 됐으면’) ----------
     · 우클릭(폰은 길게) = 카드 메뉴(canvas.js cardMenu — 언제 볼지… · 상태 › · 지우기 · 닫아 둔 것은 다시 켜기 · 상자 카드는 boxMenu) — 메뉴가 뜬 카드에 테
     · Delete(맥 delete = Backspace) = 마우스를 올린 카드(키보드로 옮겨 간 카드가 먼저) — 위젯은 휴지통 30일 · 타래의 장은 장 지우기 · 상자 카드는 상자에서 빼기(다 알림 되돌리기)
     · 끌어 놓기(마우스 · 펜 — 손가락은 굴리기): 영상 카드 → 달력의 날(오늘 · 앞날) = 그날 볼 것 · 볼 날 칸 → 다른 날 = 그날 볼 영상째 옮김
       지난 날 · 같은 날은 안 놓임 · 접어 둔 달력은 끄는 동안 펼쳤다가 놓은 것을 보여 주고 다시 접음 · ‹ › 위에 잠깐 머물면 한 주씩 · Esc = 그만 */
  const isVidR = r => !!r && !r.box && !!r.i && When.isVid(r.i);
  function mark(c) {
    $$('.vb-card.tl-on', host).forEach(x => x.classList.remove('tl-on')); c.classList.add('tl-on');
    const off = () => { c.classList.remove('tl-on'); document.removeEventListener('pointerdown', off, true); document.removeEventListener('keydown', kd, true); };
    const kd = ev => { if (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') setTimeout(off, 0); };
    setTimeout(() => { document.addEventListener('pointerdown', off, true); document.addEventListener('keydown', kd, true); }, 0);
  }
  function onKey(ev) {
    if (ev.defaultPrevented || (ev.key !== 'Delete' && ev.key !== 'Backspace') || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
    if (!UI.tl || UI.guide || !host || host.hidden || st.dg) return;
    const t = ev.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''))) return;
    if (document.querySelector('.backdrop, body > .menu, .vb-whp, .vb-cropx') || (t && t.closest && t.closest('#vw, #vbx, .vb-doc, .edoc'))) return;   // 창 · 메뉴 · 언제 볼지 창 · 보기 창 · 상자는 제 키
    const a = document.activeElement, fc = a && a !== document.body && host.contains(a) && a.closest ? a.closest('.tl-days .vb-card') : null;
    const hc = st.hov && st.hov.isConnected && st.hov.matches(':hover') ? st.hov : null;
    const c = fc && st.focAt > st.hovAt ? fc : hc; if (!c) return;   // 나중에 움직인 쪽 — 마우스를 카드 밖으로 옮겼으면 아무 일 없음
    ev.preventDefault(); del(c.dataset.card, !!c.dataset.box);
  }
  function del(id, box) {
    if (!id) return;
    if (box) { if (S.box && S.box[id]) Box.remove(id); return; }
    const w = S.items[id]; if (!w) return;
    if (Tarae.isPage(w)) Tarae.removePage(id); else Canvas.removeWidget(id);
  }
  // 상자 카드 우클릭 — 상자에서 보기 · 유튜브에서 보기 · 상자에서 빼기(상자에 담긴 줄은 아직 위젯이 아니어서 언제 볼지 없음)
  async function boxMenu(id, x, y) {
    const b = S.box && S.box[id]; if (!b) return;
    const r = await U.menu([{ header: Box.nameOf(b) }, { id: 'box', label: '상자에서 보기', svg: 'drawer' }, ...(b.vid || b.kind === 'link' ? [{ id: 'yt', label: b.vid ? '유튜브에서 보기' : '열기(새 탭)', icon: 'out' }] : []), 'sep', { id: 'rm', label: '상자에서 빼기', icon: 'x', danger: true, hint: UI.tl ? 'Delete' : '' }], x, y);
    if (r === 'box') { const e = st.byId.get(id); if (e) Find.go(e, true); else Box.open(true); }
    else if (r === 'yt') { const c = S.box[id]; if (c) window.open(c.vid ? (c.url || YTL.url({ vid: c.vid, kind: c.kind || 'video' })) : c.url, '_blank', 'noopener'); }
    else if (r === 'rm') { if (S.box[id]) Box.remove(id); }
  }
  // 카드 메뉴 ‘작업대의 이 자리로’ — 카드를 누른 것과 같은 길(닫아 둔 것은 레이어 창 줄 · 타래의 장은 타래 창)
  function go(id) { const r = st.byId.get(id); if (r) Find.go(r, true); else Canvas.goTo(id); }

  // 끌 수 있는 것 — 영상 카드(판 위젯 · 타래의 장) · 볼 날 칸(그날 볼 영상째)
  function dragSrc(ev) {
    if (!UI.tl || UI.guide || !host || ev.pointerType === 'touch') return null;
    const t = ev.target; if (!t || !t.closest) return null;
    const c = t.closest('.tl-days .vb-card');
    if (c) { const r = st.byId.get(c.dataset.card); return isVidR(r) ? { list: [r], from: null, el: c } : null; }
    const cell = t.closest('.tl-c.fut.plan');
    if (cell) { const L = ((st.sched && st.sched.get(cell.dataset.k)) || []).filter(isVidR); return L.length ? { list: L, from: cell.dataset.k, el: null } : null; }
    return null;
  }
  function dragStart(mv) {
    const s = st.dsrc; if (!s || !host) return;
    const d = st.dg = Object.assign({}, s, { x: mv.clientX, y: mv.clientY, k: null, unfold: false, navB: null, navT: 0, raf: 0 });
    const r0 = s.list[0], src = thumbOf(r0), n = s.list.length;
    d.g = U.el(`<div class="vb-ghost tl-ghost"><div class="vb-th ${src ? '' : 'none'}">${src ? `<img src="${esc(src)}" alt="">` : Canvas.PLAY}</div><div class="tl-gt"><b></b><small></small></div></div>`);
    $('b', d.g).textContent = n > 1 ? `볼 영상 ${n} — ${dayLabel(s.from).b}` : (Canvas.title(r0.i) || '영상');
    document.body.appendChild(d.g); document.body.classList.add('vb-dragging');
    if (d.el) d.el.classList.add('tl-lift');
    const cal = $('.tl-cal', host); cal.classList.add('tl-dz');
    if (UI.tlfold) { d.unfold = true; clearTimeout(st.foldT); cal.classList.remove('fold'); $('.tl-calw', host).setAttribute('aria-hidden', 'false'); }   // 접어 둔 달력은 끄는 동안만 펼침(UI.tlfold는 그대로)
    paintCal();
    document.addEventListener('keydown', dragKey, true);
    dragMove(mv);
  }
  function dragMove(mv) {
    const d = st.dg; if (!d) return;
    d.x = mv.clientX; d.y = mv.clientY;
    d.g.style.left = (d.x + 14) + 'px'; d.g.style.top = (d.y - 20) + 'px';
    aim(); edge();
  }
  // 손 아래의 날 칸 — 놓을 수 있는 날(오늘 · 앞날 · 다른 날)이면 테 + 귀띔 · ‹ › 위에 잠깐 머물면 한 주씩
  function aim() {
    const d = st.dg; if (!d || !host) return;
    const tk = todayKey(), at = el => { const r = el.getBoundingClientRect(); return r.width > 0 && d.x >= r.left && d.x <= r.right && d.y >= r.top && d.y <= r.bottom; };
    let k = null, why = '';
    const c = $$('.tl-c[data-k]', host).find(at);
    if (c) { const ck = c.dataset.k; if (ck < tk) why = '지난 날에는 못 놓아요'; else if (ck === d.from) why = '다른 날 칸에 놓으면 그날로'; else k = ck; }
    d.k = k;
    $$('.tl-c.over', host).forEach(x => { if (x.dataset.k !== k) x.classList.remove('over'); });
    if (k) { const x = $(`.tl-c[data-k="${k}"]`, host); if (x) x.classList.add('over'); }
    d.g.classList.toggle('ok', !!k);
    const lb = k ? dayLabel(k) : null;
    $('small', d.g).textContent = k ? `${lb.b}${lb.t ? ` · ${lb.t}` : ''}${d.from ? '로 옮기기' : '에 볼 것'}` : why || (d.from ? '다른 날 칸에 놓으면 그날로' : '달력의 날에 놓으면 그날 볼 것');
    const nb = $$('.tl-w', host).find(b => { const r = b.getBoundingClientRect(); return r.width > 0 && d.x >= r.left - 4 && d.x <= r.right + 4 && d.y >= r.top - 4 && d.y <= r.bottom + 4; }) || null;
    if (nb !== d.navB) {
      if (d.navB) d.navB.classList.remove('tl-navon'); clearTimeout(d.navT); d.navB = nb;
      if (nb) {
        nb.classList.add('tl-navon');
        const step = () => { if (st.dg !== d || d.navB !== nb) return; st.base = addDays(st.base || sunday(Date.now()), 7 * +nb.dataset.w); paintCal(); aim(); d.navT = setTimeout(step, 750); };
        d.navT = setTimeout(step, 550);
      }
    }
  }
  // 달력이 위에 붙지 않는 낮은 화면 — 맨 위 가장자리에 손이 오면 위로 굴려 달력을 보여 줌
  function edge() {
    const d = st.dg; if (!d || d.raf) return;
    const tick = () => {
      d.raf = 0; if (st.dg !== d) return;
      const gap = d.y - host.getBoundingClientRect().top;
      if (calH() || gap > 56 || host.scrollTop <= 0) return;
      host.scrollTop -= Math.ceil((56 - Math.max(0, gap)) / 4) + 2; aim();
      d.raf = requestAnimationFrame(tick);
    };
    d.raf = requestAnimationFrame(tick);
  }
  function dragEnd(mv) {
    const d = st.dg; if (!d) return;
    d.x = mv.clientX; d.y = mv.clientY; aim();
    const k = d.k; dragOff(d);
    if (k) setDay(d.list, k, d.from);
  }
  const dragKey = ev => { if (ev.key !== 'Escape' || !st.dg) return; ev.preventDefault(); ev.stopPropagation(); dragOff(st.dg); };   // Esc = 그만(놓지 않음)
  function dragOff(d) {
    clearTimeout(d.navT); if (d.raf) cancelAnimationFrame(d.raf);
    if (d.navB) d.navB.classList.remove('tl-navon');
    d.g.remove(); document.body.classList.remove('vb-dragging'); document.removeEventListener('keydown', dragKey, true);
    if (d.el) d.el.classList.remove('tl-lift');
    st.dg = null;
    if (!host) return;
    $('.tl-cal', host).classList.remove('tl-dz');
    if (d.unfold) { clearTimeout(st.foldT); st.foldT = setTimeout(() => { if (!st.dg) paintFold(); }, 1200); }   // 놓은 것을 잠깐 보여 주고 다시 접음
    paintCal();
  }
  // 놓기 = 언제 볼지(그날) — 되돌리기 한 번 · 알림(끌어 놓은 것은 놓인 자리가 손에서 멀 수 있어 알려 줌) · 놓은 날 칸 반짝
  function setDay(list, k, from) {
    const ids = list.map(r => r.id).filter(id => When.isVid(S.items[id]) && When.whenOf(S.items[id]) !== k); if (!ids.length) return;
    const L = When.label(k), t0 = Canvas.title(S.items[ids[0]]) || '영상';
    const msg = from ? `${ids.length > 1 ? `볼 영상 ${ids.length}개` : `‘${t0}’`} — ${L.full}에 볼 것으로 옮겼어요` : `‘${t0}’ — ${L.full}에 볼 것`;
    st.flashK = k; clearTimeout(st.flashT); st.flashT = setTimeout(() => { st.flashK = null; }, 1500);
    tx(msg, put => ids.forEach(id => { const w = S.items[id]; if (w) put('items', id, Object.assign({}, w, { when: k })); }));
  }

  /* ---------- 열기 · 닫기 ---------- */
  function open(on = true) {
    if (on && UI.tl && !UI.guide) { if (host && !host.hidden && st.sp === M.space()) toToday(); else App.render(); return; }   // 열려 있을 때 타일을 또 누르면 오늘로(공간이 바뀌었으면 전부 다시 그림)
    if (!on && !UI.tl) return;
    UI.tl = !!on; saveUI();
    if (on) { st.fresh = true; $('#toc').classList.remove('open'); if (typeof Canvas !== 'undefined') Canvas.select(null); }
    if (on && UI.guide && typeof Guide !== 'undefined') { Guide.open(false); return; }   // 안내에서 오면 안내를 닫으며 그림(Guide가 App.render)
    App.render();
  }
  function toToday() { st.sel = todayKey(); st.base = sunday(Date.now()); hold(); glide(0); paintCal(); }
  // 멀면 두 화면 앞까지 바로 가고 나머지만 부드럽게(움직임 줄이기 설정이면 바로)
  function glide(top) {
    const d = top - host.scrollTop, lim = host.clientHeight * 2;
    if (Math.abs(d) > lim) host.scrollTop = top - Math.sign(d) * lim;
    host.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  return { open, render, close: () => open(false), boxMenu, go, get on() { return !!UI.tl; }, get state() { return { base: st.base && dkey(st.base), sel: st.sel, shown: st.shown, days: st.days.length, drag: !!st.dg }; } };
})();
