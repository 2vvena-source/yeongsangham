/* ============================================================
   vtime.js · 영상 시각(v4.6 — 작가가 고른 추천 ★2 ‘시각 링크’ · 12/9 13:51 건의
     ‘문서를 쓰다 영상 시각 넣기 → 이 영상함의 영상을 썸네일로 고르고(찾기도) → 몇 분 몇 초 → 문서에 ‘영상 이름 · 12:40’ 링크 · 누르면 그 장면부터 · 한 문서에 여러 영상’)
     ① 메모 속 시각 — 영상 위젯 메모 · 타래 영상 장 메모에 적은 @12:40 · @1:02:03은 작은 시각 단추(.vb-ts — ▶ 12:40, @는 숨김).
        v4.6.2(작가 12/10 12:05 ‘@12:40 이런 식으로 붙일 걸 — 그냥 숫자만 되면 나중에 숫자 쓸 때 잘못될 수 있으니’): @를 붙인 것만 · 그냥 12:40은 글 그대로.
        영상 길이를 알고 그보다 뒤면 흐린 단추(누르지 않음 · ‘영상 길이보다 뒤’ 풍선). 누르면 유튜브 그 장면부터(새 탭) · 메모를 쓰는 중에는 보통 글(@도 보임 — 글은 그대로 저장)
        · 쓰는 중에는 메모 아래 줄에 ‘@12:40처럼 쓰면 …’ 알림(vbox.css).
     ② 영상 시각 넣기 — 문서 창 도구줄 ‘영상 시각’ · 글을 쓰는 곳 어디서나 Ctrl+Shift+K(문서 창 · 판의 글 위젯 · 텍스트 · 타래 메모 장).
        고르는 창(U.dialog — 찾기 창의 결): ① 영상 고르기 = 찾기 칸 + 썸네일 격자(영상함 · 스크랩존 · 상자 전부 · 같은 영상은 하나 · 18개씩 + 더 보기)
          → ② 시각 = 고른 영상 + 분 · 초 칸 + 영상 길이 막대 + 넣을 글(‘영상 이름 · 12:40’ — 고쳐도 됨 · 글자를 골라 두고 열었으면 그 글자) → 넣기.
        타래의 메모 장 · 문서 장에서 열면 바로 앞 영상 장을 골라 둔 채 ②부터. 커서가 본문에 없으면(문서 창) 맨 끝에.
        넣는 것 = 작가 편집기의 보통 링크(꾸밈 link — youtube.com/watch?v=…&t=…s). 편집기 파일(js/ed)은 고치지 않음 — 커서 자리에 편집기와 같은 글자 덩어리
        (span.r.lk + data-m)를 넣고 편집기에 input을 알림 → 편집기가 덩어리를 읽어 저장 · 되돌리기(Ctrl+Z).
     ③ 문서 속 시각 링크를 누르면 — 작은 메뉴(작가 링크 메뉴의 결 · 작가 12/10 09:50 물음 ③ ‘(가)로’): 맨 위 ‘12:40부터 보기’ · 영상함에서 그 영상 보기 · 시각 바꾸기 · 링크 지우기(읽기만인 곳은 앞 둘).
        모양 = 재생 표 ▶ + 테라코타(vbox.css — 주소에 youtube.com/watch?v= 와 &t= 가 든 링크).
   ============================================================ */
const VTime = (() => {
  const { $, $$, esc } = U;
  if (!Icons.UI.play) Icons.UI.play = '<path d="M8 5.5v13l10-6.5z"/>';
  const short = (s, n = 40) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const PAGE = 18;   // 격자 한 번에(3칸 × 6줄) — ‘더 보기’마다 그만큼 더
  const ZW = '​';

  /* ---------- 시각 ---------- */
  const pad = n => String(n).padStart(2, '0');
  const fmt = s => { s = Math.max(0, Math.floor(+s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${pad(m)}:${pad(x)}` : `${m}:${pad(x)}`; };
  const durSec = d => { const m = String(d || '').trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) : 0; };
  const clock = s => { const m = String(s || '').trim().match(/^(?:(\d+):)?(\d{1,3}):(\d{1,2})$/); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) : null; };   // 칸에 ‘12:40’ · ‘1:02:03’을 통째로 쳤을 때
  const whole = s => { const m = String(s || '').match(/^(?:(\d{1,2}):)?(\d{1,2}):([0-5]\d)$/); if (!m || (m[1] != null && +m[2] > 59)) return null; return (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]); };   // v4.11.1 온전한 시각 글자(1:05 · 1:02:03 — 초는 두 자리) → 초 · 쓰다 만 것(1:0 · 1:)은 null
  // 메모 속 시각: 앞뒤가 숫자 · 쌍점이 아닌 12:40 · 1:02:03(뒤로 보기 없이 — 옛 사파리도)
  const RE = /@((\d{1,2}):([0-5]\d)(?::([0-5]\d))?)(?![\d:])/g;   // v4.6.2 @를 붙인 시각만(작가 12/10 12:05)
  const urlT = (vid, t) => `https://www.youtube.com/watch?v=${vid}&t=${Math.max(0, Math.floor(+t || 0))}s`;
  const parseT = t => { const m = String(t || '').match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/); return m ? (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0)) : 0; };
  // 유튜브 시각 링크 → { vid, t } (시각 없는 유튜브 링크 · 다른 주소는 null)
  function parseLink(href) {
    try {
      const u = new URL(href), h = u.hostname.replace(/^(www|m)\./, ''); let vid = '';
      if (h === 'youtube.com' && u.pathname === '/watch') vid = u.searchParams.get('v') || '';
      else if (h === 'youtu.be') vid = u.pathname.slice(1);
      else return null;
      if (!/^[\w-]{11}$/.test(vid) || !u.searchParams.has('t')) return null;
      return { vid, t: parseT(u.searchParams.get('t')) };
    } catch (e) { return null; }
  }
  const play = (vid, t) => window.open(urlT(vid, t), '_blank', 'noopener');
  const okVid = w => (w && w.vid && /^[\w-]{11}$/.test(w.vid) && (w.kind2 || 'video') !== 'playlist' ? w.vid : '');

  /* ---------- ① 메모 속 시각 ---------- */
  // v4.11 글 속의 @시각들 [{ i(자리 — @부터), len(@ 포함 길이), tok('12:40'), s(초) }] — memo.js가 메모 글 ↔ 서식 글(시각 링크)을 오갈 때
  function scan(text) {
    const out = []; let m; RE.lastIndex = 0; text = String(text || '');
    while ((m = RE.exec(text))) out.push({ i: m.index, len: 1 + m[1].length, tok: m[1], s: m[4] != null ? (+m[2]) * 3600 + (+m[3]) * 60 + (+m[4]) : (+m[2]) * 60 + (+m[3]) });
    return out;
  }
  function memoHtml(text, max) {
    let out = '', last = 0, m; RE.lastIndex = 0;
    while ((m = RE.exec(text))) {
      const tok = m[1], st = m.index, s = m[4] != null ? (+m[2]) * 3600 + (+m[3]) * 60 + (+m[4]) : (+m[2]) * 60 + (+m[3]);
      const chip = (max && s > max)   // 영상보다 뒤 — 흐린 단추(누르지 않음)로 알려 줌
        ? `<span class="vb-ts bad" title="영상 길이(${fmt(max)})보다 뒤예요 — 시각을 확인해 주세요"><span class="vb-at">@</span>${esc(tok)}</span>`
        : `<span class="vb-ts" data-t="${s}" title="${tok}부터 보기"><span class="vb-at">@</span>${esc(tok)}</span>`;
      out += esc(text.slice(last, st)) + chip; last = st + 1 + tok.length;
    }
    return last ? out + esc(text.slice(last)) : null;
  }
  // 메모 칸 채우기 — 쓰는 중(초점)이면 건드리지 않음 · 시각이 없으면 글 그대로
  function fill(box, text, w) {
    if (!box || document.activeElement === box) return;
    text = String(text || ''); const vid = okVid(w), h = vid ? memoHtml(text, durSec(w.dur)) : null;
    if (h == null) { if (box._vt || box.textContent !== text) { box.textContent = text; box._vt = null; } return; }
    if (box._vt === h && box.textContent === text) return;
    box.innerHTML = h; box._vt = h;
  }
  // 시각 표를 누르면 그 장면부터(쓰는 중이 아니었을 때만 — 쓰는 중이면 커서 자리). v4.10 바로 유튜브로 가지 않고 고르는 칸이 먼저(보기 창이 그 영상이면 그 장면으로)
  function wireMemo(box, getW, onPlay) {   // v4.10 onPlay(vid, t) — 보기 창의 메모(누르면 창이 그 장면으로). 없으면 고르는 칸(보면서 메모 · 유튜브) — watch.js
    let was = false;
    box.addEventListener('pointerdown', () => { was = document.activeElement === box; }, true);
    box.addEventListener('blur', () => setTimeout(() => fill(box, box.textContent, getW()), 0));   // v4.6.1 나오면 바로 표로 — 쓰는 중에 이미 저장됐으면(멈춤 0.6초) 다시 그리기가 오지 않으므로
    box.addEventListener('mousedown', ev => { if (document.activeElement !== box && ev.target.closest && ev.target.closest('.vb-ts[data-t]')) ev.preventDefault(); });   // 글 칸에 초점이 가지 않게(흐린 단추는 눌러 고치게)
    box.addEventListener('click', ev => {
      const ts = ev.target.closest && ev.target.closest('.vb-ts[data-t]'); if (!ts || was) return;
      const w = getW(), vid = okVid(w); if (!vid) return;
      ev.preventDefault(); ev.stopPropagation(); if (document.activeElement === box) box.blur();
      const t = +ts.dataset.t || 0;
      if (onPlay) onPlay(vid, t); else if (typeof Watch === 'undefined' || !Watch.chip(w, t, ev)) play(vid, t);
    });
  }

  // v4.6.2 판의 영상 위젯 메모 — 칸에 들어가는 줄 수만큼만(반쯤 잘린 줄 없이 · 넘치면 … ) · 위젯 크기가 바뀌면 다시 셈(CSS --vb-ml)
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(es => es.forEach(x => fitNote(x.target))) : null;
  function fitNote(note) {
    if (!note) return; const memo = note.querySelector('.vb-memo'); if (!memo) return;
    if (ro && !note._vtFit) { note._vtFit = true; ro.observe(note); }   // 처음 놓일 때 · 크기가 바뀔 때마다 다시
    if (!note.isConnected) return;
    const cs = getComputedStyle(note), meta = note.querySelector('.vb-meta');
    const lh = parseFloat(getComputedStyle(memo).lineHeight) || 19; const gap = parseFloat(cs.rowGap) || 0;
    const avail = note.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0) - (meta && meta.offsetHeight ? meta.offsetHeight + gap : 0);
    const n = String(Math.max(1, Math.min(12, Math.floor((avail + 1) / lh))));
    if (memo.style.getPropertyValue('--vb-ml') !== n) memo.style.setProperty('--vb-ml', n);
  }

  /* ---------- 영상 모음(고르는 창) ---------- */
  // 찾기와 같은 곳(영상함 · 스크랩존 · 상자 — 지금 공간 먼저 · 최근 것부터) · 같은 영상은 하나(먼저 나온 자리)
  function pool() {
    const seen = new Set(), out = [];
    for (const r of Find.pool()) {
      const v = r.box ? r.b : r.i; if (!v || (!r.box && v.kind !== 'video')) continue;
      const k2 = r.box ? (v.kind || 'video') : (v.kind2 || 'video'), vid = v.vid;
      if (k2 === 'playlist' || !vid || !/^[\w-]{11}$/.test(vid) || seen.has(vid)) continue;
      seen.add(vid); out.push(Object.assign({ vid, v }, r));
    }
    return out;
  }
  const rowOf = vid => pool().find(r => r.vid === vid) || null;
  const nameOf = r => (r ? Find.titleOf(r) : '');   // 모음에 없는 영상은 preRow가 kind를 채움(‘제목 없음 · 번호’)
  const metaOf = r => [r.v.channel || '', r.v.dur ? `길이 ${r.v.dur}` : ''].filter(Boolean).join(' · ');
  const thumbHtml = r => { const src = M.thumbSrc(r.v); return `${src ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">` : Canvas.PLAY}${r.v.dur ? `<span class="vb-dur">${esc(r.v.dur)}</span>` : ''}`; };

  /* ---------- ② 고르는 창 ---------- */
  let cur = null;   // { d, done, step, rows, at, lim, keep, sel, t, mine, pre, ok }
  function pick(o = {}) {
    if (cur) return Promise.resolve(null);
    return new Promise(resolve => {
      const W = { d: null, done: null, step: 1, rows: [], at: 0, lim: 0, keep: false, sel: null, t: Math.max(0, +o.t || 0), mine: !!o.text, text: o.text || '', pre: o.prefix || '', bare: !!o.bare };   // bare(v4.11) = 글자가 시각뿐인 링크(메모의 ▶ 3:27) — ‘넣을 글’ 없이 시각만 바꿈
      cur = W;
      if (typeof Docs !== 'undefined' && Docs.ready && typeof Hangul === 'undefined') Docs.ready().then(() => { if (cur === W && W.step === 1) draw(); }, () => {});   // 작가 Hangul(초성) — 오면 다시 그림
      const body = `<div class="vb-vt1"><div class="vb-fhd"></div><div class="dlist vb-vtg" role="listbox" aria-label="영상"></div></div>
        <div class="vb-vt2" hidden>
          <div class="vb-vtpick"><span class="vb-vtth"></span><span class="vb-vtinfo"><b></b><small></small></span><button type="button" class="ibtn vb-vtback" data-a="back" title="다른 영상 고르기">${Icons.ui('back', 'ic')}<span>다른 영상</span></button></div>
          <div class="vb-vtrow"><span class="vb-vtlab">시각</span><span class="vb-vtclock"><span class="vb-vth" hidden><input id="vt-h" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="시간"><i>시간</i></span><input id="vt-m" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="분"><i>분</i><input id="vt-s" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="초"><i>초</i></span><span class="vb-vtnow"></span></div>
          <div class="vb-vtbar"><input type="range" id="vt-r" min="0" max="0" step="1" aria-label="영상 안의 자리 — 끌어서 고르기"><div class="vb-vtticks"><span>0:00</span><span class="vb-vtend"></span></div></div>
          <div class="field vb-vttx"><label for="vt-txt">넣을 글</label><input id="vt-txt" autocomplete="off" spellcheck="false"></div>
        </div>`;
      U.dialog({ title: '영상 시각 넣기', text: '영상을 고르고 몇 분 몇 초인지 정하면 — 글에 ‘영상 이름 · 12:40’ 링크가 들어가요', cls: 'vb-vt', fields: [{ id: 'q', label: '찾기', placeholder: '제목 · 채널 · 메모 — 초성(ㅎㄱ)도 돼요' }], body, ok: '넣기', focus: false, onMount: (d, done) => {
        W.d = d; W.done = done;
        { const bd = $('.dlg-body', d), f = $('.dlg-f', d); if (bd && f) f.after(bd); }   // 찾기 칸이 위 · 격자는 그 아래(찾기 창 그대로)
        W.ok = $('button.primary', d);
        // Enter = ① 고른 영상으로 ② 넣기(작가 창은 Enter에 칸 값을 돌려주고 닫음 — 이 창은 제 값)
        d.addEventListener('keydown', ev => { if (ev.key !== 'Enter' || ev.isComposing || (ev.target.closest && ev.target.closest('button, textarea, [contenteditable="true"]'))) return; ev.preventDefault(); ev.stopPropagation(); if (W.step === 1) choose(W.rows[W.at]); else finish(); }, true);
        // 확인 단추: ① 고른 영상으로 ② 넣기(작가 창의 ‘확인’이 칸 값을 돌려주기 전에 — 이 창은 제 값을 돌려줌)
        d.addEventListener('click', ev => { if (W.ok && ev.target.closest('button.primary') === W.ok) { ev.preventDefault(); ev.stopPropagation(); if (W.step === 1) choose(W.rows[W.at]); else finish(); } }, true);
        const inp = $('#f-q', d); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('spellcheck', 'false');
        inp.addEventListener('input', () => { W.at = 0; W.lim = 0; draw(); });
        inp.addEventListener('keydown', ev => {
          const k = ev.key, n = W.rows.length; if (!n && k !== 'Enter') return;
          if (k === 'ArrowRight' && inp.selectionStart === inp.value.length && inp.value) return;   // 칸 안의 글자 사이를 옮길 때는 그대로
          const step = k === 'ArrowDown' ? 3 : k === 'ArrowUp' ? -3 : (k === 'ArrowRight' && !inp.value) ? 1 : (k === 'ArrowLeft' && !inp.value) ? -1 : 0;
          if (step) { ev.preventDefault(); ev.stopPropagation(); mark(W.at + step); }
          else if (k === 'Enter' && !ev.isComposing) { ev.preventDefault(); ev.stopPropagation(); choose(W.rows[W.at]); }
        });
        $('.vb-vtg', d).addEventListener('click', ev => {
          if (ev.target.closest('.vb-fmore')) { W.lim = (W.lim || 0) + PAGE; W.keep = true; draw(); inp.focus({ preventScroll: true }); return; }
          const b = ev.target.closest('.vb-vtc'); if (b) choose(W.rows[+b.dataset.k]);
        });
        $('[data-a="back"]', d).addEventListener('click', () => { W.step = 1; show(); });
        const hI = $('#vt-h', d), mI = $('#vt-m', d), sI = $('#vt-s', d), rg = $('#vt-r', d), tx = $('#vt-txt', d);
        const fromFields = () => { const c = clock(mI.value); if (c != null) { setT(c, true); return; }   // ‘12:40’을 통째로 — 치는 동안은 칸을 다시 쓰지 않음(떠나거나 Enter면 고른 꼴로)
          const n = x => Math.max(0, parseInt(String(x.value || '').replace(/\D/g, ''), 10) || 0); setT(n(hI) * 3600 + n(mI) * 60 + n(sI), true); };
        [hI, mI, sI].forEach(x => {
          x.addEventListener('input', fromFields);
          x.addEventListener('change', () => setT(W.t));   // 칸을 떠나면 고른 꼴로(75초 → 1분 15초)
          x.addEventListener('focus', () => x.select());
          x.addEventListener('keydown', ev => {
            if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') { ev.preventDefault(); ev.stopPropagation(); const u = x === sI ? 1 : x === mI ? 60 : 3600; setT(W.t + (ev.key === 'ArrowUp' ? u : -u)); x.select(); }
            else if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); ev.stopPropagation(); finish(); }
          });
        });
        rg.addEventListener('input', () => setT(+rg.value || 0));
        rg.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); finish(); } });
        tx.addEventListener('input', () => { W.mine = !!tx.value.trim(); });
        tx.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); ev.stopPropagation(); finish(); } });
        const pre = o.pre ? (rowOf(o.pre.vid) || preRow(o.pre)) : null;
        if (pre) { W.sel = pre; W.step = 2; }
        show();
      } }).then(v => { if (cur === W) cur = null; resolve(v && v.vid ? v : null); });
    });
  }
  // 모음에 없는 영상(지운 위젯의 링크를 고칠 때 등) — 링크의 영상 번호만으로
  const preRow = p => { if (!p || !okVid(p)) return null; const v = Object.assign({ kind: 'video' }, p); return { vid: p.vid, v, box: false, i: v, page: false, host: v, sp: M.space(), p: null }; };
  function draw() {
    const W = cur; if (!W || W.step !== 1 || !W.d) return;
    const inp = $('#f-q', W.d), q = (inp.value || '').trim(), P = pool(), all = q ? Find.filter(q, P) : P;
    if (!W.lim) W.lim = PAGE; W.rows = all.slice(0, W.lim);
    W.at = W.rows.length ? Math.max(0, Math.min(W.at, W.rows.length - 1)) : 0;
    const more = all.length - W.rows.length;
    $('.vb-fhd', W.d).textContent = q ? (all.length ? `찾은 영상 ${all.length}개${more > 0 ? ` — ${W.rows.length}개 보는 중` : ''}` : '') : (all.length ? `최근에 담은 영상${more > 0 ? ` — ${all.length}개 중 ${W.rows.length}개` : ''}` : '');
    const g = $('.vb-vtg', W.d), st = g.scrollTop;
    g.innerHTML = (W.rows.map((r, k) => `<button type="button" class="vb-vtc${k === W.at ? ' on' : ''}" role="option" aria-selected="${k === W.at}" data-k="${k}" title="${esc(nameOf(r))}"><span class="vb-vtth">${thumbHtml(r)}</span><b>${esc(nameOf(r))}</b><small>${esc(Find.whereOf(r))}</small></button>`).join('')
      + (more > 0 ? `<button type="button" class="drow vb-fmore" data-a="more">${Icons.ui('chevron', 'ic')}<span>더 보기 — ${Math.min(PAGE, more)}개 더${more > PAGE ? ` (남은 것 ${more}개)` : ''}</span></button>` : ''))
      || `<div class="hint vb-fnone">${q ? '맞는 영상이 없어요 — 다른 낱말로, 또는 초성(ㅎㄱ)으로 찾아보세요' : '아직 담은 영상이 없어요 — 유튜브 링크를 붙여넣으면 여기 나와요'}</div>`;
    if (W.keep) { g.scrollTop = st; W.keep = false; }
    if (W.ok) W.ok.disabled = !W.rows.length;
    if (U.fades) U.fades();
  }
  function mark(k) {
    const W = cur; if (!W || !W.rows.length) return; W.at = Math.max(0, Math.min(W.rows.length - 1, k));
    $$('.vb-vtc', W.d).forEach(b => { const on = +b.dataset.k === W.at; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); if (on) b.scrollIntoView({ block: 'nearest' }); });
  }
  function choose(r) { const W = cur; if (!W || !r) return; W.sel = r; W.step = 2; show(); }
  const autoText = W => `${W.pre || short(nameOf(W.sel), 24) || '영상'} · ${fmt(W.t)}`;
  function setT(t, typing) {
    const W = cur; if (!W || !W.d || !W.sel) return; const d = W.d, max = durSec(W.sel.v.dur);
    t = Math.max(0, Math.floor(+t || 0)); if (max && t > max) t = max; W.t = t;
    if (!typing) { const h = Math.floor(t / 3600); $('#vt-h', d).value = h ? String(h) : ''; $('#vt-m', d).value = String(h ? Math.floor(t % 3600 / 60) : Math.floor(t / 60)); $('#vt-s', d).value = pad(t % 60); }
    $('#vt-r', d).value = String(t);
    $('.vb-vtnow', d).textContent = max ? `${fmt(t)} / ${fmt(max)}` : fmt(t);
    if (!W.mine) $('#vt-txt', d).value = autoText(W);
  }
  function show() {
    const W = cur; if (!W || !W.d) return; const d = W.d, one = W.step === 1;
    $('.dlg-f', d).hidden = !one; $('.vb-vt1', d).hidden = !one; $('.vb-vt2', d).hidden = one;
    if (W.ok) { W.ok.textContent = one ? '이 영상으로' : '넣기'; W.ok.disabled = false; }
    if (one) { draw(); setTimeout(() => { if (cur === W) $('#f-q', d).focus(); }, 0); return; }
    const r = W.sel, max = durSec(r.v.dur), long = max >= 3600 || W.t >= 3600;
    $('.vb-vtpick .vb-vtth', d).innerHTML = thumbHtml(r);
    $('.vb-vtinfo b', d).textContent = nameOf(r) || `영상 ${r.vid}`;
    $('.vb-vtinfo small', d).textContent = metaOf(r) || (r.p ? Find.whereOf(r) : '');
    $('.vb-vth', d).hidden = !long;
    const rg = $('#vt-r', d); rg.max = String(max || Math.max(W.t, 3600)); $('.vb-vtbar', d).hidden = !max; $('.vb-vtend', d).textContent = max ? fmt(max) : '';
    $('#vt-txt', d).value = W.mine ? W.text : ''; $('.vb-vttx', d).hidden = W.bare;
    setT(W.t);
    setTimeout(() => { if (cur === W && W.step === 2) { const m = $('#vt-m', d); m.focus(); m.select(); } }, 0);
  }
  function finish() {
    const W = cur; if (!W || W.step !== 2 || !W.sel) return;
    const text = W.bare ? fmt(W.t) : (($('#vt-txt', W.d).value || '').trim() || autoText(W));
    W.done({ vid: W.sel.vid, t: W.t, text, row: W.sel.p ? W.sel : null });
  }

  /* ---------- 글에 넣기(작가 편집기 — 파일은 그대로) ---------- */
  // 글을 쓰는 곳 = 작가 편집기(.edoc)의 고칠 수 있는 블록 글(.bt) — 한 줄 칸(.one)은 빼고
  function spot(node) { const n = node && (node.nodeType === 1 ? node : node.parentElement); const bt = n && n.closest ? n.closest('.bt') : null; const host = bt && bt.closest('.edoc'); return bt && host && !host.classList.contains('one') && bt.isContentEditable ? { bt, host } : null; }
  function caret() {
    const s = getSelection(); if (!s || !s.rangeCount) return null; const r = s.getRangeAt(0), a = spot(r.startContainer); if (!a) return null;
    const b = spot(r.endContainer), x = r.cloneRange(); if (!b || b.bt !== a.bt) x.collapse(true);   // 블록을 넘어 고른 것 — 앞 자리에
    return { r: x, bt: a.bt, host: a.host };
  }
  const idOf = host => { const h = host && host.closest('[data-wb]'); if (h) return h.dataset.wb; const w = typeof Docs !== 'undefined' && Docs.win ? Docs.win() : null; return w && w.el.contains(host) ? w.id : null; };
  // 타래의 메모 장 · 문서 장 — 바로 앞(앞 장을 따라)의 영상 장
  function prevVideo(id) {
    const p = id && S.items[id]; if (!p || !Tarae.isPage(p)) return null;
    const seen = new Set([p.id]); let x = p.prev ? S.items[p.prev] : null;
    while (x && !seen.has(x.id) && x.tarae === p.tarae && !x.trashed) { if (x.kind === 'video' && okVid(x)) return x; seen.add(x.id); x = x.prev ? S.items[x.prev] : null; }
    return null;
  }
  const keepM = sp => { let m = {}; try { m = JSON.parse(sp.dataset.m || '{}') || {}; } catch (e) { m = {}; } return m; };
  // 커서 자리(또는 고른 글자 자리)에 링크 덩어리 → 편집기에 알림
  function put(at, href, text, marks) {
    const { r, bt } = at; if (!bt.isConnected || !bt.isContentEditable) { U.toast('글 칸이 닫혔어요 — 다시 열고 넣어 주세요', 3000); return false; }
    bt.focus({ preventScroll: true });
    if (r.collapsed) out(at);   // v4.11.1 커서가 다른 링크 글자 안 — 그 링크 밖(뒤)에 넣음(속에 넣으면 앞뒤 글이 그 링크가 됨)
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    r.deleteContents();
    const m = Object.assign({}, marks || {}, { link: href }); delete m.doc;
    const sp = document.createElement('span'); sp.className = 'r lk'; sp.dataset.m = JSON.stringify(m); sp.title = href; sp.textContent = text;
    const z = document.createTextNode(ZW);   // 링크 밖 자리 — 이어 치는 글이 링크에 붙지 않게(편집기가 읽을 때 빠짐)
    const f = document.createDocumentFragment(); f.appendChild(sp); f.appendChild(z); r.insertNode(f);
    const c = document.createRange(); c.setStart(z, 1); c.collapse(true); s.removeAllRanges(); s.addRange(c);
    bt.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertReplacementText' }));
    guard(bt, z);
    return true;
  }
  // 링크 바로 뒤 보이지 않는 글자(z) — 이어 치는 글(한글 조합도)이 링크 밖에 가게 두었다가, 글자가 아닌 키(Enter · 지우기 · 화살표 …) · 누르기 · 나가기에 지움
  //   (편집기는 글을 읽을 때 이 글자를 빼지만 커서 자리는 화면 글자로 세므로 — 줄 나누기 · 커서 옮기기 전에 화면과 글을 맞춤)
  function guard(bt, z) {
    let done = false, comp = false;
    const off = () => { done = true; bt.removeEventListener('keydown', onKey, true); bt.removeEventListener('beforeinput', onBi, true); bt.removeEventListener('compositionstart', onCs); bt.removeEventListener('compositionend', onCe); bt.removeEventListener('focusout', onOut); document.removeEventListener('pointerdown', onPd, true); };
    const clean = () => {
      if (done) return; off(); if (!z.isConnected || !z.data.includes(ZW)) return;
      const s = getSelection(), at = s.rangeCount && s.anchorNode === z && s.isCollapsed ? s.anchorOffset : null;
      const cut = at == null ? 0 : (z.data.slice(0, at).match(new RegExp(ZW, 'g')) || []).length;
      z.data = z.data.replace(new RegExp(ZW, 'g'), '');
      if (at != null) { const r = document.createRange(); if (z.data.length) r.setStart(z, Math.max(0, at - cut)); else r.setStartBefore(z); r.collapse(true); s.removeAllRanges(); s.addRange(r); }
      if (!z.data.length) z.remove();
    };
    // v4.11.1 꾸밈 키만 누른 것(Shift · 한/영 …)과 자판이 조합 중이라 알린 키(229 — 폰 자판은 지우기도 이렇게 옴)는 지나감: 여기서 지우면 다음 글자가 링크에 붙음. 그 대신 글 넣기가 아닌 고침(지우기 · 줄 나누기 · 붙여넣기 …)은 beforeinput에서도 맞춤
    const onKey = e => { if (comp || e.isComposing || e.key === 'Process' || e.keyCode === 229 || MODK.test(e.key || '') || (e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey)) return; clean(); };
    const onBi = e => { if (comp || e.isComposing || /^insert(Text|CompositionText|FromComposition)$/.test(e.inputType || '')) return; clean(); };
    const onCs = () => { comp = true; }, onCe = () => { comp = false; };
    const onPd = () => clean(), onOut = () => setTimeout(clean, 0);
    bt.addEventListener('keydown', onKey, true); bt.addEventListener('beforeinput', onBi, true); bt.addEventListener('compositionstart', onCs); bt.addEventListener('compositionend', onCe); bt.addEventListener('focusout', onOut); document.addEventListener('pointerdown', onPd, true);
  }
  const MODK = /^(Shift|Control|Alt|AltGraph|Meta|OS|CapsLock|NumLock|ScrollLock|Fn|FnLock|Hyper|Super|Symbol|SymbolLock|HangulMode|HanjaMode|Hangul|Hanja|KanaMode|Eisu|Alphanumeric|NonConvert|Convert|ModeChange|Dead|Unidentified)$/;
  const isLk = x => !!(x && x.nodeType === 1 && x.classList && x.classList.contains('r') && (x.classList.contains('lk') || x.classList.contains('dl')));
  // v4.11.2 글자가 시각뿐인 시각 링크(단추 ▶ 3:27)는 한 덩어리 — 재생 표 ▶ 는 따로 선 상자(밑줄이 닿지 않게 inline-block)라 그 뒤에서 줄이 바뀔 수 있다(줄 끝에 ▶ 만 남고 3:27은 다음 줄).
  //   그런 링크에 표(.vt-chip — vbox.css: 줄바꿈 없음)를 달아 둔다. 편집기가 글을 다시 그리면 표가 사라지므로 chipWatch가 그 칸의 바뀜을 보고 다시 단다(표는 class뿐 — 편집기가 읽는 것(data-m · 글자)은 그대로)
  function chips(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('.r.lk').forEach(sp => {
      let on = false; const m = keepM(sp);
      if (m.link && parseLink(m.link)) { const T = sp.textContent.replace(new RegExp(ZW, 'g'), ''), x = whole(T); on = x != null && fmt(x) === T; }
      if (sp.classList.contains('vt-chip') !== on) sp.classList.toggle('vt-chip', on);
    });
  }
  function chipWatch(root) {
    if (!root || typeof MutationObserver === 'undefined') return null;
    let raf = 0; const run = () => { raf = 0; if (root.isConnected) chips(root); };
    const mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(run); });
    mo.observe(root, { childList: true, subtree: true, characterData: true });
    chips(root); return mo;
  }
  // v4.11.1 커서(고른 글자 없음)가 링크 글자 안이면 그 링크 밖으로 — 맨 앞이면 앞 · 아니면 뒤(가운데여도 링크를 둘로 가르지 않음). ‘@ 지금 시각’ · 영상 시각 넣기가 링크 속에 들어가지 않게
  function out(at) {
    const r = at && at.r; if (!r || !r.collapsed) return;
    const n = r.startContainer, e = n.nodeType === 1 ? n : n.parentElement, sp = e && e.closest ? e.closest('.r.lk, .r.dl') : null;
    if (!sp || sp === at.bt || !at.bt.contains(sp)) return;
    const pre = document.createRange(); pre.selectNodeContents(sp); pre.setEnd(n, r.startOffset);
    if (pre.toString().replace(new RegExp(ZW, 'g'), '')) r.setStartAfter(sp); else r.setStartBefore(sp);
    r.collapse(true);
  }
  // v4.11.1 시각 단추의 가장자리 — 커서가 닫힌 링크(closed(sp) — 보기 창 메모의 ‘글자가 시각뿐인 그 영상의 시각 링크’ ▶ 3:27)의 바로 뒤 · 줄 맨 앞 단추의 바로 앞에 놓이면, 단추 밖의 보이지 않는 자리(z)로 옮겨 둔다.
  //   브라우저는 링크 바로 뒤에서 치는 글을 그 링크 글자에 붙인다(커서가 링크 안 끝 · 뒤 글의 맨 앞 · 그 사이 어느 꼴이어도 — ▶ 1:00우산이 통째로 단추가 됨). 줄 맨 앞 링크의 바로 앞도 같다(앞에 글이 있으면 그 글에 붙어 괜찮음).
  //   뒤처리는 guard: 글자가 아닌 키 · 누르기 · 나가기에 z를 지우고 커서를 맞춤(커서만 지나갈 때는 그 뒤 다시 이리로 옴 — 남는 것 없음). 자판 조합 중 · 손가락(마우스)을 누른 동안에는 부르지 않는다(watch.js)
  function edge(root, closed) {
    const s = getSelection(); if (!s || !s.rangeCount || !s.isCollapsed) return false;
    const n = s.anchorNode, o = s.anchorOffset; if (!n || !root.contains(n)) return false;
    const a = spot(n); if (!a || document.activeElement !== a.bt) return false; const bt = a.bt;
    const cl = x => isLk(x) && x.parentNode === bt && closed(x);
    let sp = null, end = false;
    if (n.nodeType === 3) {
      const p = n.parentNode;
      if (p === bt) { if (o === 0 && n.data.charAt(0) !== ZW && cl(n.previousSibling)) { sp = n.previousSibling; end = true; } }   // 링크 바로 뒤 글의 맨 앞
      else if (cl(p)) { if (o >= n.length && !n.nextSibling) { sp = p; end = true; } else if (o === 0 && !n.previousSibling) sp = p; }   // 링크 글자 안의 맨 끝 · 맨 앞
    } else if (n === bt) { const pv = n.childNodes[o - 1], nx = n.childNodes[o]; if (cl(pv)) { sp = pv; end = true; } else if (cl(nx)) sp = nx; }   // 블록 자리(노드 사이)
    if (!sp) return false;
    if (!end) { const pv = sp.previousSibling; if (pv && !isLk(pv) && pv.nodeName !== 'BR') return false; }   // 앞에 글(꾸민 글)이 있으면 치는 글은 그 글에 — 그대로
    const z = document.createTextNode(ZW); if (end) sp.after(z); else sp.before(z);
    const c = document.createRange(); c.setStart(z, 1); c.collapse(true); s.removeAllRanges(); s.addRange(c);
    guard(bt, z);
    return true;
  }
  // v4.11.3 글자로 친 @시각을 바로 단추로 — 시각 뒤에 띄어쓰기 · 문장부호처럼 시각을 잇지 않는 글자를 치면(k = 방금 들어온 글자 수 — 커서 바로 앞) · Enter를 누르는 순간(k = 0 — 커서가 시각 바로 뒤)
  //   그 ‘@1:20’을 그 영상의 시각 링크(▶ 1:20)로 바꾼다. 메모에서 나올 때까지 기다리지 않음(작가 12/11 21:21 v4.11 검수 4 ‘창 머리가 뭔지 모르겠음 · 작은 창에서는 안 됨’ — 누를 곳을 찾지 않아도 되게).
  //   커서 앞 글이 한 글 노드 안에서 ‘@m:ss’ · ‘@h:mm:ss’로 끝날 때만 · 링크 · 문서 링크 · 코드 글자 · 코드 블록 안은 그대로 · 영상 길이보다 뒤면 글 그대로 → { far, max }.
  //   꾸민 글(굵게 · 글자색 …) 덩어리 안이면 그 덩어리를 셋으로 갈라 단추를 글 칸 바로 아래에 둔다(꾸밈은 단추에도 그대로 — 단추 가장자리 지킴 edge가 알아보게). 바꾼 뒤 편집기에 input(insertReplacementText) — put과 같은 길
  const TAIL = /@((\d{1,2}):([0-5]\d)(?::([0-5]\d))?)$/;
  function typed(root, w, k) {
    k = k || 0;
    const s = getSelection(); if (!s || !s.rangeCount || !s.isCollapsed) return null;
    const n = s.anchorNode, o = s.anchorOffset; if (!n || n.nodeType !== 3 || !root.contains(n)) return null;
    const a = spot(n); if (!a || document.activeElement !== a.bt) return null; const bt = a.bt;
    if (bt.parentElement && bt.parentElement.classList.contains('t-code')) return null;
    const pe = n.parentNode; if (pe !== bt && pe.closest && pe.closest('.r.lk, .r.dl, .r.cd')) return null;
    const end = o - k; if (end < 5) return null;
    if (/[\d:]/.test(n.data.charAt(end))) return null;   // 시각을 잇는 숫자 · 쌍점이 뒤에 있으면 아직 쓰는 중(@1:20:30)
    const m = n.data.slice(0, end).match(TAIL); if (!m) return null;
    const vid = okVid(w); if (!vid) return null;
    const sec = m[4] != null ? (+m[2]) * 3600 + (+m[3]) * 60 + (+m[4]) : (+m[2]) * 60 + (+m[3]);
    const max = durSec(w.dur); if (max && sec > max) return { far: m[1], max: fmt(max) };
    const i = end - m[0].length, href = urlT(vid, sec), tok = fmt(sec);
    const mk = (marks, t) => { const f = document.createElement('template'); f.innerHTML = Editor.runsHtml([Object.assign({}, marks, { t })]); return f.content.firstChild; };
    let link = null, after = null;
    if (pe !== bt && pe.parentNode === bt && pe.childNodes.length === 1 && isEl(pe, 'r') && typeof Editor !== 'undefined' && Editor.runsHtml) {
      const mm = keepM(pe); delete mm.link; delete mm.doc;
      const t0 = n.data.slice(0, i), t2 = n.data.slice(end), out = [];
      if (t0) out.push(mk(mm, t0));
      link = mk(Object.assign({}, mm, { link: href }), tok); out.push(link);
      if (t2) { after = mk(mm, t2); out.push(after); }
      pe.replaceWith(...out);
      after = after && (after.nodeType === 3 ? after : after.firstChild);
    } else {
      const r = document.createRange(); r.setStart(n, i); r.setEnd(n, end); r.deleteContents();
      link = document.createElement('span'); link.className = 'r lk'; link.dataset.m = JSON.stringify({ link: href }); link.title = href; link.textContent = tok;
      r.insertNode(link);   // 글 노드를 갈라 그 사이에(앞 글 · 단추 · 뒤 글)
      after = link.nextSibling && link.nextSibling.nodeType === 3 ? link.nextSibling : null;
    }
    const c = document.createRange();
    if (k && after && after.length >= k) c.setStart(after, k); else c.setStartAfter(link);   // 방금 친 글자 뒤(띄어쓰기 뒤) · Enter면 단추 바로 뒤(편집기가 거기서 줄을 나눔)
    c.collapse(true); s.removeAllRanges(); s.addRange(c);
    bt.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertReplacementText' }));
    return { t: sec };
  }
  const isEl = (x, c) => !!(x && x.nodeType === 1 && x.classList && x.classList.contains(c));
  function unlink(sp) {
    const bt = sp.closest('.bt'); if (!bt || !bt.isContentEditable) return;
    const m = keepM(sp); delete m.link; let n;
    if (Object.keys(m).length) { n = document.createElement('span'); n.className = 'r'; n.dataset.m = JSON.stringify(m); n.textContent = sp.textContent; } else n = document.createTextNode(sp.textContent);
    bt.focus({ preventScroll: true }); sp.replaceWith(n);
    const s = getSelection(), c = document.createRange(); c.setStartAfter(n); c.collapse(true); s.removeAllRanges(); s.addRange(c);
    bt.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContent' }));
  }
  // 창을 열고 → 넣기. at = 커서 자리(없으면 null — 넣지 않음)
  async function ask(at) {
    if (!at || cur) return;
    const sel = at.r.collapsed ? '' : at.r.toString().replace(/\s+/g, ' ').trim();
    const ow = at.host.closest('#vw') && typeof Watch !== 'undefined' && Watch.id ? S.items[Watch.id] : null, own = okVid(ow) ? ow : null;   // v4.11 보기 창의 메모 — 처음 고른 영상 = 보고 있는 그 영상(v5.1 링크 · 그림 · 파일 메모면 전처럼 앞의 영상)
    const pv = own || prevVideo(idOf(at.host));
    const v = await pick({ pre: pv, text: sel && sel.length <= 80 ? sel : '' });
    if (!v) { if (at.bt.isConnected) { at.bt.focus({ preventScroll: true }); const s = getSelection(); s.removeAllRanges(); s.addRange(at.r); } return; }
    if (put(at, urlT(v.vid, v.t), v.text)) U.toast(`‘${short(v.text, 28)}’ 링크를 넣었어요 — 누르면 그 장면부터`, 2600);
  }
  // 문서 창 도구줄 ‘영상 시각’ — 커서가 이 창 본문에 없으면 맨 끝에
  function fromWin() {
    const w = typeof Docs !== 'undefined' && Docs.win ? Docs.win() : null; if (!w) return;
    if (w.mode !== 'edit' || !w.ed) { U.toast('다른 곳에서 고치는 중이에요 — 본문을 한 번 눌러 이쪽에서 고친 뒤 넣어 주세요', 3600); return; }
    let at = caret(); if (at && !w.el.contains(at.bt)) at = null;
    if (!at) { try { w.ed.focusEnd(); } catch (e) { /* */ } at = caret(); if (at && !w.el.contains(at.bt)) at = null; }
    if (!at) { U.toast('본문에서 넣을 자리를 한 번 누른 뒤 써 보세요', 3000); return; }
    ask(at);
  }
  // Ctrl+Shift+K — 글을 쓰는 곳 어디서나(문서 창이 열려 있으면 그 본문 끝에도)
  document.addEventListener('keydown', ev => {
    if (!(ev.ctrlKey || ev.metaKey) || !ev.shiftKey || ev.altKey || ev.isComposing || String(ev.key || '').toLowerCase() !== 'k') return;
    if (cur || document.querySelector('body > .menu, .pick')) return;
    const at = caret(), w = !at && typeof Docs !== 'undefined' && Docs.win ? Docs.win() : null;
    if (!at && !w) return;
    const bds = $$('.backdrop').filter(x => !x.hidden), top = bds[bds.length - 1];
    if (top && !(at && (top.contains(at.bt) || at.bt.closest('#vw')))) return;   // 다른 창이 떠 있으면 그 창 안에서 쓰는 중일 때만(타래 창의 메모 장 등) · v4.11 그 위에 떠 있는 보기 창의 메모도
    ev.preventDefault(); ev.stopPropagation();
    if (at) ask(at); else fromWin();
  }, true);

  /* ---------- ③ 문서 속 시각 링크를 누르면 ---------- */
  document.addEventListener('click', ev => {
    const sp = ev.target && ev.target.closest ? ev.target.closest('.edoc .r.lk') : null; if (!sp) return;
    const m = keepM(sp), L = m.link ? parseLink(m.link) : null; if (!L) return;
    const s = getSelection(), host = sp.closest('.edoc'); if (s && !s.isCollapsed && host.contains(s.anchorNode)) return;   // 글자를 고르는 중 — 편집기 몫
    ev.preventDefault(); ev.stopPropagation();
    if (typeof Watch !== 'undefined' && Watch.link && Watch.link(sp, L, ev)) return;   // v4.11 영상 메모(보기 창 · 판 · 타래)의 그 영상 시각 — 누르면 바로 그 장면(메뉴는 우클릭)
    linkMenu(sp, L, ev.clientX, ev.clientY);
  }, true);
  // v4.11 영상 메모 속 그 영상의 시각 링크 — 누르면 바로 그 장면이라, 시각 바꾸기 · 링크 지우기는 우클릭(길게 누르기)으로
  document.addEventListener('contextmenu', ev => {
    const sp = ev.target && ev.target.closest ? ev.target.closest('.edoc .r.lk') : null; if (!sp) return;
    const m = keepM(sp), L = m.link ? parseLink(m.link) : null; if (!L) return;
    if (!(typeof Watch !== 'undefined' && Watch.mine && Watch.mine(sp, L))) return;
    ev.preventDefault(); ev.stopPropagation();
    linkMenu(sp, L, ev.clientX, ev.clientY);
  }, true);
  async function linkMenu(sp, L, x, y) {
    const ed = !!(sp.closest('.bt') && sp.closest('.bt').isContentEditable), row = rowOf(L.vid), name = nameOf(row);
    const items = [{ header: `${name ? `${short(name, 22)} · ` : ''}${fmt(L.t)}` }, { id: 'play', label: `${fmt(L.t)}부터 보기 — 유튜브`, icon: 'play' }];
    if (row && !row.box) items.push({ id: 'go', label: '영상함에서 그 영상 보기', icon: 'search' });
    else if (row && row.box) items.push({ id: 'go', label: '상자에서 그 영상 보기', icon: 'search' });
    if (ed) items.push({ id: 'edit', label: '시각 바꾸기', icon: 'edit' }, { id: 'rm', label: '링크 지우기', icon: 'x' });
    const a = await U.menu(items, x, y);
    if (a === 'play') play(L.vid, L.t);
    else if (a === 'go') goTo(row);
    else if (a === 'edit') {
      const old = sp.textContent.replace(new RegExp(ZW, 'g'), ''), tail = ` · ${fmt(L.t)}`, auto = old.endsWith(tail), bare = old.trim() === fmt(L.t);   // v4.11 bare = 글자가 그 시각뿐(메모의 ▶ 3:27) — 시각을 바꾸면 글자도 그 시각으로
      const v = await pick({ pre: row ? row.v : { vid: L.vid }, t: L.t, text: auto || bare ? '' : old, prefix: auto ? old.slice(0, -tail.length) : '', bare });
      if (!v || !sp.isConnected) return;
      const bt = sp.closest('.bt'); if (!bt || !bt.isContentEditable) return;
      const r = document.createRange(); r.selectNode(sp); const mk = keepM(sp);
      if (put({ r, bt }, urlT(v.vid, v.t), v.text, mk)) U.toast(`${fmt(v.t)}로 바꿨어요`, 2000);
    }
    else if (a === 'rm') unlink(sp);
  }
  // 그 영상이 있는 자리로(문서 창이면 닫고 — 타래로 돌아가지 않게)
  function goTo(row) {
    if (!row) return;
    const w = typeof Docs !== 'undefined' && Docs.win ? Docs.win() : null; if (w) Docs.close(true);
    if (typeof Docs !== 'undefined' && Docs.textLive) Docs.stopText();
    Find.go(row);
  }

  return { fitNote, fmt, durSec, whole, urlT, parseLink, scan, memoHtml, fill, wireMemo, pool, pick, put, out, edge, typed, chips, chipWatch, ask, fromWin, caret, prevVideo, isOpen: () => !!cur };
})();
