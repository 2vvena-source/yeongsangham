/* ============================================================
   canvas.js · 작업대 — 소분류 페이지(탭 줄 · 구역 띠) 위에 위젯(영상 · 글)을 놓고 끌고 겹친다.
     모양은 작업실 견본 그대로(.carband.carpage.wbdesk › .carhead · .wbnav.wbn-a · .secband + .lab · .wbw) — 영상함만의 것은 vbox.css.
     규칙: 머리줄을 끌면 옮겨지고 놓을 때 8px 눈금 · 모서리를 끌면 크기 · 누른 것이 맨 위 · X는 닫기만(레이어 창에서 다시 켬) · 지우기는 레이어 창에서.
     v2.4 보기 셋(주소 줄 [탭 | 이어보기 | 전체] — UI.view, 이 기기만): 탭 = 지금 탭의 구역 띠들 · 이어보기 = 이 소분류의 탭을 위아래로 이어서(탭 머리 줄 › 그 탭의 구역 띠들,
       탭 줄은 화면 맨 위 탭을 따라감 · 탭을 누르면 그 자리로 굴러감) · 전체 = 이 소분류의 영상 전부를 띠 없이 썸네일 격자로(카드 = 썸네일 · 제목 · 탭 › 구역 꼬리표, 누르면 작업대의 그 자리로).
     v2.5 미리보기 칸(왼쪽 기둥 — 탭마다 작은 그림)은 preview.js. 여기서는 탭 메뉴를 내주고(tabMenu), 지금 탭이 바뀌면 그 테를 옮김(adoptTab → Preview.mark).
     v2.6 스크랩존(위 띠 둘째 탭 — 같은 판, 따로 쓰는 차례): 링크 · 그림 위젯과 붙여넣기 · 끌어 놓기 읽기는 scrap.js. 여기서는 그리기 · 메뉴 · 놓기(placeScrap)를 잇는다.
     v2.7 파일 위젯(원본 그대로 파일 저장소에 — 링크와 같은 모양): putFiles · pickFiles.
   ============================================================ */
const Canvas = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const PLAY = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>';
  const MIN = { w: 184, h: 96 }, GRID = 8, BAND_MIN = 248;
  const V = { sel: null, drag: null, editing: null, lastZone: {}, lastPage: null, streamTab: null, hold: false, holdT: 0, spyRaf: 0, spy: false, jumpSmooth: false };
  const VIEWS = ['tab', 'stream', 'all'];
  const view = () => (VIEWS.includes(UI.view) ? UI.view : 'tab');
  const canvasEl = () => $('#st-canvas');
  const reduceMo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KIND = { video: { n: '영상', icon: null }, text: { n: '글', icon: 'type' }, link: { n: '링크', icon: 'link' }, image: { n: '그림', icon: 'image' }, file: { n: '파일', icon: 'upload' }, doc: { n: '문서', icon: null } };   // v2.6 링크 · 그림 · v2.7 파일은 스크랩존(scrap.js) · v2.8 문서(docs.js)
  const snap = v => Math.max(0, Math.round(v / GRID) * GRID);
  const innerEl = () => $('#st-inner');
  const wNow = id => { const w = S.items[id]; return w && !w.trashed ? w : null; };

  /* ---------- 지금 보는 곳 ---------- */
  function curPage() { let p = S.pages[UI.page]; if (!p || M.pageSpace(p) !== M.space()) { p = M.pages()[0] || null; UI.page = p ? p.id : null; } return p; }
  function curTab(page) { if (!page) return null; const tabs = M.tabsOf(page.id); let t = S.tabs[UI.tab]; if (!t || t.page !== page.id) { t = tabs[0] || null; UI.tab = t ? t.id : null; } return t; }
  function curZone() { const p = curPage(), t = curTab(p); if (!t) return null; const zs = M.zonesOf(t.id).filter(z => !z.off); let z = S.zones[UI.zone[t.id]]; if (!z || z.tab !== t.id || z.off) z = zs[0] || null; return z; }
  function setZone(zoneId) { const z = S.zones[zoneId]; if (!z) return; if (view() === 'stream' && z.tab !== UI.tab) adoptTab(z.tab); UI.zone[z.tab] = z.id; saveUI(); paintLabs(); if (typeof Layers !== 'undefined') Layers.render(); }

  /* ---------- 그리기 ---------- */
  function render() {
    const inner = innerEl(); if (!inner) return;
    const page = curPage(); const mode = view();
    paintSeg(mode);
    if (!V.spy) { const cv = canvasEl(); if (cv) { V.spy = true; cv.addEventListener('scroll', onScroll, { passive: true }); wireDrop(cv); } }
    let cb = $(':scope > .carband.carpage.wbdesk', inner);
    if (!page) { inner.innerHTML = ''; inner.appendChild(emptyPage()); V.lastPage = null; return; }
    $$(':scope > .vb-nopage', inner).forEach(x => x.remove());
    if (!cb) { cb = el('<div class="carband carpage wbdesk"></div>'); inner.appendChild(cb); }
    cb.classList.toggle('vb-stream', mode === 'stream'); cb.classList.toggle('vb-allv', mode === 'all');
    const tab = curTab(page);
    const tabs = M.tabsOf(page.id), zones = tab ? M.zonesOf(tab.id).filter(z => !z.off) : [];
    const nW = tab ? M.countTab(tab.id) : 0;
    // 머리
    let head = $(':scope > .carhead', cb);
    if (!head) {
      head = el(`<div class="carhead"><button type="button" class="ibtn carnav" disabled aria-label="앞 소분류">${ic('back')}</button><button type="button" class="cnm" title="두 번 누르면 이름 바꾸기"></button><span class="cstat"></span><span class="cbar"><i></i></span><button type="button" class="ibtn" data-addtab title="탭 더하기">${ic('plus')}<span>탭</span></button><button type="button" class="ibtn" data-addsec title="이 탭에 구역 더하기">${ic('plus')}<span>구역</span></button><button type="button" class="ibtn carnav" disabled aria-label="다음 소분류">${ic('fwd')}</button></div>`);
      cb.appendChild(head);
      $('[data-addtab]', head).addEventListener('click', () => addTab());
      $('[data-addsec]', head).addEventListener('click', () => addZone());
      $('.cnm', head).addEventListener('dblclick', () => renamePage());
      $('.cnm', head).addEventListener('contextmenu', ev => { ev.preventDefault(); pageMenu(ev.clientX, ev.clientY); });
      const nb = $$('.carnav', head); nb[0].addEventListener('click', () => stepPage(-1)); nb[1].addEventListener('click', () => stepPage(1));
    }
    $('.cnm', head).textContent = page.name;
    { const list = M.pagesInToc(), i = list.findIndex(p => p.id === page.id); const nb = $$('.carnav', head); nb[0].disabled = i <= 0; nb[1].disabled = i < 0 || i >= list.length - 1; nb[0].title = i > 0 ? `앞 소분류 — ${list[i - 1].name}` : '앞 소분류 없음'; nb[1].title = i >= 0 && i < list.length - 1 ? `다음 소분류 — ${list[i + 1].name}` : '다음 소분류 없음'; }
    if (mode === 'stream') { const zs = tabs.reduce((n, t) => n + M.zonesOf(t.id).filter(z => !z.off).length, 0), ws = tabs.reduce((n, t) => n + M.countTab(t.id), 0); $('.cstat', head).textContent = `이어보기 · 탭 ${tabs.length} · 구역 ${zs} · 위젯 ${ws}`; }
    else if (mode === 'all') $('.cstat', head).textContent = `전체 · 탭 ${tabs.length} · ${M.space() === 'scrap' ? '카드' : '영상'} ${allVideos(page).length}`;
    else $('.cstat', head).textContent = `작업대 · 탭 ${tabs.length} · 구역 ${zones.length} · 위젯 ${nW}`;
    cb.style.setProperty('--vb-headh', head.offsetHeight + 'px');   // 탭 줄은 머리 바로 아래에 붙는다(굴려도)
    // 탭 줄
    let nav = $(':scope > .wbnav.wbn-a', cb);
    if (!nav) { nav = el('<div class="wbnav wbn-a" role="tablist" aria-label="탭"></div>'); head.after(nav); }
    nav.hidden = !UI.tabrow || mode === 'all';
    if (!nav.classList.contains('sorting')) {   // 탭 끌어 차례 중에는 다시 그리지 않는다
    nav.innerHTML = tabs.map(t => `<button type="button" role="tab" class="${tab && t.id === tab.id ? 'on' : ''}" data-tab="${esc(t.id)}" data-id="${esc(t.id)}" title="${mode === 'stream' ? '누르면 그 탭으로 굴러가요 · ' : ''}두 번 누르면 이름 바꾸기 · 우클릭 메뉴 · 끌어서 차례">${esc(t.name)}<span class="n">${M.countTab(t.id)}</span></button>`).join('') + `<button type="button" class="add" title="탭 더하기">${ic('plus')}</button>`;
    $$('[data-tab]', nav).forEach(b => {
      b.addEventListener('click', () => pickTab(b.dataset.tab));
      b.addEventListener('dblclick', () => renameTab(b.dataset.tab));
      b.addEventListener('contextmenu', ev => { ev.preventDefault(); tabMenu(b.dataset.tab, ev.clientX, ev.clientY); });
      U.longPress(b, ev => tabMenu(b.dataset.tab, ev.clientX, ev.clientY));
      // v2.1 탭 끌어 차례(마우스 · 펜 — 손가락은 탭 줄을 굴리는 데 씀) · v2.2 잡은 탭이 손을 따라오고 다른 탭이 미끄러져 비켜 줌(sort.js VSort — 작가 건의 ‘매끄럽지 않음’)
      VSort.attach(b, { axis: 'x', box: nav, scroller: () => nav, units: () => $$('[data-tab]', nav).map(x => [x]), onDrop: () => {
        const ids = $$('[data-tab]', nav).map(x => x.dataset.tab); const cur = M.tabsOf(page.id).map(t => t.id);
        if (ids.join() !== cur.join()) tx('탭 차례를 바꿨어요', put => ids.forEach((id, i) => put('tabs', id, Object.assign({}, S.tabs[id], { order: (i + 1) * 1024 }))));
      } });
    });
    $('.add', nav).addEventListener('click', () => addTab());
    }
    // 몸 — 보기마다
    if (mode === 'all') { syncBands(cb, []); $$(':scope > .vb-tsec', cb).forEach(x => x.remove()); renderAll(cb, page); }
    else {
      $$(':scope > .vb-all, :scope > .vb-allempty', cb).forEach(x => x.remove());
      if (mode === 'stream') renderStream(cb, tabs, nav);
      else { syncBands(cb, tab ? [{ after: nav, zones }] : []); $$(':scope > .vb-tsec', cb).forEach(x => x.remove()); }
    }
    let hint = $(':scope > .vb-notab', cb);
    if (!tab) { if (!hint) { hint = el(`<div class="vb-notab"><p>이 소분류에는 아직 탭이 없어요.</p><button type="button" class="ibtn primary">${ic('plus')}<span>첫 탭 만들기</span></button></div>`); $('button', hint).addEventListener('click', () => addTab()); cb.appendChild(hint); } }
    else if (hint) hint.remove();
    paintLabs();
    // 소분류가 바뀌면 맨 위부터 · 이어보기에서 지금 탭이 바뀌었는데(뒤로 · 보기 바꾸기 · 탭 더하기) 굴림이 따라가지 않았으면 그 탭 자리로
    const cv = canvasEl();
    if (V.lastPage !== page.id) { V.lastPage = page.id; if (cv) cv.scrollTop = 0; V.streamTab = mode === 'stream' ? UI.tab : null; }
    if (mode === 'stream' && UI.tab && V.streamTab !== UI.tab) { const id = UI.tab, sm = V.jumpSmooth; V.streamTab = id; V.jumpSmooth = false; requestAnimationFrame(() => jump(id, sm)); }
    if (mode !== 'stream') V.streamTab = null;
  }
  // 구역 띠 맞추기 — slots: [{ after(이 뒤에 차례로), zones }]. 띠는 구역 id로 다시 써서(보기를 바꿔도) 위젯이 그대로
  function syncBands(cb, slots) {
    const keep = new Map(); $$('.secband[data-sec]', cb).forEach(b => keep.set(b.dataset.sec, b));
    slots.forEach(sl => { let after = sl.after; sl.zones.forEach(z => { let band = keep.get(z.id); keep.delete(z.id); if (!band) band = bandEl(z); if (after.nextElementSibling !== band) after.after(band); after = band; paintBand(band, z, sl.zones.length); }); });
    keep.forEach(b => b.remove());
  }
  function paintSeg(mode) {
    $$('#viewseg button').forEach(b => { const on = b.dataset.view === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    const trb = $('#tabrowbtn'); if (trb) trb.disabled = mode === 'all';
  }

  /* ---------- 이어보기(v2.4) — 탭 머리 줄 › 그 탭의 구역 띠들, 탭마다 위아래로 ---------- */
  function renderStream(cb, tabs, nav) {
    const keepS = new Map(); $$(':scope > .vb-tsec', cb).forEach(x => keepS.set(x.dataset.tsec, x));
    let after = nav; const slots = [];
    tabs.forEach((t, i) => {
      let sec = keepS.get(t.id); keepS.delete(t.id);
      if (!sec) sec = secEl(t.id);
      if (after.nextElementSibling !== sec) after.after(sec);
      after = sec;
      const zs = M.zonesOf(t.id).filter(z => !z.off);
      paintSec(sec, t, zs, i);
      slots.push({ after: $(':scope > .vb-tsh', sec), zones: zs });
    });
    syncBands(cb, slots);
    keepS.forEach(x => x.remove());
    paintSecCur();
  }
  function secEl(id) {
    const sec = el(`<section class="vb-tsec" data-tsec="${esc(id)}"><div class="vb-tsh"><button type="button" class="vb-tsn" title="누르면 지금 탭 · 두 번 누르면 이름 바꾸기 · 우클릭 메뉴"></button><span class="vb-tsc"></span><span class="sp"></span><button type="button" class="ibtn vb-tsadd" title="이 탭에 구역 더하기">${ic('plus')}<span>구역</span></button></div></section>`);
    const h = $('.vb-tsh', sec), nm = $('.vb-tsn', sec);
    nm.addEventListener('click', () => adoptTab(id));
    nm.addEventListener('dblclick', () => renameTab(id));
    h.addEventListener('contextmenu', ev => { ev.preventDefault(); tabMenu(id, ev.clientX, ev.clientY); });
    U.longPress(nm, ev => tabMenu(id, ev.clientX, ev.clientY));
    $('.vb-tsadd', sec).addEventListener('click', () => addZone(id));
    return sec;
  }
  function paintSec(sec, t, zs, i) {
    $('.vb-tsn', sec).textContent = t.name;
    $('.vb-tsc', sec).textContent = `구역 ${zs.length} · 위젯 ${M.countTab(t.id)}`;
    sec.classList.toggle('first', i === 0);
    let e = $(':scope > .vb-tsempty', sec);
    if (!zs.length) { if (!e) { e = el(`<div class="vb-tsempty">${ic('folder')}<span>구역이 없어요 — 오른쪽 ‘＋ 구역’으로 만들어요</span></div>`); sec.appendChild(e); } } else if (e) e.remove();
  }
  function paintSecCur() { $$('#st-inner .vb-tsec').forEach(x => x.classList.toggle('cur', x.dataset.tsec === UI.tab)); }
  function paintNavOn() {
    const nav = $('#st-inner .wbnav.wbn-a'); if (!nav) return;
    $$('[data-tab]', nav).forEach(b => b.classList.toggle('on', b.dataset.tab === UI.tab));
    const on = $('[data-tab].on', nav); if (!on || nav.hidden) return;
    const r = on.getBoundingClientRect(), q = nav.getBoundingClientRect();
    if (r.left < q.left + 8) nav.scrollLeft += r.left - q.left - 24; else if (r.right > q.right - 8) nav.scrollLeft += r.right - q.right + 24;
  }
  // 지금 탭을 바꾸되 굴리지 않는다(굴림이 따라온 것 · 그 탭의 위젯을 누른 것) — 탭 줄 · 주소 · 레이어 창 · 지금 구역 표시만
  function adoptTab(id) {
    const t = S.tabs[id]; if (!t || UI.tab === id) return;
    UI.tab = id; if (view() === 'stream') V.streamTab = id; saveUI();
    paintNavOn(); paintSecCur(); paintLabs();
    if (typeof Preview !== 'undefined') Preview.mark();   // v2.5 미리보기 칸의 테도 따라감
    if (typeof App !== 'undefined' && App.renderPath) App.renderPath();
    if (typeof Layers !== 'undefined') Layers.render();
  }
  // 탭 줄 · 레이어 창이 아는 ‘지금 탭’ = 화면 맨 위(머리 · 탭 줄 바로 아래 24px 안)에 닿은 탭. 맨 아래까지 굴리면 마지막 탭
  function stickyBottom() {
    const cb = $('#st-inner > .carband.carpage.wbdesk'), cv = canvasEl(); if (!cb) return cv ? cv.getBoundingClientRect().top : 0;
    const nav = $(':scope > .wbnav.wbn-a', cb), head = $(':scope > .carhead', cb); const e = nav && !nav.hidden ? nav : head;
    return e ? e.getBoundingClientRect().bottom : cv.getBoundingClientRect().top;
  }
  function topTab() {
    const secs = $$('#st-inner .vb-tsec'); if (!secs.length) return null; const cv = canvasEl();
    if (cv.scrollTop > 0 && cv.scrollTop + cv.clientHeight >= cv.scrollHeight - 2) return secs[secs.length - 1].dataset.tsec;
    const edge = stickyBottom() + 24; let cur = secs[0];
    for (const x of secs) { if (x.getBoundingClientRect().top <= edge) cur = x; else break; }
    return cur.dataset.tsec;
  }
  function onScroll() {
    if (view() !== 'stream' || V.hold || V.spyRaf) return;
    V.spyRaf = requestAnimationFrame(() => { V.spyRaf = 0; if (view() !== 'stream' || V.hold) return; const id = topTab(); if (id && id !== UI.tab) adoptTab(id); });
  }
  // 그 탭의 머리 줄이 탭 줄 바로 아래에 오게 굴린다. 굴러가는 동안은 맨 위 탭 따라가기를 멈춤(굴림이 0.2초 멎으면 풀림)
  function jump(id, smooth = true) {
    const sec = $(`#st-inner .vb-tsec[data-tsec="${CSS.escape(id)}"]`), cv = canvasEl(); if (!sec || !cv) return;
    const top = Math.max(0, Math.round(cv.scrollTop + sec.getBoundingClientRect().top - stickyBottom()));
    if (Math.abs(top - cv.scrollTop) < 2) return;
    V.hold = true; clearTimeout(V.holdT);
    const done = () => { clearTimeout(V.holdT); V.holdT = setTimeout(() => { V.hold = false; cv.removeEventListener('scroll', done); }, 200); };
    cv.addEventListener('scroll', done, { passive: true }); done();
    cv.scrollTo({ top, behavior: smooth && !reduceMo() ? 'smooth' : 'auto' });
  }
  // 그것이 머리 · 탭 줄에 가리지 않고 보이게(where = 'top'이면 머리 줄 바로 아래로)
  function revealEl(e, smooth = true, where = 'nearest') {
    const cv = canvasEl(); if (!e || !cv) return;
    const r = e.getBoundingClientRect(), q = cv.getBoundingClientRect(); const top0 = stickyBottom() + 16, bot0 = q.bottom - 16;
    let dy = 0; if (where === 'top' || r.top < top0) dy = r.top - top0; else if (r.bottom > bot0) dy = Math.min(r.bottom - bot0, r.top - top0);
    let dx = 0; if (r.left < q.left + 12) dx = r.left - q.left - 12; else if (r.right > q.right - 12) dx = Math.min(r.right - q.right + 12, r.left - q.left - 12);
    if (Math.abs(dy) < 2 && Math.abs(dx) < 2) return;
    cv.scrollBy({ top: dy, left: dx, behavior: smooth && !reduceMo() ? 'smooth' : 'auto' });
  }
  function setView(m) {
    if (!VIEWS.includes(m)) return; const cur = view(); if (m === cur) return;
    if (m === 'all') UI.view0 = cur;   // 전체에서 카드를 누르면 돌아갈 보기
    UI.view = m; saveUI(); select(null); V.streamTab = null;
    if (typeof App !== 'undefined') App.render(); else render();
    const cv = canvasEl(); if (m !== 'stream' && cv) cv.scrollTop = 0;
  }

  /* ---------- 전체(v2.4) — 이 소분류의 영상 전부를 띠 없이 썸네일 격자로. 차례 = 탭 › 구역 › 판 위 자리(위에서 아래 · 같은 줄은 왼쪽부터) ---------- */
  function allVideos(page) {
    const out = [];
    M.tabsOf(page.id).forEach(t => M.zonesOf(t.id).filter(z => !z.off).forEach(z => {
      const kinds = M.space() === 'scrap' ? ['video', 'link', 'image', 'file', 'doc'] : ['video'];
      const ws = M.itemsOf(z.id).filter(w => kinds.includes(w.kind) && !w.hidden && !w.trashed).sort((a, b) => (a.y || 0) - (b.y || 0));
      const rows = []; ws.forEach(w => { const r = rows[rows.length - 1]; if (r && Math.abs((w.y || 0) - r.y) < 80) r.list.push(w); else rows.push({ y: w.y || 0, list: [w] }); });
      rows.forEach(r => r.list.sort((a, b) => (a.x || 0) - (b.x || 0)).forEach(w => out.push({ w, t, z })));
    }));
    return out;
  }
  function renderAll(cb, page) {
    let wrap = $(':scope > .vb-all', cb); if (!wrap) { wrap = el('<div class="vb-all" role="list" aria-label="이 소분류의 영상 전부"></div>'); cb.appendChild(wrap); }
    const list = allVideos(page);
    const keep = new Map(); $$(':scope > .vb-card', wrap).forEach(c => keep.set(c.dataset.card, c));
    let after = null;
    list.forEach(({ w, t, z }) => { let c = keep.get(w.id); keep.delete(w.id); if (!c) c = cardEl(w.id); if (after ? after.nextElementSibling !== c : wrap.firstElementChild !== c) { if (after) after.after(c); else wrap.prepend(c); } after = c; paintCard(c, w, t, z); });
    keep.forEach(c => c.remove());
    let em = $(':scope > .vb-allempty', cb);
    if (!list.length) { if (!em) { em = el(`<div class="vb-allempty">${PLAY}<p></p></div>`); cb.appendChild(em); } $('p', em).innerHTML = M.space() === 'scrap' ? '이 소분류에는 아직 링크 · 그림 · 파일 · 문서 · 영상이 없어요.<br>주소 · 그림 · 파일을 붙여넣거나(Ctrl+V) 끌어 놓으면 지금 구역에 담겨요.' : '이 소분류에는 아직 영상이 없어요.<br>유튜브 링크를 복사해 붙여넣으면(Ctrl+V) 지금 구역에 담겨요.'; }
    else if (em) em.remove();
  }
  function cardEl(id) {
    const c = el(`<div class="vb-card" role="listitem" data-card="${esc(id)}"><a class="vb-th" target="_blank" rel="noopener" draggable="false" title="열기(새 탭)"></a><button type="button" class="vb-cbody" title="작업대의 이 자리로"><span class="vb-ct"></span><span class="vb-cm"></span><span class="vb-cw">${ic('folder')}<span></span></span></button></div>`);
    $('.vb-cbody', c).addEventListener('click', () => goTo(id));
    $('.vb-th', c).addEventListener('dragstart', ev => ev.preventDefault());
    $('.vb-th', c).addEventListener('click', ev => { const w = S.items[id]; if (w && w.kind === 'image') { ev.preventDefault(); Scrap.view(id); } else if (w && w.kind === 'file' && Scrap.fileState(w) !== 'ok') ev.preventDefault(); else if (w && w.kind === 'doc') { ev.preventDefault(); Docs.open(id); } });   // 그림 카드는 크게 보기 · 파일은 다 오른 뒤에 열림 · 문서는 문서 창
    c.addEventListener('contextmenu', ev => { ev.preventDefault(); cardMenu(id, ev.clientX, ev.clientY); });
    U.longPress(c, ev => cardMenu(id, ev.clientX, ev.clientY));
    return c;
  }
  function paintCard(c, w, t, z) {
    const sig = JSON.stringify([w.kind, w.title, w.name, w.vid, w.dur, w.kind2, M.thumbSrc(w), w.memo, w.url, w.channel, w.image, w.blob, w.size, w.kind === 'file' ? Scrap.fileState(w) : '', w.prev, w.chars, t.name, z.name]); if (c.dataset.sig === sig) return; c.dataset.sig = sig;
    const th = $('.vb-th', c); c.classList.toggle('k-link', w.kind === 'link'); c.classList.toggle('k-image', w.kind === 'image'); c.classList.toggle('k-file', w.kind === 'file'); c.classList.toggle('k-doc', w.kind === 'doc');
    if (w.kind === 'link') { th.href = w.url || '#'; th.title = '열기(새 탭)'; th.classList.remove('none'); th.innerHTML = Scrap.lthHtml(w); Scrap.wireLth(th, w); }
    else if (w.kind === 'doc') { th.removeAttribute('href'); th.title = '문서 창으로 열기'; th.classList.remove('none'); th.innerHTML = `<span class="vb-dpage"><b>${esc(w.name || '문서')}</b><span>${esc(w.prev || '비어 있어요')}</span></span>`; }   // v2.8 문서 — 첫머리 글 한 장
    else if (w.kind === 'file') { const ok = Scrap.fileState(w) === 'ok'; if (ok) th.href = w.url; else th.removeAttribute('href'); th.title = ok ? '열기(새 탭)' : '올리는 중'; th.classList.remove('none'); th.innerHTML = Scrap.fileBan(w); }
    else if (w.kind === 'image') { th.removeAttribute('href'); th.title = '크게 보기'; th.classList.remove('none'); const d = Scrap.cached(w.blob); th.innerHTML = d ? `<img src="${d}" alt="">` : ''; if (!d) Scrap.blob(w.blob).then(x => { if (x && th.isConnected) th.innerHTML = `<img src="${x}" alt="">`; }); }
    else { th.href = w.url || `https://www.youtube.com/watch?v=${w.vid}`; th.title = '유튜브에서 보기(새 탭)'; th.innerHTML = thumbInner(w) + `<span class="vb-play" aria-hidden="true">${PLAY}</span>`; th.classList.toggle('none', !M.thumbSrc(w)); tint(th, w); }
    $('.vb-ct', c).textContent = title(w);
    const sub2 = w.kind === 'link' ? Scrap.hostOf(w.url || '') : w.kind === 'image' ? '그림' : w.kind === 'file' ? `${Scrap.fileKind(w).label} · ${Scrap.sizeText(w.size)}` : w.kind === 'doc' ? `문서 · ${(w.chars || 0).toLocaleString('ko-KR')}자` : w.channel || '';
    const m = $('.vb-cm', c); const memo = (w.memo || '').split('\n').map(x => x.trim()).find(Boolean) || ''; m.textContent = memo || sub2; m.hidden = !(memo || sub2); m.classList.toggle('ch', !memo);
    $('.vb-cw span', c).textContent = `${t.name} › ${z.name}`;
    c.setAttribute('aria-label', `${title(w)} — ${t.name} › ${z.name}`);
  }
  // 카드 → 작업대의 그 자리(전체로 오기 전 보기 — 탭 또는 이어보기)로 가서 그 위젯을 고르고 반짝
  function goTo(id) {
    const w = wNow(id); if (!w) return; const z = S.zones[w.zone]; const t = z && S.tabs[z.tab]; if (!t) return;
    UI.view = UI.view0 === 'stream' ? 'stream' : 'tab'; UI.page = t.page; UI.tab = t.id; UI.zone[t.id] = z.id; saveUI();
    V.streamTab = t.id; V.sel = null;
    if (typeof App !== 'undefined') App.render(); else render();
    requestAnimationFrame(() => {
      const e = elOf(id); select(id, false); if (!e) return;
      if (view() === 'stream') { V.hold = true; clearTimeout(V.holdT); V.holdT = setTimeout(() => { V.hold = false; }, 400); }
      // 어디인지 보이게: 위젯이 띠 위쪽이면 구역 이름표부터(이어보기에서 그 탭의 첫 구역이면 탭 머리 줄부터), 아래쪽이면 위젯부터
      const band = e.closest('.secband'), sec = e.closest('.vb-tsec'); let at = e;
      if (band && e.offsetTop + e.offsetHeight < (canvasEl().clientHeight - 120)) { at = band; if (sec && sec.querySelector('.secband') === band) at = sec; }
      revealEl(at, false, 'top'); flash(e);
    });
  }
  function flash(e) { if (!e) return; e.classList.remove('vb-flash'); void e.offsetWidth; e.classList.add('vb-flash'); setTimeout(() => e.classList.remove('vb-flash'), 1700); }
  async function cardMenu(id, x, y) {
    const w = wNow(id); if (!w) return;
    const open = w.kind === 'image' ? { id: 'yt', label: '크게 보기', icon: 'full' } : w.kind === 'doc' ? { id: 'yt', label: '문서 창으로 열기', icon: 'full' } : { id: 'yt', label: w.kind === 'link' || w.kind === 'file' ? '열기(새 탭)' : '유튜브에서 보기', icon: 'out', dim: w.kind === 'file' && Scrap.fileState(w) !== 'ok' };
    const r = await U.menu([{ header: title(w) }, { id: 'go', label: '작업대의 이 자리로', icon: 'move' }, open, { id: 'rename', label: w.kind === 'image' || w.kind === 'file' || w.kind === 'doc' ? '이름 바꾸기' : '제목 바꾸기', icon: 'edit' }, 'sep', { id: 'close', label: '닫기 — 눈 끄기', icon: 'eyeoff' }], x, y);
    if (r === 'go') goTo(id);
    else if (r === 'yt') { const cw = S.items[id]; if (!cw) return; if (cw.kind === 'image') Scrap.view(id); else if (cw.kind === 'doc') Docs.open(id); else if (cw.kind === 'file') { if (Scrap.fileState(cw) === 'ok') window.open(cw.url, '_blank', 'noopener'); } else window.open(cw.url || `https://www.youtube.com/watch?v=${cw.vid}`, '_blank', 'noopener'); }
    else if (r === 'rename') renameWidget(id);
    else if (r === 'close') closeWidget(id);
  }
  function emptyPage() {
    const e = el(`<div class="vb-nopage"><div class="vb-nopage-in"><h2>영상함</h2><p>왼쪽 차례에서 소분류를 하나 만들면 작업대가 열려요.<br>유튜브 링크는 어디서나 Ctrl+V — 상자에 쌓이고, 끌어다 놓으면 영상 위젯이 돼요.</p><button type="button" class="ibtn primary">${ic('plus')}<span>첫 소분류 만들기</span></button></div></div>`);
    $('button', e).addEventListener('click', () => App.addPage());
    return e;
  }
  function bandEl(z) {
    const band = el(`<div class="secband" data-sec="${esc(z.id)}"><div class="lab" data-sec="${esc(z.id)}" title="구역 — 두 번 누르면 이름 바꾸기 · 우클릭 메뉴">${ic('folder')}<b></b><span></span></div></div>`);
    const lab = $('.lab', band);
    lab.addEventListener('click', () => setZone(z.id));
    lab.addEventListener('dblclick', () => renameZone(z.id));
    lab.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); zoneMenu(z.id, ev.clientX, ev.clientY); });
    U.longPress(lab, ev => zoneMenu(z.id, ev.clientX, ev.clientY));
    band.addEventListener('pointerdown', ev => { if (ev.target === band || ev.target.classList.contains('vb-zhint')) { select(null); setZone(z.id); } });
    band.addEventListener('contextmenu', ev => { if (ev.target !== band) return; ev.preventDefault(); bandMenu(z.id, ev.clientX, ev.clientY); });
    return band;
  }
  function paintBand(band, z, nZones) {
    const items = M.itemsOf(z.id), live = items.filter(i => !i.hidden);
    $('.lab b', band).textContent = z.name; $('.lab span', band).textContent = String(live.length);
    band.classList.toggle('solo', nZones === 1 && false);   // 구역이 하나여도 이름표를 보인다(구역이라는 것을 알게)
    const keep = new Map(); $$(':scope > .wbw', band).forEach(e => keep.set(e.dataset.wb, e));
    live.sort((a, b) => (a.z || 0) - (b.z || 0)).forEach(w => {
      let e = keep.get(w.id); keep.delete(w.id);
      if (!e) { e = widgetEl(w); band.appendChild(e); }
      else if (!(V.drag && V.drag.id === w.id)) place(e, w);
      paint(e, w);
    });
    keep.forEach(e => { if (!(V.drag && V.drag.id === e.dataset.wb)) e.remove(); });
    let hint = $(':scope > .vb-zhint', band);
    if (!live.length) { if (!hint) band.appendChild(el(`<div class="vb-zhint">${ic('clip')}<span>비어 있어요 — 상자에서 끌어다 놓거나, 유튜브 링크를 붙여넣어(Ctrl+V) 담으세요</span></div>`)); }
    else if (hint) hint.remove();
    fitBand(band);
  }
  function fitBand(band) {
    let bottom = 0; $$(':scope > .wbw', band).forEach(e => { bottom = Math.max(bottom, e.offsetTop + e.offsetHeight); });
    band.style.height = Math.max(BAND_MIN, bottom + 36) + 'px';
  }
  function paintLabs() { const z = curZone(); $$('#st-inner .secband').forEach(b => b.classList.toggle('cur', !!z && b.dataset.sec === z.id)); }

  /* ---------- 위젯 ---------- */
  const title = w => w.kind === 'video' ? (w.title || `제목 없음 · ${w.vid}`) : w.kind === 'link' ? Scrap.title(w) : w.kind === 'image' ? (w.name || KIND.image.n) : w.kind === 'file' ? (w.name || KIND.file.n) : w.kind === 'doc' ? (w.name || KIND.doc.n) : (w.name || KIND.text.n);
  function widgetEl(w) {
    const isF = w.kind === 'file', isL = w.kind === 'link' || isF;   // v2.6 링크: 사이트 그림 · 주소(한 줄 모양) · 열기 단추 — 이름표는 마우스를 올리면(scrap.js). v2.7 파일도 같은 모양(.k-link를 같이) — 종류 표 · 크기
    const e = el(`<div class="wbw k-${esc(w.kind)}${isF ? ' k-link' : ''}" data-wb="${esc(w.id)}" role="group"><div class="wbw-h fhead"${isL ? '' : ' title="끌어서 옮기기 · 두 번 누르면 이름 · 우클릭 메뉴"'}><span class="wbw-ic">${w.kind === 'video' ? PLAY : isF ? Scrap.fileBadge(w) : isL ? Scrap.iconHtml(w) : w.kind === 'doc' ? Icons.svg('doc', 'ic') : ic((KIND[w.kind] || KIND.text).icon)}</span><b class="wbw-t fname"></b>${w.kind === 'doc' ? '<span class="vb-dchip">문서</span>' : ''}${isL ? `<span class="vb-lhost"></span><button type="button" class="wbw-o fbtn" title="열기(새 탭)" aria-label="열기">${ic('out', '')}</button>` : w.kind === 'video' ? `<button type="button" class="wbw-o fbtn" title="유튜브에서 보기(새 탭)" aria-label="유튜브에서 보기">${ic('out', '')}</button>` : ''}<button type="button" class="wbw-x fbtn" title="닫기 — 눈 끄기 (지우기는 레이어 창에서)" aria-label="닫기">${ic('x', '')}</button></div><div class="wbw-b"></div><span class="wbw-rz" aria-hidden="true" title="끌어서 크기"></span></div>`);
    place(e, w); wire(e, w.id); fillBody(e, w);
    return e;
  }
  function place(e, w) { e.style.left = (w.x || 0) + 'px'; e.style.top = (w.y || 0) + 'px'; e.style.width = (w.w || 300) + 'px'; e.style.height = (w.h || 180) + 'px'; e.style.zIndex = String(w.z || 0); }
  function paint(e, w) {
    const sig = JSON.stringify([w.title, w.name, w.vid, w.channel, w.dur, w.kind2, M.thumbSrc(w), w.memo, w.body, w.url]);
    e.classList.toggle('sel', V.sel === w.id);
    e.setAttribute('aria-label', `${title(w)} — ${(KIND[w.kind] || KIND.text).n} 위젯`);
    const t = $('.wbw-t', e); if (t && !t.classList.contains('editing')) t.textContent = title(w);
    if (w.kind === 'link') { Scrap.paintLink(e, w); return; }
    if (w.kind === 'image') { Scrap.paintImage(e, w); return; }
    if (w.kind === 'file') { Scrap.paintFile(e, w); return; }
    if (w.kind === 'doc') { Docs.paintDoc(e, w); return; }
    if (e.dataset.sig === sig) return; e.dataset.sig = sig;
    if (w.kind === 'video') {
      const th = $('.vb-th', e); if (th) { th.href = w.url || `https://www.youtube.com/watch?v=${w.vid}`; th.innerHTML = thumbInner(w); th.classList.toggle('none', !M.thumbSrc(w)); tint(th, w); }
      const ch = $('.vb-ch', e); if (ch) { ch.textContent = w.channel || ''; ch.hidden = !w.channel; }
      const memo = $('.vb-memo', e); if (memo && !memo.matches(':focus') && memo.textContent !== (w.memo || '')) memo.textContent = w.memo || '';
    } else {
      const ed = $('.wbw-ed', e); if (ed && !ed.matches(':focus') && ed.textContent !== (w.body || '')) ed.textContent = w.body || '';
    }
  }
  const hue = s => { let h = 0; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const thumbInner = w => { const src = M.thumbSrc(w); const k = w.kind2 && w.kind2 !== 'video' ? `<span class="vb-kind">${esc(YT.kindLabel(w.kind2))}</span>` : ''; const d = w.dur ? `<span class="vb-dur">${esc(w.dur)}</span>` : ''; return (src ? `<img src="${esc(src)}" alt="" decoding="async">` : `${PLAY}<small>${esc(w.vid || '')}</small>`) + k + d; };
  const tint = (e, w) => { if (e) e.style.setProperty('--vh', String(hue(w.vid))); };
  function fillBody(e, w) {
    if (w.kind === 'link') { Scrap.fillLink(e, w, wireText); return; }
    if (w.kind === 'image') { Scrap.fillImage(e, w, wireText); return; }
    if (w.kind === 'file') { Scrap.fillFile(e, w, wireText); return; }
    if (w.kind === 'doc') { Docs.fillDoc(e, w); return; }
    const body = $('.wbw-b', e); body.innerHTML = '';
    if (w.kind === 'video') {
      const th = el(`<a class="vb-th ${M.thumbSrc(w) ? '' : 'none'}" href="${esc(w.url || '')}" target="_blank" rel="noopener" title="유튜브에서 보기(새 탭)" draggable="false">${thumbInner(w)}</a>`); tint(th, w); body.appendChild(th);
      const note = el(`<div class="vb-note"><div class="vb-memo" contenteditable="plaintext-only" spellcheck="false" aria-label="메모"></div><div class="vb-meta"><span class="vb-ch"></span></div></div>`);
      body.appendChild(note);
      const memo = $('.vb-memo', note); memo.textContent = w.memo || '';
      wireText(e, memo, w.id, 'memo');
    } else {
      const ed = el('<div class="wbw-ed" contenteditable="plaintext-only" spellcheck="false" aria-label="글"></div>'); ed.textContent = w.body || ''; body.appendChild(ed);
      wireText(e, ed, w.id, 'body');
    }
    e.dataset.sig = '';
  }
  // 글 칸(메모 · 글 위젯 몸): 누르면 그 자리에서 고침 · 멈추면 저장 · 나가면 저장
  function wireText(e, box, id, key) {
    let t = 0;
    const save = () => { clearTimeout(t); t = 0; const w = wNow(id); if (!w) return; const v = box.textContent; if ((w[key] || '') === v) return; Store.write('items', id, Object.assign({}, w, { [key]: v })); };
    box.addEventListener('input', () => { clearTimeout(t); t = setTimeout(save, 600); });
    box.addEventListener('focus', () => { e.classList.add('editing'); V.editing = id; });
    box.addEventListener('blur', () => { save(); e.classList.remove('editing'); if (V.editing === id) V.editing = null; });
    box.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.preventDefault(); box.blur(); } ev.stopPropagation(); });
    box.addEventListener('paste', ev => { ev.stopPropagation(); });   // 글 칸에 붙여넣는 것은 글(상자로 가지 않음)
    box.addEventListener('pointerdown', ev => ev.stopPropagation());
  }
  function wire(e, id) {
    const head = $('.wbw-h', e), rz = $('.wbw-rz', e);
    e.addEventListener('pointerdown', ev => { if (ev.button !== 0 && ev.pointerType === 'mouse') return; select(id, false); raise(id); const w = wNow(id); if (w) setZone(w.zone); }, true);
    $('.wbw-x', e).addEventListener('click', ev => { ev.stopPropagation(); closeWidget(id); });
    const ob = $('.wbw-o', e); if (ob) ob.addEventListener('click', ev => { ev.stopPropagation(); const w = wNow(id); if (!w) return; if (w.kind === 'video') { window.open(w.url || `https://www.youtube.com/watch?v=${w.vid}`, '_blank', 'noopener'); return; } if (w.url && (w.kind !== 'file' || Scrap.fileState(w) === 'ok')) window.open(w.url, '_blank', 'noopener'); });   // v2.9 영상 위젯도 ↗(유튜브)
    if (e.classList.contains('k-link')) { Scrap.wireIcon(e); Scrap.wireTip(e, id); }
    head.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); widgetMenu(id, ev.clientX, ev.clientY); });
    U.longPress(head, ev => widgetMenu(id, ev.clientX, ev.clientY));
    head.addEventListener('dblclick', ev => { if (ev.target.closest('.wbw-x, .wbw-o')) return; renameWidget(id); });
    $('.wbw-b', e).addEventListener('contextmenu', ev => { if (ev.target.closest('[contenteditable]')) return; ev.preventDefault(); ev.stopPropagation(); widgetMenu(id, ev.clientX, ev.clientY); });
    let s0 = null, down = null;
    head.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });   // v2.4 누른 자리부터 셈 — 처음 7px만큼 손보다 늦게 따라오던 것(위젯이 손에 붙어 움직임)
    rz.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });
    U.drag(head, {
      skip: ev => !!ev.target.closest('.wbw-x, .wbw-o') || $('.wbw-t', e).classList.contains('editing'),
      onStart: mv => { const w = wNow(id), band = e.closest('.secband'); if (!w || !band) return; s0 = { x: w.x || 0, y: w.y || 0, cx: down ? down.x : mv.clientX, cy: down ? down.y : mv.clientY, band }; V.drag = { id }; e.classList.add('moving'); },
      onMove: mv => { if (!s0) return; const nx = Math.max(0, s0.x + mv.clientX - s0.cx), ny = Math.max(0, s0.y + mv.clientY - s0.cy); e.style.left = nx + 'px'; e.style.top = ny + 'px'; const need = ny + e.offsetHeight + 36; if (need > s0.band.offsetHeight) s0.band.style.height = need + 'px'; },
      onEnd: () => { e.classList.remove('moving'); const st = s0; s0 = null; V.drag = null; if (!st) return; const w = wNow(id); if (!w) return; const nx = snap(parseFloat(e.style.left) || 0), ny = snap(parseFloat(e.style.top) || 0); if (nx === (w.x || 0) && ny === (w.y || 0)) { place(e, w); fitBand(st.band); return; } tx('위젯 옮기기', put => put('items', id, Object.assign({}, w, { x: nx, y: ny })), { quiet: true }); }
    });
    let r0 = null;
    U.drag(rz, {
      onStart: mv => { if (!wNow(id)) return; r0 = { w: e.offsetWidth, h: e.offsetHeight, cx: down ? down.x : mv.clientX, cy: down ? down.y : mv.clientY, band: e.closest('.secband') }; e.classList.add('sizing'); },
      onMove: mv => { if (!r0) return; const isL = e.classList.contains('k-link'); e.style.width = Math.max(MIN.w, Math.round((r0.w + mv.clientX - r0.cx) / GRID) * GRID) + 'px'; e.style.height = Math.max(isL ? 40 : MIN.h, Math.round((r0.h + mv.clientY - r0.cy) / GRID) * GRID) + 'px'; if (isL) Scrap.reform(e, e.offsetHeight); },   // v2.6 링크는 한 줄(44)까지 줄고, 크기에 따라 한 줄 · 메모 · 카드
      onEnd: () => { e.classList.remove('sizing'); const st = r0; r0 = null; if (!st) return; const w = wNow(id); if (!w) return; const nw = e.offsetWidth, nh = e.offsetHeight; if (nw === w.w && nh === w.h) return; tx('위젯 크기', put => put('items', id, Object.assign({}, w, { w: nw, h: nh })), { quiet: true }); }
    });
  }
  function elOf(id) { return $(`#st-inner .wbw[data-wb="${CSS.escape(id)}"]`); }
  function select(id, scroll = true) {
    if (V.sel === id) { if (scroll && id) revealEl(elOf(id)); return; }
    V.sel = id; $$('#st-inner .wbw.sel').forEach(x => x.classList.remove('sel'));
    if (id) { const e = elOf(id); if (e) { e.classList.add('sel'); if (scroll) revealEl(e); } }
    if (typeof Layers !== 'undefined') Layers.paintSel();
  }
  function raise(id) { const w = wNow(id); if (!w) return; const top = M.topZ(w.zone); if ((w.z || 0) >= top && M.liveOf(w.zone).filter(i => (i.z || 0) === top).length === 1) return; Store.write('items', id, Object.assign({}, w, { z: top + 1 })); const e = elOf(id); if (e) e.style.zIndex = String(top + 1); }
  function closeWidget(id) { const w = wNow(id); if (!w) return; tx(`‘${title(w)}’을 닫았어요 — 레이어 창에서 다시 켜요`, put => put('items', id, Object.assign({}, w, { hidden: true }))); if (V.sel === id) select(null); }
  function showWidget(id) { const w = S.items[id]; if (!w) return; tx(`‘${title(w)}’을 다시 켰어요`, put => put('items', id, Object.assign({}, w, { hidden: false, z: M.topZ(w.zone) + 1 })), { quiet: true }); }
  function removeWidget(id) { const w = S.items[id]; if (!w) return; tx(`‘${title(w)}’을 지웠어요`, (put, del) => del('items', id)); if (V.sel === id) select(null); }
  async function renameWidget(id) {
    const w = wNow(id); if (!w) return;
    const K = { video: ['영상 제목', 'title'], link: ['링크 제목', 'title'], image: ['그림 이름', 'name'], file: ['파일 이름', 'name'], doc: ['문서 이름', 'name'] }[w.kind] || ['글 위젯 이름', 'name'];
    const v = await U.prompt(K[0], '이름', w.kind === 'link' ? Scrap.title(w) : (w[K[1]] || ''));
    if (v == null) return; const cur = wNow(id); if (!cur) return;
    tx('이름 바꾸기', put => put('items', id, Object.assign({}, cur, { [K[1]]: v })), { quiet: true });
  }
  async function widgetMenu(id, x, y) {
    const w = wNow(id); if (!w) return;
    const items = [{ header: title(w) }];
    if (w.kind === 'video') items.push({ id: 'memo', label: '메모 쓰기', svg: 'memo' }, { id: 'rename', label: '제목 바꾸기', icon: 'edit' });
    else if (w.kind === 'link') items.push({ id: 'open', label: '열기(새 탭)', icon: 'out' }, { id: 'memo', label: '메모 쓰기', svg: 'memo' }, { id: 'rename', label: '제목 바꾸기', icon: 'edit' }, { id: 'copy', label: '주소 복사', icon: 'copy' });
    else if (w.kind === 'image') items.push({ id: 'view', label: '크게 보기', icon: 'full' }, { id: 'memo', label: '메모 쓰기', svg: 'memo' }, { id: 'rename', label: '이름 바꾸기', icon: 'edit' });
    else if (w.kind === 'doc') items.push({ id: 'opendoc', label: '문서 창으로 열기', icon: 'full' }, { id: 'rename', label: '이름 바꾸기', icon: 'edit' });
    else if (w.kind === 'file') { const ok = Scrap.fileState(w) === 'ok'; items.push({ id: 'open', label: '열기(새 탭)', icon: 'out', dim: !ok }, { id: 'memo', label: '메모 쓰기', svg: 'memo' }, { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, { id: 'copy', label: '받는 주소 복사', icon: 'copy', dim: !ok }); }
    else items.push({ id: 'rename', label: '이름 바꾸기', icon: 'edit' });
    items.push('sep', { id: 'close', label: '닫기 — 눈 끄기', icon: 'eyeoff', hint: 'X' }, { id: 'layers', label: '레이어 창에서 보기', icon: 'layers', dim: true, hint: '지우기는 거기서' });
    const r = await U.menu(items, x, y);
    if (r === 'memo') {
      const cur = wNow(id); if (cur && (cur.kind === 'link' || cur.kind === 'file') && (cur.h || 0) < 64) { tx('메모 칸 열기', put => put('items', id, Object.assign({}, cur, { h: 120 })), { quiet: true }); render(); }   // 한 줄이면 메모가 보이는 높이로
      requestAnimationFrame(() => { const e = elOf(id); const m = e && $('.vb-memo', e); if (m) { m.focus(); const sel = window.getSelection(); if (sel && m.lastChild) { sel.selectAllChildren(m); sel.collapseToEnd(); } } });
    }
    else if (r === 'open') { if (w.url && (w.kind !== 'file' || Scrap.fileState(w) === 'ok')) window.open(w.url, '_blank', 'noopener'); }
    else if (r === 'copy') { if (!w.url || (w.kind === 'file' && Scrap.fileState(w) !== 'ok')) return; try { await navigator.clipboard.writeText(w.url); U.toast('주소를 복사했어요'); } catch (e) { U.prompt('주소', '주소', w.url); } }
    else if (r === 'view') Scrap.view(id);
    else if (r === 'opendoc') Docs.open(id);
    else if (r === 'rename') renameWidget(id);
    else if (r === 'close') closeWidget(id);
    else if (r === 'layers') { Layers.open(true); select(id); }
  }

  /* ---------- 새 위젯 · 놓기 ---------- */
  function freeSpot(zone, w, h, extra = []) {   // 구역 안 빈 자리(왼쪽 위부터 줄맞춰) · extra = 아직 저장 전인 새 자리들
    const live = M.liveOf(zone); const taken = live.map(i => ({ x: i.x || 0, y: i.y || 0, w: i.w || 300, h: i.h || 180 })).concat(extra);
    const hit = (x, y) => taken.some(t => x < t.x + t.w + 8 && x + w + 8 > t.x && y < t.y + t.h + 8 && y + h + 8 > t.y);
    for (let y = 40; y < 4000; y += 16) for (let x = 24; x < 1200; x += 16) if (!hit(x, y)) return { x: snap(x), y: snap(y) };
    return { x: 24, y: 40 };
  }
  // v2.6 손 자리(pos)에서 가까운 빈 자리 — 그 칸에서 아래로 먼저(640px 안), 다음은 옆 칸들. 없으면 왼쪽 위부터(freeSpot). 위젯끼리 겹치지 않게
  function freeNear(zone, w, h, pos, extra = []) {
    if (!pos) return freeSpot(zone, w, h, extra);
    const taken = M.liveOf(zone).map(i => ({ x: i.x || 0, y: i.y || 0, w: i.w || 300, h: i.h || 180 })).concat(extra);
    const hit = (x, y) => taken.some(t => x < t.x + t.w + 8 && x + w + 8 > t.x && y < t.y + t.h + 8 && y + h + 8 > t.y);
    for (let dx = 0; dx <= 948; dx += 316) for (let dy = 0; dy <= 640; dy += 8) { const x = snap(Math.max(0, pos.x + dx)), y = snap(Math.max(36, pos.y + dy)); if (!hit(x, y)) return { x, y }; }
    return freeSpot(zone, w, h, extra);
  }
  function newVideo(entry, zone, pos) {   // entry: {vid, kind, url?, title, channel, dur, th} → 위젯 문서
    const url = entry.url || YT.url({ vid: entry.vid, kind: entry.kind || 'video', t: entry.t || '' });
    const w = 300, h = 268; const p = pos || freeSpot(zone, w, h);
    return { kind: 'video', zone, x: p.x, y: p.y, w, h, z: M.topZ(zone) + 1, hidden: false, vid: entry.vid, kind2: entry.kind || 'video', url, title: entry.title || '', tguess: !!(entry.tguess && entry.title), channel: entry.channel || '', dur: entry.dur || '', thumb: entry.thumb && entry.thumb.k === 'url' ? entry.thumb : null, memo: '', createdAt: Date.now(), by: Store.uid || null };
  }
  function addText(zone, pos) {
    const z = S.zones[zone]; if (!z) return null;
    if (view() === 'all') setView(UI.view0 === 'stream' ? 'stream' : 'tab');   // 전체(영상 격자)에는 글 위젯이 안 보이므로 작업대로
    const w = 300, h = 180; const p = pos || freeSpot(zone, w, h); const id = uid('w');
    tx('글 위젯 더하기', put => put('items', id, { kind: 'text', zone, x: p.x, y: p.y, w, h, z: M.topZ(zone) + 1, hidden: false, name: '', body: '', createdAt: Date.now(), by: Store.uid || null }), { quiet: true });
    requestAnimationFrame(() => { const e = elOf(id); const ed = e && $('.wbw-ed', e); if (ed) ed.focus(); select(id); });
    return id;
  }
  // 손 자리 아래의 구역 띠 → { zone, x, y } (위젯이 손 아래 가운데 오게)
  function dropAt(cx, cy, w = 300, h = 268) {
    const els = document.elementsFromPoint(cx, cy); const band = els.map(x => x.closest && x.closest('#st-inner .secband')).find(Boolean); if (!band) return null;
    const r = band.getBoundingClientRect(); return { zone: band.dataset.sec, band, x: snap(cx - r.left - band.clientLeft - w / 2), y: snap(Math.max(36, cy - r.top - band.clientTop - 16)) };
  }
  function markDrop(band) { $$('#st-inner .secband.drop').forEach(b => { if (b !== band) b.classList.remove('drop'); }); if (band) band.classList.add('drop'); }
  // v2.3 Ctrl+V → 캔버스에 바로(작가 건의 ‘상자는 모바일용’): 마우스가 구역 띠 위에 있으면 그 자리에, 아니면 지금 구역의 빈 자리에. 재생목록은 유튜브에 물어 펼친다. 구역이 없으면 false(→ 상자).
  const lastP = { x: -1, y: -1 };
  document.addEventListener('pointermove', ev => { if (ev.pointerType === 'touch') return; lastP.x = ev.clientX; lastP.y = ev.clientY; }, { passive: true });
  function pasteAt(text) {
    if (UI.guide) return false;
    const entries = YT.read(text); if (!entries.length) return false;
    const d = lastP.x >= 0 ? dropAt(lastP.x, lastP.y) : null; const z = d ? S.zones[d.zone] : curZone(); if (!z) return false;
    const pos = d ? { x: d.x, y: d.y } : null;
    putVideosAt(entries, z, pos);
    return true;
  }
  function putVideosAt(entries, z, pos) {
    const land = ents => {
      const r = putEntries(ents, z.id, pos, null); if (r.added.length) setZone(z.id);
      const parts = []; if (r.added.length) parts.push(`영상 ${r.added.length}개를 ‘${z.name}’에 놓았어요`); if (r.filled.length) parts.push(r.added.length ? `${r.filled.length}개는 이미 있어 채우기만` : (r.filled.length === 1 ? '이미 있는 영상이에요 — 제목 · 채널 · 길이만 채워요' : `이미 있는 영상 ${r.filled.length}개 — 채우기만`));
      U.toast(parts.join(' · ') || '담을 영상이 없어요', 3200, r.added.length ? { label: '되돌리기', fn: undo } : null);
      if (r.added.length) requestAnimationFrame(() => select(r.added[r.added.length - 1]));
    };
    const lists = entries.filter(e => e.kind === 'playlist' && typeof YTAPI !== 'undefined' && YTAPI.ok());
    const now = entries.filter(e => !lists.includes(e)); if (now.length) land(now);
    if (lists.length) { U.toast(lists.length === 1 ? '재생목록을 읽는 중…' : `재생목록 ${lists.length}개를 읽는 중…`, 2500); YT.expand(lists).then(x => { if (x.entries.length) land(x.entries); x.lists.filter(l => l.failed).forEach(() => U.toast('재생목록을 읽지 못했어요 — 비공개 목록이면 ‘일부 공개’로 바꾸거나 담기 단추로', 4500)); }); }
  }
  /* ---------- v2.6 스크랩존: 붙여넣기 · 끌어 놓기 · 그림 올리기 · v2.7 파일 올리기 ---------- */
  // 읽은 것(Scrap.read) → 구역에. 링크는 손 자리부터 세로로(대표 그림이 있으면 카드로 옆에) · 링크 없는 글은 메모 · 파일은 한 줄로 이어서(올리는 중) · 영상은 영상 위젯 · 그림은 줄여 저장
  function placeScrap(r, zoneId, pos) {
    const z = S.zones[zoneId]; if (!z) return false;
    const added = [], dup = [];
    const links = r.links.filter(l => { const ex = M.findUrl(l.url); if (ex) { dup.push(ex.id); return false; } return true; });
    let cur = pos ? { x: pos.x, y: pos.y } : null;   // 다음 놓을 자리(한 줄 링크는 아래로 · 카드는 옆으로) — 있는 위젯과 겹치지 않게(freeNear)
    if (links.length || r.text) tx(null, put => {
      links.forEach(l => {
        const big = !!(l.image && Scrap.okUrl(l.image)), W = 300, H = big ? 268 : Scrap.ROW_H;
        const p = freeNear(zoneId, W, H, cur);
        const id = uid('w'); put('items', id, Scrap.newLink(l, zoneId, p, freeSpot)); added.push(id);
        if (cur) cur = big ? { x: p.x + W + 16, y: p.y } : { x: p.x, y: p.y + H + 8 };
      });
      if (r.text) { const p = freeNear(zoneId, 300, 180, cur); const id = uid('w'); put('items', id, { kind: 'text', zone: zoneId, x: p.x, y: p.y, w: 300, h: 180, z: M.topZ(zoneId) + 1, hidden: false, name: '', body: r.text.slice(0, 20000), createdAt: Date.now(), by: Store.uid || null }); added.push(id); if (cur) cur = { x: p.x, y: p.y + 188 }; }
    }, { quiet: true });
    if (r.uploads && r.uploads.length) { const at = cur; const fs = putFiles(r.uploads, z, (zz, W, H, extra) => freeNear(zz, W, H, at, extra)); if (cur && fs.length) { const l = fs[fs.length - 1].doc; cur = { x: l.x, y: l.y + l.h + 8 }; } }   // v2.7 파일 — 링크 아래로 이어서
    if (r.dirs) U.toast(r.dirs === 1 ? '폴더는 올릴 수 없어요 — 압축해서 올리거나 드라이브에 두고 링크로 넣어 주세요' : `폴더 ${r.dirs}개는 뺐어요 — 압축해서 올리거나 드라이브 링크로`, 4500);
    if (r.yt.length) putVideosAt(r.yt, z, freeNear(zoneId, 300, 268, cur || (pos ? pos : null)));
    if (added.length || dup.length) {
      const nl = added.length - (r.text ? 1 : 0);
      const parts = []; if (nl > 0) parts.push(`링크 ${nl}개`); if (r.text) parts.push('메모');
      const msg = parts.length ? `${parts.join(' · ')}를 ‘${z.name}’에 놓았어요` : '';
      U.toast([msg, dup.length ? (msg ? `이미 있는 링크 ${dup.length}개는 건너뜀` : (dup.length === 1 ? '이미 있는 링크예요' : `이미 있는 링크 ${dup.length}개`)) : ''].filter(Boolean).join(' · '), 3200, added.length ? { label: '되돌리기', fn: undo } : null);
      if (added.length) { setZone(z.id); requestAnimationFrame(() => select(added[added.length - 1])); } else if (dup.length) requestAnimationFrame(() => { select(dup[0]); flash(elOf(dup[0])); });
    }
    if (r.files.length) { const c0 = cur || pos; Scrap.addImages(r.files, zoneId, null, (zz, W, H, extra) => freeNear(zz, W, H, c0, extra), docs => putImages(docs, z), bad => putFiles(bad, z, (zz, W, H, extra) => freeNear(zz, W, H, c0, extra))); }
    return true;
  }
  // v2.7 파일들 → 파일 위젯(올리는 중)을 바로 놓고 차례로 올림(scrap.js). 같은 이름 · 크기가 이미 있으면 그것을 보여 줌. → [{ id, doc }]
  function putFiles(files, z, posFn) {
    return Scrap.addFiles(files, z.id, posFn, (list, dup) => {
      if (list.length) tx(list.length === 1 ? `‘${list[0].doc.name}’을 올려요 — ‘${z.name}’` : `파일 ${list.length}개를 ‘${z.name}’에 올려요`, put => list.forEach(d => put('items', d.id, d.doc)));
      if (dup.length) U.toast(list.length ? `이미 있는 파일 ${dup.length}개는 건너뜀` : (dup.length === 1 ? '이미 있는 파일이에요' : `이미 있는 파일 ${dup.length}개`), 3200);
      if (list.length) { setZone(z.id); requestAnimationFrame(() => select(list[list.length - 1].id)); } else if (dup.length) requestAnimationFrame(() => { select(dup[0]); flash(elOf(dup[0])); });
    });
  }
  function putImages(docs, z) {
    const ids = []; tx(docs.length === 1 ? `그림을 ‘${z.name}’에 놓았어요` : `그림 ${docs.length}개를 ‘${z.name}’에 놓았어요`, put => docs.forEach(doc => { const id = uid('w'); put('items', id, doc); ids.push(id); }));
    if (ids.length) { setZone(z.id); requestAnimationFrame(() => select(ids[ids.length - 1])); }
  }
  // 붙여넣기(스크랩존 · 글 칸 밖) — 마우스가 구역 띠 위면 그 자리, 아니면 지금 구역. 놓을 것이 없거나 구역이 없으면 false
  function pasteClip(dt) {
    if (UI.guide || M.space() !== 'scrap') return false;
    const r = Scrap.read(dt); if (!r.files.length && !r.uploads.length && !r.dirs && !r.links.length && !r.yt.length && !r.text) return false;
    const d = lastP.x >= 0 ? dropAt(lastP.x, lastP.y) : null; const z = d ? S.zones[d.zone] : curZone(); if (!z) return false;
    return placeScrap(r, z.id, d ? { x: d.x, y: d.y } : null);
  }
  // 끌어 놓기(스크랩존) — 그림 · 파일(v2.7) · 주소창의 주소 · 웹 페이지의 링크 · 글을 구역 띠에
  function wireDrop(cv) {
    const ok = ev => M.space() === 'scrap' && !UI.guide && view() !== 'all' && ev.dataTransfer && [...ev.dataTransfer.types].some(t => t === 'Files' || t === 'text/uri-list' || t === 'text/plain' || t === 'text/html');
    // v2.9(작가 12/8 ‘파일을 끌어 놓으면 그냥 열려 버림’): 판 어디에 놓아도 받는다 — 구역 띠 위면 그 자리, 아니면 지금 구역의 빈 자리(띠에 불이 들어옴)
    const curBand = () => { const z = curZone(); return z ? $(`#st-inner .secband[data-sec="${CSS.escape(z.id)}"]`) : null; };
    cv.addEventListener('dragover', ev => { if (!ok(ev)) return; ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; const d = dropAt(ev.clientX, ev.clientY); markDrop(d ? d.band : curBand()); });
    cv.addEventListener('dragleave', ev => { if (!ev.relatedTarget || !cv.contains(ev.relatedTarget)) markDrop(null); });
    // 판 밖(차례 · 상자 · 영상함 판 …)에 파일을 떨어뜨려도 브라우저가 그 파일을 열어 앱을 떠나지 않게 — 받는 곳(판 · 문서 창 편집기)이 먼저 받으면 그대로
    const hasFiles = ev => !!ev.dataTransfer && [...ev.dataTransfer.types].includes('Files');
    document.addEventListener('dragover', ev => { if (!hasFiles(ev) || ev.defaultPrevented) return; ev.preventDefault(); ev.dataTransfer.dropEffect = 'none'; });
    document.addEventListener('drop', ev => { if (!hasFiles(ev) || ev.defaultPrevented) return; ev.preventDefault(); markDrop(null); U.toast(M.space() === 'scrap' ? '파일은 판 위에 놓아 주세요' : '파일은 스크랩존 판에 놓아 주세요 — 위 띠의 ‘스크랩존’', 3200); });
    cv.addEventListener('drop', ev => { if (!ok(ev)) return; ev.preventDefault(); const d = dropAt(ev.clientX, ev.clientY); markDrop(null); const z = d ? S.zones[d.zone] : curZone(); if (!z) { U.toast('놓을 구역이 없어요 — 구역을 먼저 만들어 주세요'); return; } const r = Scrap.read(ev.dataTransfer); if (!r.files.length && !r.uploads.length && !r.dirs && !r.links.length && !r.yt.length && !r.text) return; placeScrap(r, z.id, d ? { x: d.x, y: d.y } : null); });
  }
  function pickImages(zoneId) {
    const z = S.zones[zoneId]; if (!z) return;
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
    inp.addEventListener('change', () => { if (inp.files && inp.files.length) Scrap.addImages(inp.files, zoneId, null, (zz, W, H, extra) => freeSpot(zz, W, H, extra), docs => putImages(docs, z), bad => putFiles(bad, z, (zz, W, H, extra) => freeSpot(zz, W, H, extra))); });
    inp.click();
  }
  // v2.7 ‘＋ 위젯 › 파일 올리기…’ — 아무 파일이나 여럿. 그림(png · jpg …)은 그림 위젯으로(줄여 저장), 나머지는 원본 그대로 파일 위젯으로
  function pickFiles(zoneId) {
    const z = S.zones[zoneId]; if (!z) return;
    const inp = document.createElement('input'); inp.type = 'file'; inp.multiple = true;
    inp.addEventListener('change', () => {
      const fs = [...(inp.files || [])]; if (!fs.length) return; const spot = (zz, W, H, extra) => freeSpot(zz, W, H, extra);
      const rest = fs.filter(f => !Scrap.isImg(f)), imgs = fs.filter(f => Scrap.isImg(f));
      if (rest.length) putFiles(rest, z, spot);
      if (imgs.length) Scrap.addImages(imgs, zoneId, null, spot, docs => putImages(docs, z), bad => putFiles(bad, z, spot));
    });
    inp.click();
  }
  // 담을 것들을 구역에 놓는다(이미 있는 영상은 새로 만들지 않고 제목 · 썸네일만 채움). → { added, filled }
  function putEntries(entries, zone, pos, label) {
    const added = [], filled = [];
    tx(label || null, put => {
      let p = pos; let k = 0;
      entries.forEach(e => {
        const ex = M.findVid(e.vid);
        if (ex) { if (needFill(ex, e)) put('items', ex.id, mergeIn(ex, e)); filled.push(ex.id); return; }
        const id = uid('w'); const doc = newVideo(e, zone, p ? { x: p.x + (k % 3) * 16, y: p.y + (k % 3) * 16 } : null); put('items', id, doc); added.push(id); k++;
      });
    }, { quiet: true });
    if (typeof YTAPI !== 'undefined' && added.length) YTAPI.fillSoon();
    return { added, filled };
  }

  /* ---------- 탭 · 구역 · 소분류 손질 ---------- */
  function pickTab(id) {
    const t = S.tabs[id]; if (!t) return;
    if (view() === 'stream' && t.page === UI.page && $(`#st-inner .vb-tsec[data-tsec="${CSS.escape(id)}"]`)) { select(null); adoptTab(id); V.streamTab = id; jump(id, true); return; }   // 이어보기: 그 탭 자리로 굴러감
    UI.tab = id; UI.page = t.page; saveUI(); select(null); App.render();
  }
  async function addTab() {
    const page = curPage(); if (!page) return;
    const name = await U.prompt('새 탭', '이름', ''); if (!name) return;
    const tid = uid('t'), zid = uid('z');
    tx('탭 더하기', put => { put('tabs', tid, { page: page.id, name, order: M.nextOrder(M.tabsOf(page.id)), createdAt: Date.now() }); put('zones', zid, { tab: tid, name: '기본', order: 1024, createdAt: Date.now() }); }, { quiet: true });
    if (view() === 'stream') { UI.tab = tid; saveUI(); select(null); V.jumpSmooth = true; App.render(); return; }   // 이어보기: 새 탭 자리로 굴러감(render가 맞춤)
    pickTab(tid);
  }
  function stepPage(d) { const list = M.pagesInToc(), page = curPage(); const i = list.findIndex(p => page && p.id === page.id); const n = list[i + d]; if (n) App.goPage(n.id); }
  async function renameTab(id) { const t = S.tabs[id]; if (!t) return; const v = await U.prompt('탭 이름', '이름', t.name); if (!v) return; tx('탭 이름', put => put('tabs', id, Object.assign({}, S.tabs[id], { name: v })), { quiet: true }); }
  async function tabMenu(id, x, y) {
    const t = S.tabs[id]; if (!t) return; const empty = M.countTab(id) === 0;
    const r = await U.menu([{ header: t.name }, { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, { id: 'del', label: empty ? '탭 지우기' : '탭 지우기 — 비어 있을 때만', icon: 'trash', danger: empty, dim: !empty }], x, y);
    if (r === 'rename') renameTab(id);
    else if (r === 'del' && empty) { const zs = M.zonesOf(id); tx(`‘${t.name}’ 탭을 지웠어요`, (put, del) => { zs.forEach(z => del('zones', z.id)); del('tabs', id); }); if (UI.tab === id) { UI.tab = null; } App.render(); }
  }
  async function addZone(tabId) {
    const page = curPage(); const tab = tabId && S.tabs[tabId] ? S.tabs[tabId] : curTab(page); if (!tab) { addTab(); return; }
    const name = await U.prompt(`새 구역 — ‘${tab.name}’ 탭에`, '이름', ''); if (!name) return;
    const zid = uid('z'); tx('구역 더하기', put => put('zones', zid, { tab: tab.id, name, order: M.nextOrder(M.zonesOf(tab.id)), createdAt: Date.now() }), { quiet: true });
    if (view() === 'stream' && UI.tab !== tab.id) adoptTab(tab.id);
    UI.zone[tab.id] = zid; saveUI();
    setTimeout(() => { const b = $(`#st-inner .secband[data-sec="${CSS.escape(zid)}"]`); if (b) revealEl(b); }, 60);   // 다시 그린 뒤
  }
  async function renameZone(id) { const z = S.zones[id]; if (!z) return; const v = await U.prompt('구역 이름', '이름', z.name); if (!v) return; tx('구역 이름', put => put('zones', id, Object.assign({}, S.zones[id], { name: v })), { quiet: true }); }
  async function zoneMenu(id, x, y) {
    const z = S.zones[id]; if (!z) return; const n = M.itemsOf(id).length; const zs = M.zonesOf(z.tab); const i = zs.findIndex(q => q.id === id);
    const r = await U.menu([{ header: `구역 — ${z.name}` }, { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, { id: 'up', label: '위로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '아래로', icon: 'down', dim: i >= zs.length - 1 }, 'sep', { id: 'del', label: n ? '구역 지우기 — 비어 있을 때만' : '구역 지우기', icon: 'trash', danger: !n, dim: !!n }], x, y);
    if (r === 'rename') renameZone(id);
    else if ((r === 'up' && i > 0) || (r === 'down' && i < zs.length - 1)) { const j = r === 'up' ? i - 1 : i + 1; const a = zs[i], b = zs[j]; tx('구역 차례', put => { put('zones', a.id, Object.assign({}, a, { order: b.order || 0 })); put('zones', b.id, Object.assign({}, b, { order: a.order || 0 })); }, { quiet: true }); }
    else if (r === 'del' && !n) tx(`‘${z.name}’ 구역을 지웠어요`, (put, del) => del('zones', id));
  }
  async function bandMenu(zoneId, x, y) {
    const r = await U.menu([{ id: 'text', label: '여기에 글 위젯', icon: 'type' }, { id: 'paste', label: '영상 링크 붙여넣기…', icon: 'clip' }, 'sep', { id: 'box', label: '상자 열기', svg: 'drawer' }], x, y);
    if (r === 'text') { const d = dropAt(x, y, 300, 180); addText(zoneId, d ? { x: d.x, y: d.y } : null); }
    else if (r === 'paste') App.pasteDialog(zoneId);
    else if (r === 'box') Box.open(true);
  }
  async function renamePage() { const p = curPage(); if (!p) return; const v = await U.prompt('소분류 이름', '이름', p.name); if (!v) return; tx('소분류 이름', put => put('pages', p.id, Object.assign({}, S.pages[p.id], { name: v })), { quiet: true }); }
  async function pageMenu(x, y) { const r = await U.menu([{ id: 'rename', label: '이름 바꾸기', icon: 'edit' }], x, y); if (r === 'rename') renamePage(); }

  return { V, view, setView, goTo, jump, adoptTab, render, curPage, curTab, curZone, setZone, select, elOf, freeSpot, closeWidget, showWidget, removeWidget, renameWidget, widgetMenu, dropAt, markDrop, putEntries, pasteAt, pasteClip, placeScrap, pickImages, pickFiles, putFiles, addText, newVideo, pickTab, addTab, tabMenu, addZone, renameZone, renameTab, stepPage, title, fitBand, PLAY };
})();
