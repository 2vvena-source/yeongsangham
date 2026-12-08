/* ============================================================
   docs.js · 스크랩존 문서(v2.8) — 작가 물음 8-4 ②(‘당신의 권유대로’ · ‘문서도 서식 기능 작동해야 함’):
     ① 문서 위젯 — 판 위에 제목 · 본문 첫머리(서식 그대로, 읽기만). 누르면 ② 문서 창.
     ② 문서 창 — 작가 앱 문서 창(.doc.popup · .dwrap · .dtools · .dhead · .dbody.lined · .ehost) 그대로 + 작가 앱 편집기(js/ed/editor.js — 블록 · 꾸밈 막대 ·
        / 메뉴 · 마크다운 단축 · 손잡이 메뉴 · 표 · 그림 · 문서 스타일 · 자동 대치 · 되돌리기 전부). 편집기 파일은 처음 쓸 때 불러온다(ready).
     위젯 { kind:'doc', name, prev(첫머리 글 — 전체 카드 · 이름표), chars, styles?(문서 스타일 { tpl, over }), at }
     본문 { blocks, chars, at } = 함의 bodies 칸(문서 하나 = 본문 하나 — store.js getBody · putBody). 화면 자료(S) · 사본에는 넣지 않고 열 때 읽는다(메모리에 둠).
     지운 문서의 본문은 정리 표(gone — scrap.js)에 적혔다가 하루 뒤 지워진다.
     v3 글 위젯 ‘창으로 크게 쓰기’(작가 12/8 건의 — 위젯 메뉴): 같은 문서 창에 그 글 위젯의 본문을 열어 크게 씀(같은 편집기 · 같은 본문 — 판의 글 위젯도 바로 따라감).
        창의 제목 = 위젯 이름(비우면 ‘글 위젯’) · 창이 열린 동안 판의 그 글 위젯은 읽기만.
     v3.1 글 위젯 꾸미기(작가 12/8 23:49 ‘글 위젯에도 꾸미기 넣어주세요’): 창의 꾸미기 단추 · 같은 꾸미기 창(내지 · 선 색 · 진하기 · 블록 사이 · 문서 스타일)을 글 위젯에도.
        고른 것은 그 글 위젯 머리(deco · styles)에 적고 창과 판의 글 위젯 몸 둘 다에 보임(dressText). 처음은 무지 · 블록 사이 0 — 고르기 전에는 지금 판 모습 그대로(문서 기본값을 따르지 않음).
   ============================================================ */
const Docs = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const W = 320, H = 260;
  // 작가 앱 index.html의 차례 그대로(받침 edshim이 맨 앞 · picker.js는 util.js 대화상자도 쓰므로 index.html에서 먼저)
  const FILES = ['edshim', 'ed/hangul', 'ed/fonts', 'ed/crop', 'ed/blockdrag', 'ed/table', 'ed/bullets', 'ed/editor', 'ed/docstyle', 'ed/stylepal', 'ed/stylemgr'];
  let loading = null;
  const has = () => typeof Editor !== 'undefined' && typeof DocStyle !== 'undefined';
  function ready() {
    if (has()) return Promise.resolve(true);
    if (loading) return loading;
    const me = $('script[src*="js/docs.js"]'); const src = me ? me.getAttribute('src') : ''; const q = src.includes('?') ? src.slice(src.indexOf('?')) : '';
    loading = FILES.reduce((p, f) => p.then(() => new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = `js/${f}.js${q}`; s.async = false;
      s.onload = () => res(); s.onerror = () => rej(new Error('불러오기 ' + f)); document.head.appendChild(s);
    })), Promise.resolve()).then(() => true, e => { loading = null; U.toast('편집기를 불러오지 못했어요 — 새로고침해 주세요', 4500); throw e; });
    return loading;
  }

  /* ---------- 본문 ---------- */
  const bodies = new Map(), waits = new Map(), vers = new Map();   // id → { blocks, chars } · 불러오는 중 · 고친 횟수(위젯 다시 그리기)
  function body(id) {
    if (bodies.has(id)) return Promise.resolve(bodies.get(id));
    if (waits.has(id)) return waits.get(id);
    const p = Store.getBody(id).then(b => { waits.delete(id); const v = b && Array.isArray(b.blocks) ? { blocks: b.blocks, chars: b.chars || 0, at: b.at || 0 } : null; if (v) bodies.set(id, v); return v; }, () => { waits.delete(id); return null; });
    waits.set(id, p); return p;
  }
  // v2.10 위젯이 본문보다 새면(다른 기기가 막 고쳐 위젯만 먼저 옴) 1.2초 뒤 한 번 더 읽음
  function bodyAt(id, at) {
    return body(id).then(b => { if (!b || !at || (b.at || 0) >= at) return b; bodies.delete(id); return new Promise(r => setTimeout(r, 1200)).then(() => body(id)); });
  }
  const plainOf = blocks => { try { return Editor.plain(blocks || []); } catch (e) { return ''; } };
  const prevOf = blocks => { const t = plainOf(blocks).replace(/\s+/g, ' ').trim(); if (t) return t.slice(0, 160); const top = blocks || []; return top.some(b => b.type === 'image') ? '(그림)' : top.some(b => b.type === 'table') ? '(표)' : ''; };
  // 편집기의 save — 본문은 bodies 칸에(기다리지 않음: 저장소가 느리거나 끊겨도 글쓰기를 막지 않게, 실패만 알림) · 위젯의 첫머리 · 글자 수는 화면 자료에(되돌리기 칸 X)
  const seenAt = new Map();   // id → 이 화면이 마지막으로 읽거나 쓴 위젯 at — 그보다 새 at이면 다른 기기가 고친 것(본문을 다시 읽음)
  function save(id, blocks, chars) {
    const v = { blocks: JSON.parse(JSON.stringify(blocks || [])), chars: chars || 0, at: Date.now() }, at = v.at;
    bodies.set(id, v); vers.set(id, (vers.get(id) || 0) + 1);
    Store.putBody(id, { blocks: v.blocks, chars: v.chars, at }).catch(e => U.toast('문서를 저장소에 쓰지 못했어요 — ' + ((e && e.code) || '이 화면에는 남아 있어요'), 4500));
    const w = S.items[id];
    if (w && w.kind === 'text') { const t = plainOf(v.blocks).slice(0, 20000); if (w.body !== t || w.chars !== v.chars || !w.at) { Store.write('items', id, Object.assign({}, w, { body: t, chars: v.chars, at })); seenAt.set(id, at); } }   // v2.10 글 위젯 — 글만(body)은 예전 판 · 찾기용
    else if (w) { const prev = prevOf(v.blocks); if (w.prev !== prev || w.chars !== v.chars) { Store.write('items', id, Object.assign({}, w, { prev, chars: v.chars, at })); seenAt.set(id, at); } }
    scheduleRender();
    return Promise.resolve();
  }
  // 백업 가져오기(app.js importData) — 들여온 본문으로 바꿔 둠
  function forget(id, bd) { if (bd && Array.isArray(bd.blocks)) bodies.set(id, { blocks: bd.blocks, chars: bd.chars || 0 }); else bodies.delete(id); vers.set(id, (vers.get(id) || 0) + 1); }

  /* ---------- 꾸미기(v2.9 — 작가 12/8 ‘문서 꾸미기 기능도 가져와 주세요 · 내지 선택 등’): 작가 앱 설정 ‘내지와 격자’(내지 · 선 색 · 선 진하기) · ‘블록 사이 띄우기’를 문서마다 ----------
     위젯 deco { bg: plain|lined|gridp|staff, ink: pencil|ink|accent|#rrggbb, opa: 5~100, gap: 0|25|50|75|100 } — 고른 것만 적고, 없는 것은 함의 기본값(conf 설정 docbg · docbgInk · docbgOpacity · blockGap — ‘모든 문서 기본값’) */
  const BGS = [['plain', '무지'], ['lined', '줄'], ['gridp', '격자'], ['staff', '오선지']];
  const INKS = [['pencil', '연필'], ['ink', '잉크'], ['accent', '포인트 색']];
  const INK = { pencil: 'var(--line-2)', ink: 'var(--ink-2)', accent: 'var(--accent)' };
  const GAPS = [0, 25, 50, 75, 100];
  const gapOf = v => (typeof v === 'number' ? v : v === 'half' ? 50 : v === 'line' ? 100 : /^\d+$/.test(String(v || '')) ? +v : 0);
  function decoOf(w) {
    const s = typeof Store.settings === 'function' ? Store.settings() : {}; const d = (w && w.deco) || {}; const isT = !!w && w.kind === 'text';   // v3.1 글 위젯 — 처음은 무지 · 블록 사이 0(지금 판 모습)
    const bg = d.bg || (isT ? 'plain' : s.docbg || 'lined'), ink = d.ink || s.docbgInk || 'pencil';
    const opa = Math.max(5, Math.min(100, +(d.opa != null ? d.opa : s.docbgOpacity != null ? s.docbgOpacity : 60) || 60));
    const gap = Math.max(0, Math.min(100, gapOf(d.gap != null ? d.gap : isT ? 0 : s.blockGap)));
    return { bg: BGS.some(x => x[0] === bg) ? bg : 'lined', ink, opa, gap };
  }
  function applyDeco(host, w, over) {
    const d = Object.assign(decoOf(w), over || {});
    BGS.forEach(([k]) => host.classList.toggle(k, k !== 'plain' && k === d.bg));
    host.style.setProperty('--paper-ink', INK[d.ink] || (/^#[0-9a-fA-F]{6}$/.test(d.ink) ? d.ink : INK.pencil));
    host.style.setProperty('--paper-o', d.opa + '%');
    host.style.setProperty('--blkgap', Math.round(28 * d.gap / 100) + 'px'); host.style.setProperty('--blkgapon', d.gap > 0 ? '1' : '0');
  }
  // v3.1 판의 글 위젯 몸(.wbw-b)에 그 글 위젯의 꾸밈 · 문서 스타일 — 고른 것이 있을 때만(없으면 작가 wb.css 글 위젯 그대로 13.5px · 22px). over = 꾸미기 창이 끄는 동안 바로 보이는 값
  function dressText(b0, w, over) {
    const sig = over ? null : JSON.stringify([w.deco || null, w.styles || null, has()]);
    if (sig && b0._dress === sig) return; b0._dress = sig;
    BGS.forEach(([k]) => b0.classList.remove(k));
    for (let i = b0.style.length - 1; i >= 0; i--) { const k = b0.style[i]; if (k.startsWith('--')) b0.style.removeProperty(k); }
    delete b0.dataset.tpl;
    if (w.styles && has()) DocStyle.apply(b0, w);
    if (w.deco || over) applyDeco(b0, w, over);
  }
  const boardBody = id => { const w = S.items[id], e = w && typeof Canvas !== 'undefined' && Canvas.elOf ? Canvas.elOf(id) : null; return !e ? null : w.kind === 'text' ? $('.wbw-b', e) : $('.vb-dpv', e); };
  // 꾸밈을 창의 몸 · 판의 위젯 몸 둘 다에(문서 위젯은 첫머리 그림 · 글 위젯은 몸)
  function decoAll(id, over) {
    const w = S.items[id]; if (!w) return;
    const db = cur && cur.id === id ? $('#st-dbody', cur.el) : null; if (db) applyDeco(db, w, over);
    const bb = boardBody(id); if (bb) { if (w.kind === 'text') dressText(bb, w, over); else applyDeco(bb, w, over); }
  }
  let deco = null;   // { id, el, off }
  function closeDeco() { if (!deco) return; const d = deco; deco = null; d.off(); if (d.picking && typeof Picker !== 'undefined' && Picker.isOpen()) { Picker.close(); decoAll(d.id); } d.el.remove(); const b = cur && $('[data-a="deco"]', cur.el); if (b) b.classList.remove('on'); }
  function openDeco(id, btn) {
    if (deco) { const same = deco.id === id; closeDeco(); if (same) return; }
    const w = S.items[id]; if (!w || !cur) return; const isT = w.kind === 'text', NM = isT ? '글 위젯' : '문서';   // v3.1 글 위젯도
    const ln = '<i class="vb-pvl"></i><i class="vb-pvl s"></i><i class="vb-pvl"></i>';
    const box = el(`<div class="pick spk vb-deco" role="dialog" aria-label="${NM} 꾸미기">
      <div class="sp-tplh"><b class="vb-dk-t">${NM} 꾸미기</b><span class="spacer"></span><button class="ibtn" type="button" data-a="x" title="닫기 (Esc)" aria-label="닫기">${ic('x')}</button></div>
      <p class="fm-l">내지</p>
      <div class="sp-strip vb-dk-bg">${BGS.map(([k, n]) => `<button type="button" class="tcs" data-v="${k}" title="${n}"><span class="tcs-pv vb-ppv ${k === 'plain' ? '' : k}">${ln}</span><span class="tcs-n">${n}</span></button>`).join('')}</div>
      <div class="row vb-dk-r"><span class="lb">내지 선 색</span><div class="opts vb-dk-ink">${INKS.map(([k, n]) => `<button type="button" data-v="${k}">${n}</button>`).join('')}<span class="swrow vb-dk-sw"><button type="button" class="swb on vb-dk-cur" title="지금 색" hidden></button><button type="button" class="swb more" title="다른 색… (끌면서 바로 보임)" aria-label="내지 선 색 — 다른 색">…</button></span></div></div>
      <div class="row vb-dk-r"><label>내지 선 진하기</label><div class="rng"><input type="range" min="5" max="100" step="5" aria-label="내지 선 진하기"><output></output></div></div>
      <div class="row vb-dk-r"><span class="lb">블록 사이 띄우기</span><div class="opts vb-dk-gap">${GAPS.map(g => `<button type="button" data-v="${g}">${g}%</button>`).join('')}</div></div>
      <div class="vb-dk-f"><button class="ibtn" type="button" data-a="style" title="글꼴 · 크기 · 색 · 줄 간격 — 블록 종류마다">${ic('type')}<span>문서 스타일…</span></button><span class="spacer"></span><button class="ibtn" type="button" data-a="reset" title="${isT ? '이 글 위젯에 고른 꾸밈을 지우고 처음(무지)으로' : '이 문서만 고른 꾸밈을 지우고 기본값을 따름'}">${ic('restore')}<span>기본값으로</span></button>${isT ? '' : `<button class="ibtn" type="button" data-a="def" title="지금 꾸밈을 새 문서 · 따로 꾸미지 않은 문서의 기본값으로">${ic('check')}<span>모든 문서 기본값</span></button>`}</div>
    </div>`);
    document.body.appendChild(box);
    const r = btn.getBoundingClientRect(); const bw = Math.min(440, innerWidth - 16);
    box.style.left = Math.max(8, Math.min(innerWidth - bw - 8, r.right - bw)) + 'px'; box.style.top = Math.min(innerHeight - 340, r.bottom + 6) + 'px';
    const paint = () => {
      const cw = S.items[id]; if (!cw) return; const d = decoOf(cw);
      $$('.vb-dk-bg .tcs', box).forEach(b => b.classList.toggle('on', b.dataset.v === d.bg));
      $$('.vb-dk-ink > button[data-v]', box).forEach(b => b.classList.toggle('on', b.dataset.v === d.ink));
      const cc = $('.vb-dk-cur', box); cc.hidden = !/^#/.test(d.ink); if (!cc.hidden) cc.style.setProperty('--c', d.ink);
      const rg = $('input[type=range]', box); if (document.activeElement !== rg) rg.value = d.opa; $('output', box).textContent = d.opa + '%';
      $$('.vb-dk-gap button', box).forEach(b => b.classList.toggle('on', +b.dataset.v === d.gap));
      $$('.vb-ppv', box).forEach(pv => applyDeco(pv, cw, { bg: pv.parentElement.dataset.v, gap: 0 }));
      decoAll(id);
    };
    const set = (patch, label) => {
      const cw = S.items[id]; if (!cw) return;
      const nd = Object.assign({}, cw.deco || {}, patch); Object.keys(nd).forEach(k => { if (nd[k] === null || nd[k] === undefined) delete nd[k]; });
      tx(label || `${NM} 꾸미기`, put => put('items', id, Object.assign({}, cw, { deco: Object.keys(nd).length ? nd : null })), { quiet: true });
      paint();
    };
    $$('.vb-dk-bg .tcs', box).forEach(b => b.addEventListener('click', () => set({ bg: b.dataset.v }, '내지 바꾸기')));
    $$('.vb-dk-ink > button[data-v]', box).forEach(b => b.addEventListener('click', () => set({ ink: b.dataset.v }, '내지 선 색')));
    // v2.10(작가 12/8 ‘색상선택 창은 제 앱(스킬트리)의 색상선택창을 따르게’): 색 줄 끝 ‘…’ = 작가 앱 색 고르기 창(picker.js — 색 면 · 색상 띠 · HEX · 스포이트) · 끄는 동안 문서에 바로 · 취소면 그대로
    const unpick = () => { decoAll(id); $$('.vb-ppv', box).forEach(pv => applyDeco(pv, S.items[id], { bg: pv.parentElement.dataset.v, gap: 0 })); };
    const preview = c => { decoAll(id, { ink: c }); $$('.vb-ppv', box).forEach(pv => applyDeco(pv, S.items[id], { bg: pv.parentElement.dataset.v, gap: 0, ink: c })); };
    $('.vb-dk-cur', box).addEventListener('click', () => { const cw = S.items[id]; const d = decoOf(cw); if (/^#/.test(d.ink)) set({ ink: d.ink }, '내지 선 색'); });
    $('.vb-dk-sw .more', box).addEventListener('click', ev => {
      const r = ev.currentTarget.getBoundingClientRect(); const d = decoOf(S.items[id]);
      deco.picking = true;
      Picker.open({ x: r.left, y: r.bottom + 8, value: /^#/.test(d.ink) ? d.ink : '#3A5BA0', alpha: false, title: '내지 선 색',
        onPreview: preview, onCancel: () => { if (deco) deco.picking = false; unpick(); }, onPick: c => { if (deco) deco.picking = false; set({ ink: c.toLowerCase() }, '내지 선 색'); } });
    });
    const rg = $('input[type=range]', box);
    rg.addEventListener('input', () => { $('output', box).textContent = rg.value + '%'; decoAll(id, { opa: +rg.value }); });
    rg.addEventListener('change', () => set({ opa: +rg.value }, '내지 선 진하기'));
    $$('.vb-dk-gap button', box).forEach(b => b.addEventListener('click', () => set({ gap: +b.dataset.v }, '블록 사이 띄우기')));
    $('[data-a="x"]', box).addEventListener('click', () => closeDeco());
    $('[data-a="style"]', box).addEventListener('click', () => { closeDeco(); openStyle(id); });
    $('[data-a="reset"]', box).addEventListener('click', () => { const cw = S.items[id]; if (!cw || !cw.deco) { U.toast(`이 ${NM}${isT ? '은' : '는'} 이미 기본값이에요`); return; } tx('꾸밈을 기본값으로', put => put('items', id, Object.assign({}, cw, { deco: null }))); paint(); });
    const defB = $('[data-a="def"]', box); if (defB) defB.addEventListener('click', () => { const d = decoOf(S.items[id]); Store.saveSettings({ docbg: d.bg, docbgInk: d.ink, docbgOpacity: d.opa, blockGap: d.gap }); U.toast('모든 문서의 기본 꾸밈으로 정했어요 — 따로 꾸민 문서는 그대로', 3200); paint(); });
    // Esc · 바깥 누르기 = 닫기(색 고르기 창 · 문서 스타일 창 안은 빼고)
    const onKey = e => { if (e.key !== 'Escape' || !deco) return; e.preventDefault(); e.stopPropagation(); if (deco.picking && Picker.isOpen()) { Picker.close(); deco.picking = false; unpick(); return; } closeDeco(); };
    const onDown = e => { if (deco && !box.contains(e.target) && !e.target.closest('[data-a="deco"]') && !e.target.closest('.pick')) closeDeco(); };
    document.addEventListener('keydown', onKey, true); document.addEventListener('pointerdown', onDown, true);
    deco = { id, el: box, off: () => { document.removeEventListener('keydown', onKey, true); document.removeEventListener('pointerdown', onDown, true); } };
    btn.classList.add('on'); paint();
  }

  /* ---------- 문서 위젯 — 머리(문서 그림 · 이름 · ‘문서’ 표 · X) + 몸(본문 첫머리, 읽기만 — 누르면 문서 창) ---------- */
  // v2.9(작가 12/8 ‘핸들로 조절한 크기를 넘어가면 투명 스크롤로 내려볼 수 있게’): 몸에 본문 전부 · 넘치면 안에서 굴림(막대는 보이지 않음 — 작가 앱 규칙) ·
  //   더 있는 쪽 끝만 흐림(작가 앱 util.js fadeOne과 같은 셈 — .sf-s 위 · .sf-e 아래)
  const more = (body0, pv) => { const max = pv.scrollHeight - pv.clientHeight, a = pv.scrollTop; const s = max > 2 && a > 2, en = max > 2 && a < max - 2; if (pv.classList.contains('sf-s') !== s) pv.classList.toggle('sf-s', s); if (pv.classList.contains('sf-e') !== en) pv.classList.toggle('sf-e', en); };
  function fillDoc(e, w) {
    const body0 = $('.wbw-b', e); body0.innerHTML = '';
    const pv = el(`<div class="vb-dpv" role="button" tabindex="-1" title="누르면 문서 창 · 굴려서 더 보기"></div>`); body0.appendChild(pv);
    body0.addEventListener('click', ev => { if (ev.target.closest('a[href], .r.lk, .r.dl')) return; if (ev.target === pv && ev.offsetX > pv.clientWidth) return; ev.stopPropagation(); open(w.id); });   // 굴림 막대를 누른 것은 빼고
    pv.addEventListener('scroll', () => more(body0, pv), { passive: true });
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => more(body0, pv)).observe(pv);   // 손잡이로 크기를 바꾸면
    e.dataset.sig = '';
  }
  function paintDoc(e, w) {
    const pv = $('.vb-dpv', e); if (!pv) return;
    if (has()) applyDeco(pv, w);
    more(pv.parentElement, pv);
    const sig = JSON.stringify([w.at || 0, w.styles || null, vers.get(w.id) || 0]); if (e.dataset.sig === sig) return; e.dataset.sig = sig;
    if (bodies.has(w.id) && (w.at || 0) > (seenAt.get(w.id) || 0) && !(cur && cur.id === w.id)) bodies.delete(w.id);   // 다른 기기에서 고친 문서 — 본문을 다시 읽음
    const empty = () => { pv.innerHTML = `<p class="vb-dnone">비어 있어요 — 누르면 문서 창에서 써요</p>`; more(pv.parentElement, pv); };
    if (!w.prev && !bodies.has(w.id)) { if (pv._ed) { try { pv._ed.destroy(); } catch (x) { /* */ } pv._ed = null; } empty(); return; }
    ready().then(() => bodyAt(w.id, w.at)).then(b => {
      if (!pv.isConnected || e.dataset.sig !== sig) return;
      seenAt.set(w.id, Math.max(seenAt.get(w.id) || 0, w.at || 0));
      if (pv._ed) { try { pv._ed.destroy(); } catch (x) { /* */ } pv._ed = null; }
      if (!b || !b.blocks || !b.blocks.length || !plainOf(b.blocks).trim() && !b.blocks.some(x => x.type === 'image' || x.type === 'table')) { empty(); return; }
      const top = pv.scrollTop; pv.innerHTML = ''; const host = el('<div class="ehost"></div>'); pv.appendChild(host);
      DocStyle.apply(pv, w); applyDeco(pv, w);
      pv._ed = Editor.mount(host, { doc: { id: w.id, name: w.name, styles: w.styles || null, fmt: null }, readOnly: true, load: async () => ({ blocks: b.blocks, chars: b.chars }) });
      setTimeout(() => { if (!pv.isConnected) return; pv.scrollTop = top; more(pv.parentElement, pv); }, 60);
    }).catch(() => { if (pv.isConnected) pv.innerHTML = `<p class="vb-dnone">문서를 불러오지 못했어요</p>`; });
  }

  /* ---------- 글 위젯(v2.10 — 작가 12/8 ‘영상함 글 위젯도 문서 편집기로’): 작가 앱 작업대 글 위젯(wb.js fillBody · startText · stopEdit) 그대로 ----------
     읽을 때는 읽기만 편집기(서식 그대로) · 누른 자리에서 같은 편집기로 고침(꾸밈 막대 · / 메뉴 · 마크다운 단축 · @ …) · 한 번에 하나 · 바깥을 누르면 저장하고 읽기로.
     본문 = 문서처럼 함의 bodies 칸 · 위젯 body(글만)도 함께 고침(이름표 · 예전 판). 편집기로 한 번도 안 고친 예전 글 위젯(at 없음)은 body 글을 줄마다 문단으로 읽음 */
  const textBlocks = t => String(t || '').split('\n').map((x, i) => ({ id: 'tb' + i, type: 'p', runs: [{ t: x }] }));
  const tbody = w => (!w.at ? Promise.resolve(null) : bodyAt(w.id, w.at)).then(b => b || { blocks: textBlocks(w.body), chars: (w.body || '').length });
  let live = null, starting = null;   // 고치는 글 위젯 { id, el, ed, out } · 여는 중 { id }
  const tmore = b0 => more(b0, b0);   // 넘치면 그 안에서 굴림 · 더 있는 쪽 끝 흐림(문서 위젯과 같게)
  function freshHost(e) {
    const b0 = $('.wbw-b', e); const old = $('.wbw-ed', b0);
    if (old && old._ed) { try { old._ed.destroy(); } catch (x) { /* */ } }
    b0.innerHTML = ''; const host = el('<div class="wbw-ed"></div>'); b0.appendChild(host); return host;
  }
  function fillText(e, w) {
    const b0 = $('.wbw-b', e); const host = freshHost(e); host.textContent = w.body || '';
    if (!b0._tw) {
      b0._tw = true;
      // 작가 앱처럼 몸을 누르면 그 자리에서 고침(링크 · 내려받기 · 더 보기는 그대로)
      b0.addEventListener('click', ev => { const id = e.dataset.wb; if (live && live.id === id) return; if (ev.target.closest('a[href], .r.lk, .r.dl, .u-more')) return; if (cur && cur.id === id) { U.toast('창에서 쓰는 중이에요 — 창을 닫으면 여기서도 고쳐요', 2400); return; } startText(id, ev.clientX, ev.clientY); });   // v3 창으로 크게 쓰는 동안은 판에서 고치지 않음(한 글은 한 곳에서)
      b0.addEventListener('scroll', () => tmore(b0), { passive: true });
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => tmore(b0)).observe(b0);
    }
    e.dataset.sig = '';
  }
  function paintText(e, w) {
    if (live && live.id === w.id) return;   // 고치는 중 — 편집기가 저장함
    const b0 = $('.wbw-b', e); if (!b0) return;
    dressText(b0, w);   // v3.1 꾸밈 · 문서 스타일(고른 것이 있을 때만)
    const sig = JSON.stringify([w.at || 0, w.at ? '' : (w.body || ''), vers.get(w.id) || 0]); if (e.dataset.sig === sig) { tmore(b0); return; } e.dataset.sig = sig;
    if (bodies.has(w.id) && (w.at || 0) > (seenAt.get(w.id) || 0)) bodies.delete(w.id);   // 다른 기기에서 고친 글
    const host0 = $('.wbw-ed', b0); if (host0 && !host0._ed && host0.textContent !== (w.body || '')) host0.textContent = w.body || '';   // 편집기를 불러오기 전엔 글만
    if (!w.at && !(w.body || '').trim()) { freshHost(e); tmore(b0); return; }   // 빈 글 위젯 — ‘누르면 여기에 써요’
    ready().then(() => tbody(w)).then(b => {
      if (!e.isConnected || e.dataset.sig !== sig || (live && live.id === w.id)) return;
      seenAt.set(w.id, Math.max(seenAt.get(w.id) || 0, w.at || 0));
      const top = b0.scrollTop; const host = freshHost(e); const wn = S.items[w.id] || w; dressText(b0, wn);   // 편집기를 막 불러왔으면 문서 스타일도
      const empty = !b.blocks.length || (!plainOf(b.blocks).trim() && !b.blocks.some(x => x.type === 'image' || x.type === 'table' || x.type === 'hr'));
      if (!empty) host._ed = Editor.mount(host, { doc: { id: w.id, name: w.name, styles: wn.styles || null, fmt: null }, readOnly: true, load: async () => ({ blocks: b.blocks, chars: b.chars }) });
      setTimeout(() => { if (!b0.isConnected) return; b0.scrollTop = top; tmore(b0); }, 60);
    }).catch(() => { /* 글만 보인 채로 */ });
  }
  // 누른 자리에서 고치기 — 작가 앱 startText: 편집기를 불러온 뒤 누른 자리에 커서(못 찾으면 맨 끝)
  function startText(id, cx, cy) {
    const w0 = S.items[id]; if (!w0 || w0.kind !== 'text') return;
    if (live && live.id === id) return;
    stopText(); const tok = { id }; starting = tok;
    ready().then(() => tbody(S.items[id] || w0)).then(b => {
      if (starting !== tok) return; starting = null;
      const e = typeof Canvas !== 'undefined' && Canvas.elOf(id), w = S.items[id]; if (!e || !w) return;
      const b0 = $('.wbw-b', e); const top = b0.scrollTop; const host = freshHost(e);
      dressText(b0, w);
      const ed = Editor.mount(host, { doc: { id, name: w.name, styles: w.styles || null, fmt: null }, load: async () => ({ blocks: JSON.parse(JSON.stringify(b.blocks)), chars: b.chars }), save: (blocks, chars) => save(id, blocks, chars), docs: docList, onGoDoc: did => { stopText(); open(did); } });
      const L = { id, el: e, ed }; live = L; e.classList.add('editing'); if (Canvas.V) Canvas.V.editing = id; b0.scrollTop = top;
      L.out = ev => { const t = ev.target; if (e.contains(t) || (t.closest && t.closest('.menu, .pick, .bubble, .bpop, .slash, .dlg, .backdrop, .selbar, .bselbar, .toast, .lightbox, .vb-lb'))) return; stopText(); };
      document.addEventListener('pointerdown', L.out, true);
      // / 메뉴 · @ 문서 찾기는 편집기가 글 칸 안에 띄움 — 작은 위젯이면 잘리므로 같은 자리 그대로 화면 맨 위 층으로 꺼냄(아래가 모자라면 그 줄 위로)
      L.mo = new MutationObserver(rs => rs.forEach(r => r.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('slash')) lift(n); })));
      L.mo.observe(host, { childList: true });
      let n = 0; const tryFocus = () => { if (live !== L) return; if (!host.querySelector('.bt')) { if (n++ < 40) setTimeout(tryFocus, 30); return; }
        let r = null; try { r = cx != null && document.caretRangeFromPoint ? document.caretRangeFromPoint(cx, cy) : null; } catch (er) { r = null; }
        const bn = r && r.startContainer && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement);
        const tgt = bn && bn.closest ? bn.closest('.bt') : null;
        if (tgt && host.contains(tgt)) { tgt.focus({ preventScroll: true }); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); } else ed.focusEnd(); tmore(b0); };
      setTimeout(tryFocus, 0);
    }).catch(() => { if (starting === tok) starting = null; });
  }
  function lift(m) {
    const r0 = m.getBoundingClientRect();   // 편집기가 정한 자리(칸에 잘려 있어도 좌표는 맞음)
    m.classList.add('vb-lift'); document.body.appendChild(m);
    const place = () => {
      if (!m.isConnected) { mo.disconnect(); return; }
      const h = m.offsetHeight, w = m.offsetWidth; let top = r0.top;
      if (top + h > innerHeight - 8) { const sl = getSelection(); const cr = sl && sl.rangeCount ? sl.getRangeAt(0).getBoundingClientRect() : null; const lt = cr && cr.height ? cr.top : r0.top - 26; top = Math.max(8, lt - h - 4); }
      m.style.top = top + 'px'; m.style.left = Math.max(8, Math.min(r0.left, innerWidth - w - 8)) + 'px';
    };
    const mo = new MutationObserver(place); mo.observe(m, { childList: true }); place();
  }
  // 바깥을 누르면 · Esc · 다른 글 위젯 — 남은 글을 바로 저장하고 읽기로
  async function stopText() {
    starting = null;
    const L = live; if (!L) return; live = null;
    document.removeEventListener('pointerdown', L.out, true); if (L.mo) L.mo.disconnect();
    try { await L.ed.flush(); } catch (er) { /* */ }
    try { L.ed.destroy(); } catch (er) { /* */ }
    L.el.classList.remove('editing'); if (typeof Canvas !== 'undefined' && Canvas.V && Canvas.V.editing === L.id) Canvas.V.editing = null;
    const w = S.items[L.id]; if (w && L.el.isConnected) { L.el.dataset.sig = ''; paintText(L.el, w); }
  }

  /* ---------- 문서 창 ---------- */
  let cur = null;   // { id, el, ed }
  const isOpen = () => !!cur;
  const where = w => { const z = S.zones[w.zone]; const t = z && S.tabs[z.tab]; const p = t && S.pages[t.page]; const sp = M.pageSpace(p) === 'scrap' ? '스크랩존' : '영상함'; return p ? `${sp} › ${p.name}${t ? ' › ' + t.name : ''}` : sp; };   // v3 영상함의 글 위젯도 창으로
  const docList = () => Object.values(S.items).filter(i => i.kind === 'doc' && !i.trashed && M.itemSpace(i) === 'scrap').map(i => ({ id: i.id, name: i.name || '문서', icon: 'doc', where: where(i) }));
  // 여는 중(편집기 파일을 처음 불러오는 사이)에 또 열면 같은 약속을 돌려준다 — 창이 둘 겹쳐 하나가 안 닫히던 것(작가 12/8 ‘문서 창이 안 닫힘’)
  let opening = null;   // { id, p }
  function open(id) {
    const w = S.items[id]; if (!w || (w.kind !== 'doc' && w.kind !== 'text')) return Promise.resolve(null);   // v3 글 위젯도(창으로 크게 쓰기)
    if (cur && cur.id === id) return Promise.resolve(cur);
    if (opening && opening.id === id) return opening.p;
    close();
    const p = build(id); opening = { id, p };
    p.then(() => { if (opening && opening.p === p) opening = null; }, () => { if (opening && opening.p === p) opening = null; });
    return p;
  }
  async function build(id) {
    try { await ready(); } catch (e) { return null; }
    if (!opening || opening.id !== id || cur) return null;   // 그사이 닫았거나 다른 문서를 열었음
    const w2 = S.items[id]; const cst = $('#cstage'); if (!w2 || !cst) return null;
    const isT = w2.kind === 'text';   // v3 글 위젯 — 창으로 크게 쓰기
    if (isT && live && live.id === id) await stopText();   // 판에서 고치던 것은 먼저 저장(한 글은 한 곳에서)
    if (!opening || opening.id !== id || cur || !S.items[id]) return null;
    const p = el(`<aside class="doc popup vb-doc" role="dialog" aria-label="문서"><div class="dwrap">
      <div class="dtools"><span id="st-dpath"></span><span class="dsave" id="st-dsave"></span><span class="spacer"></span><button class="ibtn" type="button" data-a="deco" title="문서 꾸미기 — 내지 · 선 색 · 진하기 · 블록 사이 · 문서 스타일">${ic('palette')}<span>꾸미기</span></button><button class="ibtn vb-dfocus" type="button" data-a="focus" aria-pressed="false" title="집중모드 — 켜면 문서 창 뒤가 어두워져요(누를 때마다 켬 · 끔)">${Icons.svg('moon', 'ic')}<span>집중모드</span></button><button class="ibtn" type="button" data-a="close" title="닫기 (Esc)" aria-label="닫기">${ic('x')}</button></div>
      <div class="dhead"><div class="dtitle"><span class="tile">${Icons.svg('doc')}</span><h1 id="st-dtitle"></h1></div></div>
      <div class="dbody" id="st-dbody"><div class="ehost"></div></div></div></aside>`);
    const scrim = el('<div class="scrim vb-dscrim" title="누르면 문서 창 닫기"></div>'); scrim.addEventListener('click', () => close());   // 작가 앱 ‘창으로 보기’의 어두운 바탕(.scrim) — 집중모드일 때만(.on), 누르면 닫힘
    cst.appendChild(scrim); cst.appendChild(p);
    const focusBtn = $('[data-a="focus"]', p);
    const paintFocus = () => { const on = UI.dfocus !== false; scrim.classList.toggle('on', on); focusBtn.classList.toggle('on', on); focusBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    focusBtn.addEventListener('click', () => { UI.dfocus = UI.dfocus === false; saveUI(); paintFocus(); U.toast(UI.dfocus ? '집중모드 켬 — 뒤가 어두워져요' : '집중모드 끔 — 판을 보면서 써요', 1800); });
    paintFocus();
    $('#st-dpath', p).textContent = where(w2) + (isT ? ' · 글 위젯' : '');
    const db = $('#st-dbody', p); db.className = 'dbody'; applyDeco(db, w2);
    DocStyle.apply(db, w2);
    wireTitle($('#st-dtitle', p), id, isT ? '글 위젯' : '문서');
    $('[data-a="close"]', p).addEventListener('click', () => close());
    if (isT) { $('.dtitle .tile', p).innerHTML = ic('type'); p.classList.add('vb-dtext'); $('[data-a="deco"]', p).title = '글 위젯 꾸미기 — 내지 · 선 색 · 진하기 · 블록 사이 · 문서 스타일(판의 글 위젯에도)'; }   // 글 위젯 창 — 머리 그림은 글 위젯 그림 · v3.1 꾸미기도(작가 12/8 23:49)
    $('[data-a="deco"]', p).addEventListener('click', ev => openDeco(id, ev.currentTarget));
    const ed = Editor.mount($('.ehost', p), { doc: { id, name: w2.name, styles: w2.styles || null, fmt: null }, statusEl: $('#st-dsave', p),
      load: () => (isT ? tbody(S.items[id] || w2) : body(id)), save: (blocks, chars) => save(id, blocks, chars), docs: docList, onGoDoc: did => { if (did !== id) open(did); }, onStyle: () => openStyle(id) });
    cur = { id, el: p, ed, scrim, text: isT, st: JSON.stringify(w2.styles || null) };
    // 다른 곳에서 지우면 닫고 · 이름을 바꾸면 제목도(고치는 중이 아닐 때)
    cur.off = Store.onChange(() => { if (!cur || cur.id !== id) return; const cw = S.items[id]; if (!cw || cw.trashed) { close(); return; } const h = $('#st-dtitle', p), nm = cw.name || (isT ? '글 위젯' : '문서'); if (h && document.activeElement !== h && h.textContent !== nm) h.textContent = nm; applyDeco(db, cw); const st = JSON.stringify(cw.styles || null); if (st !== cur.st) { cur.st = st; DocStyle.apply(db, cw); } });   // 꾸밈 · 문서 스타일 되돌리기 · 다른 기기도
    document.body.classList.add('vb-docopen');
    return cur;
  }
  function close() {
    opening = null; closeDeco();
    if (!cur) return; const c = cur; cur = null; if (c.off) c.off();
    try { c.ed.destroy(); } catch (e) { /* */ }
    if (typeof DocStyle !== 'undefined' && DocStyle.isOpen()) DocStyle.close();
    c.el.remove(); if (c.scrim) c.scrim.remove(); document.body.classList.remove('vb-docopen'); scheduleRender();
  }
  // 문서 창 제목 — 작가 앱 문서 창(stage.js wireEditable) 그대로: 누르면 고침 · Enter 끝 · Esc 처음대로 · 비우면 처음대로
  function wireTitle(h, id, def = '문서') {
    const w = S.items[id]; h.textContent = (w && w.name) || def; h.contentEditable = 'true'; h.spellcheck = false;
    let orig = null;
    h.addEventListener('focus', () => { orig = h.textContent; });
    h.addEventListener('keydown', e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter') { e.preventDefault(); h.blur(); } if (e.key === 'Escape') { h.textContent = orig; h.blur(); e.stopPropagation(); e.preventDefault(); } });
    h.addEventListener('paste', e => { e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text').replace(/\s+/g, ' '); document.execCommand('insertText', false, t); });
    h.addEventListener('blur', () => { const cw = S.items[id]; if (!cw) return; const v = h.textContent.replace(/\n/g, ' ').trim().slice(0, 200); if (!v) { h.textContent = cw.name || def; return; } if (v !== (cw.name || '') && !(v === def && !cw.name)) tx(cw.kind === 'text' ? '글 위젯 이름' : '문서 이름 바꾸기', put => put('items', id, Object.assign({}, cw, { name: v })), { quiet: true }); });
  }
  // 손잡이 메뉴 ‘문서 스타일…’ — 작가 앱 문서 스타일 창(docstyle.js) 그대로. 고친 것은 위젯 머리 styles에(되돌리기 한 번씩)
  function openStyle(id) {
    if (!cur || cur.id !== id) return; const w = S.items[id]; if (!w) return;
    const r = cur.el.getBoundingClientRect();
    DocStyle.open({ x: Math.max(12, r.right - 380), y: r.top + 56, head: w, docName: w.name, blocks: () => (cur && cur.ed ? cur.ed.blocks : []),
      onPreview: res => { const db = cur && $('#st-dbody', cur.el); if (db) DocStyle.apply(db, { styles: res }); const cw = S.items[id], bb = cw && cw.kind === 'text' ? boardBody(id) : null; if (bb) { bb._dress = null; DocStyle.apply(bb, { styles: res }); } },   // v3.1 판의 글 위젯에도 바로
      onChange: (patch, label) => {
        const cw = S.items[id]; if (!cw || !patch) return; const st = patch.styles || {};
        const over = Object.fromEntries(Object.entries(st.over || {}).filter(([, v]) => v));
        const styles = st.tpl === 'base' && !Object.keys(over).length ? null : { tpl: st.tpl || 'base', over };
        tx(label || '문서 스타일', put => put('items', id, Object.assign({}, cw, cw.kind === 'text' ? { styles } : { styles, at: Date.now() })), { quiet: true });   // v3.1 글 위젯의 at은 본문 판 — 그대로
      } });
  }
  // 새 문서(＋ 위젯 › 문서) — 위젯을 놓고 문서 창을 열어 제목부터
  function create(zoneId, pos) {
    const z = S.zones[zoneId]; if (!z) return null;
    if (typeof Canvas !== 'undefined' && Canvas.view() === 'all') Canvas.setView(UI.view0 === 'stream' ? 'stream' : 'tab');
    const id = uid('w'); const p = pos || Canvas.freeSpot(zoneId, W, H);
    tx('문서를 만들었어요', put => put('items', id, { kind: 'doc', zone: zoneId, x: p.x, y: p.y, w: W, h: H, z: M.topZ(zoneId) + 1, hidden: false, name: '새 문서', prev: '', chars: 0, styles: null, at: Date.now(), createdAt: Date.now(), by: Store.uid || null }));
    bodies.set(id, { blocks: [], chars: 0 });
    requestAnimationFrame(() => { if (typeof Canvas !== 'undefined') Canvas.select(id, false); });
    open(id).then(c => { if (!c) return; const h = $('#st-dtitle', c.el); if (h) { h.focus(); const r = document.createRange(); r.selectNodeContents(h); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } });
    return id;
  }
  // Esc — 편집기 · 떠 있는 창이 먼저(작가 앱 stage.js와 같은 뜻: defaultPrevented · .backdrop · .menu · .pick이면 그쪽)
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('.backdrop:not([hidden]), body > .menu, .pick, .vb-lb')) return;
    if (cur) { e.preventDefault(); close(); return; }
    if (live) { e.preventDefault(); const id = live.id; stopText().then(() => { if (typeof Canvas !== 'undefined') Canvas.select(id, false); }); }
  });

  // v3.2 복사해 붙인 문서 · 글 위젯 — 새 본문을 이 화면에 바로(저장소에는 clip.js가 따로 씀)
  function seed(id, v) { if (!id || !v || !Array.isArray(v.blocks)) return; bodies.set(id, { blocks: v.blocks, chars: v.chars || 0, at: v.at || 0 }); seenAt.set(id, v.at || 0); }
  return { W, H, ready, body, save, seed, forget, fillDoc, paintDoc, fillText, paintText, startText, stopText, get textLive() { return live ? live.id : null; }, open, close, isOpen, create, docList, decoOf, openDeco: id => { const b = cur && cur.id === id && $('[data-a="deco"]', cur.el); if (b) openDeco(id, b); }, closeDeco, get current() { return cur ? cur.id : null; }, get editor() { return cur ? cur.ed : null; } };
})();
