/* ============================================================
   sort.js · 영상함 끌어 차례(v2.2) — 잡은 것이 손을 따라오고, 나머지가 미끄러져 자리를 비켜 준다.
     작가 앱 U.wtSort(줄 차례 바꾸기)의 결을 가로(탭 줄) · 세로(차례) · 묶음(구분선 + 타일)으로 넓힌 것.
     움직임은 transform으로만, DOM은 놓을 때 한 번 옮긴다(그래서 놓는 순간 튀지 않는다). 마우스 · 펜만(손가락은 줄 굴리기 — U.drag의 skip).
     o: { units() → [[el, …], …] (차례의 단위 — 탭 하나 · 타일 하나 · 묶음), box(‘sorting’을 받을 상자), axis 'x'|'y', scroller() (굴러가는 칸 — 끝에서 저절로 굴림),
          min(맨 앞 자리 한계 — 수 또는 units → 수. 차례의 첫 구분선 위로는 못 감), skip(ev), onDrop(to, i0) (DOM을 옮긴 뒤), onSame() (제자리에 놓음) }
   ============================================================ */
const VSort = (() => {
  const EDGE = 36, STEP = 8;
  function attach(handle, o) {
    let down = null, st = null;
    handle.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });
    U.drag(handle, {
      skip: ev => ev.pointerType === 'touch' || (o.skip ? o.skip(ev) : false),
      onStart: mv => { st = start(handle, o, mv, down); },
      onMove: mv => { if (st) st.move(mv); },
      onEnd: () => { if (st) { st.end(); st = null; } }
    });
  }
  function start(handle, o, mv, down) {
    const units = o.units().filter(u => u && u.length); const X = o.axis === 'x';
    const i0 = units.findIndex(u => u.some(e => e === handle || e.contains(handle))); if (i0 < 0) return null;
    const sc0 = o.scroller ? o.scroller() : null; const sc = sc0 && (X ? sc0.scrollWidth > sc0.clientWidth + 2 : sc0.scrollHeight > sc0.clientHeight + 2) ? sc0 : null;
    const scrollOf = () => (sc ? (X ? sc.scrollLeft : sc.scrollTop) : 0);
    const rect = u => { const a = u[0].getBoundingClientRect(), b = u[u.length - 1].getBoundingClientRect(); return X ? { p: a.left, s: b.right - a.left } : { p: a.top, s: b.bottom - a.top }; };
    const rs = units.map(rect);
    const gaps = []; if (i0 < units.length - 1) gaps.push(Math.max(0, rs[i0 + 1].p - rs[i0].p - rs[i0].s)); if (i0 > 0) gaps.push(Math.max(0, rs[i0].p - rs[i0 - 1].p - rs[i0 - 1].s));
    const h = rs[i0].s + (gaps.length ? Math.min(...gaps) : 0);   // 잡은 단위가 차지한 자리(틈까지 — 양옆 틈이 다르면(타일 옆이 구분선) 좁은 쪽)
    const d0 = down && Math.abs((X ? down.x : down.y) - (X ? mv.clientX : mv.clientY)) < 40 ? (X ? down.x : down.y) : (X ? mv.clientX : mv.clientY);   // 누른 자리부터 셈(첫 움직임 7px이 튀지 않게)
    const s0 = scrollOf(); const min = Math.max(0, (typeof o.min === 'function' ? o.min(units) : o.min) || 0);
    let to = i0, last = X ? mv.clientX : mv.clientY, lastXY = mv, raf = 0;
    units[i0].forEach(e => e.classList.add('drag')); handle.classList.add('lead'); o.box.classList.add('sorting'); document.body.classList.add('vb-dragging');
    const tf = v => (X ? `translateX(${v}px)` : `translateY(${v}px)`);
    const place = () => {
      const d = last - d0 + scrollOf() - s0;
      units[i0].forEach(e => { e.style.transform = tf(d); });
      const lo = rs[i0].p + d, hi = lo + rs[i0].s;   // 잡은 단위의 앞 끝 · 뒤 끝 — 반쯤 겹치면 비켜 준다(가운데끼리 재면 한 칸을 다 가야 바뀜)
      to = i0;
      for (let j = 0; j < units.length; j++) { if (j === i0) continue; const mid = rs[j].p + rs[j].s / 2; if (j < i0 && lo < mid) to = Math.min(to, j); else if (j > i0 && hi > mid) to = Math.max(to, j); }
      if (to < min) to = min;
      units.forEach((u, j) => { if (j === i0) return; const sh = i0 < to && j > i0 && j <= to ? -h : i0 > to && j >= to && j < i0 ? h : 0; u.forEach(e => { e.style.transform = sh ? tf(sh) : ''; }); });
    };
    const edge = () => { raf = 0; if (!sc) return; const q = sc.getBoundingClientRect(); const a = X ? lastXY.clientX : lastXY.clientY; const lo = X ? q.left : q.top, hi = X ? q.right : q.bottom;
      const d = a < lo + EDGE ? -STEP : a > hi - EDGE ? STEP : 0; if (!d) return; const b0 = scrollOf(); if (X) sc.scrollLeft += d; else sc.scrollTop += d; if (scrollOf() !== b0) { place(); raf = requestAnimationFrame(edge); } };
    const move = e => { lastXY = e; last = X ? e.clientX : e.clientY; place(); if (!raf) raf = requestAnimationFrame(edge); };
    const end = () => {
      cancelAnimationFrame(raf); raf = 0;
      units.forEach(u => u.forEach(e => { e.style.transform = ''; e.classList.remove('drag'); })); handle.classList.remove('lead'); o.box.classList.remove('sorting'); document.body.classList.remove('vb-dragging');
      if (to === i0) { if (o.onSame) o.onSame(); return; }
      const ref = units[to];
      if (to > i0) { let after = ref[ref.length - 1]; units[i0].forEach(e => { after.after(e); after = e; }); }
      else { const before = ref[0]; units[i0].forEach(e => before.before(e)); }
      o.onDrop(to, i0);
    };
    place();
    return { move, end };
  }
  return { attach };
})();
