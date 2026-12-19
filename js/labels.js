/* ============================================================
   labels.js · 라벨(v9.2 — 작가 12/18 21:22 ‘#장면 #전개 #소재 #캐릭터성 #관계성 #차별적인 능력 #사회현상 — 다른 차례 · 탭과 공유’ ·
             22:29 ‘라벨은 사용자가 직접 더함 · 상단에 늘어지지 않게’ · 23:34 ‘라벨마다 뜻 적는 한 칸 — 포함’ · 견본 6)
     함 전체 라벨 = conf/labels { list: [{ id, n(이름), d(뜻 한 줄), u(붙인 수 — ‘자주 쓰는 것’ 차례), at }] } — 백업에 들어감(conf).
     붙이는 쪽이 라벨 id 배열을 가짐(장면 묶음의 장 p.lb). 여기는 고르는 창(pick) · 정리 창(manage) · 칩(chips)만.
   v9.3 라벨 묶음(작가 12/19 14:32 ‘라벨 프리셋도 만들어 줄 수 있습니까?’) — 로맨스 분석용 묶음 여섯(PACKS · 라벨마다 뜻까지).
     고르면 없는 이름만 들어옴(있는 라벨 · 작가가 적은 뜻은 그대로) · 들어온 라벨은 g = 묶음 id(갈래) — 고르는 창 · 정리 창이 갈래별로 모아 보임.
     g가 없는 라벨도 이름이 묶음에 있으면 그 갈래로(옮김 없음) · 나머지는 ‘내 라벨’.
   ============================================================ */
const Labels = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const SEED = ['장면', '전개', '소재', '캐릭터성', '관계성', '차별적인 능력', '사회현상'];   // 작가 12/18 21:22에 적은 일곱 — 처음 한 번 ‘이것으로 시작’
  const PACKS = [   // v9.3 라벨 묶음 — [이름, 뜻 한 줄]
    { id: 'base', n: '작가님 일곱 갈래', d: '처음에 정한 일곱 — 장면을 크게 나누는 칸', ls: [['장면', '그대로 옮겨 쓰고 싶은 연출 · 구도'], ['전개', '이야기가 한 칸 넘어가는 대목'], ['소재', '다른 작품에 가져다 쓸 재료'], ['캐릭터성', '그 인물만 할 법한 말 · 행동'], ['관계성', '둘 사이 거리 · 힘의 균형이 보이는 장면'], ['차별적인 능력', '남다른 능력 · 설정이 빛나는 대목'], ['사회현상', '요즘 독자 마음을 건드리는 흐름']] },
    { id: 'flutter', n: '설렘 포인트', d: '심장이 한 번 덜컹하는 자리 — 왜 설렜는지 나눠 모으기', ls: [['거리 좁히기', '몸 사이 거리가 한 뼘씩 줄어드는 순간'], ['눈맞춤', '시선이 먼저 닿고 늦게 떨어지는 컷'], ['손끝', '손 · 손목 · 머리카락처럼 작은 닿음'], ['질투', '티 안 내려다 들키는 소유욕'], ['보호', '위기에서 먼저 막아서는 몸'], ['고백 직전', '말이 목까지 차오른 정적'], ['단둘이', '둘만 남은 공간 · 시간'], ['반전 다정', '차갑던 쪽이 처음 보이는 다정함']] },
    { id: 'arc', n: '관계 전개', d: '둘 사이가 어디서 꺾이는지 — 회차 설계용', ls: [['첫 만남', '첫인상이 박히거나 어긋나는 장면'], ['오해', '사실과 다르게 받아들인 한 마디'], ['엇갈림', '같은 마음인데 때가 어긋남'], ['계약 · 거래', '조건으로 묶인 관계의 시작'], ['비밀 들킴', '숨긴 정체 · 과거가 드러나는 순간'], ['경쟁자 등장', '삼각관계 · 라이벌이 판을 흔듦'], ['위기 · 이별', '둘을 갈라놓는 사건'], ['재회 · 화해', '다시 만나 거리가 새로 정해짐']] },
    { id: 'charm', n: '인물 매력', d: '독자가 이 인물을 좋아하게 되는 지점', ls: [['다정', '말보다 행동으로 먼저 챙김'], ['집착', '놓지 않으려는 마음이 선을 넘는 순간'], ['능글', '여유 있게 상대를 흔드는 말투'], ['무심한 배려', '아닌 척하면서 챙기는 행동'], ['상처 · 결핍', '인물을 움직이는 과거의 빈자리'], ['성장', '전과 다른 선택을 하는 대목'], ['주체성', '여주가 스스로 판을 바꾸는 순간']] },
    { id: 'craft', n: '연출 · 대사', d: '같은 장면을 더 세게 만드는 기술', ls: [['명대사', '그대로 남겨 두고 싶은 한 줄'], ['클로즈업', '얼굴 · 손 · 물건으로 감정을 보여 주는 컷'], ['침묵', '말 없이 넘어가는 칸 · 여백'], ['시점 전환', '상대 쪽 속마음이 열리는 순간'], ['절단', '다음 화를 누르게 만드는 끝'], ['복선', '나중에 돌아오는 작은 단서'], ['분위기', '날씨 · 빛 · 소리로 감정을 까는 장면']] },
    { id: 'trope', n: '소재 · 클리셰', d: '장르의 약속 — 비틀기 전에 먼저 모으기', ls: [['회귀', '처음으로 돌아가 다시 사는 이야기'], ['빙의', '다른 사람 · 작품 속 인물이 되는 이야기'], ['환생', '다시 태어나 새 판에서 시작'], ['계약 결혼', '조건으로 시작한 결혼'], ['정략혼', '집안 · 나라가 정한 결혼'], ['신분 차이', '닿을 수 없는 자리의 두 사람'], ['복수', '받은 만큼 돌려주는 동력'], ['육아', '아이가 둘을 잇는 구조']] }
  ];
  const PACK_OF = new Map(); PACKS.forEach(p => p.ls.forEach(([n]) => { if (!PACK_OF.has(n)) PACK_OF.set(n, p.id); }));
  const groupOf = l => (l.g && PACKS.some(p => p.id === l.g) ? l.g : PACK_OF.get(l.n) || 'mine');
  const groupName = g => (g === 'mine' ? '내 라벨' : (PACKS.find(p => p.id === g) || {}).n || '내 라벨');
  const clean = s => String(s || '').replace(/^[#\s]+/, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const all = () => { const c = typeof S !== 'undefined' && S.conf && S.conf.labels; return c && Array.isArray(c.list) ? c.list.filter(l => l && l.id && l.n) : []; };
  const byId = id => all().find(l => l.id === id) || null;
  const save = list => Store.write('conf', 'labels', { list, at: Date.now() });
  function make(name) {
    const n = clean(name); if (!n) return null;
    const ex = all().find(l => l.n === n); if (ex) return ex;
    const l = { id: U.uid('l'), n, u: 0, at: Date.now() }; save(all().concat(l)); return l;
  }
  function seed() { const have = new Set(all().map(l => l.n)), add = SEED.filter(n => !have.has(n)).map((n, i) => ({ id: U.uid('l'), n, g: 'base', u: 0, at: Date.now() + i })); if (add.length) save(all().concat(add)); }
  // v9.3 묶음 더하기 — 없는 이름만(뜻 · 갈래와 함께) · 돌려줌 = 새로 들어온 수
  function addPack(id) {
    const pk = PACKS.find(p => p.id === id); if (!pk) return 0; const have = new Set(all().map(l => l.n)), t = Date.now();
    const add = pk.ls.filter(([n]) => !have.has(n)).map(([n, d], i) => ({ id: U.uid('l'), n, d, g: pk.id, u: 0, at: t + i })); if (add.length) save(all().concat(add)); return add.length;
  }
  const missing = pk => { const have = new Set(all().map(l => l.n)); return pk.ls.filter(([n]) => !have.has(n)).length; };
  function bump(id, d) { if (!byId(id)) return; save(all().map(l => (l.id === id ? Object.assign({}, l, { u: Math.max(0, (l.u || 0) + d) }) : l))); }
  // 칩 — 붙은 라벨만(모르는 id는 건너뜀). o.x = 떼는 ×
  const chips = (ids, o = {}) => (ids || []).map(byId).filter(Boolean).map(l => `<span class="lbc" data-l="${esc(l.id)}"${l.d ? ` title="${esc(l.d)}"` : ''}>#${esc(l.n)}${o.x ? `<button type="button" class="lbx" aria-label="#${esc(l.n)} 떼기" title="떼기">${ic('x')}</button>` : ''}</span>`).join('');

  // 갈래별로 — 묶음 차례(그 안은 묶음에 적힌 차례) · 내 라벨은 가나다 · 빈 갈래는 뺌
  function grouped(L) {
    const by = new Map(); L.forEach(l => { const g = groupOf(l); if (!by.has(g)) by.set(g, []); by.get(g).push(l); });
    const rank = l => { const pk = PACKS.find(p => p.id === groupOf(l)); const i = pk ? pk.ls.findIndex(([n]) => n === l.n) : -1; return i < 0 ? 999 : i; };
    return PACKS.map(p => p.id).concat('mine').filter(g => by.has(g)).map(g => [g, by.get(g).slice().sort((a, b) => (g === 'mine' ? 0 : rank(a) - rank(b)) || U.koSort(a.n, b.n))]);
  }

  /* ---------- 고르는 창 — 찾기 · 붙이기/떼기 · 새로 만들기(Enter) · 자주 쓰는 것이 위 ---------- */
  let P = null;
  function close() { if (!P) return; const p = P; P = null; p.el.remove(); document.removeEventListener('pointerdown', p.out, true); document.removeEventListener('keydown', p.key, true); if (p.onClose) p.onClose(); }
  // anchor = 기준 요소 · has() = 지금 붙은 id 배열 · toggle(id, on) = 붙이기/떼기
  function pick(anchor, has, toggle, onClose) {
    close();
    const box = el(`<div class="lbp" role="dialog" aria-label="라벨 고르기"><label class="lbq">${ic('search')}<input type="text" maxlength="24" placeholder="라벨 찾기 · 새로 만들기" aria-label="라벨 찾기 · 새로 만들기"></label><div class="lbl" role="listbox"></div><div class="lbf"><button type="button" class="lbm lbpk">${ic('layers')}<span>묶음에서 더하기…</span></button><button type="button" class="lbm lbed">${ic('edit')}<span>라벨 정리…</span></button></div></div>`);
    const inp = $('input', box), list = $('.lbl', box); let act = 0;
    const rows = () => $$('.lbr', list);
    function paint() {
      const q = clean(inp.value), L = all(), on = new Set(has());
      if (!L.length && !q) {
        list.innerHTML = `<div class="lbe"><b>아직 라벨이 없어요</b><span>이름을 치고 Enter — 차례 · 탭을 넘어 어디서나 같이 써요.</span><span class="lbeb"><button type="button" class="lbs">${ic('plus')}<span>일곱 개로 시작</span></button><button type="button" class="lbs lbs2">${ic('layers')}<span>묶음 고르기…</span></button></span><i>${SEED.map(n => '#' + esc(n)).join(' ')}</i></div>`;
        act = -1; return;
      }
      const hit = q ? L.filter(l => l.n.includes(q) || (l.d || '').includes(q)) : L;
      const often = q ? [] : hit.filter(l => (l.u || 0) > 0).sort((a, b) => (b.u || 0) - (a.u || 0) || a.at - b.at).slice(0, 4);
      const rest = hit.filter(l => !often.includes(l));
      const row = l => `<button type="button" class="lbr${on.has(l.id) ? ' on' : ''}" role="option" aria-selected="${on.has(l.id)}" data-l="${esc(l.id)}"><span class="ck">${ic('check')}</span><b>#${esc(l.n)}</b>${l.d ? `<em>${esc(l.d)}</em>` : '<em></em>'}<i>${l.u || ''}</i></button>`;
      const secs = grouped(rest), one = secs.length === 1 && !often.length;   // v9.3 갈래별(묶음 차례 · 내 라벨은 가나다)
      list.innerHTML = (often.length ? `<h6>자주 쓰는 것</h6>${often.map(row).join('')}` : '') + secs.map(([g, ls]) => `${one && g === 'mine' ? '' : `<h6>${esc(groupName(g))}</h6>`}${ls.map(row).join('')}`).join('')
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
      if (t.closest('.lbs2') || t.closest('.lbpk')) { close(); packs(); return; }
      if (t.closest('.lbs')) { seed(); setTimeout(paint, 0); inp.focus(); return; }
      if (t.closest('.lbed')) { close(); manage(); return; }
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
    const body = `<div class="lbmg"><div class="lbh"><span>라벨</span><span>뜻 — 한 줄(이 라벨을 언제 붙이나)</span><span>붙인 수</span></div><div class="lbrows"></div><div class="lbacts"><button type="button" class="ibtn lbadd2">${ic('plus')}<span>새 라벨</span></button><button type="button" class="ibtn lbpk2">${ic('layers')}<span>묶음에서 더하기…</span></button></div></div>`;
    U.dialog({ title: '라벨 정리', text: '함 전체에서 같이 써요 — 이름이나 뜻을 고치면 붙은 곳 모두에 그대로 보여요.', body, ok: '닫기', cancel: false, wide: true, cls: 'lbdlg',
      onMount: d => {
        const box = $('.lbrows', d);
        const draw = () => {
          const L = all();
          const rowOf = l => `<div class="lbrow" data-l="${esc(l.id)}"><label class="lbn2"><span>#</span><input type="text" class="lbname" maxlength="24" value="${esc(l.n)}" aria-label="라벨 이름"></label><input type="text" class="lbmean" maxlength="80" value="${esc(l.d || '')}" placeholder="예: 둘 사이가 달라지는 순간" aria-label="뜻 한 줄"><span class="lbcnt">${l.u || 0}</span><button type="button" class="ibtn lbdel" aria-label="#${esc(l.n)} 지우기" title="지우기 — 붙은 곳에서도 사라져요">${ic('trash')}</button></div>`;
          const secs = grouped(L);
          box.innerHTML = L.length ? secs.map(([g, ls]) => `${secs.length > 1 || g !== 'mine' ? `<div class="lbgh">${esc(groupName(g))}<i>${ls.length}</i></div>` : ''}${ls.map(rowOf).join('')}`).join('')
            : `<div class="lbe2">아직 라벨이 없어요 — ‘새 라벨’ · ‘묶음에서 더하기…’를 누르거나, 장의 라벨 고르기에서 이름을 치고 Enter</div>`;
        };
        const put = (id, k, v) => { const L = all(); const l = L.find(x => x.id === id); if (!l) return; if (k === 'n') { v = clean(v); if (!v || L.some(x => x.id !== id && x.n === v)) { U.toast(v ? `#${v}는 이미 있어요` : '이름이 비었어요', 2600); draw(); return; } } if ((l[k] || '') === v) return; save(L.map(x => (x.id === id ? Object.assign({}, x, { [k]: v }) : x))); };
        box.addEventListener('change', ev => { const r = ev.target.closest('.lbrow'); if (!r) return; if (ev.target.classList.contains('lbname')) put(r.dataset.l, 'n', ev.target.value); else if (ev.target.classList.contains('lbmean')) put(r.dataset.l, 'd', ev.target.value.trim()); });
        box.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('input')) { ev.preventDefault(); ev.stopPropagation(); ev.target.blur(); } });
        box.addEventListener('click', ev => {
          const b = ev.target.closest('.lbdel'); if (!b) return; const r = b.closest('.lbrow'), id = r.dataset.l, l = byId(id); if (!l) return;
          if (!b.classList.contains('sure')) { b.classList.add('sure'); b.innerHTML = '<span>지울까요?</span>'; setTimeout(() => { if (b.isConnected) { b.classList.remove('sure'); b.innerHTML = ic('trash'); } }, 3000); return; }
          save(all().filter(x => x.id !== id)); draw(); U.toast(`#${l.n}를 지웠어요`, 2400);
        });
        $('.lbpk2', d).addEventListener('click', () => packs(() => draw()));
        $('.lbadd2', d).addEventListener('click', () => { let n = '새 라벨', k = 2; while (all().some(l => l.n === n)) n = `새 라벨 ${k++}`; make(n); draw(); const last = $$('.lbname', box).pop(); if (last) { last.focus(); last.select(); } });
        draw();
      } }).then(() => { if (onDone) onDone(); });
  }
  /* ---------- v9.3 묶음 창 — 로맨스 분석용 여섯 · 라벨마다 뜻 · 고르면 없는 것만 들어옴 ---------- */
  function packs(onDone) {
    const card = pk => `<section class="lpk" data-k="${esc(pk.id)}"><header><h4>${esc(pk.n)}</h4><span class="lpn">${pk.ls.length}개</span></header><p>${esc(pk.d)}</p>`
      + `<dl>${pk.ls.map(([n, d]) => `<div><dt>#${esc(n)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl><footer><span class="lpst"></span><button type="button" class="ibtn primary lpadd">${ic('plus')}<span>더하기</span></button></footer></section>`;
    U.dialog({ title: '라벨 묶음', text: '로맨스를 뜯어보기 좋게 미리 골라 둔 라벨이에요. 더하면 뜻까지 한 번에 들어오고, 이미 있는 이름은 건너뛰어요(작가님이 적은 뜻은 그대로).', body: `<div class="lpks">${PACKS.map(card).join('')}</div>`, ok: '닫기', cancel: false, wide: true, cls: 'lpdlg',
      onMount: d => {
        const draw = () => $$('.lpk', d).forEach(c => { const pk = PACKS.find(p => p.id === c.dataset.k), m = missing(pk), b = $('.lpadd', c); c.classList.toggle('in', !m); $('.lpst', c).textContent = !m ? '모두 들어 있어요' : m === pk.ls.length ? '' : `${pk.ls.length - m}개는 이미 있어요`; b.disabled = !m; $('span', b).textContent = !m ? '들어 있음' : m === pk.ls.length ? '더하기' : `${m}개 더하기`; });
        d.addEventListener('click', ev => { const b = ev.target.closest('.lpadd'); if (!b || b.disabled) return; const pk = PACKS.find(p => p.id === b.closest('.lpk').dataset.k), n = addPack(pk.id); draw(); if (n) U.toast(`‘${pk.n}’ — 라벨 ${n}개를 더했어요`, 2600); });
        draw();
      } }).then(() => { if (onDone) onDone(); });
  }
  return { all, byId, make, seed, bump, chips, pick, close, manage, packs, addPack, groupOf, clean, SEED, PACKS, get open() { return !!P; } };
})();
