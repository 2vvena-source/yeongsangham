/* ============================================================
   board.js · 보드 — 작업대(자유 캔버스) 옆의 ‘정갈하게 보는 곳’. 작가 앱 작업실 견본 v7 · v7.1(wbboard.js)의 결 그대로:
     판 = 세로 줄(폭 300 이상 — 판 폭에 맞춰 늘어남 · 사이 24) × 24px 눈금 · 카드마다 제자리 bp { c: 줄, r: 눈금 }(작업대 자리 x · y와 따로) ·
     카드 키는 눈금에 맞춰 올림 · 한 줄 안에서 겹치면 아래 것이 밀려 내려감 · 빈 자리는 빈 채로(위로 당겨 채우지 않음) ·
     자리가 없는 카드(처음 · 막 올라온 것)는 가장 짧은 줄 끝 — 그 자리는 바로 적어 둠(되돌리기 기록 없이 — 겹친 차례 z처럼) · 좁은 화면에서 줄이 모자라면 마지막 줄로 모여 보임(자리는 그대로).
     모양은 작가 앱 css/wb.css의 ‘v7 보드’ · ‘v7.1 보드 격자’ 묶음 그대로(.wbgrid · .wbw.wbc · .wbg · .wbk · .wbb-empty) — 영상함 몫은 vbox.css 몇 줄.
   작가 12/13 01:28 v6.1 물음 답 ‘둘 다 가’:
     물음 1 가 — 구역에 놓인 것이 처음부터 전부 카드(작업대에서 닫아 둔 것만 빠짐 · 카드의 X = 보드에서만 내리기 nob · 레이어 창의 눈으로 다시 올림)
     물음 2 가 — 그룹 = 카드 한 장(그룹 색 머리 + 안의 것 한 줄씩 · 줄을 누르면 그 자리에서 펼쳐져 위젯 몸 그대로 — 펼침은 이 기기만 UI.bopen)
   이렇게 둬요(물음 그림과 같이 보낸 것): 주소 줄 [작업대]를 끄면 보드 · 다시 누르면 작업대(소분류마다 · 이 기기만 UI.forms) · 카드 몸 = 작업대 위젯 몸(Canvas.widgetEl) ·
     ‘전체’는 지금 것 하나(보드에서 눌러도 같은 ‘전체’ — 작업실 견본의 보드 ‘전체’는 들이지 않음) · 스크랩존도 같은 보드.
   v6.3(작가 12/13 16:32 ‘이어서 진행’ — 계획의 v6.1.1): 카드 끌어 옮기기 · 그룹 카드에 넣기 — 작업실 견본 v7.1 wireDrag · dragStart · dragMove · aim · apply · edge · dragEnd 그대로(아래 ‘끌어 옮기기’).
   v6.4(작가 12/13 20:17 ‘이어서 진행’): 그룹 카드 편집 — 작업실 견본 v7.2 편집 모드 그대로(머리의 연필 · 줄을 끌어 차례 바꾸기 · 카드 밖에 놓으면 그룹에서 빼기 · 다른 그룹 카드에 놓으면 그 그룹으로 — 아래 ‘편집 모드’).
     줄 차례 = 보드만의 차례(그룹의 ko — 작업대 자리 · 레이어 창 차례는 그대로. 견본은 레이어 창 차례를 바꿈: 영상함의 줄은 작업대에서 읽는 차례라서).
   v7.0(작가 12/15 10:00 ‘이어서 진행’ — 폰에서도 보드): 저절로 놓인 자리는 이 기기에만(localStorage 'vbox.bpos:<함>' — 공유 저장소에 적지 않음).
     전에는 공유 저장소의 bp {c, r, n}에 적어, 줄 수가 다른 두 기기(PC 셋 · 폰 하나)가 같은 보드를 함께 열면 서로 고쳐 쓰며 끝없이 다시 놓았고 ·
     줄 수가 같아도 판 폭이 바뀌면(미리보기 칸 · 상자 · 창 크기) 카드 키만 줄어 사이가 벌어졌음 → 이제 줄 수 또는 줄 폭이 바뀌면 읽는 차례로 다시 놓음(그 폭에서 다시 적음).
     손으로 옮긴 자리(bp u: 1 — v6.3 끌기)는 그대로 공유 저장소(어느 기기에서나 같은 배치).
   v6.4.1(작가 12/13 22:12 ‘다음 것까지 함께 — 몰아서 검수’): 보드 구역 끄기 · 켜기 움직임(켤 때 띠가 확 펴지던 것 — paintBand가 움직임 동안 높이를 지우지 않음) · 미리보기 칸의 보드 그림(preview.js — 판마다 마지막으로 셈한 자리 G.last · lastOf).
   ============================================================ */
const Board = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const U8 = 24, GX = 24, GY = 24, MINW = 300;   // 작업실 견본 v7.1 그대로 — 눈금 24 · 줄 사이 24 · 카드 폭 300 이상
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eul = w => { const t = String(w || ''), c = t.charCodeAt(t.length - 1); return (c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 > 0 : /[013678]$/.test(t)) ? '을' : '를'; };
  const G = { ro: null, rq: new Set(), raf: 0, drag: null, edit: new Set(), last: new Map() };   // edit = 편집 모드인 그룹 카드(v6.4 — 이 기기 · 지금만) · last = 판(구역)마다 마지막으로 셈한 자리(v6.4.1 미리보기 칸 — 작업실 견본 G.last)
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const cvEl = () => document.getElementById('st-canvas');

  /* ---------- 켜짐(소분류마다 · 이 기기만) ---------- */
  const pageId = () => { const p = typeof Canvas !== 'undefined' ? Canvas.curPage() : null; return p ? p.id : null; };
  function form(pid = pageId()) { if (!pid) return 'desk'; const p = S.pages[pid]; if (p && M.storyLike(M.pageSpace(p))) return 'desk'; return (UI.forms || {})[pid] === 'board' ? 'board' : 'desk'; }   // v8.1 이야기존은 격자 보드 대신 [작업대 | 화 보드 | 원고](story.js)
  // 보드를 그리는가 — 그 소분류가 보드이고, 탭 · 이어보기일 때(‘전체’는 지금 것 하나 · 타임라인 · 안내는 판이 숨음)
  function on() { return !UI.tl && !UI.guide && Canvas.view() !== 'all' && form() === 'board'; }
  async function setForm(board, o = {}) {
    const pid = o.page || pageId(); if (!pid) return;
    if (typeof Docs !== 'undefined' && Docs.textLive && o.render !== false) await Docs.stopText();   // 고치던 글은 저장하고(작업실 견본 switchForm)
    UI.forms = Object.assign({}, UI.forms || {}); if (board) UI.forms[pid] = 'board'; else delete UI.forms[pid]; saveUI();
    if (o.render === false) return;
    Canvas.select(null);
    if (Canvas.view() === 'all') Canvas.setView(UI.view0 === 'stream' ? 'stream' : 'tab'); else App.render();   // ‘전체’에서 누르면 전체 전 보기의 그 모양으로
  }
  function toggle() { setForm(form() !== 'board'); }
  // 주소 줄 [작업대] — 작업실 견본 그대로 켜짐(포인트 색 테) = 작업대 · 끄면 보드
  function paintBtn() {
    const b = $('#formbtn'); if (!b) return; const bd = form() === 'board';
    b.setAttribute('aria-pressed', String(!bd)); b.classList.toggle('on', !bd);
    b.title = bd ? '보드 — 격자 칸에 카드 · 누르면 작업대(자유 캔버스)' : '작업대 — 자유 캔버스 · 끄면 보드(격자 칸에 카드)';
  }

  /* ---------- 보드에 보이는 것(물음 1 가) ---------- */
  //   위젯: 작업대에서 닫지 않았고(hidden) · 보드에서 내리지 않았고(nob) · 든 그룹도 둘 다 아니면. 그룹: hidden · nob 둘 다 아니면
  function offOf(it) {
    if (!it) return true;
    if (it.kind) { const g = M.liveGroup(it); return !!(it.hidden || it.nob || (g && (g.hidden || g.nob))); }
    return !!(it.hidden || it.nob);
  }
  // 처음 자리를 정할 때의 차례 = 작업대에서 읽는 차례(위 → 아래, 같은 줄이면 왼쪽 → 오른쪽 — ‘전체’ 카드와 같은 셈)
  const rowKey = it => [Math.floor((it.y || 0) / 120), it.x || 0];
  const byDesk = (a, b) => { const A = rowKey(a), B = rowKey(b); return A[0] - B[0] || A[1] - B[1] || (a.createdAt || 0) - (b.createdAt || 0); };
  // 그룹 카드의 줄 차례 — 편집 모드에서 끌어 바꾼 차례(g.ko — 보드만)가 있으면 그대로 · 그 밖(처음 · 막 들어온 것)은 그 뒤에 작업대에서 읽는 차례로
  function kidsOf(g) {
    const by = M.membersOf(g.id).filter(w => !w.hidden && !w.nob).sort(byDesk), ko = Array.isArray(g.ko) ? g.ko : null; if (!ko || !ko.length) return by;
    const at = new Map(ko.map((id, i) => [id, i]));
    return by.filter(w => at.has(w.id)).sort((a, b) => at.get(a.id) - at.get(b.id)).concat(by.filter(w => !at.has(w.id)));
  }
  function unitsOf(zid) {
    const W = M.looseOf(zid).filter(w => !offOf(w)).map(w => ({ id: w.id, k: 'w', it: w }));
    const Gs = M.groupsOf(zid).filter(g => !offOf(g)).map(g => ({ id: g.id, k: 'g', it: g, kids: kidsOf(g) }));
    return [...W, ...Gs].sort((a, b) => byDesk(a.it, b.it));
  }
  const count = zids => zids.reduce((n, zid) => n + unitsOf(zid).length, 0);

  /* ---------- 그리기(Canvas.paintBand가 보드일 때 부름) ---------- */
  //   띠(.secband) 안에 이름표(작업대 것 그대로) + .wbgrid(카드는 저마다 제자리). 다시 그려도 그 카드 상자는 그대로 다시 씀(작업대 위젯처럼 — 본문을 다시 읽지 않아 깜빡이지 않음)
  function paintBand(band, z) {
    band.classList.add('wbbz'); if (!band.classList.contains('wbz-anim')) band.style.height = '';   // v6.4.1 구역을 켜고 끄는 움직임(canvas.js openAnim · closeAnim) 동안은 그 높이 그대로 — 다시 그려도 띠가 확 펴지지 않게
    $$(':scope > .wbw, :scope > .frame, :scope > .vb-zhint, :scope > .wbin', band).forEach(x => x.remove());   // 작업대 것(작업대로 돌아가면 다시 그림)
    const units = unitsOf(z.id);
    let grid = $(':scope > .wbgrid', band), em = $(':scope > .wbb-empty', band);
    if (!units.length) {
      if (grid) grid.remove();
      const any = !M.zoneEmpty(z.id), html = any ? `${ic('eye')}<span>보드에 올린 것이 없어요 — 레이어 창에서 눈을 켜면 여기에 카드로 보여요</span>` : `${ic('clip')}<span>비어 있어요 — 상자에서 끌어다 놓거나, 유튜브 링크를 붙여넣어(Ctrl+V) 담으세요</span>`;
      if (!em) { em = el('<div class="wbb-empty"></div>'); band.appendChild(em); }
      if (em._h !== html) { em.innerHTML = html; em._h = html; }
      return;
    }
    if (em) em.remove();
    if (!grid) { grid = el(`<div class="wbgrid" data-key="z:${esc(z.id)}"></div>`); band.appendChild(grid); }
    const keep = new Map(); $$(':scope > [data-bc]', grid).forEach(c => { if (!c.classList.contains('wbc-out')) keep.set(c.dataset.bc, c); });
    const cards = [];
    units.forEach((u, i) => {
      let e = keep.get(u.id); keep.delete(u.id);
      if (e && e.dataset.bk !== u.k) { e.remove(); e = null; }
      e = u.k === 'w' ? widgetCard(u.it, e) : groupCard(u.it, u.kids, e);
      if (e.parentElement !== grid) grid.appendChild(e);
      cards.push({ id: u.id, k: u.k, el: e, it: u.it, order: i });
    });
    keep.forEach(e => out(e));   // 내려간 카드는 제자리에서 옅어짐 — 다른 카드는 그 자리를 채우러 움직이지 않음
    grid._cards = cards;
    layGrid(grid);
    watch(grid);
  }
  function out(e) {
    if (still() || e._x == null) { e.remove(); return; }
    e.classList.remove('wbc-mv', 'wbc-in', 'sel'); e.classList.add('wbc-out');
    setTimeout(() => { if (e.classList.contains('wbc-out')) e.remove(); }, 240);
  }

  /* ---------- 카드: 위젯(작업대 위젯과 같은 몸 — 머리의 X만 ‘보드에서 내리기’) ---------- */
  function widgetCard(w, e) {
    if (!e) {
      e = Canvas.widgetEl(w); e.classList.add('wbc'); e.dataset.bc = w.id; e.dataset.bk = 'w';
      e.style.left = ''; e.style.top = ''; e.style.zIndex = '';
      const x = $(':scope > .wbw-h .wbw-x', e); if (x) { x.title = '보드에서 내리기 — 작업대에는 그대로'; x.setAttribute('aria-label', '보드에서 내리기'); }
      wireDrag(e, w.id, 'w');   // v6.3 머리를 잡고 끌어 옮기기(작업대 끌기는 canvas.js가 보드에서 쉼)
    }
    Canvas.paint(e, w);
    sizeCard(e, w);
    return e;
  }
  // 카드 키 — 영상 · 텍스트는 몸만큼(썸네일 + 메모 세 줄 · 글자만큼), 그 밖(링크 · 파일 · 그림 · 문서 · 글 위젯 · 타래)은 작업대 키 그대로(한 줄 · 카드 모양 · 사진 맞추기가 키를 따름)
  function sizeCard(e, w) {
    const auto = w.kind === 'video' || Canvas.isBare(w);
    const h = auto ? '' : Math.max(44, w.h || 180) + 'px';
    if (e.style.height !== h) e.style.height = h;
  }

  /* ---------- 카드: 그룹(물음 2 가 — 카드 한 장) ---------- */
  //   v6.4 머리의 연필(.wbg-edb) = 편집 모드(작업실 견본 v7.2) — 카드 테 포인트 색 · ‘편집 중’ · 안의 줄은 접힌 채 왼쪽 손잡이(끌어 차례 바꾸기 · 카드 밖에 놓으면 그룹에서 빼기)
  function groupCard(g, kids, e) {
    const nm = g.name || '그룹', ed = G.edit.has(g.id);
    if (!e) {
      e = el(`<section class="wbg" data-bc="${esc(g.id)}" data-bk="g" data-wg="${esc(g.id)}" role="group"><div class="wbg-h fhead" title="끌어서 옮기기 · 두 번 누르면 이름 바꾸기 · 우클릭 메뉴"><span class="wbw-ic">${ic('frame')}</span><b class="fname"></b><span class="fcnt"></span><button type="button" class="wbg-edb fbtn" aria-pressed="false">${ic('edit', '')}</button><button type="button" class="wbw-x fbtn" title="보드에서 내리기 — 작업대에는 그대로" aria-label="보드에서 내리기">${ic('x', '')}</button></div><div class="wbg-b"></div></section>`);
      wireGroup(e, g.id); wireDrag(e, g.id, 'g');
    }
    e.style.setProperty('--fh', Groups.hueCss(g.hue));
    $(':scope > .fhead .fname', e).textContent = nm; $(':scope > .fhead .fcnt', e).textContent = ed ? '편집 중' : `${kids.length}개`;
    e.classList.toggle('wbg-ed', ed);
    const eb = $(':scope > .fhead .wbg-edb', e); eb.classList.toggle('on', ed); eb.setAttribute('aria-pressed', String(ed)); eb.setAttribute('aria-label', ed ? '편집 완료' : '편집');
    eb.title = ed ? '편집 완료' : '편집 — 안의 줄을 끌어 차례 바꾸기 · 카드 밖에 놓으면 그룹에서 빠져요';
    e.setAttribute('aria-label', `${nm} — 그룹 · ${kids.length}개${ed ? ' · 편집 중' : ''}`);
    e.classList.toggle('sel', Canvas.V.sel === g.id);
    if (!(G.drag && G.drag.kid && G.drag.gid === g.id)) fillRows($(':scope > .wbg-b', e), g, kids, ed);   // 줄을 끄는 동안은 그 카드의 줄 차례를 손이 쥠(놓으면 다시 그림)
    return e;
  }
  function fillRows(bd, g, kids, ed) {
    const keep = new Map(); $$(':scope > [data-kid]', bd).forEach(r => keep.set(r.dataset.kid, r));
    let after = null;
    kids.forEach(w => {
      const open = !ed && !!(UI.bopen || {})[w.id]; let r = keep.get(w.id); keep.delete(w.id);   // 편집 모드의 줄은 모두 접힌 채(펼침은 그대로 기억 — 편집을 끝내면 다시 펼쳐짐)
      if (r && (r.classList.contains('open') !== open || !!r._ed !== ed)) { r.remove(); r = null; }
      if (!r) r = rowEl(w, open, ed);
      paintRow(r, w);
      if (after ? after.nextElementSibling !== r : bd.firstElementChild !== r) { if (after) after.after(r); else bd.prepend(r); }
      after = r;
    });
    keep.forEach(r => r.remove());
    let em = $(':scope > .wbg-empty', bd);
    if (!kids.length) { const any = M.membersOf(g.id).length; const t = any ? '보드에 올린 것이 없어요 — 레이어 창에서 이 그룹 안 줄의 눈을 켜요' : '빈 그룹이에요 — 작업대에서 위젯을 이 상자 안으로 끌어 넣어요'; if (!em) { em = el('<p class="wbg-empty"></p>'); bd.appendChild(em); } em.textContent = t; }
    else if (em) em.remove();
  }
  // 그룹 카드 안의 한 줄 — 그림 · 이름 · 옅은 한 줄(메모 첫 줄 · 없으면 채널 · 주소 · 종류) · 작은 썸네일 · › — 누르면 펼쳐져 위젯 몸 그대로(그 자리에서 메모 · 썸네일 = 보면서 메모)
  //   v6.4 ed = 편집 모드의 줄(접힌 채 왼쪽 손잡이 · 누르면 고르기만 · 머리를 잡고 끌기 — wireKidEdit)
  function rowEl(w, open, ed) {
    const grip = ed ? `<span class="wbk-grip" aria-hidden="true">${ic('grip')}</span>` : '', tt = ed ? '끌어서 차례 바꾸기 · 카드 밖에 놓으면 그룹에서 빼기 · 우클릭 메뉴' : `${open ? '접기' : '펼치기'} · 우클릭 메뉴`;
    const r = el(`<div class="wbw wbk k-${esc(w.kind)}${open ? ' open' : ''}" data-wb="${esc(w.id)}" data-kid="${esc(w.id)}" role="group"><div class="wbw-h wbk-h" role="button" tabindex="0" aria-expanded="${open}" title="${tt}">${grip}<span class="wbw-ic">${Canvas.iconOf(w)}</span><span class="wbk-tx"><b class="wbw-t"></b><small class="wbk-sub"></small></span><span class="wbk-th" hidden></span><span class="wbk-cv">${ic('chevron')}</span></div></div>`);
    if (open) { r.appendChild(el('<div class="wbw-b"></div>')); Canvas.fillBody(r, w); }
    r._ed = !!ed;
    if (ed) wireKidEdit(r, w.id); else wireRow(r, w.id);
    return r;
  }
  function subOf(w) {
    const memo = (w.memo || '').split('\n').map(x => x.trim()).find(Boolean); if (memo) return memo;
    if (w.kind === 'video') return [w.channel, w.dur].filter(Boolean).join(' · ');
    if (w.kind === 'link') return Scrap.hostOf(w.url || '');
    if (w.kind === 'image') return '그림';
    if (w.kind === 'file') return `${Scrap.fileKind(w).label} · ${Scrap.sizeText(w.size)}`;
    if (w.kind === 'doc') return `문서 · ${(w.chars || 0).toLocaleString('ko-KR')}자`;
    if (w.kind === 'tarae' && typeof Tarae !== 'undefined') return `타래 · ${Tarae.countOf(w.id) || '0장'}`;
    if (w.kind === 'shots' && typeof Shots !== 'undefined') return `장면 묶음 · ${Shots.subText(w)}`;   // v9.0.1
    if (w.kind === 'book' && typeof Book !== 'undefined') return `${Book.TPL[w.tpl] ? Book.TPL[w.tpl].n : '책'} · ${Book.subText(w)}`;   // v9.9
    return w.prev || '';
  }
  function thOf(w) {
    if (w.kind === 'video') return M.thumbSrc(w) || '';
    if (w.kind === 'image') return Scrap.cached(w.blob) || '';
    if (w.kind === 'link') return w.image || '';
    if (w.kind === 'shots' && typeof Shots !== 'undefined') return Shots.coverUrl(w);   // v9.0.1 첫 장
    return '';
  }
  function paintRow(r, w) {
    const t = $(':scope > .wbk-h .wbw-t', r); if (t && !t.classList.contains('editing')) t.textContent = Canvas.title(w);
    const open = r.classList.contains('open'), sub = $(':scope > .wbk-h .wbk-sub', r), s = open ? '' : subOf(w);   // 펼친 줄은 몸에 다 보이므로 옅은 한 줄은 걷음
    if (sub.textContent !== s) sub.textContent = s;
    const th = $(':scope > .wbk-h .wbk-th', r), src = open ? '' : thOf(w);
    if (th._src !== src) { th._src = src; th.hidden = !src; th.style.backgroundImage = src ? `url("${src.replace(/"/g, '%22')}")` : ''; }
    r.classList.toggle('sel', Canvas.V.sel === w.id);
    r.setAttribute('aria-label', `${Canvas.title(w)} — 그룹 안`);
    if (open) Canvas.paint(r, w);
  }
  async function toggleRow(id) {
    const r = $(`#st-inner .wbk[data-kid="${CSS.escape(id)}"]`), w = S.items[id]; if (!r || !w) return;
    if (r.classList.contains('editing') && document.activeElement && r.contains(document.activeElement)) document.activeElement.blur();   // 쓰던 메모는 저장하고
    UI.bopen = Object.assign({}, UI.bopen || {}); const open = !UI.bopen[id]; if (open) UI.bopen[id] = true; else delete UI.bopen[id]; saveUI();
    const nu = rowEl(w, open); paintRow(nu, w);
    const had = r.contains(document.activeElement); r.replaceWith(nu);
    if (had) { const h = $(':scope > .wbk-h', nu); try { h.focus({ preventScroll: true }); } catch (er) { /* */ } }
    const grid = nu.closest('.wbgrid'); if (grid) layGrid(grid);
  }
  function openAll(gid, open) {
    const g = S.groups[gid]; if (!g) return;
    UI.bopen = Object.assign({}, UI.bopen || {}); M.membersOf(gid).forEach(w => { if (open) UI.bopen[w.id] = true; else delete UI.bopen[w.id]; }); saveUI();
    App.render();
  }
  // v6.4 편집 모드 켜고 끄기(연필 · 카드 메뉴 — 작업실 견본 v7.2 toggleEdit) — 그 카드의 고치던 줄(메모 · 글)은 먼저 저장하고 끝냄
  async function toggleEdit(gid) {
    if (!S.groups[gid]) return;
    const ge = gcard(gid), a = document.activeElement; if (ge && a && ge.contains(a) && a.closest('.wbk')) a.blur();
    const L = typeof Docs !== 'undefined' ? Docs.textLive : null; if (L && S.items[L] && S.items[L].group === gid) await Docs.stopText();
    if (G.edit.has(gid)) G.edit.delete(gid); else G.edit.add(gid);
    App.render();
  }
  const isEdit = gid => G.edit.has(gid);

  /* ---------- 손놀림 ---------- */
  //   누르면 고름(포인트 색 테 · 레이어 창의 그 줄) · X = 보드에서 내리기 · 머리 우클릭(폰은 길게) = 카드 메뉴 · 위젯 카드의 몸은 작업대 위젯과 같음(canvas.js wire)
  function wireGroup(e, gid) {
    const head = $(':scope > .fhead', e);
    e.addEventListener('pointerdown', ev => { if (ev.button !== 0 && ev.pointerType === 'mouse') return; if (ev.target.closest('.wbk')) return; Canvas.select(gid, false); }, true);
    $(':scope > .fhead .wbw-x', e).addEventListener('click', ev => { ev.stopPropagation(); unboard(gid, 'g'); });
    $(':scope > .fhead .wbg-edb', e).addEventListener('click', ev => { ev.stopPropagation(); toggleEdit(gid); });   // v6.4 연필 = 편집 모드
    head.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); groupMenu(gid, ev.clientX, ev.clientY); });
    U.longPress(head, ev => { if (!G.drag) groupMenu(gid, ev.clientX, ev.clientY); });   // v6.3 끄는 중에는 메뉴 없음
    head.addEventListener('dblclick', ev => { if (ev.target.closest('button')) return; Groups.rename(gid); });
  }
  function wireRow(r, id) {
    const head = $(':scope > .wbk-h', r);
    r.addEventListener('pointerdown', ev => { if (ev.button !== 0 && ev.pointerType === 'mouse') return; Canvas.select(id, false); }, true);
    head.addEventListener('click', ev => { ev.stopPropagation(); toggleRow(id); });
    head.addEventListener('keydown', ev => { if (ev.target !== head || (ev.key !== 'Enter' && ev.key !== ' ')) return; ev.preventDefault(); toggleRow(id); });
    head.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); Canvas.widgetMenu(id, ev.clientX, ev.clientY); });
    U.longPress(head, ev => Canvas.widgetMenu(id, ev.clientX, ev.clientY));
    const body = $(':scope > .wbw-b', r);
    if (body) body.addEventListener('contextmenu', ev => { const ce = ev.target.closest('[contenteditable]'); if (r.classList.contains('editing') || (ce && ce.isContentEditable)) return; ev.preventDefault(); ev.stopPropagation(); Canvas.widgetMenu(id, ev.clientX, ev.clientY); });
  }
  // v6.4 편집 모드의 줄(작업실 견본 v7.2 wireKidEdit) — 누르면 고르기만 · 머리를 잡고 끌면 줄 끌기(kidDragStart) · 우클릭(폰은 길게) = 위젯 메뉴(‘그룹에서 빼기’도)
  function wireKidEdit(r, id) {
    const head = $(':scope > .wbk-h', r);
    r.addEventListener('pointerdown', ev => { if (ev.button !== 0 && ev.pointerType === 'mouse') return; Canvas.select(id, false); }, true);
    head.addEventListener('pointerdown', ev => { head._down = { x: ev.clientX, y: ev.clientY }; }, true);
    U.drag(head, { skip: ev => !on() || !!ev.target.closest('button'), onStart: mv => kidDragStart(r, id, head._down || { x: mv.clientX, y: mv.clientY }), onMove: mv => dragMove(mv.clientX, mv.clientY), onEnd: () => dragEnd(false) });
    head.addEventListener('contextmenu', ev => { ev.preventDefault(); ev.stopPropagation(); Canvas.widgetMenu(id, ev.clientX, ev.clientY); });
    U.longPress(head, ev => { if (!G.drag) Canvas.widgetMenu(id, ev.clientX, ev.clientY); });
  }
  // 그룹 카드 메뉴(작업실 견본 그대로 — 지우기는 레이어 창에서) · v6.4 편집(연필과 같음 — 편집 중에는 모두 펼치기 · 접기를 걷음)
  async function groupMenu(gid, x, y) {
    const g = S.groups[gid]; if (!g) return; const ed = isEdit(gid);
    const r = await U.menu([{ header: `${g.name || '그룹'} — 그룹` }, { id: 'edit', label: ed ? '편집 완료' : '편집 — 줄 차례 · 빼기', icon: 'grip', on: ed }, { id: 'rename', label: '이름 바꾸기', icon: 'edit', hint: '두 번 누르기' }, { id: 'color', label: '색 바꾸기', icon: 'pal' }, ...(ed ? [] : [{ id: 'oall', label: '모두 펼치기', icon: 'chevron' }, { id: 'call', label: '모두 접기', icon: 'fold' }]), 'sep', { id: 'desk', label: '작업대에서 보기', icon: 'tools' }, { id: 'off', label: '보드에서 내리기', icon: 'eyeoff', hint: 'X' }, 'sep', { label: '지우기는 레이어 창에서', dim: true }], x, y);
    if (r === 'edit') toggleEdit(gid); else if (r === 'rename') Groups.rename(gid); else if (r === 'color') Groups.color(gid);
    else if (r === 'oall') openAll(gid, true); else if (r === 'call') openAll(gid, false);
    else if (r === 'desk') showOnDesk(gid); else if (r === 'off') unboard(gid, 'g');
  }

  /* ---------- 보드에서 내리기 · 올리기 · 작업대에서 보기 ---------- */
  const nameOf = (it, k) => (k === 'g' ? (it.name || '그룹') : Canvas.title(it));
  function unboard(id, k) {
    const coll = k === 'g' ? 'groups' : 'items', it = S[coll][id]; if (!it) return; const nm = nameOf(it, k);
    if (typeof Docs !== 'undefined' && Docs.textLive === id) Docs.stopText();
    tx(`‘${nm}’${eul(nm)} 보드에서 내렸어요 — 작업대에는 그대로`, put => put(coll, id, Object.assign({}, it, { nob: true })));
    if (Canvas.V.sel === id) Canvas.select(null);
  }
  // 레이어 창의 눈(보드를 보는 동안) — 보드에 올림. 작업대에서 닫아 둔 것이면 작업대에서도 다시 보이게(물음 1 가: 작업대에서 닫아 둔 것은 보드에도 없으므로) · 든 그룹도 함께
  function onboard(id, k) {
    const coll = k === 'g' ? 'groups' : 'items', it = S[coll][id]; if (!it) return; const nm = nameOf(it, k);
    const g = k === 'g' ? null : M.liveGroup(it), desk = !!(it.hidden || (g && g.hidden));
    tx(`‘${nm}’${eul(nm)} 보드에 올렸어요${desk ? ' — 작업대에서도 다시 보여요' : ''}`, put => {
      if (g && (g.hidden || g.nob)) { const ng = Object.assign({}, g); delete ng.nob; if (ng.hidden) { ng.hidden = false; ng.z = M.topZ(g.zone) + 1; } put('groups', g.id, ng); }
      const n = Object.assign({}, it); delete n.nob; if (n.hidden) { n.hidden = false; n.z = (k === 'g' ? M.topZ(it.zone) : g ? M.topZin(g.id) : M.topZ(it.zone)) + 1; } put(coll, id, n);
    });
  }
  function eye(id, k) { const it = (k === 'g' ? S.groups : S.items)[id]; if (!it) return; if (offOf(it)) onboard(id, k); else unboard(id, k); }
  async function showOnDesk(id) { await setForm(false); requestAnimationFrame(() => Canvas.goTo(id)); }
  const gcard = id => $(`#st-inner .wbg[data-wg="${CSS.escape(id)}"]`);

  /* ---------- 격자(작업실 견본 v7.1 layGrid · solve 그대로) ---------- */
  function layGrid(grid, quick) {
    if (!grid || !grid.isConnected) return; const W = grid.clientWidth; if (!W) return;   // 판이 숨어 있으면(타임라인 · 안내) 보일 때 다시
    const n = Math.max(1, Math.floor((W + GX) / (MINW + GX))), cw = Math.floor((W - (n - 1) * GX) / n), D = G.drag && G.drag.grid === grid ? G.drag : null;
    grid._n = n; grid._cw = cw; grid._w0 = W;
    const cards = (grid._cards || []).filter(c => c.el.isConnected && c.el.parentElement === grid);
    if (!quick) {   // 카드 키 재기(끄는 카드는 그대로)
      const m = cards.filter(c => !(D && c.id === D.id));
      m.forEach(c => { c.el.style.width = cw + 'px'; c.el.style.minHeight = ''; });
      m.forEach(c => { c.h = c.el.offsetHeight; c.rows = Math.max(2, Math.ceil((c.h + GY) / U8)); });
      m.forEach(c => { c.el.style.minHeight = (c.rows * U8 - GY) + 'px'; });   // 카드 키를 눈금에 맞춰 올림(같은 줄의 카드 사이가 늘 24)
    }
    cards.forEach(c => { if (D && c.id === D.id) c.rows = D.rows; });
    const { P, news } = solve(n, cards, D, cw);
    if (D) D.P = P;
    cards.forEach(c => { const p = P.get(c.id); if (!p) return; c.at = p; if (D && c.id === D.id) { D.land = p; return; } setXY(c.el, p, cw, grid._laid); });
    if (D && !cards.some(c => c.id === D.id)) D.land = P.get(D.id) || null;   // v6.4 편집 모드의 줄(판의 카드가 아님) — 놓일 칸만
    const bot = Math.max(0, ...cards.map(c => { const p = P.get(c.id); return p ? p.r + c.rows : 0; }), D && D.kid && D.land ? D.land.r + D.rows : 0);
    const h = Math.max(U8 * 2, (bot + (D ? D.rows + 3 : 0)) * U8 - GY + 6) + 'px'; if (grid.style.height !== h) grid.style.height = h;   // 끄는 동안은 아래에 빈 칸(맨 아래로도 놓게)
    grid._laid = true;
    if (!D) { persist(n, news, P, cw); G.last.set(grid.dataset.key, { n, cw, cards: cards.map(c => { const p = P.get(c.id); return p ? { id: c.id, k: c.k, c: p.c, r: p.r, rows: c.rows } : null; }).filter(Boolean) }); }
  }
  // 자리 = 손으로 옮긴 자리 bp { c, r, u: 1 }(공유 저장소 — v6.3 끌기) · 저절로 놓인 자리 { c, r, n: 그때 판의 줄 수, w: 줄 폭 }(v7.0 이 기기에만 — LP)
  //   저절로 놓인 자리는 판의 줄 수 · 줄 폭이 같을 때만 지킴 — 아니면(창 폭 · 상자 · 미리보기 칸 · 폰 ↔ PC) 읽는 차례로 다시 놓고 이 기기에 적어 둠.
  //   작업실 견본은 처음 자리를 줄 수와 상관없이 지켜서, 좁은 화면(상자를 연 채 · 폰)에서 처음 열면 넓은 화면에서도 한 줄로 몰려 보였음.
  //   공유 저장소의 옛 bp {c, r, n}(v6.1 ~ v6.4.1이 적은 저절로 놓인 자리)은 읽지 않음 — 이 기기에서 처음 한 번 읽는 차례로.
  const LP = { m: null, k: '', t: 0 }, WTOL = 1;   // 줄 폭은 거의 그대로일 때만(미리보기 칸 · 상자가 스르륵 움직이는 동안 잰 자리를 지키면 끝 폭에서 카드 키가 줄어 사이가 벌어짐)
  const lpKey = () => 'vbox.bpos:' + ((typeof Store !== 'undefined' && Store.boxId) || '');
  function lpMap() { const k = lpKey(); if (LP.m && LP.k === k) return LP.m; LP.k = k; try { LP.m = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { LP.m = {}; } return LP.m; }
  function lpSave() { clearTimeout(LP.t); LP.t = setTimeout(() => { LP.t = 0; try { localStorage.setItem(LP.k, JSON.stringify(LP.m || {})); } catch (e) { /* 용량 — 없어도 다시 셈 */ } }, 400); }
  const fin = v => Number.isFinite(v) && v >= 0;
  const posOf = (c, n, cw) => {
    const p = c.it && c.it.bp; if (p && p.u && fin(p.c) && fin(p.r)) return { c: Math.floor(p.c), r: Math.floor(p.r) };   // 손으로 옮긴 자리
    const q = lpMap()[c.id]; if (!(q && q.n === n && Math.abs((q.w || 0) - cw) <= WTOL && fin(q.c) && fin(q.r))) return null;
    return { c: Math.floor(q.c), r: Math.floor(q.r) };
  };
  function solve(n, cards, D, cw) {
    const P = new Map(), cols = Array.from({ length: n }, () => []), news = [];
    const lay = (col, c, r) => { cols[col].push({ r, rows: c.rows }); P.set(c.id, { c: col, r }); };
    const by = new Map(), at = col => { if (!by.has(col)) by.set(col, []); return by.get(col); };
    const fresh = [];
    cards.forEach(c => { if (D && c.id === D.id) return; const w = posOf(c, n, cw || 0); if (w) at(Math.min(w.c, n - 1)).push({ c, key: w.r, r: w.r }); else fresh.push(c); });   // 손으로 옮긴 자리가 판보다 오른쪽이면 마지막 줄로 모아 보여 주기만(적지 않음)
    if (D && D.to && !D.into) {   // 끄는 카드: 손이 가리킨 자리 — 손 아래 카드의 위쪽이면 그 카드 자리로(그 카드가 밀려 내려감), 아래쪽이면 그 바로 아래로 · 빈 곳이면 그 눈금
      const col = Math.min(D.to.c, n - 1), L = at(col); let r = D.to.r, key = D.to.r;
      const x = D.to.id ? L.find(q => q.c.id === D.to.id) : null;
      if (x) { key = D.to.up ? x.key - 0.5 : x.key + 0.5; r = D.to.up ? D.to.r : D.to.r + x.c.rows; }
      L.push({ c: { id: D.id, rows: D.rows, order: -1 }, key, r, drag: true });
    }
    by.forEach((L, col) => { L.sort((a, z) => a.key - z.key || (a.drag ? -1 : z.drag ? 1 : 0) || a.c.order - z.c.order); let bot = 0; L.forEach(x => { const r = Math.max(x.r, bot); lay(col, x.c, r); bot = r + x.c.rows; }); });   // 한 줄 안에서 겹치면 아래 것이 밀려 내려감
    fresh.forEach(c => { news.push(c); let best = 0, bb = Infinity; for (let i = 0; i < n; i++) { const bt = Math.max(0, ...cols[i].map(q => q.r + q.rows)); if (bt < bb) { bb = bt; best = i; } } lay(best, c, bb); });   // 자리가 없으면 가장 짧은 줄 끝
    return { P, news };
  }
  function setXY(e, p, cw, laid) {
    const x = p.c * (cw + GX), y = p.r * U8;
    if (e._x === x && e._y === y && e.style.left === x + 'px') return;
    const first = e._x == null;
    e.classList.toggle('wbc-mv', !first && !still());   // 자리가 바뀐 카드는 미끄러져 감(처음 놓을 때는 바로)
    e.style.left = x + 'px'; e.style.top = y + 'px'; e._x = x; e._y = y;
    if (first && laid && !still()) { e.classList.add('wbc-in'); setTimeout(() => e.classList.remove('wbc-in'), 300); }   // 막 올라온 카드 — 제자리에서 나타남
  }
  // 저절로 놓인 자리 = 이 기기에 적어 둠(v7.0 — 공유 저장소 쓰기 없음 · 되돌리기 기록 없음). 다시 그리면 그 자리 그대로. 잠깐(0.4초) 모았다가 한 번에
  function persist(n, news, P, cw) {
    if (!news.length) return; const m = lpMap();
    news.forEach(c => { const p = P.get(c.id); if (p) m[c.id] = { c: p.c, r: p.r, n, w: cw }; });
    lpSave();
  }
  const lpos = id => { const q = lpMap()[id]; return q ? Object.assign({}, q) : null; };   // 시험 · 살펴보기용
  // 카드 키가 바뀌면(메모를 쓰거나 줄을 펼치면 · 그림이 늦게 오면) 그 판만 다시 셈 · 판 폭이 바뀌면(상자 · 미리보기 칸 · 창 크기) 줄 수 · 줄 폭을 다시 셈
  function watch(grid) {
    if (!window.ResizeObserver) return;
    if (!G.ro) G.ro = new ResizeObserver(ents => {
      ents.forEach(en => { const t = en.target, g = t.classList.contains('wbgrid') ? (Math.abs(t.clientWidth - (t._w0 || 0)) >= 1 ? t : null) : t.parentElement; if (g && g.classList.contains('wbgrid')) G.rq.add(g); });
      if (G.raf || !G.rq.size) return;
      G.raf = requestAnimationFrame(() => { G.raf = 0; const q = [...G.rq]; G.rq.clear(); q.forEach(g => { if (g.isConnected && !(G.drag && G.drag.grid === g)) layGrid(g); }); });   // 끄는 판은 끄는 손이 셈
    });
    if (!grid._ob) { grid._ob = true; G.ro.observe(grid); }
    (grid._cards || []).forEach(c => { if (!c.el._ob) { c.el._ob = true; G.ro.observe(c.el); } });
  }


  /* ---------- v6.3 카드 끌어 옮기기(작업실 견본 v7.1 wireDrag · dragStart · dragMove · aim · apply · pill · edge · dragEnd 그대로) ----------
     카드 머리를 잡고 · 손을 그대로 따라 움직이고 · 놓일 자리 점선(.wbph) · 줄 자리 옅게(.wbln) · 그 줄의 카드는 미끄러져 비켜 줌 · 판 위아래 끝 48px에서 굴림 · Esc = 그만두기(제자리로) ·
     놓으면 되돌리기 한 번(‘카드 옮기기’ — 밀려 내려간 카드도 함께) · 같은 판(구역) 안에서만. 놓일 자리는 손으로 셈(견본 — 끄는 카드 가운데로 세면 그룹이 손보다 먼저 밀려 달아남):
     줄 = 손 아래 줄 · 손 아래 카드는 끌기 전 자리로 봄 · 그룹 카드 위 = 그 그룹에 넣기(아무것도 비키지 않음 · 진한 테 + ‘이름’에 넣기) ·
     다른 카드(또는 그룹 카드 위아래 틈) 위 = 위쪽 절반이면 그 카드 자리로 · 아래쪽 절반이면 그 바로 아래로 · 빈 곳 = 그 빈자리 안에서 끄는 카드 윗변이 닿은 눈금(모자랄 때만 아래 카드를 밂).
     옮긴 자리 = bp { c, r, u: 1 }(판의 줄 수가 바뀌어도 지킴 — 저절로 놓인 자리 n과 다름) */
  function wireDrag(e, id, k) {
    const head = $(k === 'g' ? ':scope > .fhead' : ':scope > .wbw-h', e); if (!head) return;
    head.addEventListener('pointerdown', ev => { head._down = { x: ev.clientX, y: ev.clientY }; }, true);
    U.drag(head, {
      skip: ev => !on() || !!ev.target.closest('button, input, textarea, .editing, [contenteditable="true"]') || !!head.querySelector('.editing'),
      onStart: mv => dragStart(e, id, k, head._down || { x: mv.clientX, y: mv.clientY }),
      onMove: mv => dragMove(mv.clientX, mv.clientY),
      onEnd: () => dragEnd(false)
    });
  }
  function dragStart(e, id, k, d0) {
    if (G.drag) return;
    const grid = e.parentElement; if (!grid || !grid.classList.contains('wbgrid')) return;
    const c = (grid._cards || []).find(x => x.el === e); if (!c || e._x == null || !c.rows) return;
    if (typeof Scrap !== 'undefined' && Scrap.hideTip) Scrap.hideTip();
    const ph = el('<div class="wbph" aria-hidden="true"></div>'); ph.style.cssText = `left:${e._x}px;top:${e._y}px;width:${grid._cw}px;height:${e.offsetHeight}px`; grid.appendChild(ph);
    const lanes = []; for (let i = 0; i < grid._n; i++) { const ln = el('<i class="wbln" aria-hidden="true"></i>'); ln.style.left = i * (grid._cw + GX) + 'px'; ln.style.width = grid._cw + 'px'; grid.insertBefore(ln, grid.firstChild); lanes.push(ln); }
    grid.classList.add('drag'); e.classList.remove('wbc-mv', 'wbc-in'); e.classList.add('dragging'); document.body.classList.add('wbc-dragging');
    const cv = cvEl(), key = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); dragEnd(true); } };
    document.addEventListener('keydown', key, true);
    const base = (grid._cards || []).filter(x => x !== c && x.el.isConnected && x.at).map(x => ({ id: x.id, k: x.k, c: x.at.c, r: x.at.r, rows: x.rows }));   // 끌기 전 자리(손 아래 카드는 이것으로 봄)
    G.drag = { grid, el: e, id, k, rows: c.rows, x0: e._x, y0: e._y, cx: d0.x, cy: d0.y, mx: d0.x, my: d0.y, sc0: cv ? cv.scrollTop : 0, to: null, into: null, land: null, P: null, ph, lanes, key, raf: 0, pill: null, base };
  }
  function dragMove(x, y) {
    const D = G.drag; if (!D) return; if (D.kid) { kidDragMove(x, y); return; }   // v6.4 편집 모드의 줄 끌기
    D.mx = x; D.my = y;
    const cv = cvEl(), dy = cv ? cv.scrollTop - D.sc0 : 0, nx = D.x0 + (x - D.cx), ny = D.y0 + (y - D.cy) + dy;
    D.el.style.left = nx + 'px'; D.el.style.top = ny + 'px';
    const { into, to } = aim(D, x, y, ny);
    apply(D, into, to);
    edge(D);
  }
  // 손 자리 → 놓일 자리(그룹 카드 안 into | 칸 to). ny = 끄는 카드 윗변(판 기준)
  function aim(D, x, y, ny) {
    const g = D.grid, gr = g.getBoundingClientRect(), px = x - gr.left, py = y - gr.top;
    const col = clamp(Math.floor((px + GX / 2) / (g._cw + GX)), 0, g._n - 1);
    const hit = D.base.find(q => q.c === col && py >= q.r * U8 - GY / 2 && py < (q.r + q.rows) * U8 - GY / 2);
    let into = null, to = null;
    if (hit && hit.k === 'g' && D.k !== 'g' && py >= hit.r * U8 && py < (hit.r + hit.rows) * U8 - GY && canInto(D, hit.id)) into = hit.id;
    else if (hit) to = { c: col, id: hit.id, r: hit.r, up: py < (hit.r + hit.rows / 2) * U8 - GY / 2 };
    else {
      const r0 = Math.max(0, Math.round((ny == null ? py : ny) / U8)), rows = D.rows || 2; let g0 = 0, g1 = Infinity;
      for (const q of D.base.filter(q => q.c === col).sort((a, z) => a.r - z.r)) { if (q.r * U8 - GY / 2 > py) { g1 = q.r; break; } g0 = Math.max(g0, q.r + q.rows); }
      const low = Math.max(g0, ...D.base.map(q => q.r + q.rows)) + 2;   // 판 아래 끝 너머(이어보기의 다른 구역 띠 등)로 가도 가장 낮은 카드 아래 두 칸까지만 — 큰 빈 틈을 만들지 않게(작업실 견본과 다른 점)
      to = { c: col, r: g1 - g0 >= rows ? clamp(r0, g0, Math.min(g1 - rows, low)) : g0 };
    }
    return { into, to };
  }
  function apply(D, into, to) {
    const g = D.grid;
    const chg = into !== D.into || !to !== !D.to || (to && D.to && (to.c !== D.to.c || to.r !== D.to.r || to.id !== D.to.id || to.up !== D.to.up)), turn = into !== D.into;
    D.into = into; D.to = to;
    if (chg) {
      layGrid(g, true);
      D.ph.hidden = !!into || !D.land;
      if (D.land && !into) { D.ph.style.left = D.land.c * (g._cw + GX) + 'px'; D.ph.style.top = D.land.r * U8 + 'px'; }
    }
    if (turn) { $$('.wbg.drop', g).forEach(q => q.classList.remove('drop')); const ge = into ? g.querySelector(`:scope > .wbg[data-wg="${CSS.escape(into)}"]`) : null; if (ge) ge.classList.add('drop'); pill(D, ge); }
  }
  // 그룹 카드 머리 위 가운데에 ‘이름’에 넣기(끄는 카드보다 위 — 가리지 않게)
  function pill(D, ge) {
    if (D.pill) { D.pill.remove(); D.pill = null; } if (!ge || ge._x == null) return;
    const f = S.groups[ge.dataset.wg], pl = el('<span class="wbin" aria-hidden="true"></span>'); pl.textContent = `‘${(f && f.name) || '그룹'}’에 넣기`;
    pl.style.left = (ge._x + ge.offsetWidth / 2) + 'px'; pl.style.top = ge._y + 'px'; D.grid.appendChild(pl); D.pill = pl;
  }
  const canInto = (D, gid) => { const g = S.groups[gid], w = S.items[D.id]; return !!g && !!w && !offOf(g) && g.zone === w.zone && !(D.kid && D.gid === gid); };   // 같은 구역의 그룹에만 · v6.4 끄는 줄의 제 그룹 카드는 ‘안’이 아니라 제자리
  function edge(D) {
    if (D.raf) return; const cv = cvEl(); if (!cv) return;
    D.raf = requestAnimationFrame(() => {
      D.raf = 0; if (G.drag !== D) return;
      const r = cv.getBoundingClientRect(), y = D.my; let v = y < r.top + 48 ? -Math.ceil((r.top + 48 - y) / 4) : y > r.bottom - 48 ? Math.ceil((y - r.bottom + 48) / 4) : 0;
      if (v > 0) v = Math.min(v, Math.max(0, Math.ceil(D.grid.getBoundingClientRect().bottom + 24 - r.bottom)));   // 아래로는 판 끝(끄는 동안 늘어난 빈 칸까지)이 보일 때까지만 — 손을 따라 내려가는 카드가 굴릴 자리를 끝없이 늘리지 않게(작업실 견본과 다른 점)
      if (!v) return;
      const t0 = cv.scrollTop; cv.scrollTop = clamp(t0 + v, 0, cv.scrollHeight - cv.clientHeight); if (cv.scrollTop !== t0) dragMove(D.mx, D.my);
    });
  }
  function dragEnd(cancel) {
    const D = G.drag; if (!D) return; if (D.kid) { kidDragEnd(cancel); return; }   // v6.4
    G.drag = null;
    document.removeEventListener('keydown', D.key, true); if (D.raf) cancelAnimationFrame(D.raf);
    const g = D.grid, e = D.el;
    D.ph.remove(); D.lanes.forEach(x => x.remove()); if (D.pill) D.pill.remove(); g.classList.remove('drag'); $$('.wbg.drop', g).forEach(q => q.classList.remove('drop'));
    e.classList.remove('dragging'); document.body.classList.remove('wbc-dragging');
    if (cancel) U.dragEnded();   // Esc로 그만둔 뒤 놓는 손의 누름이 카드를 누르지 않게
    if (!cancel && D.into) { e._x = parseFloat(e.style.left) || 0; e._y = parseFloat(e.style.top) || 0; intoGroup(D); return; }   // 카드는 놓은 자리에서 옅어짐(그룹 카드의 줄이 됨)
    const land = !cancel && D.to ? D.land : null;
    e.classList.toggle('wbc-mv', !still());
    if (!land) { e.style.left = e._x + 'px'; e.style.top = e._y + 'px'; layGrid(g); return; }   // 그만두기 — 제자리로 미끄러져 감
    // 적을 것 — 끄는 카드 + 밀려 내려간 카드 + 이 판의 저절로 놓인 카드 전부(되돌리기 한 번에 함께)
    //   손으로 한 번 옮긴 판은 다 그 자리로 굳음(u: 1 — 작업실 견본처럼 판 폭이 바뀌어도 배치 그대로. 저절로 놓인 자리만 줄 수가 바뀌면 다시 놓이므로, 옮긴 카드만 굳히면 둘레가 흩어짐) ·
    //   판보다 오른쪽 자리(넓은 화면에서 옮겨 둔 것 — 마지막 줄에 보이기만)는 그대로
    const ups = []; pinUp(ups, D.id, D.k, land, g._n, true); ups.push(...pinsOf(D));
    const x = land.c * (g._cw + GX), y = land.r * U8; e.style.left = x + 'px'; e.style.top = y + 'px'; e._x = x; e._y = y;
    if (ups.length) tx('카드 옮기기', put => ups.forEach(([coll, cid, body]) => put(coll, cid, body)), { quiet: true });
    else layGrid(g);
  }
  // 그룹 카드에 놓기 = 그 그룹에 넣기(작업대에서도 그 상자 안 — 안의 것 아래 빈 자리 · 상자는 다 보이게 커짐: Groups.intoOps) · 되돌리기 한 번
  function intoGroup(D) {
    const w = S.items[D.id], gr = S.groups[D.into]; if (!w || !gr) { layGrid(D.grid); return; }
    const nm = Canvas.title(w), gn = gr.name || '그룹';
    tx(`‘${nm}’${eul(nm)} ‘${gn}’에 넣었어요`, put => Groups.intoOps(put, gr.id, w));   // 알림 + 되돌리기(tx)
    Canvas.select(D.id, false);
    setTimeout(() => { const ge = gcard(gr.id); if (ge && !still()) { ge.classList.remove('wb-flash'); void ge.offsetWidth; ge.classList.add('wb-flash'); setTimeout(() => ge.classList.remove('wb-flash'), 1400); } }, 80);
  }
  // 적을 자리 하나 — bp { c, r, u: 1 }. 판보다 오른쪽 자리(넓은 화면에서 옮겨 둔 것 — 마지막 줄에 보이기만)는 끄는 것(self)이 아니면 그대로 · 이미 그 자리면 건너뜀
  function pinUp(ups, cid, k, p, n, self) {
    const coll = k === 'g' ? 'groups' : 'items', it = S[coll][cid]; if (!it) return;
    const st = it.bp, man = !!(st && st.u && Number.isFinite(st.c)); if (!self && man && st.c >= n) return; if (man && st.c === p.c && st.r === p.r) return;
    ups.push([coll, cid, Object.assign({}, it, { bp: { c: p.c, r: p.r, u: 1 } })]);
  }
  // 끄는 것 말고 이 판의 카드 전부 — 끄는 동안 셈한 자리(D.P) 그대로 굳힘(손으로 한 번 옮긴 판은 다 그 자리로 · v6.3 더한 것 1)
  function pinsOf(D) { const g = D.grid, ups = []; (g._cards || []).forEach(c => { if (c.id === D.id || !c.el.isConnected) return; const p = D.P && D.P.get(c.id); if (p) pinUp(ups, c.id, c.k, p, g._n, false); }); return ups; }

  /* ---------- v6.4 편집 모드의 줄 끌기(작업실 견본 v7.2 kidDragStart · kidDragMove · outPill · kidDragEnd 그대로) ----------
     줄 머리를 잡고 끌면 줄의 유령(.wbk-ghost)이 손을 따라오고, 제 줄은 점선 칸(.wbk-ph). 손이 그 카드 안이면 카드 안 줄 사이를 옮겨 다님(놓으면 줄 차례 — reorderKids) ·
     카드 밖으로 나가면 점선 칸이 걷히고(.wbk-gone) 판의 빈 칸에 카드 끌기와 같은 점선(aim · apply — 손 자리로 셈 · 끄는 줄은 판의 카드가 아님: 카드가 되었을 때의 키 rows) + ‘이름’에서 빼기(.wbout) ·
     다른 그룹 카드 위 = 진한 테 + ‘이름’에 넣기(놓으면 그 그룹으로) · Esc = 그만두기(제자리) · 되돌리기 한 번 */
  // 카드가 되었을 때의 키 어림(놓일 칸 점선 — 판 밖으로 처음 나갈 때 안 보이는 재는 카드로 다시 잼)
  const estRows = w => Math.max(2, Math.ceil(((w.kind === 'video' ? 300 : Canvas.isBare(w) ? 72 : Math.max(44, w.h || 180)) + GY) / U8));
  function kidDragStart(e, id, d0) {
    if (G.drag) return;
    const ge = e.closest('.wbg'), grid = ge && ge.parentElement, w = S.items[id]; if (!w || !grid || !grid.classList.contains('wbgrid')) return;
    const gc = (grid._cards || []).find(c => c.el === ge); if (!gc || ge._x == null) return;
    if (typeof Scrap !== 'undefined' && Scrap.hideTip) Scrap.hideTip();
    const cv = cvEl(), gr = grid.getBoundingClientRect(), er = e.getBoundingClientRect();
    const gh = e.cloneNode(true); gh.classList.add('wbk-ghost'); gh.classList.remove('sel'); gh.removeAttribute('data-wb'); gh.removeAttribute('data-kid'); gh.setAttribute('aria-hidden', 'true');   // 유령은 위젯으로 잡히지 않게(Canvas.elOf)
    gh.style.width = er.width + 'px'; gh.style.left = (er.left - gr.left) + 'px'; gh.style.top = (er.top - gr.top) + 'px'; grid.appendChild(gh);
    e.classList.add('wbk-ph'); e.style.height = er.height + 'px';
    const lanes = []; for (let i = 0; i < grid._n; i++) { const ln = el('<i class="wbln" aria-hidden="true"></i>'); ln.style.left = i * (grid._cw + GX) + 'px'; ln.style.width = grid._cw + 'px'; grid.insertBefore(ln, grid.firstChild); lanes.push(ln); }
    const rows = estRows(w), ph = el('<div class="wbph" aria-hidden="true"></div>'); ph.hidden = true; ph.style.cssText = `width:${grid._cw}px;height:${rows * U8 - GY}px`; grid.appendChild(ph);
    grid.classList.add('drag'); document.body.classList.add('wbc-dragging');
    const key = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); dragEnd(true); } };
    document.addEventListener('keydown', key, true);
    const base = (grid._cards || []).filter(x => x.el.isConnected && x.at).map(x => ({ id: x.id, k: x.k, c: x.at.c, r: x.at.r, rows: x.rows }));   // 제 그룹 카드도(그 위아래 틈 · 옆에 놓을 수 있게)
    G.drag = { grid, el: gh, id, k: 'w', kid: e, gid: ge.dataset.wg, ge, mode: 'in', inKey: null, ids0: $$(':scope > .wbg-b > .wbk', ge).map(q => q.dataset.kid), orig: { next: e.nextElementSibling }, rows, x0: er.left - gr.left, y0: er.top - gr.top, cx: d0.x, cy: d0.y, mx: d0.x, my: d0.y, sc0: cv ? cv.scrollTop : 0, to: null, into: null, land: null, P: null, ph, lanes, key, raf: 0, pill: null, out: null, base, probe: probeOf(grid, w), measured: false };
  }
  // 카드가 되었을 때의 진짜 키 — 안 보이는 재는 상자에 그 위젯 카드를 미리 그려 둠(위젯 · 카드로 잡히지 않게 data-wb · data-bc는 떼어 둠)
  function probeOf(grid, w) {
    try {
      const pc = Canvas.widgetEl(w); pc.classList.add('wbc'); pc.style.left = ''; pc.style.top = ''; pc.style.zIndex = ''; pc.style.width = grid._cw + 'px';
      Canvas.paint(pc, w); sizeCard(pc, w); pc.classList.remove('sel');
      [pc, ...pc.querySelectorAll('[data-wb],[data-bc],[data-kid]')].forEach(x => { x.removeAttribute('data-wb'); x.removeAttribute('data-bc'); x.removeAttribute('data-kid'); });
      const pr = el('<div class="wbk-probe" aria-hidden="true"></div>'); pr.style.width = grid._cw + 'px'; pr.appendChild(pc); grid.appendChild(pr); return pr;
    } catch (er) { console.warn('board probe', er); return null; }
  }
  function measure(D) {
    if (D.measured || !D.probe) return; const pc = D.probe.firstElementChild; if (!pc) return; D.measured = true;
    const rows = Math.max(2, Math.ceil((pc.offsetHeight + GY) / U8)); if (rows !== D.rows) { D.rows = rows; D.ph.style.height = (rows * U8 - GY) + 'px'; D.to = null; }
  }
  function kidDragMove(x, y) {
    const D = G.drag; if (!D || !D.kid) return; D.mx = x; D.my = y;
    const cv = cvEl(), dy = cv ? cv.scrollTop - D.sc0 : 0, ge = D.ge, gr = ge.getBoundingClientRect();
    D.el.style.left = (D.x0 + (x - D.cx)) + 'px'; D.el.style.top = (D.y0 + (y - D.cy) + dy) + 'px';
    const inside = ge.isConnected && x >= gr.left && x <= gr.right && y >= gr.top && y <= gr.bottom;
    if (inside) {   // 카드 안 — 줄 사이를 옮겨 다님(손이 줄의 위쪽 절반이면 그 앞으로 · 비켜 주는 줄은 미끄러짐)
      if (D.mode !== 'in') { D.mode = 'in'; D.kid.classList.remove('wbk-gone'); apply(D, null, null); D.ph.hidden = true; outPill(D, false); }
      const kids = $$(':scope > .wbg-b > .wbk', ge).filter(q => q !== D.kid); let ref = null;
      for (const q of kids) { const r = q.getBoundingClientRect(); if (y < r.top + r.height / 2) { ref = q; break; } }
      const key = ref ? ref.dataset.kid : 'end';
      if (key !== D.inKey) {
        D.inKey = key; const before = new Map(kids.map(q => [q, q.getBoundingClientRect().top]));
        if (ref) ref.before(D.kid); else $(':scope > .wbg-b', ge).appendChild(D.kid);
        if (!still()) before.forEach((t0, q) => { const d = t0 - q.getBoundingClientRect().top; if (!d) return; q.style.transition = 'none'; q.style.transform = `translateY(${d}px)`; void q.offsetHeight; q.style.transition = 'transform .16s ease'; q.style.transform = ''; setTimeout(() => { q.style.transition = ''; }, 220); });
      }
    } else {   // 카드 밖 — 판의 빈 칸(카드 끌기와 같은 셈) · 다른 그룹 카드 위면 그 그룹에 넣기
      if (D.mode !== 'out') { D.mode = 'out'; D.inKey = null; D.kid.classList.add('wbk-gone'); }
      measure(D);
      const { into, to } = aim(D, x, y, null);
      apply(D, into, to); outPill(D, !into);
    }
    edge(D);
  }
  // ‘이름’에서 빼기 — 유령 줄의 오른쪽 위에(카드 밖에 있는 동안 · 다른 그룹 카드 위에서는 ‘…에 넣기’가 대신)
  function outPill(D, show) {
    if (!show) { if (D.out) { D.out.remove(); D.out = null; } return; }
    if (!D.out) { const f = S.groups[D.gid], pl = el('<span class="wbout wbin" aria-hidden="true"></span>'); pl.textContent = `‘${(f && f.name) || '그룹'}’에서 빼기`; D.grid.appendChild(pl); D.out = pl; }
    D.out.style.left = (parseFloat(D.el.style.left) + D.el.offsetWidth - 8) + 'px'; D.out.style.top = (parseFloat(D.el.style.top) - 2) + 'px';
  }
  function kidDragEnd(cancel) {
    const D = G.drag; if (!D) return; G.drag = null;
    document.removeEventListener('keydown', D.key, true); if (D.raf) cancelAnimationFrame(D.raf);
    const g = D.grid, e = D.kid, ge = D.ge;
    D.el.remove(); D.ph.remove(); D.lanes.forEach(x => x.remove()); if (D.pill) D.pill.remove(); if (D.probe) D.probe.remove(); outPill(D, false);
    g.classList.remove('drag'); $$('.wbg.drop', g).forEach(q => q.classList.remove('drop'));
    e.classList.remove('wbk-ph', 'wbk-gone'); e.style.height = ''; document.body.classList.remove('wbc-dragging');
    const back = () => { const bd = $(':scope > .wbg-b', ge); if (bd && e.parentElement === bd) { const nx = D.orig.next && D.orig.next.isConnected && D.orig.next.parentElement === bd ? D.orig.next : null; bd.insertBefore(e, nx); } };
    if (cancel) { back(); U.dragEnded(); layGrid(g); scheduleRender(); return; }   // 그만두기 — 제자리(끄는 동안 쉬던 그 카드의 줄을 다시 그림)
    if (D.mode === 'in') { const ids = $$(':scope > .wbg-b > .wbk', ge).map(q => q.dataset.kid); layGrid(g); if (ids.join('|') !== D.ids0.join('|')) reorderKids(D.gid, ids); else scheduleRender(); return; }
    if (D.into) { back(); intoGroup(D); return; }   // 다른 그룹으로(제 그룹 카드에서 빠지고 그 카드의 줄 맨 끝에)
    const land = D.to ? D.land : null; if (!land) { back(); layGrid(g); scheduleRender(); return; }
    back(); outOfGroup(D, land);
  }
  // 편집 모드에서 끌어 바꾼 줄 차례 — 그 그룹의 ko(보드만의 차례 · 되돌리기 한 번). 보이지 않는 줄(작업대에서 닫았거나 보드에서 내린 것)은 그 뒤에 예전 차례로
  function reorderKids(gid, ids) {
    const g = S.groups[gid]; if (!g) return;
    const rest = kidsOrderAll(g).filter(id => !ids.includes(id)), ko = [...ids, ...rest];
    tx('그룹 안 줄 차례', put => put('groups', gid, Object.assign({}, g, { ko })), { quiet: true });
  }
  const kidsOrderAll = g => { const all = M.membersOf(g.id).sort(byDesk), ko = Array.isArray(g.ko) ? g.ko : [], at = new Map(ko.map((id, i) => [id, i])); return all.filter(w => at.has(w.id)).sort((a, b) => at.get(a.id) - at.get(b.id)).concat(all.filter(w => !at.has(w.id))).map(w => w.id); };
  // 카드 밖 빈 칸에 놓기 = 그룹에서 빼기 — 작업대 자리는 상자 옆(Groups.outOps — 상자 오른쪽 · 아래 · 빈 곳) · 보드 자리는 놓은 칸(u: 1) · 이 판의 카드도 다 그 자리로 굳힘 · 되돌리기 한 번 + 알림
  function outOfGroup(D, land) {
    const w = S.items[D.id], gr = S.groups[D.gid]; if (!w || !gr || w.group !== gr.id) { layGrid(D.grid); scheduleRender(); return; }
    if (typeof Docs !== 'undefined' && Docs.textLive === D.id) Docs.stopText();
    const nm = Canvas.title(w), gn = gr.name || '그룹', pins = pinsOf(D);
    tx(`‘${nm}’${eul(nm)} ‘${gn}’에서 뺐어요`, put => {   // 알림 + 되돌리기(tx)
      Groups.outOps(put, w, { bp: { c: land.c, r: land.r, u: 1 } });   // 위젯(그룹에서 빠짐 · 작업대 자리 · 보드 칸) + 제 그룹의 줄 차례(ko)에서 지움
      pins.forEach(([coll, cid, body]) => put(coll, cid, coll === 'groups' && cid === gr.id ? Object.assign({}, S.groups[cid], { bp: body.bp }) : body));   // 제 그룹은 방금 적은 모습(ko를 지운 것)에 자리만
    });
    Canvas.select(D.id, false);
  }
  const dragging = () => !!G.drag;
  const lastOf = zid => G.last.get('z:' + zid) || null;   // v6.4.1 미리보기 칸의 작은 그림(preview.js)

  return { on, form, setForm, toggle, paintBtn, offOf, unitsOf, count, paintBand, unboard, onboard, eye, showOnDesk, gcard, layGrid, dragging, toggleEdit, isEdit, lastOf, lpos, U8, GX, MINW };
})();
