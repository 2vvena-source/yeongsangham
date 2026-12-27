/* ============================================================
   pick.js · 판에서 여러 개 고르기
   v4.8 고르기 모드(작가 12/10 14:44 ‘잘못해서 재생목록을 가져와버릴 때가 있어 — 다중선택 후 지우기가 가능했으면 · PC · 폰 둘 다’)
   v6.2 네모로 고르기 · Shift · Ctrl(작가 12/13 12:01 ‘드래그 효과(색깔 있는 네모 — 윈도우 바탕화면의 드래그로 다중선택) · Shift+선택 · Ctrl+선택 등 캔버스에서 자주 쓰이는 기능’
        · 12:02 ‘스킬트리 앱 사이트(본앱)의 기능처럼 드래그 색은 포인트 색상으로’) — 본앱(작법 스킬북) stage.js ‘네모로 고르기 · 여러 개 고르기 · 함께 옮기기’ 그대로.
     두 가지 고르기(고른 것은 하나 — P.ids):
       평소 고르기(작업대): 빈 곳을 끌면 포인트 색 네모(작가 .marq) — 네모에 걸친 위젯이 골라짐(윈도우 폴더처럼 · 그룹 상자 안은 보이는 위젯만) ·
         Shift · Ctrl(⌘)을 누른 채 끌면 지금 고른 것에 더함 · Shift · Ctrl+위젯 누르기 = 하나씩 고르고 풂(먼저 눌러 둔 위젯도 함께) · 빈 곳을 한 번 누르면 풀림 · Esc.
         고른 위젯도 그대로 쓰임(그냥 누르면 그것 하나만 고름 · 쓰기 · 열기). 고른 것의 이름 줄을 끌면 고른 것 전부가 서로의 자리를 지킨 채 함께(손 옆 이름표 · 놓일 자리 점선 —
         본앱 함께 옮기기): 위젯마다 이름 줄이 놓이는 곳으로 — 펴진 그룹 상자 위면 그 상자 안 · 아니면 그 높이의 구역 띠(그룹에서는 나옴) · 되돌리기 한 번.
       고르기 모드(v4.8 그대로 — 위젯 메뉴 ‘여러 개 고르기’ · 레이어 창 ☑ · 폰): 누르면 고르고 다시 누르면 풂 · 끌기 · 열기 · 쓰기 · 메뉴는 쉼(손가락으로 잘못 열지 않게).
     아래 막대(작가 .bselbar · 본앱 ‘고른 문서 막대’): ‘n개 고름’ · [이 구역 전부] · [같이 놓은 n개] · [그룹으로 묶기] · [다른 구역으로] · (손가락) [네모로 고르기] · [지우기] · [끝].
     자판(글을 쓰는 중 · 창 · 메뉴에서는 그 키 그대로): Esc = 풀기 · Delete(Backspace) = 지우기(휴지통 30일 · 되돌리기 한 번) · Ctrl+A = 이 구역 전부 · Ctrl+G = 그룹으로 묶기 ·
       ← ↑ → ↓ = 고른 것(하나만 눌러 둔 위젯 · 그룹도) 8px씩 · Shift+방향키 = 40px씩(잇달아 누르면 되돌리기 한 번).
     네모 · 고른 위젯의 테는 앱 포인트 색(톱니 › 포인트 색 — A 남색 · B 테라코타 · C 초록, app.js — 본앱 v0.29 ‘네모와 고른 카드는 앱 포인트 색’).
     고르기는 지금 보는 판에서만: 소분류 · 탭(탭 보기) · 보기 · 분야가 바뀌거나 안내 · 타임라인을 열면 끝. ‘전체’ 보기에서는 안 됨 · 보드(v6.1)는 고르기 모드만(네모 · Shift · 함께 옮기기는 작업대).
   ============================================================ */
const Pick = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const GAP = 2000;   // 같이 놓은 것 = 만든 때가 이 안에서 줄줄이 이어진 위젯(재생목록 · 꾸러미는 한 번에 놓여 몇 ms 차이)
  const GRID = 8;
  let P = null;        // 고른 것이 있으면 { ids: Set, last: 마지막에 고른 것, ctx: 고른 판, modal: 고르기 모드(v4.8) }
  let modDown = null;  // 평소 Shift · Ctrl+누른 위젯(떼면 고름)
  let band = null, bandArm = false, bandRaf = 0;   // 네모로 고르기
  let D = null;        // 함께 옮기기
  let lastNudge = null;
  const wNow = id => { const w = S.items[id]; return w && w.kind && w.zone && !w.trashed ? w : null; };
  const ctxNow = () => [M.space(), UI.page || '', Canvas.view(), Canvas.view() === 'tab' ? (UI.tab || '') : ''].join('|');
  const busy = () => !!document.querySelector('.dlg, body > .menu, .pick, .spk, .vb-doc, .backdrop, .lightbox, .vb-lb');
  const boardOn = () => typeof Board !== 'undefined' && Board.on();
  const deskOn = () => !UI.guide && !UI.tl && Canvas.view() !== 'all' && !boardOn() && !!Canvas.curPage();
  const coarse = () => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };
  const typing = t => !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '') || (t.closest && t.closest('#vw .vw-memo, .vb-doc, .edoc'))));
  const short = (t, n = 22) => { t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  const shown = id => { const e = Canvas.elOf(id); return e && e.getClientRects().length ? e : null; };

  /* ---------- 고르기 · 풀기 ---------- */
  function hush() {   // 쓰던 메모 · 글 위젯은 저장하고
    const a = document.activeElement; if (a && a !== document.body && a.blur && a.closest && a.closest('#st-inner')) a.blur();
    if (typeof Docs !== 'undefined' && Docs.textLive && Docs.stopText) Docs.stopText();
  }
  function begin(modal) {
    if (!P) { hush(); Canvas.select(null, false); P = { ids: new Set(), last: null, ctx: ctxNow(), modal: !!modal }; }
    else if (modal) P.modal = true;
  }
  // 고르기 모드(v4.8) — 위젯 메뉴 ‘여러 개 고르기’ · 레이어 창 ☑ (평소 고른 것이 있으면 그대로 이어서)
  function start(id) {
    if (UI.guide || UI.tl) { U.toast(`${UI.guide ? '안내 화면' : '타임라인'}에는 고를 것이 없어요 — 소분류를 열고 해 주세요`, 2800); return false; }
    if (Canvas.view() === 'all') { U.toast('‘전체’ 보기에서는 고를 수 없어요 — ‘탭’이나 ‘이어보기’에서 해 주세요', 3200); return false; }
    if (!Canvas.curPage()) return false;
    begin(true);
    if (id && wNow(id)) { P.ids.add(id); P.last = id; }
    paint(); return true;
  }
  function stop() { if (!P && !bandArm) return; P = null; if (bandArm) disarm(); paint(); }
  const rowOrder = () => $$('#wbl .wbl-list .wbl-r[data-k="w"]').map(r => r.dataset.id);
  function toggle(id, range) {
    if (!wNow(id)) return;
    if (!P) begin(false);
    if (range && P.last && P.last !== id) {   // 레이어 창에서 Shift+누르기 — 마지막에 고른 줄부터 이 줄까지
      const o = rowOrder(), a = o.indexOf(P.last), b = o.indexOf(id);
      if (a >= 0 && b >= 0) { o.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(x => P.ids.add(x)); P.last = id; paint(); return; }
    }
    if (P.ids.has(id)) { P.ids.delete(id); if (P.last === id) P.last = null; } else { P.ids.add(id); P.last = id; }
    if (!P.modal && !P.ids.size) P = null;
    paint();
  }
  // 평소 Shift · Ctrl+위젯 누르기 — 먼저 눌러 둔 위젯(V.sel)도 함께(윈도우 · 본앱처럼)
  function add(id) {
    const prev = Canvas.V.sel;
    if (!P) { begin(false); if (prev && prev !== id && wNow(prev) && shown(prev)) { P.ids.add(prev); P.last = prev; } }
    toggle(id, false);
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
  function all() {
    const ids = zoneIds(); if (!ids.length) return;
    if (!P) begin(false);
    if (ids.every(x => P.ids.has(x))) { ids.forEach(x => P.ids.delete(x)); if (P.last && !P.ids.has(P.last)) P.last = null; if (!P.modal && !P.ids.size) P = null; }
    else { ids.forEach(x => P.ids.add(x)); P.last = ids[ids.length - 1]; }
    paint();
  }
  function batch() { if (!P || !P.last) return; batchOf(P.last).forEach(x => P.ids.add(x)); paint(); }
  function remove() {
    if (!P) return; const ids = [...P.ids].filter(wNow); if (!ids.length) return;
    const one = ids.length === 1 ? Canvas.title(wNow(ids[0])) : '';
    const r = Canvas.removeWidgets(ids); P = null; paint();
    if (!r) return;
    U.toast((r.n === 1 ? `‘${one}’${eulOf(one)} 지웠어요` : `위젯 ${r.n}개를 지웠어요`) + (r.pages ? ` — 타래 안의 ${r.pages}장도` : ''), 6000, { label: '되돌리기', fn: undo });
  }
  const liveIds = () => (P ? [...P.ids].filter(wNow) : []);
  async function wrap(ids) {
    const list = (ids || liveIds()).filter(id => wNow(id) && shown(id)); if (!list.length) { U.toast('보이는 위젯을 먼저 골라 주세요', 2600); return; }
    const gid = await Groups.wrap(list); if (gid) { P = null; paint(); }
  }
  // 다른 구역으로(옮기기 창 — 본앱 ‘고른 N개를 다른 칸 · 구역으로…’) — 고른 구역의 빈 자리로 차례대로 · 그룹에서는 나옴 · 되돌리기 한 번
  async function moveTo() {
    const ids = liveIds(); if (!ids.length || typeof MovePick === 'undefined') return;
    const w0 = wNow(ids[0]);
    const r = await MovePick.open({ title: ids.length > 1 ? `고른 ${ids.length}개 옮기기` : `‘${short(Canvas.title(w0), 24)}’ 옮기기`, from: w0.zone, w: w0 });
    if (!r || !S.zones[r.zone]) return;
    const ws = ids.map(wNow).filter(w => w && !(w.zone === r.zone && !M.liveGroup(w)));   // 이미 그 구역 판에 바로 있는 것은 그대로
    if (!ws.length) { U.toast('고른 것은 이미 그 구역에 있어요', 2400); return; }
    const extra = [], top = M.topZ(r.zone);
    tx(null, put => ws.forEach((w, i) => {
      const p = Canvas.freeSpot(r.zone, w.w || 300, w.h || 180, extra); extra.push({ x: p.x, y: p.y, w: w.w || 300, h: w.h || 180 });
      const nw = Object.assign({}, w, { zone: r.zone, x: p.x, y: p.y, z: top + 1 + i }); delete nw.group; if (typeof Story !== 'undefined') Story.onPlace(nw, r.zone); put('items', w.id, nw);
    }), { quiet: true });
    P = null; paint();
    const z = S.zones[r.zone], tb = S.tabs[z.tab];
    U.toast(`${ws.length === 1 ? `‘${short(Canvas.title(ws[0]), 18)}’` : `${ws.length}개`} → ${tb ? tb.name + ' › ' : ''}${z.name}의 빈 자리로`, 8000, [{ label: '가서 보기', fn: () => Canvas.goTo(ws[0].id) }, { label: '되돌리기', fn: undo }]);
  }
  // 고른 위젯 메뉴(둘 이상 고른 채 그중 하나를 우클릭 · 길게 — 본앱 ‘고른 N개를 …’)
  async function menu(id, x, y) {
    if (!P) return; const n = P.ids.size;
    const r = await U.menu([{ header: `고른 위젯 ${n}개` }, { id: 'wrap', label: '그룹으로 묶기', icon: 'frame', hint: 'Ctrl+G' }, { id: 'move', label: '다른 구역으로…', icon: 'move' }, 'sep', { id: 'rm', label: `${n}개 지우기`, icon: 'trash', hint: 'Delete', danger: true }, { id: 'x', label: '고르기 풀기', icon: 'x', hint: 'Esc' }], x, y);
    if (r === 'wrap') wrap(); else if (r === 'move') moveTo(); else if (r === 'rm') remove(); else if (r === 'x') stop();
  }

  /* ---------- 방향키로 조금씩(고른 것 · 하나만 눌러 둔 위젯 · 그룹) ---------- */
  function nudge(dx, dy) {
    const ids = P ? liveIds().filter(shown) : [];
    const sel = Canvas.V.sel, g = !P && sel && S.groups[sel] && !S.groups[sel].hidden && Groups.elOf(sel) ? S.groups[sel] : null;
    const list = ids.length ? ids : (!P && sel && wNow(sel) && shown(sel) ? [sel] : []);
    if (!list.length && !g) return false;
    const next = () => {
      const out = [], grow = {};
      list.forEach(id => {
        const w = wNow(id), nx = Math.max(0, (w.x || 0) + dx), ny = Math.max(0, (w.y || 0) + dy), lg = M.liveGroup(w);
        out.push(['items', id, Object.assign({}, w, { x: nx, y: ny })]);
        if (lg) { const gg = S.groups[lg.id], sz = grow[lg.id] || { w: gg.w || Groups.F.minW, h: gg.h || Groups.F.minH }, need = Groups.fitGroup(Object.assign({}, gg, sz), nx, ny, w.w || 300, w.h || 180); grow[lg.id] = { w: Math.max(sz.w, need.w), h: Math.max(sz.h, need.h) }; }   // 그룹 안의 것은 상자가 따라 커짐(끌 때와 같이)
      });
      Object.keys(grow).forEach(gid => { const gg = S.groups[gid]; if (grow[gid].w !== (gg.w || 0) || grow[gid].h !== (gg.h || 0)) out.push(['groups', gid, Object.assign({}, gg, grow[gid])]); });
      if (g) { const gg = S.groups[g.id]; out.push(['groups', g.id, Object.assign({}, gg, { x: Math.max(0, (gg.x || 0) + dx), y: Math.max(Groups.TOP, (gg.y || 0) + dy) })]); }
      return out;
    };
    const sig = list.join(',') + '|' + (g ? g.id : ''), top = Undo.stack[Undo.stack.length - 1];
    if (lastNudge && lastNudge.sig === sig && Date.now() - lastNudge.at < 900 && top && top === lastNudge.entry) {   // 잇달아 누르면 되돌리기 한 번(처음 자리로)
      const ch = lastNudge.entry.changes;
      next().forEach(([c, id, b]) => { if (!ch.some(x => x.coll === c && x.id === id)) ch.push({ coll: c, id, prev: jcopy(S[c][id]) }); Store.write(c, id, Object.assign({ id }, b)); });   // 뒤에 처음 바뀌는 것(커지는 상자)도 같은 되돌리기에
      scheduleRender(); lastNudge.at = Date.now(); return true;
    }
    tx(null, put => next().forEach(([c, id, b]) => put(c, id, b)), { quiet: true });
    lastNudge = { sig, at: Date.now(), entry: Undo.stack[Undo.stack.length - 1] };
    return true;
  }

  /* ---------- 네모로 고르기(본앱 v0.24 — 윈도우 폴더처럼) ---------- */
  // 빈 곳에서 끌면 네모 · 네모에 걸친 위젯이 골라짐 · Shift · Ctrl을 누른 채면 더함 · 빈 곳을 한 번 누르면 풀림 · 끝에 닿으면 판을 굴림.
  // 손가락은 막대의 ‘네모로 고르기’를 켰을 때 한 번(그동안 손가락 판 굴리기를 멈춤 — 작가 .canvas.banding).
  // 그룹 상자 안쪽 빈 곳도 바탕(본앱 v0.30 — 이름 줄 · 손잡이는 아님).
  const BLOCK = '.hw, .hwms, .wbw, .fhead, .rh, .fmore, .fzoom, .lab, .carhead, .wbnav, .vb-tsh, .vb-tsempty, button, a, input, textarea, select, [contenteditable="true"], .wbin, .vb-all, .wbgrid, .wbb-empty, .bselbar, .dropslot, #wbl';
  function bandOk(ev) {
    const cv = $('#st-canvas'); if (!cv || !cv.contains(ev.target)) return false;
    if (ev.target.closest && ev.target.closest(BLOCK)) return false;
    if (ev.pointerType === 'touch' ? !bandArm : ev.button !== 0) return false;
    return deskOn() && !busy() && !D;
  }
  function bandStart(ev) {
    const inner = $('#st-inner'); if (!inner) return; const r = inner.getBoundingClientRect();
    band = { pid: ev.pointerId, x0: ev.clientX - r.left, y0: ev.clientY - r.top, cx: ev.clientX, cy: ev.clientY, add: ev.shiftKey || ev.ctrlKey || ev.metaKey || !!(P && P.modal), base: new Set(P ? P.ids : []), moved: false, el: null, touch: ev.pointerType === 'touch' };
    document.addEventListener('pointermove', bandMove, true); document.addEventListener('pointerup', bandUp, true); document.addEventListener('pointercancel', bandCancel, true);
  }
  function bandRect() { const r = $('#st-inner').getBoundingClientRect(); const x1 = band.cx - r.left, y1 = band.cy - r.top; return { l: Math.min(band.x0, x1), t: Math.min(band.y0, y1), w: Math.abs(x1 - band.x0), h: Math.abs(y1 - band.y0), ox: r.left, oy: r.top }; }
  const isect = (a, b) => { const l = Math.max(a.left, b.left), t = Math.max(a.top, b.top), r = Math.min(a.right, b.right), bt = Math.min(a.bottom, b.bottom); return r > l && bt > t ? { left: l, top: t, right: r, bottom: bt } : null; };
  function hitsOf(q) {
    const L = q.ox + q.l, T = q.oy + q.t, R = L + q.w, B = T + q.h, out = [];
    $$('#st-inner .secband .wbw[data-wb]').forEach(e => {
      let c = e.getBoundingClientRect(); if (!c.width || !c.height) return;
      const fe = e.closest('.frame'); if (fe) { const vb = Groups.visibleBody(fe); if (!vb) return; c = isect(c, vb); if (!c) return; }   // 그룹 상자 안은 보이는 만큼만(접힘 · 굴려 가린 것은 빼고 — 본앱 v0.30)
      if (c.left < R && c.right > L && c.top < B && c.bottom > T && wNow(e.dataset.wb)) out.push(e.dataset.wb);
    });
    return out;
  }
  function bandPaint() {
    const inner = $('#st-inner'); if (!band || !inner) return; const q = bandRect();
    if (!band.el) { band.el = el('<div class="marq" aria-hidden="true"></div>'); inner.appendChild(band.el); }
    Object.assign(band.el.style, { left: q.l + 'px', top: q.t + 'px', width: q.w + 'px', height: q.h + 'px' });
    const hit = new Set(band.add ? band.base : []); hitsOf(q).forEach(id => hit.add(id));
    if (!P) { if (!hit.size) return; begin(false); }
    const was = [...P.ids].join(','); P.ids = hit; if (P.last && !hit.has(P.last)) P.last = null; if (!P.last && hit.size) P.last = [...hit].pop();
    if (!P.modal && !P.ids.size) { P = null; paint(); return; }
    if ([...P.ids].join(',') !== was) paint();
  }
  function bandMove(ev) {
    if (!band || ev.pointerId !== band.pid) return;
    band.cx = ev.clientX; band.cy = ev.clientY;
    if (!band.moved) {
      const ir = $('#st-inner').getBoundingClientRect(); if (Math.hypot(ev.clientX - ir.left - band.x0, ev.clientY - ir.top - band.y0) < 5) return;
      band.moved = true; const cv = $('#st-canvas'); if (cv) cv.classList.add('banding-now'); hush(); try { getSelection().removeAllRanges(); } catch (e) { /* */ }
      if (band.touch) try { cv.setPointerCapture(band.pid); } catch (e) { /* */ }
    }
    ev.preventDefault(); bandPaint(); if (!bandRaf) bandRaf = requestAnimationFrame(bandTick);
  }
  function bandTick() {
    bandRaf = 0; if (!band || !band.moved) return; const cv = $('#st-canvas'); if (!cv) return; const r = cv.getBoundingClientRect(), m = 34; let dx = 0, dy = 0;
    if (band.cy < r.top + m) dy = -12; else if (band.cy > r.bottom - m) dy = 12; if (band.cx < r.left + m) dx = -12; else if (band.cx > r.right - m) dx = 12;
    if (dx || dy) { const x0 = cv.scrollLeft, y0 = cv.scrollTop; cv.scrollBy(dx, dy); if (cv.scrollLeft !== x0 || cv.scrollTop !== y0) bandPaint(); bandRaf = requestAnimationFrame(bandTick); }
  }
  function bandOff() { document.removeEventListener('pointermove', bandMove, true); document.removeEventListener('pointerup', bandUp, true); document.removeEventListener('pointercancel', bandCancel, true); }
  function bandUp(ev) { if (!band || ev.pointerId !== band.pid) return; bandEnd(false); }
  function bandCancel(ev) { if (!band || ev.pointerId !== band.pid) return; bandEnd(true); }
  function bandEnd(cancel) {
    const b = band; band = null; bandOff(); if (bandRaf) { cancelAnimationFrame(bandRaf); bandRaf = 0; }
    const cv = $('#st-canvas'); if (cv) cv.classList.remove('banding-now'); if (b.el) b.el.remove();
    if (b.touch) disarm();
    if (cancel) return;
    if (!b.moved) { if (!b.add && !b.touch && P && !P.modal) stop(); return; }   // 빈 곳을 한 번 누르면 풀림(고르기 모드는 그대로 — 끝은 막대 · Esc)
    if (U.dragEnded) U.dragEnded();   // 뒤따르는 누르기를 삼킴(빈 곳 누르기로 풀리지 않게)
    if (P && P.ids.size && !b.add) U.toast(`${P.ids.size}개 고름 — 고른 것의 이름 줄을 끌면 함께 옮겨요 · Delete 지우기 · Esc 풀기`, 3000);
    paint();
  }
  function arm() { if (!deskOn()) return; bandArm = true; const cv = $('#st-canvas'); if (cv) cv.classList.add('banding'); U.toast('손가락으로 네모를 그리세요 — 한 번 그리면 꺼져요', 2600); paint(); }
  function disarm() { bandArm = false; const cv = $('#st-canvas'); if (cv) cv.classList.remove('banding'); bar(); }

  /* ---------- 함께 옮기기(본앱 stage.js v0.24 · v0.30 — 손 옆 이름표 · 놓일 자리 점선 · 각자 놓이는 구역) ---------- */
  const multi = id => !!P && !P.modal && P.ids.size > 1 && P.ids.has(id) && deskOn();
  function dragStart(id, cx, cy) {
    const lead = shown(id); if (!lead) return false;
    const ids = [id, ...[...P.ids].filter(x => x !== id && wNow(x) && shown(x))]; if (ids.length < 2) return false;
    hush(); const r0 = lead.getBoundingClientRect();
    const offs = ids.map(x => { const e = shown(x), r = e.getBoundingClientRect(); return { id: x, e, dx: r.left - r0.left, dy: r.top - r0.top, w: Math.round(r.width), h: Math.round(r.height) }; });
    const w0 = wNow(id), ghost = el(`<div class="drag-ghost bdg vb-mvg">${Canvas.iconOf(w0)}<span>${esc(short(Canvas.title(w0)))}</span><b>외 ${ids.length - 1}</b></div>`);
    ghost.style.left = cx + 'px'; ghost.style.top = cy + 'px'; document.body.appendChild(ghost);
    offs.forEach(o => o.e.classList.add('vb-mvsrc'));
    D = { id, offs, gx: cx - r0.left, gy: cy - r0.top, ghost, slots: [], marks: [], target: null, cx, cy, raf: 0 };
    Canvas.V.drag = { id, multi: true };
    return true;
  }
  function unmark() { if (!D) return; D.slots.forEach(s => s.remove()); D.slots = []; D.marks.forEach(e => e.classList.remove('drop')); D.marks = []; }
  function slot(host, x, y, w, h) { const s = el('<div class="dropslot vb-mslot" aria-hidden="true"></div>'); Object.assign(s.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); host.appendChild(s); D.slots.push(s); }
  function mark(e) { if (!e.classList.contains('drop')) { e.classList.add('drop'); D.marks.push(e); } }
  // 펴진 그룹 상자들 — 보이는 안쪽 · 이름 줄 네모(위에 그려진 것부터)
  function frames() {
    return $$('#st-inner .frame[data-fid]').filter(fe => !fe.classList.contains('folded') && S.groups[fe.dataset.fid] && fe.getClientRects().length)
      .map(fe => { const hd = $('.fhead', fe); return { fe, gid: fe.dataset.fid, vb: Groups.visibleBody(fe), hr: hd ? hd.getBoundingClientRect() : null, host: Groups.hostOf(fe), z: +fe.style.zIndex || 0, band: fe.closest('.secband') }; })
      .sort((p, q) => q.z - p.z);
  }
  const inR = (r, x, y) => !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  // 놓일 자리 — 잡은 위젯의 새 자리 + 서로의 거리 그대로. 위젯마다 이름 줄 가운데가 놓이는 곳으로(본앱 v0.24 ‘구역을 넘으면 각자 놓인 구역으로’를 그룹 상자까지):
  //   펴진 그룹 상자(보이는 안쪽 · 이름 줄) 위면 그 상자 안 · 아니면 그 높이의 구역 띠(띠 사이 · 바깥이면 가까운 띠) — 손 아래가 띠가 아니면(머리 · 탭 줄 · 판 밖) 놓지 않음
  function plan(cx, cy) {
    unmark(); D.target = null;
    const bands = $$('#st-inner .secband[data-sec]').filter(b => !b.classList.contains('wbz-off') && b.getClientRects().length && S.zones[b.dataset.sec]);
    if (!bands.some(b => inR(b.getBoundingClientRect(), cx, cy))) return;
    const Lx = cx - D.gx, Ly = cy - D.gy, F = frames();
    const B = bands.map(b => { const r = b.getBoundingClientRect(); return { el: b, id: b.dataset.sec, l: r.left + b.clientLeft, t: r.top + b.clientTop, h: r.height }; });
    const moves = D.offs.map(o => {
      const X = Lx + o.dx, Y = Ly + o.dy, hx = X + Math.min(o.w / 2, 140), hy = Y + 16;   // 이름 줄 가운데(긴 위젯은 앞쪽)
      const f = F.find(q => inR(q.vb, hx, hy) || inR(q.hr, hx, hy));
      if (f) { const hr = f.host.getBoundingClientRect(); return { id: o.id, gid: f.gid, zone: S.groups[f.gid].zone, x: Math.max(0, Math.round((X - hr.left) / GRID) * GRID), y: Math.max(0, Math.round((Y - hr.top) / GRID) * GRID), w: o.w, h: o.h, host: f.host, mk: f.fe }; }
      const bd = B.find(q => hy >= q.t && hy < q.t + q.h) || (hy < B[0].t ? B[0] : B[B.length - 1]);
      return { id: o.id, gid: null, zone: bd.id, x: Math.max(0, Math.round((X - bd.l) / GRID) * GRID), y: Math.max(0, Math.round((Y - bd.t) / GRID) * GRID), w: o.w, h: o.h, host: bd.el, mk: null };
    });
    moves.forEach(m => { slot(m.host, m.x, m.y, m.w, m.h); if (m.mk) mark(m.mk); });
    D.target = { moves };
  }
  function edge() {   // 끝에 닿으면 판을 굴림
    if (!D) return; D.raf = 0; const cv = $('#st-canvas'); if (!cv) return; const r = cv.getBoundingClientRect(), m = 40; let dy = 0;
    if (D.cy < r.top + m) dy = -14; else if (D.cy > r.bottom - m) dy = 14;
    if (dy) { const y0 = cv.scrollTop; cv.scrollBy(0, dy); if (cv.scrollTop !== y0) plan(D.cx, D.cy); D.raf = requestAnimationFrame(edge); }
  }
  function dragMove(cx, cy) {
    if (!D) return; D.cx = cx; D.cy = cy; D.ghost.style.left = cx + 'px'; D.ghost.style.top = cy + 'px';
    plan(cx, cy); if (!D.raf) D.raf = requestAnimationFrame(edge);
  }
  function dragEnd() {
    if (!D) return; const d = D; unmark(); D = null; Canvas.V.drag = null; if (d.raf) cancelAnimationFrame(d.raf);
    d.ghost.remove(); d.offs.forEach(o => o.e.classList.remove('vb-mvsrc'));
    const t = d.target; if (!t) return;
    const ws = t.moves.map(m => ({ m, w: wNow(m.id) })).filter(x => x.w && S.zones[x.m.zone] && (!x.m.gid || S.groups[x.m.gid]));
    const changed = ws.filter(({ m, w }) => { const g0 = (M.liveGroup(w) || {}).id || null; return g0 !== m.gid || m.zone !== w.zone || m.x !== (w.x || 0) || m.y !== (w.y || 0); });
    if (!changed.length) return;
    const tops = {}, top = k => { tops[k] = (tops[k] == null ? (k.startsWith('g:') ? M.topZin(k.slice(2)) : M.topZ(k.slice(2))) : tops[k]) + 1; return tops[k]; };
    const grow = {}; let into = 0, out = 0; const intoG = new Set();
    changed.forEach(({ m }) => { if (!m.gid) return; const g = S.groups[m.gid], sz = grow[m.gid] || { w: g.w || Groups.F.minW, h: g.h || Groups.F.minH }, need = Groups.fitGroup(Object.assign({}, g, sz), m.x, m.y, m.w, m.h); grow[m.gid] = { w: Math.max(sz.w, need.w), h: Math.max(sz.h, need.h) }; });
    tx(null, put => {
      changed.forEach(({ m, w }) => {
        const g0 = (M.liveGroup(w) || {}).id || null, nw = Object.assign({}, w, { zone: m.zone, x: m.x, y: m.y });
        if (m.gid) { nw.group = m.gid; if (g0 !== m.gid) { nw.z = top('g:' + m.gid); into++; intoG.add(m.gid); } }
        else { delete nw.group; if (g0) out++; if (g0 || m.zone !== w.zone) nw.z = top('z:' + m.zone); }
        put('items', w.id, nw);
      });
      Object.keys(grow).forEach(gid => { const g = S.groups[gid]; if (grow[gid].w !== (g.w || 0) || grow[gid].h !== (g.h || 0)) put('groups', gid, Object.assign({}, g, grow[gid])); });
    }, { quiet: true });
    intoG.forEach(gid => Groups.flash(gid));
    const g1 = intoG.size === 1 ? S.groups[[...intoG][0]] : null;
    const say = [into ? `${into}개를 ${g1 ? `‘${g1.name || '그룹'}’` : '그룹'}에 넣었어요` : '', out ? `${out}개가 그룹 밖으로 나왔어요` : ''].filter(Boolean).join(' · ');
    if (say) U.toast(say, 4200, { label: '되돌리기', fn: undo });
  }

  /* ---------- 표시 — 고른 것(판 위젯 · 레이어 창 줄) · 아래 막대 ---------- */
  const elsOf = id => $$(`#st-inner .wbw[data-wb="${CSS.escape(id)}"], #wbl .wbl-r[data-k="w"][data-id="${CSS.escape(id)}"]`);
  function marks() {
    const on = !!P, modal = !!(P && P.modal);
    document.body.classList.toggle('vb-picking', modal);
    document.body.classList.toggle('vb-msel', on && !modal);
    const lb = $('#wbl [data-pick]'); if (lb) lb.setAttribute('aria-pressed', modal ? 'true' : 'false');
    $$('#st-inner .wbw.vb-pk, #wbl .wbl-r.vb-pk').forEach(e => { if (!on || !P.ids.has(e.dataset.wb || e.dataset.id)) e.classList.remove('vb-pk'); });
    if (on) P.ids.forEach(id => elsOf(id).forEach(e => e.classList.add('vb-pk')));
  }
  function place(b) { const cv = $('#st-canvas'), r = cv && cv.getBoundingClientRect(); b.style.left = (r && r.width ? r.left + r.width / 2 : innerWidth / 2) + 'px'; }
  function bar() {
    let b = $('#vb-pickbar');
    if (!P && !bandArm) { if (b) b.remove(); return; }
    if (!b) {
      b = el('<div class="bselbar vb-pickbar" id="vb-pickbar" role="toolbar" aria-label="여러 개 고르기"></div>'); document.body.appendChild(b);
      b.addEventListener('pointerdown', e => e.preventDefault());
      b.addEventListener('click', e => { const t = e.target.closest('button[data-a]'); if (!t || t.disabled) return; const a = t.dataset.a;
        if (a === 'x') stop(); else if (a === 'all') all(); else if (a === 'batch') batch(); else if (a === 'rm') remove(); else if (a === 'wrap') wrap(); else if (a === 'move') moveTo(); else if (a === 'band') { if (bandArm) disarm(); else arm(); } });
    }
    const n = P ? P.ids.size : 0, z = Canvas.curZone(), zi = zoneIds(), full = !!P && zi.length > 0 && zi.every(x => P.ids.has(x)), desk = deskOn();
    const bt = P && P.last && P.ids.has(P.last) ? batchOf(P.last) : [], more = bt.filter(x => !P.ids.has(x)).length;
    const html = `<span class="vb-clipic">${ic('picks')}</span><b class="cnt" aria-live="polite">${n ? `${n}개 고름` : P && P.modal ? '위젯을 눌러 고르세요' : '네모를 그려 고르세요'}</b><i class="sep"></i>`
      + `<button type="button" data-a="all"${zi.length ? '' : ' disabled'} title="${z ? esc(`‘${z.name}’ 구역에 보이는 위젯 전부`) + ' (Ctrl+A)' : '구역이 없어요'}"><span>${full ? '전부 풀기' : '<i class="vb-pkw">이 구역 </i>전부'}</span></button>`
      + (bt.length >= 2 && more ? `<button type="button" data-a="batch" title="이것과 한꺼번에 놓인 것(재생목록 등)을 모두 골라요"><span>같이 놓은 ${bt.length}개</span></button>` : '')
      + (desk ? `<i class="sep"></i><button type="button" data-a="wrap"${n ? '' : ' disabled'} title="고른 것을 그 자리 그대로 이름 붙은 상자에(Ctrl+G)">${ic('frame')}<span class="vb-pkw">그룹으로 묶기</span><span class="vb-pkn">그룹</span></button>`
        + `<button type="button" data-a="move"${n ? '' : ' disabled'} title="고른 것을 다른 구역의 빈 자리로">${ic('move')}<span class="vb-pkw">다른 구역으로</span><span class="vb-pkn">옮기기</span></button>`
        + (coarse() ? `<button type="button" data-a="band" class="${bandArm ? 'on' : ''}" aria-pressed="${bandArm}" title="손가락으로 네모를 그려 고르기(한 번)"><span>네모로 고르기</span></button>` : '') : '')
      + `<i class="sep"></i><button type="button" class="danger" data-a="rm"${n ? '' : ' disabled'} title="고른 것 지우기(Delete) — 휴지통에 30일 · 되돌리기 있음">${ic('trash')}<span>지우기</span></button>`
      + `<button type="button" data-a="x" title="고르기 완료(Esc)">${ic('check')}<span>완료</span></button>`;
    if (b._h !== html) { b.innerHTML = html; b._h = html; }
    place(b);
  }
  function paint() { marks(); bar(); }
  addEventListener('resize', () => { const b = $('#vb-pickbar'); if (b) place(b); });
  // 판 · 레이어 창을 다시 그린 뒤(canvas.js render · layers.js render) — 판이 바뀌었으면 끝 · 지워진 것은 고른 것에서 빠짐 · 표시 다시
  function sync() {
    if (!P) { if (bandArm && !deskOn()) disarm(); if (document.body.classList.contains('vb-picking') || document.body.classList.contains('vb-msel') || $('#vb-pickbar')) paint(); return; }
    if (UI.guide || UI.tl || P.ctx !== ctxNow() || (!P.modal && !deskOn())) { P = null; if (bandArm) disarm(); paint(); return; }
    [...P.ids].forEach(id => { if (!wNow(id)) P.ids.delete(id); }); if (P.last && !P.ids.has(P.last)) P.last = null;
    if (!P.modal && !P.ids.size) P = null;
    paint();
  }

  /* ---------- 판에서 누르기 ---------- */
  //   고르기 모드: 위젯은 ‘고르기’만(끌기 · 열기 · 쓰기 · 메뉴는 쉼).
  //   평소: Shift · Ctrl+위젯 누르기 = 고르고 풂(작업대 · 마우스) · 그냥 누르면 고른 것이 풀리고 그것 하나만(끌면 함께 옮기기 — canvas.js) · 빈 곳 끌기 = 네모.
  const widOf = t => { const e = t && t.closest ? t.closest('.wbw[data-wb]') : null; return e && e.closest('#st-inner') ? e : null; };
  // 문서에서 먼저 듣는다(capture) — 앱이 뜰 때 화면 틀을 다시 짜므로(#st-inner가 새로 생김) 그 요소에 직접 달지 않음
  document.addEventListener('pointerdown', ev => {
    const e = widOf(ev.target);
    if (!e) { modDown = null; if (bandOk(ev)) bandStart(ev); return; }
    if (P && P.modal) { ev.stopPropagation(); if (ev.pointerType === 'mouse') ev.preventDefault(); return; }   // 손가락은 막지 않음(판 굴리기)
    modDown = null;
    if (P && !(ev.shiftKey || ev.ctrlKey || ev.metaKey) && ev.pointerType !== 'touch' && ev.button === 0 && !P.ids.has(e.dataset.wb)) { stop(); return; }   // 고르지 않은 위젯을 그냥 누르면 그것 하나만(윈도우 · 본앱) — 손가락은 판 굴리기일 수 있어 누름(click)에서
    if (!P && ev.shiftKey && !ev.ctrlKey && !ev.metaKey && ev.target.closest && ev.target.closest('.bk-cov')) return;   // v9.17 책 표지의 Shift+누르기 = 목록부터 펼치기(book.js — 작가 12/27 ‘Shift+누르고 클릭하면 목록부터’). 고르기는 이름 줄에서 · Ctrl+누르기로
    if (!(ev.shiftKey || ev.ctrlKey || ev.metaKey) || ev.altKey || ev.pointerType === 'touch' || ev.button !== 0 || e.classList.contains('editing') || busy() || !deskOn()) return;   // 글을 쓰는 중의 Shift+누르기는 글 고르기 그대로
    ev.preventDefault(); ev.stopPropagation(); modDown = e.dataset.wb;
  }, true);
  document.addEventListener('click', ev => {
    const e = widOf(ev.target);
    if (P && P.modal) { if (!e) return; ev.preventDefault(); ev.stopPropagation(); toggle(e.dataset.wb, false); return; }
    const id = modDown; modDown = null;
    if (id) { if (e && e.dataset.wb === id) { ev.preventDefault(); ev.stopPropagation(); add(id); } return; }
    if (e && P && !ev.defaultPrevented && !(ev.shiftKey || ev.ctrlKey || ev.metaKey)) { const id = e.dataset.wb; stop(); if (wNow(id) && Canvas.V.sel !== id) Canvas.select(id, false); }   // 그냥 누르면 그것 하나만(고른 것은 풀림)
  }, true);
  ['dblclick', 'contextmenu', 'auxclick'].forEach(k => document.addEventListener(k, ev => { if (!P || !P.modal || !widOf(ev.target)) return; ev.preventDefault(); ev.stopPropagation(); }, true));
  document.addEventListener('keydown', ev => {
    if (ev.defaultPrevented || ev.isComposing) return;
    const t = ev.target; if (typing(t) || busy()) return;   // v4.11 보기 창의 메모(편집기에서 블록째 고른 때의 Delete · Esc도)는 그쪽 것
    const k = ev.key, mod = ev.ctrlKey || ev.metaKey;
    if (P && k === 'Escape') { ev.preventDefault(); stop(); return; }
    if (P && (k === 'Delete' || k === 'Backspace') && !mod && !ev.altKey) { ev.preventDefault(); if (P.ids.size) remove(); return; }
    if (bandArm && k === 'Escape') { ev.preventDefault(); disarm(); return; }
    if (!deskOn() || ev.altKey) return;
    const kk = k.length === 1 ? k.toLowerCase() : k;
    if (mod && !ev.shiftKey && kk === 'a') { const ids = zoneIds(); if (!ids.length) return; ev.preventDefault(); if (!P) begin(false); ids.forEach(x => P.ids.add(x)); P.last = ids[ids.length - 1]; paint(); return; }   // 이 구역 전부(본앱 ‘이 칸 전부’)
    if (mod && !ev.shiftKey && kk === 'g') { const ids = P ? liveIds() : (Canvas.V.sel && wNow(Canvas.V.sel) ? [Canvas.V.sel] : []); if (!ids.length) return; ev.preventDefault(); wrap(ids); return; }
    if (!mod && /^Arrow(Left|Right|Up|Down)$/.test(k)) {
      const s = ev.shiftKey ? 40 : GRID, dx = k === 'ArrowLeft' ? -s : k === 'ArrowRight' ? s : 0, dy = k === 'ArrowUp' ? -s : k === 'ArrowDown' ? s : 0;
      if (nudge(dx, dy)) ev.preventDefault();
    }
  }, true);

  return {
    start, stop, toggle, add, sync, menu, multi, dragStart, dragMove, dragEnd, all, wrap, can: deskOn,
    get on() { return !!P; }, get modal() { return !!(P && P.modal); }, has: id => !!P && P.ids.has(id), count: () => (P ? P.ids.size : 0), ids: () => (P ? [...P.ids] : [])
  };
})();
