/* ============================================================
   editor.js · 블록 편집기 (3단계 3-1 뼈대 + 3-2a 글자 꾸밈 + 3-2b 블록 꾸밈·자동 대치).
   문서 본문 = 블록 나무. 블록: { id, type, runs:[{t, 꾸밈…}], checked?, kids?[], align?, c?, bg?, mk? }
     type: p(글) h1 h2 h3 bullet number check quote hr
     runs: 글자 덩어리. 덩어리마다 꾸밈: b 굵게 · i 기울임 · u 밑줄 · s 취소 · c 글자색 · h 형광 · sz 크기 단계(±1 = 2pt) · f 글꼴 · link 주소 · doc 문서 id
       색 값: '#rrggbb(aa)' 또는 토큰 이름(acc-a, acc-b, acc-c, ink, ink-2, danger)
     블록 꾸밈(3-2b): align 'c'|'r'(없으면 왼쪽) · c 블록 글자색 · bg 바탕색 · mk 불릿·번호·체크·인용선 표시 색. 자식 블록은 색·바탕·표시 색을 물려받는다.
     kids: 들여쓴 자식 블록(Tab).
   글꼴 세 층: ① 앱 설정의 역할 글꼴 → ② 문서 스타일(머리 항목 styles — 템플릿 + 이 문서만, docstyle.js · v0.54, 예전 fmt는 읽을 때 옮김) → ③ 고른 글자의 꾸밈(runs). 새 블록은 ②를 따른다.
   본문은 머리(works/{wid}/items)와 떨어진 works/{wid}/bodies/{docId}에 있고(13조), 열 때만 읽는다.
   옛 본문(HTML 문자열, v1~v3)은 처음 열 때 블록으로 바꿔 저장한다.
   입력 규칙: Enter 새 블록 · Shift+Enter 같은 블록 안 줄 바꿈 · Backspace 맨 앞에서 모양 풀기→내어쓰기→앞 블록과 합치기 ·
     Tab/Shift+Tab 들여쓰기 · ↑↓ 블록 사이 이동 · Alt+↑↓ 블록 옮기기 · 빈 블록에서 / 블록 메뉴 · 마크다운 단축(# ## ### - 1. [] > ---) ·
     글자를 고르면 떠오르는 꾸밈 막대(굵게·기울임·밑줄·취소·글꼴·크기·색·형광·링크·문서 링크·서식 지우기), Ctrl+B/I/U, Ctrl+Shift+X 취소선, Ctrl+K 링크 ·
     블록 앞 손잡이(⋮⋮) → 블록 메뉴(종류·정렬 Ctrl+1/2/3·글자색·바탕·표시 색·복제·위아래·지우기) ·
     자동 대치(설정 › 편집기의 규칙: -- → ― … "" → “ ” 등, 친 직후 Ctrl+Z로 되돌림) ·
     Ctrl+Z/Y 편집기 안 되돌리기. 한글 조합(IME) 중에는 Enter·Backspace를 가로채지 않는다.
   3-3c(v0.14): / 메뉴·@ 문서 찾기는 한글 자모로 거른다(hangul.js) — 조합 중에는 input(isComposing)·compositionupdate에서 화면 글자로 거르고,
     조합 중 Enter는 표시만 해 두었다가 compositionend에서 고른다(enterPending). @는 줄 맨 앞·빈칸 뒤에서만 열린다.
     그림 양옆 손잡이(.ih)로 폭 %, 크게 보기는 원본(누르면 1:1). 굴리는 상자는 scrollBox()로 찾는다(문서 머리를 풀면 .dwrap).
   v0.42(이식 2-0, 작가 10/22 11:12 '하나의 블록만 선택되고 그러면 안됨'): 글에서 끌어 다른 블록까지 가면 블록을 넘어 글자 단위로 고른다(E.xsel).
     블록마다 글 칸이 따로 contenteditable이라 브라우저 고르기는 블록 하나를 못 넘으므로 편집기가 범위를 쥐고 CSS 강조(::highlight(edxsel))로 칠한다.
     실제 커서는 범위 맨 앞(첫 블록)에 접어 둔다 — 치면 그 자리에서 지우고, 첫 블록의 글 칸은 버리지 않고 고쳐 써서 초점이 옮겨 가지 않는다(한글 조합이 그 자리에서 시작).
     꾸밈 막대 · Ctrl+B 등 · 복사 · 잘라내기 · 붙이기 · 지우기 · 바로 치기 · Enter · Tab. 블록째 고르기는 글 밖(여백 · 빈 곳)에서 끌기 · 손잡이 · Shift+↑↓ · Esc로 남김.
   v0.50 한 줄 모드(o.oneLine — 설계서 '편집기 요구 목록': 이름 · 제목처럼 한 줄짜리 칸은 꾸밈 막대 · 글꼴 · 색은 같고 블록 나누기만 꺼짐):
     블록은 늘 글 하나 · 손잡이 · / 메뉴 · 마크다운 단축 · 블록 고르기 · 블록 종류 없음 · Enter = o.onEnter · Esc = o.onEsc(떠 있는 창 · 꾸밈 막대가 먼저) ·
     Shift+Enter는 o.breaks일 때만 칸 안 줄 바꿈 · 붙이기는 글자만(줄 바꿈은 빈칸으로, breaks면 한 줄 바꿈으로) · 저절로 저장하지 않음(바깥을 누르거나 Enter — 칸 쪽이 정함) ·
     자동 대치 · @ 문서 찾기 · Ctrl+Z는 그대로. 처음 글은 o.blocks로 바로(불러오기 없음), 바깥에서 바뀌면 reset(blocks).
   ============================================================ */
const Editor = (() => {
  const { $, $$, el, esc } = U;
  // 블록 종류. 메뉴의 '종류' 줄에는 TYPES만, / 메뉴에는 SLASH 전부
  // v0.54(문서마다 스타일 ①, 작가 10/26 08:48 ‘본문보다 조금 작은 텍스트도 1~3까지 · 스타일 가능하게’ + 견본 ㄷ ‘대사’): 작은 글 1 · 2 · 3(sm1~3) · 대사(dlg) — 글과 같은 글 블록, 모양은 문서 스타일(docstyle.js)의 그 종류
  const TYPES = { p: '글', h1: '제목 1', h2: '제목 2', h3: '제목 3', sm1: '작은 글 1', sm2: '작은 글 2', sm3: '작은 글 3', dlg: '대사', bullet: '불릿 목록', number: '번호 목록', check: '체크 목록', quote: '인용', toggle: '접은글', callout: '콜아웃', code: '코드', hr: '구분선' };
  const ALIAS = { p: ['글', 'text', 'p', '문단'], h1: ['제목', 'h1', '큰제목', 'heading'], h2: ['제목', 'h2', '중제목'], h3: ['제목', 'h3', '작은제목'], sm1: ['작은글', '작은 글', 'sm1', '작1', 'small', '설명', '주석'], sm2: ['작은글', '작은 글', 'sm2', '작2', 'small', '출처', '덧말'], sm3: ['작은글', '작은 글', 'sm3', '작3', 'small', '잔글'], dlg: ['대사', 'dlg', 'dialog', '따옴표', '“'], bullet: ['불릿', 'bullet', '목록', '-', '점'], number: ['번호', 'number', '순서', '1'], check: ['체크', 'check', 'todo', '할일', '[]'], quote: ['인용', 'quote', '>'], toggle: ['접기', '토글', 'toggle', '접는', '접은', '드롭다운', '펼침'], callout: ['콜아웃', 'callout', '강조', '메모', '상자'], code: ['코드', 'code', '모노'], hr: ['구분선', 'hr', '---', '선', 'divider'] };
  // / 메뉴 항목: [키, 이름, 단축 표시, 만들 때 덧붙일 값]
  const SLASH = [['p', '글', ''], ['h1', '제목 1', '#'], ['h2', '제목 2', '##'], ['h3', '제목 3', '###'], ['sm1', '작은 글 1', ''], ['sm2', '작은 글 2', ''], ['sm3', '작은 글 3', ''], ['dlg', '대사', ''], ['bullet', '불릿 목록', '+'], ['number', '번호 목록', '1.'], ['check', '체크 목록', '[]'], ['quote', '인용', '"'], ['toggle', '접은글', '>'], ['callout', '콜아웃', ''], ['code', '코드', ''], ['hr', '구분선', '---'], ['table', '표', ''], ['image', '이미지 (그림 올리기)', ''], ['cols', '2단', '', { n: 2 }], ['cols', '3단', '', { n: 3 }], ['cols', '4단', '', { n: 4 }], ['bookmark', '북마크 (링크 카드)', '']];
  // 블록 종류 → 문서 스타일 종류(docstyle.js KINDS): 글 · 목록 · 할 일은 바탕글, 접은글은 제목 1~3이면 그 제목, 그림 설명은 바탕글
  const KIND_CLS = ['k-p', 'k-h1', 'k-h2', 'k-h3', 'k-sm1', 'k-sm2', 'k-sm3', 'k-quote', 'k-callout', 'k-code', 'k-dlg'];
  const kindOf = b => (!b ? 'p' : b.type === 'toggle' ? (b.h ? 'h' + b.h : 'p') : /^(h1|h2|h3|sm1|sm2|sm3|quote|callout|code|dlg)$/.test(b.type) ? b.type : 'p');
  const SLASH_ALIAS = { table: ['표', 'table', '테이블', '격자', '줄칸'], cols: ['단', '칼럼', 'column', '나란히', '2단', '3단', '4단'], bookmark: ['북마크', 'bookmark', '링크 카드', '주소'], image: ['이미지', 'image', '그림', '사진', 'img', '올리기'] };
  const LISTY = { bullet: 1, number: 1, check: 1 };
  const CONT = { toggle: 1, callout: 1 };       // 안에 자식 블록을 품는 블록: Enter가 자식을 만든다
  const EDITLESS = { cols: 1, bookmark: 1, table: 1 };    // 글을 직접 치지 않는 블록: 화살표로 지나가면 통째로 골라진다(표는 칸으로 들어간다)
  const LIVE = ['노선도', '진행률', '채택 모음', '지금 할 일', '최근 문서', '대기 문서', '핀 메모', '칸 요약'];
  const PH = { p: '글을 쓰거나 / 를 치세요', h1: '제목 1', h2: '제목 2', h3: '제목 3', sm1: '작은 글 1', sm2: '작은 글 2', sm3: '작은 글 3', dlg: '대사', bullet: '목록', number: '목록', check: '할 일', quote: '인용', toggle: '접은글의 제목', callout: '콜아웃', code: '코드', hr: '', cols: '', bookmark: '', image: '그림 설명 (비워도 됨)' };
  const MARKS = ['b', 'i', 'u', 's', 'code', 'c', 'h', 'sz', 'f', 'hd', 'link', 'doc'];   // code: 고른 글자만 코드(Ctrl+E, v0.22)   // hd: 글자 역할(제목 1~3) — 한 블록 안에서 제목 글자와 본문 글자가 섞일 수 있다
  const FONTS = [['', '기본(문서 따름)'], ['gm', '지마켓 산스'], ['sans', '고딕(Noto Sans)'], ['serif', '명조(Noto Serif)'], ['danjung', '단정해'], ['hand', '손글씨']];
  // 결 아홉 색(노션 결, tokens.css의 --n-*) + 포인트 색. 바탕·형광은 같은 색을 투명하게 섞는다
  const HUES = [['n-gray', '회색'], ['n-brown', '갈색'], ['n-orange', '주황'], ['n-yellow', '노랑'], ['n-green', '초록'], ['n-blue', '파랑'], ['n-purple', '보라'], ['n-pink', '분홍'], ['n-red', '빨강']];
  const COLORS = [...HUES, ['acc-a', '포인트 남색'], ['acc-b', '테라코타'], ['acc-c', '깊은 초록'], ['ink-2', '먹 옅게'], ['ink-3', '먹 흐리게']];
  const HILITES = [...HUES, ['acc-a', '포인트 남색'], ['acc-b', '테라코타'], ['acc-c', '깊은 초록']];
  const BGS = [...HUES, ['ink:5', '종이 한 톤'], ['ink:9', '종이 두 톤']];   // '토큰:퍼센트' = 그 색을 그만큼만 섞은 바탕
  const SIZE_TIP = '끌어서 크기 바꾸기 · 두 번 누르면 100%';
  // 그림·북마크 크기 손잡이: 보이는 것은 오른쪽 아래의 비스듬한 두 줄(se)뿐(노션처럼, v0.18). 양옆·나머지 꼭짓점은 보이지 않는 끌 자리로 남는다(마우스를 올리면 화살표 모양)
  const SIZE_HANDLES = ['l', 'r', 'c nw', 'c ne', 'c sw', 'c se'].map(k => `<i class="ih ${k}" title="${SIZE_TIP}">${k === 'c se' ? '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M10.5 3.5l-7 7M10.5 7.5l-3 3"/></svg>' : ''}</i>`).join('');
  // 꾸밈 막대의 '글자 모양' 드롭다운(B ▾) — 잘 안 쓰는 넷을 한 단추에(v0.18): [표시, 글자 모양, 이름, 단축키]
  const BIUS = [['b', '<b>B</b>', '굵게', 'Ctrl+B'], ['i', '<i>I</i>', '기울임', 'Ctrl+I'], ['u', '<u>U</u>', '밑줄', 'Ctrl+U'], ['s', '<s>S</s>', '취소선', 'Ctrl+Shift+X'], ['code', '<code class="cdg">&lt;/&gt;</code>', '코드', 'Ctrl+E']];   // 코드(v0.22): 노션처럼 고른 글자만
  // 불릿 모양(3-3e ①, 작가 요청): 없으면 ●. 하위 단계(불릿 안의 불릿)는 같은 모양의 빈 도형(○ △ ▽ ◁ ▷)
  const BSHAPES = [['', '● 동그라미 (기본)'], ['up', '▲ 위 삼각형'], ['down', '▼ 아래 삼각형'], ['left', '◀ 왼쪽 삼각형'], ['right', '▶ 오른쪽 삼각형']];
  const bbClass = (shape, sub) => 'bb' + (shape ? ' s-' + shape : '') + (sub ? ' sub' : '');
  const NAMES = () => ({ ...TYPES, image: '그림', cols: '단', bookmark: '북마크', table: '표' });   // 블록 메뉴 머리 등에 쓰는 이름(종류 바꾸기 목록에는 없는 블록까지)
  const SHORT = { p: '글', h1: 'H1', h2: 'H2', h3: 'H3', sm1: '작1', sm2: '작2', sm3: '작3', dlg: '“”', bullet: '•', number: 'Ⅰ.', check: '☑', quote: '❝', toggle: '▸', callout: '◧', code: '</>', hr: '—' };   // 번호 목록 그림 ‘Ⅰ.’(v0.50 — 작가 10/24 15:55 ‘1. 이 아니라 Ⅰ. 로’) · / 메뉴의 ‘1.’은 치는 줄임말이라 그대로
  // 자동 대치 기본 규칙. from 한 글자 + to 두 글자면 여는 것·닫는 것(앞이 빈칸이면 여는 쪽). sp: 뒤에 빈칸을 쳤을 때 바뀜. v: 나중에 더한 규칙(저장된 목록에 없으면 끼워 넣음)
  const DEFAULT_RULES = [['<=>', '⇔'], ['=>', '⇒'], ['->', '→', true], ['--', '―'], ['...', '…'], ['`', '·'], ['<<', '《'], ['>>', '》'], ['"', '“”'], ["'", '‘’'], ['<->', '↔', false, 2], ['<-', '←', true, 2]].map(([from, to, sp, v], i) => ({ id: 'd' + i, from, to, sp: !!sp, on: true, ...(v ? { v } : {}) }));
  const RULES_V = 2;
  // 저장된 규칙 목록(없으면 기본). 예전 저장본에는 그 뒤에 더해진 기본 규칙을 끼워 넣는다
  function rulesList(s) {
    const rp = s && s.replace; if (!rp || !Array.isArray(rp.rules)) return DEFAULT_RULES.map(r => ({ ...r }));
    const list = rp.rules.slice(); const v = rp.v || 1;
    for (const d of DEFAULT_RULES) if ((d.v || 1) > v && !list.some(r => r.id === d.id)) list.push({ ...d });
    return list;
  }
  function rulesFrom(s) {
    const rp = s && s.replace; if (rp && rp.on === false) return [];
    return rulesList(s).filter(r => r && r.on !== false && r.from && r.to != null && r.to !== '').sort((a, b) => b.from.length - a.from.length);
  }
  const OPEN_CTX = /(^|[\s(\[{「『《〈“‘\-―—\/])$/;

  // ---------- 모양 ----------
  const mk = (type = 'p', text = '', extra = {}) => ({ id: U.uid(), type, runs: [{ t: text }], ...extra });
  const marksOf = r => { const m = {}; for (const k of MARKS) { const v = r[k]; if (v !== undefined && v !== null && v !== false && v !== 0 && v !== '') m[k] = v; } return m; };
  const sameMarks = (a, b) => JSON.stringify(marksOf(a)) === JSON.stringify(marksOf(b));
  const mergeRuns = runs => { const out = []; for (const r of runs || []) { if (!r || !r.t) continue; const last = out[out.length - 1]; if (last && sameMarks(last, r)) last.t += r.t; else out.push({ ...marksOf(r), t: r.t }); } return out.length ? out : [{ t: '' }]; };
  const sliceRuns = (runs, s, e = Infinity) => { const out = []; let pos = 0; for (const r of runs || []) { const len = (r.t || '').length, a = Math.max(s, pos), b = Math.min(e, pos + len); if (b > a) out.push({ ...marksOf(r), t: r.t.slice(a - pos, b - pos) }); pos += len; } return out; };
  const txt = b => (b && b.runs ? b.runs.map(r => r.t || '').join('') : '');
  const setText = (b, s) => { b.runs = [{ t: s }]; };
  // 자식 줄들: kids(들여쓴 자식)와 단(cols[].blocks)
  const kidsLists = b => { const out = []; if (b.kids && b.kids.length) out.push(b.kids); if (b.cols) for (const c of b.cols) out.push(c.blocks); return out; };
  const walk = (blocks, fn, parent = null) => { for (const b of blocks) { if (fn(b, parent) === false) return false; for (const arr of kidsLists(b)) if (walk(arr, fn, b) === false) return false; } return true; };
  const countChars = blocks => { let n = 0; walk(blocks, b => { n += b.type === 'table' ? TableBlock.charCount(b) : txt(b).replace(/\s/g, '').length; }); return n; };
  const plain = blocks => { const out = []; walk(blocks, b => { const t = b.type === 'table' ? TableBlock.text(b) : txt(b); if (t) out.push(t); }); return out.join('\n'); };   // 표는 탭·줄 바꿈
  const firstLine = blocks => { let s = ''; walk(blocks, b => { const t = (b.type === 'table' ? TableBlock.firstText(b) : txt(b)).trim(); if (t) { s = t; return false; } }); return s; };
  const clone = o => JSON.parse(JSON.stringify(o));
  function locate(blocks, id, parent = null) {
    for (let i = 0; i < blocks.length; i++) { const b = blocks[i]; if (b.id === id) return { b, arr: blocks, i, parent }; for (const arr of kidsLists(b)) { const r = locate(arr, id, b); if (r) return r; } }
    return null;
  }
  // 블록을 줄에서 뺀 뒤 뒷정리: 빈 kids는 지우고, 빈 단에는 빈 글을 하나 둔다
  function afterRemove(loc) { if (!loc.parent) return; if (loc.arr === loc.parent.kids) { if (!loc.arr.length) delete loc.parent.kids; } else if (loc.parent.type === 'cols' && !loc.arr.length) loc.arr.push(mk('p')); }
  // 화면에 보이고 글을 칠 수 있는 블록들(화살표·합치기용): 접힌 토글의 자식은 뺀다. 글 없는 블록(단·북마크)은 넣되 지나갈 때 통째로 골라진다
  function visBlocks(blocks) { const out = []; const rec = arr => { for (const b of arr) { out.push(b); if (b.type === 'toggle' && b.closed) continue; for (const a of kidsLists(b)) rec(a); } }; rec(blocks); return out; }
  const flat = blocks => { const out = []; walk(blocks, b => { out.push(b); }); return out; };

  // 글자 덩어리 ↔ 화면. 꾸밈 없는 덩어리는 글자 그대로, 있는 덩어리는 <span class="r" data-m>
  const colorCss = c => /^#/.test(c) ? c : `var(--${c})`;
  const hlCss = c => /^#/.test(c) ? (c.length === 7 ? c + '59' : c) : `color-mix(in srgb, var(--${c}) 28%, transparent)`;
  function spanFor(m) {
    const sp = document.createElement('span');
    sp.className = 'r' + (m.b ? ' b' : '') + (m.i ? ' i' : '') + (m.u ? ' u' : '') + (m.s ? ' s' : '') + (m.code ? ' cd' : '') + (m.link ? ' lk' : '') + (m.doc ? ' dl' : '') + (m.hd ? ' hd' + m.hd : '') + (m.c === 'paper' ? ' cut' : '');
    sp.dataset.m = JSON.stringify(m);
    if (m.c) sp.style.color = colorCss(m.c); if (m.h) sp.style.background = hlCss(m.h);
    if (m.sz) sp.style.fontSize = `calc(1em + ${m.sz * 2}px)`; if (m.f) sp.style.fontFamily = `var(--font-${m.f})`;
    if (m.link) sp.title = m.link;
    return sp;
  }
  // v1.02 편집기 밖에서 글자 덩어리를 그대로 보여 줄 때(소재함 한 줄 칸 — 제목 · 한두 줄 · 장 제목 · 짧은 메모): 편집기와 같은 <span class="r …">
  function runsHtml(runs) {
    const d = document.createElement('span');
    for (const r of mergeRuns(runs)) { const m = marksOf(r); if (!Object.keys(m).length) d.appendChild(document.createTextNode(r.t)); else { const sp = spanFor(m); sp.textContent = r.t; d.appendChild(sp); } }
    return d.innerHTML;
  }
  function paintRuns(bt, b) {
    bt.replaceChildren();
    for (const r of mergeRuns(b.runs)) { const m = marksOf(r); if (!Object.keys(m).length) bt.appendChild(document.createTextNode(r.t)); else { const sp = spanFor(m); sp.textContent = r.t; bt.appendChild(sp); } }
    if (txt(b).endsWith('\n')) bt.appendChild(document.createElement('br'));
  }
  // 화면 → 덩어리. 브라우저나 iPad 자판이 끼워 넣은 <b><i><u><s>도 꾸밈으로 읽는다
  function readRuns(bt) {
    const out = [];
    const rec = (node, m) => { for (const n of node.childNodes) {
      if (n.nodeType === 3) { const t = n.textContent.replace(/​/g, ''); if (t) out.push({ ...m, t }); continue; }
      if (n.nodeType !== 1 || n.tagName === 'BR') continue;
      let mm = m; if (n.dataset && n.dataset.m) { try { mm = { ...m, ...JSON.parse(n.dataset.m) }; } catch (e) { } }
      const tag = n.tagName; if (tag === 'B' || tag === 'STRONG') mm = { ...mm, b: true }; if (tag === 'I' || tag === 'EM') mm = { ...mm, i: true }; if (tag === 'U') mm = { ...mm, u: true }; if (tag === 'S' || tag === 'STRIKE' || tag === 'DEL') mm = { ...mm, s: true }; if (tag === 'CODE') mm = { ...mm, code: true };
      rec(n, mm);
    } };
    rec(bt, {}); return mergeRuns(out);
  }
  const readText = bt => (bt.textContent || '').replace(/​/g, '');
  // 옛 HTML 본문 → 블록 (굵게·기울임·밑줄·취소선은 꾸밈으로 남긴다)
  function fromHtml(html) {
    if (!html || !String(html).trim()) return [mk('p')];
    let root; try { root = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html').body.firstElementChild; } catch (e) { return [mk('p', String(html))]; }
    const out = [];
    const clean = s => (s || '').replace(/ /g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n');
    const runsOf = node => { const runs = readRuns(node).map(r => ({ ...r, t: clean(r.t) })); const m = mergeRuns(runs); if (m.length) { m[0].t = m[0].t.replace(/^\s+/, ''); const l = m[m.length - 1]; l.t = l.t.replace(/\s+$/, ''); } return mergeRuns(m); };
    const blk = (type, node) => { const b = mk(type); b.runs = runsOf(node); return b; };
    const listOf = (node, type) => [...node.children].filter(c => c.tagName === 'LI').map(li => { const subs = [...li.children].filter(c => /^(UL|OL)$/.test(c.tagName)); subs.forEach(s => s.remove()); const b = blk(type, li); if (subs.length) { b.kids = []; subs.forEach(s => b.kids.push(...listOf(s, s.tagName === 'UL' ? 'bullet' : 'number'))); } return b; });
    const handle = node => {
      if (node.nodeType === 3) { const t = clean(node.textContent).trim(); if (t) out.push(mk('p', t)); return; }
      if (node.nodeType !== 1) return; const tag = node.tagName;
      if (/^(P|DIV|SECTION|ARTICLE|BODY)$/.test(tag)) { if ([...node.children].some(c => /^(P|UL|OL|H[1-6]|BLOCKQUOTE|HR|DIV|SECTION)$/.test(c.tagName))) [...node.childNodes].forEach(handle); else { const b = blk('p', node); if (txt(b)) out.push(b); } }
      else if (/^H[1-6]$/.test(tag)) out.push(blk(tag === 'H1' ? 'h1' : tag === 'H2' ? 'h2' : 'h3', node));
      else if (tag === 'UL') out.push(...listOf(node, 'bullet'));
      else if (tag === 'OL') out.push(...listOf(node, 'number'));
      else if (tag === 'BLOCKQUOTE') out.push(blk('quote', node));
      else if (tag === 'HR') out.push(mk('hr'));
      else if (tag === 'BR' || tag === 'SCRIPT' || tag === 'STYLE') { }
      else { const b = blk('p', node); if (txt(b)) out.push(b); }
    };
    [...root.childNodes].forEach(handle);
    return out.length ? out : [mk('p')];
  }

  // ---------- 커서와 선택 ----------
  const btOf = (E, id) => E.host.querySelector(`.blk[data-id="${CSS.escape(id)}"] > .bt`) || E.host.querySelector(`.xtct[data-cid="${CSS.escape(id)}"]`);   // 표 칸 id면 그 칸의 글 칸
  const offsetIn = (bt, node, off) => { const pre = document.createRange(); pre.selectNodeContents(bt); pre.setEnd(node, off); return pre.toString().length; };
  function caretOffset(bt) { const sel = window.getSelection(); if (!sel || !sel.rangeCount) return null; const r = sel.getRangeAt(0); if (!bt.contains(r.startContainer)) return null; return offsetIn(bt, r.startContainer, r.startOffset); }
  const hasSelection = () => { const s = window.getSelection(); return !!(s && s.rangeCount && !s.getRangeAt(0).collapsed); };
  const anySel = E => !!E.xsel || hasSelection();   // 블록을 넘는 고르기(v0.42)도 고른 글자
  function posAt(bt, offset) { let left = Math.max(0, offset | 0), node = null, o = 0; const tw = document.createTreeWalker(bt, NodeFilter.SHOW_TEXT); let t; while ((t = tw.nextNode())) { const n = t.textContent.length; if (left <= n) return { node: t, offset: left }; left -= n; node = t; o = n; } return node ? { node, offset: o } : { node: bt, offset: 0 }; }
  // 문서를 굴리는 상자: 문서 머리를 고정하면 본문(.dbody), 풀면 문서 창(.dwrap) — 가장 가까운 '굴러가는' 조상
  function scrollBox(n) { for (let p = n && n.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowY; if (o === 'auto' || o === 'scroll') return p; } return null; }
  // v0.63 꾸밈 막대 · 작은 창이 나갈 자리 — 굴리는 조상 상자에, 글 상자 자신이 굴리거나 자르는 상자면(메모 창 본문) 그 가장자리까지(첫 줄 위로 나간 막대가 머리 뒤로 잘리던 것 — 작가 10/27 01:24)
  function clipBox(E) {
    const sb = scrollBox(E.host); const r = (sb || document.documentElement).getBoundingClientRect(); let top = r.top, bottom = r.bottom;
    if (/auto|scroll|hidden|clip/.test(getComputedStyle(E.host).overflowY)) { const h = E.host.getBoundingClientRect(); top = Math.max(top, h.top); bottom = Math.min(bottom, h.bottom); }
    return { top, bottom, left: r.left, right: r.right };
  }
  function setCaret(bt, offset) {
    if (!bt) return; bt.focus({ preventScroll: true });
    const p = posAt(bt, offset); const r = document.createRange(); r.setStart(p.node, p.offset); r.collapse(true);
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    const box = scrollBox(bt); if (box) { const rect = bt.getBoundingClientRect(), br = box.getBoundingClientRect(); if (rect.top < br.top + 20 || rect.bottom > br.bottom - 20) bt.scrollIntoView({ block: 'nearest' }); }
  }
  function setRange(E, aId, s, zId, e) { const abt = btOf(E, aId), zbt = btOf(E, zId); if (!abt || !zbt) return; const p1 = posAt(abt, s), p2 = posAt(zbt, e); const r = document.createRange(); r.setStart(p1.node, p1.offset); r.setEnd(p2.node, p2.offset); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); }
  function insertAtCaret(text) { const sel = window.getSelection(); if (!sel || !sel.rangeCount) return; const r = sel.getRangeAt(0); r.deleteContents(); const n = document.createTextNode(text); r.insertNode(n); r.setStartAfter(n); r.collapse(true); sel.removeAllRanges(); sel.addRange(r); }
  function blockAt(E, node) { const n = node && (node.nodeType === 1 ? node : node.parentElement); if (n && n.closest && n.closest('.xtct')) return TableBlock.cellAt(tableApi(E), n); const bt = n && n.closest && n.closest('.bt'); if (!bt || !E.host.contains(bt)) return null; const loc = locate(E.blocks, bt.parentElement.dataset.id); return loc ? { ...loc, bt } : null; }
  function cur(E) { const sel = window.getSelection(); if (!sel || !sel.rangeCount) return null; return blockAt(E, sel.getRangeAt(0).startContainer); }
  // 선택 범위를 블록별 (시작·끝 자리)로. 블록을 넘는 고르기(E.xsel)면 그 범위로
  function selInfo(E) {
    if (E.xsel) return xInfo(E);
    const sel = window.getSelection(); if (!sel || !sel.rangeCount) return null; const r = sel.getRangeAt(0);
    const a = blockAt(E, r.startContainer), z = blockAt(E, r.endContainer); if (!a || !z) return null;
    if (a.cell || z.cell) {   // 표 칸: 같은 표 안이면 행 우선 차례로 a 칸부터 z 칸까지. 표 밖과 섞인 고르기는 꾸미지 않는다
      if (!(a.cell && z.cell && a.tb === z.tb)) return null;
      const so = offsetIn(a.bt, r.startContainer, r.startOffset), eo = offsetIn(z.bt, r.endContainer, r.endOffset);
      const cs = TableBlock.cellsBetween(a.tb, a.ri, a.ci, z.ri, z.ci);
      return { list: cs.map((c, k) => ({ b: c, s: k === 0 ? so : 0, e: k === cs.length - 1 ? eo : txt(c).length })), collapsed: r.collapsed, range: r, cells: true };
    }
    const all = flat(E.blocks); const ia = all.indexOf(a.b), iz = all.indexOf(z.b); if (ia < 0 || iz < 0) return null;
    const so = offsetIn(a.bt, r.startContainer, r.startOffset), eo = offsetIn(z.bt, r.endContainer, r.endOffset);
    const list = []; for (let k = ia; k <= iz; k++) { const b = all[k]; if (b.type === 'hr') continue; const len = txt(b).length; list.push({ b, s: k === ia ? so : 0, e: k === iz ? eo : len }); }
    return { list, collapsed: r.collapsed, range: r };
  }

  // ---------- 블록을 넘는 글자 고르기 (v0.42 · 이식 2-0) ----------
  // E.xsel = { a: {id, off}, f: {id, off} } — a = 고르기를 시작한 쪽, f = 움직이는 끝(블록 id + 글자 자리).
  // 범위 = 평평한 차례에서 앞 끝 블록 F의 s부터 뒤 끝 블록 L의 e까지, 사이 블록은 통째(표 · 단 · 북마크 · 구분선 · 그림도).
  // 첫 블록이 접힌 접은글이면 숨은 자식은 범위에서 뺀다(보이지 않는 것은 지우지 않는다). 끝점은 글 블록의 글 칸에만 — 표 칸 · 서로 다른 단을
  // 넘는 끌기는 블록 고르기로(노션처럼). 커서는 F의 s에 접어 두고, 화면에는 CSS 강조로 칠한다.
  const XHL = 'edxsel';
  const hlOk = () => typeof CSS !== 'undefined' && !!CSS.highlights && typeof Highlight !== 'undefined';
  let XOWNER = null;   // 강조는 앱에 하나: 지금 블록을 넘는 고르기를 가진 편집기
  const xText = b => !!b && !EDITLESS[b.type] && b.type !== 'hr' && b.type !== 'image';
  // 화면 마디 → 이 편집기의 글 블록 { b, arr, i, parent, bt } (표 칸 · 글 없는 블록 · 꾸밈 막대 안이면 null)
  function xBlockAt(E, node) {
    const n = node && (node.nodeType === 1 ? node : node.parentElement); const bt = n && n.closest ? n.closest('.bt') : null;
    if (!bt || !E.host.contains(bt) || !bt.parentElement || !bt.parentElement.classList.contains('blk')) return null;
    const loc = locate(E.blocks, bt.parentElement.dataset.id); return loc && xText(loc.b) ? { ...loc, bt } : null;
  }
  const colOf = (E, id) => { const d = blkEl(E, id); const c = d && d.parentElement ? d.parentElement.closest('.col') : null; return c && E.host.contains(c) ? c : null; };
  const sameCol = (E, a, b) => colOf(E, a) === colOf(E, b);
  // 손 자리(x, y) → 글자 자리 { id, off }. 글 칸 밖(여백 · 블록 사이 · 표 위)이면 위아래로 가장 가까운 글 칸의 맨 앞 · 맨 끝(같은 높이면 옆으로 당겨 잼)
  function caretAt(x, y) {
    try {
      if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); return p ? { node: p.offsetNode, off: p.offset } : null; }
      if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); return r ? { node: r.startContainer, off: r.startOffset } : null; }
    } catch (er) { /* 문서 밖 자리 */ }
    return null;
  }
  function posFromPoint(E, x, y) {
    const c = caretAt(x, y), hit = c && xBlockAt(E, c.node); if (hit) return { id: hit.b.id, off: offsetIn(hit.bt, c.node, c.off) };
    let best = null, bd = Infinity;
    for (const bt of E.host.querySelectorAll('.blk > .bt')) {
      if (bt.hidden || !bt.offsetHeight || bt.parentElement.matches('.t-hr, .t-cols, .t-table, .t-bookmark, .t-image')) continue;
      const r = bt.getBoundingClientRect(); const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0, dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      const dd = dy * 1000 + dx; if (dd < bd) { bd = dd; best = { bt, r }; }   // 위아래 먼저, 같은 높이(단)면 옆으로 가까운 것
    }
    if (!best) return null; const loc = locate(E.blocks, best.bt.parentElement.dataset.id); if (!loc || !xText(loc.b)) return null;
    const id = loc.b.id, len = txt(loc.b).length;
    if (y < best.r.top) return { id, off: 0 }; if (y > best.r.bottom) return { id, off: len };
    const c2 = caretAt(Math.max(best.r.left + 1, Math.min(best.r.right - 1, x)), y);
    if (c2 && best.bt.contains(c2.node)) return { id, off: offsetIn(best.bt, c2.node, c2.off) };
    return { id, off: x < best.r.left ? 0 : len };
  }
  // 고르기 → { F, s, L, e, covered[], fwd } (블록이 사라졌거나 한 블록이면 null)
  function xRange(E, xs) {
    if (!xs) return null; const all = flat(E.blocks); const ia = all.findIndex(b => b.id === xs.a.id), iz = all.findIndex(b => b.id === xs.f.id); if (ia < 0 || iz < 0 || ia === iz) return null;
    const fwd = ia < iz; const [i1, o1, i2, o2] = fwd ? [ia, xs.a.off, iz, xs.f.off] : [iz, xs.f.off, ia, xs.a.off];
    const F = all[i1], L = all[i2]; const hid = F.type === 'toggle' && F.closed ? new Set(flat(F.kids || []).map(b => b.id)) : null;
    return { F, s: Math.max(0, Math.min(o1 | 0, txt(F).length)), L, e: Math.max(0, Math.min(o2 | 0, txt(L).length)), covered: all.slice(i1 + 1, i2).filter(b => !(hid && hid.has(b.id))), fwd };
  }
  const caretRange = (bt, off) => { const p = posAt(bt, off); const r = document.createRange(); r.setStart(p.node, p.offset); r.collapse(true); return r; };
  function xDomRange(E, R) { const abt = btOf(E, R.F.id), zbt = btOf(E, R.L.id); if (!abt || !zbt) return null; const p1 = posAt(abt, R.s), p2 = posAt(zbt, R.e); const r = document.createRange(); try { r.setStart(p1.node, p1.offset); r.setEnd(p2.node, p2.offset); } catch (er) { return null; } return r; }
  // 강조: 글은 한 범위로 칠하고(번호 · 불릿 표시 · 빈 접은글 안내는 CSS가 빼 줌), 글이 없는 사이 블록(그림 · 구분선)은 덮개(.xin)로
  function paintX(E, R) {
    if (!hlOk()) return; const r = R && xDomRange(E, R); unpaintX(E, !r); if (!r) return; CSS.highlights.set(XHL, new Highlight(r));
    for (const b of R.covered) if (b.type === 'image' || b.type === 'hr') { const d = blkEl(E, b.id); if (d) d.classList.add('xin'); }
  }
  function unpaintX(E, hl = true) { if (hl && hlOk()) CSS.highlights.delete(XHL); if (E && E.host) E.host.querySelectorAll('.blk.xin').forEach(d => d.classList.remove('xin')); }
  // 커서를 범위 맨 앞(F의 s)에 접는다 — 초점은 F의 글 칸(이미 거기면 그대로)
  function xCaret(E, R) { const bt = btOf(E, R.F.id); if (!bt) return; if (document.activeElement !== bt) bt.focus({ preventScroll: true }); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(caretRange(bt, R.s)); }
  // 블록을 넘는 고르기를 세운다. 두 끝이 한 블록이면 보통(브라우저) 고르기로. o.scroll: 움직이는 끝이 보이게 굴림
  function setXsel(E, a, f, o = {}) {
    if (E.readOnly || !a || !f) return false;
    if (a.id !== f.id && (!hlOk() || !sameCol(E, a.id, f.id))) return false;   // 강조를 못 칠하는 브라우저 · 서로 다른 단은 안 됨
    if (XOWNER && XOWNER !== E) { clearXsel(XOWNER); hideBubble(XOWNER); }
    if (E.bsel) { E.bsel = null; paintSel(E); }
    if (a.id === f.id) {   // 한 블록 안: 브라우저 고르기(방향 그대로)
      clearXsel(E); const bt = btOf(E, a.id); if (!bt) return false; if (document.activeElement !== bt) bt.focus({ preventScroll: true });
      const p1 = posAt(bt, a.off), p2 = posAt(bt, f.off); window.getSelection().setBaseAndExtent(p1.node, p1.offset, p2.node, p2.offset); return true;
    }
    E.xsel = { a: { id: a.id, off: a.off }, f: { id: f.id, off: f.off } }; XOWNER = E;
    const R = xRange(E, E.xsel); if (!R) { clearXsel(E); return false; }
    closeSlash(E); closeAt(E); E.savedSel = null; E.host.classList.add('xsel');
    xCaret(E, R); paintX(E, R);
    if (o.scroll) { const d = blkEl(E, f.id); if (d) d.scrollIntoView({ block: 'nearest' }); }
    showBubble(E); return true;
  }
  function clearXsel(E) { if (!E) return; const had = !!E.xsel; E.xsel = null; if (E.host) E.host.classList.remove('xsel', 'xseling'); if (XOWNER === E) { XOWNER = null; unpaintX(E); } return had; }
  // 꾸밈 막대 · 꾸밈 함수가 쓰는 모양(selInfo와 같은 꼴): 글 블록마다 s~e. 막대 자리는 범위 머리, 머리가 화면 위로 넘어갔으면 움직이는 끝
  function xInfo(E) {
    const R = xRange(E, E.xsel); if (!R) return null;
    const list = [{ b: R.F, s: R.s, e: txt(R.F).length }, ...R.covered.filter(xText).map(b => ({ b, s: 0, e: txt(b).length })), { b: R.L, s: 0, e: R.e }];
    // 막대 자리: 범위 위(자리가 없으면 범위 아래). 범위가 위아래로 화면을 다 넘으면 움직이는 끝 줄 곁 — 앞으로 끈 것이면 그 줄 아래, 뒤로 끈 것이면 위(고른 글을 가리지 않게)
    const range = xDomRange(E, R); let rect = range ? range.getBoundingClientRect() : null, below = false;
    const bx = (scrollBox(E.host) || document.documentElement).getBoundingClientRect();
    if (!rect || (rect.top - 44 < bx.top && rect.bottom + 44 > bx.bottom)) { const fb = btOf(E, E.xsel.f.id); if (fb) { const cr = caretRange(fb, E.xsel.f.off).getBoundingClientRect(); rect = cr.height ? cr : fb.getBoundingClientRect(); below = !!R.fwd; } }
    return { list, collapsed: false, range, rect, below, x: true, xa: { ...E.xsel.a }, xf: { ...E.xsel.f } };
  }
  // 범위 안 블록들(F · 사이 · L)과 그 겉 블록(부모가 범위에 없는 것 — 들여쓰기 · 옮기기 · 복제용)
  function xSpan(E, R) { const ids = new Set([R.F.id, ...R.covered.map(b => b.id), R.L.id]); return { ids, blocks: flat(E.blocks).filter(b => ids.has(b.id)) }; }
  function xTops(E, R) { const { ids } = xSpan(E, R); const out = []; const rec = (arr, inS) => { for (const b of arr) { const s = ids.has(b.id); if (s && !inS) out.push(b); for (const a of kidsLists(b)) rec(a, s || inS); } }; rec(E.blocks, false); return out; }
  // 복사할 조각: [F의 뒤 조각, 사이 블록들(겉 블록째 — 안에서는 범위 안 것만), L의 앞 조각]. 조각은 블록 모양(종류 · 꾸밈)을 지닌다
  function xFrag(E, R) {
    const cov = new Set(R.covered.map(b => b.id));
    const part = (b, runs) => { const c = clone(b); delete c.kids; delete c.cols; delete c.closed; c.runs = mergeRuns(runs); return c; };
    const only = c => { if (c.kids) { c.kids = c.kids.filter(x => cov.has(x.id)); c.kids.forEach(only); if (!c.kids.length) delete c.kids; } return c; };
    const tops = []; const rec = (arr, inC) => { for (const b of arr) { const s = cov.has(b.id); if (s && !inC) tops.push(only(clone(b))); for (const a of kidsLists(b)) rec(a, inC || s); } }; rec(E.blocks, false);
    return [part(R.F, sliceRuns(R.F.runs, R.s)), ...tops, part(R.L, sliceRuns(R.L.runs, 0, R.e))];
  }
  // 조각의 글자(바깥으로): 블록마다 한 줄(빈 글도 빈 줄로) · 표는 탭 · 줄 바꿈 · 북마크는 주소
  function fragText(frag) { const lines = []; walk(frag, b => { if (b.type === 'hr' || b.type === 'image' || b.type === 'cols') return; lines.push(b.type === 'table' ? TableBlock.text(b) : b.type === 'bookmark' ? (b.url || '') : txt(b)); }); return lines.join('\n'); }
  const sameText = (a, b) => String(a || '').replace(/\r\n?/g, '\n') === String(b || '').replace(/\r\n?/g, '\n');
  // 범위 지우기(모양만): F의 앞 + L의 뒤를 F에 이어 붙이고 사이 블록은 뺀다. 빠지는 블록 안의 범위 밖 자식은 그 자리로 올리고,
  // L의 자식은 L이 F 안에 있었으면 L 자리로, 아니면 F의 자식으로(앞 블록과 합치기 Backspace와 같은 길). 돌려주는 것: F에 붙인 꼬리
  function cutRange(E, R) {
    const { F, L } = R; const gone = new Set([...R.covered.map(b => b.id), L.id]);
    const tail = sliceRuns(L.runs, R.e); F.runs = mergeRuns([...sliceRuns(F.runs, 0, R.s), ...tail]);
    const inF = flat(kidsLists(F).flat()).includes(L), lk = L.kids && L.kids.length ? L.kids : null;
    const prune = arr => { const out = []; for (const b of arr) {
      if (gone.has(b.id)) { if (b === L) { if (inF && lk) out.push(...prune(lk)); } else for (const a of kidsLists(b)) out.push(...prune(a)); continue; }
      if (b.kids) { b.kids = prune(b.kids); if (!b.kids.length) delete b.kids; }
      if (b.cols) for (const c of b.cols) { c.blocks = prune(c.blocks); if (!c.blocks.length) c.blocks.push(mk('p')); }
      out.push(b);
    } return out; };
    E.blocks = prune(E.blocks); if (!E.blocks.length) E.blocks = [mk('p')];
    if (!inF && lk) { F.kids = [...(F.kids || []), ...lk]; if (F.type === 'toggle') delete F.closed; }
    return tail;
  }
  // 번호 목록의 번호만 다시 센다(화면을 다시 그리지 않고)
  function renumber(E) { const rec = arr => { let n = 0; for (const b of arr) { n = b.type === 'number' ? n + 1 : 0; if (b.type === 'number') { const bn = E.host.querySelector(`.blk[data-id="${CSS.escape(b.id)}"] > .bn`); if (bn) bn.textContent = n + '.'; } for (const a of kidsLists(b)) rec(a); } }; rec(E.blocks); }
  // 첫 블록 F의 글 칸(초점 · 한글 조합 자리)은 버리지 않고 그 뒤만 다시 그린다: 글 칸은 s 뒤를 잘라 내고 꼬리를 붙이며(앞 글자 마디는 그대로),
  // F의 자식 줄 · F 뒤 형제 · 조상들의 뒤 형제를 새로 그린다. 지우기는 F 앞을 건드리지 않으므로 그 앞은 그대로 둔다
  function keepRender(E, F, s, tail) {
    const K = blkEl(E, F.id), bt = K && K.querySelector(':scope > .bt'), L0 = locate(E.blocks, F.id);
    if (!K || !bt || !L0) { render(E); return false; }
    closeSlash(E); closeAt(E); if (!E.bsel) E.selSet = new Set();
    const p = posAt(bt, s), cut = document.createRange(); cut.setStart(p.node, p.offset); cut.setEnd(bt, bt.childNodes.length); cut.deleteContents();
    for (const r of mergeRuns(tail)) { if (!r.t) continue; const m = marksOf(r); if (!Object.keys(m).length) bt.appendChild(document.createTextNode(r.t)); else { const sp = spanFor(m); sp.textContent = r.t; bt.appendChild(sp); } }
    if (txt(F).endsWith('\n')) bt.appendChild(document.createElement('br'));
    K.classList.toggle('closed', F.type === 'toggle' && !!F.closed);
    const ok = K.querySelector(':scope > .kids'); if (ok) ok.remove();
    if (F.kids && F.kids.length) { const k = el('<div class="kids"></div>'); renderList(E, F.kids, k, null); K.appendChild(k); }
    else if (CONT[F.type] && !E.readOnly) K.appendChild(el(`<div class="kids"><div class="kempty" title="누르면 안에 글을 씁니다">${F.type === 'toggle' ? '비어 있음 — 누르거나 Enter' : ''}</div></div>`));
    for (let node = K, L = L0; ;) {
      const box = node.parentElement; for (let sib = node.nextElementSibling; sib;) { const nx = sib.nextElementSibling; if (sib.classList.contains('blk')) sib.remove(); sib = nx; }
      const rest = L.arr.slice(L.i + 1); if (rest.length) { const tmp = document.createElement('div'); renderList(E, rest, tmp, null); const at = node.nextSibling; for (const c of [...tmp.children]) box.insertBefore(c, at); }
      if (!L.parent) break; const PL = locate(E.blocks, L.parent.id), pn = blkEl(E, L.parent.id); if (!PL || !pn) break; node = pn; L = PL;
    }
    paintBullets(E); renumber(E); return true;
  }
  // 고른 범위 지우기. 커서는 F의 s — 지우기 전과 같은 글 칸이라 초점이 옮겨 가지 않는다(한글 조합 첫 자모가 갈라지지 않게)
  function deleteXsel(E) {
    const R = xRange(E, E.xsel); if (!R) { clearXsel(E); return false; }
    push(E, snap(E, { id: R.F.id, off: R.s }));
    const tail = cutRange(E, R); clearXsel(E); hideBubble(E);
    keepRender(E, R.F, R.s, tail);
    const bt = btOf(E, R.F.id); if (bt) { if (document.activeElement !== bt) bt.focus({ preventScroll: true }); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(caretRange(bt, R.s)); }
    E.lastEdited = R.F.id; E.lastPush = Date.now(); dirty(E); return true;   // 곧이어 치는 글자는 이 되돌리기 한 번에 함께 든다
  }
  // Shift+← → · Home · End: 움직이는 끝을 한 글자(Ctrl은 낱말) · 블록 맨 앞/끝으로. 글 블록 사이를 건너고, 다른 단으로는 안 간다
  const isLow = c => c >= 0xDC00 && c <= 0xDFFF;
  function stepPos(E, p, key, word) {
    const vis = visBlocks(E.blocks).filter(xText); const i = vis.findIndex(b => b.id === p.id); if (i < 0) return null; const b = vis[i], t = txt(b), len = t.length;
    if (key === 'Home') return { id: p.id, off: 0 }; if (key === 'End') return { id: p.id, off: len };
    if (key === 'ArrowLeft') {
      if (p.off > 0) { let o = p.off - 1; if (word) { while (o > 0 && /\s/.test(t[o])) o--; while (o > 0 && !/\s/.test(t[o - 1])) o--; } else if (o > 0 && isLow(t.charCodeAt(o))) o--; return { id: p.id, off: o }; }
      const pb = vis[i - 1]; return pb && sameCol(E, pb.id, p.id) ? { id: pb.id, off: txt(pb).length } : p;
    }
    if (p.off < len) { let o = p.off + 1; if (word) { while (o < len && /\s/.test(t[o - 1])) o++; while (o < len && !/\s/.test(t[o])) o++; } else if (o < len && isLow(t.charCodeAt(o))) o++; return { id: p.id, off: o }; }
    const nb = vis[i + 1]; return nb && sameCol(E, nb.id, p.id) ? { id: nb.id, off: 0 } : p;
  }
  // 블록을 넘는 고르기의 키. true면 처리함(글자 · 한글 조합은 지운 뒤 브라우저가 그 자리에 넣도록 막지 않음)
  function xselKey(E, e) {
    const R = xRange(E, E.xsel); if (!R) { clearXsel(E); return false; }
    const mod = e.ctrlKey || e.metaKey, k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const toBlocks = () => { const a = E.xsel.a.id, f = E.xsel.f.id; clearXsel(E); hideBubble(E); setSel(E, a, f); };
    const collapse = (id, off) => { clearXsel(E); hideBubble(E); focusBlock(E, id, off); };
    if (e.isComposing || e.keyCode === 229 || e.key === 'Process' || e.key === 'Dead' || e.key === 'Unidentified') { deleteXsel(E); return true; }   // 한글 조합 시작: 지우기만, 조합은 그 자리에서
    if (e.key === 'Escape') { if (overlayOver(E)) return false; e.preventDefault(); e.stopPropagation(); toBlocks(); return true; }   // Esc = 그 블록들을 블록째
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault(); const xa = E.xsel.a, xf = E.xsel.f;
      if (e.altKey && !mod) { moveBlocks(E, xTops(E, R), e.key === 'ArrowUp' ? -1 : 1); setXsel(E, xa, xf); return true; }
      if (e.shiftKey) { toBlocks(); return true; }   // Shift+↑↓ = 블록째 고르기(그다음 Shift+↑↓로 늘림)
      if (e.key === 'ArrowUp') collapse(R.F.id, R.s); else collapse(R.L.id, R.e); return true;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
      if (e.shiftKey && !e.altKey) { e.preventDefault(); const nf = stepPos(E, E.xsel.f, e.key, mod); if (nf) setXsel(E, E.xsel.a, nf, { scroll: true }); return true; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); if (e.key === 'ArrowLeft') collapse(R.F.id, R.s); else collapse(R.L.id, R.e); return true; }
      if (e.key === 'Home') collapse(R.F.id, R.s); else collapse(R.L.id, R.e); return false;   // Home · End: 그 끝으로 접고 브라우저에 맡김
    }
    if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); deleteXsel(E); return true; }
    if (e.key === 'Enter') { if (mod) { e.preventDefault(); return true; } deleteXsel(E); return false; }   // 지우고 그 자리에서 Enter(아래 공통 처리) · Ctrl+Enter(접기)는 고른 채로는 안 함
    if (e.key === 'Tab') { e.preventDefault(); const xa = E.xsel.a, xf = E.xsel.f, tops = xTops(E, R); if (e.shiftKey) outdentBlocks(E, tops); else indentBlocks(E, tops); setXsel(E, xa, xf); return true; }
    if (mod && !e.altKey) {
      if (k === 'a') { e.preventDefault(); clearXsel(E); hideBubble(E); const all = flat(E.blocks); setSel(E, all[0].id, all[all.length - 1].id); return true; }
      if (k === '1' || k === '2' || k === '3') { e.preventDefault(); setBlockStyle(E, xSpan(E, R).blocks.filter(xText), 'align', { 1: null, 2: 'c', 3: 'r' }[k]); return true; }
      if (k === 'd') { e.preventDefault(); clearXsel(E); hideBubble(E); dupBlocks(E, xTops(E, R)); return true; }
      return false;   // 꾸밈(B · I · U · E · K · Shift+X · Shift+H) · 되돌리기는 아래 공통 처리로, 복사 · 잘라내기 · 붙이기는 그 이벤트가
    }
    if (e.key && e.key.length === 1) { deleteXsel(E); return true; }   // 글자: 지운 자리에 브라우저가 친 글자를 넣는다
    return false;
  }
  // 복사 · 잘라내기: 바깥에는 글자(블록마다 한 줄), 앱 안에서 붙이면 블록 모양째
  function xCopy(E, e) { const R = xRange(E, E.xsel); if (!R || !e.clipboardData) return false; e.preventDefault(); const frag = xFrag(E, R), text = fragText(frag); CLIP = { frag, text }; e.clipboardData.setData('text/plain', text); return true; }
  // 앱 안에서 복사한 조각 붙이기: 첫 조각은 커서 앞 글에 잇고, 사이 블록은 그 뒤에, 끝 조각은 커서 뒤 글과 이어 새 블록으로
  function pasteFrag(E, loc) {
    if (!CLIP || !CLIP.frag || CLIP.frag.length < 2 || loc.b.type === 'code' || loc.b.type === 'hr') return false;
    const info = selInfo(E); let off = caretOffset(loc.bt) || 0; push(E);
    if (info && !info.collapsed && !info.x && info.list.length === 1 && info.list[0].b === loc.b) { const x = info.list[0]; loc.b.runs = mergeRuns([...sliceRuns(loc.b.runs, 0, x.s), ...sliceRuns(loc.b.runs, x.e)]); off = x.s; }   // 블록 안에서 고른 글자는 먼저 지움
    const frag = CLIP.frag.map(reid), B = loc.b, first = frag[0], last = frag[frag.length - 1], mid = frag.slice(1, -1);
    const right = sliceRuns(B.runs, off), empty = !txt(B) && !(B.kids && B.kids.length);
    B.runs = mergeRuns([...sliceRuns(B.runs, 0, off), ...first.runs]);
    if (empty && B.type === 'p') for (const key of ['type', 'c', 'bg', 'align', 'mk', 'bl', 'bs', 'checked', 'h', 'icon']) if (first[key] !== undefined) B[key] = clone(first[key]);   // 빈 글에 붙이면 첫 조각의 모양째
    const nl = { ...last, runs: mergeRuns([...last.runs, ...right]) };
    loc.arr.splice(loc.i + 1, 0, ...mid, nl);
    render(E); focusBlock(E, nl.id, txt(last).length); dirty(E); return true;
  }

  // ---------- 그리기 ----------
  function render(E) {
    closeSlash(E); closeAt(E);   // 화면을 다시 그리면 / 메뉴·@ 메뉴의 자리도 사라진다
    const xs = E.xsel; if (xs) clearXsel(E);
    E.selSet = new Set(selIds(E)); if (E.bsel && !E.selSet.size) E.bsel = null;
    dropFloat(E); E.host.replaceChildren(); renderList(E, E.blocks, E.host); if (!E.oneLine) E.host.appendChild(el('<div class="eend" aria-hidden="true"></div>')); E.bubble = null; E.pop = null;   // v1.03 띄운 막대(body)도 함께 걷음
    E.host.classList.toggle('selmode', !!E.bsel); showSelBar(E);
    if (xs && !E.bsel) setXsel(E, xs.a, xs.f);   // 블록을 넘는 고르기는 블록이 남아 있으면 다시 칠한다(그 뒤 커서를 옮기면 풀림)
  }
  // 블록 꾸밈(정렬·글자색·바탕·표시 색)을 요소에 입힌다. 자식은 CSS로 물려받는다
  // 바탕 견본은 모두 반투명(내지 줄이 비치도록): 토큰이면 14%만 섞고, '토큰:퍼센트'면 그만큼. 직접 고른 #색은 그대로(투명도 포함)
  const bgCss = c => { if (/^#/.test(c)) return c; const m = /^(.+):(\d+)$/.exec(c); return m ? `color-mix(in srgb, var(--${m[1]}) ${m[2]}%, transparent)` : `color-mix(in srgb, var(--${c}) 14%, transparent)`; };
  function styleBlock(d, b) {
    d.classList.toggle('al-c', b.align === 'c'); d.classList.toggle('al-r', b.align === 'r'); d.classList.toggle('has-bg', !!b.bg);
    d.style.color = b.c ? colorCss(b.c) : ''; d.style.background = b.bg ? bgCss(b.bg) : '';
    // v0.54 문서 스타일 종류(k-…)와 이 블록만 둔 간격 b.o {lh, mt, ind}(--o-* — 스타일보다 우선, 손잡이 메뉴는 ②에서)
    KIND_CLS.forEach(c => d.classList.remove(c)); d.classList.add('k-' + kindOf(b));
    const o = b.o || {}; if (o.lh) d.style.setProperty('--o-lh', o.lh + 'px'); else d.style.removeProperty('--o-lh'); if (o.mt != null && o.mt !== '') d.style.setProperty('--o-mt', o.mt + 'px'); else d.style.removeProperty('--o-mt'); if (o.ind != null && o.ind !== '') d.style.setProperty('--o-ind', o.ind ? o.ind + 'em' : '0em'); else d.style.removeProperty('--o-ind'); d.classList.toggle('has-o', !!(o.lh || o.mt != null || o.ind != null));
    if (b.mk) { const c = colorCss(b.mk); d.style.setProperty('--mk', c); d.style.setProperty('--mk-soft', `color-mix(in srgb, ${c} 60%, transparent)`); d.style.setProperty('--mk-fill', `color-mix(in srgb, ${c} 10%, transparent)`); }
    else { d.style.removeProperty('--mk'); d.style.removeProperty('--mk-soft'); d.style.removeProperty('--mk-fill'); }
  }
  // bctx: 불릿 안에 들어 있을 때 { spec: 물려받는 목록 모양(Bullets), depth: 위 불릿의 단계 } — 하위 불릿은 그 모양의 다음 단계
  function renderList(E, blocks, parentEl, bctx) {
    let n = 0, nb = 0;
    for (const b of blocks) {
      n = b.type === 'number' ? n + 1 : 0; nb = b.type === 'bullet' ? nb + 1 : 0;
      const d = el(`<div class="blk t-${esc(b.type)}${E.selSet && E.selSet.has(b.id) ? ' bsel' : ''}${b.type === 'toggle' && b.closed ? ' closed' : ''}${b.type === 'toggle' && b.h ? ' th' + b.h : ''}${b.type === 'bookmark' ? ' m-' + esc(bmMode(b)) : ''}" data-id="${esc(b.id)}"></div>`);
      styleBlock(d, b); if (b.type === 'image' || b.type === 'bookmark') d.style.setProperty('--iw', (b.w || 100) + '%');
      if (!E.readOnly && !E.oneLine) d.appendChild(el(`<button class="bh" type="button" tabindex="-1" title="블록 메뉴 (종류·정렬·색)" aria-label="블록 메뉴">${Icons.ui('grip')}</button>`));
      const bt = el(`<div class="bt" contenteditable="${E.readOnly || EDITLESS[b.type] ? 'false' : 'true'}" spellcheck="false" data-ph="${esc(E.oneLine ? E.ph : (PH[b.type] || ''))}"${E.oneLine ? ` role="textbox" aria-multiline="${E.breaks}" aria-label="${esc(E.label || E.ph)}"` : ''}></div>`);
      if (b.type === 'hr') { d.appendChild(el('<hr>')); d.appendChild(bt); }
      else if (b.type === 'cols') { bt.hidden = true; d.appendChild(bt); const wrap = el('<div class="colwrap"></div>'); for (const c of (b.cols || [])) { const ce = el(`<div class="col" data-col="${esc(c.id)}"></div>`); if (c.w) ce.style.flex = c.w; renderList(E, c.blocks, ce); wrap.appendChild(ce); } d.appendChild(wrap); }
      else if (b.type === 'table') { bt.hidden = true; d.appendChild(bt); TableBlock.render(tableApi(E), b, d); }
      else if (b.type === 'bookmark') { bt.hidden = true; d.appendChild(bt); const w = el('<div class="bmw"></div>'); w.appendChild(bookmarkEl(b)); if (!E.readOnly) w.insertAdjacentHTML('beforeend', SIZE_HANDLES); d.appendChild(w); }   // 크기 손잡이는 링크(a) 밖에 둔다
      else if (b.type === 'image') { d.appendChild(el(`<figure class="fig"><img src="${esc(Assets.url(b.img))}" alt="" draggable="false" loading="lazy">${E.readOnly ? '' : SIZE_HANDLES}</figure>`)); paintRuns(bt, b); d.appendChild(bt); }
      else {
        if (b.type === 'number') d.appendChild(el(`<span class="bn" aria-hidden="true">${n}.</span>`));
        if (b.type === 'bullet') { const lv = bctx ? bctx.depth + 1 : 1; d.appendChild(Bullets.marker(Bullets.specOf(b, bctx && bctx.spec)[Math.min(lv, 3) - 1], nb)); }
        if (b.type === 'check') d.appendChild(el(`<button class="bc ${b.checked ? 'on' : ''}" type="button" tabindex="-1" title="${b.checked ? '끝남' : '할 일'}"></button>`));
        if (b.type === 'toggle') d.appendChild(el(`<button class="tg" type="button" tabindex="-1" title="${b.closed ? '펼치기' : '접기'} (Ctrl+Enter)">${Icons.ui('chevron')}</button>`));
        if (b.type === 'callout') { if (b.noIcon) d.classList.add('noic'); else d.appendChild(el(`<button class="ci" type="button" tabindex="-1" title="아이콘 바꾸기">${Icons.svg(b.icon || 'memo', 'ic')}</button>`)); }   // v0.43(작가 10/24 01:34): 아이콘 없는 콜아웃 — 블록 메뉴 ‘아이콘 없이’
        paintRuns(bt, b); d.appendChild(bt);
      }
      parentEl.appendChild(d);
      if (b.kids && b.kids.length) { const k = el('<div class="kids"></div>'); renderList(E, b.kids, k, b.type === 'bullet' ? { spec: Bullets.specOf(b, bctx && bctx.spec), depth: bctx ? bctx.depth + 1 : 1 } : null); d.appendChild(k); }
      else if (CONT[b.type] && !E.readOnly) d.appendChild(el(`<div class="kids"><div class="kempty" title="누르면 안에 글을 씁니다">${b.type === 'toggle' ? '비어 있음 — 누르거나 Enter' : ''}</div></div>`));
    }
  }
  function repaintBlock(E, b) { const d = E.host.querySelector(`.blk[data-id="${CSS.escape(b.id)}"]`); if (!d) { render(E); return; } const bc = d.querySelector(':scope > .bc'); if (bc) { bc.classList.toggle('on', !!b.checked); bc.title = b.checked ? '끝남' : '할 일'; } }
  // 접힌 토글 안에 있는 블록이면 조상 토글을 펼친다(화면에 보이게). 펼친 것이 있으면 true
  function openAncestors(E, id) { const par = new Map(); walk(E.blocks, (b, p) => { par.set(b.id, p); }); let cur = par.get(id), opened = false; while (cur) { if (cur.type === 'toggle' && cur.closed) { delete cur.closed; opened = true; } cur = par.get(cur.id); } return opened; }
  const focusBlock = (E, id, off) => { const loc = locate(E.blocks, id); if (loc && EDITLESS[loc.b.type]) { setSel(E, id); return; } if (openAncestors(E, id)) render(E); const bt = btOf(E, id); if (bt) setCaret(bt, off == null ? readText(bt).length : off); };
  // 북마크 카드. 바깥(인터넷)을 읽을 수 없으니 제목·설명·그림은 쓴 그대로. mode: card(그림 위·제목 줄 아래) | note(글 카드) | line(한 줄)
  const bmMode = b => b.mode === 'preview' ? 'card' : (b.mode || 'card');
  const bmHost = b => { try { return new URL(b.url).hostname.replace(/^www\./, ''); } catch (e) { return b.url || ''; } };
  const bmHue = b => b.hue || HUES[[...bmHost(b)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % HUES.length][0];
  function bookmarkEl(b) {
    const host = bmHost(b), title = b.title || host || '주소 없음', mode = bmMode(b), ini = (host[0] || '·').toUpperCase(), hue = `var(--${bmHue(b)})`;
    const ico = `<i class="bico" style="--c:${hue}">${esc(ini)}</i>`;
    if (mode === 'line') return el(`<a class="bmk mline" href="${esc(b.url || '#')}" target="_blank" rel="noopener">${ico}<span class="bt1">${esc(title)}</span><small>${esc(host)}</small></a>`);
    if (mode === 'note') return el(`<a class="bmk mnote" href="${esc(b.url || '#')}" target="_blank" rel="noopener" style="--c:${hue}"><span class="btx"><span class="bt1">${esc(title)}</span>${b.desc ? `<span class="bt2">${esc(b.desc)}</span>` : ''}<span class="bt3">${ico}${esc(host)}</span></span></a>`);
    return el(`<a class="bmk mcard" href="${esc(b.url || '#')}" target="_blank" rel="noopener" style="--c:${hue}"><span class="bimg ${b.img ? '' : 'band'}" ${b.img ? `style="background-image:url(${esc(Assets.url(b.img))})"` : ''}>${b.img ? '' : `<b>${esc(title.slice(0, 18))}</b>`}</span><span class="brow">${ico}<span class="bt1">${esc(title)}</span>${b.desc ? `<span class="bt2">${esc(b.desc)}</span>` : ''}</span></a>`);
  }

  // ---------- 되돌리기 (편집기 안) ----------
  function curCaret(E) { const loc = cur(E); return loc ? { id: loc.b.id, off: caretOffset(loc.bt) || 0 } : null; }
  const snap = (E, caret) => ({ blocks: clone(E.blocks), caret: caret || curCaret(E), bsel: E.bsel ? { ...E.bsel } : null, xsel: E.xsel ? { a: { ...E.xsel.a }, f: { ...E.xsel.f } } : null });
  function push(E, s) { const x = s || snap(E); x.t = Date.now(); E.hist.push(x); if (E.hist.length > 120) E.hist.shift(); E.redo = []; E.lastPush = Date.now(); }   // v0.79 t = 그 고침의 때(undoOut이 앱 되돌리기와 견줌)
  function restore(E, s) {
    E.blocks = clone(s.blocks); if (!E.blocks.length) E.blocks = [mk('p')]; clearXsel(E);
    E.bsel = s.bsel && locate(E.blocks, s.bsel.anchor) && locate(E.blocks, s.bsel.focus) ? { ...s.bsel } : null; render(E);
    if (E.bsel) { const sel = window.getSelection(); if (sel) sel.removeAllRanges(); E.host.focus({ preventScroll: true }); }
    else if (s.xsel && locate(E.blocks, s.xsel.a.id) && locate(E.blocks, s.xsel.f.id) && setXsel(E, s.xsel.a, s.xsel.f)) { /* 블록을 넘는 고르기째 되돌림 */ }
    else if (s.caret && (locate(E.blocks, s.caret.id) || btOf(E, s.caret.id))) focusBlock(E, s.caret.id, s.caret.off);
    else E.host.focus({ preventScroll: true });   // 초점을 편집기 안에 두어 다음 Ctrl+Z도 받는다
    dirty(E);
  }
  function undo(E) { const s = E.hist.pop(); if (!s) { U.toast('되돌릴 것이 없습니다.'); return; } E.redo.push(snap(E)); restore(E, s); E.lastPush = 0; }
  function redo(E) { const s = E.redo.pop(); if (!s) return; const x = snap(E); x.t = Date.now(); E.hist.push(x); restore(E, s); }
  // v0.79(작가 10/30 ④ ‘싹다 안됨’) 글 칸 안의 Ctrl+Z도 ‘가장 최근에 한 일부터’: 바깥(앱) 되돌리기 기록이 이 칸의 마지막 고침보다 새것이면 그것을 되돌림 —
  //   타래 창에서 장을 끼우거나 갈래를 치면 새 장 글 칸에 커서가 들어가는데, 거기서 누른 Ctrl+Z가 글 칸에서 ‘되돌릴 것이 없습니다’로 끝나던 것.
  //   다시 하기는 이 칸에 다시 할 것이 없을 때만 바깥으로. undoOut { at(), undo(), redoAt(), redo() } — 부르는 쪽(tarae.js)이 앱 기록을 견줌
  function outUndo(E, re) {
    const O = E.undoOut; if (!O) return false;
    if (re) { if (E.redo.length || !(O.redoAt && O.redoAt())) return false; O.redo(); return true; }
    const top = E.hist[E.hist.length - 1]; const at = O.at ? O.at() : 0;
    if (!at || (top && (top.t || 0) >= at)) return false;
    O.undo(); return true;
  }

  // ---------- 저장 ----------
  function dirty(E) { E.isDirty = true; if (!E.oneLine) { status(E, '고치는 중'); clearTimeout(E.timer); E.timer = setTimeout(() => flush(E), 700); } if (E.onEdit) { try { E.onEdit(); } catch (e) { /* 바깥 막대 */ } } }   // 한 줄 칸은 바깥을 누르거나 Enter일 때 저장(칸 쪽 — 전처럼 고치기 한 번에 되돌리기 하나)
  async function flush(E) {
    clearTimeout(E.timer); if (!E.isDirty || E.saving) { if (E.isDirty && E.saving) E.again = true; return; }
    E.isDirty = false; E.saving = true; status(E, '저장 중…');
    const chars = E.count ? E.count(E.blocks) : countChars(E.blocks);   // v0.44 원고: 공백 포함(o.count)
    try { if (E.save) await E.save(clone(E.blocks), chars); else await Store.saveBody(E.wid, E.docId, clone(E.blocks), chars); E.chars = chars; status(E, `저장됨 · ${chars.toLocaleString('ko-KR')}자`); E.onSaved && E.onSaved(chars); peerSaved(E); }   // v1.10 비춤들도
    catch (e) { console.warn('saveBody', e); E.isDirty = true; status(E, '저장 못 함 — 다시 시도합니다'); setTimeout(() => flush(E), 3000); }
    finally { E.saving = false; if (E.again) { E.again = false; E.isDirty = true; flush(E); } }
  }
  const status = (E, t) => { if (E.statusEl) E.statusEl.textContent = t; };
  // 이 편집기 위에 뜬 것이 있나: 메뉴 · 색 창 · 이 편집기를 품지 않은 창(v0.39 — 게시판 카탈로그 창 안의 상세 설명 편집기는 제 창을 ‘위에 뜬 것’으로 치지 않는다. 숨겨 둔 설정 창도 빼고)
  const overlayOver = E => !!document.querySelector('.menu, .pick') || Array.from(document.querySelectorAll('.backdrop')).some(b => !b.hidden && !(E && E.host && b.contains(E.host)));

  // ---------- 편집 동작 ----------
  function syncFromDom(E, loc) { const neu = readRuns(loc.bt); if (JSON.stringify(neu) === JSON.stringify(mergeRuns(loc.b.runs))) return false; if (Date.now() - E.lastPush > 800 || E.lastEdited !== loc.b.id) push(E); E.lastEdited = loc.b.id; loc.b.runs = neu; dirty(E); return true; }
  function onInput(E, e) {
    if (E.composing || (e && e.isComposing)) { liveMenus(E); return; }   // 조합 중: 덩어리는 끝난 뒤에 읽고, 떠 있는 메뉴만 화면 글자로 거른다
    const loc = cur(E); if (!loc) return;
    syncFromDom(E, loc);
    if (E.oneLine && !txt(loc.b) && loc.bt.firstChild) loc.bt.replaceChildren();   // 한 줄 칸을 다 지우면 브라우저가 남긴 줄 바꿈까지 비움(자리 글이 다시 보이게)
    if (loc.b.type === 'code') { closeAt(E); return; }   // 코드 안에서는 대치·/ 메뉴·@·마크다운 단축 없음
    if (e && e.inputType === 'insertText' && e.data && loc.b.type !== 'hr') autoReplace(E, loc, e.data);
    const t = txt(loc.b), off = caretOffset(loc.bt);
    if (E.slash) { if (!t.startsWith('/')) closeSlash(E); else filterSlash(E, t.slice(1)); return; }
    if (t === '/' && loc.b.type !== 'hr' && !loc.cell && !E.oneLine) { openSlash(E, loc); return; }
    // @ 문서 찾기: 줄 맨 앞이나 빈칸·여는 괄호 뒤에서 @를 치면 (메일 주소 a@b에서는 열지 않음)
    if (E.at) atUpdate(E, loc);
    else if (e && e.inputType === 'insertText' && e.data && e.data.endsWith('@') && off != null && loc.b.type !== 'hr' && t[off - 1] === '@' && OPEN_CTX.test(t.slice(0, off - 1))) openAt(E, loc, off - 1);
    if (e && e.data === ' ' && off != null && !loc.cell && !E.oneLine) {
      // 마크다운 단축(v0.22, 작가 요청): > = 접은글, + · * = 불릿(- 는 줄표 글이 불릿이 되지 않게 바꾸지 않음), " = 인용(자동 대치로 “가 되어도)
      const m = t.slice(0, off).match(/^(#{1,3}|[*+]|\d+[.)]|\[\s?\]|>|"|“|---|―-)\s$/);
      if (m) { const k = m[1]; const type = k === '#' ? 'h1' : k === '##' ? 'h2' : k === '###' ? 'h3' : k === '>' ? 'toggle' : (k === '"' || k === '“') ? 'quote' : (k === '---' || k === '―-') ? 'hr' : /^\d/.test(k) ? 'number' : k.startsWith('[') ? 'check' : 'bullet'; push(E); const rest = sliceRuns(loc.b.runs, off); if (type === 'hr') { loc.b.type = 'hr'; setText(loc.b, ''); const nb = mk('p'); nb.runs = mergeRuns(rest); loc.arr.splice(loc.i + 1, 0, nb); render(E); focusBlock(E, nb.id, 0); } else { if (tgHead(loc.b, type)) loc.b.h = +type[1]; else { loc.b.type = type; delete loc.b.h; if (type !== 'toggle') delete loc.b.closed; } loc.b.runs = mergeRuns(rest); if (type !== 'check') delete loc.b.checked; render(E); focusBlock(E, loc.b.id, 0); } dirty(E); }   // v0.43: 접은글 제목 앞의 # · ## · ### = 접은글 그대로 제목 크기
    }
  }
  // 자동 대치: 방금 친 글자로 끝나는 규칙을 찾아 바꾼다(긴 규칙 먼저). 바꾼 직후 Ctrl+Z는 친 그대로 되돌린다
  function autoReplace(E, loc, data) {
    const rules = E.rules ? E.rules() : []; if (!rules.length) return false;
    const off = caretOffset(loc.bt); if (off == null) return false;
    const before = txt(loc.b).slice(0, off);
    for (const r of rules) {
      let s, e, to;
      if (r.sp) { if (!data.endsWith(' ') || !before.endsWith(r.from + ' ')) continue; s = off - r.from.length - 1; e = off - 1; to = r.to; }
      else { if (!before.endsWith(r.from)) continue; s = off - r.from.length; e = off; to = (r.from.length === 1 && r.to.length === 2) ? (OPEN_CTX.test(before.slice(0, s)) ? r.to[0] : r.to[1]) : r.to; }
      if (to === r.from) continue;
      push(E);
      const runs = loc.b.runs; const first = sliceRuns(runs, s, s + 1)[0]; const m = first ? marksOf(first) : {};
      loc.b.runs = mergeRuns([...sliceRuns(runs, 0, s), { ...m, t: to }, ...sliceRuns(runs, e)]);
      paintRuns(loc.bt, loc.b); setCaret(loc.bt, off - (e - s) + to.length); dirty(E); E.lastPush = 0;
      return true;
    }
    return false;
  }
  function onKey(E, e) {
    if (E.readOnly) return;
    if (E.slash) { const c = cur(E); if (!c || c.b.id !== E.slash.loc.b.id) closeSlash(E); else if (slashKey(E, e)) return; }
    if (E.at) { const c = cur(E); if (!c || c.b.id !== E.at.id) closeAt(E); else if (atKey(E, e)) return; }
    if (E.bsel && selKey(E, e)) return;
    if (E.xsel && xselKey(E, e)) return;   // 블록을 넘는 고르기(v0.42)
    const mod = e.ctrlKey || e.metaKey;
    if (mod && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === 'z' || k === 'y') { e.preventDefault(); e.stopPropagation(); const re = k === 'y' || e.shiftKey; if (outUndo(E, re)) return; if (re) redo(E); else undo(E); return; }
      if (k === 'b' || k === 'i' || k === 'u') { e.preventDefault(); if (anySel(E)) applyMark(E, k); return; }
      if (k === 'x' && e.shiftKey) { e.preventDefault(); if (anySel(E)) applyMark(E, 's'); return; }
      if (k === 'e' && !e.shiftKey) { e.preventDefault(); if (anySel(E)) applyMark(E, 'code'); return; }   // 고른 글자만 코드(노션과 같은 단축키)
      if (k === 'k') { e.preventDefault(); if (anySel(E)) askLink(E); return; }
      if (k === 'h' && e.shiftKey) { e.preventDefault(); if (!E.oneLine || anySel(E)) applyLastColor(E); return; }   // 최근에 쓴 색 다시(한 줄 칸은 글자색 · 형광만)
      if (E.oneLine) return;   // 한 줄 칸: 정렬 · 복제 · 블록 전부 고르기 같은 블록 일은 없음(Ctrl+A는 칸 안 글 전부)
      if (k === '1' || k === '2' || k === '3') { const loc = cur(E); if (loc) { e.preventDefault(); if (!loc.cell) setBlockStyle(E, [loc.b], 'align', { 1: null, 2: 'c', 3: 'r' }[k]); } return; }   // 표 칸 안에서는 정렬 없음
      if (k === 'd') { const loc = cur(E); if (loc) { e.preventDefault(); if (loc.cell) TableBlock.rowKey(tableApi(E), loc, 'dup'); else dupBlocks(E, [loc.b]); } return; }   // 칸 안 Ctrl+D = 줄 복제
      if (k === 'a') {   // 블록 글이 이미 다 골라져 있으면 두 번째 Ctrl+A = 블록 전부 고르기
        const info = selInfo(E); if (info && !info.collapsed && info.list.length === 1 && info.list[0].s === 0 && info.list[0].e >= txt(info.list[0].b).length) { e.preventDefault(); const all = flat(E.blocks); setSel(E, all[0].id, all[all.length - 1].id); }
        return;
      }
    }
    if (E.oneLine) { oneKey(E, e); return; }
    if (e.altKey && !mod && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { const loc = cur(E); if (loc) { e.preventDefault(); if (loc.cell) TableBlock.rowKey(tableApi(E), loc, e.key === 'ArrowUp' ? 'up' : 'down'); else moveBlocks(E, [loc.b], e.key === 'ArrowUp' ? -1 : 1, caretOffset(loc.bt) || 0); } return; }   // 칸 안 Alt+↑↓ = 줄 옮기기
    if (e.isComposing || e.keyCode === 229) return;
    const loc = cur(E); if (!loc) return;
    if (loc.cell && e.key !== 'Escape') { TableBlock.key(tableApi(E), e, loc); return; }   // 표 칸: Enter·Tab·화살표·Backspace는 표가(블록 쪼개기·합치기가 칸에 번지지 않게)
    const t = txt(loc.b), off = caretOffset(loc.bt);
    if (e.key === 'Enter') {
      e.preventDefault(); if (E.composing) return;
      if (mod && loc.b.type === 'toggle') { toggleOpen(E, loc.b); return; }   // Ctrl+Enter: 접기·펼치기
      const lineBreak = () => { push(E); insertAtCaret('\n'); const o2 = caretOffset(loc.bt); loc.b.runs = readRuns(loc.bt); paintRuns(loc.bt, loc.b); setCaret(loc.bt, o2); dirty(E); };
      if (loc.b.type === 'code') { if (e.shiftKey || mod) { push(E); const nb = mk('p'); loc.arr.splice(loc.i + 1, 0, nb); render(E); focusBlock(E, nb.id, 0); dirty(E); } else lineBreak(); return; }   // 코드 안 Enter는 줄 바꿈, Shift/Ctrl+Enter로 나감
      if (e.shiftKey && loc.b.type !== 'hr') { lineBreak(); return; }
      push(E);
      if (loc.b.type === 'hr') { const nb = mk('p'); loc.arr.splice(loc.i + 1, 0, nb); render(E); focusBlock(E, nb.id, 0); dirty(E); return; }
      if (LISTY[loc.b.type] || loc.b.type === 'quote' || CONT[loc.b.type]) { if (!t.trim() && !(loc.b.kids && loc.b.kids.length)) { if (loc.parent && loc.arr === loc.parent.kids) outdent(E, loc); else { loc.b.type = 'p'; delete loc.b.checked; delete loc.b.h; render(E); focusBlock(E, loc.b.id, 0); } dirty(E); return; } }
      // 접은글·콜아웃 안의 마지막 빈 글에서 Enter → 밖으로 나간다
      if (loc.b.type === 'p' && !t.trim() && !(loc.b.kids && loc.b.kids.length) && loc.parent && CONT[loc.parent.type] && loc.arr === loc.parent.kids && loc.i === loc.arr.length - 1) { outdent(E, loc); dirty(E); return; }
      const right = sliceRuns(loc.b.runs, off); loc.b.runs = mergeRuns(sliceRuns(loc.b.runs, 0, off));
      const nb = mk(LISTY[loc.b.type] ? loc.b.type : 'p'); nb.runs = mergeRuns(right);
      if (LISTY[loc.b.type] && loc.b.mk) nb.mk = loc.b.mk;   // 목록을 이어 가면 표시 색도 이어진다
      if (loc.b.type === 'bullet') { if (loc.b.bs) nb.bs = loc.b.bs; if (loc.b.bl) nb.bl = clone(loc.b.bl); }   // 불릿 모양도(불릿 만들기의 bl, 예전 bs)
      // 접은글(펼친)·콜아웃에서 Enter: 안에 새 글. 접힌 토글이면 아래 형제로
      const inside = CONT[loc.b.type] && !(loc.b.type === 'toggle' && loc.b.closed);
      const closedTg = loc.b.type === 'toggle' && loc.b.closed;
      if (inside || (loc.b.kids && loc.b.kids.length && !right.length && !closedTg)) loc.b.kids = [nb, ...(loc.b.kids || [])]; else loc.arr.splice(loc.i + 1, 0, nb);
      render(E); focusBlock(E, nb.id, 0); dirty(E); return;
    }
    if (e.key === 'Backspace' && !hasSelection()) {
      if (loc.b.type === 'hr') { e.preventDefault(); push(E); const all = visBlocks(E.blocks); const idx = all.indexOf(loc.b); loc.arr.splice(loc.i, 1); afterRemove(loc); if (!E.blocks.length) E.blocks = [mk('p')]; render(E); const prev = all[idx - 1] || visBlocks(E.blocks)[0]; focusBlock(E, prev.id); dirty(E); return; }
      if (off !== 0) return;
      e.preventDefault(); push(E);
      if (loc.b.type !== 'p') { loc.b.type = 'p'; delete loc.b.checked; delete loc.b.h; render(E); focusBlock(E, loc.b.id, 0); dirty(E); return; }
      if (loc.parent && loc.arr === loc.parent.kids) { outdent(E, loc); dirty(E); return; }
      if (loc.parent && loc.parent.type === 'cols') {   // 단의 첫 블록: 비어 있고 다른 블록이 있으면 지우고, 아니면 그대로(단끼리는 합치지 않음)
        if (loc.i > 0) { const pv = loc.arr[loc.i - 1]; if (EDITLESS[pv.type] || pv.type === 'hr') return; const pl = txt(pv).length; pv.runs = mergeRuns([...pv.runs, ...loc.b.runs]); if (loc.b.kids && loc.b.kids.length) pv.kids = [...(pv.kids || []), ...loc.b.kids]; loc.arr.splice(loc.i, 1); render(E); focusBlock(E, pv.id, pl); dirty(E); }
        else if (!t && loc.arr.length > 1) { loc.arr.splice(0, 1); render(E); focusBlock(E, loc.arr[0].id, 0); dirty(E); }
        return;
      }
      const all = visBlocks(E.blocks); const idx = all.indexOf(loc.b); const prev = all[idx - 1];
      if (!prev) { if (!t && E.blocks.length > 1) { loc.arr.splice(loc.i, 1); render(E); focusBlock(E, visBlocks(E.blocks)[0].id, 0); dirty(E); } return; }
      if (prev.type === 'hr') { const pl = locate(E.blocks, prev.id); pl.arr.splice(pl.i, 1); render(E); focusBlock(E, loc.b.id, 0); dirty(E); return; }
      if (EDITLESS[prev.type] || prev.type === 'code') { if (!t && !(loc.b.kids && loc.b.kids.length)) { loc.arr.splice(loc.i, 1); afterRemove(loc); render(E); focusBlock(E, prev.id); dirty(E); } return; }   // 단·북마크·코드 앞에서는 합치지 않는다
      const pl = txt(prev).length; prev.runs = mergeRuns([...prev.runs, ...loc.b.runs]);
      if (loc.b.kids && loc.b.kids.length) prev.kids = [...(prev.kids || []), ...loc.b.kids];
      loc.arr.splice(loc.i, 1); afterRemove(loc); render(E); focusBlock(E, prev.id, pl); dirty(E); return;
    }
    if (e.key === 'Delete' && !hasSelection() && off === t.length) {
      const all = visBlocks(E.blocks); const idx = all.indexOf(loc.b); const next = all[idx + 1]; if (!next) return;
      if (EDITLESS[next.type] || next.type === 'code' || (next.type !== 'hr' && locate(E.blocks, next.id).arr !== loc.arr && !(loc.b.kids && loc.b.kids[0] === next))) return;   // 다른 줄(단 안·형제 밖)의 블록은 당겨 오지 않는다
      e.preventDefault(); push(E); const nl = locate(E.blocks, next.id);
      if (next.type === 'hr') { nl.arr.splice(nl.i, 1); render(E); focusBlock(E, loc.b.id, off); dirty(E); return; }
      loc.b.runs = mergeRuns([...loc.b.runs, ...next.runs]); if (next.kids && next.kids.length) loc.b.kids = [...(loc.b.kids || []), ...next.kids]; nl.arr.splice(nl.i, 1); afterRemove(nl); render(E); focusBlock(E, loc.b.id, off); dirty(E); return;
    }
    if (e.key === 'Tab') { e.preventDefault(); if (loc.b.type === 'code' && !e.shiftKey) { push(E); insertAtCaret('  '); const o2 = caretOffset(loc.bt); loc.b.runs = readRuns(loc.bt); paintRuns(loc.bt, loc.b); setCaret(loc.bt, o2); dirty(E); return; } push(E); if (e.shiftKey) outdent(E, loc); else indent(E, loc); dirty(E); return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const sel = window.getSelection(); const r = sel.getRangeAt(0).cloneRange(); if (!e.shiftKey) r.collapse(false); let rect = r.getBoundingClientRect(); if (!rect.height) rect = loc.bt.getBoundingClientRect();
      const fb = e.shiftKey ? (blockAt(E, sel.focusNode) || loc) : loc;   // Shift일 때는 선택의 움직이는 끝이 있는 블록
      const br = fb.bt.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(fb.bt).lineHeight) || 28;
      const all = visBlocks(E.blocks); const idx = all.indexOf(fb.b);
      const atTop = rect.top - br.top < lh * 0.7, atBottom = br.bottom - rect.bottom < lh * 0.7;
      if (e.shiftKey) { if ((e.key === 'ArrowUp' && atTop) || (e.key === 'ArrowDown' && atBottom)) { e.preventDefault(); setSel(E, fb.b.id); } return; }   // 첫·끝 줄에서 Shift+↑↓ → 이 블록을 통째로
      if (e.key === 'ArrowUp' && atTop && idx > 0) { e.preventDefault(); goNeighbor(E, all, idx, -1); }
      if (e.key === 'ArrowDown' && atBottom && idx < all.length - 1) { e.preventDefault(); goNeighbor(E, all, idx, 1); }
      return;
    }
    // ←→: 블록의 맨 앞·맨 끝에서 앞·뒤 블록으로 (노션처럼; 단 사이도 이렇게 건넌다)
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.shiftKey && !e.altKey && !hasSelection()) {
      const all = visBlocks(E.blocks); const idx = all.indexOf(loc.b);
      if (e.key === 'ArrowLeft' && off === 0 && idx > 0) { e.preventDefault(); goNeighbor(E, all, idx, -1); }
      if (e.key === 'ArrowRight' && off === t.length && idx < all.length - 1) { e.preventDefault(); goNeighbor(E, all, idx, 1); }
      return;
    }
    if (e.key === 'Escape') {
      if (overlayOver(E)) return;   // 떠 있는 메뉴·창이 먼저 닫힌다
      e.stopPropagation();
      if (E.slash) closeSlash(E); else if (E.pop) closePop(E); else if (E.bubble && !E.bubble.hidden) hideBubble(E);
      else setSel(E, loc.cell ? loc.tb.id : loc.b.id);   // 커서만 있을 때 Esc → 이 블록(칸이면 표 통째)을 고른다(한 번 더 Esc면 풀림, 그다음 Esc는 문서 닫기)
    }
  }
  // 한 줄 칸의 키(v0.50): Enter = 칸 쪽 일(다음 칸 · 저장) · Shift+Enter = breaks면 칸 안 줄 바꿈 · Esc = 작은 창 → 꾸밈 막대 → 칸 쪽 일(고치기 전으로).
  // 나머지(←→↑↓ · Backspace · Delete · Tab)는 브라우저 그대로 — 블록을 합치거나 나누지 않고, Tab은 다음 칸으로
  function oneKey(E, e) {
    if (e.isComposing || e.keyCode === 229) return;
    const loc = cur(E);
    if (e.key === 'Enter') {
      e.preventDefault(); if (E.composing || !loc) return;
      if (e.shiftKey) { if (E.breaks) { push(E); insertAtCaret('\n'); const o2 = caretOffset(loc.bt); loc.b.runs = readRuns(loc.bt); paintRuns(loc.bt, loc.b); setCaret(loc.bt, o2); dirty(E); } return; }
      if (E.onEnter) E.onEnter(e); return;
    }
    if (e.key === 'Escape') {
      if (overlayOver(E)) return; e.preventDefault(); e.stopPropagation();
      if (E.pop) closePop(E); else if (E.bubble && !E.bubble.hidden) hideBubble(E); else if (E.onEsc) E.onEsc(e);
    }
  }
  // 앞·뒤 블록으로 커서 옮기기. 단 묶음 블록은 지나치고(안의 첫·끝 글로), 글 없는 블록(북마크)은 통째로 고른다
  function goNeighbor(E, all, idx, dir) {
    let j = idx + dir; while (all[j] && all[j].type === 'cols') j += dir;
    const nb = all[j]; if (!nb) return;
    if (nb.type === 'table') { TableBlock.norm(nb); TableBlock.focusCell(tableApi(E), nb, dir < 0 ? nb.rows.length - 1 : 0, dir < 0 ? TableBlock.ncols(nb) - 1 : 0, dir < 0 ? 'end' : 'start'); return; }   // 위에서 오면 첫 칸, 아래에서 오면 마지막 칸
    if (EDITLESS[nb.type]) { setSel(E, nb.id); const d = blkEl(E, nb.id); if (d) d.scrollIntoView({ block: 'nearest' }); return; }
    if (dir < 0) focusBlock(E, nb.id); else focusBlock(E, nb.id, 0);
  }
  // ---------- 여러 블록 고르기 ----------
  // E.bsel = { anchor, focus } (블록 id). 범위 = 평평한 차례에서 anchor..focus 사이 전부(자식 포함)
  function selIds(E) { if (!E.bsel) return []; const all = flat(E.blocks); let a = all.findIndex(b => b.id === E.bsel.anchor), f = all.findIndex(b => b.id === E.bsel.focus); if (a < 0 || f < 0) return []; if (a > f) [a, f] = [f, a]; return all.slice(a, f + 1).map(b => b.id); }
  function selBlocks(E) { const ids = new Set(selIds(E)); return flat(E.blocks).filter(b => ids.has(b.id)); }
  // 겉 블록: 부모가 같이 골라지지 않은 것(자식은 부모를 따라간다)
  function selTop(E) { const ids = new Set(selIds(E)); const out = []; const rec = (arr, inSel) => { for (const b of arr) { const s = ids.has(b.id); if (s && !inSel) out.push(b); for (const a of kidsLists(b)) rec(a, s || inSel); } }; rec(E.blocks, false); return out; }
  function paintSel(E) { const ids = new Set(selIds(E)); E.selSet = ids; $$('.blk', E.host).forEach(d => d.classList.toggle('bsel', ids.has(d.dataset.id))); E.host.classList.toggle('selmode', !!E.bsel); showSelBar(E); }
  function setSel(E, anchor, focus) {
    if (E.readOnly) return; clearXsel(E); E.bsel = { anchor, focus: focus || anchor };
    const sel = window.getSelection(); if (sel) sel.removeAllRanges(); hideBubble(E); closeSlash(E); closeAt(E); E.savedSel = null;
    E.host.focus({ preventScroll: true }); paintSel(E);
    if (!E.selHinted) { E.selHinted = true; U.toast('블록을 골랐습니다. Shift+↑↓나 다른 손잡이로 범위를 늘리고, Esc로 풉니다. 아래 막대로 한꺼번에 꾸밉니다.', 4200); }
  }
  function clearSel(E, focusId, off) {
    if (!E.bsel) return; E.bsel = null; paintSel(E); if (!focusId) return;
    const loc = locate(E.blocks, focusId);
    if (loc && EDITLESS[loc.b.type]) {   // 글 없는 블록(단·북마크)을 풀 때는 그 뒤(없으면 앞)의 글 블록에 커서를 둔다
      const vis = visBlocks(E.blocks).filter(b => !EDITLESS[b.type]); const all = visBlocks(E.blocks); const i = all.indexOf(loc.b);
      const after = all.slice(i + 1).find(b => !EDITLESS[b.type]), before = all.slice(0, i).reverse().find(b => !EDITLESS[b.type]);
      if (after) focusBlock(E, after.id, 0); else if (before) focusBlock(E, before.id); else E.host.focus({ preventScroll: true });
      return;
    }
    focusBlock(E, focusId, off);
  }
  // 포인터 자리의 블록(끌어서 고르기): 위에서부터 그 y보다 위에 시작하는 마지막 블록
  function blockAtY(E, y) { const ds = $$('.blk', E.host).filter(d => d.offsetHeight > 0); let hit = null; for (const d of ds) { const r = d.getBoundingClientRect(); if (r.top <= y) hit = d; else break; } return (hit || ds[0] || null) && (hit || ds[0]).dataset.id; }
  // 고른 상태의 키. true면 처리함
  function selKey(E, e) {
    const mod = e.ctrlKey || e.metaKey; const k = e.key.toLowerCase(); const ids = selIds(E); if (!ids.length) { E.bsel = null; return false; }
    const all = flat(E.blocks); const first = all.find(b => b.id === ids[0]), last = all.find(b => b.id === ids[ids.length - 1]);
    const tops = selTop(E);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); const f = E.bsel.focus; clearSel(E, f); return true; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault(); const dir = e.key === 'ArrowUp' ? -1 : 1;
      if (e.altKey) { moveBlocks(E, tops, dir); return true; }
      if (e.shiftKey) { const fi = all.findIndex(b => b.id === E.bsel.focus); const ni = Math.max(0, Math.min(all.length - 1, fi + dir)); setSel(E, E.bsel.anchor, all[ni].id); const d = blkEl(E, all[ni].id); if (d) d.scrollIntoView({ block: 'nearest' }); return true; }
      // 고른 채 ↑↓: 범위의 바로 앞·뒤 블록으로. 그것이 글 없는 블록이면 그것을 통째로 고른다
      const vis = visBlocks(E.blocks); const edge = dir < 0 ? first : last; const vi = vis.indexOf(edge); const nb = vis[vi + dir];
      if (!nb) { clearSel(E, edge.id, dir < 0 ? 0 : undefined); return true; }
      if (EDITLESS[nb.type]) { setSel(E, nb.id); const d = blkEl(E, nb.id); if (d) d.scrollIntoView({ block: 'nearest' }); return true; }
      clearSel(E, nb.id, dir < 0 ? undefined : 0); return true;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); clearSel(E, e.key === 'ArrowLeft' ? first.id : last.id, e.key === 'ArrowLeft' ? 0 : undefined); return true; }
    if (e.key === 'Enter') { e.preventDefault(); if (EDITLESS[last.type]) { const l = locate(E.blocks, last.id); push(E); const nb = mk('p'); l.arr.splice(l.i + 1, 0, nb); E.bsel = null; render(E); focusBlock(E, nb.id, 0); dirty(E); } else clearSel(E, last.id); return true; }   // 단·북마크를 고른 채 Enter → 그 아래 새 글
    if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); delBlocks(E, tops); return true; }
    if (e.key === 'Tab') { e.preventDefault(); if (e.shiftKey) outdentBlocks(E, tops); else indentBlocks(E, tops); return true; }
    if (mod && (k === 'b' || k === 'i' || k === 'u')) { e.preventDefault(); applyMarkBlocks(E, selBlocks(E), k); return true; }
    if (mod && e.shiftKey && k === 'x') { e.preventDefault(); applyMarkBlocks(E, selBlocks(E), 's'); return true; }
    if (mod && !e.shiftKey && k === 'e') { e.preventDefault(); applyMarkBlocks(E, selBlocks(E), 'code'); return true; }
    if (mod && (k === '1' || k === '2' || k === '3')) { e.preventDefault(); setBlockStyle(E, selBlocks(E), 'align', { 1: null, 2: 'c', 3: 'r' }[k]); return true; }
    if (mod && e.shiftKey && k === 'h') { e.preventDefault(); applyLastColor(E); return true; }
    if (mod && k === 'd') { e.preventDefault(); dupBlocks(E, tops); return true; }
    if (mod && k === 'a') { e.preventDefault(); setSel(E, all[0].id, all[all.length - 1].id); return true; }
    if (mod && (k === 'c' || k === 'x' || k === 'v')) return true;   // copy·cut·paste 이벤트가 처리한다 (wire, onPaste)
    if (mod && (k === 'z' || k === 'y')) return false;   // 되돌리기는 아래 공통 처리로
    if (e.key.length === 1 && !mod) { e.preventDefault(); return true; }   // 고른 채로 글자를 치면 아무 일도 없음
    return false;
  }
  // 고른 블록 막대(아래 가운데): 개수 · 굵게 기울임 밑줄 취소 · 꾸미기… · 복제 · 위아래 · 지우기 · 풀기
  function showSelBar(E) {
    const n = E.bsel ? selIds(E).length : 0;
    if (!n) { if (E.selbar) { E.selbar.remove(); E.selbar = null; } return; }
    if (!E.selbar) {
      E.selbar = el(`<div class="bselbar" role="toolbar" aria-label="고른 블록"><b class="cnt"></b><button data-a="b" title="굵게 (Ctrl+B)"><b>B</b></button><button data-a="i" title="기울임 (Ctrl+I)"><i>I</i></button><button data-a="u" title="밑줄 (Ctrl+U)"><u>U</u></button><button data-a="s" title="취소선"><s>S</s></button><i class="sep"></i><button data-a="menu" title="종류·정렬·색">${Icons.ui('palette')}<span>꾸미기…</span></button><i class="sep"></i><button data-a="dup" title="복제 (Ctrl+D)">${Icons.ui('copy')}</button><button data-a="up" title="위로 (Alt+↑)">${Icons.ui('up')}</button><button data-a="down" title="아래로 (Alt+↓)">${Icons.ui('down')}</button><button data-a="del" class="danger" title="지우기 (Backspace)">${Icons.ui('trash')}</button><i class="sep"></i><button data-a="x" title="풀기 (Esc)">${Icons.ui('x')}</button></div>`);
      document.body.appendChild(E.selbar);
      E.selbar.addEventListener('pointerdown', e => e.preventDefault());
      E.selbar.addEventListener('click', e => {
        const btn = e.target.closest('button[data-a]'); if (!btn || !E.bsel) return; const a = btn.dataset.a; const tops = selTop(E);
        if (a === 'b' || a === 'i' || a === 'u' || a === 's') applyMarkBlocks(E, selBlocks(E), a);
        else if (a === 'menu') { const p = blockMenu(E, tops, btn); p._anchor = btn; }
        else if (a === 'dup') dupBlocks(E, tops); else if (a === 'up') moveBlocks(E, tops, -1); else if (a === 'down') moveBlocks(E, tops, 1); else if (a === 'del') delBlocks(E, tops);
        else if (a === 'x') { const f = E.bsel.focus; clearSel(E, f); }
      });
      E.onResize = () => placeSelBar(E); window.addEventListener('resize', E.onResize);
    }
    $('.cnt', E.selbar).textContent = `블록 ${n}개`; placeSelBar(E);
  }
  function placeSelBar(E) { if (!E.selbar) return; const box = (scrollBox(E.host) || document.body).getBoundingClientRect(); const w = E.selbar.offsetWidth || 400; const cx = Math.max(8 + w / 2, Math.min(innerWidth - 8 - w / 2, box.left + box.width / 2)); E.selbar.style.left = cx + 'px'; E.selbar.style.bottom = Math.max(8, innerHeight - box.bottom + 12) + 'px'; }
  // 블록 복사·붙이기(앱 안에서는 블록 그대로, 바깥으로는 글자만)
  let CLIP = null;
  function pasteBlocks(E, afterId) {
    if (!CLIP) return false; const loc = locate(E.blocks, afterId); if (!loc) return false; push(E);
    const copies = CLIP.blocks.map(reid);
    if (loc.b.type === 'p' && !txt(loc.b) && !(loc.b.kids && loc.b.kids.length)) loc.arr.splice(loc.i, 1, ...copies); else loc.arr.splice(loc.i + 1, 0, ...copies);
    E.bsel = null; render(E); setSel(E, copies[0].id, flat(copies).pop().id); dirty(E); return true;
  }
  function indent(E, loc) { if (loc.i === 0) return; const prev = loc.arr[loc.i - 1]; if (prev.type === 'hr' || EDITLESS[prev.type]) return; const off = caretOffset(loc.bt); loc.arr.splice(loc.i, 1); afterRemove(loc); prev.kids = prev.kids || []; prev.kids.push(loc.b); if (prev.type === 'toggle') delete prev.closed; render(E); focusBlock(E, loc.b.id, off); }
  function outdent(E, loc) { if (!loc.parent) return; const off = caretOffset(loc.bt) || 0; const pl = locate(E.blocks, loc.parent.id); loc.arr.splice(loc.i, 1); afterRemove(loc); pl.arr.splice(pl.i + 1, 0, loc.b); render(E); focusBlock(E, loc.b.id, off); }
  function onPaste(E, e) {
    const cd = e.clipboardData || window.clipboardData;
    if (E.oneLine) {   // 한 줄 칸: 글자만(그림 · 블록은 붙이지 않음) — 줄 바꿈은 빈칸으로, breaks면 한 줄 바꿈으로
      e.preventDefault(); const raw = cd ? cd.getData('text/plain') : ''; const loc = cur(E); if (!raw || !loc) return;
      const t1 = E.breaks ? raw.replace(/\r/g, '').replace(/\n\s*\n+/g, '\n') : raw.replace(/\s*[\r\n]+\s*/g, ' ');
      push(E); insertAtCaret(t1); const o = caretOffset(loc.bt); loc.b.runs = readRuns(loc.bt); paintRuns(loc.bt, loc.b); setCaret(loc.bt, o); dirty(E); return;
    }
    if (E.xsel) deleteXsel(E);   // 블록을 넘는 고르기: 지운 자리에 붙인다
    const files = cd && cd.files ? Array.from(cd.files).filter(f => /^image\//.test(f.type)) : [];
    if (files.length) { e.preventDefault(); let loc = cur(E) || (E.bsel ? locate(E.blocks, selIds(E).slice(-1)[0]) : null); if (loc && loc.cell) loc = loc.tl; if (loc) insertImages(E, loc, files); return; }   // 그림 붙여 넣기(표 칸이면 표 아래에)
    const text = cd.getData('text/plain'); if (text == null) return;
    e.preventDefault();
    if (E.bsel) {   // 블록을 고른 채 붙이기: 고른 범위 뒤에 블록으로
      const ids = selIds(E); const lastId = ids[ids.length - 1]; if (!lastId) return;
      if (CLIP && CLIP.blocks && sameText(text, CLIP.text)) { pasteBlocks(E, lastId); return; }
      const loc = locate(E.blocks, lastId); if (!loc) return; push(E); const nbs = text.replace(/\r/g, '').split('\n').map(l => mk('p', l)); loc.arr.splice(loc.i + 1, 0, ...nbs); E.bsel = null; render(E); setSel(E, nbs[0].id, nbs[nbs.length - 1].id); dirty(E); return;
    }
    const loc = cur(E); if (!loc || loc.b.type === 'hr') return;
    if (loc.cell) { TableBlock.paste(tableApi(E), loc, text); return; }   // 표 칸: 탭이 든 글은 칸칸이, 그 밖에는 칸 안에 글자로
    if (CLIP && CLIP.frag && sameText(text, CLIP.text) && pasteFrag(E, loc)) return;   // 블록을 넘어 고른 글자(v0.42)면 블록 모양째 이어 붙임
    if (CLIP && CLIP.blocks && sameText(text, CLIP.text)) { pasteBlocks(E, loc.b.id); return; }   // 이 앱에서 복사한 블록이면 블록째
    if (/^https?:\/\/\S+$/i.test(text.trim()) && loc.b.type === 'p' && !txt(loc.b)) {   // 빈 글에 주소만 붙이면: 북마크로 할지 묻는다
      const r = loc.bt.getBoundingClientRect();
      U.menu([{ header: text.trim().slice(0, 60) }, { id: 'bm', label: '북마크 카드로', icon: 'clip' }, { id: 'txt', label: '글자로 붙이기', icon: 'lines' }], r.left, r.bottom + 4).then(async a => {
        if (a === 'bm') { let title = ''; try { title = new URL(text.trim()).hostname.replace(/^www\./, ''); } catch (x) { } push(E); const nb = { id: U.uid(), type: 'bookmark', runs: [{ t: '' }], url: text.trim(), title, desc: '', mode: 'card' }; const l2 = locate(E.blocks, loc.b.id); if (l2) { l2.arr.splice(l2.i, 1, nb); render(E); setSel(E, nb.id); dirty(E); } }
        else if (a === 'txt') { push(E); loc.b.runs = [{ t: text.trim(), link: text.trim() }]; const bt = btOf(E, loc.b.id); if (bt) { paintRuns(bt, loc.b); setCaret(bt, txt(loc.b).length); } dirty(E); }
      });
      return;
    }
    push(E);
    const lines = text.replace(/\r/g, '').split('\n');
    if (lines.length === 1) { insertAtCaret(lines[0]); const o = caretOffset(loc.bt); loc.b.runs = readRuns(loc.bt); paintRuns(loc.bt, loc.b); setCaret(loc.bt, o); dirty(E); return; }
    let off = caretOffset(loc.bt) || 0; const si = selInfo(E);
    if (si && !si.collapsed && !si.x && si.list.length === 1 && si.list[0].b === loc.b) { const x = si.list[0]; loc.b.runs = mergeRuns([...sliceRuns(loc.b.runs, 0, x.s), ...sliceRuns(loc.b.runs, x.e)]); off = x.s; }   // v0.42: 여러 줄을 붙일 때 고른 글자가 남던 것 — 먼저 지움
    const right = sliceRuns(loc.b.runs, off);
    loc.b.runs = mergeRuns([...sliceRuns(loc.b.runs, 0, off), { t: lines[0] }]); let at = loc.i + 1, last = loc.b;
    for (let i = 1; i < lines.length; i++) { const nb = mk('p', lines[i]); if (i === lines.length - 1) nb.runs = mergeRuns([...nb.runs, ...right]); loc.arr.splice(at++, 0, nb); last = nb; }
    render(E); focusBlock(E, last.id, lines[lines.length - 1].length); dirty(E);
  }

  // ---------- 글자 꾸밈 ----------
  // 고른 범위(info.list: 블록별 s~e)에 꾸밈을 입히는 알맹이. 되돌리기 기록·저장은 밖에서
  function applyMarkTo(E, list, key, val) {
    for (const x of list) {
      const len = txt(x.b).length; const L = x.s > 0 ? sliceRuns(x.b.runs, 0, x.s) : [], R = x.e < len ? sliceRuns(x.b.runs, x.e) : [];
      const M = sliceRuns(x.b.runs, x.s, x.e).map(r => { const m = { ...marksOf(r), t: r.t }; if (val === null || val === false) delete m[key]; else m[key] = val; if (key === 'link' && val) delete m.doc; if (key === 'doc' && val) delete m.link; return m; });
      x.b.runs = mergeRuns([...L, ...M, ...R]); const bt = btOf(E, x.b.id); if (bt) paintRuns(bt, x.b);
    }
  }
  // v0.43(작가 10/24 01:34 ‘모아서 굵게 — 한 번 더 누르면 안 풀림’): 고른 글자가 없는 조각(사이의 빈 줄 · 끝 블록 맨 앞에서 끝난 고르기)은 셈에서 뺀다 — 전에는 빈 조각 때문에 늘 ‘켜기’가 됐다
  const toggleVal = (list, key) => { const xs = list.filter(x => x.e > x.s); return !xs.length || !xs.every(x => { const rs = sliceRuns(x.b.runs, x.s, x.e); return rs.length && rs.every(r => r[key]); }); };
  // key의 값: undefined = 켜고 끄기(굵게 등), null = 지우기, 그 밖은 그 값으로
  // 최근에 쓴 색(Ctrl+Shift+H로 다시): 글자색·형광은 글자에, 블록 글자색·바탕은 블록에
  let LAST_TEXT = null, LAST_BLOCK = null;
  function applyLastColor(E) {
    if (E.bsel) { if (!LAST_BLOCK) { U.toast('최근에 쓴 블록 색이 없습니다.'); return; } setBlockStyle(E, selBlocks(E), LAST_BLOCK.key, LAST_BLOCK.val); return; }
    if (anySel(E)) { if (!LAST_TEXT) { U.toast('최근에 쓴 글자색·형광이 없습니다.'); return; } applyMark(E, LAST_TEXT.key, LAST_TEXT.val); return; }
    const loc = cur(E); if (!loc) return; if (!LAST_BLOCK) { U.toast('최근에 쓴 블록 색이 없습니다. 손잡이 메뉴에서 색을 고르면 기억합니다.'); return; } if (loc.cell) { setCellStyle(E, [loc.b], LAST_BLOCK.key, LAST_BLOCK.val); return; } setBlockStyle(E, [loc.b], LAST_BLOCK.key, LAST_BLOCK.val);
  }
  function applyMark(E, key, value) {
    const info = E.savedSel || selInfo(E); if (!info || info.collapsed || !info.list.length) return;
    push(E);
    if ((key === 'c' || key === 'h') && value) LAST_TEXT = { key, val: value };
    applyMarkTo(E, info.list, key, value === undefined ? toggleVal(info.list, key) : value);
    reselect(E, info); E.savedSel = null;
    dirty(E); showBubble(E);
  }
  // 꾸민 뒤 고르기를 그대로 다시: 블록을 넘는 고르기면 그 방향째, 아니면 브라우저 고르기
  function reselect(E, info) { if (info.x) { setXsel(E, info.xa, info.xf); return; } const f = info.list[0], l = info.list[info.list.length - 1]; setRange(E, f.b.id, f.s, l.b.id, l.e); }
  // 블록 통째(여러 블록 고른 상태)에 꾸밈
  function applyMarkBlocks(E, blocks, key, value) {
    const list = blocks.filter(b => b.type !== 'hr' && txt(b)).map(b => ({ b, s: 0, e: txt(b).length })); if (!list.length) return;
    push(E); applyMarkTo(E, list, key, value === undefined ? toggleVal(list, key) : value); dirty(E);
  }
  // 색 고르기 창을 열어 두고 실시간으로 미리 보이기: 취소하면 원래대로(되돌리기에 안 남음), 적용하면 한 번의 되돌리기로
  function pickMarkColor(E, key, anchorRect, title) {
    const info = E.savedSel || selInfo(E); if (!info || info.collapsed || !info.list.length) return;
    const orig = info.list.map(x => ({ b: x.b, runs: clone(x.b.runs) }));
    const restore = () => { for (const o of orig) { o.b.runs = clone(o.runs); const bt = btOf(E, o.b.id); if (bt) paintRuns(bt, o.b); } };
    const m = marksAtSel(E) || {}; const f = info.list[0], l = info.list[info.list.length - 1];
    Picker.open({ x: anchorRect.left, y: anchorRect.bottom + 8, value: /^#/.test(m[key] || '') ? m[key] : (key === 'c' ? '#3A5BA0' : '#F2D56B'), alpha: key === 'h', title,
      onPreview: v => { restore(); applyMarkTo(E, info.list, key, v); },
      onCancel: () => { restore(); reselect(E, info); E.savedSel = null; showBubble(E); },
      onPick: v => { restore(); E.savedSel = info; applyMark(E, key, v); } });
  }
  function clearMarks(E) { const info = E.savedSel || selInfo(E); if (!info || info.collapsed) return; push(E); for (const x of info.list) { const len = txt(x.b).length; const M = sliceRuns(x.b.runs, x.s, x.e).map(r => ({ t: r.t })); x.b.runs = mergeRuns([...(x.s > 0 ? sliceRuns(x.b.runs, 0, x.s) : []), ...M, ...(x.e < len ? sliceRuns(x.b.runs, x.e) : [])]); const bt = btOf(E, x.b.id); if (bt) paintRuns(bt, x.b); } reselect(E, info); E.savedSel = null; dirty(E); showBubble(E); }
  // 바탕글로(v0.54): 글자 꾸밈을 지우고, 고른 글이 걸친 블록을 ‘글’로(제목 · 작은 글 · 대사 · 인용 … → 글, 정렬 · 글자색 · 바탕 · 표시 색 · 블록만 둔 간격도 풀림) — 그 문서의 바탕글 스타일 모양이 된다
  function clearAll(E) {
    const info = E.savedSel || selInfo(E); if (!info || info.collapsed || !info.list.length) { needText(); return; }
    const blocks = []; info.list.forEach(x => { if (!blocks.includes(x.b)) blocks.push(x.b); });
    clearMarks(E);
    let ch = false;
    for (const b of blocks) { if (EDITLESS[b.type] || b.type === 'hr' || b.type === 'image') continue; if (b.type !== 'p') { b.type = 'p'; delete b.h; delete b.checked; delete b.closed; delete b.icon; delete b.noIcon; ch = true; } for (const k of ['align', 'c', 'bg', 'mk', 'o', 'bs', 'bl']) if (b[k] != null) { delete b[k]; ch = true; } }
    if (!ch) return;
    render(E); try { reselect(E, info); } catch (e) { } dirty(E); showBubble(E);
  }
  function marksAtSel(E) { const info = selInfo(E); if (!info || !info.list.length) return {}; const x = info.list.find(y => y.e > y.s) || info.list[0]; const rs = sliceRuns(x.b.runs, x.s, Math.max(x.s + 1, x.e)); return rs[0] ? marksOf(rs[0]) : {}; }
  const keepSel = E => { const info = selInfo(E); if (info && !info.collapsed) E.savedSel = info; };
  async function askLink(E) {
    keepSel(E); const m = marksAtSel(E);
    const v = await U.prompt('링크 주소', '주소 (https://…)', m.link || 'https://');
    if (v === null) { E.savedSel = null; return; }
    if (!v) { applyMark(E, 'link', null); return; }
    applyMark(E, 'link', /^(https?:\/\/|mailto:)/i.test(v) ? v : 'https://' + v);
  }
  const docIco = k => (typeof Catalog !== 'undefined' ? Catalog.icon(k || 'doc', 'ic') : Icons.svg(k || 'doc', 'ic'));   // v0.51 화(원고 페이지 그림 pages)도
  async function askDocLink(E) {
    keepSel(E); const docs = (E.docs ? E.docs() : []).filter(d => d.id !== E.docId); let picked = null;
    const v = await U.dialog({ title: '문서 링크', text: '이 글자를 누르면 그 문서로 갑니다. 문서의 연결 배지에도 셉니다.', fields: [{ id: 'q', label: '찾기', placeholder: '문서 이름' }], body: '<div class="dlist" id="dl-list"></div>', ok: '잇기', onMount: (d, done) => {
      const list = d.querySelector('#dl-list'), q = d.querySelector('#f-q');
      const draw = () => { const sq = (q.value || '').trim(); const rows = (sq ? Hangul.filter(sq, docs, x => ({ names: [x.name] })) : docs).slice(0, 80); list.innerHTML = rows.map(x => `<button type="button" class="drow ${picked === x.id ? 'on' : ''}" data-id="${esc(x.id)}">${docIco(x.icon)}<span>${esc(x.name)}</span><small>${esc(x.where || '')}</small></button>`).join('') || '<div class="hint">맞는 문서가 없습니다</div>'; list.querySelectorAll('.drow').forEach(b => { b.addEventListener('click', () => { picked = b.dataset.id; draw(); }); b.addEventListener('dblclick', () => done({ pick: b.dataset.id })); }); };
      q.addEventListener('input', draw); draw(); setTimeout(() => q.focus(), 0);
    } });
    if (!v) { E.savedSel = null; return; }
    const id = v.pick || picked; if (!id) { E.savedSel = null; U.toast('이을 문서를 고르지 않았습니다.'); return; }
    applyMark(E, 'doc', id); E.onDocLinked && E.onDocLinked(id);
  }
  // 꾸밈 막대
  function bubbleHtml() {
    return `<button data-a="type" class="tyb" title="블록 종류 — 블록 전체가 바뀜 (고른 글자만은 H)"><span class="tyi">${Icons.ui('type')}</span><span class="tyn">글</span><span class="cv"></span></button><i class="sep"></i><button data-a="bius" title="글자 모양 — 굵게·기울임·밑줄·취소선 (Ctrl+B·I·U, Ctrl+Shift+X)"><b class="hdb">B</b><span class="cv"></span></button>
      <button data-a="hd" title="H — 고른 글자만 제목 1~3 크기로 (블록 전체는 맨 앞 '블록:')"><b class="hdb">H</b><span class="cv"></span></button><button data-a="font" title="글꼴">가<span class="cv"></span></button><button data-a="sz+" title="글자 크게 (2px)">가<small>+</small></button><button data-a="sz-" title="글자 작게 (2px)">가<small>−</small></button><button data-a="pal" class="palb" title="개별 스타일 편집">${Icons.ui('pal')}<span class="cT">개별</span></button><i class="sep"></i>
      <button data-a="color" title="글자색"><span class="cA">A</span></button><button data-a="hl" title="형광"><span class="cH">형</span></button><i class="sep"></i>
      <button data-a="link" title="링크 (Ctrl+K)">${Icons.ui('clip')}</button><button data-a="doc" title="문서 링크 — 이 작품의 다른 문서로 (글 중에 @를 쳐도 찾음)">${Icons.ui('at')}</button><i class="sep"></i><button data-a="clear" title="서식 지우기">${Icons.ui('x')}</button>`;
  }
  function showBubble(E) {
    if (E.readOnly) return; const info = selInfo(E); if (!info || info.collapsed || info.list.every(x => x.b.type === 'code')) { hideBubble(E); return; }
    if (!E.bubble) { E.bubble = el(`<div class="bubble${E.oneLine ? ' one' : ''}" role="toolbar" aria-label="글자 꾸밈">${bubbleHtml()}</div>`); E.host.appendChild(E.bubble); wireBubble(E); }   // 한 줄 칸은 블록 종류 단추 없이(.one)
    const bb = E.bubble; bb.hidden = false;
    const m = marksAtSel(E); $('[data-a="bius"]', bb).classList.toggle('on', BIUS.some(([k]) => !!m[k]));
    $('[data-a="color"] .cA', bb).style.borderBottomColor = m.c ? colorCss(m.c) : 'transparent'; $('[data-a="hl"] .cH', bb).style.background = m.h ? hlCss(m.h) : 'transparent';
    $('[data-a="font"]', bb).classList.toggle('on', !!m.f); $('[data-a="link"]', bb).classList.toggle('on', !!m.link); $('[data-a="doc"]', bb).classList.toggle('on', !!m.doc); $('[data-a="hd"]', bb).classList.toggle('on', !!m.hd);
    const tb = info.list[0].b, tyB = $('[data-a="type"]', bb), tyN = tb.type === 'toggle' && tb.h ? `접은글 · 제목 ${tb.h}` : (TYPES[tb.type] || '글'); $('.tyn', tyB).textContent = tyN;   // 막대에는 아이콘만, 이름은 드롭다운을 열면(읽기 도우미용 이름은 숨겨 둠)
    $('.tyi', tyB).innerHTML = tb.type === 'p' || !SHORT[tb.type] ? Icons.ui('type') : `<b class="tyg">${esc(SHORT[tb.type])}</b>`; tyB.title = `블록 종류: ${tyN} — 블록 전체가 바뀜 (고른 글자만은 H)`; $('[data-a="type"]', bb).hidden = !tb.type || !!EDITLESS[tb.type] || tb.type === 'image' || E.oneLine;   // 표 칸(종류 없음) · 한 줄 칸도 숨김
    const rect = info.rect || info.range.getBoundingClientRect(), hr = E.host.getBoundingClientRect();
    // v1.03(작가 11/06 v1.02 검수 ③ ‘블록안에만 뜨게 하지 마시고, 옆 블록으로도 침범해도 되니까 좀 자연스럽게’): 소재함의 글 칸이 막대보다 좁으면(격자 칸 · 장 제목 · 짧은 메모 · 좁은 장의 글)
    //   막대를 칸 안에 가두지 않고 화면 맨 위 층에 한 줄로 띄움(.float — body에 붙여 칸 · 장의 잘림과 옆 칸의 덮음을 벗어남, 이 편집기 것이라 누름은 그대로 이 칸에)
    const nat = natWidth(bb), narrow = E.host.clientWidth < nat + 8 && !!E.host.closest('.mt, .wbw');   // 소재함 안의 글 칸만(다른 게시판의 좁은 칸 · 옆 창 · 폰은 예전대로 칸 안에서 두 줄) · 작업실 견본 v1: 작업대 위젯도(위젯이 좁아 막대가 잘리지 않게)
    if (narrow !== bb.classList.contains('float')) { bb.classList.toggle('float', narrow); (narrow ? document.body : E.host).appendChild(bb); }
    if (narrow) { placeFloat(E, bb, rect, info); return; }
    const bw = bb.offsetWidth || 360, bh = bb.offsetHeight || 36;
    let left = rect.left - hr.left + rect.width / 2 - bw / 2; left = Math.max(0, Math.min(left, E.host.clientWidth - bw));
    let top = rect.top - hr.top - bh - 8; if (info.below || rect.top - bh - 8 < clipBox(E).top) top = rect.bottom - hr.top + 8;   // v0.63 글 상자가 스스로 굴리면 그 위 가장자리도 본다(메모 창 첫 줄)
    bb.style.left = left + 'px'; bb.style.top = top + 'px';
  }
  // 막대가 한 줄일 때의 폭(칸 폭에 눌리지 않은 폭)
  function natWidth(bb) { const m = bb.style.maxWidth, w = bb.style.width; bb.style.maxWidth = 'none'; bb.style.width = 'max-content'; const n = bb.offsetWidth || 360; bb.style.maxWidth = m; bb.style.width = w; return n; }
  // 띄운 막대(.float): 고른 글자 위 가운데, 소재함(.mt)이면 그 화면 안 · 아니면 창 안에서 · 위가 모자라면 아래로. 굴리면 따라감
  function placeFloat(E, bb, rect, info) {
    const area = (E.host.closest('.mt') || document.documentElement).getBoundingClientRect(), L = Math.max(8, area.left + 4), R = Math.min(innerWidth - 8, area.right - 4), T = Math.max(8, area.top + 4);
    bb.style.maxWidth = Math.max(160, R - L) + 'px'; bb.style.width = 'max-content';
    const bw = bb.offsetWidth || 360, bh = bb.offsetHeight || 36;
    let left = rect.left + rect.width / 2 - bw / 2; left = Math.max(L, Math.min(left, R - bw));
    let top = rect.top - bh - 8; if (info.below || top < T) top = rect.bottom + 8;
    bb.style.left = Math.round(left) + 'px'; bb.style.top = Math.round(top) + 'px';
    if (!E.onFloatScroll) { E.onFloatScroll = () => { if (!E.bubble || E.bubble.hidden || !E.bubble.classList.contains('float')) return; const i2 = selInfo(E); if (!i2 || i2.collapsed) { hideBubble(E); return; } placeFloat(E, E.bubble, i2.rect || i2.range.getBoundingClientRect(), i2); }; document.addEventListener('scroll', E.onFloatScroll, true); addEventListener('resize', E.onFloatScroll); }
  }
  // 띄운 막대는 편집기 칸 밖(body)에 있으니 다시 그릴 때 · 내릴 때 함께 걷는다
  function dropFloat(E) { if (E.bubble && E.bubble.classList.contains('float')) E.bubble.remove(); if (E.onFloatScroll) { document.removeEventListener('scroll', E.onFloatScroll, true); removeEventListener('resize', E.onFloatScroll); E.onFloatScroll = null; } }
  function hideBubble(E) { if (E.bubble) E.bubble.hidden = true; closePop(E); }
  function closePop(E) { if (E.pop) { if (E.pop._off) E.pop._off(); E.pop.remove(); E.pop = null; } }
  // 떠 있는 작은 창(글꼴·색·블록 메뉴). 바깥을 누르면 닫히고, 아래가 모자라면 위로 뜬다.
  // v0.55: 단추가 본문 밖(원고 상세 도구바)이면 본문 상자 안이 아니라 화면에 고정해 그 단추 바로 아래에(전에는 본문 왼쪽 끝으로 밀려 떴음 — 작가 10/26 14:26)
  function popover(E, anchor, html, cls = '') {
    closePop(E); const p = el(`<div class="bpop ${cls}">${html}</div>`);
    const ar = anchor.getBoundingClientRect();
    if (!E.host.contains(anchor)) {
      p.classList.add('fixed'); if (anchor.closest && anchor.closest('.bubble.float')) p.classList.add('fl'); document.body.appendChild(p);
      const pw = p.offsetWidth || 240, ph = p.offsetHeight, vw = innerWidth, vh = innerHeight;
      let top = ar.bottom + 8;   // 도구바의 아래 테두리를 덮지 않게(안쪽 창의 6보다 2 더)
      if (top + ph > vh - 8) { if (ar.top - 6 - ph >= 8) top = ar.top - 6 - ph; else { p.style.maxHeight = (vh - top - 8) + 'px'; p.style.overflowY = 'auto'; } }
      p.style.left = Math.max(8, Math.min(ar.left, vw - pw - 8)) + 'px'; p.style.top = top + 'px';
    } else {
      E.host.appendChild(p);
      const hr = E.host.getBoundingClientRect(); const pw = p.offsetWidth || 240;
      p.style.left = Math.max(0, Math.min(ar.left - hr.left, E.host.clientWidth - pw)) + 'px'; p.style.top = (ar.bottom - hr.top + 6) + 'px';
      const box = clipBox(E);   // v0.63 글 상자 자신이 굴리는 상자면 그 안에서(메모 창 본문)
      const below = Math.min(box.bottom, innerHeight) - ar.bottom - 12, above = ar.top - Math.max(box.top, 0) - 12, ph = p.offsetHeight;
      if (ph > below && ph <= above) p.style.top = (ar.top - hr.top - 6 - ph) + 'px';
      else if (ph > below) { if (above > below) { p.style.maxHeight = above + 'px'; p.style.top = (ar.top - hr.top - 6 - above) + 'px'; } else p.style.maxHeight = Math.max(160, below) + 'px'; p.style.overflowY = 'auto'; }   // v0.56 위아래 다 모자라면(손잡이 메뉴가 길어짐) 넓은 쪽에 맞추고 그 안에서 굴림
    }
    p.addEventListener('pointerdown', e => { if (!e.target.closest('input')) e.preventDefault(); });
    const onDown = e => { if (!p.contains(e.target) && !(p._anchor && p._anchor.contains(e.target))) closePop(E); };
    // Esc는 이 작은 창부터 닫는다(커서가 문서 밖에 있어도 — 전에는 문서 창이 닫혔음). 그 위에 뜬 메뉴·색 창·대화상자가 있으면 그쪽이 먼저
    const onKey = e => { if (e.key !== 'Escape' || e.isComposing || overlayOver(E)) return; e.preventDefault(); e.stopPropagation(); closePop(E); };
    setTimeout(() => document.addEventListener('pointerdown', onDown, true), 0); document.addEventListener('keydown', onKey, true);
    p._off = () => { document.removeEventListener('pointerdown', onDown, true); document.removeEventListener('keydown', onKey, true); };
    E.pop = p; return p;
  }

  // 불릿 모양(목록 하나의 모양): 고른 불릿이 속한 목록 나무 전체 — 맨 위 불릿 줄(이어진 불릿)과 그 아래 단계까지. 화면은 다시 그리지 않고 표시만 고친다
  function bulletRoots(E, blocks) {
    const roots = new Set();
    for (const b of blocks) {
      if (b.type !== 'bullet') continue; let L = locate(E.blocks, b.id); if (!L) continue;
      while (L.parent && L.parent.type === 'bullet') { const up = locate(E.blocks, L.parent.id); if (!up) break; L = up; }   // 위가 불릿이면 맨 위 단계까지 올라간다
      let i = L.i; while (i > 0 && L.arr[i - 1].type === 'bullet') i--; for (let j = i; j < L.arr.length && L.arr[j].type === 'bullet'; j++) roots.add(L.arr[j]);
    }
    return [...roots];
  }
  // spec: Bullets 모양(세 단계) 또는 null(기본 ●·○). push === false면 되돌리기 기록 없이(불릿 만들기 창이 열려 있는 동안)
  function setBulletSpec(E, roots, spec, rec = true) {
    if (!roots.length) return; if (rec) push(E);
    const val = spec && !Bullets.isDefault(spec) ? Bullets.norm(spec) : null;
    const setDeep = b => { if (b.type === 'bullet') { delete b.bs; if (val) b.bl = clone(val); else delete b.bl; } (b.kids || []).forEach(setDeep); };
    roots.forEach(setDeep); paintBullets(E); dirty(E);
  }
  function setBulletShape(E, blocks, val) { setBulletSpec(E, bulletRoots(E, blocks), Bullets.preset(val || '')); }
  function paintBullets(E) {
    const rec = (arr, bctx) => {
      let nb = 0;
      for (const b of arr) {
        nb = b.type === 'bullet' ? nb + 1 : 0;
        if (b.type === 'bullet') {
          const spec = Bullets.specOf(b, bctx && bctx.spec), lv = bctx ? bctx.depth + 1 : 1;
          const d = blkEl(E, b.id), old = d && d.querySelector(':scope > .bb'); if (old) old.replaceWith(Bullets.marker(spec[Math.min(lv, 3) - 1], nb));
          if (b.kids) rec(b.kids, { spec, depth: lv });
        } else { if (b.kids) rec(b.kids, null); }
        if (b.cols) b.cols.forEach(c => rec(c.blocks, null));
      }
    };
    rec(E.blocks, null);
  }
  // 불릿 만들기 창: 열 때 본을 떠 두고, 고르는 동안은 기록 없이 바로 보이며, 닫을 때 바뀐 것이 있으면 되돌리기 한 번
  function openBulletKit(E, b, anchor) {
    const roots = bulletRoots(E, [b]); if (!roots.length) return; const s0 = snap(E);
    let depth = 1; { let L = locate(E.blocks, b.id); while (L && L.parent && L.parent.type === 'bullet') { depth++; L = locate(E.blocks, L.parent.id); } }
    const r = anchor.getBoundingClientRect();
    Bullets.open({ x: r.left, y: r.top, host: E.host, frame: E.host.closest('aside.doc'), spec: Bullets.specOf(roots[0], null), level: Math.min(depth, 3) - 1,
      onChange: spec => setBulletSpec(E, bulletRoots(E, [b]), spec, false),
      onClose: changed => { if (changed) { push(E, s0); dirty(E); } if (E.ptype === 'mouse') focusBlock(E, b.id); else E.host.focus({ preventScroll: true }); } });
  }
  // 색 견본 한 줄(블록 메뉴·표 메뉴 공용): 결 견본 + 지금 색(#) + 없음 + '다른 색…'(색 창)
  const swrow = (key, sets, curv, alpha) => `<div class="swrow">${sets.map(([k, n]) => `<button class="swb ${curv === k ? 'on' : ''}${k === 'paper' ? ' cut' : ''}" data-k="${key}" data-v="${k}" title="${n}" style="--c:${key === 'bg' ? bgCss(k) : `var(--${k})`}"></button>`).join('')}${curv && /^#/.test(curv) ? `<button class="swb on" data-k="${key}" data-v="${esc(curv)}" title="지금 색" style="--c:${esc(curv)}"></button>` : ''}<button class="swb none" data-k="${key}" data-v="" title="없음">×</button><button class="swb more" data-more="${key}" data-alpha="${alpha ? 1 : 0}" title="다른 색… (끌면서 바로 보임)">…</button></div>`;
  // ---------- 블록 꾸밈 (한 블록이든 여러 블록이든 배열로 받는다) ----------
  const blkEl = (E, id) => E.host.querySelector(`.blk[data-id="${CSS.escape(id)}"]`);
  // key: align | c | bg | mk. val null = 지우기
  function setBlockStyle(E, blocks, key, val) {
    if (!blocks.length) return; push(E);
    if ((key === 'c' || key === 'bg') && val) LAST_BLOCK = { key, val };
    for (const b of blocks) { if (val == null || val === '') delete b[key]; else b[key] = val; const d = blkEl(E, b.id); if (d) styleBlock(d, b); }
    dirty(E);
  }
  // v0.43(작가 10/24 01:34 ‘접은글 제목에 H1~H3을 주면 화살표 · 여백이 사라져 일반 블록처럼’): 접은글에 제목 1~3을 고르면 접은글은 그대로 두고 제목 크기만(b.h — 접은글 제목 1~3).
  //   제목 크기를 뺄 때는 종류에서 ‘접은글’을 다시 고름. 다른 종류(글 · 불릿 …)는 예전처럼 그 종류로 바뀜
  const tgHead = (b, type) => b.type === 'toggle' && /^h[123]$/.test(type);
  function setBlockType(E, blocks, type, extra) {
    blocks = blocks.filter(b => !EDITLESS[b.type] && b.type !== 'image' && (tgHead(b, type) ? (b.h || 0) !== +type[1] : (b.type !== type || (type === 'toggle' && b.h) || extra))); if (!blocks.length) return; push(E);
    let focusId = blocks[0].id, after = null;
    for (const b of blocks) { if (tgHead(b, type)) { b.h = +type[1]; continue; } if (type === 'hr') { b.type = 'hr'; setText(b, ''); delete b.checked; } else { b.type = type; if (type !== 'check') delete b.checked; } delete b.h; if (type !== 'toggle') delete b.closed; if (extra) Object.assign(b, extra); }
    if (type === 'hr' && blocks.length === 1 && !E.bsel) { const loc = locate(E.blocks, blocks[0].id); after = mk('p'); loc.arr.splice(loc.i + 1, 0, after); focusId = after.id; }
    render(E); if (!E.bsel) focusBlock(E, focusId, 0); dirty(E);
  }
  const reid = b => { const c = clone(b); walk([c], x => { x.id = U.uid(); if (x.type === 'table') TableBlock.reid(x); }); if (c.cols) c.cols.forEach(col => { col.id = U.uid(); }); return c; };
  // 접은글 접기·펼치기(되돌리기에는 안 남김)
  function toggleOpen(E, b) { if (b.closed) delete b.closed; else b.closed = true; const d = blkEl(E, b.id); if (d) { d.classList.toggle('closed', !!b.closed); const tg = d.querySelector(':scope > .tg'); if (tg) tg.title = (b.closed ? '펼치기' : '접기') + ' (Ctrl+Enter)'; } else render(E); dirty(E); }
  async function pickCalloutIcon(E, b) {
    if (typeof LibraryView === 'undefined' || !LibraryView.iconDialog) return;
    await LibraryView.iconDialog(b.icon || 'memo', k => { push(E); b.icon = k; delete b.noIcon; const d = blkEl(E, b.id); const ci = d && d.querySelector(':scope > .ci'); if (ci) ci.innerHTML = Icons.svg(k, 'ic'); else render(E); dirty(E); if (!E.destroyed && btOf(E, b.id)) focusBlock(E, b.id, txt(b).length); });   // 아이콘 없던 콜아웃은 고르면 다시 아이콘이 생김(v0.43) · 고른 뒤 커서는 그 콜아웃 글 끝에(Ctrl+Z가 바로 먹게)
  }
  // 단: n개의 빈 단을 가진 블록. 지금 블록이 빈 글이면 그 자리에, 아니면 뒤에
  function insertCols(E, loc, n) {
    push(E); const cb = { id: U.uid(), type: 'cols', runs: [{ t: '' }], cols: Array.from({ length: n }, () => ({ id: U.uid(), blocks: [mk('p')] })) };
    if (loc.b.type === 'p' && !txt(loc.b) && !(loc.b.kids && loc.b.kids.length)) loc.arr.splice(loc.i, 1, cb); else loc.arr.splice(loc.i + 1, 0, cb);
    render(E); focusBlock(E, cb.cols[0].blocks[0].id, 0); dirty(E);
  }
  function colsAct(E, b, act) {
    const loc = locate(E.blocks, b.id); if (!loc || b.type !== 'cols') return; push(E);
    if (act === 'add' && b.cols.length < 4) b.cols.push({ id: U.uid(), blocks: [mk('p')] });
    if (act === 'less' && b.cols.length > 1) { const last = b.cols.pop(); const keep = last.blocks.filter(x => txt(x) || (x.kids && x.kids.length) || EDITLESS[x.type]); if (b.cols.length) b.cols[b.cols.length - 1].blocks.push(...keep); else loc.arr.splice(loc.i, 1, ...keep); }
    let focusId = null;
    if (act === 'flat') { const all = []; b.cols.forEach(c => all.push(...c.blocks.filter(x => txt(x) || (x.kids && x.kids.length) || EDITLESS[x.type]))); if (!all.length) all.push(mk('p')); loc.arr.splice(loc.i, 1, ...all); focusId = all[0].id; }
    else if (act === 'add') focusId = b.cols[b.cols.length - 1].blocks[0].id;
    else if (b.cols && b.cols.length) { const lc = b.cols[b.cols.length - 1].blocks; focusId = lc[lc.length - 1].id; }
    E.bsel = null; render(E); if (focusId) focusBlock(E, focusId, 0); dirty(E);
  }
  // 북마크: 바깥을 읽지 못하므로 제목·설명은 직접. mode: card | line | preview
  // 북마크 편집창: 주소·제목·설명·모양·그림·띠 색, 위에 실시간 미리 보기
  async function askBookmark(E, loc, b) {
    const draft = b ? { ...b } : { url: 'https://', title: '', desc: '', mode: 'card', img: '', hue: '' };
    let src = (b && b.src) || '', crop = (b && b.crop) || null;   // 자른 그림이면 원본 자산과 자른 자리(다시 자를 때 원본으로 연다, crop.js)
    const pv = v => { const tmp = { ...draft, url: v.url, title: v.title.trim(), desc: v.desc.trim(), mode: v.mode, img: v.img || '', hue: v.hue || '' }; const box = document.getElementById('bm-pv'); if (box) { box.replaceChildren(bookmarkEl(tmp)); } };
    const v = await U.dialog({ title: b ? '북마크 고치기' : '북마크 (링크 카드)', text: '바깥 사이트는 읽어 오지 못하므로 제목·설명·그림은 직접 넣습니다. 그림이 없으면 띠 색과 머리글자로 보입니다.', wide: true,
      body: '<div class="pv bmpv" id="bm-pv"></div>',
      fields: [{ id: 'url', label: '주소', value: draft.url, placeholder: 'https://…' }, { id: 'title', label: '제목', value: draft.title || '', placeholder: '비우면 사이트 이름', half: true }, { id: 'mode', label: '모양', type: 'chips', value: bmMode(draft), options: [{ value: 'card', label: '그림 카드' }, { value: 'note', label: '글 카드' }, { value: 'line', label: '한 줄' }], half: true }, { id: 'desc', label: '설명', type: 'textarea', rows: 2, value: draft.desc || '' }, { id: 'img', label: '그림 (그림 카드의 위쪽)', type: 'image', value: draft.img || '', crop: async id => { const r = await Crop.open({ src: src || id, crop: src ? crop : null, title: '북마크 그림 자르기', ratio: 16 / 9, ratioLabel: '카드 그림 16:9' }); if (!r) return null; src = r.src; crop = r.crop; return r.id; }, onUpload: () => { src = ''; crop = null; } }, { id: 'hue', label: '띠·머리글자 색 (비우면 주소에 따라 저절로)', type: 'swatches', value: draft.hue || '', options: HUES.map(([k, n]) => ({ value: k, label: n })), none: '저절로' }],
      ok: b ? '고치기' : '넣기', onChange: pv, onMount: (d) => { setTimeout(() => pv({ url: draft.url, title: draft.title || '', desc: draft.desc || '', mode: bmMode(draft), img: draft.img || '', hue: draft.hue || '' }), 0); } });
    if (!v) return; const url = /^(https?:\/\/|mailto:)/i.test(v.url.trim()) ? v.url.trim() : 'https://' + v.url.trim();
    push(E);
    const cropped = !!(v.img && src && v.img !== src);
    let sel = b; const data = { url, title: v.title.trim(), desc: v.desc.trim(), mode: v.mode, img: v.img || undefined, hue: v.hue || undefined, src: cropped ? src : undefined, crop: cropped ? crop : undefined };
    const tidy = o => { for (const k of ['img', 'hue', 'src', 'crop']) if (!o[k]) delete o[k]; return o; };
    if (b) tidy(Object.assign(b, data));
    else { const nb = tidy({ id: U.uid(), type: 'bookmark', runs: [{ t: '' }], ...data }); if (loc.b.type === 'p' && !txt(loc.b) && !(loc.b.kids && loc.b.kids.length)) loc.arr.splice(loc.i, 1, nb); else loc.arr.splice(loc.i + 1, 0, nb); sel = nb; }
    E.bsel = null; render(E); setSel(E, sel.id); dirty(E);
  }
  // 그림 카드의 설명이 두 줄을 넘으면(잘렸으면) 글 줄에 말풍선(title)으로 전체를 단다 — 마우스를 올릴 때 잰다(문서 창이 열리는 동안엔 폭이 변하므로)
  function clipBookmark(a) { const d = $('.bt2', a), row = $('.brow', a); if (!d || !row) return; const clip = d.scrollHeight > d.clientHeight + 1; a.classList.toggle('clip', clip); if (clip) row.title = d.textContent; else row.removeAttribute('title'); }
  function bookmarkMenu(E, b, x, y) {
    U.menu([{ header: b.url }, { id: 'open', label: '새 탭에서 열기', icon: 'open' }, { id: 'edit', label: '편집… (주소·제목·설명·그림·모양)', icon: 'edit' }, 'sep', { header: '모양' }, { id: 'card', label: '그림 카드' + (bmMode(b) === 'card' ? ' ✓' : ''), sub: true }, { id: 'note', label: '글 카드' + (bmMode(b) === 'note' ? ' ✓' : ''), sub: true }, { id: 'line', label: '한 줄' + (bmMode(b) === 'line' ? ' ✓' : ''), sub: true }, 'sep', { id: 'del', label: '북마크 지우기', icon: 'trash', danger: true }], x, y).then(r => {
      if (!r) return;
      if (r === 'open') { const a = document.createElement('a'); a.href = b.url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
      else if (r === 'edit') askBookmark(E, locate(E.blocks, b.id), b);
      else if (r === 'del') delBlocks(E, [b]);
      else { push(E); b.mode = r; E.bsel = null; render(E); setSel(E, b.id); dirty(E); }
    });
  }
  // ---------- 이미지 ----------
  // 파일들을 올려 이미지 블록으로. 지금 블록이 빈 글이면 그 자리에, 아니면 뒤에
  async function insertImages(E, loc, files) {
    const imgs = (files || []).filter(f => /^image\//.test(f.type)); if (!imgs.length) { U.toast('그림 파일이 아닙니다.'); return; }
    const up = await Assets.uploadMany(imgs); if (!up.length) return;
    const l2 = locate(E.blocks, loc.b.id) || loc; push(E);
    const nbs = up.map(r => ({ id: U.uid(), type: 'image', runs: [{ t: '' }], img: r.id, w: 100 }));
    if (l2.b.type === 'p' && !txt(l2.b) && !(l2.b.kids && l2.b.kids.length)) l2.arr.splice(l2.i, 1, ...nbs); else l2.arr.splice(l2.i + 1, 0, ...nbs);
    E.bsel = null; render(E); focusBlock(E, nbs[nbs.length - 1].id, 0); dirty(E);
  }
  async function pickImage(E, loc) { const files = await Assets.pick({ accept: 'image/*', multiple: true }); if (files && files.length) insertImages(E, loc, files); }
  async function replaceImage(E, b) { const r = await Assets.pickAndUpload({ accept: 'image/*' }); if (!r) return; push(E); b.img = r.id; delete b.src; delete b.crop; render(E); dirty(E); }
  // 그림·북마크 크기: 양옆 손잡이는 가로로, 네 꼭짓점은 가로·세로 어느 쪽으로 끌어도(비율 그대로) 폭 %가 바뀐다(블록마다 b.w).
  // 가운데 정렬이면 양쪽으로 함께 늘고 준다. 손잡이를 두 번 누르면 100%. 그림은 보이는 크기만 줄인다 — 파일은 원본 그대로라 화질이 떨어지지 않는다
  function resizeBox(E, ih, e) {
    const d = ih.closest('.blk'); const loc = d && locate(E.blocks, d.dataset.id); if (!loc) return; const b = loc.b;
    const box = ih.parentElement, cs = getComputedStyle(d); const cw = d.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (cw <= 0) return;
    const r0 = box.getBoundingClientRect(), w0 = r0.width, h0 = r0.height, sx = e.clientX, sy = e.clientY, pid = e.pointerId, cl = ih.classList;
    const hs = (cl.contains('l') || cl.contains('nw') || cl.contains('sw')) ? -1 : 1, vs = cl.contains('c') ? ((cl.contains('nw') || cl.contains('ne')) ? -1 : 1) : 0;
    const k = b.align === 'c' ? 2 : 1, min = b.type === 'bookmark' ? 20 : 10;
    let moved = false, w = b.w || 100; const lab = el('<b class="iwlab" aria-hidden="true"></b>');
    const mv = ev => {
      if (ev.pointerId !== pid) return; const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (!moved) { if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return; moved = true; push(E); d.classList.add('resizing'); box.appendChild(lab); }
      ev.preventDefault();
      let nw = w0 + hs * dx * k; if (vs && h0 > 4) { const byY = (h0 + vs * dy) * (w0 / h0); if (Math.abs(byY - w0) > Math.abs(nw - w0)) nw = byY; }   // 꼭짓점: 더 많이 끈 쪽으로
      w = Math.round(Math.max(min, Math.min(100, nw / cw * 100))); d.style.setProperty('--iw', w + '%'); lab.textContent = w + '%';
    };
    const up = ev => {
      if (ev.pointerId !== pid) return; document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); d.classList.remove('resizing'); lab.remove();
      if (moved) { b.w = w; E.dragEnd = Date.now(); dirty(E); return; }
      const tap = E.ihTap; E.ihTap = { t: Date.now(), id: b.id };   // 두 번 누르기(마우스·터치 같이): 100%로
      if (tap && tap.id === b.id && Date.now() - tap.t < 420) { E.ihTap = null; if ((b.w || 100) !== 100) { push(E); b.w = 100; d.style.setProperty('--iw', '100%'); dirty(E); } U.toast(b.type === 'bookmark' ? '카드 폭 100%' : '그림 폭 100%'); }
    };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  }
  // 그림 블록 자르기(비율 자유, crop.js). 원본은 src·crop으로 남겨 다시 자를 수 있게
  async function cropImage(E, b) {
    const r = await Crop.open({ src: b.src || b.img, crop: b.src ? b.crop : null, title: '그림 자르기' }); if (!r) return;
    const loc = locate(E.blocks, b.id); if (!loc) return; push(E); const x = loc.b;
    x.img = r.id; if (r.src) { x.src = r.src; x.crop = r.crop; } else { delete x.src; delete x.crop; } render(E); setSel(E, x.id); dirty(E);
  }
  // 크게 보기: 원본 파일을 화면에 맞춰 보이고, 그림을 누르면 원본 크기(1:1, 굴려 보기) ↔ 화면에 맞춤. 바깥·×·Esc로 닫힘
  //   v1.00 src가 여럿(배열)이면 i0째부터 — 양옆 꺾쇠 ‹ › · ← → 키로 넘김(소재함 메모 사진 — 작가 11/06 08:40 ‘이미지 위에 마우스 호버하면 크게 볼 수 있는 기능’) · 밖에서는 Editor.lightbox
  function lightbox(src, i0) {
    const list = (Array.isArray(src) ? src : [src]).filter(Boolean); if (!list.length) return null;
    let i = Math.max(0, Math.min(list.length - 1, +i0 || 0)); const many = list.length > 1;
    const box = el(`<div class="lightbox fit" role="dialog" aria-label="그림 크게 보기"><img src="${esc(list[i])}" alt=""><span class="lb-info"></span><button class="ibtn lb-x" title="닫기 (Esc)">${Icons.ui('x')}</button>${many ? '<button type="button" class="lb-nav pv" aria-label="앞 사진" title="앞 사진 (←)">‹</button><button type="button" class="lb-nav nx" aria-label="다음 사진" title="다음 사진 (→)">›</button>' : ''}</div>`);
    const img = $('img', box), info = $('.lb-info', box);
    const big = () => img.naturalWidth > img.clientWidth + 1 || img.naturalHeight > img.clientHeight + 1;
    const show = () => { if (!img.naturalWidth) return; const fit = box.classList.contains('fit'); img.classList.toggle('zin', fit && big()); info.textContent = (many ? `${i + 1} / ${list.length} · ` : '') + `원본 ${img.naturalWidth}×${img.naturalHeight}` + (fit ? (big() ? ' · 화면에 맞춤 — 그림을 누르면 원본 크기' : ' · 원본 크기') : ' · 원본 크기 — 그림을 누르면 화면에 맞춤'); };
    const go = d => { if (!many) return; const n = Math.max(0, Math.min(list.length - 1, i + d)); if (n === i) return; i = n; box.classList.add('fit'); box.scrollLeft = 0; box.scrollTop = 0; img.src = list[i]; navs(); if (img.complete) show(); };
    const navs = () => { if (!many) return; $('.lb-nav.pv', box).disabled = i === 0; $('.lb-nav.nx', box).disabled = i === list.length - 1; };
    img.addEventListener('load', show);
    const close = () => { box.remove(); document.removeEventListener('keydown', key, true); }; const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (many && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopPropagation(); go(e.key === 'ArrowLeft' ? -1 : 1); } };
    box.addEventListener('click', e => {
      const nb = e.target.closest('.lb-nav'); if (nb) { e.stopPropagation(); go(nb.classList.contains('pv') ? -1 : 1); return; }
      if (e.target === img) { if (box.classList.contains('fit') && !big()) { close(); return; } const fit = !box.classList.contains('fit'); const rx = e.offsetX / (img.clientWidth || 1), ry = e.offsetY / (img.clientHeight || 1); box.classList.toggle('fit', fit); show(); if (!fit) { box.scrollLeft = Math.max(0, img.offsetLeft + rx * img.naturalWidth - box.clientWidth / 2); box.scrollTop = Math.max(0, img.offsetTop + ry * img.naturalHeight - box.clientHeight / 2); } return; }
      if (e.target.closest('.lb-info')) return; close();
    });
    document.addEventListener('keydown', key, true); document.body.appendChild(box); navs(); if (img.complete) show();
    return box;
  }
  // 겉 블록들(tops)이 같은 형제 줄에 나란히 있는지 — 옮기기·들여쓰기는 그럴 때만
  function sameRow(E, tops) { if (!tops.length) return null; const locs = tops.map(b => locate(E.blocks, b.id)); if (locs.some(l => !l) || locs.some(l => l.arr !== locs[0].arr)) return null; const is = locs.map(l => l.i).sort((a, b) => a - b); for (let k = 1; k < is.length; k++) if (is[k] !== is[k - 1] + 1) return null; return { arr: locs[0].arr, parent: locs[0].parent, from: is[0], to: is[is.length - 1] }; }
  function dupBlocks(E, tops) {
    const row = sameRow(E, tops); if (!row) { U.toast('나란한 블록들만 한꺼번에 복제할 수 있습니다.'); return; } push(E);
    const copies = row.arr.slice(row.from, row.to + 1).map(reid); row.arr.splice(row.to + 1, 0, ...copies);
    if (E.bsel) { E.bsel = null; render(E); setSel(E, copies[0].id, flat(copies).pop().id); } else { render(E); focusBlock(E, copies[0].id, 0); }
    dirty(E);
  }
  function delBlocks(E, tops) {
    if (!tops.length) return; push(E); const all = flat(E.blocks); const idx = all.indexOf(tops[0]);
    for (const b of tops) { const loc = locate(E.blocks, b.id); if (!loc) continue; loc.arr.splice(loc.i, 1); afterRemove(loc); }
    if (!E.blocks.length) E.blocks = [mk('p')]; E.bsel = null; render(E);
    const rest = flat(E.blocks); const nxt = rest[Math.min(Math.max(0, idx - 1), rest.length - 1)]; if (nxt) focusBlock(E, nxt.id); dirty(E);
  }
  // 블록 옮기기(Alt+↑↓, 손잡이 메뉴·고른 블록 막대의 위아래) — 노션처럼: 바로 위·아래가 열린 접은글·콜아웃(또는 자식이 있는 블록)이면 그 안으로
  // 들어가고(위로 가면 맨 끝, 아래로 가면 맨 앞), 자식 줄의 맨 위·맨 아래에서 더 가면 부모 밖(위·아래)으로 나온다. 접힌 접은글·단·북마크·그림은 통째로 건너뛴다
  const enterable = b => !!b && !EDITLESS[b.type] && b.type !== 'hr' && b.type !== 'code' && b.type !== 'image' && (b.type === 'toggle' ? !b.closed : (!!CONT[b.type] || !!(b.kids && b.kids.length)));
  function moveBlocks(E, tops, dir, caretOff) {
    const row = sameRow(E, tops); if (!row) return; const n = row.to - row.from + 1, j = dir < 0 ? row.from - 1 : row.to + 1; let grp;
    if (j >= 0 && j < row.arr.length) {
      const nb = row.arr[j]; push(E); grp = row.arr.splice(row.from, n);
      if (enterable(nb)) { nb.kids = nb.kids || []; if (dir < 0) nb.kids.push(...grp); else nb.kids.unshift(...grp); }
      else row.arr.splice(dir < 0 ? row.from - 1 : row.from + 1, 0, ...grp);
    } else if (row.parent && row.arr === row.parent.kids) {   // 자식 줄 끝: 부모 밖으로(단 안에서는 나가지 않음)
      push(E); grp = row.arr.splice(row.from, n); if (!row.arr.length) delete row.parent.kids;
      const pl = locate(E.blocks, row.parent.id); pl.arr.splice(dir < 0 ? pl.i : pl.i + 1, 0, ...grp);
    } else return;
    render(E); if (!E.bsel) focusBlock(E, grp[0].id, caretOff); else { const d = blkEl(E, grp[dir < 0 ? 0 : grp.length - 1].id); if (d) d.scrollIntoView({ block: 'nearest' }); } dirty(E);
  }
  function indentBlocks(E, tops) { const row = sameRow(E, tops); if (!row || row.from === 0) return; const prev = row.arr[row.from - 1]; if (prev.type === 'hr' || EDITLESS[prev.type]) return; push(E); const grp = row.arr.splice(row.from, row.to - row.from + 1); if (row.parent && row.parent.type === 'cols' && !row.arr.length) row.arr.push(mk('p')); prev.kids = [...(prev.kids || []), ...grp]; if (prev.type === 'toggle') delete prev.closed; render(E); dirty(E); }
  function outdentBlocks(E, tops) { const row = sameRow(E, tops); if (!row || !row.parent) return; push(E); const pl = locate(E.blocks, row.parent.id); const grp = row.arr.splice(row.from, row.to - row.from + 1); if (row.arr === row.parent.kids) { if (!row.arr.length) delete row.parent.kids; } else if (!row.arr.length) row.arr.push(mk('p')); pl.arr.splice(pl.i + 1, 0, ...grp); render(E); dirty(E); }
  // 블록 앞 손잡이(⋮⋮)나 고른 블록 막대의 '꾸미기…'를 누르면 뜨는 메뉴. tops: 겉 블록들(한 개면 그 블록만)
  function blockMenu(E, tops, anchor) {
    const b = tops[0]; const multi = E.bsel && tops.length >= 1 && selIds(E).length > 1;
    const all = multi ? selBlocks(E) : tops;   // 색·종류·정렬은 범위 안 전부(자식 포함)
    const same = key => all.every(x => (x[key] || '') === (b[key] || ''));
    const mkName = b.type === 'quote' ? '인용선 색' : b.type === 'check' ? '체크 색' : b.type === 'number' ? '번호 색' : '불릿 색';
    const typeOn = same('type') ? b.type : null, alignOn = same('align') ? (b.align || '') : null;
    const bulls = all.filter(x => x.type === 'bullet'), bkey = x => Bullets.presetOf(Bullets.specOf(x, null)), bsOn = bulls.length && bulls.every(x => bkey(x) === bkey(bulls[0])) ? bkey(bulls[0]) : null;   // 빠른 고르기 다섯 중 하나와 같을 때만 켜짐(불릿 만들기로 바꾼 모양이면 없음)
    const html = `<div class="mh">${multi ? `블록 ${all.length}개` : `블록 · ${NAMES()[b.type] || '블록'}`}</div>
      ${all.every(x => EDITLESS[x.type] || x.type === 'image') ? '' : `<div class="bmt">${Object.keys(TYPES).map(k => `<button class="bmb ${typeOn === k || (typeOn === 'toggle' && b.h && same('h') && k === 'h' + b.h) ? 'on' : ''}" data-t="${k}" title="${TYPES[k]}${typeOn === 'toggle' && /^h[123]$/.test(k) ? ' — 접은글 그대로 제목 크기' : ''}">${esc(SHORT[k])}</button>`).join('')}</div>`}
      <div class="bmrow"><span class="mh">정렬</span><span class="bmg"><button class="bmb ${alignOn === '' ? 'on' : ''}" data-al="" title="왼쪽 (Ctrl+1)">${Icons.ui('alignL')}</button><button class="bmb ${alignOn === 'c' ? 'on' : ''}" data-al="c" title="가운데 (Ctrl+2)">${Icons.ui('alignC')}</button><button class="bmb ${alignOn === 'r' ? 'on' : ''}" data-al="r" title="오른쪽 (Ctrl+3)">${Icons.ui('alignR')}</button></span></div>
      ${oRows(E, all)}
      <div class="mh">글자색</div>${swrow('c', [...COLORS, ['paper', '뚫림 (종이색)']], same('c') ? b.c : null, false)}
      <div class="mh">바탕</div>${swrow('bg', BGS, same('bg') ? b.bg : null, true)}
      ${all.some(x => x.type === 'bullet') ? `<div class="bmrow bsrow"><span class="mh">불릿 모양</span><span class="bmg">${BSHAPES.map(([k, n]) => `<button class="bmb ${bsOn === k ? 'on' : ''}" data-bs="${k}" title="${n} — 이 목록 전체(하위 단계는 빈 도형)"><i class="${bbClass(k, false)}"></i></button>`).join('')}<button class="bmb bkmore ${bulls.length && bulls.every(x => bkey(x) == null) ? 'on' : ''}" data-act="bkit" title="불릿 만들기 — 도형·숫자·글자·틀·크기, 2·3단계 모양까지">…</button></span></div>` : ''}
      ${all.some(x => LISTY[x.type] || x.type === 'quote') ? `<div class="mh">${multi ? '불릿·번호·체크·인용선 색' : mkName}</div>${swrow('mk', COLORS, same('mk') ? b.mk : null, false)}` : ''}
      ${!multi && b.type === 'toggle' ? `<div class="bmrow"><span class="mh">접은글</span><span class="bmg"><button class="bmb" data-act="tg" title="Ctrl+Enter">${b.closed ? '펼치기' : '접기'}</button></span><span class="hint">제목 크기는 위 H1~H3 (접은글 그대로)</span></div>` : ''}
      ${!multi && b.type === 'image' ? `<div class="bmrow"><span class="mh">그림 폭</span><span class="bmg">${[25, 50, 75, 100].map(w => `<button class="bmb ${(b.w || 100) === w ? 'on' : ''}" data-iw="${w}">${w}%</button>`).join('')}</span></div><div class="bmrow"><span class="mh"></span><span class="bmg"><button class="bmb" data-act="imgre">${Icons.ui('upload')}<span>바꾸기</span></button><button class="bmb" data-act="imgcrop">${Icons.ui('crop')}<span>자르기</span></button><button class="bmb" data-act="imgbig">${Icons.ui('full')}<span>크게 보기</span></button></span></div>` : ''}
      ${!multi && b.type === 'callout' ? `<div class="bmrow"><span class="mh">콜아웃</span><span class="bmg">${b.noIcon ? `<button class="bmb" data-act="icon" title="아이콘을 골라 넣기">${Icons.ui('plus')}<span>아이콘 넣기</span></button>` : `<button class="bmb" data-act="icon">${Icons.svg(b.icon || 'memo', 'ic')}<span>아이콘 바꾸기</span></button><button class="bmb" data-act="noicon" title="아이콘 없이 글만">아이콘 없이</button>`}</span></div>` : ''}
      ${!multi && b.type === 'table' ? TableBlock.menuRow(b) : ''}
      ${!multi && b.type === 'cols' ? `<div class="bmrow"><span class="mh">단 ${b.cols.length}</span><span class="bmg"><button class="bmb" data-act="cadd" ${b.cols.length >= 4 ? 'disabled' : ''}>단 더하기</button><button class="bmb" data-act="cless">마지막 단 빼기</button><button class="bmb" data-act="cflat">단 풀기</button></span></div>` : ''}
      ${!multi && b.type === 'bookmark' ? `<div class="bmrow"><span class="mh">북마크</span><span class="bmg"><button class="bmb" data-act="bedit">${Icons.ui('edit')}<span>편집…</span></button><button class="bmb ${bmMode(b) === 'card' ? 'on' : ''}" data-bm="card">그림 카드</button><button class="bmb ${bmMode(b) === 'note' ? 'on' : ''}" data-bm="note">글 카드</button><button class="bmb ${bmMode(b) === 'line' ? 'on' : ''}" data-bm="line">한 줄</button></span></div><div class="bmrow"><span class="mh">카드 폭</span><span class="bmg">${[25, 50, 75, 100].map(w => `<button class="bmb ${(b.w || 100) === w ? 'on' : ''}" data-iw="${w}">${w}%</button>`).join('')}</span></div>` : ''}
      <div class="bmrow acts">${multi ? '' : `<button class="bmb" data-act="sel" title="이 블록부터 여러 블록 고르기 (Esc)">${Icons.ui('pick')}<span>여러 블록</span></button>`}<button class="bmb" data-act="dup" title="복제 (Ctrl+D)">${Icons.ui('copy')}<span>복제</span></button><button class="bmb" data-act="up" title="위로 (Alt+↑)">${Icons.ui('up')}</button><button class="bmb" data-act="down" title="아래로 (Alt+↓)">${Icons.ui('down')}</button><span class="spacer"></span><button class="bmb danger" data-act="del" title="블록 지우기">${Icons.ui('trash')}<span>지우기</span></button></div>`;
    const p = popover(E, anchor, html, 'bm');
    p.addEventListener('click', e => {
      const t = e.target.closest('[data-t], [data-al], .swb, [data-act], [data-iw], [data-bm], [data-bs], [data-o]'); if (!t) return;
      if (t.dataset.o) { oMenu(E, all, t.dataset.o, t); return; }   // v0.56 이 블록만 — 줄 간격 · 위 간격 · 첫 줄 들여쓰기(작가 10/26 15:32 Q1 (가))
      if (t.dataset.bs !== undefined) { setBulletShape(E, all, t.dataset.bs || null); $$('[data-bs]', p).forEach(x => x.classList.toggle('on', x === t)); const mo = $('.bkmore', p); if (mo) mo.classList.remove('on'); return; }   // 메뉴는 열린 채(바꿔 가며 보기)
      if (t.dataset.act === 'bkit') { const fb = all.find(x => x.type === 'bullet'); closePop(E); if (fb) openBulletKit(E, fb, anchor); return; }   // 불릿 만들기 창(문서 옆)
      if (t.dataset.t) { closePop(E); setBlockType(E, all, t.dataset.t); return; }
      if (t.dataset.iw) { push(E); b.w = +t.dataset.iw; const d = blkEl(E, b.id); if (d) d.style.setProperty('--iw', b.w + '%'); $$('[data-iw]', p).forEach(x => x.classList.toggle('on', x === t)); dirty(E); return; }
      if (t.dataset.bm) { closePop(E); push(E); b.mode = t.dataset.bm; render(E); dirty(E); return; }
      if (t.dataset.al !== undefined) { setBlockStyle(E, all, 'align', t.dataset.al || null); $$('[data-al]', p).forEach(x => x.classList.toggle('on', x === t)); return; }
      if (t.dataset.more) {
        const key = t.dataset.more, alpha = t.dataset.alpha === '1'; const r = t.getBoundingClientRect(); closePop(E);
        const preview = v => all.forEach(x => { const d = blkEl(E, x.id); if (d) styleBlock(d, v === undefined ? x : { ...x, [key]: v }); });
        Picker.open({ x: r.left, y: r.bottom + 8, value: /^#/.test(b[key] || '') ? b[key] : (key === 'bg' ? '#CB912F33' : '#3A5BA0'), alpha, title: key === 'bg' ? '블록 바탕' : key === 'mk' ? mkName : '블록 글자색',
          onPreview: preview, onCancel: () => preview(undefined), onPick: v => { preview(undefined); setBlockStyle(E, all, key, v); } });
        return;
      }
      if (t.dataset.k) { closePop(E); setBlockStyle(E, all, t.dataset.k, t.dataset.v || null); if (!E.bsel) { const c = cur(E); if (!c || c.b.id !== b.id) focusBlock(E, b.id, 0); } return; }
      if (t.dataset.act) {
        closePop(E); const a = t.dataset.act;
        if (a === 'sel') { setSel(E, b.id); return; }
        if (a === 'ounset') { setBlockO(E, all, null, null); return; }
        if (a === 'pal') { const t = { kind: 'block', ids: all.filter(xText).map(x => x.id) }; E.palPin = { t, live: JSON.stringify(palLive(E)) }; E.palSnap = t; openPal(E, anchor, true); return; }   // v0.56 이 블록(들)을 입힐 곳으로 모음 창
        if (a === 'style') { if (E.onStyle) E.onStyle(anchor); return; }
        if (a === 'tg') { toggleOpen(E, b); return; }
        if (a === 'icon') { pickCalloutIcon(E, b); return; }
        if (a === 'noicon') { push(E); b.noIcon = true; render(E); focusBlock(E, b.id, 0); dirty(E); return; }
        if (a === 'cadd' || a === 'cless' || a === 'cflat') { colsAct(E, b, a.slice(1)); return; }
        if (a === 'thr' || a === 'thc' || a === 'tfit') { TableBlock.blockAct(tableApi(E), b, a); return; }
        if (a === 'bedit') { askBookmark(E, locate(E.blocks, b.id), b); return; }
        if (a === 'imgre') { replaceImage(E, b); return; }
        if (a === 'imgbig') { lightbox(Assets.url(b.img)); return; }
        if (a === 'imgcrop') { cropImage(E, b); return; }
        if (a === 'dup') dupBlocks(E, tops); if (a === 'del') delBlocks(E, tops); if (a === 'up') moveBlocks(E, tops, -1); if (a === 'down') moveBlocks(E, tops, 1);
      }
    });
    return p;
  }
  // ---------- v0.56 블록 손잡이 메뉴 ‘이 블록만’(이식 2단계 스타일 ② (가) — 작가 10/26 15:32 Q1 ○) ----------
  // 문서 스타일은 그 종류 블록 전부의 모양, 이 줄은 고른 블록 하나(여럿)만: 줄 간격 · 위 간격 · 첫 줄 들여쓰기(바탕글 · 대사 블록) → 블록 o{lh, mt, ind}(스타일보다 먼저 — 그리기는 v0.54 styleBlock)
  // 값 목록은 스타일 창과 같음(DocStyle.LHS · MTS · INDS). 고친 칸은 점 ●, ↺ = 스타일대로(이 블록만 둔 것 풀기). 그 아래 모음에서 입히기… · 문서 스타일…
  const OKEYS = { lh: '줄 간격', mt: '위 간격', ind: '첫 줄 들여쓰기' };
  const headOf = E => (typeof Store !== 'undefined' && E.wid && E.docId && Store.items(E.wid).get(E.docId)) || E.head || {};
  const styleOfBlock = (E, b) => { if (typeof DocStyle === 'undefined') return { lh: 28, mt: 0, ind: 0, sz: 16 }; return DocStyle.styleOf(DocStyle.resolve(headOf(E)), kindOf(b)); };
  const indOk = b => ['p', 'dlg'].includes(kindOf(b));
  function oRows(E, all) {
    const tb = all.filter(xText); if (!tb.length || E.oneLine) return '';
    const b = tb[0], o = b.o || {}, s = styleOfBlock(E, b), any = tb.some(x => x.o && Object.keys(x.o).length);
    const v = k => (o[k] != null && o[k] !== '' ? o[k] : s[k]);
    const btn = (k, label) => `<button class="bmb bod${o[k] != null && o[k] !== '' ? ' ov' : ''}" data-o="${k}" aria-haspopup="menu" title="${OKEYS[k]} — 이 블록만${o[k] != null && o[k] !== '' ? ' (고쳐 둠 ●)' : ` (지금은 스타일대로 ${s[k]}${k === 'ind' ? '자' : 'px'})`}">${label}<span class="cv"></span></button>`;
    return `<div class="bmrow bosp"><span class="mh" title="문서 스타일보다 먼저 — 이 블록${tb.length > 1 ? ` ${tb.length}개` : ''}만">이 블록만</span><span class="bmg">${btn('lh', `줄 ${v('lh')}`)}${btn('mt', `위 ${v('mt')}`)}${tb.some(indOk) ? btn('ind', `들여 ${v('ind')}자`) : ''}${any ? `<button class="bmb" data-act="ounset" title="스타일대로 — 이 블록만 둔 간격 풀기">${Icons.ui('restore')}</button>` : ''}</span></div>
      <div class="bmrow bopal"><span class="bmg"><button class="bmb" data-act="pal" title="개별 스타일 — 모아 둔 모양을 이 블록에">${Icons.ui('pal')}<span>개별 스타일에서 입히기…</span></button>${E.onStyle ? `<button class="bmb" data-act="style" title="문서 스타일 — 이 문서의 바탕글 · 제목 … 모양 전부">${Icons.ui('type')}<span>문서 스타일…</span></button>` : ''}</span></div>`;
  }
  async function oMenu(E, all, key, btn) {
    const tb = all.filter(xText).filter(x => key !== 'ind' || indOk(x)); if (!tb.length) return;
    const b = tb[0], o = b.o || {}, s = styleOfBlock(E, b), DS = typeof DocStyle !== 'undefined' ? DocStyle : null;
    const vals = key === 'lh' ? (DS ? DS.LHS : [24, 28, 32, 36]) : key === 'mt' ? (DS ? DS.MTS : [0, 4, 8, 12, 18, 24]) : (DS ? DS.INDS : [0, 1, 2]);
    const unit = n => key === 'ind' ? (n ? n + '자' : '없음') : key === 'mt' ? (n ? n + 'px' : '없음') : n + 'px';
    const has = o[key] != null && o[key] !== '';
    const r = btn.getBoundingClientRect(); closePop(E);   // 손잡이 메뉴는 닫고 값 메뉴만(마우스로 누르면 어차피 닫힘 — 손가락 · 키보드도 같게)
    const v = await U.menu([{ header: `${OKEYS[key]} — 이 블록${tb.length > 1 ? ` ${tb.length}개` : ''}만 (스타일은 ${unit(s[key])})` }, ...vals.map(n => ({ id: 'n:' + n, label: unit(n), on: has && +o[key] === n })), 'sep', { id: 'style', label: `스타일대로 — ${unit(s[key])}`, icon: 'restore', on: !has }], r.left, r.bottom + 4);
    if (v == null) return;
    setBlockO(E, tb, key, v === 'style' ? null : +v.slice(2));
  }
  // key가 null이면 이 블록만 둔 간격을 모두 푼다
  function setBlockO(E, blocks, key, val) {
    blocks = blocks.filter(xText); if (!blocks.length) return; push(E);
    for (const b of blocks) { const o = { ...(b.o || {}) }; if (key == null) { delete o.lh; delete o.mt; delete o.ind; } else if (val == null) delete o[key]; else o[key] = val; if (Object.keys(o).length) b.o = o; else delete b.o; const d = blkEl(E, b.id); if (d) styleBlock(d, b); }
    dirty(E);
  }

  // ---------- v0.56 낱개 스타일 모음(stylepal.js)이 쓰는 입힐 곳 · 입히기 · 지금 모양 ----------
  // 입힐 곳: 고른 글자(블록을 넘는 고르기 포함 — 글자 꾸밈만) > 블록째 고른 것 > 커서가 있는 블록(글자 꾸밈 + 정렬 · 간격). 창을 누르는 동안에도 잃지 않게 마지막 것을 E.palSnap에 기억
  // look = 바꿀 칸만 { f, sz(px), b, i, c, al, lh, mt, ind } — 없는 칸은 그대로. 크기는 글자 꾸밈의 크기 단계로(그 블록 스타일 크기와의 차이를 2px 단위로)
  function palLive(E) {
    if (E.destroyed) return null;
    const info = selInfo(E);
    if (info && !info.cells && info.list.length && !info.collapsed) { const list = info.list.filter(x => x.e > x.s && xText(x.b)).map(x => ({ id: x.b.id, s: x.s, e: x.e })); if (list.length) return { kind: 'text', list, x: info.x ? { xa: info.xa, xf: info.xf } : null }; }   // 고른 글자가 먼저
    if (E.bsel) { const ids = selBlocks(E).filter(xText).map(b => b.id); return ids.length ? { kind: 'block', ids } : null; }
    if (!info || info.cells || !info.list.length) return null;
    const c = cur(E); return c && !c.cell && c.b && xText(c.b) ? { kind: 'block', ids: [c.b.id] } : null;
  }
  function palTarget(E) {
    let live = palLive(E);
    if (E.palPin) { if (JSON.stringify(live) === E.palPin.live) live = null; else E.palPin = null; }   // 손잡이 메뉴에서 연 블록은 글의 고르기 · 커서가 바뀔 때까지 입힐 곳
    if (live) E.palSnap = live; const t = live || (E.palPin && E.palPin.t) || E.palSnap; if (!t) return null;
    if (t.kind === 'text') { const list = t.list.map(x => ({ ...x, b: (locate(E.blocks, x.id) || {}).b })).filter(x => x.b); if (!list.length) return null; const text = list.map(x => txt(x.b).slice(x.s, x.e)).join(' '); return { kind: 'text', n: list.reduce((a, x) => a + (x.e - x.s), 0), text, list, x: t.x }; }
    const blocks = t.ids.map(id => (locate(E.blocks, id) || {}).b).filter(b => b && xText(b)); if (!blocks.length) return null;
    return { kind: 'block', blocks, n: blocks.length, name: blocks.length > 1 ? `블록 ${blocks.length}개` : (DocStyleName(kindOf(blocks[0]))), text: txt(blocks[0]) };
  }
  const DocStyleName = k => typeof DocStyle !== 'undefined' ? DocStyle.kindName(k) : (TYPES[k] || '글');
  const baseSz = (E, b) => { const bt = btOf(E, b.id); const v = bt ? parseFloat(getComputedStyle(bt).fontSize) : NaN; return isFinite(v) && v > 0 ? v : (styleOfBlock(E, b).sz || 16); };
  function palApply(E, look) {
    const t = palTarget(E); if (!t || !look) return null;
    const L = look, list = t.kind === 'text' ? t.list : t.blocks.filter(b => txt(b)).map(b => ({ b, s: 0, e: txt(b).length }));
    push(E);
    if (L.f) applyMarkTo(E, list, 'f', L.f);
    if (L.b) applyMarkTo(E, list, 'b', true);
    if (L.i) applyMarkTo(E, list, 'i', true);
    if (L.c) applyMarkTo(E, list, 'c', L.c);
    if (L.sz) for (const x of list) { const step = Math.round((L.sz - baseSz(E, x.b)) / 2); applyMarkTo(E, [x], 'sz', step ? Math.max(-6, Math.min(12, step)) : null); }
    if (t.kind === 'block') for (const b of t.blocks) {
      if (L.al) { if (L.al === 'l') delete b.align; else b.align = L.al; }
      const o = { ...(b.o || {}) }; if (L.lh) o.lh = L.lh; if (L.mt != null && L.mt !== '') o.mt = L.mt; if (L.ind != null && L.ind !== '') o.ind = L.ind; if (Object.keys(o).length) b.o = o;
      const d = blkEl(E, b.id); if (d) styleBlock(d, b);
    }
    dirty(E);
    if (t.kind === 'text') { try { if (t.x) setXsel(E, t.x.xa, t.x.xf); else { const f = t.list[0], l = t.list[t.list.length - 1]; setRange(E, f.b.id, f.s, l.b.id, l.e); } } catch (e) { /* 다시 고르기는 덤 */ } }
    return t;
  }
  // 지금 모양(지금 모양을 모음에): 그 자리 글자 꾸밈 + 그 블록의 문서 스타일 · 이 블록만 둔 값
  function palAt(E) {
    const t = palTarget(E); if (!t) return null;
    const b = t.kind === 'text' ? t.list[0].b : t.blocks[0], s = styleOfBlock(E, b), o = b.o || {};
    const r = t.kind === 'text' ? (sliceRuns(b.runs, t.list[0].s, Math.max(t.list[0].s + 1, t.list[0].e))[0] || {}) : (b.runs || [])[0] || {};
    const m = marksOf(r); const base = baseSz(E, b);
    const look = {}; if (m.f || s.f) look.f = m.f || s.f; look.sz = Math.round(base + (m.sz || 0) * 2); if (m.b || s.b) look.b = true; if (m.i || s.i) look.i = true; if (m.c || s.c) look.c = m.c || s.c;
    look.al = b.align || s.al || 'l'; look.lh = o.lh || s.lh; look.mt = o.mt != null ? o.mt : s.mt; if (indOk(b)) look.ind = o.ind != null ? o.ind : s.ind;
    return look;
  }
  function palApi(E) {
    if (!E.palApi) E.palApi = { id: U.uid(), host: E.host, alive: () => !E.destroyed && document.body.contains(E.host), target: () => palTarget(E), apply: look => palApply(E, look), at: () => palAt(E), undo: () => { undo(E); }, keep: () => { const l = palLive(E); if (l) E.palSnap = l; } };
    return E.palApi;
  }
  function openPal(E, anchor, pinned) { if (typeof StylePal === 'undefined') return; const api = palApi(E); if (!pinned) { E.palPin = null; api.keep(); } const at = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null; hideBubble(E); StylePal.open({ api, anchor, at }); }   // v0.63 창은 누른 단추 아래에 — 막대를 숨기기 전에 단추 자리를 재 둔다

  // 이 문서에 쓴 글꼴(v0.23, 작가: '이 문서 안의 글꼴을 알아보는 기능'): 문서를 훑어 쓰인 글꼴을 모은다 —
  // v0.54: 문서 스타일의 종류마다(바탕글 · 제목 1~3 · 작은 글 · 인용 · 콜아웃 · 코드 · 대사 — 그 종류의 글이 있을 때만, 글꼴 '' = 설정의 역할 글꼴) + 글자에 입힌 글꼴(표 칸·단·접은글 안까지)과 곳 수. 지운 올린 글꼴도 알려 준다
  const FONT_NAME = Object.fromEntries(FONTS.filter(([k]) => k));
  function docFontsOf(blocks, head) {
    const s = typeof Store !== 'undefined' ? Store.settings() : {}; const DS = typeof DocStyle !== 'undefined' ? DocStyle : null;
    const res = DS ? DS.resolve(head || {}) : null;
    const roleKey = k => { const st = res ? DS.styleOf(res, k) : null; if (st && st.f) return st.f; const role = (k === 'h1' || k === 'h2') ? 'fontTitle' : k === 'quote' ? 'fontNote' : 'fontBody'; return s[role] || (role === 'fontTitle' ? 'danjung' : role === 'fontNote' ? 'hand' : 'gm'); };
    const use = new Map(); const add = (k, role, n) => { if (!k) return; const u = use.get(k) || { roles: [], n: 0 }; if (role && !u.roles.includes(role)) u.roles.push(role); u.n += n || 0; use.set(k, u); };
    const kinds = new Set();
    const scan = rs => { let text = false; for (const r of rs || []) { if (r.t && r.t.trim()) text = true; if (r.f) add(r.f, null, 1); if (r.hd === 1 || r.hd === 2) kinds.add('h' + r.hd); } return text; };
    walk(blocks || [], b => {
      if (b.type === 'table') { let t = false; for (const r of b.rows || []) for (const c of r.cells || []) if (scan(c.runs)) t = true; if (t) kinds.add('p'); return; }
      if (scan(b.runs)) kinds.add(kindOf(b));
    });
    const ORDER = DS ? DS.KEYS : ['h1', 'h2', 'h3', 'p', 'sm1', 'sm2', 'sm3', 'quote', 'callout', 'code', 'dlg'];
    const kname = k => DS ? DS.kindName(k) : k;
    ORDER.forEach(k => { if (kinds.has(k)) add(k === 'code' && !res ? 'mono' : roleKey(k), kname(k)); });
    const out = [];
    use.forEach((u, k) => {
      const gone = k !== 'mono' && typeof Fonts !== 'undefined' && Fonts.isU(k) && !Fonts.byK(k);
      const name = k === 'mono' ? '고정폭' : FONT_NAME[k] || (typeof Fonts !== 'undefined' && Fonts.nameOf(k)) || (gone ? '지운 글꼴' : k);
      const where = [...(gone ? ['둘레 글꼴로 보임'] : []), ...u.roles, ...(u.n ? [`글자 ${u.n}곳`] : [])].join(' · ');
      const ri = Math.min(99, ...u.roles.map(r => { const i = ORDER.findIndex(k2 => kname(k2) === r); return i < 0 ? 99 : i; }));
      out.push({ k, name, where, gone, n: u.n, ri });
    });
    return out.sort((a, b) => a.ri - b.ri || b.n - a.n);   // 스타일 종류 차례, 그다음 글자에 입힌 곳이 많은 차례
  }
  const docFonts = E => docFontsOf(E.blocks, (typeof Store !== 'undefined' && E.wid && Store.items(E.wid).get(E.docId)) || E.head || {});
  // 손잡이 ⋮⋮를 누르거나(v0.56: 우클릭도) — 고른 상태면 다른 손잡이 = 범위 늘리기, 고른 손잡이 = 모두에게 메뉴
  function handleMenu(E, bh, shift) {
    const id = bh.parentElement.dataset.id;
    if (E.bsel) { const ids = selIds(E); if (!ids.includes(id) || shift) { setSel(E, E.bsel.anchor, id); return; } const p = blockMenu(E, selTop(E), bh); p._anchor = bh; return; }
    if (shift) { setSel(E, id); return; }
    const loc = locate(E.blocks, id); if (loc) { hideBubble(E); const p = blockMenu(E, [loc.b], bh); p._anchor = bh; }
  }
  function wireBubble(E) {
    const bb = E.bubble;
    bb.addEventListener('pointerdown', e => e.preventDefault());   // 선택을 지킨다
    bb.addEventListener('click', e => { const btn = e.target.closest('button[data-a]'); if (btn) bubbleAct(E, btn.dataset.a, btn); });
  }
  // 꾸밈 막대 단추 하나의 일 — v0.49부터 원고 상세 도구바도 같은 일을 부른다(btn = 누른 단추, 작은 창은 그 단추 아래에)
  // v0.56 H ▾ · 블록 종류 ▾ 창 맨 아래 ‘모음에서 고르기…’(작가 10/26 15:32 ‘꾸밈 막대의 H▼ 로 된 곳을 클릭하면 하단에 모음으로 갈 수 있는 버튼’)
  const PAL_PI = `<i class="pisep"></i><button class="pi palpi" data-pal="1" title="개별 스타일 — 모아 둔 모양을 골라 입히기"><small class="sk">${Icons.ui('pal')}</small>개별 스타일에서 고르기…</button>`;
  const palPi = (E, p, btn) => { const b = p.querySelector('[data-pal]'); if (b) b.addEventListener('click', () => { closePop(E); openPal(E, btn); }); };
  function bubbleAct(E, a, btn) {
    {
      const m = marksAtSel(E);
      if (a === 'bius') { keepSel(E); const p = popover(E, btn, `<div class="mh">글자 모양 — 고른 글자만</div>${BIUS.map(([k, g, n, kb]) => `<button class="pi ${m[k] ? 'on' : ''}" data-mk="${k}" title="${n} (${kb})"><small class="sk">${g}</small>${n}</button>`).join('')}`); $$('.pi', p).forEach(b => b.addEventListener('click', () => { closePop(E); applyMark(E, b.dataset.mk); })); return; }
      if (a === 'sz-' || a === 'sz+') { const cur = m.sz || 0; const nv = Math.max(-2, Math.min(4, cur + (a === 'sz+' ? 1 : -1))); return applyMark(E, 'sz', nv || null); }
      if (a === 'clear') {   // v0.54 ㉡(작가 01:15 답): × = 작은 창 둘 — 글자 꾸밈만(지금까지의 서식 지우기) · 바탕글로(블록 종류 · 정렬 · 색 · 바탕 · 간격까지 ‘글’의 문서 스타일 그대로)
        keepSel(E); const p = popover(E, btn, `<div class="mh">서식 지우기</div><button class="pi" data-cl="marks"><small class="sk">×</small>글자 꾸밈만<small class="pih">굵게 · 색 · 글꼴 · 크기 …</small></button><button class="pi" data-cl="all"><small class="sk">글</small>바탕글로<small class="pih">블록 종류 · 정렬 · 바탕까지</small></button>`);
        $$('.pi', p).forEach(b => b.addEventListener('click', () => { closePop(E); if (b.dataset.cl === 'all') clearAll(E); else clearMarks(E); })); return;
      }
      if (a === 'link') return askLink(E);
      if (a === 'doc') return askDocLink(E);
      if (a === 'pal') { openPal(E, btn); return; }   // v0.56 꾸밈 막대 ‘모음’
      if (a === 'font') {
        keepSel(E); const up = Fonts.pairs();   // 올린 글꼴(3-3e ②)은 기본 글꼴 아래에, 많으면 팝오버 안에서 굴린다
        const fb = ([k, n]) => `<button class="pi ${(m.f || '') === k ? 'on' : ''}" data-f="${k}" style="${k ? `font-family:var(--font-${k})` : ''}">${esc(n)}</button>`;
        const here = docFonts(E);   // 맨 위: 이 문서에 쓴 글꼴(v0.23)
        const hb = h => `<button class="pi fu ${(m.f || '') === h.k ? 'on' : ''} ${h.gone ? 'gone' : ''}" data-f="${esc(h.k)}" ${h.gone ? 'disabled' : ''} title="${esc(h.name + ' — ' + h.where)}"><span class="fun" style="${/^[a-z0-9]+$/i.test(h.k) && !h.gone ? `font-family:var(--font-${h.k})` : ''}">${esc(h.name)}</span><small>${esc(h.where)}</small></button>`;
        const p = popover(E, btn, `${here.length ? `<div class="mh">이 문서에 쓴 글꼴 · ${here.length}</div>${here.map(hb).join('')}<div class="mh">모든 글꼴</div>` : '<div class="mh">글꼴</div>'}${FONTS.map(fb).join('')}${up.length ? `<div class="mh">올린 글꼴</div>${up.map(fb).join('')}` : ''}`, 'fontp');
        $$('.pi:not([disabled])', p).forEach(b => b.addEventListener('click', () => { closePop(E); applyMark(E, 'f', b.dataset.f || null); })); return;
      }
      if (a === 'hd') { keepSel(E); const p = popover(E, btn, `<div class="mh big">고른 글자만</div><div class="mh">제목 크기로 — 블록 전체는 맨 앞 '블록:'에서</div>${[['', '본문'], ['1', '제목 1'], ['2', '제목 2'], ['3', '제목 3']].map(([k, n]) => `<button class="pi ${String(m.hd || '') === k ? 'on' : ''}" data-hd="${k}"><span class="${k ? 'r hd' + k : ''}">${n}</span></button>`).join('')}${PAL_PI}`); $$('.pi[data-hd]', p).forEach(b => b.addEventListener('click', () => { closePop(E); applyMark(E, 'hd', b.dataset.hd ? +b.dataset.hd : null); })); palPi(E, p, btn); return; }
      if (a === 'type') {
        keepSel(E); const info = E.savedSel; const blocks = info ? info.list.map(x => x.b).filter(b => !EDITLESS[b.type]) : []; const curT = blocks[0] ? blocks[0].type : 'p'; const curH = blocks[0] && blocks[0].type === 'toggle' && blocks[0].h ? 'h' + blocks[0].h : '';   // v0.43 접은글 제목 1~3은 둘 다 켜짐
        // 글자를 일부만 고른 채 제목을 고르면 알려 준다: 드롭다운은 블록 전체(노션과 같음), 고른 글자만은 H
        const partial = !!info && info.list.some(x => x.s > 0 || x.e < txt(x.b).length);
        const p = popover(E, btn, `<div class="mh big">블록 전체${blocks.length > 1 ? ` · ${blocks.length}개` : ''}</div><div class="mh">종류 바꾸기 — 고른 글자만은 H</div>${Object.keys(TYPES).map(k => `<button class="pi ${curT === k || curH === k ? 'on' : ''}" data-t="${k}"><small class="sk">${esc(SHORT[k])}</small>${TYPES[k]}</button>`).join('')}${curT === 'toggle' ? '<div class="mh">접은글에 제목 1~3 = 접은글 그대로 제목 크기</div>' : ''}${PAL_PI}`);
        palPi(E, p, btn); $$('.pi[data-t]', p).forEach(b => b.addEventListener('click', () => { closePop(E); E.savedSel = null; const t = b.dataset.t; const changes = blocks.some(x => x.type !== t); setBlockType(E, blocks, t); if (info && info.x) setXsel(E, info.xa, info.xf); if (partial && changes && /^h[123]$/.test(t)) U.toast('블록 전체가 바뀝니다 — 고른 글자만은 H 단추로', 4200); })); return;
      }
      if (a === 'color' || a === 'hl') {
        keepSel(E); const key = a === 'color' ? 'c' : 'h', sets = a === 'color' ? COLORS : HILITES;
        const p = popover(E, btn, `<div class="mh">${a === 'color' ? '글자색' : '형광'}</div><div class="swrow">${sets.map(([k, n]) => `<button class="swb ${m[key] === k ? 'on' : ''}" data-v="${k}" title="${n}" style="--c:var(--${k})"></button>`).join('')}${a === 'color' ? `<button class="swb cut ${m.c === 'paper' ? 'on' : ''}" data-v="paper" title="뚫림 — 종이색으로 쓰여 바탕이 뚫린 듯 보임(콜아웃·바탕 있는 블록에서)"></button>` : ''}${m[key] && /^#/.test(m[key]) ? `<button class="swb on" data-v="${esc(m[key])}" title="지금 색" style="--c:${esc(m[key])}"></button>` : ''}<button class="swb none" data-v="" title="없음">×</button></div><button class="pi" data-more>다른 색…</button>`);
        $$('.swb', p).forEach(b => b.addEventListener('click', () => { closePop(E); applyMark(E, key, b.dataset.v || null); }));
        $('[data-more]', p).addEventListener('click', () => { const r = btn.getBoundingClientRect(); closePop(E); pickMarkColor(E, key, r, a === 'color' ? '글자색' : '형광'); });
        return;
      }
    }
  }
  // ---------- v0.49 도구바 도구(이식 2-2b) ----------
  // 꾸밈 막대 · / 메뉴 · 블록 손잡이 메뉴의 일을 하나씩 단추로 — 원고 상세 도구바가 이 목록(tools())을 가져간다. 여기 더하면 ‘도구바 고치기’에 바로 나온다.
  // [id, 이름, 무리, 그림, 단축키] — 무리: fmt 글자 꾸밈(고른 글자) · blk 블록 종류(커서가 있는 블록 · 고른 블록) · ins 넣기(커서 블록 뒤 — 빈 글이면 그 자리) · arr 블록 손질
  const tgly = t => `<b class="tgl">${t}</b>`;
  const TOOLS = [
    ['type', '블록 종류', 'blk', () => `${Icons.ui('type')}<span class="tyn"></span>`],
    ['b', '굵게', 'fmt', () => '<b class="tgl">B</b>', 'Ctrl+B'], ['i', '기울임', 'fmt', () => '<i class="tgl">I</i>', 'Ctrl+I'], ['u', '밑줄', 'fmt', () => '<u class="tgl">U</u>', 'Ctrl+U'], ['s', '취소선', 'fmt', () => '<s class="tgl">S</s>', 'Ctrl+Shift+X'], ['code', '코드', 'fmt', () => '<code class="tgl cdg">&lt;/&gt;</code>', 'Ctrl+E'],
    ['hd', '제목 글자', 'fmt', () => tgly('H')], ['font', '글꼴', 'fmt', () => tgly('가')], ['sz+', '글자 크게', 'fmt', () => tgly('가<small>+</small>')], ['sz-', '글자 작게', 'fmt', () => tgly('가<small>−</small>')],   // v0.55 가+ 가− 차례(작가 10/26 14:26)
    ['color', '글자색', 'fmt', () => '<b class="tgl cA">A</b>'], ['hl', '형광', 'fmt', () => '<b class="tgl cH">형</b>'], ['link', '링크', 'fmt', () => Icons.ui('clip'), 'Ctrl+K'], ['doc', '문서 링크', 'fmt', () => Icons.ui('at')], ['clear', '서식 지우기', 'fmt', () => Icons.ui('x')],
    ...['p', 'h1', 'h2', 'h3', 'sm1', 'sm2', 'sm3', 'bullet', 'number', 'check', 'quote', 'toggle', 'callout'].map(k => [k, TYPES[k], 'blk', () => tgly(esc(SHORT[k]))]),   // v0.54 작은 글 1~3(대사는 아래 ‘대사’ 도구 — 따옴표 + 블록 종류)
    ['codeb', '코드 블록', 'blk', () => tgly(esc(SHORT.code))],
    ['dlg', '대사', 'ins', () => tgly('“”')], ['scene', '장면 전환', 'ins', () => tgly('＊')],
    ['hr', '구분선', 'ins', () => tgly(SHORT.hr)], ['table', '표', 'ins', () => Icons.ui('table')], ['cols', '단', 'ins', () => Icons.ui('cols')], ['bookmark', '북마크', 'ins', () => Icons.ui('bookmark')], ['image', '그림', 'ins', () => Icons.ui('image')],
    ['al', '왼쪽 정렬', 'arr', () => Icons.ui('alignL'), 'Ctrl+1'], ['ac', '가운데 정렬', 'arr', () => Icons.ui('alignC'), 'Ctrl+2'], ['ar', '오른쪽 정렬', 'arr', () => Icons.ui('alignR'), 'Ctrl+3'],
    ['bc', '블록 글자색', 'arr', () => '<b class="tgl cA bk">A</b>'], ['bg', '블록 바탕', 'arr', () => '<b class="tgl cB"></b>'],
    ['dup', '블록 복제', 'arr', () => Icons.ui('copy'), 'Ctrl+D'], ['up', '블록 위로', 'arr', () => Icons.ui('up'), 'Alt+↑'], ['down', '블록 아래로', 'arr', () => Icons.ui('down'), 'Alt+↓'], ['del', '블록 지우기', 'arr', () => Icons.ui('trash')], ['bmenu', '블록 메뉴', 'arr', () => Icons.ui('grip')]
  ];
  const TOOL_BY = Object.fromEntries(TOOLS.map(t => [t[0], t]));
  const tools = () => TOOLS.map(([id, n, g, i, key]) => ({ id, n, g, html: i(), key: key || '' }));
  const needText = () => U.toast('꾸밀 글자를 먼저 고르세요', 2400);
  const needBlock = () => U.toast('본문에서 줄을 하나 누른 뒤 써 보세요', 2400);
  // 도구가 일할 블록: 블록째 고른 것 > 글자 고르기가 걸친 블록 > 커서가 있는 블록(표 칸이면 그 표)
  function toolBlocks(E) {
    if (E.bsel) return { tops: selTop(E), all: selBlocks(E) };
    const info = selInfo(E);
    if (info && !info.cells && !info.collapsed && info.list.length) { const bs = []; info.list.forEach(x => { if (!bs.includes(x.b)) bs.push(x.b); }); return { tops: bs, all: bs }; }
    const c = cur(E); if (!c) return { tops: [], all: [] };
    const b = c.cell ? c.tb : c.b; return b ? { tops: [b], all: [b] } : { tops: [], all: [] };
  }
  function typePop(E, btn) {
    const blocks = toolBlocks(E).all.filter(b => !EDITLESS[b.type] && b.type !== 'image'); if (!blocks.length) { needBlock(); return; }
    const info = E.bsel ? null : selInfo(E); if (info && !info.collapsed) E.savedSel = info;
    const b0 = blocks[0], curT = b0.type, curH = curT === 'toggle' && b0.h ? 'h' + b0.h : '';
    const p = popover(E, btn, `<div class="mh">블록 종류${blocks.length > 1 ? ` · ${blocks.length}개` : ''}</div>${Object.keys(TYPES).map(k => `<button class="pi ${curT === k || curH === k ? 'on' : ''}" data-t="${k}"><small class="sk">${esc(SHORT[k])}</small>${TYPES[k]}</button>`).join('')}${PAL_PI}`);
    p._anchor = btn; palPi(E, p, btn);
    $$('.pi[data-t]', p).forEach(x => x.addEventListener('click', () => { closePop(E); E.savedSel = null; setBlockType(E, blocks, x.dataset.t); if (info && info.x) setXsel(E, info.xa, info.xf); }));
  }
  function blockColorPop(E, all, key, btn) {
    const b = all[0], same = all.every(x => (x[key] || '') === (b[key] || ''));
    const p = popover(E, btn, `<div class="mh">${key === 'bg' ? '블록 바탕' : '블록 글자색'}</div>${swrow(key, key === 'bg' ? BGS : [...COLORS, ['paper', '뚫림 (종이색)']], same ? b[key] : null, key === 'bg')}`);
    p._anchor = btn;
    p.addEventListener('click', e => {
      const t = e.target.closest('.swb'); if (!t) return;
      if (t.dataset.more) {
        const r = t.getBoundingClientRect(); closePop(E);
        const preview = v => all.forEach(x => { const d = blkEl(E, x.id); if (d) styleBlock(d, v === undefined ? x : { ...x, [key]: v }); });
        Picker.open({ x: r.left, y: r.bottom + 8, value: /^#/.test(b[key] || '') ? b[key] : (key === 'bg' ? '#CB912F33' : '#3A5BA0'), alpha: key === 'bg', title: key === 'bg' ? '블록 바탕' : '블록 글자색', onPreview: preview, onCancel: () => preview(undefined), onPick: v => { preview(undefined); setBlockStyle(E, all, key, v); } });
        return;
      }
      closePop(E); setBlockStyle(E, all, key, t.dataset.v || null);
    });
  }
  // 대사(견본 도구바 v5-8): 그 줄의 글을 “ ”로 감싸고, 이미 감싸였으면 벗김. 빈 줄이면 “|” 사이에 커서
  // v0.54(견본 ㄷ ‘대사’ — 작가 01:15 답): 글 블록이면 블록 종류도 ‘대사’로(문서 스타일의 대사 모양 — 소설용은 들여쓰지 않음), 벗길 때는 ‘글’로. 한 줄 칸 · 목록 · 제목은 따옴표만
  function toggleDialog(E, blocks) {
    blocks = blocks.filter(b => !EDITLESS[b.type] && b.type !== 'hr' && b.type !== 'image' && b.type !== 'code'); if (!blocks.length) { needBlock(); return; }
    const wrapped = b => /^“[\s\S]*”$/.test(txt(b)) && txt(b).length >= 2, undo = blocks.every(wrapped);
    push(E); let retype = false;
    for (const b of blocks) {
      const t = txt(b);
      if (undo) b.runs = mergeRuns(sliceRuns(b.runs, 1, t.length - 1));
      else { const s0 = t.startsWith('“') ? 1 : 0, e0 = t.length > s0 && t.endsWith('”') ? t.length - 1 : t.length; const mid = sliceRuns(b.runs, s0, e0), f = mid[0] ? marksOf(mid[0]) : {}, l = mid.length ? marksOf(mid[mid.length - 1]) : f; b.runs = mergeRuns([{ ...f, t: '“' }, ...mid, { ...l, t: '”' }]); }
      if (!b.runs.length) b.runs = [{ t: '' }];
      if (!E.oneLine) { if (undo && b.type === 'dlg') { b.type = 'p'; retype = true; } else if (!undo && b.type === 'p') { b.type = 'dlg'; retype = true; } }
      const bt = btOf(E, b.id); if (bt) paintRuns(bt, b);
    }
    if (retype) render(E);
    const last = blocks[blocks.length - 1]; if (!E.bsel) focusBlock(E, last.id, !undo && txt(last) === '“”' ? 1 : txt(last).length);
    dirty(E);
  }
  // 장면 전환: 커서 줄 뒤에 가운데 ‘＊ ＊ ＊’ 한 줄과 빈 줄(빈 글 줄이면 그 자리에) — 커서는 빈 줄로
  function insertScene(E, loc) {
    push(E); const sc = mk('p', '＊ ＊ ＊', { align: 'c' }), nb = mk('p');
    if (loc.b.type === 'p' && !txt(loc.b) && !(loc.b.kids && loc.b.kids.length)) loc.arr.splice(loc.i, 1, sc, nb); else loc.arr.splice(loc.i + 1, 0, sc, nb);
    E.bsel = null; render(E); focusBlock(E, nb.id, 0); dirty(E);
  }
  // 도구바에서 연 작은 창(글자색 · 블록 종류 · 블록 메뉴 등)은 도구바 아래 6px에 — 단추 아래로 재면 도구바 밑줄에 걸림
  function runTool(E, id, btn) {
    runTool0(E, id, btn);
    const p = E.pop; if (!p || !btn || E.host.contains(btn)) return; p._anchor = btn;
    const bar = btn.closest('[role="toolbar"]') || btn, top = bar.getBoundingClientRect().bottom - E.host.getBoundingClientRect().top + 6;
    if ((parseFloat(p.style.top) || 0) < top) p.style.top = top + 'px';
  }
  function runTool0(E, id, btn) {
    if (E.readOnly || E.destroyed || !TOOL_BY[id]) return;
    const g = TOOL_BY[id][2]; closeSlash(E); closeAt(E);
    if (E.oneLine && g !== 'fmt' && id !== 'dlg') { U.toast('한 줄 칸에서는 글자 꾸밈 · 대사만 돼요', 2400); return; }   // v0.50 제목 · 한 줄 요약 · 엔딩 한 줄
    if (g === 'fmt') {
      if (E.bsel && /^(b|i|u|s|code)$/.test(id)) { applyMarkBlocks(E, selBlocks(E), id); return; }
      const info = selInfo(E); if (!info || info.collapsed || !info.list.length) { needText(); return; }
      if (/^(b|i|u|s|code)$/.test(id)) { applyMark(E, id); return; }
      bubbleAct(E, id, btn); return;
    }
    if (id === 'type') { typePop(E, btn); return; }
    const { tops, all } = toolBlocks(E);
    if (!tops.length) { needBlock(); return; }
    if (g === 'blk') {
      const bs = all.filter(b => !EDITLESS[b.type] && b.type !== 'image'); if (!bs.length) { needBlock(); return; }
      const info = E.bsel ? null : selInfo(E); setBlockType(E, bs, id === 'codeb' ? 'code' : id); if (info && info.x) setXsel(E, info.xa, info.xf); return;
    }
    if (id === 'dlg') { toggleDialog(E, all); return; }
    if (g === 'ins') {
      const loc = locate(E.blocks, tops[tops.length - 1].id); if (!loc) return; E.bsel = null;
      const emptyP = loc.b.type === 'p' && !txt(loc.b) && !(loc.b.kids && loc.b.kids.length);
      if (id === 'scene') { insertScene(E, loc); return; }
      if (id === 'hr') { push(E); const hr = mk('hr'), nb = mk('p'); if (emptyP) loc.arr.splice(loc.i, 1, hr, nb); else loc.arr.splice(loc.i + 1, 0, hr, nb); render(E); focusBlock(E, nb.id, 0); dirty(E); return; }
      if (id === 'table') { push(E); const tb = TableBlock.make(3, 3); if (emptyP) loc.arr.splice(loc.i, 1, tb); else loc.arr.splice(loc.i + 1, 0, tb); render(E); TableBlock.focusCell(tableApi(E), tb, 0, 0, 'start'); dirty(E); return; }
      if (id === 'cols') { insertCols(E, loc, 2); return; }
      if (id === 'bookmark') { askBookmark(E, loc, null); return; }
      if (id === 'image') { pickImage(E, loc); return; }
      return;
    }
    if (id === 'al' || id === 'ac' || id === 'ar') { setBlockStyle(E, all, 'align', id === 'al' ? null : id[1]); return; }
    if (id === 'bc' || id === 'bg') { blockColorPop(E, all, id === 'bc' ? 'c' : 'bg', btn); return; }
    if (id === 'dup') { dupBlocks(E, tops); return; }
    if (id === 'del') { delBlocks(E, tops); return; }
    if (id === 'up' || id === 'down') { moveBlocks(E, tops, id === 'up' ? -1 : 1); return; }
    if (id === 'bmenu') { const p = blockMenu(E, tops, btn); if (p) p._anchor = btn; }
  }
  // 도구바가 단추 모양을 맞출 때 읽는 지금 상태(고른 글자의 꾸밈 · 블록 종류 · 정렬)
  function toolState(E) {
    if (E.destroyed) return null;
    const info = selInfo(E), text = !!E.bsel || !!(info && !info.collapsed && info.list.length);
    const m = info && !info.collapsed ? marksAtSel(E) : {}, b = toolBlocks(E).all[0] || null;
    return { text, block: !!b, marks: m, type: b ? b.type : '', h: b && b.type === 'toggle' ? (b.h || 0) : 0, align: b ? (b.align || '') : '', name: b ? (b.type === 'toggle' && b.h ? `접은글 · 제목 ${b.h}` : (NAMES()[b.type] || '글')) : '' };
  }
  // 링크·문서 링크 글자를 눌렀을 때
  function onLinkClick(E, e) {
    const sp = e.target.closest('.r.lk, .r.dl'); if (!sp || !E.host.contains(sp)) return; let m = {}; try { m = JSON.parse(sp.dataset.m || '{}'); } catch (x) { }
    if (m.doc) { if (E.onGoDoc) { e.preventDefault(); const tg = (E.docs ? E.docs() : []).find(x => x.id === m.doc); U.menu([{ id: 'go', label: (tg && tg.go) || '문서로 가기', icon: 'open' }, { id: 'rm', label: '링크 지우기', icon: 'x' }], e.clientX, e.clientY).then(r => { if (r === 'go') E.onGoDoc(m.doc); if (r === 'rm') { selectSpan(E, sp); applyMark(E, 'doc', null); } }); } return; }
    if (m.link) { e.preventDefault(); U.menu([{ header: m.link }, { id: 'open', label: '새 탭에서 열기', icon: 'open' }, { id: 'edit', label: '주소 고치기', icon: 'edit' }, { id: 'rm', label: '링크 지우기', icon: 'x' }], e.clientX, e.clientY).then(r => { if (r === 'open') { const a = document.createElement('a'); a.href = m.link; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); } if (r === 'edit') { selectSpan(E, sp); askLink(E); } if (r === 'rm') { selectSpan(E, sp); applyMark(E, 'link', null); } }); }
  }
  function selectSpan(E, sp) { const r = document.createRange(); r.selectNodeContents(sp); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); E.savedSel = selInfo(E); }

  // ---------- / 메뉴 ----------
  function openSlash(E, loc) {
    closeSlash(E); closeAt(E); hideBubble(E);
    const m = el('<div class="slash" role="menu"></div>'); E.host.appendChild(m);
    // 자리는 화면 좌표로(들여쓴·접은글 안의 블록은 offsetTop이 부모 블록 기준이라 어긋났다)
    const d = loc.bt.parentElement, r = d.getBoundingClientRect(), hr = E.host.getBoundingClientRect(); m.style.top = (r.bottom - hr.top + 4) + 'px'; m.style.left = Math.max(0, r.left - hr.left) + 'px';
    E.slash = { el: m, loc, q: null, i: 0, items: [] }; filterSlash(E, '');
  }
  const SLASH_ICON = { table: 'table', p: 'lines', h1: 'edit', h2: 'edit', h3: 'edit', bullet: 'lines', number: 'lines', check: 'check', quote: 'lines', toggle: 'chevron', callout: 'pick', code: 'lines', hr: 'lines', cols: 'side', bookmark: 'clip' };
  // 거르기: 한글은 자모로 풀어 맞춘다(hangul.js) — 조합 중인 '북ㅁ'·'북맠'도 '북마크'에. 이름 앞부분이 맞는 것부터
  function filterSlash(E, q) {
    const S = E.slash; if (!S) return; const same = q === S.q; S.q = q;
    S.items = Hangul.filter(q.trim(), SLASH.map((it, i) => i), i => ({ names: [SLASH[i][1]], aliases: [...(ALIAS[SLASH[i][0]] || []), ...(SLASH_ALIAS[SLASH[i][0]] || [])] }));
    S.i = same ? Math.min(S.i, Math.max(0, S.items.length - 1)) : 0;   // 글이 그대로면(조합 중 같은 글자로 여러 번 불림) 고른 줄을 지킨다
    S.el.innerHTML = `<div class="mh">블록 바꾸기${q ? ` · "${esc(q)}"` : ''}</div>` + (S.items.length ? S.items.map((ix, i) => { const [k, name, hint] = SLASH[ix]; return `<div class="mi ${i === S.i ? 'on' : ''}" data-k="${ix}">${Icons.ui(SLASH_ICON[k] || 'lines')}<span>${name}</span><small>${esc(hint || '')}</small></div>`; }).join('') : '<div class="mi dim">맞는 블록이 없습니다</div>') + `<div class="mh">살아 있는 블록 · 3-4에서</div>${LIVE.map(n => `<div class="mi dim"><span>${n}</span></div>`).join('')}`;
    $$('.mi[data-k]', S.el).forEach(x => x.addEventListener('pointerdown', e => { e.preventDefault(); pickSlash(E, +x.dataset.k); }));
  }
  function slashKey(E, e) {
    const S = E.slash; if (!S) return false;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!S.items.length) return true; S.i = (S.i + (e.key === 'ArrowDown' ? 1 : S.items.length - 1)) % S.items.length; $$('.mi[data-k]', S.el).forEach((x, i) => x.classList.toggle('on', i === S.i)); const on = $('.mi.on', S.el); if (on) on.scrollIntoView({ block: 'nearest' }); return true; }
    if (e.key === 'Enter' || e.key === 'Tab') {
      if (E.composing || e.isComposing) { S.enterPending = true; return true; }   // 한글 조합 중의 Enter는 글자를 끝내는 키: 조합이 끝나면(compositionend) 고른다
      e.preventDefault(); if (S.items.length) pickSlash(E, S.items[S.i]); else closeSlash(E); return true;
    }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSlash(E); return true; }
    return false;
  }
  function pickSlash(E, ix) {
    const S = E.slash; if (!S) return; const loc = locate(E.blocks, S.loc.b.id); closeSlash(E); if (!loc) return;
    const [type, , , extra] = SLASH[ix] || [];
    const clearText = () => { setText(loc.b, ''); const bt = btOf(E, loc.b.id); if (bt) paintRuns(bt, loc.b); };
    if (type === 'cols') { clearText(); insertCols(E, loc, (extra && extra.n) || 2); return; }
    if (type === 'bookmark') { clearText(); askBookmark(E, loc, null); return; }
    if (type === 'image') { clearText(); pickImage(E, loc); return; }
    if (type === 'table') { push(E); const tb = TableBlock.make(3, 3); if (loc.b.type === 'p' && !(loc.b.kids && loc.b.kids.length)) loc.arr.splice(loc.i, 1, tb); else { clearText(); loc.arr.splice(loc.i + 1, 0, tb); } render(E); TableBlock.focusCell(tableApi(E), tb, 0, 0, 'start'); dirty(E); return; }   // 표: 3×3, 머리 줄 켬
    push(E);
    if (type === 'hr') { loc.b.type = 'hr'; setText(loc.b, ''); const nb = mk('p'); loc.arr.splice(loc.i + 1, 0, nb); render(E); focusBlock(E, nb.id, 0); }
    else if (tgHead(loc.b, type)) { setText(loc.b, ''); loc.b.h = +type[1]; render(E); focusBlock(E, loc.b.id, 0); }   // v0.43: 빈 접은글 제목에서 / 제목 1~3 = 접은글 그대로 제목 크기
    else { loc.b.type = type; setText(loc.b, ''); if (type !== 'check') delete loc.b.checked; delete loc.b.h; if (type !== 'toggle') delete loc.b.closed; if (extra) Object.assign(loc.b, extra); render(E); focusBlock(E, loc.b.id, 0); }
    dirty(E);
  }
  function closeSlash(E) { if (E.slash) { E.slash.el.remove(); E.slash = null; } }

  // ---------- @ 문서 찾기 (3-3c ⑥) ----------
  // 글 중에 @를 치면 이 작품의 문서를 찾는 메뉴(/ 메뉴와 같은 결). @ 뒤에 친 글자로 거르고(한글 자모), ↑↓ Enter로 고르면 '@검색어'가 문서 링크 글자로 바뀐다.
  // Esc를 누르거나, 맞는 문서가 없는데 빈칸을 치면 메뉴만 닫히고 @ 글자는 그대로. E.at = { el, id(블록), pos(@ 자리), q, i, items }
  function openAt(E, loc, pos) {
    closeAt(E); hideBubble(E);
    const m = el('<div class="slash atm" role="listbox" aria-label="문서 링크"></div>'); E.host.appendChild(m);
    E.at = { el: m, id: loc.b.id, pos, q: null, i: 0, items: [] };
    atFilter(E, '');
    // 자리: @ 글자 바로 아래(치는 동안 움직이지 않게)
    const p1 = posAt(loc.bt, pos), p2 = posAt(loc.bt, pos + 1); const r = document.createRange(); r.setStart(p1.node, p1.offset); r.setEnd(p2.node, p2.offset);
    let rc = r.getBoundingClientRect(); if (!rc.height) rc = loc.bt.getBoundingClientRect(); const hr = E.host.getBoundingClientRect(); const w = m.offsetWidth || 280;
    m.style.left = Math.max(0, Math.min(rc.left - hr.left - 8, E.host.clientWidth - w)) + 'px'; m.style.top = (rc.bottom - hr.top + 6) + 'px';
  }
  function closeAt(E) { if (E.at) { E.at.el.remove(); E.at = null; } }
  // 지금 블록의 화면 글자에서 '@검색어'를 다시 읽는다. 커서가 @ 앞으로 가거나 @가 지워지면 닫는다
  function atUpdate(E, loc) {
    const A = E.at; if (!A) return; loc = loc || cur(E);
    if (!loc || loc.b.id !== A.id) { closeAt(E); return; }
    const t = readText(loc.bt), off = caretOffset(loc.bt);
    if (off == null || off <= A.pos || t[A.pos] !== '@') { closeAt(E); return; }
    const q = t.slice(A.pos + 1, off); if (q.length > 40 || q.includes('\n') || /^\s/.test(q)) { closeAt(E); return; }   // @ 바로 뒤 빈칸이면 찾기가 아님
    atFilter(E, q);
    if (!A.items.length && /\s$/.test(q)) closeAt(E);   // 맞는 문서가 없는데 빈칸: 그냥 @ 글자
  }
  function atFilter(E, q) {
    const A = E.at; if (!A) return; const same = q === A.q; A.q = q;
    const docs = (E.docs ? E.docs() : []).filter(d => d.id !== E.docId);
    A.items = Hangul.filter(q.trim(), docs, d => ({ names: [d.name] })).slice(0, 50);
    A.i = same ? Math.min(A.i, Math.max(0, A.items.length - 1)) : 0;
    A.el.innerHTML = `<div class="mh">문서 링크${q.trim() ? ` · "${esc(q.trim())}"` : ' · 이름을 치면 걸러집니다'}</div>`
      + (A.items.length ? A.items.map((d, i) => `<div class="mi ${i === A.i ? 'on' : ''}" data-i="${i}" role="option">${docIco(d.icon)}<span>${esc(d.name)}</span><small>${esc(d.where || '')}</small></div>`).join('') : '<div class="mi dim">맞는 문서가 없습니다 — @ 글자로 둡니다</div>')
      + '<div class="mh ft">↑↓ 고르기 · Enter 잇기 · Esc 그냥 @</div>';
    $$('.mi[data-i]', A.el).forEach(x => x.addEventListener('pointerdown', ev => { ev.preventDefault(); pickAt(E, +x.dataset.i); }));
  }
  function atKey(E, e) {
    const A = E.at; if (!A) return false;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeAt(E); return true; }
    if (!A.items.length) return false;   // 맞는 문서가 없으면 키는 평소대로(Enter = 새 블록)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); A.i = (A.i + (e.key === 'ArrowDown' ? 1 : A.items.length - 1)) % A.items.length; $$('.mi[data-i]', A.el).forEach((x, i) => x.classList.toggle('on', i === A.i)); const on = $('.mi.on', A.el); if (on) on.scrollIntoView({ block: 'nearest' }); return true; }
    if (e.key === 'Enter' || e.key === 'Tab') { if (E.composing || e.isComposing) { A.enterPending = true; return true; } e.preventDefault(); pickAt(E, A.i); return true; }
    return false;
  }
  // 고르면: '@검색어'를 문서 이름(문서 링크 꾸밈)으로 바꾸고 뒤에 빈칸 하나(이어 치는 글자가 링크에 붙지 않게). 연결 배지에도 센다
  function pickAt(E, ix) {
    const A = E.at; if (!A) return; const d = A.items[ix]; const loc = locate(E.blocks, A.id) || TableBlock.findCell(E.blocks, A.id); const bt = btOf(E, A.id);   // 표 칸에서도
    if (!d || !loc || !bt) { closeAt(E); return; }
    const off = caretOffset(bt); const end = off != null && off > A.pos ? off : A.pos + 1 + (A.q || '').length;
    loc.b.runs = readRuns(bt);   // 조합으로 막 들어온 글자까지
    push(E);
    const runs = loc.b.runs; const first = sliceRuns(runs, A.pos, A.pos + 1)[0]; const m = first ? marksOf(first) : {}; delete m.link; delete m.doc;
    const after = sliceRuns(runs, end); const sp = !after.length || !/^\s/.test(after[0].t);
    loc.b.runs = mergeRuns([...sliceRuns(runs, 0, A.pos), { ...m, t: d.name, doc: d.id }, ...(sp ? [{ t: ' ' }] : []), ...after]);
    const pos = A.pos; closeAt(E); paintRuns(bt, loc.b); setCaret(bt, pos + d.name.length + 1); dirty(E); E.lastPush = 0;
    E.onDocLinked && E.onDocLinked(d.id);
  }
  // 조합 중(입력 이벤트가 덩어리를 바꾸지 않는 동안)에도 떠 있는 / 메뉴·@ 메뉴를 화면 글자로 거른다
  function liveMenus(E) {
    if (!E.slash && !E.at) return; const loc = cur(E);
    if (E.slash) { if (!loc || loc.b.id !== E.slash.loc.b.id) closeSlash(E); else { const t = readText(loc.bt); if (!t.startsWith('/')) closeSlash(E); else filterSlash(E, t.slice(1)); } }
    if (E.at) atUpdate(E, loc);
  }

  // ---------- 붙이기 ----------
  function wire(E) {
    const h = E.host;
    h.addEventListener('keydown', e => onKey(E, e));
    h.addEventListener('input', e => onInput(E, e));
    // 표 칸 안전망: 키 이벤트 없이 들어온 줄 나누기(사파리 한글 조합 끝의 Enter 등)는 칸 안에 문단을 만들지 않게 — 줄 바꿈은 칸 안 줄 바꿈, 줄 나누기는 아래 칸
    // 블록을 넘는 고르기 안전망(v0.42): 키 없이 들어오는 입력(받아쓰기 · 이모지 창 · 자판 제안 등)도 먼저 고른 범위를 지운다. 지우기 · 줄 나누기는 그걸로 끝
    h.addEventListener('beforeinput', e => { if (!E.xsel || !/^(insert|delete)/.test(e.inputType || '') || e.inputType === 'insertFromPaste') return; deleteXsel(E); if (e.cancelable && (/^delete/.test(e.inputType) || e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak')) e.preventDefault(); });
    h.addEventListener('beforeinput', e => { if (e.inputType !== 'insertParagraph' && e.inputType !== 'insertLineBreak') return; const loc = e.target.closest && e.target.closest('.xtct') ? cur(E) : null; if (!loc || !loc.cell) return; e.preventDefault(); if (e.inputType === 'insertLineBreak') tableApi(E).lineBreak(loc); else TableBlock.enter(tableApi(E), loc); });
    // 한 줄 칸 안전망(v0.50): 키 없이 들어온 줄 나누기(폰 자판의 Enter 등)는 블록을 나누지 않고 Enter의 일로 · 줄 바꿈은 breaks일 때만 칸 안에
    h.addEventListener('beforeinput', e => {
      if (!E.oneLine || (e.inputType !== 'insertParagraph' && e.inputType !== 'insertLineBreak')) return;
      e.preventDefault(); const loc = cur(E); if (!loc) return;
      if (e.inputType === 'insertLineBreak' && E.breaks) { push(E); insertAtCaret('\n'); const o2 = caretOffset(loc.bt); loc.b.runs = readRuns(loc.bt); paintRuns(loc.bt, loc.b); setCaret(loc.bt, o2); dirty(E); return; }
      if (e.inputType === 'insertParagraph' && E.onEnter) setTimeout(() => { if (!E.destroyed) E.onEnter(e); }, 0);
    });
    h.addEventListener('compositionstart', () => { if (E.xsel) deleteXsel(E); E.composing = true; });   // 조합 시작 키(229)에서 이미 지웠어야 하지만 키가 없는 기기용 안전망
    // 한글을 조합하는 동안에도 / 메뉴·@ 메뉴는 화면 글자로 거른다. compositionupdate는 화면이 바뀌기 전에 오는 브라우저가 있어
    // (크롬·파이어폭스) 한 박자 뒤에 한 번 더 읽고, 조합 중의 input(isComposing)에서도 읽는다(onInput → liveMenus)
    h.addEventListener('compositionupdate', () => { liveMenus(E); setTimeout(() => { if (E.composing) liveMenus(E); }, 0); });
    h.addEventListener('compositionend', () => {
      E.composing = false; const loc = cur(E); if (!loc) return; syncFromDom(E, loc); const t = txt(loc.b);
      if (E.slash) { const pend = E.slash.enterPending; E.slash.enterPending = false; if (!t.startsWith('/')) closeSlash(E); else { filterSlash(E, t.slice(1)); if (pend && E.slash && E.slash.items.length) pickSlash(E, E.slash.items[E.slash.i]); } }
      else if (t === '/' && loc.b.type !== 'hr' && loc.b.type !== 'code' && !loc.cell && !E.oneLine) openSlash(E, loc);
      if (E.at) { const pend = E.at.enterPending; E.at.enterPending = false; atUpdate(E, loc); if (pend && E.at && E.at.items.length) pickAt(E, E.at.i); }
    });
    h.addEventListener('paste', e => onPaste(E, e));
    h.addEventListener('dragover', e => { if (E.oneLine) return; if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) { e.preventDefault(); h.classList.add('dropping'); } });
    h.addEventListener('dragleave', () => h.classList.remove('dropping'));
    h.addEventListener('drop', e => { h.classList.remove('dropping'); if (E.oneLine) { if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) e.preventDefault(); return; } const files = Array.from((e.dataTransfer && e.dataTransfer.files) || []).filter(f => /^image\//.test(f.type)); if (!files.length) return; e.preventDefault(); const d = e.target.closest('.blk'); const loc = d ? locate(E.blocks, d.dataset.id) : locate(E.blocks, E.blocks[E.blocks.length - 1].id); if (loc) insertImages(E, loc, files); });
    h.addEventListener('blur', () => { if (E.isDirty) flush(E); }, true);
    // 손잡이를 눌러도 커서는 그대로. 마우스로 글을 누른 채 다른 블록의 글까지 끌면 블록을 넘어 글자 단위로 고른다(v0.42) —
    // 글 밖(블록 여백 · 불릿 · 빈 곳)에서 시작했거나 다른 단으로 넘어가면 블록 고르기. Shift+누르기는 범위 늘리기(블록 고르기면 블록, 글이면 글자)
    h.addEventListener('pointerover', e => { const a = e.target.closest('.bmk.mcard'); if (a && e.pointerType === 'mouse') clipBookmark(a); });
    h.addEventListener('contextmenu', e => { if (e.target.closest('.bmk') && Date.now() - (E.touchAt || 0) < 1500) e.preventDefault(); if (e.target.closest('.blk.t-table .xtc')) TableBlock.context(tableApi(E), e);
      const bh = e.target.closest('.bh'); if (bh && h.contains(bh) && Date.now() - (E.touchAt || 0) > 1500) { e.preventDefault(); handleMenu(E, bh); } });   // v0.56 ⋮⋮ 우클릭 = 누른 것과 같은 메뉴(작가 10/26 15:32 ‘우클릭 메뉴’) — 글 위의 우클릭은 그대로 브라우저 메뉴
    h.addEventListener('focusin', () => { if (typeof StylePal !== 'undefined' && StylePal.isOpen()) StylePal.bind(palApi(E)); });   // v0.56 모음 창이 열려 있으면 지금 쓰는 편집기가 입힐 곳   // 표 칸 우클릭 = 그 칸 색
    h.addEventListener('pointermove', e => TableBlock.hover(tableApi(E), e));
    h.addEventListener('focusin', e => TableBlock.focusIn(tableApi(E), e)); h.addEventListener('focusout', e => TableBlock.focusOut(tableApi(E), e));   // 터치로 길게 누르면 뜨는 기기 메뉴 대신 펼치기
    h.addEventListener('pointerdown', e => {
      E.ptype = e.pointerType;
      const inUi = !!e.target.closest('.bubble, .bpop'), mouse = e.pointerType === 'mouse' && e.button === 0 && !E.readOnly; E.downInUi = inUi;
      if (E.xsel && !inUi) {   // 블록을 넘는 고르기 중: Shift+누르기 = 끝 옮기기, 그 밖의 누르기 = 풀기(우클릭은 그대로)
        if (mouse && e.shiftKey) { const q = posFromPoint(E, e.clientX, e.clientY); if (q && setXsel(E, E.xsel.a, q)) { e.preventDefault(); E.dragEnd = Date.now(); return; } }
        if (e.button !== 2) { clearXsel(E); hideBubble(E); }
      } else if (mouse && e.shiftKey && !E.bsel && !inUi) {   // 커서(또는 블록 안 고르기)가 있는 채 다른 블록의 글을 Shift+누르기 = 거기까지 글자 고르기
        const sel = window.getSelection(), an = sel && sel.rangeCount ? xBlockAt(E, sel.anchorNode) : null, q = an && posFromPoint(E, e.clientX, e.clientY);
        if (q && q.id !== an.b.id && setXsel(E, { id: an.b.id, off: offsetIn(an.bt, sel.anchorNode, sel.anchorOffset) }, q)) { e.preventDefault(); E.dragEnd = Date.now(); return; }
      }
      if (e.target.closest('.blk.t-table') && TableBlock.down(tableApi(E), e)) return;   // 표: 줄·칸 손잡이·더하기 막대·칸 경계(열 너비)
      const ih = e.target.closest('.ih'); if (ih && !E.readOnly) { e.preventDefault(); resizeBox(E, ih, e); return; }   // 그림·북마크 크기 손잡이
      const bhp = e.target.closest('.bh');
      if (bhp) { e.preventDefault(); if (!E.readOnly && (e.button === 0 || e.pointerType !== 'mouse') && typeof BlockDrag !== 'undefined') BlockDrag.begin(dragApi(E), e, bhp.parentElement.dataset.id); return; }   // 손잡이: 누르면 메뉴(click), 끌면 블록 옮기기(blockdrag.js)
      const bmc = e.target.closest('.bmk.mcard');
      if (bmc && e.pointerType !== 'mouse') {   // 그림 카드를 길게 누르면 설명을 펼치고 접는다(누름은 메뉴)
        E.touchAt = Date.now(); clearTimeout(E.lpT); const sx = e.clientX, sy = e.clientY;
        E.lpT = setTimeout(() => { bmc.classList.toggle('open'); E.lpAt = Date.now(); }, 500);
        const stop = ev => { if (ev.type === 'pointermove' && Math.abs(ev.clientX - sx) < 8 && Math.abs(ev.clientY - sy) < 8) return; clearTimeout(E.lpT); document.removeEventListener('pointermove', stop); document.removeEventListener('pointerup', stop); document.removeEventListener('pointercancel', stop); };
        document.addEventListener('pointermove', stop); document.addEventListener('pointerup', stop); document.addEventListener('pointercancel', stop);
      }
      if (e.target.closest('.bubble, .bpop')) return;
      const d = e.target.closest('.blk');
      if (E.bsel && e.shiftKey && d) { e.preventDefault(); setSel(E, E.bsel.anchor, d.dataset.id); return; }
      if (E.bsel && !e.target.closest('.bc')) clearSel(E);
      if (e.pointerType !== 'mouse' || e.button !== 0 || !d || E.readOnly) return;
      // 글 칸에서 누른 자리 = 글자 끌기의 시작점(v0.42). 글 밖에서 누르면 없음 → 다른 블록으로 넘어가면 블록 고르기
      let a0 = null; if (e.target.closest('.bt')) { const c = caretAt(e.clientX, e.clientY), hit = c && xBlockAt(E, c.node); if (hit) a0 = { id: hit.b.id, off: offsetIn(hit.bt, c.node, c.off) }; }
      E.drag = { start: d.dataset.id, x: e.clientX, y: e.clientY, on: false, mode: null, a: a0, f: null, px: e.clientX, py: e.clientY };
      // 강조를 못 칠하는 브라우저(블록 고르기만): 콜아웃·접은글 안(자기 줄과 안쪽 글 사이, 안쪽 글끼리)에서 끄는 동안은 글자 고르기 그대로 — 상자 밖으로 나가야 블록 고르기(v0.22)
      const sameBox = (a, z) => { const A = blkEl(E, a), Z = blkEl(E, z); if (!A || !Z) return false; for (let c = A.closest('.blk.t-callout, .blk.t-toggle'); c; c = c.parentElement && c.parentElement.closest('.blk.t-callout, .blk.t-toggle')) if (c.contains(Z)) return true; return false; };
      // 블록을 넘는 글자 끌기: 손 자리의 글자까지 강조로 칠한다(브라우저 고르기는 시작 블록에 묶여 있어 그 칸 안에서는 투명하게 둔다). 시작 블록으로 돌아오면 브라우저 고르기 그대로
      const xUpd = () => {
        const D = E.drag; if (!D || !D.a) return; const q = posFromPoint(E, D.px, D.py); if (!q || !sameCol(E, D.a.id, q.id)) return;
        if (q.id === D.a.id) { if (D.f) { D.f = null; h.classList.remove('xseling'); if (XOWNER === E && !E.xsel) unpaintX(E); } return; }
        D.f = q; if (XOWNER && XOWNER !== E) { clearXsel(XOWNER); hideBubble(XOWNER); } XOWNER = E; h.classList.add('xseling'); hideBubble(E); paintX(E, xRange(E, { a: D.a, f: q }));
      };
      // 끄는 모양: 'x' 글자 고르기 · 'b' 블록 고르기(글 밖에서 시작했거나 단 안에서 시작해 단을 벗어남 — 끝까지) ·
      // 'xb' 글에서 시작했는데 손이 지금 단 묶음 위(단 안의 블록에는 끝을 둘 수 없음) — 그동안은 블록 고르기로 보이다가 단을 지나면 다시 글자 고르기
      const blockTo = (D, ev, quiet) => { const tid = blockAtY(E, ev.clientY); if (!tid) return; ev.preventDefault(); h.classList.add('bselecting'); if (quiet) E.selHinted = true; if (!E.bsel || E.bsel.focus !== tid) setSel(E, D.start, tid); };
      const mv = ev => {
        const D = E.drag; if (!D) return; D.px = ev.clientX; D.py = ev.clientY;
        if (!D.on && Math.abs(ev.clientX - D.x) < 4 && Math.abs(ev.clientY - D.y) < 4) return;
        if (D.mode === 'b') { blockTo(D, ev); return; }
        if (D.a && hlOk()) {   // 글에서 시작: 다른 블록의 글로 넘어가면 글자 고르기
          const q = posFromPoint(E, ev.clientX, ev.clientY); if (!q) return;
          if (q.id === D.a.id && !D.mode) return;   // 아직 시작 블록 안: 브라우저 고르기 그대로
          if (q.id !== D.a.id && !sameCol(E, D.a.id, q.id)) {
            if (D.f || D.mode === 'x') { D.f = null; h.classList.remove('xseling'); if (XOWNER === E && !E.xsel) unpaintX(E); }
            D.on = true; D.mode = colOf(E, D.a.id) ? 'b' : 'xb'; blockTo(D, ev, D.mode === 'xb'); return;   // 단 안에서 시작해 단을 벗어나면 블록 고르기(끝까지)
          }
          if (D.mode === 'xb') { E.bsel = null; paintSel(E); h.classList.remove('bselecting'); }   // 단 묶음을 지났으면 다시 글자 고르기
          D.mode = 'x'; D.on = true; xUpd(); return;
        }
        const tid = blockAtY(E, ev.clientY); if (!tid) return;
        if (!D.mode) { if (tid === D.start || sameBox(D.start, tid)) return; D.mode = 'b'; D.on = true; }
        blockTo(D, ev);
      };
      const onScroll = () => { if (E.drag && E.drag.mode === 'x') xUpd(); };   // 끝에 대고 있으면 브라우저가 굴린다 — 손이 가만 있어도 끝을 다시 잰다
      const up = () => {
        document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); document.removeEventListener('scroll', onScroll, true);
        h.classList.remove('bselecting', 'xseling'); const D = E.drag; E.drag = null; if (!D) return;
        if (D.mode === 'x') { E.dragEnd = Date.now(); if (D.f && setXsel(E, D.a, D.f)) return; if (XOWNER === E && !E.xsel) { XOWNER = null; unpaintX(E); } return; }
        if (D.on) E.dragEnd = Date.now();   // 'b' · 'xb'(단 묶음 위에서 놓음) = 블록 고르기 그대로
      };
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); document.addEventListener('scroll', onScroll, true);
    });
    h.addEventListener('click', e => {
      const fromUi = E.downInUi; E.downInUi = false;
      if (e.target.closest('.bubble, .bpop') || fromUi) return;   // 꾸밈 막대 · 작은 창에서 누르고 밖에서 뗀 것도(v0.42 — 끝에 새 줄이 생기던 것)
      if (e.target.closest('.xtadd, .xtg') && TableBlock.click(tableApi(E), e)) return;
      const bh = e.target.closest('.bh');
      if (bh) {
        if (Date.now() - (E.dragEnd || 0) < 400) return;   // 손잡이로 끌어 옮긴 직후의 누름은 메뉴를 열지 않음
        if (E.pop && E.pop._anchor === bh) { closePop(E); return; }
        handleMenu(E, bh, e.shiftKey); return;
      }
      const bc = e.target.closest('.bc'); if (bc) { const loc = locate(E.blocks, bc.parentElement.dataset.id); if (loc) { push(E); loc.b.checked = !loc.b.checked; repaintBlock(E, loc.b); dirty(E); } return; }
      const tg = e.target.closest('.tg'); if (tg) { const loc = locate(E.blocks, tg.parentElement.dataset.id); if (loc) toggleOpen(E, loc.b); return; }
      const ci = e.target.closest('.ci'); if (ci) { const loc = locate(E.blocks, ci.parentElement.dataset.id); if (loc) pickCalloutIcon(E, loc.b); return; }
      const ke = e.target.closest('.kempty'); if (ke) { const d = ke.closest('.blk'); const loc = locate(E.blocks, d.dataset.id); if (loc) { push(E); const nb = mk('p'); loc.b.kids = [nb]; delete loc.b.closed; render(E); focusBlock(E, nb.id, 0); dirty(E); } return; }
      const bmk = e.target.closest('.bmk'); if (bmk) { e.preventDefault(); if (Date.now() - (E.lpAt || 0) < 800) return; const loc = locate(E.blocks, bmk.closest('.blk').dataset.id); if (loc) bookmarkMenu(E, loc.b, e.clientX, e.clientY); return; }
      const fig = e.target.closest('.fig img'); if (fig) { lightbox(fig.getAttribute('src')); return; }
      if (e.target.closest('.r.lk, .r.dl') && !hasSelection()) { onLinkClick(E, e); return; }
      if (Date.now() - (E.dragEnd || 0) < 400) return;   // 끌어서 고른 직후의 누름은 무시
      if (E.oneLine && e.target === h) { focusBlock(E, E.blocks[0].id); return; }   // 한 줄 칸의 빈 곳 = 글 끝으로
      if (e.target.classList.contains('eend') || e.target === h) { const last = E.blocks[E.blocks.length - 1]; if (last && last.type === 'p' && !txt(last)) focusBlock(E, last.id, 0); else { push(E); const nb = mk('p'); E.blocks.push(nb); render(E); focusBlock(E, nb.id, 0); dirty(E); } }
    });
    h.addEventListener('copy', e => { if (E.xsel) { xCopy(E, e); return; } if (!E.bsel) return; const tops = selTop(E); if (!tops.length) return; e.preventDefault(); CLIP = { blocks: clone(tops), text: plain(tops) }; e.clipboardData.setData('text/plain', CLIP.text); U.toast(`블록 ${tops.length}개를 복사했습니다. Ctrl+V로 붙입니다.`); });
    h.addEventListener('cut', e => { if (E.xsel) { if (xCopy(E, e)) deleteXsel(E); return; } if (!E.bsel) return; const tops = selTop(E); if (!tops.length) return; e.preventDefault(); CLIP = { blocks: clone(tops), text: plain(tops) }; e.clipboardData.setData('text/plain', CLIP.text); delBlocks(E, tops); });
    E.onSel = () => { if (E.destroyed) return; clearTimeout(E.selT); E.selT = setTimeout(() => { const sel = window.getSelection(); if (!sel || !sel.rangeCount) return; const r = sel.getRangeAt(0);
      if (h.classList.contains('xseling')) { hideBubble(E); return; }   // 블록을 넘어 끄는 동안은 막대를 띄우지 않음(손을 떼면 뜸)
      if (E.xsel) {   // 커서가 범위 맨 앞 그대로면 고르기 그대로 · 창 · 입력 칸으로 초점이 갔으면(링크 주소 묻기 등) 그대로 · 커서를 옮겼으면 풀림
        const R = xRange(E, E.xsel), c = R && r.collapsed ? xBlockAt(E, r.startContainer) : null;
        if (c && c.b === R.F && offsetIn(c.bt, r.startContainer, r.startOffset) === R.s) { showBubble(E); return; }
        if (!h.contains(r.commonAncestorContainer)) return;
        clearXsel(E);
      }
      if (E.slash) { const c = blockAt(E, r.startContainer); if (!c || c.b.id !== E.slash.loc.b.id) closeSlash(E); } if (E.at && !E.composing) { const c = blockAt(E, r.startContainer); if (!c || c.b.id !== E.at.id || !r.collapsed) closeAt(E); else atUpdate(E, c); } if (!h.contains(r.commonAncestorContainer)) { if (!E.pop && !Picker.isOpen() && !document.querySelector('.backdrop')) hideBubble(E); return; } if (r.collapsed) { if (!E.pop) hideBubble(E); } else showBubble(E); }, 60); };
    document.addEventListener('selectionchange', E.onSel);
    // 편집기 밖(다른 판 · 캔버스 · 차례)을 누르면 블록을 넘는 고르기는 풀림 — 떠 있는 메뉴 · 색 창 · 대화상자 · 알림은 빼고
    E.onDocDown = ev => {
      if (!E.xsel || h.contains(ev.target) || !ev.target.closest) return;
      const over = ev.target.closest('.pick, .menu, .backdrop, .bselbar, .toast, .lightbox, .bubble.float, .bpop.fixed'); if (over && !over.contains(h)) return;   // v1.03 띄운 꾸밈 막대 · 그 작은 창도 ‘밖’이 아님   // 이 편집기를 품은 창(카탈로그 상세 등)의 다른 자리는 '밖'
      clearXsel(E); hideBubble(E);
    };
    document.addEventListener('pointerdown', E.onDocDown, true);
    document.addEventListener('visibilitychange', E.onVis = () => { if (document.hidden && E.isDirty) flush(E); });
  }

  // 표 칸 꾸밈(Ctrl+Shift+H 최근 색 등에서): 칸 데이터 c·bg
  function setCellStyle(E, cells, key, val) { push(E); for (const c of cells) { if (val == null || val === '') delete c[key]; else c[key] = val; const td = E.host.querySelector(`.xtc[data-cid="${CSS.escape(c.id)}"]`); if (td) { td.style.color = c.c ? colorCss(c.c) : ''; td.style.background = c.bg ? bgCss(c.bg) : ''; td.classList.toggle('has-bg', !!c.bg); } } dirty(E); }
  // 표 블록(table.js)에 넘기는 편집기 연결
  function tableApi(E) {
    return E.tableApi || (E.tableApi = {
      host: E.host, get readOnly() { return E.readOnly; }, locate: id => locate(E.blocks, id), blocks: () => E.blocks,
      push: s => push(E, s), snap: () => snap(E), render: () => render(E), dirty: () => dirty(E), btOf: id => btOf(E, id), blkEl: id => blkEl(E, id),
      paintRuns, readRuns, readText, mergeRuns, sliceRuns, caretOffset, setCaret, insertAtCaret, colorCss, bgCss, hasSelection, selInfo: () => selInfo(E),
      popover: (a, html, cls) => popover(E, a, html, cls), closePop: () => closePop(E), pop: () => E.pop, swrow, COLORS, BGS: BGS,
      pickColor: o => Picker.open(o), toast: (m, ms) => U.toast(m, ms), focusHost: () => E.host.focus({ preventScroll: true }), isTouch: () => !!E.ptype && E.ptype !== 'mouse',
      dragging: () => !!document.documentElement.classList.contains('bdragging') || !!(E.drag && E.drag.on), endDrag: () => { E.dragEnd = Date.now(); U.dragEnded(); },
      lineBreak: loc => { push(E); insertAtCaret('\n'); const o2 = caretOffset(loc.bt); loc.b.runs = readRuns(loc.bt); paintRuns(loc.bt, loc.b); setCaret(loc.bt, o2); dirty(E); },
      neighbor: (id, dir) => { const all = visBlocks(E.blocks); const i = all.findIndex(b => b.id === id); if (i < 0 || (dir > 0 && i >= all.length - 1) || (dir < 0 && i <= 0)) return false; goNeighbor(E, all, i, dir); return true; },
      // 마지막 줄에서 Enter: 표 바로 다음 글로(없거나 글을 칠 수 없는 블록이면 빈 글을 하나 만들어)
      exitAfter: id => { const L = locate(E.blocks, id); if (!L) return; const nx = L.arr[L.i + 1]; if (nx && !EDITLESS[nx.type] && nx.type !== 'hr' && nx.type !== 'image') { focusBlock(E, nx.id, 0); return; } push(E); const nb = mk('p'); L.arr.splice(L.i + 1, 0, nb); render(E); focusBlock(E, nb.id, 0); dirty(E); }
    });
  }
  // 블록 끌어 옮기기(blockdrag.js)에 넘기는 편집기 연결 — 블록 나무를 직접 고치고 그리기·되돌리기·저장은 여기 것을 쓴다
  function dragApi(E) {
    return E.dragApi || (E.dragApi = {
      host: E.host, blocks: () => E.blocks, locate: id => locate(E.blocks, id), flat: list => flat(list), txt, mk, afterRemove,
      enterable: b => enterable(b), sel: () => E.bsel ? { ids: selIds(E), tops: selTop(E) } : null, clearSel: () => clearSel(E),
      snap: () => snap(E), push: s => push(E, s), restore: s => restore(E, s), render: () => render(E), dirty: () => dirty(E),
      blkEl: id => blkEl(E, id), scrollBox: () => scrollBox(E.host), chip: list => dragChip(list),
      select: (a, f) => { E.selHinted = true; setSel(E, a, f); },
      // 놓은 뒤(한 블록·고르지 않은 끌기): 놓은 블록이 잠깐 빛나고, 마우스면 커서를 그 블록 끝에(Alt+↑↓와 같게), 손가락이면 자판이 뜨지 않게 문서에만 초점
      landed: (ids, touch) => {
        ids.forEach(id => { const d = blkEl(E, id); if (!d) return; d.classList.remove('flash'); void d.offsetWidth; d.classList.add('flash'); setTimeout(() => d.classList.remove('flash'), 1300); });
        const bt = touch ? null : btOf(E, ids[0]); if (bt && !bt.hidden && bt.isContentEditable) setCaret(bt, readText(bt).length); else E.host.focus({ preventScroll: true });
      },
      endDrag: () => { E.dragEnd = Date.now(); U.dragEnded(); },
      closeMenus: () => { closeSlash(E); closeAt(E); hideBubble(E); closePop(E); }
    });
  }
  // 끄는 동안 손을 따라오는 이름표 속: 블록 종류 아이콘 + 첫 글(없으면 종류 이름), 여러 개면 '외 N'(서재 끌기와 같은 꼴)
  function dragChip(list) {
    const b = list[0], t = txt(b).replace(/\s+/g, ' ').trim();
    const name = t ? (t.length > 22 ? t.slice(0, 22) + '…' : t) : b.type === 'image' ? '그림' : b.type === 'cols' ? `${(b.cols || []).length}단` : b.type === 'bookmark' ? (b.title || bmHost(b) || '북마크') : b.type === 'table' ? (TableBlock.firstText(b) ? TableBlock.firstText(b).slice(0, 22) : `표 ${(b.rows || []).length}×${TableBlock.ncols(b)}`) : (TYPES[b.type] || '블록');
    return `${Icons.ui(b.type === 'image' ? 'image' : (SLASH_ICON[b.type] || 'lines'))}<span>${esc(name)}${list.length > 1 ? ` 외 ${list.length - 1}` : ''}</span>`;
  }

  // ---------- 바깥에서 ----------
  // ---------- v1.10 한 글은 한 곳에서만 고침(작가 11/07 14:18 ③ ④ — 옆 칸 · 들춰 보기로 같은 글이 두 곳에 열릴 수 있게 되며 시험에서 찾음:
  //   같은 요소 본문 · 화 · 문서를 두 편집기가 따로 고치면 나중에 저장한 쪽이 앞의 것을 덮었음 — v1.08 나란히 펼치기부터) ----------
  //   같은 글을 고치는 본문 편집기가 둘 이상이면 하나만 고치고 나머지는 ‘비춤’(읽기만 — 고치는 쪽이 저장할 때마다 같이 바뀜, 머리에 ‘다른 곳에서 고치는 중 — 누르면 여기서 고쳐요’).
  //   비춤을 누르면 그쪽이 고치는 쪽: 앞 쪽의 저장이 끝난 뒤 그 글을 받아 고치기 시작(누른 자리에 커서) · 고치던 쪽이 닫히면 저장이 끝난 뒤 남은 하나가 이어받음
  const PEERS = new Map();   // 열쇠(작품|글 id — ‘mat:’처럼 이름표가 붙은 글은 작품 없이) → Set(E)
  const peerKeyOf = E => (E.oneLine || !E.docId) ? null : (String(E.docId).includes(':') ? String(E.docId) : `${E.wid || ''}|${E.docId}`);
  const peersOf = E => (E.peerKey ? PEERS.get(E.peerKey) : null);
  const writerOf = set => (set ? [...set].find(x => !x.destroyed && !x.mirror) : null);
  const mirrorNote = E => status(E, `${(E.chars || 0).toLocaleString('ko-KR')}자 · 다른 곳에서 고치는 중`);
  function mirrorOn(E, on) {
    E.mirror = on; E.readOnly = on; E.host.classList.toggle('ed-mirror', on);
    if (on) { clearTimeout(E.timer); closeSlash(E); closeAt(E); hideBubble(E); E.bsel = null; clearXsel(E); E.savedSel = null; }
  }
  function peerJoin(E) {
    const k = peerKeyOf(E); if (!k) return; E.peerKey = k;
    let set = PEERS.get(k); if (!set) PEERS.set(k, set = new Set());
    const w = writerOf(set); set.add(E);
    if (w) mirrorOn(E, true);
  }
  function peerSaved(E) {   // 고치는 쪽이 저장한 뒤 — 비춤들도 같은 글로
    const set = peersOf(E); if (!set) return;
    set.forEach(m => { if (m === E || m.destroyed || !m.mirror) return; m.blocks = clone(E.blocks); m.chars = E.chars; render(m); mirrorNote(m); });
  }
  async function peerTake(E, x, y) {   // 비춤을 누름 → 이쪽이 고치는 쪽
    if (E.taking || !E.mirror || E.destroyed) return; E.taking = true;
    try {
      const w = writerOf(peersOf(E));
      if (w && w !== E) {
        for (let i = 0; i < 150 && !w.destroyed && (w.isDirty || w.saving); i++) { if (w.isDirty && !w.saving) await flush(w); else await new Promise(r => setTimeout(r, 40)); }
        if (!w.destroyed) { mirrorOn(w, true); render(w); mirrorNote(w); }
        E.blocks = clone(w.blocks); E.chars = w.chars;
      }
      if (E.destroyed) return;
      mirrorOn(E, false); E.hist = []; E.redo = []; render(E); status(E, `저장됨 · ${(E.chars || 0).toLocaleString('ko-KR')}자`);
      const rg = document.caretRangeFromPoint ? document.caretRangeFromPoint(x, y) : null;
      const n = rg && rg.startContainer && (rg.startContainer.nodeType === 1 ? rg.startContainer : rg.startContainer.parentElement);
      const bt = n && n.closest ? n.closest('.bt') : null;
      if (bt && E.host.contains(bt) && bt.isContentEditable) { bt.focus({ preventScroll: true }); const sl = getSelection(); if (sl) { sl.removeAllRanges(); sl.addRange(rg); } }
      else { const l = flat(E.blocks).pop(); if (l) focusBlock(E, l.id); }
    } finally { E.taking = false; }
  }
  function peerLeave(E, fin) {   // 닫을 때 — 고치던 쪽이면 저장이 끝난 뒤 남은 하나가 이어받음
    const set = peersOf(E); if (!set) return; set.delete(E);
    if (!set.size) { if (PEERS.get(E.peerKey) === set) PEERS.delete(E.peerKey); return; }
    if (E.mirror) return;
    Promise.resolve(fin).catch(() => {}).then(() => {
      if (writerOf(set)) return;
      const m = [...set].find(x => !x.destroyed); if (!m) return;
      m.blocks = clone(E.blocks); m.chars = E.chars; mirrorOn(m, false); m.hist = []; m.redo = []; render(m); status(m, `저장됨 · ${(m.chars || 0).toLocaleString('ko-KR')}자`);
    });
  }
  const peerState = () => [...PEERS.entries()].map(([k, set]) => ({ k, n: set.size, writers: [...set].filter(x => !x.destroyed && !x.mirror).length }));   // 시험용

  // host: 본문을 그릴 요소. o: { wid, doc(머리 항목), statusEl?, readOnly?, onSaved?(chars), docs?(): [{id,name,icon,where}], onGoDoc?(id), onDocLinked?(id), rules?(): 자동 대치 규칙(없으면 설정에서),
  //   load?(): {blocks, chars} · save?(blocks, chars) — 작품 문서가 아닌 글(v0.39 게시판 카탈로그의 상세 설명 등)을 같은 편집기로: 주면 Store.loadBody · saveBody 대신 이것으로
  //   count?(blocks): 글자 수 셈(v0.44 원고 — 공백 포함, 없으면 공백 뺀 셈) · onEdit?(): 고칠 때마다(저장 전 — 쓰기 화면의 글자 수 막대)
  //   v0.50 한 줄 모드: oneLine · blocks(처음 글 — 바로 그림) · placeholder · label · breaks(Shift+Enter 줄 바꿈) · onEnter(e) · onEsc(e) }
  function mount(host, o) {
    const E = { host, wid: o.wid, docId: o.doc.id, head: o.doc, load: o.load || null, save: o.save || null, count: o.count || null, onEdit: o.onEdit || null, blocks: [], hist: [], redo: [], lastPush: 0, lastEdited: null, timer: null, isDirty: false, saving: false, composing: false, slash: null, at: null, bubble: null, pop: null, savedSel: null, destroyed: false, bsel: null, selSet: null, selbar: null, drag: null, readOnly: !!o.readOnly, statusEl: o.statusEl || null, onSaved: o.onSaved, docs: o.docs, onGoDoc: o.onGoDoc, onDocLinked: o.onDocLinked, chars: 0,
      rules: o.rules || (() => rulesFrom(typeof Store !== 'undefined' ? Store.settings() : null)),
      oneLine: !!o.oneLine, breaks: !!o.breaks, ph: o.placeholder || '', label: o.label || '', onEnter: o.onEnter || null, onEsc: o.onEsc || null, onStyle: o.onStyle || null, undoOut: o.undoOut || null };   // v0.56 onStyle(단추) = 손잡이 메뉴 ‘문서 스타일…’ · v0.79 undoOut = 바깥(앱) 되돌리기와 때 견주기(타래 창)
    host.classList.add('edoc'); host.tabIndex = -1;   // 블록을 고른 동안 키를 받으려고 host에 초점을 둔다
    const oneOf = bl => { const b = Array.isArray(bl) && bl[0] ? clone(bl[0]) : mk('p'); b.type = 'p'; delete b.kids; if (!b.id) b.id = U.uid(); b.runs = mergeRuns(b.runs); return [b]; };   // 한 줄 칸은 늘 글 블록 하나
    if (E.oneLine) { host.classList.add('one'); E.blocks = oneOf(o.blocks); render(E); }
    else host.innerHTML = '<div class="eload">본문 불러오는 중…</div>';
    if (!E.oneLine) (async () => {
      let body = null; try { body = E.load ? await E.load() : await Store.loadBody(E.wid, E.docId); } catch (e) { console.warn('loadBody', e); }
      if (E.destroyed) return;
      if (E.mirror) { const w = writerOf(peersOf(E)); if (w && w.blocks && w.blocks.length) body = { blocks: clone(w.blocks), chars: w.chars }; }   // v1.10 비춤은 고치는 쪽의 지금 글로(아직 저장 전인 것까지)
      if (body && Array.isArray(body.blocks) && body.blocks.length) { E.blocks = body.blocks; E.chars = body.chars || (E.count ? E.count(E.blocks) : countChars(E.blocks)); status(E, E.readOnly ? `${E.chars.toLocaleString('ko-KR')}자` : `저장됨 · ${E.chars.toLocaleString('ko-KR')}자`); }
      else { E.blocks = fromHtml(o.doc.body || ''); if (o.doc.body && !E.readOnly) { E.isDirty = true; flush(E); } else status(E, ''); }
      if (!E.blocks.length) E.blocks = [mk('p')];
      render(E); if (E.mirror) mirrorNote(E);
    })();
    if (!E.readOnly) wire(E); else host.addEventListener('click', e => { if (e.target.closest('.r.lk, .r.dl')) onLinkClick(E, e); });
    if (!E.readOnly && !E.oneLine) {   // v1.10 한 글은 한 곳에서만 — 비춤을 누르면 이쪽이 고치는 쪽
      peerJoin(E);
      host.addEventListener('pointerdown', e => { if (!E.mirror || E.destroyed) return; if (e.target.closest('.r.lk, .r.dl, a[href], .bmw a')) return; if (e.pointerType === 'mouse' && e.button !== 0) return; peerTake(E, e.clientX, e.clientY); }, true);
    }
    return {
      destroy() { E.destroyed = true; closeSlash(E); closeAt(E); closePop(E); dropFloat(E); E.bsel = null; clearXsel(E); if (E.onDocDown) document.removeEventListener('pointerdown', E.onDocDown, true); if (E.selbar) { E.selbar.remove(); E.selbar = null; } if (E.onResize) window.removeEventListener('resize', E.onResize); const fin = E.isDirty ? flush(E) : null; peerLeave(E, fin); E.host.classList.remove('ed-mirror'); document.removeEventListener('visibilitychange', E.onVis); if (E.onSel) document.removeEventListener('selectionchange', E.onSel); },   // v1.10 peerLeave — 고치던 쪽이면 저장 뒤 남은 하나가 이어받음
      flush: () => flush(E), focus: () => { const f = flat(E.blocks)[0]; if (f) focusBlock(E, f.id, 0); }, focusEnd: () => { const l = flat(E.blocks).pop(); if (l) focusBlock(E, l.id); },
      reset: bl => { if (E.destroyed) return; clearTimeout(E.timer); E.blocks = E.oneLine ? oneOf(bl) : clone(bl || []); if (!E.blocks.length) E.blocks = [mk('p')]; E.hist = []; E.redo = []; E.isDirty = false; E.savedSel = null; closePop(E); render(E); },   // v0.50 바깥에서 바뀐 글로(한 줄 칸 — 고치는 중이 아닐 때) · Esc의 고치기 전으로
      tool: (id, btn) => runTool(E, id, btn), toolState: () => toolState(E), get popOpen() { return !!E.pop; },   // v0.49 원고 상세 도구바
      pal: () => palApi(E), openPal: btn => openPal(E, btn),   // v0.56 낱개 스타일 모음(문서 창 도구줄 · 원고 상세 도구바)
      get blocks() { return E.blocks; }, get chars() { return E.chars; }, get dirty() { return E.isDirty; }, get saving() { return E.saving; }, get mirror() { return !!E.mirror; }, /* v1.10 mirror: 다른 곳에서 고치는 중(읽기만) */ count: () => (E.count ? E.count(E.blocks) : countChars(E.blocks)),   // v0.75 saving — 메모 창 ‘보내기 ▾’가 저장이 끝난 뒤 보내게
    };
  }
  return { mount, peerState, fromHtml, plain, firstLine, countChars, TYPES, mk, txt, FONTS, COLORS, HUES, DEFAULT_RULES, RULES_V, rulesFrom, rulesList, tools, kindOf, docFonts: docFontsOf, lightbox, runsHtml };   // v1.00 lightbox — 소재함 메모 사진 크게 보기도 같은 창 · v1.02 runsHtml — 소재함 한 줄 칸의 꾸밈을 편집기 밖에서
})();
