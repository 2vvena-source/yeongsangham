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
   어디에 저장하는지는 주인(H = book.js의 BH)이 안다.
   v9.17(책 다듬기 5단계 — 작가 12/25 ‘위에 적은 목록 느낌은 구상 같은 다른 견본에도 있었으면 합니다’): 틀 여섯에 모두 [목록], 구상 노트에는 쏟아 적는 쪽도. 같은 표를 베끼지 않고 틀마다 제 얼굴로 —
     구상 노트 = 씨앗(단계 적어 둠 · 키우는 중 · 쓰기로 함 · 묵힘 / 끌림 · 갈래 · 태그 — 소재에는 기한 · 우선도가 없음: 글 속의 ‘봄까지만’을 날짜로 읽지 않음) · 인물 잡지 = 얼굴 카드 · 잡지 = 잡지의 차례 · 사전 = 가나다 · 빈 책 = 번호.
     무엇이 어떻게 다른지는 틀의 정의(book.js TPL)의 lv 한 곳에서 읽는다(아래 lv). 쏟아 적는 쪽이 없는 틀은 목록 맨 아래에 바로 적는 줄.
     같은 판에 함께(작가 12/27 15:51): 태그 우클릭(이름 바꾸기 · 지우기) · 줄 사이 빈칸(br) · 길게 쓰는 종이(lg)와 [어디에 둘까] — 퀘스트에는 길게 쓰기가 없음.
   ============================================================ */
const BView = (() => {
  const { $, $$, el, esc } = U; const ic = k => Icons.ui(k, 'ic'), sv = k => Icons.svg(k, 'ic');
  const fmt = n => Number(n || 0).toLocaleString('ko-KR'), one = s => String(s || '').replace(/\s*\n+\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const PR = [[1, '먼저'], [2, '다음'], [3, '나중']], IM = [[3, '높음'], [2, '보통'], [1, '낮음']], HMAX = 120, TGMAX = 8;
  let H = null, tp = null, press = null;

  /* ---------- 틀마다 다른 것(TPL의 lv) ----------
       row 줄의 모양: quest 의뢰서 줄 · seed 씨앗(문장이라 두 줄까지 + 자란 것은 아래에 한 줄 더) · face 얼굴 카드 · toc 잡지의 차례 · word 한 줄(여백에 첫소리나 번호 — gu 'cho' | 'no')
       md 묶는 법(맨 앞의 것이 처음 보이는 것) · mn 그 이름 · sl 줄과 오른쪽에 붙는 칸(tg 태그 · pr 우선도 · im 중요도 · due 기한) · im 중요도 칸을 다른 이름으로(구상 노트의 끌림 { n, q, tip, L })
       go 상태로 묶을 때의 차례 · end 어느 보기에서나 맨 뒤에 따로 두는 상태 · x 처음에 접어 두는 묶음 · pl 쏟아 적는 쪽의 말 { n 쪽 이름(%=왼쪽 쪽을 부르는 이름), tip, one · many 적은 뒤의 알림 } */
  const MD = { state: '상태', due: '기한', pr: '우선도', im: '중요도', tg: '태그', k: '갈래', abc: '가나다', num: '적은 차례' }, LV0 = { row: 'word', md: ['num', 'k', 'tg'], sl: ['tg'] };
  const TT = T => T || (H && H.V ? H.T() : null) || {}, lv = T => TT(T).lv || LV0, has = (k, T) => lv(T).sl.includes(k), planOn = T => (TT(T).vw || []).includes('plan');
  const IMN = T => lv(T).im || { n: '중요도', tip: '얼마나 무거운 일인지', L: IM }, plW = T => Object.assign({ n: '예정', tip: '', one: '적었어요', many: '#줄을 적었어요' }, lv(T).pl), planName = T => plW(T).n.replace('%', TT(T).ent);
  const modes = () => { const v = lv(); return v.md.map(k => [k, (v.mn && v.mn[k]) || (k === 'im' ? IMN().n : MD[k])]); };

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

  // 줄 오른쪽의 칸(퀘스트는 넷) — 정한 것만 보이고, 안 정한 칸은 줄에 손을 올릴 때만 옅게(자리는 늘 잡아 두어 줄이 흔들리지 않게)
  function slots(e) {
    const T = tgOf(e), p = prOf(e), m = imOf(e), I = IMN(), du = has('due') ? dd(dueOf(e), H.stOf(e) === 'done') : null;
    const B = (k, on, inner, tip) => `<button type="button" class="bv-p ${k}${on ? '' : ' no'}" data-pp="${k}" tabindex="-1" title="${esc(tip)}" aria-label="${esc(tip)}">${inner}</button>`;
    const P = { lg: () => { const n = cnt(lgTx(e)); return B('lg', n, n ? `<span class="bv-lgc">${ic('paper')}${fmt(n)}</span>` : ic('paper'), n ? `길게 쓴 글 ${fmt(n)}자 — 누르면 오른쪽에` : '길게 쓰기 — 오른쪽에 넓은 종이가 열려요'); }, tg: () => B('tg', T.length, T.length ? T.slice(0, 2).map(tagH).join('') + (T.length > 2 ? `<i class="bv-tg n">+${T.length - 2}</i>` : '') + (T.length > 1 ? `<i class="bv-tg n ph">+${T.length - 1}</i>` : '') : sv('tag'), T.length ? '태그 — ' + T.map(t => '#' + t).join(' ') : '태그 붙이기'),
      pr: () => B('pr', p, rib(p), p ? `우선도 — ${nameP(PR, p)}` : '우선도 — 먼저 할 차례'), im: () => B('im', m, dots(m), `${I.n} — ${m ? nameP(I.L, m) : I.tip}`),
      due: () => B('due', du, du ? `<span class="qs-due ${du.cls}">${esc(du.txt)}</span>` : sv('calendar'), du ? `기한 — ${du.alt}` : '기한 정하기') };
    return (lgOf(e) && !has('lg') ? ['lg'] : []).concat(lv().sl).map(k => P[k]()).join('');   // 길게 쓰기가 없는 틀이라도 이미 쓴 글이 있으면 보임(틀을 바꾼 책)
  }
  const mark = e => { const s = H.stOf(e); return `<button type="button" class="bv-mk" data-mk tabindex="-1" title="${H.stName(e)} — 누르면 상태를 바꿔요" aria-label="상태 — ${H.stName(e)}">${sIc(s)}</button>`; };

  // 의뢰서의 네 칸(퀘스트를 펼친 쪽 · 목록의 오른쪽) — 이름 아래 값, 의뢰서 표와 같은 결. 구상 노트는 둘(끌림 · 태그)
  function strip(e) {
    const T = tgOf(e), p = prOf(e), m = imOf(e), I = IMN(), k = has('due') ? dueOf(e) : '', du = dd(k, H.stOf(e) === 'done'), S = lv().sl.filter(x => x !== 'lg');
    const C = { due: () => `<div class="c due"><b>기한</b><button type="button" class="v" data-pp="due" title="${k ? '기한 바꾸기 · 없애기' : '기한 정하기'}">${du ? `<span>${esc(du.alt)}</span><span class="qs-due ${du.cls}">${esc(du.txt)}</span>` : `${sv('calendar')}<em>없음</em>`}</button></div>`,
      pr: () => `<div class="c pr"><b>우선도</b><span class="v" role="radiogroup" aria-label="우선도">${PR.map(([n, t]) => `<button type="button" role="radio" aria-checked="${p === n}" data-ps="pr:${n}" class="${p === n ? 'on' : ''}" title="${t}${p === n ? ' — 다시 누르면 지워요' : ''}">${rib(n)}</button>`).join('')}<em>${nameP(PR, p)}</em></span></div>`,
      im: () => `<div class="c im"><b>${I.n}</b><span class="v" role="radiogroup" aria-label="${I.n}">${[1, 2, 3].map(n => `<button type="button" role="radio" aria-checked="${m === n}" data-ps="im:${n}" class="${n <= m ? 'on' : ''}" title="${nameP(I.L, n)}${m === n ? ' — 다시 누르면 지워요' : ''}"><i></i></button>`).join('')}<em>${nameP(I.L, m)}</em></span></div>`,
      tg: () => `<div class="c tg"><b>태그</b><span class="v">${tagBs(T)}</span></div>` };
    return `<div class="bv-stw"><div class="bv-st n${S.length}" data-ppe="${esc(e.id)}">${['due', 'pr', 'im', 'tg'].filter(x => S.includes(x)).map(x => C[x]()).join('')}</div></div>`;
  }
  const tagBs = T => `${T.map(t => `<button type="button" class="bv-tg" data-pp="tg" title="태그 고치기">#${esc(t)}</button>`).join('')}<button type="button" class="bv-tga" data-pp="tg" title="태그 붙이기" aria-label="태그 붙이기">${ic('plus')}</button>`;
  // 상태가 없는 틀(사전 · 인물 · 잡지 · 빈 책)의 태그 — 이름 아래 한 줄. 붙인 것이 없으면 쪽에서는 아무것도 안 보이고(목록의 오른쪽에만 붙이는 자리 — add), ⋯ 메뉴의 ‘태그…’로 붙임
  const tagLine = (e, add) => { const T = tgOf(e); return T.length ? `<div class="bv-tl" data-ppe="${esc(e.id)}">${tagBs(T)}</div>` : add ? `<div class="bv-tl" data-ppe="${esc(e.id)}"><button type="button" class="bv-tga w" data-pp="tg">${ic('plus')}<span>태그</span></button></div>` : ''; };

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
  function read(line, now, T) {   // 한 줄 → { h, tg, due }. 태그 · 날짜만 쓴 줄은 그 말이 제목이 됨(빈 줄이 되지 않게) · 기한이 없는 틀(구상 노트의 ‘봄까지만 함께 살기로 했다’)에서는 날짜로 읽지 않음
    const raw = one(line).slice(0, 400), tg = []; let h = raw.replace(/([가-힣ㄱ-ㅎㅏ-ㅣ)\]}”’」』!?.…,])#(?=[^\s#])/g, '$1 #'); const q = (T || (H && H.V) ? has('due', T) : true) ? dateIn(h, now) : null; if (q) h = q.rest;   // ‘초고#원고’처럼 붙여 써도(영문 뒤의 #은 C# 같은 말이라 그대로)
    h = h.replace(/(^|[\s,(\[])#(?!\d+(?:\s|$))([^\s#,]{1,16})(?=[\s#,]|$)/g, (m, a, t) => { const x = tagIn(t.replace(/[.!?~…)\]]+$/, '')); if (!x) return m; tg.push(x); return a; });
    if (!tg.length && !q) return { h: raw.slice(0, HMAX), tg: [], due: '' }; h = trimSep(h);
    return { h: (h || (tg.length ? [...new Set(tg)].join(' ') : q.w)).slice(0, HMAX), tg: [...new Set(tg)], due: q ? q.due : '' };
  }
  const bare = x => x.replace(/^\s*(?:[-–—•·*▪☐☑□■✓]|\d{1,2}[.)]|\[[ xX]?\])\s+/, '').trim(), lines = s => String(s || '').split(/\r?\n/).map(bare).filter(Boolean);
  /* ---------- 빈칸(v9.17) — 작가 12/27 15:51 ‘목록 사이에 빈칸도 가능하게 · 일종의 시각적 영역 구분 · 구분선 같은 건 필요 없음’ ----------
       손길은 글 쓰는 화면 그대로: 빈 줄에서 Enter = 그 줄이 빈칸으로 남음 · 빈칸을 누르면 거기에 씀 · Backspace로 지움. Enter로 막 생긴 빈 줄은 쓰지 않고 떠나면 사라짐(.pv0).
       자료는 그 아래 줄의 br(위에 몇 칸 비우나) — 빈칸이 퀘스트나 씨앗으로 세어지지 않게. 맨 끝의 빈칸은 다음에 쓰는 줄이 받음(V.gap). 줄이 빠지면(지우기 · 시작하기 · 옮기기) 빈칸은 그 아래 줄이 물려받음(hand). */
  const BRMAX = 8, cap = n => Math.max(0, Math.min(BRMAX, n)), brOf = e => { const n = Math.round(+(e && e.br)); return n > 0 ? Math.min(n, BRMAX) : 0; }, setBr = (e, n) => { n = cap(n); if (n) e.br = n; else delete e.br; };
  const blocks = s => { let g = 0, tight = false; const out = []; String(s || '').split(/\r?\n/).forEach(x => { const t = bare(x); if (!t) { if (out.length) g++; return; } if (out.length && !g) tight = true; out.push({ t, br: cap(g) }); g = 0; }); if (!tight && out.length > 2) out.forEach(o => { o.br = 0; }); return out; };   // 붙여넣은 글의 빈 줄 → 빈칸(줄마다 하나씩 떠 있는 글은 원래 그런 글이므로 붙여서)
  const gapOk = () => H.V.vw === 'plan' || (!planOn() && H.T().ix === 'num' && mem().m === 'num'), seq = () => H.body().ents.filter(planOn() ? e => H.stOf(e) === 'plan' : e => !H.loose(e));   // gapOk = 빈칸이 뜻이 있는 곳 — 적은 차례 그대로 보이는 자리(가나다 · 갈래로 묶은 목록에는 없음) · seq = 그 줄들(별표만 보는 중이라도 전부)
  const G0 = new WeakSet();   // 빈칸이었다가 글이 들어온 줄 — 도로 비우면 빈칸으로 돌아감
  function hand(e, back) {   // 줄 e가 빠지기 직전에 — 위의 빈칸을 아래 줄에. 돌려주는 것은 되돌리는 손
    if (!H || !H.V || !H.body()) return null; const V = H.V, L = seq(), i = L.indexOf(e), nx = i < 0 ? null : L[i + 1] || null, n = brOf(e), v = m => cap(back ? n + 1 + m : Math.max(n, m)); if (i < 0 || (!n && !back)) return null; const eid = e.id, nid = nx && nx.id, w = nx ? brOf(nx) : V.gap || 0;
    delete e.br; if (nx) setBr(nx, v(w)); else V.gap = v(w); return b => { const a = b.ents.find(x => x.id === eid), z = nid && b.ents.find(x => x.id === nid); if (a) setBr(a, n); if (z) setBr(z, w); else if (!nid && H.V === V) V.gap = w; };
  }
  /* ---------- 길게 쓴 글(v9.17) — 작가 12/27 15:51 ‘구상 노트 포함해서 마구 적는 곳(퀘스트는 제외) 문서도 바로 가능했으면 · 바로 길게 적게. 그러고 나서 위치 배정하게 · 투명 스크롤도 적용 가능하게’ ----------
       줄에 붙는 넓은 종이 — 표제의 lg(걸러 낸 글: 굵게 · 형광펜까지, zine.js clean) · ha = 이름을 따로 안 지어 첫 줄이 이름인 것. [어디에 둘까]로 자리를 정하면 그 쪽의 글(칸에 잇거나 글 조각)이 되고 lg는 비워짐.
       쏟아 적는 쪽이 없는 틀에서는 자리를 정하기 전까지 쪽이 되지 않음(book.js loose — 목록 맨 위의 ‘적어 둔 글’에만 보임). */
  const LGMAX = 400000, lgOf = e => (e && typeof e.lg === 'string' ? e.lg : ''), lgTx = e => (lgOf(e) ? Zine.plain(Zine.clean(lgOf(e))) : ''), cnt = t => String(t || '').replace(/\r?\n/g, '').length, lgOk = T => !!lv(T).lg;
  const line1 = t => one(String(t || '').split(/\r?\n/).find(x => x.trim()) || ''), autoH = t => { const a = line1(t); if (a.length <= 40) return a; const m = /^.{4,39}?[.?!…。](?=\s|$)/.exec(a); if (m) return m[0]; const c = a.slice(0, 37), k = c.lastIndexOf(' '); return (k > 14 ? c.slice(0, k) : c) + '…'; };   // 첫 줄이 이름 — 길면 첫 문장, 그것도 길면 낱말 끝에서
  const lgRest = e => { const t = one(lgTx(e)), h = e.ha ? one(String(e.h || '').replace(/…$/, '')) : ''; return h && t.startsWith(h) ? t.slice(h.length).trim() : t; };   // 이름 다음에 이어지는 말(목록 · 표지의 한 줄)
  function fresh(line, T) { const r = read(line, 0, T), e = { id: U.uid(), h: r.h, f: {}, its: [], at: Date.now() }; if (planOn(T)) e.s = 'plan'; if (r.tg.length) e.tg = r.tg.slice(0, TGMAX); if (r.due) e.due = r.due; return e; }
  function reread(e, now, T) { const r = read(e.h, now, T); e.h = r.h; if (!r.tg.length && !r.due) return false; if (r.tg.length) e.tg = [...new Set(tgOf(e).concat(r.tg))].slice(0, TGMAX); if (r.due) e.due = r.due; return true; }   // 있던 줄 · 의뢰서 제목을 고치며 덧붙인 #태그 · ‘까지’도(부르는 쪽이 글을 고쳤을 때만 물음 — 제목이 된 ‘금요일까지’를 누를 때마다 다시 읽지 않게)

  /* ---------- 예정 — 줄공책 ---------- */
  const ent = id => { const b = H.body(); return b ? b.ents.find(e => e.id === id) || null : null; };
  const plans = () => H.order().filter(e => H.stOf(e) === 'plan');
  const gapLi = (id, i, pv) => `<li class="bv-ln gap${pv ? ' pv0' : ''}" data-gp="${esc(id)}" data-gi="${i}"><textarea class="bv-t bv-gt" rows="1" spellcheck="false" tabindex="-1" aria-label="${pv ? '새 줄' : '빈칸 — 쓰면 한 줄이 돼요'}" enterkeyhint="next"></textarea>${pv ? '' : `<button type="button" class="bv-x" data-gx tabindex="-1" title="빈칸 지우기" aria-label="빈칸 지우기">${ic('x')}</button>`}</li>`;
  const gapH = (id, n) => Array.from({ length: n || 0 }, (_, i) => gapLi(id, i)).join('');
  const isGap = x => !!x && x.classList.contains('gap'), isPv = x => !!x && x.classList.contains('pv0'), isNew = x => x.classList.contains('new');
  const ownLi = x => { while (isGap(x)) x = x.nextElementSibling; return x; };   // 빈칸이 딸린 줄 = 그 아래 줄(맨 끝이면 새 줄)
  const gapN = li => (isNew(li) ? H.V.gap || 0 : brOf(ent(li.dataset.e)));
  function fixGap(li) {   // 줄 위에 그려진 빈칸을 자료와 맞춤 — 있던 것은 그대로 두고 모자라면 더하고 남으면 덜어 냄(커서가 있는 칸은 남김)
    const id = isNew(li) ? '' : li.dataset.e, n = gapN(li), A = []; let x = li.previousElementSibling; for (; isGap(x); x = x.previousElementSibling) if (!isPv(x)) A.unshift(x);
    while (A.length < n) { const g = el(gapLi(id, 0)); (A[0] || li).before(g); A.unshift(g); } while (A.length > n) { const k = A.findIndex(g => !g.contains(document.activeElement)); A.splice(Math.max(0, k), 1)[0].remove(); }
    A.forEach((g, i) => { g.dataset.gp = id; g.dataset.gi = i; }); x = li.previousElementSibling; for (let i = n; isGap(x); x = x.previousElementSibling) { if (isPv(x)) { x.dataset.gp = id; x.dataset.gi = i; } else i--; } return A;
  }
  function gapTo(li, n) { n = cap(n); if (isNew(li)) H.V.gap = n; else { const e = ent(li.dataset.e); if (!e) return []; setBr(e, n); H.touch(e); } return fixGap(li); }
  function pvAt(before) { const g = el(gapLi('', 0, true)); before.before(g); fixGap(ownLi(g)); grow($('.bv-t', g)); return g; }   // 아직 쓰지 않은 줄 — 자료에는 없고, 글자가 들어오는 순간 줄이 됨
  function born(li) {   // 빈칸 · 막 생긴 줄에 글자가 들어옴 → 진짜 줄. 글을 쓰는 칸은 그대로 두고 둘레만 채움(한글을 조합하는 중에 칸이 바뀌면 첫 글자가 깨지므로)
    const ow = ownLi(li), t = $('.bv-t', li), pv = isPv(li), b = H.body(), nx = isNew(ow) ? null : ent(ow.dataset.e), n = gapN(ow), up = +li.dataset.gi || 0, e = put([{ t: '·', br: 0 }])[0];
    e.h = t.value.slice(0, HMAX); b.ents.splice(b.ents.indexOf(e), 1); b.ents.splice(nx ? b.ents.indexOf(nx) : b.ents.length, 0, e); setBr(e, up); if (nx) setBr(nx, n - up - (pv ? 0 : 1)); else H.V.gap = cap(n - up - (pv ? 0 : 1)); if (!pv) G0.add(e); H.V.eid = e.id;
    const y = el(lineH(e)), k = [...y.children], m = k.findIndex(x => x.matches('.bv-t')); $$('.bv-x', li).forEach(x => x.remove()); k.slice(0, m).forEach(x => t.before(x)); li.append(...k.slice(m + 1)); li.className = y.className; li.dataset.e = e.id; delete li.dataset.gp; delete li.dataset.gi; t.classList.remove('bv-gt'); t.maxLength = HMAX; t.setAttribute('aria-label', planName()); t._was = ''; t._pv = null;
    fixGap(li); fixGap(ow); relight(e.id); H.chrome(); headN(); return e;
  }
  const headN = () => { const n = $('.dx-pg.l .bv-n', H.V.root), k = plans().length; if (n && H.V.vw === 'plan') n.textContent = k ? fmt(k) : ''; };
  const lineH = e => `<li class="bv-ln${H.V.eid === e.id ? ' sel' : ''}" data-e="${esc(e.id)}"><button type="button" class="bv-grip" tabindex="-1" title="끌어서 차례를 바꾸거나 오른쪽 판에 놓기" aria-label="옮기기">${ic('grip')}</button>${mark(e)}<textarea class="bv-t" rows="1" maxlength="${HMAX}" spellcheck="false" aria-label="${esc(planName())}">${esc(e.h || '')}</textarea>${star(e)}<span class="bv-ps">${slots(e)}</span><button type="button" class="bv-x" data-dl tabindex="-1" title="줄 지우기" aria-label="줄 지우기">${ic('x')}</button></li>`;
  const lgB = () => `<button type="button" class="bv-lgb" data-lgnew tabindex="-1" title="길게 쓰기 — 오른쪽에 넓은 종이가 열려요. 자리는 다 쓰고 나서 정해요">${ic('paper')}<span>길게</span></button>`;
  function planL() {
    const V = H.V, L = plans(), n = L.length, W = plW();
    return `<div class="dx-rh"><span>${esc(H.name())}</span><i>${esc(H.stName({ s: 'plan' }))}</i></div><div class="bv-hd"><h1 class="bv-h1">${esc(planName())}</h1><em class="bv-n">${n ? fmt(n) : ''}</em></div>`
      + `<div class="bv-pad"><ol class="bv-lines">${L.map(e => gapH(e.id, brOf(e)) + lineH(e)).join('')}${gapH('', V.gap)}<li class="bv-ln new"><span class="bv-mk" aria-hidden="true">${ic('plus')}</span><textarea class="bv-t bv-nw" rows="1" spellcheck="false" placeholder="떠오르는 대로 — 쓰고 Enter" aria-label="새로 적기" enterkeyhint="next">${esc(V.draft || '')}</textarea><span class="bv-ps pv" aria-live="polite" hidden></span>${lgOk() ? lgB() : ''}</li></ol><div class="bv-blank" aria-hidden="true"></div></div>`
      + `<div class="bv-tip"><span>${W.tip} · 빈 줄에서 Enter는 빈칸</span>${H.body().ents.length ? '' : `<button type="button" class="bk-fillsmp" title="이 책을 어떻게 쓰는지 보여 주는 예시를 넣어요 — 지우고 쓰면 돼요">견본 내용으로 채워 보기</button>`}</div>`;
  }
  const slip = e => { const du = has('due') ? dd(dueOf(e), false) : null, half = has('pr') && (!prOf(e) || !imOf(e)); return `<button type="button" class="bv-slip${half ? ' half' : ''}${H.V.eid === e.id ? ' sel' : ''}" data-e="${esc(e.id)}" title="${esc(one(e.h) || '이름 없음')}${half ? ` — ${prOf(e) ? '중요도' : '우선도'}는 아직` : ''}"><span>${esc(one(e.h) || '이름 없음')}</span>${du ? `<i class="qs-due ${du.cls}">${esc(du.txt)}</i>` : ''}</button>`; };
  const rtB = on => (lgOk() ? `<div class="bv-md rt" role="tablist" aria-label="오른쪽 쪽"><button type="button" role="tab" data-rt="" aria-selected="${!on}" class="${on ? '' : 'on'}">${esc(IMN().n)}</button><button type="button" role="tab" data-rt="lg" aria-selected="${!!on}" class="${on ? 'on' : ''}">길게 쓰기</button></div>` : '');
  // 길게 쓰는 종이 — 쪽 하나를 통째로 쓰고 안에서 굴림(투명 스크롤 — 막대 없이 끝만 흐리게). 처음 쓰는 순간 왼쪽에 한 줄이 생기고, 자리는 나중에 [어디에 둘까]
  function sheetR() {
    const V = H.V, e = V.lg ? ent(V.lg) : null, n = cnt(lgTx(e)), plan = V.vw === 'plan';
    return `<div class="dx-rh"><i>${plan ? esc(H.stName({ s: 'plan' })) : '길게 쓰기'}</i><i class="bv-lgn">${n ? fmt(n) + '자' : ''}</i></div><div class="bv-hd"><h2 class="bv-h2">길게 쓰기</h2>${plan ? rtB(1) : ''}</div>`
      + `<input class="bv-lgt" type="text" maxlength="${HMAX}" spellcheck="false" autocomplete="off" placeholder="제목 — 비워 두면 첫 줄이 이름이 돼요" aria-label="제목" value="${esc(e && !e.ha ? e.h || '' : '')}">`
      + `<div class="bv-lgp" data-lg="${esc(e ? e.id : '')}" contenteditable="true" spellcheck="false" role="textbox" aria-multiline="true" aria-label="길게 쓰기" data-ph="생각나는 대로 길게 써요. 자리는 다 쓰고 나서 정해요">${Zine.clean(lgOf(e))}</div>`
      + `<div class="bv-cft lg"><button type="button" class="ibtn primary" data-place title="다 쓴 글을(글을 골랐으면 고른 부분만) 책의 한 자리로">${ic('fwd')}<span>어디에 둘까</span></button><button type="button" class="ibtn" data-lgnew title="새 종이 — 지금 것은 저장돼 있어요">${ic('plus')}<span>새로 쓰기</span></button><em></em></div>`;
  }
  const lgP = () => (H && H.V && H.V.vw && H.V.rt === 'lg' ? $('.dx-pg.r .bv-lgp', H.V.root) : null), bare0 = e => !e.its.length && !e.c && !Object.keys(e.f || {}).length && !(Array.isArray(e.z) && e.z.length);   // bare0 = 쪽에 아무것도 없는 것(줄만 있는 씨앗)
  function lgHead() { const p = lgP(); if (!p) return; const e = H.V.lg ? ent(H.V.lg) : null, n = cnt(lgTx(e)), a = $('.dx-pg.r .bv-lgn', H.V.root), m = $('.dx-pg.r .bv-cft.lg em', H.V.root); if (a) a.textContent = n ? fmt(n) + '자' : ''; if (m) m.textContent = n ? '저절로 저장돼요' : ''; }
  function lgPull() {   // 종이에 쓴 것 → 자료(칠 때마다). 바뀐 것이 없으면 아무 일도 하지 않음
    const p = lgP(); if (!p) return null; const V = H.V, ti = $('.dx-pg.r .bv-lgt', V.root), html = Zine.clean(p.innerHTML).slice(0, LGMAX), tx = Zine.plain(html), on = !!tx.trim(), h = one(ti.value).slice(0, HMAX); let e = V.lg ? ent(V.lg) : null; const made = !e;
    if (!e) { if (!on && !h) return null; V.star = false; e = { id: U.uid(), h: '', f: {}, its: [], s: 'plan', at: Date.now() }; if (V.vw === 'plan') { setBr(e, V.gap || 0); V.gap = 0; } H.body().ents.push(e); V.lg = V.eid = e.id; p.dataset.lg = e.id; }
    const w = [e.h, e.ha, e.lg]; e.h = h || autoH(tx); if (h) delete e.ha; else e.ha = 1; if (on) e.lg = html; else delete e.lg; if (!made && w[0] === e.h && w[1] === e.ha && w[2] === e.lg) return e;
    H.touch(e); lgHead(); lgLine(e, made); return e;
  }
  function lgLine(e, made) {   // 왼쪽의 그 줄 — 쓰는 대로 이름과 글자 수가 따라감
    const V = H.V, L = $('.dx-pg.l', V.root), R = $('.dx-pg.r', V.root), bk = innerWidth <= 760 ? $('.dx-book', V.root) : null, y0 = R.getBoundingClientRect().top, see = x => { if (bk) bk.scrollTop += R.getBoundingClientRect().top - y0; else if (x) x.scrollIntoView({ block: 'nearest' }); };   // 좁은 화면은 책이 위아래로 이어져 있음 — 위에 줄이 늘어도 쓰던 종이는 제자리에
    if (V.vw === 'plan') { if (H.stOf(e) !== 'plan') return; let li = $(`.bv-ln[data-e="${CSS.escape(e.id)}"]`, L); if (!li) { const nw = $('.bv-ln.new', L); if (!nw) return; li = el(lineH(e)); nw.before(li); fixGap(li); fixGap(nw); headN(); { const f = $('.bv-tip .bk-fillsmp', L); if (f) f.remove(); } H.chrome(); relight(e.id); grow($('.bv-t', li)); see(li); return; }
      const t = $('.bv-t', li); if (t !== document.activeElement && t.value !== e.h) { t.value = e.h; grow(t); } $('.bv-ps', li).innerHTML = slots(e); return; }
    const row = $(`.bv-row[data-e="${CSS.escape(e.id)}"]`, L); if (made || !row) { drawL(); H.chrome(); see($(`.bv-row[data-e="${CSS.escape(e.id)}"]`, L)); fades(); } else if (H.loose(e) || lv().row === 'seed') row.replaceWith(el(H.loose(e) ? rowLg(e) : rowH(e))); else { const p = $('.bv-ps', row); if (p) p.innerHTML = slots(e); }
  }
  const lgTidy = () => { const V = H.V, e = V.lg ? ent(V.lg) : null; if (!e || one(e.h) || lgOf(e) || tgOf(e).length || !bare0(e)) return; hand(e); const b = H.body(); b.ents = b.ents.filter(x => x !== e); if (V.eid === e.id) V.eid = null; V.lg = null; H.touch(); const li = $(`.dx-pg.l [data-e="${CSS.escape(e.id)}"]`, V.root), ow = li && li.matches('.bv-ln') ? ownLi(li.nextElementSibling) : null; if (li) li.remove(); if (ow) fixGap(ow); headN(); H.chrome(); };   // 쓰다가 다 지운 종이는 줄도 남기지 않음
  function lgTo(id, o = {}) {   // 그 줄의 종이로(없으면 새 종이)
    const V = H.V; lgPull(); lgTidy(); V.rt = 'lg'; V.lg = id && ent(id) ? id : null; V.eid = V.lg; relight(V.lg || ''); drawR(); const R = $('.dx-pg.r', V.root); R.scrollTop = 0; fades(); if (innerWidth <= 760) { const bk = $('.dx-book', V.root), tb = $('.dx-tabs', V.root); bk.scrollTop += R.getBoundingClientRect().top - bk.getBoundingClientRect().top - (tb ? tb.offsetHeight : 0); }
    const p = lgP(); if (p && (o.focus || mouse())) { p.focus({ preventScroll: true }); const g = getSelection(), r = document.createRange(); r.selectNodeContents(p); r.collapse(false); g.removeAllRanges(); g.addRange(r); p.scrollTop = p.scrollHeight; }
  }
  const lgNew = () => { const n = newBox(), E = n && one(n.value) ? take(n) : []; lgTo(E.length ? E[E.length - 1].id : null, { focus: true }); };   // 새 줄에 쓰던 것이 있으면 그 줄의 종이로
  const lgChip = e => { const n = cnt(lgTx(e)); return n ? `<button type="button" class="bv-lgchip" data-lgp="${esc(e.id)}" title="길게 써 둔 글 — 눌러서 이 책의 어디에 둘지 정해요">${ic('paper')}<span>적어 둔 글 ${fmt(n)}자</span><b>어디에 둘까</b></button>` : ''; };   // 펼친 쪽의 이름 아래 — 아직 자리를 안 정한 글이 있다는 표
  // 구상 노트의 오른쪽 — ‘무엇이 끌리나’ 세 단(가로 세로를 따질 것 없이 마음 가는 만큼만 · 끌어다 놓기는 판과 같음)
  function pullR() {
    const L = plans(), I = IMN(), on = L.filter(imOf);
    return `<div class="dx-rh"><i>${esc(I.n)}</i><span>${on.length ? `${fmt(on.length)} / ${fmt(L.length)}` : ''}</span></div><div class="bv-hd"><h2 class="bv-h2">${esc(I.q)}</h2>${rtB(0)}</div>`
      + `<div class="bv-pull" role="group" aria-label="${esc(I.n)}">${I.L.map(([m, t]) => `<div class="bv-lv l${m}"><div class="n">${dots(m)}<b>${esc(t)}</b></div><div class="bv-cell" data-im="${m}" title="${esc(t)}">${on.filter(e => imOf(e) === m).map(slip).join('')}</div></div>`).join('')}${on.length ? '' : `<p class="bv-map0">왼쪽 줄을 끌어다 놓아요</p>`}</div>`;
  }
  function planR() {
    if (!has('pr')) return pullR(); const L = plans(), on = L.filter(e => prOf(e) || imOf(e)), at = (p, m) => on.filter(e => (prOf(e) || 2) === p && (imOf(e) || 2) === m);
    return `<div class="dx-rh"><i>우선도 × 중요도</i><span>${on.length ? `${fmt(on.length)} / ${fmt(L.length)}` : ''}</span></div><div class="bv-hd"><h2 class="bv-h2">무엇부터 할까</h2></div>`
      + `<div class="bv-map" role="group" aria-label="우선도와 중요도 판"><i class="bv-o"></i>${PR.map(([n, t]) => `<div class="bv-ax x">${rib(n)}<b>${t}</b></div>`).join('')}`
      + IM.map(([m, t]) => `<div class="bv-ax y">${dots(m)}<b>${t}</b></div>` + PR.map(([p, pt]) => `<div class="bv-cell k${(4 - p) + m}" data-pr="${p}" data-im="${m}" title="${pt} · ${t}">${at(p, m).map(slip).join('')}</div>`).join('')).join('')
      + `${on.length ? '' : `<p class="bv-map0">왼쪽 줄을 끌어다 놓아요</p>`}</div>`;
  }

  /* ---------- 목록 — 전부를 훑는 쪽 ---------- */
  const mode0 = () => { const m = lv().md; return m[0] === 'k' && !H.body().ents.some(e => one(e.k)) ? m[1] : m[0]; };   // 처음 보이는 묶음 — 갈래를 아직 하나도 안 적은 책은 가나다로
  const mem = () => { const w = H.V.wid, a = UI.bv && typeof UI.bv === 'object' ? UI.bv : {}, o0 = a[w] && typeof a[w] === 'object' ? a[w] : {}, o = (o0.t || 'quest') === H.tpl() ? o0 : { f: o0.f }; return { t: H.tpl(), m: modes().some(x => x[0] === o.m) ? o.m : mode0(), f: Array.isArray(o.f) ? o.f.filter(t => typeof t === 'string') : [], x: Object.assign({}, lv().x, o.x && typeof o.x === 'object' ? o.x : {}) }; };   // t = 어느 틀에서 고른 것인지 — 틀을 바꾸면 묶는 법과 접은 묶음은 그 틀의 처음대로
  const setMem = p => { const w = H.V.wid; UI.bv = Object.assign({}, UI.bv, { [w]: Object.assign(mem(), p) }); saveUI(); };
  const checkOf = e => { const d = H.defs(e).find(x => x.k === 'check' && Array.isArray(e.f[x.id])), v = d ? e.f[d.id].filter(c => c && c.id) : []; return { id: d ? d.id : '', L: v, n: v.length, d: v.filter(c => c.d).length }; };
  const leadOf = e => { const d = H.defs(e).find(x => x.k === 'lead'); return d ? one(e.f[d.id]) : ''; };
  const tblOf = e => { const d = H.defs(e).find(x => x.k === 'table'), v = d && Array.isArray(e.f[d.id]) ? e.f[d.id] : []; return v.map(r => one(r && r.v)).filter(Boolean).slice(0, 2).join(' · '); };   // 표의 앞 두 값(‘스물일곱 · 북부 대공’)
  const picOf = e => e.c || (e.its.find(i => i.im) || {}).im || null, lazy = im => H.pic(im).replace('<img ', '<img loading="lazy" ');
  const kindsOf = () => { const S = new Set(); H.body().ents.forEach(e => { const k = one(e.k); if (k) S.add(k); }); return [...S]; };   // 갈래 — 적은 차례대로(주인공을 먼저 적으므로)
  const INF = '9999', byDue = (a, z) => (dueOf(a) || INF).localeCompare(dueOf(z) || INF), byPr = (a, z) => (prOf(a) || 9) - (prOf(z) || 9), byIm = (a, z) => imOf(z) - imOf(a);
  function groups() {   // [묶음 열쇠, 이름, 줄들, 표] — 미룸 · 완료(구상 노트는 묵힘)는 어느 보기에서나 맨 뒤에 따로
    const q = mem(), v = lv(), I = IMN(), tags = new Set(allTags(H.body()).map(x => x[0])), F = q.f.filter(t => tags.has(t)), all = H.order().filter(e => !F.length || tgOf(e).some(t => F.includes(t)));
    const S = s => all.filter(e => H.stOf(e) === s), nmS = s => H.stName({ s }), go = v.go || [], live = go.length ? go.flatMap(S) : all, end = (v.end || []).map(s => [s, nmS(s), s === 'done' ? S(s).sort((a, z) => String(z.da || '').localeCompare(String(a.da || ''))) : S(s), sIc(s)]), due = has('due'), pr = has('pr'); let G = [];
    if (q.m === 'state') G = go.map(s => [s, nmS(s), S(s), sIc(s)]);
    else if (q.m === 'due') { const t = When.today(), d0 = When.parse(t), add = n => When.keyOf(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + n)), sun = add(6 - ((d0.getDay() + 6) % 7)), s2 = add(13 - ((d0.getDay() + 6) % 7)), L = live.slice().sort((a, z) => byDue(a, z) || byPr(a, z)), at = f => L.filter(e => dueOf(e) && f(dueOf(e)));
      G = [['late', '지남', at(k => k < t)], ['today', '오늘', at(k => k === t)], ['week', '이번 주', at(k => k > t && k <= sun)], ['next', '다음 주', at(k => k > sun && k <= s2)], ['later', '그 뒤', at(k => k > s2)], ['none', '기한 없음', L.filter(e => !dueOf(e))]]; }
    else if (q.m === 'pr') { const L = live.slice().sort((a, z) => byDue(a, z) || byIm(a, z)); G = PR.map(([n, t]) => ['pr' + n, t, L.filter(e => prOf(e) === n), rib(n)]).concat([['pr0', '아직', L.filter(e => !prOf(e))]]); }
    else if (q.m === 'im') { const L = due ? live.slice().sort((a, z) => byPr(a, z) || byDue(a, z)) : live; G = I.L.map(([n, t]) => ['im' + n, t, L.filter(e => imOf(e) === n), dots(n)]).concat([['im0', '아직', L.filter(e => !imOf(e))]]); }
    else if (q.m === 'k') G = kindsOf().map(k => ['k:' + k, k, live.filter(e => one(e.k) === k)]).concat([['k0', '갈래 없음', live.filter(e => !one(e.k))]]);
    else if (q.m === 'tg') { const L = pr ? live.slice().sort((a, z) => byPr(a, z) || byDue(a, z)) : live; G = allTags({ ents: live }).map(([t]) => ['tg:' + t, '#' + t, L.filter(e => tgOf(e).includes(t))]).concat([['tg0', '태그 없음', L.filter(e => !tgOf(e).length)]]); }
    else G = [['all', '', live]];   // 가나다 · 적은 차례 — 머리 없이 한 줄로
    const lo = H.body().ents.filter(e => H.loose(e) && (!H.V.star || e.st) && (!F.length || tgOf(e).some(t => F.includes(t))));   // 길게 써 두고 자리를 아직 안 정한 글 — 어느 보기에서나 맨 위에
    return { q, F, all, G: (lo.length ? [['lg', '적어 둔 글', lo, ic('paper')]] : []).concat(G, end).filter(g => g[2].length) };
  }
  const nameOf = e => one(e.h) || `이름 없는 ${H.T().ent}`, itsN = e => (e.its.length ? `<i class="bv-its">${esc(H.T().it)} ${fmt(e.its.length)}</i>` : ''), kick = e => (one(e.k) ? `<i class="bv-kk">「${esc(one(e.k))}」</i>` : '');
  const tailed = (t, e) => { const k = Math.max(t.lastIndexOf(' ') + 1, t.length - 8); return e.st ? `${esc(t.slice(0, k))}<span class="nw">${esc(t.slice(k))}${star(e)}</span>` : esc(t); };   // 별표는 마지막 낱말에 붙여 — 줄이 꽉 차도 별만 아랫줄로 떨어지지 않게
  function rowH(e, o = {}) {   // o = { g 여백의 글자, any 그림 칸이 있는 줄들인지, k 갈래로 묶여 있나 }
    const v = lv(), s = H.stOf(e), l = leadOf(e), LI = (c, h) => `<li class="bv-row${c ? ' ' + c : ''}${s === 'plan' && brOf(e) && planOn() && mem().m === 'state' ? ' sp' : ''}${H.V.eid === e.id ? ' sel' : ''}" data-e="${esc(e.id)}" role="option" aria-selected="${H.V.eid === e.id}">${h}</li>`;
    if (v.row === 'seed') { const l2 = l || one((e.its.find(i => one(i.t)) || {}).t) || (lgOf(e) ? lgRest(e).slice(0, 120) : ''); return LI('s-' + s, `${mark(e)}<span class="bv-tt"><b>${tailed(nameOf(e), e)}</b></span><span class="bv-ps">${slots(e)}</span>${l2 || e.its.length ? `<span class="bv-l2"><em>${esc(l2)}</em>${itsN(e)}</span>` : ''}`); }
    if (v.row === 'face') { const p = picOf(e), t = tblOf(e), T = tgOf(e); return LI('', `<i class="bv-fc">${p ? lazy(p) : esc([...one(e.h)][0] || '')}</i><span class="bv-tt"><span class="h"><b>${esc(nameOf(e))}</b>${star(e)}${o.k ? '' : kick(e)}</span>${t ? `<span class="p">${esc(t)}</span>` : ''}${l ? `<em>${esc(l)}</em>` : ''}${T.length ? `<span class="g">${T.map(tagH).join('')}</span>` : ''}</span>`); }
    if (v.row === 'toc') { const p = picOf(e), T = tgOf(e); return LI('', `<i class="bv-gu">${o.g}</i><span class="bv-tt">${o.k ? '' : kick(e)}<b>${tailed(nameOf(e), e)}</b>${l ? `<em>${esc(l)}</em>` : ''}${T.length ? `<span class="g">${T.map(tagH).join('')}</span>` : ''}</span>${p ? `<i class="bv-th">${lazy(p)}</i>` : ''}`); }
    if (v.row === 'word') { const p = o.any ? picOf(e) : null; return LI('', `<i class="bv-gu">${esc(o.g || '')}</i><span class="bv-tt"><b>${esc(nameOf(e))}</b>${star(e)}${o.k ? '' : kick(e)}${l ? `<em>${esc(l)}</em>` : ''}</span><span class="bv-ps">${slots(e)}</span>${itsN(e)}${o.any ? `<i class="bv-th">${p ? lazy(p) : ''}</i>` : ''}`); }
    const c = checkOf(e), da = s === 'done' && When.parse(e.da) ? When.parse(e.da) : null;
    return LI('s-' + s, `${mark(e)}<span class="bv-tt"><b>${esc(nameOf(e))}</b>${star(e)}${l ? `<em>${esc(l)}</em>` : ''}</span>${c.n ? `<span class="bv-ck">${c.d}/${c.n}</span>` : ''}${da ? `<span class="bv-da">${da.getMonth() + 1}/${da.getDate()} 완료</span>` : `<span class="bv-ps">${slots(e)}</span>`}${c.n && s === 'ing' ? `<i class="bv-bar" style="width:${Math.round(c.d / c.n * 100)}%"></i>` : ''}`);
  }
  const rowLg = e => { const n = cnt(lgTx(e)), T = tgOf(e); return `<li class="bv-row lgr${H.V.eid === e.id ? ' sel' : ''}" data-e="${esc(e.id)}" role="option" aria-selected="${H.V.eid === e.id}"><span class="bv-tt"><b>${esc(one(e.h) || '제목 없음')}</b><em>${esc(lgRest(e).slice(0, 120))}</em></span>${T.length ? `<span class="bv-ps"><button type="button" class="bv-p tg" data-pp="tg" tabindex="-1" title="태그 — ${esc(T.map(t => '#' + t).join(' '))}">${T.slice(0, 2).map(tagH).join('')}</button></span>` : ''}<span class="bv-lgc">${fmt(n)}자</span></li>`; };
  const gapR = (id, n) => Array.from({ length: n || 0 }, (_, i) => `<li class="bv-gap" data-gp="${esc(id)}" data-gi="${i}" role="presentation"><button type="button" class="bv-x" data-gx tabindex="-1" title="빈칸 지우기" aria-label="빈칸 지우기">${ic('x')}</button></li>`).join('');
  // 쏟아 적는 쪽이 없는 틀 — 목록 맨 아래에 늘 떠 있는 빈 줄(쓰고 Enter · 여러 줄 붙여넣기 · #태그) · 그 끝의 [길게]
  const newLn = T => `<div class="bv-nl"><div class="bv-ln new"><span class="bv-mk" aria-hidden="true">${ic('plus')}</span><textarea class="bv-t bv-nw" rows="1" spellcheck="false" placeholder="새 ${esc(T.ent)} — 쓰고 Enter" aria-label="새 ${esc(T.ent)}" enterkeyhint="next">${esc(H.V.draft || '')}</textarea><span class="bv-ps pv" aria-live="polite" hidden></span>${lgOk(T) ? lgB() : ''}</div></div>`;
  function listL() {
    const b = H.body(), T = H.T(), v = lv(), { q, F, all, G } = groups(), tags = allTags(b), flat0 = q.m === 'abc' || q.m === 'num', flat = k => flat0 && k !== 'lg', open = k => flat(k) || !q.x[k], gp = gapOk(), rows = G.flatMap(g => (open(g[0]) ? g[2] : [])); if (!(H.V.rt === 'lg' && !H.V.lg) && !rows.some(e => e.id === H.V.eid)) { const x = rows.find(e => !H.loose(e)) || rows[0] || G.flatMap(g => g[2])[0] || null; H.V.eid = x ? x.id : null; if (x && H.loose(x)) { H.V.rt = 'lg'; H.V.lg = x.id; } }   // 고른 것이 안 보이면 맨 위의 것으로(적어 둔 글보다 쪽이 먼저)
    const no = v.gu === 'no' ? new Map(b.ents.filter(e => !H.loose(e)).map((e, i) => [e.id, i + 1])) : null, draw = L => { const any = v.row === 'word' && L.some(picOf); let was = null; return L.map(e => { const g0 = no ? no.get(e.id) : v.gu === 'cho' && one(e.h) ? H.cho(one(e.h)) : '', g = no || g0 !== was ? g0 : ''; was = g0; return (gp ? gapR(e.id, brOf(e)) : '') + rowH(e, { g, any, k: q.m === 'k' }); }).join(''); };
    const secs = G.map(([k, n, L, ic0]) => { const f = !open(k), lg = k === 'lg'; return `<section class="bv-g${f ? ' fold' : ''}${flat(k) ? ' flat' : ''}${lg ? ' lg' : ''}${v.row === 'face' && L.length === 1 && !lg ? ' solo' : ''}" data-g="${esc(k)}">${flat(k) ? '' : `<button type="button" class="bv-gh" aria-expanded="${!f}">${ic0 || ''}<b>${esc(n)}</b><em>${fmt(L.length)}</em>${ic('chevron')}</button>`}${f ? '' : `<ol class="bv-ol">${lg ? L.map(rowLg).join('') : draw(L) + (gp ? gapR('', H.V.gap) : '')}</ol>`}</section>`; }).join('');
    const none = `<button type="button" class="ibtn bk-fillsmp" title="이 책을 어떻게 쓰는지 보여 주는 예시를 넣어요 — 지우고 쓰면 돼요">${ic('layers')}<span>견본 내용으로 채워 보기</span></button>`;
    return `<div class="dx-rh"><span>${esc(H.name())}</span><i>목록</i></div><div class="bv-hd"><h1 class="bv-h1">${esc(T.ent)} 목록</h1><em class="bv-n">${b.ents.length ? fmt(all.length) : ''}</em></div>`
      + (b.ents.length ? `<div class="bv-md" role="tablist" aria-label="묶어 보기">${modes().map(([k, n]) => `<button type="button" role="tab" data-md="${k}" aria-selected="${q.m === k}" class="${q.m === k ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>${tags.length ? `<div class="bv-tf" role="group" aria-label="태그로 거르기">${tags.map(([t, n]) => `<button type="button" class="bv-tg${F.includes(t) ? ' on' : ''}" data-tf="${esc(t)}" aria-pressed="${F.includes(t)}">#${esc(t)}<i>${fmt(n)}</i></button>`).join('')}</div>` : ''}<div class="bv-gs" role="listbox" aria-label="${esc(T.ent)} 목록">${secs || `<p class="bv-0">${H.V.star ? '별표한 것이 없어요' : '여기에 맞는 것이 없어요'}</p>`}</div>${planOn() ? '' : newLn(T)}`
        : planOn() ? `<div class="dx-none bk-none">${ic('bookw')}<b>아직 비어 있어요</b><button type="button" class="ibtn primary" data-vgo="plan">${ic('edit')}<span>떠오르는 것부터 적기</span></button>${none}</div>` : `<div class="dx-none bk-none">${ic('bookw')}<b>아직 비어 있어요</b><button type="button" class="ibtn primary bk-add2">${ic('plus')}<span>첫 ${esc(T.ent)} 쓰기</span></button>${none}</div>${newLn(T)}`);
  }
  // 오른쪽 — 고른 것(퀘스트는 의뢰서: 상태 · 네 칸 · 할 일은 여기서 바로 · 글은 펼쳐서)
  function listR() {
    const e = ent(H.V.eid), T = H.T(), v = lv(), rh = `<div class="dx-rh"><i>${esc(T.ent)}</i><span></span></div>`; if (!e) return rh; const s = H.stOf(e), quest = v.row === 'quest', face = H.cover(e) === 'face', D = H.defs(e);
    const lead = face ? D.find(d => d.k === 'lead') : null, tbl = face ? D.find(d => d.k === 'table') : null;
    const cf = d => { if (!d) return ''; const x = e.f[d.id], n = esc(H.title(d, e)), cap = m => (n || m ? `<h6 class="dx-cap">${n}${m || ''}</h6>` : ''); if (x == null || x === '') return '';
      if (d.k === 'check') { const L = checkOf(e); return d.id === L.id && L.n ? `<div class="bv-cf">${cap(`<em>${L.d} / ${L.n}</em>`)}<ul class="bk-ck ro">${L.L.map(c => `<li class="${c.d ? 'on' : ''}" data-c="${esc(c.id)}"><button type="button" class="b" role="checkbox" aria-checked="${!!c.d}" aria-label="다 했어요"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.4 8.4l3 3 6.2-6.6"/></svg></button><span class="t">${esc(c.t || '')}</span></li>`).join('')}</ul></div>` : ''; }
      if (d.k === 'table') { const R = (Array.isArray(x) ? x : []).filter(r => r && one(r.v)); return R.length ? `<div class="bv-cf">${cap()}<div class="bv-tb${quest ? '' : ' one'}">${R.map(r => `<div><b>${esc(r.k || '')}</b><span>${esc(r.v || '')}</span></div>`).join('')}</div></div>` : ''; }
      return typeof x === 'string' && x.trim() ? `<div class="bv-cf${d.half ? ' half' : ''}${d.tone ? ' tone-' + esc(d.tone) : ''}">${cap()}<p class="${d.k}${!quest && d.k === 'text' ? ' cl' : ''}">${esc(x)}</p></div>` : ''; };
    const F = D.filter(d => d !== lead && d !== tbl).map(cf).join(''), zt = quest || !Array.isArray(e.z) ? [] : e.z.filter(x => x && x.t === 'p' && Zine.plain(Zine.clean(x.html)).trim()).slice(0, 2), nz = [e].concat(e.its).reduce((n, o) => n + (Array.isArray(o.z) ? o.z.filter(x => x && x.t !== '@' && x.t !== 'f').length : 0), 0) - zt.length, top = v.row === 'toc' ? picOf(e) : null;
    const chd = `<div class="bv-chd"><button type="button" class="bv-ct" data-open title="펼치기">${esc(nameOf(e))}</button>${one(e.k) ? `<span class="bv-ck0">「${esc(one(e.k))}」</span>` : ''}</div>`, st = H.stateHtml(e) || tagLine(e, true);
    const head = face && e.c ? `<div class="bv-pf"><button type="button" class="bv-fc" data-open tabindex="-1" aria-hidden="true">${H.pic(e.c)}</button><div>${chd}${st}${cf(lead)}${cf(tbl)}</div></div>` : chd + st + (face ? `<div class="bv-cfs">${cf(lead)}${cf(tbl)}</div>` : '');
    const lgn = cnt(lgTx(e)), lgb = lgn ? `<div class="bv-cf"><h6 class="dx-cap">적어 둔 글<em>${fmt(lgn)}자</em></h6><div class="bv-lgx">${Zine.clean(lgOf(e))}</div><div class="bv-lga"><button type="button" class="ibtn" data-lgo>${ic('edit')}<span>이어서 쓰기</span></button><button type="button" class="ibtn" data-lgp="${esc(e.id)}">${ic('fwd')}<span>어디에 둘까</span></button></div></div>` : '';
    const its = !quest && e.its.length ? `<div class="bv-cf"><h6 class="dx-cap">${esc(T.it)}<em>${fmt(e.its.length)}</em></h6><ol class="bv-il">${e.its.slice(0, 24).map((it, i) => `<li><button type="button" data-oi="${esc(it.id)}" title="이 ${esc(T.it)} 펼치기"><b>${H.num(i)}</b><span>${esc(H.itLine(it))}</span>${it.im ? `<i class="bv-th">${lazy(it.im)}</i>` : ''}</button></li>`).join('')}</ol></div>` : '';
    const grow1 = s === 'plan' && planOn(), btns = grow1 && !quest ? `<button type="button" class="ibtn primary" data-start>${sIc('ing')}<span>키우기</span></button>` : `${grow1 ? `<button type="button" class="ibtn primary" data-start>${sIc('ing')}<span>시작하기</span></button>` : ''}<button type="button" class="ibtn${grow1 ? '' : ' primary'}" data-open>${ic('bookw')}<span>펼쳐서 쓰기</span></button>`;
    return `${rh}${e.c && H.cover(e) === 'banner' ? `<div class="bv-ban">${H.pic(e.c)}</div>` : top ? `<div class="bv-sp">${H.pic(top)}</div>` : ''}${head}<div class="bv-cfs">${lgb}${F}${zt.map(x => `<div class="bv-cf zt"><p class="text cl">${esc(Zine.plain(Zine.clean(x.html)))}</p></div>`).join('')}${its}</div>${nz > 0 ? `<p class="bv-nz">넣은 조각 ${fmt(nz)} — 펼치면 보여요</p>` : ''}<div class="bv-cft">${btns}${quest && e.its.length ? `<em>${esc(T.it)} ${fmt(e.its.length)}</em>` : ''}</div>`;
  }

  /* ---------- 그리기 — 쓰던 줄의 자리(글자 사이 어디였는지)는 그대로 ---------- */
  const growAll = T => { T.forEach(t => { t.style.height = 'auto'; }); const h = T.map(t => t.scrollHeight); T.forEach((t, i) => { t.style.height = Math.max(34, Math.round(h[i] / 34) * 34) + 'px'; }); }, grow = t => growAll([t]);   // 재기와 고치기를 나눔 — 줄마다 번갈아 하면 수백 줄에서 버벅임
  function caretOf() { const a = document.activeElement, li = a && a.matches && a.matches('.bv-t') ? a.closest('.bv-ln') : null; return !li ? null : isGap(li) ? { gp: li.dataset.gp, gi: +li.dataset.gi, pv: isPv(li) } : { id: li.dataset.e || '', a: a.selectionStart, b: a.selectionEnd }; }
  function caretTo(k) {
    if (!k) return; const L = $('.dx-pg.l', H.V.root); if (k.gp !== undefined) { const ow = k.gp ? $(`.bv-ln[data-e="${CSS.escape(k.gp)}"]`, L) : $('.bv-ln.new', L), G = ow ? fixGap(ow) : [], g = !ow ? null : k.pv ? pvAt(G[k.gi] || ow) : G[Math.min(k.gi, G.length - 1)]; if (g) $('.bv-t', g).focus({ preventScroll: true }); return; }
    const t = k.id ? $(`.bv-ln[data-e="${CSS.escape(k.id)}"] .bv-t`, L) : $('.bv-nw', L); if (!t) return; t.focus({ preventScroll: true }); const n = t.value.length; t.setSelectionRange(Math.min(k.a, n), Math.min(k.b, n));
  }
  // 오른쪽 쪽 — 달라진 것이 없으면 다시 그리지 않음(누르려던 칸 · 쓰고 있는 종이가 그대로)
  function drawR() {
    const V = H.V, R = $('.dx-pg.r', V.root), lg = V.rt === 'lg', p = $('.bv-lgp', R); R.classList.toggle('bv-lg', lg); if (lg && p && p.dataset.lg === (V.lg || '')) { lgHead(); return; }
    const h = lg ? sheetR() : V.vw === 'plan' ? planR() : listR(), a = R.firstElementChild; if (a && a._h === h) return; R.innerHTML = h; if (R.firstElementChild) R.firstElementChild._h = h; if (V.vw === 'list') H.hydrate(R); if (lg) lgHead();
  }
  function drawL() { const L = $('.dx-pg.l', H.V.root), y = L.scrollTop, k = caretOf(); L.innerHTML = H.V.vw === 'plan' ? planL() : listL(); if (H.V.vw === 'list') H.hydrate(L); growAll($$('.bv-t', L)); L.scrollTop = y; caretTo(k); }
  function paint(o = {}) {
    const V = H.V, L = $('.dx-pg.l', V.root), R = $('.dx-pg.r', V.root), k = o.caret === undefined ? caretOf() : o.caret, same = L.dataset.vw === V.vw, yl = same ? L.scrollTop : 0, yr = same ? R.scrollTop : 0;
    L.dataset.vw = R.dataset.vw = V.vw; L.dataset.e = ''; R.dataset.i = ''; if (V.rt === 'lg' && V.lg && !ent(V.lg)) { V.lg = null; V.rt = ''; }
    L.innerHTML = V.vw === 'plan' ? planL() : listL(); if (V.vw === 'list') H.hydrate(L); drawR(); growAll($$('.bv-t', L));
    L.scrollTop = yl; R.scrollTop = o.top ? 0 : yr; caretTo(k); fades(); rest();
  }
  // 예정 쪽에서는 커서가 늘 새 줄에서 기다림(마우스를 쓰는 화면에서만 — 손가락 화면은 자판이 튀어나오므로 누를 때만). 글자를 치는 순간에 칸으로 옮겨 가면 한글 첫 글자가 영문으로 들어가서, 미리 가 있어야 함
  const mouse = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
  function rest() {
    const V = H && H.V, a = document.activeElement; if (!V || V.vw !== 'plan' || !mouse() || (a && a.matches && a.matches('input, textarea, [contenteditable]'))) return;
    if (document.querySelector('body > .menu, body > .vb-whp, body > .bv-tp, .vb-lb') || $$('.backdrop').some(x => x !== V.root)) return; const n = newBox(); if (n) n.focus({ preventScroll: true });
  }
  const fade1 = (e, max, a) => { e.classList.toggle('sf-s', max > 2 && a > 2); e.classList.toggle('sf-e', max > 2 && a < max - 2); };
  const fades = () => { const r = H.V && H.V.root; if (!r) return; $$('.dx-pg, .bv-cell, .bv-lgp, .bv-lgx', r).map(e => [e, e.scrollHeight - e.clientHeight, e.scrollTop]).forEach(([e, max, a]) => fade1(e, max, a)); touchy(); };
  const touchy = () => $$('.bv-gs, .bv-tf, .bv-st, .bv-tl, .bv-lines, .bv-map, .bv-pull', H.V.root).forEach(x => { if (!x._lp) { x._lp = 1; U.longPress(x, ev => press && press(ev)); } });   // 손가락은 길게 눌러 우클릭 메뉴(펼친 쪽의 태그에도 — book.js paintL)
  function side() { const V = H.V, fs = V.vw === 'plan' && H.body().ents.length ? $('.bv-tip .bk-fillsmp', V.root) : null; if (fs) fs.remove(); const R = $('.dx-pg.r', V.root), y = R.scrollTop; drawR(); R.scrollTop = y; fades(); headN(); }   // 오른쪽 쪽만(왼쪽에서 글을 쓰는 동안)
  function relight(id) { $$('.bv-ln, .bv-row, .bv-slip', H.V.root).forEach(x => { const on = !!id && x.dataset.e === id; x.classList.toggle('sel', on); if (x.matches('.bv-row')) x.setAttribute('aria-selected', String(on)); }); }
  function pick(id, scroll) {   // 고르기 — 목록이면 오른쪽에 그 의뢰서가, 예정이면 판의 그 쪽지가 함께
    const V = H.V; if (!ent(id)) return; const was = V.eid, rt0 = V.rt, lo = V.vw === 'list' && H.loose(ent(id)); if (V.rt === 'lg' && V.lg !== id) { lgPull(); lgTidy(); } V.eid = id; relight(id);
    if (V.vw === 'list') V.rt = lo ? 'lg' : ''; if (V.rt === 'lg') V.lg = id; if (V.vw === 'list' ? was !== id || rt0 !== V.rt : V.rt === 'lg') { side(); $('.dx-pg.r', V.root).scrollTop = 0; }   // 목록 — 적어 둔 글을 고르면 그 종이가 · 적어 두는 쪽 — 종이를 펴 둔 동안에는 고른 줄의 종이로
    if (scroll) { const x = $(`.dx-pg.l [data-e="${CSS.escape(id)}"]`, V.root); if (x) x.scrollIntoView({ block: 'nearest' }); }
  }

  /* ---------- 바꾸기 ---------- */
  function setP(id, k, v) {   // 기한 · 우선도 · 중요도 · 태그 한 칸
    const e = ent(id); if (!e) return; H.snap(); if (v && (!Array.isArray(v) || v.length)) e[k] = v; else delete e[k]; H.touch(e); H.repaint();
  }
  const anchorOf = (e, k) => $(`.dx-pg [data-e="${CSS.escape(e.id)}"] .bv-p.${k}`, H.V.root) || $(`[data-ppe="${CSS.escape(e.id)}"] [data-pp="${k}"]`, H.V.root);
  function askDue(e, anchor, pt) { When.pickDate({ value: dueOf(e), anchor: anchor || null, pt: pt || null, label: '기한', clear: '기한 없애기', onPick: k => setP(e.id, 'due', k) }); }
  const lvItems = (L, cur, mk) => [...L.map(([n, t]) => ({ id: String(n), label: t, ihtml: mk(n), on: cur === n })), ...(cur ? ['sep', { id: '0', label: '정하지 않음' }] : [])];
  async function askLv(e, k, r) { const I = IMN(), v = await U.menu([{ header: k === 'pr' ? '우선도 — 먼저 할 차례' : `${I.n} — ${I.tip}` }, ...lvItems(k === 'pr' ? PR : I.L, k === 'pr' ? prOf(e) : imOf(e), k === 'pr' ? rib : dots)], r.left - 8, r.bottom + 4); if (v != null && H.V) setP(e.id, k, +v); else rest(); }
  async function askSt(e, r) { const s = H.stOf(e), v = await U.menu(H.ST.map(([k, n]) => ({ id: k, label: n, ihtml: sIc(k), on: k === s, hint: s === 'plan' && k === 'ing' ? '시작' : '' })), r.left - 8, r.bottom + 4); if (v && H.V) H.setSt(e.id, v); rest(); }
  function askP(btn, id) { const e = ent(id), k = btn.dataset.pp; if (!e) return; if (k === 'due') askDue(e, btn); else if (k === 'tg') askTag(e, btn); else askLv(e, k, btn.getBoundingClientRect()); }
  // 치는 동안 알아들은 태그와 기한을 그 줄 끝에 미리 보임(v9.16 — 무엇이 되는지 Enter 전에 보이게)
  function pv(t) {
    const li = t.closest('.bv-ln'), nw = t.matches('.bv-nw'), L = nw ? lines(t.value) : [t.value], r = read(L[L.length - 1] || '', 0, H.T()), got = r.tg.length || r.due, box = $('.bv-ps', li), e = nw ? null : ent(li.dataset.e); if (!box || (!nw && (!e || t._was == null))) return;
    const h = !nw ? slots(got && t.value !== t._was ? Object.assign({}, e, { tg: tgOf(e).concat(r.tg), due: r.due || e.due }) : e) : !got ? '' : r.tg.slice(0, 2).map(tagH).join('') + (r.tg.length > 2 ? `<i class="bv-tg n">+${r.tg.length - 2}</i>` : '') + (du => (du ? `<span class="qs-due ${du.cls}">${esc(du.txt)}</span>` : ''))(dd(r.due, false));
    if (t._pv === h) return; t._pv = h; box.innerHTML = h; if (nw) box.hidden = !h; grow(t);
  }
  // 태그 — 책 안에서 쓰는 것만. 쓰고 Enter = 새로 · 눌러서 붙이고 떼기
  function tagClose() { if (!tp) return; const p = tp; tp = null; p.box.remove(); document.removeEventListener('pointerdown', p.out, true); document.removeEventListener('keydown', p.key, true); rest(); }
  function askTag(e, anchor) {
    tagClose(); const id = e.id, box = el(`<div class="bv-tp" role="dialog" aria-label="태그"><label>#<input type="text" maxlength="16" placeholder="태그 — 쓰고 Enter" aria-label="새 태그"></label><div class="l"></div></div>`), inp = $('input', box), r = anchor.getBoundingClientRect();
    const draw = () => { const x = ent(id), on = tgOf(x), L = allTags(H.body()).map(t => t[0]), q = tagIn(inp.value); $('.l', box).innerHTML = L.filter(t => !q || t.includes(q)).map(t => `<button type="button" class="bv-tg${on.includes(t) ? ' on' : ''}" data-t="${esc(t)}" aria-pressed="${on.includes(t)}">#${esc(t)}</button>`).join(''); };
    const flip = t => { const x = ent(id), L = tgOf(x); if (!t) return; if (!L.includes(t) && L.length >= TGMAX) { U.toast(`태그는 하나에 ${TGMAX}개까지예요`, 2400); return; } setP(id, 'tg', L.includes(t) ? L.filter(y => y !== t) : L.concat(t)); inp.value = ''; draw(); };
    const out = ev => { if (!box.contains(ev.target)) tagClose(); }, key = ev => { if (ev.isComposing || ev.keyCode === 229) return; if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); tagClose(); } else if (ev.key === 'Enter' && ev.target === inp) { ev.preventDefault(); ev.stopPropagation(); const q = has('due') ? dateIn(inp.value) : null; if (q) { inp.value = q.rest; setP(id, 'due', q.due); } const t = tagIn(inp.value); if (t && !tgOf(ent(id)).includes(t)) flip(t); else if (q && !t) draw(); else if (!t) tagClose(); else { inp.value = ''; draw(); } } };
    box.addEventListener('contextmenu', ev => { const t = tagAt(ev.target); if (t) { ev.preventDefault(); tagMenu(t, id, ev.clientX, ev.clientY); } });
    inp.addEventListener('input', draw); box.addEventListener('click', ev => { const t = ev.target.closest('[data-t]'); if (t) { flip(t.dataset.t); inp.focus({ preventScroll: true }); } });
    U.longPress(box, ev => { const t = tagAt(ev.target); if (t) tagMenu(t, id, ev.clientX, ev.clientY); return !!t; });
    document.body.appendChild(box); draw(); tp = { box, out, key }; document.addEventListener('pointerdown', out, true); document.addEventListener('keydown', key, true);
    const w = box.offsetWidth, h = box.offsetHeight; box.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px'; box.style.top = (r.bottom + 6 + h > innerHeight - 8 ? Math.max(8, r.top - 6 - h) : r.bottom + 6) + 'px'; inp.focus({ preventScroll: true });
  }
  async function rowMenu(id, x, y) {   // 줄 · 쪽지 우클릭(손가락은 길게) — 그 틀에 있는 것만
    const e = ent(id); if (!e) return; pick(id); const lo = H.loose(e), ln = cnt(lgTx(e)), T = H.T(), v0 = lv(), s = H.stOf(e), tg = tgOf(e), I = IMN(), du = has('due') ? dd(dueOf(e), s === 'done') : null, K = v0.md.includes('k') && !lo ? kindsOf().slice(0, 40) : [], k0 = one(e.k);
    const M = [...(T.ix === 'state' ? [{ id: 'st', label: '상태', ihtml: sIc(s), hint: H.stName(e), kids: H.ST.map(([k, n]) => ({ id: 's:' + k, label: n, ihtml: sIc(k), on: k === s })) }] : []), ...(has('due') ? [{ id: 'due', label: '기한…', svg: 'calendar', hint: du ? du.txt : '' }] : []),
      ...(has('pr') ? [{ id: 'pr', label: '우선도', ihtml: rib(prOf(e)), hint: nameP(PR, prOf(e)), kids: lvItems(PR, prOf(e), rib).map(o => (o.id ? Object.assign({}, o, { id: 'p:' + o.id }) : o)) }] : []), ...(has('im') ? [{ id: 'im', label: I.n, ihtml: dots(imOf(e)), hint: nameP(I.L, imOf(e)), kids: lvItems(I.L, imOf(e), dots).map(o => (o.id ? Object.assign({}, o, { id: 'i:' + o.id }) : o)) }] : []),
      ...(K.length ? [{ id: 'k', label: '갈래', icon: 'layers', hint: k0, kids: [...K.map((k, i) => ({ id: 'k:' + i, label: k, on: k === k0 })), ...(k0 ? ['sep', { id: 'k:-', label: '갈래 없음' }] : [])] }] : []), { id: 'tg', label: '태그…', svg: 'tag', hint: tg.length ? '#' + tg[0] + (tg.length > 1 ? ` +${tg.length - 1}` : '') : '' }, ...(gapOk() && !lo ? [{ id: 'br+', label: '위에 빈칸 넣기', icon: 'plus', dim: brOf(e) >= BRMAX }, ...(brOf(e) ? [{ id: 'br-', label: '위의 빈칸 없애기', icon: 'x' }] : [])] : []), ...(ln || lgOk() ? [{ id: 'lg', label: ln ? '이어서 길게 쓰기' : '길게 쓰기', icon: 'paper', hint: ln ? fmt(ln) + '자' : '' }] : []), ...(ln ? [{ id: 'pl', label: '어디에 둘까…', icon: 'fwd' }] : [])];
    const v = await U.menu([{ header: one(e.h).length > 24 ? one(e.h).slice(0, 24).trim() + '…' : one(e.h) || `이름 없는 ${T.ent}` }, ...M, 'sep', ...(lo ? [] : [{ id: 'open', label: '펼쳐서 쓰기', icon: 'bookw' }]), { id: 'star', label: e.st ? '별표 떼기' : '별표', icon: 'star' }, 'sep', { id: 'del', label: '지우기', icon: 'trash', danger: true }], x, y);
    if (!v || !H.V || !ent(id)) { rest(); return; } const an = k => anchorOf(e, k) || { getBoundingClientRect: () => ({ left: x, right: x + 40, top: y, bottom: y }) };
    if (v.startsWith('s:')) H.setSt(id, v.slice(2)); else if (v.startsWith('p:')) setP(id, 'pr', +v.slice(2)); else if (v.startsWith('i:')) setP(id, 'im', +v.slice(2)); else if (v.startsWith('k:')) setP(id, 'k', K[v.slice(2)] || '');
    else if (v === 'due') { const a = anchorOf(e, 'due'); askDue(e, a, a ? null : { x, y }); } else if (v === 'tg') askTag(e, an('tg')); else if (v === 'open') H.open(id); else if (v === 'star') { if (e.st) delete e.st; else e.st = 1; H.touch(e); H.repaint(); } else if (v === 'del') H.del(id);
    else if (v === 'br+' || v === 'br-') { setBr(e, brOf(e) + (v === 'br+' ? 1 : -1)); H.touch(e); H.repaint(); } else if (v === 'lg') lgTo(id, { focus: true }); else if (v === 'pl') place(id);
  }

  /* ---------- 태그 우클릭 — 이름 바꾸기 · 지우기(v9.17 — 작가 12/27 15:51 ‘태그 > 우클릭메뉴로 삭제, 이름바꾸기 가능하게’). 이 책 안의 그 태그 전부에 한 번에 · 되돌리기 ---------- */
  const tagAt = (t0, px) => { let t = t0; if (px != null && t && t.closest && !t.closest('.bv-tg')) { const p = t.closest('.bv-p.tg:not(.no)'), L = p ? $$('.bv-tg:not(.n)', p) : [], d = x => { const r = x.getBoundingClientRect(); return Math.max(r.left - px, px - r.right, 0); }; if (L.length) t = L.sort((a, z) => d(a) - d(z))[0]; }   // 태그 둘 사이의 틈을 눌러도 가까운 태그
    const x = t && t.closest ? t.closest('.bv-tg:not(.n), .bv-g[data-g^="tg:"] > .bv-gh') : null; if (!x) return ''; return x.matches('.bv-gh') ? x.parentElement.dataset.g.slice(3) : x.dataset.tf || x.dataset.t || tagIn((x.firstChild && x.firstChild.nodeValue) || ''); };
  const tagN = t => H.body().ents.filter(e => tgOf(e).includes(t)).length;
  function tagSet(t, to, say) {   // to = '' 이면 지움 · 이미 있는 이름이면 합침
    const b = H.body(), wid = H.V.wid, was = b.ents.filter(e => tgOf(e).includes(t)).map(e => [e.id, tgOf(e)]); if (!was.length) return;
    H.snap(); b.ents.forEach(e => { const L = tgOf(e); if (!L.includes(t)) return; const n = [...new Set(L.map(x => (x === t ? to : x)).filter(Boolean))]; if (n.length) e.tg = n; else delete e.tg; });
    const F = mem().f; if (F.includes(t)) setMem({ f: [...new Set(F.map(x => (x === t ? to : x)).filter(Boolean))] }); H.touch(); H.repaint();
    U.toast(say, 7000, { label: '되돌리기', fn: () => H.undoTags(wid, was) });
  }
  function tagName(t, r) {   // 이름 바꾸기 — 태그 창과 같은 작은 칸
    tagClose(); const box = el(`<div class="bv-tp" role="dialog" aria-label="태그 이름 바꾸기"><label>#<input type="text" maxlength="16" value="${esc(t)}" aria-label="태그 이름"></label></div>`), inp = $('input', box);
    const done = ok => { const v = tagIn(inp.value); tagClose(); if (!ok || !v || v === t || !H.V) return; const both = tagN(v); tagSet(t, v, both ? `이미 있는 ‘#${v}’ 태그에 합쳤어요 — ${fmt(tagN(t))}곳` : `이제 ‘#${v}’예요 — ${fmt(tagN(t))}곳의 이름을 바꿨어요`); };
    const out = ev => { if (!box.contains(ev.target)) done(true); }, key = ev => { if (ev.isComposing || ev.keyCode === 229) return; if (ev.key === 'Escape' || ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); done(ev.key === 'Enter'); } };
    document.body.appendChild(box); tp = { box, out, key }; document.addEventListener('pointerdown', out, true); document.addEventListener('keydown', key, true); const w = box.offsetWidth, h = box.offsetHeight; box.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; box.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.bottom + 6)) + 'px'; inp.focus({ preventScroll: true }); inp.select();
  }
  async function tagMenu(t, id, x, y) {
    const n = tagN(t), e = id ? ent(id) : null; if (!n) return; tagClose();
    const v = await U.menu([{ header: `#${t} — ${fmt(n)}곳` }, { id: 'ren', label: '이름 바꾸기', icon: 'edit' }, ...(e && tgOf(e).includes(t) && n > 1 ? [{ id: 'off', label: '여기서만 떼기', icon: 'x' }] : []), 'sep', { id: 'del', label: '이 태그 지우기', icon: 'trash', danger: true }], x, y);
    if (!v || !H.V) { rest(); return; } if (v === 'ren') tagName(t, { left: x - 6, bottom: y }); else if (v === 'off') setP(id, 'tg', tgOf(ent(id)).filter(k => k !== t)); else tagSet(t, '', `‘#${t}’${eulOf(t)} 지웠어요 — ${fmt(n)}곳에서 뗐어요(글은 그대로)`);
  }

  /* ---------- 어디에 둘까(v9.17) — 길게 쓴 글을, 또는 고른 부분만 책의 한 자리로 ----------
     왼쪽에서 어느 쪽인지, 오른쪽의 작은 책에서 어디인지 누르면 바로 놓임. 작은 책 = 그 쪽에 지금 놓여 있는 차례 그대로(book.js spots) — 사이의 줄을 누르면 거기에 글 조각으로, 글 칸을 누르면 그 글에 이어서. 옮기고 되돌리는 것은 book.js putLong */
  function selIn(p) {   // 종이에서 고른 부분 → { html, rest(나머지) }
    const g = getSelection(); if (!g.rangeCount || g.isCollapsed || !p.contains(g.anchorNode) || !p.contains(g.focusNode)) return null; const r = g.getRangeAt(0), h = x => { const d = document.createElement('div'); d.appendChild(x.cloneContents()); return d.innerHTML; }, html = Zine.clean(h(r)); if (!Zine.plain(html).trim()) return null;
    const a = document.createRange(), b = document.createRange(); a.selectNodeContents(p); a.setEnd(r.startContainer, r.startOffset); b.selectNodeContents(p); b.setStart(r.endContainer, r.endOffset); const A = Zine.clean(h(a)).replace(/(<br>\s*)+$/, ''), Z = Zine.clean(h(b)).replace(/^(\s*<br>)+/, ''); return { html, rest: A + (Zine.plain(A).trim() && Zine.plain(Z).trim() ? '<br>' : '') + Z };
  }
  async function place(id) {
    const p = lgP(), sel = p && H.V.lg === id ? selIn(p) : null; if (p) lgPull(); const e = ent(id); if (!e || !lgTx(e).trim()) { U.toast('먼저 글을 써 주세요', 2400); return; } const html = sel ? sel.html : Zine.clean(lgOf(e)), tx = Zine.plain(html);
    const to = await placeDlg(e, tx, !!sel); if (!to || !H.V || !ent(id)) { rest(); return; } H.putLong(id, to, { html, rest: sel && Zine.plain(sel.rest).trim() ? sel.rest : null });
  }
  function placeDlg(e, tx, part) {
    const T = H.T(), idea = planOn(), lo = H.loose(e), me = !lo, O = H.order().filter(x => x !== e), L = idea ? O.filter(x => H.stOf(x) !== 'plan').concat(O.filter(x => H.stOf(x) === 'plan')) : O, C = { e: me ? e.id : '', it: '' };
    const row = (k, inner, cls) => `<button type="button" role="option" data-pe="${esc(k)}" class="${cls || ''}">${inner}</button>`, nm = x => esc(one(x.h) || `이름 없는 ${T.ent}`);
    const list = q => L.filter(x => !q || one(x.h).toLowerCase().includes(q)).slice(0, 300).map(x => row(x.id, `${idea ? sIc(H.stOf(x)) : ''}<span>${nm(x)}</span>`)).join('') || '<i>없어요</i>';
    const pg = side => { const x = C.e ? ent(C.e) : null, its = x ? x.its : [], S = H.spots(side, C.e, C.it), B = (b, t) => `<button type="button" class="p-in" data-side="${side}" data-pb="${esc(b)}" title="여기에 놓기"><span>${t}</span></button>`, long = cnt(tx) > 300 || /\n/.test(tx.trim());
      const rows = []; S.forEach(p => { const z = rows[rows.length - 1]; if (p.w && z && z.w && z.L.length < 2) z.L.push(p); else rows.push({ w: p.w, L: [p] }); });
      const bx = p => { const ok = p.into === 2 || (p.into === 1 && !long), h = `<b>${esc(p.n)}</b>${p.im ? `<i class="bv-th">${p.im}</i>` : p.x ? `<span>${esc(p.x)}</span>` : ''}`; return ok ? `<button type="button" class="p-bx tx" data-side="${side}" data-pi="${esc(p.id)}" title="${p.x ? '이 글 아래에 이어서' : '이 칸에'}">${h}<em>${p.x ? '이어서' : '여기에'}</em></button>` : `<div class="p-bx">${h}</div>`; };
      return `<section class="p-pg ${side === 'L' ? 'l' : 'r'}"><h6>${side === 'L' ? '왼쪽 쪽' : '오른쪽 쪽'}</h6>${side === 'R' ? `<div class="p-its" role="group" aria-label="${esc(T.it)}"><button type="button" data-pt="" class="${C.it ? '' : 'on'}">새 ${esc(T.it)}</button>${its.slice(0, 20).map((i, k) => `<button type="button" data-pt="${esc(i.id)}" class="${C.it === i.id ? 'on' : ''}" title="${esc(H.itLine(i))}">${H.num(k)}</button>`).join('')}</div>` : ''}${rows.map((r, i) => `${i || side === 'R' ? B(r.L[0].id, '여기에') : ''}<div class="p-rw">${r.L.map(bx).join('')}</div>`).join('')}${B('', rows.length ? '맨 아래에' : '여기에')}</section>`; };
    return U.dialog({ title: `${part ? '고른 글' : '이 글'} ${fmt(cnt(tx))}자를 어디에 둘까요`, text: '왼쪽에서 어느 쪽인지 고르고, 작은 책에서 자리를 누르면 바로 놓여요.', wide: true, cls: 'bv-pld', cancel: false, ok: '닫기',
      body: `<div class="bv-plc"><div class="p-who">${L.length > 8 ? `<label class="p-fd">${ic('search')}<input type="text" placeholder="찾기" aria-label="${esc(T.ent)} 찾기"></label>` : ''}<div class="p-top">${me ? row(e.id, `${idea ? sIc(H.stOf(e)) : ''}<span>${nm(e)}</span>`, 'on me') : ''}${row('', `${ic('plus')}<span>새 ${esc(T.ent)}</span>`, me ? '' : 'on')}</div><div class="p-ls" role="listbox" aria-label="${esc(T.ent)}">${list('')}</div></div><div class="p-bk"></div></div>`,
      onMount: (d, done) => { const bk = $('.p-bk', d), ls = $('.p-ls', d), fy = () => H.fadeY(ls), draw = () => { bk.innerHTML = pg('L') + pg('R'); H.hydrate(bk); $$('[data-pe]', d).forEach(x => { const on = x.dataset.pe === C.e; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); }); }; draw(); ls.addEventListener('scroll', fy, { passive: true }); requestAnimationFrame(fy);
        const q = $('.p-fd input', d); if (q) q.addEventListener('input', () => { ls.innerHTML = list(one(q.value).toLowerCase()); draw(); fy(); });
        d.addEventListener('click', ev => { const t = c => ev.target.closest(c); { const x = t('[data-pe]'); if (x) { C.e = x.dataset.pe; C.it = ''; draw(); return; } } { const x = t('[data-pt]'); if (x) { C.it = x.dataset.pt; draw(); return; } } { const x = t('[data-pb]'); if (x) { done({ e: C.e, it: C.it, side: x.dataset.side, before: x.dataset.pb }); return; } } { const x = t('[data-pi]'); if (x) done({ e: C.e, it: C.it, side: x.dataset.side, into: x.dataset.pi }); } }); }
    }).then(v => (v && typeof v === 'object' ? v : null));
  }

  /* ---------- 줄공책의 손길 — 글을 쓰는 것만 생각하게 ---------- */
  const newBox = () => $('.dx-pg.l .bv-nw', H.V.root);
  function put(texts, afterId) {   // 여러 줄을 한 번에(글 · { t, br }) — 돌려주는 것은 만든 것들
    H.V.star = false; const b = H.body(), T = H.T(), E = texts.map(x => { const e = fresh(x.t == null ? x : x.t, T); if (x.br) setBr(e, x.br); return e; }); let i = afterId ? b.ents.findIndex(e => e.id === afterId) + 1 : b.ents.length; if (i <= 0) i = b.ents.length; b.ents.splice(i, 0, ...E); H.touch(); return E;
  }
  function take(t, quiet) {   // 맨 아래 칸에 쓴 것 → 한 줄(칸은 그대로 — 이어서 쓰게). quiet = 쪽을 떠나는 길이라 다시 그리지 않음
    const V = H.V, L = blocks(t.value), st = V.star; V.draft = ''; t.value = ''; pv(t); grow(t); if (!L.length) return []; const E = put(L), li = t.closest('.bv-ln'); setBr(E[0], gapOk() ? V.gap || 0 : 0); V.gap = 0;
    if (V.vw === 'list') { V.eid = E[E.length - 1].id; V.rt = ''; const F = mem().f; if (F.length && !E.every(e => tgOf(e).some(x => F.includes(x)))) setMem({ f: [] }); if (quiet) return E; H.repaint(); $('.dx-pg.r', V.root).scrollTop = 0; const x = $(`.dx-pg.l .bv-row[data-e="${CSS.escape(V.eid)}"]`, V.root); if (x) { x.classList.add('in'); x.scrollIntoView({ block: 'nearest' }); } fades(); return E; }   // 목록 — 가나다면 제자리로 들어감(거르기에 가려 안 보이면 거르기를 풂)
    if (st) { H.repaint(); return E; } E.forEach(e => { const x = el(lineH(e)); li.before(x); fixGap(x); grow($('.bv-t', x)); }); fixGap(li); side(); H.chrome(); li.scrollIntoView({ block: 'nearest' }); return E;
  }
  const goLn = (x, at) => { const q = x && $('.bv-t', x); if (!q) return false; q.focus(); const n = at === 'end' ? q.value.length : Math.min(at || 0, q.value.length); q.setSelectionRange(n, n); return true; };
  function settle(t) {   // 줄에서 손을 뗌 — 다 지운 줄은 사라지고, 덧붙인 #태그 · ‘까지’를 알아들음
    const li = t.closest('.bv-ln'), e = li && ent(li.dataset.e), on = t.isConnected; if (!e) return; e.h = one(t.value).slice(0, HMAX);   // on = 아직 그 쪽에 있음(손을 뗀 뒤 다시 그려졌으면 자료만)
    if (!e.h && !tgOf(e).length && !dueOf(e) && !lgOf(e) && !e.its.length && !Object.keys(e.f || {}).length) { const ow = on ? ownLi(li.nextElementSibling) : null, b = H.body(); hand(e, G0.has(e)); b.ents = b.ents.filter(x => x !== e); if (H.V.eid === e.id) H.V.eid = null; if (H.V.lg === e.id) { H.V.lg = null; H.V.rt = ''; } H.touch(); if (!on) { H.repaint(); return; } li.remove(); if (ow) fixGap(ow); side(); H.chrome(); return; }
    const ed = one(t._was) !== one(t.value), ch = (ed || /#/.test(e.h)) && reread(e, 0, H.T()); if (ed && e.ha) delete e.ha; if (t.value !== e.h) { t.value = e.h; if (on) grow(t); } if (ch) H.touch(e); if (!e.h && lgOf(e)) { e.h = autoH(lgTx(e)); e.ha = 1; t.value = e.h; if (on) grow(t); H.touch(e); } t._was = t.value; if (!on) { if (ch) H.repaint(); return; } if (ch || t._pv != null) $('.bv-ps', li).innerHTML = slots(e); t._pv = null; side();
  }
  function lineKey(ev, t) {
    if (ev.isComposing || ev.keyCode === 229) return false;
    if (H.V.vw === 'list') {   // 목록 맨 아래의 적는 줄 — Enter로 적고, 비어 있으면 화살표와 넘기기 글쇠가 그대로 듣게
      if (ev.key === 'Enter') { ev.preventDefault(); if (one(t.value)) take(t); else if (gapOk() && H.order().length) { H.V.gap = cap((H.V.gap || 0) + 1); drawL(); const g = $$('.dx-pg.l .bv-gap', H.V.root).pop(); if (g) g.scrollIntoView({ block: 'nearest' }); fades(); } return true; } if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); t.blur(); $('.dx', H.V.root).focus({ preventScroll: true }); return true; }
      if (!t.value && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) { ev.preventDefault(); t.blur(); $('.dx', H.V.root).focus({ preventScroll: true }); key(ev, false); return true; }
      const d = t.value ? 0 : { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[ev.key]; if (d) { ev.preventDefault(); t.blur(); H.turn(d); return true; }
      if (ev.key === 'Backspace' && !t.value && H.V.gap && gapOk()) { ev.preventDefault(); H.V.gap = cap(H.V.gap - 1); drawL(); fades(); return true; } return false;
    }
    const li = t.closest('.bv-ln'), nw = t.matches('.bv-nw'), a = t.selectionStart, z = t.selectionEnd, prev = li.previousElementSibling, next = li.nextElementSibling, go = goLn;
    if (isGap(li) && !t.value) {   // 빈칸 · 막 생긴 빈 줄
      const ow = ownLi(li), i = +li.dataset.gi || 0, n = gapN(ow), pv0 = isPv(li);
      if (ev.key === 'Enter') { ev.preventDefault(); if (n >= BRMAX) return true; if (pv0) { li.before(el(gapLi('', 0))); gapTo(ow, n + 1); li.scrollIntoView({ block: 'nearest' }); } else go(gapTo(ow, n + 1)[i + 1], 0); return true; }   // 빈 줄에서 Enter = 그 줄은 빈칸으로 남고 커서는 그 아래로
      if (ev.key === 'Backspace' || ev.key === 'Delete') { ev.preventDefault(); const to = ev.key === 'Delete' ? next : prev || next; if (!go(to, to === prev ? 'end' : 0)) return true; li.remove(); if (!pv0) gapTo(ow, n - 1); return true; }
    }
    if (ev.key === 'Enter') { ev.preventDefault(); if (nw) { if (one(t.value)) take(t); else if (plans().length) { gapTo(li, gapN(li) + 1); li.scrollIntoView({ block: 'nearest' }); } return true; }   // 맨 아래의 빈 줄에서 Enter = 빈칸 한 줄
      const tail = t.value.slice(z), head = t.value.slice(0, a); if (!one(head) && !one(tail)) {   // 다 지운 줄에서 Enter — 그 줄은 빈칸으로 남음
        const e = ent(li.dataset.e), ow = ownLi(next); if (!e || tgOf(e).length || dueOf(e) || lgOf(e) || !bare0(e)) return true; hand(e, true); const b = H.body(); b.ents = b.ents.filter(x => x !== e); H.touch(); const g = el(gapLi('', 0)); li.before(g); go(pvAt(li), 0); li.remove(); fixGap(ow); H.chrome(); headN(); return true; }
      if (!one(head)) { go(pvAt(li), 0); return true; }   // 맨 앞에서 누르면 위에 빈 줄
      if (!one(tail)) { t.value = one(head); const e = ent(li.dataset.e); if (e) e.h = t.value; grow(t); if (isNew(next)) go(next, 0); else go(pvAt(next), 0); return true; }   // 끝에서 누르면 아래에 빈 줄
      t.value = one(head); grow(t); { const e = ent(li.dataset.e); if (e) e.h = t.value; }   // 가운데면 나눔
      const E = put(['·'], li.dataset.e)[0]; E.h = one(tail); const x = el(lineH(E)); li.after(x); grow($('.bv-t', x)); go(x, 0); H.chrome(); headN(); return true; }
    if (ev.key === 'Backspace' && a === 0 && z === 0 && prev) {
      if (isGap(prev) && !isGap(li)) { ev.preventDefault(); gapTo(li, gapN(li) - 1); return true; }   // 줄 맨 앞에서 — 바로 위의 빈칸부터
      if (!t.value) { ev.preventDefault(); go(prev, 'end'); return true; } }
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
  const cellAt = t => { const c = t && t.closest ? t.closest('.bv-cell') || t.closest('.bv-lv') : null; return c && c.matches('.bv-lv') ? $('.bv-cell', c) : c; };   // ‘꼭 쓰고 싶다’라는 이름 위에 놓아도 그 단으로
  const near = (box, sel, y, me) => { let bf = null; for (const k of $$(sel, box)) { if (k === me) continue; const r = k.getBoundingClientRect(); if (y < r.top + r.height / 2) { bf = k; break; } } return bf; };
  function move(s, m) {
    const V = H.V, x = m.clientX, y = m.clientY; s.g.style.transform = `translate(${Math.round(x + 12)}px,${Math.round(y - 14)}px)`; const t = document.elementFromPoint(x, y), q = c => (t && t.closest ? t.closest(c) : null);
    const pg = q('.dx-pg'); if (pg) { const r = pg.getBoundingClientRect(); if (y > r.bottom - 36) pg.scrollTop += 12; else if (y < r.top + 36) pg.scrollTop -= 12; }
    const over = o => { if (s.over !== o) { if (s.over) s.over.classList.remove('over'); s.over = o; if (o) o.classList.add('over'); } }, line = (box, bf, me) => { if (s.mark.parentNode !== box) box.appendChild(s.mark); const br = box.getBoundingClientRect(), L = [...box.children].filter(k => k.dataset && (k.dataset.e || k.dataset.gp !== undefined) && k !== me), last = L[L.length - 1]; s.mark.style.top = ((bf ? bf.getBoundingClientRect().top : last ? last.getBoundingClientRect().bottom : br.top) - br.top - 1) + 'px'; };
    s.to = null; let o = null, keep = false; const at = k => (!k ? null : k.dataset.e ? { e: k.dataset.e } : { g: k.dataset.gp, i: +k.dataset.gi }); const tb = q('.dx-tabs button[data-dst]'), c = cellAt(t);
    if (tb) { if (tb.dataset.dst !== H.stOf(s.e)) { o = tb; s.to = { st: tb.dataset.dst }; } }
    else if (c) { o = c; s.to = {}; ['pr', 'im'].forEach(k => { if (c.dataset[k]) s.to[k] = +c.dataset[k]; }); }
    else if (V.vw === 'plan' && pg && pg.classList.contains('l')) { if (s.slip) { o = $('.bv-pad', pg); s.to = has('pr') ? { pr: 0, im: 0 } : { im: 0 }; } else { const box = $('.bv-lines', pg), me = $(`.bv-ln[data-e="${CSS.escape(s.e.id)}"]`, box), bf = near(box, '.bv-ln[data-e], .bv-ln.gap', y, me); line(box, bf, me); keep = true; s.to = { row: at(bf) }; } }
    else if (V.vw === 'list') { const g = q('.bv-g'), md = mem().m; if (g) { const k = g.dataset.g, from = s.x.closest('.bv-g'), same = from && from.dataset.g === k, box = $('.bv-ol', g);
      if (same) { if ((md === 'state' || md === 'num') && box) { const me = $(`.bv-row[data-e="${CSS.escape(s.e.id)}"]`, box), bf = near(box, gapOk() ? '.bv-row, .bv-gap' : '.bv-row', y, me); line(box, bf, me); keep = true; s.to = gapOk() ? { row: at(bf) } : { before: bf ? bf.dataset.e : '', within: k }; } }
      else { const a = gset(k, s.e); if (a) { o = g; s.to = a; } } } }
    if (!keep) s.mark.remove(); over(o);
  }
  // 목록의 묶음에 놓으면 무엇이 바뀌나 — 상태 · 우선도 · 중요도 · 태그 · 기한(지남 · 오늘 · 이번 주처럼 날이 하나로 정해지지 않는 곳에는 놓지 않음 — ‘오늘’ · ‘기한 없음’만)
  function gset(k, e) { if (H.ST.some(x => x[0] === k)) return { st: k }; const m = /^(pr|im)([0-3])$/.exec(k); if (m) return { [m[1]]: +m[2] }; if (k === 'today') return { due: When.today() }; if (k === 'none') return { due: '' }; if (k === 'tg0') return tgOf(e).length ? { tg: [] } : null; if (k.startsWith('tg:')) return { tg: [...new Set(tgOf(e).concat(k.slice(3)))] }; if (k === 'k0') return { k: '' }; if (k.startsWith('k:')) return { k: k.slice(2) }; return null; }
  function moveRow(e, bf) {   // 줄 하나를 줄과 빈칸 사이의 한 자리로(bf = 그 앞에 놓을 줄이나 빈칸 · 없으면 맨 끝). 떠난 자리 위아래의 빈칸 둘은 하나로
    const b = H.body(), V = H.V, R = []; seq().forEach(x => { for (let i = 0; i < brOf(x); i++) R.push({ g: x.id, i }); R.push({ e: x }); }); for (let i = 0; i < (V.gap || 0); i++) R.push({ g: '', i });
    const from = R.findIndex(r => r.e === e); let to = !bf ? R.length : bf.e ? R.findIndex(r => r.e && r.e.id === bf.e) : R.findIndex(r => r.g === bf.g && r.i === bf.i); if (from < 0 || to < 0 || to === from || to === from + 1) return false;
    let u = 0, d = 0; while (R[from - 1 - u] && !R[from - 1 - u].e) u++; while (R[from + 1 + d] && !R[from + 1 + d].e) d++; const me = R[from]; R.splice(from, 1); if (to > from) to--; const k = Math.min(u, d); if (k && (to < from - u || to > from + d)) { R.splice(from, k); if (to > from) to -= k; } R.splice(to, 0, me);
    let n = 0; R.forEach(r => { if (!r.e) { n++; return; } setBr(r.e, n); n = 0; }); V.gap = cap(n); const nx = R.slice(R.indexOf(me) + 1).find(r => r.e), pv1 = R.slice(0, R.indexOf(me)).reverse().find(r => r.e), L = b.ents; L.splice(L.indexOf(e), 1); L.splice(nx ? L.indexOf(nx.e) : pv1 ? L.indexOf(pv1.e) + 1 : L.length, 0, e); return true;
  }
  function end(s) {
    s.g.remove(); s.mark.remove(); if (s.over) s.over.classList.remove('over'); $$('.src', H.V ? H.V.root : document).forEach(x => x.classList.remove('src')); document.body.classList.remove('vb-dragging'); if (!H.V || !s.to || !ent(s.e.id)) { rest(); return; } const e = s.e, to = s.to, b = H.body();
    if (to.st) { H.setSt(e.id, to.st); return; } if ('row' in to) { if (moveRow(e, to.row)) { H.touch(e); H.V.eid = e.id; H.repaint(); } return; }
    if ('before' in to) { const L = b.ents, i = L.indexOf(e); if (to.before === e.id) return; if (planOn() && H.stOf(e) === 'plan') hand(e); L.splice(i, 1); let j = to.before ? L.findIndex(x => x.id === to.before) : -1; if (j < 0) { const S = H.T().ix === 'state' ? L.filter(x => H.stOf(x) === H.stOf(e)) : L, z = S[S.length - 1]; j = z ? L.indexOf(z) + 1 : L.length; } L.splice(j, 0, e); if (j === i) return; H.touch(e); H.V.eid = e.id; H.repaint(); return; }
    ['pr', 'im', 'due', 'tg', 'k'].forEach(k => { if (!(k in to)) return; const v = to[k]; if (v && (!Array.isArray(v) || v.length)) e[k] = v; else delete e[k]; }); H.V.eid = e.id; H.touch(e); H.repaint(); const x = $(`.bv-slip[data-e="${CSS.escape(e.id)}"]`, H.V.root); if (x) x.classList.add('in');
  }

  /* ---------- 눌림 · 글쇠 ---------- */
  function click(ev) { const r = click0(ev); if (r) rest(); return r; }
  function click0(ev) {   // true = 여기서 처리함(book.js의 눌림 길목이 먼저 물음)
    const V = H.V, t = ev.target, q = c => t.closest(c), own = () => { const x = q('[data-e], [data-ppe]'); return x ? x.dataset.e || x.dataset.ppe : V.vw === 'list' ? V.eid : null; };
    { const x = q('[data-ps]'); if (x) { const [k, n] = x.dataset.ps.split(':'), e = ent(own()); if (e) setP(e.id, k, (k === 'pr' ? prOf(e) : imOf(e)) === +n ? 0 : +n); return true; } }
    { const x = q('[data-pp]'); if (x) { const id = own(); if (V.vw) pick(id); if (x.dataset.pp === 'lg') { lgTo(id, { focus: true }); return true; } const y = x.isConnected ? x : anchorOf(ent(id) || {}, x.dataset.pp); if (y) askP(y, id); return true; } }
    { const x = q('[data-lgp]'); if (x) { place(x.dataset.lgp); return true; } }   // 펼친 쪽의 표에서도
    if (!V.vw || q('.bk-fillsmp')) return false;
    { const x = q('[data-gx]'); if (x) { const g = x.closest('.gap, .bv-gap'); if (g.matches('.gap')) { const ow = ownLi(g), n = gapN(ow); g.remove(); gapTo(ow, n - 1); } else { const e = g.dataset.gp ? ent(g.dataset.gp) : null; if (e) { setBr(e, brOf(e) - 1); H.touch(e); } else V.gap = cap((V.gap || 0) - 1); drawL(); fades(); } return true; } }
    if (q('[data-lgnew]')) { lgNew(); return true; } if (q('[data-lgo]')) { lgTo(V.eid, { focus: true }); return true; } if (q('[data-place]')) { if (V.lg) place(V.lg); else U.toast('먼저 글을 써 주세요', 2400); return true; }
    { const x = q('[data-rt]'); if (x) { if (x.dataset.rt) lgTo(V.eid && plans().some(e => e.id === V.eid) ? V.eid : null); else { lgPull(); lgTidy(); V.rt = ''; V.lg = null; drawR(); fades(); } return true; } }
    { const x = q('[data-vgo]'); if (x) { H.view(x.dataset.vgo, true); return true; } }
    { const x = q('[data-mk]'); if (x) { const e = ent(own()); if (e) askSt(e, x.getBoundingClientRect()); return true; } }
    { const x = q('[data-dl]'); if (x) { const id = own(), li = x.closest('.bv-ln'), t = $('.bv-t', li); if (t && ent(id)) ent(id).h = one(t.value).slice(0, HMAX); H.del(id); return true; } }
    { const x = q('[data-md]'); if (x) { setMem({ m: x.dataset.md }); H.repaint(); return true; } }
    { const x = q('[data-tf]'); if (x) { const F = mem().f, k = x.dataset.tf; setMem({ f: F.includes(k) ? F.filter(y => y !== k) : F.concat(k) }); H.repaint(); return true; } }
    { const x = q('.bv-gh'); if (x) { const k = x.closest('.bv-g').dataset.g, X = mem().x; X[k] = X[k] ? 0 : 1; setMem({ x: X }); H.repaint(); return true; } }
    { const x = q('.bk-st button'); if (x) { H.setSt(V.eid, x.dataset.s); return true; } }
    if (q('[data-open]')) { H.open(V.eid); return true; } { const x = q('[data-oi]'); if (x) { H.open(V.eid, x.dataset.oi); return true; } }
    if (q('[data-start]')) { const id = V.eid; if (lv().row === 'quest') { H.setSt(id, 'ing'); return true; } H.open(id); H.setSt(id, 'ing'); const t = $('.dx-pg.l .bk-fd.k-lead [data-v]', V.root); if (t && mouse()) t.focus({ preventScroll: true }); return true; }   // 키우기 = 펼쳐서 ‘왜 끌리나’부터
    { const x = q('.bk-ck.ro .b, .bk-ck.ro .t'); if (x) { const e = ent(V.eid), c = e && checkOf(e).L.find(y => y.id === x.closest('li').dataset.c); if (c) { c.d = c.d ? 0 : 1; H.touch(e); H.repaint(); } return true; } }
    { const x = q('.bv-row'); if (x) { const e = ent(x.dataset.e); if (innerWidth > 760) pick(x.dataset.e); else if (e && H.loose(e)) lgTo(e.id); else H.open(x.dataset.e); return true; } } { const x = q('.bv-slip'); if (x) { pick(x.dataset.e, true); return true; } }
    { const x = cellAt(t); if (x) { const e = ent(V.eid); if (e && H.stOf(e) === 'plan') { ['pr', 'im'].forEach(k => { if (x.dataset[k]) e[k] = +x.dataset[k]; }); H.touch(e); H.repaint(); } return true; } }   // 줄을 고른 채 칸을 눌러도(손가락)
    if (V.rt === 'lg' && q('.dx-pg.r')) { const p = lgP(); if (p && !q('.bv-lgp, input, button')) p.focus({ preventScroll: true }); return true; }   // 종이 둘레를 눌러도 쓰던 자리로
    if ((q('.bv-blank, .bv-pad') && !q('.bv-ln')) || q('.bv-nl')) { const n = newBox(); if (n && document.activeElement !== n) n.focus(); return true; }
    return !!q('.dx-pg');
  }
  // 두 줄로 놓인 얼굴 카드 — ↑ ↓는 바로 위아래의 카드로(적힌 차례의 다음이 아니라 눈에 보이는 아래)
  function below(d) {
    const R = $$('.dx-pg.l .bv-row', H.V.root).map(x => [x, x.getBoundingClientRect()]), m = R.find(x => x[0].classList.contains('sel')); if (!m) return ''; const a = m[1];
    const C = R.filter(([, r]) => (d > 0 ? r.top > a.bottom - 6 : r.bottom < a.top + 6)).sort((x, z) => (Math.abs(x[1].top - z[1].top) > 6 ? d * (x[1].top - z[1].top) : Math.abs(x[1].left - a.left) - Math.abs(z[1].left - a.left))); return C.length ? C[0][0].dataset.e : '';
  }
  function key(ev, typing) {   // book.js의 글쇠 길목에서 — true = 가져감
    const V = H.V; if (typing) { const t = ev.target; if (t.matches('.bv-lgt') && !ev.isComposing && ev.keyCode !== 229 && (ev.key === 'Enter' || ev.key === 'ArrowDown')) { ev.preventDefault(); const p = lgP(); if (p) p.focus({ preventScroll: true }); return true; } return t.matches('.bv-t') ? (lineKey(ev, t), true) : false; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return false;
    const vis = V.vw === 'list' ? $$('.dx-pg.l .bv-row', V.root).map(x => x.dataset.e) : plans().map(e => e.id), i = vis.indexOf(V.eid);
    if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && i >= 0 && V.vw === 'list' && lv().row === 'face') { ev.preventDefault(); const id = below(ev.key === 'ArrowDown' ? 1 : -1); if (id) pick(id, true); return true; }
    if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && vis.length) { ev.preventDefault(); pick(vis[Math.max(0, Math.min(vis.length - 1, i < 0 ? 0 : i + (ev.key === 'ArrowDown' ? 1 : -1)))], true); return true; }
    if (ev.key === 'Enter' && V.eid && ev.target.closest && !ev.target.closest('button')) { ev.preventDefault(); if (V.vw === 'list') { if (H.loose(ent(V.eid) || {})) lgTo(V.eid, { focus: true }); else H.open(V.eid); } else caretTo({ id: V.eid, a: 999, b: 999 }); return true; }
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && V.eid && vis.includes(V.eid)) { ev.preventDefault(); H.del(V.eid); return true; }
    if (V.vw === 'plan' && ((String(ev.key).length === 1 && ev.key !== ' ') || ev.key === 'Process')) { const n = newBox(); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } return true; }   // 커서가 다른 데 있어도 아무 글자나 치면 바로 적힘
    return false;
  }
  // 누르고 있는 동안에는 쪽을 고쳐 그리지 않음(v9.17) — 쓰던 줄에서 손을 떼는 순간(focusout) 다시 그리면 누르려던 단추 · 칸이 사라져 눌림이 없던 일이 됨(칸을 두 번 눌러야 했음). 손을 든 뒤, 눌림이 끝난 다음에 정리함
  let pd = false, Q = []; const later = fn => { if (pd) Q.push(fn); else fn(); }, lift = () => { if (pd) setTimeout(() => { pd = false; const L = Q; Q = []; L.forEach(f => { if (H && H.V) f(); }); }, 0); };
  ['pointerdown', 'mousedown'].forEach(k => addEventListener(k, () => { pd = !!(H && H.V && H.V.vw); }, true)); ['pointerup', 'pointercancel', 'mouseup'].forEach(k => addEventListener(k, lift, true)); addEventListener('blur', lift);
  function wire(root, host) {
    H = host; pd = false; Q = []; wireDrag(root);
    root.addEventListener('input', ev => { const t = ev.target; if (!t.matches) return; if (t.closest('.bv-lgp, .bv-lgt')) { lgPull(); const p = lgP(); if (p) fade1(p, p.scrollHeight - p.clientHeight, p.scrollTop); return; } if (!t.matches('.bv-t')) return;
      if (/[\r\n]/.test(t.value) && !t.matches('.bv-nw')) { const at = t.value.search(/[\r\n]/), br = ev.inputType === 'insertLineBreak'; t.value = br ? t.value.replace(/[\r\n]+/, '') : t.value.replace(/\s*[\r\n]+\s*/g, ' '); if (br) { t.setSelectionRange(at, at); lineKey({ key: 'Enter', preventDefault() {} }, t); return; } }   // 글쇠 없이 들어온 Enter(폰 자판 · 한글을 조합하던 중의 Enter)도 있던 줄에서는 ‘아래에 새 줄’
      if (t.matches('.bv-gt')) { if (!one(t.value)) return; born(t.closest('.bv-ln')); }
      if (t.matches('.bv-nw') && /\n/.test(t.value)) { if (one(t.value)) take(t); else { t.value = ''; lineKey({ key: 'Enter', preventDefault() {} }, t); } return; } grow(t); if (t.matches('.bv-nw')) { H.V.draft = t.value; pv(t); return; } const e = ent(t.closest('.bv-ln').dataset.e); if (e) { e.h = t.value.slice(0, HMAX); H.touch(e); pv(t); if (H.V.lg === e.id && lgP()) { const ti = $('.dx-pg.r .bv-lgt', H.V.root); if (ti) ti.value = e.h; } } });
    root.addEventListener('change', ev => { const t = ev.target; if (!t.matches || !t.matches('.bv-lgt') || !/#/.test(t.value)) return; const e = lgPull(); if (e && !e.ha && reread(e, 0, H.T())) { t.value = e.h; H.touch(e); lgLine(e); } });   // 종이의 제목에 쓴 #태그도
    root.addEventListener('scroll', ev => { const t = ev.target; if (t.matches && t.matches('.bv-lgp, .bv-lgx, .bv-cell')) fade1(t, t.scrollHeight - t.clientHeight, t.scrollTop); }, true);
    root.addEventListener('mousedown', ev => { if (ev.target.closest && ev.target.closest('[data-place]')) ev.preventDefault(); });   // 고른 글이 풀리지 않게
    root.addEventListener('focusin', ev => { const t = ev.target; if (t.matches && t.matches('.bv-gt') && H.V) { H.V.eid = null; relight(''); return; } if (t.matches && t.matches('.bv-t:not(.bv-nw)') && H.V) { t._was = t.value; t._pv = null; pick(t.closest('.bv-ln').dataset.e); } });
    root.addEventListener('focusout', ev => { const t = ev.target; if (!H.V || H.V.busy || !t.matches || !t.matches('.bv-t') || !t.isConnected || !document.hasFocus()) return; if (t.matches('.bv-gt')) { const li = t.closest('.bv-ln'); if (isPv(li)) later(() => { if (!li.contains(document.activeElement)) li.remove(); }); return; } if (!t.matches('.bv-nw')) { later(() => settle(t)); return; } if (H.V.vw === 'plan' && one(t.value) && ev.relatedTarget !== t) later(() => { const n = t.isConnected ? t : newBox(); if (H.V.vw === 'plan' && n && one(n.value)) take(n); }); });   // 목록의 적는 줄은 쓰다 만 글이 그대로 남아 있음(다시 그리면 누르던 줄이 사라지므로) — 쪽을 떠날 때 받음(commit)
    root.addEventListener('paste', ev => { const t = ev.target; if (!t.matches) return; if (t.closest('.bv-lgp')) { const d = ev.clipboardData; if (!d || [...(d.files || [])].length) return; ev.preventDefault(); document.execCommand('insertText', false, d.getData('text/plain').replace(/\r\n?/g, '\n')); return; } if (!t.matches('.bv-t')) return; const L = blocks((ev.clipboardData && ev.clipboardData.getData('text/plain')) || ''); if (L.length < 2) return; ev.preventDefault(); ev.stopPropagation();   // 여러 줄 = 줄마다 하나(글머리표 · 번호 · 네모는 떼고)
      if (t.matches('.bv-nw')) { const h = one(t.value + ' ' + L[0].t); t.value = [h].concat(L.slice(1).map(x => '\n'.repeat(x.br) + x.t)).join('\n'); take(t); t.focus(); }
      else { if (t.matches('.bv-gt')) { t.value = L[0].t; born(t.closest('.bv-ln')); } else t.value = one(t.value.slice(0, t.selectionStart) + L[0].t + t.value.slice(t.selectionEnd)); const li = t.closest('.bv-ln'), e = ent(li.dataset.e); if (e) { e.h = t.value.slice(0, HMAX); reread(e, 0, H.T()); } put(L.slice(1), li.dataset.e); H.repaint(); }
      U.toast((H.V && H.V.vw === 'list' ? '#줄을 적었어요' : plW().many).replace('#', fmt(L.length)), 2400); });
    root.addEventListener('dblclick', ev => { if (!H.V || !H.V.vw || !ev.target.closest) return; const x = ev.target.closest('.bv-row, .bv-slip'); if (!x || ev.target.closest('.bv-mk, .bv-p')) return; const e = ent(x.dataset.e); if (e && H.loose(e)) lgTo(e.id, { focus: true }); else H.open(x.dataset.e); });
    root.addEventListener('pointerup', ev => { if (ev.pointerType !== 'touch' && H.V && H.V.vw === 'plan') setTimeout(rest, 0); });   // 쓰던 줄이 있으면 누르는 순간 쪽이 다시 그려져 click이 오지 않음 — 그때도 커서는 새 줄로
    const menuAt = ev => { if (!H.V || !ev.target.closest) return false; const tg = tagAt(ev.target, ev.clientX); if (tg) { const o = ev.target.closest('[data-e], [data-ppe]'), id = o && !ev.target.closest('.bv-tf, .bv-gh') ? o.dataset.ppe || o.dataset.e : ''; tagMenu(tg, id, ev.clientX, ev.clientY); return true; } if (!H.V.vw) return false; const x = ev.target.closest('.bv-row, .bv-slip, .bv-ln[data-e]'); if (!x || (ev.target.matches('.bv-t') && ev.target.selectionStart !== ev.target.selectionEnd)) return false; if (tp) tagClose(); rowMenu(x.dataset.e, ev.clientX, ev.clientY); return true; };
    root.addEventListener('contextmenu', ev => { if (menuAt(ev)) { ev.preventDefault(); ev.stopPropagation(); } }); press = menuAt;
  }
  function commit() { if (!H || !H.V || !H.V.vw) return; { const L = Q; Q = []; L.forEach(f => f()); } if (H.V.rt === 'lg') { lgPull(); lgTidy(); } const a = document.activeElement, n = newBox(); if (n && one(n.value)) take(n, true); if (a && a.matches && a.matches('.bv-t:not(.bv-nw)') && H.V.root.contains(a)) settle(a); }   // 닫을 때 · 넘길 때 — 쓰던 줄까지 받음
  const focusNew = () => { const n = H && H.V ? newBox() : null; if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); } };
  // 판의 표지에서 바로 적기 — 책을 펴지 않고(book.js dump)
  return { PR, IM, planName, plW, planOn, tagLine, lgOf, lgTx, lgRest, lgChip, cnt, autoH, line1, hand, touchy, place, relist() { const p = lgP(); if (p) p.dataset.lg = '!'; }, askTag: (id, a) => { const e = ent(id); if (e && a) askTag(e, a); }, wire, paint, side, click, key, commit, strip, slots, sIc, rib, dots, dd, prOf, imOf, dueOf, tgOf, read, reread, dateIn, lines, fresh, focusNew, tagClose, fades, get pop() { return !!tp; } };
})();
