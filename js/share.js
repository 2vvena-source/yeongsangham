/* ============================================================
   share.js · v4.7 폰에서 바로 담기(작가가 고른 추천 ★3)
     · 안드로이드: 크롬에서 설치한 영상함 앱이 유튜브 앱 ‘공유’ 목록에 ‘영상함’으로 선다 — manifest share_target(GET ./?st=제목&sx=글&su=주소)
     · 아이폰 · 아이패드: 사파리는 공유를 받지 못하니 단축어 ‘영상함에 담기’가 https://…/#b=열쇠&add=<공유한 것> 을 연다(add=는 늘 맨 끝 — 뒤는 통째로 공유한 것)
     → 영상함이 열리고 저장소를 다 읽은 뒤(이미 있는 영상을 알아보게) 상자에 담는다(Box.ingest — 이미 있는 영상은 새로 담지 않음 · 재생목록은 펼침)
       · 상자를 열고 새 줄을 반짝 · 주소창의 공유 글은 지운다(새로고침해도 두 번 담기지 않게)
     · 이 기기에서 처음 연 영상함(새 함)이면 묻는다 — 쓰던 영상함 링크를 붙여넣으면 그 함으로 옮겨 가 담고, 아니면 이 새 함에
     · 유튜브가 아닌 주소만 오면 알림만(물음 ③ ★가)
     · 톱니 › ‘폰에서 바로 담기’ = 만드는 법(안드로이드 · 아이폰) + 단축어에 넣을 주소 복사
   ============================================================ */
Icons.UI.phone = '<rect x="6.5" y="2.5" width="11" height="19" rx="2.2"/><path d="M10.5 18.5h3"/><path d="M12 6.5v6M9.6 10.3 12 12.7l2.4-2.4"/>';   // v4.7 폰에서 담기(작가 icons.js에 없는 이름 — 같은 선 굵기 · 둥근 끝)
const Share = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const SK = 'vbox.share';                 // 아직 담지 못한 공유 — 같은 탭(다른 함으로 옮겨 가며 새로고침해도 남게)
  const KEEP = 30 * 60 * 1000;             // 30분 넘게 못 담은 것은 버림
  const ID = /[#&?]b=([A-Za-z0-9_-]{20,64})/;
  let pend = null, asking = false;
  const load = () => { try { const j = JSON.parse(sessionStorage.getItem(SK) || 'null'); return j && typeof j.text === 'string' && j.text ? j : null; } catch (e) { return null; } };
  const keep = () => { try { if (pend) sessionStorage.setItem(SK, JSON.stringify(pend)); else sessionStorage.removeItem(SK); } catch (e) { /* */ } };
  const dec = s => { const x = String(s || ''); if (!/%[0-9A-Fa-f]{2}/.test(x)) return x; try { return decodeURIComponent(x); } catch (e) { return x; } };

  // 주소에서 공유한 것을 꺼내 두고 주소는 지운다. 부트 맨 앞(함을 정하기 전) · 주소 뒤(#…)가 바뀔 때. → 꺼낸 것이 있으면 true
  function take() {
    const got = []; let search = location.search || '', hash = location.hash || '', changed = false;
    let q = null; try { q = new URLSearchParams(search); } catch (e) { q = null; }
    if (q && ['st', 'sx', 'su'].some(k => q.has(k))) {
      ['st', 'sx', 'su'].forEach(k => { const v = (q.get(k) || '').trim(); if (v) got.push(v); q.delete(k); });
      search = q.toString() ? '?' + q.toString() : ''; changed = true;
    }
    const i = hash.search(/[#&]add=/);
    if (i >= 0) {
      const v = dec(hash.slice(i).replace(/^[#&]add=/, '')).trim(); if (v) got.push(v);
      hash = i === 0 ? '' : hash.slice(0, i); changed = true;
      if (!ID.test(hash) && typeof FB !== 'undefined' && FB.boxId) hash = '#b=' + FB.boxId;   // 이미 열린 창 — 열쇠는 주소에 남긴다(부트 때는 FB.resolve가 붙임)
    }
    if (changed) { try { history.replaceState(history.state, '', location.pathname + search + hash); } catch (e) { /* */ } }
    if (!got.length) return false;
    const old = pend || load(); const text = got.join('\n');
    pend = { text: old && old.text && Date.now() - old.at < KEEP ? old.text + '\n' + text : text, at: Date.now() }; keep();
    return true;
  }
  const has = () => !!(pend || (pend = load()));

  // 담기 — 저장소를 다 읽은 뒤(App.afterSync) · 저장소 없이 열린 뒤 · 이미 열린 창에서 주소 뒤가 바뀐 뒤
  async function flush() {
    if (!has() || asking) return;
    if (Store.mode === 'db' && !Store.synced) return;   // 아직 읽는 중 — afterSync가 다시 부른다
    if (Date.now() - pend.at > KEEP) { pend = null; keep(); return; }
    const text = pend.text, entries = YT.read(text);
    if (!entries.length) { pend = null; keep(); U.toast('유튜브 영상이 아니에요 — 영상함 상자는 유튜브 영상만 담아요(기사 · 사이트 주소는 스크랩존 판에 붙여넣기)', 5200); return; }
    if (Store.fresh) {
      try { sessionStorage.removeItem(SK); } catch (e) { /* */ }   // 묻는 동안은 이 화면에만 — 답 없이 떠나면 남기지 않음(새로고침 뒤 새 함에 저절로 담기지 않게)
      asking = true; let r = null; try { r = await askBox(entries); } finally { asking = false; }
      if (r === 'moving') return;                       // 그 함으로 옮겨 가며 새로고침 — 거기서 담는다
      if (r !== 'here') { pend = null; keep(); U.toast('담지 않았어요'); return; }
    }
    pend = null; keep();
    put(text, entries);
  }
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
  // 새 함에서 받은 공유 — 어느 함에 담을지
  async function askBox(entries) {
    const e0 = entries[0]; const what = entries.length > 1 ? `영상 ${entries.length}개` : (e0.title || YT.url(e0));
    const r = await U.dialog({ title: '어느 영상함에 담을까요?', text: '이 기기에서 영상함을 처음 열었어요. 쓰던 영상함의 링크를 붙여넣으면 그 영상함의 상자에 담아요.', cls: 'vb-shq', focus: false,
      body: `<div class="vb-shwhat">${ic('play')}<span>${esc(what)}</span></div>`,
      fields: [{ id: 'link', label: '영상함 링크', type: 'url', placeholder: 'https://…#b=…', hint: 'PC 영상함의 톱니 › ‘이 영상함 링크 복사’로 받은 주소' }],
      extra: [{ id: 'here', label: '이 새 영상함에 담기' }], ok: '그 영상함에 담기' });
    if (!r) return null;
    if (r.__extra === 'here') return 'here';
    const m = ID.exec(String(r.link || '')); const id = m && m[1];
    if (!id || typeof FB === 'undefined' || !FB.okId(id)) { U.toast('영상함 링크가 아니에요 — 주소 끝에 #b=… 가 있어야 해요', 4200); return askBox(entries); }
    if (id === FB.boxId) return 'here';
    keep(); FB.switchTo(id); return 'moving';
  }

  // 톱니 › 폰에서 바로 담기 — 만드는 법
  function setup() {
    const base = typeof FB !== 'undefined' ? FB.link() : location.origin + location.pathname;
    const addr = base + '&add=';
    const ua = navigator.userAgent || '';
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const body = `<div class="chips-f vb-shseg" role="radiogroup" aria-label="폰">
        <button type="button" data-os="and">안드로이드</button><button type="button" data-os="ios">아이폰 · 아이패드</button></div>
      <div class="vb-shos" data-os="and">
        <ol class="vb-shst">
          <li>폰 <b>크롬</b>에서 이 영상함 링크를 여세요 — PC 톱니 › ‘이 영상함 링크 복사’로 받은 주소.</li>
          <li>⋮ › <b>홈 화면에 추가</b> › <b>설치</b>(‘앱 설치’로 보이기도 해요).</li>
          <li>유튜브 앱에서 영상의 <b>공유</b> › <b>영상함</b> → 영상함이 열리며 상자에 들어와요.</li>
        </ol>
        <p class="vb-shnote">이미 설치해 두었다면, 지우고 다시 설치하면 공유 목록에 바로 떠요.</p>
      </div>
      <div class="vb-shos" data-os="ios">
        <ol class="vb-shst">
          <li><b>단축어</b> 앱 › 오른쪽 위 <b>＋</b> → 맨 위 이름을 <b>영상함에 담기</b>로.</li>
          <li>이름 옆 <b>⌄</b>(또는 아래 <b>ⓘ</b>) › <b>공유 시트에서 보기</b> 켜기.</li>
          <li><b>동작 추가</b> › <b>URL 열기</b> → 파란 <b>URL</b> 자리에 아래 주소를 붙여넣고, 바로 뒤에 키보드 위 <b>단축어 입력</b>을 눌러 이어 붙이기 → 완료.</li>
          <li>유튜브 앱에서 영상의 <b>공유</b> › 목록 끝 <b>더 보기</b> › <b>영상함에 담기</b> → 사파리로 열리며 상자에 들어와요.</li>
        </ol>
        <div class="vb-shaddr"><div class="vb-code"><textarea readonly spellcheck="false" rows="2" aria-label="단축어에 넣을 주소">${esc(addr)}</textarea></div><button type="button" class="ibtn" data-copy>${ic('copy')}<span>주소 복사</span></button></div>
        <p class="vb-shnote">단계 이름은 iOS 판에 따라 조금 달라요.</p>
      </div>`;
    return U.dialog({ title: '폰에서 바로 담기', text: '유튜브 앱의 ‘공유’에서 영상함을 고르면, 이 영상함의 상자에 바로 들어와요.', cls: 'vb-shd', body, cancel: false, ok: '닫기', focus: false,
      onMount: d => {
        const show = os => { $$('.vb-shseg button', d).forEach(b => { b.classList.toggle('on', b.dataset.os === os); b.setAttribute('aria-checked', b.dataset.os === os ? 'true' : 'false'); }); $$('.vb-shos', d).forEach(s => { s.hidden = s.dataset.os !== os; }); };
        $$('.vb-shseg button', d).forEach(b => { b.setAttribute('role', 'radio'); b.addEventListener('click', () => show(b.dataset.os)); });
        show(ios ? 'ios' : 'and');
        const ta = $('.vb-shaddr textarea', d);
        $('[data-copy]', d).addEventListener('click', async () => {
          let ok = false; try { await navigator.clipboard.writeText(addr); ok = true; } catch (e) { ok = false; }
          if (ok) U.toast('주소를 복사했어요 — 단축어의 ‘URL’ 자리에 붙여넣으세요', 3600);
          else { ta.focus(); ta.select(); U.toast('글이 골라졌어요 — 길게 눌러 ‘복사’', 3600); }
        });
      } });
  }
  return { take, has, flush, setup, get pending() { return pend ? pend.text : null; } };
})();
