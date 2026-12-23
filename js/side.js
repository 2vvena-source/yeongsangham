/* ============================================================
   side.js · 곁(v8.2 — 작가 12/17 12:24 ‘조각글은 원고의 단위가 아니라 메모 · [원고]에서 조각글은 옆에 보조로 · 서브(바깥 공간)에도 위젯 —
             조각글 · 무드보드 · 복붙 메모 보드’ · 13:29 ‘가 / 나 둘 다 · 곁에 붙는 범위는 위젯마다(핀)’)
     원고 화면의 곁 = 오른쪽 곁 칸(가 — 지금 화의 것 + 작품 내내 · 칸은 따라 내려옴) · 종이 양쪽 바깥(나 — 화마다 그 화 옆에 · 끌어 자리 · 종이까지 점선) · 숨기기.
       고른 모양은 이 기기(UI.side). 창이 좁으면(곁 칸 COL_W · 바깥 FREE_W 아래) 곁 칸으로, 더 좁으면 서랍(막대의 ‘곁’ 단추로 열고 닫음).
     곁에 오는 것 = 조각글(이야기존 글 위젯 — story.js isPiece) · 무드보드(mood.js) · 메모 보드(snip.js):
       그 화(구역)에 놓인 것(닫아 둔 것은 빼고) + 작품 내내(위젯마다 pin: 1 — 이 소분류의 어느 구역에 있든 모든 화의 곁에).
     카드 = 판의 위젯 그 자체(작업대에서 보는 것과 같은 것 — 여기서 고치면 작업대도) · 머리: 그림 · 이름 · 글자 수(칸 · 줄) · 핀 · 접기(이 기기 UI.sdfold) · ⋯(위젯 메뉴).
     조각글 카드: 누르면 그 자리에서 고침 · ‘원고에 넣기’(쓰던 자리 — 커서, 없으면 그 화 원고 끝) · 머리를 끌어 종이에 놓으면 파란 줄(블록 사이)에 · 넣은 것은 ‘✓ 원고에 넣음 · n화’.
     나(바깥)의 자리 = 위젯 sp { x(종이 왼쪽 끝에서), y(그 화 머리에서) } — 안 옮긴 것은 그 화의 왼쪽 바깥에 차례로 · 작품 내내는 오른쪽 바깥에 따라 내려옴.
     페이지(무드보드 · 메모 보드 함께): w.pages · 보는 페이지 = 이 기기(UI.wpg) · 띠 ‘1 2 ＋ 페이지’(두 번 = 이름 · 우클릭 = 이름 · 앞으로 · 뒤로 · 지우기).
     쓰던 자리(커서): 원고 글을 고치는 동안 마지막 커서를 기억 — ‘넣기’ 단추(.sd-keep)를 눌러도 편집기가 끝나지 않고 그 자리에 붙여 넣음(편집기 되돌리기 그대로).
   ============================================================ */
Icons.UI.palette = '<path d="M12 3.6a8.4 8.4 0 1 0 0 16.8c1.2 0 1.9-.8 1.9-1.7 0-1.1-.9-1.5-.9-2.5 0-.9.7-1.6 1.6-1.6h2.2a3.8 3.8 0 0 0 3.8-3.8C20.6 6.9 16.8 3.6 12 3.6z"/><circle cx="7.6" cy="11.2" r="1.15"/><circle cx="9.9" cy="7.5" r="1.15"/><circle cx="14.3" cy="7.4" r="1.15"/>';   // v8.2 무드보드(견본 그림 그대로)
Icons.UI.board = '<rect x="5.5" y="4.8" width="13" height="15.7" rx="2"/><path d="M9.2 4.8V3.4h5.6v1.4"/><path d="M8.6 10h6.8M8.6 13.4h6.8M8.6 16.8h4"/>';   // v8.2 메모 보드
Icons.UI.insert = '<path d="M4.5 6.5h9M4.5 10.5h6"/><path d="M18.5 5v8.2a2.8 2.8 0 0 1-2.8 2.8H9"/><path d="M11.8 13.2 9 16l2.8 2.8"/>';   // v8.2 원고에 넣기
const Side = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic'), sv = k => Icons.svg(k, 'ic');
  const fmt = n => Number(n || 0).toLocaleString('ko-KR');
  const short = (s, n = 20) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const COL_W = 970, FREE_W = 1224, GUT = 28;

  /* ---------- 곁에 오는 것 ---------- */
  const kindOf = w => (!w || w.trashed ? null : w.kind === 'mood' ? 'mood' : w.kind === 'snip' ? 'snip' : w.kind === 'kw' ? 'kw' : w.kind === 'chk' ? 'chk' : w.kind === 'quest' ? 'quest' : w.kind === 'shots' && typeof Shots !== 'undefined' ? 'shots' : w.kind === 'book' && typeof Book !== 'undefined' ? 'book' : typeof Story !== 'undefined' && Story.isPiece(w) ? 'piece' : null);   // v9.0.1 장면 묶음도 곁에 · v9.9 책도
  const isSide = w => !!kindOf(w);
  const KN = { piece: '조각글', mood: '무드보드', snip: '메모 보드', kw: '키워드 보관함', chk: '체크리스트', quest: '퀘스트', shots: '장면 묶음', book: '책' };
  const icOf = k => (k === 'piece' ? sv('pen') : k === 'mood' ? ic('palette') : k === 'kw' ? ic('tag') : k === 'chk' ? ic('checks') : k === 'quest' ? ic('quest') : k === 'shots' ? ic('shots') : k === 'book' ? ic('bookw') : ic('board'));
  const countText = w => { const k = kindOf(w); if (k === 'piece') return fmt(Story.countOf(w)) + '자'; if (k === 'shots') return Shots.countText(w); if (k === 'book') return Book.countText(w); if (k === 'mood') { const n = Mood.count(w); return n ? `${n}칸` : ''; } if (k === 'snip') { const n = Snip.count(w); return n ? `${n}줄` : ''; } if (k === 'kw') return Kw.countText(w); if (k === 'chk') return Chk.countText(w); if (k === 'quest') return Quest.countText(w); return ''; };
  const FILL = { mood: (e, w) => Mood.fill(e, w), snip: (e, w) => Snip.fill(e, w), kw: (e, w) => Kw.fill(e, w), chk: (e, w) => Chk.fill(e, w), quest: (e, w) => Quest.fill(e, w), shots: (e, w) => Shots.fill(e, w), book: (e, w) => Book.fill(e, w) }, PAINT = { mood: (e, w) => Mood.paint(e, w), snip: (e, w) => Snip.paint(e, w), kw: (e, w) => Kw.paint(e, w), chk: (e, w) => Chk.paint(e, w), quest: (e, w) => Quest.paint(e, w), shots: (e, w) => Shots.paint(e, w), book: (e, w) => Book.paint(e, w) };
  const FLK = ['mood', 'snip', 'kw', 'chk', 'quest'];   // v8.3 창으로 띄울 수 있는 것
  // 그 화(구역)의 곁 — 판 차례(화 보드 차례 ho)대로 · 작품 내내(핀)는 빼고
  const hereOf = zid => (typeof Story !== 'undefined' ? Story.cardsOf(zid) : M.itemsOf(zid).filter(w => !w.hidden)).filter(w => isSide(w) && !w.pin);
  // 작품 내내 — 이 소분류의 모든 구역(작업대 탭도)에서 핀 꽂은 것(만든 차례)
  function pinsOf(page) {
    if (!page) return [];
    const out = []; M.tabsOf(page.id).forEach(t => M.zonesOf(t.id).forEach(z => M.itemsOf(z.id).forEach(w => { if (w.pin && !w.hidden && isSide(w)) out.push(w); })));
    return out.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  }

  /* ---------- 핀 · 접기 · 복사 ---------- */
  function togglePin(id) {
    const w = S.items[id]; if (!isSide(w)) return; const on = !w.pin, nm = short(Canvas.title(w), 18);
    tx(on ? `‘${nm}’ — 작품 내내 곁에(모든 화)` : `‘${nm}’ — 이 화 곁에만`, put => { const nw = Object.assign({}, S.items[id]); if (on) nw.pin = 1; else delete nw.pin; delete nw.sp; put('items', id, nw); });
  }
  const pinItem = w => ({ id: 'sdpin', label: w.pin ? '작품 내내 빼기 — 이 화 곁에만' : '작품 내내 곁에', svg: 'pin', hint: w.pin ? '' : '모든 화' });
  function toggleFold(id) { const f = Object.assign({}, UI.sdfold || {}); if (f[id]) delete f[id]; else f[id] = 1; UI.sdfold = f; saveUI(); $$(`.sd-w[data-wb="${CSS.escape(id)}"]`).forEach(e => { const w = S.items[id]; if (w) paintCard(e, w); }); }
  // 글을 클립보드에(못 쓰면 고르는 창) — 메모 보드 줄 · 팔레트 색 코드
  async function copy(text, msg) {
    let ok = false;
    try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); ok = true; } } catch (e) { ok = false; }
    if (!ok) { const ta = el('<textarea class="sd-cpta" aria-hidden="true"></textarea>'); ta.value = text; document.body.appendChild(ta); ta.select(); try { ok = document.execCommand('copy'); } catch (e) { ok = false; } ta.remove(); }
    if (ok) U.toast(msg || '복사했어요', 2200); else U.prompt('이 브라우저는 바로 복사를 막았어요 — 골라서 복사하세요(Ctrl+C)', '글', text);
    return ok;
  }

  /* ---------- 페이지(무드보드 · 메모 보드) ---------- */
  const modOf = w => (!w ? null : w.kind === 'mood' ? Mood : w.kind === 'snip' ? Snip : w.kind === 'kw' ? Kw : w.kind === 'chk' ? Chk : w.kind === 'quest' ? Quest : null);
  function pidOf(w) { const M0 = modOf(w); if (!M0) return 'p1'; const ps = M0.pagesOf(w), v = (UI.wpg || {})[w.id]; return ps.some(p => p.id === v) ? v : ps[0].id; }
  function setPid(wid, pid) { UI.wpg = Object.assign({}, UI.wpg || {}, { [wid]: pid }); saveUI(); scheduleRender(); }
  function pagesHtml(w) {
    const M0 = modOf(w); if (!M0) return ''; const ps = M0.pagesOf(w), cur = pidOf(w);
    return ps.map((p, i) => `<button type="button" class="pg-t${p.id === cur ? ' on' : ''}" data-pg="${esc(p.id)}" title="${esc(p.name || `${i + 1}쪽`)} — 두 번 누르면 이름 · 우클릭 메뉴">${esc(short(p.name || String(i + 1), 10))}</button>`).join('')
      + `<button type="button" class="pg-add" title="페이지 더하기 — 새 빈 쪽">${ic('plus')}<span>페이지</span></button>`;
  }
  function savePages(wid, label, ps, loud) { tx(label, put => put('items', wid, Object.assign({}, S.items[wid], { pages: ps })), { quiet: !loud }); }
  function addPage(wid) {
    const w = S.items[wid], M0 = modOf(w); if (!M0) return null;
    const ps = jcopy(M0.pagesOf(w)), np = Object.assign(M0.blankPage(), { id: U.uid('p') }); ps.push(np);
    savePages(wid, null, ps); setPid(wid, np.id);
    U.toast(`‘${short(Canvas.title(w), 16)}’ — ${ps.length}쪽을 더했어요`, 2600, { label: '되돌리기', fn: undo });
    return np.id;
  }
  async function renamePage(wid, pid) {
    const w = S.items[wid], M0 = modOf(w); if (!M0) return; const ps = M0.pagesOf(w), i = ps.findIndex(p => p.id === pid); if (i < 0) return;
    const v = await U.prompt(`${i + 1}쪽 이름 — 비우면 번호로`, '이름', ps[i].name || ''); if (v == null) return;
    const cur = S.items[wid]; if (!cur) return; const nps = jcopy(M0.pagesOf(cur)), p = nps.find(x => x.id === pid); if (!p) return;
    p.name = String(v).trim().slice(0, 40); savePages(wid, null, nps);
  }
  function movePage(wid, pid, d) {
    const w = S.items[wid], M0 = modOf(w); if (!M0) return; const ps = jcopy(M0.pagesOf(w)), i = ps.findIndex(p => p.id === pid), j = i + d; if (i < 0 || j < 0 || j >= ps.length) return;
    [ps[i], ps[j]] = [ps[j], ps[i]]; savePages(wid, null, ps);
  }
  function delPage(wid, pid) {
    const w = S.items[wid], M0 = modOf(w); if (!M0) return; const ps = jcopy(M0.pagesOf(w)), i = ps.findIndex(p => p.id === pid); if (i < 0 || ps.length < 2) return;
    const nm = ps[i].name || `${i + 1}쪽`; ps.splice(i, 1);
    if (pidOf(w) === pid) { UI.wpg = Object.assign({}, UI.wpg || {}, { [wid]: ps[Math.max(0, i - 1)].id }); saveUI(); }
    savePages(wid, `‘${nm}’ 쪽을 지웠어요`, ps, true);
  }
  async function pageMenu(wid, pid, x, y) {
    const w = S.items[wid], M0 = modOf(w); if (!M0) return; const ps = M0.pagesOf(w), i = ps.findIndex(p => p.id === pid); if (i < 0) return;
    const r = await U.menu([{ header: ps[i].name || `${i + 1}쪽` }, { id: 'ren', label: '이름 바꾸기…', icon: 'edit', hint: '두 번 누르기' }, { id: 'l', label: '앞으로', icon: 'back', dim: i <= 0 }, { id: 'r', label: '뒤로', icon: 'chevron', dim: i >= ps.length - 1 }, 'sep', { id: 'add', label: '새 페이지', icon: 'plus' }, { id: 'del', label: ps.length > 1 ? '이 페이지 지우기' : '페이지가 하나뿐이에요', icon: 'trash', danger: ps.length > 1, dim: ps.length < 2 }], x, y);
    if (r === 'ren') renamePage(wid, pid); else if (r === 'l' && i > 0) movePage(wid, pid, -1); else if (r === 'r' && i < ps.length - 1) movePage(wid, pid, 1); else if (r === 'add') addPage(wid); else if (r === 'del' && ps.length > 1) delPage(wid, pid);
  }
  // 띠(.mb-pgs) 손길 — 무드보드 · 메모 보드가 몸을 채울 때 한 번
  function wirePages(strip, wid) {
    strip.addEventListener('click', ev => { const t = ev.target.closest('.pg-t'); if (t) { ev.stopPropagation(); if (t.dataset.pg !== pidOf(S.items[wid()])) setPid(wid(), t.dataset.pg); return; } if (ev.target.closest('.pg-add')) { ev.stopPropagation(); addPage(wid()); } });
    strip.addEventListener('dblclick', ev => { const t = ev.target.closest('.pg-t'); if (t) { ev.stopPropagation(); renamePage(wid(), t.dataset.pg); } });
    strip.addEventListener('contextmenu', ev => { const t = ev.target.closest('.pg-t'); if (!t) return; ev.preventDefault(); ev.stopPropagation(); pageMenu(wid(), t.dataset.pg, ev.clientX, ev.clientY); });
    U.longPress(strip, ev => { const t = ev.target.closest && ev.target.closest('.pg-t'); if (t) pageMenu(wid(), t.dataset.pg, ev.clientX, ev.clientY); });
  }

  /* ---------- 카드(곁 · 바깥) ---------- */
  function card(w, free) {
    const k = kindOf(w); if (!k) return null;
    const e = el(`<div class="sd-w k-${k}${free ? ' sd-fr' : ''}" data-wb="${esc(w.id)}" role="group" aria-label="${esc(KN[k])}"><div class="sd-h" title="${k === 'piece' ? '머리를 끌어 종이에 놓으면 그 자리에 넣어요 · ' : ''}${free ? '끌어서 자리 · ' : ''}두 번 누르면 이름 · 우클릭 메뉴"><span class="sd-ic">${icOf(k)}</span><b class="sd-t"></b><span class="sd-n"></span>${FLK.includes(k) ? `<button type="button" class="sd-pop" aria-label="창으로 띄우기 — 크게 · 자유롭게">${ic('popup')}</button>` : ''}<button type="button" class="sd-pn" aria-pressed="false">${ic('pin')}</button>${k !== 'piece' ? `<button type="button" class="sd-fo" title="접기 · 펴기 — 이 기기">${ic('chevron')}</button>` : ''}<button type="button" class="sd-dt" title="메뉴" aria-label="메뉴">${ic('dots')}</button></div><div class="wbw-b"></div>${k === 'piece' ? '<div class="sd-f"></div>' : ''}</div>`);
    wireCard(e);
    if (k === 'piece') Docs.fillText(e, w); else FILL[k](e, w);
    return e;
  }
  function paintCard(e, w) {
    const k = kindOf(w); if (!k) return;
    const nm = Canvas.title(w), t = $('.sd-t', e); if (t.textContent !== nm) t.textContent = nm;
    const n = countText(w), ne = $('.sd-n', e); if (ne.textContent !== n) ne.textContent = n;
    const pn = $('.sd-pn', e), on = !!w.pin; pn.classList.toggle('on', on); pn.setAttribute('aria-pressed', String(on));
    pn.title = on ? '작품 내내 곁에 — 누르면 이 화 곁에만' : '이 화 곁에 — 누르면 작품 내내(모든 화의 곁에)'; pn.setAttribute('aria-label', pn.title);
    const fold = k !== 'piece' && !!(UI.sdfold || {})[w.id]; e.classList.toggle('fold', fold);
    { const fo = $('.sd-fo', e); if (fo) fo.setAttribute('aria-expanded', String(!fold)); }
    e.classList.toggle('sel', Canvas.V.sel === w.id);
    { const p = $('.sd-pop', e); if (p) { const on = isFloat(w.id); p.classList.toggle('on', on); p.setAttribute('aria-pressed', String(on)); p.dataset.tip = on ? '창으로 띄워 둠' : '창으로 띄우기'; p.dataset.tip2 = on ? '누르면 그 창을 앞으로' : '크게 · 자유롭게 옮기고 크기 조절'; } }
    const away = isFloat(w.id) && !e.classList.contains('sd-flt'); e.classList.toggle('away', away);   // v8.3 창으로 띄운 것 — 곁에는 이름표만(‘제자리로’)
    if (away) { let a = $(':scope > .sd-aw', e); if (!a) { a = el(`<div class="sd-aw">${ic('popup')}<span>창으로 띄워 둠</span><button type="button" class="sd-back">제자리로</button></div>`); a.addEventListener('click', ev => { if (ev.target.closest('.sd-back')) { ev.stopPropagation(); floatClose(e.dataset.wb); } else floatFront(e.dataset.wb); }); e.appendChild(a); } return; }
    else { const a = $(':scope > .sd-aw', e); if (a) a.remove(); }
    if (k === 'piece') { e.classList.toggle('used', !!w.used); paintFoot(e, w); Docs.paintText(e, w); }
    else if (!fold) { PAINT[k](e, w); }
  }
  const usedText = w => (!w || !w.used ? '' : w.used.z && S.zones[w.used.z] ? `${Story.hwaNo(w.used.z)}화` : `${M.ms()}`);
  function paintFoot(e, w) {
    const f = $('.sd-f', e); if (!f) return;
    const h = w.used ? `<span class="sd-used">${ic('check')}${M.ms()}에 넣음 · ${esc(usedText(w))}</span>` : `<button type="button" class="sd-put sd-keep" title="${M.ms()}에 넣기 — 쓰던 자리(커서), 없으면 그 화 ${M.ms()} 끝">${ic('insert')}<span>${M.ms()}에 넣기</span></button><span class="hint">끌어서 종이에 놓아도</span>`;
    if (f._h !== h) { f._h = h; f.innerHTML = h; }
  }
  function wireCard(e) {
    const id = () => e.dataset.wb, head = $('.sd-h', e);
    e.addEventListener('pointerdown', ev => { if (ev.button !== 0 && ev.pointerType === 'mouse') return; if (Canvas.V.sel !== id()) Canvas.select(id(), false); }, true);
    head.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return; ev.stopPropagation();
      if (b.classList.contains('sd-pn')) togglePin(id());
      else if (b.classList.contains('sd-pop')) floatOpen(id());
      else if (b.classList.contains('sd-x')) floatClose(id());
      else if (b.classList.contains('sd-fo')) toggleFold(id());
      else if (b.classList.contains('sd-dt')) { const r = b.getBoundingClientRect(); Canvas.widgetMenu(id(), Math.max(8, r.right - 220), r.bottom + 4); }
    });
    head.addEventListener('dblclick', ev => { if (ev.target.closest('button')) return; Canvas.renameWidget(id()); });
    head.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); Canvas.widgetMenu(id(), ev.clientX, ev.clientY); });
    U.longPress(head, ev => Canvas.widgetMenu(id(), ev.clientX, ev.clientY));
    e.addEventListener('click', ev => { if (ev.target.closest('.sd-put')) { ev.stopPropagation(); Story.insertPiece(id()); } });
    $('.wbw-b', e).addEventListener('contextmenu', ev => { if (e.classList.contains('editing')) return; const ce = ev.target.closest('[contenteditable]'); if (ce && ce.isContentEditable) return; ev.preventDefault(); ev.stopPropagation(); Canvas.widgetMenu(id(), ev.clientX, ev.clientY); });
    wireDrag(e, head);
  }
  // 카드 맞추기 — 그 목록(list)의 바로 아래 .sd-w를 ws 차례로(있던 카드는 그대로 옮겨 씀 — 편집기 · 굴림이 그대로)
  function sync(list, ws, free, root) {
    const have = new Map(); $$(':scope > .sd-w', list).forEach(c => have.set(c.dataset.wb, c));
    let prev = null;
    ws.forEach(w => {
      let c = have.get(w.id); have.delete(w.id);
      if (!c && root) { const o = $(`.sd-w[data-wb="${CSS.escape(w.id)}"]`, root); if (o && o.classList.contains('sd-fr') === !!free) c = o; }   // 다른 목록에 있던 것(핀을 꽂거나 뺌)
      if (!c) c = card(w, free); if (!c) return;
      if (prev ? prev.nextElementSibling !== c : (list.querySelector(':scope > .sd-w') !== c)) { if (prev) prev.after(c); else { const f = list.querySelector(':scope > .sd-w'); if (f) f.before(c); else list.appendChild(c); } }
      paintCard(c, w); prev = c;
    });
    have.forEach(c => { if (typeof Docs !== 'undefined' && Docs.textLive === c.dataset.wb) Docs.stopText(); c.remove(); });
  }
  const dropAll = root => { if (root && typeof Docs !== 'undefined' && Docs.textLive && root.querySelector(`.sd-w[data-wb="${CSS.escape(Docs.textLive)}"]`)) Docs.stopText(); };

  /* ---------- 원고 화면의 곁(story.js renderMs가 부름) ---------- */
  const modeOf = () => (UI.side === 'free' || UI.side === 'off' ? UI.side : 'col');
  const lastOn = () => (UI.sideOn === 'free' ? 'free' : 'col');   // 숨기기 전에 쓰던 모양(곁 단추로 다시 켤 때)
  let drawer = false, last = null, ro = null, roEl = null;
  function effOf(box) { const m = modeOf(); if (m === 'off') return 'off'; const W = box.clientWidth || innerWidth; if (m === 'free' && W >= FREE_W) return 'free'; return W >= COL_W ? 'col' : 'drawer'; }
  // info = { page, cur(지금 화 구역 id), zones(종이에 보이는 화 구역들) }
  function render(box, info) {
    const body = $(':scope > .hwms-body', box); if (!body) return;
    last = info; const eff = effOf(box);
    { const bar = $(':scope > .hwms-bar', box), cv = $('#st-canvas'); if (bar) box.style.setProperty('--sdbar', bar.offsetHeight + 'px'); if (cv) { box.style.setProperty('--cvh', cv.clientHeight + 'px'); box.style.setProperty('--sdtopfix', Math.round(cv.getBoundingClientRect().top) + 'px'); } }   // 곁 칸이 막대 아래에 붙고 창 높이 안에서 굴러가게
    box.classList.toggle('sdm-col', eff === 'col'); box.classList.toggle('sdm-free', eff === 'free'); box.classList.toggle('sdm-drawer', eff === 'drawer'); box.classList.toggle('sdm-off', eff === 'off');   // 곁 모양(카드의 .sd-f 등과 섞이지 않게 sdm-)
    box.classList.toggle('sd-open', eff === 'drawer' && drawer);
    let aside = $(':scope > .sd-col', body), layer = $(':scope > .sd-layer', body);
    if (eff === 'col' || eff === 'drawer') { if (layer) { dropAll(layer); layer.remove(); } if (!aside) { aside = asideEl(); body.appendChild(aside); } paintAside(aside, info); }
    else if (eff === 'free') { if (aside) { dropAll(aside); aside.remove(); } if (!layer) { layer = layerEl(); body.appendChild(layer); } paintFree(box, layer, info); }
    else { if (aside) { dropAll(aside); aside.remove(); } if (layer) { dropAll(layer); layer.remove(); } }
    paintBtn(box, info, eff); fadeWatch(box);
  }
  // 굴려서 지금 화가 바뀌었을 때(story.js onScroll) — 곁 칸만 다시
  function follow(box, cur) { if (!last) return; last = Object.assign({}, last, { cur }); const a = $('.hwms-body > .sd-col', box); if (a) paintAside(a, last); paintBtn(box, last, effOf(box)); fadeAll(); }
  // v8.7 곁 칸 · ‘작품 내내’ 묶음이 창 높이보다 길면 — 더 있는 쪽 끝만 흐리게(작가 앱 .sf-s 위 · .sf-e 아래 · 스크롤 막대는 없음 — 잘린 것이 아니라 ‘더 있음’) ·
  //   굴림은 끝에 닿으면 멈춤(vbox.css overscroll-behavior — 작가 12/18 21:22 ‘위젯 끝까지 내렸을 때 화면도 더 내려가 버림’). 서랍은 제 바탕이 있어 흐리지 않음.
  function fade(e) {
    if (!e || !e.isConnected) return; const cl = e.classList, off = !!e.closest('.sdm-drawer');
    const max = e.scrollHeight - e.clientHeight, a = e.scrollTop, s = !off && max > 2 && a > 2, en = !off && max > 2 && a < max - 2;
    if (cl.contains('sf-s') !== s) cl.toggle('sf-s', s); if (cl.contains('sf-e') !== en) cl.toggle('sf-e', en);
  }
  const fadeAll = () => $$('#st-inner .sd-col, #st-inner .sd-pinsin').forEach(fade);
  let fro = null, froRaf = 0; const froSet = new Set();
  function fadeWatch(box) {
    fadeAll(); if (typeof ResizeObserver === 'undefined') return;
    if (!fro) fro = new ResizeObserver(() => { if (!froRaf) froRaf = requestAnimationFrame(() => { froRaf = 0; fadeAll(); }); });
    froSet.forEach(e => { if (!e.isConnected) { fro.unobserve(e); froSet.delete(e); } });
    $$('.sd-col, .sd-col > .sd-list, .sd-pinsin, .sd-pinsin > .sd-list', box).forEach(e => { if (!froSet.has(e)) { froSet.add(e); fro.observe(e); } });
  }
  document.addEventListener('scroll', ev => { const t = ev.target; if (t && t.classList && (t.classList.contains('sd-col') || t.classList.contains('sd-pinsin'))) fade(t); }, { capture: true, passive: true });
  function asideEl() {
    const a = el(`<aside class="sd-col" aria-label="곁"><div class="sd-sh"><b>곁</b><span class="sd-where"></span><button type="button" class="sd-add" title="이 화에 붙이기 — 조각글 · 무드보드 · 메모 보드">${ic('plus')}<span>붙이기</span></button><button type="button" class="sd-mode" title="곁 모양 — 오른쪽 곁 칸 · 바깥에 자유롭게 · 숨기기" aria-label="곁 모양">${ic('side')}</button></div>`
      + `<div class="sd-sec" data-sec="z">이 화 <i>0</i></div><div class="sd-list" data-list="z"></div><p class="sd-none">이 화에 붙인 것이 없어요 — ‘＋ 붙이기’로 조각글 · 무드보드 · 메모 보드를 붙여요</p>`
      + `<div class="sd-sec" data-sec="pin">${ic('pin')}작품 내내 <i>0</i></div><div class="sd-list" data-list="pin"></div><p class="sd-pinh">위젯 머리의 핀을 누르면 여기에 — 모든 화의 곁에 떠요</p></aside>`);
    a.addEventListener('click', ev => {
      const ad = ev.target.closest('.sd-add'); if (ad) { const r = ad.getBoundingClientRect(); addMenu(r.left, r.bottom + 4); return; }
      const md = ev.target.closest('.sd-mode'); if (md) { const r = md.getBoundingClientRect(); modeMenu(Math.max(8, r.right - 230), r.bottom + 4); }
    });
    return a;
  }
  function paintAside(a, info) {
    const z = info && info.cur && S.zones[info.cur]; const A = z ? hereOf(z.id) : [], P = pinsOf(info && info.page);
    { const s = z ? Story.hwaName(z.id) : '', we = $('.sd-where', a); if (we.textContent !== s) we.textContent = s; }
    sync($('[data-list="z"]', a), A, false, a); sync($('[data-list="pin"]', a), P, false, a);
    $('[data-sec="z"] i', a).textContent = String(A.length); $('[data-sec="pin"] i', a).textContent = String(P.length);
    $('.sd-none', a).hidden = A.length > 0; $('.sd-pinh', a).hidden = P.length > 0;
  }
  function layerEl() { return el(`<div class="sd-layer"><div class="sd-ties" aria-hidden="true"></div><div class="sd-pins" aria-label="작품 내내"><div class="sd-pinsin"><div class="sd-sec" data-sec="pin">${ic('pin')}작품 내내 <i>0</i></div><div class="sd-list" data-list="pin"></div></div></div></div>`); }
  function paintFree(box, layer, info) {
    const all = []; ((info && info.zones) || []).forEach(z => hereOf(z.id).forEach(w => all.push(w)));
    sync(layer, all, true, layer);
    const P = pinsOf(info && info.page), pl = $('.sd-pinsin [data-list="pin"]', layer); sync(pl, P, false, layer);
    $('.sd-pinsin [data-sec="pin"] i', layer).textContent = String(P.length); $('.sd-pins', layer).hidden = !P.length;
    placeFree(box);
    watch(box);
  }
  // 바깥 카드 자리 — 그 화 머리 기준(sp) · 안 옮긴 것은 그 화 왼쪽 바깥에 차례로 · 종이까지 점선
  function placeFree(box) {
    const body = $(':scope > .hwms-body', box), layer = body && $(':scope > .sd-layer', body); if (!layer) return;
    const br = body.getBoundingClientRect(), stack = new Map(), ties = [];
    $$(':scope > .sd-w', layer).forEach(c => {
      if (c.classList.contains('moving')) return;
      const w = S.items[c.dataset.wb], sec = w && $(`.hwms-hwa[data-hz="${CSS.escape(w.zone)}"]`, box);
      if (!sec) { c.hidden = true; return; } c.hidden = false;
      const pr = sec.closest('.hwms-paper').getBoundingClientRect(), sr = sec.getBoundingClientRect(), cw = c.offsetWidth || 262;
      const fixed = !!(w.sp && Number.isFinite(w.sp.x) && Number.isFinite(w.sp.y));
      const x = fixed ? w.sp.x : -(cw + GUT), y = fixed ? w.sp.y : (stack.get(w.zone) || 0);
      const left = Math.max(4, Math.min(br.width - cw - 4, pr.left - br.left + x)), top = Math.max(0, sr.top - br.top + y);
      c.style.left = Math.round(left) + 'px'; c.style.top = Math.round(top) + 'px';
      if (!fixed) stack.set(w.zone, y + c.offsetHeight + 12);
      const pl = pr.left - br.left, prr = pr.right - br.left, ty = Math.round(top + 16);
      if (left + cw <= pl - 4) ties.push(`<i class="sd-tie l" style="left:${Math.round(left + cw)}px;top:${ty}px;width:${Math.round(pl - left - cw + 10)}px"></i>`);
      else if (left >= prr + 4) ties.push(`<i class="sd-tie r" style="left:${Math.round(prr - 10)}px;top:${ty}px;width:${Math.round(left - prr + 10)}px"></i>`);
    });
    const t = $(':scope > .sd-ties', layer), h = ties.join(''); if (t._h !== h) { t._h = h; t.innerHTML = h; }
  }
  function watch(box) {
    const sh = $('.hwms-sheets', box); if (!sh || typeof ResizeObserver === 'undefined') return;
    if (roEl === sh) return; if (ro) ro.disconnect();
    let raf = 0; ro = new ResizeObserver(() => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const b = $('#st-inner .hwms'); if (b && b.classList.contains('sdm-free')) placeFree(b); }); });
    ro.observe(sh); roEl = sh;
  }
  // 막대의 ‘곁’ 단추 — 넓으면 모양 메뉴 · 좁으면(서랍) 열고 닫기
  function paintBtn(box, info, eff) {
    const b = $('.hwms-bar .sd-btn', box); if (!b) return;
    const z = info && info.cur && S.zones[info.cur], n = (z ? hereOf(z.id).length : 0) + pinsOf(info && info.page).length;
    const on = eff === 'col' || eff === 'free' || (eff === 'drawer' && drawer);
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    const ne = $('i', b), s = n ? String(n) : ''; if (ne.textContent !== s) ne.textContent = s;
    b.title = eff === 'drawer' ? (drawer ? '곁 닫기' : '곁 열기 — 이 화의 조각글 · 무드보드 · 메모 보드') : on ? '곁 끄기 — 글만 보기(옆 ▾ = 곁 모양)' : '곁 켜기 — 이 화의 조각글 · 무드보드 · 메모 보드';
  }
  // 곁 단추 = 켜고 끄기(견본 — 글만 보고 싶을 때 · 끄기 전 모양으로 다시) · 좁은 창이면 서랍 열고 닫기 · 모양은 옆 ▾(modeMenu)
  function btn(b) {
    const box = b.closest('.hwms'); if (!box) return;
    if (effOf(box) === 'drawer') { drawer = !drawer; box.classList.toggle('sd-open', drawer); paintBtn(box, last, 'drawer'); return; }
    const m = modeOf(); if (m === 'off') { UI.side = lastOn(); drawer = effOf(box) === 'drawer'; } else { UI.sideOn = m; UI.side = 'off'; }   // 좁은 창에서 다시 켜면 서랍을 열어 보여 줌
    saveUI(); App.render();
  }
  async function modeMenu(x, y) {
    const m = modeOf(), box = $('#st-inner .hwms'), eff = box ? effOf(box) : m;
    const r = await U.menu([{ header: `곁 — ${M.ms()} 옆의 위젯` }, { id: 'col', label: '오른쪽 곁 칸', icon: 'panel', hint: '가', on: m === 'col' }, { id: 'free', label: '바깥에 자유롭게', icon: 'move', hint: m === 'free' && eff !== 'free' ? '창이 좁아 곁 칸으로' : '나', on: m === 'free' }, { id: 'off', label: '숨기기', icon: 'eyeoff', on: m === 'off' }], x, y);
    if (!r || (r === m && eff !== 'drawer')) return;
    UI.side = r; if (r !== 'off') UI.sideOn = r; saveUI(); drawer = r !== 'off' && !!box && effOf(box) === 'drawer'; App.render();   // 좁은 창에서 고르면 서랍을 열어 보여 줌
  }
  // 서랍 — 바깥을 누르면 닫힘(메뉴 · 창 · 곁 단추는 그대로)
  document.addEventListener('pointerdown', ev => {
    if (!drawer) return; const box = $('#st-inner .hwms.sdm-drawer.sd-open'); if (!box) return; const t = ev.target;
    if (!t.closest || t.closest('.sd-col, .sd-btn, .sd-btm, .menu, .backdrop, .pick, .toast, #toast, .lightbox, .sd-lift')) return;
    drawer = false; box.classList.remove('sd-open'); paintBtn(box, last, 'drawer');
  }, true);
  // ＋ 붙이기 — 지금 화에
  async function addMenu(x, y) {
    const z = last && last.cur && S.zones[last.cur]; if (!z) { U.toast('붙일 화가 없어요 — 화를 먼저 만들어 주세요', 2600); return; }
    const r = await U.menu([{ header: `${Story.hwaName(z.id)} 곁에 붙이기` }, { id: 'piece', label: '조각글', svg: 'pen', hint: `메모 — ${M.ms()}에 넣기` }, { id: 'mood', label: '무드보드', icon: 'palette', hint: '그림 · 색 · 무늬' }, { id: 'kw', label: '키워드 보관함', icon: 'tag', hint: '분위기 · 써야 할 것' }, { id: 'chk', label: '체크리스트', icon: 'checks', hint: '할 일 · 순서 바꾸기' }, { id: 'quest', label: '퀘스트', icon: 'quest', hint: '기한 · 보상 · Lv' }, { id: 'snip', label: '메모 보드', icon: 'board', hint: '복붙 줄' }, { id: 'shots', label: '장면 묶음', icon: 'shots', hint: '여러 장 · PDF · 폴더 · zip' }, { id: 'book', label: '책', icon: 'bookw', hint: '사전 · 잡지 · 도감' }], x, y);
    if (r === 'shots' && typeof Shots !== 'undefined') Shots.create(z.id); else if (r === 'book' && typeof Book !== 'undefined') Book.add(z.id); else if (r) Story.attach(r, z.id);   // v9.0.1 · v9.9 책
  }
  // 곁의 그 카드를 보이게(서랍이면 열고) · edit = 조각글이면 바로 씀
  function show(id, edit) {
    const box = $('#st-inner .hwms'); if (box && effOf(box) === 'drawer' && !drawer) { drawer = true; box.classList.add('sd-open'); paintBtn(box, last, 'drawer'); }
    let n = 0; const go = () => {
      const c = $(`#st-inner .sd-w[data-wb="${CSS.escape(id)}"]`); if (!c) { if (n++ < 12) requestAnimationFrame(go); return; }
      const sc = c.closest('.sd-col'); if (sc && sc.scrollHeight > sc.clientHeight) { const r = c.getBoundingClientRect(), q = sc.getBoundingClientRect(); if (r.top < q.top || r.bottom > q.bottom) sc.scrollTop += r.top - q.top - 40; }
      else { const cv = $('#st-canvas'); if (cv) { const r = c.getBoundingClientRect(), q = cv.getBoundingClientRect(); if (r.top < q.top + 120 || r.top > q.bottom - 80) cv.scrollTop += r.top - q.top - 160; } }
      Canvas.select(id, false); Canvas.flash(c);
      if (edit && kindOf(S.items[id]) === 'piece') Docs.startText(id);
    };
    requestAnimationFrame(go);
  }

  /* ---------- 끌기 — 조각글을 종이에(파란 줄) · 바깥 카드는 자리 옮기기 ---------- */
  function wireDrag(e, head) {
    let s = null, down = null;
    head.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });
    U.drag(head, {
      skip: ev => !!ev.target.closest('button') || (ev.pointerType === 'touch' && !e.classList.contains('sd-fr')),
      onStart: mv => { s = dragStart(e, down || { x: mv.clientX, y: mv.clientY }); },
      onMove: mv => { if (s) dragMove(s, mv); },
      onEnd: () => { const d = s; s = null; if (d) dragEnd(d); }
    });
  }
  function dragStart(e, d0) {
    const box = e.closest('.hwms'), w = S.items[e.dataset.wb]; if (!box || !w) return null;
    const free = e.classList.contains('sd-fr'), piece = kindOf(w) === 'piece'; if (!free && !piece) return null;
    if (typeof Docs !== 'undefined' && Docs.textLive === w.id) Docs.stopText();
    const r = e.getBoundingClientRect();
    const s = { e, box, id: w.id, free, piece, gx: d0.x - r.left, gy: d0.y - r.top, ins: null, line: null, g: null };
    if (!free) { const g = e.cloneNode(true); g.classList.add('sd-lift'); g.classList.remove('sel'); g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; document.body.appendChild(g); s.g = g; e.classList.add('sd-src'); }
    else e.classList.add('moving');
    document.body.classList.add('vb-dragging');
    return s;
  }
  function dragMove(s, mv) {
    if (s.g) { s.g.style.left = (mv.clientX - s.gx) + 'px'; s.g.style.top = (mv.clientY - s.gy) + 'px'; }
    else { const br = $(':scope > .hwms-body', s.box).getBoundingClientRect(); s.e.style.left = Math.round(mv.clientX - s.gx - br.left) + 'px'; s.e.style.top = Math.round(mv.clientY - s.gy - br.top) + 'px'; }
    s.ins = s.piece ? insAt(s.box, mv.clientX, mv.clientY) : null;
    showIns(s);
    const cv = $('#st-canvas'); if (cv) { const q = cv.getBoundingClientRect(); if (mv.clientY < q.top + 50) cv.scrollTop -= 14; else if (mv.clientY > q.bottom - 40) cv.scrollTop += 14; }
  }
  async function dragEnd(s) {
    document.body.classList.remove('vb-dragging'); if (s.g) s.g.remove(); s.e.classList.remove('sd-src', 'moving'); if (s.line) s.line.remove();
    if (s.ins) { if (s.free) placeFree(s.box); await Story.insertPiece(s.id, { zid: s.ins.zid, ms: s.ins.ms, after: s.ins.after, at: 'block' }); return; }
    if (s.free) saveSp(s);
  }
  function saveSp(s) {
    const w = S.items[s.id]; if (!w) return; const body = $(':scope > .hwms-body', s.box); if (!body) return; const br = body.getBoundingClientRect();
    const sec = $(`.hwms-hwa[data-hz="${CSS.escape(w.zone)}"]`, s.box); if (!sec) { placeFree(s.box); return; }
    const pr = sec.closest('.hwms-paper').getBoundingClientRect(), sr = sec.getBoundingClientRect();
    const sp = { x: Math.round((parseFloat(s.e.style.left) || 0) - (pr.left - br.left)), y: Math.round((parseFloat(s.e.style.top) || 0) - (sr.top - br.top)) };
    if (w.sp && w.sp.x === sp.x && w.sp.y === sp.y) return;
    tx('곁 자리', put => put('items', w.id, Object.assign({}, S.items[w.id], { sp })), { quiet: true });
  }
  // 손 자리 → 넣을 자리 { zid, ms(원고 글 위젯 — 없으면 null = 새 종이), after(그 블록 뒤 · '^' 맨 앞 · null 끝), y(화 안의 줄 자리), sec }
  function insAt(box, cx, cy) {
    const hit = document.elementsFromPoint(cx, cy).find(x => x.closest && x.closest('.hwms-paper') && box.contains(x));
    const sec = hit && (hit.closest('.hwms-hwa') || null); if (!sec) return null;
    const zid = sec.dataset.hz, sr = sec.getBoundingClientRect(), pcs = $$('.hwms-pc[data-wb]', sec);
    if (!pcs.length) { const bl = $('.hwms-blank', sec), r = (bl || sec).getBoundingClientRect(); return { zid, ms: null, after: null, y: r.top - sr.top + 4, sec }; }
    const pc = pcs.find(p => cy <= p.getBoundingClientRect().bottom) || pcs[pcs.length - 1], host = $('.wbw-ed', pc), blks = host ? $$(':scope > .blk', host).filter(b => b.offsetHeight > 0) : [];
    const pr = pc.getBoundingClientRect();
    if (!blks.length) return { zid, ms: pc.dataset.wb, after: null, y: pr.bottom - sr.top + 2, sec };
    let prev = null;
    for (const b of blks) {
      const r = b.getBoundingClientRect();
      if (cy < r.top + r.height / 2) { const y = prev ? (prev.getBoundingClientRect().bottom + r.top) / 2 : r.top - 3; return { zid, ms: pc.dataset.wb, after: prev ? prev.dataset.id : '^', y: y - sr.top, sec }; }
      prev = b;
    }
    return { zid, ms: pc.dataset.wb, after: prev.dataset.id, y: prev.getBoundingClientRect().bottom + 3 - sr.top, sec };
  }
  function showIns(s) {
    if (!s.ins) { if (s.line) { s.line.remove(); s.line = null; } return; }
    if (!s.line) s.line = el('<div class="sd-ins" aria-hidden="true"><span>여기에 들어가요</span></div>');
    if (s.line.parentElement !== s.ins.sec) s.ins.sec.appendChild(s.line);
    s.line.style.top = Math.round(s.ins.y) + 'px';
  }

  /* ---------- 쓰던 자리(커서) — 원고 글을 고치는 동안 ---------- */
  let caret = null;   // { id, r }
  document.addEventListener('selectionchange', () => {
    const id = typeof Docs !== 'undefined' ? Docs.textLive : null; if (!id || typeof Story === 'undefined' || !Story.isMs(S.items[id])) return;
    const s = getSelection(); if (!s || !s.rangeCount) return; const r = s.getRangeAt(0), n = r.startContainer, e = n && (n.nodeType === 1 ? n : n.parentElement);
    const pc = e && e.closest ? e.closest('.hwms-pc') : null; if (pc && pc.dataset.wb === id && e.closest('.bt')) caret = { id, r: r.cloneRange() };
  });
  function caretNow() {
    const id = typeof Docs !== 'undefined' ? Docs.textLive : null; if (!caret || !id || caret.id !== id) return null;
    const n = caret.r.startContainer, e = n && (n.nodeType === 1 ? n : n.parentElement), bt = e && e.closest ? e.closest('.bt') : null;
    return bt && bt.isConnected && bt.closest(`.hwms-pc[data-wb="${CSS.escape(id)}"]`) ? { id, r: caret.r, bt } : null;
  }
  // 그 자리에 붙여 넣기(편집기의 붙여넣기 — 여러 줄은 문단으로 · 되돌리기는 편집기 것) → 넣었으면 원고 글 위젯 id
  function pasteAtCaret(text) {
    const c = caretNow(); if (!c) return null;
    try {
      c.bt.focus({ preventScroll: true }); const s = getSelection(); s.removeAllRanges(); s.addRange(c.r);
      const dt = new DataTransfer(); dt.setData('text/plain', text);
      const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
      c.bt.dispatchEvent(ev);
      return ev.defaultPrevented ? c.id : null;
    } catch (e) { return null; }
  }
  const canInsert = () => !!$('#st-inner .hwms') || !!caretNow();
  // 넣기 단추 · 메모 보드 줄 · 팔레트(.sd-keep)를 눌러도 글 칸의 커서가 그대로(초점이 옮겨 가지 않게)
  document.addEventListener('mousedown', ev => { const t = ev.target; if (t && t.closest && t.closest('.sd-keep') && !t.closest('input, textarea, [contenteditable="true"], .editing')) ev.preventDefault(); }, true);
  addEventListener('resize', U.debounce(() => { if ($('#st-inner .hwms')) scheduleRender(); }, 150));

  /* ---------- 창으로 띄우기(v8.3 — 작가 12/18 01:11 ‘무드보드는 창 크기를 더 키울 수 있으면 · 자유 조절이되 확대 축소나 이동에 그리드 스냅이 어느 정도 ·
       아예 팝업처럼 띄우는 방식도 좋음(고정되는 것도 있어야 함)’)
       무드보드 · 키워드 보관함 · 메모 보드를 화면 위 창으로 — 머리를 끌면 옮기기 · 오른쪽 아래 모서리를 끌면 크기(16px 칸에 딱딱 · 화면 가장자리에 붙음 · 끄는 동안 점 격자).
       띄운 창은 원고 · 화 보드에서 그 작품일 때 보임(작업대에서는 판의 그 위젯이 제자리) · 곁에는 ‘창으로 띄워 둠 · 제자리로’ 이름표만.
       자리 · 크기 = 이 기기(UI.flt { id: { x, y, w, h } }) · ×(또는 제자리로) = 곁으로 돌아감(위젯은 그대로). ---------- */
  const FG = 16, FMIN = { w: 240, h: 192 };
  const canFloat = w => !!w && !w.trashed && FLK.includes(kindOf(w));
  const fltOf = id => ((UI.flt || {})[id]) || null;
  const isFloat = id => !!fltOf(id) && canFloat(S.items[id]);
  const pageOfW = w => { const z = w && S.zones[w.zone], t = z && S.tabs[z.tab]; return t ? t.page : null; };
  let fz = 0;
  const snapF = v => Math.round(v / FG) * FG;
  function fitG(g) {   // 화면 안으로(머리는 늘 보이게)
    const w = Math.max(FMIN.w, Math.min(innerWidth - 16, g.w || 400)), h = Math.max(FMIN.h, Math.min(innerHeight - 16, g.h || 440));
    return { w, h, x: Math.max(8, Math.min(innerWidth - w - 8, g.x)), y: Math.max(8, Math.min(innerHeight - 56, g.y)) };
  }
  function magnet(v, lo, hi) { if (Math.abs(v - lo) < FG) return lo; if (Math.abs(v - hi) < FG) return hi; return v; }
  const fltView = () => { const v = M.storyLike() && typeof Story !== 'undefined' ? Story.curView() : null; return v === 'ms' || v === 'hwa' ? v : null; };
  function floatOpen(id) {
    const w = S.items[id]; if (!canFloat(w)) return;
    const here = fltView() && (Canvas.curPage() || {}).id === pageOfW(w);
    if (fltOf(id) && here) { floatFront(id); return; }
    const fresh = !fltOf(id);
    if (fresh) {
      const n = Object.keys(UI.flt || {}).length, W = snapF(Math.min(innerWidth - 48, w.kind === 'mood' ? 448 : w.kind === 'kw' ? 416 : w.kind === 'quest' ? 400 : 352)), H = snapF(Math.min(innerHeight - 128, w.kind === 'mood' ? 528 : 448));
      UI.flt = Object.assign({}, UI.flt || {}, { [id]: fitG({ x: snapF(innerWidth - W - 40 - (n % 6) * 32), y: snapF(112 + (n % 6) * 32), w: W, h: H }) }); saveUI();
    }
    if (here) App.render();
    else if (!(typeof Story !== 'undefined' && Story.msFor(id))) {   // 작업대 등에서 — 그 작품의 원고로(원고 화가 없으면 못 띄움)
      if (fresh) { const f = Object.assign({}, UI.flt || {}); delete f[id]; UI.flt = f; saveUI(); }
      U.toast(`창으로 띄우려면 ${M.ms()}(화)가 있어야 해요 — 탭을 [${M.ms()}]로 먼저 켜 주세요`, 3400); return;
    }
    requestAnimationFrame(() => { floatFront(id); const c = $(`#sd-flts .sd-w[data-wb="${CSS.escape(id)}"]`); if (c) Canvas.flash(c); });
    if (fresh) U.toast(`‘${short(Canvas.title(w), 16)}’ — 창으로 띄웠어요 · 머리를 끌면 옮기기 · 모서리를 끌면 크기`, 3200);
  }
  function floatClose(id) {
    if (!fltOf(id)) return; const f = Object.assign({}, UI.flt || {}); delete f[id]; UI.flt = f; saveUI();
    const c = $(`#sd-flts .sd-w[data-wb="${CSS.escape(id)}"]`); if (c) { if (typeof Docs !== 'undefined' && Docs.textLive === id) Docs.stopText(); c.remove(); }
    App.render();
  }
  function floatFront(id) { const c = $(`#sd-flts .sd-w[data-wb="${CSS.escape(id)}"]`); if (c) c.style.zIndex = String(62 + (++fz)); }
  function fltLayer() { let L = $('#sd-flts'); if (!L) { L = el('<div id="sd-flts" aria-label="띄운 창"></div>'); document.body.appendChild(L); } return L; }
  // App.render 끝에서 — 이야기존의 원고 · 화 보드에서 지금 작품의 띄운 창들
  function floats() {
    const page = fltView() ? Canvas.curPage() : null, L = page || $('#sd-flts') ? fltLayer() : null; if (!L) return;
    const ids = page ? Object.keys(UI.flt || {}).filter(id => { const w = S.items[id]; return canFloat(w) && !w.hidden && pageOfW(w) === page.id; }) : [];
    $$(':scope > .sd-w', L).forEach(c => { if (!ids.includes(c.dataset.wb)) { if (typeof Docs !== 'undefined' && Docs.textLive === c.dataset.wb) Docs.stopText(); c.remove(); } });
    ids.forEach(id => {
      const w = S.items[id]; let c = $(`:scope > .sd-w[data-wb="${CSS.escape(id)}"]`, L);
      if (!c) { c = card(w, false); if (!c) return; c.classList.add('sd-flt'); fltChrome(c); L.appendChild(c); c.style.zIndex = String(62 + (++fz)); }
      const g = fitG(fltOf(id)); c.style.left = g.x + 'px'; c.style.top = g.y + 'px'; c.style.width = g.w + 'px'; c.style.height = g.h + 'px';
      paintCard(c, w);
    });
    L.hidden = !ids.length;
  }
  function fltChrome(c) {
    const h = $('.sd-h', c), fo = $('.sd-fo', h); if (fo) fo.remove();
    const pop = $('.sd-pop', h); if (pop) pop.remove();
    h.appendChild(el(`<button type="button" class="sd-x" data-tip="창 닫기" data-tip2="곁(제자리)으로 돌아가요" aria-label="창 닫기 — 곁(제자리)으로">${ic('x')}</button>`));
    c.appendChild(el('<i class="flt-rz" aria-hidden="true"></i>'));
    c.addEventListener('pointerdown', () => floatFront(c.dataset.wb), true);
    const grid = on => { let g = $('#sd-fltgrid'); if (on && !g) { g = el('<div id="sd-fltgrid" aria-hidden="true"></div>'); document.body.appendChild(g); } if (g) g.classList.toggle('on', !!on); };
    const geo = () => ({ x: parseFloat(c.style.left) || 0, y: parseFloat(c.style.top) || 0, w: c.offsetWidth, h: c.offsetHeight });
    const save = () => { const id = c.dataset.wb; if (!fltOf(id)) return; UI.flt = Object.assign({}, UI.flt || {}, { [id]: geo() }); saveUI(); };
    let down = null, s = null;
    h.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });
    U.drag(h, {
      skip: ev => !!ev.target.closest('button'),
      onStart: mv => { s = Object.assign(geo(), { d: down || { x: mv.clientX, y: mv.clientY } }); c.classList.add('moving'); grid(true); document.body.classList.add('vb-dragging'); },
      onMove: mv => { if (!s) return; let x = snapF(s.x + mv.clientX - s.d.x), y = snapF(s.y + mv.clientY - s.d.y); x = magnet(x, 8, innerWidth - s.w - 8); y = magnet(y, 8, innerHeight - s.h - 8); const g = fitG({ x, y, w: s.w, h: s.h }); c.style.left = g.x + 'px'; c.style.top = g.y + 'px'; },
      onEnd: () => { if (!s) return; s = null; c.classList.remove('moving'); grid(false); document.body.classList.remove('vb-dragging'); save(); }
    });
    const rz = $('.flt-rz', c); let r0 = null, rd = null;
    rz.addEventListener('pointerdown', ev => { rd = { x: ev.clientX, y: ev.clientY }; ev.stopPropagation(); });
    U.drag(rz, {
      onStart: mv => { r0 = Object.assign(geo(), { d: rd || { x: mv.clientX, y: mv.clientY } }); c.classList.add('sizing'); grid(true); document.body.classList.add('vb-dragging'); },
      onMove: mv => { if (!r0) return; let w = snapF(r0.w + mv.clientX - r0.d.x), hh = snapF(r0.h + mv.clientY - r0.d.y); w = magnet(r0.x + w, 0, innerWidth - 8) - r0.x; hh = magnet(r0.y + hh, 0, innerHeight - 8) - r0.y; const g = fitG({ x: r0.x, y: r0.y, w, h: hh }); c.style.width = g.w + 'px'; c.style.height = g.h + 'px'; },
      onEnd: () => { if (!r0) return; r0 = null; c.classList.remove('sizing'); grid(false); document.body.classList.remove('vb-dragging'); save(); }
    });
  }
  addEventListener('resize', U.debounce(() => { if ($('#sd-flts .sd-w')) floats(); }, 120));

  /* ---------- 작업대의 위젯 머리(story.js dress가 부름) — 글자 수 · 칸 · 줄 · 핀(무드보드 · 메모 보드) · 넣음 표 ---------- */
  function dressDesk(e, w) {
    const k = kindOf(w), h = $(':scope > .wbw-h', e); if (!h) return;
    let n = $('.sd-n', h); const want = !!k;
    if (want && !n) { n = el('<span class="sd-n"></span>'); const x = $('.wbw-x', h); if (x) x.before(n); else h.appendChild(n); }
    else if (!want && n) { n.remove(); n = null; }
    if (n) { const s = countText(w); if (n.textContent !== s) n.textContent = s; }
    let u = $('.sd-u', h); const us = k === 'piece' && w.used ? `✓ ${usedText(w)}` : '';
    if (us && !u) { u = el(`<span class="sd-u" title="${M.ms()}에 넣은 조각글"></span>`); n.before(u); } else if (!us && u) { u.remove(); u = null; }
    if (u && u.textContent !== us) u.textContent = us;
    let p = $('.sd-pn', h); const pw = M.storyLike() && (k === 'mood' || k === 'snip' || k === 'kw' || k === 'chk' || k === 'quest' || k === 'shots' || k === 'book' || (k === 'piece' && !!w.pin));   // v8.3 핀(원고의 곁)은 이야기존에서만 — 영상함 · 스크랩존의 체크리스트 · 퀘스트에는 없음
    if (pw && !p) { p = el(`<button type="button" class="sd-pn fbtn">${ic('pin')}</button>`); p.addEventListener('pointerdown', ev => ev.stopPropagation()); p.addEventListener('click', ev => { ev.stopPropagation(); togglePin(e.dataset.wb); }); const x = $('.wbw-x', h); if (x) x.before(p); else h.appendChild(p); }
    else if (!pw && p) { p.remove(); p = null; }
    if (p) { const on = !!w.pin; p.classList.toggle('on', on); p.setAttribute('aria-pressed', String(on)); p.title = on ? '작품 내내 곁에 — 누르면 이 화 곁에만' : `${M.ms()}의 곁 — 이 화에만 · 누르면 작품 내내(모든 화)`; p.setAttribute('aria-label', p.title); }
  }

  return { kindOf, isSide, KN, icOf, countText, hereOf, pinsOf, togglePin, pinItem, toggleFold, copy, pidOf, setPid, pagesHtml, addPage, wirePages, card, paintCard,
    render, follow, placeFree, btn, modeMenu, addMenu, show, insAt, pasteAtCaret, canInsert, dressDesk, canFloat, isFloat, floatOpen, floatClose, floatFront, floats, FG,
    get mode() { return modeOf(); }, get drawer() { return drawer; } };
})();
