/* ============================================================
   newpage.js · 새 소분류 창(v2.4) — 대분류를 목록에서 ‘고르는’ 대신, 지금 차례를 줄인 미니 차례에서 새 타일이 놓일 자리를 바로 짚는다.
     (작가 건의 12/7 22:18 ‘대분류 고르는 게 비직관적’ · 23:05 ‘흔한 드롭다운 말고 직관적인 디자인’)
     왼쪽 = 미니 차례 — 왼쪽 차례와 같은 구분선 · 타일 · 같은 차례(.toc 그대로). 새 타일(적는 이름 · 고른 그림 · ‘새’ 표)이 놓일 자리에 떠 있다.
       · 차례 위에 손을 올리면 그 대분류 묶음이 옅게 밝아지고 놓일 자리에 줄이 그어짐 → 누르면 새 타일이 그 자리로 미끄러져 감(나머지는 비켜 줌)
       · 구분선(대분류 이름)을 누르면 그 대분류의 맨 위로 · 새 타일은 끌어도 되고(sort.js VSort — 차례 끌기와 같은 결) 글쇠 ↑ ↓ 로 한 칸씩
       · 맨 아래 ‘＋ 새 대분류’ = 그 자리에 이름 칸이 열린 구분선 + 새 타일이 그 아래로. 다른 묶음을 고르면 접힘(적던 이름은 기억)
     오른쪽 = 이름 · 그림. 이름(또는 새 대분류 이름)이 비면 닫히지 않고 그 칸이 흔들림.
     NewPage.open({ preset, icons }) → Promise<{ name, icon, cat, catName, index } | null>
       cat = 기존 대분류 id(새 대분류면 null + catName) · index = 그 대분류 안의 자리(0 = 맨 위)
   ============================================================ */
const NewPage = (() => {
  const { $, $$, el, esc } = U;
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function railHtml() {
    const cats = M.cats(), pages = M.pages(); const byCat = {}; pages.forEach(p => { (byCat[p.cat] = byCat[p.cat] || []).push(p); });
    const tile = p => `<div class="tb vb-npo" data-cat="${esc(p.cat)}" data-pid="${esc(p.id)}"><span class="tile">${Icons.svg(p.icon || 'guide', 'ic')}</span><span class="nm">${esc(p.name)}</span></div>`;
    let h = '';
    cats.forEach(c => { h += `<div class="tsep" data-cat="${esc(c.id)}" title="‘${esc(c.name)}’ 맨 위로"><span>${esc(c.name)}</span></div>`; (byCat[c.id] || []).forEach(p => { h += tile(p); }); delete byCat[c.id]; });
    Object.keys(byCat).forEach(k => byCat[k].forEach(p => { h += tile(p); }));
    return h;
  }

  function open(o = {}) {
    const cats = M.cats(); const icons = o.icons || ['guide'];
    const cur = o.preset && S.cats[o.preset] ? o.preset : S.pages[UI.page] && S.cats[S.pages[UI.page].cat] ? S.pages[UI.page].cat : (cats[0] || {}).id;
    let api = null;
    const p = U.dialog({
      title: '새 소분류', text: '이름과 그림을 고르고, 작은 차례에서 놓일 자리를 누르세요.', cls: 'vb-addpage',
      body: `<div class="vb-np"><span class="vb-np-l">차례에서 놓일 자리</span><div class="vb-npw"><nav class="toc vb-npr" aria-label="놓일 자리 — 누르거나 새 타일을 끌기">${railHtml()}</nav></div></div>`,
      fields: [
        { id: 'name', label: '이름', value: '', placeholder: '예: React 강의' },
        { id: 'icon', label: '그림', type: 'chips', options: icons.map(k => ({ value: k, label: '', ihtml: Icons.svg(k, 'ic'), title: Icons.name ? Icons.name(k) : k })), value: icons[0] }],
      ok: '만들기',
      onChange: vals => { if (api) api.paint(vals); },
      onMount: d => { api = mount(d, cur, cats.length ? '' : '주제'); }
    });
    return p.then(v => {
      const st = api ? api.state() : null; if (api) api.off();
      if (!v || !v.name || !v.name.trim() || !st) return null;
      return { name: v.name.trim(), icon: v.icon || icons[0], cat: st.isNew ? null : st.cat, catName: st.isNew ? (st.catName || '').trim() : '', index: st.index };
    });
  }

  function mount(d, cur, catName0) {
    const rail = $('.vb-npr', d), wrap = $('.vb-npw', d), nameI = $('#f-name', d), iconI = $('#f-icon', d);
    const newTile = el(`<div class="tb vb-new" tabindex="0" role="button" aria-label="새 소분류 — 끌거나 ↑ ↓ 로 자리 옮기기" title="끌어서 자리 옮기기 · ↑ ↓"><span class="tile"></span><span class="nm"></span><span class="vb-new-b" aria-hidden="true">새</span></div>`);
    const addCat = el(`<button type="button" class="vb-npadd" title="새 대분류를 만들어 그 아래에">${Icons.ui('plus')}<span>새 대분류</span></button>`);
    const band = el('<i class="vb-npband" aria-hidden="true"></i>'), line = el('<i class="vb-npline" aria-hidden="true"></i>');
    rail.append(addCat, band, line);
    let catSep = null, catName = catName0, st = null;
    const units = () => $$(':scope > .tsep, :scope > .tb', rail);
    const sepOf = u => { const all = units(); for (let i = all.indexOf(u); i >= 0; i--) if (all[i].matches('.tsep')) return all[i]; return null; };
    const groupOf = sep => { const all = units(); const g = [sep]; for (let i = all.indexOf(sep) + 1; i < all.length && !all[i].matches('.tsep'); i++) g.push(all[i]); return g; };

    // 자리 바꿈은 FLIP — 옮기기 전 자리를 재고, DOM을 옮긴 뒤 그 차이만큼에서 제자리로 미끄러지게(Web Animations)
    function flip(mutate) {
      const pick = () => [...rail.children].filter(e => e.matches('.tsep, .tb, .vb-npadd') && !e.hidden);
      const r0 = new Map(pick().map(e => [e, e.getBoundingClientRect().top]));
      mutate();
      if (reduce()) return;
      pick().forEach(e => {
        const t0 = r0.get(e);
        if (t0 == null) { e.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); return; }
        const dy = t0 - e.getBoundingClientRect().top; if (Math.abs(dy) < 1) return;
        e.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.3,.7,.2,1)' });
      });
    }
    const land = () => { if (reduce()) return; const t = $('.tile', newTile); t.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1.07)', offset: .55 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); };
    const reveal = (smooth = true) => { const top = newTile.offsetTop - 28, bot = newTile.offsetTop + newTile.offsetHeight + 28; if (top < rail.scrollTop) rail.scrollTo({ top, behavior: smooth && !reduce() ? 'smooth' : 'auto' }); else if (bot > rail.scrollTop + rail.clientHeight) rail.scrollTo({ top: bot - rail.clientHeight, behavior: smooth && !reduce() ? 'smooth' : 'auto' }); };

    // 새 대분류 — 맨 아래 구분선 자리에 이름 칸. 새 타일이 그 묶음을 떠나면 접는다(적던 이름은 기억)
    function makeCatSep() {
      const s = el(`<div class="tsep vb-npcat" data-newcat><input type="text" maxlength="24" placeholder="대분류 이름" aria-label="새 대분류 이름" spellcheck="false" autocomplete="off"></div>`);
      const inp = $('input', s); inp.value = catName;
      inp.addEventListener('input', () => { catName = inp.value; sync(); });
      inp.addEventListener('pointerdown', ev => ev.stopPropagation());
      return s;
    }
    function tidy() {
      if (!catSep) return;
      const all = units(); const i = all.indexOf(newTile), j = all.indexOf(catSep);
      const inside = i > j && !all.slice(j + 1, i).some(u => u.matches('.tsep'));
      if (!inside) { catSep.remove(); catSep = null; addCat.hidden = false; }
    }
    function openCat(anim = true) {
      const go = () => { if (!catSep) catSep = makeCatSep(); addCat.before(catSep); catSep.after(newTile); addCat.hidden = true; };
      if (anim) flip(go); else go();
      if (anim) land(); sync(); reveal(anim);
      const inp = $('input', catSep); setTimeout(() => { inp.focus({ preventScroll: true }); inp.select(); }, anim ? 80 : 0);   // focus가 굴림을 끊지 않게
    }
    function moveAfter(after) {
      if (!after || after === newTile) return;
      flip(() => { after.after(newTile); tidy(); });
      land(); sync(); reveal();
    }

    // 놓일 자리 = 어느 것의 바로 아래. 구분선을 가리키면 그 대분류의 맨 위, 그 밖에는 가장 가까운 틈(첫 구분선 위로는 없음)
    function slotAt(y, target) {
      const others = units().filter(u => u !== newTile); const first = others.findIndex(u => u.matches('.tsep')); if (first < 0) return null;
      const sepHit = target && target.closest ? target.closest('.tsep') : null;
      if (sepHit && sepHit.parentElement === rail) return { after: sepHit, sep: sepHit };
      let best = null;
      for (let k = first; k < others.length; k++) {
        const u = others[k], r = u.getBoundingClientRect(), nx = others[k + 1]; const yb = nx ? (r.bottom + nx.getBoundingClientRect().top) / 2 : r.bottom + 2;
        const dd = Math.abs(y - yb); if (!best || dd < best.d) best = { after: u, d: dd };
      }
      if (best) best.sep = best.after.matches('.tsep') ? best.after : sepOf(best.after);
      return best;
    }
    const isCur = s => { const all = units(); return all[all.indexOf(s.after) + 1] === newTile; };
    const relY = y => y - rail.getBoundingClientRect().top + rail.scrollTop;
    function hide() { line.classList.remove('on'); band.classList.remove('on'); }
    function show(s) {
      if (!s || !s.sep) { hide(); return; }
      const g = groupOf(s.sep); const a = s.sep.getBoundingClientRect(), b = g[g.length - 1].getBoundingClientRect();
      band.style.top = (relY(a.top) - 3) + 'px'; band.style.height = (b.bottom - a.top + 6) + 'px'; band.classList.add('on');
      if (isCur(s)) { line.classList.remove('on'); return; }
      const all = units(); const nx = all[all.indexOf(s.after) + 1]; const r = s.after.getBoundingClientRect();
      const y = nx && !nx.matches('.vb-npadd') ? (r.bottom + nx.getBoundingClientRect().top) / 2 : r.bottom + 3;
      line.style.top = (relY(y) - 1) + 'px'; line.classList.add('on');
    }
    rail.addEventListener('pointermove', ev => {
      if (ev.pointerType === 'touch' || rail.classList.contains('sorting')) { hide(); return; }
      if (ev.target.closest('.vb-new, .vb-npadd, input')) { hide(); return; }
      show(slotAt(ev.clientY, ev.target));
    });
    rail.addEventListener('pointerleave', hide);
    rail.addEventListener('scroll', hide, { passive: true });
    rail.addEventListener('click', ev => {
      if (ev.target.closest('.vb-new, input')) return;
      if (ev.target.closest('.vb-npadd')) { hide(); openCat(true); return; }
      const s = slotAt(ev.clientY, ev.target); if (!s || isCur(s)) return;
      moveAfter(s.after); show(slotAt(ev.clientY, ev.target));
    });
    // 새 타일 끌기 — 차례 끌기와 같은 결(잡은 것이 따라오고 나머지가 비켜 줌). 첫 구분선 위로는 못 감
    VSort.attach(newTile, { axis: 'y', box: rail, scroller: () => rail, units: () => units().map(u => [u]), min: us => (us.length && us[0][0].matches('.tsep') ? 1 : 0),
      onDrop: () => { flip(() => tidy()); land(); sync(); }, onSame: () => {} });
    newTile.addEventListener('pointerdown', hide);
    // 글쇠 ↑ ↓ — 한 칸씩(구분선을 넘으면 옆 대분류로)
    newTile.addEventListener('keydown', ev => {
      if (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown') return; ev.preventDefault(); ev.stopPropagation();
      const all = units(); const i = all.indexOf(newTile);
      if (ev.key === 'ArrowUp') { const pv = all[i - 1]; if (!pv || (pv.matches('.tsep') && !all[i - 2])) return; flip(() => { pv.before(newTile); tidy(); }); }
      else { const nx = all[i + 1]; if (!nx) return; flip(() => { nx.after(newTile); tidy(); }); }
      sync(); reveal(); newTile.focus({ preventScroll: true });
    });

    // 지금 자리 → { cat, isNew, catName, index }
    function sync() {
      const all = units(); const i = all.indexOf(newTile); const sep = sepOf(newTile);
      const isNew = !!(sep && sep.hasAttribute('data-newcat')); const cat = sep && !isNew ? sep.dataset.cat : null;
      let index = 0; for (let k = i - 1; k >= 0 && all[k] !== sep; k--) if (all[k].matches('.vb-npo') && all[k].dataset.cat === cat) index++;
      st = { cat, isNew, catName: isNew ? catName : '', index };
      const where = isNew ? (catName.trim() ? `새 대분류 ‘${catName.trim()}’` : '새 대분류') : (sep ? `‘${$('span', sep).textContent}’` : '');
      newTile.setAttribute('aria-label', `새 소분류 — ${where} 아래 ${index + 1}번째. 끌거나 ↑ ↓ 로 자리 옮기기`);
    }
    function paint(vals) {
      const nm = ((vals ? vals.name : nameI.value) || '').trim(); const n = $('.nm', newTile); n.textContent = nm || '새 소분류'; n.classList.toggle('ph', !nm);
      $('.tile', newTile).innerHTML = Icons.svg((vals ? vals.icon : iconI.value) || 'guide', 'ic');
    }

    // 처음 자리: 지금 보는 소분류의 대분류(또는 ‘여기에 소분류 더하기’로 온 대분류) 맨 아래. 대분류가 하나도 없으면 새 대분류 칸
    paint(null);
    const sep0 = cur ? units().find(u => u.matches('.tsep') && u.dataset.cat === cur) : null;
    if (sep0) { const g = groupOf(sep0); g[g.length - 1].after(newTile); sync(); requestAnimationFrame(() => { const top = sep0.offsetTop - 10, bot = newTile.offsetTop + newTile.offsetHeight + 16; rail.scrollTop = Math.max(0, bot - top <= rail.clientHeight ? top : bot - rail.clientHeight); }); }   // 그 대분류 이름부터 새 타일까지 보이게
    else { openCat(false); }
    if (catSep) setTimeout(() => nameI.focus(), 0);   // 이름부터 적게(새 대분류 칸이 먼저 있어도)
    U.moreDown(rail, { host: wrap });

    // 비어 있으면 닫지 않고 그 칸을 흔든다 — 만들기 단추 · Enter(어느 칸에서든) 모두
    const bad = () => (!nameI.value.trim() ? nameI : st && st.isNew && !catName.trim() && catSep ? $('input', catSep) : null);
    const shake = inp => { inp.focus(); inp.classList.remove('vb-shake'); void inp.offsetWidth; inp.classList.add('vb-shake'); };
    $('.dlg-ft .primary', d).addEventListener('click', ev => { const b = bad(); if (b) { ev.stopImmediatePropagation(); shake(b); } }, true);
    const guard = ev => {
      if (ev.key !== 'Enter' || ev.isComposing || !d.isConnected) return;
      const t = ev.target; if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'BUTTON' || t.isContentEditable)) return;
      const bds = $$('.backdrop').filter(x => !x.hidden); if (bds[bds.length - 1] !== d.parentElement) return;
      const b = bad(); if (b) { ev.preventDefault(); ev.stopImmediatePropagation(); shake(b); }
    };
    document.addEventListener('keydown', guard, true);
    return { paint, state: () => (sync(), st), off: () => document.removeEventListener('keydown', guard, true) };
  }
  return { open };
})();
