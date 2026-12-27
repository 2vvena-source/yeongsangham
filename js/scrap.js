/* ============================================================
   scrap.js · 스크랩존(v2.6) — 영상함 옆의 두 번째 분야(위 띠 ‘스크랩존’ 탭). 차례 · 탭 · 구역 · 위젯 · 보기는 영상함 그대로(따로 쓰는 차례).
     여기는 스크랩존에만 있는 위젯 둘과 붙여넣기 읽기:
       링크(kind 'link') — 크기에 따라 모양이 바뀐다(작가 물음 8-2 ③): 낮으면 한 줄(사이트 그림 · 제목 · 주소) · 조금 키우면 + 메모 · 크게 두면 카드(대표 그림).
         마우스를 올리면 전체 제목 · 주소 · 메모가 이름표로(작가 12/8 12:01 ‘호버했을 때 풀 사이트명’). 구글 드라이브 · 문서 · 시트 · PDF는 종류 표.
       그림(kind 'image') — 붙여넣거나 끌어 놓으면 긴 변 1600px 안으로 줄여(JPEG) 함의 ‘blobs’ 칸에 따로 저장(물음 8-3 ①). 누르면 크게.
       파일(kind 'file', v2.7) — 그 밖의 파일은 원본 그대로 파일 저장소(Storage)에 올리고 받는 주소를 위젯에(물음 8-3 ②). 모양은 링크와 같음. 아래 ‘파일’ 절.
     붙여넣기 · 끌어 놓기: 그림 파일 · 담기 단추 꾸러미(아무 사이트 — 제목 · 설명 · 대표 그림) · 웹 페이지에서 복사한 링크(html의 <a> — 글자가 제목) ·
       [제목](주소) · 윗줄이 제목인 주소 · 그냥 주소 · 유튜브 주소(→ 영상 위젯). 링크가 없는 글은 메모(글 위젯)로.
     모양 이름은 앱 부품(.wbw · .fhead · .vb-th · .vb-note · .vb-memo) 그대로 — 스크랩존만의 것(.k-link · .f-row/.f-memo/.f-card · .vb-tip · .vb-lb)은 vbox.css.
   ============================================================ */
const Scrap = (() => {
  const { $, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const ROW_H = 40, CARD_H = 168, MAX_SIDE = 1600, MAX_DATA = 900000;

  /* ---------- 주소 ---------- */
  const okUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; } };
  const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const hue = s => { let h = 0; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  // 구글 드라이브 · 문서 종류(주소만 보고) → { k, label, badge, color, name }
  function fileOf(u) {
    let x; try { x = new URL(u); } catch (e) { return null; }
    const h = x.hostname, p = x.pathname;
    if (h === 'docs.google.com') {
      if (/^\/document\//.test(p)) return { k: 'doc', label: '구글 문서', badge: 'DOC', color: '#2B6CD8' };
      if (/^\/spreadsheets\//.test(p)) return { k: 'sheet', label: '구글 시트', badge: 'XLS', color: '#1E8E3E' };
      if (/^\/presentation\//.test(p)) return { k: 'slide', label: '구글 슬라이드', badge: 'PPT', color: '#E8A400' };
      if (/^\/forms\//.test(p)) return { k: 'form', label: '구글 설문', badge: 'FRM', color: '#7248B9' };
    }
    if (h === 'drive.google.com') { if (/\/folders\//.test(p)) return { k: 'folder', label: '구글 드라이브 폴더', badge: 'DIR', color: '#5F6368' }; return { k: 'drive', label: '구글 드라이브 파일', badge: 'FILE', color: '#1A73E8' }; }
    if (/\.pdf$/i.test(p)) return { k: 'pdf', label: 'PDF', badge: 'PDF', color: '#D9534F' };
    return null;
  }
  // 제목이 없을 때 주소에서 읽을 만한 이름: 마지막 길 조각(글자가 있으면) — 사이트
  function titleOf(u) {
    const f = fileOf(u); if (f) return f.label;
    let x; try { x = new URL(u); } catch (e) { return u; }
    const host = x.hostname.replace(/^www\./, '');
    const segs = x.pathname.split('/').filter(Boolean); let last = segs[segs.length - 1] || '';
    try { last = decodeURIComponent(last); } catch (e) { /* */ }
    last = last.replace(/\.(html?|php|aspx?)$/i, '').replace(/[-_+]+/g, ' ').trim();
    if (last && /[A-Za-z가-힣]/.test(last) && last.length <= 80 && !/^[0-9a-f]{16,}$/i.test(last)) return `${last} — ${host}`;
    return host || u;
  }
  const title = w => (w.title || '').trim() || titleOf(w.url || '');

  /* ---------- 사이트 그림 · 종류 표 ---------- */
  function iconHtml(w) {
    const f = fileOf(w.url || '');
    if (f) return `<span class="vb-fbadge" style="--fc:${f.color}">${f.badge}</span>`;
    const host = hostOf(w.url || ''); const letter = (host.replace(/^(m|mobile)\./, '')[0] || '?').toUpperCase();
    let raw = ''; try { raw = new URL(w.url).hostname; } catch (e) { /* */ }   // 사이트 그림은 주소의 호스트 그대로(www 포함 — www 없는 쪽은 안 열리는 곳이 많다)
    const src = w.icon && okUrl(w.icon) ? w.icon : (raw ? `https://${raw}/favicon.ico` : '');
    return `<span class="vb-fav" style="--fh:${hue(host)}" data-l="${esc(letter)}">${src ? `<img src="${esc(src)}" alt="" referrerpolicy="no-referrer" draggable="false">` : ''}</span>`;
  }
  // 사이트 그림이 안 열리면 첫 글자 표(색은 사이트마다)
  function wireIcon(root) { root.querySelectorAll('.vb-fav img').forEach(im => { if (im._w) return; im._w = true; const bad = () => { if (!im.isConnected && !im.parentElement) return; const s = im.parentElement; if (s) s.classList.add('none'); im.remove(); }; im.addEventListener('error', bad); if (im.complete && !im.naturalWidth && im.src) bad(); else setTimeout(() => { if (!im.naturalWidth) bad(); }, 4000); }); }   // 4초 안에 안 오면 첫 글자 표

  /* ---------- 링크 위젯 ---------- */
  // 카드의 위 칸: 대표 그림(담기 단추가 가져온 것) — 없거나 안 열리면 사이트 색 바탕 + 사이트 그림 · 이름
  const banner = (w, host, f) => `<span class="vb-lban" style="--vh:${hue(host)}">${iconHtml(w)}<b>${esc(f ? f.label : host)}</b></span>`;
  function lthHtml(w) { const host = hostOf(w.url || ''), f = fileOf(w.url || ''); return w.image && okUrl(w.image) ? `<img src="${esc(w.image)}" alt="" decoding="async" referrerpolicy="no-referrer">` : banner(w, host, f); }
  function wireLth(th, w) { const im = th.querySelector(':scope > img'); if (im && !im._w) { im._w = true; im.addEventListener('error', () => { const host = hostOf(w.url || ''); th.innerHTML = banner(w, host, fileOf(w.url || '')); wireIcon(th); }); } wireIcon(th); }
  const formOf = h => (h < 64 ? 'row' : h < CARD_H ? 'memo' : 'card');
  function reform(e, h) { const f = formOf(h); ['row', 'memo', 'card'].forEach(k => e.classList.toggle('f-' + k, k === f)); }
  function fillLink(e, w, wireText) {
    const body = $('.wbw-b', e); body.innerHTML = '';
    const th = el(`<a class="vb-th vb-lth" target="_blank" rel="noopener" draggable="false" title="열기(새 탭)"></a>`); body.appendChild(th);
    const note = el(`<div class="vb-note"><div class="vb-memo" contenteditable="plaintext-only" spellcheck="false" aria-label="메모" data-ph="메모 — 누르면 여기에 써요"></div><div class="vb-meta"><span class="vb-ch"></span></div></div>`); body.appendChild(note);
    const memo = $('.vb-memo', note); memo.textContent = w.memo || ''; wireText(e, memo, w.id, 'memo');
    note.appendChild(Memo.winBtn(w.id));   // v5.1 메모 칸 오른쪽 위 ‘창으로’(마우스를 올리면) — 보기 창에서 서식 · 크게
    th.addEventListener('dragstart', ev => ev.preventDefault());
    e.dataset.sig = '';
  }
  function paintLink(e, w) {
    reform(e, w.h || ROW_H);
    const sig = JSON.stringify([w.url, w.title, w.image, w.icon, w.memo, w.desc, w.mat || 0]); if (e.dataset.sig === sig) return; e.dataset.sig = sig;   // v5.1 mat = 서식 있는 메모의 때
    const host = hostOf(w.url || ''), f = fileOf(w.url || '');
    const ico = $('.wbw-ic', e); if (ico) { ico.innerHTML = iconHtml(w); wireIcon(ico); }
    const hs = $('.vb-lhost', e); if (hs) hs.textContent = f ? f.label.replace(/^구글 /, '') : host;
    const th = $('.vb-lth', e); if (th) { th.href = w.url || '#'; th.innerHTML = lthHtml(w); wireLth(th, w); }
    const ch = $('.vb-ch', e); if (ch) ch.textContent = f ? `${f.label} · ${host}` : host;
    const memo = $('.vb-memo', e); if (memo) Memo.paint(memo, w);   // v5.1 서식 있는 메모는 서식 그대로(읽기만 — 누르면 창) · 없으면 전처럼 글(쓰는 중이면 그대로)
  }
  function newLink(entry, zone, pos, free) {   // entry: { url, title, desc, image, icon } → 위젯 문서
    const big = !!(entry.image && okUrl(entry.image));
    const w = 300, h = big ? 268 : ROW_H; const p = pos || free(zone, w, h);
    return { kind: 'link', zone, x: p.x, y: p.y, w, h, z: M.topZ(zone) + 1, hidden: false, url: entry.url, title: (entry.title || '').slice(0, 300), desc: (entry.desc || '').slice(0, 500), image: big ? entry.image : '', icon: entry.icon && okUrl(entry.icon) ? entry.icon : '', memo: '', createdAt: Date.now(), by: Store.uid || null };
  }

  /* ---------- 마우스를 올리면 이름표(전체 제목 · 주소 · 메모) ---------- */
  let tip = null, tipT = 0, tipFor = null;
  function hideTip() { clearTimeout(tipT); tipT = 0; tipFor = null; if (tip) tip.classList.remove('on'); }
  function showTip(e, id) {
    const w = S.items[id]; if (!w || !e.isConnected || e.classList.contains('moving') || e.classList.contains('sizing') || document.body.classList.contains('vb-dragging')) return;
    if (!tip) { tip = el('<div class="vb-tip" role="tooltip"></div>'); document.body.appendChild(tip); }
    const f = fileOf(w.url || ''); const memo = (w.memo || '').trim();
    tip.innerHTML = `<b>${esc(title(w))}</b>${w.desc ? `<p>${esc(w.desc)}</p>` : ''}<span class="u">${esc(w.url || '')}</span>${memo ? `<span class="m">${esc(memo)}</span>` : ''}<span class="h">${f ? esc(f.label) + ' · ' : ''}↗ 열기 · 끌어서 옮기기 · 두 번 누르면 제목</span>`;
    if (w.kind === 'file') {   // v2.7 파일: 이름 · 종류 · 크기 · 올린 날 · 메모
      const k = fileKind(w), st = fileState(w), d = w.createdAt ? new Date(w.createdAt) : null;
      tip.innerHTML = `<b>${esc(w.name || '파일')}</b><span class="u">${esc(k.label)} · ${esc(sizeText(w.size))}${d ? ` · ${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()} 올림` : ''}</span>${memo ? `<span class="m">${esc(memo)}</span>` : ''}<span class="h">${st === 'ok' ? '↗ 열기(새 탭) · ' : esc(metaText(w, st)) + ' · '}끌어서 옮기기 · 두 번 누르면 이름</span>`;
    }
    tip.classList.add('on'); tipFor = id;
    placeTip(e);
  }
  // 이름표 자리 — 머리 줄 아래(모자라면 위). v5.1 손이 메모 칸 위에 있으면 위젯 밖(위 · 모자라면 아래)에 — 메모와 오른쪽 위 ‘창으로’ 단추를 가리지 않게
  function placeTip(e) {
    if (!tip) return;
    const r = ($('.wbw-h', e) || e).getBoundingClientRect(), tw = Math.min(420, Math.max(240, r.width + 40));
    tip.style.width = tw + 'px';
    const x = Math.min(Math.max(8, r.left), innerWidth - tw - 8), th = tip.offsetHeight;
    let y = null;
    if (e._tipNote) { const R = e.getBoundingClientRect(); y = R.top - th - 6; if (y < 8) { y = R.bottom + 6; if (y + th > innerHeight - 8) y = null; } }
    if (y === null) { y = r.bottom + 6; if (y + th > innerHeight - 8) y = Math.max(8, r.top - th - 6); }
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function wireTip(e, id) {
    const over = ev => { const t = ev.type === 'pointerenter' ? document.elementFromPoint(ev.clientX, ev.clientY) : ev.target; return !!(t && t.closest && t.closest('.vb-note')); };   // pointerenter의 target은 위젯 자신 — 손 아래 것을 봄
    e.addEventListener('pointerenter', ev => { if (ev.pointerType === 'touch') return; e._tipNote = over(ev); clearTimeout(tipT); tipT = setTimeout(() => showTip(e, id), 380); });
    e.addEventListener('pointermove', ev => { if (ev.pointerType === 'touch') return; const on = over(ev); if (on === !!e._tipNote) return; e._tipNote = on; if (tipFor === id && tip && tip.classList.contains('on')) placeTip(e); }, { passive: true });   // v5.1
    e.addEventListener('pointerleave', hideTip);
    e.addEventListener('pointerdown', hideTip, true);
  }
  document.addEventListener('scroll', hideTip, true);

  /* ---------- 그림 ---------- */
  const cache = new Map(), wait = new Map();
  function blob(id) {
    if (!id) return Promise.resolve(null);
    if (cache.has(id)) return Promise.resolve(cache.get(id));
    if (wait.has(id)) return wait.get(id);
    const p = Store.getBlob(id).then(b => { const d = b && typeof b.data === 'string' ? b.data : null; if (d) cache.set(id, d); wait.delete(id); return d; }).catch(() => { wait.delete(id); return null; });
    wait.set(id, p); return p;
  }
  const cached = id => (id && cache.get(id)) || null;
  // 파일 → { data(JPEG data URL), w, h } — 긴 변 1600px 안 · 저장소 문서 한 칸에 들어가게(≈ 0.9MB) 품질 · 크기를 줄여 가며
  function shrink(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file); const im = new Image();
      im.onload = () => {
        try {
          let s = Math.min(1, MAX_SIDE / Math.max(im.naturalWidth || 1, im.naturalHeight || 1)), q = 0.84, data = '', W = 0, H = 0;
          for (let k = 0; k < 8; k++) {
            W = Math.max(1, Math.round(im.naturalWidth * s)); H = Math.max(1, Math.round(im.naturalHeight * s));
            const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
            g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(im, 0, 0, W, H);
            data = c.toDataURL('image/jpeg', q);
            if (data.length <= MAX_DATA) break;
            if (q > 0.62) q -= 0.1; else s *= 0.8;
          }
          URL.revokeObjectURL(url);
          if (data.length > MAX_DATA) { rej(new Error('too big')); return; }
          res({ data, w: W, h: H, ow: im.naturalWidth, oh: im.naturalHeight });
        } catch (e) { URL.revokeObjectURL(url); rej(e); }
      };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('not an image')); };
      im.src = url;
    });
  }
  function fillImage(e, w, wireText) {
    const body = $('.wbw-b', e); body.innerHTML = '';
    const th = el(`<button type="button" class="vb-th vb-ith vb-crop" title="크게 보기"><span class="vb-iload">${ic('image')}</span></button>`); body.appendChild(th);   // v5.2 그림 칸 = 창(사진은 꽉 차게 · 사진 맞추기 — photofit.js)
    if (typeof PhotoFit !== 'undefined') body.appendChild(PhotoFit.chip(w.id));   // 그림 칸에 마우스 → 오른쪽 위 ‘사진 맞추기’(단추 안에 단추를 못 넣어 옆에 두고 칸 위에 띄움)
    const note = el(`<div class="vb-note"><div class="vb-memo" contenteditable="plaintext-only" spellcheck="false" aria-label="메모" data-ph="메모 — 누르면 여기에 써요"></div><div class="vb-meta"><span class="vb-ch"></span></div></div>`); body.appendChild(note);
    const memo = $('.vb-memo', note); memo.textContent = w.memo || ''; wireText(e, memo, w.id, 'memo');
    note.appendChild(Memo.winBtn(w.id));   // v5.1
    th.addEventListener('click', ev => { ev.stopPropagation(); view(w.id); });
    e.dataset.sig = '';
  }
  function paintImage(e, w) {
    const sig = JSON.stringify([w.blob, w.memo, w.iw, w.ih, w.mat || 0, w.cov || 0]); if (e.dataset.sig === sig) return; e.dataset.sig = sig;   // v5.2 cov = 사진 맞추기
    const th = $('.vb-ith', e), ch = $('.vb-ch', e);
    if (ch) ch.textContent = `그림${w.ow ? ` · ${w.ow}×${w.oh}` : ''}`;
    const put = d => { if (!th || !th.isConnected && !e.isConnected) return; th.innerHTML = d ? (typeof PhotoFit !== 'undefined' ? PhotoFit.imageHtml(w, d) : `<img src="${d}" alt="" decoding="async" draggable="false">`) : `<span class="vb-iload bad">${ic('image')}<small>그림을 불러오지 못했어요</small></span>`; };
    const d = cached(w.blob); if (d) put(d); else blob(w.blob).then(put);
    const memo = $('.vb-memo', e); if (memo) Memo.paint(memo, w);   // v5.1
  }
  // 그림 파일 하나 → 줄여서 저장소(blobs)에 → { bid, r: { data, w, h, ow, oh } } (읽지 못하면 throw) — v7.2 addImages와 상자(그림 줄)가 함께
  //   v8.5 keepData(r, 이름) — 이미 줄여 둔 것(shrink)을 저장소에(퀘스트 창의 배너 그림: 고를 때는 줄여서 보여만 주고, [저장]을 눌러야 저장소에 — 취소하면 남는 것이 없게)
  async function keepData(r, name) {
    const bid = uid('g'); cache.set(bid, r.data);
    try { await Store.putBlob(bid, { data: r.data, w: r.w, h: r.h, type: 'image/jpeg', name: name || '', at: Date.now() }); }
    catch (e) { U.toast('그림을 공유 저장소에 저장하지 못했어요 — 이 화면에서만 보여요', 4500); }
    return bid;
  }
  async function keepImage(file) { const r = await shrink(file); const bid = await keepData(r, file.name || ''); return { bid, r }; }
  const imageH = (iw, ih) => Math.round(Math.min(420, Math.max(140, 300 * (ih || 1) / (iw || 1))) + 36 + 58);   // 그림 위젯 높이(폭 300)
  // 그림 파일들 → 저장소(blobs) + 위젯. 자리는 손 아래(pos)부터 옆으로. bad(files) = 그림으로 못 읽은 것(heic 등) — v2.7 파일로 올린다
  async function addImages(files, zone, pos, free, done, bad) {
    const imgs = [...files].filter(f => /^image\//.test(f.type)); if (!imgs.length) return [];
    U.toast(imgs.length === 1 ? '그림을 줄이는 중…' : `그림 ${imgs.length}개를 줄이는 중…`, 1800);
    const out = [], fails = [];
    for (let i = 0; i < imgs.length; i++) {
      let k; try { k = await keepImage(imgs[i]); } catch (e) { if (bad) fails.push(imgs[i]); else U.toast(`‘${imgs[i].name || '그림'}’${eulOf(imgs[i].name || '그림')} 읽지 못했어요`); continue; }
      const { bid, r } = k;
      const W = 300, H = imageH(r.w, r.h);
      const p = pos ? { x: pos.x + i * 316, y: pos.y } : free(zone, W, H, out.map(d => ({ x: d.x, y: d.y, w: d.w, h: d.h })));
      out.push({ kind: 'image', zone, x: p.x, y: p.y, w: W, h: H, z: M.topZ(zone) + 1 + i, hidden: false, name: (imgs[i].name || '').replace(/\.[a-z0-9]{2,5}$/i, '').slice(0, 120) || '그림', memo: '', blob: bid, iw: r.w, ih: r.h, ow: r.ow, oh: r.oh, createdAt: Date.now(), by: Store.uid || null });
    }
    if (out.length && done) done(out);
    if (fails.length) bad(fails);
    return out;
  }

  /* ---------- 파일(v2.7) — 원본 그대로 파일 저장소(Storage)에(작가 물음 8-3 ② · 12/8 Blaze). 모양은 링크와 같다(한 줄 · 메모 · 카드 — 위젯에 .k-link도 단다) ----------
     위젯 { kind:'file', name, size, type, ext, path:'files/<fid>', url(받는 주소 — 다 오르면), state:'up'|'ok', memo }. 올리는 중 막대 · 글자는 화면에만(ups).
     한 파일 100MB 미만(저장소 규칙과 같음). 지운 그림 · 파일은 정리 표(gone)에 적었다가 하루 뒤 저장소에서도 지운다 — 그 사이 되돌리면 표만 지움 */
  const MAX_FILE = 100 * 1024 * 1024, STALE = 30 * 60 * 1000, DAY = 24 * 60 * 60 * 1000;
  const IMG_OK = /^image\/(png|jpe?g|gif|webp|bmp|avif|svg\+xml)$/i;   // 줄여서 그림 위젯이 될 수 있는 것 — 나머지(heic · psd · tiff …)는 파일로
  const isImg = f => !!f && IMG_OK.test(f.type || '');
  const extOf = n => { const m = /\.([a-z0-9]{1,9})$/i.exec(String(n || '')); return m ? m[1].toLowerCase() : ''; };
  const KINDS = [
    [['pdf'], 'PDF', '#D9534F', 'PDF'], [['hwp', 'hwpx'], 'HWP', '#1F86C7', '한글'], [['doc', 'docx', 'rtf', 'odt'], 'DOC', '#2B6CD8', '워드'],
    [['xls', 'xlsx', 'csv', 'ods'], 'XLS', '#1E8E3E', '엑셀'], [['ppt', 'pptx', 'key', 'odp'], 'PPT', '#E8A400', '발표'], [['txt', 'md'], 'TXT', '#6E6A62', '글'],
    [['epub'], 'EPUB', '#6D4C41', '전자책'], [['zip', '7z', 'rar', 'alz', 'egg', 'tar', 'gz'], 'ZIP', '#8A6D3B', '압축'],
    [['mp3', 'wav', 'm4a', 'aac', 'flac', 'ogg'], 'AUD', '#7248B9', '소리'], [['mp4', 'mov', 'avi', 'mkv', 'webm'], 'VID', '#C2185B', '동영상'],
    [['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'heic', 'heif', 'tif', 'tiff', 'svg', 'avif'], 'IMG', '#0F9D8A', '그림'], [['psd', 'ai', 'clip', 'sai', 'kra', 'procreate'], 'ART', '#E0601F', '그림 원본']
  ];
  function fileKind(w) { const e = (w && (w.ext || extOf(w.name))) || ''; const k = KINDS.find(x => x[0].includes(e)); return k ? { badge: k[1], color: k[2], label: k[3], ext: e } : { badge: (e || 'file').toUpperCase().slice(0, 4), color: '#5F6368', label: '파일', ext: e }; }
  const sizeText = n => { n = +n || 0; return n >= 1048576 ? (n / 1048576).toFixed(n >= 10485760 ? 0 : 1) + 'MB' : n >= 1024 ? Math.round(n / 1024) + 'KB' : n + 'B'; };
  const fileBadge = w => { const k = fileKind(w); return `<span class="vb-fbadge" style="--fc:${k.color}">${esc(k.badge)}</span>`; };
  const ups = new Map();   // 이 화면에서 올리는 중 — id → { p(0~1), q(차례 기다림), ctl }
  function fileState(w) { if (w.url && w.state !== 'up') return 'ok'; if (ups.has(w.id)) return 'up'; return Date.now() - (w.createdAt || 0) > STALE ? 'lost' : 'wait'; }   // wait = 다른 화면이 올리는 중
  const imgFile = w => IMG_OK.test(w.type || '');
  function fileBan(w) { const k = fileKind(w); if (fileState(w) === 'ok' && w.url && imgFile(w)) return `<img src="${esc(w.url)}" alt="" decoding="async">`; return `<span class="vb-lban" style="--vh:${hue(k.ext || k.badge)}">${fileBadge(w)}<b>${esc(k.label)}</b></span>`; }
  function upText(w, st) { const u = ups.get(w.id); if (st === 'up') return u && u.q ? '차례 기다림' : `${Math.round((u ? u.p : 0) * 100)}%`; if (st === 'wait') return '올리는 중'; if (st === 'lost') return '끊김'; return sizeText(w.size); }
  function metaText(w, st) { if (st === 'up' || st === 'wait') return `올리는 중${st === 'up' ? ' ' + upText(w, st) : '…'} · ${sizeText(w.size)}`; if (st === 'lost') return '올리기가 끊겼어요 — 지우고 다시 올려 주세요'; return `${fileKind(w).label} · ${sizeText(w.size)}`; }
  function fillFile(e, w, wireText) {
    const body = $('.wbw-b', e); body.innerHTML = '';
    const th = el(`<a class="vb-th vb-lth" target="_blank" rel="noopener" draggable="false" title="열기(새 탭)"></a>`); body.appendChild(th);
    const note = el(`<div class="vb-note"><div class="vb-memo" contenteditable="plaintext-only" spellcheck="false" aria-label="메모" data-ph="메모 — 누르면 여기에 써요"></div><div class="vb-meta"><span class="vb-ch"></span></div></div>`); body.appendChild(note);
    const memo = $('.vb-memo', note); memo.textContent = w.memo || ''; wireText(e, memo, w.id, 'memo');
    note.appendChild(Memo.winBtn(w.id));   // v5.1
    th.addEventListener('dragstart', ev => ev.preventDefault());
    th.addEventListener('click', ev => { const cw = S.items[w.id]; if (!cw || fileState(cw) !== 'ok') ev.preventDefault(); });   // 다 오르기 전에는 안 열림
    e.dataset.sig = '';
  }
  function paintFile(e, w) {
    reform(e, w.h || ROW_H);
    const st = fileState(w), u = ups.get(w.id);
    e.classList.toggle('vb-up', st === 'up' || st === 'wait'); e.classList.toggle('vb-lost', st === 'lost');
    e.style.setProperty('--p', st === 'up' && u && !u.q ? Math.round(u.p * 100) + '%' : '0%');
    const hs = $('.vb-lhost', e); if (hs) hs.textContent = upText(w, st);
    const ch = $('.vb-ch', e); if (ch) ch.textContent = metaText(w, st);
    const ob = $('.wbw-o', e); if (ob) ob.disabled = st !== 'ok';
    const sig = JSON.stringify([w.name, w.ext, w.url, w.memo, w.type, st, w.mat || 0]); if (e.dataset.sig === sig) return; e.dataset.sig = sig;
    const ico = $('.wbw-ic', e); if (ico) ico.innerHTML = fileBadge(w);
    const th = $('.vb-lth', e); if (th) { if (st === 'ok' && w.url) th.href = w.url; else th.removeAttribute('href'); th.innerHTML = fileBan(w); }
    const memo = $('.vb-memo', e); if (memo) Memo.paint(memo, w);   // v5.1
  }
  // 올리는 중 막대 · 글자만 다시(화면 자료는 그대로)
  function progress(id) { const e = document.querySelector(`#st-inner .wbw[data-wb="${CSS.escape(id)}"]`); const w = S.items[id]; if (e && w) paintFile(e, w); }
  const why = e => { const c = e && e.code; return c === 'local' ? '공유 저장소에 이어지지 않았어요' : c === 'unauthorized' ? '저장소가 받지 않았어요(100MB 미만인지 봐 주세요)' : c === 'quota_exceeded' ? '저장소 한도가 찼어요' : (c === 'retry_limit_exceeded' || c === 'unknown') ? '인터넷이 끊겼거나 느려요' : (c || '까닭을 모르겠어요'); };
  // 파일들 → 위젯(올리는 중)을 바로 놓고(done(올릴 것, 이미 있는 것)) 차례로 올린다. 다 오르면 받는 주소를 위젯에 적는다(되돌리기 칸에는 안 넣음)
  function addFiles(files, zone, posFn, done, force) {   // v4.12.1 force = 같은 이름 · 크기가 있어도 올림(알림의 ‘그래도 넣기’) · done(out, dup, dupF — 건너뛴 파일들)
    const list = [...files].filter(Boolean); if (!list.length) return [];
    if (Store.mode !== 'db') { U.toast('파일은 공유 저장소에 이어졌을 때만 올릴 수 있어요 — 잠시 뒤 다시 해 주세요', 4500); return []; }
    const big = list.filter(f => f.size >= MAX_FILE);
    if (big.length) U.toast(big.length === 1 ? `‘${big[0].name}’은 100MB가 넘어요 — 드라이브에 두고 링크로 넣어 주세요` : `100MB가 넘는 파일 ${big.length}개는 뺐어요 — 드라이브에 두고 링크로 넣어 주세요`, 5000);
    const dup = [], dupF = [], out = [];
    list.filter(f => f.size < MAX_FILE).forEach(f => {
      const name = (f.name || '파일').slice(0, 200); const ex = force ? null : M.findFile(name, f.size); if (ex) { dup.push(ex.id); dupF.push(f); return; }
      const id = uid('w'), p = posFn(zone, 300, ROW_H, out.map(d => ({ x: d.doc.x, y: d.doc.y, w: d.doc.w, h: d.doc.h })));
      out.push({ id, file: f, doc: { kind: 'file', zone, x: p.x, y: p.y, w: 300, h: ROW_H, z: M.topZ(zone) + 1 + out.length, hidden: false, name, size: f.size, type: f.type || '', ext: extOf(name), path: `files/${uid('f')}`, url: '', state: 'up', memo: '', createdAt: Date.now(), by: Store.uid || null } });
    });
    out.forEach((d, i) => ups.set(d.id, { p: 0, q: i > 0 || running, ctl: {} }));
    done(out, dup, dupF);
    if (out.length) { out.forEach(d => queue.push(d)); batch.n += out.length; if (!running) next(); }
    return out;
  }
  const queue = [], batch = { n: 0, ok: 0 }; let running = false;
  async function next() {
    const x = queue.shift();
    if (!x) { running = false; if (batch.ok) U.toast(batch.ok === 1 ? '파일을 올렸어요' : `파일 ${batch.ok}개를 올렸어요`, 2600); batch.n = 0; batch.ok = 0; return; }
    running = true;
    const u = ups.get(x.id); if (!u || !S.items[x.id]) { ups.delete(x.id); next(); return; }   // 기다리는 사이 지워짐
    u.q = false; progress(x.id);
    try {
      const meta = { contentType: x.file.type || 'application/octet-stream', contentDisposition: `inline; filename*=UTF-8''${encodeURIComponent(x.doc.name)}`, customMetadata: { item: x.id } };
      const r = await Store.putFile(x.doc.path, x.file, meta, p => { const uu = ups.get(x.id); if (uu) { uu.p = p; progress(x.id); } }, u.ctl);
      ups.delete(x.id);
      const cur = S.items[x.id];
      if (!cur) Store.delFile(x.doc.path).catch(() => {});   // 올리는 사이 지워짐(되돌리기 등) — 올린 것도 걷는다
      else { Store.write('items', x.id, Object.assign({}, cur, { url: r.url, size: r.size || cur.size, state: 'ok' })); batch.ok++; }
    } catch (e) {
      ups.delete(x.id);
      const cur = S.items[x.id]; if (cur && cur.state === 'up') Store.write('items', x.id, null);   // 못 올린 위젯은 걷는다
      if (!(e && e.code === 'canceled')) U.toast(`‘${x.doc.name}’${eulOf(x.doc.name)} 올리지 못했어요 — ${why(e)}`, 5000);
    }
    scheduleRender(); next();
  }
  // 위젯을 쓸 때마다(Store.write) — 지운 그림 · 파일은 정리 표에, 되돌리면 표에서 지움. 올리는 중에 지우면 멈춤
  const refOf = w => (!w || w.trashed) ? null : (w.kind === 'file' && w.path && w.url) ? 'f:' + w.path : (w.kind === 'image' && w.blob) ? 'b:' + w.blob : (w.kind === 'doc' && w.id) ? 'd:' + w.id : (w.kind === 'text' && w.at && w.id) ? 'd:' + w.id : ((w.kind || 'video') === 'video' && w.mat && w.id) ? 'd:' + w.id : null;   // v2.8 문서 = 본문(bodies) · v2.10 편집기로 고친 글 위젯도 · v4.11 서식 있는 영상 메모(mat)도 — 서식이 없어지거나 위젯을 지우면 본문은 하루 뒤 정리
  // v5.1 링크 · 그림 · 파일의 서식 있는 메모(mat)도 본문(bodies — 그 위젯 id) — 그림 · 파일은 저장소 것과 둘이 된다 → 위젯 하나의 정리 거리 전부(refsOf).
  //   정리 표(gone)의 칸 이름: 첫째 거리는 전처럼 위젯 id · 링크 · 그림 · 파일의 메모 본문은 ‘id~m’(그림 · 파일과 같은 위젯이 둘을 한꺼번에 놓을 수 있으므로)
  const memoRef = w => (!w || w.trashed || !w.id || !w.mat || !/^(link|image|file)$/.test(w.kind || '')) ? null : 'd:' + w.id;
  // v8.2 무드보드 — 칸마다 그림(blobs) · 쪽 전부(같은 그림을 두 칸이 써도 하나)
  const moodRefs = w => (!w || w.trashed || w.kind !== 'mood' || !Array.isArray(w.pages) ? [] : [...new Set(w.pages.flatMap(p => (p && Array.isArray(p.tiles) ? p.tiles : []).filter(t => t && t.k === 'img' && t.blob).map(t => 'b:' + t.blob)))]);
  // v8.5 퀘스트 — 퀘스트마다 배너 그림(q.img) · 쪽 전부
  const questRefs = w => (!w || w.trashed || w.kind !== 'quest' || !Array.isArray(w.pages) ? [] : [...new Set(w.pages.flatMap(p => (p && Array.isArray(p.qs) ? p.qs : []).filter(q => q && q.img).map(q => 'b:' + q.img)))]);
  // v9.0 장면 묶음 — 그 묶음의 파일 전부 + 본문(장 목록 · 메모)을 한 거리로(s:위젯 id → Shots.purge)
  const shotsRef = w => (!w || w.trashed || w.kind !== 'shots' || !w.id) ? null : 's:' + w.id;
  // v9.9 책 — 본문(bodies/위젯 id) + 직접 넣은 그림(w.bl — 본문을 저장할 때 맞춰 둠 · 담아 온 장면의 그림은 그 묶음의 것)
  const bookRefs = w => (!w || w.trashed || w.kind !== 'book' || !w.id ? [] : ['d:' + w.id, ...(Array.isArray(w.bl) ? w.bl.filter(Boolean).map(b => 'b:' + b) : [])]);
  const refsOf = w => [refOf(w), memoRef(w), shotsRef(w), ...moodRefs(w), ...questRefs(w), ...bookRefs(w)].filter(Boolean);
  const goneKey = (id, r, w) => (r.startsWith('d:') && w && /^(link|image|file)$/.test(w.kind || '') ? id + '~m' : w && (w.kind === 'mood' || w.kind === 'quest' || w.kind === 'book') && r.startsWith('b:') ? id + '~' + r.slice(2) : id);   // v8.2 무드보드는 그림마다 따로 · v8.5 퀘스트의 배너 그림도
  function onItemWrite(id, prev, body) {
    if (prev && prev.kind === 'file' && !body && ups.has(id)) { const c = ups.get(id).ctl; if (c && c.cancel) c.cancel(); }
    const A = refsOf(prev), B = refsOf(body);
    const gone = A.filter(r => !B.includes(r)), wrote = new Set();
    if (gone.length && !(!body && typeof Trash !== 'undefined' && Trash.keeps(id, prev)))   // v4.9 휴지통으로 간 것 — 그림 · 파일 · 본문은 휴지통에 있는 동안 그대로 둔다(완전히 지울 때 release로 표에 올림)
      gone.forEach(r => { const k = goneKey(id, r, prev); wrote.add(k); Store.write('gone', k, { id: k, ref: r, item: id, at: Date.now() }); });
    B.forEach(r => { const k = goneKey(id, r, body); if (!wrote.has(k) && S.gone && S.gone[k]) Store.write('gone', k, null); });   // 되돌아온 것(되돌리기 · 되살리기)은 표에서 지움
  }
  // v4.9 휴지통에서 완전히 지운 위젯 · 장 — 그 그림 · 파일 · 본문을 정리 표에(다른 위젯 · 휴지통의 다른 것이 아직 쓰면 sweep이 남겨 둠)
  function release(d) { if (!d || !d.id) return; refsOf(d).forEach(r => { const k = goneKey(d.id, r, d); Store.write('gone', k, { id: k, ref: r, item: d.id, at: Date.now() }); }); }
  // 정리 — 표에 적힌 지 하루가 지났고 아무 위젯도 안 쓰면 저장소에서 지운다(파일 · 그림 칸). 저장소가 이어진 뒤 · 한 시간마다
  let sweeping = false, sweepT = 0;
  async function sweep() {
    if (sweeping || Store.mode !== 'db' || !Store.synced || !Store.canWrite) return; sweeping = true;
    try {
      const now = Date.now(), live = new Set(Object.values(S.items).flatMap(refsOf).concat(typeof Trash !== 'undefined' ? Trash.refs() : []).concat(Object.values(S.box || {}).filter(b => b && b.kind === 'image' && b.blob).map(b => 'b:' + b.blob)).concat(typeof Sticker !== 'undefined' ? Sticker.refs() : []).concat(typeof Preset !== 'undefined' ? Preset.refs() : []));   // v10 프리셋이 쓰는 그림도   // v9.11 내 스티커(PNG)도 쓰는 중   // v7.2 상자의 그림 줄도 쓰는 중   // v4.9 휴지통에 있는 것도 ‘쓰는 중’ · v5.1 위젯 하나에 거리 둘(그림 + 메모 본문)
      for (const [gid, g] of Object.entries(S.gone || {})) {
        if (!g || !g.ref || live.has(g.ref)) { Store.write('gone', gid, null); continue; }   // 되돌아왔거나 다른 위젯이 씀
        if (now - (g.at || 0) < DAY) continue;
        try { if (g.ref.startsWith('f:')) await Store.delFile(g.ref.slice(2)); else if (g.ref.startsWith('b:')) await Store.delBlob(g.ref.slice(2)); else if (g.ref.startsWith('d:')) await Store.delBody(g.ref.slice(2)); else if (g.ref.startsWith('s:')) { if (typeof Shots === 'undefined') continue; await Shots.purge(g.ref.slice(2)); } Store.write('gone', gid, null); } catch (e) { /* 다음에 다시 */ }
      }
    } finally { sweeping = false; }
  }
  function startSweep() { clearTimeout(sweepT); sweepT = setTimeout(sweep, 8000); if (!startSweep.iv) startSweep.iv = setInterval(sweep, 60 * 60 * 1000); }
  // 크게 보기
  function view(id) {
    const w = S.items[id]; if (!w) return;
    const lb = el(`<div class="vb-lb" role="dialog" aria-label="그림 크게 보기"><div class="vb-lb-in"><img alt=""><div class="vb-lb-c"><b></b><span></span><button type="button" class="ibtn" aria-label="닫기" title="닫기 (Esc)">${ic('x')}</button></div></div></div>`);
    $('b', lb).textContent = w.name || '그림'; $('span', lb).textContent = (w.memo || '').split('\n')[0] || '';
    const im = $('img', lb); const d = cached(w.blob); if (d) im.src = d; else blob(w.blob).then(x => { if (x) im.src = x; });
    const close = () => { lb.remove(); document.removeEventListener('keydown', key, true); };
    const key = ev => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); } };
    lb.addEventListener('click', ev => { if (ev.target === lb || ev.target.closest('button')) close(); });
    document.addEventListener('keydown', key, true); document.body.appendChild(lb);
  }

  /* ---------- 붙여넣기 · 끌어 놓기 읽기 ---------- */
  const URL_RE = /(?:https?:\/\/|www\.)[^\s<>"'()\[\]]+/gi, HAS_URL = /(?:https?:\/\/|www\.)/i;
  const clean = u => { if (!u) return null; let s = String(u).trim().replace(/[.,;:!?)\]}>'"]+$/, ''); if (/^www\./i.test(s)) s = 'https://' + s; return okUrl(s); };
  const strip = l => l.replace(URL_RE, ' ').replace(/^\s*[-*•·>]+\s*/, '').replace(/\s*[-–—|:]\s*$/, '').replace(/\s+/g, ' ').trim();
  const titleish = l => { const t = strip(l); return t.length >= 2 && t.length <= 200 ? t : ''; };
  // → { links:[{url,title,desc,image,icon}], yt:[영상 항목], files:[그림 File], uploads:[그 밖의 File — v2.7 파일로], dirs(끌어 놓은 폴더 수), text }
  function read(dt) {
    const out = { links: [], yt: [], files: [], uploads: [], dirs: 0, text: '' };
    let files = dt && dt.files ? [...dt.files] : [];
    try {   // 끌어 놓은 것 중 폴더는 뺀다(올릴 수 없음)
      const dn = new Set(); [...((dt && dt.items) || [])].forEach(it => { if (it.kind !== 'file' || !it.webkitGetAsEntry) return; const en = it.webkitGetAsEntry(); if (en && en.isDirectory) dn.add(en.name); });
      if (dn.size) { const n0 = files.length; files = files.filter(f => !(dn.has(f.name) && !f.type)); out.dirs = n0 - files.length; }
    } catch (e) { /* */ }
    out.files = files.filter(isImg); out.uploads = files.filter(f => !isImg(f));
    const text = (dt && dt.getData && dt.getData('text/plain')) || ''; const html = (dt && dt.getData && dt.getData('text/html')) || '';
    const uris = (dt && dt.getData && dt.getData('text/uri-list')) || '';
    readText(text, html, uris, out);
    if (files.length || out.dirs) out.text = '';   // 파일과 함께 온 글(파일 이름 등)은 메모로 만들지 않음
    return out;
  }
  function readText(text, html, uris, out) {
    out = out || { links: [], yt: [], files: [], text: '' };
    const seen = new Set(); let n = 0;   // v4.3 i = 글에 나온 차례(유튜브 · 링크를 섞어 한 줄로 이을 때 — 타래 창)
    const add = (url, ttl, extra) => {
      const u = clean(url); if (!u || seen.has(u)) return; seen.add(u); const i = n++;
      const y = YTL.parse(u); if (y) { out.yt.push({ vid: y.vid, kind: y.kind, title: ttl || '', tguess: !!ttl, channel: '', dur: '', th: null, t: y.t, i }); return; }
      out.links.push(Object.assign({ url: u, title: ttl || '', i }, extra || {}));
    };
    const pl = YTL.parsePayload(text);   // 담기 단추 꾸러미 — 유튜브 영상들 또는 아무 사이트 한 쪽
    if (pl) { if (pl.page) add(pl.page.url, pl.page.title, { desc: pl.page.desc || '', image: pl.page.image || '', icon: pl.page.icon || '' }); (pl.items || []).forEach(it => { if (!seen.has(it.vid)) { seen.add(it.vid); out.yt.push(it); } }); return out; }
    if (html && /<a[\s>]/i.test(html)) {
      try {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        doc.querySelectorAll('a[href]').forEach(a => { const href = a.getAttribute('href'); if (!/^https?:\/\//i.test(href || '')) return; const t = (a.textContent || '').replace(/\s+/g, ' ').trim(); add(href, t && !/^(https?:\/\/|www\.)/i.test(t) ? t.slice(0, 300) : ''); });
      } catch (e) { /* */ }
    }
    String(uris || '').split(/\r?\n/).forEach(l => { if (l && l[0] !== '#') add(l, ''); });
    const lines = String(text || '').split(/\r?\n/);
    lines.forEach((line, i) => {
      line.replace(/\[([^\]]{1,300})\]\((https?:\/\/[^)\s]+)\)/g, (m, t, u) => { add(u, t.trim()); return ''; });
      const links = line.replace(/\[([^\]]{1,300})\]\((https?:\/\/[^)\s]+)\)/g, ' ').match(URL_RE) || [];
      links.forEach(u => {
        let t = links.length === 1 ? titleish(line) : '';
        if (!t && links.length === 1 && i > 0 && !HAS_URL.test(lines[i - 1])) t = titleish(lines[i - 1]);
        add(u, t);
      });
    });
    if (!out.links.length && !out.yt.length && text.trim()) out.text = text.replace(/\r\n/g, '\n').trim();
    return out;
  }

  return { ROW_H, hostOf, fileOf, titleOf, title, iconHtml, wireIcon, lthHtml, wireLth, formOf, reform, fillLink, paintLink, newLink, wireTip, hideTip, blob, cached, shrink, keepImage, keepData, imageH, fillImage, paintImage, addImages, view, read, readText, okUrl,
    MAX_FILE, isImg, fileKind, fileBadge, fileBan, fileState, sizeText, metaText, fillFile, paintFile, addFiles, onItemWrite, refOf, refsOf, release, sweep, startSweep, get uploading() { return ups.size; } };
})();
