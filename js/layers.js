/* ============================================================
   layers.js · 레이어 창 — 작업실 견본의 떠 있는 창(.wbl.float) 그대로. 지금 탭의 구역 줄 + 지금 구역의 줄(위에 있는 것이 위 — 줄 차례 = 겹침 차례).
     줄: 손잡이(끌어 차례 = 겹침 차례) · 눈(닫기 · 켜기) · 그림 · 이름 · 휴지통(지우기 — 되돌리기 있음 · v4.9 지운 것은 휴지통에 30일 — trash.js). 줄을 누르면 그것을 고르고 보이는 곳으로.
     v3 그룹(작가 앱 작업실 견본 v3 · v3.1 · v7.2 그대로): 그룹 줄(펴고 접는 › · 눈 = 상자째 닫기 · 색 네모 = 그 그룹의 색 창 · 이름 · 안의 수 · 휴지통 = 상자만 지움) 아래에 안의 위젯 줄(들여씀).
       줄 끌기(laySort — 작가 v7.2): 잡은 줄은 유령으로 손을 따라오고 놓일 자리는 점선 칸이 줄 사이를 옮겨 다님 · 그룹 줄 위 = 그 그룹 안으로(‘이름’에 넣기) ·
       그룹 밖 줄 사이 = 그룹에서 빼기(‘이름’에서 빼기) · 그룹 안 · 밖에서 줄끼리 차례(= 겹침 차례) · 넣기 · 빼기 · 차례는 되돌리기 한 번 · Esc = 그만두기.
     v3 구역 끄기 · 켜기(작가 v7.3): 이어보기 · 전체에서 구역 줄 앞에 눈(늘 보임) — 끄면 이어보기에서 이름표만 남기고 접히고 전체에서 빠짐(탭 보기는 그대로라 눈 없음 — 구역 메뉴에는 있음).
   ============================================================ */
const Layers = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const host = () => $('#wbl');
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eul = w => { const t = String(w || ''), c = t.charCodeAt(t.length - 1); return (c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 > 0 : /[013678]$/.test(t)) ? '을' : '를'; };
  let built = false;
  function build() {
    const h = host(); if (!h || built) return; built = true;
    h.innerHTML = `<div class="wbl-h"><span class="wbl-grip" title="끌어서 옮기기">${ic('grip')}</span><span class="wbl-ic">${ic('layers')}</span><b>레이어</b><span class="wbl-zn"></span><span class="wbl-bdc" hidden title="보드를 보는 동안 — 눈 = 보드에 보이기 · 줄을 누르면 그 카드로">보드</span><span class="sp"></span><button type="button" class="wbl-b vb-lpk" data-pick aria-pressed="false" title="여러 개 고르기 — 골라서 한 번에 지우기" aria-label="여러 개 고르기">${ic('picks')}</button><button type="button" class="wbl-b pin" title="오른쪽에 고정" aria-pressed="false">${Icons.svg('pin', 'ic')}</button><button type="button" class="wbl-b fold" title="접기 · 펴기">${ic('chevron')}</button><button type="button" class="wbl-b" data-close title="닫기">${ic('x')}</button></div><div class="wbl-list" role="list"></div><span class="wbl-rz" aria-hidden="true" title="끌어서 크기"></span>`;
    $('[data-close]', h).addEventListener('click', () => open(false));
    $('[data-pick]', h).addEventListener('click', () => { if (typeof Pick === 'undefined') return; if (Pick.modal) Pick.stop(); else Pick.start(); });   // v4.8 여러 개 고르기(pick.js)
    $('.fold', h).addEventListener('click', () => { UI.lwfold = !UI.lwfold; saveUI(); h.classList.toggle('folded', !!UI.lwfold); if (docked()) { place(); relayout(); } });
    // v8.4 고정(작가 12/18 ‘레이어 창의 고정 버튼 안먹힘 — 원래 무슨 기능?’) — 작가 앱 레이어 창의 핀 그대로: 오른쪽에 기둥으로 붙이기 ↔ 떠 있는 창.
    //   붙이면 판이 그만큼 비켜 줌(가리지 않음) · 접으면 좁은 기둥(52px) · 상자를 열면 상자 왼쪽 · 머리 끌기 · 크기 손잡이는 쉼 · 이 기기만(UI.lwpin) · 폰(760 이하)은 늘 떠 있는 창
    $('.pin', h).addEventListener('click', () => { UI.lwpin = !UI.lwpin; if (UI.lwpin) UI.lwfold = false; saveUI(); place(); relayout(); U.toast(UI.lwpin ? '레이어 창을 오른쪽에 고정했어요 — 핀을 다시 누르면 떠 있는 창으로' : '레이어 창을 떠 있는 창으로 돌렸어요', 2600); });
    const head = $('.wbl-h', h); let s0 = null;
    U.drag(head, { skip: ev => !!ev.target.closest('button') || docked(),
      onStart: mv => { s0 = { x: h.offsetLeft, y: h.offsetTop, cx: mv.clientX, cy: mv.clientY }; h.classList.add('moving'); },
      onMove: mv => { if (!s0) return; const st = $('#cstage'); const x = Math.max(0, Math.min(st.clientWidth - 80, s0.x + mv.clientX - s0.cx)), y = Math.max(0, Math.min(st.clientHeight - 42, s0.y + mv.clientY - s0.cy)); h.style.left = x + 'px'; h.style.top = y + 'px'; h.style.right = 'auto'; h.classList.remove('vb-home'); },
      onEnd: () => { h.classList.remove('moving'); if (!s0) return; s0 = null; UI.lw = Object.assign({}, UI.lw || {}, { x: h.offsetLeft, y: h.offsetTop }); saveUI(); } });
    let r0 = null;
    U.drag($('.wbl-rz', h), { skip: () => docked(), onStart: mv => { r0 = { w: h.offsetWidth, hh: h.offsetHeight, cx: mv.clientX, cy: mv.clientY }; h.classList.remove('fit'); },
      onMove: mv => { if (!r0) return; h.style.width = Math.max(220, r0.w + mv.clientX - r0.cx) + 'px'; h.style.height = Math.max(160, r0.hh + mv.clientY - r0.cy) + 'px'; },
      onEnd: () => { if (!r0) return; r0 = null; UI.lw = Object.assign({}, UI.lw || {}, { w: h.offsetWidth, h: h.offsetHeight }); saveUI(); } });
    const list = $('.wbl-list', h);
    list.addEventListener('click', ev => {
      if (typeof Pick !== 'undefined' && !Pick.modal && Pick.can() && (ev.shiftKey || ev.ctrlKey || ev.metaKey)) {   // v6.2 평소 Shift · Ctrl+줄 누르기 = 판의 고르기와 같은 고른 것(Shift = 마지막에 고른 줄부터 사이의 줄도 · Ctrl = 하나씩) — 눈 · 휴지통 · 접기는 그대로
        const r1 = ev.target.closest('.wbl-r'); if (r1 && r1.dataset.k === 'w' && !ev.target.closest('.ey, .tr, .cv, .wt-grip')) { ev.preventDefault(); if (ev.shiftKey && Pick.on) Pick.toggle(r1.dataset.id, true); else Pick.add(r1.dataset.id); return; }
      }
      if (typeof Pick !== 'undefined' && Pick.on && !Pick.modal && !ev.target.closest('.ey, .tr, .cv, .wt-grip, .wbl-zh')) Pick.stop();   // v6.2 그냥 누르면 고른 것은 풀고 그 줄 그대로
      if (typeof Pick !== 'undefined' && Pick.modal) {   // v4.8 고르는 동안 — 위젯 줄을 누르면 고름(Shift = 사이의 줄도) · 눈 · 휴지통 · 접기 · 끌기는 쉼 · 구역 줄은 그대로(그 구역으로)
        const zh0 = ev.target.closest('.wbl-zh'); if (zh0) { if (!ev.target.closest('.wbl-ze')) { Canvas.setZone(zh0.dataset.z); render(); } return; }
        const r0 = ev.target.closest('.wbl-r'); if (r0 && r0.dataset.k === 'w') Pick.toggle(r0.dataset.id, ev.shiftKey);
        return;
      }
      if (ev.target.closest('.wt-grip')) return;   // 손잡이를 눌렀다 뗀 것은 아무 일 없음(끌기만)
      { const ze = ev.target.closest('.wbl-zh .wbl-ze'); if (ze) { ev.stopPropagation(); Canvas.toggleZone(ze.dataset.ze); return; } }   // v3 구역 눈
      const zh = ev.target.closest('.wbl-zh'); if (zh) { Canvas.setZone(zh.dataset.z); render(); return; }
      { const pg = ev.target.closest('.wbl-pg'); if (pg) { Tarae.open(pg.dataset.t, pg.dataset.id); return; } }   // v4 장 줄 = 타래 창의 그 장
      const row = ev.target.closest('.wbl-r'); if (!row) return; const id = row.dataset.id, isG = row.dataset.k === 'g';
      if (!isG && ev.target.closest('.cv')) { UI.lopen = Object.assign({}, UI.lopen || {}); if (UI.lopen[id]) delete UI.lopen[id]; else UI.lopen[id] = true; saveUI(); render(); return; }   // v4 타래 줄 › = 장 줄 펴고 접기(이 기기만)
      const bd = (typeof Board !== 'undefined' && Board.on());   // v6.1 보드를 보는 동안 — 눈 = 보드에 보이기(작업대의 눈과 따로 · 작업대에서 닫아 둔 것은 올리면 둘 다에)
      if (ev.target.closest('.ey') && bd) { const it = (isG ? S.groups : S.items)[id]; const wasOff = Board.offOf(it); Board.eye(id, isG ? 'g' : 'w'); if (wasOff) requestAnimationFrame(() => Canvas.pick(id)); return; }
      if (bd && !ev.target.closest('.tr, .cv, .kd.sw')) { const it = (isG ? S.groups : S.items)[id]; if (it && Board.offOf(it)) { Board.onboard(id, isG ? 'g' : 'w'); requestAnimationFrame(() => Canvas.pick(id)); return; } }
      if (ev.target.closest('.ey')) {
        if (isG) { const g = S.groups[id]; if (!g) return; if (g.hidden) { Groups.show(id, true); requestAnimationFrame(() => Canvas.pick(id)); } else Groups.close(id); return; }
        const w = S.items[id]; if (!w) return; const g = M.liveGroup(w);
        if (w.hidden || (g && g.hidden)) { Canvas.showWidget(id); requestAnimationFrame(() => Canvas.pick(id)); } else Canvas.closeWidget(id); return;
      }
      if (ev.target.closest('.tr')) { if (isG) Groups.remove(id); else Canvas.removeWidget(id); return; }
      if (ev.target.closest('.cv')) { UI.lfold = Object.assign({}, UI.lfold || {}); if (UI.lfold[id]) delete UI.lfold[id]; else UI.lfold[id] = true; saveUI(); render(); return; }   // 그룹 줄 › = 안의 줄 펴고 접기(이 기기만)
      if (isG && ev.target.closest('.kd.sw')) { Groups.color(id); return; }   // 그룹 줄의 색 네모 = 그 그룹의 색 창(작가 v3.1)
      if (isG) { const g = S.groups[id]; if (g && g.hidden) { Groups.show(id, true); requestAnimationFrame(() => Canvas.pick(id)); return; } Canvas.pick(id); return; }
      const w = S.items[id]; const g = w && M.liveGroup(w);
      if (w && (w.hidden || (g && g.hidden))) { Canvas.showWidget(id); requestAnimationFrame(() => Canvas.pick(id)); return; }
      Canvas.pick(id);
    });
    list.addEventListener('keydown', ev => { if (ev.key !== 'Enter' && ev.key !== ' ') return; if (typeof Pick !== 'undefined' && Pick.modal) { const r = ev.target.closest('.wbl-r'); if (r && ev.target === r && r.dataset.k === 'w') { ev.preventDefault(); Pick.toggle(r.dataset.id, false); } return; } const pg = ev.target.closest('.wbl-pg'); if (pg && ev.target === pg) { ev.preventDefault(); Tarae.open(pg.dataset.t, pg.dataset.id); return; } const r = ev.target.closest('.wbl-r'); if (!r || ev.target !== r) return; ev.preventDefault(); Canvas.pick(r.dataset.id); });
    const menuAt = (ev, x, y) => {
      if (typeof Pick !== 'undefined' && Pick.modal) return true;   // v4.8 고르는 동안 줄 메뉴는 쉼
      const zh = ev.target.closest && ev.target.closest('.wbl-zh'); if (zh) { Canvas.zoneMenu(zh.dataset.z, x, y); return true; }
      const pg = ev.target.closest && ev.target.closest('.wbl-pg'); if (pg) { Tarae.pageMenu(pg.dataset.id, x, y, 'layer'); return true; }   // v4 장 줄 — 장 메뉴
      const row = ev.target.closest && ev.target.closest('.wbl-r'); if (!row) return false;
      if (row.dataset.k === 'g') Groups.menu(row.dataset.id, x, y); else Canvas.widgetMenu(row.dataset.id, x, y); return true;
    };
    list.addEventListener('contextmenu', ev => { if (ev.target.closest('.wt-grip')) return; const zh = ev.target.closest('.wbl-zh'), row = ev.target.closest('.wbl-r, .wbl-pg'); if (!zh && !row) return; ev.preventDefault(); menuAt(ev, ev.clientX, ev.clientY); });
    U.longPress(list, ev => { if (ev.target.closest && ev.target.closest('.wt-grip')) return; menuAt(ev, ev.clientX, ev.clientY); });
    laySort(list);
    place();
  }
  const narrowW = () => matchMedia('(max-width:760px)').matches;
  const docked = () => !!UI.lwpin && !narrowW();
  // 판 폭이 바뀌었으니 다시 그림(보드 줄 수 · 구역 띠 · 원고 곁)
  function relayout() { requestAnimationFrame(() => { if (typeof App !== 'undefined' && App.render) App.render(); }); }
  function paintPin(h) {
    const cs = $('#cstage'), on = docked() && !h.hidden, pb = $('.pin', h);
    h.classList.toggle('dock', docked()); h.classList.toggle('float', !docked());
    if (cs) { cs.classList.toggle('vb-ldock', on); cs.classList.toggle('vb-ldockf', on && !!UI.lwfold); }
    if (pb) { pb.classList.toggle('on', docked()); pb.setAttribute('aria-pressed', String(docked())); pb.title = docked() ? '고정 풀기 — 떠 있는 창으로' : '오른쪽에 고정'; pb.hidden = narrowW(); }
  }
  function place() {
    const h = host(); const lw = UI.lw || {};
    paintPin(h);
    if (docked()) { ['left', 'top', 'right', 'width', 'height'].forEach(k => { h.style[k] = ''; }); h.classList.remove('vb-home', 'fit'); h.classList.toggle('folded', !!UI.lwfold); return; }
    h.classList.add('fit');
    if (lw.w) { h.style.width = lw.w + 'px'; h.classList.remove('fit'); } else h.style.width = '292px';
    if (lw.h) h.style.height = lw.h + 'px';
    if (lw.x != null) { h.classList.remove('vb-home'); h.style.left = lw.x + 'px'; h.style.top = (lw.y || 14) + 'px'; h.style.right = 'auto'; } else { h.classList.add('vb-home'); h.style.right = ''; h.style.left = 'auto'; h.style.top = homeTop() + 'px'; }
    h.classList.toggle('folded', !!UI.lwfold);
  }
  // v4.5.1 옮긴 적 없는 레이어 창의 처음 자리 = 소분류 이름 줄 바로 아래 · 상자가 열려 있으면 상자 왼쪽(vbox.css .vb-home) — 이름 줄 오른쪽 끝 ‘찾기’를 가리지 않게
  function homeTop() {
    const h = host(), op = (h && h.offsetParent) || $('#cstage'); if (!op) return 14;
    const o = op.getBoundingClientRect(), ch = $$('.carpage .carhead', op).find(e => { const r = e.getBoundingClientRect(); return r.height > 0 && r.right > o.left && r.left < o.right; });
    if (!ch) return 14; const b = Math.round(ch.getBoundingClientRect().bottom - o.top + 10);
    return b > 14 && b < 160 ? b : 14;
  }
  function home() { const h = host(); if (h && !h.hidden && h.classList.contains('dock') !== docked()) place(); if (!h || h.hidden || !h.classList.contains('vb-home')) return; const t = homeTop() + 'px'; if (h.style.top !== t) h.style.top = t; }
  function open(on) {
    build(); if (on == null) on = !UI.layers; UI.layers = !!on; saveUI();
    host().hidden = !UI.layers; const b = $('#layersbtn'); if (b) b.setAttribute('aria-pressed', UI.layers ? 'true' : 'false');
    if (UI.layers) { place(); render(); } else paintPin(host());
    if (UI.lwpin) relayout();   // v8.4 붙여 둔 창을 열고 닫으면 판 폭이 바뀜
  }
  const kdOf = w => {
    if (w.kind === 'video') { const src = M.thumbSrc(w); return src ? `<span class="kd vb-kth"><img src="${esc(src)}" alt=""></span>` : `<span class="kd vb-kth vb-kph">${Canvas.PLAY}</span>`; }
    if (w.kind === 'link') return `<span class="kd vb-kfav">${Scrap.iconHtml(w)}</span>`;   // v2.6 스크랩존
    if (w.kind === 'image') { const d = Scrap.cached(w.blob); return d ? `<span class="kd vb-kth"><img src="${d}" alt=""></span>` : `<span class="kd">${ic('image')}</span>`; }
    if (w.kind === 'file') return `<span class="kd vb-kfav">${Scrap.fileBadge(w)}</span>`;   // v2.7 파일 — 종류 표
    if (w.kind === 'doc') return `<span class="kd">${Icons.svg('doc', 'ic')}</span>`;   // v2.8 문서
    if (w.kind === 'tarae') return `<span class="kd vb-ktr">${Icons.svg('tarae', 'ic')}</span>`;   // v4 타래
    if (w.kind === 'text' && w.bare) return `<span class="kd">${ic('ttext')}</span>`;   // v4.2 텍스트
    if (w.kind === 'mood') return `<span class="kd">${ic('palette')}</span>`;   // v8.2 무드보드
    if (w.kind === 'snip') return `<span class="kd">${ic('board')}</span>`;   // v8.2 메모 보드
    if (w.kind === 'kw') return `<span class="kd">${ic('tag')}</span>`;   // v8.3 키워드 보관함
    if (w.kind === 'chk') return `<span class="kd">${ic('checks')}</span>`;   // v8.3 체크리스트
    if (w.kind === 'quest') return `<span class="kd">${ic('quest')}</span>`;   // v8.3 퀘스트
    if (w.kind === 'shots') return `<span class="kd">${ic('shots')}</span>`;   // v9.0 장면 묶음
    if (w.kind === 'book') return `<span class="kd">${ic('bookw')}</span>`;   // v9.9 책
    if (w.kind === 'text' && w.ms) return `<span class="kd">${Icons.svg('book', 'ic')}</span>`;   // v8.2 원고 본문
    return `<span class="kd">${ic('type')}</span>`;
  };
  // 지금 구역의 줄 — 구역 판의 것(위젯 · 그룹)을 겹친 차례로(위가 위) · 그룹 줄 아래에 안의 위젯 줄(그 안의 겹친 차례)
  const byZ = (a, b) => (b.z || 0) - (a.z || 0) || (b.createdAt || 0) - (a.createdAt || 0);
  function unitsOf(zid) {
    const W = M.looseOf(zid).map(w => ({ w })), G = M.groupsOf(zid).map(g => ({ g, kids: M.membersOf(g.id).sort(byZ) }));
    return [...W, ...G].sort((a, b) => byZ(a.w || a.g, b.w || b.g));
  }
  const zoneEye = z => `<button type="button" class="wbl-ze" data-ze="${esc(z.id)}" aria-pressed="${!z.off}" aria-label="${z.off ? '구역 켜기' : '구역 끄기'}" title="${z.off ? '구역 켜기' : '구역 끄기 — 이어보기 · 전체에서 접혀요'}">${ic(z.off ? 'eyeoff' : 'eye')}</button>`;
  const grip = nm => `<button type="button" class="wt-grip" tabindex="-1" aria-label="‘${esc(nm)}’ 줄 옮기기 — 끌어서 차례" title="끌어서 차례(겹침) 바꾸기 · 그룹 줄 위에 놓으면 그 그룹 안으로">${ic('grip')}</button>`;
  function wRow(w, g) {
    const bd = (typeof Board !== 'undefined' && Board.on()), off = bd ? Board.offOf(w) : !!w.hidden || !!(g && g.hidden), nm = Canvas.title(w);   // v6.1 보드면 보드에 보이는가
    // v4 타래 줄 — 이름 앞 ›(안의 장 줄 펴고 접기 · 처음은 접힘 · 이 기기만) · 장 수 · 휴지통은 장까지. 장 줄은 바로 아래(.wbl-pgs — 줄 끌기의 줄이 아님: 누르면 타래 창의 그 장)
    // v4.4 갈래 — 본줄만 · 장 수 옆 ‘갈래 n’(작가 12/9 23:43 ④ ★)
    const tr = w.kind === 'tarae', L = tr ? Tarae.line(w.id) : null, open = tr && !!(UI.lopen || {})[w.id];
    const row = `<div class="wbl-r wt-r${g ? ' kid' : ''}${off ? ' off' : ''}${Canvas.V.sel === w.id ? ' sel' : ''}${tr ? ' vb-tr' : ''}" role="listitem" data-id="${esc(w.id)}" data-k="w" tabindex="0" title="${esc(nm)}">${grip(nm)}${tr ? `<button type="button" class="cv${open ? ' open' : ''}" aria-label="${open ? '장 줄 접기' : '장 줄 펴기'}" title="${open ? '장 줄 접기' : '장 줄 펴기'}">${ic('chevron')}</button>` : ''}<button type="button" class="ey" aria-pressed="${!off}" title="${bd ? (off ? '보드에 올리기' : '보드에서 내리기 — 작업대에는 그대로') : off ? '다시 켜기' : '닫기 — 눈 끄기'}">${ic(off ? 'eyeoff' : 'eye')}</button>${kdOf(w)}<span class="nm">${esc(nm)}</span>${tr ? `<span class="ct">${esc(Tarae.countOf(w.id) || '0장')}</span>` : ''}<button type="button" class="tr" title="${tr ? '타래 지우기 — 안의 장도 · 휴지통에 30일(되돌리기 있음)' : '지우기 — 휴지통에 30일(되돌리기 있음)'}">${ic('trash')}</button></div>`;
    if (!tr || !open || !L.length) return row;
    let vi = 0;   // v4.1 메모 장 줄 = 번호 없이 메모 그림 · 첫 줄
    return row + `<div class="wbl-pgs${g ? ' kid' : ''}" data-t="${esc(w.id)}">${L.map(p => { if (Tarae.isMemo(p)) { const t = Tarae.memoName(p); return `<div class="wbl-pg vb-lm" role="listitem" tabindex="0" data-t="${esc(w.id)}" data-id="${esc(p.id)}" title="${esc(`메모 · ${t} — 누르면 타래 창`)}"><i></i><span class="kd vb-kmemo">${Icons.svg('memo', 'ic')}</span><span class="nm">${esc(t)}</span></div>`; } const i = vi++, t = p.kind === 'video' ? (p.title || `제목 없음 · ${p.vid}`) : Canvas.title(p); return `<div class="wbl-pg" role="listitem" tabindex="0" data-t="${esc(w.id)}" data-id="${esc(p.id)}" title="${esc(`${i + 1}장 · ${t} — 누르면 타래 창`)}"><i>${i + 1}</i>${kdOf(p)}<span class="nm">${esc(t)}</span></div>`; }).join('')}</div>`;   // v4.3 링크 · 그림 · 문서 · 파일 장도 판의 그 위젯 줄과 같은 그림(kdOf)
  }
  function gRow(g, n, open) {
    const nm = g.name || '그룹', bd = (typeof Board !== 'undefined' && Board.on()), goff = bd ? Board.offOf(g) : !!g.hidden;   // v6.1
    return `<div class="wbl-r g${goff ? ' off' : ''}${Canvas.V.sel === g.id ? ' sel' : ''}" role="listitem" data-id="${esc(g.id)}" data-k="g" tabindex="0" title="${esc(nm)}">${grip(nm)}<button type="button" class="cv${open ? ' open' : ''}" aria-label="${open ? '안의 줄 접기' : '안의 줄 펴기'}" title="${open ? '안의 줄 접기' : '안의 줄 펴기'}">${ic('chevron')}</button><button type="button" class="ey" aria-pressed="${!goff}" title="${bd ? (goff ? '보드에 올리기 — 그룹 카드째' : '보드에서 내리기 — 그룹 카드째 · 작업대에는 그대로') : g.hidden ? '다시 켜기 — 상자째' : '닫기 — 상자째 눈 끄기'}">${ic(goff ? 'eyeoff' : 'eye')}</button><button type="button" class="kd sw" style="--fh:${esc(Groups.hueCss(g.hue))}" aria-label="‘${esc(nm)}’ 색 바꾸기" title="색 바꾸기"><i></i></button><span class="nm">${esc(nm)}</span><span class="ct">${n}</span><button type="button" class="tr" title="그룹 지우기 — 상자만(안의 것은 그 자리에)">${ic('trash')}</button></div>`;
  }
  function render() {
    const h = host(); if (!h || h.hidden) return; build(); home();
    const page = Canvas.curPage(), tab = Canvas.curTab(page), zone = Canvas.curZone();
    $('.wbl-zn', h).textContent = tab ? tab.name : '';
    { const pb = $('.wbl-bdc', h); if (pb) pb.hidden = !(typeof Board !== 'undefined' && Board.on()); }   // v6.1 보드를 보는 동안 머리의 ‘보드’(작업실 견본 그대로)
    const list = $('.wbl-list', h); if (list.querySelector('.sorting')) return;   // 줄을 끄는 동안에는 다시 그리지 않음
    if (!tab) { list.innerHTML = '<div class="wbl-empty">탭이 없어요 — 먼저 탭을 만들어요.</div>'; return; }
    const zones = M.zonesOf(tab.id), eyeOn = Canvas.view() !== 'tab';   // 구역 눈 = 이어보기 · 전체에서만(탭 보기는 그대로 보이므로)
    let html = '';
    zones.forEach(z => {
      const items = M.itemsOf(z.id); const cur = zone && z.id === zone.id, zoff = eyeOn && !!z.off;
      html += `<div class="wbl-zh go ${cur ? 'cur' : ''} ${zoff ? 'off' : ''}" data-z="${esc(z.id)}" title="누르면 이 구역으로 · 우클릭 메뉴">${eyeOn ? zoneEye(z) : ''}<span>${esc(typeof Story !== 'undefined' ? Story.zName(z.id) : z.name)}</span><em>${items.length}</em></div>`;
      if (!cur) return;
      if (zoff) { html += '<p class="wbl-empty wbl-zoff">꺼 둔 구역이에요 — 눈을 누르면 켜져요</p>'; return; }
      const U0 = unitsOf(z.id); const lf = UI.lfold || {};
      html += `<div class="wt-mv wbl-mv" data-z="${esc(z.id)}">` + U0.map(u => u.w ? wRow(u.w, null) : `<div class="wt-r wbl-g" data-id="${esc(u.g.id)}">${gRow(u.g, u.kids.length, !lf[u.g.id])}${!lf[u.g.id] && u.kids.length ? `<div class="wt-mv wbl-kids">${u.kids.map(w => wRow(w, u.g)).join('')}</div>` : ''}</div>`).join('') + (U0.length ? '' : '<div class="wbl-empty">이 구역에는 위젯이 없어요.</div>') + `</div>`;
    });
    if (!zones.length) html = '<div class="wbl-empty">구역이 없어요 — 머리의 ‘+ 구역’.</div>';
    if (list._h !== html) { const st = list.scrollTop; list.innerHTML = html; list._h = html; list.scrollTop = st; if (typeof Scrap !== 'undefined') Scrap.wireIcon(list); }
    if (typeof Clip !== 'undefined') Clip.mark();   // v3.2 잘라 둔 줄은 옅게   // 같으면 그대로(손 올린 줄 · 초점이 풀리지 않게)
    if (typeof Pick !== 'undefined') Pick.sync();   // v4.8 고른 줄 표시
  }
  function paintSel() { const h = host(); if (!h || h.hidden) return; $$('.wbl-r', h).forEach(r => r.classList.toggle('sel', r.dataset.id === Canvas.V.sel)); }
  // 색 창에서 고르는 동안 — 그 그룹 줄의 색 네모도 함께(적히기 전의 미리 보기)
  function hueSeen(gid, css) { const h = host(); const sw = h && h.querySelector(`.wbl-r.g[data-id="${CSS.escape(gid)}"] .kd.sw`); if (sw) sw.style.setProperty('--fh', css); }

  /* ---------- 줄 끌기(작가 wb.js laySort — 그룹에 넣고 빼고 · 차례) ----------
     놓일 자리는 손(포인터)으로 셈: 손 아래 줄의 위쪽 절반 = 그 줄 앞 · 아래쪽 절반 = 그 줄 뒤 · 그룹 줄은 위 1/4만 ‘앞’, 나머지는 ‘그 그룹 안 맨 위’ ·
     그룹 안 마지막 줄의 아래쪽에서 손을 왼쪽으로 당기면 그룹 바로 아래(밖) · 그룹 바로 아래 줄에서 오른쪽으로 밀면 그 그룹 끝(안) · 맨 아래 빈 데 = 맨 끝(그룹 밖) ·
     그룹 줄을 끌면 안의 줄을 접어 한 덩어리로(그룹은 그룹 안에 못 들어감). 놓으면 넣기 · 빼기와 새 겹친 차례를 한 번에(되돌리기 한 번) · Esc = 그만두기 */
  const OUTDX = 14;
  function laySort(list) {
    let S0 = null;
    const yIn = cy => cy - list.getBoundingClientRect().top + list.scrollTop, xIn = cx => cx - list.getBoundingClientRect().left;
    const kidsBox = gb => { let k = gb.querySelector(':scope > .wbl-kids'); if (!k) { k = el('<div class="wt-mv wbl-kids"></div>'); gb.appendChild(k); } return k; };
    const lastKid = gb => { const ks = $$(':scope > .wbl-kids > .wbl-r', gb).filter(r => !S0 || r !== S0.row); return ks[ks.length - 1] || null; };
    const geom = () => $$('.wbl-r', list).filter(r => r !== S0.row && !S0.unit.contains(r) && !r.classList.contains('wbl-ghost')).map(r => { const g = r.classList.contains('g'), kid = r.classList.contains('kid'); const unit = g ? r.closest('.wbl-g') : r; return { r, g, kid, unit, grp: kid ? r.closest('.wbl-g') : null, mv: unit.closest('.wbl-mv'), top: r.offsetTop, bot: r.offsetTop + r.offsetHeight }; }).filter(o => o.mv === S0.mv);
    function aim(x, y) {
      { const t = S0.unit.offsetTop, h = S0.unit.offsetHeight;   // 손이 제 점선 칸 위면 그대로 — 왼쪽 · 오른쪽으로 당기는 손은 받음
        if (y >= t && y < t + h) { if (S0.isGroup) return null; const dx = x - S0.xg, gb = S0.unit.closest('.wbl-g'); if (gb && dx <= -OUTDX && !S0.unit.nextElementSibling) return { kind: 'after', unit: gb }; const pv = !gb && S0.unit.previousElementSibling; if (pv && pv.classList.contains('wbl-g') && dx >= OUTDX) return { kind: 'endg', grp: pv }; return null; } }
      { const mt = S0.mv.offsetTop, mb = mt + S0.mv.offsetHeight; if (y < mt - 4 || y > mb + 44) return null; }   // 제 구역 묶음 밖(창 머리 쪽 · 다른 구역 줄)이면 그대로
      const G = geom(); if (!G.length) return { kind: 'end' };
      const first = G[0], last = G[G.length - 1];
      let hit = G.find(o => y >= o.top && y < o.bot);
      if (!hit) {
        if (y < first.top) return S0.isGroup || !first.kid ? { kind: 'before', unit: first.unit } : { kind: 'before', unit: first.r, grp: first.grp };
        if (y >= last.bot) return { kind: 'end' };   // 맨 아래 빈 데 = 맨 끝(그룹 밖)
        hit = G.reduce((a, o) => (Math.min(Math.abs(o.top - y), Math.abs(o.bot - y)) < Math.min(Math.abs(a.top - y), Math.abs(a.bot - y)) ? o : a));
      }
      const mid = (hit.top + hit.bot) / 2;
      if (S0.isGroup) { const blk = hit.grp || hit.unit, t = blk.offsetTop, bt = t + blk.offsetHeight; return y < (t + bt) / 2 ? { kind: 'before', unit: blk } : { kind: 'after', unit: blk }; }
      if (hit.g) return y < hit.top + (hit.bot - hit.top) * 0.25 ? { kind: 'before', unit: hit.unit } : { kind: 'into', grp: hit.unit };
      if (hit.kid) { const up = y < mid; if (!up && hit.r === lastKid(hit.grp) && x - S0.xg <= -OUTDX) return { kind: 'after', unit: hit.grp }; return { kind: up ? 'before' : 'after', unit: hit.r, grp: hit.grp }; }
      return y < mid ? { kind: 'before', unit: hit.unit } : { kind: 'after', unit: hit.unit };
    }
    const snapRows = () => { const m = new Map(); $$('.wbl-r', list).forEach(e => { if (e !== S0.row && !e.classList.contains('wbl-ghost')) m.set(e, e.getBoundingClientRect().top); }); return m; };
    const flip = before => { if (still()) return; before.forEach((t0, e) => { if (!e.isConnected) return; const d = t0 - e.getBoundingClientRect().top; if (!d) return; e.style.transition = 'none'; e.style.transform = `translateY(${d}px)`; void e.offsetHeight; e.style.transition = 'transform .16s ease'; e.style.transform = ''; const end = () => { e.style.transition = ''; e.removeEventListener('transitionend', end); }; e.addEventListener('transitionend', end); setTimeout(end, 220); }); };
    const pillAt = (gb, txt) => { let pl = list.querySelector(':scope > .wbl-in'); if (!gb) { if (pl) pl.remove(); return; } if (!pl) { pl = el('<span class="wbl-in wbin" aria-hidden="true"></span>'); list.appendChild(pl); } pl.textContent = txt; const hd = $(':scope > .wbl-r', gb) || gb; pl.style.left = (hd.offsetLeft + hd.offsetWidth - 10) + 'px'; pl.style.top = (hd.offsetTop + hd.offsetHeight / 2) + 'px'; };
    const outPill = () => { let pl = list.querySelector(':scope > .wbl-out'); const show = !!S0.kidOf && !S0.unit.closest('.wbl-g'); if (!show) { if (pl) pl.remove(); return; } if (!pl) { pl = el('<span class="wbl-out wbin" aria-hidden="true"></span>'); list.appendChild(pl); } const g = S.groups[S0.kidOf]; pl.textContent = `‘${(g && g.name) || '그룹'}’에서 빼기`; pl.style.left = (S0.unit.offsetLeft + S0.unit.offsetWidth - 10) + 'px'; pl.style.top = (S0.unit.offsetTop + S0.unit.offsetHeight / 2) + 'px'; };
    function place(t) {
      if (!t) return;
      const key = t.kind + ':' + (t.unit ? t.unit.dataset.id : '') + ':' + (t.grp ? t.grp.dataset.id : '');
      if (key === S0.key) return; S0.key = key; S0.moved = true;
      const before = snapRows();
      if (t.kind === 'into') { const kb = kidsBox(t.grp); kb.insertBefore(S0.unit, kb.firstChild); }
      else if (t.kind === 'endg') kidsBox(t.grp).appendChild(S0.unit);
      else if (t.kind === 'end') S0.mv.appendChild(S0.unit);
      else if (t.kind === 'before') t.unit.before(S0.unit);
      else if (t.kind === 'after') t.unit.after(S0.unit);
      if (!S0.isGroup) S0.row.classList.toggle('kid', !!S0.unit.closest('.wbl-g'));
      $$('.wbl-kids:empty', list).forEach(k => k.remove());
      flip(before);
      const ng = S0.isGroup ? null : S0.unit.closest('.wbl-g'), nid = ng ? ng.dataset.id : null;
      $$('.wbl-g.drop', list).forEach(g => { if (g !== ng || nid === S0.kidOf) g.classList.remove('drop'); });
      if (ng && nid !== S0.kidOf) { ng.classList.add('drop'); const g = S.groups[nid]; pillAt(ng, `‘${(g && g.name) || '그룹'}’에 넣기`); } else pillAt(null);
      outPill();
    }
    const edge = () => { if (!S0) return; S0.raf = 0; if (!S0.far) return; const q = list.getBoundingClientRect(), z = Math.min(36, Math.floor(q.height / 4)), d = S0.cy < q.top + z ? -8 : S0.cy > q.bottom - z ? 8 : 0; if (!d) return; const t0 = list.scrollTop; list.scrollTop += d; if (list.scrollTop !== t0) move(S0.cx, S0.cy); };
    function move(cx, cy) { if (!S0) return; S0.cx = cx; S0.cy = cy; if (!S0.far && Math.hypot(cx - S0.x0, cy - S0.y0) >= 8) S0.far = true; S0.ghost.style.top = (cy - S0.ghost.parentElement.getBoundingClientRect().top - S0.gy) + 'px'; place(aim(xIn(cx), yIn(cy))); if (!S0.raf) S0.raf = requestAnimationFrame(edge); }
    list.addEventListener('pointerdown', ev => {
      const g = ev.target.closest && ev.target.closest('.wt-grip'); if (!g || S0 || (ev.button !== 0 && ev.pointerType === 'mouse')) return;
      const row = g.closest('.wbl-r'); if (!row) return; const isGroup = row.classList.contains('g'), unit = isGroup ? row.closest('.wbl-g') : row, mv = unit && unit.closest('.wbl-mv'); if (!unit || !mv) return;
      ev.preventDefault();   // 포인터 캡처 없이 — 끄는 줄을 DOM에서 옮기는 순간 캡처가 풀리므로 움직임은 document에서 받음
      const kidGb = isGroup ? null : row.closest('.wbl-g');
      const L = list.parentElement, lr = L.getBoundingClientRect(), rr = row.getBoundingClientRect();
      const ghost = row.cloneNode(true); ghost.classList.add('wbl-ghost'); ghost.classList.remove('sel', 'kid'); ghost.style.width = rr.width + 'px'; ghost.style.left = (rr.left - lr.left) + 'px'; ghost.style.top = (rr.top - lr.top) + 'px'; L.appendChild(ghost);
      S0 = { row, unit, isGroup, mv, kidOf: kidGb ? kidGb.dataset.id : null, ghost, gy: ev.clientY - rr.top, x0: ev.clientX, y0: ev.clientY, xg: xIn(ev.clientX), far: false, origin: { parent: unit.parentNode, next: unit.nextSibling, kid: row.classList.contains('kid') }, key: null, moved: false, raf: 0, cx: ev.clientX, cy: ev.clientY, pid: ev.pointerId };
      S0.h0 = list.style.height; list.style.height = (list.offsetHeight + 40) + 'px';   // 끄는 동안 목록 키는 그대로 + 맨 아래 한 줄 빈 데(맨 끝 = 그룹 밖)
      unit.classList.add('wbl-ph'); if (isGroup) unit.classList.add('lift'); mv.classList.add('sorting'); document.body.classList.add('wt-dragging');
      const onMove = e => { if (e.pointerId !== S0.pid) return; move(e.clientX, e.clientY); };
      const onUp = e => { if (S0 && e.pointerId !== S0.pid) return; finish(false); };
      const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(true); } };
      document.addEventListener('pointermove', onMove); document.addEventListener('pointerup', onUp); document.addEventListener('pointercancel', onUp); document.addEventListener('keydown', onKey, true);
      S0.off = () => { document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerup', onUp); document.removeEventListener('pointercancel', onUp); document.removeEventListener('keydown', onKey, true); };
    });
    function finish(cancel) {
      const T = S0; if (!T) return; S0 = null; T.off(); if (T.raf) cancelAnimationFrame(T.raf);
      T.ghost.remove(); $$('.wbl-in, .wbl-out', list).forEach(p => p.remove()); $$('.wbl-g.drop', list).forEach(g => g.classList.remove('drop'));
      T.unit.classList.remove('wbl-ph', 'lift'); T.mv.classList.remove('sorting'); document.body.classList.remove('wt-dragging'); list.style.height = T.h0 || '';
      list._h = null;   // 끄는 동안 줄을 옮겼으므로 다음 그리기는 늘 새로
      const back = () => { const { parent, next } = T.origin; if (parent.isConnected) parent.insertBefore(T.unit, next && next.isConnected ? next : null); if (!T.isGroup) T.row.classList.toggle('kid', T.origin.kid); $$('.wbl-kids:empty', list).forEach(k => k.remove()); };
      if (cancel || !T.moved) { back(); if (cancel) U.dragEnded(); return; }
      U.dragEnded();
      const zid = T.mv.dataset.z; if (!zid || !S.zones[zid]) { back(); render(); return; }
      const id = T.row.dataset.id, ng = T.isGroup ? null : T.unit.closest('.wbl-g'), to = ng ? ng.dataset.id : null, from = T.kidOf || null;
      // 새 겹친 차례 = 화면의 줄 차례 그대로(위 줄이 위) — 구역 판의 것(위젯 · 그룹) · 그룹마다 안의 것. 안의 줄을 접어 둔 그룹은 예전 차례에 끌어 넣은 것만 맨 위에
      const top = $$(':scope > .wt-r', T.mv).map(u => ({ id: u.dataset.id, g: u.classList.contains('wbl-g') }));
      const kidsOf = {}; $$(':scope > .wbl-g', T.mv).forEach(gb => { const gid = gb.dataset.id, was = M.membersOf(gid).filter(w => w.id !== id).sort(byZ).map(w => w.id), shown = $$(':scope > .wbl-kids > .wt-r', gb).map(r => r.dataset.id);
        kidsOf[gid] = gb.querySelector(':scope > .wbl-kids') && shown.filter(x => x !== id).length >= was.length ? shown : (shown.includes(id) ? [id, ...was] : was); });
      const next = {}; const want = (coll, oid) => { const k = coll + '/' + oid; if (!next[k]) { const cur = S[coll][oid]; if (!cur) return null; next[k] = { coll, id: oid, body: Object.assign({}, cur) }; } return next[k].body; };
      let label = '겹침 차례', gNm = '';
      if (to !== from) {
        const w = S.items[id]; if (!w) { back(); render(); return; }
        if (to) { const g = S.groups[to]; if (!g) { back(); render(); return; } const sp = Groups.groupSpot(g, w.w || 300, w.h || 180); const b = want('items', id); b.group = to; b.x = sp.x; b.y = sp.y; if (sp.w !== (g.w || 0) || sp.h !== (g.h || 0)) { const gb = want('groups', to); gb.w = sp.w; gb.h = sp.h; } label = '그룹에 넣기'; gNm = g.name || '그룹'; UI.lfold = Object.assign({}, UI.lfold || {}); delete UI.lfold[to]; saveUI(); }
        else { const g = S.groups[from]; const p = g ? Groups.nextToBox(g, w.w || 300, w.h || 180, id) : { x: w.x || 0, y: w.y || 0 }; const b = want('items', id); delete b.group; b.x = p.x; b.y = p.y; label = '그룹에서 빼기'; gNm = (g && g.name) || '그룹'; }
      }
      const n = top.length; top.forEach((u, i) => { const b = want(u.g ? 'groups' : 'items', u.id); if (b) b.z = n - i; });
      Object.keys(kidsOf).forEach(gid => { const ks = kidsOf[gid], m = ks.length; ks.forEach((kid, j) => { const b = want('items', kid); if (b) b.z = m - j; }); });
      const changed = Object.values(next).filter(o => JSON.stringify(o.body) !== JSON.stringify(S[o.coll][o.id]));
      if (!changed.length) { render(); return; }
      if (to !== from && typeof Docs !== 'undefined' && Docs.textLive === id) Docs.stopText();
      tx(label, put => changed.forEach(o => put(o.coll, o.id, o.body)), { quiet: true });
      if (to !== from) { const nm = Canvas.title(S.items[id] || {}); U.toast(to ? `‘${nm}’${eul(nm)} ‘${gNm}’에 넣었어요` : `‘${nm}’${eul(nm)} ‘${gNm}’에서 뺐어요`, 3600, { label: '되돌리기', fn: undo }); }
    }
  }
  return { build, open, render, paintSel, hueSeen, kdOf, docked };   // v4.5 kdOf — 찾기 창 줄 그림도 레이어 창 줄 그림 그대로
})();
