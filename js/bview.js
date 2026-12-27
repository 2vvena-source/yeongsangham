/* ============================================================
   js/bview.js · 책의 ‘모아 보는 쪽’(v9.15 — 책 다듬기 4단계: 퀘스트 수첩의 [목록] · [예정])
     작가 12/25 15:26 ‘퀘스트 수첩: 진행 중 앞에 ‘예정’으로 하나 더 · 예정 페이지는 할 일들을 정신없이 적어 둘 수 있도록 UI 고민해서 · 정신없이 만들어 두고 기한 / 우선도 / 중요도 / 태그 등 기록이 가능했으면’ ·
                      ‘전체적으로 퀘스트 쪽은 퀘스트 하나씩에만 집중이 되어 있는 것 같은데, 퀘스트 목록 쪽도 신경 써서 UI 만들어 주세요’
     읽은 뜻: 적는 순간에는 정리하지 않는다(쓰고 Enter만) → 정리는 나중에(줄에 붙이거나, 판에 끌어다 놓거나) → 시작하면 의뢰서 한 쪽이 된다.
   쪽 둘 — 책의 펼침 하나씩(색인 귀 [목록] [예정] · ← →로도 넘어옴):
     · 예정(plan)  왼쪽 = 줄공책(쓰고 Enter · 여러 줄 붙여넣기 = 줄마다 · ‘#태그’와 ‘금요일까지’는 저절로 붙음) / 오른쪽 = ‘무엇부터 할까’ 판(가로 = 우선도 · 세로 = 중요도 — 줄을 끌어다 놓으면 둘이 한 번에 정해짐)
     · 목록(list)  왼쪽 = 전부(상태 · 기한 · 우선도 · 중요도 · 태그로 묶어 보기 · 태그로 거르기) / 오른쪽 = 고른 것의 의뢰서
   자료(본문의 표제 e에 덧붙는 칸 — 없으면 안 정한 것): s 'plan' | 없음(진행 중) | 'done' | 'hold' · da(완료한 날) · due 'YYYY-MM-DD' · pr 우선도 1 먼저 2 다음 3 나중 · im 중요도 3 높음 2 보통 1 낮음 · tg [태그 글자]
     태그는 책 안에서만(함 전체 라벨은 장면을 뜯어보는 말이라 할 일 태그와 섞지 않음). 이 기기만: UI.bv[책 id] = { m 묶는 법 · f 거르는 태그 · x 접은 묶음 }
   규칙: 안 정한 것은 아무것도 안 보이게(줄에 손을 올릴 때만 옅은 자리) · 상태 표를 누르면 상태 넷 · 끌기는 사이트 문법(손을 따라오는 이름표 + 포인트 색 표시 · 끄는 동안 다른 것은 제자리).
   어디에 저장하는지는 주인(H = book.js의 BH)이 안다. 5단계(목록을 다른 틀에도)에서 이 파일을 그대로 쓴다 — 퀘스트에만 있는 것은 상태 · 기한 · 우선도 · 중요도.
   ============================================================ */
const BView = (() => {
  const { $, $$, el, esc } = U; const ic = k => Icons.ui(k, 'ic'), sv = k => Icons.svg(k, 'ic');
  const fmt = n => Number(n || 0).toLocaleString('ko-KR'), one = s => String(s || '').replace(/\s*\n+\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const PR = [[1, '먼저'], [2, '다음'], [3, '나중']], IM = [[3, '높음'], [2, '보통'], [1, '낮음']], HMAX = 120, TGMAX = 8;
  const MODES = [['state', '상태'], ['due', '기한'], ['pr', '우선도'], ['im', '중요도'], ['tg', '태그']];
  let H = null, tp = null, press = null;

  /* ---------- 값 — 저장소에서 온 것은 여기서 걸러 읽음 ---------- */
  const lv3 = v => { const n = Math.round(+v); return n >= 1 && n <= 3 ? n : 0; };
  const prOf = e => lv3(e && e.pr), imOf = e => lv3(e && e.im), dueOf = e => (e && When.parse(e.due) ? e.due : '');
  const tagIn = s => String(s || '').replace(/^#+/, '').replace(/[\s#,]+/g, '').slice(0, 16);
  const tgOf = e => (e && Array.isArray(e.tg) ? [...new Set(e.tg.filter(t => typeof t === 'string').map(tagIn).filter(Boolean))].slice(0, TGMAX) : []);
  const dd = (due, off) => (due ? Quest.dueOf({}, { due, d: off ? 1 : 0 }) : null);   // D-day 말과 색은 퀘스트 위젯과 한 곳에서
  const nameP = (L, v) => (L.find(x => x[0] === v) || [0, ''])[1];
  const allTags = b => { const m = new Map(); (b.ents || []).forEach(e => tgOf(e).forEach(t => m.set(t, (m.get(t) || 0) + 1))); return [...m].sort((a, z) => z[1] - a[1] || U.koSort(a[0], z[0])); };

  /* ---------- 표 — 상태 · 우선도(책갈피 리본에 번호 = 차례) · 중요도(점 셋 = 무게 · 장면 묶음의 중요도와 같은 점) · 기한(D-day) ---------- */
  const SI = { plan: '<circle cx="8" cy="8" r="5.7" stroke-dasharray="2.3 2.17"/>', ing: '<circle cx="8" cy="8" r="5.7"/><path d="M8 4.4a3.6 3.6 0 0 1 0 7.2z" fill="currentColor" stroke="none"/>', done: '<circle cx="8" cy="8" r="6.4" fill="currentColor" stroke="none"/><path class="v" d="M5.1 8.2l2 2 3.8-4.2"/>', hold: '<circle cx="8" cy="8" r="5.7"/><path d="M6.5 6v4M9.5 6v4"/>' };
  const sIc = s => `<svg class="bv-si s-${SI[s] ? s : 'ing'}" viewBox="0 0 16 16" aria-hidden="true">${SI[s] || SI.ing}</svg>`;
  const rib = n => `<i class="bv-rb p${n || 0}">${n || ''}</i>`, dots = n => `<i class="bv-im">${[1, 2, 3].map(k => `<b${k <= n ? ' class="on"' : ''}></b>`).join('')}</i>`;
  const tagH = t => `<i class="bv-tg">#${esc(t)}</i>`, star = e => (e.st ? `<i class="bv-sr" title="별표">${ic('star')}</i>` : '');

  // 줄 오른쪽의 네 칸 — 정한 것만 보이고, 안 정한 칸은 줄에 손을 올릴 때만 옅게(자리는 늘 잡아 두어 줄이 흔들리지 않게)
  function slots(e) {
    const T = tgOf(e), p = prOf(e), m = imOf(e), done = H.stOf(e) === 'done', du = dd(dueOf(e), done);
    const B = (k, on, inner, tip) => `<button type="button" class="bv-p ${k}${on ? '' : ' no'}" data-pp="${k}" tabindex="-1" title="${esc(tip)}" aria-label="${esc(tip)}">${inner}</button>`;
    return B('tg', T.length, T.length ? T.slice(0, 2).map(tagH).join('') + (T.length > 2 ? `<i class="bv-tg n">+${T.length - 2}</i>` : '') : sv('tag'), T.length ? '태그 — ' + T.map(t => '#' + t).join(' ') : '태그 붙이기')
      + B('pr', p, rib(p), p ? `우선도 — ${nameP(PR, p)}` : '우선도 — 먼저 할 차례') + B('im', m, dots(m), m ? `중요도 — ${nameP(IM, m)}` : '중요도 — 얼마나 무거운 일인지')
      + B('due', du, du ? `<span class="qs-due ${du.cls}">${esc(du.txt)}</span>` : sv('calendar'), du ? `기한 — ${du.alt}` : '기한 정하기');
  }
  const mark = e => { const s = H.stOf(e); return `<button type="button" class="bv-mk" data-mk tabindex="-1" title="${H.stName(e)} — 누르면 상태를 바꿔요" aria-label="상태 — ${H.stName(e)}">${sIc(s)}</button>`; };

  // 의뢰서의 네 칸(퀘스트를 펼친 쪽 · 목록의 오른쪽) — 이름 아래 값, 의뢰서 표와 같은 결
  function strip(e) {
    const T = tgOf(e), p = prOf(e), m = imOf(e), k = dueOf(e), du = dd(k, H.stOf(e) === 'done');
    return `<div class="bv-stw"><div class="bv-st" data-ppe="${esc(e.id)}"><div class="c due"><b>기한</b><button type="button" class="v" data-pp="due" title="${k ? '기한 바꾸기 · 없애기' : '기한 정하기'}">${du ? `<span>${esc(du.alt)}</span><span class="qs-due ${du.cls}">${esc(du.txt)}</span>` : `${sv('calendar')}<em>없음</em>`}</button></div>`
      + `<div class="c pr"><b>우선도</b><span class="v" role="radiogroup" aria-label="우선도">${PR.map(([n, t]) => `<button type="button" role="radio" aria-checked="${p === n}" data-ps="pr:${n}" class="${p === n ? 'on' : ''}" title="${t}${p === n ? ' — 다시 누르면 지워요' : ''}">${rib(n)}</button>`).join('')}<em>${nameP(PR, p)}</em></span></div>`
      + `<div class="c im"><b>중요도</b><span class="v" role="radiogroup" aria-label="중요도">${[1, 2, 3].map(n => `<button type="button" role="radio" aria-checked="${m === n}" data-ps="im:${n}" class="${n <= m ? 'on' : ''}" title="${nameP(IM, n)}${m === n ? ' — 다시 누르면 지워요' : ''}"><i></i></button>`).join('')}<em>${nameP(IM, m)}</em></span></div>`
      + `<div class="c tg"><b>태그</b><span class="v">${T.map(t => `<button type="button" class="bv-tg" data-pp="tg" title="태그 고치기">#${esc(t)}</button>`).join('')}<button type="button" class="bv-tga" data-pp="tg" title="태그 붙이기" aria-label="태그 붙이기">${ic('plus')}</button></span></div></div></div>`;
  }

  /* ---------- 쏟아 적은 글에서 태그와 기한 알아듣기 — ‘3화 초고 #원고 금요일까지’ ----------
     v9.16(작가 12/27 12:37 ‘#원고 금요일까지 라고 치면 안됨 · 그냥 #금요일까지 해도 안됨’): 태그와 날짜만 쓴 줄도(제목은 태그의 말) · ‘#금요일까지’처럼 #을 붙여도 · 띄어 써도 · ‘금욜 · 주말 · 5일 · 1월 말 · 사흘 안에 · D-3’도 · 시각은 글에 남김(‘내일 오후 3시까지’ → 내일 + ‘오후 3시까지’) */
  const WD = '일월화수목금토', SPAN = { 하루: 1, 이틀: 2, 사흘: 3, 나흘: 4, 닷새: 5, 엿새: 6, 이레: 7, 일주일: 7, 열흘: 10, 보름: 15 }, NK = { 한: 1, 두: 2, 세: 3, 네: 4 }, nk = v => NK[v] || +v;
  const RULES = (() => {
    const HR = '\\d{1,2}시(?:\\s?(?:반|\\d{1,2}분))?', TM = `(\\s?(?:(?:오전|오후|아침|점심|저녁|밤|낮|새벽)(?:\\s?${HR})?|${HR}|\\d{1,2}:\\d{2}|자정|정오))?`, DW = '(?:\\s?\\([월화수목금토일](?:요일)?\\)|\\s?[월화수목금토일]요일)?', Z = '(?:임|요|는|은|로|용)?(?=[\\s,.!?~)\\]…·]|$)', E1 = `${TM}\\s?까지${Z}`, E2 = `${TM}\\s?(?:까지|안에|안으로|내로)${Z}`, NX = '(이번|다음|다다음|담)\\s?', PT = '\\s?(초|중순|말)?', wk = { 다음: 1, 담: 1, 다다음: 2 };
    return [
      [`(\\d{4})\\s?[-./년]\\s?(\\d{1,2})\\s?[-./월]\\s?(\\d{1,2})일?${DW}${E1}`, (m, c) => c.ymd(+m[2], +m[3], +m[4])], [`(\\d{2})[-./](\\d{1,2})[-./](\\d{1,2})${DW}${E1}`, (m, c) => c.ymd(2000 + +m[2], +m[3], +m[4])],
      [`(\\d{1,2})월\\s?(\\d{1,2})일${DW}${E1}`, (m, c) => c.near(+m[2], +m[3])], [`(\\d{1,2})\\s?/\\s?(\\d{1,2})${DW}${E1}`, (m, c) => c.near(+m[2], +m[3])],
      [`(\\d{1,2})월${PT}${E2}`, (m, c) => (+m[2] >= 1 && +m[2] <= 12 ? c.part(+m[2] - 1 < c.mo ? 12 + +m[2] - 1 : +m[2] - 1, m[3]) : null)], [`(\\d{1,2})일${DW}${E1}`, (m, c) => (/월\s?$/.test(m.input.slice(0, m.index + m[1].length)) ? null : c.dom(+m[2]))],
      [`(오늘|내일모레|내일|모레|글피)${E2}`, (m, c) => c.add({ 오늘: 0, 내일: 1, 모레: 2, 내일모레: 2, 글피: 3 }[m[2]])],
      [`(?:${NX}(?:주\\s?)?)?([월화수목금토일])(?:요일|욜)${E2}`, (m, c) => { const w = c.mon + (WD.indexOf(m[3]) + 6) % 7; return m[2] ? c.day(w + 7 * (wk[m[2]] || 0)) : c.day(w < c.d ? w + 7 : w); }],
      [`(?:${NX}주\\s?말?|주말)${E2}`, (m, c) => c.day(c.mon + 6 + 7 * (wk[m[2]] || 0))], [`(?:${NX}달|이달)${PT}${E2}`, (m, c) => c.part(c.mo + (wk[m[2]] || 0), m[3])], [`월말${E2}`, (m, c) => c.part(c.mo, '말')], [`(?:연말|년말|올해(?:\\s?말)?)${E2}`, (m, c) => c.part(11, '말')],
      [`(?:(\\d{1,3})일|(${Object.keys(SPAN).join('|')})|(\\d{1,2}|한|두|세|네)\\s?주일?|(\\d{1,2}|한|두|세|네)\\s?(?:달|개월))\\s?(?:(?:뒤|후)\\s?까지|안에|안으로|내로|이내에?|내에)${Z}()`, (m, c) => (m[5] ? c.month(nk(m[5])) : c.add(m[2] ? +m[2] : m[3] ? SPAN[m[3]] : nk(m[4]) * 7))],
      [`[Dd]\\s?-\\s?(\\d{1,3}|[Dd]ay)(?:\\s?까지)?${Z}()`, (m, c) => c.add(+m[2] || 0)]
    ].map(([re, fn]) => [new RegExp('(^|[\\s,(\\[])#?' + re), fn]);
  })();
  function dateIn(s, now) {   // 글 속의 첫 기한 → { due, rest(그 말을 뺀 글), w(그 말) }
    const t = now ? new Date(now) : new Date(), y = t.getFullYear(), mo = t.getMonth(), d = t.getDate(), D = (a, b, e) => new Date(a, b, e), c = { mo, d, mon: d - ((t.getDay() + 6) % 7), day: n => D(y, mo, n), add: n => D(y, mo, d + n),
      ymd: (a, b, e) => { const x = D(a, b - 1, e); return x.getMonth() === b - 1 && x.getDate() === e ? x : null; }, near: (b, e) => { let x = c.ymd(y, b, e); if (!x && b === 2 && e === 29) x = c.ymd(y + 1, b, e); return x && x < D(y, mo, d - 7) ? c.ymd(y + 1, b, e) : x; },   // 지난 날이면 내년으로(한 주 안쪽은 그대로 — 막 지난 기한)
      dom: n => { for (let k = n >= d ? 0 : 1; k < 4; k++) { const x = D(y, mo + k, n); if (x.getDate() === n) return x; } return null; }, part: (b, p) => (p === '초' ? D(y, b, 10) : p === '중순' ? D(y, b, 20) : D(y, b + 1, 0)), month: n => { const x = D(y, mo + n, d); return x.getDate() === d ? x : D(y, mo + n + 1, 0); } };
    let hit = null; RULES.forEach(([re, fn]) => { const m = re.exec(s); if (!m) return; const at = m.index + m[1].length; if (hit && (hit.at < at || (hit.at === at && hit.m[0].length >= m[0].length))) return; const x = fn(m, c); if (x && !isNaN(x)) hit = { at, m, x }; });
    if (!hit) return null; const m = hit.m, tm = one(m[m.length - 1]); let b = s.slice(m.index + m[0].length).replace(/^[,.!?~]+/, ''); if (/[(\[]/.test(m[1])) b = b.replace(/^\s*[)\]]/, '');
    return { due: When.keyOf(hit.x), rest: trimSep(`${s.slice(0, m.index)} ${tm ? tm + '까지 ' : ''}${b}`), w: one(m[0].slice(m[1].length)).replace(/^#/, '') };
  }
  const trimSep = s => one(s).replace(/^[\s,·–—-]+|[\s,·–—-]+$/g, '').trim();
  function read(line, now) {   // 한 줄 → { h, tg, due }. 태그 · 날짜만 쓴 줄은 그 말이 제목이 됨(빈 줄이 되지 않게)
    const raw = one(line).slice(0, 400), tg = []; let h = raw.replace(/([가-힣ㄱ-ㅎㅏ-ㅣ)\]}”’」』!?.…,])#(?=[^\s#])/g, '$1 #'); const q = dateIn(h, now); if (q) h = q.rest;   // ‘초고#원고’처럼 붙여 써도(영문 뒤의 #은 C# 같은 말이라 그대로)
    h = h.replace(/(^|[\s,(\[])#(?!\d+(?:\s|$))([^\s#,]{1,16})(?=[\s#,]|$)/g, (m, a, t) => { const x = tagIn(t.replace(/[.!?~…)\]]+$/, '')); if (!x) return m; tg.push(x); return a; });
    if (!tg.length && !q) return { h: raw.slice(0, HMAX), tg: [], due: '' }; h = trimSep(h);
    return { h: (h || (tg.length ? [...new Set(tg)].join(' ') : q.w)).slice(0, HMAX), tg: [...new Set(tg)], due: q ? q.due : '' };
  }
  const lines = s => String(s || '').split(/\r?\n/).map(x => x.replace(/^\s*(?:[-–—•·*▪☐☑□■✓]|\d{1,2}[.)]|\[[ xX]?\])\s+/, '').trim()).filter(Boolean);
  function fresh(line) { const r = read(line), e = { id: U.uid(), h: r.h, s: 'plan', f: {}, its: [], at: Date.now() }; if (r.tg.length) e.tg = r.tg.slice(0, TGMAX); if (r.due) e.due = r.due; return e; }
  function reread(e, now) { const r = read(e.h, now); e.h = r.h; if (!r.tg.length && !r.due) return false; if (r.tg.length) e.tg = [...new Set(tgOf(e).concat(r.tg))].slice(0, TGMAX); if (r.due) e.due = r.due; return true; }   // 있던 줄 · 의뢰서 제목을 고치며 덧붙인 #태그 · ‘까지’도(부르는 쪽이 글을 고쳤을 때만 물음 — 제목이 된 ‘금요일까지’를 누를 때마다 다시 읽지 않게)

  /* ---------- 예정 — 줄공책 ---------- */
  const ent = id => { const b = H.body(); return b ? b.ents.find(e => e.id === id) || null : null; };
  const plans = () => H.order().filter(e => H.stOf(e) === 'plan');
  const lineH = e => `<li class="bv-ln${H.V.eid === e.id ? ' sel' : ''}" data-e="${esc(e.id)}"><button type="button" class="bv-grip" tabindex="-1" title="끌어서 차례를 바꾸거나 오른쪽 판에 놓기" aria-label="옮기기">${ic('grip')}</button>${mark(e)}<textarea class="bv-t" rows="1" maxlength="${HMAX}" spellcheck="false" aria-label="예정">${esc(e.h || '')}</textarea>${star(e)}<span class="bv-ps">${slots(e)}</span><button type="button" class="bv-x" data-dl tabindex="-1" title="줄 지우기" aria-label="줄 지우기">${ic('x')}</button></li>`;
  function planL() {
    const V = H.V, L = plans(), n = L.length;
    return `<div class="dx-rh"><span>${esc(H.name())}</span><i>예정</i></div><div class="bv-hd"><h1 class="bv-h1">예정</h1><em class="bv-n">${n ? fmt(n) : ''}</em></div>`
      + `<div class="bv-pad"><ol class="bv-lines">${L.map(lineH).join('')}<li class="bv-ln new"><span class="bv-mk" aria-hidden="true">${ic('plus')}</span><textarea class="bv-t bv-nw" rows="1" spellcheck="false" placeholder="떠오르는 대로 — 쓰고 Enter" aria-label="새로 적기" enterkeyhint="next">${esc(V.draft || '')}</textarea><span class="bv-ps pv" aria-live="polite" hidden></span></li></ol><div class="bv-blank" aria-hidden="true"></div></div>`
      + `<div class="bv-tip"><span><b>3화 초고 #원고 금요일까지</b> — 이렇게 쓰면 태그와 기한이 저절로 붙어요</span>${H.body().ents.length ? '' : `<button type="button" class="bk-fillsmp" title="이 수첩을 어떻게 쓰는지 보여 주는 예시를 넣어요 — 지우고 쓰면 돼요">견본 내용으로 채워 보기</button>`}</div>`;
  }
  const slip = e => { const du = dd(dueOf(e), false), half = !prOf(e) || !imOf(e); return `<button type="button" class="bv-slip${half ? ' half' : ''}${H.V.eid === e.id ? ' sel' : ''}" data-e="${esc(e.id)}" title="${esc(one(e.h) || '이름 없음')}${half ? ` — ${prOf(e) ? '중요도' : '우선도'}는 아직` : ''}"><span>${esc(one(e.h) || '이름 없음')}</span>${du ? `<i class="qs-due ${du.cls}">${esc(du.txt)}</i>` : ''}</button>`; };
  function planR() {
    const L = plans(), on = L.filter(e => prOf(e) || imOf(e)), at = (p, m) => on.filter(e => (prOf(e) || 2) === p && (imOf(e) || 2) === m);
    return `<div class="dx-rh"><i>우선도 × 중요도</i><span>${on.length ? `${fmt(on.length)} / ${fmt(L.length)}` : ''}</span></div><div class="bv-hd"><h2 class="bv-h2">무엇부터 할까</h2></div>`
      + `<div class="bv-map" role="group" aria-label="우선도와 중요도 판"><i class="bv-o"></i>${PR.map(([n, t]) => `<div class="bv-ax x">${rib(n)}<b>${t}</b></div>`).join('')}`
      + IM.map(([m, t]) => `<div class="bv-ax y">${dots(m)}<b>${t}</b></div>` + PR.map(([p, pt]) => `<div class="bv-cell k${(4 - p) + m}" data-pr="${p}" data-im="${m}" title="${pt} · ${t}">${at(p, m).map(slip).join('')}</div>`).join('')).join('')
      + `${on.length ? '' : `<p class="bv-map0">왼쪽 줄을 끌어다 놓아요</p>`}</div>`;
  }

  /* ---------- 목록 — 전부를 훑는 쪽 ---------- */
  const mem = () => { const w = H.V.wid, a = UI.bv && typeof UI.bv === 'object' ? UI.bv : {}, o = a[w] && typeof a[w] === 'object' ? a[w] : {}; return { m: MODES.some(x => x[0] === o.m) ? o.m : 'state', f: Array.isArray(o.f) ? o.f.filter(t => typeof t === 'string') : [], x: Object.assign({ done: 1 }, o.x && typeof o.x === 'object' ? o.x : {}) }; };
  const setMem = p => { const w = H.V.wid; UI.bv = Object.assign({}, UI.bv, { [w]: Object.assign(mem(), p) }); saveUI(); };
  const checkOf = e => { const d = H.defs(e).find(x => x.k === 'check' && Array.isArray(e.f[x.id])), v = d ? e.f[d.id].filter(c => c && c.id) : []; return { id: d ? d.id : '', L: v, n: v.length, d: v.filter(c => c.d).length }; };
  const leadOf = e => { const d = H.defs(e).find(x => x.k === 'lead'); return d ? one(e.f[d.id]) : ''; };
  const INF = '9999', byDue = (a, z) => (dueOf(a) || INF).localeCompare(dueOf(z) || INF), byPr = (a, z) => (prOf(a) || 9) - (prOf(z) || 9), byIm = (a, z) => imOf(z) - imOf(a);
  function groups() {   // [묶음 열쇠, 이름, 줄들, 표] — 미룸 · 완료는 어느 보기에서나 맨 뒤에 따로
    const q = mem(), tags = new Set(allTags(H.body()).map(x => x[0])), F = q.f.filter(t => tags.has(t)), all = H.order().filter(e => !F.length || tgOf(e).some(t => F.includes(t)));
    const S = s => all.filter(e => H.stOf(e) === s), live = S('ing').concat(S('plan')), end = [['hold', '미룸', S('hold'), sIc('hold')], ['done', '완료', S('done').sort((a, z) => String(z.da || '').localeCompare(String(a.da || ''))), sIc('done')]]; let G = [];
    if (q.m === 'state') G = [['ing', '진행 중', S('ing'), sIc('ing')], ['plan', '예정', S('plan'), sIc('plan')]];
    else if (q.m === 'due') { const t = When.today(), d0 = When.parse(t), add = n => When.keyOf(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + n)), sun = add(6 - ((d0.getDay() + 6) % 7)), s2 = add(13 - ((d0.getDay() + 6) % 7)), L = live.slice().sort((a, z) => byDue(a, z) || byPr(a, z)), at = f => L.filter(e => dueOf(e) && f(dueOf(e)));
      G = [['late', '지남', at(k => k < t)], ['today', '오늘', at(k => k === t)], ['week', '이번 주', at(k => k > t && k <= sun)], ['next', '다음 주', at(k => k > sun && k <= s2)], ['later', '그 뒤', at(k => k > s2)], ['none', '기한 없음', L.filter(e => !dueOf(e))]]; }
    else if (q.m === 'pr') { const L = live.slice().sort((a, z) => byDue(a, z) || byIm(a, z)); G = PR.map(([n, t]) => ['pr' + n, t, L.filter(e => prOf(e) === n), rib(n)]).concat([['pr0', '아직', L.filter(e => !prOf(e))]]); }
    else if (q.m === 'im') { const L = live.slice().sort((a, z) => byPr(a, z) || byDue(a, z)); G = IM.map(([n, t]) => ['im' + n, t, L.filter(e => imOf(e) === n), dots(n)]).concat([['im0', '아직', L.filter(e => !imOf(e))]]); }
    else { const L = live.slice().sort((a, z) => byPr(a, z) || byDue(a, z)); G = allTags({ ents: live }).map(([t]) => ['tg:' + t, '#' + t, L.filter(e => tgOf(e).includes(t))]).concat([['tg0', '태그 없음', L.filter(e => !tgOf(e).length)]]); }
    return { q, F, all, G: G.concat(end).filter(g => g[2].length) };
  }
  function rowH(e) {
    const s = H.stOf(e), c = checkOf(e), l = leadOf(e), da = s === 'done' && When.parse(e.da) ? When.parse(e.da) : null;
    return `<li class="bv-row s-${s}${H.V.eid === e.id ? ' sel' : ''}" data-e="${esc(e.id)}" role="option" aria-selected="${H.V.eid === e.id}">${mark(e)}<span class="bv-tt"><b>${esc(one(e.h) || `이름 없는 ${H.T().ent}`)}</b>${star(e)}${l ? `<em>${esc(l)}</em>` : ''}</span>${c.n ? `<span class="bv-ck">${c.d}/${c.n}</span>` : ''}${da ? `<span class="bv-da">${da.getMonth() + 1}/${da.getDate()} 완료</span>` : `<span class="bv-ps">${slots(e)}</span>`}${c.n && s === 'ing' ? `<i class="bv-bar" style="width:${Math.round(c.d / c.n * 100)}%"></i>` : ''}</li>`;
  }
  function listL() {
    const b = H.body(), T = H.T(), { q, F, all, G } = groups(), tags = allTags(b), rows = G.flatMap(g => (q.x[g[0]] ? [] : g[2])); if (!rows.some(e => e.id === H.V.eid)) H.V.eid = (rows[0] || G.flatMap(g => g[2])[0] || {}).id || null;   // 고른 것이 안 보이면 맨 위의 것으로
    const secs = G.map(([k, n, L, ic0]) => { const f = !!q.x[k]; return `<section class="bv-g${f ? ' fold' : ''}" data-g="${esc(k)}"><button type="button" class="bv-gh" aria-expanded="${!f}">${ic0 || ''}<b>${esc(n)}</b><em>${fmt(L.length)}</em>${ic('chevron')}</button>${f ? '' : `<ol class="bv-ol">${L.map(rowH).join('')}</ol>`}</section>`; }).join('');
    return `<div class="dx-rh"><span>${esc(H.name())}</span><i>목록</i></div><div class="bv-hd"><h1 class="bv-h1">${esc(T.ent)} 목록</h1><em class="bv-n">${b.ents.length ? fmt(all.length) : ''}</em></div>`
      + (b.ents.length ? `<div class="bv-md" role="tablist" aria-label="묶어 보기">${MODES.map(([k, n]) => `<button type="button" role="tab" data-md="${k}" aria-selected="${q.m === k}" class="${q.m === k ? 'on' : ''}">${n}</button>`).join('')}</div>${tags.length ? `<div class="bv-tf" role="group" aria-label="태그로 거르기">${tags.map(([t, n]) => `<button type="button" class="bv-tg${F.includes(t) ? ' on' : ''}" data-tf="${esc(t)}" aria-pressed="${F.includes(t)}">#${esc(t)}<i>${fmt(n)}</i></button>`).join('')}</div>` : ''}<div class="bv-gs" role="listbox" aria-label="${esc(T.ent)} 목록">${secs || `<p class="bv-0">${H.V.star ? '별표한 것이 없어요' : '여기에 맞는 것이 없어요'}</p>`}</div>`
        : `<div class="dx-none bk-none">${ic('bookw')}<b>아직 비어 있어요</b><button type="button" class="ibtn primary" data-vgo="plan">${ic('edit')}<span>떠오르는 것부터 적기</span></button><button type="button" class="ibtn bk-fillsmp" title="이 수첩을 어떻게 쓰는지 보여 주는 예시를 넣어요 — 지우고 쓰면 돼요">${ic('layers')}<span>견본 내용으로 채워 보기</span></button></div>`);
  }
  // 오른쪽 — 고른 것의 의뢰서(상태 · 네 칸 · 할 일은 여기서 바로 · 글은 펼쳐서)
  function listR() {
    const e = ent(H.V.eid), T = H.T(), rh = `<div class="dx-rh"><i>${esc(T.ent)}</i><span></span></div>`; if (!e) return rh; const b = H.body(), s = H.stOf(e);
    const F = H.defs(e).map(d => { const v = e.f[d.id], n = esc(H.title(d, e)); if (v == null || v === '') return '';
      if (d.k === 'check') { const L = checkOf(e); return d.id === L.id && L.n ? `<div class="bv-cf"><h6 class="dx-cap">${n}<em>${L.d} / ${L.n}</em></h6><ul class="bk-ck ro">${L.L.map(c => `<li class="${c.d ? 'on' : ''}" data-c="${esc(c.id)}"><button type="button" class="b" role="checkbox" aria-checked="${!!c.d}" aria-label="다 했어요"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.4 8.4l3 3 6.2-6.6"/></svg></button><span class="t">${esc(c.t || '')}</span></li>`).join('')}</ul></div>` : ''; }
      if (d.k === 'table') { const R = (Array.isArray(v) ? v : []).filter(r => r && one(r.v)); return R.length ? `<div class="bv-cf"><h6 class="dx-cap">${n}</h6><div class="bv-tb">${R.map(r => `<div><b>${esc(r.k || '')}</b><span>${esc(r.v || '')}</span></div>`).join('')}</div></div>` : ''; }
      return typeof v === 'string' && v.trim() ? `<div class="bv-cf${d.half ? ' half' : ''}${d.tone ? ' tone-' + esc(d.tone) : ''}"><h6 class="dx-cap">${n}</h6><p class="${d.k}">${esc(v)}</p></div>` : ''; }).join('');
    const nz = [e].concat(e.its).reduce((n, o) => n + (Array.isArray(o.z) ? o.z.filter(x => x && x.t !== '@' && x.t !== 'f').length : 0), 0);
    return `${rh}${e.c && H.banner(e) ? `<div class="bv-ban">${H.pic(e.c)}</div>` : ''}<div class="bv-chd"><button type="button" class="bv-ct" data-open title="펼치기">${esc(one(e.h) || `이름 없는 ${T.ent}`)}</button>${one(e.k) ? `<span class="bv-ck0">「${esc(one(e.k))}」</span>` : ''}</div>`
      + H.stateHtml(e) + `<div class="bv-cfs">${F}</div>${nz ? `<p class="bv-nz">넣은 조각 ${fmt(nz)} — 펼치면 보여요</p>` : ''}<div class="bv-cft">${s === 'plan' ? `<button type="button" class="ibtn primary" data-start>${sIc('ing')}<span>시작하기</span></button>` : ''}<button type="button" class="ibtn${s === 'plan' ? '' : ' primary'}" data-open>${ic('bookw')}<span>펼쳐서 쓰기</span></button>${e.its.length ? `<em>${esc(T.it)} ${fmt(e.its.length)}</em>` : ''}</div>`;
  }

  /* ---------- 그리기 — 쓰던 줄의 자리(글자 사이 어디였는지)는 그대로 ---------- */
  const growAll = T => { T.forEach(t => { t.style.height = 'auto'; }); const h = T.map(t => t.scrollHeight); T.forEach((t, i) => { t.style.height = Math.max(34, Math.round(h[i] / 34) * 34) + 'px'; }); }, grow = t => growAll([t]);   // 재기와 고치기를 나눔 — 줄마다 번갈아 하면 수백 줄에서 버벅임
  function caretOf() { const a = document.activeElement, li = a && a.matches && a.matches('.bv-t') ? a.closest('.bv-ln') : null; return li ? { id: li.dataset.e || '', a: a.selectionStart, b: a.selectionEnd } : null; }
  function caretTo(k) { if (!k) return; const L = $('.dx-pg.l', H.V.root), t = k.id ? $(`.bv-ln[data-e="${CSS.escape(k.id)}"] .bv-t`, L) : $('.bv-nw', L); if (!t) return; t.focus({ preventScroll: true }); const n = t.value.length; t.setSelectionRange(Math.min(k.a, n), Math.min(k.b, n)); }
  function paint(o = {}) {
    const V = H.V, L = $('.dx-pg.l', V.root), R = $('.dx-pg.r', V.root), k = o.caret === undefined ? caretOf() : o.caret, same = L.dataset.vw === V.vw, yl = same ? L.scrollTop : 0, yr = same ? R.scrollTop : 0;
    L.dataset.vw = R.dataset.vw = V.vw; L.dataset.e = ''; R.dataset.i = '';
    if (V.vw === 'plan') { L.innerHTML = planL(); R.innerHTML = planR(); growAll($$('.bv-t', L)); } else { L.innerHTML = listL(); R.innerHTML = listR(); H.hydrate(R); }
    L.scrollTop = yl; R.scrollTop = o.top ? 0 : yr; caretTo(k); fades(); rest();
  }
  // 예정 쪽에서는 커서가 늘 새 줄에서 기다림(마우스를 쓰는 화면에서만 — 손가락 화면은 자판이 튀어나오므로 누를 때만). 글자를 치는 순간에 칸으로 옮겨 가면 한글 첫 글자가 영문으로 들어가서, 미리 가 있어야 함
  const mouse = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
  function rest() {
    const V = H && H.V, a = document.activeElement; if (!V || V.vw !== 'plan' || !mouse() || (a && a.matches && a.matches('input, textarea, [contenteditable]'))) return;
    if (document.querySelector('body > .menu, body > .vb-whp, body > .bv-tp, .vb-lb') || $$('.backdrop').some(x => x !== V.root)) return; const n = newBox(); if (n) n.focus({ preventScroll: true });
  }
  const fades = () => { const r = H.V && H.V.root; if (!r) return; $$('.dx-pg, .bv-cell', r).map(e => [e, e.scrollHeight - e.clientHeight, e.scrollTop]).forEach(([e, max, a]) => { e.classList.toggle('sf-s', max > 2 && a > 2); e.classList.toggle('sf-e', max > 2 && a < max - 2); }); $$('.bv-gs, .bv-lines, .bv-map', r).forEach(x => { if (!x._lp) { x._lp = 1; U.longPress(x, ev => press && press(ev)); } }); };
  function side() { const V = H.V, fs = V.vw === 'plan' && H.body().ents.length ? $('.bv-tip .bk-fillsmp', V.root) : null; if (fs) fs.remove(); const R = $('.dx-pg.r', V.root), y = R.scrollTop; R.innerHTML = V.vw === 'plan' ? planR() : listR(); if (V.vw === 'list') H.hydrate(R); R.scrollTop = y; fades(); const n = $('.dx-pg.l .bv-n', V.root); if (n && V.vw === 'plan') n.textContent = plans().length ? fmt(plans().length) : ''; }   // 오른쪽 쪽만(왼쪽에서 글을 쓰는 동안)
  function relight(id) { $$('.bv-ln, .bv-row, .bv-slip', H.V.root).forEach(x => { const on = !!id && x.dataset.e === id; x.classList.toggle('sel', on); if (x.matches('.bv-row')) x.setAttribute('aria-selected', String(on)); }); }
  function pick(id, scroll) {   // 고르기 — 목록이면 오른쪽에 그 의뢰서가, 예정이면 판의 그 쪽지가 함께
    const V = H.V; if (!ent(id)) return; const was = V.eid; V.eid = id; relight(id); if (V.vw === 'list' && was !== id) { side(); $('.dx-pg.r', V.root).scrollTop = 0; }
    if (scroll) { const x = $(`.dx-pg.l [data-e="${CSS.escape(id)}"]`, V.root); if (x) x.scrollIntoView({ block: 'nearest' }); }
  }

  /* ---------- 바꾸기 ---------- */
  function setP(id, k, v) {   // 기한 · 우선도 · 중요도 · 태그 한 칸
    const e = ent(id); if (!e) return; H.snap(); if (v && (!Array.isArray(v) || v.length)) e[k] = v; else delete e[k]; H.touch(e); H.repaint();
  }
  const anchorOf = (e, k) => $(`.dx-pg [data-e="${CSS.escape(e.id)}"] .bv-p.${k}`, H.V.root) || $(`[data-ppe="${CSS.escape(e.id)}"] [data-pp="${k}"]`, H.V.root);
  function askDue(e, anchor, pt) { When.pickDate({ value: dueOf(e), anchor: anchor || null, pt: pt || null, label: '기한', clear: '기한 없애기', onPick: k => setP(e.id, 'due', k) }); }
  const lvItems = (L, cur, mk) => [...L.map(([n, t]) => ({ id: String(n), label: t, ihtml: mk(n), on: cur === n })), ...(cur ? ['sep', { id: '0', label: '정하지 않음' }] : [])];
  async function askLv(e, k, r) { const v = await U.menu([{ header: k === 'pr' ? '우선도 — 먼저 할 차례' : '중요도 — 얼마나 무거운 일인지' }, ...lvItems(k === 'pr' ? PR : IM, k === 'pr' ? prOf(e) : imOf(e), k === 'pr' ? rib : dots)], r.left - 8, r.bottom + 4); if (v != null && H.V) setP(e.id, k, +v); else rest(); }
  async function askSt(e, r) { const s = H.stOf(e), v = await U.menu(H.ST.map(([k, n]) => ({ id: k, label: n, ihtml: sIc(k), on: k === s, hint: s === 'plan' && k === 'ing' ? '시작' : '' })), r.left - 8, r.bottom + 4); if (v && H.V) H.setSt(e.id, v); rest(); }
  function askP(btn, id) { const e = ent(id), k = btn.dataset.pp; if (!e) return; if (k === 'due') askDue(e, btn); else if (k === 'tg') askTag(e, btn); else askLv(e, k, btn.getBoundingClientRect()); }
  // 치는 동안 알아들은 태그와 기한을 그 줄 끝에 미리 보임(v9.16 — 무엇이 되는지 Enter 전에 보이게)
  function pv(t) {
    const li = t.closest('.bv-ln'), nw = t.matches('.bv-nw'), L = nw ? lines(t.value) : [t.value], r = read(L[L.length - 1] || ''), got = r.tg.length || r.due, box = $('.bv-ps', li), e = nw ? null : ent(li.dataset.e); if (!box || (!nw && (!e || t._was == null))) return;
    const h = !nw ? slots(got && t.value !== t._was ? Object.assign({}, e, { tg: tgOf(e).concat(r.tg), due: r.due || e.due }) : e) : !got ? '' : r.tg.slice(0, 2).map(tagH).join('') + (r.tg.length > 2 ? `<i class="bv-tg n">+${r.tg.length - 2}</i>` : '') + (du => (du ? `<span class="qs-due ${du.cls}">${esc(du.txt)}</span>` : ''))(dd(r.due, false));
    if (t._pv === h) return; t._pv = h; box.innerHTML = h; if (nw) box.hidden = !h; grow(t);
  }
  // 태그 — 책 안에서 쓰는 것만. 쓰고 Enter = 새로 · 눌러서 붙이고 떼기
  function tagClose() { if (!tp) return; const p = tp; tp = null; p.box.remove(); document.removeEventListener('pointerdown', p.out, true); document.removeEventListener('keydown', p.key, true); rest(); }
  function askTag(e, anchor) {
    tagClose(); const id = e.id, box = el(`<div class="bv-tp" role="dialog" aria-label="태그"><label>#<input type="text" maxlength="16" placeholder="태그 — 쓰고 Enter" aria-label="새 태그"></label><div class="l"></div></div>`), inp = $('input', box), r = anchor.getBoundingClientRect();
    const draw = () => { const x = ent(id), on = tgOf(x), L = allTags(H.body()).map(t => t[0]), q = tagIn(inp.value); $('.l', box).innerHTML = L.filter(t => !q || t.includes(q)).map(t => `<button type="button" class="bv-tg${on.includes(t) ? ' on' : ''}" data-t="${esc(t)}" aria-pressed="${on.includes(t)}">#${esc(t)}</button>`).join(''); };
    const flip = t => { const x = ent(id), L = tgOf(x); if (!t) return; if (!L.includes(t) && L.length >= TGMAX) { U.toast(`태그는 하나에 ${TGMAX}개까지예요`, 2400); return; } setP(id, 'tg', L.includes(t) ? L.filter(y => y !== t) : L.concat(t)); inp.value = ''; draw(); };
    const out = ev => { if (!box.contains(ev.target)) tagClose(); }, key = ev => { if (ev.isComposing || ev.keyCode === 229) return; if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); tagClose(); } else if (ev.key === 'Enter' && ev.target === inp) { ev.preventDefault(); ev.stopPropagation(); const q = dateIn(inp.value); if (q) { inp.value = q.rest; setP(id, 'due', q.due); } const t = tagIn(inp.value); if (t && !tgOf(ent(id)).includes(t)) flip(t); else if (q && !t) draw(); else if (!t) tagClose(); else { inp.value = ''; draw(); } } };
    inp.addEventListener('input', draw); box.addEventListener('click', ev => { const t = ev.target.closest('[data-t]'); if (t) { flip(t.dataset.t); inp.focus({ preventScroll: true }); } });
    document.body.appendChild(box); draw(); tp = { box, out, key }; document.addEventListener('pointerdown', out, true); document.addEventListener('keydown', key, true);
    const w = box.offsetWidth, h = box.offsetHeight; box.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px'; box.style.top = (r.bottom + 6 + h > innerHeight - 8 ? Math.max(8, r.top - 6 - h) : r.bottom + 6) + 'px'; inp.focus({ preventScroll: true });
  }
  async function rowMenu(id, x, y) {   // 줄 · 쪽지 우클릭(손가락은 길게)
    const e = ent(id); if (!e) return; pick(id); const s = H.stOf(e), T = tgOf(e), du = dd(dueOf(e), s === 'done');
    const v = await U.menu([{ header: one(e.h).slice(0, 24) || `이름 없는 ${H.T().ent}` }, { id: 'st', label: '상태', ihtml: sIc(s), hint: H.stName(e), kids: H.ST.map(([k, n]) => ({ id: 's:' + k, label: n, ihtml: sIc(k), on: k === s })) },
      { id: 'due', label: '기한…', svg: 'calendar', hint: du ? du.txt : '' }, { id: 'pr', label: '우선도', ihtml: rib(prOf(e)), hint: nameP(PR, prOf(e)), kids: lvItems(PR, prOf(e), rib).map(o => (o.id ? Object.assign({}, o, { id: 'p:' + o.id }) : o)) }, { id: 'im', label: '중요도', ihtml: dots(imOf(e)), hint: nameP(IM, imOf(e)), kids: lvItems(IM, imOf(e), dots).map(o => (o.id ? Object.assign({}, o, { id: 'i:' + o.id }) : o)) },
      { id: 'tg', label: '태그…', svg: 'tag', hint: T.length ? '#' + T[0] + (T.length > 1 ? ` +${T.length - 1}` : '') : '' }, 'sep', { id: 'open', label: '펼쳐서 쓰기', icon: 'bookw' }, { id: 'star', label: e.st ? '별표 떼기' : '별표', icon: 'star' }, 'sep', { id: 'del', label: '지우기', icon: 'trash', danger: true }], x, y);
    if (!v || !H.V || !ent(id)) { rest(); return; } const an = k => anchorOf(e, k) || { getBoundingClientRect: () => ({ left: x, right: x + 40, top: y, bottom: y }) };
    if (v.startsWith('s:')) H.setSt(id, v.slice(2)); else if (v.startsWith('p:')) setP(id, 'pr', +v.slice(2)); else if (v.startsWith('i:')) setP(id, 'im', +v.slice(2));
    else if (v === 'due') { const a = anchorOf(e, 'due'); askDue(e, a, a ? null : { x, y }); } else if (v === 'tg') askTag(e, an('tg')); else if (v === 'open') H.open(id); else if (v === 'star') { if (e.st) delete e.st; else e.st = 1; H.touch(e); H.repaint(); } else if (v === 'del') H.del(id);
  }

  /* ---------- 줄공책의 손길 — 글을 쓰는 것만 생각하게 ---------- */
  const newBox = () => $('.dx-pg.l .bv-nw', H.V.root);
  function put(texts, afterId) {   // 여러 줄을 한 번에 — 돌려주는 것은 만든 것들
    H.V.star = false; const b = H.body(), E = texts.map(fresh); let i = afterId ? b.ents.findIndex(e => e.id === afterId) + 1 : b.ents.length; if (i <= 0) i = b.ents.length; b.ents.splice(i, 0, ...E); H.touch(); return E;
  }
  function take(t) {   // 맨 아래 칸에 쓴 것 → 한 줄(칸은 그대로 — 이어서 쓰게)
    const L = lines(t.value), st = H.V.star; H.V.draft = ''; t.value = ''; pv(t); grow(t); if (!L.length) return []; const E = put(L), li = t.closest('.bv-ln'); if (st) { H.repaint(); return E; } E.forEach(e => { const x = el(lineH(e)); li.before(x); grow($('.bv-t', x)); }); side(); H.chrome(); li.scrollIntoView({ block: 'nearest' }); return E;
  }
  function settle(t) {   // 줄에서 손을 뗌 — 빈 줄은 사라지고, 덧붙인 #태그 · ‘까지’를 알아들음
    const li = t.closest('.bv-ln'), e = li && ent(li.dataset.e); if (!e) return; e.h = one(t.value).slice(0, HMAX);
    if (!e.h && !tgOf(e).length && !dueOf(e) && !e.its.length && !Object.keys(e.f || {}).length) { const b = H.body(); b.ents = b.ents.filter(x => x !== e); if (H.V.eid === e.id) H.V.eid = null; H.touch(); li.remove(); side(); H.chrome(); return; }
    const ch = (one(t._was) !== one(t.value) || /#/.test(e.h)) && reread(e); if (t.value !== e.h) { t.value = e.h; grow(t); } if (ch || t._pv != null) $('.bv-ps', li).innerHTML = slots(e); if (ch) H.touch(e); t._was = t.value; t._pv = null; side();
  }
  function lineKey(ev, t) {
    if (ev.isComposing || ev.keyCode === 229) return false; const li = t.closest('.bv-ln'), nw = t.matches('.bv-nw'), a = t.selectionStart, z = t.selectionEnd, prev = li.previousElementSibling, next = li.nextElementSibling, go = (x, at) => { const q = x && $('.bv-t', x); if (!q) return false; q.focus(); const n = at === 'end' ? q.value.length : Math.min(at || 0, q.value.length); q.setSelectionRange(n, n); return true; };
    if (ev.key === 'Enter') { ev.preventDefault(); if (nw) { take(t); return true; }
      const tail = t.value.slice(z), head = t.value.slice(0, a); if (!one(head) && !one(tail)) { go(next, 'end'); return true; }   // 있던 줄 — 그 아래에 새 줄(글 가운데면 나눔)
      if (!one(head)) { const b = H.body(), i = b.ents.findIndex(x => x.id === li.dataset.e), E = put(['·'])[0]; E.h = ''; b.ents.splice(b.ents.indexOf(E), 1); b.ents.splice(Math.max(0, i), 0, E); const x = el(lineH(E)); li.before(x); go(x, 0); return true; }   // 맨 앞에서 누르면 위에 빈 줄
      if (one(tail)) { t.value = one(head); grow(t); } const e = ent(li.dataset.e); if (e) e.h = t.value; if (!one(tail) && next && next.classList.contains('new')) { settle(t); go(next, 0); return true; }
      const E = put(['·'], li.dataset.e)[0]; E.h = one(tail); const x = el(lineH(E)); li.after(x); grow($('.bv-t', x)); settle(t); go(x, 0); return true; }
    if (ev.key === 'Backspace' && a === 0 && z === 0 && prev && (!t.value || nw)) { if (nw && t.value) return false; ev.preventDefault(); if (!nw) { t.value = ''; go(prev, 'end'); } else go(prev, 'end'); return true; }
    if (ev.key === 'ArrowUp' && prev && (t.offsetHeight <= 36 || a === 0)) { ev.preventDefault(); go(prev, a); return true; }
    if (ev.key === 'ArrowDown' && next && (t.offsetHeight <= 36 || z === t.value.length)) { ev.preventDefault(); go(next, a); return true; }
    if (nw && !t.value) {   // 비어 있는 새 줄 — 커서는 그냥 기다리는 중이므로 쪽을 볼 때의 글쇠가 그대로 듣게(← → 넘기기 · Delete 고른 줄 지우기 · Esc 책 닫기)
      const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[ev.key]; if (d) { ev.preventDefault(); t.blur(); H.turn(d); return true; }
      if (ev.key === 'Delete' && H.V.eid && plans().some(e => e.id === H.V.eid)) { ev.preventDefault(); H.del(H.V.eid); return true; }
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); H.close(); return true; }
    }
    if (ev.key === 'Escape') { ev.preventDefault(); t.blur(); $('.dx', H.V.root).focus({ preventScroll: true }); return true; }
    return false;
  }

  /* ---------- 끌기 — 줄 · 쪽지 → 판의 칸(우선도와 중요도 한 번에) · 색인 귀(상태) · 줄 사이(차례) / 목록의 줄 → 다른 묶음 ---------- */
  function wireDrag(root) {
    let down = null, s = null;
    root.addEventListener('pointerdown', ev => { down = null; if (!H.V || !H.V.vw || !ev.target.closest) return; const t = ev.target, g = t.closest('.bv-grip'), x = g ? g.closest('.bv-ln') : t.closest('.bv-slip') || (ev.pointerType !== 'touch' && !t.closest('button') ? t.closest('.bv-row') : null); if (x) down = x; }, true);
    U.drag(root, { skip: () => !down, onStart: m => { s = down && down.isConnected ? start(down) : null; if (s) move(s, m); }, onMove: m => { if (s) move(s, m); }, onEnd: () => { const d = s; s = null; if (d) end(d); } });
  }
  function start(x) {
    const e = ent(x.dataset.e); if (!e) return null; const a = document.activeElement; if (a && a.matches && a.matches('.bv-t')) a.blur(); if (!ent(e.id)) return null;
    const g = el(`<div class="zb-ghost">${sIc(H.stOf(e))}<span>${esc(one(e.h) || H.T().ent)}</span></div>`); document.body.appendChild(g); x.classList.add('src'); document.body.classList.add('vb-dragging');
    return { e, x: $(`.dx-pg [data-e="${CSS.escape(e.id)}"]`, H.V.root) || x, slip: x.matches('.bv-slip'), g, mark: el('<i class="bv-drop" aria-hidden="true"></i>'), over: null, to: null };
  }
  const near = (box, sel, y, me) => { let bf = null; for (const k of $$(sel, box)) { if (k === me) continue; const r = k.getBoundingClientRect(); if (y < r.top + r.height / 2) { bf = k; break; } } return bf; };
  function move(s, m) {
    const V = H.V, x = m.clientX, y = m.clientY; s.g.style.transform = `translate(${Math.round(x + 12)}px,${Math.round(y - 14)}px)`; const t = document.elementFromPoint(x, y), q = c => (t && t.closest ? t.closest(c) : null);
    const pg = q('.dx-pg'); if (pg) { const r = pg.getBoundingClientRect(); if (y > r.bottom - 36) pg.scrollTop += 12; else if (y < r.top + 36) pg.scrollTop -= 12; }
    const over = o => { if (s.over !== o) { if (s.over) s.over.classList.remove('over'); s.over = o; if (o) o.classList.add('over'); } }, line = (box, bf, me) => { if (s.mark.parentNode !== box) box.appendChild(s.mark); const br = box.getBoundingClientRect(), L = [...box.children].filter(k => k.dataset && k.dataset.e && k !== me), last = L[L.length - 1]; s.mark.style.top = ((bf ? bf.getBoundingClientRect().top : last ? last.getBoundingClientRect().bottom : br.top) - br.top - 1) + 'px'; };
    s.to = null; let o = null, keep = false; const tb = q('.dx-tabs button[data-dst]'), c = q('.bv-cell');
    if (tb) { if (tb.dataset.dst !== H.stOf(s.e)) { o = tb; s.to = { st: tb.dataset.dst }; } }
    else if (c) { o = c; s.to = { pr: +c.dataset.pr, im: +c.dataset.im }; }
    else if (V.vw === 'plan' && pg && pg.classList.contains('l')) { if (s.slip) { o = $('.bv-pad', pg); s.to = { pr: 0, im: 0 }; } else { const box = $('.bv-lines', pg), me = $(`.bv-ln[data-e="${CSS.escape(s.e.id)}"]`, box), bf = near(box, '.bv-ln[data-e]', y, me); line(box, bf, me); keep = true; s.to = { before: bf ? bf.dataset.e : '' }; } }
    else if (V.vw === 'list') { const g = q('.bv-g'), md = mem().m; if (g) { const k = g.dataset.g, from = s.x.closest('.bv-g'), same = from && from.dataset.g === k, box = $('.bv-ol', g);
      if (same) { if (md === 'state' && box) { const me = $(`.bv-row[data-e="${CSS.escape(s.e.id)}"]`, box), bf = near(box, '.bv-row', y, me); line(box, bf, me); keep = true; s.to = { before: bf ? bf.dataset.e : '', within: k }; } }
      else { const a = gset(k, s.e); if (a) { o = g; s.to = a; } } } }
    if (!keep) s.mark.remove(); over(o);
  }
  // 목록의 묶음에 놓으면 무엇이 바뀌나 — 상태 · 우선도 · 중요도 · 태그 · 기한(지남 · 오늘 · 이번 주처럼 날이 하나로 정해지지 않는 곳에는 놓지 않음 — ‘오늘’ · ‘기한 없음’만)
  function gset(k, e) { if (H.ST.some(x => x[0] === k)) return { st: k }; const m = /^(pr|im)([0-3])$/.exec(k); if (m) return { [m[1]]: +m[2] }; if (k === 'today') return { due: When.today() }; if (k === 'none') return { due: '' }; if (k === 'tg0') return tgOf(e).length ? { tg: [] } : null; if (k.startsWith('tg:')) return { tg: [...new Set(tgOf(e).concat(k.slice(3)))] }; return null; }
  function end(s) {
    s.g.remove(); s.mark.remove(); if (s.over) s.over.classList.remove('over'); $$('.src', H.V ? H.V.root : document).forEach(x => x.classList.remove('src')); document.body.classList.remove('vb-dragging'); if (!H.V || !s.to || !ent(s.e.id)) { rest(); return; } const e = s.e, to = s.to, b = H.body();
    if (to.st) { H.setSt(e.id, to.st); return; }
    if ('before' in to) { const L = b.ents, i = L.indexOf(e); if (to.before === e.id) return; L.splice(i, 1); let j = to.before ? L.findIndex(x => x.id === to.before) : -1; if (j < 0) { const S = L.filter(x => H.stOf(x) === H.stOf(e)), z = S[S.length - 1]; j = z ? L.indexOf(z) + 1 : L.length; } L.splice(j, 0, e); if (j === i) return; H.touch(e); H.V.eid = e.id; H.repaint(); return; }
    ['pr', 'im', 'due', 'tg'].forEach(k => { if (!(k in to)) return; const v = to[k]; if (v && (!Array.isArray(v) || v.length)) e[k] = v; else delete e[k]; }); H.V.eid = e.id; H.touch(e); H.repaint(); const x = $(`.bv-slip[data-e="${CSS.escape(e.id)}"]`, H.V.root); if (x) x.classList.add('in');
  }

  /* ---------- 눌림 · 글쇠 ---------- */
  function click(ev) { const r = click0(ev); if (r) rest(); return r; }
  function click0(ev) {   // true = 여기서 처리함(book.js의 눌림 길목이 먼저 물음)
    const V = H.V, t = ev.target, q = c => t.closest(c), own = () => { const x = q('[data-e], [data-ppe]'); return x ? x.dataset.e || x.dataset.ppe : V.vw === 'list' ? V.eid : null; };
    { const x = q('[data-ps]'); if (x) { const [k, n] = x.dataset.ps.split(':'), e = ent(own()); if (e) setP(e.id, k, (k === 'pr' ? prOf(e) : imOf(e)) === +n ? 0 : +n); return true; } }
    { const x = q('[data-pp]'); if (x) { const id = own(); if (V.vw) pick(id); const y = x.isConnected ? x : anchorOf(ent(id) || {}, x.dataset.pp); if (y) askP(y, id); return true; } }
    if (!V.vw || q('.bk-fillsmp')) return false;
    { const x = q('[data-vgo]'); if (x) { H.view(x.dataset.vgo, true); return true; } }
    { const x = q('[data-mk]'); if (x) { const e = ent(own()); if (e) askSt(e, x.getBoundingClientRect()); return true; } }
    { const x = q('[data-dl]'); if (x) { const id = own(), li = x.closest('.bv-ln'), t = $('.bv-t', li); if (t && ent(id)) ent(id).h = one(t.value).slice(0, HMAX); H.del(id); return true; } }
    { const x = q('[data-md]'); if (x) { setMem({ m: x.dataset.md }); H.repaint(); return true; } }
    { const x = q('[data-tf]'); if (x) { const F = mem().f, k = x.dataset.tf; setMem({ f: F.includes(k) ? F.filter(y => y !== k) : F.concat(k) }); H.repaint(); return true; } }
    { const x = q('.bv-gh'); if (x) { const k = x.closest('.bv-g').dataset.g, X = mem().x; X[k] = X[k] ? 0 : 1; setMem({ x: X }); H.repaint(); return true; } }
    { const x = q('.bk-st button'); if (x) { H.setSt(V.eid, x.dataset.s); return true; } }
    if (q('[data-open]')) { H.open(V.eid); return true; } if (q('[data-start]')) { H.setSt(V.eid, 'ing'); return true; }
    { const x = q('.bk-ck.ro .b, .bk-ck.ro .t'); if (x) { const e = ent(V.eid), c = e && checkOf(e).L.find(y => y.id === x.closest('li').dataset.c); if (c) { c.d = c.d ? 0 : 1; H.touch(e); H.repaint(); } return true; } }
    { const x = q('.bv-row'); if (x) { if (innerWidth <= 760) H.open(x.dataset.e); else pick(x.dataset.e); return true; } } { const x = q('.bv-slip'); if (x) { pick(x.dataset.e, true); return true; } }
    { const x = q('.bv-cell'); if (x) { const e = ent(V.eid); if (e && H.stOf(e) === 'plan') { e.pr = +x.dataset.pr; e.im = +x.dataset.im; H.touch(e); H.repaint(); } return true; } }   // 줄을 고른 채 칸을 눌러도(손가락)
    if (q('.bv-blank, .bv-pad') && !q('.bv-ln')) { const n = newBox(); if (n) n.focus(); return true; }
    return !!q('.dx-pg');
  }
  function key(ev, typing) {   // book.js의 글쇠 길목에서 — true = 가져감
    const V = H.V; if (typing) { const t = ev.target; return t.matches('.bv-t') ? (lineKey(ev, t), true) : false; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return false;
    const vis = V.vw === 'list' ? $$('.dx-pg.l .bv-row', V.root).map(x => x.dataset.e) : plans().map(e => e.id), i = vis.indexOf(V.eid);
    if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && vis.length) { ev.preventDefault(); pick(vis[Math.max(0, Math.min(vis.length - 1, i < 0 ? 0 : i + (ev.key === 'ArrowDown' ? 1 : -1)))], true); return true; }
    if (ev.key === 'Enter' && V.eid && ev.target.closest && !ev.target.closest('button')) { ev.preventDefault(); if (V.vw === 'list') H.open(V.eid); else caretTo({ id: V.eid, a: 999, b: 999 }); return true; }
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && V.eid && vis.includes(V.eid)) { ev.preventDefault(); H.del(V.eid); return true; }
    if (V.vw === 'plan' && ((String(ev.key).length === 1 && ev.key !== ' ') || ev.key === 'Process')) { const n = newBox(); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } return true; }   // 커서가 다른 데 있어도 아무 글자나 치면 바로 적힘
    return false;
  }
  function wire(root, host) {
    H = host; wireDrag(root);
    root.addEventListener('input', ev => { const t = ev.target; if (!t.matches || !t.matches('.bv-t')) return;
      if (/[\r\n]/.test(t.value) && !t.matches('.bv-nw')) { const at = t.value.search(/[\r\n]/), br = ev.inputType === 'insertLineBreak'; t.value = br ? t.value.replace(/[\r\n]+/, '') : t.value.replace(/\s*[\r\n]+\s*/g, ' '); if (br) { t.setSelectionRange(at, at); lineKey({ key: 'Enter', preventDefault() {} }, t); return; } }   // 글쇠 없이 들어온 Enter(폰 자판 · 한글을 조합하던 중의 Enter)도 있던 줄에서는 ‘아래에 새 줄’
      if (t.matches('.bv-nw') && /\n/.test(t.value)) { take(t); return; } grow(t); if (t.matches('.bv-nw')) { H.V.draft = t.value; pv(t); return; } const e = ent(t.closest('.bv-ln').dataset.e); if (e) { e.h = t.value.slice(0, HMAX); H.touch(e); pv(t); } });
    root.addEventListener('focusin', ev => { const t = ev.target; if (t.matches && t.matches('.bv-t:not(.bv-nw)') && H.V) { t._was = t.value; t._pv = null; pick(t.closest('.bv-ln').dataset.e); } });
    root.addEventListener('focusout', ev => { const t = ev.target; if (!H.V || H.V.busy || !t.matches || !t.matches('.bv-t') || !t.isConnected || !document.hasFocus()) return; if (!t.matches('.bv-nw')) { settle(t); return; } if (one(t.value) && ev.relatedTarget !== t) take(t); });
    root.addEventListener('paste', ev => { const t = ev.target; if (!t.matches || !t.matches('.bv-t')) return; const L = lines((ev.clipboardData && ev.clipboardData.getData('text/plain')) || ''); if (L.length < 2) return; ev.preventDefault(); ev.stopPropagation();   // 여러 줄 = 줄마다 하나(글머리표 · 번호 · 네모는 떼고)
      if (t.matches('.bv-nw')) { t.value = one(t.value + ' ' + L[0]); const h = t.value; t.value = [h].concat(L.slice(1)).join('\n'); take(t); t.focus(); }
      else { const li = t.closest('.bv-ln'), a = t.selectionStart, z = t.selectionEnd; t.value = one(t.value.slice(0, a) + L[0] + t.value.slice(z)); const e = ent(li.dataset.e); if (e) e.h = t.value.slice(0, HMAX); put(L.slice(1), li.dataset.e); H.repaint(); }
      U.toast(`${fmt(L.length)}줄을 예정에 적었어요`, 2400); });
    root.addEventListener('dblclick', ev => { if (!H.V || !H.V.vw || !ev.target.closest) return; const x = ev.target.closest('.bv-row, .bv-slip'); if (x && !ev.target.closest('.bv-mk, .bv-p')) H.open(x.dataset.e); });
    root.addEventListener('pointerup', ev => { if (ev.pointerType !== 'touch' && H.V && H.V.vw === 'plan') setTimeout(rest, 0); });   // 쓰던 줄이 있으면 누르는 순간 쪽이 다시 그려져 click이 오지 않음 — 그때도 커서는 새 줄로
    const menuAt = ev => { if (!H.V || !H.V.vw || !ev.target.closest) return false; const x = ev.target.closest('.bv-row, .bv-slip, .bv-ln[data-e]'); if (!x || (ev.target.matches('.bv-t') && ev.target.selectionStart !== ev.target.selectionEnd)) return false; rowMenu(x.dataset.e, ev.clientX, ev.clientY); return true; };
    root.addEventListener('contextmenu', ev => { if (menuAt(ev)) { ev.preventDefault(); ev.stopPropagation(); } }); press = menuAt;
  }
  function commit() { if (!H || !H.V || !H.V.vw) return; const a = document.activeElement, n = newBox(); if (n && one(n.value)) take(n); if (a && a.matches && a.matches('.bv-t:not(.bv-nw)') && H.V.root.contains(a)) settle(a); }   // 닫을 때 · 넘길 때 — 쓰던 줄까지 받음
  const focusNew = () => { const n = H && H.V ? newBox() : null; if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); } };
  // 판의 표지에서 바로 적기 — 책을 펴지 않고(book.js dump)
  return { PR, IM, wire, paint, side, click, key, commit, strip, slots, sIc, rib, dots, dd, prOf, imOf, dueOf, tgOf, read, reread, dateIn, lines, fresh, focusNew, tagClose, fades, get pop() { return !!tp; } };
})();
