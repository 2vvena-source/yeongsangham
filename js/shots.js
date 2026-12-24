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
     v9.6(작가 12/18 정한 것 — 설계서 1절 · 견본 5 · 7 · 12/20 ‘이어서 · 검수는 한 번에’):
       핀 메모(견본 7 — 네모 대신 아이콘 핀) 장 p.pins [{ id, x, y(그림 안 0~1), t(한 줄) }] · 메모 칸 [＋ 꽂기] 뒤 그림을 짚거나 그림 우클릭 · 끌어서 옮김 · 줄을 누르면 반짝 ·
       이어진 장면(견본 5) 본문 runs [{ id, ps[장 id — 장 차례대로 봄], t · y · u · lb }] — 띠 · 한눈에서 Shift · Ctrl+누르기(한눈에 [고르기]) → ‘이어진 장면으로’ ·
         띠 위 한 줄 · 넘길 때 ‘이어진 장면 4 / 8’ · 메모 칸 [이 장 | 이어진 장면] · 쪽마다의 메모는 그대로 ·
       사건 강도(설렘 온도 대신 — 켜고 끄기 · 기본 끔) 위젯 ev:1 · 장 p.ev 1~5(잔잔 · 술렁 · 고조 · 격렬 · 절정 — 숫자 키) · 띠 아래 굽이 ·
       대사 옮겨 적기 장 p.dl(한 줄에 한 말풍선) · 이어진 장면은 흐름의 대사를 모아 봄 ·
       골라 모으기(일부 쪽만 — 라벨로 골라 보기와 이어짐) 새 묶음 · 다른 묶음 · 문서 · 글로 복사 — 파일은 새로 올리지 않고 함께 씀(장 p.o = 파일 임자 묶음 · 위젯 from[임자들]) ·
         지울 때는 다른 묶음이 아직 쓰는지 보고서야 정리 표에(usedElsewhere).
     v9.7(작가 12/23 검수 — v9.6 1 · 2 · 4 · 사건 강도 이름):
       핀 문서 — 핀마다 한 줄(t) 그대로 + 길게(d { blocks, chars } — 작가 편집기 · 서식 줄 · 메모 칸이 [핀 문서]로 바뀜 V.mv = 'pin' · V.pd) ·
       대사 옮겨 적기는 뺌(‘뭘 위한 기능인지 기억이 안 남 · 지저분함’ — 적어 둔 p.dl은 읽을 때 ‘왜 좋았나’ 끝으로 옮김) ·
       이어진 장면의 메모 칸 = 쪽마다의 메모(한 줄 · 왜 좋았나)가 한 줄에 꿰여 이어짐(.sx-rch — 여기서 고치면 그 쪽의 메모) + ‘이어서 보니’(흐름 전체 한마디) · 흐름의 대사는 뺌 ·
       고른 장 쟁반(.sx-tray — 글자 메뉴 대신: 왼쪽 = 고른 장, 오른쪽 = 결과 그림 넷[한 흐름 · 새 묶음 · 문서 · 다른 묶음] + 어디에 생기는지 한 줄 · 다른 묶음이 여럿이면 표지로 고름) ·
       사건 강도 이름 = 1단계~5단계.
   ============================================================ */
Icons.UI.shots = '<rect x="7.2" y="7.6" width="12.3" height="11.6" rx="2"/><path d="M4.5 15.6V6.9a2.1 2.1 0 0 1 2.1-2.1h9"/><path d="M9.8 16.2l2.6-2.9 1.9 1.9 1.4-1.4 1.7 2"/>';
Icons.UI.pdfp = '<path d="M7.2 3.6h6.9l4.1 4.1v11.8a1 1 0 0 1-1 1H7.2a1 1 0 0 1-1-1V4.6a1 1 0 0 1 1-1z"/><path d="M14 3.8v4.1h4"/><path d="M9 13.2h6M9 16.4h4"/>';
Icons.UI.qpin = '<path d="M12 20.6c-3.9-5-6.4-8-6.4-11.2a6.4 6.4 0 0 1 12.8 0c0 3.2-2.5 6.2-6.4 11.2z"/><circle cx="12" cy="9.4" r="2.1"/>';   // v9.6 핀 메모(견본 7 — 물방울 핀)
Icons.UI.runs = '<path d="M3.5 5h17"/><rect x="3.5" y="8.5" width="4.6" height="10" rx="1"/><rect x="9.7" y="8.5" width="4.6" height="10" rx="1"/><rect x="15.9" y="8.5" width="4.6" height="10" rx="1"/>';   // v9.6 이어진 장면(띠 위 한 줄 + 쪽 셋)
Icons.UI.meter = '<path d="M5 19.5v-3.2M9.7 19.5v-6.4M14.3 19.5V9.9M19 19.5V5.5"/>';
Icons.UI.weigh = '<circle cx="5.5" cy="12" r="2.5" fill="currentColor"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><circle cx="18.5" cy="12" r="2.5"/>';   // v9.7.1 중요도(점 — 막대인 사건 강도와 다른 그림)   // v9.6 사건 강도(막대 넷)
Icons.UI.gather = '<path d="M4 6.5h6.5M4 11h4.5M4 15.5h6.5"/><rect x="13" y="5" width="7" height="9.5" rx="1.2"/><path d="M11 18.5h9M17.2 16l2.8 2.5-2.8 2.5"/>';   // v9.6 골라 모으기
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
  const noted = p => !!(p && (p.t || p.y || p.u || (Array.isArray(p.pins) && p.pins.some(q => q && (q.t || q.d)))));   // v9.6 핀 한 줄 · v9.7 핀 문서도 메모
  const isShots = w => !!w && w.kind === 'shots' && !w.trashed;
  const ownerOf = (wid, p) => p.o || wid;   // v9.6 골라 모은 장은 파일 임자 묶음의 파일을 함께 씀
  const relOf = (wid, p) => (p.f ? `shots/${ownerOf(wid, p)}/${p.f}.pdf` : `shots/${ownerOf(wid, p)}/${p.id}.${p.e}`), trelOf = (wid, p) => `shots/${ownerOf(wid, p)}/${p.id}.t.jpg`;   // v9.1 PDF의 장들은 그 PDF 파일 하나를 함께 씀
  const keyOf = p => (p.f ? `pdf:${p.nm || ''}|${p.fb || 0}` : `${p.nm || ''}|${p.b || 0}`);   // 같은 것 다시 넣지 않기
  const bytesOf = pages => { let n = 0; const seen = new Set(); pages.forEach(p => { if (p.o) return; if (!p.f) n += p.b || 0; else if (!seen.has(p.f)) { seen.add(p.f); n += p.fb || 0; } }); return n; };   // v9.6 골라 모은 장(p.o)은 임자 묶음에서 셈 — 두 번 세지 않음
  const urlOf = (wid, p) => Store.fileUrl(relOf(wid, p), p.k), turlOf = (wid, p) => Store.fileUrl(trelOf(wid, p), p.tk);
  const tokOf = u => { try { return new URL(u).searchParams.get('token') || ''; } catch (e) { return ''; } };
  const sizeText = b => (b >= 1073741824 ? (b / 1073741824).toFixed(b >= 10737418240 ? 0 : 1) + 'GB' : b >= 1048576 ? (b / 1048576).toFixed(b >= 10485760 ? 0 : 1) + 'MB' : Math.max(1, Math.round((b || 0) / 1024)) + 'KB');
  const dayText = t => { if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}`; };
  const EVN = ['1단계', '2단계', '3단계', '4단계', '5단계'];   // v9.6 사건 강도 1~5(설렘 온도 대신 — 작가 12/18) · v9.7 이름은 숫자로(작가 12/23 ‘그냥 1단계, 2단계’)
  const PINSVG = '<svg viewBox="0 0 26 30" aria-hidden="true"><path d="M13 28.6C7.6 21.7 4.2 17.6 4.2 12.9a8.8 8.8 0 0 1 17.6 0c0 4.7-3.4 8.8-8.8 15.7z"/></svg>';   // 견본 7 물방울 핀 — 끝이 짚은 자리
  const lines = s => String(s || '').split('\n').map(x => x.replace(/\s+$/, '')).filter(x => x.trim());

  /* ---------- 본문(장 목록 · 메모) ---------- */
  const cache = new Map(), saveT = new Map();
  const gpos = new Map();
  document.addEventListener('labels-changed', () => { if (!V || !V.body) return; const g = $('.sx-grid', V.root), keep = V.view === 'grid' ? g.scrollTop : null; V.sig = ''; V.rsig = ''; paintAll(); if (keep != null) { g.scrollTop = keep; fadeY(g); } });   // v9.4 라벨 묶음 · 즐겨찾기 창을 닫으면(이름 · 뜻이 바뀌었을 수 있음)   // v9.4 한눈에 자리(묶음마다 · 이 창을 닫았다 열어도 이번에 켠 동안은) { top, w(그때 폭), lf }
  async function load(wid) {
    if (cache.has(wid)) return cache.get(wid);
    let b = null; try { b = await Store.getBody(wid); } catch (e) { b = null; }
    const body = { pages: b && Array.isArray(b.pages) ? b.pages.filter(p => p && p.id && p.e) : [], runs: b && Array.isArray(b.runs) ? b.runs.filter(r => r && r.id && Array.isArray(r.ps)) : [] };   // v9.6 이어진 장면
    let moved = false; body.pages.forEach(p => { if (p.dl) { p.y = p.y ? `${p.y}\n${p.dl}` : p.dl; delete p.dl; moved = true; } });   // v9.7 대사 옮겨 적기를 뺌 — 적어 둔 것은 잃지 않게 ‘왜 좋았나’ 끝으로
    if (!cache.has(wid)) { cache.set(wid, body); if (moved && Store.canWrite !== false) saveSoon(wid, 1500); }
    return cache.get(wid);
  }
  function flush(wid) {
    clearTimeout(saveT.get(wid)); saveT.delete(wid);
    const b = cache.get(wid); if (!b) return Promise.resolve();
    syncDoc(wid); keepFiles(wid, b);
    const v = { pages: b.pages, at: Date.now() }; if (b.runs && b.runs.length) v.runs = b.runs;
    // v9.7 핀 문서로 글이 길어질 수 있음 — 묶음 하나의 글 칸은 저장소 문서 한 장(1MB)이라, 넘치기 전에 알리고 넘치면 까닭을 말함(말없이 못 쓰는 일이 없게)
    { let n = 0; try { n = new TextEncoder().encode(JSON.stringify(v)).length; } catch (e) { n = 0; } const now = Date.now();
      if (n > BODY_MAX) { if (now - (fullAt.get(wid) || 0) > 60000) { fullAt.set(wid, now); U.toast('이 묶음에 적은 글이 너무 많아 더는 저장되지 않아요 — 긴 핀 문서를 문서 위젯으로 옮기거나 묶음을 나눠 주세요', 10000); } return Promise.resolve(false); }
      fullAt.delete(wid);
      if (n > BODY_WARN && !warned.has(wid)) { warned.add(wid); U.toast(`이 묶음의 글 칸이 ${Math.round(n / BODY_MAX * 100)}% 찼어요 — 아주 긴 글은 문서 위젯에 써 주세요`, 7000); } }
    return Store.putBody(wid, v).catch(() => { U.toast('묶음을 저장하지 못했어요 — 잠시 뒤 다시 저장해요', 3600); saveSoon(wid, 5000); });
  }
  const BODY_MAX = 950000, BODY_WARN = 700000, fullAt = new Map(), warned = new Set();   // 묶음 본문 크기(바이트) — 저장소 문서 한 장 1MB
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
    const n = b.pages.length, m = b.pages.filter(noted).length, cv = b.pages.slice(0, 4).map(p => Object.assign({ id: p.id, tk: p.tk || '' }, p.o ? { o: p.o } : {})), sz = bytesOf(b.pages);   // v9.6 표지 장이 골라 모은 장이면 임자(o)
    const lbs = {}; b.pages.forEach(p => (p.lb || []).forEach(id => { lbs[id] = (lbs[id] || 0) + 1; })); (b.runs || []).forEach(r => (r.lb || []).forEach(id => { lbs[id] = (lbs[id] || 0) + 1; }));   // v9.2 라벨별 장 수(나중에 함 전체에서 골라 모으기) · v9.6 이어진 장면의 라벨도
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
    tx(o.label || '장면 묶음을 만들었어요', put => put('items', id, Object.assign({ kind: 'shots', zone: zoneId, x: p.x, y: p.y, w: 320, h: 252, z: M.topZ(zoneId) + 1, hidden: false, name: o.name ? String(o.name).slice(0, 80) : `장면 묶음${same ? ' ' + (same + 1) : ''}`, n: 0, m: 0, cv: [], createdAt: Date.now(), by: Store.uid || null }, o.from && o.from.length ? { from: o.from } : {})), { quiet: true });   // v9.6 from = 파일을 함께 쓰는 임자 묶음들(골라 모으기)
    cache.set(id, { pages: o.pages || [], runs: o.runs || [] }); if (o.open !== false) fresh.add(id);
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
    cov.innerHTML = cv.length ? cv.map((c, i) => `<span style="--i:${i}"><img src="${esc(Store.fileUrl(`shots/${c.o || w.id}/${c.id}.t.jpg`, c.tk))}" alt="" loading="lazy" decoding="async" draggable="false"></span>`).join('')
      : `<p class="sx-empty">${ic('shots')}<b>빈 묶음</b><span>눌러서 그림 · PDF · 폴더 · zip을 넣어요</span></p>`;
    cm.textContent = job ? `올리는 중 ${fmt(job.done)} / ${fmt(job.total)}` : w.n ? `${fmt(w.n)}장${w.m ? ` · 메모 ${fmt(w.m)}` : ''}` : '';
    cm.classList.toggle('busy', !!job);   // v9.7 올리는 중 숫자는 ‘마우스를 올릴 때만’ 설정에서도 늘 보임
  }
  const countText = w => (w && w.n ? `${fmt(w.n)}장` : '');
  const subText = w => (w && w.n ? `${fmt(w.n)}장${w.m ? ` · 메모 ${fmt(w.m)}` : ''}` : '빈 묶음');
  const coverUrl = w => { const c = w && Array.isArray(w.cv) && w.cv[0]; return c ? Store.fileUrl(`shots/${c.o || w.id}/${c.id}.t.jpg`, c.tk) : ''; };
  // 화 보드 카드 · 그 밖의 좁은 자리 — 앞의 넉 장을 작게 나란히
  const mini = w => { const cv = w && Array.isArray(w.cv) ? w.cv.slice(0, 4) : []; return `<div class="sx-mini">${cv.length ? cv.map(c => `<span><img src="${esc(Store.fileUrl(`shots/${c.o || w.id}/${c.id}.t.jpg`, c.tk))}" alt="" loading="lazy" draggable="false"></span>`).join('') : `<i>빈 묶음 — 두 번 눌러 그림 넣기</i>`}</div>`; };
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
  async function open(wid, pid) {
    const w = S.items[wid]; if (!isShots(w)) return; if (V) { if (V.wid === wid) return; close(); }
    const root = el(`<div class="backdrop sx-bd"><div class="sx" role="dialog" aria-label="장면 묶음" tabindex="-1">
      <header class="sx-top"><button type="button" class="sx-dback" hidden title="보던 사전으로 돌아가기 — 그 표제어 · 그 장면 그대로">${ic('back')}<i class="sx-dbi" aria-hidden="true"></i><span>사전</span></button><button type="button" class="sx-back" hidden title="한눈에로 돌아가기 — 보던 자리 그대로 (Esc)">${ic('back')}<span>한눈에</span></button><span class="sx-ic">${ic('shots')}</span><b class="sx-name" title="두 번 누르면 이름 바꾸기"></b><span class="sx-sub"></span><span class="sx-sp"></span>
        <span class="seg sx-view" role="group" aria-label="보기"><button type="button" data-v="flip" title="한 장씩 크게 넘겨 보기">넘겨 보기</button><button type="button" data-v="grid" title="전부를 작게 한눈에">한눈에</button><button type="button" data-v="memo" title="메모한 장만 넘겨 보기">메모만</button></span>
        <span class="sx-sp"></span><span class="seg sx-wfit" role="group" aria-label="창에서 맞추기"><button type="button" data-f="page" title="전체가 다 보이게">전체</button><button type="button" data-f="width" title="폭에 맞춰 — 아래로 굴려 읽기(끝에서 더 굴리면 다음 장)">폭</button></span><button type="button" class="ibtn sx-ord" title="장 차례 — 이름 · 쪽 순으로 다시 놓기 · 끌어서 옮긴 것은 Ctrl+Z로 되돌려요">${ic('swap')}<span>차례</span></button><button type="button" class="ibtn sx-pick" aria-pressed="false" title="여러 장 고르기 — 눌러서 고른 뒤 골라 모으기 · 이어진 장면으로 (Shift · Ctrl+누르기로도)">${ic('pick')}<span>고르기</span></button><button type="button" class="ibtn sx-lbf" title="라벨로 골라 보기">${ic('tag')}<span>라벨</span><em></em></button><span class="sx-no"></span><button type="button" class="ibtn sx-add" title="그림 여러 장 · 폴더째 · zip — 끌어다 놓아도 돼요">${ic('plus')}<span>장면 넣기</span></button><button type="button" class="ibtn sx-max" aria-label="창 크게" title="창을 화면 가득 — 다시 누르면 원래 크기(머리 줄을 두 번 눌러도)">${ic('full')}</button><button type="button" class="ibtn sx-x" aria-label="닫기" title="닫기 (Esc)">${ic('x')}</button></header>
      <div class="sx-up" hidden><span></span><i></i><button type="button" class="ibtn sx-stop">멈춤</button></div>
      <div class="sx-mid"><div class="sx-stage"><button type="button" class="sx-nv prev" aria-label="앞 장" title="앞 장 (←)">${ic('back')}</button><div class="sx-pg"></div><button type="button" class="sx-nv next" aria-label="다음 장" title="다음 장 (→ · 스페이스)">${ic('fwd')}</button>
          <div class="sx-rail" hidden><div class="sx-rt" role="list" aria-label="장 미리보기"></div><button type="button" class="sx-unfold" aria-label="띠 펼치기" title="띠 펼치기">${ic('chevron')}</button></div>
          <div class="sx-pst" hidden role="status"></div>
          <button type="button" class="sx-rpill" hidden title="이어진 장면의 메모 — 흐름 전체에 하나">${ic('runs')}<span></span><em></em></button>
          <div class="sx-pinhint" hidden role="status">${ic('qpin')}<span>핀을 꽂을 자리를 누르세요</span><i>Esc = 그만</i></div>
          <div class="sx-zt" aria-hidden="true"><b></b><span></span></div>
          <button type="button" class="sx-zx" title="크게 보기 닫기 (Esc)">${ic('x')}<span>닫기</span></button>
          <div class="sx-zbar" role="toolbar" aria-label="크기"><button type="button" class="sx-zo" aria-label="작게" title="작게 (−)">${ic('minus')}</button><input type="range" class="sx-zr" min="0" max="1000" step="1" value="0" aria-label="크기 — 왼쪽 끝은 전체가 다 보이게"><button type="button" class="sx-zi" aria-label="크게" title="크게 (+)">${ic('plus')}</button><span class="sx-zp"></span><span class="sx-zsep" aria-hidden="true"></span><span class="sx-zseg" role="group" aria-label="맞추기"><button type="button" data-f="page" title="전체가 다 보이게 (0)">전체</button><button type="button" data-f="width" title="폭에 맞춰 — 아래로 굴려 봄">폭</button></span></div></div>
        <aside class="sx-memo" aria-label="이 장의 메모">
          <div class="sx-rsw" hidden><span class="seg" role="group" aria-label="메모"><button type="button" data-mv="page" title="이 장 하나의 메모">이 장</button><button type="button" data-mv="run" title="이어진 장면 전체의 메모">${ic('runs')}이어진 장면<em></em></button></span></div>
          <div class="sx-mh"><b>이 장의 메모</b><span class="sx-mi"></span><span class="sx-sp"></span><button type="button" class="sx-st" aria-pressed="false" aria-label="별표" title="별표 — 다시 보고 싶은 장">${ic('star')}</button></div>
          <input type="text" class="sx-t" maxlength="120" placeholder="한 줄로 — 무엇이 좋았나" aria-label="한 줄">
          <div class="sx-lbs" aria-label="이 장의 라벨"></div>
          <div class="sx-ev" hidden><span class="sx-evl">사건 강도</span><span class="sx-evs" role="radiogroup" aria-label="사건 강도">${EVN.map((w, i) => `<button type="button" role="radio" aria-checked="false" data-e="${i + 1}" aria-label="${w}" title="${w} — 숫자 ${i + 1} · 다시 누르면 지움"><i></i></button>`).join('')}</span><b class="sx-evw"></b></div>
          <div class="sx-wt" hidden><span class="sx-evl">중요도</span><span class="sx-wts" role="radiogroup" aria-label="중요도">${EVN.map((w, i) => `<button type="button" role="radio" aria-checked="false" data-i="${i + 1}" aria-label="${w}" title="${w} — Shift+숫자 ${i + 1} · 다시 누르면 지움"><i></i></button>`).join('')}</span><b class="sx-wtw"></b></div>
          <div class="sx-sec sx-ysec"><h4 class="sx-cap">${ic('lines')}<span>왜 좋았나</span><button type="button" class="sx-yx" hidden aria-expanded="false" title="길게 적은 것을 전부 펼쳐 보기 — 다시 누르면 접기">${ic('chevron')}<span>펼쳐 보기</span></button></h4><textarea class="sx-y" rows="3" placeholder="무엇이 마음을 움직였는지, 구체적으로" aria-label="왜 좋았나"></textarea></div>
          <div class="sx-use"><h5>내 글에 쓴다면</h5><textarea class="sx-u" rows="2" placeholder="내 작품의 어느 장면에, 어떻게" aria-label="내 글에 쓴다면"></textarea></div>
          <div class="sx-used" hidden aria-label="내 작품에 보낸 곳"></div>
          <div class="sx-pinsec"><h4 class="sx-cap">${ic('qpin')}<span>핀 메모</span><em class="sx-pinn"></em><button type="button" class="sx-pinadd" aria-pressed="false" title="그림 위에 핀 꽂기 — 누른 뒤 그림을 짚어요(그림 우클릭으로도)">${ic('plus')}<span>꽂기</span></button></h4><ol class="sx-pinl"></ol><p class="sx-pine">짚고 싶은 자리(한 칸 · 표정 · 대사)에 핀을 꽂고 한 줄 — 길게 쓰고 싶으면 그 줄의 문서 단추</p></div>
          <label class="sx-src"><span>출처</span><input type="text" class="sx-s" maxlength="160" placeholder="작품 · 권 · 쪽 / 화 · 시각"></label>
          <div class="sx-mf"><span class="sx-meta"></span><span class="sx-sp"></span><button type="button" class="ibtn sx-open" title="원본 파일을 새 탭에서 열기">${ic('out')}<span>원본</span></button><button type="button" class="ibtn sx-del" aria-label="이 장 빼기" title="이 장을 묶음에서 빼기">${ic('trash')}</button></div>
          <div class="sx-rm" hidden>
            <div class="sx-mh"><b>이어진 장면</b><span class="sx-rmi"></span><span class="sx-sp"></span><button type="button" class="ibtn sx-runx" title="묶은 것 풀기 — 쪽마다의 메모는 그대로">${ic('x')}<span>풀기</span></button></div>
            <input type="text" class="sx-r1" maxlength="120" placeholder="이 흐름의 이름 — 무엇이 이어지나" aria-label="흐름 이름">
            <div class="sx-rlbs" aria-label="이어진 장면의 라벨"></div>
            <ol class="sx-rch" aria-label="쪽마다의 메모 — 이어서"></ol>
            <div class="sx-rall"><h4 class="sx-cap">${ic('lines')}<span>이어서 보니</span></h4><textarea class="sx-ry" rows="2" placeholder="쪽마다 적은 것을 이어 읽으니 보이는 것 — 몇 쪽을 끌었나 · 어디서 풀었나" aria-label="이어서 보니"></textarea></div>
            <div class="sx-use"><h5>내 글에 쓴다면</h5><textarea class="sx-ru" rows="2" placeholder="내 작품의 몇 화에서, 어떻게 끌고 풀지" aria-label="흐름 — 내 글에 쓴다면"></textarea></div>
          </div>
          <div class="sx-pdoc" hidden>
            <div class="sx-pdh"><button type="button" class="sx-pdback" title="이 장의 메모로 돌아가기 (Esc)">${ic('back')}<span>이 장의 메모</span></button><span class="sx-sp"></span><span class="sx-pdst" aria-live="polite"></span></div>
            <div class="sx-pdt"><span class="sx-pdn" aria-hidden="true"><b></b></span><input type="text" class="sx-pd1" maxlength="140" placeholder="이 자리가 왜 좋은지 한 줄" aria-label="핀 한 줄"></div>
            <div class="sx-pdbar ebar"><div class="wr-bar" role="toolbar" aria-label="핀 문서 서식"><div class="wr-toolsw"><div class="wr-tools" role="group" aria-label="도구"></div></div></div></div>
            <div class="sx-pded" aria-label="핀 문서"></div>
          </div>
        </aside><i class="sx-mdv" title="끌어서 메모 칸 폭 바꾸기"></i></div>
      <div class="sx-gbar" hidden><span class="sx-gbl">${ic('weigh')}<span>중요도</span></span><span class="sx-gbs" role="group" aria-label="중요도로 보기">${EVN.map((w, i) => `<button type="button" data-i="${i + 1}" aria-pressed="false" aria-label="${w}"><i class="imk">${'<b></b>'.repeat(i + 1)}</i><em></em></button>`).join('')}</span><button type="button" class="sx-gball" hidden title="고른 단계 풀기 — 전부 보기">전부</button><span class="sx-sp"></span><span class="seg sx-gbm" role="group" aria-label="보는 법"><button type="button" data-m="dim" title="제자리에 둔 채 — 고른 단계만 또렷하게, 나머지는 흐리게">흐리게</button><button type="button" data-m="gather" title="단계가 높은 것부터 모아서 — 고른 단계가 있으면 그것만">모아 보기</button></span></div>
      <div class="sx-grid" hidden></div>
      <footer class="sx-strip"><div class="sx-cnt"></div><div class="sx-ths"></div><button type="button" class="sx-evt" aria-pressed="false" title="사건 강도 — 장마다 1~5로 매기고 띠 아래 굽이로 봐요(켜고 끄기 · 이 묶음만)">${ic('meter')}<span>사건 강도</span></button><button type="button" class="sx-wtt" aria-pressed="false" title="중요도 — 장마다 1~5로 매기고, [한눈에]에서 그 단계만 또렷하게 · 단계별로 모아 봐요(켜고 끄기 · 이 묶음만)">${ic('weigh')}<span>중요도</span></button><button type="button" class="sx-fold" title="띠 접기 — 그림 위에 작은 줄로 떠요">${ic('chevron')}<span>접기</span></button></footer>
      <div class="sx-tray" hidden role="region" aria-label="고른 장으로 할 일">
        <div class="sx-trh"><b class="sx-trn"></b><i class="sx-trr"></i><span class="sx-sp"></span><button type="button" class="sx-sall" title="지금 보이는 장 전부 고르기 (Ctrl+A)"><span>전부 고르기</span></button><button type="button" class="sx-trcopy" title="고른 장의 메모 · 핀을 글로 복사 — 다른 곳에 붙여 넣기">${ic('copy')}<span>글로 복사</span></button><button type="button" class="sx-sx" aria-label="고르기 그만" title="고르기 그만 (Esc)">${ic('x')}</button></div>
        <div class="sx-trb"><div class="sx-trp" aria-hidden="true"></div><i class="sx-tra" aria-hidden="true">${ic('fwd')}</i><div class="sx-acts" role="group" aria-label="고른 장으로 할 일"></div></div>
        <div class="sx-trto" hidden><div class="sx-trtoh"><button type="button" class="sx-trback" aria-label="돌아가기" title="돌아가기">${ic('back')}</button><b>어느 묶음에 넣을까요?</b><i>고른 장이 그 묶음 끝에 들어가요</i></div><div class="sx-tgts" role="group" aria-label="넣을 묶음"></div></div>
      </div>
      ${['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(d => `<i class="sx-rs" data-d="${d}"></i>`).join('')}
    </div></div>`);
    V = { wid, root, yx: !!(typeof UI !== 'undefined' && UI.sxYx), rx: new Set(), imf: new Set(), imm: typeof UI !== 'undefined' && UI.sxImm === 'gather' ? 'gather' : 'dim', i: 0, view: 'flip', body: null, sig: '', rsig: '', wheelAt: 0, big: false, s: 1, fm: 'width', zs: null, lf: null, edge: 0, edgeAt: 0, arm: false, hold: false, fromGrid: false,
      sel: new Set(), selA: null, pick: false, pinArm: false, pinDrag: false, mv: 'page', pd: null, trTo: false, preOn: false }; PV.err.clear();   // v9.6 고른 장 · 핀 꽂는 중 · 메모 칸(이 장 / 이어진 장면 · v9.7 핀 문서 pd) · 쟁반의 ‘어느 묶음에’
    winApply(root);
    document.body.appendChild(root); wire(root); $('.sx', root).focus({ preventScroll: true });
    paintTop(); V.body = await load(wid); if (!V || V.wid !== wid) return;
    if (pid) { const k = V.body.pages.findIndex(p => p.id === pid); if (k >= 0) V.i = k; }   // v9.8 그 장부터
    syncDoc(wid); paintAll(); paintUp(wid);
  }
  function close() {
    if (!V) return; commit(); if (V.pd) closePinDoc(true); gridSave(); const wid = V.wid; flush(wid); if (typeof Labels !== 'undefined') Labels.close();
    document.removeEventListener('keydown', onKey, true); if (V.ro) V.ro.disconnect(); V.root.remove(); V = null; repaint(wid);
    pdfQuit();
    // 막 만든 묶음 — 이야기존 원고에서 만들었으면 곁에서 보이게(곁을 숨겨 뒀으면 작업대에 있다고 알림). 화 보드는 그 화 칸에 카드로 보임
    if (fresh.delete(wid)) {
      const w = S.items[wid], z = w && S.zones[w.zone], t = z && S.tabs[z.tab];
      if (t && M.storyLike() && typeof Story !== 'undefined' && typeof Side !== 'undefined' && Canvas.view() !== 'all' && Story.viewOf(t) === 'ms') {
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
    { const pk = $('.sx-pick', V.root); pk.hidden = !n || V.view !== 'grid'; pk.classList.toggle('on', !!V.pick); pk.setAttribute('aria-pressed', String(!!V.pick)); }   // v9.6 한눈에서 여러 장 고르기
    { const db = $('.sx-dback', V.root), lab = (typeof Dict !== 'undefined' && Dict.backLabel ? Dict.backLabel() : '') || (typeof Book !== 'undefined' && Book.backLabel ? Book.backLabel() : ''); db.hidden = !lab; if (lab) { if (db.dataset.m !== lab) { db.dataset.m = lab; $('.sx-dbi', db).innerHTML = ic(lab === '사전' ? 'dict' : lab === '책' ? 'bookw' : 'again'); } $('span', db).textContent = lab; db.title = `보던 ${lab}${lab === '돌아보기' ? '' : '으'}로 돌아가기 — 그 자리 그대로`; } }   // v9.8.1 사전 · 돌아보기에서 그림을 눌러 왔으면 돌아가는 길(작가 12/23 20:12)
    $('.sx-back', V.root).hidden = !(V.fromGrid && n && V.view !== 'grid');   // v9.4 한눈에서 눌러 들어온 장 — 돌아가는 길(작가 12/19 17:39)   // v9.2.1 [차례]는 한눈에 보기에서만
    const lf = V.lf && typeof Labels !== 'undefined' ? Labels.byId(V.lf) : null, lb = $('.sx-lbf', V.root); if (V.lf && !lf) V.lf = null;
    $('em', lb).textContent = lf ? '#' + lf.n : ''; lb.classList.toggle('on', !!lf); lb.hidden = !n; lb.title = lf ? `#${lf.n}의 장만 보는 중 — 눌러서 바꾸기 · 전부 보기` : '라벨로 골라 보기';
    const zt = $('.sx-zt', V.root); $('b', zt).textContent = w.name || '장면 묶음'; const zr = V.body && p ? runOf(p) : null, zR = zr ? runPages(zr) : null; $('span', zt).textContent = n && k >= 0 ? `${fmt(k + 1)} / ${fmt(L.length)}${zr ? ` · ${zr.t || '이어진 장면'} ${zR.indexOf(p) + 1}/${zR.length}` : ''}` : '';   // v9.6 크게 보기에서는 이름 줄에 흐름의 몇 번째인지
  }
  function paintAll() {
    if (!V || !V.body) return; const root = V.root, pages = V.body.pages, L = shown();
    if (V.view === 'memo' && L.length && !noted(curPage())) V.i = pages.indexOf(L[0]);
    const grid = V.view === 'grid', fold = folded();
    if (V.big && (grid || !L.length)) setBig(false, true);
    paintTop();
    $('.sx-mid', root).hidden = grid; $('.sx-grid', root).hidden = !grid; $('.sx-strip', root).hidden = grid || !pages.length || fold; paintGbar();
    root.classList.toggle('sx-none', !pages.length); root.classList.toggle('sx-folded', fold && !grid && !!pages.length);
    Pdf.hold('win', [...new Set(pages.filter(p => p.f).map(p => p.f))]);
    if (V.pinArm && (grid || !L.length)) armPin(false);
    if (V.pd && (grid || !L.length)) closePinDoc(true);
    if (grid) { paintGrid(); paintSel(); return; }
    paintStage(); paintMemo(); paintStrip(); paintRail(); paintRunUI(); paintSel();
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
    paintPins();   // v9.6 핀은 그림 자리 · 크기를 따라감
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
  // v9.7.1 ‘왜 좋았나’ — 길면 이만큼만 보이고 안에서 굴림(막대 없음 · 끝 흐림) · [펼쳐 보기]로 전부(작가 12/23 15:43 — [이 장]은 여덟 줄 · [이어진 장면]은 석 줄)
  const YCAP = { y: 190, rcy: 68 };
  const capOf = t => (t.classList.contains('sx-y') ? YCAP.y : t.classList.contains('sx-rcy') ? YCAP.rcy : 0);
  const openY = t => { if (!V) return false; if (t.classList.contains('sx-y')) return !!V.yx; const li = t.closest('.sx-rc'); return !!(li && V.rx && V.rx.has(li.dataset.p)); };
  const grow = t => {
    const cap = capOf(t), st = t.scrollTop; t.style.height = 'auto'; const full = Math.max(t.scrollHeight, 0);
    if (!cap) { t.style.height = full + 'px'; return; }
    const over = full > cap + 12, open = over && openY(t), b = t.classList.contains('sx-y') ? $('.sx-yx', t.closest('.sx-sec')) : $('.sx-rcx', t.closest('.sx-rc'));
    t.classList.toggle('cap', over && !open); t.style.height = (over && !open ? cap : full) + 'px';
    if (b) { b.hidden = !over; b.classList.toggle('on', open); b.setAttribute('aria-expanded', String(open)); const sp = $('span', b); if (sp) sp.textContent = open ? '접기' : '펼쳐 보기'; }
    if (over && !open) { t.scrollTop = st; fadeY(t); } else t.classList.remove('sf-s', 'sf-e');
  };
  function paintMemo() {
    const m = $('.sx-memo', V.root), p = curPage(), L = shown(); m.classList.toggle('off', !p || (V.view === 'memo' && !L.length)); if (!p) return;
    const fresh = m.dataset.p !== p.id;
    if (fresh) {
      m.dataset.p = p.id;
      $('.sx-t', m).value = p.t || ''; $('.sx-y', m).value = p.y || ''; $('.sx-u', m).value = p.u || ''; $('.sx-s', m).value = p.s || '';
      m.scrollTop = 0;
    }
    { const ir = $('.sx-wt', m), on = imOn(); ir.hidden = !on; if (on) { $$('.sx-wts button', ir).forEach(b => { const n = +b.dataset.i; b.classList.toggle('on', !!p.im && n <= p.im); b.setAttribute('aria-checked', String(p.im === n)); }); $('.sx-wtw', ir).textContent = p.im ? EVN[p.im - 1] : '아직'; ir.classList.toggle('none', !p.im); } }   // v9.7.1 중요도
    { const er = $('.sx-ev', m), on = evOn(); er.hidden = !on; if (on) { $$('.sx-evs button', er).forEach(b => { const n = +b.dataset.e; b.classList.toggle('on', !!p.ev && n <= p.ev); b.setAttribute('aria-checked', String(p.ev === n)); }); $('.sx-evw', er).textContent = p.ev ? EVN[p.ev - 1] : '아직'; er.classList.toggle('none', !p.ev); } }   // v9.6 사건 강도(켜 둔 묶음만)
    paintPinList(m, p); paintRunMemo(m, p); paintPinDoc(m, p);
    // v9.8.1 글 칸 높이는 보이는 칸만, 그리고 [이 장] ↔ [이어진 장면]을 바꾸거나 메모 칸이 다시 보일 때마다 다시 잼 — 숨은 채 재면 높이가 0이라
    //   ‘왜 좋았나’가 석 줄에서 잘리고 [펼쳐 보기]도 굴리기도 안 됐음(작가 12/23 20:12 ‘이 장 모드에서 펼쳐 보기가 적용이 안 됨 · 접혀 있을 때도 굴릴 수 있게’)
    { const gk = p.id + '|' + V.mv + '|' + (m.offsetParent ? 1 : 0); if (fresh || m.dataset.gk !== gk) { m.dataset.gk = gk; $$('textarea', m).forEach(t => { if (t.offsetParent) grow(t); }); } }
    fadeY(m);
    const lbs = $('.sx-lbs', m), has = typeof Labels !== 'undefined' ? Labels.chips(p.lb, { x: true }) : '';
    lbs.innerHTML = has + `<button type="button" class="sx-lbadd${has ? '' : ' none'}" aria-label="라벨 붙이기" title="라벨 붙이기 — 함 전체에서 같이 써요">${ic('plus')}${has ? '' : '<span>라벨</span>'}</button>`;
    $('.sx-mi', m).textContent = `${fmt(V.body.pages.indexOf(p) + 1)}번째 장`;
    const st = $('.sx-st', m); st.classList.toggle('on', !!p.st); st.setAttribute('aria-pressed', String(!!p.st));
    { const ub = $('.sx-used', m), us = usedOf(p); ub.hidden = !us.length; ub.innerHTML = us.length ? `<span class="sx-usl">${Icons.svg('three', 'ic')}내 작품에 보냄</span>${us.map(u => `<button type="button" class="sx-usb" data-w="${esc(u.w)}" title="그 영감 카드로 가기 — ${esc(dayText(u.at))}에 보냄">${esc(usedPath(u.w))}</button>`).join('')}` : ''; }   // v9.8 쓴 곳
    const meta = $('.sx-meta', m); meta.textContent = [p.at ? `${dayText(p.at)} 적음` : '', p.sn ? `${dayText(p.sn)} 다시 봄${p.sc > 1 ? ` · ${fmt(p.sc)}번째` : ''}` : '', p.nm || '', p.f ? `${fmt(p.pn)}쪽` : p.w && p.h ? `${p.w}×${p.h}` : '', p.f ? (p.fb ? 'PDF ' + sizeText(p.fb) : '') : p.b ? sizeText(p.b) : ''].filter(Boolean).join(' · '); meta.title = [p.d, p.nm].filter(Boolean).join(' / ');
    $('.sx-s', m).placeholder = p.f ? `${String(p.nm || 'PDF').replace(PDFX, '')} · ${p.pn}쪽` : p.d ? `${p.d} — 쪽 / 화 · 시각` : '작품 · 권 · 쪽 / 화 · 시각';
    $('.sx-open', m).title = p.f ? '원본 PDF를 새 탭에서 — 이 쪽부터' : '원본 파일을 새 탭에서 열기';
  }
  function paintStrip() {
    const ths = $('.sx-ths', V.root), pages = V.body.pages, L = shown(), p = curPage();
    const sig = V.view + '|' + L.map(x => x.id).join(',');
    if (V.sig !== sig) { V.sig = sig; ths.innerHTML = L.map(x => `<button type="button" class="sx-th" data-p="${esc(x.id)}"><img src="${esc(turlOf(V.wid, x))}" alt="" loading="lazy" decoding="async" draggable="false"><span>${pages.indexOf(x) + 1}</span></button>`).join(''); }
    $$('.sx-th', ths).forEach(b => { const x = pages.find(q => q.id === b.dataset.p), on = !!p && b.dataset.p === p.id; b.classList.toggle('on', on); b.classList.toggle('m', noted(x)); b.classList.toggle('st', !!(x && x.st)); b.classList.toggle('sel', V.sel.has(b.dataset.p)); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    markRuns($$('.sx-th', ths), ths); paintEvLine(ths);   // v9.6 이어진 장면 한 줄 · 사건 강도 굽이
    const on = $('.sx-th.on', ths); if (on) { const l = on.offsetLeft - (on.offsetParent === ths ? 0 : ths.offsetLeft), r = l + on.offsetWidth; if (l < ths.scrollLeft + 8 || r > ths.scrollLeft + ths.clientWidth - 8) ths.scrollLeft = Math.max(0, l - ths.clientWidth / 2 + on.offsetWidth / 2); }
    $('.sx-cnt', V.root).innerHTML = `<b>메모한 장 ${fmt(pages.filter(noted).length)}</b>모두 ${fmt(pages.length)}장`;
    { const eb = $('.sx-evt', V.root), eo = evOn(); eb.classList.toggle('on', eo); eb.setAttribute('aria-pressed', String(eo)); }
    { const ib = $('.sx-wtt', V.root), io = imOn(); ib.classList.toggle('on', io); ib.setAttribute('aria-pressed', String(io)); }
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
    const io = imOn(), F = io && V.imf && V.imf.size ? V.imf : null, gather = io && V.imm === 'gather';   // v9.7.1 중요도로 보기 — 흐리게(제자리) · 모아 보기(단계별)
    g.classList.toggle('sorting', !V.lf && !gather);   // 골라 보는 중 · 모아 보는 중에는 차례 바꾸기를 쉼(전부일 때만)
    const cp = V.fromGrid || V.seen ? curPage() : null;   // v9.4 보던 장 — 넘겨 보기에서 돌아오면 테두리
    const eo = evOn(), extra = x => { const n = pinsOf(x).length, e = eo && x.ev ? `<i class="ev" title="사건 강도 ${EVN[x.ev - 1]}">${[1, 2, 3, 4, 5].map(n => `<b${n <= x.ev ? ' class="on"' : ''}></b>`).join('')}</i>` : ''; const im = io && x.im ? `<i class="imk" title="중요도 ${EVN[x.im - 1]}">${'<b></b>'.repeat(x.im)}</i>` : '', us = usedOf(x).length ? `<i class="us" title="내 작품에 보냄">${Icons.svg('three', 'ic')}</i>` : ''; return n || e || im || us ? `${n ? `<i class="pn" title="핀 ${n}">${ic('qpin')}${n}</i>` : ''}${us}${im}${e}` : ''; };   // v9.6 핀 수 · 사건 강도 · v9.7.1 중요도(점)
    const card = x => `<button type="button" class="sx-gc${noted(x) ? ' m' : ''}${x.st ? ' st' : ''}${x === cp ? ' cur' : ''}${V.sel.has(x.id) ? ' sel' : ''}${F && !gather && !F.has(x.im || 0) ? ' dimx' : ''}" data-p="${esc(x.id)}" title="${V.pick ? '누르면 고르기 · 다시 누르면 빼기' : V.lf ? '누르면 넘겨 보기 · Shift · Ctrl+누르면 고르기' : '누르면 넘겨 보기 · 끌어서 차례 바꾸기(Alt+← →) · Shift · Ctrl+누르면 고르기'}"><span class="im"><img src="${esc(turlOf(V.wid, x))}" alt="" loading="lazy" decoding="async" draggable="false"><span class="ck" aria-hidden="true">${ic('check')}</span></span><span class="no">${pages.indexOf(x) + 1}${extra(x)}</span>${x.t ? `<span class="t">${esc(x.t)}</span>` : ''}${chip(x)}</button>`;
    const secs = gather ? [5, 4, 3, 2, 1, 0].filter(n => !F || F.has(n)).map(n => ({ n, ps: L.filter(x => (x.im || 0) === n) })).filter(o => o.ps.length) : null;
    g.innerHTML = L.length ? (gather ? (secs.length ? secs.map(o => `<div class="sx-gh" role="heading" aria-level="3">${o.n ? `<i class="imk">${'<b></b>'.repeat(o.n)}</i><b>${EVN[o.n - 1]}</b>` : '<b>안 매긴 장</b>'}<em>${fmt(o.ps.length)}장</em></div>${o.ps.map(card).join('')}`).join('') : `<div class="sx-drop"><b>이 단계로 매긴 장이 없어요</b><span>위의 [전부]를 누르면 모두 보여요</span></div>`) : L.map(card).join(''))
      : pages.length ? `<div class="sx-drop"><b>이 라벨을 붙인 장이 없어요</b><span>머리 줄의 [라벨]에서 ‘전부’를 고르면 모두 보여요</span></div>`
      : `<div class="sx-drop">${ic('shots')}<b>빈 묶음이에요</b><button type="button" class="ibtn primary sx-add2">${ic('plus')}<span>장면 넣기</span></button></div>`;
    g.classList.toggle('picking', !!V.pick || V.sel.size > 0); if (!gather) markRuns($$('.sx-gc', g), g);   // 모아 보면 이웃이 달라져 흐름 줄은 쉼
    paintGbar(); fadeY(g);
  }
  // v9.7.1 한눈에 위 ‘중요도’ 줄 — 단계 단추(점의 수 = 단계 · 옆은 장 수) · [흐리게 | 모아 보기] · 중요도를 켠 묶음에서만
  function paintGbar() {
    const bar = V && $('.sx-gbar', V.root); if (!bar) return; const on = imOn() && V.view === 'grid' && !!V.body && V.body.pages.length > 0; bar.hidden = !on; if (!on) return;
    const L = V.lf ? V.body.pages.filter(x => (x.lb || []).includes(V.lf)) : V.body.pages, cnt = [0, 0, 0, 0, 0, 0]; L.forEach(x => { cnt[x.im || 0]++; });
    const gather = V.imm === 'gather';
    $$('.sx-gbs button', bar).forEach(b => { const n = +b.dataset.i, o = V.imf.has(n); b.classList.toggle('on', o); b.setAttribute('aria-pressed', String(o)); b.classList.toggle('zero', !cnt[n]); $('em', b).textContent = cnt[n] ? fmt(cnt[n]) : ''; b.title = `${EVN[n - 1]} — ${fmt(cnt[n])}장 · 누르면 이 단계만 ${gather ? '모아' : '또렷하게'} · 다시 누르면 풂`; });
    $$('.sx-gbm button', bar).forEach(b => { const o = b.dataset.m === (gather ? 'gather' : 'dim'); b.classList.toggle('on', o); b.setAttribute('aria-pressed', String(o)); });
    $('.sx-gball', bar).hidden = !V.imf.size;
  }
  // 한눈에 보이는 차례 그대로(모아 보면 단계가 높은 것부터) — Shift로 이어 고르기 · 전부 고르기가 이 차례를 따름
  function gridList() {
    const L = V.lf ? V.body.pages.filter(x => (x.lb || []).includes(V.lf)) : V.body.pages; if (!(imOn() && V.imm === 'gather')) return L;
    const F = V.imf.size ? V.imf : null, out = []; [5, 4, 3, 2, 1, 0].forEach(n => { if (F && !F.has(n)) return; L.forEach(x => { if ((x.im || 0) === n) out.push(x); }); }); return out;
  }
  /* ---------- v9.6 이어진 장면(견본 5) — 여러 쪽을 한 흐름으로 · 흐름 전체에 메모 하나 ---------- */
  const runsOf = b => (b && Array.isArray(b.runs) ? b.runs : []);
  const runOf = p => (p && V && V.body ? runsOf(V.body).find(r => r.ps.includes(p.id)) || null : null);
  const runPages = r => (V && V.body ? V.body.pages.filter(p => r.ps.includes(p.id)) : []);   // 장 차례대로
  const rangeOf = ids => { const P = V.body.pages, ix = P.map((p, i) => (ids.includes(p.id) ? i + 1 : 0)).filter(Boolean); if (!ix.length) return ''; const a = ix[0], z = ix[ix.length - 1]; return a === z ? `${a}쪽` : `${a}–${z}쪽`; };
  const rangeText = r => rangeOf(r.ps);
  // 띠 · 한눈에 — 같은 흐름의 쪽이 나란히 있으면 위에 한 줄(처음 쪽에 이름표)
  function markRuns(els, box) {
    const rs = els.map(b => runsOf(V.body).find(r => r.ps.includes(b.dataset.p)) || null); let any = false;
    els.forEach((b, i) => {
      const r = rs[i], a = !!r && rs[i - 1] !== r, z = !!r && rs[i + 1] !== r; if (r) any = true;
      b.classList.toggle('run', !!r); b.classList.toggle('run-a', a); b.classList.toggle('run-z', z);
      let lb = $(':scope > .sx-runlb', b);
      if (a) { let n = 1; while (rs[i + n] === r) n++; if (!lb) { lb = el('<b class="sx-runlb"></b>'); b.appendChild(lb); } lb.textContent = `${r.t || '이어진 장면'} · ${rangeText(r)}`; lb.style.setProperty('--rn', String(n)); }
      else if (lb) lb.remove();
    });
    if (box) box.classList.toggle('runs', any);
  }
  // 넘길 때 — 흐름의 몇 번째인지(4 / 8)
  function paintRunUI() {
    const pill = $('.sx-rpill', V.root), p = curPage(), r = V.view !== 'grid' ? runOf(p) : null; pill.hidden = !r; if (!r) return;
    const R = runPages(r); $('span', pill).textContent = r.t || '이어진 장면'; $('em', pill).textContent = `${R.indexOf(p) + 1} / ${R.length}`; pill.classList.toggle('on', V.mv === 'run');
  }
  function paintRunMemo(m, p) {
    const r = runOf(p), rm = $('.sx-rm', m), sw = $('.sx-rsw', m); if (!r && V.mv === 'run') V.mv = 'page';
    const on = !!r && V.mv === 'run'; sw.hidden = !r || V.mv === 'pin'; rm.hidden = !on; m.classList.toggle('runm', on); if (!r) { rm.dataset.r = ''; return; }
    const R = runPages(r);
    $$('.sx-rsw button', m).forEach(b => { const o = b.dataset.mv === V.mv; b.classList.toggle('on', o); b.setAttribute('aria-pressed', String(o)); });
    $('.sx-rsw em', m).textContent = `${R.indexOf(p) + 1} / ${R.length}`;
    if (!on) return;
    const sig = r.id + '|' + R.map(x => x.id).join(',');
    if (rm.dataset.r !== sig) {   // v9.7 쪽마다의 메모를 한 줄에 꿰어 이어서(작가 12/23 ‘메모가 이어지는 느낌’) — 여기서 고치면 그 쪽의 메모가 바뀜
      rm.dataset.r = sig; $('.sx-r1', rm).value = r.t || ''; $('.sx-ry', rm).value = r.y || ''; $('.sx-ru', rm).value = r.u || '';
      $('.sx-rch', rm).innerHTML = R.map(x => { const n = V.body.pages.indexOf(x) + 1, k = pinsOf(x).length; return `<li class="sx-rc" data-p="${esc(x.id)}"><button type="button" class="sx-rcb" title="${n}번째 장 보기" aria-label="${n}번째 장 보기"><img src="${esc(turlOf(V.wid, x))}" alt="" loading="lazy" decoding="async" draggable="false"><i>${n}</i></button><div class="sx-rcm"><input type="text" class="sx-rc1" maxlength="120" placeholder="이 쪽 한 줄" aria-label="${n}번째 장 한 줄" value="${esc(x.t || '')}"><textarea class="sx-rcy" rows="1" placeholder="이 쪽이 왜 좋았나" aria-label="${n}번째 장 — 왜 좋았나">${esc(x.y || '')}</textarea><button type="button" class="sx-rcx" hidden aria-expanded="false" title="이 쪽 메모를 전부 펼쳐 보기 — 다시 누르면 접기">${ic('chevron')}<span>펼쳐 보기</span></button>${k ? `<span class="sx-rcp" title="핀 메모 ${k} — [이 장]에서 봐요">${ic('qpin')}${k}</span>` : ''}</div></li>`; }).join('');
      $$('textarea', rm).forEach(grow); m.scrollTop = 0;
    }
    $('.sx-rmi', rm).textContent = `${rangeText(r)} · ${fmt(R.length)}장`;
    $$('.sx-rc', rm).forEach(li => { const o = li.dataset.p === p.id; li.classList.toggle('on', o); if (o) { li.setAttribute('aria-current', 'true'); if (!li.contains(document.activeElement)) li.scrollIntoView({ block: 'nearest' }); } else li.removeAttribute('aria-current'); });
    const has = typeof Labels !== 'undefined' ? Labels.chips(r.lb, { x: true }) : '';
    $('.sx-rlbs', rm).innerHTML = has + `<button type="button" class="sx-rlbadd${has ? '' : ' none'}" aria-label="라벨 붙이기" title="이어진 장면에 라벨 — 함 전체에서 같이 써요">${ic('plus')}${has ? '' : '<span>라벨</span>'}</button>`;
  }
  function setMv(mv) { if (!V || V.mv === mv) return; commit(); if (V.pd) closePinDoc(true); V.mv = mv; const m = $('.sx-memo', V.root); m.dataset.p = ''; $('.sx-rm', m).dataset.r = ''; paintMemo(); paintRunUI(); m.scrollTop = 0; fadeY(m); }
  // 고른 장 → 처음부터 끝까지 한 흐름(겹치는 흐름이 있으면 합침 — 메모는 이어 붙임)
  function makeRun() {
    if (!V || !V.body) return; const P = V.body.pages, idx = P.map((p, i) => (V.sel.has(p.id) ? i : -1)).filter(i => i >= 0);
    if (idx.length < 2) { U.toast('두 장부터 묶을 수 있어요 — 처음 쪽을 누르고 끝 쪽을 Shift+누르기', 3600); return; }
    commit(); const runs = runsOf(V.body), before = JSON.parse(JSON.stringify(runs)), ids = P.slice(idx[0], idx[idx.length - 1] + 1).map(p => p.id);
    const hit = runs.filter(r => r.ps.some(id => ids.includes(id))); let r;
    if (hit.length) {
      r = hit[0]; const all = new Set(ids.concat(...hit.map(h => h.ps)));
      hit.slice(1).forEach(h => { ['t', 'y', 'u'].forEach(k => { if (h[k]) r[k] = r[k] ? `${r[k]}\n${h[k]}` : h[k]; }); (h.lb || []).forEach(id => { if ((r.lb || []).includes(id)) { if (typeof Labels !== 'undefined') Labels.bump(id, -1); } else r.lb = (r.lb || []).concat(id); }); runs.splice(runs.indexOf(h), 1); });
      r.ps = P.filter(p => all.has(p.id)).map(p => p.id);
    } else { r = { id: U.uid('r'), ps: ids, at: Date.now() }; runs.push(r); }
    V.body.runs = runs; saveSoon(V.wid); clearSel(true);
    if (V.view === 'grid') { V.view = 'flip'; V.fromGrid = true; }
    V.i = P.findIndex(p => p.id === r.ps[0]); V.mv = 'run'; V.sig = ''; V.rsig = ''; paintAll();
    const wid = V.wid; U.toast(`${rangeText(r)}을 한 흐름으로 묶었어요 — 쪽마다의 메모가 오른쪽에 이어져요`, 5000, { label: '되돌리기', fn: () => { const b = cache.get(wid); if (!b) return; b.runs = before; saveSoon(wid); if (V && V.wid === wid) { V.mv = 'page'; V.sig = ''; paintAll(); } } });
  }
  function unbindRun() {
    const p = curPage(), r = runOf(p); if (!r) return; commit(); const wid = V.wid, runs = runsOf(V.body), at = runs.indexOf(r), txt = rangeText(r);
    runs.splice(at, 1); (r.lb || []).forEach(id => { if (typeof Labels !== 'undefined') Labels.bump(id, -1); }); saveSoon(wid); V.mv = 'page'; paintAll();
    U.toast(`이어진 장면(${txt})을 풀었어요 — 쪽마다의 메모는 그대로`, 5000, { label: '되돌리기', fn: () => { const b = cache.get(wid); if (!b) return; const rr = runsOf(b); if (rr.includes(r)) return; rr.splice(Math.min(at, rr.length), 0, r); b.runs = rr; (r.lb || []).forEach(id => { if (typeof Labels !== 'undefined') Labels.bump(id, 1); }); saveSoon(wid); if (V && V.wid === wid) { V.sig = ''; paintAll(); } } });
  }
  function runLbToggle(id, on) {
    const r = runOf(curPage()); if (!r || !V) return; const has = r.lb || [];
    if (on && !has.includes(id)) { r.lb = has.concat(id); Labels.bump(id, 1); }
    else if (!on && has.includes(id)) { r.lb = has.filter(x => x !== id); if (!r.lb.length) delete r.lb; Labels.bump(id, -1); }
    else return;
    r.at = Date.now(); saveSoon(V.wid); paintMemo();
  }

  /* ---------- v9.6 고르기 — 띠 · 한눈에서 Shift(이어서) · Ctrl(하나씩) · 한눈에 [고르기] ---------- */
  const selList = () => (V.view === 'grid' ? gridList() : shown());
  // v9.7 고른 장 쟁반(작가 12/23 ‘고른 장을 처리하는 건 더 시각적 · 직관적으로 — 뭘 하는 건지 · 어디로 보내는 건지 모르겠음’): 왼쪽 = 고른 장 그대로, 오른쪽 = 결과를 그린 카드 넷
  const trayOthers = () => { const sp = M.space(); return Object.values(S.items).filter(w => isShots(w) && w.id !== V.wid && M.seen(w)).map(w => { const z = S.zones[w.zone], t = z && S.tabs[z.tab], pg = t && S.pages[t.page]; return { w, sp: pg ? M.pageSpace(pg) : '', pg }; }).filter(o => o.pg).sort((a, b) => (a.sp === sp ? 0 : 1) - (b.sp === sp ? 0 : 1) || (b.w.createdAt || 0) - (a.w.createdAt || 0)).slice(0, 12); };
  function paintSel() {
    if (!V || !V.body) return; const n = V.sel.size, tray = $('.sx-tray', V.root), sx = $('.sx', V.root);
    $$('.sx-th, .sx-gc', V.root).forEach(b => b.classList.toggle('sel', V.sel.has(b.dataset.p)));
    const g = $('.sx-grid', V.root); g.classList.toggle('picking', !!V.pick || n > 0);
    const open = n > 0 || (!!V.pick && V.view === 'grid'); sx.classList.toggle('selon', open); tray.hidden = !open;
    paintTop();
    if (!open) { V.trTo = false; tray.dataset.sig = ''; preRun(false); return; }
    const P = V.body.pages, L = P.filter(p => V.sel.has(p.id)), ids = L.map(p => p.id), ix = L.map(p => P.indexOf(p));
    const cont = ix.length > 1 && ix[ix.length - 1] - ix[0] === ix.length - 1;
    $('.sx-trn', tray).textContent = n ? `고른 ${fmt(n)}장` : '고를 장을 눌러요';
    $('.sx-trr', tray).textContent = !n ? '카드를 누르면 고르고, 다시 누르면 빼요' : n === 1 || cont ? rangeOf(ids) : `${rangeOf(ids)} 사이 흩어진 쪽`;
    const all = selList(); $('.sx-sall', tray).hidden = !all.length || all.every(p => V.sel.has(p.id));
    $('.sx-sall span', tray).textContent = V.lf && typeof Labels !== 'undefined' && Labels.byId(V.lf) ? `#${Labels.byId(V.lf).n} 전부 (${fmt(all.length)})` : `전부 고르기 (${fmt(all.length)})`;
    $('.sx-trcopy', tray).disabled = !n;
    paintTray(tray, L);
    // 자리 — 넘겨 보기는 띠 바로 위 · 한눈에는 아래쪽
    const st = $('.sx-strip', V.root), rail = $('.sx-rail', V.root), sxr = sx.getBoundingClientRect();
    const vis = e => !e.hidden && e.getClientRects().length > 0;   // 크게 보기에서는 띠 · 접은 띠가 안 보임 — 그때는 아래쪽
    let bottom = 16; if (V.view !== 'grid') { if (vis(st)) bottom = Math.round(sxr.bottom - st.getBoundingClientRect().top) + 10; else if (vis(rail)) bottom = Math.round(sxr.bottom - rail.getBoundingClientRect().top) + 10; }
    tray.style.bottom = bottom + 'px';
  }
  const hereName = () => { const w = (V && S.items[V.wid]) || {}, z = S.zones[w.zone]; return z ? String((typeof Story !== 'undefined' && Story.zName ? Story.zName(z.id) : z.name) || '') : ''; };   // 이 묶음이 놓인 구역 이름 — 새 묶음 · 문서가 생기는 곳
  const hereText = () => { const n = hereName(); return n ? `‘${n}’ 구역` : '지금 구역'; };
  function paintTray(tray, L) {
    const P = V.body.pages, n = L.length, others = trayOthers(), zn = hereName();
    tray.classList.toggle('to', !!V.trTo); $('.sx-trto', tray).hidden = !V.trTo;
    const md = mineDest(), mp = md ? zonePath(md) : '', bkn = typeof Book !== 'undefined' ? Book.books().length : 0;
    const sig = JSON.stringify([L.map(p => p.id), others.map(o => [o.w.id, o.w.name, o.w.n, (o.w.cv || []).map(c => c.id)]), zn, mp, bkn]);
    if (tray.dataset.sig === sig) return; tray.dataset.sig = sig;
    const pg = u => `<i class="pg"><img src="${esc(u)}" alt="" loading="lazy" decoding="async" draggable="false"></i>`, th = p => pg(turlOf(V.wid, p));
    const cvOf = (ow, k) => (Array.isArray(ow.cv) ? ow.cv.slice(0, k) : []).map(c => pg(Store.fileUrl(`shots/${c.o || ow.id}/${c.id}.t.jpg`, c.tk))).join('');
    $('.sx-trp', tray).innerHTML = n ? L.slice(0, 5).map(th).join('') + (n > 5 ? `<em>+${fmt(n - 5)}</em>` : '') : `<span class="none">${ic('pick')}</span>`;
    const R = n ? P.slice(P.indexOf(L[0]), P.indexOf(L[n - 1]) + 1) : [];   // 한 흐름 = 고른 처음부터 끝까지(사이의 쪽도)
    const pics = {
      run: `<span class="pic p-run"><span class="rn"><i class="bar"></i>${R.slice(0, 3).map(th).join('')}</span>${R.length > 3 ? `<em>+${fmt(R.length - 3)}</em>` : ''}</span>`,
      new: `<span class="pic p-new"><span class="wg"><i class="hd"></i><span class="cv">${L.slice(0, 3).map(th).join('')}</span></span></span>`,
      doc: `<span class="pic p-doc"><span class="pp">${L[0] ? th(L[0]) : ''}<span class="ln"><u></u><u></u><u class="s"></u><u></u></span></span></span>`,
      to: `<span class="pic p-to">${L[0] ? th(L[0]) : ''}<i class="ar"></i><span class="wg"><i class="hd"></i><span class="cv">${(others[0] && cvOf(others[0].w, 1)) || ic('shots')}</span></span></span>`,
      mine: `<span class="pic p-mine">${L[0] ? th(L[0]) : ''}<i class="ar"></i><span class="sd"><i class="hd">${Icons.svg('three', 'ic')}</i><span class="ln"><u></u><u class="s"></u></span></span></span>`,
      book: `<span class="pic p-book">${L[0] ? th(L[0]) : ''}<i class="ar"></i><span class="bkp"><i><u class="h"></u><u></u><u></u></i><i><s></s><u></u></i></span></span>` };   // v9.9 책에 담기 — 고른 장 → 책 두 쪽   // v9.8 내 작품으로 — 고른 장 → 영감 카드(반짝 머리)
    const card = (k, t, sub, off, tip) => `<button type="button" class="sx-act" data-a="${k}"${off ? ' disabled' : ''} title="${esc(tip)}">${pics[k]}<b>${t}</b><em>${esc(sub)}</em></button>`;
    const one = others.length === 1 ? others[0].w : null;
    $('.sx-acts', tray).innerHTML =
      card('run', '한 흐름으로 묶기', n < 2 ? '두 장부터 묶어요' : `이 묶음 안에서 · ${rangeOf(R.map(p => p.id))}`, n < 2, '고른 처음부터 끝까지를 한 흐름으로 — 쪽은 그대로 있고, 쪽마다의 메모가 이어져 보여요')
      + card('new', '새 묶음 만들기', zn ? `‘${zn}’ 구역에 새 위젯` : '지금 구역에 새 위젯', !n, '고른 장만 담은 새 묶음을 지금 구역에 — 메모 · 라벨 · 핀도 함께(파일은 새로 올리지 않아요)')
      + card('doc', '문서로 만들기', zn ? `‘${zn}’ 구역에 새 문서` : '지금 구역에 새 문서', !n, '고른 장의 그림 · 메모 · 핀을 문서 한 편으로 — 지금 구역에 문서 위젯이 생겨요')
      + card('to', '다른 묶음에 넣기', !others.length ? '다른 묶음이 없어요' : one ? `‘${one.name || '장면 묶음'}’ 끝에` : `묶음 ${fmt(others.length)}개 중에 골라요`, !n || !others.length, '이미 있는 다른 묶음의 끝에 넣어요')
      + card('mine', '내 작품으로', mp ? `‘${mp.length > 16 ? mp.slice(0, 15) + '…' : mp}’ · 영감 카드` : '이야기존 작품에 영감 카드', !n, '고른 장의 그림 · 메모를 이야기존 작품의 영감 카드로 — 어느 화에 놓을지 고르고, 그 장에는 ‘쓴 곳’이 남아요')
      + (typeof Book !== 'undefined' ? card('book', '책에 담기', bkn ? `책 ${fmt(bkn)}권 중에 골라요` : '새 책을 만들어 담아요', !n, '고른 장의 그림 · 메모를 책(사전 · 잡지 · 인물 잡지 …)의 한 장으로 — 글은 베껴 담고 그림은 이 묶음의 것을 함께 써요') : '');   // v9.9
    $('.sx-tgts', tray).innerHTML = others.map(o => `<button type="button" class="sx-tgt" data-w="${esc(o.w.id)}" title="‘${esc(o.w.name || '장면 묶음')}’ 끝에 넣기"><span class="pic"><span class="wg"><i class="hd"></i><span class="cv">${cvOf(o.w, 3) || ic('shots')}</span></span></span><b>${esc(o.w.name || '장면 묶음')}</b><em>${o.w.n ? fmt(o.w.n) + '장 · ' : ''}${esc(M.SPN[o.sp] || '')}</em></button>`).join('');
  }
  function trayAct(k) {
    if (!V) return;
    if (k === 'run') makeRun(); else if (k === 'new') gatherNew(); else if (k === 'doc') gatherDoc(); else if (k === 'mine') { commit(); sendMine(V.wid, selPages().map(p => p.id)); }
    else if (k === 'book' && typeof Book !== 'undefined') { commit(); const wid = V.wid; Book.takeShots(wid, selPages().map(p => p.id)).then(r => { if (r && V && V.wid === wid) clearSel(); }); }   // v9.9 책에 담기
    else if (k === 'to') { const o = trayOthers(); if (o.length === 1) gatherTo(o[0].w.id); else if (o.length) { V.trTo = true; paintSel(); const f = $('.sx-tgt', V.root); if (f) f.focus({ preventScroll: true }); } }
  }
  // ‘한 흐름으로 묶기’에 손을 올리면 — 묶일 쪽(처음부터 끝까지 · 사이의 쪽도)을 띠 · 한눈에서 미리 보여 줌
  function preRun(on) {
    if (!V || !V.body) return; on = !!on && V.sel.size > 1; if (!on && !V.preOn) return; V.preOn = on;
    const P = V.body.pages, ix = P.map((p, i) => (V.sel.has(p.id) ? i : -1)).filter(i => i >= 0), a = ix[0], z = ix[ix.length - 1];
    $$('.sx-th, .sx-gc', V.root).forEach(b => { const i = P.findIndex(p => p.id === b.dataset.p); b.classList.toggle('pre', on && i >= a && i <= z); });
  }
  function clearSel(quiet) { if (!V || (!V.sel.size && !V.pick)) return false; V.sel.clear(); V.selA = null; V.pick = false; V.trTo = false; if (!quiet) { if (V.view === 'grid') paintGrid(); paintSel(); } return true; }
  function selClick(pid, ev) {
    const L = selList(), j = L.findIndex(p => p.id === pid); if (j < 0) return false;
    if (ev.shiftKey) {
      const a = V.selA || (curPage() || {}).id, i = L.findIndex(p => p.id === a); if (!(ev.ctrlKey || ev.metaKey)) V.sel.clear();
      if (i < 0) V.sel.add(pid); else { const [s, e] = i < j ? [i, j] : [j, i]; L.slice(s, e + 1).forEach(p => V.sel.add(p.id)); }
      if (!V.selA) V.selA = a || pid; paintSel(); return true;
    }
    if (ev.ctrlKey || ev.metaKey || V.pick) {
      if (!V.sel.size && V.view !== 'grid') { const c = curPage(); if (c && c.id !== pid && L.includes(c)) V.sel.add(c.id); }   // 띠에서는 보고 있는 장부터(첫 장을 누르고 Ctrl+누르기 = 둘)
      if (V.sel.has(pid)) V.sel.delete(pid); else V.sel.add(pid); V.selA = pid; paintSel(); return true;
    }
    return false;
  }
  function selectAll() { const L = selList(); if (!L.length) return; L.forEach(p => V.sel.add(p.id)); if (!V.selA) V.selA = L[0].id; paintSel(); }
  const selPages = () => (V && V.body ? V.body.pages.filter(p => V.sel.has(p.id)) : []);

  /* ---------- v9.6 핀 메모(견본 7) — 그림 위 짚은 자리에 물방울 핀 · 핀마다 한 줄 ---------- */
  const pinsOf = p => (p && Array.isArray(p.pins) ? p.pins : []);
  function paintPins() {
    if (!V || !V.body) return; const pg = $('.sx-pg', V.root), im = $('.sx-im', pg), p = curPage(); let lay = $(':scope > .sx-pins', pg);
    if (!im || !p) { if (lay) lay.remove(); return; }
    if (!lay) { lay = el('<div class="sx-pins"></div>'); pg.appendChild(lay); }
    const P = pinsOf(p), sig = p.id + '|' + P.map(q => `${q.id}:${q.x}:${q.y}`).join(',');
    if (lay.dataset.sig !== sig) { lay.dataset.sig = sig; lay.innerHTML = P.map((q, i) => `<button type="button" class="sx-pin" data-q="${esc(q.id)}" style="left:${(q.x * 100).toFixed(3)}%;top:${(q.y * 100).toFixed(3)}%" aria-label="핀 ${i + 1}" title="${esc(q.t || `핀 ${i + 1}`)}">${PINSVG}<b>${i + 1}</b></button>`).join(''); }
    lay.style.left = im.offsetLeft + 'px'; lay.style.top = im.offsetTop + 'px'; lay.style.width = im.offsetWidth + 'px'; lay.style.height = im.offsetHeight + 'px';
  }
  function paintPinList(m, p) {
    const P = pinsOf(p), ol = $('.sx-pinl', m), sig = p.id + '|' + P.map(q => q.id).join(',');
    if (ol.dataset.sig !== sig) { ol.dataset.sig = sig; ol.innerHTML = P.map((q, i) => `<li class="sx-pr" data-q="${esc(q.id)}"><button type="button" class="sx-pb" title="이 핀 보기 — 그림에서 반짝"><b>${i + 1}</b></button><span class="sx-prm"><input type="text" class="sx-pt" maxlength="140" placeholder="이 자리가 왜 좋은지 한 줄" aria-label="핀 ${i + 1} 한 줄" value="${esc(q.t || '')}"><button type="button" class="sx-pdv" hidden title="핀 문서 열기 — 이어서 쓰기"></button></span><button type="button" class="sx-pdo" aria-label="핀 ${i + 1} — 문서로 길게 쓰기" title="문서로 길게 쓰기 — 제목 · 굵게 · 목록 같은 서식">${ic('doc')}<em></em></button><button type="button" class="sx-px" aria-label="핀 ${i + 1} 빼기" title="핀 빼기">${ic('x')}</button></li>`).join(''); }
    $$('.sx-pr', ol).forEach(li => { const q = P.find(x => x.id === li.dataset.q); if (!q) return; const has = !!q.d, tx0 = has ? pinDocText(q) : '', pv = $('.sx-pdv', li); li.classList.toggle('has', has); $('.sx-pdo em', li).textContent = has ? `${fmt(q.d.chars || tx0.replace(/\s/g, '').length)}자` : ''; pv.hidden = !has; const s0 = tx0.slice(0, 140); if (pv.textContent !== s0) pv.textContent = s0; });   // v9.7 핀 문서가 있으면 글자 수 · 첫머리
    $('.sx-pinn', m).textContent = P.length ? String(P.length) : ''; $('.sx-pine', m).hidden = P.length > 0;
    const b = $('.sx-pinadd', m); b.classList.toggle('on', !!V.pinArm); b.setAttribute('aria-pressed', String(!!V.pinArm));
  }
  function armPin(on) {
    if (!V) return; V.pinArm = !!on && V.view !== 'grid' && !!curPage();
    $('.sx-pg', V.root).classList.toggle('pinning', V.pinArm); $('.sx-pinhint', V.root).hidden = !V.pinArm;
    const b = $('.sx-pinadd', V.root); if (b) { b.classList.toggle('on', V.pinArm); b.setAttribute('aria-pressed', String(V.pinArm)); }
  }
  const pinAt = (x, y) => { const im = V && $('.sx-im', V.root); if (!im) return null; const r = im.getBoundingClientRect(); if (!r.width || !r.height) return null; const fx = (x - r.left) / r.width, fy = (y - r.top) / r.height; return fx < 0 || fx > 1 || fy < 0 || fy > 1 ? null : { x: +fx.toFixed(4), y: +fy.toFixed(4) }; };
  function addPin(pt) {
    const p = curPage(); if (!p || !pt || !V) return; commit();
    const q = { id: U.uid('q'), x: pt.x, y: pt.y, t: '' }; p.pins = pinsOf(p).concat(q); p.at = Date.now(); saveSoon(V.wid);
    armPin(false); paintPins(); paintMemo(); flashPin(q.id); focusPinRow(q.id);
  }
  function delPin(qid) {
    const p = curPage(); if (!p) return; commit(); if (V.pd) closePinDoc(true); const P = pinsOf(p), at = P.findIndex(q => q.id === qid); if (at < 0) return; const [q] = P.splice(at, 1); if (!P.length) delete p.pins;
    p.at = Date.now(); saveSoon(V.wid); paintPins(); paintMemo(); paintStrip(); const wid = V.wid, pid = p.id;
    U.toast(`핀 ${at + 1}을 뺐어요`, 4200, { label: '되돌리기', fn: () => { const b = cache.get(wid), pp = b && b.pages.find(x => x.id === pid); if (!pp) return; const L = pinsOf(pp).slice(); L.splice(Math.min(at, L.length), 0, q); pp.pins = L; saveSoon(wid); if (V && V.wid === wid) { paintPins(); paintMemo(); } } });
  }
  function flashPin(qid) {
    const pe = V && $(`.sx-pin[data-q="${CSS.escape(qid)}"]`, V.root); if (!pe) return;
    pe.classList.remove('flash'); void pe.offsetWidth; pe.classList.add('flash'); setTimeout(() => pe.classList.remove('flash'), 1300);
    const pg = $('.sx-pg', V.root), a = pe.getBoundingClientRect(), b = pg.getBoundingClientRect();
    if (a.top < b.top + 30 || a.bottom > b.bottom - 30 || a.left < b.left + 20 || a.right > b.right - 20) { pg.scrollTop += a.top - b.top - pg.clientHeight / 2; pg.scrollLeft += a.left - b.left - pg.clientWidth / 2; fadeY(pg); }
  }
  function focusPinRow(qid) { const r = V && $(`.sx-pr[data-q="${CSS.escape(qid)}"]`, V.root); if (!r) return; const t = $('.sx-pt', r); t.focus({ preventScroll: true }); r.scrollIntoView({ block: 'nearest' }); fadeY($('.sx-memo', V.root)); }
  function hotPin(qid, on) { if (!V) return; $$('.sx-pin.hot', V.root).forEach(x => x.classList.remove('hot')); const k = on && qid ? qid : V.pd ? V.pd.qid : null; if (k) { const pe = $(`.sx-pin[data-q="${CSS.escape(k)}"]`, V.root); if (pe) pe.classList.add('hot'); } }   // v9.7 핀 문서를 쓰는 동안은 그 핀이 진하게

  /* ---------- v9.7 핀 문서 — 핀마다 한 줄 그대로 + 길게(작가 편집기 · 서식 줄. 작가 12/23 ‘한 줄로 하거나, 문서로 길게 — 서식 적용’) ---------- */
  const PBAR = ['type', '-', 'b', 'i', 'u', 's', 'color', 'hl', '-', 'bullet', 'number', 'check', 'quote', '-', 'link', 'clear'];   // 보기 창 메모의 서식 줄과 같은 도구(watch.js BAR)
  const PMARK = { b: 'b', i: 'i', u: 'u', s: 's', code: 'code', link: 'link', doc: 'doc', hd: 'hd', font: 'f' }, PBLK = /^(p|h1|h2|h3|sm1|sm2|sm3|bullet|number|check|quote|toggle|callout|codeb)$/;
  const docWalk = (bl, fn) => { for (const b of bl || []) { fn(b); if (b.kids && b.kids.length) docWalk(b.kids, fn); (b.cols || []).forEach(c => docWalk(c.blocks, fn)); } };   // 편집기 블록 — 들여쓴 자식(kids) · 단(cols)까지
  const emptyDoc = bl => { if (!Array.isArray(bl)) return true; let any = false; docWalk(bl, b => { if (/^(image|table|hr)$/.test(b.type) || (b.runs || []).some(r => r.t && r.t.trim())) any = true; }); return !any; };   // 글자도 그림 · 표 · 구분선도 없으면 빈 글(빈 줄 · 빈 목록 줄뿐이어도)
  const pinDocText = q => { const out = []; try { if (q && q.d) docWalk(q.d.blocks, b => { const t = (b.runs || []).map(r => r.t || '').join('').trim(); if (t) out.push(t); }); } catch (e) { /* 낯선 블록 — 글 없음 */ } return out.join(' ').replace(/\s+/g, ' ').trim(); };   // 줄 미리 보기 — 편집기를 아직 안 불러왔어도
  const reid = b => { const c = JSON.parse(JSON.stringify(b)); const walk = x => { x.id = U.uid(); (x.kids || []).forEach(walk); (x.cols || []).forEach(k => (k.blocks || []).forEach(walk)); }; walk(c); return c; };   // 문서로 모을 때 — 블록 id는 새로
  function pinBarBuild(m) {
    const box = $('.sx-pdbar .wr-tools', m); if (!box || box.childElementCount || typeof Editor === 'undefined') return;
    const by = Object.fromEntries(Editor.tools().map(t => [t.id, t])); let hs = '', sep = false;
    for (const k of PBAR) {
      if (k === '-') { sep = !!hs; continue; }
      const t = by[k]; if (!t) continue;
      if (sep) hs += '<i class="wr-sep" aria-hidden="true"></i>';
      const inner = k === 'type' ? `<span class="tyn">글</span>${Icons.ui('chevron', 'ic dd')}` : t.html;
      hs += `<button type="button" class="wr-tb wr-tt g-${esc(t.g)}" data-tool="${esc(t.id)}" title="${esc(t.n)}${t.key ? ` (${esc(t.key)})` : ''}" aria-label="${esc(t.n)}"${k === 'type' ? ' aria-haspopup="menu"' : ''}>${inner}</button>`; sep = false;
    }
    box.innerHTML = hs;
  }
  function pinBarPaint() {
    const m = V && V.pd && $('.sx-memo', V.root), ed = V && V.pd && V.pd.ed; if (!m || !ed) return;
    let stt = null; try { stt = ed.toolState(); } catch (e) { stt = null; } if (!stt) return;
    $$('.sx-pdbar [data-tool]', m).forEach(x => {
      const id = x.dataset.tool; let on = null;
      if (PMARK[id]) on = !!(stt.text && stt.marks[PMARK[id]]);
      else if (PBLK.test(id)) on = stt.block && (id === 'codeb' ? stt.type === 'code' : stt.type === 'toggle' && stt.h ? id === 'h' + stt.h : stt.type === id);
      if (on !== null) { x.classList.toggle('on', !!on); x.setAttribute('aria-pressed', String(!!on)); }
      if (id === 'type') { const nn = $('.tyn', x), t = stt.name || '글'; if (nn && nn.textContent !== t) nn.textContent = t; }
      if (id === 'color' || id === 'hl') { const g = $('.tgl', x), v = stt.text ? stt.marks[id === 'color' ? 'c' : 'h'] : null; if (g) { if (v) g.style.setProperty('--tc', /^#/.test(v) ? (id === 'hl' && v.length === 7 ? v + '59' : v) : id === 'hl' ? `color-mix(in srgb, var(--${v}) 28%, transparent)` : `var(--${v})`); else g.style.removeProperty('--tc'); } }
    });
    const tb = $('.sx-pdbar .wr-tools', m); if (tb) { const max = tb.scrollWidth - tb.clientWidth; tb.classList.toggle('ovl', max > 1 && tb.scrollLeft > 1); tb.classList.toggle('ovr', max > 1 && max - tb.scrollLeft > 1); }
  }
  // / 메뉴 · @ 문서 찾기는 편집기가 글 칸 안에 띄움 — 메모 칸에 잘리므로 같은 자리 그대로 화면 맨 위 층으로(watch.js lift와 같은 일)
  function lift(mn) {
    const r0 = mn.getBoundingClientRect(); mn.classList.add('vb-lift'); document.body.appendChild(mn);
    const put = () => {
      if (!mn.isConnected) { mo.disconnect(); return; }
      const hh = mn.offsetHeight, ww = mn.offsetWidth; let top = r0.top;
      if (top + hh > innerHeight - 8) { const sl = getSelection(), cr = sl && sl.rangeCount ? sl.getRangeAt(0).getBoundingClientRect() : null, lt = cr && cr.height ? cr.top : r0.top - 26; top = Math.max(8, lt - hh - 4); }
      mn.style.top = top + 'px'; mn.style.left = Math.max(8, Math.min(r0.left, innerWidth - ww - 8)) + 'px';
    };
    const mo = new MutationObserver(put); mo.observe(mn, { childList: true }); put();
  }
  function openPinDoc(qid) {
    if (!V || V.view === 'grid' || typeof Docs === 'undefined') return; const p = curPage(), q = pinsOf(p).find(x => x.id === qid); if (!q) return;
    commit(); if (V.pd) closePinDoc(true); if (V.pinArm) armPin(false);
    V.mv = 'pin'; V.pd = { pid: p.id, qid, ed: null, host: null, mo: null, wait: false };
    paintMemo(); paintRunUI(); hotPin(qid, true); flashPin(qid); const m = $('.sx-memo', V.root); m.scrollTop = 0; fadeY(m);
  }
  function closePinDoc(quiet) {
    if (!V || !V.pd) return; const pd = V.pd, m = $('.sx-memo', V.root);
    commitPin(m);
    try { if (pd.mo) pd.mo.disconnect(); if (pd.ed) pd.ed.destroy(); } catch (e) { /* 편집기가 남은 글을 저장하고 닫힘 */ }
    V.pd = null; V.mv = 'page'; m.dataset.p = ''; $('.sx-pinl', m).dataset.sig = ''; const box = $('.sx-pdoc', m); box.hidden = true; box.dataset.q = ''; $('.sx-pded', box).innerHTML = ''; m.classList.remove('pinm'); $('.sx-mid', V.root).classList.remove('pdw'); hotPin(null, false);
    if (!quiet) { paintMemo(); paintRunUI(); paintStrip(); paintRail(); m.scrollTop = 0; fadeY(m); const r = $(`.sx-pr[data-q="${CSS.escape(pd.qid)}"] .sx-pdo`, m); if (r) r.focus({ preventScroll: true }); }
  }
  function pinDocSave(wid, pid, qid, blocks, chars) {
    const b = cache.get(wid), p = b && b.pages.find(x => x.id === pid), q = p && pinsOf(p).find(x => x.id === qid); if (!q) return;
    if (emptyDoc(blocks)) { if (!q.d) return; delete q.d; } else q.d = { blocks, chars: chars || 0 };
    p.at = Date.now(); saveSoon(wid);
  }
  function paintPinDoc(m, p) {
    const pd = V.pd, box = $('.sx-pdoc', m); let on = V.mv === 'pin' && !!pd;
    const P = pinsOf(p), k = on ? P.findIndex(x => x.id === pd.qid) : -1, q = P[k];
    if (on && (!q || pd.pid !== p.id)) { closePinDoc(true); on = false; }
    box.hidden = !on; m.classList.toggle('pinm', on); $('.sx-mid', V.root).classList.toggle('pdw', on); if (!on) return;   // 길게 쓰는 동안은 메모 칸이 넓어짐(서식 줄이 한 줄에 다 보이게)
    $('.sx-pdn b', box).textContent = String(k + 1);
    if (box.dataset.q !== q.id) { box.dataset.q = q.id; $('.sx-pd1', box).value = q.t || ''; }
    if (pd.ed || pd.wait) return;
    if (typeof Editor === 'undefined') {   // 편집기는 처음 쓸 때 불러옴(문서 위젯과 같은 편집기 — docs.js ready)
      pd.wait = true; $('.sx-pdst', box).textContent = '여는 중…';
      Docs.ready().then(() => { if (!V || V.pd !== pd) return; pd.wait = false; $('.sx-pdst', V.root).textContent = ''; paintMemo(); }, () => { if (V && V.pd === pd) closePinDoc(); });
      return;
    }
    pinBarBuild(m);
    const edbox = $('.sx-pded', box); edbox.innerHTML = ''; const host = el('<div class="sx-pdhost"></div>'); edbox.appendChild(host); pd.host = host;
    const wid = V.wid, pid = p.id, qid = q.id;
    const stEl = { set textContent(t) { const e = V && V.pd === pd ? $('.sx-pdst', V.root) : null; if (!e) return; const v = String(t || ''); e.textContent = v.replace(/^저장됨 · /, ''); e.dataset.st = /못 함/.test(v) ? 'err' : ''; } };
    pd.ed = Editor.mount(host, { doc: { id: `${wid}.${pid}.${qid}`, name: '', styles: null, fmt: null }, statusEl: stEl,
      load: async () => ({ blocks: q.d && Array.isArray(q.d.blocks) ? JSON.parse(JSON.stringify(q.d.blocks)) : [], chars: (q.d && q.d.chars) || 0 }),
      save: (blocks, chars) => pinDocSave(wid, pid, qid, blocks, chars),
      onEdit: () => requestAnimationFrame(pinBarPaint), docs: typeof Docs !== 'undefined' ? Docs.docList : undefined, onGoDoc: did => { close(); if (typeof Docs !== 'undefined') Docs.open(did); } });
    pd.mo = new MutationObserver(rs => rs.forEach(x => x.addedNodes.forEach(nd => { if (nd.nodeType === 1 && nd.classList.contains('slash')) lift(nd); })));
    pd.mo.observe(host, { childList: true });
    const up = (n = 0) => { if (!V || V.pd !== pd) return; if (!host.querySelector('.bt')) { if (n < 80) setTimeout(() => up(n + 1), 25); return; } pinBarPaint(); pd.ed.focusEnd(); };
    setTimeout(up, 0);
  }
  function commitPin(m) {
    const pd = V && V.pd; if (!pd) return; const p = V.body.pages.find(x => x.id === pd.pid), q = p && pinsOf(p).find(x => x.id === pd.qid); if (!q) return;
    const v = $('.sx-pd1', m).value.trim(); if ((q.t || '') === v) return;
    q.t = v; p.at = Date.now(); saveSoon(V.wid); const pe = $(`.sx-pin[data-q="${CSS.escape(q.id)}"]`, V.root); if (pe) pe.title = v || pe.getAttribute('aria-label');
  }

  /* ---------- v9.6 사건 강도(설렘 온도 대신 — 켜고 끄기 · 기본 끔) ---------- */
  const evOn = () => { const w = V && S.items[V.wid]; return !!(w && w.ev); };
  // v9.7.1 중요도(작가 12/23 15:43 ‘사건 강도와 비슷한 느낌의 중요도 — 5단계 · 그래프는 필요 없고 한눈에에서 모아 보거나 그 단계만 또렷하게’) — 위젯 im:1 · 장 p.im 1~5
  const imOn = () => { const w = V && S.items[V.wid]; return !!(w && w.im); };
  function setImMode(on) { const w = V && S.items[V.wid]; if (!w) return; const nw = Object.assign({}, w); if (on) nw.im = 1; else delete nw.im; Store.write('items', w.id, nw); paintMemo(); paintStrip(); if (V.view === 'grid') paintGrid(); U.toast(on ? '중요도를 켰어요 — 장마다 1~5단계(Shift+숫자) · [한눈에]에서 그 단계만 또렷하게 · 모아서 봐요' : '중요도를 껐어요 — 매긴 값은 그대로 있어요', 3800); }
  function setIm(n) { const p = curPage(); if (!p || !V) return; if (!n || p.im === n) delete p.im; else p.im = n; p.at = Date.now(); saveSoon(V.wid); paintMemo(); }
  function setEvMode(on) { const w = V && S.items[V.wid]; if (!w) return; const nw = Object.assign({}, w); if (on) nw.ev = 1; else delete nw.ev; Store.write('items', w.id, nw); paintMemo(); paintStrip(); if (V.view === 'grid') paintGrid(); U.toast(on ? '사건 강도를 켰어요 — 장마다 1~5단계(숫자 키) · 띠 아래 굽이' : '사건 강도를 껐어요 — 매긴 값은 그대로 있어요', 3600); }
  function setEv(n) { const p = curPage(); if (!p || !V) return; if (!n || p.ev === n) delete p.ev; else p.ev = n; p.at = Date.now(); saveSoon(V.wid); paintMemo(); paintStrip(); }
  const SVGNS = 'http://www.w3.org/2000/svg';
  function paintEvLine(ths) {
    let g = $(':scope > .sx-evg', ths); const on = evOn() && V.view !== 'grid'; ths.classList.toggle('ev', on); if (!on) { if (g) g.remove(); return; }
    if (!g) { g = document.createElementNS(SVGNS, 'svg'); g.setAttribute('class', 'sx-evg'); g.setAttribute('aria-hidden', 'true'); ths.appendChild(g); }
    const bs = $$('.sx-th', ths), W = Math.max(ths.scrollWidth, ths.clientWidth), H = 28, Y = e => (3 + (5 - e) * 5.4).toFixed(1);   // 다섯 칸 높이(5 = 맨 위)
    g.setAttribute('width', String(W)); g.setAttribute('height', String(H)); g.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const pts = bs.map(b => { const x = V.body.pages.find(q => q.id === b.dataset.p); return { x: b.offsetLeft + b.offsetWidth / 2, e: (x && x.ev) || 0, on: b.classList.contains('on') }; });
    let d = ''; pts.forEach((o, i) => { if (o.e) d += `${pts[i - 1] && pts[i - 1].e ? 'L' : 'M'}${o.x.toFixed(1)} ${Y(o.e)}`; });
    g.innerHTML = `<path class="b" d="M0 ${H - 1}H${W}"/>${d ? `<path class="l" d="${d}"/>` : ''}${pts.filter(o => o.e).map(o => `<circle cx="${o.x.toFixed(1)}" cy="${Y(o.e)}" r="${o.on ? 3.4 : 2.3}"${o.on ? ' class="on"' : ''}/>`).join('')}`;
  }

  /* ---------- v9.6 골라 모으기 — 새 묶음 · 다른 묶음 · 문서 · 글로 복사(파일은 함께 씀) ---------- */
  const clonePage = (src, p) => { const q = JSON.parse(JSON.stringify(p)); if (!q.o) q.o = src; return q; };
  const bump = (pages, d) => { if (typeof Labels === 'undefined') return; pages.forEach(p => (p.lb || []).forEach(id => Labels.bump(id, d))); };
  const borrowersOf = owner => Object.values(S.items).filter(w => w && w.kind === 'shots' && w.id !== owner && Array.isArray(w.from) && w.from.includes(owner)).map(w => w.id);
  // 그 파일(rel)을 except 말고 다른 묶음(임자 · 함께 쓰는 묶음)이 아직 쓰나
  async function usedElsewhere(rel, except) {
    const mm = /^shots\/([^/]+)\//.exec(rel); if (!mm) return false; const owner = mm[1];
    for (const id of [owner, ...borrowersOf(owner)]) { if (id === except || !S.items[id]) continue; const b = await load(id); if (b && b.pages.some(p => relOf(id, p) === rel || trelOf(id, p) === rel)) return true; }
    if (typeof Book !== 'undefined' && Book.usesFile && await Book.usesFile(rel, owner)) return true;   // v9.9 책에 담아 간 장의 작은 그림
    return false;
  }
  // 장을 뺀 뒤 — 다른 묶음이 안 쓰는 파일만 정리 표에(되돌렸으면 안 올림)
  async function goneLater(wid, pid, keys, refs) {
    for (let i = 0; i < refs.length; i++) {
      const ref = refs[i]; if (!ref) continue; if (await usedElsewhere(ref, wid)) continue;
      const b = cache.get(wid); if (b && b.pages.some(x => x.id === pid)) return;
      Store.write('gone', keys[i], { id: keys[i], ref: 'f:' + ref, item: wid, at: Date.now() });
    }
  }
  // 고른 장의 이어진 장면 중 통째로 든 것은 그대로 따라감
  const runsIn = (b, ids) => runsOf(b).filter(r => { const live = r.ps.filter(id => b.pages.some(p => p.id === id)); return live.length && live.every(id => ids.includes(id)); }).map(r => Object.assign(JSON.parse(JSON.stringify(r)), { id: U.uid('r') }));
  function gatherNew() {
    const w = S.items[V.wid], L = selPages(); if (!w || !L.length) return; commit();
    const src = V.wid, pages = L.map(p => clonePage(src, p)), ids = L.map(p => p.id), runs = runsIn(V.body, ids);
    const name = `${w.name || '장면 묶음'} — 고른 ${fmt(L.length)}장`, from = [...new Set(pages.map(p => p.o))];
    const nid = create(w.zone, Canvas.freeSpot(w.zone, 320, 252), { name, open: false, from, pages, runs, label: '골라 모은 묶음을 만들었어요' }); if (!nid) return;
    bump(pages, 1); runs.forEach(rr => (rr.lb || []).forEach(id => { if (typeof Labels !== 'undefined') Labels.bump(id, 1); })); flush(nid); setTimeout(() => repaint(nid), 60);
    const at = hereText(); clearSel(); U.toast(`새 묶음 ‘${name}’을 ${at}에 만들었어요 — 파일은 새로 올리지 않고 함께 써요`, 6000, { label: '열어 보기', fn: () => { close(); open(nid); } });
  }
  async function gatherTo(tid) {
    const tw = S.items[tid], L = selPages(); if (!tw || !L.length) return; commit(); const src = V.wid;
    const tb = await load(tid); if (!tb || !S.items[tid]) return; const have = new Set(tb.pages.map(p => `${p.o || tid}/${p.id}`));
    const add = L.map(p => clonePage(src, p)).map(q => { if (q.o === tid) delete q.o; return q; }).filter(q => !have.has(`${q.o || tid}/${q.id}`));
    if (!add.length) { U.toast(`‘${tw.name || '장면 묶음'}’에 이미 다 있어요`, 3200); return; }
    if (tb.pages.length + add.length > MAXP) { U.toast(`한 묶음은 ${fmt(MAXP)}장까지예요`, 3600); return; }
    tb.pages.push(...add); const from = [...new Set([...(tw.from || []), ...add.map(q => q.o).filter(Boolean)])];
    if (from.length) Store.write('items', tid, Object.assign({}, S.items[tid], { from })); bump(add, 1); flush(tid); setTimeout(() => repaint(tid), 60);
    const skip = L.length - add.length; clearSel();
    U.toast(`‘${tw.name || '장면 묶음'}’ 끝에 ${fmt(add.length)}장을 더했어요${skip ? ` · 이미 있던 ${fmt(skip)}장은 뺌` : ''}`, 6000, { label: '되돌리기', fn: () => { const b = cache.get(tid); if (!b) return; const gone = new Set(add.map(q => q.id)); const out = b.pages.filter(p => gone.has(p.id) && add.includes(p)); b.pages = b.pages.filter(p => !out.includes(p)); bump(out, -1); flush(tid); setTimeout(() => repaint(tid), 60); } });
  }
  // 문서로 — 고른 장마다 제목 · 작은 그림 · 출처 · 왜 좋았나 · 핀(한 줄 + 핀 문서) · 내 글에 쓴다면(이어진 장면의 메모는 그 흐름 앞에)
  function gatherBlocks(L) {
    const w = S.items[V.wid] || {}, P = V.body.pages, out = [], B = (type, t, x) => out.push(Object.assign({ id: U.uid('b'), type, runs: [{ t: String(t || '') }] }, x || {}));
    const lbn = ids => (ids || []).map(id => (typeof Labels !== 'undefined' && Labels.byId(id) ? '#' + Labels.byId(id).n : '')).filter(Boolean).join(' ');
    B('h1', `${w.name || '장면 묶음'} — 고른 장면`); B('sm2', `${fmt(L.length)}장 · ${dayText(Date.now())}에 모음 · 장면 묶음 ‘${w.name || '장면 묶음'}’에서`);
    const done = new Set(), eo = evOn();
    L.forEach(p => {
      const r = runOf(p); if (r && !done.has(r.id)) { done.add(r.id); if (r.t || r.y || r.u || (r.lb && r.lb.length)) { B('h3', `이어진 장면 ${rangeText(r)}${r.t ? ' — ' + r.t : ''}`); if (r.lb && r.lb.length) B('sm2', lbn(r.lb)); lines(r.y).forEach(x => B('p', x)); if (r.u) B('callout', `내 글에 쓴다면 — ${r.u.replace(/\n+/g, ' ')}`); } }
      B('h2', `${P.indexOf(p) + 1}번째 장${p.t ? ' — ' + p.t : ''}`);
      out.push({ id: U.uid('b'), type: 'image', img: turlOf(V.wid, p), w: 24, runs: [{ t: '' }] });   // 작은 그림(자리 잡게 좁게 — 문서 창에서 손잡이로 키울 수 있음)
      const meta = [p.s || (p.f ? `${String(p.nm || 'PDF').replace(PDFX, '')} · ${p.pn}쪽` : p.nm || ''), lbn(p.lb), eo && p.ev ? `사건 강도 ${EVN[p.ev - 1]}` : '', imOn() && p.im ? `중요도 ${EVN[p.im - 1]}` : ''].filter(Boolean).join(' · '); if (meta) B('sm2', meta);
      lines(p.y).forEach(x => B('p', x));
      pinsOf(p).forEach((q, i) => { if (q.t || q.d) B('bullet', `핀 ${i + 1}${q.t ? ' — ' + q.t : ''}`); if (q.d && Array.isArray(q.d.blocks)) q.d.blocks.forEach(b => out.push(reid(b))); });   // v9.7 핀 문서는 서식 그대로
      if (p.u) B('callout', `내 글에 쓴다면 — ${p.u.replace(/\n+/g, ' ')}`);
      B('hr', '');
    });
    if (out.length && out[out.length - 1].type === 'hr') out.pop();
    return out;
  }
  const blocksText = bs => bs.map(b => { const t = (b.runs || []).map(x => x.t).join(''); return b.type === 'image' ? '' : b.type === 'hr' ? '—' : b.type === 'h1' || b.type === 'h2' ? `■ ${t}` : b.type === 'h3' ? `▶ ${t}` : b.type === 'bullet' ? `· ${t}` : b.type === 'callout' ? `→ ${t}` : t; }).filter(x => x !== '').join('\n');
  function gatherDoc() {
    const w = S.items[V.wid], L = selPages(); if (!w || !L.length || typeof Docs === 'undefined') return; commit();
    const blocks = gatherBlocks(L), txt = blocksText(blocks), at = Date.now(), id = U.uid('w'), p = Canvas.freeSpot(w.zone, 320, 260), name = `${w.name || '장면 묶음'} — 고른 장면`;
    const v = { blocks, chars: txt.replace(/\s/g, '').length, at };
    tx('고른 장면으로 문서를 만들었어요', put => put('items', id, { kind: 'doc', zone: w.zone, x: p.x, y: p.y, w: 320, h: 260, z: M.topZ(w.zone) + 1, hidden: false, name, prev: txt.split('\n').slice(1).join(' ').slice(0, 160), chars: v.chars, styles: null, at, createdAt: at, by: Store.uid || null }), { quiet: true });
    Docs.seed(id, v); Store.putBody(id, v).catch(() => U.toast('문서 본문을 저장소에 쓰지 못했어요 — 이 화면에는 남아 있어요', 4000));
    const here = hereText(); clearSel(); U.toast(`문서 ‘${name}’을 ${here}에 만들었어요 — ${fmt(L.length)}장의 그림 · 메모 · 핀`, 6000, { label: '열어 보기', fn: () => { close(); Docs.open(id); } });
  }
  // v9.8 내 작품으로(쟁반의 다섯째 카드 · 사전 · 돌아보기) — 고른 장을 이야기존 작품의 영감 카드(글 · 반짝 머리)로 보내고, 장에는 ‘쓴 곳’을 남김(p.us = [{ w: 카드 id, at }] — 지운 카드는 안 보임)
  const usedOf = p => (p && Array.isArray(p.us) ? p.us.filter(u => u && u.w && S.items[u.w] && !S.items[u.w].trashed) : []);
  const usedPath = wid => { const w = S.items[wid], z = w && S.zones[w.zone], t = z && S.tabs[z.tab], pg = t && S.pages[t.page]; return pg ? `${pg.name} › ${typeof Story !== 'undefined' && Story.zName ? Story.zName(z.id) : z.name}` : ''; };
  const zonePath = z => { const t = z && S.tabs[z.tab], pg = t && S.pages[t.page]; return pg ? `${pg.name} › ${typeof Story !== 'undefined' && Story.zName ? Story.zName(z.id) : z.name}` : ''; };
  const mineDest = () => { const d = typeof UI !== 'undefined' && UI.mineTo, z = d && S.zones[d.zone], t = z && S.tabs[z.tab], pg = t && S.pages[t.page]; return pg && M.pageSpace(pg) === 'story' ? z : null; };
  const firstStoryZone = () => { for (const pg of M.pagesIn('story')) for (const t of M.tabsOf(pg.id)) { const z = M.zonesOf(t.id)[0]; if (z) return z; } return null; };
  function mineBlocks(w, b, L) {
    const P = b.pages, out = [], B = (type, t, x) => out.push(Object.assign({ id: U.uid('b'), type, runs: [{ t: String(t || '') }] }, x || {}));
    const lbn = ids => (ids || []).map(id => (typeof Labels !== 'undefined' && Labels.byId(id) ? '#' + Labels.byId(id).n : '')).filter(Boolean).join(' ');
    L.forEach(p => {
      B('h3', p.t || `${P.indexOf(p) + 1}번째 장`);
      out.push({ id: U.uid('b'), type: 'image', img: turlOf(w.id, p), w: 30, runs: [{ t: '' }] });
      B('sm2', [`「${w.name || '장면 묶음'}」 ${P.indexOf(p) + 1}번째 장`, p.s || '', lbn(p.lb)].filter(Boolean).join(' · '));
      lines(p.y).forEach(x => B('p', x));
      pinsOf(p).forEach((q, i) => { if (q.t) B('bullet', `핀 ${i + 1} — ${q.t}`); });
      if (p.u) B('callout', `내 글에 쓴다면 — ${p.u.replace(/\n+/g, ' ')}`);
      B('hr', '');
    });
    if (out.length && out[out.length - 1].type === 'hr') out.pop();
    return out;
  }
  async function sendMine(wid, pids) {
    const w = S.items[wid], b = await load(wid); if (!w || !b || typeof Docs === 'undefined' || typeof MovePick === 'undefined') return null;
    const L = b.pages.filter(p => (pids || []).includes(p.id)); if (!L.length) return null;
    const md = mineDest(), start = md || firstStoryZone();
    if (!start) { U.toast('이야기존에 작품이 아직 없어요 — 위 띠의 [이야기존]에서 작품(소분류)을 먼저 만들어 주세요', 6000); return null; }
    const v = await MovePick.open({ sp: 'story', spaces: false, seed: true, start: start.id, mark: md ? md.id : null, title: `내 작품으로 — 고른 ${fmt(L.length)}장`, text: '이야기존의 어느 작품 · 어느 화(구역)에 영감 카드로 놓을지 골라요. 고른 곳은 이 기기에 기억해 두고 다음에 먼저 보여 줘요.', ok: '여기에 영감 카드로', toLabel: '놓을 곳' });
    if (!v || !v.zone || !S.zones[v.zone]) return null;
    const z = S.zones[v.zone]; if (typeof UI !== 'undefined') { UI.mineTo = { zone: z.id, tab: z.tab }; if (typeof saveUI === 'function') saveUI(); }
    const blocks = mineBlocks(w, b, L), txt = blocksText(blocks), at = Date.now(), id = U.uid('w'), pos = Canvas.freeSpot(z.id, 320, 240);
    const name = (L.length === 1 ? (L[0].t || `${w.name || '장면 묶음'}의 한 장`) : `${w.name || '장면 묶음'} — ${fmt(L.length)}장`).slice(0, 80);
    const doc = { kind: 'text', seed: 1, zone: z.id, x: pos.x, y: pos.y, w: 320, h: 240, z: M.topZ(z.id) + 1, hidden: false, name, body: txt.slice(0, 20000), chars: txt.replace(/\s/g, '').length, at, createdAt: at, by: Store.uid || null, sxf: { w: wid, ps: L.map(p => p.id) } };
    if (typeof Story !== 'undefined') Story.onPlace(doc, z.id);
    tx('내 작품으로 — 영감 카드', put => put('items', id, doc), { quiet: true });
    const bv = { blocks, chars: doc.chars, at }; Docs.seed(id, bv); Store.putBody(id, bv).catch(() => U.toast('영감 카드의 글을 저장소에 쓰지 못했어요 — 이 화면에는 남아 있어요', 4000));
    L.forEach(p => { p.us = usedOf(p).concat({ w: id, at }).slice(-8); }); saveSoon(wid);
    const unmark = () => { const bb = cache.get(wid); if (!bb) return; bb.pages.forEach(p => { if (p.us) { p.us = p.us.filter(u => u.w !== id); if (!p.us.length) delete p.us; } }); saveSoon(wid); if (V && V.wid === wid) { paintMemo(); if (V.view === 'grid') paintGrid(); } document.dispatchEvent(new CustomEvent('shots-mine', { detail: { wid } })); };
    U.toast(`영감 카드를 ‘${usedPath(id)}’에 놓았어요 — ${fmt(L.length)}장 · 그 장에 ‘쓴 곳’이 남아요`, 7000, [{ label: '가서 보기', fn: () => { if (V) close(); if (typeof Dict !== 'undefined') { if (Dict.leave) Dict.leave(); else Dict.close(); } Canvas.goTo(id); } }, { label: '되돌리기', fn: () => { undo(); unmark(); } }]);
    if (V && V.wid === wid) { clearSel(true); paintAll(); }
    document.dispatchEvent(new CustomEvent('shots-mine', { detail: { wid } }));
    return id;
  }
  async function gatherCopy() {
    const L = selPages(); if (!L.length) return; commit(); const txt = blocksText(gatherBlocks(L));
    try { await navigator.clipboard.writeText(txt); U.toast(`고른 ${fmt(L.length)}장의 메모를 글로 복사했어요 — 붙여 넣기만 하면 돼요`, 3600); }
    catch (e) { U.toast('복사하지 못했어요 — 이 기기 브라우저가 막았어요. 문서로 모은 뒤 문서에서 복사해 주세요', 5000); }
  }

  // 메모 — 적는 대로 저장(잠깐 뒤 · 장을 넘길 때 · 닫을 때)
  let commitT = 0;
  function commit() {
    clearTimeout(commitT); commitT = 0; if (!V || !V.body) return; const m = $('.sx-memo', V.root);
    if (V.mv === 'run') { commitRun(m); return; }   // v9.7 [이어진 장면]에서는 이어지는 메모가 쪽 메모를 고침 — 숨은 [이 장] 칸의 옛 글로 덮어쓰지 않게
    if (V.mv === 'pin') { commitPin(m); return; }   // 핀 문서 — 한 줄만(긴 글은 편집기가 제때 저장)
    const p = V.body.pages.find(x => x.id === m.dataset.p); if (!p) return;
    const nv = { t: $('.sx-t', m).value.trim(), y: $('.sx-y', m).value.replace(/\s+$/, ''), u: $('.sx-u', m).value.replace(/\s+$/, ''), s: $('.sx-s', m).value.trim() };
    let pinCh = false;   // v9.6 핀 한 줄 — 줄마다(지금 장의 핀만 · 줄이 그려진 장과 같을 때)
    if ($('.sx-pinl', m).dataset.sig && $('.sx-pinl', m).dataset.sig.startsWith(p.id + '|')) $$('.sx-pr', m).forEach(r => { const q = pinsOf(p).find(x => x.id === r.dataset.q); if (!q) return; const v = $('.sx-pt', r).value.trim(); if ((q.t || '') !== v) { q.t = v; pinCh = true; const pe = $(`.sx-pin[data-q="${CSS.escape(q.id)}"]`, V.root); if (pe) pe.title = v || pe.getAttribute('aria-label'); } });
    if (!pinCh && (p.t || '') === nv.t && (p.y || '') === nv.y && (p.u || '') === nv.u && (p.s || '') === nv.s) return;
    ['t', 'y', 'u', 's'].forEach(k => { if (nv[k]) p[k] = nv[k]; else delete p[k]; }); p.at = Date.now();
    saveSoon(V.wid); if (V.view !== 'grid') { paintStrip(); paintRail(); paintMemo(); }
  }
  // v9.6 이어진 장면의 메모 — 흐름 이름 · 이어서 보니 · 내 글에 쓴다면 + v9.7 이어지는 메모(줄마다 그 쪽의 한 줄 · 왜 좋았나)
  function commitRun(m) {
    const rm = $('.sx-rm', m), rid = rm && rm.dataset.r ? rm.dataset.r.split('|')[0] : '', r = rid ? runsOf(V.body).find(x => x.id === rid) : null; if (!r) return;
    const nv = { t: $('.sx-r1', rm).value.trim(), y: $('.sx-ry', rm).value.replace(/\s+$/, ''), u: $('.sx-ru', rm).value.replace(/\s+$/, '') }; let ch = false;
    if ((r.t || '') !== nv.t || (r.y || '') !== nv.y || (r.u || '') !== nv.u) { ['t', 'y', 'u'].forEach(k => { if (nv[k]) r[k] = nv[k]; else delete r[k]; }); r.at = Date.now(); ch = true; }
    $$('.sx-rc', rm).forEach(li => { const x = V.body.pages.find(q => q.id === li.dataset.p); if (!x) return; const t = $('.sx-rc1', li).value.trim(), y = $('.sx-rcy', li).value.replace(/\s+$/, ''); if ((x.t || '') === t && (x.y || '') === y) return; if (t) x.t = t; else delete x.t; if (y) x.y = y; else delete x.y; x.at = Date.now(); ch = true; });
    if (!ch) return;
    saveSoon(V.wid); if (V.view !== 'grid') { paintStrip(); paintRail(); paintRunUI(); }
  }
  // v9.2 창 크기 — 이 기기 UI.sxWin { w, h, max } · 메모 칸 폭 UI.sxMw
  function winApply(root) {
    const u = winUI(), sx = $('.sx', root), mw = typeof UI !== 'undefined' && UI.sxMw;
    root.classList.toggle('max', !!u.max); sx.classList.toggle('max', !!u.max);
    ['w', 'h'].forEach(k => { if (u[k]) root.style.setProperty('--sx' + k, u[k] + 'px'); else root.style.removeProperty('--sx' + k); });
    if (mw) root.style.setProperty('--sxmw', mw + 'px'); else root.style.removeProperty('--sxmw');
    { const pw = typeof UI !== 'undefined' && UI.sxPw; if (pw) root.style.setProperty('--sxpw', pw + 'px'); else root.style.removeProperty('--sxpw'); }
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
  function go(i) { if (!V || !V.body) return; const n = V.body.pages.length; if (!n) return; commit(); if (V.pd) closePinDoc(true); const r0 = runOf(curPage()); V.i = Math.max(0, Math.min(n - 1, i)); if (V.pinArm) armPin(false); if (V.mv === 'run' && runOf(curPage()) !== r0) V.mv = 'page'; paintTop(); paintStage(); paintMemo(); paintStrip(); paintRail(); paintRunUI(); }   // v9.6 같은 흐름 안에서 넘기면 흐름 메모 그대로
  function step(d, toEnd) { const L = shown(), p = curPage(), k = L.indexOf(p), q = L[k + d]; if (!q) return; go(V.body.pages.indexOf(q)); if (toEnd) { const pg = $('.sx-pg', V.root); pg.scrollTop = pg.scrollHeight; fadeY(pg); } }   // toEnd = 앞 장의 끝부터(거꾸로 굴려 읽을 때)
  function setView(v) { if (!V || V.view === v) return; commit(); if (V.pd) closePinDoc(true); if (V.view === 'grid') gridSave(); else V.seen = true; const back = V.fromGrid; V.view = v; V.sig = ''; V.rsig = ''; if (v === 'grid') V.fromGrid = false; paintAll(); if (v === 'grid') gridRestore(back); }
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
    const shared = !!p.f && body.pages.some(x => x !== p && x.f === p.f && relOf(wid, x) === relOf(wid, p));   // v9.1 같은 PDF의 다른 장이 남아 있으면 PDF 파일은 그대로
    commit(); if (V.pd) closePinDoc(true); body.pages.splice(at, 1); if (V.i >= body.pages.length) V.i = Math.max(0, body.pages.length - 1); V.sel.delete(p.id);
    goneLater(wid, p.id, keys, [shared ? null : relOf(wid, p), trelOf(wid, p)]);   // v9.6 다른 묶음(골라 모은 곳 · 임자)이 아직 쓰면 정리 표에 올리지 않음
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
    const t = ev.target, inEd = !!(t && t.closest && t.closest('.edoc')), typing = !!(t && t.matches && t.matches('input:not([type=range]), textarea')) || inEd || !!(t && t.isContentEditable);   // v9.7 핀 문서(편집기) 안에서도 글 쓰는 중
    if (V.view === 'grid' && ev.altKey && !V.lf && !(imOn() && V.imm === 'gather') && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) {
      ev.preventDefault();   // v9.2.1 브라우저의 Alt+← (뒤로 가기)로 새지 않게
      const c = (document.activeElement && document.activeElement.closest && document.activeElement.closest('.sx-gc')) || $(`.sx-gc[data-p="${CSS.escape((curPage() || {}).id || '')}"]`, V.root); if (!c) return;
      const P = V.body.pages, k = P.findIndex(x => x.id === c.dataset.p), d = ev.key === 'ArrowRight' ? 1 : -1, nb = P[k + d];
      if (nb && moveTo(c.dataset.p, nb.id, d > 0)) { const f = $(`.sx-gc[data-p="${CSS.escape(c.dataset.p)}"]`, V.root); if (f) f.focus({ preventScroll: false }); }
      return;
    }
    if (ev.key === 'Escape') { if (ev.isComposing || ev.keyCode === 229) return; if (inEd && (document.querySelector('.slash, body > .pick') || t.closest('.edoc').matches('.selmode, .xsel'))) return;   /* 편집기의 메뉴 · 고른 블록부터 — 편집기가 닫음 */
      ev.preventDefault(); ev.stopPropagation(); if (typing) { if (t.blur) t.blur(); $('.sx', V.root).focus({ preventScroll: true }); } else if (V.pinArm) armPin(false); else if (V.pd) closePinDoc(); else if (V.trTo) { V.trTo = false; paintSel(); } else if (V.sel.size || V.pick) clearSel(); else if (V.big) setBig(false); else if (V.fromGrid && V.view !== 'grid') backToGrid(); else close(); return; }   // 한 겹씩 — 칸에서 나오기 → 핀 꽂기 그만 · 고르기 그만(v9.6) → 크게 보기 닫기(작가 12/19 10:22) → 창 닫기 · 바깥을 눌러서는 크게 보기가 안 닫힘
    if (!typing && (ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && (ev.key || '').toLowerCase() === 'a' && V.body && V.body.pages.length && !V.big) { ev.preventDefault(); selectAll(); return; }   // v9.6 Ctrl+A = 보이는 장 전부 고르기
    if (typing || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (V.view === 'grid') return;
    if (imOn() && ev.shiftKey && /^Digit[1-5]$/.test(ev.code || '')) { ev.preventDefault(); setIm(+ev.code.slice(5)); return; }   // v9.7.1 중요도 — Shift+숫자(다시 누르면 지움)
    if (evOn() && /^[1-5]$/.test(ev.key)) { ev.preventDefault(); setEv(+ev.key); return; }   // v9.6 사건 강도 — 숫자 키(다시 누르면 지움)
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
      if (t.closest('.sx-dback')) { if (typeof Dict !== 'undefined' && Dict.backLabel && Dict.backLabel()) Dict.back(); else if (typeof Book !== 'undefined' && Book.back) Book.back(); return; }   // v9.9 책에서 왔으면 책으로
      if (t.closest('.sx-back')) { backToGrid(); return; }
      if (t.closest('.sx-max')) { winSet({ max: !winUI().max }); return; }
      { const fb = t.closest('.sx-wfit button'); if (fb) { const w = S.items[V.wid]; if (w && (fb.dataset.f === 'width') !== (w.fit === 'width')) { const nw = Object.assign({}, w); if (fb.dataset.f === 'width') nw.fit = 'width'; else delete nw.fit; Store.write('items', w.id, nw); } paintTop(); paintStage(); $('.sx-pg', V.root).scrollTop = 0; return; } }
      if (t.closest('.sx-lbf')) { if (typeof Labels !== 'undefined') lfMenu(t.closest('.sx-lbf')); return; }
      if (t.closest('.sx-ord')) { ordMenu(t.closest('.sx-ord')); return; }
      // v9.6 고르기 · 이어진 장면 · 사건 강도 · 핀
      if (t.closest('.sx-pick')) { V.pick = !V.pick; if (!V.pick) { V.sel.clear(); V.selA = null; } paintGrid(); paintSel(); return; }
      if (t.closest('.sx-sx')) { clearSel(); return; }
      if (t.closest('.sx-sall')) { selectAll(); return; }
      { const ac = t.closest('.sx-act'); if (ac) { if (!ac.disabled) trayAct(ac.dataset.a); return; } }   // v9.7 쟁반의 그림 카드
      { const tg = t.closest('.sx-tgt'); if (tg) { gatherTo(tg.dataset.w); return; } }
      if (t.closest('.sx-trback')) { V.trTo = false; paintSel(); return; }
      if (t.closest('.sx-trcopy')) { gatherCopy(); return; }
      { const mb = t.closest('.sx-rsw button'); if (mb) { setMv(mb.dataset.mv); return; } }
      if (t.closest('.sx-rpill')) { setMv(V.mv === 'run' ? 'page' : 'run'); return; }
      if (t.closest('.sx-runx')) { unbindRun(); return; }
      { const rc = t.closest('.sx-rcb'); if (rc) { const i = V.body.pages.findIndex(x => x.id === rc.closest('.sx-rc').dataset.p); if (i >= 0) go(i); return; } }
      { const x = t.closest('.sx-rlbs .lbx'); if (x) { runLbToggle(x.closest('.lbc').dataset.l, false); return; } }
      { const a = t.closest('.sx-rlbadd') || t.closest('.sx-rlbs .lbc'); if (a && typeof Labels !== 'undefined') { Labels.pick(a, () => (runOf(curPage()) || {}).lb || [], runLbToggle, null, () => V && $('.sx-rlbadd', V.root)); return; } }
      { const ub = t.closest('.sx-usb'); if (ub) { const id = ub.dataset.w; if (S.items[id]) { close(); Canvas.goTo(id); } return; } }
      if (t.closest('.sx-wtt')) { setImMode(!imOn()); return; }
      { const ib = t.closest('.sx-wts button'); if (ib) { setIm(+ib.dataset.i); return; } }
      { const gb = t.closest('.sx-gbs button'); if (gb) { const n = +gb.dataset.i; if (V.imf.has(n)) V.imf.delete(n); else V.imf.add(n); paintGrid(); return; } }
      if (t.closest('.sx-gball')) { V.imf.clear(); paintGrid(); return; }
      { const gm = t.closest('.sx-gbm button'); if (gm) { V.imm = gm.dataset.m === 'gather' ? 'gather' : 'dim'; if (typeof UI !== 'undefined') { UI.sxImm = V.imm; if (typeof saveUI === 'function') saveUI(); } paintGrid(); return; } }
      if (t.closest('.sx-yx')) { V.yx = !V.yx; if (typeof UI !== 'undefined') { UI.sxYx = V.yx ? 1 : 0; if (typeof saveUI === 'function') saveUI(); } const ta = $('.sx-y', V.root); grow(ta); if (!V.yx) ta.scrollTop = 0; return; }
      { const rx = t.closest('.sx-rcx'); if (rx) { const li = rx.closest('.sx-rc'), id = li && li.dataset.p; if (id) { if (V.rx.has(id)) V.rx.delete(id); else V.rx.add(id); const ta = $('.sx-rcy', li); grow(ta); if (!V.rx.has(id)) ta.scrollTop = 0; } return; } }
      if (t.closest('.sx-evt')) { setEvMode(!evOn()); return; }
      { const eb = t.closest('.sx-evs button'); if (eb) { setEv(+eb.dataset.e); return; } }
      if (t.closest('.sx-pinadd')) { armPin(!V.pinArm); return; }
      { const pb = t.closest('.sx-pb'); if (pb) { flashPin(pb.closest('.sx-pr').dataset.q); return; } }
      { const px = t.closest('.sx-px'); if (px) { delPin(px.closest('.sx-pr').dataset.q); return; } }
      { const po = t.closest('.sx-pdo, .sx-pdv'); if (po) { openPinDoc(po.closest('.sx-pr').dataset.q); return; } }   // v9.7 핀 문서
      if (t.closest('.sx-pdback')) { closePinDoc(); return; }
      { const tb = t.closest('.sx-pdbar [data-tool]'); if (tb) { if (V.pd && V.pd.ed) { try { V.pd.ed.tool(tb.dataset.tool, tb); } catch (e) { console.warn('tool', e); } requestAnimationFrame(pinBarPaint); } return; } }
      if (t.closest('.sx-pded') && V.pd && V.pd.ed && !t.closest('.edoc')) { V.pd.ed.focusEnd(); return; }   // 글 아래 빈 곳 = 끝 줄에 커서
      if (t.closest('.sx-pin')) return;   // 눌러 반짝 · 끌어 옮기기는 pointerdown에서
      if (V.pinArm && t.closest('.sx-im')) { addPin(pinAt(ev.clientX, ev.clientY)); return; }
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
      const th = t.closest('.sx-th, .sx-gc, .sx-rth'); if (th) {
        if (!th.classList.contains('sx-rth') && (ev.shiftKey || ev.ctrlKey || ev.metaKey || (V.pick && V.view === 'grid')) && selClick(th.dataset.p, ev)) return;   // v9.6 Shift = 이어서 · Ctrl = 하나씩 · 한눈에 [고르기]
        if (V.sel.size) clearSel();
        const i = V.body.pages.findIndex(x => x.id === th.dataset.p); if (i >= 0) { if (V.view === 'grid') { gridSave(); V.view = 'flip'; V.fromGrid = true; V.sig = ''; V.rsig = ''; V.i = i; paintAll(); } else go(i); } return; }
      if (t.closest('.sx-st')) { const p = curPage(); if (p) { if (p.st) delete p.st; else p.st = 1; saveSoon(V.wid); paintMemo(); paintStrip(); } return; }
      if (t.closest('.sx-open')) { const p = curPage(); if (p) window.open(urlOf(V.wid, p) + (p.f ? '#page=' + p.pn : ''), '_blank', 'noopener'); return; }
      if (t.closest('.sx-del')) { delPage(); return; }
      if (t.closest('.sx-im') && !V.big) setBig(true);
    });
    root.addEventListener('mouseup', ev => { if (ev.button === 3 && V && V.fromGrid && V.view !== 'grid') { ev.preventDefault(); backToGrid(); } });   // v9.4 마우스 옆 ‘뒤로’ 단추 = 한눈에로(브라우저 뒤로 가기로 새지 않게)
    root.addEventListener('dblclick', ev => { const pn = ev.target.closest('.sx-pin'); if (pn) { openPinDoc(pn.dataset.q); return; }   /* v9.7 핀을 두 번 누르면 핀 문서 */ if (ev.target.closest('.sx-name')) rename(); else if (ev.target.closest('.sx-top') && !ev.target.closest('button, .seg, input')) winSet({ max: !winUI().max }); });   // 머리 줄 두 번 = 창 크게 / 원래대로
    root.addEventListener('input', ev => {
      const t = ev.target;
      if (t.matches && t.matches('.sx-zr')) { const z = V && V.zs; if (z) setS(z.min * Math.pow(z.max / z.min, (+t.value || 0) / 1000)); return; }
      if (!t.closest('.sx-memo')) return; if (t.tagName === 'TEXTAREA') grow(t); clearTimeout(commitT); commitT = setTimeout(commit, 800);
    });
    root.addEventListener('focusout', ev => { if (ev.target.closest && ev.target.closest('.sx-memo')) commit(); });
    root.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229 && ev.target.matches && ev.target.matches('.sx-t, .sx-s, .sx-pt, .sx-r1, .sx-rc1, .sx-pd1')) { ev.preventDefault(); const c = ev.target.classList; if (c.contains('sx-pd1')) { if (V && V.pd && V.pd.ed) V.pd.ed.focus(); return; } const nx = c.contains('sx-t') ? $('.sx-y', root) : c.contains('sx-rc1') ? $('.sx-rcy', ev.target.closest('.sx-rc')) : null; if (nx) nx.focus(); else ev.target.blur(); } });
    // v9.7 핀 문서 — 서식 단추를 누르는 동안 본문의 고른 글자 · 커서를 잃지 않게 · 커서가 옮겨 가면 단추의 눌림 표시도
    ['pointerdown', 'mousedown'].forEach(tp => root.addEventListener(tp, ev => { if (ev.target.closest && ev.target.closest('.sx-pdbar [data-tool]')) ev.preventDefault(); }));
    ['keyup', 'pointerup'].forEach(tp => root.addEventListener(tp, ev => { if (V && V.pd && ev.target.closest && ev.target.closest('.sx-pded')) requestAnimationFrame(pinBarPaint); }));
    { const ptb = $('.sx-pdbar .wr-tools', root); ptb.addEventListener('wheel', ev => { if (ptb.scrollWidth <= ptb.clientWidth + 1) return; const d = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY; if (!d) return; ev.preventDefault(); ptb.scrollLeft += d * 0.6; }, { passive: false }); ptb.addEventListener('scroll', pinBarPaint, { passive: true }); }
    // v9.7 이어지는 메모 — 어느 쪽의 줄에 들어가면 그림도 그 쪽으로
    root.addEventListener('focusin', ev => { const li = ev.target.closest && ev.target.closest('.sx-rc'); if (!li || !V || !V.body) return; const i = V.body.pages.findIndex(x => x.id === li.dataset.p); if (i >= 0 && i !== V.i) go(i); });
    // v9.6 핀 — 눌러서 반짝 · 끌어서 옮기기(그림 안에서만) · 그림 우클릭 = 이 자리에 핀 · 줄에 손을 올리면 그 핀이 진해짐
    root.addEventListener('pointerdown', ev => {
      const pe = ev.target.closest && ev.target.closest('.sx-pin'); if (!pe || ev.button !== 0 || !V) return;
      ev.stopPropagation(); ev.preventDefault();
      const p = curPage(), q = pinsOf(p).find(x => x.id === pe.dataset.q), im = $('.sx-im', V.root); if (!q || !im) return;
      const r = im.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY, ox = x0 - (r.left + q.x * r.width), oy = y0 - (r.top + q.y * r.height); let moved = false, nx = q.x, ny = q.y;   // 잡은 자리와 핀 끝의 거리는 그대로(끝이 손으로 튀지 않게)
      try { pe.setPointerCapture(ev.pointerId); } catch (e) { /* */ }
      const mv = e => { if (!moved && Math.hypot(e.clientX - x0, e.clientY - y0) < 4) return; moved = true; pe.classList.add('drag'); nx = Math.max(0, Math.min(1, (e.clientX - ox - r.left) / r.width)); ny = Math.max(0, Math.min(1, (e.clientY - oy - r.top) / r.height)); pe.style.left = (nx * 100).toFixed(3) + '%'; pe.style.top = (ny * 100).toFixed(3) + '%'; };
      const up = e => { pe.removeEventListener('pointermove', mv); pe.removeEventListener('pointerup', up); pe.removeEventListener('pointercancel', up); pe.classList.remove('drag'); if (!V) return;
        if (moved && e.type !== 'pointercancel') { commit(); q.x = +nx.toFixed(4); q.y = +ny.toFixed(4); p.at = Date.now(); saveSoon(V.wid); paintPins(); } else if (!moved) { if (V.pd) { if (V.pd.qid !== q.id) openPinDoc(q.id); else flashPin(q.id); } else { flashPin(q.id); focusPinRow(q.id); } } };   // v9.7 핀 문서를 쓰는 중이면 누른 핀의 문서로
      pe.addEventListener('pointermove', mv); pe.addEventListener('pointerup', up); pe.addEventListener('pointercancel', up);
    }, true);
    root.addEventListener('contextmenu', ev => {
      const im = ev.target.closest && ev.target.closest('.sx-im'); if (!im || !V || V.view === 'grid') return; ev.preventDefault(); ev.stopPropagation();
      const pt = pinAt(ev.clientX, ev.clientY); if (!pt) return;
      U.menu([{ header: '이 자리에' }, { id: 'pin', label: '핀 꽂기', icon: 'qpin', hint: '한 줄 메모' }], ev.clientX, ev.clientY).then(r => { if (r === 'pin' && V) addPin(pt); });
    });
    root.addEventListener('pointerover', ev => { const r = ev.target.closest && ev.target.closest('.sx-pr'); hotPin(r ? r.dataset.q : null, !!r); preRun(!!(ev.target.closest && ev.target.closest('.sx-act[data-a="run"]'))); });
    root.addEventListener('focusin', ev => { if (ev.target.closest && ev.target.closest('.sx-tray')) preRun(!!ev.target.closest('.sx-act[data-a="run"]')); });
    root.addEventListener('focusin', ev => { const r = ev.target.closest && ev.target.closest('.sx-pr'); if (r) hotPin(r.dataset.q, true); });
    root.addEventListener('focusout', ev => { if (ev.target.closest && ev.target.closest('.sx-pr')) hotPin(null, false); });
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
      if (!V || !V.big || ev.button !== 0 || ev.pointerType === 'touch' || V.pinArm || (ev.target.closest && ev.target.closest('.sx-pin'))) return;   // v9.6 핀 꽂는 중 · 핀 위에서는 그림을 끌지 않음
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
      const pd = $('.sx-mid', root).classList.contains('pdw'), cv = pd ? '--sxpw' : '--sxmw', lo = pd ? 360 : 280, hi = pd ? 0.7 : 0.5;   // v9.7.1 핀 문서를 쓰는 동안의 폭은 따로(창의 70%까지 · UI.sxPw)
      try { dv.setPointerCapture(ev.pointerId); } catch (e) { /* */ } root.classList.add('sizing');
      const mv = e => { mw = Math.round(Math.max(lo, Math.min(Math.max(lo + 20, mid.width * hi), m0 - (e.clientX - x0)))); root.style.setProperty(cv, mw + 'px'); };
      const up = () => { root.classList.remove('sizing'); dv.removeEventListener('pointermove', mv); dv.removeEventListener('pointerup', up); dv.removeEventListener('pointercancel', up); if (typeof UI !== 'undefined') { UI[pd ? 'sxPw' : 'sxMw'] = mw; if (typeof saveUI === 'function') saveUI(); } };
      dv.addEventListener('pointermove', mv); dv.addEventListener('pointerup', up); dv.addEventListener('pointercancel', up);
    });
    // 한눈에 — 끌어서 장 차례 바꾸기(전부를 볼 때만 · 손가락은 굴리기 그대로)
    { const g = $('.sx-grid', root); let gd = null;
      g.addEventListener('pointerdown', ev => { const c = ev.target.closest('.sx-gc'); if (!c || ev.button !== 0 || ev.pointerType === 'touch' || !V || V.lf || (imOn() && V.imm === 'gather')) return; gd = { c, x0: ev.clientX, y0: ev.clientY, pid: ev.pointerId, on: false }; });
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
    $('.sx-memo', root).addEventListener('scroll', ev => { const t = ev.target; if (t && t.classList && t.classList.contains('cap')) fadeY(t); }, { passive: true, capture: true });   // v9.7.1 접어 둔 ‘왜 좋았나’
    pgEl.addEventListener('scroll', () => { const p = V && curPage(); if (p && p.f) pdfPaint(); }, { passive: true });   // 키운 PDF를 굴리면 보이는 곳을 선명하게
    if (typeof ResizeObserver !== 'undefined') { V.ro = new ResizeObserver(() => { if (V && V.body && V.view !== 'grid') { fit(); fadeX($('.sx-ths', root)); paintRail(); } if (V && V.body && (V.sel.size || V.pick)) paintSel(); }); V.ro.observe($('.sx-stage', root)); }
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
    for (const r of rels) { if (await usedElsewhere(r, wid)) continue; try { await Store.delFile(r); } catch (e) { /* 없으면 넘어감 */ } }   // v9.6 골라 모은 다른 묶음 · 임자가 아직 쓰는 파일은 남김
    cache.delete(wid); await Store.delBody(wid);
  }
  window.addEventListener('pagehide', () => { if (V) { commit(); flush(V.wid); } });
  window.addEventListener('beforeunload', ev => { if (jobs.size) { ev.preventDefault(); ev.returnValue = ''; } });   // 올리는 중에 닫으려 하면 브라우저가 한 번 물음

  return { create, fill, paint, open, close, addFiles, addDirs, addPdfs, dirsOf, purge, countText, subText, coverUrl, mini, isShots, isPdf, takesPdf, guide, Zip, get uploading() { return jobs.size; }, get view() { return V; }, load, save: saveSoon, turl: turlOf, url: urlOf, noted, pinsOf, pinText: pinDocText, sendMine, usedOf, usedPath, dayText };
})();
