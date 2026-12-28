/* ============================================================
   js/toc.js · 목차(v11) — 장들을 한눈에 보고 찾아 읽는 카탈로그. 책의 어느 목록에서나 아래의 [목차 | 상세]로 오감
     작가 12/28 08:18 · 08:26 — 원문은 설계서 ‘책 다듬기 차례’. 읽은 뜻: 목차에서 읽고 싶은 상세를 찾아 읽는다 · 한 장에 욱여넣지 않고 장을 원하는 만큼 늘린다 · 한 장이 한 탭 · 장 안은 아래로 굴러가며 같은 주제끼리 그룹 · 다른 목록에도 똑같이.
   펼침 하나 = 장 둘(왼쪽 · 오른쪽). 책 아래의 탭 = 장. 맨 끝에는 늘 빈 새 장이 하나 기다림(이름을 쓰거나 끌어다 놓으면 생김).
   자료: 책 본문의 tc { 'ing' | 'done' | 'hold' | 'plan' | 'all' : [ 장 { id, n 이름, z 카드 크기 'l' | 's' | 'r', g:[ 그룹 { id, n, e:[표제 id] } ] } ] }
       한 번도 손대지 않은 목록은 자료가 없음 — 볼 때마다 저절로 묶음(갈래가 있으면 갈래끼리, 단계가 있는 책의 전체 목차는 단계마다 한 장). 처음 손대는 순간 보이는 그대로 굳힘(own).
       아직 자리를 안 준 것은 첫 장의 이름 없는 그룹에. 다른 단계로 간 것의 자리는 지우지 않음(돌아오면 그 자리).
   화면의 상태(V): vw 'toc' · sc 어느 목록 · tp 왼쪽에 보이는 장의 차례(짝수) · tb [상세]를 누르면 돌아갈 곳('list' | 'plan' | '' 펼친 쪽) · eid 보던 표제
   어디에 저장하는지는 주인(H = book.js BH)이 앎.
   ============================================================ */
const Toc = (() => {
  const { $, $$, el, esc } = U, ic = k => Icons.ui(k, 'ic'), jc = v => JSON.parse(JSON.stringify(v)), fmt = n => Number(n || 0).toLocaleString('ko-KR');
  const SC = ['plan', 'ing', 'done', 'hold', 'all'], NM = 24, one = s => String(s || '').replace(/\s+/g, ' ').trim(), uid = () => 'c' + U.uid(), CEP = 'contenteditable="plaintext-only" spellcheck="false" role="textbox"';
  const SIZE = [['l', '크게', 1], ['m', '보통', 2], ['s', '작게', 3], ['r', '줄로', 0]], szOf = p => (SIZE.some(x => x[0] === p.z) ? p.z : 'm'), colsOf = p => SIZE.find(x => x[0] === szOf(p))[2];
  let H = null;

  /* ---------- 자료 — 저장소에서 온 것은 여기서 걸러 읽음 ---------- */
  const okId = v => typeof v === 'string' && /^[\w~-]{1,40}$/.test(v);
  function clean(v) {
    const o = {}; if (v && typeof v === 'object') SC.forEach(k => { const L = Array.isArray(v[k]) ? v[k].filter(p => p && typeof p === 'object') : []; if (!L.length) return; o[k] = L.map(p => { const n = { id: okId(p.id) ? p.id : uid(), n: one(p.n).slice(0, NM), g: (Array.isArray(p.g) ? p.g : []).filter(g => g && typeof g === 'object').map(g => ({ id: okId(g.id) ? g.id : uid(), n: one(g.n).slice(0, NM), e: (Array.isArray(g.e) ? g.e : []).filter(okId) })) }; if (/^[lsr]$/.test(p.z || '')) n.z = p.z; if (!n.g.length) n.g.push({ id: uid(), n: '', e: [] }); return n; }); });
    return Object.keys(o).length ? o : null;
  }
  const isSt = () => H.T().ix === 'state', scName = sc => (sc === 'all' ? '전부' : H.stName({ s: sc === 'ing' ? '' : sc })), inSc = sc => (sc === 'all' ? () => true : e => H.stOf(e) === sc), ents = (sc, all) => (all ? H.orderAll() : H.order()).filter(inSc(sc));
  // 손대지 않은 목록 — 저절로 묶음
  function auto(sc, E) {
    const G = (n, L, i) => ({ id: 'a' + i, n, e: L.map(e => e.id) }), kinds = L => { const has = new Set(L.map(e => one(e.k)).filter(Boolean)), K = BView.kinds().filter(k => has.has(k)); if (!K.length || K.length > 24) return [G('', L, 0)]; const no = L.filter(e => !one(e.k)); return [...(no.length ? [G('', no, 0)] : []), ...K.map((k, i) => G(k, L.filter(e => one(e.k) === k), i + 1))]; };
    const pg = (s, n, L) => Object.assign({ id: 'a-' + s, n, g: kinds(L) }, s === 'plan' && L.filter(BView.bare).length * 2 > L.length ? { z: 'r' } : {});   // 줄만 적어 둔 것이 많은 적어 둠은 빈 쪽 그림 대신 줄로
    if (sc === 'all' && isSt()) { const P = ['ing', 'plan', 'done', 'hold'].map(s => [s, E.filter(e => H.stOf(e) === s)]).filter(x => x[1].length).map(([s, L]) => pg(s, scName(s), L)); if (P.length) return P; } return [pg(sc, sc === 'all' ? H.name() : scName(sc), E)];
  }
  const seat = (P, rest, mk) => { if (!rest.length) return; const g = P[0].g[0]; if (g && !g.n) g.e.push(...rest); else P[0].g.unshift({ id: mk ? uid() : '~', n: '', e: rest }); };   // 아직 자리를 안 준 것
  function pages(sc) {   // 보이는 대로 — [{ id, n, z, g:[{ id, n, L:[표제] }] }]
    const E = ents(sc, true), M = new Map(E.map(e => [e.id, e])), see = H.V.star ? new Set(H.order().map(e => e.id)) : null, own0 = (H.body().tc || {})[sc], P = jc(own0 || auto(sc, E)), used = new Set(); P.forEach(p => p.g.forEach(g => { g.e = g.e.filter(id => M.has(id) && !used.has(id) && used.add(id)); })); seat(P, E.filter(e => !used.has(e.id)).map(e => e.id));
    P.forEach(p => p.g.forEach(g => { g.L = g.e.filter(id => !see || see.has(id)).map(id => M.get(id)); })); return P;   // 별표만 보는 중이면 보이는 것만 줄고 짜임은 그대로
  }
  function own(sc) {   // 손대기 직전 — 지금 보이는 대로 굳힘(별표만 보는 중이어도 전부)
    const b = H.body(), E = ents(sc, true); b.tc = b.tc || {}; let P = b.tc[sc]; if (!P) { P = b.tc[sc] = auto(sc, E); P.forEach(p => { p.id = uid(); p.g.forEach(g => { g.id = uid(); }); }); } const used = new Set(); P.forEach(p => p.g.forEach(g => { g.e = g.e.filter(id => !used.has(id) && used.add(id)); })); seat(P, E.filter(e => !used.has(e.id)).map(e => e.id), true); return P;
  }
  // 고치기 — 되돌리기(Ctrl+Z · 알림)까지. 비어 버린 이름 없는 그룹은 걷음
  function edit(fn, o = {}) {
    const V = H.V, sc = V.sc, b = H.body(), was = b.tc ? jc(b.tc) : null, tp = V.tp, P = own(sc), r = fn(P); if (r === false) { if (was) b.tc = was; else delete b.tc; return null; }
    P.forEach(p => { p.g = p.g.filter((g, i) => g.n || g.e.length || g.id === o.keep || p.g.length === 1); if (!p.g.length) p.g.push({ id: uid(), n: '', e: [] }); }); if (!P.length) delete b.tc[sc]; if (!Object.keys(b.tc).length) delete b.tc;
    H.touch(); const u = H.undoer(bb => { if (was) bb.tc = was; else delete bb.tc; if (H.V && H.V.vw === 'toc') H.V.tp = tp; }); if (!o.still) paint(); return u;
  }
  const locate = (P, id) => { for (let i = 0; i < P.length; i++) for (const g of P[i].g) { const k = g.e.indexOf(id); if (k >= 0) return { i, p: P[i], g, k }; } return null; };
  const pull = (P, id) => P.forEach(p => p.g.forEach(g => { const k = g.e.indexOf(id); if (k >= 0) g.e.splice(k, 1); }));

  /* ---------- 그리기 ---------- */
  const nameOf = e => H.nm(e) || `이름 없는 ${H.T().ent}`;
  function cardH(e, z) {
    const V = H.V, T = H.T(), l = H.lead(e) || (e.its[0] ? H.itLine(e.its[0]) : ''), q = T.ix === 'state' && !T.st ? BView.dd(BView.dueOf(e), H.stOf(e) === 'done') : null, all = V.sc === 'all' && isSt(), nm = nameOf(e), sub = l && l !== nm ? l : '', n = e.its.length, meta = `${q ? `<i class="qs-due ${q.cls}">${esc(q.txt)}</i>` : ''}${n ? `<i class="n" title="뒤에 붙인 장 ${n}">＋${fmt(n)}</i>` : ''}`;
    return `<div class="tc-c${V.eid === e.id ? ' on' : ''}" role="button" tabindex="0" data-e="${esc(e.id)}" aria-label="${esc(nm)}">${z === 'r' ? '' : '<div class="tc-s"></div>'}<b>${all ? BView.sIc(H.stOf(e)) : ''}<span>${esc(nm)}</span>${e.st ? ic('star') : ''}</b><span class="l"><em>${esc(sub)}</em>${meta}</span></div>`;
  }
  const groupH = (g, p, solo) => `<div class="tc-g${g.n ? '' : ' nn'}${solo ? ' solo' : ''}" data-g="${esc(g.id)}"><h3><span class="tc-gd" data-gd title="끌어서 그룹 옮기기">${ic('grip')}</span><span class="tc-gn" data-gn="${esc(g.id)}" ${CEP} data-ph="그룹 이름" aria-label="그룹 이름 — 누르면 바로 고쳐요">${esc(g.n)}</span><i>${g.L.length ? fmt(g.L.length) : ''}</i><button type="button" class="tc-m" data-nw title="새 ${esc(H.T().ent)}${eulOf(H.T().ent)} 이 그룹에" aria-label="새로 하나">${ic('plus')}</button><button type="button" class="tc-m" data-gm title="이 그룹" aria-label="이 그룹">${ic('more')}</button></h3><div class="tc-cs z-${szOf(p)}">${g.L.map(e => cardH(e, szOf(p))).join('')}${g.L.length % (colsOf(p) || 1) || !g.L.length ? `<button type="button" class="tc-nw" data-nw title="새 ${esc(H.T().ent)}${eulOf(H.T().ent)} 이 그룹에">${ic('plus')}<span>${esc(H.T().ent)}</span></button>` : ''}</div></div>`;   // 빈 칸이 남은 줄에만(꽉 찼으면 그룹 이름 옆의 ＋로) — 안 보이는 칸이 한 줄을 차지하지 않게
  function pageH(p, i) {
    const V = H.V, n = p.g.reduce((k, g) => k + g.L.length, 0), solo = p.g.length === 1;
    return `<div class="dx-rh"><span>${i === V.tp ? esc(H.name()) : ''}</span><i>목차 · ${esc(scName(V.sc))}</i></div><div class="tc-h"><h1 class="tc-n" data-pn="${esc(p.id)}" ${CEP} data-ph="장 이름" aria-label="장 이름 — 누르면 바로 고쳐요">${esc(p.n)}</h1><em>${n ? fmt(n) : ''}</em><button type="button" class="tc-m" data-pm="${esc(p.id)}" title="이 장 — 카드 크기 · 차례 · 지우기" aria-label="이 장">${ic('more')}</button></div>${n || !solo || (p.g[0] && p.g[0].n) ? p.g.map(g => groupH(g, p, solo)).join('') : emptyH(p)}<button type="button" class="tc-ag" data-ag="${esc(p.id)}">${ic('plus')}<span>그룹</span></button>`;
  }
  const emptyH = p => { const sc = H.V.sc, T = H.T(), t = pages(sc).length > 1 ? '카드를 여기로 끌어다 놓아요' : sc === 'ing' && isSt() ? `‘${H.stName({ s: 'plan' })}’의 상세에서 [${H.stName({ s: '' })}]${eulOf(H.stName({ s: '' }))} 누르면<br>여기에 한 장씩 모여요` : '아직 없어요'; return `<div class="tc-g nn solo" data-g="${esc(p.g[0].id)}"><div class="tc-0">${t}</div><div class="tc-cs z-${szOf(p)}"><button type="button" class="tc-nw" data-nw>${ic('plus')}<span>${esc(T.ent)}</span></button></div></div>`; };
  const newH = i => `<div class="dx-rh"><span>${i === H.V.tp ? esc(H.name()) : ''}</span><i>목차 · ${esc(scName(H.V.sc))}</i></div><div class="tc-np" data-np><input type="text" maxlength="${NM}" placeholder="새 장" aria-label="새 장의 이름" autocomplete="off" spellcheck="false"><p>이름을 쓰면 탭이 하나 늘어요<br>카드를 끌어다 놓아도 돼요</p></div>`;
  function paint() {
    const V = H.V, P = pages(V.sc), n = P.length, A = $('.dx-pg.l', V.root), B = $('.dx-pg.r', V.root), k0 = `${V.sc}:${V.tp}`; V.tp = Math.max(0, Math.min(V.tp - V.tp % 2, n - n % 2)); const k = `${V.sc}:${V.tp}`, ya = A.dataset.tk === k0 && k === k0 ? A.scrollTop : 0, yb = B.dataset.tk === k0 && k === k0 ? B.scrollTop : 0;
    [[A, V.tp, ya], [B, V.tp + 1, yb]].forEach(([g, i, y]) => { g.dataset.tk = k; g.dataset.e = g.dataset.i = g.dataset.k = ''; g.dataset.vw = 'toc'; g.innerHTML = P[i] ? pageH(P[i], i) : i === n ? newH(i) : '<div class="dx-rh"><span></span><i></i></div>'; g.scrollTop = y; H.fadeY(g); }); shots(); flaps(P);
  }
  // 작은 펼침 — 보이는 것부터 그림(수백 장이어도 버벅이지 않게)
  let io = null;
  function shots() { if (io) io.disconnect(); const C = $$('.dx-pg.tc .tc-s', H.V.root); if (!C.length) return; io = new IntersectionObserver(rs => rs.forEach(r => { if (r.isIntersecting) { io.unobserve(r.target); fillS(r.target); } }), { rootMargin: '240px' }); C.forEach(c => io.observe(c)); }
  function fillS(s) { if (!H || !H.V || !s.isConnected || s.firstChild) return; const e = H.body().ents.find(x => x.id === s.parentElement.dataset.e); if (!e) return; const o = { name: H.name() }; s.innerHTML = H.thumb({ s: 'L', o: e, raw: 1 }, o) + (e.its[0] ? H.thumb({ s: 'R', o: e.its[0], e, raw: 1 }, o) : '<i class="bl"></i>'); H.shots(s); }
  function flaps(P0) {
    const V = H.V, P = P0 || pages(V.sc), f = $('.tc-fl', V.root), ps = $('.dx-pos', V.root), nm1 = p => p.n || '이름 없음', two = P.slice(V.tp, V.tp + 2); f.parentElement.classList.toggle('tch', hov()); ps.innerHTML = `<span>${esc(two.length ? two.map(nm1).join(' · ') : '새 장')}</span>${P.length > 2 ? `<b> ${two.length ? V.tp + 1 + (two[1] ? `–${V.tp + 2}` : '') : P.length + 1} / ${P.length}</b>` : ''}`; f.innerHTML = `<div class="in">${P.map((p, i) => `<button type="button" role="tab" data-fl="${i}" aria-selected="${i === V.tp || i === V.tp + 1}" class="${i === V.tp || i === V.tp + 1 ? 'on' : ''}" title="${esc(p.n || '이름 없는 장')}"><span>${esc(p.n || '이름 없음')}</span><i>${(n => (n ? fmt(n) : ''))(p.g.reduce((n, g) => n + g.L.length, 0))}</i></button>`).join('')}<button type="button" class="add" data-fl="+" title="새 장" aria-label="새 장">${ic('plus')}</button></div>`;
    const on = $('button.on', f); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const E = ents(V.sc); $('.dx-prev', V.root).disabled = false; $('.dx-next', V.root).disabled = V.tp + 2 > P.length && !E.length;
  }

  // 아래 탭을 늘 보일지 · 마우스를 올릴 때만 보일지(이 기기만 — 톱니 › 라벨 · 페이지 표시, 장의 ⋯에서도). 올릴 때만이면 그 자리는 여느 쪽처럼 넘기기(‹ 장 이름 ›)이고, 탭은 책 아래 끝에 얹혀 나타남
  const hov = () => UI.toct === 'hover', setHov = on => { if (on) UI.toct = 'hover'; else delete UI.toct; saveUI(); if (H && H.V && H.V.vw === 'toc') flaps(); U.toast(on ? '목차의 아래 탭은 이제 마우스를 올릴 때만 보여요(이 기기)' : '목차의 아래 탭을 늘 보여요', 3200); };

  /* ---------- 오가기 ---------- */
  function open(sc, o = {}) {   // o = { from 어디에서 왔나 · see 보던 것 · at 0 처음 | -1 마지막 펼침 }
    H.commit(); BView.leave(); const V = H.V; V.vw = 'toc'; V.sc = SC.includes(sc) ? sc : 'all'; V.rt = ''; V.tb = /^(list|plan)$/.test(o.from || '') ? o.from : V.sc === 'plan' ? 'plan' : ''; const P = pages(V.sc), at = o.see ? P.findIndex(p => p.g.some(g => g.L.some(e => e.id === o.see))) : -1; V.tp = o.at === -1 ? P.length - 1 : Math.max(0, at); V.tp -= V.tp % 2; V.eid = o.see || null; V.iid = null; H.repaint();
    if (o.see) { const c = $(`.tc-c[data-e="${CSS.escape(o.see)}"]`, V.root); if (c) c.scrollIntoView({ block: 'nearest' }); } const d = $('.dx', V.root); if (d) d.focus({ preventScroll: true });
  }
  function back() { const V = H.V, sc = V.sc; if (V.tb) { const id = V.eid; if (V.tb === 'plan' && id) { V.eid = id; BView.setMem1({ rt: 'pg' }); } H.view(V.tb); return; } const L = pages(sc).flatMap(p => p.g.flatMap(g => g.L)), e = L.find(x => x.id === V.eid) || L[0]; if (e) H.open(e.id); else U.toast(`아직 ${H.T().ent}${iga(H.T().ent)} 없어요`, 2600); }
  const iga = w => (eulOf(w) === '을' ? '이' : '가');
  function go(id) { const e = H.body().ents.find(x => x.id === id); if (!e) return; if (H.stOf(e) === 'plan' && isSt()) { H.V.eid = id; BView.setMem1({ rt: 'pg' }); H.view('plan'); const x = $(`.bv-ln[data-e="${CSS.escape(id)}"]`, H.V.root); if (x) x.scrollIntoView({ block: 'nearest' }); return; } H.open(id); }
  function turn(d) {
    const V = H.V, P = pages(V.sc), nx = V.tp + 2 * d; if (nx >= 0 && nx <= P.length) { V.tp = nx; paint(); return; } if (d < 0) { const VT = H.T().vw || [], v = isSt() && V.sc !== 'all' && V.sc !== 'plan' ? (VT.includes('plan') ? 'plan' : 'list') : 'list'; H.view(v); return; }
    const e = P.flatMap(p => p.g.flatMap(g => g.L)).find(x => !(H.stOf(x) === 'plan' && isSt())); if (e) H.open(e.id);
  }
  const showPage = (i, id) => { const V = H.V; V.tp = i - i % 2; paint(); if (id) { const x = $(id, V.root); if (x) { x.focus({ preventScroll: true }); const g = getSelection(), r = document.createRange(); if (x.isContentEditable) { r.selectNodeContents(x); g.removeAllRanges(); g.addRange(r); } } } };
  function addPage(n, ids) { const V = H.V, id = uid(); let at = 0; edit(P => { P.push({ id, n: one(n).slice(0, NM), g: [{ id: uid(), n: '', e: [] }] }); at = P.length - 1; if (ids) { ids.forEach(x => pull(P, x)); P[at].g[0].e.push(...ids); } }, { still: true }); showPage(at, one(n) ? '' : `.tc-n[data-pn="${id}"]`); }
  function addGroup(pid, ids) { const id = uid(); edit(P => { const p = P.find(x => x.id === pid) || P[H.V.tp]; if (!p) return false; if (ids) ids.forEach(x => pull(P, x)); p.g.push({ id, n: '', e: ids || [] }); }, { keep: id }); const x = $(`.tc-gn[data-gn="${id}"]`, H.V.root); if (x) { x.closest('.tc-g').classList.add('nw'); x.focus({ preventScroll: true }); x.scrollIntoView({ block: 'nearest' }); } }
  function newIn(gid) { const e = H.make(H.V.sc); if (!e) return; edit(P => { pull(P, e.id); const g = P.flatMap(p => p.g).find(x => x.id === gid) || P[0].g[0]; g.e.push(e.id); }, { still: true }); go(e.id); const t = $('.dx-pg:not(.bv) .dx-h1', H.V.root); if (t) t.focus({ preventScroll: true }); }

  /* ---------- 눌림 · 이름 ---------- */
  function click(ev) {
    const t = ev.target, q = c => t.closest(c), V = H.V; { const f = q('[data-fl]'); if (f) { if (f.dataset.fl === '+') addPage(''); else { V.tp = +f.dataset.fl - +f.dataset.fl % 2; paint(); } return true; } } if (!q('.dx-pg.tc')) return false;
    { const m = q('[data-pm]'); if (m) { pageMenu(m.dataset.pm, m.getBoundingClientRect()); return true; } } { const m = q('[data-gm]'); if (m) { groupMenu(m.closest('.tc-g').dataset.g, m.getBoundingClientRect()); return true; } }
    { const a = q('[data-ag]'); if (a) { const P = pages(V.sc), i = P.findIndex(p => p.id === a.dataset.ag); solid(i, p => addGroup(p.id)); return true; } } { const n = q('[data-nw]'); if (n) { const g = n.closest('.tc-g'), k = at(g); solid(k[0], p => newIn((p.g[k[1]] || p.g[0]).id)); return true; } }
    if (q('[data-np]')) { const i = $('input', q('[data-np]')); if (i !== document.activeElement) i.focus({ preventScroll: true }); return true; } { const c = q('.tc-c'); if (c) { go(c.dataset.e); return true; } } return true;
  }
  // 저절로 묶인 목록은 손대는 순간 새 이름(id)을 받음 — 화면의 차례(몇째 장 · 몇째 그룹)로 다시 찾음
  const at = g => { const V = H.V, pg = g.closest('.dx-pg'), i = V.tp + (pg.classList.contains('r') ? 1 : 0); return [i, $$('.tc-g', pg).indexOf(g)]; };
  function solid(i, fn) { const V = H.V, b = H.body(); if (!b.tc || !b.tc[V.sc]) own(V.sc); else own(V.sc); const p = b.tc[V.sc][i]; if (p) fn(p); }
  function rename(x) {   // 장 · 그룹의 이름에서 손을 뗌
    const n = one(x.textContent).slice(0, NM), V = H.V, pg = x.closest('.dx-pg'); if (!pg || !V || V.vw !== 'toc') return; const i = V.tp + (pg.classList.contains('r') ? 1 : 0), P = pages(V.sc), p = P[i]; if (!p) return; const gi = x.dataset.gn !== undefined ? $$('.tc-g', pg).indexOf(x.closest('.tc-g')) : -1, was = gi < 0 ? p.n : (p.g[gi] || {}).n || ''; if (x.textContent !== n) x.textContent = n; if (n === was) return;
    edit(Q => { const o = gi < 0 ? Q[i] : Q[i] && Q[i].g[gi]; if (!o) return false; o.n = n; }, { still: true, keep: x.dataset.gn }); if (gi >= 0) x.closest('.tc-g').classList.toggle('nn', !n); flaps(); $$('.tc-g', pg).forEach((g, k) => { const q = (H.body().tc[V.sc][i] || { g: [] }).g[k]; if (q) { g.dataset.g = q.id; const y = $('[data-gn]', g); if (y) y.dataset.gn = q.id; } }); { const q = H.body().tc[V.sc][i], h = $('[data-pn]', pg), m = $('[data-pm]', pg), a = $('[data-ag]', pg); if (q) [[h, 'pn'], [m, 'pm'], [a, 'ag']].forEach(([y, k]) => { if (y) y.dataset[k] = q.id; }); }
  }
  function key(ev, typing) {
    const t = ev.target; if (typing) { if (ev.isComposing || ev.keyCode === 229) return false; const nm = t.matches('.tc-n, .tc-gn'), np = t.matches('.tc-np input'); if (!nm && !np) return false; if (ev.key === 'Enter') { ev.preventDefault(); if (np) { const v = one(t.value); t._done = 1; if (v) addPage(v); } else t.blur(); return true; } if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); if (np) t.value = ''; t.blur(); $('.dx', H.V.root).focus({ preventScroll: true }); return true; } return true; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return false; const c = t.closest && t.closest('.tc-c'); if ((ev.key === 'Enter' || ev.key === ' ') && c) { ev.preventDefault(); go(c.dataset.e); return true; } if (ev.key === 'Delete' && c) { ev.preventDefault(); H.del(c.dataset.e); return true; }
    if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && $('.tc-c', H.V.root)) { ev.preventDefault(); const L = $$('.tc-c', H.V.root), i = L.indexOf(c), n = L[Math.max(0, Math.min(L.length - 1, i < 0 ? 0 : i + (ev.key === 'ArrowDown' ? 1 : -1)))]; if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); } return true; } return false;
  }

  /* ---------- 메뉴 ---------- */
  const cut = s => (s.length > 24 ? s.slice(0, 24).trim() + '…' : s);
  async function cardMenu(id, x, y) {
    const e = H.body().ents.find(k => k.id === id); if (!e) return; const V = H.V, P = pages(V.sc), L = locate(P, id), T = H.T(), gn = (p, g, k) => g.n || (p.g.length > 1 ? `이름 없는 그룹 ${k + 1}` : '그냥 이 장에'), n = P.reduce((k, p) => k + p.g.length, 0);
    const v = await U.menu([{ header: cut(nameOf(e)) }, { id: 'open', label: '펼치기', icon: 'bookw' }, { id: 'ren', label: '이름 바꾸기', icon: 'edit' }, { id: 'tg', label: '태그…', svg: 'tag', hint: BView.tgOf(e).length ? '#' + BView.tgOf(e)[0] : '' }, { id: 'st', label: e.st ? '별표 떼기' : '별표', icon: 'star' }, 'sep', ...(n > 1 ? [{ id: 'to', label: '다른 그룹으로', icon: 'fwd', kids: P.flatMap((p, i) => [{ header: p.n || '이름 없는 장' }, ...p.g.map((g, k) => ({ id: `g:${i}:${k}`, label: gn(p, g, k), on: !!L && L.g === g }))]) }] : []), { id: 'ng', label: '새 그룹으로', icon: 'plus' }, { id: 'np', label: '새 장으로', icon: 'plus' }, { id: 'up', label: '앞으로', icon: 'up', dim: !L || L.k <= 0 }, { id: 'dn', label: '뒤로', icon: 'down', dim: !L || L.k >= L.g.e.length - 1 },
      ...(isSt() ? ['sep', { id: 's', label: '단계 바꾸기', ihtml: BView.sIc(H.stOf(e)), hint: H.stName(e), kids: H.ST.map(([k, m]) => ({ id: 's:' + k, label: m, ihtml: BView.sIc(k), on: k === H.stOf(e) })) }] : []), 'sep', { id: 'del', label: '지우기', icon: 'trash', danger: true }], x, y);
    if (!v || !H.V || H.V.vw !== 'toc') return; if (v === 'open') go(id); else if (v === 'del') H.del(id); else if (v.startsWith('s:')) H.setSt(id, v.slice(2)); else if (v === 'st') { if (e.st) delete e.st; else e.st = 1; H.touch(e); paint(); } else if (v === 'np') addPage('', [id]); else if (v === 'ng') { const i = L ? L.i : V.tp; solid(i, p => addGroup(p.id, [id])); }
    else if (v === 'tg') { const c = $(`.tc-c[data-e="${CSS.escape(id)}"] > b`, V.root); if (c) BView.askTag(id, c); } else if (v === 'ren') { const n1 = await U.prompt(`${T.ent} 이름`, '이름', one(e.h)); if (n1 != null && H.V && one(n1) !== one(e.h)) { e.h = one(n1).slice(0, 120); H.touch(e); paint(); } }
    else if (v === 'up' || v === 'dn') edit(Q => { const q = locate(Q, id), g = q && q.g, vis = L.g.e, o = vis[L.k + (v === 'up' ? -1 : 1)]; if (!g || !o) return false; g.e.splice(q.k, 1); g.e.splice(g.e.indexOf(o) + (v === 'up' ? 0 : 1), 0, id); }); else if (v.startsWith('g:')) { const [, i, k] = v.split(':'); edit(Q => { const g = Q[+i] && Q[+i].g[+k]; if (!g) return false; pull(Q, id); g.e.push(id); }); }
  }
  async function groupMenu(gid, r) {
    const V = H.V, P = pages(V.sc), i = P.findIndex(p => p.g.some(g => g.id === gid)), p = P[i], k = p ? p.g.findIndex(g => g.id === gid) : -1; if (k < 0) return; const g = p.g[k], v = await U.menu([{ header: g.n || '이름 없는 그룹' }, { id: 'ren', label: '이름 바꾸기', icon: 'edit' }, { id: 'up', label: '위로', icon: 'up', dim: k <= 0 }, { id: 'dn', label: '아래로', icon: 'down', dim: k >= p.g.length - 1 }, { id: 'to', label: '다른 장으로', icon: 'fwd', kids: [...P.map((x, j) => ({ id: 'p:' + j, label: x.n || '이름 없는 장', on: j === i })), 'sep', { id: 'p:+', label: '새 장', icon: 'plus' }] }, 'sep', { id: 'off', label: '그룹 풀기', icon: 'ungroup', hint: '안의 것은 그대로', dim: p.g.length < 2 && !g.n }], Math.max(8, (r.right || r.left) - 190), (r.bottom || r.top) + 4);
    if (!v || !H.V || H.V.vw !== 'toc') return; if (v === 'ren') { const x = $$('.tc-gn', V.root).find(y => y.dataset.gn === gid); if (x) { x.closest('.tc-g').classList.add('nw'); x.focus({ preventScroll: true }); } return; }
    if (v === 'p:+') { let at1 = 0, id = uid(); edit(Q => { const [m] = Q[i].g.splice(k, 1); Q.push({ id, n: m.n, g: [Object.assign(m, { n: '' })] }); at1 = Q.length - 1; }, { still: true }); showPage(at1, `.tc-n[data-pn="${id}"]`); return; }
    edit(Q => { const G = Q[i].g; if (v === 'up' || v === 'dn') { const [m] = G.splice(k, 1); G.splice(k + (v === 'up' ? -1 : 1), 0, m); } else if (v === 'off') { const [m] = G.splice(k, 1); if (!G.length) G.push({ id: uid(), n: '', e: m.e }); else if (!G[Math.max(0, k - 1)].n || k > 0) G[Math.max(0, k - 1)].e.push(...m.e); else G.unshift({ id: uid(), n: '', e: m.e }); } else { const j = +v.slice(2); if (j === i || !Q[j]) return false; const [m] = G.splice(k, 1); if (Q[j].g.length === 1 && !Q[j].g[0].n && !Q[j].g[0].e.length) Q[j].g = []; Q[j].g.push(m); } });
  }
  async function pageMenu(pid, r) {
    const V = H.V, P = pages(V.sc), i = P.findIndex(p => p.id === pid), p = P[i]; if (!p) return; const n = P.length, own1 = !!(H.body().tc || {})[V.sc], v = await U.menu([{ header: p.n || '이름 없는 장' }, { cols: 4, grid: SIZE.map(([k, t, c]) => ({ id: 'z:' + k, label: t, ihtml: `<svg viewBox="0 0 24 20" aria-hidden="true"${szOf(p) === k ? ' class="on"' : ''}>${k === 'r' ? '<path d="M3 4.5h18M3 10h18M3 15.5h18"/>' : k === 'l' ? '<rect x="3" y="3" width="18" height="14" rx="1.6"/>' : k === 'm' ? '<rect x="3" y="4" width="8" height="12" rx="1.4"/><rect x="13" y="4" width="8" height="12" rx="1.4"/>' : [3, 9.4, 15.8].map(q => `<rect x="${q}" y="5.5" width="5.2" height="9" rx="1.1"/>`).join('')}</svg>` })) }, 'sep', { id: 'ren', label: '이름 바꾸기', icon: 'edit' }, { id: 'ag', label: '그룹 더하기', icon: 'plus' }, { id: 'up', label: '앞으로', icon: 'up', dim: i <= 0 }, { id: 'dn', label: '뒤로', icon: 'down', dim: i >= n - 1 }, 'sep', n > 1 ? { id: 'del', label: '이 장 지우기', icon: 'trash', danger: true, hint: (t => `안의 것은 ‘${t}’${ro(t)}`)((P[i ? i - 1 : 1].n || '옆 장').slice(0, 8)) } : { id: 'zero', label: '처음처럼 저절로 묶기', icon: 'restore', dim: !own1 }, 'sep', { id: 'tt', label: '아래 탭', icon: 'cols', hint: hov() ? '올릴 때만' : '늘 보임', kids: [{ id: 'tt:on', label: '늘 보이기', on: !hov() }, { id: 'tt:hover', label: '마우스를 올릴 때만', on: hov() }] }], Math.max(8, (r.right || r.left) - 220), (r.bottom || r.top) + 4);
    if (!v || !H.V || H.V.vw !== 'toc') return; if (v.startsWith('tt:')) { setHov(v === 'tt:hover'); return; } if (v === 'ren') { showPage(i, `.tc-n[data-pn="${pid}"]`); return; } if (v === 'ag') { solid(i, q => { showPage(i); addGroup(q.id); }); return; }
    if (v === 'zero') { const u = edit(Q => { Q.length = 0; }); if (u) U.toast('처음처럼 저절로 묶었어요', 5000, u); return; }
    if (v.startsWith('z:')) { edit(Q => { if (v === 'z:m') delete Q[i].z; else Q[i].z = v.slice(2); }); return; } if (v === 'del') { const j = i ? i - 1 : 1, nm = p.n || '이름 없는 장', to = P[j].n || '옆 장', u = edit(Q => { const [m] = Q.splice(i, 1), q = Q[i ? i - 1 : 0]; m.g.forEach(g => { if (g.e.length || g.n) q.g.push(g); }); }); if (u) U.toast(`‘${nm}’ 장을 지웠어요 — 안의 것은 ‘${to}’${ro(to)} 옮겼어요`, 6000, u); return; }
    edit(Q => { const [m] = Q.splice(i, 1), j = i + (v === 'up' ? -1 : 1); Q.splice(j, 0, m); V.tp = j - j % 2; });
  }
  const ro = w => { const c = String(w).charCodeAt(String(w).length - 1); if (!(c >= 0xAC00 && c <= 0xD7A3)) return '로'; const j = (c - 0xAC00) % 28; return j === 0 || j === 8 ? '로' : '으로'; };

  /* ---------- 끌기 — 카드(그룹 · 장의 탭 · 새 장 · 단계의 귀로) · 그룹(그룹 사이 · 탭으로) · 탭(차례) ----------
     사이트의 끌기 문법 — 손을 따라오는 이름표 + 포인트 색 표시. 놓기 전까지 아무것도 움직이지 않음. 안 보이는 장의 탭 위에 잠깐 머물면 그 장이 펴짐 */
  function drag(ev, kind, x) {
    const V = H.V, x0 = ev.clientX, y0 = ev.clientY, id = kind === 'c' ? x.dataset.e : '', g0 = kind === 'g' ? x.closest('.tc-g') : null, gi = g0 ? at(g0) : null, fi = kind === 'f' ? +x.dataset.fl : -1; let on = false, ghost = null, mark = el('<i class="tc-mk" aria-hidden="true"></i>'), to = null, over = null, hov = 0, hi = -1, sc = 0, last = null;
    const label = kind === 'c' ? nameOf(H.body().ents.find(e => e.id === id) || {}) : kind === 'g' ? one(($('.tc-gn', g0) || {}).textContent) || '그룹' : one($('span', x).textContent), lit = o => { if (over === o) return; if (over) over.classList.remove('over'); over = o; if (o) o.classList.add('over'); };
    const line = (box, r) => { document.body.appendChild(mark); mark.className = 'tc-mk ' + r.k; mark.style.cssText = `left:${r.x}px;top:${r.y}px;${r.k === 'v' ? `height:${r.h}px` : `width:${r.w}px`}`; };
    const seek = e => {
      const t = document.elementFromPoint(e.clientX, e.clientY), q = c => (t && t.closest ? t.closest(c) : null), f = q('[data-fl]'), pg = q('.dx-pg.tc'); to = null; let o = null, keep = false; if (!f || +f.dataset.fl !== hi) { clearTimeout(hov); hi = -1; }
      if (kind === 'f') { const L = $$('.tc-fl [data-fl]:not(.add)', V.root); let j = L.findIndex(k => { const r = k.getBoundingClientRect(); return e.clientX < r.left + r.width / 2; }); if (j < 0) j = L.length; const r = (L[j] || L[L.length - 1]).getBoundingClientRect(); line(null, { k: 'v', x: Math.round(L[j] ? r.left - 3 : r.right + 1), y: r.top + 3, h: r.height - 6 }); keep = true; to = { at: j }; if (j === fi || j === fi + 1) to = null; }
      else {
        const tb = kind === 'c' && isSt() ? q('.dx-tabs button[data-dst]') : null; if (tb && tb.dataset.dst !== H.stOf(H.body().ents.find(k => k.id === id) || {})) { o = tb; to = { st: tb.dataset.dst }; }
        else if (f) { o = f; to = { page: f.dataset.fl }; if (f.dataset.fl !== '+' && hi !== +f.dataset.fl && !f.classList.contains('on')) { hi = +f.dataset.fl; hov = setTimeout(() => { if (on && H.V === V) { V.tp = hi - hi % 2; paint(); if (last) seek(last); } }, 480); } }
        else if (q('.tc-np')) { o = q('.tc-np'); to = { page: '+' }; } else if (kind === 'c' && q('[data-ag]')) { o = q('[data-ag]'); to = { ng: V.tp + (pg.classList.contains('r') ? 1 : 0) }; }
        else if (pg) { const pi = V.tp + (pg.classList.contains('r') ? 1 : 0), G = $$('.tc-g', pg); if (kind === 'g') { let j = G.findIndex(k => { const r = k.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; }); if (j < 0) j = G.length; const r = (G[j] || G[G.length - 1]).getBoundingClientRect(), bx = pg.getBoundingClientRect(); line(null, { k: 'h', x: r.left, y: Math.max(bx.top + 4, Math.round(G[j] ? r.top - 5 : r.bottom + 4)), w: r.width }); keep = true; to = { page: String(pi), g: j }; if (pi === gi[0] && (j === gi[1] || j === gi[1] + 1)) to = null; }
          else { let g = q('.tc-g'); if (!g) g = G.reduce((a, k) => { const r = k.getBoundingClientRect(), d = Math.max(r.top - e.clientY, e.clientY - r.bottom, 0); return !a || d < a.d ? { k, d } : a; }, null), g = g && g.k; if (g) { const C = $$('.tc-c', g).filter(k => k.dataset.e !== id), row = g.querySelector('.z-r'), hit = C.find(k => { const r = k.getBoundingClientRect(); return row ? e.clientY < r.top + r.height / 2 : e.clientY < r.top || (e.clientY < r.bottom && e.clientX < r.left + r.width / 2); }), z = hit || C[C.length - 1]; if (z) { const r = z.getBoundingClientRect(); line(null, row ? { k: 'h', x: r.left, y: Math.round(hit ? r.top - 1 : r.bottom), w: r.width } : { k: 'v', x: Math.round(hit ? r.left - 11 : r.right + 8), y: r.top, h: r.height }); keep = true; } else o = $('.tc-0', g) ? g : $('.tc-cs', g) || g; to = { page: String(pi), gi: G.indexOf(g), before: hit ? hit.dataset.e : '' }; } } }
      } if (!keep) mark.remove(); lit(o);
    };
    const move = e => { if (!on) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 5) return; on = true; const a = document.activeElement; if (a && a.blur && H.V.root.contains(a)) a.blur(); ghost = el(`<div class="zb-ghost">${kind === 'c' ? ic('bookw') : ic('grip')}<span>${esc(cut(label))}</span></div>`); document.body.appendChild(ghost); document.body.classList.add('vb-dragging'); (g0 || x).classList.add('src'); }
      last = { clientX: e.clientX, clientY: e.clientY }; ghost.style.transform = `translate(${Math.round(e.clientX + 12)}px,${Math.round(e.clientY - 14)}px)`; const pg = (document.elementFromPoint(e.clientX, e.clientY) || document.body).closest('.dx-pg.tc'); clearInterval(sc); if (pg) { const r = pg.getBoundingClientRect(), v = e.clientY > r.bottom - 44 ? 9 : e.clientY < r.top + 40 ? -9 : 0; if (v) sc = setInterval(() => { pg.scrollTop += v; }, 16); } seek(e); };
    const stop = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', esc0, true); clearTimeout(hov); clearInterval(sc); mark.remove(); lit(null); if (ghost) ghost.remove(); document.body.classList.remove('vb-dragging'); $$('.src', V.root).forEach(k => k.classList.remove('src')); };
    const esc0 = e => { if (e.key !== 'Escape' || !on) return; e.preventDefault(); e.stopImmediatePropagation(); to = null; on = false; stop(); }, up = () => { const d = to, was = on; stop(); if (!was) return; click0 = Date.now(); if (!d || !H.V) return; drop(d); };
    const drop = d => {
      if (kind === 'f') { edit(P => { const [m] = P.splice(fi, 1), j = d.at > fi ? d.at - 1 : d.at; P.splice(j, 0, m); V.tp = j - j % 2; }); return; } if (d.st) { H.setSt(id, d.st); return; }
      if (kind === 'g') { if (d.page === '+') { let k = 0, nid = uid(); edit(P => { const [m] = P[gi[0]].g.splice(gi[1], 1); P.push({ id: nid, n: m.n, g: [Object.assign(m, { n: '' })] }); k = P.length - 1; }, { still: true }); showPage(k); return; } edit(P => { const a = P[gi[0]], b = P[+d.page]; if (!a || !b) return false; const [m] = a.g.splice(gi[1], 1); if (b !== a && b.g.length === 1 && !b.g[0].n && !b.g[0].e.length) b.g = []; let j = d.g == null ? b.g.length : d.g; if (a === b && j > gi[1]) j--; b.g.splice(j, 0, m); }); return; }
      if (d.ng != null) { solid(d.ng, p => addGroup(p.id, [id])); return; } if (d.page === '+') { addPage('', [id]); return; }
      const u = edit(P => { const p = P[+d.page]; if (!p) return false; let g = d.gi == null ? p.g.find(x => !x.n) : p.g[d.gi]; if (!g && d.gi == null) p.g.unshift(g = { id: uid(), n: '', e: [] }); if (!g) return false; const L = locate(P, id); if (L && L.g === g && (d.before === id || (d.before ? g.e[L.k + 1] === d.before : L.k === g.e.length - 1)) && d.gi != null) return false; pull(P, id); const j = d.before ? g.e.indexOf(d.before) : -1; g.e.splice(j < 0 ? g.e.length : j, 0, id); }); if (u && d.gi == null) hit(+d.page);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', esc0, true);
  }
  const hit = i => { const x = H.V && $(`.tc-fl [data-fl="${i}"]`, H.V.root); if (x) { x.classList.add('hit'); setTimeout(() => x.classList.remove('hit'), 1500); } };   // 어느 장으로 갔는지 — 그 탭이 잠깐 켜짐
  let click0 = 0;
  function wire(root, host) {
    H = host;
    root.addEventListener('pointerdown', ev => { if (!H.V || H.V.vw !== 'toc' || ev.button || ev.pointerType === 'touch' || !ev.target.closest) return; const t = ev.target, c = t.closest('.tc-c'), g = t.closest('[data-gd]'), f = t.closest('[data-fl]:not(.add)'); if (c) drag(ev, 'c', c); else if (g) { ev.preventDefault(); drag(ev, 'g', g); } else if (f) drag(ev, 'f', f); });
    root.addEventListener('click', ev => { if (Date.now() - click0 < 60 && H.V && H.V.vw === 'toc') { ev.preventDefault(); ev.stopImmediatePropagation(); } }, true);   // 끌어 놓은 손이 누른 것으로 세어지지 않게
    root.addEventListener('focusin', ev => { const t = ev.target; if (t.matches && t.matches('.tc-gn')) t.closest('.tc-g').classList.add('nw'); });
    root.addEventListener('focusout', ev => { const t = ev.target; if (!H.V || H.V.vw !== 'toc' || H.V.busy || !t.matches || !t.isConnected) return; if (t.matches('.tc-n, .tc-gn')) { if (t.matches('.tc-gn')) t.closest('.tc-g').classList.remove('nw'); rename(t); } else if (t.matches('.tc-np input') && !t._done && one(t.value)) { const v = one(t.value); setTimeout(() => { if (H.V && H.V.vw === 'toc') addPage(v); }, 0); } });
    root.addEventListener('paste', ev => { const t = ev.target; if (!t.matches || !t.matches('.tc-n, .tc-gn')) return; ev.preventDefault(); document.execCommand('insertText', false, one(ev.clipboardData.getData('text/plain')).slice(0, NM)); });
    const menuAt = ev => { if (!H.V || H.V.vw !== 'toc' || !ev.target.closest) return false; const t = ev.target, r = { left: ev.clientX, right: ev.clientX + 190, top: ev.clientY, bottom: ev.clientY - 2 }, c = t.closest('.tc-c'), f = t.closest('[data-fl]:not(.add)'), g = t.closest('.tc-g > h3'), h = t.closest('.tc-h'); if (c) cardMenu(c.dataset.e, ev.clientX, ev.clientY); else if (f) { const p = pages(H.V.sc)[+f.dataset.fl]; if (p) pageMenu(p.id, r); } else if (g) groupMenu(g.parentElement.dataset.g, r); else if (h) { const p = $('[data-pm]', h); if (p) pageMenu(p.dataset.pm, r); } else return false; return true; };
    root.addEventListener('contextmenu', ev => { if (menuAt(ev)) { ev.preventDefault(); ev.stopPropagation(); } }); $$('.dx-pg, .tc-fl', root).forEach(p => U.longPress(p, ev => { if (ev.target.closest && ev.target.closest('input, [contenteditable]')) return false; return menuAt(ev); }));
  }
  return { host: h => { const was = H; H = h; return was; }, clean, pages, paint, flaps, open, back, turn, key, click, wire, scName, hov, setHov };
})();
