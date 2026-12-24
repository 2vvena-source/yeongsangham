/* ============================================================
   preview.js · 미리보기 칸(v2.5) — 작업실 견본 ‘라 미리보기 칸’(wb.js pane · thumb · markZone)을 그대로 탭에.
     작업실 견본에서는 구역이 탭이었고, 영상함에서는 탭이 한 층 위(설계서 층 표 ‘탭 — 캔버스 위 탭 줄, 왼쪽 미리보기 칸’).
     칸 = 이 소분류의 탭마다 작은 그림(그 탭의 구역 띠를 위아래로 · 위젯은 머리 있는 상자 · 영상은 썸네일) + 이름 · 위젯 수, 맨 아래 ‘＋ 탭’.
     열고 닫기 = 주소 줄 맨 왼쪽 단추(#pvbtn) → #cstage.wbpv-on(칸은 옆에서 스르륵 · 캔버스는 152px 비켜 줌 — wb.css 그대로). 이 기기만 기억(UI.pv).
     누르면 그 탭(이어보기는 그 자리로 굴러감 — Canvas.pickTab) · 우클릭 = 탭 메뉴 · 끌어서 차례(VSort 세로). 전체 보기에서는 닫아 둠(켜 둔 기억은 그대로).
     모양 이름은 wb.css 그대로(.wbnav.wbpv · .pv · rect.w · line.wh · rect.d · .t · .n · button.add) — 영상함만의 것(구역 띠 사이 줄 line.zb · 끌기)은 vbox.css.
     v6.4.1 보드인 소분류는 보드 모양(boardThumb — 작업실 견본 wbboard.js thumb · 그룹 카드 rect.w.bg · 판이 마지막으로 셈한 자리 Board.lastOf).
     v7.0 폰(760 이하)은 ‘보기 ▾’ 메뉴로 열고 · 칸이 판 위에 덮이는 서랍(vbox.css) — 탭을 고르거나 칸 바깥을 누르면 닫힘(왼쪽 차례 서랍과 같게).
   ============================================================ */
const Preview = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const W = 124, H = 72, BAND_MIN = 248, HEAD = 32;
  let P = null, first = true, seen = null;
  const isOpen = () => UI.pv === true;
  const narrow = () => matchMedia('(max-width:760px)').matches;
  function close() { if (!isOpen()) return; UI.pv = false; saveUI(); render(); }
  const hOf = w => w.h || (w.kind === 'text' ? 180 : w.kind === 'link' || w.kind === 'file' ? 44 : 268);

  // 탭 하나의 작은 그림: 구역 띠를 판에서처럼 위아래로 쌓고(띠 높이 = 위젯 · 상자 아래 끝 + 36, 적어도 248 — canvas.js fitBand와 같음), 띠 사이에 옅은 줄.
  //   v3 그룹 = 그 색으로 옅게 칠한 상자(접었으면 이름표만) · 안의 위젯은 상자 자리만큼 옮겨 그림(접은 · 닫은 그룹 안의 것은 뺌 — 작가 wb.js thumb) ·
  //   꺼 둔 구역은 이어보기에서 판처럼 이름표 높이로 접힘(탭 보기는 그대로)
  function thumb(t) {
    if (typeof Board !== 'undefined' && Board.form() === 'board') return boardThumb(t);   // v6.4.1 보드인 소분류는 보드 모양으로
    const flow = Canvas.view() === 'stream', GF = Groups.F;
    const bands = M.zonesOf(t.id).map(z => {
      if (flow && z.off) return { ws: [], gs: [], h: 40 };
      const gs = M.groupsOf(z.id).filter(g => !g.hidden);
      const ws = M.itemsOf(z.id).filter(w => !w.hidden).map(w => { const g = M.liveGroup(w); if (!g) return w; return g.hidden || g.folded ? null : Object.assign({}, w, { x: (g.x || 0) + GF.bd + (w.x || 0), y: (g.y || 0) + GF.bd + GF.head + (w.y || 0), _in: true }); }).filter(Boolean).sort((a, b) => (a.z || 0) - (b.z || 0));
      const bottom = Math.max(ws.reduce((m, w) => Math.max(m, (w.y || 0) + hOf(w)), 0), gs.reduce((m, g) => { const b = Groups.box(g); return Math.max(m, b.y + b.h); }, 0));
      return { ws, gs, h: Math.max(BAND_MIN, bottom + 36) };
    });
    const extW = Math.max(900, ...bands.flatMap(b => b.ws.map(w => (w.x || 0) + (w.w || 300)).concat(b.gs.map(g => { const x = Groups.box(g); return x.x + x.w; }))));
    const extH = Math.max(520, bands.reduce((s, b) => s + b.h, 0));
    const par = w => { if (typeof PhotoFit === 'undefined') return 'xMidYMid slice'; const c = PhotoFit.of(w), a = v => (v < 0.4 ? 'Min' : v > 0.6 ? 'Max' : 'Mid'); return `x${a(c.x)}Y${a(c.y)} ${c.s < 0.5 ? 'meet' : 'slice'}`; };   // v5.2 사진 맞추기(cov)를 대강 — 미리보기 칸은 작은 그림이라 세 자리면 됨
    const k = Math.min(W / extW, H / extH); const f = v => (v * k).toFixed(1); const g = v => Math.max(2, v * k).toFixed(1);
    let s = '', y0 = 0;
    bands.forEach((b, i) => {
      if (i) s += `<line class="zb" x1="0" y1="${f(y0)}" x2="${W}" y2="${f(y0)}"/>`;
      b.gs.forEach(gr => { const x = Groups.box(gr); s += `<rect class="f" x="${f(x.x)}" y="${f(y0 + x.y)}" width="${g(x.w)}" height="${g(x.h)}" rx="1.5"/>`; });   // v3 그룹 상자 — 작가 앱 그림 칸의 상자(rect.f 점선) 그대로
      b.ws.forEach(w => {
        const x = w.x || 0, y = y0 + (w.y || 0), ww = w.w || 300, hh = hOf(w);
        if (w.kind === 'text' && w.bare) {   // v4.2 텍스트 — 테 없이 글 줄만(줄 수 = 높이 ÷ 줄 간격)
          const lp = 25 * Math.max(0.5, Math.min(4, +w.ts || 1)), n = Math.max(1, Math.min(6, Math.round(hh / lp)));
          for (let i = 0; i < n; i++) { const ly = y + lp * (i + 0.55); s += `<line class="tx" x1="${f(x + 2)}" y1="${f(ly)}" x2="${f(x + Math.max(8, ww * (i === n - 1 && n > 1 ? 0.55 : 0.9)))}" y2="${f(ly)}"/>`; }
          return;
        }
        s += `<rect class="w" x="${f(x)}" y="${f(y)}" width="${g(ww)}" height="${g(hh)}" rx="1.5"/><line class="wh" x1="${f(x)}" y1="${f(y + HEAD)}" x2="${f(x + ww)}" y2="${f(y + HEAD)}"/>`;
        if (w.kind === 'image' || ((w.kind === 'link' || w.kind === 'file') && hh >= 168)) {   // v2.6 그림 · 카드 모양 링크(v2.7 파일도)는 머리 아래 그림 자리
          const src = w.kind === 'image' ? (typeof Scrap !== 'undefined' ? Scrap.cached(w.blob) : null) : w.kind === 'file' ? (/^image\//.test(w.type || '') && w.url && w.state !== 'up' ? w.url : '') : (w.image || '');
          const gh = Math.max(0, hh - HEAD - (w.kind === 'image' ? 58 : 76));
          s += `<rect class="d" x="${f(x)}" y="${f(y + HEAD)}" width="${g(ww)}" height="${g(gh)}"/>`;
          if (src) s += `<image href="${esc(src)}" x="${f(x)}" y="${f(y + HEAD)}" width="${g(ww)}" height="${g(gh)}" preserveAspectRatio="${w.kind === 'image' ? par(w) : 'xMidYMid slice'}"/>`;
        } else if (w.kind === 'video' || w.kind === 'tarae') {   // 영상은 머리 아래 16:9 썸네일 자리(그림이 없거나 늦으면 옅은 면) · v4 타래는 첫 장 표지(16:7)
          const tr = w.kind === 'tarae', th = tr ? Math.max(0, hh - HEAD - 60) : Math.min(ww * 9 / 16, Math.max(0, hh - HEAD)), src = tr ? (typeof Tarae !== 'undefined' ? Tarae.coverOf(w.id) : null) : M.thumbSrc(w);   // v5.2 타래 표지는 남는 키를 다 받음(줄 표 · 제목 두 줄 ≈ 60)
          s += `<rect class="d" x="${f(x)}" y="${f(y + HEAD)}" width="${g(ww)}" height="${g(th)}"/>`;
          if (src) s += `<image href="${esc(src)}" x="${f(x)}" y="${f(y + HEAD)}" width="${g(ww)}" height="${g(th)}" preserveAspectRatio="${tr ? par(w) : 'xMidYMid slice'}"/>`;
        }
      });
      y0 += b.h;
    });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;
  }

  // v6.4.1 보드의 작은 그림(작업실 견본 wbboard.js thumb 그대로 — 줄 칸이 그림 폭을 채움 · 카드마다 제자리 · 키는 판이 마지막으로 셈한 것(Board.lastOf), 아직 안 셈한 구역은 가장 짧은 줄 끝으로 어림) ·
  //   구역은 위아래로 쌓고 사이에 옅은 줄(작업대 그림과 같음) · 그룹 카드 = 그 색으로 옅게 칠한 카드 · 영상 · 그림 카드는 머리 아래 그림 자리 · 꺼 둔 구역은 이어보기에서 접힌 띠 높이만
  const estRows = u => Math.max(2, Math.ceil(((u.k === 'g' ? 36 + Math.max(1, u.kids.length) * 58 : u.it.kind === 'video' ? 300 : Canvas.isBare(u.it) ? 60 : Math.max(44, u.it.h || 180)) + 24) / 24));
  function boardThumb(t) {
    const flow = Canvas.view() === 'stream', g = 4, U8 = Board.U8, GY = 24, PAD = 30, STRIP = 40;
    const zs = M.zonesOf(t.id); let n = 0;
    for (const z of [...zs, ...M.tabsOf(t.page).flatMap(tb => M.zonesOf(tb.id))]) { const L = Board.lastOf(z.id); if (L) { n = L.n; break; } }   // 줄 수 = 이 탭 · 이 소분류의 판이 마지막으로 셈한 것(한 소분류의 판은 폭이 같음)
    if (!n) n = 3;
    const cw = (W - g * (n + 1)) / n;
    const bands = zs.map(z => {
      if (flow && z.off) return { off: true };
      const units = Board.unitsOf(z.id), L = Board.lastOf(z.id), at = L && L.n === n ? new Map(L.cards.map(c => [c.id, c])) : null;
      let cards;
      if (at && units.every(u => at.has(u.id))) cards = units.map(u => { const c = at.get(u.id); return { u, c: Math.min(c.c, n - 1), r: c.r, rows: c.rows }; });
      else { const bot = new Array(n).fill(0); cards = units.map(u => { const rows = estRows(u); let i = 0; for (let j = 1; j < n; j++) if (bot[j] < bot[i]) i = j; const o = { u, c: i, r: bot[i], rows }; bot[i] += rows; return o; }); }
      return { cards, rows: Math.max(2, ...cards.map(c => c.r + c.rows)) };
    });
    const total = bands.reduce((s, b) => s + (b.off ? STRIP : PAD + b.rows * U8), 0);
    const k = Math.min((H - 2) / Math.max(1, total), cw / Board.MINW), f = v => v.toFixed(1);
    let s = '', y = 1;
    bands.forEach((b, i) => {
      if (i) s += `<line class="zb" x1="0" y1="${f(y)}" x2="${W}" y2="${f(y)}"/>`;
      if (b.off) { y += STRIP * k; return; }
      y += PAD * k;
      b.cards.forEach(c => {
        const x = g + c.c * (cw + g), yy = y + c.r * U8 * k, h = Math.max(3, (c.rows * U8 - GY) * k), hd = Math.min(4, h / 3), it = c.u.it;
        if (c.u.k === 'g') { const hue = Groups.hueCss(it.hue); s += `<rect class="w bg" x="${f(x)}" y="${f(yy)}" width="${f(cw)}" height="${f(h)}" rx="1.5"${hue ? ` style="--fh:${esc(hue)}"` : ''}/><line class="wh" x1="${f(x)}" y1="${f(yy + hd)}" x2="${f(x + cw)}" y2="${f(yy + hd)}"/>`; return; }
        if (it.kind === 'text' && it.bare) { const nl = Math.max(1, Math.min(4, Math.round(h / 4))); for (let j = 0; j < nl; j++) { const ly = yy + 2 + j * 3.4; if (ly > yy + h) break; s += `<line class="tx" x1="${f(x + 1)}" y1="${f(ly)}" x2="${f(x + cw * (j === nl - 1 && nl > 1 ? 0.55 : 0.9))}" y2="${f(ly)}"/>`; } return; }
        s += `<rect class="w" x="${f(x)}" y="${f(yy)}" width="${f(cw)}" height="${f(h)}" rx="1.5"/><line class="wh" x1="${f(x)}" y1="${f(yy + hd)}" x2="${f(x + cw)}" y2="${f(yy + hd)}"/>`;
        const src = it.kind === 'video' ? M.thumbSrc(it) : it.kind === 'image' ? (typeof Scrap !== 'undefined' ? Scrap.cached(it.blob) : '') : it.kind === 'link' && (it.h || 0) >= 168 ? (it.image || '') : null;
        if (src !== null && (it.kind === 'video' || it.kind === 'image' || src)) { const th = Math.max(0, Math.min(cw * 9 / 16, h - hd - 1)); s += `<rect class="d" x="${f(x)}" y="${f(yy + hd)}" width="${f(cw)}" height="${f(th)}"/>`; if (src) s += `<image href="${esc(src)}" x="${f(x)}" y="${f(yy + hd)}" width="${f(cw)}" height="${f(th)}" preserveAspectRatio="xMidYMid slice"/>`; }
      });
      y += b.rows * U8 * k;
    });
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;
  }

  // 그리기(App.render가 Canvas.render 뒤에 부름) — 칸은 판(#cstage)에 한 번 만들어 두고 내용만 바꿈. 같은 그림이면 손대지 않음(P._h)
  function render() {
    const cst = $('#cstage'); if (!cst) return;
    const page = Canvas.curPage(), mode = Canvas.view(), can = !!page && mode !== 'all';
    const btn = $('#pvbtn');
    if (btn) {
      btn.disabled = !can; btn.classList.toggle('on', isOpen()); btn.setAttribute('aria-pressed', String(isOpen()));
      btn.title = !page ? '탭 미리보기 칸 — 소분류를 먼저 만들어요' : mode === 'all' ? '탭 미리보기 칸 — 전체 보기에서는 닫혀요' : `탭 미리보기 칸 ${isOpen() ? '닫기' : '열기'}`;
    }
    if (!P) { P = el('<div class="wbnav wbpv" role="tablist" aria-label="탭 미리보기"></div>'); cst.appendChild(P); wire(); }
    if (first) { first = false; cst.classList.add('wbd-still'); requestAnimationFrame(() => requestAnimationFrame(() => cst.classList.remove('wbd-still'))); }   // 처음(새로고침)은 움직이지 않고 그 모양 그대로
    if (page && !P.classList.contains('sorting')) {   // 끌어 차례 중에는 다시 그리지 않는다
      const tip = mode === 'stream' ? '누르면 그 탭으로 굴러가요' : '누르면 그 탭';
      const h = M.tabsOf(page.id).map(t => `<button type="button" role="tab" data-pt="${esc(t.id)}" aria-selected="false" title="${tip} · 우클릭 메뉴 · 끌어서 차례"><span class="pv">${thumb(t)}</span><span class="t">${esc(t.name)}<span class="n">${M.countTab(t.id)}</span></span></button>`).join('')
        + `<button type="button" class="add" data-ptadd="1" title="탭 더하기">${ic('plus')}<span>탭</span></button>`;
      if (P._h !== h) { const st = P.scrollTop; P.innerHTML = h; P._h = h; P.scrollTop = st; sortable(page.id); seen = null; }
    }
    const open = isOpen() && can; cst.classList.toggle('wbpv-on', open); P.inert = !open; P.setAttribute('aria-hidden', String(!open));
    mark();
  }
  // 지금 탭 표시(테) — 다시 그리지 않고 표시만(이어보기에서 굴릴 때마다 — Canvas.adoptTab이 부름). 표시가 옮겨 가면 그 그림이 칸 안에서 보이게
  function mark() {
    if (!P) return; const cur = UI.tab, moved = seen !== cur; seen = cur;
    $$('[data-pt]', P).forEach(x => { const o = x.dataset.pt === cur; x.classList.toggle('on', o); x.setAttribute('aria-selected', String(o)); if (o && moved) keepSeen(x); });
  }
  function keepSeen(x) { const t = x.offsetTop, e = t + x.offsetHeight; if (t < P.scrollTop + 4) P.scrollTop = Math.max(0, t - 12); else if (e > P.scrollTop + P.clientHeight - 4) P.scrollTop = e - P.clientHeight + 12; }
  function wire() {
    P.addEventListener('click', ev => {
      if (ev.target.closest('[data-ptadd]')) { Canvas.addTab(); return; }
      const b = ev.target.closest('[data-pt]'); if (!b) return; Canvas.pickTab(b.dataset.pt);
      if (narrow()) close();   // v7.0 폰 — 고르면 서랍을 닫음(판이 다 보이게)
    });
    // v7.0 폰 — 칸 바깥(판 · 위 띠)을 누르면 닫힘(‘보기 ▾’ · 메뉴 · 창은 빼고 — 거기서 칸을 다룸)
    document.addEventListener('pointerdown', ev => { if (!narrow() || !isOpen() || !P || P.inert) return; const t = ev.target; if (!t || P.contains(t) || (t.closest && t.closest('#viewdd, body > .menu, .backdrop, .toast'))) return; close(); }, true);
    const menu = (b, x, y) => { if (b) Canvas.tabMenu(b.dataset.pt, x, y); };
    P.addEventListener('contextmenu', ev => { const b = ev.target.closest('[data-pt]'); if (!b) return; ev.preventDefault(); menu(b, ev.clientX, ev.clientY); });
    U.longPress(P, ev => menu(ev.target.closest && ev.target.closest('[data-pt]'), ev.clientX, ev.clientY));
  }
  // 끌어서 차례 — 탭 줄과 같은 길(VSort · 같은 tx 이름). 마우스 · 펜만(손가락은 칸 굴리기)
  function sortable(pageId) {
    if (typeof Lock !== 'undefined' && Lock.frozen()) return;   // v9.10 잠긴 채로는 탭 차례를 못 바꿈
    $$('[data-pt]', P).forEach(b => VSort.attach(b, { axis: 'y', box: P, scroller: () => P, units: () => $$('[data-pt]', P).map(x => [x]), onDrop: () => {
      const ids = $$('[data-pt]', P).map(x => x.dataset.pt), cur = M.tabsOf(pageId).map(t => t.id);
      if (ids.join() !== cur.join()) tx('탭 차례를 바꿨어요', put => ids.forEach((id, i) => put('tabs', id, Object.assign({}, S.tabs[id], { order: (i + 1) * 1024 }))));
    } }));
  }
  function toggle() { UI.pv = !isOpen(); saveUI(); render(); }
  return { render, mark, toggle, isOpen, thumb };
})();
