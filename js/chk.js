/* ============================================================
   chk.js · 체크리스트(v8.3 — 작가 12/18 01:24 ‘체크리스트 기능(항목끼리 순서 바꾸는 것도 가능해야 함) · 체크 부분은 원이 아니라
            끝이 둥근 사각형 · 위젯 예쁘게’ · 01:32 ‘이 위젯은 영상함 · 스크랩존에서도(나중에 인풋존에도)’)
     위젯 { kind: 'chk', zone, x, y, w, h, z, hidden, name, pin?(작품 내내 — side.js), hideDone?(다 한 것 접기),
            pages: [{ id, name, items: [{ id, t(할 일), d(다 함 1), l(들여쓰기 1) }] }] }
     손길: 둥근 네모 누르기 = 다 함 / 안 함(체크가 그려지고 글에 줄) · 글 누르기 = 그 자리에서 고치기
       (Enter = 아래에 새 줄 · Tab / Shift+Tab = 들여쓰기 · ↑↓ = 위아래 줄로 · Alt+↑↓ = 줄 옮기기 · 빈 줄에서 Backspace = 지우기 · Esc = 그만) ·
       끌어서 차례(다른 줄이 비켜 줌 — 마우스 · 펜은 줄 어디서나, 손가락은 왼쪽 손잡이) · 우클릭(손가락은 길게) = 줄 메뉴 ·
       판을 고른 채 Ctrl+V = 줄마다 할 일(‘- ’ · ‘1.’ · ‘[ ]’ · ‘[x]’ · ‘☐ ☑’ 표시는 알아서 — [x] · ☑는 다 한 것으로).
     머리: 다 한 수 / 전체 · 가는 진행 막대(다 하면 초록 · ‘다 했어요’) · 눈 단추 = 다 한 것 접기.
   v8.4 더 쉽게(작가 12/18 ‘디자인은 마음에 드는데 여러모로 만들고 하는 게 헷갈림 — 좀 더 직관적으로’ — 모양은 그대로):
     ① 맨 아래 늘 있는 새 줄 칸(점선 네모 + ‘할 일 추가’) — 누르고 쓰고 Enter = 맨 끝에 한 줄 · 칸은 그대로라 이어서 씀 · Tab = 들여쓴 줄로 · 여러 줄 붙여넣기 = 줄마다 ·
        바깥을 누르면 쓰던 글도 한 줄로(‘＋ 할 일’ 단추 · 귀띔 글 줄은 뺌) ② 글을 누르면 글 그대로 그 자리에서 고침(테 없는 칸 — 밑줄 하나) ③ 새로 만든 체크리스트는 바로 새 줄 칸에 커서 ·
     ④ 페이지 띠는 페이지가 둘 이상일 때만(위젯 메뉴 ‘페이지 더하기’) ⑤ 위젯 메뉴 맨 위 알약 ‘할 일 더하기’ = 새 줄 칸으로.
   ============================================================ */
Icons.UI.checks = '<rect x="3.6" y="4.2" width="6.6" height="6.6" rx="2"/><path d="M5.2 7.6l1.3 1.3 2.2-2.5"/><rect x="3.6" y="13.2" width="6.6" height="6.6" rx="2"/><path d="M13.4 7.5h7M13.4 16.5h7"/>';
Icons.UI.indent = '<path d="M4 6h16M11 12h9M11 18h9M4 10.5l3.5 2.5L4 15.5"/>';
const Chk = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const short = (s, n = 18) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const isChk = w => !!w && w.kind === 'chk' && !w.trashed;
  const blankPage = () => ({ id: 'p1', name: '', items: [] });
  const pagesOf = w => (w && Array.isArray(w.pages) && w.pages.length ? w.pages : [blankPage()]);
  const pageOf = (w, pid) => { const ps = pagesOf(w), id = pid || Side.pidOf(w); return ps.find(p => p.id === id) || ps[0]; };
  const itemsOf = (w, pid) => (pageOf(w, pid).items || []).filter(x => x && x.id);
  const itemOf = (wid, iid) => { const w = S.items[wid]; return isChk(w) ? itemsOf(w).find(x => x.id === iid) || null : null; };
  const stat = (w, pid) => { const xs = isChk(w) ? itemsOf(w, pid) : []; return { n: xs.length, d: xs.filter(x => x.d).length }; };
  const count = w => stat(w).n;
  const countText = w => { const s = stat(w); return s.n ? `${s.d}/${s.n}` : ''; };
  function change(wid, label, fn, o = {}) {
    const w = S.items[wid]; if (!isChk(w)) return null;
    const nw = jcopy(w); nw.pages = jcopy(pagesOf(w));
    const pg = nw.pages.find(p => p.id === (o.pid || Side.pidOf(w))) || nw.pages[0]; pg.items = (pg.items || []).filter(x => x && x.id);
    if (fn(nw, pg) === false) return null;
    tx(label, put => put('items', wid, nw), { quiet: !o.loud });
    return nw;
  }
  const BOX = '<svg class="ck-v" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.7 8.5l2.8 2.8 5.8-6.4"/></svg>';

  /* ---------- 그리기 ---------- */
  function fill(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return;
    b.classList.add('ck-b'); b._sig = '';
    b.innerHTML = `<div class="ck-hd sd-keep"><span class="ck-num"><b>0</b><i>/ 0</i></span><span class="ck-bar" aria-hidden="true"><i></i></span><span class="ck-lab"></span><button type="button" class="ck-hide"></button></div>`
      + `<ul class="ck-list sd-keep" role="list" aria-label="할 일"></ul><p class="ck-empty"></p><p class="ck-hid sd-keep" hidden></p>`
      + `<label class="ck-new sd-keep" data-tip="쓰고 Enter — 맨 끝에 한 줄" data-tip2="Tab = 들여쓴 줄 · 여러 줄을 붙여넣으면 줄마다"><span class="ck-nbox" aria-hidden="true">${ic('plus')}</span><input class="ck-nin" type="text" maxlength="400" placeholder="할 일 추가" enterkeyhint="next" autocomplete="off" aria-label="할 일 추가"></label><div class="mb-pgs" role="tablist" aria-label="페이지"></div>`;
    wire(e, b);
    if (e.dataset) e.dataset.sig = '';
  }
  function itemEl() {
    return el(`<li class="ck-i"><span class="ck-grip" aria-hidden="true">${ic('grip')}</span><button type="button" class="ck-box" role="checkbox" aria-checked="false">${BOX}</button><span class="ck-t"><span class="ck-tx"></span></span><button type="button" class="ck-x" aria-label="이 줄 지우기" data-tip="이 줄 지우기">${ic('x')}</button></li>`);
  }
  function updItem(li, x, hd) {
    if (x.id) li.dataset.i = x.id;
    li.classList.toggle('done', !!x.d); li.classList.toggle('l1', x.l === 1); li.hidden = !!(hd && x.d);
    const tx0 = $('.ck-tx', li); if (tx0.textContent !== (x.t || '')) tx0.textContent = x.t || '';
    const bx = $('.ck-box', li); bx.setAttribute('aria-checked', x.d ? 'true' : 'false'); bx.setAttribute('aria-label', x.d ? '다 했어요 — 누르면 안 한 것으로' : '누르면 다 한 것으로');
  }
  // 줄은 그대로 두고 바뀐 것만 — 체크가 그려지고 줄이 그어지는 움직임이 살아 있게
  function drawList(ul, xs, hd) {
    const have = new Map($$(':scope > .ck-i[data-i]', ul).map(li => [li.dataset.i, li]));
    let prev = null;
    xs.forEach(x => {
      let li = have.get(x.id); if (li) have.delete(x.id); else li = itemEl();
      updItem(li, x, hd);
      const want = prev ? prev.nextElementSibling : ul.firstElementChild;
      if (li !== want) ul.insertBefore(li, want);
      prev = li;
    });
    have.forEach(li => li.remove());
    $$(':scope > .ck-i:not([data-i])', ul).forEach(li => { if (!li.classList.contains('editing')) li.remove(); });
  }
  function paint(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return; if (!b.classList.contains('ck-b')) fill(e, w);
    const pid = Side.pidOf(w), xs = itemsOf(w, pid), ps = pagesOf(w), hd = !!w.hideDone;
    const sig = JSON.stringify([pid, xs, hd, ps.map(p => [p.id, p.name || ''])]); if (b._sig === sig) return;
    const ul = $('.ck-list', b);
    if ($('.ck-i.editing', ul)) { b._sig = ''; return; }   // 고치는 줄이 있으면 그대로(끝나면 다시)
    b._sig = sig;
    const n = xs.length, d = xs.filter(x => x.d).length, all = n > 0 && d === n;
    const hdr = $('.ck-hd', b); hdr.classList.toggle('all', all); hdr.classList.toggle('none', !n);
    $('.ck-num b', b).textContent = String(d); $('.ck-num i', b).textContent = `/ ${n}`;
    $('.ck-bar i', b).style.width = (n ? Math.round(d / n * 100) : 0) + '%';
    $('.ck-lab', b).textContent = !n ? '할 일' : all ? '다 했어요' : `${n - d}개 남음`;
    const hb = $('.ck-hide', b); hb.hidden = !d && !hd; hb.classList.toggle('on', hd); hb.setAttribute('aria-pressed', String(hd));
    hb.dataset.tip = hd ? '다 한 것 보이기' : '다 한 것 접기'; hb.setAttribute('aria-label', hb.dataset.tip); hb.innerHTML = ic(hd ? 'eyeoff' : 'eye');
    drawList(ul, xs, hd);
    const hid = $('.ck-hid', b), hn = hd ? d : 0; hid.hidden = !hn; hid.innerHTML = hn ? `<button type="button" class="ck-show">${ic('eyeoff')}<span>다 한 것 ${hn}개 접어 둠 · 보이기</span></button>` : '';
    const em = $('.ck-empty', b); em.hidden = true; em.textContent = '';   // v8.4 빈 체크리스트 = 머리 ‘할 일’ + 새 줄 칸만(칸이 곧 안내)
    const pg = $('.mb-pgs', b); pg.innerHTML = Side.pagesHtml(w); pg.hidden = ps.length < 2;   // v8.4 페이지 띠는 둘 이상일 때만
  }
  // 화 보드 카드 · 작은 그림
  function mini(w, n = 4) {
    const xs = itemsOf(w); if (!xs.length) return '<p class="mb-mini0">빈 체크리스트</p>';
    const s = stat(w);
    return `<div class="ck-mini"><span class="ck-mbar${s.d === s.n ? ' all' : ''}"><i style="width:${Math.round(s.d / s.n * 100)}%"></i></span><ul>${xs.slice(0, n).map(x => `<li class="${x.d ? 'done' : ''}${x.l ? ' l1' : ''}"><i></i><span>${esc(x.t)}</span></li>`).join('')}${xs.length > n ? `<li class="more">… ${xs.length - n}개 더</li>` : ''}</ul></div>`;
  }

  /* ---------- 손길 ---------- */
  function wire(e, b) {
    if (b._cw) return; b._cw = 1;
    const wid = () => e.dataset.wb, ul = $('.ck-list', b);
    ul.addEventListener('click', ev => {
      const li = ev.target.closest('.ck-i'); if (!li || li.classList.contains('editing') || !li.dataset.i) return;
      if (ev.target.closest('.ck-box')) { ev.stopPropagation(); toggle(wid(), li.dataset.i, li); return; }
      if (ev.target.closest('.ck-x')) { ev.stopPropagation(); delItem(wid(), li.dataset.i); return; }
      if (ev.target.closest('.ck-t')) { ev.stopPropagation(); editItem(e, wid(), li.dataset.i, { at: { x: ev.clientX, y: ev.clientY } }); }   // v8.4 누른 그 글자 자리에 커서
    });
    ul.addEventListener('contextmenu', ev => { const li = ev.target.closest('.ck-i'); if (!li || li.classList.contains('editing') || !li.dataset.i) return; ev.preventDefault(); ev.stopPropagation(); itemMenu(e, wid(), li.dataset.i, ev.clientX, ev.clientY); });
    U.longPress(ul, ev => { const li = ev.target.closest && ev.target.closest('.ck-i'); if (li && li.dataset.i && !li.classList.contains('editing') && !ev.target.closest('.ck-grip')) itemMenu(e, wid(), li.dataset.i, ev.clientX, ev.clientY); });
    wireNew(e, b, wid);
    b.addEventListener('click', ev => {
      if (ev.target.closest('.ck-show')) { ev.stopPropagation(); setHide(wid(), false); return; }
      if (ev.target.closest('.ck-hide')) { ev.stopPropagation(); const w = S.items[wid()]; setHide(wid(), !(w && w.hideDone)); }
    });
    Side.wirePages($('.mb-pgs', b), wid);
    // 끌어서 차례 — 잡은 줄은 손을 따라가고 다른 줄이 비켜 줌
    let s = null, down = null;
    ul.addEventListener('pointerdown', ev => { down = { y: ev.clientY, li: ev.target.closest('.ck-i') }; });
    U.drag(ul, {
      skip: ev => { const li = ev.target.closest('.ck-i'); if (!li || !li.dataset.i || li.classList.contains('editing') || ev.target.closest('.ck-box, .ck-x, input')) return true; return ev.pointerType === 'touch' && !ev.target.closest('.ck-grip'); },
      onStart: () => { s = sortStart(ul, down); },
      onMove: m => { if (s) sortMove(s, m); },
      onEnd: () => { const d = s; s = null; if (d) sortEnd(wid(), d); }
    });
  }
  // v8.4 새 줄 칸 — 쓰고 Enter = 맨 끝에 한 줄(칸은 비우고 그대로 · 이어 쓰기) · Tab = 들여쓴 줄로 · Esc = 그만 · 붙여넣기 여러 줄 = 줄마다 · 바깥 = 쓰던 글도 한 줄
  function wireNew(e, b, wid) {
    const box = $('.ck-new', b), inp = $('.ck-nin', box);
    const commit = () => { const t = inp.value.trim(); if (!t) return false; const l1 = box.classList.contains('l1'); inp.value = ''; addOne(wid(), t, l1); return true; };
    inp.addEventListener('keydown', ev => {
      ev.stopPropagation(); if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
      else if (ev.key === 'Tab') { ev.preventDefault(); box.classList.toggle('l1', !ev.shiftKey); }
      else if (ev.key === 'Escape') { ev.preventDefault(); inp.value = ''; box.classList.remove('l1'); inp.blur(); }
      else if (ev.key === 'ArrowUp' && !inp.value) { const w = S.items[wid()], xs = w ? itemsOf(w).filter(x => !(w.hideDone && x.d)) : []; if (xs.length) { ev.preventDefault(); editItem(e, wid(), xs[xs.length - 1].id, { end: true }); } }
    });
    inp.addEventListener('paste', ev => { ev.stopPropagation(); const t = ev.clipboardData ? ev.clipboardData.getData('text/plain') : ''; const ls = parse(t); if (ls.length < 2) return; ev.preventDefault(); const head = inp.value.trim(); inp.value = ''; addItems(wid(), head ? [{ t: head, d: 0, l: box.classList.contains('l1') ? 1 : 0 }, ...ls] : ls); });
    inp.addEventListener('blur', () => { commit(); if (!inp.value) box.classList.remove('l1'); });
    inp.addEventListener('pointerdown', ev => ev.stopPropagation());
    box.addEventListener('pointerdown', ev => { if (ev.target !== inp) { ev.preventDefault(); ev.stopPropagation(); inp.focus(); } });
  }
  function addOne(wid, t, l1) {
    const id = U.uid('c');
    change(wid, null, (nw, pg) => { const it = { id, t: String(t).slice(0, 400) }; if (l1) it.l = 1; pg.items.push(it); });
    requestAnimationFrame(() => $$(`.ck-i[data-i="${CSS.escape(id)}"]`).forEach(li => { li.classList.remove('ck-born'); void li.offsetWidth; li.classList.add('ck-born'); }));
    return id;
  }
  // 새 줄 칸에 커서(새로 만든 체크리스트 · 메뉴 ‘할 일 더하기’) — 그 위젯이 아직 안 그려졌으면 몇 번 기다림
  function focusNew(wid, tries = 8) {
    const e = Canvas.elOf(wid), inp = e && $('.ck-nin', e);
    if (!inp) { if (tries > 0) setTimeout(() => focusNew(wid, tries - 1), 120); return; }
    if (e.classList.contains('fold')) Side.toggleFold(wid);
    inp.focus({ preventScroll: true }); const r = inp.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 0) inp.scrollIntoView({ block: 'nearest' });
  }
  function sortStart(ul, down) {
    const li = down && down.li; if (!li || !ul.contains(li)) return null;
    const rows = $$(':scope > .ck-i[data-i]', ul).filter(x => !x.hidden), i0 = rows.indexOf(li); if (i0 < 0) return null;
    li.classList.add('ck-lift'); ul.classList.add('ck-sorting'); document.body.classList.add('vb-dragging');
    return { ul, li, rows, i0, to: i0, tops: rows.map(x => x.offsetTop), hs: rows.map(x => x.offsetHeight), y0: down.y };
  }
  function sortMove(s, m) {
    const dy = m.clientY - s.y0, h = s.hs[s.i0];
    s.li.style.transform = `translateY(${dy}px)`;
    const c = s.tops[s.i0] + h / 2 + dy; let to = s.i0;
    for (let j = 0; j < s.rows.length; j++) { if (j === s.i0) continue; const mid = s.tops[j] + s.hs[j] / 2; if (j < s.i0 && c < mid) to = Math.min(to, j); else if (j > s.i0 && c > mid) to = Math.max(to, j); }
    s.to = to;
    s.rows.forEach((x, j) => { if (j === s.i0) return; const sh = s.i0 < to && j > s.i0 && j <= to ? -h : s.i0 > to && j >= to && j < s.i0 ? h : 0; x.style.transform = sh ? `translateY(${sh}px)` : ''; });
  }
  function sortEnd(wid, s) {
    s.ul.classList.remove('ck-sorting'); document.body.classList.remove('vb-dragging');
    s.rows.forEach(x => { x.style.transform = ''; }); s.li.classList.remove('ck-lift');
    if (s.to === s.i0) return;
    const ref = s.rows[s.to], after = s.to > s.i0;
    if (after) ref.after(s.li); else ref.before(s.li);   // 화면은 바로 — 저장은 뒤따라
    moveRel(wid, s.li.dataset.i, ref.dataset.i, after);
  }
  function moveRel(wid, iid, ref, after) {
    change(wid, null, (nw, pg) => { const i = pg.items.findIndex(x => x.id === iid); if (i < 0) return false; const [x] = pg.items.splice(i, 1); const j = pg.items.findIndex(q => q.id === ref); if (j < 0) { pg.items.splice(i, 0, x); return false; } pg.items.splice(after ? j + 1 : j, 0, x); });
  }
  function nudge(wid, iid, d) {
    const w = S.items[wid], xs = w ? itemsOf(w).filter(x => !(w.hideDone && x.d) || x.id === iid) : [], i = xs.findIndex(x => x.id === iid);
    if (i < 0 || i + d < 0 || i + d >= xs.length) return false;
    moveRel(wid, iid, xs[i + d].id, d > 0); return true;
  }
  function toggle(wid, iid, li) {
    const x = itemOf(wid, iid); if (!x) return;
    const nd = !x.d;
    if (li) { li.classList.toggle('done', nd); li.classList.remove('pop'); if (nd) { void li.offsetWidth; li.classList.add('pop'); setTimeout(() => li.classList.remove('pop'), 500); } }
    change(wid, null, (nw, pg) => { const q = pg.items.find(y => y.id === iid); if (!q) return false; if (nd) q.d = 1; else delete q.d; });
    const s = stat(S.items[wid]); const hd = li && li.closest('.ck-b') && $('.ck-hd', li.closest('.ck-b'));
    if (nd && hd && s.n > 1 && s.d === s.n) { hd.classList.remove('yay'); void hd.offsetWidth; hd.classList.add('yay'); setTimeout(() => hd.classList.remove('yay'), 1600); }
  }
  function setHide(wid, v) { const w = S.items[wid]; if (!isChk(w) || !!w.hideDone === !!v) return; const nw = Object.assign({}, w); if (v) nw.hideDone = 1; else delete nw.hideDone; tx(v ? '다 한 것 접기' : '다 한 것 보이기', put => put('items', wid, nw), { quiet: true }); }
  function delItem(wid, iid) { const x = itemOf(wid, iid); if (!x) return; change(wid, `‘${short(x.t) || '빈 줄'}’ 줄을 지웠어요`, (nw, pg) => { pg.items = pg.items.filter(q => q.id !== iid); }, { loud: true }); }
  const neighbor = (wid, iid, d) => { const w = S.items[wid], xs = w ? itemsOf(w).filter(x => !(w.hideDone && x.d)) : [], i = xs.findIndex(x => x.id === iid); return i >= 0 && xs[i + d] ? xs[i + d].id : null; };
  // 그 자리에서 고치기 — 줄이 입력 칸으로
  function editItem(e, wid, iid, o = {}) {
    const b = $(':scope > .wbw-b', e), ul = b && $('.ck-list', b); if (!ul) return;
    const old = $('.ck-i.editing', ul); if (old) { const i0 = $('.ck-in', old); if (i0) i0.focus(); return; }
    const x = iid ? itemOf(wid, iid) : { t: '', l: o.l || 0 }; if (!x) return;
    let li = iid ? $(`.ck-i[data-i="${CSS.escape(iid)}"]`, ul) : null; const temp = !li;
    if (temp) { li = itemEl(); updItem(li, { t: '', l: o.l || 0 }, false); const af = o.after ? $(`.ck-i[data-i="${CSS.escape(o.after)}"]`, ul) : null; if (af) af.after(li); else ul.appendChild(li); $('.ck-empty', b).hidden = true; }
    let at = null;   // v8.4 누른 자리의 글자 차례(글 그대로 고치기 — 전에는 전부 골라짐)
    if (o.at && !temp) { const tx0 = $('.ck-tx', li), cr = document.caretRangeFromPoint ? document.caretRangeFromPoint(o.at.x, o.at.y) : null; if (cr && tx0 && tx0.contains(cr.startContainer)) at = cr.startOffset; else if (tx0) { const r = tx0.getBoundingClientRect(); at = o.at.x < r.left ? 0 : (x.t || '').length; } }
    li.hidden = false; li.classList.add('editing'); const tw = $('.ck-t', li); tw.hidden = true;
    const inp = el('<input class="ck-in" type="text" maxlength="400" placeholder="할 일" enterkeyhint="next" autocomplete="off">'); inp.value = x.t || ''; tw.after(inp);
    let done = false;
    const finish = (save, nav = {}) => {
      if (done) return null; done = true;
      const t = inp.value.trim(), lv = li.classList.contains('l1') ? 1 : 0;
      li.classList.remove('editing'); inp.remove(); tw.hidden = false; b._sig = '';
      let id = iid;
      if (save) {
        if (iid && !t) { change(wid, `‘${short(x.t) || '빈 줄'}’ 줄을 지웠어요`, (nw, pg) => { pg.items = pg.items.filter(q => q.id !== iid); }, { loud: true }); id = null; }
        else if (iid && (t !== (x.t || '') || lv !== (x.l || 0))) change(wid, null, (nw, pg) => { const q = pg.items.find(y => y.id === iid); if (!q) return false; q.t = t; if (lv) q.l = 1; else delete q.l; });
        else if (!iid && t) { id = U.uid('c'); const af = o.after; change(wid, null, (nw, pg) => { const it = { id, t }; if (lv) it.l = 1; const j = af ? pg.items.findIndex(q => q.id === af) : -1; if (j >= 0) pg.items.splice(j + 1, 0, it); else pg.items.push(it); }); }
      }
      if (temp) li.remove();
      const w = S.items[wid]; if (w) paint(e, w);
      if (nav.new && save && t && id) requestAnimationFrame(() => editItem(Canvas.elOf(wid) || e, wid, null, { after: id, l: lv }));
      else if (nav.to && itemOf(wid, nav.to)) requestAnimationFrame(() => editItem(Canvas.elOf(wid) || e, wid, nav.to, { end: true }));
      else if (nav.move && id) { if (nudge(wid, id, nav.move)) requestAnimationFrame(() => editItem(Canvas.elOf(wid) || e, wid, id, { end: true })); }
      return id;
    };
    inp.addEventListener('keydown', ev => {
      ev.stopPropagation(); if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Enter') { ev.preventDefault(); finish(true, { new: true }); }
      else if (ev.key === 'Escape') { ev.preventDefault(); finish(false); }
      else if (ev.key === 'Tab') { ev.preventDefault(); li.classList.toggle('l1', !ev.shiftKey); }
      else if (ev.key === 'Backspace' && !inp.value && inp.selectionStart === 0) { ev.preventDefault(); const up = iid ? neighbor(wid, iid, -1) : (o.after || null); finish(true, { to: up }); }
      else if ((ev.key === 'ArrowUp' || ev.key === 'ArrowDown') && ev.altKey) { ev.preventDefault(); if (iid || inp.value.trim()) finish(true, { move: ev.key === 'ArrowUp' ? -1 : 1 }); }
      else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') { const d = ev.key === 'ArrowUp' ? -1 : 1, nb = iid ? neighbor(wid, iid, d) : d < 0 ? o.after : null; if (nb) { ev.preventDefault(); finish(true, { to: nb }); } }
    });
    // 여러 줄을 붙이면 줄마다 할 일(첫 줄은 이 칸에)
    inp.addEventListener('paste', ev => {
      ev.stopPropagation(); const t = ev.clipboardData ? ev.clipboardData.getData('text/plain') : ''; const ls = parse(t); if (ls.length < 2) return;
      ev.preventDefault(); const a = inp.selectionStart || 0; inp.value = inp.value.slice(0, a) + ls[0].t + inp.value.slice(inp.selectionEnd || a);
      const id = finish(true); if (id) addItems(wid, ls.slice(1), id);
    });
    li.addEventListener('focusout', ev => { if (!li.contains(ev.relatedTarget)) setTimeout(() => { if (!li.contains(document.activeElement)) finish(true); }, 0); });
    inp.addEventListener('pointerdown', ev => ev.stopPropagation());
    inp.focus(); const n = inp.value.length; if (at != null) { const k = Math.max(0, Math.min(n, at)); inp.setSelectionRange(k, k); } else if (o.end) inp.setSelectionRange(n, n); else if (n) inp.select();
  }
  async function itemMenu(e, wid, iid, x, y) {
    const w = S.items[wid], xs = w ? itemsOf(w) : [], i = xs.findIndex(q => q.id === iid), it = xs[i]; if (!it) return;
    const story = typeof Story !== 'undefined' && M.storyLike(), can = story && Side.canInsert();
    const r = await U.menu([{ header: short(it.t, 26) || '할 일' },
      { id: 'tg', label: it.d ? '안 한 것으로' : '다 했어요', icon: 'check', hint: '네모 누르기' },
      { id: 'edit', label: '고치기', icon: 'edit', hint: '글 누르기' },
      { id: 'ind', label: it.l ? '내어쓰기' : '들여쓰기', icon: 'indent', hint: it.l ? 'Shift+Tab' : 'Tab' },
      'sep', { id: 'up', label: '위로', icon: 'up', dim: i <= 0, hint: 'Alt+↑' }, { id: 'down', label: '아래로', icon: 'down', dim: i >= xs.length - 1, hint: 'Alt+↓' },
      'sep', { id: 'copy', label: '복사', icon: 'copy' }, ...(story ? [{ id: 'ins', label: `${M.ms()}에 넣기`, icon: 'insert', dim: !can, hint: can ? '쓰던 자리' : `${M.ms()} 화면에서` }] : []),
      'sep', { id: 'del', label: '이 줄 지우기', icon: 'trash', danger: true }], x, y);
    if (r === 'tg') toggle(wid, iid, $(`.ck-i[data-i="${CSS.escape(iid)}"]`, e));
    else if (r === 'edit') editItem(e, wid, iid);
    else if (r === 'ind') change(wid, null, (nw, pg) => { const q = pg.items.find(z => z.id === iid); if (!q) return false; if (q.l) delete q.l; else q.l = 1; });
    else if (r === 'up') nudge(wid, iid, -1); else if (r === 'down') nudge(wid, iid, 1);
    else if (r === 'copy') Side.copy(it.t, `‘${short(it.t)}’${eulOf(short(it.t))} 복사했어요`);
    else if (r === 'ins' && can) Story.insertText(it.t, { what: `‘${short(it.t)}’` });
    else if (r === 'del') delItem(wid, iid);
  }
  // 붙인 글 → 할 일 줄
  function parse(text) {
    return String(text || '').replace(/\r\n?/g, '\n').split('\n').filter(l => l.trim()).slice(0, 300).map(l => {
      const ind = /^(\t| {2,})/.test(l) ? 1 : 0; let s = l.trim(), d = 0;
      const m = s.match(/^(?:[-*•·]\s*)?(\[\s*([xX✓✔vV]?)\s*\]|[☐☑✅✔✓□■])\s*/);
      if (m) { d = /[xX✓✔vV☑✅■]/.test(m[1]) ? 1 : 0; s = s.slice(m[0].length); } else s = s.replace(/^([-*•·]|\d+[.)])\s+/, '');
      return { t: s.trim().slice(0, 400), d, l: ind };
    }).filter(x => x.t);
  }
  function addItems(wid, ls, after) {
    if (!ls.length) return 0;
    change(wid, null, (nw, pg) => { let j = after ? pg.items.findIndex(q => q.id === after) : -1; ls.forEach(x => { const it = { id: U.uid('c'), t: x.t }; if (x.d) it.d = 1; if (x.l) it.l = 1; if (j >= 0) pg.items.splice(++j, 0, it); else pg.items.push(it); }); });
    const w = S.items[wid]; U.toast(`‘${short(w ? Canvas.title(w) : '체크리스트', 14)}’에 ${ls.length}줄을 더했어요`, 2600, { label: '되돌리기', fn: undo });
    return ls.length;
  }
  const menuItems = w => { const s = stat(w); return [{ id: 'ckadd', label: '할 일 더하기', icon: 'plus' }, { id: 'ckhide', label: w.hideDone ? '다 한 것 보이기' : '다 한 것 접기', icon: w.hideDone ? 'eye' : 'eyeoff', dim: !s.d && !w.hideDone }, { id: 'ckundo', label: '모두 안 한 것으로', icon: 'redo', dim: !s.d }, { id: 'ckclr', label: '다 한 것 지우기', icon: 'trash', dim: !s.d, hint: s.d ? `${s.d}개` : '' }, { id: 'pgadd', label: '페이지 더하기', icon: 'plus' }]; };
  function onMenu(id, r) {
    const w = S.items[id]; if (!isChk(w)) return false;
    if (r === 'ckadd') { focusNew(id); return true; }
    if (r === 'ckhide') { setHide(id, !w.hideDone); return true; }
    if (r === 'ckundo') { change(id, '모두 안 한 것으로 돌렸어요', (nw, pg) => { pg.items.forEach(x => { delete x.d; }); }, { loud: true }); return true; }
    if (r === 'ckclr') { const n = stat(w).d; if (n) change(id, `다 한 것 ${n}개를 지웠어요`, (nw, pg) => { pg.items = pg.items.filter(x => !x.d); }, { loud: true }); return true; }
    return false;
  }

  /* ---------- 판에서 — 고른 체크리스트에 Ctrl+V = 줄마다 할 일 ---------- */
  const typing = t => !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''));
  document.addEventListener('paste', ev => {
    const id = Canvas.V.sel, w = S.items[id]; if (!isChk(w) || typing(ev.target) || typing(document.activeElement) || document.querySelector('.backdrop, body > .menu')) return;
    const e = Canvas.elOf(id); if (!e || !(e.classList.contains('wbw') || e.classList.contains('sd-w'))) return;
    const ls = parse(ev.clipboardData ? ev.clipboardData.getData('text/plain') : ''); if (!ls.length) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); addItems(id, ls);
  }, true);

  return { isChk, blankPage, pagesOf, itemsOf, count, countText, stat, fill, paint, mini, editItem, toggle, addItems, addOne, focusNew, parse, menuItems, onMenu };
})();
