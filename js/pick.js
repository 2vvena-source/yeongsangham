/* ============================================================
   pick.js · v4.8 판에서 여러 개 고르기(작가 12/10 14:44 ‘잘못해서 재생목록을 가져와버릴 때가 있어 — 다중선택 후 지우기가 가능했으면 · PC · 폰 둘 다’)
     PC에서 재생목록 링크를 Ctrl+V 하면 영상 위젯이 판에 바로 놓이므로(v2.3) 판에서도 여러 개를 골라 한 번에 지운다. 상자의 고르기는 box.js.
     시작: 위젯 우클릭(폰은 길게) › ‘여러 개 고르기’ · 레이어 창 머리의 ☑ · PC는 Shift+위젯 누르기.
     고르는 동안: 위젯(판) · 위젯 줄(레이어 창 — Shift+누르기 = 사이의 줄도)을 누르면 고르고 다시 누르면 풂 — 끌기 · 열기 · 메모 쓰기 · 메뉴는 쉼(위젯 안쪽은 눌리지 않게: vbox.css).
       고른 것은 테 + 채운 동그라미. 아래 막대(작가 앱 아래 막대 .bselbar 그대로): ‘n개 고름’ · [이 구역 전부] · [같이 놓은 n개](그것과 한꺼번에 놓인 것 — 재생목록) · [지우기] · [끝].
     지우기 = 레이어 창 휴지통과 같은 지우기를 한 번에(타래는 안의 장도) · 되돌리기 한 번(알림 6초 · Ctrl+Z). Delete = 지우기 · Esc = 끝.
     고르기는 지금 보는 판에서만: 소분류 · 탭(탭 보기) · 보기 · 분야가 바뀌거나 안내를 열면 끝남. ‘전체’ 보기에는 위젯이 없어 시작하지 않음. 닫아 둔 위젯은 레이어 창 줄에서 고름.
   ============================================================ */
const Pick = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const GAP = 2000;   // 같이 놓은 것 = 만든 때가 이 안에서 줄줄이 이어진 위젯(재생목록 · 꾸러미는 한 번에 놓여 몇 ms 차이)
  let P = null;       // 고르는 중이면 { ids: Set, last: 마지막에 고른 것, ctx: 시작한 판 }
  let shiftDown = null;
  const wNow = id => { const w = S.items[id]; return w && w.kind && w.zone && !w.trashed ? w : null; };
  const ctxNow = () => [M.space(), UI.page || '', Canvas.view(), Canvas.view() === 'tab' ? (UI.tab || '') : ''].join('|');
  const busy = () => !!document.querySelector('.dlg, body > .menu, .pick, .spk, .vb-doc, .backdrop, .lightbox, .vb-lb');

  function start(id) {
    if (UI.guide || UI.tl) { U.toast(`${UI.guide ? '안내 화면' : '타임라인'}에는 고를 것이 없어요 — 소분류를 열고 해 주세요`, 2800); return false; }
    if (Canvas.view() === 'all') { U.toast('‘전체’ 보기에서는 고를 수 없어요 — ‘탭’이나 ‘이어보기’에서 해 주세요', 3200); return false; }
    if (!Canvas.curPage()) return false;
    if (!P) {
      const a = document.activeElement; if (a && a !== document.body && a.blur && a.closest && a.closest('#st-inner')) a.blur();   // 쓰던 메모는 저장하고
      if (typeof Docs !== 'undefined' && Docs.textLive && Docs.stopText) Docs.stopText();                                           // 쓰던 글 위젯도
      Canvas.select(null, false);
      P = { ids: new Set(), last: null, ctx: ctxNow() };
    }
    if (id && wNow(id)) { P.ids.add(id); P.last = id; }
    paint(); return true;
  }
  function stop() { if (!P) return; P = null; paint(); }
  const rowOrder = () => $$('#wbl .wbl-list .wbl-r[data-k="w"]').map(r => r.dataset.id);
  function toggle(id, range) {
    if (!P || !wNow(id)) return;
    if (range && P.last && P.last !== id) {   // 레이어 창에서 Shift+누르기 — 마지막에 고른 줄부터 이 줄까지
      const o = rowOrder(), a = o.indexOf(P.last), b = o.indexOf(id);
      if (a >= 0 && b >= 0) { o.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(x => P.ids.add(x)); P.last = id; paint(); return; }
    }
    if (P.ids.has(id)) { P.ids.delete(id); if (P.last === id) P.last = null; } else { P.ids.add(id); P.last = id; }
    paint();
  }
  // 그것과 한꺼번에 놓인 위젯들(같은 구역 · 만든 때가 GAP 안에서 이어진 것)
  function batchOf(id) {
    const w = wNow(id); if (!w) return []; if (!w.createdAt) return [id];
    const ws = M.itemsOf(w.zone).filter(x => x.createdAt).sort((a, b) => a.createdAt - b.createdAt), i = ws.findIndex(x => x.id === id); if (i < 0) return [id];
    let a = i, b = i; const near = (x, y) => Math.abs(x.createdAt - y.createdAt) <= GAP;
    while (a > 0 && near(ws[a - 1], ws[a])) a--; while (b < ws.length - 1 && near(ws[b], ws[b + 1])) b++;
    return ws.slice(a, b + 1).map(x => x.id);
  }
  const zoneIds = () => { const z = Canvas.curZone(); return z ? M.itemsOf(z.id).filter(w => !w.hidden).map(w => w.id) : []; };   // 지금 구역에 보이는 위젯
  function all() { if (!P) return; const ids = zoneIds(); if (!ids.length) return; if (ids.every(x => P.ids.has(x))) { ids.forEach(x => P.ids.delete(x)); if (P.last && !P.ids.has(P.last)) P.last = null; } else ids.forEach(x => P.ids.add(x)); paint(); }
  function batch() { if (!P || !P.last) return; batchOf(P.last).forEach(x => P.ids.add(x)); paint(); }
  function remove() {
    if (!P) return; const ids = [...P.ids].filter(wNow); if (!ids.length) return;
    const one = ids.length === 1 ? Canvas.title(wNow(ids[0])) : '';
    const r = Canvas.removeWidgets(ids); P = null; paint();
    if (!r) return;
    U.toast((r.n === 1 ? `‘${one}’${eulOf(one)} 지웠어요` : `위젯 ${r.n}개를 지웠어요`) + (r.pages ? ` — 타래 안의 ${r.pages}장도` : ''), 6000, { label: '되돌리기', fn: undo });
  }

  /* ---------- 표시 — 고른 것(판 위젯 · 레이어 창 줄) · 아래 막대 ---------- */
  const elsOf = id => $$(`#st-inner .wbw[data-wb="${CSS.escape(id)}"], #wbl .wbl-r[data-k="w"][data-id="${CSS.escape(id)}"]`);
  function mark() {
    const on = !!P;
    document.body.classList.toggle('vb-picking', on);
    const lb = $('#wbl [data-pick]'); if (lb) lb.setAttribute('aria-pressed', on ? 'true' : 'false');
    $$('#st-inner .wbw.vb-pk, #wbl .wbl-r.vb-pk').forEach(e => { if (!on || !P.ids.has(e.dataset.wb || e.dataset.id)) e.classList.remove('vb-pk'); });
    if (on) P.ids.forEach(id => elsOf(id).forEach(e => e.classList.add('vb-pk')));
  }
  function place(b) { const cv = $('#st-canvas'), r = cv && cv.getBoundingClientRect(); b.style.left = (r && r.width ? r.left + r.width / 2 : innerWidth / 2) + 'px'; }
  function bar() {
    let b = $('#vb-pickbar');
    if (!P) { if (b) b.remove(); return; }
    if (!b) {
      b = el('<div class="bselbar vb-pickbar" id="vb-pickbar" role="toolbar" aria-label="여러 개 고르기"></div>'); document.body.appendChild(b);
      b.addEventListener('pointerdown', e => e.preventDefault());
      b.addEventListener('click', e => { const t = e.target.closest('button[data-a]'); if (!t || t.disabled) return; const a = t.dataset.a; if (a === 'x') stop(); else if (a === 'all') all(); else if (a === 'batch') batch(); else if (a === 'rm') remove(); });
    }
    const n = P.ids.size, z = Canvas.curZone(), zi = zoneIds(), full = zi.length > 0 && zi.every(x => P.ids.has(x));
    const bt = P.last && P.ids.has(P.last) ? batchOf(P.last) : [], more = bt.filter(x => !P.ids.has(x)).length;
    const html = `<span class="vb-clipic">${ic('picks')}</span><b class="cnt" aria-live="polite">${n ? `${n}개 고름` : '지울 것을 눌러 고르세요'}</b><i class="sep"></i>`
      + `<button type="button" data-a="all"${zi.length ? '' : ' disabled'} title="${z ? esc(`‘${z.name}’ 구역에 보이는 위젯 전부`) : '구역이 없어요'}"><span>${full ? '전부 풀기' : '<i class="vb-pkw">이 구역 </i>전부'}</span></button>`
      + (bt.length >= 2 && more ? `<button type="button" data-a="batch" title="이것과 한꺼번에 놓인 것(재생목록 등)을 모두 골라요"><span>같이 놓은 ${bt.length}개</span></button>` : '')
      + `<i class="sep"></i><button type="button" class="danger" data-a="rm"${n ? '' : ' disabled'} title="고른 것 지우기(Delete) — 휴지통에 30일 · 되돌리기 있음">${ic('trash')}<span>지우기</span></button>`
      + `<button type="button" data-a="x" title="고르기 끝내기(Esc)">${ic('x')}<span>끝</span></button>`;
    if (b._h !== html) { b.innerHTML = html; b._h = html; }
    place(b);
  }
  function paint() { mark(); bar(); }
  addEventListener('resize', () => { const b = $('#vb-pickbar'); if (b) place(b); });
  // 판 · 레이어 창을 다시 그린 뒤(canvas.js render · layers.js render) — 판이 바뀌었으면 끝 · 지워진 것은 고른 것에서 빠짐 · 표시 다시
  function sync() {
    if (!P) { if (document.body.classList.contains('vb-picking') || $('#vb-pickbar')) paint(); return; }
    if (UI.guide || UI.tl || P.ctx !== ctxNow()) { P = null; paint(); return; }
    [...P.ids].forEach(id => { if (!wNow(id)) P.ids.delete(id); }); if (P.last && !P.ids.has(P.last)) P.last = null;
    paint();
  }

  /* ---------- 판에서 누르기 — 고르는 동안 위젯은 ‘고르기’만(끌기 · 열기 · 쓰기 · 메뉴는 쉼) · 평소에는 Shift+누르기(마우스)로 시작 ---------- */
  const widOf = t => { const e = t && t.closest ? t.closest('.wbw[data-wb]') : null; return e && e.closest('#st-inner') ? e : null; };
  // 문서에서 먼저 듣는다(capture) — 앱이 뜰 때 화면 틀을 다시 짜므로(#st-inner가 새로 생김) 그 요소에 직접 달지 않음
  document.addEventListener('pointerdown', ev => {
    const e = widOf(ev.target); if (!e) { shiftDown = null; return; }
    if (!P) {
      shiftDown = null;
      if (!ev.shiftKey || ev.ctrlKey || ev.metaKey || ev.altKey || ev.pointerType !== 'mouse' || ev.button !== 0 || e.classList.contains('editing') || busy() || UI.guide || UI.tl) return;   // 글을 쓰는 중의 Shift+누르기는 글 고르기 그대로
      ev.preventDefault(); ev.stopPropagation(); shiftDown = e.dataset.wb; return;
    }
    ev.stopPropagation(); if (ev.pointerType === 'mouse') ev.preventDefault();   // 손가락은 막지 않음(판 굴리기)
  }, true);
  document.addEventListener('click', ev => {
    const e = widOf(ev.target);
    if (!P) { const id = shiftDown; shiftDown = null; if (id && e && e.dataset.wb === id) { ev.preventDefault(); ev.stopPropagation(); start(id); } return; }
    if (!e) return;
    ev.preventDefault(); ev.stopPropagation(); toggle(e.dataset.wb, false);
  }, true);
  ['dblclick', 'contextmenu', 'auxclick'].forEach(k => document.addEventListener(k, ev => { if (!P || !widOf(ev.target)) return; ev.preventDefault(); ev.stopPropagation(); }, true));
  document.addEventListener('keydown', ev => {
    if (!P || ev.defaultPrevented) return;
    const t = ev.target; if ((t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '') || (t.closest && t.closest('#vw .vw-memo')))) || busy()) return;   // v4.11 보기 창의 메모(편집기에서 블록째 고른 때의 Delete · Esc도)는 그쪽 것
    if (ev.key === 'Escape') { ev.preventDefault(); stop(); }
    else if (ev.key === 'Delete' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); if (P.ids.size) remove(); }
  }, true);

  return { start, stop, toggle, sync, get on() { return !!P; }, has: id => !!P && P.ids.has(id), count: () => (P ? P.ids.size : 0) };
})();
