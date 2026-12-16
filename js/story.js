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
    if (ms) { ms = null; }
    Canvas.goTo(id);
  }
  // 고치기 — 판에 있으면 그 자리에서, 화 보드면 창으로 크게
  function edit(id) {
    const w = S.items[id]; if (!w) return;
    if (w.kind === 'text') { if (Canvas.elOf(id) && !$(`#st-inner .hw-card[data-wb="${CSS.escape(id)}"]`)) { Canvas.select(id, false); Docs.startText(id); } else Docs.open(id); return; }
    open(id);
  }

  /* ---------- 화 보드 ---------- */
  const isHwa = t => !!t && !!t.hwa && M.pageSpace(S.pages[t.page]) === 'story';
  const tabOfZone = zid => { const z = S.zones[zid]; return z ? S.tabs[z.tab] : null; };
  const ordKey = w => (w.ho != null ? w.ho : 1e15 + (w.createdAt || 0));
  const cardsOf = zid => M.itemsOf(zid).filter(w => !w.hidden).sort((a, b) => ordKey(a) - ordKey(b) || (a.createdAt || 0) - (b.createdAt || 0));
  const piecesOf = zid => cardsOf(zid).filter(isPiece);
  const sumOf = zid => piecesOf(zid).reduce((n, w) => n + countOf(w), 0);
  const goalOf = (page, z) => Math.max(1, Math.round(Number((z && z.goal) || (page && page.goal) || GOAL)));
  const autoName = n => /^\s*(\d+\s*화|기본)\s*$/.test(String(n || ''));
  const subOf = z => (autoName(z.name) ? '' : z.name || '');
  // 놓을 때(붙여넣기 · 상자 · 옮기기 · 새로) — 화 보드의 화면 맨 끝 차례로
  function onPlace(doc, zid) {
    const t = tabOfZone(zid); if (!doc) return doc;
    if (!isHwa(t)) return doc;
    const last = cardsOf(zid).filter(w => w.ho != null && w.id !== doc.id).reduce((m, w) => Math.max(m, w.ho), 0);
    const loose = cardsOf(zid).some(w => w.ho == null && w.id !== doc.id);
    if (loose) delete doc.ho; else doc.ho = last + 1024;   // 차례 없는 카드가 있으면 그 뒤(만든 때 순)
    return doc;
  }
  function setHwa(tabId, on) {
    const t = S.tabs[tabId]; if (!t) return;
    tx(on ? `‘${t.name}’ 탭을 화 보드로` : `‘${t.name}’ 탭을 작업대로`, put => put('tabs', tabId, Object.assign({}, S.tabs[tabId], { hwa: on ? 1 : null })), { quiet: true });
    if (!on && ms && ms.tab === tabId) ms = null;
    U.toast(on ? `화 보드 — 구역 하나가 한 화예요(1화 · 2화…). 조각글을 끌어 차례를 짜요` : '작업대로 — 판의 자리 그대로', 3600, { label: '되돌리기', fn: undo });
  }
  const tabItem = t => (M.pageSpace(S.pages[t.page]) === 'story' ? { id: t.hwa ? 'hwoff' : 'hwon', label: t.hwa ? '작업대로 보기' : '화 보드로', svg: t.hwa ? 'tools' : 'book', hint: t.hwa ? '' : '구역 = 화' } : null);
  function onTabMenu(tabId, r) { if (r === 'hwon') { setHwa(tabId, true); return true; } if (r === 'hwoff') { setHwa(tabId, false); return true; } return false; }

  let ms = null;      // 원고 보기 { tab, zone } — 이 화면만
  let drag = null;    // 끄는 중
  let sigHw = '';
  // canvas.js render — 탭 보기에서 그 탭이 화 보드면 여기서 그리고 true(띠는 안 그림)
  function render(cb, page, tab, nav, mode) {
    const on = mode === 'tab' && isHwa(tab);
    if (!on) { $$(':scope > .hw, :scope > .hwms', cb).forEach(x => x.remove()); sigHw = ''; if (ms && (!tab || ms.tab !== tab.id || mode !== 'tab')) ms = null; return false; }
    if (ms && ms.tab === tab.id) { $$(':scope > .hw', cb).forEach(x => x.remove()); renderMs(cb, page, tab, nav); return true; }
    $$(':scope > .hwms', cb).forEach(x => x.remove());
    if (drag) return true;   // 끄는 동안은 그대로
    let box = $(':scope > .hw', cb);
    if (!box) { box = el('<div class="hw" role="region" aria-label="화 보드"></div>'); wireBoard(box); }
    if (nav.nextElementSibling !== box) nav.after(box);
    const zones = M.zonesOf(tab.id), goal = goalOf(page);
    const sig = JSON.stringify([tab.id, page.goal || 0, zones.map(z => [z.id, z.name, z.goal || 0, cardsOf(z.id).map(w => [w.id, w.kind, w.name, w.title, w.body ? w.body.length : 0, w.body ? w.body.slice(0, 90) : '', w.pst || '', w.seed || 0, w.t, w.memo ? w.memo.slice(0, 60) : '', w.vid, w.url, w.bare || 0])])]);   // 고른 것 · 지금 화 · 잘라 둔 것은 다시 그리지 않고 칠함(paintSel · Clip.mark)
    if (sig === sigHw && box.isConnected && box.childElementCount) { paintSel(box); return true; }
    sigHw = sig;
    const cols = $('.hw-cols', box), sl = cols ? cols.scrollLeft : 0;
    const nP = zones.reduce((n, z) => n + piecesOf(z.id).length, 0), tot = zones.reduce((n, z) => n + sumOf(z.id), 0);
    box.innerHTML = `<div class="hw-h"><span class="hw-k">${sv('book')}화 보드</span><span class="hw-sum">화 ${zones.length} · 조각글 ${nP} · 합계 <b>${fmt(tot)}</b>자</span><button type="button" class="hw-goal" title="목표 바꾸기 — 이 작품의 화마다(화 머리 메뉴에서 그 화만 따로)">목표 선 — 화마다 <b>${fmt(goal)}자</b> (공백 포함)${ic('edit')}</button></div>
      <div class="hw-cols" role="list">${zones.map((z, i) => colHtml(page, z, i + 1)).join('')}<button type="button" class="hw-addcol" title="화 더하기 — 구역이 하나 더 생겨요">${ic('plus')}<span>${zones.length + 1}화 더하기</span></button></div>`;
    const c2 = $('.hw-cols', box); if (c2) c2.scrollLeft = sl;
    paintSel(box);
    return true;
  }
  function barHtml(sum, goal) {
    const k = sum / goal, w = Math.min(k, 1.25) / 1.25 * 100, cut = k > 1 ? (1 / k) * 100 : 100;
    const cls = k > 1.1 ? 'over' : k >= 0.9 ? 'near' : '';
    return { cls, html: `<div class="hw-bar" title="목표 선 ${fmt(goal)}자 — 지금 ${Math.round(k * 100)}%"><i class="${cls}" style="width:${w.toFixed(1)}%;--cut:${cut.toFixed(1)}%"></i><em></em></div>` };
  }
  function colHtml(page, z, n) {
    const sum = sumOf(z.id), goal = goalOf(page, z), b = barHtml(sum, goal), sub = subOf(z);
    const cards = cardsOf(z.id).map(cardHtml).join('');
    return `<section class="hw-col" data-hz="${esc(z.id)}" role="listitem" aria-label="${n}화${sub ? ' · ' + esc(sub) : ''}">
      <div class="hw-ch" title="화 머리 — 누르면 이 화 · 두 번 누르면 부제 · 우클릭 메뉴"><div class="t"><b>${n}화</b>${sub ? `<span>${esc(sub)}</span>` : ''}<button type="button" class="hw-ms" title="${n}화부터 원고처럼 이어 읽기">${sv('book')}원고</button></div>
        <div class="n ${b.cls}"><b>${fmt(sum)}</b> / ${fmt(goal)}자${z.goal ? ' <small>이 화만</small>' : ''}</div>${b.html}</div>
      <div class="hw-list">${cards}</div>
      <button type="button" class="hw-add" title="이 화에 조각글 — 창으로 크게 써요">${ic('plus')}<span>조각글</span></button></section>`;
  }
  function cardHtml(w) {
    const id = esc(w.id), cut = '';
    if (isPiece(w)) {
      const s = stOf(w), pv = oneLine(w.body).slice(0, 90);
      return `<div class="hw-card k-piece${cut}" data-wb="${id}" tabindex="0" role="button" title="끌어서 차례 · 다른 화로 · 두 번 누르면 크게 쓰기 · 우클릭 메뉴"><div class="h"><button type="button" class="st-chip ${s}" data-st title="상태 — 누르면 고르기">${ST[s]}</button><b>${esc(nameOf(w))}</b><span class="c">${fmt(countOf(w))}자</span></div><p>${pv ? esc(pv) : '<i>비어 있어요 — 두 번 눌러 쓰기</i>'}</p></div>`;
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
  const shown = zid => !!$(`#st-inner .hw-col[data-hz="${CSS.escape(zid)}"]`);
  const pageOfTab = tab => (tab ? S.pages[tab.page] : null);
  // 판의 손길 — 한 번만 엮음(안은 다시 그려도 위임으로)
  function wireBoard(box) {
    box.addEventListener('click', ev => {
      const t = ev.target;
      if (t.closest('.hw-goal')) { goalDialog(Canvas.curPage()); return; }
      if (t.closest('.hw-addcol')) { addHwa(); return; }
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
      const ch = ev.target.closest('.hw-ch'); if (ch && !ev.target.closest('button')) { const zid = ch.closest('.hw-col').dataset.hz; Canvas.renameZone(zid); }
    });
    box.addEventListener('keydown', ev => {
      const card = ev.target.closest && ev.target.closest('.hw-card'); if (!card) return;
      if (ev.key === 'Enter') { ev.preventDefault(); open(card.dataset.wb); }
      else if (ev.altKey && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) { ev.preventDefault(); nudge(card.dataset.wb, ev.key === 'ArrowUp' ? -1 : 1); }
    });
    box.addEventListener('focusin', ev => { const card = ev.target.closest && ev.target.closest('.hw-card'); if (card && Canvas.V.sel !== card.dataset.wb) { Canvas.select(card.dataset.wb, false); paintSel(box); } });
    box.addEventListener('contextmenu', ev => {
      const card = ev.target.closest('.hw-card'), ch = ev.target.closest('.hw-ch');
      if (card) { ev.preventDefault(); Canvas.select(card.dataset.wb, false); paintSel(box); cardMenu(card.dataset.wb, ev.clientX, ev.clientY); }
      else if (ch) { ev.preventDefault(); colMenu(ch.closest('.hw-col').dataset.hz, ev.clientX, ev.clientY); }
    });
    U.longPress(box, ev => {
      const card = ev.target.closest && ev.target.closest('.hw-card'), ch = ev.target.closest && ev.target.closest('.hw-ch');
      if (card) cardMenu(card.dataset.wb, ev.clientX, ev.clientY); else if (ch) colMenu(ch.closest('.hw-col').dataset.hz, ev.clientX, ev.clientY);
    });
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
    drag = { id, g, dx: sx - r.left, dy: sy - r.top, from: w.zone, to: null, at: -1, line: null };
    document.body.classList.add('vb-dragging');
    dragMove(box, mv);
  }
  function dragMove(box, mv) {
    if (!drag) return;
    drag.g.style.left = (mv.clientX - drag.dx) + 'px'; drag.g.style.top = (mv.clientY - drag.dy) + 'px';
    const col = document.elementsFromPoint(mv.clientX, mv.clientY).map(x => x.closest && x.closest('.hw-col')).find(c => c && box.contains(c));
    $$('.hw-col.drop', box).forEach(c => { if (c !== col) c.classList.remove('drop'); });
    if (!col) { drag.to = null; if (drag.line) { drag.line.remove(); drag.line = null; } edgeScroll(box, mv); return; }
    col.classList.add('drop');
    const list = $('.hw-list', col), cards = $$('.hw-card', list).filter(c => c.dataset.wb !== drag.id);
    let at = cards.length; for (let i = 0; i < cards.length; i++) { const r = cards[i].getBoundingClientRect(); if (mv.clientY < r.top + r.height / 2) { at = i; break; } }
    drag.to = col.dataset.hz; drag.at = at;
    if (!drag.line) drag.line = el('<div class="hw-ins" aria-hidden="true"></div>');
    const before = cards[at] || null; if (before) list.insertBefore(drag.line, before); else list.appendChild(drag.line);
    edgeScroll(box, mv);
  }
  function edgeScroll(box, mv) {   // 칸 끝 가까이면 옆으로 굴림
    const cols = $('.hw-cols', box); if (!cols) return; const r = cols.getBoundingClientRect();
    if (mv.clientX > r.right - 40) cols.scrollLeft += 18; else if (mv.clientX < r.left + 40) cols.scrollLeft -= 18;
  }
  function dragEnd(box) {
    const d = drag; if (!d) return; drag = null;
    d.g.remove(); if (d.line) d.line.remove(); document.body.classList.remove('vb-dragging');
    $$('.hw-col.drop', box).forEach(c => c.classList.remove('drop')); $$('.hw-src', box).forEach(c => c.classList.remove('hw-src'));
    if (!d.to || !S.zones[d.to]) { sigHw = ''; Canvas.render(); return; }
    place(d.id, d.to, d.at);
  }
  // 그 화의 at 자리로(같은 화 안이면 차례만) — 되돌리기 한 번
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
    requestAnimationFrame(() => { Canvas.select(id, false); const c = elOf(id); if (c) { c.classList.remove('vb-flash'); void c.offsetWidth; c.classList.add('vb-flash'); } });
  }
  const hwaName = zid => { const z = S.zones[zid]; if (!z) return ''; const i = M.zonesOf(z.tab).findIndex(x => x.id === zid); const sub = subOf(z); return `${i + 1}화${sub ? ' · ' + sub : ''}`; };
  // 구역을 사람에게 보일 이름 — 화 보드 탭이면 ‘n화 · 부제’(구역 이름 ‘기본’이 ‘1화’로 보이니 알림도 그렇게)
  const zName = zid => { const z = S.zones[zid]; if (!z) return ''; const t = S.tabs[z.tab]; return t && isHwa(t) ? hwaName(zid) : z.name; };
  function nudge(id, d) {
    const w = S.items[id]; if (!w) return; const list = cardsOf(w.zone); const i = list.findIndex(x => x.id === id); if (i < 0) return;
    const j = i + d; if (j < 0 || j >= list.length) return;
    place(id, w.zone, j);
  }
  function moveTo(id, zid) { const w = S.items[id]; if (!w || !S.zones[zid] || w.zone === zid) return; place(id, zid, cardsOf(zid).length); }
  async function cardMenu(id, x, y) {
    const w = S.items[id]; if (!w) return; const z = S.zones[w.zone]; if (!z) return;
    const list = cardsOf(w.zone), i = list.findIndex(c => c.id === id), others = M.zonesOf(z.tab).filter(q => q.id !== z.id);
    const items = [{ header: short(nameOf(w), 26) }];
    if (w.kind === 'text') items.push({ id: 'open', label: isSeed(w) ? '고치기' : '창으로 크게 쓰기', icon: 'full', hint: '두 번 누르기' });
    else items.push({ id: 'open', label: w.kind === 'video' ? (isSeed(w) ? `${tFmt(w.t)}부터 보기` : '보기') : '열기', icon: 'full' });
    if (isPiece(w)) items.push(stItem(w));
    items.push('sep', { id: 'hwup', label: '위로', icon: 'up', dim: i <= 0, hint: 'Alt+↑' }, { id: 'hwdown', label: '아래로', icon: 'down', dim: i >= list.length - 1, hint: 'Alt+↓' });
    if (others.length) items.push({ id: 'hwto', label: '다른 화로', icon: 'move', kids: others.map(q => ({ id: 'hwto:' + q.id, label: hwaName(q.id) })) });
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
  // 카드 열기 — 조각글 · 글 = 창으로 크게 · 영상 = 그 장면부터 · 그 밖은 제 길
  function open(id) {
    const w = S.items[id]; if (!w) return;
    if (w.kind === 'text') { Docs.open(id); return; }
    if (w.kind === 'video') { const c = elOf(id), r = c ? c.getBoundingClientRect() : { left: innerWidth / 2, bottom: innerHeight / 2 }; if (typeof Watch !== 'undefined') Watch.ask(id, r.left + 20, r.bottom - 10, isSeed(w) && w.t != null ? w.t : null); return; }
    if (w.kind === 'doc') { Docs.open(id); return; }
    if (w.kind === 'image') { Scrap.view(id); return; }
    if (w.kind === 'tarae') { Tarae.open(id); return; }
    if ((w.kind === 'link' || w.kind === 'file') && w.url) window.open(w.url, '_blank', 'noopener');
  }
  async function colMenu(zid, x, y) {
    const z = S.zones[zid]; if (!z) return; const page = pageOfTab(S.tabs[z.tab]);
    const cp = typeof Clip !== 'undefined' ? Clip.menuRow('이 화에 붙여넣기') : null;
    const empty = M.zoneEmpty(zid), zs = M.zonesOf(z.tab), i = zs.findIndex(q => q.id === zid);
    const r = await U.menu([{ header: hwaName(zid) }, ...(cp ? [cp, 'sep'] : []), { id: 'ms', label: '원고로 이어 읽기', svg: 'book' }, { id: 'add', label: '조각글 쓰기', icon: 'plus' }, { id: 'rename', label: '부제 바꾸기', icon: 'edit', hint: '두 번 누르기' }, { id: 'goal', label: '이 화 목표', icon: 'edit', hint: z.goal ? `${fmt(z.goal)}자` : `작품 ${fmt(goalOf(page))}자` }, { id: 'left', label: '앞으로', icon: 'back', dim: i <= 0 }, { id: 'right', label: '뒤로', icon: 'chevron', dim: i >= zs.length - 1 }, 'sep', { id: 'del', label: empty ? '이 화 지우기' : '이 화 지우기 — 비어 있을 때만', icon: 'trash', danger: empty, dim: !empty }], x, y);
    if (!r) return;
    if (r === 'cpaste') Clip.pasteHere({ zone: zid });
    else if (r === 'ms') openMs(z.tab, zid);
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
  function addHwa() {
    const t = Canvas.curTab(Canvas.curPage()); if (!t) return; const n = M.zonesOf(t.id).length + 1, zid = U.uid('z');
    tx(`${n}화 더하기`, put => put('zones', zid, { tab: t.id, name: `${n}화`, order: M.nextOrder(M.zonesOf(t.id)), createdAt: Date.now() }), { quiet: true });
    Canvas.setZone(zid);
    requestAnimationFrame(() => { const c = $(`#st-inner .hw-col[data-hz="${CSS.escape(zid)}"]`); if (c) c.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); });
  }
  function addPiece(zid) {
    const z = S.zones[zid]; if (!z) return null; const id = U.uid('w'), p = Canvas.freeSpot(zid, 300, 180);
    const doc = { kind: 'text', zone: zid, x: p.x, y: p.y, w: 300, h: 180, z: M.topZ(zid) + 1, hidden: false, name: '', body: '', createdAt: Date.now(), by: Store.uid || null };
    onPlace(doc, zid);
    tx('조각글 더하기', put => put('items', id, doc), { quiet: true });
    Canvas.setZone(zid);
    requestAnimationFrame(() => { Canvas.select(id, false); Docs.open(id); });
    return id;
  }

  /* ---------- 원고 이어보기 ---------- */
  function openMs(tabId, zid) { const t = S.tabs[tabId]; if (!t) return; ms = { tab: tabId, zone: zid || null, jump: zid || null }; if (UI.tab !== tabId) { UI.tab = tabId; saveUI(); } Canvas.select(null); Canvas.render(); }
  function closeMs() { if (!ms) return; const z = ms.zone; ms = null; sigHw = ''; Canvas.render(); if (z) requestAnimationFrame(() => { const c = $(`#st-inner .hw-col[data-hz="${CSS.escape(z)}"]`); if (c) c.scrollIntoView({ block: 'nearest', inline: 'center' }); }); }
  let sigMs = '';
  function renderMs(cb, page, tab, nav) {
    let box = $(':scope > .hwms', cb);
    if (!box) { box = el('<div class="hwms" role="region" aria-label="원고 이어보기"></div>'); wireMs(box); sigMs = ''; }
    if (nav.nextElementSibling !== box) nav.after(box);
    box.style.setProperty('--hwnav', (nav.hidden ? 0 : nav.offsetHeight) + 'px');   // 막대는 탭 줄 바로 아래에 붙음
    const zones = M.zonesOf(tab.id), goal = goalOf(page);
    const sig = JSON.stringify([tab.id, tab.name, page.goal || 0, ms.zone, zones.map(z => [z.id, z.name, z.goal || 0, piecesOf(z.id).map(w => [w.id, w.name, w.body, w.pst || ''])])]);
    if (sig === sigMs && box.childElementCount) { scrollJump(box); return; }
    sigMs = sig;
    const chips = zones.map((z, i) => `<button type="button" class="hwms-chip${z.id === ms.zone ? ' on' : ''}" data-hz="${esc(z.id)}" title="${i + 1}화로 — 우클릭 = 이 화 원고 복사">${i + 1}화 <small>${fmt(sumOf(z.id))}</small></button>`).join('');
    const body = zones.map((z, i) => {
      const ps = piecesOf(z.id), sum = sumOf(z.id), g = goalOf(page, z), sub = subOf(z);
      const parts = ps.map((w, k) => `${k ? `<div class="hwms-div"><span class="st-chip ${stOf(w)}">${ST[stOf(w)]}</span><b>${esc(nameOf(w))}</b><span>${fmt(countOf(w))}자</span></div>` : ''}<div class="hwms-pc" data-wb="${esc(w.id)}" title="누르면 이 조각글을 창으로 크게 써요 — ${esc(nameOf(w))}">${paras(w.body)}</div>`).join('');
      return `<section class="hwms-hwa" data-hz="${esc(z.id)}"><h2>${i + 1}화${sub ? ` · ${esc(sub)}` : ''}</h2><div class="meta">${fmt(sum)} / ${fmt(g)}자(공백 포함) · 조각글 ${ps.length}</div>${parts || '<p class="hwms-none">이 화에는 아직 조각글이 없어요.</p>'}</section>`;
    }).join('');
    box.innerHTML = `<div class="hwms-bar"><button type="button" class="hwms-back" title="화 보드로 돌아가기(Esc)">${ic('back')}<span>화 보드로</span></button><span class="hwms-tt">${esc(tab.name)} 원고</span><span class="hwms-chips">${chips}</span><button type="button" class="hwms-copy" title="지금 보는 화의 글 전부를 복사해요 — 연재처에 붙여넣기 · 화 칩 우클릭 = 그 화 · ▾ = 탭 전부">${ic('copy')}<span>원고 복사</span></button><button type="button" class="hwms-cpm" title="원고 복사 — 고르기" aria-label="원고 복사 고르기">${ic('down')}</button></div>
      <div class="hwms-paper">${body || '<p class="hwms-none">이 탭에는 아직 화가 없어요.</p>'}<div class="hwms-end">${zones.length ? `${esc(tab.name)} 끝 · 화 ${zones.length} · 합계 ${fmt(zones.reduce((n, z) => n + sumOf(z.id), 0))}자` : ''}</div></div>`;
    void goal;
    scrollJump(box);
  }
  const paras = t => String(t || '').split(/\n/).map(x => x.trim() ? `<p>${esc(x)}</p>` : '').join('') || '<p class="hwms-none">비어 있어요 — 눌러서 쓰기</p>';
  function scrollJump(box) {
    if (!ms || !ms.jump) return; const zid = ms.jump; ms.jump = null;
    requestAnimationFrame(() => {
      const s = $(`.hwms-hwa[data-hz="${CSS.escape(zid)}"]`, box), cv = $('#st-canvas'); if (!s || !cv) return;
      if (s === $('.hwms-hwa', box)) { cv.scrollTop = 0; return; }   // 첫 화는 맨 위부터
      const cb = box.parentElement, hh = parseFloat(getComputedStyle(cb).getPropertyValue('--vb-headh')) || 0, nh = parseFloat(box.style.getPropertyValue('--hwnav')) || 0, bar = $('.hwms-bar', box);
      cv.scrollTop = Math.max(0, s.getBoundingClientRect().top - cv.getBoundingClientRect().top + cv.scrollTop - hh - nh - (bar ? bar.offsetHeight : 0) - 14);
    });
  }
  function wireMs(box) {
    box.addEventListener('click', ev => {
      const t = ev.target;
      if (t.closest('.hwms-back')) { closeMs(); return; }
      if (t.closest('.hwms-copy')) { copyMs(ms && ms.zone ? [ms.zone] : null); return; }
      if (t.closest('.hwms-cpm')) { const r = t.closest('.hwms-cpm').getBoundingClientRect(); copyMenu(r.left - 140, r.bottom + 4); return; }
      const ch = t.closest('.hwms-chip'); if (ch) { ms.zone = ch.dataset.hz; ms.jump = ch.dataset.hz; $$('.hwms-chip', box).forEach(x => x.classList.toggle('on', x === ch)); scrollJump(box); return; }
      const pc = t.closest('.hwms-pc'); if (pc && !(getSelection() && String(getSelection()).length)) { Docs.open(pc.dataset.wb); }
    });
    box.addEventListener('contextmenu', ev => { const ch = ev.target.closest('.hwms-chip'); if (!ch) return; ev.preventDefault(); copyMs([ch.dataset.hz]); });
  }
  // 굴리는 동안 지금 화 칩(가장 위에 보이는 화)
  function onScroll() {
    if (!ms) return; const box = $('#st-inner .hwms'), cv = $('#st-canvas'); if (!box || !cv) return;
    const top = cv.getBoundingClientRect().top + 120; let cur = null;
    $$('.hwms-hwa', box).forEach(s => { if (s.getBoundingClientRect().top <= top) cur = s.dataset.hz; });
    if (!cur) { const f = $('.hwms-hwa', box); cur = f ? f.dataset.hz : null; }
    if (cur && cur !== ms.zone) { ms.zone = cur; $$('.hwms-chip', box).forEach(x => x.classList.toggle('on', x.dataset.hz === cur)); }
  }
  async function copyMenu(x, y) {
    if (!ms) return; const tab = S.tabs[ms.tab]; if (!tab) return;
    const zs = M.zonesOf(tab.id);
    const r = await U.menu([{ header: '원고 복사' }, ...zs.map((z, i) => ({ id: 'z:' + z.id, label: `${i + 1}화${subOf(z) ? ' · ' + short(subOf(z), 14) : ''}`, hint: `${fmt(sumOf(z.id))}자`, on: ms.zone === z.id })), 'sep', { id: 'all', label: `‘${short(tab.name, 12)}’ 전부`, hint: `${fmt(zs.reduce((n, z) => n + sumOf(z.id), 0))}자` }], x, y);
    if (!r) return; if (r === 'all') copyMs(zs.map(z => z.id), true); else if (r.startsWith('z:')) copyMs([r.slice(2)]);
  }
  // 원고 글 — 화마다 조각글을 빈 줄 하나로 잇고(화 제목은 여럿일 때만) · 클립보드에(못 쓰면 창)
  function msText(zids, heads) {
    return zids.map(zid => { const ps = piecesOf(zid).map(w => String(w.body || '').replace(/\r\n?/g, '\n').trim()).filter(Boolean); return (heads ? `${hwaName(zid)}\n\n` : '') + ps.join('\n\n'); }).join('\n\n\n');
  }
  async function copyMs(zids, heads) {
    if (!ms) return; const tab = S.tabs[ms.tab]; if (!tab) return;
    zids = (zids || [M.zonesOf(tab.id)[0] && M.zonesOf(tab.id)[0].id]).filter(z => S.zones[z]); if (!zids.length) { U.toast('복사할 화가 없어요', 2400); return; }
    const t = msText(zids, heads || zids.length > 1), n = countText(t.replace(/\n/g, ''));
    if (!t.trim()) { U.toast('이 화에는 아직 글이 없어요', 2400); return; }
    const what = zids.length > 1 ? `${tab.name} 전부(화 ${zids.length})` : hwaName(zids[0]);
    try { await navigator.clipboard.writeText(t); U.toast(`원고를 복사했어요 — ${what} · ${fmt(n)}자`, 3600); }
    catch (e) { U.dialog({ title: `원고 — ${what}`, text: '이 브라우저는 바로 복사를 막았어요. 아래 글을 골라 복사하세요(Ctrl+A → Ctrl+C).', fields: [{ id: 't', label: '원고', type: 'textarea', rows: 12, value: t }], ok: '닫기' }); }
  }
  document.addEventListener('keydown', ev => { if (ev.key !== 'Escape' || !ms || ev.defaultPrevented || document.querySelector('.backdrop, body > .menu, .vb-doc, .dlg')) return; const t = ev.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''))) return; closeMs(); });
  document.addEventListener('scroll', ev => { if (ms && ev.target && ev.target.id === 'st-canvas') onScroll(); }, { capture: true, passive: true });

  return { zName, GOAL, ST, isSeed, isPiece, isHwa, countOf, countText, counter, stOf, textName, nameOf, dress, stMenu, setSt, stItem, onMenu,
    seedDest, pickSeedDest, inspire, inspireMenu, addSeedText, goTo, edit, open,
    render, onPlace, setHwa, tabItem, onTabMenu, elOf, shown, addPiece, addHwa, cardsOf, piecesOf, sumOf, goalOf, place, nudge, moveTo,
    openMs, closeMs, copyMs, msText, get ms() { return ms ? Object.assign({}, ms) : null; } };
})();
