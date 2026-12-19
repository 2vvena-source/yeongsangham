/* ============================================================
   labels.js · 라벨(v9.2 — 작가 12/18 21:22 ‘#장면 #전개 #소재 #캐릭터성 #관계성 #차별적인 능력 #사회현상 — 다른 차례 · 탭과 공유’ ·
             22:29 ‘라벨은 사용자가 직접 더함 · 상단에 늘어지지 않게’ · 23:34 ‘라벨마다 뜻 적는 한 칸 — 포함’ · 견본 6)
     함 전체 라벨 = conf/labels { list: [{ id, n(이름), d(뜻 한 줄), g(묶음 id · 'mine'), u(붙인 수), at }], packs: [{ id, n, d }], favs: [라벨 id] } — 백업에 들어감(conf).
     붙이는 쪽이 라벨 id 배열을 가짐(장면 묶음의 장 p.lb).
   v9.3 추천 묶음 여섯(PACKS — 로맨스 분석용 · 라벨마다 뜻) — 더하면 없는 이름만 들어옴(있는 라벨 · 작가가 적은 뜻은 그대로).
   v9.4(작가 12/19 17:39 ‘묶음 창에서 바로 수정 · 수정이 용이해야 · 개별 항목 즐겨찾기 창도 따로 · 자주 쓰는 것도 편집 가능’)
     · 묶음 창 = 고치는 곳 하나(옛 정리 창을 합침): 묶음 이름 · 설명 · 라벨 이름 · 뜻을 그 자리에서 · 라벨 더하기 · 옮기기 · 지우기 · 새 묶음 · 차례 · 묶음 지우기(라벨은 내 라벨로).
       묶음 = packs 칸(작가 것 — 이름 · 설명 · 차례) + 라벨의 g. 추천 묶음은 틀(PACKS)이라 더하면 작가 묶음이 됨. g가 없으면 이름이 든 추천 묶음으로(옛 라벨) · 'mine' = 내 라벨.
     · 즐겨찾기(favs — 작가가 고른 차례) = 고르는 창 맨 위(옛 ‘자주 쓰는 것’ 자리) · 라벨마다 ☆ · 따로 여는 즐겨찾기 창(찾아 넣기 · 끌어서 차례 · ↑↓ · 빼기).
       아직 정하지 않았으면(favs 없음) 많이 붙인 넷이 즐겨찾기로 보임 — 처음 고치는 순간 그대로 저장.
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
  const fmtN = n => Number(n || 0).toLocaleString('ko-KR');
  const PACK_OF = new Map(); PACKS.forEach(p => p.ls.forEach(([n]) => { if (!PACK_OF.has(n)) PACK_OF.set(n, p.id); }));
  const C = () => (typeof S !== 'undefined' && S.conf && S.conf.labels) || {};
  const clean = s => String(s || '').replace(/^[#\s]+/, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  const all = () => (Array.isArray(C().list) ? C().list.filter(l => l && l.id && l.n) : []);
  const metas = () => (Array.isArray(C().packs) ? C().packs.filter(p => p && p.id) : []);
  const favIds = () => (Array.isArray(C().favs) ? C().favs : null);
  const byId = id => all().find(l => l.id === id) || null;
  // 한 번에 저장 — 주지 않은 칸은 그대로
  const put = p => Store.write('conf', 'labels', { list: p.list || all(), packs: p.packs || metas(), favs: 'favs' in p ? p.favs : favIds(), at: Date.now() });
  const save = list => put({ list });
  const known = g => PACKS.some(p => p.id === g) || metas().some(m => m.id === g);
  const groupOf = l => (l.g === 'mine' ? 'mine' : l.g && known(l.g) ? l.g : PACK_OF.get(l.n) || 'mine');
  // 작가 묶음 — packs 칸의 차례 먼저(비어 있어도 보임) · 그 밖에 라벨이 든 추천 묶음은 추천 차례로 뒤에
  function packList() {
    const used = new Set(all().map(groupOf)), out = [], seen = new Set();
    metas().forEach(m => { if (seen.has(m.id)) return; seen.add(m.id); const b = PACKS.find(p => p.id === m.id); out.push({ id: m.id, n: m.n || (b ? b.n : '이름 없는 묶음'), d: m.d != null ? m.d : b ? b.d : '' }); });
    PACKS.forEach(p => { if (!seen.has(p.id) && used.has(p.id)) { seen.add(p.id); out.push({ id: p.id, n: p.n, d: p.d }); } });
    return out;
  }
  const groupName = g => (g === 'mine' ? '내 라벨' : (packList().find(p => p.id === g) || PACKS.find(p => p.id === g) || { n: '내 라벨' }).n);
  function make(name, g) {
    const n = clean(name); if (!n) return null;
    const ex = all().find(l => l.n === n); if (ex) return ex;
    const l = { id: U.uid('l'), n, u: 0, at: Date.now() }; if (g) l.g = g; save(all().concat(l)); return l;
  }
  function seed() { const have = new Set(all().map(l => l.n)), base = new Map((PACKS.find(p => p.id === 'base') || { ls: [] }).ls), add = SEED.filter(n => !have.has(n)).map((n, i) => Object.assign({ id: U.uid('l'), n, g: 'base', u: 0, at: Date.now() + i }, base.get(n) ? { d: base.get(n) } : {})); if (add.length) save(all().concat(add)); }   // v9.4 뜻도 함께(작가님 일곱 갈래 묶음의 뜻)
  // 추천 묶음 더하기 — 없는 이름만(뜻 · 갈래와 함께) · 돌려줌 = 새로 들어온 수
  function addPack(id) {
    const pk = PACKS.find(p => p.id === id); if (!pk) return 0; const have = new Set(all().map(l => l.n)), t = Date.now();
    const add = pk.ls.filter(([n]) => !have.has(n)).map(([n, d], i) => ({ id: U.uid('l'), n, d, g: pk.id, u: 0, at: t + i })); if (add.length) save(all().concat(add)); return add.length;
  }
  const missing = pk => { const have = new Set(all().map(l => l.n)); return pk.ls.filter(([n]) => !have.has(n)).length; };
  function bump(id, d) { if (!byId(id)) return; save(all().map(l => (l.id === id ? Object.assign({}, l, { u: Math.max(0, (l.u || 0) + d) }) : l))); }
  // v9.4 라벨 고치기 — 이름은 겹치지 않게(돌려줌 = 안 된 까닭 · 됐으면 '')
  function setLabel(id, patch) {
    const L = all(), l = L.find(x => x.id === id); if (!l) return '없는 라벨';
    if ('n' in patch) { const n = clean(patch.n); if (!n) return '이름이 비었어요'; if (L.some(x => x.id !== id && x.n === n)) return `#${n}는 이미 있어요`; patch = Object.assign({}, patch, { n }); }
    if ('d' in patch) patch = Object.assign({}, patch, { d: String(patch.d || '').trim().slice(0, 80) });
    if (Object.keys(patch).every(k => (l[k] || '') === (patch[k] || ''))) return '';
    save(L.map(x => (x.id === id ? Object.assign({}, x, patch) : x))); return '';
  }
  function delLabel(id) { const f = favIds(); put(Object.assign({ list: all().filter(x => x.id !== id) }, f && f.includes(id) ? { favs: f.filter(x => x !== id) } : {})); }
  function newLabel(g) { let n = '새 라벨', k = 2; while (all().some(l => l.n === n)) n = `새 라벨 ${k++}`; return make(n, g || 'mine'); }
  // 묶음 — 이름 · 설명(packs 칸에) · 새 묶음 · 차례 · 지우기(라벨은 내 라벨로)
  const metaFull = () => packList().map(p => ({ id: p.id, n: p.n, d: p.d }));   // 지금 보이는 차례 그대로 굳힘
  function setPack(id, patch) {
    const M = metaFull(), i = M.findIndex(m => m.id === id); if (i < 0) return '';
    if ('n' in patch) { const n = String(patch.n || '').replace(/\s+/g, ' ').trim().slice(0, 24); if (!n) return '묶음 이름이 비었어요'; patch = { n }; }
    if ('d' in patch) patch = { d: String(patch.d || '').replace(/\s+/g, ' ').trim().slice(0, 60) };
    M[i] = Object.assign({}, M[i], patch); put({ packs: M }); return '';
  }
  function newPack() { const M = metaFull(); let n = '새 묶음', k = 2; while (M.some(m => m.n === n)) n = `새 묶음 ${k++}`; const p = { id: U.uid('k'), n, d: '' }; put({ packs: M.concat(p) }); return p; }
  function movePack(id, dir) { const M = metaFull(), i = M.findIndex(m => m.id === id), j = i + dir; if (i < 0 || j < 0 || j >= M.length) return; [M[i], M[j]] = [M[j], M[i]]; put({ packs: M }); }
  function delPack(id) { const L = all().map(l => (groupOf(l) === id ? Object.assign({}, l, { g: 'mine' }) : l)); put({ list: L, packs: metaFull().filter(m => m.id !== id) }); }
  // v9.4 즐겨찾기 — 작가가 고른 차례 · 아직 안 정했으면 많이 붙인 넷
  const top4 = () => all().filter(l => (l.u || 0) > 0).sort((a, b) => (b.u || 0) - (a.u || 0) || (a.at || 0) - (b.at || 0)).slice(0, 4).map(l => l.id);
  const favs = () => (favIds() || top4()).map(byId).filter(Boolean);
  const isFav = id => (favIds() || top4()).includes(id);
  function setFavs(ids) { put({ favs: ids.filter((id, i) => byId(id) && ids.indexOf(id) === i) }); }
  function toggleFav(id, on) { const cur = (favIds() || top4()).slice(), has = cur.includes(id); if (on == null) on = !has; if (on && !has) cur.push(id); if (!on && has) cur.splice(cur.indexOf(id), 1); setFavs(cur); return on; }
  const star = on => `<svg class="ic${on ? ' fill' : ''}" viewBox="0 0 24 24" aria-hidden="true">${Icons.ui('star', 'ic').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
  // 칩 — 붙은 라벨만(모르는 id는 건너뜀). o.x = 떼는 ×
  const chips = (ids, o = {}) => (ids || []).map(byId).filter(Boolean).map(l => `<span class="lbc" data-l="${esc(l.id)}"${l.d ? ` title="${esc(l.d)}"` : ''}>#${esc(l.n)}${o.x ? `<button type="button" class="lbx" aria-label="#${esc(l.n)} 떼기" title="떼기">${ic('x')}</button>` : ''}</span>`).join('');

  // 갈래별로 — 작가 묶음 차례(그 안은 추천 묶음에 적힌 차례 → 넣은 차례) · 내 라벨은 가나다 · 빈 갈래는 뺌
  function grouped(L) {
    const by = new Map(); L.forEach(l => { const g = groupOf(l); if (!by.has(g)) by.set(g, []); by.get(g).push(l); });
    const rank = (g, l) => { const pk = PACKS.find(p => p.id === g); const i = pk ? pk.ls.findIndex(([n]) => n === l.n) : -1; return i < 0 ? 999 : i; };
    return packList().map(p => p.id).concat('mine').filter(g => by.has(g)).map(g => [g, by.get(g).slice().sort((a, b) => (g === 'mine' ? U.koSort(a.n, b.n) : (rank(g, a) - rank(g, b)) || (a.at || 0) - (b.at || 0)))]);
  }
  const changed = () => document.dispatchEvent(new CustomEvent('labels-changed'));   // 장면 묶음 창 등이 다시 그림
  // 창 안의 칸 — Enter = 저장하고 칸에서 나옴(한글 조합 중 Enter도 창을 닫지 않게) · Esc = 칸에서만 나옴(한 겹씩 — 한 번 더 누르면 창이 닫힘)
  const enterBlur = box => box.addEventListener('keydown', ev => {
    const t = ev.target; if (!t.matches || !t.matches('input[type=text]') || t.closest('.lw-q, .lf-q')) return;
    if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); if (!ev.isComposing && ev.keyCode !== 229) t.blur(); }
    else if (ev.key === 'Escape' && !ev.isComposing && ev.keyCode !== 229) { ev.preventDefault(); ev.stopPropagation(); t.blur(); box.focus({ preventScroll: true }); }
  });
  const coarse = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);

  /* ---------- 고르는 창 — 찾기 · 붙이기/떼기 · 새로 만들기(Enter) · 즐겨찾기가 위 ---------- */
  let P = null;
  function close() { if (!P) return; const p = P; P = null; p.el.remove(); document.removeEventListener('pointerdown', p.out, true); document.removeEventListener('keydown', p.key, true); if (p.onClose) p.onClose(); }
  // anchor = 기준 요소 · has() = 지금 붙은 id 배열 · toggle(id, on) = 붙이기/떼기 · re() = 다시 열 때의 기준(처음 것이 다시 그려져 없어졌을 때)
  function pick(anchor, has, toggle, onClose, re) {
    close();
    const box = el(`<div class="lbp" role="dialog" aria-label="라벨 고르기"><label class="lbq">${ic('search')}<input type="text" maxlength="24" placeholder="라벨 찾기 · 새로 만들기" aria-label="라벨 찾기 · 새로 만들기"></label><div class="lbl" role="listbox"></div><div class="lbf"><button type="button" class="lbm lbpk">${ic('layers')}<span>라벨 묶음…</span></button><button type="button" class="lbm lbfv">${star(false)}<span>즐겨찾기…</span></button></div></div>`);
    const inp = $('input', box), list = $('.lbl', box); let act = 0;
    const again = () => { const a = anchor && anchor.isConnected ? anchor : re && re(); if (!P && a && a.isConnected) pick(a, has, toggle, onClose, re); };   // 묶음 · 즐겨찾기 창을 닫으면 고르던 자리로
    const rows = () => $$('.lbr', list);
    function paint() {
      const q = clean(inp.value), L = all(), on = new Set(has());
      if (!L.length && !q) {
        list.innerHTML = `<div class="lbe"><b>아직 라벨이 없어요</b><span>이름을 치고 Enter — 차례 · 탭을 넘어 어디서나 같이 써요.</span><span class="lbeb"><button type="button" class="lbs">${ic('plus')}<span>일곱 개로 시작</span></button><button type="button" class="lbs lbs2">${ic('layers')}<span>묶음 고르기…</span></button></span><i>${SEED.map(n => '#' + esc(n)).join(' ')}</i></div>`;
        act = -1; return;
      }
      const hit = q ? L.filter(l => l.n.includes(q) || (l.d || '').includes(q)) : L, F = q ? [] : favs(), fs = new Set(F.map(l => l.id));
      const rest = hit.filter(l => !fs.has(l.id));
      const row = l => `<button type="button" class="lbr${on.has(l.id) ? ' on' : ''}" role="option" aria-selected="${on.has(l.id)}" data-l="${esc(l.id)}"><span class="ck">${ic('check')}</span><b>#${esc(l.n)}</b>${l.d ? `<em>${esc(l.d)}</em>` : '<em></em>'}<span class="lbst${fs.has(l.id) || isFav(l.id) ? ' on' : ''}" role="button" aria-label="#${esc(l.n)} 즐겨찾기" title="${isFav(l.id) ? '즐겨찾기에서 빼기' : '즐겨찾기에 넣기'}">${star(isFav(l.id))}</span><i>${l.u || ''}</i></button>`;
      const secs = grouped(rest), one = secs.length === 1 && !F.length && secs[0][0] === 'mine';
      list.innerHTML = (!q ? `<h6 class="lbfh">즐겨찾기<button type="button" class="lbfe">고치기</button></h6>${F.length ? F.map(row).join('') : '<p class="lbfz">라벨 오른쪽 ☆를 누르면 여기 맨 위에 모여요</p>'}` : '')
        + secs.map(([g, ls]) => `${one ? '' : `<h6>${esc(groupName(g))}</h6>`}${ls.map(row).join('')}`).join('')
        + (q && !L.some(l => l.n === q) ? `<button type="button" class="lbr lbn" data-new="1">${ic('plus')}<b>‘${esc(q)}’ 새로 만들기</b><em>Enter</em></button>` : '');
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
      const st = t.closest('.lbst'); if (st) { ev.stopPropagation(); const r = st.closest('.lbr'); if (r) { toggleFav(r.dataset.l); paint(); } return; }   // v9.4 ☆ — 붙이기와 따로
      if (t.closest('.lbs2')) { close(); packs(again, { at: 'rec' }); return; }
      if (t.closest('.lbpk')) { close(); packs(again); return; }
      if (t.closest('.lbfv') || t.closest('.lbfe')) { close(); favorites(again); return; }
      if (t.closest('.lbs')) { seed(); setTimeout(paint, 0); inp.focus(); return; }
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

  /* ---------- v9.4 묶음 창 — 고치는 곳 하나(작가 묶음 · 내 라벨 · 추천 묶음) ---------- */
  // 칸에 적다가 바로 창을 닫아도(바깥 누르기 등) 적은 것은 남게 — 닫힌 창의 칸을 한 번 훑음
  function flushEdits(d) {
    if (!d) return; const say = [];
    $$('.lwr', d).forEach(r => { const l = byId(r.dataset.l); if (!l) return; const n = $('.lwr-ni', r), m = $('.lwr-d', r);
      if (m && m.value.trim() !== (l.d || '')) setLabel(l.id, { d: m.value });
      if (n && clean(n.value) && clean(n.value) !== l.n) { const e = setLabel(l.id, { n: n.value }); if (e) say.push(e); } });
    $$('.lwk[data-k]', d).forEach(c => { if (c.dataset.k === 'mine') return; const p = packList().find(x => x.id === c.dataset.k); if (!p) return; const n = $('.lwk-n', c), m = $('.lwk-d', c);
      if (n && n.value.replace(/\s+/g, ' ').trim() && n.value.replace(/\s+/g, ' ').trim() !== p.n) setPack(p.id, { n: n.value });
      if (m && m.value.replace(/\s+/g, ' ').trim() !== (p.d || '')) setPack(p.id, { d: m.value }); });
    if (say.length) U.toast(say[0], 2600);
  }
  function packs(onDone, o = {}) {
    const body = `<div class="lw"><div class="lw-bar"><label class="lw-q">${ic('search')}<input type="text" maxlength="24" placeholder="라벨 찾기" aria-label="라벨 찾기"></label><span class="spacer"></span><button type="button" class="ibtn lw-new">${ic('plus')}<span>새 묶음</span></button><button type="button" class="ibtn lw-fav">${star(true)}<span>즐겨찾기 창…</span></button></div><div class="lw-mine"></div><div class="lw-rec"></div></div>`;
    let D = null;
    U.dialog({ title: '라벨 묶음', text: '고치면 바로 저장돼요 — 이름 · 뜻을 바꾸면 붙어 있던 모든 장에 그대로 보여요.', body, ok: '닫기', cancel: false, wide: true, cls: 'lwdlg', focus: coarse() ? false : undefined,
      onMount: d => {
        D = d; d.tabIndex = -1;
        const mine = $('.lw-mine', d), rec = $('.lw-rec', d), qi = $('.lw-q input', d);
        const rowHtml = l => `<div class="lwr" data-l="${esc(l.id)}"><button type="button" class="lwr-st${isFav(l.id) ? ' on' : ''}" aria-pressed="${isFav(l.id)}" aria-label="#${esc(l.n)} 즐겨찾기" title="${isFav(l.id) ? '즐겨찾기에서 빼기' : '즐겨찾기에 넣기'}">${star(isFav(l.id))}</button><label class="lwr-n"><span>#</span><input type="text" class="lwr-ni" maxlength="24" value="${esc(l.n)}" aria-label="라벨 이름"></label><input type="text" class="lwr-d" maxlength="80" value="${esc(l.d || '')}" placeholder="뜻 한 줄" aria-label="#${esc(l.n)} 뜻"><span class="lwr-c" title="붙인 수 — 장면 묶음의 장 · 판의 위젯">${l.u ? fmtN(l.u) : ''}</span><button type="button" class="ibtn lwr-m" aria-label="#${esc(l.n)} — 옮기기 · 지우기" title="옮기기 · 지우기">${ic('dots')}</button></div>`;
        const card = (p, ls) => {
          const me = p.id === 'mine';
          return `<section class="lwk${me ? ' mine' : ''}" data-k="${esc(p.id)}"><header>${me ? '<h4>내 라벨</h4>' : `<input type="text" class="lwk-n" maxlength="24" value="${esc(p.n)}" aria-label="묶음 이름">`}<span class="lwk-c">${ls.length}</span>${me ? '' : `<button type="button" class="ibtn lwk-m" aria-label="${esc(p.n)} — 차례 · 지우기" title="차례 · 지우기">${ic('dots')}</button>`}</header>`
            + (me ? '<p class="lwk-p">묶음에 들지 않은 라벨</p>' : `<input type="text" class="lwk-d" maxlength="60" value="${esc(p.d || '')}" placeholder="한 줄 설명 — 무엇을 모으는 묶음인지" aria-label="${esc(p.n)} 설명">`)
            + `<div class="lwk-rows">${ls.map(rowHtml).join('') || '<p class="lwk-z">아직 라벨이 없어요</p>'}</div><button type="button" class="lwk-add">${ic('plus')}<span>라벨 더하기</span></button></section>`;
        };
        const recCard = pk => { const have = new Set(all().map(l => l.n)), m = missing(pk); return `<section class="lwt" data-k="${esc(pk.id)}"><header><h4>${esc(pk.n)}</h4><span class="lwk-c">${pk.ls.length}개</span></header><p>${esc(pk.d)}</p><div class="lwt-ch">${pk.ls.map(([n, dd]) => `<span class="lbc${have.has(n) ? ' have' : ''}" title="${esc(dd)}">#${esc(n)}</span>`).join('')}</div><footer><span class="lpst">${m < pk.ls.length ? `${pk.ls.length - m}개는 이미 있어요` : ''}</span><button type="button" class="ibtn primary lwt-add">${ic('plus')}<span>${m === pk.ls.length ? '더하기' : `${m}개 더하기`}</span></button></footer></section>`; };
        function draw(focus) {
          const L = all(), by = new Map(grouped(L)), PL = packList();
          mine.innerHTML = PL.map(p => card(p, by.get(p.id) || [])).join('') + (by.has('mine') || !PL.length ? card({ id: 'mine' }, by.get('mine') || []) : '');
          const R = PACKS.filter(p => missing(p) > 0);
          rec.innerHTML = R.length ? `<h5>추천 묶음<i>로맨스를 뜯어보기 좋게 미리 골라 둔 것 — 더하면 위로 들어와 마음대로 고쳐요</i></h5><div class="lw-recs">${R.map(recCard).join('')}</div>` : '';
          filter();
          if (focus) { const f = $(focus, d); if (f) { f.focus(); if (f.select) f.select(); f.scrollIntoView({ block: 'nearest' }); } }
        }
        function filter() {
          const q = clean(qi.value);
          $$('.lwr', mine).forEach(r => { const l = byId(r.dataset.l); r.hidden = !!q && !(l && (l.n.includes(q) || (l.d || '').includes(q))); });
          $$('.lwk', mine).forEach(c => { c.hidden = !!q && !$$('.lwr', c).some(r => !r.hidden); });
          rec.hidden = !!q;
        }
        const say = m => { if (m) U.toast(m, 2600); };
        d.addEventListener('change', ev => {
          const t = ev.target, r = t.closest('.lwr'), c = t.closest('.lwk');
          if (t.classList.contains('lwr-ni')) { const m = setLabel(r.dataset.l, { n: t.value }); if (m) { say(m); const l = byId(r.dataset.l); t.value = l ? l.n : t.value; } return; }
          if (t.classList.contains('lwr-d')) { setLabel(r.dataset.l, { d: t.value }); return; }
          if (t.classList.contains('lwk-n')) { const m = setPack(c.dataset.k, { n: t.value }); if (m) { say(m); t.value = groupName(c.dataset.k); } else $$('.lwk-m', c).forEach(b => b.setAttribute('aria-label', `${t.value.trim()} — 차례 · 지우기`)); return; }
          if (t.classList.contains('lwk-d')) { setPack(c.dataset.k, { d: t.value }); return; }
        });
        enterBlur(d);
        qi.addEventListener('input', filter);
        qi.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); } else if (ev.key === 'Escape' && qi.value && !ev.isComposing) { ev.preventDefault(); ev.stopPropagation(); qi.value = ''; filter(); } });   // 찾기 칸 — Enter로 창이 닫히지 않게 · Esc는 적은 것부터
        d.addEventListener('click', async ev => {
          const t = ev.target;
          const st = t.closest('.lwr-st'); if (st) { const id = st.closest('.lwr').dataset.l, on = toggleFav(id); st.classList.toggle('on', on); st.setAttribute('aria-pressed', on); st.title = on ? '즐겨찾기에서 빼기' : '즐겨찾기에 넣기'; st.innerHTML = star(on); return; }
          if (t.closest('.lw-new')) { const p = newPack(); draw(`.lwk[data-k="${p.id}"] .lwk-n`); return; }
          if (t.closest('.lw-fav')) { favorites(() => draw()); return; }
          const add = t.closest('.lwk-add'); if (add) { const l = newLabel(add.closest('.lwk').dataset.k); if (l) draw(`.lwr[data-l="${l.id}"] .lwr-ni`); return; }
          const ta = t.closest('.lwt-add'); if (ta) { const pk = PACKS.find(p => p.id === ta.closest('.lwt').dataset.k), n = addPack(pk.id); draw(); if (n) U.toast(`‘${pk.n}’ — 라벨 ${n}개를 더했어요`, 2600); const c = $(`.lwk[data-k="${pk.id}"]`, d); if (c) c.scrollIntoView({ block: 'nearest' }); return; }
          const rm = t.closest('.lwr-m'); if (rm) {
            const id = rm.closest('.lwr').dataset.l, l = byId(id); if (!l) return; const g = groupOf(l), rr = rm.getBoundingClientRect();
            const items = [{ header: `#${l.n} — 옮길 묶음` }].concat(packList().map(p => ({ id: 'mv:' + p.id, label: p.n, icon: 'layers', on: p.id === g, dim: p.id === g })), [{ id: 'mv:mine', label: '내 라벨', icon: 'layers', on: g === 'mine', dim: g === 'mine' }, 'sep', { id: 'fav', label: isFav(id) ? '즐겨찾기에서 빼기' : '즐겨찾기에 넣기', icon: 'star' }, { id: 'del', label: '라벨 지우기', icon: 'trash', danger: true, hint: l.u ? `${l.u}장에서도 떨어져요` : '' }]);
            const pickd = await U.menu(items, Math.max(8, rr.right - 260), rr.bottom + 4); if (!pickd) return;
            if (pickd.startsWith('mv:')) { const to = pickd.slice(3); if (to !== g) { setLabel(id, { g: to }); draw(`.lwr[data-l="${id}"] .lwr-d`); U.toast(`#${l.n} → ${groupName(to)}`, 2200); } return; }
            if (pickd === 'fav') { toggleFav(id); draw(); return; }
            if (pickd === 'del') { const ok = await U.dialog({ title: `#${l.n} 지우기`, text: l.u ? `붙어 있던 ${l.u}장에서도 떨어져요. 되돌릴 수 없어요.` : '되돌릴 수 없어요.', ok: '지우기', danger: true }); if (ok) { delLabel(id); draw(); U.toast(`#${l.n}를 지웠어요`, 2400); } }
            return;
          }
          const pm = t.closest('.lwk-m'); if (pm) {
            const k = pm.closest('.lwk').dataset.k, PL = packList(), i = PL.findIndex(p => p.id === k), p = PL[i], rr = pm.getBoundingClientRect(); if (!p) return;
            const n = all().filter(l => groupOf(l) === k).length;
            const pickd = await U.menu([{ header: p.n }, { id: 'up', label: '앞으로', icon: 'up', dim: i === 0 }, { id: 'dn', label: '뒤로', icon: 'down', dim: i === PL.length - 1 }, 'sep', { id: 'del', label: '묶음 지우기', icon: 'trash', danger: true, hint: n ? `라벨 ${n}개는 내 라벨로` : '' }], Math.max(8, rr.right - 240), rr.bottom + 4);
            if (pickd === 'up' && i > 0) { movePack(k, -1); draw(); } else if (pickd === 'dn' && i < PL.length - 1) { movePack(k, 1); draw(); }
            else if (pickd === 'del') { const ok = await U.dialog({ title: `‘${p.n}’ 묶음 지우기`, text: n ? `라벨 ${n}개는 지우지 않고 ‘내 라벨’로 옮겨요.` : '빈 묶음이에요.', ok: '묶음 지우기', danger: true }); if (ok) { delPack(k); draw(); U.toast(`‘${p.n}’ 묶음을 지웠어요`, 2400); } }
            return;
          }
        });
        draw();
        if (o.at === 'rec') setTimeout(() => { const h = $('.lw-rec h5', d); if (h) h.scrollIntoView({ block: 'start' }); }, 0);
      } }).then(() => { flushEdits(D); if (onDone) onDone(); changed(); });
  }
  const manage = onDone => packs(onDone);   // 옛 정리 창 = 묶음 창(v9.4에 합침)

  /* ---------- v9.4 즐겨찾기 창 — 찾아 넣기 · 끌어서 차례 · ↑↓ · 빼기 ---------- */
  function favorites(onDone) {
    const body = `<div class="lf"><label class="lf-q">${ic('plus')}<input type="text" maxlength="24" placeholder="라벨 이름을 쳐서 즐겨찾기에 넣기" aria-label="즐겨찾기에 넣을 라벨"></label><div class="lf-sug" hidden></div><ol class="lf-list"></ol></div>`;
    U.dialog({ title: '즐겨찾기', text: '라벨 고르기 맨 위에 이 차례대로 나와요. 끌거나 ↑↓로 차례를 바꾸고, ★를 눌러 빼요.', body, ok: '닫기', cancel: false, cls: 'lfdlg', focus: coarse() ? false : undefined,
      onMount: d => {
        const list = $('.lf-list', d), qi = $('.lf-q input', d), sug = $('.lf-sug', d);
        const rowHtml = (l, i, n) => `<li class="lfr" data-l="${esc(l.id)}"><span class="lfr-h" title="끌어서 차례 바꾸기">${ic('grip')}</span><span class="lfr-t"><b>#${esc(l.n)}</b>${l.d ? `<em>${esc(l.d)}</em>` : ''}</span><span class="lfr-g">${esc(groupName(groupOf(l)))}</span><button type="button" class="ibtn lfr-up" aria-label="#${esc(l.n)} 앞으로" ${i === 0 ? 'disabled' : ''}>${ic('up')}</button><button type="button" class="ibtn lfr-dn" aria-label="#${esc(l.n)} 뒤로" ${i === n - 1 ? 'disabled' : ''}>${ic('down')}</button><button type="button" class="ibtn lfr-x" aria-label="#${esc(l.n)} 즐겨찾기에서 빼기" title="즐겨찾기에서 빼기">${star(true)}</button></li>`;
        function draw(focusId) {
          const F = favs(); list.innerHTML = F.length ? F.map((l, i) => rowHtml(l, i, F.length)).join('') : '<li class="lf-e">아직 없어요 — 위 칸에 이름을 치거나, 라벨 고르기에서 ☆를 눌러요</li>';
          if (focusId) { const b = $(`.lfr[data-l="${focusId}"] .lfr-h`, d); if (b) b.scrollIntoView({ block: 'nearest' }); }
        }
        function suggest() {
          const q = clean(qi.value); if (!q) { sug.hidden = true; sug.innerHTML = ''; return; }
          const fs = new Set(favs().map(l => l.id)), hit = all().filter(l => !fs.has(l.id) && (l.n.includes(q) || (l.d || '').includes(q))).slice(0, 8);
          sug.innerHTML = hit.map((l, i) => `<button type="button" class="lfs${i === 0 ? ' act' : ''}" data-l="${esc(l.id)}"><b>#${esc(l.n)}</b><em>${esc(l.d || groupName(groupOf(l)))}</em></button>`).join('')
            + (!all().some(l => l.n === q) ? `<button type="button" class="lfs lfs-new${hit.length ? '' : ' act'}" data-new="1">${ic('plus')}<b>‘${esc(q)}’ 새로 만들어 넣기</b></button>` : '');
          sug.hidden = !sug.children.length;
        }
        const addFav = id => { toggleFav(id, true); qi.value = ''; suggest(); draw(id); };
        qi.addEventListener('input', suggest);
        qi.addEventListener('keydown', ev => {
          if (ev.isComposing || ev.keyCode === 229) { if (ev.key === 'Enter') ev.stopPropagation(); return; }   // 한글 조합 중 Enter가 창을 닫지 않게
          if (ev.key === 'Escape' && qi.value) { ev.preventDefault(); ev.stopPropagation(); qi.value = ''; suggest(); return; }   // 적던 것부터 지움(한 겹씩)
          const bs = $$('.lfs', sug), a = bs.findIndex(b => b.classList.contains('act'));
          if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); if (!bs.length) return; const n = (a + (ev.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length; bs.forEach((b, i) => b.classList.toggle('act', i === n)); return; }
          if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); const b = bs[a >= 0 ? a : 0]; if (b) b.click(); }
        });
        sug.addEventListener('click', ev => { const b = ev.target.closest('.lfs'); if (!b) return; if (b.dataset.new) { const l = make(qi.value); if (l) addFav(l.id); } else addFav(b.dataset.l); qi.focus(); });
        const order = () => $$('.lfr', list).map(r => r.dataset.l);
        list.addEventListener('click', ev => {
          const r = ev.target.closest('.lfr'); if (!r) return; const id = r.dataset.l, ids = order(), i = ids.indexOf(id);
          if (ev.target.closest('.lfr-x')) { toggleFav(id, false); draw(); return; }
          const dir = ev.target.closest('.lfr-up') ? -1 : ev.target.closest('.lfr-dn') ? 1 : 0; if (!dir) return;
          const j = i + dir; if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; setFavs(ids); draw(id); const b = $(`.lfr[data-l="${id}"] ${dir < 0 ? '.lfr-up' : '.lfr-dn'}`, d); if (b && !b.disabled) b.focus();
        });
        // 끌어서 차례 — 손잡이를 잡고 위아래로
        list.addEventListener('pointerdown', ev => {
          const h = ev.target.closest('.lfr-h'); if (!h || ev.button !== 0) return; const r = h.closest('.lfr'); ev.preventDefault();
          r.classList.add('drag'); list.classList.add('dragging'); const id0 = ev.pointerId, was = order().join();
          const mv = e => { if (e.pointerId !== id0) return; const rs = $$('.lfr', list).filter(x => x !== r); let before = null; for (const x of rs) { const b = x.getBoundingClientRect(); if (e.clientY < b.top + b.height / 2) { before = x; break; } } if (before) { if (r.nextElementSibling !== before) list.insertBefore(r, before); } else if (list.lastElementChild !== r) list.appendChild(r); };
          const up = e => { if (e.pointerId !== id0) return; removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); r.classList.remove('drag'); list.classList.remove('dragging'); if (order().join() !== was) setFavs(order()); draw(r.dataset.l); };
          addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);   // 줄을 옮기면 손잡이의 포인터 잡기가 풀려서 창 전체에서 들음
        });
        draw();
      } }).then(() => { if (onDone) onDone(); changed(); });
  }
  /* ---------- v9.5 위젯에도 라벨(v9.2 물음 ‘장면 묶음 밖에도’ ★붙임 · 작가 12/19 19:31 ‘다음 작업도 함께’) ----------
     w.lb = 라벨 id 배열(장면 묶음의 장 p.lb와 같은 꼴 · 같은 conf/labels) — 영상 · 링크 · 그림 · 파일 · 문서 · 글(조각글) · 장면 묶음 · 타래.
     판 위젯 왼쪽 아래에 작은 꼬리표(둘까지 + 나머지 수 · 누르면 고르는 창) · 우클릭 › ‘라벨…’ · 찾기에서 #라벨로 모아 보기(find.js). */
  const KINDS = ['video', 'link', 'image', 'file', 'doc', 'text', 'shots', 'tarae'];
  const canW = w => !!w && KINDS.includes(w.kind) && !w.trashed && !(w.kind === 'text' && (w.ms || w.bare));
  const ofW = w => (canW(w) ? (w.lb || []).filter(id => byId(id)) : []);
  function dressW(e, w) {
    if (!e) return; let t = e.querySelector(':scope > .wlb'); const L = ofW(w).map(byId);
    if (!L.length) { if (t) t.remove(); return; }
    const tiny = (w.h || 180) < 76, sig = (tiny ? 't' : '') + L.map(l => l.id + ':' + l.n + ':' + (l.d || '')).join('|');
    if (!t) {
      t = el('<div class="wlb" role="button" tabindex="-1"></div>'); e.appendChild(t);
      t.addEventListener('pointerdown', ev => ev.stopPropagation());   // 끌기 · 고르기로 새지 않게
      t.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); const id = e.dataset.wb; if (P && P.el && P.wid === id) { close(); return; } pickW(id, t); if (P) P.wid = id; });
    }
    if (t.dataset.sig === sig) return; t.dataset.sig = sig; t.classList.toggle('tiny', tiny);
    t.title = L.map(l => `#${l.n}${l.d ? ' — ' + l.d : ''}`).join('\n') + '\n누르면 라벨 고르기';
    t.setAttribute('aria-label', `라벨 ${L.length}개 — ${L.map(l => '#' + l.n).join(' ')} · 누르면 고르기`);
    const show = tiny ? [] : L.slice(0, 2), more = L.length - show.length;
    t.innerHTML = `<i class="wlb-ic">${Icons.svg('tag', 'ic')}</i>` + show.map(l => `<span>#${esc(l.n)}</span>`).join('') + (more > 0 ? `<em>${tiny ? '' : '+'}${more}</em>` : '');
  }
  function setW(id, lid, on) {
    const w = S.items[id]; if (!canW(w)) return; const has = w.lb || [];
    let lb;
    if (on && !has.includes(lid)) lb = has.concat(lid); else if (!on && has.includes(lid)) lb = has.filter(x => x !== lid); else return;
    const nw = Object.assign({}, w); if (lb.length) nw.lb = lb; else delete nw.lb;
    tx(on ? '라벨 붙이기' : '라벨 떼기', put => put('items', id, nw), { quiet: true }); bump(lid, on ? 1 : -1);
  }
  // 고르는 창 — 위젯 꼬리표를 누르면 그 꼬리표 옆 · 메뉴에서면 누른 자리
  function pickW(id, at) {
    if (!canW(S.items[id])) return;
    const elOf = () => document.querySelector(`.wbw[data-wb="${CSS.escape(id)}"] > .wlb`);
    const pt = at && !at.nodeType ? { getBoundingClientRect: () => ({ left: at.x, right: at.x + 1, top: at.y, bottom: at.y + 1, width: 1, height: 1 }), contains: () => false, isConnected: true, focus() {} } : null;
    return pick(pt || at || elOf(), () => ofW(S.items[id]), (lid, on) => setW(id, lid, on), null, () => elOf() || pt);
  }
  const hintW = w => { const L = ofW(w).map(byId); return L.length ? `#${L[0].n}${L.length > 1 ? ` 외 ${L.length - 1}` : ''}` : ''; };
  const namesW = w => { const ids = new Set(ofW(w)); if (w && w.kind === 'shots' && w.lbs) Object.keys(w.lbs).forEach(k => { if (byId(k)) ids.add(k); }); return [...ids].map(byId).map(l => '#' + l.n); };   // 찾기 — 장면 묶음은 장에 붙은 라벨도
  return { all, byId, make, seed, bump, chips, pick, close, manage, packs, favorites, addPack, groupOf, packList, favs, isFav, toggleFav, setFavs, setLabel, clean, SEED, PACKS, canW, ofW, dressW, setW, pickW, hintW, namesW, get open() { return !!P; } };
})();
