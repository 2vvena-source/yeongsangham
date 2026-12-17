/* ============================================================
   quest.js · 퀘스트(v8.3 — 작가 12/18 01:32 ‘게임의 퀘스트 창처럼(대신 좀 심플하고 우리 사이트에 어울리게) — 제목 · 기한(없을 수도 ·
             D-day나 날짜 중 위젯마다) · 간략한 내용 · 보상 · 실패 시 패널티 · 완료 / 취소(지우기 말고 완료를 미완으로) · ★ 즐겨찾기(우선) ·
             페이지 · 그룹 · Lv n(난이도) · 아이콘(메인 · 서브 따로) · 영상함 · 스크랩존에서도(나중에 인풋존에도)’)
     위젯 { kind: 'quest', zone, x, y, w, h, z, hidden, name, pin?, due('dday' D-day · 'date' 날짜 — 위젯마다), icm(메인 아이콘) · ics(서브 아이콘),
            pages: [{ id, name, groups: [{ id, name, fold? }], qs: [{ id, t(제목), m(1 메인 · 없으면 서브), lv(난이도 0 = 안 보임), due('YYYY-MM-DD' · 없으면 기한 없음),
                     b(내용), r(보상), p(실패 시), star(★ — 그룹 맨 위), d(완료 1), da(완료한 날), g(그룹 id · 없으면 그룹 밖) }] }] }
     차례: 그룹 밖 → 그룹(만든 차례 · 메뉴로 위아래) · 그룹 안에서는 ★ → 진행 중 → 완료(흐리게 · 도장) — 같은 칸 안은 손으로 옮긴 차례.
     손길: 줄 누르기 = 펼치기(내용 · 보상 · 실패 시 · [완료] / [완료 취소] · [고치기]) · ★ 누르기 · 두 번 = 고치기 · 우클릭(손가락은 길게) = 메뉴 ·
       끌어서 차례 · 다른 그룹으로(파란 줄 = 놓일 자리 · 그룹 머리에 놓으면 그 그룹 맨 위) · 그룹 머리 누르기 = 접기.
     보기(이 기기 UI.qf): 전부 · 진행 중 · 완료.
   ============================================================ */
Icons.UI.quest = '<path d="M7.5 4h10a2 2 0 0 1 2 2v1.6h-3.8"/><path d="M15.7 5.8v12.4a2 2 0 0 1-2 2H6.3a2 2 0 0 1-2-2v-1.4h9.4v1.4a2 2 0 0 0 2 2"/><path d="M7.5 4a2 2 0 0 0-2 2v10.8"/><path d="M9 9.2h3.6M9 12.6h3.6"/>';
Icons.UI.gift = '<rect x="4" y="9.5" width="16" height="10.5" rx="1.6"/><path d="M3.2 9.5h17.6M12 9.5V20"/><path d="M12 9.3c-1.4-3.4-5.6-3.9-5.6-1.5 0 1.2 1.6 1.5 5.6 1.5zM12 9.3c1.4-3.4 5.6-3.9 5.6-1.5 0 1.2-1.6 1.5-5.6 1.5z"/>';
if (!Icons.UI.more) Icons.UI.more = '<circle cx="6" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.4" fill="currentColor" stroke="none"/>';
if (!Icons.UI.clock) Icons.UI.clock = '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.4V12l3.1 2"/>';
const Quest = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const short = (s, n = 18) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const QI = {
    crown: { n: '왕관', d: '<path d="M4 17.5h16l1.2-9.2-5 3.6L12 5l-4.2 6.9-5-3.6z"/><path d="M5 20.5h14"/>' },
    star: { n: '별', d: '<path d="M12 3.8l2.4 5 5.4.7-3.9 3.8.9 5.4L12 16.1l-4.8 2.6.9-5.4-3.9-3.8 5.4-.7z"/>' },
    sword: { n: '검', d: '<path d="M20.5 3.5l-.6 4.4L10 17.8 6.2 14 16.1 4.1z"/><path d="M5 12.8l6.2 6.2M3.6 20.4l3.3-3.3"/>' },
    flag: { n: '깃발', d: '<path d="M5.5 21V3.8"/><path d="M5.5 4.5h12l-2.6 4 2.6 4h-12"/>' },
    scroll: { n: '두루마리', d: Icons.UI.quest },
    heart: { n: '하트', d: '<path d="M12 20.3S4 15.4 4 9.6A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 8 2.2c0 5.8-8 10.7-8 10.7z"/>' },
    key: { n: '열쇠', d: '<circle cx="8" cy="12" r="3.8"/><path d="M11.8 12h8.7M17.3 12v3M20.2 12v2.2"/>' },
    gem: { n: '보석', d: '<path d="M7 4.5h10l4 4.8-9 11-9-11z"/><path d="M3 9.3h18M9.6 4.5 8 9.3l4 11 4-11-1.6-4.8"/>' },
    flame: { n: '불꽃', d: '<path d="M12 21c-3.9 0-6.4-2.6-6.4-6.2 0-3.6 2.8-5.6 3.8-9.3 2.3 1.6 3.4 3.8 3.4 5.9 1-.6 1.7-1.7 2-2.9 1.9 1.7 3.3 3.8 3.3 6.3 0 3.6-2.3 6.2-6.1 6.2z"/>' },
    shield: { n: '방패', d: '<path d="M12 3.5l7 2.6v5.4c0 4.6-3 8-7 9.5-4-1.5-7-4.9-7-9.5V6.1z"/><path d="M9 12l2.2 2.2L15.2 10"/>' },
    quill: { n: '깃펜', d: '<path d="M19.8 4.2c-6.2.7-11 5.6-12.4 12.5L6.2 20.2"/><path d="M19.8 4.2c-.5 4.6-3.1 8.7-7.9 10.8"/><path d="M8.8 12.6l3.6 3"/>' },
    compass: { n: '나침반', d: '<circle cx="12" cy="12" r="8.5"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>' },
    trophy: { n: '트로피', d: '<path d="M8 4.5h8v5a4 4 0 0 1-8 0z"/><path d="M8 6.5H5.2V8a3 3 0 0 0 3 3M16 6.5h2.8V8a3 3 0 0 1-3 3"/><path d="M12 13.5v3.2M9 20.3h6M10 16.7h4v3.6h-4z"/>' },
    potion: { n: '물약', d: '<path d="M10 3.5h4M10.6 3.5v4.4L6 14.6a4.4 4.4 0 0 0 3.8 6.7h4.4a4.4 4.4 0 0 0 3.8-6.7l-4.6-6.7V3.5"/><path d="M7.4 15.2h9.2"/>' }
  };
  const QIK = Object.keys(QI), DEF = { m: 'crown', s: 'scroll' };
  const qsvg = (k, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${(QI[k] || QI.scroll).d}</svg>`;
  const isQuest = w => !!w && w.kind === 'quest' && !w.trashed;
  const blankPage = () => ({ id: 'p1', name: '', groups: [], qs: [] });
  const pagesOf = w => (w && Array.isArray(w.pages) && w.pages.length ? w.pages : [blankPage()]);
  const pageOf = (w, pid) => { const ps = pagesOf(w), id = pid || Side.pidOf(w); return ps.find(p => p.id === id) || ps[0]; };
  const qsOf = (w, pid) => (pageOf(w, pid).qs || []).filter(q => q && q.id);
  const groupsOf = (w, pid) => (pageOf(w, pid).groups || []).filter(g => g && g.id);
  const qOf = (wid, qid) => { const w = S.items[wid]; return isQuest(w) ? qsOf(w).find(q => q.id === qid) || null : null; };
  const icOf = (w, q) => (q && q.m ? (QI[w.icm] ? w.icm : DEF.m) : (QI[w.ics] ? w.ics : DEF.s));
  const stat = w => { const qs = isQuest(w) ? qsOf(w) : []; return { n: qs.length, d: qs.filter(q => q.d).length }; };
  const count = w => stat(w).n;
  const countText = w => { const s = stat(w); return s.n ? `진행 ${s.n - s.d}${s.d ? ` · 완료 ${s.d}` : ''}` : ''; };
  const tierOf = lv => (lv >= 10 ? 4 : lv >= 7 ? 3 : lv >= 4 ? 2 : 1);
  const FN = { all: '전부', on: '진행 중', done: '완료' };
  const filtOf = wid => { const f = (UI.qf || {})[wid]; return FN[f] ? f : 'all'; };
  const open = new Set();   // 펼친 퀘스트(이 화면 동안)
  function change(wid, label, fn, o = {}) {
    const w = S.items[wid]; if (!isQuest(w)) return null;
    const nw = jcopy(w); nw.pages = jcopy(pagesOf(w));
    const pg = nw.pages.find(p => p.id === (o.pid || Side.pidOf(w))) || nw.pages[0]; pg.qs = (pg.qs || []).filter(q => q && q.id); pg.groups = (pg.groups || []).filter(g => g && g.id);
    if (fn(nw, pg) === false) return null;
    tx(label, put => put('items', wid, nw), { quiet: !o.loud });
    return nw;
  }
  // 기한 — D-day(D-3 · D-day · D+2) 또는 날짜(12/24 (수))
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => ymd(new Date());
  const pd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  function dueOf(w, q) {
    const d = pd(q.due); if (!d) return null;
    const t0 = pd(today()), diff = Math.round((d - t0) / 86400000), yr = d.getFullYear() !== t0.getFullYear();
    const date = `${yr ? String(d.getFullYear()).slice(2) + '.' : ''}${d.getMonth() + 1}/${d.getDate()} (${WD[d.getDay()]})`;
    const dd = diff > 0 ? `D-${diff}` : diff === 0 ? 'D-day' : `D+${-diff}`;
    const txt = w.due === 'date' ? date + (diff < 0 && !q.d ? ' 지남' : '') : dd;
    return { txt, alt: w.due === 'date' ? dd : date, cls: q.d ? 'off' : diff < 0 ? 'late' : diff === 0 ? 'today' : diff <= 3 ? 'soon' : '' };
  }
  const daTxt = s => { const d = pd(s); return d ? `${d.getMonth() + 1}/${d.getDate()}` : ''; };

  /* ---------- 그리기 ---------- */
  function fill(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return;
    b.classList.add('qs-b'); b._sig = '';
    b.innerHTML = `<div class="qs-hd sd-keep"><span class="qs-sum"></span><div class="qs-flt" role="radiogroup" aria-label="보기">${Object.keys(FN).map(f => `<button type="button" role="radio" data-f="${f}">${FN[f]}</button>`).join('')}</div></div>`
      + `<div class="qs-sc"><div class="qs-list sd-keep" role="list" aria-label="퀘스트"></div><p class="qs-empty"></p></div>`
      + `<div class="qs-f sd-keep"><button type="button" class="qs-add">${ic('plus')}<span>퀘스트</span></button><button type="button" class="qs-gadd">${ic('frame')}<span>그룹</span></button><span class="hint">누르면 펼침 · 끌어서 차례</span></div><div class="mb-pgs" role="tablist" aria-label="페이지"></div>`;
    wire(e, b);
    if (e.dataset) e.dataset.sig = '';
  }
  function qHtml(w, q) {
    const du = dueOf(w, q), lv = Math.max(0, Math.min(99, +q.lv || 0)), op = open.has(q.id), k = icOf(w, q);
    const row = `<div class="qs-row"><span class="qs-ic" data-tip="${q.m ? '메인 퀘스트' : '서브 퀘스트'}">${qsvg(k)}</span>${lv ? `<span class="qs-lv t${tierOf(lv)}" data-tip="난이도 Lv ${lv}">Lv <b>${lv}</b></span>` : ''}<span class="qs-t" data-tip="${esc(q.t)}" data-tipif=".qs-tt"><span class="qs-tt">${esc(q.t || '이름 없는 퀘스트')}</span></span>${du ? `<span class="qs-due ${du.cls}" data-tip="${esc(du.alt)}">${esc(du.txt)}</span>` : ''}<button type="button" class="qs-star${q.star ? ' on' : ''}" aria-pressed="${q.star ? 'true' : 'false'}" aria-label="${q.star ? '★ 떼기' : '★ 붙이기 — 그룹 맨 위로'}" data-tip="${q.star ? '★ 떼기' : '★ — 그룹 맨 위로'}">${ic('star')}</button></div>`;
    const det = op ? `<div class="qs-det">${q.b ? `<p class="qs-body">${esc(q.b)}</p>` : ''}${q.r ? `<div class="qs-rw"><i>${ic('gift')}보상</i><span>${esc(q.r)}</span></div>` : ''}${q.p ? `<div class="qs-pn"><i>${Icons.svg('alert', 'ic')}실패 시</i><span>${esc(q.p)}</span></div>` : ''}${!q.b && !q.r && !q.p ? '<p class="qs-none">내용 · 보상 · 실패 시는 [고치기]에서 적어요</p>' : ''}<div class="qs-act">${q.d ? `<span class="qs-clr">${ic('check')}완료${q.da ? ` · ${daTxt(q.da)}` : ''}</span><button type="button" class="qs-undo">${ic('redo')}<span>완료 취소</span></button>` : `<button type="button" class="qs-done">${ic('check')}<span>완료</span></button>`}<button type="button" class="qs-ed">${ic('edit')}<span>고치기</span></button></div></div>` : '';
    return `<div class="qs-q ${q.m ? 'm' : 's'}${q.d ? ' done' : ''}${q.star ? ' star' : ''}${op ? ' open' : ''}" role="listitem" data-q="${esc(q.id)}">${row}${det}${q.d ? '<i class="qs-stamp" aria-hidden="true">완료</i>' : ''}</div>`;
  }
  const bucket = q => (q.d ? 2 : q.star ? 0 : 1);
  const sorted = qs => qs.map((q, i) => [q, i]).sort((a, b) => bucket(a[0]) - bucket(b[0]) || a[1] - b[1]).map(x => x[0]);
  function paint(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return; if (!b.classList.contains('qs-b')) fill(e, w);
    const pid = Side.pidOf(w), qs = qsOf(w, pid), gs = groupsOf(w, pid), f = filtOf(w.id), ps = pagesOf(w);
    const sig = JSON.stringify([pid, qs, gs, f, w.due || '', w.icm || '', w.ics || '', [...open].filter(id => qs.some(q => q.id === id)), today(), ps.map(p => [p.id, p.name || ''])]);
    if (b._sig === sig) return; b._sig = sig;
    const vis = q => f === 'all' || (f === 'done' ? !!q.d : !q.d), gids = new Set(gs.map(g => g.id));
    const loose = sorted(qs.filter(q => !gids.has(q.g) && vis(q)));
    let h = loose.map(q => qHtml(w, q)).join('');
    gs.forEach(g => {
      const in0 = qs.filter(q => q.g === g.id), sh = sorted(in0.filter(vis)), dn = in0.filter(q => q.d).length;
      h += `<div class="qs-gh${g.fold ? ' fold' : ''}" data-g="${esc(g.id)}"><button type="button" class="qs-gf" aria-label="${g.fold ? '펼치기' : '접기'}" aria-expanded="${g.fold ? 'false' : 'true'}">${ic('chevron')}</button><b>${esc(g.name || '그룹')}</b><span class="qs-gn">${in0.length ? `${dn}/${in0.length}` : ''}</span><button type="button" class="qs-gp" data-tip="이 그룹에 퀘스트" aria-label="이 그룹에 퀘스트 더하기">${ic('plus')}</button><button type="button" class="qs-gm" data-tip="그룹 메뉴" aria-label="그룹 메뉴">${ic('more')}</button></div>`;
      if (!g.fold) h += sh.length ? sh.map(q => qHtml(w, q)).join('') : `<p class="qs-g0" data-g="${esc(g.id)}">${in0.length ? `${FN[f]} 퀘스트가 없어요` : '비어 있어요 — 끌어다 놓거나 ＋'}</p>`;
    });
    $('.qs-list', b).innerHTML = h;
    const s = stat(w); $('.qs-sum', b).innerHTML = s.n ? `<b>${s.n - s.d}</b> 진행 <i>·</i> <b>${s.d}</b> 완료` : '퀘스트';
    $$('.qs-flt button', b).forEach(x => { const on = x.dataset.f === f; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); });
    const em = $('.qs-empty', b); em.hidden = qs.length > 0 || gs.length > 0; em.textContent = '비어 있어요 — ‘＋ 퀘스트’로 제목 · 기한 · 보상 · 실패 시 · Lv을 적어요';
    $('.mb-pgs', b).innerHTML = Side.pagesHtml(w);
    $$('.qs-stamp.fresh-want', b).forEach(x => x.classList.add('fresh'));
  }
  function mini(w, n = 3) {
    const qs = sorted(qsOf(w).filter(q => !q.d)); const s = stat(w);
    if (!s.n) return '<p class="mb-mini0">빈 퀘스트</p>';
    return `<ul class="qs-mini">${qs.slice(0, n).map(q => { const du = dueOf(w, q), lv = +q.lv || 0; return `<li class="${q.m ? 'm' : 's'}${q.star ? ' star' : ''}">${qsvg(icOf(w, q))}${lv ? `<em class="t${tierOf(lv)}">Lv ${lv}</em>` : ''}<span>${esc(q.t)}</span>${du ? `<i class="${du.cls}">${esc(du.txt)}</i>` : ''}</li>`; }).join('')}${!qs.length ? '<li class="more">다 완료했어요</li>' : qs.length > n ? `<li class="more">… ${qs.length - n}개 더</li>` : ''}</ul>`;
  }

  /* ---------- 손길 ---------- */
  function wire(e, b) {
    if (b._qw) return; b._qw = 1;
    const wid = () => e.dataset.wb, list = $('.qs-list', b);
    list.addEventListener('click', ev => {
      const gh = ev.target.closest('.qs-gh');
      if (gh) { ev.stopPropagation(); const g = gh.dataset.g; if (ev.target.closest('.qs-gp')) addQuest(wid(), { g }); else if (ev.target.closest('.qs-gm')) { const r = ev.target.closest('.qs-gm').getBoundingClientRect(); groupMenu(wid(), g, r.left, r.bottom + 4); } else foldGroup(wid(), g); return; }
      const qe = ev.target.closest('.qs-q'); if (!qe) return; ev.stopPropagation(); const qid = qe.dataset.q;
      if (ev.target.closest('.qs-star')) { star(wid(), qid); return; }
      if (ev.target.closest('.qs-done')) { complete(wid(), qid, true); return; }
      if (ev.target.closest('.qs-undo')) { complete(wid(), qid, false); return; }
      if (ev.target.closest('.qs-ed')) { editQuest(wid(), qid); return; }
      if (ev.target.closest('.qs-row')) toggleOpen(wid(), qid);
    });
    list.addEventListener('dblclick', ev => { const qe = ev.target.closest('.qs-q'); if (!qe || ev.target.closest('button') || !ev.target.closest('.qs-row')) return; ev.stopPropagation(); editQuest(wid(), qe.dataset.q); });
    list.addEventListener('contextmenu', ev => {
      const gh = ev.target.closest('.qs-gh'); if (gh) { ev.preventDefault(); ev.stopPropagation(); groupMenu(wid(), gh.dataset.g, ev.clientX, ev.clientY); return; }
      const qe = ev.target.closest('.qs-q'); if (!qe) return; ev.preventDefault(); ev.stopPropagation(); qMenu(wid(), qe.dataset.q, ev.clientX, ev.clientY);
    });
    U.longPress(list, ev => { const t = ev.target; const gh = t.closest && t.closest('.qs-gh'); if (gh) { groupMenu(wid(), gh.dataset.g, ev.clientX, ev.clientY); return; } const qe = t.closest && t.closest('.qs-q'); if (qe) qMenu(wid(), qe.dataset.q, ev.clientX, ev.clientY); });
    b.addEventListener('click', ev => {
      const fb = ev.target.closest('.qs-flt button'); if (fb) { ev.stopPropagation(); setFilt(wid(), fb.dataset.f); return; }
      if (ev.target.closest('.qs-add')) { ev.stopPropagation(); addQuest(wid()); return; }
      if (ev.target.closest('.qs-gadd')) { ev.stopPropagation(); addGroup(wid()); }
    });
    Side.wirePages($('.mb-pgs', b), wid);
    let s = null, down = null;
    list.addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY, qe: ev.target.closest('.qs-q') }; });
    U.drag(list, {
      skip: ev => ev.pointerType === 'touch' || !ev.target.closest('.qs-row') || !!ev.target.closest('button'),
      onStart: () => { s = dragStart(list, down); },
      onMove: m => { if (s) dragMove(s, m); },
      onEnd: () => { const d = s; s = null; if (d) dragEnd(wid(), d); }
    });
  }
  function dragStart(list, down) {
    const qe = down && down.qe; if (!qe || !list.contains(qe)) return null;
    const row = $('.qs-row', qe), r = row.getBoundingClientRect(), g = el(`<div class="qs-ghost ${qe.className}"></div>`); g.appendChild(row.cloneNode(true));
    g.style.cssText = `width:${r.width}px;left:${r.left}px;top:${r.top}px`; document.body.appendChild(g);
    qe.classList.add('qs-src'); const mark = el('<i class="qs-mark" aria-hidden="true"></i>'); list.appendChild(mark);
    document.body.classList.add('vb-dragging');
    return { list, qe, g, mark, gx: down.x - r.left, gy: down.y - r.top, tgt: null };
  }
  function dragMove(s, m) {
    s.g.style.left = (m.clientX - s.gx) + 'px'; s.g.style.top = (m.clientY - s.gy) + 'px';
    const lr = s.list.getBoundingClientRect(), xs = $$('.qs-q:not(.qs-src), .qs-gh, .qs-g0', s.list); if (!xs.length) return;
    let best = null, bd = Infinity;
    xs.forEach(x => { const r = x.getBoundingClientRect(), d = m.clientY < r.top ? r.top - m.clientY : m.clientY > r.bottom ? m.clientY - r.bottom : 0; if (d < bd) { bd = d; best = { x, r }; } });
    const { x, r } = best; let y;
    if (x.classList.contains('qs-q')) { const after = m.clientY > r.top + r.height / 2; s.tgt = { q: x.dataset.q, after }; y = after ? r.bottom : r.top; }
    else { s.tgt = { g: x.dataset.g }; y = r.bottom; }
    s.mark.style.top = (y - lr.top - 1.5) + 'px'; s.mark.classList.add('on');
  }
  function dragEnd(wid, s) {
    s.g.remove(); s.mark.remove(); s.qe.classList.remove('qs-src'); document.body.classList.remove('vb-dragging');
    if (s.tgt) place(wid, s.qe.dataset.q, s.tgt);
  }
  // 옮기기 — 퀘스트 앞뒤(그 그룹으로) · 그룹 머리(그 그룹 맨 위)
  function place(wid, qid, tgt) {
    change(wid, null, (nw, pg) => {
      const i = pg.qs.findIndex(x => x.id === qid); if (i < 0 || tgt.q === qid) return false;
      const [q] = pg.qs.splice(i, 1);
      if (tgt.q) { const j = pg.qs.findIndex(x => x.id === tgt.q); if (j < 0) { pg.qs.splice(i, 0, q); return false; } if (pg.qs[j].g) q.g = pg.qs[j].g; else delete q.g; pg.qs.splice(tgt.after ? j + 1 : j, 0, q); }
      else { const g = tgt.g || ''; if (g) q.g = g; else delete q.g; const j = pg.qs.findIndex(x => (x.g || '') === g); pg.qs.splice(j >= 0 ? j : pg.qs.length, 0, q); }
    });
  }
  function nudge(wid, qid, d) {
    const w = S.items[wid], q = qOf(wid, qid); if (!w || !q) return;
    const same = sorted(qsOf(w).filter(x => (x.g || '') === (q.g || '') && bucket(x) === bucket(q))), i = same.findIndex(x => x.id === qid), o = same[i + d]; if (!o) return;
    place(wid, qid, { q: o.id, after: d > 0 });
  }
  function toggleOpen(wid, qid) { if (open.has(qid)) open.delete(qid); else open.add(qid); $$(`.qs-b`).forEach(b => { b._sig = ''; }); const w = S.items[wid]; $$(`[data-wb="${CSS.escape(wid)}"]`).forEach(e => { if (w && (e.classList.contains('wbw') || e.classList.contains('sd-w'))) paint(e, w); }); }
  function setFilt(wid, f) { if (!FN[f]) return; UI.qf = Object.assign({}, UI.qf || {}, { [wid]: f }); if (f === 'all') delete UI.qf[wid]; saveUI(); const w = S.items[wid]; $$(`[data-wb="${CSS.escape(wid)}"]`).forEach(e => { if (w && (e.classList.contains('wbw') || e.classList.contains('sd-w'))) paint(e, w); }); }
  function star(wid, qid) { const q = qOf(wid, qid); if (!q) return; change(wid, null, (nw, pg) => { const x = pg.qs.find(y => y.id === qid); if (!x) return false; if (x.star) delete x.star; else x.star = 1; }); }
  function complete(wid, qid, on) {
    const q = qOf(wid, qid); if (!q || !!q.d === !!on) return;
    change(wid, null, (nw, pg) => { const x = pg.qs.find(y => y.id === qid); if (!x) return false; if (on) { x.d = 1; x.da = today(); } else { delete x.d; delete x.da; } });
    if (on) { U.toast(`퀘스트 완료 — ‘${short(q.t, 16)}’${q.r ? ` · 보상: ${short(q.r, 22)}` : ''}`, 3400, { label: '완료 취소', fn: () => complete(wid, qid, false) }); requestAnimationFrame(() => $$(`.qs-q[data-q="${CSS.escape(qid)}"] .qs-stamp`).forEach(x => x.classList.add('fresh'))); }
    else U.toast(`‘${short(q.t, 16)}’ — 다시 진행 중`, 2200);
  }
  function delQuest(wid, qid) { const q = qOf(wid, qid); if (!q) return; open.delete(qid); change(wid, `‘${short(q.t) || '퀘스트'}’ 퀘스트를 지웠어요`, (nw, pg) => { pg.qs = pg.qs.filter(x => x.id !== qid); }, { loud: true }); }
  function foldGroup(wid, gid) { change(wid, null, (nw, pg) => { const g = pg.groups.find(x => x.id === gid); if (!g) return false; if (g.fold) delete g.fold; else g.fold = 1; }); }
  async function addGroup(wid) {
    const w = S.items[wid]; if (!isQuest(w)) return null;
    const v = await U.prompt('그룹 이름', '이름', `그룹 ${groupsOf(w).length + 1}`); if (v == null) return null;
    const id = U.uid('g'); change(wid, null, (nw, pg) => { pg.groups.push({ id, name: String(v).trim().slice(0, 40) || '그룹' }); }); return id;
  }
  async function groupMenu(wid, gid, x, y) {
    const w = S.items[wid], gs = w ? groupsOf(w) : [], i = gs.findIndex(g => g.id === gid), g = gs[i]; if (!g) return;
    const n = qsOf(w).filter(q => q.g === gid).length;
    const r = await U.menu([{ header: g.name || '그룹' }, { id: 'add', label: '이 그룹에 퀘스트', icon: 'plus' }, { id: 'ren', label: '이름 바꾸기', icon: 'edit' }, { id: 'fold', label: g.fold ? '펼치기' : '접기', icon: 'down' }, 'sep', { id: 'up', label: '위로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '아래로', icon: 'down', dim: i >= gs.length - 1 }, 'sep', { id: 'del', label: '그룹 풀기', icon: 'trash', danger: true, hint: n ? `퀘스트 ${n}개는 그룹 밖으로` : '' }], x, y);
    if (r === 'add') addQuest(wid, { g: gid });
    else if (r === 'ren') { const v = await U.prompt('그룹 이름', '이름', g.name || ''); if (v != null) change(wid, null, (nw, pg) => { const q = pg.groups.find(z => z.id === gid); if (!q) return false; q.name = String(v).trim().slice(0, 40) || '그룹'; }); }
    else if (r === 'fold') foldGroup(wid, gid);
    else if (r === 'up' || r === 'down') change(wid, null, (nw, pg) => { const j = pg.groups.findIndex(z => z.id === gid), k = j + (r === 'up' ? -1 : 1); if (j < 0 || k < 0 || k >= pg.groups.length) return false; const [z] = pg.groups.splice(j, 1); pg.groups.splice(k, 0, z); });
    else if (r === 'del') change(wid, `‘${short(g.name)}’ 그룹을 풀었어요`, (nw, pg) => { pg.groups = pg.groups.filter(z => z.id !== gid); pg.qs.forEach(q => { if (q.g === gid) delete q.g; }); }, { loud: true });
  }
  // 퀘스트 창(만들기 · 고치기)
  async function dialog(wid, q, isNew) {
    const w = S.items[wid]; if (!isQuest(w)) return null;
    const gs = groupsOf(w), mk = (QI[w.icm] ? w.icm : DEF.m), sk = (QI[w.ics] ? w.ics : DEF.s);
    return U.dialog({ title: isNew ? '새 퀘스트' : '퀘스트 고치기', cls: 'qs-dlg', ok: isNew ? '더하기' : '저장',
      fields: [
        { id: 't', label: '퀘스트 제목', value: q.t || '', placeholder: '예: 3화까지 고백 장면 쓰기' },
        { id: 'm', type: 'chips', label: '종류', value: q.m ? '1' : '0', options: [{ value: '1', label: '메인 퀘스트', ihtml: qsvg(mk) }, { value: '0', label: '서브 퀘스트', ihtml: qsvg(sk) }], half: true },
        { id: 'lv', type: 'number', label: '난이도 Lv (0 = 안 보임)', value: String(+q.lv || 0), min: 0, max: 99, half: true },
        { id: 'due', type: 'date', label: '기한 — 비우면 기한 없음', value: q.due || '', half: true },
        { id: 'g', type: 'select', label: '그룹', value: gs.some(g => g.id === q.g) ? q.g : '', options: [{ value: '', label: '그룹 없음' }, ...gs.map(g => ({ value: g.id, label: g.name || '그룹' }))], half: true },
        { id: 'b', type: 'textarea', rows: 3, label: '퀘스트 내용(간략히)', value: q.b || '' },
        { id: 'r', label: '보상', value: q.r || '', placeholder: '예: 좋아하는 케이크', half: true },
        { id: 'p', label: '실패 시(패널티)', value: q.p || '', placeholder: '예: 주말 하루 자유 시간 반납', half: true }
      ],
      extra: isNew ? [] : [{ id: 'del', label: '지우기', icon: 'trash', danger: true }] });
  }
  const pack = (r, q0 = {}) => { const o = Object.assign({}, q0, { t: String(r.t || '').trim().slice(0, 120), b: String(r.b || '').trim().slice(0, 1200), r: String(r.r || '').trim().slice(0, 200), p: String(r.p || '').trim().slice(0, 200), due: /^\d{4}-\d{2}-\d{2}$/.test(r.due || '') ? r.due : '' }); const lv = Math.max(0, Math.min(99, Math.round(+r.lv || 0))); if (lv) o.lv = lv; else delete o.lv; if (r.m === '1') o.m = 1; else delete o.m; if (r.g) o.g = r.g; else delete o.g; ['b', 'r', 'p', 'due'].forEach(k => { if (!o[k]) delete o[k]; }); return o; };
  async function addQuest(wid, o = {}) {
    const w = S.items[wid]; if (!isQuest(w)) return null;
    const r = await dialog(wid, { g: o.g || '', m: o.m != null ? o.m : (qsOf(w).length ? 0 : 1) }, true); if (!r) return null;
    const q = pack(r); if (!q.t) { U.toast('제목을 적어 주세요', 2000); return null; }
    q.id = U.uid('q'); change(wid, null, (nw, pg) => { pg.qs.push(q); if (q.g) { const g = pg.groups.find(x => x.id === q.g); if (g) delete g.fold; } });
    U.toast(`새 퀘스트 — ‘${short(q.t, 18)}’`, 2400, { label: '되돌리기', fn: undo });
    return q.id;
  }
  async function editQuest(wid, qid) {
    const q = qOf(wid, qid); if (!q) return;
    const r = await dialog(wid, q, false); if (!r) return;
    if (r.__extra === 'del') { delQuest(wid, qid); return; }
    const nq = pack(r, q); if (!nq.t) return;
    change(wid, null, (nw, pg) => { const i = pg.qs.findIndex(x => x.id === qid); if (i < 0) return false; pg.qs[i] = nq; });
  }
  const textOf = q => [q.t, q.due ? `기한 ${q.due}` : '', q.lv ? `Lv ${q.lv}` : '', q.b, q.r ? `보상: ${q.r}` : '', q.p ? `실패 시: ${q.p}` : ''].filter(Boolean).join('\n');
  async function qMenu(wid, qid, x, y) {
    const w = S.items[wid], q = qOf(wid, qid); if (!q) return;
    const gs = groupsOf(w), story = M.space() === 'story', can = story && Side.canInsert();
    const r = await U.menu([{ header: short(q.t, 24) || '퀘스트' },
      q.d ? { id: 'undo', label: '완료 취소 — 다시 진행 중', icon: 'redo' } : { id: 'done', label: '완료', icon: 'check' },
      { id: 'star', label: q.star ? '★ 떼기' : '★ 붙이기 — 그룹 맨 위로', icon: 'star' },
      { id: 'edit', label: '고치기', icon: 'edit', hint: '두 번 누르기' }, { id: 'open', label: open.has(qid) ? '접기' : '펼치기', icon: 'down', hint: '누르기' },
      { id: 'mt', label: q.m ? '서브 퀘스트로' : '메인 퀘스트로', ihtml: qsvg(icOf(w, { m: q.m ? 0 : 1 })) },
      { id: 'grp', label: '그룹', icon: 'frame', hint: (gs.find(g => g.id === q.g) || {}).name || '없음', kids: [{ id: 'g:', label: '그룹 없음', on: !gs.some(g => g.id === q.g) }, ...gs.map(g => ({ id: 'g:' + g.id, label: g.name || '그룹', on: g.id === q.g })), 'sep', { id: 'g:+', label: '새 그룹…', icon: 'plus' }] },
      'sep', { id: 'up', label: '위로', icon: 'up' }, { id: 'down', label: '아래로', icon: 'down' },
      'sep', { id: 'copy', label: '복사', icon: 'copy' }, ...(story ? [{ id: 'ins', label: '원고에 넣기', icon: 'insert', dim: !can, hint: can ? '제목 · 내용' : '원고 화면에서' }] : []),
      'sep', { id: 'del', label: '퀘스트 지우기', icon: 'trash', danger: true }], x, y);
    if (!r) return;
    if (r === 'done' || r === 'undo') complete(wid, qid, r === 'done');
    else if (r === 'star') star(wid, qid);
    else if (r === 'edit') editQuest(wid, qid);
    else if (r === 'open') toggleOpen(wid, qid);
    else if (r === 'mt') change(wid, null, (nw, pg) => { const z = pg.qs.find(v => v.id === qid); if (!z) return false; if (z.m) delete z.m; else z.m = 1; });
    else if (r === 'g:+') { const gid = await addGroup(wid); if (gid) place(wid, qid, { g: gid }); }
    else if (r.startsWith('g:')) place(wid, qid, { g: r.slice(2) });
    else if (r === 'up' || r === 'down') nudge(wid, qid, r === 'up' ? -1 : 1);
    else if (r === 'copy') Side.copy(textOf(q), `‘${short(q.t)}’ 퀘스트를 복사했어요`);
    else if (r === 'ins' && can) Story.insertText([q.t, q.b].filter(Boolean).join('\n'), { what: `‘${short(q.t)}’` });
    else if (r === 'del') delQuest(wid, qid);
  }
  function setW(wid, o, label) { const w = S.items[wid]; if (!isQuest(w)) return; const nw = Object.assign({}, w); Object.keys(o).forEach(k => { if (o[k] == null) delete nw[k]; else nw[k] = o[k]; }); tx(label || null, put => put('items', wid, nw), { quiet: true }); }
  const menuItems = w => {
    const mk = QI[w.icm] ? w.icm : DEF.m, sk = QI[w.ics] ? w.ics : DEF.s, f = filtOf(w.id), d = stat(w).d;
    return [{ id: 'qsadd', label: '퀘스트 더하기', icon: 'plus' }, { id: 'qsgadd', label: '그룹 더하기', icon: 'frame' },
      { id: 'qsdue', label: '기한 표시', icon: 'clock', hint: w.due === 'date' ? '날짜' : 'D-day', kids: [{ id: 'qsdue:dday', label: 'D-day — D-3 · D-day · D+2', on: w.due !== 'date' }, { id: 'qsdue:date', label: '날짜 — 12/24 (수)', on: w.due === 'date' }] },
      { id: 'qsic', label: '아이콘', ihtml: qsvg(mk), kids: [{ id: 'qsicm', label: '메인 퀘스트', ihtml: qsvg(mk), hint: QI[mk].n, kids: QIK.map(k => ({ id: 'qsicm:' + k, label: QI[k].n, ihtml: qsvg(k), on: k === mk })) }, { id: 'qsics', label: '서브 퀘스트', ihtml: qsvg(sk), hint: QI[sk].n, kids: QIK.map(k => ({ id: 'qsics:' + k, label: QI[k].n, ihtml: qsvg(k), on: k === sk })) }] },
      { id: 'qsf', label: '보기', icon: 'eye', hint: FN[f], kids: Object.keys(FN).map(k => ({ id: 'qsf:' + k, label: FN[k], on: k === f })) },
      { id: 'qsclr', label: '완료한 퀘스트 지우기', icon: 'trash', dim: !d, hint: d ? `${d}개` : '' }, { id: 'pgadd', label: '페이지 더하기', icon: 'plus' }];
  };
  function onMenu(id, r) {
    const w = S.items[id]; if (!isQuest(w)) return false;
    if (r === 'qsadd') { addQuest(id); return true; }
    if (r === 'qsgadd') { addGroup(id); return true; }
    if (r.startsWith('qsdue:')) { setW(id, { due: r.slice(6) === 'date' ? 'date' : 'dday' }, `기한 표시 — ${r.slice(6) === 'date' ? '날짜' : 'D-day'}`); return true; }
    if (r.startsWith('qsicm:')) { setW(id, { icm: r.slice(6) }, '메인 퀘스트 아이콘'); return true; }
    if (r.startsWith('qsics:')) { setW(id, { ics: r.slice(6) }, '서브 퀘스트 아이콘'); return true; }
    if (r.startsWith('qsf:')) { setFilt(id, r.slice(4)); return true; }
    if (r === 'qsclr') { const n = stat(w).d; if (n) change(id, `완료한 퀘스트 ${n}개를 지웠어요`, (nw, pg) => { pg.qs = pg.qs.filter(q => !q.d); }, { loud: true }); return true; }
    return false;
  }
  return { QI, isQuest, blankPage, pagesOf, qsOf, groupsOf, count, countText, stat, dueOf, fill, paint, mini, addQuest, editQuest, complete, star, place, addGroup, menuItems, onMenu };
})();
