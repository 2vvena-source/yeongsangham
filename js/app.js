/* ============================================================
   app.js · 영상함 틀 — 위 띠(탭 · 저장 점 · 설정) · 주소 줄 · 차례(대분류 구분선 › 소분류 타일) · 작업대 · 상자 · 레이어 창 · 안내
   ============================================================ */
const VERSION = 'v2.3';
const Picker = { open() { U.toast('색 고르기는 다음 판에'); }, close() {} };   // util.js의 대화상자가 찾는 색 고르기 창 — 영상함 v1에는 없음
const App = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const ICONS = ['guide', 'flame', 'pen', 'book', 'box', 'clock', 'star', 'heart', 'cup', 'world', 'list', 'memo', 'folder', 'tag', 'route', 'leaf', 'people', 'talk', 'tree', 'window'];
  // v2.1 뒤로 · 앞으로 — 다녀간 자리(소분류 · 탭 · 안내)의 줄. render()마다 지금 자리를 적고, 단추 · Alt+← →로 오간다. 이 탭(브라우저)에서만 기억.
  const Nav = { list: [], i: -1, lock: false,
    load() { try { const j = JSON.parse(sessionStorage.getItem('vbox.nav') || 'null'); if (j && Array.isArray(j.list)) { this.list = j.list.slice(-100); this.i = Math.min(j.i, this.list.length - 1); } } catch (e) { /* */ } },
    save() { try { sessionStorage.setItem('vbox.nav', JSON.stringify({ list: this.list, i: this.i })); } catch (e) { /* */ } },
    here() { return UI.guide ? { guide: true } : { page: UI.page || null, tab: UI.tab || null }; },
    same: (a, b) => !!a && !!b && !!a.guide === !!b.guide && (a.guide || (a.page === b.page && a.tab === b.tab)),
    note() { if (this.lock) return; const h = this.here(); if (!h.guide && !h.page) return; if (this.same(this.list[this.i], h)) return; this.list = this.list.slice(0, this.i + 1); this.list.push(h); if (this.list.length > 100) this.list.shift(); this.i = this.list.length - 1; this.save(); this.paint(); },
    go(d) { let j = this.i + d; while (this.list[j] && !this.list[j].guide && !S.pages[this.list[j].page]) j += d;   // 지워진 소분류는 건너뜀
      const e = this.list[j]; if (!e) { this.paint(); return; } this.i = j; this.lock = true;
      try { if (e.guide) Guide.open(true); else { if (UI.guide) { UI.guide = false; $('#guide').hidden = true; } UI.page = e.page; const t = S.tabs[e.tab]; UI.tab = t && t.page === e.page ? e.tab : ((M.tabsOf(e.page)[0] || {}).id || null); saveUI(); Canvas.select(null); render(); } }
      finally { this.lock = false; this.save(); this.paint(); } },
    paint() { const b = $('#nav-back'), f = $('#nav-fwd'); if (!b) return; const back = this.list.slice(0, this.i).some(e => e.guide || S.pages[e.page]), fwd = this.list.slice(this.i + 1).some(e => e.guide || S.pages[e.page]); b.disabled = !back; f.disabled = !fwd; b.title = back ? '뒤로 — 조금 전에 보던 곳 (Alt+←)' : '뒤로 갈 곳 없음'; f.title = fwd ? '앞으로 (Alt+→)' : '앞으로 갈 곳 없음'; }
  };
  const desk = { prompt: null, standalone: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true };   // PC · 폰 앱 설치(PWA — 브라우저가 beforeinstallprompt를 주면 톱니 메뉴에 항목)

  function boot() {
    const app = $('#app'); app.innerHTML = app.innerHTML.replace(/\{(ui|sv):([a-z0-9]+)\}/g, (m, k, n) => k === 'ui' ? Icons.ui(n) : Icons.svg(n, 'ic'));
    $('#ver').textContent = VERSION;
    applyTheme();
    wireShell();
    Store.onStatus = paintStatus; paintStatus(Store.status);
    Store.init().then(() => { if (Store.mode !== 'db') { ensureDefaults(); render(); } });
    window.addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); desk.prompt = ev; });
    window.addEventListener('appinstalled', () => { desk.prompt = null; U.toast('앱으로 설치했어요 — 바탕화면 · 홈 화면에서 열어요'); });
    window.addEventListener('hashchange', () => { if (typeof FB !== 'undefined') { const m = /[#&?]b=([A-Za-z0-9_-]{20,64})/.exec(location.hash || ''); if (m && m[1] !== FB.boxId) FB.switchTo(m[1]); } });
    render();
    // 폰에서는 열 때마다 상자부터(붙여넣기가 폰의 주된 일) — 한 번 닫으면 그 열기 동안은 닫힌 채
    let fresh = false; try { fresh = !sessionStorage.getItem('vbox.opened'); sessionStorage.setItem('vbox.opened', '1'); } catch (e) { fresh = true; }
    if (UI.box || (fresh && narrow())) Box.open(true);
    if (UI.layers) Layers.open(true);
    if (UI.guide) Guide.open(true);
  }
  function applyTheme() { const r = document.documentElement; if (UI.theme === 'dark' || UI.theme === 'light') r.dataset.theme = UI.theme; else delete r.dataset.theme; }
  function paintStatus(s) {
    const e = $('#sync'); if (!e) return;
    const T = { local: ['이 기기에만', '공유 저장소에 닿지 못해 이 브라우저에만 저장돼요'], wait: ['불러오는 중', '공유 저장소를 여는 중'], ok: ['저장됨', '공유 저장소 — 컴퓨터를 바꿔도 같은 자료'], ro: ['읽기만', '이 링크로는 읽기만 — 고친 것은 이 기기에만 남아요'], slow: ['저장소 느림', '저장소가 느리거나 끊겼어요 — 이 기기에는 남고, 이어지면 보내요'] };
    e.className = 'vb-sync ' + s; $('.vb-synct', e).textContent = (T[s] || T.local)[0]; e.title = (T[s] || T.local)[1];
  }
  function ensureDefaults() {
    if (M.pages().length || !Store.canWrite) return;
    const c = uid('c'), p = uid('p'), t = uid('t'), z = uid('z');
    tx(null, put => {
      put('cats', c, { name: '주제', order: 1024, createdAt: Date.now() });
      put('pages', p, { cat: c, name: '지금 볼 것', icon: 'flame', order: 1024, createdAt: Date.now() });
      put('tabs', t, { page: p, name: '기본', order: 1024, createdAt: Date.now() });
      put('zones', z, { tab: t, name: '기본', order: 1024, createdAt: Date.now() });
    }, { quiet: true });
    Undo.stack.length = 0; UI.page = p; UI.tab = t; saveUI();
  }
  function afterSync() { ensureDefaults(); render(); if (Store.fresh) U.toast('새 영상함을 열었어요 — 톱니 › ‘링크 복사’로 주소를 간직하세요. 그 주소가 열쇠예요', 6000); }

  /* ---------- 틀 ---------- */
  function wireShell() {
    $('#tocbtn').addEventListener('click', () => { if (narrow()) { $('#toc').classList.toggle('open'); return; } UI.toc = !UI.toc; saveUI(); paintToc(); });
    document.addEventListener('pointerdown', ev => { if (!narrow()) return; const t = $('#toc'); if (t.classList.contains('open') && !t.contains(ev.target) && !ev.target.closest('#tocbtn')) t.classList.remove('open'); }, true);
    $('#brand').addEventListener('click', () => { Guide.open(false); const p = M.pages()[0]; if (p) goPage(p.id); });
    $('#gear').addEventListener('click', async ev => {
      const r = ev.currentTarget.getBoundingClientRect();
      const items = [{ id: 'link', label: '이 영상함 링크 복사 — 다른 기기 · 다른 사람', icon: 'link', dim: typeof FB === 'undefined' }, { id: 'theme', label: '테마', icon: 'palette', hint: { light: '밝게', dark: '어둡게' }[UI.theme] || '자동', kids: [{ id: 'theme-auto', label: '자동', on: UI.theme !== 'light' && UI.theme !== 'dark' }, { id: 'theme-light', label: '밝게', on: UI.theme === 'light' }, { id: 'theme-dark', label: '어둡게', on: UI.theme === 'dark' }] }, { id: 'guide', label: '안내 — 쓰는 법 · 링크 · 폰 · 앱', icon: 'help' }];
      if (desk.prompt) items.push({ id: 'install', label: narrow() ? '홈 화면에 앱으로 설치' : 'PC 앱으로 설치 — 제 창 · 아이콘', icon: 'download' });
      items.push('sep', { id: 'export', label: '내보내기(백업 파일)', icon: 'download' }, { id: 'import', label: '가져오기(백업 파일)', icon: 'upload' }, 'sep', { id: 'undo', label: '되돌리기', icon: 'restore', hint: 'Ctrl+Z' });
      const pick = await U.menu(items, r.right - 220, r.bottom + 6);
      if (pick && pick.startsWith('theme-')) { UI.theme = pick.slice(6); saveUI(); applyTheme(); }
      else if (pick === 'guide') Guide.open(true);
      else if (pick === 'undo') undo();
      else if (pick === 'link') copyLink();
      else if (pick === 'export') exportData();
      else if (pick === 'import') importDialog();
      else if (pick === 'install' && desk.prompt) { try { desk.prompt.prompt(); const c = await desk.prompt.userChoice; if (c && c.outcome === 'accepted') desk.prompt = null; } catch (e) { U.toast('설치 창을 열지 못했어요 — 주소창 오른쪽의 설치 아이콘을 눌러 보세요'); } }
    });
    $('#sync').addEventListener('click', () => U.toast($('#sync').title, 3200));
    $('#tabrowbtn').addEventListener('click', () => { UI.tabrow = !UI.tabrow; saveUI(); $('#tabrowbtn').classList.toggle('on', UI.tabrow); render(); });
    $('#tabrowbtn').classList.toggle('on', UI.tabrow !== false);
    $$('#viewseg button').forEach(b => b.addEventListener('click', () => { if (b.dataset.view !== 'tab') { U.toast('이어보기 · 전체는 다음 판에 — 지금은 탭 보기'); return; } }));
    $('#formbtn').addEventListener('click', () => U.toast('보드(격자 칸)는 다음 판에 — 지금은 작업대'));
    $('#layersbtn').addEventListener('click', () => Layers.open());
    $('#boxbtn').addEventListener('click', () => Box.open());
    Nav.load();
    $('#nav-back').addEventListener('click', () => Nav.go(-1));
    $('#nav-fwd').addEventListener('click', () => Nav.go(1));
    $('#nav-up').addEventListener('click', () => { const p = Canvas.curPage(); if (!p) return; const t = M.tabsOf(p.id)[0]; if (t) Canvas.pickTab(t.id); });
    $('#goto').addEventListener('click', async ev => {
      const r = ev.currentTarget.getBoundingClientRect(); const pages = M.pages();
      const pick = await U.menu(pages.length ? pages.map(p => ({ id: 'p:' + p.id, label: p.name, svg: p.icon || 'guide', on: p.id === UI.page, hint: String(M.countPage(p.id) || '') })) : [{ header: '소분류가 없어요' }], r.right - 220, r.bottom + 6);
      if (pick && pick.startsWith('p:')) goPage(pick.slice(2));
    });
    $('#wbadd').addEventListener('click', async ev => {
      const r = ev.currentTarget.getBoundingClientRect(); const z = Canvas.curZone();
      const pick = await U.menu([{ header: z ? `‘${z.name}’ 구역에` : '구역이 없어요' }, { id: 'text', label: '글 위젯', icon: 'type', dim: !z }, { id: 'paste', label: '영상 링크 붙여넣기…', icon: 'clip', dim: !z }, 'sep', { id: 'box', label: '상자 열기', svg: 'drawer', hint: String(M.boxRows().length || '') }], r.left, r.bottom + 6);
      if (pick === 'text' && z) Canvas.addText(z.id);
      else if (pick === 'paste' && z) pasteDialog(z.id);
      else if (pick === 'box') Box.open(true);
    });
    document.addEventListener('keydown', ev => {
      const t = ev.target; const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && ev.key.toLowerCase() === 'z' && !typing) { ev.preventDefault(); undo(); }
      else if (ev.altKey && !typing && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) { ev.preventDefault(); Nav.go(ev.key === 'ArrowLeft' ? -1 : 1); }
      else if (ev.key === 'Escape' && !typing && !document.querySelector('.backdrop, body > .menu')) { Canvas.select(null); }
    });
    window.addEventListener('resize', U.debounce(() => paintToc(), 150));
  }
  const narrow = () => matchMedia('(max-width:760px)').matches;
  function paintToc() { $('#stage').classList.toggle('vb-notoc', UI.toc === false && !narrow()); }

  /* ---------- 차례 ---------- */
  function renderToc() {
    const toc = $('#toc'); if (toc.classList.contains('sorting')) return;   // 끌어 차례 중에는 다시 그리지 않는다
    const cats = M.cats(); const pages = M.pages();
    const byCat = {}; pages.forEach(p => { (byCat[p.cat] = byCat[p.cat] || []).push(p); });
    let html = '';
    const tile = p => `<button type="button" class="tb ${p.id === UI.page && !UI.guide ? 'on' : ''}" data-page="${esc(p.id)}" title="${esc(p.name)} — 두 번 누르면 이름 · 우클릭 메뉴 · 끌어서 차례"><span class="tile">${Icons.svg(p.icon || 'guide', 'ic')}</span><span class="nm">${esc(p.name)}</span></button>`;
    cats.forEach(c => { html += `<div class="tsep" role="separator" data-cat="${esc(c.id)}" title="대분류 — 두 번 누르면 이름 · 우클릭 메뉴 · 끌어서 차례"><span>${esc(c.name)}</span></div>`; (byCat[c.id] || []).forEach(p => { html += tile(p); }); delete byCat[c.id]; });
    Object.keys(byCat).forEach(k => byCat[k].forEach(p => { html += tile(p); }));
    html += `<button type="button" class="tb add" data-add title="소분류 더하기"><span class="tile">${ic('plus')}</span><span class="nm">더하기</span></button>`;
    html += `<div class="tsep" role="separator"><span>공용</span></div><button type="button" class="tb ${UI.guide ? 'on' : ''}" data-guide title="안내"><span class="tile">${Icons.svg('question', 'ic')}</span><span class="nm">안내</span></button>`;
    toc.innerHTML = html;
    $$('[data-page]', toc).forEach(b => { b.addEventListener('click', () => goPage(b.dataset.page)); b.addEventListener('dblclick', () => renamePage(b.dataset.page)); b.addEventListener('contextmenu', ev => { ev.preventDefault(); pageMenu(b.dataset.page, ev.clientX, ev.clientY); }); U.longPress(b, ev => pageMenu(b.dataset.page, ev.clientX, ev.clientY)); tileDrag(b, toc); });
    $$('[data-cat]', toc).forEach(s => { s.addEventListener('dblclick', () => renameCat(s.dataset.cat)); s.addEventListener('contextmenu', ev => { ev.preventDefault(); catMenu(s.dataset.cat, ev.clientX, ev.clientY); }); U.longPress(s, ev => catMenu(s.dataset.cat, ev.clientX, ev.clientY)); catDrag(s, toc); });
    $('[data-add]', toc).addEventListener('click', () => addPage());
    $('[data-guide]', toc).addEventListener('click', () => Guide.open(true));
    paintToc();
  }
  // v2.1 대분류 끌어 차례 — 구분선을 잡아 위아래로 끌면 그 묶음(구분선 + 타일)이 통째로 따라가고, 놓으면 차례가 저장된다(마우스 · 펜)
  // v2.2 소분류 타일도 끌어 차례(작가 건의 ‘차례끼리 순서도 드래그&드랍으로’) — 같은 대분류 안에서 위아래로, 다른 대분류의 구분선 아래로 가져가면 그 대분류로 옮겨진다.
  //      잡은 것이 손을 따라오고 나머지가 미끄러져 비켜 준다(sort.js VSort). 첫 구분선 위로는 못 간다(모든 타일은 어느 대분류 아래).
  function groupOf(sep) { const g = [sep]; let e = sep.nextElementSibling; while (e && !e.matches('.tsep, [data-add]')) { g.push(e); e = e.nextElementSibling; } return g; }
  function catDrag(sep, toc) {
    VSort.attach(sep, { axis: 'y', box: toc, scroller: () => toc, units: () => $$(':scope > .tsep[data-cat]', toc).map(s => groupOf(s)), onDrop: () => {
      const ids = $$('.tsep[data-cat]', toc).map(x => x.dataset.cat); const cur = M.cats().map(c => c.id);
      if (ids.join() !== cur.join()) tx('대분류 차례를 바꿨어요', put => ids.forEach((id, i) => put('cats', id, Object.assign({}, S.cats[id], { order: (i + 1) * 1024 }))));
    } });
  }
  function tileDrag(b, toc) {
    VSort.attach(b, { axis: 'y', box: toc, scroller: () => toc, units: () => $$(':scope > .tsep[data-cat], :scope > .tb[data-page]', toc).map(e => [e]), min: units => (units.length && units[0][0].matches('.tsep') ? 1 : 0), onDrop: () => {
      const id = b.dataset.page, p = S.pages[id]; if (!p) return;
      let sep = b.previousElementSibling; while (sep && !sep.matches('.tsep[data-cat]')) sep = sep.previousElementSibling;   // 놓은 자리 위의 구분선 = 대분류
      const cat = sep ? sep.dataset.cat : p.cat;
      const ids = []; let e = sep ? sep.nextElementSibling : toc.firstElementChild; while (e && !e.matches('.tsep, [data-add]')) { if (e.dataset.page) ids.push(e.dataset.page); e = e.nextElementSibling; }
      if (cat === p.cat && ids.join() === M.pagesOf(cat).map(x => x.id).join()) return;
      const c = S.cats[cat]; const label = cat !== p.cat ? `‘${p.name}’을 ‘${c ? c.name : ''}’로 옮겼어요` : '소분류 차례를 바꿨어요';
      tx(label, put => ids.forEach((pid, i) => put('pages', pid, Object.assign({}, S.pages[pid], { cat, order: (i + 1) * 1024 }))));
    } });
  }
  function goPage(id) { const p = S.pages[id]; if (!p) return; $('#toc').classList.remove('open'); Guide.open(false); UI.page = id; const t = M.tabsOf(id); UI.tab = (t.find(x => x.id === UI.tab) || t[0] || {}).id || null; saveUI(); Canvas.select(null); render(); }
  // v2.2 새 소분류 창(작가 건의 ‘직관적이지 않음’): 위에 미리보기 타일(적는 대로 · 고르는 대로 바뀜) · ‘새 대분류’를 고르면 그 자리에 이름 칸이 열림(두 번째 창 없음) ·
  //      그림은 차례 타일과 같은 네모 칸 · 이름이 비면 창이 닫히지 않고 그 칸이 흔들림 · Enter = 만들기
  // v2.3 대분류는 칩이 아니라 내림 목록(작가 건의 ‘고르는 게 비직관적’) — 목록 끝의 ‘새 대분류…’를 고르면 이름 칸. preset = 구분선 메뉴 ‘여기에 소분류 더하기’로 온 대분류.
  async function addPage(preset) {
    const cats = M.cats(); const cur = preset && S.cats[preset] ? preset : S.pages[UI.page] && S.cats[S.pages[UI.page].cat] ? S.pages[UI.page].cat : (cats[0] || {}).id;
    const pvTile = (name, icon) => `<span class="tb" aria-hidden="true"><span class="tile">${Icons.svg(icon || 'guide', 'ic')}</span><span class="nm">${esc(name || '이름')}</span></span>`;
    let sync = null;
    const v = await U.dialog({ title: '새 소분류', text: '이름을 짓고 어느 대분류 아래 둘지 고르면 차례에 타일로 서요.', cls: 'vb-addpage',
      body: `<div class="vb-pv">${pvTile('', 'guide')}<span class="vb-pv-h">차례에 이렇게 서요</span></div>`,
      fields: [
        { id: 'name', label: '이름', value: '', placeholder: '예: React 강의' },
        { id: 'cat', label: '대분류', type: 'select', options: cats.map(c => ({ value: c.id, label: c.name })).concat([{ value: '__new', label: '＋ 새 대분류…' }]), value: cur || '__new' },
        { id: 'catname', label: '새 대분류 이름', value: '', placeholder: cats.length ? '예: 공부' : '예: 주제' },
        { id: 'icon', label: '그림', type: 'chips', options: ICONS.map(k => ({ value: k, label: '', ihtml: Icons.svg(k, 'ic'), title: Icons.name ? Icons.name(k) : k })), value: 'guide' }],
      ok: '만들기',
      onChange: (vals, d) => { if (sync) sync(vals); },
      onMount: (d, done) => {
        const nameI = $('#f-name', d), catI = $('#f-cat', d), cnI = $('#f-catname', d), cnF = cnI.closest('.field'); let wasNew = null;
        sync = vals => {
          const nw = (vals ? vals.cat : catI.value) === '__new'; cnF.classList.toggle('ft-hidden', !nw); if (nw && wasNew === false) setTimeout(() => cnI.focus(), 0); wasNew = nw;
          const nm = (vals ? vals.name : nameI.value).trim(); $('.vb-pv .nm', d).textContent = nm || '이름'; $('.vb-pv .tile', d).innerHTML = Icons.svg((vals ? vals.icon : $('#f-icon', d).value) || 'guide', 'ic');
        };
        sync(null);
        const bad = () => (!nameI.value.trim() ? nameI : catI.value === '__new' && !cnI.value.trim() ? cnI : null);   // 비어 있으면 그 칸을 흔들고 닫지 않는다
        const shake = inp => { inp.focus(); inp.classList.remove('vb-shake'); void inp.offsetWidth; inp.classList.add('vb-shake'); };
        $('.dlg-ft .primary', d).addEventListener('click', ev => { const b = bad(); if (b) { ev.stopImmediatePropagation(); shake(b); } }, true);
        [nameI, cnI].forEach(i => i.addEventListener('keydown', ev => { if (ev.key !== 'Enter') return; const b = bad(); if (b) { ev.stopPropagation(); shake(b); } }));
      } });
    if (!v || !v.name.trim()) return;
    let cat = v.cat;
    if (cat === '__new' || !S.cats[cat]) { const cn = (v.catname || '').trim() || (cats.length ? '' : '주제'); if (!cn) return; cat = uid('c'); tx(null, put => put('cats', cat, { name: cn, order: M.nextOrder(cats), createdAt: Date.now() }), { quiet: true }); }
    const p = uid('p'), t = uid('t'), z = uid('z');
    tx(`‘${v.name.trim()}’ 소분류를 만들었어요`, put => { put('pages', p, { cat, name: v.name.trim(), icon: v.icon || 'guide', order: M.nextOrder(M.pagesOf(cat)), createdAt: Date.now() }); put('tabs', t, { page: p, name: '기본', order: 1024, createdAt: Date.now() }); put('zones', z, { tab: t, name: '기본', order: 1024, createdAt: Date.now() }); }, { quiet: true });
    goPage(p);
  }
  async function renamePage(id) { const p = S.pages[id]; if (!p) return; const v = await U.prompt('소분류 이름', '이름', p.name); if (!v) return; tx('소분류 이름', put => put('pages', id, Object.assign({}, S.pages[id], { name: v })), { quiet: true }); }
  async function pageMenu(id, x, y) {
    const p = S.pages[id]; if (!p) return; const n = M.countPage(id); const cats = M.cats();
    const r = await U.menu([{ header: p.name }, { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, { id: 'icon', label: '그림 바꾸기', icon: 'icon', kids: ICONS.map(k => ({ id: 'icon:' + k, label: k, svg: k, on: (p.icon || 'guide') === k })) }, { id: 'cat', label: '대분류 옮기기', icon: 'move', kids: cats.map(c => ({ id: 'cat:' + c.id, label: c.name, on: c.id === p.cat })) }, 'sep', { id: 'del', label: n ? '지우기 — 비어 있을 때만' : '지우기', icon: 'trash', danger: !n, dim: !!n }], x, y);
    if (!r) return;
    if (r === 'rename') renamePage(id);
    else if (r.startsWith('icon:')) tx('그림', put => put('pages', id, Object.assign({}, S.pages[id], { icon: r.slice(5) })), { quiet: true });
    else if (r.startsWith('cat:')) tx('대분류 옮기기', put => put('pages', id, Object.assign({}, S.pages[id], { cat: r.slice(4), order: M.nextOrder(M.pagesOf(r.slice(4))) })), { quiet: true });
    else if (r === 'del' && !n) { const tabs = M.tabsOf(id); tx(`‘${p.name}’을 지웠어요`, (put, del) => { tabs.forEach(t => { M.zonesOf(t.id).forEach(z => del('zones', z.id)); del('tabs', t.id); }); del('pages', id); }); if (UI.page === id) { UI.page = null; UI.tab = null; } render(); }
  }
  async function renameCat(id) { const c = S.cats[id]; if (!c) return; const v = await U.prompt('대분류 이름', '이름', c.name); if (!v) return; tx('대분류 이름', put => put('cats', id, Object.assign({}, S.cats[id], { name: v })), { quiet: true }); }
  async function catMenu(id, x, y) {
    const c = S.cats[id]; if (!c) return; const cats = M.cats(), i = cats.findIndex(q => q.id === id); const n = M.pagesOf(id).length;
    const r = await U.menu([{ header: `대분류 — ${c.name}` }, { id: 'add', label: '여기에 소분류 더하기', icon: 'plus' }, { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, { id: 'up', label: '위로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '아래로', icon: 'down', dim: i >= cats.length - 1 }, 'sep', { id: 'del', label: n ? '지우기 — 비어 있을 때만' : '지우기', icon: 'trash', danger: !n, dim: !!n }], x, y);
    if (r === 'add') addPage(id);
    else if (r === 'rename') renameCat(id);
    else if ((r === 'up' && i > 0) || (r === 'down' && i < cats.length - 1)) { const j = r === 'up' ? i - 1 : i + 1; const a = cats[i], b = cats[j]; tx('대분류 차례', put => { put('cats', a.id, Object.assign({}, a, { order: b.order || 0 })); put('cats', b.id, Object.assign({}, b, { order: a.order || 0 })); }, { quiet: true }); }
    else if (r === 'del' && !n) tx(`‘${c.name}’ 대분류를 지웠어요`, (put, del) => del('cats', id));
  }

  /* ---------- 주소 줄 · 위 띠 탭 ---------- */
  function renderPath() {
    const page = Canvas.curPage(), tab = Canvas.curTab(page);
    const segs = [`<button type="button" class="pseg early" data-home>영상함</button>`];
    if (UI.guide) segs.push(`<i>›</i><button type="button" class="pseg cur">안내</button>`);
    else if (page) { segs.push(`<i>›</i><button type="button" class="pseg ${tab ? '' : 'cur'}" data-page="${esc(page.id)}">${esc(page.name)}</button>`); if (tab) segs.push(`<i>›</i><button type="button" class="pseg cur">${esc(tab.name)}</button>`); }
    const ps = $('#psegs'); ps.innerHTML = segs.join('');
    const home = $('[data-home]', ps); if (home) home.addEventListener('click', () => { Guide.open(false); const p = M.pages()[0]; if (p) goPage(p.id); });
    const pb = $('[data-page]', ps); if (pb) pb.addEventListener('click', () => goPage(pb.dataset.page));
    const tx2 = $('#tabsx'); tx2.innerHTML = `<div class="tscr"><button type="button" class="ttab ${UI.guide ? '' : 'on'}" data-t="main">${Icons.svg('drawer', 'ic')}<span class="t"><b>영상함</b></span></button><button type="button" class="ttab ${UI.guide ? 'on' : ''}" data-t="guide">${ic('help')}<span class="t"><b>안내</b></span></button></div>`;
    $$('.ttab', tx2).forEach(b => b.addEventListener('click', () => { if (b.dataset.t === 'guide') Guide.open(true); else { Guide.open(false); render(); } }));
    $('#stage').hidden = !!UI.guide; $('#libbar').classList.toggle('vb-dim', !!UI.guide);
  }
  async function pasteDialog(zoneId) {
    const z = S.zones[zoneId]; if (!z) return;
    const v = await U.dialog({ title: `‘${z.name}’에 영상 담기`, text: '유튜브 링크를 붙여넣으세요 — 여러 개도 한 번에. 담기 단추의 꾸러미도 돼요.', fields: [{ id: 't', label: '링크', type: 'textarea', rows: 5, placeholder: 'https://youtu.be/…' }], ok: '담기' });
    if (!v || !v.t.trim()) return;
    let entries = YT.read(v.t); if (!entries.length) { U.toast('유튜브 링크가 없어요'); return; }
    if (entries.some(e => e.kind === 'playlist')) { U.toast('재생목록을 읽는 중…', 2000); const x = await YT.expand(entries); entries = x.entries; x.lists.filter(l => l.failed).forEach(() => U.toast('재생목록을 읽지 못했어요 — 비공개 목록이면 ‘일부 공개’로 바꾸거나 담기 단추로', 4500)); }
    const r = Canvas.putEntries(entries, zoneId, null, null);
    U.toast(r.added.length ? `영상 ${r.added.length}개를 ‘${z.name}’에 놓았어요` : '이미 있는 영상이에요', 3000, r.added.length ? { label: '되돌리기', fn: undo } : null);
    if (r.added.length) requestAnimationFrame(() => Canvas.select(r.added[0]));
  }

  /* ---------- 링크 · 백업 ---------- */
  async function copyLink() {
    if (typeof FB === 'undefined') { U.toast('공유 저장소가 없어요'); return; }
    const link = FB.link(); let ok = false;
    try { await navigator.clipboard.writeText(link); ok = true; } catch (e) { ok = false; }
    if (ok) { U.toast('링크를 복사했어요 — 폰 · 다른 PC · 다른 사람에게 붙여넣으면 같은 영상함', 4000); return; }
    U.dialog({ title: '이 영상함 링크', text: '이 링크를 아는 사람은 누구나 같은 자료를 보고 고쳐요. 복사해 두세요.', body: `<div class="vb-code"><textarea readonly spellcheck="false" aria-label="링크">${esc(link)}</textarea></div>`, cancel: false, ok: '닫기', onMount: d => { const ta = $('textarea', d); setTimeout(() => { ta.focus(); ta.select(); }, 30); } });
  }
  function exportData() {
    const data = {}; COLLS.forEach(c => { data[c] = S[c]; });
    const o = { app: '영상함', v: 1, at: new Date().toISOString(), box: Store.boxId || null, data };
    const blob = new Blob([JSON.stringify(o)], { type: 'application/json' }); const a = document.createElement('a');
    const d = new Date(), pad = n => String(n).padStart(2, '0'); a.download = `영상함 백업 ${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}${pad(d.getMinutes())}.json`;
    a.href = URL.createObjectURL(blob); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    const n = COLLS.reduce((k, c) => k + Object.keys(S[c]).length, 0); U.toast(`백업 파일로 내보냈어요 — 문서 ${n}개`, 3000);
  }
  function importDialog() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.addEventListener('change', async () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      let j = null; try { j = JSON.parse(await f.text()); } catch (e) { U.toast('백업 파일이 아니에요'); return; }
      const r = importData(j); if (r) U.toast(`가져왔어요 — 문서 ${r.n}개(새로 ${r.added} · 덮어씀 ${r.over})`, 4000, { label: '되돌리기', fn: undo });
    });
    inp.click();
  }
  // 백업 JSON → 공유 저장소(같은 id는 덮어쓰고, 없는 것은 더한다 · 지우지 않는다). 옛 썸네일(data · asset)은 버린다 — 웹판은 유튜브 그림을 바로 쓴다.
  function importData(j) {
    const data = j && (j.data || j); if (!data || typeof data !== 'object' || !COLLS.some(c => data[c] && typeof data[c] === 'object')) { U.toast('영상함 백업 파일이 아니에요'); return null; }
    let n = 0, added = 0, over = 0;
    tx(null, put => {
      COLLS.forEach(c => Object.entries(data[c] || {}).forEach(([id, doc]) => {
        if (!doc || typeof doc !== 'object' || !/^[\w-]{1,64}$/.test(id)) return;
        const body = Object.assign({}, doc); delete body.id;
        if (body.thumb && body.thumb.k !== 'url') body.thumb = null;
        if (c === 'items' && body.vid && !body.zone) return;   // 첫 판의 찌꺼기
        if (S[c][id]) over++; else added++; n++;
        put(c, id, body);
      }));
    }, { quiet: true });
    if (typeof YTAPI !== 'undefined') YTAPI.fillSoon();
    render();
    return { n, added, over };
  }

  function render() { renderToc(); renderPath(); Canvas.render(); Box.render(); Layers.render(); Nav.note(); Nav.paint(); }
  return { boot, render, afterSync, addPage, goPage, pasteDialog, renderPath, applyTheme, copyLink, exportData, importData, Nav };
})();
document.addEventListener('DOMContentLoaded', () => App.boot());
