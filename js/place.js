/* ============================================================
   js/place.js · 어디에 둘까(v10) — 글을 손에 들고 진짜 쪽에서 자리를 고름
     작가 12/27 19:50 ‘[어디에 둘까] 좀더 사용자 친화적으로 바뀌었으면 함 · 가능하다면 간략하게라도 위치할 페이지 미리보기가 크게 떴으면 합니다 · 제가 원하는 경험은, 좀 배치를 직관적으로 할 수 있는 것입니다. 지금은 페이지가 어떻게 생겼는지 안 와닿아서요’
     전에는 작은 책(칸의 이름만 있는 네모들)에서 골랐음 → 그 글을 쓴 표제의 진짜 쪽이 펴진 채로, 글이 놓일 모습(그 쪽의 글씨 그대로 · 앞부분만)이 마우스를 따라 자리마다 보이고, 누르면 거기에.
       쪽은 조금도 밀리지 않음 — 밀리면 노리던 자리가 달아나므로, 글은 그 자리 위에 얹혀 보임.
       자리 셋: 줄과 줄 사이(파란 선) · 혼자 선 반쪽 옆의 빈 반쪽 · 비어 있는 글 칸(그 칸 안에).
       쪽 넘기기 · 색인 귀 · 오른쪽 쪽의 번호 · 모양 가져오기는 그대로 눌림. 손가락 화면은 한 번 눌러 보고 한 번 더 눌러 놓음. 글쇠: ↑ ↓ 자리 · ← → 옆 쪽 · Enter 놓기 · Esc 그만두기.
     어느 쪽을 펴고 있는지 · 놓고 그만두는 일은 주인(H = book.js의 PH)이 안다.
   ============================================================ */
const Place = (() => {
  const { $, $$, el, esc } = U; let H = null, to = null, g = null, pt = null, touch = false, raf = 0;
  const pgOf = side => $(`.dx-pg.${side === 'R' ? 'r' : 'l'}`, H.root), flowOf = side => { const p = pgOf(side); return p ? $('.zb-flow', p) : null; };
  const same = (a, b) => !!a && !!b && ['side', 'before', 'after', 'into'].every(k => (a[k] || '') === (b[k] || ''));
  // 비어 있는 글 칸 — 글이 그 안으로 들어감(한 줄 · 뽑은 문장 칸은 짧은 글만). 글이 있는 칸은 그 위나 아래에 놓음
  function slots(side) {
    const p = pgOf(side), out = [], ok = k => !/^(lead|quote)$/.test(k) || H.short(); if (!p) return out;
    $$('.zb-flow .bk-fd[data-f]', p).forEach(x => { const k = (/(?:^| )k-(lead|text|side|quote)(?: |$)/.exec(x.className) || [])[1], v = $('[data-v]', x); if (k && v && ok(k) && !String(v.value == null ? v.textContent : v.value).trim()) out.push({ id: 'f:' + x.dataset.f, el: x, v, k }); });
    $$('.zb-flow > .zb', p).forEach(x => { const k = (/(?:^| )zb-(p|side|note|lead|quote)(?: |$)/.exec(x.className) || [])[1], v = k && $('[data-zrich]', x); if (v && ok(k) && !v.textContent.trim()) out.push({ id: x.dataset.zid, el: x, v, k }); });
    return out;
  }
  const inBox = (r, x, y, d) => x >= r.left - d && x <= r.right + d && y >= r.top - 4 && y <= r.bottom + 4;
  // 이름 줄과 상태 줄(새 오른쪽 쪽은 제목 줄)의 위와 사이에는 놓지 않음 — 그 아래의 첫 자리로
  function under(side, before) { const L = H.list(side), hd = side === 'L' ? /^@(cover|top|state)$/ : /^@t$/; let n = 0; while (L[n] && hd.test(L[n].id)) n++; const i = before ? L.findIndex(b => b.id === before) : L.length; return i >= 0 && i < n ? (L[n] ? L[n].id : null) : before; }
  function at(side, x, y) {
    const s = slots(side).find(q => inBox(q.el.getBoundingClientRect(), x, y, 8)); if (s) return { side, into: s.id };
    const p = Zine.spotAt(side, x, y); return p.half ? { side, after: p.after, box: p.box } : { side, before: under(side, p.before) };
  }
  // 글쇠로 옮길 때의 차례 — 위에서 아래로(칸 하나마다 그 앞과 그 안)
  function all(side) { const fl = flowOf(side), S = slots(side), out = []; if (!fl) return out; const add = o => { if (!out.some(z => same(z, o))) out.push(o); }; H.list(side).forEach(b => { const e = $$(':scope > .zb', fl).find(k => k.dataset.zid === b.id); if (!e) return; add({ side, before: under(side, b.id) }); S.filter(s => e === s.el || e.contains(s.el)).forEach(s => add({ side, into: s.id })); }); const L = H.list(side), ft = L[L.length - 1]; if (!(ft && ft.id === '@foot')) add({ side, before: null }); return out; }
  function first() {   // 처음 보일 자리 — 새 쪽이면 비어 있는 본문 칸(‘걸리는 것’처럼 제 이름이 뜻인 칸은 말고), 아니면 적어 둔 것의 끝(딸린 목록의 위)
    const S = H.fresh('L') ? slots('L').find(s => s.k === 'p' || (s.k === 'text' && /^(본문|글|)$/.test((($('.cn', s.el) || {}).textContent || '').trim()))) : null; if (S) return { side: 'L', into: S.id }; const L = H.list('L'), i = L.findIndex(b => b.id === '@list'); return { side: 'L', before: i < 0 ? null : '@list' };
  }
  const live = o => { if (!o || !flowOf(o.side)) return false; if (o.into) return slots(o.side).some(s => s.id === o.into); const k = o.after || o.before; return !k || H.list(o.side).some(b => b.id === k); };
  function lineY(side, before) {   // 그 줄의 높이(조각 줄에서) — 위 줄의 끝과 아래 줄의 처음 사이
    const fl = flowOf(side), t0 = fl.getBoundingClientRect().top, K = $$(':scope > .zb', fl), i = before ? K.findIndex(k => k.dataset.zid === before) : K.length, up = K.slice(Math.max(0, i - 2), Math.max(0, i)).map(k => k.getBoundingClientRect()), last = up[up.length - 1], b = last ? Math.max(...up.filter(r => r.top < last.bottom && r.bottom > last.top).map(r => r.bottom)) : t0, nx = K[i] ? K[i].getBoundingClientRect().top : b + 18;
    return (b + nx) / 2 - t0;
  }
  // 글의 앞부분만 — 긴 글을 통째로 그리면 움직일 때마다 버벅임. 굵게 · 형광펜은 그대로
  function head(html, n) { const d = document.createElement('div'); d.innerHTML = html; const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); let k = 0, t = null; while (w.nextNode()) { t = w.currentNode; k += t.nodeValue.length; if (k > n) { t.nodeValue = t.nodeValue.slice(0, Math.max(0, t.nodeValue.length - (k - n))); let c = t; while (c && c !== d) { while (c.nextSibling) c.nextSibling.remove(); c = c.parentNode; } break; } } return d.innerHTML; }
  function wipe() { if (g) { g.remove(); g = null; } }
  function draw(see) {
    wipe(); if (!H || !H.on) { to = null; pt = null; return; } if (!live(to)) to = first(); const side = to.side, fl = flowOf(side); if (!fl) return; const G = H.goods(side), r0 = fl.getBoundingClientRect(), s = to.into ? slots(side).find(q => q.id === to.into) : null, lb = touch ? '한 번 더 누르면 놓아요' : s ? '이 칸에 놓기' : side === 'R' && H.made() ? '오른쪽 쪽에 놓기' : '여기에 놓기';
    const body = s ? `<div class="gh-t">${G.head ? `<b>${esc(G.head)}</b><br>` : ''}${head(/^(lead|quote)$/.test(s.k) ? esc(Zine.plain(G.html).replace(/\s+/g, ' ')) : G.html, 700)}</div>` : `${G.head ? `<div class="zb zb-h2"><div class="tx">${esc(G.head)}</div></div>` : ''}<div class="zb zb-p"><div class="tx s-m a-l">${head(G.html, 700)}</div></div>`;
    g = el(`<div class="gh${s ? ' in' : to.after ? ' hf' : ''}" aria-hidden="true"><div class="gh-c"><div class="gh-m">${body}</div></div><b class="gh-b">${lb}</b></div>`);
    if (s) { const e = s.el.getBoundingClientRect(), r = s.v.getBoundingClientRect(), c = getComputedStyle(s.v), t = $('.gh-t', g); g.style.cssText = `left:${(e.left - r0.left).toFixed(1)}px;top:${(e.top - r0.top).toFixed(1)}px;width:${e.width.toFixed(1)}px;min-height:${e.height.toFixed(1)}px`; $('.gh-c', g).style.cssText = `margin:${(r.top - e.top).toFixed(1)}px ${(e.right - r.right).toFixed(1)}px 0 ${(r.left - e.left).toFixed(1)}px;min-height:${r.height.toFixed(1)}px`; ['font', 'letterSpacing', 'color', 'paddingLeft', 'paddingRight', 'paddingTop', 'textAlign'].forEach(k => { t.style[k] = c[k]; }); }   // 칸의 이름은 그대로 보이고, 그 아래 글 자리에 그 칸의 글씨로
    else if (to.after) { const e = $$(':scope > .zb', fl).find(k => k.dataset.zid === to.after), r = e.getBoundingClientRect(); g.style.cssText = `left:${(r.right - r0.left + 22).toFixed(1)}px;top:${(r.top - r0.top).toFixed(1)}px;width:${Math.max(120, r0.right - r.right - 22).toFixed(1)}px`; }
    else g.style.cssText = `left:0;right:0;top:${lineY(side, to.before).toFixed(1)}px`;
    fl.appendChild(g); const c = $('.gh-m', g); g.classList.toggle('cut', c.scrollHeight > c.clientHeight + 2); if (side === 'L' && !s) pgOf('L').style.setProperty('--ghh', Math.max(parseFloat(pgOf('L').style.getPropertyValue('--ghh')) || 0, g.offsetHeight) + 'px');   // 백지의 ‘모양 가져오기’가 글에 가리지 않게 그만큼 내려 둠
    if (see) { const p = pgOf(side), a = g.getBoundingClientRect(), b = p.getBoundingClientRect(); if (a.top < b.top + 30) p.scrollTop -= b.top + 30 - a.top; else if (a.top + 90 > b.bottom) p.scrollTop += a.top + 110 - b.bottom; }
  }
  const go = (n, see) => { if (!n || same(n, to)) return; to = n; draw(see); };
  function over(x, y) { const e = document.elementFromPoint(x, y), p = e && e.closest ? e.closest('.dx-pg') : null; return p && H.root.contains(p) && !e.closest('.bk-start, .bk-rn, .dx-ol button, .bk-strip button') ? (p.classList.contains('r') ? 'R' : 'L') : ''; }
  const move = () => { raf = 0; if (!H || !H.on || !pt) return; const side = over(pt.x, pt.y); if (side) go(at(side, pt.x, pt.y)); };
  const put = () => { if (H && H.on && live(to)) { const v = to; wipe(); to = null; H.put(v); } };
  function wire(root, host) {
    const on = () => H === host && host.root === root && host.on, cap = (k, fn) => root.addEventListener(k, ev => { if (on()) fn(ev); }, true); H = host;
    cap('pointermove', ev => { if (ev.pointerType === 'touch') return; touch = false; pt = { x: ev.clientX, y: ev.clientY }; if (!raf) raf = requestAnimationFrame(move); });
    cap('pointerdown', ev => { touch = ev.pointerType === 'touch'; if (ev.target === root) { ev.stopImmediatePropagation(); ev.preventDefault(); H.cancel(); } else if (ev.target.closest('.dx-pg')) ev.stopImmediatePropagation(); });
    cap('mousedown', ev => { if (ev.target.closest('.dx-pg')) ev.preventDefault(); });   // 칸에 커서가 들어가거나 글이 긁히지 않게
    ['dblclick', 'contextmenu', 'dragstart', 'dragenter', 'dragover', 'drop'].forEach(k => cap(k, ev => { ev.preventDefault(); ev.stopImmediatePropagation(); }));
    cap('wheel', ev => { touch = false; pt = { x: ev.clientX, y: ev.clientY }; });   // 마우스는 가만히 두고 굴려도 글이 그 자리를 따라감(쪽을 막 넘겼을 때의 묵은 자리는 쓰지 않음)
    cap('scroll', () => { if (pt && !touch && !raf) raf = requestAnimationFrame(move); });
    cap('click', ev => {
      const t = ev.target, q = c => t.closest(c), stop = () => { ev.stopImmediatePropagation(); ev.preventDefault(); };
      if (q('.dx-x, .dx-prev, .dx-next, .dx-tabs button, .bk-start [data-pset], .bk-start [data-cp], .bk-start [data-pbox], .bk-rn [data-i], .dx-ol [data-i], .bk-strip [data-i]')) { to = null; pt = null; return; } stop();   // 이것들은 책이 하던 대로 — 쪽이 바뀌면 자리는 처음부터
      if (q('[data-plx]')) { H.cancel(); return; } { const b = q('[data-ple]'); if (b) { H.pick(b); return; } } if (q('.bk-addit, .bk-addit2, .bk-slot.big')) { to = null; pt = null; H.more(); return; }
      const side = over(ev.clientX, ev.clientY); if (!side) return; const n = at(side, ev.clientX, ev.clientY); if (!touch) { to = n; put(); return; }
      const r = g && g.getBoundingClientRect(), hit = r && inBox(r, ev.clientX, ev.clientY, 6); if (hit || same(n, to)) put(); else go(n);   // 손가락 — 처음 누르면 거기에 비쳐 보이고, 한 번 더 누르면 놓음
    });
  }
  function key(ev) {   // 책의 글쇠 길목에서 — 고르는 동안의 글쇠는 모두 여기서
    if (!H || !H.on) return false; if (ev.ctrlKey || ev.metaKey || ev.altKey) return true; const k = ev.key, b = ev.target && ev.target.closest && ev.target.closest('button, [role="button"]');
    if ((k === 'Enter' || k === ' ') && b && !b.matches('.dx-x')) return true; if (k === 'Tab') return true; ev.preventDefault(); ev.stopPropagation(); touch = false;
    if (k === 'Escape') H.cancel(); else if (k === 'Enter' || k === ' ') put(); else if (k === 'PageDown' || k === 'PageUp') { to = null; H.turn(k === 'PageDown' ? 1 : -1); }
    else if (k === 'ArrowDown' || k === 'ArrowUp') { const L = all(to ? to.side : 'L'), i = L.findIndex(o => same(o, to)); go(L[Math.max(0, Math.min(L.length - 1, i + (k === 'ArrowDown' ? 1 : -1)))], true); }
    else if (k === 'ArrowLeft' || k === 'ArrowRight') { const s = k === 'ArrowRight' ? 'R' : 'L'; if (!to || to.side !== s) { const L = all(s); if (L.length) go(s === 'L' ? first() : L[0], true); } }
    pt = null; return true;
  }
  addEventListener('resize', () => { if (H && H.root && H.on) draw(); });
  return { wire, draw, key, off() { wipe(); to = null; pt = null; if (H && H.root) pgOf('L').style.removeProperty('--ghh'); }, get to() { return to; } };
})();
