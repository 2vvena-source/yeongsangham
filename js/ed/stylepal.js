/* ============================================================
   stylepal.js · 낱개 스타일 모음 창 (이식 2단계 스타일 ② (나) — v0.56, 디자인 견본 ‘문서마다 스타일’ Version 4~6 그대로 · 작가 10/26 15:32 Q1 ○)
   작가 09:44 ‘아예 문서 템플릿과 별도로 운영 — 드래그로 선택했거나/블록마다 따로 저장해둔 견본을 적용하고 싶을 때 쓸 창 · 적용이 쉬웠으면 · 목록도 성의없는 나열이 아니었으면’
   · 10:59 ‘편집 · 삭제 · 자리 바꾸기 · 그룹/탭 · 그룹 이름 · 순서’ · 11:22 ‘이동될 위치에 한 줄로 — 본앱과 이동 스타일 맞춰 · 모양 고치기는 새 팝업 · 앞으로/뒤로 없애’.
   자료(앱 설정 — 데이터 모양 v8의 새 칸, 이사 없음):
     stylePresets: [{ id, name, g?, look }] — 차례 = 배열 차례. look은 바꿀 칸만 { f 글꼴, sz px, b, i, c 색, al 정렬, lh 줄 간격, mt 위 간격, ind 첫 줄 들여쓰기 } — 칸이 없으면 ‘그대로’
     styleGroups: [{ id, name }] — 카드의 g가 그룹 id, 없거나 지운 그룹이면 ‘그룹 없음’
   입힐 곳 · 입히기는 편집기가 맡는다(editor.js palApi — 고른 글자면 글자 꾸밈만, 커서 블록 · 고른 블록이면 + 정렬 · 간격). 이 창은 모음만.
   창(.pick.spl): 머리 · 입힐 곳 줄 · 그룹 탭(전체 · 그룹들 · 그룹 없음 · ＋, 지금 탭의 ⋯) · 카드(보기 문장 + 이름 + 짜임, ⋯ · ×) · 발(지금 모양을 모음에 · 되돌리기 · 닫기).
   끌기 = 앱 블록 끌기(blockdrag.js)와 같은 손놀림: 7px 문턱 · 원래 자리 옅게 · 이름표(.drag-ghost.bdg) · 놓을 자리 포인트 색 선(.dropline) · 탭 위면 탭이 빛남 · Esc.
   낱개 스타일 팝업 = 앱 대화상자(U.dialog): 미리보기 + 이름 · 그룹 · 글꼴 · 크기 · 굵게 · 기울임 · 글자색 · 정렬 + 블록에 입힐 때만 줄 · 위 · 들여(칸마다 ‘그대로’).
   모음 · 그룹을 고친 것은 앱 되돌리기(Store.record — Ctrl+Z), 입히기는 글의 되돌리기. 창의 ‘되돌리기’는 이 창에서 한 마지막 일.
   스타일 창(docstyle.js)과 둘 중 하나만 열린다. 여는 곳: 꾸밈 막대 ‘모음’ · H ▾ / 블록 종류 ▾ 맨 아래 · 블록 손잡이 메뉴 · 문서 창 도구줄 · 원고 상세 도구바 · 설정 › 편집기.
   v0.63(작가 10/27 01:24): 창은 연 단추 바로 아래(아래가 모자라면 위) · 창 밖(글 안 · 편집 도구줄 빼고)을 누르거나 Esc(맨 위일 때)로 닫힘 — 대화상자 안에서도.
   ============================================================ */
const StylePal = (() => {
  const { $, $$, el, esc } = U;
  const PV = '가을비가 그친 아침, 세라는 봉투를 열었다.';
  const ic = (n, c) => Icons.ui(n, c);
  const sets = () => (typeof Store !== 'undefined' && Store.settings ? Store.settings() : {});
  const presets = () => (Array.isArray(sets().stylePresets) ? sets().stylePresets : []).filter(x => x && x.id && x.look);
  const groups = () => (Array.isArray(sets().styleGroups) ? sets().styleGroups : []).filter(g => g && g.id);
  const groupName = g => g ? ((groups().find(x => x.id === g) || {}).name || '그룹 없음') : '그룹 없음';
  const inGroup = (x, gs) => !!x.g && gs.some(g => g.id === x.g);
  const presOf = g => { const gs = groups(); return presets().filter(x => g ? x.g === g : !inGroup(x, gs)); };   // g 없음 = 그룹 없음(지운 그룹의 카드 포함)
  const clone = o => JSON.parse(JSON.stringify(o));

  // ---------- 모양(look) ----------
  const cleanLook = l => { const o = {}; if (!l) return o; if (l.f) o.f = l.f; if (+l.sz) o.sz = +l.sz; if (l.b) o.b = true; if (l.i) o.i = true; if (l.c) o.c = l.c; if (l.al) o.al = l.al; if (+l.lh) o.lh = +l.lh; if (l.mt != null && l.mt !== '') o.mt = +l.mt; if (l.ind != null && l.ind !== '') o.ind = +l.ind; return o; };
  const colorCss = c => !c ? '' : /^#/.test(c) ? c : `var(--${c})`;
  const fontCss = f => f === 'mono' ? 'var(--font-mono)' : `var(--font-${f})`;
  const lookCss = (l, max = 24) => `${l.f ? `font-family:${fontCss(l.f)};` : ''}${l.sz ? `font-size:${Math.min(l.sz, max)}px;` : ''}font-weight:${l.b ? 700 : 'var(--w-body)'};font-style:${l.i ? 'italic' : 'normal'};${l.c ? `color:${colorCss(l.c)};` : ''}${l.al === 'c' ? 'text-align:center;' : l.al === 'r' ? 'text-align:right;' : ''}`;
  const fontName = f => f === 'mono' ? '고정폭' : (typeof DocStyle !== 'undefined' ? DocStyle.fontName(f) : f);
  const COLORS = () => (typeof Editor !== 'undefined' ? Editor.COLORS : []);
  const colorName = c => /^#/.test(c) ? c : ((COLORS().find(x => x[0] === c) || [])[1] || ({ accent: '포인트 색', ink: '먹', 'ink-2': '보조색', 'ink-3': '옅은 색' }[c]) || c);
  const lookSpec = l => [l.f ? fontName(l.f) : '', l.sz ? l.sz + '' : '', l.b ? '굵게' : '', l.i ? '기울임' : '', l.c ? colorName(l.c) : '', l.al === 'c' ? '가운데' : l.al === 'r' ? '오른쪽' : l.al === 'l' ? '왼쪽' : '', l.lh ? '줄 ' + l.lh : '', l.mt != null ? '위 ' + l.mt : '', l.ind != null ? '들여 ' + l.ind + '자' : ''].filter(Boolean).join(' · ') || '바꾸는 것 없음';
  const excerpt = (t, n = 14) => { t = (t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };

  // ---------- 저장 · 되돌리기 ----------
  let cur = null;   // 열린 창 { box, api, st, onDoc, onKey, off, … }
  async function save(nextP, nextG, label) {
    const prevP = clone(presets()), prevG = clone(groups()); nextP = nextP || prevP; nextG = nextG || prevG;
    await Store.saveSettings({ stylePresets: nextP, styleGroups: nextG });
    Store.record(label, () => Store.saveSettings({ stylePresets: prevP, styleGroups: prevG }), () => Store.saveSettings({ stylePresets: nextP, styleGroups: nextG }));
    if (cur) cur.st.hist.push({ kind: 'store', label });
  }
  const uid = p => p + U.uid();

  // ---------- 입힐 곳 ----------
  function targetHtml() {
    const api = cur && cur.api; const t = api && api.alive() ? api.target() : null;
    if (!t) return { ok: false, html: `<span class="mut">입힐 곳 — 문서에서 <b>글자를 고르거나</b> <b>줄을 누르면</b> 여기에 잡혀요</span>` };
    if (t.kind === 'text') return { ok: true, html: `입힐 곳: <b>고른 글자 ${t.n}자</b> <q>${esc(excerpt(t.text))}</q><span class="mut"> — 글자 꾸밈(글꼴 · 크기 · 굵게 · 기울임 · 색)만</span>` };
    return { ok: true, html: `입힐 곳: <b>${t.n > 1 ? `블록 ${t.n}개` : `이 블록 — ${esc(t.name)}`}</b> <q>${esc(excerpt(t.text))}</q><span class="mut"> — 글자 꾸밈 + 정렬 · 줄 · 위 · 들여</span>` };
  }
  function paintTarget() { if (!cur) return; const tl = $('.pal-target', cur.box); if (!tl) return; const t = targetHtml(); tl.classList.toggle('ok', t.ok); $('span', tl).innerHTML = t.html; }

  // ---------- 그리기 ----------
  const tabOf = () => { const t = cur && cur.st.tab; return t && (t === '*' || t === '-' || groups().some(g => g.id === t)) ? t : '*'; };
  function cardHtml(x, drag) {
    return `<div class="pc" data-a="pick" data-id="${esc(x.id)}" role="button" tabindex="0" title="누르면 입힐 곳에 — ${esc(lookSpec(x.look))}${drag ? ' · 끌어서 자리 바꾸기' : ''}"${drag ? ' data-drag="card"' : ''}>
      <div class="pc-pv" style="${lookCss(x.look)}">${esc(PV)}</div><div class="pc-name">${esc(x.name)}</div><div class="pc-spec">${esc(lookSpec(x.look))}</div>
      <span class="pc-tools"><button type="button" class="ibtn sm" data-a="cmenu" data-id="${esc(x.id)}" title="이 모양 — 고치기 · 그룹 옮기기 · 복제 · 빼기">${ic('dots')}</button><button type="button" class="ibtn sm" data-a="del" data-id="${esc(x.id)}" title="모음에서 빼기">${ic('x')}</button></span></div>`;
  }
  function tabsHtml() {
    const t = tabOf(), loose = presOf(null).length, ps = presets();
    const tab = (id, name, n, extra = '') => `<button type="button" class="ptab${t === id ? ' on' : ''}" data-a="tab" data-g="${esc(id)}" role="tab" aria-selected="${t === id}"${extra}>${esc(name)}<small>${n}</small>${t === id && id !== '*' && id !== '-' ? `<i class="ptab-m" data-a="gmenu" data-g="${esc(id)}" title="그룹 — 이름 바꾸기 · 왼쪽으로 · 오른쪽으로 · 새 그룹 · 지우기">${ic('dots')}</i>` : ''}</button>`;
    return `<div class="pal-tabs" role="tablist">${tab('*', '전체', ps.length)}${groups().map(g => tab(g.id, g.name, presOf(g.id).length, ' data-drag="tab" title="끌어서 차례 바꾸기 · 카드를 여기에 떨어뜨리면 이 그룹으로"')).join('')}${loose && groups().length ? tab('-', '그룹 없음', loose) : ''}<button type="button" class="ptab new" data-a="gnew" title="새 그룹">${ic('plus')}</button></div>`;
  }
  function gridHtml() {
    const t = tabOf(), gs = groups();
    if (t === '*') {
      const parts = [...gs.map(g => [g.id, g.name, presOf(g.id)]), ['-', '그룹 없음', presOf(null)]].filter(([, , xs]) => xs.length);
      if (!parts.length) return `<p class="hint pal-empty">아직 모아 둔 모양이 없어요 — 문서에서 글자를 고르거나 줄을 누른 뒤 아래 <b>‘지금 모양을 모음에’</b>로 첫 모양을 두세요</p>`;
      return parts.map(([id, name, xs]) => `${gs.length ? `<div class="pal-gh" data-a="tab" data-g="${esc(id)}" role="button" title="이 그룹만 보기">${esc(name)}<small>${xs.length}</small>${ic('chevron', 'ic chev')}</div>` : ''}${xs.map(x => cardHtml(x, !gs.length)).join('')}`).join('');
    }
    const xs = presOf(t === '-' ? null : t);
    return xs.length ? xs.map(x => cardHtml(x, true)).join('') : `<p class="hint pal-empty">이 그룹은 비어 있어요 — 다른 탭의 카드를 이 탭으로 끌어오거나, ‘지금 모양을 모음에’로 두세요</p>`;
  }
  function render() {
    if (!cur) return; const { box, st } = cur; const t = targetHtml();
    box.innerHTML = `<div class="pk-h"><b>개별 스타일</b><span>모아 둔 모양 — 앱 전체, 문서 템플릿과 따로</span></div>
      <div class="pal-target${t.ok ? ' ok' : ''}">${ic('pick')}<span>${t.html}</span></div>
      ${tabsHtml()}
      ${st.naming ? `<div class="sp-name"><label class="fm-l" for="pal-gname">${st.naming.mode === 'new' ? '새 그룹 이름' : `그룹 이름 바꾸기 — ${esc(groupName(st.naming.id))}`}</label><div class="sp-namer"><input id="pal-gname" class="sp-in" type="text" value="${esc(st.naming.mode === 'new' ? '새 그룹' : groupName(st.naming.id))}" maxlength="20" autocomplete="off"><button type="button" class="ibtn primary sm" data-a="gsave">저장</button><button type="button" class="ibtn line sm" data-a="gcancel">취소</button></div></div>` : ''}
      <div class="pal-grid${tabOf() === '*' ? ' all' : ''}" role="list">${gridHtml()}</div>
      <div class="pk-btns"><button type="button" class="ibtn line" data-a="save" title="입힐 곳의 지금 모양을 이름 붙여 모음에(지금 보는 그룹에)">${ic('plus')}<span>지금 모양을 모음에</span></button><span class="spacer"></span><button type="button" class="ibtn line" data-a="undo" title="이 창에서 한 마지막 일 되돌리기" ${st.hist.length ? '' : 'disabled'}>${ic('restore')}<span>되돌리기</span></button><button type="button" class="ibtn primary" data-a="close">닫기</button></div>`;
    st.sig = sig();
    if (st.naming) { const i = $('#pal-gname', box); if (i) { i.focus(); i.select(); } }
  }
  const sig = () => JSON.stringify([presets(), groups()]);

  // ---------- 열고 닫기 ----------
  // o: { api(편집기 palApi — 없으면 모음 손질만), anchor(연 단추), at(단추 자리 — 숨기기 전에 잰 것, v0.63), x, y }
  function open(o = {}) {
    if (typeof DocStyle !== 'undefined') DocStyle.close(); if (typeof Picker !== 'undefined') Picker.close();
    if (cur) { if (o.api) bind(o.api); return; }
    const box = el(`<div class="pick spl" role="dialog" aria-label="개별 스타일"></div>`); document.body.appendChild(box);
    cur = { box, api: o.api || null, st: { tab: U.local.get('pal-tab', '*'), naming: null, hist: [], sig: '' } };
    render(); place(o);
    box.addEventListener('pointerdown', e => { if (!e.target.closest('input')) e.preventDefault(); });   // 창을 눌러도 문서의 고른 글자 · 커서는 그대로(입힐 곳을 잃지 않게)
    box.addEventListener('click', onClick);
    box.addEventListener('keydown', onKeyIn);
    box.addEventListener('pointerdown', onDragStart);
    // v0.63(작가 10/27 01:24 ‘창이 아닌 다른 곳을 누르거나 Esc를 여러 번 누르면 꺼지게’): 창 밖은 어디를 눌러도 닫힌다 — 글 안(입힐 곳 고르기) · 꾸밈 막대 · 편집 도구줄 · 이 창이 띄운 메뉴 · 팝업만 빼고.
    // 전에는 대화상자(.backdrop) 안을 누르면 닫히지 않아 메모 창 · 문서 창 안에서 연 창이 머리 · 바깥을 눌러도 남았다
    const onDoc = e => { if (!cur || box.contains(e.target) || box.classList.contains('under') || e.target.closest('.menu, .pick, .bpop, .drag-ghost')) return; const ed = cur.api && cur.api.host; if (ed && ed.contains(e.target)) return; if (e.target.closest('.edoc, .bubble, .bh, .wr-bar, .dtools')) return; close(); };   // 글을 고르러 문서를 누르는 것은 바깥이 아님
    // v0.63 Esc: 이 창이 맨 위면(메뉴 · 색 창 · 이 창이 띄운 팝업이 없으면) 바로 닫는다 — 대화상자 안에서 열었을 때 대화상자는 .pick이 있으면 키를 안 받고 이 창은 대화상자가 있으면 안 받아 Esc가 아무 데도 먹지 않던 것
    const onKey = e => { if (e.key !== 'Escape' || !cur || cur.drag || box.classList.contains('under') || document.querySelector('body > .menu, .pick:not(.spl)')) return; if (cur.st.naming) { cur.st.naming = null; render(); e.preventDefault(); e.stopPropagation(); return; } e.stopPropagation(); e.preventDefault(); close(); };
    const onSel = () => { if (!cur) return; clearTimeout(cur.selT); cur.selT = setTimeout(paintTarget, 60); };
    const off = Store.onChange(() => { if (cur && cur.st.sig !== sig() && !cur.st.naming && !cur.drag) render(); });
    setTimeout(() => { if (!cur) return; document.addEventListener('pointerdown', onDoc, true); document.addEventListener('keydown', onKey, true); }, 0);
    document.addEventListener('selectionchange', onSel); document.addEventListener('pointerup', onSel, true); document.addEventListener('keyup', onSel, true);
    Object.assign(cur, { onDoc, onKey, onSel, off });
  }
  // v0.63 자리 = 연 단추 바로 아래, 왼쪽을 단추에 맞춤(앱 팝오버 규칙 — 아래가 모자라면 단추 위, 그래도 모자라면 화면 안으로). 작가 10/27 01:24 ‘너무 왼쪽 위에만 뜸 · 누른 단추 근처에’ — v0.56의 ‘문서 창 옆(글이 보이게)’ 규칙은 뺌.
  // o.at = 단추 자리(꾸밈 막대는 창을 열며 숨기므로 숨기기 전에 잰 것) · o.anchor = 단추 · o.x, o.y = 자리 그대로 · 아무것도 없으면(설정 › 편집기) 화면 위 가운데
  function place(o) {
    const box = cur.box, W = Math.min(440, innerWidth - 16), r = box.getBoundingClientRect(), H = Math.min(r.height, innerHeight - 16);
    let x = o.x, y = o.y;
    if (x == null) {
      let ar = o.at || (o.anchor && o.anchor.getBoundingClientRect ? o.anchor.getBoundingClientRect() : null); if (ar && !ar.width && !ar.height) ar = null;
      if (ar) { x = ar.left; y = ar.bottom + 8; if (y + H > innerHeight - 8) y = ar.top - 8 - H >= 8 ? ar.top - 8 - H : Math.max(8, innerHeight - 8 - H); }
      else { x = (innerWidth - W) / 2; y = 72; }
    }
    box.style.left = Math.max(8, Math.min(x, innerWidth - W - 8)) + 'px'; box.style.top = Math.max(8, Math.min(y, innerHeight - H - 8)) + 'px';
  }
  function close() {
    if (!cur) return; const c = cur; cur = null;
    document.removeEventListener('pointerdown', c.onDoc, true); document.removeEventListener('keydown', c.onKey, true); document.removeEventListener('selectionchange', c.onSel); document.removeEventListener('pointerup', c.onSel, true); document.removeEventListener('keyup', c.onSel, true);
    if (c.off) c.off(); clearTimeout(c.selT); c.box.remove();
  }
  const isOpen = () => !!cur;
  // 지금 쓰는 편집기를 입힐 곳으로(문서를 옮겨 다녀도 창은 그대로)
  function bind(api) { if (!cur || !api) return; cur.api = api; paintTarget(); }

  // ---------- 손놀림 ----------
  async function onClick(e) {
    if (!cur) return; if (cur.clickGuard && Date.now() - cur.clickGuard < 250) { cur.clickGuard = 0; return; }   // 끌어 놓은 바로 그 누름은 입히기가 아님
    const a = e.target.closest('[data-a]'); if (!a || !cur.box.contains(a)) return; const act = a.dataset.a, st = cur.st;
    if (act === 'close') { close(); return; }
    if (act === 'pick') { pick(a.dataset.id); return; }
    if (act === 'del') { e.stopPropagation(); remove(a.dataset.id); return; }
    if (act === 'cmenu') { e.stopPropagation(); cardMenu(a.dataset.id, a); return; }
    if (act === 'tab') { st.tab = a.dataset.g; st.naming = null; U.local.set('pal-tab', st.tab); render(); return; }
    if (act === 'gmenu') { e.stopPropagation(); groupMenu(a.dataset.g, a); return; }
    if (act === 'gnew') { st.naming = { mode: 'new' }; render(); return; }
    if (act === 'gcancel') { st.naming = null; render(); return; }
    if (act === 'gsave') { saveGroupName(); return; }
    if (act === 'save') { saveNow(); return; }
    if (act === 'undo') { undoLast(); return; }
  }
  function onKeyIn(e) {
    if (e.target.id === 'pal-gname') { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); saveGroupName(); } return; }
    const pc = e.target.closest && e.target.closest('.pc'); if (pc && e.target === pc && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(pc.dataset.id); }
  }
  function pick(id) {
    const x = presets().find(y => y.id === id); if (!x) return; const api = cur.api;
    if (!api || !api.alive()) { U.toast('먼저 문서를 열고 글자를 고르거나 줄을 누르세요 — 그다음 카드를', 3000); return; }
    const t = api.apply(x.look); if (!t) { U.toast('먼저 문서에서 글자를 고르거나 줄을 누르세요 — 그다음 카드를', 3000); return; }
    cur.st.hist.push({ kind: 'apply', api, label: x.name }); render();
    U.toast(t.kind === 'text' ? `‘${x.name}’을 고른 글자 ${t.n}자에 입혔어요` : `‘${x.name}’을 ${t.n > 1 ? `블록 ${t.n}개` : '이 블록'}에 입혔어요 — 글자 꾸밈 + 정렬 · 간격`, 2600);
  }
  async function remove(id) { const x = presets().find(y => y.id === id); if (!x) return; await save(presets().filter(y => y.id !== id), null, `모음에서 빼기 ‘${x.name}’`); U.toast(`‘${x.name}’을 모음에서 뺐어요 — 이미 입힌 글은 그대로(Ctrl+Z)`, 2800); }
  async function cardMenu(id, btn) {
    const x = presets().find(y => y.id === id); if (!x) return; const r = btn.getBoundingClientRect(), gs = groups();
    const v = await U.menu([{ header: x.name }, { id: 'edit', label: '모양 고치기… (이름 · 그룹도)', icon: 'tools' },
      { id: 'grp', label: `그룹 옮기기 (지금 ${groupName(inGroup(x, gs) ? x.g : null)})`, icon: 'folder', kids: [...gs.map(g => ({ id: 'g:' + g.id, label: g.name, on: x.g === g.id })), { id: 'g:', label: '그룹 없음', on: !inGroup(x, gs) }, 'sep', { id: 'g+', label: '새 그룹을 만들어 거기로…', icon: 'plus' }] },
      { id: 'dup', label: '복제', icon: 'copy' }, 'sep', { id: 'del', label: '모음에서 빼기', icon: 'trash', danger: true }], r.left, r.bottom + 4);
    if (!v) return;
    if (v === 'edit') { const d = await dialog({ mode: 'edit', id, name: x.name, g: inGroup(x, gs) ? x.g : '', look: x.look }); if (!d) return; if (d.del) { remove(id); return; } await save(presets().map(y => y.id === id ? { ...y, name: d.name, look: d.look, ...(d.g ? { g: d.g } : { g: null }) } : y).map(tidy), null, `모양 고치기 ‘${d.name}’`); U.toast(`‘${d.name}’을 고쳤어요 — 이미 입힌 글은 그대로`, 2600); return; }
    if (v === 'dup') { const ps = presets(), i = ps.findIndex(y => y.id === id), c = { ...clone(x), id: uid('sp'), name: x.name + ' 사본' }; ps.splice(i + 1, 0, c); await save(ps, null, `복제 ‘${x.name}’`); U.toast(`‘${c.name}’을 만들었어요`); return; }
    if (v === 'del') { remove(id); return; }
    if (v === 'g+') { const gid = uid('sg'); await save(presets().map(y => y.id === id ? { ...y, g: gid } : y), [...gs, { id: gid, name: '새 그룹' }], '새 그룹으로 옮기기'); if (cur) { cur.st.tab = gid; cur.st.naming = { mode: 'rename', id: gid }; render(); } return; }
    if (v.startsWith('g:')) { const g = v.slice(2) || null; await save(presets().map(y => y.id === id ? tidy({ ...y, g }) : y), null, `그룹 옮기기 ‘${x.name}’`); U.toast(`‘${x.name}’을 ‘${groupName(g)}’으로 옮겼어요`); }
  }
  const tidy = y => { const o = { ...y }; if (!o.g) delete o.g; return o; };
  async function groupMenu(gid, btn) {
    const gs = groups(), gi = gs.findIndex(g => g.id === gid); if (gi < 0) return; const r = btn.getBoundingClientRect();
    const v = await U.menu([{ header: `그룹 — ${gs[gi].name}` }, { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, { id: 'left', label: '왼쪽으로', icon: 'back' }, { id: 'right', label: '오른쪽으로', icon: 'fwd' }, 'sep', { id: 'new', label: '새 그룹…', icon: 'plus' }, { id: 'del', label: `이 그룹 지우기 (카드 ${presOf(gid).length}개는 ‘그룹 없음’으로)`, icon: 'trash', danger: true }], r.left, r.bottom + 4);
    if (!v || !cur) return;
    if (v === 'rename') { cur.st.naming = { mode: 'rename', id: gid }; render(); return; }
    if (v === 'new') { cur.st.naming = { mode: 'new' }; render(); return; }
    if (v === 'left' || v === 'right') { const to = gi + (v === 'left' ? -1 : 1); if (to < 0 || to >= gs.length) { U.toast(v === 'left' ? '이미 맨 왼쪽이에요' : '이미 맨 오른쪽이에요'); return; } const ng = gs.slice(); const [g] = ng.splice(gi, 1); ng.splice(to, 0, g); await save(null, ng, '그룹 차례'); return; }
    if (v === 'del') { const nm = gs[gi].name; await save(presets().map(y => y.g === gid ? tidy({ ...y, g: null }) : y), gs.filter(g => g.id !== gid), `그룹 지우기 ‘${nm}’`); if (cur) { cur.st.tab = '*'; render(); } U.toast(`그룹 ‘${nm}’을 지웠어요 — 카드는 ‘그룹 없음’에 그대로(Ctrl+Z)`, 3000); }
  }
  async function saveGroupName() {
    const st = cur.st, i = $('#pal-gname', cur.box), name = (i ? i.value : '').trim(); if (!name) { U.toast('그룹 이름을 써 주세요'); if (i) i.focus(); return; }
    const gs = groups();
    if (st.naming.mode === 'new') { const id = uid('sg'); st.naming = null; st.tab = id; U.local.set('pal-tab', id); await save(null, [...gs, { id, name }], `새 그룹 ‘${name}’`); U.toast(`그룹 ‘${name}’을 만들었어요 — 카드를 이 탭으로 끌어오거나 ‘지금 모양을 모음에’`, 3000); }
    else { const id = st.naming.id; st.naming = null; await save(null, gs.map(g => g.id === id ? { ...g, name } : g), `그룹 이름 ‘${name}’`); U.toast(`그룹 이름을 ‘${name}’으로 바꿨어요`); }
    if (cur) render();
  }
  async function saveNow() {
    const api = cur.api; const look = api && api.alive() ? api.at() : null;
    if (!look) { U.toast('먼저 문서에서 글자를 고르거나 줄을 누르세요 — 그 모양을 모음에 둬요', 3000); return; }
    const t = tabOf(), g = t === '*' || t === '-' ? '' : t;
    const d = await dialog({ mode: 'new', name: '내 모양 ' + (presets().length + 1), g, look }); if (!d) return;
    const x = { id: uid('sp'), name: d.name, look: d.look, ...(d.g ? { g: d.g } : {}) };
    await save([...presets(), x], null, `모음에 두기 ‘${d.name}’`); U.toast(`‘${d.name}’을 모음${d.g ? `의 ‘${groupName(d.g)}’` : ''}에 두었어요`, 2600);
  }
  async function undoLast() {
    const h = cur.st.hist.pop(); if (!h) return;
    if (h.kind === 'apply') { if (h.api.alive()) h.api.undo(); U.toast(`되돌림: ‘${h.label}’ 입히기`); }
    else { const l = await Store.undoTop(h.label); U.toast(l ? '되돌림: ' + l : '되돌릴 것이 없습니다.'); }
    if (cur) render();
  }

  // ---------- 끌어서 자리 바꾸기(앱 블록 끌기와 같은 손놀림) ----------
  function onDragStart(e) {
    if (!cur || (e.button !== 0 && e.pointerType === 'mouse')) return; const box = cur.box;
    const h = e.target.closest('[data-drag]'); if (!h || !box.contains(h) || e.target.closest('.pc-tools, .ptab-m')) return;
    const kind = h.dataset.drag, id = kind === 'card' ? h.dataset.id : h.dataset.g, sx = e.clientX, sy = e.clientY, pid = e.pointerId;
    const area = kind === 'card' ? $('.pal-grid', box) : $('.pal-tabs', box); if (!area) return;
    const label = kind === 'card' ? (presets().find(x => x.id === id) || {}).name : groupName(id);
    let started = false, ghost = null, line = null, target = null;
    const start = () => { started = true; cur.drag = true; U.closeMenu && U.closeMenu(); h.classList.add('ghost'); document.documentElement.classList.add('pdragging'); ghost = el(`<div class="drag-ghost bdg over-pick" aria-hidden="true">${ic(kind === 'card' ? 'pal' : 'folder')}<span>${esc(label || '')}</span></div>`); document.body.appendChild(ghost); line = el('<div class="dropline" aria-hidden="true" hidden></div>'); area.style.position = 'relative'; area.appendChild(line); };
    const at = (x, y) => { if (!ghost) return; ghost.style.left = x + 'px'; ghost.style.top = y + 'px'; };
    const vertical = () => area.classList.contains('one') || getComputedStyle(area).gridTemplateColumns.split(' ').length < 2;   // 한 열(좁은 창)이면 선이 가로
    const showLine = (r, side) => { const br = area.getBoundingClientRect(); line.hidden = false;
      if (kind === 'card' && vertical()) { const y = side === 'before' ? r.top - 4 : r.bottom + 1; line.style.left = (r.left - br.left + area.scrollLeft) + 'px'; line.style.top = (Math.max(br.top + 1, Math.min(br.bottom - 4, y)) - br.top + area.scrollTop) + 'px'; line.style.width = r.width + 'px'; line.style.height = '3px'; return; }
      let x = side === 'before' ? r.left - 5 : r.right + 2; x = Math.max(br.left + 1, Math.min(br.right - 4, x)); line.style.left = (x - br.left + area.scrollLeft) + 'px'; line.style.top = (r.top - br.top + area.scrollTop) + 'px'; line.style.width = '3px'; line.style.height = r.height + 'px'; };   // 칸 가장자리의 선은 칸 안쪽으로(굴림 칸에 잘리지 않게)
    const find = (x, y) => {
      if (kind === 'card') { const hit = document.elementFromPoint(x, y), tab = hit && hit.closest && hit.closest('.spl .ptab[data-g]'); if (tab && tab.dataset.g !== '*') return { kind: 'tab', g: tab.dataset.g, el: tab }; }
      const els = [...area.querySelectorAll(kind === 'card' ? '.pc' : '.ptab[data-g]')].filter(d => !d.classList.contains('ghost') && (kind === 'card' || !['*', '-'].includes(d.dataset.g)));
      let best = null, bd = Infinity;
      for (const d of els) { const r = d.getBoundingClientRect(); const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0, dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = { el: d, r }; } }
      if (!best || bd > 140 * 140) return null;
      const before = kind === 'card' && vertical() ? y < best.r.top + best.r.height / 2 : x < best.r.left + best.r.width / 2;
      return { kind: 'slot', el: best.el, r: best.r, side: before ? 'before' : 'after' };
    };
    const paint = t => { $$('.spl .ptab.over').forEach(d => d.classList.remove('over')); if (!line) return; if (!t) { line.hidden = true; return; } if (t.kind === 'tab') { line.hidden = true; t.el.classList.add('over'); $('span', ghost).textContent = `${label} → ‘${groupName(t.g === '-' ? null : t.g)}’으로`; return; } $('span', ghost).textContent = label || ''; showLine(t.r, t.side); };
    const move = ev => { if (ev.pointerId !== pid) return; if (!started) { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 7) return; start(); } ev.preventDefault(); at(ev.clientX, ev.clientY); target = find(ev.clientX, ev.clientY); if (target && target.kind === 'slot' && target.el === h) target = null; paint(target); };
    const finish = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', finish); document.removeEventListener('keydown', key, true); if (ghost) ghost.remove(); if (line) line.remove(); h.classList.remove('ghost'); $$('.spl .ptab.over').forEach(d => d.classList.remove('over')); document.documentElement.classList.remove('pdragging'); if (cur) cur.drag = false; };
    const key = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); finish(); } };
    const up = async ev => {
      if (ev.pointerId !== pid) return; const t = target, was = started; finish(); if (!was || !cur) return; cur.clickGuard = Date.now(); if (!t) return;
      if (kind === 'card') {
        const ps = presets(), x = ps.find(y => y.id === id); if (!x) return;
        if (t.kind === 'tab') { const g = t.g === '-' ? null : t.g; await save(ps.map(y => y.id === id ? tidy({ ...y, g }) : y), null, `그룹 옮기기 ‘${x.name}’`); U.toast(`‘${x.name}’을 ‘${groupName(g)}’으로 옮겼어요`); return; }
        const to = ps.find(y => y.id === t.el.dataset.id); if (!to || to === x) return;
        const rest = ps.filter(y => y.id !== id); let ti = rest.indexOf(to); if (t.side === 'after') ti += 1; const nx = tidy({ ...x, g: to.g || null }); rest.splice(ti, 0, nx);
        await save(rest, null, `차례 바꾸기 ‘${x.name}’`); return;
      }
      const gs = groups(), fi = gs.findIndex(g => g.id === id); if (fi < 0) return; const ng = gs.slice(); const [g] = ng.splice(fi, 1); let ti = ng.findIndex(gg => gg.id === t.el.dataset.g); if (ti < 0) return; if (t.side === 'after') ti += 1; ng.splice(ti, 0, g);
      await save(null, ng, '그룹 차례');
    };
    try { h.setPointerCapture(pid); } catch (x) { /* 넘어감 */ }
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', finish); document.addEventListener('keydown', key, true);
  }

  // ---------- 낱개 스타일 팝업(모양 고치기 · 모음에 두기 — 앱 대화상자 틀) ----------
  // d: { mode 'new'|'edit', id?, name, g, look } → { name, g, look } | { del: true } | null
  async function dialog(d) {
    const L = cleanLook(d.look); const DS = typeof DocStyle !== 'undefined' ? DocStyle : null;
    const fonts = (DS ? DS.fontKeys() : []).filter(([k]) => k);
    const LHS = DS ? DS.LHS : [24, 28, 32, 36], MTS = DS ? DS.MTS : [0, 4, 8, 12, 18, 24], INDS = DS ? DS.INDS : [0, 1, 2];
    const chip = (a, v, on, label, title) => `<button type="button" class="${on ? 'on' : ''}" data-pa="${a}" data-v="${esc(v)}"${title ? ` title="${esc(title)}"` : ''}>${label}</button>`;
    const row = (label, inner) => `<div class="pd-l">${esc(label)}</div><div class="pd-c">${inner}</div>`;
    const formHtml = () => `<div class="pd-form">
      ${row('글꼴', `<div class="chips-f sm">${chip('f', '', !L.f, '그대로', '글꼴은 바꾸지 않음')}${fonts.map(([k, n]) => chip('f', k, L.f === k, `<span style="font-family:${fontCss(k)}">${esc(n)}</span>`)).join('')}</div>`)}
      ${row('크기', `<div class="chips-f sm">${chip('sz0', '', !L.sz, '그대로', '크기는 바꾸지 않음')}</div><span class="pd-size">${chip('sz', '-1', false, '−', '작게')}<span class="pd-szv">${L.sz ? L.sz + 'px' : '—'}</span>${chip('sz', '1', false, '+', '크게')}</span>`)}
      ${row('굵게 · 기울임', `<div class="chips-f sm">${chip('b', '', !!L.b, '<b>굵게</b>', '켜면 굵게, 끄면 그대로')}${chip('i', '', !!L.i, '<i>기울임</i>', '켜면 기울임, 끄면 그대로')}</div>`)}
      ${row('글자색', `<span class="swrow">${COLORS().map(([c, n]) => `<button type="button" class="swb${L.c === c ? ' on' : ''}" data-pa="c" data-v="${c}" title="${esc(n)}" style="--c:var(--${c})"></button>`).join('')}${L.c && /^#/.test(L.c) ? `<button type="button" class="swb on" data-pa="c" data-v="${esc(L.c)}" title="지금 색" style="--c:${esc(L.c)}"></button>` : ''}<button type="button" class="swb none${!L.c ? ' on' : ''}" data-pa="c" data-v="" title="그대로(바꾸지 않음)">×</button><button type="button" class="swb more" data-pa="cmore" title="다른 색…">…</button></span>`)}
      ${row('정렬', `<div class="chips-f sm">${chip('al', '', !L.al, '그대로')}${chip('al', 'l', L.al === 'l', ic('alignL'), '왼쪽')}${chip('al', 'c', L.al === 'c', ic('alignC'), '가운데')}${chip('al', 'r', L.al === 'r', ic('alignR'), '오른쪽')}</div>`)}
      <div class="pd-sub">블록에 입힐 때만 — 글자를 골라 입히면 쓰이지 않아요</div>
      ${row('줄 간격', `<div class="chips-f sm">${chip('lh', '', !L.lh, '그대로')}${LHS.map(n => chip('lh', n, L.lh === n, String(n))).join('')}</div>`)}
      ${row('위 간격', `<div class="chips-f sm">${chip('mt', '', L.mt == null, '그대로')}${MTS.map(n => chip('mt', n, L.mt === n, n ? String(n) : '없음')).join('')}</div>`)}
      ${row('첫 줄 들여쓰기', `<div class="chips-f sm">${chip('ind', '', L.ind == null, '그대로')}${INDS.map(n => chip('ind', n, L.ind === n, n ? n + '자' : '없음')).join('')}</div>`)}
    </div>`;
    const gs = groups(); if (cur) cur.box.classList.add('under');
    const v = await U.dialog({ title: d.mode === 'edit' ? '낱개 스타일 — 모양 고치기' : '낱개 스타일 — 모음에 두기', text: d.mode === 'edit' ? '고쳐도 이미 입힌 글은 그대로예요' : '입힐 곳의 지금 모양으로 시작해요 — 고쳐서 두어도 돼요', cls: 'pdlg', wide: true,
      body: `<div class="pd-pv" style="${lookCss(L)}">${esc(PV)}</div>`,
      fields: [{ id: 'name', label: '이름', value: d.name, placeholder: '이 모양의 이름' }, ...(gs.length ? [{ id: 'g', label: '그룹', type: 'chips', value: d.g || '', options: [...gs.map(g => ({ value: g.id, label: g.name })), { value: '', label: '그룹 없음' }] }] : []), { id: 'form', type: 'html', html: formHtml() }],
      ok: d.mode === 'edit' ? '저장' : '모음에 두기', extra: d.mode === 'edit' ? [{ id: 'del', label: '빼기', icon: 'trash', danger: true }] : [],
      onMount: dlg => {
        const host = dlg.querySelector('#f-form'), pv = dlg.querySelector('.pd-pv');
        const paint = () => { host.innerHTML = formHtml(); pv.setAttribute('style', lookCss(L)); };
        host.addEventListener('click', e => {
          const b = e.target.closest('[data-pa]'); if (!b) return; const a = b.dataset.pa, v = b.dataset.v;
          if (a === 'f') { if (v) L.f = v; else delete L.f; }
          else if (a === 'sz0') delete L.sz;
          else if (a === 'sz') { const s0 = L.sz || 16, d1 = +v, step = (d1 > 0 ? s0 >= 16 : s0 > 16) ? 2 : 1; L.sz = Math.max(10, Math.min(40, s0 + d1 * step)); }
          else if (a === 'b') { if (L.b) delete L.b; else L.b = true; }
          else if (a === 'i') { if (L.i) delete L.i; else L.i = true; }
          else if (a === 'c') { if (v) L.c = v; else delete L.c; }
          else if (a === 'cmore') { const r = b.getBoundingClientRect(); Picker.open({ x: r.left, y: r.bottom + 8, value: /^#/.test(L.c || '') ? L.c : '#3A5BA0', alpha: false, title: '낱개 스타일 글자색', onPreview: c => pv.style.color = c, onCancel: () => { pv.setAttribute('style', lookCss(L)); }, onPick: c => { L.c = c; paint(); } }); return; }
          else if (a === 'al') { if (v) L.al = v; else delete L.al; }
          else if (a === 'lh') { if (v) L.lh = +v; else delete L.lh; }
          else if (a === 'mt') { if (v !== '') L.mt = +v; else delete L.mt; }
          else if (a === 'ind') { if (v !== '') L.ind = +v; else delete L.ind; }
          paint();
        });
      } });
    if (cur) cur.box.classList.remove('under');
    if (!v) return null;
    if (v.__extra === 'del') return { del: true };
    const name = (v.name || '').trim() || d.name || '내 모양';
    return { name, g: gs.length ? (v.g || '') : (d.g || ''), look: cleanLook(L) };
  }

  return { open, close, isOpen, bind, presets, groups, lookCss, lookSpec, dialog, cleanLook };
})();
