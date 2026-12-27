/* ============================================================
   canvas.js · 작업대 — 소분류 페이지(탭 줄 · 구역 띠) 위에 위젯(영상 · 글)을 놓고 끌고 겹친다.
     모양은 작업실 견본 그대로(.carband.carpage.wbdesk › .carhead · .wbnav.wbn-a · .secband + .lab · .wbw) — 영상함만의 것은 vbox.css.
     규칙: 머리줄을 끌면 옮겨지고 놓을 때 8px 눈금 · 모서리를 끌면 크기 · 누른 것이 맨 위 · X는 닫기만(레이어 창에서 다시 켬) · 지우기는 레이어 창에서.
     v2.4 보기 셋(주소 줄 [탭 | 이어보기 | 전체] — UI.view, 이 기기만): 탭 = 지금 탭의 구역 띠들 · 이어보기 = 이 소분류의 탭을 위아래로 이어서(탭 머리 줄 › 그 탭의 구역 띠들,
       탭 줄은 화면 맨 위 탭을 따라감 · 탭을 누르면 그 자리로 굴러감) · 전체 = 이 소분류의 영상 전부를 띠 없이 썸네일 격자로(카드 = 썸네일 · 제목 · 탭 › 구역 꼬리표, 누르면 작업대의 그 자리로).
     v2.5 미리보기 칸(왼쪽 기둥 — 탭마다 작은 그림)은 preview.js. 여기서는 탭 메뉴를 내주고(tabMenu), 지금 탭이 바뀌면 그 테를 옮김(adoptTab → Preview.mark).
     v2.6 스크랩존(위 띠 둘째 탭 — 같은 판, 따로 쓰는 차례): 링크 · 그림 위젯과 붙여넣기 · 끌어 놓기 읽기는 scrap.js. 여기서는 그리기 · 메뉴 · 놓기(placeScrap)를 잇는다.
     v2.7 파일 위젯(원본 그대로 파일 저장소에 — 링크와 같은 모양): putFiles · pickFiles.
     v3 그룹(작가 앱 작업대의 ‘그룹’ — 상자는 groups.js): 구역 띠에 상자(.frame)를 그리고 안의 위젯은 상자 안쪽(.fcanvas)에 · 위젯 이름 줄을 끌어 상자 안에 놓으면 들어가고 밖에 놓으면 나옴
       (손이 올라간 상자에 진한 테 + ‘이름’에 넣기 · 놓일 자리가 상자 밖이면 상자가 미리 커져 보임 — 작가 v7.1) · 상자 위에 붙여넣거나 끌어 놓으면 그 상자 안으로(상자 안의 것 아래).
     v3 구역 끄기 · 켜기(작가 앱 작업실 견본 v7.3 그대로): 구역의 off — 이어보기에서 이름표만 남기고 접힘(이름표 끝 눈 · 레이어 창 구역 줄 눈 · 구역 메뉴) · 전체에서 빠짐 · 탭 보기는 그대로.
       꺼 둔 구역에 새로 놓으면(이어보기 · 전체) 그 구역을 함께 켬(wake — 되돌리기 한 번).
   ============================================================ */
const Canvas = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const PLAY = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>';
  const MIN = { w: 184, h: 96 }, GRID = 8, BAND_MIN = 248, STRIP = 40;   // v3 STRIP = 꺼 둔 구역(이어보기)의 접힌 띠 높이 — 이름표만(작가 wb.js STRIP.desk)
  const V = { sel: null, drag: null, editing: null, lastZone: {}, lastPage: null, streamTab: null, hold: false, holdT: 0, spyRaf: 0, spy: false, jumpSmooth: false, zoneIn: null, zoneBusy: false };
  const VIEWS = ['tab', 'stream', 'all'];
  const view = () => (VIEWS.includes(UI.view) ? UI.view : 'tab');
  const canvasEl = () => $('#st-canvas');
  const reduceMo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KIND = { video: { n: '영상', icon: null }, text: { n: '글', icon: 'type' }, link: { n: '링크', icon: 'link' }, image: { n: '그림', icon: 'image' }, file: { n: '파일', icon: 'upload' }, doc: { n: '문서', icon: null }, tarae: { n: '타래', icon: null }, mood: { n: '무드보드', icon: 'palette' }, snip: { n: '메모 보드', icon: 'board' }, kw: { n: '키워드 보관함', icon: 'tag' }, chk: { n: '체크리스트', icon: 'checks' }, quest: { n: '퀘스트', icon: 'quest' }, shots: { n: '장면 묶음', icon: 'shots' }, book: { n: '책', icon: 'bookw' } };   // v9.9 책(book.js)   // v2.6 링크 · 그림 · v2.7 파일은 스크랩존(scrap.js) · v2.8 문서(docs.js) · v4 타래(tarae.js)
  const snap = v => Math.max(0, Math.round(v / GRID) * GRID);
  // v4.2 텍스트(작가 12/9 14:32 ‘텍스트(및 서식)만 있는 위젯 — 문서 · 메모와 다름’ · 15:03 ‘(나) 방식 + 스케일 조절하는 바’) = 글 문서(kind text) + bare: 테 · 머리 · 바탕 없이 글자만
  //   글자를 끌면 옮김 · 두 번 누르면 고침(작가 편집기) · 한 번 누르면 점선 테 + 모서리 손잡이(글자째 배율 ts) · 오른쪽 변 막대(폭)
  const isBare = w => !!w && w.kind === 'text' && !!w.bare;
  const TS = { min: 0.5, max: 4 };
  const tsOf = w => { const v = +((w && w.ts) || 1); return Math.max(TS.min, Math.min(TS.max, isFinite(v) && v > 0 ? v : 1)); };
  const bareName = w => String((w && w.body) || '').split('\n').map(x => x.trim()).find(Boolean) || '텍스트';
  const innerEl = () => $('#st-inner');
  const wNow = id => { const w = S.items[id]; return w && !w.trashed ? w : null; };
  const gNow = id => S.groups[id] || null;   // v3 그룹
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 지금 보는 곳 ---------- */
  function curPage() { let p = S.pages[UI.page]; if (!p || M.pageSpace(p) !== M.space() || M.hid('page', p)) { p = M.pages()[0] || null; UI.page = p ? p.id : null; } return p; }
  function curTab(page) { if (!page) return null; const tabs = M.tabsOf(page.id); let t = S.tabs[UI.tab]; if (!t || t.page !== page.id || M.hid('tab', t)) { t = tabs[0] || null; UI.tab = t ? t.id : null; } return t; }
  function curZone() { const p = curPage(), t = curTab(p); if (!t) return null; const zs = M.zonesOf(t.id); let z = S.zones[UI.zone[t.id]]; if (!z || z.tab !== t.id) z = zs[0] || null; return z; }   // v3 꺼 둔 구역도 지금 구역일 수 있음(탭 보기는 그대로 보이고 · 이어보기 · 전체에서 거기에 놓으면 함께 켬)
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
    const bd = (typeof Board !== 'undefined' && Board.on()); cb.classList.toggle('wbboard', bd); { const cv0 = canvasEl(); if (cv0) cv0.classList.toggle('wbbd', bd); } if (typeof Board !== 'undefined') Board.paintBtn();   // v6.1 보드(작가 앱 css .carpage.wbboard · .canvas.wbbd 그대로)
    const tab = curTab(page);
    const tabs = M.tabsOf(page.id), zones = tab ? M.zonesOf(tab.id) : [];   // v3 탭 보기는 꺼 둔 구역도 그대로
    const nW = tab ? M.countTab(tab.id) : 0;
    // 머리
    let head = $(':scope > .carhead', cb);
    if (!head) {
      head = el(`<div class="carhead"><button type="button" class="ibtn carnav" disabled aria-label="앞 소분류">${ic('back')}</button><button type="button" class="cnm" title="두 번 누르면 이름 바꾸기"></button><span class="cstat"></span><span class="cbar"><i></i></span><button type="button" class="ibtn" data-addtab title="탭 더하기">${ic('plus')}<span>탭</span></button><button type="button" class="ibtn" data-addsec title="이 탭에 구역 더하기">${ic('plus')}<span>구역</span></button><button type="button" class="ibtn carnav" disabled aria-label="다음 소분류">${ic('fwd')}</button><button type="button" class="ibtn vb-hfind" data-find title="찾기 — 제목 · 채널 · 메모 · 이름으로 영상함 · 스크랩존 · 상자 전부 (Ctrl+F)">${ic('search')}<span>찾기</span></button></div>`);   // v4.5 찾기 — 이 줄 오른쪽 끝(작가 12/10 01:28 ‘검색 버튼은 이 줄 우측 끝에’)
      cb.appendChild(head);
      $('[data-addtab]', head).addEventListener('click', () => addTab());
      $('[data-addsec]', head).addEventListener('click', () => addZone());
      $('[data-find]', head).addEventListener('click', () => Find.open());   // v4.5
      $('.cnm', head).addEventListener('dblclick', () => renamePage());
      $('.cnm', head).addEventListener('contextmenu', ev => { ev.preventDefault(); pageMenu(ev.clientX, ev.clientY); });
      const nb = $$('.carnav', head); nb[0].addEventListener('click', () => stepPage(-1)); nb[1].addEventListener('click', () => stepPage(1));
    }
    $('.cnm', head).textContent = page.name;
    { const list = M.pagesInToc(), i = list.findIndex(p => p.id === page.id); const nb = $$('.carnav', head); nb[0].disabled = i <= 0; nb[1].disabled = i < 0 || i >= list.length - 1; nb[0].title = i > 0 ? `앞 소분류 — ${list[i - 1].name}` : '앞 소분류 없음'; nb[1].title = i >= 0 && i < list.length - 1 ? `다음 소분류 — ${list[i + 1].name}` : '다음 소분류 없음'; }
    const stc = typeof Story !== 'undefined' ? Story.cstat(page, tab, mode) : null;   // v8.1 이야기존 화 보드 · 원고
    if (stc) $('.cstat', head).textContent = stc;
    else if (bd) { const zids = (mode === 'stream' ? tabs : tab ? [tab] : []).reduce((a, t) => a.concat(M.zonesOf(t.id).map(z => z.id)), []); $('.cstat', head).textContent = `보드 · ${mode === 'stream' ? '이어보기 · ' : ''}탭 ${tabs.length} · 구역 ${zids.length} · 카드 ${Board.count(zids)}`; }   // v6.1 작업실 견본 ‘보드 · 구역 n · 카드 m’
    else if (mode === 'stream') { const zs = tabs.reduce((n, t) => n + M.zonesOf(t.id).length, 0), ws = tabs.reduce((n, t) => n + M.countTab(t.id), 0); $('.cstat', head).textContent = `이어보기 · 탭 ${tabs.length} · 구역 ${zs} · 위젯 ${ws}`; }
    else if (mode === 'all') $('.cstat', head).textContent = `전체 · 탭 ${tabs.length} · ${M.wide() ? '카드' : '영상'} ${allVideos(page).length}`;
    else $('.cstat', head).textContent = `작업대 · 탭 ${tabs.length} · 구역 ${zones.length} · 위젯 ${nW}`;
    cb.style.setProperty('--vb-headh', head.offsetHeight + 'px');   // 탭 줄은 머리 바로 아래에 붙는다(굴려도)
    // 탭 줄
    let nav = $(':scope > .wbnav.wbn-a', cb);
    if (!nav) { nav = el('<div class="wbnav wbn-a" role="tablist" aria-label="탭"></div>'); head.after(nav); }
    nav.hidden = !UI.tabrow || mode === 'all';
    if (!nav.classList.contains('sorting')) {   // 탭 끌어 차례 중에는 다시 그리지 않는다
    const fz = typeof Lock !== 'undefined' && Lock.frozen(), lkO = typeof Lock !== 'undefined' && M.space() === Lock.SP && !fz;   // v9.10 작업존 — 잠긴 채면 보이는 탭만 · [＋] 자리에 자물쇠 / 열려 있으면 누구나 보는 탭에 눈 표시
    nav.innerHTML = tabs.map(t => `<button type="button" role="tab" class="${tab && t.id === tab.id ? 'on' : ''}" data-tab="${esc(t.id)}" data-id="${esc(t.id)}" title="${lkO && Lock.pubTab(t) ? '누구나 보는 탭 · ' : ''}${mode === 'stream' ? '누르면 그 탭으로 굴러가요 · ' : ''}두 번 누르면 이름 바꾸기 · 우클릭 메뉴 · 끌어서 차례">${lkO && Lock.pubTab(t) ? `<span class="vb-pubt" aria-hidden="true">${ic('eye')}</span>` : ''}${typeof Story !== 'undefined' && Story.isHwa(t) ? `<span class="vb-hwt" title="${M.ms()} 탭(챕터) — 구역 = 화">${ic('book')}</span>` : ''}${esc(t.name)}<span class="n">${M.countTab(t.id)}</span></button>`).join('') + (fz ? `<button type="button" class="add vb-lkb" title="다른 탭은 잠겨 있어요 — 누르면 비밀번호로 열기">${ic('lock')}</button>` : `<button type="button" class="add" title="탭 더하기">${ic('plus')}</button>`);
    $$('[data-tab]', nav).forEach(b => {
      b.addEventListener('click', () => pickTab(b.dataset.tab));
      b.addEventListener('dblclick', () => renameTab(b.dataset.tab));
      b.addEventListener('contextmenu', ev => { ev.preventDefault(); tabMenu(b.dataset.tab, ev.clientX, ev.clientY); });
      U.longPress(b, ev => tabMenu(b.dataset.tab, ev.clientX, ev.clientY));
      // v2.1 탭 끌어 차례(마우스 · 펜 — 손가락은 탭 줄을 굴리는 데 씀) · v2.2 잡은 탭이 손을 따라오고 다른 탭이 미끄러져 비켜 줌(sort.js VSort — 작가 건의 ‘매끄럽지 않음’)
      if (!fz) VSort.attach(b, { axis: 'x', box: nav, scroller: () => nav, units: () => $$('[data-tab]', nav).map(x => [x]), onDrop: () => {
        const ids = $$('[data-tab]', nav).map(x => x.dataset.tab); const cur = M.tabsOf(page.id).map(t => t.id);
        if (ids.join() !== cur.join()) tx('탭 차례를 바꿨어요', put => ids.forEach((id, i) => put('tabs', id, Object.assign({}, S.tabs[id], { order: (i + 1) * 1024 }))));
      } });
    });
    $('.add', nav).addEventListener('click', () => { if (fz) Lock.ask(); else addTab(); });
    }
    // 몸 — 보기마다
    if (mode === 'all') { syncBands(cb, []); $$(':scope > .vb-tsec', cb).forEach(x => x.remove()); if (typeof Story !== 'undefined') Story.render(cb, page, tab, nav, mode); renderAll(cb, page); }
    else {
      $$(':scope > .vb-all, :scope > .vb-allempty', cb).forEach(x => x.remove());
      if (mode === 'stream') { if (typeof Story !== 'undefined' && Story.render(cb, page, tab, nav, mode)) { syncBands(cb, []); $$(':scope > .vb-tsec', cb).forEach(x => x.remove()); } else renderStream(cb, tabs, nav); }   // v8.1 이야기존 — 이어보기도 화 보드 · 원고(챕터마다)
      else if (typeof Story !== 'undefined' && Story.render(cb, page, tab, nav, mode)) { syncBands(cb, []); $$(':scope > .vb-tsec', cb).forEach(x => x.remove()); }   // v8.0 이야기존 화 보드 · 원고 이어보기(띠 대신)
      else { syncBands(cb, tab ? [{ after: nav, zones }] : []); $$(':scope > .vb-tsec', cb).forEach(x => x.remove()); }
    }
    let hint = $(':scope > .vb-notab', cb);
    if (!tab) { if (!hint) { hint = el(`<div class="vb-notab"><p>이 소분류에는 아직 탭이 없어요.</p><button type="button" class="ibtn primary">${ic('plus')}<span>첫 탭 만들기</span></button></div>`); $('button', hint).addEventListener('click', () => addTab()); cb.appendChild(hint); } }
    else if (hint) hint.remove();
    paintLabs();
    if (V.zoneIn) { const zid = V.zoneIn; V.zoneIn = null; const sb = mode === 'stream' ? $(`#st-inner .secband[data-sec="${CSS.escape(zid)}"]`) : null; if (sb && !sb.classList.contains('wbz-off')) openAnim(sb); }   // v3 막 켠 구역 — 띠가 늘어나며 안의 것이 나타남
    // 소분류가 바뀌면 맨 위부터 · 이어보기에서 지금 탭이 바뀌었는데(뒤로 · 보기 바꾸기 · 탭 더하기) 굴림이 따라가지 않았으면 그 탭 자리로
    const cv = canvasEl();
    if (V.lastPage !== page.id) { V.lastPage = page.id; if (cv) cv.scrollTop = 0; V.streamTab = mode === 'stream' ? UI.tab : null; }
    if (mode === 'stream' && UI.tab && V.streamTab !== UI.tab) { const id = UI.tab, sm = V.jumpSmooth; V.streamTab = id; V.jumpSmooth = false; requestAnimationFrame(() => jump(id, sm)); }
    if (mode !== 'stream') V.streamTab = null;
    if (typeof Clip !== 'undefined') Clip.paint();   // v3.2 잘라 둔 것 · 클립 막대
    if (typeof Tarae !== 'undefined') Tarae.sync();   // v4 열린 타래 창(되돌리기 · 다른 기기 · 제목 채우기)
    if (typeof Pick !== 'undefined') Pick.sync();   // v4.8 여러 개 고르기 — 고른 표시 · 아래 막대(판이 바뀌었으면 끝)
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
    if (typeof Story !== 'undefined') Story.paintView();   // v8.1 이야기존 [작업대 | 화 보드 | 원고]
    // v7.0 폰(760 이하)의 ‘보기 ▾’ — 작업실 견본 #st-wbvdd 그대로: 지금 보기 이름 + 꺾쇠(보드면 ‘보드 · ’ — ‘전체’는 두 모양이 같아 이름만) · 메뉴는 app.js
    const dd = $('#viewdd'); if (dd) { const bd = mode !== 'all' && typeof Board !== 'undefined' && Board.form() === 'board', sn = mode !== 'all' && typeof Story !== 'undefined' ? Story.viewName() : '', h = `<span>${bd ? '보드 · ' : sn && sn !== '작업대' ? sn + ' · ' : ''}${mode === 'stream' ? '이어보기' : mode === 'all' ? '전체' : '탭'}</span>${ic('chevron', 'ic dd')}`; if (dd._h !== h) { dd.innerHTML = h; dd._h = h; } dd.disabled = !curPage(); }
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
      const zs = M.zonesOf(t.id);   // v3 꺼 둔 구역은 이름표만 남기고 접힘(paintBand)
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
    const b = e ? e.getBoundingClientRect().bottom : cv.getBoundingClientRect().top, mb = $(':scope > .hwms > .hwms-bar', cb);   // v8.1 원고 막대도 붙어 있음
    return mb ? Math.max(b, mb.getBoundingClientRect().bottom) : b;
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
      const kinds = M.storyLike() ? ['text', 'video', 'link', 'image', 'file', 'doc', 'shots'] : M.wide() ? ['video', 'link', 'image', 'file', 'doc', 'shots'] : ['video'];   // v9.0.1 장면 묶음도   // v8.0 이야기존은 조각글 · 영감 카드도
      // v3 그룹 안의 것은 판 위 자리(상자 자리 + 안쪽 자리)로 차례를 셈 · 닫아 둔 그룹 안의 것은 빠짐(접은 그룹은 그대로)
      const at = w => { const g = M.liveGroup(w); return g ? { x: (g.x || 0) + Groups.F.bd + (w.x || 0), y: (g.y || 0) + Groups.F.bd + Groups.F.head + (w.y || 0) } : { x: w.x || 0, y: w.y || 0 }; };
      const ws = M.itemsOf(z.id).filter(w => (kinds.includes(w.kind) || w.kind === 'tarae') && !(w.kind === 'text' && isBare(w)) && !w.hidden && !w.trashed && !(M.liveGroup(w) && M.liveGroup(w).hidden)).map(w => ({ w, p: at(w) })).sort((a, b) => a.p.y - b.p.y);
      const rows = []; ws.forEach(o => { const r = rows[rows.length - 1]; if (r && Math.abs(o.p.y - r.y) < 80) r.list.push(o); else rows.push({ y: o.p.y, list: [o] }); });
      rows.forEach(r => r.list.sort((a, b) => a.p.x - b.p.x).forEach(o => { if (o.w.kind === 'tarae') Tarae.pages(o.w.id).forEach((p, i) => { if (kinds.includes(p.kind)) out.push({ w: p, t, z, tr: o.w, i }); }); else out.push({ w: o.w, t, z }); }));   // v4 타래는 그 자리에 장을 차례대로(카드마다 타래 표 · v4.3 번호는 타래 창과 같게 — 메모가 아닌 장 전부)
    }));
    return out;
  }
  function renderAll(cb, page) {
    let wrap = $(':scope > .vb-all', cb); if (!wrap) { wrap = el('<div class="vb-all" role="list" aria-label="이 소분류의 영상 전부"></div>'); cb.appendChild(wrap); }
    const list = allVideos(page);
    const keep = new Map(); $$(':scope > .vb-card', wrap).forEach(c => keep.set(c.dataset.card, c));
    let after = null;
    list.forEach(({ w, t, z, tr, i }) => { let c = keep.get(w.id); keep.delete(w.id); if (!c) c = cardEl(w.id); if (after ? after.nextElementSibling !== c : wrap.firstElementChild !== c) { if (after) after.after(c); else wrap.prepend(c); } after = c; paintCard(c, w, t, z, tr, i); });
    keep.forEach(c => c.remove());
    let em = $(':scope > .vb-allempty', cb);
    if (!list.length) { if (!em) { em = el(`<div class="vb-allempty">${PLAY}<p></p></div>`); cb.appendChild(em); } $('p', em).innerHTML = M.storyLike() ? '이 작품에는 아직 조각글 · 영감 카드가 없어요.<br>＋ 위젯 › 조각글로 쓰거나, 글을 붙여넣으면(Ctrl+V) 지금 구역에 담겨요.' : M.space() === 'scrap' ? '이 소분류에는 아직 링크 · 그림 · 파일 · 문서 · 영상이 없어요.<br>주소 · 그림 · 파일을 붙여넣거나(Ctrl+V) 끌어 놓으면 지금 구역에 담겨요.' : '이 소분류에는 아직 영상이 없어요.<br>유튜브 링크를 복사해 붙여넣으면(Ctrl+V) 지금 구역에 담겨요.'; }
    else if (em) em.remove();
  }
  function cardEl(id) {
    const c = el(`<div class="vb-card" role="listitem" data-card="${esc(id)}"><a class="vb-th" target="_blank" rel="noopener" draggable="false" title="열기(새 탭)"></a><button type="button" class="vb-cbody" title="작업대의 이 자리로"><span class="vb-ct"></span><span class="vb-cm"></span><span class="vb-cw">${ic('folder')}<span></span></span></button></div>`);
    $('.vb-cbody', c).addEventListener('click', () => { const w = S.items[id]; if (w && Tarae.isPage(w)) Tarae.open(w.tarae, id); else goTo(id); });   // v4 타래의 장 = 타래 창의 그 장
    $('.vb-th', c).addEventListener('dragstart', ev => ev.preventDefault());
    $('.vb-th', c).addEventListener('click', ev => { const w = S.items[id]; if (w && w.kind === 'text') { ev.preventDefault(); goTo(id); } else if (w && w.kind === 'image') { ev.preventDefault(); Scrap.view(id); } else if (w && w.kind === 'file' && Scrap.fileState(w) !== 'ok') ev.preventDefault(); else if (w && w.kind === 'doc') { ev.preventDefault(); Docs.open(id); } else if (w && w.kind === 'shots') { ev.preventDefault(); Shots.open(id); } else if (w && (w.kind || 'video') === 'video' && typeof Watch !== 'undefined') Watch.thumb(id, ev, ev.currentTarget); });   // 그림 카드는 크게 보기 · v4.10 영상 카드는 고르는 칸이 먼저 · 파일은 다 오른 뒤에 열림 · 문서는 문서 창
    c.addEventListener('contextmenu', ev => { ev.preventDefault(); cardMenu(id, ev.clientX, ev.clientY); });
    U.longPress(c, ev => cardMenu(id, ev.clientX, ev.clientY));
    return c;
  }
  function paintCard(c, w, t, z, tr, ti) {
    const sig = JSON.stringify([w.kind, w.title, w.name, w.vid, w.dur, w.kind2, M.thumbSrc(w), w.memo, w.url, w.channel, w.image, w.blob, w.size, w.kind === 'text' ? [w.body, w.pst, w.seed] : 0, w.kind === 'file' ? Scrap.fileState(w) : '', w.prev, w.dprev, w.chars, t.name, z.name, tr ? [Tarae.nameOf(tr), ti] : 0, w.when || '', w.st || '', When.day, w.kind === 'shots' ? [w.n || 0, w.m || 0, w.cv || []] : 0]); if (c.dataset.sig === sig) return; c.dataset.sig = sig;
    { let chip = $('.vb-ctr', c); if (tr) { if (!chip) { chip = el(`<span class="vb-ctr">${Icons.svg('tarae', 'ic')}<span></span></span>`); $('.vb-cw', c).before(chip); } $('span', chip).textContent = `${Tarae.nameOf(tr)} · ${ti + 1}장`; } else if (chip) chip.remove(); }   // v4 타래의 장 — ‘타래 이름 · n장’ 표
    const th = $('.vb-th', c); c.classList.toggle('k-link', w.kind === 'link'); c.classList.toggle('k-image', w.kind === 'image'); c.classList.toggle('k-file', w.kind === 'file'); c.classList.toggle('k-doc', w.kind === 'doc'); c.classList.toggle('k-shots', w.kind === 'shots'); th.classList.toggle('vb-sxth', w.kind === 'shots');
    if (w.kind === 'link') { th.href = w.url || '#'; th.title = '열기(새 탭)'; th.classList.remove('none'); th.innerHTML = Scrap.lthHtml(w); Scrap.wireLth(th, w); }
    else if (w.kind === 'shots') { th.removeAttribute('href'); th.title = '펼쳐서 넘겨 보기'; th.classList.remove('none'); const cv = Array.isArray(w.cv) ? w.cv.slice(0, 3) : []; th.innerHTML = cv.length ? cv.map(x => `<span><img src="${esc(Store.fileUrl(`shots/${w.id}/${x.id}.t.jpg`, x.tk))}" alt="" loading="lazy" draggable="false"></span>`).join('') : `<i>${ic('shots')}</i>`; }   // v9.0.1 장면 묶음 — 앞의 석 장
    else if (w.kind === 'doc') { th.removeAttribute('href'); th.title = '문서 창으로 열기'; th.classList.remove('none'); th.innerHTML = `<span class="vb-dpage"><b>${esc(w.name || '문서')}</b><span>${esc((tr ? w.dprev : w.prev) || '비어 있어요')}</span></span>`; }   // v2.8 문서 — 첫머리 글 한 장
    else if (w.kind === 'file') { const ok = Scrap.fileState(w) === 'ok'; if (ok) th.href = w.url; else th.removeAttribute('href'); th.title = ok ? '열기(새 탭)' : '올리는 중'; th.classList.remove('none'); th.innerHTML = Scrap.fileBan(w); }
    else if (w.kind === 'text') { th.removeAttribute('href'); th.title = '작업대의 이 자리로'; th.classList.remove('none'); th.innerHTML = `<span class="vb-dpage vb-tpage"><b>${esc(title(w))}</b><span>${esc(String(w.body || '').replace(/\s+/g, ' ').trim().slice(0, 160) || '비어 있어요')}</span></span>`; }   // v8.0 이야기존 — 조각글 · 영감 카드(글)
    else if (w.kind === 'image') { th.removeAttribute('href'); th.title = '크게 보기'; th.classList.remove('none'); const d = Scrap.cached(w.blob); th.innerHTML = d ? `<img src="${d}" alt="">` : ''; if (!d) Scrap.blob(w.blob).then(x => { if (x && th.isConnected) th.innerHTML = `<img src="${x}" alt="">`; }); }
    else { th.href = w.url || `https://www.youtube.com/watch?v=${w.vid}`; th.title = THT(w); th.innerHTML = thumbInner(w) + `<span class="vb-play" aria-hidden="true">${PLAY}</span>`; th.classList.toggle('none', !M.thumbSrc(w)); tint(th, w); When.badge(th, w, false); }   // v5.0 상태 알약(보기만)
    $('.vb-ct', c).textContent = title(w);
    const sub2 = w.kind === 'shots' && typeof Shots !== 'undefined' ? Shots.subText(w) : w.kind === 'text' && typeof Story !== 'undefined' ? (Story.isSeed(w) ? '영감 카드' : `${Story.isMs(w) ? `${M.ms()} · ` : ''}${Story.countOf(w).toLocaleString('ko-KR')}자`) : w.kind === 'link' ? Scrap.hostOf(w.url || '') : w.kind === 'image' ? '그림' : w.kind === 'file' ? `${Scrap.fileKind(w).label} · ${Scrap.sizeText(w.size)}` : w.kind === 'doc' ? `문서 · ${(w.chars || 0).toLocaleString('ko-KR')}자` : w.channel || '';
    const m = $('.vb-cm', c); const memo = (w.memo || '').split('\n').map(x => x.trim()).find(Boolean) || ''; m.textContent = memo || sub2; m.hidden = !(memo || sub2); m.classList.toggle('ch', !memo);
    When.chip($('.vb-cbody', c), w, false, m.nextSibling);   // v5.0 언제 볼지(정한 영상만 — 보기만)
    $('.vb-cw span', c).textContent = `${t.name} › ${z.name}`;
    c.setAttribute('aria-label', `${title(w)} — ${t.name} › ${z.name}${tr ? ` · ${Tarae.nameOf(tr)} ${ti + 1}장` : ''}`);
  }
  // 카드 → 작업대의 그 자리(전체로 오기 전 보기 — 탭 또는 이어보기)로 가서 그 위젯을 고르고 반짝
  function goTo(id) {
    { const pg = wNow(id); if (pg && Tarae.isPage(pg)) { const tid = pg.tarae; if (!wNow(tid)) return; goTo(tid); requestAnimationFrame(() => requestAnimationFrame(() => Tarae.open(tid, id))); return; } }   // v4 타래의 장 — 그 타래 자리로 가서 창의 그 장
    const g = !wNow(id) && gNow(id) ? gNow(id) : null;   // v3.1 그룹 상자도(옮기기 창 ‘가서 보기’)
    const w = g || wNow(id); if (!w) return; const z = S.zones[w.zone]; const t = z && S.tabs[z.tab]; if (!t) return;
    if (M.hid('tab', t)) { Lock.ask().then(ok => { if (ok) goTo(id); }); return; }   // v9.10 잠긴 곳의 것 — 번호부터
    { const sp = M.pageSpace(S.pages[t.page]); if (sp !== M.space() && typeof App !== 'undefined') App.setSpace(sp); }   // v8.0 다른 공간의 것(영감 카드 ‘가서 보기’)
    UI.tl = false;   // v6.0 타임라인에서 왔으면 판으로
    { const cur = view(); UI.view = cur === 'all' ? (UI.view0 === 'stream' ? 'stream' : 'tab') : cur; }   // v6.0.3 전체에서 왔을 때만 ‘전체 전 보기’로 — 이어보기 · 탭은 그대로(전에는 타임라인 · 찾기에서 와도 옛 기억 view0를 따라 이어보기 → 탭으로 바뀔 수 있었음)
    UI.page = t.page; UI.tab = t.id; UI.zone[t.id] = z.id; saveUI();
    if (typeof Board !== 'undefined' && Board.form(t.page) === 'board' && Board.offOf(w)) { Board.setForm(false, { page: t.page, render: false }); U.toast('보드에 없는 것이라 작업대에서 보여 드려요', 3000); }   // v6.1
    V.streamTab = t.id; V.sel = null;
    if (typeof App !== 'undefined') App.render(); else render();
    requestAnimationFrame(() => {
      const e = g ? Groups.elOf(id) : elOf(id); if (!e) { pick(id); return; } select(id, false);   // v3 접어 둔 그룹 안의 것이면 그 이름표로(pick)
      if (view() === 'stream') { V.hold = true; clearTimeout(V.holdT); V.holdT = setTimeout(() => { V.hold = false; }, 400); }
      { const fb = e.closest('.frame > .fbody'); if (fb) { const br = fb.getBoundingClientRect(), r0 = e.getBoundingClientRect(); if (r0.top < br.top + 4 || r0.bottom > br.bottom - 4) fb.scrollTop = Math.max(0, fb.scrollTop + (r0.top - br.top) - 12); if (r0.left < br.left + 4 || r0.right > br.right - 4) fb.scrollLeft = Math.max(0, fb.scrollLeft + (r0.left - br.left) - 12); } }   // v3 그룹 안에서 굴려져 가려졌으면 상자 안쪽부터
      // 어디인지 보이게: 위젯이 띠 위쪽이면 구역 이름표부터(이어보기에서 그 탭의 첫 구역이면 탭 머리 줄부터), 아래쪽이면 위젯부터
      const band = e.closest('.secband'), sec = e.closest('.vb-tsec'); let at = e;
      if (band && e.getBoundingClientRect().bottom - band.getBoundingClientRect().top < (canvasEl().clientHeight - 120)) { at = band; if (sec && sec.querySelector('.secband') === band) at = sec; }
      revealEl(at, false, 'top'); if (g) Groups.flash(id); else flash(e);
    });
  }
  function flash(e) { if (!e) return; e.classList.remove('vb-flash'); void e.offsetWidth; e.classList.add('vb-flash'); setTimeout(() => e.classList.remove('vb-flash'), 1700); }
  // 카드 우클릭(전체 보기 · v6.0 타임라인) — v6.0.2 언제 볼지… · 상태 ›(영상) · 지우기 · 닫아 둔 것은 다시 켜기(작가 12/12 22:43 ‘타임라인 내에서도 언제 볼지 · 삭제 등’)
  async function cardMenu(id, x, y) {
    if (!S.items[id] && S.box && S.box[id]) { if (typeof Timeline !== 'undefined') Timeline.boxMenu(id, x, y); return; }   // v6.0.2 타임라인의 상자 카드
    const w = wNow(id); if (!w) return;
    if (Tarae.isPage(w)) { Tarae.pageMenu(id, x, y, 'card'); return; }   // v4 타래의 장 — 장 메뉴(언제 볼지 · 상태 · 장 지우기도)
    const open = w.kind === 'image' ? { id: 'yt', label: '크게 보기', icon: 'full' } : w.kind === 'doc' ? { id: 'yt', label: '문서 창으로 열기', icon: 'full' } : { id: 'yt', label: w.kind === 'link' || w.kind === 'file' ? '열기(새 탭)' : '유튜브에서 보기', icon: 'out', dim: w.kind === 'file' && Scrap.fileState(w) !== 'ok' };
    const gp = M.liveGroup(w), off = !!(w.hidden || (gp && gp.hidden)), tl = !!UI.tl && !UI.guide;
    const r = await U.menu([{ header: title(w) }, { id: 'go', label: '작업대의 이 자리로', icon: 'move' }, open, { id: 'rename', label: w.kind === 'image' || w.kind === 'file' || w.kind === 'doc' ? '이름 바꾸기' : '제목 바꾸기', icon: 'edit' }, ...When.menuItems(w), { id: 'move', label: '다른 구역으로…', icon: 'fwd', hint: '탭 · 소분류도' }, { id: 'ccut', label: '잘라내기', svg: 'scissors', hint: 'Ctrl+X' }, { id: 'ccopy', label: '복사', icon: 'copy', hint: 'Ctrl+C' }, 'sep', off ? { id: 'show', label: '다시 켜기 — 눈 켜기', icon: 'eye' } : { id: 'close', label: '닫기 — 눈 끄기', icon: 'eyeoff' }, { id: 'del', label: '지우기', icon: 'trash', danger: true, hint: tl ? 'Delete' : '' }], x, y);
    if (When.onMenu(id, r, x, y)) return;   // v6.0.2 언제 볼지 · 상태(판의 위젯 메뉴와 같은 길)
    if (r === 'go') { if (tl && typeof Timeline !== 'undefined') Timeline.go(id); else goTo(id); }   // 타임라인은 카드를 누른 것과 같은 길(닫아 둔 것은 레이어 창 줄)
    else if (r === 'show') showWidget(id);
    else if (r === 'del') removeWidget(id);   // v6.0.2 휴지통 30일 · 알림 되돌리기(판의 Delete와 같음)
    else if (r === 'move') moveWidget(id);   // v3.1 옮기기 창
    else if (r === 'ccut') Clip.take('cut', 'w', id);   // v3.2
    else if (r === 'ccopy') Clip.take('copy', 'w', id);
    else if (r === 'yt') { const cw = S.items[id]; if (!cw) return; if (cw.kind === 'image') Scrap.view(id); else if (cw.kind === 'doc') Docs.open(id); else if (cw.kind === 'file') { if (Scrap.fileState(cw) === 'ok') window.open(cw.url, '_blank', 'noopener'); } else window.open(cw.url || `https://www.youtube.com/watch?v=${cw.vid}`, '_blank', 'noopener'); }
    else if (r === 'rename') renameWidget(id);
    else if (r === 'close') closeWidget(id);
  }
  function emptyPage() {
    const sp = M.space();   // v7.2 스크랩존이 비었을 때도 ‘영상함’이라 적히던 것 · v8.0 이야기존
    const say = sp === 'input' ? `작품(또는 주제) 하나 = 소분류 하나. 장면 묶음 · 영상 · 링크 · 조각글을 모으고, 주소 줄 [화 보드] · [문서]를 누르면 탭 = 챕터 · 구역 하나가 한 화예요 — 왜 좋은지 문서로 적어요.` : sp === 'story' ? `작품 하나 = 소분류 하나. 조각글을 쓰고, 주소 줄 [화 보드] · [${M.ms()}]를 누르면 탭 = 챕터 · 구역 하나가 한 화예요.` : sp === 'work' ? 'AI로 만드는 것 · 만든 것의 링크와 메모 · 문서를 모아요. 링크 · 그림 · 글은 판에 Ctrl+V로 바로.' : sp === 'scrap' ? '링크 · 그림 · 파일 · 글은 판에 Ctrl+V로 바로 — 상자에 모아 둔 것도 끌어다 놓아요.' : '유튜브 링크는 어디서나 Ctrl+V — 상자에 쌓이고, 끌어다 놓으면 영상 위젯이 돼요.';
    const e = el(`<div class="vb-nopage"><div class="vb-nopage-in"><h2>${M.SPN[sp]}</h2><p>왼쪽 차례에서 소분류를 하나 만들면 작업대가 열려요.<br>${say}</p><button type="button" class="ibtn primary">${ic('plus')}<span>첫 소분류 만들기</span></button></div></div>`);
    if (typeof Lock !== 'undefined' && Lock.frozen()) { $('p', e).innerHTML = '이 존은 잠겨 있어요.<br>비밀번호를 넣으면 차례 · 탭이 보여요.'; $('button', e).innerHTML = `${ic('lock')}<span>비밀번호로 열기</span>`; $('button', e).addEventListener('click', () => Lock.ask()); return e; }   // v9.10
    $('button', e).addEventListener('click', () => App.addPage());
    return e;
  }
  function bandEl(z) {
    const band = el(`<div class="secband" data-sec="${esc(z.id)}"><div class="lab" data-sec="${esc(z.id)}" title="구역 — 두 번 누르면 이름 바꾸기 · 우클릭 메뉴">${ic('folder')}<b></b><span></span></div></div>`);
    const lab = $('.lab', band);
    lab.addEventListener('click', ev => { if (ev.target.closest('.zey')) { ev.stopPropagation(); toggleZone(z.id); return; } setZone(z.id); });   // v3 이어보기 이름표 끝의 눈 = 구역 끄기 · 켜기
    lab.addEventListener('dblclick', ev => { if (ev.target.closest('.zey')) return; renameZone(z.id); });
    lab.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); zoneMenu(z.id, ev.clientX, ev.clientY); });
    U.longPress(lab, ev => zoneMenu(z.id, ev.clientX, ev.clientY));
    band.addEventListener('pointerdown', ev => { if (ev.target === band || ev.target.classList.contains('vb-zhint')) { select(null); setZone(z.id); } });
    band.addEventListener('contextmenu', ev => { if (ev.target !== band) return; ev.preventDefault(); bandMenu(z.id, ev.clientX, ev.clientY); });
    return band;
  }
  function paintBand(band, z, nZones) {
    const items = M.itemsOf(z.id), live = items.filter(i => !i.hidden);
    { const nm = typeof Story !== 'undefined' ? Story.zName(z.id) : z.name; const lb = $('.lab b', band); if (lb.textContent !== nm) lb.textContent = nm; }   // v8.1 원고 탭이면 ‘n화 · 부제’ $('.lab span', band).textContent = String(live.length);
    band.classList.toggle('solo', nZones === 1 && false);   // 구역이 하나여도 이름표를 보인다(구역이라는 것을 알게)
    // v3 구역 눈(이어보기 — 이름표 끝 · 늘 보임 · 꺼 두면 감은 눈) · 꺼 둔 구역은 이름표만 남기고 접힘(안의 것은 그리지 않음)
    const flow = view() === 'stream', off = flow && !!z.off;
    let ze = $('.lab .zey', band);
    if (flow) { if (!ze) { ze = el('<button type="button" class="zey"></button>'); $('.lab', band).appendChild(ze); } ze.dataset.ze = z.id; ze.setAttribute('aria-pressed', String(!z.off)); ze.setAttribute('aria-label', z.off ? '구역 켜기' : '구역 끄기'); ze.title = z.off ? '구역 켜기' : '구역 끄기 — 이어보기 · 전체에서 접혀요'; const k = z.off ? 'eyeoff' : 'eye'; if (ze.dataset.k !== k) { ze.dataset.k = k; ze.innerHTML = ic(k, ''); } }
    else if (ze) ze.remove();
    band.classList.toggle('wbz-off', off);
    if (off) {
      $$(':scope > .wbw, :scope > .frame, :scope > .vb-zhint, :scope > .wbin, :scope > .wbgrid, :scope > .wbb-empty', band).forEach(x => { if (!(V.drag && x.dataset.wb === V.drag.id)) x.remove(); });
      band.classList.remove('wbz-anim', 'wbz-closing', 'wbz-opening'); band.style.height = STRIP + 'px';   // 줄어드는 움직임(closeAnim)은 여기서 끝 — 다시 그린 띠도 같은 모습
      return;
    }
    if ((typeof Board !== 'undefined' && Board.on())) { Board.paintBand(band, z); return; }   // v6.1 보드 — 격자 칸에 카드(board.js)
    if (band.classList.contains('wbbz')) { band.classList.remove('wbbz'); $$(':scope > .wbgrid, :scope > .wbb-empty', band).forEach(x => x.remove()); }   // 보드에서 작업대로
    const drag = id => !!(V.drag && V.drag.id === id);
    const keepW = new Map(); $$(':scope > .wbw, :scope > .frame > .fbody > .fcanvas > .wbw', band).forEach(e => keepW.set(e.dataset.wb, e));
    const keepF = new Map(); $$(':scope > .frame[data-fid]', band).forEach(fe => keepF.set(fe.dataset.fid, fe));
    const put = (w, host) => {   // 위젯 하나를 그 자리(구역 판 · 상자 안쪽)에
      let e = keepW.get(w.id); keepW.delete(w.id);
      if (!e && drag(w.id)) { const de = elOf(w.id); if (de) { paint(de, w); return; } }   // v3.1 끄는 동안 다른 구역의 띠로 건너간 것 — 거기 그대로
      if (!e) { e = widgetEl(w); host.appendChild(e); }
      else if (!drag(w.id)) { if (e.parentElement !== host) { keepFocus(e, () => host.appendChild(e)); e.classList.remove('wb-lift'); } place(e, w); }
      paint(e, w);
    };
    // 상자 먼저(그 위에 구역 판의 위젯이 겹친 차례대로) — 닫아 둔 그룹은 상자째 안 그림 · 접은 그룹은 이름표만(안의 것은 그리지 않음)
    M.groupsOf(z.id).filter(g => !g.hidden).forEach(g => {
      let fe = keepF.get(g.id); keepF.delete(g.id);
      if (!fe) { const mv = Groups.elOf(g.id); if (mv && mv.classList.contains('moving')) return; }   // v3.1 끄는 동안 다른 구역의 띠로 건너간 상자 — 거기 그대로
      if (!fe) { fe = Groups.make(g); band.appendChild(fe); } else if (!fe.classList.contains('moving') && !fe.classList.contains('sizing') && !fe.classList.contains('wb-grow')) Groups.place(fe, g);
      Groups.paint(fe, g);
      if (!g.folded) { const host = Groups.hostOf(fe); M.membersOf(g.id).filter(w => !w.hidden).sort((a, b) => (a.z || 0) - (b.z || 0)).forEach(w => put(w, host)); }
    });
    keepF.forEach(fe => { if (!fe.classList.contains('moving')) fe.remove(); });   // v3.1 끄는 중에 건너온 상자는 그대로
    live.filter(w => !M.liveGroup(w)).sort((a, b) => (a.z || 0) - (b.z || 0)).forEach(w => put(w, band));
    keepW.forEach((e, id) => { if (!drag(id)) e.remove(); });
    let hint = $(':scope > .vb-zhint', band);
    if (!live.length && !M.groupsOf(z.id).some(g => !g.hidden)) { if (!hint) band.appendChild(el(`<div class="vb-zhint">${ic('clip')}<span>비어 있어요 — 상자에서 끌어다 놓거나, 유튜브 링크를 붙여넣어(Ctrl+V) 담으세요</span></div>`)); }
    else if (hint) hint.remove();
    fitBand(band);
    Groups.layout(band);
  }
  // 위젯 · 상자의 아래 끝 + 36(적어도 248) — 끄는 동안 · 꺼 둔 띠 · 접고 펴는 움직임 중에는 그대로
  function fitBand(band) {
    if (band.classList.contains('wbz-off') || band.classList.contains('wbz-anim')) return;
    if (band.classList.contains('wbbz')) { band.style.height = ''; return; }   // v6.1 보드 띠 = 카드만큼(작가 앱 css height:auto)
    if (!band.getClientRects().length) return;   // v6.0.3 숨은 판(타임라인 · 안내가 열린 동안)은 재지 않음 — 0으로 재어 줄이지 않게 · 보일 때 다시 그리며 잼
    let bottom = 0; $$(':scope > .wbw, :scope > .frame', band).forEach(e => { bottom = Math.max(bottom, e.offsetTop + e.offsetHeight); });
    band.style.height = Math.max(BAND_MIN, bottom + 36) + 'px';
  }
  // 자리를 옮겨 붙여도(그룹 안 ↔ 구역 판) 고치던 글 칸의 커서가 남게(작가 wb.js keepFocus)
  function keepFocus(e, fn) {
    const sel = getSelection(), range = sel && sel.rangeCount && e.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null, act = document.activeElement && e.contains(document.activeElement) ? document.activeElement : null; fn();
    if (act && act.isConnected) { try { act.focus({ preventScroll: true }); } catch (er) { /* */ } }
    if (range) { try { const s2 = getSelection(); s2.removeAllRanges(); s2.addRange(range); } catch (er) { /* */ } }
  }
  // v3 전체보기(groups.js)가 접힌 상자의 안쪽을 베낄 때 — 안의 위젯을 그 host에 그림
  function fillHost(host, gid) { M.membersOf(gid).filter(w => !w.hidden).sort((a, b) => (a.z || 0) - (b.z || 0)).forEach(w => { const e = widgetEl(w); host.appendChild(e); paint(e, w); }); }

  /* ---------- v3 구역 끄기 · 켜기(작가 wb.js toggleZone · closeAnim · openAnim 그대로) ---------- */
  //   끄기 = (이어보기면) 안의 것이 옅어지며 띠가 이름표 높이로 줄어든 뒤 적음 · 켜기 = 적은 뒤 띠가 늘어나며 나타남(render의 V.zoneIn). Ctrl+Z 한 번 · 기기와 상관없이(자료)
  async function toggleZone(id) {
    const z = S.zones[id]; if (!z || V.zoneBusy) return; const off = !z.off;
    V.zoneBusy = true;
    try {
      if (off) {
        if (typeof Docs !== 'undefined' && Docs.textLive) { const lw = S.items[Docs.textLive]; if (lw && lw.zone === id) await Docs.stopText(); }   // 그 구역에서 고치던 글은 먼저 저장
        const sb = view() === 'stream' ? $(`#st-inner .secband[data-sec="${CSS.escape(id)}"]`) : null;
        if (sb && !still() && !sb.classList.contains('wbz-off')) await closeAnim(sb);
        V.zoneIn = null;
      } else V.zoneIn = view() === 'stream' ? id : null;
      const cur = S.zones[id]; if (!cur) { $$('#st-inner .secband.wbz-closing').forEach(b => { b.classList.remove('wbz-anim', 'wbz-closing'); fitBand(b); }); return; }
      const nz = Object.assign({}, cur); if (off) nz.off = true; else delete nz.off;
      tx(off ? '구역 끄기' : '구역 켜기', put => put('zones', id, nz), { quiet: true, raw: true });
      U.toast(off ? `‘${z.name}’ 구역을 껐어요 — 이어보기 · 전체에서 접혀요` : `‘${z.name}’ 구역을 켰어요`, 2600, { label: '되돌리기', fn: undo });
    } finally { V.zoneBusy = false; }
  }
  function closeAnim(sb) { return new Promise(res => { sb.style.height = sb.offsetHeight + 'px'; sb.classList.add('wbz-anim'); void sb.offsetHeight; sb.classList.add('wbz-closing'); sb.style.height = STRIP + 'px'; setTimeout(res, 320); }); }   // 움직임 표시는 다시 그릴 때(paintBand) 걷음
  function openAnim(sb) {
    if (still()) return; const to = parseFloat(sb.style.height) || sb.offsetHeight;
    sb.classList.add('wbz-opening'); sb.style.height = STRIP + 'px'; void sb.offsetHeight; sb.classList.add('wbz-anim'); sb.style.height = to + 'px';
    setTimeout(() => { sb.classList.remove('wbz-anim', 'wbz-opening'); fitBand(sb); }, 340);
  }
  // tx(store.js)가 부름 — 꺼 둔 구역에 위젯 · 그룹을 새로 놓으면(이어보기 · 전체 — 접혀 있어 안 보일 자리) 그 구역을 함께 켬(같은 되돌리기에). 탭 보기는 그대로
  function wake(put, changes) {
    if (view() === 'tab') return; const zs = new Set();
    changes.forEach(c => { if (c.coll !== 'items' && c.coll !== 'groups') return; const b = S[c.coll][c.id]; if (!b || !b.zone || (c.prev && c.prev.zone === b.zone)) return; const z = S.zones[b.zone]; if (z && z.off) zs.add(z.id); });
    zs.forEach(id => { const nz = Object.assign({}, S.zones[id]); delete nz.off; put('zones', id, nz); if (view() === 'stream') V.zoneIn = id; });
  }
  function paintLabs() { const z = curZone(); $$('#st-inner .secband').forEach(b => b.classList.toggle('cur', !!z && b.dataset.sec === z.id)); }

  /* ---------- 위젯 ---------- */
  const title = w => w.kind === 'video' ? (w.title || `제목 없음 · ${w.vid}`) : w.kind === 'link' ? Scrap.title(w) : w.kind === 'image' ? (w.name || KIND.image.n) : w.kind === 'file' ? (w.name || KIND.file.n) : w.kind === 'doc' ? (w.name || KIND.doc.n) : w.kind === 'tarae' ? Tarae.nameOf(w) : w.kind === 'mood' || w.kind === 'snip' || w.kind === 'kw' || w.kind === 'chk' || w.kind === 'quest' || w.kind === 'shots' || w.kind === 'book' ? (w.name || KIND[w.kind].n) : isBare(w) ? bareName(w) : (w.name || (typeof Story !== 'undefined' ? Story.textName(w) : KIND.text.n));
  const iconOf = w => { const isF = w.kind === 'file', isL = w.kind === 'link' || isF; return w.kind === 'video' ? PLAY : isF ? Scrap.fileBadge(w) : isL ? Scrap.iconHtml(w) : w.kind === 'doc' ? Icons.svg('doc', 'ic') : w.kind === 'tarae' ? Icons.svg('tarae', 'ic') : ic((KIND[w.kind] || KIND.text).icon); };   // v6.1 보드 그룹 카드의 줄도 같은 그림
  function widgetEl(w) {
    const isF = w.kind === 'file', isL = w.kind === 'link' || isF;   // v2.6 링크: 사이트 그림 · 주소(한 줄 모양) · 열기 단추 — 이름표는 마우스를 올리면(scrap.js). v2.7 파일도 같은 모양(.k-link를 같이) — 종류 표 · 크기
    const bare = isBare(w);
    const e = el(`<div class="wbw k-${esc(w.kind)}${isF ? ' k-link' : ''}${bare ? ' vb-bare' : ''}" data-wb="${esc(w.id)}" role="group"><div class="wbw-h fhead"${isL ? '' : ` title="${bare ? '끌어서 옮기기 · 두 번 누르면 고치기 · 우클릭 메뉴' : '끌어서 옮기기 · 두 번 누르면 이름 · 우클릭 메뉴'}"`}><span class="wbw-ic">${w.kind === 'video' ? PLAY : isF ? Scrap.fileBadge(w) : isL ? Scrap.iconHtml(w) : w.kind === 'doc' ? Icons.svg('doc', 'ic') : w.kind === 'tarae' ? Icons.svg('tarae', 'ic') : ic((KIND[w.kind] || KIND.text).icon)}</span><b class="wbw-t fname"></b>${w.kind === 'doc' ? '<span class="vb-dchip">문서</span>' : ''}${isL ? `<span class="vb-lhost"></span><button type="button" class="wbw-o fbtn" title="열기(새 탭)" aria-label="열기">${ic('out', '')}</button>` : w.kind === 'video' ? `<button type="button" class="wbw-o fbtn" title="유튜브에서 보기(새 탭)" aria-label="유튜브에서 보기">${ic('out', '')}</button>` : ''}<button type="button" class="wbw-x fbtn" title="닫기 — 눈 끄기 (지우기는 레이어 창에서)" aria-label="닫기">${ic('x', '')}</button></div><div class="wbw-b"></div><span class="wbw-rz" aria-hidden="true" title="${bare ? '끌어서 크기 — 글자째 커지고 작아져요' : '끌어서 크기'}"></span>${bare ? '<span class="vb-wz" aria-hidden="true" title="끌어서 폭 — 줄 바꿈 자리"></span>' : ''}</div>`);
    place(e, w); wire(e, w.id); fillBody(e, w);
    return e;
  }
  function place(e, w) { e.style.left = (w.x || 0) + 'px'; e.style.top = (w.y || 0) + 'px'; e.style.width = (w.w || 300) + 'px'; if (isBare(w)) { e.style.height = ''; e.style.setProperty('--ts', String(tsOf(w))); } else e.style.height = (w.h || 180) + 'px'; e.style.zIndex = String(w.z || 0); }   // v4.2 텍스트는 글 높이 그대로(h는 고친 뒤에 잰 값)
  function paint(e, w) { paint0(e, w); if (typeof Story !== 'undefined') Story.dress(e, w); if (typeof Labels !== 'undefined') Labels.dressW(e, w); }   // v9.5 위젯 라벨 꼬리표   // v8.0 조각글 바닥 줄 · 영감 표(그 위젯 그리기 뒤에)
  function paint0(e, w) {
    const sig = JSON.stringify([w.title, w.name, w.vid, w.channel, w.dur, w.kind2, M.thumbSrc(w), w.memo, w.body, w.url, w.mat || 0, w.when || '', w.st || '', When.day]);   // v4.11 mat = 서식 있는 메모의 때 · v5.0 언제 볼지 · 상태(날이 바뀌면 day — ‘내일’ → ‘오늘’)
    e.classList.toggle('sel', V.sel === w.id);
    e.setAttribute('aria-label', `${title(w)} — ${isBare(w) ? '텍스트' : (KIND[w.kind] || KIND.text).n} 위젯`);
    const t = $('.wbw-t', e); if (t && !t.classList.contains('editing')) t.textContent = title(w);
    if (w.kind === 'link') { Scrap.paintLink(e, w); return; }
    if (w.kind === 'image') { Scrap.paintImage(e, w); return; }
    if (w.kind === 'file') { Scrap.paintFile(e, w); return; }
    if (w.kind === 'doc') { Docs.paintDoc(e, w); return; }
    if (w.kind === 'mood') { Mood.paint(e, w); return; }   // v8.2 무드보드 · 메모 보드 · 원고 카드(원고 본문)
    if (w.kind === 'snip') { Snip.paint(e, w); return; }
    if (w.kind === 'kw') { Kw.paint(e, w); return; }   // v8.3 키워드 보관함 · 체크리스트
    if (w.kind === 'chk') { Chk.paint(e, w); return; }
    if (w.kind === 'quest') { Quest.paint(e, w); return; }
    if (w.kind === 'shots') { Shots.paint(e, w); return; }   // v9.0 장면 묶음 — 표지 · 장 수
    if (w.kind === 'book') { Book.paint(e, w); return; }   // v9.9 책 — 표지(틀 · 색인 · 표제 줄)
    if (w.kind === 'text' && typeof Story !== 'undefined' && Story.isMs(w)) { Story.paintMsCard(e, w); return; }
    if (w.kind === 'text') { Docs.paintText(e, w); return; }
    if (w.kind === 'tarae') { Tarae.paintWidget(e, w); return; }   // v4 표지 · 장 수 · 장 제목(장이 바뀌어도 다시 그림)
    if (e.dataset.sig === sig) return; e.dataset.sig = sig;
    if (w.kind === 'video') {
      const th = $('.vb-th', e); if (th) { th.href = w.url || `https://www.youtube.com/watch?v=${w.vid}`; th.innerHTML = thumbInner(w); th.classList.toggle('none', !M.thumbSrc(w)); tint(th, w); When.badge(th, w); }   // v5.0 상태 알약(썸네일 왼쪽 위 — 볼 것은 마우스를 올릴 때만 흐린 ‘상태’)
      const ch = $('.vb-ch', e); if (ch) { ch.textContent = w.channel || ''; ch.hidden = !w.channel; }
      When.chip($('.vb-meta', e), w);   // v5.0 언제 볼지(아래 줄 오른쪽 끝 — 안 정했으면 마우스를 올릴 때만 흐리게)
      const memo = $('.vb-memo', e); if (memo) Memo.paint(memo, w);   // v4.6 메모 속 12:40 = 누르는 시각 표(쓰는 중이면 그대로) · v4.11 서식 있는 메모는 서식 그대로(읽기만 — 누르면 보기 창에서 고침: memo.js)
    }
  }
  const hue = s => { let h = 0; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const THT = w => (typeof Watch !== 'undefined' && Watch.can(w) ? '누르면 고르기 — 보면서 메모 · 유튜브에서 보기' : '유튜브에서 보기(새 탭)');   // v4.10 썸네일 덧말(재생목록 위젯은 전처럼 바로 새 탭)
  const thumbInner = w => { const src = M.thumbSrc(w); const k = w.kind2 && w.kind2 !== 'video' ? `<span class="vb-kind">${esc(YTL.kindLabel(w.kind2))}</span>` : ''; const d = w.dur ? `<span class="vb-dur">${esc(w.dur)}</span>` : ''; return (src ? `<img src="${esc(src)}" alt="" decoding="async">` : `${PLAY}<small>${esc(w.vid || '')}</small>`) + k + d; };
  const tint = (e, w) => { if (e) e.style.setProperty('--vh', String(hue(w.vid))); };
  function fillBody(e, w) {
    if (w.kind === 'link') { Scrap.fillLink(e, w, wireText); return; }
    if (w.kind === 'image') { Scrap.fillImage(e, w, wireText); return; }
    if (w.kind === 'file') { Scrap.fillFile(e, w, wireText); return; }
    if (w.kind === 'doc') { Docs.fillDoc(e, w); return; }
    if (w.kind === 'mood') { Mood.fill(e, w); return; }   // v8.2
    if (w.kind === 'snip') { Snip.fill(e, w); return; }
    if (w.kind === 'kw') { Kw.fill(e, w); return; }   // v8.3
    if (w.kind === 'chk') { Chk.fill(e, w); return; }
    if (w.kind === 'quest') { Quest.fill(e, w); return; }
    if (w.kind === 'shots') { Shots.fill(e, w); return; }   // v9.0 누르면 묶음 창
    if (w.kind === 'book') { Book.fill(e, w); return; }   // v9.9 누르면 책 창
    if (w.kind === 'text' && typeof Story !== 'undefined' && Story.isMs(w)) { Story.fillMsCard(e, w); return; }
    if (w.kind === 'text') { Docs.fillText(e, w); return; }   // v2.10 글 위젯 = 작가 앱 편집기(docs.js)
    if (w.kind === 'tarae') { Tarae.fillWidget(e, w); return; }   // v4 타래 — 누르면 타래 창
    const body = $('.wbw-b', e); body.innerHTML = '';
    if (w.kind === 'video') {
      const th = el(`<a class="vb-th ${M.thumbSrc(w) ? '' : 'none'}" href="${esc(w.url || '')}" target="_blank" rel="noopener" title="${THT(w)}" draggable="false">${thumbInner(w)}</a>`); tint(th, w); body.appendChild(th); When.badge(th, w);
      th.addEventListener('click', ev => { if (typeof Watch !== 'undefined') Watch.thumb(w.id, ev, th); });   // v4.10 누르면 고르는 칸이 먼저(보면서 메모 · 유튜브에서 보기 — watch.js)
      const note = el(`<div class="vb-note"><div class="vb-memo" contenteditable="plaintext-only" spellcheck="false" aria-label="메모"></div><div class="vb-meta"><span class="vb-ch"></span></div></div>`);
      body.appendChild(note);
      const memo = $('.vb-memo', note);
      wireText(e, memo, w.id, 'memo'); VTime.wireMemo(memo, () => wNow(w.id));   // v4.6 시각 표를 누르면 유튜브 그 장면부터
      Memo.paint(memo, w);   // v4.11 글이면 전처럼(시각 표) · 서식 있는 메모면 서식 그대로
      When.chip($('.vb-meta', note), w);   // v5.0 언제 볼지
      requestAnimationFrame(() => VTime.fitNote(note));   // v4.6.2 메모는 칸에 드는 줄 수만큼(반쯤 잘린 줄 없이)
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
    e.addEventListener('pointerdown', ev => { if (ev.button !== 0 && ev.pointerType === 'mouse') return; if (!(Pick.on && !Pick.modal && Pick.has(id))) select(id, false);   /* v6.2 고른 것 중 하나를 누르면 고름은 그대로(함께 끌기 — 그냥 떼면 pick.js가 그것 하나로) */ if (!(typeof Board !== 'undefined' && Board.on())) raise(id); const w = wNow(id); if (w) setZone(w.zone); }, true);   // v6.1 보드에서는 겹친 차례(z)를 적지 않음
    $('.wbw-x', e).addEventListener('click', ev => { ev.stopPropagation(); if ((typeof Board !== 'undefined' && Board.on())) Board.unboard(id, 'w'); else closeWidget(id); });   // v6.1 보드 카드의 X = 보드에서 내리기
    const ob = $('.wbw-o', e); if (ob) ob.addEventListener('click', ev => { ev.stopPropagation(); const w = wNow(id); if (!w) return; if (w.kind === 'video') { window.open(w.url || `https://www.youtube.com/watch?v=${w.vid}`, '_blank', 'noopener'); return; } if (w.url && (w.kind !== 'file' || Scrap.fileState(w) === 'ok')) window.open(w.url, '_blank', 'noopener'); });   // v2.9 영상 위젯도 ↗(유튜브)
    if (e.classList.contains('k-link')) { Scrap.wireIcon(e); Scrap.wireTip(e, id); }
    head.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); widgetMenu(id, ev.clientX, ev.clientY); });
    U.longPress(head, ev => { if (typeof Board !== 'undefined' && Board.dragging()) return; widgetMenu(id, ev.clientX, ev.clientY); });   // v6.3 보드 카드를 끄는 중에는 메뉴를 띄우지 않음
    head.addEventListener('dblclick', ev => { if (ev.target.closest('.wbw-x, .wbw-o')) return; if (isBare(wNow(id))) { Docs.startText(id, ev.clientX, ev.clientY); return; } renameWidget(id); });   // v4.2 텍스트 = 두 번 누르면 그 자리에서 고침
    // v4.7 위젯 안쪽 우클릭도 머리줄과 같은 메뉴(작가 12/10 12:54 ‘글 위젯 내부도 우클릭으로 같은 메뉴가 뜨게’) — 작가 앱 작업대(wb.js)처럼 쓰는 중(.editing)만 편집기 · 브라우저 몫.
    //      전에는 [contenteditable]이면 다 비켜서, 읽기만인 편집기 글(contenteditable="false" — 글 위젯 · 문서 위젯 미리보기) 위에서는 메뉴가 안 떴음. 지금 쓸 수 있는 글 칸(메모 칸)만 비킨다
    $('.wbw-b', e).addEventListener('contextmenu', ev => { const ce = ev.target.closest('[contenteditable]'); if (e.classList.contains('editing') || (ce && ce.isContentEditable)) return; ev.preventDefault(); ev.stopPropagation(); widgetMenu(id, ev.clientX, ev.clientY); });
    let s0 = null, down = null;
    head.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });   // v2.4 누른 자리부터 셈 — 처음 7px만큼 손보다 늦게 따라오던 것(위젯이 손에 붙어 움직임)
    rz.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });
    // 끌어 옮기기 — 손을 그대로 따라 움직이고 놓을 때 8px 눈금(작가 v7.1) · v3 그룹(작가 wb.js wireWidget 그대로):
    //   손이 그룹 상자(펴진 것 — 보이는 안쪽이나 이름 줄) 위에 오면 그 상자에 진한 테 + ‘이름’에 넣기 · 거기 놓으면 그룹 안으로 · 상자 밖에 놓으면 그룹에서 나옴(같은 구역 안에서).
    //   그룹 안에 있던 위젯은 끄는 동안 구역 판 위로 올려 둠(.wb-lift — 상자가 넘친 것을 자르므로) · 놓일 자리가 상자 밖이면 상자가 미리 커져 보이고 놓으면 그 크기로(되돌리기 한 번)
    const peekOff = S0 => { const pk = S0 && S0.peek; if (!pk) return; pk.fe.style.width = pk.w; pk.fe.style.height = pk.h; pk.fe.classList.remove('wb-grow'); delete pk.fe._g0; S0.peek = null; Groups.layout(pk.fe.parentElement); };
    const growPeek = (S0, g, lx, ly) => {
      if (S0.peek && (!g || S0.peek.fe !== g.el)) peekOff(S0); if (!g) return;
      const gg = gNow(g.gid); if (!gg) return; const need = Groups.fitGroup(gg, lx, ly, S0.w, S0.h);
      if (need.w <= (gg.w || 0) && need.h <= (gg.h || 0)) { peekOff(S0); return; }
      if (!S0.peek) { S0.peek = { fe: g.el, w: g.el.style.width, h: g.el.style.height }; g.el._g0 = { w: g.el.offsetWidth, h: g.el.offsetHeight }; }   // 커지기 전 크기(groupAt이 이것으로 판정 — 손이 상자를 벗어날 수 있게)
      g.el.classList.add('wb-grow'); g.el.style.width = need.w + 'px'; g.el.style.height = need.h + 'px';
    };
    // v3.1 구역끼리(hopMove — 아래 ‘구역끼리 끌어 옮기기’): 손이 머무는 띠 안에서 따라가고, 다른 구역의 띠로 건너가면 위젯도 그 띠로 · 놓으면 그 구역으로(되돌리기 한 번 · 알림)
    const moveTo = (cx, cy) => { if (!s0) return; const H = s0.H, b0 = s0.band;
      const m = hopMove(H, e, cx, cy, s0.gx, s0.gy, 0, null); if (m.sw) { markGroup(b0, null); pillAt(b0, null); peekOff(s0); s0.band = m.band; }
      const band = s0.band, o = bandAt(band), rx = m.x, ry = m.y;
      if (s0.join) { const te = Tarae.dropAt(cx, cy, e); Tarae.markDrop(te); s0.tr = te ? te.dataset.wb : null;   // v4 영상 위젯이 타래 위젯 위 — 놓으면 그 타래의 마지막 장(그룹 넣기보다 먼저)
        if (te) { markGroup(band, null); pillAt(band, null); growPeek(s0, null); s0.to = { gid: null, x: snap(rx), y: snap(ry) }; return; } }
      const g = groupAt(band, cx, cy); markGroup(band, g ? g.gid : null);
      if (g) { const hr = g.host.getBoundingClientRect(); const lx = snap(o.x + rx - hr.left), ly = snap(o.y + ry - hr.top); s0.to = { gid: g.gid, x: lx, y: ly }; growPeek(s0, g, lx, ly); }
      else { s0.to = { gid: null, x: snap(rx), y: snap(ry) }; growPeek(s0, null); }
      const w = wNow(id), cg = w && M.liveGroup(w); pillAt(band, g && (!cg || cg.id !== g.gid) ? g.el : null, g ? ((gNow(g.gid) || {}).name || '그룹') : ''); };   // 다른 그룹 위면 그 머리 위에 ‘이름’에 넣기(제 그룹 안에서 옮길 때는 없음)
    let many = false;   // v6.2 고른 것 둘 이상 중 하나를 끌면 함께 옮기기(pick.js — 본앱 stage.js 함께 옮기기: 손 옆 이름표 · 놓일 자리 점선)
    U.drag(head, {
      skip: ev => (typeof Board !== 'undefined' && Board.on()) || !!ev.target.closest('.wbw-x, .wbw-o') || $('.wbw-t', e).classList.contains('editing'),   // v6.1 보드 카드는 board.js가 끎(v6.3 — 격자 칸으로)
      onStart: mv => { if (typeof Pick !== 'undefined' && Pick.multi(id) && Pick.dragStart(id, down ? down.x : mv.clientX, down ? down.y : mv.clientY)) { many = true; if (typeof Scrap !== 'undefined' && Scrap.hideTip) Scrap.hideTip(); return; }
        const w = wNow(id), band = e.closest('.secband'); if (!w || !band) return; if (typeof Scrap !== 'undefined' && Scrap.hideTip) Scrap.hideTip();
        const inG = e.parentElement !== band, o = bandAt(band), r = e.getBoundingClientRect(), cx = down ? down.x : mv.clientX, cy = down ? down.y : mv.clientY;
        s0 = { x: inG ? r.left - o.x : (w.x || 0), y: inG ? r.top - o.y : (w.y || 0), cx, cy, gx: cx - r.left, gy: cy - r.top, band, w: e.offsetWidth, h: e.offsetHeight, lifted: inG, to: null, peek: null, H: hopStart(band), join: typeof Tarae !== 'undefined' && Tarae.canJoin(w), tr: null };   // v4.3 링크 · 그림 · 문서 · 파일 위젯도 타래 위에
        if (inG) { keepFocus(e, () => band.appendChild(e)); e.classList.add('wb-lift'); e.style.left = s0.x + 'px'; e.style.top = s0.y + 'px'; }
        V.drag = { id }; e.classList.add('moving'); },
      onMove: mv => { if (many) { Pick.dragMove(mv.clientX, mv.clientY); return; } if (!s0) return; moveTo(mv.clientX, mv.clientY); hopEdge(s0.H, mv.clientX, mv.clientY, moveTo); },
      onEnd: () => { if (many) { many = false; Pick.dragEnd(); return; } e.classList.remove('moving'); const S0 = s0; s0 = null; V.drag = null; if (!S0) return; hopEnd(S0.H); markGroup(S0.band, null); pillAt(S0.band, null); if (S0.join) Tarae.markDrop(null);
        const w = wNow(id); if (!w) { peekOff(S0); if (S0.lifted) render(); return; }
        if (S0.tr) { peekOff(S0); if (Tarae.absorb(id, S0.tr)) return; e.classList.remove('wb-lift'); place(e, w); render(); return; }   // v4 타래 위에 놓음(이미 그 타래에 있는 영상이면 제자리로)
        const nz = S0.band.dataset.sec; if (nz && nz !== w.zone && S.zones[nz]) { dropZone(e, w, S0, nz); return; }   // v3.1 다른 구역에 놓음
        const cur = M.liveGroup(w), cid = cur ? cur.id : null, to = S0.to, tid = to ? to.gid : cid;
        if (!to || (tid === cid && to.x === (w.x || 0) && to.y === (w.y || 0)) || (tid && !gNow(tid))) { peekOff(S0); if (S0.lifted) settle(e, w, cur); else place(e, w); fitBand(S0.band); return; }   // 제자리 — 올려 둔 것은 제 그룹 안으로
        const nw = Object.assign({}, w, { x: to.x, y: to.y });
        if (tid !== cid) { nw.z = (tid ? M.topZin(tid) : M.topZ(w.zone)) + 1; if (tid) nw.group = tid; else delete nw.group; }   // 옮겨 간 묶음의 맨 위로
        const label = tid === cid ? '위젯 옮기기' : tid ? '그룹에 넣기' : '그룹에서 꺼내기';
        const g2 = tid ? gNow(tid) : null, need = g2 ? Groups.fitGroup(g2, to.x, to.y, S0.w, S0.h) : null, grow = !!need && (need.w > (g2.w || 0) || need.h > (g2.h || 0));
        if (!grow || !S0.peek || S0.peek.fe.dataset.fid !== tid) peekOff(S0); else { S0.peek.fe.classList.remove('wb-grow'); delete S0.peek.fe._g0; }
        tx(label, put => { put('items', id, nw); if (grow) put('groups', tid, Object.assign({}, g2, { w: need.w, h: need.h })); }, { quiet: true });
        if (tid !== cid && tid) Groups.flash(tid); }
    });
    let r0 = null;
    U.drag(rz, {
      skip: () => (typeof Board !== 'undefined' && Board.on()),
      onStart: mv => { const w0 = wNow(id); if (!w0) return; r0 = { w: e.offsetWidth, h: e.offsetHeight, cx: down ? down.x : mv.clientX, cy: down ? down.y : mv.clientY, band: e.closest('.secband'), bare: isBare(w0), ts: tsOf(w0) }; e.classList.add('sizing'); },
      onMove: mv => { if (!r0) return;
        if (r0.bare) {   // v4.2 텍스트 모서리 = 글자째 배율(손이 간 만큼을 대각선에 대어 셈 · 0.5~4배)
          const dx = mv.clientX - r0.cx, dy = mv.clientY - r0.cy, W0 = Math.max(1, r0.w), H0 = Math.max(1, r0.h);
          const k = Math.max(TS.min / r0.ts, Math.min(TS.max / r0.ts, ((W0 + dx) * W0 + (H0 + dy) * H0) / (W0 * W0 + H0 * H0)));
          e.style.width = Math.max(24, Math.round(W0 * k)) + 'px'; e.style.setProperty('--ts', String(+(r0.ts * k).toFixed(3))); return;
        }
        const isL = e.classList.contains('k-link'); e.style.width = Math.max(MIN.w, Math.round((r0.w + mv.clientX - r0.cx) / GRID) * GRID) + 'px'; e.style.height = Math.max(isL ? 40 : MIN.h, Math.round((r0.h + mv.clientY - r0.cy) / GRID) * GRID) + 'px'; if (isL) Scrap.reform(e, e.offsetHeight); },   // v2.6 링크는 한 줄(44)까지 줄고, 크기에 따라 한 줄 · 메모 · 카드
      onEnd: () => { e.classList.remove('sizing'); const st = r0; r0 = null; if (!st) return; const w = wNow(id); if (!w) return; const nw = e.offsetWidth, nh = e.offsetHeight;
        if (st.bare) { const ts = Math.max(TS.min, Math.min(TS.max, parseFloat(e.style.getPropertyValue('--ts')) || st.ts)); if (nw === w.w && Math.abs(ts - tsOf(w)) < 0.005) { place(e, w); return; } tx('텍스트 크기', put => put('items', id, Object.assign({}, w, { w: nw, h: nh, ts: +ts.toFixed(3) })), { quiet: true }); return; }
        if (nw === w.w && nh === w.h) return; tx('위젯 크기', put => put('items', id, Object.assign({}, w, { w: nw, h: nh })), { quiet: true }); }
    });
    // v4.2 텍스트 오른쪽 변 막대 = 폭만(글자 크기 그대로 · 줄 바꿈 자리 · 8px 눈금)
    const wz = $('.vb-wz', e);
    if (wz) {
      let q0 = null;
      wz.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });
      U.drag(wz, {
        skip: () => (typeof Board !== 'undefined' && Board.on()),
        onStart: mv => { if (!wNow(id)) return; q0 = { w: e.offsetWidth, cx: down ? down.x : mv.clientX }; e.classList.add('sizing'); },
        onMove: mv => { if (!q0) return; e.style.width = Math.max(40, Math.round((q0.w + mv.clientX - q0.cx) / GRID) * GRID) + 'px'; },
        onEnd: () => { e.classList.remove('sizing'); const st = q0; q0 = null; if (!st) return; const w = wNow(id); if (!w) return; const nw = e.offsetWidth, nh = e.offsetHeight; if (nw === w.w) return; tx('텍스트 폭', put => put('items', id, Object.assign({}, w, { w: nw, h: nh })), { quiet: true }); }
      });
    }
  }
  // v4.2 텍스트를 고치고 나면 그 높이를 적어 둠(구역 길이 · 빈 자리 셈용 — 이 화면에서 손댔을 때만: 기기마다 글꼴이 달라 서로 덮어쓰지 않게)
  function fitBare(id, e0) { const w = wNow(id), e = e0 || elOf(id); if (!isBare(w) || !e || !e.isConnected) return; const nh = e.offsetHeight; if (!nh || Math.abs(nh - (w.h || 0)) < 2) return; Store.write('items', id, Object.assign({}, w, { h: nh })); }
  // v3 끌기 도우미(작가 wb.js) — 구역 띠의 안쪽 기준점 · 손 아래 그룹(펴진 것 · 겹쳤으면 위의 것) · 놓을 그룹 테 · ‘이름’에 넣기 알약 · 올려 둔 위젯을 제 그룹 안으로
  const bandAt = sb => { const r = sb.getBoundingClientRect(); return { x: r.left + sb.clientLeft, y: r.top + sb.clientTop }; };
  function groupAt(sb, px, py) {   // 손 자리(px · py)가 그룹의 보이는 안쪽이나 이름 줄 위면 그 그룹 — 끄는 동안 미리 커진 상자(wb-grow)는 커지기 전 크기로(안 그러면 손이 상자를 못 벗어나 빼낼 수 없음)
    let best = null; const inR = r => !!r && px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
    const base = (fe, r) => { if (!r || !fe._g0) return r; const fr = fe.getBoundingClientRect(); return { left: r.left, top: r.top, right: Math.min(r.right, fr.left + fe._g0.w), bottom: Math.min(r.bottom, fr.top + fe._g0.h) }; };
    $$(':scope > .frame[data-fid]:not(.folded)', sb).forEach(fe => { const hd = $(':scope > .fhead', fe); if (!inR(base(fe, Groups.visibleBody(fe))) && !inR(base(fe, hd && hd.getBoundingClientRect()))) return; const z = parseInt(fe.style.zIndex, 10) || 0; if (!best || z >= best.z) best = { gid: fe.dataset.fid, el: fe, host: Groups.hostOf(fe), z }; });
    return best;
  }
  const markGroup = (sb, gid) => $$('#st-inner .frame[data-fid]').forEach(fe => fe.classList.toggle('drop', !!gid && fe.dataset.fid === gid));
  const pillAt = (sb, fe, name) => { let pl = sb.querySelector(':scope > .wbin:not(.vb-hoppill):not(.vb-trpill)'); if (!fe) { if (pl) pl.remove(); return; } if (!pl) { pl = el('<span class="wbin" aria-hidden="true"></span>'); sb.appendChild(pl); } pl.textContent = `‘${name}’에 넣기`; pl.style.left = (fe.offsetLeft + fe.offsetWidth / 2) + 'px'; pl.style.top = fe.offsetTop + 'px'; };   // v4 타래 알약(.vb-trpill)은 따로
  function settle(e, w, g) { const fe = g ? Groups.elOf(g.id) : null, host = fe ? Groups.hostOf(fe) : null; e.classList.remove('wb-lift'); if (!host || !e.isConnected || fe.classList.contains('folded')) { render(); return; } keepFocus(e, () => host.appendChild(e)); place(e, w); }

  /* ---------- v3.1 구역끼리 끌어 옮기기(작가 12/8 23:49 ‘요소를 구역끼리 드래그&드랍으로도 · 아래로 끌면 구역이 길어지는 것은 마음에 듦(꼭 기억) — 일정 이상 끌면 구역으로’) ----------
     끄는 동안 위젯 · 상자는 손이 머무는 구역 띠(H.band) 안에서 손을 따라간다. 띠는 지금처럼 따라 늘어나되,
     그 띠의 처음 높이(끌기 시작 때 · 그 띠에 들어왔을 때 — H.h0)보다 HOP만큼 더 내려가면 다음 구역으로 건너감(늘던 띠는 처음 높이로 돌아가 다음 띠가 손 밑으로 올라옴).
     위로는 띠 위 끝을 넘어 다른 띠 안에 손이 들어가면 그 구역으로. 꺼 둔 구역(이름표만) · 움직이는 띠는 건너뜀 — 탭 보기 = 그 탭의 구역들 · 이어보기 = 이 소분류의 모든 구역.
     표시: 건너간 띠 = 작가 캔버스의 ‘놓을 구역’(.secband.drop — 옅은 포인트 색 · 테) + 이름표 옆 알약 ‘‘구역’으로 옮기기’(작가 .wbin) ·
       띠가 처음 높이를 넘어 늘어나는 동안 건너갈 자리에 점선 줄 ‘여기까지 내리면 ‘다음 구역’으로’(.vb-hopln — 다음 구역이 있을 때만).
     가장자리 굴림: 손이 작업대 위(탭 줄 아래) · 아래 끝 가까이면 굴림(작가 laySort 가장자리 굴림 결) — 아래로는 끌기 전 끝 + HOP까지만(띠가 끝없이 늘지 않게).
     v3.1.1(작가 12/9 01:33 ‘지금 내리는 영역의 절반만큼만에 아래 구역으로 — 지금 너무 길어져서 불편’): HOP 120 → 60(점선 안내 줄도 그만큼 위로). */
  const HOP = 60, EDGE = 44;
  const roOf = t => { const s = String(t || ''), c = s.charCodeAt(s.length - 1); if (c >= 0xAC00 && c <= 0xD7A3) { const j = (c - 0xAC00) % 28; return j === 0 || j === 8 ? '로' : '으로'; } return /[360]$/.test(s) ? '으로' : '로'; };
  const hopBands = () => $$('#st-inner .secband[data-sec]').filter(b => !b.classList.contains('wbz-off') && !b.classList.contains('wbz-anim') && !!S.zones[b.dataset.sec]);
  function hopStart(band) { const cv = canvasEl(); return { home: band, band, h0: new Map([[band, band.offsetHeight]]), cx: 0, cy: 0, raf: 0, run: null, done: false, maxTop: cv ? Math.max(0, cv.scrollHeight - cv.clientHeight) + HOP : 0 }; }
  // 손 자리로 지금 띠를 정함 — 건너갔으면 true
  function hopAt(H, cx, cy) {
    const cur = H.band; if (!cur.isConnected) return false;
    const r = cur.getBoundingClientRect(), h0 = H.h0.get(cur) || cur.offsetHeight; let nb = null;
    if (cy < r.top - 2) nb = hopBands().find(b => { if (b === cur) return false; const q = b.getBoundingClientRect(); return cy >= q.top && cy < q.bottom; }) || null;
    else if (cy > r.top + h0 + HOP) { const bs = hopBands(), i = bs.indexOf(cur); nb = i >= 0 ? bs[i + 1] || null : null; }
    if (!nb) return false;
    cur.style.height = h0 + 'px'; hopLine(cur, null);
    H.band = nb; if (!H.h0.has(nb)) H.h0.set(nb, nb.offsetHeight);
    hopPaint(H); return true;
  }
  function hopPaint(H) {
    $$('#st-inner .secband.drop').forEach(b => { if (b !== H.band || H.band === H.home) b.classList.remove('drop'); });
    let pl = $('#st-inner .vb-hoppill');
    if (H.band === H.home) { if (pl) pl.remove(); return; }
    H.band.classList.add('drop');
    const z = S.zones[H.band.dataset.sec], lab = $(':scope > .lab', H.band), nm = (z && z.name) || '구역';
    if (!pl || pl.parentElement !== H.band) { if (pl) pl.remove(); pl = el('<span class="wbin vb-hoppill" aria-hidden="true"></span>'); H.band.appendChild(pl); }
    pl.textContent = `‘${nm}’${roOf(nm)} 옮기기`;
    if (lab) { pl.style.left = (lab.offsetLeft + lab.offsetWidth + 14 + pl.offsetWidth / 2) + 'px'; pl.style.top = (lab.offsetTop + lab.offsetHeight / 2) + 'px'; }
  }
  // 띠가 처음 높이를 넘어 늘어나는 동안 — 건너갈 자리(처음 높이 + HOP)에 점선 줄 + 안내(다음 구역이 있을 때만). py = 띠 위 끝에서 손까지
  function hopLine(band, H, py) {
    let ln = $(':scope > .vb-hopln', band);
    const bs = H ? hopBands() : [], next = H ? bs[bs.indexOf(band) + 1] : null, h0 = H ? H.h0.get(band) || 0 : 0;
    if (!H || !next || py < h0 - 24) { if (ln) ln.remove(); return; }
    if (!ln) { ln = el('<div class="vb-hopln" aria-hidden="true"><span></span></div>'); band.appendChild(ln); }
    const z = S.zones[next.dataset.sec], nm = (z && z.name) || '다음 구역';
    $('span', ln).textContent = `여기까지 내리면 ‘${nm}’${roOf(nm)}`; ln.style.top = (h0 + HOP) + 'px';
  }
  // 끄는 것(ex — 위젯 · 상자)을 손 자리로: 띠 건너가기(ex를 새 띠로 옮겨 붙임) · 자리 · 띠 늘이기 · 안내 줄. gx · gy = ex 왼쪽 위에서 잡은 자리 · y0 = 띠 안의 가장 위 · sn = 눈금(상자 8px)
  function hopMove(H, ex, cx, cy, gx, gy, y0, sn) {
    const sw = hopAt(H, cx, cy); if (sw) keepFocus(ex, () => H.band.appendChild(ex));
    const band = H.band, o = bandAt(band), f = sn || (v => v);
    const x = Math.max(0, f(cx - o.x - gx)), y = Math.max(y0 || 0, f(cy - o.y - gy)); ex.style.left = x + 'px'; ex.style.top = y + 'px';
    const h0 = H.h0.get(band) || 0; hopLine(band, H, cy - o.y);
    const need = Math.max(y + ex.offsetHeight + 36, $(':scope > .vb-hopln', band) ? h0 + HOP + 32 : 0); if (need > band.offsetHeight) band.style.height = need + 'px';
    return { band, x, y, sw };
  }
  // 가장자리 굴림 — 손이 작업대 위 · 아래 끝 가까이면 한 박자마다 굴리고 run(cx, cy)을 다시(끄는 것이 손을 따라가게)
  function hopEdge(H, cx, cy, run) {
    if (!H) return; H.cx = cx; H.cy = cy; H.run = run; if (H.raf || H.done) return;
    const step = () => {
      H.raf = 0; if (H.done) return; const cv = canvasEl(); if (!cv) return;
      const q = cv.getBoundingClientRect(), top = Math.max(q.top, stickyBottom());
      let d = H.cy < top + EDGE ? -Math.ceil((top + EDGE - H.cy) / 3) : H.cy > q.bottom - EDGE ? Math.ceil((H.cy - (q.bottom - EDGE)) / 3) : 0;
      d = Math.max(-16, Math.min(16, d)); if (!d) return;
      const t0 = cv.scrollTop, t1 = d > 0 ? Math.min(t0 + d, Math.max(t0, H.maxTop)) : Math.max(0, t0 + d); if (t1 === t0) return;
      cv.scrollTop = t1; if (cv.scrollTop === t0) return;
      H.run(H.cx, H.cy); H.raf = requestAnimationFrame(step);
    };
    H.raf = requestAnimationFrame(step);
  }
  function hopEnd(H) {
    if (!H) return; H.done = true; if (H.raf) cancelAnimationFrame(H.raf); H.raf = 0;
    $$('#st-inner .secband.drop').forEach(b => b.classList.remove('drop')); $$('#st-inner .vb-hoppill, #st-inner .vb-hopln').forEach(x => x.remove());
  }
  // 위젯을 다른 구역에 놓음 — 그 구역의 맨 위(그 구역의 그룹 위면 그 그룹 안) · 되돌리기 한 번 · 알림
  function dropZone(e, w, S0, nz) {
    const z = S.zones[nz], to = S0.to || { gid: null, x: snap(parseFloat(e.style.left) || 0), y: snap(parseFloat(e.style.top) || 0) };
    const g2 = to.gid && gNow(to.gid) && gNow(to.gid).zone === nz ? gNow(to.gid) : null, tid = g2 ? g2.id : null;
    const nw = Object.assign({}, w, { zone: nz, x: to.x, y: to.y, z: (tid ? M.topZin(tid) : M.topZ(nz)) + 1 }); if (tid) nw.group = tid; else delete nw.group;
    const need = g2 ? Groups.fitGroup(g2, to.x, to.y, S0.w, S0.h) : null, grow = !!need && (need.w > (g2.w || 0) || need.h > (g2.h || 0));
    if (!grow || !S0.peek || S0.peek.fe.dataset.fid !== tid) { const pk = S0.peek; if (pk) { pk.fe.style.width = pk.w; pk.fe.style.height = pk.h; pk.fe.classList.remove('wb-grow'); delete pk.fe._g0; S0.peek = null; } } else { S0.peek.fe.classList.remove('wb-grow'); delete S0.peek.fe._g0; }
    e.classList.remove('wb-lift');
    tx(tid ? '다른 구역의 그룹에 넣기' : '다른 구역으로 옮기기', put => { put('items', w.id, nw); if (grow) put('groups', tid, Object.assign({}, g2, { w: need.w, h: need.h })); }, { quiet: true });
    if (tid) Groups.flash(tid);
    setZone(nz);
    const nm = title(w), t = nm.length > 24 ? nm.slice(0, 23) + '…' : nm;
    U.toast(`‘${t}’ → ‘${z.name}’${tid ? ` · ‘${g2.name || '그룹'}’ 안` : ''}`, 2600, { label: '되돌리기', fn: undo });
  }
  function elOf(id) { return $(`#st-inner .wbw[data-wb="${CSS.escape(id)}"]`) || $(`#st-inner .hwms-pc[data-wb="${CSS.escape(id)}"]`) || $(`#sd-flts .sd-w[data-wb="${CSS.escape(id)}"]`) || $(`#st-inner .sd-w[data-wb="${CSS.escape(id)}"]`) || $(`#st-inner .hw-card[data-wb="${CSS.escape(id)}"]`); }   // v8.3 띄운 창(side.js)이 곁의 이름표보다 먼저   // v8.2 원고의 곁 카드도   // v8.0 화 보드 카드도 · v8.1 원고의 조각글(종이에서 바로 고침 — docs.js startText가 이것으로 찾음)
  function select(id, scroll = true) {
    const nodeOf = x => elOf(x) || Groups.elOf(x) || (typeof Board !== 'undefined' ? Board.gcard(x) : null);   // v6.1 보드의 그룹 카드
    if (V.sel === id) { if (scroll && id) reveal(nodeOf(id)); return; }
    V.sel = id; $$('#st-inner .wbw.sel, #st-inner .wbg.sel, #st-inner .hw-card.sel, #st-inner .hwms-pc.sel, #st-inner .hwms-div.sel, #st-inner .sd-w.sel, #sd-flts .sd-w.sel').forEach(x => x.classList.remove('sel'));
    if (id) { const e = nodeOf(id); if (e) { if (e.classList.contains('wbw') || e.classList.contains('wbg') || e.classList.contains('hw-card') || e.classList.contains('hwms-pc') || e.classList.contains('sd-w')) e.classList.add('sel'); if (e.classList.contains('hwms-pc') && e.previousElementSibling && e.previousElementSibling.classList.contains('hwms-div')) e.previousElementSibling.classList.add('sel'); if (scroll) reveal(e); } }   // v3 그룹을 고르면 레이어 창 줄만 진하게(상자는 그대로 — 작가 앱처럼)
    if (typeof Layers !== 'undefined') Layers.paintSel();
  }
  // 그것이 보이게(그룹 안에서 굴려져 가려졌으면 그룹 안쪽부터 · 머리 · 탭 줄에 가리지 않게) + 반짝 — near = 막 만든 그룹(다 보일 만큼만)
  function reveal(e, near) {
    if (!e) return;
    const fb = e.classList.contains('frame') ? null : e.closest('.frame > .fbody');
    if (fb) { const br = fb.getBoundingClientRect(), r0 = e.getBoundingClientRect(); if (r0.top < br.top + 4 || r0.bottom > br.bottom - 4) fb.scrollTop = Math.max(0, fb.scrollTop + (r0.top - br.top) - 12); if (r0.left < br.left + 4 || r0.right > br.right - 4) fb.scrollLeft = Math.max(0, fb.scrollLeft + (r0.left - br.left) - 12); }
    revealEl(e, !near ? true : !still());
  }
  // 레이어 창 줄 · 전체보기의 위젯을 누르면 — 그 위젯으로(꺼 둔 구역 · 접은 그룹이면 그 띠 · 이름표로 가서 알림)
  function pick(id) {
    const w = S.items[id] || gNow(id); if (!w) return; const isG = !S.items[id];
    const z = S.zones[w.zone];
    if ((typeof Board !== 'undefined' && Board.on()) && !(z && z.off && view() === 'stream')) { select(id, !Board.offOf(w)); if (Board.offOf(w)) U.toast(w.hidden || (!isG && M.liveGroup(w) && M.liveGroup(w).hidden) ? '작업대에서 닫아 둔 것이라 보드에도 없어요 — 줄의 눈을 누르면 둘 다에 보여요' : '보드에서 내려 둔 것이에요 — 줄의 눈을 누르면 보드에 올라와요', 3000); return; }   // v6.1 보드(접은 그룹 · 상자 안 굴림은 작업대 이야기)
    if (z && z.off && view() === 'stream') { const sb = $(`#st-inner .secband[data-sec="${CSS.escape(z.id)}"]`); select(id, false); if (sb) revealEl(sb); U.toast('꺼 둔 구역에 있어요 — 구역 이름표 끝의 눈을 누르면 펼쳐져요', 3000); return; }
    const g = isG ? null : M.liveGroup(w);
    if (g && g.hidden) { select(id, false); U.toast('닫아 둔 그룹 안에 있어요 — 레이어 창에서 그룹 줄의 눈을 누르면 다시 보여요', 3000); return; }
    if (g && g.folded) { select(id, false); const fe = Groups.elOf(g.id); if (fe) { revealEl(fe); Groups.flash(g.id); } U.toast('접어 둔 그룹 안에 있어요 — 이름표 왼쪽의 ›를 누르면 펴져요', 3000); return; }
    select(id, true);   // 겹친 차례는 그대로(영상함은 레이어 창 줄 차례 = 겹침 차례 — 줄을 눌렀다고 줄이 뛰지 않게)
  }
  // 누른 것이 맨 위(z — 되돌리기 칸 없이 저장 · 다시 그리지 않고 제자리에서). v3 견주는 묶음: 그룹 안의 위젯끼리 / 구역 판의 것끼리(위젯 · 그룹) — 그룹 안의 위젯을 누르면 그 그룹도 맨 위로
  const peersOf = it => { const g = it.kind ? M.liveGroup(it) : null; return g ? M.membersOf(g.id).filter(x => !x.hidden && x.id !== it.id) : [...M.looseOf(it.zone), ...M.groupsOf(it.zone)].filter(x => !x.hidden && x.id !== it.id); };
  function lift(coll, it) { const top = Math.max(0, ...peersOf(it).map(x => x.z || 0)); if ((it.z || 0) > top) return; Store.write(coll, it.id, Object.assign({}, it, { z: top + 1 })); const e = coll === 'items' ? elOf(it.id) : Groups.elOf(it.id); if (e) e.style.zIndex = String(top + 1); }
  function raise(id) { const w = wNow(id); if (!w) return; lift('items', w); const g = M.liveGroup(w); if (g && !g.hidden) lift('groups', g); }
  function raiseGroup(gid) { const g = gNow(gid); if (g && !g.hidden) lift('groups', g); }
  function closeWidget(id) { const w = wNow(id); if (!w) return; tx(`‘${title(w)}’${eulOf(title(w))} 닫았어요 — 레이어 창에서 다시 켜요`, put => put('items', id, Object.assign({}, w, { hidden: true }))); if (V.sel === id) select(null); }
  // 다시 켜기(레이어 창 눈) — 제 묶음의 맨 위로. v3 닫아 둔 그룹 안의 것이면 그룹째 다시 보임(그룹이 닫힌 채로는 안의 것만 켤 수 없음)
  function showWidget(id) {
    const w = S.items[id]; if (!w) return; const g = M.liveGroup(w);
    tx(`‘${title(w)}’${eulOf(title(w))} 다시 켰어요`, put => { if (g && g.hidden) put('groups', g.id, Object.assign({}, g, { hidden: false, z: M.topZ(g.zone) + 1 })); if (w.hidden) put('items', id, Object.assign({}, w, { hidden: false, z: (g ? M.topZin(g.id) : M.topZ(w.zone)) + 1 })); }, { quiet: true });
  }
  function removeWidget(id) {   // v4 타래를 지우면 안의 장도 함께(되돌리기 한 번) · v4.9 지운 것은 휴지통에 30일
    const w = S.items[id]; if (!w) return; const pgs = w.kind === 'tarae' && typeof Tarae !== 'undefined' ? Tarae.raw(id) : [];
    if (pgs.length && typeof Docs !== 'undefined' && Docs.textLive && pgs.some(p => p.id === Docs.textLive)) Docs.stopText();   // v4.1 쓰던 메모 장
    const ct = pgs.length ? Tarae.countOf(id) : '';   // v4.1 ‘안의 3장 · 메모 2도’ · v4.4 ‘안의 3장 · 갈래 1도’(갈래의 장도 함께)
    tx(`‘${title(w)}’${eulOf(title(w))} 지웠어요${ct ? ` — 안의 ${ct}도` : ''}`, (put, del) => Trash.send(put, del, w, pgs)); if (V.sel === id) select(null);   // v4.9 휴지통으로(30일 — trash.js) · 되돌리기는 그대로
  }
  // v4.8 여러 개를 한 번에 지움(pick.js — 작가 12/10 14:44) — 하나씩 지우는 것(레이어 창 휴지통)과 같은 지우기를 되돌리기 한 번으로 · 타래는 안의 장도 → { n, pages }
  function removeWidgets(ids) {
    const ws = [...new Set(ids)].map(id => S.items[id]).filter(w => w && w.kind && w.zone && !w.trashed); if (!ws.length) return null;
    const dead = []; let pages = 0;
    ws.forEach(w => {
      const pgs = w.kind === 'tarae' && typeof Tarae !== 'undefined' ? Tarae.raw(w.id) : [];
      if (pgs.length && typeof Docs !== 'undefined' && Docs.textLive && pgs.some(p => p.id === Docs.textLive)) Docs.stopText();
      pages += pgs.length; dead.push({ w, pgs });
    });
    tx(null, (put, del) => dead.forEach(d => Trash.send(put, del, d.w, d.pgs)), { quiet: true });   // v4.9 휴지통으로(위젯 하나 = 휴지통 줄 하나 · 타래는 장째)
    if (V.sel && ws.some(w => w.id === V.sel)) select(null);
    return { n: ws.length, pages };
  }
  async function renameWidget(id) {
    const w = wNow(id); if (!w) return;
    const K = { video: ['영상 제목', 'title'], link: ['링크 제목', 'title'], image: ['그림 이름', 'name'], file: ['파일 이름', 'name'], doc: ['문서 이름', 'name'], tarae: ['타래 이름', 'name'], mood: ['무드보드 이름', 'name'], snip: ['메모 보드 이름', 'name'], kw: ['키워드 보관함 이름', 'name'], chk: ['체크리스트 이름', 'name'], quest: ['퀘스트 이름', 'name'], shots: ['묶음 이름', 'name'], book: ['책 이름', 'name'] }[w.kind] || ['글 위젯 이름', 'name'];
    const v = await U.prompt(K[0], '이름', w.kind === 'link' ? Scrap.title(w) : (w[K[1]] || ''));
    if (v == null) return; const cur = wNow(id); if (!cur) return;
    tx('이름 바꾸기', put => put('items', id, Object.assign({}, cur, { [K[1]]: v })), { quiet: true });
  }
  // 막 연 메뉴(U.menu는 그 자리에서 body에 붙임)에 영상함 위젯 메뉴 모양 — 폭 좁게 · 맨 위 줄을 알약으로
  function dressMenu(pill) { const m = $$('body > .menu').pop(); if (!m) return; m.classList.add('vb-wmenu'); if (pill) { const b = m.querySelector('button[role="menuitem"]'); if (b) b.classList.add('vb-mpill'); } }
  // v4.0.2 위젯 우클릭 메뉴(작가 12/9 14:32 ‘지저분 · 너무 넓음’): 맨 위 알약 ‘타래로 이어 붙이기’(영상) → 잘라내기 · 복사 → 제목(이름) 바꾸기 → 그 위젯의 일 →
  //   그룹에서 빼기 · 닫기 · 레이어 창에서 보기 · 다른 구역으로… · 영상 · 그림의 ‘메모 쓰기’는 뺌(메모 칸을 바로 누름 — 링크 · 파일은 한 줄일 때 메모 칸이 안 보여 남김) · 폭 좁게(vbox.css .menu.vb-wmenu)
  async function widgetMenu(id, x, y) {
    const w = wNow(id); if (!w) return;
    if (typeof Pick !== 'undefined' && Pick.on && !Pick.modal) { if (Pick.has(id) && Pick.count() > 1) { Pick.menu(id, x, y); return; } Pick.stop(); }   // v6.2 둘 이상 고른 채 그중 하나 = 고른 위젯 메뉴 · 고르지 않은 위젯이면 고른 것은 풀고 그 위젯 메뉴
    const K = w.kind, items = [{ header: title(w) }];
    const fam = typeof Story !== 'undefined' && Story.isFam && Story.isFam(w), top = fam ? Story.topItem(w) : null;   // v8.4 무드보드 · 메모 보드 · 키워드 보관함 · 체크리스트 · 퀘스트 — ‘…더하기’ 알약을 맨 위로
    if (typeof Tarae !== 'undefined' && Tarae.canJoin(w)) items.push({ id: 'tjoin', label: '타래로 이어 붙이기', svg: 'tarae' });   // 알약(dressMenu) · v4.3 링크 · 그림 · 문서 · 파일 위젯도(스크랩존 타래)
    else if (K === 'tarae') items.push({ id: 'topen', label: '타래 창 열기', svg: 'tarae' });   // v4.2.1 타래 위젯도 맨 위 알약(작가 12/9 16:14 ‘타래로 이어 붙이기처럼 생긴 버튼 — 위로 올리고 눈에 띄게’)
    else if (top) items.push(top);
    items.push({ id: 'ccut', label: '잘라내기', svg: 'scissors', hint: 'Ctrl+X' }, { id: 'ccopy', label: '복사', icon: 'copy', hint: 'Ctrl+C' });   // v3.2 잘라내기 · 복사(clip.js)
    const bare = isBare(w);   // v4.2 텍스트 — 이름 대신 ‘고치기’(두 번 누르기와 같음 · 폰은 길게 누른 메뉴에서) · 배율을 바꿨으면 ‘크기 처음대로’
    if (bare) { items.push({ id: 'tedit', label: '고치기', icon: 'edit', hint: '두 번 누르기' }); if (Math.abs(tsOf(w) - 1) > 0.005) items.push({ id: 'tsreset', label: '크기 처음대로', icon: 'full', hint: `${Math.round(tsOf(w) * 100)}%` }); }
    else items.push({ id: 'rename', label: K === 'video' || K === 'link' ? '제목 바꾸기' : '이름 바꾸기', icon: 'edit' });
    if (K === 'video') items.push(...When.menuItems(w));   // v5.0 언제 볼지… · 상태 ›(마우스가 없는 폰 · 아이패드는 이 길로)
    // v5.1 링크 · 그림 · 파일 — ‘창에서 메모 쓰기’(보기 창: 위에 그 링크 · 그림 · 파일, 아래에 서식 줄 + 메모 · 마우스가 없는 폰 · 아이패드는 이 길로). 서식 있는 메모는 그 자리에서 못 고치므로 ‘메모 쓰기’ 대신 이것만
    const rich = typeof Memo !== 'undefined' && Memo.rich(w), mwin = { id: 'mwin', label: '창에서 메모 쓰기', icon: 'popup' };
    const crop = { id: 'crop', label: '사진 맞추기', icon: 'crop' }, canCrop = typeof PhotoFit !== 'undefined' && PhotoFit.can(w);   // v5.2 타래 표지 · 그림 — 창에 맞춰 자르기(photofit.js · 마우스가 없는 폰 · 아이패드는 이 길로)
    if (bare) { /* 텍스트는 창으로 크게 쓰기 없이 */ }
    else if (K === 'tarae') { if (canCrop) items.push(crop); }   // 타래 창 열기는 맨 위 알약으로
    else if (K === 'link') items.push({ id: 'open', label: '열기(새 탭)', icon: 'out' }, ...(rich ? [] : [{ id: 'memo', label: '메모 쓰기', svg: 'memo' }]), mwin, { id: 'copy', label: '주소 복사', icon: 'copy' });
    else if (K === 'image') items.push({ id: 'view', label: '크게 보기', icon: 'full' }, ...(canCrop ? [crop] : []), mwin);
    else if (K === 'doc') items.push({ id: 'opendoc', label: '문서 창으로 열기', icon: 'full' });
    else if (K === 'file') { const ok = Scrap.fileState(w) === 'ok'; items.push({ id: 'open', label: '열기(새 탭)', icon: 'out', dim: !ok }, ...(rich ? [] : [{ id: 'memo', label: '메모 쓰기', svg: 'memo' }]), mwin, { id: 'copy', label: '받는 주소 복사', icon: 'copy', dim: !ok }); }
    else if (K === 'shots') items.push({ id: 'sopen', label: '펼쳐서 넘겨 보기', icon: 'full' });   // v9.0 장면 묶음
    else if (K === 'book') items.push({ id: 'bopen', label: '책 펼치기', icon: 'full' }, { id: 'blist', label: '목록부터 펼치기', icon: 'layers', hint: matchMedia('(hover: hover) and (pointer: fine)').matches ? 'Shift' : '' });   // v9.9 책 · v9.17 목록부터(표지의 Shift+누르기 — 손가락은 이 길로)
    else if (K === 'text') items.push({ id: 'big', label: '창으로 크게 쓰기', icon: 'full' });   // v8.2 조각글 상태는 화로(zone.pst)
    if (typeof Labels !== 'undefined' && Labels.canW(w)) items.push({ id: 'lbl', label: '라벨…', svg: 'tag', hint: Labels.hintW(w) });   // v9.5 위젯에도 라벨(같은 라벨 · 찾기에서 #라벨)
    if (typeof Story !== 'undefined' && Story.menuItems) { const sm = Story.menuItems(w); if (fam && sm.length) items.push('sep'); items.push(...sm); }   // v8.4 그 위젯의 묶음은 구분선 아래(작가 12/18 ‘배열부터 새 그룹처럼’)   // v8.2 원고에서 쓰기 · 원고에 넣기 · 무드보드 · 메모 보드 · 작품 내내   // v3 글 위젯 — 작가 건의(12/8) ‘창으로 크게 쓰기’ · v8.0 조각글 상태 ›
    items.push('sep');
    if (M.liveGroup(w)) items.push({ id: 'out', label: '그룹에서 빼기', icon: 'ungroup' });   // v3 그룹 안의 위젯 — 상자 옆으로(작가 v7.2)
    const onB = (typeof Board !== 'undefined' && Board.on()), inRow = onB && !!(elOf(id) && elOf(id).classList.contains('wbk'));   // v6.1 보드 — 닫기 대신 ‘보드에서 내리기’ · ‘작업대에서 보기’(그룹 카드 안의 줄은 X가 없어 귀띔 없이)
    items.push(onB ? { id: 'boff', label: '보드에서 내리기', icon: 'eyeoff', hint: inRow ? '' : 'X' } : { id: 'close', label: '닫기 — 눈 끄기', icon: 'eyeoff', hint: 'X' }, ...(onB ? [{ id: 'bdesk', label: '작업대에서 보기', icon: 'tools' }] : []), { id: 'layers', label: '레이어 창에서 보기', icon: 'layers', dim: true }, { id: 'move', label: '다른 구역으로…', icon: 'fwd' });   // v3.1 옮기기 창(작가 12/8 23:49)
    if (typeof Pick !== 'undefined' && view() !== 'all' && !onB) items.push({ id: 'pick', label: '여러 개 고르기', icon: 'picks', hint: matchMedia('(hover: hover) and (pointer: fine)').matches ? 'Shift' : '' });   // v4.8 골라서 한 번에 지우기(pick.js) — 귀띔은 짧게(메뉴 폭 216px: ‘Shift+누르기’면 이름이 잘림)
    const pr = U.menu(items, x, y); dressMenu(items.some(it => it && (it.id === 'tjoin' || it.id === 'topen' || (top && it === top))));
    const r = await pr;
    if (When.onMenu(id, r, x, y)) return;   // v5.0
    if (r === 'lbl') { Labels.pickW(id, { x, y }); return; }   // v9.5
    if (r === 'sopen') { Shots.open(id); return; }   // v9.0
    if (r === 'bopen') { Book.open(id); return; }   // v9.9
    if (r === 'blist') { Book.open(id, { view: 'list' }); return; }   // v9.17
    if (typeof Story !== 'undefined' && Story.onMenu(id, r)) return;   // v8.0 조각글 상태
    if (r === 'mwin' || (r === 'memo' && typeof Memo !== 'undefined' && Memo.rich(wNow(id)))) { if (typeof Watch !== 'undefined') Watch.edit(id); }   // v5.1
    else if (r === 'memo') {
      const cur = wNow(id); if (cur && (cur.kind === 'link' || cur.kind === 'file') && (cur.h || 0) < 64) { tx('메모 칸 열기', put => put('items', id, Object.assign({}, cur, { h: 120 })), { quiet: true }); render(); }   // 한 줄이면 메모가 보이는 높이로
      requestAnimationFrame(() => { const e = elOf(id); const m = e && $('.vb-memo', e); if (m) { m.focus(); const sel = window.getSelection(); if (sel && m.lastChild) { sel.selectAllChildren(m); sel.collapseToEnd(); } } });
    }
    else if (r === 'open') { if (w.url && (w.kind !== 'file' || Scrap.fileState(w) === 'ok')) window.open(w.url, '_blank', 'noopener'); }
    else if (r === 'copy') { if (!w.url || (w.kind === 'file' && Scrap.fileState(w) !== 'ok')) return; try { await navigator.clipboard.writeText(w.url); U.toast('주소를 복사했어요'); } catch (e) { U.prompt('주소', '주소', w.url); } }
    else if (r === 'view') Scrap.view(id);
    else if (r === 'crop') PhotoFit.edit(id);   // v5.2
    else if (r === 'opendoc') Docs.open(id);
    else if (r === 'big') Docs.open(id);
    else if (r === 'tedit') { select(id, false); requestAnimationFrame(() => Docs.startText(id)); }
    else if (r === 'tsreset') { const cur = wNow(id); if (cur) { const k = 1 / tsOf(cur); const e = elOf(id); const nw = Math.max(40, Math.round((cur.w || 240) * k)); let nh = Math.round((cur.h || 40) * k); if (e) { e.style.width = nw + 'px'; e.style.setProperty('--ts', '1'); nh = e.offsetHeight || nh; } tx('텍스트 크기 처음대로', put => put('items', id, Object.assign({}, cur, { w: nw, h: nh, ts: 1 })), { quiet: true }); } }
    else if (r === 'tjoin') Tarae.fromWidget(id);   // v4 · v4.3 영상 아닌 위젯도
    else if (r === 'topen') Tarae.open(id);
    else if (r === 'out') Groups.outOf(id);
    else if (r === 'move') moveWidget(id);
    else if (r === 'ccut') Clip.take('cut', 'w', id);
    else if (r === 'ccopy') Clip.take('copy', 'w', id);
    else if (r === 'rename') renameWidget(id);
    else if (r === 'close') closeWidget(id);
    else if (r === 'boff') Board.unboard(id, 'w');   // v6.1
    else if (r === 'bdesk') Board.showOnDesk(id);
    else if (r === 'layers') { Layers.open(true); select(id); }
    else if (r === 'pick') Pick.start(id);
  }
  // v3.1 옮기기 창(movepick.js — 작가 ‘보낼 곳을 그림으로 고르는 창’ 결) — 고른 구역의 빈 자리로 · 그 구역의 맨 위 · 그룹에서는 나옴 · 되돌리기 한 번 · 알림(가서 보기 · 되돌리기)
  async function moveWidget(id) {
    const w = wNow(id); if (!w || typeof MovePick === 'undefined') return;
    const nm = title(w), t1 = nm.length > 24 ? nm.slice(0, 23) + '…' : nm;
    const r = await MovePick.open({ title: `‘${t1}’ 옮기기`, from: w.zone, w });
    const cw = wNow(id); if (!r || !cw || r.zone === cw.zone || !S.zones[r.zone]) return;
    const p = freeSpot(r.zone, cw.w || 300, cw.h || 180), nw = Object.assign({}, cw, { zone: r.zone, x: p.x, y: p.y, z: M.topZ(r.zone) + 1 }); delete nw.group;
    if (typeof Story !== 'undefined') Story.onPlace(nw, r.zone);   // v8.0 화 보드면 그 화 맨 끝
    tx('다른 구역으로 옮기기', put => put('items', id, nw), { quiet: true });
    const z = S.zones[r.zone], tb = S.tabs[z.tab];
    U.toast(`‘${t1}’ → ${tb.name} › ${z.name}의 빈 자리로`, 8000, [{ label: '가서 보기', fn: () => goTo(id) }, { label: '되돌리기', fn: undo }]);
  }

  /* ---------- 새 위젯 · 놓기 ---------- */
  // v3 구역 판에서 차지한 네모 — 판에 바로 놓인 위젯 · 그룹 상자(접혔으면 이름표). 그룹 안의 위젯은 상자가 대신. skip = 셈하지 않을 것(옮기는 그것)
  function takenOf(zone, skip) { return [...M.looseOf(zone).filter(i => !i.hidden && i.id !== skip).map(i => ({ x: i.x || 0, y: i.y || 0, w: i.w || 300, h: i.h || 180 })), ...M.groupsOf(zone).filter(g => !g.hidden && g.id !== skip).map(g => Groups.box(g))]; }
  function freeSpot(zone, w, h, extra = [], fit = false, skip = null) {   // v3.2 skip = 셈에서 뺄 위젯 · 그룹(옮기는 그것) · 구역 안 빈 자리(왼쪽 위부터 줄맞춰) · extra = 아직 저장 전인 새 자리들 · fit = 판 폭 안에 다 들어가는 자리만(v3 그룹 상자 — 판 밖으로 나가 굴려야 보이지 않게)
    const taken = takenOf(zone, skip).concat(extra), cv = canvasEl(), right = fit ? Math.max(w + 40, ((cv && cv.clientWidth) || 1240) - 40) : Infinity;   // v6.0.1 판이 숨어 있으면(타임라인) 폭 0 — 늘 쓰던 폭으로
    const hit = (x, y) => taken.some(t => x < t.x + t.w + 8 && x + w + 8 > t.x && y < t.y + t.h + 8 && y + h + 8 > t.y);
    for (let y = 40; y < 4000; y += 16) for (let x = 24; x < 1200 && x + w <= right; x += 16) if (!hit(x, y)) return { x: snap(x), y: snap(y) };
    return { x: 24, y: 40 };
  }
  // v2.6 손 자리(pos)에서 가까운 빈 자리 — 그 칸에서 아래로 먼저(640px 안), 다음은 옆 칸들. 없으면 왼쪽 위부터(freeSpot). 위젯끼리 겹치지 않게
  function freeNear(zone, w, h, pos, extra = [], skip = null) {
    if (!pos) return freeSpot(zone, w, h, extra, false, skip);
    const taken = takenOf(zone, skip).concat(extra);
    const hit = (x, y) => taken.some(t => x < t.x + t.w + 8 && x + w + 8 > t.x && y < t.y + t.h + 8 && y + h + 8 > t.y);
    for (let dx = 0; dx <= 948; dx += 316) for (let dy = 0; dy <= 640; dy += 8) { const x = snap(Math.max(0, pos.x + dx)), y = snap(Math.max(36, pos.y + dy)); if (!hit(x, y)) return { x, y }; }
    return freeSpot(zone, w, h, extra, false, skip);
  }
  function newVideo(entry, zone, pos) {   // entry: {vid, kind, url?, title, channel, dur, th} → 위젯 문서
    const url = entry.url || YTL.url({ vid: entry.vid, kind: entry.kind || 'video', t: entry.t || '' });
    const w = 300, h = 268; const p = pos || freeSpot(zone, w, h);
    return { kind: 'video', zone, x: p.x, y: p.y, w, h, z: M.topZ(zone) + 1, hidden: false, vid: entry.vid, kind2: entry.kind || 'video', url, title: entry.title || '', tguess: !!(entry.tguess && entry.title), channel: entry.channel || '', dur: entry.dur || '', thumb: entry.thumb && entry.thumb.k === 'url' ? entry.thumb : null, memo: '', createdAt: Date.now(), by: Store.uid || null };
  }
  function addText(zone, pos, gid, o = {}) {   // v3 gid = 그룹 안쪽 빈 곳 메뉴 ‘여기에 글 위젯’(pos는 상자 안쪽 자리 — 상자는 다 보이게 커짐) · v4.2 o.bare = 텍스트(테 없이 글자만)
    const z = S.zones[zone]; if (!z) return null;
    if (view() === 'all') setView(UI.view0 === 'stream' ? 'stream' : 'tab');   // 전체(영상 격자)에는 글 위젯이 안 보이므로 작업대로
    const bare = !!o.bare, w = bare ? 240 : 300, h = bare ? 40 : 180; const g = gid ? gNow(gid) : null; const p = pos || freeSpot(zone, w, h); const id = uid('w');
    const doc = { kind: 'text', zone, x: p.x, y: p.y, w, h, z: (g ? M.topZin(g.id) : M.topZ(zone)) + 1, hidden: false, name: '', body: '', createdAt: Date.now(), by: Store.uid || null };
    if (bare) { doc.bare = true; doc.ts = 1; }
    if (g) doc.group = g.id;
    const fit = g ? Groups.fitGroup(g, p.x, p.y, w, h) : null;
    tx(bare ? '텍스트 더하기' : '글 위젯 더하기', put => { put('items', id, doc); if (fit && (fit.w > (g.w || 0) || fit.h > (g.h || 0))) put('groups', g.id, Object.assign({}, g, fit)); }, { quiet: true });
    requestAnimationFrame(() => { select(id); Docs.startText(id); });   // v2.10 막 만든 글 위젯은 바로 편집기로(작가 앱처럼)
    return id;
  }
  // 손 자리 아래의 구역 띠 → { zone, x, y } (위젯이 손 아래 가운데 오게)
  function dropAt(cx, cy, w = 300, h = 268) {
    const els = document.elementsFromPoint(cx, cy); const band = els.map(x => x.closest && x.closest('#st-inner .secband')).find(Boolean);
    if (!band) { const col = els.map(x => x.closest && x.closest('#st-inner .hw-col, #st-inner .hwms-hwa')).find(Boolean); if (!col || !S.zones[col.dataset.hz]) return null; const p = freeSpot(col.dataset.hz, w, h); return { zone: col.dataset.hz, band: col, group: null, hw: true, x: p.x, y: p.y }; }   // v8.0 화 보드의 화 칸 — 그 화 맨 끝(판 자리는 빈 곳)
    const r = band.getBoundingClientRect(), g = band.classList.contains('wbz-off') ? null : groupAt(band, cx, cy);   // v3 손이 그룹 상자(펴진 것) 위면 그 그룹 안으로(상자 안의 것 아래 — Groups.placeIn)
    return { zone: band.dataset.sec, band, group: g ? g.gid : null, x: snap(cx - r.left - band.clientLeft - w / 2), y: snap(Math.max(36, cy - r.top - band.clientTop - 16)) };
  }
  function markDrop(band, gid) { $$('#st-inner .secband.drop, #st-inner .hw-col.drop').forEach(b => { if (b !== band || gid) b.classList.remove('drop'); }); if (band && !gid) band.classList.add('drop'); markGroup(band, gid || null); }   // v3 그룹 위면 띠 대신 그 상자에 테
  // v2.3 Ctrl+V → 캔버스에 바로(작가 건의 ‘상자는 모바일용’): 마우스가 구역 띠 위에 있으면 그 자리에, 아니면 지금 구역의 빈 자리에. 재생목록은 유튜브에 물어 펼친다. 구역이 없으면 false(→ 상자).
  const lastP = { x: -1, y: -1 };
  document.addEventListener('pointermove', ev => { if (ev.pointerType === 'touch') return; lastP.x = ev.clientX; lastP.y = ev.clientY; }, { passive: true });
  function pasteAt(text) {
    if (UI.guide || UI.tl) return false;   // v6.0 타임라인에서는 상자로
    const entries = YTL.read(text); if (!entries.length) return false;
    const d = lastP.x >= 0 ? dropAt(lastP.x, lastP.y) : null; const z = d ? S.zones[d.zone] : curZone(); if (!z) return false;
    const pos = d ? { x: d.x, y: d.y } : null;
    putVideosAt(entries, z, pos, d && d.group);
    return true;
  }
  function putVideosAt(entries, z, pos, gid) {   // v3 gid = 그 그룹 안으로
    const land = ents => {
      const g = gid && gNow(gid) && gNow(gid).zone === z.id ? gNow(gid) : null;
      const r = putEntries(ents, z.id, pos, null, g ? g.id : null);
      sayPut(r, z, pos, g ? g.id : null);   // v4.12 같은 영상 알림 · v4.12.1 이미 있으면 넣지 않고 가서 보기 · 그래도 넣기
    };
    const lists = entries.filter(e => e.kind === 'playlist' && typeof YTAPI !== 'undefined' && YTAPI.ok());
    const now = entries.filter(e => !lists.includes(e)); if (now.length) land(now);
    if (lists.length) { U.toast(lists.length === 1 ? '재생목록을 읽는 중…' : `재생목록 ${lists.length}개를 읽는 중…`, 2500); YTL.expand(lists).then(x => { if (x.entries.length) land(x.entries); x.lists.filter(l => l.failed).forEach(() => U.toast('재생목록을 읽지 못했어요 — 비공개 목록이면 ‘일부 공개’로 바꾸거나 담기 단추로', 4500)); }); }
  }
  /* ---------- v2.6 스크랩존: 붙여넣기 · 끌어 놓기 · 그림 올리기 · v2.7 파일 올리기 ---------- */
  // 읽은 것(Scrap.read) → 구역에. 링크는 손 자리부터 세로로(대표 그림이 있으면 카드로 옆에) · 링크 없는 글은 메모 · 파일은 한 줄로 이어서(올리는 중) · 영상은 영상 위젯 · 그림은 줄여 저장
  function placeScrap(r, zoneId, pos, gid, o = {}) {   // v3 gid = 그 그룹 안으로(상자 안의 것 아래로 차례로 — Groups.placeIn) · v4.12.1 o.force = 이미 있는 링크도(알림의 ‘그래도 넣기’)
    const z = S.zones[zoneId]; if (!z) return false;
    const g = gid && gNow(gid) && gNow(gid).zone === zoneId ? gNow(gid) : null; gid = g ? g.id : null;
    const added = [], dup = [], dupL = [];
    const links = r.links.filter(l => { const ex = o.force ? null : M.findUrl(l.url); if (ex) { dup.push(ex.id); dupL.push(l); return false; } return true; });
    let cur = pos ? { x: pos.x, y: pos.y } : null;   // 다음 놓을 자리(한 줄 링크는 아래로 · 카드는 옆으로) — 있는 위젯과 겹치지 않게(freeNear)
    if (links.length || r.text) tx(null, put => {
      const fresh = [];
      links.forEach(l => {
        const big = !!(l.image && Scrap.okUrl(l.image)), W = 300, H = big ? 268 : Scrap.ROW_H;
        const p = freeNear(zoneId, W, H, cur, fresh.map(f => f.doc));
        const id = uid('w'); fresh.push({ id, doc: Scrap.newLink(l, zoneId, p, freeSpot) }); added.push(id);
        if (cur) cur = big ? { x: p.x + W + 16, y: p.y } : { x: p.x, y: p.y + H + 8 };
      });
      if (r.text) { const p = freeNear(zoneId, 300, 180, cur, fresh.map(f => f.doc)); const id = uid('w'); fresh.push({ id, doc: { kind: 'text', zone: zoneId, x: p.x, y: p.y, w: 300, h: 180, z: M.topZ(zoneId) + 1, hidden: false, name: '', body: r.text.slice(0, 20000), createdAt: Date.now(), by: Store.uid || null } }); added.push(id); if (cur) cur = { x: p.x, y: p.y + 188 }; }
      const z0 = M.topZ(zoneId); fresh.forEach((f, i) => { f.doc.z = z0 + 1 + i; });   // 놓은 차례대로 위로
      const gp = gid ? Groups.placeIn(gid, fresh.map(f => f.doc)) : null;
      fresh.forEach(f => put('items', f.id, f.doc)); if (gp) put('groups', gid, gp);
    }, { quiet: true });
    if (r.uploads && r.uploads.length && typeof Shots !== 'undefined' && Shots.takesPdf()) { const pdfs = r.uploads.filter(f => Shots.isPdf(f) && !M.findFile(String(f.name || '').slice(0, 200), f.size)); if (pdfs.length) { r.uploads = r.uploads.filter(f => !pdfs.includes(f)); const at = cur || pos; Shots.addPdfs(pdfs, zoneId, at, bad => putFiles(bad, z, (zz, W, H, extra) => freeNear(zz, W, H, at, extra), gid)); } }   // v9.1 PDF = 장면 묶음(PDF마다 하나 · 쪽마다 장 — 스크랩존 · 이야기존) · 이미 파일 위젯으로 있는 PDF는 예전처럼 ‘이미 있어요’
    if (r.uploads && r.uploads.length) { const at = cur; const fs = putFiles(r.uploads, z, (zz, W, H, extra) => freeNear(zz, W, H, at, extra), gid); if (cur && fs.length) { const l = fs[fs.length - 1].doc; cur = { x: l.x, y: l.y + l.h + 8 }; } }   // v2.7 파일 — 링크 아래로 이어서
    if (r.dirs) U.toast(r.dirs === 1 ? '폴더는 올릴 수 없어요 — 압축해서 올리거나 드라이브에 두고 링크로 넣어 주세요' : `폴더 ${r.dirs}개는 뺐어요 — 압축해서 올리거나 드라이브 링크로`, 4500);
    if (r.yt.length) putVideosAt(r.yt, z, freeNear(zoneId, 300, 268, cur || (pos ? pos : null)), gid);
    if (added.length || dup.length) {
      const nl = added.length - (r.text ? 1 : 0);
      const parts = []; if (nl > 0) parts.push(`링크 ${nl}개`); if (r.text) parts.push('메모');
      const msg = parts.length ? `${parts.join(' · ')}를 ‘${g ? (g.name || '그룹') : z.name}’에 놓았어요` : '';
      if (!dup.length) U.toast(msg, 3200, { label: '되돌리기', fn: undo });
      else dupSay({ head: msg, ids: dup, what: '링크', again: () => placeScrap({ links: dupL, text: '', yt: [], files: [], uploads: [] }, zoneId, added.length ? null : pos, gid, { force: true }) });   // v4.12.1 이미 있는 링크 — 가서 보기 · 그래도 넣기(작가 10:35 ‘스크랩존도’)
      if (added.length) { setZone(z.id); requestAnimationFrame(() => select(added[added.length - 1])); }
    }
    if (r.files.length) { const c0 = cur || pos; Scrap.addImages(r.files, zoneId, null, (zz, W, H, extra) => freeNear(zz, W, H, c0, extra), docs => putImages(docs, z, gid), bad => putFiles(bad, z, (zz, W, H, extra) => freeNear(zz, W, H, c0, extra), gid)); }
    return true;
  }
  // v2.7 파일들 → 파일 위젯(올리는 중)을 바로 놓고 차례로 올림(scrap.js). 같은 이름 · 크기가 이미 있으면 그것을 보여 줌. → [{ id, doc }]
  function putFiles(files, z, posFn, gid, force) {   // v3 gid = 그 그룹 안으로 · v4.12.1 force = 같은 이름 · 크기가 있어도(알림의 ‘그래도 넣기’)
    return Scrap.addFiles(files, z.id, posFn, (list, dup, dupF) => {
      const g = gid && gNow(gid) && gNow(gid).zone === z.id ? gNow(gid) : null;
      const lab = list.length === 1 ? `‘${list[0].doc.name}’${eulOf(list[0].doc.name)} 올려요 — ‘${g ? (g.name || '그룹') : z.name}’` : `파일 ${list.length}개를 ‘${g ? (g.name || '그룹') : z.name}’에 올려요`;
      if (list.length) tx(lab, put => { const gp = g ? Groups.placeIn(g.id, list.map(d => d.doc)) : null; list.forEach(d => put('items', d.id, d.doc)); if (gp) put('groups', g.id, gp); });
      if (dup.length) dupSay({ head: list.length ? lab : '', ids: dup, what: '파일', again: () => putFiles(dupF || [], z, posFn, gid, true) });   // v4.12.1 같은 이름 · 크기 — 가서 보기 · 그래도 넣기
      if (list.length) { setZone(z.id); requestAnimationFrame(() => select(list[list.length - 1].id)); }
    }, force);
  }
  function putImages(docs, z, gid) {   // v3 gid = 그 그룹 안으로
    const g = gid && gNow(gid) && gNow(gid).zone === z.id ? gNow(gid) : null; const where = g ? (g.name || '그룹') : z.name;
    const ids = []; tx(docs.length === 1 ? `그림을 ‘${where}’에 놓았어요` : `그림 ${docs.length}개를 ‘${where}’에 놓았어요`, put => { const gp = g ? Groups.placeIn(g.id, docs) : null; docs.forEach(doc => { const id = uid('w'); put('items', id, doc); ids.push(id); }); if (gp) put('groups', g.id, gp); });
    if (ids.length) { setZone(z.id); requestAnimationFrame(() => select(ids[ids.length - 1])); }
  }
  // 붙여넣기(스크랩존 · 글 칸 밖) — 마우스가 구역 띠 위면 그 자리, 아니면 지금 구역. 놓을 것이 없거나 구역이 없으면 false
  function pasteClip(dt) {
    if (UI.guide || UI.tl || !M.wide()) return false;   // v8.0 이야기존도
    const r = Scrap.read(dt); if (!r.files.length && !r.uploads.length && !r.dirs && !r.links.length && !r.yt.length && !r.text) return false;
    const d = lastP.x >= 0 ? dropAt(lastP.x, lastP.y) : null; const z = d ? S.zones[d.zone] : curZone(); if (!z) return false;
    return placeScrap(r, z.id, d ? { x: d.x, y: d.y } : null, d && d.group);
  }
  // 끌어 놓기(스크랩존) — 그림 · 파일(v2.7) · 주소창의 주소 · 웹 페이지의 링크 · 글을 구역 띠에
  function wireDrop(cv) {
    const ok = ev => M.wide() && !UI.guide && !UI.tl && view() !== 'all' && ev.dataTransfer && [...ev.dataTransfer.types].some(t => t === 'Files' || t === 'text/uri-list' || t === 'text/plain' || t === 'text/html');
    // v2.9(작가 12/8 ‘파일을 끌어 놓으면 그냥 열려 버림’): 판 어디에 놓아도 받는다 — 구역 띠 위면 그 자리, 아니면 지금 구역의 빈 자리(띠에 불이 들어옴)
    const curBand = () => { const z = curZone(); return z ? $(`#st-inner .secband[data-sec="${CSS.escape(z.id)}"]`) : null; };
    cv.addEventListener('dragover', ev => { if (!ok(ev)) return; ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; const d = dropAt(ev.clientX, ev.clientY); markDrop(d ? d.band : curBand(), d && d.group); });
    cv.addEventListener('dragleave', ev => { if (!ev.relatedTarget || !cv.contains(ev.relatedTarget)) markDrop(null); });
    // 판 밖(차례 · 상자 · 영상함 판 …)에 파일을 떨어뜨려도 브라우저가 그 파일을 열어 앱을 떠나지 않게 — 받는 곳(판 · 문서 창 편집기)이 먼저 받으면 그대로
    const hasFiles = ev => !!ev.dataTransfer && [...ev.dataTransfer.types].includes('Files');
    document.addEventListener('dragover', ev => { if (!hasFiles(ev) || ev.defaultPrevented) return; ev.preventDefault(); ev.dataTransfer.dropEffect = 'none'; });
    document.addEventListener('drop', ev => { if (!hasFiles(ev) || ev.defaultPrevented) return; ev.preventDefault(); markDrop(null); U.toast(M.wide() ? '파일은 판 위에 놓아 주세요' : '파일은 스크랩존 · 이야기존 판에 놓아 주세요 — 위 띠의 탭', 3200); });
    cv.addEventListener('drop', ev => { if (!ok(ev)) return; ev.preventDefault(); const d = dropAt(ev.clientX, ev.clientY); markDrop(null); const z = d ? S.zones[d.zone] : curZone(); if (!z) { U.toast('놓을 구역이 없어요 — 구역을 먼저 만들어 주세요'); return; } const dirs = typeof Shots !== 'undefined' && M.space() !== 'video' ? Shots.dirsOf(ev.dataTransfer) : []; const r = Scrap.read(ev.dataTransfer); if (dirs.length) r.dirs = 0;   // v9.0 끌어 놓은 폴더 = 장면 묶음(폴더마다 하나 — 스크랩존 · 이야기존)
      if (r.files.length || r.uploads.length || r.dirs || r.links.length || r.yt.length || r.text) placeScrap(r, z.id, d ? { x: d.x, y: d.y } : null, d && d.group);
      if (dirs.length) Shots.addDirs(dirs, z.id, d ? { x: d.x, y: d.y } : null); });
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
  // 담을 것들을 구역에 놓는다 → { added, filled, dups }. 이미 있는 영상은 새로 만들지 않고 그것의 빈 제목 · 채널 · 길이만 채움(dups — 알림의 자리 · 가서 보기 · 그래도 넣기).
  //   v4.12.1(작가 12/12 10:35 ‘그래도 넣기 단추로 — 확인 메시지 한 번 더 · 가서 보기도 여기서 · 바로 넣어지지 않아도 됨’ — v4.12의 ‘일단 놓기’를 물림):
  //   o.force = 이미 있어도 새로(알림의 ‘그래도 넣기’) · 줄에 again이 붙은 것도(상자에 ‘그래도 넣기’로 담은 것 — 다시 묻지 않음) · 한 번에 붙인 것 안의 같은 영상은 하나만
  //   o.also(put, del, placed) = 같은 되돌리기에 함께 쓸 것(placed = 실제로 놓은 줄들 — 상자에서 놓을 때 그 줄만 상자에서 빼기)
  function putEntries(entries, zone, pos, label, gid, o = {}) {   // v3 gid = 그 그룹 안으로(상자 안의 것 아래로 차례로 · 상자는 다 보이게 커짐 — 같은 되돌리기)
    const added = [], filled = [], dups = [], placed = [], seen = new Set();
    tx(label || null, (put, del) => {
      let p = pos; let k = 0; const fresh = [], gIn = !!(gid && gNow(gid) && gNow(gid).zone === zone);
      entries.forEach(e => {
        if (!o.force && !e.again) {
          if (seen.has(e.vid)) return; seen.add(e.vid);
          const ex = M.findVid(e.vid);
          if (ex) { if (needFill(ex, e)) put('items', ex.id, mergeIn(ex, e)); filled.push(ex.id); dups.push({ e, id: ex.id }); return; }
        }
        const id = uid('w'); const doc = newVideo(e, zone, p ? { x: p.x + (k % 3) * 16, y: p.y + (k % 3) * 16 } : null);
        if (gIn) fresh.push({ id, doc }); else put('items', id, doc);   // 구역 판이면 바로(다음 영상의 빈 자리 셈에 들어가게)
        added.push(id); placed.push(e); k++;
      });
      if (gIn && fresh.length) { const gp = Groups.placeIn(gid, fresh.map(f => f.doc)); fresh.forEach(f => put('items', f.id, f.doc)); if (gp) put('groups', gid, gp); }
      if (o.also) o.also(put, del, placed);
    }, { quiet: true });
    if (typeof YTAPI !== 'undefined' && added.length) YTAPI.fillSoon();
    return { added, filled, dups };
  }
  // v4.12.1 같은 것 알림 한 모양(영상 · 스크랩존의 링크 · 파일 · 상자 담기가 함께 씀): 이미 있으면 넣지 않고
  //   하나 = ‘이미 소분류 › 탭에 있어요’(두 곳 이상 ‘… 외 n곳에’) · 여럿 = ‘이미 있는 영상 k개예요 — 첫 것은 …’ + 가서 보기(있던 것 — Find.same) · 그래도 넣기(again)
  //   함께 넣은 것이 있으면 ‘(head) · k개는 이미 있어 건너뜀’ + 가서 보기 · 그래도 넣기 · 되돌리기. 8초(손을 올려 두면 그대로)
  function dupSay({ head = '', tail = '', tailUndo = false, ids, again, what = '영상', places = 1, skip = '건너뜀' }) {   // v7.1 tail = 같이 한 다른 일(상자 칸에 섞여 온 사이트 주소 → 스크랩존) · tailUndo = 그 일도 되돌릴 것이 있음
    const k = ids.length; if (!k) return false;
    const s = Find.same(ids[0]), w = s.where + (places > 1 ? ` 외 ${places - 1}곳` : '');
    const msg = (head ? `${head} · ${k}개는 이미 있어 ${skip}` : k === 1 ? `이미 ${w}에 있어요` : `이미 있는 ${what} ${k}개예요 — 첫 것은 ${s.where}`) + (tail ? ` · ${tail}` : '');
    const acts = [{ label: '가서 보기', fn: s.go }, { label: '그래도 넣기', fn: again }]; if (head || tailUndo) acts.push({ label: '되돌리기', fn: undo });
    U.toast(msg, 8000, acts); return true;
  }
  // 영상을 판에 놓은 뒤의 알림 한 곳(Ctrl+V · 스크랩존에 붙인 유튜브 · ‘영상 링크 붙여넣기’ 창 · 상자에서 놓기). o.ok = 같은 영상이 없을 때의 알림 · o.skip = 건너뛴 것의 말(상자에서 놓기 ‘상자에 그대로 둠’)
  //   o.againAlso(put, del, entries) = ‘그래도 넣기’로 놓을 때 같은 되돌리기에 함께 쓸 것(상자 줄 빼기)
  function sayPut(r, z, pos, gid, o = {}) {
    const g = gid && gNow(gid) && gNow(gid).zone === z.id ? gNow(gid) : null, name = g ? (g.name || '그룹') : z.name;
    const n = r.added.length, d = r.dups || [], k = d.length, away = o.away || null;   // v7.3 away(wid) = 판에 안 보이는 곳(상자의 정해 둔 곳) — 지금 구역 · 고른 것은 그대로, 알림에 ‘가서 보기’
    if (n && !away) setZone(z.id);
    if (!k) U.toast(o.ok || (n ? `영상 ${n}개를 ‘${name}’에 놓았어요` : '담을 영상이 없어요'), away ? 6000 : 3200, n ? (away ? [{ label: '가서 보기', fn: () => away(r.added[n - 1]) }, { label: '되돌리기', fn: undo }] : { label: '되돌리기', fn: undo }) : null);
    else {
      const again = () => {
        const z2 = S.zones[z.id]; if (!z2) { U.toast('놓을 구역이 없어요'); return; }
        const g2 = g && gNow(g.id) && gNow(g.id).zone === z2.id ? g.id : null, es = d.map(x => x.e);
        const r2 = putEntries(es, z2.id, n ? null : pos, null, g2, { force: true, also: o.againAlso ? (put, del) => o.againAlso(put, del, es) : null }); if (!r2.added.length) return;
        const w2 = r2.added[r2.added.length - 1]; if (!away) setZone(z2.id); U.toast(r2.added.length === 1 ? `같은 영상을 ‘${name}’에 하나 더 놓았어요` : `같은 영상 ${r2.added.length}개를 ‘${name}’에 더 놓았어요`, 3200, away ? [{ label: '가서 보기', fn: () => away(w2) }, { label: '되돌리기', fn: undo }] : { label: '되돌리기', fn: undo });
        if (!away) requestAnimationFrame(() => select(w2));
      };
      dupSay({ head: n ? `영상 ${n}개를 ‘${name}’에 놓았어요` : '', ids: d.map(x => x.id), again, places: M.sameVids(d[0].e.vid).length, skip: o.skip });
    }
    if (n && !away) requestAnimationFrame(() => select(r.added[n - 1]));
  }

  /* ---------- 탭 · 구역 · 소분류 손질 ---------- */
  const fzStop = () => { if (typeof Lock !== 'undefined' && Lock.frozen()) { Lock.ask(); return true; } return false; };   // v9.10
  function pickTab(id) {
    const t = S.tabs[id]; if (!t) return;
    if (M.hid('tab', t)) { Lock.ask().then(ok => { if (ok) pickTab(id); }); return; }
    const wasTl = !!UI.tl; UI.tl = false;   // v6.0 타임라인에서 ‘위로’ 등 — 판으로
    if (!wasTl && view() === 'stream' && t.page === UI.page && $(`#st-inner .vb-tsec[data-tsec="${CSS.escape(id)}"]`)) { select(null); adoptTab(id); V.streamTab = id; jump(id, true); return; }   // 이어보기: 그 탭 자리로 굴러감
    UI.tab = id; UI.page = t.page; saveUI(); select(null); App.render();
  }
  async function addTab() {
    const page = curPage(); if (!page || fzStop()) return;
    const name = await U.prompt('새 탭', '이름', ''); if (!name) return;
    const tid = uid('t'), zid = uid('z');
    tx('탭 더하기', put => { put('tabs', tid, Object.assign({ page: page.id, name, order: M.nextOrder(M.tabsOf(page.id)), createdAt: Date.now() }, typeof Story !== 'undefined' ? Story.newTabExtra(page) : {})); put('zones', zid, { tab: tid, name: '기본', order: 1024, createdAt: Date.now() }); }, { quiet: true });
    if (view() === 'stream') { UI.tab = tid; saveUI(); select(null); V.jumpSmooth = true; App.render(); return; }   // 이어보기: 새 탭 자리로 굴러감(render가 맞춤)
    pickTab(tid);
  }
  function stepPage(d) { const list = M.pagesInToc(), page = curPage(); const i = list.findIndex(p => page && p.id === page.id); const n = list[i + d]; if (n) App.goPage(n.id); }
  async function renameTab(id) { const t = S.tabs[id]; if (!t || fzStop()) return; const v = await U.prompt('탭 이름', '이름', t.name); if (!v) return; tx('탭 이름', put => put('tabs', id, Object.assign({}, S.tabs[id], { name: v })), { quiet: true }); }
  async function tabMenu(id, x, y) {
    const t = S.tabs[id]; if (!t || fzStop()) return; const pr = typeof Lock !== 'undefined' ? Lock.pubRow('tabs', t) : null; const empty = M.zonesOf(id).every(z => M.zoneEmpty(z.id));   // v3 그룹 상자도 셈
    const cp = M.zonesOf(id).length ? Clip.menuRow('이 탭에 붙여넣기') : null;   // v3.2 — 그 탭의 지금 구역(없으면 첫 구역)
    const hw = typeof Story !== 'undefined' ? Story.tabItem(t) : null;   // v8.0 이야기존 — 화 보드로 · 작업대로
    const r = await U.menu([{ header: t.name }, ...(cp ? [cp, 'sep'] : []), ...(hw ? [hw] : []), { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, ...(pr ? [pr] : []), { id: 'del', label: empty ? '탭 지우기' : '탭 지우기 — 비어 있을 때만', icon: 'trash', danger: empty, dim: !empty }], x, y);
    if (hw && Story.onTabMenu(id, r)) return;
    if (r === 'pub') { Lock.togglePub('tabs', id); return; }   // v9.10
    if (r === 'cpaste') Clip.pasteHere({ tab: id });
    else if (r === 'rename') renameTab(id);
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
    const z = S.zones[id]; if (!z) return; const n = M.zoneEmpty(id) ? 0 : 1; const zs = M.zonesOf(z.tab); const i = zs.findIndex(q => q.id === id);
    const cp = Clip.menuRow('이 구역에 붙여넣기');   // v3.2
    const r = await U.menu([{ header: `구역 — ${z.name}` }, ...(cp ? [cp, 'sep'] : []), { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, { id: 'zoff', label: z.off ? '구역 켜기' : '구역 끄기', hint: z.off ? '' : '이어보기 · 전체에서 접기', icon: z.off ? 'eye' : 'eyeoff' }, { id: 'up', label: '위로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '아래로', icon: 'down', dim: i >= zs.length - 1 }, 'sep', { id: 'del', label: n ? '구역 지우기 — 비어 있을 때만' : '구역 지우기', icon: 'trash', danger: !n, dim: !!n }], x, y);   // v3 구역 끄기 · 켜기(작가 v7.3 구역 메뉴 줄)
    if (r === 'cpaste') Clip.pasteHere({ zone: id });
    else if (r === 'rename') renameZone(id);
    else if (r === 'zoff') toggleZone(id);
    else if ((r === 'up' && i > 0) || (r === 'down' && i < zs.length - 1)) { const j = r === 'up' ? i - 1 : i + 1; const a = zs[i], b = zs[j]; tx('구역 차례', put => { put('zones', a.id, Object.assign({}, a, { order: b.order || 0 })); put('zones', b.id, Object.assign({}, b, { order: a.order || 0 })); }, { quiet: true }); }
    else if (r === 'del' && !n) tx(`‘${z.name}’ 구역을 지웠어요`, (put, del) => del('zones', id));
  }
  async function bandMenu(zoneId, x, y) {
    const cp = Clip.menuRow('여기에 붙여넣기');   // v3.2 잘라 둔 것 · 복사해 둔 것
    const r = await U.menu([...(cp ? [cp, 'sep'] : []), { id: 'btext', label: '여기에 텍스트', icon: 'ttext', hint: '테 없이 글자만' }, { id: 'text', label: '여기에 글 위젯', icon: 'type' }, { id: 'group', label: '여기에 그룹', icon: 'frame', hint: '위젯을 묶는 상자' }, { id: 'paste', label: '영상 링크 붙여넣기…', icon: 'clip' }, 'sep', { id: 'box', label: '상자 열기', svg: 'drawer' }], x, y);
    if (r === 'cpaste') { const c = Clip.get(), sz = c && c.kind === 'g' ? Groups.box(gNow(c.id)) : { w: (wNow(c && c.id) || {}).w || 300, h: (wNow(c && c.id) || {}).h || 180 }; const d = dropAt(x, y, sz.w, sz.h); Clip.pasteHere(d ? { zone: zoneId, x: d.x, y: d.y, group: d.group } : { zone: zoneId }); }
    else if (r === 'text') { const d = dropAt(x, y, 300, 180); addText(zoneId, d ? { x: d.x, y: d.y } : null); }
    else if (r === 'btext') { const d = dropAt(x, y, 240, 40); addText(zoneId, d ? { x: d.x, y: d.y } : null, null, { bare: true }); }   // v4.2 누른 자리 그대로(구역 판 — 그룹 안쪽 빈 곳은 그룹 메뉴에서)
    else if (r === 'group') { const band = $(`#st-inner .secband[data-sec="${CSS.escape(zoneId)}"]`); const o = band ? bandAt(band) : null; Groups.create(zoneId, o ? { x: x - o.x, y: y - o.y } : null); }
    else if (r === 'paste') App.pasteDialog(zoneId);
    else if (r === 'box') Box.open(true);
  }
  async function renamePage() { const p = curPage(); if (!p || fzStop()) return; const v = await U.prompt('소분류 이름', '이름', p.name); if (!v) return; tx('소분류 이름', put => put('pages', p.id, Object.assign({}, S.pages[p.id], { name: v })), { quiet: true }); }
  async function pageMenu(x, y) { const r = await U.menu([{ id: 'rename', label: '이름 바꾸기', icon: 'edit' }], x, y); if (r === 'rename') renamePage(); }

  // v6.0 타임라인(timeline.js)이 쓰는 카드 — 전체 보기 카드 그대로(썸네일 누르기 · 우클릭 메뉴 · 길게 누르기 같음)
  function card(w, t, z, tr, ti) { const c = cardEl(w.id); paintCard(c, w, t, z, tr, ti); return c; }
  const zoneShown = zid => !!zid && !UI.tl && !UI.guide && (!!$(`#st-inner .secband[data-sec="${CSS.escape(zid)}"]`) || !!$(`#st-inner .hw-col[data-hz="${CSS.escape(zid)}"]`));   // v8.0 그 구역이 판에 보이나(띠 · 화 보드의 화 칸)
  return { V, view, setView, goTo, zoneShown, card, jump, widgetEl, paint, fillBody, iconOf, adoptTab, render, curPage, curTab, curZone, setZone, select, pick, reveal, elOf, isBare, fitBare, freeSpot, takenOf, closeWidget, showWidget, removeWidget, removeWidgets, renameWidget, widgetMenu, dropAt, markDrop, putEntries, sayPut, dupSay, pasteAt, pasteClip, placeScrap, pickImages, pickFiles, putFiles, addText, newVideo, pickTab, addTab, tabMenu, addZone, renameZone, renameTab, zoneMenu, toggleZone, wake, raise, raiseGroup, fillHost, stepPage, title, fitBand, PLAY,
    hopStart, hopMove, hopEdge, hopEnd, roOf, flash, moveWidget,
    freeNear, pointer: () => ({ x: lastP.x, y: lastP.y }) };   // v3.2 잘라내기 · 복사 · 붙여넣기(clip.js)   // v3.1 구역끼리 끌어 옮기기(groups.js 상자도) · 옮기기 창(movepick.js)
})();
