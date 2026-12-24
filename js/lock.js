/* ============================================================
   lock.js · v9.10 작업존 잠금 — 작가 12/24 12:18 ‘새 존(AI로 작업하는 것 목록) · 기본 화면 외에 다른 차례나 서브게시판 등은 비밀번호를 입력해야 열리게 —
     사이트 공유 중인데 제 작업물은 저만 보고 싶어서 · 다른 탭(존)에는 필요 없음’.
   · 무엇이 가려지나: 작업존('work')에서 ‘누구나 보는 화면’(pub) 표시가 없는 소분류 전부 + pub 소분류 안에서도 pub 표시가 없는 탭.
       새 함의 작업존 = ‘작업 › 첫 화면’ 소분류의 ‘기본’ 탭만 pub — 작가 말의 ‘기본 화면’. 그 밖에 새로 만드는 소분류 · 탭은 잠긴 것으로 시작(메뉴에서 ‘누구나 보게 열어 두기’).
   · 비밀번호: 함의 conf/lock = { s(소금), n(되풀이 수), h(PBKDF2-SHA256 값), at } — 번호 자체는 어디에도 적지 않는다(코드에도 — 저장소가 공개라서. 그래서 처음 한 번 작가가 직접 정함).
       맞게 넣으면 이 기기(브라우저)에 h를 적어 둠(vbox.unlock:<함>) → 열린 채. 번호를 바꾸면 h가 달라져 다른 기기는 다시 잠김. [지금 잠그기]는 이 기기의 표시만 지움.
   · 잠겨 있는 동안(locked): M.catsAll · pagesAll · pagesOf · tabsOf · seen(store.js)이 가려진 것을 빼고 줌 → 차례 · 탭 줄 · 주소 · 옮기기 창 · 찾기 · 타임라인 · 휴지통 · 사전 · 책 고르기에 안 나옴.
       작업존에서는 틀 고치기(소분류 · 대분류 · 탭 더하기 · 이름 · 차례 · 지우기)를 멈춤(frozen) — 가려진 것을 모른 채 지우면 안 되므로. 내보내기 · 가져오기도 열어야 함.
   · 이것은 화면 잠금(가림막)이다: 자료는 같은 함에 그대로 있어, 함 링크를 가진 사람이 개발 도구로 뜯어보는 것까지 막지는 못한다(보고 · 안내에 그대로 적음).
   ============================================================ */
const Lock = (() => {
  const SP = 'work', ITER = 60000;
  const conf = () => (typeof S !== 'undefined' && S.conf && S.conf.lock && S.conf.lock.h ? S.conf.lock : null);
  const has = () => !!conf();
  const key = () => 'vbox.unlock:' + ((typeof Store !== 'undefined' && Store.boxId) || 'local');
  // 이 기기의 ‘열어 둠’ 표시 — 그릴 때마다 여러 번 묻기 때문에 한 번 읽어 간직한다(다른 탭에서 열거나 잠그면 storage 알림으로 따라감)
  let tok, tokKey = null;
  const token = () => { const k = key(); if (tok === undefined || tokKey !== k) { tokKey = k; try { tok = localStorage.getItem(k) || ''; } catch (e) { tok = ''; } } return tok; };
  const opened = () => { const c = conf(); return !c || token() === c.h; };
  // 처음 온 기기(표시 없음)에서 저장소를 다 읽기 전 — 소분류가 잠금 표보다 먼저 도착해 잠깐 비치지 않게, 다 읽을 때까지는 잠긴 것으로 본다
  const unsure = () => typeof Store !== 'undefined' && Store.mode === 'db' && !Store.synced && !conf() && !token();
  const locked = () => (has() && !opened()) || unsure();
  const frozen = () => locked() && M.space() === SP;   // 작업존을 잠긴 채 보는 중 — 틀은 못 고침
  const canHash = () => !!(window.crypto && crypto.subtle && window.TextEncoder);
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  const salt = () => hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  async function hash(code, s, n) {
    const enc = new TextEncoder();
    const k = await crypto.subtle.importKey('raw', enc.encode(String(code)), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(String(s)), iterations: n || ITER }, k, 256));
  }

  /* ---------- 가려지는 것 ---------- */
  const inSp = p => !!p && M.pageSpace(p) === SP;
  const hidPage = p => locked() && inSp(p) && !p.pub;
  const hidTab = t => { if (!t || !locked()) return false; const p = S.pages[t.page]; return inSp(p) && !(p.pub && t.pub); };
  const hidZone = z => !!z && hidTab(S.tabs[z.tab]);
  const hidItem = it => { if (!it || !locked()) return false; const h = !it.zone && it.tarae ? S.items[it.tarae] : it; return !!h && hidZone(S.zones[h.zone]); };   // 타래의 장은 그 타래를 따라
  const hidCat = c => !!c && locked() && M.catSpace(c) === SP && !Object.values(S.pages).some(p => p.cat === c.id && !hidPage(p));   // 보이는 소분류가 하나도 없는 대분류는 이름도 가림
  const hid = (k, x) => (k === 'page' ? hidPage(x) : k === 'tab' ? hidTab(x) : k === 'zone' ? hidZone(x) : k === 'cat' ? hidCat(x) : hidItem(x));
  const pubPage = p => inSp(p) && !!p.pub;
  const pubTab = t => { const p = t && S.pages[t.page]; return pubPage(p) && !!t.pub; };

  /* ---------- 묻는 창 ---------- */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const remember = h => { tok = h; tokKey = key(); try { localStorage.setItem(key(), h); } catch (e) { /* 이 기기에 못 적으면 이번만 */ } };
  const redraw = () => { if (typeof Canvas !== 'undefined') { Canvas.select(null); Canvas.V.lastPage = null; } if (typeof App !== 'undefined') App.render(); };
  window.addEventListener('storage', ev => { if (ev.key && ev.key === key()) { tok = ev.newValue || ''; tokKey = key(); redraw(); } });
  let fails = 0, asking = null;
  // 잠긴 것을 열려고 할 때 — 번호를 묻는다. 맞으면 이 기기에서 열림 → true
  function ask() {
    if (asking) return asking;
    asking = (async () => {
      if (unsure()) return false;   // 아직 저장소를 읽는 중 — 다 읽으면 다시
      if (!has() || opened()) return true;
      if (!canHash()) { U.toast('이 브라우저에서는 잠금을 열 수 없어요 — 주소가 https인지 봐 주세요', 4000); return false; }
      let msg = '';
      for (;;) {
        const v = await U.dialog({ title: '잠긴 곳이에요', cls: 'vb-lkd', text: msg || '작업존의 다른 차례 · 탭은 비밀번호를 넣어야 보여요. 한 번 열면 이 기기에서는 열린 채로 있어요.', ok: '열기', fields: [{ id: 'code', label: '비밀번호', type: 'password', placeholder: '비밀번호' }] });
        if (!v) return false;
        const c = conf(); if (!c) return true;
        const h = await hash(v.code || '', c.s, c.n);
        if (h === c.h) { fails = 0; remember(c.h); redraw(); U.toast('열었어요 — 이 기기에서는 열린 채로 있어요 · 다시 잠그려면 차례의 [잠금]', 4200); return true; }
        fails++; await wait(Math.min(4000, 500 * fails)); msg = '번호가 달라요 — 다시 넣어 주세요.';
      }
    })().finally(() => { asking = null; });
    return asking;
  }
  // 처음 정하기 · 바꾸기
  async function setup(o = {}) {
    if (!canHash()) { U.toast('이 브라우저에서는 잠금을 쓸 수 없어요 — 주소가 https인지 봐 주세요', 4000); return false; }
    if (typeof Store !== 'undefined' && !Store.canWrite) { U.toast('읽기만 되는 링크라 비밀번호를 정할 수 없어요', 3600); return false; }
    if (o.change && has() && !opened()) { if (!(await ask())) return false; }
    let msg = '';
    for (;;) {
      const v = await U.dialog({ title: o.change ? '비밀번호 바꾸기' : '작업존 비밀번호 정하기', cls: 'vb-lkd', text: msg || (o.change ? '새 번호로 바꾸면 다른 기기는 다시 잠겨요(새 번호로 열어요).' : '‘첫 화면’ 말고는 이 번호를 넣어야 보여요. 번호는 어디에도 그대로 적어 두지 않으니 잊지 않게 따로 간직해 주세요.'), ok: o.change ? '바꾸기' : '정하기',
        fields: [{ id: 'a', label: '새 비밀번호', type: 'password', placeholder: '네 글자 이상' }, { id: 'b', label: '한 번 더', type: 'password', placeholder: '같은 번호를 한 번 더' }] });
      if (!v) return false;
      const a = String(v.a || ''), b = String(v.b || '');
      if (a.length < 4) { msg = '네 글자 이상으로 정해 주세요.'; continue; }
      if (a !== b) { msg = '두 칸이 달라요 — 다시 넣어 주세요.'; continue; }
      const s = salt(), h = await hash(a, s, ITER);
      Store.write('conf', 'lock', { id: 'lock', s, n: ITER, h, at: Date.now() });
      remember(h); redraw();
      U.toast(o.change ? '비밀번호를 바꿨어요 — 이 기기는 열린 채, 다른 기기는 새 번호로 열어요' : '비밀번호를 정했어요 — 이 기기는 열린 채예요. 다른 사람 · 다른 기기에는 ‘첫 화면’만 보여요', 5200);
      return true;
    }
  }
  function lockNow() { if (!has()) return; tok = ''; tokKey = key(); try { localStorage.removeItem(key()); } catch (e) { /* */ } redraw(); U.toast('잠갔어요 — 이 기기에서도 번호를 넣어야 열려요', 3200); }
  async function remove() {
    if (!has()) return; if (!opened() && !(await ask())) return;
    const ok = await U.dialog({ title: '잠금 없애기', text: '비밀번호를 없애면 작업존의 모든 차례 · 탭이 이 함 링크를 가진 누구에게나 보여요.', ok: '없애기', danger: true }); if (!ok) return;
    Store.write('conf', 'lock', null); tok = ''; tokKey = key(); try { localStorage.removeItem(key()); } catch (e) { /* */ } redraw(); U.toast('잠금을 없앴어요 — 다시 걸려면 차례의 [잠금 정하기]', 3600);
  }
  // 차례의 [잠금] 타일을 눌렀을 때
  async function menu(x, y) {
    if (!has()) { setup(); return; }
    if (locked()) { ask(); return; }
    const r = await U.menu([{ header: '작업존 잠금 — 이 기기는 열려 있어요' }, { id: 'lock', label: '지금 잠그기', icon: 'lock', hint: '이 기기' }, { id: 'change', label: '비밀번호 바꾸기', icon: 'edit' }, 'sep', { id: 'off', label: '잠금 없애기', icon: 'x', danger: true }], x, y);
    if (r === 'lock') lockNow(); else if (r === 'change') setup({ change: true }); else if (r === 'off') remove();
  }
  // 누구나 보는 화면 표시 켜고 끄기(소분류 · 탭) — 열려 있을 때만
  function togglePub(coll, id) {
    const d = S[coll] && S[coll][id]; if (!d || locked()) return;
    const on = !d.pub, nm = d.name || '';
    tx(on ? `‘${nm}’${eulOf(nm)} 누구나 보게 열어 뒀어요${coll === 'pages' ? ' — 첫 탭만(다른 탭은 탭 메뉴에서)' : ''}` : `‘${nm}’${eulOf(nm)} 잠갔어요 — 비밀번호를 넣어야 보여요`, put => {
      const n = Object.assign({}, S[coll][id]); if (on) n.pub = true; else delete n.pub; put(coll, id, n);
      if (coll === 'pages' && on) { const ts = Object.values(S.tabs).filter(t => t.page === id).sort(M.byOrder); if (ts.length && !ts.some(t => t.pub)) put('tabs', ts[0].id, Object.assign({}, ts[0], { pub: true })); }   // 열어 둔 소분류에 보이는 탭이 하나는 있게
    });
  }
  // 메뉴 줄(소분류 · 탭 메뉴에 끼움) — 작업존이고 잠겨 있지 않을 때만
  const pubRow = (coll, d) => { if (!d || locked()) return null; const p = coll === 'pages' ? d : S.pages[d.page]; if (!inSp(p)) return null; if (coll === 'tabs' && !p.pub) return { id: 'pub', label: '누구나 보게 열어 두기', icon: 'eye', dim: true, hint: '소분류부터' }; return d.pub ? { id: 'pub', label: '잠그기 — 비밀번호로만', icon: 'lock' } : { id: 'pub', label: '누구나 보게 열어 두기', icon: 'eye' }; };
  // 작업존에 처음 들어왔는데 번호가 아직 없으면 한 번 묻는다(이 창을 연 동안 한 번)
  let nudged = false;
  const nkey = () => 'vbox.locknudge:' + ((typeof Store !== 'undefined' && Store.boxId) || 'local');   // ‘나중에’ 하고 닫은 기기에는 다시 묻지 않음(차례의 [잠금 정하기]는 그대로)
  function nudge() {
    if (nudged || has() || M.space() !== SP || !canHash() || (typeof Store !== 'undefined' && (!Store.canWrite || (Store.mode === 'db' && !Store.synced)))) return;
    try { if (localStorage.getItem(nkey())) return; } catch (e) { /* */ }
    nudged = true;
    setTimeout(async () => { if (has() || M.space() !== SP || document.querySelector('.backdrop')) return; const ok = await setup(); if (!ok && !has()) { try { localStorage.setItem(nkey(), '1'); } catch (e) { /* */ } U.toast('나중에 정하려면 차례의 [잠금 정하기]를 눌러요', 3600); } }, 350);
  }
  return { SP, has, opened, locked, frozen, hid, pubPage, pubTab, ask, setup, lockNow, remove, menu, togglePub, pubRow, nudge, _hash: hash };
})();
