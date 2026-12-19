/* ============================================================
   labels.js · 라벨(v9.2 — 작가 12/18 21:22 ‘#장면 #전개 #소재 #캐릭터성 #관계성 #차별적인 능력 #사회현상 — 다른 차례 · 탭과 공유’ ·
             22:29 ‘라벨은 사용자가 직접 더함 · 상단에 늘어지지 않게’ · 23:34 ‘라벨마다 뜻 적는 한 칸 — 포함’ · 견본 6)
     함 전체 라벨 = conf/labels { list: [{ id, n(이름), d(뜻 한 줄), u(붙인 수 — ‘자주 쓰는 것’ 차례), at }] } — 백업에 들어감(conf).
     붙이는 쪽이 라벨 id 배열을 가짐(장면 묶음의 장 p.lb). 여기는 고르는 창(pick) · 정리 창(manage) · 칩(chips)만.
   ============================================================ */
const Labels = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const SEED = ['장면', '전개', '소재', '캐릭터성', '관계성', '차별적인 능력', '사회현상'];   // 작가 12/18 21:22에 적은 일곱 — 처음 한 번 ‘이것으로 시작’
  const clean = s => String(s || '').replace(/^[#\s]+/, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const all = () => { const c = typeof S !== 'undefined' && S.conf && S.conf.labels; return c && Array.isArray(c.list) ? c.list.filter(l => l && l.id && l.n) : []; };
  const byId = id => all().find(l => l.id === id) || null;
  const save = list => Store.write('conf', 'labels', { list, at: Date.now() });
  function make(name) {
    const n = clean(name); if (!n) return null;
    const ex = all().find(l => l.n === n); if (ex) return ex;
    const l = { id: U.uid('l'), n, u: 0, at: Date.now() }; save(all().concat(l)); return l;
  }
  function seed() { const have = new Set(all().map(l => l.n)), add = SEED.filter(n => !have.has(n)).map((n, i) => ({ id: U.uid('l'), n, u: 0, at: Date.now() + i })); if (add.length) save(all().concat(add)); }
  function bump(id, d) { if (!byId(id)) return; save(all().map(l => (l.id === id ? Object.assign({}, l, { u: Math.max(0, (l.u || 0) + d) }) : l))); }
  // 칩 — 붙은 라벨만(모르는 id는 건너뜀). o.x = 떼는 ×
  const chips = (ids, o = {}) => (ids || []).map(byId).filter(Boolean).map(l => `<span class="lbc" data-l="${esc(l.id)}"${l.d ? ` title="${esc(l.d)}"` : ''}>#${esc(l.n)}${o.x ? `<button type="button" class="lbx" aria-label="#${esc(l.n)} 떼기" title="떼기">${ic('x')}</button>` : ''}</span>`).join('');

  /* ---------- 고르는 창 — 찾기 · 붙이기/떼기 · 새로 만들기(Enter) · 자주 쓰는 것이 위 ---------- */
  let P = null;
  function close() { if (!P) return; const p = P; P = null; p.el.remove(); document.removeEventListener('pointerdown', p.out, true); document.removeEventListener('keydown', p.key, true); if (p.onClose) p.onClose(); }
  // anchor = 기준 요소 · has() = 지금 붙은 id 배열 · toggle(id, on) = 붙이기/떼기
  function pick(anchor, has, toggle, onClose) {
    close();
    const box = el(`<div class="lbp" role="dialog" aria-label="라벨 고르기"><label class="lbq">${ic('search')}<input type="text" maxlength="24" placeholder="라벨 찾기 · 새로 만들기" aria-label="라벨 찾기 · 새로 만들기"></label><div class="lbl" role="listbox"></div><div class="lbf"><button type="button" class="lbm">${ic('edit')}<span>라벨 정리…</span></button></div></div>`);
    const inp = $('input', box), list = $('.lbl', box); let act = 0;
    const rows = () => $$('.lbr', list);
    function paint() {
      const q = clean(inp.value), L = all(), on = new Set(has());
      if (!L.length && !q) {
        list.innerHTML = `<div class="lbe"><b>아직 라벨이 없어요</b><span>이름을 치고 Enter — 차례 · 탭을 넘어 어디서나 같이 써요.</span><button type="button" class="lbs">${ic('plus')}<span>일곱 개로 시작</span></button><i>${SEED.map(n => '#' + esc(n)).join(' ')}</i></div>`;
        act = -1; return;
      }
      const hit = q ? L.filter(l => l.n.includes(q) || (l.d || '').includes(q)) : L;
      const often = q ? [] : hit.filter(l => (l.u || 0) > 0).sort((a, b) => (b.u || 0) - (a.u || 0) || a.at - b.at).slice(0, 4);
      const rest = hit.filter(l => !often.includes(l)).sort((a, b) => U.koSort ? U.koSort(a.n, b.n) : a.n.localeCompare(b.n, 'ko'));
      const row = l => `<button type="button" class="lbr${on.has(l.id) ? ' on' : ''}" role="option" aria-selected="${on.has(l.id)}" data-l="${esc(l.id)}"><span class="ck">${ic('check')}</span><b>#${esc(l.n)}</b>${l.d ? `<em>${esc(l.d)}</em>` : '<em></em>'}<i>${l.u || ''}</i></button>`;
      list.innerHTML = (often.length ? `<h6>자주 쓰는 것</h6>${often.map(row).join('')}${rest.length ? '<h6>그 밖</h6>' : ''}` : '') + rest.map(row).join('')
        + (q && !L.some(l => l.n === q) ? `<button type="button" class="lbr lbn" data-new="1">${ic('plus')}<b>‘${esc(q)}’ 새로 만들기</b><em>Enter</em></button>` : '')
        + (!hit.length && !q ? '' : '');
      act = Math.min(Math.max(0, act), rows().length - 1); mark();
    }
    const mark = () => rows().forEach((r, i) => r.classList.toggle('act', i === act));
    function choose(r) {
      if (!r) return;
      if (r.dataset.new) { const l = make(inp.value); if (l) toggle(l.id, true); inp.value = ''; act = 0; paint(); inp.focus(); return; }
      const id = r.dataset.l, on = has().includes(id); toggle(id, !on); paint();
    }
    box.addEventListener('click', ev => {
      const t = ev.target;
      if (t.closest('.lbs')) { seed(); setTimeout(paint, 0); inp.focus(); return; }
      if (t.closest('.lbm')) { close(); manage(); return; }
      const r = t.closest('.lbr'); if (r) { act = rows().indexOf(r); choose(r); }
    });
    inp.addEventListener('input', () => { act = 0; paint(); });
    const key = ev => {
      if (!P || !box.contains(document.activeElement) && ev.target !== document.body) return;
      if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); if (anchor && anchor.focus) anchor.focus({ preventScroll: true }); return; }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); ev.stopPropagation(); const n = rows().length; if (n) { act = (act + (ev.key === 'ArrowDown' ? 1 : -1) + n) % n; mark(); rows()[act].scrollIntoView({ block: 'nearest' }); } return; }
      if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); const q = clean(inp.value), ex = q && all().find(l => l.n === q); if (ex) { if (!has().includes(ex.id)) toggle(ex.id, true); inp.value = ''; act = 0; paint(); } else if (q) choose($('.lbn', list)); else choose(rows()[act]); }
    };
    const out = ev => { if (!box.contains(ev.target) && !(anchor && anchor.contains(ev.target))) close(); };
    document.body.appendChild(box); P = { el: box, out, key, onClose };
    document.addEventListener('pointerdown', out, true); document.addEventListener('keydown', key, true);
    paint();
    const a = anchor.getBoundingClientRect(), W = box.offsetWidth, H = box.offsetHeight;
    box.style.left = Math.max(8, Math.min(innerWidth - W - 8, a.right - W)) + 'px';
    box.style.top = (a.bottom + 6 + H > innerHeight - 8 ? Math.max(8, a.top - 6 - H) : a.bottom + 6) + 'px';
    if (!(window.matchMedia && matchMedia('(pointer: coarse)').matches)) inp.focus({ preventScroll: true });   // 폰 · 아이패드는 자판이 목록을 가리지 않게 — 칸을 누르면 그때
    return { close, repaint: paint };
  }

  /* ---------- 정리 창 — 이름 · 뜻 한 줄 고치기 · 지우기 · 새로 ---------- */
  function manage(onDone) {
    const body = `<div class="lbmg"><div class="lbh"><span>라벨</span><span>뜻 — 한 줄(이 라벨을 언제 붙이나)</span><span>붙인 수</span></div><div class="lbrows"></div><button type="button" class="ibtn lbadd2">${ic('plus')}<span>새 라벨</span></button></div>`;
    U.dialog({ title: '라벨 정리', text: '함 전체에서 같이 써요 — 이름이나 뜻을 고치면 붙은 곳 모두에 그대로 보여요.', body, ok: '닫기', cancel: false, wide: true, cls: 'lbdlg',
      onMount: d => {
        const box = $('.lbrows', d);
        const draw = () => {
          const L = all();
          box.innerHTML = L.length ? L.map(l => `<div class="lbrow" data-l="${esc(l.id)}"><label class="lbn2"><span>#</span><input type="text" class="lbname" maxlength="24" value="${esc(l.n)}" aria-label="라벨 이름"></label><input type="text" class="lbmean" maxlength="80" value="${esc(l.d || '')}" placeholder="예: 둘 사이가 달라지는 순간" aria-label="뜻 한 줄"><span class="lbcnt">${l.u || 0}</span><button type="button" class="ibtn lbdel" aria-label="#${esc(l.n)} 지우기" title="지우기 — 붙은 곳에서도 사라져요">${ic('trash')}</button></div>`).join('')
            : `<div class="lbe2">아직 라벨이 없어요 — ‘새 라벨’을 누르거나, 장의 라벨 고르기에서 이름을 치고 Enter</div>`;
        };
        const put = (id, k, v) => { const L = all(); const l = L.find(x => x.id === id); if (!l) return; if (k === 'n') { v = clean(v); if (!v || L.some(x => x.id !== id && x.n === v)) { U.toast(v ? `#${v}는 이미 있어요` : '이름이 비었어요', 2600); draw(); return; } } if ((l[k] || '') === v) return; save(L.map(x => (x.id === id ? Object.assign({}, x, { [k]: v }) : x))); };
        box.addEventListener('change', ev => { const r = ev.target.closest('.lbrow'); if (!r) return; if (ev.target.classList.contains('lbname')) put(r.dataset.l, 'n', ev.target.value); else if (ev.target.classList.contains('lbmean')) put(r.dataset.l, 'd', ev.target.value.trim()); });
        box.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('input')) { ev.preventDefault(); ev.stopPropagation(); ev.target.blur(); } });
        box.addEventListener('click', ev => {
          const b = ev.target.closest('.lbdel'); if (!b) return; const r = b.closest('.lbrow'), id = r.dataset.l, l = byId(id); if (!l) return;
          if (!b.classList.contains('sure')) { b.classList.add('sure'); b.innerHTML = '<span>지울까요?</span>'; setTimeout(() => { if (b.isConnected) { b.classList.remove('sure'); b.innerHTML = ic('trash'); } }, 3000); return; }
          save(all().filter(x => x.id !== id)); draw(); U.toast(`#${l.n}를 지웠어요`, 2400);
        });
        $('.lbadd2', d).addEventListener('click', () => { let n = '새 라벨', k = 2; while (all().some(l => l.n === n)) n = `새 라벨 ${k++}`; make(n); draw(); const last = $$('.lbname', box).pop(); if (last) { last.focus(); last.select(); } });
        draw();
      } }).then(() => { if (onDone) onDone(); });
  }
  return { all, byId, make, seed, bump, chips, pick, close, manage, clean, SEED, get open() { return !!P; } };
})();
