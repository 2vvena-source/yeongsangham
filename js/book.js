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
     v9.17 [목록]이 틀 여섯 모두에(js/bview.js — 무엇을 어떻게 보일지는 틀의 lv) · 구상 노트에는 쏟아 적는 쪽과 단계(st — 적어 둠 · 키우는 중 · 보관 · 묵힘. 저장 값은 퀘스트의 상태와 같은 plan · 없음 · done · hold) · 끌림(im을 함께 씀) · 표제의 새 칸 br(줄 위의 빈칸 수) — 모두 bview.js(전의 lg · ha — 길게 써 두던 상세 종이 — 는 v11에서 첫 쪽으로 옮겨 담음: lgUp). 표지를 누르면 첫 쪽부터 · Shift+누르면 목록부터(작가 12/27 15:51).
          조각의 투명 스크롤(b.sc 's' | 'm' | 'l' — zine.js).
     v11 상세 = 그 표제의 첫 쪽 — 모아 보는 쪽의 오른쪽 칸에 그 쪽을 그대로 폄(paintD · dt — 거기서 바로 고침. 두 쪽으로 편 것과 같은 쪽) · 첫 쪽에는 한 줄 요약 · 할 것들(조각의 sm) · 막메모(t: 'th' — thread.js) · 쓰지 않은 것은 자료에 없음 · 이름을 비우면 첫 줄이 이름처럼(nmOf) · 목차(tc — toc.js) · 글 칸에서 노션처럼 친 글은 fb{ 칸: [블록] }(줄글로 편 것은 전처럼 f에).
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
  const iga = w => (eulOf(w) === '을' ? '이' : '가'); const eun = w => (eulOf(w) === '을' ? '은' : '는');
  const ro = w => { const t = String(w || '').replace(/[\s)\]}'"’”」』>.…!?~·-]+$/, ''), c = t.charCodeAt(t.length - 1); if (!(c >= 0xAC00 && c <= 0xD7A3)) return '로'; const j = (c - 0xAC00) % 28; return j === 0 || j === 8 ? '로' : '으로'; };   // (으)로 — 받침 없음 · ㄹ받침은 ‘로’
  const dayText = t => { if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}`; };
  const W0 = 320, H0 = 328, BODY_MAX = 950000, BODY_WARN = 700000;
  const ST = [['plan', '예정'], ['ing', '진행 중'], ['done', '완료'], ['hold', '미룸']];   // v9.13 ‘끝냄’ → ‘완료’(작가 12/25 ‘전체적으로 끝 대신 완료로’ — 저장 값 done은 그대로) · v9.15 ‘예정’을 진행 중 앞에(작가 12/25)
  const stOf = e => (ST.some(s => s[0] === (e && e.s)) ? e.s : 'ing');
  const stL = T => ST.map(([k, n]) => [k, (T && T.st && T.st[k]) || n]), stName = (e, T) => stL(T || (V && V.body && TPL[V.body.tpl])).find(s => s[0] === stOf(e))[1];   // 상태의 이름은 틀마다(구상 노트 = 적어 둠 · 키우는 중 · 보관 · 묵힘)

  /* ---------- 틀 ---------- */
  const KINDS = { lead: '한 줄', text: '글', side: '곁글', quote: '뽑은 문장', table: '표', check: '할 일' };
  const F = (id, k, n, ph, x) => Object.assign({ id, k, n, ph: ph || '' }, x || {});
  const TPL = {
    dict: { n: '사전', one: '낱말을 가나다로', ent: '낱말', it: '보기', ix: 'abc', vw: ['list'], lv: { row: 'word', gu: 'cho', md: ['abc', 'k', 'tg'], sl: ['tg'], lg: 1 }, kick: '낱말', hph: '낱말', tph: '한 줄로 — 이 보기에서 무엇이', list: 'ol',
      L: [F('mean', 'lead', '뜻', '한 줄로 — 이 낱말이 나에게 무엇인지'), F('more', 'text', '더 풀어서', '어디에 쓰이고, 무엇과 어울리는지')],
      R: [F('body', 'text', '풀이', '왜 좋은지, 어떻게 움직이는지'), F('use', 'side', '내 글에 쓴다면', '어느 장면에, 어떻게')] },
    people: { n: '인물 잡지', one: '한 사람이 한 쪽. 목록은 얼굴로', ent: '인물', it: '순간', ix: 'abc', vw: ['list'], lv: { row: 'face', md: ['k', 'abc', 'tg'], sl: ['tg'], lg: 1 }, kick: '인물', hph: '이름', tph: '한 줄로 — 이 순간에 무엇을 했나', list: 'ol', cover: 'face',
      L: [F('mean', 'lead', '한 줄 소개', '이 사람을 한 문장으로'), F('prof', 'table', '프로필', '', { rows: ['나이', '하는 일', '겉모습', '말버릇', '손버릇'] }), F('say', 'quote', '한마디', '이 사람만 할 수 있는 말'), F('gap', 'text', '겉과 속', '첫인상과 실제 사이의 틈')],
      R: [F('body', 'text', '이 순간에 보이는 것', '무엇이 드러났나'), F('use', 'side', '상대에게는', '상대가 본 것 · 놓친 것')] },
    mag: { n: '잡지', one: '본 것 · 읽은 것을 기사처럼', ent: '꼭지', it: '도판', ix: 'num', vw: ['list'], lv: { row: 'toc', gu: 'no', md: ['num', 'k', 'tg'], mn: { num: '실린 차례' }, sl: ['tg'], lg: 1 }, kick: '꼭지', hph: '제목', tph: '이 그림 한 줄', list: 'strip',
      L: [F('mean', 'lead', '리드', '이 꼭지를 두세 줄로'), F('body2', 'text', '본문', '본 것 · 읽은 것을 기사처럼', { cols: 2 }), F('say', 'quote', '뽑은 문장', '가장 남은 한 문장')],
      R: [F('body', 'text', '짚어 둘 것', '이 그림에서 볼 것'), F('use', 'side', '내 글에 쓴다면', '어느 장면에, 어떻게')] },
    quest: { n: '퀘스트 수첩', one: '할 일을 쏟아 적고 의뢰서처럼', ent: '퀘스트', it: '기록', ix: 'state', vw: ['list', 'plan'], kick: '퀘스트',
      lv: { row: 'quest', md: ['state', 'due', 'pr', 'im', 'tg'], sl: ['lg', 'tg', 'pr', 'im', 'due'], lg: 1, go: ['ing', 'plan'], end: ['hold', 'done'], x: { done: 1 }, pl: { n: '예정', one: '예정에 적었어요', many: '예정에 #줄을 적었어요', tip: '<b>3화 초고 #원고 금요일까지</b> — 이렇게 쓰면 태그와 기한이 저절로 붙어요' } }, hph: '퀘스트 이름', tph: '한 줄로 — 오늘 한 것', list: 'log', cover: 'banner',
      L: [F('info', 'table', '의뢰서', '', { rows: ['의뢰인', '난이도'], hz: 1 }), F('mean', 'lead', '의뢰 내용', '무엇을, 어디까지'), F('todo', 'check', '할 일', '할 일을 쓰고 Enter'), F('gain', 'text', '보상', '해내면 얻는 것', { half: 1, tone: 'ok' }), F('lose', 'text', '실패 시', '못 하면 잃는 것', { half: 1, tone: 'bad' })],
      R: [F('body', 'text', '한 일 · 알게 된 것', '오늘 한 만큼')] },
    idea: { n: '구상 노트', one: '소재를 쏟아 적고 끌리는 것부터', ent: '씨앗', it: '가지', ix: 'state', vw: ['list', 'plan'], kick: '소재',
      st: { plan: '적어 둠', ing: '키우는 중', done: '보관', hold: '묵힘' }, grow: 1,
      lv: { row: 'seed', md: ['state', 'im', 'k', 'tg'], sl: ['lg', 'tg', 'im'], lg: 1, go: ['done', 'ing', 'plan'], end: ['hold'], x: { hold: 1 }, im: { n: '끌림', q: '무엇이 끌리나', tip: '얼마나 자꾸 생각나는지', L: [[3, '꼭 쓰고 싶다'], [2, '자꾸 생각난다'], [1, '적어만 둔다']] }, pl: { n: '적어 둔 %', one: '적어 두었어요', many: '#줄을 적어 두었어요', tip: '<b>우산을 돌려주지 않는 사람 #짝사랑</b> — 이렇게 쓰면 태그가 저절로 붙어요' } }, hph: '씨앗 한 줄 — 무슨 이야기인가', tph: '만약에 —', list: 'ol',
      L: [F('mean', 'lead', '왜 끌리나', '이 씨앗의 무엇이 나를 붙잡나'), F('snag', 'text', '걸리는 것', '약한 곳 · 아직 모르는 것'), F('todo', 'check', '키우려면', '할 일을 쓰고 Enter')],
      R: [F('body', 'text', '그러면 벌어지는 일', '이 가지를 따라가면'), F('use', 'side', '살릴 장면', '꼭 쓰고 싶은 한 장면')] },
    free: { n: '백지 책', one: '빈 쪽에서 시작해요. 쪽마다 마음대로', ent: '쪽', it: '장', ix: 'num', vw: ['list'], lv: { row: 'word', gu: 'no', md: ['num', 'k', 'tg'], sl: ['tg'], lg: 1 }, kick: '쪽', hph: '제목', tph: '한 줄', list: 'ol',
      L: [F('mean', 'lead', '한 줄', ''), F('more', 'text', '글', '')],
      R: [F('body', 'text', '글', ''), F('use', 'side', '곁글', '')] }
  };
  const ORDER = ['dict', 'people', 'mag', 'quest', 'idea', 'free'], PICKS = ['free', 'people', 'mag', 'dict', 'idea', 'quest'];   // PICKS = 새 책 고르기의 차례(v10 — 백지 책이 첫째)
  /* ---------- 이름 — 구역 제목 · 부르는 이름(v9.14 책 다듬기 3단계) ----------
     작가 12/25 ‘프로필 부분 프로필로 고정하지 마시고 이름 바꿀 수 있게 — 제품 소개 등에도 · 다른 곳의 뽑은 문장, 리드, 본문 등의 구역 제목도 수정 가능하게(겉과 속 이런 것 다 포함)’ · 12/26 ★안대로(책 전체 · 편집에서는 그 쪽만 다르게도 · 부르는 이름도 함께)
       · v10부터 구역 제목(칸의 n)과 표의 줄 이름은 눌러서 고친 그 쪽만 바뀜 — 옛 쪽은 고치는 순간 제 짜임을 갖게 됨(mkOwn). 비우면 제목 없이([편집]에서는 자리가 보여 다시 쓸 수 있음). e.nm · it.nm = v9.14~v9.17에 그 쪽만 다르게 붙인 제목(그대로 읽음).
       · 부르는 이름(인물 · 순간) = 책의 nm { n 종류 이름 · ent 왼쪽 쪽 · it 오른쪽 쪽 } — 책 이름 옆에서 눌러 고침(it는 왼쪽 목록 제목 · 오른쪽 쪽 머리를 눌러도). 위젯에도 베껴 두어 판의 표지가 따라감. 비우면 원래 이름으로. */
  const NMAX = 14, TMAX = 24, NK = ['n', 'ent', 'it'];
  const safeNm = v => one(v).replace(/</g, '‹').replace(/>/g, '›').replace(/"/g, '”').replace(/'/g, '’').replace(/`/g, '‘');   // 부르는 이름은 화면 곳곳의 글과 설명에 끼어드므로 태그가 되는 글자를 닮은 글자로(함에 남이 넣은 값도 여기를 지남)
  const nmIn = (v, T) => { const o = {}; if (v && typeof v === 'object') NK.forEach(k => { const t = typeof v[k] === 'string' ? safeNm(v[k]).slice(0, NMAX) : ''; if (t && t !== T[k]) o[k] = t; }); return Object.keys(o).length ? o : null; };
  const withNm = (T, v) => { const m = v ? nmIn(v, T) : null; if (!m) return T; const ent = m.ent || T.ent, it = m.it || T.it; return Object.assign({}, T, { n: m.n || T.n, ent, it, hph: T.hph.replace(T.ent, () => ent), kick: !m.ent ? T.kick : T.kick === T.ent ? ent : '갈래', tph: m.it ? '한 줄로' : T.tph, one: m.ent || m.it ? `왼쪽에 ${ent} 하나, 오른쪽에 딸린 ${it} 한 장씩` : T.one, face: m.ent ? '대표 그림' : '' }); };   // 이름을 바꾼 책은 틀에 박힌 흐린 글(‘이 순간에 무엇을 했나’)도 두루 맞는 말로
  const tplB = b => withNm(TPL[b && b.tpl] || TPL.free, b && b.nm), tplOf = w => withNm(TPL[w && w.tpl] || TPL.free, w && w.nm), tplName = w => tplOf(w).n;   // tplB = 책 본문에서 · tplOf = 판의 위젯에서
  const onlyOn = (d, o) => !!(o && o.nm && typeof o.nm[d.id] === 'string'), fnm = (d, o) => (onlyOn(d, o) ? o.nm[d.id] : d.n || ''), lbOf = (d, o) => fnm(d, o) || KINDS[d.k] || '칸';   // 이 쪽에서 보일 제목 · 제목이 빈 칸을 부를 말
  /* ---------- 쪽마다 제 짜임(v10) ----------
     작가 12/27 15:51 ‘기본적으로 백지에서 시작. 장마다 새로 모양 짜야 함. 대신 저장해 둔 프리셋 같은 걸로 쉽게 시작 · 페이지 추가할 때 이전 페이지 복제 이런 식으로 · 무조건 페이지 추가하면 같이 간다는 느낌의 기능이 전제되어 있어서 제가 마음에 안 드는 점들이 생기는 것 같아요’ · 18:35 설계 그림 다섯 통과
       → 쪽은 저마다 따로. 한 쪽을 고쳐 다른 쪽이 바뀌는 길이 없다([이 쪽만] · [모든 쪽에] · [쪽 새로 짜기] · [책 전체에] · 틀 바꾸기 · 틀 손보기 · ‘바로 앞의 짜임으로’를 걷어 냄).
       fr = { F[칸], p(그림 자리: 'face' | 'banner' | 'plate' | '' 없음 — 없으면 책의 것), n: 1 새 쪽 } · 조각의 차례는 z(v9.11). 새 쪽 = 칸 없이 이름만 있는 조각 줄에서 시작하고, 넣는 것은 모두 조각(zine.js).
       옛 쪽(fr이 없는 것)은 책의 L · R로 전과 똑같이 그려짐 — 책의 L · R은 더는 바뀌지 않고, 그 쪽의 구역 제목을 고치는 순간 그 쪽에만 베껴 줌(mkOwn). 한꺼번에 옮기지 않음. X · fx · fp는 v9.16에 짠 것(읽기만). */
  const own = o => (o && o.fr && Array.isArray(o.fr.F) ? o.fr : null), defs = (b, side, o) => { const f = own(o); return f ? f.F : b[side]; };
  const isNew = o => !!(own(o) && o.fr.n), Pt = p => ({ id: '@' + p, t: '@', p });
  const blank = (side, T) => (CFG.old ? {} : { fr: { F: [], p: '', n: 1 }, z: side === 'L' ? [Pt('top')].concat(T && T.ix === 'state' ? [Pt('state')] : []) : [Pt('t')] });   // 백지 — 왼쪽은 이름(퀘스트 · 구상 노트는 상태 줄까지), 오른쪽은 한 줄
  const picPage = im => (CFG.old ? { im } : { im, fr: { F: [], p: 'plate', n: 1 }, z: [Pt('plate'), Pt('t')] });   // 그림을 붙여넣어 생긴 오른쪽 쪽
  const isBlank = (side, o) => isNew(o) && !o.fr.p && !o.fr.F.length && !(o.z || []).some(x => x && x.t !== '@' && (x.t !== 'th' || Zine.filled(x))) && !(side === 'L' ? o.c : o.im);   // 아직 백지 — 이름은 써도 됨(이름부터 쓰고 모양을 고르므로)
  const bare = e => !e.its.length && !e.c && !e.zo && !Object.keys(e.f || {}).length && !(Array.isArray(e.z) && e.z.some(x => x && x.t !== '@' && (x.t !== 'th' || Zine.filled(x)))), toPage = (e, T) => { if (e && !own(e) && !Array.isArray(e.z) && bare(e)) Object.assign(e, blank('L', T)); return e; };   // 쏟아 적은 줄이 쪽이 될 때 — 백지에서
  const picAt = (b, T, side, o) => { const f = own(o); if (f && f.p != null) return f.p; if (b.fp && b.fp[side] != null) return b.fp[side]; return side === 'L' ? T.cover || '' : 'plate'; };
  const pageT = (b, T, e, it) => { const cv = picAt(b, T, 'L', e), pl = picAt(b, T, 'R', it); return cv === (T.cover || '') && pl ? T : Object.assign({}, T, { cover: cv, noPl: !pl }); };   // 그 펼침의 그림 자리까지 넣은 틀
  const isBook = w => !!w && w.kind === 'book' && !w.trashed;
  const views = T => (T && T.vw) || [], today = () => When.today();   // v9.15 모아 보는 쪽 · v9.17 목록은 모든 틀에, 쏟아 적는 쪽(plan)은 퀘스트 수첩과 구상 노트에
  const planOn = T => views(T).includes('plan'), pagesOf = (T, O) => (planOn(T) ? O.filter(x => stOf(x) !== 'plan') : O);   // 한 장씩 넘기는 것들 — 쏟아 적은 줄은 뺌(마흔이면 마흔 번 넘겨야 하므로)
  const home = b => { const T = tplB(b), O = order(b); return planOn(T) ? (pagesOf(T, O).length ? '' : 'plan') : ''; };   // 책을 펴면 첫 쪽부터(작가 12/27 15:51 ‘첫쪽부터 열리되, Shift+누르고 클릭하면 목록부터’ — 펼칠 쪽이 아직 없는 퀘스트 · 구상은 쏟아 적는 쪽)
  const booksAll = () => Object.values(S.items).filter(w => isBook(w) && S.zones[w.zone]);
  const books = () => booksAll().filter(M.seen);   // v9.10 고르는 목록에는 잠긴 곳의 책이 빠짐(쓰는 곳 세기는 booksAll)

  /* ---------- 본문 ---------- */
  const cache = new Map(), saveT = new Map(), warned = new Set(), fullAt = new Map(), seenAt = new Map();   // seenAt = 이 화면이 그 본문을 마지막으로 읽거나 쓴 때
  const CFG = { renew: 60000, old: false, tg: '' };   // renew = 이만큼 손대지 않은 책은 펼칠 때 저장소 것을 다시 읽음(다른 기기에서 고친 것) · old = 시험에서만 — 새 쪽을 v9.17까지의 꼴(책의 칸 그대로)로 만듦: 이미 써 둔 옛 쪽이 전과 똑같이 도는지 보려고 · tg = 시험에서만 — 단계의 귀를 누를 때 목차부터('toc')인지 하나씩('pg')인지 고정
  // 표 칸의 값 = [{ k, v }] — 저장소(Firestore)는 배열 안의 배열을 받지 않는다([[이름, 값]] 꼴로 쓰면 저장이 통째로 거절됨). 옛 꼴 · 견본의 짧은 꼴은 여기서 바꿈
  const tf = f => { Object.keys(f || {}).forEach(k => { const v = f[k]; if (Array.isArray(v) && v.some(Array.isArray)) f[k] = v.map(r => (Array.isArray(r) ? { k: String(r[0] == null ? '' : r[0]), v: String(r[1] == null ? '' : r[1]) } : r)); }); return f; };
  // 글 칸의 꾸밈(v10.1) — 글(f)은 지금까지처럼 줄글이라 목록 · 찾기 · 표지가 그대로 읽고, 꾸민 것만 fh{ 칸: 걸러 낸 html }에 따로 둠. 글이 다른 길로 바뀌어 둘이 어긋나면 꾸밈은 없는 것으로 봄
  const LNK = /^(lead|quote)$/, fTx = (k, h) => (LNK.test(k) ? one : tail)(Fmt.plain(h)), htm = v => esc(String(v == null ? '' : v)).replace(/\r?\n/g, '<br>');
  const fSt = (d, o) => { const v = o.f[d.id], h = o.fh && o.fh[d.id]; if (typeof v !== 'string' || typeof h !== 'string') return ''; const c = Fmt.clean(h, true); return fTx(d.k, c) === v ? c : ''; }, fHtml = (d, o) => fSt(d, o) || htm(o.f[d.id]);
  // 글 칸에서 노션처럼 친 글(v11) — 목록 · 구분선 … 은 fb{ 칸: [블록] }에, 줄글로 편 것은 전처럼 f에(목록 · 찾기 · 표지가 그대로 읽음). 둘이 어긋나면 블록은 없는 것으로 봄
  const sq = v => String(v == null ? '' : v).replace(/\s+/g, ''), fBl = (d, o) => { const L = o && o.fb && o.fb[d.id]; if (!Array.isArray(L) || !L.length) return null; const B = Thread.clean(L); return B.length && sq(Fmt.plain(Thread.flat(B))) === sq(o.f && o.f[d.id]) ? B : null; };
  function setBl(o, d, L) { const has = Array.isArray(L) && L.length, t = has ? fTx(d.k, Thread.flat(L)) : ''; if (has) (o.fb = o.fb || {})[d.id] = L; else if (o.fb) delete o.fb[d.id]; if (o.fb && !Object.keys(o.fb).length) delete o.fb; if (t) o.f[d.id] = t; else delete o.f[d.id]; if (o.fh) { delete o.fh[d.id]; if (!Object.keys(o.fh).length) delete o.fh; } }
  function setF(o, d, html) { if (o.fb) { delete o.fb[d.id]; if (!Object.keys(o.fb).length) delete o.fb; } const h = Fmt.clean(html, true).replace(/(<br>)+$/, ''), t = fTx(d.k, h), st = t && (Fmt.styled(h) || (LNK.test(d.k) && /<br>/.test(h))); if (t) o.f[d.id] = t; else delete o.f[d.id]; if (st) (o.fh = o.fh || {})[d.id] = h; else if (o.fh) { delete o.fh[d.id]; if (!Object.keys(o.fh).length) delete o.fh; } }   // 한 줄 · 뽑은 문장의 줄 바꿈도 꾸밈(목록에서는 한 줄로)
  const LOOK = ['pp', 'pi', 'pd'], PPOK = /^(cream|mist|rose|#[0-9a-f]{6}([0-9a-f]{2})?)$/i, HXOK = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;   // 책 한 권의 색(종이 · 검은 글자 · 흐린 글자)
  const pack = b => lookTo(b, { bk: 1, tpl: b.tpl, L: b.L, R: b.R, X: b.X || [], ents: b.ents });   // 백업 파일에 넣을 꼴(app.js — 종이 · 글자 색과 이름까지. v9.14 전에는 종이 색이 빠졌음)
  const lookTo = (b, o) => { LOOK.concat('nm', 'qv', 'fp').forEach(k => { if (b[k]) o[k] = b[k]; }); if (b.tc) o.tc = jc(b.tc); if (b.xi) o.xi = b.xi; return o; };
  const fpIn = v => { const f = v && typeof v === 'object' ? v : {}, p = {}; if (/^(face|banner|)$/.test(typeof f.L === 'string' ? f.L : '-')) p.L = f.L; if (f.R === '') p.R = ''; return Object.keys(p).length ? p : null; };
  function norm(b, tpl) {
    const ok = Array.isArray, id = b && TPL[b.tpl] ? b.tpl : (TPL[tpl] ? tpl : 'free'), T = TPL[id];
    const fd = a => (ok(a) ? a.filter(f => f && f.id && KINDS[f.k]).map(f => Object.assign({}, f, { n: typeof f.n === 'string' ? f.n.slice(0, TMAX) : '' })) : null);
    const ents = b && ok(b.ents) ? b.ents.filter(e => e && e.id) : [];
    const zz = o => { if (ok(o.z)) o.z = o.z.filter(x => x && typeof x === 'object' && x.id && x.t); else delete o.z; if (ok(o.zx)) o.zx = o.zx.filter(x => typeof x === 'string'); else delete o.zx; { const m = {}; if (o.nm && typeof o.nm === 'object') Object.keys(o.nm).forEach(k => { if (typeof o.nm[k] === 'string') m[k] = o.nm[k].slice(0, TMAX); }); if (Object.keys(m).length) o.nm = m; else delete o.nm; } { const m = {}; if (o.fh && typeof o.fh === 'object') Object.keys(o.fh).forEach(k => { if (typeof o.fh[k] === 'string') m[k] = o.fh[k]; }); if (Object.keys(m).length) o.fh = m; else delete o.fh; } { const m = {}; if (o.fb && typeof o.fb === 'object') Object.keys(o.fb).forEach(k => { if (!ok(o.fb[k])) return; const L = Thread.clean(o.fb[k]); if (L.length) m[k] = L; }); if (Object.keys(m).length) o.fb = m; else delete o.fb; }
      ['fr', 'fx'].forEach(k => { const f = o[k], F = f && typeof f === 'object' ? fd(f.F) : null; if (!F) { delete o[k]; return; } const n = { F }, X = fd(f.X); if (X && X.length) n.X = X; if (/^(face|banner|plate|)$/.test(typeof f.p === 'string' ? f.p : '-')) n.p = f.p; if (f.n) n.n = 1; o[k] = n; }); };   // v9.14 nm = 이 쪽만의 구역 제목 · v9.16 fr = 이 쪽의 짜임(v10 n = 새 쪽)   // v9.11 쪽의 조각 줄(없으면 틀 그대로)
    ents.forEach(e => { e.f = tf(e.f && typeof e.f === 'object' ? e.f : {}); e.its = ok(e.its) ? e.its.filter(i => i && i.id) : []; zz(e); e.its.forEach(i => { i.f = tf(i.f && typeof i.f === 'object' ? i.f : {}); zz(i); }); });
    const o = { tpl: id, L: fd(b && b.L) || jc(T.L), R: fd(b && b.R) || jc(T.R), X: fd(b && b.X) || [], ents }; LOOK.forEach(k => { if (b && (k === 'pp' ? PPOK : HXOK).test(b[k] || '')) o[k] = b[k]; });   // v9.13 종이 색 pp — 이름 셋 또는 직접 고른 색(#rrggbb · #rrggbbaa) · v9.14 검은 글자 pi · 흐린 글자 pd. 테(pe)는 없앰 — 읽을 때 버림
    { const m = nmIn(b && b.nm, T), p = fpIn(b && b.fp); if (m) o.nm = m; if (p) o.fp = p; const t = Toc.clean(b && b.tc); if (t) o.tc = t; if (b && (b.xi === 'abc' || b.xi === 'g') && T.ix === 'abc') o.xi = b.xi; }   // v12 xi = 오른쪽 탭을 ㄱ~ㅎ로 볼지 그룹으로 볼지(고른 적이 있을 때만)
    o.ents.forEach(e => { Thread.thaw(e.z); e.its.forEach(i => Thread.thaw(i.z)); if (e.zo) { const m = {}; if (typeof e.zo === 'object') [['s', 'lead'], ['t', 'check']].forEach(([k, t]) => { const x = e.zo[k]; if (x && typeof x === 'object' && x.id && x.t === t) { x.sm = k; if (Array.isArray(x.bl)) x.bl = Thread.clean(x.bl); m[k] = x; } }); if (Object.keys(m).length) e.zo = m; else delete e.zo; } }); lgUp(o, T);
    if (id === 'quest') { const qv = (b && +b.qv) || 0; if (qv < 1) dueUp(o); if (qv < 2) tagUp(o); o.qv = 2; }
    return o;
  }
  // v11 상세에 길게 써 둔 글(lg — v9.17~v10.3) → 그 표제의 첫 쪽에: 단계가 있는 책은 타래의 첫 토막, 그 밖은 글 조각. 첫 줄이 이름이던 것(ha)은 그 줄을 이름으로만 남김
  function lgUp(b, T) {
    b.ents.forEach(e => { if (e.sb) delete e.sb; if (T.ix !== 'state' && e.s === 'plan') delete e.s; if (typeof e.lg !== 'string') { delete e.lg; delete e.ha; return; } let h = Fmt.clean(e.lg); const had = !!e.ha; delete e.lg; delete e.ha; if (!Fmt.plain(h).trim()) return;
      if (had) { const i = h.indexOf('<br>'), a = one(Fmt.plain(i < 0 ? h : h.slice(0, i))); if (a === one(e.h)) h = i < 0 ? '' : h.slice(i).replace(/^(\s*<br>)+/, ''); else e.h = ''; } if (!Fmt.plain(h).trim()) return; toPage(e, T); const L = zLayout('L', { b, T: pageT(b, T, e, null), e, it: null }, true); if (!L) return;
      if (T.ix === 'state') { const g = L.find(x => x.t === 'th' && !Zine.filled(x)), B = Thread.from(h); if (g) { g.bl = B; g.html = h = Thread.flat(B); } else { const i = L.findIndex(x => x.id === '@list'); L.splice(i < 0 ? L.length : i, 0, { id: Zine.uid(), t: 'th', lk: 'memo', bl: B, html: Thread.flat(B) }); } } else { const i = L.findIndex(x => x.id === '@list'); L.splice(i < 0 ? L.length : i, 0, { id: Zine.uid(), t: 'p', html: h }); } });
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
    const T = TPL[b.tpl] || TPL.free; let L = b.ents.slice();
    if (star) L = L.filter(e => e.st || e.its.some(i => i.st));
    if (T.ix === 'abc') L = L.map((e, i) => [e, i]).sort((a, z) => (!one(a[0].h)) - (!one(z[0].h)) || U.koSort(one(a[0].h), one(z[0].h)) || a[1] - z[1]).map(x => x[0]);
    else if (T.ix === 'state') { const r = e => ST.findIndex(s => s[0] === stOf(e)); L = L.map((e, i) => [e, i]).sort((a, z) => r(a[0]) - r(z[0]) || a[1] - z[1]).map(x => x[0]); }
    return L;
  }
  const TXK = /^(lead|p|quote|side|note)$/, zTx = x => (x && x.t === 'th' ? one(Thread.lead(x)) : x && TXK.test(x.t) ? one(Zine.plain(Zine.clean(x.html))) : ''), zIm = z => ((Array.isArray(z) ? z : []).find(x => x && x.t === 'img' && x.im) || {}).im || null;
  // v10 새 쪽은 칸이 없으므로 쪽에서 저절로 뽑음 — 한 줄은 위에서 첫 글, 얼굴은 첫 그림, 표는 첫 표. 칸이 있으면 전처럼 그 칸
  function leadTx(b, e) { const D = defs(b, 'L', e), d = D.find(f => f.k === 'lead'), a = d ? one(e.f[d.id]) : ''; if (a || (d && !isNew(e))) return a; const t = f => { const x = D.find(y => y.id === f); return x && /^(lead|text|side|quote)$/.test(x.k) ? one(e.f[x.id]) : ''; }; for (const x of e.z || []) { const v = x.t === 'f' ? t(x.f) : zTx(x); if (v) return v; } return ''; }
  const nmOf = (b, e) => one(e.h) || BView.autoH(leadTx(b, e));   // 이름을 안 지은 것은 첫 줄이 이름(v11 — 적어 두지 않고 볼 때마다)
  const faceOf = e => e.c || (isNew(e) ? zIm(e.z) : null) || (e.its.find(i => i.im) || {}).im || zIm(e.z) || (e.its.map(i => zIm(i.z)).find(Boolean)) || null;
  function tableOf(b, e) { const d = defs(b, 'L', e).find(x => x.k === 'table'), v = d && Array.isArray(e.f[d.id]) ? e.f[d.id] : null; if (v && v.some(r => r && one(r.v))) return v; const t = (e.z || []).find(x => x && x.t === 'table' && Array.isArray(x.rows) && x.rows.some(r => r && one(r.v))); return t ? t.rows : []; }
  function checkOf(b, e) { const d = defs(b, 'L', e).find(x => x.k === 'check' && Array.isArray(e.f[x.id])); if (d) return { id: d.id, L: e.f[d.id].filter(c => c && c.id) }; const z = (e.z || []).find(x => x && x.t === 'check' && Array.isArray(x.items) && x.items.length); return z ? { id: z.id, z: 1, L: z.items.filter(x => x && typeof x === 'object').map((x, i) => ({ id: String(i), t: x.t, d: x.on ? 1 : 0 })) } : { id: '', L: [] }; }
  const picsOf = e => [e.c].concat(e.its.map(i => i.im), Zine.pics(e.z), e.its.flatMap(i => Zine.pics(i.z)));   // v9.11 조각(그림 조각)이 쓰는 그림도 — 판의 위젯에 적어 두어야 정리에서 지워지지 않음
  const picRef = im => (!im ? null : im.b ? { b: im.b } : im.sw && im.id ? { sw: im.sw, id: im.id, tk: im.tk || '' } : im.g ? Object.assign({ g: im.g }, im.a ? { a: im.a } : {}) : null);
  // v12.0.2 표지의 색인 줄 — 사전 · 인물이 그룹으로 보이는 책이면 ㄱ~ㅎ 대신 그룹의 이름들. 책이 펴져 있지 않아도(자료만으로) 셈
  function gpOf(wid, b) {
    if ((TPL[b.tpl] || TPL.free).ix !== 'abc' || b.xi === 'abc' || !b.ents.length) return []; const real = V; V = Object.assign({}, real && real.body === b ? real : { wid, hist: [] }, { body: b, star: false }); const th = Toc.host(BH), vh = BView.host(BH);
    try { return Toc.named() ? Toc.groups().map(g => g.t).slice(0, 16) : []; } catch (err) { return []; } finally { V = real; Toc.host(th); BView.host(vh); }
  }
  const syncGp = wid => { const w = S.items[wid], b = cache.get(wid); if (!isBook(w) || !b || !b.ents.length) return; const g = gpOf(wid, b); if (JSON.stringify(w.gp || []) === JSON.stringify(g)) return; const nw = Object.assign({}, w); if (g.length) nw.gp = g; else delete nw.gp; Store.write('items', wid, nw); };   // 펴는 순간 — v12 전에 저장한 표지도 따라오게
  // 판의 위젯에는 수 · 표지 줄 · 그림 목록만 — 바뀌었을 때만 씀(되돌리기 칸에는 넣지 않음)
  function syncDoc(wid) {
    const w = S.items[wid], b = cache.get(wid); if (!isBook(w) || !b) return;
    const T = TPL[b.tpl] || TPL.free, O = order(b, false);
    const n = O.length, m = b.ents.reduce((k, e) => k + e.its.length, 0), st = T.ix === 'state';
    const cv = (st ? coverSort(O.map(e => ({ e, s: stOf(e), d: T.st ? '' : BView.dueOf(e), r: BView.prOf(e), i: BView.imOf(e) })), T).map(x => x.e) : O).slice(0, 12).map(e => { const o = { id: e.id, h: nmOf(b, e).slice(0, 60), l: one(leadTx(b, e) || (e.its[0] && e.its[0].t) || '').slice(0, 90) }, p = picRef(faceOf(e)); if (p) o.p = p; if (st) { o.s = stOf(e); const d = T.st ? '' : BView.dueOf(e), r = T.st ? 0 : BView.prOf(e), i = T.st ? BView.imOf(e) : 0, tg = BView.tgOf(e); if (d) o.d = d; if (r) o.r = r; if (i) o.i = i; if (!o.l && tg.length) o.l = tg.map(t => '#' + t).join(' ').slice(0, 90); } return o; });
    const pics = b.ents.flatMap(picsOf).filter(Boolean);
    const bl = [...new Set(pics.map(p => p.b).filter(Boolean))].sort(), from = [...new Set(pics.map(p => p.sw).filter(Boolean))].sort();
    const nw = Object.assign({}, w, { n, m, cv, tpl: b.tpl, bl, from }); if (!bl.length) delete nw.bl; if (!from.length) delete nw.from; if (b.nm) nw.nm = Object.assign({}, b.nm); else delete nw.nm; if (st) nw.ns = ST.map(s => b.ents.filter(e => stOf(e) === s[0]).length); else delete nw.ns; { const g = gpOf(wid, b); if (g.length) nw.gp = g; else delete nw.gp; }
    const key = o => JSON.stringify([o.n || 0, o.m || 0, o.cv || [], o.tpl || '', o.bl || [], o.from || [], NK.map(k => (o.nm && o.nm[k]) || ''), o.ns || 0, o.gp || []]);
    if (key(w) !== key(nw)) Store.write('items', wid, nw);
  }
  // v9.15 퀘스트 표지의 차례 — 기한이 가까운 것(이레 안 · 지난 것) → 진행 중 → 예정(우선도) → 미룸 → 완료
  // v9.17 구상 노트 = 보관 → 키우는 중(끌리는 것부터) → 적어 둠(막 적은 것부터) → 묵힘
  function coverSort(L, T) { if (T && T.st) { const R = { done: 0, ing: 1, plan: 2, hold: 3 }; return L.map((c, i) => [c, i]).sort((a, z) => R[a[0].s] - R[z[0].s] || (a[0].s === 'plan' ? z[1] - a[1] : (z[0].i || 0) - (a[0].i || 0) || a[1] - z[1])).map(x => x[0]); } const lim = (() => { const d = When.parse(today()); return When.keyOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)); })(), rk = c => (c.s === 'hold' ? 3 : c.s === 'done' ? 4 : c.d && c.d <= lim ? 0 : c.s === 'plan' ? 2 : 1); return L.map((c, i) => [c, i]).sort((a, z) => rk(a[0]) - rk(z[0]) || (rk(a[0]) < 3 ? (a[0].d || '9999').localeCompare(z[0].d || '9999') || (a[0].r || 9) - (z[0].r || 9) : 0) || a[1] - z[1]).map(x => x[0]); }
  // 블록으로 쓴 글은 줄글(html)을 빼고 저장 — 읽을 때 다시 폄(thread.js)
  const slimE = L => L.map(e => { const z = Thread.slim(e.z), I = e.its.map(i => { const y = Thread.slim(i.z); return y === i.z ? i : Object.assign({}, i, { z: y }); }), its = I.every((x, k) => x === e.its[k]) ? e.its : I; return z === e.z && its === e.its ? e : Object.assign({}, e, { its }, z ? { z } : {}); });
  function flush(wid) {
    clearTimeout(saveT.get(wid)); saveT.delete(wid);
    const b = cache.get(wid); if (!b || !S.items[wid]) return Promise.resolve();
    syncDoc(wid);
    const v = { bk: 1, tpl: b.tpl, L: b.L, R: b.R, ents: slimE(b.ents), at: Date.now() }; if (b.X && b.X.length) v.X = b.X; lookTo(b, v);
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
  const picHtml = im => (!im ? '' : im.g ? `<span class="bk-grad" style="background:${gradCss(im.g)}">${Preset.art(im.a)}</span>` : im.b ? `<img data-b="${esc(im.b)}" alt="" draggable="false" decoding="async">` : im.sw ? `<img src="${esc(Store.fileUrl(`shots/${im.sw}/${im.id}.t.jpg`, im.tk || ''))}" alt="" draggable="false" decoding="async">` : '');
  function hydrate(r) {
    $$('img[data-b]', r).forEach(im => { if (im.getAttribute('src')) return; const id = im.dataset.b, d = Scrap.cached(id); if (d) { im.src = d; return; } Scrap.blob(id).then(x => { if (!im.isConnected) return; if (x) im.src = x; else im.classList.add('bad'); }); });
    if (typeof Sticker !== 'undefined') Sticker.hydrate(r);
  }
  const picUrl = im => (im && im.sw ? Store.fileUrl(`shots/${im.sw}/${im.id}.t.jpg`, im.tk || '') : '');
  // 담아 온 장면(it)은 작은 그림만 함께 쓰므로, 누르면 그 자리에서 원본을 불러와 크게(v12 — 전에는 묶음 창으로 갔음. 그 길은 [묶음에서 열기]에). PDF의 장은 그림 파일이 없어 작은 그림 그대로
  async function srcPic(w, id) { try { const B = await Shots.load(w), p = B && B.pages.find(x => x.id === id); return p && !p.f && p.e ? Shots.url(w, p) : ''; } catch (e) { return ''; } }
  function viewPic(im, cap, it) {
    if (!im || im.g) return; const live = srcLive(it), at = live ? [it.src.w, it.src.p] : im.sw && typeof Shots !== 'undefined' && S.items[im.sw] && !S.items[im.sw].trashed ? [im.sw, im.id] : null;   // 그림 조각으로 떼어 낸 장면도 원본으로
    const lb = el(`<div class="vb-lb" role="dialog" aria-label="그림 크게 보기"><div class="vb-lb-in">${picHtml(im)}<div class="vb-lb-c"><b></b><span></span>${live ? `<button type="button" class="ibtn" data-src>${ic('out')}<span>묶음에서 열기</span></button>` : ''}<button type="button" class="ibtn" aria-label="닫기" title="닫기 (Esc)">${ic('x')}</button></div></div></div>`);
    $('b', lb).textContent = cap || '그림'; if (live) $('.vb-lb-c > span', lb).textContent = srcText(it, true); hydrate(lb);
    if (at) { const g = $('.vb-lb-in > img', lb); if (g && im.w && im.h) g.style.width = `min(${im.w}px,92vw,calc((100vh - 120px)*${(im.w / im.h).toFixed(4)}))`; srcPic(...at).then(u => { if (!lb.isConnected || !g) return; if (!u) { g.style.width = ''; return; } const n = new Image(); n.onload = () => { if (lb.isConnected) g.src = u; }; n.onerror = () => { g.style.width = ''; }; n.src = u; }); }
    const shut = () => { lb.remove(); document.removeEventListener('keydown', key, true); };
    const key = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); shut(); } };
    lb.addEventListener('click', ev => { if (ev.target.closest('[data-src]')) { shut(); goSrc(); } else if (ev.target === lb || ev.target.closest('button')) shut(); });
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
    const sig = JSON.stringify([w.tpl, w.n || 0, w.m || 0, cv, w.nm || 0, w.ns || 0, w.gp || 0, q ? today() : 0]); if (b._bsig === sig) return; b._bsig = sig;
    b.dataset.tpl = TPL[w.tpl] ? w.tpl : 'free';
    $('.bk-chip', b).textContent = T.n; $('.bk-cn', b).textContent = w.n ? subText(w) : '';
    const ix = $('.bk-cix', b); ix.hidden = T.ix !== 'abc' || !cv.length;
    const gp = T.ix === 'abc' && Array.isArray(w.gp) ? w.gp.filter(x => typeof x === 'string' && x).slice(0, 16) : []; ix.classList.toggle('grp', gp.length > 0);
    if (!ix.hidden && gp.length) ix.innerHTML = gp.map(n => `<i class="on">${esc(nip(n, 12))}</i>`).join('');
    else if (!ix.hidden) { const has = new Set(cv.map(c => choOf(c.h))); ix.innerHTML = TABS.slice(0, 14).map(c => `<i class="${has.has(c) ? 'on' : ''}">${c}</i>`).join(''); }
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
    cache.set(id, norm({ tpl, ents: o.ents || [] }, tpl)); seenAt.set(id, now);
    if (o.put) o.put('items', id, doc); else tx(o.label || `${T.n} 책을 만들었어요`, put => put('items', id, doc), { quiet: true });
    setTimeout(() => flush(id), 60);
    if (o.open !== false) requestAnimationFrame(() => { if (typeof Canvas !== 'undefined') Canvas.select(id, false); open(id, o.ents && o.ents.length ? {} : planOn(T) ? { view: 'plan', focus: true } : { add: true }); });
    return id;
  }
  // 새 책 고르기(v10 설계 그림 05) — 실제 펼침 그대로의 그림으로(내용은 견본의 것). 여기서 정하는 것은 목록의 모양과 첫 쪽뿐이고, 그다음 쪽부터는 전부 따로
  function spread(k) {
    if (k === 'free') return '<div class="bk-spd e"></div>'; const L = SAMPLE[k](), o = { tpl: k, name: SNAME[k] }, e = L[0], t = (d, x) => thumb(d, Object.assign({}, o, x));
    const two = k === 'quest' ? [t({ s: 'L', ents: L }, { vw: 'list', sel: e.id }), t({ s: 'R', ents: L }, { vw: 'list', sel: e.id })] : k === 'idea' ? [t({ s: 'L', ents: L }, { vw: 'plan' }), t({ s: 'L', o: e, raw: 1 })] : [t({ s: 'L', o: e, raw: 1 }), t({ s: 'R', o: e.its[0], e, raw: 1 })];
    return `<div class="bk-spd">${two.join('')}</div>`;
  }
  function pickTpl(o = {}) {
    return U.dialog({ title: o.title || '어떤 책을 만들까요', text: o.text || '', wide: true, cls: 'bk-pick bk-new10', cancel: false, ok: '닫기',
      body: `<div class="bk-tps" role="list">${PICKS.map(k => `<div class="bk-tp" role="button" tabindex="0" data-t="${k}">${spread(k)}<b>${esc(TPL[k].n)}</b><em>${esc(TPL[k].one)}</em></div>`).join('')}</div>`,
      onMount: (d, done) => { setShots(d); d.addEventListener('click', ev => { const b = ev.target.closest('.bk-tp'); if (b) done({ tpl: b.dataset.t }); }); d.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('.bk-tp')) { ev.preventDefault(); ev.stopPropagation(); ev.target.click(); } }); const f = $('.bk-tp', d); if (f) setTimeout(() => f.focus({ preventScroll: true }), 30); } }).then(v => (v && typeof v === 'object' ? v : null));
  }
  // ‘기본’ 탭의 프리셋 — 책의 종류마다 처음 쪽의 모양(내용은 견본의 것)
  function baseShape(tpl, side) { const T = TPL[tpl], b = { tpl, L: jc(T.L), R: jc(T.R), X: [], ents: [] }, e = SAMPLE[tpl]()[0], it = e.its[0] || null, c = { b, T: pageT(b, T, e, it), e, it }; const d = copyOf(side, side === 'L' ? e : it, c); if (side === 'R') d.o.im = jc(Preset.IM[{ people: 'glove', mag: 'rain', dict: 'lunch', quest: 'letter', idea: 'room', free: 'rain' }[tpl]]); return d; }
  async function add(zoneId, pos) {
    const z = S.zones[zoneId]; if (!z) { U.toast('놓을 구역이 없어요 — 구역을 먼저 만들어 주세요', 3000); return null; }
    const v = await pickTpl(); if (!v) return null;
    return create(zoneId, v.tpl, pos ? { pos } : {});
  }

  /* ---------- 책 창 ---------- */
  let V = null;   // { root, wid, body, eid, iid, star, t … }
  let BK = null, pill = null;
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
  const fadeY = e => { if (!e) return; const max = e.scrollHeight - e.clientHeight, a = e.scrollTop; e.classList.toggle('sf-s', max > 2 && a > 2); e.classList.toggle('sf-e', max > 2 && a < max - 2); };
  function cur() {
    const b = V.body, T = tplB(b); let o = null; const ox = () => o || (o = readO(b, V.star)), of = id => (id == null ? null : (V.star ? ox() : b.ents).find(x => x.id === id) || null), R = (e, it, ii) => ({ b, T: pageT(b, T, e, it), get O() { return ox(); }, e, get ei() { return e ? ox().indexOf(e) : -1; }, it, ii });   // 돌려주는 T는 그 펼침의 것(v9.16 이 쪽만의 그림 자리) · 차례(O)는 물을 때만 셈
    if (V.vw) { const e = of(V.eid), it = e && drOn() ? e.its.find(x => x.id === V.iid) || null : null; if (V.dr && !it) V.dr = ''; return R(e, it, it ? e.its.indexOf(it) : -1); }   // v9.15 모아 보는 쪽 — 고른 것이 없을 수 있음 · v12 상세에서 뒤쪽을 보는 중이면 그 장
    const e = of(V.eid) || ox()[0] || null; V.eid = e ? e.id : null;
    let ii = e ? e.its.findIndex(i => i.id === V.iid) : -1; if (e && ii < 0) ii = 0; const it = e ? e.its[ii] || null : null; V.iid = it ? it.id : null;
    return R(e, it, it ? ii : -1);
  }
  // v12 읽는 차례 — 단계가 없는 책은 그룹을 차례로 이은 것(leaf.js · toc.js), 그 밖에는 전처럼
  const readO = (b, star) => (V && V.body === b && (TPL[b.tpl] || TPL.free).ix !== 'state' && Leaf.mode() === 'g' ? Leaf.seq() : order(b, star));
  const touch = () => { if (!V) return; saveSoon(V.wid); if (V.pend) { const v = V, id = V.pend; V.pend = ''; setTimeout(() => { if (V === v && v.body && !v.pend) note(v.body.ents.find(x => x.id === id)); }, 0); } };
  /* 되돌리기의 걸음(V.hist) — 걸음 하나 = 그 표제의 ‘하기 전’ 모습. 이름 · 태그 · 단계 · 틀의 글 칸처럼 걸음을 남기지 않고 바뀐 것은 V.seen(마지막 걸음을 마친 모습)과 견줘 알아내고, 다음 걸음 앞에 따로 세움(auto)
     — Ctrl+Z 한 번이 두 가지를 함께 되돌려, 그 사이에 쓴 글까지 사라지지 않게(v11) */
  const bareJ = e => JSON.stringify(e, (k, v) => (k === 'at' ? undefined : v)), note = e => { if (V && V.seen && e) V.seen.set(e.id, { k: bareJ(e), j: JSON.stringify(e) }); };
  const loose1 = e => { const q = V && V.seen && e ? V.seen.get(e.id) : null; return q && q.k !== bareJ(e) ? q : null; }, pushH = (h, re) => { V.hist.push(h); if (V.hist.length > 30) V.hist.shift(); if (!re) V.redo = []; const u = $('.bk-zundo', V.root); if (u) u.disabled = false; return h; };
  const auto = e => { if (!V || !V.seen || !e) return false; const q = loose1(e); if (q) pushH({ id: e.id, j: q.j, t: Date.now() }); if (q || !V.seen.has(e.id)) { note(e); if (V.pend === e.id) V.pend = ''; } return !!q; };
  const fresh = () => { if (!V || !V.seen || !V.body) return; V.pend = ''; [...V.seen.keys()].forEach(id => { const e = V.body.ents.find(x => x.id === id); if (e) note(e); else V.seen.delete(id); }); }, pre = () => { commit(); if (V && V.body && V.vw !== 'toc') auto(cur().e); };   // fresh = 여러 표제를 한꺼번에 바꾼 다음 — 지금 모습이 기준(반쪽만 되돌아가지 않게) · pre = 그런 일을 하기 바로 전 · 다른 쪽으로 갈 때(v12.0.1 — 떠난 쪽에서 쓴 것도 쓴 차례대로 되돌아가게)

  // 칸 — 구역 제목은 언제든 눌러서 바로 고침(v10 — 그 쪽만 바뀜)
  const CEP = 'contenteditable="plaintext-only" spellcheck="false" role="textbox"';
  const capHtml = (d, o, tag = 'h6', cls = 'dx-cap') => `<${tag} class="${cls}"><span class="cn" data-fn="${esc(d.id)}" ${CEP} tabindex="-1" data-ph="제목 없음" aria-label="구역 제목" title="구역 제목 — 누르면 바로 고쳐요(이 쪽만)">${esc(fnm(d, o))}</span></${tag}>`;
  // 칸의 흐린 글 — 제목이나 부르는 이름을 바꾼 칸에서는 처음 정해진 말(‘이 사람을 한 문장으로’)이 맞지 않으므로 두루 맞는 말로
  const phOf = (d, o) => { const b = V.body, S = o && Array.isArray(o.its) ? 'L' : 'R', t0 = (TPL[b.tpl] || TPL.free)[S].find(x => x.id === d.id), nm = b.nm || {}, moved = !!t0 && (fnm(d, o) !== t0.n || !!(S === 'L' ? nm.ent : nm.it)); if (d.k === 'check') return moved || !d.ph ? '쓰고 Enter' : d.ph; return moved && d.ph ? '여기에 써요' : d.ph || ''; };
  const nmSpan = (k, v, tip) => `<span class="nm" data-nm="${k}" ${CEP} tabindex="-1" aria-label="부르는 이름" title="${tip}">${esc(v)}</span>`;
  const ckRow = c => `<li data-c="${esc(c.id)}" class="${c.d ? 'on' : ''}"><button type="button" class="b" role="checkbox" aria-checked="${c.d ? 'true' : 'false'}" aria-label="다 했어요"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.4 8.4l3 3 6.2-6.6"/></svg></button><input class="t" value="${esc(c.t || '')}" maxlength="200" aria-label="할 일"><button type="button" class="x" aria-label="줄 빼기" title="줄 빼기">${ic('x')}</button></li>`;
  const tbRow = (k, v, ph) => `<div class="bk-tr"><input class="k" value="${esc(k || '')}" maxlength="24" placeholder="이름" aria-label="이름"><input class="v" value="${esc(v || '')}" maxlength="200" placeholder="${esc(ph || '')}" aria-label="${esc(k || '값')}"><button type="button" class="x" aria-label="줄 빼기" title="줄 빼기">${ic('x')}</button></div>`;
  function fieldHtml(d, o, b) {   // b = 쪽에 놓인 그 칸(글자 크기 · 줄 맞춤 · 두 단 · 첫 글자 크게 — v10.1)
    const v = o.f[d.id], id = esc(d.id), ph = esc(phOf(d, o)), nm = esc(lbOf(d, o)), nt = (fnm(d, o) ? '' : ' no-t') + (b ? (/^[sl]$/.test(b.sz || '') ? ' fs-' + b.sz : '') + (/^[cr]$/.test(b.al || '') ? ' fa-' + b.al : '') : '');
    const B = /^(lead|quote|side|text)$/.test(d.k) ? fBl(d, o) : null, tx = c => (B ? Thread.slot(B, c + ' bk-ce', phOf(d, o), ' data-v') : `<div class="${c} bk-ce" data-v data-rich contenteditable="true" spellcheck="false" role="textbox" aria-multiline="true" aria-label="${nm}" data-ph="${ph}">${fHtml(d, o)}</div>`);   // 글을 긁으면 꾸밈 막대(fmt.js)
    if (d.k === 'lead') return `<div class="bk-fd k-lead${nt}" data-f="${id}">${capHtml(d, o)}${tx('dx-df')}</div>`;
    if (d.k === 'quote') return `<div class="bk-fd k-quote${nt}" data-f="${id}">${capHtml(d, o)}<div class="bk-q">${tx('bk-qt')}</div></div>`;
    if (d.k === 'side') return `<aside class="bk-fd k-side${nt}" data-f="${id}">${capHtml(d, o, 'h6', 'bk-sh')}${tx('dx-u')}</aside>`;
    if (d.k === 'table') { const rows = Array.isArray(v) && v.length ? v.map(r => (Array.isArray(r) ? { k: r[0], v: r[1] } : r || {})) : (d.rows || ['']).map(k => ({ k, v: '' })); return `<div class="bk-fd k-table${nt}" data-f="${id}">${capHtml(d, o)}<div class="bk-tb${d.hz ? ' hz' : ''}">${rows.map(r => tbRow(r.k, r.v)).join('')}</div><button type="button" class="bk-tradd">${ic('plus')}<span>줄</span></button></div>`; }
    if (d.k === 'check') { const L = Array.isArray(v) ? v.filter(c => c && c.id) : [], dn = L.filter(c => c.d).length; return `<div class="bk-fd k-check${nt}" data-f="${id}">${capHtml(d, o)}<i class="bk-ckn">${L.length ? `${dn} / ${L.length}` : ''}</i><div class="bk-ckbar"${L.length ? '' : ' hidden'}><i style="width:${L.length ? Math.round(dn / L.length * 100) : 0}%"></i></div><ul class="bk-ck">${L.map(ckRow).join('')}</ul><input class="bk-cknew" maxlength="200" placeholder="${ph}" aria-label="새 할 일"></div>`; }
    return `<div class="bk-fd k-text${colsOf(d, b) === 2 ? ' c2' : ''}${b && b.cap ? ' fcap' : ''}${nt}${d.tone ? ' tone-' + esc(d.tone) : ''}" data-f="${id}">${capHtml(d, o)}${tx('dx-y')}</div>`;
  }
  const colsOf = (d, b) => (b && (b.cols === 1 || b.cols === 2) ? b.cols : d.cols === 2 ? 2 : 1);
  const srcText = (it, long) => (it.src && it.src.n ? `${it.src.n}에서 담음` : it.im && it.im.g ? (long ? '견본 색 칸 — 그림을 끌어 놓거나 눌러서 바꿔요' : '견본') : '직접 씀');
  const itLine = it => one(it.t) || one(Object.values(it.f).find(v => typeof v === 'string' && v.trim()) || '').slice(0, 60) || (Array.isArray(it.z) ? it.z.map(zTx).find(Boolean) || '' : '').slice(0, 60) || '(한 줄 없음)';
  const coverHtml = (e, kind, face = '얼굴') => `<div class="bk-cvw ${kind}"><button type="button" class="bk-cv ${kind}${e.c ? '' : ' none'}" data-cv title="${e.c ? (e.c.g ? '견본 그림 — 누르면 그림 고르기' : '누르면 원본 크기로 — 우클릭하면 꾸미고 바꿔요') : kind === 'face' ? `${face === '얼굴' ? '얼굴 그림' : face} 넣기 — 눌러서 고르거나 끌어 놓기` : '배너 그림 넣기 — 눌러서 고르거나 끌어 놓기'}">${e.c ? picHtml(e.c) : `${ic('image')}<span>${kind === 'face' ? face : '배너 그림'}</span>`}</button></div>`;

  /* ---------- 첫 쪽을 목록 · 적어 둠의 오른쪽에(v11) ----------
     상세 = 그 표제의 첫 쪽(왼쪽 쪽) 그 자체. 목록에서 열든 펼쳐서 열든 같은 쪽이고 어디서나 바로 고침 — 전의 ‘상세 종이’와 읽기만 되던 목록의 오른쪽을 걷음.
     머리 = 어디인지 · [끌림 | 상세] · 글자 수 · [펼치기] / 아래 = 뒤에 붙인 장들과 [＋] */
  function htmlD(c) {
    const { T, e } = c, plan = V.vw === 'plan', hd = (n, b) => `<div class="dx-rh dth"><i>${esc(plan ? stName({ s: 'plan' }) : T.ent)}</i>${plan ? BView.rtB(1) : ''}<span class="dt-n">${n ? fmt(n) + '자' : ''}</span>${b ? `<button type="button" class="dt-open" data-open title="두 쪽으로 펼치기 — 뒤에 장을 붙여 가요">${ic('bookw')}<span>펼치기</span></button>` : ''}</div>`; if (!e) return `${hd(0, 0)}<div class="dt-0">${plan ? '왼쪽 줄을 누르면<br>그 첫 쪽이 여기에 펴져요' : ''}</div>`;
    return hd(BView.pgN(e), 1) + (c.it ? htmlR(c, true) : htmlL(c, true)) + `<div class="pgn-ft">${Leaf.strip(c, { w: 11 })}</div>`;   // v12 뒤에 붙인 쪽도 여기서 — 아래의 번호로 넘김(적어 둠으로 되돌린 것도 키우며 붙인 쪽이 그대로 보임)
  }
  function paintD() { const R = $('.dx-pg.r', V.root), c = cur(), e = c.e; Thread.drop(R); if (e && V.vw) toPage(e, tplB(V.body)); R.dataset.e = e ? e.id : ''; R.dataset.i = c.it ? c.it.id : ''; R.classList.remove('wr'); R.innerHTML = htmlD(c); $$('textarea', R).forEach(grow); setShots(R); hydrate(R); fadeY(R); BView.touchy(); }
  // 상세에서 쪽 넘기기(i = 몇째 뒤쪽, -1 = 첫 쪽) · 뒤에 한 쪽 더 — 단계는 그대로 두고 그 자리에서(v12 — 전에는 ‘키우는 중’으로 옮기며 두 쪽으로 폈음)
  function leafD(e, i) { if (!dt() || !e) return; commit(); const it = i >= 0 ? e.its[i] : null; V.dr = it ? e.id : ''; V.iid = it ? it.id : null; Zine.clear(); paintD(); const R = $('.dx-pg.r', V.root); R.scrollTop = 0; fadeY(R); Thread.after(V.root); Zine.after(); }
  function growIt() { const c = cur(), e = c.e; if (!e) return; if (!dt()) { addIt(); return; } commit(); e.its.push({ id: U.uid(), t: '', f: {}, at: Date.now(), ...blank('R', c.T) }); e.at = Date.now(); touch(); leafD(e, e.its.length - 1); BView.mirror(e); }
  /* 첫 쪽의 맨 위 — 한 줄 요약 · 할 것들. 단계 단추의 오른쪽에서 켜고 끔(둘 다 끈 것이 처음 — 열자마자 타래). 여느 조각과 같은 것(lead · check)이라 옮기고 뺄 수 있고, 둘 다 켜면 나란히.
     끄면 적어 둔 것은 표제의 zo{ s · t }에 접어 둠 — 다시 켜면 그대로 */
  const SUM = { s: ['한 줄 요약', () => ({ t: 'lead', hn: '한 줄로', html: '', sm: 's' })], t: ['할 것들', () => ({ t: 'check', title: '할 것들', items: [], bar: 0, sm: 't' })] };
  const sumTg = e => { if (V.shot || V.pz || !isNew(e)) return ''; const z = Array.isArray(e.z) ? e.z : []; return `<span class="sm-tg" role="group" aria-label="첫 쪽에 보일 것">${Object.keys(SUM).map(k => { const on = z.some(x => x && x.sm === k), in1 = !on && e.zo && e.zo[k]; return `<button type="button" data-sum="${k}" class="${on ? 'on' : ''}${in1 ? ' in' : ''}" aria-pressed="${on}" title="${SUM[k][0]} ${on ? '끄기 — 적어 둔 것은 남아요' : in1 ? '켜기 — 적어 둔 것이 있어요' : '켜기'}">${SUM[k][0]}</button>`; }).join('')}</span>`; };
  function sumFlip(k) {
    const c = cur(), e = c.e; if (!e || !SUM[k]) return; ZH.snap(); const L = zLayout('L', c, true); if (!L) return; const x = L.find(y => y && y.sm === k), mate = L.find(y => y && y.sm && y.sm !== k), nw = SUM[k][1]();
    if (x) { L.splice(L.indexOf(x), 1); if (mate && mate.w === 'half') delete mate.w; if (Zine.filled(x) || (x.title || x.hn) !== (nw.title || nw.hn)) { delete x.w; if (Array.isArray(x.bl)) delete x.html; (e.zo = e.zo || {})[k] = x; } ZH.changed('L'); return; }
    const old = e.zo && e.zo[k], b = old || Object.assign({ id: Zine.uid() }, nw), at = L.findIndex(y => y.id === '@state'); if (old) { delete e.zo[k]; if (!Object.keys(e.zo).length) delete e.zo; Thread.thaw([b]); if (L.some(y => y.id === b.id)) b.id = Zine.uid(); }
    if (mate) { mate.w = b.w = 'half'; L.splice(L.indexOf(mate) + (k === 's' ? 0 : 1), 0, b); } else L.splice((at < 0 ? L.findIndex(y => y.id === '@top') : at) + 1, 0, b); ZH.changed('L'); if (old) return; const z = $(`.zb[data-zid="${CSS.escape(b.id)}"]`, pgIn('L')), t = z && ($('.zb-add', z) || $('[data-zrich]', z)); if (t) t.focus({ preventScroll: true });
  }

  // 책 이름 옆 — 수와 부르는 이름(눌러서 바로 고침 — v10에서 틀 손보기의 띠에서 옮겨 옴)
  const NMT = { ent: '왼쪽 쪽 하나를 부르는 이름 — 누르면 바로 고쳐요(＋ 단추 · 표지 · 찾기에 보여요)', it: '오른쪽 쪽 하나를 부르는 이름 — 누르면 바로 고쳐요' };
  function subHtml(b, T) {
    if (T.ix === 'state') { const s = stSum(ST.map(x => b.ents.filter(e => stOf(e) === x[0]).length), T); return nmSpan('ent', T.ent, NMT.ent) + (s ? `<i>${s}</i>` : ''); }
    const L = b.ents; return `${nmSpan('ent', T.ent, NMT.ent)}<i>${fmt(L.length)} ·</i>${nmSpan('it', T.it, NMT.it)}<i>${fmt(L.reduce((k, e) => k + e.its.length, 0))}</i>`;
  }
  function paintBar() {
    const r = V.root, w = S.items[V.wid] || {}, b = V.body, T = tplB(b), pz = V.pz, nm = $('.bk-name', r); if (document.activeElement !== nm) nm.textContent = pz ? pz.n : w.name || T.n;
    { const s = $('.dx-sub', r); if (!s.contains(document.activeElement)) s.innerHTML = pz ? '<i>프리셋의 모양을 고치는 중</i>' : subHtml(b, T); }
    $('.bk-add span', r).textContent = T.ent; $('.bk-add', r).title = `새 ${T.ent} — 백지에서 시작해요(앞 쪽 복제 · 프리셋도 거기서)`;
    const st = $('.bk-star', r); st.classList.toggle('on', !!V.star); st.setAttribute('aria-pressed', String(!!V.star));
    const zed = $('.bk-zed', r); zed.classList.toggle('on', !!V.zm); zed.setAttribute('aria-pressed', String(!!V.zm)); $('.bk-zbar', r).hidden = !V.zm; $('.bk-zundo', r).disabled = !ZH.can(); Zine.paperOn($('.dx-book', r), b);
    const dx = $('.dx', r); dx.className = `dx bk bkz bk-t-${b.tpl}${V.zm ? ' bk-zm' : ''}${V.vw ? ' bv-on' : ''}${pz ? ` bk-pz ${pz.s === 'R' ? 'r' : 'l'}` : ''}`; dx.setAttribute('aria-label', pz ? `프리셋 ‘${pz.n}’ 모양 고치기` : `${w.name || T.n} — 책`);
  }
  const stRadio = (e, T) => `<div class="bk-st" role="radiogroup" aria-label="상태">${stL(T).map(s => `<button type="button" role="radio" data-s="${s[0]}" aria-checked="${stOf(e) === s[0] ? 'true' : 'false'}" class="${stOf(e) === s[0] ? 'on' : ''}">${s[1]}</button>`).join('')}</div>`;
  const stateHtml = e => { const T = tplB(V.body); return T.ix === 'state' ? `<div class="bk-sth">${stRadio(e, T)}${sumTg(e)}</div>` + BView.strip(e) : ''; };   // 상태 + 기한 · 우선도 · 중요도 · 태그(구상 노트는 끌림 · 태그) — 상태가 없는 틀은 빈 글
  const dfOf = o => ({ df: isNew(o) || !Array.isArray(o.z) || !!o.zd });   // df = 처음 짜임의 폭과 여백(글과 곁글의 나란한 폭 …) — v9.11~v9.17에 [편집]으로 손본 쪽만 그때 모습 그대로
  // 왼쪽 쪽의 속 — 화면과 작은 그림(shot)이 함께 씀
  function htmlL(c, det) {   // det = 목록 · 적어 둠의 오른쪽에(머리와 백지의 안내 없이)
    const { b, T, e, ei } = c, w = S.items[V.wid] || {}, name = V.shot ? V.name : w.name || T.n;
    if (!e) return `<div class="dx-rh"><span>${esc(name)}</span><i></i></div><div class="dx-none bk-none">${ic('bookw')}<b>${V.star ? `별표한 ${T.ent}${iga(T.ent)} 없어요` : `아직 빈 책이에요`}</b><span>${V.star ? '위의 [별표한 것만]을 풀면 전부 보여요' : esc(T.one)}</span>${V.star ? '' : `<button type="button" class="ibtn primary bk-add2">${ic('plus')}<span>첫 ${T.ent} 쓰기</span></button><button type="button" class="ibtn bk-fillsmp" title="이 책을 어떻게 쓰는지 보여 주는 예시를 넣어요 — 지우고 쓰면 돼요">${ic('layers')}<span>견본 내용으로 채워 보기</span></button>`}</div>`;
    const nw = isNew(e), D = defs(b, 'L', e), lead = T.cover === 'face' ? D.find(f => f.k === 'lead') : null, tbl = T.cover === 'face' ? D.find(f => f.k === 'table') : null;   // 얼굴 옆 자리 — 한 줄 소개 · 첫 표
    const rhR = det || V.shot || V.pz ? '' : T.ix === 'state' ? stName(e) : rhOf(c);
    const hw = `<div class="dx-hw${nw && !one(e.k) ? ' nk' : ''}"><h1 class="dx-h1" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="${esc(T.ent)} 이름 — 누르면 바로 고쳐요" data-ph="${esc(T.hph)}">${esc(e.h || '')}</h1><span class="bk-kick" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="갈래 — 누르면 바로 고쳐요" title="갈래 — 누르면 바로 고쳐요${T.ix === 'state' ? '' : '. 오른쪽 탭의 그 그룹으로 옮겨 가요'}" data-ph="${esc(T.kick)}">${esc(e.k || '')}</span><em></em><span class="bk-etl"><button type="button" class="bk-est${e.st ? ' on' : ''}" aria-pressed="${e.st ? 'true' : 'false'}" title="별표" aria-label="별표">${ic('star')}</button><button type="button" class="bk-emore" title="이 ${T.ent} — 복제 · 프리셋 · 차례 · 지우기" aria-label="더 보기">${ic('more')}</button></span></div>${T.ix === 'state' ? '' : BView.tagLine(e, det)}`;
    const its = e.its, list = T.list === 'strip' ? '' : `<h6 class="dx-cap bk-lcap">${nmSpan('it', T.it, '오른쪽 쪽을 부르는 이름 — 누르면 바로 고쳐요(이 책 전체에)')}<em>${its.length ? '' : `그림 · 글 한 장씩 — 이 ${T.ent}에 딸려요`}</em></h6><ol class="dx-ol${its.length > 3 ? '' : ' one'}">${its.map((it, i) => `<li><button type="button" data-i="${i}" class="${i === c.ii ? 'on' : ''}"${i === c.ii ? ' aria-current="true"' : ''}><b>${num(i)}</b><span>${esc(itLine(it))} <cite>¶ ${T.list === 'log' && it.at ? esc(dayText(it.at)) + ' · ' : ''}${esc(srcText(it))}</cite></span></button></li>`).join('')}</ol><button type="button" class="bk-addit" title="${T.it} 더하기${nw ? '' : ' — 그림을 붙여넣거나 끌어 놓아도 돼요'}">${ic('plus')}<span>${T.it}</span></button>`;
    V.zc = c; V.zskip = [lead, tbl].filter(Boolean); V.zp.L = { cover: T.cover === 'banner' ? coverHtml(e, 'banner') : '', top: T.cover === 'face' ? `<div class="bk-top">${coverHtml(e, 'face', T.face || '얼굴')}<div class="bk-tt">${hw}${lead ? fieldHtml(lead, e) : ''}${tbl ? fieldHtml(tbl, e) : ''}</div></div>` : hw, state: stateHtml(e), list };
    if (det) return Zine.flow(zLayout('L', c, false), 'L', dfOf(e)) + (T.ix !== 'state' && isBlank('L', e) ? '<p class="bk-hint"><span>빈 곳을 누르고 바로 써요 — 우클릭하면 그림 · 표 · 타래도</span></p>' : '');
    return `<div class="dx-rh"><span>${esc(name)}</span><i>${esc(rhR)}</i></div>${Zine.flow(zLayout('L', c, false), 'L', dfOf(e))}${!V.shot && !V.pz && isBlank('L', e) ? guide('L', c) : ''}`;
  }
  function paintL(c) {
    const L = $('.dx-pg.l', V.root); Thread.drop(L); L.dataset.e = c.e ? c.e.id : ''; L.classList.remove('wr'); L.innerHTML = htmlL(c); if (!c.e) return;
    $$('textarea', L).forEach(grow); setShots(L); hydrate(L); fadeY(L); BView.touchy();
  }
  const stripHtml = (e, ii, T) => `<div class="bk-strip" role="list" aria-label="이 ${T.ent}의 ${T.it}">${e.its.map((it, i) => `<button type="button" role="listitem" data-i="${i}" class="${i === ii ? 'on' : ''}" title="${esc(itLine(it))}"><i>${it.im || zIm(it.z) ? picHtml(it.im || zIm(it.z)) : ic('paper')}</i><b>${num(i)}</b></button>`).join('')}<button type="button" class="bk-addit sq" title="${T.it} 더하기 — 그림을 붙여넣거나 끌어 놓아도 돼요" aria-label="${T.it} 더하기">${ic('plus')}</button></div>`;
  // 몇 쪽짜리인지(목록의 줄 · 목차의 카드) — 단계가 있는 책은 첫 쪽까지 세고, 사전 · 잡지는 ‘보기 3’처럼 그 이름으로, 백지 책은 오른쪽 쪽이 여럿일 때만
  const nPg = (e, min) => { const T = tplB(V.body), n = e.its.length; return T.ix === 'state' && !(V.body.nm || {}).it ? (n ? `${fmt(n + 1)}쪽` : '') : T.it === '장' ? (n > 1 ? `오른쪽 ${fmt(n)}쪽` : '') : n > (min || 0) ? `${T.it} ${fmt(n)}` : ''; };
  // 머리의 오른쪽 — 그 쪽이 든 그룹과 몇째 쪽인지(ㄱ~ㅎ로 볼 때는 그 글자)
  const rhOf = c => { if (Leaf.mode() === 'abc') return one(c.e.h) ? (choOf(c.e.h) === 'A' ? 'A–Z · 숫자' : choOf(c.e.h)) : `새 ${c.T.ent}`; const g = Leaf.groupAt(c.e.id), L = Leaf.leaves(c), k = L.findIndex(x => x.on) + 1; return `${g && (g.n || Toc.groups().length > 1) ? g.t + ' · ' : ''}${k}`; };
  function htmlR(c, det) {   // det = 목록 · 적어 둠의 상세에서 뒤쪽을 볼 때(머리 없이)
    const { T, e, it, ii } = c, z = it ? zLayout('R', c, false) : [], n = e ? e.its.length : 0;
    const right = !e || !it ? '' : `<span>${esc(one(e.h) || T.ent)}${n > 1 ? ` ${ii + 1} / ${n}` : ''}</span>`;   // 쪽을 넘기고 더하는 것은 책 아래의 번호로(v12)
    const rh = det ? '' : `<div class="dx-rh"><i>${nmSpan('it', T.it, '오른쪽 쪽을 부르는 이름 — 누르면 바로 고쳐요(이 책 전체에)')}</i>${right || '<span></span>'}</div>`;
    if (!e) return `${rh}<div class="dx-none"></div>`;
    if (!it) return isNew(e) ? `${rh}<div class="bk-r1"><button type="button" class="bk-addit w">${ic('plus')}<span>오른쪽 쪽 더하기</span></button></div>` : `${rh}<button type="button" class="bk-slot big" data-slot title="그림 넣기 — 눌러서 고르거나, 붙여넣기(Ctrl+V) · 끌어 놓기">${ic('image')}<b>첫 ${T.it}${eulOf(T.it)} 넣어요</b><span>그림을 붙여넣거나(Ctrl+V) 끌어 놓으면 ${T.it} 한 장이 돼요<br>장면 묶음에서 장을 고른 뒤 쟁반의 [책에 담기]로 가져와도 돼요</span></button><div class="bk-r0"><button type="button" class="ibtn bk-addit2">${ic('plus')}<span>그림 없이 글만</span></button></div>`;
    const hasSrc = !!(it.src && it.src.w && S.items[it.src.w] && !S.items[it.src.w].trashed), nw = isNew(it), star = `<button type="button" class="bk-itst${it.st ? ' on' : ''}" aria-pressed="${it.st ? 'true' : 'false'}" title="별표"${nw ? ' aria-label="별표"' : ''}>${ic('star')}${nw ? '' : '<span>별표</span>'}</button>`, more = `<button type="button" class="bk-itmore" title="이 ${T.it} — 복제 · 프리셋 · 차례 · 다른 ${T.ent}${ro(T.ent)} · 지우기"${nw ? ' aria-label="더 보기"' : ''}>${ic('more')}${nw ? '' : `<span>이 ${T.it}</span>`}</button>`, tt = `<textarea class="dx-t" data-t rows="1" maxlength="160" placeholder="${esc(nw ? '제목 — 없어도 돼요' : T.tph)}" aria-label="한 줄">${esc(it.t || '')}</textarea>`;
    const plate = `${it.im ? `<figure class="zfg"><button type="button" class="dx-plate${it.im.g ? ' g' : ''}" data-plate title="${it.im.g ? '견본 그림 — 누르면 그림 고르기' : '누르면 원본 크기로 — 우클릭하면 꾸미고 바꿔요'}">${picHtml(it.im)}</button></figure>` : `<button type="button" class="bk-slot" data-slot title="그림 넣기 — 눌러서 고르거나, 붙여넣기(Ctrl+V) · 끌어 놓기">${ic('image')}<b>그림 넣기</b><span>눌러서 고르기 · 붙여넣기(Ctrl+V) · 끌어 놓기 — 없어도 돼요</span></button>`}<div class="dx-cap2"><b>${esc(T.it)} ${num(ii)}</b><span>${esc(srcText(it, true))}</span>${hasSrc ? `<button type="button" class="dx-go" data-go title="담아 온 묶음의 그 장으로 — 원본으로 크게">${ic('out')}<span>묶음에서 열기</span></button>` : ''}${it.im ? `<button type="button" class="dx-go" data-pic title="그림 바꾸기 · 빼기">${ic('image')}<span>그림</span></button>` : ''}</div>`;
    V.zc = c; V.zp.R = { plate: T.noPl ? '' : plate, strip: T.list === 'strip' ? stripHtml(e, ii, T) : '', t: nw ? `<div class="bk-rt${it.t ? '' : ' no'}">${tt}<span class="bk-etl">${star}${more}</span></div>` : tt, foot: `<div class="dx-ft">${more}<span class="dx-sp"></span>${star}</div>` };
    return `${rh}${Zine.flow(z, 'R', dfOf(it))}${!V.shot && !V.pz && isBlank('R', it) ? guide('R', c) : ''}`;
  }
  function paintR(c) {
    const R = $('.dx-pg.r', V.root); Thread.drop(R); R.dataset.i = c.it ? c.it.id : ''; R.dataset.e = ''; R.classList.remove('wr'); R.innerHTML = htmlR(c); if (!c.it) return;
    $$('textarea', R).forEach(grow); setShots(R); hydrate(R); if (!V.zkeep) R.scrollTop = 0; fadeY(R);
  }
  function paintTabs(c) {
    const { T, O, e } = c, M = Leaf.mode(), tb = $('.dx-tabs', V.root), ty = tb.scrollTop, lst = views(T).includes('list') ? `<button type="button" data-vw="list" class="lst${V.vw === 'list' || (V.vw === 'toc' && V.sc === 'all' && M !== 'g') ? ' on' : ''}" title="${esc(T.ent)} 목록 — 전부 한눈에"><b>목록</b></button>` : ''; tb.className = `dx-tabs bk-ix-${M === 'g' ? 'grp' : T.ix}`;
    if (M === 'g') tb.innerHTML = lst + Leaf.tabs(c);
    else if (M === 'abc') { const has = new Set(O.filter(x => one(x.h)).map(x => choOf(x.h))), on = !V.vw && e && one(e.h) ? choOf(e.h) : ''; tb.innerHTML = lst + TABS.map(ch => `<button type="button" data-c="${ch}" class="${ch === on ? 'on' : ''}${has.has(ch) ? '' : ' no'}"${has.has(ch) ? '' : ' disabled'} title="${ch === 'A' ? '영문 · 숫자로 시작하는 것' : ch + '으로 시작하는 것'}${has.has(ch) ? '' : ' — 없음'}">${ch}</button>`).join(''); }
    else { const on = V.vw === 'plan' ? 'plan' : V.vw === 'toc' ? V.sc : V.vw ? '' : e ? stOf(e) : '', VT = views(T);   // v9.15 [목록] · [예정]은 모아 보는 쪽으로 · 나머지는 그 상태의 첫 퀘스트로(귀는 끌어다 놓는 자리이기도 — data-dst)
      tb.innerHTML = lst + stL(T).map(s => { const n = O.filter(x => stOf(x) === s[0]).length, pl = s[0] === 'plan' && VT.includes('plan'); return `<button type="button" ${pl ? 'data-vw="plan"' : `data-st="${s[0]}"`} data-dst="${s[0]}" class="${s[0] === on ? 'on' : ''}${n || pl ? '' : ' no'}" aria-disabled="${n || pl ? 'false' : 'true'}" title="${pl ? `${BView.planName(T)} — 떠오르는 대로 쏟아 적는 쪽` : `${s[1]} ${n}`}"><b>${s[1].replace(/ /g, '')}</b>${n ? `<i>${fmt(n)}</i>` : ''}</button>`; }).join(''); }
    tb.scrollTop = ty; const on = $('button.on', tb); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' }); fadeT();
  }
  const fadeT = () => { const t = V && $('.dx-tabs', V.root); if (!t) return; const h = t.scrollHeight - t.clientHeight, w = t.scrollWidth - t.clientWidth, x = h <= 2 && w > 2, max = x ? w : h, a = x ? t.scrollLeft : t.scrollTop; t.classList.toggle('sf-x', x); t.classList.toggle('sf-s', max > 2 && a > 2); t.classList.toggle('sf-e', max > 2 && a < max - 2); };   // v12.0.1 그룹이 많아 탭이 넘치면 — 더 있는 쪽 끝을 흐리게(앱 규칙)
  function paintTurn(c) {
    const { T, O, e, ei, ii } = c, r = V.root, pos = $('.dx-pos', r), pv = $('.dx-prev', r), nx = $('.dx-next', r), n = e ? e.its.length : 0, VT = views(T), Q = pagesOf(T, O), qi = Q.indexOf(e), ne = VT.length && e && qi < 0 ? Q[0] : Q[qi + 1], tg = $('.bk-tg', r), toc = V.vw === 'toc';
    tg.hidden = !!V.pz || !V.body.ents.length; $$('button', tg).forEach(x => { const on = (x.dataset.tg === 'toc') === toc; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); }); $('.dx-turn', r).classList.toggle('tct', toc); if (toc) { Toc.flaps(); return; }
    if (V.vw) { const i = VT.indexOf(V.vw), nm = v => (v === 'list' ? `${T.ent} 목록` : BView.planName(T)), nv = VT[i + 1]; pos.textContent = nm(V.vw); pv.disabled = i <= 0; nx.disabled = !nv && !Q.length; return; }
    pos.innerHTML = e ? Leaf.strip(c) : '';   // v12 쪽 번호 줄 — 누르기 · 끌기 · 더하기(leaf.js)
    pv.disabled = !e || (!VT.length && ei === 0 && ii <= 0); nx.disabled = !e || (!ne && ii >= n - 1);
  }
  function paintAll() {
    if (!V || !V.body) return; if (V.vw && V.vw !== 'toc' && !views(tplB(V.body)).includes(V.vw)) V.vw = ''; if (V.vw) V.zm = false; if (V.vw === 'list') V.rt = 'pg';
    V.busy = true; try { const c = cur(); paintBar(); dress(); if (V.vw) { Thread.drop(V.root); if (V.vw === 'toc') Toc.paint(); else BView.paint(); } else { paintL(c); paintR(c); } const c2 = V.vw ? cur() : c; paintTabs(c2); paintTurn(c2); } finally { V.busy = false; } if (!V.vw) Zine.after(); if (V.vw !== 'toc') { Thread.after(V.root); const e = cur().e; if (e && V.seen && !V.seen.has(e.id) && V.pend !== e.id) note(e); }
  }
  function dress() { const d = dt(), t = V.vw === 'toc'; ['l', 'r'].forEach(k => { const p = $('.dx-pg.' + k, V.root), was = p.dataset.vw || '', pg = d && k === 'r'; p.classList.toggle('bv', !!V.vw && !t && !pg); p.classList.toggle('bv-plan', V.vw === 'plan' && !pg); p.classList.toggle('bv-list', V.vw === 'list' && !pg); p.classList.toggle('dt', pg); p.classList.toggle('tc', t); if (!V.vw && was) { delete p.dataset.vw; p.scrollTop = 0; } }); $('.dx', V.root).classList.toggle('dt-on', d); }
  function roll(e0) { if (!V || innerWidth > 760) return; const bk = $('.dx-book', V.root), R = $('.dx-pg.r', V.root); bk.scrollTop = !V.vw && e0 && e0 === V.eid ? R.offsetTop - ($('.dx-tabs', V.root).offsetHeight || 0) : 0; }   // 좁은 화면은 책이 위아래로 이어져 굴러감 — 자리를 옮기면 맨 위로 · 같은 표제의 다른 장이면 그 장이 보이게
  // v9.15 모아 보는 쪽으로 — focus면 바로 적게
  function goView(v, focus) {
    if (!V || !V.body) return; commit(); BView.leave(); const m = BView.mem1(), T = tplB(V.body); V.vw = v; V.rt = v === 'list' || (v === 'plan' && m.rt === 'pg') ? 'pg' : ''; if (v === 'plan') { const P = V.body.ents.filter(e => stOf(e) === 'plan'); V.eid = V.rt ? (P.find(e => e.id === V.eid) || P[P.length - 1] || {}).id || null : null; } paintAll(); roll('');
    if (v === 'list') { const x = $('.dx-pg.l .bv-row.sel', V.root); if (x) x.scrollIntoView({ block: 'nearest' }); } if (v === 'plan' && focus && planOn(T) && matchMedia('(hover:hover) and (pointer:fine)').matches) BView.focusNew();
  }
  function jump(id) { const e = V.body.ents.find(x => x.id === id); if (e && stOf(e) === 'plan' && planOn(tplB(V.body))) { commit(); BView.leave(id); V.vw = 'plan'; V.eid = id; if (BView.pgN(e)) V.rt = 'pg'; paintAll(); const x = $(`.bv-ln[data-e="${CSS.escape(id)}"]`, V.root); if (x) x.scrollIntoView({ block: 'center' }); } else goEnt(id, null); }   // 이름으로 갈 때 — 예정의 줄이면 예정 쪽의 그 줄로
  // 상태 바꾸기 — 한 곳(펼친 쪽의 단추 · 줄의 표 · 색인 귀에 놓기). 완료한 날을 적어 둠
  const tabHit = s => { const x = V && $(`.dx-tabs [data-dst="${s}"]`, V.root); if (x) { x.classList.add('hit'); setTimeout(() => x.classList.remove('hit'), 1500); } };   // v10.2 어디로 갔는지 — 오른쪽 색인의 그 단계가 잠깐 켜짐
  function setSt(id, s, open1) {   // open1 = 적어 둠의 상세에서 누름 — 키우는 중(진행 중)이면 그 하나의 두 쪽이 바로 펴짐
    const b = V.body, e = b.ents.find(x => x.id === id); if (!e || !ST.some(x => x[0] === s)) return; const see = () => { if (!V || V.body !== b || !b.ents.includes(e)) return; commit(); V.vw = 'plan'; V.eid = id; V.rt = 'pg'; paintAll(); const x = $(`.bv-ln[data-e="${CSS.escape(id)}"]`, V.root); if (x) x.scrollIntoView({ block: 'nearest' }); };
    if (stOf(e) === s) { const n = nip(nmOf(b, e), 14) || `이름 없는 ${tplB(b).ent}`, m = stName(e); tabHit(s); U.toast(`‘${n}’${eun(n)} 지금도 ‘${m}’에 있어요`, 3600, s === 'plan' && planOn(tplB(b)) && V.vw !== 'plan' ? { label: '보러 가기', fn: see } : null); return; }   // v10.2 같은 것을 또 눌러도 말은 해 줌
    if (V.vw !== 'toc' && cur().e === e) ZH.snap(); else commit(); const was = { s: e.s, da: e.da }, s0 = stOf(e), wid = V.wid, T = tplB(b), nm = nip(nmOf(b, e), 14) || `이름 없는 ${T.ent}`, hb = s0 === 'plan' && planOn(T) ? BView.hand(e) : null;
    const put = (x, o) => { ['s', 'da'].forEach(k => { if (!(k in o)) return; if (o[k] == null) delete x[k]; else x[k] = o[k]; }); x.at = Date.now(); }; if (s0 === 'plan') toPage(e, T); put(e, { s: s === 'ing' ? null : s, da: s === 'done' ? today() : null });
    touch(); const vw = V.vw, go = open1 && vw === 'plan' && s === 'ing', sent = s === 'plan' && planOn(T); if (go) { V.vw = V.rt = ''; V.eid = id; V.iid = null; } else if (vw === 'plan' && V.eid === id) V.eid = null; paintAll(); if (go) roll(''); tabHit(s);
    U.toast(s === 'ing' && s0 === 'plan' && !T.st ? `‘${nm}’ 시작 — 진행 중이에요` : `‘${nm}’${eulOf(nm)} ‘${stName(e)}’${ro(stName(e))} 옮겼어요${s === 'plan' && !bare(e) && !vw ? ' — 적은 글은 그대로예요' : ''}`, 6000, [...(vw && !sent && !go ? [{ label: '펼치기', fn: () => { if (V && V.wid === wid && V.body.ents.includes(e)) goEnt(id, null); } }] : sent && vw !== 'plan' ? [{ label: '보러 가기', fn: see }] : []), { label: '되돌리기', fn: () => { const bb = cache.get(wid), x = bb && bb.ents.find(y => y.id === id); if (!x) return; if (V && V.wid === wid) commit(); put(x, was); if (hb) hb(bb); saveSoon(wid); if (V && V.wid === wid) { if (go) { V.vw = vw; V.rt = 'pg'; } if (V.vw) V.eid = id; paintAll(); } } }]);
  }
  const BH = {
    get V() { return V && V.body ? V : null; }, body: () => (V ? V.body : null), lead: e => leadTx(V.body, e), table: e => tableOf(V.body, e), check: e => checkOf(V.body, e), face: e => faceOf(e), T: () => tplB(V.body), tpl: () => V.body.tpl, get ST() { return stL(tplB(V.body)); }, stOf, stName: e => stName(e), cho: choOf, itLine: it => itLine(it), name: () => (S.items[V.wid] || {}).name || tplB(V.body).n, nPg: (e, min) => nPg(e, min), order: () => order(V.body, V.star), seq: () => readO(V.body, V.star),
    pic: im => picHtml(im), hydrate, fadeY, touch(e) { if (e) e.at = Date.now(); touch(); }, snap(id) { const e = id && V.vw !== 'toc' ? cur().e : null; if (V.zm || (e && e.id === id)) ZH.snap(); }, repaint() { if (V.vw) paintAll(); else { zRepaint(); paintTabs(cur()); } }, chrome() { const c = cur(); paintBar(); paintTabs(c); paintTurn(c); }, get dt() { return dt(); }, get dr() { return drOn(); }, cur: () => cur(), all: () => paintAll(), tabs: () => paintTabs(cur()), leafD, growD: () => { growIt(); const t = $('.dx-pg.r .dx-t', V.root); if (t) t.focus({ preventScroll: true }); }, addIt: () => { addIt(); const t = $('.dx-pg.r .dx-t', V.root); if (t) t.focus({ preventScroll: true }); }, add: (o, at) => addEnt(Object.assign({}, o, at ? { at1: at } : {})), moveIt: (e, i, d) => moveIt(e, i, d), tear: (e, i, k) => tear(e, i, k), tearItems: (e, pre) => tearItems(tplB(V.body), e, e.its[0] || null, pre, ' 지우기'), setXi(x) { commit(); const b = V.body; if (x) b.xi = x; else delete b.xi; touch(); paintAll(); }, toToc: () => toggle('toc'), page: () => paintD(), nm: e => nmOf(V.body, e), thumb: (d, o) => thumb(d.s === 'L' && !own(d.o) && !Array.isArray(d.o.z) && bare(d.o) ? Object.assign({}, d, { o: Object.assign({}, d.o, blank('L', tplB(V.body))) }) : d, o), shots: r => setShots(r), dress: () => dress(), commit: () => commit(), pre: () => pre(), orderAll: () => order(V.body, false), undoer: back => undoer(V.wid, back), make: sc => { const b = V.body, T = tplB(b), e = Object.assign({ id: U.uid(), h: '', f: {}, its: [], at: Date.now() }, sc === 'plan' ? { s: 'plan' } : blank('L', T), sc === 'done' ? { s: 'done', da: today() } : sc === 'hold' ? { s: 'hold' } : {}); b.ents.push(e); touch(); return e; }, save: () => { if (dt() && !V.busy) { Thread.commit(); commitPg(); } }, pageH: () => htmlD(cur()), open: (id, iid) => goEnt(id, iid || null), view: goView, turn: d => turn(d), setSt, del: id => delEnt(id), close: () => close()
  };

  const spotC = (e, it) => ({ b: V.body, T: pageT(V.body, tplB(V.body), e, it), e, it });

  /* ---------- v9.11 편집 — 쪽을 조각으로 짜기(zine.js가 그리고 손질, 여기는 어디에 무엇을 두는지) ----------
     쪽의 조각 줄 = 표제(왼쪽) e.z · 장(오른쪽) it.z. 없으면(옛 쪽) 책의 L · R 차례대로. 처음 손댈 때 지금 차례로 굳힘(zLayout make — zd: v10부터 굳힌 것, 폭과 여백도 처음 짜임 그대로).
     틀 조각 id는 정해진 값('@top' · 'f:<칸 id>') — 굳히기 전후가 같아 고른 것이 그대로. 뺀 틀 조각은 zx에(틀에 새로 생긴 칸은 저절로 끝에 붙음). */
  const zOwner = (side, c) => (side === 'R' ? c.it : c.e);
  function zParts(side, c, all) {   // all = 넣을 수 있는 것까지(새 쪽의 오른쪽 목록 · 띠는 스스로 넣을 때만)
    const { b, T } = c, out = [], o = zOwner(side, c), nw = isNew(o), Fd = (d, half) => { const q = { id: 'f:' + d.id, t: 'f', f: d.id }; if (half) q.w = 'half'; return q; };
    const D = defs(b, side, o), skip = side === 'L' && T.cover === 'face' ? [D.find(f => f.k === 'lead'), D.find(f => f.k === 'table')] : [];
    if (side === 'L') { if (T.cover === 'banner') out.push(Pt('cover')); out.push(Pt('top')); if (T.ix === 'state') out.push(Pt('state')); } else { if (!T.noPl) out.push(Pt('plate')); if (T.list === 'strip' && (!nw || all)) out.push(Pt('strip')); out.push(Pt('t')); }
    const L = D.filter(d => !skip.includes(d));
    for (let i = 0; i < L.length; i++) { const d = L[i], nx = L[i + 1]; if ((d.k === 'text' && !d.cols && !d.half && nx && nx.k === 'side') || (d.half && nx && nx.half)) { out.push(Fd(d, 1), Fd(nx, 1)); i++; } else out.push(Fd(d)); }
    if (side === 'L') { if (T.list !== 'strip' && (!nw || all)) out.push(Pt('list')); } else if (!nw) out.push(Pt('foot'));   // 새 오른쪽 쪽은 별표와 ⋯가 제목 줄 끝에(왼쪽 이름 줄과 같게)
    return out;
  }
  // v11 퀘스트 · 구상 노트의 첫 쪽에는 막메모 타래가 하나 기다리고 있음 — 글자가 들어오기 전까지는 자료에 없음(넣거나 쓰는 순간 진짜 조각). 스스로 뺀 쪽(zx)에는 안 나옴
  function zLayout(side, c, make) {
    const L = zLay(side, c, make), o = zOwner(side, c); if (!L || side !== 'L' || c.T.ix !== 'state' || !isNew(o) || (V && V.pz) || (o.zx || []).includes('th0') || L.some(x => x && x.t !== '@')) return L; const g = { id: 'th0', t: 'th', lk: 'memo', bl: [], html: '' }; if (!make) return L.concat(g); L.push(g); return L;
  }
  function zLay(side, c, make) {
    const o = zOwner(side, c); if (!o) return null; const def = zParts(side, c);
    if (!Array.isArray(o.z)) { if (!make) return def; o.z = def; o.zd = 1; return o.z; }
    const have = new Set(o.z.map(x => x.id)), gone = new Set(o.zx || []), tail = /^@(list|foot)$/, add = def.filter(x => !have.has(x.id) && !gone.has(x.id)); if (!add.length) return o.z;
    const list = make ? o.z : o.z.slice();
    add.forEach(x => { if (x.id === '@cover' || x.id === '@plate') list.unshift(x); else if (x.id === '@top') list.splice(list[0] && list[0].id === '@cover' ? 1 : 0, 0, x); else if (x.id === '@state') list.splice(list.findIndex(y => y.id === '@top') + 1, 0, x); else { const i = list.findIndex(y => tail.test(y.id)); if (i < 0 || tail.test(x.id)) list.push(x); else list.splice(i, 0, x); } });
    return list;
  }
  const zLabel = (b, side) => zName(b, side, V.zc || cur());
  const zName = (b, side, c) => { const T = c.T; if (b.t === 'f') { const d = defs(c.b, side, zOwner(side, c)).find(x => x.id === b.f); return d ? lbOf(d, zOwner(side, c)) : '칸'; } return { cover: '배너 그림', top: T.cover === 'face' ? `${T.face || '얼굴'}과 이름` : '이름 줄', state: T.st ? '단계와 끌림' : '상태와 기한', list: `${T.it} 목록`, plate: '그림', strip: `${T.it} 띠`, t: isNew(c.it) ? '제목 줄' : '한 줄', foot: '아래 줄(차례 · 별표)' }[b.p] || '조각'; };
  function zRepaint() {
    if (!V || !V.body) return; if (dt()) { BView.redraw(); return; } if (V.vw) { paintAll(); return; } const r = V.root, L = $('.dx-pg.l', r), R = $('.dx-pg.r', r), yl = L.scrollTop, yr = R.scrollTop;
    V.busy = true; V.zkeep = true; try { const c = cur(); paintBar(); paintL(c); paintR(c); paintTurn(c); } finally { V.busy = false; V.zkeep = false; }
    L.scrollTop = yl; R.scrollTop = yr; fadeY(L); fadeY(R); Zine.after(); Thread.after(r);
  }
  const ZH = {
    get root() { return V ? V.root : null; },
    on: () => !!(V && V.zm && V.body),
    get live() { return !!(V && V.body && (!V.vw || dt())); }, pg: side => pgIn(side), side: pg => sideOf(pg), get pz() { return !!(V && V.pz); },   // live = 펼친 쪽(우클릭으로 넣기 — 편집을 켜지 않아도)
    list: (side, make) => (V && V.body ? zLayout(side, cur(), make) : null),
    part(b, side) { const c = V.zc || cur(); if (b.t === '@') { const v = (V.zp[side] || {})[b.p]; return v ? v : null; } const o = zOwner(side, c), d = defs(c.b, side, o).find(x => x.id === b.f); if (!d || (side === 'L' && V.zskip.includes(d))) return null; return o ? fieldHtml(d, o, b) : null; },
    pic: im => picHtml(im), label: zLabel, hydrate, book: () => (V ? V.body : null), keep,
    picUrl, framePic(b, side) { const c = V.zc || cur(); return !b || b.t !== '@' ? null : b.p === 'plate' && side === 'R' ? (c.it && c.it.im) || null : b.p === 'cover' || (b.p === 'top' && c.T.cover === 'face') ? (c.e && c.e.c) || null : null; },   // v12 틀이 보여 주는 그림 — 도판 · 배너 · 얼굴(꾸밈과 원본 보기)
    view(b, side) { const c = cur(); if (!b) return; if (b.t === 'img') { viewPic(b.im, one(b.cap) || one((side === 'R' && c.it ? c.it.t : '') || (c.e ? c.e.h : ''))); return; } if (b.p === 'plate') { if (c.it) viewPic(c.it.im, one(c.it.t), c.it); } else if (c.e) viewPic(c.e.c, one(c.e.h)); },
    picAct: (b, k) => picDo(b.p === 'plate' ? 'item' : 'cover', k),
    partIm(b, side) { const c = V.zc || cur(), im = !b || b.t !== '@' ? null : b.p === 'plate' ? (c.it && c.it.im) : b.p === 'cover' ? (c.e && c.e.c) : null; return im && im.b ? im : null; },   // 틀의 그림(도판 · 배너) — 그림 조각으로 바꿀 때
    field(b, side) { const c = V.zc || cur(), o = zOwner(side, c), d = b && b.t === 'f' ? defs(c.b, side, o).find(x => x.id === b.f) : null; return d && o ? { k: d.k, n: fnm(d, o), cols: colsOf(d, b), cols0: colsOf(d) } : null; },   // 틀 칸의 갈래 · 이름 · 단 수(지금 · 틀이 정한 것)
    pickFiles: multi => pickFiles(multi), redraw: () => { Thread.commit(); Thread.off(); zRepaint(); },
    snap(at) { if (!V || !V.body) return null; const k = at || Thread.spot(); commit(); if (V.mk) ZH.unmark(); const c = cur(); if (!c.e) return null; auto(c.e); const h = pushH({ id: c.e.id, j: JSON.stringify(c.e), t: Date.now(), c: k }); V.seen.delete(c.e.id); V.pend = c.e.id; return h; },   // 뒤이은 고침까지 이 걸음의 것 — 고친 다음의 모습은 touch가 적음
    mark(r) { if (!V || !V.body) return; const c = cur(); if (c.e) auto(c.e); const h = V.hist[V.hist.length - 1]; if (r && h && h.r === r && !r.dead) { V.mk = V.hist.pop(); return; } V.mk = c.e ? { id: c.e.id, j: JSON.stringify(c.e), r: r || null } : null; },   // r = 타래의 편집기 — 잠깐 다른 창에 다녀온 것이면 하던 걸음을 이어 감(한꺼번에 되돌아가지 않게)
    unmark() { if (!V || !V.body || !V.mk) return; const m = V.mk, e = V.body.ents.find(x => x.id === m.id); V.mk = null; if (e && JSON.stringify(e) !== m.j) { m.t = Date.now(); pushH(m); note(e); } },
    // 방금 다녀온 타래면 그 글 안으로 돌아가 한 번 친 만큼만(편집기의 되돌리기 — 쓴 것이 통째로 사라지지 않게) · 아니면 걸음 하나를 통째로
    undo() {
      if (!V || !V.body) return; clearTimeout(V.t); V.t = 0; Thread.commit(); if (V.mk) ZH.unmark(); if (V.vw !== 'toc') auto(cur().e); const top = V.hist[V.hist.length - 1]; if (top && top.r && Thread.again(top.r)) return; if (V.mk) ZH.unmark(); Thread.off(); V.pend = ''; const h = V.hist.pop(); if (!h) { U.toast('되돌릴 것이 없어요'); return; }
      if (h.fn) { h.fn(V.body); V.redo = []; touch(); fresh(); if (h.all) { paintAll(); return; } zRepaint(); paintTabs(cur()); return; } const i = V.body.ents.findIndex(x => x.id === h.id); if (i < 0) { ZH.undo(); return; }
      const e0 = V.body.ents[i], n0 = BView.pgN(e0); (V.redo = V.redo || []).push({ id: h.id, j: JSON.stringify(e0) }); ZH.put1(i, h.j); if (h.c && h.c.q && h.c.q.eid === h.id) Thread.backTo(h.c); else $('.dx', V.root).focus({ preventScroll: true }); if (n0 - BView.pgN(V.body.ents[i]) >= 30) U.toast('쓴 글을 한꺼번에 되돌렸어요', 6000, { label: '다시 하기', fn: () => ZH.redo() });
    },
    redo() { if (!V || !V.body) return; clearTimeout(V.t); V.t = 0; Thread.commit(); if (V.mk) ZH.unmark(); if (V.vw !== 'toc') auto(cur().e); const h = (V.redo || []).pop(), i = h ? V.body.ents.findIndex(x => x.id === h.id) : -1; if (i < 0) { U.toast('다시 할 것이 없어요'); return; } Thread.off(); pushH({ id: h.id, j: JSON.stringify(V.body.ents[i]), t: Date.now() }, true); ZH.put1(i, h.j); $('.dx', V.root).focus({ preventScroll: true }); },
    put1(i, j) { V.body.ents[i] = JSON.parse(j); V.eid = V.body.ents[i].id; touch(); note(V.body.ents[i]); zRepaint(); }, canRe: () => !!(V && V.body && V.redo && V.redo.length),
    changed(side, o) { if (!V || !V.body) return; const c = cur(); if (c.e) c.e.at = Date.now(); touch(); if (o && o.soft) { if (dt()) BView.mirror(c.e); return; } [c.e, c.it].forEach(x => { if (x) Thread.knit(x.z); }); if (o && o.paper) { paintBar(); if ($('.zr-s.f-rep', V.root)) zRepaint(); return; } zRepaint(); },
    missing(side) { const c = cur(), o = zOwner(side, c); if (!o) return []; const has = new Set((zLayout(side, c, false) || []).map(x => x.id)); return zParts(side, c, true).filter(x => !has.has(x.id) && ZH.partOk(x, side, c)).map(x => ({ id: x.id, n: zLabel(x, side) })); },
    fixed: (b, side) => !!b && b.t === '@' && (b.p === 'top' || (b.p === 't' && side === 'R' && isNew(cur().it))),   // 뺄 수 없는 것 — 이름 줄(새 오른쪽 쪽은 제목 줄)
    loose: side => side === 'L' && cur().T.cover === 'face', unface: () => unface(), ctx: (side, a) => ctxAct(side, a), tear: () => { const c = cur(); return tearMenu(c.T, c.e, c.it); }, page: side => { if (side === 'R' && !cur().it) addIt({}, true); }, fresh: side => { const c = cur(); return isNew(side === 'R' ? c.it : c.e); }, can: () => !!V && !!V.body && (V.hist.length > 0 || (V.vw !== 'toc' && !!loose1(cur().e))), who: side => (side === 'R' ? cur().T.it : cur().T.ent),
    partOk: (x, side, c) => (x.t === 'f' ? true : x.p === 'cover' ? c.T.cover === 'banner' : x.p === 'plate' ? !c.T.noPl : x.p === 'state' ? c.T.ix === 'state' : x.p === 'list' ? c.T.list !== 'strip' : x.p === 'strip' ? c.T.list === 'strip' : true),
    drop(side, id) { const c = cur(), o = zOwner(side, c), L = zLayout(side, c, true); if (!o || !L) return; const i = L.findIndex(x => x.id === id); if (i >= 0) L.splice(i, 1); o.zx = [...new Set((o.zx || []).concat(id))]; },
    back(side, id, at) { const c = cur(), o = zOwner(side, c), L = zLayout(side, c, true); if (!o || !L) return; o.zx = (o.zx || []).filter(x => x !== id); if (!o.zx.length) delete o.zx; if (L.some(x => x.id === id)) return; const d = zParts(side, c, true).find(x => x.id === id); if (d) L.splice(Math.max(0, Math.min(at == null ? L.length : at, L.length)), 0, d); }
  };
  // 타래와 블록 글이 사는 곳(thread.js가 물음) — where 화면의 글 칸 → 어느 표제 · 장의 어느 조각 · hold 그 자료(make = 고치려고 — 기다리던 빈 타래를 진짜 조각으로)
  ZH.th = {
    where(h) { if (!V || !V.body || !h) return null; const z = h.closest('.zb'), fl = h.closest('.zb-flow'), fd = h.closest('.bk-fd'), side = fl && fl.dataset.zs, o = z && side && ownerIn(side), e = ownerIn('L'); return o && e ? { wid: V.wid, eid: e.id, iid: side === 'R' ? o.id : '', side, pid: z.dataset.zid, fid: fd ? fd.dataset.f : '' } : null; },
    hold(q, make) { const b = V && V.wid === q.wid ? V.body : cache.get(q.wid), e = b && b.ents.find(x => x.id === q.eid), it = e && q.iid ? e.its.find(x => x.id === q.iid) : null; if (!e || (q.iid && !it)) return null; const o = it || e, L = V ? zLayout(q.side, { b, T: pageT(b, tplB(b), e, it || e.its[0] || null), e, it }, make) : o.z || [], x = (L || []).find(y => y.id === q.pid); return x || q.fid ? { e, o, L, b: x || null } : null; },
    soft(q) { const b = V && V.wid === q.wid ? V.body : null, e = b && b.ents.find(x => x.id === q.eid); if (!e) return; e.at = Date.now(); touch(); if (dt()) BView.mirror(e); },
    began(q) { const p = V && pgIn(q.side); if (p) $$('.bk-start, .bk-hint', p).forEach(x => x.remove()); }, moved(q) { const p = V && V.body && pgIn(q.side); if (p) fadeY(p); },
    insert: (q, i, b) => Zine.insertAt(q, i, b), files: (q, i, F, bare1) => Zine.filesAt(q, i, F, bare1), snap: at => ZH.snap(at), undo: () => ZH.undo(), redo: () => ZH.redo(), canRe: () => ZH.canRe(), undoAt(q) { const h = V && V.body && V.hist[V.hist.length - 1]; return h && h.id === q.eid && h.t ? h.t : 0; }, redraw() { zRepaint(); },
    fdef(q) { const f = ZH.th.hold(q, true), d = f && defs(V && V.wid === q.wid ? V.body : cache.get(q.wid), q.side, f.o).find(x => x.id === q.fid); return d ? { o: f.o, d } : null; }, fset(q, L) { const f = ZH.th.fdef(q); if (f) setBl(f.o, f.d, L); }, fhtml(q, h) { const f = ZH.th.fdef(q); if (f) setF(f.o, f.d, h); },   // 글 칸(q.fid)의 블록 · 줄글
    node(q) { const pg = V && V.body && pgIn(q.side), e = ownerIn('L'), o = pg && ownerIn(q.side), id = o && (q.side === 'R' ? o.id : ''); if (!pg || !e || e.id !== q.eid || (q.iid || '') !== (id || '')) return null; const z = $$('.zb', pg).find(x => x.dataset.zid === q.pid) || null; return z && q.fid ? $(`.bk-fd[data-f="${CSS.escape(q.fid)}"]`, z) : z; }, look: (q, v) => { if (!q.fid) Zine.thAct(q.side, q.pid, v); }, goDoc: id => { leave(); Docs.open(id); }
  };
  function zMode(on) { if (!V || !V.body) return; if (V.pz && !on) { close(); return; } commit(); V.zm = !!on; Zine.clear(); paintAll(); }

  /* ---------- 저장 — 그 자리에서 고친 것 ---------- */
  function readFields(pg, o, defs) {
    let ch = false; if (!pg || !o) return false; o.f = o.f || {};
    defs.forEach(d => {
      const box = $(`.bk-fd[data-f="${CSS.escape(d.id)}"]`, pg); if (!box) return; let v = null;
      if (d.k === 'table') { v = $$('.bk-tr', box).map(r => ({ k: one($('.k', r).value), v: one($('.v', r).value) })).filter(x => x.k || x.v); if (!v.some(x => x.v) && JSON.stringify(v.map(x => x.k)) === JSON.stringify(d.rows || [])) v = null; else if (!v.length) v = null; }
      else if (d.k === 'check') { v = $$('.bk-ck li', box).map(li => ({ id: li.dataset.c, t: one($('.t', li).value), d: li.classList.contains('on') ? 1 : 0 })).filter(x => x.t); if (!v.length) v = null; }
      else { const t = $('[data-rich]', box), at = () => JSON.stringify([o.f[d.id], o.fh && o.fh[d.id]]), was = at(); if (!t) return; setF(o, d, Fmt.take(t).html); if (at() !== was) ch = true; return; }
      if (JSON.stringify(o.f[d.id] == null ? null : o.f[d.id]) === JSON.stringify(v)) return;
      if (v == null) delete o.f[d.id]; else o.f[d.id] = v; ch = true;
    });
    return ch;
  }
  function commit() {
    if (!V || !V.body || V.busy) return false; clearTimeout(V.t); V.t = 0; Thread.commit(); if (V.vw) { BView.commit(); if (!dt()) return false; } return commitPg();
  }
  function commitPg() {   // 펴진 쪽(목록의 오른쪽에 편 첫 쪽도)에 쓴 것만
    const b = V.body, L = pgIn('L'), R = pgIn('R');
    const e = b.ents.find(x => x.id === (L || R).dataset.e) || null, it = e && R ? e.its.find(x => x.id === R.dataset.i) || null : null; if (!e) return false;
    let ch = false; const set = (o, k, v) => { if ((o[k] || '') !== v) { if (v) o[k] = v; else delete o[k]; ch = true; } };
    if (L) { const h1 = $('.dx-h1', L); if (h1) set(e, 'h', one(h1.textContent).slice(0, 120));
      const kk = $('.bk-kick', L); if (kk) set(e, 'k', one(kk.textContent).slice(0, 24));
      if (readFields(L, e, defs(b, 'L', e))) ch = true; }
    if (it) { const t = $('.dx-t', R); if (t) set(it, 't', one(t.value)); if (readFields(R, it, defs(b, 'R', it))) { ch = true; } }
    if (ch) { const now = Date.now(); e.at = now; if (it) it.at = it.at || now; touch(); if (dt()) BView.mirror(e); }
    return ch;
  }
  const later = () => { if (!V) return; clearTimeout(V.t); V.t = setTimeout(commit, 700); };
  function ckAdd(t) { const v = one(t.value), box = v && t.closest('.bk-fd'); if (!box) return; $('.bk-ck', box).insertAdjacentHTML('beforeend', ckRow({ id: U.uid(), t: v, d: 0 })); t.value = ''; ckCount(box); commit(); fadeY(box.closest('.dx-pg')); }   // Enter · 쓰다가 떠날 때(v11)
  function ckCount(box) { const L = $$('.bk-ck li', box), dn = L.filter(li => li.classList.contains('on')).length, n = $('.bk-ckn', box), bar = $('.bk-ckbar', box); if (n) n.textContent = L.length ? `${dn} / ${L.length}` : ''; if (bar) { bar.hidden = !L.length; $('i', bar).style.width = (L.length ? Math.round(dn / L.length * 100) : 0) + '%'; } }

  /* ---------- 이름 고치기 — 구역 제목(그 쪽만 — v10) · 부르는 이름(책 한 권에) ---------- */
  // v11 dt = 목록 · 적어 둠의 오른쪽에 고른 표제의 첫 쪽(왼쪽 쪽)이 펴져 있음 — 그 쪽을 고치는 일은 펼친 쪽과 모두 같고, 놓인 칸만 다름. 목록 쪽을 누른 것이면 side가 빈 글
  const dt = () => !!(V && V.body && V.vw && V.vw !== 'toc' && V.rt === 'pg');
  const drOn = () => !!(V && V.dr && V.dr === V.eid && dt());   // v12 그 상세에서 뒤에 붙인 쪽을 보는 중(오른쪽 칸 = 그 장)
  const pgIn = side => (dt() ? (side === (drOn() ? 'R' : 'L') ? $('.dx-pg.r', V.root) : null) : $(`.dx-pg.${side === 'R' ? 'r' : 'l'}`, V.root)), sideOf = pg => (!pg ? '' : dt() ? (pg.classList.contains('r') ? (drOn() ? 'R' : 'L') : '') : V.vw ? '' : pg.classList.contains('r') ? 'R' : 'L');
  const mkOwn = (side, o) => { if (!own(o)) { o.fr = { F: V.body[side].map(d => Object.assign(jc(d), { n: fnm(d, o) })) }; delete o.nm; } return o.fr; };   // 옛 쪽을 처음 손댈 때 — 책의 칸을 그 쪽에 베껴 줌(보이는 것은 그대로)
  const ownerIn = side => { const e = V.body.ents.find(x => x.id === (pgIn('L') || pgIn('R')).dataset.e) || null, R = pgIn('R'); return side === 'L' ? e : e && R ? e.its.find(x => x.id === R.dataset.i) || null : null; };   // 지금 화면에 그려져 있는 표제 · 장(commit과 같은 길)
  const q1 = v => `‘${v}’`;
  const step = fn => { if (!V || !V.zm) return () => {}; auto(cur().e); const H0 = V.hist, h = pushH({ fn }); paintBar(); return () => { const i = H0.indexOf(h); if (i >= 0) H0.splice(i, 1); }; };   // [편집] 중에 책 전체를 바꾼 것(제목 · 이름)도 띠의 [되돌리기]에 한 걸음으로 — 돌려주는 것은 그 걸음을 빼는 손(알림에서 먼저 되돌렸을 때)
  const redraw = wid => { saveSoon(wid); if (V && V.wid === wid && V.body) { commit(); zRepaint(); paintTabs(cur()); } };   // 알림의 단추에서 — 책을 닫았어도 저장은 됨
  // 다른 칸에 글을 쓰는 중이면 쪽을 다시 그리지 않고(쓰던 자리가 사라지므로) 보이는 이름만 고쳐 넣음
  function retitle() {
    if (!V || !V.body) return; const act = document.activeElement;
    ['L', 'R'].forEach(side => { const o = side && ownerIn(side); if (o) $$('.bk-fd[data-f]', pgIn(side)).forEach(x => { const d = defs(V.body, side, o).find(y => y.id === x.dataset.f); if (!d) return; const n = fnm(d, o), c = $('.cn', x), ph = phOf(d, o);
      if (c && c !== act) c.textContent = n; x.classList.toggle('no-t', !n); $$('[data-v]', x).forEach(v => { if (v.matches('textarea')) v.placeholder = ph; else v.dataset.ph = ph; v.setAttribute('aria-label', lbOf(d, o)); }); { const k = $('.bk-cknew', x); if (k) k.placeholder = ph; } }); });
  }
  function named() {
    setTimeout(() => BView.calm(() => { if (!V || !V.body) return; const a = document.activeElement; if (!(a && a.closest && a.closest('.dx-pg') && a.matches('input, textarea, [contenteditable]'))) { commit(); zRepaint(); paintTabs(cur()); return; }
      const c = cur(), T = c.T, r = V.root, t = (q, v) => $$(q, r).forEach(x => { if (x !== a) x.textContent = v; }); paintBar(); paintTurn(c); paintTabs(c); retitle();
      t('.nm[data-nm="it"]', T.it); t('.nm[data-nm="ent"]', T.ent); t('.bk-addit:not(.sq):not(.w) span', T.it); t('.bk-itmore span', `이 ${T.it}`); if (c.it) t('.dx-pg.r .dx-cap2 b', `${T.it} ${num(c.ii)}`); if (c.e && c.e.its.length) t('.dx-hw > em', `${T.it} ${fmt(c.e.its.length)}`);
      { const h = $('.dx-h1', r), k = $('.bk-kick', r), x = $('.dx-t', r); if (h) h.dataset.ph = T.hph; if (k) k.dataset.ph = T.kick; if (x) x.placeholder = T.tph; } }), 0);
  }
  // 구역 제목 — 손을 떼면 그 쪽에만(v10)
  function titleDone(t) {
    const pg = t.closest('.dx-pg'); if (!pg) return; const side = sideOf(pg), o = side && ownerIn(side), d = o && defs(V.body, side, o).find(x => x.id === t.dataset.fn); if (!d || !o) return;
    const was = fnm(d, o), nv = one(t.textContent).slice(0, TMAX); if (nv === was) { if (t.textContent !== was) t.textContent = was; return; }
    if (V.zm) ZH.snap(); const x = mkOwn(side, o).F.find(y => y.id === d.id); if (!x) return; x.n = nv; touch(); retitle(); paintBar();
  }
  // 부르는 이름 — 책 한 권에. 틀의 기본 구역 제목 속 이름(‘이 순간에 보이는 것’)도 따라 바꿈(손본 제목은 그대로)
  function rename(b, k, nv) {
    const T0 = TPL[b.tpl] || TPL.free, was = tplB(b)[k], m = Object.assign({}, b.nm); if (nv === T0[k]) delete m[k]; else m[k] = nv; if (Object.keys(m).length) b.nm = m; else delete b.nm;
    if (k !== 'n') ['L', 'R'].forEach(S => { const A = [b[S]].concat(b.ents.flatMap(e => (S === 'L' ? [e] : e.its)).filter(own).flatMap(o => [o.fr.F, o.fr.X || []])); T0[S].forEach(t0 => { if (!t0.n.includes(T0[k])) return; const mk = v => t0.n.replace(T0[k], () => v).slice(0, TMAX); A.forEach(L => { const d = L.find(x => x.id === t0.id); if (d && d.n === mk(was)) d.n = mk(nv); }); }); });   // 따로 짠 쪽의 기본 제목도
  }
  function nameDone(t) {
    const b = V.body, k = t.dataset.nm; if (k !== 'ent' && k !== 'it') return; const T0 = TPL[b.tpl] || TPL.free, was = tplB(b)[k], nv = safeNm(t.textContent).slice(0, NMAX) || T0[k]; if (nv === was) { if (t.textContent !== was) t.textContent = was; return; }
    const wid = V.wid, back = bb => rename(bb, k, was); rename(b, k, nv); touch(); t.textContent = nv; named(); const unstep = step(back);
    U.toast(`${q1(was)}${eulOf(was)} ${q1(nv)}${ro(nv)} 불러요 — ＋ 단추 · 목록 · 표지까지 이 책 전체에`, 7000, { label: '되돌리기', fn: () => { const bb = cache.get(wid); if (!bb) return; unstep(); back(bb); redraw(wid); } });
  }

  /* ---------- 표제 · 장 ---------- */
  function addEnt(o = {}, bare) {   // v10 새 쪽은 백지 — 이 책의 첫 쪽만 책의 종류에 맞는 모양으로(그다음 쪽부터는 전부 따로) · bare = 바로 뒤에 다른 모양을 입힐 것이라 첫 쪽이라도 백지로
    if (!V || !V.body) return null; pre(); BView.leave(); const b = V.body, T = tplB(b), c = V.vw ? null : cur(), first = !bare && !CFG.old && !b.ents.length && !o.fr && b.tpl !== 'free'; if (c && c.e) V.from = { e: c.e.id, it: c.it ? c.it.id : '' }; if (V.star) V.star = false; const g0 = T.ix === 'state' ? null : o.at1 || Leaf.here(), af = o.after; delete o.at1; delete o.after; V.vw = '';
    const e = Object.assign({ id: U.uid(), h: '', f: {}, its: [], at: Date.now() }, blank('L', T), o); { const k = af ? b.ents.findIndex(x => x.id === af) : -1; if (k < 0) b.ents.push(e); else b.ents.splice(k + 1, 0, e); } if (g0) Toc.seatNew(e, g0, af);   /* v12 보고 있던 그룹의 끝에(갈래와 한 몸인 그룹이면 갈래까지) */ if (first) lay('L', e, null, Preset.data(Preset.base(b.tpl, 'L')), {}); V.eid = e.id; V.iid = null; touch(); paintAll();
    const h1 = $('.dx-pg.l .dx-h1', V.root); if (h1 && !e.h) h1.focus();
    return e;
  }
  /* 쪽 지우기(v10.2 — 작가 12/27 22:59 ‘쪽 삭제도 가능하게 해주세요(반쪽씩 삭제 가능하면 더 좋음. 우측의 목록 있는 곳에서 우클릭으로 삭제 가능하면 더 좋음’)
       L 왼쪽 쪽만 — 백지로(딸린 오른쪽 쪽은 그대로) · R 오른쪽 쪽 하나만 · all 두 쪽 다. 쪽 우클릭 · 이름 옆 ⋯ · [편집]의 띠 · 오른쪽 색인 귀의 우클릭에서. 되돌리기는 알림과 Ctrl+Z 둘 다. */
  const itN = (T, n) => (T.it === '장' ? `${fmt(n)}장` : `${T.it} ${fmt(n)}개`);
  const tearItems = (T, e, it, pre = 'pg:x:', w = '') => { const n = e ? e.its.length : 0, I = (id, label, hint) => ({ id: pre + id, label: label + w, hint: hint || '', icon: 'trash', danger: true }); return !e ? [] : !n ? [I('all', w && !(stOf(e) === 'plan' && planOn(T)) ? '이 쪽' : `이 ${T.ent}${w ? '' : ' 지우기'}`)] : [I('L', '왼쪽 쪽만', '백지로'), ...(it ? [I('R', '오른쪽 쪽만', n > 1 ? `${T.it} ${num(e.its.indexOf(it))}` : '')] : []), I('all', '두 쪽 다', n > 1 ? `${itN(T, n)}까지` : '')]; };
  const tearMenu = (T, e, it) => { const L = tearItems(T, e, it); return L.length > 1 ? [{ id: 'pg:x', label: '쪽 지우기', icon: 'trash', danger: true, kids: L.map(x => Object.assign({}, x, { icon: '' })) }] : L; };
  // 되돌리기 하나를 알림과 Ctrl+Z 양쪽에 — back(bb) = 그 책의 자료를 전으로
  function undoer(wid, back) { const H0 = V.hist, h = pushH({ fn: back, all: 1 }); fresh(); if (V.zm) paintBar(); return { label: '되돌리기', fn: () => { const bb = cache.get(wid), i = H0.indexOf(h); if (!bb) return; if (V && V.wid === wid) commit(); if (i >= 0) H0.splice(i, 1); back(bb); saveSoon(wid); if (V && V.wid === wid) { fresh(); paintAll(); } } }; }
  const here1 = (wid, eid, iid) => { if (V && V.wid === wid) { V.eid = eid; if (iid !== undefined) V.iid = iid; } };
  function tear(eid, iid, k) {
    const b = V && V.body, e = b && b.ents.find(x => x.id === eid); if (!e || V.pz) return; if (k === 'all') { delEnt(eid); return; } if (k === 'R') { delIt(eid, iid); return; }
    pre(); const T = tplB(b), wid = V.wid, was = jc(e), nm = one(e.h) || '이름 없음', ii = V.eid === eid ? V.iid : null, STAY = ['id', 'its', 's', 'da', 'st', 'br', ...(T.ix === 'state' ? ['due', 'pr', 'im', 'tg'] : [])]; Object.keys(e).forEach(x => { if (!STAY.includes(x)) delete e[x]; }); Object.assign(e, { h: '', f: {}, at: Date.now() }, blank('L', T));
    if (!dt()) V.vw = ''; V.eid = eid; V.iid = ii || (e.its[0] || {}).id || null; touch(); paintAll();   // 이름 칸에 커서를 넣지 않음 — 바로 Ctrl+Z를 누르면 글 되돌리기가 아니라 지운 쪽이 돌아오게
    U.toast(`‘${nip(nm, 18)}’의 왼쪽 쪽을 지웠어요 — 백지가 됐고, 오른쪽 쪽은 그대로예요`, 7000, undoer(wid, bb => { const x = bb.ents.find(y => y.id === eid); if (!x) return; const its = x.its; Object.keys(x).forEach(q => { delete x[q]; }); Object.assign(x, jc(was), { its }); here1(wid, eid); }));
  }
  function delEnt(id) {
    const b = V.body, i = b.ents.findIndex(x => x.id === id); if (i < 0) return; pre(); const T = tplB(b), e = b.ents[i], O = readO(b, V.star), k = O.indexOf(e), nx = (g => (g && g.L.includes(O[k - 1]) && !g.L.includes(O[k + 1]) ? O[k - 1] : O[k + 1] || O[k - 1] || null))(Leaf.groupAt(id)), hb = stOf(e) === 'plan' && planOn(T) || T.ix === 'num' ? BView.hand(e) : null, what = T.ent;
    b.ents.splice(i, 1); if (V.eid === id || V.eid == null) { V.eid = nx ? nx.id : null; V.iid = null; } touch(); paintAll(); const wid = V.wid;
    U.toast(`${what} ‘${one(e.h) || '이름 없음'}’${eulOf(one(e.h) || '이름 없음')} 지웠어요${e.its.length ? ` — 딸린 ${itN(T, e.its.length)}도 함께` : ''}`, 7000, undoer(wid, bb => { if (bb.ents.some(x => x.id === e.id)) return; bb.ents.splice(Math.min(i, bb.ents.length), 0, e); if (hb) hb(bb); here1(wid, e.id); }));
  }
  const kin = e => { const b = V.body; return (TPL[b.tpl] || TPL.free).ix === 'state' ? b.ents.filter(x => stOf(x) === stOf(e)) : (g => (g ? g.L : b.ents))(Leaf.groupAt(e.id)); };   // 앞뒤로 옮길 때 — v12 그룹으로 나뉜 책에서는 같은 그룹끼리 — 상태로 나뉜 책에서는 같은 상태끼리(사이에 낀 다른 상태의 것과 자리를 바꾸면 아무 일도 없어 보임)
  function moveEnt(id, d) { const b = V.body, e = b.ents.find(x => x.id === id), K = e ? kin(e) : [], i = K.indexOf(e), o = K[i + d]; if (!e || !o) return; commit(); const g = Leaf.groupAt(id); if (g) { Toc.putE([id], g.i, g.j, d < 0 ? o.id : (K[i + 2] || {}).id || ''); return; } b.ents.splice(b.ents.indexOf(e), 1); b.ents.splice(b.ents.indexOf(o) + (d > 0 ? 1 : 0), 0, e); touch(); paintAll(); }
  function addIt(o = {}, quiet) {   // quiet = 우클릭 · 붙여넣기가 넣을 자리를 만드는 것(다시 그리고 커서를 옮기지 않음)
    if (!V || !V.body) return null; if (!quiet) commit(); const c = cur(); let e = c.e; if (!e) e = addEnt(); if (c.it) V.from = { e: e.id, it: c.it.id };
    const it = Object.assign({ id: U.uid(), t: '', f: {}, at: Date.now() }, blank('R', c.T), o); e.its.push(it); V.eid = e.id; V.iid = it.id; e.at = Date.now(); touch(); if (!quiet) paintAll();
    return it;
  }
  function delIt(eid, iid) {
    const b = V.body, e = b.ents.find(x => x.id === eid), i = e ? e.its.findIndex(x => x.id === iid) : -1; if (i < 0) return; pre(); const T = tplB(b), it = e.its[i];
    e.its.splice(i, 1); if (V.eid === eid) V.iid = (e.its[i] || e.its[i - 1] || {}).id || null; touch(); paintAll(); const wid = V.wid, nm = one(it.t);
    U.toast(`오른쪽 쪽${nm ? ` ‘${nip(nm, 18)}’${eulOf(nm)}` : '을'} 지웠어요 — 왼쪽 쪽은 그대로예요`, 7000, undoer(wid, bb => { const ee = bb.ents.find(x => x.id === eid); if (!ee || ee.its.some(x => x.id === it.id)) return; ee.its.splice(Math.min(i, ee.its.length), 0, it); here1(wid, eid, it.id); }));
  }
  function moveIt(eid, iid, d) { const e = V.body.ents.find(x => x.id === eid), i = e ? e.its.findIndex(x => x.id === iid) : -1, j = i + d; if (i < 0 || j < 0 || j >= e.its.length) return; commit(); const [it] = e.its.splice(i, 1); e.its.splice(j, 0, it); touch(); paintAll(); }
  function sendIt(eid, iid, toId) { const b = V.body, e = b.ents.find(x => x.id === eid), to = b.ents.find(x => x.id === toId), i = e ? e.its.findIndex(x => x.id === iid) : -1; if (i < 0 || !to || to === e) return; pre(); const [it] = e.its.splice(i, 1), wid = V.wid, T = tplB(b), nm = nip(one(it.t) || `이 ${T.it}`, 14), tn = nip(nmOf(b, to), 14) || `이름 없는 ${T.ent}`; to.its.push(it); V.eid = to.id; V.iid = it.id; touch(); paintAll(); U.toast(`‘${nm}’${eulOf(nm)} ‘${tn}’${ro(tn)} 옮겼어요`, 6000, undoer(wid, bb => { const a = bb.ents.find(x => x.id === eid), z = bb.ents.find(x => x.id === toId); if (!a || !z || !z.its.some(x => x.id === iid)) return; const m = z.its.find(x => x.id === iid); z.its = z.its.filter(x => x !== m); a.its.splice(Math.min(i, a.its.length), 0, m); here1(wid, eid, iid); })); }
  /* 오른쪽 색인 귀(ㄱ~ㅎ · 번호 · 단계)의 우클릭 — 손가락은 길게(v10.2). 하나뿐이면 바로 그 쪽의 일, 여럿이면 고른 것의 옆 메뉴로 */
  const tabEnts = x => { const c = cur(), O = c.O; return x.dataset.c ? O.filter(e => one(e.h) && choOf(e.h) === x.dataset.c) : x.dataset.dst ? O.filter(e => stOf(e) === x.dataset.dst) : []; };
  async function tabMenu(x, px, py) {
    if (!V || !V.body || V.pz) return; if (x.dataset.gt !== undefined) { Leaf.tabMenu(Leaf.at(x), px, py); return; } const c = cur(), T = c.T, L = tabEnts(x).slice(0, 80), nm = e => nip(one(e.h), 26) || `이름 없는 ${T.ent}`, wid = V.wid, ab = T.ix === 'abc' ? ['sep', { id: 'xg', label: '그룹으로 보기', icon: 'layers', hint: Toc.named() ? '' : '갈래별로' }] : []; if (!L.length) { if (ab.length) U.menu(ab.slice(1), px, py).then(v => { if (v && V) BH.setXi('g'); }); return; }
    const acts = (e, k) => { const K = kin(e), i = K.indexOf(e), it = e === c.e && c.it ? c.it : e.its[0]; return [{ id: `${k}|open`, label: '펼치기', icon: 'bookw' }, { id: `${k}|ren`, label: '이름 바꾸기', icon: 'edit' }, ...(T.ix === 'abc' ? [] : [{ id: `${k}|up`, label: '앞으로', icon: 'up', dim: i <= 0 }, { id: `${k}|down`, label: '뒤로', icon: 'down', dim: i >= K.length - 1 }]), 'sep', ...tearItems(T, e, it, `${k}|x:`, ' 지우기')]; };
    const v = await U.menu(L.length === 1 ? [{ header: nm(L[0]) }, ...acts(L[0], 0), ...ab] : [{ header: `${x.dataset.c || stName({ s: x.dataset.dst === 'ing' ? '' : x.dataset.dst })} — ${T.ent} ${fmt(L.length)}` }, ...L.map((e, i) => ({ id: 'e' + i, label: nm(e), on: e === c.e && !V.vw, kids: acts(e, i) })), ...ab], px, py);
    if (v === 'xg' && V && V.wid === wid) { BH.setXi('g'); return; } if (!v || !V || V.wid !== wid || !/\|/.test(v)) return; const [k, a] = v.split('|'), e = L[+k]; if (!e || !V.body.ents.includes(e)) return; const it = e === cur().e && cur().it ? cur().it : e.its[0];
    if (a === 'open') goEnt(e.id, null); else if (a === 'up') moveEnt(e.id, -1); else if (a === 'down') moveEnt(e.id, 1); else if (a.startsWith('x:')) tear(e.id, it ? it.id : null, a.slice(2));
    else if (a === 'ren') { const line = stOf(e) === 'plan' && planOn(T); if (!line) goEnt(e.id, null); const h = line ? null : $('.dx-pg.l .dx-h1', V.root); if (h) { h.focus({ preventScroll: true }); const g = getSelection(), r = document.createRange(); r.selectNodeContents(h); g.removeAllRanges(); g.addRange(r); } else { const n = await U.prompt(`${T.ent} 이름`, '이름', one(e.h)); if (n && V && V.wid === wid && V.body.ents.includes(e)) { commit(); e.h = one(n).slice(0, 120); delete e.ha; touch(); paintAll(); } } }   // 이름 칸을 뺀 쪽 · 적어 둔 줄은 작은 창에서
  }
  async function entMenu(btn) {
    const c = cur(), e = c.e; if (!e) return; const r = btn.getBoundingClientRect(), T = c.T, K = kin(e), i = K.indexOf(e), n = K.length, free = T.ix !== 'abc' || Leaf.mode() === 'g';
    const pick = await U.menu([{ header: one(e.h) || `이름 없는 ${T.ent}` }, ...pageItems(), 'sep', ...(free ? [{ id: 'up', label: '앞으로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '뒤로', icon: 'down', dim: i >= n - 1 }, 'sep'] : []), ...(T.ix === 'state' ? [] : [{ id: 'tg', label: '태그…', svg: 'tag', hint: (t => (t.length ? '#' + t[0] + (t.length > 1 ? ` +${t.length - 1}` : '') : ''))(BView.tgOf(e)) }, 'sep']), ...tearMenu(T, e, c.it)], Math.max(8, r.right - 200), r.bottom + 4);
    if (!V || !pick) return; if (pick.startsWith('pg:')) { ctxAct('L', pick); return; } if (pick === 'up') moveEnt(e.id, -1); else if (pick === 'down') moveEnt(e.id, 1); else if (pick === 'tg') BView.askTag(e.id, btn.isConnected ? btn : $('.bk-emore', pgIn('L')));
  }
  async function itMenu(btn) {
    const c = cur(), e = c.e, it = c.it; if (!e || !it) return; const r = btn.getBoundingClientRect(), T = c.T, i = c.ii, n = e.its.length;
    const others = c.O.filter(x => x !== e).slice(0, 30).map(x => ({ id: 'to:' + x.id, label: one(x.h) || `이름 없는 ${T.ent}` }));
    const pick = await U.menu([{ header: `${T.it} ${num(i)}` }, ...pageItems(), 'sep', { id: 'up', label: '앞으로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '뒤로', icon: 'down', dim: i >= n - 1 }, { id: 'to', label: `다른 ${T.ent}${ro(T.ent)}`, icon: 'fwd', dim: !others.length, kids: others }, 'sep', { id: 'del', label: `이 ${T.it} 지우기`, icon: 'trash', danger: true }], Math.max(8, r.right - 220), r.top > innerHeight / 2 ? r.top - 250 : r.bottom + 4);
    if (!V || !pick) return; if (pick.startsWith('pg:')) { ctxAct('R', pick); return; } if (pick === 'up') moveIt(e.id, it.id, -1); else if (pick === 'down') moveIt(e.id, it.id, 1); else if (pick === 'del') delIt(e.id, it.id); else if (pick.startsWith('to:')) sendIt(e.id, it.id, pick.slice(3));
  }

  /* ---------- 그림 넣기 · 바꾸기 · 빼기 ---------- */
  async function addPics(files, target) {   // target: 'cover' | 'item'(지금 장의 그림 바꾸기) | null(빈 장이면 그 장에, 아니면 새 장으로)
    if (!V || !V.body) return; const fs = [...files].filter(f => /^image\//.test(f.type || '')); if (!fs.length) { U.toast('그림 파일만 넣을 수 있어요', 2600); return; }
    if (V.vw && target !== 'cover') { if (cur().e && V.vw !== 'toc') { if (!dt()) { V.rt = 'pg'; paintAll(); } Zine.putFiles(drOn() ? 'R' : 'L', fs, null); return; } if (!cur().e) { U.toast(`그림은 ${tplB(V.body).ent}${eulOf(tplB(V.body).ent)} 펼친 쪽에 붙여 주세요`, 3200); return; } commit(); V.vw = ''; }   // 모아 보는 쪽에서 붙여넣으면 고른 것을 펼쳐 거기에
    commit(); const wid = V.wid; let c = cur(); if (!c.e) { addEnt(); c = cur(); } const eid = c.e.id; let iid = c.it ? c.it.id : null, first = true, n = 0;
    $('.dx', V.root).classList.add('bk-busy');
    for (const f of fs) {
      const im = await keep(f); if (!V || V.wid !== wid) return; if (!im) continue; const e = V.body.ents.find(x => x.id === eid); if (!e) break; n++;
      if (target === 'cover') { e.c = im; break; }
      const it = e.its.find(x => x.id === iid);
      if (first && it && (target === 'item' || (!it.im && (!isNew(it) || isBlank('R', it) || it.fr.p === 'plate')))) { if (isNew(it) && it.fr.p !== 'plate') { it.fr.p = 'plate'; it.z.unshift(Pt('plate')); } it.im = im; delete it.src; } else { const ni = Object.assign({ id: U.uid(), t: '', f: {}, at: Date.now() }, picPage(im)); e.its.push(ni); iid = ni.id; }
      first = false;
    }
    if (!V || V.wid !== wid) return; $('.dx', V.root).classList.remove('bk-busy');
    if (!n) { U.toast('그림을 읽지 못했어요 — 다른 그림으로 해 보세요', 3200); return; }
    V.eid = eid; V.iid = iid; touch(); paintAll();
  }
  async function picMenu(btn, target) {
    const c = cur(), e = c.e; if (!e) return; const o = target === 'cover' ? e : c.it, key = target === 'cover' ? 'c' : 'im'; if (!o) return; const r = btn.getBoundingClientRect(), im = o[key];
    const pick = await U.menu([...(im && !im.g ? [{ id: 'view', label: '크게 보기', icon: 'full' }] : []), { id: 'pick', label: im ? '다른 그림으로' : '그림 고르기', icon: 'image' }, ...(im ? [{ id: 'rm', label: '그림 빼기', icon: 'x' }] : [])], Math.max(8, r.left), r.bottom + 4);
    if (!V || !pick) return; picDo(target, pick);
  }
  async function picDo(target, pick) {
    const c = cur(), e = c.e, o = target === 'cover' ? e : c.it, key = target === 'cover' ? 'c' : 'im'; if (!o) return; const im = o[key];
    if (pick === 'view') viewPic(im, one(target === 'cover' ? e.h : o.t), target === 'cover' ? null : o);
    else if (pick === 'pick') { const fs = await pickFiles(false); if (fs.length) addPics(fs, target); }
    else if (pick === 'rm') { commit(); const was = o[key], ws = o.src; delete o[key]; if (key === 'im') delete o.src; touch(); paintAll(); const wid = V.wid; U.toast('그림을 뺐어요', 5000, { label: '되돌리기', fn: () => { o[key] = was; if (ws) o.src = ws; saveSoon(wid); if (V && V.wid === wid) paintAll(); } }); }
  }

  /* ---------- 쪽의 모양 — 앞 쪽 복제 · 프리셋(v10) ----------
     쪽 한 벌 d = { s: 'L' | 'R', tp 책의 종류, o: { fr, z, f, h · k · c(왼쪽) | t · im(오른쪽) } } — 프리셋(preset.js)도 이 꼴로 저장한다.
       copyOf 지금 쪽을 한 벌로 · bareOf 글을 비운 모양만(구역 제목 · 표의 줄 이름 · 작은 제목은 모양으로 침) · fitSide 왼쪽 쪽의 모양을 오른쪽에(또는 거꾸로) · lay 쪽에 모양을 입힘 — 이미 적어 둔 글은 같은 갈래의 자리로 옮겨 담고, 남는 것은 맨 아래에 그대로(사라지는 글이 없게) */
  const reId = z => { z.forEach(x => { if (x.t !== '@' && x.t !== 'f') x.id = Zine.uid(); if (Array.isArray(x.st)) x.st.forEach(s => { s.id = Zine.uid(); }); }); return z; };
  function copyOf(side, o, c) {
    const b = c.b, n = { fr: { F: defs(b, side, o).map(d => Object.assign(jc(d), { n: fnm(d, o) })), p: picAt(b, tplB(b), side, o), n: 1 }, z: reId(jc(zLayout(side, c, false) || []).filter(x => !/^@(foot|strip)$/.test(x.id))), f: jc(o.f || {}) }; if (o.fh) n.fh = jc(o.fh); if (o.fb) n.fb = jc(o.fb); if (o.zo) n.zo = jc(o.zo);
    if (side === 'L') { n.h = o.h || ''; if (o.k) n.k = o.k; if (o.c) n.c = jc(o.c); } else { n.t = o.t || ''; if (o.im) n.im = jc(o.im); } return { s: side, tp: b.tpl, o: n };
  }
  function bareOf(d) {
    const n = jc(d), o = n.o; o.fr.F.forEach(x => { if (x.k === 'table') { const v = o.f[x.id], ks = Array.isArray(v) ? v.map(r => one(r && r.k)).filter(Boolean) : []; if (ks.length) x.rows = ks; if (!Array.isArray(x.rows) || !x.rows.length) x.rows = ['']; } });
    o.f = {}; ['fh', 'fb', 'zo', 'c', 'im', 'k'].forEach(k => delete o[k]); if (o.h) o.h = ''; if (o.t) o.t = ''; o.z.forEach(Zine.bare); return n;
  }
  function fitSide(d, side) {
    if (d.s === side) return d; const n = jc(d), o = n.o, p = o.fr.p, z = []; n.s = side;
    if (side === 'R') {   // 얼굴 · 배너는 그림 자리로, 이름은 제목 줄로, 얼굴 옆의 한 줄과 표는 그 아래로
      const F = o.fr.F, top = p === 'face' ? [F.find(x => x.k === 'lead'), F.find(x => x.k === 'table')].filter(Boolean).map(x => ({ id: 'f:' + x.id, t: 'f', f: x.id })) : []; if (p === 'face') z.push(Pt('plate'));
      o.z.forEach(x => { if (x.id === '@top') z.push(Pt('t'), ...top); else if (x.id === '@cover') z.push(Pt('plate')); else if (x.t !== '@') z.push(x); }); o.fr.p = p ? 'plate' : ''; if (o.c) o.im = o.c; delete o.c; o.t = o.h || ''; delete o.h; delete o.k;
    } else { o.z.forEach(x => { if (x.id === '@plate') z.push(Pt('cover')); else if (x.id === '@t') z.push(Pt('top')); else if (x.t !== '@') z.push(x); }); o.fr.p = p ? 'banner' : ''; if (o.im) o.c = o.im; delete o.im; o.h = o.t || ''; delete o.t; }
    o.z = z; return n;
  }
  const PK = { lead: 'lead', p: 'text', quote: 'quote', side: 'side', note: 'note', table: 'table', check: 'check', img: 'img', quest: 'quest', tags: 'tags', link: 'link', kick: 'kick', th: 'th' }, ZK = { lead: 'lead', text: 'p', quote: 'quote', side: 'side', table: 'table', check: 'check', img: 'img' };
  const full = v => (Array.isArray(v) ? v.some(r => r && (one(r.v) || one(r.t))) : !!one(v));
  // 쪽에 적어 둔 것을 위에서 아래로 — [{ k 갈래, nm 이름, v 값(st 꾸민 글) | b 조각, hd 바로 위의 제목 조각 }] · 빼 둔 칸의 글은 off로
  function holdings(side, o, c) {
    const D = defs(c.b, side, o), T = c.T, out = [], seen = new Set(), L = zLayout(side, c, false) || []; let hd = null; const face = side === 'L' && T.cover === 'face';
    const fld = d => { if (!d) return; seen.add(d.id); const v = o.f[d.id], bl = fBl(d, o); if (full(v) || bl || (d.k === 'table' && Array.isArray(v) && v.some(r => r && one(r.k)))) { out.push({ k: d.k, nm: fnm(d, o), v: jc(v == null ? '' : v), st: fSt(d, o), bl, hd }); hd = null; } }, pic = im => { if (im) out.push({ k: 'img', im: jc(im) }); };
    L.forEach(x => {
      if (x.t === '@') { if (x.p === 'top' && face) { pic(o.c); fld(D.find(d => d.k === 'lead')); fld(D.find(d => d.k === 'table')); } else if (x.p === 'cover' && T.cover === 'banner') pic(o.c); else if (x.p === 'plate' && !T.noPl) pic(o.im); return; }
      if (x.t === 'f') { fld(D.find(d => d.id === x.f)); return; } if (/^h[12]$/.test(x.t)) { if (Zine.filled(x)) { if (hd) out.push({ k: 'h', b: hd }); hd = jc(x); } return; }
      if (PK[x.t] && Zine.filled(x)) { out.push({ k: PK[x.t], nm: one(x.lb || x.title || x.hn), b: jc(x), hd }); hd = null; } });
    if (hd) out.push({ k: 'h', b: hd }); return { out, off: D.filter(d => !seen.has(d.id) && (full(o.f[d.id]) || fBl(d, o))).map(d => ({ d: jc(d), v: jc(o.f[d.id] == null ? '' : o.f[d.id]), st: fSt(d, o), bl: fBl(d, o) })) };
  }
  // 모양을 입힘 — o = 표제나 장(아직 쪽에 붙지 않은 새것도) · c = 그 펼침(새것이면 없음) · text = 글까지
  function lay(side, o, c, d0, o1) {
    if (!d0) return; const T = c ? tplB(c.b) : tplB(V.body), H0 = c ? holdings(side, o, c) : { out: [], off: [] }, n = fitSide(o1.text ? jc(d0) : bareOf(d0), side).o; reId(n.z); Thread.thaw(n.z); const noSt = side !== 'L' || T.ix !== 'state' || (Array.isArray(o.zx) && o.zx.includes('@state'));
    ['fr', 'fx', 'nm', 'z', 'zx', 'zd', 'fh', 'fb'].forEach(k => delete o[k]); o.fr = n.fr; if (n.fh) o.fh = n.fh; if (n.fb) o.fb = n.fb; if (n.zo && !o.zo) o.zo = n.zo; o.z = n.z.filter(x => x.id !== '@state' || T.ix === 'state').filter(x => x.id !== '@list' || T.list !== 'strip'); if (!noSt && !o.z.some(x => x.id === '@state')) { const i = o.z.findIndex(x => x.id === '@top'); o.z.splice(i + 1, 0, Pt('state')); } o.f = n.f || {};   // 단계가 있는 책은 단추를 잃지 않게(v11 — 상세에서 단계를 옮기는 곳이 거기뿐)
     const K = side === 'L' ? 'c' : 'im', mine = o[K]; if (n[K] && !mine) o[K] = n[K]; if (side === 'L' && n.k && !o.k) o.k = n.k; if (side === 'R' && n.t && !one(o.t)) o.t = n.t;
    const F = o.fr.F, face = side === 'L' && o.fr.p === 'face', S = [], dOf = id => F.find(x => x.id === id);   // 자리 — 새 모양의 빈 칸들을 위에서 아래로
    o.z.forEach(x => { if (x.t === '@') { if ((x.p === 'top' && face) || x.p === 'cover' || x.p === 'plate') S.push({ k: 'img', at: K }); if (x.p === 'top' && face) ['lead', 'table'].forEach(k => { const q = F.find(y => y.k === k); if (q && !full(o.f[q.id])) S.push({ k, nm: q.n, d: q, top: 1 }); }); return; }
      if (x.t === 'f') { const q = dOf(x.f); if (q && !full(o.f[q.id])) S.push({ k: q.k, nm: q.n, d: q, x }); } else if (PK[x.t] && !(x.t === 'img' ? x.im : Zine.filled(x, true))) S.push({ k: PK[x.t], nm: one(x.lb || x.title || x.hn), x }); });
    const left = H0.out.filter(h => h.k !== 'h'), done = new Set(), at0 = S.findIndex(s => s.at), mi = mine ? left.findIndex(h => h.im && JSON.stringify(h.im) === JSON.stringify(mine)) : -1;
    if (o[K] && at0 >= 0) S.splice(at0, 1); if (mine && at0 >= 0 && mi >= 0) done.add(left.splice(mi, 1)[0]); else if (mine && at0 < 0 && mi >= 0) delete o[K];   // 얼굴 · 배너 · 도판 — 새 모양에도 그 자리가 있으면 그대로, 없으면 그림 조각으로
    // 이름이 같은 자리부터 · 그다음은 갈래만 같으면 — 단 표 · 할 일 · 꼬리표 · 곁글은 제 이름이 뜻이라, 이름이 다른 자리에는 넣지 않음(프로필이 ‘몇 화에 무엇이라 부르나’ 표로 들어가지 않게)
    const keys = q => (q.d ? q.d.rows || [] : q.x ? (q.x.rows || []).map(r => r.k) : []).map(one).filter(Boolean), plainNm = v => !v || /^(표|할 일|키워드|곁글)$/.test(v), fits = (h, s) => (h.k === 'table' ? !keys(s).length || rowsIn(h).some(r => keys(s).includes(one(r.k))) : /^(check|tags|side)$/.test(h.k) ? plainNm(h.nm) || plainNm(s.nm) : true);
    [(h, s) => h.nm && h.nm === s.nm, fits].forEach(ok => S.forEach(s => { if (s.h) return; const i = left.findIndex(h => h.k === s.k && ok(h, s)); if (i >= 0) { s.h = left[i]; done.add(left[i]); left.splice(i, 1); } }));
    S.forEach(s => { if (s.h) fillSlot(o, s, s.h); });
    const tail = []; H0.out.forEach(h => { if (h.k === 'h') { tail.push(h.b); return; } if (done.has(h)) return; tail.push(...looseOf(h)); }); reId(tail); const at = o.z.findIndex(x => x.id === '@list'); o.z.splice(at < 0 ? o.z.length : at, 0, ...tail); { const G = new Map(); o.z.forEach(x => { if (x.t !== 'th' || !x.g) return; const a = G.get(x.g); if (!a) { G.set(x.g, x); return; } ['lk', 'fo', 'tm'].forEach(k => { if (a[k] == null) delete x[k]; else x[k] = a[k]; }); }); }   // 타래의 모양 · 글꼴 · 시간은 새 모양의 것 — 그림이 끼어 나뉜 다른 쪽도 같이
    H0.off.forEach(x => { x.d.id = 'x' + U.uid(); F.push(x.d); o.f[x.d.id] = x.v; if (x.st) (o.fh = o.fh || {})[x.d.id] = x.st; if (x.bl) setBl(o, x.d, x.bl); (o.zx = o.zx || []).push('f:' + x.d.id); });   // 빼 두었던 칸의 글 — 여전히 [＋ 넣기]에서 다시 넣을 수 있게
  }
  const rowsIn = h => (h.b ? (h.b.rows || []) : h.v).filter(r => r && (one(r.k) || one(r.v))).map(r => ({ k: String(r.k || ''), v: String(r.v || '') })), cksIn = h => (h.b ? (h.b.items || []).filter(x => x && one(x.t)).map(x => ({ t: x.t, d: x.on ? 1 : 0 })) : h.v.filter(x => x && one(x.t)).map(x => ({ t: x.t, d: x.d ? 1 : 0 })));
  function fillSlot(o, s, h) {
    const im = h.im || (h.b && h.b.im), hd = h.hd, i = s.x ? o.z.indexOf(s.x) : -1; if (hd && s.d) s.d.n = one(Zine.plain(Zine.clean(hd.html))).slice(0, TMAX); else if (hd && i > 0 && /^h[12]$/.test(o.z[i - 1].t)) o.z[i - 1].html = hd.html; else if (hd && i >= 0) o.z.splice(i, 0, Object.assign(hd, { id: Zine.uid() }));   // 스스로 쓴 제목은 따라감(칸이면 그 칸의 제목으로)
    if (s.k === 'img') { if (s.at) { o[s.at] = im; return; } const ar = s.x.ar; s.x.im = im; if (h.b && h.b.crop && !ar) s.x.crop = h.b.crop; else if (ar) Zine.fitCrop(s.x); if (h.b && one(h.b.cap)) s.x.cap = h.b.cap; return; }
    if (s.k === 'table') { const R = rowsIn(h), has = new Set(R.map(r => one(r.k))), more = (s.d ? s.d.rows || [] : (s.x.rows || []).map(r => r.k)).filter(k => one(k) && !has.has(one(k))).map(k => ({ k, v: '' })); if (s.d) o.f[s.d.id] = R.concat(more); else s.x.rows = R.concat(more); return; }
    if (s.k === 'check') { const L = cksIn(h); if (s.d) o.f[s.d.id] = L.map(x => ({ id: U.uid(), t: x.t, d: x.d })); else s.x.items = L.map(x => (x.d ? { t: x.t, on: 1 } : { t: x.t })); return; }
    const bl = h.bl || (h.b && Array.isArray(h.b.bl) && h.b.bl.length ? h.b.bl : null); if (s.d) { if (bl) setBl(o, s.d, jc(bl)); else setF(o, s.d, h.b ? h.b.html : h.st || htm(h.v)); return; }   // 꾸민 글도 그대로(v10.1 — 전에는 칸이 꾸밈을 담지 못해 글 조각으로 바꿔 넣었음)
    const b = h.b, x = s.x; if (s.k === 'kick') x.text = b.text; else if (s.k === 'tags') x.items = b.items; else if (s.k === 'link') ['title', 'url', 'note'].forEach(k => { x[k] = b[k]; }); else if (s.k === 'quest') ['title', 'state', 'who', 'due', 'lv', 'reward', 'fail'].forEach(k => { x[k] = b[k]; }); else { x.html = b ? b.html : h.st || htm(h.v); if (bl) { x.bl = jc(bl); x.html = Thread.flat(x.bl); } else delete x.bl; if (s.k === 'th' && b && b.g) x.g = b.g; } if (b && b.st && !x.st) x.st = b.st;
  }
  const looseOf = h => { const hd = h.hd ? [h.hd] : []; if (h.b) return [...hd, h.b]; if (h.im) return [...hd, { id: '', t: 'img', im: h.im, cap: '', look: 'p' }]; if (h.k === 'table') return [...hd, { id: '', t: 'table', title: h.nm || '표', rows: rowsIn(h) }]; if (h.k === 'check') return [...hd, { id: '', t: 'check', title: h.nm || '할 일', items: cksIn(h).map(x => (x.d ? { t: x.t, on: 1 } : { t: x.t })) }]; const t = ZK[h.k] || 'p'; return [...hd, ...(t !== 'side' && h.nm && !hd.length ? [{ id: '', t: 'h2', html: esc(h.nm) }] : []), Object.assign({ id: '', t, html: h.bl ? Thread.flat(h.bl) : h.st || htm(h.v) }, h.bl ? { bl: jc(h.bl) } : {}, t === 'side' ? { lb: h.nm || '곁글' } : {})]; };   // 자리를 얻지 못한 글 — 제 이름을 단 조각으로
  // 지금 쪽에 모양을 입히고 알림(되돌리기) — 앞 쪽 복제 · 프리셋이 부름
  function putShape(side, d, o1 = {}) {
    if (!V || !V.body || !d) return false; const h0 = ZH.snap(), c0 = cur(), e = c0.e, wid = V.wid; if (!e) return false; const was = jc(e), iid0 = V.iid, H0 = V.hist; let it = c0.it; if (side === 'R' && !it) it = addIt({}, true);
    const o = side === 'L' ? e : it, had = !isBlank(side, o); lay(side, o, spotC(e, side === 'R' ? it : c0.it || null), d, o1); if (o1.text && side === 'L' && o1.src) ['tg', 'pr', 'im'].forEach(k => { if (o1.src[k] != null && e[k] == null) e[k] = jc(o1.src[k]); }); e.at = Date.now(); touch(); if (V.zm) zRepaint(); else paintAll();
    const pg = pgIn(side); if (!V.zm) pg.scrollTop = 0; if (!V.zm && matchMedia('(hover:hover) and (pointer:fine)').matches) { const h = side === 'L' ? $('.dx-h1', pg) : $('.dx-t', pg), nx = h && !one(side === 'L' ? e.h : o.t) ? h : had ? null : $$('.bk-fd [data-rich], .zb:not(.zb-pt):not(.zb-f) [data-zrich]', pg).find(x => !one(x.textContent)); if (nx) nx.focus({ preventScroll: true }); }
    U.toast(o1.say || `모양을 가져왔어요${had ? ' — 적어 둔 글은 그대로예요' : ''}`, 6000, { label: '되돌리기', fn: o1.back || (() => { const bb = cache.get(wid), i = bb ? bb.ents.findIndex(x => x.id === was.id) : -1; if (i < 0) return; if (V && V.wid === wid) commit(); { const k = H0.indexOf(h0); if (k >= 0) H0.splice(k); } bb.ents[i] = was; saveSoon(wid); if (V && V.wid === wid) { V.eid = was.id; V.iid = iid0; note(was); paintAll(); } }) }); return true;
  }
  // ‘앞 쪽’ — 새 쪽을 더하기 바로 전에 보던 쪽(없으면 마지막에 손댄 쪽). 오른쪽은 같은 표제의 앞 쪽부터
  function srcOf(side, c) {
    const b = c.b, T0 = tplB(b), f = V.from || {}, L = pagesOf(T0, order(b, false)).filter(x => x !== c.e && !isBlank('L', x)).sort((a, z) => (z.id === f.e) - (a.id === f.e) || (z.at || 0) - (a.at || 0)); if (side === 'L') return L[0] ? { e: L[0], o: L[0] } : null;
    const A = c.e.its.slice(0, c.ii < 0 ? undefined : c.ii).filter(x => !isBlank('R', x)), s = A.find(x => x.id === f.it) || A[A.length - 1]; if (s) return { e: c.e, o: s }; for (const e of L) { const i = e.its.filter(x => !isBlank('R', x)).pop(); if (i) return { e, o: i }; } return null;
  }
  const srcCopy = (side, s) => copyOf(side, s.o, spotC(s.e, side === 'R' ? s.o : s.e.its[0] || null));
  // 백지의 안내 — 앞 쪽 복제 · 요즘 쓴 프리셋 · 보관함. 무엇이든 하나 쓰거나 놓으면 사라짐(이름만 쓴 동안은 남음)
  function guide(side, c) {
    const s = srcOf(side, c), nm = (S.items[V.wid] || {}).name || c.T.n, D0 = c.T.ix === 'state' && side === 'L' ? Preset.base(c.b.tpl, 'L') : '', P = Preset.hints(c.b.tpl, side, (s ? 3 : 4) - (D0 ? 1 : 0), D0), card = x => `<div class="bk-sk" role="button" tabindex="0" data-pset="${esc(x.id)}" title="누르면 이 모양으로 시작해요">${thumb(x.d, { name: nm })}<b>${esc(x.n)}</b><small>${esc(x.at)}</small></div>`;
    const me = s ? `<div class="bk-sk me"><div class="t" role="button" tabindex="0" data-cp="shape" title="누르면 모양만 가져와요">${thumb({ s: side, o: s.o, e: s.e, raw: 1 }, { name: nm })}</div><b>앞 쪽 복제</b><span class="bk-two"><button type="button" class="on" data-cp="shape" title="칸과 자리만 — 글은 비운 채로">모양만</button><button type="button" data-cp="all" title="적어 둔 글과 그림까지 그대로">글까지</button></span></div>` : '';
    return `<div class="bk-start" data-side="${side}"><div class="bk-sc"><b>모양 가져오기</b><em>그냥 백지에 바로 써도 돼요</em><button type="button" data-pbox>프리셋 보관함</button></div><div class="bk-sr">${D0 ? card(Preset.info(D0)) : ''}${me}${P.map(card).join('')}</div></div><p class="bk-hint"><span>빈 곳을 우클릭하면</span><span class="tc">빈 곳을 길게 누르면</span><br>그 자리에 글 · 그림 · 표를 하나씩 놓아요</p>`;
  }
  // 쪽 하나를 작은 그림으로 — 진짜 쪽을 그리는 손 그대로(글자 크기 · 종이 색까지), 만질 수 없는 것으로. raw = 이 책의 쪽 그대로 · 아니면 한 벌(d)
  function shot(d, o = {}) {
    const real = V, rb = real && real.body, b0 = o.tpl ? null : rb, tpl = o.tpl || (rb && rb.tpl) || 'free', T = TPL[tpl]; let e, it = null;
    if (d.s === 'L') e = Object.assign({ id: '~', f: {}, its: [] }, d.o, d.raw || o.its ? {} : { its: [] }); else { it = Object.assign({ id: '~i', f: {} }, d.o); e = Object.assign({ id: '~', h: '', f: {}, its: [it] }, blank('L', T), d.e ? { h: d.e.h, its: d.e.its } : { its: [it] }, o.h ? { h: o.h } : {}); }
    const b = { tpl, L: b0 ? b0.L : T.L, R: b0 ? b0.R : T.R, X: [], ents: [e] }; if (b0) lookTo(b0, b); V = { shot: 1, name: o.name || '', root: document.body, wid: '~', body: b, eid: e.id, iid: it ? it.id : null, star: false, zm: false, hist: [], zp: { L: {}, R: {} }, zskip: [], zc: null, vw: '' };
    const zh = Zine.host(ZH), vh = BView.host(BH);   // 책을 펴지 않은 때에도(새 책 고르기)
    try { if (o.vw) { V.vw = o.vw; b.ents = d.ents; V.eid = o.sel || null; return BView.html(o.vw, d.s); } const c = cur(); return d.s === 'L' ? htmlL(c) : htmlR(c); } catch (err) { return ''; } finally { V = real; Zine.host(zh); BView.host(vh); }
  }
  const thumb = (d, o = {}) => { const tpl = o.tpl || (V && V.body && V.body.tpl) || 'free'; return `<div class="bk-th${o.cls ? ' ' + o.cls : ''}"><div class="dx bk bkz bk-t-${tpl}"><div class="dx-book"><div class="dx-pg l${o.vw ? ` bv bv-${o.vw}` : ''}">${d ? shot(d, o) : ''}</div></div></div></div>`; };
  function setShots(r) {   // 그려 넣은 작은 그림을 다듬음 — 눌리지 않게 · 글 칸의 높이 맞추기(재기와 고치기를 나눔)
    const L = $$('.bk-th', r).filter(x => !x._on), T = []; if (!L.length) return;
    L.forEach(x => { x._on = 1; x.inert = true; x.setAttribute('aria-hidden', 'true'); $$('*', x).forEach(n => { ['contenteditable', 'tabindex', 'role', 'title', 'id', 'data-f', 'data-zid', 'data-e', 'data-i', 'data-fn', 'data-nm', 'data-ppe', 'data-lgp', 'data-ph', 'placeholder', 'aria-label'].forEach(a => n.removeAttribute(a)); if (n.tagName === 'TEXTAREA') T.push(n); }); });
    T.forEach(t => { t.style.height = 'auto'; }); const h = T.map(t => t.scrollHeight), b = V && V.body; T.forEach((t, i) => { t.style.height = h[i] + 'px'; }); fitShots(L); if (b && (b.pp || b.pi || b.pd)) L.forEach(x => { const p = $('.dx-book', x); if (p) Zine.paperOn(p, b); }); hydrate(r);
  }
  const fitShots = L => { const w = L.map(x => x.clientWidth); L.forEach((x, i) => { if (w[i]) x.style.setProperty('--k', (w[i] / 611).toFixed(5)); }); };   // 진짜 쪽(611 × 745)을 그 칸의 폭에 맞춰 줄임
  window.addEventListener('resize', () => { fitShots($$('.bk-th')); fadeT(); });
  /* 우클릭 · ⋯ 메뉴의 쪽 일 — 이 쪽 복제 · 프리셋에서 가져오기 · 프리셋으로 저장 */
  const pageItems = () => [{ id: 'pg:dup', label: '이 쪽 복제', icon: 'copy', hint: '새 쪽으로', kids: [{ id: 'pg:dup:shape', label: '모양만' }, { id: 'pg:dup:all', label: '글까지' }] }, { id: 'pg:box', label: '프리셋에서 가져오기', icon: 'layers' }, { id: 'pg:save', label: '이 쪽을 프리셋으로 저장', icon: 'plus' }];
  function ctxAct(side, a) { if (a === 'pg:box') box(side); else if (a === 'pg:save') box(side, true); else if (a.startsWith('pg:dup')) dupPage(side, a.endsWith(':all')); else if (a === 'zm') zMode(!V.zm); else if (a.startsWith('pg:x:')) { const c = cur(); if (c.e) tear(c.e.id, c.it ? c.it.id : null, a.slice(5)); } }
  function dupPage(side, text) {
    if (!V || !V.body) return; pre(); const c = cur(), e = c.e, b = c.b, wid = V.wid, o = side === 'L' ? e : c.it; if (!o) return; const d = copyOf(side, o, c), n = (text ? d : bareOf(d)).o, now = Date.now(), at0 = { e: V.eid, it: V.iid }; let ne = null;
    if (side === 'L') { ne = Object.assign({ id: U.uid(), its: [], at: now }, n, { h: '' }); if (stOf(e) === 'plan') ne.s = 'plan'; if (text) ['tg', 'pr', 'im'].forEach(k => { if (e[k] != null) ne[k] = jc(e[k]); }); b.ents.splice(b.ents.indexOf(e) + 1, 0, ne); V.eid = ne.id; V.iid = null; } else { ne = Object.assign({ id: U.uid(), at: now }, n, text ? {} : { t: '' }); e.its.splice(c.ii + 1, 0, ne); V.iid = ne.id; }
    touch(); paintAll(); { const g = pgIn(side), h = g && $(side === 'L' ? '.dx-h1' : '.dx-t', g); if (h) h.focus({ preventScroll: true }); }
    U.toast(`새 쪽으로 복제했어요 — ${text ? '글까지' : '모양만'}. 이제 서로 상관없는 쪽이에요`, 6000, undoer(wid, bb => { if (side === 'L') bb.ents = bb.ents.filter(x => x.id !== ne.id); else bb.ents.forEach(x => { x.its = x.its.filter(y => y.id !== ne.id); }); if (V && V.wid === wid) { V.eid = at0.e; V.iid = at0.it; } }));
  }
  // 얼굴 옆에 묶인 것(얼굴 · 한 줄 소개 · 프로필)을 따로 떼어 하나씩 옮기고 뺄 수 있게 — 그림은 그림 조각으로
  function unface() {
    const c = cur(), e = c.e; if (!e || c.T.cover !== 'face') return; ZH.snap(); const D = defs(c.b, 'L', e), P = [D.find(x => x.k === 'lead'), D.find(x => x.k === 'table')].filter(Boolean).map(x => ({ id: 'f:' + x.id, t: 'f', f: x.id })), L = zLayout('L', c, true), i = L.findIndex(x => x.id === '@top'), ids = new Set(P.map(x => x.id));
    mkOwn('L', e).p = ''; e.z = L.filter(x => !ids.has(x.id)); e.z.splice(i + 1, 0, ...(e.c ? [{ id: Zine.uid(), t: 'img', im: e.c, cap: '', look: 'p' }] : []), ...P); delete e.c; ZH.changed('L'); U.toast('얼굴 옆에 묶여 있던 것을 따로 뗐어요 — 이제 하나씩 옮기고 뺄 수 있어요', 5600, { label: '되돌리기', fn: () => ZH.undo() });
  }
  // 보관함 — 누르면 그 쪽에 모양이 들어옴 · save = 지금 쪽을 어느 그룹에 저장할지 고르는 것부터 · 펴 둔 쪽이 없으면(적어 둔 씨앗 · 예정 · 빈 책) 누른 모양으로 새 쪽이 생김(v10.0.1 — 전에는 줄이 있어도 ‘하나 쓴 뒤에’라며 열리지 않았고, 쪽이 있으면 첫 쪽으로 가 버렸음)
  async function box(side, save) {
    if (!V || !V.body || V.pz) return; commit(); const c = cur(), nw = (!!V.vw && !dt()) || !c.e, f = { vw: V.vw, eid: V.eid, iid: V.iid }; if (nw && save) return; side = nw ? 'L' : side || V.side || 'L'; if (side === 'R' && !c.it && save) side = 'L';
    const wid = V.wid, at = { wid, ent: V.eid, it: V.iid, star: V.star, view: V.vw, restore: true }, v = await Preset.box({ side, save: !!save, nw: nw ? c.T.ent : '', name: (S.items[wid] || {}).name || c.T.n, nm: s => one(s === 'R' ? (cur().it || {}).t : (cur().e || {}).h), has: s => s === 'L' || !!cur().it, now: s => { const q = cur(); return copyOf(s, s === 'L' ? q.e : q.it, q); } }); if (!v || !V || V.wid !== wid) return;
    if (v.edit) { openShape(v.edit, at); return; }
    if (v.id && nw) {
      const d = Preset.data(v.id), e = d && addEnt({}, true); if (!e) return; Preset.used(v.id);
      putShape('L', d, { text: v.text, say: `‘${Preset.info(v.id).n}’ 모양으로 새 ${c.T.ent}${eulOf(c.T.ent)} 만들었어요`, back: () => { const bb = cache.get(wid); if (!bb) return; if (V && V.wid === wid) commit(); bb.ents = bb.ents.filter(x => x.id !== e.id); saveSoon(wid); if (V && V.wid === wid) { V.vw = f.vw; V.eid = f.eid; V.iid = f.iid; paintAll(); } } }); return;
    }
    if (v.id) { const d = Preset.data(v.id); if (d && putShape(v.side, d, { text: v.text, say: `‘${Preset.info(v.id).n}’ 모양을 가져왔어요` })) Preset.used(v.id); }
  }

  /* ---------- 넘기기 · 찾기 ---------- */
  function goEnt(id, iid) { if (!V) return; pre(); BView.leave(id); const e0 = V.vw ? '' : V.eid; setTimeout(() => roll(e0), 0); V.vw = V.rt = ''; V.eid = id; V.iid = iid || null; { const e = V.body.ents.find(x => x.id === id); if (e && stOf(e) === 'plan') toPage(e, tplB(V.body)); } paintAll(); }
  function turn(d) {
    if (!V || !V.body) return; const c = cur(), e = c.e, VT = views(c.T), Q = pagesOf(c.T, c.O);
    if (V.vw === 'toc') { Toc.turn(d); return; }
    if (V.vw) { const i = VT.indexOf(V.vw) + d; if (i < 0) return; if (VT[i]) goView(VT[i]); else if (Q[0]) { if (tocFirst()) Toc.open(c.T.ix === 'state' ? stOf(Q[0]) : 'all', { at: 0 }); else goEnt(Q[0].id, null); } return; }   // v9.15 목록 → 예정 → (v11 목차) → 하나씩
    if (!e) return; const n = e.its.length, qi = Q.indexOf(e);
    if (d > 0) { const nx = qi < 0 ? Q[0] : Q[qi + 1]; if (c.ii < n - 1) goEnt(e.id, e.its[c.ii + 1].id); else if (nx) goEnt(nx.id, null); }
    else if (c.ii > 0) goEnt(e.id, e.its[c.ii - 1].id); else if (qi > 0) { const p = Q[qi - 1]; goEnt(p.id, (p.its[p.its.length - 1] || {}).id || null); } else if (tocFirst()) Toc.open(c.T.ix === 'state' ? stOf(e) : 'all', { at: -1 }); else if (VT.length) goView(VT[VT.length - 1]);
  }
  // v11 [목차 | 상세] — 어느 목록에서나. 고른 것은 책마다 이 기기에 기억(단계의 귀를 누르면 목차부터 — [상세]를 고르면 하나씩)
  const tocFirst = () => { if (CFG.tg) return CFG.tg === 'toc'; const m = BView.mem1(), T = tplB(V.body); return T.ix === 'state' ? m.tg !== 'pg' : m.tg === 'toc'; };
  function toggle(k) {
    if (!V || !V.body || V.pz) return; const T = tplB(V.body), was = V.vw; if (k === 'toc') { if (was === 'toc') return; commit(); const c = cur(), e = c.e; BView.setMem1({ tg: 'toc' }); Toc.open(was === 'list' ? 'all' : was === 'plan' ? 'plan' : T.ix === 'state' ? (e ? stOf(e) : 'ing') : 'all', { from: was, see: e ? e.id : '' }); return; }
    if (was !== 'toc') return; BView.setMem1({ tg: 'pg' }); Toc.back();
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
    if (document.querySelector('body > .vb-whp, body > .bv-tp, body > .bpop')) return;   // v9.15 작은 달력 · 태그 창이 떠 있으면 글쇠는 그쪽이
    const t = ev.target, nw0 = !!(t && t.closest && t.closest('.zb.nw0')) && !t.textContent.trim() && !ev.isComposing && /^(Arrow(Left|Right)|Page(Up|Down))$/.test(ev.key), typing = !nw0 && !!(t && t.matches && t.matches('input, textarea, [contenteditable]')); if (nw0) t.blur();   // 빈 곳을 눌러 아직 아무것도 안 썼으면 넘기기 글쇠가 그대로 듣게(v10)
    if (t && t.closest && t.closest('.th-ed') && Thread.key(ev)) return;   // v11 타래와 블록 글 — / 메뉴 · 블록 고르기가 떠 있으면 Esc도 편집기의 것
    if (V.vw === 'toc' && V.body && Toc.key(ev, typing)) return;
    if (V.vw && V.vw !== 'toc' && V.body && (typing || ev.key !== 'Escape') && BView.key(ev, typing)) return; if (dt() && Zine.key(ev, typing)) return;
    if (V.vw && V.body && !typing && (ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && String(ev.key).toLowerCase() === 'z') { const h = V.hist[V.hist.length - 1]; if (h && h.all) { ev.preventDefault(); ev.stopPropagation(); ZH.undo(); return; } }   // v10.2 목록에서 쪽을 지우고 바로 Ctrl+Z
    if (V.body && !V.vw && Zine.key(ev, typing)) return;   // v9.11 편집 — Ctrl+Z · Delete · Esc(고른 것 풀기) · v10 편집을 켜지 않아도 방금 넣은 것은 Ctrl+Z로
    if (ev.key === 'Escape' && document.body.classList.contains('vb-dragging')) { ev.preventDefault(); ev.stopPropagation(); return; }   // 끄는 동안 책이 닫히거나 편집이 꺼지지 않게(v10.2)
    if (ev.key === 'Escape') { if (ev.isComposing || ev.keyCode === 229) return; ev.preventDefault(); ev.stopPropagation(); if (typing) { t.blur(); $('.dx', V.root).focus({ preventScroll: true }); } else if (V.zm) zMode(false); else close(); return; }
    if (typing) {
      if (ev.key !== 'Enter' || ev.isComposing || ev.keyCode === 229) return;
      if (t.matches('.dx-h1, .bk-kick, .dx-t, .bk-name, .cn, .nm, .bk-tr input, .bk-ck .t')) { ev.preventDefault(); if (t.matches('.bk-ck .t')) { const n = $('.bk-cknew', t.closest('.bk-fd')); if (n) n.focus(); } else if (t.matches('.bk-tr .k')) $('.v', t.parentElement).focus(); else { const pg = t.closest('.dx-pg'), side = pg && t.matches('.dx-h1, .dx-t') ? sideOf(pg) : '', w = side && isBlank(side, ownerIn(side) || {}); t.blur(); const h = side && pgIn(side) ? $('.zb-th .th-ed', pgIn(side)) : null; if (h) Thread.focus(h); else if (w) Zine.write(side); } }
      else if (t.matches('.bk-cknew')) { ev.preventDefault(); ckAdd(t); }
      return;
    }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return; if ((ev.key === 'Enter' || ev.key === ' ') && t && t.matches && t.matches('[role="button"][data-pset], [role="button"][data-cp]')) { ev.preventDefault(); t.click(); return; } if (V.pz) return;
    if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') { ev.preventDefault(); turn(1); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); turn(-1); }
  }
  function onPaste(ev) {
    if (!V || !V.root.isConnected || document.querySelector('body > .menu, .vb-lb') || $$('.backdrop').some(b => b !== V.root)) return;
    const cd = ev.clipboardData, fs = [...((cd && cd.files) || [])].filter(f => /^image\//.test(f.type || '')), t = ev.target, typing = !!(t && t.matches && t.matches('input, textarea, [contenteditable]'));
    if (fs.length && t && t.closest && t.closest('.th-ed')) { ev.preventDefault(); ev.stopImmediatePropagation(); Thread.paste(ev, fs); return; }   // v11 타래에 붙여넣은 그림은 그 토막 아래에
    if ((!V.vw || dt()) && Zine.pasteHere(fs, cd ? cd.getData('text/plain') : '', typing)) { ev.preventDefault(); ev.stopImmediatePropagation(); return; }   // v10 우클릭 › 붙여넣기를 브라우저가 막았을 때 — 이어서 누른 Ctrl+V가 그 자리에
    if (!fs.length) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); if (V.zm && Zine.sel) { Zine.putImage(fs[0]); return; }   // v9.11 편집 중 조각을 고른 채 붙여넣으면 그 자리에 그림 조각
    { const c = V.vw && !dt() ? {} : cur(), side = drOn() || (V.side === 'R' && !V.vw) ? 'R' : 'L', o = side === 'L' ? c.e : c.it; if (o && isNew(o) && !(side === 'R' && (isBlank('R', o) || (o.fr.p === 'plate' && !o.im)))) { Zine.putFiles(side, fs, null); return; } }   // 새 쪽 — 보고 있던 쪽의 끝에 그림 조각으로
    addPics(fs, null);
  }
  function wire(root) {
    root.addEventListener('pointerdown', ev => { if (ev.target === root) close(); });
    root.addEventListener('click', ev => {
      const t = ev.target; if (!V || !V.body) return; const q = s => t.closest(s);
      { const x = q('[data-tg]'); if (x) { toggle(x.dataset.tg); return; } } if (V.vw === 'toc' && Toc.click(ev)) return;
      { const x = q('[data-sum]'); if (x) { sumFlip(x.dataset.sum); return; } }
      if (V.vw !== 'toc' && BView.click(ev)) return;   // v9.15 모아 보는 쪽 · 의뢰서의 네 칸
      if (Leaf.click(ev)) return; if (q('.dx-x')) { close(); return; }
      if (q('.bk-add') || q('.bk-add2')) { addEnt(); return; }
      if (q('.bk-fillsmp')) { fillSample(); return; }
      { const x = q('[data-pset]'); if (x) { const id = x.dataset.pset, d = Preset.data(id); if (d && putShape(x.closest('.bk-start').dataset.side, d, { say: `‘${Preset.info(id).n}’ 모양을 가져왔어요` })) Preset.used(id); return; } } { const x = q('[data-cp]'); if (x) { const side = x.closest('.bk-start').dataset.side, s = srcOf(side, cur()), all = x.dataset.cp === 'all'; if (s) putShape(side, srcCopy(side, s), { text: all, src: side === 'L' ? s.e : null, say: `앞 쪽을 복제했어요 — ${all ? '글까지' : '모양만'}. 이제 서로 상관없는 쪽이에요` }); return; } }
      if (q('[data-pbox]')) { box(q('.bk-start') ? q('.bk-start').dataset.side : ''); return; } if (q('.bk-zsave')) { box(V.side || 'L', true); return; }
      if (V.vw && q('.bk-zed')) { const c = cur(), e = c.e || pagesOf(c.T, c.O)[0] || c.O[0]; if (!e) { U.toast(`${c.T.ent}${eulOf(c.T.ent)} 하나 쓴 뒤에 켤 수 있어요`, 2800); return; } goEnt(e.id, null); }   // 편집은 펼친 쪽에서 — 고른 것을 펼쳐서 켬
      { const x = q('.bk-zdel'); if (x) { const c = cur(), r = x.getBoundingClientRect(); U.menu([{ header: one((c.e || {}).h) || `이름 없는 ${c.T.ent}` }, ...tearItems(c.T, c.e, c.it)], r.left, r.bottom + 4).then(v => { if (v && V) ctxAct('L', v); }); return; } }
      if (q('.bk-zend')) { zMode(false); return; } if (q('.bk-zed')) { zMode(!V.zm); return; }
      if (q('.bk-zadd')) { Zine.palette(); return; } if (q('.bk-zstk')) { Zine.stick(); return; } if (q('.bk-zpaper')) { Zine.paper(); return; } if (q('.bk-zundo')) { ZH.undo(); return; }
      if (q('.bk-star')) { commit(); V.star = !V.star; paintAll(); return; }
      if (q('.bk-rand')) { rand(); return; }
      { const b = q('.bk-find'); if (b) { findMenu(b); return; } }
      if (q('.dx-prev')) { turn(-1); return; } if (q('.dx-next')) { turn(1); return; }
      { const tb = q('.dx-tabs button'); if (tb) { if (tb.dataset.vw) { goView(tb.dataset.vw, true); return; } const c = cur(); let e = null; if (tb.dataset.c) e = c.O.find(x => one(x.h) && choOf(x.h) === tb.dataset.c); else { e = c.O.find(x => stOf(x) === tb.dataset.st); if (e && tocFirst()) { Toc.open(tb.dataset.st, { from: '' }); return; } } if (e) goEnt(e.id, null); return; } }
      { const li = q('.dx-ol [data-i], .bk-strip [data-i]'); if (li) { const c = cur(); if (c.e && c.e.its[+li.dataset.i]) if (dt()) leafD(c.e, +li.dataset.i); else goEnt(c.e.id, c.e.its[+li.dataset.i].id); return; } }
      if (q('.bk-addit') || q('.bk-addit2')) { if (dt()) { BH.growD(); return; } addIt(); const tt = $('.dx-pg.r .dx-t', V.root); if (tt) tt.focus(); return; }
      if (q('.bk-est')) { const c = cur(); if (c.e) { commit(); if (c.e.st) delete c.e.st; else c.e.st = 1; touch(); paintAll(); } return; }
      { const b = q('.bk-emore'); if (b) { entMenu(b); return; } } { const b = q('.bk-itmore'); if (b) { itMenu(b); return; } }
      { const sb = q('.bk-st button'); if (sb) { const c = cur(); if (c.e) setSt(c.e.id, sb.dataset.s); return; } }
      { const cv = q('[data-cv]'); if (cv) { const c = cur(); if (V.zm && c.e && c.e.c && cv.closest('.zb')) return;   /* v9.11 편집 중에는 틀의 그림을 눌러도 메뉴 · 크게 보기 없이 그 조각이 골라짐(zine.js) */ if (c.e && c.e.c && !c.e.c.g) viewPic(c.e.c, one(c.e.h)); else if (c.e && c.e.c) picMenu(cv, 'cover'); else pickFiles(false).then(fs => { if (fs.length) addPics(fs, 'cover'); }); return; } }
      if (q('[data-slot]')) { pickFiles(true).then(fs => { if (fs.length) addPics(fs, null); }); return; }
      { const pl = q('[data-plate]'); if (pl) { const c = cur(); if (V.zm && c.it && c.it.im && !c.it.im.g && pl.closest('.zb')) return; if (c.it && c.it.im && !c.it.im.g) viewPic(c.it.im, one(c.it.t), c.it); else if (c.it) pickFiles(false).then(fs => { if (fs.length) addPics(fs, 'item'); }); return; } }   // 담아 온 장의 그림은 작은 그림이라 — 묶음의 그 장(원본)으로(사전과 같은 길)
      { const pb = q('[data-pic]'); if (pb) { picMenu(pb, 'item'); return; } }
      if (q('[data-go]')) { goSrc(); return; }
      if (q('.bk-itst')) { const c = cur(); if (c.it) { commit(); if (c.it.st) delete c.it.st; else c.it.st = 1; touch(); paintAll(); } return; }
      if (q('.bk-tradd')) { const box = q('.bk-fd'); $('.bk-tb', box).insertAdjacentHTML('beforeend', tbRow('', '')); const k = $('.bk-tb .bk-tr:last-child .k', box); if (k) k.focus(); fadeY(box.closest('.dx-pg')); return; }
      { const x = q('.bk-tr .x'); if (x) { const box = q('.bk-fd'); x.closest('.bk-tr').remove(); commit(); fadeY(box.closest('.dx-pg')); return; } }
      { const cb = q('.bk-ck .b'); if (cb) { const li = cb.closest('li'), on = !li.classList.contains('on'); li.classList.toggle('on', on); cb.setAttribute('aria-checked', String(on)); ckCount(q('.bk-fd')); commit(); return; } }
      { const x = q('.bk-ck .x'); if (x) { const box = q('.bk-fd'); x.closest('li').remove(); ckCount(box); commit(); return; } }
    });
    root.addEventListener('pointerdown', ev => { const p = ev.target.closest && ev.target.closest('.dx-pg'); if (V && p) V.side = sideOf(p) || 'L'; }, true);   // 보고 있는 쪽 — 프리셋 · 붙여넣기가 어느 쪽인지
    root.addEventListener('focusin', ev => { const t = ev.target; if (!t.matches) return; if (t.matches('.dx-h1')) t._was = t.textContent; if (V && V.body && !V.busy && !V.mk && t.matches('input, textarea, [contenteditable]') && sideOf(t.closest('.dx-pg'))) auto(cur().e); });   // 칸 하나에 다녀온 것이 되돌리기 한 걸음(타래 안에서 줄을 옮겨 다니는 동안은 V.mk가 있음 — 다녀온 것 전체가 하나)
    root.addEventListener('input', ev => { const t = ev.target; if (t.tagName === 'TEXTAREA') grow(t); const pg = t.closest && t.closest('.dx-pg'); if (pg) { fadeY(pg); if (!V || !V.vw || sideOf(pg)) { later(); if (dt() && t.matches('.dx-h1')) BView.mirror(cur().e, one(t.textContent)); } } });
    root.addEventListener('focusout', ev => {
      const t = ev.target; if (!V || !V.body || V.busy || !t.matches) return;
      if (t.matches('.bk-name')) { const w = S.items[V.wid], nv = one(t.textContent).slice(0, 80); if (!w) return; if (!nv) { t.textContent = w.name || tplOf(w).n; return; } if (nv !== (w.name || '')) { tx('책 이름', put => put('items', V.wid, Object.assign({}, S.items[V.wid], { name: nv })), { quiet: true }); $$('.dx-pg.l .dx-rh span', V.root).forEach(x => { x.textContent = nv; }); } return; }
      if (t.matches('.cn')) { titleDone(t); return; } if (t.matches('.nm')) { nameDone(t); return; }
      if (!t.closest('.dx-pg') || !sideOf(t.closest('.dx-pg'))) return;
      if (t.matches('.bk-cknew')) ckAdd(t); let ch = commit();
      if (t.matches('.dx-h1') && t._was != null && t._was !== t.textContent) { const c = cur(); if (c.T.ix === 'state' && c.e && BView.reread(c.e, 0, c.T)) { ch = true; t.textContent = c.e.h; const x = $('.bv-stw', pgIn('L')); if (x) x.outerHTML = BView.strip(c.e); touch(); } t._was = t.textContent; }   // v9.16 퀘스트 이름에 쓴 ‘#태그 · 금요일까지’도 알아들음(예정의 줄과 같게)
      if (dt()) { if (ch) { BView.mirror(cur().e); paintBar(); } return; }
      if (ch && t.matches('.dx-h1, .bk-kick')) BView.calm(() => { if (V.vw) return; const c = cur(), n = c.e ? c.e.its.length : 0; paintTabs(c); paintTurn(c); $$('.dx-pg.r .dx-rh > span', V.root).forEach(x => { if (c.e && c.it) x.textContent = `${one(c.e.h) || c.T.ent}${n > 1 ? ` ${c.ii + 1} / ${n}` : ''}`; }); const i = $('.dx-pg.l .dx-rh i', V.root); if (i && c.e && c.T.ix !== 'state') i.textContent = rhOf(c); });   // 갈래를 고치면 그 그룹으로(v12) · 이름을 쓰다가 바로 탭이나 번호를 누르는 중이면 눌림이 끝난 뒤에(v12.0.1)
      if (ch && t.matches('.dx-t')) { const c = cur(), b = $(`.dx-pg.l [data-i="${c.ii}"] span`, V.root); if (b && c.it && b.firstChild && b.firstChild.nodeType === 3) b.firstChild.nodeValue = itLine(c.it) + ' '; }
    });
    $$('.dx-pg', root).forEach(p => p.addEventListener('scroll', () => fadeY(p), { passive: true }));
    // 그림 끌어 놓기 — 얼굴 · 배너 위면 그 자리에, 그림 칸 위면 그 장의 그림으로, 그 밖은 새 장으로
    const hasFiles = ev => !!ev.dataTransfer && [...(ev.dataTransfer.types || [])].includes('Files'); let dn = 0;
    root.addEventListener('dragenter', ev => { if (!hasFiles(ev)) return; ev.preventDefault(); dn++; $('.dx', root).classList.add('bk-over'); });
    root.addEventListener('dragover', ev => { if (!hasFiles(ev)) return; ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; });
    root.addEventListener('dragleave', ev => { if (!hasFiles(ev)) return; dn = Math.max(0, dn - 1); if (!dn) $('.dx', root).classList.remove('bk-over'); });
    root.addEventListener('drop', ev => { if (!hasFiles(ev)) return; ev.preventDefault(); ev.stopPropagation(); dn = 0; $('.dx', root).classList.remove('bk-over'); if (!V || !V.body) return; const t = ev.target, fs = [...ev.dataTransfer.files]; if (V.zm && Zine.sel && fs[0] && /^image\//.test(fs[0].type || '')) { Zine.putImage(fs[0]); return; } { const pg = t.closest && t.closest('.dx-pg'), side = pg ? sideOf(pg) : '', o = side ? ownerIn(side) : null; if (o && isNew(o) && !t.closest('[data-cv], [data-plate], [data-slot]')) { const sl = t.closest('.zb-slot'), zb = sl && sl.closest('.zb'); Zine.putFiles(side, fs, { x: ev.clientX, y: ev.clientY, slot: zb ? zb.dataset.zid : '' }); return; } } addPics(fs, t.closest && t.closest('[data-cv]') ? 'cover' : t.closest && t.closest('[data-plate], [data-slot]:not(.big)') ? 'item' : null); });
    { const tb = $('.dx-tabs', root), at = t => (t.closest ? t.closest('.dx-tabs button:not([data-vw="list"], [data-gadd])') : null); tb.addEventListener('scroll', () => fadeT(), { passive: true }); tb.addEventListener('contextmenu', ev => { const x = at(ev.target); if (!x) return; ev.preventDefault(); ev.stopPropagation(); tabMenu(x, ev.clientX, ev.clientY); }); U.longPress(tb, ev => { const x = at(ev.target); if (x) tabMenu(x, ev.clientX, ev.clientY); return !!x; }); }
    Thread.wire(root, ZH.th); Fmt.wire(root); Zine.wire(root, ZH); BView.wire(root, BH); Toc.wire(root, BH); Leaf.wire(root, BH); Zine.ctx(root);   // 쪽의 우클릭은 맨 나중에 — 태그와 줄의 우클릭 메뉴가 먼저
  }
  const frame = () => el(`<div class="backdrop dx-bd bk-bd"><div class="dx bk bkz" role="dialog" tabindex="-1">
      <header class="dx-bar"><b class="dx-ti bk-name" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="책 이름 — 누르면 바로 고쳐요" title="누르면 이름을 바로 고쳐요"></b><span class="dx-sub"></span><span class="dx-sp"></span>
        <button type="button" class="ibtn primary bk-add">${ic('plus')}<span></span></button>
        <button type="button" class="ibtn bk-find" title="찾기 — 이름으로 바로">${ic('search')}<span>찾기</span></button>
        <button type="button" class="ibtn bk-rand" title="아무 데나 펴기">${ic('swap')}<span>아무 데나 펴기</span></button>
        <button type="button" class="ibtn bk-star" aria-pressed="false" title="별표한 것만">${ic('star')}<span>별표한 것만</span></button>
        <button type="button" class="ibtn bk-zed" aria-pressed="false" title="편집 — 이 쪽의 것을 넣고 · 옮기고 · 꾸며요(여러 개를 한 번에도)">${ic('edit')}<span>편집</span></button>
        <button type="button" class="ibtn bk-psb" data-pbox title="프리셋 보관함 — 저장해 둔 쪽의 모양을 지금 쪽에">${ic('tools')}<span>프리셋</span></button>
        <button type="button" class="ibtn dx-x" aria-label="닫기" title="닫기 (Esc)">${ic('x')}</button></header>
      <div class="bk-edbar bk-zbar" hidden>${ic('edit')}<button type="button" class="ibtn bk-zadd" title="조각 넣기 — 글 · 그림 · 꾸밈 · 쓸모">${ic('plus')}<span>넣기</span></button><button type="button" class="ibtn bk-zstk" title="스티커 서랍 — 구분선 · 도장 · 스티커 · 스티커 제작">${ic('star')}<span>스티커</span></button><button type="button" class="ibtn bk-zpaper" title="쪽 꾸미기 — 종이 색 · 글자 색(이 책의 모든 쪽에)">${ic('paper')}<span>쪽 꾸미기</span></button><button type="button" class="ibtn bk-zundo" title="되돌리기 (Ctrl+Z)">${ic('restore')}<span>되돌리기</span></button><span class="sp"></span><button type="button" class="ibtn bk-zdel" title="쪽 지우기 — 왼쪽만 · 오른쪽만 · 두 쪽 다">${ic('trash')}<span>쪽 지우기</span></button><button type="button" class="ibtn bk-zsave" title="지금 쪽의 모양을 프리셋으로 — 어느 책에서나 꺼내 써요">${ic('layers')}<span>프리셋으로 저장</span></button><button type="button" class="ibtn primary bk-zend" title="편집 완료">${ic('check')}<span>완료</span></button></div>
      <div class="dx-book"><section class="dx-pg l" aria-label="왼쪽 쪽"></section><section class="dx-pg r" aria-label="오른쪽 쪽"></section><nav class="dx-tabs" aria-label="색인"></nav></div>
      <footer class="dx-turn"><span class="bk-tg" role="tablist" aria-label="목차 · 상세"><button type="button" role="tab" data-tg="toc" title="목차 — 이 목록의 장들을 한눈에">목차</button><button type="button" role="tab" data-tg="pg" title="상세 — 하나씩 펴서">상세</button></span><button type="button" class="dx-prev" aria-label="앞으로 넘기기" title="앞 (←)">${ic('back')}</button><i class="dx-pos"></i><button type="button" class="dx-next" aria-label="다음으로 넘기기" title="다음 (→ · 스페이스)">${ic('fwd')}</button><div class="tc-fl" role="tablist" aria-label="목차의 장"></div></footer>
    </div></div>`);
  const view0 = (root, wid, o) => ({ root, wid, body: null, eid: o.ent || null, iid: o.it || null, star: !!o.star, t: 0, zm: false, hist: [], redo: [], seen: new Map(), pend: '', zp: { L: {}, R: {} }, zskip: [], zc: null, mk: null, zkeep: false, vw: '', draft: '', rt: '', gap: 0, side: 'L', from: null, pz: null, sc: '', tp: 0, tb: '' });   // rt = 모아 보는 쪽의 오른쪽('' 끌림 · 무엇부터 판 | 'pg' 고른 표제의 첫 쪽) · sc · tp · tb = 목차(toc.js — 어느 목록의 · 몇째 장 · [상세]를 누르면 돌아갈 곳) · gap = 맨 끝의 빈칸(bview.js) · side = 보고 있는 쪽 · from = 새 쪽을 더하기 전에 보던 쪽 · pz = 프리셋의 모양을 고치는 중
  async function open(wid, o = {}) {
    const w = S.items[wid]; if (!isBook(w)) return; if (V) close();
    if (!o.restore) { BK = null; hidePill(); }
    const root = frame(); document.body.appendChild(root);
    V = view0(root, wid, o);
    wire(root); document.addEventListener('keydown', onKey, true); document.addEventListener('paste', onPaste, true);
    $('.dx', root).focus({ preventScroll: true });
    await renew(wid); const b = await load(wid); if (!V || V.wid !== wid || V.root !== root) return; V.body = b;
    { const T = tplB(b), en = o.ent ? b.ents.find(x => x.id === o.ent) : null; if (!o.add) V.vw = views(T).includes(o.view) && (b.ents.length || o.view === 'plan') ? o.view : en ? (planOn(T) && stOf(en) === 'plan' && !o.it && !o.restore ? 'plan' : '') : home(b); if (!o.add && !V.vw && !en) { const p = pagesOf(T, order(b, V.star))[0]; if (p) V.eid = p.id; } }   // v9.17 그냥 펴면 첫 쪽(적어만 둔 것은 건너뜀) · view로 목록이나 쏟아 적는 쪽부터
    if (o.add) addEnt(); else paintAll(); syncGp(wid); const en0 = o.ent;
    if (V.vw === 'list' && en0) { const x = $('.dx-pg.l .bv-row.sel', root); if (x) x.scrollIntoView({ block: 'center' }); }
    if (V.vw === 'plan') { if (o.focus || !b.ents.length) BView.focusNew(); else if (V.eid) { const x = $(`.bv-ln[data-e="${CSS.escape(V.eid)}"]`, root); if (x) x.scrollIntoView({ block: 'center' }); } }
  }
  const sigD = d => JSON.stringify(Object.assign({}, d.o, { z: d.o.z.map(x => Object.assign({}, x, x.t === '@' || x.t === 'f' ? {} : { id: '', st: (x.st || []).map(s => Object.assign({}, s, { id: '' })) })) }));   // 달라졌나 — 조각의 새 번호는 빼고
  // 프리셋의 모양 고치기 — 그 프리셋의 쪽 하나만 책 창에 펴고 [편집]을 켠 채로. 고친 것은 닫을 때 저절로 저장(되돌리기) · at = 돌아갈 책 자리
  function openShape(id, at) {
    const d = Preset.data(id), q = Preset.info(id), tpl = (S.items[at.wid] || {}).tpl; if (!d) return; if (V) close(); const wid = '~preset', n = jc(d), e = d.s === 'L' ? Object.assign({ f: {} }, n.o, { id: 'pz', its: [] }) : Object.assign({ id: 'pz', h: '', f: {} }, blank('L'), { its: [Object.assign({ f: {} }, n.o, { id: 'pzi' })] });
    const b = norm({ tpl, ents: [e] }, tpl), src = cache.get(at.wid); if (src) lookTo(src, b); cache.set(wid, b); seenAt.set(wid, Date.now());
    const root = frame(); document.body.appendChild(root); V = view0(root, wid, {}); V.body = b; V.pz = { id, s: d.s, n: q.n, at, was: '' }; V.side = d.s; { const c = cur(); V.pz.was = sigD(copyOf(d.s, d.s === 'L' ? c.e : c.it, c)); } V.zm = true; wire(root); document.addEventListener('keydown', onKey, true); document.addEventListener('paste', onPaste, true);
    $('.bk-zend span', root).textContent = '다 고쳤어요'; $('.dx', root).focus({ preventScroll: true }); paintAll();
  }
  const letGo = () => { const a = document.activeElement; if (V && a && a.matches && a.matches('.cn, .nm, .bk-name') && V.root.contains(a)) a.blur(); };   // 쓰던 이름이 있으면 닫기 전에 받음(바탕을 눌러 닫을 때는 칸이 먼저 닫히지 않음)
  function close() {
    if (!V) return; letGo(); Zine.clear(); BView.tagClose(); When.closePicker(); const v = V; let pz = null;
    if (v.body) { commit(); BView.leave(); if (v.pz) { const c = cur(), o = v.pz.s === 'L' ? c.e : c.it, d = o ? copyOf(v.pz.s, o, c) : null; if (d && sigD(d) !== v.pz.was) pz = d; } else flush(v.wid); }
    document.removeEventListener('keydown', onKey, true); document.removeEventListener('paste', onPaste, true); v.root.remove(); V = null;
    if (v.pz) { forget(v.wid); clearTimeout(saveT.get(v.wid)); saveT.delete(v.wid); if (pz) Preset.put(v.pz.id, pz); if (S.items[v.pz.at.wid]) open(v.pz.at.wid, v.pz.at).then(() => box(v.pz.s)); }
  }
  window.addEventListener('pagehide', () => { if (V && V.body && !V.pz) { letGo(); commit(); BView.leave(); flush(V.wid); } });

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
      const t = await pickTpl({ title: `책에 담기 — 어떤 책으로 만들까요`, text: `고른 ${fmt(list.length)}장을 담을 새 책을 ‘${zn || '지금'}’ 구역에 놓아요. 인풋을 엮기에는 잡지 · 사전이, 인물별로 모으기에는 인물 잡지가 맞아요.` }); if (!t || !t.tpl) return null;
      where = await whereMenu(TPL[t.tpl], `새 ${TPL[t.tpl].n} 책`, [], list.length, Math.max(8, innerWidth / 2 - 130), innerHeight / 2 - 120); if (!where) return null;   // 여러 장이면 어떻게 나눌지 먼저 묻고 만든다 — 그만두면 빈 책이 남지 않게
      wid = create(zid, t.tpl, { open: false, ents: [] }); if (!wid) return null;
    }
    const b = await load(wid), w = S.items[wid]; if (!b || !w) return null; const T = tplB(b);
    if (!where) where = 'each';
    const now = Date.now(), mk = x => { const it = { id: U.uid(), t: one(x.t).slice(0, 160), f: {}, at: now }; if (x.y) it.f.body = tail(x.y); if (x.u) it.f.use = tail(x.u); if (x.im) it.im = x.im; if (x.src) it.src = x.src; if (CFG.old) return it; const F = TPL[b.tpl].R.filter(d => it.f[d.id]).map(d => jc(b.R.find(q => q.id === d.id) || d)), D = F.map(d => ({ id: 'f:' + d.id, t: 'f', f: d.id })); if (D.length === 2) D.forEach(q => { q.w = 'half'; }); if (it.f.use && !F.some(d => d.id === 'use')) { D.push({ id: Zine.uid(), t: 'side', lb: '곁글', html: htm(it.f.use) }); delete it.f.use; } it.fr = { F, p: 'plate', n: 1 }; it.z = [Pt('plate'), Pt('t'), ...D]; return it; };
    const its = list.map(mk), added = []; let first = null;
    if (where === 'each') its.forEach((it, i) => { const e = Object.assign({ id: U.uid(), h: T.ix === 'abc' ? '' : (it.t || '').slice(0, 40), f: {}, its: [it], at: now }, blank('L', T)); b.ents.push(e); added.push({ e: e.id }); if (!i) first = [e.id, it.id]; });
    else { let e = where.startsWith('e:') ? b.ents.find(x => x.id === where.slice(2)) : null; if (!e) { e = Object.assign({ id: U.uid(), h: '', f: {}, its: [], at: now }, blank('L', T)); b.ents.push(e); added.push({ e: e.id }); } else its.forEach(it => added.push({ e: e.id, i: it.id })); e.its.push(...its); e.at = now; if (e.s === 'plan' && (TPL[b.tpl] || {}).grow) delete e.s; first = [e.id, its[0].id]; }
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
  const G = { night: ['#1F2A44', '#93A4C4', 165], snow: ['#C9D3DF', '#F3F1EA', 170], glove: ['#5B4B3A', '#D8C3A5', 150], lamp: ['#B8793A', '#F0DDB8', 140], green: ['#BFD8C4', '#EDE7CB', 180], rose: ['#8E3B46', '#E9C7C2', 150], ink: ['#2B2A28', '#8D877C', 180] };
  const E = (h, k, f, its, x) => Object.assign({ id: U.uid(), h, k, f: tf(f), its: (its || []).map(i => Object.assign({ id: U.uid(), f: {}, at: Date.now() }, i)), at: Date.now() }, x || {});
  const CK = (t, d) => ({ id: U.uid(), t, d: d ? 1 : 0 });
  const SAMPLE = {
    dict: () => [
      E('손끝', '몸짓', { mean: '닿기 직전의 한 박자. 닿은 순간보다 닿으려는 순간이 길게 남는다.', more: '손이 주어가 되면 얼굴 묘사를 뺄 수 있다.\n장갑 · 찻잔 · 우산처럼 물건이 건너갈 때 같이 쓴다.' }, [
        { t: '장갑을 건네는 손만 크게 잡는다', im: { g: G.glove, a: 'glove' }, f: { body: '얼굴을 보여 주지 않으니 독자가 표정을 채운다.\n다음 칸에서 바로 돌아서는 것까지가 한 호흡.', use: '카일이 장갑을 벗어 주는 장면 — 대사는 “먼저 가지.” 한 줄만.' } },
        { t: '찻잔을 받는 손이 한 번 미끄러진다', im: { g: G.lamp, a: 'lunch' }, f: { body: '실수 하나가 긴장을 대신 말해 준다. 사과하는 쪽이 누구인지가 관계다.', use: '세라가 처음 저택에 온 날의 응접실.' } }], { st: 1 }),
      E('호칭', '말', { mean: '부르는 이름이 바뀌는 날이 관계가 바뀌는 날.', more: '직함 → 성 → 이름 → 둘만의 호칭. 한 칸 올라갈 때마다 사건이 하나 있어야 한다.' }, [
        { t: '화가 났을 때 처음으로 이름이 나온다', im: { g: G.rose, a: 'letter' }, f: { body: '이름 한 번이 고백보다 세다. 부른 쪽이 먼저 놀란다.', use: '3화 끝 — 문을 닫기 직전에.' } }]),
      E('우산', '물건', { mean: '하나를 둘이 쓰면 거리가 정해진다. 젖는 어깨가 마음의 크기.' }, [
        { t: '어깨가 젖는 쪽은 말이 없다', im: { g: G.night, a: 'rain' }, f: { body: '기울인 것을 들키지 않으려는 쪽이 더 많이 젖는다.', use: '첫 비 오는 날 — 눈으로 바꿔도 된다.' } }])
    ],
    people: () => [
      E('카일', '남주', { mean: '북부 대공. 말수가 적고, 화가 나면 존댓말이 사라진다.', prof: [['나이', '스물일곱'], ['하는 일', '북부 대공'], ['겉모습', '검은 외투 · 늘 장갑'], ['말버릇', '“먼저 가지.”'], ['손버릇', '장갑 끝을 당긴다']], say: '먼저 가지.', gap: '차갑다는 말을 듣지만 손이 먼저 움직이는 사람.\n추위를 타서, 장갑을 벗어 주는 일이 가볍지 않다.' }, [
        { t: '장갑을 벗어 준다', im: { g: G.glove, a: 'glove' }, f: { body: '말 대신 물건이 건너간다. 얼굴은 보여 주지 않는다.', use: '세라는 뜻을 한 박자 늦게 안다.' } },
        { t: '화가 나자 처음으로 이름을 부른다', im: { g: G.rose, a: 'letter' }, f: { body: '직함이 떨어져 나간 자리에 이름이 남는다.', use: '불린 쪽이 화를 잊는다.' } }], { st: 1, c: { g: ['#2E3E50', '#8FA0AF', 170], a: 'man' } }),
      E('세라', '여주', { mean: '온실의 주인. 웃을 때 눈이 먼저 웃는다.', prof: [['나이', '스물넷'], ['하는 일', '온실 관리인'], ['겉모습', '흙 묻은 앞치마'], ['말버릇', '“괜찮아요, 금방 돼요.”'], ['손버릇', '소매를 걷는다']], say: '괜찮아요, 금방 돼요.', gap: '뭐든 혼자 해내는 것처럼 보이지만, 부탁하는 법을 모를 뿐이다.' }, [
        { t: '받은 장갑을 돌려주지 않는다', im: { g: G.green, a: 'room' }, f: { body: '돌려줄 날을 미루는 것으로 마음을 말한다.', use: '카일은 다음 날 장갑 없이 온다.' } }], { tg: ['온실'], c: { g: ['#7FA08A', '#DCE6D2', 170], a: 'woman' } }),
      E('테오', '조연', { mean: '저택의 집사. 편지를 늘 하루 늦게 전한다.', prof: [['나이', '쉰둘'], ['하는 일', '저택의 집사'], ['겉모습', '빗질한 은발'], ['말버릇', '“늦었습니다만.”'], ['손버릇', '서랍을 두 번 닫는다']], say: '늦었습니다만.', gap: '무심해 보이지만 두 사람을 가장 먼저 알아챈 사람.' }, [], { c: { g: ['#4A4E57', '#B7B3A8', 170], a: 'elder' } }),
      E('헬렌', '조연', { mean: '세라의 언니. 동생 일이라면 먼저 화를 낸다.', prof: [['나이', '스물여덟'], ['하는 일', '양장점 주인'], ['겉모습', '핀을 꽂은 소매'], ['말버릇', '“그래서, 누가 그랬는데?”'], ['손버릇', '줄자를 목에 건다']], say: '그래서, 누가 그랬는데?' }, [], { c: { g: ['#B98A7C', '#F0DDD0', 170], a: 'sister' } })
    ],
    mag: () => [
      E('말하지 않는 고백은 왜 더 크게 들리나', '만화', { mean: '이번 달에 모은 장면에는 공통점이 있었다. 고백하는 사람이 아무도 ‘좋아한다’고 말하지 않는다.', body2: '손이 먼저 나가고, 얼굴은 화면 밖에 있다. 독자는 표정을 보지 못한 채로 그 손의 뜻을 스스로 정한다. 스스로 정한 뜻은 작가가 써 준 뜻보다 오래 남는다.\n\n닿는 칸이 없다는 것도 같았다. 닿기 직전에서 끊고, 다음 쪽은 이미 빈 손이다. 가장 중요한 순간을 비워 두면 독자가 그 칸을 그린다.\n\n그래서 다음 원고에서는 고백 대사를 먼저 지워 보기로 했다. 물건 하나가 건너가는 것만으로 같은 말을 할 수 있는지.', say: '닿는 칸은 없다. 닿기 직전에서 끊고, 다음 쪽은 이미 빈 손이다.' }, [
        { t: '얼굴 없는 고백', im: { g: G.glove, a: 'glove' }, f: { body: '손만 크게. 효과음은 ‘슥’ 한 글자.', use: '내 3화 — 고백 대사를 지우고 장갑으로.' } },
        { t: '돌아서는 등', im: { g: G.night, a: 'rain' }, f: { body: '받는 쪽이 뜻을 알기 전에 장면이 끝난다.', use: '화 끝을 등으로 닫는다.' } }]),
      E('싸운 다음 날의 도시락', '드라마', { mean: '화해의 말 없이 화해가 끝나는 장면들.', body2: '사과는 말로 하면 한 번이지만, 버릇으로 하면 매일이다. 싸운 다음 날에도 도시락이 두 개인 것 — 그걸 본 쪽이 먼저 웃는다.', say: '사과는 말로 하면 한 번이지만, 버릇으로 하면 매일이다.' }, [
        { t: '두 개의 도시락', im: { g: G.lamp, a: 'lunch' }, f: { body: '놓인 자리가 어제와 같다.', use: '6화 — 세라의 온실 작업대.' } }])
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
        { t: '만약에 — 첫 조항이 ‘서로 손대지 않는다’라면', im: { g: G.glove, a: 'glove' }, f: { body: '장갑을 벗어 주는 것이 첫 위반이 된다. 손은 닿지 않았으니 어긴 것이 아니라고 우긴다.', use: '첫 눈 오는 날, 3화.' } },
        { t: '만약에 — 어긴 것을 상대가 모른 척한다면', im: { g: G.snow }, f: { body: '모른 척하는 쪽도 공범이 된다. 둘 다 계약서를 다시 읽지 않는다.', use: '계약서를 서랍에서 꺼내려다 마는 장면.' } }], { st: 1, s: 'done', im: 3, tg: ['계약결혼'] }),
      E('편지가 늘 한 화 늦게 도착한다', '장치', { mean: '독자가 먼저 알고, 받는 사람이 늦게 안다. 엇갈림이 저절로 생긴다.', snag: '늦는 까닭이 우연이면 세 번은 못 쓴다.' }, [
        { t: '만약에 — 늦는 것이 누군가의 손이라면', im: { g: G.night, a: 'rain' }, f: { body: '편지를 붙들고 있는 사람이 생긴다. 악역이 아니라 겁 많은 아군.', use: '집사가 서랍을 닫는 손.' } }], { im: 2, tg: ['엇갈림'] }),
      P('기억을 잃은 게 아니라 잃은 척하는 쪽', { im: 3, tg: ['거짓말'] }), P('이혼 서류에 도장을 찍은 날부터 남편이 일찍 들어온다', { im: 3 }), P('온실에서만 반말하는 사이', { im: 2, tg: ['비밀'] }), P('잘못 배달된 청첩장 두 장'), P('봄까지만 함께 살기로 했다', { im: 1, tg: ['계약결혼'] }), P('죽은 줄 알았던 약혼자가 조문객으로 온다', { tg: ['엇갈림'] }),
      E('회귀한 사람이 둘이다', '장치', { mean: '서로 상대만 모른다고 믿는다. 같은 배려가 두 번 겹친다.', snag: '들킬 때까지 끌고 갈 사건이 아직 없다.' }, [], { s: 'hold', im: 1 })
    ]; },
    free: () => [
      E('쪽마다 마음대로 짜요', '쓰는 법', { mean: '쪽마다 모양이 따로예요. 한 쪽을 고쳐도 다른 쪽은 그대로예요.', more: '빈 곳을 우클릭하면 그 자리에 글 · 그림 · 표를 하나씩 놓아요.\n마음에 든 쪽은 프리셋으로 저장해 두고 다른 쪽에서 꺼내 써요.' }, [
        { t: '오른쪽은 그림 한 장과 그 그림에 붙는 글', im: { g: G.snow }, f: { body: '그림은 붙여넣거나(Ctrl+V) 끌어 놓아요. 없어도 돼요.', use: '곁글은 옆 선이 있는 작은 글이에요.' } }]),
      E('목록은 저절로 만들어져요', '쓰는 법', { mean: '제목 · 갈래 · 한 줄이 그대로 목록의 한 줄이 돼요.', more: '목록 맨 아래 줄에 쓰고 Enter를 치면 새 쪽이 하나 생겨요.' })
    ]
  };
  function fillSample() { if (!V || !V.body || V.body.ents.length) return; const f = SAMPLE[V.body.tpl]; if (!f) return; V.body.ents = f(); V.eid = null; V.iid = null; V.vw = planOn(tplB(V.body)) ? 'list' : ''; touch(); paintAll(); U.toast('견본 내용을 넣었어요 — 읽어 보고, 지우거나 고쳐서 쓰면 돼요', 4200); }
  // 틀 여섯 가지를 한 번에 — ‘견본 › 책 견본’ 소분류에 여섯 권(위젯마다 sk) · 주소 줄 아래 띠(창 크기 견본과 같은 띠)
  const MARK = 'book', SNAME = { dict: '설렘 사전', people: '겨울 온실 사람들', mag: '이달의 인풋', quest: '연재 준비', idea: '소재 창고', free: '백지 책' };
  let bar = null, shut = null, from = null; const seen = new Set();
  const smpPage = () => Object.values(S.pages).find(p => p && p.sample === MARK) || null;
  const smpZone = p => { const t = p && M.tabsOf(p.id)[0]; return (t && M.zonesOf(t.id)[0]) || null; };
  const smpBooks = () => { const z = smpZone(smpPage()); return z ? Object.values(S.items).filter(w => w && w.zone === z.id && !w.trashed && w.kind === 'book') : []; };
  function smpMake() {
    const had = smpPage(); if (had && ORDER.every(k => smpBooks().some(w => w.sk === k))) return had;
    if (had) smpWipe(true);
    const SP = M.space(), now = Date.now(), pid = uid('p'), tid = uid('t'), zid = uid('z'), cat = M.catsIn(SP).find(c => c.name === '견본') || null;
    tx('책 견본을 놓았어요', put => {
      let cid = cat && cat.id; if (!cid) { cid = uid('c'); put('cats', cid, { name: '견본', space: SP, order: M.nextOrder(M.catsIn(SP)), createdAt: now }); }
      put('pages', pid, { cat: cid, space: SP, name: '책 견본', icon: 'book', order: M.nextOrder(M.pagesOf(cid)), sample: MARK, createdAt: now });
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
    tx(quiet ? null : '책 견본을 치웠어요', (put, del) => { own.forEach(w => del('items', w.id)); zs.forEach(z => del('zones', z.id)); tabs.forEach(t => del('tabs', t.id)); del('pages', p.id); if (lone) del('cats', cat.id); }, { quiet: !!quiet });
    if (here && !quiet) { if (dest) App.goPage(dest); else { UI.page = null; UI.tab = null; saveUI(); } }
    return true;
  }
  function smpPaint() { if (!bar) return; $$('.vb-smp-c', bar).forEach(b => { const o = seen.has(b.dataset.k); b.classList.toggle('ok', o); b.setAttribute('aria-pressed', o ? 'true' : 'false'); }); $('.vb-smp-n', bar).textContent = seen.size ? `${seen.size} / ${ORDER.length} 펼쳐 봄` : `책 ${ORDER.length}가지`; }
  function smpClose() { if (bar) { bar.remove(); bar = null; } }
  function smpShow() {
    smpClose(); const lb = $('#libbar'); if (!lb) return;
    bar = el(`<div class="vb-smp bk-smp" role="region" aria-label="책 견본"><div class="vb-smp-h"><b>책 견본</b><span>눌러서 펼쳐 보세요</span></div>
      <div class="vb-smp-l" role="group" aria-label="펼쳐 볼 책">${ORDER.map(k => `<button type="button" class="vb-smp-c" data-k="${k}" title="${esc(TPL[k].n)} 견본 책 펼치기"><i class="vb-smp-d">${ic('check')}</i><span>${esc(TPL[k].n)}</span></button>`).join('')}</div><i class="vb-smp-n"></i>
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
    U.toast('책 여섯 가지를 견본으로 놓았어요 — 위 띠나 책을 눌러 펼쳐 보세요', 4600);
  }

  return { TPL, ORDER, KINDS, cfg: CFG, isBook, pack, books, load, flush, save: saveSoon, forget, cloneBody, textOf, tplName, usesFile, fill, paint, mini, subText, countText, create, add, pickTpl, open, close, leave, back, backLabel, take, takeShots, sample, sampleSync, smpPage, hydrate, zMode, blank, thumb, setShots, baseShape, fadeY, get view() { return V; }, get bar() { return bar; } };
})();
