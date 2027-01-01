/* ============================================================
   js/leaf.js · 그룹과 쪽(v12) — 책의 오른쪽 탭은 그룹(주제), 쪽은 책 아래에서 번호로 넘김. 한 주제가 여러 쪽으로 된 진짜 책처럼
     작가 2027-01-02 — 원문은 설계서 ‘책 다듬기 차례’의 ‘그룹과 쪽(v12)’.
   오른쪽 탭(mode):
     · g     사전 · 인물 잡지 · 잡지 · 백지 책 — 목차의 그룹(toc.js). 누르면 그 그룹의 첫 쪽 · 끌면 차례 · 우클릭하면 이름 · 풀기 … · 맨 아래 ＋ = 새 그룹
     · abc   사전 · 인물 잡지에서 그룹이 하나도 없거나 ‘ㄱ~ㅎ로 보기’를 골랐을 때(책 본문의 xi: 'abc' | 'g')
     · state 퀘스트 · 구상 노트 — 단계가 곧 그룹(전과 같음)
   쪽 번호 줄(strip) — 한 장이 번호 하나:
     · 펼쳐 읽는 중(g · abc): 지금 그룹의 쪽들. 오른쪽 쪽이 여럿인 것은 번호가 붙어 있음. ＋ = 이 그룹의 끝에 새 쪽
     · 단계가 있는 책 · 목록과 적어 둠의 오른쪽에 편 상세: 그 하나의 쪽들(1 = 첫 쪽, 2부터 = 뒤에 붙인 쪽). ＋ = 뒤에 한 쪽 더
     손을 올리면 그 쪽이 작게 비치고, 끌면 차례가 바뀌고(오른쪽 탭에 놓으면 그 그룹으로), 우클릭하면 그 쪽의 일.
   어디에 저장하는지는 주인(H = book.js BH)이 앎.
   ============================================================ */
const Leaf = (() => {
  const { $, $$, el, esc } = U, ic = k => Icons.ui(k, 'ic'), one = s => String(s || '').replace(/\s+/g, ' ').trim(), fmt = n => Number(n || 0).toLocaleString('ko-KR'), nip = (s, n) => (s.length > n ? s.slice(0, n).trim() + '…' : s);
  const jong = w => { const t = String(w), c = t.charCodeAt(t.length - 1); return c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : { 0: 21, 1: 8, 3: 16, 6: 1, 7: 8, 8: 8 }[t.slice(-1)] || 0; }, eul = w => (jong(w) ? '을' : '를'), ro = w => { const j = jong(w); return j === 0 || j === 8 ? '로' : '으로'; }, eun = w => (jong(w) ? '은' : '는');
  let H = null; const st = () => H.T().ix === 'state';

  function mode() { const t = H.T(); if (t.ix === 'state') return 'state'; if (t.ix === 'abc') { const x = H.body().xi; if (x === 'abc' || (x !== 'g' && !Toc.named())) return 'abc'; } return 'g'; }
  const seq = () => (mode() === 'g' ? Toc.groups().flatMap(g => g.L) : H.order());   // 읽는 차례 — 그룹을 차례로 이은 것
  const gOf = id => Toc.groups().find(g => g.L.some(e => e.id === id)) || null, here = () => { if (!H.V || mode() !== 'g') return null; const g = gOf(H.V.eid); return g ? { i: g.i, j: g.j } : null; };
  const nm = e => H.nm(e) || `이름 없는 ${H.T().ent}`;

  /* ---------- 쪽 번호 ---------- */
  const solo = () => st() || H.dt;
  function set(c) { if (mode() === 'abc') { const k = one(c.e.h) ? H.cho(c.e.h) : ''; return { L: c.O.filter(x => (one(x.h) ? H.cho(x.h) : '') === k), t: k === 'A' ? 'A–Z · 숫자' : k }; } const g = gOf(c.e.id); return g || { L: [c.e], t: '' }; }
  function leaves(c) {   // [{ e, i 몇째 오른쪽 쪽(-1 = 첫 쪽), on }]
    const e = c.e, R = []; if (!e) return R; const d = H.dt;
    if (solo()) { R.push({ e, i: -1, on: d ? !H.dr : true }); e.its.forEach((x, i) => R.push({ e, i, on: d ? H.dr && x.id === H.V.iid : i === c.ii })); return R; }
    set(c).L.forEach(x => { const n = Math.max(1, x.its.length); for (let i = 0; i < n; i++) R.push({ e: x, i: x.its.length ? i : -1, on: x === e && (n < 2 || i === c.ii), jl: i > 0, jr: i < n - 1 }); }); return R;
  }
  function windowOf(n, at, w) { if (n <= w) return Array.from({ length: n }, (x, i) => i); const k = w - 4, a = Math.max(1, Math.min(at - (k >> 1), n - 1 - k)), R = [0]; if (a > 1) R.push(-1); for (let i = a; i < a + k; i++) R.push(i); if (a + k < n - 1) R.push(-2); R.push(n - 1); return R; }
  const tip = x => (x.i < 0 || (!solo() && x.e.its.length < 2) ? nm(x.e) : solo() ? H.itLine(x.e.its[x.i]).replace('(한 줄 없음)', '') || '이름 없는 쪽' : `${nm(x.e)} ${x.i + 1}`);
  let LV = [];   // 지금 그려 둔 번호들
  function strip(c, o = {}) {
    const R = LV = leaves(c), n = R.length, at = R.reduce((k, x, i) => (x.on ? i : k), 0); if (!n) return ''; const s = solo(), T = H.T();
    const B = i => { const x = R[i]; return `<button type="button" class="pgn${x.on ? ' on' : ''}${x.jl ? ' jl' : ''}${x.jr ? ' jr' : ''}" data-lf="${i}"${x.on ? ' aria-current="page"' : ''} aria-label="${i + 1}쪽 — ${esc(tip(x))}">${i + 1}</button>`; };
    return `<div class="pgns${s ? ' solo' : ''}" role="group" aria-label="쪽"><button type="button" class="pgn-n" data-lfm title="쪽 고르기"><b>${at + 1}</b> / ${fmt(n)}</button>${windowOf(n, at, o.w || 13).map(i => (i < 0 ? '<button type="button" class="pgn-m" data-lfm title="쪽 고르기" aria-label="쪽 고르기">…</button>' : B(i))).join('')}<button type="button" class="pgn add" data-lfa title="${s ? '뒤에 한 쪽 더' : `새 ${esc(T.ent)} — 이 그룹의 끝에`}" aria-label="새 쪽">${ic('plus')}</button></div>`;
  }
  const go = x => { if (!x) return; unpeek(); if (H.dt) { H.leafD(x.e, x.i); return; } H.open(x.e.id, x.i >= 0 && x.e.its[x.i] ? x.e.its[x.i].id : null); };
  const add = () => { if (solo()) { if (H.dt) H.growD(); else H.addIt(); } else H.add({}, here()); };
  async function pick(btn) {   // 쪽이 많을 때 — 이름으로 고르기
    const r = btn.getBoundingClientRect(), R = LV.slice(), v = await U.menu([{ header: `${solo() ? nip(nm(R[0].e), 20) : set(H.cur()).t || H.name()} — ${fmt(R.length)}쪽` }, ...R.slice(0, 300).map((x, i) => ({ id: 'l' + i, label: nip(tip(x), 30), ihtml: `<i class="pgn-k">${i + 1}</i>`, on: x.on })), 'sep', { id: 'add', label: solo() ? '뒤에 한 쪽 더' : '새 쪽', icon: 'plus' }], Math.max(8, r.left + r.width / 2 - 110), r.top - 12); if (!v || !H.V) return; if (v === 'add') add(); else go(R[+v.slice(1)]);
  }
  async function leafMenu(i, x, y) {
    const q = LV[i], V = H.V, wid = V.wid; if (!q) return; unpeek(); const e = q.e, it = q.i >= 0 ? e.its[q.i] : null, T = H.T(), s = solo(), g = mode() === 'g' && !s, G = g ? Toc.groups() : [], me = g ? G.find(k => k.L.includes(e)) : null, k = me ? me.L.indexOf(e) : -1, two = e.its.length > 1;
    const I = s ? [...(it ? [{ id: 'up', label: '앞으로', icon: 'back', dim: q.i <= 0 }, { id: 'dn', label: '뒤로', icon: 'fwd', dim: q.i >= e.its.length - 1 }, 'sep'] : []), { id: 'add', label: '뒤에 한 쪽 더', icon: 'plus' }, 'sep', it ? { id: 'delR', label: '이 쪽 지우기', icon: 'trash', danger: true } : { id: 'delL', label: '첫 쪽을 백지로', icon: 'trash', danger: true }]
      : [...(g ? [{ id: 'up', label: '앞으로', icon: 'back', dim: k <= 0 }, { id: 'dn', label: '뒤로', icon: 'fwd', dim: k >= me.L.length - 1 }, { id: 'to', label: '다른 그룹으로', icon: 'layers', kids: [...G.map((h, n) => ({ id: 'g:' + n, label: h.t, hint: h.L.length ? fmt(h.L.length) : '', on: h === me })), 'sep', { id: 'g:+', label: '새 그룹', icon: 'plus' }] }, 'sep'] : []), { id: 'af', label: '이 뒤에 새 쪽', icon: 'plus', dim: !g }, { id: 'more', label: '오른쪽 쪽 하나 더', icon: 'paper', hint: '같은 왼쪽 쪽에' }, 'sep', ...(two && it ? [{ id: 'delR', label: '이 오른쪽 쪽만 지우기', icon: 'trash', danger: true }] : []), { id: 'del', label: two ? `‘${nip(nm(e), 12)}’ ${e.its.length}쪽 모두 지우기` : '이 쪽 지우기', icon: 'trash', danger: true }];
    const v = await U.menu([{ header: `${i + 1}쪽 — ${nip(tip(q), 22)}` }, ...(q.on && (!H.dt || s) ? [] : [{ id: 'go', label: '펼치기', icon: 'bookw' }, 'sep']), ...I], x, y); if (!v || !H.V || H.V.wid !== wid || !H.body().ents.includes(e)) return;
    if (v === 'go') go(q); else if (v === 'add') { if (!s || H.V.eid === e.id) add(); } else if (v === 'del') H.del(e.id); else if (v === 'delL') H.tear(e.id, it ? it.id : null, 'L'); else if (v === 'delR') H.tear(e.id, it.id, 'R'); else if (v === 'more') { H.open(e.id, it ? it.id : null); H.addIt(); } else if (v === 'af') H.add({ after: e.id }, { i: me.i, j: me.j });
    else if (v === 'g:+') newGroup([e.id], me); else if (v.startsWith('g:')) { const t = G[+v.slice(2)]; if (t && t !== me) say(Toc.putE([e.id], t.i, t.j), `‘${nip(nm(e), 14)}’${eul(nip(nm(e), 14))} ‘${t.t}’${ro(t.t)} 옮겼어요`, t.t); }
    else if (s) H.moveIt(e.id, it.id, v === 'up' ? -1 : 1); else { const o = me.L[k + (v === 'up' ? -1 : 2)]; Toc.putE([e.id], me.i, me.j, v === 'up' ? me.L[k - 1].id : o ? o.id : ''); }
  }
  const say = (u, tx, hit) => { if (!u) return; U.toast(tx, 5200, u); if (hit) flash(hit); }, flash = t => { const b = H.V && $$('.dx-tabs .gt', H.V.root).find(x => x.dataset.t === t); if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 1500); } };

  /* ---------- 손을 올리면 그 쪽이 작게 ---------- */
  let pk = null, pt = 0; const unpeek = () => { clearTimeout(pt); if (pk) { pk.remove(); pk = null; } };
  function peek(b) {
    const x = LV[+b.dataset.lf]; if (!x || !H.V || document.body.classList.contains('vb-dragging')) return; const had = pk; if (pk) pk.remove(); const s = solo(), o = { name: H.name() }, L = { s: 'L', o: x.e, raw: 1 }, it = x.i >= 0 ? x.e.its[x.i] : null, R = it ? { s: 'R', o: it, e: x.e, raw: 1 } : null;
    pk = el(`<div class="pgn-pk${s ? ' one' : ''}${had ? '' : ' in'}" aria-hidden="true"><div class="tc-s">${s ? H.thumb(R || L, o) : H.thumb(L, o) + (R ? H.thumb(R, o) : '<i class="bl"></i>')}</div><b>${esc(nip(tip(x), 26))}</b></div>`); document.body.appendChild(pk); H.shots(pk); const r = b.getBoundingClientRect(), w = pk.offsetWidth; pk.style.left = Math.round(Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))) + 'px'; pk.style.top = Math.round(r.top - pk.offsetHeight - 10) + 'px';
  }

  /* ---------- 오른쪽 탭 — 그룹 ---------- */
  const lat = t => /^[\x20-\x7e]+$/.test(t);
  function tabs(c) {
    const V = H.V, G = Toc.groups(), me = c.e && V.vw !== 'list' ? gOf(c.e.id) : null, toc = V.vw === 'toc'; let pi = 0;
    return G.map((g, x) => { const on = toc ? (me ? g.i === me.i && g.j === me.j : g.i === V.tp) : !!me && g.i === me.i && g.j === me.j, cb = x && g.i !== pi; pi = g.i; return `<button type="button" class="gt${on ? ' on' : ''}${cb ? ' cb' : ''}${g.L.length ? '' : ' mt'}${g.n ? '' : ' nn'}" data-gt="${x}" data-t="${esc(g.t)}" title="${esc(g.t)}${g.L.length ? ` — ${fmt(g.L.length)}` : ' — 아직 비어 있어요'}"><b${lat(g.t) ? ' class="la"' : ''}>${esc(nip(g.t, lat(g.t) ? 14 : 8))}</b></button>`; }).join('') + `<button type="button" class="gt add" data-gadd title="새 그룹" aria-label="새 그룹">${ic('plus')}</button>`;
  }
  const at = x => { const G = Toc.groups(), i = +x.dataset.gt, t = x.dataset.t; if (G[i] && G[i].t === t) return i; const k = G.findIndex(g => g.t === t); return k >= 0 ? k : G.length === $$('.gt:not(.add)', x.parentElement).length ? i : -1; };   // 그려 둔 탭 → 지금의 몇째 그룹(쓰던 갈래 · 이름이 막 바뀌어 차례가 달라졌어도 눌렀던 그 그룹)
  function open(x) {   // 탭을 누름 — 그 그룹의 첫 쪽. 목차를 보는 중이면 목차의 그 그룹으로
    const g = Toc.groups()[x]; if (!g) return; if (H.V.vw === 'toc') { Toc.reveal(g.i, g.j); return; } if (g.L[0]) { H.open(g.L[0].id); return; } const wid = H.V.wid; U.toast(`‘${g.t}’${eun(g.t)} 아직 비어 있어요`, 5000, { label: '첫 쪽 만들기', fn: () => { if (H.V && H.V.wid === wid) H.add({}, { i: g.i, j: g.j }); } });
  }
  async function newGroup(ids, at) { const wid = H.V.wid, n = await U.prompt('새 그룹', '이름', ''); if (n == null || !one(n) || !H.V || H.V.wid !== wid) return; const t = one(n).slice(0, 24); if (Toc.groups().some(g => g.n === t)) { U.toast(`‘${t}’${eun(t)} 이미 있어요`, 2800); return; } H.commit(); const o = { from: H.V.eid }, id = Toc.newG(t, ids || [], at, o); if (!ids) { const g = Toc.groups().find(x => x.id === id || x.n === t), e = g && H.add({}, { i: g.i, j: g.j }); if (e) o.born = e.id; } else H.all(); flash(t); }
  async function renGroup(x) { const g = Toc.groups()[x], wid = H.V.wid; if (!g) return; const n = await U.prompt('그룹 이름', '이름', g.n); if (n == null || !H.V || H.V.wid !== wid || one(n) === g.n) return; if (!one(n) && !g.n) return; H.commit(); const t = one(n).slice(0, 24), u = Toc.renG(g.i, g.j, t); say(u, t ? (g.k && g.L.length ? `‘${t}’${ro(t)} 바꿨어요 — 안의 ${H.T().ent}도 함께` : `‘${t}’${ro(t)} 바꿨어요`) : '그룹 이름을 지웠어요', t); }
  async function tabMenu(x, px, py) {   // 그룹 탭의 우클릭 — 그룹의 일, 그 아래에 안의 쪽 여덟까지(저마다 펼치기 · 맨 앞으로 · 지우기)
    const G = Toc.groups(), g = G[x], V = H.V, wid = V.wid, T = H.T(); if (!g) return; const L = g.L.slice(0, 8), acts = (e, k) => [{ id: `e${k}|open`, label: '펼치기', icon: 'bookw' }, { id: `e${k}|to`, label: '맨 앞으로', icon: 'up', dim: k === 0 }, 'sep', ...H.tearItems(e, `e${k}|x:`)];
    const v = await U.menu([{ header: g.t }, { id: 'ren', label: g.n ? '이름 바꾸기' : '이름 붙이기', icon: 'edit' }, { id: 'add', label: `여기에 새 ${T.ent}`, icon: 'paper' }, 'sep', { id: 'up', label: '위로', icon: 'up', dim: x <= 0 }, { id: 'dn', label: '아래로', icon: 'down', dim: x >= G.length - 1 }, { id: 'ng', label: '이 아래에 새 그룹', icon: 'plus' }, { id: 'free', label: '그룹 풀기', icon: 'ungroup', hint: '안의 것은 그대로', dim: G.length < 2 }, ...(T.ix === 'abc' ? ['sep', { id: 'abc', label: 'ㄱ~ㅎ로 보기', icon: 'lines' }] : []), ...(L.length ? ['sep', { header: `${T.ent} ${fmt(g.L.length)}` }] : []), ...L.map((e, k) => ({ id: 'e' + k, label: nip(nm(e), 24), on: V.eid === e.id && !V.vw, kids: acts(e, k) })), ...(g.L.length > 8 ? [{ id: 'all', label: '목차에서 모두 보기', icon: 'cols' }] : [])], px, py);
    if (!v || !H.V || H.V.wid !== wid) return; if (v === 'add') H.add({}, { i: g.i, j: g.j }); else if (v === 'ren') renGroup(x); else if (v === 'up') Toc.moveG(g.i, g.j, x - 1); else if (v === 'dn') Toc.moveG(g.i, g.j, x + 2); else if (v === 'ng') newGroup(null, g); else if (v === 'abc') H.setXi('abc'); else if (v === 'all') { if (V.vw !== 'toc') H.toToc(); Toc.reveal(g.i, g.j); } else if (v === 'free') { const t = G[x ? x - 1 : 1]; say(Toc.freeG(g.i, g.j), `‘${g.t}’ 그룹을 풀었어요 — 안의 것은 ‘${t.t}’${ro(t.t)} 갔어요`); }
    else if (/^e\d\|/.test(v)) { const [k, a] = v.split('|'), e = L[+k.slice(1)]; if (!e || !H.body().ents.includes(e)) return; if (a === 'open') H.open(e.id); else if (a === 'to') Toc.putE([e.id], g.i, g.j, g.L[0].id); else if (a.startsWith('x:')) H.tear(e.id, (e.its[0] || {}).id || null, a.slice(2)); }
  }

  /* ---------- 끌기 — 쪽 번호(차례 · 다른 그룹의 탭으로) · 그룹 탭(차례) ---------- */
  let click0 = 0;
  function rollT(e, again) {   // 탭이 넘칠 때 — 끄는 손이 탭의 끝에 가 있으면 그쪽으로 굴러감(안 보이던 그룹에도 놓을 수 있게)
    const t = H.V && $('.dx-tabs', H.V.root); if (!t) return 0; const r = t.getBoundingClientRect(), ver = t.scrollHeight > t.clientHeight + 2, hor = !ver && t.scrollWidth > t.clientWidth + 2; if ((!ver && !hor) || e.clientX < r.left - 24 || e.clientX > r.right + 24 || e.clientY < r.top - 24 || e.clientY > r.bottom + 24) return 0;
    const v = ver ? (e.clientY > r.bottom - 34 ? 7 : e.clientY < r.top + 76 ? -7 : 0) : e.clientX > r.right - 40 ? 9 : e.clientX < r.left + 76 ? -9 : 0; return v ? setInterval(() => { if (ver) t.scrollTop += v; else t.scrollLeft += v; again(); }, 16) : 0;
  }
  function drag(ev, kind, b) {
    const V = H.V, x0 = ev.clientX, y0 = ev.clientY, root = V.root, q = kind === 'p' ? LV[+b.dataset.lf] : null, s = solo(); let gi = -1, G = []; if (kind === 'p' && (!q || (s ? q.i < 0 : mode() !== 'g'))) return; let on = false, ghost = null, to = null, over = null, sc = 0; const mk = el('<i class="tc-mk v" aria-hidden="true"></i>'), lit = o => { if (over === o) return; if (over) over.classList.remove('over'); over = o; if (o) o.classList.add('over'); };
    const seek = e => { const t = document.elementFromPoint(e.clientX, e.clientY), c = k => (t && t.closest ? t.closest(k) : null); to = null; let o = null, keep = false;
      if (kind === 'g') { const L = $$('.dx-tabs .gt:not(.add)', root), ver = L.length < 2 || L[1].getBoundingClientRect().top > L[0].getBoundingClientRect().top + 4; let j = L.findIndex(k => { const r = k.getBoundingClientRect(); return ver ? e.clientY < r.top + r.height / 2 : e.clientX < r.left + r.width / 2; }); if (j < 0) j = L.length; const r = (L[j] || L[L.length - 1]).getBoundingClientRect(); mk.className = 'tc-mk ' + (ver ? 'h' : 'v'); mk.style.cssText = ver ? `left:${r.left}px;top:${Math.round(L[j] ? r.top - 3 : r.bottom + 1)}px;width:${r.width}px` : `left:${Math.round(L[j] ? r.left - 1 : r.right)}px;top:${r.top + 4}px;height:${r.height - 8}px`; document.body.appendChild(mk); keep = true; const n = L[j] ? at(L[j]) : G.length; if (n >= 0 && n !== gi && n !== gi + 1) to = { at: n }; }
      else { const tb = !s && c('.dx-tabs .gt'); if (tb) { if (tb.dataset.gadd !== undefined) { o = tb; to = { ng: 1 }; } else { const g = G[at(tb)]; if (g && !g.L.includes(q.e)) { o = tb; to = { g }; } } } else if (Math.abs(e.clientY - y0) < 90 && c('.dx, .pgn-ft')) { const L = $$('.pgns [data-lf]', root).filter(k => (s ? LV[+k.dataset.lf].i >= 0 : !LV[+k.dataset.lf].jl)); let j = L.findIndex(k => { const r = k.getBoundingClientRect(); return e.clientX < r.left + r.width / 2; }); const k = j < 0 ? null : L[j], z = k || $$('.pgns [data-lf]', root).pop(); if (z) { const r = z.getBoundingClientRect(); mk.className = 'tc-mk v'; mk.style.cssText = `left:${Math.round(k ? r.left - 3 : r.right + 1)}px;top:${r.top - 2}px;height:${r.height + 4}px`; document.body.appendChild(mk); keep = true; const bf = k ? LV[+k.dataset.lf] : null; if (s) { const a = q.i, n = bf ? bf.i : q.e.its.length; if (n !== a && n !== a + 1) to = { it: n }; } else if (!bf || bf.e !== q.e) { const g = G.find(h => h.L.includes(q.e)), a = g.L.indexOf(q.e), nx = g.L[a + 1]; if ((bf ? bf.e : null) !== (nx || null)) to = { e: bf ? bf.e.id : '', g }; } } } }
      if (!keep) mk.remove(); lit(o); };
    const move = e => { if (!on) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 5) return; on = true; unpeek(); H.commit(); G = mode() === 'g' ? Toc.groups() : []; gi = kind === 'g' ? at(b) : -1; if (kind === 'g' && gi < 0) { on = false; stop(); return; } ghost = el(`<div class="zb-ghost">${ic(kind === 'g' ? 'layers' : 'paper')}<span>${esc(kind === 'g' ? b.dataset.t : `${+b.dataset.lf + 1}쪽 — ${nip(tip(q), 18)}`)}</span></div>`); document.body.appendChild(ghost); document.body.classList.add('vb-dragging'); b.classList.add('src'); } U.trail(ghost, e); clearInterval(sc); sc = rollT(e, () => seek(e)); seek(e); };
    const stop = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop0); removeEventListener('keydown', esc0, true); clearInterval(sc); mk.remove(); lit(null); if (ghost) ghost.remove(); document.body.classList.remove('vb-dragging'); b.classList.remove('src'); }, stop0 = () => { to = null; stop(); }, esc0 = e => { if (e.key !== 'Escape' || !on) return; e.preventDefault(); e.stopImmediatePropagation(); to = null; on = false; stop(); };
    const up = () => { const d = to, was = on; stop(); if (!was) return; click0 = Date.now(); if (!d || !H.V) return; if (kind === 'g') { const g = G[gi]; Toc.moveG(g.i, g.j, d.at); return; } if (d.ng) { newGroup([q.e.id], G.find(h => h.L.includes(q.e))); return; } if (d.it != null) { H.moveIt(q.e.id, q.e.its[q.i].id, d.it > q.i ? d.it - 1 - q.i : d.it - q.i); return; } if (d.e != null) { Toc.putE([q.e.id], d.g.i, d.g.j, d.e); return; } const t = nip(nm(q.e), 14); say(Toc.putE([q.e.id], d.g.i, d.g.j), `‘${t}’${eul(t)} ‘${d.g.t}’${ro(d.g.t)} 옮겼어요`, d.g.t); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', stop0); addEventListener('keydown', esc0, true);
  }

  /* ---------- 눌림 ---------- */
  let tap = { n: -1, t: 0 };   // 탭을 두 번 누르면 이름 — 첫 번째에 탭이 새로 그려져 dblclick은 오지 않으므로 직접 셈
  function click(ev) {
    const q = c => ev.target.closest(c); { const x = q('[data-lf]'); if (x) { go(LV[+x.dataset.lf]); return true; } } { const x = q('[data-lfm]'); if (x) { pick(x); return true; } } if (q('[data-lfa]')) { add(); return true; }
    { const x = q('[data-gt]'); if (x) { const n = at(x), now = Date.now(), two = tap.n === n && now - tap.t < 450; tap = two ? { n: -1, t: 0 } : { n, t: now }; if (two) renGroup(n); else open(n); return true; } }
    if (q('[data-gadd]')) { newGroup(null, null); return true; } return false;
  }
  function wire(root, host) {
    H = host;
    root.addEventListener('click', ev => { if (Date.now() - click0 < 60) { ev.preventDefault(); ev.stopImmediatePropagation(); } }, true);
    root.addEventListener('pointerdown', ev => { if (!H.V || ev.button || ev.pointerType === 'touch' || !ev.target.closest) return; const p = ev.target.closest('[data-lf]'), g = ev.target.closest('[data-gt]'); if (p) drag(ev, 'p', p); else if (g) drag(ev, 'g', g); });
    root.addEventListener('contextmenu', ev => { const p = ev.target.closest && ev.target.closest('[data-lf]'); if (!p || !H.V) return; ev.preventDefault(); ev.stopPropagation(); leafMenu(+p.dataset.lf, ev.clientX, ev.clientY); }, true); U.longPress(root, ev => { const p = ev.target.closest && ev.target.closest('[data-lf]'); if (!p || !H.V) return false; leafMenu(+p.dataset.lf, ev.clientX, ev.clientY); return true; });
    root.addEventListener('pointerover', ev => { if (ev.pointerType !== 'mouse' || !ev.target.closest) return; const p = ev.target.closest('[data-lf]'); if (!p || p.classList.contains('on')) { unpeek(); return; } clearTimeout(pt); pt = setTimeout(() => { if (p.isConnected && p.matches(':hover')) peek(p); }, pk ? 60 : 380); }); root.addEventListener('pointerleave', unpeek); root.addEventListener('pointerdown', unpeek, true);
  }
  return { mode, seq, here, strip, tabs, tabMenu, at, rollT, click, wire, leaves, unpeek, groupAt: id => (mode() === 'g' ? gOf(id) : null), pageNo(c) { const R = leaves(c), i = R.findIndex(x => x.on); return [i + 1, R.length]; }, get items() { return LV; } };
})();
