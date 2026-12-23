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
     v8.2(작가 12/17 12:24 ‘조각글을 원고의 기본 단위로 두지 말고 메모로 · 원고는 원고대로(메인 편집 공간) · [원고]에서 조각글은 옆에 보조로 · 서브에도 위젯’ ·
       13:29 견본 답 ‘가 / 나 둘 다 · 넣으면 어떻게 되는지 · 무드보드 빈 공간 · 얼마든지 · 페이지 · 메모 보드도 페이지 · 여럿 · 곁 범위는 위젯마다 · 써 둔 조각글은 곁에 메모로만 · 본문은 빈 종이부터’):
       원고 본문 = 화(구역)마다 원고 글 위젯(kind 'text' · ms: 1 — 처음 쓸 때 생김 · 작업대에서는 ‘원고 카드’) · 글자 수 · 목표 · 원고 복사는 본문으로 · 상태는 화에(zone.pst).
       조각글 = 메모(크림빛 — 곁 · 작업대 · 화 보드) · ‘원고에 넣기’ · 끌어서 종이에(파란 줄) · 넣은 것은 used { z, at }.
       곁(side.js) · 무드보드(mood.js) · 메모 보드(snip.js) · 화 보드 = 화마다 원고 카드 + 곁 위젯 · 맨 위에 작품 내내(핀).
   ============================================================ */
const Story = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic'), sv = k => Icons.svg(k, 'ic');
  const GOAL = 5000;
  const ST = { draft: '초안', write: '쓰는 중', edit: '다듬는 중', done: '완성' }, STK = ['draft', 'write', 'edit', 'done'];   // v8.3 쓰는 중(작가 12/18 01:24 ①)
  const fmt = n => Number(n || 0).toLocaleString('ko-KR');
  const short = (s, n = 24) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const oneLine = s => String(s || '').replace(/\s+/g, ' ').trim();
  const spOfW = w => (w ? M.itemSpace(w) : M.space());

  /* ---------- 조각글 · 영감 카드 — 판의 위젯 ---------- */
  const isSeed = w => !!w && !!w.seed && (w.kind === 'text' || w.kind === 'video');
  const isMs = w => !!w && w.kind === 'text' && !!w.ms && !w.trashed;   // v8.2 원고 본문(화마다)
  const isPiece = w => !!w && w.kind === 'text' && !w.bare && !w.seed && !w.ms && !!w.zone && M.storyLike(spOfW(w));   // v9.5 인풋존도
  const countText = t => String(t || '').replace(/\r?\n/g, '').length;   // 공백 포함(줄바꿈은 뺌)
  const countOf = w => (!w ? 0 : isMs(w) && w.at && typeof w.chars === 'number' ? w.chars : countText(w.body));   // v8.2 원고 본문은 편집기가 센 수(body 글은 2만 자에서 잘림)
  const counter = blocks => { try { return countText(Editor.plain(blocks || [])); } catch (e) { return 0; } };   // 편집기 상태 줄 · 저장하는 글자 수(docs.js)
  const stOf = w => (STK.includes(w && w.pst) ? w.pst : 'draft');
  const msName = w => { const z = w && S.zones[w.zone], t = z && S.tabs[z.tab]; return t && isHwa(t) ? `${hwaNo(z.id)}화 ${M.ms()}` : `${M.ms()}`; };
  const textName = w => (isSeed(w) ? '영감 카드' : isMs(w) ? msName(w) : isPiece(w) ? '조각글' : '글');
  const nameOf = w => (!w ? '' : w.kind === 'text' ? (w.name || textName(w)) : Canvas.title(w));
  const tFmt = t => (typeof VTime !== 'undefined' ? VTime.fmt(t || 0) : String(t || 0));

  // 판의 위젯에 얹기(canvas.js paint 끝에서 — 매번 · 같으면 안 건드림)
  function dress(e, w) {
    if (!e || !w) return;
    const piece = isPiece(w), seed = isSeed(w), ms = isMs(w);
    e.classList.toggle('st-piece', piece); e.classList.toggle('st-seed', seed); e.classList.toggle('st-ms', ms);
    if (typeof Side !== 'undefined') Side.dressDesk(e, w);   // v8.2 머리의 글자 수 · 칸 · 줄 · 핀 · 넣음 표
    const icb = $('.wbw-ic', e);
    if (icb) { const want = piece ? 'pen' : seed ? 'three' : ms ? 'book' : ''; if ((icb._st || '') !== want) { if (icb._ic0 == null) icb._ic0 = icb.innerHTML; icb.innerHTML = want ? sv(want) : icb._ic0; icb._st = want; } }
    let ch = $('.wbw-h .st-ich', e); const chip = seed && !(w.kind === 'text' && !w.name);   // 이름 없는 글 영감은 머리가 ‘영감 카드’라 칩을 안 붙임(겹침)
    if (chip && !ch) { const t = $('.wbw-t', e); if (t) t.insertAdjacentHTML('afterend', '<span class="st-ich" title="영감 카드">영감</span>'); }
    else if (!chip && ch) ch.remove();
    if (w.kind === 'video') {
      const th = $('.vb-th', e); let tc = th ? $('.st-tc', th) : null; const want = seed && w.t != null;
      if (want && th) { if (!tc) { tc = el('<span class="st-tc"></span>'); th.appendChild(tc); } const s = '▶ ' + tFmt(w.t); if (tc.textContent !== s) tc.textContent = s; th.title = `누르면 ${tFmt(w.t)}부터 — 보면서 메모 · 유튜브에서 보기`; }
      else if (tc) tc.remove();
    }
    { const pf = $(':scope > .st-pf', e); if (pf) pf.remove(); }   // v8.2 조각글 상태 줄은 화로(zone.pst) — 조각글은 메모(머리에 글자 수)
  }
  /* ---------- v8.2 작업대의 원고 카드(원고 본문 — canvas.js fillBody · paint가 부름): 화의 상태 · 글자 수 / 목표 · 막대 · 첫 줄들 · ‘원고에서 쓰기’(두 번 눌러도) ---------- */
  function fillMsCard(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return;
    b.classList.add('msc-b');
    b.innerHTML = `<div class="msc-st"><button type="button" class="st-chip" data-zst title="이 화의 상태 — 누르면 고르기(초안 · 쓰는 중 · 다듬는 중 · 완성)"></button><b class="n"></b><span class="g"></span></div><div class="hw-bar"><i></i><em></em></div><div class="msc-x"></div><div class="msc-f"><button type="button" class="msc-open">${sv('book')}<span>${M.ms()}에서 쓰기</span></button><span class="hint">두 번 눌러도</span></div>`;
    if (!b._mw) {
      b._mw = 1;
      b.addEventListener('click', ev => {
        const id = e.dataset.wb, w0 = S.items[id]; if (!w0) return;
        const ch = ev.target.closest('[data-zst]'); if (ch) { ev.stopPropagation(); const r = ch.getBoundingClientRect(); zstMenu(w0.zone, r.left, r.bottom + 4); return; }
        if (ev.target.closest('.msc-open')) { ev.stopPropagation(); openBody(id); }
      });
      b.addEventListener('dblclick', ev => { if (ev.target.closest('button')) return; ev.stopPropagation(); openBody(e.dataset.wb); });
    }
    e.dataset.sig = '';
  }
  function paintMsCard(e, w) {
    const b = $(':scope > .wbw-b', e); if (!b) return; if (!b.classList.contains('msc-b')) fillMsCard(e, w);
    const z = S.zones[w.zone], t = z && S.tabs[z.tab], page = t && S.pages[t.page], hw = !!t && isHwa(t);
    const sum = countOf(w), goal = goalOf(page, z), st = zstOf(z), tx0 = String(w.body || '').slice(0, 700).trim();
    const sig = JSON.stringify([hw, st, sum, goal, tx0, hw ? hwaNo(z.id) : 0]); if (b._sig === sig) return; b._sig = sig;
    const ch = $('[data-zst]', b); ch.hidden = !hw; ch.className = 'st-chip ' + st; ch.textContent = ST[st];
    $('.msc-st .n', b).textContent = fmt(sum); $('.msc-st .g', b).textContent = hw ? `/ ${fmt(goal)}자` : '자';
    const bar = $(':scope > .hw-bar', b); bar.hidden = !hw; if (hw) paintBar(bar, sum, goal);
    const x = $('.msc-x', b); x.classList.toggle('empty', !tx0); x.textContent = tx0 || `빈 종이 — ‘${M.ms()}에서 쓰기’로 시작해요`;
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
    if (r === 'sdpin') { Side.togglePin(id); return true; }   // v8.2 곁 — 작품 내내
    if (r === 'sdput') { insertPiece(id); return true; }
    if (r === 'msopen') { openBody(id); return true; }
    if (r === 'pgadd') { Side.addPage(id); return true; }
    if (r === 'snadd') { Snip.onMenu(id); return true; }
    if (r === 'mbadd' || r.startsWith('mbc:') || r.startsWith('mbg:')) { const e = Canvas.elOf(id), q = e ? e.getBoundingClientRect() : { left: innerWidth / 2 - 100, top: innerHeight / 3 }; return Mood.onMenu(id, r, Math.max(8, q.left + 16), Math.max(8, q.top + 36)); }
    if (r.startsWith('kw') && typeof Kw !== 'undefined') return Kw.onMenu(id, r);   // v8.3 키워드 보관함
    if (r.startsWith('ck') && typeof Chk !== 'undefined') return Chk.onMenu(id, r);   // v8.3 체크리스트
    if (r.startsWith('qs') && typeof Quest !== 'undefined') return Quest.onMenu(id, r);   // v8.3 퀘스트
    if (r === 'sdflt') { if (Side.isFloat(id)) Side.floatClose(id); else Side.floatOpen(id); return true; }   // v8.3 창으로 띄우기 · 닫기
    return false;
  }
  const fltItem = w => (Side.isFloat(w.id) ? { id: 'sdflt', label: '창 닫기 — 곁(제자리)으로', icon: 'popup' } : { id: 'sdflt', label: '창으로 띄우기', icon: 'popup' });
  // v8.2 위젯 메뉴(canvas.js widgetMenu)에 더하는 줄 — 곁에 오는 것은 ‘작품 내내’ · 조각글은 ‘원고에 넣기’ · 무드보드 · 메모 보드 · 원고 본문
  // v8.4 무드보드 · 메모 보드 · 키워드 보관함 · 체크리스트 · 퀘스트(한 결의 위젯) — 그 위젯의 줄 묶음 · 첫 줄이 ‘…더하기’면 메뉴 맨 위 알약(topItem)으로
  //   (작가 12/18 키워드 보관함 메뉴 ‘키워드 추가를 최상단에 눈에 띄는 버튼으로 · 잘라내기~이름 바꾸기 한 그룹 · 구분선 · 배열부터 새 그룹’ — 같은 결의 위젯도 같은 모양)
  const FAM = ['mood', 'snip', 'kw', 'chk', 'quest'], ADDS = { mbadd: 1, snadd: 1, kwadd: 1, ckadd: 1, qsadd: 1 };
  const isFam = w => !!w && FAM.includes(w.kind);
  function famItems(w) {
    if (!w) return [];
    if (w.kind === 'mood') return Mood.menuItems(w);
    if (w.kind === 'snip') return Snip.menuItems(w);
    if (w.kind === 'kw' && typeof Kw !== 'undefined') return Kw.menuItems(w);
    if (w.kind === 'chk' && typeof Chk !== 'undefined') return Chk.menuItems(w);
    if (w.kind === 'quest' && typeof Quest !== 'undefined') return Quest.menuItems(w);
    return [];
  }
  function topItem(w) { const f = isFam(w) ? famItems(w) : []; return f.length && ADDS[f[0].id] ? f[0] : null; }
  function menuItems(w) {
    const out = []; if (!w) return out;
    if (isMs(w)) out.push({ id: 'msopen', label: `${M.ms()}에서 쓰기`, svg: 'book', hint: '두 번 누르기' });
    if (isPiece(w)) out.push({ id: 'sdput', label: `${M.ms()}에 넣기`, icon: 'insert', hint: w.used ? '넣은 적 있음' : '' });
    { const f = famItems(w); out.push(...(f.length && ADDS[f[0].id] ? f.slice(1) : f)); }
    if (typeof Side !== 'undefined' && Side.canFloat(w) && M.storyLike(spOfW(w))) out.push(fltItem(w));
    if (typeof Side !== 'undefined' && Side.isSide(w) && M.storyLike(spOfW(w))) out.push(Side.pinItem(w));
    return out;
  }

  /* ---------- 영감 카드 ---------- */
  // v9.7 어느 존이든(작가 12/23 ‘인풋존을 포함한 다른 모든 존에 다’) — 예전에는 이야기존만
  const zoneOk = z => { const t = z && S.tabs[z.tab], p = t && S.pages[t.page]; return !!p; };
  const zoneSp = z => { const t = z && S.tabs[z.tab], p = t && S.pages[t.page]; return p ? M.pageSpace(p) : M.space(); };
  // 처음 고를 때 펼쳐 둘 곳 — 이야기존의 첫 구역(영감은 대개 내 작품으로 가므로) · 없으면 인풋존 · 지금 보는 구역
  function firstSeedZone() {
    for (const sp of ['story', 'input']) for (const p of M.pagesIn(sp)) for (const t of M.tabsOf(p.id)) { const z = M.zonesOf(t.id)[0]; if (z) return z; }
    const c = typeof Canvas !== 'undefined' ? Canvas.curZone() : null; if (c) return c;
    for (const sp of ['scrap', 'video']) for (const p of M.pagesIn(sp)) for (const t of M.tabsOf(p.id)) { const z = M.zonesOf(t.id)[0]; if (z) return z; }
    return null;
  }
  // 정해 둔 영감 자리(이 기기) — 그 구역이 없어지면 그 탭의 맨 앞 구역 · 그것도 없으면 null(다시 고름)
  function seedDest() {
    const d = UI.seedTo || null; let z = d && S.zones[d.zone];
    if (!zoneOk(z)) z = null;
    if (!z && d && d.tab && S.tabs[d.tab]) { const f = M.zonesOf(d.tab)[0]; if (zoneOk(f)) z = f; }
    return z;
  }
  const pathOf = z => { const t = S.tabs[z.tab], p = t && S.pages[t.page]; return [M.SPN[zoneSp(z)], p && p.name, t && t.name, zName(z.id)].filter(Boolean).join(' › '); };   // v9.7 어느 존인지부터
  async function pickSeedDest() {
    const cur = seedDest(), start = cur || firstSeedZone();
    if (!start) { U.toast('놓을 구역이 아직 없어요 — 소분류를 하나 만들어 주세요', 5000); return null; }
    const v = await MovePick.open({ sp: zoneSp(start), spaces: ['video', 'scrap', 'story', 'input'], seed: true, start: start.id, mark: cur ? cur.id : null, title: '영감 카드 — 놓을 곳',
      text: '보기 창의 ‘영감’을 누르면 여기에 바로 놓여요. 어느 존이든 고를 수 있어요 — 고른 곳은 이 기기에 기억해요(바꾸려면 ‘영감’ 옆 ▾).', ok: '여기로 정하기', toLabel: '놓을 곳' });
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
    if (!z) { z = await pickSeedDest(); if (!z) return null; }   // 처음 한 번 고름(v9.7 어느 존이든 — 이야기존이 비어 있어도)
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
    if (isMs(w)) { openBody(id); return; }   // v8.2 원고 본문 — 원고 종이에서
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
  const SV = ['desk', 'hwa', 'ms'], SVN = { desk: '작업대', hwa: '화 보드', get ms() { return M.ms(); } };   // v9.5 인풋존은 ‘문서’
  const isStoryPage = p => !!p && M.storyLike(M.pageSpace(p));   // v9.5 인풋존도 이야기존 틀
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
    const page = Canvas.curPage(); if (!isStoryPage(page)) return M.storyLike() && !page ? '' : null;   // 이야기존에 소분류가 없어도 [작업대] 대신 세 칸(누를 것은 없음)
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
    { const mb = $('button[data-sv="ms"]', box), mw = M.ms(); if (mb && mb.dataset.w !== mw) { mb.dataset.w = mw; $('span', mb).textContent = mw; mb.title = `${mw} — 종이에서 이어 읽고 바로 고치기`; box.setAttribute('aria-label', `${M.SPN[M.space()]} 보기`); } }   // v9.5 인풋존은 [문서]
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
      tx(add.length > 1 ? `탭 ${add.length}개를 ${M.ms()}에` : `‘${add[0].name}’ 탭을 ${M.ms()}에`, put => add.forEach(t => put('tabs', t.id, Object.assign({}, S.tabs[t.id], { hwa: 1 }))), { quiet: true });
      U.toast(`${add.map(t => `‘${short(t.name, 10)}’`).join(' · ')} 탭을 ${M.ms()}에 넣었어요 — 구역 하나가 한 화예요(챕터를 넘어 번호를 이어 셈)`, 5000, { label: '되돌리기', fn: undo });
    }
    UI.sv = Object.assign({}, UI.sv || {}, { [page.id]: v }); saveUI();
    sigHw = ''; sigMs = ''; Canvas.select(null);
    { const z = Canvas.curZone(); jumpZ = v !== 'desk' && z ? z.id : null; }
    if (mode === 'all') Canvas.setView(UI.view0 === 'stream' ? 'stream' : 'tab'); else App.render();
  }
  // 탭 메뉴 — 원고 탭으로 · 원고에서 빼기
  function setHwa(tabId, on) {
    const t = S.tabs[tabId]; if (!t) return;
    tx(on ? `‘${t.name}’ 탭을 ${M.ms()}에` : `‘${t.name}’ 탭을 ${M.ms()}에서 뺌`, put => put('tabs', tabId, Object.assign({}, S.tabs[tabId], { hwa: on ? 1 : null })), { quiet: true });
    U.toast(on ? `‘${short(t.name, 12)}’ 탭을 ${M.ms()}에 넣었어요 — 구역 하나가 한 화 · 보기는 주소 줄의 [화 보드] · [${M.ms()}]` : `‘${short(t.name, 12)}’ 탭을 ${M.ms()}에서 뺐어요 — 작업대 탭(${M.ms()} · 화 번호에 안 들어가요)`, 4200, { label: '되돌리기', fn: undo });
  }
  const tabItem = t => (isStoryPage(S.pages[t.page]) ? (isHwa(t) ? { id: 'hwoff', label: `${M.ms()}에서 빼기`, icon: 'tools', hint: '작업대 탭' } : { id: 'hwon', label: `${M.ms()} 탭으로`, icon: 'book', hint: '구역 = 화' }) : null);
  function onTabMenu(tabId, r) { if (r === 'hwon') { setHwa(tabId, true); return true; } if (r === 'hwoff') { setHwa(tabId, false); return true; } return false; }
  // 새 탭(canvas.js addTab) — 화 보드 · 원고로 보는 중이면 처음부터 원고 탭(새 챕터)
  const newTabExtra = page => (isStoryPage(page) && pageView(page) !== 'desk' && hwaTabs(page).length ? { hwa: 1 } : {});
  // 머리 줄 글(canvas.js) — 화 보드 · 원고일 때만
  function cstat(page, tab, mode) {
    if (!isStoryPage(page) || mode === 'all') return null;
    const v = mode === 'stream' ? (hwaTabs(page).length ? pageView(page) : 'desk') : (tab ? viewOf(tab) : 'desk'); if (v === 'desk') return null;
    const on = mode === 'stream' ? hwaTabs(page) : [tab];
    const zs = on.reduce((a, t) => a.concat(M.zonesOf(t.id)), []), tot = zs.reduce((n, z) => n + sumOf(z.id), 0);
    return `${SVN[v]} · ${mode === 'stream' ? `이어보기 · 챕터 ${on.length} · ` : ''}화 ${zs.length} · ${M.ms()} ${fmt(tot)}자`;   // v8.2 글자 수 = 원고 본문
  }

  /* ---------- 화 · 카드 셈 ---------- */
  const tabOfZone = zid => { const z = S.zones[zid]; return z ? S.tabs[z.tab] : null; };
  const ordKey = w => (w.ho != null ? w.ho : 1e15 + (w.createdAt || 0));
  const cardsOf = zid => M.itemsOf(zid).filter(w => !w.hidden).sort((a, b) => ordKey(a) - ordKey(b) || (a.createdAt || 0) - (b.createdAt || 0));
  const piecesOf = zid => cardsOf(zid).filter(isPiece);
  // v8.2 원고 본문(그 화의 원고 글 위젯 — 보통 하나 · 닫아 둔 것도 원고) · 화 보드 · 곁의 카드(본문 · 작품 내내는 빼고) · 글자 수 = 본문 · 상태 = 화
  const msOf = zid => M.itemsOf(zid).filter(isMs).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  const listOf = zid => cardsOf(zid).filter(w => !isMs(w) && !w.pin);
  const sumOf = zid => msOf(zid).reduce((n, w) => n + countOf(w), 0);
  const zstOf = z => (STK.includes(z && z.pst) ? z.pst : 'draft');
  function setZst(zid, s) { const z = S.zones[zid]; if (!z || !STK.includes(s) || zstOf(z) === s) return; tx(`${hwaName(zid)} — ${ST[s]}`, put => put('zones', zid, Object.assign({}, S.zones[zid], { pst: s })), { quiet: true }); }
  async function zstMenu(zid, x, y) {
    const z = S.zones[zid]; if (!z) return; const cur = zstOf(z);
    const r = await U.menu([{ header: `${hwaName(zid)} — 상태` }, ...STK.map(k => ({ id: 'zst:' + k, label: ST[k], ihtml: `<span class="st-dot ${k}"></span>`, on: k === cur }))], x, y);
    if (r && r.startsWith('zst:')) setZst(zid, r.slice(4));
  }
  // v8.3 초안인 화에 글을 쓰기 시작하면 저절로 ‘쓰는 중’(작가 12/18 01:24 ①) — 화마다 한 번만(pstw) · 그다음은 직접(초안으로 되돌려도 다시 안 바뀜)
  function typedMs(id, chars) {
    const w = S.items[id]; if (!w || !isMs(w) || !(chars > 0)) return;
    const z = S.zones[w.zone]; if (!z || z.pstw || zstOf(z) !== 'draft') return;
    tx(`${hwaName(z.id)} — 쓰는 중`, put => put('zones', z.id, Object.assign({}, S.zones[z.id], { pst: 'write', pstw: 1 })), { quiet: true });
    U.toast(`${hwaName(z.id)} — 글을 쓰기 시작해서 ‘쓰는 중’으로 바꿨어요`, 2600, { label: '되돌리기', fn: undo });
  }
  const chipHtml = z => `<button type="button" class="st-chip ${zstOf(z)}" data-zst="${esc(z.id)}" title="이 화의 상태 — 누르면 고르기(초안 · 쓰는 중 · 다듬는 중 · 완성)">${ST[zstOf(z)]}</button>`;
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
    if (v !== 'ms') { const b = $(':scope > .hwms', cb); if (b) { dropLive(b); b.remove(); } sigMs = ''; document.body.classList.remove('vb-msv'); }
    if (v !== 'hwa') { $$(':scope > .hw', cb).forEach(x => x.remove()); sigHw = ''; }
    if (v === 'desk') return false;
    if (v === 'ms') renderMs(cb, page, tabs, nav, mode); else renderBoard(cb, page, tabs, nav, mode);
    return true;
  }
  const dropLive = box => { const id = typeof Docs !== 'undefined' ? Docs.textLive : null; if (id && box.querySelector(`.hwms-pc[data-wb="${CSS.escape(id)}"], .sd-w[data-wb="${CSS.escape(id)}"]`)) Docs.stopText(); };   // v8.2 곁의 조각글도

  /* ---------- 화 보드 ---------- */
  const cardSig = w => [w.id, w.kind, w.name, w.title, w.body ? w.body.length : 0, w.body ? w.body.slice(0, 90) : '', w.pst || '', w.seed || 0, w.t, w.memo ? w.memo.slice(0, 60) : '', w.vid, w.url, w.bare || 0, w.used ? w.used.z || 1 : 0, w.pin || 0,
    w.kind === 'mood' ? JSON.stringify([w.cols, (w.pages && w.pages[0] && w.pages[0].tiles) || []]) : w.kind === 'snip' ? JSON.stringify(((w.pages && w.pages[0] && w.pages[0].rows) || []).slice(0, 4)) : w.kind === 'kw' ? JSON.stringify(((w.pages && w.pages[0] && w.pages[0].tags) || []).slice(0, 14)) : w.kind === 'quest' ? JSON.stringify(((w.pages && w.pages[0] && w.pages[0].qs) || []).slice(0, 5).concat([w.due || ''])) : w.kind === 'chk' ? JSON.stringify(((w.pages && w.pages[0] && w.pages[0].items) || []).slice(0, 6).concat([((w.pages && w.pages[0] && w.pages[0].items) || []).filter(x => x && x.d).length])) : w.kind === 'shots' ? JSON.stringify([w.n || 0, w.m || 0, w.cv || []]) : w.kind === 'book' ? JSON.stringify([w.tpl, w.n || 0, (w.cv || []).slice(0, 3)]) : ''];   // v8.2 넣음 · 핀 · 무드보드 칸 · 메모 보드 줄 · v9.9 책
  const msSig = z => [z.pst || '', msOf(z.id).map(w => [w.id, w.at || 0, w.chars || 0, (w.body || '').slice(0, 160)])];
  function renderBoard(cb, page, tabs, nav, mode) {
    if (drag) return;   // 끄는 동안은 그대로
    let box = $(':scope > .hw', cb);
    if (!box) { box = el('<div class="hw" role="region" aria-label="화 보드"></div>'); wireBoard(box); sigHw = ''; }
    if (nav.nextElementSibling !== box) nav.after(box);
    const stream = mode === 'stream', on = tabs.filter(isHwa), goal = goalOf(page), pins = typeof Side !== 'undefined' ? Side.pinsOf(page) : [];
    const sig = JSON.stringify([stream, page.id, page.goal || 0, tabs.map(t => [t.id, t.name, isHwa(t) ? M.zonesOf(t.id).map(z => [z.id, z.name, z.goal || 0, msSig(z), listOf(z.id).map(cardSig)]) : 0]), pins.map(cardSig)]);   // 고른 것 · 지금 화 · 잘라 둔 것은 다시 그리지 않고 칠함(paintSel · clip.js)
    if (sig !== sigHw || !box.childElementCount) {
      sigHw = sig;
      const N = numMap(page), sl = new Map(); $$('.hw-cols', box).forEach(c => sl.set(c.dataset.tab, c.scrollLeft));
      const zs = on.reduce((a, t) => a.concat(M.zonesOf(t.id)), []);
      const tot = zs.reduce((n, z) => n + sumOf(z.id), 0);
      const row = t => `<div class="hw-cols" role="list" data-tab="${esc(t.id)}" aria-label="${esc(t.name)}">${M.zonesOf(t.id).map(z => colHtml(page, z, N.get(z.id))).join('')}<button type="button" class="hw-addcol" data-tab="${esc(t.id)}" title="화 더하기 — 이 챕터 끝에 구역이 하나 더 생겨요">${ic('plus')}<span>${nextNo(t, N)}화 더하기</span></button></div>`;
      const sec = t => {
        if (!isHwa(t)) return offRow(t, 'hw-off');
        const sm = M.zonesOf(t.id).reduce((n, z) => n + sumOf(z.id), 0);
        return `<section class="hw-sec vb-tsec" data-tsec="${esc(t.id)}"><div class="hw-th" data-tab="${esc(t.id)}" title="챕터(탭) — 누르면 지금 챕터 · 두 번 누르면 이름 바꾸기 · 우클릭 메뉴"><b>${esc(t.name)}</b><span>${rangeOf(t, N)} · ${M.ms()} ${fmt(sm)}자</span></div>${row(t)}</section>`;
      };
      const pinRow = pins.length ? `<span class="hw-pins" title="작품 내내 — 모든 화의 곁에 뜨는 것(위젯 머리의 핀)">${ic('pin')}<span class="l">작품 내내</span>${pins.map(w => `<button type="button" class="hw-pchip" data-wb="${esc(w.id)}" title="${esc(Canvas.title(w))} — 누르면 메뉴">${Side.icOf(Side.kindOf(w))}<span>${esc(short(Canvas.title(w), 12))}</span></button>`).join('')}</span>` : '';
      box.innerHTML = `<div class="hw-h"><span class="hw-k">${sv('book')}화 보드</span><span class="hw-sum">${stream ? `챕터 ${on.length} · ` : ''}화 ${zs.length} · ${M.ms()} <b>${fmt(tot)}</b>자</span>${pinRow}<button type="button" class="hw-goal" title="목표 바꾸기 — 이 작품의 화마다(화 머리 메뉴에서 그 화만 따로)">목표 선 — 화마다 <b>${fmt(goal)}자</b> (공백 포함)${ic('edit')}</button></div>`
        + (stream ? tabs.map(sec).join('') : row(tabs[0]));
      $$('.hw-cols', box).forEach(c => { const v = sl.get(c.dataset.tab); if (v) c.scrollLeft = v; });
      if (typeof Mood !== 'undefined') Mood.hydrate(box);
    }
    paintSel(box);
    if (jumpZ) { const zid = jumpZ; jumpZ = null; requestAnimationFrame(() => showCol(box, zid)); }
  }
  const offRow = (t, cls) => `<section class="${cls} vb-tsec" data-tsec="${esc(t.id)}"><b>${esc(t.name)}</b><span>작업대 탭 — ${M.ms()} · 화 번호에 안 들어가요</span><button type="button" class="hw-hwon" data-hwon="${esc(t.id)}">${sv('book')}${M.ms()} 탭으로</button></section>`;
  // 그 화의 칸이 보이게(옆으로 · 이어보기면 위아래로도)
  function showCol(box, zid) {
    const c = $(`.hw-col[data-hz="${CSS.escape(zid)}"]`, box); if (!c) return; const row = c.closest('.hw-cols');
    if (row) { const l = c.offsetLeft - row.offsetLeft, r = l + c.offsetWidth; if (l < row.scrollLeft || r > row.scrollLeft + row.clientWidth) row.scrollLeft = Math.max(0, l - (row.clientWidth - c.offsetWidth) / 2); }
    const sec = c.closest('.hw-sec'); if (sec && Canvas.view() === 'stream') revealTop(sec);
  }
  // v8.2 화 칸 = 머리(n화 · 부제 · 원고) → 원고 카드(상태 · 글자 수 / 목표 · 막대 · 첫 줄) → 곁(조각글 메모 · 무드보드 · 메모 보드 · 영감 카드 …) → ＋ 붙이기
  function colHtml(page, z, n) {
    const sub = subOf(z), list = listOf(z.id);
    return `<section class="hw-col" data-hz="${esc(z.id)}" role="listitem" aria-label="${n}화${sub ? ' · ' + esc(sub) : ''}">
      <div class="hw-ch" title="화 머리 — 누르면 이 화 · 두 번 누르면 부제 · 우클릭 메뉴"><div class="t"><b>${n}화</b>${sub ? `<span>${esc(sub)}</span>` : ''}<button type="button" class="hw-ms" title="${n}화를 ${M.ms()}에서 — 이어 읽고 바로 고치기">${sv('book')}${M.ms()}</button></div></div>
      ${msCardHtml(page, z)}
      <div class="hw-sec2">곁 <i>${list.length}</i></div>
      <div class="hw-list">${list.map(cardHtml).join('')}</div>
      <button type="button" class="hw-add" title="이 화에 붙이기 — 조각글 · 무드보드 · 메모 보드 · 영감 카드">${ic('plus')}<span>붙이기</span></button></section>`;
  }
  function msCardHtml(page, z) {
    const ms = msOf(z.id), sum = sumOf(z.id), goal = goalOf(page, z), b = barHtml(sum, goal), tx0 = oneLine(ms.map(w => w.body || '').join(' ')).slice(0, 150);
    return `<div class="hw-msc${ms.length && tx0 ? '' : ' empty'}" data-hz="${esc(z.id)}" tabindex="0" role="button" title="${tx0 ? `${M.ms()} — 누르면 ${M.ms()} 종이에서 이 화` : `빈 종이 — 누르면 ${M.ms()}에서 쓰기 시작`}"><div class="ms-st">${chipHtml(z)}<span class="n ${b.cls}"><b>${fmt(sum)}</b> / ${fmt(goal)}자${z.goal ? ' <small>이 화만</small>' : ''}</span></div>${b.html}<p>${tx0 ? esc(tx0) : '<i>빈 종이 — 눌러서 쓰기 시작</i>'}</p></div>`;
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
    if (isPiece(w)) {   // v8.2 조각글 = 메모(크림빛 · 글자 수 · 넣음 표) — 상태는 화에
      const pv = oneLine(w.body).slice(0, 120), u = w.used ? `<span class="hw-used">${ic('check')}${M.ms()}에 넣음 · ${w.used.z && S.zones[w.used.z] ? hwaNo(w.used.z) + '화' : `${M.ms()}`}</span>` : '';
      return `<div class="hw-card k-piece${w.used ? ' used' : ''}${cut}" data-wb="${id}" tabindex="0" role="button" title="조각글(메모) — 끌어서 차례 · 다른 화로 · 두 번 누르면 ${M.ms()} 곁에서 쓰기 · 우클릭 메뉴"><div class="h">${sv('pen')}<b>${esc(nameOf(w))}</b><span class="c">${fmt(countOf(w))}자</span></div><p>${pv ? esc(pv) : '<i>비어 있어요 — 두 번 눌러 쓰기</i>'}</p>${u}</div>`;
    }
    if (w.kind === 'mood' && typeof Mood !== 'undefined') return `<div class="hw-card k-mood" data-wb="${id}" tabindex="0" role="button" title="무드보드 — 끌어서 다른 화로 · 두 번 누르면 ${M.ms()} 곁에서 · 우클릭 메뉴"><div class="h">${ic('palette')}<b>${esc(Canvas.title(w))}</b><span class="c">${Mood.count(w)}칸</span></div>${Mood.mini(w)}</div>`;
    if (w.kind === 'shots' && typeof Shots !== 'undefined') return `<div class="hw-card k-shots" data-wb="${id}" tabindex="0" role="button" title="장면 묶음 — 끌어서 다른 화로 · 두 번 누르면 펼쳐서 넘겨 보기 · 우클릭 메뉴"><div class="h">${ic('shots')}<b>${esc(Canvas.title(w))}</b><span class="c">${esc(w.n ? Shots.subText(w) : '')}</span></div>${Shots.mini(w)}</div>`;   // v9.0.1 장면 묶음 — 앞의 넉 장
    if (w.kind === 'book' && typeof Book !== 'undefined') return `<div class="hw-card k-book" data-wb="${id}" tabindex="0" role="button" title="책 — 끌어서 다른 화로 · 두 번 누르면 펼치기 · 우클릭 메뉴"><div class="h">${ic('bookw')}<b>${esc(Canvas.title(w))}</b><span class="c">${esc(Book.TPL[w.tpl] ? Book.TPL[w.tpl].n : '')}</span></div>${Book.mini(w)}</div>`;   // v9.9 책 — 앞의 세 줄
    if (w.kind === 'quest' && typeof Quest !== 'undefined') return `<div class="hw-card k-quest" data-wb="${id}" tabindex="0" role="button" title="퀘스트 — 끌어서 다른 화로 · 두 번 누르면 ${M.ms()} 곁에서 · 우클릭 메뉴"><div class="h">${ic('quest')}<b>${esc(Canvas.title(w))}</b><span class="c">${esc(Quest.countText(w) || '0')}</span></div>${Quest.mini(w)}</div>`;
    if (w.kind === 'chk' && typeof Chk !== 'undefined') return `<div class="hw-card k-chk" data-wb="${id}" tabindex="0" role="button" title="체크리스트 — 끌어서 다른 화로 · 두 번 누르면 ${M.ms()} 곁에서 · 우클릭 메뉴"><div class="h">${ic('checks')}<b>${esc(Canvas.title(w))}</b><span class="c">${esc(Chk.countText(w) || '0')}</span></div>${Chk.mini(w)}</div>`;
    if (w.kind === 'kw' && typeof Kw !== 'undefined') return `<div class="hw-card k-kw" data-wb="${id}" tabindex="0" role="button" title="키워드 보관함 — 끌어서 다른 화로 · 두 번 누르면 ${M.ms()} 곁에서 · 우클릭 메뉴"><div class="h">${ic('tag')}<b>${esc(Canvas.title(w))}</b><span class="c">${Kw.count(w)}개</span></div>${Kw.mini(w)}</div>`;
    if (w.kind === 'snip' && typeof Snip !== 'undefined') return `<div class="hw-card k-snip" data-wb="${id}" tabindex="0" role="button" title="메모 보드 — 끌어서 다른 화로 · 두 번 누르면 ${M.ms()} 곁에서 · 우클릭 메뉴"><div class="h">${ic('board')}<b>${esc(Canvas.title(w))}</b><span class="c">${Snip.count(w)}줄</span></div>${Snip.mini(w)}</div>`;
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
      const zs = t.closest('[data-zst]'); if (zs) { ev.stopPropagation(); const r = zs.getBoundingClientRect(); zstMenu(zs.dataset.zst, r.left, r.bottom + 4); return; }   // v8.2 화의 상태
      const pc = t.closest('.hw-pchip'); if (pc) { const r = pc.getBoundingClientRect(); pinMenu(pc.dataset.wb, r.left, r.bottom + 4); return; }
      if (t.closest('.hw-ms') && zid) { openMs(S.zones[zid].tab, zid); return; }
      if (t.closest('.hw-msc') && zid) { openBodyZ(zid); return; }
      if (t.closest('.hw-add') && zid) { const r = t.closest('.hw-add').getBoundingClientRect(); attachMenu(zid, r.left, r.bottom + 4); return; }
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
      const mc = ev.target.closest && ev.target.closest('.hw-msc'); if (mc && ev.key === 'Enter') { ev.preventDefault(); openBodyZ(mc.dataset.hz); return; }
      const card = ev.target.closest && ev.target.closest('.hw-card'); if (!card) return;
      if (ev.key === 'Enter') { ev.preventDefault(); open(card.dataset.wb); }
      else if (ev.altKey && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown')) { ev.preventDefault(); nudge(card.dataset.wb, ev.key === 'ArrowUp' ? -1 : 1); }
    });
    box.addEventListener('focusin', ev => { const card = ev.target.closest && ev.target.closest('.hw-card'); if (card && Canvas.V.sel !== card.dataset.wb) { Canvas.select(card.dataset.wb, false); paintSel(box); } });
    const ctx = (ev, x, y) => {
      const t = ev.target, card = t.closest && t.closest('.hw-card'), ch = t.closest && t.closest('.hw-ch, .hw-msc'), th = t.closest && t.closest('.hw-th');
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
    const list = listOf(zid).filter(x => x.id !== id); at = Math.max(0, Math.min(at, list.length));
    const same = w.zone === zid, old = listOf(zid).map(x => x.id).join();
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
    const w = S.items[id]; if (!w) return; const list = listOf(w.zone); const i = list.findIndex(x => x.id === id); if (i < 0) return;
    const j = i + d; if (j < 0 || j >= list.length) return;
    place(id, w.zone, j);
  }
  function moveTo(id, zid) { const w = S.items[id]; if (!w || !S.zones[zid] || w.zone === zid) return; place(id, zid, listOf(zid).length); }
  async function cardMenu(id, x, y) {
    const w = S.items[id]; if (!w) return; const z = S.zones[w.zone]; if (!z) return;
    const list = listOf(w.zone), i = list.findIndex(c => c.id === id), kids = hwaKids(z), side = typeof Side !== 'undefined' && Side.isSide(w);
    const items = [{ header: short(Canvas.title(w), 26) }];
    if (isPiece(w)) items.push({ id: 'open', label: `${M.ms()} 곁에서 쓰기`, icon: 'book', hint: '두 번 누르기' }, { id: 'sdput', label: `${M.ms()}에 넣기`, icon: 'insert', hint: `${hwaNo(z.id)}화 끝` });
    else if (side) items.push({ id: 'open', label: `${M.ms()} 곁에서 보기`, icon: 'book', hint: '두 번 누르기' });
    else if (w.kind === 'text') items.push({ id: 'open', label: '고치기', icon: 'full', hint: '두 번 누르기' });
    else items.push({ id: 'open', label: w.kind === 'video' ? (isSeed(w) ? `${tFmt(w.t)}부터 보기` : '보기') : '열기', icon: 'full' });
    if (side) items.push({ id: 'desk', label: '작업대에서 보기', icon: 'tools' }, ...(Side.canFloat(w) ? [fltItem(w)] : []), Side.pinItem(w));
    items.push('sep', { id: 'hwup', label: '위로', icon: 'up', dim: i <= 0, hint: 'Alt+↑' }, { id: 'hwdown', label: '아래로', icon: 'down', dim: i >= list.length - 1, hint: 'Alt+↓' });
    if (kids.length) items.push({ id: 'hwto', label: '다른 화로', icon: 'move', kids });
    items.push('sep', { id: 'ccut', label: '잘라내기', svg: 'scissors', hint: 'Ctrl+X' }, { id: 'ccopy', label: '복사', icon: 'copy', hint: 'Ctrl+C' }, { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, 'sep', { id: 'del', label: '지우기', icon: 'trash', danger: true, hint: 'Delete' });
    const r = await U.menu(items, x, y);
    if (!r) return;
    if (onMenu(id, r)) return;
    if (r === 'open') open(id);
    else if (r === 'desk') showOnDesk(id);
    else if (r === 'ccut') Clip.take('cut', 'w', id);
    else if (r === 'ccopy') Clip.take('copy', 'w', id);
    else if (r === 'rename') Canvas.renameWidget(id);
    else if (r === 'del') Canvas.removeWidget(id);
  }
  // 화 보드 맨 위 ‘작품 내내’ 칩 — 원고 곁에서 · 작업대에서 · 핀 빼기
  async function pinMenu(id, x, y) {
    const w = S.items[id]; if (!w) return; Canvas.select(id, false);
    const r = await U.menu([{ header: short(Canvas.title(w), 26) }, { id: 'open', label: `${M.ms()} 곁에서 보기`, icon: 'book' }, { id: 'desk', label: '작업대에서 보기', icon: 'tools' }, 'sep', Side.pinItem(w)], x, y);
    if (r === 'open') open(id); else if (r === 'desk') showOnDesk(id); else if (r) onMenu(id, r);
  }
  // 작업대(그 위젯이 있는 탭)로 가서 그 위젯 — 화 보드 · 원고에서
  async function showOnDesk(id) {
    const w = S.items[id]; if (!w) return; const z = S.zones[w.zone], t = z && S.tabs[z.tab], page = t && S.pages[t.page]; if (!page) return;
    if (isStoryPage(page) && pageView(page) !== 'desk') { UI.sv = Object.assign({}, UI.sv || {}, { [page.id]: 'desk' }); saveUI(); sigHw = ''; sigMs = ''; }
    Canvas.goTo(id);
  }
  // 카드 열기 — 조각글 = 원고 곁에서 쓰기 · 무드보드 · 메모 보드 = 원고 곁에서 · 영감 글 = 창으로 · 영상 = 그 장면부터 · 그 밖은 제 길
  function open(id) {
    const w = S.items[id]; if (!w) return;
    if (isPiece(w)) { writeIn(id); return; }
    if (w.kind === 'mood' || w.kind === 'snip' || w.kind === 'kw' || w.kind === 'chk' || w.kind === 'quest') { inSide(id); return; }
    if (w.kind === 'shots' && typeof Shots !== 'undefined') { Shots.open(id); return; }   // v9.0.1 장면 묶음 = 묶음 창
    if (w.kind === 'book' && typeof Book !== 'undefined') { Book.open(id); return; }   // v9.9 책 = 책 창
    if (isMs(w)) { openBody(id); return; }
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
    const look = inMs ? [{ id: 'one', label: UI.msOne ? '화 전부 보기' : '이 화만 보기', icon: 'paper' }, { id: 'hw', label: '화 보드에서 보기', icon: 'book' }, { id: 'copy', label: `이 화 ${M.ms()} 복사`, icon: 'copy' }] : [{ id: 'ms', label: `${M.ms()}에서 보기`, icon: 'book', hint: '이어 읽고 바로 고치기' }];
    const r = await U.menu([{ header: hwaName(zid) }, ...(cp ? [cp, 'sep'] : []), ...look, { id: 'zst', label: '상태', svg: 'pen', hint: ST[zstOf(z)], kids: STK.map(k => ({ id: 'zst:' + k, label: ST[k], ihtml: `<span class="st-dot ${k}"></span>`, on: k === zstOf(z) })) }, { id: 'add', label: '붙이기…', icon: 'plus', hint: '조각글 · 무드보드 · 메모 보드' }, { id: 'rename', label: '부제 바꾸기', icon: 'edit', hint: '두 번 누르기' }, { id: 'goal', label: '이 화 목표', icon: 'edit', hint: z.goal ? `${fmt(z.goal)}자` : `작품 ${fmt(goalOf(page))}자` }, { id: 'left', label: '앞으로', icon: 'back', dim: i <= 0 }, { id: 'right', label: '뒤로', icon: 'chevron', dim: i >= zs.length - 1 }, 'sep', { id: 'del', label: empty ? '이 화 지우기' : '이 화 지우기 — 비어 있을 때만', icon: 'trash', danger: empty, dim: !empty }], x, y);
    if (!r) return;
    if (r === 'cpaste') Clip.pasteHere({ zone: zid });
    else if (r === 'ms') openMs(z.tab, zid);
    else if (r === 'hw') { Canvas.setZone(zid); setView('hwa'); }
    else if (r === 'one') setOne(!UI.msOne, zid);
    else if (r === 'copy') copyMs([zid]);
    else if (r === 'add') attachMenu(zid, x, y);
    else if (r.startsWith('zst:')) setZst(zid, r.slice(4));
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
  // v8.2 붙이기 — 그 화(구역)에 조각글 · 무드보드 · 메모 보드(작업대에도 빈 자리에 놓임) → 원고면 곁에서 바로 · 화 보드의 조각글은 원고 곁으로 가서 씀
  const KIND_N = { piece: '조각글', mood: '무드보드', snip: '메모 보드', kw: '키워드 보관함', chk: '체크리스트', quest: '퀘스트' };
  function attach(kind, zid, o = {}) {
    const z = S.zones[zid]; if (!z || !KIND_N[kind]) return null;
    const t = S.tabs[z.tab], page = t && S.pages[t.page], id = U.uid('w'), now = Date.now();
    const size = kind === 'mood' ? [320, 384] : kind === 'snip' ? [260, 240] : kind === 'kw' ? [336, 320] : kind === 'chk' ? [288, 304] : kind === 'quest' ? [336, 400] : [300, 180], p = Canvas.freeSpot(zid, size[0], size[1]);   // 무드보드 = 4×4 판이 다 보이는 크기
    const doc = { zone: zid, x: p.x, y: p.y, w: size[0], h: size[1], z: M.topZ(zid) + 1, hidden: false, createdAt: now, by: Store.uid || null };
    if (kind === 'piece') Object.assign(doc, { kind: 'text', name: '', body: '' });
    else {
      const same = page ? M.tabsOf(page.id).reduce((n, tb) => n + M.zonesOf(tb.id).reduce((m, zz) => m + M.itemsOf(zz.id).filter(w => w.kind === kind).length, 0), 0) : 0, nn = same ? ' ' + (same + 1) : '';
      Object.assign(doc, kind === 'mood' ? { kind: 'mood', name: `무드보드${nn}`, cols: 4, pages: [Mood.blankPage()] } : kind === 'kw' ? { kind: 'kw', name: `키워드 보관함${nn}`, pages: [Kw.blankPage()] } : kind === 'chk' ? { kind: 'chk', name: `체크리스트${nn}`, pages: [Chk.blankPage()] } : kind === 'quest' ? { kind: 'quest', name: `퀘스트${nn}`, due: 'dday', pages: [Quest.blankPage()] } : { kind: 'snip', name: `메모 보드${nn}`, pages: [Snip.blankPage()] });
    }
    if (o.pin) doc.pin = 1;
    onPlace(doc, zid);
    UI.zone[z.tab] = zid; saveUI();
    tx(`${isHwa(t) ? hwaName(zid) : z.name}에 ${KIND_N[kind]}`, put => put('items', id, doc), { quiet: true });
    const v = viewOf(t), inMs = v === 'ms' && Canvas.view() !== 'all' && !!$('#st-inner .hwms');
    if (inMs) { if (Side.mode === 'off') { if (kind === 'piece') Docs.open(id); else U.toast(`${KIND_N[kind]}를 붙였어요 — 곁을 숨겨 둬서 작업대에 있어요`, 3600, { label: '작업대에서 보기', fn: () => showOnDesk(id) }); } else Side.show(id, kind === 'piece'); }
    else if (v === 'hwa' && Canvas.view() !== 'all') { if (kind === 'piece') writeIn(id); else requestAnimationFrame(() => requestAnimationFrame(() => { Canvas.select(id, false); const c = elOf(id); if (c) Canvas.flash(c); })); }
    else requestAnimationFrame(() => { Canvas.select(id, false); if (kind === 'piece') Docs.startText(id); });
    if (kind === 'chk' && typeof Chk !== 'undefined' && !o.quiet) setTimeout(() => Chk.focusNew(id), 80);   // v8.4 만들자마자 새 줄 칸에 커서(작가 12/18 ‘만들고 하는 게 헷갈림’)
    return id;
  }
  const addPiece = zid => attach('piece', zid);
  async function attachMenu(zid, x, y) {
    const z = S.zones[zid]; if (!z) return;
    const r = await U.menu([{ header: `${hwaName(zid)}에 붙이기` }, { id: 'piece', label: '조각글', svg: 'pen', hint: `메모 — ${M.ms()}에 넣기` }, { id: 'mood', label: '무드보드', icon: 'palette', hint: '그림 · 색 · 무늬' }, { id: 'kw', label: '키워드 보관함', icon: 'tag', hint: '분위기 · 써야 할 것' }, { id: 'chk', label: '체크리스트', icon: 'checks', hint: '할 일 · 순서 바꾸기' }, { id: 'quest', label: '퀘스트', icon: 'quest', hint: '기한 · 보상 · Lv' }, { id: 'snip', label: '메모 보드', icon: 'board', hint: '복붙 줄' }, { id: 'shots', label: '장면 묶음', icon: 'shots', hint: '여러 장 · PDF · 폴더 · zip' }, { id: 'book', label: '책', icon: 'bookw', hint: '사전 · 잡지 · 도감' }, 'sep', { id: 'seed', label: '영감 카드', svg: 'three', hint: '떠오른 것 한 줄' }], x, y);
    if (r === 'shots' && typeof Shots !== 'undefined') Shots.create(zid);   // v9.0.1
    else if (r === 'book' && typeof Book !== 'undefined') Book.add(zid);   // v9.9
    else if (r === 'seed') addSeedText(zid);   // 화 보드 · 원고에서는 창으로 크게(edit)
    else if (r) attach(r, zid);
  }

  /* ---------- 원고 — 종이에서 바로 고치기(v8.1) · v8.2 본문 = 화마다 원고 글 위젯 ----------
     [탭] = 지금 챕터 종이 한 장 · [이어보기] = 원고 탭마다 종이 한 장씩 위아래로(작업대 탭은 얇은 줄 — ‘원고 탭으로’) · 막대의 [전부 | 이 화만](UI.msOne — 이 기기).
     화마다 = 머리(n화 · 부제) · 상태 칩(화의 상태) · 글자 수 / 목표 · 막대 → 본문(그 화의 원고 글 위젯 — 판의 글 위젯과 같은 편집기 · 누른 자리에 커서 · 바깥을 누르면 저장 ·
       보일 때쯤 서식까지) · 본문이 없으면 빈 종이(누르면 그 화의 원고 글 위젯이 생기고 바로 씀). 곁 = side.js(오른쪽 곁 칸 · 바깥 · 서랍 — 막대의 ‘곁’).
     뼈대(챕터 · 화 · 본문)가 같으면 다시 짓지 않고 칠함 — 쓰는 동안 편집기가 그대로. 뼈대가 바뀌면 본문은 그대로 옮겨 넣고 커서를 되살림.
     본문 끝에서 ↓ · 처음에서 ↑ = 다음 · 앞 화의 본문으로(빈 종이면 거기서 새로). */
  // 조각글 쓰기 — 원고의 곁에서(작업대 탭의 것은 작업대에서 · 곁을 숨겨 뒀으면 창으로)
  function writeIn(id) {
    const w = S.items[id]; if (!isPiece(w)) { Docs.open(id); return; }
    const z = S.zones[w.zone], t = z && S.tabs[z.tab], page = t && S.pages[t.page]; if (!page) return;
    if (!isHwa(t)) { Canvas.goTo(id); requestAnimationFrame(() => Docs.startText(id)); return; }
    if (Side.mode === 'off') { Docs.open(id); return; }
    goMs(page, t, z.id); Side.show(id, true);
  }
  // 원고 화면의 그 화로(곁이 그 화를 따라옴)
  function goMs(page, t, zid) {
    if (typeof App !== 'undefined' && M.space() !== M.pageSpace(page)) App.setSpace(M.pageSpace(page));   // v9.5 그 작품의 공간(이야기존 · 인풋존)으로
    UI.sv = Object.assign({}, UI.sv || {}, { [page.id]: 'ms' });
    if (Canvas.view() === 'all') UI.view = UI.view0 === 'stream' ? 'stream' : 'tab';
    UI.page = page.id; UI.tab = t.id; if (zid) UI.zone[t.id] = zid; saveUI();
    Canvas.V.streamTab = Canvas.view() === 'stream' ? t.id : null; sigMs = ''; Canvas.select(null);
    jumpZ = zid || null; App.render();
  }
  // 무드보드 · 메모 보드 — 원고의 곁에서(곁을 숨겼거나 원고 화의 것이 아니면 작업대에서 · 작품 내내는 지금 원고 화에서)
  function inSide(id) {
    const w = S.items[id]; if (!w) return; const z = S.zones[w.zone], t = z && S.tabs[z.tab], page = t && S.pages[t.page]; if (!page) return;
    if (Side.mode === 'off') { showOnDesk(id); return; }
    let tt = t, zid = z.id;
    if (!isHwa(t)) {
      const hs = hwaTabs(page); if (!w.pin || !hs.length) { showOnDesk(id); return; }
      const cz = Canvas.curZone(), ct = cz && S.tabs[cz.tab]; tt = ct && isHwa(ct) && ct.page === page.id ? ct : hs[0];
      zid = cz && cz.tab === tt.id ? cz.id : ((M.zonesOf(tt.id)[0] || {}).id || null);
    }
    goMs(page, tt, zid); Side.show(id, false);
  }
  // v8.3 창으로 띄울 때(side.js floatOpen) — 그 위젯의 작품 원고로(원고 화가 하나도 없으면 false) · 원고 화의 것이면 그 화, 아니면 지금(또는 첫) 원고 화
  function msFor(id) {
    const w = S.items[id]; if (!w) return false; const z = S.zones[w.zone], t = z && S.tabs[z.tab], page = t && S.pages[t.page]; if (!page) return false;
    let tt = t, zid = z.id;
    if (!isHwa(t)) { const hs = hwaTabs(page); if (!hs.length) return false; const cz = Canvas.curZone(), ct = cz && S.tabs[cz.tab]; tt = ct && isHwa(ct) && ct.page === page.id ? ct : hs[0]; zid = cz && cz.tab === tt.id ? cz.id : ((M.zonesOf(tt.id)[0] || {}).id || null); }
    goMs(page, tt, zid); return true;
  }
  // 원고 본문 — 그 화의 원고 글 위젯(없으면 새로 — 작업대에는 그 구역의 빈 자리에 ‘원고 카드’로) → id
  function ensureMs(zid) {
    const ex = msOf(zid)[0]; if (ex) return ex.id;
    const z = S.zones[zid]; if (!z) return null; const id = U.uid('w'), p = Canvas.freeSpot(zid, 300, 330);
    tx(null, put => put('items', id, { kind: 'text', ms: 1, zone: zid, x: p.x, y: p.y, w: 300, h: 330, z: M.topZ(zid) + 1, hidden: false, name: '', body: '', createdAt: Date.now(), by: Store.uid || null }), { quiet: true });
    return id;
  }
  // 원고에서 쓰기 — 그 본문(작업대의 원고 카드 · 메뉴) · 그 화(화 보드의 원고 카드 — 없으면 빈 종이에서 새로)
  function openBody(id) {
    const w = S.items[id]; if (!isMs(w)) return; const z = S.zones[w.zone], t = z && S.tabs[z.tab], page = t && S.pages[t.page]; if (!page) return;
    if (!isHwa(t)) { Docs.open(id); return; }   // 원고 탭이 아닌 곳으로 옮겨진 본문 — 창으로
    goMs(page, t, z.id); editSoon(id);
  }
  function openBodyZ(zid) {
    const z = S.zones[zid], t = z && S.tabs[z.tab], page = t && S.pages[t.page]; if (!page) return;
    const ms = msOf(zid)[0]; goMs(page, t, zid);
    if (ms) editSoon(ms.id); else startBody(zid);
  }
  function startBody(zid) { const id = ensureMs(zid); if (!id) return; sigMs = ''; editSoon(id); }
  function editSoon(id) { let n = 0; const go = () => { if (editMs(id)) return; if (n++ < 24) requestAnimationFrame(go); }; requestAnimationFrame(go); }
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
    if (!box) { box = el(`<div class="hwms" role="region" aria-label="${M.ms()}"></div>`); wireMs(box); sigMs = ''; }
    if (nav.nextElementSibling !== box) nav.after(box);
    box.style.setProperty('--hwnav', (nav.hidden ? 0 : Math.max(0, nav.getBoundingClientRect().height - 1)) + 'px');   // 막대는 탭 줄 바로 아래에 붙음(소수점 높이 · 1px 겹쳐 틈 없이 — 굴린 글이 비치지 않게)
    const stream = mode === 'stream', on = tabs.filter(isHwa);
    const all = on.reduce((a, t) => a.concat(M.zonesOf(t.id)), []), one = !!UI.msOne && all.length > 0;
    let fz = null;
    if (one) { const cz = Canvas.curZone(); fz = cz && all.some(z => z.id === cz.id) ? cz.id : (all[0] ? all[0].id : null); }
    const every = one ? hwaTabs(page).reduce((a, t) => a.concat(M.zonesOf(t.id)), []) : all;   // 이 화만의 앞 화 · 다음 화 — 챕터를 넘어(탭 보기여도)
    const struct = JSON.stringify([stream, one, fz, one ? every.map(z => z.id) : 0, page.id, page.name, tabs.map(t => [t.id, t.name, isHwa(t) ? M.zonesOf(t.id).map(z => [z.id, z.name, msOf(z.id).map(w => w.id)]) : 0])]);
    if (struct !== sigMs || !box.childElementCount) { sigMs = struct; buildMs(box, page, tabs, on, all, stream, one, fz, every); }
    paintMs(box, page);
    document.body.classList.add('vb-msv');
    if (typeof Side !== 'undefined') Side.render(box, { page, cur: curMs(box), zones: one ? all.filter(z => z.id === fz) : all });   // v8.2 곁
    if (jumpZ) { const zid = jumpZ; jumpZ = null; requestAnimationFrame(() => { jumpTo(box, zid); holdZ(zid); }); }
  }
  function buildMs(box, page, tabs, on, all, stream, one, fz, every) {
    const N = numMap(page), old = new Map(); $$('.hwms-pc[data-wb]', box).forEach(e => old.set(e.dataset.wb, e));
    const want = new Set(); (one ? all.filter(z => z.id === fz) : all).forEach(z => msOf(z.id).forEach(w => want.add(w.id)));
    { const lid = typeof Docs !== 'undefined' ? Docs.textLive : null; if (lid && old.has(lid) && !want.has(lid)) Docs.stopText(); }   // 고치던 본문이 이 뼈대에서 빠지면 저장하고 끝
    const k = keepSel(box), cv = $('#st-canvas'), top = cv ? cv.scrollTop : 0;
    const keepSide = $$(':scope > .hwms-body > .sd-col, :scope > .hwms-body > .sd-layer', box);   // 곁은 그대로 옮겨 씀(카드 · 편집기 · 굴림)
    const multi = stream && on.length > 1;
    const chip = z => `<button type="button" class="hwms-chip" data-hz="${esc(z.id)}" title="${N.get(z.id)}화로 — 우클릭 = 이 화 ${M.ms()} 복사"><span>${N.get(z.id)}화</span><small></small></button>`;
    const chips = multi ? on.map(t => `<button type="button" class="hwms-cl" data-tab="${esc(t.id)}" title="‘${esc(t.name)}’ 챕터로">${esc(short(t.name, 10))}</button>${M.zonesOf(t.id).map(chip).join('')}`).join('') : all.map(chip).join('');
    const bar = `<div class="hwms-bar"><span class="hwms-tt">${esc(stream ? page.name : (tabs[0] ? tabs[0].name : ''))} ${M.ms()}</span><span class="hwms-chips">${chips}</span><span class="seg hwms-one" role="group" aria-label="${M.ms()} 보기"><button type="button" data-one="0" aria-pressed="false" title="화를 전부 이어서 — 굴려 읽기">전부</button><button type="button" data-one="1" aria-pressed="false" title="쓰는 화 한 장만 — 앞 화 · 다음 화로 넘기기">이 화만</button></span><button type="button" class="hwms-copy" title="지금 화의 ${M.ms()}를 복사 — 연재처에 붙여넣기 · 옆 ↓ = 고르기(챕터 전부 · 작품 전부)">${ic('copy')}<span>${M.ms()} 복사</span></button><button type="button" class="hwms-cpm" title="${M.ms()} 복사 — 고르기" aria-label="${M.ms()} 복사 고르기">${ic('down')}</button><button type="button" class="sd-btn" aria-pressed="false">${ic('side')}<span>곁</span><i></i></button><button type="button" class="sd-btm" title="곁 모양 — 오른쪽 곁 칸 · 바깥에 자유롭게 · 숨기기" aria-label="곁 모양 고르기">${ic('down')}</button></div>`;
    const hwa = z => {
      const ms = msOf(z.id), sub = subOf(z);
      const body = ms.length ? ms.map((w, i) => `${i ? '<div class="hwms-sep" aria-hidden="true"></div>' : ''}<div class="hwms-pc" data-wb="${esc(w.id)}"></div>`).join('')
        : `<button type="button" class="hwms-blank" data-hz="${esc(z.id)}" title="누르면 ${N.get(z.id)}화의 ${M.ms()}를 바로 써요"><b>빈 종이</b><span>누르면 ${N.get(z.id)}화를 바로 써요 — 써 둔 조각글은 곁에 메모로 있어요</span></button>`;
      return `<section class="hwms-hwa" data-hz="${esc(z.id)}"><h2 class="hwms-h" tabindex="0" title="화 — 누르면 지금 화 · 두 번 누르면 부제 · 우클릭 메뉴"><span class="no">${N.get(z.id)}화</span>${sub ? `<span class="sub"> · ${esc(sub)}</span>` : ''}</h2><div class="meta"><button type="button" class="st-chip" data-zst="${esc(z.id)}" title="이 화의 상태 — 누르면 고르기(초안 · 쓰는 중 · 다듬는 중 · 완성)"></button><span class="n"></span><div class="hw-bar"><i></i><em></em></div></div>${body}</section>`;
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
    box.innerHTML = bar + `<div class="hwms-body"><div class="hwms-sheets">${sheets || `<p class="hwms-none">${M.ms()} 탭이 없어요.</p>`}</div></div>`;
    { const bd = $('.hwms-body', box); keepSide.forEach(x => bd.appendChild(x)); }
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
    $$('.hwms-ch', box).forEach(h => { const t = S.tabs[h.dataset.tab]; if (!t) return; const zs = M.zonesOf(t.id); const s = `${rangeOf(t, N)} · ${M.ms()} ${fmt(zs.reduce((n, z) => n + sumOf(z.id), 0))}자`, m = $('.m', h); if (m.textContent !== s) m.textContent = s; });
    $$('.hwms-hwa', box).forEach(sec => {
      const z = S.zones[sec.dataset.hz]; if (!z) return; const sum = sumOf(z.id), g = goalOf(page, z);
      const s = `${fmt(sum)} / ${fmt(g)}자(공백 포함)${z.goal ? ' · 이 화 목표' : ''}`, n = $('.meta .n', sec); if (n.textContent !== s) n.textContent = s;
      const st = zstOf(z), ch = $('.meta [data-zst]', sec); if (ch && ch.dataset.s !== st) { ch.dataset.s = st; ch.className = 'st-chip ' + st; ch.textContent = ST[st]; }
      paintBar($('.meta .hw-bar', sec), sum, g); sec.classList.toggle('cur', sec.dataset.hz === cz);
    });
    $$('.hwms-pc[data-wb]', box).forEach(e => {
      const w = S.items[e.dataset.wb]; if (!w) return; e.classList.toggle('sel', sel === w.id);
      if (e._seen) Docs.paintText(e, w);
      else { const h = $('.wbw-ed', e); if (h && !h._ed && h.textContent !== (w.body || '')) h.textContent = w.body || ''; }   // 아직 안 보인 것은 글만
    });
    $$('.hwms-end .t', box).forEach(t0 => { const t = S.tabs[t0.closest('.hwms-paper').dataset.tsec]; if (!t) return; const zs = M.zonesOf(t.id); const s = `${t.name} 끝 · 화 ${zs.length} · ${M.ms()} ${fmt(zs.reduce((n, z) => n + sumOf(z.id), 0))}자`; if (t0.textContent !== s) t0.textContent = s; });
  }
  const paintMsSel = box => { const sel = Canvas.V.sel; $$('.hwms-pc', box).forEach(e => e.classList.toggle('sel', e.dataset.wb === sel)); };
  const paintMsChips = box => { const cz = curMs(box); $$('.hwms-chip', box).forEach(c => c.classList.toggle('on', c.dataset.hz === cz)); $$('.hwms-hwa', box).forEach(s => s.classList.toggle('cur', s.dataset.hz === cz)); const on = $('.hwms-chip.on', box), row = $('.hwms-chips', box); if (on && row && row.scrollWidth > row.clientWidth) { const l = on.offsetLeft - row.offsetLeft; if (l < row.scrollLeft || l + on.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollLeft = Math.max(0, l - 40); } };
  // 머리 · 탭 줄 · 원고 막대 아래로 보이게(top = 맨 위로)
  function revealMs(e, top) {
    const cv = $('#st-canvas'), bar = $('#st-inner .hwms-bar'); if (!e || !cv) return;
    const lim = (bar ? bar.getBoundingClientRect().bottom : cv.getBoundingClientRect().top) + 14, r = e.getBoundingClientRect(), bot = cv.getBoundingClientRect().bottom - 24;
    if (top || r.top < lim || r.top > bot - 80) cv.scrollTop += r.top - lim;
  }
  function revealTop(e) { const cv = $('#st-canvas'); if (!e || !cv) return; const r = e.getBoundingClientRect(), q = cv.getBoundingClientRect(); const head = $('#st-inner .wbnav.wbn-a:not([hidden])') || $('#st-inner .carhead'); const lim = (head ? head.getBoundingClientRect().bottom : q.top) + 8; if (r.top < lim || r.top > q.bottom - 120) cv.scrollTop += r.top - lim; }
  // v8.7 지금 화(작가 12/18 21:22 ‘화면은 원고 끝에서 멈추게’ — 바닥 여백을 없애, 끝자락의 짧은 화는 막대까지 못 올라오고 · 짧은 원고는 아예 굴러가지 않음):
  //   ① 쓰고 있는 화(원고 본문을 고치는 중 · 그 화가 화면에 보이면) ② 고른 화(칩 · 화 머리 · 빈 종이 · 그 화의 글을 누름 — 사람이 120px 넘게 굴리기 전까지)
  //   ③ 전처럼 굴린 자리(막대에 닿은 화 · 끝까지 굴렸으면 마지막 화). 곁 · ＋ 위젯 · 칩이 그 화를 따라감(onScroll)
  let hold = null;
  const limOf = (box, cv) => { const bar = $('.hwms-bar', box); return (bar ? bar.getBoundingClientRect().bottom : cv.getBoundingClientRect().top) + 40; };
  function posCur(box, lim) {   // 굴린 자리의 화 — 챕터의 첫 화는 종이 맨 위부터(탭 줄 따라가기 · canvas.js topTab과 같은 셈)
    let cur = null;
    for (const s of $$('.hwms-hwa', box)) { const sh = s.parentElement, first = $('.hwms-hwa', sh) === s; if ((first ? sh : s).getBoundingClientRect().top <= lim) cur = s.dataset.hz; else break; }
    if (!cur) { const f = $('.hwms-hwa', box); cur = f ? f.dataset.hz : null; }
    return cur;
  }
  function holdZ(zid) { const cv = $('#st-canvas'); hold = zid && cv && !UI.msOne ? { z: zid, top: cv.scrollTop } : null; }
  const secOf = (box, zid) => (zid ? $(`.hwms-hwa[data-hz="${CSS.escape(zid)}"]`, box) : null);
  const seenSec = (s, cv, lim) => { if (!s) return false; const r = s.getBoundingClientRect(); return r.bottom > lim - 32 && r.top < cv.getBoundingClientRect().bottom - 8; };
  const liveZ = () => { const id = typeof Docs !== 'undefined' ? Docs.textLive : null, w = id && S.items[id]; return w && w.ms ? w.zone : null; };   // 쓰고 있는 화
  function pickHwa(box, hz) { holdZ(hz); const cz = Canvas.curZone(); if (cz && cz.id === hz) return; Canvas.setZone(hz); paintMsChips(box); if (typeof Side !== 'undefined') Side.follow(box, hz); }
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
    Canvas.setZone(zid); if (box) { jumpTo(box, zid); holdZ(zid); if (typeof Side !== 'undefined') Side.follow(box, zid); }
  }
  function wireMs(box) {
    box.addEventListener('click', ev => {
      const t = ev.target; if (t.closest('.sd-col, .sd-layer')) return;   // 곁은 제 손길(side.js)
      const one = t.closest('.hwms-one button'); if (one) { setOne(one.dataset.one === '1'); return; }
      if (t.closest('.hwms-copy')) { const z = curMs(box); copyMs(z ? [z] : []); return; }
      if (t.closest('.hwms-cpm')) { const r = t.closest('.hwms-cpm').getBoundingClientRect(); copyMenu(r.left - 150, r.bottom + 4); return; }
      const sb = t.closest('.sd-btn'); if (sb) { Side.btn(sb); return; }
      const sm = t.closest('.sd-btm'); if (sm) { const r = sm.getBoundingClientRect(); Side.modeMenu(Math.max(8, r.right - 230), r.bottom + 4); return; }
      const ch = t.closest('.hwms-chip'); if (ch) { goZone(ch.dataset.hz); return; }
      const cl = t.closest('.hwms-cl'); if (cl) { const zs = M.zonesOf(cl.dataset.tab); if (zs[0]) goZone(zs[0].id); return; }
      const go = t.closest('[data-go]'); if (go) { goZone(go.dataset.go); return; }
      const hn = t.closest('[data-hwon]'); if (hn) { setHwa(hn.dataset.hwon, true); return; }
      const ah = t.closest('.hwms-addh'); if (ah) { addHwa(ah.dataset.tab); return; }
      const zs = t.closest('[data-zst]'); if (zs) { const r = zs.getBoundingClientRect(); zstMenu(zs.dataset.zst, r.left, r.bottom + 4); return; }
      const bl = t.closest('.hwms-blank'); if (bl) { Canvas.setZone(bl.dataset.hz); holdZ(bl.dataset.hz); startBody(bl.dataset.hz); return; }
      const h = t.closest('.hwms-h'); if (h) { const hz = h.closest('.hwms-hwa').dataset.hz; Canvas.setZone(hz); holdZ(hz); paintMsChips(box); if (typeof Side !== 'undefined') Side.follow(box, hz); return; }
      const sec = t.closest('.hwms-hwa') || (ev.composedPath ? ev.composedPath().find(n => n.classList && n.classList.contains('hwms-hwa')) : null);   // 글을 누르면 편집기가 그 줄을 새로 그려 t가 떨어져 나감 — 눌린 길(composedPath)에서 화를 찾음
      if (sec && sec.isConnected && !UI.msOne) { pickHwa(box, sec.dataset.hz); return; }   // v8.7 그 화의 글(종이)을 누르면 그 화가 지금 화
      const hd = t.closest('.hwms-ch'); if (hd && Canvas.view() === 'stream') Canvas.adoptTab(hd.dataset.tab);
    });
    box.addEventListener('dblclick', ev => {
      const t = ev.target; if (t.closest('.sd-col, .sd-layer')) return;
      const h = t.closest('.hwms-h'); if (h) { Canvas.renameZone(h.closest('.hwms-hwa').dataset.hz); return; }
      const hd = t.closest('.hwms-ch'); if (hd) Canvas.renameTab(hd.dataset.tab);
    });
    const ctx = (ev, x, y) => {
      const t = ev.target; if (!t || !t.closest || t.closest('.sd-col, .sd-layer')) return false;
      const h = t.closest('.hwms-h, .hwms-blank'); if (h) { colMenu(h.closest('.hwms-hwa').dataset.hz, x, y); return true; }
      const hd = t.closest('.hwms-ch'); if (hd) { Canvas.tabMenu(hd.dataset.tab, x, y); return true; }
      const ch = t.closest('.hwms-chip'); if (ch) { copyMs([ch.dataset.hz]); return true; }
      const pc = t.closest('.hwms-pc'); if (pc && (typeof Docs === 'undefined' || Docs.textLive !== pc.dataset.wb)) { Canvas.select(pc.dataset.wb, false); paintMsSel(box); bodyMenu(pc.dataset.wb, x, y); return true; }   // 고치는 중이면 브라우저 메뉴(맞춤법 등) 그대로
      return false;
    };
    box.addEventListener('contextmenu', ev => { if (ctx(ev, ev.clientX, ev.clientY)) ev.preventDefault(); });
    U.longPress(box, ev => { ctx(ev, ev.clientX, ev.clientY); });
    box.addEventListener('keydown', ev => {
      const t = ev.target; if (!t || !t.classList) return;
      if (t.classList.contains('hwms-h') && ev.key === 'Enter') { ev.preventDefault(); Canvas.setZone(t.closest('.hwms-hwa').dataset.hz); paintMsChips(box); return; }
      // 본문 끝에서 ↓ · 처음에서 ↑ — 다음 · 앞 화로 이어 씀(빈 종이면 거기서 새로)
      if (ev.defaultPrevented || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey || (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp')) return;   // 한글 조합 중에는 그대로
      const pc = t.closest && t.closest('.hwms-pc'); if (!pc || typeof Docs === 'undefined' || Docs.textLive !== pc.dataset.wb) return;
      const down = ev.key === 'ArrowDown'; if (!atEdge(pc, down)) return;
      const list = $$('.hwms-pc[data-wb], .hwms-blank', box), nx = list[list.indexOf(pc) + (down ? 1 : -1)]; if (!nx) return;
      ev.preventDefault(); hop(nx, down);
      { const sec = nx.closest('.hwms-hwa'); if (sec && !UI.msOne) pickHwa(box, sec.dataset.hz); }   // v8.7 화살표로 넘어간 화가 지금 화
    });
  }
  // 커서가 그 본문의 마지막 줄(↓) · 첫 줄(↑)에 있나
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
    if (nx.classList.contains('hwms-blank')) { if (down) { Canvas.setZone(nx.dataset.hz); startBody(nx.dataset.hz); } return; }   // 다음 화가 빈 종이 — 거기서 새로
    const id = nx.dataset.wb; revealMs(nx);
    if (!down) { Docs.startText(id); return; }   // 앞 화 — 끝에
    const f = $('.bt', nx) || $('.wbw-b', nx), r = f.getBoundingClientRect();
    Docs.startText(id, r.left + 1, r.top + Math.min(10, r.height / 2));   // 다음 화 — 첫 줄 처음에
  }
  // 원고 본문 메뉴(글 우클릭 — 고치는 중이 아닐 때)
  async function bodyMenu(id, x, y) {
    const w = S.items[id]; if (!w) return; const z = S.zones[w.zone]; if (!z) return;
    const r = await U.menu([{ header: textName(w) }, { id: 'write', label: '여기서 쓰기', icon: 'edit', hint: '글을 누르기' }, { id: 'big', label: '창으로 크게 쓰기', icon: 'full' }, { id: 'copy', label: `이 화 ${M.ms()} 복사`, icon: 'copy' }, 'sep', { id: 'hw', label: '화 보드에서 보기', icon: 'book' }, { id: 'desk', label: '작업대에서 보기', icon: 'tools' }], x, y);
    if (r === 'write') editMs(id);
    else if (r === 'big') { if (Docs.textLive === id) await Docs.stopText(); Docs.open(id); }
    else if (r === 'copy') copyMs([z.id]);
    else if (r === 'hw') { Canvas.setZone(z.id); setView('hwa'); }
    else if (r === 'desk') showOnDesk(id);
  }
  // 굴리는 동안 지금 화(원고 막대 바로 아래에 닿은 화) — 칩 · 지금 화(＋ 위젯 · 상자 ‘전부 n화에’도 그 화로) · 곁도 그 화로
  let spy = 0;
  function onScroll() {
    spy = 0; const box = $('#st-inner .hwms'), cv = $('#st-canvas'); if (!box || !cv || UI.msOne) return;
    const lim = limOf(box, cv); let cur = null;
    { const lz = liveZ(); if (lz && seenSec(secOf(box, lz), cv, lim)) { cur = lz; holdZ(lz); } }   // v8.7 쓰는 화가 보이는 동안은 그 화(글이 늘어 화면이 따라 내려가도)
    if (!cur && hold) { if (Math.abs(cv.scrollTop - hold.top) <= 120 && secOf(box, hold.z)) cur = hold.z; else hold = null; }   // v8.7 고른 화 — 사람이 굴려 옮기기 전까지
    if (!cur) {
      cur = posCur(box, lim);
      if (cv.scrollTop > 0 && cv.scrollTop + cv.clientHeight >= cv.scrollHeight - 2) { const all = $$('.hwms-hwa', box); if (all.length) cur = all[all.length - 1].dataset.hz; }   // v8.2 끝까지 굴렸으면 마지막 화(짧은 화 — 맨 아래 화가 막대까지 못 올라옴 · 작업대 탭 따라가기와 같게)
    }
    const cz = Canvas.curZone(); if (cur && (!cz || cz.id !== cur)) { Canvas.setZone(cur); if (typeof Side !== 'undefined') Side.follow(box, cur); }
    const on = $('.hwms-chip.on', box); if (!on || on.dataset.hz !== cur) paintMsChips(box);
  }
  async function copyMenu(x, y) {
    const page = Canvas.curPage(); if (!page) return; const box = $('#st-inner .hwms'), cz = box ? curMs(box) : null;
    const t = (cz && S.zones[cz] && S.tabs[S.zones[cz].tab]) || Canvas.curTab(page); if (!t || !isHwa(t)) return;
    const N = numMap(page), zs = M.zonesOf(t.id), on = hwaTabs(page), sumZ = ids => ids.reduce((n, id) => n + sumOf(id), 0);
    const items = [{ header: `${M.ms()} 복사` }, ...zs.map(z => ({ id: 'z:' + z.id, label: `${N.get(z.id)}화${subOf(z) ? ' · ' + short(subOf(z), 14) : ''}`, hint: `${fmt(sumOf(z.id))}자`, on: cz === z.id })), 'sep', { id: 'tab', label: `‘${short(t.name, 12)}’ 전부`, hint: `${fmt(sumZ(zs.map(z => z.id)))}자` }];
    const allIds = on.reduce((a, x) => a.concat(M.zonesOf(x.id).map(z => z.id)), []);
    if (on.length > 1) items.push({ id: 'all', label: `‘${short(page.name, 12)}’ 전부 — 챕터 ${on.length}`, hint: `${fmt(sumZ(allIds))}자` });
    const r = await U.menu(items, x, y); if (!r) return;
    if (r === 'tab') copyMs(zs.map(z => z.id), true);
    else if (r === 'all') copyMs(allIds, true, true);
    else if (r.startsWith('z:')) copyMs([r.slice(2)]);
  }
  // 원고 글 — 화마다 본문(원고 글 위젯 — 둘 이상이면 빈 줄 하나로 이음 · 화 제목은 여럿일 때만 · 챕터 전부면 챕터 이름 줄도)
  async function msText(zids, heads, chap) {
    let last = null; const out = [];
    try { await Docs.ready(); } catch (e) { /* 글만 */ }
    for (const zid of zids) {
      const z = S.zones[zid]; if (!z) continue; const parts = [];
      for (const w of msOf(zid)) {
        let t = w.body || '';
        try { const b = await Docs.textBody(w.id); if (b && Array.isArray(b.blocks)) t = Editor.plain(b.blocks); } catch (e) { t = w.body || ''; }
        t = String(t || '').replace(/\r\n?/g, '\n').trim(); if (t) parts.push(t);
      }
      let s = ''; if (chap && z.tab !== last) { const t = S.tabs[z.tab]; s += `${t ? t.name : ''}\n\n`; last = z.tab; }
      out.push(s + (heads ? `${hwaName(zid)}\n\n` : '') + parts.join('\n\n'));
    }
    return out.join('\n\n\n');
  }
  async function copyMs(zids, heads, chap) {
    zids = (zids || []).filter(z => S.zones[z]); if (!zids.length) { U.toast('복사할 화가 없어요', 2400); return; }
    const t = await msText(zids, heads || zids.length > 1, chap), n = countText(t.replace(/\n/g, ''));
    if (!zids.some(z => sumOf(z) > 0) || !t.trim()) { U.toast(`이 화에는 아직 ${M.ms()}가 없어요`, 2400); return; }
    const z0 = S.zones[zids[0]], t0 = z0 && S.tabs[z0.tab], pg = t0 && S.pages[t0.page];
    const what = chap ? `${pg ? pg.name : ''} 전부(챕터 ${new Set(zids.map(z => S.zones[z].tab)).size} · 화 ${zids.length})` : zids.length > 1 ? `${t0 ? t0.name : ''} 전부(화 ${zids.length})` : hwaName(zids[0]);
    try { await navigator.clipboard.writeText(t); U.toast(`${M.ms()}를 복사했어요 — ${what} · ${fmt(n)}자`, 3600); }
    catch (e) { U.dialog({ title: `${M.ms()} — ${what}`, text: '이 브라우저는 바로 복사를 막았어요. 아래 글을 골라 복사하세요(Ctrl+A → Ctrl+C).', fields: [{ id: 't', label: `${M.ms()}`, type: 'textarea', rows: 12, value: t }], ok: '닫기' }); }
  }

  /* ---------- v8.2 원고에 넣기 — 쓰던 자리(커서) · 끌어 놓은 자리(블록 사이) · 그 화 원고 끝 ----------
     조각글(곁의 ‘원고에 넣기’ · 끌기 · 메뉴) · 메모 보드의 줄(‘넣기’). 커서가 있으면 편집기의 붙여넣기(되돌리기는 편집기 Ctrl+Z) ·
     아니면 본문에 블록으로(조각글은 서식째) — 되돌리기 한 번(본문 + 넣음 표). 넣은 조각글은 used { z, at } = ‘✓ 원고에 넣음 · n화’(조각글은 그대로 곁에). */
  function targetZone(o) {
    if (o.zid && S.zones[o.zid]) return o.zid;
    const src = o.src && S.items[o.src]; if (src && !src.pin) { const z = S.zones[src.zone]; if (z && isHwa(S.tabs[z.tab])) return z.id; }   // 조각글 — 제 화
    const box = $('#st-inner .hwms'), z = box ? curMs(box) : null; if (z) return z;   // 원고 화면 — 지금 화
    const pz = pieceZone(); return pz ? pz.id : null;
  }
  function markUsed(src, zid) { const w = src && S.items[src]; if (!w || !isPiece(w)) return null; const nw = Object.assign({}, w, { used: { z: zid || null, at: Date.now() } }); Store.write('items', src, nw); return nw; }
  async function insertText(what0, o = {}) {
    const isB = Array.isArray(what0), text = isB ? '' : String(what0 || '').replace(/\r\n?/g, '\n').replace(/^\n+|\s+$/g, '');
    if (!isB && !text.trim()) { U.toast('넣을 글이 없어요', 2200); return false; }
    const what = o.what || '글';
    if (o.at !== 'block' && !isB && typeof Side !== 'undefined') {
      const lid = Side.pasteAtCaret(text);
      if (lid) { const lw = S.items[lid]; markUsed(o.src, lw && lw.zone); U.toast(`${what}${eulOf(what)} 쓰던 자리에 넣었어요 — 편집기에서 Ctrl+Z로 되돌려요`, 3200); return true; }
    }
    const zid = targetZone(o); if (!zid) { U.toast(`넣을 ${M.ms()} 화가 없어요 — ${M.ms()} 탭의 화를 열고 다시 눌러 주세요`, 3600); return false; }
    let id = o.ms && isMs(S.items[o.ms]) ? o.ms : ((msOf(zid)[0] || {}).id || null);
    if (!id) id = ensureMs(zid); if (!id) return false;
    const srcPrev = o.src && S.items[o.src] ? jcopy(S.items[o.src]) : null;
    const r = await Docs.insertText(id, o.at === 'block' ? (o.after || null) : null, isB ? what0 : text);
    if (!r) { U.toast(`${M.ms()}에 넣지 못했어요`, 3000); return false; }
    const srcNext = markUsed(o.src, zid);
    const where = o.at === 'block' ? (o.after === '^' ? '맨 앞' : o.after ? '그 자리' : '끝') : '끝';
    Undo.stack.push({ label: `${what} → ${hwaName(zid)} ${M.ms()}`, fn: async () => { await Docs.setBlocks(id, r.prev); if (srcPrev) Store.write('items', srcPrev.id, srcPrev); }, redo: async () => { await Docs.setBlocks(id, r.next); if (srcNext) Store.write('items', srcNext.id, srcNext); } });
    if (Undo.stack.length > Undo.max) Undo.stack.shift(); Undo.redo.length = 0;
    U.toast(`${what}${eulOf(what)} ${hwaName(zid)} ${M.ms()} ${where}에 넣었어요`, 3600, { label: '되돌리기', fn: undo });
    flashBlocks(id, r.ids);
    return true;
  }
  // 조각글 넣기 — 커서가 있으면 그 자리에 글로 · 아니면 본문에 서식째(블록)
  async function insertPiece(id, o = {}) {
    const w = S.items[id]; if (!isPiece(w)) return false;
    if (Docs.textLive === id) await Docs.stopText();
    const cur = S.items[id], what = `‘${short(nameOf(cur), 14)}’`;
    if (!String(cur.body || '').trim()) { U.toast('비어 있는 조각글이에요 — 먼저 써 주세요', 2600); return false; }
    if (o.at !== 'block' && typeof Side !== 'undefined' && Side.pasteAtCaret) { const lid = Side.pasteAtCaret(String(cur.body || '').replace(/\s+$/, '')); if (lid) { markUsed(id, (S.items[lid] || {}).zone); U.toast(`${what}${eulOf(what)} 쓰던 자리에 넣었어요 — 편집기에서 Ctrl+Z로 되돌려요`, 3200); return true; } }
    let blocks = null; try { const b = await Docs.textBody(id); if (b && Array.isArray(b.blocks) && b.blocks.length) blocks = b.blocks; } catch (e) { blocks = null; }
    return insertText(blocks || String(cur.body || ''), Object.assign({}, o, { src: id, what, at: 'block', after: o.at === 'block' ? o.after : null }));
  }
  function flashBlocks(id, ids) {
    if (!ids || !ids.length) return; let n = 0;
    const go = () => { const es = ids.map(b => $(`#st-inner .hwms-pc[data-wb="${CSS.escape(id)}"] .blk[data-id="${CSS.escape(b)}"]`)).filter(Boolean); if (!es.length) { if (n++ < 40) requestAnimationFrame(go); return; } es.forEach(e => { e.classList.remove('sd-flash'); void e.offsetWidth; e.classList.add('sd-flash'); }); es[0].scrollIntoView({ block: 'nearest' }); };
    requestAnimationFrame(go);
  }
  document.addEventListener('scroll', ev => { if (ev.target && ev.target.id === 'st-canvas' && !spy && $('#st-inner .hwms')) spy = requestAnimationFrame(onScroll); }, { capture: true, passive: true });

  return { typedMs, zName, GOAL, ST, SVN, isSeed, isPiece, isMs, isHwa, countOf, countText, counter, stOf, textName, nameOf, dress, stMenu, setSt, stItem, onMenu, menuItems, topItem, isFam,
    seedDest, pickSeedDest, inspire, inspireMenu, addSeedText, goTo, edit, open,
    render, onPlace, setHwa, tabItem, onTabMenu, elOf, shown, addPiece, attach, attachMenu, addHwa, cardsOf, listOf, piecesOf, msOf, sumOf, goalOf, place, nudge, moveTo,
    pageView, viewOf, curView, viewName, pieceZone, setView, paintView, cstat, newTabExtra, numMap, hwaNo, hwaName, writeIn, inSide, editMs, setOne, goZone,
    openMs, openBody, openBodyZ, startBody, ensureMs, closeMs, copyMs, msText, zstOf, setZst, zstMenu, insertText, insertPiece, showOnDesk, fillMsCard, paintMsCard, msFor,
    get ms() { const p = Canvas.curPage(), t = p && Canvas.curTab(p); return t && viewOf(t) === 'ms' ? { tab: t.id, zone: (Canvas.curZone() || {}).id || null } : null; } };
})();
