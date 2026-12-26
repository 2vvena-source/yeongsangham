/* js/photofit.js · v5.2 사진 맞추기 — 타래 표지 · 그림 위젯의 사진을 창(그림 칸)에 맞춰 자르기
   작가 12/12 16:30 건의 ‘타래가 되면 사진이 영상 썸네일 비율로 고정됨 → 스케일바로 자유롭게(자유변형) · 썸네일 위치 변경’
   → 16:53 물음 답 ‘1 가 맞음 · 사진 같은 것도 크롭 영역을 창 영역에 맞춰서 · 대부분의 이미지 크롭 프로그램처럼(썸네일 편집 등)’.
   · 창 = 타래 위젯의 표지 칸(위젯 키를 따라감 — 비율에 안 묶임) · 그림 위젯의 그림 칸. 사진은 창에 꽉 차게(처음) 놓이고,
     ‘사진 맞추기’(칸에 마우스 → 오른쪽 위 칩 · 우클릭 · 폰은 길게 누른 메뉴)에서 끌어서 보이는 자리 · 크기 막대(왼쪽 끝 = 사진 전체 · 눈금 = 꽉 채움 · 오른쪽 = 세 배) · 휠 · 두 손가락.
     창 밖으로 넘친 사진은 흐리게 보이고(자르는 프로그램처럼) · 끝(Enter) = 저장(되돌리기 한 번) · 취소(Esc) · 처음대로.
   · 자른 값 cov = { x, y, s } — x · y = 사진을 창의 어디에 붙일지(0 왼쪽 · 위 끝을 맞춤 · 0.5 가운데 · 1 오른쪽 · 아래 끝 — CSS object-position과 같은 뜻)
     · s = 크기(0 사진 전체 · 1 꽉 채움 · 3 세 배). 창 크기와 상관없는 값이라 위젯 크기를 바꿔도 ‘위 끝에 맞춘 것’은 위 끝 그대로(얼굴이 안 잘림),
     판 위 모양은 CSS(컨테이너 단위 — vbox.css .vb-crop)만으로 셈한다. 사진이 창보다 작은 쪽(크기 1 아래)은 가운데.
   · 타래 위젯은 cov.k = 첫 장의 열쇠(영상 v:vid · 그림 b:blob) — 장 차례가 바뀌어 첫 장이 달라지면 처음대로. 복사해도 열쇠가 같아 그대로.
     타래에 cov가 없으면 첫 장(그림 위젯이던 때)의 cov를 씀. 이름은 새 칸 cov 하나(store 규약 그대로 — 위젯 문서에 얹음). */
const PhotoFit = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const DEF = { x: 0.5, y: 0.5, s: 1 }, SMAX = 3, KNEE = 40;   // 막대 0~100 — 40 = 꽉 채움
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  const r4 = v => Math.round(v * 10000) / 10000;
  const clampS = s => Math.max(0, Math.min(SMAX, s));
  const norm = c => { c = c || {}; return { x: Math.max(0, Math.min(1, num(c.x, 0.5))), y: Math.max(0, Math.min(1, num(c.y, 0.5))), s: clampS(num(c.s, 1)) }; };
  const sOf = v => (v <= KNEE ? v / KNEE : 1 + (v - KNEE) / (100 - KNEE) * (SMAX - 1));
  const vOf = s => (s <= 1 ? s * KNEE : KNEE + (s - 1) / (SMAX - 1) * (100 - KNEE));
  const isVid = p => !!p && p.kind === 'video';
  const keyOf = p => (isVid(p) ? 'v:' + (p.vid || p.id) : 'b:' + (p.blob || p.id));
  const arOf = p => (p && p.kind === 'image' && p.iw && p.ih ? p.iw / p.ih : 16 / 9);   // 영상 썸네일(mqdefault)은 16:9 — 다른 그림이면 불러온 뒤 고침(아래 load)
  const firstOf = w => (w && w.kind === 'tarae' && typeof Tarae !== 'undefined' ? Tarae.pages(w.id)[0] || null : null);
  const srcOf = p => (!p ? null : isVid(p) ? M.thumbSrc(p) : p.kind === 'image' ? Scrap.cached(p.blob) : null);

  // 사진 맞추기를 쓸 수 있는 위젯 — 그림 위젯 · 첫 장이 영상(썸네일 있음)이나 그림인 타래
  function can(w) {
    if (!w || w.trashed) return false;
    if (w.kind === 'image') return !!w.blob;
    const p = firstOf(w); return !!p && (isVid(p) ? !!M.thumbSrc(p) : p.kind === 'image' && !!p.blob);
  }
  // 지금 자른 값(늘 온전한 값)
  function of(w, p) {
    if (!w) return Object.assign({}, DEF);
    if (w.kind === 'tarae') { p = p || firstOf(w); if (w.cov && p && w.cov.k === keyOf(p)) return norm(w.cov); if (p && p.kind === 'image' && p.cov) return norm(p.cov); return Object.assign({}, DEF); }
    return w.cov ? norm(w.cov) : Object.assign({}, DEF);
  }
  const vars = (c, ar) => { c = norm(c); return `--ar:${r4(ar || 16 / 9)};--s:${r4(c.s)};--fx:${r4(c.x)};--fy:${r4(c.y)}`; };
  const img = (src, c, ar) => `<img class="vb-ci" src="${src}" alt="" decoding="async" draggable="false" style="${vars(c, ar)}">`;
  // 타래 위젯 표지 — 자를 수 있는 사진이면 그 img(아니면 '' → tarae.js faceOf 그대로)
  function face(w, p) { if (!p || !(isVid(p) || p.kind === 'image')) return ''; const s = srcOf(p); return s ? img(s, of(w, p), arOf(p)) : ''; }
  // 그림 위젯 그림 칸
  const imageHtml = (w, d) => img(d, of(w), arOf(w));

  // 창 W×H(같은 단위)에 사진(가로/세로 ar)을 c로 놓은 자리 — CSS(.vb-crop > img.vb-ci)와 같은 셈
  //   큰 쪽: 남는 만큼(창 - 사진, 음수)에 x를 곱한 자리(0 = 왼쪽 끝 맞춤 · 1 = 오른쪽 끝 맞춤 — 빈 데가 안 생김) · 작은 쪽: 가운데
  function geo(W, H, ar, c) {
    const fit = Math.min(W, H * ar), fill = Math.max(W, H * ar);
    const cw = (fit + (fill - fit) * Math.min(c.s, 1)) * Math.max(c.s, 1), ch = cw / ar;
    const at = (a, b, f) => Math.min(0, (a - b) * f) + Math.max(0, (a - b) / 2);
    return { cw, ch, left: at(W, cw, c.x), top: at(H, ch, c.y) };
  }
  // 늘 온전한 값(0~1 · 크기 0~3)
  const fitC = (W, H, ar, c) => norm(c);
  // 사진이 left · top(창 기준)에 오게 하는 값 — 끌기 · 화살표(창보다 작은 쪽은 그대로)
  function moveTo(W, H, ar, c, left, top) {
    const g = geo(W, H, ar, c), fx = W - g.cw, fy = H - g.ch;
    return norm({ x: fx < -0.5 ? left / fx : c.x, y: fy < -0.5 ? top / fy : c.y, s: c.s });
  }

  // 그림이 다른 비율이면(직접 넣은 썸네일 등) 불러온 뒤 --ar을 고침
  document.addEventListener('load', ev => { const t = ev.target; if (!t || t.tagName !== 'IMG' || !t.classList.contains('vb-ci') || !t.naturalWidth) return; const ar = t.naturalWidth / t.naturalHeight; if (Math.abs(ar - (parseFloat(t.style.getPropertyValue('--ar')) || 0)) > 0.01) t.style.setProperty('--ar', String(r4(ar))); }, true);

  // 칸에 마우스를 올리면 오른쪽 위에 뜨는 칩(마우스가 있을 때만 — vbox.css)
  function chip(id) {
    const b = U.el(`<button type="button" class="vb-cropb" title="사진 맞추기 — 끌어서 보이는 자리 · 크기 막대" aria-label="사진 맞추기">${Icons.ui('crop', 'ic')}<span>사진 맞추기</span></button>`);
    b.addEventListener('pointerdown', ev => ev.stopPropagation());
    b.addEventListener('dblclick', ev => ev.stopPropagation());
    b.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); edit(id); });
    return b;
  }

  /* ---------- 사진 맞추기 창 — 화면이 어두워지고 창만 밝게(창 밖으로 넘친 사진은 흐리게) ---------- */
  let ed = null;
  const frameOf = (id, kind) => { const e = typeof Canvas !== 'undefined' ? Canvas.elOf(id) : null; return e ? $(kind === 'tarae' ? '.wbw-b > .vb-th' : '.vb-ith', e) : null; };
  async function edit(id) {
    if (ed) close(false);
    const w = S.items[id]; if (!can(w)) return;
    const page = w.kind === 'tarae' ? firstOf(w) : null, src0 = w.kind === 'tarae' ? srcOf(page) : Scrap.cached(w.blob);
    const src = src0 || (w.kind === 'image' ? await Scrap.blob(w.blob) : page && page.kind === 'image' ? await Scrap.blob(page.blob) : null);
    if (!src) { U.toast('사진을 아직 불러오지 못했어요 — 잠깐 뒤에 다시 해 주세요', 2600); return; }
    const we = Canvas.elOf(id); if (!we) return;
    Canvas.reveal(we, true);
    const fr = frameOf(id, w.kind); if (!fr) return;
    const im0 = $('img.vb-ci', fr); const ar = im0 && im0.naturalWidth ? im0.naturalWidth / im0.naturalHeight : arOf(page || w);
    const coarse = matchMedia('(pointer: coarse)').matches;
    const ov = U.el(`<div class="vb-cropx" role="dialog" aria-modal="true" aria-label="사진 맞추기" tabindex="-1">
      <img class="vb-cx-i" alt="" draggable="false">
      <div class="vb-cx-w"><span class="vb-cx-h">${Icons.ui('move', 'ic')}<span>${coarse ? '끌어서 보이는 자리 · 두 손가락으로 크기' : '끌어서 보이는 자리 · 휠로 크기'}</span></span></div>
      <div class="vb-cx-bar" role="toolbar" aria-label="사진 맞추기">
        <span class="vb-cx-t">전체</span><input type="range" min="0" max="100" step="1" list="vb-cx-k" aria-label="크기 — 왼쪽 끝은 사진 전체, 눈금은 꽉 채움, 오른쪽은 크게"><datalist id="vb-cx-k"><option value="${KNEE}"></option></datalist><span class="vb-cx-t">크게</span>
        <span class="vb-cx-sep" aria-hidden="true"></span>
        <button type="button" class="ibtn vb-cx-re" title="가운데 · 꽉 채움으로">처음대로</button><button type="button" class="ibtn vb-cx-no" title="Esc">취소</button><button type="button" class="ibtn primary vb-cx-ok" title="Enter">완료</button>
      </div></div>`);
    $('.vb-cx-i', ov).src = src;
    document.body.appendChild(ov); document.body.classList.add('vb-cropping');
    if (typeof Scrap !== 'undefined' && Scrap.hideTip) Scrap.hideTip();
    const c0 = of(w, page);
    ed = { id, kind: w.kind, page, ov, ar, c0, c: c0, R: fr.getBoundingClientRect(), rng: $('input[type=range]', ov) };
    layout(); ed.c = fitC(ed.R.width, ed.R.height, ar, c0); paint();
    wire(ov);
    ov.focus({ preventScroll: true });
    ed.hintT = setTimeout(hint, 2600);
  }
  function hint() { if (ed) ed.ov.classList.add('vb-cx-quiet'); }
  function layout() {
    if (!ed) return;
    const fr = frameOf(ed.id, ed.kind); if (fr && fr.isConnected) ed.R = fr.getBoundingClientRect();
    const R = ed.R, ov = ed.ov, win = $('.vb-cx-w', ov), bar = $('.vb-cx-bar', ov);
    Object.assign(win.style, { left: R.left + 'px', top: R.top + 'px', width: R.width + 'px', height: R.height + 'px' });
    const bw = bar.offsetWidth, bh = bar.offsetHeight, vw = innerWidth, vh = innerHeight;
    let top = R.bottom + 12; if (top + bh > vh - 8) top = R.top - bh - 12; if (top < 8) top = Math.max(8, Math.min(vh - bh - 8, R.bottom - bh - 10));
    const left = Math.max(8, Math.min(vw - bw - 8, R.left + R.width / 2 - bw / 2));
    Object.assign(bar.style, { left: left + 'px', top: top + 'px' });
  }
  function paint() {
    if (!ed) return;
    const { R, ar, c, ov } = ed, g = geo(R.width, R.height, ar, c), im = $('.vb-cx-i', ov);
    Object.assign(im.style, { left: (R.left + g.left) + 'px', top: (R.top + g.top) + 'px', width: g.cw + 'px', height: g.ch + 'px' });
    if (document.activeElement !== ed.rng) ed.rng.value = String(Math.round(vOf(c.s)));
  }
  const setC = c => { ed.c = fitC(ed.R.width, ed.R.height, ed.ar, { x: c.x, y: c.y, s: clampS(c.s) }); paint(); };
  function wire(ov) {
    const pts = new Map(); let g0 = null;
    const quiet = () => { if (ed) { clearTimeout(ed.hintT); ov.classList.add('vb-cx-quiet'); } };
    const start = () => {
      const P = [...pts.values()]; if (!P.length || !ed) { g0 = null; return; }
      g0 = P.length === 1 ? { pan: true, x: P[0].x, y: P[0].y, c: Object.assign({}, ed.c) } : { pan: false, d: Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) || 1, c: Object.assign({}, ed.c) };
      ov.classList.add('dragging'); quiet();
    };
    ov.addEventListener('pointerdown', ev => {
      if (!ed || ev.target.closest('.vb-cx-bar') || ev.button > 0) return;
      ev.preventDefault(); try { ov.setPointerCapture(ev.pointerId); } catch (e) {}
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); start();
    });
    ov.addEventListener('pointermove', ev => {
      if (!ed || !pts.has(ev.pointerId) || !g0) return;
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      const P = [...pts.values()];
      if (g0.pan && P.length === 1) { const g = geo(ed.R.width, ed.R.height, ed.ar, g0.c); setC(moveTo(ed.R.width, ed.R.height, ed.ar, g0.c, g.left + P[0].x - g0.x, g.top + P[0].y - g0.y)); }
      else if (!g0.pan && P.length >= 2) { const k = Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) / g0.d; setC(Object.assign({}, g0.c, { s: sOf(Math.max(0, Math.min(100, vOf(g0.c.s) + (k - 1) * 80))) })); }
    });
    const up = ev => { if (!pts.has(ev.pointerId)) return; pts.delete(ev.pointerId); if (pts.size) start(); else { g0 = null; ov.classList.remove('dragging'); } };
    ov.addEventListener('pointerup', up); ov.addEventListener('pointercancel', up);
    ov.addEventListener('wheel', ev => { if (!ed) return; ev.preventDefault(); quiet(); const dv = -ev.deltaY * (ev.deltaMode === 1 ? 1.6 : 0.05); setC(Object.assign({}, ed.c, { s: sOf(Math.max(0, Math.min(100, vOf(ed.c.s) + dv))) })); }, { passive: false });
    ov.addEventListener('contextmenu', ev => ev.preventDefault());
    ed.rng.addEventListener('input', () => { if (!ed) return; let v = +ed.rng.value; if (Math.abs(v - KNEE) <= 2) v = KNEE; quiet(); setC(Object.assign({}, ed.c, { s: sOf(v) })); });
    $('.vb-cx-re', ov).addEventListener('click', () => { if (!ed) return; setC(DEF); ed.rng.value = String(KNEE); });
    $('.vb-cx-no', ov).addEventListener('click', () => close(false));
    $('.vb-cx-ok', ov).addEventListener('click', () => close(true));
    window.addEventListener('keydown', onKey, true); window.addEventListener('resize', onResize);
  }
  function onResize() { if (!ed) return; layout(); paint(); }
  function onKey(ev) {
    if (!ed) return;
    const k = ev.key, stop = () => { ev.preventDefault(); ev.stopPropagation(); };
    if (k === 'Escape') { stop(); close(false); return; }
    if (k === 'Enter') { const t = ev.target; if (t && t.closest && t.closest('.vb-cx-re, .vb-cx-no')) { ev.stopPropagation(); return; } stop(); close(true); return; }
    const g = geo(ed.R.width, ed.R.height, ed.ar, ed.c), step = ev.shiftKey ? 20 : 4;
    if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
      if (ev.target === ed.rng && (k === 'ArrowLeft' || k === 'ArrowRight')) { ev.stopPropagation(); return; }   // 막대 위에서는 막대가
      stop(); const dx = k === 'ArrowLeft' ? -step : k === 'ArrowRight' ? step : 0, dy = k === 'ArrowUp' ? -step : k === 'ArrowDown' ? step : 0;
      setC(moveTo(ed.R.width, ed.R.height, ed.ar, ed.c, g.left - dx, g.top - dy)); return;   // 화살표 = 그쪽이 보이게(사진은 반대로)
    }
    if (k === '+' || k === '=' || k === '-' || k === '_') { stop(); setC(Object.assign({}, ed.c, { s: sOf(Math.max(0, Math.min(100, vOf(ed.c.s) + (k === '+' || k === '=' ? 5 : -5)))) })); return; }
    if (k === 'Tab' || k === ' ') { ev.stopPropagation(); return; }
    ev.stopPropagation(); if (ev.ctrlKey || ev.metaKey) ev.preventDefault();   // 판의 단축키(되돌리기 · 지우기 …)는 쉬게
  }
  function close(save) {
    if (!ed) return; const E = ed; ed = null;
    clearTimeout(E.hintT);
    window.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', onResize);
    E.ov.remove(); document.body.classList.remove('vb-cropping');
    if (save) commit(E);
  }
  function commit(E) {
    const w = S.items[E.id]; if (!w) return;
    const c = { x: r4(E.c.x), y: r4(E.c.y), s: r4(E.c.s) }, same = (a, b) => Math.abs(a.x - b.x) < 2e-4 && Math.abs(a.y - b.y) < 2e-4 && Math.abs(a.s - b.s) < 2e-4;
    if (same(c, E.c0)) return;
    const isDef = same(c, DEF), nw = Object.assign({}, w);
    if (E.kind === 'tarae') { const p = firstOf(w); if (!p) return; if (isDef && !(p.kind === 'image' && p.cov)) delete nw.cov; else nw.cov = { k: keyOf(p), x: c.x, y: c.y, s: c.s }; }
    else if (isDef) delete nw.cov; else nw.cov = { x: c.x, y: c.y, s: c.s };
    tx('사진을 맞췄어요', put => put('items', E.id, nw));
  }
  return { DEF, SMAX, KNEE, norm, of, can, face, imageHtml, vars, geo, moveTo, sOf, vOf, keyOf, chip, edit, close, get open() { return !!ed; } };
})();
