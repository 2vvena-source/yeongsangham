/* ============================================================
   js/zine.js · 조각 엔진(v9.11) — 책의 쪽을 ‘조각’으로 짜는 편집. 작가 12/24 ‘아예 편집 프로그램처럼(편집 모드) · 항목 추가 · 서식 · 투명 스크롤 · 꾸밈 요소와 위젯 기능을 묶어 잡지나 스크랩북처럼 ·
     구분선은 벡터 · 이미지 크롭 · 체크리스트/퀘스트/키워드 보관함은 잡지에 어울리는 UI로 · 좀 더 자유롭게’ → v9.10 견본 쪽(lab/pyeonjip.js)의 문법을 진짜 책에. 12/25 ‘이어서 — 검수는 몰아서’(물음 넷은 ★안으로).
   쪽 = 조각을 위에서 아래로 쌓은 줄(반쪽 폭 둘은 나란히 — 혼자 선 반쪽 옆은 ‘남은 자리’: 편집에서 ＋ · 끌어다 놓기로 채움(v9.12)). 조각은 세 갈래:
     · 틀 조각 { id:'@top'…, t:'@', p } · 칸 { id:'f:<칸 id>', t:'f', f } — 책(book.js)이 그려 줌(H.part). 빼도 글은 남고 [＋ 넣기]에서 다시 넣음
     · 자유 조각 — kick h1 h2 lead p quote side / img note rule gap fill(v9.12 무늬 칸 · v9.13 ‘비움’의 테두리는 bd: 0으로 끔) / check quest tags table link (글은 걸러서 b.html · 그림은 im:{ b, w, h } + crop)
     · 붙인 스티커 — 조각마다 st:[{ id, s, x, y, z, r, o, c }] (도장 · 스티커 — sticker.js) · 조각 상자 기준 자리(0~1)
   이 파일은 그리기와 손질만 — 어디에 저장하는지는 주인(H = book.js의 ZH)이 안다: H.list(side, make) · H.snap() · H.changed(side, o) · H.undo() …
   저장소에서 온 글 · SVG는 그릴 때마다 걸러서 넣는다(clean — 함 링크를 아는 사람은 누구나 쓰므로 남이 넣은 태그가 실행되지 않게).
   ============================================================ */
const Zine = (() => {
  const { $, $$, el, esc } = U; const ic = k => Icons.ui(k, 'ic');
  const uid = () => 'z' + U.uid();
  let H = null, sel = null, selSide = 'L', selS = null, lastSide = 'L', many = null, mqAt = 0, pend = null;   // many = 여럿 고른 것 { side, ids }(v10) · pend = 브라우저가 붙여넣기를 막아 Ctrl+V를 기다리는 자리
  const NEXT = (list, v) => list[(list.indexOf(v) + 1) % list.length];
  const num = (v, d) => (Number.isFinite(+v) ? +v : d), clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const HEXC = /^#[0-9a-fA-F]{3,8}$/, colOf = c => (HEXC.test(c || '') ? c : '');
  const isFrame = b => !!b && (b.t === '@' || b.t === 'f');

  /* ---------- 글 걸러 내기 — 아는 꾸밈만 남김(fmt.js — 꾸밈 막대와 한 벌) ---------- */
  const HTMAX = 400000, clean = html => Fmt.clean(html), plain = Fmt.plain;   // HTMAX = 글 조각 하나의 끝(책 한 권의 한도가 먼저 옴)

  /* ---------- 구분선 — 기본 열둘(선은 CSS · 장식은 SVG — 길이가 달라져도 굵기가 그대로) ---------- */
  const RULES = [['line', '가는 선'], ['double', '두 줄'], ['dots', '점선'], ['dash', '끊은 선'], ['bar', '짧은 막대'], ['diamond', '마름모'], ['stars', '별 셋'], ['leaf', '잎사귀'], ['wave', '물결'], ['zig', '지그재그'], ['curl', '덩굴'], ['knot', '매듭']];
  const star = x => `<path d="M${x} 4Q${x} 11 ${x + 7} 11Q${x} 11 ${x} 18Q${x} 11 ${x - 7} 11Q${x} 11 ${x} 4z" fill="currentColor" stroke="none"/>`;
  const ORN = {
    diamond: '<path d="M24 4.5l6.5 6.5-6.5 6.5-6.5-6.5z"/><circle cx="6" cy="11" r="1.4" fill="currentColor" stroke="none"/><circle cx="42" cy="11" r="1.4" fill="currentColor" stroke="none"/>',
    stars: star(12) + star(36) + star(60),
    leaf: '<path d="M3 11h42"/><path d="M24 11c-3-6-9-7.5-12.5-6 1.5 4 6.5 7 12.5 6z" fill="currentColor" stroke="none"/><path d="M24 11c3 6 9 7.5 12.5 6-1.5-4-6.5-7-12.5-6z" fill="currentColor" stroke="none"/>',
    curl: '<path d="M1 11c7 0 8-7 13-7 5.5 0 5.5 7.5 0 7.5-2.6 0-3.4-2.6-1.6-3.8"/><path d="M47 11c-7 0-8-7-13-7-5.5 0-5.5 7.5 0 7.5 2.6 0 3.4-2.6 1.6-3.8"/><circle cx="24" cy="11" r="1.9" fill="currentColor" stroke="none"/>',
    knot: '<path d="M2 11c4.5-9 13.5-9 22 0s17.5 9 22 0c-4.5-9-13.5-9-22 0s-17.5 9-22 0z"/>'
  };
  const ruleHtml = k => { if (!RULES.some(r => r[0] === k)) k = 'line'; const ln = '<i class="ln"></i>'; if (!ORN[k]) return `<span class="zr k-${k}">${ln}</span>`; const sv = `<svg viewBox="0 0 ${k === 'stars' ? 72 : 48} 22" aria-hidden="true">${ORN[k]}</svg>`; return `<span class="zr k-${k}">${k === 'stars' ? sv : ln + sv + ln}</span>`; };

  /* ---------- 조각 그리기 ---------- */
  const FREEK = /^(lead|quote|side|text)$/;   // 틀의 칸 가운데 글을 쓰는 칸(v10.1부터 글 조각과 똑같이 꾸밈)
  const PH = { kick: '머리말 한 줄', h1: '큰 제목', h2: '작은 제목', lead: '리드 — 제목 아래에서 글 전체를 한두 문장으로', p: '본문', quote: '뽑은 문장' };
  const NAME = { kick: '머리말', h1: '큰 제목', h2: '작은 제목', lead: '리드', p: '본문', quote: '뽑은 문장', side: '곁글', img: '그림', note: '붙임쪽지', rule: '구분선', gap: '여백', fill: '무늬 칸', check: '할 일', quest: '의뢰 카드', tags: '꼬리표', table: '표', link: '링크 카드', th: '타래' };
  const CE = (ph, rich) => `contenteditable="${rich ? 'true' : 'plaintext-only'}" spellcheck="false"${ph ? ` data-ph="${esc(ph)}"` : ''}`;
  const lookOf = b => (/^[prf]$/.test(b.look || '') ? b.look : 'p');
  const FK = [['dots', '점'], ['hatch', '빗금'], ['lines', '줄'], ['grid', '모눈'], ['solid', '민무늬'], ['none', '비움']], FH = [['a', '옆에 맞춤'], ['s', '낮게'], ['m', '보통'], ['l', '높게']];   // v9.12 무늬 칸 — 반쪽 폭 옆의 남은 자리를 꾸미는 조각(‘비움’ = 스티커만 올려 두는 빈 칸)
  const fkOf = b => (FK.some(x => x[0] === b.k) ? b.k : 'dots'), fhOf = b => (/^[asml]$/.test(b.h || '') ? b.h : 'a');
  const bdOf = b => fkOf(b) === 'none' && b.bd !== 0;   // v9.13 ‘비움’ 칸의 테두리 — 기본은 켬 · 도구 줄 [테두리]로 끔(bd: 0). 편집과 평소 화면에 똑같이 보임(v9.12에서는 편집에서만 보이는 안내선이라 헷갈렸음 — 작가 12/26 ‘도장 비움 > 테두리는 off 가능하게’)
  const scOf = b => (/^[sml]$/.test(b.sc || '') ? b.sc : ''), SCN = { s: '낮게', m: '보통', l: '높게' }, SCH = { s: 150, m: 270, l: 430 }, scOk = (b, fi) => b.t === 'p' || (b.t === 'f' && !!fi && /^(text|side)$/.test(fi.k) && fi.cols !== 2);   // v9.17 투명 스크롤 — 긴 글을 정한 높이 안에서 굴림(막대 없이 끝만 흐리게). 작가 12/24 · 12/27 ‘투명 스크롤도 적용 가능하게’
  const cropCss = b => { const im = b.im || {}, c = b.crop || {}, x = clampN(num(c.x, 0), 0, .95), y = clampN(num(c.y, 0), 0, .95), w = clampN(num(c.w, 1), .05, 1 - x), h = clampN(num(c.h, 1), .05, 1 - y), nw = num(im.w, 3) || 3, nh = num(im.h, 2) || 2; return { ar: `${(w * nw).toFixed(1)} / ${(h * nh).toFixed(1)}`, img: `width:${(100 / w).toFixed(3)}%;left:${(-x / w * 100).toFixed(3)}%;top:${(-y / h * 100).toFixed(3)}%` }; };
  const arOf = b => { const n = +b.ar; return n >= .2 && n <= 6 ? +n.toFixed(3) : 0; };   // 그림 자리의 비율 — 그림을 넣으면 이 비율로 잘라 보임(원본은 그대로 · [자르기]로 다시)
  function fitCrop(b) { const r = arOf(b), im = b.im; if (!r || !im || !im.b) return; const w = num(im.w, 0), h = num(im.h, 0); if (!w || !h) return; const a = w / h; if (Math.abs(a - r) < .02) { delete b.crop; return; } if (a > r) { const k = r / a; b.crop = { x: +((1 - k) / 2).toFixed(4), y: 0, w: +k.toFixed(4), h: 1 }; } else { const k = a / r; b.crop = { x: 0, y: +((1 - k) * .3).toFixed(4), w: 1, h: +k.toFixed(4) }; } }   // 세로로 긴 사진은 얼굴이 있는 위쪽을 조금 더
  // 글을 비운 모양만(v10) — 이름표(작은 제목 · 표의 줄 이름 · 곁글 이름 · 할 일의 이름)는 모양으로 침
  function bare(b) {
    const t = b.t; delete b.bl; if (t === 'th') { b.bl = []; b.html = ''; delete b.g; } else if (t === 'kick') b.text = ''; else if (/^(h1|lead|p|quote|side|note)$/.test(t)) b.html = ''; else if (t === 'check' || t === 'tags') b.items = []; else if (t === 'table') b.rows = arr(b.rows).map(r => ({ k: r.k || '', v: '' })); else if (t === 'link') { b.title = b.url = b.note = ''; } else if (t === 'quest') { ['title', 'who', 'due', 'lv', 'reward', 'fail'].forEach(k => { b[k] = ''; }); b.state = 'ing'; }
    else if (t === 'img') { const im = b.im; if (im && !arOf(b)) { const c = b.crop || {}, w = num(im.w, 0) * num(c.w, 1), h = num(im.h, 0) * num(c.h, 1); b.ar = w && h ? +(w / h).toFixed(3) : 1.5; } delete b.im; delete b.crop; if (b.cap != null) b.cap = ''; } return b;
  }
  const filled = (b, slot) => (!b ? false : b.t === 'img' ? !!b.im : b.t === 'table' ? arr(b.rows).some(r => String(r.v || '').trim() || (!slot && String(r.k || '').trim())) : b.t === 'check' || b.t === 'tags' ? arr(b.items).some(x => String(x.t || '').trim()) : b.t === 'link' || b.t === 'quest' ? ['title', 'url', 'note', 'who', 'due', 'reward', 'fail'].some(k => String(b[k] || '').trim()) : b.t === 'kick' ? !!String(b.text || '').trim() : Array.isArray(b.bl) && b.bl.length ? Thread.has(b.bl) : !!plain(clean(b.html)).trim());   // 무엇이든 적혀 있나(slot = 자리로서 — 표는 값이 있어야)
  const hasHn = b => typeof b.hn === 'string' && /^(p|lead)$/.test(b.t);
  const sz = b => (/^[sml]$/.test(b.sz || '') ? b.sz : 'm'), al = b => (/^[lcr]$/.test(b.al || '') ? b.al : 'l');
  const arr = v => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : []);
  const QL = { top: '의뢰서', who: '의뢰인', due: '기한', lv: '난이도', reward: '보상', fail: '실패 시' };   // v9.14 의뢰 카드 안의 이름표 — 눌러서 바꿈(그 카드의 nm에 · 비우면 원래 이름). 책의 구역 제목과 같은 손길
  const qn = (b, k) => `<span data-zn="${k}" ${CE('')} tabindex="-1" title="이름 — 누르면 바로 고쳐요">${esc((b.nm && typeof b.nm[k] === 'string' && b.nm[k]) || QL[k])}</span>`;
  const blk = b => Array.isArray(b.bl) && b.bl.length;   // v11 블록으로 쓴 글(노션처럼 친 목록 · 구분선 …) — thread.js가 그림
  function inner(b, side, x) {   // x = 타래가 앞 조각에서 이어지는 번호(Thread.chain)
    const t = b.t;
    if (isFrame(b)) return H.part(b, side); if (t === 'th') return Thread.html(b, x);
    if (t === 'kick') return `<div class="zk" data-zf="text" ${CE(PH.kick)}>${esc(b.text || '')}</div>`;
    if (PH[t]) { const ph = b.sm === 's' ? '한 문장으로 말하면' : PH[t]; let h = `<div class="tx s-${sz(b)} a-${al(b)}" data-zrich ${CE(ph, true)}>${clean(b.html)}</div>`; if (blk(b)) h = Thread.slot(b.bl, `tx s-${sz(b)} a-${al(b)}`, ph); return (hasHn(b) ? `<h6 class="dx-cap"><span class="zcn" data-zf="hn" ${CE('제목 없음')} title="구역 제목 — 누르면 바로 고쳐요">${esc(b.hn)}</span></h6>` : '') + (t === 'p' && scOf(b) ? `<div class="zsc">${h}</div>` : h); }   // 두 단은 글 칸이, 굴리는 것은 바깥 칸이 · hn = 이름 있는 칸에 꾸민 글이 들어간 것(그 칸의 구역 제목을 그대로 달고 있음)
    if (t === 'side') return `<b class="lb" data-zf="lb" ${CE('곁글 이름')}>${esc(b.lb || '')}</b>${blk(b) ? Thread.slot(b.bl, `tx s-${sz(b)} a-${al(b)}`, '옆에 덧붙이는 말') : `<div class="tx s-${sz(b)} a-${al(b)}" data-zrich ${CE('옆에 덧붙이는 말', true)}>${clean(b.html)}</div>`}`;
    if (t === 'note') return `<div class="zn">${blk(b) ? Thread.slot(b.bl, `tx s-${sz(b)} a-${al(b)}`, '붙여 둘 한마디') : `<div class="tx s-${sz(b)} a-${al(b)}" data-zrich ${CE('붙여 둘 한마디', true)}>${clean(b.html)}</div>`}</div>`;
    if (t === 'img') {
      const cap = b.cap == null ? '' : `<figcaption data-zf="cap" ${CE('그림 설명')}>${esc(b.cap)}</figcaption>`, im = b.im;
      if (!im) return `<button type="button" class="bk-slot zb-slot" data-zpick title="그림 넣기 — 눌러서 고르기"${arOf(b) ? ` style="height:auto;aspect-ratio:${arOf(b)}"` : ''}>${ic('image')}<b>그림 넣기</b><span>눌러서 고르기 · 끌어 놓기</span></button>`;
      if (im.g) return `<figure><div class="zb-ph g" style="aspect-ratio:${arOf(b) || '3 / 2'}">${H.pic(im)}</div>${cap}</figure>`;
      const s = cropCss(b); return `<figure><div class="zb-ph" style="aspect-ratio:${s.ar}"><img data-b="${esc(im.b || '')}" alt="" draggable="false" decoding="async" style="${s.img}"></div>${cap}</figure>`;
    }
    if (t === 'rule') return b.s && typeof Sticker !== 'undefined' ? Sticker.ruleHtml(b) : ruleHtml(b.k);
    if (t === 'gap') return '';
    if (t === 'fill') return `<i class="zf"${colOf(b.c) ? ` style="color:${colOf(b.c)}"` : ''}></i>`;
    if (t === 'check') { const L = arr(b.items), n = L.length, k = L.filter(x => x.on).length; return `<div class="zc-h"><b data-zf="title" ${CE('할 일 이름')}>${esc(b.title || '')}</b><span class="zc-n">${n ? `${k} / ${n}` : ''}</span></div>${b.bar === 0 ? '' : `<i class="zc-bar"><u style="width:${n ? Math.round(k / n * 100) : 0}%"></u></i>`}<ol>${L.map((x, i) => `<li class="${x.on ? 'on' : ''}" data-zi="${i}"><button type="button" class="zc-box" data-zt role="checkbox" aria-checked="${x.on ? 'true' : 'false'}" aria-label="다 했어요">${ic('check')}</button><span class="t" data-zl="t" ${CE('할 일')}>${esc(x.t || '')}</span><button type="button" class="rm" data-zr title="줄 빼기" aria-label="줄 빼기">${ic('x')}</button></li>`).join('')}</ol><input class="zb-add" data-za maxlength="200" placeholder="할 일을 쓰고 Enter" aria-label="새 할 일">`; }
    if (t === 'quest') { const ST = { ing: '진행 중', done: '완료', hold: '미룸' }, s = ST[b.state] ? b.state : 'ing', F = (k, ph) => `<b data-zf="${k}" ${CE(ph)}>${esc(b[k] || '')}</b>`; return `<div class="zq-top">${qn(b, 'top')}<button type="button" class="zq-st s-${s}" data-zq title="누르면 바뀌어요">${ST[s]}</button></div><div class="zq-in"><div class="zq-t" data-zf="title" ${CE('의뢰 이름')}>${esc(b.title || '')}</div><div class="zq-meta"><div>${qn(b, 'who')}${F('who', '—')}</div><div>${qn(b, 'due')}${F('due', '—')}</div><div>${qn(b, 'lv')}${F('lv', '—')}</div></div><div class="zq-rf"><div class="r">${qn(b, 'reward')}${F('reward', '해내면 얻는 것')}</div><div class="f">${qn(b, 'fail')}${F('fail', '못 하면 잃는 것')}</div></div></div>`; }
    if (t === 'tags') return `<div class="zt-h" data-zf="title" ${CE('꼬리표 이름')}>${esc(b.title || '')}</div><div class="zt-l">${arr(b.items).map((x, i) => `<span class="zb-tag${x.on ? ' on' : ''}" data-zi="${i}" data-zt role="button" title="누르면 ‘쓴 것’으로 줄을 그어요">${esc(x.t || '')}<button type="button" class="rm" data-zr title="빼기" aria-label="빼기">${ic('x')}</button></span>`).join('')}<input class="zb-add" data-za maxlength="40" placeholder="쓰고 Enter" aria-label="새 꼬리표"></div>`;
    if (t === 'table') return `<div class="zt-h" data-zf="title" ${CE('표 이름')}>${esc(b.title || '')}</div>${arr(b.rows).map((r, i) => `<div class="tr" data-zi="${i}"><b data-zl="k" ${CE('이름')}>${esc(r.k || '')}</b><span data-zl="v" ${CE('값')}>${esc(r.v || '')}</span><button type="button" class="rm" data-zr title="줄 빼기" aria-label="줄 빼기">${ic('x')}</button></div>`).join('')}<input class="zb-add" data-za maxlength="240" placeholder="이름: 값 을 쓰고 Enter" aria-label="새 줄">`;
    if (t === 'link') { const u = String(b.url || '').trim(), ok = /^https?:\/\/[^\s<>"']+$/i.test(u); return `<span class="zk-i">${esc((String(b.title || '').trim() || '링').slice(0, 1))}</span><div><div class="zk-t" data-zf="title" ${CE('이름')}>${esc(b.title || '')}</div><div class="zk-u" data-zf="url" ${CE('https://…')}>${esc(b.url || '')}</div><div class="zk-n" data-zf="note" ${CE('한 줄 메모')}>${esc(b.note || '')}</div></div>${ok ? `<a class="go" href="${esc(u)}" target="_blank" rel="noopener noreferrer" title="새 창에서 열기" aria-label="열기">${ic('open')}</a>` : ''}`; }
    return null;
  }
  const stHtml = b => arr(b.st).map(s => { const d = typeof Sticker !== 'undefined' ? Sticker.get(s.s) : null; if (!d || !s.id) return ''; const c = colOf(s.c), o = clampN(num(s.o, 1), .1, 1); return `<span class="zs k-${esc(d.kind)}" data-zst="${esc(s.id)}" style="left:${(clampN(num(s.x, .5), -.2, 1.2) * 100).toFixed(2)}%;top:${(clampN(num(s.y, .5), -.2, 1.2) * 100).toFixed(2)}%;width:${Math.round(clampN(num(s.z, 64), 16, 420))}px;transform:translate(-50%,-50%) rotate(${Math.round(clampN(num(s.r, 0), -180, 180))}deg);${o < 1 ? `opacity:${o};` : ''}${c ? `color:${c};` : ''}">${Sticker.html(d, { c })}</span>`; }).join('');
  function cls(b) {
    const t = b.t, c = ['zb'];
    if (t === '@') c.push('zb-pt', 'p-' + String(b.p || '').replace(/[^a-z]/g, '')); else if (t === 'f') c.push('zb-f'); else c.push('zb-' + (NAME[t] ? t : 'x'));
    if (b.w === 'half') c.push('w-half'); if (b.sm === 's' || b.sm === 't') c.push('sm'); if (scOf(b) && (t === 'p' || t === 'f')) c.push('sc-' + scOf(b));
    if (t === 'p') { if (b.cols === 2) c.push('c2'); if (b.cap) c.push('cap'); }
    if (t === 'rule') { c.push('l-' + (/^[smf]$/.test(b.len || '') ? b.len : 'f'), 't-' + (/^(ink|acc|dim)$/.test(b.tone || '') ? b.tone : 'ink')); }
    if (t === 'gap') c.push('h-' + (/^[sml]$/.test(b.h || '') ? b.h : 'm'));
    if (t === 'fill') { c.push('f-' + fkOf(b), 'h-' + fhOf(b), 't-' + (/^(ink|acc|dim)$/.test(b.tone || '') ? b.tone : 'ink')); if (bdOf(b)) c.push('bd'); if (!arr(b.st).length) c.push('no-st'); }
    if (t === 'img') c.push('k-' + lookOf(b)); if (t === 'note') c.push('n-' + (/^[ygpb]$/.test(b.tone || '') ? b.tone : 'y'));
    if (b.tilt === 'l' || b.tilt === 'r') c.push('r-' + b.tilt); if (b.tape) c.push('tp');
    return c.join(' ');
  }
  function blockHtml(b, side, x) {
    if (!b || !b.id) return ''; const body = inner(b, side, x); if (body == null) return '';
    const st = b.t === 'rule' && colOf(b.c) ? ` style="color:${colOf(b.c)}${num(b.o, 1) < 1 ? `;opacity:${clampN(num(b.o, 1), .1, 1)}` : ''}"` : b.t === 'rule' && num(b.o, 1) < 1 ? ` style="opacity:${clampN(num(b.o, 1), .1, 1)}"` : '';
    return `<div class="${cls(b)}${x && x.thru ? ` thru-${x.thru}` : ''}" data-zid="${esc(b.id)}"${st}><button type="button" class="zb-grip" title="끌어서 옮기기" aria-label="옮기기">${ic('grip')}</button>${body}${stHtml(b)}<button type="button" class="zb-ins" title="이 아래에 넣기" aria-label="이 아래에 넣기">${ic('plus')}</button></div>`;
  }
  // v9.12 남은 자리 — 혼자 선 반쪽 옆의 빈 반쪽. 편집에서만 보이는 자리 표시(자료가 아님): ＋로 채우거나 조각을 끌어다 놓으면 그 조각이 반쪽이 되어 나란히 선다
  const restHtml = id => `<div class="zb-rest" data-zrest="${esc(id)}"><button type="button" class="zb-restadd" title="남은 자리 채우기" aria-label="남은 자리 채우기">${ic('plus')}</button></div>`;
  const flow = (list, side, o) => {
    const out = [], at = Thread.chain(list); let lone = null;   // at = 그림이 끼어 나뉜 타래의 이음(v11)   // lone = 지금 줄에 혼자 선 반쪽(다음 반쪽이 오면 짝이 됨 — CSS의 줄 바꿈과 같은 셈)
    (list || []).forEach(b => { const h = blockHtml(b, side, at.get(b && b.id)); if (!h) return; const half = b.w === 'half'; if (!half && lone) { out.push(restHtml(lone)); lone = null; } out.push(h); if (half) lone = lone ? null : b.id; });
    if (lone) out.push(restHtml(lone));
    return `<div class="zb-flow${o && o.df ? ' df' : ''}" data-zs="${side}"><div class="zb-top"><button type="button" class="zb-ins" title="맨 위에 넣기" aria-label="맨 위에 넣기">${ic('plus')}</button></div>${out.join('')}</div>`;
  };
  // 찾기 · 표지 줄에 쓸 글 / 조각이 쓰는 그림(blob) — 책이 본문을 저장할 때 맞춰 둠
  const text = list => arr(list).map(b => [b.text, hasHn(b) ? b.hn : '', plain(b.html), b.lb, b.title, b.cap, b.note, b.who, b.due, b.reward, b.fail].concat(arr(b.items).map(x => x.t), arr(b.rows).map(r => `${r.k || ''} ${r.v || ''}`)).filter(Boolean).join(' ')).filter(Boolean).join('\n');
  const pics = list => arr(list).filter(b => b.t === 'img' && b.im && (b.im.b || b.im.sw)).map(b => b.im);

  /* ---------- 찾기 · 고르기 ---------- */
  const pgOf = side => H.pg(side), sideOf = pg => H.side(pg);   // v11 적어 둠 · 목록의 오른쪽에 펴진 것도 그 표제의 왼쪽 쪽(첫 쪽)이라 — 어느 칸에 있는지는 책이 앎
  const blockEl = (side, id) => { const p = pgOf(side); return p ? $$('.zb', p).find(e => e.dataset.zid === id) || null : null; };
  const find = (side, id) => { const L = H.list(side, false) || [], i = L.findIndex(b => b && b.id === id); return i < 0 ? null : { L, i, b: L[i] }; };
  function edit(side, id, fn, o) { H.snap(); const L = H.list(side, true); if (!L) return false; const i = id == null ? -1 : L.findIndex(b => b && b.id === id); if (id != null && i < 0) return false; fn(L, i, L[i]); H.changed(side, o); return true; }
  function clearSel(keep) { $$('.zb-tools, .zs-tools, .zb-mbar', H && H.root ? H.root : document).forEach(x => x.remove()); if (H && H.root) $$('.zb.sel, .zs.sel', H.root).forEach(x => x.classList.remove('sel', 'mn')); if (!keep) { sel = null; selS = null; many = null; } }
  function clear() { if (H && H.root) clearSel(); else { sel = null; selS = null; many = null; } pend = null; Fmt.hide(); }
  function select(side, id) {
    clearSel(); if (!H.on()) return; const f = find(side, id), e = blockEl(side, id); if (!f || !e) return; sel = id; selSide = lastSide = side; const b = f.b; e.classList.add('sel');
    const B = (a, label, icon, on, title) => `<button type="button" data-zo="${a}" class="${on ? 'on' : ''}" title="${esc(title || label)}">${icon ? ic(icon) : ''}${label ? `<span>${esc(label)}</span>` : ''}</button>`, SC = x => B('sc', '투명 스크롤' + (scOf(x) ? ' ' + SCN[scOf(x)] : ''), '', !!scOf(x), '투명 스크롤 — 긴 글을 이 높이 안에서 굴려요(막대 없이). 누를 때마다 높이가 바뀌고 마지막은 끄기'), TXB = x => [B('sz', '글자 ' + { s: '작게', m: '보통', l: '크게' }[sz(x)], '', false, '글자 크기'), B('al', { l: '왼쪽', c: '가운데', r: '오른쪽' }[al(x)], 'alignL', false, '줄 맞춤')], out = [];
    if (isFrame(b)) { if (b.t === '@' && H.partIm(b, side)) out.push(B('toimg', '그림 조각으로', 'crop', false, '그림 조각으로 바꾸기 — 자르기 · 사진 틀 · 테이프 · 설명을 쓸 수 있게(지금 그림은 그대로 남아 있어요)')); if (b.t === 'f') { const fi = H.field(b, side); if (fi && FREEK.test(fi.k)) out.push(...TXB(b)); if (fi && fi.k === 'text') out.push(B('cols', '두 단', 'cols', fi.cols === 2), B('cap', '첫 글자 크게', '', !!b.cap)); if (scOk(b, fi)) out.push(SC(b)); if (out.length) out.push('<i></i>'); } out.push(B('half', '반쪽 폭', 'cols', b.w === 'half', '반쪽 폭 — 반쪽 둘은 나란히 서요')); if (b.id === '@top' && H.loose(side)) out.push(B('loose', '따로 떼기', 'ungroup', false, '얼굴 옆에 묶인 것(그림 · 한 줄 · 표)을 따로 떼어 하나씩 옮기고 뺄 수 있게')); if (!H.fixed(b, side)) out.push(`<button type="button" data-zo="drop" class="dz" title="이 쪽에서 빼기 — 적어 둔 글은 남아 있고, [＋ 넣기]에서 다시 넣어요">${ic('x')}<span>이 쪽에서 빼기</span></button>`); }
    else {
      const t = b.t, txt = (!!PH[t] && t !== 'kick') || t === 'side' || t === 'note';
      if (t === 'th') out.push(B('lk', Thread.lkName(Thread.lkOf(b)), 'pal', false, '타래의 모양 — 막메모 · 쪽지 · 번호 · 타래 · 그냥 글'));
      if (txt) out.push(...TXB(b));
      if (t === 'p') out.push(B('cols', '두 단', 'cols', b.cols === 2), B('cap', '첫 글자 크게', '', !!b.cap), SC(b));
      if (t === 'img' && b.im && b.im.b) out.push(B('crop', '자르기', 'crop'));
      if (t === 'img') out.push(B('pick', b.im ? '바꾸기' : '그림 고르기', 'image', false, '그림 고르기'), B('look', { p: '반듯하게', r: '둥글게', f: '사진 틀' }[lookOf(b)], '', false, '그림 모양'), B('capt', '설명', '', b.cap != null));
      if (t === 'note') out.push(B('tone', { y: '노랑', g: '풀빛', p: '분홍', b: '하늘' }[/^[ygpb]$/.test(b.tone || '') ? b.tone : 'y'], 'pal', false, '쪽지 색'));
      if (t === 'img' || t === 'note') out.push(B('tape', '테이프', '', !!b.tape), B('tilt', { '': '바로', l: '왼쪽으로', r: '오른쪽으로' }[b.tilt === 'l' || b.tilt === 'r' ? b.tilt : ''], '', !!b.tilt, '기울이기'));
      if (t === 'rule') out.push(B('rule', '모양 · 길이 · 색', 'pal'));
      if (t === 'gap') out.push(B('gh', { s: '좁게', m: '보통', l: '넓게' }[/^[sml]$/.test(b.h || '') ? b.h : 'm'], '', false, '여백 높이'));
      if (t === 'fill') { const none = fkOf(b) === 'none', bd = bdOf(b);   // ‘비움’은 [테두리]가 켜졌을 때만 색 단추(그 색 = 테두리 색) — 꺼져 있으면 색이 쓰일 데가 없음
        out.push(B('fk', (FK.find(x => x[0] === fkOf(b)) || FK[0])[1], 'pal', false, '무늬')); if (!none || bd) out.push(B('ftone', colOf(b.c) ? '고른 색' : { ink: '먹색', acc: '포인트', dim: '옅게' }[/^(ink|acc|dim)$/.test(b.tone || '') ? b.tone : 'ink'], '', false, (none ? '테두리 색' : '색') + ' — 먹색 · 포인트 · 옅게'), B('fcol', '', 'pick', false, '색 직접 고르기(투명도까지)'));
        out.push(B('fh', (FH.find(x => x[0] === fhOf(b)) || FH[0])[1], '', false, '높이')); if (none) out.push(B('fbd', '테두리', '', bd, bd ? '테두리 — 누르면 꺼요' : '테두리 — 누르면 켜요')); }
      if (t === 'check') out.push(B('bar', '진행 막대', '', b.bar !== 0));
      if (out.length) out.push('<i></i>');
      out.push(B('half', '반쪽 폭', 'cols', b.w === 'half', '반쪽 폭 — 반쪽 둘은 나란히 서요'), B('dup', '', 'copy', false, '하나 더'), `<button type="button" data-zo="del" class="dz" title="지우기 (Delete)" aria-label="지우기">${ic('trash')}</button>`);
    }
    const bar = el(`<div class="zb-tools" role="toolbar" aria-label="${esc(isFrame(b) ? H.label(b, side) : NAME[b.t] || '조각')}">${out.join('')}</div>`); e.appendChild(bar);
    const pg = e.closest('.dx-pg'), pr = pg.getBoundingClientRect(), br = bar.getBoundingClientRect(); if (br.left < pr.left + 6) bar.classList.add('al');
    const lack = pr.top + 4 - br.top; if (lack > 0) { if (lack <= 90 && pg.scrollTop >= lack) pg.scrollTop -= lack; else { bar.style.top = (pr.top - e.getBoundingClientRect().top + 8) + 'px'; bar.classList.add('in'); } }
  }
  function act(side, id, a, btn) {
    const f = find(side, id); if (!f) return; const b0 = f.b;
    if (a === 'fcol') { if (b0.t !== 'fill') return; const rc = (btn && btn.isConnected ? btn : blockEl(side, id)).getBoundingClientRect(); Picker.open({ x: rc.left, y: rc.bottom + 6, value: colOf(b0.c) || '#3A5BA0', title: fkOf(b0) === 'none' ? '테두리 색' : '무늬 색', onPick: hex => { if (H && H.on()) edit(side, id, (L, i, b) => { b.c = hex; }); } }); return; }   // 사이트의 색상 선택기 — 투명도 포함(#rrggbbaa)
    if (a === 'lk') { if (b0.t !== 'th') return; const rc = (btn && btn.isConnected ? btn : blockEl(side, id)).getBoundingClientRect(); U.menu([{ header: '타래의 모양' }, ...Thread.LK.map(([k, n]) => ({ id: 'lk:' + k, label: n, ihtml: Thread.lkIc(k), on: k === Thread.lkOf(b0) }))], rc.left, rc.bottom + 4).then(v => { if (v && H && H.live) look(side, id, v.slice(3)); }); return; }
    if (a === 'loose') return H.unface(); if (a === 'crop') return crop(side, id); if (a === 'pick') return pickImage(side, id); if (a === 'rule') return ruleDialog(side, id);
    if (a === 'toimg') {   // 틀의 그림(도판 · 배너)을 그림 조각으로 — 틀의 그림은 자르기가 없음. 같은 그림의 조각을 그 자리에 놓고 틀 조각은 이 쪽에서 뺌(그림은 남음)
      if (b0.t !== '@') return null; const im = H.partIm(b0, side); if (!im) return null; const nb = { id: uid(), t: 'img', im: JSON.parse(JSON.stringify(im)), cap: '', look: 'p' };
      H.snap(); const L = H.list(side, true), i = L ? L.findIndex(x => x.id === id) : -1; if (i < 0) return null; H.drop(side, id); const L2 = H.list(side, true); L2.splice(Math.min(i, L2.length), 0, nb); sel = nb.id; selSide = side; H.changed(side);
      U.toast('그림 조각으로 바꿨어요 — 자르기 · 사진 틀 · 테이프를 써 보세요(처음 그림은 남아 있어요)', 5600, { label: '되돌리기', fn: () => H.undo() }); return nb.id; }
    if (a === 'drop') { if (!isFrame(b0) || H.fixed(b0, side)) return; H.snap(); H.drop(side, id); sel = null; H.changed(side); U.toast(`‘${H.label(b0, side)}’${eulOf(H.label(b0, side))} 이 쪽에서 뺐어요 — 적어 둔 글은 남아 있어요`, 4200, { label: '되돌리기', fn: () => H.undo() }); return; }
    if (a === 'sc') {   // v9.17.1 투명 스크롤 — 처음 누를 때 지금 글이 정말 굴러가는 높이부터(짧은 글은 낮게부터). 아직 다 들어오는 높이면 눌러도 달라 보이지 않으니 한 줄 알림
      const e = blockEl(side, id), x = e && ($('.zsc', e) || $('[data-v], .tx', e)), h = x ? x.scrollHeight : 0, n = NEXT(h > SCH.m ? ['', 'm', 'l', 's'] : ['', 's', 'm', 'l'], scOf(b0));
      edit(side, id, (L, i, b) => { if (n) b.sc = n; else delete b.sc; }); if (n && h <= SCH[n] + 2) U.toast('지금 글은 이 높이 안에 다 들어와요 — 더 길어지면 이 높이에서 굴러가요', 3600); return; }
    edit(side, id, (L, i, b) => {
      if (a === 'half') { if (b.w === 'half') delete b.w; else b.w = 'half'; return; }
      if (b.t === 'f' && a === 'cols') { const fi = H.field(b, side), n = fi.cols === 2 ? 1 : 2; if (n === fi.cols0) delete b.cols; else b.cols = n; if (n === 2) delete b.sc; return; }   // 틀에서 두 단이던 칸은 한 단으로도
      if (isFrame(b) && !(b.t === 'f' && /^(sz|al|cap)$/.test(a))) return;
      if (a === 'sz') b.sz = NEXT(['m', 'l', 's'], sz(b)); else if (a === 'al') b.al = NEXT(['l', 'c', 'r'], al(b));
      else if (a === 'cols') { if (b.cols === 2) delete b.cols; else b.cols = 2; } else if (a === 'cap') { if (b.cap) delete b.cap; else b.cap = 1; }
      else if (a === 'look') b.look = NEXT(['p', 'r', 'f'], lookOf(b)); else if (a === 'tone') b.tone = NEXT(['y', 'g', 'p', 'b'], /^[ygpb]$/.test(b.tone || '') ? b.tone : 'y');
      else if (a === 'tape') { if (b.tape) delete b.tape; else b.tape = 1; } else if (a === 'tilt') { const n = NEXT(['', 'l', 'r'], b.tilt === 'l' || b.tilt === 'r' ? b.tilt : ''); if (n) b.tilt = n; else delete b.tilt; }
      else if (a === 'capt') { if (b.cap == null) b.cap = ''; else delete b.cap; } else if (a === 'gh') b.h = NEXT(['m', 'l', 's'], /^[sml]$/.test(b.h || '') ? b.h : 'm'); else if (a === 'fk') b.k = NEXT(FK.map(x => x[0]), fkOf(b)); else if (a === 'fh') b.h = NEXT(FH.map(x => x[0]), fhOf(b)); else if (a === 'ftone') { b.tone = colOf(b.c) ? 'ink' : NEXT(['ink', 'acc', 'dim'], /^(ink|acc|dim)$/.test(b.tone || '') ? b.tone : 'ink'); delete b.c; } else if (a === 'fbd') { if (b.bd === 0) delete b.bd; else b.bd = 0; } else if (a === 'bar') { if (b.bar === 0) delete b.bar; else b.bar = 0; }
      else if (a === 'dup') { const c = JSON.parse(JSON.stringify(b)); c.id = uid(); arr(c.st).forEach(s => { s.id = uid(); }); L.splice(i + 1, 0, c); sel = c.id; }
      else if (a === 'del') { L.splice(i, 1); sel = null; U.toast(`${NAME[b.t] || '조각'}${eulOf(NAME[b.t] || '조각')} 지웠어요`, 3600, { label: '되돌리기', fn: () => H.undo() }); }
    });
  }

  /* ---------- 붙인 스티커(도장 · 스티커) — 조각에 붙어 다님 ---------- */
  const stFind = (side, bid, sid) => { const f = find(side, bid), s = f ? arr(f.b.st).find(x => x.id === sid) : null; return s ? { f, s } : null; };
  function selectSt(side, bid, sid) {
    clearSel(); if (!H.on()) return; const r = stFind(side, bid, sid), be = blockEl(side, bid), e = be ? $$('.zs', be).find(x => x.dataset.zst === sid) : null; if (!r || !e) return; selS = { side, bid, sid }; lastSide = side; e.classList.add('sel');
    const s = r.s, d = Sticker.get(s.s), mine = d && !String(d.id).startsWith('b:');
    const bar = el(`<div class="zs-tools" role="toolbar" aria-label="스티커"><button type="button" data-zso="minus" title="작게" aria-label="작게"><b>−</b></button><button type="button" data-zso="plus" title="크게" aria-label="크게"><b>＋</b></button><i></i><button type="button" data-zso="rl" title="왼쪽으로 돌리기">${ic('rotL')}</button><button type="button" data-zso="rr" title="오른쪽으로 돌리기">${ic('rotR')}</button><i></i><button type="button" data-zso="op" title="투명도"><span>${Math.round(clampN(num(s.o, 1), .1, 1) * 100)}%</span></button><button type="button" data-zso="col" title="색">${ic('pal')}<span>색</span></button><button type="button" data-zso="make" title="${mine ? '스티커 제작에서 고치기 — 쓰는 곳 모두에 반영돼요' : '베껴서 고치기 — 내 스티커가 돼요'}">${ic('edit')}<span>고치기</span></button><button type="button" data-zso="del" class="dz" title="떼기 (Delete)" aria-label="떼기">${ic('trash')}</button></div>`);
    be.appendChild(bar); const er = e.getBoundingClientRect(), br0 = be.getBoundingClientRect(), pr = be.closest('.dx-pg').getBoundingClientRect();
    bar.style.left = clampN(er.left + er.width / 2 - br0.left - bar.offsetWidth / 2, pr.left - br0.left + 2, pr.right - br0.left - bar.offsetWidth - 2) + 'px'; bar.style.top = (er.top - br0.top - 40 < pr.top - br0.top ? er.bottom - br0.top + 8 : er.top - br0.top - 40) + 'px';
  }
  function stEdit(fn, o) { const S0 = selS; if (!S0) return; H.snap(); const L = H.list(S0.side, true), b = L && L.find(x => x.id === S0.bid), i = b ? arr(b.st).findIndex(x => x.id === S0.sid) : -1; if (i < 0) return; fn(b.st[i], b, i); H.changed(S0.side, o); }
  async function stAct(a, btn) {
    const S0 = selS; if (!S0) return; const r = stFind(S0.side, S0.bid, S0.sid); if (!r) return;
    if (a === 'minus' || a === 'plus') return stEdit(s => { s.z = Math.round(clampN(num(s.z, 64) * (a === 'plus' ? 1.2 : 1 / 1.2), 16, 420)); });
    if (a === 'rl' || a === 'rr') return stEdit(s => { s.r = clampN(num(s.r, 0) + (a === 'rr' ? 8 : -8), -180, 180); });
    if (a === 'op') return stEdit(s => { const o = NEXT([1, .8, .6, .4, .25], [1, .8, .6, .4, .25].find(v => Math.abs(v - num(s.o, 1)) < .05) || 1); if (o === 1) delete s.o; else s.o = o; });
    if (a === 'del') return stEdit((s, b, i) => { b.st.splice(i, 1); if (!b.st.length) delete b.st; selS = null; });
    if (a === 'col') { const rc = btn.getBoundingClientRect(), pick = await U.menu([{ header: '스티커 색 — ‘따라가는 색’으로 그린 곳이 바뀌어요' }, { id: '', label: '원래대로', on: !r.s.c }, { id: '#2B2A26', label: '먹색' }, { id: '#B4523F', label: '도장 빨강' }, { id: '#3A5BA0', label: '남색' }, { id: '#3F7D58', label: '풀빛' }, { id: '#C7922E', label: '겨자' }, { id: '#8A867C', label: '옅게' }, 'sep', { id: '~', label: '직접 고르기…', icon: 'pick' }], rc.left, rc.bottom + 4); if (pick == null || !selS) return;
      if (pick === '~') { const was = r.s.c || ''; Picker.open({ x: rc.left, y: rc.bottom + 6, value: was || '#B4523F', alpha: false, title: '스티커 색', onPick: hex => { selS = S0; stEdit(s => { s.c = hex; }); } }); return; }
      return stEdit(s => { if (pick) s.c = pick; else delete s.c; }); }
    if (a === 'make') { const d = Sticker.get(r.s.s); if (!d) return; const nd = await Sticker.make(d, { c: r.s.c }); if (!nd || !H) return; selS = S0; stEdit(s => { s.s = nd.id; }); }
  }
  function dragSt(ev, e) {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return; const be = e.closest('.zb'), side = e.closest('.zb-flow').dataset.zs, bid = be.dataset.zid, sid = e.dataset.zst; ev.preventDefault();
    const x0 = ev.clientX, y0 = ev.clientY, r0 = e.getBoundingClientRect(), cx0 = r0.left + r0.width / 2, cy0 = r0.top + r0.height / 2; let moved = false;
    const move = v => { if (!moved && Math.hypot(v.clientX - x0, v.clientY - y0) < 4) return; if (!moved) { moved = true; clearSel(); e.classList.add('drag'); } const br = be.getBoundingClientRect(); e.style.left = ((cx0 + v.clientX - x0 - br.left) / br.width * 100) + '%'; e.style.top = ((cy0 + v.clientY - y0 - br.top) / Math.max(1, br.height) * 100) + '%'; };
    const up = v => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); e.classList.remove('drag');
      if (!moved) { selectSt(side, bid, sid); return; }
      const cx = cx0 + v.clientX - x0, cy = cy0 + v.clientY - y0; e.style.visibility = 'hidden'; const under = document.elementFromPoint(clampN(cx, 0, innerWidth - 1), clampN(cy, 0, innerHeight - 1)); e.style.visibility = '';
      const te = (under && under.closest && under.closest('.zb')) || be, tside = te.closest('.zb-flow').dataset.zs, tid = te.dataset.zid, tr = te.getBoundingClientRect();
      H.snap(); const A = H.list(side, true), a = A && A.find(x => x.id === bid), i = a ? arr(a.st).findIndex(x => x.id === sid) : -1; if (i < 0) { H.changed(side); return; }
      const s = a.st[i]; s.x = +clampN((cx - tr.left) / tr.width, -.15, 1.15).toFixed(4); s.y = +clampN((cy - tr.top) / Math.max(1, tr.height), -.15, 1.15).toFixed(4);
      if (tid !== bid || tside !== side) { const B = H.list(tside, true), t = B && B.find(x => x.id === tid); if (t) { a.st.splice(i, 1); if (!a.st.length) delete a.st; (t.st = arr(t.st)).push(s); } }
      selS = { side: tside, bid: tid, sid }; H.changed(null); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  // 서랍에서 고른 것을 붙임 — 구분선이면 조각으로, 도장 · 스티커면 고른 조각(없으면 그 쪽 첫 조각)에
  async function stick() {
    if (!H || !H.on()) return; const side = selS ? selS.side : sel ? selSide : lastSide, tid = selS ? selS.bid : sel;
    const r = await Sticker.pick({}); if (!r || !H || !H.on()) return;
    const L0 = H.list(side, false) || []; const target = (tid && L0.find(b => b.id === tid)) || L0[0]; if (!target) { U.toast('먼저 쪽을 하나 만들어 주세요'); return; }
    if (r.kind === 'rule') { const m = /^b:r-([a-z]+)$/.exec(r.id); edit(side, target.id, (L, i) => { const b = m ? { id: uid(), t: 'rule', k: m[1], len: 'f', tone: 'ink' } : { id: uid(), t: 'rule', s: r.id, fit: 'mid', len: 'f' }; L.splice(i + 1, 0, b); sel = b.id; selSide = side; }); return; }   // 기본 구분선은 선 그대로(k — 길이가 달라져도 굵기가 같음) · 내 것은 스티커로(s)
    let nid = null; edit(side, target.id, (L, i, b) => { nid = uid(); const s = { id: nid, s: r.id, x: b.t === 'quest' ? .87 : b.t === 'fill' ? .5 : .86, y: b.t === 'quest' ? .44 : b.t === 'fill' ? .5 : .12, z: r.kind === 'stamp' ? 96 : 60 };   /* 의뢰 카드는 오른쪽 위에 상태 단추가 있어 그 아래에 */ if (r.kind === 'stamp') { s.r = -8; s.c = '#B4523F'; } (b.st = arr(b.st)).push(s); });
    if (nid) { selS = { side, bid: target.id, sid: nid }; sel = null; after(); const be = blockEl(side, target.id), se = be ? $$('.zs', be).find(x => x.dataset.zst === nid) : null; if (se) se.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }

  // v9.12 남은 자리에 도장 · 스티커 — 스티커만 올려 두는 빈 칸(무늬 ‘비움’)을 반쪽 폭으로 놓고 그 한가운데에 붙임(구분선을 고르면 구분선 조각을 반쪽으로)
  async function stickRest(side, i) {
    const r = await Sticker.pick({}); if (!r || !H || !H.on()) return;
    edit(side, null, L => { let b; if (r.kind === 'rule') { const m = /^b:r-([a-z]+)$/.exec(r.id); b = m ? { id: uid(), t: 'rule', k: m[1], len: 'f', tone: 'ink' } : { id: uid(), t: 'rule', s: r.id, fit: 'mid', len: 'f' }; }
      else { const s = { id: uid(), s: r.id, x: .5, y: .5, z: r.kind === 'stamp' ? 84 : 72 }; if (r.kind === 'stamp') { s.r = -8; s.c = '#B4523F'; } b = { id: uid(), t: 'fill', k: 'none', h: 'm', st: [s] }; }   // 높이 ‘보통’ — 도장이 위아래 조각을 덮지 않게
      b.w = 'half'; L.splice(Math.min(i, L.length), 0, b); sel = b.id; selSide = lastSide = side; });
  }

  /* ---------- 끌어서 옮기기(자유 조각은 옆 쪽으로도 · 틀 조각은 제 쪽 안에서) ----------
     v9.12 놓일 자리 표시는 쪽의 짜임을 건드리지 않는다. 작가 12/25 ‘갖다 둘 때의 미리보기가 렉 걸린 것처럼 무수히 많이 이동’ — 전에는 표시 줄이 쪽 안에 한 줄을 다 차지하며 끼어들어
     나란한 반쪽 둘을 갈라놓았고, 조각이 움직이니 손 아래 조각이 바뀌어 줄이 다시 옮겨 가기를 되풀이했다. 이제 표시는 위에 겹쳐 그리는 것뿐 — 끄는 동안 조각은 모두 제자리.
       · 가로줄 = 줄과 줄 사이(그 줄 위 / 아래에) · 세로 막대 = 반쪽 옆(끄는 것이 반쪽일 때만 — 반쪽끼리 자리 바꾸기) · 남은 자리 칸 = 혼자 선 반쪽 옆(놓으면 반쪽이 되어 나란히) */
  function dropAt(fl, me, x, y, meHalf) {
    for (const s of $$(':scope > .zb-rest', fl)) { if (s.dataset.zrest === me.dataset.zid) continue; const r = s.getBoundingClientRect(); if (r.width && x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6) return { kind: 'rest', el: s, after: s.dataset.zrest }; }
    const fr = fl.getBoundingClientRect(), rows = [];
    $$(':scope > .zb', fl).forEach(k => { const r = k.getBoundingClientRect(), half = k.classList.contains('w-half') && r.width < fr.width * .75, last = rows[rows.length - 1];   // 좁은 화면에서는 반쪽도 온폭 — 그때는 줄 하나로 셈
      if (half && last && last.half && last.items.length < 2 && Math.abs(r.top - last.top) < 6) { last.items.push({ k, r }); last.bottom = Math.max(last.bottom, r.bottom); } else rows.push({ top: r.top, bottom: r.bottom, half, items: [{ k, r }] }); });
    if (!rows.length) return { kind: 'top', el: $(':scope > .zb-top', fl), before: null };   // 빈 쪽 — 줄 대신 ‘첫 조각’ 칸을 켬(줄을 끼우면 그 칸의 모양이 바뀌므로)
    const nextOf = k => { let n = k.nextElementSibling; while (n && !n.classList.contains('zb')) n = n.nextElementSibling; return n ? n.dataset.zid : null; };
    const line = j => (j < rows.length ? { kind: 'h', before: rows[j].items[0].k.dataset.zid, y: j ? (rows[j - 1].bottom + rows[j].top) / 2 : rows[0].top - 9 } : { kind: 'h', before: null, y: rows[rows.length - 1].bottom + 9 });
    if (meHalf) {
      const ri = rows.findIndex(R => y >= R.top - 9 && y <= R.bottom + 9), R = rows[ri];
      if (R && R.half) { const a = R.items[0], b = R.items[1], h = R.bottom - R.top;
        if (x < a.r.left + a.r.width / 2) return { kind: 'v', before: a.k.dataset.zid, x: a.r.left - 11, y: R.top, h };
        if (b && x < b.r.left + b.r.width / 2) return { kind: 'v', before: b.k.dataset.zid, x: (a.r.right + b.r.left) / 2, y: R.top, h };
        if (b) return line(ri + 1);   // 꽉 찬 줄의 오른쪽 끝 = 그 아래 줄로
        return { kind: 'v', before: nextOf(a.k), x: a.r.right + 11, y: R.top, h }; }
    }
    let j = 0; while (j < rows.length && y > (rows[j].top + rows[j].bottom) / 2) j++;   // 줄의 한가운데를 넘어야 그 아래로
    return line(j);
  }
  function dragBlock(ev, g) {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return; ev.preventDefault();
    const grp = many && (!g || (many.side === g.closest('.zb-flow').dataset.zs && many.ids.includes(g.closest('.zb').dataset.zid))) ? many : null, me = g ? g.closest('.zb') : blockEl(many.side, many.ids[0]); if (!me) return; const id = me.dataset.zid, from = me.closest('.zb-flow').dataset.zs, src = find(from, id); if (!src) return; const set = new Set(grp ? grp.ids : [id]), els = grp ? grp.ids.map(k => blockEl(from, k)).filter(Boolean) : [me], frame = src.L.some(b => b && set.has(b.id) && isFrame(b)), meHalf = !grp && src.b.w === 'half';   // 여럿을 골랐으면 그 가운데 하나만 끌어도 모두 함께(v10)
    const mark = el('<i class="zb-drop" aria-hidden="true"></i>'); let drop = null, moved = false, over = null, ghost = null; const y0 = ev.clientY, x0 = ev.clientX;
    const name = grp ? `${grp.ids.length}개` : isFrame(src.b) ? H.label(src.b, from) : NAME[src.b.t] || '조각';
    const none = () => { mark.remove(); if (over) { over.classList.remove('over'); over = null; } drop = null; };
    const move = e => {
      if (!moved && Math.hypot(e.clientX - x0, e.clientY - y0) < 5) return; if (!moved) { moved = true; clearSel(true); els.forEach(x => x.classList.add('drag')); document.body.classList.add('vb-dragging'); ghost = el(`<div class="zb-ghost">${ic('grip')}<span>${esc(name)}</span></div>`); document.body.appendChild(ghost); }   // 사이트의 끌기 문법 — 손을 따라오는 이름표 알약 + 포인트 색 표시(퀘스트 · 장면 묶음과 같게)
      ghost.style.transform = `translate(${Math.round(e.clientX + 12)}px,${Math.round(e.clientY - 14)}px)`;
      const pg = (document.elementFromPoint(e.clientX, e.clientY) || H.root).closest('.dx-pg'), fl = pg ? $('.zb-flow', pg) : null; if (!fl || (frame && fl.dataset.zs !== from)) { none(); return; }   // 쪽 밖 · 틀 조각을 옆 쪽으로 = 놓을 곳 없음(놓으면 제자리)
      const r0 = pg.getBoundingClientRect(); if (e.clientY > r0.bottom - 40) pg.scrollTop += 14; else if (e.clientY < r0.top + 40) pg.scrollTop -= 14;
      const d = dropAt(fl, me, e.clientX, e.clientY, meHalf), fr = fl.getBoundingClientRect();
      if (over && over !== d.el) { over.classList.remove('over'); over = null; }
      if (d.kind === 'rest' || d.kind === 'top') { mark.remove(); over = d.el; if (over) over.classList.add('over'); }
      else { if (mark.parentNode !== fl) fl.appendChild(mark); mark.className = 'zb-drop ' + d.kind;
        if (d.kind === 'h') { mark.style.cssText = `left:0;width:100%;top:${(Math.round(d.y - .75) - fr.top).toFixed(2)}px`; }
        else mark.style.cssText = `left:${clampN(Math.round(d.x - .75) - fr.left, -14, fr.width + 12.5).toFixed(2)}px;top:${(d.y - fr.top).toFixed(1)}px;height:${Math.max(18, d.h).toFixed(1)}px`; }
      drop = { side: fl.dataset.zs, before: d.before || null, after: d.kind === 'rest' ? d.after : null };
    };
    const esc0 = e => { if (e.key !== 'Escape' || !moved) return; e.preventDefault(); e.stopImmediatePropagation(); drop = null; up(1); };   // 끌다가 Esc = 제자리로(편집이 꺼지지 않게 — v10.2)
    const up = x => { removeEventListener('keydown', esc0, true); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); const to = x === 1 ? null : drop; none(); els.forEach(x => x.classList.remove('drag')); document.body.classList.remove('vb-dragging'); if (ghost) ghost.remove();
      if (grp) { if (!moved || !to) { after(); return; } moveMany(grp, to); return; }
      if (!moved) { select(from, id); return; } if (!to || to.before === id || to.after === id) { after(); return; }
      { const A0 = H.list(from, false) || [], i0 = A0.findIndex(b => b && b.id === id); if (i0 < 0) { after(); return; }   // 놓아도 그 자리면 아무 일도 하지 않음(되돌리기에 빈 걸음이 쌓이지 않게)
        if (to.side === from) { const W = A0.filter(b => b && b.id !== id); let j0 = to.after ? W.findIndex(b => b.id === to.after) + 1 : to.before ? W.findIndex(b => b.id === to.before) : W.length; if (j0 < 0 || (to.after && !j0)) j0 = W.length; if (j0 === i0 && !(to.after && !meHalf)) { sel = id; selSide = lastSide = from; selS = null; after(); return; } } }
      H.snap(); const A = H.list(from, true), i = A ? A.findIndex(b => b.id === id) : -1; if (i < 0) { H.changed(null); return; }
      const B = to.side === from ? A : H.list(to.side, true); if (!B) { H.changed(null); return; }
      const [b] = A.splice(i, 1); let j;
      if (to.after) { j = B.findIndex(x => x.id === to.after); j = j < 0 ? B.length : j + 1; b.w = 'half'; }   // 남은 자리에 놓음 — 반쪽이 되어 나란히
      else { j = to.before ? B.findIndex(x => x.id === to.before) : B.length; if (j < 0) j = B.length; }
      B.splice(j, 0, b); sel = id; selSide = lastSide = to.side; selS = null; H.changed(null); };
    addEventListener('keydown', esc0, true); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  /* ---------- 여럿을 한 번에(v10 설계 그림 04) — 작가 12/27 15:51 ‘편집모드를 들어가면 한번에 자리 옮기거나 삭제하는 등의 편의성’ ----------
     빈 곳에서 끌면 네모 안의 것이 모두 · Shift+누르기로 하나씩 더하거나 빼기 · Ctrl+A로 그 쪽 전부 → 고른 것 위의 띠(끌어서 옮기기 · 하나 더 · 반쪽 폭 · 지우기). 한 쪽 안에서 고르고, 옮기는 것은 옆 쪽으로도(틀의 칸이 끼어 있으면 제 쪽 안에서만). 되돌리기는 한 걸음. */
  function pickMany(side, ids) {
    ids = [...new Set(ids)].filter(k => find(side, k) && blockEl(side, k)); if (ids.length < 2) { if (ids[0]) select(side, ids[0]); else clearSel(); return; }
    clearSel(); if (!H.on()) return; const L = H.list(side, false) || []; ids.sort((a, z) => L.findIndex(b => b.id === a) - L.findIndex(b => b.id === z)); many = { side, ids }; lastSide = selSide = side; const E = ids.map(k => blockEl(side, k)); E.forEach(x => x.classList.add('sel', 'mn'));
    const fl = E[0].closest('.zb-flow'), pg = fl.closest('.dx-pg'), M = (a, icon, t, c) => `<button type="button" data-zm="${a}" class="${c || ''}">${ic(icon)}<span>${t}</span></button>`, half = ids.every(k => find(side, k).b.w === 'half'), bar = el(`<div class="zb-mbar" role="toolbar" aria-label="고른 것 ${ids.length}개"><b>${ids.length}개 고름</b>${M('move', 'grip', '끌어서 옮기기', 'mv')}${M('dup', 'copy', '하나 더')}${M('half', 'cols', '반쪽 폭', half ? 'on' : '')}${M('del', 'trash', '지우기', 'dz')}</div>`); fl.appendChild(bar);
    const fr = fl.getBoundingClientRect(), pr = pg.getBoundingClientRect(), top = Math.min(...E.map(x => x.getBoundingClientRect().top)), h = bar.offsetHeight; bar.style.top = (Math.max(pr.top + 8, Math.min(top - h - 12, pr.bottom - h - 8)) - fr.top) + 'px'; bar.style.left = clampN((fr.width - bar.offsetWidth) / 2, -20, fr.width) + 'px';
  }
  function manyAct(a) {
    const m = many; if (!m) return; const set = new Set(m.ids), n = m.ids.length;
    if (a === 'half') { const all = m.ids.every(k => find(m.side, k).b.w === 'half'); edit(m.side, null, L => L.forEach(b => { if (!set.has(b.id)) return; if (all) delete b.w; else b.w = 'half'; })); return; }
    if (a === 'dup') { const N = []; edit(m.side, null, L => { const C = L.filter(b => set.has(b.id) && !isFrame(b)).map(b => { const c = JSON.parse(JSON.stringify(b)); c.id = uid(); arr(c.st).forEach(s => { s.id = uid(); }); return c; }), i = L.reduce((k, b, j) => (set.has(b.id) ? j : k), 0); L.splice(i + 1, 0, ...C); N.push(...C.map(c => c.id)); }); if (N.length) pickMany(m.side, N); return; }
    if (a === 'del') { H.snap(); const L = H.list(m.side, true); let k = 0; m.ids.forEach(id => { const i = L.findIndex(b => b.id === id), b = L[i]; if (!b || H.fixed(b, m.side)) return; k++; if (isFrame(b)) H.drop(m.side, id); else L.splice(i, 1); }); many = null; sel = null; H.changed(m.side); U.toast(k ? `${k}개를 지웠어요${k < n ? ' — 이름 줄은 남겨 두었어요' : ''}` : '이름 줄은 지울 수 없어요', 5000, k ? { label: '되돌리기', fn: () => H.undo() } : undefined); }
  }
  function moveMany(m, to) {
    const A0 = H.list(m.side, false) || [], set = new Set(m.ids); let bf = to.after ? (A0[A0.findIndex(b => b.id === to.after) + 1] || {}).id || null : to.before; if (to.side === m.side && bf && set.has(bf)) { const i = A0.findIndex(b => b.id === bf); bf = (A0.slice(i).find(b => !set.has(b.id)) || {}).id || null; }
    if (to.side === m.side) { const R = A0.filter(b => !set.has(b.id)), j = bf ? R.findIndex(b => b.id === bf) : R.length, N = R.slice(0, j).concat(A0.filter(b => set.has(b.id)), R.slice(j)); if (N.every((b, i) => b === A0[i])) { many = m; after(); return; } }
    H.snap(); const A = H.list(m.side, true), mv = A.filter(b => set.has(b.id)), B = to.side === m.side ? A : H.list(to.side, true); if (!B) { H.changed(null); return; } for (let i = A.length - 1; i >= 0; i--) if (set.has(A[i].id)) A.splice(i, 1);
    const j = bf ? B.findIndex(b => b.id === bf) : endOf(B); B.splice(j < 0 ? B.length : j, 0, ...mv); many = { side: to.side, ids: m.ids }; lastSide = selSide = to.side; H.changed(null);
  }
  const endOf = L => { const i = L.findIndex(b => b.id === '@foot'); return i < 0 ? L.length : i; };   // 맨 아래 — 옛 오른쪽 쪽의 아래 줄(차례 · 별표)은 늘 끝에
  function marquee(ev) {   // 빈 곳에서 끌어 네모로
    const pg = ev.target.closest('.dx-pg'), fl = pg && $('.zb-flow', pg); if (!fl) return; const side = fl.dataset.zs, x0 = ev.clientX, y0 = ev.clientY + pg.scrollTop, had = ev.shiftKey && many && many.side === side ? many.ids.slice() : []; let box = null, ids = []; ev.preventDefault(); { const a = document.activeElement; if (a && a !== document.body && H.root.contains(a) && a.matches('input, textarea, [contenteditable]')) a.blur(); }
    const move = e => { if (!box) { if (Math.hypot(e.clientX - x0, e.clientY + pg.scrollTop - y0) < 5) return; clearSel(); box = el('<i class="zb-mq" aria-hidden="true"></i>'); document.body.appendChild(box); document.body.classList.add('vb-dragging'); }
      const r = pg.getBoundingClientRect(); if (e.clientY > r.bottom - 30) pg.scrollTop += 10; else if (e.clientY < r.top + 30) pg.scrollTop -= 10; const ya = y0 - pg.scrollTop, L = Math.max(r.left, Math.min(x0, e.clientX)), R = Math.min(r.right, Math.max(x0, e.clientX)), T = Math.max(r.top, Math.min(ya, e.clientY)), Bt = Math.min(r.bottom, Math.max(ya, e.clientY)); box.style.cssText = `left:${L}px;top:${T}px;width:${Math.max(0, R - L)}px;height:${Math.max(0, Bt - T)}px`; ids = [];
      $$(':scope > .zb', fl).forEach(k => { const q = k.getBoundingClientRect(), on = q.right > L && q.left < R && q.bottom > Math.min(ya, e.clientY) && q.top < Math.max(ya, e.clientY); k.classList.toggle('mq', on); if (on) ids.push(k.dataset.zid); }); };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); document.body.classList.remove('vb-dragging'); if (!box) return; box.remove(); mqAt = Date.now(); $$('.zb.mq', fl).forEach(k => k.classList.remove('mq')); pickMany(side, had.concat(ids)); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }

  /* ---------- 누른 자리에 넣기(v10 설계 그림 03) — 작가 12/27 15:51 ‘페이지 전체에 우클릭하면 마우스클릭 위치 인식해서 요소 추가할 수 있으면 좋겠고요’ ----------
     쪽 어디서나 우클릭(손가락은 길게) → 누른 자리에 파란 선 + 넣을 것 열다섯. 편집을 켜지 않아도 됨. 글을 긁어 둔 채면 브라우저의 메뉴(복사)가 그대로, 태그와 줄의 우클릭 메뉴(bview.js)가 먼저.
     백지에서는 아래의 빈 곳을 누르고 바로 써도 됨(write) — 글자가 들어오는 순간 글 조각이 되고, 안 쓰고 떠나면 흔적이 없음. */
  const CTX = [['th', '타래', '<path d="M3 4.4h13M3 15.6h9"/><path d="M3.4 10h.01M7 10h.01M10.6 10h.01" stroke-width="2.1"/><path d="M18 12.6v6M15 15.6h6"/>'], ['p', '글', '<path d="M3 5h18M3 10h18M3 15h11"/>'], ['h2', '제목', '<path d="M4 4h16M12 4v13" stroke-width="2.4"/>'], ['lead', '한 줄', '<path d="M3 7h18" stroke-width="2.6"/><path d="M3 13h10" stroke-width="2.6"/>'], ['quote', '뽑은 문장', '<path d="M5 11c0-3.4 1.4-5.4 3.8-6.4M12 11c0-3.4 1.4-5.4 3.8-6.4" stroke-width="1.9"/><circle cx="6.8" cy="12" r="2.1" fill="currentColor" stroke="none"/><circle cx="13.8" cy="12" r="2.1" fill="currentColor" stroke="none"/>'], ['side', '곁글', '<path d="M4 3v14" stroke-width="2.2"/><path d="M9 6h12M9 10h12M9 14h8"/>'],
    ['img', '그림', '<rect x="3" y="3" width="18" height="14" rx="1.8"/><path d="M4 15l5.4-5.4 4 3.8 3-2.8 4.6 4.4"/><circle cx="16" cy="7" r="1.4"/>'], ['note', '쪽지', '<path d="M4 3h16v10l-4 4H4z"/><path d="M20 13h-4v4"/>'], ['table', '표', '<path d="M3 4h18M3 10h18M3 16h18M9 4v12"/>'], ['check', '할 일', '<rect x="3" y="3" width="5" height="5" rx="1.2"/><rect x="3" y="12" width="5" height="5" rx="1.2"/><path d="M12 5.5h9M12 14.5h7"/>'], ['quest', '의뢰 카드', '<rect x="3" y="3" width="18" height="14" rx="1.4"/><path d="M3 7.4h18M7 11h6M7 14h9"/>'],
    ['rule', '구분선', '<path d="M2 10h6M16 10h6"/><path d="M12 6.6l3.4 3.4-3.4 3.4L8.6 10z"/>'], ['tags', '꼬리표', '<path d="M3 10l6-6h10v12H9z"/><circle cx="9" cy="10" r="1.2"/>'], ['link', '링크', '<path d="M10 12.5l4-4M8.5 14l-1.6 1.6a3 3 0 0 1-4.2-4.2L6 8.2M13.4 6.4L15 4.8A3 3 0 0 1 19.2 9l-3.2 3.2"/>'], ['fill', '무늬', '<path d="M4 4h16v12H4z" stroke-dasharray="1 3"/><circle cx="9" cy="10" r=".9"/><circle cx="15" cy="10" r=".9"/>'], ['~stk', '도장', '<circle cx="12" cy="10" r="7"/><circle cx="12" cy="10" r="4.6"/>']];
  const KINDS = () => ({ cols: 4, grid: CTX.map(([k, n, d]) => ({ id: 'in:' + k, label: n, ihtml: `<svg viewBox="0 0 24 20" aria-hidden="true">${d}</svg>` })) });
  // 타래의 모양 바꾸기 — 글은 그대로(그림이 끼어 나뉜 두 쪽은 함께). 글 조각이면 타래로: 빈 줄로 띄어 둔 데가 토막의 사이가 됨
  function look(side, id, k) {
    if (!Thread.LK.some(x => x[0] === k)) return; edit(side, id, (L, i, b) => { if (b.t === 'th') { L.forEach(x => { if (x.t === 'th' && (x === b || (b.g && x.g === b.g))) x.lk = k; }); Thread.off(r => L.some(x => x.t === 'th' && x.id === r.q.pid)); return; }
      const B = Thread.blocksOf(b), O = []; let gap = false; B.forEach(q => { if (q.type === 'p' && !Thread.txt(q).trim() && !(q.kids || []).length) { gap = true; return; } if (gap && O.length) q.kn = q.kn || Date.now(); gap = false; O.push(q); }); ['cols', 'cap', 'sc', 'sz', 'al', 'lb', 'hn', 'tone', 'tape', 'tilt'].forEach(q => delete b[q]); b.t = 'th'; b.lk = k; b.bl = O; b.html = Thread.flat(O); Thread.off(r => r.q.pid === b.id); }); }
  // 타래에 고른 것 — lk:모양 · fo:글꼴 · tm:t 이 타래의 시간 · tm:a 모든 타래의 시간(함의 설정 — 되돌리기는 알림에서). 나뉜 두 쪽은 함께
  function thAct(side, id, v) {
    if (v.startsWith('lk:')) { look(side, id, v.slice(3)); return; } const f = find(side, id); if (!f || f.b.t !== 'th') return; const set = fn => edit(side, id, (L, i, b) => { const M = L.filter(x => x.t === 'th' && (x === b || (b.g && x.g === b.g))); M.forEach(fn); Thread.off(r => M.some(x => x.id === r.q.pid)); });
    if (v.startsWith('fo:')) { const k = v.slice(3); if (k && !Thread.FT.some(x => x[0] === k)) return; set(x => { if (k) x.fo = k; else delete x.fo; }); return; } if (v === 'tm:t') { const on = Thread.tmOn(f.b), all = Thread.tmAll(); set(x => { if (all === !on) delete x.tm; else x.tm = on ? 0 : 1; }); return; }
    if (v === 'tm:a') { const was = Thread.tmAll(), put = on => { Store.saveSettings({ thTime: on ? null : 0 }); if (H && H.live) { H.redraw(); } }; if (f.b.tm != null) set(x => { delete x.tm; }); put(!was); U.toast(was ? '모든 타래에서 적은 시간을 숨겼어요' : '모든 타래에 적은 시간이 다시 보여요', 5000, { label: '되돌리기', fn: () => put(was) }); }
  }
  // 토막 사이의 ＋ · 타래에 붙여넣은 그림(i = 몇째 블록 앞) — 그림은 타래를 둘로 나누고 그 사이에. 아래로 이어 쓸 줄도 남김
  function insertAt(q, i, btn) { const r = btn.getBoundingClientRect(), pt = null, e = blockEl(q.side, q.pid), h = e && $$('.th-ed > .blk', e), sp = !h ? null : i > 0 && i < h.length ? { side: q.side, th: { id: q.pid, i } } : (L => { const j = L.findIndex(x => x.id === q.pid), nx = L[j + (i > 0 ? 1 : 0)]; return { side: q.side, before: nx ? nx.id : null }; })(H.list(q.side, false) || []); if (!sp) return; U.menu([{ header: '여기에 넣기' }, KINDS()], r.right + 6, r.top - 20).then(v => { if (v && H && H.live) putKind(sp, v.slice(3), pt); }); }
  async function filesAt(q, i, fs, bare1) {
    const f0 = find(q.side, q.pid); if (!f0) return; const B0 = Thread.blocksOf(f0.b), rm = bare1 && B0[i] ? B0[i].id : '', nx = B0[rm ? i + 1 : i] ? B0[rm ? i + 1 : i].id : '', N = []; for (const f of fs) { if (!/^image\//.test(f.type || '')) continue; const im = await H.keep(f); if (im) N.push({ id: uid(), t: 'img', im, cap: '', look: 'p' }); } if (!H || !H.live) return; if (!N.length) { U.toast('그림을 읽지 못했어요 — 다른 그림으로 해 보세요', 3200); return; }
    H.snap(); const L = H.list(q.side, true), j = L ? L.findIndex(x => x.id === q.pid) : -1; if (j < 0) { H.changed(q.side); return; } const b = L[j], B = Thread.blocksOf(b).filter(x => x.id !== rm); let x = nx ? B.findIndex(y => y.id === nx) : B.length; if (x < 0) x = B.length; b.bl = B; b.html = Thread.flat(B); Thread.off(r => r.q.pid === b.id); let k = Thread.splitAt(L, j, x, uid); L.splice(k, 0, ...N); k += N.length;
    let on = L[k]; if (!on || on.t !== 'th' || !b.g || on.g !== b.g) { if (x > 0) { b.g = b.g || b.id; on = Object.assign({ id: uid(), t: 'th', lk: b.lk, g: b.g, bl: [], html: '' }, b.fo ? { fo: b.fo } : {}, b.tm != null ? { tm: b.tm } : {}); L.splice(k, 0, on); } else on = b; } lastSide = q.side; H.changed(q.side); const e = blockEl(q.side, N[N.length - 1].id); if (e) land(q.side, N[N.length - 1].id); const z = blockEl(q.side, on.id); if (z) Thread.focus(z);
  }
  function spotAt(side, x, y) {   // 그 자리 = 줄과 줄 사이, 또는 혼자 선 반쪽 옆의 빈 반쪽
    const pg = pgOf(side), fl = pg && $('.zb-flow', pg); if (!fl) return { side, before: null }; const d = dropAt(fl, { dataset: {} }, x, y, false), fr = fl.getBoundingClientRect(), hs = $$(':scope > .zb', fl), L = H.list(side, false) || [];
    { const e = hs.find(k => { const r = k.getBoundingClientRect(); return k.classList.contains('zb-th') && y > r.top + 4 && y < r.bottom - 4 && x >= r.left - 30 && x <= r.right + 8; }), b = e && $('.th', e), g = b && !b.classList.contains('no') ? Thread.gapAt(b, y) : null; if (g && $$('.th-ed > .blk', b)[g.i] && g.i > 0) return { side, th: { id: e.dataset.zid, i: g.i }, y: g.y - fr.top, fl }; if (g) { const nx = L[L.findIndex(q => q.id === e.dataset.zid) + (g.i ? 1 : 0)]; return { side, before: nx ? nx.id : null, y: g.y - fr.top, fl }; } }   // v11
    { let lone = null; for (const k of hs) { const r = k.getBoundingClientRect(), half = k.classList.contains('w-half') && r.width < fr.width * .75; if (!half) { lone = null; continue; } if (lone) { lone = null; continue; } const nx = k.nextElementSibling, n = nx && nx.classList.contains('zb') && nx.classList.contains('w-half'); lone = n ? k : null; if (!n && y >= r.top - 4 && y <= r.bottom + 4 && x > r.right + 6) return { side, after: k.dataset.zid, half: 1, box: [r.right - fr.left + 22, r.top - fr.top, fr.right - r.right - 22, r.height], fl }; } }
    if (d.kind !== 'h') return { side, before: null, y: 4, fl }; const ft = L[L.length - 1]; if (d.before == null && ft && ft.id === '@foot') { const f = blockEl(side, '@foot'); return { side, before: '@foot', y: f ? f.getBoundingClientRect().top - fr.top - 4 : d.y - fr.top, fl }; } return { side, before: d.before, y: d.y - fr.top, fl };
  }
  function mark(sp) { if (!sp.fl) return null; const m = el(`<i class="zb-here${sp.half ? ' bx' : ''}" aria-hidden="true"></i>`); m.style.cssText = sp.half ? `left:${sp.box[0]}px;top:${sp.box[1]}px;width:${sp.box[2]}px;height:${sp.box[3]}px` : (t => `top:${(Math.round(t + sp.y - .75) - t).toFixed(2)}px`)(sp.fl.getBoundingClientRect().top); sp.fl.appendChild(m); return m; }   // 선은 화면의 한 칸에 맞춰 — 자리에 따라 굵기가 달라 보이지 않게(v10.2)
  function drop1(sp, b) {   // 그 자리에 조각 하나 — 오른쪽 쪽이 아직 없으면 만들어서
    H.snap(); H.page(sp.side); const L = H.list(sp.side, true); if (!L) { H.changed(sp.side); return null; } const ti = sp.th ? L.findIndex(x => x.id === sp.th.id) : -1; let i = ti >= 0 ? Thread.splitAt(L, ti, sp.th.i, uid) : sp.next ? L.findIndex(x => x.id === sp.next) + 1 : sp.after ? L.findIndex(x => x.id === sp.after) + 1 : sp.before ? L.findIndex(x => x.id === sp.before) : endOf(L); if (i < 0 || (sp.after && !i)) i = endOf(L); if (sp.after) b.w = 'half';
    L.splice(i, 0, b); lastSide = sp.side; clearSel(); if (H.on()) { sel = b.id; selSide = sp.side; } H.changed(sp.side); return b.id;
  }
  const land = (side, id, focus) => { const e = blockEl(side, id); if (!e) return; const r = e.getBoundingClientRect(), p = e.closest('.dx-pg').getBoundingClientRect(); if (r.top < p.top + 8 || r.bottom > p.bottom - 8) e.scrollIntoView({ block: r.height > p.height * .7 ? 'start' : 'nearest' }); if (focus && Thread.focus(e)) return; const c = focus && ($('.zb-add', e) || $('[data-zrich]', e) || $('[contenteditable]:not([data-zn])', e)); if (c) c.focus({ preventScroll: true }); else { e.classList.add('bk-here'); setTimeout(() => e.classList.remove('bk-here'), 1200); } };
  async function putKind(sp, t, pt) {
    if (t === '~stk') { const r = await Sticker.pick({}); if (!r || !H || !H.live) return; if (r.kind === 'rule') { const m = /^b:r-([a-z]+)$/.exec(r.id), id = drop1(sp, m ? { id: uid(), t: 'rule', k: m[1], len: 'f', tone: 'ink' } : { id: uid(), t: 'rule', s: r.id, fit: 'mid', len: 'f' }); if (id) land(sp.side, id); return; }
      const s = { id: uid(), s: r.id, x: .5, y: .5, z: r.kind === 'stamp' ? 96 : 60 }; if (r.kind === 'stamp') { s.r = -8; s.c = '#B4523F'; } if (pt && pt.id && find(sp.side, pt.id)) { s.x = pt.x; s.y = pt.y; edit(sp.side, pt.id, (L, i, b) => { (b.st = arr(b.st)).push(s); }); return; } const id = drop1(sp, { id: uid(), t: 'fill', k: 'none', bd: 0, h: 'm', st: [s] }); if (id) land(sp.side, id); return; }   // 누른 자리에 조각이 있으면 거기에 붙이고, 빈 곳이면 도장만 있는 칸으로
    if (!MAKE[t]) return; const id = drop1(sp, Object.assign({ id: uid(), t }, MAKE[t]())); if (!id) return; land(sp.side, id, t !== 'img' && t !== 'rule' && t !== 'fill'); if (t === 'img') pickImage(sp.side, id);
  }
  const textPiece = s => ({ id: uid(), t: 'p', html: esc(String(s).replace(/\r\n?/g, '\n').replace(/\s+$/, '')).replace(/\n/g, '<br>').slice(0, HTMAX) });
  async function putFiles(side, fs, pt) { if (pt && pt.slot && find(side, pt.slot)) { const im = await H.keep(fs[0]); if (im && H && H.live) { edit(side, pt.slot, (L, i, b) => { b.im = im; delete b.crop; fitCrop(b); }); fs = [...fs].slice(1); if (!fs.length) return; } } const sp = pt ? spotAt(side, pt.x, pt.y) : { side, before: null }; let last = null; for (const f of fs) { if (!/^image\//.test(f.type || '')) continue; const im = await H.keep(f); if (!im || !H || !H.live) continue; last = drop1(last ? { side, next: last } : sp, { id: uid(), t: 'img', im, cap: '', look: 'p' }); } if (last) land(side, last); else U.toast('그림을 읽지 못했어요 — 다른 그림으로 해 보세요', 3200); }
  function pasteHere(fs, text, typing) {   // Ctrl+V — 메뉴의 [붙여넣기]를 브라우저가 막은 뒤이거나, 새 쪽에서 아무 데도 쓰고 있지 않을 때
    const p = pend && Date.now() - pend.at < 60000 ? pend.sp : null; pend = null; if (!H || !H.live) return false; if (p) { if (fs.length) putFiles(p.side, fs, null); else if (String(text).trim()) { const id = drop1(p, textPiece(text)); if (id) land(p.side, id); } else return false; return true; }
    if (typing || fs.length || !String(text).trim() || !H.fresh(lastSide)) return false; const id = drop1({ side: lastSide, before: null }, textPiece(text)); if (id) land(lastSide, id); return true;
  }
  async function pasteAt(sp) {
    try { const C = navigator.clipboard; if (C && C.read) { const I = await C.read(); for (const it of I) { const t = it.types.find(x => /^image\//.test(x)); if (t) { const bl = await it.getType(t), im = await H.keep(new File([bl], 'paste.png', { type: t })); if (im && H && H.live) { const id = drop1(sp, { id: uid(), t: 'img', im, cap: '', look: 'p' }); if (id) land(sp.side, id); return; } } } for (const it of I) if (it.types.includes('text/plain')) { const s = await (await it.getType('text/plain')).text(); if (s.trim() && H && H.live) { const id = drop1(sp, textPiece(s)); if (id) land(sp.side, id); return; } } } else { const s = await C.readText(); if (s.trim() && H && H.live) { const id = drop1(sp, textPiece(s)); if (id) land(sp.side, id); return; } } U.toast('붙여 넣을 것이 없어요', 2400); }
    catch (e) { pend = { sp, at: Date.now() }; U.toast('Ctrl+V를 누르면 여기에 붙어요', 6000); }   // 브라우저가 단추로 붙여넣기를 막음 — 글쇠로는 됨
  }
  function pageMenu(ev) {
    const t = ev.target, pg = t && t.closest ? t.closest('.dx-pg') : null; if (!pg || !H || !H.live || t.closest('.bk-start')) return false; const g = getSelection(); if (g.rangeCount && !g.isCollapsed && String(g).trim() && H.root.contains(g.anchorNode)) return false; if (t.matches('input, textarea') && t.selectionStart !== t.selectionEnd) return false;
    const side = sideOf(pg); if (!side) return false; const x = ev.clientX, y = ev.clientY, sp = spotAt(side, x, y), e = t.closest('.zb'), f = e ? find(side, e.dataset.zid) : null, br = e ? e.getBoundingClientRect() : null, pt = f ? { id: f.b.id, x: +clampN((x - br.left) / br.width, 0, 1).toFixed(4), y: +clampN((y - br.top) / Math.max(1, br.height), 0, 1).toFixed(4) } : null; lastSide = side; const on = H.on(), m = mark(sp), nm = f ? (isFrame(f.b) ? H.label(f.b, side) : NAME[f.b.t] || '조각') : '';
    { const hr = t.closest('.th-ed .blk.t-hr'), hq = hr && Thread.recAt(hr); if (hq) { if (m) m.remove(); const id = hr.dataset.id, q = hq.q; U.menu([...Thread.ruleGrid(), 'sep', { id: 'dv-', label: '구분선 지우기', icon: 'trash', danger: true }], x + 8, y + 8).then(v => { if (v && H && H.live) Thread.setRule(q, id, v === 'dv-' ? null : v.slice(3)); }); return true; } }   // v11 글 사이의 구분선 — 모양 열둘
    const tb = e && f && f.b.t === 'th' ? $('.th', e) : null, tm = tb ? Thread.items(tb, y) : f && /^(p|side|note)$/.test(f.b.t) && filled(f.b) ? [{ id: 'th:look', label: '타래로 바꾸기', ihtml: Thread.lkIc('memo'), kids: Thread.LK.filter(q => q[0]).map(([k, n]) => ({ id: 'lk:' + k, label: n, ihtml: Thread.lkIc(k) })) }] : [];
    U.menu([{ header: '여기에 넣기' }, KINDS(), 'sep', ...(tm.length ? [...tm, 'sep'] : []), { id: 'paste', label: '붙여넣기', icon: 'paste', hint: 'Ctrl+V' }, ...(H.pz ? [] : [{ id: 'pg:box', label: '프리셋에서 가져오기', icon: 'layers' }, 'sep', { id: 'pg:dup', label: '이 쪽 복제', icon: 'copy', hint: '새 쪽으로', kids: [{ id: 'pg:dup:shape', label: '모양만' }, { id: 'pg:dup:all', label: '글까지' }] }, { id: 'pg:save', label: '이 쪽을 프리셋으로 저장', icon: 'plus' }, { id: 'zm', label: on ? '편집 끄기' : '편집 켜기', icon: 'edit' }]), ...(f && !H.fixed(f.b, side) ? ['sep', { id: 'del', label: `‘${nm}’ 지우기`, icon: 'trash', danger: true }] : []), ...(H.pz ? [] : [...(f && !H.fixed(f.b, side) ? [] : ['sep']), ...H.tear()])], x + 8, y + 8).then(v => {
      if (m) m.remove(); if (!v || !H || !H.live) return; if (v.startsWith('in:')) putKind(sp, v.slice(3), pt); else if (/^(lk|fo|tm):/.test(v)) thAct(side, pt.id, v); else if (/^th:(up|down|join|del):/.test(v)) { const [, a, n] = v.split(':'); let ok = false; edit(side, pt.id, (L, i, b) => { ok = Thread.chunkAct(b, a, +n); }); if (ok && a === 'del') U.toast('토막을 지웠어요', 5000, { label: '되돌리기', fn: () => H.undo() }); } else if (v === 'paste') pasteAt(sp); else if (v === 'del') { const q = find(side, pt.id); if (!q) return; if (isFrame(q.b)) act(side, pt.id, 'drop'); else act(side, pt.id, 'del'); } else H.ctx(side, v); });
    return true;
  }
  function ctx(root) { root.addEventListener('contextmenu', ev => { if (!ev.defaultPrevented && pageMenu(ev)) ev.preventDefault(); }); $$('.dx-pg', root).forEach(p => U.longPress(p, ev => { if (!ev.target.closest || ev.target.closest('.bv-tl, .bv-st, input, textarea, [contenteditable]')) return; pageMenu(ev); })); }
  // 아래의 빈 곳에 바로 쓰기
  function write(side, sp) {
    if (!H || !H.live || H.on()) return; const pg = pgOf(side), fl = pg && $('.zb-flow', pg); if (!fl) return; const g = el(`<div class="zb zb-p nw0"><div class="tx s-m a-l" data-zrich contenteditable="true" spellcheck="false" aria-label="글"></div></div>`), t = $('.tx', g), bf = sp && sp.before ? blockEl(side, sp.before) : null; if (bf) bf.before(g); else fl.appendChild(g); pg.classList.add('wr'); lastSide = side;
    t.addEventListener('input', () => { if (g.dataset.zid || !t.textContent.trim()) return; const L = H.list(side, true); if (!L) return; const b = { id: uid(), t: 'p', html: '' }, i = sp && sp.before ? L.findIndex(x => x.id === sp.before) : endOf(L); L.splice(i < 0 ? L.length : i, 0, b); g.dataset.zid = b.id; g.classList.remove('nw0'); });
    t.addEventListener('blur', () => { setTimeout(() => { pg.classList.remove('wr'); if (!g.isConnected) return; if (!g.dataset.zid) g.remove(); else $$('.bk-start, .bk-hint', pg).forEach(x => x.remove()); }, 0); }); t.focus({ preventScroll: true }); const r = g.getBoundingClientRect(), p = pg.getBoundingClientRect(); if (r.bottom > p.bottom - 12) g.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- 넣기 창 — 그림 카드 ---------- */
  const lines = (...c) => c.map(k => `<i class="${k}"></i>`).join('');
  const PAL = [['글', [['th', '타래', '떠오르는 대로 한 토막씩 · 모양은 넷', lines('w8', 'w6', 'w8')], ['kick', '머리말', '갈래 · 날짜 한 줄', lines('w6')], ['h1', '큰 제목', '', lines('k', 'k w6')], ['h2', '작은 제목', '', lines('m')], ['lead', '리드', '제목 아래 요약 한두 문장', lines('m w8', 'w8', 'w6')], ['p', '본문', '두 단 · 첫 글자 크게', lines('w8', 'w8', 'w8', 'w6')], ['quote', '뽑은 문장', '크게 뽑아 둘 한마디', lines('k w8')], ['side', '곁글', '옆에 덧붙이는 메모', lines('m w6', 'w8')]]],
    ['그림 · 꾸밈', [['img', '그림', '자르기 · 사진 틀 · 테이프', '', 'im'], ['note', '붙임쪽지', '손글씨 한마디 · 기울이기', '', 'nt'], ['rule', '구분선', '기본 열둘 · 내 구분선(PNG · SVG)', ruleHtml('diamond')], ['gap', '여백', '숨 쉴 자리', ''], ['fill', '무늬 칸', '빈 자리를 무늬로 — 점 · 빗금 · 줄 · 모눈', '', 'fl'], ['~stk', '도장 · 스티커', '서랍에서 골라 붙이기 · 스티커 제작', '', 'sk']]],
    ['쓸모 — 책에 어울리는 모양으로', [['check', '할 일', '체크리스트 · 진행 막대', lines('m w6', 'w8', 'w8')], ['quest', '의뢰 카드', '퀘스트 — 기한 · 보상 · 실패 시', lines('k w6', 'w8')], ['tags', '꼬리표', '키워드 보관함 — 쓴 것은 지움', lines('w6', 'w8')], ['table', '표', '이름 – 값', lines('w8', 'w8', 'w8')], ['link', '링크 카드', '주소와 한 줄 메모', lines('m w6', 'w8')]]]];
  const MAKE = { th: () => ({ lk: 'memo', bl: [], html: '' }), kick: () => ({ text: '' }), h1: () => ({ html: '' }), h2: () => ({ html: '' }), lead: () => ({ html: '' }), p: () => ({ html: '' }), quote: () => ({ html: '' }), side: () => ({ lb: '곁글', html: '' }),
    img: () => ({ cap: '', look: 'p' }), note: () => ({ html: '', tone: 'y', tape: 1, tilt: 'l' }), rule: () => ({ k: 'line', len: 'f', tone: 'ink' }), gap: () => ({ h: 'm' }), fill: () => ({ k: 'dots', h: 'a', tone: 'ink' }),
    check: () => ({ title: '할 일', items: [] }), quest: () => ({ title: '', state: 'ing', who: '', due: '', lv: '', reward: '', fail: '' }), tags: () => ({ title: '키워드', items: [] }), table: () => ({ title: '표', rows: [{ k: '', v: '' }] }), link: () => ({ title: '', url: '', note: '' }) };
  async function palette(at) {
    if (!H || !H.on()) return; const side = at ? at.side : sel ? selSide : lastSide, L0 = H.list(side, false); if (!L0) { U.toast(side === 'R' ? '오른쪽 쪽에 장이 아직 없어요 — 먼저 장을 하나 더해 주세요' : '먼저 쪽을 하나 만들어 주세요'); return; }
    let i = at ? at.i : sel && selSide === side ? L0.findIndex(b => b.id === sel) + 1 : L0.length; if (!at && i <= 0) i = L0.length; { const j = L0.findIndex(b => /^@(list|foot)$/.test(b.id)); if (!at && !(sel && selSide === side) && j >= 0) i = j; }
    const back = H.missing(side), half = !!(at && at.half);   // half = 남은 자리(혼자 선 반쪽 옆)를 채우는 넣기 — 넣는 조각이 반쪽 폭이 되어 나란히 선다
    const v = await U.dialog({ title: half ? '남은 자리에 무엇을 넣을까요' : `${side === 'R' ? '오른쪽' : '왼쪽'} 쪽에 무엇을 넣을까요`, text: half ? '고른 조각이 반쪽 폭으로 옆에 나란히 서요.' : '', wide: true, cls: 'zl-pald', cancel: false, ok: '닫기',
      body: `<div class="zl-pal">${PAL.map(([g, A]) => `<h5>${esc(g)}</h5><div class="g">${A.map(([t, nm, sub, pv, c]) => `<button type="button" data-t="${t}"><span class="pv ${c || ''}">${c === 'sk' ? Sticker.html(Sticker.get('b:s-done'), { c: '#B4523F' }) : pv}</span><b>${esc(nm)}</b><em>${esc(sub)}</em></button>`).join('')}</div>`).join('')}${back.length ? `<h5>이 쪽에서 뺀 것 — 다시 넣기</h5><div class="g bk">${back.map(x => `<button type="button" data-back="${esc(x.id)}"><b>${esc(x.n)}</b><em>적어 둔 글 그대로</em></button>`).join('')}</div>` : ''}</div>`,
      onMount: (d, done) => d.addEventListener('click', ev => { const b = ev.target.closest('.zl-pal button'); if (b) done(b.dataset.back ? { back: b.dataset.back } : { t: b.dataset.t }); }) });
    if (!v || !H || !H.on()) return;
    if (v.back) { H.snap(); H.back(side, v.back, i); if (half) { const L = H.list(side, true), fb = L && L.find(x => x.id === v.back); if (fb) fb.w = 'half'; } sel = v.back; selSide = side; H.changed(side); return; }
    if (v.t === '~stk') { if (half) return stickRest(side, i); if (!sel && L0[Math.max(0, i - 1)]) { sel = L0[Math.max(0, i - 1)].id; selSide = side; } return stick(); }
    if (!MAKE[v.t]) return; const b = Object.assign({ id: uid(), t: v.t }, MAKE[v.t]()); if (half) b.w = 'half';
    edit(side, null, L => { L.splice(Math.min(i, L.length), 0, b); sel = b.id; selSide = lastSide = side; });
    const e = blockEl(side, b.id); if (e) { e.scrollIntoView({ block: 'center', behavior: 'smooth' }); const c = $('.zb-add', e) || $('[contenteditable]:not([data-zn])', e); if (c) c.focus(); }   // 할 일 · 꼬리표 · 표는 바로 줄을 쓰게(이름은 기본값이 있음)
    if (v.t === 'img') pickImage(side, b.id);
  }

  /* ---------- 구분선 고르기 — 기본 열둘 · 내 구분선(PNG · SVG) · 길이 · 색 · 투명도 ---------- */
  async function ruleDialog(side, id) {
    const f0 = find(side, id); if (!f0 || f0.b.t !== 'rule') return; let touched = false;
    const cur = () => { const f = find(side, id); return f ? f.b : f0.b; };
    const set = fn => { if (!touched) { H.snap(); touched = true; } const L = H.list(side, true), b = L && L.find(x => x.id === id); if (!b) return; fn(b); H.changed(side, { quiet: true }); };
    const mine = () => Sticker.list().filter(x => x.kind === 'rule' && !String(x.id).startsWith('b:'));
    const body = () => `<div class="zl-rules">${RULES.map(([k, nm]) => `<button type="button" data-k="${k}" title="${esc(nm)}">${ruleHtml(k)}</button>`).join('')}</div>
      <h5 class="zl-h">내 구분선</h5><div class="zl-rules mine">${mine().map(x => `<button type="button" data-s="${esc(x.id)}" title="${esc(x.n || '내 구분선')}">${Sticker.html(x, {})}</button>`).join('')}<button type="button" class="add" data-do="file" title="PNG · SVG 파일을 내 구분선으로">${ic('upload')}<span>파일 넣기</span></button><button type="button" class="add" data-do="make" title="스티커 제작 — 지금 고른 구분선에서 시작해요">${ic('edit')}<span>스티커 제작</span></button></div>
      <div class="zl-opt"><div class="r"><span>길이</span><span class="seg">${[['s', '짧게'], ['m', '가운데'], ['f', '끝까지']].map(([k, n]) => `<button type="button" data-len="${k}">${n}</button>`).join('')}</span></div><div class="r"><span>색</span><span class="seg">${[['ink', '먹색'], ['acc', '포인트'], ['dim', '옅게']].map(([k, n]) => `<button type="button" data-tone="${k}">${n}</button>`).join('')}<button type="button" data-do="col" title="직접 고르기" aria-label="색 직접 고르기">${ic('pick')}</button></span></div><div class="r"><span>투명도</span><span class="seg">${[1, .7, .4].map(o => `<button type="button" data-op="${o}">${o * 100}%</button>`).join('')}</span></div><div class="r fit"><span>놓는 법</span><span class="seg" title="내 구분선을 어떻게 놓을까요">${[['mid', '그대로'], ['line', '양옆에 선'], ['rep', '이어 붙이기']].map(([k, n]) => `<button type="button" data-fit="${k}">${n}</button>`).join('')}</span></div></div>`;
    await U.dialog({ title: '구분선', text: '누르면 바로 바뀌어요.', see: true, cancel: false, ok: '완료', cls: 'zl-ruled', body: body(),
      onMount: d => { const draw = () => { const b = cur(); $$('[data-k]', d).forEach(x => x.classList.toggle('on', !b.s && x.dataset.k === (b.k || 'line'))); $$('[data-s]', d).forEach(x => x.classList.toggle('on', b.s === x.dataset.s)); $$('[data-len]', d).forEach(x => x.classList.toggle('on', x.dataset.len === (b.len || 'f'))); $$('[data-tone]', d).forEach(x => x.classList.toggle('on', !b.c && x.dataset.tone === (b.tone || 'ink'))); $$('[data-op]', d).forEach(x => x.classList.toggle('on', Math.abs(+x.dataset.op - num(b.o, 1)) < .05)); $$('[data-fit]', d).forEach(x => x.classList.toggle('on', x.dataset.fit === (b.fit || 'mid'))); $('.r.fit', d).hidden = !b.s; };
        const redo = () => { const h = $('.dlg-body', d); if (h) { h.innerHTML = body(); H.hydrate(h); draw(); } };
        H.hydrate(d); draw();
        d.addEventListener('click', async ev => { const x = ev.target.closest('.dlg-body button'); if (!x) return; const D = x.dataset;
          if (D.k) set(b => { b.k = D.k; delete b.s; delete b.fit; }); else if (D.s) set(b => { b.s = D.s; if (!b.fit) b.fit = 'mid'; });
          else if (D.len) set(b => { b.len = D.len; }); else if (D.tone) set(b => { b.tone = D.tone; delete b.c; }); else if (D.op) set(b => { if (+D.op >= 1) delete b.o; else b.o = +D.op; }); else if (D.fit) set(b => { b.fit = D.fit; });
          else if (D.do === 'col') { const rc = x.getBoundingClientRect(); Picker.open({ x: rc.left, y: rc.bottom + 6, value: cur().c || '#3A5BA0', alpha: false, title: '구분선 색', onPick: hex => { set(b => { b.c = hex; }); draw(); } }); return; }
          else if (D.do === 'file') { const fs = await H.pickFiles(true, 'image/png,image/svg+xml,.png,.svg'); if (!fs.length) return; const made = await Sticker.fromFiles(fs, 'rule'); if (made.length) { set(b => { b.s = made[0].id; if (!b.fit) b.fit = 'mid'; }); redo(); } return; }
          else if (D.do === 'make') { const b = cur(), nd = await Sticker.make(b.s ? Sticker.get(b.s) : Sticker.get('b:r-' + (b.k || 'line')), { kind: 'rule' }); if (nd) { set(x2 => { x2.s = nd.id; if (!x2.fit) x2.fit = 'mid'; }); redo(); } return; }
          draw(); }); } });
    if (H && H.on()) { sel = id; selSide = side; after(); }
  }

  /* ---------- 그림 — 고르기 · 자르기 ---------- */
  async function pickImage(side, id) {
    const fs = await H.pickFiles(false); if (!fs.length || !H) return; const im = await H.keep(fs[0]); if (!im) { U.toast('그림을 읽지 못했어요'); return; }
    edit(side, id, (L, i, b) => { b.im = im; delete b.crop; fitCrop(b); }); if (H.on()) U.toast('그림을 넣었어요 — [자르기]로 보일 곳을 정해요', 3200);
  }
  async function putImage(file) {   // 고른 그림 조각이 있으면 거기에, 아니면 고른 조각 아래에 새 그림 조각
    if (!H || !H.on() || !sel) return false; const side = selSide, f = find(side, sel); if (!f) return false; const im = await H.keep(file); if (!im || !H) return true;
    if (f.b.t === 'img') edit(side, sel, (L, i, b) => { b.im = im; delete b.crop; fitCrop(b); }); else edit(side, sel, (L, i) => { const b = { id: uid(), t: 'img', im, cap: '', look: 'p' }; L.splice(i + 1, 0, b); sel = b.id; });
    return true;
  }
  async function crop(side, id) {
    const f = find(side, id); if (!f || f.b.t !== 'img' || !f.b.im || !f.b.im.b) return; const b0 = f.b, src = await Scrap.blob(b0.im.b); if (!src) { U.toast('그림을 불러오지 못했어요'); return; }
    const nw = num(b0.im.w, 3) || 3, nh = num(b0.im.h, 2) || 2, k = Math.min(Math.min(580, innerWidth - 72) / nw, Math.min(430, innerHeight - 330) / nh, 1.6), W = Math.round(nw * k), HH = Math.round(nh * k), MIN = 24;
    const c0 = b0.crop || { x: 0, y: 0, w: 1, h: 1 }; let R = { x: num(c0.x, 0) * W, y: num(c0.y, 0) * HH, w: num(c0.w, 1) * W, h: num(c0.h, 1) * HH }, ratio = null;
    const RT = [['free', '자유', null], ['orig', '원본', nw / nh], ['1', '1 : 1', 1], ['43', '4 : 3', 4 / 3], ['34', '3 : 4', 3 / 4], ['169', '16 : 9', 16 / 9]];
    const ok = await U.dialog({ title: '그림 자르기', text: '원본은 그대로 — 보이는 곳만 바뀌어요.', wide: true, cls: 'zl-cropd', ok: '이대로 자르기',
      body: `<div class="zl-crop"><div class="st" style="width:${W}px;height:${HH}px"><img src="${esc(src)}" alt="" draggable="false"><div class="cut">${['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se'].map(h => `<b class="hd ${h}" data-h="${h}"></b>`).join('')}</div></div><div class="rt"><span class="seg">${RT.map(([k2, n]) => `<button type="button" data-r="${k2}">${n}</button>`).join('')}</span><button type="button" class="ibtn" data-all>${ic('restore')}<span>처음대로</span></button><span class="sz"></span></div></div>`,
      onMount: d => {
        const st = $('.st', d), cut = $('.cut', d), szE = $('.sz', d);
        const paint = () => { Object.assign(cut.style, { left: R.x + 'px', top: R.y + 'px', width: R.w + 'px', height: R.h + 'px' }); szE.textContent = `${Math.round(R.w / k)} × ${Math.round(R.h / k)}`; $$('[data-r]', d).forEach(x => x.classList.toggle('on', (RT.find(q => q[0] === x.dataset.r)[2] || null) === ratio)); };
        const fit = () => { if (!ratio) return; let w = R.w, h = w / ratio; if (h > HH) { h = HH; w = h * ratio; } if (w > W) { w = W; h = w / ratio; } const cx = R.x + R.w / 2, cy = R.y + R.h / 2; R = { x: Math.max(0, Math.min(W - w, cx - w / 2)), y: Math.max(0, Math.min(HH - h, cy - h / 2)), w, h }; };
        d.addEventListener('click', ev => { const r = ev.target.closest('[data-r]'); if (r) { ratio = RT.find(q => q[0] === r.dataset.r)[2]; fit(); paint(); } if (ev.target.closest('[data-all]')) { ratio = null; R = { x: 0, y: 0, w: W, h: HH }; paint(); } });
        st.addEventListener('pointerdown', ev => { ev.preventDefault(); const h = (ev.target.closest('.hd') || {}).dataset, on = ev.target.closest('.cut'), r0 = Object.assign({}, R), x0 = ev.clientX, y0 = ev.clientY, sr = st.getBoundingClientRect();
          const mode = h ? h.h : on ? 'move' : 'new'; if (mode === 'new') { R = { x: ev.clientX - sr.left, y: ev.clientY - sr.top, w: MIN, h: MIN }; Object.assign(r0, R); }
          const mv = e => { const dx = e.clientX - x0, dy = e.clientY - y0; let { x, y, w, h: hh } = r0;
            if (mode === 'move') { x = Math.max(0, Math.min(W - w, x + dx)); y = Math.max(0, Math.min(HH - hh, y + dy)); }
            else { const m = mode === 'new' ? 'se' : mode; let x1 = x, y1 = y, x2 = x + w, y2 = y + hh;
              if (m.includes('w')) x1 = Math.max(0, Math.min(x2 - MIN, x1 + dx)); if (m.includes('e')) x2 = Math.min(W, Math.max(x1 + MIN, x2 + dx)); if (m.includes('n')) y1 = Math.max(0, Math.min(y2 - MIN, y1 + dy)); if (m.includes('s')) y2 = Math.min(HH, Math.max(y1 + MIN, y2 + dy));
              if (ratio) { let w2 = x2 - x1, h2 = y2 - y1; if (m === 'n' || m === 's') w2 = h2 * ratio; else h2 = w2 / ratio; if (w2 > W) { w2 = W; h2 = w2 / ratio; } if (h2 > HH) { h2 = HH; w2 = h2 * ratio; }
                if (m.includes('w')) x1 = x2 - w2; else x2 = x1 + w2; if (m.includes('n')) y1 = y2 - h2; else y2 = y1 + h2;
                if (x1 < 0) { x2 -= x1; x1 = 0; } if (y1 < 0) { y2 -= y1; y1 = 0; } if (x2 > W) { x1 -= x2 - W; x2 = W; } if (y2 > HH) { y1 -= y2 - HH; y2 = HH; } x1 = Math.max(0, x1); y1 = Math.max(0, y1); }
              x = x1; y = y1; w = x2 - x1; hh = y2 - y1; }
            R = { x, y, w, h: hh }; paint(); };
          const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); });
        paint();
      } });
    if (!ok || !H) return; const full = R.w >= W - 1 && R.h >= HH - 1;
    edit(side, id, (L, i, b) => { if (full) delete b.crop; else b.crop = { x: +(R.x / W).toFixed(4), y: +(R.y / HH).toFixed(4), w: +(R.w / W).toFixed(4), h: +(R.h / HH).toFixed(4) }; });
  }

  /* ---------- 쪽 꾸미기 — 종이 · 검은 글자 · 흐린 글자(책 한 권에) ----------
     v9.13 종이 색만(기본 넷 + 직접 고르기 — 사이트의 색상 선택기 · 투명도). 테(pe)는 없앰 — 책이 읽을 때 버림.
     v9.14 작가 12/26 17:31 ‘색상 설정하고 나면 이미지 등의 빈 색 같은 것도 신경 써 주시면 · 그 외에 쪽 꾸미기에 흐린 글자 / 검은 글자 색깔 선택이 가능했으면’
       · 종이 색을 준 책(.zp) — 책 안의 옅은 바탕과 선(사진의 남는 띠 · 빈 칸 · 점선 · 진행 막대 · 색인 귀 …)이 전부 그 종이에서 나온 톤이 됨. CSS가 .dx-book에서 --paper · --line …을 다시 정하므로 새로 생기는 조각도 저절로 따라감.
       · 글자(.zt) — 책의 pi(검은 글자) · pd(흐린 글자) = '#rrggbb' | '#rrggbbaa'(투명할수록 종이가 비침), 없으면 기본. 기본 = 종이에 맞춤: 어두운 종이면 밝은 글자, 흐린 글자는 종이와 글자의 중간 톤(전에는 늘 같은 회색이라 색 종이에서 떠 보였음).
       · 도구 줄 · ＋ 같은 손잡이는 사이트 색 그대로(CSS가 --…0으로 되돌림) — 글자색을 무엇으로 골라도 읽히게.
     책의 pp = 'cream' | 'mist' | 'rose' | '#rrggbb' | '#rrggbbaa'. 색 값은 걸러 낸 hex로만 CSS를 짬. */
  const PP = [['plain', '기본'], ['cream', '크림'], ['mist', '안개'], ['rose', '연분홍']], PPC = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i;
  const PI = [['', '기본'], ['#4a3524', '밤색'], ['#26375e', '남색'], ['#fbf8f0', '흰색']], PD = [['', '기본'], ['#8a6a4a', '밤색'], ['#6476a2', '남색'], ['#c4bfb3', '흰색']];   // 글자 — 검은 글자 · 흐린 글자(흰색은 어두운 종이에)
  const okHex = v => (PPC.test(v || '') ? v : ''), ppOwn = bk => okHex(bk && bk.pp);
  const paperCls = bk => (bk && bk.pp !== 'plain' && PP.some(p => p[0] === bk.pp) ? ' p-' + bk.pp : ppOwn(bk) ? ' p-own' : '');
  const mixOn = (c, base) => { const m = PPC.exec(c || ''); return m ? `color-mix(in srgb,#${m[1]} ${(m[2] ? parseInt(m[2], 16) / 255 * 100 : 100).toFixed(1)}%,${base})` : ''; };   // 고른 색을 바탕 위에 얹은 색(투명도만큼 바탕이 비침)
  const rgbOf = s => { s = String(s || '').trim(); let m = PPC.exec(s); if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)); m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(s); if (m) return [+m[1], +m[2], +m[3]]; m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)/i.exec(s); return m ? [m[1] * 255, m[2] * 255, m[3] * 255] : null; };   // 화면이 셈한 색(color-mix는 color(srgb …)로 나옴)
  const darkOf = s => { const c = rgbOf(s); if (!c) return false; const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]) < .19; };   // .19 = 먹색 글자와 밝은 글자의 또렷함이 같아지는 밝기
  function paperOn(e, bk) {
    if (!e) return; bk = bk || {}; const pc = paperCls(bk), zp = !!pc, pi = okHex(bk.pi), pd = okHex(bk.pd), set = (k, v) => { if (v) e.style.setProperty(k, v); else e.style.removeProperty(k); };
    e.className = 'dx-book' + pc + (zp ? ' zp' : '') + (zp || pi || pd ? ' zt' : ''); set('--zsheet', mixOn(ppOwn(bk), 'var(--sh0)'));
    const dark = zp && darkOf(getComputedStyle(e).backgroundColor), night = darkOf(getComputedStyle(document.documentElement).getPropertyValue('--sheet'));   // 어두운 화면에서 밝은 종이를 골라도 · 밝은 화면에서 어두운 종이를 골라도 글자가 묻히지 않게
    set('--zink', pi ? mixOn(pi, 'var(--zsheet)') : zp ? (dark ? 'var(--ink-on-dark)' : 'var(--ink-on-light)') : ''); set('--zdim', mixOn(pd, 'var(--zsheet)'));
    set('--zacc', zp && dark !== night ? `color-mix(in srgb,var(--ac0) ${dark ? 50 : 45}%,${dark ? '#fff' : '#000'})` : '');   // 포인트 색(따옴표 · 고른 줄 · 별)도 종이에서 읽히게
  }
  const page = () => (H && H.root ? $('.dx-book', H.root) : null);
  function hexIn(v) { const bk = page(); if (!bk) return ''; const p = el('<i style="position:absolute;visibility:hidden"></i>'); p.style.color = `var(${v})`; bk.appendChild(p); const c = rgbOf(getComputedStyle(p).color); p.remove(); return c ? '#' + c.map(x => Math.round(x).toString(16).padStart(2, '0')).join('') : ''; }   // 지금 쪽에서 실제로 보이는 색(--ink · --ink-3 · --accent)
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { if (H && H.root && H.book()) paperOn(page(), H.book()); });   // 책을 펼친 채 밝은 · 어두운 화면이 바뀌면 다시 셈함
  async function paper() {
    if (!H) return; const bk = H.book(); if (!bk) return; const ROW = { pp: { a: 'data-p', t: '종이 색' }, pi: { a: 'data-i', t: '검은 글자 색' }, pd: { a: 'data-d', t: '흐린 글자 색' } };
    const draw = d => { const pg = page(); if (!pg) return; const own = ppOwn(bk), nm = PP.some(p => p[0] === bk.pp) ? bk.pp : 'plain', zp = !!paperCls(bk), cs = getComputedStyle(pg), S = (k, v) => d.style.setProperty(k, v);
      S('--pz', cs.backgroundColor); S('--pi', cs.color); S('--pi0', zp ? (darkOf(cs.backgroundColor) ? 'var(--ink-on-dark)' : 'var(--ink-on-light)') : 'var(--ink)'); S('--pd0', zp || okHex(bk.pi) ? 'color-mix(in srgb,var(--pi) 50%,var(--pz))' : 'var(--ink-3)');   // 견본 칸은 지금 종이 위에 그 글자를 얹은 모습
      $$('[data-p]', d).forEach(x => x.classList.toggle('on', x.dataset.p === '~' ? !!own : !own && x.dataset.p === nm)); { const sw = $('.pp-own', d); sw.classList.toggle('has', !!own); if (own) sw.style.setProperty('--c', mixOn(own, 'var(--sheet)')); else sw.style.removeProperty('--c'); }
      [['pi', 'data-i', PI], ['pd', 'data-d', PD]].forEach(([k, a, L]) => { const v = okHex(bk[k]).toLowerCase(), set = L.some(x => x[0] === v); $$(`[${a}]`, d).forEach(x => { const q = x.getAttribute(a); x.classList.toggle('on', q === '~' ? !set : q === v); }); const o = $(`[${a}="~"] i`, d); o.classList.toggle('has', !set); if (!set) o.style.setProperty('--c', mixOn(v, 'var(--pz)')); else o.style.removeProperty('--c'); }); };
    const own = (a, smp) => `<button type="button" ${a}="~" class="own" title="직접 고르기 — 색상 선택기(투명도까지)"><i class="${smp ? 'tx own' : 'pp-own'}">${smp ? `<s>${smp}</s>` : ''}${ic('pick')}</i>직접 고르기</button>`;
    const txRow = (a, L, smp, d0) => L.map(([v, n]) => `<button type="button" ${a}="${v}"><i class="tx" style="--c:${v || `var(${d0})`}"><s>${smp}</s></i>${n}</button>`).join('') + own(a, smp);
    await U.dialog({ title: '쪽 꾸미기', text: '이 책의 모든 쪽에.', see: true, cancel: false, ok: '완료', cls: 'zl-paperd',
      body: `<div class="zl-pset"><div class="r"><span><b>종이</b></span><div class="zl-papers">${PP.map(([k, n]) => `<button type="button" data-p="${k}"><i class="pp-${k}"></i>${n}</button>`).join('')}${own('data-p')}</div></div>
        <div class="r"><span><b>검은 글자</b><em>제목 · 본문</em></span><div class="zl-papers">${txRow('data-i', PI, '가', '--pi0')}</div></div>
        <div class="r dim"><span><b>흐린 글자</b><em>안내 · 번호</em></span><div class="zl-papers">${txRow('data-d', PD, '가나', '--pd0')}</div></div></div>`,
      onMount: d => { draw(d); d.addEventListener('click', ev => { const x = ev.target.closest('.zl-papers button'); if (!x || !H) return; const k = Object.keys(ROW).find(q => x.hasAttribute(ROW[q].a)), v = x.getAttribute(ROW[k].a);
        if (v === '~') { const dr = d.getBoundingClientRect(), was = Object.assign({}, bk);   // 색상 선택기는 창 옆에(견본 칸을 가리지 않게 — 자리가 없으면 화면 안으로 겹침) · 고르는 동안은 쪽에 바로 비춰 보이고(저장은 [적용]에서), 취소하면 그대로
          const v0 = k === 'pp' ? ppOwn(bk) || '#F1E6CF' : okHex(bk[k]) || hexIn(k === 'pi' ? '--ink' : '--ink-3') || '#242321';
          Picker.open({ x: dr.right + 10, y: dr.top, value: v0, title: ROW[k].t, onPreview: hex => paperOn(page(), Object.assign({}, was, { [k]: hex })), onCancel: () => paperOn(page(), bk), onPick: hex => { if (!H || !PPC.test(hex || '')) { paperOn(page(), bk); return; } bk[k] = hex; H.changed(null, { paper: true }); draw(d); } }); return; }
        if (!v || v === 'plain') delete bk[k]; else bk[k] = v; H.changed(null, { paper: true }); draw(d); }); } });
    if (Picker.isOpen()) Picker.close(); if (H && H.root) paperOn(page(), H.book());
  }

  /* ---------- 쓴 글 → 자료 ---------- */
  function saveText(t) {
    if (!H || !t || t.closest('.th-ed')) return; const e = t.closest('.zb'), fl = t.closest('.zb-flow'); if (!e || !fl || e.matches('.zb-f, .zb-pt')) return; const side = fl.dataset.zs, L = H.list(side, true), b = L && L.find(x => x.id === e.dataset.zid); if (!b) return;
    if (t.hasAttribute('data-zrich')) b.html = clean(t.innerHTML).slice(0, HTMAX);
    else if (t.dataset.zf) b[t.dataset.zf] = t.textContent.slice(0, 2000);
    else if (QL[t.dataset.zn]) { const k = t.dataset.zn, v = t.textContent.replace(/\s+/g, ' ').trim().slice(0, 24), m = Object.assign({}, b.nm); if (v && v !== QL[k]) m[k] = v; else delete m[k]; if (Object.keys(m).length) b.nm = m; else delete b.nm; }
    else if (t.dataset.zl) { const li = t.closest('[data-zi]'), A = Array.isArray(b.items) ? b.items : b.rows; if (li && A && A[+li.dataset.zi]) A[+li.dataset.zi][t.dataset.zl] = t.textContent.slice(0, 400); }
    H.changed(side, { soft: true });
  }

  /* ---------- 눌림 · 글 ---------- */
  function wire(root, host) {
    H = host; sel = null; selS = null; lastSide = 'L'; ['scroll', 'input'].forEach(k => root.addEventListener(k, ev => { const t = ev.target, x = !t.matches ? null : t.matches(SCS) ? t : k === 'input' && t.closest('.zsc'); if (x) scFade(x); }, true));
    root.addEventListener('click', ev => {
      const t = ev.target; if (!H || !t.closest) return;
      if (Date.now() - mqAt < 80) return; { const o = t.closest('[data-zm]'); if (o && many) { if (o.dataset.zm !== 'move') manyAct(o.dataset.zm); return; } }
      { const o = t.closest('[data-zo]'); if (o && sel) { act(selSide, sel, o.dataset.zo, o); return; } } { const o = t.closest('[data-zso]'); if (o && selS) { stAct(o.dataset.zso, o); return; } }
      if (!H.on() && H.live && ev.button === 0 && t.matches('.dx-pg, .zb-flow, .bk-hint, .bk-sc, .bk-start, .bk-sr') && getSelection().isCollapsed) { const pg = t.closest('.dx-pg'), f0 = $('.zb-flow', pg), k = f0 ? $$(':scope > .zb', f0) : [], side = sideOf(pg);
        if (!side) return; { const z0 = k[k.length - 1], y0 = z0 && z0.classList.contains('zb-th') && ev.clientY > z0.getBoundingClientRect().bottom - 4 ? z0 : null; if (y0) { Thread.focus(y0); return; } }   // v11 맨 아래가 타래면 새 글 조각이 아니라 그 타래에 이어서
        const ft = k.length && k[k.length - 1].dataset.zid === '@foot' ? k.pop() : null, z = k[k.length - 1]; if (z && ev.clientY > z.getBoundingClientRect().bottom + 2 && !(ft && ev.clientY > ft.getBoundingClientRect().top) && (H.fresh(side) || matchMedia('(hover:hover) and (pointer:fine)').matches)) write(side, ft ? { before: '@foot' } : null); return; }   // v10 아래의 빈 곳을 누르면 바로 씀
      const fl = t.closest('.zb-flow'); if (!fl) { if (H.on() && (sel || selS || many) && t.closest('.dx-pg')) clearSel(); return; }
      const side = fl.dataset.zs, e = t.closest('.zb'), f = e ? find(side, e.dataset.zid) : null;
      { const rs = t.closest('.zb-rest'); if (rs) { if (!H.on()) return; const L = H.list(side, false) || [], j = L.findIndex(b => b && b.id === rs.dataset.zrest); if (j >= 0) palette({ side, i: j + 1, half: true }); return; } }   // v9.12 남은 자리의 ＋
      if (t.closest('.zb-ins')) { if (!H.on()) return; const L = H.list(side, false) || []; palette({ side, i: e && f ? f.i + 1 : 0 }); return; }
      if (t.closest('.zs')) return;   // 스티커는 pointerup에서
      if (f && !isFrame(f.b)) {
        const li = t.closest('[data-zi]');
        if (li && t.closest('[data-zr]')) { edit(side, f.b.id, (L, i, b) => { const A = Array.isArray(b.items) ? b.items : b.rows; if (A) A.splice(+li.dataset.zi, 1); }); return; }
        if (li && t.closest('[data-zt]') && !t.closest('[contenteditable]')) { edit(side, f.b.id, (L, i, b) => { const x = arr(b.items)[+li.dataset.zi]; if (!x) return; if (x.on) delete x.on; else x.on = 1; }); return; }
        if (t.closest('[data-zq]')) { edit(side, f.b.id, (L, i, b) => { b.state = NEXT(['ing', 'done', 'hold'], /^(ing|done|hold)$/.test(b.state || '') ? b.state : 'ing'); }); return; }
        if (t.closest('[data-zpick]')) { pickImage(side, f.b.id); return; }
      }
      if (H.on() && ev.shiftKey && e && f) { const now = many && many.side === side ? many.ids : sel && selSide === side ? [sel] : []; pickMany(side, now.includes(f.b.id) ? now.filter(k => k !== f.b.id) : now.concat(f.b.id)); return; }   // Shift+누르기 — 하나씩 더하기 · 빼기
      if (H.on()) { if (e && f) { if (sel !== f.b.id || selSide !== side || !$('.zb-tools', e)) select(side, f.b.id); } else clearSel(); }
    });
    root.addEventListener('dblclick', ev => { if (!H || !H.on() || !ev.target.closest) return; const ph = ev.target.closest('.zb-flow .zb-ph'); if (ph) { const e = ph.closest('.zb'); crop(e.closest('.zb-flow').dataset.zs, e.dataset.zid); return; }
      const pt = ev.target.closest('.zb-flow .zb-pt [data-plate], .zb-flow .zb-pt [data-cv]'); if (pt) { const e = pt.closest('.zb'), side = e.closest('.zb-flow').dataset.zs, nid = act(side, e.dataset.zid, 'toimg'); if (nid) crop(side, nid); } });   // 틀의 그림을 두 번 누르면 — 그림 조각으로 바꾸고 바로 자르기
    root.addEventListener('input', ev => { const t = ev.target.closest && ev.target.closest('.zb-flow [contenteditable]'); if (t && !t.closest('.zb-f, .zb-pt')) saveText(t); });
    const inTh = ev => { const h = ev.target.closest && ev.target.closest('.zb-flow .th-ed'); return h ? { h, stay: !!(ev.relatedTarget && h.contains(ev.relatedTarget)) } : null; };   // v11 타래 · 블록 글 — 그 안에서 줄을 옮겨 다니는 것은 하나의 손길(글의 되돌리기는 편집기가)
    root.addEventListener('focusin', ev => { const t = ev.target, k = H && inTh(ev); if (k) { if (!k.stay) H.mark(Thread.recAt(k.h)); return; } if (H && t.closest && t.closest('.zb-flow') && !t.closest('.zb-f, .zb-pt') && t.matches('[contenteditable], .zb-add')) H.mark(); });
    root.addEventListener('focusout', ev => { const t = ev.target, k = H && inTh(ev); if (k) { if (!k.stay) { Thread.commit(); H.unmark(); } return; } if (!H || !t.closest || !t.closest('.zb-flow') || t.closest('.zb-f, .zb-pt') || !t.matches('[contenteditable], .zb-add')) return; if (t.matches('.zb-add')) keepRow(t); H.unmark(); if (QL[t.dataset.zn] && !t.textContent.trim()) t.textContent = QL[t.dataset.zn]; if (t.closest('.zb-link') && t.dataset.zf === 'url') { const fl = t.closest('.zb-flow'); setTimeout(() => { if (H && fl.isConnected && !fl.contains(document.activeElement)) H.changed(fl.dataset.zs, { quiet: true }); }, 0); } });
    root.addEventListener('paste', ev => { const t = ev.target.closest && ev.target.closest('.zb-flow [contenteditable]'); if (!t || t.closest('.zb-f, .zb-pt, .th-ed') || t.hasAttribute('data-zrich')) return; ev.preventDefault(); document.execCommand('insertText', false, (ev.clipboardData || window.clipboardData).getData('text/plain').replace(/\s*\n+\s*/g, ' ')); });   // 꾸미는 글(data-zrich)은 fmt.js가 받음
    root.addEventListener('keydown', ev => {
      const t = ev.target; if (!H || !t.closest || !t.closest('.zb-flow') || t.closest('.zb-f, .zb-pt, .th-ed') || ev.isComposing || ev.keyCode === 229) return;
      if (t.matches('.zb-add') && ev.key === 'Enter') { ev.preventDefault(); const v = t.value.trim(), e = t.closest('.zb'), side = t.closest('.zb-flow').dataset.zs, id = e.dataset.zid; if (!v) return;
        t.value = ''; edit(side, id, (L, i, b) => putRow(b, v));
        const n = blockEl(side, id); if (n && $('.zb-add', n)) $('.zb-add', n).focus(); return; }
      if (t.isContentEditable && ev.key === 'Enter' && !t.hasAttribute('data-zrich')) { ev.preventDefault(); t.blur(); }
    });
    root.addEventListener('pointerdown', ev => { if (!H || !H.on() || !ev.target.closest) return; const g = ev.target.closest('.zb-flow .zb-grip'); if (g) { dragBlock(ev, g); return; } if (many && ev.target.closest('.zb-mbar [data-zm="move"]')) { dragBlock(ev, null); return; } const s = ev.target.closest('.zb-flow .zs'); if (s) { dragSt(ev, s); return; }
      if (ev.shiftKey && ev.target.closest('.zb-flow .zb')) { ev.preventDefault(); return; } if (ev.button === 0 && ev.pointerType !== 'touch' && ev.target.closest('.dx-pg') && !ev.target.closest('.zb, .zb-ins, .zb-rest, .zb-mbar, button, input, textarea, [contenteditable]')) marquee(ev); });
    root.addEventListener('mousedown', ev => { if (H && H.on() && ev.shiftKey && ev.target.closest && ev.target.closest('.zb-flow .zb')) ev.preventDefault(); });   // Shift+누르기가 글을 긁지 않게
  }
  // 할 일 · 꼬리표 · 표의 새 줄 — Enter 없이 떠나도 쓰던 줄은 남김(v11). 쪽을 다시 그리지 않고 그 줄만 끼움 — 떠나며 누른 단추가 사라지지 않게
  const putRow = (b, v) => { if (b.t === 'table') { if (arr(b.rows).length === 1 && !b.rows[0].k && !b.rows[0].v) b.rows = []; const m = /^([^:：]+)[:：]\s*(.*)$/.exec(v); (b.rows = arr(b.rows)).push(m ? { k: m[1].trim().slice(0, 40), v: m[2].slice(0, 400) } : { k: v.slice(0, 40), v: '' }); } else (b.items = arr(b.items)).push({ t: v.slice(0, 400) }); };
  function keepRow(t) {
    const v = t.value.trim(), e = t.closest('.zb'), fl = t.closest('.zb-flow'), side = fl && fl.dataset.zs, L = v && e && fl.isConnected ? H.list(side, true) : null, b = L && L.find(x => x.id === e.dataset.zid); if (!b) return;
    t.value = ''; putRow(b, v); H.changed(side, { soft: true }); const n = document.createElement('div'); n.innerHTML = inner(b, side); const R = $$('[data-zi]', n), D = $$('[data-zi]', e), put = r => { if (b.t === 'check') $('ol', e).append(r); else t.before(r); };
    if (D.length + 1 === R.length) put(R.pop()); else { D.forEach(x => x.remove()); R.forEach(put); } ['.zc-n', '.zc-bar'].forEach(k => { const x = $(k, e), y = $(k, n); if (x && y) x.innerHTML = y.innerHTML; });
  }
  // 책이 쪽을 다시 그린 뒤 — 고른 것의 도구 줄을 되살림
  const SCS = '.zb[class*=" sc-"] > .zsc, .zb-f[class*=" sc-"] [data-v]', scFade = x => { const m = x.scrollHeight - x.clientHeight, a = x.scrollTop; x.classList.toggle('sf-s', m > 2 && a > 2); x.classList.toggle('sf-e', m > 2 && a < m - 2); };
  function after() {
    if (!H || !H.root) return; $$(SCS, H.root).forEach(scFade); if (!H.on()) { clearSel(); return; }
    if (many) { const m = many; pickMany(m.side, m.ids); return; }
    if (selS) { const S0 = selS; if (stFind(S0.side, S0.bid, S0.sid)) selectSt(S0.side, S0.bid, S0.sid); else { selS = null; clearSel(); } }
    else if (sel) { if (find(selSide, sel) && blockEl(selSide, sel)) select(selSide, sel); else { sel = null; clearSel(); } }
  }
  // 책의 글쇠 길목(onKey)에서 먼저 물음 — 가져가면 true
  function key(ev, typing) {
    if (!H) return false; const k = String(ev.key).toLowerCase(), cm = (ev.ctrlKey || ev.metaKey) && !ev.altKey;
    if (cm && !ev.shiftKey && k === 'z' && !typing && (H.on() || H.can())) { ev.preventDefault(); ev.stopPropagation(); H.undo(); return true; } if (cm && !typing && (k === 'y' || (ev.shiftKey && k === 'z')) && H.canRe()) { ev.preventDefault(); ev.stopPropagation(); H.redo(); return true; } if (!H.on()) return false;
    if (cm && !ev.shiftKey && k === 'a' && !typing) { ev.preventDefault(); ev.stopPropagation(); pickMany(lastSide, (H.list(lastSide, false) || []).map(b => b.id)); return true; }
    if (typing || ev.ctrlKey || ev.metaKey || ev.altKey) return false;
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && (selS || sel || many)) { ev.preventDefault(); ev.stopPropagation(); if (many) manyAct('del'); else if (selS) stAct('del'); else { const f = find(selSide, sel); if (f) act(selSide, sel, isFrame(f.b) ? 'drop' : 'del'); } return true; }
    if (ev.key === 'Escape' && (selS || sel || many)) { ev.preventDefault(); ev.stopPropagation(); clearSel(); return true; }
    return false;
  }
  return { insertAt, filesAt, look, thAct, find, host: h => { const was = H; H = h; return was; }, PLAIN: /^(kick|h1|h2|lead|p|quote|side|note|check|quest|tags|table|link|th)$/, wire, ctx, flow, spotAt, after, clear, key, palette, stick, paper, putImage, putFiles, pasteHere, write, bare, filled, fitCrop, clean, plain, text, pics, paperCls, paperOn, hexIn, ruleHtml, RULES, ORN, NAME, uid, get sel() { return sel; }, get selS() { return selS; } };
})();
