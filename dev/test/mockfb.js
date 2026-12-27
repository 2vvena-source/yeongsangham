/* 시험용 가짜 FB — fb.js와 같은 모양(resolve · open · link · switchTo · v2.7 db.putFile · delFile). 메모리에 두고, 저장소처럼 조금 늦게 snapshot을 돌려준다.
   window.__fbStore 로 안을 들여다보고, window.__fbFail = 'permission_denied' 로 쓰기 실패를 흉내 낼 수 있다. */
const FB = (() => {
  const KEY = 'vbox.box'; let boxId = null, fresh = false;
  const MK = '__mockfb'; let store; try { store = JSON.parse(localStorage.getItem(MK) || 'null'); } catch (e) { store = null; }
  if (!store) store = { cats: {}, pages: {}, tabs: {}, zones: {}, items: {}, box: {} };
  window.__fbStore = store; const persist = () => { try { localStorage.setItem(MK, JSON.stringify(store)); } catch (e) { /* */ } };
  const subs = {};
  const idFromHash = () => { const m = /[#&?]b=([A-Za-z0-9_-]{20,64})/.exec(location.hash || ''); return m ? m[1] : null; };
  const okId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{20,64}$/.test(id);
  const newId = () => 'test' + Math.random().toString(36).slice(2).padEnd(20, 'x');
  function resolve() { if (boxId) return boxId; let id = idFromHash(); let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) { /* */ } if (!okId(id)) id = okId(saved) ? saved : null; if (!id) { id = newId(); fresh = true; } try { localStorage.setItem(KEY, id); } catch (e) { /* */ } if (idFromHash() !== id) { try { history.replaceState(null, '', location.pathname + location.search + '#b=' + id); } catch (e) { /* */ } } boxId = id; return id; }
  const link = () => location.origin + location.pathname + '#b=' + resolve();
  // v9.0 받는 주소 — 이번 화면에서 올린 것은 그 파일 그대로(blob:) · 아니면 files.test(harness가 작은 그림으로 답함). 저장소가 열리기 전에도 쓸 수 있음(fb.js처럼)
  const blobUrls = {}; window.__fbBlobUrls = blobUrls;
  const fileUrl = (rel, token) => blobUrls[rel] || `https://files.test/${resolve()}/${rel}?alt=media&token=${token || ''}`;
  const emit = c => { if (!store[c]) store[c] = {}; const snap = { docs: Object.keys(store[c]).map(id => ({ id, exists: true, data: () => JSON.parse(JSON.stringify(store[c][id])) })), metadata: { fromCache: false, pending: false } }; (subs[c] || []).forEach(cb => cb(snap)); };
  // v3.3 문서 하나 지켜보기(watch) — set · delete · __fbRemote 때 그 길의 지켜보는 이에게. 처음 한 번은 지금 모습
  const dsubs = {};
  const demit = path => { const [c, id] = path.split('/'); const d = store[c] && store[c][id]; (dsubs[path] || []).slice().forEach(cb => cb(d ? JSON.parse(JSON.stringify(d)) : null, { fromCache: false, pending: false })); };
  // 다른 기기가 쓴 것처럼(시험용) — 이 화면의 Store를 거치지 않고 저장소에 바로 쓰고 알림
  window.__fbRemote = (c, id, body) => { if (!store[c]) store[c] = {}; if (body) store[c][id] = JSON.parse(JSON.stringify(body)); else delete store[c][id]; persist(); emit(c); demit(c + '/' + id); };
  window.__fbWatchers = () => Object.fromEntries(Object.entries(dsubs).filter(([, v]) => v.length).map(([k, v]) => [k, v.length]));
  const nestedArr = v => (Array.isArray(v) ? v.some(x => Array.isArray(x) || nestedArr(x)) : (v && typeof v === 'object' ? Object.values(v).some(nestedArr) : false));
  async function open() {
    resolve(); await new Promise(r => setTimeout(r, 60));
    const db = {
      collection: c => ({ onSnapshot: (cb, err) => { (subs[c] = subs[c] || []).push(cb); setTimeout(() => emit(c), 30); return () => {}; } }),
      doc: path => { const [c, id] = path.split('/'); return {
        set: async body => { await new Promise(r => setTimeout(r, 20)); if (window.__fbFail) { const e = new Error('fail'); e.code = window.__fbFail; throw e; }
          if (nestedArr(body)) { window.__fbNested = (window.__fbNested || []).concat(path); const e = new Error('Function setDoc() called with invalid data. Nested arrays are not supported'); e.code = 'invalid-argument'; throw e; }   // v9.9 진짜 저장소(Firestore)처럼 — 배열 안의 배열은 거절(책의 표 칸이 [[이름, 값]] 꼴이라 진짜 사이트에서만 저장이 안 되던 것)
          (store[c] = store[c] || {})[id] = JSON.parse(JSON.stringify(body)); persist(); emit(c); demit(path); },
        delete: async () => { await new Promise(r => setTimeout(r, 20)); if (window.__fbFail) { const e = new Error('fail'); e.code = window.__fbFail; throw e; } if (store[c]) delete store[c][id]; persist(); emit(c); demit(path); },
        get: async () => { await new Promise(r => setTimeout(r, 20)); if (c !== 'devs') window.__fbGets = (window.__fbGets || 0) + 1;   /* v10.2 이 기기 줄(seen.js)을 읽는 것은 세지 않음 — 이 수는 본문 · 그림을 읽으러 간 횟수 */ if (window.__fbGetFail) { const e = new Error('fail'); e.code = window.__fbGetFail; throw e; } const d = store[c] && store[c][id]; return d ? JSON.parse(JSON.stringify(d)) : null; },
        watch: cb => { (dsubs[path] = dsubs[path] || []).push(cb); setTimeout(() => { if ((dsubs[path] || []).includes(cb)) { const d = store[c] && store[c][id]; cb(d ? JSON.parse(JSON.stringify(d)) : null, { fromCache: false, pending: false }); } }, 30); return () => { dsubs[path] = (dsubs[path] || []).filter(x => x !== cb); }; } }; }
    };
    // v2.7 가짜 파일 저장소 — 조금씩 오르는 척(onProg)하고 받는 주소 https://files.test/<boxId>/<rel>?… 를 돌려준다.
    // window.__fbFiles 로 들여다보고 · window.__fbFileFail = 'unauthorized' 로 실패 · window.__fbFileSlow = ms(한 칸) 로 느리게
    const FK = '__mockfiles'; let files; try { files = JSON.parse(localStorage.getItem(FK) || 'null'); } catch (e) { files = null; } if (!files) files = {};
    window.__fbFiles = files; const persistFiles = () => { try { localStorage.setItem(FK, JSON.stringify(files)); } catch (e) { /* */ } };
    db.putFile = (rel, file, meta, onProg, ctl) => new Promise((res, rej) => {
      let cancelled = false; if (ctl) ctl.cancel = () => { cancelled = true; };
      const steps = 5; let k = 0;
      const tick = () => {
        if (cancelled) { const e = new Error('canceled'); e.code = 'canceled'; rej(e); return; }
        if (window.__fbFileFail) { const e = new Error('fail'); e.code = window.__fbFileFail; rej(e); return; }
        k++; if (onProg) onProg(Math.min(1, k / steps));
        if (k < steps) { setTimeout(tick, window.__fbFileSlow || 40); return; }
        files[rel] = { name: file.name, size: file.size, type: file.type, meta: JSON.parse(JSON.stringify(meta || {})) }; persistFiles();
        try { blobUrls[rel] = URL.createObjectURL(file); } catch (e) { /* */ }
        window.__fbPuts = (window.__fbPuts || 0) + 1;
        res({ url: `https://files.test/${boxId}/${rel}?alt=media&token=t`, size: file.size });
      };
      setTimeout(tick, window.__fbFileSlow || 40);
    });
    // v9.0 받는 주소 — 이번 화면에서 올린 것은 그 파일 그대로(blob:) · 아니면 files.test(harness가 작은 그림으로 답함)
    db.delFile = async rel => { await new Promise(r => setTimeout(r, 20)); window.__fbFileDels = (window.__fbFileDels || 0) + 1; delete files[rel]; delete blobUrls[rel]; persistFiles(); };
    window.__fbEmitAll = () => Object.keys(store).forEach(emit);
    return { db, boxId, fresh };
  }
  function switchTo(id) { if (!okId(id)) return false; try { localStorage.setItem(KEY, id); } catch (e) { /* */ } location.hash = '#b=' + id; location.reload(); return true; }
  return { open, resolve, link, switchTo, newId, okId, fileUrl, get boxId() { return boxId; }, get fresh() { return fresh; } };
})();
