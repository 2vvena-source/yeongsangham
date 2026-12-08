/* ============================================================
   docstyle.js · 문서마다 스타일 (이식 2단계 스타일 ① — v0.54, 디자인 견본 ‘문서마다 스타일’ Version 6까지 검수 끝 · 작가 10/26 11:48 ‘진행해주세요’)
   한글의 스타일 마당처럼 문서마다 바탕글 · 제목 1~3 · 작은 글 1~3 · 인용 · 콜아웃 · 코드 · 대사(열한 종류)의 모양을 정해 두고 템플릿으로 묶어 고른다.
   스타일 하나 = { f 글꼴, sz 크기(px), b 굵게, i 기울임, c 글자색(토큰 | #색 | ''), al 정렬 l/c/r, lh 줄 간격(px), mt 위 간격(px), ind 첫 줄 들여쓰기(자), bg 바탕('' | ink | accent | line-l | accent-l) }
     f: '' = 설정 › 글꼴의 역할 글꼴을 따름(제목 1 · 2 = 제목 역할, 인용 = 손글씨 역할, 그 밖은 본문 역할) | gm sans serif danjung hand | mono | 올린 글꼴 k
   데이터 모양 v8(새 칸만 — 옮길 것 없음):
     문서 · 화 머리 styles: { tpl: 템플릿 id, over?: { 종류: 스타일 } }  — ① 따름: 고친 종류만 over에(점 ●). 없고 예전 fmt(f ft fn sz c)가 있으면 읽을 때 그대로 옮겨 본다(fromFmt) · 처음 저장할 때 styles를 쓰고 fmt는 null
     앱 설정 styleTpls: { [id]: { id, name, note?, styles, at } } — 내 템플릿 · 내장 셋(base novel blog)을 고친 것은 같은 id로(‘처음대로’ = null)
     앱 설정 styleFirst: { work, ms, design, desk } — ⓑ 새 문서의 처음 템플릿(없으면 견본 기본값 base · novel · blog · base, 정하는 자리는 ② 관리 공간)
   화면: 본문을 담는 상자(.dbody · .wr-paper · 카트 창)에 CSS 변수 --{종류}-f/-sz/-w/-i/-c/-al/-lh/-mt/-ind/-bg/-bl 로 입힌다(apply). app.css의 .blk.k-{종류} 규칙이 읽고,
     변수가 없는 곳(카탈로그 설명 · 한 줄 칸)은 지금까지의 모양 그대로. 예전 변수(--dfont --dsz --lp --dtitle --dnote --dcolor)도 바탕글 · 제목 1 · 인용 값으로 같이 둔다(표 칸 · 제목 글자 역할이 읽음).
   스타일 창(open): 템플릿 띠 ㈀(작은 카드 — 세 줄 미리보기 + 이름, 지금 것은 테 + ✓, ＋ 새 템플릿) → 이 문서만 고친 것 줄(점 ● · 템플릿에 저장 · 처음대로) → 견본 글(종류마다 한 줄, 누르면 그 줄 아래 꾸밈 막대 두 줄)
     → 표로 보기 ㈃(처음엔 접힘 · 줄 이름이 그 스타일 모양) → 이 문서에 쓴 글꼴. 여는 곳: 문서 우클릭 꾸미기 › 문서 스타일… · 블록 손잡이 메뉴 ‘문서 스타일…’(v1.01 문서 창 도구줄 ‘스타일’ 단추는 뺌 — 작가 11/06 ‘심플하게’) · 원고 상세 도구바 ‘스타일’.
   v0.56(스타일 ②): 템플릿 관리 공간 = stylemgr.js(설정 › 편집기 › 스타일 템플릿 — 창 머리 ‘관리’가 그리로) · 낱개 스타일 모음 = stylepal.js(이 창과 둘 중 하나만) · 블록 손잡이 간격 = editor.js oRows.
   ============================================================ */
const DocStyle = (() => {
  const { $, $$, el, esc } = U;
  // 차례(작가 10/26 09:44): 제목 1 · 2 · 3 → 바탕글 → 작은 글 1 · 2 · 3 → 인용 · 콜아웃 · 코드 · 대사
  const KINDS = [
    ['h1', '제목 1', ''], ['h2', '제목 2', ''], ['h3', '제목 3', ''], ['p', '바탕글', '글 · 목록 · 할 일 — 블록 종류 ‘글’. 서식을 지우면 이 모양'],
    ['sm1', '작은 글 1', '본문보다 조금 작게 — 설명 · 주석'], ['sm2', '작은 글 2', '더 작게 — 출처 · 덧말'], ['sm3', '작은 글 3', '가장 작게 — 잔글'],
    ['quote', '인용', '인용 블록'], ['callout', '콜아웃', '콜아웃 블록'], ['code', '코드', '코드 블록'], ['dlg', '대사', '대사 블록 — 도구바 ‘대사’']
  ];
  const KEYS = KINDS.map(k => k[0]);
  const kindName = k => (KINDS.find(x => x[0] === k) || [k, k])[1];
  const ROLE = { h1: 'title', h2: 'title', quote: 'note' };   // f가 ''일 때 따르는 역할(그 밖은 본문)
  const S0 = { f: '', sz: 16, b: false, i: false, c: '', al: 'l', lh: 28, mt: 0, ind: 0, bg: '' };
  const mk = o => Object.assign({}, S0, o);
  const SZ_MIN = 10, SZ_MAX = 40;
  // 내장 템플릿 셋(견본 값 그대로 — 기본은 지금 앱 모양, 글꼴은 설정의 역할을 따름)
  const BUILTIN = {
    base: { id: 'base', name: '기본', note: '지금 앱의 모양 그대로 — 글꼴은 설정 › 글꼴의 역할을 따름', styles: {
      h1: mk({ sz: 26, lh: 36, mt: 10 }), h2: mk({ sz: 20, lh: 30, mt: 8 }), h3: mk({ sz: 18, b: true, mt: 4 }), p: mk({}),
      sm1: mk({ sz: 14, lh: 24, c: 'ink-2' }), sm2: mk({ sz: 13, lh: 22, c: 'ink-2' }), sm3: mk({ sz: 12, lh: 20, c: 'ink-3' }),
      quote: mk({ sz: 24, bg: 'line-l' }), callout: mk({ bg: 'ink' }), code: mk({ f: 'mono', sz: 14, lh: 24, bg: 'ink' }), dlg: mk({}) } },
    novel: { id: 'novel', name: '소설용', note: '명조 · 넓은 줄 간격 · 첫 줄 들여쓰기 · 대사는 들여쓰지 않음', styles: {
      h1: mk({ f: 'danjung', sz: 22, lh: 36, mt: 18, al: 'c' }), h2: mk({ f: 'serif', sz: 18, b: true, lh: 32, mt: 16 }), h3: mk({ f: 'serif', sz: 16, b: true, lh: 32, mt: 10 }), p: mk({ f: 'serif', lh: 32, ind: 1 }),
      sm1: mk({ f: 'serif', sz: 14, lh: 26, c: 'ink-2' }), sm2: mk({ f: 'serif', sz: 13, lh: 24, c: 'ink-2' }), sm3: mk({ f: 'serif', sz: 12, lh: 22, c: 'ink-3' }),
      quote: mk({ f: 'serif', sz: 16, lh: 30, c: 'ink-2', bg: 'line-l' }), callout: mk({ f: 'serif', lh: 30, bg: 'ink' }), code: mk({ f: 'mono', sz: 14, lh: 24, bg: 'ink' }), dlg: mk({ f: 'serif', lh: 32 }) } },
    blog: { id: 'blog', name: '블로그 글용', note: '산스 · 문단 사이 띄움 · 큰 소제목 · 포인트 색 제목 2', styles: {
      h1: mk({ sz: 26, b: true, lh: 36, mt: 24 }), h2: mk({ sz: 22, b: true, lh: 32, mt: 22, c: 'accent' }), h3: mk({ sz: 18, b: true, lh: 30, mt: 14 }), p: mk({ lh: 30, mt: 8 }),
      sm1: mk({ sz: 14, lh: 24, mt: 2, c: 'ink-2' }), sm2: mk({ sz: 13, lh: 22, mt: 2, c: 'ink-2' }), sm3: mk({ sz: 12, lh: 20, mt: 2, c: 'ink-3' }),
      quote: mk({ sz: 16, lh: 30, c: 'ink-2', bg: 'accent-l' }), callout: mk({ lh: 30, bg: 'accent' }), code: mk({ f: 'mono', sz: 14, lh: 24, bg: 'ink' }), dlg: mk({ lh: 30, mt: 8 }) } }
  };
  const BUILTIN_IDS = ['base', 'novel', 'blog'];
  // ⓑ 새 문서의 처음 템플릿 — 자리 넷(작품 기본 · 원고 페이지의 화 · 설계실 문서 · 작업실 문서). 견본 기본값 그대로, 정하는 자리는 ② 관리 공간
  const FIRST0 = { work: 'base', ms: 'novel', design: 'blog', desk: 'base' };
  const FIRST_PLACES = [['work', '작품 기본', '게시판에 정한 것이 없을 때'], ['ms', '원고 페이지의 화', '새 화 본문'], ['design', '설계실 문서', '스킬트리 · 설계 게시판의 새 문서'], ['desk', '작업실 문서', '작업실 묶음의 새 문서']];
  // 바탕 다섯: 없음 · 옅은 먹 · 옅은 포인트 색 · 왼쪽 선 · 왼쪽 선 + 옅은 포인트 색
  const BG = { '': ['없음', ''], ink: ['옅은 먹', 'color-mix(in srgb,var(--ink) 5%,transparent)'], accent: ['옅은 포인트 색', 'color-mix(in srgb,var(--accent) 9%,transparent)'], 'line-l': ['왼쪽 선', ''], 'accent-l': ['왼쪽 선 + 옅은 포인트 색', 'color-mix(in srgb,var(--accent) 7%,transparent)'] };
  const LHS = [24, 26, 28, 30, 32, 36, 40], MTS = [0, 2, 4, 8, 12, 18, 24, 32], INDS = [0, 1, 2];
  const MONO = "ui-monospace,Menlo,Consolas,'Noto Sans KR',monospace";
  const clone = o => JSON.parse(JSON.stringify(o));
  const same = (a, b) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));
  const norm = s => { const o = mk(s || {}); return { f: o.f || '', sz: +o.sz || 16, b: !!o.b, i: !!o.i, c: o.c || '', al: o.al === 'c' || o.al === 'r' ? o.al : 'l', lh: +o.lh || 28, mt: +o.mt || 0, ind: +o.ind || 0, bg: BG[o.bg] ? (o.bg || '') : '' }; };
  const settings = () => (typeof Store !== 'undefined' && Store.settings && Store.settings()) || {};
  const colorCss = c => !c ? '' : /^#/.test(c) ? c : `var(--${c})`;

  // ---------- 글꼴 ----------
  // 이름 · CSS: 기본 글꼴은 편집기의 목록(Editor.FONTS), 올린 글꼴은 Fonts.pairs()
  const fontKeys = () => [['', '기본 (설정 따름)'], ...Editor.FONTS.slice(1), ['mono', '고정폭'], ...(typeof Fonts !== 'undefined' ? Fonts.pairs() : [])];
  const fontName = f => { const x = fontKeys().find(y => y[0] === (f || '')); return x ? x[1] : (f || '기본'); };
  const roleVar = k => ROLE[k] === 'title' ? 'var(--font-title)' : ROLE[k] === 'note' ? 'var(--font-note)' : 'var(--font-body)';
  const fontCss = (f, k) => !f ? roleVar(k) : f === 'mono' ? MONO : `var(--font-${f})`;
  const weightCss = (s, k) => s.b ? '700' : (!s.f ? (ROLE[k] === 'title' ? 'var(--w-title)' : 'var(--w-body)') : s.f === 'gm' ? 'var(--w-body)' : '400');

  // ---------- 템플릿 ----------
  function tplAll() {
    const u = settings().styleTpls || {}; const out = {};
    for (const id of BUILTIN_IDS) out[id] = u[id] && u[id].styles ? { ...BUILTIN[id], ...u[id], styles: fill(u[id].styles), edited: true } : clone(BUILTIN[id]);
    Object.values(u).filter(t => t && t.id && !BUILTIN_IDS.includes(t.id) && t.styles).sort((a, b) => (a.at || 0) - (b.at || 0)).forEach(t => { out[t.id] = { ...t, styles: fill(t.styles) }; });
    return out;
  }
  const fill = styles => Object.fromEntries(KEYS.map(k => [k, norm(styles && styles[k] ? styles[k] : BUILTIN.base.styles[k])]));
  const tplOf = id => tplAll()[id] || tplAll().base;
  const tplExists = id => !!tplAll()[id];
  const isBuiltin = id => BUILTIN_IDS.includes(id);
  const saveTpl = t => Store.saveSettings({ styleTpls: { [t.id]: { id: t.id, name: t.name, note: t.note || '', styles: fill(t.styles), at: t.at || U.now() } } });
  const dropTpl = id => Store.saveSettings({ styleTpls: { [id]: null } });   // 내 템플릿 지우기 · 내장은 처음대로
  const newTplId = () => 't' + U.uid();
  // ⓑ 처음 템플릿: 자리(place) → 설정 styleFirst → 기본값. 없는 템플릿을 가리키면 base
  const firstTpl = place => { const f = { ...FIRST0, ...(settings().styleFirst || {}) }; const id = f[place] || f.work || 'base'; return tplExists(id) ? id : 'base'; };
  // 게시판 · 문서의 자리: 원고 페이지(ms) → ms · 작업실 묶음의 게시판 → desk · 설계실 묶음 → design · 그 밖(공용 소재함 · 메모판, 묶음 없음) → work
  function placeOf(items, board) {
    if (!board) return 'work';
    if (board.kind === 'ms') return 'ms';
    if (board.fixed) return 'work';
    const all = items ? Array.from(items.values ? items.values() : items) : [];
    const seps = all.filter(x => x && x.type === 'sep' && !x.sub && !x.trashed && typeof x.order === 'number');
    // 서브게시판 · 서서브(v0.72)는 맨 위 게시판의 묶음 — 어미가 휴지통이면 그 위로(차례에 보이는 자리와 같게)
    const byId = new Map(all.filter(x => x && x.id).map(x => [x.id, x]));
    const upOf = x => { let id = x.parent, n = 0; while (id && n++ < 9) { const p = byId.get(id); if (!p || p.type !== 'board') return null; if (!p.trashed) return p; id = p.parent; } return null; };
    let top = board; for (let n = 0, p = upOf(top); p && n < 9; n++, p = upOf(p)) top = p;
    const o = top && typeof top.order === 'number' ? top.order : null; if (o == null) return 'work';
    let sep = null; for (const s of seps) if (s.order < o && (!sep || s.order > sep.order)) sep = s;
    if (!sep) return 'work';
    if (sep.name === '작업실') return 'desk'; if (sep.name === '설계실') return 'design';
    return 'work';
  }
  // 새 문서 · 새 화 머리에 넣을 styles(처음 템플릿이 기본이면 비워 둠 — 자료를 안 늘림)
  const forNew = place => { const id = firstTpl(place); return id === 'base' ? null : { tpl: id, over: {} }; };

  // ---------- 문서의 스타일 풀기 ----------
  // 예전 문서 글꼴 창의 fmt → 기본 템플릿 위의 ‘이 문서만’ 값(이미 정한 문서는 그대로 옮김)
  function fromFmt(fmt) {
    const f = fmt || {}, over = {}; if (!(f.f || f.ft || f.fn || f.sz || f.c)) return over;
    for (const k of KEYS) {
      const s = norm(BUILTIN.base.styles[k]); let ch = false;
      if (k === 'h1' || k === 'h2') { if (f.ft) { s.f = f.ft; ch = true; } }
      else if (k === 'quote') { if (f.fn) { s.f = f.fn; ch = true; } }
      else if (k !== 'code') { if (f.f) { s.f = f.f; ch = true; } }
      if (f.sz) { s.sz = Math.max(SZ_MIN, Math.min(SZ_MAX, s.sz + 2 * f.sz)); if (k === 'p' || k === 'dlg') s.lh = DocFmtPitch(f.sz); ch = true; }
      if (f.c) { s.c = f.c; ch = true; }
      if (ch) over[k] = s;
    }
    return over;
  }
  const DocFmtPitch = sz => (sz || 0) <= 2 ? 28 : sz === 3 ? 32 : 36;   // 예전 문서 글꼴 창의 줄 간격 셈 그대로
  function resolve(head) {
    const h = head || {}; const st = h.styles;
    if (st && typeof st === 'object' && (st.tpl || st.over)) { const over = {}; for (const k of KEYS) if (st.over && st.over[k]) over[k] = norm(st.over[k]); return { tpl: tplExists(st.tpl) ? st.tpl : 'base', over }; }
    return { tpl: 'base', over: fromFmt(h.fmt) };
  }
  const styleOf = (res, k) => res.over[k] || tplOf(res.tpl).styles[k] || norm(S0);
  const isOver = (res, k) => !!res.over[k] && !same(res.over[k], tplOf(res.tpl).styles[k]);
  const overCount = res => KEYS.filter(k => isOver(res, k)).length;
  const styles11 = res => Object.fromEntries(KEYS.map(k => [k, norm(styleOf(res, k))]));   // 열한 종류 전부(템플릿으로 저장할 때)
  // 저장 모양: over의 빈 종류는 null(저장소 update가 속 객체를 합치므로 — 지운 것이 남지 않게)
  const toPatch = res => ({ styles: { tpl: res.tpl, over: Object.fromEntries(KEYS.map(k => [k, isOver(res, k) ? norm(res.over[k]) : null])) }, fmt: null });
  const isSet = head => { const r = resolve(head); return r.tpl !== 'base' || overCount(r) > 0; };

  // ---------- 본문 상자에 입히기 ----------
  function apply(host, head) {
    if (!host) return; const res = resolve(head), st = host.style;
    for (const k of KEYS) {
      const s = styleOf(res, k);
      st.setProperty(`--${k}-f`, fontCss(s.f, k)); st.setProperty(`--${k}-sz`, s.sz + 'px'); st.setProperty(`--${k}-w`, weightCss(s, k)); st.setProperty(`--${k}-i`, s.i ? 'italic' : 'normal');
      st.setProperty(`--${k}-c`, s.c ? colorCss(s.c) : 'currentColor');   // 색 없음 = 본문 상자의 글자색(바탕글 색 · 먹) — currentColor
      st.setProperty(`--${k}-al`, s.al === 'c' ? 'center' : s.al === 'r' ? 'right' : 'left');
      st.setProperty(`--${k}-lh`, s.lh + 'px'); st.setProperty(`--${k}-mt`, s.mt + 'px'); st.setProperty(`--${k}-ind`, s.ind ? s.ind + 'em' : '0em');
      st.setProperty(`--${k}-bg`, (BG[s.bg] || BG[''])[1] || 'transparent'); st.setProperty(`--${k}-bl`, /-l$/.test(s.bg || '') ? '2px' : '0px');   // 왼쪽 선은 굵기만(색은 블록의 표시 색 mk → 포인트 색)
    }
    const p = styleOf(res, 'p'), h1 = styleOf(res, 'h1'), q = styleOf(res, 'quote');   // 예전 변수(표 칸 · 제목 글자 역할 · 내지 줄)
    st.setProperty('--dfont', fontCss(p.f, 'p')); st.setProperty('--dsz', p.sz + 'px'); st.setProperty('--lp', p.lh + 'px');
    st.setProperty('--dtitle', fontCss(h1.f, 'h1')); st.setProperty('--dnote', fontCss(q.f, 'quote'));
    if (p.c) st.setProperty('--dcolor', colorCss(p.c)); else st.removeProperty('--dcolor');
    host.dataset.tpl = res.tpl;
  }
  const clear = host => { if (!host) return; const st = host.style; for (const k of KEYS) ['f', 'sz', 'w', 'i', 'c', 'al', 'lh', 'mt', 'ind', 'bg', 'bl'].forEach(p => st.removeProperty(`--${k}-${p}`)); ['--dfont', '--dsz', '--lp', '--dtitle', '--dnote', '--dcolor'].forEach(v => st.removeProperty(v)); delete host.dataset.tpl; };

  // ---------- 스타일 창 ----------
  const PV_T = { h1: '제목 1은 이렇게', h2: '제목 2는 이렇게', h3: '제목 3은 이렇게', p: '바탕글은 이렇게 보입니다. 첫 줄 들여쓰기와 줄 간격, 문단 사이 간격까지 이 줄에서 바로 보세요.', sm1: '작은 글 1은 이렇게 — 본문 아래 설명 · 주석.', sm2: '작은 글 2는 이렇게 — 출처 · 덧말.', sm3: '작은 글 3은 이렇게 — 잔글.', quote: '— 인용은 이렇게. 편지 · 메시지 · 책에서 가져온 문장.', callout: '콜아웃은 이렇게 — 메모와 주의할 것.', code: '코드 · 공식은 이렇게 — [씨앗] → [트로프] + [시그니처]', dlg: '“대사는 이렇게 보입니다.” 들여쓰기를 따로 둘 수 있어요.' };
  const pvStyle = (s, k, max = 22) => `font-family:${fontCss(s.f, k)};font-size:${Math.min(s.sz, max)}px;font-weight:${weightCss(s, k)};font-style:${s.i ? 'italic' : 'normal'};color:${colorCss(s.c) || 'inherit'}`;
  // 표의 줄 이름을 그 스타일 모양으로(작가 08:48 ‘표 안에서도 A처럼 티나게’)
  const pvKind = (s, k, text) => { const bg = (BG[s.bg] || BG[''])[1], bl = /-l$/.test(s.bg || ''); return `<span class="pvk${bg || bl ? ' bgk' : ''}" style="${pvStyle(s, k)}${bg ? `;background:${bg}` : ''}${bl ? ';border-left:2px solid var(--accent)' : ''}">${esc(text)}</span>`; };
  const ic = (n, cls) => Icons.ui(n, cls);
  const miniPv = t => { const line = (k, text) => { const s = t.styles[k] || S0; return `<span class="tcs-l" style="${pvStyle(s, k)};font-size:${Math.max(6, Math.round(s.sz * 0.36))}px;line-height:${Math.max(8, Math.round(s.lh * 0.36))}px;text-align:${s.al === 'c' ? 'center' : 'left'};text-indent:${s.ind ? s.ind * 0.36 + 'em' : 0}">${esc(text)}</span>`; }; return `<span class="tcs-pv">${line('h1', '봉투')}${line('p', '세라는 봉투를 탁자 위에 내려놓았다.')}${line('dlg', '“이게 뭔데요?”')}</span>`; };
  const TBL_HEAD = '<thead><tr><th>스타일</th><th>글꼴</th><th>크기</th><th>줄</th><th>위</th><th>들여 · 바탕</th><th>정렬</th></tr></thead>';
  function styleRow(k, s, over, sel) {
    const cells = `<td>${esc(fontName(s.f))}</td><td class="n">${s.sz}${s.b ? ' <b>굵게</b>' : ''}${s.i ? ' <i>기울임</i>' : ''}</td><td class="n">${s.lh}</td><td class="n">${s.mt || '–'}</td><td>${k === 'p' || k === 'dlg' ? (s.ind ? s.ind + '자' : '–') : (k === 'quote' || k === 'callout' || k === 'code') ? esc(BG[s.bg || ''][0]) : '–'}</td><td>${s.al === 'c' ? '가운데' : s.al === 'r' ? '오른쪽' : '왼쪽'}</td>`;
    return `<tr class="${sel ? 'on' : ''}" data-a="trow" data-k="${k}" tabindex="0"><th scope="row">${pvKind(s, k, kindName(k))}${over ? '<i class="dot" title="이 문서만"></i>' : ''}</th>${cells}</tr>`;
  }
  let cur = null;   // 열린 창 { box, onDoc, onKey, st }
  // open({ x, y, head, wid, docName, blocks(), onChange(patch), onPreview(styles) })
  //   head = 문서 · 화 머리(styles | fmt) · blocks() = 지금 본문(이 문서에 쓴 글꼴) · onChange(patch) = 머리에 저장할 것({styles, fmt:null}) · onPreview(res) = 화면에 바로
  function open(o) {
    close(); if (typeof Picker !== 'undefined') Picker.close(); if (typeof StylePal !== 'undefined') StylePal.close();   // v0.56 모음 창과 둘 중 하나만
    const st = { res: resolve(o.head), sel: null, naming: false, tbl: U.local.get('spk-tbl') === '1' };
    const box = el(`<div class="pick spk" role="dialog" aria-label="문서 스타일"></div>`);
    document.body.appendChild(box);
    const commit = (label) => { st.res.over = Object.fromEntries(KEYS.filter(k => isOver(st.res, k)).map(k => [k, norm(st.res.over[k])])); o.onPreview && o.onPreview(st.res); o.onChange && o.onChange(toPatch(st.res), label || '문서 스타일'); };
    const setStyle = (k, patch, label) => { const s = norm({ ...styleOf(st.res, k), ...patch }); st.res.over[k] = s; commit(label || `${kindName(k)} 모양`); paint(); };
    const render = () => {
      const res = st.res, ts = Object.values(tplAll()), t = tplOf(res.tpl), over = overCount(res), fonts = (o.blocks && typeof Editor !== 'undefined' && Editor.docFonts) ? Editor.docFonts(o.blocks() || [], { ...o.head, styles: res }) : [];
      const cards = ts.map(x => `<button type="button" class="tcs${x.id === res.tpl ? ' on' : ''}" data-a="tpl" data-v="${esc(x.id)}" role="radio" aria-checked="${x.id === res.tpl}" title="${esc(x.note || x.name)}${x.edited ? ' (내장 · 고침)' : ''}">${miniPv(x)}<span class="tcs-n">${x.id === res.tpl ? ic('check', 'ic ck') : ''}${esc(x.name)}</span></button>`).join('');
      const strip = `<div class="sp-tplh"><span class="fm-l">템플릿 — 이 문서가 따르는 모양</span><span class="spacer"></span><button type="button" class="ibtn line sm sp-mgr" data-a="manage" title="템플릿 관리 — 설정 › 편집기 › 스타일 템플릿(이름 · 메모 · 복제 · 지우기 · 처음대로 · 새 문서의 처음 템플릿)">${ic('tools')}관리</button></div>
        <div class="sp-strip" role="radiogroup" aria-label="템플릿">${cards}<button type="button" class="tcs new" data-a="tplnew" title="지금 이 문서의 모양을 새 템플릿으로"><span class="tcs-pv plus">${ic('plus')}</span><span class="tcs-n">새 템플릿</span></button></div>
        ${st.naming ? `<div class="sp-name"><label class="fm-l" for="spk-name">새 템플릿 이름 — 지금 이 문서의 모양을 저장해요</label><div class="sp-namer"><input id="spk-name" class="sp-in" type="text" value="내 소설용" maxlength="24" autocomplete="off"><button type="button" class="ibtn primary sm" data-a="namesave">저장</button><button type="button" class="ibtn line sm" data-a="namecancel">취소</button></div></div>` : ''}
        ${over ? `<div class="sp-tplrow2"><span class="hint">이 문서만 고친 스타일 <b>${over}</b> — 점 ●</span><span class="spacer"></span><button type="button" class="ibtn line sm" data-a="tplsave" title="고친 모양을 ‘${esc(t.name)}’ 템플릿에 — 이 템플릿을 따르는 다른 문서도 바뀜">${ic('download')}템플릿에 저장</button><button type="button" class="ibtn line sm" data-a="reset" title="이 문서만 고친 것을 모두 풀고 템플릿 모양으로">${ic('restore')}처음대로</button></div>` : ''}`;
      const sample = `<div class="sp-sample dbody" data-sample>${KEYS.map(k => { const s = styleOf(res, k); return `<div class="blk t-${k} k-${k} smp${st.sel === k ? ' sel' : ''}" data-a="krow" data-k="${k}" tabindex="0" role="button" aria-pressed="${st.sel === k}" style="${rowVars(s, k)}">${k === 'callout' ? `<span class="ci">${Icons.svg('memo', 'ic')}</span>` : ''}<div class="bt">${esc(PV_T[k])}</div>${isOver(res, k) ? '<i class="dot" title="이 문서만"></i>' : ''}${st.sel === k ? bubble(k, s) : ''}</div>`; }).join('')}</div>`;
      const rows = KEYS.map(k => styleRow(k, styleOf(res, k), isOver(res, k), st.sel === k)).join('');
      const table = `<div class="sp-tbl${st.tbl ? ' open' : ''}"><button type="button" class="sp-tblh" data-a="tbl" aria-expanded="${st.tbl}">${ic('chevron', 'ic chev')}표로 보기<small>스타일 ${KEYS.length} — 줄을 누르면 견본 글의 그 줄</small></button>${st.tbl ? `<div class="sp-tblw"><table class="sp-table">${TBL_HEAD}<tbody>${rows}</tbody></table></div>` : ''}</div>`;
      const fontsHtml = `<div class="sp-fonts"><span class="fm-l">이 문서에 쓴 글꼴</span><div class="sp-fl">${fonts.length ? fonts.map(x => `<span class="chip${x.gone ? ' gone' : ''}" title="${esc(x.name + ' — ' + x.where)}" style="${x.gone ? '' : `font-family:${x.k === 'mono' ? MONO : `var(--font-${esc(x.k)})`}`}">${esc(x.name)}<small>${esc(x.where)}</small></span>`).join('') : '<span class="hint">아직 쓴 글이 없어요</span>'}</div></div>`;
      box.innerHTML = `<div class="pk-h"><b>문서 스타일</b><span>${esc(o.docName || '')}</span></div>${strip}
        <div class="sp-body">${sample}${table}${fontsHtml}</div>
        <p class="hint sp-hint">견본 글을 누르면 꾸밈 막대 — 그 종류 블록 전부의 모양. 글자를 골라 꾸민 것(굵게 · 색 …)이 그 위에. 점 ●은 이 문서만 고친 것.</p>
        <div class="pk-btns"><button type="button" class="ibtn primary" data-a="close">닫기</button></div>`;
      if (st.naming) { const inp = $('#spk-name', box); if (inp) { inp.focus(); inp.select(); } }
    };
    const paint = () => render();
    // 견본 글 줄 하나는 자기 변수만(창 안은 문서 상자 밖이라)
    const rowVars = (s, k) => `--${k}-f:${fontCss(s.f, k)};--${k}-sz:${s.sz}px;--${k}-w:${weightCss(s, k)};--${k}-i:${s.i ? 'italic' : 'normal'};--${k}-c:${s.c ? colorCss(s.c) : 'currentColor'};--${k}-al:${s.al === 'c' ? 'center' : s.al === 'r' ? 'right' : 'left'};--${k}-lh:${s.lh}px;--${k}-mt:${s.mt}px;--${k}-ind:${s.ind ? s.ind + 'em' : '0em'};--${k}-bg:${(BG[s.bg] || BG[''])[1] || 'transparent'};--${k}-bl:${/-l$/.test(s.bg || '') ? '2px' : '0px'};--lp:${s.lh}px`;
    // 꾸밈 막대 두 줄: 이름 · 글꼴 · 크기 · 굵게 · 기울임 · 색 / 정렬 · 줄 간격 · 위 간격 · 들여쓰기(바탕글 · 대사) · 바탕(인용 · 콜아웃 · 코드) · 템플릿 모양으로
    const bubble = (k, s) => { const b = (a, v, on, inner, title) => `<button type="button" class="${on ? 'on' : ''}" data-a="${a}" data-v="${v}" title="${esc(title)}">${inner}</button>`;
      return `<div class="bubble sb" role="toolbar" aria-label="${esc(kindName(k))} 모양"><span class="sb-name">${esc(kindName(k))}</span><i class="sep"></i>
        ${b('fontmenu', '', false, `<span class="cF" style="font-family:${fontCss(s.f, k)}">가</span><span class="cv"></span>`, '글꼴 — ' + fontName(s.f))}
        ${b('sz', -1, false, '가<small>−</small>', '글자 작게')}<span class="szv">${s.sz}</span>${b('sz', 1, false, '가<small>+</small>', '글자 크게')}<i class="sep"></i>
        ${b('b', '', s.b, '<b>B</b>', '굵게')}${b('i', '', s.i, '<i>I</i>', '기울임')}${b('colormenu', '', !!s.c, `<span class="cA" style="border-bottom-color:${colorCss(s.c) || 'var(--ink)'}">A</span>`, '글자색')}<i class="brk"></i>
        ${b('al', 'l', s.al === 'l', ic('alignL'), '왼쪽')}${b('al', 'c', s.al === 'c', ic('alignC'), '가운데')}${b('al', 'r', s.al === 'r', ic('alignR'), '오른쪽')}<i class="sep"></i>
        ${b('lhmenu', '', false, `<span class="cT">줄 ${s.lh}</span><span class="cv"></span>`, '줄 간격')}${b('mtmenu', '', false, `<span class="cT">위 ${s.mt}</span><span class="cv"></span>`, '위 간격')}
        ${k === 'p' || k === 'dlg' ? b('indmenu', '', false, `<span class="cT">들여 ${s.ind}자</span><span class="cv"></span>`, '첫 줄 들여쓰기') : ''}${k === 'quote' || k === 'callout' || k === 'code' ? b('bgmenu', '', false, `<span class="cT">바탕</span><span class="cv"></span>`, '바탕 — ' + BG[s.bg || ''][0]) : ''}
        ${isOver(st.res, k) ? `<i class="sep"></i>${b('unover', '', false, ic('restore'), '템플릿 모양으로(이 문서만 고친 것 풀기)')}` : ''}</div>`; };
    const szStep = (sz, d) => { const step = (d > 0 ? sz >= 16 : sz > 16) ? 2 : 1; return Math.max(SZ_MIN, Math.min(SZ_MAX, sz + d * step)); };   // 16 아래는 1px씩(작은 글 14 · 13 · 12), 16부터 2px씩
    const menuAt = (btn, items) => { const r = btn.getBoundingClientRect(); return U.menu(items, r.left, r.bottom + 4); };
    box.addEventListener('click', async e => {
      const t = e.target.closest('[data-a]'); if (!t || !box.contains(t)) return; const a = t.dataset.a, v = t.dataset.v, k = (t.closest('[data-k]') || {}).dataset ? (t.closest('[data-k]') || {}).dataset.k : null;
      if (a === 'close') { close(); return; }
      if (a === 'manage') { const id = st.res.tpl; close(); if (typeof SettingsView !== 'undefined') { SettingsView.open('edit'); if (typeof StyleMgr !== 'undefined') StyleMgr.focus(id); } return; }   // v0.56 스타일 ② (다) 관리 공간 = 설정 › 편집기 › 스타일 템플릿
      if (a === 'tpl') { if (v === st.res.tpl) return; const n = overCount(st.res); st.res = { tpl: v, over: {} }; st.naming = false; commit(`템플릿 ‘${tplOf(v).name}’`); paint(); if (n) U.toast(`‘${tplOf(v).name}’ 템플릿으로 — 이 문서만 고쳤던 ${n}개도 풀렸어요(Ctrl+Z로 되돌림)`, 3200); return; }
      if (a === 'tplnew') { st.naming = !st.naming; paint(); return; }
      if (a === 'namecancel') { st.naming = false; paint(); return; }
      if (a === 'namesave') { const inp = $('#spk-name', box); const name = (inp && inp.value.trim()) || '내 템플릿'; const id = newTplId(); await saveTpl({ id, name, note: '내 템플릿', styles: styles11(st.res), at: U.now() }); st.res = { tpl: id, over: {} }; st.naming = false; commit(`템플릿 ‘${name}’`); paint(); U.toast(`‘${name}’ 템플릿을 만들었어요 — 이 문서가 따릅니다`, 2800); return; }
      if (a === 'tplsave') { const t0 = tplOf(st.res.tpl); await saveTpl({ ...t0, styles: styles11(st.res), at: U.now() }); st.res.over = {}; commit(`템플릿 ‘${t0.name}’에 저장`); paint(); U.toast(`‘${t0.name}’ 템플릿에 저장했어요 — 이 템플릿을 따르는 문서가 모두 바뀝니다`, 3200); return; }
      if (a === 'reset') { st.res.over = {}; commit('문서 스타일 처음대로'); paint(); return; }
      if (a === 'krow' || a === 'trow') { if (t.closest('.bubble')) return; st.sel = st.sel === k && a === 'krow' ? null : k; paint(); if (a === 'trow') { const row = $(`.smp[data-k="${k}"]`, box); if (row) row.scrollIntoView({ block: 'nearest' }); } return; }
      if (a === 'tbl') { st.tbl = !st.tbl; U.local.set('spk-tbl', st.tbl ? '1' : '0'); paint(); return; }
      if (!k) return; const s = styleOf(st.res, k);
      if (a === 'sz') { setStyle(k, { sz: szStep(s.sz, +v) }); return; }
      if (a === 'b') { setStyle(k, { b: !s.b }); return; }
      if (a === 'i') { setStyle(k, { i: !s.i }); return; }
      if (a === 'al') { setStyle(k, { al: v }); return; }
      if (a === 'unover') { delete st.res.over[k]; commit(`${kindName(k)} 템플릿 모양으로`); paint(); return; }
      if (a === 'fontmenu') { const r = await menuAt(t, [{ header: '글꼴 — ' + kindName(k) }, ...fontKeys().map(([fk, n]) => ({ id: 'f:' + fk, label: n, on: (s.f || '') === fk }))]); if (r != null) setStyle(k, { f: r.slice(2) }); return; }
      if (a === 'lhmenu') { const r = await menuAt(t, [{ header: '줄 간격' }, ...LHS.map(n => ({ id: 'n:' + n, label: n + 'px', on: s.lh === n }))]); if (r != null) setStyle(k, { lh: +r.slice(2) }); return; }
      if (a === 'mtmenu') { const r = await menuAt(t, [{ header: '위 간격 — 이 종류 블록 위에 띄우는 만큼' }, ...MTS.map(n => ({ id: 'n:' + n, label: n ? n + 'px' : '없음', on: s.mt === n }))]); if (r != null) setStyle(k, { mt: +r.slice(2) }); return; }
      if (a === 'indmenu') { const r = await menuAt(t, [{ header: '첫 줄 들여쓰기' }, ...INDS.map(n => ({ id: 'n:' + n, label: n ? n + '자' : '없음', on: s.ind === n }))]); if (r != null) setStyle(k, { ind: +r.slice(2) }); return; }
      if (a === 'bgmenu') { const r = await menuAt(t, [{ header: '바탕' }, ...Object.keys(BG).map(bk => ({ id: 'g:' + bk, label: BG[bk][0], on: (s.bg || '') === bk }))]); if (r != null) setStyle(k, { bg: r.slice(2) }); return; }
      if (a === 'colormenu') { colorPop(t, k, s); return; }
    });
    // 글자색: 편집기 꾸밈 막대와 같은 색 견본 줄 + 다른 색…(색 창)
    const colorPop = (btn, k, s) => {
      $$('.spk-cpop', box).forEach(x => x.remove());
      const p = el(`<div class="bpop spk-cpop"><div class="mh">글자색 — ${esc(kindName(k))}</div><div class="swrow">${Editor.COLORS.map(([ck, n]) => `<button type="button" class="swb ${s.c === ck ? 'on' : ''}" data-c="${ck}" title="${n}" style="--c:var(--${ck})"></button>`).join('')}${s.c && /^#/.test(s.c) ? `<button type="button" class="swb on" data-c="${esc(s.c)}" title="지금 색" style="--c:${esc(s.c)}"></button>` : ''}<button type="button" class="swb none" data-c="" title="기본(먹)">×</button></div><button type="button" class="pi" data-more>다른 색…</button></div>`);
      box.appendChild(p); const r = btn.getBoundingClientRect(), br = box.getBoundingClientRect();
      p.style.left = Math.max(6, Math.min(r.left - br.left, br.width - 240)) + 'px'; p.style.top = (r.bottom - br.top + 4) + 'px';
      p.addEventListener('click', e => {
        const c = e.target.closest('[data-c]'); if (c) { p.remove(); setStyle(k, { c: c.dataset.c || '' }); return; }
        if (e.target.closest('[data-more]')) { p.remove(); const base = { ...s }; const host = o.previewHost;
          Picker.open({ x: r.left, y: r.bottom + 8, value: /^#/.test(s.c || '') ? s.c : '#3A5BA0', alpha: false, title: `${kindName(k)} 글자색`,
            onPreview: v => { if (host) host.style.setProperty(`--${k}-c`, v); },
            onCancel: () => { if (host) host.style.setProperty(`--${k}-c`, base.c ? colorCss(base.c) : 'currentColor'); },
            onPick: v => { setStyle(k, { c: v }); } }); }
      });
    };
    box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } if (e.key === 'Enter' && e.target.id === 'spk-name') { e.preventDefault(); const b = $('[data-a="namesave"]', box); if (b) b.click(); } });
    const place = () => { const r = box.getBoundingClientRect(); box.style.left = Math.max(8, Math.min(o.x || 100, innerWidth - r.width - 8)) + 'px'; box.style.top = Math.max(8, Math.min(o.y || 60, innerHeight - r.height - 8)) + 'px'; };
    render(); place();
    const onDoc = e => { if (box.contains(e.target) || e.target.closest('.menu, .pick, .bpop')) return; close(); };
    // Esc: 메뉴 · 색 창 · 작은 창이 떠 있으면 그것이 먼저, 아니면 창을 닫음(초점이 어디 있든)
    const onKey = e => { if (e.key !== 'Escape' || document.querySelector('body > .menu, .pick:not(.spk)') || $('.spk-cpop', box)) return; e.stopPropagation(); e.preventDefault(); close(); };
    setTimeout(() => { document.addEventListener('pointerdown', onDoc, true); document.addEventListener('keydown', onKey, true); }, 0);
    cur = { box, onDoc, onKey, st, refresh: (head) => { const r = resolve(head); if (JSON.stringify(r) === JSON.stringify(st.res)) return; st.res = r; if (!st.naming && !$('.spk-cpop', box)) paint(); } };   // 바깥에서 머리가 바뀌었을 때만(글자 수 저장 같은 것으로는 다시 그리지 않음 — 이름 칸 · 색 창을 지킴)
    const fb = $('[data-a="close"]', box); if (fb) fb.focus({ preventScroll: true });
  }
  function close() { if (cur) { document.removeEventListener('pointerdown', cur.onDoc, true); document.removeEventListener('keydown', cur.onKey, true); cur.box.remove(); cur = null; } }
  const isOpen = () => !!cur;
  const refresh = head => { if (cur) cur.refresh(head); };   // 바깥(되돌리기 · 다른 기기)에서 머리가 바뀌면

  return { KINDS, KEYS, S0, BUILTIN, BUILTIN_IDS, FIRST_PLACES, FIRST0, BG, LHS, MTS, INDS, kindName, norm, tplAll, tplOf, saveTpl, dropTpl, newTplId, isBuiltin, firstTpl, placeOf, forNew, resolve, styleOf, isOver, overCount, toPatch, isSet, fromFmt, apply, clear, open, close, isOpen, refresh, fontName, fontCss, fontKeys, weightCss, colorCss, pvStyle, styleRow, TBL_HEAD };   // v0.56 관리 공간(stylemgr.js) · 모음 창(stylepal.js)이 쓰는 것 더함
})();
