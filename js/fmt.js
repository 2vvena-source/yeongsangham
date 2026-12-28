/* ============================================================
   js/fmt.js · 글 꾸밈(v10.1) — 책의 글에도 문서와 같은 꾸밈 막대
     작가 ‘편집, 서식 등은 우리 사이트에 있는 편집 기능 넣어 주시기 바랍니다(글자 색, 폰트 꾸미기 등등)’
     글을 긁으면 문서 창의 꾸밈 막대가 뜸(모양 · 차례 · 이름 · 단축키 그대로): B 글자 모양 · H 제목 크기 · 글꼴 · 가+ 가− · 글자색 · 형광 · 링크 · 지우기.
       쓰는 곳(HOST) = 글 조각(zine.js [data-zrich]) · 틀의 글 칸(book.js [data-rich]).
     문서 편집기(js/ed/editor.js)를 칸마다 앉히지 않고 같은 막대를 여기서 그림 — 한 쪽에 글 칸이 여럿이고, 책의 글은 블록이 아니라 걸러 낸 html로 남아 있음(목록 · 찾기 · 표지 · 백업 · 프리셋이 그대로 읽음).
       글꼴 · 색의 목록은 편집기의 것과 같아야 함 — 편집기는 문서를 열 때에야 불러오므로 여기에도 적어 두고, 시험(v101)이 둘을 견줌.
     덩어리 = [{ t 글, b i u s code, hd 제목 크기(1~3), f 글꼴, sz 글자 크기(한 칸 2px), c 글자색, h 형광, link 주소 }] · 줄 바꿈은 언제나 { t: '\n' } 하나.
       꾸미는 일은 모두 화면 → 덩어리 → 화면(한 겹으로 펴서 다시 씀)이라 겹친 꾸밈이 엉키지 않음.
     줄 머리의 #(v10.3) — 노션처럼 ‘# ’ ‘## ’ ‘### ’를 치면 그 줄이 제목 1 · 2 · 3(#H · #HH · #HHH도). Enter = 다음 줄은 보통 글(Shift+Enter는 제목 그대로) · 줄 머리에서 Backspace = 보통 글로 · 바로 Ctrl+Z = 친 그대로.
       문서 편집기(js/ed)에는 # · ## · ###가 처음부터 있음 — #H 꼴만 맨 아래에서 이어 줌.
     노션처럼 치기(v11) — 문서에서 치던 것을 책의 글 어디서나 똑같이:
       줄 머리의 표 — + · * 목록 · 1. 번호 · [] · [x] 할 일 · > 접은글 · " 인용 · --- 구분선(빈칸 없이 셋째 줄표에서 바로) · 빈 줄의 / 메뉴. 줄글이 담지 못하는 모양이라, 치는 순간 그 글이 그 자리에서 블록 글(thread.js slot — 문서 편집기)이 됨. ‘- ’는 문서에서처럼 바꾸지 않음(줄표로 시작하는 대사).
       자동 대치 — 문서와 같은 규칙(-> → · -- ― · ... … · 따옴표 — 설정에서 끈 것은 그대로) · **굵게** ~~취소선~~ __밑줄__ ==형광== — 닫는 표를 치는 순간. 앞뒤가 붙어 있을 때만(‘안녕~~ 반가워~~’는 그대로).
       --- 와 ** ~~ __ == 는 문서 · 메모 · 글 위젯에서도(맨 아래 — 바깥에서 이어 줌).
     되돌리기는 글 칸마다 제 것(Ctrl+Z · Ctrl+Shift+Z) — 화면을 여기서 고쳐 쓰므로 브라우저의 되돌리기는 맞지 않게 됨. 치는 글은 잠깐 쉬거나 한참 이어지면 한 걸음.
   ============================================================ */
const Fmt = (() => {
  const { $, $$, el, esc } = U, ic = k => Icons.ui(k, 'ic');
  const HOST = '.zb-flow [data-zrich], .bk-fd [data-rich]';
  const FONTS = [['', '기본'], ['gm', '지마켓 산스'], ['sans', '고딕(Noto Sans)'], ['serif', '명조(Noto Serif)'], ['danjung', '단정해'], ['hand', '손글씨']];
  const HUES = [['n-gray', '회색'], ['n-brown', '갈색'], ['n-orange', '주황'], ['n-yellow', '노랑'], ['n-green', '초록'], ['n-blue', '파랑'], ['n-purple', '보라'], ['n-pink', '분홍'], ['n-red', '빨강']];
  const HILITES = [...HUES, ['acc-a', '포인트 남색'], ['acc-b', '테라코타'], ['acc-c', '깊은 초록']], COLORS = [...HILITES, ['ink-2', '먹 옅게'], ['ink-3', '먹 흐리게']];
  const BIUS = [['b', '<b>B</b>', '굵게', 'Ctrl+B'], ['i', '<i>I</i>', '기울임', 'Ctrl+I'], ['u', '<u>U</u>', '밑줄', 'Ctrl+U'], ['s', '<s>S</s>', '취소선', 'Ctrl+Shift+X'], ['code', '<code class="cdg">&lt;/&gt;</code>', '코드', 'Ctrl+E']];
  const HD = { 1: 9, 2: 4, 3: 1 }, SZ = [-2, 8];   // 제목 크기가 더하는 px(app.css .r.hd1~3과 같음) · 가+ 가−의 끝
  const TOK = new Set(COLORS.map(x => x[0])), FK = new Set(FONTS.map(x => x[0]).filter(Boolean)), KEYS = ['link', 'c', 'h', 'f', 'hd', 'sz', 'b', 'i', 'u', 's', 'code'];
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const NIL = '\u200b', bareT = v => (v.includes(NIL) ? v.split(NIL).join('') : v);   // 빈 줄에 꾸밈만 먼저 있을 때 커서를 붙잡아 두는 글자 — 화면에만 있고, 읽을 때(저장 · 셈 · 찾기)는 없는 셈

  /* ---------- 걸러 내기 · 덩어리 — 아는 꾸밈만 남김(저장소에서 온 글도 그릴 때 늘 여기를 지남) ---------- */
  const DROP = /^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|NOSCRIPT|SVG|MATH|TITLE|HEAD|META|LINK|IMG|VIDEO|AUDIO|FORM|INPUT|TEXTAREA|SELECT|BUTTON)$/i, BLK = /^(DIV|P|LI|H[1-6]|BLOCKQUOTE|PRE|UL|OL|SECTION|ARTICLE|TR|DT|DD)$/;
  const TAG = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', INS: 'u', S: 's', STRIKE: 's', DEL: 's', CODE: 'code' };
  const RAW = /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%/]+\)|[a-z]{3,20})$/i, NOC = /^(inherit|initial|unset|revert|transparent|currentcolor|auto|none)$/i;
  const okUrl = v => { v = String(v || '').trim(); return /^(https?:\/\/|mailto:)[^\s<>"'`]+$/i.test(v) ? v.slice(0, 2000) : ''; };
  const colIn = v => { v = String(v || '').trim(); const m = /^var\(--([a-z0-9-]+)\)$/.exec(v); return m ? (TOK.has(m[1]) ? m[1] : '') : RAW.test(v) && !NOC.test(v) ? v : ''; };
  const hlIn = v => { const m = /^color-mix\(in srgb,\s*var\(--([a-z0-9-]+)\)\s+28%,\s*transparent\)$/.exec(String(v || '').trim()); return m ? (TOK.has(m[1]) ? m[1] : '') : TOK.has(colIn(v)) ? '' : colIn(v); };
  const colOut = c => (TOK.has(c) ? `var(--${c})` : c), hlOut = h => (TOK.has(h) ? `color-mix(in srgb, var(--${h}) 28%, transparent)` : h);   // 형광은 문서처럼 그 색을 28%만 섞음
  function marks(n, m) {   // 이 태그가 더하는 꾸밈
    const t = n.tagName, s = n.style, o = Object.assign({}, m), k = TAG[t]; if (k) o[k] = 1;
    if (t === 'MARK') o.h = 'mark'; else if (t === 'A') { const u = okUrl(n.getAttribute('href')); if (u) o.link = u; } else if (t === 'FONT') { const c = colIn(n.getAttribute('color')); if (c) o.c = c; }
    { const d = /(?:^|\s)hd([123])(?:\s|$)/.exec(n.getAttribute('class') || ''); if (d) o.hd = +d[1]; }
    if (s && s.length) {
      const c = colIn(s.color), h = hlIn(s.backgroundColor), w = s.fontWeight || '', f = /^var\(--font-([a-z0-9]+)\)$/.exec(s.fontFamily || ''), z = /^calc\(1em ([+-]) (-?\d+)px\)$/.exec(s.fontSize || ''), l = s.textDecorationLine || s.textDecoration || '';
      if (c) o.c = c; if (h) o.h = h; if (/^(bold|[5-9]00)$/.test(w)) o.b = 1; else if (/^(normal|[1-4]00)$/.test(w)) delete o.b; if (s.fontStyle === 'italic') o.i = 1; else if (s.fontStyle === 'normal') delete o.i;
      if (/underline/.test(l)) o.u = 1; if (/line-through/.test(l)) o.s = 1; if (f && FK.has(f[1])) o.f = f[1];
      if (z) { const q = clampN(Math.round(((z[1] === '-' ? -1 : 1) * z[2] - (HD[o.hd] || 0)) / 2), SZ[0], SZ[1]); if (q) o.sz = q; else delete o.sz; }
    }
    return o;
  }
  const sig = m => KEYS.map(k => (m[k] == null ? '' : m[k])).join('\u0001');
  const add = (o, r) => { const l = o[o.length - 1]; if (l && r.t !== '\n' && l.t !== '\n' && sig(l) === sig(r)) l.t += r.t; else o.push(r); };
  const join = R => { const o = []; R.forEach(r => { if (r.t) add(o, Object.assign({}, r)); }); return o; };
  const len = R => R.reduce((n, r) => n + r.t.length, 0), text = R => R.map(r => r.t).join('');
  const cut = (R, a, b) => { const o = []; let p = 0; for (const r of R) { const q = p + r.t.length, x = Math.max(a, p), y = Math.min(b, q); if (x < y) o.push(Object.assign({}, r, { t: r.t.slice(x - p, y - p) })); p = q; } return o; };
  // 화면 → 덩어리. P = [[마디, 자리]…] — 고른 곳의 자리들을 글자 차례로 바꿔 줌. 블록(div)은 새 줄에서 시작하고, 끝나면 다음 글도 새 줄
  function read(root, P) {
    const R = [], off = (P || []).map(() => -1); let n = 0, nl = true, brk = false;
    const line = () => { R.push({ t: '\n' }); n++; nl = true; }, due = () => { if (brk) { brk = false; if (!nl) line(); } };
    const hit = (node, i) => { if (P) P.forEach((p, k) => { if (off[k] < 0 && p[0] === node && p[1] === i) off[k] = n; }); };
    const walk = (node, m) => {
      const K = node.childNodes;
      for (let i = 0; i < K.length; i++) {
        const c = K[i]; hit(node, i);
        if (c.nodeType === 3) {
          const v0 = c.nodeValue, v = bareT(v0); if (v0) due(); const at = n; if (P) P.forEach((p, k) => { if (off[k] < 0 && p[0] === c) off[k] = at + Math.min(v === v0 ? p[1] : bareT(v0.slice(0, p[1])).length, v.length); });
          v.split('\n').forEach((s, j) => { if (j) line(); if (s) { add(R, Object.assign({}, m, { t: s })); n += s.length; nl = false; } }); continue;
        }
        if (c.nodeType !== 1 || DROP.test(c.tagName)) continue;
        if (c.tagName === 'BR') { due(); hit(c, 0); line(); continue; }
        const bl = BLK.test(c.tagName); if (bl) { brk = false; if (!nl) line(); }
        walk(c, marks(c, m)); if (bl) brk = true;
      }
      hit(node, K.length);
    };
    walk(root, {}); return { R, off, n };
  }
  // 덩어리 → 화면(그리고 저장되는 글). 줄 바꿈은 언제나 꾸밈 밖에 — 줄에서 자르는 곳들이 태그를 끊지 않게
  function wrap(m, h) {
    if (m.code) h = `<code class="r cd">${h}</code>`; if (m.s) h = `<s>${h}</s>`; if (m.u) h = `<u>${h}</u>`; if (m.i) h = `<i>${h}</i>`; if (m.b) h = `<b>${h}</b>`; if (m.h === 'mark') h = `<mark>${h}</mark>`;
    const px = m.sz ? (HD[m.hd] || 0) + m.sz * 2 : 0, st = (m.c ? `color:${colOut(m.c)};` : '') + (m.h && m.h !== 'mark' ? `background-color:${hlOut(m.h)};` : '') + (m.f ? `font-family:var(--font-${m.f});` : '') + (m.sz ? `font-size:calc(1em ${px < 0 ? '-' : '+'} ${Math.abs(px)}px);` : '');
    if (st || m.hd) h = `<span${m.hd ? ` class="r hd${m.hd}"` : ''}${st ? ` style="${esc(st)}"` : ''}>${h}</span>`;
    return m.link ? `<a class="r lk" href="${esc(m.link)}" target="_blank" rel="noopener noreferrer">${h}</a>` : h;
  }
  const out = R => join(R).map(r => (r.t === '\n' ? '<br>' : wrap(r, esc(r.t)))).join('');
  const CL = new Map(); let CLN = 0;   // 걸러 낸 글을 잠깐 외워 둠(글자 수로도 비움 — 긴 글을 쓰는 동안 글쇠마다 한 벌씩 쌓이지 않게)
  function clean(html, lead) {   // lead = 맨 앞의 빈 줄도 그대로(틀의 글 칸 — 일부러 띄워 둔 줄)
    html = bareT(String(html == null ? '' : html)); if (!/[<&]/.test(html)) return html; const key = (lead ? '1' : '0') + html; if (CL.has(key)) return CL.get(key);
    const R = read(new DOMParser().parseFromString('<!doctype html><body>' + html, 'text/html').body).R; let i = 0; while (!lead && R[i] && R[i].t === '\n') i++;
    const r = out(R.slice(i)); CLN += html.length + r.length; if (CL.size > 600 || CLN > 3e6) { CL.clear(); CLN = 0; } CL.set(key, r); return r;
  }
  const plain = html => String(html || '').replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&');
  const styled = html => /<(?!br>)/.test(html || '');

  /* ---------- 고른 것 · 커서 ---------- */
  let root = null, bar = null, pop = null, last = null, CLIP = null;   // last = 최근에 쓴 색(Ctrl+Shift+H) · CLIP = 이 책에서 떼어 온 글(꾸밈째 붙이려고)
  const hostOf = n => { const e = n && (n.nodeType === 1 ? n : n.parentElement), h = e && e.closest ? e.closest(HOST) : null; return h && root && root.contains(h) && h.isContentEditable ? h : null; };
  function picked(h) {   // { h 글 칸, R 덩어리, a, b } — 글 칸 밖으로 나간 끝은 그 칸의 끝으로
    const g = getSelection(); if (!g.rangeCount) return null; const r = g.getRangeAt(0); h = h || hostOf(g.anchorNode); if (!h || !r.intersectsNode(h)) return null;
    const A = h.contains(r.startContainer), B = h.contains(r.endContainer), q = read(h, [[r.startContainer, r.startOffset], [r.endContainer, r.endOffset]]); return { h, R: q.R, n: q.n, a: A && q.off[0] >= 0 ? q.off[0] : 0, b: B && q.off[1] >= 0 ? q.off[1] : q.n };
  }
  function spot(h, p, end) {   // 글자 차례 → [마디, 자리]. end = 고른 것의 끝(앞 덩어리의 끝에 붙임)
    const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n = 0, x;
    while ((x = w.nextNode())) {
      if (x.nodeType === 3) { const v = x.nodeValue, L = bareT(v).length; if (p < n + L || (end && p === n + L)) { let i = p - n; if (L !== v.length) for (let k = 0, c = 0; ; k++) { if (v[k] === NIL) continue; if (c === p - n || k >= v.length) { i = Math.min(k, v.length); break; } c++; } return [x, i]; } n += L; }
      else if (x.tagName === 'BR') { if (p <= n) return [x.parentNode, [...x.parentNode.childNodes].indexOf(x)]; n++; }
    }
    return [h, h.childNodes.length];
  }
  function caret(h, a, b) {
    if (document.activeElement !== h) h.focus({ preventScroll: true }); const r = document.createRange(), g = getSelection(), one = b == null || a === b, x = spot(h, a, one), y = one ? x : spot(h, b, true); r.setStart(x[0], x[1]); r.setEnd(y[0], y[1]); g.removeAllRanges(); g.addRange(r);
  }
  const say = h => h.dispatchEvent(new Event('input', { bubbles: true }));   // 저장은 늘 하던 길로(조각 · 칸 · 종이가 저마다 input을 듣고 있음)
  function show(h, R, a, b) { h.innerHTML = out(R); caret(h, a, b); say(h); }
  const first = q => cut(q.R, q.a, q.b).find(r => r.t !== '\n') || {};
  function again(h) {   // 창을 띄운 사이 쪽이 다시 그려졌으면 같은 자리의 칸으로
    const pg = h.closest('.dx-pg'), ps = pg && pg.classList.contains('r') ? '.dx-pg.r ' : '.dx-pg.l ', fd = h.closest('.bk-fd'), z = h.closest('.zb'), s = fd ? `.bk-fd[data-f="${CSS.escape(fd.dataset.f)}"] [data-rich]` : z ? `.zb[data-zid="${CSS.escape(z.dataset.zid)}"] [data-zrich]` : '';
    return () => (h.isConnected ? h : s && root ? $(ps + s, root) : null);
  }

  /* ---------- 되돌리기(글 칸마다) ---------- */
  const HX = new WeakMap(), hx = h => { let x = HX.get(h); if (!x) HX.set(h, x = { u: [], r: [], t: 0, k: '', n: 0 }); return x; };
  const snap = h => { const q = document.activeElement === h ? picked(h) : null; return { html: h.innerHTML, a: q ? q.a : 0, b: q ? q.b : 0 }; };
  function keep(h, k, nu) {   // 고치기 바로 전에 — k 'i' 쓰기 · 'd' 지우기(이어지면 한 걸음) · '' 그 밖(늘 새 걸음) · nu = 이어져도 새 걸음(고른 글을 덮어쓸 때)
    const x = hx(h), now = Date.now(); if (!nu && k && k === x.k && now - x.t < 900 && x.n < 40) { x.t = now; x.n++; return; }
    x.u.push(snap(h)); if (x.u.length > (h.innerHTML.length > 1e5 ? 20 : 80)) x.u.shift(); x.r = []; x.t = now; x.k = k || ''; x.n = 0;
  }
  function step(h, d) {
    const x = hx(h), F = d < 0 ? x.u : x.r, T = d < 0 ? x.r : x.u, now = snap(h); let s = F.pop(); while (s && s.html === now.html) s = F.pop(); if (!s) return; T.push(now); closePop();
    h.innerHTML = s.html; caret(h, s.a, s.b); x.k = ''; x.t = 0; say(h);
  }

  /* ---------- 꾸미기 ---------- */
  const every = (R, k) => { const L = R.filter(r => r.t.trim()); return !!L.length && L.every(r => r[k]); };
  const mark = (R, a, b, k, v) => [...cut(R, 0, a), ...cut(R, a, b).map(r => { if (r.t === '\n') return r; const m = Object.assign({}, r), x = typeof v === 'function' ? v(r) : v; if (x == null || x === false || x === '') delete m[k]; else m[k] = x; return m; }), ...cut(R, b, 1e9)];
  function style(k, v) {   // v 없음 = 켜고 끄기 · null = 지우기
    const q = picked(); if (!q || q.a === q.b) return; const x = v === undefined ? (every(cut(q.R, q.a, q.b), k) ? null : 1) : v; if ((k === 'c' || k === 'h') && x) last = [k, x]; keep(q.h, ''); show(q.h, mark(q.R, q.a, q.b, k, x), q.a, q.b);
  }
  const wipe = () => { const q = picked(); if (!q || q.a === q.b) return; keep(q.h, ''); show(q.h, [...cut(q.R, 0, q.a), ...cut(q.R, q.a, q.b).map(r => ({ t: r.t })), ...cut(q.R, q.b, 1e9)], q.a, q.b); };
  function insert(h, ins) { const q = picked(h); if (!q) return; const n = len(ins); keep(h, ''); show(h, [...cut(q.R, 0, q.a), ...ins, ...cut(q.R, q.b, 1e9)], q.a + n, q.a + n); }
  /* ---------- 줄 머리의 #(v10.3) — 노션처럼: ‘# ’ ‘## ’ ‘### ’(#H · #HH · #HHH, 한글 자판이면 #ㅗ)를 치면 그 줄이 제목 1 · 2 · 3 ---------- */
  const HM = /^(?:(#{1,3})|#([Hhㅗ]{1,3}))[ \u00a0]$/;
  const lineOf = (R, a) => { const T = text(R), s = a ? T.lastIndexOf('\n', a - 1) + 1 : 0, e = T.indexOf('\n', a); return { T, s, e: e < 0 ? T.length : e }; };   // 커서가 있는 줄의 처음과 끝
  const hdOf = (R, a, b) => { const r = cut(R, a, b).find(x => x.hd); return r ? r.hd : 0; };
  const at0 = () => { const g = getSelection(), n = g.anchorNode; return g.isCollapsed && n && n.nodeType === 3 && n.nodeValue[g.anchorOffset - 1] === NIL; };   // 커서 바로 앞이 붙잡아 둔 글자인가
  const hdHere = h => { const n = getSelection().anchorNode, e = n && (n.nodeType === 1 ? n : n.parentElement), x = e && e.closest && e.closest('.hd1, .hd2, .hd3'); return !!x && h.contains(x); };   // 아직 글이 없는 줄이 제목인가
  function pend(h, R, p, m) {   // 글이 없는 줄에 꾸밈만 먼저 — 커서는 붙잡아 두는 글자 바로 뒤에
    h.innerHTML = out(cut(R, 0, p)) + wrap(m, NIL) + out(cut(R, p, 1e9)); const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) if (x.nodeValue.includes(NIL)) break;
    if (document.activeElement !== h) h.focus({ preventScroll: true }); getSelection().collapse(x || h, x ? x.nodeValue.indexOf(NIL) + 1 : h.childNodes.length); say(h);
  }
  const lay = (h, R, p, m) => { const L = lineOf(R, p); if (L.s === L.e) pend(h, R, p, m || {}); else show(h, R, p, p); };   // 빈 줄이면 붙잡아 두고, 아니면 그대로
  function heading(h) {   // ‘# ’의 빈칸을 막 쳤을 때
    const q = picked(h); if (!q || q.a !== q.b) return false; const L = lineOf(q.R, q.a), m = HM.exec(L.T.slice(L.s, q.a)); if (!m || cut(q.R, L.s, q.a).some(r => r.link || r.code)) return false;
    const hd = h.closest('.zb-h1, .zb-h2') ? null : (m[1] || m[2]).length, R = [...cut(q.R, 0, L.s), ...cut(q.R, q.a, 1e9)], e = L.e - (q.a - L.s); keep(h, ''); lay(h, hd ? mark(R, L.s, e, 'hd', hd) : R, L.s, hd ? { hd } : {}); return true;   // 큰 제목 · 작은 제목 조각은 이미 제목 — 기호만 걷음
  }
  function back(h) {   // Backspace — 제목 줄의 머리에서는 보통 글로 · 그다음은 윗줄과 합침(윗줄이 제목이면 이어진 글도 제목)
    const q = picked(h); if (!q || q.a !== q.b) return false; const { s, e } = lineOf(q.R, q.a), nil = at0(); if (q.a !== s) return false;
    if (hdOf(q.R, s, e) || (s === e && hdHere(h))) { keep(h, ''); lay(h, mark(q.R, s, e, 'hd', null), s); return true; }
    if (!s) return nil; const u = lineOf(q.R, s - 1), hd = hdOf(q.R, u.s, u.e); if (!nil && !hd) return false; const R = [...cut(q.R, 0, s - 1), ...cut(q.R, s, 1e9)]; keep(h, 'd'); lay(h, hd ? mark(R, s - 1, e - 1, 'hd', hd) : R, s - 1); return true;
  }
  function enter(h) {   // 제목 줄에서 Enter — 다음 줄은 보통 글(빈 제목 줄이면 그 줄을 보통 글로 · 줄 머리면 위에 빈 줄)
    const q = picked(h); if (!q || q.a !== q.b) return false; const { s, e } = lineOf(q.R, q.a), no = s === e; if (!(no ? hdHere(h) : hdOf(q.R, s, e))) return false; keep(h, ''); if (no) { pend(h, q.R, s, {}); return true; }
    const R = [...cut(q.R, 0, q.a), { t: '\n' }, ...cut(q.R, q.a, 1e9)]; lay(h, q.a === s ? R : mark(R, q.a + 1, e + 1, 'hd', null), q.a + 1); return true;
  }
  /* ---------- 노션처럼 치기(v11) — 줄 머리의 표 · 자동 대치 · **굵게** ---------- */
  const BM = /^(?:([*+•])|\d{1,3}[.)]|\[([xX ]?)\]|(>)|(["“”]))[ \u00a0]$/, LOOKS = Object.assign(Object.create(null), { '***': 'stars', '===': 'double', '~~~': 'wave', '---': '', '―-': '', '—-': '' });   // LOOKS = 그 줄에 이것만 쓰고 Enter — 모양이 다른 구분선(--- 는 Enter 없이도)
  let turn = null;   // 줄글을 블록 글로 — thread.js가 넣어 둠
  function sign(h, d) {   // 막 친 것이 줄 머리의 표인가 → { k 그 줄이 될 블록, x 덧붙일 값, R 글, s 표의 처음, a 표의 끝 }
    if (!turn || h.closest('.zb-h1, .zb-h2')) return null; const q = picked(h); if (!q || q.a !== q.b) return null; const L = lineOf(q.R, q.a), t = L.T.slice(L.s, q.a), o = { R: q.R, s: L.s, a: q.a }; if (!t || cut(q.R, L.s, q.a).some(r => r.link || r.code)) return null;
    if (d === '/') return t === '/' && L.e === q.a ? Object.assign(o, { k: '/' }) : null; if (d === '-') return /^(?:---|[―—]-)$/.test(t) ? Object.assign(o, { k: 'hr' }) : null; if (d === '\n') return L.e === q.a && t in LOOKS ? Object.assign(o, { k: 'hr', x: LOOKS[t] ? { dv: LOOKS[t] } : null }) : null;
    const m = d === ' ' || d === '\u00a0' ? BM.exec(t) : null; return !m ? null : Object.assign(o, m[1] ? { k: 'bullet' } : m[2] != null ? { k: 'check', x: /x/i.test(m[2]) ? { checked: true } : null } : m[3] ? { k: 'toggle' } : m[4] ? { k: 'quote' } : { k: 'number' });
  }
  const signed = (h, d) => { if (!sign(h, d)) return false; setTimeout(() => { const o = h.isConnected && document.activeElement === h ? sign(h, d) : null; if (o && turn) turn(h, o); }, 0); return true; };   // 한 박자 뒤 — 방금 친 글자까지 그 조각에 저장된 다음에
  // 자동 대치 — 문서와 같은 규칙(js/ed/editor.js autoReplace와 같은 셈). 편집기는 책을 펼 때 미리 불러 둠
  const OPENQ = /(^|[\s(\[{「『《〈“‘\-―—\/])$/, RUL = () => { try { return typeof Editor !== 'undefined' && Editor.rulesFrom ? Editor.rulesFrom(Store.settings()) : []; } catch (e) { return []; } };
  function swap(h, d) {
    const L0 = RUL(); if (!L0.length) return false; const q = picked(h); if (!q || q.a !== q.b) return false; const L = lineOf(q.R, q.a), bf = L.T.slice(L.s, q.a);
    for (const u of L0) {
      let s, e, to; if (u.sp) { if (!/[ \u00a0]$/.test(d) || !bf.replace(/\u00a0/g, ' ').endsWith(u.from + ' ')) continue; s = q.a - u.from.length - 1; e = q.a - 1; to = u.to; } else { if (!bf.endsWith(u.from)) continue; s = q.a - u.from.length; e = q.a; to = u.from.length === 1 && u.to.length === 2 ? (OPENQ.test(bf.slice(0, s - L.s)) ? u.to[0] : u.to[1]) : u.to; }
      if (to === u.from) continue; const m = Object.assign({}, cut(q.R, s, s + 1)[0] || {}, { t: to }), p = q.a - (e - s) + to.length; keep(h, ''); show(h, [...cut(q.R, 0, s), m, ...cut(q.R, e, 1e9)], p, p); hx(h).t = 0; return true;
    }
    return false;
  }
  const PAIR = /(^|[\s(\[{「『《〈“‘"'·,.!?…―—-])(\*\*|~~|__|==)(?=[^\s*~_=])([^\n]*?[^\s*~_=])\2$/, PK = { '**': 'b', '~~': 's', '__': 'u', '==': 'h' }, hue = () => (last && last[0] === 'h' ? last[1] : 'n-yellow');
  function pair(h, d) {   // 닫는 표를 친 순간 — 두 표를 걷고 그 사이를 꾸밈. 이어서 쓰는 글은 꾸밈 없이
    if (!/[*~_=]$/.test(d)) return false; const q = picked(h); if (!q || q.a !== q.b) return false; const L = lineOf(q.R, q.a), m = PAIR.exec(L.T.slice(L.s, q.a)); if (!m) return false; const n = m[2].length, s = L.s + m.index + m[1].length, k = PK[m[2]], was = Object.assign({}, cut(q.R, s, s + 1)[0]); delete was.t; delete was[k];
    keep(h, ''); pend(h, [...cut(q.R, 0, s), ...mark(cut(q.R, s + n, q.a - n), 0, 1e9, k, k === 'h' ? hue() : 1), ...cut(q.R, q.a, 1e9)], q.a - 2 * n, was); return true;
  }
  function bare(h) { const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) for (let i; bareT(x.nodeValue) && (i = x.nodeValue.indexOf(NIL)) >= 0;) x.deleteData(i, 1); }   // 글이 들어온 줄에서는 붙잡아 두던 글자를 걷음(화살표가 헛걸음하지 않게)
  const lines = (t, m) => String(t).replace(/\r\n?/g, '\n').split(/(\n)/).filter(Boolean).map(s => (s === '\n' ? { t: s } : Object.assign({}, m, { t: s })));

  /* ---------- 막대 — 문서 창의 것과 같은 모양(app.css .bubble · .bpop) ---------- */
  const BT = (a, tip, h, c) => `<button type="button" data-a="${a}"${c ? ` class="${c}"` : ''} title="${tip}" aria-label="${tip.split(' — ')[0]}">${h}</button>`, CV = '<span class="cv"></span>';
  const barHtml = () => BT('bius', '글자 모양 — 굵게 · 기울임 · 밑줄 · 취소선 (Ctrl+B · I · U, Ctrl+Shift+X)', `<b class="hdb">B</b>${CV}`) + BT('hd', 'H — 고른 글자를 제목 크기로', `<b class="hdb">H</b>${CV}`) + BT('font', '글꼴', `가${CV}`) + BT('sz+', '글자 크게', '가<small>+</small>') + BT('sz-', '글자 작게', '가<small>−</small>')
    + '<i class="sep"></i>' + BT('color', '글자색', '<span class="cA">A</span>') + BT('hl', '형광', '<span class="cH">형</span>') + '<i class="sep"></i>' + BT('link', '링크 (Ctrl+K)', ic('clip')) + '<i class="sep"></i>' + BT('clear', '서식 지우기', ic('x'));
  function hide() { closePop(); if (bar) { bar.remove(); bar = null; } }
  function closePop() { if (pop) { pop._off(); pop.remove(); pop = null; } }
  function paint() {
    if (!root || !root.isConnected) { hide(); return; } const g = getSelection(); if (!g.rangeCount || g.isCollapsed) { hide(); return; } const h = hostOf(g.anchorNode), q = h && !h.closest('[inert]') ? picked(h) : null; if (!q || q.a === q.b) { hide(); return; }
    if (!bar) {
      bar = el(`<div class="bubble float one zl-fmt" role="toolbar" aria-label="글자 꾸밈">${barHtml()}</div>`); document.body.appendChild(bar);
      bar.addEventListener('pointerdown', ev => ev.preventDefault()); bar.addEventListener('click', ev => { const b = ev.target.closest('button[data-a]'); if (b) act(b.dataset.a, b); });   // 누르는 동안 고른 글이 풀리지 않게
    }
    const m = first(q), on = (a, v) => $(`[data-a="${a}"]`, bar).classList.toggle('on', !!v); on('bius', BIUS.some(x => m[x[0]])); on('hd', m.hd); on('font', m.f); on('link', m.link);
    $('.cA', bar).style.borderBottomColor = m.c ? colOut(m.c) : 'transparent'; $('.cH', bar).style.background = m.h ? (m.h === 'mark' ? '#F4D35E9E' : hlOut(m.h)) : 'transparent'; place();
  }
  // 고른 글의 위 가운데(모자라면 아래로) — 굴리는 칸 안이면 보이는 만큼만 침. 손가락은 아래에(글을 고르면 기기의 메뉴가 위에 뜸)
  function place() {
    const g = getSelection(); if (!bar || !g.rangeCount || g.isCollapsed) return; const h = hostOf(g.anchorNode); if (!h) return; const r = g.getRangeAt(0).getBoundingClientRect(); let T = 0, B = innerHeight; for (let x = h; x && x !== root; x = x.parentElement) if (x === h || /(auto|scroll|hidden)/.test(getComputedStyle(x).overflowY)) { const c = x.getBoundingClientRect(); T = Math.max(T, c.top - 2); B = Math.min(B, c.bottom + 2); }
    const top = Math.max(r.top, T), bot = Math.min(r.bottom, B), see = bot > top && (r.width || r.height); bar.style.visibility = see ? '' : 'hidden'; if (!see) return;
    const w = bar.offsetWidth, k = bar.offsetHeight, tc = matchMedia('(pointer:coarse)').matches; let y = tc ? bot + 26 : top - k - 8; if (tc ? y + k > innerHeight - 8 : y < 8) y = tc ? top - k - 12 : bot + 8;
    const D = ($('.dx', root) || root).getBoundingClientRect(), L = Math.max(8, D.left + 8), R = Math.min(innerWidth - 8, D.right - 8); bar.style.left = Math.round(clampN(r.left + r.width / 2 - w / 2, L, Math.max(L, R - w))) + 'px'; bar.style.top = Math.round(clampN(y, 8, innerHeight - k - 8)) + 'px';
  }
  function popover(btn, html, cls) {
    const was = pop && pop._a === btn.dataset.a; closePop(); if (was) return null; const p = el(`<div class="bpop fixed fl zl-pop${cls ? ' ' + cls : ''}">${html}</div>`), r = btn.getBoundingClientRect(); document.body.appendChild(p); const h = p.offsetHeight; let y = r.bottom + 8;
    if (y + h > innerHeight - 8) { if (r.top - 6 - h >= 8) y = r.top - 6 - h; else { p.style.maxHeight = Math.max(140, innerHeight - y - 8) + 'px'; p.style.overflowY = 'auto'; } } p.style.left = clampN(r.left, 8, Math.max(8, innerWidth - p.offsetWidth - 8)) + 'px'; p.style.top = y + 'px';
    const down = ev => { if (!p.contains(ev.target) && !(bar && bar.contains(ev.target))) closePop(); }, key = ev => { if (ev.key !== 'Escape' || ev.isComposing) return; ev.preventDefault(); ev.stopPropagation(); closePop(); };
    p.addEventListener('pointerdown', ev => ev.preventDefault()); document.addEventListener('pointerdown', down, true); document.addEventListener('keydown', key, true); p._off = () => { document.removeEventListener('pointerdown', down, true); document.removeEventListener('keydown', key, true); }; p._a = btn.dataset.a; pop = p; return p;
  }
  const pick = (p, s, fn) => { if (p) p.addEventListener('click', ev => { const b = ev.target.closest(s); if (b) { closePop(); fn(b); } }); };
  function act(a, btn) {
    const q = picked(); if (!q || q.a === q.b) return; const m = first(q);
    if (a === 'bius') pick(popover(btn, `<div class="mh">글자 모양 — 고른 글자만</div>${BIUS.map(([k, g, n, kb]) => `<button type="button" class="pi ${m[k] ? 'on' : ''}" data-mk="${k}" title="${n} (${kb})"><small class="sk">${g}</small>${n}</button>`).join('')}`), '.pi', b => style(b.dataset.mk));
    else if (a === 'hd') pick(popover(btn, `<div class="mh big">고른 글자만</div><div class="mh">제목 크기로</div>${[['', '본문'], ['1', '제목 1'], ['2', '제목 2'], ['3', '제목 3']].map(([k, n]) => `<button type="button" class="pi ${String(m.hd || '') === k ? 'on' : ''}" data-hd="${k}"><span class="${k ? 'r hd' + k : ''}">${n}</span></button>`).join('')}`), '.pi', b => style('hd', +b.dataset.hd || null));
    else if (a === 'font') pick(popover(btn, `<div class="mh">글꼴</div>${FONTS.map(([k, n]) => `<button type="button" class="pi ${(m.f || '') === k ? 'on' : ''}" data-f="${k}"${k ? ` style="font-family:var(--font-${k})"` : ''}>${n}</button>`).join('')}`, 'fontp'), '.pi', b => style('f', b.dataset.f || null));
    else if (a === 'sz+' || a === 'sz-') { closePop(); style('sz', r => clampN((r.sz || 0) + (a === 'sz+' ? 1 : -1), SZ[0], SZ[1]) || null); }
    else if (a === 'color' || a === 'hl') {
      const k = a === 'color' ? 'c' : 'h', own = m[k] && m[k] !== 'mark' && !TOK.has(m[k]) ? m[k] : '';
      const p = popover(btn, `<div class="mh">${k === 'c' ? '글자색' : '형광'}</div><div class="swrow">${(k === 'c' ? COLORS : HILITES).map(([v, n]) => `<button type="button" class="swb ${m[k] === v ? 'on' : ''}" data-v="${v}" title="${n}" aria-label="${n}" style="--c:var(--${v})"></button>`).join('')}${own ? `<button type="button" class="swb on" data-v="${esc(own)}" title="지금 색" aria-label="지금 색" style="--c:${esc(own)}"></button>` : ''}<button type="button" class="swb none" data-v="" title="없음" aria-label="없음">×</button></div><button type="button" class="pi" data-more>다른 색…</button>`);
      pick(p, '.swb, [data-more]', b => { if (b.dataset.more != null) colour(k, btn); else style(k, b.dataset.v || null); });
    } else if (a === 'link') { closePop(); askLink(); } else if (a === 'clear') { closePop(); wipe(); }
  }
  // 색상 선택기 — 고르는 동안 글에 바로 비쳐 보이고(저장은 [적용]에서), 취소하면 그대로
  const hexOf = v => { const m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:[\s,/]+([\d.]+)(%?))?\s*\)$/.exec(v || ''), x = n => Math.round(n).toString(16).padStart(2, '0'); return m ? '#' + x(+m[1]) + x(+m[2]) + x(+m[3]) + (m[4] != null ? x((m[5] ? m[4] / 100 : +m[4]) * 255) : '') : /^#/.test(v || '') ? v : ''; };
  const hexVar = t => { const x = document.createElement('i'); x.style.color = `var(--${t})`; document.body.appendChild(x); const v = hexOf(getComputedStyle(x).color); x.remove(); return v; };
  // 선택기가 놓일 곳 — 비치는 글을 가리지 않게: 고른 글의 아래 · 오른쪽 · 왼쪽 · 위 가운데 들어가는 첫 자리
  function beside(r, h) {
    const g = getSelection().getRangeAt(0).getBoundingClientRect(), w = 300, b = Math.max(r.bottom, g.bottom) + 12, y = clampN(g.top - 60, 8, Math.max(8, innerHeight - h - 8)); if (b + h <= innerHeight - 8) return { x: r.left, y: b };
    if (g.right + 16 + w <= innerWidth - 8) return { x: g.right + 16, y }; if (g.left - 16 - w >= 8) return { x: g.left - 16 - w, y }; const t = Math.min(r.top, g.top) - h - 12; return { x: r.left, y: t >= 8 ? t : b };
  }
  function colour(k, btn) {
    const q = picked(); if (!q || q.a === q.b) return; const at = beside(btn.getBoundingClientRect(), k === 'h' ? 400 : 370), m = first(q), back = again(q.h), html = q.h.innerHTML, val = v => (k === 'h' && v.length === 7 ? v + '59' : v), see = x => { const h = back(); if (h) h.innerHTML = x; return h; };
    Picker.open({ x: at.x, y: at.y, value: (TOK.has(m[k]) ? hexVar(m[k]) : hexOf(m[k])) || (k === 'c' ? '#3A5BA0' : '#F2D56B'), alpha: k === 'h', title: k === 'c' ? '글자색' : '형광',
      onPreview: v => { see(out(mark(q.R, q.a, q.b, k, val(v)))); }, onCancel: () => { const h = see(html); if (h) { caret(h, q.a, q.b); say(h); } }, onPick: v => { const h = see(html); if (h) { caret(h, q.a, q.b); style(k, val(v)); } } });
  }
  async function askLink(q) {
    q = q || picked(); if (!q || q.a === q.b) return; const m = first(q), back = again(q.h), v = await U.prompt('링크 주소', '주소 (https://…)', m.link || 'https://'), h = back(); if (!h) return; caret(h, q.a, q.b); if (v === null) return;
    const t = String(v).trim(); if (!t || /^https?:\/\/$/i.test(t)) { if (m.link) style('link', null); return; } const u = okUrl(t) || (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(t) ? '' : okUrl('https://' + t)); if (!u) { U.toast('주소를 알아보지 못했어요 — https:// 로 시작하는 주소를 넣어 주세요', 3400); return; } style('link', u);
  }
  async function linkMenu(a, h, ev) {   // 링크를 누르면 — 문서에서와 같은 메뉴(글을 고치는 자리라 바로 열리지 않음)
    const u = a.getAttribute('href'), back = again(h), r = document.createRange(); r.selectNodeContents(a); const q = read(h, [[r.startContainer, r.startOffset], [r.endContainer, r.endOffset]]), v = await U.menu([{ header: u }, { id: 'open', label: '새 탭에서 열기', icon: 'open' }, { id: 'edit', label: '주소 고치기', icon: 'edit' }, { id: 'rm', label: '링크 지우기', icon: 'x' }], ev.clientX, ev.clientY), n = back(); if (!v || !n) return;
    if (v === 'open') { if (okUrl(u)) window.open(okUrl(u), '_blank', 'noopener'); return; } caret(n, q.off[0], q.off[1]); if (v === 'rm') style('link', null); else askLink();
  }

  /* ---------- 글쇠 · 붙여넣기 ---------- */
  const bald = s => String(s).replace(/\s+/g, '');
  function key(ev) {
    const h = hostOf(ev.target); if (h && !ev.isComposing && /^(Arrow|Home|End|Page|Delete)/.test(ev.key)) bare(h); if (!h || !(ev.ctrlKey || ev.metaKey) || ev.altKey) return; const k = /^[a-z]$/i.test(ev.key) ? ev.key.toLowerCase() : /^Key[A-Z]$/.test(ev.code || '') ? ev.code[3].toLowerCase() : '', S = ev.shiftKey, eat = () => { ev.preventDefault(); ev.stopPropagation(); };   // 한글 자판이 켜져 있어도
    if (k === 'z' || (k === 'y' && !S)) { eat(); if (!ev.isComposing) step(h, k === 'y' || S ? 1 : -1); return; } const g = getSelection(), on = !g.isCollapsed;
    if (/^[biu]$/.test(k) && k && !S) { if (on) { eat(); style(k); } return; }   // 고른 글이 없으면 브라우저대로 — 이어서 쓰는 글이 굵게
    if (k === 'x' && S) { eat(); if (on) style('s'); } else if (k === 'e' && !S) { eat(); if (on) style('code'); } else if (k === 'k' && !S) { eat(); if (on) askLink(); } else if (k === 'h' && S) { eat(); if (on && last) style(last[0], last[1]); }
  }
  const br1 = c => !!c && !c.nextSibling && c.nodeType === 1 && (c.tagName === 'BR' || (c.tagName === 'DIV' && br1(c.firstChild))), tidy = h => { if (br1(h.firstChild)) h.textContent = ''; };   // 다 지운 칸 — 남은 빈 줄을 걷어 옅은 안내가 다시 보이게
  function wire(r) {
    root = r; hide(); let px = 0, py = 0; r.addEventListener('pointerdown', ev => { px = ev.clientX; py = ev.clientY; }, true);
    r.addEventListener('beforeinput', ev => { const h = hostOf(ev.target), t = ev.inputType || ''; if (!h) return; if (/^history(Undo|Redo)$/.test(t)) { ev.preventDefault(); step(h, t === 'historyUndo' ? -1 : 1); return; } if (ev.isComposing || t === 'insertCompositionText') { hx(h).t = Date.now(); return; } if ((t === 'deleteContentBackward' && back(h)) || (t === 'insertParagraph' && (enter(h) || signed(h, '\n')))) { ev.preventDefault(); return; } keep(h, /^delete(Content|Word|Soft|Hard)/.test(t) ? 'd' : t === 'insertText' ? 'i' : '', !getSelection().isCollapsed); });
    r.addEventListener('compositionstart', ev => { const h = hostOf(ev.target); if (h) keep(h, 'i', !getSelection().isCollapsed); });
    r.addEventListener('compositionend', ev => { const h = hostOf(ev.target); if (h) setTimeout(() => { if (h.isConnected) tidy(h); }, 0); });
    r.addEventListener('input', ev => { const h = hostOf(ev.target); if (!h || ev.isComposing || !ev.inputType) return; if (ev.inputType === 'insertText' && ev.data && ((ev.data === ' ' && heading(h)) || signed(h, ev.data) || swap(h, ev.data) || pair(h, ev.data))) return; if (ev.inputType === 'insertFromDrop') { const q = picked(h); if (q) { h.innerHTML = out(q.R); caret(h, q.a, q.b); } } else tidy(h); }, true);
    r.addEventListener('keydown', key);
    const take = ev => { const h = hostOf(ev.target), q = h && picked(h); if (!q || q.a === q.b) return; const R = cut(q.R, q.a, q.b); CLIP = { R, k: bald(text(R)) }; };   // 클립보드에는 브라우저가 넣던 그대로 — 이 책에 다시 붙일 때만 꾸밈째
    r.addEventListener('copy', take); r.addEventListener('cut', take);
    r.addEventListener('paste', ev => {
      const h = hostOf(ev.target), d = ev.clipboardData; if (!h || !d || [...(d.files || [])].length) return; const t = d.getData('text/plain'); ev.preventDefault(); ev.stopImmediatePropagation(); if (!t) return; if (CLIP && CLIP.k && CLIP.k === bald(t)) { insert(h, CLIP.R); return; }
      const q = picked(h); if (!q) return; const m = Object.assign({}, (cut(q.R, q.a - 1, q.a)[0] || {})); delete m.t; delete m.link; delete m.code; insert(h, lines(t, m));   // 남의 서식은 들이지 않음 — 커서가 있던 글의 꾸밈을 이어받음
    });
    r.addEventListener('click', ev => { const a = ev.target.closest && ev.target.closest('a.lk'), h = a && hostOf(a); if (!h) return; ev.preventDefault(); if (h.closest('.bk-zm') || ev.detail > 1 || Math.hypot(ev.clientX - px, ev.clientY - py) > 4) return; linkMenu(a, h, ev); });   // 끌어서 고른 것 · 두 번 누른 것은 글을 고르는 손길
    r.addEventListener('focusout', ev => { const h = hostOf(ev.target); if (!h || document.activeElement === h || (!$('font, span, b', h) && !h.textContent.includes(NIL))) return; const v = document.createElement('div'); v.innerHTML = out(read(h).R); if (v.innerHTML !== h.innerHTML) h.innerHTML = v.innerHTML; });   // 줄을 합칠 때 브라우저가 적어 넣는 셈한 글씨 따위 — 보이는 것이 저장된 것과 같게
  }
  /* ---------- 문서 편집기(문서 · 글 위젯 · 메모 · 책의 타래 …)에서도 — js/ed는 고치지 않고, 편집기가 듣기 전에 바깥에서 이어 줌. 코드 · 한 줄 칸은 빼고 ----------
     #H · #HH · #HHH는 ‘# ’꼴로 바꿔 주면 나머지는 편집기가 하던 대로 · --- 는 빈칸까지 친 셈으로 · ** ~~ __ ==는 화면의 글에 꾸밈을 입힌 뒤 편집기가 읽게(readRuns가 data-m을 읽음) */
  const say1 = (b, d) => b.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: d }));
  function rng(b, x, y) { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), r = document.createRange(); let n = 0, t, A = false; while ((t = w.nextNode())) { const l = t.nodeValue.length; if (!A && x <= n + l) { r.setStart(t, x - n); A = true; } if (A && y <= n + l) { r.setEnd(t, y - n); return r; } n += l; } return null; }
  let held = null;
  function pairEd(b, t) {
    const m = PAIR.exec(t); if (!m) return false; const n = m[2].length, s = m.index + m[1].length, z = t.length, k = PK[m[2]], c = rng(b, z - n, z), o = rng(b, s, s + n); if (!c || !o) return false; c.deleteContents(); rng(b, s, s + n).deleteContents(); const r = rng(b, s, z - 2 * n); if (!r) return false;
    const v = k === 'h' ? hue() : true, x = document.createElement('span'); x.className = 'r' + (k === 'h' ? '' : ' ' + k); x.dataset.m = JSON.stringify({ [k]: v }); if (k === 'h') x.style.background = hlOut(v); x.appendChild(r.extractContents()); r.insertNode(x); [...x.childNodes].forEach(q => { if (q.nodeType === 3 && !q.nodeValue) q.remove(); });
    const nx = held = document.createTextNode(NIL); x.after(nx); getSelection().collapse(nx, 1); say1(b, ''); return true;
  }
  document.addEventListener('input', ev => {
    if (ev.inputType !== 'insertText' || !ev.data || ev.isComposing) return; const g = getSelection(); let n = g.anchorNode, i = g.anchorOffset; if (!g.isCollapsed || !n || n.nodeType !== 3) return; const b = n.parentElement && n.parentElement.closest('.edoc:not(.one) .blk > .bt'); if (!b || b.parentElement.matches('.k-code, .t-hr')) return;
    if (held) { if (held === n && n.nodeValue.includes(NIL) && bareT(n.nodeValue)) { const k = bareT(n.nodeValue.slice(0, i)).length; n.nodeValue = bareT(n.nodeValue); g.collapse(n, i = Math.min(k, n.nodeValue.length)); held = null; } else if (!held.isConnected) held = null; }   // 꾸밈을 끊으려고 붙잡아 두던 글자(여기서 둔 것만 — 시각 링크 뒤의 것은 vtime.js의 것)는 글이 들어오는 대로 걷음
    if (!/^[ *~_=-]$/.test(ev.data)) return; const r = document.createRange(); r.selectNodeContents(b); r.setEnd(n, i); const t = r.toString();
    if (ev.data === ' ') { const m = /^#([Hhㅗ]{1,3})[ \u00a0]$/.exec(t); if (!m || n.nodeValue.slice(0, i) !== t) return; n.replaceData(1, m[1].length, '#'.repeat(m[1].length - 1)); g.collapse(n, i - 1); return; }
    if (ev.data === '-') { if (!/^(?:---|[―—]-)$/.test(t) || b.textContent !== t || n.nodeValue.slice(0, i) !== t) return; ev.stopImmediatePropagation(); n.insertData(i, ' '); g.collapse(n, i + 1); say1(b, ' '); return; }
    if (pairEd(b, t)) ev.stopImmediatePropagation();
  }, true);
  document.addEventListener('selectionchange', paint); document.addEventListener('scroll', ev => { if (bar && !(pop && pop.contains(ev.target))) { closePop(); place(); } }, true); addEventListener('resize', () => { if (bar) { closePop(); place(); } });
  return { FONTS, COLORS, HILITES, HD, SZ, clean, plain, styled, read, out, cut, text, caret, NIL, LOOKS, at: () => { const q = picked(); return q ? { h: q.h, a: q.a } : null; }, onTurn: f => { turn = f; }, take: h => { const q = read(h); return { html: out(q.R), text: text(q.R) }; }, wire, hide, get on() { return !!bar; }, get pop() { return !!pop; } };
})();
