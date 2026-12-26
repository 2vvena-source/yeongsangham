/* ============================================================
   trash.js · 휴지통(v4.9 — 작가 12/10 19:46 ‘여는 곳: 가(왼쪽 차례 공용의 휴지통 + 톱니 메뉴) · 상자에서 뺀 영상은 넣지 않음’) — 판에서 지운 위젯이 30일 머무는 곳
     · 자료: 함의 ‘trash’ 칸 — 문서 하나 = 지운 위젯 하나 { w: 위젯 그대로, pages: 타래 안의 장들, at: 지운 때, where: 있던 곳 글, sp: 공간 }.
       items에서는 빠진다(판 · 레이어 창 · 찾기 · ‘이미 있는 영상’이 모르게). 공유 저장소에 있으니 새로고침 · 다른 기기에서도 같은 휴지통. 백업 파일에는 넣지 않는다(DATA_COLLS 밖).
     · 들어오는 길: Canvas.removeWidget(레이어 창 휴지통) · removeWidgets(여러 개 고르기 — v4.8). 지우기 한 번 = 되돌리기 한 번 그대로(되돌리면 휴지통에서도 빠짐).
       상자에서 뺀 줄 · 타래 창에서 지운 장 · 올리는 중인 파일 · 되돌리기로 물린 것은 오지 않는다.
     · 되살리기 = 있던 구역 · 자리로(구역이 없어졌으면 지금 보는 구역 → 그 공간의 첫 구역의 빈 자리) · 맨 위로 · 닫아 둔 것이었으면 켜서 · 타래는 장째. 되돌리기 한 번.
     · 완전히 지우기(× · 모두 비우기 · 30일 지남) = 되돌리기에 올리지 않는다. 그림 · 파일 · 본문은 그때 정리 표(gone)에 올라 하루 뒤 저장소에서 지워진다(scrap.js) — 휴지통에 있는 동안은 그대로.
     · 창 = 작가 앱 대화상자(U.dialog) + 영상함 줄(.tm-r) · 줄 = 그림 · 이름 · 있던 곳 · 지운 날 · 남은 날 · 되살리기 · × / 위 = 고르기(여러 개 한 번에 되살리기) · 모두 비우기
   ============================================================ */
const Trash = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const DAY = 24 * 60 * 60 * 1000, DAYS = 30;
  const T = () => S.trash || {};
  // 새로 지운 것부터. 판에 같은 id의 위젯이 살아 있으면(백업을 가져와 돌아왔거나, 다른 기기의 지우기 · 되살리기가 반만 도착한 잠깐) 그 줄은 보이지 않는다 — 지우지는 않음(30일 뒤 저절로)
  const list = () => Object.values(T()).filter(e => e && e.id && e.w && e.w.kind && !(S.items[e.id] && S.items[e.id].kind) && M.seen(e.w)).sort((a, b) => (b.at || 0) - (a.at || 0) || String(a.id).localeCompare(String(b.id)));
  const count = () => list().length;
  const docsOf = e => [e.w].concat(Array.isArray(e.pages) ? e.pages : []).filter(d => d && d.id);
  const spName = sp => M.SPN[M.spOk(sp)];   // v8.0 이야기존도
  const short = (s, n = 28) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  // 있던 곳 글 — 공간 › 소분류 › 탭( › 구역 — 탭과 이름이 다를 때만). 지울 때 적어 둔다(나중에 그 구역이 없어져도 보이게)
  function whereOf(w) {
    const z = S.zones[w.zone], t = z && S.tabs[z.tab], p = t && S.pages[t.page]; if (!p) return '';
    const a = [spName(M.pageSpace(p)), p.name, t.name]; if (z.name !== t.name) a.push(z.name); return a.join(' › ');
  }
  const titleOf = w => { let t = ''; try { t = Canvas.title(w); } catch (e) { t = ''; } return String(t || w.name || w.title || '이름 없음'); };
  const nameOf = e => { const t = titleOf(e.w); if (e.w.kind !== 'tarae') return t; const c = typeof Tarae !== 'undefined' ? Tarae.countText(Array.isArray(e.pages) ? e.pages : []) : ''; return `${t} — 타래(${c ? `안의 ${c}` : '빈 타래'})`; };

  /* ---------- 넣기(tx 안에서) · 지키기(정리 표) ---------- */
  // 위젯(과 타래의 장)을 items에서 빼고 휴지통에. 휴지통 줄을 먼저 쓴다 — 그래야 뒤따르는 지우기에서 scrap.js가 그림 · 파일 · 본문을 정리 표에 올리지 않는다(keeps)
  function send(put, del, w, pages) {
    if (!w || !w.id) return; const pgs = Array.isArray(pages) ? pages : [];
    if (!(w.kind === 'file' && w.state === 'up')) put('trash', w.id, { w: jcopy(w), pages: pgs.map(jcopy), at: Date.now(), where: whereOf(w), sp: M.itemSpace(w) });   // 올리는 중인 파일은 그냥 지움(올리기를 멈춤)
    pgs.forEach(p => del('items', p.id)); del('items', w.id);
  }
  const keeps = (id, prev) => { const e = T()[id] || (prev && prev.tarae ? T()[prev.tarae] : null); return !!e && docsOf(e).some(d => d.id === id); };
  const refs = () => { const out = []; if (typeof Scrap === 'undefined' || !Scrap.refsOf) return out; Object.values(T()).forEach(e => { if (e && e.w) docsOf(e).forEach(d => out.push(...Scrap.refsOf(d))); }); return out; };   // v5.1 위젯 하나에 거리 둘(그림 · 파일 + 메모 본문)

  /* ---------- 되살리기 ---------- */
  function targetOf(e) {   // 되살릴 구역 — 있던 구역 → 지금 보는 구역(같은 공간일 때) → 그 공간의 첫 구역
    const z0 = S.zones[e.w.zone]; if (z0 && S.tabs[z0.tab]) return { zone: z0.id, same: true };
    const sp = M.spOk(e.sp);
    const cz = sp === M.space() ? Canvas.curZone() : null; if (cz) return { zone: cz.id, same: false };
    for (const p of M.pagesAll().filter(q => M.pageSpace(q) === sp)) for (const t of M.tabsOf(p.id)) { const z = M.zonesOf(t.id)[0]; if (z) return { zone: z.id, same: false }; }
    return null;
  }
  function restore(ids) {
    const es = [...new Set(ids)].map(id => T()[id]).filter(e => e && e.w && e.w.kind); if (!es.length) return null;
    es.sort((a, b) => (a.at || 0) - (b.at || 0));   // 먼저 지운 것부터 놓아 나중 것이 위로
    const done = [], moved = [], lost = [], extra = {}, top = {};
    tx(null, (put, del) => {
      es.forEach(e => {
        if (S.items[e.id] && S.items[e.id].kind) { del('trash', e.id); return; }   // 판에 이미 살아 있음(위 list 참고) — 덮어쓰지 않고 줄만 치움
        const tg = targetOf(e); if (!tg) { lost.push(e); return; }
        const w = jcopy(e.w); delete w.trashed; w.hidden = false;
        if (!tg.same) {   // 있던 구역이 없음 — 그 구역의 빈 자리에(그룹 밖)
          delete w.group; const ww = w.w || 300, hh = w.h || 180, sp = Canvas.freeSpot(tg.zone, ww, hh, extra[tg.zone] || []);
          w.zone = tg.zone; w.x = sp.x; w.y = sp.y; (extra[tg.zone] = extra[tg.zone] || []).push({ x: sp.x, y: sp.y, w: ww, h: hh }); moved.push(e);
        }
        const g = M.liveGroup(w); if (w.group && !g) delete w.group;   // 그룹이 없어졌으면 구역 판의 것으로
        const k = g ? 'g:' + g.id : 'z:' + w.zone; top[k] = (top[k] === undefined ? (g ? M.topZin(g.id) : M.topZ(w.zone)) : top[k]) + 1; w.z = top[k];
        if (g && g.hidden) put('groups', g.id, Object.assign({}, S.groups[g.id], { hidden: false, z: M.topZ(g.zone) + 1 }));   // 닫아 둔 그룹 안이었으면 그룹째 다시 보임(레이어 창 눈과 같게)
        put('items', w.id, w); (Array.isArray(e.pages) ? e.pages : []).forEach(p => { if (p && p.id) put('items', p.id, jcopy(p)); });
        del('trash', e.id); done.push(e);
      });
    }, { quiet: true });
    return { done, moved, lost };
  }
  function go(id) {   // 되살린 그 자리로 — 창을 닫고 공간 → 소분류 · 탭 → 위젯 반짝
    close(); const w = S.items[id]; if (!w) return;
    const sp = M.itemSpace(w); if (sp !== M.space() && typeof App !== 'undefined') App.setSpace(sp);
    Canvas.goTo(id);
  }
  function doRestore(ids) {
    const r = restore(ids); if (!r) return;
    const n = r.done.length;
    if (!n) { if (r.lost.length) U.toast('되살릴 구역이 없어요 — 소분류를 먼저 만들어 주세요', 3600); paint(); return; }
    const one = n === 1 ? r.done[0] : null, t1 = one ? short(titleOf(one.w)) : '', mv = r.moved.length;
    const zn = one && mv ? ((S.zones[(S.items[one.w.id] || {}).zone] || {}).name || '') : '';
    const msg = one ? `‘${t1}’${eulOf(t1)} 되살렸어요${mv ? ` — 있던 구역이 없어 ‘${zn}’에 놓았어요` : ''}` : `${n}개를 되살렸어요${mv ? ` — ${mv}개는 있던 구역이 없어 다른 구역에` : ''}`;
    const acts = []; if (one) acts.push({ label: '가서 보기', fn: () => go(one.w.id) }); acts.push({ label: '되돌리기', fn: undo });
    U.toast(msg + (r.lost.length ? ` · ${r.lost.length}개는 되살릴 구역이 없어 남았어요` : ''), 6000, acts);
    paint();
  }

  /* ---------- 완전히 지우기 · 30일 지난 것 ---------- */
  function purge(ids) {
    let n = 0;
    [...new Set(ids)].forEach(id => { const e = T()[id]; if (!e) return; Store.write('trash', id, null); n++; if (e.w && typeof Scrap !== 'undefined' && Scrap.release) docsOf(e).forEach(d => Scrap.release(d)); });
    if (n) scheduleRender(); return n;
  }
  function expire() { if (!Store.canWrite) return 0; const now = Date.now(); return purge(Object.values(T()).filter(e => e && e.id && e.at && now - e.at >= DAYS * DAY).map(e => e.id)); }
  let expT = 0;
  function start() { expire(); if (!expT) expT = setInterval(expire, 60 * 60 * 1000); }   // 저장소가 이어진 뒤 · 한 시간마다

  /* ---------- 창 ---------- */
  let cur = null;   // 열린 창 { d, done, pick: Set | null }
  const ago = at => { const n = Math.floor((Date.now() - (at || Date.now())) / DAY); return n <= 0 ? '오늘 지움' : `${n}일 전 지움`; };
  const leftOf = e => Math.max(1, Math.ceil(((e.at || Date.now()) + DAYS * DAY - Date.now()) / DAY));
  function thumb(e) {
    const w = e.w, k = w.kind; let src = null, icon = ic('type'), more = '';
    if (k === 'video') { src = M.thumbSrc(w); icon = Icons.svg('drawer', 'ic'); }
    else if (k === 'image') { src = typeof Scrap !== 'undefined' && w.blob ? Scrap.cached(w.blob) : null; icon = ic('image'); if (!src && w.blob) more = ` data-blob="${esc(w.blob)}"`; }
    else if (k === 'link') { src = w.image && typeof Scrap !== 'undefined' && Scrap.okUrl(w.image) ? w.image : null; icon = ic('bookmark'); }   // 스크랩존 그림(작가 icons.js에 link라는 이름은 없음 — 빈칸으로 나옴)
    else if (k === 'file') { src = /^image\//.test(w.type || '') && w.url ? w.url : null; icon = ic('upload'); }
    else if (k === 'doc') icon = Icons.svg('doc', 'ic');
    else if (k === 'tarae') icon = Icons.svg('tarae', 'ic');
    else if (k === 'mood') icon = ic('palette');   // v8.2
    else if (k === 'snip') icon = ic('board');
    else if (k === 'kw') icon = ic('tag');   // v8.3
    else if (k === 'chk') icon = ic('checks');
    else if (k === 'quest') icon = ic('quest');
    else if (k === 'shots') { const c = Array.isArray(w.cv) && w.cv[0]; src = c ? Store.fileUrl(`shots/${c.o || w.id}/${c.id}.t.jpg`, c.tk) : null; icon = ic('shots'); }   // v9.0 장면 묶음 — 첫 장
    else if (k === 'book') icon = ic('bookw');   // v9.9 책
    else if (w.ms) icon = Icons.svg('book', 'ic');
    else if (w.bare) icon = ic('ttext');
    return `<span class="tm-th"${more}>${src ? `<img src="${esc(src)}" alt="" draggable="false">` : icon}</span>`;
  }
  function row(e, on) {
    const nm = nameOf(e), left = leftOf(e);
    return `<div class="tm-r${on ? ' on' : ''}" role="listitem" data-id="${esc(e.id)}" title="${esc(nm)}"><span class="tm-ck" aria-hidden="true">${ic('check')}</span>${thumb(e)}<span class="tm-tx"><b>${esc(nm)}</b><small>${esc([e.where || spName(e.sp), ago(e.at)].join(' · '))}<i> · ${left}일 남음</i></small></span><span class="tm-left">${left}일 남음</span><button type="button" class="ibtn tm-re" data-a="re1" title="있던 자리로 되살리기">${ic('restore')}<span>되살리기</span></button><button type="button" class="ibtn tm-x" data-a="x1" aria-label="완전히 지우기" title="완전히 지우기 — 되돌릴 수 없어요">${ic('x')}</button></div>`;
  }
  function paint() {
    if (!cur) return; const d = cur.d, L = list(), pk = cur.pick;
    if (pk) [...pk].forEach(id => { if (!T()[id]) pk.delete(id); });
    const sig = JSON.stringify([L.map(e => [e.id, e.at, nameOf(e), e.where, leftOf(e), ago(e.at)]), pk ? [...pk].sort() : null]); if (d._sig === sig) return; d._sig = sig;
    const all = !!pk && L.length > 0 && pk.size >= L.length;
    $('.tm-top', d).innerHTML = pk
      ? `<b>${pk.size ? `${pk.size}개 고름` : '눌러서 고르세요'}</b><span class="sp"></span><button type="button" class="ibtn" data-a="all">${all ? '전부 풀기' : '전부'}</button><button type="button" class="ibtn" data-a="re"${pk.size ? '' : ' disabled'}>${ic('restore')}<span>${pk.size ? `${pk.size}개 되살리기` : '되살리기'}</span></button><button type="button" class="ibtn" data-a="end" title="고르기 완료 (Esc)">${ic('check')}<span>완료</span></button>`
      : `<b>${L.length ? `지운 것 ${L.length}개` : ''}</b><span class="sp"></span>${L.length ? `<button type="button" class="ibtn" data-a="pick" title="여러 개를 골라 한 번에 되살리기">${ic('picks')}<span>고르기</span></button><button type="button" class="ibtn dangerb" data-a="empty">${ic('trash')}<span>모두 비우기</span></button>` : ''}`;
    const box = $('.tm-list', d), st = box.scrollTop;
    box.innerHTML = L.length ? L.map(e => row(e, !!pk && pk.has(e.id))).join('') : `<div class="tm-empty">${ic('trash')}<p>휴지통이 비어 있어요.<br>판에서 지운 위젯이 여기에 ${DAYS}일 머물러요.</p></div>`;
    box.scrollTop = st; d.classList.toggle('picking', !!pk);
    $$('.tm-th img', box).forEach(im => im.addEventListener('error', () => im.remove(), { once: true }));
    if (typeof Scrap !== 'undefined') $$('.tm-th[data-blob]', box).forEach(th => Scrap.blob(th.dataset.blob).then(x => { if (x && th.isConnected) th.innerHTML = `<img src="${x}" alt="" draggable="false">`; }).catch(() => {}));
    if (U.fades) U.fades();
  }
  function wire(d) {
    d.addEventListener('click', async ev => {
      if (!cur) return;
      const b = ev.target.closest('button[data-a]'), r = ev.target.closest('.tm-r'), id = r && r.dataset.id;
      if (!b) { if (r && cur.pick) { if (cur.pick.has(id)) cur.pick.delete(id); else cur.pick.add(id); paint(); } return; }
      if (b.disabled) return; const a = b.dataset.a;
      if (a === 'pick') { cur.pick = new Set(); paint(); }
      else if (a === 'end') { cur.pick = null; paint(); }
      else if (a === 'all') { const L = list(); cur.pick = cur.pick && cur.pick.size >= L.length ? new Set() : new Set(L.map(e => e.id)); paint(); }
      else if (a === 're') { const ids = [...(cur.pick || [])]; cur.pick = null; doRestore(ids); paint(); }
      else if (a === 're1' && id) doRestore([id]);
      else if (a === 'x1' && id) {
        const e = T()[id]; if (!e) return; const nm = short(titleOf(e.w), 36);
        if (!await U.confirm('완전히 지우기', `‘${nm}’${eulOf(nm)} 완전히 지워요. 되돌릴 수 없어요.`, '지우기', true)) return;
        if (purge([id])) U.toast(`‘${short(nm)}’${eulOf(nm)} 완전히 지웠어요`, 3000); paint();
      }
      else if (a === 'empty') {
        const n = count(); if (!n) return;
        if (!await U.confirm('휴지통 비우기', `${n}개를 완전히 지워요. 되돌릴 수 없어요.`, '비우기', true)) return;
        const k = purge(list().map(e => e.id)); if (k) U.toast(`휴지통을 비웠어요 — ${k}개`, 3000); paint();
      }
    });
  }
  // 고르는 중의 Esc는 고르기만 끝낸다(창은 그대로) — 창의 Esc 듣기보다 먼저(잡는 단계)
  document.addEventListener('keydown', ev => {
    if (!cur || !cur.pick || ev.key !== 'Escape') return;
    const bds = $$('.backdrop').filter(x => !x.hidden); if (bds[bds.length - 1] !== cur.d.parentElement || document.querySelector('.pick, body > .menu')) return;
    ev.preventDefault(); ev.stopPropagation(); cur.pick = null; paint();
  }, true);
  function open() {
    if (cur) return;
    if (typeof U.closeMenu === 'function') U.closeMenu();
    if (typeof Pick !== 'undefined' && Pick.on) Pick.stop(); if (typeof Box !== 'undefined' && Box.picking) Box.pickEnd();   // 판 · 상자의 여러 개 고르기는 끝내고(아래 막대가 창 위에 뜨지 않게)
    expire();
    const body = `<div class="tm-top"></div><div class="dlist tm-list" role="list" aria-label="지운 것"></div>`;
    U.dialog({ title: '휴지통', text: `지운 것은 ${DAYS}일 동안 여기 있어요. 그 뒤에는 저절로 비워져요.`, cls: 'tm', see: true, body, ok: '닫기', cancel: false, focus: false,
      onMount: (d, done) => { cur = { d, done, pick: null }; d.parentElement.classList.add('tm-bd'); wire(d); paint(); } }).then(() => { cur = null; });
  }
  function close() { if (cur && cur.done) cur.done(null); cur = null; }
  const render = () => { if (cur) paint(); };
  return { DAYS, list, count, send, keeps, refs, restore, purge, expire, start, open, close, render, whereOf, nameOf, get isOpen() { return !!cur; } };
})();
