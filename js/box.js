/* ============================================================
   box.js · 상자 — 나중에 놓을 것을 모아 두는 오른쪽 가장자리 서랍(폰 · 나중에 놓을 것). 줄을 끌어 구역에 놓으면 그 위젯.
     v2.3: 어디서나 Ctrl+V(글 칸이 아니면)는 캔버스에 바로(Canvas.pasteAt) — 구역이 없을 때만 상자. 상자 칸에 붙여넣은 것은 상자.
     v4.8 여러 개 고르기(작가 12/10 14:44 ‘잘못해서 재생목록을 가져와버릴 때가 있어 — 다중선택 후 지우기 · PC · 폰 둘 다’): 머리의 ☑(또는 줄 메뉴 · 상자 메뉴 · PC는 Ctrl · Shift+누르기)
       → 줄을 눌러 고르고(Shift+누르기 = 사이의 줄도) 아래 ‘n개 빼기’. ‘전부’ · ‘같이 담은 n개’(그 줄과 한꺼번에 담긴 것 — 재생목록) · ‘끝’(Esc). 빼기는 되돌리기 한 번.
       담은 직후 알림에도 ‘되돌리기’(잘못 담은 재생목록을 바로 물림).
     v7.1 상자 칸에 사이트 주소 · 치는 중에는 사이트 주소를 받지 않음(붙여넣기 · Enter · 한꺼번에 12자 넘게 들어온 글만 — 치다 만 주소가 놓이지 않게).
     v7.2 상자에 무엇이든(작가 12/15 16:08 건의 ‘상자에도 기사나 사이트 등 영상 외의 요소 — 텍스트로만 된 메모도, 이미지도 · 스크랩존과 추후 만들 이야기존’):
       줄 갈래 넷 — 영상(vid · 전과 같음) · 링크(kind 'link' · url · title · desc · image · icon) · 글(kind 'text' · body) · 그림(kind 'image' · blob · name · iw · ih · ow · oh)
       — 판의 위젯과 같은 칸 이름이라 놓을 때 그대로 위젯이 된다(widgetOf). v7.1의 ‘사이트 주소 → 스크랩존에 바로’는 → 상자의 링크 줄로(폰 공유는 그대로 스크랩존 — share.js).
       상자 칸: 링크(영상 · 사이트)는 붙이면 바로 · 링크 없는 글은 붙여넣기 · Enter(한글 조합 중 Enter는 조합이 끝난 뒤) → 글 줄 · 그림은 붙여넣기 · 상자에 끌어 놓기 · ‘그림’ 단추.
       놓기: 영상함 판은 영상 · 글만(v2.6 ‘영상함 판은 영상’ · 글 위젯은 두 공간 다) — 링크 · 그림 줄은 상자에 그대로(알림) · 스크랩존 판은 다. 섞여도 한 되돌리기(putEntries의 also).
       영상함 판의 Ctrl+V가 사이트 주소면 알림에 ‘상자에 담기’ · ‘스크랩존에 놓기’(v7.1 더한 것에 더함) · 그림이면 ‘상자에 담기’.
       뺀 그림 줄의 그림은 정리 표(gone)에 — 하루 뒤 아무도 안 쓰면 저장소에서도(되돌리면 상자 줄이 다시 씀 — scrap.js sweep이 상자의 그림 줄도 셈).
   ============================================================ */
Icons.UI.picks = '<rect x="4" y="4" width="16" height="16" rx="3.6"/><path d="M8.4 12.3l2.6 2.6 4.8-5.2"/>';   // v4.8 여러 개 고르기(작가 icons.js에 없는 이름 — 같은 선 굵기 · 둥근 끝)
const Box = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const host = () => $('#vbx');
  const fmtAt = ts => { const d = new Date(ts || 0), n = new Date(); const same = d.getFullYear() === n.getFullYear(); return `${same ? '' : d.getFullYear() + '/'}${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  let built = false, ta = null;
  let seedOn = false;   // v8.0 영감 쓰는 중(상자 칸)
  const PH = '링크 · 글 · 그림을 붙여넣으세요 — 글은 쓰고 Enter(줄 바꿈은 Shift+Enter)', PHS = '떠오른 것을 쓰고 Enter — 영감 카드로 담겨요(Esc = 그만)';
  function seedMode(on) { seedOn = !!on; const h = host(); if (!h || !ta) return; const box = $('.vbx-paste', h), b = $('[data-seed]', h); if (box) box.classList.toggle('vbx-seeding', seedOn); if (b) { b.classList.toggle('on', seedOn); b.setAttribute('aria-pressed', String(seedOn)); } ta.placeholder = seedOn ? PHS : PH; }
  let pk = null;   // v4.8 고르는 중이면 { ids: Set, last: 마지막에 고른 줄 }
  const GAP = 2000;   // 같이 담은 것 = 담긴 때가 이 안에서 줄줄이 이어진 줄(재생목록 · 꾸러미는 한 번에 담겨 몇 ms 차이)

  /* ---------- v7.2 줄의 갈래 · 이름 ---------- */
  const typeOf = b => (!b ? '' : b.kind === 'seed' ? 'seed' : b.vid ? 'video' : b.kind === 'link' || b.kind === 'text' || b.kind === 'image' ? b.kind : 'video');   // v8.0 seed = 영감 카드(글 body · 영상이면 sv 영상 id · st 시각 — vid가 아니라 영상 줄로 세지 않음)
  const tFmt = t => (typeof VTime !== 'undefined' ? VTime.fmt(t || 0) : String(t || 0));
  const firstLine = t => String(t || '').split('\n').map(x => x.trim()).find(Boolean) || '';
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  function nameOf(b) {
    const k = typeOf(b);
    if (k === 'link') return Scrap.title(b);
    if (k === 'text') return cut(firstLine(b.body), 60) || '메모';
    if (k === 'seed') return cut(firstLine(b.body), 60) || (b.sv ? `영감 · ${cut(b.title || '영상', 40)}` : '영감');
    if (k === 'image') return b.name || '그림';
    return b.title || `제목 없음 · ${b.vid || ''}`;
  }
  const said = b => (typeOf(b) === 'video' ? b.title || b.vid : nameOf(b));   // 알림 속 이름(영상은 전처럼 제목 · 없으면 영상 id)
  function namesOf(b) {   // 찾기(find.js)의 이름 · 다른 칸
    const k = typeOf(b);
    if (k === 'link') return { names: [Scrap.title(b)], aliases: [Scrap.hostOf(b.url || ''), b.desc || ''] };
    if (k === 'text') return { names: [firstLine(b.body)], aliases: [b.body || ''] };
    if (k === 'seed') return { names: [firstLine(b.body) || '영감'], aliases: [b.body || '', b.title || '', b.channel || ''] };
    if (k === 'image') return { names: [b.name || ''], aliases: [] };
    return { names: [b.title || ''], aliases: [b.channel || ''] };
  }
  const KLAB = { video: '영상', link: '링크', text: '글', image: '그림', seed: '영감 카드' };
  const tally = rows => { const n = {}; rows.forEach(b => { const k = typeOf(b); n[k] = (n[k] || 0) + 1; }); return ['video', 'link', 'text', 'image', 'seed'].filter(k => n[k]).map(k => `${KLAB[k]} ${n[k]}개`).join(' · '); };
  // 그 구역에 놓을 수 있나 — 영상함 판은 영상 · 글만 · 스크랩존 판(· 나중 이야기존)은 다
  const zoneSpace = zid => { const z = S.zones[zid], t = z && S.tabs[z.tab], p = t && S.pages[t.page]; return p ? M.pageSpace(p) : M.space(); };
  const canIn = (b, zid) => { const k = typeOf(b), sp = zoneSpace(zid); return k === 'seed' || k === 'video' || k === 'text' || M.wide(sp); };   // 링크 · 그림은 넓은 판(스크랩존 · 이야기존) · v9.7 영감 카드는 어느 판에나(작가 12/23 — 예전에는 이야기존만)
  const onlyIn = rows => { const s = rows.filter(b => typeOf(b) === 'seed'), o = rows.filter(b => typeOf(b) !== 'seed'); return [o.length ? `${tally(o)}는 스크랩존 · 이야기존 판에만 놓여요` : '', s.length ? `${tally(s)}는 여기에 놓지 못했어요` : ''].filter(Boolean).join(' · ') + ' — 상자에 그대로 둠'; };
  const siteLinks = t => (typeof Scrap !== 'undefined' ? Scrap.readText(t, '', '').links : []);

  function build() {
    const h = host(); if (!h || built) return; built = true;
    h.innerHTML = `<div class="vbx-h"><span class="vbx-ic">${Icons.svg('drawer', 'ic')}</span><b>상자</b><span class="vbx-n"></span><span class="sp"></span><button type="button" class="wbl-b vbx-pkb" data-pick aria-pressed="false" title="여러 개 고르기 — 골라서 한 번에 빼기" aria-label="여러 개 고르기">${ic('picks')}</button><button type="button" class="wbl-b" data-menu title="상자 메뉴">${ic('dots')}</button><button type="button" class="wbl-b" data-close title="닫기">${ic('x')}</button></div>
      <div class="vbx-paste"><textarea placeholder="링크 · 글 · 그림을 붙여넣으세요 — 글은 쓰고 Enter(줄 바꿈은 Shift+Enter)" aria-label="링크 · 글 · 그림 붙여넣기" rows="2"></textarea><div class="vbx-hint">${ic('clip')}<span class="vbx-hint-pc">PC에서 Ctrl+V는 캔버스에 바로 — 여기는 나중에 놓을 것을 모아 두는 곳</span><span class="vbx-hint-m">칸을 누르고 ‘붙여넣기’ — 링크 · 글 · 그림 다 돼요</span><span class="vbx-hbtns"><button type="button" class="vbx-imgb" data-img title="그림 고르기 — 상자에 담아요">${ic('image')}<span>그림</span></button><button type="button" class="vbx-imgb vbx-seedb" data-seed aria-pressed="false" title="영감 카드 — 떠오른 것을 쓰고 Enter(칸에 쓴 글이 있으면 바로 담겨요) · 이야기존 판에 놓아요">${Icons.svg('three', 'ic')}<span>영감</span></button></span></div></div>
      <div class="vbx-list" role="list"></div>
      <div class="vbx-ft"><div class="vbx-to" hidden><span class="vbx-tol">${ic('pin')}<span></span></span><button type="button" class="vbx-tox" data-follow title="정해 둔 곳 풀기 — 지금 보는 구역을 따라가요" aria-label="정해 둔 곳 풀기">${ic('x')}</button></div><div class="vbx-ftr"><button type="button" class="ibtn" data-all>${ic('move')}<span>전부 여기에</span></button><button type="button" class="ibtn vbx-tob" data-to title="전부 놓을 곳 고르기 — 소분류 · 탭 · 구역" aria-label="전부 놓을 곳 고르기">${ic('folder')}</button></div></div>
      <div class="vbx-ft vbx-pk" hidden><div class="vbx-pkr"><b class="vbx-pkn" aria-live="polite"></b><span class="sp"></span><button type="button" class="ibtn" data-pk="batch" hidden></button><button type="button" class="ibtn" data-pk="all">전부</button></div><div class="vbx-pkr"><button type="button" class="ibtn" data-pk="end" title="고르기 완료(Esc)">완료</button><button type="button" class="ibtn dangerb" data-pk="rm" disabled>${ic('trash')}<span>빼기</span></button></div></div>`;
    ta = $('textarea', h);
    $('[data-close]', h).addEventListener('click', () => open(false));
    $('[data-menu]', h).addEventListener('click', ev => { const r = ev.currentTarget.getBoundingClientRect(); menu(r.left, r.bottom + 4); });
    $('[data-all]', h).addEventListener('click', () => putAll());
    $('[data-to]', h).addEventListener('click', () => pickDest());   // v7.3
    $('[data-follow]', h).addEventListener('click', () => follow());
    $('[data-img]', h).addEventListener('click', () => pickImages());
    // v4.8 여러 개 고르기 — 고르는 동안에는 줄을 누르면 고름(썸네일 링크 · × · 끌기 · 줄 메뉴는 쉼). 평소에는 Ctrl · Shift+누르기로 바로 시작
    $('[data-pick]', h).addEventListener('click', () => { if (pk) pickEnd(); else pickStart(); });
    $('.vbx-pk', h).addEventListener('click', ev => { const b = ev.target.closest('[data-pk]'); if (!b || b.disabled) return; const a = b.dataset.pk; if (a === 'end') pickEnd(); else if (a === 'all') pickAll(); else if (a === 'batch') pickBatch(); else if (a === 'rm') pickRemove(); });
    $('.vbx-list', h).addEventListener('click', ev => {
      const row = ev.target.closest('.vbx-r');
      if (!pk) { if (row && (ev.ctrlKey || ev.metaKey || ev.shiftKey) && !ev.target.closest('.vbx-x')) { ev.preventDefault(); ev.stopPropagation(); pickStart(row.dataset.id); } return; }
      ev.preventDefault(); ev.stopPropagation();
      if (row) pickToggle(row.dataset.id, ev.shiftKey);
    }, true);
    document.addEventListener('keydown', ev => {   // Esc = 끝 · Delete = 고른 것 빼기(글 칸 · 다른 창에서는 그 키 그대로 · 판의 고르기가 먼저 받았으면 그쪽 것)
      if (!pk || ev.defaultPrevented || (ev.key !== 'Escape' && ev.key !== 'Delete') || document.querySelector('.backdrop, body > .menu')) return;
      const t = ev.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '') || (t.closest && t.closest('.vb-doc, .edoc, .pick')))) return;
      if (ev.key === 'Escape') pickEnd(); else if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && pk.ids.size) { ev.preventDefault(); pickRemove(); }
    });
    // 상자 칸 — take(유튜브 · 사이트 주소 · 글) · 그림 붙여넣기 · 치는 중에는 사이트 주소 · 글을 받지 않음(bulk = 한꺼번에 들어온 글)
    let it = 0, tl = 0, bulk = false, enterAfterIme = false;
    const clear = () => { ta.value = ''; tl = 0; bulk = false; };
    const commit = () => { clearTimeout(it); if (seedOn) { if (String(ta.value || '').trim()) { addSeed(ta.value); clear(); seedMode(false); } return; } if (take(ta.value, 'type', 'enter')) clear(); };
    // v8.0 영감(작가 12/16 ‘상자 안에 급하게 영감카드 쓰고 싶을 때’) — 칸에 쓴 글이 있으면 바로 영감 카드 줄 · 비었으면 영감 쓰기(칸이 반짝 · Enter = 담기 · Esc = 그만)
    const seedBtn = $('[data-seed]', h);
    seedBtn.addEventListener('mousedown', ev => ev.preventDefault());
    seedBtn.addEventListener('click', () => { if (String(ta.value || '').trim()) { clearTimeout(it); addSeed(ta.value); clear(); seedMode(false); return; } seedMode(!seedOn); if (seedOn) ta.focus(); });
    ta.addEventListener('blur', () => { if (seedOn && !String(ta.value || '').trim()) setTimeout(() => { if (document.activeElement !== ta && !String(ta.value || '').trim()) seedMode(false); }, 150); });
    ta.addEventListener('paste', ev => {
      const dt = ev.clipboardData || window.clipboardData; if (!dt) return;
      const fs = [...(dt.files || [])].filter(f => /^image\//.test(f.type || ''));
      if (fs.length) { ev.preventDefault(); addImageFiles(fs); return; }   // v7.2 그림(화면 캡처 · 복사한 사진)
      if (seedOn) return;   // v8.0 영감 쓰는 중 — 붙여넣은 글은 칸에 그대로(Enter로 영감 카드)
      if (take(dt.getData('text'), 'paste', 'paste')) { ev.preventDefault(); clear(); }
    });
    ta.addEventListener('input', ev => {
      const n = ta.value.length; if (/^insertFrom(Paste|Drop)/.test(ev.inputType || '') || n - tl >= 12) bulk = true; tl = n;
      clearTimeout(it); if (seedOn) return; it = setTimeout(() => { const b = bulk; bulk = false; if (take(ta.value, 'type', b ? 'bulk' : 'typing')) clear(); }, 400);
    });
    ta.addEventListener('focus', () => { if (matchMedia('(pointer:coarse)').matches && !ta.value) setTimeout(() => { try { ta.setSelectionRange(0, 0); } catch (e) { /* */ } }, 0); });
    ta.addEventListener('keydown', ev => {
      if (ev.key === 'Escape' && seedOn) { ev.preventDefault(); seedMode(false); ta.blur(); return; }
      if (ev.key === 'Enter' && !ev.shiftKey) {
        ev.preventDefault();
        if (ev.isComposing || ev.keyCode === 229) enterAfterIme = true;   // v7.2 한글 조합 중 Enter — 조합이 끝난 뒤 담음(마지막 글자가 빠지지 않게)
        else commit();
      }
      ev.stopPropagation();
    });
    ta.addEventListener('compositionend', () => { if (!enterAfterIme) return; enterAfterIme = false; setTimeout(commit, 0); });
    // v7.2 상자에 끌어 놓기 — 그림 파일 · 사이트에서 끈 링크 · 글
    const dtOk = ev => !!ev.dataTransfer && [...ev.dataTransfer.types].some(t => t === 'Files' || t === 'text/uri-list' || t === 'text/plain');
    h.addEventListener('dragover', ev => { if (!dtOk(ev)) return; ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; h.classList.add('vbx-dropon'); });
    h.addEventListener('dragleave', ev => { if (!ev.relatedTarget || !h.contains(ev.relatedTarget)) h.classList.remove('vbx-dropon'); });
    h.addEventListener('drop', ev => {
      if (!dtOk(ev)) return; ev.preventDefault(); ev.stopPropagation(); h.classList.remove('vbx-dropon');
      const dt = ev.dataTransfer, fs = [...(dt.files || [])];
      if (fs.length) { addImageFiles(fs); return; }
      const t = dt.getData('text/plain') || dt.getData('text/uri-list'); if (t) take(t, 'drop', 'paste');
    });
    // 어디서나 붙여넣기(글 칸이 아니면) → v2.3 캔버스에 바로(마우스 아래 구역, 없으면 지금 구역 — 작가 건의 ‘상자는 모바일용’). 구역이 없을 때(안내 · 빈 소분류)만 상자.
    document.addEventListener('paste', ev => {
      const t = ev.target; if (t === ta) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (t && t.closest && (t.closest('.vb-doc') || (t.closest('.edoc') && t.isContentEditable))) return;   // v2.8 문서 창 · 편집기의 붙여넣기는 편집기 것(v3.2 — 판의 글 위젯을 읽기만으로 보일 때 커서가 남아 있어도 판 붙여넣기는 됨)
      if (document.querySelector('.backdrop')) return;
      const dt = ev.clipboardData || window.clipboardData;
      if (typeof Clip !== 'undefined' && Clip.onPaste(dt)) { ev.preventDefault(); return; }   // v3.2 잘라 둔 것 · 복사해 둔 것(받은 글이 같거나 비었을 때)
      if (M.wide() && typeof Canvas !== 'undefined' && Canvas.pasteClip && Canvas.pasteClip(dt)) { ev.preventDefault(); return; }   // v2.6 스크랩존: 주소 · 그림 · 글 · 유튜브 → 판에 바로 · v8.0 이야기존도(글 = 조각글)
      const text = dt.getData('text');
      if (!YTL.read(text).length) {   // v7.1 · v7.2 — 영상함 판에는 영상만(v2.6): 사이트 주소 · 그림은 알림에서 고름
        if (M.wide()) return;
        const fs = [...(dt.files || [])].filter(f => /^image\//.test(f.type || ''));
        if (fs.length) { ev.preventDefault(); U.toast(`${fs.length === 1 ? '그림이에요' : `그림 ${fs.length}개예요`} — 영상함 판에는 영상만 놓여요`, 6000, { label: '상자에 담기', fn: () => addImageFiles(fs) }); return; }
        const ls = siteLinks(text); if (!ls.length) return;
        ev.preventDefault();
        U.toast(`${ls.length === 1 ? '사이트 주소예요' : `사이트 주소 ${ls.length}개예요`} — 영상함 판에는 영상만 놓여요`, 6000, [{ label: '상자에 담기', fn: () => addLinks(ls) }].concat(typeof Share !== 'undefined' ? [{ label: '스크랩존에 놓기', fn: () => Share.putLinks(ls) }] : []));
        return;
      }
      ev.preventDefault();
      if (typeof Canvas !== 'undefined' && Canvas.pasteAt && Canvas.pasteAt(text)) return;
      ingest(text, 'paste');
    });
  }
  function open(on) {
    const h = host(); build(); if (on == null) on = !UI.box; UI.box = !!on; saveUI();
    $('#cstage').classList.toggle('vbx-on', UI.box); const b = $('#boxbtn'); if (b) b.setAttribute('aria-pressed', UI.box ? 'true' : 'false');
    if (!UI.box && pk) { pk = null; paintPick(); }   // v4.8 상자를 닫으면 고르기도 끝
    if (UI.box) { render(); if (ta && !matchMedia('(pointer:coarse)').matches && !pk) setTimeout(() => ta.focus(), 320); }
  }
  function render() {
    const h = host(); if (!h) return; build();
    const rows = M.boxRows(); const n = rows.length;
    $('.vbx-n', h).textContent = n ? `${n}개` : '비었음';
    const badge = $('#boxn'); if (badge) { badge.textContent = String(n); badge.hidden = !n; }
    const list = $('.vbx-list', h);
    const keep = new Map(); $$('.vbx-r', list).forEach(r => keep.set(r.dataset.id, r));
    let after = null;
    rows.forEach(r => {
      let e = keep.get(r.id); keep.delete(r.id);
      if (e && e.dataset.t !== typeOf(r)) { e.remove(); e = null; }
      if (!e) { e = rowEl(r); }
      if (after ? e.previousElementSibling !== after : list.firstElementChild !== e) { if (after) after.after(e); else list.prepend(e); }
      after = e; paintRow(e, r);
    });
    keep.forEach(e => e.remove());
    let empty = $('.vbx-empty', list);
    if (!n) { if (!empty) list.appendChild(el(`<div class="vbx-empty">비어 있어요.<br>유튜브 · 사이트 링크, 글, 그림을<br>붙여넣으면 여기 쌓여요.<br>끌어서 판에 놓아요.</div>`)); } else if (empty) empty.remove();
    const d = destOf(), z = d.z; const all = $('[data-all]', h); all.disabled = !n || !z; $('span', all).textContent = z ? `전부 ‘${Story.zName(z.id)}’에` : '전부 여기에';
    { const to = $('.vbx-to', h), fx = d.fixed && !!z; to.hidden = !fx; if (fx) { $('.vbx-tol > span', to).textContent = `${pathOf(z)} · 정해 둠`; to.title = `전부 놓을 곳 — ${pathOf(z)} › ${Story.zName(z.id)}(이 기기에 기억) · ×를 누르면 지금 보는 구역을 따라가요`; } $('[data-to]', h).disabled = !z; }   // v7.3
    if (pk) { [...pk.ids].forEach(id => { if (!S.box[id]) pk.ids.delete(id); }); if (pk.last && !S.box[pk.last]) pk.last = null; }   // 다른 기기가 뺀 줄은 고른 것에서도 빠짐
    paintPick();
  }
  function rowEl(r) {
    const k = typeOf(r);
    const th = k === 'video' ? `<a class="vb-th" href="" target="_blank" rel="noopener" title="유튜브에서 보기" draggable="false"></a>`
      : k === 'link' ? `<a class="vb-th vb-lth" href="" target="_blank" rel="noopener" title="열기(새 탭)" draggable="false"></a>`
      : k === 'image' ? `<span class="vb-th vb-ith"></span>`
      : k === 'seed' ? `<span class="vb-th vbx-sth${r.sv ? ' vbx-stv' : ''}">${Icons.svg('three', 'ic')}</span>`   // v8.0 영감 카드
      : `<span class="vb-th vbx-mth">${ic('type')}</span>`;
    const e = el(`<div class="vbx-r t-${k}" data-id="${esc(r.id)}" data-t="${k}" role="listitem" title="끌어서 구역에 놓기 · 우클릭 메뉴"><span class="vbx-ck" aria-hidden="true">${ic('check')}</span>${th}<div class="vbx-tx"><div class="vbx-t"></div><div class="vbx-m"></div></div><button type="button" class="vbx-x fbtn" title="상자에서 빼기" aria-label="빼기">${ic('x', '')}</button></div>`);
    $('.vbx-x', e).addEventListener('click', ev => { ev.stopPropagation(); remove(r.id); });
    e.addEventListener('contextmenu', ev => { ev.preventDefault(); if (pk) return; rowMenu(r.id, ev.clientX, ev.clientY); });
    U.longPress(e, ev => { if (pk) return; rowMenu(r.id, ev.clientX, ev.clientY); });
    $('.vb-th', e).addEventListener('dragstart', ev => ev.preventDefault());
    let g = null;
    U.drag(e, {
      skip: ev => !!pk || !!ev.target.closest('.vbx-x') || ev.pointerType === 'touch' && false,
      onStart: mv => { const row = S.box[r.id]; if (!row) return; g = ghostOf(row); document.body.appendChild(g); e.classList.add('lift'); moveGhost(g, mv); document.body.classList.add('vb-dragging'); },
      onMove: mv => {   // v3 그룹 상자 위면 그 상자에 테 · v7.2 놓을 수 없는 판(영상함 판의 링크 · 그림)은 테 없이 ‘no’
        if (!g) return; moveGhost(g, mv); const row = S.box[r.id], d = Canvas.dropAt(mv.clientX, mv.clientY), ok = !!d && !!row && canIn(row, d.zone);
        Canvas.markDrop(ok ? d.band : null, ok && d.group); g.classList.toggle('ok', ok); g.classList.toggle('no', !!d && !ok);
      },
      onEnd: mv => { if (!g) return; g.remove(); g = null; e.classList.remove('lift'); document.body.classList.remove('vb-dragging'); const d = Canvas.dropAt(mv.clientX, mv.clientY); Canvas.markDrop(null); if (!d) return; drop([r.id], d.zone, { x: d.x, y: d.y }, d.group); }
    });
    return e;
  }
  const moveGhost = (g, mv) => { g.style.left = (mv.clientX + 14) + 'px'; g.style.top = (mv.clientY - 20) + 'px'; };
  function ghostOf(row) {
    const k = typeOf(row), src = k === 'video' ? M.thumbSrc(row) : k === 'seed' && row.sv ? M.thumbSrc({ vid: row.sv }) : k === 'image' ? Scrap.cached(row.blob) : k === 'link' && row.image && Scrap.okUrl(row.image) ? row.image : '';
    const inner = src ? `<img src="${esc(src)}" alt="">` : k === 'video' ? Canvas.PLAY : k === 'seed' ? Icons.svg('three', 'ic') : k === 'link' ? Scrap.iconHtml(row) : ic(k === 'image' ? 'image' : 'type');
    return el(`<div class="vb-ghost"><div class="vb-th ${src ? '' : 'none'}">${inner}</div><span>${esc(nameOf(row))}</span></div>`);
  }
  function paintRow(e, r) {
    const k = typeOf(r), th = $('.vb-th', e);
    if (k === 'video') {
      const src = M.thumbSrc(r); th.href = r.url || YTL.url({ vid: r.vid, kind: r.kind || 'video' });
      const sig = JSON.stringify([src, r.title, r.tguess, r.channel, r.dur, r.kind, r.at]); if (e.dataset.sig === sig) return; e.dataset.sig = sig;
      th.classList.toggle('none', !src); th.style.setProperty('--vh', String([...String(r.vid || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0))); th.innerHTML = (src ? `<img src="${esc(src)}" alt="" decoding="async">` : `${Canvas.PLAY}`) + (r.dur ? `<span class="vb-dur">${esc(r.dur)}</span>` : '') + (r.kind && r.kind !== 'video' ? `<span class="vb-kind">${esc(YTL.kindLabel(r.kind))}</span>` : '');
      const t = $('.vbx-t', e); t.textContent = r.title || `제목 없음 · ${r.vid}`; t.classList.toggle('untitled', !r.title); t.classList.toggle('guess', !!(r.title && r.tguess)); t.title = r.tguess && r.title ? '공유 글에서 집은 제목 — 담기 단추로 채워져요' : '';
      $('.vbx-m', e).innerHTML = (r.channel ? `<span>${esc(r.channel)}</span>` : '') + `<span>${esc(fmtAt(r.at))}</span>`;
      return;
    }
    const sig = JSON.stringify([k, r.url, r.title, r.image, r.icon, r.body, r.blob, r.name, r.at, r.sv, r.st]); if (e.dataset.sig === sig) return; e.dataset.sig = sig;
    const t = $('.vbx-t', e); t.classList.remove('untitled', 'guess'); t.title = '';
    let meta = '';
    if (k === 'link') { th.href = r.url || '#'; th.innerHTML = Scrap.lthHtml(r); Scrap.wireLth(th, r); t.textContent = Scrap.title(r); meta = `<span>${esc(Scrap.hostOf(r.url || ''))}</span>`; }
    else if (k === 'image') {
      t.textContent = r.name || '그림'; meta = `<span>그림${r.ow ? ` · ${r.ow}×${r.oh}` : ''}</span>`;
      const put = d => { th.innerHTML = d ? `<img src="${d}" alt="" decoding="async">` : ic('image'); };
      const d = Scrap.cached(r.blob); if (d) put(d); else { th.innerHTML = ic('image'); Scrap.blob(r.blob).then(put); }
    }
    else if (k === 'seed') {   // v8.0 영감 카드 — 글이면 첫 줄 · 영상 장면이면 썸네일 + ▶ 시각
      const body = String(r.body || ''); t.textContent = firstLine(body) || (r.title ? `영감 · ${r.title}` : '영감'); t.title = cut(body, 400);
      if (r.sv) { const src = M.thumbSrc({ vid: r.sv }); th.innerHTML = (src ? `<img src="${esc(src)}" alt="" decoding="async">` : Icons.svg('three', 'ic')) + `<span class="vb-dur">▶ ${esc(tFmt(r.st))}</span>`; meta = `<span>영감 · ▶ ${esc(tFmt(r.st))}${r.title ? ' · ' + esc(cut(r.title, 30)) : ''}</span>`; }
      else meta = `<span>영감 · ${body.replace(/\r?\n/g, '').length.toLocaleString('ko-KR')}자</span>`;
    }
    else { const body = String(r.body || ''); t.textContent = firstLine(body) || '메모'; meta = `<span>글 · ${body.replace(/\s/g, '').length.toLocaleString('ko-KR')}자</span>`; t.title = cut(body, 400); }
    $('.vbx-m', e).innerHTML = meta + `<span>${esc(fmtAt(r.at))}</span>`;
  }
  // 상자 칸에 들어온 글 → 받은 것이 있으면 true. mode: 'paste' · 'enter' · 'bulk'(한꺼번에 들어온 글) · 'typing'(치다 멈춤 — 유튜브만)
  //   유튜브 → 영상 줄(섞여 온 사이트 주소는 링크 줄 — 한 되돌리기) · 사이트 주소만 → 링크 줄 · 링크 없는 글(붙여넣기 · Enter) → 글 줄
  function take(t, from, mode) {
    const ls = mode !== 'typing' ? siteLinks(t) : [];
    if (YTL.read(t).length) { ingest(t, from, ls); return true; }
    if (ls.length) { addLinks(ls); return true; }
    if ((mode === 'paste' || mode === 'enter') && String(t || '').trim()) { addMemo(t); return true; }
    return false;
  }
  // 붙여넣은 글 → 상자(이미 어딘가 있는 영상은 새로 담지 않고 제목 · 채널 · 길이만 채움). 재생목록 링크는 유튜브에 물어 영상으로 펼친다(비동기).
  //   v7.2 links = 같은 글에 섞여 온 사이트 주소(Scrap.readText의 links) — 같은 되돌리기로 상자의 링크 줄(재생목록과 사이트 주소만이면 링크 줄을 먼저)
  function ingest(text, from, links) {
    const entries = YTL.read(text); links = links || [];
    if (!entries.length) { if (links.length) { addLinks(links); return { added: 0 }; } U.toast('유튜브 링크가 없어요'); return { added: 0 }; }
    const lists = entries.filter(e => e.kind === 'playlist' && typeof YTAPI !== 'undefined' && YTAPI.ok()), rest = entries.filter(e => !lists.includes(e));
    let lk = []; if (!rest.length && links.length) { lk = addLinks(links, true); links = []; }
    const r = ingestEntries(rest, { quietIfNone: !!lists.length, links }); if (r.links) lk = lk.concat(r.links);
    if (lists.length) {
      U.toast((lists.length === 1 ? '재생목록을 읽는 중…' : `재생목록 ${lists.length}개를 읽는 중…`) + (lk.length ? ` · 링크 ${lk.length}개는 상자에 담았어요` : ''), 2500);   // 앞 알림이 바로 덮이니 링크 담은 것은 여기에도
      YTL.expand(lists).then(x => {
        const r2 = ingestEntries(x.entries, { label: x.lists.filter(l => !l.failed).map(l => `‘${l.title || '재생목록'}’ ${l.n}개`).join(' · ') });
        x.lists.filter(l => l.failed).forEach(() => U.toast('재생목록을 읽지 못했어요 — 비공개 목록이면 ‘일부 공개’로 바꾸거나 담기 단추로', 4500));
        return r2;
      });
    }
    return r;
  }
  // v4.12 같은 영상 알림 · v4.12.1(작가 12/12 10:35 ‘그래도 넣기 단추로 — 확인 메시지 한 번 더 · 가서 보기도 여기서 · 바로 넣어지지 않아도 됨’):
  //   판(타래 장 포함)에 이미 있는 영상은 담지 않고 ‘이미 소분류 › 탭에 있어요’ + 가서 보기 · 그래도 넣기(그 줄에 again — 판에 놓을 때 다시 묻지 않음) — 그것의 빈 제목 · 채널 · 길이는 채움.
  //   상자에 이미 있는 영상은 또 담지 않음(같은 상자에 같은 줄 둘) — ‘이미 상자에 있는 영상이에요’ + 가서 보기(상자를 열고 그 줄을 반짝). force = 그 ‘그래도 넣기’
  function ingestEntries(entries, { quietIfNone = false, label = '', force = false, links = null } = {}) {
    let added = 0, filled = 0; const onBoard = [], inBox = [];
    if (!entries.length) return { added, filled };
    const lp = links && links.length ? planLinks(links) : null; let lk = [];   // v7.2 섞여 온 사이트 주소 — 이 tx 안에서 상자의 링크 줄로(되돌리기 한 번에 둘 다)
    tx(null, put => {
      entries.forEach(e => {
        const bx = force ? null : M.boxVid(e.vid);
        if (bx) { if (needFill(bx, e)) { put('box', bx.id, mergeIn(bx, e)); filled++; } inBox.push({ e, id: bx.id }); return; }
        const ex = force ? null : M.findVid(e.vid);
        if (ex) { if (needFill(ex, e)) { put('items', ex.id, mergeIn(ex, e)); filled++; } onBoard.push({ e, id: ex.id }); return; }
        const id = uid('b'), row = { vid: e.vid, kind: e.kind || 'video', url: YTL.url({ vid: e.vid, kind: e.kind || 'video', t: e.t || '' }), title: e.title || '', tguess: !!(e.tguess && e.title), channel: e.channel || '', dur: e.dur || '', thumb: null, at: Date.now(), by: Store.uid || null };
        if (force) row.again = true;
        put('box', id, row); added++;
      });
      if (lp && lp.fresh.length) lk = putLinkRows(put, lp.fresh);
    }, { quiet: true });
    const k1 = onBoard.length, k2 = inBox.length, nl = lk.length, dl = lp ? lp.dupBox.length + lp.dupBoard.length : 0;
    const vhead = !added ? '' : label ? `${label} — 영상 ${added}개를 상자에 담았어요` : force ? (added === 1 ? '같은 영상을 상자에 하나 더 담았어요' : `같은 영상 ${added}개를 상자에 더 담았어요`) : `영상 ${added}개를 상자에 담았어요`;
    const dlt = dl ? `이미 있는 링크 ${dl}개는 건너뜀` : '';
    if (k1) Canvas.dupSay({ head: vhead, tail: [nl ? `링크 ${nl}개도 상자에 담았어요` : '', dlt].filter(Boolean).join(' · '), tailUndo: !!nl, ids: onBoard.concat(inBox).map(x => x.id), places: M.sameVids(onBoard[0].e.vid).length, again: () => ingestEntries(onBoard.map(x => x.e), { force: true }) });
    else {
      const what = [added ? `영상 ${added}개` : '', nl ? `링크 ${nl}개` : ''].filter(Boolean).join(' · ');
      const head = label || force ? vhead : what ? `${what}를 상자에 담았어요` : '';
      const parts = []; if (head) parts.push(head);
      if (k2) parts.push(added ? `${k2}개는 이미 상자에 있어 건너뜀` : k2 === 1 ? '이미 상자에 있는 영상이에요' : `이미 상자에 있는 영상 ${k2}개예요`);
      if (k2 && !added && filled) parts.push('제목 · 채널 · 길이를 채웠어요');
      if (dlt) parts.push(dlt);
      let acts = []; if ((added || nl) && !UI.box) acts.push({ label: '상자 열기', fn: () => open(true) }); if (added || nl) acts.push({ label: '되돌리기', fn: undo });   // v4.8 잘못 담은 것(재생목록)을 바로 물림 — 채우기는 되돌리기 줄에 없으니 이 담기가 맨 위
      if (k2 && !added && !nl) acts = [{ label: '가서 보기', fn: Find.same(inBox[0].id).go }];
      if (parts.length || !quietIfNone) U.toast(parts.join(' · ') || '담을 영상이 없어요', k2 && !added && !nl ? 8000 : added > 1 || nl || dl ? 6000 : 3200, acts.length > 1 ? acts : acts[0] || null);
    }
    if (typeof YTAPI !== 'undefined') YTAPI.fillSoon();
    render(); if (nl) flash(lk);
    return { added, filled, links: lk };
  }

  /* ---------- v7.2 링크 · 글 · 그림 줄 ---------- */
  // 사이트 주소 → { fresh(새로 담을 것), dupBox(이미 상자에 있는 링크 줄), dupBoard(이미 판에 있는 링크 위젯) }
  function planLinks(links) {
    const fresh = [], dupBox = [], dupBoard = [];
    links.forEach(l => {
      if (fresh.some(f => f.url === l.url)) return;
      const bx = Object.values(S.box).find(b => b.kind === 'link' && b.url === l.url); if (bx) { if (!dupBox.includes(bx.id)) dupBox.push(bx.id); return; }
      const ex = Object.values(S.items).find(i => i.kind === 'link' && i.url === l.url && !i.trashed && i.zone && M.seen(i)); if (ex) { if (!dupBoard.includes(ex.id)) dupBoard.push(ex.id); return; }
      fresh.push(l);
    });
    return { fresh, dupBox, dupBoard };
  }
  function putLinkRows(put, fresh) {
    const now = Date.now(), ids = [];
    fresh.forEach(l => { const id = uid('b'); put('box', id, { kind: 'link', url: l.url, title: String(l.title || '').slice(0, 300), desc: String(l.desc || '').slice(0, 500), image: l.image && Scrap.okUrl(l.image) ? l.image : '', icon: l.icon && Scrap.okUrl(l.icon) ? l.icon : '', at: now, by: Store.uid || null }); ids.push(id); });
    return ids;
  }
  const actsFor = () => { const a = []; if (!UI.box) a.push({ label: '상자 열기', fn: () => open(true) }); a.push({ label: '되돌리기', fn: undo }); return a.length > 1 ? a : a[0]; };
  function addLinks(links, quiet) {   // → 담은 줄 id들
    const lp = planLinks(links); let ids = [];
    if (lp.fresh.length) tx(null, put => { ids = putLinkRows(put, lp.fresh); }, { quiet: true });
    render(); if (ids.length) flash(ids);
    if (quiet) return ids;
    const d = lp.dupBox.length + lp.dupBoard.length;
    if (ids.length) U.toast(`링크 ${ids.length}개를 상자에 담았어요` + (d ? ` · 이미 있는 ${d}개는 건너뜀` : ''), 6000, actsFor());
    else if (lp.dupBox.length) U.toast(lp.dupBox.length === 1 ? '이미 상자에 있는 링크예요' : `이미 상자에 있는 링크 ${lp.dupBox.length}개예요`, 6000, { label: '가서 보기', fn: () => goRow(lp.dupBox[0]) });
    else if (lp.dupBoard.length) U.toast(lp.dupBoard.length === 1 ? '이미 스크랩존에 있는 링크예요' : `이미 스크랩존에 있는 링크 ${lp.dupBoard.length}개예요`, 6000, { label: '가서 보기', fn: () => { if (matchMedia('(max-width:760px)').matches && UI.box) open(false); Find.go({ id: lp.dupBoard[0] }, true); } });
    return ids;
  }
  function addMemo(text) {
    const body = String(text || '').replace(/\r\n/g, '\n').trim().slice(0, 20000); if (!body) return null;
    const id = uid('b'); tx(null, put => put('box', id, { kind: 'text', body, at: Date.now(), by: Store.uid || null }), { quiet: true });
    render(); flash([id]);
    U.toast('메모를 상자에 담았어요', 3200, actsFor());
    return id;
  }
  function addSeed(text, src) {   // src = { sv, st, title, channel, url, dur } — 보기 창에서 온 영상 장면
    const body = String(text || '').replace(/\r\n/g, '\n').trim().slice(0, 20000); if (!body && !(src && src.sv)) return null;
    const row = Object.assign({ kind: 'seed', body, at: Date.now(), by: Store.uid || null }, src && src.sv ? { sv: src.sv, st: Math.max(0, Math.floor(src.st || 0)), title: src.title || '', channel: src.channel || '', url: src.url || '', dur: src.dur || '' } : {});
    const id = uid('b'); tx(null, put => put('box', id, row), { quiet: true });
    render(); flash([id]);
    U.toast(src && src.sv ? `영감 카드를 상자에 담았어요 · ▶ ${tFmt(row.st)}` : '영감 카드를 상자에 담았어요 — 이야기존 판에 끌어다 놓으세요', 3600, actsFor());
    return id;
  }
  function pickImages() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
    inp.addEventListener('change', () => { if (inp.files && inp.files.length) addImageFiles([...inp.files]); });
    inp.click();
  }
  async function addImageFiles(files) {   // → 담은 줄 id들
    const all = [...files], imgs = all.filter(f => /^image\//.test(f.type || '')), rest = all.length - imgs.length;
    if (!imgs.length) { if (rest) U.toast('그림만 상자에 담을 수 있어요 — 다른 파일은 스크랩존 판에 올려 주세요', 4200); return []; }
    U.toast(imgs.length === 1 ? '그림을 줄이는 중…' : `그림 ${imgs.length}개를 줄이는 중…`, 1800);
    const rows = []; let bad = 0;
    for (const f of imgs) {
      try { const { bid, r } = await Scrap.keepImage(f); let name = String(f.name || '').replace(/\.[a-z0-9]{2,5}$/i, '').slice(0, 120); if (!name || /^image$/i.test(name)) name = '그림'; rows.push({ kind: 'image', blob: bid, name, iw: r.w, ih: r.h, ow: r.ow, oh: r.oh, at: Date.now(), by: Store.uid || null }); }
      catch (e) { bad++; }
    }
    const ids = []; if (rows.length) tx(null, put => rows.forEach(row => { const id = uid('b'); put('box', id, row); ids.push(id); }), { quiet: true });
    render(); if (ids.length) flash(ids);
    if (ids.length) U.toast((ids.length === 1 ? '그림을 상자에 담았어요' : `그림 ${ids.length}개를 상자에 담았어요`) + (bad ? ` · ${bad}개는 읽지 못했어요` : '') + (rest ? ` · 그림이 아닌 파일 ${rest}개는 뺐어요` : ''), 5000, actsFor());
    else if (bad) U.toast('그림을 읽지 못했어요 — heic 사진은 스크랩존 판에 파일로 올려 주세요', 4500);
    return ids;
  }
  const flash = ids => requestAnimationFrame(() => requestAnimationFrame(() => {
    const h = host(); if (!h || !UI.box) return; let first = null;
    ids.forEach(id => { const e = $(`.vbx-r[data-id="${CSS.escape(id)}"]`, h); if (!e) return; first = first || e; e.classList.remove('vb-fflash'); void e.offsetWidth; e.classList.add('vb-fflash'); setTimeout(() => e.classList.remove('vb-fflash'), 1800); });
    if (first) first.scrollIntoView({ block: 'nearest' });
  }));
  function goRow(id) { open(true); flash([id]); }
  // 상자 줄 → 판의 위젯 문서(자리 · 겹 차례는 placeRows가) — 줄의 칸 이름이 위젯과 같다
  function widgetOf(b, zoneId) {
    const k = typeOf(b), base = { zone: zoneId, x: 0, y: 0, z: 1, hidden: false, createdAt: Date.now(), by: Store.uid || null };
    if (k === 'link') return Object.assign(Scrap.newLink({ url: b.url, title: b.title || '', desc: b.desc || '', image: b.image || '', icon: b.icon || '' }, zoneId, { x: 0, y: 0 }, Canvas.freeSpot), { x: 0, y: 0 });
    if (k === 'image') return Object.assign(base, { kind: 'image', w: 300, h: Scrap.imageH(b.iw, b.ih), name: b.name || '그림', memo: '', blob: b.blob, iw: b.iw, ih: b.ih, ow: b.ow, oh: b.oh });
    if (k === 'seed' && b.sv) return Object.assign(Canvas.newVideo({ vid: b.sv, kind: 'video', url: b.url || '', title: b.title || '', channel: b.channel || '', dur: b.dur || '' }, zoneId, { x: 0, y: 0 }), { seed: 1, t: b.st || 0, memo: String(b.body || '').slice(0, 4000), x: 0, y: 0 });   // v8.0 영상 장면 영감 — 영상 위젯 + t
    if (k === 'seed') return Object.assign(base, { kind: 'text', seed: 1, w: 300, h: 180, name: '', body: String(b.body || '').slice(0, 20000) });   // v8.0 글 영감 — 반짝 머리 글 위젯
    return Object.assign(base, { kind: 'text', w: 300, h: 180, name: '', body: String(b.body || '').slice(0, 20000) });
  }
  // tx 안에서 줄들을 판에 놓고 상자에서 뺌 → { rows: [줄 id], widgets: [위젯 id] }. pos = 손 자리(하나씩 16px 비켜) · 없으면 빈 자리
  function placeRows(put, del, rows, zoneId, pos, g) {
    const out = { rows: [], widgets: [] }; if (!rows.length) return out;
    const fresh = [];
    rows.forEach((b, k) => {
      const doc = widgetOf(b, zoneId);
      const p = pos ? { x: pos.x + (k % 3) * 16, y: pos.y + (k % 3) * 16 } : Canvas.freeSpot(zoneId, doc.w, doc.h, fresh.map(f => f.doc));
      doc.x = p.x; doc.y = p.y; if (typeof Story !== 'undefined') Story.onPlace(doc, zoneId); fresh.push({ id: uid('w'), doc, row: b.id });
    });
    const z0 = M.topZ(zoneId); fresh.forEach((f, i) => { f.doc.z = z0 + 1 + i; });
    const gp = g ? Groups.placeIn(g.id, fresh.map(f => f.doc)) : null;
    fresh.forEach(f => { put('items', f.id, f.doc); del('box', f.row); out.rows.push(f.row); out.widgets.push(f.id); });
    if (gp) put('groups', g.id, gp);
    return out;
  }
  function releaseRows(rows) { rows.forEach(b => { if (b && b.kind === 'image' && b.blob && Scrap.release) Scrap.release({ id: b.id, kind: 'image', blob: b.blob }); }); }   // 뺀 그림 줄 — 정리 표에(되돌리면 sweep이 표만 지움)

  function entryOf(b) { return { vid: b.vid, kind: b.kind || 'video', url: b.url, title: b.title || '', tguess: !!b.tguess, channel: b.channel || '', dur: b.dur || '', thumb: b.thumb || null, again: !!b.again, row: b.id }; }   // v4.12.1 again · row(놓은 줄만 상자에서 빼려고)
  function drop(ids, zone, pos, gid) {   // v3 gid = 그 그룹 안으로(상자 안의 것 아래)
    const rows = ids.map(id => S.box[id]).filter(Boolean); if (!rows.length) return;
    const z = S.zones[zone]; if (!z) return; const g = gid && S.groups[gid] && S.groups[gid].zone === zone ? S.groups[gid] : null, away = !g && !onScreen(z), where = g ? (g.name || '그룹') : away ? `${(S.tabs[z.tab] || {}).name || ''} › ${Story.zName(z.id)}` : Story.zName(z.id);   // v7.3 away = 정해 둔 곳이 지금 판에 없음 → ‘가서 보기’ · 지금 탭 · 고른 것은 그대로
    // v4.12 놓기와 상자 줄 빼기를 한 되돌리기로(전에는 둘 — 알림의 되돌리기가 상자 줄만 돌려놓고 놓은 위젯은 남았음)
    // v4.12.1 판에 이미 있는 영상의 줄은 놓지 않고 상자에 그대로 — 알림의 ‘그래도 넣기’로 놓으면 그때 그 줄을 뺌(같은 되돌리기)
    const unrow = (put, del, es) => es.forEach(e => { if (e.row) del('box', e.row); });
    const vids = rows.filter(b => typeOf(b) === 'video'), others = rows.filter(b => typeOf(b) !== 'video');
    if (!others.length) {   // 영상만 — 전과 같음
      const msg = vids.length === 1 ? `‘${vids[0].title || '영상'}’${eulOf(vids[0].title || '영상')} ‘${where}’에 놓았어요` : `영상 ${vids.length}개를 ‘${where}’에 놓았어요`;
      const r = Canvas.putEntries(vids.map(entryOf), zone, pos, msg, g ? g.id : null, { also: unrow });
      Canvas.sayPut(r, z, pos, g ? g.id : null, { ok: msg, skip: '상자에 그대로 둠', againAlso: unrow, away: away ? wid => Canvas.goTo(wid) : null });
      render(); return;
    }
    // v7.2 링크 · 글 · 그림(영상과 섞여도) — 놓을 수 있는 것만(영상함 판은 영상 · 글) · 영상은 전처럼 · 한 되돌리기
    const okO = others.filter(b => canIn(b, zone)), noO = others.filter(b => !canIn(b, zone));
    const skipT = noO.length ? onlyIn(noO) : '';
    if (!vids.length && !okO.length) { U.toast(skipT, 4500); return; }
    let placed = { rows: [], widgets: [] };
    const r = Canvas.putEntries(vids.map(entryOf), zone, pos, null, g ? g.id : null, { also: (put, del, es) => { unrow(put, del, es); placed = placeRows(put, del, okO, zone, vids.length ? null : pos, g); } });
    const n = r.added.length, d = (r.dups || []).length, pr = okO.filter(b => placed.rows.includes(b.id));
    const one = !n && pr.length === 1 ? pr[0] : null;
    const head = one ? `‘${nameOf(one)}’${eulOf(nameOf(one))} ‘${where}’에 놓았어요` : (n || pr.length) ? `${[n ? `영상 ${n}개` : '', tally(pr)].filter(Boolean).join(' · ')}를 ‘${where}’에 놓았어요` : '';
    const msg = [head, d ? `영상 ${d}개는 이미 있어 상자에 그대로 둠` : '', skipT].filter(Boolean).join(' · ');
    const any = n || placed.widgets.length, last = placed.widgets[placed.widgets.length - 1] || r.added[n - 1];
    U.toast(msg, skipT || d || away ? 6000 : 3200, any ? (away ? [{ label: '가서 보기', fn: () => Canvas.goTo(last) }, { label: '되돌리기', fn: undo }] : { label: '되돌리기', fn: undo }) : null);
    if (any && !away) { Canvas.setZone(z.id); requestAnimationFrame(() => Canvas.select(last)); }
    render();
  }
  function putAll() { const z = destOf().z; if (!z) { U.toast('먼저 구역이 있어야 해요'); return; } const rows = M.boxRows(); if (!rows.length) return; drop(rows.map(r => r.id), z.id, null); }   // v7.3 정해 둔 곳(없으면 지금 보는 구역)
  // v7.3 전부 놓을 곳(작가 12/15 21:37 ‘상자가 존재하는 곳에는 전부 — 기본뿐 아니라 폴더 지정 가능하게(구역이든, 탭이든) · 이전에 지정한 위치를 기억해서 ‘전부 ‘ㅇㅇ’에’ 버튼이 작동’)
  //   공간마다(영상함 · 스크랩존) 이 기기에 기억 — UI.boxTo[space] = { zone, tab }. 그 구역이 없어졌으면 그 탭의 맨 앞 구역, 탭도 없으면 지금 보는 구역(따라가기)
  //   고르는 창 = 옮기기 창(MovePick)의 상자 모드 — 소분류 · 탭(누르면 그 탭 맨 앞 구역) · 구역 · ‘지금 보는 구역 따라가기’. 줄 메뉴의 ‘…에 놓기’도 같은 곳
  function destOf() {
    const sp = M.space(), d = UI.boxTo && UI.boxTo[sp];
    const inSp = t => !!t && !!S.pages[t.page] && M.pageSpace(S.pages[t.page]) === sp;
    if (d) {
      let z = S.zones[d.zone]; if (z && !inSp(S.tabs[z.tab])) z = null;
      if (!z) { const t = S.tabs[d.tab]; z = inSp(t) ? (M.zonesOf(t.id)[0] || null) : null; }
      if (z) return { z, fixed: true };
    }
    return { z: Canvas.curZone(), fixed: false };
  }
  const pathOf = z => { const t = S.tabs[z.tab], p = t && S.pages[t.page]; return [p && p.name, t && t.name].filter(Boolean).join(' › '); };
  const onScreen = z => !!z && Canvas.zoneShown(z.id);   // v8.0 화 보드의 화 칸도   // 그 구역 띠가 판에 그려져 있음(다른 탭 · 소분류 · 전체 보기면 아님)
  async function pickDest() {
    const d = destOf(), z = d.z; if (!z) { U.toast('먼저 구역이 있어야 해요'); return; }
    const r = await MovePick.open({ box: M.boxRows().length, start: z.id, mark: d.fixed ? z.id : null, title: '상자 — 전부 놓을 곳', text: '고른 곳을 이 기기에 기억해 두고, 상자 아래 ‘전부 ‘…’에’가 늘 그리로 놓아요. 탭을 누르면 그 탭의 맨 앞 구역이에요.', ok: '여기로 정하기', toLabel: '놓을 곳', extra: d.fixed ? [{ id: 'follow', label: '지금 보는 구역 따라가기', icon: 'eye' }] : [] });
    if (!r) return; if (r.extra === 'follow') { follow(); return; }
    const z2 = S.zones[r.zone]; if (!z2) return;
    UI.boxTo = Object.assign({}, UI.boxTo || {}, { [M.space()]: { zone: z2.id, tab: z2.tab } }); saveUI(); render();
    U.toast(`전부 놓을 곳을 정했어요 — ‘${pathOf(z2)} › ${z2.name}’`, 3600);
  }
  function follow() { const sp = M.space(); if (!UI.boxTo || !UI.boxTo[sp]) return; UI.boxTo = Object.assign({}, UI.boxTo, { [sp]: null }); saveUI(); render(); U.toast('이제 지금 보는 구역에 놓아요', 2600); }
  function remove(id) { const b = S.box[id]; if (!b) return; const nm = said(b); tx(`‘${nm}’${eulOf(nm)} 상자에서 뺐어요`, (put, del) => del('box', id)); releaseRows([b]); render(); }
  async function menu(x, y) {
    const n = M.boxRows().length; const dd = destOf(), z = dd.z;
    const r = await U.menu([{ header: `상자 — ${n}개` }, { id: 'all', label: z ? `전부 ‘${Story.zName(z.id)}’에` : '전부 여기에', icon: 'move', dim: !n || !z, hint: dd.fixed && z ? pathOf(z) : '' }, { id: 'to', label: '전부 놓을 곳 고르기…', icon: 'folder', dim: !z }, ...(dd.fixed ? [{ id: 'follow', label: '지금 보는 구역 따라가기', icon: 'eye' }] : []), { id: 'pick', label: '여러 개 고르기', icon: 'picks', dim: !n }, { id: 'img', label: '그림 담기…', icon: 'image' }, 'sep', { id: 'clear', label: '상자 비우기', icon: 'trash', danger: true, dim: !n }], x, y);
    if (r === 'all') putAll();
    else if (r === 'to' && z) pickDest();   // v7.3
    else if (r === 'follow') follow();
    else if (r === 'pick' && n) pickStart();
    else if (r === 'img') pickImages();
    else if (r === 'clear' && n) {
      const rows = M.boxRows(), allV = rows.every(b => typeOf(b) === 'video');
      if (!await U.confirm('상자 비우기', `상자의 ${allV ? `영상 ${n}개` : tally(rows)}를 뺍니다. 되돌리기로 돌아와요.`, '비우기', true)) return;
      const now = M.boxRows(); tx(`상자를 비웠어요 — ${now.length}개`, (put, del) => now.forEach(b => del('box', b.id))); releaseRows(now); render();
    }
  }
  async function rowMenu(id, x, y) {
    const b = S.box[id]; if (!b) return; const z = destOf().z, k = typeOf(b), can = !!z && canIn(b, z.id);   // v7.3 정해 둔 곳
    const items = [{ header: nameOf(b) }, { id: 'put', label: z ? `‘${Story.zName(z.id)}’에 놓기` : '구역에 놓기', icon: 'move', dim: !can, hint: z && !can ? '스크랩존 · 이야기존 판에만' : '' }];
    if (k === 'link') items.push({ id: 'open', label: '열기(새 탭)', icon: 'out' });
    if (k === 'seed' && b.sv) items.push({ id: 'yt', label: `유튜브에서 ${tFmt(b.st)}부터`, icon: 'out' });
    items.push(k === 'text' || k === 'seed' ? { id: 'edit', label: '글 고치기', icon: 'edit' } : k === 'image' ? { id: 'title', label: '이름 바꾸기', icon: 'edit' } : { id: 'title', label: '제목 적기', icon: 'edit' });
    items.push({ id: 'pick', label: '여러 개 고르기', icon: 'picks' }, 'sep', { id: 'rm', label: '상자에서 빼기', icon: 'x', danger: true });
    const r = await U.menu(items, x, y);
    if (r === 'put' && can) drop([id], z.id, null);
    else if (r === 'open') window.open(b.url, '_blank', 'noopener');
    else if (r === 'yt') window.open(`https://www.youtube.com/watch?v=${encodeURIComponent(b.sv)}&t=${Math.floor(b.st || 0)}s`, '_blank', 'noopener');
    else if (r === 'pick') pickStart(id);
    else if (r === 'title') {
      const img = k === 'image', v = await U.prompt(img ? '그림 이름' : k === 'link' ? '링크 제목' : '영상 제목', img ? '이름' : '제목', (img ? b.name : b.title) || ''); if (v == null) return;
      const cur = S.box[id]; if (cur) tx('제목', put => put('box', id, Object.assign({}, cur, img ? { name: v || '그림' } : { title: v })), { quiet: true }); render();
    }
    else if (r === 'edit') {
      const v = await U.dialog({ title: k === 'seed' ? '영감 카드 고치기' : '메모 고치기', cls: 'vb-memod', fields: [{ id: 'v', type: 'textarea', rows: 8, value: b.body || '' }], ok: '고치기' }); if (!v) return;
      const body = String(v.v || '').replace(/\r\n/g, '\n').trim(); const cur = S.box[id]; if ((!body && !(k === 'seed' && cur && cur.sv)) || !cur) return;
      tx('메모 고치기', put => put('box', id, Object.assign({}, cur, { body: body.slice(0, 20000) })), { quiet: true }); render();
    }
    else if (r === 'rm') remove(id);
  }
  /* ---------- v4.8 여러 개 고르기 ---------- */
  function pickStart(id) { build(); if (!UI.box) open(true); if (!pk) pk = { ids: new Set(), last: null }; if (id && S.box[id]) { pk.ids.add(id); pk.last = id; } if (ta) ta.blur(); paintPick(); }
  function pickEnd() { if (!pk) return; pk = null; paintPick(); }
  function pickToggle(id, range) {
    if (!pk || !S.box[id]) return;
    if (range && pk.last && pk.last !== id) {   // Shift+누르기 — 마지막에 고른 줄부터 이 줄까지
      const ids = M.boxRows().map(r => r.id), a = ids.indexOf(pk.last), b = ids.indexOf(id);
      if (a >= 0 && b >= 0) { ids.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(x => pk.ids.add(x)); pk.last = id; paintPick(); return; }
    }
    if (pk.ids.has(id)) { pk.ids.delete(id); if (pk.last === id) pk.last = null; } else { pk.ids.add(id); pk.last = id; }
    paintPick();
  }
  // 그 줄과 한꺼번에 담긴 줄들(담긴 때가 GAP 안에서 이어진 것)
  function batchOf(id) {
    const rows = M.boxRows(), i = rows.findIndex(r => r.id === id); if (i < 0) return [];
    let a = i, b = i; const near = (x, y) => Math.abs((x.at || 0) - (y.at || 0)) <= GAP;
    while (a > 0 && near(rows[a - 1], rows[a])) a--; while (b < rows.length - 1 && near(rows[b], rows[b + 1])) b++;
    return rows.slice(a, b + 1).map(r => r.id);
  }
  function pickAll() { if (!pk) return; const ids = M.boxRows().map(r => r.id); if (ids.length && ids.every(x => pk.ids.has(x))) { pk.ids.clear(); pk.last = null; } else ids.forEach(x => pk.ids.add(x)); paintPick(); }
  function pickBatch() { if (!pk || !pk.last) return; batchOf(pk.last).forEach(x => pk.ids.add(x)); paintPick(); }
  function pickRemove() {
    if (!pk) return; const rows = [...pk.ids].map(id => S.box[id]).filter(Boolean); if (!rows.length) return;
    tx(null, (put, del) => rows.forEach(b => del('box', b.id)), { quiet: true });
    releaseRows(rows); pk = null; render();
    const nm = said(rows[0]), allV = rows.every(b => typeOf(b) === 'video');
    U.toast(rows.length === 1 ? `‘${nm}’${eulOf(nm)} 상자에서 뺐어요` : allV ? `영상 ${rows.length}개를 상자에서 뺐어요` : `${tally(rows)}를 상자에서 뺐어요`, 6000, { label: '되돌리기', fn: undo });
  }
  function paintPick() {
    const h = host(); if (!h || !built) return; const on = !!pk;
    h.classList.toggle('picking', on);
    $('[data-pick]', h).setAttribute('aria-pressed', on ? 'true' : 'false');
    $('.vbx-ft:not(.vbx-pk)', h).hidden = on; $('.vbx-pk', h).hidden = !on;
    $$('.vbx-r', h).forEach(r => { const y = on && pk.ids.has(r.dataset.id); r.classList.toggle('on', y); if (on) r.setAttribute('aria-selected', y ? 'true' : 'false'); else r.removeAttribute('aria-selected'); });
    if (!on) return;
    const rows = M.boxRows(), n = pk.ids.size;
    $('.vbx-pkn', h).textContent = n ? `${n}개 고름` : '뺄 줄을 눌러 고르세요';
    const all = $('[data-pk="all"]', h); all.textContent = rows.length && n === rows.length ? '전부 풀기' : '전부'; all.disabled = !rows.length;
    const bt = pk.last && pk.ids.has(pk.last) ? batchOf(pk.last) : [], more = bt.filter(x => !pk.ids.has(x)).length, bb = $('[data-pk="batch"]', h);
    bb.hidden = !(bt.length >= 2 && more); if (!bb.hidden) { bb.textContent = `같이 담은 ${bt.length}개`; bb.title = '이 줄과 한꺼번에 담긴 것(재생목록 등)을 모두 골라요'; }
    const rm = $('[data-pk="rm"]', h); rm.disabled = !n; $('span', rm).textContent = n ? `${n}개 빼기` : '빼기';
  }
  return { build, open, render, ingest, drop, putAll, pickDest, follow, destOf, remove, pickStart, pickEnd, typeOf, nameOf, namesOf, canIn, addLinks, addMemo, addSeed, seedMode, addImageFiles, get picking() { return !!pk; } };
})();
