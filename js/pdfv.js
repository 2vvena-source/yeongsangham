/* ============================================================
   pdfv.js · PDF 그리기 창과 말하기(v9.1 — 작가 12/19 10:22 ‘PDF 원본 그대로 보기’)
     pdf.js(남의 script)는 영상함 화면에 들이지 않는다 — 숨은 창 pdf/frame.html(sandbox="allow-scripts", 이름 없는 출처)에서만 돌고,
     여기서는 PDF 바이트를 건네고(옮김 — 사본 없음) 쪽 그림(ImageBitmap · JPEG)을 받는다. 그 창은 함 주소 · 자료를 읽을 수 없다.
     열쇠(key) = PDF 파일 id. 받는 길: 올릴 때는 고른 파일 그대로(openBytes) · 다시 볼 때는 저장소 주소에서 받아(openUrl — 저장소에
     ‘이 사이트가 읽어도 됨’(CORS) 설정이 있어야 함 · 없으면 code 'cors').
     쓰지 않은 지 4분 지난 문서는 닫음(메모리) — 지금 보는 묶음 · 올리는 중인 것은 붙잡아 둠(hold).
   ============================================================ */
const Pdf = (() => {
  let fr = null, port = null, boot = null, seq = 0;
  const wait = new Map(), open = new Map(), used = new Map(), held = new Map();
  const err = (code, why) => Object.assign(new Error(why || code), { code });
  function reset() {
    if (fr) fr.remove(); fr = null; port = null; boot = null; open.clear();
    wait.forEach(w => { clearTimeout(w.t); w.rej(err('reset')); }); wait.clear();
  }
  function start() {
    if (boot) return boot;
    boot = new Promise((res, rej) => {
      const f = document.createElement('iframe');
      f.className = 'pdf-fr'; f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.title = 'PDF'; f.referrerPolicy = 'no-referrer';
      const v = typeof VERSION !== 'undefined' ? VERSION : '';
      f.src = 'pdf/frame.html' + (v ? '?v=' + encodeURIComponent(v) : '');
      const to = setTimeout(() => bad(err('boot', 'PDF 그리기 창이 늦어요')), 30000);
      const bad = e => { clearTimeout(to); reset(); rej(e); };
      f.addEventListener('load', () => {
        const ch = new MessageChannel(); port = ch.port1;
        port.onmessage = ev => {
          const m = ev.data || {};
          if (m.op === 'ready') { clearTimeout(to); res(); return; }
          if (m.op === 'boot-fail') { bad(err('boot', m.why)); return; }
          const w = wait.get(m.q); if (!w) return; wait.delete(m.q); clearTimeout(w.t);
          if (m.op === 'err') w.rej(err(m.code || 'err', m.why)); else w.res(m);
        };
        try { f.contentWindow.postMessage({ op: 'hello' }, '*', [ch.port2]); } catch (e) { bad(err('boot', String(e))); }
      }, { once: true });
      fr = f; document.body.appendChild(f);
    });
    boot.catch(() => {});
    return boot;
  }
  // 한 번 묻고 답 받기 — h = { q, off }(그리기를 도중에 그만둘 때 cancel(h))
  function ask(m, tr, ms, h) {
    return start().then(() => new Promise((res, rej) => {
      if (h && h.off) { rej(err('cancel')); return; }
      const q = ++seq; m.q = q; if (h) h.q = q;
      const t = setTimeout(() => { if (!wait.has(q)) return; wait.delete(q); rej(err('slow')); if (m.op === 'render' && port) port.postMessage({ op: 'cancel', id: q }); }, ms || 60000);
      wait.set(q, { res, rej, t });
      try { port.postMessage(m, tr || []); } catch (e) { wait.delete(q); clearTimeout(t); rej(err('post', String(e))); }
    }));
  }
  const touch = key => used.set(key, Date.now());
  // 고른 파일의 바이트로 열기(올릴 때) → 쪽 수
  function openBytes(key, buf) {
    if (open.has(key)) { touch(key); return open.get(key); }
    const p = ask({ op: 'open', key, data: buf }, [buf], 180000).then(r => r.n);
    open.set(key, p); p.catch(() => open.delete(key)); touch(key); return p;
  }
  // 저장소 주소에서 받아 열기 — onProg(받은 바이트, 전체)
  function openUrl(key, url, onProg) {
    if (open.has(key)) { touch(key); return open.get(key); }
    const p = (async () => {
      let res;
      try { res = await fetch(url, { credentials: 'omit' }); }
      catch (e) { throw err(navigator.onLine === false ? 'offline' : (await reachable(url)) ? 'cors' : 'net'); }
      if (!res.ok) throw err(res.status === 403 || res.status === 404 ? 'gone' : 'http', 'http ' + res.status);
      const tot = +(res.headers.get('content-length') || 0);
      let buf = null;
      if (res.body && tot > 0 && !res.headers.get('content-encoding')) {
        const rd = res.body.getReader(), out = new Uint8Array(tot); let got = 0;
        for (;;) {
          const { done, value } = await rd.read(); if (done) break;
          if (got + value.length > tot) { rd.cancel().catch(() => {}); buf = null; break; }   // 길이가 안 맞으면 처음부터 통째로
          out.set(value, got); got += value.length; if (onProg) onProg(got, tot);
        }
        if (got === tot) buf = out.buffer;
      }
      if (!buf) buf = await (await fetch(url, { credentials: 'omit' })).arrayBuffer();
      return (await ask({ op: 'open', key, data: buf }, [buf], 180000)).n;
    })();
    open.set(key, p); p.catch(() => open.delete(key)); touch(key); return p;
  }
  // 저장소에는 닿는데 읽지 못함 = 설정(CORS)이 없음
  async function reachable(url) {
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    try { await fetch(url, { mode: 'no-cors', credentials: 'omit', signal: ac ? ac.signal : undefined }); if (ac) ac.abort(); return true; } catch (e) { return false; }
  }
  // 쪽 그리기 — o = { pw(쪽 폭 · 기기 점) | box([폭, 높이] 안에), reg([x, y, 폭, 높이]), fmt('bm' | 'jpeg'), qual } → { bm | blob, w, h(원래 크기 pt), W, H, reg }
  function render(key, pn, o, h) { touch(key); return ask(Object.assign({ op: 'render', key, pn }, o), null, 60000, h); }
  function cancel(h) { if (!h || h.off) return; h.off = true; if (h.q && port) port.postMessage({ op: 'cancel', id: h.q }); }
  function close(key) { open.delete(key); used.delete(key); if (port) port.postMessage({ op: 'close', key }); }
  // 붙잡기 — who(지금 보는 창 · 올리는 일)마다 열쇠 묶음
  function hold(who, keys) { if (keys && keys.length) held.set(who, new Set(keys)); else held.delete(who); }
  const isOpen = key => open.has(key);
  setInterval(() => {
    if (!port) return; const now = Date.now(), keep = new Set(); held.forEach(s => s.forEach(k => keep.add(k)));
    let any = false; open.forEach((p, k) => { if (!keep.has(k) && now - (used.get(k) || 0) > 240000) { close(k); any = true; } });
    if (any) port.postMessage({ op: 'tidy' });
  }, 60000);
  return { start, openBytes, openUrl, render, cancel, close, hold, isOpen, reset };
})();
