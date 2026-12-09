/* ============================================================
   box.js · 상자 — 붙여넣은 유튜브 링크가 쌓이는 오른쪽 가장자리 서랍(폰 · 나중에 놓을 것). 줄을 끌어 구역에 놓으면 영상 위젯.
     v2.3: 어디서나 Ctrl+V(글 칸이 아니면)는 캔버스에 바로(Canvas.pasteAt) — 구역이 없을 때만 상자. 상자 칸에 붙여넣은 것은 상자.
   ============================================================ */
const Box = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const host = () => $('#vbx');
  const fmtAt = ts => { const d = new Date(ts || 0), n = new Date(); const same = d.getFullYear() === n.getFullYear(); return `${same ? '' : d.getFullYear() + '/'}${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  let built = false, ta = null;

  function build() {
    const h = host(); if (!h || built) return; built = true;
    h.innerHTML = `<div class="vbx-h"><span class="vbx-ic">${Icons.svg('drawer', 'ic')}</span><b>상자</b><span class="vbx-n"></span><span class="sp"></span><button type="button" class="wbl-b" data-menu title="상자 메뉴">${ic('dots')}</button><button type="button" class="wbl-b" data-close title="닫기">${ic('x')}</button></div>
      <div class="vbx-paste"><textarea placeholder="유튜브 링크를 붙여넣으세요 — 여러 개도 한 번에" aria-label="링크 붙여넣기" rows="2"></textarea><div class="vbx-hint">${ic('clip')}<span class="vbx-hint-pc">PC에서 Ctrl+V는 캔버스에 바로 — 여기는 나중에 놓을 것을 모아 두는 곳</span><span class="vbx-hint-m">칸을 누르고 ‘붙여넣기’ — 메모에 모아 둔 링크도 한 번에</span></div></div>
      <div class="vbx-list" role="list"></div>
      <div class="vbx-ft"><button type="button" class="ibtn" data-all>${ic('move')}<span>전부 여기에</span></button></div>`;
    ta = $('textarea', h);
    $('[data-close]', h).addEventListener('click', () => open(false));
    $('[data-menu]', h).addEventListener('click', ev => { const r = ev.currentTarget.getBoundingClientRect(); menu(r.left, r.bottom + 4); });
    $('[data-all]', h).addEventListener('click', () => putAll());
    ta.addEventListener('paste', ev => { const t = (ev.clipboardData || window.clipboardData).getData('text'); if (YT.read(t).length) { ev.preventDefault(); ingest(t, 'paste'); ta.value = ''; } });
    let it = 0; ta.addEventListener('input', () => { clearTimeout(it); it = setTimeout(() => { const t = ta.value; if (YT.read(t).length) { ingest(t, 'type'); ta.value = ''; } }, 400); });
    ta.addEventListener('focus', () => { if (matchMedia('(pointer:coarse)').matches && !ta.value) setTimeout(() => { try { ta.setSelectionRange(0, 0); } catch (e) { /* */ } }, 0); });
    ta.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); const t = ta.value; if (YT.read(t).length) { ingest(t, 'type'); ta.value = ''; } else if (t.trim()) U.toast('유튜브 링크가 아니에요 — youtube.com · youtu.be 주소를 넣어 주세요'); } ev.stopPropagation(); });
    // 어디서나 붙여넣기(글 칸이 아니면) → v2.3 캔버스에 바로(마우스 아래 구역, 없으면 지금 구역 — 작가 건의 ‘상자는 모바일용’). 구역이 없을 때(안내 · 빈 소분류)만 상자.
    document.addEventListener('paste', ev => {
      const t = ev.target; if (t === ta) return;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (t && t.closest && (t.closest('.vb-doc') || (t.closest('.edoc') && t.isContentEditable))) return;   // v2.8 문서 창 · 편집기의 붙여넣기는 편집기 것(v3.2 — 판의 글 위젯을 읽기만으로 보일 때 커서가 남아 있어도 판 붙여넣기는 됨)
      if (document.querySelector('.backdrop')) return;
      const dt = ev.clipboardData || window.clipboardData;
      if (typeof Clip !== 'undefined' && Clip.onPaste(dt)) { ev.preventDefault(); return; }   // v3.2 잘라 둔 것 · 복사해 둔 것(받은 글이 같거나 비었을 때)
      if (M.space() === 'scrap' && typeof Canvas !== 'undefined' && Canvas.pasteClip && Canvas.pasteClip(dt)) { ev.preventDefault(); return; }   // v2.6 스크랩존: 주소 · 그림 · 글 · 유튜브 → 판에 바로
      const text = dt.getData('text');
      const pl0 = YT.parsePayload(text); if (pl0 && pl0.page && !pl0.items.length) { ev.preventDefault(); U.toast('사이트 꾸러미예요 — 위 띠의 ‘스크랩존’에서 붙여넣어 주세요', 3800); return; }
      if (!YT.read(text).length) return;
      ev.preventDefault();
      if (typeof Canvas !== 'undefined' && Canvas.pasteAt && Canvas.pasteAt(text)) return;
      ingest(text, 'paste');
    });
  }
  function open(on) {
    const h = host(); build(); if (on == null) on = !UI.box; UI.box = !!on; saveUI();
    $('#cstage').classList.toggle('vbx-on', UI.box); const b = $('#boxbtn'); if (b) b.setAttribute('aria-pressed', UI.box ? 'true' : 'false');
    if (UI.box) { render(); if (ta && !matchMedia('(pointer:coarse)').matches) setTimeout(() => ta.focus(), 320); }
  }
  function render() {
    const h = host(); if (!h) return; build();
    const rows = M.boxRows(); const n = rows.length;
    $('.vbx-n', h).textContent = n ? `${n}개` : '비었음';
    const badge = $('#boxn'); if (badge) { badge.textContent = String(n); badge.hidden = !n; }
    const list = $('.vbx-list', h);
    const keep = new Map(); $$('.vbx-r', list).forEach(r => keep.set(r.dataset.id, r));
    let after = null;
    rows.forEach(r => {
      let e = keep.get(r.id); keep.delete(r.id);
      if (!e) { e = rowEl(r); }
      if (after ? e.previousElementSibling !== after : list.firstElementChild !== e) { if (after) after.after(e); else list.prepend(e); }
      after = e; paintRow(e, r);
    });
    keep.forEach(e => e.remove());
    let empty = $('.vbx-empty', list);
    if (!n) { if (!empty) list.appendChild(el(`<div class="vbx-empty">비어 있어요.<br>유튜브에서 링크를 복사해 붙여넣으면<br>여기 쌓여요.</div>`)); } else if (empty) empty.remove();
    const z = Canvas.curZone(); const all = $('[data-all]', h); all.disabled = !n || !z; $('span', all).textContent = z ? `전부 ‘${z.name}’에` : '전부 여기에';
  }
  function rowEl(r) {
    const e = el(`<div class="vbx-r" data-id="${esc(r.id)}" role="listitem" title="끌어서 구역에 놓기 · 우클릭 메뉴"><a class="vb-th" href="" target="_blank" rel="noopener" title="유튜브에서 보기" draggable="false"></a><div class="vbx-tx"><div class="vbx-t"></div><div class="vbx-m"></div></div><button type="button" class="vbx-x fbtn" title="상자에서 빼기" aria-label="빼기">${ic('x', '')}</button></div>`);
    $('.vbx-x', e).addEventListener('click', ev => { ev.stopPropagation(); remove(r.id); });
    e.addEventListener('contextmenu', ev => { ev.preventDefault(); rowMenu(r.id, ev.clientX, ev.clientY); });
    U.longPress(e, ev => rowMenu(r.id, ev.clientX, ev.clientY));
    $('.vb-th', e).addEventListener('dragstart', ev => ev.preventDefault());
    let g = null;
    U.drag(e, {
      skip: ev => !!ev.target.closest('.vbx-x') || ev.pointerType === 'touch' && false,
      onStart: mv => { const row = S.box[r.id]; if (!row) return; g = el(`<div class="vb-ghost"><div class="vb-th ${M.thumbSrc(row) ? '' : 'none'}">${M.thumbSrc(row) ? `<img src="${esc(M.thumbSrc(row))}" alt="">` : Canvas.PLAY}</div><span>${esc(row.title || `제목 없음 · ${row.vid}`)}</span></div>`); document.body.appendChild(g); e.classList.add('lift'); moveGhost(g, mv); document.body.classList.add('vb-dragging'); },
      onMove: mv => { if (!g) return; moveGhost(g, mv); const d = Canvas.dropAt(mv.clientX, mv.clientY); Canvas.markDrop(d ? d.band : null, d && d.group); g.classList.toggle('ok', !!d); },   // v3 그룹 상자 위면 그 상자에 테
      onEnd: mv => { if (!g) return; g.remove(); g = null; e.classList.remove('lift'); document.body.classList.remove('vb-dragging'); const d = Canvas.dropAt(mv.clientX, mv.clientY); Canvas.markDrop(null); if (!d) return; drop([r.id], d.zone, { x: d.x, y: d.y }, d.group); }
    });
    return e;
  }
  const moveGhost = (g, mv) => { g.style.left = (mv.clientX + 14) + 'px'; g.style.top = (mv.clientY - 20) + 'px'; };
  function paintRow(e, r) {
    const src = M.thumbSrc(r); const th = $('.vb-th', e); th.href = r.url || YT.url({ vid: r.vid, kind: r.kind || 'video' });
    const sig = JSON.stringify([src, r.title, r.tguess, r.channel, r.dur, r.kind, r.at]); if (e.dataset.sig === sig) return; e.dataset.sig = sig;
    th.classList.toggle('none', !src); th.style.setProperty('--vh', String([...String(r.vid || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0))); th.innerHTML = (src ? `<img src="${esc(src)}" alt="" decoding="async">` : `${Canvas.PLAY}`) + (r.dur ? `<span class="vb-dur">${esc(r.dur)}</span>` : '') + (r.kind && r.kind !== 'video' ? `<span class="vb-kind">${esc(YT.kindLabel(r.kind))}</span>` : '');
    const t = $('.vbx-t', e); t.textContent = r.title || `제목 없음 · ${r.vid}`; t.classList.toggle('untitled', !r.title); t.classList.toggle('guess', !!(r.title && r.tguess)); t.title = r.tguess && r.title ? '공유 글에서 집은 제목 — 담기 단추로 채워져요' : '';
    $('.vbx-m', e).innerHTML = (r.channel ? `<span>${esc(r.channel)}</span>` : '') + `<span>${esc(fmtAt(r.at))}</span>`;
  }
  // 붙여넣은 글 → 상자(이미 어딘가 있는 영상은 새로 담지 않고 제목 · 채널 · 길이만 채움). 재생목록 링크는 유튜브에 물어 영상으로 펼친다(비동기).
  function ingest(text, from) {
    const entries = YT.read(text);
    if (!entries.length) { U.toast('유튜브 링크가 없어요'); return { added: 0 }; }
    const lists = entries.filter(e => e.kind === 'playlist' && typeof YTAPI !== 'undefined' && YTAPI.ok());
    const r = ingestEntries(entries.filter(e => !lists.includes(e)), { quietIfNone: !!lists.length });
    if (lists.length) {
      U.toast(lists.length === 1 ? '재생목록을 읽는 중…' : `재생목록 ${lists.length}개를 읽는 중…`, 2500);
      YT.expand(lists).then(x => {
        const r2 = ingestEntries(x.entries, { label: x.lists.filter(l => !l.failed).map(l => `‘${l.title || '재생목록'}’ ${l.n}개`).join(' · ') });
        x.lists.filter(l => l.failed).forEach(() => U.toast('재생목록을 읽지 못했어요 — 비공개 목록이면 ‘일부 공개’로 바꾸거나 담기 단추로', 4500));
        return r2;
      });
    }
    return r;
  }
  function ingestEntries(entries, { quietIfNone = false, label = '' } = {}) {
    let added = 0, filled = 0, dup = 0;
    if (!entries.length) return { added, filled };
    tx(null, put => {
      entries.forEach(e => {
        const ex = M.findVid(e.vid);
        if (ex) { if (needFill(ex, e)) { put('items', ex.id, mergeIn(ex, e)); filled++; } else dup++; return; }
        const bx = M.boxVid(e.vid);
        if (bx) { if (needFill(bx, e)) { put('box', bx.id, mergeIn(bx, e)); filled++; } else dup++; return; }
        const id = uid('b'); put('box', id, { vid: e.vid, kind: e.kind || 'video', url: YT.url({ vid: e.vid, kind: e.kind || 'video', t: e.t || '' }), title: e.title || '', tguess: !!(e.tguess && e.title), channel: e.channel || '', dur: e.dur || '', thumb: null, at: Date.now(), by: Store.uid || null }); added++;
      });
    }, { quiet: true });
    const parts = []; if (label && added) parts.push(`${label} — 영상 ${added}개를 상자에 담았어요`); else if (added) parts.push(`영상 ${added}개를 상자에 담았어요`); if (filled) parts.push(`${filled}개는 제목 · 채널 · 길이를 채웠어요`); if (dup && !added && !filled) parts.push(dup === 1 ? '이미 있는 영상이에요' : `이미 있는 영상 ${dup}개`);
    if (parts.length || !quietIfNone) U.toast(parts.join(' · ') || '담을 영상이 없어요', 3200, added && !UI.box ? { label: '상자 열기', fn: () => open(true) } : null);
    if (typeof YTAPI !== 'undefined') YTAPI.fillSoon();
    render();
    return { added, filled };
  }
  function entryOf(b) { return { vid: b.vid, kind: b.kind || 'video', url: b.url, title: b.title || '', tguess: !!b.tguess, channel: b.channel || '', dur: b.dur || '', thumb: b.thumb || null }; }
  function drop(ids, zone, pos, gid) {   // v3 gid = 그 그룹 안으로(상자 안의 것 아래)
    const rows = ids.map(id => S.box[id]).filter(Boolean); if (!rows.length) return;
    const z = S.zones[zone]; if (!z) return; const g = gid && S.groups[gid] && S.groups[gid].zone === zone ? S.groups[gid] : null;
    const r = Canvas.putEntries(rows.map(entryOf), zone, pos, null, g ? g.id : null);
    tx(rows.length === 1 ? `‘${rows[0].title || '영상'}’${eulOf(rows[0].title || '영상')} ‘${g ? (g.name || '그룹') : z.name}’에 놓았어요` : `영상 ${rows.length}개를 ‘${g ? (g.name || '그룹') : z.name}’에 놓았어요`, (put, del) => rows.forEach(b => del('box', b.id)));
    if (r.added.length) requestAnimationFrame(() => Canvas.select(r.added[r.added.length - 1]));
    render();
  }
  function putAll() { const z = Canvas.curZone(); if (!z) { U.toast('먼저 구역이 있어야 해요'); return; } const rows = M.boxRows(); if (!rows.length) return; drop(rows.map(r => r.id), z.id, null); }
  function remove(id) { const b = S.box[id]; if (!b) return; tx(`‘${b.title || b.vid}’${eulOf(b.title || b.vid)} 상자에서 뺐어요`, (put, del) => del('box', id)); render(); }
  async function menu(x, y) {
    const n = M.boxRows().length; const z = Canvas.curZone();
    const r = await U.menu([{ header: `상자 — ${n}개` }, { id: 'all', label: z ? `전부 ‘${z.name}’에` : '전부 여기에', icon: 'move', dim: !n || !z }, 'sep', { id: 'clear', label: '상자 비우기', icon: 'trash', danger: true, dim: !n }], x, y);
    if (r === 'all') putAll();
    else if (r === 'clear' && n) { if (!await U.confirm('상자 비우기', `상자의 영상 ${n}개를 뺍니다. 되돌리기로 돌아와요.`, '비우기', true)) return; const rows = M.boxRows(); tx(`상자를 비웠어요 — ${rows.length}개`, (put, del) => rows.forEach(b => del('box', b.id))); render(); }
  }
  async function rowMenu(id, x, y) {
    const b = S.box[id]; if (!b) return; const z = Canvas.curZone();
    const r = await U.menu([{ header: b.title || `제목 없음 · ${b.vid}` }, { id: 'put', label: z ? `‘${z.name}’에 놓기` : '구역에 놓기', icon: 'move', dim: !z }, { id: 'title', label: '제목 적기', icon: 'edit' }, 'sep', { id: 'rm', label: '상자에서 빼기', icon: 'x', danger: true }], x, y);
    if (r === 'put' && z) drop([id], z.id, null);
    else if (r === 'title') { const v = await U.prompt('영상 제목', '제목', b.title || ''); if (v == null) return; const cur = S.box[id]; if (cur) tx('제목', put => put('box', id, Object.assign({}, cur, { title: v })), { quiet: true }); render(); }
    else if (r === 'rm') remove(id);
  }
  return { build, open, render, ingest, drop, putAll, remove };
})();
