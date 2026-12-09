/* ============================================================
   edshim.js · 작가 앱 편집기를 영상함에 앉히는 받침(v2.8). js/ed/의 파일(작업실 견본 editor.js · docstyle.js · stylepal.js … 그대로 — 고치지 않는다)이
     부르는 앱 쪽 이름을 영상함 것으로 이어 준다. 문서를 처음 열거나 문서 위젯을 처음 그릴 때 docs.js가 js/ed/보다 먼저 불러온다.
     Store.settings · saveSettings — 편집기 설정(문서 스타일 템플릿 styleTpls · 모음 stylePresets/styleGroups · 자동 대치 rules …)은 함의 conf/app(다른 기기와 같이)
       saveSettings(patch)는 작가 앱처럼 속 객체를 합치고 null은 지운다.
     Store.record · undoTop — 앱 되돌리기(Ctrl+Z · 알림의 되돌리기)는 영상함 Undo 칸에 함수로(store.js undo가 e.fn을 부름).
     Store.onChange — 화면을 다시 그릴 때마다(store.js scheduleRender → Store._emit).
     Assets — 문서 속 그림(붙여넣기 · 끌어 놓기 · / 그림)은 파일 저장소(Storage) boxes/{boxId}/docimg/<id>에. id = 받는 주소(Assets.url이 그대로 돌려줌).
     SBMOCK.blobUrl — fonts.js가 올린 글꼴에만 부른다(영상함에는 글꼴 올리기가 없음).
   ============================================================ */
(() => {
  // 작가 앱 store.js defaultSettings 중 편집기 · 문서가 읽는 것(글꼴 역할 · 내지 · 블록 간격 · 문서 머리)
  const DEF = { accent: 'a', fontBody: 'gm', fontTitle: 'danjung', fontNote: 'hand', theme: 'system', docbg: 'lined', docbgInk: 'pencil', docbgOpacity: 60, blockGap: 'none', docHdr: 'fixed' };
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  function merge(base, patch) {
    const out = Object.assign({}, base);
    Object.keys(patch || {}).forEach(k => { const v = patch[k]; if (v === null || v === undefined) delete out[k]; else if (isObj(v)) out[k] = merge(isObj(out[k]) ? out[k] : {}, v); else out[k] = v; });
    return out;
  }
  const conf = () => (S.conf && S.conf.app && isObj(S.conf.app.settings)) ? S.conf.app.settings : {};
  Store.settings = () => Object.assign({}, DEF, conf());
  Store.saveSettings = patch => { Store.write('conf', 'app', { id: 'app', settings: merge(conf(), patch || {}), at: Date.now() }); scheduleRender(); return Promise.resolve(); };
  Store.record = (label, undoFn, redoFn) => { Undo.stack.push({ label: label || '', fn: undoFn, redo: redoFn }); if (Undo.stack.length > Undo.max) Undo.stack.shift(); Undo.redo.length = 0; };   // v3.4 새로 고친 것 — 다시 하기 칸을 비움
  Store.undoTop = async label => {
    const e = Undo.stack[Undo.stack.length - 1]; if (!e || (label && e.label !== label)) return null;
    Undo.stack.pop();
    if (e.fn) { if (e.redo) Undo.redo.push({ label: e.label || '', fn: e.redo, back: e.fn }); await e.fn(); }   // v3.4 창의 ‘되돌리기’로 되돌린 것도 다시 하기(Ctrl+Shift+Z)로
    else { Undo.redo.push({ label: e.label || '', back: e.changes.map(c => ({ coll: c.coll, id: c.id, from: c.prev, to: S[c.coll][c.id] ? JSON.parse(JSON.stringify(S[c.coll][c.id])) : null })) }); e.changes.slice().reverse().forEach(c => Store.write(c.coll, c.id, c.prev)); }
    scheduleRender(); return e.label || '';
  };
  const subs = new Set();
  Store.onChange = cb => { subs.add(cb); return () => subs.delete(cb); };
  Store._emit = () => subs.forEach(cb => { try { cb(); } catch (e) { /* 편집기 쪽 */ } });
})();

const Assets = (() => {
  const okUrl = id => typeof id === 'string' && /^(https?:|data:|blob:)/.test(id);
  const url = id => (okUrl(id) ? id : '');
  const MAX = 20 * 1024 * 1024;   // 작가 앱과 같은 그림 한도
  // 파일 고르기 창 — 작가 앱 assets.js pick 그대로(취소하면 창이 초점을 되찾을 때 빈 목록)
  function pick({ accept = 'image/*', multiple = false } = {}) {
    return new Promise(resolve => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept; inp.multiple = multiple; inp.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(inp);
      let done = false; const onFocus = () => setTimeout(() => fin(Array.from(inp.files || [])), 800);
      const fin = files => { if (done) return; done = true; inp.remove(); window.removeEventListener('focus', onFocus); resolve(files); };
      inp.addEventListener('change', () => fin(Array.from(inp.files || [])));
      setTimeout(() => { if (!done) window.addEventListener('focus', onFocus, { once: true }); }, 400);
      inp.click();
    });
  }
  // 하나 올리기 → { id(받는 주소), url, type, size } | null
  async function upload(file, opts) {
    if (!file) return null;
    if (Store.mode !== 'db') { U.toast('그림은 공유 저장소에 이어졌을 때만 넣을 수 있어요', 3600); return null; }
    if (file.size > MAX) { U.toast(`그림이 너무 커요(${(file.size / 1048576).toFixed(1)}MB) — 20MB까지예요`, 3600); return null; }
    U.toast(`올리는 중… ${file.name || '그림'}`, 60000);
    try {
      const type = (opts && opts.type) || file.type || 'application/octet-stream';
      const r = await Store.putFile(`docimg/${uid('a')}`, file, { contentType: type, customMetadata: { from: 'doc' } });
      U.toast('올렸어요', 1600);
      return { id: r.url, url: r.url, type, size: r.size || file.size };
    } catch (e) { U.toast('그림을 올리지 못했어요 — ' + ((e && e.code) || '까닭을 모르겠어요'), 4000); return null; }
  }
  async function pickAndUpload(opts) { const files = await pick(opts); if (!files || !files.length) return null; return upload(files[0]); }
  async function uploadMany(files) { const out = []; for (const f of files || []) { const r = await upload(f); if (r) out.push(r); } return out; }
  async function remove() { return true; }   // 문서 속 그림은 문서를 지울 때 함께 정리하지 않는다(되돌리기 · 복제가 같은 주소를 씀)
  const available = async () => Store.mode === 'db';
  return { get: async () => null, url, pick, upload, pickAndUpload, uploadMany, remove, available };
})();

const SBMOCK = { blobUrl: id => Assets.url(id) };   // fonts.js(올린 글꼴)만 부름
