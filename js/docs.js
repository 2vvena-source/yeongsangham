/* ============================================================
   docs.js · 스크랩존 문서(v2.8) — 작가 물음 8-4 ②(‘당신의 권유대로’ · ‘문서도 서식 기능 작동해야 함’):
     ① 문서 위젯 — 판 위에 제목 · 본문 첫머리(서식 그대로, 읽기만). 누르면 ② 문서 창.
     ② 문서 창 — 작가 앱 문서 창(.doc.popup · .dwrap · .dtools · .dhead · .dbody.lined · .ehost) 그대로 + 작가 앱 편집기(js/ed/editor.js — 블록 · 꾸밈 막대 ·
        / 메뉴 · 마크다운 단축 · 손잡이 메뉴 · 표 · 그림 · 문서 스타일 · 자동 대치 · 되돌리기 전부). 편집기 파일은 처음 쓸 때 불러온다(ready).
     위젯 { kind:'doc', name, prev(첫머리 글 — 전체 카드 · 이름표), chars, styles?(문서 스타일 { tpl, over }), at }
     본문 { blocks, chars, at } = 함의 bodies 칸(문서 하나 = 본문 하나 — store.js getBody · putBody). 화면 자료(S) · 사본에는 넣지 않고 열 때 읽는다(메모리에 둠).
     지운 문서의 본문은 정리 표(gone — scrap.js)에 적혔다가 하루 뒤 지워진다.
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
    const p = Store.getBody(id).then(b => { waits.delete(id); const v = b && Array.isArray(b.blocks) ? { blocks: b.blocks, chars: b.chars || 0 } : null; if (v) bodies.set(id, v); return v; }, () => { waits.delete(id); return null; });
    waits.set(id, p); return p;
  }
  const plainOf = blocks => { try { return Editor.plain(blocks || []); } catch (e) { return ''; } };
  const prevOf = blocks => { const t = plainOf(blocks).replace(/\s+/g, ' ').trim(); if (t) return t.slice(0, 160); const top = blocks || []; return top.some(b => b.type === 'image') ? '(그림)' : top.some(b => b.type === 'table') ? '(표)' : ''; };
  // 편집기의 save — 본문은 bodies 칸에(기다리지 않음: 저장소가 느리거나 끊겨도 글쓰기를 막지 않게, 실패만 알림) · 위젯의 첫머리 · 글자 수는 화면 자료에(되돌리기 칸 X)
  function save(id, blocks, chars) {
    const v = { blocks: JSON.parse(JSON.stringify(blocks || [])), chars: chars || 0 };
    bodies.set(id, v); vers.set(id, (vers.get(id) || 0) + 1);
    Store.putBody(id, { blocks: v.blocks, chars: v.chars, at: Date.now() }).catch(e => U.toast('문서를 저장소에 쓰지 못했어요 — ' + ((e && e.code) || '이 화면에는 남아 있어요'), 4500));
    const w = S.items[id]; if (w) { const prev = prevOf(v.blocks); if (w.prev !== prev || w.chars !== v.chars) Store.write('items', id, Object.assign({}, w, { prev, chars: v.chars, at: Date.now() })); }
    scheduleRender();
    return Promise.resolve();
  }

  /* ---------- 문서 위젯 — 머리(문서 그림 · 이름 · ‘문서’ 표 · X) + 몸(본문 첫머리, 읽기만 — 누르면 문서 창) ---------- */
  function fillDoc(e, w) {
    const body0 = $('.wbw-b', e); body0.innerHTML = '';
    const pv = el(`<div class="vb-dpv" role="button" tabindex="-1" title="누르면 문서 창"></div>`); body0.appendChild(pv);
    body0.addEventListener('click', ev => { if (ev.target.closest('a[href], .r.lk, .r.dl')) return; ev.stopPropagation(); open(w.id); });
    e.dataset.sig = '';
  }
  function paintDoc(e, w) {
    const sig = JSON.stringify([w.at || 0, w.styles || null, vers.get(w.id) || 0]); if (e.dataset.sig === sig) return; e.dataset.sig = sig;
    const pv = $('.vb-dpv', e); if (!pv) return;
    const empty = () => { pv.innerHTML = `<p class="vb-dnone">비어 있어요 — 누르면 문서 창에서 써요</p>`; };
    if (!w.prev && !bodies.has(w.id)) { if (pv._ed) { try { pv._ed.destroy(); } catch (x) { /* */ } pv._ed = null; } empty(); return; }
    ready().then(() => body(w.id)).then(b => {
      if (!pv.isConnected || e.dataset.sig !== sig) return;
      if (pv._ed) { try { pv._ed.destroy(); } catch (x) { /* */ } pv._ed = null; }
      if (!b || !b.blocks || !b.blocks.length || !plainOf(b.blocks).trim() && !b.blocks.some(x => x.type === 'image' || x.type === 'table')) { empty(); return; }
      pv.innerHTML = ''; const host = el('<div class="ehost"></div>'); pv.appendChild(host);
      DocStyle.apply(pv, w);
      pv._ed = Editor.mount(host, { doc: { id: w.id, name: w.name, styles: w.styles || null, fmt: null }, readOnly: true, load: async () => ({ blocks: b.blocks.slice(0, 12), chars: b.chars }) });
    }).catch(() => { if (pv.isConnected) pv.innerHTML = `<p class="vb-dnone">문서를 불러오지 못했어요</p>`; });
  }

  /* ---------- 문서 창 ---------- */
  let cur = null;   // { id, el, ed }
  const isOpen = () => !!cur;
  const where = w => { const z = S.zones[w.zone]; const t = z && S.tabs[z.tab]; const p = t && S.pages[t.page]; return p ? `스크랩존 › ${p.name}${t ? ' › ' + t.name : ''}` : '스크랩존'; };
  const docList = () => Object.values(S.items).filter(i => i.kind === 'doc' && !i.trashed && M.itemSpace(i) === 'scrap').map(i => ({ id: i.id, name: i.name || '문서', icon: 'doc', where: where(i) }));
  async function open(id) {
    const w = S.items[id]; if (!w || w.kind !== 'doc') return;
    if (cur && cur.id === id) return;
    close();
    try { await ready(); } catch (e) { return; }
    const w2 = S.items[id]; const cst = $('#cstage'); if (!w2 || !cst) return;
    const p = el(`<aside class="doc popup vb-doc" role="dialog" aria-label="문서"><div class="dwrap">
      <div class="dtools"><span id="st-dpath"></span><span class="dsave" id="st-dsave"></span><span class="spacer"></span><button class="ibtn" type="button" data-a="close" title="닫기 (Esc)" aria-label="닫기">${ic('x')}</button></div>
      <div class="dhead"><div class="dtitle"><span class="tile">${Icons.svg('doc')}</span><h1 id="st-dtitle"></h1></div></div>
      <div class="dbody" id="st-dbody"><div class="ehost"></div></div></div></aside>`);
    const scrim = el('<div class="scrim on vb-dscrim" title="누르면 문서 창 닫기"></div>'); scrim.addEventListener('click', () => close());   // 작가 앱 ‘창으로 보기’의 어두운 바탕(.scrim) 그대로 — 누르면 닫힘
    cst.appendChild(scrim); cst.appendChild(p);
    $('#st-dpath', p).textContent = where(w2);
    const dbg = Store.settings().docbg; const db = $('#st-dbody', p); db.className = 'dbody ' + (dbg && dbg !== 'plain' ? dbg : '');
    DocStyle.apply(db, w2);
    wireTitle($('#st-dtitle', p), id);
    $('[data-a="close"]', p).addEventListener('click', () => close());
    const ed = Editor.mount($('.ehost', p), { doc: { id, name: w2.name, styles: w2.styles || null, fmt: null }, statusEl: $('#st-dsave', p),
      load: () => body(id), save: (blocks, chars) => save(id, blocks, chars),
      onStyle: () => openStyle(id), docs: docList, onGoDoc: did => open(did) });
    cur = { id, el: p, ed, scrim };
    // 다른 곳에서 지우면 닫고 · 이름을 바꾸면 제목도(고치는 중이 아닐 때)
    cur.off = Store.onChange(() => { if (!cur || cur.id !== id) return; const cw = S.items[id]; if (!cw || cw.trashed) { close(); return; } const h = $('#st-dtitle', p); if (h && document.activeElement !== h && h.textContent !== (cw.name || '문서')) h.textContent = cw.name || '문서'; });
    document.body.classList.add('vb-docopen');
    return cur;
  }
  function close() {
    if (!cur) return; const c = cur; cur = null; if (c.off) c.off();
    try { c.ed.destroy(); } catch (e) { /* */ }
    if (typeof DocStyle !== 'undefined' && DocStyle.isOpen()) DocStyle.close();
    c.el.remove(); if (c.scrim) c.scrim.remove(); document.body.classList.remove('vb-docopen'); scheduleRender();
  }
  // 문서 창 제목 — 작가 앱 문서 창(stage.js wireEditable) 그대로: 누르면 고침 · Enter 끝 · Esc 처음대로 · 비우면 처음대로
  function wireTitle(h, id) {
    const w = S.items[id]; h.textContent = (w && w.name) || '문서'; h.contentEditable = 'true'; h.spellcheck = false;
    let orig = null;
    h.addEventListener('focus', () => { orig = h.textContent; });
    h.addEventListener('keydown', e => { if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter') { e.preventDefault(); h.blur(); } if (e.key === 'Escape') { h.textContent = orig; h.blur(); e.stopPropagation(); e.preventDefault(); } });
    h.addEventListener('paste', e => { e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text').replace(/\s+/g, ' '); document.execCommand('insertText', false, t); });
    h.addEventListener('blur', () => { const cw = S.items[id]; if (!cw) return; const v = h.textContent.replace(/\n/g, ' ').trim().slice(0, 200); if (!v) { h.textContent = cw.name || '문서'; return; } if (v !== (cw.name || '')) tx('문서 이름 바꾸기', put => put('items', id, Object.assign({}, cw, { name: v })), { quiet: true }); });
  }
  // 손잡이 메뉴 ‘문서 스타일…’ — 작가 앱 문서 스타일 창(docstyle.js) 그대로. 고친 것은 위젯 머리 styles에(되돌리기 한 번씩)
  function openStyle(id) {
    if (!cur || cur.id !== id) return; const w = S.items[id]; if (!w) return;
    const r = cur.el.getBoundingClientRect();
    DocStyle.open({ x: Math.max(12, r.right - 380), y: r.top + 56, head: w, docName: w.name, blocks: () => (cur && cur.ed ? cur.ed.blocks : []),
      onPreview: res => { const db = cur && $('#st-dbody', cur.el); if (db) DocStyle.apply(db, { styles: res }); },
      onChange: (patch, label) => {
        const cw = S.items[id]; if (!cw || !patch) return; const st = patch.styles || {};
        const over = Object.fromEntries(Object.entries(st.over || {}).filter(([, v]) => v));
        const styles = st.tpl === 'base' && !Object.keys(over).length ? null : { tpl: st.tpl || 'base', over };
        tx(label || '문서 스타일', put => put('items', id, Object.assign({}, cw, { styles, at: Date.now() })), { quiet: true });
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
    if (e.key !== 'Escape' || !cur || e.defaultPrevented || document.querySelector('.backdrop:not([hidden]), body > .menu, .pick, .vb-lb')) return;
    e.preventDefault(); close();
  });

  return { W, H, ready, body, save, fillDoc, paintDoc, open, close, isOpen, create, docList, get current() { return cur ? cur.id : null; }, get editor() { return cur ? cur.ed : null; } };
})();
