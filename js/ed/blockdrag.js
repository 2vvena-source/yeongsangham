/* ============================================================
   blockdrag.js · 블록 끌어 옮기기 (3-3c ⑦, 노션식). 편집기(editor.js)가 손잡이(⋮⋮)에서 시작한 끌기를 여기로 넘긴다
   (글에서 끌면 블록을 넘는 글자 고르기 — v0.42 editor.js). 손잡이를 누르고 7px 넘게 움직여야 끌기 — 그냥 누르면 블록 메뉴.
   끄는 모양은 앱의 다른 끌기(서재·작품 카드)와 같은 이름표(drag-ghost)와 옅어진 원래 자리(ghost). 놓을 자리는 포인트 색 선 —
     · 블록의 위쪽 반 = 그 위, 아래쪽 반 = 그 아래(가로선)
     · 열린 접은글·콜아웃·자식이 있는 블록의 아래쪽 반 = 그 안 맨 앞(들여쓴 가로선). 빈 접은글·콜아웃의 빈 자리 = 그 안
     · 안쪽 줄 마지막 블록의 아래쪽 반에서 손을 바깥 블록의 손잡이 쪽(왼쪽)으로 빼면 = 바깥 블록 아래
     · 블록 안쪽 왼·오른 가장자리 = 그 옆에 새 단(세로선). 단 안의 블록이면 그 단 옆에 단 하나 더(4단까지).
       폰 폭(단이 세로로 쌓이는 폭)·구분선·단을 품은 블록을 옮길 때는 단을 만들지 않는다
     · 단의 빈 아래 = 그 단 맨 끝 · 맨 위 블록보다 위 = 문서 맨 앞 · 맨 아래 블록보다 아래 = 문서 끝
   자기 자리 위나 문서 창 밖에서 놓으면 아무 일도 없다. 문서 창 위·아래 끝에 가까우면 저절로 굴러간다. Esc = 취소.
   고른 여러 블록(블록 고르기) 중 하나의 손잡이를 끌면 고른 것 전부가 함께 가고 놓은 뒤에도 골라진 채로 남는다. 한 블록은 놓은 자리에서 잠깐 빛난다.
   놓으면 Ctrl+Z 한 번으로 되돌아온다. 끌어내서 빈 단(빈 글 하나만 남은 단)은 없어지고, 단이 하나만 남으면 단을 푼다.
   BlockDrag.begin(api, e, id) — api: editor.js의 dragApi(E)(블록 나무·찾기·그리기·되돌리기·고르기 연결)
   ============================================================ */
const BlockDrag = (() => {
  const MOVE = 7, SIDE_L = 28, SIDE_R = 36, SIDE_OUT = 24, SCROLL_EDGE = 48, OUT = 8;
  let active = null;   // 지금 끌기의 정리 함수(끌기는 한 번에 하나)
  const narrow = () => window.matchMedia('(max-width:640px)').matches;   // 단이 세로로 쌓이는 폭(app.css와 같은 값)

  function begin(api, e, id) {
    if (active) active();
    const host = api.host, sx = e.clientX, sy = e.clientY, pid = e.pointerId, touch = e.pointerType !== 'mouse';
    const loc0 = api.locate(id); if (!loc0) return;
    const s = api.sel(), fromSel = !!(s && s.ids.includes(id));
    const moving = fromSel ? s.tops : [loc0.b];   // 고른 범위 안의 손잡이면 고른 겉 블록 전부(자식은 따라간다)
    const all = api.flat(moving), movingIds = new Set(all.map(b => b.id)), hasCols = all.some(b => b.type === 'cols');
    const isBlank = b => !!b && b.type === 'p' && !api.txt(b) && !(b.kids && b.kids.length);
    const inCol = L => !!(L && L.parent && L.parent.type === 'cols' && L.arr !== L.parent.kids);
    let started = false, done = false, ghost = null, line = null, target = null, pt = { x: sx, y: sy }, raf = 0;
    try { const cap = (e.target.closest && e.target.closest('.bh')) || e.target; if (cap.setPointerCapture) cap.setPointerCapture(pid); } catch (er) { /* 캡처를 못 해도 문서 전체에서 받는다 */ }

    function start() {
      started = true; api.closeMenus(); if (s && !fromSel) api.clearSel();
      host.classList.add('bdragging'); document.documentElement.classList.add('bdragging');
      moving.forEach(b => { const d = api.blkEl(b.id); if (d) d.classList.add('ghost'); });
      ghost = U.el(`<div class="drag-ghost bdg" aria-hidden="true">${api.chip(moving)}</div>`); document.body.appendChild(ghost); placeGhost();
      line = U.el('<div class="dropline" aria-hidden="true" hidden></div>'); host.appendChild(line);
      tick();
    }
    // 이름표는 손 오른쪽 아래. 화면 오른쪽·아래 끝에 닿으면 반대쪽으로 넘긴다
    function placeGhost() {
      if (!ghost) return; ghost.style.left = pt.x + 'px'; ghost.style.top = pt.y + 'px';
      const fx = pt.x + 14 + ghost.offsetWidth > window.innerWidth - 8, fy = pt.y + 14 + ghost.offsetHeight > window.innerHeight - 8;
      ghost.style.transform = `translate(${fx ? 'calc(-100% - 14px)' : '14px'}, ${fy ? 'calc(-100% - 14px)' : '14px'})`;
    }
    function visuals() {
      cancelAnimationFrame(raf); if (ghost) ghost.remove(); if (line) line.remove(); ghost = line = null;
      host.classList.remove('bdragging'); document.documentElement.classList.remove('bdragging'); host.querySelectorAll('.blk.ghost').forEach(d => d.classList.remove('ghost'));
    }
    function cleanup() {
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); document.removeEventListener('keydown', key, true);
      visuals(); if (active === cleanup) active = null;
    }

    // ---------- 놓을 자리 찾기 ----------
    const usable = d => d.offsetHeight > 0 && !d.closest('.blk.ghost');
    const ownBottom = (d, r) => { const k = d.querySelector(':scope > .kids'); return k && k.offsetHeight ? k.getBoundingClientRect().top : r.bottom; };   // 블록 제 줄의 아래 끝(자식 줄 위)
    const lastLive = L => L.arr.slice(L.i + 1).every(b => movingIds.has(b.id));   // 옮기는 블록을 빼면 그 줄의 마지막
    const sideOk = L => !narrow() && !hasCols && L.b.type !== 'hr' && (!inCol(L) || L.parent.cols.length < 4);
    const colEndOf = c => { const cb = c.closest('.blk.t-cols'); return cb && host.contains(cb) && !cb.closest('.blk.ghost') ? { kind: 'colEnd', colsId: cb.dataset.id, col: c.dataset.col, colEl: c } : null; };
    function findTarget() {
      const x = pt.x, y = pt.y, box = api.scrollBox(), br = (box || host).getBoundingClientRect();
      if (x < br.left - OUT || x > br.right + OUT || y < br.top - OUT || y > br.bottom + OUT) return null;   // 문서 창 밖: 놓지 않음
      const el = document.elementFromPoint(x, y), inHost = !!(el && host.contains(el));
      if (inHost && el.closest('.blk.ghost')) return null;   // 자기 자리 위: 그대로
      if (inHost && el.closest('.eend')) return { kind: 'end' };
      const R = new Map(), rect = d => { let r = R.get(d); if (!r) R.set(d, r = d.getBoundingClientRect()); return r; };
      // 손 높이의 단 묶음이 있으면 그 단으로 들어간다: 손이 단 안이면 그 단, 아니면(단 사이·단 아래 빈 곳·옆 여백) 손에 가장 가까운 단. 단 안의 단도 같은 식으로
      let colEl = null;
      for (let scope = host; ;) {
        const cbs = [...scope.querySelectorAll('.blk.t-cols')].filter(d => usable(d) && y >= rect(d).top && y < rect(d).bottom);
        const outer = cbs.find(d => !cbs.some(o => o !== d && o.contains(d))); if (!outer) break;
        const cs = [...outer.querySelectorAll(':scope > .colwrap > .col')]; if (!cs.length) break;
        let pick = inHost ? cs.find(c => c.contains(el)) : null;
        if (!pick) { let bd = Infinity; for (const c of cs) { const r = rect(c), dd = x < r.left ? r.left - x : x > r.right ? x - r.right : 0; if (dd < bd) { bd = dd; pick = c; } } }
        colEl = scope = pick;
      }
      if (colEl) {   // 단 안: 그 단의 블록만. 첫 블록보다 위 = 그 앞, 마지막 블록보다 아래 = 그 단 끝
        if (colEl.closest('.blk.ghost')) return null;
        const own = [...colEl.children].filter(c => c.classList.contains('blk') && usable(c));
        if (!own.length || y >= rect(own[own.length - 1]).bottom) return colEndOf(colEl);
        if (y < rect(own[0]).top) return { kind: 'before', id: own[0].dataset.id, d: own[0] };
      } else {
        const tops = [...host.children].filter(c => c.classList && c.classList.contains('blk') && c.offsetHeight > 0);
        if (tops.length && y < rect(tops[0]).top) return tops[0].classList.contains('ghost') ? null : { kind: 'before', id: tops[0].dataset.id, d: tops[0] };
        if (tops.length && y >= rect(tops[tops.length - 1]).bottom) return { kind: 'end' };
      }
      const cands = [...(colEl || host).querySelectorAll('.blk')].filter(d => !d.classList.contains('t-cols') && usable(d));
      if (!cands.length) return colEl ? colEndOf(colEl) : { kind: 'end' };
      // 손 높이를 품은 블록(없으면 위아래로 가장 가까운 것) 중 가장 안쪽. 단이 여럿이면 손에 가까운 단의 것
      const vd = d => { const r = rect(d); return y < r.top ? r.top - y : y >= r.bottom ? y - r.bottom + 0.01 : 0; };
      let best = Infinity; for (const d of cands) best = Math.min(best, vd(d));
      let hits = cands.filter(d => vd(d) <= best + 0.5); hits = hits.filter(d => !hits.some(o => o !== d && d.contains(o)));
      const cdist = d => { const c = d.parentElement && d.parentElement.closest('.col'); if (!c || c === colEl || !host.contains(c)) return 0; const r = rect(c); return x < r.left ? r.left - x : x > r.right ? x - r.right : 0; };
      hits.sort((a, b) => cdist(a) - cdist(b));
      const d = hits[0], L = api.locate(d.dataset.id); if (!L) return null;
      const r = rect(d), ob = ownBottom(d, r), id = L.b.id;
      if (y > ob && y < r.bottom) {   // 자식 줄 옆(빈 접은글·콜아웃 자리, 자식 사이 틈)
        const ks = [...d.querySelectorAll(':scope > .kids > .blk')].filter(usable);
        if (!ks.length) return api.enterable(L.b) ? { kind: 'inside', id, d } : { kind: 'after', id, d };
        let k = ks[0], kb = Infinity; for (const c of ks) { const v = vd(c); if (v < kb) { kb = v; k = c; } }
        const kr = rect(k); return { kind: y < (kr.top + kr.bottom) / 2 ? 'before' : 'after', id: k.dataset.id, d: k };
      }
      if (y >= r.top && y <= ob && sideOk(L)) {   // 안쪽 왼·오른 가장자리 = 옆에 새 단
        const col = inCol(L) ? d.parentElement.closest('.col') : null;
        if (x >= r.left + 4 && x <= r.left + SIDE_L) return { kind: 'left', id, d, col };
        if (x >= r.right - SIDE_R && x <= r.right + SIDE_OUT) return { kind: 'right', id, d, col };
      }
      if (y < (r.top + ob) / 2) return { kind: 'before', id, d };
      if (y <= ob && api.enterable(L.b)) return { kind: 'inside', id, d };
      // 안쪽 줄의 마지막 블록 아래에서 손이 바깥 블록 쪽(왼쪽)이면 바깥 블록 아래로(여러 겹이면 손이 있는 겹까지)
      let cur = L, cd = d;
      while (cur.parent && cur.arr === cur.parent.kids && lastLive(cur)) {
        const pd = api.blkEl(cur.parent.id); if (!pd || x >= rect(pd).left + OUT) break;
        const pl = api.locate(cur.parent.id); if (!pl) break; cur = pl; cd = pd;
      }
      return { kind: 'after', id: cur.b.id, d: cd };
    }
    function drawLine(t) {
      if (!line) return; if (!t) { line.hidden = true; return; }
      const hr = host.getBoundingClientRect(); line.hidden = false; line.classList.toggle('v', t.kind === 'left' || t.kind === 'right');
      const put = (l, tp, w, h) => { line.style.left = (l - hr.left) + 'px'; line.style.top = (tp - hr.top) + 'px'; line.style.width = Math.max(3, w) + 'px'; line.style.height = Math.max(3, h) + 'px'; };
      if (t.kind === 'end') { const tops = [...host.children].filter(c => c.classList && c.classList.contains('blk') && c.offsetHeight > 0); const r = tops.length ? tops[tops.length - 1].getBoundingClientRect() : hr; put(r.left, r.bottom - 1, r.width, 3); return; }
      if (t.kind === 'colEnd') { const cr = t.colEl.getBoundingClientRect(), bl = [...t.colEl.children].filter(c => c.classList.contains('blk') && c.offsetHeight > 0); put(cr.left, (bl.length ? bl[bl.length - 1].getBoundingClientRect().bottom : cr.top) - 1, cr.width, 3); return; }
      const r = t.d.getBoundingClientRect(), k = t.d.querySelector(':scope > .kids'), ob = k && k.offsetHeight ? k.getBoundingClientRect().top : r.bottom;
      if (t.kind === 'before') put(r.left, r.top - 2, r.width, 3);
      else if (t.kind === 'after') put(r.left, r.bottom - 1, r.width, 3);
      else if (t.kind === 'inside') { const kl = k ? k.getBoundingClientRect().left + (parseFloat(getComputedStyle(k).paddingLeft) || 0) : r.left + 26; put(kl, ob - 1, r.right - kl, 3); }   // 자식 줄이 시작하는 들여쓴 자리부터
      else { const rr = t.col ? t.col.getBoundingClientRect() : r, gap = t.col ? 14 : 7; put(t.kind === 'left' ? rr.left - gap - 1 : rr.right + gap - 2, rr.top, 3, t.col ? rr.height : r.bottom - r.top); }
    }
    // 문서 창 위·아래 끝에서 저절로 굴리기
    function tick() {
      raf = requestAnimationFrame(() => {
        if (!started || done) return; const box = api.scrollBox();
        if (box) { const br = box.getBoundingClientRect(); let v = 0; if (pt.y < br.top + SCROLL_EDGE) v = -Math.ceil((br.top + SCROLL_EDGE - pt.y) / 4); else if (pt.y > br.bottom - SCROLL_EDGE) v = Math.ceil((pt.y - (br.bottom - SCROLL_EDGE)) / 4); if (v) { const was = box.scrollTop; box.scrollTop += Math.max(-24, Math.min(24, v)); if (box.scrollTop !== was) { target = findTarget(); drawLine(target); } } }
        tick();
      });
    }
    function move(ev) {
      if (ev.pointerId !== pid || done) return; pt = { x: ev.clientX, y: ev.clientY };
      if (!started) { if (Math.abs(pt.x - sx) < MOVE && Math.abs(pt.y - sy) < MOVE) return; start(); }
      ev.preventDefault(); placeGhost(); target = findTarget(); drawLine(target);
    }
    function up(ev) {
      if (ev.pointerId !== pid) return; const go = started && !done && ev.type === 'pointerup' ? target : null;
      cleanup(); if (started) api.endDrag(); if (go) drop(go);
    }
    function key(ev) { if (ev.key !== 'Escape' || !started || done) return; ev.preventDefault(); ev.stopPropagation(); done = true; target = null; visuals(); }   // 취소: 손을 뗄 때까지 기다렸다가(뒤따르는 누름을 삼키려고) 끝낸다
    document.addEventListener('pointermove', move, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); document.addEventListener('keydown', key, true);
    active = cleanup;

    // ---------- 놓기: 떼어 낸 뒤 자리에 넣고, 비운 단을 치운다 ----------
    function drop(t) {
      const before = JSON.stringify(api.blocks()), s0 = api.snap(), emptied = [], touched = new Set(), holders = new Set();
      for (const b of moving) {
        const l = api.locate(b.id); if (!l) continue;
        const col = inCol(l) ? l.parent.cols.find(c => c.blocks === l.arr) : null;
        l.arr.splice(l.i, 1); touched.add(l.arr);
        if (col && !col.blocks.length) { emptied.push({ colsId: l.parent.id, colId: col.id }); api.afterRemove(l); if (col.blocks[0]) holders.add(col.blocks[0].id); }   // 비운 단에는 빈 글(자리 지킴이)이 들어간다
        else api.afterRemove(l);
      }
      // 단의 빈 글 하나를 채워도 되는가: 방금 생긴 자리 지킴이이거나, 원래부터 빈 글 하나뿐이던 단
      const fillable = arr => arr.length === 1 && isBlank(arr[0]) && (holders.has(arr[0].id) || !touched.has(arr));
      const T = t.id ? api.locate(t.id) : null; let ok = true;
      if (t.kind === 'before' || t.kind === 'after') {
        if (!T) ok = false;
        else if (inCol(T) && fillable(T.arr)) T.arr.splice(0, 1, ...moving);   // 빈 단(빈 글 하나뿐)은 그 자리를 채운다
        else T.arr.splice(t.kind === 'before' ? T.i : T.i + 1, 0, ...moving);
      } else if (t.kind === 'inside') {
        if (!T) ok = false; else { T.b.kids = [...moving, ...(T.b.kids || [])]; if (T.b.type === 'toggle') delete T.b.closed; }
      } else if (t.kind === 'end') api.blocks().push(...moving);
      else if (t.kind === 'colEnd') {
        const cl = api.locate(t.colsId), col = cl && cl.b.cols && cl.b.cols.find(c => c.id === t.col);
        if (!col) ok = false; else if (fillable(col.blocks)) col.blocks.splice(0, 1, ...moving); else col.blocks.push(...moving);
      } else if (t.kind === 'left' || t.kind === 'right') {
        const after = t.kind === 'right' ? 1 : 0;
        if (!T) ok = false;
        else if (inCol(T)) { const cb = T.parent, ci = cb.cols.findIndex(c => c.blocks === T.arr); cb.cols.splice(ci + after, 0, { id: U.uid(), blocks: moving }); }   // 단 안: 그 단 옆에 새 단
        else { const mine = { id: U.uid(), blocks: moving }, theirs = { id: U.uid(), blocks: [T.b] }; T.arr.splice(T.i, 1, { id: U.uid(), type: 'cols', runs: [{ t: '' }], cols: after ? [theirs, mine] : [mine, theirs] }); }   // 겉: 둘을 묶어 2단
      }
      if (!ok) { api.restore(s0); return; }
      // 끌어내서 비운 단: 빈 글 하나만 남았으면 그 단을 없애고, 단이 하나만 남으면 단을 푼다
      for (const em of emptied) {
        const cl = api.locate(em.colsId); if (!cl) continue; const cb = cl.b, ci = cb.cols.findIndex(c => c.id === em.colId); if (ci < 0) continue;
        const c = cb.cols[ci]; if (!(c.blocks.length === 1 && holders.has(c.blocks[0].id))) continue;
        cb.cols.splice(ci, 1); if (cb.cols.length > 1) continue;
        const rest = cb.cols.length ? cb.cols[0].blocks : [], keep = rest.length === 1 && isBlank(rest[0]) ? [] : rest;
        cl.arr.splice(cl.i, 1, ...keep); if (!cl.arr.length) api.afterRemove(cl);
      }
      if (!api.blocks().length) api.blocks().push(api.mk('p'));
      if (JSON.stringify(api.blocks()) === before) return;   // 제자리: 아무 일도 없음(되돌리기 기록도 남기지 않음)
      api.push(s0); api.render();
      if (fromSel) api.select(moving[0].id, api.flat(moving).pop().id); else api.landed(moving.map(b => b.id), touch);
      api.dirty();
    }
  }
  return { begin };
})();
