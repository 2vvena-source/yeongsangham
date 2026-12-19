/* ============================================================
   snip.js · 메모 보드 — 복사 · 붙여넣기용(v8.2 — 작가 12/17 12:24 ‘복사 붙여넣기 용 메모 보드(여러 개 가능해야 함. 조각글처럼)’ · 13:29 ‘페이지 가능 · 여러 메모’)
     위젯 { kind: 'snip', zone, x, y, w, h, z, hidden, name, pin?(작품 내내 — side.js), pages: [{ id, name, rows: [{ id, t(복사할 글), n(곁말 — 안 써도 됨) }] }] }
     줄 누르기 = 그 글을 복사(‘✓ 복사함’) · 마우스를 올리면 ‘넣기’(원고 화면이면 — 쓰던 자리, 없으면 지금 화 원고 끝) · 복사 단추 · 두 번 = 고치기(글 · 곁말) ·
     ＋ 한 줄(Enter = 다음 줄 · Esc = 그만) · 판을 고른 채 Ctrl+V = 붙인 글을 줄마다 쌓음(탭으로 나뉜 줄은 곁말로) · 끌어서 차례(마우스 · 펜) · 우클릭(손가락은 길게) = 줄 메뉴.
     줄을 눌러도 원고 글의 커서는 그대로(.sd-keep — side.js). 페이지는 무드보드와 같은 띠(side.js).
   ============================================================ */
const Snip = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const short = (s, n = 18) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const isSnip = w => !!w && w.kind === 'snip' && !w.trashed;
  const blankPage = () => ({ id: 'p1', name: '', rows: [] });
  const pagesOf = w => (w && Array.isArray(w.pages) && w.pages.length ? w.pages : [blankPage()]);
  const pageOf = (w, pid) => { const ps = pagesOf(w), id = pid || Side.pidOf(w); return ps.find(p => p.id === id) || ps[0]; };
  const rowsOf = (w, pid) => (pageOf(w, pid).rows || []).filter(r => r && r.id);
  const count = w => (isSnip(w) ? rowsOf(w).length : 0);
  const rowOf = (wid, rid) => { const w = S.items[wid]; return isSnip(w) ? rowsOf(w).find(r => r.id === rid) || null : null; };
  function change(wid, label, fn, o = {}) {
    const w = S.items[wid]; if (!isSnip(w)) return null;
    const nw = jcopy(w); nw.pages = jcopy(pagesOf(w));
    const pg = nw.pages.find(p => p.id === (o.pid || Side.pidOf(w))) || nw.pages[0]; pg.rows = (pg.rows || []).filter(r => r && r.id);
    if (fn(nw, pg) === false) return null;
    tx(label, put => put('items', wid, nw), { quiet: !o.loud });
    return nw;
  }

  /* ---------- 그리기 ---------- */
  function fill(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return;
    b.classList.add('sn-b'); b._sig = '';
    b.innerHTML = `<ul class="sn-rows sd-keep" role="list" aria-label="복사할 줄"></ul><p class="sn-empty"></p><div class="sn-f"><button type="button" class="sn-add">${ic('plus')}<span>한 줄</span></button><span class="hint">붙여넣으면 줄로 쌓여요</span></div><div class="mb-pgs" role="tablist" aria-label="페이지"></div>`;
    wire(e, b);
    if (e.dataset) e.dataset.sig = '';
  }
  const rowHtml = r => `<li class="sn-r" data-r="${esc(r.id)}" title="누르면 복사 · 두 번 누르면 고치기 · 우클릭 메뉴"><span class="tx">${esc(r.t || '')}</span>${r.n ? `<span class="nt">${esc(r.n)}</span>` : ''}<button type="button" class="ins" title="${M.ms()}에 넣기 — 쓰던 자리(커서), 없으면 지금 화 ${M.ms()} 끝">${ic('insert')}<span>넣기</span></button><button type="button" class="cp" title="복사" aria-label="복사">${ic('copy')}</button></li>`;
  function paint(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return; if (!b.classList.contains('sn-b')) fill(e, w);
    if ($('.sn-r.editing', b)) return;   // 고치는 줄이 있으면 그대로(끝나면 다시)
    const pid = Side.pidOf(w), rs = rowsOf(w, pid), ps = pagesOf(w);
    const sig = JSON.stringify([pid, rs, ps.map(p => [p.id, p.name || ''])]); if (b._sig === sig) return; b._sig = sig;
    $('.sn-rows', b).innerHTML = rs.map(rowHtml).join('');
    const em = $('.sn-empty', b); em.hidden = rs.length > 0; em.textContent = '빈 보드예요 — ‘＋ 한 줄’로 쓰거나, 고른 채 Ctrl+V로 여러 줄을 한꺼번에(이름 · 호칭 · 자주 쓰는 말 · 기호)';
    $('.mb-pgs', b).innerHTML = Side.pagesHtml(w);
  }
  // 화 보드 카드의 작은 줄들
  function mini(w, n = 3) { const rs = rowsOf(w); return rs.length ? `<ul class="sn-mini">${rs.slice(0, n).map(r => `<li><span>${esc(r.t || '')}</span>${r.n ? `<i>${esc(r.n)}</i>` : ''}</li>`).join('')}${rs.length > n ? `<li class="more">… ${rs.length - n}줄 더</li>` : ''}</ul>` : '<p class="mb-mini0">빈 보드</p>'; }

  /* ---------- 손길 ---------- */
  function wire(e, b) {
    if (b._sw) return; b._sw = 1;
    const wid = () => e.dataset.wb, ul = $('.sn-rows', b);
    ul.addEventListener('click', ev => {
      const li = ev.target.closest('.sn-r'); if (!li || li.classList.contains('editing')) return; ev.stopPropagation();
      if (ev.target.closest('.ins')) { insert(wid(), li.dataset.r); return; }
      copyRow(wid(), li.dataset.r, li);
    });
    ul.addEventListener('dblclick', ev => { const li = ev.target.closest('.sn-r'); if (!li || li.classList.contains('editing') || ev.target.closest('button')) return; ev.stopPropagation(); editRow(e, wid(), li.dataset.r); });
    ul.addEventListener('contextmenu', ev => { const li = ev.target.closest('.sn-r'); if (!li || li.classList.contains('editing')) return; ev.preventDefault(); ev.stopPropagation(); rowMenu(e, wid(), li.dataset.r, ev.clientX, ev.clientY); });
    U.longPress(ul, ev => { const li = ev.target.closest && ev.target.closest('.sn-r'); if (li && !li.classList.contains('editing')) rowMenu(e, wid(), li.dataset.r, ev.clientX, ev.clientY); });
    b.addEventListener('click', ev => { if (ev.target.closest('.sn-add')) { ev.stopPropagation(); editRow(e, wid(), null); } });
    Side.wirePages($('.mb-pgs', b), wid);
    // 끌어서 줄 차례(마우스 · 펜)
    let s = null, y0 = 0, dl = null;
    ul.addEventListener('pointerdown', ev => { y0 = ev.clientY; dl = ev.target.closest('.sn-r'); });
    U.drag(ul, {
      skip: ev => ev.pointerType === 'touch' || !ev.target.closest('.sn-r') || !!ev.target.closest('button, input, .editing'),
      onStart: () => { if (!dl || !ul.contains(dl)) return; s = { li: dl, y0, line: el('<i class="sn-line" aria-hidden="true"></i>'), at: -1 }; dl.classList.add('sn-lift'); document.body.classList.add('vb-dragging'); },
      onMove: m => { if (!s) return; s.li.style.transform = `translateY(${m.clientY - s.y0}px)`; const rows = $$('.sn-r', ul).filter(x => x !== s.li); let at = rows.length; for (let i = 0; i < rows.length; i++) { const r = rows[i].getBoundingClientRect(); if (m.clientY < r.top + r.height / 2) { at = i; break; } } s.at = at; if (rows[at]) rows[at].before(s.line); else ul.appendChild(s.line); },
      onEnd: () => { const d = s; s = null; if (!d) return; d.li.classList.remove('sn-lift'); d.li.style.transform = ''; d.line.remove(); document.body.classList.remove('vb-dragging'); if (d.at >= 0) moveRow(wid(), d.li.dataset.r, d.at); }
    });
  }
  async function copyRow(wid, rid, li) {
    const r = rowOf(wid, rid); if (!r || !r.t) return;
    await Side.copy(r.t, `‘${short(r.t)}’${eulOf(short(r.t))} 복사했어요`);
    if (!li || !li.isConnected) return;
    li.classList.add('ok'); let m = $('.okm', li); if (!m) { m = el(`<span class="okm">${ic('check')}복사함</span>`); li.appendChild(m); }
    clearTimeout(li._ok); li._ok = setTimeout(() => { li.classList.remove('ok'); if (m.isConnected) m.remove(); }, 1400);
  }
  function insert(wid, rid) { const r = rowOf(wid, rid); if (!r || !r.t) return; Story.insertText(r.t, { what: `‘${short(r.t)}’` }); }
  // 줄 고치기 — 그 줄이 칸 둘(글 · 곁말)로 · Enter = 저장(새 줄이면 다음 줄을 또) · Esc = 그만 · 글을 비우면 그 줄을 지움
  function editRow(e, wid, rid) {
    const b = $(':scope > .wbw-b', e), ul = b && $('.sn-rows', b); if (!ul) return;
    const old = $('.sn-r.editing', ul); if (old) { const i0 = $('.sn-it', old); if (i0) i0.focus(); return; }
    const r = rid ? rowOf(wid, rid) : { t: '', n: '' }; if (!r) return;
    let li = rid ? $(`.sn-r[data-r="${CSS.escape(rid)}"]`, ul) : null;
    if (!li) { li = el('<li class="sn-r"></li>'); ul.appendChild(li); $('.sn-empty', b).hidden = true; }
    li.classList.add('editing'); li.innerHTML = '<input class="sn-it" type="text" placeholder="복사할 글"><input class="sn-in" type="text" placeholder="곁말(안 써도 돼요)">';
    const it = $('.sn-it', li), inn = $('.sn-in', li); it.value = r.t || ''; inn.value = r.n || '';
    let done = false;
    const finish = (save, again) => {
      if (done) return; done = true;
      const t = it.value.replace(/\s+$/, ''), n = inn.value.trim();
      li.classList.remove('editing'); b._sig = '';
      if (save && rid && !t.trim()) change(wid, `‘${short(r.t)}’ 줄을 지웠어요`, (nw, pg) => { pg.rows = pg.rows.filter(x => x.id !== rid); }, { loud: true });
      else if (save && t.trim() && (t !== (r.t || '') || n !== (r.n || ''))) {
        if (rid) change(wid, null, (nw, pg) => { const x = pg.rows.find(q => q.id === rid); if (!x) return false; x.t = t; x.n = n; });
        else change(wid, null, (nw, pg) => { pg.rows.push({ id: U.uid('r'), t, n }); });
      }
      if (!rid) li.remove();
      const w = S.items[wid]; if (w) paint(e, w);
      if (again && save && t.trim() && !rid) requestAnimationFrame(() => editRow(e, wid, null));
    };
    const key = ev => {
      ev.stopPropagation(); if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Enter') { ev.preventDefault(); finish(true, true); }
      else if (ev.key === 'Escape') { ev.preventDefault(); finish(false); }
    };
    it.addEventListener('keydown', key); inn.addEventListener('keydown', key);
    li.addEventListener('focusout', ev => { if (!li.contains(ev.relatedTarget)) setTimeout(() => { if (!li.contains(document.activeElement)) finish(true); }, 0); });
    [it, inn].forEach(x => { x.addEventListener('paste', ev => ev.stopPropagation()); x.addEventListener('pointerdown', ev => ev.stopPropagation()); });
    it.focus(); if (it.value) it.select();
  }
  function moveRow(wid, rid, at) {
    change(wid, null, (nw, pg) => { const i = pg.rows.findIndex(x => x.id === rid); if (i < 0) return false; const [r] = pg.rows.splice(i, 1); const j = Math.max(0, Math.min(at, pg.rows.length)); if (j === i) { pg.rows.splice(i, 0, r); return false; } pg.rows.splice(j, 0, r); });
  }
  function nudge(wid, rid, d) { const w = S.items[wid], rs = w ? rowsOf(w) : [], i = rs.findIndex(x => x.id === rid); if (i < 0 || i + d < 0 || i + d >= rs.length) return; moveRow(wid, rid, i + d); }
  function delRow(wid, rid) { const r = rowOf(wid, rid); if (!r) return; change(wid, `‘${short(r.t)}’ 줄을 지웠어요`, (nw, pg) => { pg.rows = pg.rows.filter(x => x.id !== rid); }, { loud: true }); }
  async function rowMenu(e, wid, rid, x, y) {
    const w = S.items[wid], rs = w ? rowsOf(w) : [], i = rs.findIndex(q => q.id === rid), r = rs[i]; if (!r) return;
    const can = Side.canInsert();
    const it = await U.menu([{ header: short(r.t, 26) }, { id: 'copy', label: '복사', icon: 'copy', hint: '누르기' }, { id: 'ins', label: `${M.ms()}에 넣기`, icon: 'insert', dim: !can, hint: can ? '쓰던 자리' : `${M.ms()} 화면에서` }, { id: 'edit', label: '고치기', icon: 'edit', hint: '두 번 누르기' }, 'sep', { id: 'up', label: '위로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '아래로', icon: 'down', dim: i >= rs.length - 1 }, 'sep', { id: 'del', label: '이 줄 지우기', icon: 'trash', danger: true }], x, y);
    if (it === 'copy') copyRow(wid, rid, $(`.sn-r[data-r="${CSS.escape(rid)}"]`, e));
    else if (it === 'ins' && can) insert(wid, rid);
    else if (it === 'edit') editRow(e, wid, rid);
    else if (it === 'up') nudge(wid, rid, -1); else if (it === 'down') nudge(wid, rid, 1);
    else if (it === 'del') delRow(wid, rid);
  }
  // 붙인 글 → 줄(빈 줄은 건너뜀 · 탭 뒤는 곁말)
  function addLines(wid, text) {
    const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n').map(l => l.replace(/\s+$/, '')).filter(l => l.trim()).slice(0, 200); if (!lines.length) return 0;
    change(wid, null, (nw, pg) => { lines.forEach(l => { const [t, ...rest] = l.split('\t'); pg.rows.push({ id: U.uid('r'), t: t.trim(), n: rest.join(' ').trim() }); }); });
    const w = S.items[wid]; U.toast(`‘${short(w ? Canvas.title(w) : '메모 보드', 14)}’에 ${lines.length}줄을 쌓았어요`, 2600, { label: '되돌리기', fn: undo });
    return lines.length;
  }
  const menuItems = () => [{ id: 'snadd', label: '한 줄 더하기', icon: 'plus' }, { id: 'pgadd', label: '페이지 더하기', icon: 'plus' }];
  function onMenu(id) { const e = Canvas.elOf(id); if (e && $(':scope > .wbw-b.sn-b', e)) { if (e.classList.contains('fold')) Side.toggleFold(id); requestAnimationFrame(() => editRow(Canvas.elOf(id) || e, id, null)); } return true; }

  /* ---------- 판에서 — 고른 메모 보드에 Ctrl+V = 줄로 ---------- */
  const typing = t => !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''));
  document.addEventListener('paste', ev => {
    const id = Canvas.V.sel, w = S.items[id]; if (!isSnip(w) || typing(ev.target) || typing(document.activeElement) || document.querySelector('.backdrop, body > .menu')) return;
    const e = Canvas.elOf(id); if (!e || !(e.classList.contains('wbw') || e.classList.contains('sd-w'))) return;
    const dt = ev.clipboardData, t = dt ? dt.getData('text/plain') : ''; if (!t || !t.trim()) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); addLines(id, t);
  }, true);

  return { isSnip, blankPage, pagesOf, rowsOf, count, fill, paint, mini, addLines, editRow, menuItems, onMenu };
})();
