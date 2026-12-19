/* ============================================================
   shots.js · 장면 묶음(v9.0 — 작가 12/18 21:22 ‘만화 · 드라마의 여러 장면을 이미지 슬라이드처럼 배치하고, 각각의 이미지마다 메모 ·
             같은 만화나 이야기를 여러 위젯으로 다루고 싶지 않음 · 큰 만화를 그대로 올리기 · 보관 겸 보는 뷰어 + 메모’ ·
             22:29 ‘하나의 주제가 한 묶음 · 스크랩존에도 그림 여러 장 / 폴더째 / zip’ · 23:34 ‘사이트에서 볼 땐 원본 이미지’)
     위젯 { kind: 'shots', zone, x, y, w, h, z, hidden, name, n(장 수), m(메모한 장 수), cv[{ id, tk }](표지 — 앞의 넉 장) } — 판에는 표지 + 장 수만.
     장 목록 · 메모 = 본문 칸 bodies/{위젯 id} = { pages: [{ id, e(확장자), w, h, b(바이트), nm(파일 이름), k(원본 주소 토큰), tk(작은 그림 토큰),
       t(한 줄) · y(왜 좋았나) · u(내 글에 쓴다면) · s(출처) · st(별표) · at(메모 고친 때) }], at } — 창을 열 때 읽음(판 자료 S에는 넣지 않음 — 수백 장이어도 함이 무거워지지 않게).
     파일 = 파일 저장소 boxes/{함}/shots/{위젯 id}/{장 id}.{확장자}(원본 그대로 — 볼 때도 이것) · {장 id}.t.jpg(작은 그림 — 띠 · 표지 · 한눈에).
     넣는 길: 그림 여러 장 · 폴더째 · zip / cbz(브라우저 안에서 풀어 쪽마다 원본으로 — 남의 script 없이 zip 목차를 직접 읽고 DecompressionStream) · 창에 끌어 놓기. 이름 순(숫자는 숫자로).
     창: 넘겨 보기(큰 그림 + 이 장의 메모 + 아래 띠) · 한눈에(전부 작게) · 메모만(메모한 장만 넘김). ← → · 스페이스 · 휠 · Esc.
     지우기: 장을 빼면 그 파일 둘을 정리 표(gone — f:길)에 · 하루 뒤 저장소에서 지움(되돌리면 표에서 뺌) · 위젯을 완전히 지우면 s:위젯 id → purge(파일 전부 + 본문).
     v9.1(작가 12/19 10:22 ‘PDF: 원본 그대로 보기’): PDF = 원본 한 파일 shots/{위젯 id}/{파일 id}.pdf · 쪽마다 장 하나 { e:'pdf', f(파일 id), pn(쪽), fb(PDF 바이트), k(PDF 토큰) } ·
       그리기는 숨은 창(pdfv.js → pdf/frame.html — 남의 script는 거기서만) · 다시 볼 때는 저장소에서 받아 그림(저장소 설정 CORS 한 번 — 없으면 안내 창) ·
       크게 키우면 보이는 부분만 다시 선명하게 · 판에 PDF를 놓으면 PDF마다 묶음 하나(이름 = 파일 이름). 위젯 sz = 원본 바이트(용량 보기).
     v9.2(작가 12/19 11:43 · 11:44 ‘PDF 읽기에는 화면이 작으니 창 조절 — 더 크게 · 원본급으로 크게’ · 라벨 · 장 차례):
       창 크기(가장자리 · 모서리를 끌어서 · 화면 가득 단추 · 머리 줄 두 번 누르기 — 이 기기 UI.sxWin) · 메모 칸 폭(가운데 선 끌기 UI.sxMw) ·
       창에서도 맞추기 [전체 | 폭](묶음마다 w.fit — 폭이면 아래로 굴려 읽고, 끝에서 더 굴리면 다음 장 · 스페이스는 한 화면씩) ·
       라벨(labels.js — 장 p.lb · 머리 줄 [라벨] 하나로 골라 보기 · 위젯 lbs = 라벨별 장 수) · 한눈에서 끌어 장 차례 바꾸기(Alt+← → 도).
   ============================================================ */
Icons.UI.shots = '<rect x="7.2" y="7.6" width="12.3" height="11.6" rx="2"/><path d="M4.5 15.6V6.9a2.1 2.1 0 0 1 2.1-2.1h9"/><path d="M9.8 16.2l2.6-2.9 1.9 1.9 1.4-1.4 1.7 2"/>';
Icons.UI.pdfp = '<path d="M7.2 3.6h6.9l4.1 4.1v11.8a1 1 0 0 1-1 1H7.2a1 1 0 0 1-1-1V4.6a1 1 0 0 1 1-1z"/><path d="M14 3.8v4.1h4"/><path d="M9 13.2h6M9 16.4h4"/>';
const Shots = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const fmt = n => Number(n || 0).toLocaleString('ko-KR');
  const MAX = 100 * 1024 * 1024;   // 저장소 규칙(한 파일 100MB 미만)과 같게
  const MAXP = 1500;   // 한 묶음의 장 수 — 장 목록 · 메모가 본문 칸 하나(1MB)에 들게
  const EXT = /\.(png|jpe?g|gif|webp|bmp|avif)$/i, ZIPX = /\.(zip|cbz)$/i;
  const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', avif: 'image/avif' };
  const PDFX = /\.pdf$/i, PMAX = 2000 * 1048576;   // v9.1 PDF는 한 파일 통째로 — 저장소 규칙이 100MB까지면 그보다 큰 것은 저장소가 받지 않음(설정 안내 ②)
  const isPdf = f => !!f && (PDFX.test(f._path || f.webkitRelativePath || f.name || '') || f.type === 'application/pdf');
  const natural = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' }).compare;
  const extOf = n => { const m = /\.([a-z0-9]{1,5})$/i.exec(String(n || '')); return m ? m[1].toLowerCase() : ''; };
  const baseOf = n => String(n || '').split('/').pop();
  const dirOf = n => { const a = String(n || '').split('/'); return a.length > 1 ? a[a.length - 2].slice(0, 80) : ''; };   // 바로 위 폴더 이름(출처의 실마리)
  const noted = p => !!(p && (p.t || p.y || p.u));
  const isShots = w => !!w && w.kind === 'shots' && !w.trashed;
  const relOf = (wid, p) => (p.f ? `shots/${wid}/${p.f}.pdf` : `shots/${wid}/${p.id}.${p.e}`), trelOf = (wid, p) => `shots/${wid}/${p.id}.t.jpg`;   // v9.1 PDF의 장들은 그 PDF 파일 하나를 함께 씀
  const keyOf = p => (p.f ? `pdf:${p.nm || ''}|${p.fb || 0}` : `${p.nm || ''}|${p.b || 0}`);   // 같은 것 다시 넣지 않기
  const bytesOf = pages => { let n = 0; const seen = new Set(); pages.forEach(p => { if (!p.f) n += p.b || 0; else if (!seen.has(p.f)) { seen.add(p.f); n += p.fb || 0; } }); return n; };
  const urlOf = (wid, p) => Store.fileUrl(relOf(wid, p), p.k), turlOf = (wid, p) => Store.fileUrl(trelOf(wid, p), p.tk);
  const tokOf = u => { try { return new URL(u).searchParams.get('token') || ''; } catch (e) { return ''; } };
  const sizeText = b => (b >= 1073741824 ? (b / 1073741824).toFixed(b >= 10737418240 ? 0 : 1) + 'GB' : b >= 1048576 ? (b / 1048576).toFixed(b >= 10485760 ? 0 : 1) + 'MB' : Math.max(1, Math.round((b || 0) / 1024)) + 'KB');
  const dayText = t => { if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}`; };

  /* ---------- 본문(장 목록 · 메모) ---------- */
  const cache = new Map(), saveT = new Map();
  const gpos = new Map();
  document.addEventListener('labels-changed', () => { if (!V || !V.body) return; const g = $('.sx-grid', V.root), keep = V.view === 'grid' ? g.scrollTop : null; V.sig = ''; V.rsig = ''; paintAll(); if (keep != null) { g.scrollTop = keep; fadeY(g); } });   // v9.4 라벨 묶음 · 즐겨찾기 창을 닫으면(이름 · 뜻이 바뀌었을 수 있음)   // v9.4 한눈에 자리(묶음마다 · 이 창을 닫았다 열어도 이번에 켠 동안은) { top, w(그때 폭), lf }
  async function load(wid) {
    if (cache.has(wid)) return cache.get(wid);
    let b = null; try { b = await Store.getBody(wid); } catch (e) { b = null; }
    const body = { pages: b && Array.isArray(b.pages) ? b.pages.filter(p => p && p.id && p.e) : [] };
    if (!cache.has(wid)) cache.set(wid, body);
    return cache.get(wid);
  }
  function flush(wid) {
    clearTimeout(saveT.get(wid)); saveT.delete(wid);
    const b = cache.get(wid); if (!b) return Promise.resolve();
    syncDoc(wid); keepFiles(wid, b);
    return Store.putBody(wid, { pages: b.pages, at: Date.now() }).catch(() => { U.toast('묶음을 저장하지 못했어요 — 잠시 뒤 다시 저장해요', 3600); saveSoon(wid, 5000); });
  }
  function saveSoon(wid, ms) { clearTimeout(saveT.get(wid)); saveT.set(wid, setTimeout(() => flush(wid), ms || 700)); }
  // 정리 표(gone)에 올랐는데 아직 이 묶음이 쓰는 파일(되돌린 장 · 같은 PDF의 다른 장) — 표에서 뺌(하루 뒤 지워지지 않게)
  function keepFiles(wid, b) {
    const g = (typeof S !== 'undefined' && S.gone) || {}, ids = Object.keys(g).filter(k => g[k] && g[k].item === wid); if (!ids.length) return;
    const use = new Set(); b.pages.forEach(p => { use.add('f:' + relOf(wid, p)); use.add('f:' + trelOf(wid, p)); });
    ids.forEach(k => { if (use.has(g[k].ref)) Store.write('gone', k, null); });
  }
  // 판의 위젯에는 장 수 · 메모 수 · 표지(앞의 넉 장)만 — 바뀌었을 때만 씀(되돌리기 칸에는 넣지 않음)
  function syncDoc(wid) {
    const w = S.items[wid], b = cache.get(wid); if (!w || !b) return;
    const n = b.pages.length, m = b.pages.filter(noted).length, cv = b.pages.slice(0, 4).map(p => ({ id: p.id, tk: p.tk || '' })), sz = bytesOf(b.pages);
    const lbs = {}; b.pages.forEach(p => (p.lb || []).forEach(id => { lbs[id] = (lbs[id] || 0) + 1; }));   // v9.2 라벨별 장 수(나중에 함 전체에서 골라 모으기)
    if ((w.n || 0) === n && (w.m || 0) === m && (w.sz || 0) === sz && JSON.stringify(w.cv || []) === JSON.stringify(cv) && JSON.stringify(w.lbs || {}) === JSON.stringify(lbs)) return;
    const nw = Object.assign({}, w, { n, m, cv, sz, lbs }); if (!Object.keys(lbs).length) delete nw.lbs;
    Store.write('items', wid, nw);   // v9.1 sz = 원본 바이트(용량 보기)
  }

  /* ---------- 판의 위젯(표지 + 장 수) ---------- */
  const fresh = new Set();   // 막 만든 묶음 — 이야기존의 화 보드 · 원고에서 만들었으면 닫을 때 ‘작업대에 있어요’
  function create(zoneId, pos, o = {}) {
    const z = S.zones[zoneId]; if (!z) return null;
    if (typeof Canvas !== 'undefined' && Canvas.view() === 'all') Canvas.setView(UI.view0 === 'stream' ? 'stream' : 'tab');
    const id = U.uid('w'), p = pos || Canvas.freeSpot(zoneId, 320, 252);
    const t = S.tabs[z.tab], page = t && S.pages[t.page];
    const same = page ? M.tabsOf(page.id).reduce((n, tb) => n + M.zonesOf(tb.id).reduce((k, zz) => k + M.itemsOf(zz.id).filter(isShots).length, 0), 0) : 0;
    tx('장면 묶음을 만들었어요', put => put('items', id, { kind: 'shots', zone: zoneId, x: p.x, y: p.y, w: 320, h: 252, z: M.topZ(zoneId) + 1, hidden: false, name: o.name ? String(o.name).slice(0, 80) : `장면 묶음${same ? ' ' + (same + 1) : ''}`, n: 0, m: 0, cv: [], createdAt: Date.now(), by: Store.uid || null }), { quiet: true });
    cache.set(id, { pages: [] }); fresh.add(id);
    requestAnimationFrame(() => { if (typeof Canvas !== 'undefined') Canvas.select(id, false); if (o.open !== false) open(id); });
    return id;
  }
  function fill(e, w) {
    const b = $('.wbw-b', e); b.innerHTML = '<div class="sx-card"><div class="sx-cov"></div><div class="sx-cm"></div></div>'; b.title = '누르면 펼쳐서 넘겨 봐요';
    b.addEventListener('click', ev => { if (ev.button || (typeof Canvas !== 'undefined' && Canvas.V.drag)) return; open(e.dataset.wb); });
    e.dataset.sxsig = ''; paint(e, w);
  }
  function paint(e, w) {
    const cov = $('.sx-cov', e), cm = $('.sx-cm', e); if (!cov || !w) return;
    const job = jobs.get(w.id), cv = Array.isArray(w.cv) ? w.cv.slice(0, 4) : [];
    const sig = JSON.stringify([w.n || 0, w.m || 0, cv, job ? [job.done, job.total] : 0]); if (e.dataset.sxsig === sig) return; e.dataset.sxsig = sig;
    cov.className = 'sx-cov n' + cv.length; cov.style.setProperty('--n1', String(Math.max(1, cv.length - 1)));
    cov.innerHTML = cv.length ? cv.map((c, i) => `<span style="--i:${i}"><img src="${esc(Store.fileUrl(`shots/${w.id}/${c.id}.t.jpg`, c.tk))}" alt="" loading="lazy" decoding="async" draggable="false"></span>`).join('')
      : `<p class="sx-empty">${ic('shots')}<b>빈 묶음</b><span>눌러서 그림 · PDF · 폴더 · zip을 넣어요</span></p>`;
    cm.textContent = job ? `올리는 중 ${fmt(job.done)} / ${fmt(job.total)}` : w.n ? `${fmt(w.n)}장${w.m ? ` · 메모 ${fmt(w.m)}` : ''}` : '';
  }
  const countText = w => (w && w.n ? `${fmt(w.n)}장` : '');
  const subText = w => (w && w.n ? `${fmt(w.n)}장${w.m ? ` · 메모 ${fmt(w.m)}` : ''}` : '빈 묶음');
  const coverUrl = w => { const c = w && Array.isArray(w.cv) && w.cv[0]; return c ? Store.fileUrl(`shots/${w.id}/${c.id}.t.jpg`, c.tk) : ''; };
  // 화 보드 카드 · 그 밖의 좁은 자리 — 앞의 넉 장을 작게 나란히
  const mini = w => { const cv = w && Array.isArray(w.cv) ? w.cv.slice(0, 4) : []; return `<div class="sx-mini">${cv.length ? cv.map(c => `<span><img src="${esc(Store.fileUrl(`shots/${w.id}/${c.id}.t.jpg`, c.tk))}" alt="" loading="lazy" draggable="false"></span>`).join('') : `<i>빈 묶음 — 두 번 눌러 그림 넣기</i>`}</div>`; };
  function repaint(wid) { const w = S.items[wid]; if (!w) return; $$(`.wbw[data-wb="${CSS.escape(wid)}"]`).forEach(e => { if ($('.sx-cov', e)) paint(e, w); }); }

  /* ---------- zip · cbz 읽기(목차를 직접 읽음 — 남의 script 없음) ---------- */
  const Zip = {
    async read(file) {
      const n = file.size, tl = Math.min(n, 66000), tail = new DataView(await file.slice(n - tl).arrayBuffer());
      let e = -1; for (let i = tl - 22; i >= 0; i--) if (tail.getUint32(i, true) === 0x06054b50) { e = i; break; }
      if (e < 0) throw Object.assign(new Error('zip'), { code: 'zip' });
      let cnt = tail.getUint16(e + 10, true), csz = tail.getUint32(e + 12, true), cof = tail.getUint32(e + 16, true);
      const u64 = (dv, o) => dv.getUint32(o, true) + dv.getUint32(o + 4, true) * 4294967296;
      if (cnt === 0xFFFF || cof === 0xFFFFFFFF || csz === 0xFFFFFFFF) {   // 4GB가 넘는 zip(zip64) — 끝 기록 앞의 ‘어디 있나’ 표를 따라가 큰 수로 다시 읽음
        const lo = e - 20; if (lo < 0 || tail.getUint32(lo, true) !== 0x07064b50) throw Object.assign(new Error('zip64'), { code: 'zip64' });
        const at = u64(tail, lo + 8), r = new DataView(await file.slice(at, at + 56).arrayBuffer()); if (r.getUint32(0, true) !== 0x06064b50) throw Object.assign(new Error('zip64'), { code: 'zip64' });
        cnt = u64(r, 32); csz = u64(r, 40); cof = u64(r, 48);
      }
      if (csz > 64 * 1048576) throw Object.assign(new Error('zip'), { code: 'zip' });
      const cd = new DataView(await file.slice(cof, cof + csz).arrayBuffer()), out = []; let p = 0;
      const u8 = new TextDecoder('utf-8', { fatal: true }); let kr; try { kr = new TextDecoder('euc-kr'); } catch (x) { kr = new TextDecoder(); }
      for (let i = 0; i < cnt && p + 46 <= cd.byteLength; i++) {
        if (cd.getUint32(p, true) !== 0x02014b50) break;
        const flag = cd.getUint16(p + 8, true), method = cd.getUint16(p + 10, true); let cs = cd.getUint32(p + 20, true), us = cd.getUint32(p + 24, true);
        const nl = cd.getUint16(p + 28, true), xl = cd.getUint16(p + 30, true), cl = cd.getUint16(p + 32, true); let lo = cd.getUint32(p + 42, true);
        if (us === 0xFFFFFFFF || cs === 0xFFFFFFFF || lo === 0xFFFFFFFF) { let q = p + 46 + nl; const end = q + xl; while (q + 4 <= end) { const id = cd.getUint16(q, true), sz = cd.getUint16(q + 2, true); if (id === 1) { let o = q + 4; if (us === 0xFFFFFFFF) { us = u64(cd, o); o += 8; } if (cs === 0xFFFFFFFF) { cs = u64(cd, o); o += 8; } if (lo === 0xFFFFFFFF) lo = u64(cd, o); break; } q += 4 + sz; } }
        const nb = new Uint8Array(cd.buffer, cd.byteOffset + p + 46, nl); let name; try { name = u8.decode(nb); } catch (x) { name = kr.decode(nb); }
        p += 46 + nl + xl + cl;
        if (!name || name.endsWith('/')) continue;
        out.push({ name, size: us, csize: cs, method, enc: !!(flag & 1), off: lo });
      }
      return out.map(en => Object.assign(en, {
        async blob(type) {
          const lh = new DataView(await file.slice(en.off, en.off + 30).arrayBuffer()); if (lh.getUint32(0, true) !== 0x04034b50) throw new Error('zip');
          const st = en.off + 30 + lh.getUint16(26, true) + lh.getUint16(28, true), raw = file.slice(st, st + en.csize);
          if (en.method === 0) return raw.slice(0, raw.size, type);
          if (en.method !== 8 || typeof DecompressionStream === 'undefined') throw Object.assign(new Error('method'), { code: 'method' });
          const b = await new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
          return b.slice(0, b.size, type);
        }
      }));
    }
  };

  /* ---------- 넣기(그림 여러 장 · 폴더 · zip) ---------- */
  const jobs = new Map();   // 위젯 id → { total, done, fail, stop }
  // 고른 것들 → [{ name(길 — 차례는 이 이름 순), size, get() → Blob }] · 그림이 아닌 것 · 못 읽는 zip은 skipped에
  async function gather(files) {
    const list = [], skipped = [];
    for (const f of files) {
      const name = f._path || f.webkitRelativePath || f.name || '';
      if (ZIPX.test(name) || /zip/i.test(f.type || '')) {
        try {
          const ens = await Zip.read(f);
          ens.forEach(en => { if (en.enc || !EXT.test(en.name) || /(^|\/)(__MACOSX\/|\.)/.test(en.name)) { if (!/(^|\/)(__MACOSX\/|\.)/.test(en.name) && !en.name.endsWith('/')) skipped.push(baseOf(en.name)); return; } list.push({ name: name + '/' + en.name, dir: dirOf(en.name) || baseOf(name).replace(ZIPX, ''), size: en.size, get: () => en.blob(MIME[extOf(en.name)] || 'image/jpeg') }); });
        } catch (e) { skipped.push(baseOf(name) + (e && e.code === 'zip64' ? '(4GB가 넘는 zip)' : '(읽지 못한 zip)')); }
      } else if (PDFX.test(name) || f.type === 'application/pdf') list.push({ name, dir: dirOf(name), size: f.size, pdf: true, get: async () => f });   // v9.1 쪽마다 장으로(올릴 때 펼침)
      else if (EXT.test(name) && (!f.type || /^image\//.test(f.type))) list.push({ name, dir: dirOf(name), size: f.size, get: async () => f });
      else skipped.push(baseOf(name));
    }
    list.sort((a, b) => natural(a.name, b.name));
    return { list, skipped };
  }
  async function thumbOf(bm) {
    let sw = bm.width, sh = bm.height; if (sh > sw * 2.2) sh = Math.round(sw * 1.42);   // 세로로 긴 그림(웹툰)은 윗부분만
    const s = Math.min(1, 300 / sh, 420 / sw), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(sw * s)); c.height = Math.max(1, Math.round(sh * s));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bm, 0, 0, sw, sh, 0, 0, c.width, c.height);
    return new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error('thumb'))), 'image/jpeg', 0.74));
  }
  async function addFiles(wid, files) {
    const w = S.items[wid]; if (!isShots(w)) return;
    if (Store.mode !== 'db') { U.toast('그림은 공유 저장소에 이어졌을 때만 올릴 수 있어요 — 잠시 뒤 다시 해 주세요', 4500); return; }
    if (jobs.has(wid)) { U.toast('이 묶음에 올리는 중이에요 — 끝난 뒤에 더 넣어요', 3200); return; }
    const job = { total: 0, done: 0, fail: 0, stop: false, skipped: [], over: 0, ctls: new Set(), rs: new Set() }; jobs.set(wid, job); paintUp(wid); repaint(wid);
    let body;
    try {
      const g = await gather([...files].filter(Boolean)); job.skipped = g.skipped; if (g.skipped.length) job.rs.add('그림 · PDF가 아니거나 읽지 못함'); body = await load(wid);
      const have = new Set(body.pages.map(keyOf)); let dup = 0, dupP = 0;   // 같은 그림(이름 · 크기) · 같은 PDF는 다시 넣지 않음 — 끊긴 뒤 같은 폴더를 다시 넣으면 이어서
      g.list = g.list.filter(it => { const k = (it.pdf ? 'pdf:' : '') + baseOf(it.name).slice(0, 120) + '|' + it.size; if (have.has(k)) { dup++; if (it.pdf) dupP++; return false; } have.add(k); return true; });
      const room = Math.max(0, MAXP - body.pages.length); if (g.list.length > room) { job.over = g.list.length - room; g.list.length = room; }
      let left = room - g.list.length;   // PDF가 쪽 수만큼 더 차지할 자리(그림 · PDF 모두 먼저 한 장씩 잡아 둠)
      job.dup = dup; job.total = g.list.length;
      if (!g.list.length) { jobs.delete(wid); paintUp(wid); repaint(wid); U.toast(job.over ? `한 묶음은 ${fmt(MAXP)}장까지예요 — 새 묶음에 넣어 주세요` : dup ? `이미 들어 있는 ${dupP === dup ? 'PDF예요' : dupP ? '그림 · PDF예요' : '그림이에요'}(${fmt(dup)}개) — 다시 넣지 않았어요` : g.skipped.length ? `넣을 그림이 없어요 — ${g.skipped.length}개는 그림 · PDF가 아니거나 읽지 못했어요` : '넣을 그림이 없어요', 4600); return; }
      paintUp(wid); repaint(wid);
      const base = body.pages.length; const slots = new Array(g.list.length).fill(null); let i = 0, lastSave = 0;
      const settle = () => { body.pages = body.pages.slice(0, base).concat(slots.filter(Boolean).flat()); };   // 다 된 장만 · 이름 순 그대로(PDF는 그 자리에 쪽 차례대로)
      const put = (rel, blob, type, onProg, ctl) => Store.putFile(rel, blob, { contentType: type, cacheControl: 'private, max-age=31536000', customMetadata: { item: wid } }, onProg, ctl);
      // PDF 하나 — 원본은 통째로 올리고(그동안) 쪽마다 작은 그림을 그려 올림. 원본이 다 올라가야 장들이 묶음에 들어감
      const onePdf = async (k, it) => {
        const f = await it.get(), pre = f._pdf, fid = pre ? pre.fid : U.uid('f'), nm = baseOf(it.name).slice(0, 120);   // pre = 판에 놓을 때 미리 열어 본 것(addPdfs)
        if (f.size >= PMAX) throw Object.assign(new Error('big'), { code: 'bigpdf' });
        let n;
        try { n = pre && Pdf.isOpen(fid) ? pre.n : await Pdf.openBytes(fid, await f.arrayBuffer()); }
        catch (e) { throw Object.assign(new Error('pdf'), { code: /Password/.test((e && e.code) || '') ? 'pw' : 'pdf' }); }
        Pdf.hold('up:' + fid, [fid]);
        const pages = [], ctl = {}; job.ctls.add(ctl);
        try {
          const can = Math.max(1, Math.min(n, 1 + left)); left -= can - 1; job.over += n - can; job.total += can - 1; paintUp(wid);
          let upErr = null; job.pdfp = 0;
          const up = put(`shots/${wid}/${fid}.pdf`, f, 'application/pdf', r => { job.pdfp = r; paintUp(wid); }, ctl); up.catch(e => { upErr = e; });
          const pend = new Set();
          for (let pn = 1; pn <= can && !job.stop && !upErr; pn++) {
            if (!S.items[wid]) { job.stop = true; job.why = 'gone'; break; }
            const r = await Pdf.render(fid, pn, { box: [420, 300], fmt: 'jpeg' });
            const pg = { id: U.uid('s'), e: 'pdf', f: fid, pn, w: Math.max(1, Math.round(r.w * 4 / 3)), h: Math.max(1, Math.round(r.h * 4 / 3)), fb: f.size, nm }; if (it.dir) pg.d = it.dir;   // 크기 = 100% 화면 크기(pt × 4/3)
            pages.push(pg);
            const t = put(trelOf(wid, pg), r.blob, 'image/jpeg').then(x => { pg.tk = tokOf(x.url); job.done++; }, () => { pg.bad = 1; job.fail++; }).then(() => { pend.delete(t); paintUp(wid); repaint(wid); });
            pend.add(t); if (pend.size >= 3) await Promise.race(pend);
          }
          await Promise.all(pend);
          let a = null; try { a = await up; } catch (e) { upErr = e; }
          if (!a) {
            const sent = pages.filter(pg => pg.tk); sent.forEach(pg => Store.delFile(trelOf(wid, pg)).catch(() => {})); job.done -= sent.length; job.total -= Math.max(0, can - 1);
            const c = (upErr && upErr.code) || 'up'; throw Object.assign(new Error('up'), { code: f.size >= MAX && c !== 'canceled' && c !== 'quota_exceeded' ? 'bigpdf' : c });
          }
          const tok = tokOf(a.url), ok = pages.filter(pg => pg.tk && !pg.bad); ok.forEach(pg => { pg.k = tok; delete pg.bad; }); slots[k] = ok;
        } finally { delete job.pdfp; job.ctls.delete(ctl); Pdf.hold('up:' + fid, null); }
      };
      const one = async k => {
        const it = g.list[k];
        try {
          if (it.pdf) await onePdf(k, it);
          else {
            if (it.size >= MAX) throw Object.assign(new Error('big'), { code: 'big' });
            const blob = await it.get(), ext = extOf(it.name), bm = await createImageBitmap(blob), pw = bm.width, ph = bm.height, tb = await thumbOf(bm); if (bm.close) bm.close();
            const pg = { id: U.uid('s'), e: ext === 'jpeg' ? 'jpg' : ext, w: pw, h: ph, b: blob.size, nm: baseOf(it.name).slice(0, 120) }; if (it.dir) pg.d = it.dir;
            const [a, b] = await Promise.all([put(relOf(wid, pg), blob, MIME[ext] || blob.type || 'image/jpeg'), put(trelOf(wid, pg), tb, 'image/jpeg')]);
            pg.k = tokOf(a.url); pg.tk = tokOf(b.url); slots[k] = pg; job.done++;
          }
        } catch (e) {
          const c = e && e.code; job.fail++;
          const why = c === 'big' ? '100MB 넘는 그림' : c === 'bigpdf' ? '100MB 넘는 PDF' : c === 'pw' ? '암호 걸린 PDF' : c === 'pdf' ? '읽지 못한 PDF' : c === 'canceled' ? '멈춤' : '올리지 못함';
          job.skipped.push(baseOf(it.name) + `(${why})`); job.rs.add(why);
          if (c === 'bigpdf') job.bigpdf = true;
          else if (c === 'unauthorized' || c === 'quota_exceeded' || c === 'local') job.stop = true, job.why = c;
        }
        if (job.done - lastSave >= 8) { lastSave = job.done; settle(); saveSoon(wid, 300); onPages(wid); }
        paintUp(wid); repaint(wid);
      };
      const lane = async () => { while (!job.stop && i < g.list.length) { if (!S.items[wid]) { job.stop = true; job.why = 'gone'; break; } await one(i++); } };   // 올리는 중에 위젯을 지우면 멈춤
      await Promise.all([lane(), lane()]);
      settle();
    } catch (e) { job.fail++; }
    jobs.delete(wid); if (body) { await flush(wid); onPages(wid); } paintUp(wid); repaint(wid);
    if (job.why === 'gone') return;
    const sk = job.skipped.length, why = job.why === 'quota_exceeded' ? ' — 저장소가 가득 찼어요' : job.why === 'unauthorized' ? ' — 저장소가 받아 주지 않았어요' : '';
    const more = [job.dup ? `이미 있는 ${fmt(job.dup)}개는 건너뜀` : '', sk ? `${fmt(sk)}개는 뺌(${[...job.rs].join(' · ')}${job.bigpdf ? ' — 저장소 규칙을 바꾸면 올라가요' : ''})` : '', job.over ? `${fmt(job.over)}장은 자리가 없어 남김(한 묶음 ${fmt(MAXP)}장까지)` : '', job.stop && !job.why ? '멈춤' : ''].filter(Boolean).join(' · ');
    U.toast(job.done ? `${fmt(job.done)}장을 넣었어요${more ? ' · ' + more : ''}${why}` : `넣지 못했어요${why || (more ? ' — ' + more : '')}`, job.bigpdf ? 9000 : 5600, job.bigpdf ? { label: '바꾸는 순서', fn: () => guide(2) } : undefined);
  }
  // PDF 같아 보이는지(머리 %PDF- · 끝 %%EOF 또는 startxref) — 아니면 판에서는 예전처럼 파일 위젯으로
  async function looksPdf(f) {
    try { const a = new Uint8Array(await f.slice(0, 1024).arrayBuffer()), z = new Uint8Array(await f.slice(Math.max(0, f.size - 2048)).arrayBuffer()), s = x => String.fromCharCode.apply(null, x);
      return s(a).includes('%PDF-') && (s(z).includes('%%EOF') || s(z).includes('startxref')); } catch (e) { return false; }
  }
  // 판에 놓은 PDF(v9.1) — PDF마다 묶음 하나(이름 = 파일 이름) · 첫 묶음은 창을 열어 올라가는 것을 보여 줌.
  //   그리기 창에서 먼저 열어 봄 — 못 여는 것(깨진 · 암호 · 2GB 넘음)은 onBad로(판은 예전처럼 파일 위젯) · 원본이 안 올라가 빈 묶음이 되면 그 묶음은 걷음
  async function addPdfs(files, zoneId, pos, onBad) {
    const bad = [], good = [];
    for (const f of files) (f.size < PMAX && Store.mode === 'db' && (await looksPdf(f)) ? good : bad).push(f);
    if (bad.length) { if (onBad) onBad(bad); else U.toast('PDF로 읽지 못했어요', 3600); }
    const made = []; let at = pos || null;
    for (const f of good) {
      const fid = U.uid('f'); let n = 0;
      try { n = await Pdf.openBytes(fid, await f.arrayBuffer()); } catch (e) { if (onBad) onBad([f]); else U.toast(`‘${baseOf(f.name)}’은 PDF로 읽지 못했어요`, 3600); continue; }
      f._pdf = { fid, n };
      const p = at && typeof Canvas !== 'undefined' && Canvas.freeNear ? Canvas.freeNear(zoneId, 320, 252, at, []) : null;
      const id = create(zoneId, p, { name: baseOf(f._path || f.name || '').replace(PDFX, '').slice(0, 80) || 'PDF', open: !made.length }); if (!id) break; if (p) at = { x: p.x + 336, y: p.y };
      await new Promise(r => setTimeout(r, 60)); await addFiles(id, [f]);
      const b = cache.get(id);
      if (b && !b.pages.length && S.items[id]) { if (V && V.wid === id) close(); tx(null, (put, del) => del('items', id), { quiet: true }); Store.delBody(id).catch(() => {}); Pdf.close(fid); }   // 원본이 안 올라감 — 빈 묶음은 남기지 않음(까닭은 올리기 알림에)
      else made.push(id);
    }
    return made;
  }
  const takesPdf = () => Store.mode === 'db' && typeof M !== 'undefined' && M.space() !== 'video';
  // 끌어 놓은 것 — 폴더는 안까지(길을 이름에 실어 차례를 지킴)
  async function walk(en, path, out) {
    if (!en) return;
    if (en.isFile) { const f = await new Promise((res, rej) => en.file(res, rej)).catch(() => null); if (f) { f._path = path + f.name; out.push(f); } return; }
    if (en.isDirectory) { const rd = en.createReader(); for (;;) { const part = await new Promise((res, rej) => rd.readEntries(res, rej)).catch(() => []); if (!part.length) break; for (const c of part) await walk(c, path + en.name + '/', out); } }
  }
  async function fromDrop(dt) {
    const out = [], items = dt && dt.items ? [...dt.items] : [];
    const ents = items.map(it => (it.kind === 'file' && it.webkitGetAsEntry ? it.webkitGetAsEntry() : null));
    if (!ents.some(Boolean)) return dt && dt.files ? [...dt.files] : [];
    for (const en of ents) await walk(en, '', out);
    return out;
  }
  // 판에 끌어 놓은 폴더(작가 12/18 22:29 ‘폴더째’) — 폴더마다 묶음 하나(이름 = 폴더 이름) · 첫 묶음은 창을 열어 올라가는 것을 보여 줌. ents는 놓는 순간에 받아 둔 것(dirsOf)
  const dirsOf = dt => { try { return [...((dt && dt.items) || [])].map(it => (it.kind === 'file' && it.webkitGetAsEntry ? it.webkitGetAsEntry() : null)).filter(en => en && en.isDirectory); } catch (e) { return []; } };
  async function addDirs(ents, zoneId, pos) {
    if (Store.mode !== 'db') { U.toast('폴더는 공유 저장소에 이어졌을 때만 올릴 수 있어요', 4200); return []; }
    const made = []; let at = pos || null;
    for (const en of ents) {
      const out = []; await walk(en, '', out);
      if (!out.some(f => EXT.test(f.name) || ZIPX.test(f.name) || PDFX.test(f.name))) { U.toast(`‘${en.name}’ 폴더에 그림 · PDF가 없어요`, 3600); continue; }
      const p = at && typeof Canvas !== 'undefined' && Canvas.freeNear ? Canvas.freeNear(zoneId, 320, 252, at, []) : null;
      const id = create(zoneId, p, { name: en.name, open: !made.length }); if (!id) break; made.push(id); if (p) at = { x: p.x + 336, y: p.y };
      await new Promise(r => setTimeout(r, 60)); await addFiles(id, out);
    }
    return made;
  }

  /* ---------- 창(넘겨 보기 · 한눈에 · 메모만) ----------
     v9.0.1(작가 12/19 00:43): 그림을 누르면 ‘크게 보기’ — 창 밖으로 화면 가득(팝업) · 아래 크기 막대(맞춤 ~ 8배 · − + · 끌어서 옮기기 · Ctrl+휠) ·
       오른쪽 메모는 그대로 쓰고 · 닫기 단추로만 닫힘(Esc · 메모 누르기로는 안 닫힘) · 안내 글 없앰 ·
       아래 띠 접기 / 펼치기(이 기기) — 접으면 그림 아래에 흐린 미리보기 줄(마우스를 올리면 진하게 — 작가 앱 열차처럼) */
  let V = null;   // 열린 창 { wid, root, i(지금 장), view, body, big(크게 보기), s(그림 배율 — 원본 대비), fm('page' 한 장 · 'width' 폭 · null 손으로) }
  // 크게 보기 배율 — 한 장(그림이 다 보이게) · 폭(판 폭에 맞춤 — 원본의 2배까지) · 막대는 한 장 ~ 넉넉히(폭의 4배 · 한 장의 8배 중 큰 것)
  const sizes = (p, aw, ah) => { const page = Math.min(aw / p.w, ah / p.h, 4), width = Math.max(page, Math.min(aw / p.w, 2)); return { page, width, min: page, max: Math.max(width * 4, page * 8) }; };
  const folded = () => !!(typeof UI !== 'undefined' && UI.sxFold);
  const shown = () => { if (!V || !V.body) return []; let L = V.view === 'memo' ? V.body.pages.filter(noted) : V.body.pages; if (V.lf) L = L.filter(p => (p.lb || []).includes(V.lf)); return L; };   // v9.2 라벨로 골라 보기(V.lf)
  const wfit = () => { const w = V && S.items[V.wid]; return w && w.fit === 'width' ? 'width' : 'page'; };   // 창에서의 맞추기(묶음마다)
  const winUI = () => (typeof UI !== 'undefined' && UI.sxWin) || {};
  const curPage = () => (V && V.body ? V.body.pages[V.i] || null : null);
  function onPages(wid) { if (V && V.wid === wid) { if (V.i >= V.body.pages.length) V.i = Math.max(0, V.body.pages.length - 1); paintAll(); } }
  function paintUp(wid) {
    if (!V || V.wid !== wid) return; const up = $('.sx-up', V.root), job = jobs.get(wid); up.hidden = !job; if (!job) return;
    $('span', up).textContent = job.total ? `올리는 중 ${fmt(job.done + job.fail)} / ${fmt(job.total)}${job.pdfp != null ? ` · PDF 원본 ${Math.round(job.pdfp * 100)}%` : ''}` : '그림을 세는 중…';
    $('i', up).style.setProperty('--p', job.total ? ((job.done + job.fail) / job.total * 100).toFixed(1) + '%' : '0%');
  }
  async function open(wid) {
    const w = S.items[wid]; if (!isShots(w)) return; if (V) { if (V.wid === wid) return; close(); }
    const root = el(`<div class="backdrop sx-bd"><div class="sx" role="dialog" aria-label="장면 묶음" tabindex="-1">
      <header class="sx-top"><button type="button" class="sx-back" hidden title="한눈에로 돌아가기 — 보던 자리 그대로 (Esc)">${ic('back')}<span>한눈에</span></button><span class="sx-ic">${ic('shots')}</span><b class="sx-name" title="두 번 누르면 이름 바꾸기"></b><span class="sx-sub"></span><span class="sx-sp"></span>
        <span class="seg sx-view" role="group" aria-label="보기"><button type="button" data-v="flip" title="한 장씩 크게 넘겨 보기">넘겨 보기</button><button type="button" data-v="grid" title="전부를 작게 한눈에">한눈에</button><button type="button" data-v="memo" title="메모한 장만 넘겨 보기">메모만</button></span>
        <span class="sx-sp"></span><span class="seg sx-wfit" role="group" aria-label="창에서 맞추기"><button type="button" data-f="page" title="전체가 다 보이게">전체</button><button type="button" data-f="width" title="폭에 맞춰 — 아래로 굴려 읽기(끝에서 더 굴리면 다음 장)">폭</button></span><button type="button" class="ibtn sx-ord" title="장 차례 — 이름 · 쪽 순으로 다시 놓기 · 끌어서 옮긴 것은 Ctrl+Z로 되돌려요">${ic('swap')}<span>차례</span></button><button type="button" class="ibtn sx-lbf" title="라벨로 골라 보기">${ic('tag')}<span>라벨</span><em></em></button><span class="sx-no"></span><button type="button" class="ibtn sx-add" title="그림 여러 장 · 폴더째 · zip — 끌어다 놓아도 돼요">${ic('plus')}<span>장면 넣기</span></button><button type="button" class="ibtn sx-max" aria-label="창 크게" title="창을 화면 가득 — 다시 누르면 원래 크기(머리 줄을 두 번 눌러도)">${ic('full')}</button><button type="button" class="ibtn sx-x" aria-label="닫기" title="닫기 (Esc)">${ic('x')}</button></header>
      <div class="sx-up" hidden><span></span><i></i><button type="button" class="ibtn sx-stop">멈춤</button></div>
      <div class="sx-mid"><div class="sx-stage"><button type="button" class="sx-nv prev" aria-label="앞 장" title="앞 장 (←)">${ic('back')}</button><div class="sx-pg"></div><button type="button" class="sx-nv next" aria-label="다음 장" title="다음 장 (→ · 스페이스)">${ic('fwd')}</button>
          <div class="sx-rail" hidden><div class="sx-rt" role="list" aria-label="장 미리보기"></div><button type="button" class="sx-unfold" aria-label="띠 펼치기" title="띠 펼치기">${ic('chevron')}</button></div>
          <div class="sx-pst" hidden role="status"></div>
          <div class="sx-zt" aria-hidden="true"><b></b><span></span></div>
          <button type="button" class="sx-zx" title="크게 보기 닫기 (Esc)">${ic('x')}<span>닫기</span></button>
          <div class="sx-zbar" role="toolbar" aria-label="크기"><button type="button" class="sx-zo" aria-label="작게" title="작게 (−)">${ic('minus')}</button><input type="range" class="sx-zr" min="0" max="1000" step="1" value="0" aria-label="크기 — 왼쪽 끝은 전체가 다 보이게"><button type="button" class="sx-zi" aria-label="크게" title="크게 (+)">${ic('plus')}</button><span class="sx-zp"></span><span class="sx-zsep" aria-hidden="true"></span><span class="sx-zseg" role="group" aria-label="맞추기"><button type="button" data-f="page" title="전체가 다 보이게 (0)">전체</button><button type="button" data-f="width" title="폭에 맞춰 — 아래로 굴려 봄">폭</button></span></div></div>
        <aside class="sx-memo" aria-label="이 장의 메모">
          <div class="sx-mh"><b>이 장의 메모</b><span class="sx-mi"></span><span class="sx-sp"></span><button type="button" class="sx-st" aria-pressed="false" aria-label="별표" title="별표 — 다시 보고 싶은 장">${ic('star')}</button></div>
          <input type="text" class="sx-t" maxlength="120" placeholder="한 줄로 — 무엇이 좋았나" aria-label="한 줄">
          <div class="sx-lbs" aria-label="이 장의 라벨"></div>
          <div class="sx-sec"><h4 class="sx-cap">${ic('lines')}<span>왜 좋았나</span></h4><textarea class="sx-y" rows="3" placeholder="무엇이 마음을 움직였는지, 구체적으로" aria-label="왜 좋았나"></textarea></div>
          <div class="sx-use"><h5>내 글에 쓴다면</h5><textarea class="sx-u" rows="2" placeholder="내 작품의 어느 장면에, 어떻게" aria-label="내 글에 쓴다면"></textarea></div>
          <label class="sx-src"><span>출처</span><input type="text" class="sx-s" maxlength="160" placeholder="작품 · 권 · 쪽 / 화 · 시각"></label>
          <div class="sx-mf"><span class="sx-meta"></span><span class="sx-sp"></span><button type="button" class="ibtn sx-open" title="원본 파일을 새 탭에서 열기">${ic('out')}<span>원본</span></button><button type="button" class="ibtn sx-del" aria-label="이 장 빼기" title="이 장을 묶음에서 빼기">${ic('trash')}</button></div>
        </aside><i class="sx-mdv" title="끌어서 메모 칸 폭 바꾸기"></i></div>
      <div class="sx-grid" hidden></div>
      <footer class="sx-strip"><div class="sx-cnt"></div><div class="sx-ths"></div><button type="button" class="sx-fold" title="띠 접기 — 그림 위에 작은 줄로 떠요">${ic('chevron')}<span>접기</span></button></footer>
      ${['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(d => `<i class="sx-rs" data-d="${d}"></i>`).join('')}
    </div></div>`);
    V = { wid, root, i: 0, view: 'flip', body: null, sig: '', rsig: '', wheelAt: 0, big: false, s: 1, fm: 'width', zs: null, lf: null, edge: 0, edgeAt: 0, arm: false, hold: false, fromGrid: false }; PV.err.clear();
    winApply(root);
    document.body.appendChild(root); wire(root); $('.sx', root).focus({ preventScroll: true });
    paintTop(); V.body = await load(wid); if (!V || V.wid !== wid) return;
    syncDoc(wid); paintAll(); paintUp(wid);
  }
  function close() {
    if (!V) return; commit(); gridSave(); const wid = V.wid; flush(wid); if (typeof Labels !== 'undefined') Labels.close();
    document.removeEventListener('keydown', onKey, true); if (V.ro) V.ro.disconnect(); V.root.remove(); V = null; repaint(wid);
    pdfQuit();
    // 막 만든 묶음 — 이야기존 원고에서 만들었으면 곁에서 보이게(곁을 숨겨 뒀으면 작업대에 있다고 알림). 화 보드는 그 화 칸에 카드로 보임
    if (fresh.delete(wid)) {
      const w = S.items[wid], z = w && S.zones[w.zone], t = z && S.tabs[z.tab];
      if (t && M.space() === 'story' && typeof Story !== 'undefined' && typeof Side !== 'undefined' && Canvas.view() !== 'all' && Story.viewOf(t) === 'ms') {
        if (Side.mode === 'off') U.toast('장면 묶음을 붙였어요 — 곁을 숨겨 둬서 작업대에 있어요', 4200, { label: '작업대에서 보기', fn: () => Story.showOnDesk(wid) }); else Side.show(wid, false);
      }
    }
  }
  function paintTop() {
    if (!V) return; const w = S.items[V.wid] || {}, n = V.body ? V.body.pages.length : (w.n || 0), L = shown(), p = curPage(), k = p ? L.indexOf(p) : -1;
    $('.sx-name', V.root).textContent = w.name || '장면 묶음'; const sz = V.body ? bytesOf(V.body.pages) : (w.sz || 0); $('.sx-sub', V.root).textContent = n ? `${fmt(n)}장${sz ? ' · ' + sizeText(sz) : ''}` : ''; $('.sx-sub', V.root).title = sz ? '원본 그대로 보관한 크기' : '';
    $('.sx-no', V.root).innerHTML = n && V.view !== 'grid' && k >= 0 ? `${fmt(k + 1)} <em>/ ${fmt(L.length)}</em>` : '';
    $$('.sx-view button', V.root).forEach(b => { const on = b.dataset.v === V.view; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    const fit = wfit(); $$('.sx-wfit button', V.root).forEach(b => { const on = b.dataset.f === fit; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    $('.sx-wfit', V.root).hidden = !n || V.view === 'grid'; $('.sx-ord', V.root).hidden = !n || V.view !== 'grid' || n < 2;
    $('.sx-back', V.root).hidden = !(V.fromGrid && n && V.view !== 'grid');   // v9.4 한눈에서 눌러 들어온 장 — 돌아가는 길(작가 12/19 17:39)   // v9.2.1 [차례]는 한눈에 보기에서만
    const lf = V.lf && typeof Labels !== 'undefined' ? Labels.byId(V.lf) : null, lb = $('.sx-lbf', V.root); if (V.lf && !lf) V.lf = null;
    $('em', lb).textContent = lf ? '#' + lf.n : ''; lb.classList.toggle('on', !!lf); lb.hidden = !n; lb.title = lf ? `#${lf.n}의 장만 보는 중 — 눌러서 바꾸기 · 전부 보기` : '라벨로 골라 보기';
    const zt = $('.sx-zt', V.root); $('b', zt).textContent = w.name || '장면 묶음'; $('span', zt).textContent = n && k >= 0 ? `${fmt(k + 1)} / ${fmt(L.length)}` : '';
  }
  function paintAll() {
    if (!V || !V.body) return; const root = V.root, pages = V.body.pages, L = shown();
    if (V.view === 'memo' && L.length && !noted(curPage())) V.i = pages.indexOf(L[0]);
    const grid = V.view === 'grid', fold = folded();
    if (V.big && (grid || !L.length)) setBig(false, true);
    paintTop();
    $('.sx-mid', root).hidden = grid; $('.sx-grid', root).hidden = !grid; $('.sx-strip', root).hidden = grid || !pages.length || fold;
    root.classList.toggle('sx-none', !pages.length); root.classList.toggle('sx-folded', fold && !grid && !!pages.length);
    Pdf.hold('win', [...new Set(pages.filter(p => p.f).map(p => p.f))]);
    if (grid) { paintGrid(); return; }
    paintStage(); paintMemo(); paintStrip(); paintRail();
  }
  function paintStage() {
    const st = $('.sx-stage', V.root), pg = $('.sx-pg', V.root), p = curPage(), L = shown();
    const empty = !V.body.pages.length, none = !empty && V.view === 'memo' && !L.length;
    st.classList.toggle('empty', empty || none);
    if (empty) { pg.dataset.p = ''; pg.innerHTML = `<div class="sx-drop">${ic('shots')}<b>여기에 그림 · PDF · 폴더 · zip을 끌어다 놓아요</b><span><i>한 권을 통째로 넣어도 한 묶음이에요.</i><i>이름 순으로 놓이고, 원본 그대로 보관해요. PDF는 쪽마다 한 장이에요.</i></span><button type="button" class="ibtn primary sx-add2">${ic('plus')}<span>장면 넣기</span></button></div>`; return; }
    if (none) { pg.dataset.p = ''; const lf = V.lf && typeof Labels !== 'undefined' ? Labels.byId(V.lf) : null; pg.innerHTML = lf ? `<div class="sx-drop"><b>#${esc(lf.n)}${V.view === 'memo' ? '에 메모한 장이' : '를 붙인 장이'} 없어요</b><span>머리 줄의 [라벨]에서 ‘전부’를 고르면 모두 보여요</span></div>` : `<div class="sx-drop"><b>아직 메모한 장이 없어요</b><span>‘넘겨 보기’에서 장마다 한 줄을 적으면 여기에 모여요</span></div>`; return; }
    if (!p) return;
    const tall = p.h > p.w * 2.2, changed = pg.dataset.p !== p.id; pg.classList.toggle('fitw', tall || wfit() === 'width'); pg.classList.toggle('tall', tall);
    if (changed) {
      pg.dataset.p = p.id;
      pg.innerHTML = p.f ? `<div class="sx-im sx-pdf" style="background-image:url('${esc(turlOf(V.wid, p))}')"><canvas class="b" aria-hidden="true"></canvas><canvas class="d" aria-hidden="true" hidden></canvas></div>`   // v9.1 PDF — 작은 그림이 먼저 깔리고 그 위에 그린 쪽
        : `<img class="sx-im" alt="" draggable="false" decoding="async" style="background-image:url('${esc(turlOf(V.wid, p))}')" src="${esc(urlOf(V.wid, p))}">`;
      const k = L.indexOf(p); [L[k + 1], L[k - 1]].filter(q => q && !q.f).forEach(q => { const im = new Image(); im.decoding = 'async'; im.src = urlOf(V.wid, q); });   // 앞뒤 장은 미리(PDF는 그린 뒤 pdfAhead)
      const ps = $('.sx-pst', V.root); if (!p.f || ps.dataset.f !== p.f) { ps.hidden = true; ps.dataset.st = ''; ps.dataset.f = p.f || ''; ps.innerHTML = ''; }
    }
    const k = L.indexOf(p); $('.sx-nv.prev', V.root).disabled = k <= 0; $('.sx-nv.next', V.root).disabled = k < 0 || k >= L.length - 1;
    fit();
    if (changed) { pg.scrollTop = 0; pg.scrollLeft = Math.max(0, (pg.scrollWidth - pg.clientWidth) / 2); fadeY(pg); }   // 새 장은 맨 위 · 가로는 가운데부터
  }
  // 그림 크기 — 넘겨 보기: 화면에 맞춤(한 장이 다 보이게) · 긴 그림은 폭에 맞춤(.fitw — 아래로 굴려 봄) / 크게 보기: 맞춤 × z(크기 막대)
  //   원본이 다 오기 전에도 제 자리 · 제 크기로(작은 그림이 먼저 깔림)
  function fit() {
    if (!V || !V.body) return; const pg = $('.sx-pg', V.root), im = $('.sx-im', pg), p = curPage(); if (!im || !p || !p.w || !p.h) return;
    const cs = getComputedStyle(pg), aw = pg.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ah = pg.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom); if (aw < 20 || ah < 20) return;
    const fw = pg.classList.contains('fitw');
    let sc;
    if (V.big) { const z = V.zs = sizes(p, aw, ah); if (V.fm) V.s = z[V.fm]; V.s = Math.max(z.min, Math.min(z.max, V.s)); sc = V.s; }
    else sc = scaleOf(p, aw, ah, fw);
    im.style.width = Math.max(1, Math.round(p.w * sc)) + 'px'; im.style.height = Math.max(1, Math.round(p.h * sc)) + 'px';
    if (V.big) im.removeAttribute('title'); else im.title = '누르면 크게 보기';
    pg.classList.toggle('pan', V.big && (pg.scrollWidth > pg.clientWidth + 1 || pg.scrollHeight > pg.clientHeight + 1));
    fadeY(pg); if (V.big) paintZoom(sc);
    if (p.f) pdfPaint();
  }
  // 넘겨 보기의 그림 배율 — 화면에 맞춤(원본의 2배까지) · 긴 그림은 폭에 맞춤 / 크게 보기는 맞추기(V.fm) · 손으로 정한 배율(V.s)
  function scaleOf(p, aw, ah, fw) {
    if (V.big) { const z = sizes(p, aw, ah); return V.fm ? z[V.fm] : Math.max(z.min, Math.min(z.max, V.s)); }
    if (fw && p.h > p.w * 2.2) return Math.min(aw / p.w, Math.max(1, Math.min(aw, 880) / p.w));   // 긴 그림(웹툰) — 읽기 좋은 폭
    return fw ? Math.max(Math.min(aw / p.w, ah / p.h, 2), Math.min(aw / p.w, 2)) : Math.min(aw / p.w, ah / p.h, 2);   // v9.2 폭 — 판 폭에 맞춤(원본의 2배까지)
  }
  function avail() { const pg = $('.sx-pg', V.root), cs = getComputedStyle(pg); return { aw: pg.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ah: pg.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) }; }

  /* ---------- PDF 장(v9.1) — 숨은 그리기 창(Pdf)이 그린 쪽을 캔버스에 ----------
     밑그림(.b) = 쪽 전체를 화면 크기 × 기기 배율로(PCAP 점까지) · 그보다 키우면 보이는 부분만 다시 그려 위에 얹음(.d — 확대해도 선명).
     처음 여는 PDF는 저장소에서 받음(진행 알림) · 저장소 설정(CORS)이 없으면 안내(작은 그림으로는 그대로 넘겨 보고 메모). */
  const PCAP = 9e6, bms = new Map(), PV = { t: 0, dt: 0, hb: null, hd: null, err: new Map() };
  const dprOf = () => Math.min(3, Math.max(1, window.devicePixelRatio || 1));
  const baseOf2 = (p, cssW) => { const need = Math.round(cssW * dprOf()), cap = Math.floor(Math.sqrt(PCAP * p.w / p.h)); return { need, base: Math.max(16, Math.min(need, cap)) }; };
  const shut = v => { try { if (v && v.bm && v.bm.close) v.bm.close(); } catch (e) { /* */ } };
  function bmPut(k, v) { if (bms.has(k) && bms.get(k) !== v) shut(bms.get(k)); bms.delete(k); bms.set(k, v); while (bms.size > 5) { const [k0, v0] = bms.entries().next().value; bms.delete(k0); shut(v0); } }
  const toBm = async r => { const bm = r.bm || await createImageBitmap(r.blob); return { bm, W: bm.width, H: bm.height }; };
  function drawB(cv, v) { if (cv.width !== v.W || cv.height !== v.H) { cv.width = v.W; cv.height = v.H; } cv.getContext('2d').drawImage(v.bm, 0, 0); cv.dataset.w = String(v.W); cv.classList.add('on'); }
  const pdfBox = () => (V ? $('.sx-pg > .sx-pdf', V.root) : null);
  const open1 = p => Pdf.openUrl(p.f, urlOf(V.wid, p), (got, tot) => pdfSay(p, 'load', got, tot));
  function pdfPaint() {
    if (!V || !V.body) return; const p = curPage(), box = pdfBox(); if (!p || !p.f || !box) return;
    const cssW = parseFloat(box.style.width) || 0; if (cssW < 4) return;
    const { need, base } = baseOf2(p, cssW), cv = $('canvas.b', box), hit = bms.get(p.id + '@' + base);
    if (hit) { if (cv.dataset.w !== String(base)) drawB(cv, hit); }
    else {
      if (!cv.dataset.w) { const any = [...bms.keys()].filter(k => k.startsWith(p.id + '@')).pop(); if (any) drawB(cv, bms.get(any)); }   // 다른 크기로 그려 둔 것을 먼저
      clearTimeout(PV.t); PV.t = setTimeout(() => pdfBase(p, base), cv.dataset.w ? 140 : 0);
    }
    pdfDetail(p, need, base);
  }
  async function pdfBase(p, base) {
    if (!V || curPage() !== p) return;
    if (PV.err.has(p.f)) { pdfSay(p, PV.err.get(p.f)); return; }
    if (!Pdf.isOpen(p.f)) pdfSay(p, 'load', 0, 0);
    try { await open1(p); } catch (e) { const c = (e && e.code) || 'err'; PV.err.set(p.f, /Password/.test(c) ? 'pw' : c); pdfSay(p, PV.err.get(p.f)); return; }
    if (!V || curPage() !== p) return;
    Pdf.cancel(PV.hb); const h = PV.hb = {};
    let r; try { r = await Pdf.render(p.f, p.pn, { pw: base, fmt: 'bm' }, h); } catch (e) { if (!h.off && !/cancel/i.test((e && e.code) || '')) pdfSay(p, 'err'); return; }
    const v = await toBm(r); bmPut(p.id + '@' + base, v); pdfSay(p, '');
    if (!V || curPage() !== p) return;
    const box = pdfBox(), cv = box && $('canvas.b', box); if (!cv) return;
    if (baseOf2(p, parseFloat(box.style.width) || 0).base === base || !cv.dataset.w) drawB(cv, v);
    pdfAhead(p);
  }
  // 앞뒤 PDF 장을 그 크기로 미리
  async function pdfAhead(p) {
    const L = shown(), k = L.indexOf(p), { aw, ah } = avail();
    for (const q of [L[k + 1], L[k - 1]]) {
      if (!V || curPage() !== p) return; if (!q || !q.f || PV.err.has(q.f) || !Pdf.isOpen(q.f)) continue;
      const { base } = baseOf2(q, q.w * scaleOf(q, aw, ah, q.h > q.w * 2.2 || wfit() === 'width')), key = q.id + '@' + base; if (bms.has(key)) continue;
      try { bmPut(key, await toBm(await Pdf.render(q.f, q.pn, { pw: base, fmt: 'bm' }))); } catch (e) { /* 그냥 둠 */ }
    }
  }
  // 크게 키운 PDF — 보이는 부분(+ 둘레)만 제 크기로 다시 그려 얹음. 굴리면 덮지 못한 곳이 생길 때만 다시
  function pdfDetail(p, need, base) {
    const box = pdfBox(), d = box && $('canvas.d', box); if (!d) return; clearTimeout(PV.dt);
    if (need <= base * 1.12) { d.hidden = true; d.dataset.k = ''; return; }
    const cssW = parseFloat(box.style.width), s = need / cssW, k = p.id + '@' + need;
    const br = box.getBoundingClientRect(), vr = $('.sx-pg', V.root).getBoundingClientRect();
    const x0 = Math.max(0, vr.left - br.left), y0 = Math.max(0, vr.top - br.top), x1 = Math.min(br.width, vr.right - br.left), y1 = Math.min(br.height, vr.bottom - br.top);
    if (x1 <= x0 || y1 <= y0) return;
    if (d.dataset.k === k && d.dataset.r) { const c = d.dataset.r.split(',').map(Number); if (c[0] <= x0 + 1 && c[1] <= y0 + 1 && c[0] + c[2] >= x1 - 1 && c[1] + c[3] >= y1 - 1) return; }   // 지금 것이 보이는 곳을 다 덮음
    if (d.dataset.k !== k) { d.hidden = true; d.dataset.k = ''; }
    PV.dt = setTimeout(async () => {
      const mx = (x1 - x0) * 0.3, my = (y1 - y0) * 0.3;
      let rx = Math.max(0, x0 - mx), ry = Math.max(0, y0 - my), rw = Math.min(br.width, x1 + mx) - rx, rh = Math.min(br.height, y1 + my) - ry;
      if (rw * rh * s * s > 30e6) { rx = x0; ry = y0; rw = x1 - x0; rh = y1 - y0; }
      Pdf.cancel(PV.hd); const h = PV.hd = {};
      let r; try { r = await Pdf.render(p.f, p.pn, { pw: need, reg: [Math.floor(rx * s), Math.floor(ry * s), Math.ceil(rw * s), Math.ceil(rh * s)], fmt: 'bm' }, h); } catch (e) { return; }
      const v = await toBm(r), box2 = pdfBox(), d2 = box2 && $('canvas.d', box2);
      if (!V || curPage() !== p || !d2 || Math.abs((parseFloat(box2.style.width) || 0) - cssW) > 0.5) { shut(v); return; }
      d2.width = v.W; d2.height = v.H; d2.getContext('2d').drawImage(v.bm, 0, 0); shut(v);
      const g = r.reg.map(x => x / s); d2.style.left = g[0] + 'px'; d2.style.top = g[1] + 'px'; d2.style.width = g[2] + 'px'; d2.style.height = g[3] + 'px';
      d2.dataset.k = k; d2.dataset.r = g.join(','); d2.hidden = false;
    }, 200);   // 크게 보기로 들어갈 때의 커지는 움직임(.18초)이 끝난 뒤에 재기
  }
  // 알림 — 받는 중(위 가운데 작은 줄) · 막힘(가운데 판 — 무엇을 하면 되는지)
  function pdfSay(p, st, got, tot) {
    if (!V) return; const ps = $('.sx-pst', V.root), cur = curPage(); if (!ps || !cur || cur.f !== p.f) return;
    ps.dataset.f = p.f; if (ps.dataset.st === st && st !== 'load') return; ps.dataset.st = st || '';
    if (!st) { ps.hidden = true; ps.innerHTML = ''; return; }
    ps.hidden = false;
    if (st === 'load') { ps.innerHTML = `<span>${tot ? `PDF 받는 중 · ${sizeText(got)} / ${sizeText(tot)}` : 'PDF 여는 중…'}</span><i style="--p:${tot ? (got / tot * 100).toFixed(1) : 0}%"></i>`; return; }
    const m = st === 'cors' ? ['이 PDF를 여기서 펼치려면 저장소 설정이 한 번 필요해요', '설정 전에도 작은 그림으로 넘겨 보고 메모할 수 있어요.']
      : st === 'pw' ? ['암호가 걸린 PDF예요', '원본을 새 탭에서 열어 보세요.']
      : st === 'offline' ? ['인터넷이 끊겨 PDF를 받지 못했어요', '이어지면 ‘다시 해 보기’를 눌러요.']
      : st === 'gone' ? ['저장소에 이 PDF가 없어요', '묶음에서 이 장들을 빼거나 PDF를 다시 넣어 주세요.']
      : ['PDF를 펼치지 못했어요', '다시 해 보거나 원본을 새 탭에서 열어 보세요.'];
    ps.innerHTML = `<b>${esc(m[0])}</b><span>${esc(m[1])}</span><div class="sx-pact">${st === 'cors' ? `<button type="button" class="ibtn primary sx-pguide">${ic('help')}<span>설정 순서 보기</span></button>` : ''}${st !== 'pw' && st !== 'gone' ? `<button type="button" class="ibtn sx-pretry"><span>다시 해 보기</span></button>` : ''}<button type="button" class="ibtn sx-popen">${ic('out')}<span>원본을 새 탭에서</span></button></div>`;
  }
  function pdfQuit() { clearTimeout(PV.t); clearTimeout(PV.dt); Pdf.cancel(PV.hb); Pdf.cancel(PV.hd); Pdf.hold('win', null); bms.forEach(shut); bms.clear(); }
  // PDF 설정 안내(v9.1 · v9.2 — 언제든 ‘장면 넣기 › PDF 설정 안내…’) — ① 펼치기(CORS · 한 번만) ② 100MB 넘는 PDF(규칙 · 필요할 때만). at 2 = ②부터
  const CORS_LINE = `echo '[{"origin":["https://2vvena-source.github.io"],"method":["GET"],"responseHeader":["Content-Type","Content-Length"],"maxAgeSeconds":3600}]' > cors.json && gcloud storage buckets update gs://vbox-yeongsangham.firebasestorage.app --cors-file=cors.json`;
  const RULES = `rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /boxes/{boxId}/{allPaths=**} {
      allow get: if boxId.size() >= 20;
      allow create, update: if boxId.size() >= 20
        && request.resource.size < 2000 * 1024 * 1024;
      allow delete: if boxId.size() >= 20;
    }
  }
}`;
  function guide(at) {
    const copyBtn = (k, label) => `<button type="button" class="ibtn primary sx-gcopy" data-k="${k}">${ic('clip')}<span>${label}</span></button>`;
    const body = `<div class="sx-gtabs" role="tablist"><button type="button" role="tab" data-g="1"><b>①</b> 새로 고침 뒤 PDF 펼치기<i>한 번만</i></button><button type="button" role="tab" data-g="2"><b>②</b> 100MB 넘는 PDF 올리기<i>필요할 때만</i></button></div>
    <section class="sx-gp" data-g="1"><p class="sx-gnote">이미 해서 PDF가 잘 펼쳐지면 할 일 없어요. 저장소에 ‘영상함 사이트는 PDF를 읽어도 된다’고 적는 일이에요 — 다른 사이트는 여전히 못 읽어요.</p><ol class="sx-gd">
      <li><b>구글 클라우드 콘솔 열기</b><span>새 탭에서 영상함 프로젝트(vbox-yeongsangham)로 열려요.</span><a class="ibtn sx-gopen" href="https://console.cloud.google.com/?cloudshell=true&amp;project=vbox-yeongsangham" target="_blank" rel="noopener noreferrer">${ic('out')}<span>콘솔 열기</span></a></li>
      <li><b>아래쪽 검은 글 창(Cloud Shell) 확인</b><span>안 열렸으면 오른쪽 위의 <kbd>&gt;_</kbd> 단추를 눌러요.</span></li>
      <li><b>이 한 줄을 붙여 넣고 Enter</b><code class="sx-gline">${esc(CORS_LINE)}</code>${copyBtn('cors', '한 줄 복사')}<span>‘Authorize’ 창이 뜨면 그 단추를 눌러요.</span></li>
      <li><b>‘Updating’으로 시작하는 줄이 나오면 끝</b><span>영상함으로 돌아와 PDF 장에서 ‘다시 해 보기’(또는 새로 고침).</span></li></ol></section>
    <section class="sx-gp" data-g="2"><p class="sx-gnote">저장소 규칙이 한 파일 100MB까지만 받아요. 아래대로 하면 2000MB(2GB)까지 받아요 — 그림 · 다른 파일은 그대로예요.</p><ol class="sx-gd">
      <li><b>Firebase 규칙 화면 열기</b><span>새 탭에서 Storage › 규칙(Rules)이 열려요. 다른 화면이 나오면 왼쪽 ‘Storage’ → 위의 ‘규칙’ 탭.</span><a class="ibtn sx-gopen" href="https://console.firebase.google.com/project/vbox-yeongsangham/storage/vbox-yeongsangham.firebasestorage.app/rules" target="_blank" rel="noopener noreferrer">${ic('out')}<span>규칙 열기</span></a></li>
      <li><b>규칙 글을 전부 지우기</b><span>글 칸을 한 번 누르고 <kbd>Ctrl</kbd> + <kbd>A</kbd> → <kbd>Delete</kbd>(맥은 <kbd>⌘</kbd> + <kbd>A</kbd>).</span></li>
      <li><b>새 규칙을 붙여 넣기</b><code class="sx-gline rules">${esc(RULES).replace('2000 * 1024', '<mark>2000</mark> * 1024')}</code>${copyBtn('rules', '규칙 복사')}<span>복사한 뒤 그 칸에 <kbd>Ctrl</kbd> + <kbd>V</kbd>. 달라진 곳은 숫자 하나(100 → 2000)뿐이에요.</span></li>
      <li><b>위쪽 ‘게시’ 누르기</b><span>‘게시됨’이 보이면 끝. 영상함으로 돌아와 그 PDF를 다시 넣어요.</span></li></ol></section>`;
    U.dialog({ title: 'PDF 설정 안내', text: '둘 다 작가님 계정의 콘솔에서 한 번 하는 일이에요. 순서대로 누르고 붙여 넣으면 돼요.', body, ok: '닫기', cancel: false, wide: true, cls: 'sx-guide',
      onMount: d => {
        const show = g => { $$('.sx-gtabs button', d).forEach(b => { const on = b.dataset.g === String(g); b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }); $$('.sx-gp', d).forEach(p => { p.hidden = p.dataset.g !== String(g); }); };
        $('.sx-gtabs', d).addEventListener('click', ev => { const b = ev.target.closest('button[data-g]'); if (b) show(b.dataset.g); });
        d.addEventListener('click', async ev => {
          const b = ev.target.closest('.sx-gcopy'); if (!b) return; const txt = b.dataset.k === 'rules' ? RULES : CORS_LINE;
          try { await navigator.clipboard.writeText(txt); U.toast(b.dataset.k === 'rules' ? '규칙을 복사했어요 — 규칙 칸을 비우고 붙여 넣은 뒤 ‘게시’' : '한 줄을 복사했어요 — Cloud Shell에 붙여 넣고 Enter', 3800); }
          catch (e) { const c = b.previousElementSibling, r = document.createRange(); r.selectNodeContents(c); const g = getSelection(); g.removeAllRanges(); g.addRange(r); U.toast('글을 골라 두었어요 — Ctrl+C로 복사해요', 3600); }
        });
        show(at === 2 ? 2 : 1);
      } });
  }
  const near = (a, b) => Math.abs(a - b) <= Math.max(a, b) * 0.004;
  function paintZoom(sc) {
    const bar = $('.sx-zbar', V.root), r = $('.sx-zr', bar), z = V.zs; if (!z) return;
    const v = z.max > z.min ? Math.round(Math.log(sc / z.min) / Math.log(z.max / z.min) * 1000) : 0;
    if (+r.value !== v) r.value = String(v); r.style.setProperty('--v', (v / 10).toFixed(1) + '%');
    $('.sx-zp', bar).textContent = Math.round(sc * 100) + '%'; $('.sx-zp', bar).title = '원본 크기의 ' + Math.round(sc * 100) + '%';
    $('.sx-zo', bar).disabled = near(sc, z.min) || sc < z.min; $('.sx-zi', bar).disabled = near(sc, z.max) || sc > z.max;
    $$('.sx-zseg button', bar).forEach(b => { const on = near(sc, z[b.dataset.f]); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    $('.sx-zseg', bar).classList.toggle('one', near(z.page, z.width));   // 가로 그림 — 한 장 = 폭
  }
  // 크게 보기 — 화면 가득. 닫기 단추(.sx-zx)로만 닫힘
  function setBig(on, quiet) {
    if (!V) return; on = !!on && V.view !== 'grid' && !!V.body && shown().length > 0; if (V.big === on) return;
    commit(); V.big = on; V.fm = 'width'; V.zs = null;
    V.root.classList.toggle('big', on); $('.sx', V.root).classList.toggle('big', on);
    const pg = $('.sx-pg', V.root); pg.classList.remove('pan');
    if (!quiet) { paintStage(); paintRail(); pg.scrollTop = 0; pg.scrollLeft = Math.max(0, (pg.scrollWidth - pg.clientWidth) / 2); fadeY(pg); }
    const sx = $('.sx', V.root); if (!sx.contains(document.activeElement) || document.activeElement.closest('.sx-zx, .sx-im')) sx.focus({ preventScroll: true });
  }
  // 크기 — 그 점(누른 자리 · 없으면 가운데)이 제자리에 있게. fm = 맞추기('page' · 'width') — 없으면 손으로 정한 배율 ns
  function setS(ns, cx, cy, fm) {
    if (!V || !V.big) return; const z = V.zs;
    const pg = $('.sx-pg', V.root), im = $('.sx-im', pg); if (!im || !z) return;
    const pr = pg.getBoundingClientRect(), ir = im.getBoundingClientRect();
    const px = cx == null ? pr.left + pg.clientWidth / 2 : cx, py = cy == null ? pr.top + pg.clientHeight / 2 : cy;
    const fx = Math.max(0, Math.min(1, (px - ir.left) / ir.width)), fy = Math.max(0, Math.min(1, (py - ir.top) / ir.height));
    if (fm) V.fm = fm; else { ns = Math.max(z.min, Math.min(z.max, ns)); V.fm = near(ns, z.page) ? 'page' : near(ns, z.width) ? 'width' : null; V.s = ns; }
    fit();
    const ir2 = im.getBoundingClientRect();
    if (fm === 'width') { pg.scrollLeft = Math.max(0, (pg.scrollWidth - pg.clientWidth) / 2); pg.scrollTop += (ir2.top + fy * ir2.height) - py; }
    else { pg.scrollLeft += (ir2.left + fx * ir2.width) - px; pg.scrollTop += (ir2.top + fy * ir2.height) - py; }
    fadeY(pg);
  }
  const zoomBy = (k, cx, cy) => { if (V && V.big) setS(V.s * k, cx, cy); };
  const fadeY = e => { if (!e) return; const max = e.scrollHeight - e.clientHeight, a = e.scrollTop; e.classList.toggle('sf-s', max > 2 && a > 2); e.classList.toggle('sf-e', max > 2 && a < max - 2); };
  const grow = t => { t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight, 0) + 'px'; };
  function paintMemo() {
    const m = $('.sx-memo', V.root), p = curPage(), L = shown(); m.classList.toggle('off', !p || (V.view === 'memo' && !L.length)); if (!p) return;
    if (m.dataset.p !== p.id) {
      m.dataset.p = p.id;
      $('.sx-t', m).value = p.t || ''; $('.sx-y', m).value = p.y || ''; $('.sx-u', m).value = p.u || ''; $('.sx-s', m).value = p.s || '';
      $$('textarea', m).forEach(grow); m.scrollTop = 0;
    }
    fadeY(m);
    const lbs = $('.sx-lbs', m), has = typeof Labels !== 'undefined' ? Labels.chips(p.lb, { x: true }) : '';
    lbs.innerHTML = has + `<button type="button" class="sx-lbadd${has ? '' : ' none'}" aria-label="라벨 붙이기" title="라벨 붙이기 — 함 전체에서 같이 써요">${ic('plus')}${has ? '' : '<span>라벨</span>'}</button>`;
    $('.sx-mi', m).textContent = `${fmt(V.body.pages.indexOf(p) + 1)}번째 장`;
    const st = $('.sx-st', m); st.classList.toggle('on', !!p.st); st.setAttribute('aria-pressed', String(!!p.st));
    const meta = $('.sx-meta', m); meta.textContent = [p.at ? `${dayText(p.at)} 적음` : '', p.nm || '', p.f ? `${fmt(p.pn)}쪽` : p.w && p.h ? `${p.w}×${p.h}` : '', p.f ? (p.fb ? 'PDF ' + sizeText(p.fb) : '') : p.b ? sizeText(p.b) : ''].filter(Boolean).join(' · '); meta.title = [p.d, p.nm].filter(Boolean).join(' / ');
    $('.sx-s', m).placeholder = p.f ? `${String(p.nm || 'PDF').replace(PDFX, '')} · ${p.pn}쪽` : p.d ? `${p.d} — 쪽 / 화 · 시각` : '작품 · 권 · 쪽 / 화 · 시각';
    $('.sx-open', m).title = p.f ? '원본 PDF를 새 탭에서 — 이 쪽부터' : '원본 파일을 새 탭에서 열기';
  }
  function paintStrip() {
    const ths = $('.sx-ths', V.root), pages = V.body.pages, L = shown(), p = curPage();
    const sig = V.view + '|' + L.map(x => x.id).join(',');
    if (V.sig !== sig) { V.sig = sig; ths.innerHTML = L.map(x => `<button type="button" class="sx-th" data-p="${esc(x.id)}"><img src="${esc(turlOf(V.wid, x))}" alt="" loading="lazy" decoding="async" draggable="false"><span>${pages.indexOf(x) + 1}</span></button>`).join(''); }
    $$('.sx-th', ths).forEach(b => { const x = pages.find(q => q.id === b.dataset.p), on = !!p && b.dataset.p === p.id; b.classList.toggle('on', on); b.classList.toggle('m', noted(x)); b.classList.toggle('st', !!(x && x.st)); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const on = $('.sx-th.on', ths); if (on) { const l = on.offsetLeft - ths.offsetLeft, r = l + on.offsetWidth; if (l < ths.scrollLeft + 8 || r > ths.scrollLeft + ths.clientWidth - 8) ths.scrollLeft = Math.max(0, l - ths.clientWidth / 2 + on.offsetWidth / 2); }
    $('.sx-cnt', V.root).innerHTML = `<b>메모한 장 ${fmt(pages.filter(noted).length)}</b>모두 ${fmt(pages.length)}장`;
    fadeX(ths);
  }
  // 접은 띠 — 그림 아래 가운데에 작은 그림 줄(지금 장이 가운데) · 흐리게, 마우스를 올리면 진하게
  function paintRail() {
    const rail = $('.sx-rail', V.root), pages = V.body.pages, L = shown(), p = curPage(), on = folded() && V.view !== 'grid' && L.length > 0 && !V.big;
    rail.hidden = !on; if (!on) return;
    const rt = $('.sx-rt', rail), sig = V.view + '|' + L.map(x => x.id).join(',');
    if (V.rsig !== sig) { V.rsig = sig; rt.innerHTML = L.map(x => `<button type="button" class="sx-rth" role="listitem" data-p="${esc(x.id)}" aria-label="${pages.indexOf(x) + 1}번째 장"><img src="${esc(turlOf(V.wid, x))}" alt="" loading="lazy" decoding="async" draggable="false"></button>`).join(''); }
    $$('.sx-rth', rt).forEach(b => { const x = pages.find(q => q.id === b.dataset.p), cur = !!p && b.dataset.p === p.id; b.classList.toggle('on', cur); b.classList.toggle('m', noted(x)); if (cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const cur = $('.sx-rth.on', rt); if (cur) rt.scrollLeft = Math.max(0, cur.offsetLeft - rt.clientWidth / 2 + cur.offsetWidth / 2);
    fadeX(rt);
  }
  function toggleFold() { UI.sxFold = !folded(); if (!UI.sxFold) delete UI.sxFold; if (typeof saveUI === 'function') saveUI(); if (V) { V.sig = ''; V.rsig = ''; paintAll(); } }
  const fadeX = e => { const max = e.scrollWidth - e.clientWidth, a = e.scrollLeft; e.classList.toggle('sf-x', max > 2); e.classList.toggle('sf-s', max > 2 && a > 2); e.classList.toggle('sf-e', max > 2 && a < max - 2); };
  function paintGrid() {
    const g = $('.sx-grid', V.root), pages = V.body.pages, L = V.lf ? pages.filter(x => (x.lb || []).includes(V.lf)) : pages;
    const chip = x => (x.lb && x.lb.length && typeof Labels !== 'undefined' ? `<span class="lb">${Labels.chips(x.lb.slice(0, 2))}${x.lb.length > 2 ? `<i>+${x.lb.length - 2}</i>` : ''}</span>` : '');
    g.classList.toggle('sorting', !V.lf);   // 골라 보는 중에는 차례 바꾸기를 쉼(전부일 때만)
    const cp = V.fromGrid || V.seen ? curPage() : null;   // v9.4 보던 장 — 넘겨 보기에서 돌아오면 테두리
    g.innerHTML = L.length ? L.map(x => `<button type="button" class="sx-gc${noted(x) ? ' m' : ''}${x.st ? ' st' : ''}${x === cp ? ' cur' : ''}" data-p="${esc(x.id)}" title="${V.lf ? '누르면 넘겨 보기' : '누르면 넘겨 보기 · 끌어서 차례 바꾸기(Alt+← →)'}"><span class="im"><img src="${esc(turlOf(V.wid, x))}" alt="" loading="lazy" decoding="async" draggable="false"></span><span class="no">${pages.indexOf(x) + 1}</span>${x.t ? `<span class="t">${esc(x.t)}</span>` : ''}${chip(x)}</button>`).join('')
      : pages.length ? `<div class="sx-drop"><b>이 라벨을 붙인 장이 없어요</b><span>머리 줄의 [라벨]에서 ‘전부’를 고르면 모두 보여요</span></div>`
      : `<div class="sx-drop">${ic('shots')}<b>빈 묶음이에요</b><button type="button" class="ibtn primary sx-add2">${ic('plus')}<span>장면 넣기</span></button></div>`;
    fadeY(g);
  }
  // 메모 — 적는 대로 저장(잠깐 뒤 · 장을 넘길 때 · 닫을 때)
  let commitT = 0;
  function commit() {
    clearTimeout(commitT); commitT = 0; if (!V || !V.body) return; const m = $('.sx-memo', V.root), p = V.body.pages.find(x => x.id === m.dataset.p); if (!p) return;
    const nv = { t: $('.sx-t', m).value.trim(), y: $('.sx-y', m).value.replace(/\s+$/, ''), u: $('.sx-u', m).value.replace(/\s+$/, ''), s: $('.sx-s', m).value.trim() };
    if ((p.t || '') === nv.t && (p.y || '') === nv.y && (p.u || '') === nv.u && (p.s || '') === nv.s) return;
    ['t', 'y', 'u', 's'].forEach(k => { if (nv[k]) p[k] = nv[k]; else delete p[k]; }); p.at = Date.now();
    saveSoon(V.wid); if (V.view !== 'grid') { paintStrip(); paintRail(); paintMemo(); }
  }
  // v9.2 창 크기 — 이 기기 UI.sxWin { w, h, max } · 메모 칸 폭 UI.sxMw
  function winApply(root) {
    const u = winUI(), sx = $('.sx', root), mw = typeof UI !== 'undefined' && UI.sxMw;
    root.classList.toggle('max', !!u.max); sx.classList.toggle('max', !!u.max);
    ['w', 'h'].forEach(k => { if (u[k]) root.style.setProperty('--sx' + k, u[k] + 'px'); else root.style.removeProperty('--sx' + k); });
    if (mw) root.style.setProperty('--sxmw', mw + 'px'); else root.style.removeProperty('--sxmw');
    const b = $('.sx-max', root); if (b) { b.classList.toggle('on', !!u.max); b.setAttribute('aria-pressed', String(!!u.max)); b.title = u.max ? '창을 원래 크기로 (머리 줄을 두 번 눌러도)' : '창을 화면 가득 (머리 줄을 두 번 눌러도)'; }
  }
  function winSet(o) { if (typeof UI === 'undefined') return; const u = Object.assign({}, winUI(), o); if (!u.max) delete u.max; UI.sxWin = u; if (typeof saveUI === 'function') saveUI(); if (V) winApply(V.root); }
  // 라벨 붙이기 · 떼기(지금 장) — 고르는 창은 열린 채로 여럿
  function lbToggle(id, on) {
    const p = curPage(); if (!p || !V) return; const has = p.lb || [];
    if (on && !has.includes(id)) { p.lb = has.concat(id); Labels.bump(id, 1); }
    else if (!on && has.includes(id)) { p.lb = has.filter(x => x !== id); if (!p.lb.length) delete p.lb; Labels.bump(id, -1); }
    else return;
    p.at = Date.now(); saveSoon(V.wid); paintMemo(); if (V.lf) { V.sig = ''; V.rsig = ''; paintStrip(); paintRail(); paintTop(); }
  }
  async function lfMenu(b) {
    const pages = V.body.pages, cnt = {}; pages.forEach(p => (p.lb || []).forEach(id => { cnt[id] = (cnt[id] || 0) + 1; }));
    const L = Labels.all().filter(l => cnt[l.id]).sort((a, z) => cnt[z.id] - cnt[a.id]), r = b.getBoundingClientRect();
    const items = [{ header: '라벨로 골라 보기' }, { id: '*', label: '전부', hint: `${fmt(pages.length)}장`, on: !V.lf }]
      .concat(L.length ? L.map(l => ({ id: l.id, label: '#' + l.n, hint: `${fmt(cnt[l.id])}장`, on: V.lf === l.id })) : [{ id: '-', label: '아직 이 묶음에 붙은 라벨이 없어요', dim: true }], ['sep', { id: '@', label: '라벨 묶음…', icon: 'layers', hint: '고치기 · 즐겨찾기' }]);
    const pick = await U.menu(items, Math.max(8, r.right - 240), r.bottom + 4); if (!pick || !V || pick === '-') return;
    if (pick === '@') { Labels.packs(); return; }   // v9.4 닫으면 'labels-changed'로 다시 그림
    commit(); V.lf = pick === '*' ? null : pick; V.sig = ''; V.rsig = '';
    const Lp = shown(); if (Lp.length && !Lp.includes(curPage())) V.i = V.body.pages.indexOf(Lp[0]);
    paintAll();
  }
  // 장 차례 바꾸기(한눈에서 끌기 · Alt+← →) — 되돌리기는 알림에서
  // v9.2.1 장 차례 — 바꿀 때마다 앱의 되돌리기 칸(Ctrl+Z · Ctrl+Shift+Z)에 장 id 차례로 남김(작가 12/19 14:32 ‘되돌릴 것이 없다고 뜸 — 순서가 망가졌다’: 전에는 알림 단추만 되돌렸음)
  async function setOrder(wid, ids) {
    const b = await load(wid); if (!b) return; const at = new Map(ids.map((id, i) => [id, i])), open = V && V.wid === wid, cur = open ? curPage() : null;
    b.pages.sort((x, y) => (at.has(x.id) ? at.get(x.id) : 1e9) - (at.has(y.id) ? at.get(y.id) : 1e9));   // 그 사이 새로 넣은 장은 끝에 그대로
    saveSoon(wid); if (open && V.body === b) { V.i = Math.max(0, b.pages.indexOf(cur)); V.sig = ''; V.rsig = ''; paintAll(); } else setTimeout(() => repaint(wid), 800);
  }
  function ordered(wid, label, before, after, say) {
    const ent = { label, fn: () => setOrder(wid, before), redo: () => setOrder(wid, after) };
    if (typeof Undo !== 'undefined') { Undo.stack.push(ent); if (Undo.stack.length > Undo.max) Undo.stack.shift(); Undo.redo.length = 0; }
    U.toast(say, 5000, { label: '되돌리기', fn: () => {   // 맨 위가 이 일이면 앱의 되돌리기(다시 하기도 이어짐) · 아니면 이 일만
      const st = typeof Undo !== 'undefined' ? Undo.stack : [], i = st.lastIndexOf(ent);
      if (i >= 0 && i === st.length - 1 && typeof undo === 'function') { undo(); return; }
      if (i >= 0) st.splice(i, 1); setOrder(wid, before).then(() => U.toast(`되돌렸어요 — ${label}`, 3200));
    } });
  }
  function moveTo(pid, tid, after) {
    const b = V.body, pages = b.pages, from = pages.findIndex(x => x.id === pid); if (from < 0 || pid === tid) return false;
    const before = pages.map(x => x.id), cur = curPage(), [p] = pages.splice(from, 1); let to = pages.findIndex(x => x.id === tid); if (to < 0) { pages.splice(from, 0, p); return false; } if (after) to++;
    pages.splice(to, 0, p); const now = pages.map(x => x.id); if (now.every((id, i) => id === before[i])) return false;
    V.i = Math.max(0, pages.indexOf(cur)); V.sig = ''; V.rsig = ''; saveSoon(V.wid); paintAll();
    ordered(V.wid, '장 차례 바꾸기', before, now, `${before.indexOf(p.id) + 1}번째 장을 ${now.indexOf(p.id) + 1}번째로 옮겼어요`);
    return true;
  }
  // 이름 · 쪽 순으로 다시 놓기 — 넣을 때의 차례(그림은 폴더 · 파일 이름, PDF는 그 안의 쪽 순)
  function byName() {
    if (!V || !V.body) return; const wid = V.wid, pages = V.body.pages, key = p => `${p.d ? p.d + '/' : ''}${p.nm || ''}`;
    const before = pages.map(x => x.id), after = pages.slice().sort((x, y) => natural(key(x), key(y)) || (x.pn || 0) - (y.pn || 0)).map(x => x.id);
    if (after.every((id, i) => id === before[i])) { U.toast('이미 이름 · 쪽 순이에요'); return; }
    setOrder(wid, after); ordered(wid, '이름 · 쪽 순으로', before, after, '이름 · 쪽 순으로 다시 놓았어요');
  }
  async function ordMenu(b) {
    const r = b.getBoundingClientRect(), pick = await U.menu([{ header: '장 차례 — 한눈에서 끌어 옮기기 · Alt + ← →' }, { id: 'name', label: '이름 · 쪽 순으로 다시 놓기', icon: 'swap', hint: '그림은 파일 이름 · PDF는 쪽' }], Math.max(8, r.right - 300), r.bottom + 4);
    if (pick === 'name' && V) byName();
  }
  // 굴려 읽기 — 지금 장이 넘치면 한 화면씩(끝이면 false → 넘김)
  function scrollPage(dir) {
    const pg = $('.sx-pg', V.root); if (pg.scrollHeight <= pg.clientHeight + 2) return false;
    if (dir > 0 ? pg.scrollTop + pg.clientHeight >= pg.scrollHeight - 2 : pg.scrollTop <= 1) return false;
    pg.scrollBy({ top: dir * Math.round(pg.clientHeight * 0.88), behavior: 'smooth' }); return true;
  }
  function go(i) { if (!V || !V.body) return; const n = V.body.pages.length; if (!n) return; commit(); V.i = Math.max(0, Math.min(n - 1, i)); paintTop(); paintStage(); paintMemo(); paintStrip(); paintRail(); }
  function step(d, toEnd) { const L = shown(), p = curPage(), k = L.indexOf(p), q = L[k + d]; if (!q) return; go(V.body.pages.indexOf(q)); if (toEnd) { const pg = $('.sx-pg', V.root); pg.scrollTop = pg.scrollHeight; fadeY(pg); } }   // toEnd = 앞 장의 끝부터(거꾸로 굴려 읽을 때)
  function setView(v) { if (!V || V.view === v) return; commit(); if (V.view === 'grid') gridSave(); else V.seen = true; const back = V.fromGrid; V.view = v; V.sig = ''; V.rsig = ''; if (v === 'grid') V.fromGrid = false; paintAll(); if (v === 'grid') gridRestore(back); }
  // v9.4 한눈에 자리 — 나갈 때 적고(장을 눌러 들어갈 때 · 다른 보기 · 창 닫기), 돌아오면 그 자리 · 보던 장이 화면 밖이면 그 장이 보이게
  function gridSave() { if (!V) return; const g = $('.sx-grid', V.root); if (!g || g.hidden) return; gpos.set(V.wid, { top: g.scrollTop, w: g.clientWidth, lf: V.lf || null }); }
  // back = 한눈에서 카드를 눌러 들어갔다 돌아옴 → 넘겨 보다 멀리 갔으면 지금 장이 보이는 데까지만 · 그 밖(보기 단추 · 다시 연 창)은 적어 둔 자리 그대로
  function gridRestore(back) {
    if (!V || V.view !== 'grid') return; const g = $('.sx-grid', V.root), o = gpos.get(V.wid), p = curPage();
    const same = !!o && o.lf === (V.lf || null) && Math.abs(o.w - g.clientWidth) < 2; if (same) g.scrollTop = o.top;
    const c = p && $(`.sx-gc[data-p="${CSS.escape(p.id)}"]`, g);
    if (c) { const a = c.getBoundingClientRect(), b = g.getBoundingClientRect(), out = a.top < b.top || a.bottom > b.bottom; if (out && (back || !same)) c.scrollIntoView({ block: back ? 'nearest' : 'center' }); if (back) c.focus({ preventScroll: true }); }
    fadeY(g);
  }
  function backToGrid() { if (!V || V.view === 'grid') return false; setView('grid'); return true; }
  async function addMenu(x, y) {
    const wid = V && V.wid; if (!wid) return;
    const r = await U.menu([{ header: '장면 넣기 — 원본 그대로 · 이름 순' }, { id: 'img', label: '그림 고르기…', icon: 'image', hint: '여러 장' }, { id: 'pdf', label: 'PDF…', icon: 'pdfp', hint: '쪽마다 한 장 · 원본 그대로' }, { id: 'dir', label: '폴더째…', icon: 'layers', hint: '안의 그림 · PDF 전부' }, { id: 'zip', label: 'zip · cbz…', icon: 'upload', hint: '풀어서 쪽마다' }, 'sep', { id: 'guide', label: 'PDF 설정 안내…', icon: 'help', hint: '다른 기기 · 100MB 넘는 PDF' }], x, y);
    if (!r || !V || V.wid !== wid) return;
    if (r === 'guide') { guide(1); return; }
    const inp = el('<input type="file" class="sx-file" hidden multiple>');
    if (r === 'img') inp.accept = 'image/png,image/jpeg,image/gif,image/webp,image/bmp,image/avif'; else if (r === 'pdf') inp.accept = '.pdf,application/pdf'; else if (r === 'zip') inp.accept = '.zip,.cbz,application/zip'; else inp.webkitdirectory = true;
    inp.addEventListener('change', () => { const fs = [...inp.files]; inp.remove(); if (fs.length) addFiles(wid, fs); });
    V.root.appendChild(inp); inp.click();
  }
  function delPage() {
    const p = curPage(); if (!p || !V) return; const wid = V.wid, body = V.body, at = body.pages.indexOf(p), keys = [`${wid}~${p.id}`, `${wid}~${p.id}t`];
    const shared = !!p.f && body.pages.some(x => x !== p && x.f === p.f);   // v9.1 같은 PDF의 다른 장이 남아 있으면 PDF 파일은 그대로
    commit(); body.pages.splice(at, 1); if (V.i >= body.pages.length) V.i = Math.max(0, body.pages.length - 1);
    if (!shared) Store.write('gone', keys[0], { id: keys[0], ref: 'f:' + relOf(wid, p), item: wid, at: Date.now() }); Store.write('gone', keys[1], { id: keys[1], ref: 'f:' + trelOf(wid, p), item: wid, at: Date.now() });
    V.sig = ''; V.rsig = ''; $('.sx-pg', V.root).dataset.p = ''; $('.sx-memo', V.root).dataset.p = ''; paintAll(); flush(wid);
    U.toast(`${at + 1}번째 장을 뺐어요`, 6000, { label: '되돌리기', fn: () => { const b = cache.get(wid); if (!b || b.pages.some(x => x.id === p.id)) return; b.pages.splice(Math.min(at, b.pages.length), 0, p); keys.forEach(k => Store.write('gone', k, null)); flush(wid); if (V && V.wid === wid) { V.i = b.pages.indexOf(p); V.sig = ''; V.rsig = ''; paintAll(); } else repaint(wid); } });
  }
  async function rename() {
    const w = V && S.items[V.wid]; if (!w) return; const v = await U.prompt('묶음 이름', '이름', w.name || '');
    if (v == null) return; const name = String(v).trim().slice(0, 80) || '장면 묶음'; if (name === w.name) return;
    tx('묶음 이름을 바꿨어요', put => put('items', w.id, Object.assign({}, S.items[w.id], { name }))); paintTop();
  }
  function onKey(ev) {
    if (!V || document.querySelector('body > .menu') || $$('.backdrop').some(b => b !== V.root) || (typeof Labels !== 'undefined' && Labels.open)) return;
    const t = ev.target, typing = t && t.matches && t.matches('input:not([type=range]), textarea');
    if (V.view === 'grid' && ev.altKey && !V.lf && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) {
      ev.preventDefault();   // v9.2.1 브라우저의 Alt+← (뒤로 가기)로 새지 않게
      const c = (document.activeElement && document.activeElement.closest && document.activeElement.closest('.sx-gc')) || $(`.sx-gc[data-p="${CSS.escape((curPage() || {}).id || '')}"]`, V.root); if (!c) return;
      const P = V.body.pages, k = P.findIndex(x => x.id === c.dataset.p), d = ev.key === 'ArrowRight' ? 1 : -1, nb = P[k + d];
      if (nb && moveTo(c.dataset.p, nb.id, d > 0)) { const f = $(`.sx-gc[data-p="${CSS.escape(c.dataset.p)}"]`, V.root); if (f) f.focus({ preventScroll: false }); }
      return;
    }
    if (ev.key === 'Escape') { if (ev.isComposing || ev.keyCode === 229) return; ev.preventDefault(); ev.stopPropagation(); if (typing) { t.blur(); $('.sx', V.root).focus({ preventScroll: true }); } else if (V.big) setBig(false); else if (V.fromGrid && V.view !== 'grid') backToGrid(); else close(); return; }   // 한 겹씩 — 칸에서 나오기 → 크게 보기 닫기(작가 12/19 10:22) → 창 닫기 · 바깥을 눌러서는 크게 보기가 안 닫힘
    if (typing || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (V.view === 'grid') return;
    if (V.big && (ev.key === '+' || ev.key === '=')) { ev.preventDefault(); zoomBy(1.25); return; }
    if (V.big && (ev.key === '-' || ev.key === '_')) { ev.preventDefault(); zoomBy(1 / 1.25); return; }
    if (V.big && ev.key === '0') { ev.preventDefault(); setS(0, null, null, 'page'); return; }
    if (t && t.matches && t.matches('input[type=range]') && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' || ev.key === 'Home' || ev.key === 'End')) return;   // 크기 막대를 키로 움직이는 중
    if (ev.key === ' ' || ev.key === 'PageDown' || ev.key === 'PageUp') { ev.preventDefault(); const back = ev.key === 'PageUp' || (ev.key === ' ' && ev.shiftKey); if (!scrollPage(back ? -1 : 1)) step(back ? -1 : 1, back); return; }   // v9.2 한 화면씩 읽고, 끝이면 다음 장
    if (ev.key === 'ArrowRight') { ev.preventDefault(); step(1); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); step(-1); }
    else if (ev.key === 'Home') { ev.preventDefault(); const L = shown(); if (L[0]) go(V.body.pages.indexOf(L[0])); }
    else if (ev.key === 'End') { ev.preventDefault(); const L = shown(); if (L.length) go(V.body.pages.indexOf(L[L.length - 1])); }
  }
  function wire(root) {
    document.addEventListener('keydown', onKey, true);
    root.addEventListener('pointerdown', ev => { if (ev.target === root && !(V && V.big)) { ev.preventDefault(); close(); } });
    root.addEventListener('click', ev => {
      const t = ev.target; if (!V) return;
      if (t.closest('.sx-x')) { close(); return; }
      if (t.closest('.sx-back')) { backToGrid(); return; }
      if (t.closest('.sx-max')) { winSet({ max: !winUI().max }); return; }
      { const fb = t.closest('.sx-wfit button'); if (fb) { const w = S.items[V.wid]; if (w && (fb.dataset.f === 'width') !== (w.fit === 'width')) { const nw = Object.assign({}, w); if (fb.dataset.f === 'width') nw.fit = 'width'; else delete nw.fit; Store.write('items', w.id, nw); } paintTop(); paintStage(); $('.sx-pg', V.root).scrollTop = 0; return; } }
      if (t.closest('.sx-lbf')) { if (typeof Labels !== 'undefined') lfMenu(t.closest('.sx-lbf')); return; }
      if (t.closest('.sx-ord')) { ordMenu(t.closest('.sx-ord')); return; }
      { const x = t.closest('.sx-lbs .lbx'); if (x) { lbToggle(x.closest('.lbc').dataset.l, false); return; } }
      { const a = t.closest('.sx-lbadd') || t.closest('.sx-lbs .lbc'); if (a && typeof Labels !== 'undefined') { Labels.pick(a, () => (curPage() || {}).lb || [], lbToggle, null, () => V && $('.sx-lbadd', V.root)); return; } }
      if (t.closest('.sx-zx')) { setBig(false); return; }
      if (t.closest('.sx-zo')) { zoomBy(1 / 1.25); return; } if (t.closest('.sx-zi')) { zoomBy(1.25); return; }
      { const zf = t.closest('.sx-zseg button'); if (zf) { setS(0, null, null, zf.dataset.f); return; } }
      if (t.closest('.sx-fold, .sx-unfold')) { toggleFold(); return; }
      const ad = t.closest('.sx-add, .sx-add2'); if (ad) { const r = ad.getBoundingClientRect(); addMenu(Math.max(8, r.right - 236), r.bottom + 4); return; }
      if (t.closest('.sx-stop')) { const j = jobs.get(V.wid); if (j) { j.stop = true; (j.ctls || []).forEach(c => c.cancel && c.cancel()); } return; }
      if (t.closest('.sx-pguide')) { guide(1); return; }
      if (t.closest('.sx-pretry')) { const p = curPage(); if (p && p.f) { PV.err.delete(p.f); $('.sx-pst', V.root).dataset.st = ''; pdfPaint(); } return; }
      if (t.closest('.sx-popen')) { const p = curPage(); if (p) window.open(urlOf(V.wid, p) + (p.f ? '#page=' + p.pn : ''), '_blank', 'noopener'); return; }
      const vb = t.closest('.sx-view button'); if (vb) { setView(vb.dataset.v); return; }
      if (t.closest('.sx-nv.prev')) { step(-1); return; } if (t.closest('.sx-nv.next')) { step(1); return; }
      if (V.gdrag) return;   // 한눈에서 끌어 옮긴 바로 뒤
      const th = t.closest('.sx-th, .sx-gc, .sx-rth'); if (th) { const i = V.body.pages.findIndex(x => x.id === th.dataset.p); if (i >= 0) { if (V.view === 'grid') { gridSave(); V.view = 'flip'; V.fromGrid = true; V.sig = ''; V.rsig = ''; V.i = i; paintAll(); } else go(i); } return; }
      if (t.closest('.sx-st')) { const p = curPage(); if (p) { if (p.st) delete p.st; else p.st = 1; saveSoon(V.wid); paintMemo(); paintStrip(); } return; }
      if (t.closest('.sx-open')) { const p = curPage(); if (p) window.open(urlOf(V.wid, p) + (p.f ? '#page=' + p.pn : ''), '_blank', 'noopener'); return; }
      if (t.closest('.sx-del')) { delPage(); return; }
      if (t.closest('.sx-im') && !V.big) setBig(true);
    });
    root.addEventListener('mouseup', ev => { if (ev.button === 3 && V && V.fromGrid && V.view !== 'grid') { ev.preventDefault(); backToGrid(); } });   // v9.4 마우스 옆 ‘뒤로’ 단추 = 한눈에로(브라우저 뒤로 가기로 새지 않게)
    root.addEventListener('dblclick', ev => { if (ev.target.closest('.sx-name')) rename(); else if (ev.target.closest('.sx-top') && !ev.target.closest('button, .seg, input')) winSet({ max: !winUI().max }); });   // 머리 줄 두 번 = 창 크게 / 원래대로
    root.addEventListener('input', ev => {
      const t = ev.target;
      if (t.matches && t.matches('.sx-zr')) { const z = V && V.zs; if (z) setS(z.min * Math.pow(z.max / z.min, (+t.value || 0) / 1000)); return; }
      if (!t.closest('.sx-memo')) return; if (t.tagName === 'TEXTAREA') grow(t); clearTimeout(commitT); commitT = setTimeout(commit, 800);
    });
    root.addEventListener('focusout', ev => { if (ev.target.closest && ev.target.closest('.sx-memo')) commit(); });
    root.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('.sx-t, .sx-s')) { ev.preventDefault(); const nx = ev.target.classList.contains('sx-t') ? $('.sx-y', root) : null; if (nx) nx.focus(); else ev.target.blur(); } });
    const pgEl = $('.sx-pg', root);
    $('.sx-stage', root).addEventListener('wheel', ev => {
      if (!V || V.view === 'grid' || ev.target.closest('.sx-rail, .sx-zbar')) return;   // 미리보기 줄은 제가 굴림
      if (V.big && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); zoomBy(Math.pow(1.0018, -ev.deltaY), ev.clientX, ev.clientY); return; }   // 크게 보기 — Ctrl+휠(노트북 두 손가락 벌리기) = 크기
      if (pgEl.scrollHeight > pgEl.clientHeight + 2 || (V.big && pgEl.scrollWidth > pgEl.clientWidth + 2)) {   // 긴 그림 · 키운 그림 · 폭 맞춤은 그림을 굴림
        const down = ev.deltaY > 0, now = Date.now(), gap = now - V.edgeAt, atEnd = pgEl.scrollTop + pgEl.clientHeight >= pgEl.scrollHeight - 2, atTop = pgEl.scrollTop <= 1; V.edgeAt = now;
        if (V.hold) { if (gap < 260) { ev.preventDefault(); return; } V.hold = false; }   // 넘긴 손짓의 남은 힘은 새 장을 굴리지 않음
        if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX) && ((down && atEnd) || (!down && atTop))) {   // v9.2 끝에서 — 멈췄다가 다시 굴리면 다음 장(위 끝이면 앞 장의 끝)
          ev.preventDefault();
          if (!V.arm) { if (gap < 260) return; V.arm = true; V.edge = 0; }   // 굴러 와 닿은 힘(관성)으로는 넘기지 않음
          if (gap > 900) V.edge = 0; V.edge += Math.min(240, Math.abs(ev.deltaY));
          if (V.edge >= 200) { V.edge = 0; V.arm = false; V.hold = true; V.wheelAt = now; step(down ? 1 : -1, !down); }
        } else { V.arm = false; V.edge = 0; }
        return;
      }
      ev.preventDefault(); const now = Date.now(); if (now - V.wheelAt < 220 || Math.abs(ev.deltaY) < 8) return; V.wheelAt = now; step(ev.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    // 접은 줄 — 많으면 마우스로 끌어서 옆으로(작가 12/19 10:22 ‘일정 갯수 이상 넘어가면 마우스로 슬라이드’) · 끌지 않고 누르면 그 장
    { const rt = $('.sx-rt', root); let slid = false;
      rt.addEventListener('pointerdown', ev => {
        if (ev.button !== 0 || ev.pointerType === 'touch' || rt.scrollWidth <= rt.clientWidth + 1) return;
        const x0 = ev.clientX, l0 = rt.scrollLeft; let on = false; slid = false;
        const mv = e => { const dx = e.clientX - x0; if (!on && Math.abs(dx) > 4) { on = true; slid = true; rt.classList.add('panning'); try { rt.setPointerCapture(ev.pointerId); } catch (x) { /* */ } } if (on) { rt.scrollLeft = l0 - dx; fadeX(rt); } };
        const up = () => { rt.classList.remove('panning'); rt.removeEventListener('pointermove', mv); rt.removeEventListener('pointerup', up); rt.removeEventListener('pointercancel', up); setTimeout(() => { slid = false; }, 0); };
        rt.addEventListener('pointermove', mv); rt.addEventListener('pointerup', up); rt.addEventListener('pointercancel', up);
      });
      rt.addEventListener('click', ev => { if (slid) { ev.preventDefault(); ev.stopPropagation(); slid = false; } }, true); }
    $('.sx-rail', root).addEventListener('wheel', ev => { const rt = $('.sx-rt', root); ev.preventDefault(); rt.scrollLeft += (Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY); }, { passive: false });
    // 크게 보기 — 그림을 끌어서 옮기기(손가락은 그대로 밀어서)
    pgEl.addEventListener('pointerdown', ev => {
      if (!V || !V.big || ev.button !== 0 || ev.pointerType === 'touch') return;
      if (pgEl.scrollWidth <= pgEl.clientWidth + 1 && pgEl.scrollHeight <= pgEl.clientHeight + 1) return;
      ev.preventDefault(); const x0 = ev.clientX, y0 = ev.clientY, l0 = pgEl.scrollLeft, t0 = pgEl.scrollTop;
      try { pgEl.setPointerCapture(ev.pointerId); } catch (e) { /* */ } pgEl.classList.add('panning');
      const mv = e => { pgEl.scrollLeft = l0 - (e.clientX - x0); pgEl.scrollTop = t0 - (e.clientY - y0); };
      const up = () => { pgEl.classList.remove('panning'); pgEl.removeEventListener('pointermove', mv); pgEl.removeEventListener('pointerup', up); pgEl.removeEventListener('pointercancel', up); };
      pgEl.addEventListener('pointermove', mv); pgEl.addEventListener('pointerup', up); pgEl.addEventListener('pointercancel', up);
    });
    // v9.2 창 크기 — 가장자리 · 모서리를 끌어서(창은 가운데에 있어 양쪽으로 함께 늘어남) · 이 기기에 기억
    $$('.sx-rs', root).forEach(h => h.addEventListener('pointerdown', ev => {
      if (ev.button !== 0 || !V || V.big || winUI().max) return; ev.preventDefault(); ev.stopPropagation();
      const d = h.dataset.d, r = $('.sx', root).getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY, mxW = innerWidth - 24, mxH = innerHeight - 24;
      const kx = d.includes('e') ? 2 : d.includes('w') ? -2 : 0, ky = d.includes('s') ? 2 : d.includes('n') ? -2 : 0; let w = Math.round(r.width), hh = Math.round(r.height);
      try { h.setPointerCapture(ev.pointerId); } catch (e) { /* */ } root.classList.add('sizing');
      const mv = e => { if (kx) { w = Math.round(Math.max(Math.min(720, mxW), Math.min(mxW, r.width + kx * (e.clientX - x0)))); root.style.setProperty('--sxw', w + 'px'); } if (ky) { hh = Math.round(Math.max(Math.min(480, mxH), Math.min(mxH, r.height + ky * (e.clientY - y0)))); root.style.setProperty('--sxh', hh + 'px'); } };
      const up = () => { root.classList.remove('sizing'); h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); const o = {}; if (kx) o.w = w; if (ky) o.h = hh; winSet(o); };
      h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
    }));
    // 메모 칸 폭 — 가운데 선을 끌어서(280 ~ 창의 절반)
    $('.sx-mdv', root).addEventListener('pointerdown', ev => {
      if (ev.button !== 0 || !V) return; ev.preventDefault(); const dv = ev.currentTarget, mid = $('.sx-mid', root).getBoundingClientRect(), x0 = ev.clientX, m0 = $('.sx-memo', root).getBoundingClientRect().width; let mw = Math.round(m0);
      try { dv.setPointerCapture(ev.pointerId); } catch (e) { /* */ } root.classList.add('sizing');
      const mv = e => { mw = Math.round(Math.max(280, Math.min(Math.max(300, mid.width * 0.5), m0 - (e.clientX - x0)))); root.style.setProperty('--sxmw', mw + 'px'); };
      const up = () => { root.classList.remove('sizing'); dv.removeEventListener('pointermove', mv); dv.removeEventListener('pointerup', up); dv.removeEventListener('pointercancel', up); if (typeof UI !== 'undefined') { UI.sxMw = mw; if (typeof saveUI === 'function') saveUI(); } };
      dv.addEventListener('pointermove', mv); dv.addEventListener('pointerup', up); dv.addEventListener('pointercancel', up);
    });
    // 한눈에 — 끌어서 장 차례 바꾸기(전부를 볼 때만 · 손가락은 굴리기 그대로)
    { const g = $('.sx-grid', root); let gd = null;
      g.addEventListener('pointerdown', ev => { const c = ev.target.closest('.sx-gc'); if (!c || ev.button !== 0 || ev.pointerType === 'touch' || !V || V.lf) return; gd = { c, x0: ev.clientX, y0: ev.clientY, pid: ev.pointerId, on: false }; });
      g.addEventListener('pointermove', ev => {
        if (!gd) return;
        if (!gd.on) {
          if (Math.hypot(ev.clientX - gd.x0, ev.clientY - gd.y0) < 6) return;
          gd.on = true; try { g.setPointerCapture(gd.pid); } catch (e) { /* */ } gd.c.classList.add('drag'); g.classList.add('dragging');
          gd.ghost = el(`<div class="sx-ghost">${$('.im', gd.c).outerHTML}</div>`); document.body.appendChild(gd.ghost); gd.ins = el('<i class="sx-ins" aria-hidden="true"></i>'); g.appendChild(gd.ins);
        }
        gd.ghost.style.transform = `translate(${ev.clientX - 34}px, ${ev.clientY - 48}px)`;
        const cs = $$('.sx-gc', g).filter(x => x !== gd.c).map(x => ({ x, r: x.getBoundingClientRect() })), row = cs.filter(o => ev.clientY >= o.r.top - 10 && ev.clientY <= o.r.bottom + 10);
        let best = null, bd = 1e9; (row.length ? row : cs).forEach(({ x, r }) => { const cx = r.left + r.width / 2, cy = r.top + r.height / 2, dd = row.length ? Math.abs(ev.clientX - cx) : Math.hypot(ev.clientX - cx, (ev.clientY - cy) * 1.6); if (dd < bd) { bd = dd; best = { x, r, after: ev.clientX > cx }; } });   // v9.2.1 손이 있는 줄 먼저
        gd.to = best; const gr = g.getBoundingClientRect();
        if (best) { gd.ins.style.left = ((best.after ? best.r.right + 7 : best.r.left - 9) - gr.left + g.scrollLeft) + 'px'; gd.ins.style.top = (best.r.top - gr.top + g.scrollTop) + 'px'; gd.ins.style.height = Math.round(best.r.height * 0.78) + 'px'; }
        if (ev.clientY < gr.top + 44) g.scrollTop -= 16; else if (ev.clientY > gr.bottom - 44) g.scrollTop += 16;
      });
      const end = ev => {
        const d = gd; gd = null; if (!d || !d.on) return;
        d.c.classList.remove('drag'); g.classList.remove('dragging'); d.ghost.remove(); d.ins.remove(); V.gdrag = true; setTimeout(() => { if (V) V.gdrag = false; }, 0);
        if (ev.type !== 'pointercancel' && d.to) moveTo(d.c.dataset.p, d.to.x.dataset.p, d.to.after);
      };
      g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end); }
    $('.sx-ths', root).addEventListener('scroll', ev => fadeX(ev.currentTarget), { passive: true });
    $('.sx-rt', root).addEventListener('scroll', ev => fadeX(ev.currentTarget), { passive: true });
    [pgEl, $('.sx-memo', root), $('.sx-grid', root)].forEach(e => e.addEventListener('scroll', () => fadeY(e), { passive: true }));
    pgEl.addEventListener('scroll', () => { const p = V && curPage(); if (p && p.f) pdfPaint(); }, { passive: true });   // 키운 PDF를 굴리면 보이는 곳을 선명하게
    if (typeof ResizeObserver !== 'undefined') { V.ro = new ResizeObserver(() => { if (V && V.body && V.view !== 'grid') { fit(); fadeX($('.sx-ths', root)); paintRail(); } }); V.ro.observe($('.sx-stage', root)); }
    let dragN = 0;
    root.addEventListener('dragenter', ev => { if (ev.dataTransfer && [...ev.dataTransfer.types].includes('Files')) { dragN++; root.classList.add('sx-over'); } });
    root.addEventListener('dragleave', () => { dragN = Math.max(0, dragN - 1); if (!dragN) root.classList.remove('sx-over'); });
    root.addEventListener('dragover', ev => { if (ev.dataTransfer && [...ev.dataTransfer.types].includes('Files')) { ev.preventDefault(); ev.dataTransfer.dropEffect = 'copy'; } });
    root.addEventListener('drop', async ev => { if (!ev.dataTransfer || ![...ev.dataTransfer.types].includes('Files')) return; ev.preventDefault(); ev.stopPropagation(); dragN = 0; root.classList.remove('sx-over'); const wid = V && V.wid, fs = await fromDrop(ev.dataTransfer); if (wid && fs.length) addFiles(wid, fs); });
  }

  /* ---------- 치우기 — 위젯을 완전히 지운 뒤(정리 표 s:위젯 id · scrap.js sweep) ---------- */
  async function purge(wid) {
    let b = null; try { b = await Store.getBody(wid); } catch (e) { b = null; }
    const pages = b && Array.isArray(b.pages) ? b.pages : [];
    const rels = new Set(); pages.forEach(p => { if (p && p.id) { rels.add(relOf(wid, p)); rels.add(trelOf(wid, p)); } });   // v9.1 PDF 파일은 여러 장이 함께 써도 한 번
    for (const r of rels) { try { await Store.delFile(r); } catch (e) { /* 없으면 넘어감 */ } }
    cache.delete(wid); await Store.delBody(wid);
  }
  window.addEventListener('pagehide', () => { if (V) { commit(); flush(V.wid); } });
  window.addEventListener('beforeunload', ev => { if (jobs.size) { ev.preventDefault(); ev.returnValue = ''; } });   // 올리는 중에 닫으려 하면 브라우저가 한 번 물음

  return { create, fill, paint, open, close, addFiles, addDirs, addPdfs, dirsOf, purge, countText, subText, coverUrl, mini, isShots, isPdf, takesPdf, guide, Zip, get uploading() { return jobs.size; }, get view() { return V; }, load };
})();
