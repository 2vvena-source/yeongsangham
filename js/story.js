/* ============================================================
   story.js · 이야기존(v8.0 — 작가 12/15 21:37 고른 셋: 영상 장면 → 영감 카드 · 조각글 + 글자 수 · 화 보드(구성) ·
             12/16 19:17 ‘전부 권유대로 · 다만 상자 안에 급하게 영감카드 쓰고 싶을 때 쓰게 · 이야기존도 복사 붙여넣기, 잘라내기 등이 가능해야’)
     공간 'story' = 위 띠 세 번째 탭. 대분류 › 소분류(= 작품) › 탭 › 구역은 영상함 · 스크랩존과 같고, 판에는 무엇이든 놓인다(스크랩존처럼 넓은 판 — M.wide).
     조각글 = 이야기존 판의 글 위젯(kind 'text' — 테 없는 ‘텍스트’ · 영감 카드는 빼고). 새 칸 없이 그 글 위젯에 pst(상태: draft 초안 · edit 다듬는 중 · done 완성)만 더함.
       바닥 줄 = 상태 칩(누르면 고르기) · 글자 수(공백 포함 = body에서 줄바꿈만 뺀 길이 — 편집기 상태 줄도 같은 셈: counter) · 이름이 없으면 ‘조각글’.
       다른 공간으로 옮기면 보통 글 위젯으로 보임(상태는 그대로 남음 — 돌아오면 다시).
     영감 카드 = seed: 1이 붙은 위젯 — ① 보기 창 ‘영감’: 영상 위젯 + t(초) · 썸네일 왼쪽 아래 ▶ 시각(누르면 그 장면부터) · 메모 칸에 떠오른 것
       ② 상자 ‘영감’ 단추(급하게 — 상자 줄 kind 'seed' → 이야기존 판에 놓으면 반짝 머리 글 위젯) · ③ ＋ 위젯 › 영감 카드.
       보기 창의 영감은 정해 둔 이야기존 구역에 바로(UI.seedTo = { zone, tab } — 이 기기 · 처음 한 번 고르는 창 = 옮기기 창 · ▾ = 바꾸기 · 이번만 상자에) · 이야기존이 비었으면 상자에.
       화 보드에 놓인 영감 카드는 글자 수에 안 셈 · 원고에도 안 나옴.
     화 보드 = 탭마다(tab.hwa — 탭 우클릭 ‘화 보드로’ · 끄면 작업대 그대로): 구역 = 화(차례대로 n화 · 구역 이름은 부제 — ‘n화’ · ‘기본’이면 부제 없음) · 화마다 세로 칸.
       카드 차례 = ho(끌어 정한 차례 — 그 화 안에서 1024씩) · ho가 없으면 만든 때 순으로 맨 끝(붙여넣기 · 상자에서 놓기 · 다른 구역에서 옮겨 온 것은 맨 끝 — onPlace).
       끌어 차례 · 다른 화로(파란 줄 = 놓일 자리 · 점선 = 떠난 자리 · 되돌리기 한 번) · 카드 메뉴(위로 · 아래로 · 다른 화로 · 잘라내기 · 복사 · 지우기 — 손가락은 이 길로).
       화 머리 = n화 · 부제 · 합계 / 목표 + 막대(검은 금 = 목표 선 · 90% 넘으면 초록 · 110% 넘으면 넘친 만큼 주황) · ‘원고’.
       목표 = 작품마다(page.goal · 기본 5,000자 공백 포함) · 화마다 따로(zone.goal — 화 머리 메뉴).
     원고 이어보기 = 화 머리 ‘원고’ → 그 탭의 화를 차례로 이어 읽기(조각글만 · 숨긴 것은 빼고) · 화 칩으로 건너뛰기 · 조각글 사이 금(상태 · 제목 · 글자 수) ·
       글을 누르면 그 조각글을 창으로 크게 쓰기 · ‘원고 복사’(더한 것 — 작가 12/16 ‘권유대로’: 지금 보는 화의 글 전부 · 화 칩 메뉴에서 그 화 · 탭 전부) · ‘화 보드로’.
     v8.1(작가 12/17 00:22 ‘화 보드 on/off 접근성 · [이어보기]도 · 챕터 1,2,3으로 · 구역은 구분선 · 원고 페이지 안에서 편집 · 여러 장 또는 쓰는 페이지만 · 보드에서 켤 때도 이 디자인’):
       주소 줄 [작업대 | 화 보드 | 원고](소분류마다 · 이 기기 UI.sv) · 원고 탭(tab.hwa) = 챕터 · 화 번호는 챕터를 넘어 이어 셈 · [이어보기]면 챕터마다 화 보드 한 줄 · 원고 종이 한 장 ·
       원고 = 종이에서 바로 고치기(판의 글 위젯과 같은 편집기) · [전부 | 이 화만](UI.msOne) · 화 보드에서 조각글을 열면 원고로 · 작업대의 구역 이름표는 이야기존에서 구분선(vbox.css).
   ============================================================ */
const Story = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic'), sv = k => Icons.svg(k, 'ic');
  const GOAL = 5000;
  const ST = { draft: '초안', edit: '다듬는 중', done: '완성' }, STK = ['draft', 'edit', 'done'];
  const fmt = n => Number(n || 0).toLocaleString('ko-KR');
  const short = (s, n = 24) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const oneLine = s => String(s || '').replace(/\s+/g, ' ').trim();
  const spOfW = w => (w ? M.itemSpace(w) : M.space());

  /* ---------- 조각글 · 영감 카드 — 판의 위젯 ---------- */
  const isSeed = w => !!w && !!w.seed && (w.kind === 'text' || w.kind === 'video');
  const isPiece = w => !!w && w.kind === 'text' && !w.bare && !w.seed && !!w.zone && spOfW(w) === 'story';
  const countText = t => String(t || '').replace(/\r?\n/g, '').length;   // 공백 포함(줄바꿈은 뺌)
  const countOf = w => countText(w && w.body);
  const counter = blocks => { try { return countText(Editor.plain(blocks || [])); } catch (e) { return 0; } };   // 편집기 상태 줄 · 저장하는 글자 수(docs.js)
  const stOf = w => (STK.includes(w && w.pst) ? w.pst : 'draft');
  const textName = w => (isSeed(w) ? '영감 카드' : isPiece(w) ? '조각글' : '글');
  const nameOf = w => (!w ? '' : w.kind === 'text' ? (w.name || textName(w)) : Canvas.title(w));
  const tFmt = t => (typeof VTime !== 'undefined' ? VTime.fmt(t || 0) : String(t || 0));

  // 판의 위젯에 얹기(canvas.js paint 끝에서 — 매번 · 같으면 안 건드림)
  function dress(e, w) {
    if (!e || !w) return;
    const piece = isPiece(w), seed = isSeed(w);
    e.classList.toggle('st-piece', piece); e.classList.toggle('st-seed', seed);
    const icb = $('.wbw-ic', e);
    if (icb) { const want = piece ? 'pen' : seed ? 'three' : ''; if ((icb._st || '') !== want) { if (icb._ic0 == null) icb._ic0 = icb.innerHTML; icb.innerHTML = want ? sv(want) : icb._ic0; icb._st = want; } }
    let ch = $('.wbw-h .st-ich', e); const chip = seed && !(w.kind === 'text' && !w.name);   // 이름 없는 글 영감은 머리가 ‘영감 카드’라 칩을 안 붙임(겹침)
    if (chip && !ch) { const t = $('.wbw-t', e); if (t) t.insertAdjacentHTML('afterend', '<span class="st-ich" title="영감 카드">영감</span>'); }
    else if (!chip && ch) ch.remove();
    if (w.kind === 'video') {
      const th = $('.vb-th', e); let tc = th ? $('.st-tc', th) : null; const want = seed && w.t != null;
      if (want && th) { if (!tc) { tc = el('<span class="st-tc"></span>'); th.appendChild(tc); } const s = '▶ ' + tFmt(w.t); if (tc.textContent !== s) tc.textContent = s; th.title = `누르면 ${tFmt(w.t)}부터 — 보면서 메모 · 유튜브에서 보기`; }
      else if (tc) tc.remove();
    }
    let pf = $(':scope > .st-pf', e);
    if (piece) {
      if (!pf) {
        pf = el(`<div class="st-pf"><button type="button" class="st-chip" title="상태 — 누르면 고르기(초안 · 다듬는 중 · 완성)"></button><span class="st-n" title="글자 수 — 공백 포함"></span><span class="st-g">공백 포함</span></div>`);
        const b = $(':scope > .wbw-b', e); if (b) b.after(pf); else e.appendChild(pf);
        const chip = $('.st-chip', pf);
        chip.addEventListener('pointerdown', ev => ev.stopPropagation());
        chip.addEventListener('click', ev => { ev.stopPropagation(); const r = chip.getBoundingClientRect(); stMenu(e.dataset.wb, r.left, r.bottom + 4); });
      }
      const s = stOf(w), chip = $('.st-chip', pf); if (chip.dataset.s !== s) { chip.dataset.s = s; chip.className = 'st-chip ' + s; chip.textContent = ST[s]; }
      const n = fmt(countOf(w)) + '자', ne = $('.st-n', pf); if (ne.textContent !== n) ne.textContent = n;
    } else if (pf) pf.remove();
  }
  // 상태 고르기 — 되돌리기 한 번(알림 없이)
  async function stMenu(id, x, y) {
    const w = S.items[id]; if (!w) return; const cur = stOf(w);
    const r = await U.menu([{ header: '상태' }, ...STK.map(k => ({ id: 'pst:' + k, label: ST[k], ihtml: `<span class="st-dot ${k}"></span>`, on: k === cur }))], x, y);
    if (r) onMenu(id, r);
  }
  function setSt(id, s) { const w = S.items[id]; if (!w || !STK.includes(s) || stOf(w) === s) return; tx(`‘${short(nameOf(w))}’ — ${ST[s]}`, put => put('items', id, Object.assign({}, S.items[id], { pst: s })), { quiet: true }); }
  // 위젯 메뉴(canvas.js widgetMenu)의 ‘상태 ›’
  const stItem = w => ({ id: 'pst', label: '상태', svg: 'pen', hint: ST[stOf(w)], kids: STK.map(k => ({ id: 'pst:' + k, label: ST[k], ihtml: `<span class="st-dot ${k}"></span>`, on: k === stOf(w) })) });
  function onMenu(id, r) {
    if (typeof r !== 'string') return false;
    if (r.startsWith('pst:')) { setSt(id, r.slice(4)); return true; }
    if (r === 'hwup' || r === 'hwdown') { nudge(id, r === 'hwup' ? -1 : 1); return true; }
    if (r.startsWith('hwto:')) { moveTo(id, r.slice(5)); return true; }
    return false;
  }

  /* ---------- 영감 카드 ---------- */
  const zoneOk = z => { const t = z && S.tabs[z.tab], p = t && S.pages[t.page]; return !!p && M.pageSpace(p) === 'story'; };
  function firstStoryZone() {
    for (const p of M.pagesIn('story')) for (const t of M.tabsOf(p.id)) { const z = M.zonesOf(t.id)[0]; if (z) return z; }
    return null;
  }
  // 정해 둔 영감 자리(이 기기) — 그 구역이 없어지면 그 탭의 맨 앞 구역 · 그것도 없으면 null(다시 고름)
  function seedDest() {
    const d = UI.seedTo || null; let z = d && S.zones[d.zone];
    if (!zoneOk(z)) z = null;
    if (!z && d && d.tab && S.tabs[d.tab]) { const f = M.zonesOf(d.tab)[0]; if (zoneOk(f)) z = f; }
    return z;
  }
  const pathOf = z => { const t = S.tabs[z.tab], p = t && S.pages[t.page]; return [p && p.name, t && t.name, zName(z.id)].filter(Boolean).join(' › '); };
  async function pickSeedDest() {
    const cur = seedDest(), start = cur || firstStoryZone();
    if (!start) { U.toast('이야기존에 아직 작품이 없어요 — 위 띠의 ‘이야기존’에서 소분류를 하나 만들어 주세요', 5000); return null; }
    const v = await MovePick.open({ sp: 'story', seed: true, start: start.id, mark: cur ? cur.id : null, title: '영감 카드 — 놓을 곳',
      text: '보기 창의 ‘영감’을 누르면 여기에 바로 놓여요. 고른 곳은 이 기기에 기억해요 — 바꾸려면 ‘영감’ 옆 ▾.', ok: '여기로 정하기', toLabel: '놓을 곳' });
    if (!v || !v.zone || !S.zones[v.zone]) return null;
    UI.seedTo = { zone: v.zone, tab: v.tab || S.zones[v.zone].tab }; saveUI();
    return S.zones[v.zone];
  }
  function newSeedDoc(src, z, t) {
    const doc = Canvas.newVideo({ vid: src.vid, kind: 'video', url: src.url || '', title: src.title || '', channel: src.channel || '', dur: src.dur || '', thumb: src.thumb || null }, z.id);
    return Object.assign(doc, { seed: 1, t: Math.max(0, Math.floor(t || 0)), memo: '' });
  }
  // 보기 창 ‘영감’ — 보던 영상 · 지금 시각(o.box = 이번만 상자에)
  async function inspire(wid, t, o = {}) {
    const w = S.items[wid]; if (!w || !w.vid) return null;
    const sec = Math.max(0, Math.floor(t || 0));
    const toBox = () => { if (typeof Box === 'undefined') return null; return Box.addSeed('', { sv: w.vid, st: sec, title: w.title || '', channel: w.channel || '', url: w.url || '', dur: w.dur || '' }); };
    if (o.box) { toBox(); return null; }
    let z = seedDest();
    if (!z) {
      if (!firstStoryZone()) { toBox(); U.toast(`이야기존에 아직 작품이 없어 상자에 담았어요 · ▶ ${tFmt(sec)} — 이야기존에 소분류를 만들고 끌어다 놓으세요`, 6000); return null; }
      z = await pickSeedDest(); if (!z) return null;
    }
    const doc = newSeedDoc(w, z, sec); onPlace(doc, z.id); const id = U.uid('w');
    tx(null, put => put('items', id, doc), { quiet: true });
    const acts = [{ label: '가서 보기', fn: () => goTo(id) }, { label: '되돌리기', fn: undo }];
    U.toast(`영감 카드를 ‘${pathOf(z)}’에 놓았어요 · ▶ ${tFmt(sec)}`, 6000, acts);
    return id;
  }
  // ▾ — 놓을 곳 바꾸기 · 이번만 상자에
  async function inspireMenu(wid, t, x, y) {
    const cur = seedDest();
    const r = await U.menu([{ header: '영감 카드' }, { id: 'pick', label: '놓을 곳 바꾸기…', icon: 'folder', hint: cur ? short(pathOf(cur), 22) : '아직 안 정함' }, { id: 'box', label: '이번만 상자에 담기', svg: 'drawer' }], x, y);
    if (r === 'pick') { const z = await pickSeedDest(); if (z) U.toast(`영감 카드는 이제 ‘${pathOf(z)}’에 놓여요`, 3600); }
    else if (r === 'box') inspire(wid, t, { box: true });
  }
  // ＋ 위젯 › 영감 카드(글) — 반짝 머리 글 위젯 · 바로 쓰기
  function addSeedText(zoneId, pos) {
    const z = S.zones[zoneId]; if (!z) return null;
    const p = pos || Canvas.freeSpot(zoneId, 300, 180); const id = U.uid('w');
    const doc = { kind: 'text', seed: 1, zone: zoneId, x: p.x, y: p.y, w: 300, h: 180, z: M.topZ(zoneId) + 1, hidden: false, name: '', body: '', createdAt: Date.now(), by: Store.uid || null };
    onPlace(doc, zoneId);
    tx('영감 카드 더하기', put => put('items', id, doc), { quiet: true });
    requestAnimationFrame(() => edit(id));
    return id;
  }
  function goTo(id) {
    const w = S.items[id]; if (!w) return;
    const sp = M.itemSpace(w); if (sp !== M.space() && typeof App !== 'undefined') App.setSpace(sp);
    Canvas.goTo(id);
  }
  // 고치기 — 판 · 원고에 있으면 그 자리에서 · 화 보드의 조각글은 원고로 가서 · 그 밖(화 보드의 영감 글 카드 등)은 창으로 크게
  function edit(id) {
    const w = S.items[id]; if (!w) return;
    if (w.kind === 'text') {
      const e = Canvas.elOf(id);
      if (e && e.classList.contains('hw-card')) { if (isPiece(w)) writeIn(id); else Docs.open(id); return; }
      if (e) { Canvas.select(id, false); Docs.startText(id); } else Docs.open(id);
      return;
    }
    open(id);
  }

  /* ---------- 보기(v8.1) — 작가 12/17 00:22 ‘화 보드 on/off 접근성 · [이어보기]도 · 챕터 1,2,3 · 구역은 구분선 · 원고 안에서 편집 · 여러 장 또는 쓰는 것만’ ----------
     주소 줄 [작업대 | 화 보드 | 원고](#stview — 이야기존에서는 [작업대] 단추 대신) = 소분류마다 · 이 기기만(UI.sv). 원고 탭(tab.hwa = 챕터)에만 듦 · 작업대 탭은 늘 작업대.
     원고 탭이 아닌 탭에서 화 보드 · 원고를 누르면 그 탭을 원고 탭으로(되돌리기 한 번) · 이어보기에서 원고 탭이 하나도 없으면 조각글이 있는 탭과 빈 탭을 함께.
     화 번호 = 이 소분류의 원고 탭을 차례대로 이어 셈(챕터 1이 1~3화면 챕터 2는 4화부터). */
  const SV = ['desk', 'hwa', 'ms'], SVN = { desk: '작업대', hwa: '화 보드', ms: '원고' };
  const isStoryPage = p => !!p && M.pageSpace(p) === 'story';
  const isHwa = t => !!t && !!t.hwa && isStoryPage(S.pages[t.page]);
  const hwaTabs = page => (page ? M.tabsOf(page.id).filter(isHwa) : []);
  function pageView(page) {
    if (!isStoryPage(page)) return 'desk';
    const v = (UI.sv || {})[page.id]; if (SV.includes(v)) return v;
    return hwaTabs(page).length ? 'hwa' : 'desk';   // 정한 적 없으면 — v8.0에서 화 보드로 켜 둔 탭이 있으면 화 보드
  }
  const viewOf = t => (isHwa(t) ? pageView(S.pages[t.page]) : 'desk');
  // 주소 줄 단추가 켤 보기 — 이야기존이 아니면 null · ‘전체’면 ''(아무것도 안 켬)
  function curView() {
    const page = Canvas.curPage(); if (!isStoryPage(page)) return M.space() === 'story' && !page ? '' : null;   // 이야기존에 소분류가 없어도 [작업대] 대신 세 칸(누를 것은 없음)
    const mode = Canvas.view(); if (mode === 'all') return '';
    if (mode === 'stream') return hwaTabs(page).length ? pageView(page) : 'desk';
    const t = Canvas.curTab(page); return t ? viewOf(t) : 'desk';
  }
  function paintView() {
    const box = $('#stview'), fb = $('#formbtn'); if (!box) return;
    const v = curView(), on = v != null;
    if (box.hidden !== !on) box.hidden = !on;
    if (fb && fb.hidden !== on) fb.hidden = on;
    if (!on) return;
    $$('button[data-sv]', box).forEach(b => { const k = b.dataset.sv === v; if (b.classList.contains('on') !== k) b.classList.toggle('on', k); b.setAttribute('aria-pressed', String(k)); b.disabled = !Canvas.curPage(); });
  }
  const viewName = () => { const v = curView(); return v ? SVN[v] : ''; };
  // ＋ 위젯 › 조각글이 갈 화 — 화 보드 · 원고로 보는 중이면 지금 원고 화(작업대 탭이 지금 탭이어도 · 이어보기에서 맨 위가 작업대 탭이어도)
  function pieceZone() {
    const v = curView(); if (!v || v === 'desk') return null;
    const cz = Canvas.curZone(); if (cz && isHwa(S.tabs[cz.tab])) return cz;
    const box = $('#st-inner .hwms'), z = box ? curMs(box) : null; if (z && S.zones[z]) return S.zones[z];
    const t = hwaTabs(Canvas.curPage())[0]; return t ? M.zonesOf(t.id)[0] || null : null;
  }
  const piecesInTab = tid => M.zonesOf(tid).reduce((n, z) => n + piecesOf(z.id).length, 0);
  async function setView(v) {
    const page = Canvas.curPage(); if (!isStoryPage(page) || !SV.includes(v)) return;
    if (typeof Docs !== 'undefined' && Docs.textLive) await Docs.stopText();
    const mode = Canvas.view(), tabs = M.tabsOf(page.id), ct = Canvas.curTab(page);
    let add = [];
    if (v !== 'desk') {
      if (mode === 'tab') { if (ct && !isHwa(ct)) add = [ct]; }
      else if (!tabs.some(isHwa)) { add = tabs.filter(t => piecesInTab(t.id) > 0 || !M.countTab(t.id)); if (!add.length && ct) add = [ct]; }
    }
    if (add.length) {
      tx(add.length > 1 ? `탭 ${add.length}개를 원고에` : `‘${add[0].name}’ 탭을 원고에`, put => add.forEach(t => put('tabs', t.id, Object.assign({}, S.tabs[t.id], { hwa: 1 }))), { quiet: true });
      U.toast(`${add.map(t => `‘${short(t.name, 10)}’`).join(' · ')} 탭을 원고에 넣었어요 — 구역 하나가 한 화예요(챕터를 넘어 번호를 이어 셈)`, 5000, { label: '되돌리기', fn: undo });
    }
    UI.sv = Object.assign({}, UI.sv || {}, { [page.id]: v }); saveUI();
    sigHw = ''; sigMs = ''; Canvas.select(null);
    { const z = Canvas.curZone(); jumpZ = v !== 'desk' && z ? z.id : null; }
    if (mode === 'all') Canvas.setView(UI.view0 === 'stream' ? 'stream' : 'tab'); else App.render();
  }
  // 탭 메뉴 — 원고 탭으로 · 원고에서 빼기
  function setHwa(tabId, on) {
    const t = S.tabs[tabId]; if (!t) return;
    tx(on ? `‘${t.name}’ 탭을 원고에` : `‘${t.name}’ 탭을 원고에서 뺌`, put => put('tabs', tabId, Object.assign({}, S.tabs[tabId], { hwa: on ? 1 : null })), { quiet: true });
    U.toast(on ? `‘${short(t.name, 12)}’ 탭을 원고에 넣었어요 — 구역 하나가 한 화 · 보기는 주소 줄의 [화 보드] · [원고]` : `‘${short(t.name, 12)}’ 탭을 원고에서 뺐어요 — 작업대 탭(원고 · 화 번호에 안 들어가요)`, 4200, { label: '되돌리기', fn: undo });
  }
  const tabItem = t => (isStoryPage(S.pages[t.page]) ? (isHwa(t) ? { id: 'hwoff', label: '원고에서 빼기', icon: 'tools', hint: '작업대 탭' } : { id: 'hwon', label: '원고 탭으로', icon: 'book', hint: '구역 = 화' }) : null);
  function onTabMenu(tabId, r) { if (r === 'hwon') { setHwa(tabId, true); return true; } if (r === 'hwoff') { setHwa(tabId, false); return true; } return false; }
  // 새 탭(canvas.js addTab) — 화 보드 · 원고로 보는 중이면 처음부터 원고 탭(새 챕터)
  const newTabExtra = page => (isStoryPage(page) && pageView(page) !== 'desk' && hwaTabs(page).length ? { hwa: 1 } : {});
  // 머리 줄 글(canvas.js) — 화 보드 · 원고일 때만
  function cstat(page, tab, mode) {
    if (!isStoryPage(page) || mode === 'all') return null;
    const v = mode === 'stream' ? (hwaTabs(page).length ? pageView(page) : 'desk') : (tab ? viewOf(tab) : 'desk'); if (v === 'desk') return null;
    const on = mode === 'stream' ? hwaTabs(page) : [tab];
    const zs = on.reduce((a, t) => a.concat(M.zonesOf(t.id)), []), nP = zs.reduce((n, z) => n + piecesOf(z.id).length, 0), tot = zs.reduce((n, z) => n + sumOf(z.id), 0);
    return `${SVN[v]} · ${mode === 'stream' ? `이어보기 · 챕터 ${on.length} · ` : ''}화 ${zs.length} · 조각글 ${nP} · ${fmt(tot)}자`;
  }

  /* ---------- 화 · 카드 셈 ---------- */
  const tabOfZone = zid => { const z = S.zones[zid]; return z ? S.tabs[z.tab] : null; };
  const ordKey = w => (w.ho != null ? w.ho : 1e15 + (w.createdAt || 0));
  const cardsOf = zid => M.itemsOf(zid).filter(w => !w.hidden).sort((a, b) => ordKey(a) - ordKey(b) || (a.createdAt || 0) - (b.createdAt || 0));
  const piecesOf = zid => cardsOf(zid).filter(isPiece);
  const sumOf = zid => piecesOf(zid).reduce((n, w) => n + countOf(w), 0);
  const goalOf = (page, z) => Math.max(1, Math.round(Number((z && z.goal) || (page && page.goal) || GOAL)));
  const autoName = n => /^\s*(\d+\s*화|기본)\s*$/.test(String(n || ''));
  const subOf = z => (autoName(z.name) ? '' : z.name || '');
  // 화 번호 — 이 소분류의 원고 탭 차례 › 구역 차례로 이어 셈(원고 탭이 아니면 그 탭 안 차례)
  function numMap(page) { const m = new Map(); let n = 0; hwaTabs(page).forEach(t => M.zonesOf(t.id).forEach(z => m.set(z.id, ++n))); return m; }
  function hwaNo(zid) {
    const z = S.zones[zid], t = z && S.tabs[z.tab]; if (!t) return 0;
    if (!isHwa(t)) return M.zonesOf(t.id).findIndex(x => x.id === zid) + 1;
    return numMap(S.pages[t.page]).get(zid) || 0;
  }
  const hwaName = zid => { const z = S.zones[zid]; if (!z) return ''; const sub = subOf(z); return `${hwaNo(zid)}화${sub ? ' · ' + sub : ''}`; };
  // 구역을 사람에게 보일 이름 — 원고 탭이면 ‘n화 · 부제’(구역 이름 ‘기본’이 ‘1화’로 보이니 알림 · 작업대의 구분선 · 상자 단추도 그렇게)
  const zName = zid => { const z = S.zones[zid]; if (!z) return ''; const t = S.tabs[z.tab]; return t && isHwa(t) ? hwaName(zid) : z.name; };
  // 그 챕터 끝에 더할 화의 번호
  function nextNo(t, N) {
    const zs = M.zonesOf(t.id); if (zs.length) return (N.get(zs[zs.length - 1].id) || zs.length) + 1;
    let n = 0; for (const x of hwaTabs(S.pages[t.page])) { if (x.id === t.id) break; n += M.zonesOf(x.id).length; } return n + 1;
  }
  const rangeOf = (t, N) => { const zs = M.zonesOf(t.id); if (!zs.length) return '화 없음'; const a = N.get(zs[0].id), b = N.get(zs[zs.length - 1].id); return a === b ? `${a}화` : `${a}~${b}화`; };
  // 다른 화로 › — 이 소분류의 원고 화 전부(챕터가 여럿이면 옆에 챕터 이름)
  function hwaKids(z) {
    const t = S.tabs[z.tab], page = t && S.pages[t.page]; if (!t) return [];
    const tabs = isHwa(t) ? hwaTabs(page) : [t], N = numMap(page), multi = tabs.length > 1;
    return tabs.reduce((a, x) => a.concat(M.zonesOf(x.id).filter(q => q.id !== z.id).map(q => ({ id: 'hwto:' + q.id, label: `${isHwa(t) ? N.get(q.id) : M.zonesOf(x.id).indexOf(q) + 1}화${subOf(q) ? ' · ' + short(subOf(q), 12) : ''}`, hint: multi ? short(x.name, 8) : '' }))), []);
  }
  // 놓을 때(붙여넣기 · 상자 · 옮기기 · 새로) — 원고 탭이면 그 화의 맨 끝 차례로
  function onPlace(doc, zid) {
    const t = tabOfZone(zid); if (!doc) return doc;
    if (!isHwa(t)) return doc;
    const last = cardsOf(zid).filter(w => w.ho != null && w.id !== doc.id).reduce((m, w) => Math.max(m, w.ho), 0);
    const loose = cardsOf(zid).some(w => w.ho == null && w.id !== doc.id);
    if (loose) delete doc.ho; else doc.ho = last + 1024;   // 차례 없는 카드가 있으면 그 뒤(만든 때 순)
    return doc;
  }

  /* ---------- 그리기(canvas.js render) — 원고 탭을 화 보드 · 원고로 그리면 true(띠는 안 그림) ---------- */
  let sigHw = '', sigMs = '', drag = null, jumpZ = null;
  function render(cb, page, tab, nav, mode) {
    let v = 'desk', tabs = [];
    if (isStoryPage(page) && mode === 'tab' && tab && isHwa(tab)) { v = pageView(page); tabs = [tab]; }
    else if (isStoryPage(page) && mode === 'stream' && hwaTabs(page).length) { v = pageView(page); tabs = M.tabsOf(page.id); }
    if (v !== 'ms') { const b = $(':scope > .hwms', cb); if (b) { dropLive(b); b.remove(); } sigMs = ''; }
    if (v !== 'hwa') { $$(':scope > .hw', cb).forEach(x => x.remove()); sigHw = ''; }
    if (v === 'desk') return false;
    if (v === 'ms') renderMs(cb, page, tabs, nav, mode); else renderBoard(cb, page, tabs, nav, mode);
    return true;
  }
  const dropLive = box => { const id = typeof Docs !== 'undefined' ? Docs.textLive : null; if (id && box.querySelector(`.hwms-pc[data-wb="${CSS.escape(id)}"]`)) Docs.stopText(); };

  /* ---------- 화 보드 ---------- */
  const cardSig = w => [w.id, w.kind, w.name, w.title, w.body ? w.body.length : 0, w.body ? w.body.slice(0, 90) : '', w.pst || '', w.seed || 0, w.t, w.memo ? w.memo.slice(0, 60) : '', w.vid, w.url, w.bare || 0];
  function renderBoard(cb, page, tabs, nav, mode) {
    if (drag) return;   // 끄는 동안은 그대로
    let box = $(':scope > .hw', cb);
    if (!box) { box = el('<div class="hw" role="region" aria-label="화 보드"></div>'); wireBoard(box); sigHw = ''; }
    if (nav.nextElementSibling !== box) nav.after(box);
    const stream = mode === 'stream', on = tabs.filter(isHwa), goal = goalOf(page);
    const sig = JSON.stringify([stream, page.id, page.goal || 0, tabs.map(t => [t.id, t.name, isHwa(t) ? M.zonesOf(t.id).map(z => [z.id, z.name, z.goal || 0, cardsOf(z.id).map(cardSig)]) : 0])]);   // 고른 것 · 지금 화 · 잘라 둔 것은 다시 그리지 않고 칠함(paintSel · clip.js)
    if (sig !== sigHw || !box.childElementCount) {
      sigHw = sig;
      const N = numMap(page), sl = new Map(); $$('.hw-cols', box).forEach(c => sl.set(c.dataset.tab, c.scrollLeft));
      const zs = on.reduce((a, t) => a.concat(M.zonesOf(t.id)), []);
      const nP = zs.reduce((n, z) => n + piecesOf(z.id).length, 0), tot = zs.reduce((n, z) => n + sumOf(z.id), 0);
      const row = t => `<div class="hw-cols" role="list" data-tab="${esc(t.id)}" aria-label="${esc(t.name)}">${M.zonesOf(t.id).map(z => colHtml(page, z, N.get(z.id))).join('')}<button type="button" class="hw-addcol" data-tab="${esc(t.id)}" title="화 더하기 — 이 챕터 끝에 구역이 하나 더 생겨요">${ic('plus')}<span>${nextNo(t, N)}화 더하기</span></button></div>`;
      const sec = t => {
        if (!isHwa(t)) return offRow(t, 'hw-off');
        const sm = M.zonesOf(t.id).reduce((n, z) => n + sumOf(z.id), 0);
        return `<section class="hw-sec vb-tsec" data-tsec="${esc(t.id)}"><div class="hw-th" data-tab="${esc(t.id)}" title="챕터(탭) — 누르면 지금 챕터 · 두 번 누르면 이름 바꾸기 · 우클릭 메뉴"><b>${esc(t.name)}</b><span>${rangeOf(t, N)} · 조각글 ${piecesInTab(t.id)} · ${fmt(sm)}자</span></div>${row(t)}</section>`;
      };
      box.innerHTML = `<div class="hw-h"><span class="hw-k">${sv('book')}화 보드</span><span class="hw-sum">${stream ? `챕터 ${on.length} · ` : ''}화 ${zs.length} · 조각글 ${nP} · 합계 <b>${fmt(tot)}</b>자</span><button type="button" class="hw-goal" title="목표 바꾸기 — 이 작품의 화마다(화 머리 메뉴에서 그 화만 따로)">목표 선 — 화마다 <b>${fmt(goal)}자</b> (공백 포함)${ic('edit')}</button></div>`
        + (stream ? tabs.map(sec).join('') : row(tabs[0]));
      $$('.hw-cols', box).forEach(c => { const v = sl.get(c.dataset.tab); if (v) c.scrollLeft = v; });
    }
    paintSel(box);
    if (jumpZ) { const zid = jumpZ; jumpZ = null; requestAnimationFrame(() => showCol(box, zid)); }
  }
  const offRow = (t, cls) => `<section class="${cls} vb-tsec" data-tsec="${esc(t.id)}"><b>${esc(t.name)}</b><span>작업대 탭 — 원고 · 화 번호에 안 들어가요</span><button type="button" class="hw-hwon" data-hwon="${esc(t.id)}">${sv('book')}원고 탭으로</button></section>`;
  // 그 화의 칸이 보이게(옆으로 · 이어보기면 위아래로도)
  function showCol(box, zid) {
    const c = $(`.hw-col[data-hz="${CSS.escape(zid)}"]`, box); if (!c) return; const row = c.closest('.hw-cols');
    if (row) { const l = c.offsetLeft - row.offsetLeft, r = l + c.offsetWidth; if (l < row.scrollLeft || r > row.scrollLeft + row.clientWidth) row.scrollLeft = Math.max(0, l - (row.clientWidth - c.offsetWidth) / 2); }
    const sec = c.closest('.hw-sec'); if (sec && Canvas.view() === 'stream') revealTop(sec);
  }
  function colHtml(page, z, n) {
    const sum = sumOf(z.id), goal = goalOf(page, z), b = barHtml(sum, goal), sub = subOf(z);
    const cards = cardsOf(z.id).map(cardHtml).join('');
    return `<section class="hw-col" data-hz="${esc(z.id)}" role="listitem" aria-label="${n}화${sub ? ' · ' + esc(sub) : ''}">
      <div class="hw-ch" title="화 머리 — 누르면 이 화 · 두 번 누르면 부제 · 우클릭 메뉴"><div class="t"><b>${n}화</b>${sub ? `<span>${esc(sub)}</span>` : ''}<button type="button" class="hw-ms" title="${n}화를 원고에서 — 이어 읽고 바로 고치기">${sv('book')}원고</button></div>
        <div class="n ${b.cls}"><b>${fmt(sum)}</b> / ${fmt(goal)}자${z.goal ? ' <small>이 화만</small>' : ''}</div>${b.html}</div>
      <div class="hw-list">${cards}</div>
      <button type="button" class="hw-add" title="이 화에 조각글 — 원고에서 바로 써요">${ic('plus')}<span>조각글</span></button></section>`;
  }
  function barHtml(sum, goal) {
    const k = sum / goal, w = Math.min(k, 1.25) / 1.25 * 100, cut = k > 1 ? (1 / k) * 100 : 100;
    const cls = k > 1.1 ? 'over' : k >= 0.9 ? 'near' : '';
    return { cls, html: `<div class="hw-bar" title="목표 선 ${fmt(goal)}자 — 지금 ${Math.round(k * 100)}%"><i class="${cls}" style="width:${w.toFixed(1)}%;--cut:${cut.toFixed(1)}%"></i><em></em></div>` };
  }
  function paintBar(b, sum, goal) {
    if (!b) return; const k = sum / goal, w = Math.min(k, 1.25) / 1.25 * 100, cut = k > 1 ? (1 / k) * 100 : 100, cls = k > 1.1 ? 'over' : k >= 0.9 ? 'near' : '';
    const i = $('i', b); if (i.className !== cls) i.className = cls; i.style.width = w.toFixed(1) + '%'; i.style.setProperty('--cut', cut.toFixed(1) + '%');
    b.title = `목표 선 ${fmt(goal)}자 — 지금 ${Math.round(k * 100)}%`;
  }
  function cardHtml(w) {
    const id = esc(w.id), cut = '';
    if (isPiece(w)) {
      const s = stOf(w), pv = oneLine(w.body).slice(0, 90);
      return `<div class="hw-card k-piece${cut}" data-wb="${id}" tabindex="0" role="button" title="끌어서 차례 · 다른 화로 · 두 번 누르면 원고에서 쓰기 · 우클릭 메뉴"><div class="h"><button type="button" class="st-chip ${s}" data-st title="상태 — 누르면 고르기">${ST[s]}</button><b>${esc(nameOf(w))}</b><span class="c">${fmt(countOf(w))}자</span></div><p>${pv ? esc(pv) : '<i>비어 있어요 — 두 번 눌러 쓰기</i>'}</p></div>`;
    }
    if (isSeed(w)) {
      const note = oneLine(w.kind === 'video' ? w.memo : w.body);
      if (w.kind === 'video') { const src = M.thumbSrc(w); return `<div class="hw-card k-seed${cut}" data-wb="${id}" tabindex="0" role="button" title="영감 카드 — 글자 수에 안 셈 · 두 번 누르면 그 장면부터"><div class="sd"><span class="th">${src ? `<img src="${esc(src)}" alt="" loading="lazy" draggable="false">` : Canvas.PLAY}<span>▶ ${tFmt(w.t)}</span></span><span class="tx"><b>영감 · 세지 않음</b>${note ? esc(note.slice(0, 60)) : esc(short(w.title || '', 40))}<em>${esc(short(w.title || '', 34))}</em></span></div></div>`; }
      return `<div class="hw-card k-seed k-stext${cut}" data-wb="${id}" tabindex="0" role="button" title="영감 카드 — 글자 수에 안 셈 · 두 번 누르면 고치기"><div class="h">${sv('three')}<b>${esc(nameOf(w))}</b><span class="c">세지 않음</span></div><p>${note ? esc(note.slice(0, 90)) : '<i>비어 있어요</i>'}</p></div>`;
    }
    const kind = w.kind === 'video' ? '영상' : w.kind === 'link' ? '링크' : w.kind === 'image' ? '그림' : w.kind === 'file' ? '파일' : w.kind === 'doc' ? '문서' : w.kind === 'tarae' ? '타래' : '글';
    const src = w.kind === 'video' ? M.thumbSrc(w) : '';
    return `<div class="hw-card k-other${cut}" data-wb="${id}" tabindex="0" role="button" title="${kind} — 글자 수에 안 셈 · 두 번 누르면 열기"><div class="h">${src ? `<img class="mi" src="${esc(src)}" alt="" loading="lazy" draggable="false">` : ''}<b>${esc(short(Canvas.title(w), 40))}</b><span class="c">${kind}</span></div></div>`;
  }
  function paintSel(box) {
    const sel = Canvas.V.sel, cz = Canvas.curZone();
    $$('.hw-card', box).forEach(c => c.classList.toggle('sel', c.dataset.wb === sel));
    $$('.hw-col', box).forEach(c => c.classList.toggle('cur', !!cz && c.dataset.hz === cz.id));
  }
  const elOf = id => $(`#st-inner .hw-card[data-wb="${CSS.escape(id)}"]`);
  const shown = zid => !!$(`#st-inner .hw-col[data-hz="${CSS.escape(zid)}"], #st-inner .hwms-hwa[data-hz="${CSS.escape(zid)}"]`);
  const pageOfTab = tab => (tab ? S.pages[tab.page] : null);
  // 판의 손길 — 한 번만 엮음(안은 다시 그려도 위임으로)
  function wireBoard(box) {
    box.addEventListener('click', ev => {
      const t = ev.target;
      if (t.closest('.hw-goal')) { goalDialog(Canvas.curPage()); return; }
      const ac = t.closest('.hw-addcol'); if (ac) { addHwa(ac.dataset.tab); return; }
      const hn = t.closest('[data-hwon]'); if (hn) { setHwa(hn.dataset.hwon, true); return; }
      const th = t.closest('.hw-th'); if (th) { if (Canvas.view() === 'stream') Canvas.adoptTab(th.dataset.tab); return; }
      const col = t.closest('.hw-col'), zid = col && col.dataset.hz;
      if (t.closest('.hw-ms') && zid) { openMs(S.zones[zid].tab, zid); return; }
      if (t.closest('.hw-add') && zid) { addPiece(zid); return; }
      const st = t.closest('[data-st]'), card = t.closest('.hw-card');
      if (st && card) { ev.stopPropagation(); const r = st.getBoundingClientRect(); stMenu(card.dataset.wb, r.left, r.bottom + 4); return; }
      if (card) { if (U.dragEnded && U.dragEnded()) return; Canvas.setZone(zid); Canvas.select(card.dataset.wb, false); paintSel(box); return; }
      if (t.closest('.hw-ch') && zid) { Canvas.setZone(zid); paintSel(box); }
    });
    box.addEventListener('dblclick', ev => {
      const card = ev.target.closest('.hw-card'); if (card) { if (ev.target.closest('[data-st]')) return; open(card.dataset.wb); return; }
      const ch = ev.target.closest('.hw-ch'); if (ch && !ev.target.closest('button')) { const zid = ch.closest('.hw-col').dataset.hz; Canvas.renameZone(zid); return; }
      const th = ev.target.closest('.hw-th'); if (th) Canvas.renameTab(th.dataset.tab);
    });
    box.addEventListener('keydown', ev => {
      const card = ev.target.closest && ev.target.closest('.hw-card'); if (!card) return;
      if (ev.key === 'Enter') { ev.preventDefault(); open(card.dataset.wb); }
      else if (ev.altKey && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) { ev.preventDefault(); nudge(card.dataset.wb, ev.key === 'ArrowUp' ? -1 : 1); }
    });
    box.addEventListener('focusin', ev => { const card = ev.target.closest && ev.target.closest('.hw-card'); if (card && Canvas.V.sel !== card.dataset.wb) { Canvas.select(card.dataset.wb, false); paintSel(box); } });
    const ctx = (ev, x, y) => {
      const t = ev.target, card = t.closest && t.closest('.hw-card'), ch = t.closest && t.closest('.hw-ch'), th = t.closest && t.closest('.hw-th');
      if (card) { Canvas.select(card.dataset.wb, false); paintSel(box); cardMenu(card.dataset.wb, x, y); return true; }
      if (ch) { colMenu(ch.closest('.hw-col').dataset.hz, x, y); return true; }
      if (th) { Canvas.tabMenu(th.dataset.tab, x, y); return true; }
      return false;
    };
    box.addEventListener('contextmenu', ev => { if (ctx(ev, ev.clientX, ev.clientY)) ev.preventDefault(); });
    U.longPress(box, ev => { ctx(ev, ev.clientX, ev.clientY); });
    // 끌어 차례 — 마우스 · 펜(손가락은 판을 굴리는 데 씀 — 카드 메뉴의 위로 · 아래로 · 다른 화로)
    let sx = 0, sy = 0;
    box.addEventListener('pointerdown', ev => { sx = ev.clientX; sy = ev.clientY; });
    U.drag(box, {
      skip: ev => ev.pointerType === 'touch' || !ev.target.closest('.hw-card') || (!!ev.target.closest('button') && !ev.target.closest('[data-st]')),   // 상태 칩에서도 끌기(누르기만 하면 메뉴)
      onStart: mv => dragStart(box, mv, sx, sy),
      onMove: mv => dragMove(box, mv),
      onEnd: mv => dragEnd(box, mv)
    });
  }
  function dragStart(box, mv, sx, sy) {
    const src = document.elementFromPoint(sx, sy), card = src && src.closest('.hw-card'); if (!card || !box.contains(card)) return;
    const id = card.dataset.wb, w = S.items[id]; if (!w) return;
    const r = card.getBoundingClientRect();
    const g = card.cloneNode(true); g.classList.add('hw-lift'); g.classList.remove('sel'); g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
    document.body.appendChild(g); card.classList.add('hw-src');
    drag = { id, g, dx: sx - r.left, dy: sy - r.top, from: w.zone, to: null, at: -1, line: null, row: card.closest('.hw-cols') };
    document.body.classList.add('vb-dragging');
    dragMove(box, mv);
  }
  function dragMove(box, mv) {
    if (!drag) return;
    drag.g.style.left = (mv.clientX - drag.dx) + 'px'; drag.g.style.top = (mv.clientY - drag.dy) + 'px';
    const hits = document.elementsFromPoint(mv.clientX, mv.clientY);
    const col = hits.map(x => x.closest && x.closest('.hw-col')).find(c => c && box.contains(c));
    const row = (col && col.closest('.hw-cols')) || hits.map(x => x.closest && x.closest('.hw-cols')).find(c => c && box.contains(c)) || null;
    if (row) drag.row = row;
    $$('.hw-col.drop', box).forEach(c => { if (c !== col) c.classList.remove('drop'); });
    if (!col) { drag.to = null; if (drag.line) { drag.line.remove(); drag.line = null; } edgeScroll(drag.row, mv); return; }
    col.classList.add('drop');
    const list = $('.hw-list', col), cards = $$('.hw-card', list).filter(c => c.dataset.wb !== drag.id);
    let at = cards.length; for (let i = 0; i < cards.length; i++) { const r = cards[i].getBoundingClientRect(); if (mv.clientY < r.top + r.height / 2) { at = i; break; } }
    drag.to = col.dataset.hz; drag.at = at;
    if (!drag.line) drag.line = el('<div class="hw-ins" aria-hidden="true"></div>');
    const before = cards[at] || null; if (before) list.insertBefore(drag.line, before); else list.appendChild(drag.line);
    edgeScroll(drag.row, mv);
  }
  function edgeScroll(cols, mv) {   // 칸 끝 가까이면 옆으로 굴림(그 챕터 줄)
    if (!cols) return; const r = cols.getBoundingClientRect();
    if (mv.clientX > r.right - 40) cols.scrollLeft += 18; else if (mv.clientX < r.left + 40) cols.scrollLeft -= 18;
  }
  function dragEnd(box) {
    const d = drag; if (!d) return; drag = null;
    d.g.remove(); if (d.line) d.line.remove(); document.body.classList.remove('vb-dragging');
    $$('.hw-col.drop', box).forEach(c => c.classList.remove('drop')); $$('.hw-src', box).forEach(c => c.classList.remove('hw-src'));
    if (!d.to || !S.zones[d.to]) { sigHw = ''; Canvas.render(); return; }
    place(d.id, d.to, d.at);
  }
  // 그 화의 at 자리로(같은 화 안이면 차례만 — 다른 챕터의 화로도) — 되돌리기 한 번
  function place(id, zid, at) {
    const w = S.items[id], z = S.zones[zid]; if (!w || !z) return;
    const list = cardsOf(zid).filter(x => x.id !== id); at = Math.max(0, Math.min(at, list.length));
    const same = w.zone === zid, old = cardsOf(zid).map(x => x.id).join();
    list.splice(at, 0, w);
    if (same && list.map(x => x.id).join() === old) { sigHw = ''; Canvas.render(); return; }
    const t = S.tabs[z.tab];
    tx(same ? '조각글 차례를 바꿨어요' : `‘${short(nameOf(w))}’ → ${hwaName(zid)}`, put => {
      list.forEach((x, i) => {
        const cur = S.items[x.id]; const nw = Object.assign({}, cur, { ho: (i + 1) * 1024 });
        if (x.id === id && !same) { const p = Canvas.freeSpot(zid, cur.w || 300, cur.h || 180, [], false, id); Object.assign(nw, { zone: zid, x: p.x, y: p.y, z: M.topZ(zid) + 1 }); delete nw.group; }
        if (cur.ho !== nw.ho || nw.zone !== cur.zone) put('items', x.id, nw);
      });
    }, { quiet: same });
    sigHw = '';
    if (!same && t) { Canvas.setZone(zid); }
    requestAnimationFrame(() => { Canvas.select(id, false); const c = Canvas.elOf(id); if (c) { c.classList.remove('vb-flash'); void c.offsetWidth; c.classList.add('vb-flash'); } });
  }
  function nudge(id, d) {
    const w = S.items[id]; if (!w) return; const list = cardsOf(w.zone); const i = list.findIndex(x => x.id === id); if (i < 0) return;
    const j = i + d; if (j < 0 || j >= list.length) return;
    place(id, w.zone, j);
  }
  function moveTo(id, zid) { const w = S.items[id]; if (!w || !S.zones[zid] || w.zone === zid) return; place(id, zid, cardsOf(zid).length); }
  async function cardMenu(id, x, y) {
    const w = S.items[id]; if (!w) return; const z = S.zones[w.zone]; if (!z) return;
    const list = cardsOf(w.zone), i = list.findIndex(c => c.id === id), kids = hwaKids(z);
    const items = [{ header: short(nameOf(w), 26) }];
    if (isPiece(w)) items.push({ id: 'open', label: '원고에서 쓰기', icon: 'book', hint: '두 번 누르기' });
    else if (w.kind === 'text') items.push({ id: 'open', label: '고치기', icon: 'full', hint: '두 번 누르기' });
    else items.push({ id: 'open', label: w.kind === 'video' ? (isSeed(w) ? `${tFmt(w.t)}부터 보기` : '보기') : '열기', icon: 'full' });
    if (isPiece(w)) items.push(stItem(w));
    items.push('sep', { id: 'hwup', label: '위로', icon: 'up', dim: i <= 0, hint: 'Alt+↑' }, { id: 'hwdown', label: '아래로', icon: 'down', dim: i >= list.length - 1, hint: 'Alt+↓' });
    if (kids.length) items.push({ id: 'hwto', label: '다른 화로', icon: 'move', kids });
    items.push('sep', { id: 'ccut', label: '잘라내기', svg: 'scissors', hint: 'Ctrl+X' }, { id: 'ccopy', label: '복사', icon: 'copy', hint: 'Ctrl+C' }, { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, 'sep', { id: 'del', label: '지우기', icon: 'trash', danger: true, hint: 'Delete' });
    const r = await U.menu(items, x, y);
    if (!r) return;
    if (onMenu(id, r)) return;
    if (r === 'open') open(id);
    else if (r === 'ccut') Clip.take('cut', 'w', id);
    else if (r === 'ccopy') Clip.take('copy', 'w', id);
    else if (r === 'rename') Canvas.renameWidget(id);
    else if (r === 'del') Canvas.removeWidget(id);
  }
  // 카드 열기 — 조각글 = 원고에서 바로 쓰기(창 없이) · 영감 글 = 창으로 · 영상 = 그 장면부터 · 그 밖은 제 길
  function open(id) {
    const w = S.items[id]; if (!w) return;
    if (isPiece(w)) { writeIn(id); return; }
    if (w.kind === 'text') { Docs.open(id); return; }
    if (w.kind === 'video') { const c = elOf(id), r = c ? c.getBoundingClientRect() : { left: innerWidth / 2, bottom: innerHeight / 2 }; if (typeof Watch !== 'undefined') Watch.ask(id, r.left + 20, r.bottom - 10, isSeed(w) && w.t != null ? w.t : null); return; }
    if (w.kind === 'doc') { Docs.open(id); return; }
    if (w.kind === 'image') { Scrap.view(id); return; }
    if (w.kind === 'tarae') { Tarae.open(id); return; }
    if ((w.kind === 'link' || w.kind === 'file') && w.url) window.open(w.url, '_blank', 'noopener');
  }
  // 화 머리 메뉴(화 보드의 칸 머리 · 원고의 화 제목)
  async function colMenu(zid, x, y) {
    const z = S.zones[zid]; if (!z) return; const page = pageOfTab(S.tabs[z.tab]);
    const inMs = !!$(`#st-inner .hwms-hwa[data-hz="${CSS.escape(zid)}"]`);
    const cp = typeof Clip !== 'undefined' ? Clip.menuRow('이 화에 붙여넣기') : null;
    const empty = M.zoneEmpty(zid), zs = M.zonesOf(z.tab), i = zs.findIndex(q => q.id === zid);
    const look = inMs ? [{ id: 'one', label: UI.msOne ? '화 전부 보기' : '이 화만 보기', icon: 'paper' }, { id: 'hw', label: '화 보드에서 보기', icon: 'book' }, { id: 'copy', label: '이 화 원고 복사', icon: 'copy' }] : [{ id: 'ms', label: '원고에서 보기', icon: 'book', hint: '이어 읽고 바로 고치기' }];
    const r = await U.menu([{ header: hwaName(zid) }, ...(cp ? [cp, 'sep'] : []), ...look, { id: 'add', label: '조각글 쓰기', icon: 'plus' }, { id: 'rename', label: '부제 바꾸기', icon: 'edit', hint: '두 번 누르기' }, { id: 'goal', label: '이 화 목표', icon: 'edit', hint: z.goal ? `${fmt(z.goal)}자` : `작품 ${fmt(goalOf(page))}자` }, { id: 'left', label: '앞으로', icon: 'back', dim: i <= 0 }, { id: 'right', label: '뒤로', icon: 'chevron', dim: i >= zs.length - 1 }, 'sep', { id: 'del', label: empty ? '이 화 지우기' : '이 화 지우기 — 비어 있을 때만', icon: 'trash', danger: empty, dim: !empty }], x, y);
    if (!r) return;
    if (r === 'cpaste') Clip.pasteHere({ zone: zid });
    else if (r === 'ms') openMs(z.tab, zid);
    else if (r === 'hw') { Canvas.setZone(zid); setView('hwa'); }
    else if (r === 'one') setOne(!UI.msOne, zid);
    else if (r === 'copy') copyMs([zid]);
    else if (r === 'add') addPiece(zid);
    else if (r === 'rename') Canvas.renameZone(zid);
    else if (r === 'goal') goalDialog(page, zid);
    else if ((r === 'left' && i > 0) || (r === 'right' && i < zs.length - 1)) { const b = zs[r === 'left' ? i - 1 : i + 1]; tx('화 차례를 바꿨어요', put => { put('zones', z.id, Object.assign({}, S.zones[z.id], { order: b.order || 0 })); put('zones', b.id, Object.assign({}, S.zones[b.id], { order: z.order || 0 })); }, { quiet: true }); }
    else if (r === 'del' && empty) tx(`${hwaName(zid)}를 지웠어요`, (put, del) => del('zones', zid));
  }
  async function goalDialog(page, zid) {
    if (!page) return; const z = zid ? S.zones[zid] : null;
    const v = await U.prompt(z ? `${hwaName(zid)} — 목표 글자 수(공백 포함) · 비우면 작품 목표(${fmt(goalOf(page))}자)` : `‘${page.name}’ — 화마다 목표 글자 수(공백 포함)`, '글자 수', String(z ? (z.goal || '') : goalOf(page)));
    if (v == null) return;
    const n = Math.round(Number(String(v).replace(/[^\d]/g, '')));
    if (z) { const goal = n > 0 ? n : null; tx(`${hwaName(zid)} 목표 — ${goal ? fmt(goal) + '자' : '작품 목표대로'}`, put => put('zones', zid, Object.assign({}, S.zones[zid], { goal })), { quiet: true }); return; }
    if (!(n > 0)) { U.toast('글자 수를 숫자로 적어 주세요', 2600); return; }
    tx(`목표 선 — 화마다 ${fmt(n)}자`, put => put('pages', page.id, Object.assign({}, S.pages[page.id], { goal: n })), { quiet: true });
  }
  // 화 더하기 — 그 챕터(탭) 끝에 · 번호는 이어 셈
  function addHwa(tabId) {
    const t = (tabId && S.tabs[tabId]) || Canvas.curTab(Canvas.curPage()); if (!t) return;
    const n = isHwa(t) ? nextNo(t, numMap(S.pages[t.page])) : M.zonesOf(t.id).length + 1, zid = U.uid('z');
    UI.zone[t.id] = zid; saveUI(); jumpZ = zid;
    tx(`${n}화 더하기`, put => put('zones', zid, { tab: t.id, name: `${n}화`, order: M.nextOrder(M.zonesOf(t.id)), createdAt: Date.now() }), { quiet: true });
    if (Canvas.view() === 'stream' && UI.tab !== t.id) Canvas.adoptTab(t.id);
  }
  // 조각글 더하기 — 그 화 맨 끝 · 원고에서 바로 씀(화 보드에서 누르면 원고로 넘어가서)
  function addPiece(zid) {
    const z = S.zones[zid]; if (!z) return null; const id = U.uid('w'), p = Canvas.freeSpot(zid, 300, 180);
    const doc = { kind: 'text', zone: zid, x: p.x, y: p.y, w: 300, h: 180, z: M.topZ(zid) + 1, hidden: false, name: '', body: '', createdAt: Date.now(), by: Store.uid || null };
    onPlace(doc, zid);
    const t = S.tabs[z.tab], v = viewOf(t);
    UI.zone[z.tab] = zid; saveUI();
    tx('조각글 더하기', put => put('items', id, doc), { quiet: true });
    if (v === 'ms' && Canvas.view() !== 'all') requestAnimationFrame(() => { if (!editMs(id)) requestAnimationFrame(() => editMs(id)); });
    else if (isHwa(t)) writeIn(id);
    else requestAnimationFrame(() => { Canvas.select(id, false); Docs.startText(id); });
    return id;
  }

  /* ---------- 원고(v8.1) — 종이에서 바로 고치기 ----------
     [탭] = 지금 챕터 종이 한 장 · [이어보기] = 원고 탭마다 종이 한 장씩 위아래로(작업대 탭은 얇은 줄 — ‘원고 탭으로’) · 막대의 [전부 | 이 화만](UI.msOne — 이 기기).
     조각글 몸 = 판의 글 위젯과 같은 편집기(docs.js fillText · paintText · startText — 누른 자리에 커서 · 바깥을 누르면 저장) · 그리지 않은 조각글은 보일 때쯤 서식까지(IntersectionObserver).
     뼈대(챕터 · 화 · 조각글 차례)가 같으면 다시 짓지 않고 글자 수 · 상태 · 이름만 칠함 — 쓰는 동안 편집기가 그대로. 뼈대가 바뀌면 조각글 몸은 그대로 옮겨 넣고 커서를 되살림.
     조각글 끝에서 ↓ · 처음에서 ↑ = 다음 · 앞 조각글로(그 자리에서 이어 씀). */
  function writeIn(id) {
    const w = S.items[id]; if (!isPiece(w)) { Docs.open(id); return; }
    const z = S.zones[w.zone], t = z && S.tabs[z.tab], page = t && S.pages[t.page]; if (!page) return;
    if (!isHwa(t)) { Canvas.goTo(id); requestAnimationFrame(() => Docs.startText(id)); return; }
    if (typeof App !== 'undefined' && M.space() !== 'story') App.setSpace('story');
    UI.sv = Object.assign({}, UI.sv || {}, { [page.id]: 'ms' });
    if (Canvas.view() === 'all') UI.view = UI.view0 === 'stream' ? 'stream' : 'tab';
    UI.page = page.id; UI.tab = t.id; UI.zone[t.id] = z.id; saveUI();
    Canvas.V.streamTab = Canvas.view() === 'stream' ? t.id : null; sigMs = ''; Canvas.select(null);
    App.render();
    requestAnimationFrame(() => { if (!editMs(id)) requestAnimationFrame(() => editMs(id)); });
  }
  function editMs(id) {
    const e = $(`#st-inner .hwms-pc[data-wb="${CSS.escape(id)}"]`); if (!e) return false;
    revealMs(e); Docs.startText(id);
    return true;
  }
  function openMs(tabId, zid) {
    const t = S.tabs[tabId]; if (!t) return; const page = S.pages[t.page]; if (!page) return;
    UI.sv = Object.assign({}, UI.sv || {}, { [page.id]: 'ms' }); UI.tab = tabId; if (zid) UI.zone[tabId] = zid; saveUI();
    if (Canvas.view() === 'stream') Canvas.V.streamTab = tabId;
    jumpZ = zid || null; sigMs = ''; Canvas.select(null); App.render();
  }
  function closeMs() { return setView('hwa'); }
  const ioOf = (() => {
    let io = null, root = null;
    return () => {
      if (typeof IntersectionObserver === 'undefined') return null; const cv = $('#st-canvas');
      if (io && root === cv) return io; if (io) io.disconnect(); root = cv;
      io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return; const e = en.target; io.unobserve(e); e._seen = 1; const w = S.items[e.dataset.wb]; if (w && e.isConnected) Docs.paintText(e, w); }), { root: cv || null, rootMargin: '900px 0px' });
      return io;
    };
  })();
  // 고치는 중인 편집기의 커서 — 뼈대를 다시 지을 때 지켰다가 되살림
  function keepSel(box) {
    const a = document.activeElement, s = getSelection(); if (!a || !box.contains(a)) return null;
    const r = s && s.rangeCount ? s.getRangeAt(0) : null;
    return { a, r: r && box.contains(r.startContainer) ? { sc: r.startContainer, so: r.startOffset, ec: r.endContainer, eo: r.endOffset } : null };
  }
  function putSel(k) {
    if (!k || !k.a.isConnected) return;
    try { k.a.focus({ preventScroll: true }); } catch (e) { /* */ }
    if (!k.r) return;
    try { const r = document.createRange(); r.setStart(k.r.sc, k.r.so); r.setEnd(k.r.ec, k.r.eo); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { /* */ }
  }
  function renderMs(cb, page, tabs, nav, mode) {
    let box = $(':scope > .hwms', cb);
    if (!box) { box = el('<div class="hwms" role="region" aria-label="원고"></div>'); wireMs(box); sigMs = ''; }
    if (nav.nextElementSibling !== box) nav.after(box);
    box.style.setProperty('--hwnav', (nav.hidden ? 0 : Math.max(0, nav.getBoundingClientRect().height - 1)) + 'px');   // 막대는 탭 줄 바로 아래에 붙음(소수점 높이 · 1px 겹쳐 틈 없이 — 굴린 글이 비치지 않게)
    const stream = mode === 'stream', on = tabs.filter(isHwa);
    const all = on.reduce((a, t) => a.concat(M.zonesOf(t.id)), []), one = !!UI.msOne && all.length > 0;
    let fz = null;
    if (one) { const cz = Canvas.curZone(); fz = cz && all.some(z => z.id === cz.id) ? cz.id : (all[0] ? all[0].id : null); }
    const every = one ? hwaTabs(page).reduce((a, t) => a.concat(M.zonesOf(t.id)), []) : all;   // 이 화만의 앞 화 · 다음 화 — 챕터를 넘어(탭 보기여도)
    const struct = JSON.stringify([stream, one, fz, one ? every.map(z => z.id) : 0, page.id, page.name, tabs.map(t => [t.id, t.name, isHwa(t) ? M.zonesOf(t.id).map(z => [z.id, z.name, piecesOf(z.id).map(w => w.id)]) : 0])]);
    if (struct !== sigMs || !box.childElementCount) { sigMs = struct; buildMs(box, page, tabs, on, all, stream, one, fz, every); }
    paintMs(box, page);
    if (jumpZ) { const zid = jumpZ; jumpZ = null; requestAnimationFrame(() => jumpTo(box, zid)); }
  }
  function buildMs(box, page, tabs, on, all, stream, one, fz, every) {
    const N = numMap(page), old = new Map(); $$('.hwms-pc[data-wb]', box).forEach(e => old.set(e.dataset.wb, e));
    const want = new Set(); (one ? all.filter(z => z.id === fz) : all).forEach(z => piecesOf(z.id).forEach(w => want.add(w.id)));
    { const lid = typeof Docs !== 'undefined' ? Docs.textLive : null; if (lid && old.has(lid) && !want.has(lid)) Docs.stopText(); }   // 고치던 조각글이 이 뼈대에서 빠지면 저장하고 끝
    const k = keepSel(box), cv = $('#st-canvas'), top = cv ? cv.scrollTop : 0;
    const multi = stream && on.length > 1;
    const chip = z => `<button type="button" class="hwms-chip" data-hz="${esc(z.id)}" title="${N.get(z.id)}화로 — 우클릭 = 이 화 원고 복사"><span>${N.get(z.id)}화</span><small></small></button>`;
    const chips = multi ? on.map(t => `<button type="button" class="hwms-cl" data-tab="${esc(t.id)}" title="‘${esc(t.name)}’ 챕터로">${esc(short(t.name, 10))}</button>${M.zonesOf(t.id).map(chip).join('')}`).join('') : all.map(chip).join('');
    const bar = `<div class="hwms-bar"><span class="hwms-tt">${esc(stream ? page.name : (tabs[0] ? tabs[0].name : ''))} 원고</span><span class="hwms-chips">${chips}</span><span class="seg hwms-one" role="group" aria-label="원고 보기"><button type="button" data-one="0" aria-pressed="false" title="화를 전부 이어서 — 굴려 읽기">전부</button><button type="button" data-one="1" aria-pressed="false" title="쓰는 화 한 장만 — 앞 화 · 다음 화로 넘기기">이 화만</button></span><button type="button" class="hwms-copy" title="지금 화의 글 전부를 복사 — 연재처에 붙여넣기 · 옆 ↓ = 고르기(챕터 전부 · 작품 전부)">${ic('copy')}<span>원고 복사</span></button><button type="button" class="hwms-cpm" title="원고 복사 — 고르기" aria-label="원고 복사 고르기">${ic('down')}</button></div>`;
    const hwa = z => {
      const ps = piecesOf(z.id), sub = subOf(z);
      const items = ps.map(w => `<div class="hwms-div" data-wb="${esc(w.id)}" tabindex="0" title="조각글 — 누르면 고르기 · 우클릭 메뉴 · Alt+↑↓ 차례 · Enter 쓰기"><button type="button" class="st-chip" data-st title="상태 — 누르면 고르기"></button><b class="nm" title="두 번 누르면 이름 바꾸기"></b><span class="c"></span><button type="button" class="hwms-more" title="조각글 메뉴" aria-label="조각글 메뉴">${ic('dots')}</button></div><div class="hwms-pc" data-wb="${esc(w.id)}"></div>`).join('');
      return `<section class="hwms-hwa" data-hz="${esc(z.id)}"><h2 class="hwms-h" tabindex="0" title="화 — 누르면 지금 화 · 두 번 누르면 부제 · 우클릭 메뉴"><span class="no">${N.get(z.id)}화</span>${sub ? `<span class="sub"> · ${esc(sub)}</span>` : ''}</h2><div class="meta"><span class="n"></span><div class="hw-bar"><i></i><em></em></div></div>${items || '<p class="hwms-none">이 화에는 아직 조각글이 없어요.</p>'}<button type="button" class="hwms-add" data-hz="${esc(z.id)}" title="이 화 끝에 조각글 — 바로 써요">${ic('plus')}<span>조각글</span></button></section>`;
    };
    const navHtml = () => {
      const L = every && every.length ? every : all, i = L.findIndex(z => z.id === fz), p = L[i - 1], n = L[i + 1], t = S.tabs[S.zones[fz].tab];
      return `<nav class="hwms-nav" aria-label="화 넘기기">${p ? `<button type="button" data-go="${esc(p.id)}">${ic('back')}<span>${N.get(p.id)}화</span></button>` : '<span></span>'}<span class="at">${N.get(fz)}화 · 모두 ${L.length}화</span>${n ? `<button type="button" data-go="${esc(n.id)}"><span>${N.get(n.id)}화</span>${ic('chevron')}</button>` : `<button type="button" class="hwms-addh" data-tab="${esc(t.id)}">${ic('plus')}<span>${nextNo(t, N)}화 더하기</span></button>`}</nav>`;
    };
    const sheet = t => {
      const zs = M.zonesOf(t.id).filter(z => !one || z.id === fz); if (one && !zs.length) return '';
      const end = one ? navHtml() : `<div class="hwms-end"><span class="t"></span><button type="button" class="hwms-addh" data-tab="${esc(t.id)}" title="이 챕터 끝에 화 더하기">${ic('plus')}<span>${nextNo(t, N)}화 더하기</span></button></div>`;
      return `<section class="hwms-paper vb-tsec" data-tsec="${esc(t.id)}"><header class="hwms-ch" data-tab="${esc(t.id)}" title="챕터(탭) — 두 번 누르면 이름 바꾸기 · 우클릭 메뉴"><b>${esc(t.name)}</b><span class="m"></span></header>${zs.map(hwa).join('') || '<p class="hwms-none">이 챕터에는 아직 화가 없어요 — 아래 ‘화 더하기’로 만들어요.</p>'}${end}</section>`;
    };
    const sheets = tabs.map(t => (isHwa(t) ? sheet(t) : stream && !one ? offRow(t, 'hwms-off') : '')).join('');
    box.innerHTML = bar + `<div class="hwms-sheets">${sheets || '<p class="hwms-none">원고 탭이 없어요.</p>'}</div>`;
    const io = ioOf();
    $$('.hwms-pc[data-wb]', box).forEach(ph => {
      const id = ph.dataset.wb, e0 = old.get(id); if (e0) { ph.replaceWith(e0); return; }   // 있던 몸은 그대로(편집기 · 서식 · 커서)
      const w = S.items[id]; ph.innerHTML = '<div class="wbw-b"><div class="wbw-ed"></div></div>'; if (!w) return;
      Docs.fillText(ph, w);
      if (io) io.observe(ph); else { ph._seen = 1; Docs.paintText(ph, w); }
    });
    putSel(k); if (cv && cv.scrollTop !== top) cv.scrollTop = top;
  }
  const curMs = box => { const cz = Canvas.curZone(); if (cz && $(`.hwms-hwa[data-hz="${CSS.escape(cz.id)}"]`, box)) return cz.id; const f = $('.hwms-hwa', box); return f ? f.dataset.hz : null; };
  function paintMs(box, page) {
    const N = numMap(page), cz = curMs(box), sel = Canvas.V.sel;
    $$('.hwms-chip', box).forEach(c => { const s = fmt(sumOf(c.dataset.hz)), sm = $('small', c); if (sm.textContent !== s) sm.textContent = s; c.classList.toggle('on', c.dataset.hz === cz); });
    $$('.hwms-one button', box).forEach(b => { const k = (b.dataset.one === '1') === !!UI.msOne; b.classList.toggle('on', k); b.setAttribute('aria-pressed', String(k)); });
    $$('.hwms-ch', box).forEach(h => { const t = S.tabs[h.dataset.tab]; if (!t) return; const zs = M.zonesOf(t.id); const s = `${rangeOf(t, N)} · 조각글 ${piecesInTab(t.id)} · ${fmt(zs.reduce((n, z) => n + sumOf(z.id), 0))}자`, m = $('.m', h); if (m.textContent !== s) m.textContent = s; });
    $$('.hwms-hwa', box).forEach(sec => {
      const z = S.zones[sec.dataset.hz]; if (!z) return; const ps = piecesOf(z.id), sum = sumOf(z.id), g = goalOf(page, z);
      const s = `${fmt(sum)} / ${fmt(g)}자(공백 포함) · 조각글 ${ps.length}${z.goal ? ' · 이 화 목표' : ''}`, n = $('.meta .n', sec); if (n.textContent !== s) n.textContent = s;
      paintBar($('.meta .hw-bar', sec), sum, g); sec.classList.toggle('cur', sec.dataset.hz === cz);
    });
    $$('.hwms-div', box).forEach(d => {
      const w = S.items[d.dataset.wb]; if (!w) return;
      const s = stOf(w), ch = $('.st-chip', d); if (ch.dataset.s !== s) { ch.dataset.s = s; ch.className = 'st-chip ' + s; ch.textContent = ST[s]; }
      const nm = nameOf(w), b = $('.nm', d); if (b.textContent !== nm) b.textContent = nm;
      const c = fmt(countOf(w)) + '자', ce = $('.c', d); if (ce.textContent !== c) ce.textContent = c;
      d.classList.toggle('sel', sel === w.id);
    });
    $$('.hwms-pc[data-wb]', box).forEach(e => {
      const w = S.items[e.dataset.wb]; if (!w) return; e.classList.toggle('sel', sel === w.id);
      if (e._seen) Docs.paintText(e, w);
      else { const h = $('.wbw-ed', e); if (h && !h._ed && h.textContent !== (w.body || '')) h.textContent = w.body || ''; }   // 아직 안 보인 것은 글만
    });
    $$('.hwms-end .t', box).forEach(t0 => { const t = S.tabs[t0.closest('.hwms-paper').dataset.tsec]; if (!t) return; const zs = M.zonesOf(t.id); const s = `${t.name} 끝 · 화 ${zs.length} · ${fmt(zs.reduce((n, z) => n + sumOf(z.id), 0))}자`; if (t0.textContent !== s) t0.textContent = s; });
  }
  const paintMsSel = box => { const sel = Canvas.V.sel; $$('.hwms-div, .hwms-pc', box).forEach(e => e.classList.toggle('sel', e.dataset.wb === sel)); };
  const paintMsChips = box => { const cz = curMs(box); $$('.hwms-chip', box).forEach(c => c.classList.toggle('on', c.dataset.hz === cz)); $$('.hwms-hwa', box).forEach(s => s.classList.toggle('cur', s.dataset.hz === cz)); const on = $('.hwms-chip.on', box), row = $('.hwms-chips', box); if (on && row && row.scrollWidth > row.clientWidth) { const l = on.offsetLeft - row.offsetLeft; if (l < row.scrollLeft || l + on.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollLeft = Math.max(0, l - 40); } };
  // 머리 · 탭 줄 · 원고 막대 아래로 보이게(top = 맨 위로)
  function revealMs(e, top) {
    const cv = $('#st-canvas'), bar = $('#st-inner .hwms-bar'); if (!e || !cv) return;
    const lim = (bar ? bar.getBoundingClientRect().bottom : cv.getBoundingClientRect().top) + 14, r = e.getBoundingClientRect(), bot = cv.getBoundingClientRect().bottom - 24;
    if (top || r.top < lim || r.top > bot - 80) cv.scrollTop += r.top - lim;
  }
  function revealTop(e) { const cv = $('#st-canvas'); if (!e || !cv) return; const r = e.getBoundingClientRect(), q = cv.getBoundingClientRect(); const head = $('#st-inner .wbnav.wbn-a:not([hidden])') || $('#st-inner .carhead'); const lim = (head ? head.getBoundingClientRect().bottom : q.top) + 8; if (r.top < lim || r.top > q.bottom - 120) cv.scrollTop += r.top - lim; }
  function jumpTo(box, zid) {
    const s = $(`.hwms-hwa[data-hz="${CSS.escape(zid)}"]`, box), cv = $('#st-canvas'); if (!s || !cv) return;
    const sh = s.closest('.hwms-paper'), first = $('.hwms-hwa', sh) === s;
    if (first && $('.hwms-sheets > *', box) === sh) { cv.scrollTop = 0; paintMsChips(box); return; }   // 맨 앞 화는 맨 위부터
    revealMs(first ? sh : s, true); paintMsChips(box);
  }
  // 이 화만 — 켜면 지금 화(굴려 보던 화) 한 장 · 끄면 그 화 자리로
  function setOne(on, zid) {
    on = !!on; const box = $('#st-inner .hwms'), z0 = zid || (box ? curMs(box) : null), z = z0 && S.zones[z0];
    if (z) { UI.zone[z.tab] = z.id; UI.tab = z.tab; if (Canvas.view() === 'stream') Canvas.V.streamTab = z.tab; }
    UI.msOne = on; saveUI(); sigMs = ''; jumpZ = on ? null : (z ? z.id : null);
    App.render(); if (on) { const cv = $('#st-canvas'); if (cv) cv.scrollTop = 0; }
  }
  // 칩 · 앞 화 · 다음 화 — 이 화만이면 그 화 한 장으로, 전부면 그 화 자리로 굴러감
  function goZone(zid) {
    const z = S.zones[zid]; if (!z) return; const box = $('#st-inner .hwms');
    if (UI.msOne) { UI.zone[z.tab] = zid; UI.tab = z.tab; if (Canvas.view() === 'stream') Canvas.V.streamTab = z.tab; saveUI(); App.render(); const cv = $('#st-canvas'); if (cv) cv.scrollTop = 0; return; }
    Canvas.setZone(zid); if (box) jumpTo(box, zid);
  }
  function wireMs(box) {
    box.addEventListener('click', ev => {
      const t = ev.target;
      const one = t.closest('.hwms-one button'); if (one) { setOne(one.dataset.one === '1'); return; }
      if (t.closest('.hwms-copy')) { const z = curMs(box); copyMs(z ? [z] : []); return; }
      if (t.closest('.hwms-cpm')) { const r = t.closest('.hwms-cpm').getBoundingClientRect(); copyMenu(r.left - 150, r.bottom + 4); return; }
      const ch = t.closest('.hwms-chip'); if (ch) { goZone(ch.dataset.hz); return; }
      const cl = t.closest('.hwms-cl'); if (cl) { const zs = M.zonesOf(cl.dataset.tab); if (zs[0]) goZone(zs[0].id); return; }
      const go = t.closest('[data-go]'); if (go) { goZone(go.dataset.go); return; }
      const hn = t.closest('[data-hwon]'); if (hn) { setHwa(hn.dataset.hwon, true); return; }
      const ah = t.closest('.hwms-addh'); if (ah) { addHwa(ah.dataset.tab); return; }
      const add = t.closest('.hwms-add'); if (add) { addPiece(add.dataset.hz); return; }
      const dv = t.closest('.hwms-div'), st = t.closest('[data-st]');
      if (st && dv) { const r = st.getBoundingClientRect(); stMenu(dv.dataset.wb, r.left, r.bottom + 4); return; }
      const mo = t.closest('.hwms-more'); if (mo && dv) { const r = mo.getBoundingClientRect(); pieceMenu(dv.dataset.wb, r.left - 170, r.bottom + 4); return; }
      if (dv) { Canvas.select(dv.dataset.wb, false); paintMsSel(box); return; }
      const h = t.closest('.hwms-h'); if (h) { Canvas.setZone(h.closest('.hwms-hwa').dataset.hz); paintMsChips(box); return; }
      const hd = t.closest('.hwms-ch'); if (hd && Canvas.view() === 'stream') Canvas.adoptTab(hd.dataset.tab);
    });
    box.addEventListener('dblclick', ev => {
      const t = ev.target;
      const h = t.closest('.hwms-h'); if (h) { Canvas.renameZone(h.closest('.hwms-hwa').dataset.hz); return; }
      const nm = t.closest('.hwms-div .nm'); if (nm) { Canvas.renameWidget(nm.closest('.hwms-div').dataset.wb); return; }
      const hd = t.closest('.hwms-ch'); if (hd) Canvas.renameTab(hd.dataset.tab);
    });
    const ctx = (ev, x, y) => {
      const t = ev.target; if (!t || !t.closest) return false;
      const h = t.closest('.hwms-h'); if (h) { colMenu(h.closest('.hwms-hwa').dataset.hz, x, y); return true; }
      const dv = t.closest('.hwms-div'); if (dv) { Canvas.select(dv.dataset.wb, false); paintMsSel(box); pieceMenu(dv.dataset.wb, x, y); return true; }
      const hd = t.closest('.hwms-ch'); if (hd) { Canvas.tabMenu(hd.dataset.tab, x, y); return true; }
      const ch = t.closest('.hwms-chip'); if (ch) { copyMs([ch.dataset.hz]); return true; }
      const pc = t.closest('.hwms-pc'); if (pc && (typeof Docs === 'undefined' || Docs.textLive !== pc.dataset.wb)) { Canvas.select(pc.dataset.wb, false); paintMsSel(box); pieceMenu(pc.dataset.wb, x, y); return true; }   // 고치는 중이면 브라우저 메뉴(맞춤법 등) 그대로
      return false;
    };
    box.addEventListener('contextmenu', ev => { if (ctx(ev, ev.clientX, ev.clientY)) ev.preventDefault(); });
    U.longPress(box, ev => { ctx(ev, ev.clientX, ev.clientY); });
    box.addEventListener('focusin', ev => { const d = ev.target.closest && ev.target.closest('.hwms-div'); if (d && Canvas.V.sel !== d.dataset.wb) { Canvas.select(d.dataset.wb, false); paintMsSel(box); } });
    box.addEventListener('keydown', ev => {
      const t = ev.target; if (!t || !t.classList) return;
      if (t.classList.contains('hwms-div')) {
        if (ev.key === 'Enter') { ev.preventDefault(); editMs(t.dataset.wb); }
        else if (ev.altKey && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) { ev.preventDefault(); nudge(t.dataset.wb, ev.key === 'ArrowUp' ? -1 : 1); }
        return;
      }
      if (t.classList.contains('hwms-h') && ev.key === 'Enter') { ev.preventDefault(); Canvas.setZone(t.closest('.hwms-hwa').dataset.hz); paintMsChips(box); return; }
      // 조각글 끝에서 ↓ · 처음에서 ↑ — 다음 · 앞 조각글로 이어 씀
      if (ev.defaultPrevented || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey || (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp')) return;   // 한글 조합 중에는 그대로
      const pc = t.closest && t.closest('.hwms-pc'); if (!pc || typeof Docs === 'undefined' || Docs.textLive !== pc.dataset.wb) return;
      const down = ev.key === 'ArrowDown'; if (!atEdge(pc, down)) return;
      const list = $$('.hwms-pc[data-wb]', box), nx = list[list.indexOf(pc) + (down ? 1 : -1)]; if (!nx) return;
      ev.preventDefault(); hop(nx, down);
    });
  }
  // 커서가 그 조각글의 마지막 줄(↓) · 첫 줄(↑)에 있나
  function atEdge(pc, down) {
    const s = getSelection(); if (!s || !s.rangeCount || !s.isCollapsed) return false;
    const bts = $$('.bt', pc); if (!bts.length) return false;
    const b = down ? bts[bts.length - 1] : bts[0]; if (!b.contains(s.anchorNode)) return false;
    const r = s.getRangeAt(0), cr = r.getClientRects()[0], br = b.getBoundingClientRect();
    const lh = parseFloat(getComputedStyle(b).lineHeight) || 24;
    if (cr && cr.height) return down ? cr.bottom > br.bottom - lh * 0.75 : cr.top < br.top + lh * 0.75;
    const t = document.createRange(); t.selectNodeContents(b); if (down) t.setStart(r.endContainer, r.endOffset); else t.setEnd(r.startContainer, r.startOffset);
    return !t.toString().length;   // 빈 줄 — 앞 · 뒤 글이 없으면 끝
  }
  function hop(nx, down) {
    const id = nx.dataset.wb; revealMs(nx);
    if (!down) { Docs.startText(id); return; }   // 앞 조각글 — 끝에
    const f = $('.bt', nx) || $('.wbw-b', nx), r = f.getBoundingClientRect();
    Docs.startText(id, r.left + 1, r.top + Math.min(10, r.height / 2));   // 다음 조각글 — 첫 줄 처음에
  }
  // 원고의 조각글 메뉴(조각글 줄 우클릭 · ⋯ · 글 우클릭)
  async function pieceMenu(id, x, y) {
    const w = S.items[id]; if (!w) return; const z = S.zones[w.zone]; if (!z) return;
    const list = cardsOf(w.zone), i = list.findIndex(c => c.id === id), kids = hwaKids(z);
    const items = [{ header: short(nameOf(w), 26) }, { id: 'write', label: '여기서 쓰기', icon: 'edit', hint: '글을 누르기' }, stItem(w), 'sep', { id: 'hwup', label: '위로', icon: 'up', dim: i <= 0, hint: 'Alt+↑' }, { id: 'hwdown', label: '아래로', icon: 'down', dim: i >= list.length - 1, hint: 'Alt+↓' }];
    if (kids.length) items.push({ id: 'hwto', label: '다른 화로', icon: 'move', kids });
    items.push('sep', { id: 'ccut', label: '잘라내기', svg: 'scissors', hint: 'Ctrl+X' }, { id: 'ccopy', label: '복사', icon: 'copy', hint: 'Ctrl+C' }, { id: 'rename', label: '이름 바꾸기', icon: 'edit', hint: '두 번 누르기' }, { id: 'hw', label: '화 보드에서 보기', icon: 'book' }, 'sep', { id: 'del', label: '지우기', icon: 'trash', danger: true, hint: 'Delete' });
    const r = await U.menu(items, x, y); if (!r) return;
    if (onMenu(id, r)) return;
    if (r === 'write') editMs(id);
    else if (r === 'ccut') Clip.take('cut', 'w', id);
    else if (r === 'ccopy') Clip.take('copy', 'w', id);
    else if (r === 'rename') Canvas.renameWidget(id);
    else if (r === 'hw') { Canvas.setZone(w.zone); await setView('hwa'); requestAnimationFrame(() => { Canvas.select(id, false); const c = elOf(id); if (c) { c.classList.remove('vb-flash'); void c.offsetWidth; c.classList.add('vb-flash'); } }); }
    else if (r === 'del') Canvas.removeWidget(id);
  }
  // 굴리는 동안 지금 화(원고 막대 바로 아래에 닿은 화) — 칩 · 지금 화(＋ 위젯 · 상자 ‘전부 n화에’도 그 화로)
  let spy = 0;
  function onScroll() {
    spy = 0; const box = $('#st-inner .hwms'), cv = $('#st-canvas'); if (!box || !cv || UI.msOne) return;
    const bar = $('.hwms-bar', box), lim = (bar ? bar.getBoundingClientRect().bottom : cv.getBoundingClientRect().top) + 40;
    let cur = null;
    for (const s of $$('.hwms-hwa', box)) { const sh = s.parentElement, first = $('.hwms-hwa', sh) === s; if ((first ? sh : s).getBoundingClientRect().top <= lim) cur = s.dataset.hz; else break; }   // 챕터의 첫 화는 종이 맨 위부터(탭 줄 따라가기 · canvas.js topTab과 같은 셈)
    if (!cur) { const f = $('.hwms-hwa', box); cur = f ? f.dataset.hz : null; }
    const cz = Canvas.curZone(); if (cur && (!cz || cz.id !== cur)) Canvas.setZone(cur);
    const on = $('.hwms-chip.on', box); if (!on || on.dataset.hz !== cur) paintMsChips(box);
  }
  async function copyMenu(x, y) {
    const page = Canvas.curPage(); if (!page) return; const box = $('#st-inner .hwms'), cz = box ? curMs(box) : null;
    const t = (cz && S.zones[cz] && S.tabs[S.zones[cz].tab]) || Canvas.curTab(page); if (!t || !isHwa(t)) return;
    const N = numMap(page), zs = M.zonesOf(t.id), on = hwaTabs(page), sumZ = ids => ids.reduce((n, id) => n + sumOf(id), 0);
    const items = [{ header: '원고 복사' }, ...zs.map(z => ({ id: 'z:' + z.id, label: `${N.get(z.id)}화${subOf(z) ? ' · ' + short(subOf(z), 14) : ''}`, hint: `${fmt(sumOf(z.id))}자`, on: cz === z.id })), 'sep', { id: 'tab', label: `‘${short(t.name, 12)}’ 전부`, hint: `${fmt(sumZ(zs.map(z => z.id)))}자` }];
    const allIds = on.reduce((a, x) => a.concat(M.zonesOf(x.id).map(z => z.id)), []);
    if (on.length > 1) items.push({ id: 'all', label: `‘${short(page.name, 12)}’ 전부 — 챕터 ${on.length}`, hint: `${fmt(sumZ(allIds))}자` });
    const r = await U.menu(items, x, y); if (!r) return;
    if (r === 'tab') copyMs(zs.map(z => z.id), true);
    else if (r === 'all') copyMs(allIds, true, true);
    else if (r.startsWith('z:')) copyMs([r.slice(2)]);
  }
  // 원고 글 — 화마다 조각글을 빈 줄 하나로 잇고(화 제목은 여럿일 때만 · 챕터 전부면 챕터 이름 줄도) · 클립보드에(못 쓰면 창)
  function msText(zids, heads, chap) {
    let last = null;
    return zids.map(zid => {
      const z = S.zones[zid]; if (!z) return ''; const ps = piecesOf(zid).map(w => String(w.body || '').replace(/\r\n?/g, '\n').trim()).filter(Boolean);
      let s = ''; if (chap && z.tab !== last) { const t = S.tabs[z.tab]; s += `${t ? t.name : ''}\n\n`; last = z.tab; }
      return s + (heads ? `${hwaName(zid)}\n\n` : '') + ps.join('\n\n');
    }).join('\n\n\n');
  }
  async function copyMs(zids, heads, chap) {
    zids = (zids || []).filter(z => S.zones[z]); if (!zids.length) { U.toast('복사할 화가 없어요', 2400); return; }
    const t = msText(zids, heads || zids.length > 1, chap), n = countText(t.replace(/\n/g, ''));
    if (!t.trim()) { U.toast('이 화에는 아직 글이 없어요', 2400); return; }
    const z0 = S.zones[zids[0]], t0 = z0 && S.tabs[z0.tab], pg = t0 && S.pages[t0.page];
    const what = chap ? `${pg ? pg.name : ''} 전부(챕터 ${new Set(zids.map(z => S.zones[z].tab)).size} · 화 ${zids.length})` : zids.length > 1 ? `${t0 ? t0.name : ''} 전부(화 ${zids.length})` : hwaName(zids[0]);
    try { await navigator.clipboard.writeText(t); U.toast(`원고를 복사했어요 — ${what} · ${fmt(n)}자`, 3600); }
    catch (e) { U.dialog({ title: `원고 — ${what}`, text: '이 브라우저는 바로 복사를 막았어요. 아래 글을 골라 복사하세요(Ctrl+A → Ctrl+C).', fields: [{ id: 't', label: '원고', type: 'textarea', rows: 12, value: t }], ok: '닫기' }); }
  }
  document.addEventListener('scroll', ev => { if (ev.target && ev.target.id === 'st-canvas' && !spy && $('#st-inner .hwms')) spy = requestAnimationFrame(onScroll); }, { capture: true, passive: true });

  return { zName, GOAL, ST, SVN, isSeed, isPiece, isHwa, countOf, countText, counter, stOf, textName, nameOf, dress, stMenu, setSt, stItem, onMenu,
    seedDest, pickSeedDest, inspire, inspireMenu, addSeedText, goTo, edit, open,
    render, onPlace, setHwa, tabItem, onTabMenu, elOf, shown, addPiece, addHwa, cardsOf, piecesOf, sumOf, goalOf, place, nudge, moveTo,
    pageView, viewOf, curView, viewName, pieceZone, setView, paintView, cstat, newTabExtra, numMap, hwaNo, hwaName, writeIn, editMs, setOne, goZone,
    openMs, closeMs, copyMs, msText, get ms() { const p = Canvas.curPage(), t = p && Canvas.curTab(p); return t && viewOf(t) === 'ms' ? { tab: t.id, zone: (Canvas.curZone() || {}).id || null } : null; } };
})();
