/* ============================================================
   movepick.js · 옮기기 창(v3.1 — 작가 12/8 23:49 ‘구역 이동하는 방식에도 따로 창이 떠서 되었으면 해요(사용자 친화적이고 직관적이었으면 함)’)
     작가 앱 ‘보낼 곳을 그림으로 고르는 창’(destpick.js car — 고르는 자리를 그 게시판의 제 모습으로 · 구역 판 · 점선 자리 · 가는 곳 줄 · ‘지금 있는 곳’) 그대로의 결을 영상함의 제 모습으로:
       왼쪽 = 작은 차례(왼쪽 차례와 같은 구분선 · 타일 — 새 소분류 창 newpage.js의 미니 차례와 같은 모양) — 누르면 그 소분류
       오른쪽 위 = 그 소분류의 탭 줄(작업대 탭 줄 .wbn-a 그대로 — 이름 · 수) — 누르면 그 탭
       오른쪽 아래 = 그 탭의 구역 판(작가 .dpk-sec — 폴더 그림 · 이름 · 수 · 안의 것 타일(영상은 썸네일 · 그룹은 색 테) · 고른 판 끝에 점선 자리(옮기는 것의 그림)) — 누르면 그 구역
       맨 아래 = 가는 곳 줄(대분류 › 소분류 › 탭 › 구역 — 고를 때마다). 옮기는 것이 지금 있는 구역 판은 ‘지금 있는 곳’(고를 수 없음) · 꺼 둔 구역은 ‘꺼 둠’(옮기면 켜짐 — 이어보기 · 전체).
     처음 값 = 지금 소분류 · 지금 탭 · ‘지금 있는 곳’이 아닌 첫 구역(없으면 비워 둠 — ‘옮기기’ 흐림). 같은 공간(영상함 · 스크랩존) 안에서만 — 공간을 건너는 것은 v3.2 잘라내기 · 붙여넣기.
     ← → ↑ ↓ = 한 줄(라디오 묶음) 안에서 옮겨 고름 · Enter = 옮기기(고를 곳이 없으면 닫지 않음) · Esc = 취소.
     MovePick.open({ title, from(지금 구역 id), w(위젯) | g(그룹) }) → Promise<{ page, tab, zone } | null>
     v7.3 상자 모드 — MovePick.open({ box: 상자 줄 수, start: 처음 고른 구역, mark: ‘지금 놓는 곳’ 표를 달 구역, ok, toLabel, extra: [{ id, label }] })
     v8.0 seed: true = 영감 카드 놓을 곳(상자 모드처럼 · 반짝 그림) · sp = 차례를 그 공간 것으로(영상함에서 이야기존 고르기)
       빼 둘 구역(from)이 없어 어느 구역이든 고를 수 있음 · 점선 자리는 상자 그림 · extra 단추를 누르면 { extra: id }
     v9.7 spaces: ['video', 'scrap', 'story', 'input'] = 맨 위에 ‘어느 존’ 줄(위 띠 탭과 같은 그림) — 존을 건너 고름(영감 카드 놓을 곳 — 작가 12/23 ‘모든 존에 다’)
     v9.7.1 보통 옮기기(위젯 · 고른 여러 개 · 그룹)도 ‘어느 존’ 줄이 기본 — 다른 존으로도 옮김(잘라내기 · 붙여넣기와 같은 결과) · spaces: false면 뺌 · 상자 모드는 그 존 안에서만
   ============================================================ */
const MovePick = (() => {
  const { $, $$, esc } = U;
  const MAX = 12;
  const ic = k => Icons.ui(k, 'ic');
  const KIC = { text: () => ic('type'), link: () => ic('link'), image: () => ic('image'), file: () => ic('upload'), doc: () => Icons.svg('doc', 'ic'), tarae: () => Icons.svg('tarae', 'ic'), mood: () => ic('palette'), snip: () => ic('board'), kw: () => ic('tag'), chk: () => ic('checks'), quest: () => ic('quest'), shots: () => ic('shots'), book: () => ic('bookw') };   // v8.3   // v8.2   // v4 타래
  // 구역 판의 타일 — 영상은 썸네일 · 그룹은 그 색 테 · 나머지는 종류 그림(작가 .dpk-doc 크기)
  function tileOf(o, ghost) {
    const cls = `dpk-doc${ghost ? ' dpk-ghost' : ''}`;
    if (o.seed) return `<i class="${cls} vb-mvbox vb-mvseed" title="영감 카드가 여기에 놓여요">${Icons.svg('three', 'ic')}</i>`;   // v8.0 영감 카드 놓을 곳
    if (o.box != null) return `<i class="${cls} vb-mvbox" title="상자의 것이 여기에 놓여요">${Icons.svg('drawer', 'ic')}${o.box ? `<b>${o.box}</b>` : ''}</i>`;   // v7.3 상자 모드
    if (o.g) return `<i class="${cls} vb-mvg" style="--fh:${esc(Groups.hueCss(o.g.hue))}" title="${esc(ghost ? '여기에 들어가요' : (o.g.name || '그룹') + ' — 그룹')}">${ic('frame')}</i>`;
    const w = o.w, t = ghost ? '여기에 들어가요' : Canvas.title(w);
    if (w.kind === 'video') { const src = M.thumbSrc(w); return `<i class="${cls} vb-mvv" title="${esc(t)}">${src ? `<img src="${esc(src)}" alt="" loading="lazy" draggable="false">` : Canvas.PLAY}</i>`; }
    return `<i class="${cls}" title="${esc(t)}">${(KIC[w.kind] || KIC.text)()}</i>`;
  }
  function units(zone) {
    return [...M.looseOf(zone).filter(w => !w.hidden).map(w => ({ w })), ...M.groupsOf(zone).filter(g => !g.hidden).map(g => ({ g }))]
      .sort((a, b) => ((a.w || a.g).y || 0) - ((b.w || b.g).y || 0) || ((a.w || a.g).x || 0) - ((b.w || b.g).x || 0));
  }
  // 한 줄(라디오 묶음)의 ← → ↑ ↓ — 누를 수 있는 것끼리 옮겨 고름(작가 destpick.js arrows)
  function arrows(host, sel, pick) {
    host.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      const all = $$(sel, host).filter(x => x.getAttribute('aria-disabled') !== 'true'); const i = all.indexOf(e.target.closest(sel)); if (i < 0) return;
      const n = all[i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1)]; if (!n) return;
      e.preventDefault(); e.stopPropagation(); pick(n); const k = n.dataset.k; const again = $$(sel, host).find(x => x.dataset.k === k); if (again) again.focus({ preventScroll: true });
    });
  }

  async function open(o = {}) {
    const from = o.from || null, z0 = S.zones[o.start || from], t0 = z0 && S.tabs[z0.tab], p0 = t0 && S.pages[t0.page]; if (!p0) return null;
    const box = o.box != null || !!o.seed, subj = o.seed ? { seed: true } : box ? { box: o.box } : o.g ? { g: o.g } : { w: o.w };   // v8.0 seed — 영감 카드 놓을 곳(상자 모드처럼 아무 구역이나)
    const zoneOk = z => !!z && z.id !== from;
    const firstZone = tab => (M.zonesOf(tab).find(zoneOk) || { id: '' }).id;
    const tabOk = t => M.zonesOf(t.id).some(zoneOk);
    const st = { page: p0.id, tab: t0.id, zone: '', sp: o.sp || M.pageSpace(p0) };
    const SPS0 = Array.isArray(o.spaces) ? o.spaces : (!box && o.spaces !== false ? M.SPS.slice() : null);   // v9.7.1 보통 옮기기(위젯 · 고른 여러 개 · 그룹)도 어느 존이든(작가 12/23 15:43 ‘옮기기류 UI에 어느 존 넷도’) — 상자의 ‘전부 놓을 곳’만 그 존 안에서(존마다 따로 기억하는 값)
    const SPS = SPS0 && SPS0.length > 1 ? SPS0.filter(k => M.SPN[k]) : null;
    const SPI = { video: () => Icons.svg('drawer', 'ic'), scrap: () => ic('bookmark'), story: () => Icons.svg('book', 'ic'), input: () => Icons.svg('seeds', 'ic'), work: () => ic('tools') };   // 위 띠 탭의 그림 그대로
    st.zone = o.start && zoneOk(z0) ? z0.id : firstZone(st.tab);
    const pick1 = pid => { const ts = M.tabsOf(pid); const t = (pid === p0.id && tabOk(t0) ? t0 : null) || ts.find(tabOk) || ts[0] || null; st.page = pid; st.tab = t ? t.id : ''; st.zone = t ? firstZone(t.id) : ''; };
    let D = null;
    const paintRail = () => {
      const sp = SPS ? st.sp : o.sp || M.space(), cats = M.catsIn(sp), pages = M.pagesIn(sp), byCat = {}; pages.forEach(p => { (byCat[p.cat] = byCat[p.cat] || []).push(p); });   // v8.0 sp = 다른 공간의 차례(영상함에서 이야기존 고르기)
      const tile = p => { const on = p.id === st.page, none = !M.tabsOf(p.id).some(t => M.zonesOf(t.id).length); return `<button type="button" class="tb vb-mvp${on ? ' on' : ''}" data-page="${esc(p.id)}" data-k="${esc(p.id)}" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}"${none ? ' aria-disabled="true"' : ''} title="${esc(p.name)}${p.id === p0.id ? ' — 지금 소분류' : ''}"><span class="tile">${Icons.svg(p.icon || 'guide', 'ic')}</span><span class="nm">${esc(p.name)}</span></button>`; };
      let h = ''; cats.forEach(c => { const ps = byCat[c.id] || []; delete byCat[c.id]; h += `<div class="tsep" role="separator"><span>${esc(c.name)}</span></div>`; ps.forEach(p => { h += tile(p); }); });
      Object.keys(byCat).forEach(k => byCat[k].forEach(p => { h += tile(p); }));
      $('.vb-mvr', D).innerHTML = h || '<span class="vb-mvnone">아직 소분류가 없어요</span>';
    };
    const paintSp = () => { const e = SPS && $('.vb-mvsp', D); if (!e) return; e.innerHTML = SPS.map(k => { const on = k === st.sp; return `<button type="button" class="${on ? 'on' : ''}" data-sp="${k}" data-k="${k}" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}">${(SPI[k] || SPI.video)()}<span>${esc(M.SPN[k])}</span></button>`; }).join(''); };
    const pickSp = sp => { if (!SPS || sp === st.sp || !SPS.includes(sp)) return; st.sp = sp; const ps = M.pagesIn(sp), f = ps.find(p => p.id === p0.id) || ps.find(p => M.tabsOf(p.id).some(tabOk)) || ps[0]; if (f) pick1(f.id); else { st.page = ''; st.tab = ''; st.zone = ''; } paintAll(); };
    const paintTabs = () => {
      const ts = M.tabsOf(st.page);
      $('.vb-mvtabs', D).innerHTML = ts.length ? ts.map(t => { const on = t.id === st.tab, ok = tabOk(t); return `<button type="button" class="${on ? 'on' : ''}" data-tab="${esc(t.id)}" data-k="${esc(t.id)}" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}"${ok ? '' : ' aria-disabled="true"'} title="${esc(t.name)} — 구역 ${M.zonesOf(t.id).length}">${esc(t.name)}<span class="n">${M.countTab(t.id)}</span></button>`; }).join('') : '<span class="vb-mvnone">탭이 없어요</span>';
    };
    const paintSecs = () => {
      const zs = st.tab ? M.zonesOf(st.tab) : [];
      $('.vb-mvsecs', D).innerHTML = zs.length ? zs.map(z => {
        const us = units(z.id), on = z.id === st.zone, hr = z.id === from, mk = !!o.mark && z.id === o.mark, n = M.liveOf(z.id).length;
        const tag = hr ? '<span class="dpk-here">지금 있는 곳</span>' : mk ? '<span class="dpk-here vb-mvmk">지금 놓는 곳</span>' : z.off ? `<span class="dpk-here vb-mvoff" title="${box ? '놓으면' : '옮기면'} 켜져요(이어보기 · 전체)">꺼 둠</span>` : '';
        return `<button type="button" class="dpk-sec${on ? ' on' : ''}${hr ? ' here' : ''}" data-zone="${esc(z.id)}" data-k="${esc(z.id)}" role="radio" aria-checked="${on}"${hr ? ' aria-disabled="true"' : ''} tabindex="${on ? 0 : -1}" title="${esc(S.tabs[z.tab].name)} › ${esc(z.name)} — ${n}개${hr ? ' · 지금 있는 곳' : ''}"><span class="dpk-sech">${ic('folder')}<b>${esc(z.name)}</b><em>${n}</em>${tag}</span><span class="dpk-docs">${us.slice(0, MAX).map(u => tileOf(u)).join('')}${us.length > MAX ? `<em>+${us.length - MAX}</em>` : ''}${tileOf(subj, true)}</span></button>`;
      }).join('') : '<span class="vb-mvnone">구역이 없어요</span>';
    };
    const paintTo = () => {
      const z = S.zones[st.zone], t = z && S.tabs[z.tab], p = t && S.pages[t.page], c = p && S.cats[p.cat]; const okb = $('.dlg-ft .ibtn.primary', D);
      $('.dpk-to', D).innerHTML = z ? `<span class="dpk-tol">${esc(o.toLabel || '가는 곳')}</span>${[SPS ? M.SPN[M.pageSpace(p)] : '', c && c.name, p.name, t.name, z.name].filter(Boolean).map((x, i, a) => `<span class="dpk-seg${i === a.length - 1 ? ' last' : ''}">${esc(x)}</span>`).join('<i aria-hidden="true">›</i>')}`
        : `<span class="dpk-tol">${esc(o.toLabel || '가는 곳')}</span><span class="dpk-seg dpk-none">${box ? '구역을' : '다른 구역을'} 골라 주세요</span>`;
      if (okb) okb.disabled = !z;
    };
    const paintAll = () => { paintSp(); paintRail(); paintTabs(); paintSecs(); paintTo(); };
    const pickPage = pid => { if (pid === st.page) return; const p = S.pages[pid]; if (!p) return; pick1(pid); paintAll(); };
    const pickTab = tid => { if (tid === st.tab || !S.tabs[tid]) return; st.tab = tid; st.zone = firstZone(tid); paintTabs(); paintSecs(); paintTo(); };
    const pickZone = zid => { if (zid === st.zone || zid === from || !S.zones[zid]) return; st.zone = zid; paintSecs(); paintTo(); };
    const html = `${SPS ? '<div class="vb-mvspw"><div class="dpk-lab" id="vb-mvl0">어느 존</div><div class="seg vb-mvsp" role="radiogroup" aria-labelledby="vb-mvl0"></div></div>' : ''}<div class="vb-mv"><div class="vb-mvl"><div class="dpk-lab" id="vb-mvl1">어느 소분류</div><nav class="toc vb-mvr" role="radiogroup" aria-labelledby="vb-mvl1"></nav></div>
      <div class="vb-mvm"><div class="dpk-lab" id="vb-mvl2">어느 탭</div><div class="wbnav wbn-a vb-mvtabs" role="radiogroup" aria-labelledby="vb-mvl2"></div>
      <div class="dpk-lab" id="vb-mvl3">어느 구역</div><div class="dpk-secs vb-mvsecs" role="radiogroup" aria-labelledby="vb-mvl3"></div></div></div>`;
    const v = await U.dialog({ title: o.title || '다른 구역으로 옮기기', text: o.text || '고른 구역의 빈 자리로 가요 — 다른 존으로도. 판에서 이름 줄을 끌어 다른 구역에 놓아도 돼요.', cls: 'dpk-dlg vb-mvd',
      fields: [{ id: 'mv', type: 'html', html }, { id: 'mvto', type: 'html', html: '<div class="dpk-to" aria-live="polite"></div>' }], ok: o.ok || '옮기기', extra: o.extra || [],
      onMount: d => {
        D = d; paintAll();
        const rail = $('.vb-mvr', d), tabs = $('.vb-mvtabs', d), secs = $('.vb-mvsecs', d);
        rail.addEventListener('click', e => { const b = e.target.closest('.tb[data-page]'); if (b && b.getAttribute('aria-disabled') !== 'true') pickPage(b.dataset.page); });
        tabs.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b && b.getAttribute('aria-disabled') !== 'true') pickTab(b.dataset.tab); });
        secs.addEventListener('click', e => { const b = e.target.closest('.dpk-sec'); if (b && b.getAttribute('aria-disabled') !== 'true') pickZone(b.dataset.zone); });
        { const spe = $('.vb-mvsp', d); if (spe) { spe.addEventListener('click', e => { const b = e.target.closest('[data-sp]'); if (!b) return; pickSp(b.dataset.sp); const on = $('.on', spe); if (on) on.focus({ preventScroll: true }); /* 다시 그려도 커서는 그 단추에(← → 로 이어서) */ }); arrows(spe, '[data-sp]', n => pickSp(n.dataset.sp)); } }
        arrows(rail, '.tb[data-page]', n => pickPage(n.dataset.page)); arrows(tabs, '[data-tab]', n => pickTab(n.dataset.tab)); arrows(secs, '.dpk-sec', n => pickZone(n.dataset.zone));
        d.addEventListener('keydown', e => { if (e.key === 'Enter' && !st.zone && !(e.target && e.target.closest && e.target.closest('textarea, [contenteditable]'))) e.stopPropagation(); });   // 갈 곳이 없으면 Enter로 닫지 않음(작가 destpick v1.30)
        requestAnimationFrame(() => { const on = $('.tb.on', rail); if (on) on.scrollIntoView({ block: 'nearest' }); });
      } });
    if (v && v.__extra) return { extra: v.__extra };   // v7.3 끝 단추(상자 모드 ‘지금 보는 구역 따라가기’)
    if (!v || !st.zone || !S.zones[st.zone] || st.zone === from) return null;
    return { page: st.page, tab: st.tab, zone: st.zone };
  }
  return { open };
})();
