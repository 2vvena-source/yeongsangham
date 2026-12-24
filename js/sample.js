/* ============================================================
   sample.js · 창 크기 견본(v9.8.1 — 작가 12/23 20:12 ‘글 · 조각글 · 영감 카드 · 메모 고치기 · 퀘스트 · 타래 · 키워드 · 무드보드 칸 · 라벨 묶음 창 — 이거 다 한 번에 확인하게 견본 같은 걸(문서도)’)
     크기를 바꿀 수 있는 창 아홉 가지를 한 줄에서 차례로 열어 보는 띠. 여는 곳: 위 띠 [안내] › ‘창 크기’ 줄의 [견본으로 한 번에 확인] · 또는 주소 끝에 ?sample=win
     Sample.open() — 지금 보고 있는 존에 ‘견본 › 창 크기 견본’ 소분류(표시 sample: 'win')가 없으면 만들고(문서 · 조각글 · 영감 카드 · 퀘스트 · 타래 · 키워드 보관함 · 무드보드 — 위젯마다 sk) 그리로 가서 띠를 띄움.
       띠 = 주소 줄 바로 아래의 한 줄(판이 그만큼 내려앉음 — 창의 가장자리를 가리지 않게) · 그 소분류에 있는 동안만 보임(Sample.sync — App.render 끝에서 부름).
       띠의 단추 = 그 창을 바로 엶(진짜 창 · 진짜 크기 기억 — winsize.js) · 열어 본 것은 ✓ · 폭 760 아래(폰)는 창 크기를 못 바꾸니 띠도 없음.
       ‘메모 고치기’만은 상자의 줄 없이 같은 창을 그대로 띄움(같은 이름표 .vb-memod — 크기 기억도 같은 자리 · 고친 글은 저장하지 않음).
     [견본 치우기] = 그 소분류와 위젯 · 문서 본문을 한 번에 지우고 견본을 열기 전에 보던 소분류로 돌아감(알림의 되돌리기 한 번 — 문서 본문은 되돌릴 틈이 지난 뒤에 지움).
   ============================================================ */
const Sample = (() => {
  const { $, $$, el, esc } = U;
  const ic = k => Icons.ui(k, 'ic');
  const MARK = 'win';
  let bar = null, shut = null, from = null; const seen = new Set();   // shut = 띠를 닫아 둔 소분류(그 소분류를 떠났다 오면 다시 뜸)
  const pageOf = () => Object.values(S.pages).find(p => p && p.sample === MARK) || null;
  const zoneOf = p => { const t = p && M.tabsOf(p.id)[0]; return (t && M.zonesOf(t.id)[0]) || null; };
  const itemsOf = z => (z ? Object.values(S.items).filter(w => w && w.zone === z.id && !w.trashed) : []);
  const byK = k => itemsOf(zoneOf(pageOf())).find(w => w.sk === k) || null;
  function widgets(zid, now) {
    const P = t => ({ id: uid('b'), type: 'p', runs: [{ t }] });
    const blocks = [{ id: uid('b'), type: 'h2', runs: [{ t: '견본 문서' }] }, P('이 창의 가장자리나 모서리를 끌어 보세요. 폭과 길이가 바뀌고, 닫았다 열어도 그대로예요.'), P('가장자리를 두 번 누르면 처음 크기로 돌아가요. 다 보셨으면 위쪽 띠의 [견본 치우기]로 한 번에 지워요.')];
    const txt = blocks.map(b => b.runs[0].t).join('\n');
    const mk = (k, x, y, w, h, o, z) => [uid('w'), Object.assign({ zone: zid, x, y, w, h, z, hidden: false, sk: k, createdAt: now, by: Store.uid || null }, o)];
    const L = [
      mk('doc', 24, 24, 290, 220, { kind: 'doc', name: '견본 문서', prev: txt.slice(0, 200), chars: txt.replace(/\s/g, '').length, at: now }, 1),
      mk('text', 330, 24, 290, 220, { kind: 'text', name: '견본 조각글', body: '글 · 조각글 창도 문서와 같은 창이에요.\n가장자리를 끌어 보세요.' }, 2),
      mk('seed', 636, 24, 290, 220, { kind: 'text', seed: 1, name: '견본 영감 카드', body: '영감 카드 창 — 가장자리를 끌어 보세요.' }, 3),
      mk('quest', 24, 268, 290, 280, { kind: 'quest', name: '견본 퀘스트', pages: [{ id: 'p1', name: '', groups: [], qs: [{ id: 'q0', t: '창 크기 확인하기', lv: 1, b: '이 줄을 누르면 퀘스트 창이 열려요' }] }] }, 4),
      mk('tarae', 330, 268, 290, 256, { kind: 'tarae', name: '견본 타래' }, 5),
      mk('kw', 636, 268, 290, 240, { kind: 'kw', name: '견본 키워드', pages: [{ id: 'p1', name: '', lay: 'free', tags: [{ id: 'k1', t: '첫 눈' }, { id: 'k2', t: '장갑' }] }] }, 6),
      mk('mood', 942, 24, 290, 330, { kind: 'mood', name: '견본 무드보드', cols: 4, pages: [{ id: 'p1', name: '', tiles: [{ id: 't1', k: 'col', c: '#1F2A44', cap: '밤하늘', x: 0, y: 0, w: 2, h: 2 }, { id: 't2', k: 'col', c: '#C9D3DF', cap: '첫 눈', x: 2, y: 0, w: 2, h: 1 }] }] }, 7)
    ];
    return { L, blocks, chars: txt.replace(/\s/g, '').length };
  }
  function make() {
    if (typeof Lock !== 'undefined' && Lock.frozen()) { Lock.ask(); return; }   // v9.10
    const had = pageOf(), hz = zoneOf(had); if (had && hz && ['doc', 'text', 'seed', 'quest', 'tarae', 'kw', 'mood'].every(k => itemsOf(hz).some(w => w.sk === k))) return had;
    if (had) wipe(true);   // 일부가 지워졌으면 새로 한 벌
    const SP = M.space(), now = Date.now(), pid = uid('p'), tid = uid('t'), zid = uid('z'), W = widgets(zid, now), cat = M.catsIn(SP).find(c => c.name === '견본') || null;   // 지금 보고 있는 존에 — 치우면 보던 소분류로 돌아가게
    tx('창 크기 견본을 놓았어요', put => {
      let cid = cat && cat.id; if (!cid) { cid = uid('c'); put('cats', cid, { name: '견본', space: SP, order: M.nextOrder(M.catsIn(SP)), createdAt: now }); }
      put('pages', pid, { cat: cid, space: SP, name: '창 크기 견본', icon: 'guide', order: M.nextOrder(M.pagesOf(cid)), sample: MARK, createdAt: now });
      put('tabs', tid, { page: pid, name: '기본', order: 1024, createdAt: now }); put('zones', zid, { tab: tid, name: '기본', order: 1024, createdAt: now });
      W.L.forEach(([id, d]) => put('items', id, d));
    }, { quiet: true });
    const did = W.L[0][0], bv = { blocks: W.blocks, chars: W.chars, at: now };
    if (typeof Docs !== 'undefined') { Docs.seed(did, bv); Store.putBody(did, bv).catch(() => { /* 화면에는 남아 있음 */ }); }
    return S.pages[pid];
  }
  function wipe(quiet) {
    const p = pageOf(); if (!p) return false;
    const tabs = M.tabsOf(p.id), zs = tabs.flatMap(t => M.zonesOf(t.id)), zid = new Set(zs.map(z => z.id));
    const own = Object.values(S.items).filter(w => w && zid.has(w.zone)), ownId = new Set(own.map(w => w.id));
    const kids = Object.values(S.items).filter(w => w && w.tarae && ownId.has(w.tarae));   // 견본 타래에 넣은 장
    const cat = S.cats[p.cat], lone = !!cat && cat.name === '견본' && M.pagesOf(cat.id).length === 1;
    if (typeof Docs !== 'undefined' && Docs.win && Docs.win() && ownId.has(Docs.win().id)) { try { Docs.close(); } catch (e) { /* */ } }
    const here = UI.page === p.id, sp = M.pageSpace(p), dest = from && from !== p.id && S.pages[from] ? from : (M.pagesIn(sp).find(x => x.id !== p.id) || {}).id || null;
    tx(quiet ? null : '창 크기 견본을 치웠어요', (put, del) => { own.concat(kids).forEach(w => del('items', w.id)); zs.forEach(z => del('zones', z.id)); tabs.forEach(t => del('tabs', t.id)); del('pages', p.id); if (lone) del('cats', cat.id); }, { quiet: !!quiet });
    own.forEach(w => { if (w.kind === 'doc' && Store.delBody) setTimeout(() => { if (!S.items[w.id]) Store.delBody(w.id).catch(() => { /* */ }); }, quiet ? 0 : 9000); });   // 되돌리기 틈이 지난 뒤에
    if (here && !quiet) { if (dest) App.goPage(dest); else { UI.page = null; UI.tab = null; if (typeof saveUI === 'function') saveUI(); } }
    return true;
  }
  const LIST = [
    ['doc', '문서', () => Docs.open(byK('doc').id)],
    ['text', '글 · 조각글', () => Docs.open(byK('text').id)],
    ['seed', '영감 카드', () => Docs.open(byK('seed').id)],
    ['memo', '메모 고치기', () => U.dialog({ title: '메모 고치기', cls: 'vb-memod', fields: [{ id: 'v', type: 'textarea', rows: 8, value: '상자의 메모 줄 › ‘글 고치기’에서 뜨는 창이에요.\n가장자리나 모서리를 끌면 글 칸이 창을 따라 커져요.\n(견본이라 여기서 고친 글은 저장되지 않아요)' }], ok: '닫기', cancel: false })],
    ['quest', '퀘스트', () => Quest.editQuest(byK('quest').id, 'q0')],
    ['tarae', '타래', () => Tarae.open(byK('tarae').id)],
    ['kw', '키워드', () => Kw.editTag(byK('kw').id, 'k1')],
    ['mood', '무드보드 칸', () => Mood.editTile(byK('mood').id, 't1')],
    ['labels', '라벨 묶음', () => Labels.packs()]
  ];
  function paint() { if (!bar) return; $$('.vb-smp-c', bar).forEach(b => { const o = seen.has(b.dataset.k); b.classList.toggle('ok', o); b.setAttribute('aria-pressed', o ? 'true' : 'false'); }); const n = seen.size; $('.vb-smp-n', bar).textContent = n ? `${n} / ${LIST.length} 열어 봄` : `창 ${LIST.length}가지`; }
  function close() { if (bar) { bar.remove(); bar = null; } }
  function show() {
    close(); const lb = $('#libbar'); if (!lb) return;
    bar = el(`<div class="vb-smp" role="region" aria-label="창 크기 견본">
      <div class="vb-smp-h"><b>창 크기 견본</b><span>눌러서 열고 가장자리를 끌어 보세요</span></div>
      <div class="vb-smp-l" role="group" aria-label="열어 볼 창">${LIST.map(([k, n]) => `<button type="button" class="vb-smp-c" data-k="${k}" title="${esc(n)} 창 열기"><i class="vb-smp-d">${ic('check')}</i><span>${esc(n)}</span></button>`).join('')}</div>
      <i class="vb-smp-n"></i>
      <button type="button" class="vb-smp-rm" title="견본 소분류와 위젯을 한 번에 지워요 — 알림의 되돌리기로 살릴 수 있어요">${ic('trash')}<span>견본 치우기</span></button><button type="button" class="vb-smp-x" aria-label="띠 닫기" title="띠만 닫기 — 견본 소분류는 남고, 여기에 다시 오면 띠도 다시 떠요">${ic('x')}</button>
    </div>`);
    bar.addEventListener('click', ev => {
      const t = ev.target;
      if (t.closest('.vb-smp-x')) { const p = pageOf(); shut = p ? p.id : null; close(); return; }
      if (t.closest('.vb-smp-rm')) { close(); seen.clear(); wipe(false); if (typeof App !== 'undefined') App.render(); return; }
      const c = t.closest('.vb-smp-c'); if (!c) return; const row = LIST.find(r => r[0] === c.dataset.k); if (!row) return;
      if (!['memo', 'labels'].includes(row[0]) && !byK(row[0])) { const p = make(); if (p) App.goPage(p.id); U.toast('견본이 지워져 있어 다시 놓았어요 — 한 번 더 눌러 주세요', 3200); return; }
      seen.add(row[0]); paint(); try { const r = row[2](); if (r && r.catch) r.catch(() => { /* */ }); } catch (e) { U.toast('이 창을 열지 못했어요 — 견본을 치웠다가 다시 놓아 보세요', 3600); }
    });
    lb.after(bar); paint();
  }
  const narrow = () => (typeof WinSize !== 'undefined' && WinSize.narrow ? WinSize.narrow() : window.innerWidth <= 760);
  // 판을 다시 그릴 때마다 — 견본 소분류에 있는 동안만 띠(닫아 두었으면 떠났다 올 때까지 안 뜸)
  function sync() {
    const p = pageOf(), here = !!p && UI.page === p.id && !UI.guide && !UI.tl && !narrow();
    if (!here) { if (bar) close(); if (!p || UI.page !== p.id) shut = null; return; }
    if (!bar && shut !== p.id) show();
  }
  function open() {
    if (narrow()) { U.toast('창 크기는 PC 화면에서 바꿀 수 있어요 — 폰에서는 창이 화면을 꽉 채워요', 3600); return; }
    if (!Store.canWrite) { U.toast('아직 함을 읽는 중이에요 — 잠시 뒤에 다시 눌러 주세요', 3200); return; }
    const had = pageOf(); if (UI.page && !(had && had.id === UI.page)) from = UI.page;   // 치운 뒤 돌아갈 곳
    shut = null; const p = make(); if (!p) return; App.goPage(p.id); sync();
  }
  // 주소 끝의 ?sample=win — 함을 다 읽은 뒤 한 번(주소에서는 지움)
  function fromUrl() {
    let q; try { q = new URLSearchParams(location.search); } catch (e) { return; } if (q.get('sample') !== MARK) return;
    q.delete('sample'); const rest = q.toString(); try { history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash); } catch (e) { /* */ }
    setTimeout(open, 400);
  }
  return { open, close, sync, make, wipe, fromUrl, pageOf, get bar() { return bar; } };
})();
