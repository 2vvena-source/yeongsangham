/* ============================================================
   live.js · 함께 편집 — 덮어쓰기 막기(v3.3 · 정한 것 ② — 작가 12/8 ‘마음에 듭니다’):
     같은 문서 · 글 위젯을 두 곳(PC와 폰 · 두 사람 · 두 탭)에서 열면 한 곳만 고치고 다른 곳은 ‘비춤’ — 작가 앱 편집기 v1.10 ‘한 글은 한 곳에서만’
     (비춤 = 읽기만 · 머리에 점선 ‘다른 곳에서 고치는 중 — 누르면 여기서 고쳐요’ · 고치는 쪽이 저장할 때마다 새 글로 · 누르면 그쪽이 고치는 쪽)을 기기 사이로 넓힌 것.
   표: 함의 live 칸 — live/{위젯 id} = { dev(이 탭 — sessionStorage라 새로고침해도 같음 · 탭마다 다름), at(쓴 때) }.
     고치는 동안(문서 창 · 판에서 글 위젯을 고치는 중) 20초마다 다시 씀 · 닫으면 지움. 백업 · 이 브라우저 사본에는 넣지 않음(store.js EPHEMERAL).
   ‘다른 곳’ = dev가 다르고 살아 있음 — 이 화면이 그 표가 마지막으로 바뀐 것을 본 지 75초 안이고, 쓴 때가 3분 안(멈춘 탭의 표는 저절로 풀림 · 눌러서 넘겨받아도 됨).
   잠들었다 깬 쪽(덮어쓰기의 주범): 내 표를 다시 쓴 지 오래면(32초 넘게) 쓰기 전에 저장소에서 표를 다시 읽고(verify), 그사이 다른 곳이 가져갔으면 쓰지 않고 비춤으로.
     그 ‘빈 때’(gap)를 적어 두어 docs.js가 깬 뒤 20초 동안은 다른 곳의 본문을 이쪽 글로 덮지 않고 그 글로 받음(다른 곳이 넘겨받아 고치고 닫은 뒤에 깬 경우).
   ============================================================ */
const Live = (() => {
  const BEAT = 20000, FRESH = 75000, OLD = 180000, LATE = BEAT * 1.6, JUNK = 3600000;
  const dev = (() => { const mk = () => 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); try { let d = sessionStorage.getItem('vbox.dev'); if (!d) { d = mk(); sessionStorage.setItem('vbox.dev', d); } return d; } catch (e) { return mk(); } })();
  const on = () => Store.mode === 'db';
  const seen = new Map();    // id → { at, dev, t } — 그 표를 마지막으로 바뀐 모습으로 본 때(이 화면 시계)
  const held = new Map();    // id → { last(내 표를 마지막으로 쓴 때), lost? }
  const lostIds = new Set(); // 넘겨준(잃은) 것 — 그 뒤의 저장은 막음(넘겨줄 때의 마지막 한 번만 force)
  const gaps = new Map();    // id → 내 표가 늦은 것을 안 때(잠들었다 깸 · 오래 가려짐)
  const subs = new Set();
  let timer = 0, swept = false;
  const sub = fn => { subs.add(fn); return () => subs.delete(fn); };
  const tell = () => subs.forEach(fn => { try { fn(); } catch (e) { console.warn('live', e); } });
  // 표가 바뀔 때마다(store.js onSnapshot · 내 쓰기)
  function note() {
    const now = Date.now(), L = S.live || {};
    for (const id of Object.keys(L)) { const l = L[id], s = seen.get(id); if (!s || s.at !== l.at || s.dev !== l.dev) seen.set(id, { at: l.at, dev: l.dev, t: now }); }
    for (const id of [...seen.keys()]) if (!L[id]) seen.delete(id);
    if (!swept && Store.synced) { swept = true; setTimeout(sweep, 1500); }
    tell();
  }
  // 'mine' · 'other'(다른 곳이 고치는 중) · 'free'
  function state(id) {
    if (!on()) return 'free';
    const l = S.live && S.live[id]; if (!l || !l.dev) return 'free';
    if (l.dev === dev) return 'mine';
    const s = seen.get(id), now = Date.now();
    return (!s || now - s.t < FRESH) && now - (l.at || 0) < OLD ? 'other' : 'free';
  }
  const other = id => state(id) === 'other';
  function write(id) { const h = held.get(id); if (!h) return; h.last = Date.now(); Store.write('live', id, { id, dev, at: h.last }); }
  // 고치기 시작(문서 창 · 글 위젯) — 내 표를 씀(다른 곳의 표가 있어도 — 넘겨받기)
  function hold(id) {
    if (!on() || !id) return;
    lostIds.delete(id); if (!held.has(id)) held.set(id, { last: 0 });
    write(id); arm();
  }
  // 그만 고침 — 내 표면 지움
  function drop(id) {
    if (!held.delete(id)) return;
    const l = S.live && S.live[id]; if (on() && l && l.dev === dev) Store.write('live', id, null);
    if (!held.size) disarm();
  }
  // 넘겨줌 — 표는 그쪽 것이니 건드리지 않고 이 화면만 손을 뗌 · 그 뒤 저장 막음
  function lose(id) { held.delete(id); lostIds.add(id); if (!held.size) disarm(); }
  const isLost = id => lostIds.has(id);
  const holds = id => held.has(id);
  // 내 표를 다시 쓴 지 오래 — 잠들었거나(덮개 닫음) 오래 가려져 있었음
  const late = id => { const h = held.get(id); return !!h && on() && h.last > 0 && Date.now() - h.last > LATE; };
  // 마지막으로 표를 쓴 지 얼마 안 됨(깨어 있던 쪽 — 넘겨줄 때 남은 글을 저장해도 됨)
  const alive = id => { const h = held.get(id); return !!h && Date.now() - h.last <= LATE; };
  // 저장소에서 표를 다시 읽어 아직 내 것인지 — 내 것(또는 빈 · 오래된 표)이면 다시 쓰고 true · 다른 곳이 가져갔으면 false(끊겨 못 읽으면 이 기기를 믿고 true)
  const checking = new Map();
  function verify(id) {
    if (!held.has(id)) return Promise.resolve(!lostIds.has(id));
    if (late(id)) gaps.set(id, Date.now());
    if (checking.has(id)) return checking.get(id);
    const p = (async () => {
      let l;
      try { l = await Store.getLive(id); } catch (e) { return true; }
      if (!held.has(id)) return false;
      if (l && l.dev && l.dev !== dev && Date.now() - (l.at || 0) < OLD) { if (S.live) { S.live[id] = Object.assign({ id }, l); seen.set(id, { at: l.at, dev: l.dev, t: Date.now() }); } return false; }
      write(id); return true;
    })().finally(() => checking.delete(id));
    checking.set(id, p); return p;
  }
  // 20초마다 — 늦었으면 쓰기 전에 확인(그사이 다른 곳이 가져갔으면 잃음 — docs.js가 subs로 알아챔)
  function beat() {
    for (const id of [...held.keys()]) {
      if (late(id)) verify(id).then(() => tell());
      else if (state(id) === 'other') tell();
      else write(id);
    }
  }
  function arm() { if (!timer) timer = setInterval(beat, BEAT); }
  function disarm() { clearInterval(timer); timer = 0; }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && held.size) beat(); if (!document.hidden) tell(); });
  addEventListener('online', () => { if (held.size) beat(); });
  addEventListener('pagehide', () => { if (!on()) return; for (const id of held.keys()) { const l = S.live && S.live[id]; if (l && l.dev === dev) Store.write('live', id, null); } });
  // 처음 이은 뒤 한 번 — 이 탭이 전에 남긴 표(새로고침 · 닫기 전) · 한 시간 넘은 표 · 없어진 위젯의 표를 치움
  function sweep() {
    if (!on()) return; const now = Date.now();
    for (const [id, l] of Object.entries(S.live || {})) {
      if (held.has(id)) continue;
      const w = S.items[id];
      if ((l.dev === dev) || now - (l.at || 0) > JUNK || !w || w.trashed) Store.write('live', id, null);
    }
  }
  const gapAt = id => gaps.get(id) || 0;
  const gapped = id => Date.now() - gapAt(id) < 20000;   // 깬 뒤 20초 — 다른 곳의 본문은 이쪽 글로 덮지 않고 받음
  const _age = (id, ms) => { const h = held.get(id); if (h) h.last -= ms; };   // 시험용 — 잠들었다 깬 것처럼
  const _ungap = id => gaps.delete(id);   // 시험용
  return { dev, note, state, other, hold, drop, lose, isLost, holds, late, alive, verify, sub, gapAt, gapped, BEAT, FRESH, _age, _ungap };
})();
