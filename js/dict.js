/* ============================================================
   dict.js · 훑어보기 = 사전 · 돌아보기(v9.8 — 견본 8 ‘도판이 있는 사전’: 작가 12/18 22:35 ‘잡지나 사전처럼 · 스타일리시하게’ · ‘그나마 낫네요 — 이렇게 진행 ·
             제목 아래 ①~⑩이 뭔지 모르겠다 → 작은 머리글을 붙일 것 · 내용은 전부 그 자리에서 고칠 수 있게’ · 12/23 15:43 ‘다시 만나기 말고 돌아보기’)
     책 한 권(두 쪽) — 왼쪽 = 표제어 쪽 · 오른쪽 = 도판과 풀이. 네 존 공통(차례의 ‘공용’ 타일 [사전] · [돌아보기]).
     사전: 표제어 = 라벨(붙인 것이 있는 라벨만 · 가나다) · 갈래 = 라벨 묶음(Labels.packList) · 뜻 = 라벨의 뜻 한 줄 ·
           항목 = 그 라벨을 붙인 장(k 'p') · 이어진 장면(k 'r') · 위젯(k 'w' — 영상 · 링크 · 그림 · 문서 · 조각글 …) · 핀은 그 장의 풀이 아래에 ·
           색인 = ㄱㄴㄷ(라벨이 없는 글자는 흐림) · ☞ 함께 붙인 라벨 · 넘기기(← → · 다 넘기면 다음 표제어) · 표제어 찾기 · 아무 데나 펴기 · 별표한 것만.
           그 자리에서 고침: 표제어(라벨 이름) · 뜻 · 장의 한 줄 · 왜 좋았나 · 내 글에 쓴다면(이어진 장면도) — 묶음 본문에 바로 저장(Shots.save).
     돌아보기: 메모해 둔 장 전부에서 오래 안 본 것부터(같은 주 안에서는 섞어서) 열 장 — 넘기면 그 장에 ‘다시 본 날’(p.sn · p.sc)이 남아 다음에는 뒤로 감.
     v9.8.1 돌아가는 길(작가 12/23 20:12 ‘장면 묶음 등으로 이동했을 때 원래 있던 사전으로 돌아가는 버튼’): 그림 · 쓴 곳 · 그 자리로 · 가서 보기로 사전을 떠나면 자리를 기억(BK — 표제어 · 장면 · 갈래 · 별표 / 돌아보기는 뽑아 둔 열 장과 본 표시까지)
       → 묶음 창 윗줄 [← 사전](shots.js .sx-dback) · 판 위 아래쪽 알약 [← 사전으로 돌아가기 ×](.dx-ret). 차례에서 새로 열면 잊음.
     v9.16 도판은 그림만(테두리 · 남는 띠 없음 — 높이가 그림을 따름) · 라벨을 붙인 위젯은 그 위젯이 가진 그림으로(wPic) · 그림이 없는 위젯은 빈 상자 없이.
     Dict.open({ mode: 'dict' | 'again', label }) · Dict.close() · Dict.leave() · Dict.back() · Dict.backLabel()
   ============================================================ */
Icons.UI.dict = '<path d="M12 6.6C10.2 5.2 7.9 4.8 4.5 5v13.2c3.4-.2 5.7.2 7.5 1.6 1.8-1.4 4.1-1.8 7.5-1.6V5c-3.4-.2-5.7.2-7.5 1.6zM12 6.6v13.2"/><path d="M7.2 9.4h2.2M7.2 12.4h2.2"/>';   // 사전(펼친 책)
Icons.UI.again = '<path d="M4.6 12a7.4 7.4 0 1 0 2.3-5.4"/><path d="M4.4 4.6v4h4"/><path d="M12 8.6V12l2.4 1.6"/>';   // 돌아보기(되감는 시계)
const Dict = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const fmt = n => Number(n || 0).toLocaleString('ko-KR');
  const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
  const num = i => (i < 20 ? CIRC[i] : `(${i + 1})`);
  const CHO = ['ㄱ', 'ㄱ', 'ㄴ', 'ㄷ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅂ', 'ㅅ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];   // 된소리는 예사소리 칸으로
  const TABS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ', 'A'];
  const choOf = s => { const c = String(s || '').charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 ? CHO[Math.floor((c - 0xAC00) / 588)] : 'A'; };
  const DAY = 864e5, SESS = 10;
  const KN = { video: '영상', link: '링크', image: '그림', file: '파일', doc: '문서', text: '글', tarae: '타래', shots: '장면 묶음' };
  let V = null;   // { root, mode, pack, star, heads, hi, ents, ei, pool, sess, si, seen:Set, end, t }
  let BK = null, pill = null;   // v9.8.1 돌아갈 자리 · 판 위의 알약

  /* ---------- 자료 ---------- */
  const isShots = w => typeof Shots !== 'undefined' && Shots.isShots(w);
  const liveW = () => Object.values(S.items).filter(w => w && w.kind && !w.trashed && S.zones[w.zone] && M.seen(w));   // v9.10 잠긴 곳의 것은 빠짐
  const whereW = w => { const z = S.zones[w.zone], t = z && S.tabs[z.tab], pg = t && S.pages[t.page]; return pg ? `${M.SPN[M.pageSpace(pg)]} › ${pg.name}` : ''; };
  const packName = l => { const g = Labels.groupOf(l); return g === 'mine' ? '내 라벨' : (Labels.packList().find(p => p.id === g) || { n: '내 라벨' }).n; };
  // 표제어 — 붙인 것이 있는 라벨(장 · 흐름은 묶음의 lbs, 위젯은 lb)
  function headsOf(pack = V && V.pack) {
    const cnt = {}; liveW().forEach(w => { if (isShots(w)) Object.keys(w.lbs || {}).forEach(id => { cnt[id] = (cnt[id] || 0) + (w.lbs[id] || 0); }); Labels.ofW(w).forEach(id => { cnt[id] = (cnt[id] || 0) + 1; }); });
    let L = Labels.all().filter(l => cnt[l.id]); if (pack) L = L.filter(l => Labels.groupOf(l) === pack);
    return L.map(l => ({ l, n: cnt[l.id] })).sort((a, b) => U.koSort(a.l.n, b.l.n));
  }
  async function entsOf(lid) {
    const out = [], ws = liveW().sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    for (const w of ws) {
      if (!isShots(w) || !(w.lbs && w.lbs[lid])) continue; const b = await Shots.load(w.id); if (!b) continue;
      b.pages.forEach((p, i) => { if ((p.lb || []).includes(lid)) out.push({ k: 'p', w, b, p, i }); });
      (b.runs || []).forEach(r => { if ((r.lb || []).includes(lid)) out.push({ k: 'r', w, b, r }); });
    }
    ws.forEach(w => { if (Labels.ofW(w).includes(lid)) out.push({ k: 'w', w }); });
    return V && V.star ? out.filter(e => e.k === 'p' && e.p.st) : out;
  }
  const runPages = e => e.b.pages.filter(p => e.r.ps.includes(p.id));
  const runRange = e => { const ix = runPages(e).map(p => e.b.pages.indexOf(p) + 1); return ix.length ? (ix[0] === ix[ix.length - 1] ? `${ix[0]}쪽` : `${ix[0]}–${ix[ix.length - 1]}쪽`) : ''; };
  const lineOf = e => (e.k === 'p' ? e.p.t || '' : e.k === 'r' ? e.r.t || '' : (typeof Canvas !== 'undefined' ? Canvas.title(e.w) : e.w.name) || '');
  const whyOf = e => (e.k === 'p' ? e.p.y || '' : e.k === 'r' ? e.r.y || '' : e.w.memo || e.w.prev || e.w.body || '');
  const srcOf = e => (e.k === 'p' ? `「${e.w.name || '장면 묶음'}」 ${e.i + 1}번째 장${e.p.s ? ' · ' + e.p.s : ''}` : e.k === 'r' ? `「${e.w.name || '장면 묶음'}」 이어진 장면 ${runRange(e)}` : `${KN[e.w.kind] || '위젯'} · ${whereW(e.w)}`);
  // 돌아보기 — 메모해 둔 장 전부(묶음의 m > 0)에서 오래 안 본 것부터 · 같은 주 안에서는 섞어서
  async function poolOf() {
    const out = [], now = Date.now();
    for (const w of liveW()) { if (!isShots(w) || !(w.m > 0)) continue; const b = await Shots.load(w.id); if (!b) continue; b.pages.forEach((p, i) => { if (Shots.noted(p)) out.push({ k: 'p', w, b, p, i, last: p.sn || p.at || w.createdAt || 0, r: Math.random() }); }); }
    out.forEach(e => { e.wk = Math.floor(Math.max(0, now - e.last) / (7 * DAY)); });
    return out.sort((a, b) => b.wk - a.wk || a.r - b.r);
  }
  const span = t => { const d = Math.floor((Date.now() - t) / DAY); return d <= 0 ? '오늘' : d < 60 ? `${fmt(d)}일` : `${fmt(Math.round(d / 30))}달`; };
  const agoText = e => (e.sn0 ? (span(e.sn0) === '오늘' ? '오늘 다시 본 장면' : `${span(e.sn0)} 만에 다시`) : e.at0 ? (span(e.at0) === '오늘' ? '오늘 적은 장면 — 처음 돌아봄' : `적은 지 ${span(e.at0)} — 처음 돌아봄`) : '처음 돌아봄');

  /* ---------- 저장 — 그 자리에서 고친 것 ---------- */
  function commit() {
    if (!V) return; clearTimeout(V.t); V.t = 0; const e = cur(); const r = V.root;
    if (V.mode === 'dict') { const h = V.heads[V.hi], df = $('.dx-df', r); if (h && df && !df.readOnly && df.value.trim() !== (h.l.d || '')) Labels.setLabel(h.l.id, { d: df.value }); }
    if (!e || e.k === 'w') return; const o = e.k === 'p' ? e.p : e.r, t = $('.dx-t', r), y = $('.dx-y', r), u = $('.dx-u', r); if (!t || !y || !u || t.dataset.e !== eid(e)) return;
    const nv = { t: t.value.replace(/\s*\n+\s*/g, ' ').trim(), y: y.value.replace(/\s+$/, ''), u: u.value.replace(/\s+$/, '') }; let ch = false;
    ['t', 'y', 'u'].forEach(k => { if ((o[k] || '') !== nv[k]) { if (nv[k]) o[k] = nv[k]; else delete o[k]; ch = true; } });
    if (ch) { o.at = Date.now(); Shots.save(e.w.id); }
  }
  const later = () => { if (!V) return; clearTimeout(V.t); V.t = setTimeout(commit, 700); };
  const eid = e => (e ? (e.k === 'p' ? e.w.id + '/' + e.p.id : e.k === 'r' ? e.w.id + '/r' + e.r.id : 'w/' + e.w.id) : '');
  const cur = () => (!V ? null : V.mode === 'again' ? (V.end ? null : V.sess[V.si] || null) : V.ents[V.ei] || null);

  /* ---------- 그리기 ---------- */
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
  const fadeY = e => { if (!e) return; const max = e.scrollHeight - e.clientHeight, a = e.scrollTop; e.classList.toggle('sf-s', max > 2 && a > 2); e.classList.toggle('sf-e', max > 2 && a < max - 2); };
  const thumb = (e, p) => `<img src="${esc(Shots.turl(e.w.id, p))}" alt="" draggable="false" decoding="async">`;
  function plateOf(e) {
    if (e.k === 'p') return `<button type="button" class="dx-plate" data-go title="묶음에서 이 장 열기 — 원본으로 크게">${thumb(e, e.p)}</button>`;
    if (e.k === 'r') { const P = runPages(e); return `<button type="button" class="dx-plate run" data-go title="묶음에서 이 흐름 열기">${P.slice(0, 4).map(p => `<i>${thumb(e, p)}</i>`).join('')}${P.length > 4 ? `<em>+${fmt(P.length - 4)}</em>` : ''}</button>`; }
    const x = wPic(e.w); return x ? `<button type="button" class="dx-plate w" data-go title="그 자리로 가기"><img ${x.src ? `src="${esc(x.src)}"` : `data-bl="${esc(x.b)}"`} alt="" draggable="false" decoding="async"></button>` : '';   // v9.16 그림이 없는 위젯은 빈 상자 없이 바로 제목부터
  }
  // v9.16 위젯 도판 = 그 위젯이 가진 그림(영상 썸네일 · 그림 · 링크의 대표 그림 · 그림 파일 · 묶음의 첫 장 · 타래의 첫 장) — { src } 또는 아직 안 불러온 그림이면 { b }
  function wPic(w) {
    const p = w && w.kind === 'tarae' && typeof Tarae !== 'undefined' ? Tarae.pages(w.id)[0] : w; if (!p) return null;
    if (p.kind === 'video') { const s = M.thumbSrc(p); return s ? { src: s } : null; }
    if (p.kind === 'image' && p.blob) { const s = Scrap.cached(p.blob); return s ? { src: s } : { b: p.blob }; }
    if (p.kind === 'link') return p.image && Scrap.okUrl(p.image) ? { src: p.image } : null;
    if (p.kind === 'file') return /^image\//.test(p.type || '') && p.url && p.state !== 'up' ? { src: p.url } : null;
    if (p.kind === 'shots') { const s = Shots.coverUrl(p); return s ? { src: s } : null; }
    return null;
  }
  function sheet(e, head, n, total) {   // 오른쪽 — 도판과 풀이
    const pg = $('.dx-pg.r', V.root);
    if (!e) { pg.innerHTML = `<div class="dx-rh"><i>도판과 풀이</i><span></span></div><div class="dx-none">${ic('dict')}<b>${V.mode === 'again' ? '돌아볼 장면이 아직 없어요' : '아직 펼칠 장면이 없어요'}</b><span>${V.mode === 'again' ? '메모를 적어 둔 장면이 생기면, 그 그림과 메모가 이 쪽에 펼쳐져요' : '장면 묶음에서 장마다 메모를 적고 라벨을 붙이면 여기에 사전처럼 모여요'}</span></div>`; return; }
    const o = e.k === 'p' ? e.p : e.k === 'r' ? e.r : null, pins = e.k === 'p' ? Shots.pinsOf(e.p).filter(q => q && (q.t || q.d)) : [], us = e.k === 'p' ? Shots.usedOf(e.p) : [];
    const seen = e.k === 'p' && e.p.sn ? ` · ${Shots.dayText(e.p.sn)} 다시 봄` : '';
    pg.innerHTML = `<div class="dx-rh"><i>도판과 풀이</i><span>${esc(head)}</span></div>${plateOf(e)}
      <div class="dx-cap2"><b>도판 ${num(n)}</b><span>${esc(srcOf(e))}${seen}</span><button type="button" class="dx-go" data-go>${ic('out')}<span>${e.k === 'w' ? '그 자리로' : '묶음에서 열기'}</span></button></div>
      ${o ? `<textarea class="dx-t" rows="1" maxlength="120" data-e="${esc(eid(e))}" placeholder="한 줄로 — 무엇이 좋았나" aria-label="한 줄">${esc(o.t || '')}</textarea>
      <div class="dx-cols"><div><h6 class="dx-cap">왜 좋았나</h6><textarea class="dx-y" rows="3" placeholder="무엇이 마음을 움직였는지, 구체적으로" aria-label="왜 좋았나">${esc(o.y || '')}</textarea></div>
        <aside><h6>내 글에 쓴다면</h6><textarea class="dx-u" rows="2" placeholder="내 작품의 어느 장면에, 어떻게" aria-label="내 글에 쓴다면">${esc(o.u || '')}</textarea></aside></div>`
      : `<h2 class="dx-wt">${esc(lineOf(e) || KN[e.w.kind] || '')}</h2>${whyOf(e) ? `<p class="dx-wp">${esc(String(whyOf(e)).slice(0, 600))}</p>` : ''}`}
      ${pins.length ? `<h6 class="dx-cap">핀 메모<em>그림 위에 짚어 둔 자리</em></h6><ol class="dx-pins">${pins.map((q, i) => { const d = Shots.pinText(q); return `<li><b>${i + 1}</b><span>${esc(q.t || '')}${d ? `<i>${esc(d.slice(0, 220))}${d.length > 220 ? '…' : ''}</i>` : ''}</span></li>`; }).join('')}</ol>` : ''}
      <div class="dx-ft">${us.length ? `<span class="dx-usl">${Icons.svg('three', 'ic')}내 작품에 보냄</span>${us.map(u => `<button type="button" class="dx-usb" data-w="${esc(u.w)}" title="그 영감 카드로 가기">${esc(Shots.usedPath(u.w))}</button>`).join('')}` : ''}<span class="dx-sp"></span>${e.k === 'p' && typeof Book !== 'undefined' ? `<button type="button" class="dx-bkin" title="이 장을 책(사전 · 잡지 · 인물 잡지 …)의 한 장으로 — 글은 베껴 담고, 온 곳으로 가는 길이 남아요">${ic('bookw')}<span>책에 담기</span></button>` : ''}${e.k === 'p' ? `<button type="button" class="dx-mine" title="이 장을 이야기존 작품의 영감 카드로 — 어느 화에 놓을지 골라요">${Icons.svg('three', 'ic')}<span>내 작품으로</span></button>` : ''}</div>`;
    $$('img[data-bl]', pg).forEach(i => Scrap.blob(i.dataset.bl).then(d => { if (!i.isConnected) return; if (d) { i.src = d; i.onload = () => fadeY(pg); } else i.closest('.dx-plate').remove(); }));
    $$('.dx-plate img', pg).forEach(i => { if (!i.complete) i.addEventListener('load', () => fadeY(pg), { once: true }); });
    $$('textarea', pg).forEach(grow); pg.scrollTop = 0; fadeY(pg);
  }
  function paintDict() {
    const r = V.root, L = $('.dx-pg.l', r), h = V.heads[V.hi];
    if (!h) {
      L.innerHTML = `<div class="dx-rh"><span>훑어보기</span><i></i></div><div class="dx-none">${ic('tag')}<b>${V.star ? '별표한 장면에 붙인 라벨이 없어요' : V.pack ? '이 갈래에는 아직 붙인 라벨이 없어요' : '아직 라벨을 붙인 장면이 없어요'}</b><span>${V.star || V.pack ? '위의 단추를 풀면 전부 보여요' : '장면 묶음의 메모 칸에서 [＋ 라벨]로 붙이면, 라벨 하나가 사전의 낱말 하나가 돼요'}</span></div>`;
      sheet(null); paintTurn(); paintTabs(); return;
    }
    const E = V.ents, co = {}; E.forEach(e => { const ids = e.k === 'p' ? e.p.lb : e.k === 'r' ? e.r.lb : Labels.ofW(e.w); (ids || []).forEach(id => { if (id !== h.l.id && Labels.byId(id)) co[id] = (co[id] || 0) + 1; }); });
    const see = Object.keys(co).sort((a, b) => co[b] - co[a]).slice(0, 6), bundles = new Set(E.filter(e => e.k !== 'w').map(e => e.w.id)).size;
    L.innerHTML = `<div class="dx-rh"><span>${esc(packName(h.l))}</span><i>${choOf(h.l.n) === 'A' ? 'A–Z · 숫자' : choOf(h.l.n)}</i></div>
      <div class="dx-hw"><h1 class="dx-h1" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="표제어 — 라벨 이름(누르면 바로 고쳐요)" title="누르면 라벨 이름을 바로 고쳐요 — 붙어 있던 곳 전부에 그대로">${esc(h.l.n)}</h1><span>「라벨」</span><em>${V.star ? '별표한 ' : ''}장면 ${fmt(E.length)}${bundles ? ` · 묶음 ${fmt(bundles)}에서` : ''}</em></div>
      <h6 class="dx-cap">뜻<em>이 라벨이 나에게 무엇인지</em></h6>
      <textarea class="dx-df" rows="1" maxlength="80" placeholder="한 줄로 적어 두면 붙일 때마다 같이 보여요" aria-label="뜻">${esc(h.l.d || '')}</textarea>
      <h6 class="dx-cap">이 라벨을 붙인 장면<em>누르면 오른쪽에 펼쳐져요</em></h6>
      <ol class="dx-ol">${E.map((e, i) => `<li><button type="button" data-i="${i}" class="${i === V.ei ? 'on' : ''}"${i === V.ei ? ' aria-current="true"' : ''}><b>${num(i)}</b><span>${e.k === 'r' ? `<i class="k">이어진 장면</i>` : e.k === 'w' ? `<i class="k">${esc(KN[e.w.kind] || '위젯')}</i>` : ''}${esc(lineOf(e) || String(whyOf(e)).split('\n')[0].slice(0, 60) || '(한 줄 없음)')} <cite>¶ ${esc(srcOf(e))}</cite></span></button></li>`).join('')}</ol>
      ${see.length ? `<div class="dx-see">☞ 함께 붙인 라벨 ${see.map(id => `<button type="button" data-l="${esc(id)}">${esc(Labels.byId(id).n)}</button>`).join('<i>,</i> ')}</div>` : ''}`;
    $$('textarea', L).forEach(grow); fadeY(L);
    sheet(V.ents[V.ei] || null, `${h.l.n} ${num(V.ei)} / ${num(Math.max(0, E.length - 1))}`, V.ei, E.length);
    paintTurn(); paintTabs();
  }
  function paintAgain() {
    const r = V.root, L = $('.dx-pg.l', r), S0 = V.sess, d = new Date();
    if (!S0.length) { L.innerHTML = `<div class="dx-rh"><span>돌아보기</span><i></i></div><div class="dx-none">${ic('again')}<b>돌아볼 장면이 아직 없어요</b><span>장면 묶음에서 장마다 ‘한 줄 · 왜 좋았나’를 적어 두면, 여기서 오래 안 본 것부터 다시 보여 줘요</span></div>`; sheet(null); paintTurn(); paintTabs(); return; }
    const done = S0.filter(e => V.seen.has(eid(e))).length;
    L.innerHTML = `<div class="dx-rh"><span>돌아보기</span><i>${d.getMonth() + 1}월 ${d.getDate()}일</i></div>
      <div class="dx-hw"><h1 class="dx-h1 ro">돌아보기</h1><em>메모해 둔 장면 ${fmt(V.pool.length)}장 가운데</em></div>
      <p class="dx-df ro">예전에 적어 둔 장면을 오래 안 본 것부터, 섞어서 한 장씩. 넘기면 그 장에 ‘다시 본 날’이 남아 다음에는 뒤로 가요.</p>
      <h6 class="dx-cap">이번에 돌아볼 장면<em>${fmt(done)} / ${fmt(S0.length)} 봄</em></h6>
      <ol class="dx-ol one">${S0.map((e, i) => { const ok = V.seen.has(eid(e)); return `<li><button type="button" data-i="${i}" class="${!V.end && i === V.si ? 'on' : ''}${ok ? ' ok' : ''}"><b>${ok ? ic('check') : num(i)}</b><span>${esc(lineOf(e) || String(whyOf(e)).split('\n')[0].slice(0, 60) || '(한 줄 없음)')} <cite>¶ ${esc(agoText(e))} · 「${esc(e.w.name || '장면 묶음')}」</cite></span></button></li>`; }).join('')}</ol>
      <div class="dx-see"><button type="button" class="dx-more">${ic('again')}<span>다른 장면으로 다시 뽑기</span></button></div>`;
    fadeY(L);
    if (V.end) { $('.dx-pg.r', r).innerHTML = `<div class="dx-rh"><i>돌아보기</i><span></span></div><div class="dx-none end">${ic('check')}<b>오늘은 여기까지 — ${fmt(done)}장을 돌아봤어요</b><span>본 장면에는 오늘 날짜가 남았어요. 다음에는 아직 안 본 것부터 나와요</span><button type="button" class="ibtn primary dx-more">${ic('again')}<span>다른 장면으로 한 번 더</span></button></div>`; }
    else { const e = S0[V.si]; sheet(e, agoText(e), V.si, S0.length); }
    paintTurn(); paintTabs();
  }
  function paintTurn() {
    const r = V.root, pos = $('.dx-pos', r), hint = $('.dx-hint', r), pv = $('.dx-prev', r), nx = $('.dx-next', r);
    if (V.mode === 'again') {
      const n = V.sess.length; pos.textContent = !n ? '' : V.end ? `${num(n - 1)} / ${num(n - 1)}` : `${num(V.si)} / ${num(n - 1)}`;
      hint.textContent = !n ? '' : V.end ? '다 봤어요' : V.si === n - 1 ? '→ 로 넘기면 끝 — 이 장에도 다시 본 날이 남아요' : '← →로 넘겨요 — 넘긴 장에 다시 본 날이 남아요';
      pv.disabled = !n || (!V.end && V.si === 0); nx.disabled = !n || V.end; return;
    }
    const h = V.heads[V.hi], n = V.ents.length, nh = V.heads[V.hi + 1];
    pos.textContent = h && n ? `${h.l.n} ${num(V.ei)} / ${num(n - 1)}` : '';
    hint.textContent = !h ? '' : nh ? `← →로 넘기고, 다 넘기면 다음 표제어 ‘${nh.l.n}’로` : '← →로 넘겨요 — 마지막 표제어예요';
    pv.disabled = !h || (V.hi === 0 && V.ei <= 0); nx.disabled = !h || (!nh && V.ei >= n - 1);
  }
  function paintTabs() {
    const tb = $('.dx-tabs', V.root); tb.hidden = V.mode !== 'dict'; if (tb.hidden) return;
    const has = new Set(V.heads.map(h => choOf(h.l.n))), on = V.heads[V.hi] ? choOf(V.heads[V.hi].l.n) : '';
    tb.innerHTML = TABS.map(c => `<button type="button" data-c="${c}" class="${c === on ? 'on' : ''}${has.has(c) ? '' : ' no'}"${has.has(c) ? '' : ' disabled'} title="${c === 'A' ? '영문 · 숫자로 시작하는 표제어' : c + '으로 시작하는 표제어'}${has.has(c) ? '' : ' — 없음'}">${c === 'A' ? 'A' : c}</button>`).join('');
  }
  function paintBar() {
    const r = V.root, dict = V.mode === 'dict';
    $$('.dx-mode button', r).forEach(b => { const o = b.dataset.m === V.mode; b.classList.toggle('on', o); b.setAttribute('aria-pressed', String(o)); });
    $('.dx-sub', r).textContent = dict ? '내가 모은 장면으로 엮은 사전' : '예전에 적어 둔 장면을 다시';
    $$('.dx-only', r).forEach(b => { b.hidden = !dict; });
    const pk = $('.dx-pack', r), pl = V.pack ? (V.pack === 'mine' ? { n: '내 라벨' } : Labels.packList().find(p => p.id === V.pack)) : null; $('span', pk).textContent = pl ? pl.n : '갈래 전부'; pk.classList.toggle('on', !!pl);
    const st = $('.dx-star', r); st.classList.toggle('on', !!V.star); st.setAttribute('aria-pressed', String(!!V.star));
  }
  // 별표한 것만 — 별표한 장이 있는 표제어만 남김
  async function starHeads() { const out = []; for (const h of headsOf()) { const E = await entsOf(h.l.id); if (E.length) out.push(h); } return out; }
  async function refresh(keep) {
    if (!V) return; const tk = ++V.tk;
    if (V.mode === 'again') { paintBar(); V.pool = await poolOf(); if (!V || V.tk !== tk) return; V.pool.forEach(e => { e.sn0 = e.p.sn || 0; e.at0 = e.p.at || 0; }); V.sess = V.pool.slice(0, SESS); V.si = 0; V.seen = new Set(); V.end = false; paintAgain(); return; }
    const id = keep && V.heads[V.hi] ? V.heads[V.hi].l.id : V.want || null; V.want = null;
    let H = headsOf(); if (V.star) { H = await starHeads(); if (!V || V.tk !== tk) return; }
    V.heads = H; const k = id ? H.findIndex(h => h.l.id === id) : -1; V.hi = k >= 0 ? k : 0;
    const h = H[V.hi]; V.ents = h ? await entsOf(h.l.id) : []; if (!V || V.tk !== tk) return;
    V.ei = keep ? Math.max(0, Math.min(V.ents.length - 1, V.ei || 0)) : 0;
    if (V.wantE) { const k2 = V.ents.findIndex(e => eid(e) === V.wantE); if (k2 >= 0) V.ei = k2; V.wantE = null; }
    paintBar(); paintDict();
  }
  async function goHead(hi, ei) {
    commit(); const H = V.heads; hi = Math.max(0, Math.min(H.length - 1, hi)); const h = H[hi], tk = ++V.tk; if (!h) return;
    const E = await entsOf(h.l.id); if (!V || V.tk !== tk) return; V.hi = hi; V.ents = E; V.ei = ei === 'last' ? Math.max(0, E.length - 1) : Math.max(0, Math.min(E.length - 1, ei || 0)); paintDict();
  }
  function markSeen(e) { if (!e || e.k !== 'p' || V.seen.has(eid(e))) return; V.seen.add(eid(e)); e.p.sn = Date.now(); e.p.sc = (e.p.sc || 0) + 1; Shots.save(e.w.id); }
  function turn(d) {
    if (!V) return;
    if (V.mode === 'again') {
      const n = V.sess.length; if (!n) return; commit();
      if (d > 0) { if (V.end) return; markSeen(V.sess[V.si]); if (V.si >= n - 1) V.end = true; else V.si++; }
      else { if (V.end) V.end = false; else if (V.si > 0) V.si--; else return; }
      paintAgain(); return;
    }
    const n = V.ents.length;
    if (d > 0) { if (V.ei < n - 1) { commit(); V.ei++; paintDict(); } else if (V.hi < V.heads.length - 1) goHead(V.hi + 1, 0); }
    else if (V.ei > 0) { commit(); V.ei--; paintDict(); } else if (V.hi > 0) goHead(V.hi - 1, 'last');
  }
  async function findHead(b) {
    const H = V.heads, r = b.getBoundingClientRect(); if (!H.length) return; const items = [{ header: '표제어 찾기' }]; let g = '';
    H.slice().sort((a, z) => U.koSort(packName(a.l), packName(z.l)) || U.koSort(a.l.n, z.l.n)).forEach(h => { const pn = packName(h.l); if (pn !== g) { g = pn; items.push({ header: pn }); } items.push({ id: h.l.id, label: h.l.n, hint: `${fmt(h.n)}`, on: V.heads[V.hi] === h }); });
    const pick = await U.menu(items, Math.max(8, r.right - 260), r.bottom + 4); if (!pick || !V) return; const k = V.heads.findIndex(h => h.l.id === pick); if (k >= 0) goHead(k, 0);
  }
  async function packMenu(b) {
    const r = b.getBoundingClientRect(), used = new Set(headsOf(null).map(h => Labels.groupOf(h.l)));
    const items = [{ header: '갈래 — 라벨 묶음이 사전의 갈래' }, { id: '*', label: '갈래 전부', on: !V.pack }].concat(Labels.packList().filter(p => used.has(p.id)).map(p => ({ id: p.id, label: p.n, on: V.pack === p.id })), used.has('mine') ? [{ id: 'mine', label: '내 라벨', on: V.pack === 'mine' }] : []);
    const pick = await U.menu(items, Math.max(8, r.left), r.bottom + 4); if (!pick || !V) return; V.pack = pick === '*' ? null : pick; refresh(false);
  }
  function go(e) {
    if (!e) return; commit(); const w = e.w;
    if (e.k === 'w') { leave(); if (typeof Canvas !== 'undefined') Canvas.goTo(w.id); return; }
    const pid = e.k === 'p' ? e.p.id : (runPages(e)[0] || {}).id; leave(); Shots.open(w.id, pid);
  }

  /* ---------- 여닫기 ---------- */
  function onKey(ev) {
    if (!V || document.querySelector('body > .menu') || $$('.backdrop').some(b => b !== V.root)) return;
    const t = ev.target, typing = !!(t && t.matches && t.matches('input, textarea, [contenteditable]'));
    if (ev.key === 'Escape') { if (ev.isComposing || ev.keyCode === 229) return; ev.preventDefault(); ev.stopPropagation(); if (typing) { t.blur(); $('.dx', V.root).focus({ preventScroll: true }); } else close(); return; }
    if (typing) { if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229 && t.matches('.dx-h1, .dx-t')) { ev.preventDefault(); t.blur(); } return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') { ev.preventDefault(); turn(1); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); turn(-1); }
  }
  // v9.8.1 돌아가는 길 — 떠날 때 자리를 적어 두고(leave), 돌아오면 그 자리에서 다시 펼침(back)
  function leave() {
    if (!V) return; commit(); const e = cur();
    BK = { mode: V.mode, pack: V.pack, star: V.star, lid: V.mode === 'dict' && V.heads[V.hi] ? V.heads[V.hi].l.id : null, eid: eid(e), pool: V.pool, sess: V.sess, si: V.si, seen: V.seen, end: V.end };
    close(); showPill();
  }
  const backLabel = () => (BK ? (BK.mode === 'again' ? '돌아보기' : '사전') : '');
  function hidePill() { if (pill) { pill.remove(); pill = null; } }
  function showPill() {
    hidePill(); if (!BK) return; const lab = backLabel();
    pill = el(`<div class="dx-ret" role="status"><button type="button" class="dx-retb" title="보던 ${lab}${lab === '사전' ? '으' : ''}로 — 그 자리 그대로">${ic('back')}<span>${lab}${lab === '사전' ? '으' : ''}로 돌아가기</span></button><button type="button" class="dx-retx" aria-label="돌아갈 자리 잊기" title="닫기 — 돌아갈 자리를 잊어요">${ic('x')}</button></div>`);
    pill.addEventListener('click', ev => { if (ev.target.closest('.dx-retx')) { BK = null; hidePill(); } else if (ev.target.closest('.dx-retb')) back(); });
    document.body.appendChild(pill);
  }
  function back() {
    if (!BK) return; const b = BK; BK = null; hidePill();
    if (typeof Docs !== 'undefined' && Docs.win && Docs.win()) { try { Docs.close(); } catch (e) { /* */ } }   // 영감 카드 창을 보고 있었으면 닫고
    if (typeof Shots !== 'undefined' && Shots.view) Shots.close();
    open({ restore: b });
  }
  function open(o = {}) {
    if (typeof Shots === 'undefined' || typeof Labels === 'undefined') return; if (V) close();
    const rs = o.restore || null; if (!rs) { BK = null; hidePill(); }
    const root = el(`<div class="backdrop dx-bd"><div class="dx" role="dialog" aria-label="훑어보기 — 사전" tabindex="-1">
      <header class="dx-bar"><b class="dx-ti">훑어보기</b><span class="dx-sub"></span><span class="dx-sp"></span>
        <span class="seg dx-mode" role="group" aria-label="무엇을 볼까"><button type="button" data-m="dict" title="라벨을 낱말 삼아 — 내가 모은 장면으로 엮은 사전">${ic('dict')}<span>사전</span></button><button type="button" data-m="again" title="예전에 메모해 둔 장면을 오래 안 본 것부터 한 장씩 다시">${ic('again')}<span>돌아보기</span></button></span>
        <span class="dx-sp"></span>
        <button type="button" class="ibtn dx-pack dx-only" title="갈래 — 라벨 묶음으로 표제어를 추려요">${ic('layers')}<span>갈래 전부</span></button>
        <button type="button" class="ibtn dx-find dx-only" title="표제어 찾기 — 라벨 이름으로 바로">${ic('search')}<span>표제어 찾기</span></button>
        <button type="button" class="ibtn dx-rand dx-only" title="아무 데나 펴기 — 사전을 아무 쪽이나">${ic('swap')}<span>아무 데나 펴기</span></button>
        <button type="button" class="ibtn dx-star dx-only" aria-pressed="false" title="별표한 장면만">${ic('star')}<span>별표한 것만</span></button>
        <button type="button" class="ibtn dx-x" aria-label="닫기" title="닫기 (Esc)">${ic('x')}</button></header>
      <div class="dx-book"><section class="dx-pg l" aria-label="표제어"></section><section class="dx-pg r" aria-label="도판과 풀이"></section><nav class="dx-tabs" aria-label="색인"></nav></div>
      <footer class="dx-turn"><button type="button" class="dx-prev" aria-label="앞으로 넘기기" title="앞 (←)">${ic('back')}</button><i class="dx-pos"></i><button type="button" class="dx-next" aria-label="다음으로 넘기기" title="다음 (→ · 스페이스)">${ic('fwd')}</button><em class="dx-hint"></em></footer>
    </div></div>`);
    document.body.appendChild(root);
    V = { root, mode: o.mode === 'again' ? 'again' : 'dict', pack: null, star: false, heads: [], hi: 0, ents: [], ei: 0, pool: [], sess: [], si: 0, seen: new Set(), end: false, t: 0, tk: 0, want: o.label || null, wantE: null };
    if (rs) Object.assign(V, { mode: rs.mode, pack: rs.pack, star: rs.star, want: rs.lid, wantE: rs.eid });
    root.addEventListener('pointerdown', ev => { if (ev.target === root) close(); });
    root.addEventListener('click', ev => {
      const t = ev.target; if (!V) return;
      if (t.closest('.dx-x')) { close(); return; }
      { const mb = t.closest('.dx-mode button'); if (mb) { if (mb.dataset.m !== V.mode) { commit(); V.mode = mb.dataset.m; refresh(false); } return; } }
      if (t.closest('.dx-prev')) { turn(-1); return; } if (t.closest('.dx-next')) { turn(1); return; }
      if (t.closest('.dx-more')) { commit(); refresh(false); return; }
      { const b = t.closest('.dx-pack'); if (b) { packMenu(b); return; } } { const b = t.closest('.dx-find'); if (b) { findHead(b); return; } }
      if (t.closest('.dx-rand')) { if (V.heads.length) { const hi = Math.floor(Math.random() * V.heads.length); goHead(hi, 0).then(() => { if (V && V.ents.length > 1) { V.ei = Math.floor(Math.random() * V.ents.length); paintDict(); } }); } return; }
      if (t.closest('.dx-star')) { commit(); V.star = !V.star; refresh(true); return; }
      { const tb = t.closest('.dx-tabs button'); if (tb) { const k = V.heads.findIndex(h => choOf(h.l.n) === tb.dataset.c); if (k >= 0) goHead(k, 0); return; } }
      { const li = t.closest('.dx-ol button'); if (li) { commit(); const i = +li.dataset.i; if (V.mode === 'again') { V.end = false; V.si = i; paintAgain(); } else { V.ei = i; paintDict(); } return; } }
      { const sb = t.closest('.dx-see button[data-l]'); if (sb) { let k = V.heads.findIndex(h => h.l.id === sb.dataset.l); if (k < 0 && V.pack) { commit(); V.pack = null; V.want = sb.dataset.l; refresh(false); } else if (k >= 0) goHead(k, 0); return; } }
      if (t.closest('[data-go]')) { go(cur()); return; }
      { const ub = t.closest('.dx-usb'); if (ub) { const id = ub.dataset.w; if (S.items[id]) { commit(); leave(); Canvas.goTo(id); } return; } }
      if (t.closest('.dx-mine')) { const e = cur(); if (e && e.k === 'p') { commit(); Shots.sendMine(e.w.id, [e.p.id]); } return; }
      if (t.closest('.dx-bkin')) { const e = cur(); if (e && e.k === 'p' && typeof Book !== 'undefined') { commit(); Book.takeShots(e.w.id, [e.p.id]); } return; }   // v9.9 책에 담기
    });
    root.addEventListener('input', ev => { const t = ev.target; if (t.tagName === 'TEXTAREA') { grow(t); fadeY(t.closest('.dx-pg')); } if (t.matches && t.matches('.dx-t, .dx-y, .dx-u, .dx-df')) later(); });
    root.addEventListener('focusout', ev => {
      const t = ev.target; if (!V || !t.matches) return;
      if (t.matches('.dx-h1') && !t.classList.contains('ro')) { const h = V.heads[V.hi]; if (!h) return; const nv = t.textContent.replace(/\s+/g, ' ').trim(); if (nv === h.l.n) return; const er = Labels.setLabel(h.l.id, { n: nv }); if (er) { U.toast(er, 3200); t.textContent = h.l.n; return; } V.want = h.l.id; refresh(false).then(() => U.toast(`라벨 이름을 ‘${Labels.byId(h.l.id).n}’로 바꿨어요 — 붙어 있던 곳 전부에 그대로`, 3600)); }
      else if (t.matches('.dx-t, .dx-y, .dx-u, .dx-df')) commit();
    });
    $$('.dx-pg', root).forEach(p => p.addEventListener('scroll', () => fadeY(p), { passive: true }));
    document.addEventListener('keydown', onKey, true);
    $('.dx', root).focus({ preventScroll: true }); paintBar();
    if (rs && rs.mode === 'again' && rs.sess && rs.sess.length) { Object.assign(V, { pool: rs.pool || [], sess: rs.sess, si: Math.max(0, Math.min(rs.sess.length - 1, rs.si || 0)), seen: rs.seen || new Set(), end: !!rs.end }); paintAgain(); }   // 돌아보기 — 뽑아 둔 열 장과 본 표시 그대로
    else refresh(false);
  }
  function close() { if (!V) return; commit(); document.removeEventListener('keydown', onKey, true); V.root.remove(); V = null; if (typeof App !== 'undefined' && App.render) { /* 판의 묶음 위젯 수 · 꼬리표는 저장되면 스스로 다시 그려짐 */ } }
  document.addEventListener('shots-mine', () => { if (V) { if (V.mode === 'again') paintAgain(); else paintDict(); } });
  return { open, close, leave, back, backLabel, get view() { return V; } };
})();
