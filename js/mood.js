/* ============================================================
   mood.js · 무드보드(v8.2 — 작가 12/17 12:24 ‘무드보드(이미지/색깔/그라데이션/패턴 등으로 꾸미는 것)’ ·
             13:29 ‘크기 조절 가능? · 아예 빈 공간도 가능하게(꽉꽉 채우지만은 않음) · 더하기 메뉴 마음에 듦 · 하나만이 아니라 얼마든지 · 페이지(+페이지 하는 느낌)’)
     위젯 { kind: 'mood', zone, x, y, w, h, z, hidden, name, pin?(작품 내내 — side.js), cols(판 = cols×cols 칸 — 2~6 · 처음 4: 작가 13:59 ‘4x4 정도를 크게 기준 · 위젯을 키우면 더 크게 · 1x1 · 1x2 · 2x1 · 2x2 조절’), pages: [{ id, name, tiles: [칸] }] }
     칸 { id, k: 'img' 그림 | 'col' 색 | 'grad' 그라데이션 | 'pat' 무늬, x · y(격자 자리 — 0부터), w · h(차지하는 칸 수), cap(이름),
          c · c2 · c3(색 — 그라데이션 = c → c3(가운데 · 없어도 됨) → c2 · 무늬 = c 바탕 · c2 무늬 색), ang(그라데이션 방향 — 도 · 'r' 둥글게), p(무늬), blob · iw · ih(그림 — scrap.js keepImage) }
     칸 자리는 적어 둔 그대로라 빈 칸이 남아도 됨 · 겹치면 옮긴(키운) 칸이 그 자리를 갖고 겹친 칸은 아래로(settle).
     판은 cols×cols(4×4가 기본 — 빈 칸이 옅게 보임) · 칸을 더 아래에 두면 줄이 늘어남 · 칸 높이 = 칸 폭의 0.78(위젯을 키우면 칸도 커짐) · 판이 넓으면(400px~) 칸에 종류 · 색 코드.
     손길: 칸 누르기 = 고르기(파란 테 · 오른쪽 아래 손잡이 = 끌어서 칸 크기) · 끌기 = 옮기기(점선 = 놓일 자리) · 두 번 = 바꾸기 · 우클릭(손가락은 길게) = 칸 메뉴 · Delete = 칸 지우기 ·
       빈 칸 두 번 = 그 자리에 더하기 · 판을 고른 채 Ctrl+V = 그림 · #색 코드 · 그림 파일을 끌어 놓기 · 팔레트 동그라미 = 색 코드 복사 · 아래 띠 = 페이지(side.js).
     작업대 · 곁 · 화 보드 모두 이 파일로 그림(fill · paint — 화 보드는 작은 그림 mini).
   ============================================================ */
const Mood = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const GAP = 5, PAD = 8, MINC = 2, MAXC = 6, MAXH = 6;
  const KN = { img: '그림', col: '색', grad: '그라데이션', pat: '무늬' };
  const DEF = ['#1F2A44', '#7A1F2B', '#C9D6DF', '#E9C987', '#8E99A6', '#3A5BA0', '#448361', '#CB912F'];
  const okHex = c => typeof c === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c);
  const hx = (c, d = '#C8C2B6') => (okHex(c) ? (c.length === 4 ? '#' + c.slice(1).split('').map(x => x + x).join('') : c).toUpperCase() : d);
  const rgb = c => { const n = parseInt(hx(c).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgba = (c, a) => `rgba(${rgb(c).join(',')},${a})`;
  const lum = c => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  // 무늬 — 견본(그림 4)의 일곱 + 사선(견본 칸 ‘은사 줄’) · 바탕 색 · 무늬 색을 바꿀 수 있음
  const PAT = {
    stripe: { n: '줄무늬', bg: '#F3E6D2', ink: '#C9A56A', css: (b, i) => `background-color:${b};background-image:repeating-linear-gradient(90deg,${i} 0 3px,transparent 3px 10px)` },
    dots: { n: '물방울', bg: '#EFE3D2', ink: '#8C1F2B', css: (b, i) => `background-color:${b};background-image:radial-gradient(${i} 2px,transparent 2.4px);background-size:12px 12px` },
    check: { n: '체크', bg: '#F4EFE6', ink: '#C8BBA6', css: (b, i) => `background-color:${b};background-image:conic-gradient(${i} 25%,transparent 0 50%,${i} 0 75%,transparent 0);background-size:14px 14px` },
    tartan: { n: '타탄', bg: '#22304F', ink: '#8C1F2B', css: (b, i) => { const s = `${rgba(i, 0.62)} 0 3px,transparent 3px 13px,rgba(52,98,74,.55) 13px 19px,transparent 19px 26px`; return `background-color:${b};background-image:repeating-linear-gradient(0deg,${s}),repeating-linear-gradient(90deg,${s})`; } },
    grid: { n: '격자', bg: '#EEF2F5', ink: '#B8C6D3', css: (b, i) => `background-color:${b};background-image:linear-gradient(${i} 1px,transparent 1px),linear-gradient(90deg,${i} 1px,transparent 1px);background-size:11px 11px` },
    wave: { n: '물결', bg: '#DCE6EE', ink: '#9FB4C7', css: (b, i) => `background-color:${b};background-image:radial-gradient(circle at 50% 0,transparent 5px,${i} 5.5px,${i} 6.5px,transparent 7px);background-size:14px 8px` },
    lace: { n: '레이스 점', bg: '#7A1F2B', ink: '#F1DCC0', css: (b, i) => `background-color:${b};background-image:radial-gradient(${i} 1.7px,transparent 2.1px),radial-gradient(${i} 1px,transparent 1.4px);background-size:11px 11px,11px 11px;background-position:0 0,5.5px 5.5px` },
    diag: { n: '사선', bg: '#C9D3DD', ink: '#FFFFFF', css: (b, i) => `background-color:${b};background-image:repeating-linear-gradient(45deg,${rgba(i, 0.8)} 0 1.5px,transparent 1.5px 8px)` }
  };
  const PK = Object.keys(PAT);
  const ANG = [['135', '↘ 대각선'], ['90', '→ 가로'], ['180', '↓ 세로'], ['45', '↗ 대각선'], ['r', '◎ 둥글게']];
  const patOf = t => PAT[t.p] || PAT.stripe;
  const gradCss = t => { const a = hx(t.c, '#2B3A67'), b = hx(t.c2, '#F0B999'), m = okHex(t.c3) ? `${hx(t.c3)} 55%,` : ''; return t.ang === 'r' ? `radial-gradient(circle at 50% 38%,${a} 0%,${m}${b} 100%)` : `linear-gradient(${Number.isFinite(+t.ang) && t.ang !== '' ? +t.ang : 135}deg,${a} 0%,${m}${b} 100%)`; };
  const patCss = t => { const P = patOf(t); return P.css(hx(t.c, P.bg), hx(t.c2, P.ink)); };
  const styleOf = t => (t.k === 'col' ? `background:${hx(t.c)}` : t.k === 'grad' ? `background:${gradCss(t)}` : t.k === 'pat' ? patCss(t) : '');
  const colorsOf = t => (t.k === 'col' ? [hx(t.c)] : t.k === 'grad' ? [hx(t.c, '#2B3A67'), ...(okHex(t.c3) ? [hx(t.c3)] : []), hx(t.c2, '#F0B999')] : t.k === 'pat' ? [hx(t.c, patOf(t).bg), hx(t.c2, patOf(t).ink)] : []);
  const lightOf = t => { if (t.k === 'img') return false; const cs = t.k === 'pat' ? [hx(t.c, patOf(t).bg)] : colorsOf(t); return cs.reduce((n, c) => n + lum(c), 0) / Math.max(1, cs.length) > 0.45; };
  const sw = st => `<span class="mb-swi" style="${st}"></span>`;

  /* ---------- 자료 ---------- */
  const isMood = w => !!w && w.kind === 'mood' && !w.trashed;
  const blankPage = () => ({ id: 'p1', name: '', tiles: [] });
  const pagesOf = w => (w && Array.isArray(w.pages) && w.pages.length ? w.pages : [blankPage()]);
  const colsOf = w => Math.max(MINC, Math.min(MAXC, Math.round(Number(w && w.cols) || 4)));
  const pageOf = (w, pid) => { const ps = pagesOf(w), id = pid || Side.pidOf(w); return ps.find(p => p.id === id) || ps[0]; };
  const tilesOf = (w, pid) => (pageOf(w, pid).tiles || []).filter(t => t && t.id && KN[t.k]);
  const count = w => (isMood(w) ? tilesOf(w).length : 0);
  const rowsOf = ts => ts.reduce((m, t) => Math.max(m, (t.y || 0) + (t.h || 1)), 0);
  const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  function freeCell(ts, w, h, cols) { for (let y = 0; y < 400; y++) for (let x = 0; x + w <= cols; x++) { const c = { x, y, w, h }; if (!ts.some(t => hit(t, c))) return { x, y }; } return { x: 0, y: rowsOf(ts) }; }
  // 겹침 풀기 — fixed(옮기거나 키운 칸)가 먼저 자리를 갖고 나머지는 차례대로(위 → 아래 · 왼 → 오른) 겹치면 아래로
  function settle(ts, fixedId, cols) {
    const fx = ts.find(t => t.id === fixedId), rest = ts.filter(t => t !== fx).sort((a, b) => (a.y || 0) - (b.y || 0) || (a.x || 0) - (b.x || 0)), out = [];
    for (const t of (fx ? [fx, ...rest] : rest)) {
      t.w = Math.max(1, Math.min(cols, Math.round(t.w || 1))); t.h = Math.max(1, Math.min(MAXH, Math.round(t.h || 1)));
      t.x = Math.max(0, Math.min(cols - t.w, Math.round(t.x || 0))); t.y = Math.max(0, Math.round(t.y || 0));
      while (out.some(o => hit(o, t))) t.y++;
      out.push(t);
    }
  }
  // 고치기 — 되돌리기 한 번(loud = 알림 + 되돌리기)
  function change(wid, label, fn, o = {}) {
    const w = S.items[wid]; if (!isMood(w)) return null;
    const nw = jcopy(w); nw.pages = jcopy(pagesOf(w)); nw.cols = colsOf(w);
    const pg = nw.pages.find(p => p.id === (o.pid || Side.pidOf(w))) || nw.pages[0]; pg.tiles = (pg.tiles || []).filter(t => t && t.id && KN[t.k]);
    if (fn(nw, pg) === false) return null;
    tx(label, put => put('items', wid, nw), { quiet: !o.loud });
    return nw;
  }

  /* ---------- 그리기 ---------- */
  function fill(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return;
    b.classList.add('mb-b'); b._sig = '';
    b.innerHTML = '<div class="mb-grid" role="list" aria-label="무드보드 칸"></div><p class="mb-empty"></p><div class="mb-pal sd-keep"></div><div class="mb-pgs" role="tablist" aria-label="페이지"></div>';
    wire(e, b);
    if (e.dataset) e.dataset.sig = '';
  }
  function paint(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return; if (!b.classList.contains('mb-b')) fill(e, w);
    const pid = Side.pidOf(w), ts = tilesOf(w, pid), cols = colsOf(w), ps = pagesOf(w);
    const sig = JSON.stringify([pid, cols, ts, ps.map(p => [p.id, p.name || ''])]);
    if (b._sig !== sig) { b._sig = sig; draw(b, w, ts, cols); }
    paintSel(b); fit(b);
  }
  function tileHtml(t) {
    const img = t.k === 'img', src = img && t.blob ? Scrap.cached(t.blob) : null, hexs = t.k === 'col' ? `<small>${hx(t.c)}</small>` : '';
    const tip = `${t.cap ? t.cap + ' — ' : ''}${KN[t.k]}${t.k === 'col' ? ' ' + hx(t.c) : ''} · 두 번 누르면 ${img ? '크게 보기' : '바꾸기'} · 끌어서 옮기기`;
    return `<div class="mb-t k-${t.k}${!img && lightOf(t) ? ' lt' : ''}${img ? ' im' : ''}${img && t.blob && !src ? ' ld' : ''}" role="listitem" data-t="${esc(t.id)}"${img && t.blob ? ` data-blob="${esc(t.blob)}"` : ''} style="grid-area:${t.y + 1}/${t.x + 1}/span ${t.h}/span ${t.w};${styleOf(t)}" title="${esc(tip)}">${img ? `<img alt="" draggable="false"${src ? ` src="${src}"` : ''}>` : ''}<span class="kd">${KN[t.k]}</span>${t.cap || hexs ? `<em>${esc(t.cap || '')}${hexs}</em>` : ''}<span class="mb-rz" title="끌어서 칸 크기" aria-hidden="true"></span></div>`;
  }
  function draw(b, w, ts, cols) {
    const grid = $('.mb-grid', b), R = Math.max(cols, rowsOf(ts));   // 판 = cols×cols(4×4) — 칸이 더 아래에 있으면 그만큼
    grid.style.setProperty('--cols', String(cols));
    const occ = new Set(); ts.forEach(t => { for (let i = 0; i < t.w; i++) for (let j = 0; j < t.h; j++) occ.add(`${t.x + i},${t.y + j}`); });
    let cells = ''; for (let y = 0; y < R; y++) for (let x = 0; x < cols; x++) if (!occ.has(`${x},${y}`)) cells += `<i class="mb-c" data-x="${x}" data-y="${y}" style="grid-area:${y + 1}/${x + 1}" title="빈 칸 — 두 번 누르면 여기에 더하기"></i>`;
    grid.innerHTML = cells + ts.map(tileHtml).join('');
    $$('.mb-t[data-blob]', grid).forEach(te => { if ($('img', te).getAttribute('src')) return; Scrap.blob(te.dataset.blob).then(d => { if (!te.isConnected) return; te.classList.remove('ld'); if (d) $('img', te).src = d; else te.classList.add('bad'); }); });
    const em = $('.mb-empty', b); em.hidden = ts.length > 0; em.textContent = '빈 보드예요 — 아래 ‘＋ 칸’으로 그림 · 색 · 그라데이션 · 무늬를 놓아요(빈 칸은 빈 채로 둬도 돼요)';
    const pal = []; ts.forEach(t => colorsOf(t).forEach(c => { if (!pal.includes(c)) pal.push(c); }));
    $('.mb-pal', b).innerHTML = pal.slice(0, 10).map(c => `<button type="button" class="mb-sw" data-c="${c}" style="background:${c}" title="${c} — 누르면 색 코드 복사" aria-label="${c} 복사"></button>`).join('')
      + `<span class="mb-pn">${pal.length ? `팔레트 ${pal.length}` : ''}</span><button type="button" class="mb-add" title="칸 더하기 — 그림 · 색 · 그라데이션 · 무늬">${ic('plus')}<span>칸</span></button>`;
    $('.mb-pgs', b).innerHTML = Side.pagesHtml(w);
    b.classList.toggle('mb-none', !ts.length);
  }
  let sel = null;   // 고른 칸 { wid, tid }
  function paintSel(b) { const wid = (b.closest('[data-wb]') || {}).dataset; const id = wid && wid.wb; $$('.mb-t', b).forEach(t => t.classList.toggle('sel', !!sel && sel.wid === id && sel.tid === t.dataset.t)); }
  function pick(wid, tid) { sel = wid && tid ? { wid, tid } : null; $$('.mb-b').forEach(paintSel); }
  function fit(b) {
    const grid = $('.mb-grid', b); if (!grid) return; const W = grid.clientWidth; if (!W) return;
    const cols = +grid.style.getPropertyValue('--cols') || 3, cw = (W - PAD * 2 - GAP * (cols - 1)) / cols, row = Math.max(26, Math.round(cw * 0.78));
    if (grid._row !== row) { grid._row = row; grid.style.setProperty('--row', row + 'px'); }
    const wide = W >= 400; if (b.classList.contains('mb-wide') !== wide) b.classList.toggle('mb-wide', wide);
  }
  // 화 보드 카드의 작은 그림(첫 쪽 · 위 네 줄까지)
  function mini(w) {
    const ts = tilesOf(w), cols = colsOf(w); if (!ts.length) return '<p class="mb-mini0">빈 보드</p>';
    const R = Math.min(4, rowsOf(ts));
    return `<div class="mb-mini" style="--cols:${cols}">${ts.filter(t => t.y < R).map(t => { const src = t.k === 'img' && t.blob ? Scrap.cached(t.blob) : null; return `<i class="k-${t.k}" style="grid-area:${t.y + 1}/${t.x + 1}/span ${Math.min(t.h, R - t.y)}/span ${t.w};${styleOf(t)}"${t.k === 'img' && t.blob && !src ? ` data-blob="${esc(t.blob)}"` : ''}>${src ? `<img src="${src}" alt="">` : ''}</i>`; }).join('')}</div>`;
  }
  function hydrate(root) { $$('.mb-mini i[data-blob]', root).forEach(i => { if ($('img', i)) return; Scrap.blob(i.dataset.blob).then(d => { if (d && i.isConnected && !$('img', i)) i.innerHTML = `<img src="${d}" alt="">`; }); }); }

  /* ---------- 손길 ---------- */
  function cellAt(grid, cx, cy, w, h) {
    const r = grid.getBoundingClientRect(), cols = +grid.style.getPropertyValue('--cols') || 3, cw = (grid.clientWidth - PAD * 2 - GAP * (cols - 1)) / cols, row = grid._row || 60;
    const x = Math.floor((cx - r.left - PAD + grid.scrollLeft) / (cw + GAP)), y = Math.floor((cy - r.top - PAD + grid.scrollTop) / (row + GAP));
    return { x: Math.max(0, Math.min(cols - (w || 1), x)), y: Math.max(0, y) };
  }
  function wire(e, b) {
    if (b._mw) return; b._mw = 1;
    const wid = () => e.dataset.wb, grid = $('.mb-grid', b);
    let down = null;
    grid.addEventListener('pointerdown', ev => { const t = ev.target.closest('.mb-t'); down = { x: ev.clientX, y: ev.clientY, tid: t ? t.dataset.t : null }; if (t) pick(wid(), t.dataset.t); else pick(null); });
    grid.addEventListener('dblclick', ev => {
      const t = ev.target.closest('.mb-t'); if (t) { ev.stopPropagation(); if (t.classList.contains('im')) view(wid(), t.dataset.t); else editTile(wid(), t.dataset.t); return; }   // 그림 칸 = 크게 보기(견본) · 색 · 그라데이션 · 무늬 = 바꾸기
      const c = ev.target.closest('.mb-c'); if (c) { ev.stopPropagation(); const r = c.getBoundingClientRect(); addMenu(wid(), r.left, r.bottom + 4, { x: +c.dataset.x, y: +c.dataset.y }); }
    });
    grid.addEventListener('contextmenu', ev => { const t = ev.target.closest('.mb-t'); if (!t) return; ev.preventDefault(); ev.stopPropagation(); tileMenu(wid(), t.dataset.t, ev.clientX, ev.clientY); });
    U.longPress(grid, ev => { const t = ev.target.closest && ev.target.closest('.mb-t'); if (t) tileMenu(wid(), t.dataset.t, ev.clientX, ev.clientY); });
    b.addEventListener('click', ev => {
      const s = ev.target.closest('.mb-sw'); if (s) { ev.stopPropagation(); Side.copy(s.dataset.c, `‘${s.dataset.c}’ 색 코드를 복사했어요`); return; }
      const a = ev.target.closest('.mb-add'); if (a) { ev.stopPropagation(); const r = a.getBoundingClientRect(); addMenu(wid(), r.left, r.bottom + 4); }
    });
    Side.wirePages($('.mb-pgs', b), wid);
    // 칸 옮기기(마우스 · 펜 — 손가락은 길게 눌러 메뉴) · 손잡이 = 칸 크기
    let mv = null, rz = null;
    U.drag(grid, {
      skip: ev => ev.pointerType === 'touch' || !ev.target.closest('.mb-t') || !!ev.target.closest('.mb-rz'),
      onStart: m => { mv = moveStart(e, grid, down, m); },
      onMove: m => { if (mv) moveOn(mv, m); },
      onEnd: () => { const s = mv; mv = null; if (s) moveEnd(s); }
    });
    U.drag(grid, {
      skip: ev => ev.pointerType === 'touch' || !ev.target.closest('.mb-rz'),
      onStart: () => { rz = sizeStart(e, grid, down); },
      onMove: m => { if (rz) sizeOn(rz, m); },
      onEnd: () => { const s = rz; rz = null; if (s) sizeEnd(s); }
    });
    // 그림 파일을 끌어 놓기
    const files = ev => !!ev.dataTransfer && [...(ev.dataTransfer.types || [])].includes('Files');
    b.addEventListener('dragover', ev => { if (!files(ev)) return; ev.preventDefault(); ev.stopPropagation(); ev.dataTransfer.dropEffect = 'copy'; b.classList.add('mb-dropon'); });
    b.addEventListener('dragleave', ev => { if (!b.contains(ev.relatedTarget)) b.classList.remove('mb-dropon'); });
    b.addEventListener('drop', ev => { if (!files(ev)) return; ev.preventDefault(); ev.stopPropagation(); b.classList.remove('mb-dropon'); const fs = [...ev.dataTransfer.files].filter(f => /^image\//.test(f.type)); if (fs.length) addImages(wid(), fs, cellAt(grid, ev.clientX, ev.clientY)); else U.toast('무드보드에는 그림 파일만 놓을 수 있어요', 2400); });
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => fit(b)).observe(b);
  }
  function geo(grid) { const cols = +grid.style.getPropertyValue('--cols') || 3; return { cols, cw: (grid.clientWidth - PAD * 2 - GAP * (cols - 1)) / cols, row: grid._row || 60 }; }
  function moveStart(e, grid, down, m) {
    const te = down && down.tid ? $(`.mb-t[data-t="${CSS.escape(down.tid)}"]`, grid) : null, w = S.items[e.dataset.wb]; if (!te || !w) return null;
    const t = tilesOf(w).find(x => x.id === down.tid); if (!t) return null;
    const r = te.getBoundingClientRect(), g = te.cloneNode(true); g.classList.add('mb-lift'); g.classList.remove('sel'); g.style.cssText += `;width:${r.width}px;height:${r.height}px;left:${r.left}px;top:${r.top}px;grid-area:auto`;
    document.body.appendChild(g); te.classList.add('mb-src');
    const drop = el('<i class="mb-drop" aria-hidden="true"></i>'); grid.appendChild(drop);
    document.body.classList.add('vb-dragging');
    return { e, grid, te, g, drop, t, wid: w.id, gx: (down.x || m.clientX) - r.left, gy: (down.y || m.clientY) - r.top, to: { x: t.x, y: t.y } };
  }
  function moveOn(s, m) {
    s.g.style.left = (m.clientX - s.gx) + 'px'; s.g.style.top = (m.clientY - s.gy) + 'px';
    const G = geo(s.grid), r = s.grid.getBoundingClientRect();
    const x = Math.round((m.clientX - s.gx - r.left - PAD + s.grid.scrollLeft) / (G.cw + GAP)), y = Math.round((m.clientY - s.gy - r.top - PAD + s.grid.scrollTop) / (G.row + GAP));
    s.to = { x: Math.max(0, Math.min(G.cols - s.t.w, x)), y: Math.max(0, y) };
    s.drop.style.gridArea = `${s.to.y + 1}/${s.to.x + 1}/span ${s.t.h}/span ${s.t.w}`;
  }
  function moveEnd(s) {
    s.g.remove(); s.drop.remove(); s.te.classList.remove('mb-src'); document.body.classList.remove('vb-dragging');
    if (s.to.x === s.t.x && s.to.y === s.t.y) return;
    change(s.wid, null, (nw, pg) => { const t = pg.tiles.find(x => x.id === s.t.id); if (!t) return false; t.x = s.to.x; t.y = s.to.y; settle(pg.tiles, t.id, nw.cols); });
    pick(s.wid, s.t.id);
  }
  function sizeStart(e, grid, down) {
    const w = S.items[e.dataset.wb], te = down && down.tid ? $(`.mb-t[data-t="${CSS.escape(down.tid)}"]`, grid) : null; if (!w || !te) return null;
    const t = tilesOf(w).find(x => x.id === down.tid); if (!t) return null;
    te.classList.add('sizing'); document.body.classList.add('vb-dragging');
    return { grid, te, t, wid: w.id, r: te.getBoundingClientRect(), to: { w: t.w, h: t.h } };
  }
  function sizeOn(s, m) {
    const G = geo(s.grid);
    const w = Math.max(1, Math.min(G.cols - s.t.x, Math.round((m.clientX - s.r.left + GAP) / (G.cw + GAP)))), h = Math.max(1, Math.min(MAXH, Math.round((m.clientY - s.r.top + GAP) / (G.row + GAP))));
    s.to = { w, h }; s.te.style.gridArea = `${s.t.y + 1}/${s.t.x + 1}/span ${h}/span ${w}`;
  }
  function sizeEnd(s) {
    s.te.classList.remove('sizing'); document.body.classList.remove('vb-dragging');
    if (s.to.w === s.t.w && s.to.h === s.t.h) return;
    change(s.wid, null, (nw, pg) => { const t = pg.tiles.find(x => x.id === s.t.id); if (!t) return false; t.w = s.to.w; t.h = s.to.h; settle(pg.tiles, t.id, nw.cols); });
  }

  /* ---------- 더하기 · 바꾸기 · 지우기 ---------- */
  async function addMenu(wid, x, y, at) {
    const pats = PK.map(k => ({ id: 'pat:' + k, label: PAT[k].n, ihtml: sw(PAT[k].css(PAT[k].bg, PAT[k].ink)) }));
    const r = await U.menu([{ header: '무드보드에 더하기' }, { id: 'img', label: '그림', icon: 'image', hint: '붙여넣기 · 파일 · 끌어 놓기' }, { id: 'col', label: '색', ihtml: sw('background:#7A1F2B'), hint: '고르기 · #코드' }, { id: 'grad', label: '그라데이션', ihtml: sw('background:linear-gradient(135deg,#2B3A67,#9A6A8E 55%,#F0B999)'), hint: '두세 색 · 방향' }, { id: 'pat', label: '무늬', ihtml: sw(PAT.tartan.css(PAT.tartan.bg, PAT.tartan.ink)), kids: pats }, 'sep', { id: 'page', label: '새 페이지', icon: 'plus' }], x, y);
    if (!r) return;
    if (r === 'img') { pickImages(wid, at); return; }
    if (r === 'page') { Side.addPage(wid); return; }
    if (r === 'col' || r === 'grad') { const w = S.items[wid]; const n = count(w); const t0 = r === 'col' ? { k: 'col', c: DEF[n % DEF.length] } : { k: 'grad', c: '#2B3A67', c3: '#9A6A8E', c2: '#F0B999', ang: '135' }; const v = await dialog(t0, true); if (v) addTile(wid, Object.assign(t0, v), at); return; }
    if (r.startsWith('pat:')) { const k = r.slice(4), P = PAT[k]; if (P) addTile(wid, { k: 'pat', p: k, c: P.bg, c2: P.ink, cap: '' }, at); }
  }
  function addTile(wid, t, at) {
    let nid = null;
    change(wid, null, (nw, pg) => {
      const cols = nw.cols, tile = Object.assign({}, t, { id: U.uid('t') }); tile.w = Math.max(1, Math.min(cols, tile.w || 1)); tile.h = Math.max(1, Math.min(MAXH, tile.h || 1));
      const p = at && at.x + tile.w <= cols && !pg.tiles.some(q => hit(q, { x: at.x, y: at.y, w: tile.w, h: tile.h })) ? at : freeCell(pg.tiles, tile.w, tile.h, cols);
      tile.x = p.x; tile.y = p.y; delete tile.__extra; pg.tiles.push(tile); nid = tile.id;
    });
    if (nid) { pick(wid, nid); Canvas.select(wid, false); }
    return nid;
  }
  function addColors(wid, cs) {
    const list = cs.map(c => hx(c)).filter((c, i, a) => a.indexOf(c) === i).slice(0, 12); if (!list.length) return;
    change(wid, null, (nw, pg) => { list.forEach(c => { const p = freeCell(pg.tiles, 1, 1, nw.cols); pg.tiles.push({ id: U.uid('t'), k: 'col', c, cap: '', x: p.x, y: p.y, w: 1, h: 1 }); }); });
    U.toast(list.length > 1 ? `색 ${list.length}개를 놓았어요` : `‘${list[0]}’ 색을 놓았어요`, 2400, { label: '되돌리기', fn: undo });
  }
  function pickImages(wid, at) {
    const inp = el('<input type="file" accept="image/*" multiple hidden>'); document.body.appendChild(inp);
    inp.addEventListener('change', () => { const fs = [...inp.files]; inp.remove(); if (fs.length) addImages(wid, fs, at); }, { once: true });
    inp.click(); setTimeout(() => { if (inp.isConnected && !inp.files.length) inp.remove(); }, 60000);
  }
  async function addImages(wid, files, at) {
    const fs = [...files].filter(f => /^image\//.test(f.type)); if (!fs.length) return;
    U.toast(fs.length > 1 ? `그림 ${fs.length}개를 줄이는 중…` : '그림을 줄이는 중…', 1800);
    const out = [];
    for (const f of fs) { try { const { bid, r } = await Scrap.keepImage(f); out.push({ k: 'img', blob: bid, iw: r.w, ih: r.h, cap: String(f.name || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/^image$/i, '').slice(0, 40), w: r.w / Math.max(1, r.h) > 1.45 ? 2 : 1, h: r.h / Math.max(1, r.w) > 1.45 ? 2 : 1 }); } catch (e) { U.toast(`‘${f.name || '그림'}’을 읽지 못했어요`, 3000); } }
    if (!out.length || !S.items[wid]) return;
    let first = null;
    change(wid, null, (nw, pg) => { out.forEach((t, i) => { const cols = nw.cols; t.w = Math.min(t.w, cols); const p = i === 0 && at && at.x + t.w <= cols && !pg.tiles.some(q => hit(q, { x: at.x, y: at.y, w: t.w, h: t.h })) ? at : freeCell(pg.tiles, t.w, t.h, cols); Object.assign(t, { id: U.uid('t'), x: p.x, y: p.y }); pg.tiles.push(t); if (!first) first = t.id; }); });
    if (first) pick(wid, first);
    U.toast(out.length > 1 ? `그림 ${out.length}개를 무드보드에 놓았어요` : '그림을 무드보드에 놓았어요', 2600, { label: '되돌리기', fn: undo });
  }
  // 칸 창 — 종류마다(새로 놓을 때도) → 고친 칸(patch) | null
  function dialog(t, isNew) {
    const k = t.k, pv = '<div class="mb-pv"><div class="mb-t"></div></div>';
    const cap = { id: 'cap', label: '이름', value: t.cap || '', placeholder: k === 'col' ? '예: 밤하늘 · 카일의 눈' : k === 'img' ? '예: 대공저의 밤' : '예: 북부의 겨울' };
    const fields = k === 'col' ? [{ id: 'c', label: '색', type: 'color', value: hx(t.c, '#7A1F2B'), fallback: '#7A1F2B' }, cap]
      : k === 'grad' ? [{ id: 'c', label: '시작 색', type: 'color', value: hx(t.c, '#2B3A67'), half: true }, { id: 'c2', label: '끝 색', type: 'color', value: hx(t.c2, '#F0B999'), half: true }, { id: 'c3', label: '가운데 색(없어도 돼요)', type: 'color', value: okHex(t.c3) ? hx(t.c3) : '', none: '없음' }, { id: 'ang', label: '방향', type: 'chips', value: String(t.ang == null ? '135' : t.ang), options: ANG.map(([v, l]) => ({ value: v, label: l })) }, cap]
      : k === 'pat' ? [{ id: 'p', label: '무늬', type: 'chips', value: PAT[t.p] ? t.p : 'stripe', options: PK.map(x => ({ value: x, label: PAT[x].n, ihtml: sw(PAT[x].css(PAT[x].bg, PAT[x].ink)) })) }, { id: 'c', label: '바탕 색', type: 'color', value: hx(t.c, patOf(t).bg), half: true }, { id: 'c2', label: '무늬 색', type: 'color', value: hx(t.c2, patOf(t).ink), half: true }, cap]
      : [cap];
    const tileOf = v => Object.assign({}, t, v, { ang: v.ang != null ? v.ang : t.ang });
    const paintPv = (v, d) => { const p = d && $('.mb-pv .mb-t', d); if (!p) return; const x = tileOf(v || {}); p.className = `mb-t k-${k}${k !== 'img' && lightOf(x) ? ' lt' : ''}`; p.setAttribute('style', styleOf(x)); p.innerHTML = k === 'img' && t.blob && Scrap.cached(t.blob) ? `<img alt="" src="${Scrap.cached(t.blob)}">` : ''; if (x.cap || k === 'col') p.insertAdjacentHTML('beforeend', `<em>${esc(x.cap || '')}${k === 'col' ? `<small>${hx(x.c)}</small>` : ''}</em>`); };
    const title = `${KN[k]} 칸${isNew ? ' 놓기' : ' 바꾸기'}`;
    return U.dialog({ title, cls: 'mb-dlg', body: pv, fields, ok: isNew ? '놓기' : '바꾸기', extra: k === 'img' && !isNew ? [{ id: 'img', label: '그림 바꾸기', icon: 'image' }] : [], onChange: paintPv, onMount: d => paintPv(null, d) }).then(v => {
      if (!v) return null; if (v.__extra) return v;
      const out = { cap: String(v.cap || '').trim().slice(0, 40) };
      if (k === 'col') out.c = hx(v.c, '#7A1F2B');
      if (k === 'grad') { out.c = hx(v.c, '#2B3A67'); out.c2 = hx(v.c2, '#F0B999'); out.c3 = okHex(v.c3) ? hx(v.c3) : ''; out.ang = v.ang || '135'; }
      if (k === 'pat') { out.p = PAT[v.p] ? v.p : 'stripe'; out.c = hx(v.c, PAT[out.p].bg); out.c2 = hx(v.c2, PAT[out.p].ink); }
      return out;
    });
  }
  async function editTile(wid, tid) {
    const w = S.items[wid], t = w && tilesOf(w).find(x => x.id === tid); if (!t) return;
    pick(wid, tid); const v = await dialog(t, false); if (!v) return;
    if (v.__extra === 'img') { replaceImage(wid, tid); return; }
    change(wid, null, (nw, pg) => { const x = pg.tiles.find(q => q.id === tid); if (!x) return false; Object.assign(x, v); });
  }
  function replaceImage(wid, tid) {
    const inp = el('<input type="file" accept="image/*" hidden>'); document.body.appendChild(inp);
    inp.addEventListener('change', async () => { const f = inp.files[0]; inp.remove(); if (!f) return; try { const { bid, r } = await Scrap.keepImage(f); change(wid, null, (nw, pg) => { const x = pg.tiles.find(q => q.id === tid); if (!x) return false; Object.assign(x, { blob: bid, iw: r.w, ih: r.h }); }); } catch (e) { U.toast('그림을 읽지 못했어요', 3000); } }, { once: true });
    inp.click();
  }
  function delTile(wid, tid) {
    const w = S.items[wid], t = w && tilesOf(w).find(x => x.id === tid); if (!t) return;
    if (sel && sel.tid === tid) pick(null);
    change(wid, `${t.cap ? `‘${t.cap}’ ` : ''}${KN[t.k]} 칸을 지웠어요`, (nw, pg) => { pg.tiles = pg.tiles.filter(x => x.id !== tid); }, { loud: true });
  }
  function setSize(wid, tid, a, b) { change(wid, null, (nw, pg) => { const t = pg.tiles.find(x => x.id === tid); if (!t) return false; t.w = a; t.h = b; settle(pg.tiles, tid, nw.cols); }); }
  function setCols(wid, n) {
    n = Math.max(MINC, Math.min(MAXC, n)); const w = S.items[wid]; if (!isMood(w) || colsOf(w) === n) return;
    change(wid, `무드보드 — ${n}×${n} 판`, nw => { nw.cols = n; nw.pages.forEach(p => { p.tiles = (p.tiles || []).filter(t => t && t.id && KN[t.k]); settle(p.tiles, null, n); }); });
  }
  async function tileMenu(wid, tid, x, y) {
    const w = S.items[wid], t = w && tilesOf(w).find(q => q.id === tid); if (!t) return; pick(wid, tid);
    const cols = colsOf(w), sizes = [[1, 1], [2, 1], [1, 2], [2, 2], [3, 1], [3, 2], [2, 3], [3, 3], [4, 2], [4, 4]].filter(([a, b]) => a <= cols && b <= Math.max(cols, 4));
    const tip = (a, b) => (a > b ? '가로로 길게' : b > a ? '세로로 길게' : a === 1 ? '한 칸' : '');
    const items = [{ header: t.cap || KN[t.k] }, { id: 'edit', label: t.k === 'img' ? '이름 · 그림 바꾸기…' : '바꾸기…', icon: 'edit', hint: t.k === 'img' ? '' : '두 번 누르기' }, { id: 'size', label: '크기 — 가로×세로', icon: 'full', hint: `${t.w}×${t.h}`, kids: sizes.map(([a, b]) => ({ id: `sz:${a}:${b}`, label: `${a}×${b}`, hint: tip(a, b), on: t.w === a && t.h === b })) }];
    if (t.k === 'col') items.push({ id: 'hex', label: '색 코드 복사', icon: 'copy', hint: hx(t.c) });
    if (t.k === 'img' && t.blob) items.push({ id: 'view', label: '크게 보기', icon: 'full', hint: '두 번 누르기' });
    items.push('sep', { id: 'del', label: '칸 지우기', icon: 'trash', danger: true, hint: 'Delete' });
    const r = await U.menu(items, x, y); if (!r) return;
    if (r === 'edit') editTile(wid, tid);
    else if (r.startsWith('sz:')) { const [, a, b] = r.split(':'); setSize(wid, tid, +a, +b); }
    else if (r === 'hex') Side.copy(hx(t.c), `‘${hx(t.c)}’ 색 코드를 복사했어요`);
    else if (r === 'view') view(wid, tid);
    else if (r === 'del') delTile(wid, tid);
  }
  async function view(wid, tid) {
    const w = S.items[wid]; if (!w) return; const imgs = tilesOf(w).filter(t => t.k === 'img' && t.blob);
    const srcs = await Promise.all(imgs.map(t => Scrap.cached(t.blob) ? Promise.resolve(Scrap.cached(t.blob)) : Scrap.blob(t.blob)));
    const list = srcs.filter(Boolean); if (!list.length) return; await Docs.ready();
    Editor.lightbox(list, Math.max(0, imgs.findIndex(t => t.id === tid)));
  }
  // 위젯 메뉴(canvas.js — story.js menuItems)
  const menuItems = w => [{ id: 'mbadd', label: '칸 더하기…', icon: 'plus' }, { id: 'mbcols', label: '판 크기(칸 수)', icon: 'cols', hint: `${colsOf(w)}×${colsOf(w)}`, kids: [2, 3, 4, 5, 6].map(n => ({ id: 'mbc:' + n, label: `${n}×${n}`, hint: n === 4 ? '기본' : '', on: colsOf(w) === n })) }, { id: 'pgadd', label: '페이지 더하기', icon: 'plus' }];
  function onMenu(id, r, x, y) {
    if (r === 'mbadd') { addMenu(id, x, y); return true; }
    if (typeof r === 'string' && r.startsWith('mbc:')) { setCols(id, +r.slice(4)); return true; }
    return false;
  }

  /* ---------- 판에서 — Delete = 고른 칸 지우기 · Ctrl+V = 그림 · #색 코드 ---------- */
  const typing = t => !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''));
  const onBoard = id => { const e = typeof Canvas !== 'undefined' ? Canvas.elOf(id) : null; return !!e && (e.classList.contains('wbw') || e.classList.contains('sd-w')); };
  document.addEventListener('keydown', ev => {
    if (!sel || ev.defaultPrevented || typing(ev.target) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (Canvas.V.sel !== sel.wid || document.querySelector('.backdrop, body > .menu')) return;
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); ev.stopImmediatePropagation(); delTile(sel.wid, sel.tid); }
    else if (ev.key === 'Escape') pick(null);
  }, true);
  document.addEventListener('paste', ev => {
    const id = Canvas.V.sel, w = S.items[id]; if (!isMood(w) || !onBoard(id) || typing(ev.target) || typing(document.activeElement) || document.querySelector('.backdrop, body > .menu')) return;
    const dt = ev.clipboardData; if (!dt) return;
    const fs = [...(dt.files || [])].filter(f => /^image\//.test(f.type));
    if (fs.length) { ev.preventDefault(); ev.stopImmediatePropagation(); addImages(id, fs); return; }
    const t = (dt.getData('text/plain') || '').trim(), re = /#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, cs = t.match(re);
    if (cs && cs.length && !t.replace(re, '').replace(/[\s,;·|/]+/g, '')) { ev.preventDefault(); ev.stopImmediatePropagation(); addColors(id, cs); }
  }, true);

  return { KN, PAT, isMood, blankPage, pagesOf, colsOf, tilesOf, count, fill, paint, mini, hydrate, addMenu, addTile, addColors, addImages, editTile, delTile, setCols, tileMenu, menuItems, onMenu, styleOf, colorsOf, settle, pick };
})();
