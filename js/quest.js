/* ============================================================
   quest.js · 퀘스트(v8.3 — 작가 12/18 01:32 ‘게임의 퀘스트 창처럼(대신 좀 심플하고 우리 사이트에 어울리게) — 제목 · 기한(없을 수도 ·
             D-day나 날짜 중 위젯마다) · 간략한 내용 · 보상 · 실패 시 패널티 · 완료 / 취소(지우기 말고 완료를 미완으로) · ★ 즐겨찾기(우선) ·
             페이지 · 그룹 · Lv n(난이도) · 아이콘(메인 · 서브 따로) · 영상함 · 스크랩존에서도(나중에 인풋존에도)’)
   v8.4 새로 지음(작가 12/18 ‘퀘스트 보드 — 싹 다 다시 · 우리 사이트에 어울리게’): 기능 · 자료는 그대로, 모양은 작가 앱 결로 처음부터 —
     금빛 · 그라데이션 · 색 칠한 아이콘 판 · 난이도 색 · 도장 · 점선 단추를 다 걷고 종이 · 잉크 · 가는 선 · 단정해 제목 · 작가 앱 부품(탭 줄 · 그룹 띠 · .ibtn · 칩 · 창)만.
     위젯 { kind: 'quest', zone, x, y, w, h, z, hidden, name, pin?, due('dday' D-day · 'date' 날짜 — 위젯마다), icm(메인 아이콘) · ics(서브 아이콘),
            pages: [{ id, name, groups: [{ id, name, fold? }], qs: [{ id, t(제목), m(1 메인 · 없으면 서브), lv(난이도 0 = 안 보임), due('YYYY-MM-DD' · 없으면 기한 없음),
                     b(내용), r(보상), p(실패 시), star(★ — 그룹 맨 위), d(완료 1), da(완료한 날), g(그룹 id · 없으면 그룹 밖) }] }] }
     모양: 위 = 보기 탭 줄(전부 · 진행 중 · 완료 + 수 — 작가 앱 장 이름표 줄 결 · 이 기기 UI.qf) → 퀘스트 줄(가는 선으로 나눔 —
       아이콘(메인 = 먹 · 서브 = 옅은 먹) · 제목(메인은 굵게) · Lv 칩(작가 앱 .chip 결) · 기한(D-3 · 오늘은 포인트 색 · 지나면 붉게) · ★(포인트 색 — 그룹 맨 위))
       → 누르면 그 자리에서 펼침(내용 · 보상 · 실패 시 · [완료] = 작가 앱 먹 단추 · [고치기]) · 완료한 것 = 아이콘 자리에 초록 ✓ · 제목에 줄 · 완료한 날 · [완료 취소].
       그룹 = 작가 앱 트래커 그룹 머리 띠(옅은 먹 · ▸▾ · 단정해 이름 · 수 · 손을 올리면 ＋ ⋯). 아래 = ‘＋ 새 퀘스트’ · ‘＋ 그룹’(글 단추).
     퀘스트 창(새로 · 고치기) = 작가 앱 창 — 제목 · 종류 칩(메인 · 서브) · 난이도(− n + · 0 = 안 보임) · 기한(누르면 ‘언제 볼지’와 같은 작은 달력 — When.pickDate) ·
       그룹 칩 · 내용 · 보상 · 실패 시(브라우저 날짜 칸 · 숫자 칸 · 내림 목록은 쓰지 않음).
     차례: 그룹 밖 → 그룹(만든 차례 · 메뉴로 위아래) · 그룹 안에서는 ★ → 진행 중 → 완료 — 같은 칸 안은 손으로 옮긴 차례.
     손길: 줄 누르기 = 펼치기 · ★ 누르기 · 두 번 = 고치기 · 우클릭(손가락은 길게) = 메뉴 · 끌어서 차례 · 다른 그룹으로(포인트 색 줄 = 놓일 자리 · 그룹 머리에 놓으면 그 그룹 맨 위) ·
       그룹 머리 누르기 = 접기.
   v8.5(작가 12/18 17:11 · 17:13): 퀘스트에 칸 넷 더 — td(할 일 — 한 줄에 하나 · 줄바꿈으로 이은 글) · n(메모) · img(배너 그림 — scrap.js 저장소 그림 id · 정리는 Scrap.questRefs) · iy(그림의 보이는 자리 0 위 ~ 100 아래 · 50은 안 적음).
     b는 이름만 ‘내용’ → ‘개요’(같은 칸 — 이사 없음). 펼친 퀘스트 = 배너 그림 → 개요 → 할 일(번호 줄) → 메모(크림빛 쪽지) → 보상(옅은 초록 글자) · 실패 시(옅은 빨강 글자 — 적은 글은 기본색).
     퀘스트 창 = ‘퀘스트 한 장’(아래 dialog — 칸마다 제 생김새 · 제목 없이는 닫히지 않음).
   v8.6(작가 12/18 19:43): 창 이름 ‘퀘스트 고치기’ → ‘상세 내용’ · 줄의 아이콘(왕관 등)을 누르면 상세 내용 · 창은 화면 가운데가 아니라 퀘스트 위젯 오른쪽에 붙어 열림(‘게임의 퀘스트창처럼’ — 아래 dock)
     · 배너 그림 · 할 일은 상세 내용 창에서만(위젯의 펼친 줄 = 개요 · 메모 · 보상 · 실패 시 · [완료] [상세 내용]) · 상세 내용이 열린 줄에는 포인트 색 표시(.sel).
   ============================================================ */
Icons.UI.quest = '<path d="M7.5 4h10a2 2 0 0 1 2 2v1.6h-3.8"/><path d="M15.7 5.8v12.4a2 2 0 0 1-2 2H6.3a2 2 0 0 1-2-2v-1.4h9.4v1.4a2 2 0 0 0 2 2"/><path d="M7.5 4a2 2 0 0 0-2 2v10.8"/><path d="M9 9.2h3.6M9 12.6h3.6"/>';
Icons.UI.gift = '<rect x="4" y="9.5" width="16" height="10.5" rx="1.6"/><path d="M3.2 9.5h17.6M12 9.5V20"/><path d="M12 9.3c-1.4-3.4-5.6-3.9-5.6-1.5 0 1.2 1.6 1.5 5.6 1.5zM12 9.3c1.4-3.4 5.6-3.9 5.6-1.5 0 1.2-1.6 1.5-5.6 1.5z"/>';
if (!Icons.UI.more) Icons.UI.more = '<circle cx="6" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.4" fill="currentColor" stroke="none"/>';
if (!Icons.UI.clock) Icons.UI.clock = '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.4V12l3.1 2"/>';
if (!Icons.UI.minus) Icons.UI.minus = '<path d="M6 12h12"/>';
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
  const DONE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 7.8"/></svg>';
  const isQuest = w => !!w && w.kind === 'quest' && !w.trashed;
  const blankPage = () => ({ id: 'p1', name: '', groups: [], qs: [] });
  const pagesOf = w => (w && Array.isArray(w.pages) && w.pages.length ? w.pages : [blankPage()]);
  const pageOf = (w, pid) => { const ps = pagesOf(w), id = pid || Side.pidOf(w); return ps.find(p => p.id === id) || ps[0]; };
  const qsOf = (w, pid) => (pageOf(w, pid).qs || []).filter(q => q && q.id);
  const groupsOf = (w, pid) => (pageOf(w, pid).groups || []).filter(g => g && g.id);
  const qOf = (wid, qid) => { const w = S.items[wid]; return isQuest(w) ? qsOf(w).find(q => q.id === qid) || null : null; };
  const icOf = (w, q) => (q && q.m ? (QI[w.icm] ? w.icm : DEF.m) : (QI[w.ics] ? w.ics : DEF.s));
  const stat = (w, pid) => { const qs = isQuest(w) ? qsOf(w, pid) : []; return { n: qs.length, d: qs.filter(q => q.d).length }; };
  const count = w => stat(w).n;
  const countText = w => { const s = stat(w); return s.n ? `진행 ${s.n - s.d}${s.d ? ` · 완료 ${s.d}` : ''}` : ''; };
  const lvOf = q => Math.max(0, Math.min(99, Math.round(+(q && q.lv) || 0)));
  const tdOf = q => String((q && q.td) || '').split('\n').map(s => s.trim()).filter(Boolean);   // v8.5 할 일 — 한 줄에 하나
  const iyOf = q => { const v = q && q.iy != null ? +q.iy : 50; return isFinite(v) ? Math.max(0, Math.min(100, v)) : 50; };   // v8.5 배너 그림의 보이는 자리(위 0 ~ 아래 100 · 처음 = 가운데)
  const FN = { all: '전부', on: '진행 중', done: '완료' };
  const filtOf = wid => { const f = (UI.qf || {})[wid]; return FN[f] ? f : 'all'; };
  const open = new Set();   // 펼친 퀘스트(이 화면 동안)
  let showing = null;       // v8.6 상세 내용 창이 열려 있는 퀘스트 { wid, qid } — 그 줄에 표시(.sel)
  const TD_ROW = false;     // v8.6 할 일은 상세 내용 창에서만(작가 12/18 19:43 ‘퀘스트 위젯엔 일단은 안 보이게’) — 펼친 줄에도 보이게 하려면 true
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
  const dateTxt = d => `${d.getFullYear() !== new Date().getFullYear() ? String(d.getFullYear()).slice(2) + '.' : ''}${d.getMonth() + 1}/${d.getDate()} (${WD[d.getDay()]})`;
  const ddTxt = diff => (diff > 0 ? `D-${diff}` : diff === 0 ? 'D-day' : `D+${-diff}`);
  function dueOf(w, q) {
    const d = pd(q.due); if (!d) return null;
    const t0 = pd(today()), diff = Math.round((d - t0) / 86400000), date = dateTxt(d), dd = ddTxt(diff);
    const txt = w.due === 'date' ? date + (diff < 0 && !q.d ? ' 지남' : '') : dd;
    return { txt, alt: w.due === 'date' ? dd : date, cls: q.d ? 'off' : diff < 0 ? 'late' : diff === 0 ? 'today' : diff <= 3 ? 'soon' : '' };
  }
  const daTxt = s => { const d = pd(s); return d ? `${d.getMonth() + 1}/${d.getDate()}` : ''; };

  /* ---------- 그리기 ---------- */
  function fill(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return;
    b.classList.add('qs-b'); b._sig = '';
    b.innerHTML = `<div class="qs-flt sd-keep" role="tablist" aria-label="보기">${Object.keys(FN).map(f => `<button type="button" role="tab" data-f="${f}">${FN[f]}<span class="n"></span></button>`).join('')}</div>`
      + `<div class="qs-sc"><div class="qs-list sd-keep" role="list" aria-label="퀘스트"></div><p class="qs-empty"></p></div>`
      + `<div class="qs-f sd-keep"><button type="button" class="qs-add">${ic('plus')}<span>새 퀘스트</span></button><button type="button" class="qs-gadd">${ic('plus')}<span>그룹</span></button></div><div class="mb-pgs" role="tablist" aria-label="페이지"></div>`;
    wire(e, b);
    if (e.dataset) e.dataset.sig = '';
  }
  function qHtml(w, q) {
    const du = dueOf(w, q), lv = lvOf(q), op = open.has(q.id), k = icOf(w, q), kind = q.m ? '메인 퀘스트' : '서브 퀘스트';
    const right = q.d ? `<span class="qs-da">${q.da ? esc(daTxt(q.da)) + ' ' : ''}완료</span>` : du ? `<span class="qs-due ${du.cls}" data-tip="${esc(du.alt)}">${esc(du.txt)}</span>` : '';
    const sel = showing && showing.wid === w.id && showing.qid === q.id ? ' sel' : '';
    const row = `<div class="qs-row"><span class="qs-ic" role="button" tabindex="0" aria-label="${esc(q.t || '퀘스트')} — 상세 내용" data-tip="상세 내용" data-tip2="${q.d ? `완료한 ${kind}` : kind}">${q.d ? DONE : qsvg(k)}</span><span class="qs-t" data-tip="${esc(q.t)}" data-tipif=".qs-tt"><span class="qs-tt">${esc(q.t || '이름 없는 퀘스트')}</span></span>${lv ? `<span class="qs-lv" data-tip="난이도 Lv ${lv}"><i>Lv</i>${lv}</span>` : ''}${right}<button type="button" class="qs-star${q.star ? ' on' : ''}" aria-pressed="${q.star ? 'true' : 'false'}" aria-label="${q.star ? '★ 떼기' : '★ 붙이기 — 그룹 맨 위로'}" data-tip="${q.star ? '★ 떼기' : '★ — 그룹 맨 위로'}">${ic('star')}</button></div>`;
    if (!op) return `<div class="qs-q ${q.m ? 'm' : 's'}${q.d ? ' done' : ''}${q.star ? ' star' : ''}${sel}" role="listitem" data-q="${esc(q.id)}">${row}</div>`;
    const kv = (q.r ? `<div class="qs-rw"><i>${ic('gift')}보상</i><span>${esc(q.r)}</span></div>` : '') + (q.p ? `<div class="qs-pn"><i>${Icons.svg('alert', 'ic')}실패 시</i><span>${esc(q.p)}</span></div>` : '');
    const act = q.d
      ? `<span class="qs-clr">${DONE}${q.da ? `${esc(daTxt(q.da))}에 ` : ''}완료</span><span class="sp"></span><button type="button" class="ibtn qs-undo">${ic('redo')}<span>완료 취소</span></button><button type="button" class="ibtn qs-ed">${ic('side')}<span>상세 내용</span></button>`
      : `<button type="button" class="ibtn primary qs-done">${DONE}<span>완료</span></button><button type="button" class="ibtn qs-ed">${ic('side')}<span>상세 내용</span></button>`;
    // 펼친 줄 = 개요(전의 ‘내용’ — 같은 칸 b) · 메모(크림빛 쪽지) · 보상 · 실패 시. v8.6 배너 그림 · 할 일은 여기 두지 않음(상세 내용 창에서만 — 작가 12/18 19:43)
    const td = TD_ROW ? tdOf(q) : [];
    const more = (q.b ? `<p class="qs-body">${esc(q.b)}</p>` : '') + (td.length ? `<ol class="qs-td" aria-label="할 일">${td.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : '') + (q.n ? `<p class="qs-memo">${esc(q.n)}</p>` : '');
    const det = `<div class="qs-det">${more}${kv ? `<div class="qs-kv${more ? '' : ' top'}">${kv}</div>` : ''}${!more && !kv ? '<p class="qs-none">아이콘을 누르면 상세 내용 — 개요 · 할 일 · 메모 · 보상을 적어요</p>' : ''}<div class="qs-act">${act}</div></div>`;
    return `<div class="qs-q ${q.m ? 'm' : 's'}${q.d ? ' done' : ''}${q.star ? ' star' : ''}${sel} open" role="listitem" data-q="${esc(q.id)}">${row}${det}</div>`;
  }
  const bucket = q => (q.d ? 2 : q.star ? 0 : 1);
  const sorted = qs => qs.map((q, i) => [q, i]).sort((a, b) => bucket(a[0]) - bucket(b[0]) || a[1] - b[1]).map(x => x[0]);
  function paint(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return; if (!b.classList.contains('qs-b')) fill(e, w);
    const pid = Side.pidOf(w), qs = qsOf(w, pid), gs = groupsOf(w, pid), f = filtOf(w.id), ps = pagesOf(w);
    const sig = JSON.stringify([pid, qs, gs, f, w.due || '', w.icm || '', w.ics || '', [...open].filter(id => qs.some(q => q.id === id)), today(), ps.map(p => [p.id, p.name || '']), showing && showing.wid === w.id ? showing.qid : '']);
    if (b._sig === sig) return; b._sig = sig;
    const vis = q => f === 'all' || (f === 'done' ? !!q.d : !q.d), gids = new Set(gs.map(g => g.id));
    const loose = sorted(qs.filter(q => !gids.has(q.g) && vis(q)));
    let h = loose.map(q => qHtml(w, q)).join('');
    gs.forEach(g => {
      const in0 = qs.filter(q => q.g === g.id), sh = sorted(in0.filter(vis)), dn = in0.filter(q => q.d).length;
      h += `<div class="qs-gh${g.fold ? ' fold' : ''}" data-g="${esc(g.id)}"><button type="button" class="qs-gf" aria-label="${g.fold ? '펼치기' : '접기'}" aria-expanded="${g.fold ? 'false' : 'true'}">${ic('chevron')}</button><b>${esc(g.name || '그룹')}</b><span class="qs-gn">${in0.length ? `${dn}/${in0.length}` : ''}</span><button type="button" class="qs-gp" data-tip="이 그룹에 퀘스트" aria-label="이 그룹에 퀘스트 더하기">${ic('plus')}</button><button type="button" class="qs-gm" data-tip="그룹 메뉴" aria-label="그룹 메뉴">${ic('more')}</button></div>`;
      if (!g.fold) h += sh.length ? sh.map(q => qHtml(w, q)).join('') : `<p class="qs-g0" data-g="${esc(g.id)}">${in0.length ? `${FN[f]} 퀘스트가 없어요` : '비어 있어요 — 퀘스트를 끌어다 놓거나 ＋'}</p>`;
    });
    $('.qs-list', b).innerHTML = h;
    const s = stat(w, pid), cnt = { all: s.n, on: s.n - s.d, done: s.d };
    $$('.qs-flt button', b).forEach(x => { const on = x.dataset.f === f; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); $('.n', x).textContent = cnt[x.dataset.f] ? String(cnt[x.dataset.f]) : ''; });
    const em = $('.qs-empty', b), none = !qs.length && !gs.length; em.hidden = !none && !!h; b.classList.toggle('qs-none0', none);
    em.innerHTML = none ? `${qsvg(QI[w.icm] ? w.icm : DEF.m, 'ic qs-e-ic')}<span>아직 퀘스트가 없어요</span><small>아래 ‘새 퀘스트’로 제목 · 기한 · 보상 · 실패 시를 적어요</small>` : `<span>${FN[f]} 퀘스트가 없어요</span>`;
    const pg = $('.mb-pgs', b); pg.innerHTML = Side.pagesHtml(w);
  }
  // 화 보드 카드 · 작은 그림 — 진행 중인 것 셋까지(★ 먼저)
  function mini(w, n = 3) {
    const qs = sorted(qsOf(w).filter(q => !q.d)); const s = stat(w);
    if (!s.n) return '<p class="mb-mini0">빈 퀘스트</p>';
    return `<ul class="qs-mini">${qs.slice(0, n).map(q => { const du = dueOf(w, q), lv = lvOf(q); return `<li class="${q.m ? 'm' : 's'}${q.star ? ' star' : ''}">${qsvg(icOf(w, q))}<span>${esc(q.t)}</span>${lv ? `<em>Lv ${lv}</em>` : ''}${du ? `<i class="${du.cls}">${esc(du.txt)}</i>` : ''}</li>`; }).join('')}${!qs.length ? '<li class="more">다 완료했어요</li>' : qs.length > n ? `<li class="more">… ${qs.length - n}개 더</li>` : ''}</ul>`;
  }

  /* ---------- 손길 ---------- */
  function repaint(wid) { const w = S.items[wid]; $$(`[data-wb="${CSS.escape(wid)}"]`).forEach(e => { const b = $(':scope > .wbw-b', e); if (b) b._sig = ''; if (w && (e.classList.contains('wbw') || e.classList.contains('sd-w'))) paint(e, w); }); }
  function wire(e, b) {
    if (b._qw) return; b._qw = 1;
    const wid = () => e.dataset.wb, list = $('.qs-list', b);
    list.addEventListener('click', ev => {
      const gh = ev.target.closest('.qs-gh');
      if (gh) { ev.stopPropagation(); const g = gh.dataset.g; if (ev.target.closest('.qs-gp')) addQuest(wid(), { g }, e); else if (ev.target.closest('.qs-gm')) { const r = ev.target.closest('.qs-gm').getBoundingClientRect(); groupMenu(wid(), g, r.left, r.bottom + 4, e); } else foldGroup(wid(), g); return; }
      const qe = ev.target.closest('.qs-q'); if (!qe) return; ev.stopPropagation(); const qid = qe.dataset.q;
      if (ev.target.closest('.qs-star')) { star(wid(), qid); return; }
      if (ev.target.closest('.qs-done')) { complete(wid(), qid, true); return; }
      if (ev.target.closest('.qs-undo')) { complete(wid(), qid, false); return; }
      if (ev.target.closest('.qs-ed') || ev.target.closest('.qs-ic')) { editQuest(wid(), qid, e); return; }   // v8.6 아이콘(왕관 등) = 상세 내용(작가 12/18 19:43) — 줄은 펼치지 않음
      if (ev.target.closest('.qs-row')) {   // 두 번 누르기 = 상세 내용 — 첫 누르기가 펼치며 줄을 새로 그려 dblclick이 줄에 닿지 않으므로 둘째 누르기(detail 2)로 알아봄 · 첫 누르기의 펼침은 되돌림
        if (ev.detail === 2) { toggleOpen(wid(), qid); editQuest(wid(), qid, e); return; }
        if (ev.detail > 2) return;
        toggleOpen(wid(), qid);
      }
    });
    list.addEventListener('keydown', ev => {   // 아이콘에 초점을 두고 Enter · 스페이스 = 상세 내용
      const i = ev.target.closest && ev.target.closest('.qs-ic'); if (!i || (ev.key !== 'Enter' && ev.key !== ' ')) return;
      ev.preventDefault(); ev.stopPropagation(); const qe = i.closest('.qs-q'); if (qe) editQuest(wid(), qe.dataset.q, e);
    });
    list.addEventListener('contextmenu', ev => {
      const gh = ev.target.closest('.qs-gh'); if (gh) { ev.preventDefault(); ev.stopPropagation(); groupMenu(wid(), gh.dataset.g, ev.clientX, ev.clientY, e); return; }
      const qe = ev.target.closest('.qs-q'); if (!qe) return; ev.preventDefault(); ev.stopPropagation(); qMenu(wid(), qe.dataset.q, ev.clientX, ev.clientY, e);
    });
    U.longPress(list, ev => { const t = ev.target; const gh = t.closest && t.closest('.qs-gh'); if (gh) { groupMenu(wid(), gh.dataset.g, ev.clientX, ev.clientY, e); return; } const qe = t.closest && t.closest('.qs-q'); if (qe) qMenu(wid(), qe.dataset.q, ev.clientX, ev.clientY, e); });
    b.addEventListener('click', ev => {
      const fb = ev.target.closest('.qs-flt button'); if (fb) { ev.stopPropagation(); setFilt(wid(), fb.dataset.f); return; }
      if (ev.target.closest('.qs-add')) { ev.stopPropagation(); addQuest(wid(), {}, e); return; }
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
  // 끌기 — 손을 따라오는 이름표 알약(작가 앱 트래커 .tk-ghost 결) · 놓일 자리 = 포인트 색 줄
  function dragStart(list, down) {
    const qe = down && down.qe; if (!qe || !list.contains(qe)) return null;
    const w = S.items[list.closest('[data-wb]').dataset.wb], q = w && qsOf(w).find(x => x.id === qe.dataset.q); if (!q) return null;
    const g = el(`<div class="qs-ghost">${q.d ? DONE : qsvg(icOf(w, q))}<span>${esc(q.t || '퀘스트')}</span></div>`); document.body.appendChild(g);
    qe.classList.add('qs-src'); const mark = el('<i class="qs-mark" aria-hidden="true"></i>'); list.appendChild(mark);
    document.body.classList.add('vb-dragging');
    return { list, qe, g, mark, tgt: null };
  }
  function dragMove(s, m) {
    s.g.style.transform = `translate(${Math.round(m.clientX + 12)}px,${Math.round(m.clientY - 14)}px)`;
    const lr = s.list.getBoundingClientRect(), xs = $$('.qs-q:not(.qs-src), .qs-gh, .qs-g0', s.list); if (!xs.length) return;
    let best = null, bd = Infinity;
    xs.forEach(x => { const r = x.getBoundingClientRect(), d = m.clientY < r.top ? r.top - m.clientY : m.clientY > r.bottom ? m.clientY - r.bottom : 0; if (d < bd) { bd = d; best = { x, r }; } });
    const { x, r } = best; let y;
    if (x.classList.contains('qs-q')) { const after = m.clientY > r.top + r.height / 2; s.tgt = { q: x.dataset.q, after }; y = after ? r.bottom : r.top; }
    else { s.tgt = { g: x.dataset.g }; y = r.bottom; }
    s.mark.style.top = (y - lr.top - 1.25) + 'px'; s.mark.classList.add('on');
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
      else { const g = tgt.g || ''; if (g) q.g = g; else delete q.g; const j = pg.qs.findIndex(x => (x.g || '') === g); pg.qs.splice(j >= 0 ? j : pg.qs.length, 0, q); const gg = g && pg.groups.find(x => x.id === g); if (gg) delete gg.fold; }
    });
  }
  function nudge(wid, qid, d) {
    const w = S.items[wid], q = qOf(wid, qid); if (!w || !q) return;
    const same = sorted(qsOf(w).filter(x => (x.g || '') === (q.g || '') && bucket(x) === bucket(q))), i = same.findIndex(x => x.id === qid), o = same[i + d]; if (!o) return;
    place(wid, qid, { q: o.id, after: d > 0 });
  }
  function toggleOpen(wid, qid) {
    const on = !open.has(qid); if (on) open.add(qid); else open.delete(qid); repaint(wid);
    if (on) requestAnimationFrame(() => $$(`[data-wb="${CSS.escape(wid)}"] .qs-q[data-q="${CSS.escape(qid)}"]`).forEach(qe => {   // 펼친 것이 칸 아래로 숨으면 칸 안에서만 굴려 보이게
      const sc = qe.closest('.qs-sc'); if (!sc || sc.scrollHeight <= sc.clientHeight + 1) return;
      const r = qe.getBoundingClientRect(), c = sc.getBoundingClientRect();
      if (r.bottom > c.bottom) sc.scrollTop += Math.min(r.bottom - c.bottom + 6, r.top - c.top);
    }));
  }
  function setFilt(wid, f) { if (!FN[f]) return; UI.qf = Object.assign({}, UI.qf || {}, { [wid]: f }); if (f === 'all') delete UI.qf[wid]; saveUI(); repaint(wid); }
  function star(wid, qid) { const q = qOf(wid, qid); if (!q) return; change(wid, null, (nw, pg) => { const x = pg.qs.find(y => y.id === qid); if (!x) return false; if (x.star) delete x.star; else x.star = 1; }); }
  function complete(wid, qid, on) {
    const q = qOf(wid, qid); if (!q || !!q.d === !!on) return;
    change(wid, null, (nw, pg) => { const x = pg.qs.find(y => y.id === qid); if (!x) return false; if (on) { x.d = 1; x.da = today(); } else { delete x.d; delete x.da; } });
    if (on) { U.toast(`퀘스트 완료 — ‘${short(q.t, 16)}’${q.r ? ` · 보상: ${short(q.r, 22)}` : ''}`, 3400, { label: '완료 취소', fn: () => complete(wid, qid, false) }); requestAnimationFrame(() => $$(`.qs-q[data-q="${CSS.escape(qid)}"] .qs-ic`).forEach(x => { x.classList.remove('pop'); void x.offsetWidth; x.classList.add('pop'); })); }
    else U.toast(`‘${short(q.t, 16)}’ — 다시 진행 중`, 2200);
  }
  function delQuest(wid, qid) { const q = qOf(wid, qid); if (!q) return; open.delete(qid); change(wid, `‘${short(q.t) || '퀘스트'}’ 퀘스트를 지웠어요`, (nw, pg) => { pg.qs = pg.qs.filter(x => x.id !== qid); }, { loud: true }); }
  function foldGroup(wid, gid) { change(wid, null, (nw, pg) => { const g = pg.groups.find(x => x.id === gid); if (!g) return false; if (g.fold) delete g.fold; else g.fold = 1; }); }
  async function addGroup(wid) {
    const w = S.items[wid]; if (!isQuest(w)) return null;
    const v = await U.prompt('새 그룹', '그룹 이름', `그룹 ${groupsOf(w).length + 1}`, '만들기'); if (v == null) return null;
    const id = U.uid('g'); change(wid, null, (nw, pg) => { pg.groups.push({ id, name: String(v).trim().slice(0, 40) || '그룹' }); }); return id;
  }
  async function groupMenu(wid, gid, x, y, anchor) {
    const w = S.items[wid], gs = w ? groupsOf(w) : [], i = gs.findIndex(g => g.id === gid), g = gs[i]; if (!g) return;
    const n = qsOf(w).filter(q => q.g === gid).length;
    const r = await U.menu([{ header: g.name || '그룹' }, { id: 'add', label: '이 그룹에 퀘스트', icon: 'plus' }, { id: 'ren', label: '이름 바꾸기', icon: 'edit' }, { id: 'fold', label: g.fold ? '펼치기' : '접기', icon: 'down' }, 'sep', { id: 'up', label: '위로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '아래로', icon: 'down', dim: i >= gs.length - 1 }, 'sep', { id: 'del', label: '그룹 풀기', icon: 'trash', danger: true, hint: n ? `퀘스트 ${n}개는 그룹 밖으로` : '' }], x, y);
    if (r === 'add') addQuest(wid, { g: gid }, anchor);
    else if (r === 'ren') { const v = await U.prompt('그룹 이름', '이름', g.name || ''); if (v != null) change(wid, null, (nw, pg) => { const q = pg.groups.find(z => z.id === gid); if (!q) return false; q.name = String(v).trim().slice(0, 40) || '그룹'; }); }
    else if (r === 'fold') foldGroup(wid, gid);
    else if (r === 'up' || r === 'down') change(wid, null, (nw, pg) => { const j = pg.groups.findIndex(z => z.id === gid), k = j + (r === 'up' ? -1 : 1); if (j < 0 || k < 0 || k >= pg.groups.length) return false; const [z] = pg.groups.splice(j, 1); pg.groups.splice(k, 0, z); });
    else if (r === 'del') change(wid, `‘${short(g.name)}’ 그룹을 풀었어요`, (nw, pg) => { pg.groups = pg.groups.filter(z => z.id !== gid); pg.qs.forEach(q => { if (q.g === gid) delete q.g; }); }, { loud: true });
  }
  /* ---------- 퀘스트 창(만들기 · 고치기) — v8.5 ‘퀘스트 한 장’ ----------
     작가 12/18 17:11 ‘인터넷 아무 창이나 가져온 것 같다 · 제목이 안 적혀 있으면 어디에 뭘 적는지 모를 정도 · 칸마다 구분되고 특색 있게 · 조잡하지 않게(기한 달력은 그대로)’
        + 17:13 ‘상단에 이미지 첨부(이미지 배너 느낌) · 개요 · 할 일 · 메모 따로따로’.
     틀(머리 · 닫기 · 아래 단추 · Esc)은 작가 앱 창(U.dialog) 그대로 — 안은 ‘라벨 + 같은 네모’를 걷고 칸마다 제 생김새로:
       배너(점선 자리 → 그림 · 끌어서 보이는 자리) · 제목(단정해 큰 글 + 먹 밑줄 · 앞에 종류 아이콘) · 속성 줄(종류 = 알약 둘 · 난이도 = Lv 칩에 − ＋ · 기한 = 달력 칩)
       · 그룹 칩 · 개요(왼쪽 줄 선 — 본문 한 단락) · 할 일(번호 줄 — Enter로 다음 줄) · 메모(크림빛 쪽지 — 조각글과 같은 색) · 보상(옅은 초록 칸) | 실패 시(옅은 빨강 칸).
     배너 그림은 고를 때 줄여서 보여만 주고 [저장]에서 저장소에(Scrap.keepData) — 취소하면 남는 것이 없음. */
  const dueBtn = k => { const d = pd(k); if (!d) return `${Icons.svg('calendar', 'ic')}<span class="v none">기한 없음</span>`; const diff = Math.round((d - pd(today())) / 86400000); return `${Icons.svg('calendar', 'ic')}<span class="v">${esc(dateTxt(d))}</span><span class="h ${diff < 0 ? 'late' : diff === 0 ? 'today' : diff <= 3 ? 'soon' : ''}">${esc(ddTxt(diff))}</span>`; };
  const TD_MAX = 30;
  /* v8.6 창의 자리 — 퀘스트 위젯 오른쪽에 붙여 엶(작가 12/18 19:43 ‘팝업 창은 창 가운데가 아니라 퀘스트창 우측에 붙어서 · 게임의 퀘스트창처럼’).
     작가 앱 그룹 색 창(.wbhue — groups.js color)과 같은 길: 바탕을 칠하지 않고(.backdrop.see) 창을 고른 자리에 둠 — 창 밖 누르기 · Esc는 그대로.
     오른쪽에 자리(400 이상)가 없으면 왼쪽 · 양쪽 다 없거나 좁은 화면(760 이하 — 폰)이면 전처럼 가운데(바탕도 전처럼). 위는 위젯 위 끝에 맞추되 화면 안으로.
     창 폭 480(속성 줄 알약 셋이 한 줄에 드는 폭) · 자리가 모자라면 400까지 줄임 · 창 키가 바뀌거나(할 일 줄 · 배너) 창 크기가 바뀌면 다시 놓음. */
  const DOCK = { w: 480, min: 400, gap: 8, pad: 12 };
  const hostOf = (wid, pref) => (pref && pref.isConnected && pref.getClientRects().length ? pref : $$(`[data-wb="${CSS.escape(wid)}"]`).find(x => x.getClientRects().length && $('.qs-list', x)) || null);
  function dock(d, host) {
    const bd = d.parentElement; if (!bd) return () => {};
    const go = () => {
      if (!d.isConnected) return;
      const r = host && host.isConnected && host.getClientRects().length ? host.getBoundingClientRect() : null, vw = innerWidth, vh = innerHeight;
      let side = '', w = 0, x = 0;
      if (r && vw > 760) {
        const rt = vw - DOCK.pad - r.right - DOCK.gap, lt = r.left - DOCK.gap - DOCK.pad;
        const uw = Math.max(DOCK.min, (typeof WinSize !== 'undefined' && WinSize.wOf(d, 'quest')) || DOCK.w);   // v9.7.1 끌어서 정한 폭(없으면 480)
        if (rt >= DOCK.min) { side = 'r'; w = Math.min(uw, rt); x = r.right + DOCK.gap; }
        else if (lt >= DOCK.min) { side = 'l'; w = Math.min(uw, lt); x = r.left - DOCK.gap - w; }
      }
      bd.classList.toggle('see', !!side); bd.classList.toggle('qs-bd', !!side);
      if (!side) { delete d.dataset.side; d.style.left = d.style.top = d.style.width = ''; return; }
      d.dataset.side = side; d.style.width = Math.round(w) + 'px'; d.style.left = Math.round(x) + 'px';
      d.style.top = Math.round(Math.max(DOCK.pad, Math.min(r.top, vh - d.offsetHeight - DOCK.pad))) + 'px';
    };
    let t = 0; const later = () => { clearTimeout(t); t = setTimeout(go, 120); };
    go(); addEventListener('resize', later); d.addEventListener('vb-winsize', go);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(go) : null; if (ro) ro.observe(d);
    return () => { clearTimeout(t); removeEventListener('resize', later); if (ro) ro.disconnect(); };
  }
  function dialog(wid, q, isNew, anchor) {
    const w = S.items[wid]; if (!isQuest(w)) return Promise.resolve(null);
    const gs = groupsOf(w), mk = (QI[w.icm] ? w.icm : DEF.m), sk = (QI[w.ics] ? w.ics : DEF.s);
    let lv = lvOf(q), due = pd(q.due) ? q.due : '', img = q.img || '', iy = iyOf(q), pend = null, read = () => ({});
    const offs = [], off = () => offs.splice(0).forEach(f => f());
    const g0 = gs.some(g => g.id === q.g) ? q.g : '';
    const tdRow = nw => `<li class="qs-tdr${nw ? ' new' : ''}"><i class="n" aria-hidden="true"></i><textarea rows="1" maxlength="200" spellcheck="false" aria-label="${nw ? '할 일 추가' : '할 일'}"${nw ? ' placeholder="할 일 추가 — 쓰고 Enter"' : ''}></textarea><button type="button" class="qs-tdx" tabindex="-1" aria-label="이 줄 지우기" data-tip="이 줄 지우기">${ic('x')}</button></li>`;
    const body = `<div class="qs-sheet">`
      + `<div class="qs-bnf" data-s="none"><button type="button" class="qs-bnadd">${ic('image')}<b>배너 그림</b><span>눌러서 고르기 · 끌어 놓기 · 붙여넣기</span></button>`
      + `<div class="qs-bnp" hidden><img alt="" draggable="false"><span class="qs-bnh" aria-hidden="true">${ic('move')}끌어서 보이는 자리 맞추기</span><span class="qs-bnb"><button type="button" class="qs-bnch">${ic('image')}<span>바꾸기</span></button><button type="button" class="qs-bnrm">${ic('x')}<span>빼기</span></button></span></div></div>`
      + `<div class="qs-hd"><span class="qs-kic" aria-hidden="true"></span><input id="f-t" class="qs-tin" type="text" maxlength="120" autocomplete="off" spellcheck="false" placeholder="퀘스트 제목" aria-label="퀘스트 제목" value="${esc(q.t || '')}"></div>`
      + `<div class="qs-props"><input type="hidden" id="f-m" value="${q.m ? '1' : '0'}"><div class="qs-kind" role="radiogroup" aria-label="종류"><button type="button" role="radio" data-v="1">${qsvg(mk)}<span>메인</span></button><button type="button" role="radio" data-v="0">${qsvg(sk)}<span>서브</span></button></div>`
      + `<div class="qs-lvf" data-tip="난이도" data-tip2="0이면 줄에 안 보여요"><button type="button" class="qs-lvb" data-d="-1" aria-label="난이도 낮추기">${ic('minus')}</button><label class="qs-lvc"><i>Lv</i><input id="f-lv" class="qs-lvin" type="text" inputmode="numeric" maxlength="2" value="${lv}" aria-label="난이도 Lv" autocomplete="off"></label><button type="button" class="qs-lvb" data-d="1" aria-label="난이도 높이기">${ic('plus')}</button></div>`
      + `<button type="button" class="qs-duef" id="f-due" aria-label="기한">${dueBtn(due)}</button></div>`
      + (gs.length ? `<div class="qs-grp"><span class="qs-gl">${ic('frame')}그룹</span><input type="hidden" id="f-g" value="${esc(g0)}"><div class="chips-f" role="radiogroup" aria-label="그룹"><button type="button" data-v="">없음</button>${gs.map(g => `<button type="button" data-v="${esc(g.id)}">${esc(g.name || '그룹')}</button>`).join('')}</div></div>` : '')
      + `<section class="qs-sec k-b"><h4 class="qs-cap">${ic('lines')}<span>개요</span></h4><textarea id="f-b" rows="1" maxlength="1200" aria-label="개요" placeholder="무엇을 위한 퀘스트인지 — 한두 줄"></textarea></section>`
      + `<section class="qs-sec k-td"><h4 class="qs-cap">${Icons.svg('list', 'ic')}<span>할 일</span></h4><ol id="f-td" class="qs-tde" aria-label="할 일"></ol></section>`
      + `<section class="qs-sec k-n"><h4 class="qs-cap">${Icons.svg('memo', 'ic')}<span>메모</span></h4><textarea id="f-n" rows="2" maxlength="1200" aria-label="메모" placeholder="잊지 않게 적어 둘 것"></textarea></section>`
      + `<div class="qs-out"><label class="qs-oc rw"><span class="qs-cap">${ic('gift')}<span>보상</span></span><input id="f-r" type="text" maxlength="200" autocomplete="off" placeholder="예: 좋아하는 케이크" value="${esc(q.r || '')}"></label>`
      + `<label class="qs-oc pn"><span class="qs-cap">${Icons.svg('alert', 'ic')}<span>실패 시</span></span><input id="f-p" type="text" maxlength="200" autocomplete="off" placeholder="예: 주말 자유 시간 반납" value="${esc(q.p || '')}"></label></div>`
      + `</div>`;
    return U.dialog({ title: isNew ? '새 퀘스트' : '상세 내용', cls: 'qs-dlg', ok: isNew ? '더하기' : '저장', body, focus: isNew,   // v8.6 상세 내용(있던 퀘스트)은 보는 것이 먼저 — 칸에 커서를 두지 않음(새 퀘스트만 제목 칸에) · 손가락 화면에서도 자판이 바로 튀어나오지 않음
      extra: isNew ? [] : [{ id: 'del', label: '지우기', icon: 'trash', danger: true }],
      onMount: (d, done) => {
        const $d = s => $(s, d), grow = ta => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
        offs.push(dock(d, hostOf(wid, anchor)));   // v8.6 퀘스트 위젯 오른쪽에 붙여 엶
        // 종류 — 알약 둘 · 제목 앞 아이콘이 따라 바뀜
        const mIn = $d('#f-m'), kic = $d('.qs-kic');
        const drawM = () => { const on = mIn.value === '1'; $$('.qs-kind button', d).forEach(b => { const s = b.dataset.v === mIn.value; b.classList.toggle('on', s); b.setAttribute('aria-checked', String(s)); }); kic.innerHTML = qsvg(on ? mk : sk); kic.classList.toggle('m', on); };
        $$('.qs-kind button', d).forEach(b => b.addEventListener('click', () => { mIn.value = b.dataset.v; drawM(); })); drawM();
        // 그룹 칩
        const gIn = $d('#f-g');
        if (gIn) { const bs = $$('.qs-grp .chips-f button', d), drawG = () => bs.forEach(b => { const s = b.dataset.v === gIn.value; b.classList.toggle('on', s); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(s)); }); bs.forEach(b => b.addEventListener('click', () => { gIn.value = b.dataset.v; drawG(); })); drawG(); }
        // 난이도 — Lv 칩에 − ＋ (0 = 흐리게: 줄에 안 보임)
        const li = $d('#f-lv'), lvf = $d('.qs-lvf'), set = v => { lv = Math.max(0, Math.min(99, Math.round(+v || 0))); li.value = String(lv); lvf.classList.toggle('zero', !lv); };
        $$('.qs-lvb', d).forEach(x => x.addEventListener('click', () => set(lv + +x.dataset.d)));
        li.addEventListener('input', () => { const t = li.value.replace(/\D/g, '').slice(0, 2); li.value = t; lv = Math.min(99, +t || 0); lvf.classList.toggle('zero', !lv); });
        li.addEventListener('keydown', ev => { if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') { ev.preventDefault(); set(lv + (ev.key === 'ArrowUp' ? 1 : -1)); } });
        li.addEventListener('focus', () => li.select()); li.addEventListener('blur', () => set(lv)); lvf.classList.toggle('zero', !lv);
        // 기한 — 누르면 작은 달력(When.pickDate)
        const db = $d('#f-due');
        db.addEventListener('click', ev => { ev.preventDefault(); When.pickDate({ value: due, anchor: db, label: '퀘스트 기한', clear: '기한 없애기', onPick: k => { due = k; db.innerHTML = dueBtn(due); db.classList.toggle('set', !!due); } }); });
        db.classList.toggle('set', !!due);
        // 개요 · 메모 — 쓰는 만큼 자람
        const bIn = $d('#f-b'), nIn = $d('#f-n'); bIn.value = q.b || ''; nIn.value = q.n || '';
        [bIn, nIn].forEach(ta => { ta.addEventListener('input', () => grow(ta)); grow(ta); });
        // 할 일 — 번호 줄. 맨 아래는 늘 새 줄 칸(＋) · 쓰면 번호 줄이 되고 그 아래 새 칸 · Enter = 다음 줄(글 가운데면 나눔) · 빈 줄에서 ← 지우기 = 줄 지움 · 여러 줄 붙여넣기 = 줄마다
        const ol = $d('#f-td'), rowsOf = () => $$('.qs-tdr', ol), taOf = r => $('textarea', r), isNw = r => r.classList.contains('new');
        const mkRow = (t, nw) => { const r = el(tdRow(nw)); taOf(r).value = t || ''; return r; };
        const renum = () => rowsOf().forEach((r, i) => { const n = $('.n', r); if (isNw(r)) n.innerHTML = ic('plus'); else n.textContent = String(i + 1); });
        const full = () => rowsOf().filter(r => !isNw(r)).length >= TD_MAX;
        const ensureNew = () => { const rs = rowsOf(), last = rs[rs.length - 1]; if (full()) { if (last && isNw(last)) last.remove(); return; } if (!last || !isNw(last)) ol.appendChild(mkRow('', true)); };
        const tidy = () => { ensureNew(); renum(); };
        const caret = (ta, at) => { ta.focus(); const n = at == null ? ta.value.length : at; ta.setSelectionRange(n, n); };
        const promote = r => { r.classList.remove('new'); const ta = taOf(r); ta.removeAttribute('placeholder'); ta.setAttribute('aria-label', '할 일'); tidy(); };
        tdOf(q).slice(0, TD_MAX).forEach(t => ol.appendChild(mkRow(t, false))); tidy(); rowsOf().forEach(r => grow(taOf(r)));
        ol.addEventListener('input', ev => { const ta = ev.target.closest('textarea'); if (!ta) return; const r = ta.closest('.qs-tdr'); if (/[\r\n]/.test(ta.value)) ta.value = ta.value.replace(/\s*[\r\n]+\s*/g, ' '); grow(ta); if (isNw(r) && ta.value.trim()) promote(r); });
        ol.addEventListener('keydown', ev => {
          const ta = ev.target.closest('textarea'); if (!ta || ev.isComposing || ev.keyCode === 229) return;
          const r = ta.closest('.qs-tdr'), rs = rowsOf(), i = rs.indexOf(r), a = ta.selectionStart, b = ta.selectionEnd;
          if (ev.key === 'Enter') {
            ev.preventDefault(); if (isNw(r)) return;
            const head = ta.value.slice(0, a).trim(), tail = ta.value.slice(b).trim();
            if (head && tail && !full()) { ta.value = head; grow(ta); const r2 = mkRow(tail, false); r.after(r2); tidy(); grow(taOf(r2)); caret(taOf(r2), 0); }
            else if (rs[i + 1] && (isNw(rs[i + 1]) || !tail)) { if (!isNw(rs[i + 1]) && !full()) { const r2 = mkRow('', false); r.after(r2); tidy(); caret(taOf(r2)); } else caret(taOf(rs[i + 1])); }
          }
          else if (ev.key === 'Backspace' && a === 0 && b === 0 && i > 0 && (!ta.value || isNw(r))) { ev.preventDefault(); const pv = taOf(rs[i - 1]); if (!isNw(r)) { r.remove(); tidy(); } caret(pv); }
          else if (ev.key === 'ArrowUp' && a === 0 && b === 0 && i > 0) { ev.preventDefault(); caret(taOf(rs[i - 1])); }
          else if (ev.key === 'ArrowDown' && a === ta.value.length && rs[i + 1]) { ev.preventDefault(); caret(taOf(rs[i + 1])); }
        });
        ol.addEventListener('focusout', ev => { const ta = ev.target.closest('textarea'); if (!ta) return; const r = ta.closest('.qs-tdr'); ta.value = ta.value.trim(); grow(ta); if (!isNw(r) && !ta.value) setTimeout(() => { if (r.isConnected && !taOf(r).value && document.activeElement !== taOf(r)) { r.remove(); tidy(); } }, 0); });
        ol.addEventListener('paste', ev => {
          const ta = ev.target.closest('textarea'); if (!ta) return; const t = ev.clipboardData ? ev.clipboardData.getData('text/plain') : ''; const ls = String(t).split(/\r?\n/).map(s => s.replace(/^\s*(?:[-–—•·*▪☐☑□■]|\d{1,2}[.)])\s+/, '').trim()).filter(Boolean); if (ls.length < 2) return;
          ev.preventDefault(); const r = ta.closest('.qs-tdr'); let cur = r;
          ta.value = (ta.value.slice(0, ta.selectionStart) + ls[0]).slice(0, 200); grow(ta); if (isNw(r)) promote(r);
          ls.slice(1).forEach(s => { if (full()) return; const r2 = mkRow(s.slice(0, 200), false); cur.after(r2); cur = r2; }); tidy(); rowsOf().forEach(x => grow(taOf(x))); caret(taOf(cur));
        });
        ol.addEventListener('click', ev => { const x = ev.target.closest('.qs-tdx'); if (!x) return; const r = x.closest('.qs-tdr'), rs = rowsOf(), nx = rs[rs.indexOf(r) + 1]; r.remove(); tidy(); const go = nx && nx.isConnected ? nx : rowsOf().pop(); if (go) caret(taOf(go)); });
        // 배너 그림 — 점선 자리(눌러서 고르기 · 창 어디에나 끌어 놓기 · 붙여넣기) → 그림(끌어서 보이는 자리 · 바꾸기 · 빼기)
        const bnf = $d('.qs-bnf'), bnp = $d('.qs-bnp'), bim = $('img', bnp), add = $d('.qs-bnadd');
        const over = () => { const nw = bim.naturalWidth, nh = bim.naturalHeight; return nw && nh ? Math.max(0, bnp.clientWidth * nh / nw - bnp.clientHeight) : 0; };
        const canMove = () => { const on = over() > 2; bnp.classList.toggle('mv', on); if (on) { bnp.tabIndex = 0; bnp.setAttribute('aria-label', '배너 그림 — 끌어서(또는 ↑ ↓) 보이는 자리 맞추기'); } else { bnp.removeAttribute('tabindex'); bnp.removeAttribute('aria-label'); } };
        const showBn = src => { bnf.dataset.s = src ? 'pic' : 'none'; bnp.hidden = !src; add.hidden = !!src; if (src) { bim.style.objectPosition = `50% ${iy}%`; bim.src = src; } else bim.removeAttribute('src'); };
        bim.addEventListener('load', canMove);
        const take = async f => {
          if (!f || !/^image\//.test(f.type || '')) { U.toast('그림 파일만 배너로 쓸 수 있어요', 2400); return; }
          const was = bnf.dataset.s; bnf.dataset.s = 'load';
          try { const r = await Scrap.shrink(f); if (!d.isConnected) return; pend = { r, name: f.name || '' }; img = ''; iy = 50; showBn(r.data); }
          catch (e) { bnf.dataset.s = was; U.toast('그림을 읽지 못했어요 — 다른 그림으로 해 보세요', 3000); }
        };
        const pickFile = () => { const inp = el('<input type="file" accept="image/*" hidden>'); document.body.appendChild(inp); inp.addEventListener('change', () => { const f = inp.files[0]; inp.remove(); if (f) take(f); }, { once: true }); inp.click(); setTimeout(() => { if (inp.isConnected && !inp.files.length) inp.remove(); }, 60000); };
        add.addEventListener('click', pickFile); $d('.qs-bnch').addEventListener('click', pickFile);
        $d('.qs-bnrm').addEventListener('click', () => { pend = null; img = ''; iy = 50; showBn(null); add.focus(); });
        const hasFiles = ev => !!ev.dataTransfer && [...(ev.dataTransfer.types || [])].includes('Files');
        d.addEventListener('dragover', ev => { if (!hasFiles(ev)) return; ev.preventDefault(); ev.stopPropagation(); ev.dataTransfer.dropEffect = 'copy'; bnf.classList.add('drop'); });
        d.addEventListener('dragleave', ev => { if (!d.contains(ev.relatedTarget)) bnf.classList.remove('drop'); });
        d.addEventListener('drop', ev => { if (!hasFiles(ev)) return; ev.preventDefault(); ev.stopPropagation(); bnf.classList.remove('drop'); take([...ev.dataTransfer.files].find(x => /^image\//.test(x.type || '')) || ev.dataTransfer.files[0]); });
        const onPaste = ev => { if (!d.isConnected) return; const fs = [...((ev.clipboardData && ev.clipboardData.files) || [])].filter(f => /^image\//.test(f.type || '')); if (!fs.length) return; ev.preventDefault(); ev.stopImmediatePropagation(); take(fs[0]); };
        document.addEventListener('paste', onPaste, true); offs.push(() => document.removeEventListener('paste', onPaste, true));
        let mv = null;   // 끌어서 보이는 자리(위아래) — 그림이 배너보다 길 때만
        const mvEnd = () => { if (!mv) return; mv = null; iy = Math.round(iy); bnp.classList.remove('moving'); };
        bnp.addEventListener('pointerdown', ev => { if (ev.button || ev.target.closest('button')) return; const o = over(); if (o <= 2) return; ev.preventDefault(); mv = { y: ev.clientY, iy, o }; try { bnp.setPointerCapture(ev.pointerId); } catch (e) { /* 그대로 */ } bnp.classList.add('moving'); });
        bnp.addEventListener('pointermove', ev => { if (!mv) return; iy = Math.max(0, Math.min(100, mv.iy - (ev.clientY - mv.y) / mv.o * 100)); bim.style.objectPosition = `50% ${iy}%`; });
        bnp.addEventListener('pointerup', mvEnd); bnp.addEventListener('pointercancel', mvEnd);
        bnp.addEventListener('keydown', ev => { if (ev.target !== bnp || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown') || over() <= 2) return; ev.preventDefault(); iy = Math.max(0, Math.min(100, iy + (ev.key === 'ArrowUp' ? -5 : 5))); bim.style.objectPosition = `50% ${iy}%`; });
        if (img) { const c = Scrap.cached(img); if (c) showBn(c); else { bnf.dataset.s = 'load'; Scrap.blob(img).then(x => { if (!d.isConnected || pend || img !== q.img) return; if (x) showBn(x); else bnf.dataset.s = 'bad'; }); } }
        const tIn = $d('#f-t'), rIn = $d('#f-r'), pIn = $d('#f-p'), hd = $d('.qs-hd');
        // 제목 없이 [더하기 · 저장] · Enter = 창을 닫지 않고 제목 칸으로(전에는 창이 닫히며 적은 것이 사라짐)
        const need = () => { if (tIn.value.trim()) return false; tIn.focus(); hd.classList.remove('need'); void hd.offsetWidth; hd.classList.add('need'); U.toast('퀘스트 제목을 적어 주세요', 2200); return true; };
        $('.dlg-ft', d).addEventListener('click', ev => { if (ev.target.closest('.ibtn.primary') && need()) { ev.stopPropagation(); ev.preventDefault(); } }, true);
        d.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229 && ev.target.tagName === 'INPUT' && need()) ev.stopPropagation(); });
        tIn.addEventListener('input', () => hd.classList.remove('need'));
        read = () => ({ t: tIn.value, m: mIn.value, g: gIn ? gIn.value : undefined, lv, due, b: bIn.value, n: nIn.value, r: rIn.value, p: pIn.value, iy,
          td: rowsOf().map(r => taOf(r).value.trim()).filter(Boolean).slice(0, TD_MAX).join('\n') });
        /* v8.6 창 밖 누르기 — 붙어 열리는 창은 바탕(판)이 그대로 보여 바깥을 누르기 쉬움:
             고친 것이 있으면 닫지 않고 알림(적은 것이 말없이 사라지지 않게 · Esc · [취소]는 그대로 버림) · 다른 퀘스트의 아이콘이면 그 퀘스트로 바꿔 엶(같은 아이콘이면 닫힘)
             · 연 바로 뒤의 누르기(두 번 누르기의 둘째)는 흘려보냄 · 그 밖의 바깥 = 작가 앱 창 그대로 닫힘. */
        const bd = d.parentElement, t0 = Date.now(), ft = $('.dlg-ft', d), snap = () => JSON.stringify([read(), !!pend, img]), snap0 = snap();
        const nudge = () => { ft.classList.remove('nudge'); void ft.offsetWidth; ft.classList.add('nudge'); U.toast(isNew ? '적은 내용이 있어요 — [더하기]하거나 [취소]해 주세요' : '고친 내용이 있어요 — [저장]하거나 [취소]해 주세요', 2800); };
        const outside = ev => {
          if (ev.target !== bd) return;
          if (Date.now() - t0 < 350) { ev.stopPropagation(); return; }
          if (snap() !== snap0) { ev.stopPropagation(); nudge(); return; }
          bd.style.pointerEvents = 'none'; const u = document.elementFromPoint(ev.clientX, ev.clientY); bd.style.pointerEvents = '';
          const qe = u && u.closest && u.closest('.qs-ic') && u.closest('.qs-q'), we = qe && qe.closest('[data-wb]'); if (!we) return;
          ev.stopPropagation(); const w2 = we.dataset.wb, q2 = qe.dataset.q; done(null);
          if (!(w2 === wid && q2 === q.id)) setTimeout(() => editQuest(w2, q2, we), 0);
        };
        document.addEventListener('pointerdown', outside, true); offs.push(() => document.removeEventListener('pointerdown', outside, true));
      }
    }).then(async r => {
      off(); if (!r) return null; if (r.__extra) return r;
      const out = read(); out.img = pend ? await Scrap.keepData(pend.r, pend.name) : img;
      return out;
    });
  }
  const pack = (r, q0 = {}) => {
    const o = Object.assign({}, q0, { t: String(r.t || '').trim().slice(0, 120), b: String(r.b || '').trim().slice(0, 1200), n: String(r.n || '').trim().slice(0, 1200), r: String(r.r || '').trim().slice(0, 200), p: String(r.p || '').trim().slice(0, 200), due: /^\d{4}-\d{2}-\d{2}$/.test(r.due || '') ? r.due : '',
      td: String(r.td || '').split('\n').map(s => s.trim().slice(0, 200)).filter(Boolean).slice(0, TD_MAX).join('\n') });
    const lv = Math.max(0, Math.min(99, Math.round(+r.lv || 0))); if (lv) o.lv = lv; else delete o.lv;
    if (r.m === '1') o.m = 1; else delete o.m;
    if (r.g) o.g = r.g; else if (r.g === '') delete o.g;
    if (r.img) { o.img = r.img; const y = Math.max(0, Math.min(100, Math.round(+r.iy))); if (isFinite(y) && y !== 50) o.iy = y; else delete o.iy; } else { delete o.img; delete o.iy; }
    ['b', 'td', 'n', 'r', 'p', 'due'].forEach(k => { if (!o[k]) delete o[k]; });
    return o;
  };
  async function addQuest(wid, o = {}, anchor) {
    const w = S.items[wid]; if (!isQuest(w) || $('.dlg.qs-dlg')) return null;
    const r = await dialog(wid, { g: o.g || '', m: o.m != null ? o.m : (qsOf(w).length ? 0 : 1) }, true, anchor); if (!r) return null;
    const q = pack(r, o.g ? { g: o.g } : {}); if (!q.t) { U.toast('제목을 적어 주세요', 2000); return null; }
    q.id = U.uid('q'); change(wid, null, (nw, pg) => { pg.qs.push(q); if (q.g) { const g = pg.groups.find(x => x.id === q.g); if (g) delete g.fold; } });
    if (filtOf(wid) === 'done') setFilt(wid, 'all');   // 완료만 보던 중이면 새 퀘스트가 보이게
    U.toast(`새 퀘스트 — ‘${short(q.t, 18)}’`, 2400, { label: '되돌리기', fn: undo });
    return q.id;
  }
  async function editQuest(wid, qid, anchor) {
    const q = qOf(wid, qid); if (!q || $('.dlg.qs-dlg')) return;
    showing = { wid, qid }; repaint(wid);   // 상세 내용이 열린 줄 표시
    let r; try { r = await dialog(wid, q, false, anchor); } finally { showing = null; repaint(wid); }
    if (!r) return;
    if (r.__extra === 'del') { delQuest(wid, qid); return; }
    const nq = pack(r, q); if (!nq.t) return;
    change(wid, null, (nw, pg) => { const i = pg.qs.findIndex(x => x.id === qid); if (i < 0) return false; pg.qs[i] = nq; });
  }
  const textOf = q => [q.t, q.due ? `기한 ${q.due}` : '', q.lv ? `Lv ${q.lv}` : '', q.b, ...tdOf(q).map((t, i) => `${i + 1}. ${t}`), q.n ? `메모: ${q.n}` : '', q.r ? `보상: ${q.r}` : '', q.p ? `실패 시: ${q.p}` : ''].filter(Boolean).join('\n');
  async function qMenu(wid, qid, x, y, anchor) {
    const w = S.items[wid], q = qOf(wid, qid); if (!q) return;
    const gs = groupsOf(w), story = M.storyLike(), can = story && Side.canInsert();
    const r = await U.menu([{ header: short(q.t, 24) || '퀘스트' },
      q.d ? { id: 'undo', label: '완료 취소 — 다시 진행 중', icon: 'redo' } : { id: 'done', label: '완료', icon: 'check' },
      { id: 'star', label: q.star ? '★ 떼기' : '★ 붙이기 — 그룹 맨 위로', icon: 'star' },
      { id: 'edit', label: '상세 내용', icon: 'side', hint: '아이콘 누르기' }, { id: 'open', label: open.has(qid) ? '접기' : '펼치기', icon: 'down', hint: '누르기' },
      'sep', { id: 'mt', label: q.m ? '서브 퀘스트로' : '메인 퀘스트로', ihtml: qsvg(icOf(w, { m: q.m ? 0 : 1 })) },
      { id: 'grp', label: '그룹', icon: 'frame', hint: (gs.find(g => g.id === q.g) || {}).name || '없음', kids: [{ id: 'g:', label: '그룹 없음', on: !gs.some(g => g.id === q.g) }, ...gs.map(g => ({ id: 'g:' + g.id, label: g.name || '그룹', on: g.id === q.g })), 'sep', { id: 'g:+', label: '새 그룹…', icon: 'plus' }] },
      { id: 'up', label: '위로', icon: 'up' }, { id: 'down', label: '아래로', icon: 'down' },
      'sep', { id: 'copy', label: '복사', icon: 'copy' }, ...(story ? [{ id: 'ins', label: `${M.ms()}에 넣기`, icon: 'insert', dim: !can, hint: can ? '제목 · 개요' : `${M.ms()} 화면에서` }] : []),
      'sep', { id: 'del', label: '퀘스트 지우기', icon: 'trash', danger: true }], x, y);
    if (!r) return;
    if (r === 'done' || r === 'undo') complete(wid, qid, r === 'done');
    else if (r === 'star') star(wid, qid);
    else if (r === 'edit') editQuest(wid, qid, anchor);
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
  // 위젯 메뉴 — 첫 줄 ‘퀘스트 더하기’는 맨 위 알약(story.js topItem) · 나머지는 구분선 아래 묶음
  const menuItems = w => {
    const mk = QI[w.icm] ? w.icm : DEF.m, sk = QI[w.ics] ? w.ics : DEF.s, f = filtOf(w.id), d = stat(w).d;
    return [{ id: 'qsadd', label: '퀘스트 더하기', icon: 'plus' }, { id: 'qsgadd', label: '그룹 더하기', icon: 'frame' },
      { id: 'qsdue', label: '기한 표시', icon: 'clock', hint: w.due === 'date' ? '날짜' : 'D-day', kids: [{ id: 'qsdue:dday', label: 'D-day', hint: 'D-3 · D-day · D+2', on: w.due !== 'date' }, { id: 'qsdue:date', label: '날짜', hint: '12/24 (수)', on: w.due === 'date' }] },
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
