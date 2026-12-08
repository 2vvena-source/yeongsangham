/* ============================================================
   crop.js · 그림 자르기 (3-3c ⑤, v0.16에서 틀 중심으로). 표지 그림·북마크 그림·그림 블록에 쓴다.
   대화상자(U.dialog) 안의 판에서 틀(.cbox) = 나올 그림. 판 어디를 끌어도 틀이 움직인다(그림 끝에서 멈추고, 확대했을 때 판 끝에 닿으면 그림이 따라 밀림).
   크기는 손잡이로: 비율이 정해진 곳(표지 = 지금 보이는 표지 모양, 북마크 = 카드 16:9)은 비율을 지킨 채 네 꼭짓점으로 크기만,
   정해지지 않은 곳(그림 블록)은 모서리·변으로 비율 자유. 확대 막대·휠은 틀 가운데를 축으로. 틀은 언제나 그림 안에 있다.
   자르면 canvas로 그 부분만 새 그림 파일로 올리고(원본 해상도, 긴 변 4096px까지), 원본 자산은 남겨 둔다 —
   부르는 쪽은 { id: 새 그림, src: 원본, crop: {x, y, w, h}(원본 픽셀) }을 저장하고, 다시 자를 때는 원본과 crop으로 연다.
   틀이 그림 전체와 같으면(비율 자유에서 '전체로') 자르지 않은 원본을 돌려준다({ id: 원본, src: '', crop: null }).
   Crop.open({ src: 원본 자산 id, crop?: {x,y,w,h}, title?, ratio?: 가로÷세로, ratioLabel? }) → Promise<{ id, src, crop } | null>
   v0.83: ratios?: [{ id, label, ratio, ratioLabel? }] + pick?(처음 고른 id) — 창 안의 ‘틀’ 칩으로 틀 비율을 바꾼다(소재함 그림 장 1칸 · 2칸 · 3칸). 돌려줄 때 ratioId(고른 틀)
   ============================================================ */
const Crop = (() => {
  const MIN = 24, MAXD = 4096, HANDLES = ['n', 's', 'e', 'w', 'nw', 'ne', 'sw', 'se'];
  const load = id => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('load')); im.src = Assets.url(id); });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function stage(d, im, crop, ratio, label) {   // ratio · label은 setRatio로 바뀐다(틀 칩)
    const nw = im.naturalWidth, nh = im.naturalHeight;
    const stg = d.querySelector('#crop-st'), img = stg.querySelector('img'), box = stg.querySelector('.cbox'), sz = d.querySelector('#crop-sz'), rng = d.querySelector('#f-z');
    stg.classList.toggle('locked', !!ratio);
    img.src = im.src; img.style.width = nw + 'px'; img.style.height = nh + 'px';
    const W = stg.clientWidth || 520, H = stg.clientHeight || 320;
    const s0 = Math.min((W - 24) / nw, (H - 24) / nh);   // 화면에 맞춘 배율(확대 100%)
    let z = 1, s = s0, ox = (W - nw * s) / 2, oy = (H - nh * s) / 2;
    const lim = () => ({ x0: Math.max(0, ox), y0: Math.max(0, oy), x1: Math.min(W, ox + nw * s), y1: Math.min(H, oy + nh * s) });   // 틀이 갈 수 있는 곳 = 판 ∩ 그림
    const fit = L => { const lw = L.x1 - L.x0, lh = L.y1 - L.y0; let w = lw, h = lh; if (ratio) { h = w / ratio; if (h > lh) { h = lh; w = h * ratio; } } return { x: L.x0 + (lw - w) / 2, y: L.y0 + (lh - h) / 2, w, h }; };   // 비율에 맞는 가장 큰 틀(가운데)
    const toRatio = b => { if (!ratio) return b; let w = b.w, h = b.h; if (w / h > ratio) w = h * ratio; else h = w / ratio; return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h }; };
    let B = crop ? toRatio({ x: ox + crop.x * s, y: oy + crop.y * s, w: crop.w * s, h: crop.h * s }) : fit(lim());
    // 그림이 틀을 늘 덮게: 그림보다 큰 틀은 (비율대로) 줄이고, 그림을 틀 쪽으로 민다
    const cover = () => {
      const iw = nw * s, ih = nh * s;
      if (B.w > iw + 0.01 || B.h > ih + 0.01) { let w = Math.min(B.w, iw), h = Math.min(B.h, ih); if (ratio) { if (w / h > ratio) w = h * ratio; else h = w / ratio; } B = { x: B.x + (B.w - w) / 2, y: B.y + (B.h - h) / 2, w, h }; }
      ox = Math.min(B.x, Math.max(B.x + B.w - iw, ox)); oy = Math.min(B.y, Math.max(B.y + B.h - ih, oy));
    };
    // 틀이 판 밖으로 나가면 판 안으로 들이고 그림을 같이 민다(그림 위의 자리는 그대로)
    const inStage = () => { let dx = 0, dy = 0; if (B.x < 0) dx = -B.x; else if (B.x + B.w > W) dx = W - B.w - B.x; if (B.y < 0) dy = -B.y; else if (B.y + B.h > H) dy = H - B.h - B.y; B.x += dx; B.y += dy; ox += dx; oy += dy; };
    cover();
    const result = () => { const x = clamp(Math.round((B.x - ox) / s), 0, nw - 1), y = clamp(Math.round((B.y - oy) / s), 0, nh - 1); return { x, y, w: clamp(Math.round(B.w / s), 1, nw - x), h: clamp(Math.round(B.h / s), 1, nh - y) }; };
    const draw = () => {
      img.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`;
      box.style.left = B.x + 'px'; box.style.top = B.y + 'px'; box.style.width = B.w + 'px'; box.style.height = B.h + 'px';
      const r = result(); sz.textContent = `${r.w} × ${r.h} px · 원본 ${nw} × ${nh}` + (ratio ? ` · ${label || '비율 고정'}` : ' · 비율 자유');
    };
    const syncRange = () => { if (!rng) return; rng.value = Math.round(z * 100); const out = rng.parentElement.querySelector('output'); if (out) out.textContent = rng.value + '%'; };
    // 확대: 틀 가운데를 축으로(틀은 판 위 크기 그대로 — 더 좁은 곳을 자르게 됨)
    const zoom = nz => { const cx = B.x + B.w / 2, cy = B.y + B.h / 2, ix = (cx - ox) / s, iy = (cy - oy) / s; z = clamp(nz, 1, 4); s = s0 * z; ox = cx - ix * s; oy = cy - iy * s; cover(); draw(); };
    stg.addEventListener('pointerdown', e => {
      if (e.button > 0 && e.pointerType === 'mouse') return; e.preventDefault();
      const h = e.target.dataset && e.target.dataset.h; try { stg.setPointerCapture(e.pointerId); } catch (x) { }
      const sx = e.clientX, sy = e.clientY, B0 = { ...B }, o0 = { x: ox, y: oy }, fx0 = (B0.x - o0.x) / s, fy0 = (B0.y - o0.y) / s; stg.classList.add(h ? 'sizing' : 'moving');
      const mv = ev => {
        if (ev.pointerId !== e.pointerId) return; const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!h) {   // 틀 옮기기: 그림 위 자리(원본 픽셀)로 움직여 그림 끝에서 멈추고, 판 끝을 넘으면 그림이 밀린다
          const fx = clamp(fx0 + dx / s, 0, nw - B0.w / s), fy = clamp(fy0 + dy / s, 0, nh - B0.h / s);
          ox = o0.x; oy = o0.y; B = { x: ox + fx * s, y: oy + fy * s, w: B0.w, h: B0.h }; inStage();
        } else if (ratio) {   // 비율 고정: 네 꼭짓점, 맞은편 꼭짓점이 축. 가로·세로 중 더 많이 끈 쪽으로
          const hs = h.includes('w') ? -1 : 1, vs = h.includes('n') ? -1 : 1, ax = hs < 0 ? B0.x + B0.w : B0.x, ay = vs < 0 ? B0.y + B0.h : B0.y, L = lim();
          let w = B0.w + hs * dx; const byY = (B0.h + vs * dy) * ratio; if (Math.abs(byY - B0.w) > Math.abs(w - B0.w)) w = byY;
          const maxW = Math.min(hs < 0 ? ax - L.x0 : L.x1 - ax, (vs < 0 ? ay - L.y0 : L.y1 - ay) * ratio), minW = Math.min(maxW, Math.max(MIN, MIN * ratio));
          w = clamp(w, minW, maxW); const hh = w / ratio; B = { x: hs < 0 ? ax - w : ax, y: vs < 0 ? ay - hh : ay, w, h: hh };
        } else {   // 비율 자유: 모서리·변, 판과 그림 밖으로는 못 나가고 최소 24px
          const L = lim(); let { x, y, w, h: hh } = B0;
          if (h.includes('w')) { const nx = clamp(x + dx, L.x0, x + w - MIN); w = x + w - nx; x = nx; }
          if (h.includes('e')) w = clamp(w + dx, MIN, L.x1 - x);
          if (h.includes('n')) { const ny = clamp(y + dy, L.y0, y + hh - MIN); hh = y + hh - ny; y = ny; }
          if (h.includes('s')) hh = clamp(hh + dy, MIN, L.y1 - y);
          B = { x, y, w, h: hh };
        }
        draw();
      };
      const up = ev => { if (ev.pointerId !== e.pointerId) return; stg.removeEventListener('pointermove', mv); stg.removeEventListener('pointerup', up); stg.removeEventListener('pointercancel', up); stg.classList.remove('sizing', 'moving'); };
      stg.addEventListener('pointermove', mv); stg.addEventListener('pointerup', up); stg.addEventListener('pointercancel', up);
    });
    stg.addEventListener('wheel', e => { e.preventDefault(); zoom(z * (e.deltaY < 0 ? 1.1 : 1 / 1.1)); syncRange(); }, { passive: false });
    d.querySelector('#crop-all').addEventListener('click', () => { z = 1; s = s0; ox = (W - nw * s) / 2; oy = (H - nh * s) / 2; B = fit(lim()); syncRange(); draw(); });
    draw();
    // 틀 비율 바꾸기(틀 칩): 지금 틀 가운데에서 새 비율로 가장 크게 — 그림 · 판 안에서
    const setRatio = (nr, nl) => { ratio = nr; label = nl; stg.classList.toggle('locked', !!ratio); const cx = B.x + B.w / 2, cy = B.y + B.h / 2, L = lim(), f = fit(L); B = { x: clamp(cx - f.w / 2, L.x0, L.x1 - f.w), y: clamp(cy - f.h / 2, L.y0, L.y1 - f.h), w: f.w, h: f.h }; cover(); draw(); };
    return { zoom, result, nw, nh, setRatio };
  }

  // 원본에서 r만큼 잘라 파일로. 웹P(투명 유지·작음)가 안 되는 브라우저는 투명이 있으면 PNG, 없으면 JPEG
  async function cut(im, r) {
    const k = Math.min(1, MAXD / Math.max(r.w, r.h)); const W = Math.max(1, Math.round(r.w * k)), H = Math.max(1, Math.round(r.h * k));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d'); ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(im, r.x, r.y, r.w, r.h, 0, 0, W, H);
    const blob = (type, q) => new Promise(res => { try { cv.toBlob(b => res(b), type, q); } catch (e) { res(null); } });
    const webp = await blob('image/webp', 0.92); if (webp && webp.type === 'image/webp') return webp;
    let alpha = false; try { const px = ctx.getImageData(0, 0, W, H).data; for (let i = 3; i < px.length; i += 16) if (px[i] < 255) { alpha = true; break; } } catch (e) { }
    return alpha ? blob('image/png') : blob('image/jpeg', 0.92);
  }

  async function open({ src, crop, title, ratio, ratioLabel, ratios, pick } = {}) {
    if (!src) return null;
    let im; try { im = await load(src); } catch (e) { U.toast('그림을 불러오지 못했습니다.'); return null; }
    if (!im.naturalWidth || !im.naturalHeight) return null;
    const R = Array.isArray(ratios) && ratios.length ? ratios.filter(x => x && isFinite(x.ratio) && x.ratio > 0) : null;
    let cur = R && R.length ? (R.find(x => String(x.id) === String(pick)) || R[0]) : null;
    const rt = cur ? cur.ratio : ratio && isFinite(ratio) && ratio > 0 ? ratio : null; let st = null;
    if (cur) ratioLabel = cur.ratioLabel || cur.label;
    const v = await U.dialog({ title: title || '그림 자르기', wide: true, cls: 'cropdlg',
      text: rt ? `틀이 나올 그림입니다(${ratioLabel || '비율 고정'}). 판 어디를 끌어도 틀이 움직이고, 네 꼭짓점으로 비율 그대로 크기만 바꿉니다. 확대 막대·휠로 더 가까이. 원본은 남습니다.`
        : '틀이 나올 그림입니다. 판 어디를 끌어도 틀이 움직이고, 모서리·변으로 크기를 바꿉니다(비율 자유). 확대 막대·휠로 더 가까이. 원본은 남습니다.',
      body: `<div class="crop" id="crop-st"><img alt="" draggable="false"><div class="cbox">${HANDLES.map(h => `<i class="ch ${h}" data-h="${h}"></i>`).join('')}</div></div><div class="crop-row"><span id="crop-sz"></span><span class="spacer"></span><button type="button" class="ibtn" id="crop-all">${Icons.ui('full')}<span>${rt ? '가장 크게' : '전체로'}</span></button></div>`,
      fields: [...(cur ? [{ id: 'fr', label: '틀', type: 'chips', value: String(cur.id), options: R.map(x => ({ value: String(x.id), label: x.label })) }] : []), { id: 'z', label: '확대', type: 'range', min: 100, max: 400, step: 5, value: 100, unit: '%' }],
      ok: '자르기',
      onMount: d => { st = stage(d, im, crop, rt, ratioLabel); },
      onChange: vals => {
        if (!st) return;
        if (cur && vals.fr != null && String(vals.fr) !== String(cur.id)) { const nx = R.find(x => String(x.id) === String(vals.fr)); if (nx) { cur = nx; st.setRatio(nx.ratio, nx.ratioLabel || nx.label); } }
        st.zoom(+vals.z / 100);
      } });
    if (!v || !st) return null;
    const r = st.result();
    const ratioId = cur ? cur.id : null;
    if (r.x === 0 && r.y === 0 && r.w === st.nw && r.h === st.nh) return { id: src, src: '', crop: null, ratioId };   // 그림 전체 = 원본 그대로
    const b = await cut(im, r); if (!b) { U.toast('그림을 자르지 못했습니다.'); return null; }
    const up = await Assets.upload(new File([b], 'crop.' + ((b.type.split('/')[1] || 'png').replace('jpeg', 'jpg')), { type: b.type }));
    return up ? { id: up.id, src, crop: r, ratioId } : null;
  }
  return { open };
})();
