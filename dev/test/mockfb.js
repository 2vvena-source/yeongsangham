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
  const emit = c => { if (!store[c]) store[c] = {}; const snap = { docs: Object.keys(store[c]).map(id => ({ id, exists: true, data: () => JSON.parse(JSON.stringify(store[c][id])) })), metadata: { fromCache: false, pending: false } }; (subs[c] || []).forEach(cb => cb(snap)); };
  async function open() {
    resolve(); await new Promise(r => setTimeout(r, 60));
    const db = {
      collection: c => ({ onSnapshot: (cb, err) => { (subs[c] = subs[c] || []).push(cb); setTimeout(() => emit(c), 30); return () => {}; } }),
      doc: path => { const [c, id] = path.split('/'); return {
        set: async body => { await new Promise(r => setTimeout(r, 20)); if (window.__fbFail) { const e = new Error('fail'); e.code = window.__fbFail; throw e; } (store[c] = store[c] || {})[id] = JSON.parse(JSON.stringify(body)); persist(); emit(c); },
        delete: async () => { await new Promise(r => setTimeout(r, 20)); if (window.__fbFail) { const e = new Error('fail'); e.code = window.__fbFail; throw e; } if (store[c]) delete store[c][id]; persist(); emit(c); },
        get: async () => { await new Promise(r => setTimeout(r, 20)); window.__fbGets = (window.__fbGets || 0) + 1; const d = store[c] && store[c][id]; return d ? JSON.parse(JSON.stringify(d)) : null; } }; }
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
        window.__fbPuts = (window.__fbPuts || 0) + 1;
        res({ url: `https://files.test/${boxId}/${rel}?alt=media&token=t`, size: file.size });
      };
      setTimeout(tick, window.__fbFileSlow || 40);
    });
    db.delFile = async rel => { await new Promise(r => setTimeout(r, 20)); window.__fbFileDels = (window.__fbFileDels || 0) + 1; delete files[rel]; persistFiles(); };
    window.__fbEmitAll = () => Object.keys(store).forEach(emit);
    return { db, boxId, fresh };
  }
  function switchTo(id) { if (!okId(id)) return false; try { localStorage.setItem(KEY, id); } catch (e) { /* */ } location.hash = '#b=' + id; location.reload(); return true; }
  return { open, resolve, link, switchTo, newId, okId, get boxId() { return boxId; }, get fresh() { return fresh; } };
})();
