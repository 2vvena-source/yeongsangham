/* ============================================================
   book.js · 책(v9.9 — 작가 12/23 20:12 ‘사전 스타일의 훑어보기를 문서 같은 위젯에서도 · 내용과 기능을 직접 편집 · 차례의 대표 사전 말고 따로’ ·
            12/24 00:52 ‘사전 위젯을 더 만들어 달라는 게 아니라, 이미 있는 사전 UI를 사전이 아닌 다른 것에도 — 퀘스트 · 인풋용 잡지 · 캐릭터 잡지 ·
            아이디어 구상 단계든 어디서든 저 UI로 내용을 시각화 · 사전 외의 다른 틀(프레임)을 만들어 달라 · 어떻게 써야 할지 모르겠다 · 사전 위젯은 지우지 말 것’)
     사전(dict.js)의 ‘책 두 쪽’ 화면(.dx — 왼쪽 표제 쪽 · 오른쪽 도판과 풀이 · 색인 귀 · 넘기기)을 그대로 쓰는 위젯. 어느 존 · 어느 구역에든 여러 권.
     틀(TPL) = 그 책의 쪽 짜임: 사전(낱말 · 보기) · 인물 잡지(인물 · 순간) · 잡지(꼭지 · 도판) · 퀘스트 수첩(퀘스트 · 기록) · 구상 노트(씨앗 · 가지) · 빈 책(쪽 · 장).
       왼쪽 쪽 = 표제 하나(이름 · 갈래 · 왼쪽 칸들 · 딸린 장의 목록) / 오른쪽 쪽 = 딸린 장 하나(그림 · 한 줄 · 오른쪽 칸들). ← → 로 한 장씩, 다 넘기면 다음 표제.
       칸의 종류(KINDS): lead 한 줄 · text 글(cols 2 = 두 단) · side 곁글 · quote 뽑은 문장 · table 표(이름 – 값) · check 할 일.
       칸은 책마다 본문에 베껴 두고([틀 손보기] — 이름 · 차례 · 더하기 · 빼기) · 틀을 바꿔도 같은 이름표(id)의 칸은 글이 그대로.
     위젯 { kind: 'book', name, tpl, nm(부르는 이름), n(표제 수), m(장 수), cv[{ id, h, l, p?, s? }](표지에 보일 앞의 열둘), bl[그림 blob id](정리 표 — scrap.js bookRefs), from[함께 쓰는 장면 묶음] }
     본문 bodies/{위젯 id} = { bk: 1, tpl, L[칸], R[칸], X[뺀 칸], nm{ n, ent, it }(부르는 이름), pp · pi · pd(종이 · 검은 글자 · 흐린 글자 색), ents[{ id, h, k(갈래), f{칸 id: 값}, nm{ 칸 id: 이 쪽만의 제목 }, c(대표 그림), s(상태), st(별표), its[{ id, t, f{}, nm{}, im(그림), src(온 곳), st, at }], at }], at }
       그림 im = { b: blob id, w, h }(직접 넣은 것 — 스크랩존 그림과 같은 저장) | { sw: 장면 묶음 id, id: 장 id, tk }(담아 온 장면 — 작은 그림을 함께 씀) | { g: [색, 색, 각도] }(견본의 색 칸)
     v9.15 퀘스트 수첩의 모아 보는 쪽 [목록] · [예정](js/bview.js — 틀의 vw) · 표제의 새 칸 due · pr · im · tg · da(기한 · 우선도 · 중요도 · 태그 · 완료한 날) · 상태 ‘예정’(s: 'plan') · 표지에서 바로 적기(dump) / 그림은 그림만(테두리 · 남는 띠 없음) · [이 쪽만]은 어느 화면에서나.
     v9.16 이 쪽만의 짜임 — 표제 · 장마다 fr{ F[칸], X[뺀 칸], p(그림 자리) }가 있으면 책의 틀 대신 그것으로([쪽 새로 짜기] · [틀 손보기]의 ‘이 쪽만’) · fx = 되돌리기 전의 모양 · 책 전체의 그림 자리 fp{ L, R } · 제목은 [모든 쪽에], 짜임은 [책 전체에].
     v9.17 [목록]이 틀 여섯 모두에(js/bview.js — 무엇을 어떻게 보일지는 틀의 lv) · 구상 노트에는 쏟아 적는 쪽과 단계(st — 적어 둠 · 키우는 중 · 쓰기로 함 · 묵힘. 저장 값은 퀘스트의 상태와 같은 plan · 없음 · done · hold) · 끌림(im을 함께 씀) · 표제의 새 칸 br(줄 위의 빈칸 수) · lg(길게 써 두고 자리를 아직 안 정한 글) · ha(첫 줄이 이름인 것) — 모두 bview.js. 표지를 누르면 첫 쪽부터 · Shift+누르면 목록부터(작가 12/27 15:51).
          조각의 투명 스크롤(b.sc 's' | 'm' | 'l' — zine.js).
     담기(Book.take): 장면 묶음 쟁반의 여섯째 카드 · 사전/돌아보기의 [책에 담기] → 책 고르기 → 어디에(새 표제 · 있던 표제) — 글은 베껴 담고(책에서 고쳐도 묶음은 그대로) 온 곳으로 가는 길을 남김.
     Book.open(wid, { ent, it, add }) · Book.close() · Book.add(zoneId) · Book.create(zoneId, tpl, o) · Book.take(list, o) · Book.sample() · Book.usesFile(rel)
   ============================================================ */
Icons.UI.bookw = '<path d="M6.3 4.2h10.3A1.4 1.4 0 0 1 18 5.6v14.2H8a2 2 0 0 1-2-2V4.5a.3.3 0 0 1 .3-.3z"/><path d="M6 17.8a2 2 0 0 1 2-2h10"/><path d="M12.4 4.2v5.7l1.7-1.3 1.7 1.3V4.2"/>';   // 책(덮은 책 + 갈피끈 — 펼친 책 dict와 짝)
const Book = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const fmt = n => Number(n || 0).toLocaleString('ko-KR');
  const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳', num = i => (i < 20 ? CIRC[i] : `(${i + 1})`);
  const CHO = ['ㄱ', 'ㄱ', 'ㄴ', 'ㄷ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅂ', 'ㅅ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const TABS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ', 'A'];
  const choOf = s => { const c = String(s || '').trim().charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 ? CHO[Math.floor((c - 0xAC00) / 588)] : 'A'; };
  const jc = v => JSON.parse(JSON.stringify(v));
  const one = s => String(s || '').replace(/\s*\n+\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const nip = (s, n) => (s.length > n ? s.slice(0, n).trim() + '…' : s);   // 알림 · 메뉴 머리의 긴 이름
  const tail = s => String(s || '').replace(/\r/g, '').replace(/\s+$/, '');
  const iga = w => (eulOf(w) === '을' ? '이' : '가');
  const ro = w => { const t = String(w || '').replace(/[\s)\]}'"’”」』>.…!?~·-]+$/, ''), c = t.charCodeAt(t.length - 1); if (!(c >= 0xAC00 && c <= 0xD7A3)) return '로'; const j = (c - 0xAC00) % 28; return j === 0 || j === 8 ? '로' : '으로'; };   // (으)로 — 받침 없음 · ㄹ받침은 ‘로’
  const dayText = t => { if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}`; };
  const W0 = 320, H0 = 328, BODY_MAX = 950000, BODY_WARN = 700000;
  const ST = [['plan', '예정'], ['ing', '진행 중'], ['done', '완료'], ['hold', '미룸']];   // v9.13 ‘끝냄’ → ‘완료’(작가 12/25 ‘전체적으로 끝 대신 완료로’ — 저장 값 done은 그대로) · v9.15 ‘예정’을 진행 중 앞에(작가 12/25)
  const stOf = e => (ST.some(s => s[0] === (e && e.s)) ? e.s : 'ing');
  const stL = T => ST.map(([k, n]) => [k, (T && T.st && T.st[k]) || n]), stName = (e, T) => stL(T || (V && V.body && TPL[V.body.tpl])).find(s => s[0] === stOf(e))[1];   // 상태의 이름은 틀마다(구상 노트 = 적어 둠 · 키우는 중 · 쓰기로 함 · 묵힘)

  /* ---------- 틀 ---------- */
  const KINDS = { lead: '한 줄', text: '글', side: '곁글', quote: '뽑은 문장', table: '표', check: '할 일' };
  const F = (id, k, n, ph, x) => Object.assign({ id, k, n, ph: ph || '' }, x || {});
  const TPL = {
    dict: { n: '사전', one: '낱말을 가나다로 — 설정 · 클리셰 · 설렘 포인트 · 말버릇', ent: '낱말', it: '보기', ix: 'abc', vw: ['list'], lv: { row: 'word', gu: 'cho', md: ['abc', 'k', 'tg'], sl: ['tg'], lg: 1 }, kick: '낱말', hph: '낱말', tph: '한 줄로 — 이 보기에서 무엇이', list: 'ol',
      L: [F('mean', 'lead', '뜻', '한 줄로 — 이 낱말이 나에게 무엇인지'), F('more', 'text', '더 풀어서', '어디에 쓰이고, 무엇과 어울리는지')],
      R: [F('body', 'text', '풀이', '왜 좋은지, 어떻게 움직이는지'), F('use', 'side', '내 글에 쓴다면', '어느 장면에, 어떻게')] },
    people: { n: '인물 잡지', one: '인물 한 명이 한 꼭지 — 얼굴 · 프로필 · 한마디 · 드러나는 순간', ent: '인물', it: '순간', ix: 'abc', vw: ['list'], lv: { row: 'face', md: ['k', 'abc', 'tg'], sl: ['tg'], lg: 1 }, kick: '인물', hph: '이름', tph: '한 줄로 — 이 순간에 무엇을 했나', list: 'ol', cover: 'face',
      L: [F('mean', 'lead', '한 줄 소개', '이 사람을 한 문장으로'), F('prof', 'table', '프로필', '', { rows: ['나이', '하는 일', '겉모습', '말버릇', '손버릇'] }), F('say', 'quote', '한마디', '이 사람만 할 수 있는 말'), F('gap', 'text', '겉과 속', '첫인상과 실제 사이의 틈')],
      R: [F('body', 'text', '이 순간에 보이는 것', '무엇이 드러났나'), F('use', 'side', '상대에게는', '상대가 본 것 · 놓친 것')] },
    mag: { n: '잡지', one: '본 것 · 읽은 것을 기사처럼 — 큰 제목 · 두 단 본문 · 뽑은 문장 · 도판', ent: '꼭지', it: '도판', ix: 'num', vw: ['list'], lv: { row: 'toc', gu: 'no', md: ['num', 'k', 'tg'], mn: { num: '실린 차례' }, sl: ['tg'], lg: 1 }, kick: '꼭지', hph: '제목', tph: '이 그림 한 줄', list: 'strip',
      L: [F('mean', 'lead', '리드', '이 꼭지를 두세 줄로'), F('body2', 'text', '본문', '본 것 · 읽은 것을 기사처럼', { cols: 2 }), F('say', 'quote', '뽑은 문장', '가장 남은 한 문장')],
      R: [F('body', 'text', '짚어 둘 것', '이 그림에서 볼 것'), F('use', 'side', '내 글에 쓴다면', '어느 장면에, 어떻게')] },
    quest: { n: '퀘스트 수첩', one: '떠오르는 할 일을 쏟아 적고, 시작한 것은 의뢰서처럼 — 목록 · 기한 · 보상 · 진행 기록', ent: '퀘스트', it: '기록', ix: 'state', vw: ['list', 'plan'], kick: '퀘스트',
      lv: { row: 'quest', md: ['state', 'due', 'pr', 'im', 'tg'], sl: ['tg', 'pr', 'im', 'due'], go: ['ing', 'plan'], end: ['hold', 'done'], x: { done: 1 }, pl: { n: '예정', one: '예정에 적었어요', many: '예정에 #줄을 적었어요', tip: '<b>3화 초고 #원고 금요일까지</b> — 이렇게 쓰면 태그와 기한이 저절로 붙어요' } }, hph: '퀘스트 이름', tph: '한 줄로 — 오늘 한 것', list: 'log', cover: 'banner',
      L: [F('info', 'table', '의뢰서', '', { rows: ['의뢰인', '난이도'], hz: 1 }), F('mean', 'lead', '의뢰 내용', '무엇을, 어디까지'), F('todo', 'check', '할 일', '할 일을 쓰고 Enter'), F('gain', 'text', '보상', '해내면 얻는 것', { half: 1, tone: 'ok' }), F('lose', 'text', '실패 시', '못 하면 잃는 것', { half: 1, tone: 'bad' })],
      R: [F('body', 'text', '한 일 · 알게 된 것', '오늘 한 만큼')] },
    idea: { n: '구상 노트', one: '떠오르는 소재를 쏟아 적고, 끌리는 것부터 한 쪽씩 — 왜 끌리는지 · 걸리는 것 · 뻗어 갈 가지', ent: '씨앗', it: '가지', ix: 'state', vw: ['list', 'plan'], kick: '소재',
      st: { plan: '적어 둠', ing: '키우는 중', done: '쓰기로 함', hold: '묵힘' }, grow: 1,
      lv: { row: 'seed', md: ['state', 'im', 'k', 'tg'], sl: ['lg', 'tg', 'im'], lg: 1, go: ['done', 'ing', 'plan'], end: ['hold'], x: { hold: 1 }, im: { n: '끌림', q: '무엇이 끌리나', tip: '얼마나 자꾸 생각나는지', L: [[3, '꼭 쓰고 싶다'], [2, '자꾸 생각난다'], [1, '적어만 둔다']] }, pl: { n: '적어 둔 %', one: '적어 두었어요', many: '#줄을 적어 두었어요', tip: '<b>우산을 돌려주지 않는 사람 #짝사랑</b> — 이렇게 쓰면 태그가 저절로 붙어요' } }, hph: '씨앗 한 줄 — 무슨 이야기인가', tph: '만약에 —', list: 'ol',
      L: [F('mean', 'lead', '왜 끌리나', '이 씨앗의 무엇이 나를 붙잡나'), F('snag', 'text', '걸리는 것', '약한 곳 · 아직 모르는 것'), F('todo', 'check', '키우려면', '할 일을 쓰고 Enter')],
      R: [F('body', 'text', '그러면 벌어지는 일', '이 가지를 따라가면'), F('use', 'side', '살릴 장면', '꼭 쓰고 싶은 한 장면')] },
    free: { n: '빈 책', one: '칸을 내가 정하는 책 — 제목은 눌러서 바로 · 더하고 빼기는 [틀 손보기]', ent: '쪽', it: '장', ix: 'num', vw: ['list'], lv: { row: 'word', gu: 'no', md: ['num', 'k', 'tg'], sl: ['tg'], lg: 1 }, kick: '쪽', hph: '제목', tph: '한 줄', list: 'ol',
      L: [F('mean', 'lead', '한 줄', ''), F('more', 'text', '글', '')],
      R: [F('body', 'text', '글', ''), F('use', 'side', '곁글', '')] }
  };
  const ORDER = ['dict', 'people', 'mag', 'quest', 'idea', 'free'];
  /* ---------- 이름 — 구역 제목 · 부르는 이름(v9.14 책 다듬기 3단계) ----------
     작가 12/25 ‘프로필 부분 프로필로 고정하지 마시고 이름 바꿀 수 있게 — 제품 소개 등에도 · 다른 곳의 뽑은 문장, 리드, 본문 등의 구역 제목도 수정 가능하게(겉과 속 이런 것 다 포함)’ · 12/26 ★안대로(책 전체 · 편집에서는 그 쪽만 다르게도 · 부르는 이름도 함께)
       · 구역 제목 = 칸의 n. 언제든 눌러서 바로 고침 — 이 책의 모든 쪽에. 비우면 제목 없이(편집 · 틀 손보기에서는 자리가 보여 다시 쓸 수 있음).
       · 그 쪽만 = 표제 e.nm · 장 it.nm { 칸 id: 제목 } — 제목 옆 [이 쪽만](편집), 또는 바꾼 직후 알림의 [이 쪽만].
       · 부르는 이름 = 책의 nm { n 틀 이름 · ent 왼쪽 쪽 · it 오른쪽 쪽 } — [틀 손보기] 띠에서(it는 왼쪽 목록 제목 · 오른쪽 쪽 머리를 눌러도). 위젯에도 베껴 두어 판의 표지가 따라감. 비우면 틀의 이름으로.
       · 표의 줄 이름(나이 · 하는 일 …) = 쪽마다 다를 수 있음 — 새 쪽은 보던 쪽의 줄 이름을 물려받고, 바꾸면 알림의 [모든 ○○에], [틀 손보기]에서 고치면 곧바로 모든 쪽에. */
  const NMAX = 14, TMAX = 24, NK = ['n', 'ent', 'it'];
  const safeNm = v => one(v).replace(/</g, '‹').replace(/>/g, '›').replace(/"/g, '”').replace(/'/g, '’').replace(/`/g, '‘');   // 부르는 이름은 화면 곳곳의 글과 설명에 끼어드므로 태그가 되는 글자를 닮은 글자로(함에 남이 넣은 값도 여기를 지남)
  const nmIn = (v, T) => { const o = {}; if (v && typeof v === 'object') NK.forEach(k => { const t = typeof v[k] === 'string' ? safeNm(v[k]).slice(0, NMAX) : ''; if (t && t !== T[k]) o[k] = t; }); return Object.keys(o).length ? o : null; };
  const withNm = (T, v) => { const m = v ? nmIn(v, T) : null; if (!m) return T; const ent = m.ent || T.ent, it = m.it || T.it; return Object.assign({}, T, { n: m.n || T.n, ent, it, hph: T.hph.replace(T.ent, () => ent), kick: !m.ent ? T.kick : T.kick === T.ent ? ent : '갈래', tph: m.it ? '한 줄로' : T.tph, one: m.ent || m.it ? `왼쪽에 ${ent} 하나, 오른쪽에 딸린 ${it} 한 장씩` : T.one, face: m.ent ? '대표 그림' : '' }); };   // 이름을 바꾼 책은 틀에 박힌 흐린 글(‘이 순간에 무엇을 했나’)도 두루 맞는 말로
  const tplB = b => withNm(TPL[b && b.tpl] || TPL.free, b && b.nm), tplOf = w => withNm(TPL[w && w.tpl] || TPL.free, w && w.nm), tplName = w => tplOf(w).n;   // tplB = 책 본문에서 · tplOf = 판의 위젯에서
  const onlyOn = (d, o) => !!(o && o.nm && typeof o.nm[d.id] === 'string'), fnm = (d, o) => (onlyOn(d, o) ? o.nm[d.id] : d.n || ''), lbOf = (d, o) => fnm(d, o) || KINDS[d.k] || '칸';   // 이 쪽에서 보일 제목 · 제목이 빈 칸을 부를 말
  /* ---------- 이 쪽만의 짜임(v9.16) ----------
     작가 12/27 12:37 ‘[이 쪽만] 전체적으로 적용되는 것도 있었으면 — 이 쪽만 아예 새로 만드는 느낌도 가능했으면’ → 제목 하나가 아니라 쪽을 통째로 책의 틀에서 떼어 냄.
       표제(왼쪽 쪽) · 장(오른쪽 쪽)마다 fr = { F[칸], X[뺀 칸], p(그림 자리: 'face' | 'banner' | 'plate' | '' 없음 — 없으면 책의 것) }가 있으면 책의 틀(b.L · b.R) 대신 그것으로 그림.
       칸의 글은 전처럼 f{ 칸 id }에 — 같은 id의 칸은 책의 틀로 되돌려도 글이 그대로. 되돌릴 때의 짜임은 fx에 한 벌 남겨 ‘전에 짜 둔 모양으로’. 책 전체의 그림 자리는 fp { L, R }. */
  const own = o => (o && o.fr && Array.isArray(o.fr.F) ? o.fr : null), defs = (b, side, o) => { const f = own(o); return f ? f.F : b[side]; };
  const picAt = (b, T, side, o) => { const f = own(o); if (f && f.p != null) return f.p; if (b.fp && b.fp[side] != null) return b.fp[side]; return side === 'L' ? T.cover || '' : 'plate'; };
  const pageT = (b, T, e, it) => { const cv = picAt(b, T, 'L', e), pl = picAt(b, T, 'R', it); return cv === (T.cover || '') && pl ? T : Object.assign({}, T, { cover: cv, noPl: !pl }); };   // 그 펼침의 그림 자리까지 넣은 틀
  const isBook = w => !!w && w.kind === 'book' && !w.trashed;
  const views = T => (T && T.vw) || [], today = () => When.today();   // v9.15 모아 보는 쪽 · v9.17 목록은 모든 틀에, 쏟아 적는 쪽(plan)은 퀘스트 수첩과 구상 노트에
  const planOn = T => views(T).includes('plan'), pagesOf = (T, O) => (planOn(T) ? O.filter(x => stOf(x) !== 'plan') : O);   // 한 장씩 넘기는 것들 — 쏟아 적은 줄은 뺌(마흔이면 마흔 번 넘겨야 하므로)
  const loose = (e, T) => !!e && e.s === 'plan' && typeof e.lg === 'string' && !!e.lg && T.ix !== 'state' && !e.its.length && !e.c && !Object.keys(e.f || {}).length && !(Array.isArray(e.z) && e.z.length);   // v9.17 길게 써 두고 자리를 아직 안 정한 글(단계가 없는 틀에서) — 쪽이 아니므로 차례 · 수 · 표지에 들지 않고 목록 맨 위의 ‘적어 둔 글’에만
  const home = b => { const T = tplB(b), O = order(b); return planOn(T) ? (pagesOf(T, O).length ? '' : 'plan') : !O.length && b.ents.length ? 'list' : ''; }, stay = (b, vw) => (!vw ? '' : views(tplB(b)).includes(vw) ? vw : b.ents.length ? 'list' : '');   // 책을 펴면 첫 쪽부터(작가 12/27 15:51 ‘첫쪽부터 열리되, Shift+누르고 클릭하면 목록부터’ — 펼칠 쪽이 아직 없는 퀘스트 · 구상은 쏟아 적는 쪽) · 틀을 바꿔도 보던 자리에
  const booksAll = () => Object.values(S.items).filter(w => isBook(w) && S.zones[w.zone]);
  const books = () => booksAll().filter(M.seen);   // v9.10 고르는 목록에는 잠긴 곳의 책이 빠짐(쓰는 곳 세기는 booksAll)

  /* ---------- 본문 ---------- */
  const cache = new Map(), saveT = new Map(), warned = new Set(), fullAt = new Map(), seenAt = new Map();   // seenAt = 이 화면이 그 본문을 마지막으로 읽거나 쓴 때
  const CFG = { renew: 60000 };   // 이만큼 손대지 않은 책은 펼칠 때 저장소 것을 다시 읽음(다른 기기에서 고친 것)
  // 표 칸의 값 = [{ k, v }] — 저장소(Firestore)는 배열 안의 배열을 받지 않는다([[이름, 값]] 꼴로 쓰면 저장이 통째로 거절됨). 옛 꼴 · 견본의 짧은 꼴은 여기서 바꿈
  const tf = f => { Object.keys(f || {}).forEach(k => { const v = f[k]; if (Array.isArray(v) && v.some(Array.isArray)) f[k] = v.map(r => (Array.isArray(r) ? { k: String(r[0] == null ? '' : r[0]), v: String(r[1] == null ? '' : r[1]) } : r)); }); return f; };
  const LOOK = ['pp', 'pi', 'pd'], PPOK = /^(cream|mist|rose|#[0-9a-f]{6}([0-9a-f]{2})?)$/i, HXOK = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;   // 책 한 권의 색(종이 · 검은 글자 · 흐린 글자)
  const pack = b => lookTo(b, { bk: 1, tpl: b.tpl, L: b.L, R: b.R, X: b.X || [], ents: b.ents });   // 백업 파일에 넣을 꼴(app.js — 종이 · 글자 색과 이름까지. v9.14 전에는 종이 색이 빠졌음)
  const lookTo = (b, o) => { LOOK.concat('nm', 'qv', 'fp').forEach(k => { if (b[k]) o[k] = b[k]; }); return o; };
  /* ---------- 바로 앞의 짜임(v9.16.1) ----------
      책 전체의 모양이 한 번에 바뀌는 자리([책 전체에] · 틀 바꾸기)에서, 바뀌기 전의 것을 책의 pv에 한 벌 남김(12/27 진짜 사이트에서 만져 보다: [책 전체에]를 누르고 다른 쪽을 넘겨 보는 사이에 알림이 사라지면 칸을 하나하나 되살려야 했음).
       알림의 [되돌리기]가 사라진 뒤에도 같은 메뉴의 ‘바로 앞의 짜임으로’가 지금 것과 맞바꿈(한 번 더 누르면 다시 지금 것).
       돌아간 짜임에 없는 칸이라도 글이 적혀 있으면 뺀 칸으로(안 보이는 글이 없게) · 색(pp …)과, 틀이 같으면 부르는 이름은 건드리지 않음 · me = 짜임을 퍼뜨린 쪽 — 돌아가면 그 쪽은 다시 따로 짠 쪽(fx → fr). */
  const fpIn = v => { const f = v && typeof v === 'object' ? v : {}, p = {}; if (/^(face|banner|)$/.test(typeof f.L === 'string' ? f.L : '-')) p.L = f.L; if (f.R === '') p.R = ''; return Object.keys(p).length ? p : null; };
  const frameOf = b => { const o = { tpl: b.tpl, L: jc(b.L), R: jc(b.R), X: jc(b.X || []) }; ['nm', 'fp'].forEach(k => { if (b[k]) o[k] = jc(b[k]); }); return o; };
  const putFrame = (b, p) => { b.tpl = p.tpl; b.L = jc(p.L); b.R = jc(p.R); b.X = jc(p.X || []); ['nm', 'fp'].forEach(k => { if (p[k]) b[k] = jc(p[k]); else delete b[k]; }); if (b.tpl === 'quest') b.qv = 2; };
  const byId = (b, id) => { for (const e of b.ents) { if (e.id === id) return e; const i = e.its.find(x => x.id === id); if (i) return i; } return null; };
  function swapFrame(b) {
    const p = b.pv; if (!p) return; const now = frameOf(b), nm = p.tpl === b.tpl ? b.nm : p.nm; putFrame(b, Object.assign({}, p, { nm }));
    const has = new Set(b.L.concat(b.R, b.X).map(d => d.id)), tx = v => (Array.isArray(v) ? v.some(r => one(r && (r.v || r.t))) : !!one(v));
    const keep = (d, side) => { if (has.has(d.id) || !(side === 'L' ? b.ents : b.ents.flatMap(e => e.its)).some(o => tx(o.f[d.id]))) return; has.add(d.id); b.X.push(Object.assign({}, d, { side })); };
    now.L.forEach(d => keep(d, 'L')); now.R.forEach(d => keep(d, 'R')); now.X.forEach(d => keep(d, d.side));
    if (p.me) { const o = byId(b, p.me.id), on = p.me.on; if (o && on && !o.fr && o.fx) { o.fr = o.fx; delete o.fx; } else if (o && !on && o.fr) { o.fx = o.fr; delete o.fr; } now.me = { id: p.me.id, on: on ? 0 : 1 }; }
    b.pv = now;
  }
  function norm(b, tpl) {
    const ok = Array.isArray, id = b && TPL[b.tpl] ? b.tpl : (TPL[tpl] ? tpl : 'free'), T = TPL[id];
    const fd = a => (ok(a) ? a.filter(f => f && f.id && KINDS[f.k]).map(f => Object.assign({}, f, { n: typeof f.n === 'string' ? f.n.slice(0, TMAX) : '' })) : null);
    const ents = b && ok(b.ents) ? b.ents.filter(e => e && e.id) : [];
    const zz = o => { if (ok(o.z)) o.z = o.z.filter(x => x && typeof x === 'object' && x.id && x.t); else delete o.z; if (ok(o.zx)) o.zx = o.zx.filter(x => typeof x === 'string'); else delete o.zx; { const m = {}; if (o.nm && typeof o.nm === 'object') Object.keys(o.nm).forEach(k => { if (typeof o.nm[k] === 'string') m[k] = o.nm[k].slice(0, TMAX); }); if (Object.keys(m).length) o.nm = m; else delete o.nm; }
      ['fr', 'fx'].forEach(k => { const f = o[k], F = f && typeof f === 'object' ? fd(f.F) : null; if (!F) { delete o[k]; return; } const n = { F }, X = fd(f.X); if (X && X.length) n.X = X; if (/^(face|banner|plate|)$/.test(typeof f.p === 'string' ? f.p : '-')) n.p = f.p; o[k] = n; }); };   // v9.14 nm = 이 쪽만의 구역 제목 · v9.16 fr = 이 쪽만의 짜임   // v9.11 쪽의 조각 줄(없으면 틀 그대로)
    ents.forEach(e => { e.f = tf(e.f && typeof e.f === 'object' ? e.f : {}); e.its = ok(e.its) ? e.its.filter(i => i && i.id) : []; zz(e); e.its.forEach(i => { i.f = tf(i.f && typeof i.f === 'object' ? i.f : {}); zz(i); }); });
    const o = { tpl: id, L: fd(b && b.L) || jc(T.L), R: fd(b && b.R) || jc(T.R), X: fd(b && b.X) || [], ents }; LOOK.forEach(k => { if (b && (k === 'pp' ? PPOK : HXOK).test(b[k] || '')) o[k] = b[k]; });   // v9.13 종이 색 pp — 이름 셋 또는 직접 고른 색(#rrggbb · #rrggbbaa) · v9.14 검은 글자 pi · 흐린 글자 pd. 테(pe)는 없앰 — 읽을 때 버림
    { const m = nmIn(b && b.nm, T), p = fpIn(b && b.fp); if (m) o.nm = m; if (p) o.fp = p; }
    { const q = b && b.pv && typeof b.pv === 'object' ? b.pv : {}, QT = TPL[q.tpl], L = QT && fd(q.L), R = QT && fd(q.R); if (L && R) { const v = { tpl: q.tpl, L, R, X: fd(q.X) || [] }, m = nmIn(q.nm, QT), p = fpIn(q.fp); if (m) v.nm = m; if (p) v.fp = p; if (q.me && typeof q.me.id === 'string') v.me = { id: q.me.id, on: q.me.on ? 1 : 0 }; o.pv = v; } }
    if (id === 'quest') { const qv = (b && +b.qv) || 0; if (qv < 1) dueUp(o); if (qv < 2) tagUp(o); o.qv = 2; }
    return o;
  }
  // v9.15 의뢰서 표의 ‘기한’(글) → 기한 칸(달력 · D-day)으로 한 번만(qv): 빈 줄은 걷고, 날짜로 읽히는 글(12/30 · 1월 5일)은 옮기고, 그 밖의 글(‘이번 주’)은 적은 그대로 표에 남김
  function dueUp(o) {
    const isD = r => one(r && (r.k == null ? r : r.k)) === '기한'; o.L.forEach(d => { if (d.k === 'table' && Array.isArray(d.rows)) d.rows = d.rows.filter(k => !isD(k)); });
    o.ents.forEach(e => o.L.forEach(d => { const v = d.k === 'table' && e.f[d.id]; if (!Array.isArray(v)) return; e.f[d.id] = v.filter(r => { if (!isD(r)) return true; const t = one(r.v); if (!t) return false; const k = e.due ? '' : dayIn(t, e.at); if (k) e.due = k; return !k; }); if (!e.f[d.id].length) delete e.f[d.id]; }));
  }
  // v9.16 v9.15에서 글로 남은 ‘#원고 금요일까지’ · 태그가 되어 버린 ‘금요일까지’ → 태그와 기한으로 한 번만(qv 2 — 적은 날을 기준으로)
  function tagUp(o) { o.ents.forEach(e => { if (stOf(e) === 'plan' && /#/.test(e.h || '')) BView.reread(e, e.at, TPL.quest); if (!Array.isArray(e.tg)) return; e.tg = e.tg.filter(t => { const q = typeof t === 'string' ? BView.dateIn(t, e.at) : null; if (!q || q.rest) return true; if (!e.due) e.due = q.due; return false; }); if (!e.tg.length) delete e.tg; }); }
  function dayIn(t, at) { const D = (y, m, d) => { const k = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; return When.parse(k) ? k : ''; }; let m = /^(\d{4})\s?[-./년]\s?(\d{1,2})\s?[-./월]\s?(\d{1,2})[.일]?$/.exec(t); if (m) return D(m[1], m[2], m[3]); m = /^(\d{1,2})\s?\/\s?(\d{1,2})$/.exec(t) || /^(\d{1,2})월\s?(\d{1,2})일$/.exec(t); if (!m) return ''; const a = new Date(at || Date.now()), x = new Date(a.getFullYear(), m[1] - 1, +m[2]); return D(a.getFullYear() + (a - x > 183 * 864e5 ? 1 : 0), m[1], m[2]); }
  async function load(wid) {
    if (cache.has(wid)) return cache.get(wid);
    let b = null; try { b = await Store.getBody(wid); } catch (e) { b = null; }
    if (!cache.has(wid)) { const n = norm(b, (S.items[wid] || {}).tpl); n._at = (b && b.at) || 0; cache.set(wid, n); seenAt.set(wid, Date.now()); }
    return cache.get(wid);
  }
  // 오래 켜 둔 화면 — 그 사이 다른 기기에서 고친 책을 옛 내용으로 덮어쓰지 않게: 펼치거나 담을 때, 한동안 손대지 않은 책은 저장소의 본문을 다시 읽어 더 새것이면 바꿈(쓰는 중이면 그대로)
  async function renew(wid) {
    const cur = cache.get(wid); if (!cur || saveT.has(wid) || Date.now() - (seenAt.get(wid) || 0) < CFG.renew) return;
    let nb = null; try { nb = await Store.getBody(wid); } catch (e) { return; }
    if (!nb || cache.get(wid) !== cur || saveT.has(wid)) return;
    seenAt.set(wid, Date.now());
    if ((nb.at || 0) > (cur._at || 0)) { const n = norm(jc(nb), (S.items[wid] || {}).tpl); n._at = nb.at || 0; cache.set(wid, n); }
  }
  function order(b, star) {
    const T = TPL[b.tpl] || TPL.free; let L = b.ents.filter(e => !loose(e, T));
    if (star) L = L.filter(e => e.st || e.its.some(i => i.st));
    if (T.ix === 'abc') L = L.map((e, i) => [e, i]).sort((a, z) => (!one(a[0].h)) - (!one(z[0].h)) || U.koSort(one(a[0].h), one(z[0].h)) || a[1] - z[1]).map(x => x[0]);
    else if (T.ix === 'state') { const r = e => ST.findIndex(s => s[0] === stOf(e)); L = L.map((e, i) => [e, i]).sort((a, z) => r(a[0]) - r(z[0]) || a[1] - z[1]).map(x => x[0]); }
    return L;
  }
  const leadId = (b, e) => (defs(b, 'L', e).find(f => f.k === 'lead') || {}).id || null;
  const picsOf = e => [e.c].concat(e.its.map(i => i.im), Zine.pics(e.z), e.its.flatMap(i => Zine.pics(i.z)));   // v9.11 조각(그림 조각)이 쓰는 그림도 — 판의 위젯에 적어 두어야 정리에서 지워지지 않음
  const picRef = im => (!im ? null : im.b ? { b: im.b } : im.sw && im.id ? { sw: im.sw, id: im.id, tk: im.tk || '' } : im.g ? { g: im.g } : null);
  // 판의 위젯에는 수 · 표지 줄 · 그림 목록만 — 바뀌었을 때만 씀(되돌리기 칸에는 넣지 않음)
  function syncDoc(wid) {
    const w = S.items[wid], b = cache.get(wid); if (!isBook(w) || !b) return;
    const T = TPL[b.tpl] || TPL.free, O = order(b, false);
    const n = O.length, m = b.ents.reduce((k, e) => k + e.its.length, 0), st = T.ix === 'state';
    const cv = (st ? coverSort(O.map(e => ({ e, s: stOf(e), d: T.st ? '' : BView.dueOf(e), r: BView.prOf(e), i: BView.imOf(e) })), T).map(x => x.e) : O).slice(0, 12).map(e => { const lid = leadId(b, e), o = { id: e.id, h: one(e.h).slice(0, 60), l: one((lid && e.f[lid]) || (e.its[0] && e.its[0].t) || (e.lg ? BView.lgRest(e) : '')).slice(0, 90) }, p = picRef(e.c || (e.its.find(i => i.im) || {}).im); if (p) o.p = p; if (st) { o.s = stOf(e); const d = T.st ? '' : BView.dueOf(e), r = T.st ? 0 : BView.prOf(e), i = T.st ? BView.imOf(e) : 0, tg = BView.tgOf(e); if (d) o.d = d; if (r) o.r = r; if (i) o.i = i; if (!o.l && tg.length) o.l = tg.map(t => '#' + t).join(' ').slice(0, 90); } return o; });
    const pics = b.ents.flatMap(picsOf).filter(Boolean);
    const bl = [...new Set(pics.map(p => p.b).filter(Boolean))].sort(), from = [...new Set(pics.map(p => p.sw).filter(Boolean))].sort();
    const nw = Object.assign({}, w, { n, m, cv, tpl: b.tpl, bl, from }); if (!bl.length) delete nw.bl; if (!from.length) delete nw.from; if (b.nm) nw.nm = Object.assign({}, b.nm); else delete nw.nm; if (st) nw.ns = ST.map(s => b.ents.filter(e => stOf(e) === s[0]).length); else delete nw.ns;
    const key = o => JSON.stringify([o.n || 0, o.m || 0, o.cv || [], o.tpl || '', o.bl || [], o.from || [], NK.map(k => (o.nm && o.nm[k]) || ''), o.ns || 0]);
    if (key(w) !== key(nw)) Store.write('items', wid, nw);
  }
  // v9.15 퀘스트 표지의 차례 — 기한이 가까운 것(이레 안 · 지난 것) → 진행 중 → 예정(우선도) → 미룸 → 완료
  // v9.17 구상 노트 = 쓰기로 함 → 키우는 중(끌리는 것부터) → 적어 둠(막 적은 것부터) → 묵힘
  function coverSort(L, T) { if (T && T.st) { const R = { done: 0, ing: 1, plan: 2, hold: 3 }; return L.map((c, i) => [c, i]).sort((a, z) => R[a[0].s] - R[z[0].s] || (a[0].s === 'plan' ? z[1] - a[1] : (z[0].i || 0) - (a[0].i || 0) || a[1] - z[1])).map(x => x[0]); } const lim = (() => { const d = When.parse(today()); return When.keyOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)); })(), rk = c => (c.s === 'hold' ? 3 : c.s === 'done' ? 4 : c.d && c.d <= lim ? 0 : c.s === 'plan' ? 2 : 1); return L.map((c, i) => [c, i]).sort((a, z) => rk(a[0]) - rk(z[0]) || (rk(a[0]) < 3 ? (a[0].d || '9999').localeCompare(z[0].d || '9999') || (a[0].r || 9) - (z[0].r || 9) : 0) || a[1] - z[1]).map(x => x[0]); }
  function flush(wid) {
    clearTimeout(saveT.get(wid)); saveT.delete(wid);
    const b = cache.get(wid); if (!b || !S.items[wid]) return Promise.resolve();
    syncDoc(wid);
    const v = { bk: 1, tpl: b.tpl, L: b.L, R: b.R, ents: b.ents, at: Date.now() }; if (b.X && b.X.length) v.X = b.X; if (b.pv) v.pv = b.pv; lookTo(b, v);
    b._at = v.at; seenAt.set(wid, v.at);
    let n = 0; try { n = new TextEncoder().encode(JSON.stringify(v)).length; } catch (e) { n = 0; }
    if (n > BODY_MAX) { const now = Date.now(); if (now - (fullAt.get(wid) || 0) > 60000) { fullAt.set(wid, now); U.toast('이 책에 적은 글이 너무 많아 더는 저장되지 않아요 — 책을 두 권으로 나눠 주세요', 10000); } return Promise.resolve(false); }
    if (n > BODY_WARN && !warned.has(wid)) { warned.add(wid); U.toast(`이 책의 글 칸이 ${Math.round(n / BODY_MAX * 100)}% 찼어요 — 더 길어지면 책을 나눠 주세요`, 7000); }
    return Store.putBody(wid, v).catch(() => { U.toast('책을 저장하지 못했어요 — 잠시 뒤 다시 저장해요', 3600); saveSoon(wid, 5000); });
  }
  function saveSoon(wid, ms) { clearTimeout(saveT.get(wid)); saveT.set(wid, setTimeout(() => flush(wid), ms || 700)); }
  // 복사해 붙이기(clip.js) — 본문도 새 칸에(그림은 함께 씀)
  async function cloneBody(src, dst) { const b = await load(src); if (!b) return; const nb = jc({ tpl: b.tpl, L: b.L, R: b.R, X: b.X || [], ents: b.ents }); lookTo(b, nb); cache.set(dst, nb); seenAt.set(dst, Date.now()); setTimeout(() => flush(dst), 400); }
  // 찾기 · 복사 글 — 판 위젯에 있는 것만으로(이름 + 표지 줄)
  const forget = id => { cache.delete(id); seenAt.delete(id); };   // 가져오기(app.js) — 저장소의 새 본문을 다시 읽게
  const textOf = w => [w.name || tplOf(w).n].concat((w.cv || []).map(c => [c.h, c.l].filter(Boolean).join(' — '))).filter(Boolean).join('\n');
  // 담아 온 장면의 작은 그림을 이 책들이 아직 쓰나(shots.js usedElsewhere가 물음 — 쓰는 동안은 저장소에서 지우지 않음)
  async function usesFile(rel, owner) {
    for (const w of booksAll()) { if (!Array.isArray(w.from) || !w.from.includes(owner)) continue; const b = await load(w.id); if (b && b.ents.some(e => picsOf(e).some(p => p && p.sw && `shots/${p.sw}/${p.id}.t.jpg` === rel))) return true; }
    return false;
  }

  /* ---------- 그림 ---------- */
  const HEX = /^#[0-9a-fA-F]{6}$/;
  const gradCss = g => (Array.isArray(g) && HEX.test(g[0]) && HEX.test(g[1]) ? `linear-gradient(${Number(g[2]) || 160}deg,${g[0]},${g[1]})` : 'var(--paper-3)');
  const picHtml = im => (!im ? '' : im.g ? `<span class="bk-grad" style="background:${gradCss(im.g)}"></span>` : im.b ? `<img data-b="${esc(im.b)}" alt="" draggable="false" decoding="async">` : im.sw ? `<img src="${esc(Store.fileUrl(`shots/${im.sw}/${im.id}.t.jpg`, im.tk || ''))}" alt="" draggable="false" decoding="async">` : '');
  function hydrate(r) {
    $$('img[data-b]', r).forEach(im => { if (im.getAttribute('src')) return; const id = im.dataset.b, d = Scrap.cached(id); if (d) { im.src = d; return; } Scrap.blob(id).then(x => { if (!im.isConnected) return; if (x) im.src = x; else im.classList.add('bad'); }); });
    if (typeof Sticker !== 'undefined') Sticker.hydrate(r);
  }
  function viewPic(im, cap) {
    if (!im || im.g) return;
    const lb = el(`<div class="vb-lb" role="dialog" aria-label="그림 크게 보기"><div class="vb-lb-in">${picHtml(im)}<div class="vb-lb-c"><b></b><span></span><button type="button" class="ibtn" aria-label="닫기" title="닫기 (Esc)">${ic('x')}</button></div></div></div>`);
    $('b', lb).textContent = cap || '그림'; hydrate(lb);
    const shut = () => { lb.remove(); document.removeEventListener('keydown', key, true); };
    const key = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); shut(); } };
    lb.addEventListener('click', ev => { if (ev.target === lb || ev.target.closest('button')) shut(); });
    document.addEventListener('keydown', key, true); document.body.appendChild(lb);
  }
  const pickFiles = multi => new Promise(res => {
    const inp = el(`<input type="file" accept="image/*"${multi ? ' multiple' : ''} hidden>`); document.body.appendChild(inp);
    inp.addEventListener('change', () => { const fs = [...inp.files]; inp.remove(); res(fs); }, { once: true });
    inp.addEventListener('cancel', () => { inp.remove(); res([]); }, { once: true });
    inp.click(); setTimeout(() => { if (inp.isConnected && !inp.files.length) { inp.remove(); res([]); } }, 120000);
  });
  async function keep(file) {
    if (!file || !/^image\//.test(file.type || '')) return null;
    try { const k = await Scrap.keepImage(file); return { b: k.bid, w: k.r.w, h: k.r.h }; } catch (e) { return null; }
  }

  /* ---------- 판의 위젯(표지) ---------- */
  const stSum = (ns, T) => (T && T.st ? [2, 1, 0, 3].map(i => [i, stL(T)[i][1]]) : [[1, '진행'], [0, '예정'], [3, '미룸'], [2, '완료']]).filter(([i]) => ns[i]).map(([i, n]) => `${n} ${fmt(ns[i])}`).join(' · ');
  const subText = w => { const T = tplOf(w); if (w && w.n && T.ix === 'state' && !T.st && Array.isArray(w.ns)) return stSum(w.ns); return w && w.n ? `${T.ent} ${fmt(w.n)}${w.m ? ` · ${T.it} ${fmt(w.m)}` : ''}` : '빈 책'; };
  const countText = w => (w && w.n ? `${fmt(w.n)}` : '');
  const rowHtml = (c, T) => { if (T.ix === 'state') return T.st ? sRow(c, T) : qRow(c, T); return `<li data-e="${esc(c.id)}" title="누르면 이 ${T.ent}부터 펼쳐요">${c.p ? `<i class="pf">${picHtml(c.p)}</i>` : ''}<b>${esc(c.h || `이름 없는 ${T.ent}`)}</b><span>${esc(c.l || '')}</span>${c.s && c.s !== 'ing' ? `<em class="s-${c.s}">${c.s === 'done' ? '완료' : '미룸'}</em>` : ''}</li>`; };
  const qRow = (c, T) => { const s = ST.some(x => x[0] === c.s) ? c.s : 'ing', du = BView.dd(When.parse(c.d) ? c.d : '', s === 'done'); return `<li class="q s-${s}" data-e="${esc(c.id)}" title="${s === 'plan' ? '누르면 예정 쪽의 이 줄로' : `누르면 이 ${T.ent}${eulOf(T.ent)} 펼쳐요`}">${BView.sIc(s)}${c.p ? `<i class="pf">${picHtml(c.p)}</i>` : ''}<b>${esc(c.h || `이름 없는 ${T.ent}`)}</b><span>${esc(c.l || '')}</span>${s === 'done' || s === 'hold' ? `<em class="s-${s}">${s === 'done' ? '완료' : '미룸'}</em>` : du ? `<i class="qs-due ${du.cls}">${esc(du.txt)}</i>` : ''}</li>`; };
  const sRow = (c, T) => { const s = ST.some(x => x[0] === c.s) ? c.s : 'ing'; return `<li class="q bv-sd s-${s}" data-e="${esc(c.id)}" title="${s === 'plan' ? `누르면 ‘${BView.planName(T)}’의 이 줄로` : `누르면 이 ${T.ent}${eulOf(T.ent)} 펼쳐요`}">${BView.sIc(s)}${c.p ? `<i class="pf">${picHtml(c.p)}</i>` : ''}<b>${esc(c.h || `이름 없는 ${T.ent}`)}</b><span>${esc(c.l || '')}</span>${+c.i >= 1 && +c.i <= 3 ? BView.dots(+c.i) : ''}</li>`; };
  function fill(e, w) {
    const b = $(':scope > .wbw-b', e) || $('.wbw-b', e); if (!b) return;
    b.classList.add('bk-b');
    b.innerHTML = `<div class="bk-cov" role="button" tabindex="0" title="누르면 책이 펼쳐져요 — Shift+누르면 목록부터"><div class="bk-ch"><span class="bk-chip"></span><i class="bk-cn"></i></div><div class="bk-cix" aria-hidden="true"></div><ul class="bk-rows" role="list"></ul><p class="bk-c0"></p></div><div class="bk-cf"><label class="bk-dump" hidden>${ic('edit')}<input type="text" maxlength="400" placeholder="떠오른 것 — 쓰고 Enter" aria-label="바로 적기" enterkeyhint="next" autocomplete="off"></label><button type="button" class="bk-new" title="새로 하나 쓰기">${ic('plus')}<span></span></button></div>`;
    if (!b._bw) { b._bw = 1;
      b.addEventListener('click', ev => {
        if (ev.button || (typeof Canvas !== 'undefined' && Canvas.V.drag)) return; const id = e.dataset.wb; if (!id) return;
        if (ev.target.closest('.bk-dump')) return; if (ev.target.closest('.bk-new')) { ev.stopPropagation(); open(id, { add: true }); return; }
        const li = ev.target.closest('.bk-rows li[data-e]'); open(id, Object.assign(li ? { ent: li.dataset.e } : {}, ev.shiftKey ? { view: 'list' } : {}));   // v9.17 Shift+누르기 = 목록부터
      });
      b.addEventListener('keydown', ev => { if (ev.target.matches('.bk-dump input')) { ev.stopPropagation(); if (ev.key === 'Escape') ev.target.blur(); if (ev.key !== 'Enter' || ev.isComposing || ev.keyCode === 229) return; ev.preventDefault(); const v = ev.target.value; ev.target.value = ''; dump(e.dataset.wb, v); return; }
        if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList.contains('bk-cov')) { ev.preventDefault(); open(e.dataset.wb, ev.shiftKey ? { view: 'list' } : {}); } });
      b.addEventListener('mousedown', ev => { if (ev.shiftKey && ev.target.closest('.bk-cov')) ev.preventDefault(); });   // Shift+누르기가 글을 긁지 않게
    }
    b._bsig = ''; paint(e, w);
  }
  // v9.15 표지에서 바로 적기 — 책을 펴지 않고 예정에 한 줄(여러 줄을 붙여넣으면 줄마다)
  async function dump(id, text) {
    if (!isBook(S.items[id]) || !one(text)) return; await renew(id); const b = await load(id); if (!b) return; const T = tplB(b), W = BView.plW(T), E = BView.lines(text).map(x => BView.fresh(x, T)); if (!E.length) return; b.ents.push(...E); await flush(id);
    const x1 = E[0], du1 = BView.dd(BView.dueOf(x1), false), ex = [...BView.tgOf(x1).slice(0, 2).map(t => '#' + t), du1 ? du1.txt : ''].filter(Boolean).join(' · ');
    U.toast(E.length > 1 ? W.many.replace('#', fmt(E.length)) : `${W.one} — ‘${x1.h.slice(0, 18)}${x1.h.length > 18 ? '…' : ''}’${ex ? ` · ${ex}` : ''}`, 3200, [{ label: T.st ? `${T.ent} 보기` : '예정 보기', fn: () => open(id, { view: 'plan' }) }, { label: '되돌리기', fn: () => { const bb = cache.get(id), ids = new Set(E.map(x => x.id)); if (!bb) return; bb.ents = bb.ents.filter(x => !ids.has(x.id)); flush(id); if (V && V.wid === id) paintAll(); } }]);
  }
  function paint(e, w) {
    const b = $(':scope > .wbw-b', e) || $('.wbw-b', e); if (!b || !w) return; if (!$('.bk-cov', b)) { fill(e, w); return; }
    const T = tplOf(w), q = T.ix === 'state' && !T.st, cv0 = Array.isArray(w.cv) ? w.cv : [], cv = q ? coverSort(cv0) : cv0;   // 퀘스트는 날이 가면 차례가 바뀌므로 그릴 때마다 다시 — 구상 노트는 적어 둔 차례 그대로
    const sig = JSON.stringify([w.tpl, w.n || 0, w.m || 0, cv, w.nm || 0, w.ns || 0, q ? today() : 0]); if (b._bsig === sig) return; b._bsig = sig;
    b.dataset.tpl = TPL[w.tpl] ? w.tpl : 'free';
    $('.bk-chip', b).textContent = T.n; $('.bk-cn', b).textContent = w.n ? subText(w) : '';
    const ix = $('.bk-cix', b); ix.hidden = T.ix !== 'abc' || !cv.length;
    if (!ix.hidden) { const has = new Set(cv.map(c => choOf(c.h))); ix.innerHTML = TABS.slice(0, 14).map(c => `<i class="${has.has(c) ? 'on' : ''}">${c}</i>`).join(''); }
    $('.bk-rows', b).innerHTML = cv.map(c => rowHtml(c, T)).join('') + ((w.n || 0) > cv.length ? `<li class="more">… ${T.ent} ${fmt(w.n - cv.length)} 더</li>` : '');
    const c0 = $('.bk-c0', b); c0.hidden = cv.length > 0; c0.innerHTML = `${ic('bookw')}<b>빈 책</b><span>눌러서 첫 ${T.ent}${eulOf(T.ent)} 써요</span>`;
    $('.bk-new span', b).textContent = T.ent; $('.bk-dump', b).hidden = !planOn(T);
    hydrate(b);
  }
  const mini = (w, n = 3) => { const T = tplOf(w), cv = (L => (T.ix === 'state' && !T.st ? coverSort(L) : L))(w && Array.isArray(w.cv) ? w.cv : []).slice(0, n); return cv.length ? `<ul class="bk-mini">${cv.map(c => `<li><b>${esc(c.h || `이름 없는 ${T.ent}`)}</b>${c.l ? `<span>${esc(c.l)}</span>` : ''}${c.d && T.ix === 'state' && c.s !== 'done' && When.parse(c.d) ? (d => `<i class="qs-due ${d.cls}">${esc(d.txt)}</i>`)(BView.dd(c.d)) : ''}</li>`).join('')}${(w.n || 0) > n ? `<li class="more">… ${fmt(w.n - n)} 더</li>` : ''}</ul>` : '<p class="mb-mini0">빈 책 — 두 번 눌러 펼치기</p>'; };
  function create(zoneId, tpl, o = {}) {
    const z = S.zones[zoneId], T = TPL[tpl]; if (!z || !T) return null;
    if (typeof Canvas !== 'undefined' && Canvas.view() === 'all') Canvas.setView(UI.view0 === 'stream' ? 'stream' : 'tab');
    const id = U.uid('w'), p = o.pos || Canvas.freeSpot(zoneId, W0, H0), now = Date.now();
    const same = books().filter(w => w.tpl === tpl).length;
    const doc = { kind: 'book', zone: zoneId, x: p.x, y: p.y, w: W0, h: H0, z: M.topZ(zoneId) + 1, hidden: false, name: String(o.name || `${T.n}${same ? ' ' + (same + 1) : ''}`).slice(0, 80), tpl, n: 0, m: 0, cv: [], createdAt: now, by: Store.uid || null };
    if (o.sk) doc.sk = o.sk;
    if (typeof Story !== 'undefined' && !o.pos) Story.onPlace(doc, zoneId);
    cache.set(id, norm(Object.assign({ tpl, ents: o.ents || [] }, o.frame || {}), tpl)); seenAt.set(id, now);   // frame = 손본 칸을 그대로(틀 메뉴의 ‘이 틀 그대로 빈 책 하나 더’)
    if (o.put) o.put('items', id, doc); else tx(o.label || `${T.n} 책을 만들었어요`, put => put('items', id, doc), { quiet: true });
    setTimeout(() => flush(id), 60);
    if (o.open !== false) requestAnimationFrame(() => { if (typeof Canvas !== 'undefined') Canvas.select(id, false); open(id, o.ents && o.ents.length ? {} : planOn(T) ? { view: 'plan', focus: true } : { add: true }); });
    return id;
  }
  // 틀 고르기 — 틀마다 작은 책 그림(두 쪽의 짜임) + 이럴 때
  const miniOf = k => `<span class="bk-mn t-${k}" aria-hidden="true"><i class="pg l">${{ dict: '<b class="h"></b><u></u><u class="s"></u><em><s></s><s></s><s></s><s></s></em>', people: '<span class="tp"><b class="face"></b><span><b class="h"></b><u class="s"></u></span></span><em class="tb"><s></s><s></s><s></s></em><q></q>', mag: '<b class="h w"></b><b class="h s"></b><u></u><em class="c2"><s></s><s></s></em><q></q>', quest: '<b class="ban"></b><b class="h"></b><em class="ck"><s class="on"></s><s class="on"></s><s></s></em><em class="hf"><s class="g"></s><s class="r"></s></em>', idea: '<b class="h w"></b><b class="h s"></b><u></u><u class="s"></u><em class="ck"><s></s><s></s></em>', free: '<b class="h"></b><u class="d"></u><u class="d"></u>' }[k]}</i><i class="pg r"><b class="pl"></b><u></u><u class="s"></u></i></span>`;
  function pickTpl(o = {}) {
    return U.dialog({ title: o.title || '어떤 책으로 할까요', text: o.text || '사전에서 보던 그 책 화면이에요. 틀은 쪽의 짜임이고, 나중에 [틀 바꾸기]로 바꿔도 적어 둔 글은 그대로예요.', wide: true, cls: 'bk-pick', cancel: false, ok: '닫기',
      body: `<div class="bk-tps" role="list">${ORDER.map(k => `<button type="button" class="bk-tp" role="listitem" data-t="${k}">${miniOf(k)}<b>${esc(TPL[k].n)}</b><em>${esc(TPL[k].one)}</em></button>`).join('')}</div>${o.sample === false ? '' : `<div class="bk-tpf"><button type="button" class="bk-smpb">${ic('layers')}<span>틀 여섯 가지를 견본으로 한 번에 보기</span></button><i>예시로 채운 책 여섯 권을 ‘견본’ 소분류에 놓아요 — 다 보면 한 번에 치워요</i></div>`}`,
      onMount: (d, done) => { d.addEventListener('click', ev => { const b = ev.target.closest('.bk-tp'); if (b) { done({ tpl: b.dataset.t }); return; } if (ev.target.closest('.bk-smpb')) done({ sample: true }); }); const f = $('.bk-tp', d); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30); } }).then(v => (v && typeof v === 'object' ? v : null));
  }
  async function add(zoneId, pos) {
    const z = S.zones[zoneId]; if (!z) { U.toast('놓을 구역이 없어요 — 구역을 먼저 만들어 주세요', 3000); return null; }
    const v = await pickTpl(); if (!v) return null;
    if (v.sample) { sample(); return null; }
    return create(zoneId, v.tpl, pos ? { pos } : {});
  }

  /* ---------- 책 창 ---------- */
  let V = null;   // { root, wid, body, eid, iid, star, ed, t }
  let BK = null, pill = null;
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
  const fadeY = e => { if (!e) return; const max = e.scrollHeight - e.clientHeight, a = e.scrollTop; e.classList.toggle('sf-s', max > 2 && a > 2); e.classList.toggle('sf-e', max > 2 && a < max - 2); };
  function cur() {
    const b = V.body, T = tplB(b), O = order(b, V.star);   // 돌려주는 T는 그 펼침의 것(v9.16 이 쪽만의 그림 자리)
    if (V.vw) { const e = O.find(x => x.id === V.eid) || null; return { b, T: pageT(b, T, e, null), O, e, ei: O.indexOf(e), it: null, ii: -1 }; }   // v9.15 모아 보는 쪽 — 고른 것이 없을 수 있음
    let ei = O.findIndex(e => e.id === V.eid); if (ei < 0) ei = 0; const e = O[ei] || null; V.eid = e ? e.id : null;
    let ii = e ? e.its.findIndex(i => i.id === V.iid) : -1; if (e && ii < 0) ii = 0; const it = e ? e.its[ii] || null : null; V.iid = it ? it.id : null;
    return { b, T: pageT(b, T, e, it), O, e, ei: e ? ei : -1, it, ii: it ? ii : -1 };
  }
  const touch = () => { if (V) saveSoon(V.wid); };

  // 칸 — 구역 제목(언제든 눌러서 바로 고침) · [이 쪽만](편집 · 틀 손보기)
  const TIP = on => (on ? '구역 제목(이 쪽만) — 누르면 바로 고쳐요' : '구역 제목 — 누르면 바로 고쳐요(이 책의 모든 쪽에)'), CEP = 'contenteditable="plaintext-only" spellcheck="false" role="textbox"';
  const edOn = o => V.ed && (V.eds === 'me' || !own(o));   // 이 쪽에 손보기 단추가 보이나 — ‘모든 쪽’을 고칠 때 따로 짠 쪽은 책의 틀이 아니므로 빠짐
  const PILL = (c, a, t, tip, on) => `<button type="button" class="bk-only ${c}${on ? ' on' : ''}" ${a}${on == null ? '' : ` aria-pressed="${on}"`} tabindex="${V.zm ? 0 : -1}" title="${tip}">${t}</button>`;
  const pills = (d, o) => { const h = pills0(d, o); return h ? `<span class="bk-pl">${h}</span>` : ''; };
  const fitPl = cap => { const p = cap && $('.bk-pl', cap); if (!p || !p.lastElementChild) return; p.classList.remove('up'); if (p.lastElementChild.getBoundingClientRect().right > cap.closest('.dx-pg').getBoundingClientRect().right - 8) p.classList.add('up'); };   // 알약이 쪽 밖으로 나가면 제목 위로
  const pills0 = (d, o) => { const on = onlyOn(d, o); if (own(o)) return V.ed || V.zm ? '' : PILL('re', 'data-re', '이 쪽만의 짜임', '이 쪽은 책의 틀과 따로예요 — 누르면 고치기 · 책 전체에 · 책의 틀로 되돌리기', true); if (V.ed && (V.eds === 'me' || !on)) return '';
    return PILL('', 'data-only', '이 쪽만', on ? '이 쪽만의 제목이에요 — 누르면 책의 제목으로 돌아가요' : '이 쪽의 제목만 다르게 — 다른 쪽은 그대로예요', on) + (on ? PILL('al', 'data-tall', '모든 쪽에', '이 제목을 책의 모든 쪽에') : '') + (V.ed || V.zm ? '' : PILL('re', 'data-re', '쪽 새로 짜기', '이 쪽을 통째로 새로 — 구역을 더하고 빼고 옮겨도 다른 쪽은 그대로예요')); };
  const capHtml = (d, o, tag = 'h6', cls = 'dx-cap') => { const on = onlyOn(d, o) || !!own(o); return `<${tag} class="${cls}"><span class="cn" data-fn="${esc(d.id)}" ${CEP} tabindex="-1" data-ph="제목 없음" aria-label="구역 제목" title="${TIP(on)}">${esc(fnm(d, o))}</span>${pills(d, o)}${edOn(o) ? `<span class="bk-ftl"><button type="button" data-fa="up" title="위로" aria-label="위로">${ic('up')}</button><button type="button" data-fa="down" title="아래로" aria-label="아래로">${ic('down')}</button><button type="button" data-fa="del" title="이 칸 빼기 — 적어 둔 글은 남아 있어요" aria-label="칸 빼기">${ic('x')}</button></span>` : ''}</${tag}>`; };
  // 칸의 흐린 글 — 제목이나 부르는 이름을 바꾼 칸에서는 틀에 박힌 말(‘이 사람을 한 문장으로’)이 맞지 않으므로 두루 맞는 말로
  const phOf = (d, o) => { const b = V.body, S = o && Array.isArray(o.its) ? 'L' : 'R', t0 = (TPL[b.tpl] || TPL.free)[S].find(x => x.id === d.id), nm = b.nm || {}, moved = !!t0 && (fnm(d, o) !== t0.n || !!(S === 'L' ? nm.ent : nm.it)); if (d.k === 'check') return moved || !d.ph ? '쓰고 Enter' : d.ph; return moved && d.ph ? '여기에 써요' : d.ph || ''; };
  const nmSpan = (k, v, tip) => `<span class="nm" data-nm="${k}" ${CEP} tabindex="-1" aria-label="부르는 이름" title="${tip}">${esc(v)}</span>`;
  const ckRow = c => `<li data-c="${esc(c.id)}" class="${c.d ? 'on' : ''}"><button type="button" class="b" role="checkbox" aria-checked="${c.d ? 'true' : 'false'}" aria-label="다 했어요"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.4 8.4l3 3 6.2-6.6"/></svg></button><input class="t" value="${esc(c.t || '')}" maxlength="200" aria-label="할 일"><button type="button" class="x" aria-label="줄 빼기" title="줄 빼기">${ic('x')}</button></li>`;
  const tbRow = (k, v, ph) => `<div class="bk-tr"><input class="k" value="${esc(k || '')}" maxlength="24" placeholder="이름" aria-label="이름"><input class="v" value="${esc(v || '')}" maxlength="200" placeholder="${esc(ph || '')}" aria-label="${esc(k || '값')}"><button type="button" class="x" aria-label="줄 빼기" title="줄 빼기">${ic('x')}</button></div>`;
  function fieldHtml(d, o) {
    const v = o.f[d.id], id = esc(d.id), ph = esc(phOf(d, o)), nm = esc(lbOf(d, o)), nt = fnm(d, o) ? '' : ' no-t';
    if (d.k === 'lead') return `<div class="bk-fd k-lead${nt}" data-f="${id}">${capHtml(d, o)}<textarea class="dx-df" data-v rows="1" maxlength="400" placeholder="${ph}" aria-label="${nm}">${esc(v || '')}</textarea></div>`;
    if (d.k === 'quote') return `<div class="bk-fd k-quote${nt}" data-f="${id}">${capHtml(d, o)}<div class="bk-q"><textarea class="bk-qt" data-v rows="1" maxlength="300" placeholder="${ph}" aria-label="${nm}">${esc(v || '')}</textarea></div></div>`;
    if (d.k === 'side') return `<aside class="bk-fd k-side${nt}" data-f="${id}">${capHtml(d, o, 'h6', 'bk-sh')}<textarea class="dx-u" data-v rows="2" placeholder="${ph}" aria-label="${nm}">${esc(v || '')}</textarea></aside>`;
    if (d.k === 'table') { const rows = Array.isArray(v) && v.length ? v.map(r => (Array.isArray(r) ? { k: r[0], v: r[1] } : r || {})) : (d.rows || ['']).map(k => ({ k, v: '' })); return `<div class="bk-fd k-table${nt}" data-f="${id}">${capHtml(d, o)}<div class="bk-tb${d.hz ? ' hz' : ''}">${rows.map(r => tbRow(r.k, r.v)).join('')}</div><button type="button" class="bk-tradd">${ic('plus')}<span>줄</span></button></div>`; }
    if (d.k === 'check') { const L = Array.isArray(v) ? v.filter(c => c && c.id) : [], dn = L.filter(c => c.d).length; return `<div class="bk-fd k-check${nt}" data-f="${id}">${capHtml(d, o)}<i class="bk-ckn">${L.length ? `${dn} / ${L.length}` : ''}</i><div class="bk-ckbar"${L.length ? '' : ' hidden'}><i style="width:${L.length ? Math.round(dn / L.length * 100) : 0}%"></i></div><ul class="bk-ck">${L.map(ckRow).join('')}</ul><input class="bk-cknew" maxlength="200" placeholder="${ph}" aria-label="새 할 일"></div>`; }
    if (d.cols === 2) return `<div class="bk-fd k-text c2${nt}" data-f="${id}">${capHtml(d, o)}<div class="dx-y bk-ce" data-v contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-multiline="true" aria-label="${nm}" data-ph="${ph}">${esc(v || '')}</div></div>`;
    return `<div class="bk-fd k-text${nt}${d.tone ? ' tone-' + esc(d.tone) : ''}" data-f="${id}">${capHtml(d, o)}<textarea class="dx-y" data-v rows="2" placeholder="${ph}" aria-label="${nm}">${esc(v || '')}</textarea></div>`;
  }
  // 칸들 — 글 다음의 곁글은 나란히(.dx-cols) · 반 칸 둘은 한 줄에(.bk-half)
  function fieldsHtml(defs, o, skip) {
    let out = ''; const L = defs.filter(d => !(skip || []).includes(d));
    for (let i = 0; i < L.length; i++) {
      const d = L[i], nx = L[i + 1];
      if (d.k === 'text' && !d.cols && !d.half && nx && nx.k === 'side') { out += `<div class="dx-cols bk-pair">${fieldHtml(d, o)}${fieldHtml(nx, o)}</div>`; i++; }
      else if (d.half && nx && nx.half) { out += `<div class="bk-half">${fieldHtml(d, o)}${fieldHtml(nx, o)}</div>`; i++; }
      else out += fieldHtml(d, o);
    }
    return out;
  }
  // v9.16 칸 더하기 — 갈래를 그림으로 늘어놓음(메뉴를 열지 않고 바로). 아래 줄 = 이 쪽에서 뺀 칸 · 책의 틀에 있는데 이 쪽에 없는 칸
  const KG = { lead: '<path d="M3 7h16" stroke-width="2.6"/><path d="M3 12.2h9" stroke-width="2.6"/>', text: '<path d="M3 4.5h16M3 9h16M3 13.5h10"/>', side: '<path d="M4 3v12" stroke-width="2"/><path d="M8 5.5h11M8 9.5h11M8 13.5h7"/>', quote: '<path d="M5 9.5c0-3 1.2-4.8 3.4-5.6M10.6 9.5c0-3 1.2-4.8 3.4-5.6" stroke-width="1.8"/><circle cx="6.6" cy="10.4" r="1.9" fill="currentColor" stroke="none"/><circle cx="12.2" cy="10.4" r="1.9" fill="currentColor" stroke="none"/>', table: '<path d="M3 3.8h16M3 9h16M3 14.2h16M9 3.8v10.4"/>', check: '<rect x="3" y="3" width="4.6" height="4.6" rx="1.2"/><rect x="3" y="10.4" width="4.6" height="4.6" rx="1.2"/><path d="M11 5.3h8M11 12.7h6"/>', pic: '<rect x="3" y="3" width="16" height="12" rx="1.6"/><path d="M4 13l4.6-4.6 3.4 3.2 2.6-2.4 4 3.8"/><circle cx="14.6" cy="6.4" r="1.2"/>' };
  const KH = { lead: '큰 글씨 한두 줄', text: '길게 쓰는 글', side: '옆 선의 작은 글', quote: '따옴표가 붙은 문장', table: '이름 – 값', check: '네모 · 진행 막대' }, kg = k => `<svg viewBox="0 0 22 18" aria-hidden="true">${KG[k]}</svg>`;
  const backs = (side, o) => { const b = V.body, me = V.eds === 'me', F = me ? defs(b, side, o) : b[side], has = new Set(F.map(d => d.id)), out = [], put = L => (L || []).forEach(d => { if (d && !has.has(d.id)) { has.add(d.id); out.push(d); } }); if (me && own(o)) { put(o.fr.X); put(b[side]); } put((b.X || []).filter(x => x.side === side)); return out; };   // v9.16.2 책에서 뺀 칸도 이 쪽에만 다시 넣을 수 있게
  function addfHtml(k, o) {
    if (!edOn(o)) return ''; const side = k === 'r' ? 'R' : 'L', b = V.body, T0 = tplB(b), me = V.eds === 'me', pic = me ? picAt(b, T0, side, o) : (b.fp && b.fp[side] != null ? b.fp[side] : side === 'L' ? T0.cover || '' : 'plate'), B = backs(side, o);
    return `<div class="bk-pal" data-side="${k}" role="group" aria-label="칸 더하기"><div class="r"><i>＋ 칸</i>${Object.keys(KINDS).map(x => `<button type="button" data-ak="${x}" title="${KINDS[x]} — ${KH[x]}">${kg(x)}<span>${KINDS[x]}</span></button>`).join('')}${pic ? '' : `<button type="button" data-ak="pic" title="그림 자리">${kg('pic')}<span>${side === 'R' ? '그림' : T0.cover === 'face' ? T0.face || '얼굴' : '배너 그림'}</span></button>`}</div>${B.length ? `<div class="r"><i>뺀 칸</i>${B.map(d => `<button type="button" class="bk" data-ax="${esc(d.id)}" title="${KINDS[d.k]} — 적어 둔 글과 함께 다시 넣기">${ic('restore')}<span>${esc(fnm(d, o) || KINDS[d.k])}</span></button>`).join('')}</div>` : ''}</div>`;
  }
  // 쪽 머리 아래의 띠 — ‘이 쪽만’을 고르고 손볼 때만: 어디서 시작할지 · 책 전체에 · 되돌리기
  function ownBar(side, o) {
    if (!V.ed || !o) return ''; const f = own(o), B = (a, t, tip) => `<button type="button" data-oa="${a}" title="${tip}">${t}</button>`;
    if (V.eds !== 'me') return f ? `<div class="bk-own off" data-side="${side}"><b>이 쪽은 따로 짠 쪽이라 책의 틀을 따르지 않아요</b>${B('me', '이 쪽만 고치기', '고치는 범위를 ‘이 쪽만’으로')}</div>` : '';
    return `<div class="bk-own${f ? ' on' : ''}" data-side="${side}"><b>${f ? '이 쪽만의 짜임' : '지금은 책의 틀 그대로'}</b>${B('blank', '빈 쪽에서 새로', '칸을 모두 걷고 처음부터 — 적어 둔 글은 지워지지 않아요')}${B('tpl', '다른 틀에서', '다른 틀의 쪽 짜임을 가져와요')}${f ? `<i></i>${B('all', '책 전체에', '이 짜임을 이 책의 모든 쪽에')}${B('off', '책의 틀로', '이 쪽을 다시 책의 틀대로')}` : ''}</div>`;
  }
  const ownTag = o => (own(o) && !V.ed ? `<button type="button" class="bk-ownt" data-re title="이 쪽은 책의 틀과 따로예요 — 누르면 고치기 · 책 전체에 · 책의 틀로 되돌리기">이 쪽만의 짜임</button>` : '');
  const srcText = (it, long) => (it.src && it.src.n ? `${it.src.n}에서 담음` : it.im && it.im.g ? (long ? '견본 색 칸 — 그림을 끌어 놓거나 눌러서 바꿔요' : '견본') : '직접 씀');
  const itLine = it => one(it.t) || one(Object.values(it.f).find(v => typeof v === 'string' && v.trim()) || '').slice(0, 60) || '(한 줄 없음)';
  const PX = `<button type="button" class="bk-px" data-fa="pic" title="그림 자리 빼기 — 넣어 둔 그림은 남아 있어요" aria-label="그림 자리 빼기">${ic('x')}</button>`;   // v9.16 그림 자리도 칸처럼 뺐다가 다시 넣을 수 있게
  const coverHtml = (e, kind, face = '얼굴') => `<div class="bk-cvw ${kind}"><button type="button" class="bk-cv ${kind}${e.c ? '' : ' none'}" data-cv title="${e.c ? '누르면 크게 · 바꾸기 · 빼기' : kind === 'face' ? `${face === '얼굴' ? '얼굴 그림' : face} 넣기 — 눌러서 고르거나 끌어 놓기` : '배너 그림 넣기 — 눌러서 고르거나 끌어 놓기'}">${e.c ? picHtml(e.c) : `${ic('image')}<span>${kind === 'face' ? face : '배너 그림'}</span>`}</button>${edOn(e) ? PX : ''}</div>`;

  function paintBar() {
    const r = V.root, w = S.items[V.wid] || {}, b = V.body, T = tplB(b);
    const nm = $('.bk-name', r); if (document.activeElement !== nm) nm.textContent = w.name || T.n;
    $('.bk-tplb span', r).textContent = T.n + ' 틀';
    $('.dx-sub', r).textContent = b.ents.length && T.ix === 'state' ? stSum(ST.map(s => b.ents.filter(e => stOf(e) === s[0]).length), T) : (n => (n ? `${T.ent} ${fmt(n)} · ${T.it} ${fmt(b.ents.reduce((k, e) => k + e.its.length, 0))}` : ''))(b.ents.filter(e => !loose(e, T)).length);
    $('.bk-add span', r).textContent = T.ent; $('.bk-add', r).title = `새 ${T.ent} — 이 책에 하나 더`;
    const st = $('.bk-star', r); st.classList.toggle('on', !!V.star); st.setAttribute('aria-pressed', String(!!V.star));
    const ed = $('.bk-edit', r); ed.classList.toggle('on', !!V.ed); ed.setAttribute('aria-pressed', String(!!V.ed));
    const zed = $('.bk-zed', r); zed.classList.toggle('on', !!V.zm); zed.setAttribute('aria-pressed', String(!!V.zm)); $('.bk-zbar', r).hidden = !V.zm; $('.bk-zundo', r).disabled = !V.hist.length; Zine.paperOn($('.dx-book', r), b);
    const dx = $('.dx', r); dx.className = `dx bk bkz bk-t-${b.tpl}${V.ed ? ' bk-ed' : ''}${V.zm ? ' bk-zm' : ''}${V.vw ? ' bv-on' : ''}`; dx.setAttribute('aria-label', `${w.name || T.n} — ${T.n} 틀의 책`);
    $('.bk-edbar', r).hidden = !V.ed; if (V.ed) { const me = V.eds === 'me'; $('.bk-edbar span', r).textContent = me ? '이 쪽만 바뀌어요 — 다른 쪽은 그대로예요' : `틀 손보기 — 이 책의 모든 ${T.ent}에 똑같이 적용돼요`; $$('.bk-eds button', r).forEach(x => { const on = (x.dataset.eds === 'me') === me; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); }); $('.bk-nms', r).hidden = me; $$('.bk-nms .nm', r).forEach(x => { if (x !== document.activeElement) x.textContent = T[x.dataset.nm]; }); }   // v9.13 긴 설명은 지움(쓰는 법은 톱니 › 안내 · 단추에 손을 올리면 한 줄)
  }
  const stRadio = (e, T) => `<div class="bk-st" role="radiogroup" aria-label="상태">${stL(T).map(s => `<button type="button" role="radio" data-s="${s[0]}" aria-checked="${stOf(e) === s[0] ? 'true' : 'false'}" class="${stOf(e) === s[0] ? 'on' : ''}">${s[1]}</button>`).join('')}</div>`;
  const stateHtml = e => { const T = tplB(V.body); return T.ix === 'state' ? stRadio(e, T) + BView.strip(e) : ''; };   // 상태 + 기한 · 우선도 · 중요도 · 태그(구상 노트는 끌림 · 태그) — 상태가 없는 틀은 빈 글
  function paintL(c) {
    const { b, T, e, ei } = c, L = $('.dx-pg.l', V.root), w = S.items[V.wid] || {}, name = w.name || T.n;
    L.dataset.e = e ? e.id : ''; L.classList.toggle('noed', !!(V.ed && e && !edOn(e)));   // noed = 틀 손보기 중이지만 여기서는 고치지 않는 쪽(따로 짠 쪽을 ‘모든 쪽’에서 볼 때)
    if (!e) {
      L.innerHTML = `<div class="dx-rh"><span>${esc(name)}</span><i></i></div><div class="dx-none bk-none">${ic('bookw')}<b>${V.star ? `별표한 ${T.ent}${iga(T.ent)} 없어요` : `아직 빈 책이에요`}</b><span>${V.star ? '위의 [별표한 것만]을 풀면 전부 보여요' : esc(T.one)}</span>${V.star ? '' : `<button type="button" class="ibtn primary bk-add2">${ic('plus')}<span>첫 ${T.ent} 쓰기</span></button><button type="button" class="ibtn bk-fillsmp" title="이 틀을 어떻게 쓰는지 보여 주는 예시를 넣어요 — 지우고 쓰면 돼요">${ic('layers')}<span>견본 내용으로 채워 보기</span></button>`}</div>`;
      return;
    }
    const rhR = T.ix === 'abc' ? (one(e.h) ? (choOf(e.h) === 'A' ? 'A–Z · 숫자' : choOf(e.h)) : '') : T.ix === 'state' ? stName(e) : `No. ${ei + 1}`;
    const D = defs(b, 'L', e), lead = T.cover === 'face' ? D.find(f => f.k === 'lead') : null, tbl = T.cover === 'face' ? D.find(f => f.k === 'table') : null;   // 얼굴 옆 자리 — 한 줄 소개 · 첫 표
    const hw = `<div class="dx-hw"><h1 class="dx-h1" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="${esc(T.ent)} 이름 — 누르면 바로 고쳐요" data-ph="${esc(T.hph)}">${esc(e.h || '')}</h1><span class="bk-kick" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="갈래 — 누르면 바로 고쳐요" title="갈래 — 누르면 바로 고쳐요" data-ph="${esc(T.kick)}">${esc(e.k || '')}</span><em>${e.its.length ? `${T.it} ${fmt(e.its.length)}` : ''}</em><span class="bk-etl"><button type="button" class="bk-est${e.st ? ' on' : ''}" aria-pressed="${e.st ? 'true' : 'false'}" title="별표" aria-label="별표">${ic('star')}</button><button type="button" class="bk-emore" title="이 ${T.ent} — 차례 · 지우기" aria-label="더 보기">${ic('more')}</button></span></div>${T.ix === 'state' ? '' : BView.tagLine(e)}${BView.lgChip(e)}`;
    const state = T.ix === 'state' ? stateHtml(e) : '';
    const its = e.its, list = T.list === 'strip' ? ''
      : `<h6 class="dx-cap bk-lcap">${nmSpan('it', T.it, '오른쪽 쪽을 부르는 이름 — 누르면 바로 고쳐요(이 책 전체에)')}<em>${its.length ? '누르면 오른쪽에 펼쳐져요' : `그림 · 글 한 장씩 — 이 ${T.ent}에 딸려요`}</em></h6><ol class="dx-ol${its.length > 3 ? '' : ' one'}">${its.map((it, i) => `<li><button type="button" data-i="${i}" class="${i === c.ii ? 'on' : ''}"${i === c.ii ? ' aria-current="true"' : ''}><b>${num(i)}</b><span>${esc(itLine(it))} <cite>¶ ${T.list === 'log' && it.at ? esc(dayText(it.at)) + ' · ' : ''}${esc(srcText(it))}</cite></span></button></li>`).join('')}</ol><button type="button" class="bk-addit" title="${T.it} 더하기 — 그림을 붙여넣거나 끌어 놓아도 돼요">${ic('plus')}<span>${T.it}</span></button>`;
    if (V.zm || Array.isArray(e.z)) {   // v9.11 조각으로 짠 쪽(또는 편집 중) — 같은 재료를 조각 줄대로
      V.zc = c; V.zskip = [lead, tbl].filter(Boolean); V.zp.L = { cover: T.cover === 'banner' ? coverHtml(e, 'banner') : '', top: T.cover === 'face' ? `<div class="bk-top">${coverHtml(e, 'face', T.face || '얼굴')}<div class="bk-tt">${hw}${lead ? fieldHtml(lead, e) : ''}${tbl ? fieldHtml(tbl, e) : ''}</div></div>` : hw, state, list };
      L.innerHTML = `<div class="dx-rh"><span>${esc(name)}</span><i>${ownTag(e)}${esc(rhR)}</i></div>${ownBar('L', e)}${Zine.flow(zLayout('L', c, false), 'L')}${addfHtml('l', e)}`;
      $$('textarea', L).forEach(grow); hydrate(L); fadeY(L); BView.touchy(); return;
    }
    L.innerHTML = `<div class="dx-rh"><span>${esc(name)}</span><i>${ownTag(e)}${esc(rhR)}</i></div>${ownBar('L', e)}
      ${T.cover === 'banner' ? coverHtml(e, 'banner') : ''}
      ${T.cover === 'face' ? `<div class="bk-top">${coverHtml(e, 'face', T.face || '얼굴')}<div class="bk-tt">${hw}${lead ? fieldHtml(lead, e) : ''}${tbl ? fieldHtml(tbl, e) : ''}</div></div>` : hw}
      ${state}${fieldsHtml(D, e, [lead, tbl])}${addfHtml('l', e)}
      ${list}`;
    $$('textarea', L).forEach(grow); hydrate(L); fadeY(L); BView.touchy();
  }
  const stripHtml = (e, ii, T) => `<div class="bk-strip" role="list" aria-label="이 ${T.ent}의 ${T.it}">${e.its.map((it, i) => `<button type="button" role="listitem" data-i="${i}" class="${i === ii ? 'on' : ''}" title="${esc(itLine(it))}"><i>${it.im ? picHtml(it.im) : ic('paper')}</i><b>${num(i)}</b></button>`).join('')}<button type="button" class="bk-addit sq" title="${T.it} 더하기 — 그림을 붙여넣거나 끌어 놓아도 돼요" aria-label="${T.it} 더하기">${ic('plus')}</button></div>`;
  function paintR(c) {
    const { b, T, e, it, ii } = c, R = $('.dx-pg.r', V.root); R.dataset.i = it ? it.id : ''; R.classList.toggle('noed', !!(V.ed && it && !edOn(it)));
    const rh = `<div class="dx-rh"><i>${nmSpan('it', T.it, '오른쪽 쪽을 부르는 이름 — 누르면 바로 고쳐요(이 책 전체에)')}${it ? ownTag(it) : ''}</i><span>${e && it ? `${esc(one(e.h) || T.ent)} ${num(ii)} / ${num(e.its.length - 1)}` : ''}</span></div>`;
    if (!e) { R.innerHTML = `${rh}<div class="dx-none">${ic('image')}<b>오른쪽은 ${T.it} 쪽이에요</b><span>${T.ent}${eulOf(T.ent)} 하나 쓰면, 거기에 딸린 그림과 글이 이 쪽에 한 장씩 펼쳐져요</span></div>`; return; }
    if (!it) { R.innerHTML = `${rh}<button type="button" class="bk-slot big" data-slot title="그림 넣기 — 눌러서 고르거나, 붙여넣기(Ctrl+V) · 끌어 놓기">${ic('image')}<b>첫 ${T.it}${eulOf(T.it)} 넣어요</b><span>그림을 붙여넣거나(Ctrl+V) 끌어 놓으면 ${T.it} 한 장이 돼요<br>장면 묶음에서 장을 고른 뒤 쟁반의 [책에 담기]로 가져와도 돼요</span></button><div class="bk-r0"><button type="button" class="ibtn bk-addit2">${ic('plus')}<span>그림 없이 글만</span></button></div>`; return; }
    const hasSrc = !!(it.src && it.src.w && S.items[it.src.w] && !S.items[it.src.w].trashed);
    const plate = `${it.im ? `<button type="button" class="dx-plate${it.im.g ? ' g' : ''}" data-plate title="${it.im.g ? '견본 색 칸 — 누르면 그림 고르기' : srcLive(it) ? '누르면 묶음의 그 장으로 — 원본을 크게 봐요(돌아오는 길이 남아요)' : '누르면 크게'}">${picHtml(it.im)}</button>` : `<button type="button" class="bk-slot" data-slot title="그림 넣기 — 눌러서 고르거나, 붙여넣기(Ctrl+V) · 끌어 놓기">${ic('image')}<b>그림 넣기</b><span>눌러서 고르기 · 붙여넣기(Ctrl+V) · 끌어 놓기 — 없어도 돼요</span></button>`}<div class="dx-cap2"><b>${esc(T.it)} ${num(ii)}</b><span>${esc(srcText(it, true))}</span>${hasSrc ? `<button type="button" class="dx-go" data-go title="담아 온 묶음의 그 장으로 — 원본으로 크게">${ic('out')}<span>묶음에서 열기</span></button>` : ''}${it.im ? `<button type="button" class="dx-go" data-pic title="그림 바꾸기 · 빼기">${ic('image')}<span>그림</span></button>` : ''}${edOn(it) ? PX : ''}</div>`;
    if (V.zm || Array.isArray(it.z)) {
      V.zc = c; V.zp.R = { plate: T.noPl ? '' : plate,
        strip: T.list === 'strip' ? stripHtml(e, ii, T) : '', t: `<textarea class="dx-t" data-t rows="1" maxlength="160" placeholder="${esc(T.tph)}" aria-label="한 줄">${esc(it.t || '')}</textarea>`,
        foot: `<div class="dx-ft"><button type="button" class="bk-itmore" title="이 ${T.it} — 차례 · 다른 ${T.ent}${ro(T.ent)} · 지우기">${ic('more')}<span>이 ${T.it}</span></button><span class="dx-sp"></span><button type="button" class="bk-itst${it.st ? ' on' : ''}" aria-pressed="${it.st ? 'true' : 'false'}" title="별표">${ic('star')}<span>별표</span></button></div>` };
      R.innerHTML = `${rh}${ownBar('R', it)}${Zine.flow(zLayout('R', c, false), 'R')}${addfHtml('r', it)}`;
      $$('textarea', R).forEach(grow); hydrate(R); if (!V.zkeep) R.scrollTop = 0; fadeY(R); return;
    }
    R.innerHTML = `${rh}${ownBar('R', it)}
      ${T.noPl ? '' : plate}
      ${T.list === 'strip' ? stripHtml(e, ii, T) : ''}
      <textarea class="dx-t" data-t rows="1" maxlength="160" placeholder="${esc(T.tph)}" aria-label="한 줄">${esc(it.t || '')}</textarea>
      ${fieldsHtml(defs(b, 'R', it), it)}${addfHtml('r', it)}
      <div class="dx-ft"><button type="button" class="bk-itmore" title="이 ${T.it} — 차례 · 다른 ${T.ent}${ro(T.ent)} · 지우기">${ic('more')}<span>이 ${T.it}</span></button><span class="dx-sp"></span><button type="button" class="bk-itst${it.st ? ' on' : ''}" aria-pressed="${it.st ? 'true' : 'false'}" title="별표">${ic('star')}<span>별표</span></button></div>`;
    $$('textarea', R).forEach(grow); hydrate(R); R.scrollTop = 0; fadeY(R);
  }
  function paintTabs(c) {
    const { T, O, e, ei } = c, tb = $('.dx-tabs', V.root), lst = views(T).includes('list') ? `<button type="button" data-vw="list" class="lst${V.vw === 'list' ? ' on' : ''}" title="${esc(T.ent)} 목록 — 전부 한눈에"><b>목록</b></button>` : ''; tb.className = `dx-tabs bk-ix-${T.ix}`;
    if (T.ix === 'abc') { const has = new Set(O.filter(x => one(x.h)).map(x => choOf(x.h))), on = !V.vw && e && one(e.h) ? choOf(e.h) : ''; tb.innerHTML = lst + TABS.map(ch => `<button type="button" data-c="${ch}" class="${ch === on ? 'on' : ''}${has.has(ch) ? '' : ' no'}"${has.has(ch) ? '' : ' disabled'} title="${ch === 'A' ? '영문 · 숫자로 시작하는 것' : ch + '으로 시작하는 것'}${has.has(ch) ? '' : ' — 없음'}">${ch}</button>`).join(''); }
    else if (T.ix === 'state') { const on = V.vw === 'plan' ? 'plan' : V.vw ? '' : e ? stOf(e) : '', VT = views(T);   // v9.15 [목록] · [예정]은 모아 보는 쪽으로 · 나머지는 그 상태의 첫 퀘스트로(귀는 끌어다 놓는 자리이기도 — data-dst)
      tb.innerHTML = lst + stL(T).map(s => { const n = O.filter(x => stOf(x) === s[0]).length, pl = s[0] === 'plan' && VT.includes('plan'); return `<button type="button" ${pl ? 'data-vw="plan"' : `data-st="${s[0]}"`} data-dst="${s[0]}" class="${s[0] === on ? 'on' : ''}${n || pl ? '' : ' no'}" aria-disabled="${n || pl ? 'false' : 'true'}" title="${pl ? `${BView.planName(T)} — 떠오르는 대로 쏟아 적는 쪽` : `${s[1]} ${n}`}"><b>${s[1].replace(/ /g, '')}</b>${n ? `<i>${fmt(n)}</i>` : ''}</button>`; }).join(''); }
    else tb.innerHTML = lst + O.map((x, i) => `<button type="button" data-n="${i}" class="${i === ei && !V.vw ? 'on' : ''}" title="${esc(one(x.h) || `${T.ent} ${i + 1}`)}">${i + 1}</button>`).join('');
    const on = $('button.on', tb); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
  }
  function paintTurn(c) {
    const { T, O, e, ei, ii } = c, r = V.root, pos = $('.dx-pos', r), hint = $('.dx-hint', r), pv = $('.dx-prev', r), nx = $('.dx-next', r), n = e ? e.its.length : 0, VT = views(T), Q = pagesOf(T, O), qi = Q.indexOf(e), ne = VT.length && e && qi < 0 ? Q[0] : Q[qi + 1];
    if (V.vw) { const i = VT.indexOf(V.vw), nm = v => (v === 'list' ? `${T.ent} 목록` : BView.planName(T)), nv = VT[i + 1]; pos.textContent = nm(V.vw); hint.textContent = nv ? `→ ${nm(nv)}` : Q[0] ? `→ ‘${one(Q[0].h) || '이름 없음'}’부터 한 ${T.ent}씩` : ''; pv.disabled = i <= 0; nx.disabled = !nv && !Q.length; return; }
    pos.innerHTML = e ? `<span>${esc(one(e.h) || T.ent)}</span>${n ? `<b> ${num(ii)} / ${num(n - 1)}</b>` : ''}` : '';   // 씨앗처럼 긴 이름은 줄이고 몇 번째인지는 남김(폰에서 단추와 겹쳤음)
    hint.textContent = !e ? '' : ne ? `← →로 넘기고, 다 넘기면 다음 ${T.ent} ‘${one(ne.h) || '이름 없음'}’${ro(one(ne.h) || '이름 없음')}` : `← →로 넘겨요 — 마지막 ${T.ent}${eulOf(T.ent) === '을' ? '이에요' : '예요'}`;
    pv.disabled = !e || (!VT.length && ei === 0 && ii <= 0); nx.disabled = !e || (!ne && ii >= n - 1);
  }
  function paintAll() {
    if (!V || !V.body) return; if (V.vw && !views(tplB(V.body)).includes(V.vw)) V.vw = ''; if (V.vw) { V.zm = V.ed = false; }
    V.busy = true; try { const c = cur(); paintBar(); dress(); if (V.vw) BView.paint(); else { paintL(c); paintR(c); } const c2 = V.vw ? cur() : c; paintTabs(c2); paintTurn(c2); } finally { V.busy = false; } if (!V.vw) Zine.after();
  }
  function dress() { ['l', 'r'].forEach(k => { const p = $('.dx-pg.' + k, V.root), was = p.dataset.vw || ''; p.classList.toggle('bv', !!V.vw); p.classList.toggle('bv-plan', V.vw === 'plan'); p.classList.toggle('bv-list', V.vw === 'list'); if (!V.vw) p.classList.remove('bv-lg'); if (!V.vw && was) { delete p.dataset.vw; p.scrollTop = 0; } }); }
  function roll(e0) { if (!V || innerWidth > 760) return; const bk = $('.dx-book', V.root), R = $('.dx-pg.r', V.root); bk.scrollTop = !V.vw && e0 && e0 === V.eid ? R.offsetTop - ($('.dx-tabs', V.root).offsetHeight || 0) : 0; }   // 좁은 화면은 책이 위아래로 이어져 굴러감 — 자리를 옮기면 맨 위로 · 같은 표제의 다른 장이면 그 장이 보이게
  // v9.15 모아 보는 쪽으로 — focus면 바로 적게
  function goView(v, focus) { if (!V || !V.body) return; commit(); V.vw = v; V.rt = ''; V.lg = null; if (v === 'plan') V.eid = null; paintAll(); roll(''); if (v === 'list') { const x = $('.dx-pg.l .bv-row.sel', V.root); if (x) x.scrollIntoView({ block: 'nearest' }); } if (v === 'plan' && focus && matchMedia('(hover:hover) and (pointer:fine)').matches) BView.focusNew(); }
  function jump(id) { const e = V.body.ents.find(x => x.id === id); if (e && stOf(e) === 'plan' && planOn(tplB(V.body))) { commit(); V.vw = 'plan'; V.eid = id; paintAll(); const x = $(`.bv-ln[data-e="${CSS.escape(id)}"]`, V.root); if (x) x.scrollIntoView({ block: 'center' }); } else goEnt(id, null); }   // 이름으로 갈 때 — 예정의 줄이면 예정 쪽의 그 줄로
  // 상태 바꾸기 — 한 곳(펼친 쪽의 단추 · 줄의 표 · 색인 귀에 놓기). 완료한 날을 적어 둠
  function setSt(id, s) {
    const b = V.body, e = b.ents.find(x => x.id === id); if (!e || !ST.some(x => x[0] === s) || stOf(e) === s) return; if (V.zm) ZH.snap(); else commit(); const was = { s: e.s, da: e.da }, s0 = stOf(e), wid = V.wid, T = tplB(b), nm = nip(one(e.h), 18) || `이름 없는 ${T.ent}`, hb = s0 === 'plan' && planOn(T) ? BView.hand(e) : null;
    const put = (x, o) => { ['s', 'da'].forEach(k => { if (o[k] == null) delete x[k]; else x[k] = o[k]; }); x.at = Date.now(); }; put(e, { s: s === 'ing' ? null : s, da: s === 'done' ? today() : null }); touch(); const vw = V.vw; if (vw === 'plan' && V.eid === id) V.eid = null; paintAll(); if (!vw) return;
    U.toast(s === 'ing' && s0 === 'plan' && !T.st ? `‘${nm}’ 시작 — 진행 중이에요` : `‘${nm}’ — ${stName(e)}`, 6000, [...(s === 'ing' ? [{ label: '펼치기', fn: () => { if (V && V.wid === wid && V.body.ents.includes(e)) goEnt(id, null); } }] : []), { label: '되돌리기', fn: () => { const bb = cache.get(wid), x = bb && bb.ents.find(y => y.id === id); if (!x) return; put(x, was); if (hb) hb(bb); saveSoon(wid); if (V && V.wid === wid) { if (V.vw) V.eid = id; paintAll(); } } }]);
  }
  const BH = {
    get V() { return V && V.body ? V : null; }, body: () => (V ? V.body : null), defs: e => defs(V.body, 'L', e), cover: e => pageT(V.body, tplB(V.body), e, null).cover, T: () => tplB(V.body), tpl: () => V.body.tpl, get ST() { return stL(tplB(V.body)); }, stOf, stName: e => stName(e), cho: choOf, num, itLine: it => itLine(it), loose: e => loose(e, tplB(V.body)), spots: (side, eid, iid) => spots(side, eid, iid), putLong: (id, to, x) => putLong(id, to, x), undoTags(wid, was) { const bb = cache.get(wid); if (!bb) return; was.forEach(([id, tg]) => { const e = bb.ents.find(x => x.id === id); if (e) e.tg = tg; }); saveSoon(wid); if (V && V.wid === wid) { if (V.vw) paintAll(); else { zRepaint(); paintTabs(cur()); } } }, name: () => (S.items[V.wid] || {}).name || tplB(V.body).n, order: () => order(V.body, V.star),
    pic: im => picHtml(im), hydrate, fadeY, stateHtml, title: (d, o) => lbOf(d, o), touch(e) { if (e) e.at = Date.now(); touch(); }, snap() { if (V.zm) ZH.snap(); }, repaint() { if (V.vw) paintAll(); else { zRepaint(); paintTabs(cur()); } }, chrome() { const c = cur(); paintBar(); paintTabs(c); paintTurn(c); }, open: (id, iid) => goEnt(id, iid || null), view: goView, turn: d => turn(d), setSt, del: id => delEnt(id), close: () => close()
  };

  /* ---------- v9.17 길게 쓴 글을 둘 자리 ----------
     spots = 그 펼침에 지금 무엇이 어떤 차례로 놓여 있나(bview.js [어디에 둘까]의 작은 책 — 없는 표제 · 장이면 그 틀의 새 쪽) · into 2 = 이어 쓸 수 있는 글 · 1 = 짧은 글만(한 줄 · 뽑은 문장)
     putLong = 글을 그 자리에. to { e 표제('' 새로), side, it 장('' 새로), before 조각 id('' 맨 아래) | into 조각 id } · x { html, rest(고른 부분만 옮기고 남는 글 — 없으면 전부) } */
  const spotC = (e, it) => ({ b: V.body, T: pageT(V.body, tplB(V.body), e, it), e, it });
  function spots(side, eid, iid) {
    const b = V.body, e = b.ents.find(x => x.id === eid) || { id: '', h: '', f: {}, its: [] }, it = e.its.find(x => x.id === iid) || { id: '', t: '', f: {} }, c = spotC(e, it), o = side === 'L' ? e : it, T = c.T, face = side === 'L' && T.cover === 'face', D = defs(b, side, o), inTop = face ? [D.find(f => f.k === 'lead'), D.find(f => f.k === 'table')] : [];
    const tx = v => (Array.isArray(v) ? v.map(r => one(r && (r.t || [r.k, r.v].filter(Boolean).join(' ')))).filter(Boolean).join(' · ') : one(v)).slice(0, 90);
    return (zLayout(side, c, false) || []).map(p => { const w = p.w === 'half', d = p.t === 'f' ? D.find(x => x.id === p.f) : null; if (p.t === 'f') return !d || inTop.includes(d) ? null : { id: p.id, w, n: lbOf(d, o), x: tx(o.f[d.id]), into: /^(text|side)$/.test(d.k) ? 2 : /^(lead|quote)$/.test(d.k) && !one(o.f[d.id]) ? 1 : 0 };
      if (p.t === '@') { if (!ZH.partOk(p, side, c) || p.p === 'foot') return null; return { id: p.id, w, n: zName(p, side, c), x: p.p === 'top' ? one(e.h) : p.p === 't' ? one(it.t) : p.p === 'list' && e.its.length ? `${T.it} ${fmt(e.its.length)}` : '', im: p.p === 'cover' && e.c ? picHtml(e.c) : p.p === 'plate' && it.im ? picHtml(it.im) : '', into: 0 }; }
      return { id: p.id, w, n: Zine.NAME[p.t] || '조각', x: one(Zine.text([p])).slice(0, 90), im: p.t === 'img' && p.im ? picHtml(p.im) : '', into: /^(p|side|note)$/.test(p.t) ? 2 : 0 }; }).filter(Boolean);
  }
  function putLong(sid, to, x) {
    if (!V || !V.body) return; if (V.zm) ZH.snap(); else commit(); const b = V.body, wid = V.wid, T = tplB(b), now = Date.now(), s = b.ents.find(y => y.id === sid); if (!s) return; const vw = V.vw, eid0 = V.eid, iid0 = V.iid;
    const ids = b.ents.map(y => y.id), was = new Map(), hold = y => { if (y && !was.has(y.id)) was.set(y.id, jc(y)); }, whole = x.rest == null, lo = loose(s, T), title = s.ha ? '' : one(s.h), pure = !s.its.length && !s.c && !Object.keys(s.f).length && !(Array.isArray(s.z) && s.z.length); let html = x.html, text = Zine.plain(html), e = to.e ? b.ents.find(y => y.id === to.e) : null; if (to.e && !e) return; hold(s); hold(e); b.ents.forEach(y => { if (y.br) hold(y); }); const gap0 = V.gap;
    if (!e && whole && (lo || pure)) e = s;   // 새 쪽으로 — 적어 둔 것이 그대로 그 쪽이 됨(태그도)
    else if (!e) { e = { id: U.uid(), h: whole && title ? s.h : BView.autoH(text), f: {}, its: [], at: now }; b.ents.push(e); if (whole && Array.isArray(s.tg)) e.tg = s.tg.slice(); if (!whole || !title) html = dropHead(html, e.h); }
    if (e === s && s.ha) { html = dropHead(html, s.h); delete s.ha; } text = Zine.plain(html); const own1 = e === s || !whole ? '' : e.h === s.h ? '' : title;   // own1 = 다른 쪽에 붙일 때 함께 데려가는 제목
    let it = null; if (to.side === 'R') { it = to.it ? e.its.find(y => y.id === to.it) || null : null; if (!it) { it = { id: U.uid(), t: own1.slice(0, 160), f: {}, at: now }; e.its.push(it); } }
    const o = it || e, c = spotC(e, it || e.its[0] || null), head = own1 && !(it && it.t === own1.slice(0, 160)) ? own1 : ''; let pid = '';
    if (to.into && to.into.startsWith('f:')) { const d = defs(b, to.side, o).find(y => 'f:' + y.id === to.into); if (d) { const old = typeof o.f[d.id] === 'string' ? tail(o.f[d.id]) : '', add = /^(lead|quote)$/.test(d.k) ? one(text) : (head ? head + '\n' : '') + tail(text); o.f[d.id] = old ? old + '\n\n' + add : add; pid = to.into; } }
    else if (to.into) { const L = zLayout(to.side, c, true), p = L && L.find(y => y.id === to.into); if (p) { p.html = (p.html ? p.html + '<br><br>' : '') + (head ? `<b>${esc(head)}</b><br>` : '') + html; pid = p.id; } }
    if (!pid) { const L = zLayout(to.side, c, true), i = to.before ? L.findIndex(y => y.id === to.before) : L.findIndex(y => y.id === '@foot'), P = head ? [{ id: Zine.uid(), t: 'h2', html: esc(head) }] : [], p = { id: Zine.uid(), t: 'p', html }; if (BView.cnt(text) > 600) p.sc = 'm'; P.push(p); L.splice(i < 0 ? L.length : i, 0, ...P); pid = p.id; }
    if (whole) { delete s.lg; if (e !== s) { if (lo || (pure && !BView.tgOf(s).length && !BView.imOf(s))) { if (planOn(T)) BView.hand(s); b.ents = b.ents.filter(y => y !== s); } else delete s.ha; } }   // 글과 제목이 다 옮겨 간 줄은 사라짐(태그나 끌림을 붙여 둔 씨앗은 남음)
    else { s.lg = x.rest; if (s.ha) s.h = BView.autoH(Zine.plain(x.rest)); }
    if (e.s === 'plan' && (e !== s || whole)) { if (planOn(T)) BView.hand(e); delete e.s; }   // 자리를 다 정하면 쪽이 됨(구상 노트는 ‘키우는 중’) — 나눠 옮기는 동안에는 적어 둔 자리에 그대로 e.at = now; if (it) it.at = it.at || now;
    BView.relist(); if (vw) { if (whole) { V.lg = null; V.rt = ''; } V.eid = whole ? (vw === 'list' ? e.id : null) : sid; } touch(); if (vw) paintAll(); else { zRepaint(); paintTabs(cur()); }
    const go = () => { if (!V || V.wid !== wid || !V.body.ents.includes(e)) return; goEnt(e.id, it ? it.id : null); const z = $(`.dx-pg.${it ? 'r' : 'l'} :is([data-zid="${CSS.escape(pid)}"], [data-f="${CSS.escape(pid.slice(2))}"])`, V.root); if (z) { z.scrollIntoView({ block: 'center' }); z.classList.add('bk-here'); setTimeout(() => z.classList.remove('bk-here'), 1600); } }, here = !vw && (V.eid === e.id) && (!it || V.iid === it.id);
    const nm = nip(one(e.h), 18) || `이름 없는 ${T.ent}`; if (here) go();
    U.toast(`${q1(nm)}의 ${it ? '오른쪽' : '왼쪽'} 쪽에 놓았어요${x.rest == null ? '' : ` — 남은 글 ${fmt(BView.cnt(Zine.plain(x.rest)))}자`}`, 8000, [...(here ? [] : [{ label: '펼치기', fn: go }]), { label: '되돌리기', fn: () => {
      const bb = cache.get(wid); if (!bb) return; const old = new Set(ids); if (V && V.wid === wid) { commit(); BView.relist(); } bb.ents = bb.ents.filter(y => old.has(y.id)); was.forEach((v, id) => { const y = bb.ents.find(q => q.id === id), v1 = jc(v); if (y) { Object.keys(y).forEach(k => { delete y[k]; }); Object.assign(y, v1); } else bb.ents.splice(Math.min(ids.indexOf(id), bb.ents.length), 0, v1); });
      saveSoon(wid); if (V && V.wid === wid) { V.gap = gap0; if (V.vw) { V.eid = V.lg = sid; V.rt = 'lg'; } else if (!vw) { V.eid = eid0; V.iid = iid0; } paintAll(); } } }]);
  }
  const dropHead = (html, h) => { const i = html.indexOf('<br>'); return i > 0 && one(Zine.plain(html.slice(0, i))) === one(h) && Zine.plain(html.slice(i)).trim() ? html.slice(i).replace(/^(\s*<br>)+/, '') : html; };   // 첫 줄이 그대로 이름이 된 글 — 본문에서는 뺌(같은 말이 두 번 나오지 않게)

  /* ---------- v9.11 편집 — 쪽을 조각으로 짜기(zine.js가 그리고 손질, 여기는 어디에 무엇을 두는지) ----------
     쪽의 조각 줄 = 표제(왼쪽) e.z · 장(오른쪽) it.z. 없으면 틀 그대로(옛 그리기). 처음 손댈 때 지금 틀의 차례로 굳힘(zLayout make).
     틀 조각 id는 정해진 값('@top' · 'f:<칸 id>') — 굳히기 전후가 같아 고른 것이 그대로. 뺀 틀 조각은 zx에(틀에 새로 생긴 칸은 저절로 끝에 붙음). */
  const zOwner = (side, c) => (side === 'R' ? c.it : c.e);
  function zParts(side, c) {
    const { b, T } = c, out = [], P = p => ({ id: '@' + p, t: '@', p }), Fd = (d, half) => { const o = { id: 'f:' + d.id, t: 'f', f: d.id }; if (half) o.w = 'half'; return o; };
    const D = defs(b, side, zOwner(side, c)), skip = side === 'L' && T.cover === 'face' ? [D.find(f => f.k === 'lead'), D.find(f => f.k === 'table')] : [];
    if (side === 'L') { if (T.cover === 'banner') out.push(P('cover')); out.push(P('top')); if (T.ix === 'state') out.push(P('state')); } else { if (!T.noPl) out.push(P('plate')); if (T.list === 'strip') out.push(P('strip')); out.push(P('t')); }
    const L = D.filter(d => !skip.includes(d));
    for (let i = 0; i < L.length; i++) { const d = L[i], nx = L[i + 1]; if ((d.k === 'text' && !d.cols && !d.half && nx && nx.k === 'side') || (d.half && nx && nx.half)) { out.push(Fd(d, 1), Fd(nx, 1)); i++; } else out.push(Fd(d)); }
    if (side === 'L') { if (T.list !== 'strip') out.push(P('list')); } else out.push(P('foot'));
    return out;
  }
  function zLayout(side, c, make) {
    const o = zOwner(side, c); if (!o) return null; const def = zParts(side, c);
    if (!Array.isArray(o.z)) { if (!make) return def; o.z = def; return o.z; }
    const have = new Set(o.z.map(x => x.id)), gone = new Set(o.zx || []), tail = /^@(list|foot)$/, add = def.filter(x => !have.has(x.id) && !gone.has(x.id)); if (!add.length) return o.z;
    const list = make ? o.z : o.z.slice();
    add.forEach(x => { if (x.id === '@cover' || x.id === '@plate') list.unshift(x); else if (x.id === '@top') list.splice(list[0] && list[0].id === '@cover' ? 1 : 0, 0, x); else if (x.id === '@state') list.splice(list.findIndex(y => y.id === '@top') + 1, 0, x); else { const i = list.findIndex(y => tail.test(y.id)); if (i < 0 || tail.test(x.id)) list.push(x); else list.splice(i, 0, x); } });
    return list;
  }
  const zLabel = (b, side) => zName(b, side, V.zc || cur());
  const zName = (b, side, c) => { const T = c.T; if (b.t === 'f') { const d = defs(c.b, side, zOwner(side, c)).find(x => x.id === b.f); return d ? lbOf(d, zOwner(side, c)) : '칸'; } return { cover: '배너 그림', top: T.cover === 'face' ? `${T.face || '얼굴'}과 이름` : '이름 줄', state: T.st ? '단계와 끌림' : '상태와 기한', list: `${T.it} 목록`, plate: '그림', strip: `${T.it} 띠`, t: '한 줄', foot: '아래 줄(차례 · 별표)' }[b.p] || '조각'; };
  function zRepaint() {
    if (!V || !V.body) return; if (V.vw) { paintAll(); return; } const r = V.root, L = $('.dx-pg.l', r), R = $('.dx-pg.r', r), yl = L.scrollTop, yr = R.scrollTop;
    V.busy = true; V.zkeep = true; try { const c = cur(); paintBar(); paintL(c); paintR(c); paintTurn(c); } finally { V.busy = false; V.zkeep = false; }
    L.scrollTop = yl; R.scrollTop = yr; fadeY(L); fadeY(R); Zine.after();
  }
  const ZH = {
    get root() { return V ? V.root : null; },
    on: () => !!(V && V.zm && V.body),
    list: (side, make) => (V && V.body ? zLayout(side, cur(), make) : null),
    part(b, side) { const c = V.zc || cur(); if (b.t === '@') { const v = (V.zp[side] || {})[b.p]; return v ? v : null; } const o = zOwner(side, c), d = defs(c.b, side, o).find(x => x.id === b.f); if (!d || (side === 'L' && V.zskip.includes(d))) return null; return o ? fieldHtml(d, o) : null; },
    pic: im => picHtml(im), label: zLabel, hydrate, book: () => (V ? V.body : null), keep,
    partIm(b, side) { const c = V.zc || cur(), im = !b || b.t !== '@' ? null : b.p === 'plate' ? (c.it && c.it.im) : b.p === 'cover' ? (c.e && c.e.c) : null; return im && im.b ? im : null; },   // 틀의 그림(도판 · 배너) — 그림 조각으로 바꿀 때
    field(b, side) { const c = V.zc || cur(), o = zOwner(side, c), d = b && b.t === 'f' ? defs(c.b, side, o).find(x => x.id === b.f) : null; return d && o ? { k: d.k, n: fnm(d, o), cols: d.cols, v: o.f[d.id] } : null; },   // 틀 칸의 갈래 · 이름 · 적어 둔 글(글 조각으로 바꿀 때)
    pickFiles: multi => pickFiles(multi),
    snap() { if (!V || !V.body) return; commit(); const c = cur(); if (!c.e) return; V.hist.push({ id: c.e.id, j: JSON.stringify(c.e) }); if (V.hist.length > 30) V.hist.shift(); },
    mark() { if (!V || !V.body) return; const c = cur(); V.mk = c.e ? { id: c.e.id, j: JSON.stringify(c.e) } : null; },
    unmark() { if (!V || !V.body || !V.mk) return; const m = V.mk, e = V.body.ents.find(x => x.id === m.id); V.mk = null; if (e && JSON.stringify(e) !== m.j) { V.hist.push(m); if (V.hist.length > 30) V.hist.shift(); const u = $('.bk-zundo', V.root); if (u) u.disabled = false; } },
    undo() { if (!V || !V.body) return; clearTimeout(V.t); V.t = 0; const h = V.hist.pop(); if (!h) { U.toast('되돌릴 것이 없어요'); return; } if (h.fn) { h.fn(V.body); touch(); zRepaint(); paintTabs(cur()); return; } const i = V.body.ents.findIndex(x => x.id === h.id); if (i < 0) { ZH.undo(); return; } V.body.ents[i] = JSON.parse(h.j); V.eid = h.id; touch(); zRepaint(); },
    changed(side, o) { if (!V || !V.body) return; const c = cur(); if (c.e) c.e.at = Date.now(); if (c.e && sprout(c.e)) grew(c.e); touch(); if (o && o.soft) return; if (o && o.paper) { paintBar(); if ($('.zr-s.f-rep', V.root)) zRepaint(); return; } zRepaint(); },
    missing(side) { const c = cur(), o = zOwner(side, c); if (!o || !Array.isArray(o.zx) || !o.zx.length) return []; return zParts(side, c).filter(x => o.zx.includes(x.id) && ZH.partOk(x, side, c)).map(x => ({ id: x.id, n: zLabel(x, side) })); },
    partOk: (x, side, c) => (x.t === 'f' ? true : x.p === 'cover' ? c.T.cover === 'banner' : x.p === 'plate' ? !c.T.noPl : x.p === 'state' ? c.T.ix === 'state' : x.p === 'list' ? c.T.list !== 'strip' : x.p === 'strip' ? c.T.list === 'strip' : true),
    drop(side, id) { const c = cur(), o = zOwner(side, c), L = zLayout(side, c, true); if (!o || !L) return; const i = L.findIndex(x => x.id === id); if (i >= 0) L.splice(i, 1); o.zx = [...new Set((o.zx || []).concat(id))]; },
    back(side, id, at) { const c = cur(), o = zOwner(side, c), L = zLayout(side, c, true); if (!o || !L) return; o.zx = (o.zx || []).filter(x => x !== id); if (!o.zx.length) delete o.zx; if (L.some(x => x.id === id)) return; const d = zParts(side, c).find(x => x.id === id); if (d) L.splice(Math.max(0, Math.min(at == null ? L.length : at, L.length)), 0, d); }
  };
  function zMode(on) { if (!V || !V.body) return; commit(); V.zm = !!on; if (on) V.ed = false; Zine.clear(); paintAll(); }

  /* ---------- 저장 — 그 자리에서 고친 것 ---------- */
  function readFields(pg, o, defs) {
    let ch = false; if (!pg || !o) return false; o.f = o.f || {};
    defs.forEach(d => {
      const box = $(`.bk-fd[data-f="${CSS.escape(d.id)}"]`, pg); if (!box) return; let v = null;
      if (d.k === 'table') { v = $$('.bk-tr', box).map(r => ({ k: one($('.k', r).value), v: one($('.v', r).value) })).filter(x => x.k || x.v); if (!v.some(x => x.v) && JSON.stringify(v.map(x => x.k)) === JSON.stringify(d.rows || [])) v = null; else if (!v.length) v = null; }
      else if (d.k === 'check') { v = $$('.bk-ck li', box).map(li => ({ id: li.dataset.c, t: one($('.t', li).value), d: li.classList.contains('on') ? 1 : 0 })).filter(x => x.t); if (!v.length) v = null; }
      else { const t = $('[data-v]', box); if (!t) return; v = t.matches('textarea, input') ? t.value : t.textContent; v = d.k === 'lead' || d.k === 'quote' ? one(v) : tail(v); if (!v.trim()) v = null; }
      if (JSON.stringify(o.f[d.id] == null ? null : o.f[d.id]) === JSON.stringify(v)) return;
      if (v == null) delete o.f[d.id]; else o.f[d.id] = v; ch = true;
    });
    return ch;
  }
  function commit() {
    if (!V || !V.body || V.busy) return false; clearTimeout(V.t); V.t = 0; if (V.vw) { BView.commit(); return false; }
    const r = V.root, b = V.body, L = $('.dx-pg.l', r), R = $('.dx-pg.r', r);
    const e = b.ents.find(x => x.id === L.dataset.e) || null, it = e ? e.its.find(x => x.id === R.dataset.i) || null : null; if (!e) return false;
    let ch = false; const set = (o, k, v) => { if ((o[k] || '') !== v) { if (v) o[k] = v; else delete o[k]; ch = true; } };
    const h1 = $('.dx-h1', L); if (h1) set(e, 'h', one(h1.textContent).slice(0, 120));
    const kk = $('.bk-kick', L); if (kk) set(e, 'k', one(kk.textContent).slice(0, 20));
    if (readFields(L, e, defs(b, 'L', e))) ch = true;
    if (it) { const t = $('.dx-t', R); if (t) set(it, 't', one(t.value)); if (readFields(R, it, defs(b, 'R', it))) { ch = true; } }
    if (ch) { const now = Date.now(); e.at = now; if (it) it.at = it.at || now; if (sprout(e)) grew(e); touch(); }
    return ch;
  }
  const grew = e => { const st = $('.dx-pg.l .bk-st', V.root); if (st) st.outerHTML = stRadio(e, tplB(V.body)); const c = cur(); paintBar(); paintTabs(c); paintTurn(c); };
  // v9.17 적어 둔 씨앗에 글이나 가지가 생기면 ‘키우는 중’으로(따로 누르지 않아도) — 틀의 grow
  const sprout = e => { const v = o => Object.values((o && o.f) || {}).some(x => (Array.isArray(x) ? x.some(r => one(r && (r.v || r.t))) : !!one(x))); if (!e || e.s !== 'plan' || !(TPL[V.body.tpl] || {}).grow || !(v(e) || e.its.length || e.c || (Array.isArray(e.z) && e.z.some(x => x && x.t !== '@' && x.t !== 'f' && x.t !== 'gap' && (Zine.text([x]) || !Zine.PLAIN.test(x.t)))))) return false; BView.hand(e); delete e.s; return true; };
  const later = () => { if (!V) return; clearTimeout(V.t); V.t = setTimeout(commit, 700); };
  function ckCount(box) { const L = $$('.bk-ck li', box), dn = L.filter(li => li.classList.contains('on')).length, n = $('.bk-ckn', box), bar = $('.bk-ckbar', box); if (n) n.textContent = L.length ? `${dn} / ${L.length}` : ''; if (bar) { bar.hidden = !L.length; $('i', bar).style.width = (L.length ? Math.round(dn / L.length * 100) : 0) + '%'; } }

  /* ---------- 이름 고치기 — 구역 제목 · 그 쪽만 · 부르는 이름 · 표의 줄 이름(v9.14) ---------- */
  const pgIn = side => $(`.dx-pg.${side === 'R' ? 'r' : 'l'}`, V.root), owners = (b, side, all) => (side === 'L' ? b.ents : b.ents.flatMap(e => e.its)).filter(o => all || !own(o));   // 책의 틀을 따르는 쪽들(all = 따로 짠 쪽까지)
  const ownerIn = side => { const e = V.body.ents.find(x => x.id === pgIn('L').dataset.e) || null; return side === 'L' ? e : e ? e.its.find(x => x.id === pgIn('R').dataset.i) || null : null; };   // 지금 화면에 그려져 있는 표제 · 장(commit과 같은 길)
  const q1 = v => `‘${v}’`;
  const step = fn => { if (!V || !V.zm) return () => {}; const h = { fn }, H0 = V.hist; H0.push(h); if (H0.length > 30) H0.shift(); paintBar(); return () => { const i = H0.indexOf(h); if (i >= 0) H0.splice(i, 1); }; };   // [편집] 중에 책 전체를 바꾼 것(제목 · 이름)도 띠의 [되돌리기]에 한 걸음으로 — 돌려주는 것은 그 걸음을 빼는 손(알림에서 먼저 되돌렸을 때)
  const redraw = wid => { saveSoon(wid); if (V && V.wid === wid && V.body) { commit(); zRepaint(); paintTabs(cur()); } };   // 알림의 단추에서 — 책을 닫았어도 저장은 됨
  // 다른 칸에 글을 쓰는 중이면 쪽을 다시 그리지 않고(쓰던 자리가 사라지므로) 보이는 이름만 고쳐 넣음
  function retitle() {
    if (!V || !V.body) return; const act = document.activeElement;
    ['L', 'R'].forEach(side => { const o = ownerIn(side); if (o) $$('.bk-fd[data-f]', pgIn(side)).forEach(x => { const d = defs(V.body, side, o).find(y => y.id === x.dataset.f); if (!d) return; const n = fnm(d, o), on = onlyOn(d, o), c = $('.cn', x), ph = phOf(d, o), bt = $('.bk-only[data-only]', x);
      if (c) { if (c !== act) c.textContent = n; c.title = TIP(on || !!own(o)); } x.classList.toggle('no-t', !n); $$('[data-v]', x).forEach(v => { if (v.matches('textarea')) v.placeholder = ph; else v.dataset.ph = ph; v.setAttribute('aria-label', lbOf(d, o)); }); { const k = $('.bk-cknew', x); if (k) k.placeholder = ph; } if (bt) { bt.classList.toggle('on', on); bt.setAttribute('aria-pressed', String(on)); } }); });
  }
  function named() {
    setTimeout(() => { if (!V || !V.body) return; const a = document.activeElement; if (!(a && a.closest && a.closest('.dx-pg') && a.matches('input, textarea, [contenteditable]'))) { commit(); zRepaint(); paintTabs(cur()); return; }
      const c = cur(), T = c.T, r = V.root, t = (q, v) => $$(q, r).forEach(x => { if (x !== a) x.textContent = v; }); paintBar(); paintTurn(c); paintTabs(c); retitle();
      t('.dx-pg .nm[data-nm="it"]', T.it); t('.bk-addit:not(.sq) span', T.it); t('.bk-itmore span', `이 ${T.it}`); if (c.it) t('.dx-pg.r .dx-cap2 b', `${T.it} ${num(c.ii)}`); if (c.e && c.e.its.length) t('.dx-hw > em', `${T.it} ${fmt(c.e.its.length)}`);
      { const h = $('.dx-h1', r), k = $('.bk-kick', r), x = $('.dx-t', r); if (h) h.dataset.ph = T.hph; if (k) k.dataset.ph = T.kick; if (x) x.placeholder = T.tph; } }, 0);
  }
  // 구역 제목 — 손을 떼면 책 전체에(이 쪽만으로 정해 둔 것이면 그 쪽만)
  function titleDone(t) {
    const pg = t.closest('.dx-pg'); if (!pg) return; const side = sideOf(pg), o = ownerIn(side), d = o && defs(V.body, side, o).find(x => x.id === t.dataset.fn); if (!d || !o) return;
    const was = fnm(d, o), nv = one(t.textContent).slice(0, TMAX); if (nv === was) { if (t.textContent !== was) t.textContent = was; return; }
    if (own(o) || onlyOn(d, o) || (V.ed && V.eds === 'me')) {   // 이 쪽만 — 따로 짠 쪽 · [이 쪽만]을 켠 제목 · 손보기의 ‘이 쪽만’
      if (V.zm) ZH.snap(); if (own(o)) d.n = nv; else o.nm = Object.assign({}, o.nm, { [d.id]: nv }); touch(); retitle(); paintBar(); const fid = d.id, wid = V.wid, oid = o.id;
      if (!V.ed || V.body[side].some(x => x.id === fid)) U.toast(`이 쪽의 제목만 ${nv ? '바꿨어요' : '지웠어요'} — 다른 쪽은 그대로예요`, 5000, nv && V.body[side].some(x => x.id === fid) ? { label: '모든 쪽에', fn: () => titleAll(wid, side, oid, fid) } : undefined); return; }
    d.n = nv; touch(); retitle(); const wid = V.wid, fid = d.id, oid = o.id, T = cur().T, unstep = step(b => { const x = b[side].find(y => y.id === fid); if (x) x.n = was; }), all = `이 책의 모든 ${side === 'L' ? T.ent : T.it}`;
    const at = () => { const b = cache.get(wid), dd = b && b[side].find(x => x.id === fid); return dd ? { dd, oo: owners(b, side, true).find(x => x.id === oid) } : null; };
    U.toast(!nv ? `${q1(was)} 제목을 지웠어요 — ${all}에서(다시 쓰려면 [편집])` : was ? `${q1(was)}${eulOf(was)} ${q1(nv)}${ro(nv)} 바꿨어요 — ${all}에` : `구역 제목 ${q1(nv)}${eulOf(nv)} 썼어요 — ${all}에`, 8000, [
      { label: '이 쪽만', fn: () => { const x = at(); if (!x || !x.oo) return; unstep(); x.dd.n = was; if (V && V.zm && V.wid === wid) ZH.snap(); x.oo.nm = Object.assign({}, x.oo.nm, { [fid]: nv }); redraw(wid); U.toast('이 쪽의 제목만 바뀌었어요 — 다른 쪽은 그대로예요', 3200); } },
      { label: '되돌리기', fn: () => { const x = at(); if (!x) return; unstep(); x.dd.n = was; redraw(wid); } }]);
  }
  // 이 쪽의 제목을 책의 모든 쪽에(v9.16 — [이 쪽만]의 거꾸로). 따로 짠 쪽이면 제목은 그 쪽에도 그대로 있고, 책의 틀에 있는 같은 칸의 제목이 바뀜
  function titleAll(wid, side, oid, fid) {
    const b = cache.get(wid), o = b && owners(b, side, true).find(x => x.id === oid), d = b && b[side].find(x => x.id === fid); if (!o || !d) return; const od = own(o) ? o.fr.F.find(x => x.id === fid) : null, nv = od ? od.n : onlyOn(d, o) ? o.nm[fid] : null; if (nv == null) return;
    const was = d.n, wn = o.nm ? jc(o.nm) : null, T = tplB(b), who = `이 책의 모든 ${side === 'L' ? T.ent : T.it}`; d.n = nv; if (!od && o.nm) { delete o.nm[fid]; if (!Object.keys(o.nm).length) delete o.nm; } redraw(wid);
    U.toast(nv ? `구역 제목 ${q1(nv)}${eulOf(nv)} ${who}에 붙였어요` : `이 구역의 제목을 ${who}에서 지웠어요`, 7000, { label: '되돌리기', fn: () => { const bb = cache.get(wid), dd = bb && bb[side].find(x => x.id === fid), oo = bb && owners(bb, side, true).find(x => x.id === oid); if (!dd) return; dd.n = was; if (oo && wn) oo.nm = wn; redraw(wid); } });
  }
  // [이 쪽만] — 켜면 지금 제목이 이 쪽의 것이 되고(쓰던 글도 이 쪽에만), 끄면 책의 제목으로
  function onlyToggle(btn) {
    const box = btn.closest('.bk-fd'), pg = btn.closest('.dx-pg'), c = box && $('.cn', box); if (!c || !pg) return; const side = sideOf(pg), o = ownerIn(side), d = o && defs(V.body, side, o).find(x => x.id === box.dataset.f), wid = V.wid; if (!d || !o || own(o)) return;
    const now = one(c.textContent).slice(0, TMAX), on = onlyOn(d, o), was = on ? o.nm[d.id] : null; if (V.zm) ZH.snap(); else commit();
    if (on) { o.nm = Object.assign({}, o.nm); delete o.nm[d.id]; if (!Object.keys(o.nm).length) delete o.nm; touch(); zRepaint(); U.toast(d.n ? `책의 제목 ${q1(d.n)}${ro(d.n)} 돌아왔어요` : '책의 제목으로 돌아왔어요 — 제목 없음', 5000, { label: '되돌리기', fn: () => { const bb = cache.get(wid), oo = bb && owners(bb, side, true).find(x => x.id === o.id); if (!oo) return; oo.nm = Object.assign({}, oo.nm, { [d.id]: was }); redraw(wid); } }); return; }
    o.nm = Object.assign({}, o.nm, { [d.id]: now }); touch(); zRepaint(); const n = $(`.bk-fd[data-f="${CSS.escape(d.id)}"] .cn`, pgIn(side)); if (n) { n.focus({ preventScroll: true }); getSelection().selectAllChildren(n); }   // 바로 이어 쓰게
  }
  // 부르는 이름 — 책 한 권에. 틀의 기본 구역 제목 속 이름(‘이 순간에 보이는 것’)도 따라 바꿈(손본 제목은 그대로)
  function rename(b, k, nv) {
    const T0 = TPL[b.tpl] || TPL.free, was = tplB(b)[k], m = Object.assign({}, b.nm); if (nv === T0[k]) delete m[k]; else m[k] = nv; if (Object.keys(m).length) b.nm = m; else delete b.nm;
    if (k !== 'n') ['L', 'R'].forEach(S => { const A = [b[S]].concat(b.ents.flatMap(e => (S === 'L' ? [e] : e.its)).filter(own).flatMap(o => [o.fr.F, o.fr.X || []]), b.pv && b.pv.tpl === b.tpl ? [b.pv[S], b.pv.X] : []); T0[S].forEach(t0 => { if (!t0.n.includes(T0[k])) return; const mk = v => t0.n.replace(T0[k], () => v).slice(0, TMAX); A.forEach(L => { const d = L.find(x => x.id === t0.id); if (d && d.n === mk(was)) d.n = mk(nv); }); }); });   // 따로 짠 쪽의 기본 제목도
  }
  // 책 이름을 아직 짓지 않은 책(‘인물 잡지’ · ‘인물 잡지 2’)은 틀 이름을 바꿀 때 책 이름도 함께 — 따로 지은 이름은 그대로(v9.14.1)
  const unnamed = (w, was) => !!w && !!w.name && (w.name === was || (w.name.startsWith(was + ' ') && /^\d+$/.test(w.name.slice(was.length + 1))));
  const fresh = (wid, nv) => { const ns = new Set(books().filter(x => x.id !== wid).map(x => x.name)); let t = nv, i = 2; while (ns.has(t)) t = `${nv} ${i++}`; return t; };
  function nameBook(wid, nm) {
    if (!S.items[wid]) return; tx('책 이름', put => put('items', wid, Object.assign({}, S.items[wid], { name: nm })), { quiet: true }); if (!V || V.wid !== wid) return;
    const h = $('.bk-name', V.root); if (h && h !== document.activeElement) h.textContent = nm; $$('.dx-pg.l .dx-rh span', V.root).forEach(x => { x.textContent = nm; });
  }
  function nameDone(t) {
    const b = V.body, k = t.dataset.nm; if (!NK.includes(k)) return; const T0 = TPL[b.tpl] || TPL.free, was = tplB(b)[k], nv = safeNm(t.textContent).slice(0, NMAX) || T0[k]; if (nv === was) { if (t.textContent !== was) t.textContent = was; return; }
    const wid = V.wid, w = S.items[wid], t0 = k === 'n' && unnamed(w, was) ? w.name : null, t1 = t0 && fresh(wid, nv), back = bb => { rename(bb, k, was); if (t0 && S.items[wid] && S.items[wid].name === t1) nameBook(wid, t0); };
    rename(b, k, nv); if (t0) nameBook(wid, t1); touch(); t.textContent = nv; named(); const unstep = step(back);
    U.toast(k === 'n' ? `틀 이름을 ${q1(nv)}${ro(nv)} 바꿨어요 — ${t0 ? '책 이름도 함께' : '표지와 윗줄에'}` : `${q1(was)}${eulOf(was)} ${q1(nv)}${ro(nv)} 불러요 — ＋ 단추 · 목록 · 표지까지 이 책 전체에`, 7000, { label: '되돌리기', fn: () => { const bb = cache.get(wid); if (!bb) return; unstep(); back(bb); redraw(wid); } });
  }
  // 표의 줄 이름 — k0 → k1(k1이 비면 뺌 · k0가 비면 새 줄)을 모든 쪽과 틀의 기본 줄에. 글이 적힌 줄은 지우지 않음
  function rowAll(b, side, fid, k0, k1) {
    const d = b[side].find(x => x.id === fid); if (!d) return; let R = (d.rows || []).slice(); if (k0) R = R.includes(k0) ? (k1 ? R.map(k => (k === k0 ? k1 : k)) : R.filter(k => k !== k0)) : R; else if (k1 && !R.includes(k1)) R.push(k1); d.rows = R;
    owners(b, side).forEach(o => { const v = o.f && o.f[fid]; if (!Array.isArray(v)) return; if (!k0) { if (k1 && !v.some(r => one(r.k) === k1)) v.push({ k: k1, v: '' }); return; } o.f[fid] = v.filter(r => k1 || r.v || one(r.k) !== k0); if (k1) o.f[fid].forEach(r => { if (one(r.k) === k0) r.k = k1; }); if (!o.f[fid].length) delete o.f[fid]; });
  }
  function rowNamed(t) {
    const box = t.closest('.bk-fd'), pg = t.closest('.dx-pg'); if (!box || !pg || t.dataset.k0 == null) return; const side = sideOf(pg), me = ownerIn(side), d = defs(V.body, side, me).find(x => x.id === box.dataset.f), k0 = one(t.dataset.k0), k1 = one(t.value); t.dataset.k0 = k1; if (!d || d.k !== 'table' || k0 === k1) return;
    if (own(me)) { d.rows = k0 ? (d.rows || []).map(k => (k === k0 ? k1 : k)).filter(Boolean) : (d.rows || []).concat(k1); touch(); return; }   // 따로 짠 쪽 — 그 쪽의 줄 이름만
    if (V.ed && V.eds !== 'me') { rowAll(V.body, side, d.id, k0, k1); touch(); return; }   // 틀 손보기 = 이 책의 모든 쪽에 똑같이
    if (!k0 || !k1) return; const n = owners(V.body, side).filter(o => o !== me && (Array.isArray(o.f && o.f[d.id]) ? o.f[d.id].some(r => one(r.k) === k0) : (d.rows || []).includes(k0))).length; if (!n) return;
    const wid = V.wid, fid = d.id, T = cur().T, who = side === 'L' ? T.ent : T.it; U.toast(`이 ${who}의 ${q1(k0)}만 ${q1(k1)}${ro(k1)} 바꿨어요`, 7000, { label: `모든 ${who}에`, fn: () => { const bb = cache.get(wid); if (!bb) return; if (V && V.wid === wid) commit(); rowAll(bb, side, fid, k0, k1); redraw(wid); } });
  }
  const rowsLike = (o, defs) => { const f = {}; if (o) defs.forEach(d => { const v = d.k === 'table' && o.f && o.f[d.id], ks = Array.isArray(v) ? v.map(r => one(r && r.k)).filter(Boolean) : []; if (ks.length && JSON.stringify(ks) !== JSON.stringify(d.rows || [])) f[d.id] = ks.map(k => ({ k, v: '' })); }); return f; };   // 새 쪽의 표 — 보던 쪽의 줄 이름을 물려받음(제품 소개로 바꾼 책에서 ‘나이 · 하는 일’이 다시 나오지 않게)

  /* ---------- 표제 · 장 ---------- */
  function addEnt(o = {}) {
    if (!V || !V.body) return null; commit(); const f = rowsLike(cur().e, V.body.L); if (V.star) V.star = false; V.vw = '';
    const e = Object.assign({ id: U.uid(), h: '', f, its: [], at: Date.now() }, o); V.body.ents.push(e); V.eid = e.id; V.iid = null; touch(); paintAll();
    const h1 = $('.dx-pg.l .dx-h1', V.root); if (h1 && !e.h) h1.focus();
    return e;
  }
  function delEnt(id) {
    const b = V.body, i = b.ents.findIndex(x => x.id === id); if (i < 0) return; commit(); const T = tplB(b), e = b.ents[i], O = order(b, V.star), k = O.indexOf(e), nx = O[k + 1] || O[k - 1] || null, lo = loose(e, T), hb = stOf(e) === 'plan' && planOn(T) || T.ix === 'num' ? BView.hand(e) : null, what = lo ? '적어 둔 글' : T.ent;
    b.ents.splice(i, 1); if (V.lg === id) { V.lg = null; V.rt = ''; } V.eid = nx ? nx.id : null; V.iid = null; touch(); paintAll(); const wid = V.wid;
    U.toast(`${what} ‘${one(e.h) || '이름 없음'}’${eulOf(one(e.h) || '이름 없음')} 지웠어요${e.its.length ? ` — 딸린 ${T.it} ${fmt(e.its.length)}${T.it === '장' ? '' : '개'}도 함께` : ''}`, 7000, { label: '되돌리기', fn: () => { const bb = cache.get(wid); if (!bb || bb.ents.some(x => x.id === e.id)) return; bb.ents.splice(Math.min(i, bb.ents.length), 0, e); if (hb) hb(bb); saveSoon(wid); if (V && V.wid === wid) { V.eid = e.id; paintAll(); } } });
  }
  const kin = e => { const b = V.body; return (TPL[b.tpl] || TPL.free).ix === 'state' ? b.ents.filter(x => stOf(x) === stOf(e)) : b.ents; };   // 앞뒤로 옮길 때 — 상태로 나뉜 책에서는 같은 상태끼리(사이에 낀 다른 상태의 것과 자리를 바꾸면 아무 일도 없어 보임)
  function moveEnt(id, d) { const b = V.body, e = b.ents.find(x => x.id === id), K = e ? kin(e) : [], o = K[K.indexOf(e) + d]; if (!e || !o) return; commit(); b.ents.splice(b.ents.indexOf(e), 1); b.ents.splice(b.ents.indexOf(o) + (d > 0 ? 1 : 0), 0, e); touch(); paintAll(); }
  function addIt(o = {}) {
    if (!V || !V.body) return null; commit(); const c = cur(); let e = c.e; const f = rowsLike(c.it, V.body.R); if (!e) e = addEnt();
    const it = Object.assign({ id: U.uid(), t: '', f, at: Date.now() }, o); e.its.push(it); V.eid = e.id; V.iid = it.id; e.at = Date.now(); sprout(e); touch(); paintAll();
    return it;
  }
  function delIt(eid, iid) {
    const b = V.body, e = b.ents.find(x => x.id === eid), i = e ? e.its.findIndex(x => x.id === iid) : -1; if (i < 0) return; commit(); const T = tplB(b), it = e.its[i];
    e.its.splice(i, 1); V.iid = (e.its[i] || e.its[i - 1] || {}).id || null; touch(); paintAll(); const wid = V.wid;
    U.toast(`${T.it} 한 장을 지웠어요`, 6000, { label: '되돌리기', fn: () => { const bb = cache.get(wid), ee = bb && bb.ents.find(x => x.id === eid); if (!ee || ee.its.some(x => x.id === it.id)) return; ee.its.splice(Math.min(i, ee.its.length), 0, it); saveSoon(wid); if (V && V.wid === wid) { V.eid = eid; V.iid = it.id; paintAll(); } } });
  }
  function moveIt(eid, iid, d) { const e = V.body.ents.find(x => x.id === eid), i = e ? e.its.findIndex(x => x.id === iid) : -1, j = i + d; if (i < 0 || j < 0 || j >= e.its.length) return; commit(); const [it] = e.its.splice(i, 1); e.its.splice(j, 0, it); touch(); paintAll(); }
  function sendIt(eid, iid, toId) { const b = V.body, e = b.ents.find(x => x.id === eid), to = b.ents.find(x => x.id === toId), i = e ? e.its.findIndex(x => x.id === iid) : -1; if (i < 0 || !to || to === e) return; commit(); const [it] = e.its.splice(i, 1); to.its.push(it); V.eid = to.id; V.iid = it.id; touch(); paintAll(); }
  async function entMenu(btn) {
    const c = cur(), e = c.e; if (!e) return; const r = btn.getBoundingClientRect(), T = c.T, K = kin(e), i = K.indexOf(e), n = K.length, free = T.ix !== 'abc';
    const pick = await U.menu([{ header: one(e.h) || `이름 없는 ${T.ent}` }, { id: 're', label: own(e) ? '이 쪽만의 짜임' : '이 쪽만 새로 짜기', icon: 'tools', kids: reItems('L', e, T).filter(x => x !== 'sep').map(x => Object.assign({}, x, { id: 're:' + x.id, kids: undefined })) }, 'sep', ...(free ? [{ id: 'up', label: '앞으로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '뒤로', icon: 'down', dim: i >= n - 1 }, 'sep'] : []), ...(T.ix === 'state' ? [] : [{ id: 'tg', label: '태그…', svg: 'tag', hint: (t => (t.length ? '#' + t[0] + (t.length > 1 ? ` +${t.length - 1}` : '') : ''))(BView.tgOf(e)) }, 'sep']), { id: 'del', label: `이 ${T.ent} 지우기`, icon: 'trash', danger: true }], Math.max(8, r.right - 200), r.bottom + 4);
    if (!V) return; if (pick && pick.startsWith('re:')) { reFrom('L', pick.slice(3), btn); return; } if (pick === 'up') moveEnt(e.id, -1); else if (pick === 'down') moveEnt(e.id, 1); else if (pick === 'del') delEnt(e.id); else if (pick === 'tg') BView.askTag(e.id, btn.isConnected ? btn : $('.dx-pg.l .bk-emore', V.root));
  }
  async function itMenu(btn) {
    const c = cur(), e = c.e, it = c.it; if (!e || !it) return; const r = btn.getBoundingClientRect(), T = c.T, i = c.ii, n = e.its.length;
    const others = c.O.filter(x => x !== e).slice(0, 30).map(x => ({ id: 'to:' + x.id, label: one(x.h) || `이름 없는 ${T.ent}` }));
    const pick = await U.menu([{ header: `${T.it} ${num(i)}` }, { id: 're', label: own(it) ? '이 쪽만의 짜임' : '이 쪽만 새로 짜기', icon: 'tools', kids: reItems('R', it, T).filter(x => x !== 'sep').map(x => Object.assign({}, x, { id: 're:' + x.id, kids: undefined })) }, 'sep', { id: 'up', label: '앞으로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '뒤로', icon: 'down', dim: i >= n - 1 }, { id: 'to', label: `다른 ${T.ent}${ro(T.ent)}`, icon: 'fwd', dim: !others.length, kids: others }, 'sep', { id: 'del', label: `이 ${T.it} 지우기`, icon: 'trash', danger: true }], Math.max(8, r.left), r.top - 150);
    if (!V || !pick) return; if (pick.startsWith('re:')) { reFrom('R', pick.slice(3), btn); return; } if (pick === 'up') moveIt(e.id, it.id, -1); else if (pick === 'down') moveIt(e.id, it.id, 1); else if (pick === 'del') delIt(e.id, it.id); else if (pick.startsWith('to:')) sendIt(e.id, it.id, pick.slice(3));
  }

  /* ---------- 그림 넣기 · 바꾸기 · 빼기 ---------- */
  async function addPics(files, target) {   // target: 'cover' | 'item'(지금 장의 그림 바꾸기) | null(빈 장이면 그 장에, 아니면 새 장으로)
    if (!V || !V.body) return; const fs = [...files].filter(f => /^image\//.test(f.type || '')); if (!fs.length) { U.toast('그림 파일만 넣을 수 있어요', 2600); return; }
    if (V.vw) { if (!cur().e) { U.toast(`그림은 ${tplB(V.body).ent}${eulOf(tplB(V.body).ent)} 펼친 쪽에 붙여 주세요`, 3200); return; } commit(); V.vw = ''; }   // 모아 보는 쪽에서 붙여넣으면 고른 것을 펼쳐 거기에
    commit(); const wid = V.wid; let c = cur(); if (!c.e) { addEnt(); c = cur(); } const eid = c.e.id; let iid = c.it ? c.it.id : null, first = true, n = 0;
    $('.dx', V.root).classList.add('bk-busy');
    for (const f of fs) {
      const im = await keep(f); if (!V || V.wid !== wid) return; if (!im) continue; const e = V.body.ents.find(x => x.id === eid); if (!e) break; n++;
      if (target === 'cover') { e.c = im; break; }
      const it = e.its.find(x => x.id === iid);
      if (first && it && (target === 'item' || !it.im)) { it.im = im; delete it.src; } else { const ni = { id: U.uid(), t: '', f: {}, im, at: Date.now() }; e.its.push(ni); iid = ni.id; }
      first = false;
    }
    if (!V || V.wid !== wid) return; $('.dx', V.root).classList.remove('bk-busy');
    if (!n) { U.toast('그림을 읽지 못했어요 — 다른 그림으로 해 보세요', 3200); return; }
    V.eid = eid; V.iid = iid; sprout(V.body.ents.find(x => x.id === eid)); touch(); paintAll();
  }
  async function picMenu(btn, target) {
    const c = cur(), e = c.e; if (!e) return; const o = target === 'cover' ? e : c.it, key = target === 'cover' ? 'c' : 'im'; if (!o) return; const r = btn.getBoundingClientRect(), im = o[key];
    const live = target !== 'cover' && srcLive(o);
    const pick = await U.menu([...(im && !im.g ? [{ id: 'view', label: live ? '묶음에서 크게 보기' : '크게 보기', icon: 'full' }] : []), { id: 'pick', label: im ? '다른 그림으로' : '그림 고르기', icon: 'image' }, ...(im ? [{ id: 'rm', label: '그림 빼기', icon: 'x' }] : [])], Math.max(8, r.left), r.bottom + 4);
    if (!V || !pick) return;
    if (pick === 'view') { if (live) goSrc(); else viewPic(im, one(target === 'cover' ? e.h : o.t)); }
    else if (pick === 'pick') { const fs = await pickFiles(false); if (fs.length) addPics(fs, target); }
    else if (pick === 'rm') { commit(); const was = o[key], ws = o.src; delete o[key]; if (key === 'im') delete o.src; touch(); paintAll(); const wid = V.wid; U.toast('그림을 뺐어요', 5000, { label: '되돌리기', fn: () => { o[key] = was; if (ws) o.src = ws; saveSoon(wid); if (V && V.wid === wid) paintAll(); } }); }
  }

  /* ---------- 틀 손보기 · 틀 바꾸기 ---------- */
  const sideOf = pg => (pg && pg.classList.contains('r') ? 'R' : 'L');
  // v9.16 지금 손보는 짜임 — ‘모든 쪽’이면 책의 틀, ‘이 쪽만’이면 그 쪽의 것(처음 손대는 순간 지금 모양을 베껴 만듦 — 제목도 지금 보이는 대로)
  const KEY = ['fr', 'fx', 'nm', 'z', 'zx'], snapO = o => { const r = {}; KEY.forEach(k => { if (o[k] != null) r[k] = jc(o[k]); }); return r; }, putO = (o, r) => KEY.forEach(k => { if (r[k] != null) o[k] = jc(r[k]); else delete o[k]; });
  function mkOwn(side, o) { if (!own(o)) { o.fr = { F: V.body[side].map(d => Object.assign(jc(d), { n: fnm(d, o) })) }; delete o.nm; } return o.fr; }
  const zSwap = (o, id, d) => { const L = o.z, i = L.findIndex(x => x.id === 'f:' + id); let j = i + d; while (L[j] && L[j].t !== 'f') j += d; if (i >= 0 && L[j]) [L[i], L[j]] = [L[j], L[i]]; };   // 조각으로 짠 쪽([편집]을 거친 쪽)은 조각 줄의 차례가 화면의 차례
  function setPic(side, o, on) {   // 그림 자리 — 빼기 · 다시 넣기
    const b = V.body, T0 = tplB(b), def = side === 'L' ? T0.cover || '' : 'plate', v = on ? (side === 'R' ? 'plate' : T0.cover || 'banner') : '';
    if (V.eds === 'me') { mkOwn(side, o).p = v; if (on && Array.isArray(o.zx)) o.zx = o.zx.filter(x => x !== (side === 'R' ? '@plate' : '@cover')); return; }
    const fp = Object.assign({}, b.fp); if (v === def) delete fp[side]; else fp[side] = v; if (Object.keys(fp).length) b.fp = fp; else delete b.fp;
  }
  function fieldAct(btn) {
    const pg = btn.closest('.dx-pg'), box = btn.closest('.bk-fd'), a = btn.dataset.fa; if (!pg) return; const side = sideOf(pg), o = ownerIn(side), me = V.eds === 'me', b = V.body; if (!o) return; commit();
    if (a === 'pic') { setPic(side, o, false); touch(); zRepaint(); return; } if (!box) return;
    const fr = me ? mkOwn(side, o) : null, list = me ? fr.F : b[side], i = list.findIndex(d => d.id === box.dataset.f); if (i < 0) return; const id = list[i].id;
    if (a === 'del') { const [d] = list.splice(i, 1); if (me) fr.X = (fr.X || []).filter(x => x.id !== id).concat(d); else b.X = (b.X || []).filter(x => x.id !== id).concat(Object.assign({}, d, { side })); }
    else { const dir = a === 'up' ? -1 : 1, j = i + dir; if (me && Array.isArray(o.z)) { zLayout(side, cur(), true); zSwap(o, id, dir); } if (j < 0 || j >= list.length) { if (me && Array.isArray(o.z)) { touch(); zRepaint(); } return; } const [d] = list.splice(i, 1); list.splice(j, 0, d); }
    touch(); zRepaint();
  }
  const KPH = { lead: '한 줄로', text: '여기에 써요', side: '옆에 덧붙이는 말', quote: '따옴표에 넣을 한 문장', check: '쓰고 Enter' };
  function addField(btn) {   // 팔레트 — 새 칸(그 자리에서 제목부터 고치게) · 뺀 칸 다시
    const side = btn.closest('.bk-pal').dataset.side === 'r' ? 'R' : 'L', o = ownerIn(side), b = V.body, me = V.eds === 'me'; if (!o) return; commit();
    if (btn.dataset.ak === 'pic') { setPic(side, o, true); touch(); zRepaint(); return; }
    let d = null; if (btn.dataset.ax) { d = backs(side, o).find(x => x.id === btn.dataset.ax); if (!d) return; d = jc(d); delete d.side; } else { const k = btn.dataset.ak; if (!KINDS[k]) return; d = { id: 'x' + U.uid(), k, n: KINDS[k], ph: KPH[k] || '' }; }
    if (me) { const fr = mkOwn(side, o); fr.F.push(d); if (fr.X) { fr.X = fr.X.filter(x => x.id !== d.id); if (!fr.X.length) delete fr.X; } if (Array.isArray(o.zx)) o.zx = o.zx.filter(x => x !== 'f:' + d.id); } else { b[side].push(d); if (b.X) b.X = b.X.filter(x => x.id !== d.id || x.side !== side); }
    touch(); zRepaint(); const x = $(`.bk-fd[data-f="${CSS.escape(d.id)}"]`, pgIn(side)); if (!x) return; x.scrollIntoView({ block: 'nearest' }); if (btn.dataset.ak) { const n = $('.cn', x); n.focus({ preventScroll: true }); getSelection().selectAllChildren(n); }
  }
  // [쪽 새로 짜기] · 머리의 ‘이 쪽만의 짜임’ · 쪽의 … 메뉴
  const tplKids = side => ORDER.filter(k => k !== V.body.tpl).map(k => ({ id: 't:' + k, label: `${TPL[k].n} 틀`, hint: TPL[k][side].map(d => d.n).slice(0, 3).join(' · ') }));
  const fkey = F => JSON.stringify(F.map(d => [d.id, d.n]));   // 지금 모양과 똑같으면 ‘전에 짜 둔 모양으로’를 보이지 않음(책 전체에 퍼뜨린 바로 뒤)
  const reItems = (side, o, T) => { const f = own(o), who = side === 'L' ? T.ent : T.it; return [{ id: 'now', label: f ? '고치기' : '지금 모양에서 고치기', icon: 'tools' }, { id: 'blank', label: '빈 쪽에서 새로', icon: 'paper' }, { id: 'tpl', label: '다른 틀의 쪽으로', icon: 'bookw', kids: tplKids(side) }, ...(o.fx && fkey(o.fx.F) !== fkey(defs(V.body, side, o)) ? [{ id: 'fx', label: '전에 짜 둔 모양으로', icon: 'restore' }] : []), ...(f || V.body.pv ? ['sep'] : []), ...(f ? [{ id: 'all', label: '이 짜임을 책 전체에', icon: 'layers', hint: `모든 ${who}` }, { id: 'off', label: '책의 틀로 되돌리기', icon: 'restore' }] : []), ...(V.body.pv ? [{ id: 'prev', label: '책 전체를 바로 앞의 짜임으로', icon: 'restore' }] : [])]; };
  // 책 전체를 바로 앞의 짜임으로(v9.16.1) — 틀 바꾸기 목록 · [쪽 새로 짜기]의 맨 아래
  const prevName = b => withNm(TPL[b.pv.tpl], b.pv.tpl === b.tpl ? b.nm : b.pv.nm).n;
  function goPrev() {
    if (!V || !V.body || !V.body.pv) return; commit(); const b = V.body, wid = V.wid, vw0 = V.vw, t0 = b.tpl, id = b.pv.me && b.pv.me.id, o0 = id && byId(b, id), was = { f: frameOf(b), pv: jc(b.pv), o: o0 ? snapO(o0) : null };
    swapFrame(b); if (b.tpl !== t0) V.vw = stay(b, V.vw); if (V.ed) V.eds = 'all'; flush(wid); paintAll();
    U.toast(`${t0 === b.tpl ? '책 전체를 바로 앞의 짜임으로' : `바로 앞의 ${tplB(b).n} 틀로`} 되돌렸어요 — 적어 둔 글은 그대로예요`, 8000, { label: '되돌리기', fn: () => { const bb = cache.get(wid); if (!bb) return; if (V && V.wid === wid) commit(); putFrame(bb, was.f); bb.pv = was.pv; const o = was.o && byId(bb, id); if (o) putO(o, was.o); flush(wid); if (V && V.wid === wid) { V.vw = vw0; paintAll(); } } });
  }
  async function reMenu(btn) {
    const pg = btn.closest('.dx-pg'), side = sideOf(pg), o = ownerIn(side), r = btn.getBoundingClientRect(); if (!o) return;
    const v = await U.menu([{ header: own(o) ? '이 쪽만의 짜임' : '이 쪽만 새로 짜기 — 다른 쪽은 그대로' }, ...reItems(side, o, cur().T)], Math.max(8, r.left - 6), r.bottom + 4); if (V && v) reDo(side, v);
  }
  function edMe() { V.zm = false; Zine.clear(); V.ed = true; V.eds = 'me'; }
  // 어디서 시작할지 — now 지금 모양 · blank 빈 쪽 · t:<틀> · fx 전에 짜 둔 것 · all 책 전체에 · off 책의 틀로
  function reDo(side, v) {
    if (!V || !V.body) return; commit(); const b = V.body, o = ownerIn(side), wid = V.wid; if (!o) return; const T0 = tplB(b), who = side === 'L' ? T0.ent : T0.it, was = snapO(o), oid = o.id;
    const undo = (more, un) => ({ label: '되돌리기', fn: () => { const bb = cache.get(wid), oo = bb && owners(bb, side, true).find(x => x.id === oid); if (un && bb) un(bb); if (oo) putO(oo, was); if (V && V.wid === wid) commit(); saveSoon(wid); if (V && V.wid === wid) paintAll(); } });
    if (v === 'now') { edMe(); paintAll(); return; } if (v === 'prev') { goPrev(); return; }
    if (v === 'all') {
      const f = own(o); if (!f) return; const w0 = frameOf(b), pv0 = b.pv, F0 = b[side]; b.pv = Object.assign(frameOf(b), { me: { id: oid, on: 1 } }); { const x = { F: jc(f.F) }; if (f.X) x.X = jc(f.X); if (f.p != null) x.p = f.p; o.fx = x; } const ids = new Set(f.F.map(d => d.id)), gone = F0.filter(d => !ids.has(d.id)).map(d => Object.assign({}, d, { side }));
      b[side] = jc(f.F); b.X = (b.X || []).filter(d => !(d.side === side && ids.has(d.id))).concat(gone); if (f.p != null) { const fp = Object.assign({}, b.fp), def = side === 'L' ? T0.cover || '' : 'plate'; if (f.p === def) delete fp[side]; else fp[side] = f.p; if (Object.keys(fp).length) b.fp = fp; else delete b.fp; } delete o.fr; if (V.ed) V.eds = 'all'; touch(); paintAll();
      U.toast(`이 짜임을 이 책의 모든 ${who}에 — 글은 그대로예요. 나중에도 책 이름 옆의 틀 단추에서 되돌려요`, 9000, undo('', bb => { putFrame(bb, w0); if (pv0) bb.pv = pv0; else delete bb.pv; })); return;
    }
    if (v === 'off') { const f = own(o); if (!f) return; const x = { F: f.F }; if (f.X) x.X = f.X; if (f.p != null) x.p = f.p; o.fx = x; delete o.fr; touch(); paintAll(); U.toast('이 쪽도 다시 책의 틀대로예요 — 짜 둔 모양은 [쪽 새로 짜기]에 남아 있어요', 7000, undo()); return; }
    // 새로 시작 — 전에 있던 칸(이 쪽에만 있던 것)은 뺀 칸으로 남김. 조각으로 꾸며 둔 것([편집])은 걷음
    const old = own(o), keep = old ? old.F.concat(old.X || []) : [], start = v === 'blank' ? { F: [], p: '' } : v === 'fx' ? o.fx : v.startsWith('t:') && TPL[v.slice(2)] ? { F: jc(TPL[v.slice(2)][side]), p: side === 'L' ? TPL[v.slice(2)].cover || '' : 'plate' } : null; if (!start) return;
    const ids = new Set(start.F.map(d => d.id)), X = (start.X || []).concat(keep.filter(d => !ids.has(d.id) && !b[side].some(y => y.id === d.id))).filter((d, i, A) => !ids.has(d.id) && A.findIndex(y => y.id === d.id) === i); o.fr = { F: jc(start.F) }; if (X.length) o.fr.X = jc(X); if (start.p != null) o.fr.p = start.p; delete o.nm; if (v === 'fx') delete o.fx; else { delete o.z; delete o.zx; }
    touch(); edMe(); paintAll(); pgIn(side).scrollTop = 0; U.toast(v === 'blank' ? '이 쪽을 비웠어요 — 적어 둔 글은 지워지지 않고, 칸을 다시 넣으면 돌아와요' : v === 'fx' ? '전에 짜 둔 모양이에요' : `${TPL[v.slice(2)].n} 틀의 짜임을 가져왔어요 — 이 쪽만 바뀌어요`, 7000, undo());
  }
  async function reFrom(side, v, btn) { if (v !== 'tpl') { reDo(side, v); return; } const r = btn.getBoundingClientRect(), k = await U.menu([{ header: '다른 틀의 쪽 짜임으로' }, ...tplKids(side)], Math.max(8, r.left - 120), r.bottom + 4); if (V && k) reDo(side, k); }
  async function ownAct(btn) {   // 쪽 머리 아래 띠의 단추
    const side = btn.closest('.bk-own').dataset.side, a = btn.dataset.oa; if (a === 'me') { commit(); V.eds = 'me'; paintAll(); return; }
    if (a !== 'tpl') { reDo(side, a); return; } const r = btn.getBoundingClientRect(), v = await U.menu([{ header: '다른 틀의 쪽 짜임으로' }, ...tplKids(side)], Math.max(8, r.left), r.bottom + 4); if (V && v) reDo(side, v);
  }
  async function tplMenu(btn) {
    const b = V.body, r = btn.getBoundingClientRect();
    const pick = await U.menu([{ header: '틀 바꾸기 — 적어 둔 글은 그대로' }, ...ORDER.map(k => ({ id: k, label: TPL[k].n + ' 틀', on: b.tpl === k, hint: `${TPL[k].ent} · ${TPL[k].it}` })), 'sep', ...(b.pv ? [{ id: '~prev', label: '바로 앞의 짜임으로', icon: 'restore', hint: `${prevName(b)} 틀` }] : []), { id: '~same', label: '이 틀 그대로 빈 책 하나 더', icon: 'plus', hint: '칸 · 이름 · 종이까지' }], Math.max(8, r.left), r.bottom + 4);
    if (V && pick === '~same') {   // 손본 틀을 다른 책에도 — 칸(이름 · 차례 · 더한 것)만 가져가고 내용은 비움
      commit(); const w = S.items[V.wid]; if (!w || !S.zones[w.zone]) return; const fr = lookTo(b, { L: jc(b.L), R: jc(b.R), X: jc(b.X || []) }), nm = `${w.name || tplB(b).n} 2`.slice(0, 80), z = w.zone, t = b.tpl;
      close(); create(z, t, { name: nm, frame: fr }); U.toast(`같은 틀의 빈 책을 만들었어요 — ‘${nm}’ · 이름은 윗줄에서 바로 바꿔요`, 4200); return;
    }
    if (V && pick === '~prev') { goPrev(); return; }
    if (!V || !pick || pick === b.tpl || !TPL[pick]) return; if (b.pv && b.pv.tpl === pick) { goPrev(); return; }   // 방금 떠나온 틀을 다시 고르면 손본 그대로(전에는 맨 처음 칸으로 돌아갔음)
    commit(); const was = { f: frameOf(b), pv: b.pv }, wid = V.wid, vw0 = V.vw; b.pv = frameOf(b); b.tpl = pick; delete b.fp; b.L = jc(TPL[pick].L); b.R = jc(TPL[pick].R); b.X = []; delete b.nm; if (pick === 'quest') b.qv = 2; V.vw = stay(b, V.vw); flush(wid); paintAll();
    U.toast(`${TPL[pick].n} 틀로 바꿨어요 — 같은 칸의 글은 그대로 보이고, 이 틀에 없는 칸의 글은 지워지지 않고 남아 있어요`, 8000, { label: '되돌리기', fn: () => { const bb = cache.get(wid); if (!bb) return; if (V && V.wid === wid) commit(); putFrame(bb, was.f); if (was.pv) bb.pv = was.pv; else delete bb.pv; flush(wid); if (V && V.wid === wid) { V.vw = vw0; paintAll(); } } });
  }

  /* ---------- 넘기기 · 찾기 ---------- */
  function goEnt(id, iid) { if (!V) return; commit(); const e0 = V.vw ? '' : V.eid; setTimeout(() => roll(e0), 0); V.vw = V.rt = ''; V.lg = null; V.eid = id; V.iid = iid || null; paintAll(); }
  function turn(d) {
    if (!V || !V.body) return; const c = cur(), e = c.e, VT = views(c.T), Q = pagesOf(c.T, c.O);
    if (V.vw) { const i = VT.indexOf(V.vw) + d; if (i < 0) return; if (VT[i]) goView(VT[i]); else if (Q[0]) goEnt(Q[0].id, null); return; }   // v9.15 목록 → 예정 → 퀘스트 하나씩
    if (!e) return; const n = e.its.length, qi = Q.indexOf(e);
    if (d > 0) { const nx = qi < 0 ? Q[0] : Q[qi + 1]; if (c.ii < n - 1) goEnt(e.id, e.its[c.ii + 1].id); else if (nx) goEnt(nx.id, null); }
    else if (c.ii > 0) goEnt(e.id, e.its[c.ii - 1].id); else if (qi > 0) { const p = Q[qi - 1]; goEnt(p.id, (p.its[p.its.length - 1] || {}).id || null); } else if (VT.length) goView(VT[VT.length - 1]);
  }
  async function findMenu(btn) {
    const c = cur(), r = btn.getBoundingClientRect(); if (!c.O.length) return;
    const pick = await U.menu([{ header: `${c.T.ent} 찾기` }, ...c.O.slice(0, 200).map(e => ({ id: e.id, label: one(e.h) || `이름 없는 ${c.T.ent}`, hint: e.its.length ? fmt(e.its.length) : '', on: e === c.e, ...(c.T.ix === 'state' ? { ihtml: BView.sIc(stOf(e)) } : {}) }))], Math.max(8, r.right - 260), r.bottom + 4);
    if (V && pick) jump(pick);
  }
  function rand() { const c = cur(), L = pagesOf(c.T, c.O); if (!L.length) return; const e = L[Math.floor(Math.random() * L.length)], it = e.its.length ? e.its[Math.floor(Math.random() * e.its.length)] : null; goEnt(e.id, it ? it.id : null); }

  /* ---------- 온 곳으로 · 돌아오기 ---------- */
  function hidePill() { if (pill) { pill.remove(); pill = null; } }
  function showPill() {
    hidePill(); if (!BK) return;
    pill = el(`<div class="dx-ret bk-ret" role="status"><button type="button" class="dx-retb" title="보던 책으로 — 그 자리 그대로">${ic('back')}<span>책으로 돌아가기</span></button><button type="button" class="dx-retx" aria-label="돌아갈 자리 잊기" title="닫기 — 돌아갈 자리를 잊어요">${ic('x')}</button></div>`);
    pill.addEventListener('click', ev => { if (ev.target.closest('.dx-retx')) { BK = null; hidePill(); } else if (ev.target.closest('.dx-retb')) back(); });
    $$('body > .dx-ret:not(.bk-ret)').forEach(x => x.remove()); document.body.appendChild(pill);
  }
  const backLabel = () => (BK ? '책' : '');
  function leave() { if (!V) return; commit(); BK = { wid: V.wid, eid: V.eid, iid: V.iid, star: V.star }; close(); showPill(); }
  function back() { if (!BK) return; const b = BK; BK = null; hidePill(); if (typeof Shots !== 'undefined' && Shots.view) Shots.close(); if (S.items[b.wid]) open(b.wid, { ent: b.eid, it: b.iid, star: b.star, restore: true }); }
  const srcLive = it => !!(it && it.im && it.im.sw && it.src && typeof Shots !== 'undefined' && S.items[it.src.w] && !S.items[it.src.w].trashed);   // 담아 온 장이고 그 묶음이 아직 있음
  async function goSrc() {
    const c = cur(), it = c.it; if (!it || !it.src || typeof Shots === 'undefined') return; const w = S.items[it.src.w]; if (!w || w.trashed) { U.toast('담아 온 묶음이 지금은 없어요 — 그림과 글은 이 책에 그대로 있어요', 4200); return; }
    let has = true; try { const sb = await Shots.load(w.id); has = !!(sb && sb.pages.some(p => p.id === it.src.p)); } catch (e) { has = true; }   // 그 장을 묶음에서 뺐을 수도
    if (!V) return; leave(); Shots.open(w.id, has ? it.src.p : undefined); if (!has) U.toast('그 장은 묶음에서 빠졌어요 — 그림과 글은 이 책에 그대로 있어요', 4600);
  }

  /* ---------- 여닫기 ---------- */
  function onKey(ev) {
    if (!V || document.querySelector('body > .menu, .vb-lb') || $$('.backdrop').some(b => b !== V.root)) return;
    if (document.querySelector('body > .vb-whp, body > .bv-tp')) return;   // v9.15 작은 달력 · 태그 창이 떠 있으면 글쇠는 그쪽이
    const t = ev.target, typing = !!(t && t.matches && t.matches('input, textarea, [contenteditable]'));
    if (V.vw && V.body && (typing || ev.key !== 'Escape') && BView.key(ev, typing)) return;
    if (V.zm && V.body && Zine.key(ev, typing)) return;   // v9.11 편집 — Ctrl+Z · Delete · Esc(고른 것 풀기)
    if (ev.key === 'Escape') { if (ev.isComposing || ev.keyCode === 229) return; ev.preventDefault(); ev.stopPropagation(); if (typing) { t.blur(); $('.dx', V.root).focus({ preventScroll: true }); } else if (V.ed) { V.ed = false; paintAll(); } else if (V.zm) zMode(false); else close(); return; }
    if (typing) {
      if (ev.key !== 'Enter' || ev.isComposing || ev.keyCode === 229) return;
      if (t.matches('.dx-h1, .bk-kick, .dx-t, .bk-name, .cn, .nm, .bk-tr input, .bk-ck .t')) { ev.preventDefault(); if (t.matches('.bk-ck .t')) { const n = $('.bk-cknew', t.closest('.bk-fd')); if (n) n.focus(); } else if (t.matches('.bk-tr .k')) $('.v', t.parentElement).focus(); else t.blur(); }
      else if (t.matches('.bk-cknew')) { ev.preventDefault(); const v = one(t.value); if (!v) return; const box = t.closest('.bk-fd'); $('.bk-ck', box).insertAdjacentHTML('beforeend', ckRow({ id: U.uid(), t: v, d: 0 })); t.value = ''; ckCount(box); commit(); fadeY(box.closest('.dx-pg')); }
      return;
    }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') { ev.preventDefault(); turn(1); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); turn(-1); }
  }
  function onPaste(ev) {
    if (!V || !V.root.isConnected || document.querySelector('body > .menu, .vb-lb') || $$('.backdrop').some(b => b !== V.root)) return;
    const fs = [...((ev.clipboardData && ev.clipboardData.files) || [])].filter(f => /^image\//.test(f.type || '')); if (!fs.length) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); if (V.zm && Zine.sel) { Zine.putImage(fs[0]); return; }   // v9.11 편집 중 조각을 고른 채 붙여넣으면 그 자리에 그림 조각
    addPics(fs, null);
  }
  function wire(root) {
    root.addEventListener('pointerdown', ev => { if (ev.target === root) close(); });
    root.addEventListener('click', ev => {
      const t = ev.target; if (!V || !V.body) return; const q = s => t.closest(s);
      if (BView.click(ev)) return;   // v9.15 모아 보는 쪽 · 의뢰서의 네 칸
      if (q('.dx-x')) { close(); return; }
      if (q('.bk-add') || q('.bk-add2')) { addEnt(); return; }
      if (q('.bk-fillsmp')) { fillSample(); return; }
      if (q('.bk-edend')) { commit(); V.ed = false; paintAll(); return; }
      if (V.vw && q('.bk-edit, .bk-zed')) { const c = cur(), e = c.e || pagesOf(c.T, c.O)[0] || c.O[0]; if (!e) { U.toast(`${c.T.ent}${eulOf(c.T.ent)} 하나 쓴 뒤에 켤 수 있어요`, 2800); return; } goEnt(e.id, null); }   // 편집 · 틀 손보기는 펼친 쪽에서 — 고른 것을 펼쳐서 켬
      if (q('.bk-edit')) { commit(); V.ed = !V.ed; if (V.ed) { V.zm = false; Zine.clear(); const c = cur(); V.eds = own(c.e) || own(c.it) ? 'me' : 'all'; } paintAll(); return; }
      { const x = q('.bk-eds [data-eds]'); if (x) { letGo(); commit(); V.eds = x.dataset.eds; paintAll(); return; } } { const x = q('[data-oa]'); if (x) { letGo(); ownAct(x); return; } }
      if (q('.bk-zend')) { zMode(false); return; } if (q('.bk-zed')) { zMode(!V.zm); return; }
      if (q('.bk-zadd')) { Zine.palette(); return; } if (q('.bk-zstk')) { Zine.stick(); return; } if (q('.bk-zpaper')) { Zine.paper(); return; } if (q('.bk-zundo')) { ZH.undo(); return; }
      if (q('.bk-star')) { commit(); V.star = !V.star; paintAll(); return; }
      if (q('.bk-rand')) { rand(); return; }
      { const b = q('.bk-find'); if (b) { findMenu(b); return; } } { const b = q('.bk-tplb'); if (b) { tplMenu(b); return; } }
      if (q('.dx-prev')) { turn(-1); return; } if (q('.dx-next')) { turn(1); return; }
      { const tb = q('.dx-tabs button'); if (tb) { if (tb.dataset.vw) { goView(tb.dataset.vw, true); return; } const c = cur(); let e = null; if (tb.dataset.c) e = c.O.find(x => one(x.h) && choOf(x.h) === tb.dataset.c); else if (tb.dataset.st) e = c.O.find(x => stOf(x) === tb.dataset.st); else e = c.O[+tb.dataset.n]; if (e) goEnt(e.id, null); return; } }
      { const ob = q('[data-only]'); if (ob) { ev.stopImmediatePropagation(); onlyToggle(ob); return; } }
      { const x = q('[data-tall]'); if (x) { letGo(); const o = ownerIn(sideOf(x.closest('.dx-pg'))); if (o) titleAll(V.wid, sideOf(x.closest('.dx-pg')), o.id, x.closest('.bk-fd').dataset.f); return; } } { const x = q('[data-re]'); if (x) { letGo(); reMenu(x); return; } }
      { const fa = q('[data-fa]'); if (fa) { fieldAct(fa); return; } } { const af = q('.bk-pal [data-ak], .bk-pal [data-ax]'); if (af) { letGo(); addField(af); return; } }
      { const li = q('.dx-ol [data-i], .bk-strip [data-i]'); if (li) { const c = cur(); if (c.e && c.e.its[+li.dataset.i]) goEnt(c.e.id, c.e.its[+li.dataset.i].id); return; } }
      if (q('.bk-addit') || q('.bk-addit2')) { addIt(); const tt = $('.dx-pg.r .dx-t', V.root); if (tt) tt.focus(); return; }
      if (q('.bk-est')) { const c = cur(); if (c.e) { commit(); if (c.e.st) delete c.e.st; else c.e.st = 1; touch(); paintAll(); } return; }
      { const b = q('.bk-emore'); if (b) { entMenu(b); return; } } { const b = q('.bk-itmore'); if (b) { itMenu(b); return; } }
      { const sb = q('.bk-st button'); if (sb) { const c = cur(); if (c.e) setSt(c.e.id, sb.dataset.s); return; } }
      { const cv = q('[data-cv]'); if (cv) { const c = cur(); if (V.zm && c.e && c.e.c && cv.closest('.zb')) return;   /* v9.11 편집 중에는 틀의 그림을 눌러도 메뉴 · 크게 보기 없이 그 조각이 골라짐(zine.js) */ if (c.e && c.e.c) picMenu(cv, 'cover'); else pickFiles(false).then(fs => { if (fs.length) addPics(fs, 'cover'); }); return; } }
      if (q('[data-slot]')) { pickFiles(true).then(fs => { if (fs.length) addPics(fs, null); }); return; }
      { const pl = q('[data-plate]'); if (pl) { const c = cur(); if (V.zm && c.it && c.it.im && !c.it.im.g && pl.closest('.zb')) return; if (c.it && c.it.im && !c.it.im.g) { if (srcLive(c.it)) goSrc(); else viewPic(c.it.im, one(c.it.t)); } else if (c.it) pickFiles(false).then(fs => { if (fs.length) addPics(fs, 'item'); }); return; } }   // 담아 온 장의 그림은 작은 그림이라 — 묶음의 그 장(원본)으로(사전과 같은 길)
      { const pb = q('[data-pic]'); if (pb) { picMenu(pb, 'item'); return; } }
      if (q('[data-go]')) { goSrc(); return; }
      if (q('.bk-itst')) { const c = cur(); if (c.it) { commit(); if (c.it.st) delete c.it.st; else c.it.st = 1; touch(); paintAll(); } return; }
      if (q('.bk-tradd')) { const box = q('.bk-fd'); $('.bk-tb', box).insertAdjacentHTML('beforeend', tbRow('', '')); const k = $('.bk-tb .bk-tr:last-child .k', box); if (k) k.focus(); fadeY(box.closest('.dx-pg')); return; }
      { const x = q('.bk-tr .x'); if (x) { const box = q('.bk-fd'); const tr = x.closest('.bk-tr'), k = one($('.k', tr).value); tr.remove(); commit(); if (V.ed && V.eds !== 'me' && k && !own(ownerIn(sideOf(box.closest('.dx-pg'))))) { rowAll(V.body, sideOf(box.closest('.dx-pg')), box.dataset.f, k, ''); touch(); } fadeY(box.closest('.dx-pg')); return; } }
      { const cb = q('.bk-ck .b'); if (cb) { const li = cb.closest('li'), on = !li.classList.contains('on'); li.classList.toggle('on', on); cb.setAttribute('aria-checked', String(on)); ckCount(q('.bk-fd')); commit(); return; } }
      { const x = q('.bk-ck .x'); if (x) { const box = q('.bk-fd'); x.closest('li').remove(); ckCount(box); commit(); return; } }
    });
    root.addEventListener('mousedown', ev => { if (ev.target.closest && ev.target.closest('[data-only]')) ev.preventDefault(); });   // [이 쪽만]을 누를 때 제목 칸이 먼저 닫히지 않게(닫히면 쓰던 제목이 책 전체로 감)
    root.addEventListener('pointerover', ev => { const c = ev.target.closest && ev.target.closest('.bk-fd > .dx-cap, .bk-fd > .bk-sh'); if (c && !c.contains(ev.relatedTarget)) fitPl(c); });
    root.addEventListener('focusin', ev => { const t = ev.target; if (!t.matches) return; if (t.matches('.cn')) fitPl(t.parentElement); if (t.matches('.bk-tr .k')) t.dataset.k0 = t.value; else if (t.matches('.dx-h1')) t._was = t.textContent; });
    root.addEventListener('input', ev => { const t = ev.target; if (t.tagName === 'TEXTAREA') grow(t); const pg = t.closest && t.closest('.dx-pg'); if (pg) { fadeY(pg); if (!V || !V.vw) later(); } });
    root.addEventListener('focusout', ev => {
      const t = ev.target; if (!V || !V.body || V.busy || !t.matches) return;
      if (t.matches('.bk-name')) { const w = S.items[V.wid], nv = one(t.textContent).slice(0, 80); if (!w) return; if (!nv) { t.textContent = w.name || tplOf(w).n; return; } if (nv !== (w.name || '')) { tx('책 이름', put => put('items', V.wid, Object.assign({}, S.items[V.wid], { name: nv })), { quiet: true }); $$('.dx-pg.l .dx-rh span', V.root).forEach(x => { x.textContent = nv; }); } return; }
      if (t.matches('.cn')) { titleDone(t); return; } if (t.matches('.nm')) { nameDone(t); return; }
      if (!t.closest('.dx-pg') || V.vw) return;
      let ch = commit(); if (t.matches('.bk-tr .k')) rowNamed(t);
      if (t.matches('.dx-h1') && t._was != null && t._was !== t.textContent) { const c = cur(); if (c.T.ix === 'state' && c.e && BView.reread(c.e, 0, c.T)) { ch = true; t.textContent = c.e.h; const x = $('.dx-pg.l .bv-stw', V.root); if (x) x.outerHTML = BView.strip(c.e); touch(); } t._was = t.textContent; }   // v9.16 퀘스트 이름에 쓴 ‘#태그 · 금요일까지’도 알아들음(예정의 줄과 같게)
      if (ch && t.matches('.dx-h1')) { const c = cur(); paintTabs(c); paintTurn(c); $$('.dx-pg.r .dx-rh span', V.root).forEach(x => { if (c.e && c.it) x.textContent = `${one(c.e.h) || c.T.ent} ${num(c.ii)} / ${num(c.e.its.length - 1)}`; }); const i = $('.dx-pg.l .dx-rh i', V.root); if (i && c.T.ix === 'abc') i.textContent = one(c.e.h) ? (choOf(c.e.h) === 'A' ? 'A–Z · 숫자' : choOf(c.e.h)) : ''; }
      if (ch && t.matches('.dx-t')) { const c = cur(), b = $(`.dx-pg.l [data-i="${c.ii}"] span`, V.root); if (b && c.it && b.firstChild && b.firstChild.nodeType === 3) b.firstChild.nodeValue = itLine(c.it) + ' '; }
    });
    $$('.dx-pg', root).forEach(p => p.addEventListener('scroll', () => fadeY(p), { passive: true }));
    // 그림 끌어 놓기 — 얼굴 · 배너 위면 그 자리에, 그림 칸 위면 그 장의 그림으로, 그 밖은 새 장으로
    const hasFiles = ev => !!ev.dataTransfer && [...(ev.dataTransfer.types || [])].includes('Files'); let dn = 0;
    root.addEventListener('dragenter', ev => { if (!hasFiles(ev)) return; ev.preventDefault(); dn++; $('.dx', root).classList.add('bk-over'); });
    root.addEventListener('dragover', ev => { if (!hasFiles(ev)) return; ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; });
    root.addEventListener('dragleave', ev => { if (!hasFiles(ev)) return; dn = Math.max(0, dn - 1); if (!dn) $('.dx', root).classList.remove('bk-over'); });
    root.addEventListener('drop', ev => { if (!hasFiles(ev)) return; ev.preventDefault(); ev.stopPropagation(); dn = 0; $('.dx', root).classList.remove('bk-over'); if (!V || !V.body) return; const t = ev.target, fs = [...ev.dataTransfer.files]; if (V.zm && Zine.sel && fs[0] && /^image\//.test(fs[0].type || '')) { Zine.putImage(fs[0]); return; } addPics(fs, t.closest && t.closest('[data-cv]') ? 'cover' : t.closest && t.closest('[data-plate], [data-slot]:not(.big)') ? 'item' : null); });
    Zine.wire(root, ZH); BView.wire(root, BH);
  }
  async function open(wid, o = {}) {
    const w = S.items[wid]; if (!isBook(w)) return; if (V) close();
    if (!o.restore) { BK = null; hidePill(); }
    const root = el(`<div class="backdrop dx-bd bk-bd"><div class="dx bk bkz" role="dialog" tabindex="-1">
      <header class="dx-bar"><b class="dx-ti bk-name" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="책 이름 — 누르면 바로 고쳐요" title="누르면 책 이름을 바로 고쳐요"></b>
        <button type="button" class="bk-tplb" title="틀 바꾸기 — 적어 둔 글은 그대로, 쪽의 짜임만 바뀌어요">${ic('bookw')}<span></span>${ic('chevron')}</button><span class="dx-sub"></span><span class="dx-sp"></span>
        <button type="button" class="ibtn primary bk-add">${ic('plus')}<span></span></button>
        <button type="button" class="ibtn bk-find" title="찾기 — 이름으로 바로">${ic('search')}<span>찾기</span></button>
        <button type="button" class="ibtn bk-rand" title="아무 데나 펴기">${ic('swap')}<span>아무 데나 펴기</span></button>
        <button type="button" class="ibtn bk-star" aria-pressed="false" title="별표한 것만">${ic('star')}<span>별표한 것만</span></button>
        <button type="button" class="ibtn bk-zed" aria-pressed="false" title="편집 — 이 쪽에 조각을 넣고 · 옮기고 · 꾸며요(구분선 · 그림 · 붙임쪽지 · 스티커 …)">${ic('edit')}<span>편집</span></button>
        <button type="button" class="ibtn bk-edit" aria-pressed="false" title="틀 손보기 — 부르는 이름 · 칸의 차례 · 더하기 · 빼기">${ic('tools')}<span>틀 손보기</span></button>
        <button type="button" class="ibtn dx-x" aria-label="닫기" title="닫기 (Esc)">${ic('x')}</button></header>
      <div class="bk-edbar" hidden>${ic('tools')}<div class="bk-eds" role="radiogroup" aria-label="어디를 고칠지"><button type="button" role="radio" data-eds="all" title="이 책의 모든 쪽을 함께">모든 쪽</button><button type="button" role="radio" data-eds="me" title="지금 펼친 쪽만 — 다른 쪽은 그대로">이 쪽만</button></div><span></span><div class="bk-nms" role="group" aria-label="부르는 이름"><em>부르는 이름</em>${[['n', '틀', '틀 이름 — 표지와 윗줄에 보여요'], ['ent', '왼쪽 쪽', '왼쪽 쪽 하나를 부르는 이름 — ＋ 단추 · 표지 · 찾기에 보여요'], ['it', '오른쪽 쪽', '오른쪽 쪽 하나를 부르는 이름 — 목록 · 그림 아래 · 표지에 보여요']].map(([k, l, tip]) => `<span class="nl">${l}<b class="nm" data-nm="${k}" ${CEP} aria-label="${tip}" title="${tip}"></b></span>`).join('')}</div><button type="button" class="ibtn primary bk-edend">${ic('check')}<span>완료</span></button></div>
      <div class="bk-edbar bk-zbar" hidden>${ic('edit')}<button type="button" class="ibtn bk-zadd" title="조각 넣기 — 글 · 그림 · 꾸밈 · 쓸모">${ic('plus')}<span>넣기</span></button><button type="button" class="ibtn bk-zstk" title="스티커 서랍 — 구분선 · 도장 · 스티커 · 스티커 제작">${ic('star')}<span>스티커</span></button><button type="button" class="ibtn bk-zpaper" title="쪽 꾸미기 — 종이 색 · 글자 색(이 책의 모든 쪽에)">${ic('paper')}<span>쪽 꾸미기</span></button><button type="button" class="ibtn bk-zundo" title="되돌리기 (Ctrl+Z)">${ic('restore')}<span>되돌리기</span></button><span class="sp"></span><button type="button" class="ibtn primary bk-zend" title="편집 완료">${ic('check')}<span>완료</span></button></div>
      <div class="dx-book"><section class="dx-pg l" aria-label="표제"></section><section class="dx-pg r" aria-label="그림과 글"></section><nav class="dx-tabs" aria-label="색인"></nav></div>
      <footer class="dx-turn"><button type="button" class="dx-prev" aria-label="앞으로 넘기기" title="앞 (←)">${ic('back')}</button><i class="dx-pos"></i><button type="button" class="dx-next" aria-label="다음으로 넘기기" title="다음 (→ · 스페이스)">${ic('fwd')}</button><em class="dx-hint"></em></footer>
    </div></div>`);
    document.body.appendChild(root);
    V = { root, wid, body: null, eid: o.ent || null, iid: o.it || null, star: !!o.star, ed: false, eds: 'all', t: 0, zm: false, hist: [], zp: { L: {}, R: {} }, zskip: [], zc: null, mk: null, zkeep: false, vw: '', draft: '', rt: '', lg: null, gap: 0 };   // rt · lg = 모아 보는 쪽의 오른쪽에 펴 둔 종이(길게 쓰기) · gap = 맨 끝의 빈칸(bview.js)
    wire(root); document.addEventListener('keydown', onKey, true); document.addEventListener('paste', onPaste, true);
    $('.dx', root).focus({ preventScroll: true });
    await renew(wid); const b = await load(wid); if (!V || V.wid !== wid || V.root !== root) return; V.body = b;
    { const T = tplB(b), en = o.ent ? b.ents.find(x => x.id === o.ent) : null; if (!o.add) V.vw = views(T).includes(o.view) && (b.ents.length || o.view === 'plan') ? o.view : en ? (planOn(T) && stOf(en) === 'plan' && !o.it && !o.restore ? 'plan' : '') : home(b); if (!o.add && !V.vw && !en) { const p = pagesOf(T, order(b, V.star))[0]; if (p) V.eid = p.id; } }   // v9.17 그냥 펴면 첫 쪽(적어만 둔 것은 건너뜀) · view로 목록이나 쏟아 적는 쪽부터
    if (o.add) addEnt(); else paintAll(); const en0 = o.ent;
    if (V.vw === 'list' && en0) { const x = $('.dx-pg.l .bv-row.sel', root); if (x) x.scrollIntoView({ block: 'center' }); }
    if (V.vw === 'plan') { if (o.focus || !b.ents.length) BView.focusNew(); else if (V.eid) { const x = $(`.bv-ln[data-e="${CSS.escape(V.eid)}"]`, root); if (x) x.scrollIntoView({ block: 'center' }); } }
  }
  const letGo = () => { const a = document.activeElement; if (V && a && a.matches && a.matches('.cn, .nm, .bk-name') && V.root.contains(a)) a.blur(); };   // 쓰던 이름이 있으면 닫기 전에 받음(바탕을 눌러 닫을 때는 칸이 먼저 닫히지 않음)
  function close() { if (!V) return; letGo(); Zine.clear(); BView.tagClose(); When.closePicker(); if (V.body) { commit(); flush(V.wid); } document.removeEventListener('keydown', onKey, true); document.removeEventListener('paste', onPaste, true); V.root.remove(); V = null; }
  window.addEventListener('pagehide', () => { if (V && V.body) { letGo(); commit(); flush(V.wid); } });

  /* ---------- 담기 — 장면 묶음의 장을 책으로(글은 베껴 담고 · 작은 그림은 함께 쓰고 · 온 곳으로 가는 길을 남김) ---------- */
  const coverMini = w => { const cv = (w.cv || []).slice(0, 3), T = tplOf(w); return `<span class="bk-pc"><i class="hd">${esc(T.n)}</i>${cv.length ? cv.map(c => `<u><b>${esc(c.h || '…')}</b></u>`).join('') : '<u class="e"></u><u class="e"></u>'}</span>`; };
  function pickBook(list, o = {}) {
    const B = books().sort((a, z) => (z.createdAt || 0) - (a.createdAt || 0)), n = list.length;
    const thumbs = list.slice(0, 5).map(x => `<i class="pg">${picHtml(x.im)}</i>`).join('') + (n > 5 ? `<em>+${fmt(n - 5)}</em>` : '');
    return U.dialog({ title: `책에 담기 — 고른 ${fmt(n)}장`, text: '어느 책에 담을지 골라요. 한 줄 · 메모는 베껴 담고(책에서 고쳐도 묶음은 그대로), 그림은 묶음의 것을 함께 써요.', wide: true, cls: 'bk-pick bk-take', cancel: false, ok: '닫기',
      body: `<div class="bk-tk"><div class="bk-tkl"><span class="bk-tkp">${thumbs}</span><b>고른 ${fmt(n)}장</b></div><i class="bk-tka" aria-hidden="true"></i><div class="bk-tkr"><div class="bk-tks" role="list">${B.map(w => `<button type="button" class="bk-tkb" role="listitem" data-w="${esc(w.id)}">${coverMini(w)}<b>${esc(w.name || tplOf(w).n)}</b><em>${esc(subText(w))} · ${esc((M.SPN[M.itemSpace(w)] || ''))}</em></button>`).join('')}<button type="button" class="bk-tkb new" role="listitem" data-new><span class="bk-pc n">${ic('plus')}</span><b>새 책 만들기</b><em>${esc(o.zoneName ? `‘${o.zoneName}’ 구역에` : '지금 구역에')}</em></button></div></div></div>`,
      onMount: (d, done) => { hydrate(d); const tks = $('.bk-tks', d); if (tks) { tks.addEventListener('scroll', () => fadeY(tks), { passive: true }); requestAnimationFrame(() => fadeY(tks)); }   // 책이 많으면 굴림 — 막대 대신 끝을 흐리게
        let busy = false; d.addEventListener('click', async ev => {   // 책을 누르면 그 카드 아래에 ‘어디에’ 메뉴 — 창은 그대로 두어, 메뉴를 닫으면 다른 책을 고를 수 있다
        const c = ev.target.closest('.bk-tkb'); if (!c || busy) return;
        if (!c.dataset.w) { done({ fresh: true }); return; }
        const wid = c.dataset.w, w = S.items[wid]; if (!w) return; busy = true; c.classList.add('on');
        try { await renew(wid); const bb = await load(wid), r = c.getBoundingClientRect(); const where = bb ? await whereMenu(tplB(bb), w.name, order(bb), n, Math.max(8, r.left), r.bottom + 4) : null; if (where) done({ wid, where }); }
        finally { busy = false; c.classList.remove('on'); }
      }); } }).then(v => (v && typeof v === 'object' ? v : null));
  }
  // 어디에 담을지 — 새 표제로(장마다 하나 · 하나에 모아서) · 있던 표제에. 물을 것이 없으면(빈 책에 한 장) 바로 ‘장마다 하나’
  function whereMenu(T, name, ents, n, x, y) {
    if (!ents.length && n <= 1) return Promise.resolve('each');
    const O = ents.slice().sort((a, z) => (z.at || 0) - (a.at || 0)).slice(0, 14);
    return U.menu([{ header: `‘${name || T.n}’의 어디에` }, { id: 'each', label: n > 1 ? `새 ${T.ent} ${fmt(n)}개로 — 장마다 하나` : `새 ${T.ent}${ro(T.ent)}`, icon: 'plus' }, ...(n > 1 ? [{ id: 'one', label: `새 ${T.ent} 하나에 모아서`, icon: 'layers' }] : []), ...(O.length ? ['sep', { header: `있던 ${T.ent}에 ${T.it}${ro(T.it)}` }, ...O.map(e => ({ id: 'e:' + e.id, label: one(e.h) || `이름 없는 ${T.ent}`, hint: e.its.length ? fmt(e.its.length) : '' }))] : [])], x, y);
  }
  async function take(list, o = {}) {
    list = (list || []).filter(Boolean); if (!list.length) return null;
    const zid = (o.zone && S.zones[o.zone] ? o.zone : null) || ((typeof Canvas !== 'undefined' && Canvas.curZone()) || {}).id || null, zn = zid && S.zones[zid] ? (typeof Story !== 'undefined' && Story.zName ? Story.zName(zid) : S.zones[zid].name) : '';
    let wid = null, where = null;
    if (books().length) { const v = await pickBook(list, { zoneName: zn }); if (!v) return null; if (v.wid) { wid = v.wid; where = v.where; } }
    if (!wid) {
      if (!zid) { U.toast('책을 놓을 구역이 없어요 — 구역을 먼저 만들어 주세요', 3600); return null; }
      const t = await pickTpl({ title: `책에 담기 — 어떤 책으로 만들까요`, text: `고른 ${fmt(list.length)}장을 담을 새 책을 ‘${zn || '지금'}’ 구역에 놓아요. 인풋을 엮기에는 잡지 · 사전 틀이, 인물별로 모으기에는 인물 잡지 틀이 맞아요.`, sample: false }); if (!t || !t.tpl) return null;
      where = await whereMenu(TPL[t.tpl], `새 ${TPL[t.tpl].n} 책`, [], list.length, Math.max(8, innerWidth / 2 - 130), innerHeight / 2 - 120); if (!where) return null;   // 여러 장이면 어떻게 나눌지 먼저 묻고 만든다 — 그만두면 빈 책이 남지 않게
      wid = create(zid, t.tpl, { open: false, ents: [] }); if (!wid) return null;
    }
    const b = await load(wid), w = S.items[wid]; if (!b || !w) return null; const T = tplB(b);
    if (!where) where = 'each';
    const now = Date.now(), mk = x => { const it = { id: U.uid(), t: one(x.t).slice(0, 160), f: {}, at: now }; if (x.y) it.f.body = tail(x.y); if (x.u) it.f.use = tail(x.u); if (x.im) it.im = x.im; if (x.src) it.src = x.src; return it; };
    const its = list.map(mk), added = []; let first = null;
    if (where === 'each') its.forEach((it, i) => { const e = { id: U.uid(), h: T.ix === 'abc' ? '' : (it.t || '').slice(0, 40), f: {}, its: [it], at: now }; b.ents.push(e); added.push({ e: e.id }); if (!i) first = [e.id, it.id]; });
    else { let e = where.startsWith('e:') ? b.ents.find(x => x.id === where.slice(2)) : null; if (!e) { e = { id: U.uid(), h: '', f: {}, its: [], at: now }; b.ents.push(e); added.push({ e: e.id }); } else its.forEach(it => added.push({ e: e.id, i: it.id })); e.its.push(...its); e.at = now; if (e.s === 'plan' && (TPL[b.tpl] || {}).grow) delete e.s; first = [e.id, its[0].id]; }
    await flush(wid); if (V && V.wid === wid) paintAll();
    const undoIt = () => { const bb = cache.get(wid); if (!bb) return; added.forEach(a => { if (a.i) { const e = bb.ents.find(x => x.id === a.e); if (e) e.its = e.its.filter(x => x.id !== a.i); } else bb.ents = bb.ents.filter(x => x.id !== a.e); }); flush(wid); if (V && V.wid === wid) paintAll(); };
    U.toast(`책 ‘${w.name || T.n}’에 ${fmt(list.length)}장을 담았어요`, 7000, [{ label: '열어 보기', fn: () => { if (typeof Shots !== 'undefined' && Shots.view) Shots.close(); if (typeof Dict !== 'undefined' && Dict.view) Dict.close(); open(wid, { ent: first[0], it: first[1] }); } }, { label: '되돌리기', fn: undoIt }]);
    return wid;
  }
  // 장면 묶음의 장들 → 담을 거리(쟁반 · 사전 · 돌아보기가 부름)
  async function takeShots(wid, pids) {
    if (typeof Shots === 'undefined') return null; const w = S.items[wid], b = await Shots.load(wid); if (!w || !b) return null;
    const L = b.pages.filter(p => (pids || []).includes(p.id)); if (!L.length) return null;
    const list = L.map(p => ({ t: p.t || '', y: p.y || '', u: p.u || '', im: { sw: p.o || wid, id: p.id, tk: p.tk || '', w: p.w || 0, h: p.h || 0 }, src: { w: wid, p: p.id, n: `「${w.name || '장면 묶음'}」 ${b.pages.indexOf(p) + 1}번째 장` } }));
    return take(list, { zone: w.zone });
  }

  /* ---------- 견본 — 틀마다 ‘이렇게 써요’ 예시 · 여섯 권을 한 번에 ---------- */
  const G = { night: ['#1F2A44', '#93A4C4', 165], snow: ['#C9D3DF', '#F3F1EA', 170], glove: ['#5B4B3A', '#D8C3A5', 150], lamp: ['#B8793A', '#F0DDB8', 140], green: ['#2F5A46', '#B9D3BF', 160], rose: ['#8E3B46', '#E9C7C2', 150], ink: ['#2B2A28', '#8D877C', 180] };
  const E = (h, k, f, its, x) => Object.assign({ id: U.uid(), h, k, f: tf(f), its: (its || []).map(i => Object.assign({ id: U.uid(), f: {}, at: Date.now() }, i)), at: Date.now() }, x || {});
  const CK = (t, d) => ({ id: U.uid(), t, d: d ? 1 : 0 });
  const SAMPLE = {
    dict: () => [
      E('손끝', '몸짓', { mean: '닿기 직전의 한 박자. 닿은 순간보다 닿으려는 순간이 길게 남는다.', more: '손이 주어가 되면 얼굴 묘사를 뺄 수 있다.\n장갑 · 찻잔 · 우산처럼 물건이 건너갈 때 같이 쓴다.' }, [
        { t: '장갑을 건네는 손만 크게 잡는다', im: { g: G.glove }, f: { body: '얼굴을 보여 주지 않으니 독자가 표정을 채운다.\n다음 칸에서 바로 돌아서는 것까지가 한 호흡.', use: '카일이 장갑을 벗어 주는 장면 — 대사는 “먼저 가지.” 한 줄만.' } },
        { t: '찻잔을 받는 손이 한 번 미끄러진다', im: { g: G.lamp }, f: { body: '실수 하나가 긴장을 대신 말해 준다. 사과하는 쪽이 누구인지가 관계다.', use: '세라가 처음 저택에 온 날의 응접실.' } }], { st: 1 }),
      E('호칭', '말', { mean: '부르는 이름이 바뀌는 날이 관계가 바뀌는 날.', more: '직함 → 성 → 이름 → 둘만의 호칭. 한 칸 올라갈 때마다 사건이 하나 있어야 한다.' }, [
        { t: '화가 났을 때 처음으로 이름이 나온다', im: { g: G.rose }, f: { body: '이름 한 번이 고백보다 세다. 부른 쪽이 먼저 놀란다.', use: '3화 끝 — 문을 닫기 직전에.' } }]),
      E('우산', '물건', { mean: '하나를 둘이 쓰면 거리가 정해진다. 젖는 어깨가 마음의 크기.' }, [
        { t: '어깨가 젖는 쪽은 말이 없다', im: { g: G.night }, f: { body: '기울인 것을 들키지 않으려는 쪽이 더 많이 젖는다.', use: '첫 비 오는 날 — 눈으로 바꿔도 된다.' } }])
    ],
    people: () => [
      E('카일', '남주', { mean: '북부 대공. 말수가 적고, 화가 나면 존댓말이 사라진다.', prof: [['나이', '스물일곱'], ['하는 일', '북부 대공'], ['겉모습', '검은 외투 · 늘 장갑'], ['말버릇', '“먼저 가지.”'], ['손버릇', '장갑 끝을 당긴다']], say: '먼저 가지.', gap: '차갑다는 말을 듣지만 손이 먼저 움직이는 사람.\n추위를 타서, 장갑을 벗어 주는 일이 가볍지 않다.' }, [
        { t: '장갑을 벗어 준다', im: { g: G.glove }, f: { body: '말 대신 물건이 건너간다. 얼굴은 보여 주지 않는다.', use: '세라는 뜻을 한 박자 늦게 안다.' } },
        { t: '화가 나자 처음으로 이름을 부른다', im: { g: G.rose }, f: { body: '직함이 떨어져 나간 자리에 이름이 남는다.', use: '불린 쪽이 화를 잊는다.' } }], { st: 1 }),
      E('세라', '여주', { mean: '온실의 주인. 웃을 때 눈이 먼저 웃는다.', prof: [['나이', '스물넷'], ['하는 일', '온실 관리인'], ['겉모습', '흙 묻은 앞치마'], ['말버릇', '“괜찮아요, 금방 돼요.”'], ['손버릇', '소매를 걷는다']], say: '괜찮아요, 금방 돼요.', gap: '뭐든 혼자 해내는 것처럼 보이지만, 부탁하는 법을 모를 뿐이다.' }, [
        { t: '받은 장갑을 돌려주지 않는다', im: { g: G.green }, f: { body: '돌려줄 날을 미루는 것으로 마음을 말한다.', use: '카일은 다음 날 장갑 없이 온다.' } }], { tg: ['온실'] }),
      E('테오', '조연', { mean: '저택의 집사. 편지를 늘 하루 늦게 전한다.', prof: [['나이', '쉰둘'], ['하는 일', '저택의 집사'], ['겉모습', '빗질한 은발'], ['말버릇', '“늦었습니다만.”'], ['손버릇', '서랍을 두 번 닫는다']], say: '늦었습니다만.', gap: '무심해 보이지만 두 사람을 가장 먼저 알아챈 사람.' }),
      E('헬렌', '조연', { mean: '세라의 언니. 동생 일이라면 먼저 화를 낸다.', prof: [['나이', '스물여덟'], ['하는 일', '양장점 주인'], ['겉모습', '핀을 꽂은 소매'], ['말버릇', '“그래서, 누가 그랬는데?”'], ['손버릇', '줄자를 목에 건다']], say: '그래서, 누가 그랬는데?' })
    ],
    mag: () => [
      E('말하지 않는 고백은 왜 더 크게 들리나', '만화', { mean: '이번 달에 모은 장면에는 공통점이 있었다. 고백하는 사람이 아무도 ‘좋아한다’고 말하지 않는다.', body2: '손이 먼저 나가고, 얼굴은 화면 밖에 있다. 독자는 표정을 보지 못한 채로 그 손의 뜻을 스스로 정한다. 스스로 정한 뜻은 작가가 써 준 뜻보다 오래 남는다.\n\n닿는 칸이 없다는 것도 같았다. 닿기 직전에서 끊고, 다음 쪽은 이미 빈 손이다. 가장 중요한 순간을 비워 두면 독자가 그 칸을 그린다.\n\n그래서 다음 원고에서는 고백 대사를 먼저 지워 보기로 했다. 물건 하나가 건너가는 것만으로 같은 말을 할 수 있는지.', say: '닿는 칸은 없다. 닿기 직전에서 끊고, 다음 쪽은 이미 빈 손이다.' }, [
        { t: '얼굴 없는 고백', im: { g: G.glove }, f: { body: '손만 크게. 효과음은 ‘슥’ 한 글자.', use: '내 3화 — 고백 대사를 지우고 장갑으로.' } },
        { t: '돌아서는 등', im: { g: G.night }, f: { body: '받는 쪽이 뜻을 알기 전에 장면이 끝난다.', use: '화 끝을 등으로 닫는다.' } }]),
      E('싸운 다음 날의 도시락', '드라마', { mean: '화해의 말 없이 화해가 끝나는 장면들.', body2: '사과는 말로 하면 한 번이지만, 버릇으로 하면 매일이다. 싸운 다음 날에도 도시락이 두 개인 것 — 그걸 본 쪽이 먼저 웃는다.', say: '사과는 말로 하면 한 번이지만, 버릇으로 하면 매일이다.' }, [
        { t: '두 개의 도시락', im: { g: G.lamp }, f: { body: '놓인 자리가 어제와 같다.', use: '6화 — 세라의 온실 작업대.' } }])
    ],
    quest: () => { const D = n => { const d = new Date(); return When.keyOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); }, P = (h, x) => E(h, '', {}, [], Object.assign({ s: 'plan' }, x)); return [
      E('1화 첫 문장 정하기', '원고', { info: [['의뢰인', '나'], ['난이도', '★★']], mean: '첫 문장 후보 셋을 쓰고 하나를 고른다. 설명으로 시작하지 않는다.', todo: [CK('좋아하는 작품 첫 문장 다섯 개 옮겨 적기', 1), CK('후보 셋 쓰기'), CK('하루 묵혔다가 고르기')], gain: '1화가 열린다.', lose: '또 설정부터 쓰게 된다.' }, [
        { t: '옮겨 적어 보니 — 다들 움직임으로 시작한다', im: { g: G.ink }, f: { body: '날씨나 배경이 아니라 누군가 무엇을 하고 있다. 첫 문장의 주어가 사람이다.' } }], { due: D(3), pr: 1, im: 3, tg: ['원고'] }),
      E('3화 고백 대사 지우기', '원고', { info: [['의뢰인', '세라'], ['난이도', '★★★']], mean: '말로 하는 고백을 지우고, 장갑이 건너가는 것으로만 전한다.', todo: [CK('지금 대사에 줄 긋기', 1), CK('장갑을 벗는 손만 남기기', 1), CK('소리 내어 읽기')], gain: '독자가 먼저 알아챈다.' }, [], { due: D(9), pr: 2, im: 3, tg: ['원고'] }),
      P('온실 사진 열 장 찾기', { tg: ['조사'], pr: 2, im: 1 }), P('표지 작가님께 답장', { due: D(0), tg: ['연락'], pr: 1, im: 2 }), P('카일이 웃는 장면 — 아껴 둘 것'), P('연재 요일 정하기', { due: D(6), pr: 1, im: 3 }), P('겨울 외투 이름 찾아보기', { tg: ['조사'] }), P('5화 끝을 등으로 닫아 보기', { tg: ['원고'], pr: 3, im: 2 }), P('제목 후보 스무 개'),
      E('북부 저택 자료 모으기', '조사', { info: [['의뢰인', '나'], ['난이도', '★']], mean: '저택의 구조 · 온실의 생김새 · 겨울 옷차림을 그림으로 스무 장.', todo: [CK('온실 사진 열 장'), CK('겨울 외투 다섯 장')], gain: '배경 묘사에서 멈추지 않는다.', lose: '방 구조가 화마다 달라진다.' }, [], { s: 'hold', tg: ['조사'] }),
      E('인물 잡지에 두 사람 채우기', '설정', { info: [['의뢰인', '나'], ['난이도', '★★']], mean: '카일 · 세라의 프로필과 한마디를 채운다.', todo: [CK('카일', 1), CK('세라', 1)], gain: '대사가 사람마다 달라진다.' }, [], { s: 'done', da: D(-2), tg: ['설정'] })
    ]; },
    idea: () => { const P = (h, x) => E(h, '', {}, [], Object.assign({ s: 'plan' }, x)); return [
      E('계약 결혼인데, 계약서를 쓴 쪽이 조항을 하나씩 어긴다', '소재', { mean: '규칙이 있어야 어기는 맛이 있다. 조항이 곧 설렘의 차례표가 된다.', snag: '어기는 이유가 매번 달라야 한다 — 같은 이유면 두 번째부터 식는다.', todo: [CK('조항 일곱 개 쓰기'), CK('어기는 차례 정하기')] }, [
        { t: '만약에 — 첫 조항이 ‘서로 손대지 않는다’라면', im: { g: G.glove }, f: { body: '장갑을 벗어 주는 것이 첫 위반이 된다. 손은 닿지 않았으니 어긴 것이 아니라고 우긴다.', use: '첫 눈 오는 날, 3화.' } },
        { t: '만약에 — 어긴 것을 상대가 모른 척한다면', im: { g: G.snow }, f: { body: '모른 척하는 쪽도 공범이 된다. 둘 다 계약서를 다시 읽지 않는다.', use: '계약서를 서랍에서 꺼내려다 마는 장면.' } }], { st: 1, s: 'done', im: 3, tg: ['계약결혼'] }),
      E('편지가 늘 한 화 늦게 도착한다', '장치', { mean: '독자가 먼저 알고, 받는 사람이 늦게 안다. 엇갈림이 저절로 생긴다.', snag: '늦는 까닭이 우연이면 세 번은 못 쓴다.' }, [
        { t: '만약에 — 늦는 것이 누군가의 손이라면', im: { g: G.night }, f: { body: '편지를 붙들고 있는 사람이 생긴다. 악역이 아니라 겁 많은 아군.', use: '집사가 서랍을 닫는 손.' } }], { im: 2, tg: ['엇갈림'] }),
      P('기억을 잃은 게 아니라 잃은 척하는 쪽', { im: 3, tg: ['거짓말'] }), P('이혼 서류에 도장을 찍은 날부터 남편이 일찍 들어온다', { im: 3 }), P('온실에서만 반말하는 사이', { im: 2, tg: ['비밀'] }), P('잘못 배달된 청첩장 두 장'), P('봄까지만 함께 살기로 했다', { im: 1, tg: ['계약결혼'] }), P('죽은 줄 알았던 약혼자가 조문객으로 온다', { tg: ['엇갈림'] }),
      E('회귀한 사람이 둘이다', '장치', { mean: '서로 상대만 모른다고 믿는다. 같은 배려가 두 번 겹친다.', snag: '들킬 때까지 끌고 갈 사건이 아직 없다.' }, [], { s: 'hold', im: 1 })
    ]; },
    free: () => [
      E('이 책은 칸을 내가 정해요', '쓰는 법', { mean: '칸 제목은 눌러서 바로 바꾸고, 위의 [틀 손보기]에서 차례를 옮기고, 더하고 뺄 수 있어요.', more: '칸의 종류는 여섯 — 한 줄 · 글 · 곁글 · 뽑은 문장 · 표 · 할 일.\n한 번 정한 칸은 이 책의 모든 쪽에 똑같이 놓여요.' }, [
        { t: '오른쪽은 그림 한 장과 그 그림에 붙는 글', im: { g: G.snow }, f: { body: '그림은 붙여넣거나(Ctrl+V) 끌어 놓아요. 없어도 돼요.', use: '곁글은 옆 선이 있는 작은 글이에요.' } }]),
      E('목록은 저절로 만들어져요', '쓰는 법', { mean: '제목 · 갈래 · 한 줄이 그대로 목록의 한 줄이 돼요.', more: '목록 맨 아래 줄에 쓰고 Enter를 치면 새 쪽이 하나 생겨요.' })
    ]
  };
  function fillSample() { if (!V || !V.body || V.body.ents.length) return; const f = SAMPLE[V.body.tpl]; if (!f) return; V.body.ents = f(); V.eid = null; V.iid = null; V.vw = planOn(tplB(V.body)) ? 'list' : ''; touch(); paintAll(); U.toast('견본 내용을 넣었어요 — 읽어 보고, 지우거나 고쳐서 쓰면 돼요', 4200); }
  // 틀 여섯 가지를 한 번에 — ‘견본 › 책 틀 견본’ 소분류에 여섯 권(위젯마다 sk) · 주소 줄 아래 띠(창 크기 견본과 같은 띠)
  const MARK = 'book', SNAME = { dict: '설렘 사전', people: '겨울 온실 사람들', mag: '이달의 인풋', quest: '연재 준비', idea: '소재 창고', free: '빈 책' };
  let bar = null, shut = null, from = null; const seen = new Set();
  const smpPage = () => Object.values(S.pages).find(p => p && p.sample === MARK) || null;
  const smpZone = p => { const t = p && M.tabsOf(p.id)[0]; return (t && M.zonesOf(t.id)[0]) || null; };
  const smpBooks = () => { const z = smpZone(smpPage()); return z ? Object.values(S.items).filter(w => w && w.zone === z.id && !w.trashed && w.kind === 'book') : []; };
  function smpMake() {
    const had = smpPage(); if (had && ORDER.every(k => smpBooks().some(w => w.sk === k))) return had;
    if (had) smpWipe(true);
    const SP = M.space(), now = Date.now(), pid = uid('p'), tid = uid('t'), zid = uid('z'), cat = M.catsIn(SP).find(c => c.name === '견본') || null;
    tx('책 틀 견본을 놓았어요', put => {
      let cid = cat && cat.id; if (!cid) { cid = uid('c'); put('cats', cid, { name: '견본', space: SP, order: M.nextOrder(M.catsIn(SP)), createdAt: now }); }
      put('pages', pid, { cat: cid, space: SP, name: '책 틀 견본', icon: 'book', order: M.nextOrder(M.pagesOf(cid)), sample: MARK, createdAt: now });
      put('tabs', tid, { page: pid, name: '기본', order: 1024, createdAt: now }); put('zones', zid, { tab: tid, name: '기본', order: 1024, createdAt: now });
      ORDER.forEach((k, i) => create(zid, k, { put, open: false, sk: k, name: SNAME[k], ents: SAMPLE[k](), pos: { x: 24 + (i % 3) * (W0 + 16), y: 40 + Math.floor(i / 3) * (H0 + 16) } }));
    }, { quiet: true });
    return S.pages[pid];
  }
  function smpWipe(quiet) {
    const p = smpPage(); if (!p) return false; if (V) close();
    const tabs = M.tabsOf(p.id), zs = tabs.flatMap(t => M.zonesOf(t.id)), zid = new Set(zs.map(z => z.id)), own = Object.values(S.items).filter(w => w && zid.has(w.zone));
    const cat = S.cats[p.cat], lone = !!cat && cat.name === '견본' && M.pagesOf(cat.id).length === 1;
    const here = UI.page === p.id, sp = M.pageSpace(p), dest = from && from !== p.id && S.pages[from] ? from : (M.pagesIn(sp).find(x => x.id !== p.id) || {}).id || null;
    tx(quiet ? null : '책 틀 견본을 치웠어요', (put, del) => { own.forEach(w => del('items', w.id)); zs.forEach(z => del('zones', z.id)); tabs.forEach(t => del('tabs', t.id)); del('pages', p.id); if (lone) del('cats', cat.id); }, { quiet: !!quiet });
    if (here && !quiet) { if (dest) App.goPage(dest); else { UI.page = null; UI.tab = null; saveUI(); } }
    return true;
  }
  function smpPaint() { if (!bar) return; $$('.vb-smp-c', bar).forEach(b => { const o = seen.has(b.dataset.k); b.classList.toggle('ok', o); b.setAttribute('aria-pressed', o ? 'true' : 'false'); }); $('.vb-smp-n', bar).textContent = seen.size ? `${seen.size} / ${ORDER.length} 펼쳐 봄` : `틀 ${ORDER.length}가지`; }
  function smpClose() { if (bar) { bar.remove(); bar = null; } }
  function smpShow() {
    smpClose(); const lb = $('#libbar'); if (!lb) return;
    bar = el(`<div class="vb-smp bk-smp" role="region" aria-label="책 틀 견본"><div class="vb-smp-h"><b>책 틀 견본</b><span>눌러서 펼쳐 보세요</span></div>
      <div class="vb-smp-l" role="group" aria-label="펼쳐 볼 책">${ORDER.map(k => `<button type="button" class="vb-smp-c" data-k="${k}" title="${esc(TPL[k].n)} 틀의 견본 책 펼치기"><i class="vb-smp-d">${ic('check')}</i><span>${esc(TPL[k].n)}</span></button>`).join('')}</div><i class="vb-smp-n"></i>
      <button type="button" class="vb-smp-rm" title="견본 소분류와 책 여섯 권을 한 번에 지워요 — 알림의 되돌리기로 살릴 수 있어요">${ic('trash')}<span>견본 치우기</span></button><button type="button" class="vb-smp-x" aria-label="띠 닫기" title="띠만 닫기 — 견본은 남고, 여기에 다시 오면 띠도 다시 떠요">${ic('x')}</button></div>`);
    bar.addEventListener('click', ev => {
      const t = ev.target; if (t.closest('.vb-smp-x')) { const p = smpPage(); shut = p ? p.id : null; smpClose(); return; }
      if (t.closest('.vb-smp-rm')) { smpClose(); seen.clear(); smpWipe(false); App.render(); return; }
      const c = t.closest('.vb-smp-c'); if (!c) return; const w = smpBooks().find(x => x.sk === c.dataset.k);
      if (!w) { const p = smpMake(); if (p) App.goPage(p.id); U.toast('견본이 지워져 있어 다시 놓았어요 — 한 번 더 눌러 주세요', 3200); return; }
      seen.add(c.dataset.k); smpPaint(); open(w.id);
    });
    lb.after(bar); smpPaint();
  }
  function sampleSync() {
    const p = smpPage(), here = !!p && UI.page === p.id && !UI.guide && !UI.tl && window.innerWidth > 760;
    if (!here) { if (bar) smpClose(); if (!p || UI.page !== p.id) shut = null; return; }
    if (!bar && shut !== p.id) smpShow();
  }
  function sample() {
    if (typeof Lock !== 'undefined' && Lock.frozen()) { Lock.ask(); return; }   // v9.10 잠긴 작업존에는 견본 소분류를 만들지 않음
    if (!Store.canWrite) { U.toast('아직 함을 읽는 중이에요 — 잠시 뒤에 다시 눌러 주세요', 3200); return; }
    const had = smpPage(); if (UI.page && !(had && had.id === UI.page)) from = UI.page;
    if (UI.guide && typeof Guide !== 'undefined') Guide.open(false);
    shut = null; const p = smpMake(); if (!p) return; App.goPage(p.id); sampleSync();
    U.toast('틀 여섯 가지를 책 여섯 권으로 놓았어요 — 위 띠나 책을 눌러 펼쳐 보세요', 4600);
  }

  return { TPL, ORDER, KINDS, cfg: CFG, isBook, pack, books, load, flush, save: saveSoon, forget, cloneBody, textOf, tplName, usesFile, fill, paint, mini, subText, countText, create, add, pickTpl, open, close, leave, back, backLabel, take, takeShots, sample, sampleSync, smpPage, hydrate, zMode, get view() { return V; }, get bar() { return bar; } };
})();
