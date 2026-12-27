/* ============================================================
   seen.js · 이 영상함을 연 기기(v10.2 — 작가 12/27 22:59 ‘혹시 저나 제친구 말고 누가 또 사이트 들어올 가능성은 없겠죠? 확인할 수 있는 방법이 있을까요?’)
     로그인이 없고 링크가 곧 열쇠라, 누가 들어왔는지 남는 곳이 없었음 → 사이트를 연 기기가 함의 devs 칸에 제 줄을 하나 남긴다:
       devs/{기기 id} = { k: pc · phone · pad, os, br, n?(붙인 이름), first(처음), at(마지막), c(연 횟수) } — 기기 id는 이 브라우저에만 적어 두는 아무 글자열.
     남기는 것은 이것뿐 — 어디서 열었는지(인터넷 주소 · 위치)와 무엇을 봤는지는 남기지 않음. 함을 연 사람은 누구나 같은 목록을 봄(톱니 › ‘이 영상함을 연 기기’).
     화면 자료(COLLS) 밖 — 늘 지켜보지 않고, 백업 · 이 브라우저 사본에도 안 들어감. 쓰기는 30분에 한 번까지.
     지난번 본 뒤로 처음 온 기기가 있으면 열 때 한 번 알림 + 톱니 메뉴의 작은 글(목록을 열면 사라짐).
     한계 — 이 사이트로 연 것만 적힘. 링크를 아는 사람이 저장소에 바로 붙는 것은 적히지 않으니 ‘모르는 기기가 없음 = 링크가 새지 않음’은 아님(창 아래에 한 줄로 적어 둠).
   ============================================================ */
Icons.UI.devpc = '<rect x="3.2" y="4.8" width="17.6" height="11.4" rx="1.7"/><path d="M9 19.6h6M12 16.2v3.4"/>';
Icons.UI.devphone = '<rect x="7.3" y="3" width="9.4" height="18" rx="2.1"/><path d="M10.8 17.9h2.4"/>';
Icons.UI.devpad = '<rect x="4.4" y="3.4" width="15.2" height="17.2" rx="2.1"/><path d="M10.8 17.4h2.4"/>';
const Seen = (() => {
  const { $, $$, el, esc } = U, HALF = 1800000, DAY = 86400000, NMAX = 24, WAIT = 2600;
  const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };
  const key = k => `vbox.${k}:${Store.boxId || ''}`;
  let list = null, busy = false, shut = null, started = false;
  // 이 브라우저의 id — 적어 둘 수 없는 곳(비밀 창 등)이면 열 때마다 새 기기로 보일 것이라 아예 남기지 않음
  const me = () => { let d = LS.get('vbox.did'); if (!/^[a-z0-9]{10,40}$/.test(d || '')) { d = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); if (!LS.set('vbox.did', d) || LS.get('vbox.did') !== d) return ''; } return d; };
  function who() {
    const u = navigator.userAgent || '', T = navigator.maxTouchPoints || 0, has = r => r.test(u);
    const ios = has(/iPhone|iPod/), pad = has(/iPad/) || (has(/Macintosh/) && T > 1), and = has(/Android/);
    const os = ios ? 'iPhone' : pad ? 'iPad' : and ? (has(/Mobile/) ? '안드로이드 폰' : '안드로이드 태블릿') : has(/Windows/) ? 'Windows PC' : has(/CrOS/) ? '크롬북' : has(/Macintosh/) ? 'Mac' : has(/Linux/) ? 'Linux PC' : '기기';
    const br = has(/KAKAOTALK/i) ? '카카오톡 안' : has(/NAVER\(/) ? '네이버 앱 안' : has(/Instagram/) ? '인스타그램 안' : has(/SamsungBrowser/) ? '삼성 인터넷' : has(/Whale/) ? '웨일' : has(/EdgA?\/|EdgiOS/) ? '엣지' : has(/FxiOS|Firefox/) ? '파이어폭스' : has(/CriOS|Chrome|Chromium/) ? '크롬' : has(/Safari/) ? '사파리' : '';
    const app = (() => { try { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; } catch (e) { return false; } })();
    return { k: ios || (and && has(/Mobile/)) ? 'phone' : pad || and ? 'pad' : 'pc', os, br: app ? (br ? br + ' 앱' : '앱') : br };
  }
  const auto = d => [d.os, d.br].filter(x => typeof x === 'string' && x).join(' · ') || '기기', nameOf = d => (typeof d.n === 'string' && d.n.trim()) || auto(d);
  const day = t => { const d = new Date(t), n = new Date(); return `${d.getFullYear() !== n.getFullYear() ? d.getFullYear() + '년 ' : ''}${d.getMonth() + 1}월 ${d.getDate()}일`; }, hm = t => { const d = new Date(t); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
  function ago(t) { const now = Date.now(), m = Math.floor((now - t) / 60000), d0 = new Date(); d0.setHours(0, 0, 0, 0); return m < 2 ? '방금' : m < 60 ? `${m}분 전` : t >= +d0 ? `오늘 ${hm(t)}` : t >= +d0 - DAY ? `어제 ${hm(t)}` : `${day(t)} ${hm(t)}`; }
  const ok = d => d && typeof d === 'object' && +d.first > 0 && +d.at > 0;
  // 저장소의 목록을 한 번(저장소가 답할 때까지 — 이 브라우저에 남은 사본만 온 것은 기다림) · live면 창이 열려 있는 동안 계속
  function watch(cb) { if (Store.mode !== 'db' || !Store.db) return () => {}; let off = null; try { off = Store.db.collection('devs').onSnapshot(s => cb(s.docs.filter(d => d.exists).map(d => Object.assign({}, d.data(), { id: d.id })).filter(ok), !(s.metadata && s.metadata.fromCache)), () => {}); } catch (e) { /* 없음 */ } return typeof off === 'function' ? off : () => {}; }
  const read = () => new Promise(res => { let done = false, off = () => {}; const end = L => { if (done) return; done = true; clearTimeout(t); setTimeout(() => off(), 0); res(L); }, t = setTimeout(() => end(null), 12000); off = watch((L, srv) => { if (srv) end(L); }); });
  async function stamp() {
    const id = me(); if (!id || busy || Store.mode !== 'db' || !Store.db || !Store.canWrite || document.visibilityState === 'hidden') return; const now = Date.now(), last = +LS.get(key('devat')) || 0; if (now - last < HALF && now >= last) return; busy = true;
    try { const ref = Store.db.doc('devs/' + id), d = await ref.get(), o = ok(d) ? d : { first: now, c: 0 }; await ref.set(Object.assign({}, o, who(), { at: now, c: (Math.round(+o.c) || 0) + 1 })); LS.set(key('devat'), String(now)); } catch (e) { /* 끊겼으면 다음에 */ }
    busy = false;
  }
  const newer = t => (list || []).filter(d => d.id !== me() && d.first > t);
  async function start() {
    if (started) return; started = true; setTimeout(async () => {
      await stamp(); const L = await read(); if (!L) return; list = L; const now = Date.now(); let told = +LS.get(key('devtold')) || 0; if (!told) { LS.set(key('devtold'), String(now)); LS.set(key('devseen'), String(now)); return; }
      const N = newer(told); if (!N.length) return; LS.set(key('devtold'), String(now)); const a = N.sort((x, y) => y.first - x.first)[0];
      U.toast(N.length > 1 ? `처음 온 기기가 ${N.length}대 있어요 — ${nameOf(a)} 등` : `처음 온 기기가 있어요 — ${nameOf(a)}, ${ago(a.first)}`, 9000, { label: '보기', fn: () => open() });
    }, WAIT);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') stamp(); });
  }
  const hint = () => { if (!list) return ''; const n = newer(+LS.get(key('devseen')) || Date.now()).length; return n ? `처음 온 기기 ${n}` : `${list.length}대`; };
  function rowH(d, seen) {
    const mine = d.id === me(), nw = !mine && d.first > seen; return `<li class="dvl-r${mine ? ' me' : ''}" data-id="${esc(d.id)}"><span class="dvl-i">${Icons.ui('dev' + (['phone', 'pad'].includes(d.k) ? d.k : 'pc'))}</span><div class="dvl-m"><b class="dvl-n" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="이름 — 누르면 고쳐요" title="누르면 이름을 고쳐요" data-ph="${esc(auto(d))}">${esc(typeof d.n === 'string' ? d.n : '')}</b>${mine ? '<i class="dvl-b">이 기기</i>' : nw ? '<i class="dvl-b nw">처음 옴</i>' : ''}<span class="dvl-o">${d.n ? esc(auto(d)) : ''}</span></div><div class="dvl-t"><b>${mine ? '지금' : esc(ago(d.at))}</b><span>${esc(day(d.first))}부터 ${Math.max(1, Math.round(+d.c) || 1)}번</span></div>${mine ? '<span class="dvl-x0"></span>' : `<button type="button" class="ibtn dvl-x" title="목록에서 빼기 — 다시 열면 또 적혀요" aria-label="목록에서 빼기">${Icons.ui('x')}</button>`}</li>`;
  }
  function open() {
    if (Store.mode !== 'db') { U.toast('공유 저장소에 이어진 뒤에 볼 수 있어요', 2800); return Promise.resolve(); }
    const seen = +LS.get(key('devseen')) || Date.now(); let L = list || [];
    return U.dialog({ title: '이 영상함을 연 기기', text: '링크로 들어온 기기는 모두 여기에 적혀요. 이름을 눌러 ‘내 폰’ · ‘친구 PC’처럼 적어 두면 낯선 것이 바로 눈에 띄어요.', body: '<ul class="dvl"></ul><p class="dvl-f"></p>', ok: '닫기', cancel: false, wide: true, focus: false, cls: 'dvldlg',
      onMount: d => {
        const box = $('.dvl', d), foot = $('.dvl-f', d), w = Math.min(...(L.length ? L.map(x => x.first) : [Date.now()]));
        const draw = () => { const a = document.activeElement; if (a && a.matches && a.matches('.dvl-n') && box.contains(a)) return; const id = me(); L.sort((x, y) => (y.id === id) - (x.id === id) || y.at - x.at); box.innerHTML = L.map(x => rowH(x, seen)).join('') || '<li class="dvl-none">아직 적힌 기기가 없어요</li>'; foot.innerHTML = `${esc(day(Math.min(w, ...L.map(x => x.first))))}부터 적었어요 · 같은 기기라도 브라우저가 다르면 따로 적혀요.<br>이 사이트로 연 것만 적히고, 어디서 열었는지는 남기지 않아요.`; };
        draw(); shut = watch((n, srv) => { if (!srv && L.length) return; L = n; list = n.slice(); draw(); }); LS.set(key('devseen'), String(Date.now())); LS.set(key('devtold'), String(Date.now()));
        const put = (id, body) => { Store.db.doc('devs/' + id)[body ? 'set' : 'delete'](body).catch(() => U.toast('저장소에 쓰지 못했어요 — 잠시 뒤에 다시 해 주세요', 3200)); };
        box.addEventListener('focusout', ev => { const n = ev.target.closest('.dvl-n'); if (!n) return; const x = L.find(y => y.id === n.closest('.dvl-r').dataset.id), v = n.textContent.replace(/\s+/g, ' ').trim().slice(0, NMAX); if (!x) return; if (v !== (x.n || '')) { const o = Object.assign({}, x); delete o.id; if (v && v !== auto(x)) o.n = v; else delete o.n; L = L.map(y => (y.id === x.id ? Object.assign({ id: x.id }, o) : y)); list = L.slice(); put(x.id, o); } setTimeout(draw, 0); });
        box.addEventListener('keydown', ev => { const n = ev.target.closest('.dvl-n'); if (!n || ev.isComposing || ev.keyCode === 229) return; if (ev.key === 'Enter' || ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); if (ev.key === 'Escape') { const x = L.find(y => y.id === n.closest('.dvl-r').dataset.id); n.textContent = (x && x.n) || ''; } n.blur(); } });
        box.addEventListener('click', ev => { const b = ev.target.closest('.dvl-x'); if (!b) return; const id = b.closest('.dvl-r').dataset.id, x = L.find(y => y.id === id); if (!x) return; L = L.filter(y => y !== x); list = L.slice(); draw(); put(id, null); const o = Object.assign({}, x); delete o.id; U.toast(`‘${nameOf(x)}’${eulOf(nameOf(x))} 목록에서 뺐어요`, 6000, { label: '되돌리기', fn: () => put(id, o) }); });
      } }).then(v => { if (shut) shut(); shut = null; return v; });
  }
  return { start, open, hint, stamp, who, ago, get list() { return list; }, me };
})();
