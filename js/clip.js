/* ============================================================
   clip.js · 잘라내기 · 복사 · 붙여넣기(v3.2 — 작가 12/8 23:49 ‘요소들 잘라내기 & 붙여넣기 같은 게 가능했으면 — 다른 탭이나 구역에 옮기기 쉽게.
             심지어 영상함에 있는 걸 스크랩북에도 넣고 싶음. 가능하다면 그냥 복사와 붙여넣기도’)
     클립 = 이 브라우저에 한 가지(localStorage 'vbox.clip' — 함마다): { box, mode: 'cut' | 'copy', kind: 'w'(위젯) | 'g'(그룹 상자), id, sig, title, at }
     잘라내기(Ctrl+X · 메뉴 ‘잘라내기’): 그 자리에 그대로 두고 옅게 · 점선(.vb-cut) — 붙여넣을 때 옮겨진다(그 전엔 아무것도 바뀌지 않음). 클립 막대 ‘취소’ · Esc로 풂.
     복사(Ctrl+C · 메뉴 ‘복사’): 붙여넣을 때마다 새로 하나씩 — 영상 · 링크 · 글 · 그림 · 파일 · 문서 · 그룹(안의 것도). 글 위젯 · 문서 본문도 새로(본문 칸 bodies).
       그림 · 파일 원본은 저장소의 같은 것을 함께 씀(한쪽을 지워도 다른 쪽이 쓰면 정리 표가 남겨 둠 — scrap.js sweep). 올리는 중인 파일은 다 올린 뒤에.
     붙여넣기(Ctrl+V · 판 빈 곳 · 구역 이름표 · 탭 · 차례의 소분류 우클릭 · 클립 막대 ‘여기에 붙여넣기’): 마우스가 구역 띠 위면 그 자리(그룹 상자 위면 그 안 — 위젯만),
       아니면 지금 구역의 빈 자리. 다른 탭 · 소분류로, 위 띠의 스크랩존으로 가서 붙여도 된다. 되돌리기 한 번 · 알림(가서 보기 · 되돌리기).
     시스템 클립보드: 잘라내기 · 복사 때 그것의 주소(영상 · 링크 · 파일) · 글(글 위젯) · 이름을 글로 같이 적음 — 다른 앱에도 붙일 수 있게.
       붙여넣을 때 받은 글이 그것과 같거나 비었으면 이 클립을, 다르면(다른 데서 새로 복사해 옴) 원래 붙여넣기(유튜브 링크 · 스크랩존 읽기)를 한다.
     클립 막대(작가 앱 아래 막대 .bselbar 그대로): 그림 · ‘잘라 둔 것’(‘복사해 둔 것’) · 이름 · [여기에 붙여넣기] · [취소](복사는 [비우기]).
   ============================================================ */
const Clip = (() => {
  const { $, $$, el, esc } = U;
  const KEY = 'vbox.clip';
  let clip;   // undefined = 아직 안 읽음 · null = 없음
  let forced = null;   // 메뉴에서 잡을 때 — execCommand('copy')가 부른 copy 사건에 이 글을 적음(사용자 손짓 안이라 시스템 클립보드에 바로)
  const mine = new Set();   // 이 화면이 시스템 클립보드에 적은 글들 — 붙여넣을 때 받은 글이 이것이면 예전 것(적기가 막혔던 때)이라 지금 클립을 붙임
  const ic = k => Icons.ui(k, 'ic');
  const touch = () => { try { return matchMedia('(hover: none) and (pointer: coarse)').matches; } catch (e) { return false; } };
  const short = (t, n = 24) => { t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  const norm = t => String(t || '').replace(/\r\n?/g, '\n').trim();
  const gNow = id => S.groups[id] || null;
  const wNow = id => { const w = S.items[id]; return w && !w.trashed ? w : null; };
  function load() { try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); clip = c && c.box && c.box === Store.boxId && c.id ? c : null; } catch (e) { clip = null; } }
  function save() { try { if (clip) localStorage.setItem(KEY, JSON.stringify(clip)); else localStorage.removeItem(KEY); } catch (e) { /* */ } }
  // 지금 클립(가리키는 것이 지워졌으면 비움)
  function get() {
    if (clip === undefined) load();
    if (!clip) return null;
    if (clip.box !== Store.boxId) return null;
    if (!(clip.kind === 'g' ? gNow(clip.id) : wNow(clip.id))) { if (Store.mode === 'db' && !Store.synced) return null; clip = null; save(); paint(); return null; }   // 불러오는 중이면 기다림 · 지워졌으면 비움
    return clip;
  }
  const titleOf = (kind, id) => kind === 'g' ? `${(gNow(id) || {}).name || '그룹'} 그룹` : Canvas.title(wNow(id) || {});
  // 시스템 클립보드에 적을 글 — 주소 · 글 · 이름
  function textOf(w) {
    if (!w) return '';
    if (w.kind === 'video') return w.url || `https://youtu.be/${w.vid}`;
    if (w.kind === 'link') return w.url || w.title || '';
    if (w.kind === 'file') return w.url && w.state !== 'up' ? w.url : (w.name || '파일');
    if (w.kind === 'text') return (w.body || '').trim() || w.name || '글 위젯';
    if (w.kind === 'image') return w.name || '그림';
    if (w.kind === 'doc') return w.name || '문서';
    if (w.kind === 'kw') return [w.name || '키워드 보관함', ...((w.pages || []).flatMap(p => (p && p.tags) || []).map(t => t && t.t).filter(Boolean))].join('\n');   // v8.3 키워드 보관함 — 이름 + 키워드
    if (w.kind === 'chk') return [w.name || '체크리스트', ...((w.pages || []).flatMap(p => (p && p.items) || []).filter(x => x && x.t).map(x => (x.d ? '☑ ' : '☐ ') + x.t))].join('\n');   // v8.3 체크리스트 — ☐ · ☑
    if (w.kind === 'quest') return [w.name || '퀘스트', ...((w.pages || []).flatMap(p => (p && p.qs) || []).filter(q => q && q.t).map(q => `${q.d ? '[완료] ' : ''}${q.t}${q.due ? ' (' + q.due + ')' : ''}`))].join('\n');   // v8.3 퀘스트
    if (w.kind === 'book' && typeof Book !== 'undefined') return Book.textOf(w);   // v9.9 책 — 이름 + 표제 줄
    if (w.kind === 'snip') return [w.name || '메모 보드', ...((w.pages || []).flatMap(p => (p && p.rows) || []).map(r => r && r.t).filter(Boolean))].join('\n');   // v8.2 메모 보드 — 이름 + 줄들
    if (w.kind === 'mood') return [w.name || '무드보드', ...new Set((w.pages || []).flatMap(p => (p && p.tiles) || []).filter(t => t && (t.k === 'col' || t.k === 'grad' || t.k === 'pat') && t.c).map(t => t.c))].join('\n');   // v8.2 무드보드 — 이름 + 색 코드
    if (w.kind === 'tarae') return [w.name || '타래', ...(typeof Tarae !== 'undefined' ? Tarae.pages(w.id).map(p => p.kind === 'video' ? (p.url || `https://youtu.be/${p.vid}`) : (p.kind === 'link' || (p.kind === 'file' && p.state === 'ok')) ? (p.url || '') : '').filter(Boolean) : [])].join('\n');   // v4 타래 — 이름 + 장의 주소들(v4.1 메모 장은 빼고 · v4.3 링크 · 파일 장의 주소도)
    return w.name || w.title || '';
  }
  function sigOf(kind, id) {
    if (kind === 'w') return textOf(wNow(id));
    const g = gNow(id); if (!g) return '';
    return [g.name || '그룹', ...M.membersOf(id).filter(w => !w.hidden).map(textOf)].filter(Boolean).join('\n');
  }

  /* ---------- 잡기(잘라내기 · 복사) ---------- */
  function take(mode, kind, id, viaEvent) {
    if (!(kind === 'g' ? gNow(id) : wNow(id))) return false;
    if (kind === 'w') { const w = wNow(id); if (mode === 'copy' && w.kind === 'file' && w.state === 'up') { U.toast('올리는 중인 파일은 다 올린 뒤에 복사해 주세요', 2800); return false; } }
    const sig = sigOf(kind, id);
    clip = { box: Store.boxId, mode, kind, id, sig, title: titleOf(kind, id), at: Date.now() }; save();
    if (sig) mine.add(norm(sig));
    if (!viaEvent && sig) {   // 메뉴에서 — 손짓 안이면 execCommand('copy')로 바로, 안 되면 clipboard API(막혀도 이 앱 안에서는 붙음)
      let done = false; try { forced = sig; done = document.execCommand('copy'); } catch (e) { done = false; } forced = null;
      if (!done && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(sig).catch(() => { /* */ });
    }
    paint(); if (mode === 'copy') pulse(id);
    const how = touch() ? '구역 이름표 · 탭을 길게 눌러 › 붙여넣기(또는 아래 막대)' : 'Ctrl+V(또는 우클릭 › 붙여넣기)';   // v3.3.1 폰 · 태블릿은 길게 누르기
    U.toast(mode === 'cut' ? `잘라 뒀어요 — 옮길 곳에서 ${how}` : `복사했어요 — 붙일 곳에서 ${how}`, 3200);   // 이름은 아래 막대에(조사 없이 짧게)
    return true;
  }
  function cancel(quiet) { const had = !!get(); clip = null; save(); paint(); if (had && !quiet) U.toast('클립을 비웠어요', 1600); }
  const editable = t => !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''));
  const blocked = t => editable(t) || !!(t && t.closest && t.closest('.vb-doc, .dlg, .menu, .pick, .spk, .lightbox, .vb-lb'));   // 판의 글 위젯을 읽기만으로 보일 때의 커서(.edoc)는 막지 않음
  // Ctrl+C · Ctrl+X — 판에서 고른 위젯 · 그룹(글 칸 · 창 · 고른 글이 있으면 원래대로)
  function onCopyCut(ev, mode) {
    if (forced != null) { try { ev.clipboardData.setData('text/plain', forced); ev.preventDefault(); } catch (e) { /* */ } return; }
    if (UI.guide || UI.tl || blocked(ev.target) || blocked(document.activeElement)) return;
    const s = getSelection(); if (s && !s.isCollapsed && String(s).trim()) return;
    const id = Canvas.V.sel; if (!id) return;
    const kind = gNow(id) ? 'g' : wNow(id) ? 'w' : null; if (!kind) return;
    const sig = sigOf(kind, id);
    try { if (ev.clipboardData && sig) { ev.clipboardData.setData('text/plain', sig); ev.preventDefault(); } } catch (e) { /* */ }
    take(mode, kind, id, true);
  }
  document.addEventListener('copy', ev => onCopyCut(ev, 'copy'));
  document.addEventListener('cut', ev => onCopyCut(ev, 'cut'));
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape' || ev.defaultPrevented || !get() || get().mode !== 'cut') return;
    if (blocked(ev.target) || document.querySelector('.dlg, .menu, .pick, .spk, .vb-doc, .backdrop, .lightbox, .vb-lb')) return;
    cancel();
  });

  /* ---------- 붙여넣기 ---------- */
  // 놓을 곳 — { zone, x, y, group } (x == null이면 그 구역의 빈 자리)
  function fromPointer(w, h) {
    const p = Canvas.pointer(); const d = p && p.x >= 0 ? Canvas.dropAt(p.x, p.y, w, h) : null;
    if (d && S.zones[d.zone] && !(d.band && d.band.classList.contains('wbz-off'))) return { zone: d.zone, x: d.x, y: d.y, group: d.group || null };
    const z = Canvas.curZone(); return z ? { zone: z.id, x: null, y: null, group: null } : null;
  }
  const zoneOfTab = tid => { const zs = M.zonesOf(tid); const z = S.zones[UI.zone[tid]]; return z && z.tab === tid ? z : zs[0] || null; };
  const zoneOfPage = pid => { const ts = M.tabsOf(pid); const t = (S.tabs[UI.tab] && S.tabs[UI.tab].page === pid ? S.tabs[UI.tab] : null) || ts.find(x => M.zonesOf(x.id).length) || null; return t ? zoneOfTab(t.id) : null; };
  // 시스템 클립보드에서 온 붙여넣기(box.js 문서 붙여넣기 맨 앞) — 이 클립이면 true
  function onPaste(dt) {
    const c = get(); if (!c) return false;
    if (dt && dt.files && dt.files.length) return false;
    const t = norm(dt ? (dt.getData('text/plain') || dt.getData('text')) : '');
    if (t && t !== norm(c.sig) && !mine.has(t)) return false;   // 다른 데서 새로 복사해 왔음 → 원래 붙여넣기(이 화면이 전에 적은 글이면 지금 클립)
    if (UI.guide || UI.tl) { U.toast(`${UI.guide ? '안내 화면' : '타임라인'}에는 붙일 수 없어요 — 소분류를 열고 붙여 주세요`, 2600); return true; }
    const sz = sizeOf(c); const tgt = fromPointer(sz.w, sz.h);
    if (!tgt) { U.toast('붙일 구역이 없어요 — 구역을 먼저 만들어 주세요', 2600); return true; }
    void pasteTo(tgt); return true;
  }
  function sizeOf(c) { if (c.kind === 'g') { const b = Groups.box(gNow(c.id)); return { w: b.w, h: b.h }; } const w = wNow(c.id) || {}; return { w: w.w || 300, h: w.h || 180 }; }
  // 메뉴 · 막대에서 — where: { zone } | { tab } | { page } | { zone, x, y, group }
  function pasteHere(where) {
    const c = get(); if (!c) return false;
    let tgt = null;
    if (where && where.page) { const z = zoneOfPage(where.page); tgt = z ? { zone: z.id, x: null, y: null, group: null } : null; }
    else if (where && where.tab) { const z = zoneOfTab(where.tab); tgt = z ? { zone: z.id, x: null, y: null, group: null } : null; }
    else if (where && where.zone) tgt = { zone: where.zone, x: where.x != null ? where.x : null, y: where.y != null ? where.y : null, group: where.group || null };
    else { const z = Canvas.curZone(); tgt = z ? { zone: z.id, x: null, y: null, group: null } : null; }
    if (!tgt || !S.zones[tgt.zone]) { U.toast('붙일 구역이 없어요 — 구역을 먼저 만들어 주세요', 2600); return false; }
    void pasteTo(tgt); return true;
  }
  const whereOf = zid => { const z = S.zones[zid], t = z && S.tabs[z.tab]; return t ? `${t.name} › ${Story.zName(zid)}` : (z ? z.name : ''); };   // v8.0 화 보드면 ‘n화’
  // 그 구역이 지금 화면에 보이는가(아니면 알림에 ‘가서 보기’)
  const shown = zid => { const b = $(`#st-inner .secband[data-sec="${CSS.escape(zid)}"]`); return (!!b && !b.classList.contains('wbz-off')) || (typeof Story !== 'undefined' && Story.shown(zid)); };   // v8.0 화 보드의 화 칸도
  async function pasteTo(tgt) {
    const c = get(); if (!c) return false;
    const z = S.zones[tgt.zone]; if (!z) return false;
    if (typeof Docs !== 'undefined' && Docs.textLive) { const lid = Docs.textLive; if (lid === c.id || (c.kind === 'g' && S.items[lid] && S.items[lid].group === c.id)) await Docs.stopText(); }   // 고치던 글은 먼저 저장
    const res = c.kind === 'w' ? (c.mode === 'cut' ? moveW(c, tgt) : await copyW(c, tgt)) : (c.mode === 'cut' ? moveG(c, tgt) : await copyG(c, tgt));
    if (!res) return false;
    if (c.mode === 'cut') { clip = null; save(); }
    paint(); Canvas.setZone(tgt.zone);
    const acts = []; if (!shown(tgt.zone)) acts.push({ label: '가서 보기', fn: () => Canvas.goTo(res.id) }); acts.push({ label: '되돌리기', fn: undo });
    U.toast(c.mode === 'cut' ? `‘${short(c.title)}’ → ${whereOf(tgt.zone)}` : `붙였어요 — ‘${short(c.title)}’ → ${whereOf(tgt.zone)}${res.n ? ` · 안의 ${res.n}개도` : ''}`, acts.length > 1 ? 8000 : 3200, acts.length > 1 ? acts : acts[0]);
    requestAnimationFrame(() => { if (res.kind === 'w') { Canvas.select(res.id, false); const e = Canvas.elOf(res.id); if (e) Canvas.flash(e); } else Groups.flash(res.id); });
    return true;
  }
  // 위젯 자리 — 그룹 상자 위면 그 안(Groups.placeIn), 손 자리가 있으면 그 근처 빈 곳, 없으면 그 구역의 빈 자리
  function placeW(nw, tgt) {
    const g = tgt.group && gNow(tgt.group) && gNow(tgt.group).zone === tgt.zone ? gNow(tgt.group) : null;
    delete nw.group; nw.zone = tgt.zone;
    if (g) { const gp = Groups.placeIn(g.id, [nw]); return { g, gp }; }
    const W = nw.w || 300, H = nw.h || 180, skip = nw.id || null;
    const p = tgt.x != null ? Canvas.freeNear(tgt.zone, W, H, { x: tgt.x, y: tgt.y }, [], skip) : Canvas.freeSpot(tgt.zone, W, H, [], false, skip);
    nw.x = p.x; nw.y = p.y; nw.z = M.topZ(tgt.zone) + 1; if (typeof Story !== 'undefined') Story.onPlace(nw, tgt.zone); return { g: null, gp: null };   // v8.0 화 보드면 그 화 맨 끝
  }
  function moveW(c, tgt) {
    const w = wNow(c.id); if (!w) return null;
    const nw = Object.assign({}, w); const pl = placeW(nw, tgt);
    tx('잘라 붙이기', put => { put('items', w.id, nw); if (pl.gp) put('groups', pl.g.id, pl.gp); }, { quiet: true });
    return { id: w.id, kind: 'w' };
  }
  // 위젯 하나를 새로 — 글 · 문서 본문도 새 칸에(기다리지 않음 — Docs.seed로 이 화면에는 바로)
  async function cloneW(w, extra, keepHidden) {   // keepHidden — 그룹째 복사할 때 안에서 닫아 둔 것은 닫힌 채로(하나만 붙일 때는 보이게)
    const nid = uid('w'), nw = Object.assign({}, w, extra || {}); delete nw.id; nw.createdAt = Date.now(); nw.by = Store.uid || null; nw.hidden = keepHidden ? !!w.hidden : false;
    if ((w.kind === 'doc' || (w.kind === 'text' && w.at)) && typeof Docs !== 'undefined') {
      let b = null; try { b = await Docs.body(w.id); } catch (e) { b = null; }
      if (b && Array.isArray(b.blocks)) { const at = Date.now(), v = { blocks: JSON.parse(JSON.stringify(b.blocks)), chars: b.chars || 0, at }; Docs.seed(nid, v); Store.putBody(nid, v).catch(() => U.toast('본문을 저장소에 쓰지 못했어요 — 이 화면에는 남아 있어요', 4000)); nw.at = at; }
      else if (w.kind === 'doc') { nw.at = Date.now(); nw.prev = nw.prev || ''; }
    }
    if (w.kind === 'book' && typeof Book !== 'undefined') await Book.cloneBody(w.id, nid);   // v9.9 책 — 본문도 새 칸에(그림은 함께 씀)
    if (nw.mat) { const mb = typeof Memo !== 'undefined' ? await Memo.bodyOf(w) : null; if (mb) nw.mat = Memo.seedNew(nid, mb); else delete nw.mat; }   // v4.11 서식 있는 영상 메모 — 본문도 새 칸에(못 읽으면 글만: memo는 그대로)
    return { id: nid, doc: nw };
  }
  async function copyW(c, tgt) {
    const w = wNow(c.id); if (!w) return null;
    if (w.kind === 'file' && w.state === 'up') { U.toast('올리는 중인 파일은 다 올린 뒤에 붙여 주세요', 2800); return null; }
    if (w.kind === 'shots') { U.toast('장면 묶음은 복사하지 않아요(원본 그림이 통째로 두 벌이 돼요) — 옮기려면 잘라내기 · 한 벌 더는 묶음 창에서 Ctrl+A › 골라 모으기 › 새 묶음으로(파일은 함께 씀)', 6000); return null; }   // v9.0 · v9.6 골라 모으기 안내
    const k = await cloneW(w); const pl = placeW(k.doc, tgt);
    const pk = w.kind === 'tarae' && typeof Tarae !== 'undefined' ? await Tarae.clonePages(w.id, k.id) : [];   // v4 타래는 장도 새로(같은 차례 · v4.1 메모 장은 본문도)
    tx('복사해 붙이기', put => { put('items', k.id, k.doc); pk.forEach(x => put('items', x.id, x.doc)); if (pl.gp) put('groups', pl.g.id, pl.gp); }, { quiet: true });
    return { id: k.id, kind: 'w' };
  }
  function spotG(g, tgt) {
    const b = Groups.box(g), skip = g.id;
    const p = tgt.x != null ? Canvas.freeNear(tgt.zone, b.w, b.h, { x: tgt.x, y: tgt.y }, [], skip) : Canvas.freeSpot(tgt.zone, b.w, b.h, [], true, skip);
    return { x: p.x, y: Math.max(Groups.TOP, p.y) };
  }
  function moveG(c, tgt) {
    const g = gNow(c.id); if (!g) return null; const p = spotG(g, tgt);
    if (g.zone === tgt.zone) tx('잘라 붙이기', put => put('groups', g.id, Object.assign({}, g, { x: p.x, y: p.y, z: M.topZ(tgt.zone) + 1 })), { quiet: true });
    else if (!Groups.toZone(g.id, tgt.zone, p.x, p.y, { label: '잘라 붙이기', quietToast: true })) return null;
    return { id: g.id, kind: 'g', n: M.membersOf(g.id).length };
  }
  async function copyG(c, tgt) {
    const g = gNow(c.id); if (!g) return null; const p = spotG(g, tgt);
    const ngid = uid('g'), ng = Object.assign({}, g, { zone: tgt.zone, x: p.x, y: p.y, z: M.topZ(tgt.zone) + 1, createdAt: Date.now() }); delete ng.id; delete ng.hidden;
    const kids = []; let skipped = 0;
    const pages = [];
    for (const w of M.membersOf(g.id)) { if ((w.kind === 'file' && w.state === 'up') || w.kind === 'shots') { skipped++; continue; } const k = await cloneW(w, { zone: tgt.zone, group: ngid }, true); kids.push(k); if (w.kind === 'tarae' && typeof Tarae !== 'undefined') pages.push(...(await Tarae.clonePages(w.id, k.id))); }   // v4 안의 타래는 장도 새로
    tx('복사해 붙이기', put => { put('groups', ngid, ng); kids.forEach(k => put('items', k.id, k.doc)); pages.forEach(x => put('items', x.id, x.doc)); }, { quiet: true });
    if (skipped) setTimeout(() => U.toast(`올리는 중인 파일 · 장면 묶음 ${skipped}개는 빼고 복사했어요`, 3000), 3400);
    return { id: ngid, kind: 'g', n: kids.length };
  }

  /* ---------- 표시 — 잘라 둔 것(옅게 · 점선) · 클립 막대 ---------- */
  // 판 위젯 · 그룹 상자 · 레이어 창 줄 · 전체 카드 — 잘라 둔 것 .vb-cut(옅게 · 점선) · v3.3.2 복사해 둔 것 .vb-copy(겹선 테)
  const keyOf = e => e.dataset.wb || e.dataset.fid || e.dataset.id || e.dataset.card;
  const elsOf = id => $$(`#st-inner .wbw[data-wb="${CSS.escape(id)}"], #st-inner .hw-card[data-wb="${CSS.escape(id)}"], #st-inner .hwms-pc[data-wb="${CSS.escape(id)}"], #st-inner .sd-w[data-wb="${CSS.escape(id)}"], #st-inner .frame[data-fid="${CSS.escape(id)}"], #wbl .wbl-r[data-id="${CSS.escape(id)}"], #st-inner .vb-card[data-card="${CSS.escape(id)}"]`);
  function mark() {
    const c = get(); const cutId = c && c.mode === 'cut' ? c.id : null, cpId = c && c.mode === 'copy' ? c.id : null;
    $$('.vb-cut').forEach(e => { if (keyOf(e) !== cutId) e.classList.remove('vb-cut'); });
    $$('.vb-copy').forEach(e => { if (keyOf(e) !== cpId) e.classList.remove('vb-copy'); });
    if (cutId) elsOf(cutId).forEach(e => e.classList.add('vb-cut'));
    if (cpId) elsOf(cpId).forEach(e => e.classList.add('vb-copy'));
  }
  // 복사한 순간 한 번 번짐(판 위젯 · 상자 · 전체 카드)
  function pulse(id) { elsOf(id).forEach(e => { if (e.matches('.wbl-r')) return; e.classList.remove('vb-copynow'); void e.offsetWidth; e.classList.add('vb-copynow'); setTimeout(() => e.classList.remove('vb-copynow'), 700); }); }
  function paint() {
    mark();
    const c = get(); let bar = $('#vb-clipbar');
    if (!c) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = el('<div class="bselbar vb-clipbar" id="vb-clipbar" role="toolbar"></div>'); document.body.appendChild(bar);
      bar.addEventListener('pointerdown', e => e.preventDefault());
      bar.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b) return; if (b.dataset.a === 'paste') pasteHere(null); else if (b.dataset.a === 'x') cancel(); });
    }
    const cut = c.mode === 'cut';
    bar.setAttribute('aria-label', cut ? '잘라 둔 것' : '복사해 둔 것');
    bar.innerHTML = `<span class="vb-clipic">${cut ? Icons.svg('scissors', 'ic') : ic('copy')}</span><b class="cnt">${cut ? '잘라 둔 것' : '복사해 둔 것'}</b><span class="vb-clipt" title="${esc(c.title)}">‘${esc(short(c.title, 28))}’</span><i class="sep"></i>`
      + `<button type="button" data-a="paste" title="지금 구역의 빈 자리에 — 마우스 자리에 붙이려면 Ctrl+V · 다른 곳은 그 자리에서 우클릭 › 붙여넣기"${UI.guide || UI.tl ? ' disabled' : ''}>${ic('paste')}<span>여기에 붙여넣기</span></button>`
      + `<button type="button" data-a="x" title="${cut ? '잘라내기 그만두기(Esc)' : '클립 비우기'}">${ic('x')}<span>${cut ? '취소' : '비우기'}</span></button>`;
    place(bar);
  }
  function place(bar) { const cv = $('#st-canvas'), r = cv && cv.getBoundingClientRect(); bar.style.left = (r && r.width ? r.left + r.width / 2 : innerWidth / 2) + 'px'; }
  addEventListener('resize', () => { const b = $('#vb-clipbar'); if (b) place(b); });
  // 메뉴 줄 — 붙일 것이 있을 때만
  function menuRow(label) { const c = get(); return c ? { id: 'cpaste', label: `${label} — ‘${short(c.title, 18)}’`, icon: 'paste', hint: 'Ctrl+V' } : null; }
  return { get, take, cancel, onPaste, pasteHere, pasteTo, paint, mark, menuRow, sigOf };
})();
