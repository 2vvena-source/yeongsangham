/* ============================================================
   winsize.js · 창 크기(v9.7.1 — 작가 12/23 15:43 ‘팝업 편집창 다 — 사용자가 원하는 대로 폭과 길이를 키울 수 있게’)
     가장자리 · 모서리를 끌어 폭 · 길이를 바꾸고, 이 기기에 창 종류마다 기억(UI.win[key] = { w, h }) · 손잡이를 두 번 누르면 처음 크기로.
     장면 묶음 창(shots.js UI.sxWin · .sx-rs)과 같은 문법 — 가운데 놓인 창은 양쪽으로 함께 늘어난다.
     WinSize.attach(el, key, o)
       o.min [w, h] · o.max(el) → [w, h](넘지 못할 크기 — 기본 화면) · o.fix(el) → { x: 'c' | 'l' | 'r', y: 'c' | 't' }(어느 끝이 붙어 있나 — 기본 가운데)
       o.off(el) → true면 지금은 끌지 않음(좁은 화면 · 화면 가득) · 끄는 동안 · 끝나면 el에 'vb-winsize' 이벤트
       el에 --ww · --wh(px)와 .vb-w · .vb-h를 붙인다 — 그것을 어떻게 쓸지는 vbox.css(문서 창 · 대화창).
     WinSize.wOf(el, key) → 지금 폭(끄는 중이면 그 값 · 아니면 기억한 값 · 없으면 0) — 제 자리를 스스로 잡는 창(퀘스트 창 dock)이 읽음.
     대화창(U.dialog — util.js는 건드리지 않음)은 아래 DLG 표의 것을 뜰 때 알아서 붙인다(body에 붙는 .backdrop > .dlg를 지켜봄).
   ============================================================ */
const WinSize = (() => {
  const DIRS = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
  const all = () => (typeof UI !== 'undefined' && UI.win && typeof UI.win === 'object' ? UI.win : {});
  const get = key => { const v = all()[key]; return v && typeof v === 'object' ? v : {}; };
  function set(key, o) {
    if (typeof UI === 'undefined') return;
    const cur = Object.assign({}, get(key), o); Object.keys(cur).forEach(k => { if (!cur[k]) delete cur[k]; });
    const W = Object.assign({}, all()); if (Object.keys(cur).length) W[key] = cur; else delete W[key];
    UI.win = W; if (typeof saveUI === 'function') saveUI();
  }
  function apply(el, key, live) {
    const v = live || get(key); el._wlive = live || null;
    ['w', 'h'].forEach(k => { if (v[k]) el.style.setProperty('--w' + k, v[k] + 'px'); else el.style.removeProperty('--w' + k); el.classList.toggle('vb-' + k, !!v[k]); });
  }
  const wOf = (el, key) => { const v = (el && el._wlive) || get(key); return v.w || 0; };
  const say = (el, done) => { try { el.dispatchEvent(new CustomEvent('vb-winsize', { detail: { done: !!done } })); } catch (e) { /* */ } };
  function attach(el, key, o = {}) {
    if (!el || el._wsz) return; el._wsz = key; el.classList.add('vb-rsz');
    DIRS.forEach(d => { const h = document.createElement('i'); h.className = 'vb-rs'; h.dataset.d = d; if (d === 'se') h.title = '끌어서 창 크기 바꾸기 — 가장자리 어디든 · 두 번 누르면 처음 크기'; el.appendChild(h); });
    apply(el, key);
    const fixOf = () => (o.fix ? o.fix(el) : null) || { x: 'c', y: 'c' };
    el.addEventListener('pointerdown', ev => {
      const h = ev.target && ev.target.closest ? ev.target.closest('.vb-rs') : null; if (!h || h.parentElement !== el || ev.button !== 0) return;
      if (o.off && o.off(el)) return;
      const d = h.dataset.d, fx = fixOf();
      let kx = d.includes('e') ? 1 : d.includes('w') ? -1 : 0, ky = d.includes('s') ? 1 : d.includes('n') ? -1 : 0;
      if ((fx.x === 'l' && kx < 0) || (fx.x === 'r' && kx > 0)) kx = 0;   // 붙어 있는 끝은 끌리지 않음
      if (fx.y === 't' && ky < 0) ky = 0;
      if (!kx && !ky) return;
      ev.preventDefault(); ev.stopPropagation();
      const mx = fx.x === 'c' ? 2 : 1, my = fx.y === 'c' ? 2 : 1;
      const r = el.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY, min = o.min || [320, 240], max = o.max ? o.max(el) : [innerWidth - 24, innerHeight - 24];
      const cl = (v, i) => Math.round(Math.max(Math.min(min[i], max[i]), Math.min(max[i], v)));
      const live = Object.assign({}, get(key)); let moved = false;
      try { h.setPointerCapture(ev.pointerId); } catch (e) { /* */ }
      document.documentElement.classList.add('vb-sizing');
      const mv = e => {
        if (!moved && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) < 3) return; moved = true;
        if (kx) live.w = cl(r.width + kx * mx * (e.clientX - x0), 0);
        if (ky) live.h = cl(r.height + ky * my * (e.clientY - y0), 1);
        apply(el, key, live); say(el, false);
      };
      const up = () => {
        document.documentElement.classList.remove('vb-sizing');
        h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up);
        if (moved) { const s = {}; if (kx) s.w = live.w; if (ky) s.h = live.h; set(key, s); }
        apply(el, key); say(el, true);
      };
      h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
    });
    el.addEventListener('dblclick', ev => {
      const h = ev.target && ev.target.closest ? ev.target.closest('.vb-rs') : null; if (!h || h.parentElement !== el) return;
      ev.preventDefault(); ev.stopPropagation(); if (!get(key).w && !get(key).h) return;
      set(key, { w: 0, h: 0 }); apply(el, key); say(el, true);
      if (typeof U !== 'undefined' && U.toast) U.toast('창을 처음 크기로 돌렸어요', 2200);
    });
  }
  // 대화창 — 글을 쓰는 창들(뜰 때 알아서)
  const sideFix = el => (el.dataset.side ? { x: el.dataset.side === 'r' ? 'l' : 'r', y: 't' } : null);   // 퀘스트 창 — 위젯 옆에 붙어 뜨면 먼 쪽 끝만
  const DLG = [
    { sel: '.dlg.vb-memod', key: 'memo', min: [340, 260] },      // 상자 메모 · 영감 카드 고치기
    { sel: '.dlg.qs-dlg', key: 'quest', min: [400, 320], fix: sideFix },
    { sel: '.dlg.trl-dlg', key: 'tarae', min: [420, 360] },
    { sel: '.dlg.kv-dlg', key: 'kw', min: [340, 300] },
    { sel: '.dlg.mb-dlg', key: 'mood', min: [340, 300] },
    { sel: '.dlg.lwdlg', key: 'labels', min: [480, 360] }
  ];
  const narrow = () => innerWidth <= 760;
  function adopt(n) {
    if (!n || n.nodeType !== 1 || !n.classList || !n.classList.contains('backdrop')) return;
    const d = n.querySelector(':scope > .dlg'); if (!d) return; const r = DLG.find(x => d.matches(x.sel)); if (!r) return;
    attach(d, r.key, { min: r.min, fix: r.fix, off: narrow });
  }
  if (typeof MutationObserver !== 'undefined' && document.body) new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(adopt))).observe(document.body, { childList: true });
  return { attach, get, set, apply, wOf, narrow };
})();
