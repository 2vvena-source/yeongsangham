/* ============================================================
   layers.js · 레이어 창 — 작업실 견본의 떠 있는 창(.wbl.float) 그대로. 지금 탭의 구역 줄 + 지금 구역의 위젯 줄(위에 있는 것이 위).
     줄: 손잡이(끌어 차례 = 겹침 차례) · 눈(닫기 · 켜기) · 그림 · 이름 · 휴지통(지우기 — 되돌리기 있음). 줄을 누르면 그 위젯을 고르고 보이는 곳으로.
   ============================================================ */
const Layers = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const host = () => $('#wbl');
  let built = false;
  function build() {
    const h = host(); if (!h || built) return; built = true;
    h.innerHTML = `<div class="wbl-h"><span class="wbl-grip" title="끌어서 옮기기">${ic('grip')}</span><span class="wbl-ic">${ic('layers')}</span><b>레이어</b><span class="wbl-zn"></span><span class="sp"></span><button type="button" class="wbl-b pin" title="오른쪽 기둥으로 붙이기 — 다음 판" disabled>${Icons.svg('pin', 'ic')}</button><button type="button" class="wbl-b fold" title="접기 · 펴기">${ic('chevron')}</button><button type="button" class="wbl-b" data-close title="닫기">${ic('x')}</button></div><div class="wbl-list" role="list"></div><span class="wbl-rz" aria-hidden="true" title="끌어서 크기"></span>`;
    $('[data-close]', h).addEventListener('click', () => open(false));
    $('.fold', h).addEventListener('click', () => { UI.lwfold = !UI.lwfold; saveUI(); h.classList.toggle('folded', !!UI.lwfold); });
    const head = $('.wbl-h', h); let s0 = null;
    U.drag(head, { skip: ev => !!ev.target.closest('button'),
      onStart: mv => { s0 = { x: h.offsetLeft, y: h.offsetTop, cx: mv.clientX, cy: mv.clientY }; h.classList.add('moving'); },
      onMove: mv => { if (!s0) return; const st = $('#cstage'); const x = Math.max(0, Math.min(st.clientWidth - 80, s0.x + mv.clientX - s0.cx)), y = Math.max(0, Math.min(st.clientHeight - 42, s0.y + mv.clientY - s0.cy)); h.style.left = x + 'px'; h.style.top = y + 'px'; h.style.right = 'auto'; },
      onEnd: () => { h.classList.remove('moving'); if (!s0) return; s0 = null; UI.lw = Object.assign({}, UI.lw || {}, { x: h.offsetLeft, y: h.offsetTop }); saveUI(); } });
    let r0 = null;
    U.drag($('.wbl-rz', h), { onStart: mv => { r0 = { w: h.offsetWidth, hh: h.offsetHeight, cx: mv.clientX, cy: mv.clientY }; h.classList.remove('fit'); },
      onMove: mv => { if (!r0) return; h.style.width = Math.max(220, r0.w + mv.clientX - r0.cx) + 'px'; h.style.height = Math.max(160, r0.hh + mv.clientY - r0.cy) + 'px'; },
      onEnd: () => { if (!r0) return; r0 = null; UI.lw = Object.assign({}, UI.lw || {}, { w: h.offsetWidth, h: h.offsetHeight }); saveUI(); } });
    const list = $('.wbl-list', h);
    list.addEventListener('click', ev => {
      const zh = ev.target.closest('.wbl-zh'); if (zh) { Canvas.setZone(zh.dataset.z); render(); return; }
      const row = ev.target.closest('.wbl-r'); if (!row) return; const id = row.dataset.id;
      if (ev.target.closest('.ey')) { const w = S.items[id]; if (!w) return; if (w.hidden) Canvas.showWidget(id); else Canvas.closeWidget(id); return; }
      if (ev.target.closest('.tr')) { Canvas.removeWidget(id); return; }
      if (ev.target.closest('.wt-grip')) return;
      const w = S.items[id]; if (w && w.hidden) { Canvas.showWidget(id); }
      Canvas.select(id, true);
    });
    list.addEventListener('contextmenu', ev => { const row = ev.target.closest('.wbl-r'); if (!row) return; ev.preventDefault(); Canvas.widgetMenu(row.dataset.id, ev.clientX, ev.clientY); });
    U.wtSort(list, () => {   // 줄 차례 = 겹침 차례(맨 위 줄이 맨 위)
      const rows = $$('.wbl-mv .wbl-r', list); const n = rows.length; if (!n) return;
      tx('겹침 차례', put => rows.forEach((r, i) => { const w = S.items[r.dataset.id]; if (!w) return; const z = n - i; if ((w.z || 0) !== z) put('items', w.id, Object.assign({}, w, { z })); }), { quiet: true });
    }, { scroller: () => list });
    place();
  }
  function place() {
    const h = host(); const lw = UI.lw || {};
    if (lw.w) { h.style.width = lw.w + 'px'; h.classList.remove('fit'); } else h.style.width = '292px';
    if (lw.h) h.style.height = lw.h + 'px';
    if (lw.x != null) { h.style.left = lw.x + 'px'; h.style.top = (lw.y || 14) + 'px'; h.style.right = 'auto'; } else { h.style.right = '16px'; h.style.top = '14px'; h.style.left = 'auto'; }
    h.classList.toggle('folded', !!UI.lwfold);
  }
  function open(on) {
    build(); if (on == null) on = !UI.layers; UI.layers = !!on; saveUI();
    host().hidden = !UI.layers; const b = $('#layersbtn'); if (b) b.setAttribute('aria-pressed', UI.layers ? 'true' : 'false');
    if (UI.layers) { place(); render(); }
  }
  const kdOf = w => {
    if (w.kind === 'video') { const src = M.thumbSrc(w); return src ? `<span class="kd vb-kth"><img src="${esc(src)}" alt=""></span>` : `<span class="kd vb-kth vb-kph">${Canvas.PLAY}</span>`; }
    if (w.kind === 'link') return `<span class="kd vb-kfav">${Scrap.iconHtml(w)}</span>`;   // v2.6 스크랩존
    if (w.kind === 'image') { const d = Scrap.cached(w.blob); return d ? `<span class="kd vb-kth"><img src="${d}" alt=""></span>` : `<span class="kd">${ic('image')}</span>`; }
    if (w.kind === 'file') return `<span class="kd vb-kfav">${Scrap.fileBadge(w)}</span>`;   // v2.7 파일 — 종류 표
    if (w.kind === 'doc') return `<span class="kd">${Icons.svg('doc', 'ic')}</span>`;   // v2.8 문서
    return `<span class="kd">${ic('type')}</span>`;
  };
  function render() {
    const h = host(); if (!h || h.hidden) return; build();
    const page = Canvas.curPage(), tab = Canvas.curTab(page), zone = Canvas.curZone();
    $('.wbl-zn', h).textContent = tab ? tab.name : '';
    const list = $('.wbl-list', h);
    if (!tab) { list.innerHTML = '<div class="wbl-empty">탭이 없어요 — 먼저 탭을 만들어요.</div>'; return; }
    const zones = M.zonesOf(tab.id);
    let html = '';
    zones.forEach(z => {
      const items = M.itemsOf(z.id); const cur = zone && z.id === zone.id;
      html += `<div class="wbl-zh go ${cur ? 'cur' : ''} ${z.off ? 'off' : ''}" data-z="${esc(z.id)}" title="누르면 이 구역으로"><span>${esc(z.name)}</span><em>${items.length}</em></div>`;
      if (cur) {
        const rows = items.slice().sort((a, b) => (b.z || 0) - (a.z || 0));
        html += `<div class="wt-mv wbl-mv">` + rows.map(w => `<div class="wbl-r wt-r ${w.hidden ? 'off' : ''} ${Canvas.V.sel === w.id ? 'sel' : ''}" role="listitem" data-id="${esc(w.id)}" tabindex="0"><button type="button" class="wt-grip" title="끌어서 차례(겹침) 바꾸기">${ic('grip')}</button><button type="button" class="ey" title="${w.hidden ? '다시 켜기' : '닫기 — 눈 끄기'}">${ic(w.hidden ? 'eyeoff' : 'eye')}</button>${kdOf(w)}<span class="nm">${esc(Canvas.title(w))}</span><button type="button" class="tr" title="지우기 (되돌리기 있음)">${ic('trash')}</button></div>`).join('') + (rows.length ? '' : '<div class="wbl-empty">이 구역에는 위젯이 없어요.</div>') + `</div>`;
      }
    });
    if (!zones.length) html = '<div class="wbl-empty">구역이 없어요 — 머리의 ‘+ 구역’.</div>';
    list.innerHTML = html;
    if (typeof Scrap !== 'undefined') Scrap.wireIcon(list);
  }
  function paintSel() { const h = host(); if (!h || h.hidden) return; $$('.wbl-r', h).forEach(r => r.classList.toggle('sel', r.dataset.id === Canvas.V.sel)); }
  return { build, open, render, paintSel };
})();
