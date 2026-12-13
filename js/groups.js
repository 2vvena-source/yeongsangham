/* ============================================================
   groups.js · 그룹(v3) — 작가 앱 작업대의 ‘그룹’(작업실 견본 v3 · v3.1 · v3.2 · v7.1 · v7.2 — 본앱 프레임(frames.js)을 작업대에서 그룹으로) 그대로.
     그룹 = 구역 안의 이름 붙은 상자(.frame · .fhead · .fbody > .fcanvas · .fmore · .rh — 모양은 app.css · wb.css 그대로, 새 틀 없음).
     위젯의 이름 줄을 끌어 상자 안에 놓으면 들어가고 · 밖에 놓으면 나옴(canvas.js) · 레이어 창에서 줄을 그룹 줄 위에 놓아도(layers.js).
     상자의 이름 줄을 끌면 통째로(8px) · 모서리 · 가장자리로 크기(16px) · 접기(이름표만) · 전체보기(제자리에서 크게 — 위젯을 누르면 닫고 그 위젯으로) ·
     색(결 아홉 색 + 먹 + 줄 끝 ‘…’ = 작가 앱 색 고르기 창 — 바탕을 칠하지 않고 상자 · 레이어 창을 가리지 않는 자리에) · 이름 · 풀기(안의 것은 그 자리에) · 닫기(눈 끄기) ·
     지우기는 레이어 창에서만(상자만 — 안의 것은 그 자리에 · 되돌리기).
   자료 = groups/{id} { zone, x, y, w, h, name, hue('n-…' | 'ink' | '#rrggbb'), folded?, hidden?, z, createdAt } · 위젯 group = 그룹 id(x · y는 상자 안쪽 .fcanvas 기준).
   ============================================================ */
const Groups = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = '') => Icons.ui(k, c);
  const F = { head: 32, bd: 1.5, minW: 176, minH: 144, foldW: 240, foldH: 36, pad: 16 };   // 작가 앱 Store.canvas.FRAME 그대로
  const SNAP = 16;   // 상자 크기 눈금(작가 frames.js 그대로) — 옮기기는 8px(작가 wb.js wireGroup)
  const TOP = 32;    // 상자 위 끝 — 구역 이름표 아래(작가 wb.js wireGroup)
  const HUES = [['n-gray', '회색'], ['n-brown', '갈색'], ['n-orange', '주황'], ['n-yellow', '노랑'], ['n-green', '초록'], ['n-blue', '파랑'], ['n-purple', '보라'], ['n-pink', '분홍'], ['n-red', '빨강'], ['ink', '먹']];
  const HEX6 = /^#[0-9a-f]{6}$/i;
  const hueCss = h => typeof h === 'string' && HEX6.test(h) ? h.toLowerCase() : (!h || h === 'ink' ? 'var(--ink-3)' : `var(--${h})`);
  // 색 이름 → 색 고르기 창의 처음 값(지금 화면에 보이는 그 색 — 어두운 화면이면 어두운 화면의 값) · 고른 색이면 그대로
  function hexOf(hue, at) {
    if (typeof hue === 'string' && HEX6.test(hue)) return hue.toLowerCase();
    const t = document.createElement('i'); t.style.cssText = `position:absolute;visibility:hidden;color:${hueCss(hue)}`; ((at && at.isConnected && at) || document.body).appendChild(t);
    const m = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(getComputedStyle(t).color || ''); t.remove();
    return '#' + (m ? [+m[1], +m[2], +m[3]] : [163, 158, 149]).map(v => v.toString(16).padStart(2, '0')).join('');
  }
  const snap = v => Math.max(0, Math.round(v / SNAP) * SNAP), s8 = v => Math.max(0, Math.round(v / 8) * 8);
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isect = (a, b) => { const l = Math.max(a.left, b.left), t = Math.max(a.top, b.top), r = Math.min(a.right, b.right), bt = Math.min(a.bottom, b.bottom); return { left: l, top: t, right: r, bottom: bt, width: Math.max(0, r - l), height: Math.max(0, bt - t) }; };
  const mem = {};   // 상자 안쪽 굴린 자리(이 화면) — 다시 그려도 그 자리
  const gNow = id => S.groups[id] || null;
  const nameOf = g => (g && g.name) || '그룹';
  const elOf = gid => $(`#st-inner .frame[data-fid="${CSS.escape(gid)}"]`);
  const bodyOf = fe => fe && fe.querySelector(':scope > .fbody');
  const hostOf = fe => fe && fe.querySelector(':scope > .fbody > .fcanvas');
  const countIn = gid => M.membersOf(gid).length;   // 머리의 ‘N개’ = 안의 위젯(닫아 둔 것도 — 레이어 창의 줄 수와 같게)
  const box = g => ({ x: g.x || 0, y: g.y || 0, w: g.folded ? Math.min(g.w || F.foldW, F.foldW) : (g.w || F.minW), h: g.folded ? F.foldH : (g.h || F.minH) });   // 판에서 차지하는 네모(접혔으면 이름표)
  const eul = w => { const t = String(w || ''), c = t.charCodeAt(t.length - 1); return (c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 > 0 : /[013678]$/.test(t)) ? '을' : '를'; };

  /* ---------- 그리기 — 상자 하나(안의 위젯은 canvas.js가 host(.fcanvas)에 넣음) ---------- */
  function make(g) {
    const fe = el(`<div class="frame" data-fid="${esc(g.id)}">
      <div class="fhead"><button type="button" class="fbtn fold">${ic('chevron')}</button><b class="fname"></b><span class="fcnt"></span><span class="fsp"></span><button type="button" class="fbtn fall" title="전체보기 — 제자리에서 크게" aria-label="전체보기">${ic('full')}</button><button type="button" class="fbtn fmenu" title="그룹 메뉴" aria-label="그룹 메뉴">${ic('dots')}</button></div>
      <div class="fbody"><div class="fcanvas"></div></div>
      <button type="button" class="fmore" hidden></button><button type="button" class="fmore r" hidden></button>
      <i class="rh r" title="끌어서 폭"></i><i class="rh b" title="끌어서 높이"></i><i class="rh br" title="끌어서 크기"></i></div>`);
    const id = g.id, head = $('.fhead', fe), body = bodyOf(fe);
    $('.fold', fe).addEventListener('click', ev => { ev.stopPropagation(); toggleFold(id); });
    $('.fall', fe).addEventListener('click', ev => { ev.stopPropagation(); openFull(id); });
    $('.fmenu', fe).addEventListener('click', ev => { ev.stopPropagation(); const r = ev.currentTarget.getBoundingClientRect(); menu(id, r.left, r.bottom + 4); });
    head.addEventListener('contextmenu', ev => { if (ev.target.closest('.fbtn')) return; ev.preventDefault(); ev.stopPropagation(); menu(id, ev.clientX, ev.clientY); });
    U.longPress(head, ev => menu(id, ev.clientX, ev.clientY));
    head.addEventListener('dblclick', ev => { if (!ev.target.closest('.fbtn')) toggleFold(id); });   // 작가 앱 프레임 그대로 — 머리를 두 번 누르면 접기 · 펴기
    // 안쪽 빈 곳 우클릭(길게 누르기) = 그룹 메뉴 + ‘여기에 글 위젯’(누른 자리 그대로)
    const inMenu = ev => { if (ev.target.closest('.wbw')) return false; const r = hostOf(fe).getBoundingClientRect(); menu(id, ev.clientX, ev.clientY, { x: ev.clientX - r.left, y: ev.clientY - r.top }); return true; };
    body.addEventListener('contextmenu', ev => { if (ev.target.closest('.wbw')) return; ev.preventDefault(); ev.stopPropagation(); inMenu(ev); });
    U.longPress(body, ev => { inMenu(ev); });
    body.addEventListener('scroll', () => { mem[id] = { t: body.scrollTop, l: body.scrollLeft }; overflow(fe); }, { passive: true });
    $$('.fmore', fe).forEach(p => p.addEventListener('click', ev => { ev.stopPropagation(); const beh = still() ? 'auto' : 'smooth'; if (p.classList.contains('r')) body.scrollBy({ left: Math.max(60, body.clientWidth - 40), behavior: beh }); else body.scrollBy({ top: Math.max(60, body.clientHeight - 40), behavior: beh }); }));
    // 상자의 빈 곳 · 머리를 누르면 그 그룹을 고르고 구역 판의 맨 위로(안의 위젯을 누른 것이면 위젯 쪽이 그룹까지 올림 — canvas.js raise)
    fe.addEventListener('pointerdown', ev => { if ((ev.button !== 0 && ev.pointerType === 'mouse') || ev.target.closest('.wbw')) return; Canvas.select(id, false); Canvas.raiseGroup(id); const g0 = gNow(id); if (g0) Canvas.setZone(g0.zone); }, true);
    wireMove(fe, id); $$('.rh', fe).forEach(h => wireResize(fe, h, id));
    place(fe, g); paint(fe, g);
    return fe;
  }
  function place(fe, g) { fe.style.left = (g.x || 0) + 'px'; fe.style.top = (g.y || 0) + 'px'; fe.style.width = (g.w || F.minW) + 'px'; fe.style.height = (g.h || F.minH) + 'px'; fe.style.zIndex = String(g.z || 0); }
  function paint(fe, g) {
    const n = countIn(g.id);
    fe.classList.toggle('folded', !!g.folded); fe.style.setProperty('--fh', hueCss(g.hue));
    $('.fname', fe).textContent = nameOf(g);
    $('.fcnt', fe).textContent = g.folded ? `접힘 · ${n}개` : `${n}개`;
    const fb = $('.fold', fe); fb.title = g.folded ? '펴기' : '접기 — 이름표만 남김'; fb.setAttribute('aria-label', g.folded ? '펴기' : '접기');
    $('.fhead', fe).title = `${nameOf(g)} — 끌어서 통째로 옮기기 · 두 번 누르면 접기 · 우클릭(길게 누르기)은 메뉴`;
    fe.setAttribute('aria-label', `${nameOf(g)} — 그룹 · ${n}개`);
  }
  // 그린 뒤: 안쪽 크기 → 굴린 자리 되살리기 → 넘친 쪽 표시
  function layout(scope) {
    for (const fe of $$('.frame[data-fid]', scope || $('#st-inner') || document)) {
      if (fe.classList.contains('folded') || fe.classList.contains('fzoom')) continue;
      if (!fe.getClientRects().length) continue;   // v6.0.3 숨은 판에서는 재지 않음(안쪽 판을 16px로 줄이지 않게)
      const body = bodyOf(fe), fc = hostOf(fe); let w = 0, h = 0;
      for (const ch of fc.children) { w = Math.max(w, ch.offsetLeft + ch.offsetWidth); h = Math.max(h, ch.offsetTop + ch.offsetHeight); }
      fc.style.width = Math.max(w + 16, body.clientWidth) + 'px'; fc.style.height = Math.max(h + 16, body.clientHeight) + 'px';
      const m = mem[fe.dataset.fid]; if (m) { body.scrollTop = m.t; body.scrollLeft = m.l; }
      overflow(fe);
    }
  }
  // 넘친 끝을 흐리게(가장자리 마스크) + 작은 알약(‘▾ N개 더’ — 손을 올리면 글자)
  function overflow(fe) {
    if (!fe || fe.classList.contains('folded')) return;
    const body = bodyOf(fe), pill = fe.querySelector(':scope > .fmore:not(.r)'), rpill = fe.querySelector(':scope > .fmore.r'); if (!body || !body.clientHeight) return;
    const st = body.scrollTop, sl = body.scrollLeft, ch = body.clientHeight, cw = body.clientWidth;
    const t = st > 1, b = st + ch < body.scrollHeight - 1, l = sl > 1, r = sl + cw < body.scrollWidth - 1;
    const masks = [];
    if (t || b) masks.push(`linear-gradient(to bottom, ${t ? 'transparent 0, #000 22px' : '#000 0'}, ${b ? '#000 calc(100% - 34px), transparent 100%' : '#000 100%'})`);
    if (l || r) masks.push(`linear-gradient(to right, ${l ? 'transparent 0, #000 18px' : '#000 0'}, ${r ? '#000 calc(100% - 26px), transparent 100%' : '#000 100%'})`);
    const m = masks.join(', '); body.style.webkitMaskImage = m; body.style.maskImage = m;
    body.style.webkitMaskComposite = masks.length > 1 ? 'source-in' : ''; body.style.maskComposite = masks.length > 1 ? 'intersect' : '';
    const br = body.getBoundingClientRect(); let below = 0, side = 0;
    for (const c of $$(':scope > .fcanvas > .wbw', body)) { const cr = c.getBoundingClientRect(); if (!cr.width) continue; if (cr.top + Math.min(40, cr.height / 2) > br.bottom) below++; else if (cr.left + Math.min(60, cr.width / 2) > br.right) side++; }
    const restY = body.scrollHeight - st - ch, restX = body.scrollWidth - sl - cw;
    if (b && (below || restY > 48)) { pill.innerHTML = `${ic('chevron')}<span>${below ? below + '개 더' : '더 보기'}</span>`; pill.hidden = false; pill.title = below ? `아래에 ${below}개가 더 있어요 — 누르면 내려가요` : '아래에 더 있어요'; } else pill.hidden = true;
    if (r && (side || restX > 48)) { rpill.innerHTML = `<span>${side ? side + '개' : '더'}</span>${ic('chevron')}`; rpill.hidden = false; rpill.title = side ? `옆에 ${side}개가 더 있어요 — 누르면 옆으로` : '옆에 더 있어요'; } else rpill.hidden = true;
  }
  // 상자 안쪽이 실제로 보이는 네모(캔버스에 잘린 만큼). 접혔으면 없음
  function visibleBody(fe) {
    if (!fe || fe.classList.contains('folded')) return null;
    const cv = $('#st-canvas'); let r = bodyOf(fe).getBoundingClientRect(); if (cv) r = isect(r, cv.getBoundingClientRect());
    return r.width > 0 && r.height > 0 ? r : null;
  }

  /* ---------- 옮기기 · 크기(작가 wb.js wireGroup · frames.js wireResize — 자물쇠 없이 늘) ---------- */
  function wireMove(fe, id) {
    const head = $('.fhead', fe); let s0 = null, down = null;
    head.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });   // 누른 자리부터 셈(U.drag 7px 문턱만큼 늦게 따라오지 않게)
    // v3.1 구역끼리(Canvas.hopMove — 위젯과 같은 길): 손이 머무는 띠로 상자째 건너가고, 놓으면 그 구역으로(안의 위젯도 함께 · 되돌리기 한 번 · 알림)
    const moveTo = (cx, cy) => { if (!s0) return; const m = Canvas.hopMove(s0.H, fe, cx, cy, s0.gx, s0.gy, TOP, s8); s0.band = m.band; };
    U.drag(head, { skip: ev => !!ev.target.closest('.fbtn'),
      onStart: mv => { const g = gNow(id), band = fe.closest('.secband'); if (!g || !band) return; const r = fe.getBoundingClientRect(), cx = down ? down.x : mv.clientX, cy = down ? down.y : mv.clientY;
        s0 = { x: g.x || 0, y: g.y || 0, cx, cy, gx: cx - r.left, gy: cy - r.top, band, H: Canvas.hopStart(band) }; fe.classList.add('moving'); if (typeof Scrap !== 'undefined' && Scrap.hideTip) Scrap.hideTip(); },
      onMove: mv => { if (!s0) return; moveTo(mv.clientX, mv.clientY); Canvas.hopEdge(s0.H, mv.clientX, mv.clientY, moveTo); },
      onEnd: () => { fe.classList.remove('moving'); const st = s0; s0 = null; if (!st) return; Canvas.hopEnd(st.H); const g = gNow(id); if (!g) return; const x = parseFloat(fe.style.left) || 0, y = parseFloat(fe.style.top) || 0;
        const nz = st.band && st.band.dataset.sec; if (nz && nz !== g.zone && S.zones[nz]) { toZone(id, nz, x, y); return; }   // v3.1 다른 구역에 놓음
        if (x === (g.x || 0) && y === (g.y || 0)) { if (st.band) Canvas.fitBand(st.band); return; }
        tx('그룹 옮기기', put => put('groups', id, Object.assign({}, g, { x, y })), { quiet: true }); } });
  }
  // v3.1 옮기기 창(movepick.js) — 고른 구역의 빈 자리로(판 폭 안) · 안의 것도 함께 · 알림(가서 보기 · 되돌리기)
  async function moveBox(id) {
    const g = gNow(id); if (!g || typeof MovePick === 'undefined') return;
    const r = await MovePick.open({ title: `‘${nameOf(g)}’ 그룹 옮기기`, text: '고른 구역의 빈 자리로 가요 — 안의 것도 함께. 판에서 상자 이름 줄을 끌어 다른 구역에 놓아도 돼요.', from: g.zone, g });
    const cg = gNow(id); if (!r || !cg || r.zone === cg.zone || !S.zones[r.zone]) return;
    const b = box(cg), p = Canvas.freeSpot(r.zone, b.w, b.h, [], true), n = M.membersOf(id).length;
    if (!toZone(id, r.zone, p.x, Math.max(TOP, p.y), { quietToast: true })) return;
    const z = S.zones[r.zone], tb = S.tabs[z.tab];
    U.toast(`‘${nameOf(cg)}’ 그룹 → ${tb.name} › ${z.name}의 빈 자리로${n ? ` — 안의 ${n}개도 함께` : ''}`, 8000, [{ label: '가서 보기', fn: () => Canvas.goTo(id) }, { label: '되돌리기', fn: undo }]);
  }
  // v3.1 상자를 다른 구역으로(끌어 놓기 · 옮기기 창) — 안의 위젯도 그 구역으로(지운 것까지 · 자리는 상자 안 그대로) · 그 구역의 맨 위 · 되돌리기 한 번 · 알림
  function toZone(id, nz, x, y, o = {}) {
    const g = gNow(id), z = S.zones[nz]; if (!g || !z || g.zone === nz) return false;
    const kids = Object.values(S.items).filter(i => i.group === id && i.zone === g.zone), n = kids.filter(i => !i.trashed).length;
    tx(o.label || '그룹을 다른 구역으로', put => { put('groups', id, Object.assign({}, g, { zone: nz, x, y, z: M.topZ(nz) + 1 })); kids.forEach(w => put('items', w.id, Object.assign({}, w, { zone: nz }))); }, { quiet: true });
    if (!o.quietToast) { Canvas.setZone(nz); U.toast(`‘${nameOf(g)}’ 그룹 → ‘${z.name}’${n ? ` — 안의 ${n}개도 함께` : ''}`, 2600, { label: '되돌리기', fn: undo }); }
    return true;
  }
  function wireResize(fe, h, id) {
    const kind = h.classList.contains('br') ? 'br' : h.classList.contains('r') ? 'r' : 'b'; let w0 = 0, h0 = 0, sx = 0, sy = 0, raf = 0, down = null;
    h.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });
    U.drag(h, {
      onStart: mv => { w0 = fe.offsetWidth; h0 = fe.offsetHeight; sx = down ? down.x : mv.clientX; sy = down ? down.y : mv.clientY; h.classList.add('on'); fe.classList.add('sizing'); },
      onMove: mv => { if (kind !== 'b') fe.style.width = Math.max(F.minW, snap(w0 + mv.clientX - sx)) + 'px'; if (kind !== 'r') fe.style.height = Math.max(F.minH, snap(h0 + mv.clientY - sy)) + 'px'; if (!raf) raf = requestAnimationFrame(() => { raf = 0; layout(fe.parentElement); const sb = fe.closest('.secband'); if (sb) { const need = fe.offsetTop + fe.offsetHeight + 36; if (need > sb.offsetHeight) sb.style.height = need + 'px'; } }); },
      onEnd: () => { h.classList.remove('on'); fe.classList.remove('sizing'); const g = gNow(id); if (!g) return; const w = Math.round(fe.offsetWidth), hh = Math.round(fe.offsetHeight); if (w === g.w && hh === g.h) return; tx('그룹 크기', put => put('groups', id, Object.assign({}, g, { w, h: hh })), { quiet: true }); } });
  }
  function flash(gid) { setTimeout(() => { const fe = elOf(gid); if (fe) { fe.classList.remove('flash'); void fe.offsetWidth; fe.classList.add('flash'); } }, 120); }

  /* ---------- 만들기 · 접기 · 이름 · 닫기 · 풀기 · 지우기 ---------- */
  // ‘＋ 위젯 › 그룹’ · 빈 곳 메뉴 ‘여기에 그룹’ — 창(이름 · 색 — 색 줄 끝 ‘…’ = 다른 색) → 빈 상자 384×288(누른 자리 · 없으면 빈 곳) · 색은 그룹 수만큼 돌아감(첫 그룹 분홍)
  async function create(zoneId, at) {
    const z0 = S.zones[zoneId]; if (!z0) return null;
    if (Canvas.view() === 'all') Canvas.setView(UI.view0 === 'stream' ? 'stream' : 'tab');   // 전체(카드 격자)에는 상자가 안 보이므로 작업대로
    if (typeof Docs !== 'undefined' && Docs.textLive) await Docs.stopText();
    const hue = HUES[(7 + Object.keys(S.groups).length) % 9][0]; let hueNow = hue;
    const hueFld = { id: 'hue', label: '색', type: 'swatches', value: hue, custom: true, options: HUES.map(([k, nm]) => ({ value: k, label: nm, css: hueCss(k) })), get fallback() { return hexOf(hueNow, $('#st-inner')); } };
    const offEsc = pickHelp();   // 색 고르기 창이 떠 있을 때: Esc = 그 창만 · ‘만들기’를 바로 누르면 고르던 색으로
    const v = await U.dialog({ title: '그룹 만들기', text: '위젯을 모아 묶는 상자예요. 위젯의 이름 줄을 끌어 상자 안에 놓으면 들어가고, 상자의 이름 줄을 끌면 통째로 움직여요.', fields: [{ id: 'name', label: '그룹 이름', value: '새 그룹' }, hueFld], ok: '만들기', onChange: vals => { hueNow = vals.hue || hueNow; } });
    offEsc();
    if (!v || !S.zones[zoneId]) return null;
    const W = 384, H = 288, cv = $('#st-canvas'), right = Math.max(W + 40, (cv ? cv.clientWidth : 1240) - 40);
    const p = at ? { x: Math.min(s8(at.x - 24), Math.max(0, s8(right - W))), y: Math.max(TOP, s8(at.y - 16)) } : Canvas.freeSpot(zoneId, W, H, [], true);   // 누른 자리(판 폭 안으로) · 없으면 판 폭 안의 빈 곳
    const name = (v.name || '').trim() || '새 그룹', id = uid('g');
    const g = { zone: zoneId, x: p.x, y: Math.max(TOP, p.y), w: W, h: H, name, hue: (HEX6.test(v.hue || '') ? v.hue.toLowerCase() : v.hue) || hue, folded: false, hidden: false, z: M.topZ(zoneId) + 1, createdAt: Date.now() };
    tx(null, put => put('groups', id, g), { quiet: true });
    Canvas.setZone(zoneId); Canvas.select(id, false);
    setTimeout(() => { const fe = elOf(id); if (fe) { Canvas.reveal(fe, true); flash(id); } }, 60);
    U.toast(`‘${name}’ 그룹을 만들었어요 — 위젯의 이름 줄을 끌어 상자 안에 놓거나, 레이어 창에서 줄을 그룹 줄 위에 놓으면 들어가요`, 4200, { label: '되돌리기', fn: undo });
    return id;
  }
  function toggleFold(gid) {
    const g = gNow(gid); if (!g) return; const to = !g.folded;
    if (to && typeof Docs !== 'undefined' && Docs.textLive && M.membersOf(gid).some(w => w.id === Docs.textLive)) Docs.stopText();
    tx(to ? '그룹 접기' : '그룹 펴기', put => put('groups', gid, Object.assign({}, g, { folded: to })), { quiet: true });
    U.toast(to ? `‘${nameOf(g)}’ 접힘 — 이름표만 남아요` : `‘${nameOf(g)}’ 펼침`, 2400);
  }
  async function rename(gid) { const g = gNow(gid); if (!g) return; const v = await U.prompt('그룹 이름', '새 이름', nameOf(g)); const cur = gNow(gid); if (!v || !cur || v === cur.name) return; tx('그룹 이름', put => put('groups', gid, Object.assign({}, cur, { name: v })), { quiet: true }); }
  // 닫기(메뉴 ‘닫기’ · 레이어 창 눈) — 상자와 안의 것이 함께 안 보임(지우지 않음) · 보이기는 레이어 창 눈(구역 판의 맨 위로)
  function close(gid) {
    const g = gNow(gid); if (!g || g.hidden) return;
    if (typeof Docs !== 'undefined' && Docs.textLive && M.membersOf(gid).some(w => w.id === Docs.textLive)) Docs.stopText();
    if (Canvas.V.sel === gid) Canvas.select(null);
    tx('그룹 닫기', put => put('groups', gid, Object.assign({}, g, { hidden: true })), { quiet: true });
    U.toast(`‘${nameOf(g)}’ 그룹을 닫았어요 — 레이어 창에서 눈을 켜면 다시 보여요`, 3200, { label: '되돌리기', fn: undo });
  }
  function show(gid, quiet) { const g = gNow(gid); if (!g || !g.hidden) return; tx('그룹 보이기', put => put('groups', gid, Object.assign({}, g, { hidden: false, z: M.topZ(g.zone) + 1 })), { quiet: true }); if (!quiet) U.toast(`‘${nameOf(g)}’ 그룹을 다시 켰어요`, 2200); }
  // 풀기 · 지우기: 안의 위젯은 그 자리(상자 안쪽을 굴리지 않은 자리)에 남고, 겹친 차례는 그 구역 판의 맨 위로(서로의 차례 그대로) · 상자는 지움
  // v6.2 그룹으로 묶기(고른 위젯 여럿 — 아래 막대 · Ctrl+G · 고른 위젯 메뉴 — 작가 앱 frames.js group ‘프레임으로 묶기’ 그대로): 고른 것을 보이는 그 자리 그대로 이름 붙은 상자에.
  //   상자는 첫 위젯이 놓인 구역에(다른 구역 · 다른 그룹에 있던 것도 이 상자로) · 그룹 안의 그룹은 없음(고른 것이 모두 한 그룹 안이면 알림) · 되돌리기 한 번
  async function wrap(ids) {
    const live = () => ids.map(id => S.items[id]).filter(w => w && w.kind && w.zone && !w.trashed && Canvas.elOf(w.id) && Canvas.elOf(w.id).getClientRects().length);
    const list = live(); if (!list.length) { U.toast('보이는 위젯을 먼저 골라 주세요', 2600); return null; }
    const gs = new Set(list.map(w => (M.liveGroup(w) || {}).id || ''));
    if (gs.size === 1 && !gs.has('')) { U.toast(`고른 것은 이미 ‘${nameOf(S.groups[[...gs][0]])}’ 안에 있어요 — 그룹 안에 그룹은 만들지 않아요`, 3800); return null; }
    if (typeof Docs !== 'undefined' && Docs.textLive) await Docs.stopText();
    const hue = HUES[(7 + Object.keys(S.groups).length) % 9][0]; let hueNow = hue;
    const hueFld = { id: 'hue', label: '색', type: 'swatches', value: hue, custom: true, options: HUES.map(([k, nm]) => ({ value: k, label: nm, css: hueCss(k) })), get fallback() { return hexOf(hueNow, $('#st-inner')); } };
    const offEsc = pickHelp();
    const v = await U.dialog({ title: '그룹으로 묶기', text: `고른 ${list.length}개를 이름 붙은 상자에 넣어요. 위젯은 보이는 그 자리 그대로예요(구역 맨 위에 붙은 것은 이름 줄만큼 내려가요) — 상자의 이름 줄을 끌면 통째로 움직여요.`, fields: [{ id: 'name', label: '그룹 이름', value: '새 그룹' }, hueFld], ok: '묶기', onChange: vals => { hueNow = vals.hue || hueNow; } });
    offEsc();
    if (!v) return null;
    const cur = live(); if (!cur.length) return null;
    const sb = Canvas.elOf(cur[0].id).closest('.secband'), zoneId = sb && sb.dataset.sec; if (!zoneId || !S.zones[zoneId]) return null;
    const br = sb.getBoundingClientRect(), ox = br.left + sb.clientLeft, oy = br.top + sb.clientTop;
    const rs = cur.map(w => Canvas.elOf(w.id).getBoundingClientRect());
    const minX = Math.min(...rs.map(r => r.left)) - ox, minY = Math.min(...rs.map(r => r.top)) - oy;
    const gx = Math.max(8, s8(minX - F.pad - F.bd)), gy = Math.max(TOP, s8(minY - F.head - F.bd - 8));
    const bx = gx + F.bd, by = gy + F.bd + F.head;   // 상자 안쪽(.fcanvas)의 왼쪽 위 — ungroupOps와 같은 셈
    const order = cur.map((w, i) => ({ w, r: rs[i] })).sort((a, b) => (M.liveGroup(a.w) ? 1 : 0) - (M.liveGroup(b.w) ? 1 : 0) || (a.w.z || 0) - (b.w.z || 0));
    let size = { w: F.minW, h: F.minH };
    const ups = order.map(({ w, r }, i) => { const x = s8(r.left - ox - bx), y = s8(r.top - oy - by); size = fitGroup(Object.assign({ w: size.w, h: size.h }), x, y, Math.round(r.width), Math.round(r.height)); return Object.assign({}, w, { zone: zoneId, group: null, x, y, z: i + 1 }); });
    const name = (v.name || '').trim() || '새 그룹', id = uid('g');
    const g = { zone: zoneId, x: gx, y: gy, w: size.w, h: size.h, name, hue: (HEX6.test(v.hue || '') ? v.hue.toLowerCase() : v.hue) || hue, folded: false, hidden: false, z: M.topZ(zoneId) + 1, createdAt: Date.now() };
    tx(null, put => { put('groups', id, g); ups.forEach(o => { o.group = id; put('items', o.id, o); }); }, { quiet: true });
    Canvas.setZone(zoneId);
    setTimeout(() => { const fe = elOf(id); if (fe) { Canvas.reveal(fe, true); flash(id); } }, 60);
    U.toast(`고른 ${ups.length}개를 ‘${name}’ 그룹으로 묶었어요 — 이름 줄을 끌면 통째로 움직여요`, 4200, { label: '되돌리기', fn: undo });
    return id;
  }
  function ungroupOps(put, del, g) {
    const bx = (g.x || 0) + F.bd, by = (g.y || 0) + F.bd + F.head, top = M.topZ(g.zone);
    M.membersOf(g.id).sort((a, b) => (a.z || 0) - (b.z || 0) || (a.createdAt || 0) - (b.createdAt || 0)).forEach((w, i) => { const o = Object.assign({}, w, { x: s8(bx + (w.x || 0)), y: s8(by + (w.y || 0)), z: top + 1 + i }); delete o.group; put('items', w.id, o); });
    del('groups', g.id);
  }
  function ungroup(gid) {
    const g = gNow(gid); if (!g) return; if (Canvas.V.sel === gid) Canvas.select(null);
    tx(`‘${nameOf(g)}’ 그룹을 풀었어요 — 안의 것은 그 자리에`, (put, del) => ungroupOps(put, del, g));
  }
  async function remove(gid) {
    const g = gNow(gid); if (!g) return; const n = countIn(gid);
    const ok = await U.confirm('그룹 지우기', `‘${nameOf(g)}’ 상자만 지워요.${n ? ` 안의 것(위젯 ${n}개)은 그 자리에 남아요.` : ''} Ctrl+Z로 되돌릴 수 있어요.`, '지우기', true);
    const cur = gNow(gid); if (!ok || !cur) return; if (Canvas.V.sel === gid) Canvas.select(null);
    tx('그룹 지우기', (put, del) => ungroupOps(put, del, cur), { quiet: true });
    U.toast(n ? '그룹을 지웠어요 — 안의 것은 그 자리에 남아 있어요' : '그룹을 지웠어요', 4200, { label: '되돌리기', fn: undo });
  }

  /* ---------- 그룹에 넣기 · 빼기(레이어 창 끌기 · 위젯 메뉴 · 붙여넣기 — 작가 wb.js groupSpot · fitGroup · nextToBox) ---------- */
  // 상자 크기 — 안쪽 자리(x · y)에 놓인 크기(cw × ch)가 다 보이게(오른쪽 · 아래 여백 16 · 테 · 머리 32, 8px 눈금) · 줄이지는 않음
  function fitGroup(g, x, y, cw, ch) { return { w: Math.max(g.w || F.minW, Math.ceil((x + cw + F.pad + F.bd * 2) / 8) * 8), h: Math.max(g.h || F.minH, Math.ceil((F.head + y + ch + F.pad + F.bd * 2) / 8) * 8) }; }
  // 그룹에 넣을 자리 — 상자 안의 것 아래 빈 자리(왼쪽 16 · 8px 눈금) · 안의 위젯 겹친 차례의 맨 위 · 상자는 다 보이게 커짐. extra = 같은 번에 먼저 넣은 것들
  function groupSpot(g, cw, ch, extra = []) {
    const kids = M.membersOf(g.id).map(w => ({ y: w.y || 0, h: w.h || 180, z: w.z || 0 })).concat(extra);
    const x = 16, y = kids.length ? Math.ceil((Math.max(...kids.map(k => k.y + k.h)) + 16) / 8) * 8 : 16;
    const z = Math.max(0, ...kids.map(k => k.z || 0)) + 1;
    return { x, y, z, ...fitGroup(g, x, y, cw, ch) };
  }
  // 새로 만드는 위젯 문서들(docs — 구역 판 자리)을 그룹 안으로(차례로 아래로 쌓음) → 상자의 새 크기(커질 때만 — 같은 되돌리기에 넣음)
  function placeIn(gid, docs) {
    const g = gNow(gid); if (!g || !docs.length) return null; const extra = []; let size = { w: g.w || F.minW, h: g.h || F.minH };
    docs.forEach(d => { const sp = groupSpot(Object.assign({}, g, size), d.w || 300, d.h || 180, extra); d.group = gid; d.x = sp.x; d.y = sp.y; d.z = sp.z; extra.push({ y: d.y, h: d.h || 180, z: d.z }); size = { w: sp.w, h: sp.h }; });
    return size.w !== (g.w || 0) || size.h !== (g.h || 0) ? Object.assign({}, g, size) : null;
  }
  // 그룹에서 뺀 것이 놓일 자리 — 상자 오른쪽(같은 높이) → 상자 오른쪽 아래 끝 → 상자 아래 → 상자 왼쪽 → 그래도 없으면 빈 곳
  function nextToBox(g, ww, wh, skip) {
    const cv = $('#st-canvas'), right = Math.max(ww + 40, (cv ? cv.clientWidth : 1240) - 40);   // 판 폭 안에 다 보이는 자리만(옆으로 굴려야 보이는 곳에 숨지 않게)
    const rects = Canvas.takenOf(g.zone, skip), B = box(g), room = (x, y) => x + ww <= right && !rects.some(r => x < r.x + r.w + 16 && x + ww + 16 > r.x && y < r.y + r.h + 16 && y + wh + 16 > r.y);
    const cands = [{ x: B.x + B.w + 24, y: B.y }, { x: B.x + B.w + 24, y: B.y + B.h - wh }, { x: B.x, y: B.y + B.h + 24 }, { x: B.x + B.w - ww, y: B.y + B.h + 24 }, ...(B.x - ww - 24 >= 0 ? [{ x: B.x - ww - 24, y: B.y }, { x: B.x - ww - 24, y: B.y + B.h - wh }] : [])];
    for (const c of cands) { const x = s8(c.x), y = Math.max(8, s8(c.y)); if (room(x, y)) return { x, y }; }
    return Canvas.freeSpot(g.zone, ww, wh, [], true);
  }
  // 넣기 · 빼기 고침(같은 되돌리기에 다른 고침과 함께) — put을 받아 씀
  //   v6.4 ko = 보드 그룹 카드의 줄 차례(board.js 편집 모드) — 넣으면 맨 끝 · 빼면 그 차례에서 지움(다시 넣어도 맨 끝으로)
  const koOff = (g, id) => (Array.isArray(g.ko) && g.ko.includes(id) ? g.ko.filter(x => x !== id) : null);
  function intoOps(put, gid, w) {
    const g = gNow(gid); if (!g || !w) return; const sp = groupSpot(g, w.w || 300, w.h || 180); put('items', w.id, Object.assign({}, w, { group: gid, x: sp.x, y: sp.y, z: sp.z }));
    const ng = Object.assign({}, g); let ch = false; if (sp.w !== (g.w || 0) || sp.h !== (g.h || 0)) { ng.w = sp.w; ng.h = sp.h; ch = true; }
    const ko = koOff(g, w.id); if (ko) { ng.ko = ko; ch = true; } if (ch) put('groups', gid, ng);
    const src = w.group && w.group !== gid ? gNow(w.group) : null, sko = src && koOff(src, w.id); if (sko) put('groups', src.id, Object.assign({}, src, { ko: sko }));   // 다른 그룹에서 왔으면 그 차례에서도 지움
  }
  // extra = 함께 적을 것(v6.4 보드에서 끌어 뺀 줄의 보드 칸 bp)
  function outOps(put, w, extra) { const g = M.liveGroup(w); if (!g) return; const p = nextToBox(g, w.w || 300, w.h || 180, w.id); const o = Object.assign({}, w, { x: p.x, y: p.y, z: M.topZ(g.zone) + 1 }, extra || {}); delete o.group; put('items', w.id, o); const ko = koOff(g, w.id); if (ko) put('groups', g.id, Object.assign({}, g, { ko })); }
  // 위젯 메뉴 ‘그룹에서 빼기’ — 상자 옆으로(되돌리기 한 번)
  function outOf(id) {
    const w = S.items[id]; const g = w && M.liveGroup(w); if (!g) return;
    if (typeof Docs !== 'undefined' && Docs.textLive === id) Docs.stopText();
    const nm = Canvas.title(w);
    tx('그룹에서 빼기', put => outOps(put, w), { quiet: true });
    Canvas.select(id, false); setTimeout(() => { const e = Canvas.elOf(id); if (e) Canvas.reveal(e); }, 80);
    U.toast(`‘${nm}’${eul(nm)} ‘${nameOf(g)}’에서 뺐어요`, 4200, { label: '되돌리기', fn: undo });
  }

  /* ---------- 메뉴(작가 frames.js menu — 작업대: 머리말 ‘그룹 · N개’ · 지우기 대신 ‘닫기’) ---------- */
  async function menu(gid, x, y, pos) {
    const g = gNow(gid); if (!g) return; const n = countIn(gid);
    const r = await U.menu([{ header: `${nameOf(g)} — 그룹 · ${n}개` }, ...(pos && !g.folded ? [{ id: 'btext', label: '여기에 텍스트', icon: 'ttext', hint: '테 없이 글자만' }, { id: 'text', label: '여기에 글 위젯', icon: 'type' }, 'sep'] : []),
      { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, { id: 'color', label: '색…', icon: 'palette' }, { id: 'fold', label: g.folded ? '펴기' : '접기 (이름표만 남김)', icon: 'chevron' }, { id: 'full', label: '전체보기', icon: 'full' }, { id: 'move', label: '다른 구역으로…', icon: 'fwd', hint: '탭 · 소분류도' }, { id: 'ccut', label: '잘라내기', svg: 'scissors', hint: 'Ctrl+X' }, { id: 'ccopy', label: '복사', icon: 'copy', hint: 'Ctrl+C — 안의 것도' }, 'sep',
      { id: 'ungroup', label: '그룹 풀기 (안의 것은 그 자리에)', icon: 'ungroup' }, { id: 'close', label: '닫기 (눈 끄기)', icon: 'x' }, 'sep', { label: '지우기는 레이어 창에서', dim: true }], x, y);
    if (!r) return;
    if (r === 'text') Canvas.addText(g.zone, { x: s8(pos.x - 24), y: s8(pos.y - 16) }, gid);
    else if (r === 'btext') Canvas.addText(g.zone, { x: s8(pos.x - 24), y: s8(pos.y - 16) }, gid, { bare: true });   // v4.2 텍스트
    else if (r === 'rename') rename(gid);
    else if (r === 'color') color(gid);
    else if (r === 'fold') toggleFold(gid);
    else if (r === 'full') openFull(gid);
    else if (r === 'move') moveBox(gid);   // v3.1 옮기기 창
    else if (r === 'ccut') Clip.take('cut', 'g', gid);   // v3.2 잘라내기 · 복사(안의 것도)
    else if (r === 'ccopy') Clip.take('copy', 'g', gid);
    else if (r === 'ungroup') ungroup(gid);
    else if (r === 'close') close(gid);
  }

  /* ---------- 색 창(작가 frames.js color · spot · hueAvoid · pickHelp — 작업실 견본 v3.1 · v3.2) ----------
     고르는 동안 그 상자와 레이어 창의 색 네모에 바로 · ‘적용’을 눌러야 적힘(Ctrl+Z 한 번) · 취소 · Esc면 원래대로.
     색 줄 끝 ‘…’ = 작가 앱 색 고르기 창(투명도 없이 · 처음 값 = 지금 색). 이 창은 바탕을 칠하지 않고(wb.css .backdrop.wbhue) 판 가운데쯤, 그 상자 · 레이어 창을 가리지 않는 자리에 */
  const grow = (r, g) => ({ left: r.left - g, top: r.top - g, right: r.right + g, bottom: r.bottom + g });
  const coverOf = (x, y, w, h, r) => Math.max(0, Math.min(x + w, r.right) - Math.max(x, r.left)) * Math.max(0, Math.min(y + h, r.bottom) - Math.max(y, r.top));
  function spot(w, h, want, tiers, area) {
    const x0 = Math.ceil(area.left), y0 = Math.ceil(area.top), X1 = Math.max(x0, Math.floor(area.right - w)), Y1 = Math.max(y0, Math.floor(area.bottom - h)), cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const xs = new Set([cl(Math.round(want.x - w / 2), x0, X1), X1]), ys = new Set([cl(Math.round(want.y - h / 2), y0, Y1), Y1]);
    for (let x = x0; x < X1; x += 8) xs.add(x);
    for (let y = y0; y < Y1; y += 8) ys.add(y);
    tiers.forEach(t => t.forEach(([r]) => { xs.add(cl(Math.ceil(r.right), x0, X1)); xs.add(cl(Math.floor(r.left - w), x0, X1)); ys.add(cl(Math.ceil(r.bottom), y0, Y1)); ys.add(cl(Math.floor(r.top - h), y0, Y1)); }));
    let best = null;
    xs.forEach(x => ys.forEach(y => {
      const sc = tiers.map(t => Math.round(t.reduce((s, [r, k]) => s + k * coverOf(x, y, w, h, r), 0))), d = Math.hypot(x + w / 2 - want.x, (y + h / 2 - want.y) * (want.ky || 1));
      let win = !best; if (!win) { let i = 0; while (i < sc.length && sc[i] === best.sc[i]) i++; win = i < sc.length ? sc[i] < best.sc[i] : d < best.d - 0.5; }
      if (win) best = { x, y, sc, d };
    }));
    return best;
  }
  function hueAvoid(gid) {
    const R = n => (n && n.getClientRects().length ? n.getBoundingClientRect() : null), e = elOf(gid);
    const bx = R(e), head = e ? R(e.querySelector(':scope > .fhead')) : null, lay = R(document.querySelector('#wbl:not([hidden])')), cv = R($('#st-canvas'));
    const top = Math.max(12, cv ? Math.round(cv.top) + 8 : 12), bot = Math.min(innerHeight - 12, cv ? cv.bottom : innerHeight), lft = Math.max(0, cv ? cv.left : 0), rgt = Math.min(innerWidth, cv ? cv.right : innerWidth);
    return { box: [...(head ? [[grow(head, 12), 4]] : []), ...(bx ? [[grow(bx, 12), 1]] : [])], lay: lay ? [[grow(lay, 8), 1]] : [], top, mid: { x: (lft + rgt) / 2, y: (top + Math.max(top, bot)) / 2 } };
  }
  function pickHelp() {
    const open = () => typeof Picker !== 'undefined' && Picker.isOpen();
    const key = e => { if (e.key !== 'Escape' || e.isComposing || !open() || (e.target && e.target.closest && e.target.closest('.pick'))) return;
      const c = document.querySelector('.pick .pk-cancel'); if (!c) return; e.preventDefault(); e.stopPropagation(); c.click(); };
    const down = e => { if (!open() || !(e.target && e.target.closest && e.target.closest('.dlg .dlg-ft .ibtn.primary'))) return; const k = document.querySelector('.pick .pk-ok'); if (k) k.click(); };
    document.addEventListener('keydown', key, true); document.addEventListener('pointerdown', down, true);
    return () => { document.removeEventListener('keydown', key, true); document.removeEventListener('pointerdown', down, true); };
  }
  let hueBusy = false;
  async function color(gid) {
    const g = gNow(gid); if (!g || hueBusy) return;
    hueBusy = true;
    try {
      if (!g.hidden) { Canvas.select(gid, false); const fe = elOf(gid); if (fe) Canvas.reveal(fe, true); await settled($('#st-canvas')); }   // 상자가 보이는 자리로 판이 굴러간 뒤에 창(굴러간 뒤의 상자 자리를 피하게)
      const was = g.hue; let cur = g.hue || 'ink';
      { const t = document.getElementById('toast'); if (t && !t.classList.contains('act')) t.classList.remove('on'); }   // 이 창의 ‘취소 · 적용’을 떠 있던 알림(단추 없는 것)이 가리지 않게
      const show = h => { const c = hueCss(h), e = elOf(gid); if (e) e.style.setProperty('--fh', c); if (typeof Layers !== 'undefined' && Layers.hueSeen) Layers.hueSeen(gid, c); };
      const fld = { id: 'hue', label: '색', type: 'swatches', value: cur, custom: true, options: HUES.map(([k, nn]) => ({ value: k, label: nn, css: hueCss(k) })) };
      fld.preview = v => show(v || cur);
      Object.defineProperty(fld, 'fallback', { enumerable: true, get: () => hexOf(cur, elOf(gid) || $('#st-inner')) });
      fld.pickAt = (r, d) => { const D = d.getBoundingClientRect(), PW = 300, PH = 352, a = hueAvoid(gid), ft = d.querySelector('.dlg-ft'), Fr = ft ? ft.getBoundingClientRect() : null;
        const s = spot(PW, PH, { x: D.right + 8 + PW / 2, y: D.bottom - PH / 2 }, [a.box, Fr ? [[Fr, 1]] : [], [...a.lay, [D, 1]]], { left: 8, top: a.top, right: innerWidth - 8, bottom: innerHeight - 8 });
        return s ? { x: s.x, y: s.y } : null; };
      const offEsc = pickHelp();
      const hold = d => { const bd = d.parentElement, t0 = Date.now(), gd = e => { if (e.target === bd && Date.now() - t0 < 400) e.stopPropagation(); }; document.addEventListener('pointerdown', gd, true); setTimeout(() => document.removeEventListener('pointerdown', gd, true), 420); };   // 색 네모를 두 번 이어 눌러도 창이 바로 닫히지 않게
      let reflow = null;
      const place = d => { const bd = d.parentElement; if (!bd) return; bd.classList.add('wbhue');
        const go = () => { if (!d.isConnected) return; const a = hueAvoid(gid), s = spot(d.offsetWidth, d.offsetHeight, { ...a.mid, ky: 2 }, [a.box, a.lay], { left: 12, top: a.top, right: innerWidth - 12, bottom: innerHeight - 12 }); if (s) { d.style.left = s.x + 'px'; d.style.top = s.y + 'px'; } };
        let t = 0; go(); reflow = () => { clearTimeout(t); t = setTimeout(go, 160); }; addEventListener('resize', reflow); };
      const v = await U.dialog({ title: `‘${nameOf(g)}’ 색`, text: '테두리 · 이름표 · 옅은 바탕에 쓰여요. 맨 끝의 …을 누르면 다른 색을 고를 수 있어요.', see: true, fields: [fld], ok: '적용', onMount: d => { hold(d); place(d); }, onChange: vals => { cur = vals.hue || cur; show(vals.hue); } });
      if (reflow) removeEventListener('resize', reflow);
      offEsc();
      const now = gNow(gid); if (!now) return;
      if (!v) { show(was); return; }
      const to = typeof v.hue === 'string' && HEX6.test(v.hue) ? v.hue.toLowerCase() : v.hue;
      if (to && to !== was) tx('그룹 색', put => put('groups', gid, Object.assign({}, now, { hue: to })), { quiet: true }); else show(was);
    } finally { hueBusy = false; }
  }
  // 굴림이 세 프레임 내리 멎으면 끝(안 굴렸으면 몇 프레임 만에) · 길어도 1초
  function settled(sc) { return new Promise(res => { if (!sc) { res(); return; } let last = sc.scrollTop + ',' + sc.scrollLeft, same = 0, n = 0;
    const tick = () => { const k = sc.scrollTop + ',' + sc.scrollLeft; same = k === last ? same + 1 : 0; last = k; if (same >= 3 || ++n > 60) res(); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); }

  /* ---------- 전체보기(작가 frames.js openFull — 판의 그 자리에서 같은 모양이 화면 가운데로 커짐 · 위젯은 보기만, 누르면 닫고 그 위젯으로) ---------- */
  let fz = null;
  function contentSize(gid) {
    const fe = elOf(gid);
    if (fe && !fe.classList.contains('folded')) { let w = 0, h = 0; for (const ch of hostOf(fe).children) { w = Math.max(w, ch.offsetLeft + ch.offsetWidth); h = Math.max(h, ch.offsetTop + ch.offsetHeight); } return { w: Math.ceil(w), h: Math.ceil(h) }; }
    let w = 0, h = 0; M.membersOf(gid).filter(x => !x.hidden).forEach(k => { w = Math.max(w, (k.x || 0) + (k.w || 300)); h = Math.max(h, (k.y || 0) + (k.h || 180)); });
    return { w: Math.ceil(w), h: Math.ceil(h) };
  }
  function openFull(gid) {
    const g = gNow(gid); const fe = elOf(gid); if (!g || !fe) return;
    if (fz) fz.close(true);
    if (typeof Docs !== 'undefined' && Docs.textLive && M.membersOf(gid).some(w => w.id === Docs.textLive)) Docs.stopText();
    const n = countIn(gid), folded = fe.classList.contains('folded');
    // 접힌 상자는 안쪽을 그리지 않으므로 잠깐 펴서 안의 위젯을 그린 판에서 베낌(자료는 그대로)
    let host = hostOf(fe), tmp = null;
    if (folded) { tmp = fe.cloneNode(false); tmp.classList.remove('folded'); tmp.style.cssText += ';visibility:hidden;pointer-events:none;'; tmp.innerHTML = '<div class="fbody"><div class="fcanvas"></div></div>'; fe.parentElement.appendChild(tmp); host = hostOf(tmp); Canvas.fillHost(host, gid); }
    const sz = contentSize(gid); const cw = Math.max(sz.w + 16, 160), ch = Math.max(sz.h + 16, 120);
    const from = fe.getBoundingClientRect(); const ob = bodyOf(fe); const fromScroll = ob && !folded ? { t: ob.scrollTop, l: ob.scrollLeft } : { t: 0, l: 0 };
    const vw = innerWidth, vh = innerHeight, pad = vw < 560 ? 10 : 28, reduce = still();
    const availW = vw - pad * 2 - F.bd * 2, availH = vh - pad * 2 - F.head - F.bd * 2;
    const k = Math.max(1, Math.min(1.3, availW / cw, availH / ch));
    const W = Math.max(Math.min(cw * k, availW) + F.bd * 2, Math.min(from.width, vw - pad * 2)), H = Math.max(Math.min(ch * k, availH) + F.head + F.bd * 2, Math.min(from.height, vh - pad * 2));
    const to = { left: Math.round((vw - W) / 2), top: Math.round((vh - H) / 2), width: Math.round(W), height: Math.round(H) };
    const bd = el('<div class="fz-bd"></div>');
    const z = el(`<div class="frame fzoom" role="dialog" aria-modal="true" aria-label="${esc(nameOf(g))} 전체보기" style="--fh:${hueCss(g.hue)}"><div class="fhead"><b class="fname">${esc(nameOf(g))}</b><span class="fcnt">${n}개</span><span class="fsp"></span><button type="button" class="fbtn fzx" title="닫기 (Esc)" aria-label="닫기">${ic('x')}</button></div><div class="fbody"><div class="fzs"></div></div></div>`);
    const clone = host.cloneNode(true); clone.style.width = cw + 'px'; clone.style.height = ch + 'px';
    $$('.wbw', clone).forEach(c => c.classList.remove('sel', 'moving', 'sizing', 'editing', 'vb-flash', 'wb-lift')); $$('[contenteditable]', clone).forEach(x => x.setAttribute('contenteditable', 'false'));
    $$('a[href]', clone).forEach(a => a.removeAttribute('href'));   // 전체보기의 위젯은 보기만(누르면 닫고 그 위젯으로 — 썸네일 · 링크도)
    if (tmp) tmp.remove();
    const zs = $('.fzs', z); zs.appendChild(clone); zs.style.width = cw + 'px'; zs.style.height = ch + 'px';
    const placeZ = r => { z.style.left = r.left + 'px'; z.style.top = r.top + 'px'; z.style.width = r.width + 'px'; z.style.height = r.height + 'px'; };
    placeZ({ left: from.left, top: from.top, width: from.width, height: Math.max(from.height, F.head + 40) });
    document.body.appendChild(bd); document.body.appendChild(z);
    const body = bodyOf(z); body.scrollTop = fromScroll.t; body.scrollLeft = fromScroll.l;
    z.dataset.zoom = k.toFixed(2);
    const growZ = () => { bd.classList.add('on'); placeZ(to); clone.style.transform = k > 1.001 ? `scale(${k})` : ''; zs.style.width = Math.round(cw * k) + 'px'; zs.style.height = Math.round(ch * k) + 'px'; body.scrollTo({ top: 0, left: 0, behavior: reduce ? 'auto' : 'smooth' }); };
    if (reduce) growZ(); else requestAnimationFrame(() => requestAnimationFrame(growZ));
    let closing = false;
    const closeZ = now => {
      if (closing) return; closing = true; document.removeEventListener('keydown', key, true); fz = null;
      const back = elOf(gid); const r = back ? back.getBoundingClientRect() : null;
      if (now || reduce || !r) { bd.remove(); z.remove(); return; }
      bd.classList.remove('on'); clone.style.transform = ''; zs.style.width = cw + 'px'; zs.style.height = ch + 'px'; placeZ({ left: r.left, top: r.top, width: r.width, height: Math.max(r.height, F.head + 40) });
      setTimeout(() => { bd.remove(); z.remove(); }, 320);
    };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); closeZ(); } };
    document.addEventListener('keydown', key, true);
    bd.addEventListener('pointerdown', () => closeZ());
    $('.fzx', z).addEventListener('click', () => closeZ());
    zs.addEventListener('click', ev => { const wg = ev.target.closest('.wbw[data-wb]'); if (!wg) return; ev.preventDefault(); ev.stopPropagation(); closeZ(true); Canvas.pick(wg.dataset.wb); });
    fz = { close: closeZ };
  }
  const closeFull = () => { if (fz) fz.close(true); };
  const fullOpen = () => !!fz;

  return { F, TOP, HUES, hueCss, hexOf, make, place, paint, layout, overflow, visibleBody, elOf, hostOf, bodyOf, box, menu, color, rename, toggleFold, openFull, closeFull, fullOpen, create, wrap, close, show, ungroup, remove, fitGroup, groupSpot, placeIn, nextToBox, intoOps, outOps, outOf, flash, mem, toZone, moveBox };
})();
