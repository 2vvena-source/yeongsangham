/* ============================================================
   util.js · 잔손 도구: 아이디, DOM, 메뉴, 대화상자, 알림
   ============================================================ */
const U = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const uid = () => Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 7);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const now = () => Date.now();
  const fmtDate = ts => { if (!ts) return ''; const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const fmtTime = ts => { if (!ts) return ''; const d = new Date(ts); return `${fmtDate(ts)} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; };
  const koSort = (a, b) => String(a).localeCompare(String(b), 'ko');

  // 알림 한 줄
  let toastT, toastXY = null;
  const toastMove = e => { toastXY = [e.clientX, e.clientY]; };   // 단추 여럿인 알림이 떠 있는 동안만 듣는다(손이 알림 위에 있는지 — 아래 v1.24)
  // act(v0.44 — 원고 메모 지우기): { label, fn } — 알림 끝에 단추 하나(‘되돌리기’ 등). 단추가 있는 알림은 그 동안만 누를 수 있다
  // v1.24(작가 11/13 ‘보낸 뒤 그곳으로 바로 가서 확인’ — arrive.js): act가 배열이면 단추 여럿(‘가서 보기’ · ‘들춰 보기’ — 묶음 .tgrp · 알림에 .tacts).
  //   단추가 있는 알림은 걷힐 때에 손(마우스)이 올라가 있거나 단추에 키보드 초점이 있으면 2.5초씩 더 머묾(읽고 누를 틈 — 손가락 화면은 손을 올려 둘 수 없으니 그대로 걷힘).
  //   단추 여럿인 알림은 오래(8초) 떠 있으므로 글 자리는 눌림을 아래로 보내고 단추만 눌린다(app.css — 아래의 카드 · 열차를 막지 않게). 그래서 손이 글 위에 있는지는 :hover로 알 수 없어 떠 있는 동안만 손 자리를 듣는다
  function toast(msg, ms = 2400, act = null) {
    let t = $('#toast'); if (!t) { t = el('<div class="toast" id="toast"></div>'); document.body.appendChild(t); }
    const acts = (Array.isArray(act) ? act : [act]).filter(a => a && a.label);
    const unhear = () => { document.removeEventListener('pointermove', toastMove); toastXY = null; };
    const hide = () => { $$('.tact', t).forEach(b => { if (document.activeElement === b) b.blur(); b.tabIndex = -1; }); t.classList.remove('on', 'act', 'tacts'); unhear(); };   // 걷힌 알림의 단추에 초점이 남아 Space · Enter로 다시 눌리지 않게
    const over = () => { if (!toastXY) return false; const r = t.getBoundingClientRect(); return toastXY[0] >= r.left && toastXY[0] <= r.right && toastXY[1] >= r.top && toastXY[1] <= r.bottom; };
    const held = () => t.classList.contains('act') && ((matchMedia('(hover:hover)').matches && (t.matches(':hover') || over())) || t.contains(document.activeElement));
    const later = d => { clearTimeout(toastT); toastT = setTimeout(() => { if (held()) later(2500); else hide(); }, d); };
    unhear();
    if (acts.length) {
      const btns = acts.map(a => `<button type="button" class="tact">${esc(a.label)}</button>`).join('');
      t.innerHTML = `<span>${esc(msg)}</span>${acts.length > 1 ? `<span class="tgrp">${btns}</span>` : btns}`; t.classList.add('act'); t.classList.toggle('tacts', acts.length > 1);
      $$('.tact', t).forEach((b, i) => b.addEventListener('click', () => { clearTimeout(toastT); hide(); try { acts[i].fn && acts[i].fn(); } catch (e) { console.warn('toast', e); } }));
      if (acts.length > 1) document.addEventListener('pointermove', toastMove, { passive: true });
    } else { t.textContent = msg; t.classList.remove('act', 'tacts'); }
    t.classList.add('on'); later(ms);
  }

  // 우클릭 메뉴. items: [{id,label,icon?(UI 아이콘),svg?(SET 아이콘 — 카트 고르기처럼 고른 아이콘을 보일 때),ihtml?(그림 그대로 — 상태 점 셋 등),danger?,sub?,dim?,on?,color?,hint?,kids?} | 'sep' | {header}]
  // v0.41(작가 10/23 ‘문서 우클릭 1안 — 옆에 나오는 것으로 · 너무 길게 늘어지지 않게 · 가독성 좋게’):
  //   kids가 있는 줄은 오른쪽 끝에 › — 손을 올리면(마우스) 또는 누르면(손가락 · 클릭) 그 줄 옆에 작은 메뉴가 붙어 나온다.
  //   오른쪽에 자리가 없으면 왼쪽, 둘 다 없으면(폰) 그 자리에서 바뀌고 맨 위에 ‹ 돌아가기. 키보드 → 열고 ← 닫음, Esc는 메뉴 전체를 닫음.
  //   hint = 줄 오른쪽의 옅은 글(지금 값 · 단축키). 옆 메뉴는 큰 메뉴 안에 들어 있어(.msub) 바깥을 누르면 함께 닫힌다.
  //   v0.79(작가 10/30 ‘메뉴 줄을 눌러도 아무 일 없음’): 바깥 누르기 · Esc 듣기는 한 박자 뒤에 붙는데, 그 전에 다른 메뉴가 열려 이 메뉴가 닫히면
  //   그 듣기가 거둬지지 않고 남아 그 뒤 모든 메뉴를 줄을 누르는 순간 닫았다(새로고침 전까지) — 붙이는 타이머를 닫을 때 함께 거두고(tWire),
  //   듣기는 제 메뉴만 닫고(own), 다른 메뉴에 밀려 닫혀도 약속은 null로 끝낸다(settle).
  function menu(items, x, y, o = {}) {   // o.peek(id | null) — 줄이나 그림 칸에 손을 올린 동안 비쳐 보기(v12 — 떠나거나 닫으면 null)
    return new Promise(resolve => {
      closeMenu();
      const m = el('<div class="menu" role="menu"></div>');
      let sub = null, subOf = null, tOpen = 0, tClose = 0, drilled = null, settled = false, tWire = 0, closed = false, picked = null;
      const settle = v => { if (settled) return; settled = true; resolve(v); };
      const own = () => { if (openMenuEl === m) closeMenu(); else if (m._close) m._close(); };   // 제 메뉴만 닫기(다른 메뉴가 떠 있으면 그것은 그대로)
      const pick = id => { picked = id; settle(id); own(); }; let pkd = null; const peek = id => { if (!o.peek || pkd === id) return; pkd = id; o.peek(id); }, eye = (b, id) => { if (!o.peek) return; b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') peek(id); }); b.addEventListener('focus', () => peek(id)); };
      const clear = () => { clearTimeout(tOpen); clearTimeout(tClose); };
      const closeSub = () => { clear(); if (sub) { sub.remove(); sub = null; } if (subOf) { subOf.classList.remove('open'); subOf.setAttribute('aria-expanded', 'false'); subOf = null; } };
      const row = (it, inner) => {
        const kids = !inner && it.kids && it.kids.length ? it.kids : null;
        const ic = it.ihtml || (it.icon ? Icons.ui(it.icon) : it.svg ? Icons.svg(it.svg, 'ic') : '');
        const b = el(`<button role="menuitem" class="${it.danger ? 'danger' : ''} ${it.sub ? 'sub' : ''} ${it.dim ? 'dim' : ''} ${it.on ? 'on' : ''} ${kids ? 'haskids' : ''}" ${kids ? 'aria-haspopup="menu" aria-expanded="false"' : ''}>${it.color && ic ? ic.replace('<svg', `<svg style="color:${esc(it.color)}"`) : ic}<span>${esc(it.label)}</span>${it.hint ? `<span class="mhint">${esc(it.hint)}</span>` : ''}${kids ? `<span class="mchev" aria-hidden="true">${Icons.ui('chevron')}</span>` : ''}</button>`);   // dim: 한 단계 옅은 글씨(덜 띄게) · color: 아이콘 색(소포 색 등) · on: 지금 고른 것
        if (kids) {
          b.addEventListener('click', e => { e.stopPropagation(); clear(); openSub(b, it, true); });
          b.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clear(); if (subOf !== b) tOpen = setTimeout(() => openSub(b, it, false, true), 90); });
        } else {
          b.addEventListener('click', () => pick(it.id)); eye(b, null);
          if (!inner) b.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || !sub) return; clear(); tClose = setTimeout(closeSub, 180); });   // 다른 줄로 옮기면 옆 메뉴는 잠깐 뒤 닫힘(비스듬히 옮겨 가는 동안은 남게)
        }
        return b;
      };
      const fill = (box, list, inner) => list.forEach(it => {
        if (it === 'sep') { box.appendChild(el('<hr>')); return; }
        if (it.header) { box.appendChild(el(`<div class="mh">${esc(it.header)}</div>`)); return; }
        if (it.grid) { const g = el(`<div class="mgrid${it.cls ? ' ' + it.cls : ''}" style="--n:${+it.cols || 5}"></div>`); it.grid.forEach(q => { const b = el(`<button role="menuitem"${q.on ? ' class="on" aria-current="true"' : ''} title="${esc(q.title || q.label)}">${q.ihtml || ''}<span>${esc(q.label)}</span></button>`); b.addEventListener('click', () => pick(q.id)); eye(b, q.id); if (!inner) b.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || !sub) return; clear(); tClose = setTimeout(closeSub, 180); }); g.appendChild(b); }); box.appendChild(g); return; }   // v10 그림 칸 — 책의 쪽에서 우클릭(넣을 것 열다섯)
        box.appendChild(row(it, inner));
      });
      const place = () => { const r = m.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(x, window.innerWidth - r.width - 8)) + 'px'; m.style.top = Math.max(8, Math.min(y, window.innerHeight - r.height - 8)) + 'px'; };
      // 좁은 화면: 메뉴 자리에서 바꿔 보여 줌(맨 위 ‹ 그 줄 이름 = 돌아가기)
      const drill = (it) => {
        closeSub();
        const keep = [...m.children]; keep.forEach(c => { c.hidden = true; });
        const box = el('<div class="mdrill"></div>');
        const back = el(`<button role="menuitem" class="mback">${Icons.ui('back')}<span>${esc(it.label)}</span></button>`);
        back.addEventListener('click', e => { e.stopPropagation(); box.remove(); keep.forEach(c => { c.hidden = false; }); drilled = null; place(); });
        box.appendChild(back); fill(box, it.kids, true); m.appendChild(box); drilled = box; if (o.fill) o.fill(box); place();
        const f = box.querySelector('button:not(.mback)'); if (f) f.focus({ preventScroll: true });
      };
      const openSub = (b, it, focus, hover) => {   // hover: 손을 올려 연 것 — 옆에 자리가 없으면(좁은 화면) 그 자리에서 바꾸지 않음(v1.10 — 손이 지나가기만 해도 메뉴가 바뀌어 아래 줄을 못 누르던 것), 누르면 바뀜
        if (subOf === b) { if (focus && sub) { const f = sub.querySelector('button'); if (f) f.focus({ preventScroll: true }); } return; }
        closeSub();
        const s = el('<div class="menu msub" role="menu"></div>'); fill(s, it.kids, true);
        m.appendChild(s);
        const br = b.getBoundingClientRect(), mr = m.getBoundingClientRect(), sr = s.getBoundingClientRect();
        let left = mr.right - 3; if (left + sr.width > window.innerWidth - 8) left = mr.left - sr.width + 3;
        if (left < 8) { s.remove(); if (!hover) drill(it); return; }
        s.style.left = left + 'px'; s.style.top = Math.max(8, Math.min(br.top - 5, window.innerHeight - sr.height - 8)) + 'px';
        s.addEventListener('pointerenter', clear); if (o.peek) s.addEventListener('pointerleave', () => peek(null)); if (o.fill) o.fill(s);
        sub = s; subOf = b; b.classList.add('open'); b.setAttribute('aria-expanded', 'true');
        if (focus && b.matches(':focus-visible')) { const f = s.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
      };
      fill(m, items, false);
      document.body.appendChild(m); if (o.fill) o.fill(m);
      place();
      // 바깥을 누르면 · Esc면 닫음. 옆 메뉴를 여느라 메뉴 안을 누르는 일이 있어 한 번만(once) 듣지 않고 닫을 때 뗀다(v0.41)
      const off = (e) => { if (!m.isConnected) { m._close(); return; } if (!m.contains(e.target)) { settle(null); own(); } };
      const key = (e) => {
        if (!m.isConnected) { m._close(); return; }
        if (e.key === 'Escape') { settle(null); own(); return; }
        const a = document.activeElement; if (!a || !m.contains(a)) return;
        if (e.key === 'ArrowRight' && a.classList.contains('haskids')) { e.preventDefault(); a.click(); const f = sub && sub.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
        else if (e.key === 'ArrowLeft' && sub && sub.contains(a)) { e.preventDefault(); const p = subOf; closeSub(); if (p) p.focus({ preventScroll: true }); }
        else if (e.key === 'ArrowLeft' && drilled) { e.preventDefault(); drilled.querySelector('.mback').click(); }
      };
      tWire = setTimeout(() => { if (closed) return; document.addEventListener('pointerdown', off); document.addEventListener('keydown', key); }, 0);
      m._close = () => { if (closed) return; closed = true; peek(null); clearTimeout(tWire); clear(); m.remove(); document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', key); if (openMenuEl === m) openMenuEl = null; settle(null); document.dispatchEvent(new CustomEvent('u-menuclose', { detail: { el: m, id: picked } })); };   // v1.10 닫힐 때 알림(고른 줄 id 또는 null) — 갈 곳 창이 메뉴가 떠 있는 동안 남아 있다가 고르면 닫히게(tabs.js)
      openMenuEl = m;
    });
  }
  let openMenuEl = null;
  function closeMenu() { if (openMenuEl) { openMenuEl._close(); openMenuEl = null; } }
  const menuEl = () => openMenuEl;   // v1.10 지금 떠 있는 메뉴(없으면 null)

  // 대화상자(앱의 모든 팝업 창이 이 하나를 쓴다 — 통일된 결).
  // opts: { title, text(부제), wide, cls, see(v0.27: 뒤가 비치는 옅은 바탕 · 화면 아래쪽 — 캔버스에서 바로 미리 볼 때), body(html), fields:[...], ok, cancel(false면 숨김), danger, extra:[{id,label,danger}], onMount(dlg, done), onChange(values, dlg) }
  // field: { id, label, hint, half(반 폭), type:
  //   'text'|'number'|'url' (기본) · 'textarea' · 'select'(options) · 'chips'(options:[{value,label,title?,icon?,ihtml?,font?(글꼴 css — 이름을 그 글꼴로)}], 한 개 고르기 · groups:[{name, sep?, options}]면 묶음마다 이름 줄 + 칩 줄 — v0.65) · 'swatches'(options:[{value,css,label}], none, custom, alpha, pickAt(작업실 견본 v3.1 — ‘…’로 여는 색 고르기 창의 자리))
  //   · 'color'(색 단추 → 색 창) · 'range'(min,max,step,unit) · 'image'(그림 올리기, 값 = 자산 id; crop(id) → 새 id 를 주면 '자르기' 단추, onUpload(id|null)은 새로 올리거나 지울 때) · 'html'(html) }
  // 창 위에 창을 띄울 수 있다(그림 자르기 등): 키(Esc·Enter)는 맨 위 창만 받는다
  // 돌려주는 값: 칸이 있으면 {id: 값}, 없으면 true. 취소하면 null.
  function dialog(opts) {
    return new Promise(resolve => {
      const bd = el(`<div class="backdrop ${opts.see ? 'see' : ''}" role="dialog" aria-modal="true"></div>`);
      const d = el(`<div class="dlg ${opts.wide ? 'wide' : ''} ${opts.cls || ''}"></div>`);
      d.appendChild(el(`<div class="dlg-h"><div class="dlg-t">${opts.title ? `<h3>${esc(opts.title)}</h3>` : ''}${opts.text ? `<p>${esc(opts.text)}</p>` : ''}</div><button type="button" class="ibtn dlg-x" title="닫기 (Esc)">${Icons.ui('x')}</button></div>`));
      const body = el('<div class="dlg-b"></div>'); d.appendChild(body);
      if (opts.body) body.appendChild(el(`<div class="dlg-body">${opts.body}</div>`));
      const inputs = {}; let grid = null;
      const values = () => { const v = {}; Object.keys(inputs).forEach(k => v[k] = inputs[k].value); return v; };
      const changed = () => { if (opts.onChange) opts.onChange(values(), d); };
      (opts.fields || []).forEach(f => {
        if (!grid) { grid = el('<div class="dlg-f"></div>'); body.appendChild(grid); }
        const w = el(`<div class="field ${f.half ? 'half' : ''} ft-${esc(f.type || 'text')}">${f.label != null ? `<label for="f-${esc(f.id)}">${esc(f.label)}</label>` : ''}</div>`);
        let inp; const t = f.type || 'text';
        if (t === 'textarea') { inp = el(`<textarea id="f-${esc(f.id)}" rows="${f.rows || 3}" ${f.placeholder ? `placeholder="${esc(f.placeholder)}"` : ''}></textarea>`); if (f.value != null) inp.value = f.value; w.appendChild(inp); }
        else if (t === 'select') { inp = el(`<select id="f-${esc(f.id)}"></select>`); (f.options || []).forEach(o => inp.appendChild(el(`<option value="${esc(o.value)}">${esc(o.label)}</option>`))); if (f.value != null) inp.value = f.value; w.appendChild(inp); }
        else if (t === 'chips') {
          // v0.65: groups:[{name, sep?, options}] — 묶음마다 이름 줄(옅은 글 + 가는 선) 아래 칩 줄, 고르는 것은 전부 합쳐 하나(정리함 ‘어디로’ — 작가 10/27 ‘게시판별로 구분 · 그룹 느낌’). groups가 없으면 예전처럼 한 줄
          const groups = f.groups && f.groups.length ? f.groups : [{ options: f.options || [] }];
          const allOpts = groups.flatMap(g => g.options || []);
          inp = el(`<input type="hidden" id="f-${esc(f.id)}">`); inp.value = f.value == null ? ((allOpts[0] || {}).value || '') : f.value;
          const wrap = f.groups ? el('<div class="chips-w"></div>') : null; const rows = [];
          const draw = () => rows.forEach(row => $$('button', row).forEach(b => b.classList.toggle('on', b.dataset.v === String(inp.value))));
          w.appendChild(inp); if (wrap) w.appendChild(wrap);   // 숨은 입력이 먼저, 칩 줄은 그 뒤(시험 · 선택자 `#f-id ~ .chips-f`가 이 차례를 봄)
          groups.forEach(g => {
            if (wrap && g.name != null) wrap.appendChild(el(`<div class="chips-g ${g.sep ? 'sep' : ''}"><span>${esc(g.name)}</span></div>`));
            const row = el(`<div class="chips-f" role="radiogroup" ${g.name != null ? `aria-label="${esc(g.name)}"` : ''}></div>`);
            (g.options || []).forEach(o => { const b = el(`<button type="button" data-v="${esc(o.value)}" ${o.title ? `title="${esc(o.title)}"` : ''} ${o.font ? `style="font-family:${esc(o.font)}"` : ''}>${o.ihtml || (o.icon ? Icons.ui(o.icon) : '')}${esc(o.label)}</button>`); b.addEventListener('click', () => { inp.value = o.value; draw(); changed(); }); row.appendChild(b); });
            rows.push(row); (wrap || w).appendChild(row);
          });
          draw();
        }
        else if (t === 'swatches' || t === 'color') {
          inp = el(`<input type="hidden" id="f-${esc(f.id)}">`); inp.value = f.value == null ? '' : f.value;
          const row = el('<div class="swrow"></div>'); const opt = t === 'color' ? [] : (f.options || []);
          const cssOf = v => /^#/.test(v) ? v : `var(--${v})`;
          const draw = () => {
            row.innerHTML = opt.map(o => `<button type="button" class="swb ${inp.value === o.value ? 'on' : ''}" data-v="${esc(o.value)}" title="${esc(o.label || o.value)}" style="--c:${o.css || cssOf(o.value)}"></button>`).join('')
              + (inp.value && /^#/.test(inp.value) ? `<button type="button" class="swb on" data-v="${esc(inp.value)}" title="지금 색" style="--c:${esc(inp.value)}"></button>` : (t === 'color' && !inp.value && f.fallback ? `<button type="button" class="swb on" data-v="" title="기본" style="--c:${esc(f.fallback)}"></button>` : ''))
              + (f.none ? `<button type="button" class="swb none" data-v="" title="${esc(f.none === true ? '없음' : f.none)}">×</button>` : '')
              + ((f.custom || t === 'color') ? `<button type="button" class="swb more" data-more title="다른 색…">…</button>` : '');
            $$('.swb[data-v]', row).forEach(b => b.addEventListener('click', () => { inp.value = b.dataset.v; draw(); changed(); }));
            const more = $('[data-more]', row); if (more) more.addEventListener('click', () => { const r = more.getBoundingClientRect(), at = (f.pickAt && f.pickAt(r, d)) || { x: r.left, y: r.bottom + 8 };   /* 작업실 견본 v3.1: pickAt(‘…’ 단추 자리, 창) → { x, y } — 색 고르기 창을 띄울 자리(없으면 예전대로 ‘…’ 바로 아래: 끄는 동안 판의 그것이 가려지지 않게 하려는 창만 줌) */
              Picker.open({ x: at.x, y: at.y, value: /^#/.test(inp.value) ? inp.value : (f.fallback || '#3A5BA0'), alpha: !!f.alpha, title: f.label || '색', onPick: v => { inp.value = v; draw(); changed(); }, onPreview: f.preview ? v => f.preview(v, d) : null, onCancel: f.preview ? () => f.preview(inp.value, d) : null }); });
          };
          w.appendChild(inp); w.appendChild(row); draw();
        }
        else if (t === 'range') {
          inp = el(`<input type="range" id="f-${esc(f.id)}" min="${f.min ?? 0}" max="${f.max ?? 100}" step="${f.step ?? 1}">`); inp.value = f.value ?? f.min ?? 0;
          const out = el('<output></output>'); const show = () => { out.textContent = inp.value + (f.unit || ''); }; inp.addEventListener('input', () => { show(); changed(); }); show();
          const rw = el('<div class="rng"></div>'); rw.appendChild(inp); rw.appendChild(out); w.appendChild(rw);
        }
        else if (t === 'image') {
          inp = el(`<input type="hidden" id="f-${esc(f.id)}">`); inp.value = f.value || '';
          const box = el(`<div class="imgf"><div class="thumb"></div><div class="imgf-b"><button type="button" class="ibtn" data-up>${Icons.ui('upload')}<span>그림 올리기</span></button>${f.crop ? `<button type="button" class="ibtn" data-crop hidden>${Icons.ui('crop')}<span>자르기</span></button>` : ''}<button type="button" class="ibtn" data-rm hidden>${Icons.ui('x')}<span>지우기</span></button></div><span class="hint">${esc(f.hint || 'PNG·JPG·GIF·WebP, 20MB까지')}</span></div>`);
          const th = $('.thumb', box), rm = $('[data-rm]', box), cr = $('[data-crop]', box); const draw = () => { th.style.backgroundImage = inp.value ? `url(${esc(typeof Assets !== 'undefined' ? Assets.url(inp.value) : '/_blob/' + inp.value)})` : ''; th.innerHTML = inp.value ? '' : Icons.ui('lines'); rm.hidden = !inp.value; if (cr) cr.hidden = !inp.value; };
          $('[data-up]', box).addEventListener('click', async () => { if (typeof Assets === 'undefined') { toast('그림 올리기는 이 화면에서 쓸 수 없습니다.'); return; } const r = await Assets.pickAndUpload({ accept: 'image/*' }); if (r) { inp.value = r.id; if (f.onUpload) f.onUpload(r.id); draw(); changed(); } });
          rm.addEventListener('click', () => { inp.value = ''; if (f.onUpload) f.onUpload(null); draw(); changed(); });
          if (cr) cr.addEventListener('click', async () => { if (!inp.value) return; const nv = await f.crop(inp.value); if (nv) { inp.value = nv; draw(); changed(); } });
          w.appendChild(inp); w.appendChild(box); draw();
        }
        else if (t === 'html') { w.appendChild(el(`<div class="fhtml" id="f-${esc(f.id)}">${f.html || ''}</div>`)); }
        else { inp = el(`<input id="f-${esc(f.id)}" type="${t}" ${f.placeholder ? `placeholder="${esc(f.placeholder)}"` : ''} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''}>`); if (f.value != null) inp.value = f.value; w.appendChild(inp); }
        if (inp && (t === 'text' || t === 'number' || t === 'url' || t === 'textarea' || t === 'select')) inp.addEventListener('input', changed);
        if (f.hint && t !== 'image') w.appendChild(el(`<span class="hint">${esc(f.hint)}</span>`));
        grid.appendChild(w); if (inp) inputs[f.id] = inp;
      });
      const ft = el('<div class="dlg-ft"></div>');
      (opts.extra || []).forEach(x => { const b = el(`<button type="button" class="ibtn ${x.danger ? 'dangerb' : ''}">${x.icon ? Icons.ui(x.icon) : ''}<span>${esc(x.label)}</span></button>`); b.addEventListener('click', () => done({ __extra: x.id, ...values() })); ft.appendChild(b); });
      ft.appendChild(el('<span class="spacer"></span>'));
      const cancel = el(`<button type="button" class="ibtn">${esc(opts.cancel || '취소')}</button>`);
      const ok = el(`<button type="button" class="ibtn primary" ${opts.danger ? 'style="background:var(--danger);border-color:var(--danger)"' : ''}>${esc(opts.ok || '확인')}</button>`);
      if (opts.cancel !== false) ft.appendChild(cancel);
      ft.appendChild(ok); d.appendChild(ft); bd.appendChild(d); document.body.appendChild(bd);
      const done = (v) => { bd.remove(); document.removeEventListener('keydown', key); Picker.close && Picker.close(); resolve(v); };
      const key = (e) => { if (document.querySelector('.pick, body > .menu')) return; const bds = $$('.backdrop').filter(x => !x.hidden); if (bds[bds.length - 1] !== bd) return;   // 창 위에 창이 떠 있으면 맨 위 창만(숨은 설정 창은 빼고) · v0.75 창 안에서 연 메뉴가 떠 있으면 Esc는 메뉴만 닫음(메모 창 ‘종류 ▾’ · ‘보내기 ▾’)
        if (e.key === 'Escape') done(null); if (e.key === 'Enter' && !(e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON' || e.target.isContentEditable))) submit(); };   // v0.62 창 안의 편집기(메모 창)에서 Enter는 글(줄바꿈 · 새 블록) — 창을 닫지 않음
      const submit = () => done(Object.keys(inputs).length ? values() : true);
      cancel.addEventListener('click', () => done(null)); $('.dlg-x', d).addEventListener('click', () => done(null));
      ok.addEventListener('click', submit);
      bd.addEventListener('pointerdown', e => { if (e.target === bd) done(null); });
      setTimeout(() => document.addEventListener('keydown', key), 0);   // 창을 연 그 키(Enter 등)가 바로 창에 먹지 않도록 한 박자 뒤에
      if (opts.onMount) opts.onMount(d, done);
      const first = opts.focus === false ? null : d.querySelector('input:not([type=hidden]):not([type=range]),textarea,select'); if (first) { first.focus(); if (first.select) first.select(); }   // v0.40 focus:false = 손가락 화면의 긴 설정 창 — 자판이 바로 튀어나오지 않게
      else { d.tabIndex = -1; d.focus({ preventScroll: true }); }   // 칸이 없는 창(묻기 등)은 창이 초점을 가져온다 — 바깥 단추(카드 등)에 초점이 남아 Enter가 그 단추를 누르던 것(v0.25)
    });
  }
  const confirm = (title, text, ok = '확인', danger = false) => dialog({ title, text, ok, danger }).then(v => !!v);
  const prompt = (title, label, value = '', ok = '확인') => dialog({ title, fields: [{ id: 'v', label, value }], ok }).then(v => v ? v.v.trim() : null);

  // 길게 누르기 (터치). 500ms
  // v0.41: 길게 눌러 메뉴를 연 뒤 손을 뗄 때 따라오는 누름(유령 누름)은 버린다 — 손가락 밑에 뜬 메뉴 줄(좁은 폰에서 '카트 ›' 등)이 저절로 눌리지 않게.
  //        손을 뗀 뒤 0.6초 안, 새로 누르기 전의 누름 하나만 버림(진짜 누름은 늘 새로 누르기부터 시작하므로 그대로 들어옴)
  const lpState = { fired: false, upAt: 0 };
  document.addEventListener('pointerdown', () => { lpState.upAt = 0; }, true);
  const lpUp = () => { if (lpState.fired) { lpState.fired = false; lpState.upAt = Date.now(); } };
  document.addEventListener('pointerup', lpUp, true); document.addEventListener('pointercancel', lpUp, true);
  document.addEventListener('click', e => { if (lpState.upAt && Date.now() - lpState.upAt < 600) { lpState.upAt = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  function longPress(elm, fn) {
    let t, sx, sy;
    elm.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; t = setTimeout(() => { t = null; lpState.fired = true; fn(e); }, 500); });
    const cancel = () => { if (t) { clearTimeout(t); t = null; } };
    elm.addEventListener('pointermove', e => { if (t && (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8)) cancel(); });
    elm.addEventListener('pointerup', cancel); elm.addEventListener('pointercancel', cancel);
  }

  // 줄 차례 바꾸기(v0.95 — 원고 상세 ‘도구바 고치기’와 소재함 요소 상세 ‘왼쪽 칸 고치기’가 함께 씀, 견본 core.js wtSortable): root 안 .wt-mv의 .wt-grip을 잡으면
  //   잡은 줄(.wt-r)은 손을 따라가고 다른 줄이 비켜 줌 · 굴러가는 칸(o.scroller()) 위아래 끝 36px에서 저절로 굴림 · 놓으면 그 자리에 → onDrop(). 줄을 DOM에서 옮기는 것은 놓을 때 한 번
  function wtSort(root, onDrop, o = {}) {
    root.addEventListener('pointerdown', ev => {
      const g = ev.target.closest && ev.target.closest('.wt-mv .wt-grip'); if (!g || g.classList.contains('x') || ev.button !== 0) return;
      const row = g.closest('.wt-r'), mv = row.parentNode; if (!mv || mv.classList.contains('sorting')) return; ev.preventDefault();
      const sc0 = o.scroller ? o.scroller() : null; const sc = sc0 && sc0.scrollHeight > sc0.clientHeight + 2 ? sc0 : null;
      try { g.setPointerCapture(ev.pointerId); } catch (er) { /* 없음 */ }
      const rows = [...mv.children], i0 = rows.indexOf(row), st0 = sc ? sc.scrollTop : 0, tops = rows.map(x => x.offsetTop), hs = rows.map(x => x.offsetHeight), h = hs[i0], y0 = ev.clientY;
      let to = i0, lastY = ev.clientY, raf = 0;
      row.classList.add('drag'); mv.classList.add('sorting'); document.body.classList.add('wt-dragging');
      const place = () => {
        const dy = lastY - y0 + (sc ? sc.scrollTop - st0 : 0); row.style.transform = `translateY(${dy}px)`;
        const c = tops[i0] + h / 2 + dy; to = i0;
        for (let j = 0; j < rows.length; j++) { if (j === i0) continue; const mid = tops[j] + hs[j] / 2; if (j < i0 && c < mid) to = Math.min(to, j); else if (j > i0 && c > mid) to = Math.max(to, j); }
        rows.forEach((x, j) => { if (j === i0) return; const sh = i0 < to && j > i0 && j <= to ? -h : i0 > to && j >= to && j < i0 ? h : 0; x.style.transform = sh ? `translateY(${sh}px)` : ''; });
      };
      const edge = () => { raf = 0; if (!sc) return; const q = sc.getBoundingClientRect(), d = lastY < q.top + 36 ? -8 : lastY > q.bottom - 36 ? 8 : 0; if (!d) return; const b0 = sc.scrollTop; sc.scrollTop += d; if (sc.scrollTop !== b0) { place(); raf = requestAnimationFrame(edge); } };
      const move = e => { lastY = e.clientY; place(); if (!raf) raf = requestAnimationFrame(edge); };
      const up = () => {
        g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); cancelAnimationFrame(raf); raf = 0;
        rows.forEach(x => { x.style.transform = ''; }); row.classList.remove('drag'); mv.classList.remove('sorting'); document.body.classList.remove('wt-dragging');
        if (to !== i0) { const ref = rows[to]; if (to > i0) ref.after(row); else ref.before(row); onDrop(true); }
      };
      g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    });
  }

  // 끌기 도우미: 문서 전체에서 움직임을 받고(포인터 캡처에 기대지 않음), 끌고 난 직후의 클릭은 삼킨다
  const dragState = { endedAt: 0 };
  document.addEventListener('click', e => { if (Date.now() - dragState.endedAt < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  function drag(elm, h) {
    elm.addEventListener('pointerdown', ev => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      if (h.skip && h.skip(ev)) return;
      const sx = ev.clientX, sy = ev.clientY, pid = ev.pointerId; let moved = false;
      const move = mv => { if (mv.pointerId !== pid) return; if (!moved) { if (Math.abs(mv.clientX - sx) < 7 && Math.abs(mv.clientY - sy) < 7) return; moved = true; h.onStart && h.onStart(mv); } mv.preventDefault(); h.onMove && h.onMove(mv); };
      const end = mv => { if (mv.pointerId !== pid) return; document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); if (moved) { dragState.endedAt = Date.now(); h.onEnd && h.onEnd(mv); } };
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
    });
  }
  // 목록 안에서 포인터 위치에 맞춰 자리 바꾸기 (data-id를 가진 형제 사이 — data-fixed는 자리가 정해진 것이라 건너뜀, v0.26 소재함 · 메모판)
  function placeIn(container, elm, x, y, vertical) {
    const sibs = Array.from(container.children).filter(c => c !== elm && c.dataset && c.dataset.id && !c.dataset.fixed);
    let ref = null;
    for (const c of sibs) { const r = c.getBoundingClientRect(); if (vertical) { if (y < r.top + r.height / 2) { ref = c; break; } } else { if (y < r.top) { ref = c; break; } if (y <= r.bottom && x < r.left + r.width / 2) { ref = c; break; } } }
    if (!ref) { const last = sibs[sibs.length - 1]; ref = last ? last.nextSibling : null; }
    if (ref !== elm && elm.nextSibling !== ref) container.insertBefore(elm, ref);
  }

  // 이 브라우저에만 기억 (설정 미리 적용용)
  const local = {
    get(k, d) { try { const v = localStorage.getItem('skillbook.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('skillbook.' + k, JSON.stringify(v)); } catch (e) {} }
  };

  const dragEnded = () => { dragState.endedAt = Date.now(); };   // 다른 끌기(블록 끌어 옮기기)가 끝났을 때도 뒤따르는 클릭을 삼키게

  // 끝 흐림(이식 1단계 — 작가 10/21 22:51 ‘스크롤바는 없애 주실 거죠?(본앱 이식 시)’): 스크롤 막대는 앱 어디서나 숨기고(app.css),
  // 예전에 막대가 보이던 상자와 새 목록은 더 있는 쪽 끝을 흐리게(.sf-s 앞 · .sf-e 뒤, 가로 상자는 .sf-x). 이미 막대를 숨기고 제 표시가 있던 곳(캔버스 안개 · 프레임 알약 · 차례)은 그대로.
  // 상자가 생기거나 바뀌면(MutationObserver → 한 박자 뒤) · 크기가 바뀌면(ResizeObserver) · 굴리면(scroll, 잡는 단계) 다시 잰다.
  const FADE_V = '.dlg-b, .dlg .list, .dlist, .slash, .fmtp, .bulp, .bpop.fontp, .kw-body, .kw-pwrap, .kw-colb, .frame.fzoom > .fbody, .ad-l, .tsh-l, .wr-eps, .wr-side .wr-mlist, .trl-body';   // v0.46 원고 상세 사이드바(화 목록 · 원고 메모) · v0.78 타래 창의 실(메모 창 .dlg-b와 같게)
  const FADE_X = '.xtw, .kw-cols.row, .tscr';   // v0.37 탭 줄
  const fadeObs = new Set(); let fadeRO = null, fadeRaf = 0;
  function fadeOne(e) {
    const x = e.matches(FADE_X), cl = e.classList;
    if (!x && !e.matches(FADE_V)) { if (cl.contains('sf-s') || cl.contains('sf-e') || cl.contains('sf-x')) cl.remove('sf-s', 'sf-e', 'sf-x'); return; }   // 더는 대상이 아님(전체보기를 닫은 프레임 등)
    const a = x ? e.scrollLeft : e.scrollTop, max = x ? e.scrollWidth - e.clientWidth : e.scrollHeight - e.clientHeight;
    const s = max > 2 && a > 2, en = max > 2 && a < max - 2;
    if (cl.contains('sf-s') !== s) cl.toggle('sf-s', s);
    if (cl.contains('sf-e') !== en) cl.toggle('sf-e', en);
    if (cl.contains('sf-x') !== x) cl.toggle('sf-x', x);
  }
  function fades() {
    fadeRaf = 0;
    if (!fadeRO && typeof ResizeObserver !== 'undefined') fadeRO = new ResizeObserver(es => es.forEach(r => fadeOne(r.target)));
    fadeObs.forEach(e => { if (!e.isConnected) { if (fadeRO) fadeRO.unobserve(e); fadeObs.delete(e); } });
    document.querySelectorAll(FADE_V + ',' + FADE_X).forEach(e => { if (!fadeObs.has(e)) { fadeObs.add(e); if (fadeRO) fadeRO.observe(e); } fadeOne(e); });
  }
  const fadesLater = () => { if (!fadeRaf) fadeRaf = requestAnimationFrame(fades); };
  document.addEventListener('scroll', e => { const t = e.target; if (t && fadeObs.has(t)) fadeOne(t); }, true);
  if (typeof MutationObserver !== 'undefined') new MutationObserver(fadesLater).observe(document.documentElement, { childList: true, subtree: true });

  // v1.00 ‘아래에 더 있음 ▼’(작가가 정한 넘침 표시 — 10/30 타래 건의 · 10/31 스크롤 블록: 오른쪽 아래 작은 ▼ · 본문 글자보다 작게 · 옅은 글자 색 · 깜빡이지 않음 · 맨 아래에 닿으면 사라짐 ·
  //   제작자 안: 누르면 한 화면만큼 아래로). 굴러가는 상자 sc(스크롤 막대는 투명 — CSS)에 붙인다. o.host = ▼를 얹을 상자(position이 있는 조상, 처음 sc의 부모) — 첫 쓰임은 소재함 메모 카드(긴 메모)
  //   v1.34 휴지통 창(작가 11/15 물음 q2 ‘닫기 버튼 바로 위에 있는 것처럼 · 겹치라는 소리 아님’): o.above = 그 단추의 한가운데 위로(가로 자리) · o.below = sc 안 맨 아래 줄 위가 아니라 sc 바로 밑에(부르는 쪽이 그만큼 틈을 둠)
  function moreDown(sc, o = {}) {
    if (!sc || sc._more) return sc ? sc._more : null;
    const host = o.host || sc.parentElement; if (!host) return null;
    const b = el(`<button type="button" class="u-more" tabindex="-1" aria-label="아래에 더 있음 — 누르면 아래로" title="아래에 더 있음" hidden>▼</button>`);
    host.appendChild(b);
    let raf = 0;
    const place = () => { const hr = host.getBoundingClientRect(), sr = sc.getBoundingClientRect(); b.style.top = Math.round(sr.bottom - hr.top + (o.below ? 2 : -17)) + 'px';
      const ar = o.above && o.above.isConnected ? o.above.getBoundingClientRect() : null;
      if (ar && ar.width) { b.style.left = Math.round(ar.left + ar.width / 2 - hr.left - 9) + 'px'; b.style.right = 'auto'; } else b.style.right = Math.round(hr.right - sr.right + 1) + 'px'; };   /* ▼ 상자 18px의 반 = 9 */
    const upd = () => { raf = 0; if (!sc.isConnected || !b.isConnected) { off(); return; } const more = sc.scrollHeight - sc.scrollTop - sc.clientHeight > 2; if (more) place(); if (b.hidden === more) b.hidden = !more; };
    const later = () => { if (!raf) raf = requestAnimationFrame(upd); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); });   // 글의 커서를 지키고 카드 누르기(고치기)로 번지지 않게
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); sc.scrollBy({ top: Math.max(40, sc.clientHeight - 24), behavior: 'smooth' }); });
    sc.addEventListener('scroll', later, { passive: true });
    const ro = new ResizeObserver(later); ro.observe(sc); [...sc.children].forEach(c => ro.observe(c));
    const mo = new MutationObserver(() => { [...sc.children].forEach(c => ro.observe(c)); later(); }); mo.observe(sc, { childList: true, subtree: true, characterData: true });
    function off() { if (raf) cancelAnimationFrame(raf); raf = 0; ro.disconnect(); mo.disconnect(); sc.removeEventListener('scroll', later); b.remove(); sc._more = null; }
    sc._more = { upd: later, off, btn: b }; later(); return sc._more;
  }
  // v1.01 숫자 칸(무늬 회전)을 나가며(blur → change) 바뀐 값으로 판을 다시 그릴 때: 그 나감이 다른 단추를 누르다 생긴 것이면 누름(click)이 끝난 뒤에 그린다.
  //   누르는 사이에 판을 다시 그리면 눌린 단추가 사라져 그 누름이 허공에 감(‘눌러도 반응 없음’). 손가락 기기는 손을 뗀 뒤 한 박자 늦게 click이 오므로 뗀 뒤 0.36초까지 기다림.
  let pressOn = false, pressT = -1e9, lateFn = null, lateT = 0;
  const runLate = () => { const f = lateFn; lateFn = null; clearTimeout(lateT); if (f) { try { f(); } catch (e) { console.warn('afterPress', e); } } };
  const pressOff = () => { pressOn = false; pressT = performance.now(); if (lateFn) { clearTimeout(lateT); lateT = setTimeout(runLate, 360); } };
  document.addEventListener('pointerdown', () => { pressOn = true; }, true);
  document.addEventListener('pointerup', pressOff, true); document.addEventListener('pointercancel', pressOff, true);
  function afterPress(fn) {
    lateFn = fn; clearTimeout(lateT);
    if (pressOn) { lateT = setTimeout(runLate, 1500); return; }   // 누르는 중 — 떼면 0.36초 뒤(떼는 소식이 끝내 안 와도 1.5초 뒤엔 그림)
    const left = 360 - (performance.now() - pressT); if (left > 0) lateT = setTimeout(runLate, left); else runLate();
  }
  // v12 끄는 손을 따라오는 이름표 — 화면 오른쪽 끝(책의 탭)에서는 손의 왼쪽으로 넘어가 잘리지 않게
  const trail = (g, e) => { const w = g.offsetWidth, x = e.clientX + 12 + w > innerWidth - 6 ? e.clientX - 14 - w : e.clientX + 12; g.style.transform = `translate(${Math.round(Math.max(4, x))}px,${Math.round(e.clientY - 14)}px)`; };
  return { trail, $, $$, uid, esc, el, debounce, now, fmtDate, fmtTime, koSort, toast, menu, closeMenu, menuEl, dialog, confirm, prompt, longPress, local, drag, dragEnded, placeIn, fades, wtSort, moreDown, afterPress };
})();
