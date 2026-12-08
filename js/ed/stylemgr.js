/* ============================================================
   stylemgr.js · 스타일 템플릿 관리 공간 (이식 2단계 스타일 ② (다) — v0.56, 디자인 견본 ‘문서마다 스타일’ Version 2~4의 관리 공간 · 작가 10/26 15:32 Q1 ○ ‘일단 해보세요. 직접 봐봐야겠습니다’)
   작가 01:15 ‘템플릿 관리하는 공간은 가독성 좋게 — 그냥 드롭다운 메뉴면 안됨 · 우리 사이트에 맞게 · 직관성 · 사용자 친화’.
   자리: 설정(톱니) › 편집기 › 스타일 템플릿(settings.js가 #s-stm에 mount) · 스타일 창 머리의 ‘관리’가 이리로(focus(지금 템플릿)).
   보여 주는 것: 템플릿 카드(다섯 줄 미리보기 + 이름 + 내장 / 내장 · 고쳐 둠 / 내 템플릿 + 처음 템플릿으로 쓰는 곳) → 누른 카드 아래에 그 템플릿:
     이름(내 템플릿만 — 제자리 칸 · Enter) · 메모(한 줄) · 복제 · 지우기(내 템플릿 — 앱 창으로 한 번 더, 따르던 문서는 ‘기본’) · 처음대로(고쳐 둔 내장) · 표(줄 이름이 그 스타일 모양)
     → 새 문서의 처음 템플릿 네 자리(원고 페이지의 화 · 설계실 문서 · 작업실 문서 · 그 밖 = 작품 기본) 칩.
   자료는 docstyle.js 그대로(앱 설정 styleTpls · styleFirst — 데이터 모양 v8). 고친 것은 앱 되돌리기(Store.record — Ctrl+Z).
   모양 자체를 고치는 곳은 문서의 스타일 창(견본 글 → 꾸밈 막대 → ‘템플릿에 저장’) — 여기서는 이름 · 메모 · 복제 · 지우기 · 처음대로 · 처음 템플릿.
   ============================================================ */
const StyleMgr = (() => {
  const { $, $$, el, esc } = U;
  const DS = () => DocStyle;
  let host = null, sel = null, renaming = false, sig = '';
  const ic = (n, c) => Icons.ui(n, c);
  const sets = () => Store.settings();
  const firstMap = () => ({ ...DS().FIRST0, ...(sets().styleFirst || {}) });
  // 자리 차례(작가 답 Q1 (다): 원고의 화 · 설계실 · 작업실 · 그 밖)
  const PLACES = [['ms', '원고 페이지의 화', '새 화 본문'], ['design', '설계실 문서', '설계실 묶음 게시판의 새 문서'], ['desk', '작업실 문서', '작업실 묶음 게시판의 새 문서'], ['work', '그 밖', '자리가 정해지지 않은 게시판의 새 문서 — 작품 기본']];
  const placeName = k => (PLACES.find(p => p[0] === k) || [k, k])[1];
  const kindOf = t => DS().isBuiltin(t.id) ? (t.edited ? '내장 · 고쳐 둠' : '내장') : '내 템플릿';

  // 카드 미리보기: 제목 1 · 바탕글 · 대사 · 제목 2 · 인용(견본 cardHtml 그대로)
  function cardPv(t) {
    const line = (k, text) => { const s = t.styles[k] || DS().S0; return `<span class="stm-l" style="${DS().pvStyle(s, k)};font-size:${Math.max(7, Math.round(s.sz * 0.46))}px;line-height:${Math.max(9, Math.round(s.lh * 0.46))}px;margin-top:${Math.round((s.mt || 0) * 0.4)}px;text-align:${s.al === 'c' ? 'center' : s.al === 'r' ? 'right' : 'left'};text-indent:${s.ind ? s.ind * 0.46 + 'em' : 0}">${esc(text)}</span>`; };
    return `<span class="stm-pv">${line('h1', '봉투')}${line('p', '세라는 봉투를 탁자 위에 내려놓았다. 겉봉은 오래 접혀 있던 종이처럼 바래 있었다.')}${line('dlg', '“이게 뭔데요?” 이서가 물었다.')}${line('h2', '아침')}${line('quote', '— 네가 이 글을 읽을 때쯤이면')}</span>`;
  }
  function render() {
    if (!host) return;
    const all = DS().tplAll(), ts = Object.values(all); if (!all[sel]) sel = 'base'; const t = all[sel], f = firstMap();
    const firsts = id => PLACES.filter(([k]) => (all[f[k]] ? f[k] : 'base') === id).map(p => p[1]);
    const cards = ts.map(x => { const fs = firsts(x.id); return `<button type="button" class="stm-c${x.id === sel ? ' on' : ''}" data-a="sel" data-v="${esc(x.id)}" role="radio" aria-checked="${x.id === sel}">${cardPv(x)}<span class="stm-n"><b>${esc(x.name)}</b><small>${kindOf(x)}</small></span><span class="stm-u">${fs.length ? `처음 템플릿: ${esc(fs.join(' · '))}` : '처음 템플릿으로 쓰는 곳 없음'}</span></button>`; }).join('');
    const builtin = DS().isBuiltin(t.id);
    const rows = DS().KEYS.map(k => DS().styleRow(k, t.styles[k], false, false)).join('');
    host.innerHTML = `<div class="stm">
      <div class="stm-cards" role="radiogroup" aria-label="스타일 템플릿">${cards}</div>
      <div class="stm-d">
        <div class="stm-h">${renaming && !builtin ? `<input class="sp-in stm-rn" id="stm-rn" type="text" value="${esc(t.name)}" maxlength="24" autocomplete="off" aria-label="템플릿 이름">` : `<h5 class="stm-name">${esc(t.name)}</h5>`}<span class="chip">${kindOf(t)}</span><span class="spacer"></span>
          ${builtin ? '' : `<button type="button" class="ibtn line sm" data-a="rename">${ic('edit')}<span>이름 바꾸기</span></button>`}<button type="button" class="ibtn line sm" data-a="dup">${ic('copy')}<span>복제</span></button>${builtin ? `<button type="button" class="ibtn line sm" data-a="reset" ${t.edited ? '' : 'disabled'} title="고쳐 둔 것을 풀고 내장 모양으로">${ic('restore')}<span>처음대로</span></button>` : `<button type="button" class="ibtn line sm dangerb" data-a="del" title="지우면 이 템플릿을 따르던 문서는 ‘기본’을 따라요">${ic('trash')}<span>지우기</span></button>`}</div>
        <div class="stm-memo"><label class="fm-l" for="stm-memo">메모</label><input class="sp-in" id="stm-memo" type="text" value="${esc(t.note || '')}" maxlength="60" placeholder="이 템플릿의 쓰임 — 예: 연재 원고 · 블로그 연재" autocomplete="off"></div>
        <div class="stm-tw"><table class="sp-table">${DS().TBL_HEAD}<tbody>${rows}</tbody></table></div>
        <p class="hint">모양은 문서의 스타일 창에서 고쳐요 — 견본 글을 눌러 꾸민 뒤 ‘템플릿에 저장’.</p>
      </div>
      <div class="stm-f"><div class="stm-fh">새 문서의 처음 템플릿</div>${PLACES.map(([k, label, note]) => `<div class="stm-fr"><span class="stm-fl" title="${esc(note)}">${esc(label)}</span><div class="chips-f sm">${ts.map(x => `<button type="button" data-a="first" data-k="${k}" data-v="${esc(x.id)}" class="${(all[f[k]] ? f[k] : 'base') === x.id ? 'on' : ''}" aria-pressed="${(all[f[k]] ? f[k] : 'base') === x.id}">${esc(x.name)}</button>`).join('')}</div></div>`).join('')}</div>
    </div>`;
    sig = curSig();
    if (renaming) { const i = $('#stm-rn', host); if (i) { i.focus(); i.select(); } }
  }
  const curSig = () => JSON.stringify([sets().styleTpls || null, sets().styleFirst || null, sel, renaming, sets().fontBody, sets().fontTitle, sets().fontNote]);
  function paint(force) { if (!host) return; const ae = document.activeElement; if (!force && (curSig() === sig || (ae && host.contains(ae) && ae.tagName === 'INPUT'))) return; render(); }
  // 앱 설정 한 칸을 고치고 되돌리기에 남김
  async function setRec(label, patch, prev) { await Store.saveSettings(patch); Store.record(label, () => Store.saveSettings(prev), () => Store.saveSettings(patch)); }
  const entry = id => { const u = (sets().styleTpls || {})[id]; return u ? JSON.parse(JSON.stringify(u)) : null; };
  async function saveTplRec(t, label) { const prev = entry(t.id); const next = { id: t.id, name: t.name, note: t.note || '', styles: t.styles, at: t.at || U.now() }; await setRec(label, { styleTpls: { [t.id]: next } }, { styleTpls: { [t.id]: prev } }); }
  async function commitName() {
    const i = $('#stm-rn', host); if (!i) { renaming = false; return; } const name = i.value.trim(); renaming = false; const t = DS().tplOf(sel);
    if (name && name !== t.name) { await saveTplRec({ ...t, name }, `템플릿 이름 ‘${name}’`); U.toast(`이름을 ‘${name}’으로 바꿨어요`); }
    render();
  }
  async function commitMemo() { const i = $('#stm-memo', host); if (!i) return; const t = DS().tplOf(sel), note = i.value.trim(); if (note === (t.note || '')) return; await saveTplRec({ ...t, note }, `템플릿 메모 ‘${t.name}’`); }
  function wire() {
    host.addEventListener('click', async e => {
      const a = e.target.closest('[data-a]'); if (!a || !host.contains(a)) return; const act = a.dataset.a, all = DS().tplAll();
      if (act === 'sel') { if (renaming) await commitName(); sel = a.dataset.v; renaming = false; render(); const c = $(`.stm-c[data-v="${CSS.escape(sel)}"]`, host); if (c) c.focus({ preventScroll: true }); return; }
      const t = all[sel]; if (!t) return;
      if (act === 'rename') { renaming = true; render(); return; }
      if (act === 'dup') { const id = DS().newTplId(), name = t.name + ' 사본'; await setRec(`템플릿 복제 ‘${t.name}’`, { styleTpls: { [id]: { id, name, note: `‘${t.name}’을 복제`, styles: t.styles, at: U.now() } } }, { styleTpls: { [id]: null } }); sel = id; render(); U.toast(`‘${name}’을 만들었어요 — 문서의 스타일 창 띠에도 나와요`, 2600); return; }
      if (act === 'reset') { if (!t.edited) return; await setRec(`템플릿 처음대로 ‘${t.name}’`, { styleTpls: { [t.id]: null } }, { styleTpls: { [t.id]: entry(t.id) } }); U.toast(`‘${t.name}’을 내장 모양으로 되돌렸어요(Ctrl+Z)`); return; }
      if (act === 'del') {
        if (!(await U.confirm('템플릿 지우기', `‘${t.name}’을 지워요. 이 템플릿을 따르던 문서는 ‘기본’을 따라요(Ctrl+Z로 되돌릴 수 있어요).`, '지우기', true))) return;
        const f = sets().styleFirst || {}, fix = Object.fromEntries(Object.entries(f).filter(([, v]) => v === t.id).map(([k]) => [k, 'base'])), back = Object.fromEntries(Object.keys(fix).map(k => [k, t.id]));
        await setRec(`템플릿 지우기 ‘${t.name}’`, { styleTpls: { [t.id]: null }, ...(Object.keys(fix).length ? { styleFirst: fix } : {}) }, { styleTpls: { [t.id]: entry(t.id) }, ...(Object.keys(back).length ? { styleFirst: back } : {}) });
        sel = 'base'; render(); U.toast(`‘${t.name}’을 지웠어요`); return;
      }
      if (act === 'first') { const k = a.dataset.k, v = a.dataset.v, f0 = firstMap(); if (f0[k] === v) return; await setRec(`처음 템플릿 — ${placeName(k)}`, { styleFirst: { [k]: v } }, { styleFirst: { [k]: (sets().styleFirst || {})[k] || null } }); U.toast(`${placeName(k)} — 새 문서는 ‘${(all[v] || {}).name}’으로`); return; }
    });
    host.addEventListener('keydown', e => {
      if (e.target.id === 'stm-rn') { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); commitName(); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); renaming = false; render(); } return; }
      if (e.target.id === 'stm-memo' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.target.blur(); }
    });
    host.addEventListener('focusout', e => { if (e.target.id === 'stm-rn' && renaming) commitName(); if (e.target.id === 'stm-memo') commitMemo(); });
  }
  function mount(h) { if (host === h) return; host = h; wire(); render(); }
  // 스타일 창의 ‘관리’ — 그 템플릿을 고른 채로 이 자리를 보이게
  function focus(id) { if (id) sel = id; renaming = false; if (!host) return; render(); requestAnimationFrame(() => { const head = document.getElementById('s-stm-h'); if (head) head.scrollIntoView({ block: 'start' }); const c = $(`.stm-c.on`, host); if (c) c.focus({ preventScroll: true }); }); }
  return { mount, paint, focus };
})();
