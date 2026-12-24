/* ============================================================
   store.js · 자료와 저장 — 대분류(cats) › 소분류(pages) › 탭(tabs) › 구역(zones) › 위젯(items) · 상자(box)
     문서 하나 = 공유 저장소(Firestore, fb.js)의 문서 하나. 바꿀 때는 새 객체를 만들어 통째로 쓴다(마지막 쓰기가 이긴다).
     이 브라우저에 사본을 두어 저장소가 느리거나 끊겨도 바로 보이고, 이어지면 못 보낸 것을 보낸다. 사본은 함(boxId)마다 따로.
   ============================================================ */
const DATA_COLLS = ['cats', 'pages', 'tabs', 'zones', 'items', 'box', 'conf', 'groups'];   // 백업 · 가져오기는 이것만(v2.8 conf = 편집기 설정 — 문서 스타일 템플릿 · 자동 대치 · 모음 · v3 groups = 그룹 상자)
const COLLS = DATA_COLLS.concat('gone', 'live', 'trash');   // v2.7 gone = 지운 그림 · 파일의 저장소 정리 표(하루 뒤 정리 — scrap.js sweep) · v3.3 live = 함께 편집 표(live.js — 누가 고치는 중) · v4.9 trash = 휴지통(trash.js — 판에서 지운 위젯이 30일 · 백업 파일에는 안 넣음)
const EPHEMERAL = ['live'];   // v3.3 이 브라우저 사본에 두지 않는 칸(지난 표가 남아 ‘다른 곳에서 고치는 중’으로 보이지 않게)
const S = { cats: {}, pages: {}, tabs: {}, zones: {}, items: {}, box: {}, conf: {}, groups: {}, gone: {}, live: {}, trash: {} };
const HAS_FB = typeof FB !== 'undefined' && !!FB && typeof FB.open === 'function';
let renderQueued = false;
function scheduleRender() { if (renderQueued) return; renderQueued = true; requestAnimationFrame(() => { renderQueued = false; if (typeof App !== 'undefined' && App.render) App.render(); if (Store._emit) Store._emit(); }); }   // v2.8 _emit = 편집기 쪽 Store.onChange(edshim.js)

const UI = Object.assign({ page: null, tab: null, zone: {}, box: false, layers: false, lw: null, toc: true, tabrow: true, pv: false, space: 'video', mem: {}, dfocus: true, theme: 'auto', guide: false, tl: false, tlfold: false, sel: null, lfold: {} }, (() => { try { return JSON.parse(localStorage.getItem('vbox.ui') || '{}'); } catch (e) { return {}; } })());
function saveUI() { try { localStorage.setItem('vbox.ui', JSON.stringify(UI)); } catch (e) { /* 없어도 됨 */ } }

const Store = {
  mode: 'local', db: null, uid: null, canWrite: true, synced: false, firstSnap: {}, pending: {}, inflight: {}, loadT: 0, status: 'local', onStatus: null, boxId: null, fresh: false,
  KEY: 'vbox.v1',   // init에서 함마다 'vbox.v1:<boxId>'로
  loadLocal() { try { const j = JSON.parse(localStorage.getItem(this.KEY) || 'null'); if (j && typeof j === 'object') COLLS.forEach(c => { if (EPHEMERAL.includes(c)) return; S[c] = (j[c] && typeof j[c] === 'object') ? j[c] : {}; }); } catch (e) { /* 손상된 자료는 무시 */ } },
  saveLocalSoon() { clearTimeout(this._lt); this._lt = setTimeout(() => this.saveLocal(), 300); },
  saveLocal() { try { const o = { savedAt: Date.now() }; COLLS.forEach(c => { if (!EPHEMERAL.includes(c)) o[c] = S[c]; }); localStorage.setItem(this.KEY, JSON.stringify(o)); } catch (e) { /* 용량 초과 등 */ } },
  setStatus(s) { this.status = s; if (this.onStatus) this.onStatus(s); },
  async init() {
    let done = () => {}; this.ready = new Promise(r => { done = r; });   // v2.6 그림(blobs)은 저장소가 열린 뒤에 불러온다
    if (HAS_FB) { this.boxId = FB.resolve(); this.KEY = 'vbox.v1:' + this.boxId; }
    this.loadLocal();
    if (!HAS_FB) { this.setStatus('local'); done(false); return; }
    let r = null;
    try { r = await FB.open(); } catch (e) { console.warn('공유 저장소를 열지 못했어요', e); this.setStatus('local'); done(false); return; }
    this.db = r.db; this.fresh = !!r.fresh; this.mode = 'db'; this.setStatus('wait'); done(true);
    const localSnapshot = JSON.parse(JSON.stringify(S));
    this.loadT = setTimeout(() => { if (!this.synced) this.setStatus('slow'); }, 10000);
    COLLS.forEach(c => {
      this.db.collection(c).onSnapshot(snap => {
        const map = {}; snap.docs.forEach(d => { if (d.exists) map[d.id] = Object.assign({ id: d.id }, d.data()); });
        // 아직 보내지 못한 것은 이 쪽 모습을 지킨다
        Object.keys(this.pending).forEach(p => { const [pc, pid] = p.split('/'); if (pc !== c) return; const b = this.pending[p].body; if (b) map[pid] = b; else delete map[pid]; });
        S[c] = map;
        if (!snap.metadata || !snap.metadata.fromCache) this.firstSnap[c] = true;
        if (this.synced && this.status === 'slow') this.setStatus(this.canWrite ? 'ok' : 'ro');
        if (!this.synced && COLLS.every(k => this.firstSnap[k])) { this.synced = true; clearTimeout(this.loadT); this.setStatus(this.canWrite ? 'ok' : 'ro'); this.afterSync(localSnapshot); }
        if (c === 'live' && typeof Live !== 'undefined') Live.note();   // v3.3 함께 편집 표
        this.saveLocalSoon(); scheduleRender();
      }, err => { this.setStatus(err && err.code === 'permission_denied' ? 'ro' : 'slow'); scheduleRender(); });
    });
  },
  afterSync(localSnapshot) {
    const dbEmpty = COLLS.every(c => !Object.keys(S[c]).length);
    const localN = COLLS.reduce((n, c) => n + Object.keys(localSnapshot[c] || {}).length, 0);
    const sk = 'vbox.synced:' + (this.boxId || ''); let everSynced = false; try { everSynced = localStorage.getItem(sk) === '1'; localStorage.setItem(sk, '1'); } catch (e) { /* */ }
    if (dbEmpty && localN && this.canWrite && !everSynced) {   // 이 기기에만 있던 자료 → 공유 저장소로(처음 한 번만)
      COLLS.forEach(c => Object.values(localSnapshot[c]).forEach(doc => this.write(c, doc.id, doc)));
      U.toast(`이 기기에 있던 자료 ${localN}개를 공유 저장소로 옮겼어요`);
    }
    if (typeof App !== 'undefined' && App.afterSync) App.afterSync();
    if (typeof Live !== 'undefined') Live.note();   // v3.3 이은 뒤 한 번 — 지난 표 치우기(sweep)
    if (typeof YTAPI !== 'undefined') YTAPI.fillSoon(1200);
  },
  write(coll, id, body) {   // body null = 지우기. 화면 자료에 바로 적용하고, 공유 저장소에는 문서마다 한 번에 하나씩
    const prev = S[coll][id] || null;
    if (body) S[coll][id] = body; else delete S[coll][id];
    if (coll === 'items' && typeof Scrap !== 'undefined' && Scrap.onItemWrite) Scrap.onItemWrite(id, prev, body || null);   // v2.7 지운 그림 · 파일 → 정리 표(되돌리면 지움)
    if (coll === 'live' && typeof Live !== 'undefined') Live.note();   // v3.3 내 표도 바로
    this.saveLocalSoon();
    if (this.mode !== 'db') return;
    const path = coll + '/' + id; this.pending[path] = { body };
    if (!this.inflight[path]) { this.inflight[path] = true; this.flush(path); }
  },
  async flush(path) {
    while (this.pending[path]) {
      const { body } = this.pending[path];
      let ok = false;
      for (let tryN = 0; tryN < 3 && !ok; tryN++) {
        try { const ref = this.db.doc(path); if (body) await ref.set(stripId(body)); else await ref.delete(); ok = true; }
        catch (e) {
          if (e && e.code === 'unavailable' && tryN < 2) await new Promise(r => setTimeout(r, 700 + tryN * 900 + Math.random() * 600));
          else { this.writeFailed(e); break; }
        }
      }
      if (this.pending[path] && this.pending[path].body === body) delete this.pending[path];
    }
    this.inflight[path] = false;
  },
  writeFailed(e) {
    const code = e && e.code;
    if ((code === 'invalid_argument' || code === 'permission_denied') && !this._roTold) { this._roTold = true; this.canWrite = false; this.setStatus('ro'); U.toast('이 링크로는 읽기만 할 수 있어요 — 고친 것은 이 기기에만 남아요', 4000); }
    else if (code === 'quota_exceeded') U.toast('공유 저장소가 가득 찼어요 — 안 보는 영상을 지우거나 백업 뒤 정리해 주세요', 4000);
    else if (code !== 'invalid_argument' && code !== 'permission_denied') { this.setStatus('slow'); U.toast('저장소에 쓰지 못했어요 — 이 기기에는 남아 있어요', 3000); }
  },
  thumbToAsset() { /* 웹판: 썸네일은 i.ytimg.com에서 바로 — 창고가 없다 */ },
  // v2.6 스크랩존 그림 — 공유 저장소의 ‘blobs’ 칸(문서 하나 = 그림 하나 · 1MB 안). 화면 자료(S)와 이 브라우저 사본에는 넣지 않고 볼 때 불러온다
  async putBlob(id, body) { if (this.mode !== 'db' || !this.db) throw new Error('local'); await this.db.doc('blobs/' + id).set(body); },
  async getBlob(id) { if (this.ready) await this.ready; if (this.mode !== 'db' || !this.db || !this.db.doc('blobs/' + id).get) return null; return this.db.doc('blobs/' + id).get(); },
  async delBlob(id) { if (this.mode !== 'db' || !this.db) return; await this.db.doc('blobs/' + id).delete(); },
  // v2.8 문서 본문 — 함의 ‘bodies’ 칸(문서 하나 = 본문 하나 { blocks, chars, at }). S · 사본에는 넣지 않고 열 때 읽음. 이 기기만 모드면 이 브라우저에(vbox.body:<id>)
  async getBody(id) { if (this.ready) await this.ready; if (this.mode !== 'db' || !this.db) { try { return JSON.parse(localStorage.getItem('vbox.body:' + id) || 'null'); } catch (e) { return null; } } return this.db.doc('bodies/' + id).get(); },
  putBody(id, body) { if (this.mode !== 'db' || !this.db) { try { localStorage.setItem('vbox.body:' + id, JSON.stringify(body)); } catch (e) { return Promise.reject(e); } return Promise.resolve(); } return this.db.doc('bodies/' + id).set(body); },
  // v3.3 함께 편집 — 본문 하나를 지켜봄(다른 곳이 저장하면 cb(본문)) · 표 하나를 저장소에서 다시 읽음(잠들었다 깬 쪽이 쓰기 전에)
  watchBody(id, cb) { if (this.mode !== 'db' || !this.db) return () => {}; const r = this.db.doc('bodies/' + id); if (!r.watch) return () => {}; return r.watch(cb, () => {}) || (() => {}); },
  async getLive(id) { if (this.mode !== 'db' || !this.db) return null; return this.db.doc('live/' + id).get(); },
  delBody(id) { if (this.mode !== 'db' || !this.db) { try { localStorage.removeItem('vbox.body:' + id); } catch (e) { /* */ } return Promise.resolve(); } return this.db.doc('bodies/' + id).delete(); },
  // v2.7 파일 — 파일 저장소(Storage). 공유 저장소에 이어졌을 때만(이 기기만 모드면 code 'local')
  async putFile(rel, file, meta, onProg, ctl) { if (this.mode !== 'db' || !this.db || !this.db.putFile) { const e = new Error('local'); e.code = 'local'; throw e; } return this.db.putFile(rel, file, meta, onProg, ctl); },
  async delFile(rel) { if (this.mode !== 'db' || !this.db || !this.db.delFile) return; await this.db.delFile(rel); },
  fileUrl(rel, token) { return HAS_FB && FB.fileUrl ? FB.fileUrl(rel, token) : ''; }   // v9.0 받는 주소(길 + 토큰) — 저장소가 열리기 전에도
};
const needFill = (ex, e) => (e.title && (!ex.title || (ex.tguess && !e.tguess))) || (e.channel && !ex.channel) || (e.dur && !ex.dur);
const mergeIn = (ex, e) => Object.assign({}, ex, { title: (ex.title && !(ex.tguess && e.title && !e.tguess)) ? ex.title : (e.title || ex.title || ''), tguess: (ex.title && !(ex.tguess && e.title && !e.tguess)) ? !!ex.tguess : !!(e.tguess && !ex.title), channel: ex.channel || e.channel || '', dur: ex.dur || e.dur || '', thumb: ex.thumb && ex.thumb.k === 'url' ? ex.thumb : null });
const stripId = b => { const o = Object.assign({}, b); delete o.id; return o; };
const uid = (p = '') => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 7);
// v3.4 알림의 ‘을/를’ — 이름 끝 글자에 받침이 있으면 ‘을’(끝의 괄호 · 따옴표 · 말줄임은 건너 봄 · 숫자는 읽는 소리로). 전에는 늘 ‘을’(…않는지’을 지웠어요)
const eulOf = w => { const t = String(w || '').replace(/[\s)\]}'"’”」』>.…!?~·-]+$/, ''), c = t.charCodeAt(t.length - 1); return (c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 > 0 : /[013678]$/.test(t) || /([lmn]|le)$/i.test(t)) ? '을' : '를'; };   // v7.2 로마자 끝 l · m · n · le = 받침(‘…example.com’을 · ‘Google’을)

/* ---------- 되돌리기(Ctrl+Z · 알림의 ‘되돌리기’) · v3.4 다시 하기(Ctrl+Shift+Z · Ctrl+Y · 되돌린 뒤 알림의 ‘다시 하기’ — 작가 12/9 13:00 건의) ---------- */
//   다시 하기 칸(Undo.redo)은 되돌릴 때 쌓이고, 새로 고치면(tx · 편집기 쪽 기록) 비워진다. 다시 할 때는 되돌리기가 바꾼 칸만 다시 바꾼다 —
//   되돌린 뒤 같은 위젯의 메모를 썼거나 다른 곳이 고친 칸은 그대로 둠(통째로 덮지 않음). 다시 한 것은 되돌리기 칸에 다시 올라가 Ctrl+Z로 또 되돌림
const Undo = { stack: [], redo: [], max: 60 };
const jcopy = v => (v ? JSON.parse(JSON.stringify(v)) : null);
const dcopy = v => (v === undefined || v === null ? v : JSON.parse(JSON.stringify(v)));   // 칸 하나(0 · '' · false도 그대로)
function tx(label, fn, { quiet = false, raw = false } = {}) {   // fn(put, del): put(coll, id, body) — 바뀐 문서의 이전 모습을 모아 둔다
  const changes = [];
  const put = (coll, id, body) => { if (!changes.some(c => c.coll === coll && c.id === id)) changes.push({ coll, id, prev: jcopy(S[coll][id]) }); Store.write(coll, id, body ? Object.assign({ id }, body) : null); };
  const del = (coll, id) => put(coll, id, null);
  fn(put, del);
  if (!raw && changes.length && typeof Canvas !== 'undefined' && Canvas.wake) Canvas.wake(put, changes);   // v3 꺼 둔 구역에 새로 놓으면(이어보기 · 전체) 그 구역을 함께 켬 — 같은 되돌리기 한 번(가져오기는 raw)
  if (changes.length) { Undo.stack.push({ label, changes }); if (Undo.stack.length > Undo.max) Undo.stack.shift(); Undo.redo.length = 0; }
  scheduleRender();
  if (!quiet && changes.length && label) U.toast(label, 3200, { label: '되돌리기', fn: undo });
  return changes;
}
const undoMsg = (head, e) => head + (e.label ? ` — ${e.label}` : '');
function undo() {
  const e = Undo.stack.pop(); if (!e) { U.toast('되돌릴 것이 없어요'); return; }
  if (e.fn) {   // v2.8 편집기 쪽 Store.record(문서 스타일 템플릿 · 모음) — 다시 할 함수가 있으면 다시 하기 칸에
    if (e.redo) { Undo.redo.push({ label: e.label, fn: e.redo, back: e.fn }); if (Undo.redo.length > Undo.max) Undo.redo.shift(); }
    Promise.resolve(e.fn()).then(() => { scheduleRender(); U.toast(undoMsg('되돌렸어요', e), 3200, e.redo ? { label: '다시 하기', fn: redo } : null); }); return;
  }
  const back = e.changes.map(c => ({ coll: c.coll, id: c.id, from: c.prev, to: jcopy(S[c.coll][c.id]) }));   // 되돌리기 전 모습(to) · 되돌린 뒤 모습(from)
  e.changes.slice().reverse().forEach(c => Store.write(c.coll, c.id, c.prev));
  Undo.redo.push({ label: e.label, back }); if (Undo.redo.length > Undo.max) Undo.redo.shift();
  scheduleRender(); U.toast(undoMsg('되돌렸어요', e), 3200, { label: '다시 하기', fn: redo });
}
const same = (a, b) => JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);
function redo() {
  const e = Undo.redo.pop(); if (!e) { U.toast('다시 할 것이 없어요'); return; }
  if (e.fn) {
    Undo.stack.push({ label: e.label, fn: e.back, redo: e.fn }); if (Undo.stack.length > Undo.max) Undo.stack.shift();
    Promise.resolve(e.fn()).then(() => { scheduleRender(); U.toast(undoMsg('다시 했어요', e), 3200, { label: '되돌리기', fn: undo }); }); return;
  }
  const changes = [];
  e.back.forEach(b => {
    const now = S[b.coll][b.id] || null;
    changes.push({ coll: b.coll, id: b.id, prev: jcopy(now) });
    let next;
    if (!b.to) next = null;                       // 그 일이 지운 것 — 다시 지움
    else if (!now || !b.from) next = jcopy(b.to);  // 되돌리기로 없어진 것(또는 그 일이 새로 만든 것) — 다시 그 모습으로
    else {                                         // 둘 다 있으면 되돌리기가 바꾼 칸만
      next = Object.assign({}, jcopy(now));
      new Set(Object.keys(b.from).concat(Object.keys(b.to))).forEach(k => { if (same(b.from[k], b.to[k])) return; if (k in b.to) next[k] = dcopy(b.to[k]); else delete next[k]; });
    }
    Store.write(b.coll, b.id, next);
  });
  Undo.stack.push({ label: e.label, changes }); if (Undo.stack.length > Undo.max) Undo.stack.shift();
  scheduleRender(); U.toast(undoMsg('다시 했어요', e), 3200, { label: '되돌리기', fn: undo });
}

/* ---------- 모양(읽기 도우미) ---------- */
const M = {
  byOrder: (a, b) => (a.order || 0) - (b.order || 0) || (a.createdAt || 0) - (b.createdAt || 0),
  // v2.6 분야(위 띠 탭): 'video' = 영상함 · 'scrap' = 스크랩존 · v8.0 'story' = 이야기존. 대분류 · 소분류에 space를 적고(없으면 영상함), 차례 · 고르기는 지금 분야의 것만
  //   v9.10 'work' = 작업존(작가 12/24 12:18 ‘새 존 — AI로 작업하는 것 목록 · 링크 · 메모 · 문서 · 다른 탭처럼 기능 다 · 기본 화면 말고는 비밀번호’) — 스크랩존 틀(scrapLike) + 잠금(lock.js)
  SPS: ['video', 'scrap', 'story', 'input', 'work'],   // 위 띠 탭 차례
  SPN: { video: '영상함', scrap: '스크랩존', story: '이야기존', input: '인풋존', work: '작업존' },
  spOk: s => (s === 'scrap' || s === 'story' || s === 'input' || s === 'work' ? s : 'video'),
  scrapLike: sp => { sp = sp || M.space(); return sp === 'scrap' || sp === 'work'; },   // v9.10 스크랩존 틀을 쓰는 존(＋ 위젯 메뉴 · 타임라인 종류)
  // v9.5 인풋존(작가 12/18 23:34 ‘이야기존 기능 전부 — 원고 대신 문서’ · 12/19 19:31 ‘다음 작업도 함께’) — 이야기존 틀을 그대로 씀(storyLike) · 원고 자리 이름만 ‘문서’
  storyLike: sp => { sp = sp || M.space(); return sp === 'story' || sp === 'input'; },
  ms: sp => ((sp || M.space()) === 'input' ? '문서' : '원고'),
  space: () => M.spOk(UI.space),
  wide: sp => (sp || M.space()) !== 'video',   // v8.0 넓은 판(스크랩존 · 이야기존) — 링크 · 그림 · 파일 · 문서도 놓임(영상함 판은 영상 · 글)
  catSpace: c => M.spOk(c && c.space),
  pageSpace: p => (!p ? 'video' : p.space === 'scrap' || p.space === 'video' || p.space === 'story' || p.space === 'input' || p.space === 'work' ? p.space : M.catSpace(S.cats[p.cat])),
  itemSpace: it => { const z = it && S.zones[it.zone]; const t = z && S.tabs[z.tab]; return M.pageSpace(t && S.pages[t.page]); },
  // v9.10 잠금(lock.js) — 잠겨 있는 동안 가려지는 것(작업존의 잠긴 소분류 · 탭 · 그 안의 것)은 ‘보이는 목록’에서 빠진다: 차례 · 탭 줄 · 옮기기 창 · 찾기 · 타임라인 · 휴지통 · 사전 …
  //   자료(S)는 그대로 — 정리(sweep) · 쓰는 곳 세기 · 내보내기처럼 전부를 봐야 하는 일은 S를 바로 읽는다. hid(k, x): k = 'cat' | 'page' | 'tab' | 'zone' | 'item'
  hid: (k, x) => typeof Lock !== 'undefined' && Lock.hid(k, x),
  seen: it => !(typeof Lock !== 'undefined' && Lock.hid('item', it)),
  catsAll: () => Object.values(S.cats).filter(c => !M.hid('cat', c)).sort(M.byOrder),
  pagesAll: () => Object.values(S.pages).filter(p => !M.hid('page', p)).sort(M.byOrder),
  pagesRawIn: sp => Object.values(S.pages).filter(p => M.pageSpace(p) === sp),   // 가려진 것까지(기본 소분류를 만들지 정할 때)
  catsIn: sp => M.catsAll().filter(c => M.catSpace(c) === sp),   // v8.0 다른 공간의 차례(영감 카드 놓을 곳 — 옮기기 창)
  pagesIn: sp => M.pagesAll().filter(p => M.pageSpace(p) === sp),
  cats: () => M.catsIn(M.space()),
  pages: () => M.pagesIn(M.space()),
  pagesOf: cat => Object.values(S.pages).filter(p => p.cat === cat && !M.hid('page', p)).sort(M.byOrder),
  pagesInToc: () => { const out = []; const seen = new Set(); M.cats().forEach(c => M.pagesOf(c.id).forEach(p => { out.push(p); seen.add(p.id); })); M.pages().forEach(p => { if (!seen.has(p.id)) out.push(p); }); return out; },   // 차례에 보이는 차례대로(대분류 › 소분류, 대분류 없는 것은 뒤에)
  tabsOf: page => Object.values(S.tabs).filter(t => t.page === page && !M.hid('tab', t)).sort(M.byOrder),
  zonesOf: tab => Object.values(S.zones).filter(z => z.tab === tab).sort(M.byOrder),
  itemsOf: zone => Object.values(S.items).filter(i => i.kind && i.zone && i.zone === zone && !i.trashed),
  liveOf: zone => M.itemsOf(zone).filter(i => !i.hidden),
  boxRows: () => Object.values(S.box).sort((a, b) => (b.at || 0) - (a.at || 0)),
  nextOrder: list => (list.length ? Math.max(...list.map(x => x.order || 0)) : 0) + 1024,
  // v3 그룹(작가 앱 작업대의 프레임 = ‘그룹’) — groups/{id} { zone, x, y, w, h, name, hue, folded?, hidden?, z, createdAt }. 위젯의 group = 그룹 id(있으면 x · y는 그룹 안쪽 기준).
  //   그룹이 없어졌거나 다른 구역이면 그 위젯은 구역 판의 것으로 봄(liveGroup). 겹친 차례(z)는 구역 판의 것끼리(위젯 · 그룹) · 그룹 안의 위젯끼리 따로 견줌
  groupsOf: zone => Object.values(S.groups).filter(g => g.zone === zone).sort((a, b) => (a.z || 0) - (b.z || 0) || (a.createdAt || 0) - (b.createdAt || 0)),
  liveGroup: it => { const g = it && it.group ? S.groups[it.group] : null; return g && g.zone === it.zone ? g : null; },
  membersOf: gid => { const g = S.groups[gid]; return g ? M.itemsOf(g.zone).filter(i => i.group === gid) : []; },
  looseOf: zone => M.itemsOf(zone).filter(i => !M.liveGroup(i)),   // 구역 판에 바로 놓인 위젯(그룹 밖)
  topZ: zone => Math.max(0, ...M.looseOf(zone).map(i => i.z || 0), ...M.groupsOf(zone).map(g => g.z || 0)),
  topZin: gid => Math.max(0, ...M.membersOf(gid).map(i => i.z || 0)),
  zoneEmpty: zone => !M.itemsOf(zone).length && !M.groupsOf(zone).length,   // 구역 · 탭 지우기는 비어 있을 때만 — v3 그룹 상자도 셈
  findVid: vid => M.sameVids(vid)[0] || null,   // v2.6 같은 분야 안에서만(영상함의 영상을 스크랩존에도 둘 수 있게)
  // v4.12 같은 영상 알림(작가 12/9 13:51 ‘같은 영상이 이미 있으면 알려 주세요 · 확인 버튼 누르면 넣는 게 가능은 하게’) — 지금 공간의 판 위젯 + 타래의 장(타래가 판에 있는 것).
  //   차례 = 판에 보이는 것 → 닫아 둔 것 → 타래의 장, 같으면 먼저 놓은 것부터(알림의 ‘가서 보기’는 맨 앞 것으로)
  sameVids: vid => {
    if (!vid) return [];
    const sp = M.space(), out = [];
    for (const i of Object.values(S.items)) {
      if (!i || !i.kind || i.trashed || i.vid !== vid) continue;
      const host = i.zone ? i : i.tarae ? S.items[i.tarae] : null;
      if (!host || !host.zone || host.trashed || M.itemSpace(host) !== sp || !M.seen(host)) continue;
      out.push(i);
    }
    const rank = i => (i.zone ? (i.hidden ? 1 : 0) : 2);
    return out.sort((a, b) => rank(a) - rank(b) || (a.createdAt || 0) - (b.createdAt || 0));
  },
  findUrl: url => Object.values(S.items).find(i => i.kind === 'link' && i.url === url && !i.trashed && M.itemSpace(i) === M.space() && M.seen(i)) || null,
  findFile: (name, size) => Object.values(S.items).find(i => i.kind === 'file' && i.name === name && i.size === size && !i.trashed && M.itemSpace(i) === M.space() && M.seen(i)) || null,   // v2.7 같은 이름 · 같은 크기 = 같은 파일
  boxVid: vid => Object.values(S.box).find(b => b.vid === vid) || null,
  boxVids: () => Object.values(S.box).filter(b => b.vid).sort((a, b) => (b.at || 0) - (a.at || 0)),   // v7.2 상자의 영상 줄만(링크 · 글 · 그림 줄은 vid가 없음)
  pageOfTab: tab => { const t = S.tabs[tab]; return t ? S.pages[t.page] : null; },
  countTab: tab => M.zonesOf(tab).reduce((n, z) => n + M.itemsOf(z.id).length, 0),
  countPage: page => M.tabsOf(page).reduce((n, t) => n + M.countTab(t.id), 0),
  thumbSrc: it => { const t = it && it.thumb; if (t && t.k === 'url' && t.src) return t.src; if (t && t.k === 'data' && t.src) return t.src; if (it && it.vid && (it.kind2 || it.kind) !== 'playlist' && /^[\w-]{11}$/.test(it.vid)) return `https://i.ytimg.com/vi/${it.vid}/mqdefault.jpg`; return null; },
  whereText: it => { const z = S.zones[it.zone]; const t = z && S.tabs[z.tab]; const p = t && S.pages[t.page]; return p ? `${p.name} › ${t.name} › ${z.name}` : '상자'; }
};
