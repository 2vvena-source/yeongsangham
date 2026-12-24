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
     v3.3 함께 편집(live.js — 정한 것 ②): 같은 문서 · 글 위젯을 다른 곳(PC와 폰 · 두 사람 · 두 탭)이 고치는 중이면 ‘비춤’으로 열림 — 작가 앱 편집기 v1.10 비춤 그대로
        (읽기만 · 머리에 점선 ‘다른 곳에서 고치는 중 — 누르면 여기서 고쳐요’(.edoc.ed-mirror) · 그쪽이 저장할 때마다 새 글로(본문 지켜보기 watchBody) · 누르면 이쪽이 고치는 쪽).
        넘겨받기: 내 표를 쓰고 그쪽의 마지막 저장(넘겨줌)을 1.5초까지 기다린 뒤 저장소에서 다시 읽어 고치기 시작. 넘겨준 쪽: 깨어 있었으면 남은 글을 저장하고 비춤으로 ·
        잠들었다 깬 쪽이면 저장하지 않고 저장소의 글로(덮어쓰기 막기의 핵심). 고치는 쪽이 닫으면 비춤이 이어받음(작가 앱처럼 — 화면이 보일 때만).
        판의 글 위젯도: 다른 곳이 고치는 중이면 몸 위에 같은 점선 · 누르면 넘겨받아 그 자리에서 고침.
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
  // v3.3 저장 문 — 넘겨준 글이면 막고 · 내 표를 다시 쓴 지 오래면(잠들었다 깸) 저장소에서 아직 내 것인지 본 뒤에
  function save(id, blocks, chars) {
    if (typeof Live !== 'undefined') {
      if (Live.isLost(id)) return Promise.resolve();
      if (Live.late(id)) {
        const s0 = [cur, live].find(x => x && x.id === id), ep = s0 ? s0.epoch || 0 : 0;
        return Live.verify(id).then(async ok => {
          if (!ok) { lostNow(id); return undefined; }
          const ses = [cur, live].find(x => x && x.id === id && x.mode === 'edit');   // 표는 아직 내 것 — 그사이 다른 곳이 본문을 고쳤으면(넘겨받아 고치고 닫음) 이쪽 글로 덮지 않고 그 글로
          if (ses && (await resync(id, ses) || (ses.epoch || 0) !== ep)) return undefined;   // 확인하는 사이 다른 길(화면이 다시 보임)이 그 글로 바꿨으면 이 저장은 옛 글
          return put(id, blocks, chars);
        });
      }
    }
    return put(id, blocks, chars);
  }
  const pvKey = w => (w && w.tarae && !w.zone ? 'dprev' : 'prev');   // v4.3 문서 미리보기 글의 칸 — 타래의 장이면 dprev(타래가 prev를 ‘앞 장’으로 씀)
  function put(id, blocks, chars, ack) {
    const v = { blocks: JSON.parse(JSON.stringify(blocks || [])), chars: chars || 0, at: Date.now() }, at = v.at;
    bodies.set(id, v); vers.set(id, (vers.get(id) || 0) + 1);
    [cur, live].forEach(x => { if (x && x.id === id) { x.base = at; if (!ack) x.typed = true; } });   // v3.3 이 화면이 보고 있는 판 · 여기서 고친 적 있음
    Store.putBody(id, { blocks: v.blocks, chars: v.chars, at, dev: typeof Live !== 'undefined' ? Live.dev : null }).catch(e => U.toast('문서를 저장소에 쓰지 못했어요 — ' + ((e && e.code) || '이 화면에는 남아 있어요'), 4500));
    const w = S.items[id];
    if (w && w.kind === 'text') { const t = plainOf(v.blocks).slice(0, 20000); if (w.body !== t || w.chars !== v.chars || !w.at) { Store.write('items', id, Object.assign({}, w, { body: t, chars: v.chars, at })); seenAt.set(id, at); } }   // v2.10 글 위젯 — 글만(body)은 예전 판 · 찾기용
    else if (w) { const prev = prevOf(v.blocks), k = pvKey(w); if (w[k] !== prev || w.chars !== v.chars) { Store.write('items', id, Object.assign({}, w, { [k]: prev, chars: v.chars, at })); seenAt.set(id, at); } }   // v4.3 타래의 문서 장은 dprev(prev = 앞 장)
    if (!ack && w && typeof Story !== 'undefined' && Story.typedMs) Story.typedMs(id, v.chars);   // v8.3 초안인 화 → 쓰는 중(한 번)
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
    if (bodies.has(w.id) && (w.at || 0) !== (seenAt.get(w.id) || 0) && !(cur && cur.id === w.id)) bodies.delete(w.id);   // 다른 기기에서 고친 문서 — 본문을 다시 읽음(v3.3 ‘다르면’ — 기기 시계가 어긋나도)
    const empty = () => { pv.innerHTML = `<p class="vb-dnone">비어 있어요 — 누르면 문서 창에서 써요</p>`; more(pv.parentElement, pv); };
    if (!w[pvKey(w)] && !bodies.has(w.id)) { if (pv._ed) { try { pv._ed.destroy(); } catch (x) { /* */ } pv._ed = null; } empty(); return; }
    ready().then(() => bodyAt(w.id, w.at)).then(b => {
      if (!pv.isConnected || e.dataset.sig !== sig) return;
      seenAt.set(w.id, w.at || 0);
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
    mirror(b0, w.id);   // v3.3 다른 곳에서 고치는 중이면 점선
    const sig = JSON.stringify([w.at || 0, w.at ? '' : (w.body || ''), vers.get(w.id) || 0]); if (e.dataset.sig === sig) { tmore(b0); return; } e.dataset.sig = sig;
    if (bodies.has(w.id) && (w.at || 0) !== (seenAt.get(w.id) || 0)) bodies.delete(w.id);   // 다른 기기에서 고친 글(v3.3 ‘다르면’)
    const host0 = $('.wbw-ed', b0); if (host0 && !host0._ed && host0.textContent !== (w.body || '')) host0.textContent = w.body || '';   // 편집기를 불러오기 전엔 글만
    if (!w.at && !(w.body || '').trim()) { freshHost(e); mirror(b0, w.id); tmore(b0); return; }   // 빈 글 위젯 — ‘누르면 여기에 써요’
    ready().then(() => tbody(w)).then(b => {
      if (!e.isConnected || e.dataset.sig !== sig || (live && live.id === w.id)) return;
      seenAt.set(w.id, w.at || 0);
      const top = b0.scrollTop; const host = freshHost(e); const wn = S.items[w.id] || w; dressText(b0, wn);   // 편집기를 막 불러왔으면 문서 스타일도
      const empty = !b.blocks.length || (!plainOf(b.blocks).trim() && !b.blocks.some(x => x.type === 'image' || x.type === 'table' || x.type === 'hr'));
      if (!empty) host._ed = Editor.mount(host, { doc: { id: w.id, name: w.name, styles: wn.styles || null, fmt: null }, readOnly: true, load: async () => ({ blocks: b.blocks, chars: b.chars }) });
      mirror(b0, w.id);
      setTimeout(() => { if (!b0.isConnected) return; b0.scrollTop = top; tmore(b0); }, 60);
    }).catch(() => { /* 글만 보인 채로 */ });
  }
  // 누른 자리에서 고치기 — 작가 앱 startText: 편집기를 불러온 뒤 누른 자리에 커서(못 찾으면 맨 끝)
  function startText(id, cx, cy, took) {
    const w0 = S.items[id]; if (!w0 || w0.kind !== 'text') return;
    if (live && live.id === id) return;
    if (!took && typeof Live !== 'undefined' && Live.other(id)) { takeText(id, cx, cy); return; }   // v3.3 다른 곳이 고치는 중 — 넘겨받고 나서
    stopText(); const tok = { id }; starting = tok;
    ready().then(() => tbody(S.items[id] || w0)).then(b => {
      if (starting !== tok) return; starting = null;
      const e = (typeof Canvas !== 'undefined' && Canvas.elOf(id)) || (typeof Tarae !== 'undefined' && Tarae.elOf ? Tarae.elOf(id) : null), w = S.items[id]; if (!e || !w) return;   // v4.1 판에 없는 글 = 타래 창의 메모 장(종이)
      const inBd = e.closest('.backdrop');   // v4.1 창 안의 글(타래 창 메모) — 그 창의 다른 곳을 누르면 저장하고 읽기로
      const b0 = $('.wbw-b', e); const top = b0.scrollTop; const host = freshHost(e);
      dressText(b0, w); b0.classList.remove('vb-mirror');
      const ed = Editor.mount(host, { doc: { id, name: w.name, styles: w.styles || null, fmt: null }, count: cntOf(w), load: async () => ({ blocks: JSON.parse(JSON.stringify(b.blocks)), chars: b.chars }), save: (blocks, chars) => save(id, blocks, chars), docs: docList, onGoDoc: did => { stopText(); if (inBd && typeof Tarae !== 'undefined' && Tarae.close) Tarae.close(); open(did); } });
      const L = { id, el: e, ed, mode: 'edit', base: b.at || 0, typed: false, key: null }; live = L; e.classList.add('editing'); if (Canvas.V) Canvas.V.editing = id; b0.scrollTop = top;
      if (typeof Live !== 'undefined') { Live.hold(id); L.unwatch = Store.watchBody(id, (bd, meta) => onBody(id, L, bd, meta)); }   // v3.3 고치는 동안 내 표 · 다른 곳의 저장을 지켜봄
      L.out = ev => { const t = ev.target; if (e.contains(t) || (t.closest && t.closest('.menu, .pick, .bubble, .bpop, .slash, .selbar, .bselbar, .toast, .lightbox, .vb-lb, .sd-keep'))) return; if (t.closest && t.closest('.dlg, .backdrop') && !(inBd && t.closest('.backdrop') === inBd)) return; stopText(); };   // 떠 있는 창 · 메뉴는 그대로(v4.1 글이 든 창 자체는 바깥) · v8.2 곁의 ‘넣기’ · 메모 보드 줄 · 팔레트(.sd-keep)는 쓰던 자리 그대로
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
    if (typeof Canvas !== 'undefined' && Canvas.fitBare) { try { Canvas.fitBare(L.id, L.el); } catch (er) { /* */ } }   // v4.2 텍스트 — 고친 글의 높이를 적어 둠(편집기를 내리기 전에)
    try { L.ed.destroy(); } catch (er) { /* */ }
    unwatch(L); if (typeof Live !== 'undefined') Live.drop(L.id);   // v3.3 저장이 끝난 뒤 내 표를 지움(넘겨준 뒤면 이미 손을 뗌)
    L.el.classList.remove('editing'); if (typeof Canvas !== 'undefined' && Canvas.V && Canvas.V.editing === L.id) Canvas.V.editing = null;
    const w = S.items[L.id]; if (w && L.el.isConnected) { L.el.dataset.sig = ''; paintText(L.el, w); }
  }

  /* ---------- v3.3 함께 편집(live.js) — 비춤 · 넘겨받기 · 넘겨주기 ---------- */
  const clone = x => JSON.parse(JSON.stringify(x));
  function unwatch(ses) { if (ses && ses.unwatch) { try { ses.unwatch(); } catch (e) { /* */ } ses.unwatch = null; } }
  // 판의 글 위젯 몸 — 다른 곳이 고치는 중이면 작가 앱 비춤 점선(.edoc.ed-mirror — 편집기를 아직 안 얹은 빈 몸은 .vb-mirror)
  function mirror(b0, id) {
    const on = typeof Live !== 'undefined' && Live.other(id) && !(live && live.id === id);
    if (b0.classList.contains('vb-mirror') !== on) b0.classList.toggle('vb-mirror', on);
    const h = $('.wbw-ed', b0); if (h && h.classList.contains('ed-mirror') !== on) h.classList.toggle('ed-mirror', on);
  }
  // 저장소에서 본문을 다시(넘겨받을 때 · 잠들었다 깬 쪽) — 끊겼으면 가진 것
  async function freshBody(id) {
    let v = null;
    try { const b = await Store.getBody(id); if (b && Array.isArray(b.blocks)) { v = { blocks: b.blocks, chars: b.chars || 0, at: b.at || 0 }; bodies.set(id, v); vers.set(id, (vers.get(id) || 0) + 1); } } catch (e) { v = null; }
    if (v) return v;
    const w = S.items[id]; return w && w.kind === 'text' ? tbody(w) : body(id);
  }
  // 넘겨받기 — 내 표를 쓰고(그쪽이 보고 남은 글을 저장한 뒤 비춤으로) · 그 저장(넘겨줌)이 오거나 1.5초 뒤 · 저장소에서 다시 읽음
  async function takeOver(id, ses) {
    const was = Live.state(id); Live.hold(id);
    if (was === 'other') await new Promise(res => { let t = 0; const done = () => { clearTimeout(t); ses.ack = null; res(); }; t = setTimeout(done, 1500); ses.ack = () => { clearTimeout(t); t = setTimeout(done, 120); }; });
    return freshBody(id);
  }
  const taking = new Set();
  async function takeText(id, cx, cy) {
    if (taking.has(id)) return; taking.add(id);
    U.toast('다른 곳에서 고치던 글을 넘겨받는 중…', 1800);
    const ses = { key: null };
    ses.unwatch = Store.watchBody(id, bd => { const k = bd ? `${bd.at || 0}|${bd.dev || ''}` : ''; const first = ses.key === null; ses.key = k; if (!first && bd && bd.dev !== Live.dev && ses.ack) ses.ack(); });
    try { await takeOver(id, ses); } finally { unwatch(ses); taking.delete(id); }
    const w = S.items[id]; if (!w || w.trashed) { Live.drop(id); return; }
    startText(id, cx, cy, true);
  }
  // 다른 곳의 본문을 이 편집기에(고치는 쪽) — woke: 자리를 비운 사이 고친 글이라 알림
  function adopt(id, ses, b, woke) {
    const v = { blocks: b.blocks, chars: b.chars || 0, at: b.at || 0 };
    bodies.set(id, v); vers.set(id, (vers.get(id) || 0) + 1); ses.base = v.at; ses.typed = false; ses.epoch = (ses.epoch || 0) + 1;
    try { ses.ed.reset(clone(v.blocks)); } catch (e) { /* */ }
    setTimeout(() => { const st = ses.el && $('#st-dsave', ses.el); if (st && cur === ses && ses.mode === 'edit') st.textContent = `저장됨 · ${v.chars.toLocaleString('ko-KR')}자`; }, 0);
    scheduleRender();
    if (woke) U.toast('자리를 비운 사이 다른 곳에서 고친 글이 있어 그 글로 바꿨어요 — 방금 친 것은 저장하지 않았어요', 4800);
  }
  // 깬 뒤 — 저장소의 본문이 이쪽이 보던 판과 다르고 다른 곳이 쓴 것이면 그 글로(true)
  async function resync(id, ses) {
    let b = null; try { b = await Store.getBody(id); } catch (e) { return false; }
    if (!b || !Array.isArray(b.blocks) || (b.dev && b.dev === Live.dev) || (b.at || 0) === (ses.base || 0)) return false;
    if (ses.mode !== 'edit' || !ses.ed || ses.losing || ses.taking || !([cur, live].includes(ses))) return false;
    adopt(id, ses, b, true); return true;
  }
  // 다른 곳이 저장함(본문 지켜보기) — 내 저장의 메아리는 지나감. 비춤이면 새 글로 · 고치는 쪽이면: 여기서 아직 안 고쳤거나 막 깼으면 그 글로, 고쳤으면 이쪽 글로 다시(표를 쥔 쪽이 이김)
  function onBody(id, ses, b) {
    if (!b || !Array.isArray(b.blocks)) return;
    const key = `${b.at || 0}|${b.dev || ''}`; if (ses.key === key) return;
    const first = ses.key === null; ses.key = key;
    if (b.dev && b.dev === Live.dev) return;
    if (!first && ses.ack) ses.ack();
    if (ses.taking || ses.losing || (b.at || 0) === (ses.base || 0)) return;
    const v = { blocks: b.blocks, chars: b.chars || 0, at: b.at || 0 };
    if (ses.mode === 'mirror') { bodies.set(id, v); vers.set(id, (vers.get(id) || 0) + 1); ses.base = v.at; try { ses.ed.reset(clone(v.blocks)); } catch (e) { /* */ } mirrorNote(ses, v.chars); scheduleRender(); return; }
    if (ses.mode !== 'edit' || !ses.ed) return;
    if (!ses.typed && !ses.ed.dirty && !ses.ed.saving) { adopt(id, ses, v, false); return; }
    if (Live.gapped(id) || Live.late(id)) { adopt(id, ses, v, true); return; }   // 막 깸 — 그사이 다른 곳이 넘겨받아 고친 글(이쪽이 덮지 않음)
    if (Live.holds(id) && !Live.isLost(id) && Live.state(id) !== 'other') put(id, ses.ed.blocks, ses.ed.count ? ses.ed.count() : ses.ed.chars);
  }
  const mirrorNote = (ses, n) => { const st = ses && ses.el && $('#st-dsave', ses.el); if (st) st.textContent = `${(n != null ? n : (ses.ed && ses.ed.chars) || 0).toLocaleString('ko-KR')}자 · 다른 곳에서 고치는 중`; };   // 작가 앱 mirrorNote 그대로
  // 다른 곳이 넘겨받음(판에서 고치던 글) — 깨어 있었으면 남은 글을 저장(넘겨줌)하고 · 읽기로
  async function loseText(L, alive) {
    if (L.losing) return; L.losing = true;
    if (alive) { try { await L.ed.flush(); } catch (e) { /* */ } put(L.id, L.ed.blocks, L.ed.count ? L.ed.count() : L.ed.chars, true); }
    Live.lose(L.id);
    if (!alive) await freshBody(L.id);
    if (live === L) await stopText();
    U.toast('다른 곳에서 이 글을 고치기 시작했어요 — 여기는 읽기만(누르면 다시 여기서 고쳐요)', 4200);
  }
  // 저장 문에서 잃은 것을 알았을 때(잠들었다 깸)
  function lostNow(id) {
    if (cur && cur.id === id && cur.mode === 'edit') loseWin(cur, false);
    else if (live && live.id === id) loseText(live, false);
    else Live.lose(id);
  }

  /* ---------- 문서 창 ---------- */
  let cur = null;   // { id, el, ed }
  const isOpen = () => !!cur;
  const hostOf = w => (w && !w.zone && w.tarae && S.items[w.tarae]) || w;   // v4.3 타래의 장 → 그 타래 위젯(자리 · 분야)
  const where = w => { const h = hostOf(w), tr = h !== w ? h : null; const z = S.zones[h.zone]; const t = z && S.tabs[z.tab]; const p = t && S.pages[t.page]; const sp = M.SPN[M.pageSpace(p)] || '영상함'; return (p ? `${sp} › ${p.name}${t ? ' › ' + t.name : ''}` : sp) + (tr ? ` › 타래 ‘${String(tr.name || '').trim() || '이름 없는 타래'}’` : ''); };   // v3 영상함의 글 위젯도 창으로 · v4.3 타래의 문서 장은 ‘› 타래 ‘이름’’
  const cntOf = w => (typeof Story !== 'undefined' && (Story.isPiece(w) || (Story.isMs && Story.isMs(w))) ? Story.counter : null);   // v8.0 조각글 · v8.2 원고 본문 — 편집기 상태 줄 · 저장하는 글자 수도 공백 포함
  const docList = () => Object.values(S.items).filter(i => i.kind === 'doc' && !i.trashed && M.wide(M.itemSpace(hostOf(i))) && M.seen(hostOf(i))).map(i => ({ id: i.id, name: i.name || '문서', icon: 'doc', where: where(i) }));
  // 여는 중(편집기 파일을 처음 불러오는 사이)에 또 열면 같은 약속을 돌려준다 — 창이 둘 겹쳐 하나가 안 닫히던 것(작가 12/8 ‘문서 창이 안 닫힘’)
  let opening = null;   // { id, p }
  function open(id, o = {}) {   // v4.3 o.onClose = 창을 닫으면(다른 문서로 넘어갈 때는 빼고 — 타래의 문서 장 → 타래 창으로) · o.title = 제목을 골라 둠(새 문서)
    const w = S.items[id]; if (!w || (w.kind !== 'doc' && w.kind !== 'text')) return Promise.resolve(null);   // v3 글 위젯도(창으로 크게 쓰기)
    if (cur && cur.id === id) return Promise.resolve(cur);
    if (opening && opening.id === id) return opening.p;
    close(true);
    const p = build(id, o); opening = { id, p };
    p.then(() => { if (opening && opening.p === p) opening = null; }, () => { if (opening && opening.p === p) opening = null; });
    return p;
  }
  async function build(id, o = {}) {
    try { await ready(); } catch (e) { return null; }
    if (!opening || opening.id !== id || cur) return null;   // 그사이 닫았거나 다른 문서를 열었음
    const w2 = S.items[id]; const cst = $('#cstage'); if (!w2 || !cst) return null;
    const isT = w2.kind === 'text';   // v3 글 위젯 — 창으로 크게 쓰기
    if (isT && live && live.id === id) await stopText();   // 판에서 고치던 것은 먼저 저장(한 글은 한 곳에서)
    if (!opening || opening.id !== id || cur || !S.items[id]) return null;
    const p = el(`<aside class="doc popup vb-doc" role="dialog" aria-label="문서"><div class="dwrap">
      <div class="dtools"><span id="st-dpath"></span><span class="dsave" id="st-dsave"></span><span class="spacer"></span><button class="ibtn vb-dvt" type="button" data-a="vtime" title="영상 시각 넣기 — 영상을 고르고 몇 분 몇 초 · 글에 ‘영상 이름 · 12:40’ 링크(누르면 그 장면부터) · Ctrl+Shift+K">${ic('play')}<span>영상 시각</span></button><button class="ibtn" type="button" data-a="deco" title="문서 꾸미기 — 내지 · 선 색 · 진하기 · 블록 사이 · 문서 스타일">${ic('palette')}<span>꾸미기</span></button><button class="ibtn vb-dfocus" type="button" data-a="focus" aria-pressed="false" title="집중모드 — 켜면 문서 창 뒤가 어두워져요(누를 때마다 켬 · 끔)">${Icons.svg('moon', 'ic')}<span>집중모드</span></button><button class="ibtn" type="button" data-a="close" title="닫기 (Esc)" aria-label="닫기">${ic('x')}</button></div>
      <div class="dhead"><div class="dtitle"><span class="tile">${Icons.svg('doc')}</span><h1 id="st-dtitle"></h1></div></div>
      <div class="dbody" id="st-dbody"><div class="ehost"></div></div></div></aside>`);
    const scrim = el('<div class="scrim vb-dscrim" title="누르면 문서 창 닫기"></div>'); scrim.addEventListener('click', () => close());   // 작가 앱 ‘창으로 보기’의 어두운 바탕(.scrim) — 집중모드일 때만(.on), 누르면 닫힘
    cst.appendChild(scrim); cst.appendChild(p);
    if (typeof WinSize !== 'undefined') WinSize.attach(p, 'doc', { min: [420, 320], max: () => [cst.clientWidth - 16, cst.clientHeight - 16], off: WinSize.narrow });   // v9.7.1 창 크기 — 가장자리 · 모서리를 끌어서(이 기기에 기억 · 문서 · 글 · 조각글 · 영감 카드 창이 함께 씀)
    const focusBtn = $('[data-a="focus"]', p);
    const paintFocus = () => { const on = UI.dfocus !== false; scrim.classList.toggle('on', on); focusBtn.classList.toggle('on', on); focusBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    focusBtn.addEventListener('click', () => { UI.dfocus = UI.dfocus === false; saveUI(); paintFocus(); U.toast(UI.dfocus ? '집중모드 켬 — 뒤가 어두워져요' : '집중모드 끔 — 판을 보면서 써요', 1800); });
    paintFocus();
    const tName = isT ? (typeof Story !== 'undefined' ? (Story.isPiece(w2) ? '조각글' : Story.isSeed(w2) ? '영감 카드' : '글 위젯') : '글 위젯') : '문서';   // v8.0
    $('#st-dpath', p).textContent = where(w2) + (isT ? ' · ' + tName : '');
    const db = $('#st-dbody', p); db.className = 'dbody'; applyDeco(db, w2);
    DocStyle.apply(db, w2);
    wireTitle($('#st-dtitle', p), id, isT ? (tName === '글 위젯' ? '글 위젯' : tName) : '문서');
    $('[data-a="close"]', p).addEventListener('click', () => close());
    if (isT) { $('.dtitle .tile', p).innerHTML = ic('type'); p.classList.add('vb-dtext'); $('[data-a="deco"]', p).title = '글 위젯 꾸미기 — 내지 · 선 색 · 진하기 · 블록 사이 · 문서 스타일(판의 글 위젯에도)'; }   // 글 위젯 창 — 머리 그림은 글 위젯 그림 · v3.1 꾸미기도(작가 12/8 23:49)
    $('[data-a="deco"]', p).addEventListener('click', ev => openDeco(id, ev.currentTarget));
    { const vb = $('[data-a="vtime"]', p); vb.addEventListener('mousedown', ev => ev.preventDefault()); vb.addEventListener('click', () => { if (typeof VTime !== 'undefined') VTime.fromWin(); }); }   // v4.6 영상 시각 넣기(커서 자리 — 본문에 없으면 맨 끝) · 누를 때 본문의 커서를 잃지 않게
    cur = { id, el: p, ed: null, scrim, text: isT, st: JSON.stringify(w2.styles || null), mode: null, base: 0, typed: false, key: null, onClose: typeof o.onClose === 'function' ? o.onClose : null };
    const mirrored = typeof Live !== 'undefined' && Live.other(id);   // v3.3 다른 곳이 고치는 중이면 비춤으로
    mountWin(mirrored ? 'mirror' : 'edit');
    if (!mirrored && typeof Live !== 'undefined') Live.hold(id);
    cur.unwatch = Store.watchBody(id, (bd, meta) => { const c = cur; if (c && c.id === id) onBody(id, c, bd, meta); });
    // 다른 곳에서 지우면 닫고 · 이름을 바꾸면 제목도(고치는 중이 아닐 때)
    cur.off = Store.onChange(() => { if (!cur || cur.id !== id) return; const cw = S.items[id]; if (!cw || cw.trashed) { close(); return; } const h = $('#st-dtitle', p), nm = cw.name || (isT ? tName : '문서'); if (h && document.activeElement !== h && h.textContent !== nm) h.textContent = nm; applyDeco(db, cw); const st = JSON.stringify(cw.styles || null); if (st !== cur.st) { cur.st = st; DocStyle.apply(db, cw); } });   // 꾸밈 · 문서 스타일 되돌리기 · 다른 기기도
    document.body.classList.add('vb-docopen');
    if (o.title) { const h = $('#st-dtitle', p); if (h) { h.focus(); const r = document.createRange(); r.selectNodeContents(h); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } }   // v4.3 새 문서 장 — 제목부터(＋ 위젯 › 문서와 같게)
    return cur;
  }
  // v3.3 창의 편집기를 고치는 쪽(edit) · 비춤(mirror)으로 다시 얹음 — 새 자리(.ehost)에(앞 편집기의 손잡이가 남지 않게) · 굴린 자리 그대로
  function mountWin(mode, o = {}) {
    const c = cur; if (!c) return; const id = c.id, isT = c.text, w = S.items[id]; if (!w) return;
    const db = $('#st-dbody', c.el), top = db.scrollTop;
    if (c.ed) { try { c.ed.destroy(); } catch (e) { /* */ } c.ed = null; }
    const old = $('.ehost', db), host = el('<div class="ehost"></div>'); if (old) old.replaceWith(host); else db.appendChild(host);
    c.mode = mode; c.typed = false; c.key = c.key || null;
    const src = o.body ? () => Promise.resolve(o.body) : () => (isT ? tbody(S.items[id] || w) : body(id));
    const load = () => src().then(b => { if (cur === c) { c.base = (b && b.at) || 0; if (mode === 'mirror') setTimeout(() => { if (cur === c && c.mode === 'mirror') mirrorNote(c); }, 0); } return b ? { blocks: clone(b.blocks || []), chars: b.chars || 0 } : b; });
    const head = { id, name: w.name, styles: w.styles || null, fmt: null };
    if (mode === 'mirror') {
      c.ed = Editor.mount(host, { doc: head, statusEl: $('#st-dsave', c.el), readOnly: true, count: cntOf(w), load, docs: docList, onGoDoc: did => { if (did !== id) open(did); } });
      host.classList.add('ed-mirror');
      host.addEventListener('pointerdown', ev => { if (ev.target.closest('a[href], .r.lk, .r.dl, .bmw a')) return; if (ev.pointerType === 'mouse' && ev.button !== 0) return; takeWin(ev.clientX, ev.clientY); }, true);   // 작가 앱처럼 누르면 이쪽이 고치는 쪽
    } else {
      c.ed = Editor.mount(host, { doc: head, statusEl: $('#st-dsave', c.el), count: cntOf(w), load, save: (blocks, chars) => save(id, blocks, chars), docs: docList, onGoDoc: did => { if (did !== id) open(did); }, onStyle: () => openStyle(id) });
      if (o.x != null) caretAt(host, c.ed, o.x, o.y, () => cur === c && c.mode === 'edit');
    }
    requestAnimationFrame(() => { db.scrollTop = top; });
  }
  // 누른 자리에 커서(편집기가 다 그려진 뒤 — 못 찾으면 맨 끝)
  function caretAt(host, ed, x, y, still) {
    let n = 0; const go = () => { if (!still()) return; if (!host.querySelector('.bt')) { if (n++ < 40) setTimeout(go, 30); return; }
      let r = null; try { r = document.caretRangeFromPoint ? document.caretRangeFromPoint(x, y) : null; } catch (e) { r = null; }
      const bn = r && r.startContainer && (r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement), bt = bn && bn.closest ? bn.closest('.bt') : null;
      if (bt && host.contains(bt) && bt.isContentEditable) { bt.focus({ preventScroll: true }); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); } else ed.focusEnd(); };
    setTimeout(go, 0);
  }
  // 비춤을 누름 → 넘겨받아 이쪽이 고치는 쪽(auto = 고치던 쪽이 닫아서 이어받음)
  async function takeWin(x, y, auto) {
    const c = cur; if (!c || c.mode !== 'mirror' || c.taking || typeof Live === 'undefined') return;
    c.taking = true; const st = $('#st-dsave', c.el); if (st) st.textContent = '넘겨받는 중…';
    let b = null; try { b = await takeOver(c.id, c); } catch (e) { b = null; }
    c.taking = false; if (cur !== c) { if (!(live && live.id === c.id)) Live.drop(c.id); return; }
    mountWin('edit', { body: b || undefined, x: auto ? null : x, y });
    U.toast(auto ? '다른 곳에서 닫았어요 — 이제 여기서 고쳐요' : '여기서 고쳐요 — 다른 곳은 읽기만이 됐어요', 2400);
  }
  // 다른 곳이 넘겨받음(창) — 깨어 있었으면 남은 글을 저장(넘겨줌)하고 비춤으로 · 잠들었다 깬 쪽이면 저장하지 않고 저장소의 글로
  async function loseWin(c, alive) {
    if (!c || c.mode !== 'edit' || c.losing) return; c.losing = true;
    if (alive) { try { await c.ed.flush(); } catch (e) { /* */ } if (cur === c) put(c.id, c.ed.blocks, c.ed.count ? c.ed.count() : c.ed.chars, true); }
    Live.lose(c.id);
    const b = alive ? null : await freshBody(c.id);
    c.losing = false; if (cur !== c) return;
    mountWin('mirror', b ? { body: b } : {});
    U.toast('다른 곳에서 이 글을 고치기 시작했어요 — 여기는 읽기만(바뀌면 새 글로 · 누르면 다시 여기서)', 4200);
  }
  // 표가 바뀔 때마다 — 쥔 것을 잃었는지 · 비춤이 이어받을 때인지 · 판의 점선
  if (typeof Live !== 'undefined') Live.sub(() => {
    const c = cur;
    if (c && !c.taking && !c.losing && c.ed) {
      const st = Live.state(c.id);
      if (c.mode === 'edit' && Live.holds(c.id) && st === 'other') loseWin(c, Live.alive(c.id));
      else if (c.mode === 'mirror' && st === 'free' && !document.hidden) takeWin(null, null, true);
      else if (c.mode === 'edit' && Live.holds(c.id) && Live.gapAt(c.id) && c.gap !== Live.gapAt(c.id)) { c.gap = Live.gapAt(c.id); resync(c.id, c); }   // 깸 — 그사이 고친 글이 있으면 그 글로
    }
    const L = live;
    if (L && !L.losing && Live.holds(L.id) && Live.state(L.id) === 'other') loseText(L, Live.alive(L.id));
    else if (L && !L.losing && Live.holds(L.id) && Live.gapAt(L.id) && L.gap !== Live.gapAt(L.id)) { L.gap = Live.gapAt(L.id); resync(L.id, L); }
    scheduleRender();
  });

  function close(swap) {   // swap = 다른 문서를 열려고 닫음(onClose를 부르지 않음)
    opening = null; closeDeco();
    if (!cur) return; const c = cur; cur = null; if (c.off) c.off();
    if (c.onClose && !swap) setTimeout(() => { try { c.onClose(); } catch (e) { /* */ } }, 0);   // v4.3 타래의 문서 장 → 타래 창으로 돌아감
    unwatch(c);
    if (typeof Live !== 'undefined' && Live.holds(c.id)) { const fin = c.ed && c.ed.dirty ? c.ed.flush() : null; Promise.resolve(fin).catch(() => {}).then(() => { if (!(cur && cur.id === c.id) && !(live && live.id === c.id)) Live.drop(c.id); }); }   // v3.3 저장이 끝난 뒤 내 표를 지움(그사이 다시 열었으면 그대로)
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
  // v4.11 대화상자의 글 칸에서 Enter(= 확인): 작가 대화상자(util.js — 그대로 둠)는 Enter의 keydown에 창을 닫고 값을 돌려준다. 그 값을 받은 편집기가 고른 글자를 되살리며 초점을 가져가면
  //   같은 Enter의 ‘글자 넣기’가 그 편집기에 들어가 고른 글자를 지웠다(링크 주소 창에서 주소를 쓰고 Enter → 링크가 걸리는 대신 그 글자가 사라짐 — 글 위젯 · 문서 · 보기 창의 메모 모두).
  //   → 대화상자 글 칸의 Enter는 글자 넣기를 막는다(창의 확인은 그대로 — 창은 막은 것을 가리지 않음 · 글 칸의 Enter는 원래 하는 일이 없음 · 한글 조합 중의 Enter는 그대로)
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
    const t = e.target; if (!t || t.tagName !== 'INPUT' || /^(button|submit|reset|checkbox|radio|file|range|color|image)$/i.test(t.type || '') || !t.closest || !t.closest('.backdrop .dlg')) return;
    e.preventDefault();
  }, true);
  // Esc — 편집기 · 떠 있는 창이 먼저(작가 앱 stage.js와 같은 뜻: defaultPrevented · .backdrop · .menu · .pick이면 그쪽)
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('.backdrop:not([hidden]), body > .menu, .pick, .vb-lb')) return;
    if (cur) { e.preventDefault(); close(); return; }
    if (live) { e.preventDefault(); const id = live.id; stopText().then(() => { if (typeof Canvas !== 'undefined') Canvas.select(id, false); }); }
  });

  /* ---------- v8.2 원고에 넣기(story.js) — 글 위젯 본문에 블록으로 넣고 · 되돌릴 때 그 전 본문으로 ---------- */
  const textBody = id => { const w = S.items[id]; return w && w.kind === 'text' ? ready().then(() => tbody(S.items[id] || w)) : Promise.resolve(null); };
  async function setBlocks(id, blocks) {
    const w = S.items[id]; if (!w) return;
    if (live && live.id === id) await stopText();
    await ready(); const f = cntOf(S.items[id] || w), bl = clone(blocks || []);
    await save(id, bl, f ? f(bl) : (Editor.countChars ? Editor.countChars(bl) : 0));
  }
  // after = 그 블록(맨 위 줄의 블록) 뒤 · '^' = 맨 앞 · null = 끝(끝의 빈 줄 앞) · what = 글(줄마다 문단) 또는 블록들(서식째 — 새 id) → { prev, next, ids }
  async function insertText(id, after, what) {
    const w = S.items[id]; if (!w || w.kind !== 'text') return null;
    if (live && live.id === id) await stopText();
    await ready();
    const b = await tbody(S.items[id] || w), prev = clone((b && b.blocks) || []);
    const fresh = bl => (bl || []).map(x => { const y = clone(x); y.id = U.uid(); if (Array.isArray(y.kids)) y.kids = fresh(y.kids); return y; });
    const nb = Array.isArray(what) ? fresh(what) : String(what || '').replace(/\r\n?/g, '\n').split('\n').map(l => Editor.mk('p', l));
    if (!nb.length) return null;
    const emptyP = x => !!x && x.type === 'p' && !(x.runs || []).some(r => r && r.t) && !(x.kids && x.kids.length);
    let arr = clone(prev);
    if (!arr.length || arr.every(emptyP)) arr = nb.slice();
    else if (after === '^') arr.splice(0, 0, ...nb);
    else { let i = after ? arr.findIndex(x => x.id === after) : -1; if (i < 0) { i = arr.length - 1; while (i > 0 && emptyP(arr[i])) i--; } arr.splice(i + 1, 0, ...nb); }
    const f = cntOf(S.items[id] || w);
    await save(id, arr, f ? f(arr) : (Editor.countChars ? Editor.countChars(arr) : 0));
    return { prev, next: clone(arr), ids: nb.map(x => x.id) };
  }
  // v3.2 복사해 붙인 문서 · 글 위젯 — 새 본문을 이 화면에 바로(저장소에는 clip.js가 따로 씀)
  function seed(id, v) { if (!id || !v || !Array.isArray(v.blocks)) return; bodies.set(id, { blocks: v.blocks, chars: v.chars || 0, at: v.at || 0 }); seenAt.set(id, v.at || 0); }
  return { W, H, ready, body, save, seed, forget, get mode() { return cur ? cur.mode : null; }, win: () => (cur ? { id: cur.id, el: cur.el, ed: cur.ed, mode: cur.mode } : null),   // v4.6 영상 시각 — 문서 창의 본문 · 편집기
    fillDoc, paintDoc, fillText, paintText, startText, stopText, textBody, setBlocks, insertText, get textLive() { return live ? live.id : null; }, open, close, isOpen, create, docList, decoOf, openDeco: id => { const b = cur && cur.id === id && $('[data-a="deco"]', cur.el); if (b) openDeco(id, b); }, closeDeco, get current() { return cur ? cur.id : null; }, get editor() { return cur ? cur.ed : null; } };
})();
