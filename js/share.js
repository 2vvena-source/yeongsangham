/* ============================================================
   share.js · v4.7 폰에서 바로 담기(작가가 고른 추천 ★3)
     · 안드로이드: 크롬에서 설치한 영상함 앱이 유튜브 앱 ‘공유’ 목록에 ‘영상함’으로 선다 — manifest share_target(GET ./?st=제목&sx=글&su=주소)
     · 아이폰 · 아이패드: 사파리는 공유를 받지 못하니 단축어 ‘영상함에 담기’가 https://…/#b=열쇠&add=<공유한 것> 을 연다(add=는 늘 맨 끝 — 뒤는 통째로 공유한 것)
     → 영상함이 열리고 저장소를 다 읽은 뒤(이미 있는 영상을 알아보게) 상자에 담는다(Box.ingest — 이미 있는 영상은 새로 담지 않음 · 재생목록은 펼침)
       · 상자를 열고 새 줄을 반짝 · 주소창의 공유 글은 지운다(새로고침해도 두 번 담기지 않게)
     · 유튜브가 아닌 주소만 오면 스크랩존에 링크 위젯으로(작가 12/10 12:54 물음 ⑤ 답 ‘(나)’) — 마지막에 본 스크랩존 소분류의 구역 · 알림 ‘가서 보기 · 되돌리기’
       v7.1 상자 칸 · 영상함 판의 붙여넣기도 이 길(putLinks · 섞여 오면 Box가 linksPlan → linksPut으로 같은 되돌리기에)
       v7.2(작가 12/15 16:08 ‘상자에도 기사 · 사이트 · 메모 · 이미지’ — 더한 것): 공유한 사이트 주소도 상자의 링크 줄로(Box.addLinks) · 링크 없는 글은 상자의 메모 줄(Box.addMemo)
         — 상자가 무엇이든 받게 되어 (나)의 까닭(상자는 영상만)이 없어짐. putLinks(스크랩존에 바로)는 영상함 판 Ctrl+V 알림의 ‘스크랩존에 놓기’가 씀
     · 이 기기에서 처음 연 영상함(새 함)이면 묻는다 — ‘쓰던 영상함에’(링크 붙여넣기 → 그 함으로 옮겨 가 담음) / ‘새 영상함에’
     · 톱니 › ‘폰에서 바로 담기’ = 이어 놓는 법을 한 걸음씩(작가 12/10 12:54 ‘그림으로 봐도 어떻게 동작하는지 모르겠다 · 좀 더 직관적이고 사용자 친화적으로’)
         PC: QR(이 함 링크 + &setup=1)을 폰 카메라로 → 폰에서 영상함이 열리며 그 폰에 맞는 걸음이 저절로 이어짐 · ‘다음’으로 PC에서 미리 보기
         폰: 한 장에 한 걸음(그림 한 장 + 한 문장) — 안드로이드 넷(설치 단추 · 공유 · 영상함 고르기 · 담김) · 아이폰 여덟(주소 복사 · 단축어 만들기 · 공유)
   ============================================================ */
Icons.UI.phone = '<rect x="6.5" y="2.5" width="11" height="19" rx="2.2"/><path d="M10.5 18.5h3"/><path d="M12 6.5v6M9.6 10.3 12 12.7l2.4-2.4"/>';   // v4.7 폰에서 담기(작가 icons.js에 없는 이름 — 같은 선 굵기 · 둥근 끝)
const Share = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const SK = 'vbox.share';                 // 아직 담지 못한 공유 — 같은 탭(다른 함으로 옮겨 가며 새로고침해도 남게)
  const SS = 'vbox.setup';                 // 이어 놓는 법을 띄워 달라는 표(주소의 &setup=1 — QR · 보낸 링크로 연 폰)
  const KEEP = 30 * 60 * 1000;             // 30분 넘게 못 담은 것은 버림
  const ID = /[#&?]b=([A-Za-z0-9_-]{20,64})/;
  const SETUP = /([#&])setup(?:=[^&]*)?(?=&|$)/;
  let pend = null, asking = false;
  const load = () => { try { const j = JSON.parse(sessionStorage.getItem(SK) || 'null'); return j && typeof j.text === 'string' && j.text ? j : null; } catch (e) { return null; } };
  const keep = () => { try { if (pend) sessionStorage.setItem(SK, JSON.stringify(pend)); else sessionStorage.removeItem(SK); } catch (e) { /* */ } };
  const dec = s => { const x = String(s || ''); if (!/%[0-9A-Fa-f]{2}/.test(x)) return x; try { return decodeURIComponent(x); } catch (e) { return x; } };
  const wants = () => { try { return sessionStorage.getItem(SS) === '1'; } catch (e) { return false; } };
  const want = on => { try { if (on) sessionStorage.setItem(SS, '1'); else sessionStorage.removeItem(SS); } catch (e) { /* */ } };

  // 주소에서 공유한 것 · ‘이어 놓는 법’ 표를 꺼내 두고 주소는 지운다. 부트 맨 앞(함을 정하기 전) · 주소 뒤(#…)가 바뀔 때. → 꺼낸 것이 있으면 true
  function take() {
    const got = []; let search = location.search || '', hash = location.hash || '', changed = false, su = false;
    let q = null; try { q = new URLSearchParams(search); } catch (e) { q = null; }
    if (q && ['st', 'sx', 'su'].some(k => q.has(k))) {
      ['st', 'sx', 'su'].forEach(k => { const v = (q.get(k) || '').trim(); if (v) got.push(v); q.delete(k); });
      search = q.toString() ? '?' + q.toString() : ''; changed = true;
    }
    const i = hash.search(/[#&]add=/);
    if (i >= 0) {
      const v = dec(hash.slice(i).replace(/^[#&]add=/, '')).trim(); if (v) got.push(v);
      hash = i === 0 ? '' : hash.slice(0, i); changed = true;
    }
    if (SETUP.test(hash)) { hash = hash.replace(SETUP, (m, p) => (p === '#' ? '#' : '')).replace(/^#&/, '#').replace(/^#$/, ''); su = true; changed = true; want(true); }
    if (changed && !ID.test(hash) && typeof FB !== 'undefined' && FB.boxId) hash = '#b=' + FB.boxId;   // 이미 열린 창 — 열쇠는 주소에 남긴다(부트 때는 FB.resolve가 붙임)
    if (changed) { try { history.replaceState(history.state, '', location.pathname + search + hash); } catch (e) { /* */ } }
    if (!got.length) return su;
    const old = pend || load(); const text = got.join('\n');
    pend = { text: old && old.text && Date.now() - old.at < KEEP ? old.text + '\n' + text : text, at: Date.now() }; keep();
    return true;
  }
  const has = () => !!(pend || (pend = load()));

  // 도착 — 저장소를 다 읽은 뒤(App.afterSync) · 저장소 없이 열린 뒤 · 이미 열린 창에서 주소 뒤가 바뀐 뒤: 공유한 것을 담고, QR · 보낸 링크로 왔으면 이어 놓는 법을 띄움
  async function arrive() {
    if (typeof Store !== 'undefined' && Store.mode === 'db' && !Store.synced) return;   // 아직 읽는 중 — afterSync가 다시 부른다
    await flush();
    if (wants() && !asking && !$('.dlg.vb-shd')) { want(false); setup(); }
  }
  // 담기
  async function flush() {
    if (!has() || asking) return;
    if (Store.mode === 'db' && !Store.synced) return;
    if (Date.now() - pend.at > KEEP) { pend = null; keep(); return; }
    const text = pend.text, entries = YTL.read(text);
    const links = entries.length || typeof Scrap === 'undefined' ? [] : Scrap.readText(text, '', '').links;   // 유튜브가 없을 때만(공유 글 끝에 붙는 다른 주소는 버림) — v7.2 상자의 링크 줄로
    const memo = !entries.length && !links.length ? String(text || '').trim() : '';   // v7.2 링크 없는 글 → 상자의 메모 줄
    if (!entries.length && !links.length && !memo) { pend = null; keep(); U.toast('담을 것을 찾지 못했어요 — 공유한 것이 비었어요', 4200); return; }
    if (Store.fresh) {
      try { sessionStorage.removeItem(SK); } catch (e) { /* */ }   // 묻는 동안은 이 화면에만 — 답 없이 떠나면 남기지 않음(새로고침 뒤 새 함에 저절로 담기지 않게)
      asking = true; let r = null; try { r = await askBox(entries, links, memo); } finally { asking = false; }
      if (r === 'moving') return;                       // 그 함으로 옮겨 가며 새로고침 — 거기서 담는다
      if (r !== 'here') { pend = null; keep(); U.toast('담지 않았어요'); return; }
    }
    pend = null; keep();
    if (entries.length) put(text, entries); else intoBox(() => (links.length ? Box.addLinks(links) : Box.addMemo(memo)));
  }
  function intoBox(fn) { if (UI.guide && typeof Guide !== 'undefined') Guide.open(false); Box.open(true); fn(); }   // v7.2 링크 · 메모 줄 — 상자를 열고 새 줄을 반짝(Box가)
  function put(text, entries) {
    if (UI.guide && typeof Guide !== 'undefined') Guide.open(false);
    Box.open(true);
    Box.ingest(text, 'share');
    const vids = new Set(entries.map(e => e.vid));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const rows = $$('#vbx .vbx-r').filter(r => { const b = S.box[r.dataset.id]; return b && vids.has(b.vid); });
      rows.forEach(r => { r.classList.remove('vb-fflash'); void r.offsetWidth; r.classList.add('vb-fflash'); setTimeout(() => r.classList.remove('vb-fflash'), 1800); });
      if (rows[0]) rows[0].scrollIntoView({ block: 'nearest' });
    }));
  }

  /* ---------- 유튜브가 아닌 주소 → 스크랩존에 링크 위젯으로(작가 12/10 12:54 ‘(나)로’) ---------- */
  // 놓을 구역 = 마지막에 본 스크랩존 소분류 · 탭 · 구역 → 없으면 스크랩존 차례 맨 위 소분류 → 스크랩존을 연 적이 없으면 ‘스크랩 › 열어 둔 창’을 만든다(app.js ensureDefaults와 같은 모양)
  function scrapZone(put) {
    const isScrap = p => !!p && M.pageSpace(p) === 'scrap';
    const firstZone = pg => { for (const tb of M.tabsOf(pg.id)) { const zs = M.zonesOf(tb.id); if (zs.length) return { p: pg, t: tb, z: zs[0] }; } return null; };
    const mem = M.space() === 'scrap' ? { page: UI.page, tab: UI.tab } : ((UI.mem && UI.mem.scrap) || {});
    const p0 = S.pages[mem.page];
    if (isScrap(p0)) {
      const t0 = S.tabs[mem.tab];
      if (t0 && t0.page === p0.id) { const zs = M.zonesOf(t0.id); let z = S.zones[(UI.zone || {})[t0.id]]; if (!z || z.tab !== t0.id) z = zs[0] || null; if (z) return { p: p0, t: t0, z }; }
      const f = firstZone(p0); if (f) return f;
    }
    const cats = M.catsAll().filter(c => M.catSpace(c) === 'scrap'); const pages = [];
    cats.forEach(c => M.pagesOf(c.id).forEach(p => { if (isScrap(p)) pages.push(p); })); M.pagesAll().forEach(p => { if (isScrap(p) && !pages.includes(p)) pages.push(p); });
    for (const pg of pages) { const f = firstZone(pg); if (f) return f; }
    const now = Date.now(); let pid = pages[0] ? pages[0].id : null;
    if (!pid) {
      let c = cats[0] ? cats[0].id : null;
      if (!c) { c = uid('c'); put('cats', c, { name: '스크랩', space: 'scrap', order: 1024, createdAt: now }); }
      pid = uid('p'); put('pages', pid, { cat: c, space: 'scrap', name: '열어 둔 창', icon: 'window', order: M.nextOrder(M.pagesOf(c)), createdAt: now });
    }
    const t = uid('t'), z = uid('z');
    put('tabs', t, { page: pid, name: '기본', order: 1024, createdAt: now }); put('zones', z, { tab: t, name: '기본', order: 1024, createdAt: now });
    return { p: S.pages[pid], t: S.tabs[t], z: S.zones[z] };
  }
  // v7.1 상자 칸 · 영상함 판 붙여넣기도 이 길. 나눈 까닭: 상자 칸에 영상 링크와 섞여 오면 Box가 plan → 제 tx 안에서 linksPut(되돌리기 한 번에 둘 다)
  function linksPlan(links) {   // → { fresh: 새로 놓을 것, dup: 이미 스크랩존에 있는 링크 위젯 id }
    const have = Object.values(S.items).filter(i => i.kind === 'link' && i.zone && !i.trashed && M.itemSpace(i) === 'scrap');
    const fresh = [], dup = [];
    links.forEach(l => { const ex = have.find(i => i.url === l.url); if (ex) { if (!dup.includes(ex.id)) dup.push(ex.id); } else if (!fresh.some(f => f.url === l.url)) fresh.push(l); });
    return { fresh, dup };
  }
  function linksPut(put, fresh) {   // tx 안에서 → { added: [위젯 id], where }
    const where = scrapZone(put), zid = where.z.id, docs = [], z0 = M.topZ(zid), added = [];
    fresh.forEach((l, k) => {
      const big = !!(l.image && Scrap.okUrl(l.image)), W = 300, H = big ? 268 : Scrap.ROW_H;
      const doc = Scrap.newLink(l, zid, Canvas.freeSpot(zid, W, H, docs), Canvas.freeSpot); doc.z = z0 + 1 + k;
      const id = uid('w'); docs.push(doc); put('items', id, doc); added.push(id);
    });
    return { added, where };
  }
  const whereName = w => w.p.name + (M.tabsOf(w.p.id).length > 1 ? ` › ${w.t.name}` : '');
  const goLink = id => () => { if (typeof Find !== 'undefined' && S.items[id]) { if (matchMedia('(max-width:760px)').matches && UI.box) Box.open(false); Find.go({ id }, true); } };   // 폰은 상자가 판을 덮으니 닫고 감
  function putLinks(links) {
    const { fresh, dup } = linksPlan(links); let r = null;
    if (fresh.length) tx(null, put => { r = linksPut(put, fresh); }, { quiet: true });
    const added = r ? r.added : [];
    if (added.length) U.toast(`${added.length === 1 ? '링크' : `링크 ${added.length}개`}를 스크랩존 ‘${whereName(r.where)}’에 놓았어요` + (dup.length ? ` · 이미 있는 ${dup.length}개는 건너뜀` : ''), 6000, [{ label: '가서 보기', fn: goLink(added[added.length - 1]) }, { label: '되돌리기', fn: undo }]);
    else if (dup.length) U.toast(dup.length === 1 ? '이미 스크랩존에 있는 링크예요' : `이미 스크랩존에 있는 링크 ${dup.length}개예요`, 4600, { label: '가서 보기', fn: goLink(dup[0]) });
    return added;
  }

  /* ---------- 새 함에서 받은 공유 — 어느 함에 담을지(한 화면에 물음 하나 · 큰 줄 둘) ---------- */
  function askBox(entries, links, memo) {
    const e0 = entries[0] || null, l0 = links[0] || null, n = entries.length || links.length;
    const m0 = !e0 && !l0 ? String(memo || '').split('\n').map(x => x.trim()).find(Boolean) || '메모' : '';   // v7.2 링크 없는 글
    const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
    const title = m0 ? (m0.length > 40 ? m0.slice(0, 39) + '…' : m0) : e0 ? (n > 1 ? `영상 ${n}개` : (e0.title || YTL.url(e0).replace(/^https?:\/\/(www\.)?/, ''))) : (n > 1 ? `링크 ${n}개` : (l0.title || host(l0.url) || l0.url));
    const sub = m0 ? '메모' : e0 ? (n > 1 ? (e0.title ? `‘${e0.title}’ 밖 ${n - 1}개` : '유튜브') : (e0.kind === 'playlist' ? '유튜브 재생목록' : '유튜브 영상')) : (n > 1 ? (l0.title || host(l0.url)) + ` 밖 ${n - 1}개` : (l0.title ? host(l0.url) : '링크'));
    const th = e0 && e0.kind !== 'playlist' && /^[\w-]{11}$/.test(e0.vid) ? `<img src="https://i.ytimg.com/vi/${esc(e0.vid)}/mqdefault.jpg" alt="" draggable="false">` : ic(e0 ? 'play' : m0 ? 'type' : 'clip');
    const body = `<div class="vb-shwhat"><span class="vb-shth">${th}</span><span class="vb-shwt"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></div>
      <div class="vb-shq1">
        <button type="button" class="vb-shopt" data-go="mine"><span class="vb-shoi">${Icons.svg('drawer', 'ic')}</span><span class="vb-shot"><b>쓰던 영상함에 담기</b><small>PC에서 쓰던 영상함이 있어요</small></span>${ic('chevron')}</button>
        <button type="button" class="vb-shopt" data-go="here"><span class="vb-shoi">${ic('plus')}</span><span class="vb-shot"><b>새 영상함에 담기</b><small>영상함을 처음 써요</small></span>${ic('chevron')}</button>
      </div>
      <div class="vb-shq2" hidden>
        <div class="field"><label for="vb-shlink">쓰던 영상함의 링크</label>
          <div class="vb-shin"><input id="vb-shlink" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://…#b=…"><button type="button" class="ibtn" data-paste>${ic('paste')}<span>붙여넣기</span></button></div>
          <span class="hint" data-hint>PC 영상함의 톱니 › ‘이 영상함 링크 복사’로 받은 주소예요.</span></div>
        <p class="vb-shtip">${ic('phone')}<span><b>더 쉬운 길</b> — PC 영상함의 톱니 › ‘폰에서 바로 담기’에 뜨는 QR을 이 폰 카메라로 비추면 붙여넣을 것 없이 이어져요. 그 뒤 한 번 더 공유하면 돼요.</span></p>
      </div>`;
    let out = null;
    return U.dialog({ title: '어느 영상함에 담을까요?', text: '이 기기에서는 영상함을 처음 열었어요.', cls: 'vb-shq', focus: false, body, cancel: '담지 않기', ok: '그 영상함에 담기',
      onMount: (d, done) => {
        const v1 = $('.vb-shq1', d), v2 = $('.vb-shq2', d), inp = $('#vb-shlink', d), hint = $('[data-hint]', d), ft = $('.dlg-ft', d);
        const ok0 = $('.ibtn.primary', ft), cancel = ok0.previousElementSibling; ok0.hidden = true;   // 작가 창의 ‘확인’은 누르면 바로 닫히므로(링크를 살펴야 함) 제 단추를 둔다
        const back = el(`<button type="button" class="ibtn vb-shback" hidden>${ic('back')}<span>뒤로</span></button>`); ft.insertBefore(back, ft.firstChild);
        const go = el('<button type="button" class="ibtn primary" data-move hidden>그 영상함에 담기</button>'); ft.appendChild(go);
        const view = two => { v1.hidden = two; v2.hidden = !two; back.hidden = !two; go.hidden = !two; cancel.hidden = two; if (two && !matchMedia('(pointer:coarse)').matches) setTimeout(() => inp.focus(), 30); };
        const bad = msg => { hint.textContent = msg; hint.classList.add('vb-bad'); inp.classList.remove('vb-shake'); void inp.offsetWidth; inp.classList.add('vb-shake'); };
        const move = () => {
          const m = ID.exec(String(inp.value || '')); const id = m && m[1];
          if (!id || typeof FB === 'undefined' || !FB.okId(id)) { bad(inp.value.trim() ? '영상함 링크가 아니에요 — 주소 끝에 #b=… 가 있어야 해요' : '링크를 붙여넣어 주세요 — 주소 끝에 #b=… 가 있는 주소예요'); return; }
          if (id === FB.boxId) { out = 'here'; done(true); return; }
          out = 'moving'; done(true); keep(); FB.switchTo(id);
        };
        $$('.vb-shopt', d).forEach(b => b.addEventListener('click', () => { if (b.dataset.go === 'here') { out = 'here'; done(true); } else view(true); }));
        back.addEventListener('click', () => view(false));
        go.addEventListener('click', move);
        inp.addEventListener('input', () => { if (hint.classList.contains('vb-bad')) { hint.classList.remove('vb-bad'); hint.textContent = 'PC 영상함의 톱니 › ‘이 영상함 링크 복사’로 받은 주소예요.'; } });
        $('[data-paste]', d).addEventListener('click', async () => {
          let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) { t = ''; }
          if (t && t.trim()) { inp.value = t.trim(); inp.dispatchEvent(new Event('input', { bubbles: true })); if (ID.test(inp.value)) move(); else bad('붙여넣은 것이 영상함 링크가 아니에요 — 주소 끝에 #b=… 가 있어야 해요'); }
          else { inp.focus(); U.toast('칸을 길게 눌러 ‘붙여넣기’를 골라 주세요', 3200); }
        });
        d.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || (ev.target && ev.target.tagName === 'BUTTON')) return; ev.preventDefault(); ev.stopPropagation(); if (!v2.hidden) move(); });   // Enter는 링크 살피기(작가 창의 Enter = 닫기를 막음 · 단추 위의 Enter는 그 단추)
      } }).then(() => out);
  }

  /* ---------- 톱니 › 폰에서 바로 담기 — 이어 놓는 법(한 장에 한 걸음) ---------- */
  // 그림: 폰 화면을 모양만 그린 것(누를 곳에 테라코타 테) — viewBox 300×176 · 색은 vbox.css .vb-shart(토큰)
  const TOP = '<rect class="a-p" x="70" y="12" width="160" height="230" rx="20"/>', BOT = '<rect class="a-p" x="70" y="-66" width="160" height="230" rx="20"/>';
  const side = t => `<text class="a-t3" x="62" y="30" text-anchor="end">${t}</text>`;   // 어느 앱 화면인지(폰 왼쪽 바깥)
  const num = (n, x, y) => `<circle class="a-nb" cx="${x}" cy="${y}" r="7.5"/><text class="a-nt" x="${x}" y="${y + 3.2}" text-anchor="middle">${n}</text>`;
  const DRAWER = (x, y, s) => `<rect class="a-c" x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * .26}"/><g class="a-ia" transform="translate(${x + s * .19} ${y + s * .19}) scale(${s * .62 / 24})"><rect x="4" y="4.5" width="16" height="15" rx="2"/><path d="M4 12h16M10 8.3h4M10 15.8h4"/></g>`;   // 영상함 아이콘(icon.svg와 같은 서랍)
  const ART = {
    install: `${TOP}${side('크롬')}<rect class="a-b" x="80" y="26" width="112" height="20" rx="10"/><text class="a-t3" x="90" y="39.5">…/yeongsangham</text>
      <circle class="a-h" cx="208" cy="36" r="11"/><circle class="a-dk" cx="208" cy="31" r="1.5"/><circle class="a-dk" cx="208" cy="36" r="1.5"/><circle class="a-dk" cx="208" cy="41" r="1.5"/>${num(1, 222, 22)}
      <rect class="a-c a-sh" x="108" y="54" width="112" height="100" rx="9"/><text class="a-t2" x="120" y="74">새 탭</text><text class="a-t2" x="120" y="94">북마크</text>
      <rect class="a-h" x="113" y="102" width="102" height="21" rx="7"/><text class="a-ht" x="120" y="116.5">홈 화면에 추가</text>${num(2, 216, 101)}<text class="a-t2" x="120" y="140">설정</text>`,
    ytshare: `${TOP}${side('유튜브 앱')}<rect class="a-k" x="78" y="22" width="144" height="81" rx="4"/><path class="a-kw" d="M143 52v21l17-10.5z"/>
      <rect class="a-b2" x="84" y="112" width="112" height="7" rx="3.5"/><rect class="a-b" x="84" y="124" width="70" height="6" rx="3"/>
      <rect class="a-b" x="84" y="140" width="34" height="20" rx="10"/><text class="a-t3" x="101" y="153.5" text-anchor="middle">좋아요</text>
      <rect class="a-h" x="123" y="140" width="44" height="20" rx="10"/><path class="a-ih" d="M131 153c1-4.5 4-6.5 8-6.5v-3l5 4.8-5 4.8v-3c-3.4 0-6 .8-8 2.9z"/><text class="a-ht" x="155" y="153.5" text-anchor="middle">공유</text>
      <rect class="a-b" x="172" y="140" width="34" height="20" rx="10"/><text class="a-t3" x="189" y="153.5" text-anchor="middle">저장</text>`,
    sheet: `${BOT}${side('유튜브 앱')}<rect class="a-dim" x="71" y="-10" width="158" height="62"/><path class="a-c" d="M78 164V62a10 10 0 0 1 10-10h124a10 10 0 0 1 10 10v102"/><rect class="a-b2" x="139" y="58" width="22" height="3" rx="1.5"/>
      <text x="88" y="78">공유</text>
      <circle class="a-b" cx="96" cy="104" r="13"/><text class="a-t3" x="96" y="132" text-anchor="middle">메시지</text>
      <circle class="a-b" cx="132" cy="104" r="13"/><text class="a-t3" x="132" y="132" text-anchor="middle">메일</text>
      <rect class="a-h" x="149" y="84" width="38" height="56" rx="9"/>${DRAWER(155, 91, 26)}<text class="a-ht" x="168" y="132" text-anchor="middle">영상함</text>
      <circle class="a-b" cx="204" cy="104" r="13"/><circle class="a-dk" cx="199" cy="104" r="1.4"/><circle class="a-dk" cx="204" cy="104" r="1.4"/><circle class="a-dk" cx="209" cy="104" r="1.4"/><text class="a-t3" x="204" y="132" text-anchor="middle">더보기</text>`,
    done: `${TOP}${side('영상함')}<text class="a-tt" x="86" y="38">영상함</text>${DRAWER(196, 24, 18)}<path class="a-l" d="M78 48h144"/>
      <text class="a-t2" x="86" y="64">상자</text><text class="a-t3" x="214" y="64" text-anchor="end">3개</text>
      <rect class="a-h" x="81" y="71" width="138" height="30" rx="7"/><rect class="a-k" x="85" y="75" width="38" height="22" rx="3"/><path class="a-kw" d="M101 81.5v9l7-4.5z"/><rect class="a-b2" x="129" y="79" width="78" height="6" rx="3"/><rect class="a-b" x="129" y="90" width="48" height="5" rx="2.5"/>
      <rect class="a-b" x="85" y="107" width="38" height="22" rx="3"/><rect class="a-b" x="129" y="111" width="70" height="6" rx="3"/><rect class="a-b" x="129" y="122" width="40" height="5" rx="2.5"/>
      <rect class="a-dk" x="84" y="142" width="132" height="22" rx="11"/><text class="a-kt" x="150" y="156.5" text-anchor="middle">영상 1개를 상자에 담았어요</text>`,
    iplus: `${TOP}${side('단축어 앱')}<text class="a-tt" x="86" y="52">단축어</text><circle class="a-h" cx="208" cy="34" r="11"/><path class="a-ih a-s" d="M208 28.5v11M202.5 34h11"/>
      <rect class="a-b" x="82" y="64" width="64" height="42" rx="10"/><rect class="a-b" x="154" y="64" width="64" height="42" rx="10"/><rect class="a-b" x="82" y="114" width="64" height="42" rx="10"/><rect class="a-b" x="154" y="114" width="64" height="42" rx="10"/>
      <rect class="a-b2" x="90" y="90" width="34" height="5" rx="2.5"/><rect class="a-b2" x="162" y="90" width="40" height="5" rx="2.5"/><rect class="a-b2" x="90" y="140" width="40" height="5" rx="2.5"/><rect class="a-b2" x="162" y="140" width="30" height="5" rx="2.5"/>`,
    iname: `${TOP}${side('단축어 앱')}<rect class="a-h" x="100" y="24" width="100" height="20" rx="10"/><text class="a-ht" x="146" y="38" text-anchor="middle">새로운 단축어</text><path class="a-ih a-s" d="M184 32.5l3.5 3.5 3.5-3.5"/>${num(1, 204, 22)}
      <rect class="a-c a-sh" x="94" y="50" width="112" height="62" rx="9"/><rect class="a-h" x="99" y="55" width="102" height="20" rx="7"/><text class="a-ht" x="107" y="69">이름 변경</text>${num(2, 202, 54)}<text class="a-t2" x="107" y="88">아이콘 선택</text><text class="a-t2" x="107" y="104">복제</text>
      <rect class="a-b" x="84" y="124" width="132" height="24" rx="8"/><text x="94" y="140">영상함에 담기</text><path class="a-dkl" d="M154.5 130v12"/>`,
    itoggle: `${BOT}${side('단축어 앱')}<rect class="a-c" x="78" y="10" width="144" height="104" rx="10"/><text class="a-t3" x="150" y="27" text-anchor="middle">세부사항</text>
      <text class="a-t2" x="88" y="50">홈 화면에 추가</text><path class="a-l" d="M88 58h124"/>
      <rect class="a-h" x="82" y="62" width="136" height="24" rx="7"/><text class="a-ht" x="88" y="78">공유 시트에서 보기</text><rect class="a-on" x="188" y="67" width="24" height="14" rx="7"/><circle class="a-kw" cx="205" cy="74" r="5.2"/>${num(2, 219, 61)}
      <path class="a-l" d="M88 90h124"/><text class="a-t2" x="88" y="105">Apple Watch에 표시</text><rect class="a-b2" x="188" y="94" width="24" height="14" rx="7"/><circle class="a-kw" cx="195" cy="101" r="5.2"/>
      <path class="a-l" d="M78 126h144"/><path class="a-is" d="M100 142c-4-1.5-4-6.5 0-8M97 136.5l3-2.5 2.5 3"/><path class="a-is" d="M124 142c4-1.5 4-6.5 0-8M127 136.5l-3-2.5-2.5 3"/>
      <circle class="a-h" cx="150" cy="140" r="11"/><circle class="a-ih a-s" cx="150" cy="140" r="6.5"/><path class="a-ih a-s" d="M150 139.5v4M150 136.6v.2"/>${num(1, 164, 128)}<path class="a-is" d="M196 134.5v11l9-5.5z"/>`,
    iaction: `${BOT}${side('단축어 앱')}<rect class="a-c" x="78" y="-4" width="144" height="92" rx="10"/><text class="a-t3" x="88" y="14">Safari</text>
      <rect class="a-h" x="82" y="22" width="136" height="28" rx="8"/><rect class="a-ac" x="88" y="27" width="18" height="18" rx="5"/><path class="a-ih a-w" d="M93.5 39.5l7-7M96.5 32.5h4v4"/><text class="a-ht" x="114" y="40">URL 열기</text>${num(2, 219, 21)}
      <rect class="a-b" x="88" y="58" width="18" height="18" rx="5"/><text class="a-t2" x="114" y="71">웹 페이지 보기</text>
      <rect class="a-h" x="82" y="98" width="136" height="24" rx="9"/><circle class="a-ih a-s" cx="96" cy="109" r="4"/><path class="a-ih a-s" d="M99 112l3.5 3.5"/><text x="108" y="114">URL</text><path class="a-dkl" d="M129.5 104v12"/>${num(1, 219, 97)}
      <rect class="a-b" x="78" y="130" width="144" height="34"/><rect class="a-c" x="84" y="136" width="14" height="16" rx="3"/><rect class="a-c" x="102" y="136" width="14" height="16" rx="3"/><rect class="a-c" x="120" y="136" width="14" height="16" rx="3"/><rect class="a-c" x="138" y="136" width="14" height="16" rx="3"/><rect class="a-c" x="156" y="136" width="14" height="16" rx="3"/><rect class="a-c" x="174" y="136" width="14" height="16" rx="3"/><rect class="a-c" x="192" y="136" width="14" height="16" rx="3"/>`,
    iurl: `${BOT}${side('단축어 앱')}<text class="a-t3" x="214" y="8" text-anchor="end">완료</text><rect class="a-c" x="80" y="16" width="140" height="56" rx="10"/><rect class="a-ac" x="88" y="24" width="18" height="18" rx="5"/><path class="a-ih a-w" d="M93.5 36.5l7-7M96.5 29.5h4v4"/><text class="a-t2" x="112" y="37">URL 열기</text>
      <rect class="a-tk" x="97" y="48" width="68" height="17" rx="5"/><text class="a-t2 a-sm" x="102" y="60">…#b=…&amp;add=</text>${num(1, 88, 56.5)}
      <rect class="a-h" x="167" y="48" width="49" height="17" rx="8.5"/><text class="a-ht a-sm" x="191.5" y="60" text-anchor="middle">단축어 입력</text>
      <rect class="a-b" x="78" y="84" width="144" height="22"/><rect class="a-c" x="80" y="88" width="44" height="14" rx="7"/><text class="a-t3 a-sm" x="102" y="98" text-anchor="middle">변수 선택</text>
      <rect class="a-h" x="127" y="87" width="50" height="16" rx="8"/><text class="a-ht a-sm" x="152" y="98" text-anchor="middle">단축어 입력</text>${num(2, 178, 84)}<rect class="a-c" x="180" y="88" width="40" height="14" rx="7"/><text class="a-t3 a-sm" x="200" y="98" text-anchor="middle">클립보드</text>
      <rect class="a-b" x="78" y="106" width="144" height="58"/><g class="a-keys"><rect x="83" y="112" width="12" height="15" rx="3"/><rect x="98" y="112" width="12" height="15" rx="3"/><rect x="113" y="112" width="12" height="15" rx="3"/><rect x="128" y="112" width="12" height="15" rx="3"/><rect x="143" y="112" width="12" height="15" rx="3"/><rect x="158" y="112" width="12" height="15" rx="3"/><rect x="173" y="112" width="12" height="15" rx="3"/><rect x="188" y="112" width="12" height="15" rx="3"/><rect x="203" y="112" width="12" height="15" rx="3"/>
        <rect x="90" y="131" width="12" height="15" rx="3"/><rect x="105" y="131" width="12" height="15" rx="3"/><rect x="120" y="131" width="12" height="15" rx="3"/><rect x="135" y="131" width="12" height="15" rx="3"/><rect x="150" y="131" width="12" height="15" rx="3"/><rect x="165" y="131" width="12" height="15" rx="3"/><rect x="180" y="131" width="12" height="15" rx="3"/><rect x="195" y="131" width="12" height="15" rx="3"/></g>`,
    ishare: `${BOT}${side('유튜브 앱')}<rect class="a-dim" x="71" y="-10" width="158" height="30"/><path class="a-c" d="M78 164V22a10 10 0 0 1 10-10h124a10 10 0 0 1 10 10v142"/><rect class="a-b2" x="139" y="18" width="22" height="3" rx="1.5"/>
      <circle class="a-b" cx="98" cy="42" r="11"/><circle class="a-b" cx="128" cy="42" r="11"/><circle class="a-b" cx="158" cy="42" r="11"/><circle class="a-b" cx="188" cy="42" r="11"/>
      <rect class="a-c" x="84" y="72" width="132" height="86" rx="9"/><text class="a-t2" x="94" y="90">복사</text><path class="a-l" d="M94 98h112"/><text class="a-t2" x="94" y="114">읽기 목록에 추가</text><path class="a-l" d="M94 122h112"/>
      <rect class="a-h" x="88" y="125" width="124" height="24" rx="7"/><text class="a-ht" x="94" y="141">영상함에 담기</text>${DRAWER(190, 128, 18)}`
  };
  const art = (k, label) => `<div class="vb-shart"><svg viewBox="0 0 300 176" role="img" aria-label="${esc(label)}">${ART[k]}</svg></div>`;

  // QR — 작은 QR 도서관(js/lib/qrcode.js · Kazuhiko Arase · MIT)을 처음 쓸 때 불러와 SVG로 그림(검은 네모 · 흰 바탕 — 어두운 테마에서도 그대로: 카메라가 읽어야 함)
  let qrLoad = null;
  function qrReady() {
    if (typeof qrcode !== 'undefined') return Promise.resolve(true);
    if (qrLoad) return qrLoad;
    const me = $('script[src*="js/share.js"]'); const src = me ? me.getAttribute('src') : ''; const q = src.includes('?') ? src.slice(src.indexOf('?')) : '';
    qrLoad = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'js/lib/qrcode.js' + q; s.onload = () => res(true); s.onerror = () => { qrLoad = null; rej(new Error('QR')); }; document.head.appendChild(s); });
    return qrLoad;
  }
  function qrSvg(text) {
    const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(), pad = 4; let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + pad} ${y + pad}h1v1h-1z`;
    return `<svg viewBox="0 0 ${n + pad * 2} ${n + pad * 2}" shape-rendering="crispEdges" role="img" aria-label="이 영상함을 폰에서 여는 QR"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
  }

  function setup() {
    const base = typeof FB !== 'undefined' ? FB.link() : location.origin + location.pathname;
    const addr = base + '&add=', link = base + '&setup=1';
    const ua = navigator.userAgent || '';
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), and = /Android/.test(ua);
    const dev = ios ? 'ios' : and ? 'and' : 'pc';
    const chrome = and && /Chrome\//.test(ua) && !/SamsungBrowser|EdgA|OPR\/|Whale|NAVER|KAKAOTALK|Firefox|; wv\)/.test(ua);
    const inApp = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\//.test(ua);
    const st = { os: dev === 'ios' ? 'ios' : 'and', i: 0 };
    const copy = async (text, okMsg, ta) => {
      let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = false; }
      if (ok) U.toast(okMsg, 3600); else if (ta) { ta.focus(); ta.select(); U.toast('글이 골라졌어요 — 길게 눌러 ‘복사’', 3600); } else U.toast('복사하지 못했어요 — 주소를 길게 눌러 복사해 주세요', 3600);
      return ok;
    };
    const App_ = typeof App !== 'undefined' ? App : null;
    // 걸음들 — t: 한 문장 · d: 덧말 · art: 그림 · more(box): 그 장의 단추
    const QR = { k: 'qr', t: '폰 카메라로 이 QR을 비추세요', d: '폰마다 처음 한 번만 이어 두면 돼요. 그 뒤로는 유튜브 앱에서 ‘공유’만 누르면 이 영상함 상자에 들어와요.' };
    const DONE = os => ({ k: 'done', art: 'done', al: '영상함이 열리고 상자 맨 위에 새 줄이 반짝이는 그림', t: os === 'ios' ? '사파리로 영상함이 열리고 상자에 담겨요' : '영상함이 열리고 상자에 담겨요', d: '방금 담은 줄이 반짝여요. 이미 있는 영상은 다시 담지 않고, 유튜브가 아닌 주소 · 글도 상자에 담겨요.' });
    const STEPS = {
      and: [
        { k: 'install', art: 'install', al: '크롬 오른쪽 위 점 세 개를 누르고 ‘홈 화면에 추가’를 누르는 그림', t: '이 폰에 영상함을 앱으로 설치해요', d: '크롬 오른쪽 위 ⋮ → ‘홈 화면에 추가’ → ‘설치’. 홈 화면에 영상함 아이콘이 생겨요.' },
        { k: 'ytshare', art: 'ytshare', al: '유튜브 영상 아래 ‘공유’ 단추 그림', t: '유튜브 앱에서 영상 아래 ‘공유’를 눌러요', d: '담고 싶은 영상을 보다가 누르면 돼요. 쇼츠 · 재생목록도 같아요.' },
        { k: 'sheet', art: 'sheet', al: '공유 목록에서 ‘영상함’을 고르는 그림', t: '목록에서 ‘영상함’을 골라요', d: '안 보이면 목록을 옆으로 넘기거나 ‘더보기’ 안에서 찾아요.' },
        DONE('and')
      ],
      ios: [
        { k: 'addr', t: '먼저 이 주소를 복사해요', d: '조금 뒤 단축어에 붙여넣을 주소예요.' },
        { k: 'iplus', art: 'iplus', al: '단축어 앱 오른쪽 위 ＋ 그림', t: '‘단축어’ 앱을 열고 오른쪽 위 ＋를 눌러요', d: '아이폰에 처음부터 들어 있는 앱이에요. 안 보이면 홈 화면을 아래로 쓸어 ‘단축어’를 찾아요.' },
        { k: 'iname', art: 'iname', al: '맨 위 이름을 눌러 ‘이름 변경’을 고르는 그림', t: '맨 위 이름을 눌러 ‘영상함에 담기’로 바꿔요', d: '이름 옆 ⌄ → ‘이름 변경’. 이 이름이 유튜브의 공유 목록에 그대로 보여요.' },
        { k: 'itoggle', art: 'itoggle', al: '아래 ⓘ를 누르고 ‘공유 시트에서 보기’를 켜는 그림', t: '아래 ⓘ를 눌러 ‘공유 시트에서 보기’를 켜요', d: '켜 두어야 유튜브의 공유 목록에 나타나요. 켠 뒤 ‘완료’로 돌아와요.' },
        { k: 'iaction', art: 'iaction', al: '동작 검색 칸에 URL을 치고 ‘URL 열기’를 고르는 그림', t: '‘동작 검색’에서 ‘URL 열기’를 찾아 넣어요', d: '화면 아래 ‘동작 검색’ 칸에 URL이라고 치면 나와요.' },
        { k: 'iurl', art: 'iurl', al: 'URL 열기 동작에 주소를 붙여넣고 ‘단축어 입력’을 이어 붙인 그림', t: '주소를 붙여넣고 ‘단축어 입력’을 이어 붙여요', d: '‘URL 열기’의 파란 글자를 누르고 → 있던 것은 지우고 → 복사한 주소 붙여넣기 → 키보드 바로 위 ‘단축어 입력’ → 오른쪽 위 ‘완료’.' },
        { k: 'ishare', art: 'ishare', al: '공유 목록에서 ‘영상함에 담기’를 고르는 그림', t: '유튜브 앱에서 ‘공유’ → ‘더보기’ → ‘영상함에 담기’', d: '처음 한 번 ‘허용할까요?’가 뜨면 ‘항상 허용’을 골라요.' },
        DONE('ios')
      ]
    };
    const pages = () => (dev === 'pc' ? [QR] : []).concat(STEPS[st.os]);
    const body = `<div class="vb-shw"><div class="chips-f vb-shseg" role="radiogroup" aria-label="폰"><button type="button" role="radio" data-os="and">안드로이드</button><button type="button" role="radio" data-os="ios">아이폰 · 아이패드</button></div><div class="vb-shpg" aria-live="polite"></div></div>`;
    let onPrompt = null;
    return U.dialog({ title: '폰에서 바로 담기', text: '유튜브 앱에서 ‘공유’ 한 번으로 이 영상함 상자에 담아요.', cls: 'vb-shd', body, cancel: false, ok: '닫기', focus: false,
      onMount: (d, done) => {
        const seg = $('.vb-shseg', d), pg = $('.vb-shpg', d), ft = $('.dlg-ft', d), ok = $('.ibtn.primary', ft);
        const dots = el('<span class="vb-shdots" aria-hidden="true"></span>'); ft.insertBefore(dots, ft.firstChild);
        const prev = el(`<button type="button" class="ibtn vb-shprev">${ic('back')}<span>이전</span></button>`), next = el(`<button type="button" class="ibtn primary vb-shnext"><span>다음</span>${ic('fwd')}</button>`);
        ft.insertBefore(prev, ok); ft.insertBefore(next, ok);
        const go = i => { const n = pages().length; st.i = Math.max(0, Math.min(n - 1, i)); paint(); };
        // 그 장의 단추들
        const more = {
          qr: box => {
            const q = $('.vb-shqr', box);
            qrReady().then(() => { if (q.isConnected) q.innerHTML = qrSvg(link); }, () => { if (q.isConnected) q.innerHTML = '<span class="vb-shqrx">QR을 그리지 못했어요 — 아래 ‘링크 복사’로 보내 주세요</span>'; });
            $('[data-copylink]', box).addEventListener('click', () => copy(link, '링크를 복사했어요 — 폰으로 보내 열면 같은 안내가 떠요'));
          },
          install: box => {
            const b = $('[data-install]', box); if (!b) return;
            b.addEventListener('click', async () => { const r = App_ && App_.install ? await App_.install() : null; if (r === 'accepted') { U.toast('설치했어요 — 홈 화면에 영상함 아이콘이 생겨요', 3600); go(st.i + 1); } else if (r === null) U.toast('설치 창을 열지 못했어요 — 크롬 ⋮ › ‘홈 화면에 추가’로 해 주세요', 4200); });
          },
          addr: box => { const ta = $('textarea', box); $('[data-copy]', box).addEventListener('click', () => copy(addr, '주소를 복사했어요 — 단축어의 ‘URL 열기’에 붙여넣어요', ta)); }
        };
        function pageHtml(p, n, total) {
          const no = p.k === 'qr' ? '<span class="vb-shno">PC에서</span>' : `<span class="vb-shno">${n} / ${total}</span>`;
          let top = '', extra = '', d2 = p.d;
          if (p.k === 'qr') top = `<div class="vb-shqrw"><div class="vb-shqr" aria-busy="true"></div><div class="vb-shqrt"><ol><li>폰 <b>카메라</b>를 켜고 QR을 비춰요.</li><li>뜨는 주소를 누르면 폰에서 영상함이 열려요.</li><li>폰 화면의 안내를 따라 해요.</li></ol><button type="button" class="ibtn" data-copylink>${ic('copy')}<span>QR 대신 링크 복사</span></button></div></div>`;
          else if (p.k === 'addr') top = `<div class="vb-shaddr"><div class="vb-code"><textarea readonly spellcheck="false" rows="3" aria-label="단축어에 넣을 주소">${esc(addr)}</textarea></div><button type="button" class="ibtn primary" data-copy>${ic('copy')}<span>주소 복사</span></button></div>`;
          else top = art(p.art, p.al);
          if (p.k === 'install') {
            const sa = App_ && App_.standalone, can = dev === 'and' && App_ && App_.canInstall;
            if (dev === 'and' && sa) d2 = '이미 앱으로 열려 있어요 — 다음으로 넘어가요.';
            else if (can) { extra = `<button type="button" class="ibtn primary vb-shbig" data-install>${ic('download')}<span>이 폰에 설치하기</span></button>`; d2 = '단추를 누르고 ‘설치’를 고르면 홈 화면에 영상함 아이콘이 생겨요. 단추가 안 되면 크롬 ⋮ → ‘홈 화면에 추가’ → ‘설치’.'; }
            if (dev === 'and' && !chrome && !sa) extra += `<p class="vb-shnote vb-warn">${inApp ? '다른 앱 안에서 열렸어요 — ' : ''}<b>크롬</b>에서 열어야 공유 목록에 떠요. 이 화면의 주소를 복사해 크롬 주소창에 붙여넣어 주세요.</p>`;
            extra += '<p class="vb-shnote">전에 설치해 둔 영상함 앱이 있으면 지우고 다시 설치해 주세요 — 그래야 공유 목록에 바로 떠요.</p>';
          }
          if (p.k === 'addr' && dev === 'pc') extra = '<p class="vb-shnote">이 걸음은 폰에서 해요 — 폰 화면의 ‘주소 복사’를 누르세요.</p>';
          if (p.k === 'iurl') extra = '<p class="vb-shnote">화면의 말은 iOS 판에 따라 조금 달라요.</p>';
          if (p.k === 'qr') extra = '<p class="vb-shnote">‘다음’을 누르면 폰에서 할 일을 여기서 미리 볼 수 있어요.</p>';
          return `${top}<div class="vb-shtx">${no}<h4>${esc(p.t)}</h4><p>${esc(d2)}</p>${extra}</div>`;
        }
        function paint() {
          const list = pages(), p = list[st.i], steps = STEPS[st.os].length, off = dev === 'pc' ? 1 : 0;
          seg.hidden = p.k === 'qr';
          $$('button', seg).forEach(b => { const on = b.dataset.os === st.os; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
          pg.dataset.k = p.k; pg.innerHTML = pageHtml(p, st.i - off + 1, steps); if (more[p.k]) more[p.k](pg);
          dots.innerHTML = list.map((x, k) => `<i class="${k === st.i ? 'on' : ''}"></i>`).join('');
          const last = st.i === list.length - 1;
          prev.hidden = st.i === 0; next.hidden = last; ok.hidden = !last; ok.textContent = '다 됐어요';
          const b0 = $('.dlg-b', d); if (b0) b0.scrollTop = 0;
        }
        $$('button', seg).forEach(b => b.addEventListener('click', () => { if (st.os === b.dataset.os) return; st.os = b.dataset.os; st.i = dev === 'pc' ? 1 : 0; paint(); }));
        prev.addEventListener('click', () => go(st.i - 1)); next.addEventListener('click', () => go(st.i + 1));
        d.addEventListener('keydown', ev => {
          if (ev.target && /^(INPUT|TEXTAREA)$/.test(ev.target.tagName)) return;
          const last = st.i === pages().length - 1;
          if (ev.key === 'ArrowRight' && !last) { ev.preventDefault(); go(st.i + 1); }
          else if (ev.key === 'ArrowLeft' && st.i > 0) { ev.preventDefault(); go(st.i - 1); }
          else if (ev.key === 'Enter' && !last && !(ev.target && ev.target.tagName === 'BUTTON')) { ev.preventDefault(); ev.stopPropagation(); go(st.i + 1); }   // Enter = 다음(작가 창의 Enter = 닫기는 마지막 장에서만)
        });
        onPrompt = () => { if (d.isConnected && pg.dataset.k === 'install') paint(); };   // 설치할 수 있게 되면(브라우저가 조금 늦게 알려 줌) 그 장에 단추가 생김
        window.addEventListener('vb-installable', onPrompt);
        paint();
      } }).then(v => { if (onPrompt) window.removeEventListener('vb-installable', onPrompt); return v; });
  }
  return { take, has, flush, arrive, setup, putLinks, linksPlan, linksPut, whereName, goLink, get wantsSetup() { return wants(); }, get pending() { return pend ? pend.text : null; } };
})();
