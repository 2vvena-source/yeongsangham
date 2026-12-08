/* ============================================================
   table.js · 표 블록 (3-3d, 노션의 단순 표처럼). editor.js가 그리기·칸 찾기·키·붙여 넣기·마우스를 여기로 넘긴다
   (api = editor.js의 tableApi(E): 블록 나무·되돌리기·저장·글자 덩어리·커서·팝오버·색 견본 연결).
   데이터 table{ rows:[{ id, cells:[{ id, runs, c?, bg? }] }], colw?:[px…], hr?:true(머리 줄), hc?:true(머리 칸) }
   · 칸 글은 블록 글과 같은 runs — 꾸밈 막대(B ▾·H·글꼴·크기·글자색·형광·링크·@문서 링크)와 자동 대치가 그대로 된다.
   · 칸은 블록이 아니다: 블록 나무(walk·locate·flat)에는 표 블록 하나만 있고 칸은 칸 id로 찾는다(findCell).
     편집기 쪽 고리: btOf(칸 id → .xtct) · blockAt(.xtct → 칸 자리 {b: 칸, bt, cell:true, tb, tl, ri, ci}) · selInfo(같은 표의 여러 칸)
     · onKey(칸이면 key, Esc만 편집기가 — 표를 통째로 고름) · onPaste(칸이면 paste) · render(표면 render) · 블록 메뉴의 '표' 줄 · 글자 수·복사 글(text)
   · colw가 없으면 표가 문서 폭을 칸 수만큼 똑같이 나눈다(머리 칸을 켜면 첫 칸만 7할 폭, v0.23). 칸 경계를 끌면 그때 폭을 px로 적고(최소 48), 넓으면 표 안에서 가로로 굴린다.
   ============================================================ */
const TableBlock = (() => {
  const MINW = 48, EDGE = 6;
  const uid = () => U.uid();
  const cellOf = t => ({ id: uid(), runs: [{ t: t || '' }] });
  const ncols = b => Math.max(1, ...(b.rows || []).map(r => (r.cells || []).length));
  const rowOf = n => ({ id: uid(), cells: Array.from({ length: n }, () => cellOf()) });
  function make(nr = 3, nc = 3) { return { id: uid(), type: 'table', runs: [{ t: '' }], hr: true, rows: Array.from({ length: nr }, () => rowOf(nc)) }; }
  // 모양 바로잡기: 줄마다 칸 수를 맞추고 빠진 id를 채운다(옛 데이터·붙여 넣은 데이터도 그릴 수 있게)
  function norm(b) {
    if (!Array.isArray(b.rows) || !b.rows.length) b.rows = [rowOf(1)];
    const n = ncols(b);
    for (const r of b.rows) { if (!r.id) r.id = uid(); if (!Array.isArray(r.cells)) r.cells = []; while (r.cells.length < n) r.cells.push(cellOf()); for (const c of r.cells) { if (!c.id) c.id = uid(); if (!Array.isArray(c.runs) || !c.runs.length) c.runs = [{ t: '' }]; } }
    if (b.colw && (!Array.isArray(b.colw) || b.colw.length !== n)) delete b.colw;
    return b;
  }
  const cellText = c => (c.runs || []).map(r => r.t || '').join('');
  // 글자로: 칸은 탭, 줄은 줄 바꿈(엑셀·시트에 붙이면 표가 된다). 칸 안의 줄 바꿈·탭은 빈칸으로
  const text = b => (b.rows || []).map(r => r.cells.map(c => cellText(c).replace(/[\t\n]+/g, ' ')).join('\t')).join('\n');
  const charCount = b => (b.rows || []).reduce((n, r) => n + r.cells.reduce((m, c) => m + cellText(c).replace(/\s/g, '').length, 0), 0);
  const firstText = b => { for (const r of b.rows || []) for (const c of r.cells) { const t = cellText(c).trim(); if (t) return t; } return ''; };
  function findCell(blocks, id) {
    let hit = null;
    const rec = arr => { for (const b of arr || []) { if (hit) return; if (b.type === 'table') for (let ri = 0; ri < (b.rows || []).length && !hit; ri++) { const ci = b.rows[ri].cells.findIndex(c => c.id === id); if (ci >= 0) hit = { b: b.rows[ri].cells[ci], tb: b, ri, ci }; } if (b.kids) rec(b.kids); if (b.cols) b.cols.forEach(c => rec(c.blocks)); } };
    rec(blocks); return hit;
  }
  function reid(b) { for (const r of b.rows || []) { r.id = uid(); for (const c of r.cells || []) c.id = uid(); } }
  // 행 우선 차례로 a 칸부터 z 칸까지
  function cellsBetween(tb, ar, ac, zr, zc) {
    const all = []; tb.rows.forEach((r, ri) => r.cells.forEach((c, ci) => all.push({ c, ri, ci })));
    const ia = all.findIndex(x => x.ri === ar && x.ci === ac), iz = all.findIndex(x => x.ri === zr && x.ci === zc); if (ia < 0 || iz < 0) return [];
    return all.slice(Math.min(ia, iz), Math.max(ia, iz) + 1).map(x => x.c);
  }

  // ---------- 그리기 ----------
  function paintCell(api, td, c) { td.style.color = c.c ? api.colorCss(c.c) : ''; td.style.background = c.bg ? api.bgCss(c.bg) : ''; td.classList.toggle('has-bg', !!c.bg); }
  function render(api, b, d) {
    norm(b); const ro = api.readOnly, n = ncols(b), wsum = b.colw ? b.colw.reduce((a, x) => a + x, 0) : 0;
    const w = U.el('<div class="xtw"></div>'), inn = U.el('<div class="xtin"></div>');
    const t = document.createElement('table'); t.className = 'xtb' + (b.hr ? ' xhr' : '') + (b.hc ? ' xhc' : '') + (b.colw ? ' xfix' : '');
    if (b.colw) { inn.style.width = wsum + 'px'; t.style.width = wsum + 'px'; }
    const cg = document.createElement('colgroup'); for (let i = 0; i < n; i++) { const col = document.createElement('col'); if (b.colw) col.style.width = b.colw[i] + 'px'; else if (b.hc && n > 1 && i === 0) col.style.width = (70 / (n - 0.3)).toFixed(2) + '%'; cg.appendChild(col); } t.appendChild(cg);   // 머리 칸은 기본 폭을 좁게(v0.23: 다른 칸의 7할) — 끌어서 정한 폭(colw)이 있으면 그대로
    const body = document.createElement('tbody');
    for (const r of b.rows) {
      const tr = document.createElement('tr'); tr.dataset.r = r.id;
      for (const c of r.cells) { const td = document.createElement('td'); td.className = 'xtc'; td.dataset.cid = c.id; paintCell(api, td, c); const ct = U.el(`<div class="xtct" contenteditable="${ro ? 'false' : 'true'}" spellcheck="false" data-cid="${U.esc(c.id)}"></div>`); api.paintRuns(ct, c); td.appendChild(ct); tr.appendChild(td); }
      body.appendChild(tr);
    }
    t.appendChild(body); inn.appendChild(t);
    if (!ro) inn.insertAdjacentHTML('beforeend', `<button class="xtadd xtar" type="button" tabindex="-1" title="줄 더하기">${Icons.ui('plus')}</button><button class="xtadd xtac" type="button" tabindex="-1" title="칸 더하기">${Icons.ui('plus')}</button>`);
    w.appendChild(inn); d.appendChild(w);
    if (!ro) d.insertAdjacentHTML('beforeend', `<button class="xtg xtrh" type="button" tabindex="-1" title="줄 메뉴 — 넣기·옮기기·색·지우기" hidden>${Icons.ui('grip')}</button><button class="xtg xtch" type="button" tabindex="-1" title="칸 메뉴 — 넣기·옮기기·색·지우기" hidden>${Icons.ui('grip')}</button>`);
    w.addEventListener('scroll', () => { const g = d.querySelector(':scope > .xtrh'); if (g && !g.hidden && d._gripTd) placeGrips(d, d._gripTd); }, { passive: true });
  }

  // ---------- 칸 자리 ----------
  function cellAt(api, node) {
    const n = node && (node.nodeType === 1 ? node : node.parentElement); const ct = n && n.closest && n.closest('.xtct'); if (!ct || !api.host.contains(ct)) return null;
    const d = ct.closest('.blk.t-table'); const tl = d && api.locate(d.dataset.id); if (!tl) return null; const tb = tl.b;
    for (let ri = 0; ri < (tb.rows || []).length; ri++) { const ci = tb.rows[ri].cells.findIndex(c => c.id === ct.dataset.cid); if (ci >= 0) return { b: tb.rows[ri].cells[ci], bt: ct, cell: true, tb, tl, ri, ci }; }
    return null;
  }
  function focusCell(api, tb, ri, ci, at) {
    const r = tb.rows[Math.max(0, Math.min(ri, tb.rows.length - 1))]; if (!r) return; const c = r.cells[Math.max(0, Math.min(ci, r.cells.length - 1))]; if (!c) return;
    const ct = api.btOf(c.id); if (!ct) return; const len = api.readText(ct).length;
    api.setCaret(ct, at === 'start' ? 0 : typeof at === 'number' ? Math.min(at, len) : len);
  }

  // ---------- 줄·칸 바꾸기 (되돌리기 한 번) ----------
  function widthsNow(api, tb) {   // 지금 그려진 칸 폭(px) — 처음 경계를 끌 때 colw를 만든다
    const d = api.blkEl(tb.id); const tr = d && d.querySelector('.xtb tr'); if (!tr) return null;
    return [...tr.children].map(td => Math.max(MINW, Math.round(td.getBoundingClientRect().width)));
  }
  function addCol(tb, at, w) { for (const r of tb.rows) r.cells.splice(at, 0, cellOf()); if (tb.colw) tb.colw.splice(at, 0, w || Math.round(tb.colw.reduce((a, x) => a + x, 0) / tb.colw.length)); }
  function rowAct(api, tl, ri, act) {
    const tb = tl.b, nr = tb.rows.length, nc = ncols(tb); let to = [ri, 0];
    if ((act === 'up' && ri === 0) || (act === 'down' && ri === nr - 1) || (act === 'del' && nr === 1)) return;
    api.push();
    if (act === 'above' || act === 'below') { const at = act === 'above' ? ri : ri + 1; tb.rows.splice(at, 0, rowOf(nc)); to = [at, 0]; }
    else if (act === 'dup') { const cp = JSON.parse(JSON.stringify(tb.rows[ri])); cp.id = uid(); cp.cells.forEach(c => { c.id = uid(); }); tb.rows.splice(ri + 1, 0, cp); to = [ri + 1, 0]; }
    else if (act === 'up' || act === 'down') { const j = act === 'up' ? ri - 1 : ri + 1; [tb.rows[ri], tb.rows[j]] = [tb.rows[j], tb.rows[ri]]; to = [j, null]; }
    else if (act === 'del') { tb.rows.splice(ri, 1); to = [Math.min(ri, nr - 2), 0]; }
    else if (act === 'end') { tb.rows.push(rowOf(nc)); to = [tb.rows.length - 1, 0]; }
    api.render(); api.dirty(); return to;
  }
  function colAct(api, tl, ci, act) {
    const tb = tl.b, nc = ncols(tb); let to = ci;
    if ((act === 'left' && ci === 0) || (act === 'right' && ci === nc - 1) || (act === 'del' && nc === 1)) return;
    api.push();
    if (act === 'before' || act === 'after') { const at = act === 'before' ? ci : ci + 1; addCol(tb, at, tb.colw ? tb.colw[ci] : 0); to = at; }
    else if (act === 'dup') { for (const r of tb.rows) { const cp = JSON.parse(JSON.stringify(r.cells[ci])); cp.id = uid(); r.cells.splice(ci + 1, 0, cp); } if (tb.colw) tb.colw.splice(ci + 1, 0, tb.colw[ci]); to = ci + 1; }
    else if (act === 'left' || act === 'right') { const j = act === 'left' ? ci - 1 : ci + 1; for (const r of tb.rows) [r.cells[ci], r.cells[j]] = [r.cells[j], r.cells[ci]]; if (tb.colw) [tb.colw[ci], tb.colw[j]] = [tb.colw[j], tb.colw[ci]]; to = j; }
    else if (act === 'del') { for (const r of tb.rows) r.cells.splice(ci, 1); if (tb.colw) tb.colw.splice(ci, 1); to = Math.min(ci, nc - 2); }
    else if (act === 'end') { addCol(tb, nc, 0); to = nc; }
    api.render(); api.dirty(); return to;
  }
  // 칸들의 글자색·바탕(c·bg). 화면은 그 칸만 다시 칠한다
  function styleCells(api, cells, key, val) {
    if (!cells.length) return; api.push();
    for (const c of cells) { if (val == null || val === '') delete c[key]; else c[key] = val; const td = api.host.querySelector(`.xtc[data-cid="${CSS.escape(c.id)}"]`); if (td) paintCell(api, td, c); }
    api.dirty();
  }

  // ---------- 손잡이·더하기 막대 ----------
  function placeGrips(d, td) {
    const rh = d.querySelector(':scope > .xtrh'), ch = d.querySelector(':scope > .xtch'), xtw = d.querySelector(':scope > .xtw'); if (!rh || !ch || !xtw) return;
    const dr = d.getBoundingClientRect(), tr = td.getBoundingClientRect(), wr = xtw.getBoundingClientRect(), t = td.closest('table').getBoundingClientRect();
    rh.hidden = false; rh.style.left = (Math.max(t.left, wr.left) - dr.left - 7) + 'px'; rh.style.top = (tr.top - dr.top + tr.height / 2 - 11) + 'px';
    const cx = tr.left + tr.width / 2; ch.hidden = cx < wr.left || cx > wr.right; ch.style.left = (cx - dr.left - 11) + 'px'; ch.style.top = (t.top - dr.top - 7) + 'px';
    d._gripTd = td; rh._td = td; ch._td = td;
  }
  function hideGrips(d) { if (!d) return; d.querySelectorAll(':scope > .xtg').forEach(g => { g.hidden = true; }); d._gripTd = null; }
  let hoverD = null;
  // 마우스가 표 위를 지날 때: 그 칸의 줄·칸 손잡이, 칸 오른쪽 경계면 폭 바꾸기 커서
  function hover(api, e) {
    if (api.readOnly || e.pointerType === 'touch') return;
    const d = e.target.closest && e.target.closest('.blk.t-table');
    if (hoverD && hoverD !== d) { const fd = focusD(api); if (fd !== hoverD) hideGrips(hoverD); else if (fd && fd._focusTd) placeGrips(fd, fd._focusTd); hoverD = null; }
    if (!d || api.dragging()) return; hoverD = d;
    const td = e.target.closest('.xtc');
    if (td && d.contains(td)) { placeGrips(d, td); const r = td.getBoundingClientRect(); td.closest('table').classList.toggle('xrsz', e.clientX >= r.right - EDGE && e.clientX <= r.right + 2); }
  }
  const focusD = api => { const a = document.activeElement; const ct = a && a.closest && a.closest('.xtct'); return ct && api.host.contains(ct) ? ct.closest('.blk.t-table') : null; };
  // 커서가 칸에 들어가면(터치 기기도) 그 칸의 손잡이
  function focusIn(api, e) { const ct = e.target.closest && e.target.closest('.xtct'); if (!ct || api.readOnly) return; const d = ct.closest('.blk.t-table'), td = ct.closest('.xtc'); d._focusTd = td; placeGrips(d, td); }
  function focusOut(api, e) { const ct = e.target.closest && e.target.closest('.xtct'); if (!ct) return; const d = ct.closest('.blk.t-table'); setTimeout(() => { if (focusD(api) !== d && hoverD !== d && !(api.pop() && api.pop()._tbl === d)) hideGrips(d); }, 0); }

  // ---------- 누르기 (편집기의 pointerdown·click이 넘긴다) ----------
  // 칸 오른쪽 경계 끌기 = 열 너비. true면 이 누름을 가져감
  function down(api, e) {
    if (api.readOnly) return false;
    if (e.target.closest('.xtadd, .xtg')) { e.preventDefault(); return true; }   // 단추: 커서를 지키고 click에서 처리
    const td = e.target.closest('.xtc'); if (!td || (e.pointerType === 'mouse' && e.button !== 0)) return false;
    const r = td.getBoundingClientRect(); if (!(e.clientX >= r.right - EDGE && e.clientX <= r.right + 2)) return false;
    const d = td.closest('.blk.t-table'), tl = api.locate(d.dataset.id); if (!tl) return false;
    e.preventDefault(); resizeCol(api, tl, d, td.cellIndex, e); return true;
  }
  function resizeCol(api, tl, d, ci, e) {
    const tb = tl.b, before = api.snap(), w0 = tb.colw ? tb.colw.slice() : widthsNow(api, tb); if (!w0) return;
    const t = d.querySelector('.xtb'), inn = d.querySelector('.xtin'), cols = [...t.querySelectorAll('col')], sx = e.clientX, pid = e.pointerId;
    t.classList.add('xfix', 'xres'); let w = w0.slice(), moved = false;
    const apply = () => { cols.forEach((c, i) => { c.style.width = w[i] + 'px'; }); const s = w.reduce((a, x) => a + x, 0); t.style.width = s + 'px'; inn.style.width = s + 'px'; };
    apply();
    const mv = ev => { if (ev.pointerId !== pid) return; const dx = ev.clientX - sx; if (!moved && Math.abs(dx) < 2) return; moved = true; ev.preventDefault(); w = w0.slice(); w[ci] = Math.max(MINW, Math.round(w0[ci] + dx)); apply(); };
    const revert = () => { t.classList.remove('xres'); if (tb.colw) { cols.forEach((c, i) => { c.style.width = tb.colw[i] + 'px'; }); const s0 = tb.colw.reduce((a, x) => a + x, 0); t.style.width = s0 + 'px'; inn.style.width = s0 + 'px'; } else { t.classList.remove('xfix'); cols.forEach(c => { c.style.width = ''; }); t.style.width = ''; inn.style.width = ''; } };
    const up = ev => { if (ev.pointerId !== pid) return; document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); if (!moved || ev.type === 'pointercancel') { revert(); return; } t.classList.remove('xres'); api.push(before); tb.colw = w; api.dirty(); api.endDrag(); };
    document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  }
  function click(api, e) {
    const btn = e.target.closest('.xtadd, .xtg'); if (!btn || api.readOnly) return false;
    const d = btn.closest('.blk.t-table'), tl = d && api.locate(d.dataset.id); if (!tl) return true;
    if (btn.classList.contains('xtar')) { const to = rowAct(api, tl, tl.b.rows.length - 1, 'end'); if (to) focusCell(api, tl.b, to[0], 0, 'start'); return true; }
    if (btn.classList.contains('xtac')) { const to = colAct(api, tl, ncols(tl.b) - 1, 'end'); if (to != null) focusCell(api, tl.b, 0, to, 'start'); return true; }
    const td = btn._td; if (!td || !d.contains(td)) return true; const ri = td.parentElement.rowIndex, ci = td.cellIndex;
    if (api.pop() && api.pop()._anchor === btn) { api.closePop(); return true; }
    menu(api, btn, tl, btn.classList.contains('xtrh') ? 'row' : 'col', ri, ci);
    return true;
  }
  // 칸 우클릭: 그 칸(여러 칸에 걸쳐 글을 골랐으면 고른 칸들)의 글자색·바탕
  function context(api, e) {
    if (api.readOnly) return false; const td = e.target.closest('.xtc'); if (!td) return false;
    const d = td.closest('.blk.t-table'), tl = d && api.locate(d.dataset.id); if (!tl) return false;
    e.preventDefault(); const info = api.selInfo(); const ri = td.parentElement.rowIndex, ci = td.cellIndex;
    const picked = info && info.cells && info.list.length > 1 && info.list.some(x => x.b.id === td.dataset.cid) ? info.list.map(x => x.b) : null;
    menu(api, td, tl, 'cell', ri, ci, picked, { x: e.clientX, y: e.clientY }); return true;
  }

  // ---------- 줄·칸·칸 하나 메뉴 (팝오버) ----------
  function menu(api, anchor, tl, scope, ri, ci, picked, at) {
    const tb = tl.b, nr = tb.rows.length, nc = ncols(tb);
    const cells = scope === 'row' ? tb.rows[ri].cells.slice() : scope === 'col' ? tb.rows.map(r => r.cells[ci]) : (picked || [tb.rows[ri].cells[ci]]);
    const same = key => cells.every(c => (c[key] || '') === (cells[0][key] || '')) ? (cells[0][key] || '') : null;
    const head = scope === 'row' ? `줄 ${ri + 1} · 전체` : scope === 'col' ? `칸 ${ci + 1} · 전체(세로줄)` : cells.length > 1 ? `고른 칸 ${cells.length}개` : `칸 하나 (${ri + 1}줄 ${ci + 1}째)`;
    const acts = scope === 'row' ? `<div class="bmrow"><span class="mh">넣기</span><span class="bmg"><button class="bmb" data-ta="above">위에</button><button class="bmb" data-ta="below">아래에</button></span></div>
      <div class="bmrow"><span class="mh">옮기기</span><span class="bmg"><button class="bmb" data-ta="up" title="위로 (칸 안에서 Alt+↑)" ${ri === 0 ? 'disabled' : ''}>${Icons.ui('up')}</button><button class="bmb" data-ta="down" title="아래로 (칸 안에서 Alt+↓)" ${ri === nr - 1 ? 'disabled' : ''}>${Icons.ui('down')}</button></span></div>`
      : scope === 'col' ? `<div class="bmrow"><span class="mh">넣기</span><span class="bmg"><button class="bmb" data-ta="before">왼쪽에</button><button class="bmb" data-ta="after">오른쪽에</button></span></div>
      <div class="bmrow"><span class="mh">옮기기</span><span class="bmg"><button class="bmb xtl" data-ta="left" title="왼쪽으로" ${ci === 0 ? 'disabled' : ''}>${Icons.ui('up')}</button><button class="bmb xtl" data-ta="right" title="오른쪽으로" ${ci === nc - 1 ? 'disabled' : ''}>${Icons.ui('down')}</button></span></div>
      <div class="bmrow"><span class="mh">열 너비</span><span class="bmg"><button class="bmb" data-ta="fit" title="${tb.colw ? '끌어서 바꾼 칸 폭을 처음처럼 — 문서 폭에 맞춰 똑같이(머리 칸은 좁게)' : '지금은 문서 폭에 맞춰져 있습니다 — 칸 경계를 끌어 폭을 바꾸면 여기서 되돌립니다'}">맞추기 (표 전체)</button></span></div>` : '';
    const foot = scope === 'row' ? `<div class="bmrow acts"><button class="bmb" data-ta="dup" title="칸 안에서 Ctrl+D">${Icons.ui('copy')}<span>줄 복제</span></button><span class="spacer"></span><button class="bmb danger" data-ta="del" ${nr === 1 ? 'disabled title="줄이 하나뿐입니다 — 표를 지우려면 블록 손잡이 메뉴에서"' : ''}>${Icons.ui('trash')}<span>줄 지우기</span></button></div>`
      : scope === 'col' ? `<div class="bmrow acts"><button class="bmb" data-ta="dup">${Icons.ui('copy')}<span>칸 복제</span></button><span class="spacer"></span><button class="bmb danger" data-ta="del" ${nc === 1 ? 'disabled title="칸이 하나뿐입니다 — 표를 지우려면 블록 손잡이 메뉴에서"' : ''}>${Icons.ui('trash')}<span>칸 지우기</span></button></div>` : '';
    const html = `<div class="mh">${head}</div>${acts}<div class="mh">글자색</div>${api.swrow('c', api.COLORS, same('c'), false)}<div class="mh">바탕</div>${api.swrow('bg', api.BGS, same('bg'), true)}${foot}`;
    const p = api.popover(anchor, html, 'bm xtm'); p._anchor = anchor; p._tbl = anchor.closest('.blk.t-table');
    if (at) { const hr = api.host.getBoundingClientRect(); p.style.left = Math.max(0, Math.min(at.x - hr.left, api.host.clientWidth - p.offsetWidth)) + 'px'; p.style.top = (at.y - hr.top + 6) + 'px'; }
    const caretBack = () => { const c = cells[0]; const ct = api.btOf(c.id); if (ct && !api.isTouch()) api.setCaret(ct, api.readText(ct).length); };
    p.addEventListener('click', e => {
      const t = e.target.closest('[data-ta], .swb'); if (!t || t.disabled) return;
      if (t.dataset.more) {
        const key = t.dataset.more, alpha = t.dataset.alpha === '1', r = t.getBoundingClientRect(); api.closePop();
        const tds = cells.map(c => api.host.querySelector(`.xtc[data-cid="${CSS.escape(c.id)}"]`));
        const preview = v => cells.forEach((c, i) => { if (tds[i]) paintCell(api, tds[i], v === undefined ? c : { ...c, [key]: v }); });
        const cur = same(key);
        api.pickColor({ x: r.left, y: r.bottom + 8, value: /^#/.test(cur || '') ? cur : (key === 'bg' ? '#CB912F33' : '#3A5BA0'), alpha, title: key === 'bg' ? '칸 바탕' : '칸 글자색',
          onPreview: preview, onCancel: () => preview(undefined), onPick: v => { preview(undefined); styleCells(api, cells, key, v); } });
        return;
      }
      if (t.dataset.k) { api.closePop(); styleCells(api, cells, t.dataset.k, t.dataset.v || null); caretBack(); return; }
      const a = t.dataset.ta; api.closePop();
      if (a === 'fit') { if (!tb.colw) { api.toast('이미 문서 폭에 맞춰져 있습니다. 칸 경계를 끌어 폭을 바꾼 뒤에 쓰면 처음처럼 돌아갑니다.', 3600); caretBack(); return; } api.push(); delete tb.colw; api.render(); api.dirty(); caretBack(); return; }   // 열 너비 맞추기(블록 손잡이 메뉴와 같음)
      if (scope === 'row') { const to = rowAct(api, tl, ri, a); if (to) focusCell(api, tb, to[0], to[1] == null ? ci : to[1], to[1] == null ? 'end' : 'start'); }
      else { const to = colAct(api, tl, ci, a); if (to != null) focusCell(api, tb, ri, to, a === 'left' || a === 'right' ? 'end' : 'start'); }
    });
    return p;
  }

  // ---------- 키 (칸 안. Esc 빼고 전부 여기서 — 블록용 Enter·Backspace·Tab·화살표가 칸에 번지지 않게) ----------
  function key(api, e, loc) {
    const { tb, tl, ri, ci } = loc, nr = tb.rows.length, nc = ncols(tb), mod = e.ctrlKey || e.metaKey;
    const info = api.selInfo(), multi = !!(info && info.cells && info.list.length > 1);
    if (multi) {   // 여러 칸에 걸친 고르기: 지우기는 칸마다 고른 글자만, 그 밖의 키는 고르기를 앞쪽으로 접는다
      if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); api.push(); for (const x of info.list) x.b.runs = api.mergeRuns([...api.sliceRuns(x.b.runs, 0, x.s), ...api.sliceRuns(x.b.runs, x.e)]); api.render(); const f = info.list[0]; const ct = api.btOf(f.b.id); if (ct) api.setCaret(ct, f.s); api.dirty(); return; }
      if (!mod && (e.key.length === 1 || e.key === 'Enter' || e.key === 'Tab')) { e.preventDefault(); const f = info.list[0]; const ct = api.btOf(f.b.id); if (ct) api.setCaret(ct, f.s); return; }
    }
    const off = api.caretOffset(loc.bt), len = api.readText(loc.bt).length, sel = api.hasSelection();
    const go = (r, c, at) => focusCell(api, tb, r, c, at);
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) { if (ci > 0) go(ri, ci - 1); else if (ri > 0) go(ri - 1, nc - 1); return; }
      if (ci < nc - 1) go(ri, ci + 1); else if (ri < nr - 1) go(ri + 1, 0); else { const to = rowAct(api, tl, ri, 'end'); if (to) go(to[0], 0, 'start'); }   // 마지막 칸에서 Tab = 줄 더하기
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault(); if (mod) return;
      if (e.shiftKey) { api.lineBreak(loc); return; }   // 칸 안 줄 바꿈
      enter(api, loc); return;
    }
    if ((e.key === 'Backspace' && !sel && off === 0) || (e.key === 'Delete' && !sel && off === len)) { e.preventDefault(); return; }   // 칸끼리는 합치지 않는다
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (e.shiftKey) return;
      const s = window.getSelection(); if (!s.rangeCount) return; const r = s.getRangeAt(0).cloneRange(); r.collapse(false); let rect = r.getBoundingClientRect(); const br = loc.bt.getBoundingClientRect(); if (!rect.height) rect = br;
      const lh = parseFloat(getComputedStyle(loc.bt).lineHeight) || 28, atTop = rect.top - br.top < lh * 0.7, atBottom = br.bottom - rect.bottom < lh * 0.7;
      if (e.key === 'ArrowUp' && atTop) { e.preventDefault(); if (ri > 0) go(ri - 1, ci); else api.neighbor(tb.id, -1); }
      if (e.key === 'ArrowDown' && atBottom) { e.preventDefault(); if (ri < nr - 1) go(ri + 1, ci); else api.neighbor(tb.id, 1); }
      return;
    }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.shiftKey && !e.altKey && !sel) {
      if (e.key === 'ArrowLeft' && off === 0) { e.preventDefault(); if (ci > 0) go(ri, ci - 1); else if (ri > 0) go(ri - 1, nc - 1); else api.neighbor(tb.id, -1); }
      if (e.key === 'ArrowRight' && off === len) { e.preventDefault(); if (ci < nc - 1) go(ri, ci + 1, 'start'); else if (ri < nr - 1) go(ri + 1, 0, 'start'); else api.neighbor(tb.id, 1); }
    }
  }
  // Enter: 아래 칸, 마지막 줄이면 표 밖 다음 글(사파리처럼 키 이벤트 없이 줄 나누기가 들어와도 편집기가 여기로 넘긴다)
  function enter(api, loc) { if (loc.ri < loc.tb.rows.length - 1) focusCell(api, loc.tb, loc.ri + 1, loc.ci); else api.exitAfter(loc.tb.id); }
  // Alt+↑↓(줄 옮기기)·Ctrl+D(줄 복제): 편집기의 블록 단축키 대신
  function rowKey(api, loc, act) { const off = api.caretOffset(loc.bt) || 0; const to = rowAct(api, loc.tl, loc.ri, act); if (to) focusCell(api, loc.tb, to[0], loc.ci, off); }

  // ---------- 붙여 넣기 ----------
  // 탭이 든 글(엑셀·구글 시트·노션 표 복사) = 지금 칸부터 칸칸이(모자라면 줄·칸을 늘린다). 그 밖에는 칸 안에 글자로(줄 바꿈 그대로)
  function paste(api, loc, raw) {
    const info = api.selInfo(); if (info && info.cells && info.list.length > 1) { const f = info.list[0]; const ct = api.btOf(f.b.id); if (ct) api.setCaret(ct, f.s); loc = cellAt(api, ct) || loc; }
    const textIn = String(raw).replace(/\r\n?/g, '\n');
    if (!textIn.includes('\t')) { api.push(); api.insertAtCaret(textIn); const o = api.caretOffset(loc.bt); loc.b.runs = api.readRuns(loc.bt); api.paintRuns(loc.bt, loc.b); api.setCaret(loc.bt, o); api.dirty(); return; }
    const lines = textIn.replace(/\n+$/, '').split('\n').map(l => l.split('\t')); const tb = loc.tb;
    api.push();
    while (tb.rows.length < loc.ri + lines.length) tb.rows.push(rowOf(ncols(tb)));
    const needC = loc.ci + Math.max(...lines.map(l => l.length)); while (ncols(tb) < needC) addCol(tb, ncols(tb), 0);
    let n = 0; lines.forEach((cs, i) => cs.forEach((t, j) => { tb.rows[loc.ri + i].cells[loc.ci + j].runs = [{ t }]; n++; }));
    api.render(); const last = lines[lines.length - 1]; focusCell(api, tb, loc.ri + lines.length - 1, loc.ci + last.length - 1); api.dirty();
    if (n > 1) api.toast(`칸 ${n}개에 붙였습니다.`);
  }

  // ---------- 블록 손잡이 메뉴의 '표' 줄 ----------
  const menuRow = b => `<div class="bmrow"><span class="mh">표 ${b.rows.length}×${ncols(b)}</span><span class="bmg"><button class="bmb ${b.hr ? 'on' : ''}" data-act="thr" title="첫 줄을 머리로(낮은 줄 — 글자 작고 옅게, 옅은 바탕)">머리 줄</button><button class="bmb ${b.hc ? 'on' : ''}" data-act="thc" title="첫 칸을 머리로(좁은 칸 — 글자 작고 옅게, 옅은 바탕)">머리 칸</button><button class="bmb" data-act="tfit" ${b.colw ? '' : 'disabled'} title="${b.colw ? '끌어서 바꾼 칸 폭을 처음처럼(문서 폭에 맞춰 똑같이, 머리 칸은 좁게)' : '지금은 문서 폭에 맞춰져 있음 — 칸 경계를 끌어 폭을 바꾸면 켜짐(칸 손잡이 메뉴에도 있음)'}">열 너비 맞추기</button></span></div>`;
  function blockAct(api, b, act) {
    api.push();
    if (act === 'thr') { if (b.hr) delete b.hr; else b.hr = true; }
    if (act === 'thc') { if (b.hc) delete b.hc; else b.hc = true; }
    if (act === 'tfit') delete b.colw;
    api.render(); api.dirty(); api.focusHost();   // 메뉴로 바꾼 뒤에도 Ctrl+Z가 편집기에 닿게(커서는 두지 않음)
  }

  return { enter, make, norm, text, charCount, firstText, findCell, reid, cellsBetween, render, cellAt, focusCell, rowKey, key, paste, down, click, context, hover, focusIn, focusOut, menuRow, blockAct, ncols };
})();
