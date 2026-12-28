/* ============================================================
   js/sticker.js · 스티커 서랍 · ‘스티커 제작’(v9.11) — 작가 12/25 ‘구분선은 png와 svg로 첨부 + 제작 가능하게 · svg는 당신이 함께 작업하는 기능도(이름은 스티커 제작 — 구분선 외에 도장 등의 요소도 편집 ·
     다양한 스티커 · 색깔 수정 · 투명도 조절 · 당신에게 요청하면 수정해서 반영하는 식)’.
   · 갈래 셋: 구분선(rule) · 도장(stamp) · 스티커(deco). 기본 것은 이 파일에(id ‘b:…’ — 전부 손으로 그린 선) · 내 것은 함의 conf/stickers = { id, list:[{ id, n, kind, svg | b(PNG — blobs), w, h, at }] }
   · SVG는 들어올 때 · 그릴 때 걸러 냄(clean — script · 바깥 주소 · style 없음 · 허락한 태그와 속성만). PNG는 투명을 살려 저장(색은 ‘한 색으로’만).
   · Claude와 함께: 사이트 안에서 Claude를 바로 부르지는 못한다(열쇠를 넣을 수 없는 공개 사이트) → [주문서 복사] → Claude 대화에 붙여넣기 → 받은 SVG를 [받은 SVG 붙여넣기](또는 Ctrl+V)로 반영.
   · 색 고르기는 Picker(브라우저 기본 색 칸을 쓰지 않음).
   · v11.1 있는 것을 고칠 때는 단추가 둘(작가 12/25) — [편집] = 있는 것만 바뀜(새로 생기지 않음) · [내 스티커에 저장] = 서랍에 새로 하나.
       쪽에 붙여 둔 것에서 열면 [편집]은 그 한 장만(조각의 st[].v · 구분선은 b.v에 그림을 담음 — 서랍의 것은 그대로), 서랍에서 열면 그 스티커 자체가(붙여 둔 곳 모두에).
       기본 것도 서랍에서 고칠 수 있음 — 고친 그림이 conf/stickers의 list에 같은 id(‘b:…’)로 들어가 기본 것을 덮음. [처음 모양으로]가 그것을 걷어 냄.
   ============================================================ */
const Sticker = (() => {
  const { $, $$, el, esc } = U; const ic = k => Icons.ui(k, 'ic');
  const KIND = { rule: '구분선', stamp: '도장', deco: '스티커' }, KINDS = ['rule', 'stamp', 'deco'];
  const num = (v, d) => (Number.isFinite(+v) ? +v : d), HEXC = /^#[0-9a-fA-F]{3,8}$/, colOf = c => (HEXC.test(c || '') ? c : '');
  const builtin = d => !!d && String(d.id).startsWith('b:');

  /* ---------- 기본 것 — 선으로 그린 것(따라가는 색 currentColor) ---------- */
  const SV = (vb, body, sw) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="${sw || 1.6}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const TX = (x, y, size, t, x2) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" font-family="'Noto Serif KR',serif" fill="currentColor" stroke="none"${x2 || ''}>${t}</text>`;
  function ruleSvg(k) {
    const O = Zine.ORN, mid = o => `<path d="M0 11H86M154 11H240"/><g transform="translate(96 0)">${o}</g>`; let b;
    if (k === 'double') b = '<path d="M0 9H240M0 13H240"/>';
    else if (k === 'dots') b = Array.from({ length: 20 }, (_, i) => `<circle cx="${6 + i * 12}" cy="11" r="1.6" fill="currentColor" stroke="none"/>`).join('');
    else if (k === 'dash') b = '<path d="M0 11H240" stroke-dasharray="8 6"/>';
    else if (k === 'bar') b = '<path d="M84 11H156" stroke-width="4"/>';
    else if (k === 'wave') b = `<path d="M0 11${'c3-5 9-5 12 0s9 5 12 0'.repeat(10)}"/>`;
    else if (k === 'zig') b = `<path d="M0 14.5${'l6-7 6 7'.repeat(20)}"/>`;
    else if (k === 'stars') b = `<g transform="translate(84 0)">${O.stars}</g>`;
    else if (O[k]) b = mid(O[k]);
    else b = '<path d="M0 11H240"/>';
    return SV('0 0 240 22', b, 1.4);
  }
  const BI = Zine.RULES.map(([k, n]) => ({ id: 'b:r-' + k, kind: 'rule', n, svg: ruleSvg(k), w: 240, h: 22 })).concat([
    { id: 'b:s-done', kind: 'stamp', n: '둥근 도장', w: 120, h: 120, svg: SV('0 0 120 120', `<circle cx="60" cy="60" r="52" stroke-width="3.2"/><circle cx="60" cy="60" r="44" stroke-width="1.1"/>${TX(60, 71, 31, '완료')}`) },
    { id: 'b:s-imp', kind: 'stamp', n: '네모 도장', w: 120, h: 120, svg: SV('0 0 120 120', `<rect x="10" y="10" width="100" height="100" rx="9" stroke-width="3.2"/><rect x="18" y="18" width="84" height="84" rx="4" stroke-width="1.1"/>${TX(60, 72, 32, '중요')}`) },
    { id: 'b:s-again', kind: 'stamp', n: '긴 도장', w: 200, h: 72, svg: SV('0 0 200 72', `<rect x="6" y="6" width="188" height="60" rx="8" stroke-width="3"/><path d="M16 17h168M16 55h168" stroke-width="1"/>${TX(100, 46, 25, '다시 볼 것')}`) },
    { id: 'b:s-date', kind: 'stamp', n: '날짜 도장', w: 120, h: 120, svg: SV('0 0 120 120', `<circle cx="60" cy="60" r="52" stroke-width="3"/><path d="M12 44h96M12 76h96" stroke-width="1.6"/>${TX(60, 69, 24, '12.25')}<path d="M60 20l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6-5-2.9-5 2.9 1.2-5.6-4.2-3.8 5.6-.6z" fill="currentColor" stroke="none"/><path d="M44 94h32" stroke-width="1.6"/>`) },
    { id: 'b:s-burst', kind: 'stamp', n: '톱니 도장', w: 120, h: 120, svg: SV('0 0 120 120', `<path d="${Array.from({ length: 32 }, (_, i) => { const a = i * Math.PI / 16, r = i % 2 ? 46 : 54; return `${i ? 'L' : 'M'}${(60 + r * Math.sin(a)).toFixed(1)} ${(60 - r * Math.cos(a)).toFixed(1)}`; }).join('')}z" stroke-width="2.4"/><circle cx="60" cy="60" r="37" stroke-width="1.1"/>${TX(60, 71, 29, '최고')}`) },
    { id: 'b:s-heart', kind: 'stamp', n: '설렘 도장', w: 150, h: 96, svg: SV('0 0 150 96', `<rect x="7" y="9" width="136" height="78" rx="39" stroke-width="3"/><rect x="15" y="17" width="120" height="62" rx="31" stroke-width="1.1"/>${TX(84, 60, 30, '설렘')}<path d="M40 60c-8-5.6-12-10-12-14.6 0-3.600 2.800-6 5.800-6 2.400 0 4.600 1.300 6.200 3.600 1.600-2.300 3.800-3.600 6.200-3.600 3 0 5.800 2.400 5.800 6C52 50 48 54.400 40 60z" fill="currentColor" stroke="none"/>`) },
    { id: 'b:d-star', kind: 'deco', n: '별', w: 64, h: 64, svg: SV('0 0 64 64', '<path d="M32 7.500l6.700 15.300 16.600 1.700-12.500 11.100 3.700 16.300L32 43.400 17.500 51.900l3.700-16.300L8.700 24.500l16.600-1.700z"/>') },
    { id: 'b:d-heart', kind: 'deco', n: '하트', w: 64, h: 64, svg: SV('0 0 64 64', '<path d="M32 53C17.500 42.800 9.500 34 9.500 24.800 9.500 17.700 15 13 21 13c4.500 0 8.300 2.500 11 6.800C34.700 15.500 38.500 13 43 13c6 0 11.500 4.700 11.500 11.800C54.500 34 46.500 42.800 32 53z"/>') },
    { id: 'b:d-spark', kind: 'deco', n: '반짝', w: 64, h: 64, svg: SV('0 0 64 64', '<path d="M28 6c1.700 14.300 6.700 19.300 21 21-14.300 1.700-19.300 6.700-21 21-1.700-14.300-6.700-19.300-21-21 14.300-1.700 19.300-6.700 21-21z" fill="currentColor" stroke="none"/><path d="M50 40c.8 5.500 2.700 7.400 8.200 8.200-5.500.8-7.400 2.700-8.200 8.200-.8-5.500-2.700-7.400-8.200-8.200 5.500-.8 7.400-2.700 8.200-8.200z" fill="currentColor" stroke="none"/>') },
    { id: 'b:d-flower', kind: 'deco', n: '꽃', w: 64, h: 64, svg: SV('0 0 64 64', `${[0, 72, 144, 216, 288].map(a => `<ellipse cx="32" cy="17.500" rx="7.200" ry="10" transform="rotate(${a} 32 32)"/>`).join('')}<circle cx="32" cy="32" r="4.600" fill="currentColor" stroke="none"/>`) },
    { id: 'b:d-leaf', kind: 'deco', n: '잎 가지', w: 64, h: 64, svg: SV('0 0 64 64', '<path d="M12 54C21 41 34 27 54 13"/><path d="M26 38.500c-8.500-.5-13-5.500-13.500-12 7.500-.5 12.500 3.500 13.500 12z"/><path d="M36.500 28c-1.500-8 2-13.500 8.500-16 1.500 7.500-1.500 13.500-8.500 16z"/><path d="M40 35.500c7-3.500 13.500-2 17 3.500-6 3.500-12.500 2.500-17-3.500z"/>') },
    { id: 'b:d-bow', kind: 'deco', n: '리본', w: 64, h: 64, svg: SV('0 0 64 64', '<path d="M29 28c-6-8-15-11.500-21-9-2 6.500 0 14 6 17.500 6 1.500 11.500-2.500 15-8.500z"/><path d="M35 28c6-8 15-11.500 21-9 2 6.500 0 14-6 17.500-6 1.500-11.500-2.500-15-8.500z"/><rect x="28" y="23.500" width="8" height="9.500" rx="2.600"/><path d="M29.500 33l-6.500 19 6.500-4 2.500 7M34.500 33l6.500 19-6.500-4"/>') },
    { id: 'b:d-arrow', kind: 'deco', n: '화살표', w: 64, h: 64, svg: SV('0 0 64 64', '<path d="M9 46c9-19 25-28 44-26"/><path d="M42.500 10.500L54 20l-10 9.500"/>', 2) },
    { id: 'b:d-bubble', kind: 'deco', n: '말풍선', w: 64, h: 64, svg: SV('0 0 64 64', '<path d="M13 12h38a5 5 0 0 1 5 5v21a5 5 0 0 1-5 5H31L20.500 53.500V43H13a5 5 0 0 1-5-5V17a5 5 0 0 1 5-5z"/><path d="M19 23h26M19 31h17" stroke-width="1.2"/>') },
    { id: 'b:d-clip', kind: 'deco', n: '클립', w: 64, h: 64, svg: SV('0 0 64 64', '<path d="M24 22v24.500a8 8 0 0 0 16 0V15.500a5.500 5.500 0 0 0-11 0V44a2.500 2.500 0 0 0 5 0V22"/>', 2) },
    { id: 'b:d-moon', kind: 'deco', n: '달과 별', w: 64, h: 64, svg: SV('0 0 64 64', '<path d="M43 42.500A20.500 20.500 0 1 1 25.500 11a16.500 16.500 0 0 0 17.500 31.500z"/><path d="M47 10l1.700 4.300 4.300 1.700-4.300 1.700L47 22l-1.700-4.300L41 16l4.300-1.700z" fill="currentColor" stroke="none"/><circle cx="54.500" cy="30" r="1.500" fill="currentColor" stroke="none"/>') },
    { id: 'b:d-ring', kind: 'deco', n: '동그라미', w: 96, h: 64, svg: SV('0 0 96 64', '<path d="M52 8C27 5.500 8 17 8.500 33c.5 15 20 24.500 42 23.500 21-1 37.500-11.500 37-26C87 17 70 7 44 10.500"/>', 2) },
    { id: 'b:d-tape', kind: 'deco', n: '마스킹 테이프', w: 120, h: 36, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 36"><path d="M4 4l4 4.700-4 4.700 4 4.600-4 4.700 4 4.700L4 32h112l-4-4.600 4-4.700-4-4.700 4-4.600-4-4.700L116 4z" fill="currentColor" fill-opacity=".32"/><path d="M14 13h92M14 23h92" stroke="currentColor" stroke-opacity=".4" stroke-width="1" stroke-dasharray="3 5" fill="none"/></svg>` }
  ]);
  const SEED = { rule: 'b:r-diamond', stamp: 'b:s-done', deco: 'b:d-star' };
  const all = () => { const c = (S.conf && S.conf.stickers) || {}; return (Array.isArray(c.list) ? c.list : []).filter(x => x && x.id); }, ok = x => !!KIND[x.kind] && (typeof x.svg === 'string' || typeof x.b === 'string');   // 저장은 늘 all()에서 — 모르는 것도 그대로 남김
  const mine = () => all().filter(x => ok(x) && !builtin(x)), over = id => (builtin({ id }) ? all().find(x => x.id === id && ok(x) && typeof x.svg === 'string') || null : null);   // over = 고쳐 쓰는 기본 것
  const list = () => BI.map(b => over(b.id) || b).concat(mine());
  const get = id => (id ? over(id) || BI.find(x => x.id === id) || mine().find(x => x.id === id) || null : null);
  const ownOf = (v, d0) => (v && typeof v === 'object' && typeof v.svg === 'string' ? { id: 'own', n: String(v.n || (d0 && d0.n) || ''), kind: KIND[v.kind] ? v.kind : (d0 && d0.kind) || 'stamp', svg: v.svg, w: v.w, h: v.h } : null);   // 붙여 둔 그 한 장만 고친 그림
  function save(L) { let n = 0; try { n = new Blob([JSON.stringify(L)]).size; } catch (e) { n = 0; } if (n > 900000) {   // 함의 한 칸(문서)은 1MB까지 — 넉넉히 아래에서 막음
    U.toast('내 스티커가 너무 많아요 — 안 쓰는 것을 지운 뒤 다시 저장해 주세요', 6000); return false; } Store.write('conf', 'stickers', { id: 'stickers', list: L, at: Date.now() }); Zine.redraw(); if (live) live(); return true; }   // 펼쳐 둔 책과 서랍에도 바로(v11.1 — 알림의 [되돌리기]도)
  let live = null;
  const refs = () => mine().filter(x => x.b).map(x => 'b:' + x.b);

  /* ---------- SVG 걸러 내기 — 허락한 태그 · 속성만, 바깥 주소 · script · 손잡이(on…) 없이 ---------- */
  const TAGS = new Set(['svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'defs', 'lineargradient', 'radialgradient', 'stop', 'clippath', 'mask', 'use', 'title']);
  const CASE = { lineargradient: 'linearGradient', radialgradient: 'radialGradient', clippath: 'clipPath' };
  const ATTR = new Set(['d', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'points', 'viewbox', 'transform', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-miterlimit', 'opacity', 'fill-opacity', 'stroke-opacity', 'fill-rule', 'clip-rule', 'font-size', 'font-family', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'letter-spacing', 'dx', 'dy', 'id', 'offset', 'stop-color', 'stop-opacity', 'gradientunits', 'gradienttransform', 'spreadmethod', 'fx', 'fy', 'clip-path', 'mask', 'href', 'preserveaspectratio', 'paint-order', 'vector-effect', 'textlength', 'lengthadjust', 'rotate', 'pathlength', 'clippathunits', 'maskunits']);
  const ACASE = { viewbox: 'viewBox', gradientunits: 'gradientUnits', gradienttransform: 'gradientTransform', spreadmethod: 'spreadMethod', preserveaspectratio: 'preserveAspectRatio', textlength: 'textLength', lengthadjust: 'lengthAdjust', pathlength: 'pathLength', clippathunits: 'clipPathUnits', maskunits: 'maskUnits' };
  const STYLEP = new Set(['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-miterlimit', 'opacity', 'fill-opacity', 'stroke-opacity', 'fill-rule', 'clip-rule', 'font-size', 'font-family', 'font-weight', 'font-style', 'text-anchor', 'letter-spacing', 'stop-color', 'stop-opacity', 'paint-order']);
  const okVal = v => { v = String(v); if (v.length > 30000 || /[<>]|javascript:|data:|expression|@import|&#/i.test(v)) return false; if (/url\s*\(/i.test(v)) return /^url\(\s*["']?#[\w:.-]+["']?\s*\)$/i.test(v.trim()); return true; };
  const CC = new Map();
  function cleanFull(text, pfx) {
    text = String(text || ''); const m = /<svg[\s\S]*<\/svg>/i.exec(text); if (!m || m[0].length > 400000) return null;
    let doc; try { doc = new DOMParser().parseFromString(m[0].replace(/<!DOCTYPE[\s\S]*?>/gi, '').replace(/<\?xml[\s\S]*?\?>/gi, ''), 'image/svg+xml'); } catch (e) { return null; }
    const root = doc.documentElement; if (!root || root.localName !== 'svg' || doc.querySelector('parsererror')) return null;
    // <style>의 쉬운 규칙(.이름 · 태그 · #이름)은 속성으로 옮기고 버림 — 다른 스티커 · 영상함 화면에 번지지 않게
    $$('style', root).forEach(st => { const css = String(st.textContent || '').replace(/\/\*[\s\S]*?\*\//g, ''); css.replace(/([^{}]+)\{([^{}]*)\}/g, (_, selr, body) => { selr.split(',').forEach(sr => { sr = sr.trim(); if (!/^[.#]?[\w-]+$/.test(sr)) return; let L = []; try { L = [...root.querySelectorAll(sr)]; } catch (e) { L = []; } L.forEach(n => body.split(';').forEach(dc => { const i = dc.indexOf(':'); if (i < 0) return; const p = dc.slice(0, i).trim().toLowerCase(), v = dc.slice(i + 1).trim(); if (STYLEP.has(p) && v && !n.hasAttribute(p)) n.setAttribute(p, v); })); }); return ''; }); });
    // <use>는 같은 그림 안의 조각만, 겹쳐 부르지 못하게(부른 것이 또 부르면 그릴 것이 끝없이 불어남) · 200개까지
    $$('use', root).forEach((u, i) => { const h = (u.getAttribute('href') || u.getAttribute('xlink:href') || '').trim(); let t = null; if (/^#[\w:.-]+$/.test(h)) { try { t = root.querySelector(`[id="${h.slice(1)}"]`); } catch (e) { t = null; } } if (i >= 200 || !t || t === u || t.localName === 'use' || t.querySelector('use') || t.contains(u)) u.remove(); });
    const ids = new Map(); if (pfx) $$('[id]', root).forEach(n => { const o = n.getAttribute('id'); if (/^[\w:.-]+$/.test(o)) ids.set(o, o.startsWith(pfx) ? o : pfx + o); });
    const ref = v => (pfx ? String(v).replace(/url\(\s*["']?#([\w:.-]+)["']?\s*\)/g, (a, o) => `url(#${ids.get(o) || o})`) : v);
    let count = 0;
    const out = n => {
      if (n.nodeType === 3) return /^(text|tspan|title)$/.test(n.parentNode.localName) ? esc(n.nodeValue) : '';
      if (n.nodeType !== 1) return ''; const ln = String(n.localName || '').toLowerCase(); if (!TAGS.has(ln) || ++count > 4000) return '';
      const tag = CASE[ln] || ln, at = {};
      const put = (k, v) => { k = String(k).toLowerCase().replace(/^xlink:/, ''); if (!ATTR.has(k) || v == null) return; v = String(v).trim(); if (!v || !okVal(v)) return; if (k === 'href') { if (!/^#[\w:.-]+$/.test(v)) return; if (pfx) v = '#' + (ids.get(v.slice(1)) || v.slice(1)); } else if (k === 'id') { if (!/^[\w:.-]+$/.test(v)) return; if (pfx) v = ids.get(v) || v; } else v = ref(v); at[ACASE[k] || k] = v; };
      (n.getAttribute('style') || '').split(';').forEach(dc => { const i = dc.indexOf(':'); if (i > 0) { const p = dc.slice(0, i).trim().toLowerCase(); if (STYLEP.has(p)) put(p, dc.slice(i + 1)); } });
      [...n.attributes].forEach(a => { if (a.name !== 'style') put(a.name, a.value); });
      if (ln === 'svg' && n === root) { delete at.width; delete at.height; delete at.x; delete at.y; delete at.id; }
      const kids = [...n.childNodes].map(out).join('');
      return `<${tag}${ln === 'svg' && n === root ? ' xmlns="http://www.w3.org/2000/svg"' : ''}${Object.keys(at).map(k => ` ${k}="${esc(at[k])}"`).join('')}>${kids}</${tag}>`;
    };
    let vb = (root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    if (vb.length !== 4 || vb.some(x => !Number.isFinite(x)) || vb[2] <= 0 || vb[3] <= 0) { const w = parseFloat(root.getAttribute('width')), h = parseFloat(root.getAttribute('height')); vb = [0, 0, w > 0 ? w : 100, h > 0 ? h : 100]; root.setAttribute('viewBox', vb.join(' ')); }
    const svg = out(root); if (!svg || svg.length > 80000 || !/<(path|rect|circle|ellipse|line|polyline|polygon|text|use)\b/.test(svg)) return null;
    return { svg, w: +vb[2].toFixed(2), h: +vb[3].toFixed(2) };
  }
  function clean(text, pfx) { const k = (pfx || '') + '\u0001' + text; if (CC.has(k)) return CC.get(k); const r = cleanFull(text, pfx), s = r ? r.svg : ''; if (CC.size > 300) CC.clear(); CC.set(k, s); return s; }
  const svgOf = d => (!d || typeof d.svg !== 'string' ? '' : BI.includes(d) ? d.svg : clean(d.svg, ''));   // 이 파일에 있는 것만 그대로 — 저장소에서 온 것은(고친 기본 것도) 걸러서
  const pageHex = v => (typeof Zine !== 'undefined' && Zine.hexIn(v)) || (getComputedStyle(document.documentElement).getPropertyValue(v) || '').trim(), inkOf = () => pageHex('--ink') || '#2B2A26';   // v9.14 책의 글자색을 바꾼 쪽이면 그 색
  const dataUrl = (d, c) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgOf(d).replace(/currentColor/g, colOf(c) || inkOf()));

  /* ---------- 그리기 ---------- */
  const ar = d => `${num(d.w, 1) || 1} / ${num(d.h, 1) || 1}`;
  function html(d, o = {}) {
    if (!d) return '';
    if (d.b) { const c = colOf(o.c); return c ? `<i class="zs-mk" data-mb="${esc(d.b)}" style="aspect-ratio:${ar(d)};background-color:${c}"></i>` : `<img class="zs-im" data-b="${esc(d.b)}" alt="" draggable="false" decoding="async" style="aspect-ratio:${ar(d)}">`; }
    const s = svgOf(d); return s ? s.replace('<svg ', '<svg class="zs-sv" aria-hidden="true" focusable="false" ') : '';
  }
  function ruleHtml(b) {
    const d = b.s === 'own' ? ownOf(b.v) : get(b.s); if (!d) return Zine.ruleHtml(b.k || 'line'); const fit = /^(mid|line|rep)$/.test(b.fit || '') ? b.fit : 'mid', c = colOf(b.c);
    if (fit === 'line') return `<span class="zr zr-s f-line"><i class="ln"></i>${html(d, { c })}<i class="ln"></i></span>`;
    if (fit === 'rep') return d.b ? `<span class="zr zr-s f-rep" data-rb="${esc(d.b)}" style="--zra:${(num(d.w, 1) / (num(d.h, 1) || 1)).toFixed(3)}"></span>` : `<span class="zr zr-s f-rep" style="--zra:${(num(d.w, 1) / (num(d.h, 1) || 1)).toFixed(3)};background-image:url(&quot;${esc(dataUrl(d, c || (b.tone === 'acc' ? pageHex('--accent') : b.tone === 'dim' ? pageHex('--ink-3') : '')))}&quot;)"></span>`;
    return `<span class="zr zr-s f-mid">${html(d, { c })}</span>`;
  }
  // PNG — ‘한 색으로’(가림막) · 이어 붙이기는 그림을 읽은 뒤에
  function hydrate(r) {
    if (!r) return;
    $$('[data-mb]', r).forEach(e => { if (e.dataset.ok) return; Scrap.blob(e.dataset.mb).then(x => { if (!x || !e.isConnected) return; e.dataset.ok = '1'; const u = `url("${x}")`; e.style.webkitMaskImage = u; e.style.maskImage = u; }); });
    $$('[data-rb]', r).forEach(e => { if (e.dataset.ok) return; Scrap.blob(e.dataset.rb).then(x => { if (!x || !e.isConnected) return; e.dataset.ok = '1'; e.style.backgroundImage = `url("${x}")`; }); });
  }

  /* ---------- 파일로 넣기 — SVG는 걸러서 글로 · PNG는 투명을 살려 그림 칸에 ---------- */
  const pngData = file => new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { try { let s = Math.min(1, 1200 / Math.max(im.naturalWidth || 1, im.naturalHeight || 1)), data = '', W = 0, HH = 0; for (let k = 0; k < 8; k++) { W = Math.max(1, Math.round(im.naturalWidth * s)); HH = Math.max(1, Math.round(im.naturalHeight * s)); const c = document.createElement('canvas'); c.width = W; c.height = HH; c.getContext('2d').drawImage(im, 0, 0, W, HH); data = c.toDataURL('image/png'); if (data.length <= 850000) break; s *= 0.78; } URL.revokeObjectURL(url); if (data.length > 850000) { rej(new Error('big')); return; } res({ data, w: W, h: HH }); } catch (e) { URL.revokeObjectURL(url); rej(e); } };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad')); }; im.src = url;
  });
  async function fromFiles(files, kind) {
    const made = [];
    for (const f of [...(files || [])].slice(0, 24)) {
      const name = String(f.name || '').replace(/\.[a-z0-9]+$/i, '').slice(0, 30), isSvg = /svg/i.test(f.type || '') || /\.svg$/i.test(f.name || '');
      try {
        if (isSvg) { const id = 'k' + U.uid(), c = cleanFull(await f.text(), id + '-'); if (!c) { U.toast(`‘${f.name || 'SVG'}’에서 그릴 것을 찾지 못했어요`, 4200); continue; } made.push({ id, n: name || KIND[kind || 'deco'], kind: kind || (c.w / c.h > 3 ? 'rule' : 'deco'), svg: c.svg, w: c.w, h: c.h, at: Date.now() }); }
        else if (/^image\//.test(f.type || '')) { const r = await pngData(f), bid = await Scrap.keepData(r, f.name || ''); made.push({ id: 'k' + U.uid(), n: name || KIND[kind || 'deco'], kind: kind || (r.w / r.h > 3 ? 'rule' : 'deco'), b: bid, w: r.w, h: r.h, at: Date.now() }); }
        else U.toast('PNG · SVG 파일만 넣을 수 있어요', 3600);
      } catch (e) { U.toast(`‘${f.name || '파일'}’${eulOf(f.name || '파일')} 읽지 못했어요`, 4200); }
    }
    if (made.length) { if (!save(all().concat(made))) return []; U.toast(`내 스티커에 ${made.length}개를 넣었어요`, 3200); }
    return made;
  }
  function remove(id) {
    const L = all(), d = L.find(x => x.id === id); if (!d) return; save(L.filter(x => x.id !== id));
    if (builtin(d)) { const n = (BI.find(x => x.id === id) || d).n || ''; U.toast(`‘${n}’${eulOf(n)} 처음 모양으로 되돌렸어요`, 6000, { label: '되돌리기', fn: () => save(all().filter(x => x.id !== id).concat([d])) }); return; }
    if (d.b) Store.write('gone', 'stk~' + d.b, { id: 'stk~' + d.b, ref: 'b:' + d.b, item: 'stickers', at: Date.now() });   // 그림 칸은 하루 뒤 정리(되돌리면 sweep이 표에서 지움)
    U.toast(`‘${d.n || KIND[d.kind]}’${eulOf(d.n || KIND[d.kind])} 서랍에서 지웠어요 — 붙여 둔 곳에서는 보이지 않게 돼요`, 6000, { label: '되돌리기', fn: () => { if (!all().some(x => x.id === d.id)) save(all().concat([d])); } });
  }
  const pickFiles = () => new Promise(res => { const inp = el('<input type="file" accept="image/png,image/svg+xml,.png,.svg" multiple hidden>'); document.body.appendChild(inp); inp.addEventListener('change', () => { const fs = [...inp.files]; inp.remove(); res(fs); }, { once: true }); inp.addEventListener('cancel', () => { inp.remove(); res([]); }, { once: true }); inp.click(); setTimeout(() => { if (inp.isConnected && !inp.files.length) { inp.remove(); res([]); } }, 120000); });

  /* ---------- 서랍 — 갈래 셋 · 기본 것과 내 것 · 파일 넣기 · 스티커 제작 ---------- */
  async function pick(o = {}) {
    let kind = KIND[o.kind] ? o.kind : 'stamp';
    const card = x => `<div class="zs-card${builtin(x) ? '' : ' mine'}" role="button" tabindex="0" data-id="${esc(x.id)}" title="${esc(x.n || '')}"><span class="zcv k-${x.kind}"${x.kind === 'stamp' && !x.b ? ' style="color:#B4523F"' : ''}>${html(x, {})}</span><b>${esc(x.n || KIND[x.kind])}</b><i class="ops"><button type="button" data-op="edit" title="스티커 제작에서 고치기" aria-label="고치기">${ic('edit')}</button>${builtin(x) ? (BI.includes(x) ? '' : `<button type="button" data-op="del" title="처음 모양으로" aria-label="처음 모양으로">${ic('restore')}</button>`) : `<button type="button" data-op="del" title="서랍에서 지우기" aria-label="지우기">${ic('trash')}</button>`}</i></div>`;
    const body = () => `<div class="zs-shelf"><div class="zs-tabs"><span class="seg">${KINDS.map(k => `<button type="button" data-kind="${k}" class="${k === kind ? 'on' : ''}">${KIND[k]}</button>`).join('')}</span><span class="sp"></span><button type="button" class="ibtn" data-do="file" title="PNG · SVG 파일을 내 스티커로">${ic('upload')}<span>파일 넣기 — PNG · SVG</span></button><button type="button" class="ibtn primary" data-do="make" title="스티커 제작 — 새로 그리거나 Claude에게 맡겨요">${ic('edit')}<span>스티커 제작</span></button></div><div class="zs-grid k-${kind}">${list().filter(x => x.kind === kind).map(card).join('')}</div><p class="zs-help">${kind === 'rule' ? '구분선은 조각으로 들어가요.' : '고른 조각에 붙어요 — 끌어서 옮겨요.'}</p></div>`;
    const r = await U.dialog({ title: '스티커 서랍', wide: true, cls: 'zs-shelfd', cancel: false, ok: '닫기', body: body(),
      onMount: (d, done) => { const redo = () => { const h = $('.dlg-body', d); if (h) { h.innerHTML = body(); hydrate(h); if (typeof Book !== 'undefined' && Book.hydrate) Book.hydrate(h); } }; redo(); live = () => { if (d.isConnected) redo(); else live = null; };
        d.addEventListener('click', async ev => { const t = ev.target, b = t.closest('.dlg-body button, .zs-card'); if (!b) return;
          if (b.dataset.kind) { kind = b.dataset.kind; redo(); return; }
          if (b.dataset.do === 'file') { const made = await fromFiles(await pickFiles(), kind); if (made.length) redo(); return; }
          if (b.dataset.do === 'make') { const nd = await make(null, { kind }); if (nd) { kind = nd.kind; redo(); } return; }
          const c = t.closest('.zs-card'); if (!c) return; const x = get(c.dataset.id); if (!x) return;
          if (b.dataset.op === 'edit') { const nd = await make(x); if (nd) { kind = nd.kind; redo(); } return; }
          if (b.dataset.op === 'del') { remove(x.id); redo(); return; }
          done({ id: x.id, kind: x.kind }); });
        d.addEventListener('keydown', ev => { const c = ev.target.closest && ev.target.closest('.zs-card'); if (c && (ev.key === 'Enter' || ev.key === ' ') && ev.target === c) { ev.preventDefault(); const x = get(c.dataset.id); if (x) done({ id: x.id, kind: x.kind }); } }); } });
    return r && r.id ? r : null;
  }

  /* ---------- 스티커 제작 ---------- */
  const SW = [['none', '없음'], ['currentColor', '따라가는 색 — 쓰는 곳에서 바꿈'], ['#2B2A26', '먹색'], ['#B4523F', '도장 빨강'], ['#D98A3A', '주황'], ['#E3B93C', '노랑'], ['#5E8C61', '풀빛'], ['#3F7D8C', '청록'], ['#3A5BA0', '남색'], ['#7A5BA6', '보라'], ['#C76A8E', '분홍'], ['#FFFFFF', '흰색']];
  const SHAPES = 'path,rect,circle,ellipse,line,polyline,polygon,text';
  const orderText = (svg, req, kind) => `[영상함 스티커 주문서]\n아래 SVG를 이렇게 고쳐 주세요: ${req || '(여기에 바라는 것을 적어 주세요)'}\n\n지킬 것\n1. 답은 고친 SVG 코드 하나만 — svg 코드 칸에 넣어 주세요(설명은 한두 줄).\n2. viewBox는 그대로 두고 width · height는 넣지 않습니다.\n3. 색은 되도록 currentColor(쓰는 곳에서 색을 바꿀 수 있게) — 꼭 필요한 색만 직접 적습니다.\n4. script · style · foreignObject · image · 바깥 주소(href · url)는 쓰지 않습니다. 글자는 <text>로 둡니다.\n5. 갈래: ${KIND[kind]}${kind === 'rule' ? '(가로로 긴 띠 — 양 끝이 자연스럽게 끝나게)' : kind === 'stamp' ? '(도장 — 테두리와 짧은 글자)' : ''} · 20KB 안쪽.\n\n지금 SVG\n\`\`\`svg\n${svg}\n\`\`\``;
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { try { const a = el('<textarea style="position:fixed;left:-9999px;top:0"></textarea>'); a.value = t; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } catch (e2) { return false; } } };
  const down = (name, href) => { const a = el('<a hidden></a>'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500); };
  const fileName = n => (String(n || '').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').trim().slice(0, 40) || '스티커');
  function toPng(svg, w, h, color) { return new Promise((res, rej) => { const k = Math.max(1, Math.min(8, 1024 / Math.max(w, h))), W = Math.round(w * k), HH = Math.round(h * k), s = svg.replace(/currentColor/g, colOf(color) || '#2B2A26').replace('<svg ', `<svg width="${W}" height="${HH}" `), im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = W; c.height = HH; c.getContext('2d').drawImage(im, 0, 0, W, HH); res(c.toDataURL('image/png')); } catch (e) { rej(e); } }; im.onerror = () => rej(new Error('bad')); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); }); }
  // o.one = 쪽에 붙여 둔 한 장(조각의 구분선도)에서 연 것 — [편집]이면 { one: 그림 }을 돌려줌(서랍에는 저장하지 않음). 그 밖에는 서랍에 저장한 스티커를 돌려줌
  async function make(src, o = {}) {
    let kind = (src && src.kind) || (KIND[o.kind] ? o.kind : 'deco');
    if (src && src.b) return makePng(src);
    const start = (src && svgOf(src)) || svgOf(BI.find(x => x.id === SEED[kind])); if (!start) return null;
    const hist = []; let cur = null, bg = 'paper', stage = null, D = null;
    const svgEl = () => $('svg', stage), ser = () => { const s = svgEl(); if (!s) return ''; $$('[data-zsel]', s).forEach(x => x.removeAttribute('data-zsel')); return new XMLSerializer().serializeToString(s); };
    const snap = () => { hist.push(ser()); if (hist.length > 30) hist.shift(); };
    const put = text => { const c = cleanFull(text, ''); if (!c) return false; stage.innerHTML = c.svg.replace('<svg ', '<svg class="zs-sv" '); cur = null; paint(); return true; };
    const swHtml = prop => SW.map(([v, n]) => `<button type="button" class="sw${v === 'none' ? ' no' : v === 'currentColor' ? ' cc' : ''}" data-sw="${v}" data-prop="${prop}" title="${esc(n)}" style="${/^#/.test(v) ? `background:${v}` : ''}"></button>`).join('') + `<button type="button" class="sw pk" data-sw="~" data-prop="${prop}" title="직접 고르기">${ic('pick')}</button>`;
    const valOf = (e, p) => { let n = e; while (n && n.nodeType === 1 && n !== stage) { const v = n.getAttribute(p); if (v) return v; n = n.parentNode; } return p === 'fill' ? '#000000' : 'none'; };
    function paint() {
      if (!D) return; const s = svgEl(), box = $('.zs-box', D), elp = $('.zs-el', D), has = !!(cur && cur.isConnected);
      $('.zs-st', D).dataset.bg = bg; $('.zs-st', D).style.color = colOf(o.c) || (kind === 'stamp' ? '#B4523F' : ''); $$('[data-bg]', $('.zs-pvb', D)).forEach(x => x.classList.toggle('on', x.dataset.bg === bg)); $$('[data-kind]', D).forEach(x => x.classList.toggle('on', x.dataset.kind === kind));
      $('[data-do="undo"]', D).disabled = !hist.length; elp.hidden = !has; $('.zs-selname', D).textContent = has ? ({ path: '선 · 면', rect: '네모', circle: '동그라미', ellipse: '타원', line: '선', polyline: '꺾은선', polygon: '여러 모', text: '글자' }[cur.localName] || '조각') + ' — 끌어서 옮겨요' : '미리 보기에서 조각을 눌러 고르세요';
      if (has) { const r = cur.getBoundingClientRect(), sr = $('.zs-st', D).getBoundingClientRect(); Object.assign(box.style, { left: (r.left - sr.left - 4) + 'px', top: (r.top - sr.top - 4) + 'px', width: (r.width + 8) + 'px', height: (r.height + 8) + 'px' }); box.hidden = false;
        const fv = valOf(cur, 'fill'), sv = valOf(cur, 'stroke'); $$('.sw[data-prop="fill"]', D).forEach(x => x.classList.toggle('on', x.dataset.sw.toLowerCase() === String(fv).toLowerCase())); $$('.sw[data-prop="stroke"]', D).forEach(x => x.classList.toggle('on', x.dataset.sw.toLowerCase() === String(sv).toLowerCase()));
        $('.zs-swv', D).textContent = (parseFloat(getComputedStyle(cur).strokeWidth) || 0).toFixed(1).replace(/\.0$/, ''); const op = num(cur.getAttribute('opacity'), 1); $$('[data-eop]', D).forEach(x => x.classList.toggle('on', Math.abs(+x.dataset.eop - op) < .05));
        const tx = $('.zs-tx', D), isT = cur.localName === 'text'; tx.hidden = !isT; if (isT && document.activeElement !== $('.zs-text', D)) $('.zs-text', D).value = cur.textContent; }
      else box.hidden = true;
      const ro = s ? num(s.getAttribute('opacity'), 1) : 1; $$('[data-aop]', D).forEach(x => x.classList.toggle('on', Math.abs(+x.dataset.aop - ro) < .05));
      const texts = s ? $$('text', s) : []; $('.zs-texts', D).innerHTML = texts.length ? texts.map((t, i) => `<button type="button" data-ti="${i}" class="${t === cur ? 'on' : ''}">${esc((t.textContent || '').trim().slice(0, 12) || '글자')}</button>`).join('') : '';
      $('.zs-textsw', D).hidden = !texts.length;
    }
    const res = await U.dialog({ title: '스티커 제작', text: !src ? '여기서 고치거나, Claude에게 맡겨 받은 그림을 붙여넣어요.' : o.one ? (kind === 'rule' ? '이 구분선만 고쳐요.' : '붙여 둔 이 한 장만 고쳐요.') : '붙여 둔 곳에서도 함께 바뀌어요.', wide: true, cls: 'zs-mkd', ok: src ? '편집' : '내 스티커에 저장', extra: src ? [{ id: 'new', label: '내 스티커에 저장' }] : [],
      body: `<div class="zs-maker"><div class="zs-pv"><div class="zs-st" data-bg="paper"><i class="zs-box" hidden></i></div><div class="zs-pvb"><span class="seg" title="바탕">${[['paper', '종이'], ['dark', '어두운 바탕'], ['grid', '투명']].map(([k, n]) => `<button type="button" data-bg="${k}">${n}</button>`).join('')}</span><button type="button" class="ibtn" data-do="undo" title="되돌리기">${ic('restore')}<span>되돌리기</span></button></div>
          <div class="zs-ai"><h6>Claude에게 맡기기 <em>바라는 것을 적고 주문서를 복사해 대화에 붙여넣어요</em></h6>
            <textarea class="zs-req" rows="2" maxlength="600" placeholder="예: 가운데 마름모를 작은 하트로 바꾸고 양옆 선은 점선으로" aria-label="Claude에게 바라는 것"></textarea>
            <div class="zs-btns"><button type="button" class="ibtn zs-ask" data-do="ask" title="주문서를 복사하고 Claude 새 대화를 새 탭으로 열어요">${ic('out')}<span>Claude 대화 열기</span></button><button type="button" class="ibtn" data-do="paste">${ic('clip')}<span>받은 SVG 붙여넣기</span></button><button type="button" class="ibtn" data-do="order" title="주문서만 복사 — 이미 열어 둔 대화에 붙여넣을 때">${ic('copy')}<span>주문서만 복사</span></button></div>
            <p class="zs-help">① 바라는 것을 적고 [Claude 대화 열기] — 새 대화에 주문서가 들어가 있어요(비어 있으면 Ctrl+V) → ② 보내고, 받은 SVG 코드를 복사 → ③ 여기로 돌아와 [받은 SVG 붙여넣기](이 창에서 Ctrl+V도 돼요). 받은 그림에서 script · 바깥 주소는 걸러 내고 그려요.</p></div></div>
        <div class="zs-side"><div class="zs-row"><span>이름</span><input class="zs-name" maxlength="30" value="${esc((src && src.n) || '')}" placeholder="이름" aria-label="이름"></div>
          <div class="zs-row"><span>갈래</span><span class="seg">${KINDS.map(k => `<button type="button" data-kind="${k}">${KIND[k]}</button>`).join('')}</span></div>
          <h6>조각 더하기 <em>누르면 가운데에 생겨요 — 끌어서 옮겨요</em></h6>
          <div class="zs-btns zs-adds">${[['text', '글자'], ['line', '선'], ['circle', '동그라미'], ['rect', '네모'], ['star', '별'], ['heart', '하트']].map(([k, n]) => `<button type="button" class="ibtn" data-add="${k}">${n}</button>`).join('')}</div>
          <h6>고른 조각 <em class="zs-selname"></em></h6>
          <div class="zs-el" hidden><div class="zs-row"><span>채움</span><div class="zs-sws">${swHtml('fill')}</div></div><div class="zs-row"><span>선</span><div class="zs-sws">${swHtml('stroke')}</div></div>
            <div class="zs-row"><span>선 굵기</span><span class="seg"><button type="button" data-do="thin" aria-label="가늘게"><b>−</b></button><b class="zs-swv">0</b><button type="button" data-do="thick" aria-label="굵게"><b>＋</b></button></span></div>
            <div class="zs-row"><span>투명도</span><span class="seg">${[1, .8, .6, .4, .2].map(v => `<button type="button" data-eop="${v}">${v * 100}</button>`).join('')}</span></div>
            <div class="zs-row"><span>크기</span><span class="seg"><button type="button" data-do="small" aria-label="작게"><b>−</b></button><button type="button" data-do="big" aria-label="크게"><b>＋</b></button></span><span class="zs-lb2">돌리기</span><span class="seg"><button type="button" data-do="rotl" aria-label="왼쪽으로 돌리기" title="왼쪽으로 돌리기">${ic('rotL')}</button><button type="button" data-do="rotr" aria-label="오른쪽으로 돌리기" title="오른쪽으로 돌리기">${ic('rotR')}</button></span></div>
            <div class="zs-row zs-tx" hidden><span>글자</span><input class="zs-text" maxlength="40" aria-label="도장 글자"></div>
            <div class="zs-row"><span></span><div class="zs-btns"><button type="button" class="ibtn" data-do="front">맨 앞으로</button><button type="button" class="ibtn dz" data-do="del">${ic('trash')}<span>이 조각 빼기</span></button></div></div></div>
          <div class="zs-row zs-textsw" hidden><span>글자</span><div class="zs-texts"></div></div>
          <h6>전체</h6>
          <div class="zs-row"><span>투명도</span><span class="seg">${[1, .8, .6, .4, .2].map(v => `<button type="button" data-aop="${v}">${v * 100}</button>`).join('')}</span></div>
          <div class="zs-row"><span>색</span><div class="zs-btns"><button type="button" class="ibtn" data-do="mono" title="색을 전부 ‘따라가는 색’으로 — 붙인 곳에서 색을 바꿀 수 있게">전부 ‘따라가는 색’으로</button></div></div>
          <div class="zs-row"><span>처음부터</span><div class="zs-btns"><button type="button" class="ibtn" data-do="blank" title="그림을 비우고 빈 판에서 — [조각 더하기]로 하나씩 놓아요">빈 판으로</button></div></div>
          <h6>파일로</h6><div class="zs-btns"><button type="button" class="ibtn" data-do="svg">${ic('download')}<span>SVG 내려받기</span></button><button type="button" class="ibtn" data-do="png">${ic('download')}<span>PNG 내려받기</span></button><button type="button" class="ibtn" data-do="file">${ic('upload')}<span>SVG 열기</span></button></div></div></div>`,
      onMount: d => { D = d; twin(d); stage = el('<div class="zs-stage"></div>'); $('.zs-st', d).insertBefore(stage, $('.zs-box', d)); put(start);
        const setAttr = (p, v) => { if (!cur) return; snap(); if (v == null) cur.removeAttribute(p); else cur.setAttribute(p, v); paint(); };
        const applyText = text => { const before = ser(); if (!/<svg/i.test(text || '')) { U.toast('붙여넣은 글에서 SVG를 찾지 못했어요 — <svg …> 로 시작하는 코드를 복사해 주세요', 5000); return; } if (!put(text)) { stage.innerHTML = ''; put(before); U.toast('이 SVG는 그릴 수 없어요 — 주문서의 ‘지킬 것’대로 다시 받아 주세요', 5000); return; } hist.push(before); paint(); U.toast('받은 그림을 반영했어요 — 마음에 안 들면 [되돌리기]', 3600); };
        // 조각 옮기기 · 크기 · 돌리기 — 조각의 transform을 matrix 하나로 모아 적음(되돌리기는 그림 전체를 되돌림)
        const fx = n => +(+n).toFixed(2), I = () => svgEl().createSVGMatrix();
        const matOf = e => { let c = null; try { c = e.transform.baseVal.consolidate(); } catch (err) { c = null; } return c ? c.matrix : I(); };
        const setMat = (e, m) => { const z = [m.a, m.b, m.c, m.d, m.e, m.f].map(v => +v.toFixed(3)); if (z.some(v => !Number.isFinite(v))) return; if (z.join() === '1,0,0,1,0,0') e.removeAttribute('transform'); else e.setAttribute('transform', `matrix(${z.join(' ')})`); };
        const about = fn => { if (!cur) return; let bb; try { bb = cur.getBBox(); } catch (err) { return; } snap(); const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2; setMat(cur, matOf(cur).multiply(fn(I().translate(cx, cy)).translate(-cx, -cy))); paint(); };
        const vbOf = () => { const v = (svgEl().getAttribute('viewBox') || '0 0 100 100').trim().split(/[\s,]+/).map(Number); return { x: v[0] || 0, y: v[1] || 0, w: v[2] > 0 ? v[2] : 100, h: v[3] > 0 ? v[3] : 100 }; };
        const addShape = k => {
          const sv = svgEl(), v = vbOf(), cx = fx(v.x + v.w / 2), cy = fx(v.y + v.h / 2), u = Math.min(v.w, v.h), NS = 'http://www.w3.org/2000/svg'; if ($$(SHAPES, sv).length >= 400) { U.toast('조각이 너무 많아요'); return; }
          const mk = (tag, at) => { const n = document.createElementNS(NS, tag); Object.keys(at).forEach(k2 => n.setAttribute(k2, String(at[k2]))); return n; };
          const ln = { fill: 'none', stroke: 'currentColor', 'stroke-width': fx(Math.max(.8, u * .045)), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, fl = { fill: 'currentColor', stroke: 'none' };
          const pts = (L, sc) => L.map(([c, ...n]) => c + n.map((q, i) => fx((i % 2 ? cy : cx) + q * sc)).join(' ')).join('');
          let e; snap();
          if (k === 'text') { e = mk('text', Object.assign({ x: cx, y: fx(cy + u * .12), 'text-anchor': 'middle', 'font-size': fx(u * .34), 'font-weight': '700', 'font-family': "'Noto Serif KR',serif" }, fl)); e.textContent = '글자'; }
          else if (k === 'circle') e = mk('circle', Object.assign({ cx, cy, r: fx(u * .3) }, ln));
          else if (k === 'rect') e = mk('rect', Object.assign({ x: fx(cx - u * .34), y: fx(cy - u * .24), width: fx(u * .68), height: fx(u * .48), rx: fx(u * .05) }, ln));
          else if (k === 'line') e = mk('path', Object.assign({ d: `M${fx(v.x + v.w * .14)} ${cy}H${fx(v.x + v.w * .86)}` }, ln));
          else if (k === 'star') e = mk('path', Object.assign({ d: Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = (i % 2 ? .1 : .24) * u; return `${i ? 'L' : 'M'}${fx(cx + r * Math.sin(a))} ${fx(cy - r * Math.cos(a))}`; }).join('') + 'z' }, fl));
          else if (k === 'heart') e = mk('path', Object.assign({ d: pts([['M', 0, .3], ['C', -.42, .02, -.4, -.3, -.19, -.3], ['C', -.09, -.3, -.02, -.24, 0, -.16], ['C', .02, -.24, .09, -.3, .19, -.3], ['C', .4, -.3, .42, .02, 0, .3]], u * .72) + 'z' }, fl));
          else { hist.pop(); return; }
          sv.appendChild(e); cur = e; paint(); if (k === 'text') { const inp = $('.zs-text', d); if (inp) { inp.focus(); inp.select(); } }
        };
        let drag = null; const st = $('.zs-st', d);
        st.addEventListener('pointerdown', ev => { if (ev.button) return; const t = ev.target.closest && ev.target.closest(SHAPES), hit = t && stage.contains(t) ? t : null; cur = hit; paint(); if (!hit) return; let P; try { P = hit.parentNode.getScreenCTM().inverse(); } catch (err) { return; } drag = { t: hit, x: ev.clientX, y: ev.clientY, P, M: matOf(hit), on: false, id: ev.pointerId }; try { st.setPointerCapture(ev.pointerId); } catch (err) { /* */ } ev.preventDefault(); });
        st.addEventListener('pointermove', ev => { if (!drag || ev.pointerId !== drag.id) return; if (!drag.on) { if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 3) return; drag.on = true; snap(); } const p = svgEl().createSVGPoint(); p.x = drag.x; p.y = drag.y; const a0 = p.matrixTransform(drag.P); p.x = ev.clientX; p.y = ev.clientY; const a1 = p.matrixTransform(drag.P); setMat(drag.t, I().translate(a1.x - a0.x, a1.y - a0.y).multiply(drag.M)); paint(); });
        const dragEnd = ev => { if (!drag || (ev && ev.pointerId !== drag.id)) return; try { st.releasePointerCapture(drag.id); } catch (err) { /* */ } drag = null; paint(); };
        st.addEventListener('pointerup', dragEnd); st.addEventListener('pointercancel', dragEnd);
        d.addEventListener('input', ev => { if (ev.target.matches('.zs-text') && cur && cur.localName === 'text') { if (!ev.target.dataset.s) { snap(); ev.target.dataset.s = '1'; } cur.textContent = ev.target.value; paint(); } });
        d.addEventListener('focusout', ev => { if (ev.target.matches('.zs-text')) delete ev.target.dataset.s; });
        d.addEventListener('paste', ev => { const t = (ev.clipboardData || window.clipboardData).getData('text/plain') || ''; if (/<svg[\s\S]*<\/svg>/i.test(t)) { ev.preventDefault(); ev.stopPropagation(); applyText(t); } });
        d.addEventListener('click', async ev => { const b = ev.target.closest('.dlg-body button'); if (!b) return; const ds = b.dataset;
          if (ds.bg) { bg = ds.bg; paint(); return; } if (ds.kind) { kind = ds.kind; paint(); return; }
          if (ds.ti) { cur = $$('text', svgEl())[+ds.ti] || null; paint(); const inp = $('.zs-text', d); if (cur && inp) { inp.focus(); inp.select(); } return; }
          if (ds.sw) { if (!cur) return; if (ds.sw === '~') { const rc = b.getBoundingClientRect(), p = ds.prop, was = cur.getAttribute(p), tgt = cur; let first = true; Picker.open({ x: rc.left, y: rc.bottom + 6, value: /^#/.test(valOf(cur, p)) ? valOf(cur, p) : '#3A5BA0', alpha: false, title: p === 'fill' ? '채움 색' : '선 색', onPreview: hex => { if (first) { snap(); first = false; } tgt.setAttribute(p, hex); }, onPick: hex => { if (first) snap(); tgt.setAttribute(p, hex); paint(); }, onCancel: () => { if (!first) { if (was == null) tgt.removeAttribute(p); else tgt.setAttribute(p, was); hist.pop(); } paint(); } }); return; } setAttr(ds.prop, ds.sw); return; }
          if (ds.eop) { setAttr('opacity', +ds.eop >= 1 ? null : ds.eop); return; }
          if (ds.aop) { snap(); const s = svgEl(); if (+ds.aop >= 1) s.removeAttribute('opacity'); else s.setAttribute('opacity', ds.aop); paint(); return; }
          if (ds.add) { addShape(ds.add); return; }
          const a = ds.do; if (!a) return;
          if (a === 'undo') { if (hist.length) { const t = hist.pop(); if (!put(t)) { if (/^<svg[^>]*(\/>|>\s*<\/svg>)$/.test(t)) stage.innerHTML = t; cur = null; paint(); } } return; }   // 빈 판(그릴 것이 없는 그림)은 걸러 내기를 거치지 않고 그대로 — 영상함이 만든 빈 svg뿐
          if (a === 'small' || a === 'big') { about(m => m.scale(a === 'big' ? 1.12 : 1 / 1.12)); return; }
          if (a === 'rotl' || a === 'rotr') { about(m => m.rotate(a === 'rotr' ? 15 : -15)); return; }
          if (a === 'blank') { snap(); const z = kind === 'rule' ? [240, 22] : kind === 'stamp' ? [120, 120] : [64, 64]; stage.innerHTML = `<svg class="zs-sv" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${z[0]} ${z[1]}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"></svg>`; cur = null; paint(); U.toast('빈 판이에요 — [조각 더하기]로 하나씩 놓거나, Claude에게 맡겨 보세요', 4200); return; }
          if (a === 'thin' || a === 'thick') { if (!cur) return; const w = parseFloat(getComputedStyle(cur).strokeWidth) || 0; setAttr('stroke-width', String(+Math.max(.2, Math.min(14, w + (a === 'thick' ? .4 : -.4))).toFixed(1))); if (valOf(cur, 'stroke') === 'none') cur.setAttribute('stroke', 'currentColor'); paint(); return; }
          if (a === 'front') { if (cur && cur.parentNode) { snap(); cur.parentNode.appendChild(cur); paint(); } return; }
          if (a === 'del') { if (!cur) return; if ($$(SHAPES, svgEl()).length < 2) { U.toast('마지막 조각은 뺄 수 없어요'); return; } snap(); cur.remove(); cur = null; paint(); return; }
          if (a === 'mono') { snap(); const s = svgEl(); [s].concat($$('*', s)).forEach(n => ['fill', 'stroke', 'stop-color'].forEach(p => { const v = n.getAttribute(p); if (v && v !== 'none' && !/^url\(/.test(v)) n.setAttribute(p, 'currentColor'); })); paint(); U.toast('전부 ‘따라가는 색’으로 바꿨어요 — 붙인 곳에서 색을 고르면 그 색이 돼요', 4200); return; }
          if (a === 'order' || a === 'ask') {   // Claude에게 맡기기 — 사이트 안에서 바로 부르지는 못함(열쇠를 넣을 수 없는 공개 사이트). 주문서를 복사하고, [Claude 대화 열기]는 새 대화를 새 탭으로(주문서를 미리 넣어 — 안 들어가 있으면 붙여넣기)
            const c0 = cleanFull(ser(), ''); if (!c0) return; const text = orderText(c0.svg, $('.zs-req', d).value.trim(), kind), pr = copy(text);
            if (a === 'ask') { const q = encodeURIComponent(text); try { window.open('https://claude.ai/new' + (q.length <= 12000 ? '?q=' + q : ''), '_blank', 'noopener'); } catch (e) { /* 새 탭이 막혀도 복사는 됨 */ } }
            const ok = await pr; U.toast(a === 'ask' ? (ok ? 'Claude 새 대화를 열었어요 — 주문서가 들어가 있으면 그대로 보내고, 비어 있으면 Ctrl+V. 받은 SVG 코드를 복사해 와서 [받은 SVG 붙여넣기]' : 'Claude 새 대화를 열었어요 — 주문서가 비어 있으면 [주문서만 복사]를 눌러 붙여넣어 주세요') : ok ? '주문서를 복사했어요 — Claude 대화에 붙여넣고, 받은 SVG를 여기에 붙여넣어 주세요' : '복사하지 못했어요 — 다시 눌러 주세요', a === 'ask' ? 9000 : 5200); return; }
          if (a === 'paste') { let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) { U.toast('이 창을 한 번 누른 뒤 Ctrl+V로 붙여넣어 주세요', 4200); return; } applyText(t); return; }
          if (a === 'file') { const inp = el('<input type="file" accept="image/svg+xml,.svg" hidden>'); document.body.appendChild(inp); inp.addEventListener('change', async () => { const f = inp.files[0]; inp.remove(); if (f) applyText(await f.text()); }, { once: true }); inp.click(); return; }
          if (a === 'svg' || a === 'png') { const c = cleanFull(ser(), ''); if (!c) return; const nm = fileName($('.zs-name', d).value || (src && src.n) || KIND[kind]); if (a === 'svg') down(nm + '.svg', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(c.svg)); else { try { down(nm + '.png', await toPng(c.svg, c.w, c.h)); } catch (e) { U.toast('PNG로 바꾸지 못했어요'); } } return; }
        });
        new ResizeObserver(() => paint()).observe($('.zs-st', d)); } });
    if (!res || !D) return null;
    let fresh = !src || res.__extra === 'new', id = 'k' + U.uid(), c = cleanFull(ser(), id + '-'); if (!c) { U.toast('저장할 그림이 없어요'); return null; }
    const big = !fresh && !!o.one && c.svg.length > OWNMAX; if (big) fresh = true;   // 붙여 둔 한 장의 그림은 책 안에 담김 — 너무 크면 서랍에 두고 붙임
    const t = ($('.zs-name', D).value || '').trim().slice(0, 30), nm = fresh && src && (!t || t === src.n) ? nameOf(`${src.n || KIND[kind]}`) : t || (src && src.n) || KIND[kind];
    if (!fresh && o.one) return { one: { n: nm, kind, svg: c.svg, w: c.w, h: c.h } };
    if (!fresh) { id = src.id; c = cleanFull(ser(), id.replace(/[^\w-]/g, '') + '-') || c; }
    const def = { id, n: nm, kind, svg: c.svg, w: c.w, h: c.h, at: Date.now() }, L = all(), was = L.find(x => x.id === id);
    if (!save(was ? L.map(x => (x.id === id ? def : x)) : L.concat([def]))) return null;
    if (fresh) U.toast(big ? `그림이 커서 내 스티커에도 넣어 두었어요 — ‘${nm}’` : `내 스티커에 ‘${nm}’${eulOf(nm)} 넣었어요`, 3600);
    else U.toast(`‘${nm}’${eulOf(nm)} 고쳤어요 — 붙여 둔 곳에서도 바뀌었어요`, 6000, { label: '되돌리기', fn: () => { const M = all(); save(was ? M.map(x => (x.id === id ? was : x)) : M.filter(x => x.id !== id)); } });
    return def;
  }
  const OWNMAX = 30000, nameOf = n => { const T = new Set(list().map(x => x.n)); let i = 2; while (T.has(`${n} ${i}`)) i++; return `${n} ${i}`; };   // 새로 하나 — ‘둥근 도장 2’, 있으면 3 …
  const twin = d => { const f = $('.dlg-ft', d), x = f && f.children.length > 3 ? f.firstElementChild : null; if (x) { x.classList.add('line'); f.insertBefore(x, f.lastElementChild); } };   // 단추 둘을 나란히 — [취소] [내 스티커에 저장] [편집]
  async function makePng(d0) {   // PNG는 이름 · 갈래만(색 · 조각은 SVG에서)
    let kind = d0.kind; if (builtin(d0)) return null;
    const v = await U.dialog({ title: '스티커 — PNG', text: 'PNG는 이름과 갈래만 고쳐요. 색은 붙인 곳의 [색]에서 ‘한 색으로’, 투명도도 붙인 곳에서 정해요. 조각을 고치려면 SVG로 넣어 주세요.', ok: '편집', extra: [{ id: 'new', label: '내 스티커에 저장' }], cls: 'zs-pngd',
      body: `<div class="zs-maker one"><div class="zs-pv"><div class="zs-st" data-bg="grid">${html(d0, {})}</div></div><div class="zs-side"><div class="zs-row"><span>이름</span><input class="zs-name" maxlength="30" value="${esc(d0.n || '')}" aria-label="이름"></div><div class="zs-row"><span>갈래</span><span class="seg">${KINDS.map(k => `<button type="button" data-kind="${k}" class="${k === kind ? 'on' : ''}">${KIND[k]}</button>`).join('')}</span></div></div></div>`,
      onMount: d => { twin(d); if (typeof Book !== 'undefined' && Book.hydrate) Book.hydrate(d); d.addEventListener('click', ev => { const b = ev.target.closest('[data-kind]'); if (b) { kind = b.dataset.kind; $$('[data-kind]', d).forEach(x => x.classList.toggle('on', x === b)); } }); d.addEventListener('input', ev => { if (ev.target.matches('.zs-name')) d.dataset.nm = ev.target.value; }); d.dataset.nm = d0.n || ''; makePng.d = d; } });
    if (!v) return null; const fresh = v.__extra === 'new', t = ((makePng.d && makePng.d.dataset.nm) || '').trim().slice(0, 30), nm = fresh && (!t || t === d0.n) ? nameOf(d0.n || KIND[kind]) : t || d0.n || KIND[kind], def = Object.assign({}, d0, { n: nm, kind, at: Date.now() }, fresh ? { id: 'k' + U.uid() } : {});
    if (!save(fresh ? all().concat([def]) : all().map(x => (x.id === d0.id ? def : x)))) return null; if (fresh) U.toast(`내 스티커에 ‘${nm}’${eulOf(nm)} 넣었어요`, 3600); return def;
  }
  return { KIND, list, get, over, ownOf, html, ruleHtml, hydrate, pick, make, fromFiles, remove, clean, cleanFull, refs, ruleSvg, orderText, toPng, _mine: mine };
})();
