/* ============================================================
   picker.js · 색 고르기 창 (공용, 3-2). 글자색·형광·블록 배경·구역 꾸미기가 같이 쓴다.
   색 면(채도·명도) + 색상 띠 + 투명도 띠 + HEX · % · RGB 입력 + 스포이트(크롬 계열에서만).
   값은 '#rrggbb' 또는 투명도가 있으면 '#rrggbbaa'.
   ============================================================ */
const Picker = (() => {
  const { $, $$, el, esc } = U;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function hsvToRgb(h, s, v) { const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c; let r, g, b; if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0]; else if (h < 180) [r, g, b] = [0, c, x]; else if (h < 240) [r, g, b] = [0, x, c]; else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x]; return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)]; }
  function rgbToHsv(r, g, b) { r /= 255; g /= 255; b /= 255; const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min; let h = 0; if (d) { if (max === r) h = 60 * (((g - b) / d) % 6); else if (max === g) h = 60 * ((b - r) / d + 2); else h = 60 * ((r - g) / d + 4); } if (h < 0) h += 360; return [h, max ? d / max : 0, max]; }
  const hex = (r, g, b) => '#' + [r, g, b].map(x => clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0')).join('');
  function parse(str) { const m = /^#?([0-9a-f]{3,8})$/i.exec((str || '').trim()); if (!m) return null; let h = m[1]; if (h.length === 3 || h.length === 4) h = h.split('').map(c => c + c).join(''); if (h.length !== 6 && h.length !== 8) return null; return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 }; }
  const fmt = (r, g, b, a) => a >= 0.995 ? hex(r, g, b) : hex(r, g, b) + Math.round(a * 255).toString(16).padStart(2, '0');
  let cur = null;
  // open({ x, y, value, alpha(기본 true), title, onPick(hex), onCancel, onPreview(hex) })
  // onPreview: 끌거나 입력할 때마다 바로 불린다(실시간 미리 보기). 취소하면 부르는 쪽이 원래대로 되돌린다
  function open(o) {
    close();
    const start = parse(o.value) || { r: 58, g: 91, b: 160, a: 1 };
    let [h, s, v] = rgbToHsv(start.r, start.g, start.b); let a = o.alpha === false ? 1 : start.a;
    const withA = o.alpha !== false;
    const box = el(`<div class="pick" role="dialog" aria-label="${esc(o.title || '색 고르기')}">
      <div class="pk-h"><b>${esc(o.title || '색')}</b><span>${withA ? '투명도 포함' : ''}</span></div>
      <div class="pk-sv"><div class="pk-svh"></div></div>
      <div class="pk-hue"><div class="pk-hh"></div></div>
      ${withA ? '<div class="pk-al"><div class="pk-alg"></div><div class="pk-ah"></div></div>' : ''}
      <div class="pk-row"><button type="button" class="pk-eye" title="화면에서 색 집기" ${window.EyeDropper ? '' : 'hidden'}><svg class="ic" viewBox="0 0 24 24"><path d="M14.5 5.5l4 4M12 8l4 4-7 7H5v-4zM16 4l2-2 4 4-2 2"/></svg></button><input class="pk-hex" spellcheck="false" aria-label="HEX 값" maxlength="9">${withA ? '<input class="pk-pct" inputmode="numeric" aria-label="투명도 %">' : ''}<span class="pk-sw"></span></div>
      <button type="button" class="pk-rgbt">+ RGB 상세 입력</button>
      <div class="pk-rgb" hidden><label>R<input inputmode="numeric" data-c="r"></label><label>G<input inputmode="numeric" data-c="g"></label><label>B<input inputmode="numeric" data-c="b"></label></div>
      <div class="pk-btns"><button type="button" class="ibtn line pk-cancel">취소</button><button type="button" class="ibtn primary pk-ok">적용</button></div></div>`);
    document.body.appendChild(box);
    const sv = $('.pk-sv', box), svh = $('.pk-svh', box), hue = $('.pk-hue', box), hh = $('.pk-hh', box), al = $('.pk-al', box), ah = $('.pk-ah', box), hexIn = $('.pk-hex', box), pct = $('.pk-pct', box), sw = $('.pk-sw', box), rgb = $$('.pk-rgb input', box);
    const paint = (fromText, quiet) => {
      const [r, g, b] = hsvToRgb(h, s, v);
      if (!quiet && o.onPreview) { try { o.onPreview(fmt(r, g, b, a)); } catch (e) { console.warn('preview', e); } }
      sv.style.background = `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${h} 100% 50%))`;
      svh.style.left = (s * 100) + '%'; svh.style.top = ((1 - v) * 100) + '%'; hh.style.left = (h / 360 * 100) + '%';
      if (al) { al.style.setProperty('--c', hex(r, g, b)); ah.style.left = (a * 100) + '%'; }
      sw.style.setProperty('--c', fmt(r, g, b, a));
      if (!fromText) { hexIn.value = hex(r, g, b).toUpperCase(); if (pct) pct.value = Math.round(a * 100) + '%'; rgb.forEach(i => { i.value = { r, g, b }[i.dataset.c]; }); }
    };
    const drag = (elm, fn) => elm.addEventListener('pointerdown', e => {
      e.preventDefault(); elm.setPointerCapture(e.pointerId);
      const mv = ev => { const r = elm.getBoundingClientRect(); fn(clamp((ev.clientX - r.left) / r.width, 0, 1), clamp((ev.clientY - r.top) / r.height, 0, 1)); paint(); };
      mv(e); const up = () => { elm.removeEventListener('pointermove', mv); elm.removeEventListener('pointerup', up); elm.removeEventListener('pointercancel', up); };
      elm.addEventListener('pointermove', mv); elm.addEventListener('pointerup', up); elm.addEventListener('pointercancel', up);
    });
    drag(sv, (x, y) => { s = x; v = 1 - y; }); drag(hue, x => { h = x * 360; }); if (al) drag(al, x => { a = x; });
    hexIn.addEventListener('input', () => { const p = parse(hexIn.value); if (p) { [h, s, v] = rgbToHsv(p.r, p.g, p.b); if (hexIn.value.replace('#', '').length === 8) a = p.a; paint(true); rgb.forEach(i => { i.value = p[i.dataset.c]; }); } });
    if (pct) pct.addEventListener('change', () => { const n = parseInt(pct.value, 10); a = isNaN(n) ? 1 : clamp(n / 100, 0, 1); paint(); });
    rgb.forEach(i => i.addEventListener('input', () => { const c = {}; rgb.forEach(j => { c[j.dataset.c] = clamp(parseInt(j.value, 10) || 0, 0, 255); }); [h, s, v] = rgbToHsv(c.r, c.g, c.b); paint(true); hexIn.value = hex(c.r, c.g, c.b).toUpperCase(); }));
    $('.pk-rgbt', box).addEventListener('click', () => { const r = $('.pk-rgb', box); r.hidden = !r.hidden; $('.pk-rgbt', box).textContent = (r.hidden ? '+' : '−') + ' RGB 상세 입력'; place(); });
    const eye = $('.pk-eye', box); if (eye && window.EyeDropper) eye.addEventListener('click', async () => { try { const r = await new EyeDropper().open(); const p = parse(r.sRGBHex); if (p) { [h, s, v] = rgbToHsv(p.r, p.g, p.b); paint(); } } catch (e) { } });
    const cancel = () => { close(); o.onCancel && o.onCancel(); };
    $('.pk-cancel', box).addEventListener('click', cancel);
    $('.pk-ok', box).addEventListener('click', () => { const [r, g, b] = hsvToRgb(h, s, v); const out = fmt(r, g, b, a); close(); o.onPick && o.onPick(out); });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); cancel(); } if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); $('.pk-ok', box).click(); } });
    box.addEventListener('pointerdown', e => { if (!e.target.closest('input')) e.preventDefault(); });   // 편집기의 선택을 지키려고
    const place = () => { const r = box.getBoundingClientRect(); box.style.left = clamp(o.x || 100, 8, innerWidth - r.width - 8) + 'px'; box.style.top = clamp(o.y || 100, 8, innerHeight - r.height - 8) + 'px'; };
    paint(false, true); place();
    const onDoc = e => { if (!box.contains(e.target)) cancel(); };
    setTimeout(() => document.addEventListener('pointerdown', onDoc, true), 0);
    cur = { box, onDoc };
  }
  function close() { if (cur) { document.removeEventListener('pointerdown', cur.onDoc, true); cur.box.remove(); cur = null; } }
  return { open, close, parse, fmt, isOpen: () => !!cur };
})();
