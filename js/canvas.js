/* ============================================================
   canvas.js · 작업대 — 소분류 페이지(탭 줄 · 구역 띠) 위에 위젯(영상 · 글)을 놓고 끌고 겹친다.
     모양은 작업실 견본 그대로(.carband.carpage.wbdesk › .carhead · .wbnav.wbn-a · .secband + .lab · .wbw) — 영상함만의 것은 vbox.css.
     규칙: 머리줄을 끌면 옮겨지고 놓을 때 8px 눈금 · 모서리를 끌면 크기 · 누른 것이 맨 위 · X는 닫기만(레이어 창에서 다시 켬) · 지우기는 레이어 창에서.
   ============================================================ */
const Canvas = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const PLAY = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>';
  const MIN = { w: 184, h: 96 }, GRID = 8, BAND_MIN = 248;
  const V = { sel: null, drag: null, editing: null, lastZone: {} };
  const KIND = { video: { n: '영상', icon: null }, text: { n: '글', icon: 'type' } };
  const snap = v => Math.max(0, Math.round(v / GRID) * GRID);
  const innerEl = () => $('#st-inner');
  const wNow = id => { const w = S.items[id]; return w && !w.trashed ? w : null; };

  /* ---------- 지금 보는 곳 ---------- */
  function curPage() { let p = S.pages[UI.page]; if (!p) { p = M.pages()[0] || null; UI.page = p ? p.id : null; } return p; }
  function curTab(page) { if (!page) return null; const tabs = M.tabsOf(page.id); let t = S.tabs[UI.tab]; if (!t || t.page !== page.id) { t = tabs[0] || null; UI.tab = t ? t.id : null; } return t; }
  function curZone() { const p = curPage(), t = curTab(p); if (!t) return null; const zs = M.zonesOf(t.id).filter(z => !z.off); let z = S.zones[UI.zone[t.id]]; if (!z || z.tab !== t.id || z.off) z = zs[0] || null; return z; }
  function setZone(zoneId) { const z = S.zones[zoneId]; if (!z) return; UI.zone[z.tab] = z.id; saveUI(); paintLabs(); if (typeof Layers !== 'undefined') Layers.render(); }

  /* ---------- 그리기 ---------- */
  function render() {
    const inner = innerEl(); if (!inner) return;
    const page = curPage();
    let cb = $(':scope > .carband.carpage.wbdesk', inner);
    if (!page) { inner.innerHTML = ''; inner.appendChild(emptyPage()); return; }
    $$(':scope > .vb-nopage', inner).forEach(x => x.remove());
    if (!cb) { cb = el('<div class="carband carpage wbdesk"></div>'); inner.appendChild(cb); }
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
    $('.cstat', head).textContent = `작업대 · 탭 ${tabs.length} · 구역 ${zones.length} · 위젯 ${nW}`;
    // 탭 줄
    let nav = $(':scope > .wbnav.wbn-a', cb);
    if (!nav) { nav = el('<div class="wbnav wbn-a" role="tablist" aria-label="탭"></div>'); cb.appendChild(nav); }
    nav.hidden = !UI.tabrow;
    if (!nav.classList.contains('sorting')) {   // 탭 끌어 차례 중에는 다시 그리지 않는다
    nav.innerHTML = tabs.map(t => `<button type="button" role="tab" class="${tab && t.id === tab.id ? 'on' : ''}" data-tab="${esc(t.id)}" data-id="${esc(t.id)}" title="두 번 누르면 이름 바꾸기 · 우클릭 메뉴 · 끌어서 차례">${esc(t.name)}<span class="n">${M.countTab(t.id)}</span></button>`).join('') + `<button type="button" class="add" title="탭 더하기">${ic('plus')}</button>`;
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
    // 구역 띠
    const keep = new Map(); $$(':scope > .secband', cb).forEach(b => keep.set(b.dataset.sec, b));
    let after = nav;
    zones.forEach(z => {
      let band = keep.get(z.id); keep.delete(z.id);
      if (!band) band = bandEl(z);
      if (band.previousElementSibling !== after) after.after(band);
      after = band;
      paintBand(band, z, zones.length);
    });
    keep.forEach(b => b.remove());
    let hint = $(':scope > .vb-notab', cb);
    if (!tab) { if (!hint) { hint = el(`<div class="vb-notab"><p>이 소분류에는 아직 탭이 없어요.</p><button type="button" class="ibtn primary">${ic('plus')}<span>첫 탭 만들기</span></button></div>`); $('button', hint).addEventListener('click', () => addTab()); cb.appendChild(hint); } }
    else if (hint) hint.remove();
    paintLabs();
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
  const title = w => w.kind === 'video' ? (w.title || `제목 없음 · ${w.vid}`) : (w.name || KIND.text.n);
  function widgetEl(w) {
    const e = el(`<div class="wbw k-${esc(w.kind)}" data-wb="${esc(w.id)}" role="group"><div class="wbw-h fhead" title="끌어서 옮기기 · 두 번 누르면 이름 · 우클릭 메뉴"><span class="wbw-ic">${w.kind === 'video' ? PLAY : ic(KIND.text.icon)}</span><b class="wbw-t fname"></b><button type="button" class="wbw-x fbtn" title="닫기 — 눈 끄기 (지우기는 레이어 창에서)" aria-label="닫기">${ic('x', '')}</button></div><div class="wbw-b"></div><span class="wbw-rz" aria-hidden="true" title="끌어서 크기"></span></div>`);
    place(e, w); wire(e, w.id); fillBody(e, w);
    return e;
  }
  function place(e, w) { e.style.left = (w.x || 0) + 'px'; e.style.top = (w.y || 0) + 'px'; e.style.width = (w.w || 300) + 'px'; e.style.height = (w.h || 180) + 'px'; e.style.zIndex = String(w.z || 0); }
  function paint(e, w) {
    const sig = JSON.stringify([w.title, w.name, w.vid, w.channel, w.dur, w.kind2, M.thumbSrc(w), w.memo, w.body, w.url]);
    e.classList.toggle('sel', V.sel === w.id);
    e.setAttribute('aria-label', `${title(w)} — ${(KIND[w.kind] || KIND.text).n} 위젯`);
    const t = $('.wbw-t', e); if (t && !t.classList.contains('editing')) t.textContent = title(w);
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
    head.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); widgetMenu(id, ev.clientX, ev.clientY); });
    U.longPress(head, ev => widgetMenu(id, ev.clientX, ev.clientY));
    head.addEventListener('dblclick', ev => { if (ev.target.closest('.wbw-x')) return; renameWidget(id); });
    $('.wbw-b', e).addEventListener('contextmenu', ev => { if (ev.target.closest('[contenteditable]')) return; ev.preventDefault(); ev.stopPropagation(); widgetMenu(id, ev.clientX, ev.clientY); });
    let s0 = null;
    U.drag(head, {
      skip: ev => !!ev.target.closest('.wbw-x') || $('.wbw-t', e).classList.contains('editing'),
      onStart: mv => { const w = wNow(id), band = e.closest('.secband'); if (!w || !band) return; s0 = { x: w.x || 0, y: w.y || 0, cx: mv.clientX, cy: mv.clientY, band }; V.drag = { id }; e.classList.add('moving'); },
      onMove: mv => { if (!s0) return; const nx = Math.max(0, s0.x + mv.clientX - s0.cx), ny = Math.max(0, s0.y + mv.clientY - s0.cy); e.style.left = nx + 'px'; e.style.top = ny + 'px'; const need = ny + e.offsetHeight + 36; if (need > s0.band.offsetHeight) s0.band.style.height = need + 'px'; },
      onEnd: () => { e.classList.remove('moving'); const st = s0; s0 = null; V.drag = null; if (!st) return; const w = wNow(id); if (!w) return; const nx = snap(parseFloat(e.style.left) || 0), ny = snap(parseFloat(e.style.top) || 0); if (nx === (w.x || 0) && ny === (w.y || 0)) { place(e, w); fitBand(st.band); return; } tx('위젯 옮기기', put => put('items', id, Object.assign({}, w, { x: nx, y: ny })), { quiet: true }); }
    });
    let r0 = null;
    U.drag(rz, {
      onStart: mv => { if (!wNow(id)) return; r0 = { w: e.offsetWidth, h: e.offsetHeight, cx: mv.clientX, cy: mv.clientY, band: e.closest('.secband') }; e.classList.add('sizing'); },
      onMove: mv => { if (!r0) return; e.style.width = Math.max(MIN.w, Math.round((r0.w + mv.clientX - r0.cx) / GRID) * GRID) + 'px'; e.style.height = Math.max(MIN.h, Math.round((r0.h + mv.clientY - r0.cy) / GRID) * GRID) + 'px'; },
      onEnd: () => { e.classList.remove('sizing'); const st = r0; r0 = null; if (!st) return; const w = wNow(id); if (!w) return; const nw = e.offsetWidth, nh = e.offsetHeight; if (nw === w.w && nh === w.h) return; tx('위젯 크기', put => put('items', id, Object.assign({}, w, { w: nw, h: nh })), { quiet: true }); }
    });
  }
  function elOf(id) { return $(`#st-inner .wbw[data-wb="${CSS.escape(id)}"]`); }
  function select(id, scroll = true) {
    if (V.sel === id) { if (scroll && id) { const e = elOf(id); if (e) e.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); } return; }
    V.sel = id; $$('#st-inner .wbw.sel').forEach(x => x.classList.remove('sel'));
    if (id) { const e = elOf(id); if (e) { e.classList.add('sel'); if (scroll) e.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); } }
    if (typeof Layers !== 'undefined') Layers.paintSel();
  }
  function raise(id) { const w = wNow(id); if (!w) return; const top = M.topZ(w.zone); if ((w.z || 0) >= top && M.liveOf(w.zone).filter(i => (i.z || 0) === top).length === 1) return; Store.write('items', id, Object.assign({}, w, { z: top + 1 })); const e = elOf(id); if (e) e.style.zIndex = String(top + 1); }
  function closeWidget(id) { const w = wNow(id); if (!w) return; tx(`‘${title(w)}’을 닫았어요 — 레이어 창에서 다시 켜요`, put => put('items', id, Object.assign({}, w, { hidden: true }))); if (V.sel === id) select(null); }
  function showWidget(id) { const w = S.items[id]; if (!w) return; tx(`‘${title(w)}’을 다시 켰어요`, put => put('items', id, Object.assign({}, w, { hidden: false, z: M.topZ(w.zone) + 1 })), { quiet: true }); }
  function removeWidget(id) { const w = S.items[id]; if (!w) return; tx(`‘${title(w)}’을 지웠어요`, (put, del) => del('items', id)); if (V.sel === id) select(null); }
  async function renameWidget(id) {
    const w = wNow(id); if (!w) return;
    const v = await U.prompt(w.kind === 'video' ? '영상 제목' : '글 위젯 이름', '이름', w.kind === 'video' ? (w.title || '') : (w.name || ''));
    if (v == null) return; const cur = wNow(id); if (!cur) return;
    tx('이름 바꾸기', put => put('items', id, Object.assign({}, cur, w.kind === 'video' ? { title: v } : { name: v })), { quiet: true });
  }
  async function widgetMenu(id, x, y) {
    const w = wNow(id); if (!w) return;
    const items = [{ header: title(w) }];
    if (w.kind === 'video') items.push({ id: 'memo', label: '메모 쓰기', svg: 'memo' }, { id: 'rename', label: '제목 바꾸기', icon: 'edit' });
    else items.push({ id: 'rename', label: '이름 바꾸기', icon: 'edit' });
    items.push('sep', { id: 'close', label: '닫기 — 눈 끄기', icon: 'eyeoff', hint: 'X' }, { id: 'layers', label: '레이어 창에서 보기', icon: 'layers', dim: true, hint: '지우기는 거기서' });
    const r = await U.menu(items, x, y);
    if (r === 'memo') { const e = elOf(id); const m = e && $('.vb-memo', e); if (m) { m.focus(); const sel = window.getSelection(); if (sel && m.lastChild) { sel.selectAllChildren(m); sel.collapseToEnd(); } } }
    else if (r === 'rename') renameWidget(id);
    else if (r === 'close') closeWidget(id);
    else if (r === 'layers') { Layers.open(true); select(id); }
  }

  /* ---------- 새 위젯 · 놓기 ---------- */
  function freeSpot(zone, w, h) {   // 구역 안 빈 자리(왼쪽 위부터 줄맞춰)
    const live = M.liveOf(zone); const taken = live.map(i => ({ x: i.x || 0, y: i.y || 0, w: i.w || 300, h: i.h || 180 }));
    const hit = (x, y) => taken.some(t => x < t.x + t.w + 8 && x + w + 8 > t.x && y < t.y + t.h + 8 && y + h + 8 > t.y);
    for (let y = 40; y < 4000; y += 16) for (let x = 24; x < 1200; x += 16) if (!hit(x, y)) return { x: snap(x), y: snap(y) };
    return { x: 24, y: 40 };
  }
  function newVideo(entry, zone, pos) {   // entry: {vid, kind, url?, title, channel, dur, th} → 위젯 문서
    const url = entry.url || YT.url({ vid: entry.vid, kind: entry.kind || 'video', t: entry.t || '' });
    const w = 300, h = 268; const p = pos || freeSpot(zone, w, h);
    return { kind: 'video', zone, x: p.x, y: p.y, w, h, z: M.topZ(zone) + 1, hidden: false, vid: entry.vid, kind2: entry.kind || 'video', url, title: entry.title || '', tguess: !!(entry.tguess && entry.title), channel: entry.channel || '', dur: entry.dur || '', thumb: entry.thumb && entry.thumb.k === 'url' ? entry.thumb : null, memo: '', createdAt: Date.now(), by: Store.uid || null };
  }
  function addText(zone, pos) {
    const z = S.zones[zone]; if (!z) return null;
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
    const land = ents => {
      const r = putEntries(ents, z.id, pos, null);
      const parts = []; if (r.added.length) parts.push(`영상 ${r.added.length}개를 ‘${z.name}’에 놓았어요`); if (r.filled.length) parts.push(r.added.length ? `${r.filled.length}개는 이미 있어 채우기만` : (r.filled.length === 1 ? '이미 있는 영상이에요 — 제목 · 채널 · 길이만 채워요' : `이미 있는 영상 ${r.filled.length}개 — 채우기만`));
      U.toast(parts.join(' · ') || '담을 영상이 없어요', 3200, r.added.length ? { label: '되돌리기', fn: undo } : null);
      if (r.added.length) requestAnimationFrame(() => select(r.added[r.added.length - 1]));
    };
    const lists = entries.filter(e => e.kind === 'playlist' && typeof YTAPI !== 'undefined' && YTAPI.ok());
    const now = entries.filter(e => !lists.includes(e)); if (now.length) land(now);
    if (lists.length) { U.toast(lists.length === 1 ? '재생목록을 읽는 중…' : `재생목록 ${lists.length}개를 읽는 중…`, 2500); YT.expand(lists).then(x => { if (x.entries.length) land(x.entries); x.lists.filter(l => l.failed).forEach(() => U.toast('재생목록을 읽지 못했어요 — 비공개 목록이면 ‘일부 공개’로 바꾸거나 담기 단추로', 4500)); }); }
    return true;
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
  function pickTab(id) { const t = S.tabs[id]; if (!t) return; UI.tab = id; UI.page = t.page; saveUI(); select(null); App.render(); }
  async function addTab() {
    const page = curPage(); if (!page) return;
    const name = await U.prompt('새 탭', '이름', ''); if (!name) return;
    const tid = uid('t'), zid = uid('z');
    tx('탭 더하기', put => { put('tabs', tid, { page: page.id, name, order: M.nextOrder(M.tabsOf(page.id)), createdAt: Date.now() }); put('zones', zid, { tab: tid, name: '기본', order: 1024, createdAt: Date.now() }); }, { quiet: true });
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
  async function addZone() {
    const page = curPage(), tab = curTab(page); if (!tab) { addTab(); return; }
    const name = await U.prompt('새 구역', '이름', ''); if (!name) return;
    const zid = uid('z'); tx('구역 더하기', put => put('zones', zid, { tab: tab.id, name, order: M.nextOrder(M.zonesOf(tab.id)), createdAt: Date.now() }), { quiet: true });
    UI.zone[tab.id] = zid; saveUI();
    requestAnimationFrame(() => { const b = $(`#st-inner .secband[data-sec="${CSS.escape(zid)}"]`); if (b) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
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

  return { V, render, curPage, curTab, curZone, setZone, select, elOf, closeWidget, showWidget, removeWidget, renameWidget, widgetMenu, dropAt, markDrop, putEntries, pasteAt, addText, newVideo, pickTab, addTab, addZone, renameZone, renameTab, stepPage, title, fitBand, PLAY };
})();
