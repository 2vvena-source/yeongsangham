/* ============================================================
   find.js · 찾기(v4.5 — 작가 12/9 13:51 고른 추천 ★1 ‘제목 · 채널 · 메모로 영상함 전체 → 누르면 그 자리로 반짝’ · 물음 그림 v45-question)
     창 = 작가 편집기 ‘문서 링크’ 창의 결(U.dialog — 찾기 칸 + 줄 .dlist · .drow, 작가 app.css) · 찾는 법 = 작가 Hangul.filter
       (앞부분 · 낱말 앞 · 가운데 차례 · 초성만 쳐도 — ㅎㄱ → 회귀). 편집기 파일(js/ed/hangul.js)은 처음 열 때 불러오고, 그 사이에는 글자 그대로 찾음.
     찾는 것: 영상함 · 스크랩존의 위젯(영상 · 링크 · 그림 · 파일 · 문서 · 글 위젯 · 텍스트 · 타래 · 이름 있는 그룹 상자) · 타래의 장(본줄 · 갈래 다) · 상자 줄.
       이름 = 제목 · 이름(먼저) / 다른 칸 = 채널 · 사이트 · 메모 · 설명 · 문서 첫 줄들(미리보기 글) · 글 위젯과 메모의 글 · 갈래 이름.
       문서 본문 전체는 찾지 않음(본문은 저장소에서 따로 불러야 함 — 미리보기 글까지).
     줄 = 작은 그림(레이어 창 줄 그림 그대로 — Layers.kdOf) · 제목 · 맞은 글 한 줄 · 있는 곳(다른 공간이면 공간 이름부터 · 타래 장이면 ‘› 타래 ‘이름’’).
       칸이 비었으면 최근에 담은 것 12개. 차례 = 맞는 정도(작가 Hangul) → 지금 보는 공간 → 다른 공간 → 상자 · 같으면 최근 것부터.
       찾은 것은 20개씩 — 맨 아래 ‘더 보기’를 누르면 20개 더(작가 12/10 01:28 ‘결과는 더보기를 누르면 더 볼 수 있게’ · 최근에 담은 것은 12개씩).
     여는 길 = 소분류 머리 줄 오른쪽 끝 ‘찾기’ 단추(작가 01:28 ‘이 줄 우측 끝에’ — canvas.js) · Ctrl+F(판에서 — 문서 창 · 편집기 · 글 칸에서는 브라우저 찾기 그대로). ↑ ↓ = 줄 고르기 · Enter = 고른 줄(처음엔 맨 위).
     누르면 = 창을 닫고 그 자리로(Canvas.goTo — 공간이 다르면 공간부터) · 반짝. 타래 장 = 타래 창의 그 장(갈래면 그 길로) · 닫아 둔 위젯 = 레이어 창의 그 줄을 반짝 · 상자 줄 = 상자를 열고 그 줄을 반짝.
   ============================================================ */
const Find = (() => {
  const { $, $$, esc } = U;
  const short = (s, n = 40) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const SPN = M.SPN;   // v8.0 이야기존도
  const PAGE = 20, RECENT = 12;   // 한 번에 보이는 줄(찾은 것 · 최근에 담은 것) — ‘더 보기’마다 그만큼 더
  let cur = null;   // 열린 창 { d, done, rows, at, lim }

  /* ---------- 찾을 것 모으기 ---------- */
  function placeOf(host) { const z = host && S.zones[host.zone], t = z && S.tabs[z.tab], p = t && S.pages[t.page]; return p ? { z, t, p, sp: M.pageSpace(p) } : null; }
  function pool() {
    const out = [];
    for (const i of Object.values(S.items)) {
      if (!i || i.trashed || !i.kind) continue;
      const page = Tarae.isPage(i), host = page ? S.items[i.tarae] : i;
      if (!host || host.trashed || !host.zone) continue;
      const pl = placeOf(host); if (!pl || M.hid('tab', pl.t)) continue;   // v9.10 잠긴 곳의 것은 찾기 · 타임라인에 안 나옴
      out.push(Object.assign({ id: i.id, i, host, page, at: i.createdAt || i.at || 0 }, pl));
    }
    for (const g of Object.values(S.groups || {})) {
      if (!g || g.trashed || !String(g.name || '').trim()) continue;
      const pl = placeOf(g); if (!pl || M.hid('tab', pl.t)) continue;
      out.push(Object.assign({ id: g.id, g, at: g.createdAt || 0 }, pl));
    }
    for (const b of M.boxRows()) out.push({ id: b.id, b, box: true, at: b.at || 0 });
    const here = M.space(), rank = r => (r.box ? 2 : r.sp === here ? 0 : 1);
    return out.sort((a, b) => rank(a) - rank(b) || (b.at || 0) - (a.at || 0));
  }
  // 이름(먼저 맞춤) · 다른 칸 — v9.5 라벨(#이름)도 다른 칸으로(위젯 · 장면 묶음은 장에 붙은 라벨까지)
  function namesOf(r) { const g = namesOf0(r); if (!r.box && !r.g && r.i && typeof Labels !== 'undefined') { const L = Labels.namesW(r.i); if (L.length) return { names: g.names, aliases: g.aliases.concat(L) }; } return g; }
  function namesOf0(r) {
    if (r.box) return Box.namesOf(r.b);   // v7.2 영상 · 링크 · 글 · 그림 줄
    if (r.g) return { names: [r.g.name || ''], aliases: [] };
    const i = r.i, K = i.kind, br = i.branch ? [i.branch] : [];
    if (K === 'video') return { names: [i.title || ''], aliases: [i.channel || '', i.memo || '', ...br] };
    if (K === 'link') return { names: [Scrap.title(i)], aliases: [Scrap.hostOf(i.url || ''), i.desc || '', i.memo || '', ...br] };
    if (K === 'image' || K === 'file') return { names: [i.name || ''], aliases: [i.memo || '', ...br] };
    if (K === 'doc') return { names: [i.name || ''], aliases: [(r.page ? i.dprev : i.prev) || '', ...br] };
    if (K === 'tarae') return { names: [i.name || ''], aliases: [] };
    if (K === 'mood') return { names: [i.name || '무드보드'], aliases: [...(i.pages || []).flatMap(p => (p && p.tiles) || []).map(t => (t && [t.cap, t.c].filter(Boolean).join(' ')) || ''), ...br] };   // v8.2 무드보드 — 칸 이름 · 색 코드
    if (K === 'kw') return { names: [i.name || '키워드 보관함'], aliases: [...(i.pages || []).flatMap(p => (p && p.tags) || []).map(t => (t && [t.t, t.n].filter(Boolean).join(' ')) || ''), ...br] };   // v8.3 키워드 · 메모
    if (K === 'chk') return { names: [i.name || '체크리스트'], aliases: [...(i.pages || []).flatMap(p => (p && p.items) || []).map(x => (x && x.t) || ''), ...br] };   // v8.3 체크리스트 항목
    if (K === 'quest') return { names: [i.name || '퀘스트'], aliases: [...(i.pages || []).flatMap(p => (p && p.qs) || []).map(q => (q && [q.t, q.b, q.td, q.n, q.r, q.p].filter(Boolean).join(' ')) || ''), ...br] };   // v8.3 퀘스트 — 제목 · 내용 · 보상 · 패널티
    if (K === 'snip') return { names: [i.name || '메모 보드'], aliases: [...(i.pages || []).flatMap(p => (p && p.rows) || []).map(r => (r && [r.t, r.n].filter(Boolean).join(' ')) || ''), ...br] };   // v8.2 메모 보드 — 줄 · 곁말
    if (K === 'book') return { names: [i.name || '책'], aliases: [...(i.cv || []).map(c => (c && [c.h, c.l].filter(Boolean).join(' ')) || ''), ...br] };   // v9.9 책 — 표지에 보이는 표제 · 한 줄
    if (K === 'text') return { names: [i.name || first(i.body)], aliases: [i.body || '', ...br] };   // 글 위젯 · 텍스트 · 메모 장(이름이 없으면 첫 줄이 이름)
    return { names: [Canvas.title(i)], aliases: [] };
  }
  const first = t => String(t || '').split('\n').map(x => x.trim()).find(Boolean) || '';
  const titleOf = r => r.box ? Box.nameOf(r.b) : r.g ? (r.g.name || '그룹') : r.page ? (Tarae.isMemo(r.i) ? Tarae.memoName(r.i) : Tarae.ptitle(r.i)) : r.i.kind === 'text' && !String(r.i.name || '').trim() && first(r.i.body) ? first(r.i.body) : Canvas.title(r.i);   // 이름 없는 글 위젯 · 텍스트 = 첫 줄
  // 글자 그대로 찾기(작가 Hangul이 오기 전 — 띄어쓰기 · 대소문자 무시)
  const flat = s => String(s || '').toLowerCase().replace(/\s+/g, '');
  function plainFilter(q, items, get) {
    const a = flat(q), out = [];
    items.forEach((it, k) => { const g = get(it); let s = -1; g.names.forEach(n => { const i = flat(n).indexOf(a); if (i >= 0) s = s < 0 ? (i ? 1 : 0) : Math.min(s, i ? 1 : 0); }); if (s < 0) g.aliases.forEach(n => { if (flat(n).includes(a)) s = s < 0 ? 4 : s; }); if (s >= 0) out.push({ it, s, k }); });
    return out.sort((x, y) => x.s - y.s || x.k - y.k).map(x => x.it);
  }
  const filter = (q, items) => (typeof Hangul !== 'undefined' && Hangul.filter ? Hangul.filter(q, items, namesOf) : plainFilter(q, items, namesOf));
  // 맞은 글 한 줄 — 이름이 맞았으면 첫 다른 칸, 다른 칸이 맞았으면 그 칸의 맞은 곳 둘레(글자 그대로 맞을 때만 굵게)
  function snipOf(r, q) {
    const g = namesOf(r), a = flat(q), tt = String(titleOf(r)).replace(/\s+/g, ' ').trim();
    const seq = g.aliases.map(x => { x = String(x || '').replace(/\s+/g, ' ').trim(); return tt && x.startsWith(tt) ? x.slice(tt.length).trim() : x; }).filter(Boolean);   // 메모 · 글은 첫 줄이 제목 — 그 뒤 글만
    const hit = q && !g.names.some(n => flat(n).includes(a)) ? seq.find(x => flat(x).includes(a)) : null;
    const t = hit || seq[0] || ''; if (!t) return '';
    if (!hit || !q) return esc(short(t, 60));
    const low = t.toLowerCase(), qq = String(q).trim().toLowerCase(), i = low.indexOf(qq);
    if (i < 0) return esc(short(t, 60));
    const s0 = Math.max(0, i - 18), s1 = Math.min(t.length, i + qq.length + 36);
    return `${s0 ? '…' : ''}${esc(t.slice(s0, i))}<b>${esc(t.slice(i, i + qq.length))}</b>${esc(t.slice(i + qq.length, s1))}${s1 < t.length ? '…' : ''}`;
  }
  function whereOf(r) {
    if (r.box) return '상자';
    const host = r.g || r.host, gp = !r.g && M.liveGroup(host);
    const sp = r.sp !== M.space() ? `${SPN[r.sp] || ''} › ` : '', at = `${r.p.name || ''} › ${r.t.name || ''}${M.zonesOf(r.t.id).length > 1 ? ` · ${r.z.name || ''}` : ''}${gp ? ` · ${gp.name || '그룹'}` : ''}`;
    let s = sp + at;
    if (r.page) { const V = Tarae.tree(r.host.id), h = V.lineOf.get(r.i.id), hd = h ? V.byId.get(h) : null; s = `${sp}타래 ‘${short(Tarae.nameOf(r.host), 12)}’${hd && hd.branch ? ` · 갈래 ‘${short(hd.branch, 10)}’` : ''} · ${at}`; }   // 타래의 장 — 타래 · 갈래 이름이 먼저(줄이 좁으면 뒤가 잘림)
    if ((r.g && r.g.hidden) || (!r.g && (host.hidden || (gp && gp.hidden)))) s += ' · 닫혀 있음';
    return s;
  }
  function iconOf(r) {
    if (r.box && !r.b.vid) return Layers.kdOf(r.b);   // v7.2 링크 · 글 · 그림 줄은 판의 그것과 같은 모양
    if (r.box) { const src = M.thumbSrc(r.b); return src ? `<span class="kd vb-kth"><img src="${esc(src)}" alt=""></span>` : `<span class="kd vb-kth vb-kph">${Canvas.PLAY}</span>`; }
    if (r.g) return `<span class="kd">${Icons.ui('folder', 'ic')}</span>`;
    if (r.page && Tarae.isMemo(r.i)) return `<span class="kd">${Icons.svg('memo', 'ic')}</span>`;
    return Layers.kdOf(r.i);
  }

  /* ---------- 창 ---------- */
  // 맞는 것 전부(줄 수는 draw가 W.lim까지)
  //   v5.0 st = 상태 칩(작가 12/12 12:29 ‘찾기에서 볼 것 · 보는 중 · 정리 중 · 다시 볼 것으로 분류’) — 'none'(볼 것) · 'ing' · 'sort' · 'again' = 그 상태의 영상(판 · 타래의 장)만.
  //   칸이 비었으면 그 상태의 영상 전부 — 언제 볼지를 정한 것이 먼저(가까운 날부터) · 나머지는 전처럼(지금 공간 → 최근 것)
  const stIs = (i, st) => !!i && When.isVid(i) && (st === 'none' ? !When.stOf(i) : When.stOf(i) === st);
  const byWhen = (a, b) => { const x = When.whenOf(a.i), y = When.whenOf(b.i); return x && y ? (x < y ? -1 : x > y ? 1 : 0) : x ? -1 : y ? 1 : 0; };
  function rowsFor(q, st) {
    let P = pool(); q = String(q || '').trim();
    if (st) { P = P.filter(r => !r.box && !r.g && stIs(r.i, st)); if (!q) return P.sort(byWhen); }
    return q ? filter(q, P) : P.filter(r => !r.box);
  }
  const SCHIP = [['', '전체'], ['none', '볼 것'], ['ing', '보는 중'], ['sort', '정리 중'], ['again', '다시 볼 것']];
  function draw() {
    if (!cur) return; const W = cur, inp = $('#f-q', W.d), list = $('.vb-fl', W.d), q = (inp && inp.value || '').trim(), step = q || W.st ? PAGE : RECENT;
    const all = rowsFor(q, W.st); if (!W.lim) W.lim = step;
    $$('.vb-fst button', W.d).forEach(b => { const on = b.dataset.s === (W.st || ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });   // v5.0 상태 칩
    W.rows = all.slice(0, W.lim); W.at = W.rows.length ? Math.min(W.at, W.rows.length - 1) : -1; if (W.at < 0 && W.rows.length) W.at = 0;
    const more = all.length - W.rows.length;
    const stn = W.st ? (SCHIP.find(c => c[0] === W.st) || ['', ''])[1] : '';
    $('.vb-fhd', W.d).textContent = q ? (all.length ? (stn ? `찾은 것 ${all.length}개 · ${stn}${more > 0 ? ` — ${W.rows.length}개까지` : ''}` : `찾은 것 ${all.length}개${more > 0 ? ` — ${W.rows.length}개 보는 중` : ''}`) : '') : stn ? (all.length ? `${stn} ${all.length}개${more > 0 ? ` — ${W.rows.length}개까지` : ''}` : '') : '최근에 담은 것';   // v5.0 상태 칩을 고르면 ‘…개 보는 중’ 대신 ‘…개까지’(상태 이름 ‘보는 중’과 헷갈리지 않게)
    const st = list.scrollTop;
    list.innerHTML = (W.rows.map((r, k) => { const tg = r.i ? When.tags(r.i) : { st: '', when: '' }; return `<button type="button" class="drow vb-frow${k === W.at ? ' on' : ''}" role="option" aria-selected="${k === W.at}" data-k="${k}">${iconOf(r)}<span class="vb-ft"><b>${tg.st}${esc(titleOf(r))}</b>${(() => { const s = snipOf(r, q); return s ? `<i>${s}</i>` : ''; })()}</span><small>${esc(whereOf(r))}${tg.when ? ` · <span class="vb-fwhen${tg.late ? ' late' : ''}">${esc(tg.when)}</span>` : ''}</small></button>`; }).join('')
      + (more > 0 ? `<button type="button" class="drow vb-fmore" data-a="more" title="${more}개가 더 있어요">${Icons.ui('chevron', 'ic')}<span>더 보기 — ${Math.min(step, more)}개 더${more > step ? ` (남은 것 ${more}개)` : ''}</span></button>` : ''))
      || `<div class="hint vb-fnone">${q ? (W.st ? `‘${stn}’ 영상 중에는 맞는 것이 없어요 — 위 칩에서 ‘전체’를 누르면 다 찾아요` : '맞는 것이 없어요 — 다른 낱말로, 또는 초성(ㅎㄱ)으로 찾아보세요') : W.st ? `‘${stn}’인 영상이 없어요` : '아직 담은 것이 없어요'}</div>`;
    if (W.keep) { list.scrollTop = st; W.keep = false; }   // ‘더 보기’ 뒤에는 보던 자리 그대로
    if (typeof Scrap !== 'undefined' && Scrap.wireIcon) Scrap.wireIcon(list);   // 사이트 그림이 안 오면 글자 표로(레이어 창과 같게)
    if (U.fades) U.fades();   // 넘치면 끝만 흐리게(작가 .dlist 그대로 — 스크롤 막대 없음)
  }
  function mark(k) {
    if (!cur || !cur.rows.length) return; const W = cur; W.at = Math.max(0, Math.min(W.rows.length - 1, k));
    $$('.vb-frow', W.d).forEach(b => { const on = +b.dataset.k === W.at; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); if (on) b.scrollIntoView({ block: 'nearest' }); });
  }
  function open() {
    if (cur) { const i = $('#f-q', cur.d); if (i) { i.focus(); i.select(); } return; }
    const W = { d: null, done: null, rows: [], at: 0, lim: 0, keep: false, st: '' }; cur = W;
    if (typeof Docs !== 'undefined' && Docs.ready && typeof Hangul === 'undefined') Docs.ready().then(() => { if (cur === W) draw(); }, () => {});   // 작가 Hangul(초성 · 낱말 앞) — 오면 다시 그림
    U.dialog({ title: '찾기', text: '모든 존 · 상자에서 — #라벨로도 · 누르면 그 자리로 가서 반짝여요', cls: 'vb-find', fields: [{ id: 'q', label: '찾기', placeholder: '제목 · 채널 · 메모 · 이름 — 초성(ㅎㄱ)도 돼요' }], body: `<div class="vb-fst" role="group" aria-label="상태로 보기">${SCHIP.map(([k, n]) => `<button type="button" data-s="${k}" aria-pressed="false">${k ? When.dot(k === 'none' ? '' : k) : ''}<span>${n}</span></button>`).join('')}</div><div class="vb-fhd"></div><div class="dlist vb-fl" role="listbox" aria-label="찾은 것"></div>`, ok: '가서 보기', focus: false, onMount: (d, done) => {
      W.d = d; W.done = done;
      { const bd = $('.dlg-body', d), f = $('.dlg-f', d); if (bd && f) f.after(bd); }   // 찾기 칸이 위 · 줄은 그 아래(작가 wb.js 문서 고르는 창 그대로)
      const inp = $('#f-q', d); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('spellcheck', 'false');
      inp.addEventListener('input', () => { W.at = 0; W.lim = 0; draw(); });   // 새로 치면 처음 20개부터
      inp.addEventListener('keydown', ev => {
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); ev.stopPropagation(); mark(W.at + (ev.key === 'ArrowDown' ? 1 : -1)); }
        else if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); ev.stopPropagation(); const r = W.rows[W.at]; if (r) go(r); }
      });
      $('.vb-fst', d).addEventListener('click', ev => { const b = ev.target.closest('button[data-s]'); if (!b) return; const s2 = b.dataset.s; W.st = W.st === s2 ? '' : s2; W.at = 0; W.lim = 0; draw(); inp.focus({ preventScroll: true }); });   // v5.0 상태 칩 — 한 번 더 누르면 전체
      $('.vb-fl', d).addEventListener('click', ev => {
        if (ev.target.closest('.vb-fmore')) { const q = ($('#f-q', d).value || '').trim(); W.lim = (W.lim || 0) + (q || W.st ? PAGE : RECENT); W.keep = true; draw(); inp.focus({ preventScroll: true }); return; }   // 더 보기 — 줄을 더 붙이고 찾기 칸으로(↑ ↓ · Enter 그대로)
        const b = ev.target.closest('.vb-frow'); if (!b) return; const r = W.rows[+b.dataset.k]; if (r) go(r);
      });
      draw(); setTimeout(() => { if (cur === W) inp.focus(); }, 0);
    } }).then(v => { const was = cur === W; if (was) cur = null; if (v && was) { const r = W.rows[W.at]; if (r) go(r, true); } });
  }
  function close() { if (cur && cur.done) cur.done(null); cur = null; }
  const flashRow = e => { if (!e) return; e.classList.remove('vb-fflash'); void e.offsetWidth; e.classList.add('vb-fflash'); setTimeout(() => e.classList.remove('vb-fflash'), 1800); e.scrollIntoView({ block: 'nearest' }); };
  // 그 자리로 — 창을 닫고(이미 닫혔으면 그대로) 공간 → 소분류 · 탭 → 그 위젯 반짝
  function go(r, closed) {
    if (!closed) close();
    if (r.box) { if (typeof Box === 'undefined' || !S.box[r.id]) return; Box.open(true); requestAnimationFrame(() => requestAnimationFrame(() => flashRow($(`#vbx .vbx-r[data-id="${CSS.escape(r.id)}"]`)))); return; }
    const host = r.g ? S.groups[r.id] : r.page ? S.items[r.host.id] : S.items[r.id]; if (!host) return;
    if (r.page && !Tarae.isPage(S.items[r.id])) return;
    const pl = placeOf(host); if (!pl) return;
    if (pl.sp !== M.space()) App.setSpace(pl.sp);   // 다른 공간이면 공간부터(그 공간이 기억한 자리 — 그다음 goTo가 그 탭으로)
    const gp = !r.g && M.liveGroup(host), hidden = r.g ? !!host.hidden : !!(host.hidden || (gp && gp.hidden));
    Canvas.goTo(r.id);
    if (hidden) setTimeout(() => {   // 닫아 둔 것 — 레이어 창의 그 줄(눈을 누르면 다시 보임)
      if (!UI.layers) Layers.open(true);
      requestAnimationFrame(() => flashRow($(`#wbl .wbl-r[data-id="${CSS.escape(r.page ? r.host.id : (gp && gp.hidden ? gp.id : r.id))}"]`)));
      U.toast(gp && gp.hidden ? '닫아 둔 그룹 안에 있어요 — 레이어 창에서 그룹 줄의 눈을 누르면 다시 보여요' : '닫아 둔 위젯이에요 — 레이어 창 줄의 눈을 누르면 다시 보여요', 3600);
    }, 80);
  }
  const isOpen = () => !!cur;
  // v4.12 같은 영상 알림(canvas.js sayPut · box.js 담기) — 위젯 · 타래 장 · 상자 줄 id → { where, go }.
  //   where = 이 창의 ‘있는 곳’ 글 그대로(닫혀 있음은 뺌 — 가면 레이어 창 알림이 말해 줌 · 상자 줄은 ‘상자’) · go = 그 자리로 반짝(폰은 상자가 판을 덮으니 닫고 감 — share.js와 같음)
  function same(id) {
    const r = pool().find(x => x.id === id) || null;
    const where = !r ? '어딘가' : r.box ? '상자' : whereOf(r).replace(/ · 닫혀 있음$/, '');
    const to = () => { if (!r) return; if (!r.box && UI.box && typeof Box !== 'undefined' && matchMedia('(max-width:760px)').matches) Box.open(false); go(r, true); };
    return { where, go: to };
  }
  return { open, close, isOpen, pool, rowsFor, go, filter, namesOf, titleOf, whereOf, same };   // v4.6 영상 시각 고르는 창(vtime.js)도 같은 모음 · 찾는 법 · 자리 글 · 가기
})();
