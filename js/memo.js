/* ============================================================
   memo.js · 서식 메모(v4.11 — 작가 12/11 14:04 ‘영상 안에 메모하는 게 불편 — 좀 더 문서에 가깝게 · 쓰기 쉽게 · 당연히 서식 등이 가능해야 · 크게 보기 등도 잘 작성할 수 있어야’)
     영상의 메모(판의 영상 위젯 · 타래의 영상 장)를 보기 창(watch.js)에서 작가 편집기(js/ed — 문서 · 글 위젯과 같은 것)로 쓴다. 여기는 그 메모의 ‘글 ↔ 서식 글’과 저장 · 판의 메모 칸 그리기.
     · 메모의 글(memo — 전부터 있던 칸)은 늘 있다: 판의 메모 칸 · ‘전체’ 카드 · 찾기 · 옛 판이 이 글을 본다.
     · 서식이 없으면 그 글이 전부 — 새 칸을 쓰지 않는다(판의 메모 칸에서 전처럼 바로 고침). 편집기에는 그 글을 줄마다 문단으로, @12:40은 그 영상의 시각 링크로 읽어 준다.
     · 서식(굵게 · 색 · 제목 · 목록 · 표 · 다른 링크 …)이 생기면 그때 본문을 둔다: 함의 bodies 칸에 그 위젯 id로 { blocks, chars, at }(문서 · 글 위젯과 같은 칸) + 위젯에 mat(본문의 때).
       memo에는 그 서식 글을 글로만 옮긴 것(시각 링크는 @12:40)을 같이 적는다. 서식이 다 없어지면 mat을 지우고 글만 남긴다(남은 본문은 정리 표가 하루 뒤 지움 — scrap.js refOf).
     · 서식 있는 메모(mat)는 판 · 타래의 메모 칸에서 읽기만(서식 그대로 — paint) — 누르면 보기 창이 그 영상으로 열려 거기서 고친다(Watch.edit). 그 칸의 시각 링크는 시각 표처럼.
     · 본문은 있는데 memo와 다르면(옛 판이 글만 고친 것) 글이 이긴다 — 글로 보이고, 보기 창에서 그 글부터 고친다(다음 저장에 mat이 지워짐).
     · 본문을 못 읽었으면(다른 기기가 막 고침 · 인터넷) 글로 덮어쓰지 않는다 — 읽기만 · 조금 뒤 다시 읽음(load의 wait).
   자료 이사 없음(새 칸 mat 하나 · 서식이 생긴 메모에만).
   v5.1(작가 12/12 12:29 v5 물음 3 ‘가 — 창에서 썼으면’): 스크랩존의 링크 · 그림 · 파일 메모(판의 위젯 · 타래의 장)도 같은 길 — 보기 창(watch.js)에서 같은 편집기로 쓰고,
     서식이 생기면 본문 + mat · 판 · 타래의 메모 칸은 서식 그대로 읽기만(누르면 창) · 서식 없는 메모는 전처럼 그 자리에서. 시각 링크(@12:40)만 영상의 것.
     메모 칸 오른쪽 위의 ‘창으로’ 단추(winBtn — 마우스를 올리면 보임)도 여기서.
   ============================================================ */
const Memo = (() => {
  const { el } = U;
  const MAXP = 20000;   // memo에 적는 글의 길이(글 위젯 body와 같게)
  const NEW = 60000;    // mat이 이만큼 안쪽이면 ‘막 고친 것’ — 본문이 아직 안 보이거나 옛것이어도 없는 것으로 치지 않음(기다림)
  const clone = x => JSON.parse(JSON.stringify(x));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const okVid = w => (w && (w.kind || 'video') === 'video' && w.vid && /^[\w-]{11}$/.test(w.vid) && (w.kind2 || 'video') !== 'playlist' ? w.vid : '');
  const DOCK = /^(link|image|file)$/;   // v5.1 링크 · 그림 · 파일 — 메모를 창에서 쓰는 것(시각 링크는 없음)
  const isDoc = w => !!(w && DOCK.test(w.kind || ''));
  const can = w => !!okVid(w) || isDoc(w);   // 서식 메모를 둘 수 있는 것 — 틀 수 있는 영상 · 링크 · 그림 · 파일
  const set = v => v !== undefined && v !== null && v !== false && v !== '' && v !== 0 && !(Array.isArray(v) && !v.length);
  // 이 영상의 시각 링크인가 → { vid, t }
  const mine = (r, vid) => { if (!r || !r.link || !vid) return null; const L = VTime.parseLink(r.link); return L && L.vid === vid ? L : null; };

  /* ---------- 글 → 서식 글(줄마다 문단 · @12:40은 그 영상의 시각 링크) ---------- */
  function fromPlain(text, w) {
    const vid = okVid(w), max = vid ? VTime.durSec(w.dur) : 0;
    return String(text || '').split('\n').map((line, i) => {
      const runs = []; let last = 0;
      if (vid) for (const m of VTime.scan(line)) {
        if (max && m.s > max) continue;   // 영상 길이보다 뒤 — 글 그대로(@도)
        if (m.i > last) runs.push({ t: line.slice(last, m.i) });
        runs.push({ t: VTime.fmt(m.s), link: VTime.urlT(vid, m.s) }); last = m.i + m.len;
      }
      if (last < line.length || !runs.length) runs.push({ t: line.slice(last) });
      return { id: 'mm' + i, type: 'p', runs };
    });
  }

  /* ---------- 서식 글 → 글(시각 링크는 @12:40 · 이름을 붙인 시각 링크는 ‘이름 @12:40’) ---------- */
  function runsText(runs, vid) {
    let out = '', k = 0; runs = runs || [];
    while (k < runs.length) {
      const r = runs[k], L = mine(r, vid);
      if (!L) { out += r.t || ''; k++; continue; }
      let t = ''; while (k < runs.length && runs[k].link === r.link) { t += runs[k].t || ''; k++; }   // 꾸밈으로 나뉜 같은 링크는 한 덩어리
      const f = VTime.fmt(L.t); out += t.trim() === f ? '@' + f : `${t} @${f}`;
    }
    return out;
  }
  function toPlain(blocks, vid) {
    const out = [];
    const go = arr => { for (const b of arr || []) {
      let t = '';
      if (b.type === 'table') { try { t = Editor.plain([b]); } catch (e) { t = ''; } }
      else t = runsText(b.runs, vid);
      if (t || b.type === 'p') out.push(t);   // 빈 줄(빈 문단)은 그대로
      if (b.kids && b.kids.length) go(b.kids);
      if (b.cols) for (const c of b.cols) go(c.blocks);
    } };
    go(blocks);
    return out.join('\n');
  }
  // 글만으로 다 적을 수 없는 것이 있는가 — 문단이 아닌 블록 · 블록 꾸밈(정렬 · 색 · 안쪽 블록) · 글자 꾸밈 · 다른 링크 · 이름을 붙인 시각 링크
  function isFancy(blocks, vid) {
    for (const b of blocks || []) {
      if (!b || b.type !== 'p') return true;
      for (const k of Object.keys(b)) if (k !== 'id' && k !== 'type' && k !== 'runs' && set(b[k])) return true;
      for (const r of b.runs || []) {
        const ks = Object.keys(r).filter(k => k !== 't' && set(r[k])); if (!ks.length) continue;
        const L = ks.length === 1 && ks[0] === 'link' ? mine(r, vid) : null;
        if (!L || (r.t || '') !== VTime.fmt(L.t)) return true;
      }
    }
    return false;
  }

  // v4.11.1 글로만 적어도 되는가 — 그 글(memo)을 다시 읽으면(fromPlain) 같은 것이 되는가. 시각 단추 바로 뒤에 숫자 · 쌍점을 붙여 쓰면(▶ 0:30 + 5 → @0:305) 글로는 그 단추를 되살릴 수 없다 → 그때는 본문을 둔다(잃지 않게)
  function plainOk(blocks, text, w) {
    try {
      const key = bs => JSON.stringify((bs || []).map(b => { const out = []; for (const r of b.runs || []) { if (!r || !r.t) continue; const l = r.link || ''; const p = out[out.length - 1]; if (p && p[1] === l && !l) p[0] += r.t; else out.push([r.t, l]); } return out; }));
      return String(text).length < MAXP ? key(blocks) === key(fromPlain(text, w)) : true;
    } catch (e) { return true; }
  }
  // v4.11.1 그 영상의 시각 단추(▶ 1:00)를 글자로 고쳤을 때 — 단추 글자가 온전한 다른 시각이면 그 시각의 링크로(끝 숫자를 지우고 다시 쳐 1:05 — v4.10에서 @1:00을 @1:05로 고치던 것처럼)
  //   · 시각을 쓰다 만 것(1:0 · 1: — 숫자와 쌍점뿐)이거나 영상 길이보다 뒤면 링크를 풀어 글로(v4.10의 @1:0처럼). 다른 글자가 든 것(이름을 붙인 시각 링크)은 그대로. 표 · 코드 블록은 건드리지 않음. 바뀐 것이 없으면 null
  function tidy(blocks, w) {
    const vid = okVid(w); if (!vid) return null; const max = VTime.durSec(w.dur); let hit = false;
    const runsOf = runs => { const out = []; let k = 0; runs = runs || [];
      while (k < runs.length) {
        const r = runs[k], L = mine(r, vid); if (!L) { out.push(r); k++; continue; }
        const grp = []; while (k < runs.length && runs[k] && runs[k].link === r.link) grp.push(runs[k++]);
        const t = grp.map(x => x.t || '').join(''), T = t.trim();
        if (T === VTime.fmt(L.t) || !/^[\d:]+$/.test(T)) { out.push(...grp); continue; }
        hit = true; const s = VTime.whole(T);
        if (s == null || (max && s > max)) { for (const x of grp) { const n = Object.assign({}, x); delete n.link; out.push(n); } continue; }
        const base = Object.assign({}, grp[0]); delete base.t; delete base.link; const lead = t.match(/^\s*/)[0], trail = t.slice(lead.length + T.length);
        if (lead) out.push(Object.assign({}, base, { t: lead })); out.push(Object.assign({}, base, { t: VTime.fmt(s), link: VTime.urlT(vid, s) })); if (trail) out.push(Object.assign({}, base, { t: trail }));
      }
      return out; };
    const go = arr => (arr || []).map(b => { if (!b || b.type === 'code' || b.type === 'table') return b; const n = Object.assign({}, b); if (b.runs) n.runs = runsOf(b.runs); if (b.kids && b.kids.length) n.kids = go(b.kids); if (b.cols) n.cols = b.cols.map(c => Object.assign({}, c, { blocks: go(c.blocks) })); return n; });
    const out = go(blocks); return hit ? out : null;
  }
  // 편집기에서 글자로 친 @12:40(그 영상 길이 안) → 그 영상의 시각 링크로(다른 꾸밈은 그대로). 링크 · 문서 링크 · 코드 글자 · 코드 블록 · 표 안은 건드리지 않음. 바뀐 것이 없으면 null
  //   (v4.6.2 ‘메모에서 @12:40처럼 쓰면 → 메모 밖을 누를 때 그 장면 단추’를 편집기에서도 — 보기 창이 메모에서 나올 때 · 닫을 때 부름) · v4.11.1 글자로 고친 시각 단추도 함께 맞춤(tidy)
  function linkify(blocks, w) { const a = tidy(blocks, w), b = atLinks(a || blocks, w); return b || a; }
  function atLinks(blocks, w) {
    const vid = okVid(w); if (!vid) return null; const max = VTime.durSec(w.dur); let hit = false;
    const runsOf = runs => { const out = []; for (const r of runs || []) {
      if (!r || !r.t || r.link || r.doc || r.code || r.t.indexOf('@') < 0) { out.push(r); continue; }
      const ms = VTime.scan(r.t).filter(m => !(max && m.s > max)); if (!ms.length) { out.push(r); continue; }
      const base = Object.assign({}, r); delete base.t; let last = 0;
      for (const m of ms) { if (m.i > last) out.push(Object.assign({}, base, { t: r.t.slice(last, m.i) })); out.push(Object.assign({}, base, { t: VTime.fmt(m.s), link: VTime.urlT(vid, m.s) })); last = m.i + m.len; }
      if (last < r.t.length) out.push(Object.assign({}, base, { t: r.t.slice(last) })); hit = true;
    } return out; };
    const go = arr => (arr || []).map(b => { if (!b || b.type === 'code' || b.type === 'table') return b; const n = Object.assign({}, b); if (b.runs) n.runs = runsOf(b.runs); if (b.kids && b.kids.length) n.kids = go(b.kids); if (b.cols) n.cols = b.cols.map(c => Object.assign({}, c, { blocks: go(c.blocks) })); return n; });
    const out = go(blocks); return hit ? out : null;
  }

  /* ---------- 본문 읽기 · 쓰기(bodies 칸 — 읽은 것은 docs.js의 기억에도 둔다) ---------- */
  const seen = new Map();   // id → 이 화면이 마지막으로 읽거나 쓴 mat(그 mat의 본문이 docs.js 기억에 있음)
  // → { b, st } — st: 'ok'(mat의 본문) · 'none'(본문이 없음 — 오래 기다려도 안 옴) · 'old'(막 고친 것인데 본문이 아직 안 옴) · 'err'(읽지 못함)
  async function fetchBody(w) {
    const id = w.id, mat = w.mat || 0;
    if (seen.get(id) === mat) { const c = await Docs.body(id); if (c && Array.isArray(c.blocks)) return { b: c, st: 'ok' }; }
    const read = async () => { try { const b = await Store.getBody(id); return b && Array.isArray(b.blocks) ? { b } : { none: true }; } catch (e) { return { err: true }; } };
    let r = await read();
    if (!r.err && (r.none || (r.b.at || 0) < mat)) { await sleep(1200); r = await read(); }   // 위젯만 먼저 왔으면(다른 기기가 막 고침) 조금 뒤 한 번 더
    if (r.err) return { b: null, st: 'err' };
    if (r.none || (r.b.at || 0) < mat) return { b: null, st: Date.now() - mat < NEW ? 'old' : 'none' };   // 본문이 없거나 mat보다 옛것 — 막 고친 것(1분 안쪽)이면 곧 올 것으로 보고 기다림 · 그 뒤에도 그대로면 본문은 오지 않은 것(쓰다 실패) → 글에서(읽기만에 갇히지 않게)
    const v = { blocks: r.b.blocks, chars: r.b.chars || 0, at: r.b.at || 0 };
    Docs.seed(id, v); seen.set(id, mat);
    return { b: v, st: 'ok' };
  }
  // 편집기에 줄 것 → { blocks, chars, fancy, wait } — 서식 본문이 있고 memo와 맞으면 그 본문 · 아니면 memo 글에서. wait = 본문을 아직 못 읽음(글만 보이되 고치지 않게)
  async function load(w) {
    const text = String(w.memo || ''), vid = okVid(w), plain = wait => ({ blocks: fromPlain(text, w), chars: text.replace(/\s/g, '').length, fancy: false, wait: !!wait });
    if (!w.mat) return plain(false);
    const r = await fetchBody(w);
    if (r.st === 'ok') return toPlain(r.b.blocks, vid).slice(0, MAXP) === text ? { blocks: clone(r.b.blocks), chars: r.b.chars || 0, fancy: true, wait: false } : plain(false);   // 다르면 글이 이김(옛 판이 글만 고침)
    return plain(r.st !== 'none');   // 본문이 없어졌으면 글에서 · 못 읽었으면 기다림
  }
  // 편집기의 save — 서식이 있으면 본문 + mat + memo(글로 옮긴 것) · 없으면 memo만(mat은 지움). own = 쓰는 쪽의 기억({ base, mat } — 위젯을 쓰기 전에 맞춰 둠: 다시 그릴 때 ‘남이 고친 것’으로 보지 않게)
  function put(id, blocks, chars, own) {
    const w = S.items[id]; if (!w) return null;
    { let tb = null; try { tb = tidy(blocks, w); } catch (e) { tb = null; } if (tb) blocks = tb; }   // v4.11.1 글자로 고친 시각 단추는 맞춰서 적음(편집기 화면은 메모에서 나올 때 맞춰짐 — linkify)
    const vid = okVid(w), text = toPlain(blocks, vid).slice(0, MAXP), fancy = isFancy(blocks, vid) || !plainOk(blocks, text, w);
    if (fancy) {
      const at = Math.max(Date.now(), (w.mat || 0) + 1), v = { blocks: clone(blocks || []), chars: chars || 0, at };
      Docs.seed(id, v); seen.set(id, at);
      if (own) { own.base = text; own.mat = at; }
      Store.putBody(id, { blocks: v.blocks, chars: v.chars, at, dev: typeof Live !== 'undefined' ? Live.dev : null }).catch(e => U.toast('메모를 저장소에 쓰지 못했어요 — ' + ((e && e.code) || '이 화면에는 남아 있어요'), 4500));
      Store.write('items', id, Object.assign({}, w, { memo: text, mat: at }));
      return { text, mat: at, fancy: true };
    }
    if (own) { own.base = text; own.mat = 0; }
    if ((w.memo || '') !== text || w.mat) { const n = Object.assign({}, w, { memo: text }); delete n.mat; seen.delete(id); Store.write('items', id, n); }
    return { text, mat: 0, fancy: false };
  }
  // 복사 · 백업(clip.js · tarae.js · app.js) — 서식 있는 메모의 본문(memo와 맞는 것만) → { blocks, chars } | null
  async function bodyOf(w) {
    if (!w || !w.mat || !w.id) return null;
    let r = null; try { r = await fetchBody(w); } catch (e) { r = null; }
    if (!r || r.st !== 'ok') return null;
    let same = false; try { same = toPlain(r.b.blocks, okVid(w)).slice(0, MAXP) === String(w.memo || ''); } catch (e) { same = false; }
    return same ? { blocks: clone(r.b.blocks), chars: r.b.chars || 0 } : null;
  }
  // 새 위젯(복사본 · 들여온 것)에 그 본문을 → 그 위젯에 적을 mat
  function seedNew(id, b) {
    const at = Date.now(), v = { blocks: clone(b.blocks), chars: b.chars || 0, at };
    Docs.seed(id, v); seen.set(id, at);
    Store.putBody(id, v).catch(() => U.toast('메모 본문을 저장소에 쓰지 못했어요 — 이 화면에는 남아 있어요', 4000));
    return at;
  }

  /* ---------- 판 · 타래의 메모 칸 — 서식 있는 메모(mat)는 서식 그대로 읽기만(누르면 보기 창에서 고침) · 없으면 전처럼 글(시각 표) ---------- */
  function plainBox(box) {   // 서식 그림을 걷고 전처럼 쓰는 칸으로
    const R = box._mr; if (!R) return; box._mr = null;
    if (R.ed) { try { R.ed.destroy(); } catch (e) { /* */ } }
    box.classList.remove('vb-rich', 'vb-more'); box.removeAttribute('title'); box.removeAttribute('data-mid'); box.setAttribute('contenteditable', 'plaintext-only'); box.innerHTML = ''; box._vt = null;
  }
  // 칸보다 길면 아래 끝을 옅게(더 있다는 표 — 칸 크기가 바뀌면 다시 셈)
  const more = box => setTimeout(() => { if (box.isConnected) box.classList.toggle('vb-more', !!box._mr && box.scrollHeight > box.clientHeight + 2); }, 80);
  function wire(box) {
    if (box._mrW) return; box._mrW = true;
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => more(box)).observe(box);
    // 서식 있는 메모를 누르면 보기 창에서 고침(링크는 제 일 · 글자를 고르는 중이면 그대로)
    box.addEventListener('click', ev => {
      if (!box._mr || ev.defaultPrevented || ev.button) return;
      if (ev.target.closest && ev.target.closest('a[href], .r.lk, .r.dl')) return;
      const s = getSelection(); if (s && !s.isCollapsed && box.contains(s.anchorNode)) return;
      const id = box.dataset.mid; if (!id || typeof Watch === 'undefined' || !Watch.edit) return;
      ev.preventDefault(); Watch.edit(id);
    });
  }
  function paint(box, w) {
    if (!box || !w) return;
    if (!w.mat || !can(w) || !w.id) { plainBox(box); VTime.fill(box, w.memo, w); return; }
    const sig = JSON.stringify([w.mat, w.memo || '', w.vid || '', w.dur || '']);
    if (box._mr && box._mr.sig === sig) return;
    if (!box._mr) {
      if (document.activeElement === box) box.blur();
      box._mr = { sig: '', ed: null, tries: 0 }; box.setAttribute('contenteditable', 'false'); box.classList.add('vb-rich'); box.title = okVid(w) ? '서식 있는 메모 — 누르면 보기 창에서 고쳐요' : '서식 있는 메모 — 누르면 창에서 고쳐요'; wire(box);
    }
    const R = box._mr; R.sig = sig; box.dataset.mid = w.id;
    const asText = () => { if (R.ed) { try { R.ed.destroy(); } catch (e) { /* */ } R.ed = null; box.innerHTML = ''; box._vt = null; } VTime.fill(box, w.memo, w); more(box); };
    if (!R.ed) asText();   // 편집기 · 본문을 불러오는 동안은 글로(시각 표는 그대로 눌림)
    Docs.ready().then(() => fetchBody(w)).then(r => {
      if (!box.isConnected || box._mr !== R || R.sig !== sig) return;
      if (r.st !== 'ok') {   // 못 읽음 — 글로 보이고 조금 뒤 다시(몇 번까지)
        asText();
        if (r.st !== 'none' && ++R.tries <= 6) setTimeout(() => { if (!box.isConnected || box._mr !== R || R.sig !== sig) return; const wn = S.items[w.id]; R.sig = ''; if (wn) paint(box, wn); }, 4000);
        return;
      }
      R.tries = 0;
      if (toPlain(r.b.blocks, okVid(w)).slice(0, MAXP) !== String(w.memo || '')) { asText(); return; }   // 본문이 글과 다름(옛 판이 글만 고침) — 글이 이김
      if (R.ed) { try { R.ed.destroy(); } catch (e) { /* */ } }
      box.innerHTML = ''; box._vt = null; const host = el('<div class="vb-med"></div>'); box.appendChild(host);
      R.ed = Editor.mount(host, { doc: { id: w.id, name: '', styles: null, fmt: null }, readOnly: true, load: async () => ({ blocks: r.b.blocks, chars: r.b.chars }) });
      VTime.chipWatch(host);   // v4.11.2 시각 단추는 줄 끝에서 갈라지지 않게(칸이 다시 그려지면 host째 버려짐)
      more(box);
    }).catch(() => { /* 글로 보인 채 */ });
  }

  /* ---------- v5.1 ‘창으로’ 단추 — 링크 · 그림 · 파일 메모 칸 오른쪽 위(마우스를 올리면 보임 · vbox.css) → 보기 창에서 그 메모(끝에 커서) ---------- */
  function winBtn(id, cls) {
    const b = el(`<button type="button" class="vb-mwin${cls ? ' ' + cls : ''}" title="창에서 메모 쓰기 — 서식 · 크게 보기" aria-label="창에서 메모 쓰기">${Icons.ui('full', 'ic')}</button>`);
    b.addEventListener('pointerdown', ev => ev.stopPropagation());   // 판 · 타래 창의 누르기(고르기 풀기 · 끌기)와 섞이지 않게 — 위젯 고르기(잡는 단계)는 그대로
    b.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); if (typeof Watch !== 'undefined' && Watch.edit) Watch.edit(id); });
    return b;
  }

  return { MAXP, okVid, can, isDoc, fromPlain, toPlain, isFancy, tidy, linkify, load, put, bodyOf, seedNew, paint, plainBox, winBtn, rich: w => !!(w && w.mat && can(w)) };
})();
