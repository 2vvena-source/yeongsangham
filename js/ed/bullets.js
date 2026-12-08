/* ============================================================
   bullets.js · 불릿 만들기 (3-3e ③, '나만의 불릿'). 목록 하나의 모양 = bl: [최상위, 2단계, 3단계] — 4단계부터는 3단계 모양.
   단계 하나 = { m, f?, z? }
     m  도형 disc ● · ring ○ · sq ■ · sqo □ · dia ◆ · diao ◇ · up ▲ · upo △ · down ▼ · downo ▽ · left ◀ · lefto ◁ · right ▶ · righto ▷ · ast * · ref ※
        숫자 n 1. · n0 01. · r i. · R I.   글자 a a. · A A. · kc ㄱ. · ks 가.
     f  틀(테두리만, 속은 투명): c 원 · s 둥근 네모 · p 세로로 긴 둥근 네모
     z  크기 -2 ~ 2
   bl은 이어진 목록과 그 아래 불릿 모두에 같은 값으로 적는다(옮겨도 모양이 따라간다). v0.20의 bs('up' 등)는 [bs, bs 빈 도형, bs 빈 도형]으로 읽는다.
   그리기: marker(단계, 차례) → span.bb. 숫자·글자는 이어진 불릿끼리 1, 2, 3…(사이에 다른 블록이 끼면 다시 1). 틀 안에서는 마침표 없이.
   패널: open({ x, y, host, spec, level, onChange(spec), onClose(changed) }) — 문서 글꼴 창·색 창과 같은 틀(.pick)
   ============================================================ */
const Bullets = (() => {
  const { $, $$, el, esc } = U;
  // 도형: [모양 클래스, 빈 도형이면 1, 보기, 이름]
  const SHAPE = {
    disc: ['', 0, '●', '동그라미'], ring: ['', 1, '○', '빈 동그라미'], sq: ['sq', 0, '■', '네모'], sqo: ['sq', 1, '□', '빈 네모'],
    dia: ['dia', 0, '◆', '마름모'], diao: ['dia', 1, '◇', '빈 마름모'], up: ['up', 0, '▲', '위 삼각형'], upo: ['up', 1, '△', '빈 위 삼각형'],
    down: ['down', 0, '▼', '아래 삼각형'], downo: ['down', 1, '▽', '빈 아래 삼각형'], left: ['left', 0, '◀', '왼쪽 삼각형'], lefto: ['left', 1, '◁', '빈 왼쪽 삼각형'],
    right: ['right', 0, '▶', '오른쪽 삼각형'], righto: ['right', 1, '▷', '빈 오른쪽 삼각형'], ast: ['ast', 0, '*', '별표'], ref: ['ref', 0, '※', '참고표']
  };
  const TEXT = { n: '숫자 1. 2. 3.', n0: '두 자리 숫자 01. 02.', r: '로마 숫자 i. ii. iii.', R: '로마 숫자 I. II. III.', a: '알파벳 a. b. c.', A: '알파벳 A. B. C.', kc: '자음 ㄱ. ㄴ. ㄷ.', ks: '가나다 가. 나. 다.' };
  const FRAMES = [['', '틀 없음'], ['c', '원'], ['s', '둥근 네모'], ['p', '세로로 긴 둥근 네모']];
  const GROUPS = [['도형', ['disc', 'ring', 'sq', 'sqo', 'dia', 'diao', 'ast', 'ref']], ['삼각형', ['up', 'upo', 'down', 'downo', 'left', 'lefto', 'right', 'righto']], ['숫자', ['n', 'n0', 'r', 'R']], ['글자', ['a', 'A', 'kc', 'ks']]];
  const LEVELS = ['최상위', '2단계', '3단계'];
  const DEF = [{ m: 'disc' }, { m: 'ring' }, { m: 'ring' }];
  const ZS = { '-2': 0.7, '-1': 0.85, '0': 1, '1': 1.2, '2': 1.45 };
  const KC = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ', KS = '가나다라마바사아자차카타파하';
  const clone = o => JSON.parse(JSON.stringify(o));

  const roman = n => { if (n < 1 || n > 3999) return String(n); const T = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, r] of T) while (n >= v) { s += r; n -= v; } return s; };
  const alpha = n => { let s = ''; while (n > 0) { n--; s = String.fromCharCode(97 + n % 26) + s; n = Math.floor(n / 26); } return s; };
  // 차례 i(1부터)의 글자
  function label(m, i) {
    switch (m) {
      case 'n': return String(i); case 'n0': return String(i).padStart(2, '0');
      case 'r': return roman(i).toLowerCase(); case 'R': return roman(i);
      case 'a': return alpha(i); case 'A': return alpha(i).toUpperCase();
      case 'kc': return i <= KC.length ? KC[i - 1] : String(i); case 'ks': return i <= KS.length ? KS[i - 1] : String(i);
    }
    return '';
  }
  const okLv = x => x && (SHAPE[x.m] || TEXT[x.m]) ? { m: x.m, ...(['c', 's', 'p'].includes(x.f) ? { f: x.f } : {}), ...(x.z ? { z: Math.max(-2, Math.min(2, Math.round(+x.z) || 0)) } : {}) } : null;
  // 저장값 → 세 단계(빠진 단계는 기본). 쓸 수 없는 값이면 null
  function norm(bl) { if (!Array.isArray(bl) || !bl.some(okLv)) return null; return [0, 1, 2].map(i => okLv(bl[i]) || { ...DEF[i] }).map(x => { if (!x.z) delete x.z; return x; }); }
  const fromBs = bs => SHAPE[bs] && !SHAPE[bs][1] && bs !== 'disc' ? [{ m: bs }, { m: bs + 'o' }, { m: bs + 'o' }] : null;
  // 이 불릿의 목록 모양: 자기 bl → 예전 bs → 물려받은 것 → 기본
  function specOf(b, inherited) { return norm(b.bl) || (b.bs && fromBs(b.bs)) || inherited || DEF; }
  const isDefault = spec => JSON.stringify(norm(spec) || DEF) === JSON.stringify(DEF);
  // 빠른 고르기(블록 메뉴의 ● ▲ ▼ ◀ ▶): 최상위 모양 + 하위는 같은 모양의 빈 도형
  const preset = k => k && fromBs(k) ? fromBs(k) : clone(DEF);
  const presetOf = spec => { const s = norm(spec) || DEF; for (const k of ['', 'up', 'down', 'left', 'right']) if (JSON.stringify(preset(k)) === JSON.stringify(s)) return k; return null; };

  // 표시 요소: 단계 하나와 이어진 불릿 안의 차례
  function marker(lv, i, tag) {
    const x = okLv(lv) || DEF[0], s = SHAPE[x.m], t = TEXT[x.m];
    const e = document.createElement(tag || 'span'); e.setAttribute('aria-hidden', 'true');
    if (x.z) e.style.setProperty('--bz', ZS[x.z]);
    if (x.f) {
      e.className = 'bb fr fr-' + x.f;
      if (t) e.textContent = label(x.m, i || 1);
      else { const k = document.createElement('i'); k.className = 'bbi' + (s[0] ? ' s-' + s[0] : '') + (s[1] ? ' sub' : ''); e.appendChild(k); }
    } else if (t) { e.className = 'bb tx'; e.textContent = label(x.m, i || 1) + '.'; }
    else e.className = 'bb' + (s[0] ? ' s-' + s[0] : '') + (s[1] ? ' sub' : '');
    return e;
  }
  const markerHtml = (lv, i) => marker(lv, i).outerHTML;
  const nameOf = lv => { const x = okLv(lv) || DEF[0]; return (SHAPE[x.m] ? SHAPE[x.m][3] + ' ' + SHAPE[x.m][2] : TEXT[x.m]) + (x.f ? ' · 틀 ' + FRAMES.find(f => f[0] === x.f)[1] : '') + (x.z ? ' · 크기 ' + Math.round(ZS[x.z] * 100) + '%' : ''); };

  // ---------- 패널 ----------
  let cur = null;
  function open(o) {
    close(); if (typeof Picker !== 'undefined') Picker.close(); if (typeof DocStyle !== 'undefined') DocStyle.close();
    let spec = clone(norm(o.spec) || DEF), lv = Math.max(0, Math.min(2, o.level || 0)), changed = false;
    const btn = (attr, inner, title) => `<button type="button" class="bmb" ${attr} title="${esc(title)}">${inner}</button>`;
    const box = el(`<div class="pick bulp" role="dialog" aria-label="불릿 만들기">
      <div class="pk-h"><b>불릿 만들기</b><span>이 목록 전체</span></div>
      <div class="seg bk-lv" role="tablist">${LEVELS.map((n, i) => `<button type="button" role="tab" data-lv="${i}"><span class="bk-tm"></span>${n}</button>`).join('')}</div>
      ${GROUPS.map(([g, keys]) => `<div class="fm-l">${g}</div><div class="bkg">${keys.map(k => btn(`data-m="${k}"`, markerHtml({ m: k }, 1), SHAPE[k] ? SHAPE[k][3] + ' ' + SHAPE[k][2] : TEXT[k])).join('')}</div>`).join('')}
      <div class="bk2"><div><div class="fm-l">틀</div><div class="bkg">${FRAMES.map(([k, n]) => btn(`data-f="${k}"`, k ? `<i class="bkf fr-${k}"></i>` : '–', n)).join('')}</div></div>
        <div><div class="fm-l">크기</div><div class="bksz">${btn('data-z="-1"', '−', '작게')}<output class="bk-zv"></output>${btn('data-z="1"', '+', '크게')}</div></div></div>
      <div class="fm-l">미리 보기</div><div class="bkprev"></div>
      <p class="hint" style="margin:0">고르면 바로 목록에 보입니다. 하위 단계는 <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> · 4단계부터는 3단계 모양.</p>
      <div class="pk-btns"><button type="button" class="ibtn line bk-reset">기본으로</button><button type="button" class="ibtn primary bk-ok">닫기</button></div></div>`);
    document.body.appendChild(box);
    const prevItems = [[0, '첫 만남'], [1, '비 오는 정류장'], [2, '젖은 어깨'], [1, '건네지 못한 우산'], [0, '두 번째 만남']];
    const paint = () => {
      const L = spec[lv];
      $$('[data-lv]', box).forEach(b => { const i = +b.dataset.lv; b.classList.toggle('on', i === lv); b.setAttribute('aria-selected', i === lv ? 'true' : 'false'); const tm = $('.bk-tm', b); tm.replaceChildren(marker(spec[i], 1)); });
      $$('[data-m]', box).forEach(b => b.classList.toggle('on', b.dataset.m === L.m));
      $$('[data-f]', box).forEach(b => b.classList.toggle('on', b.dataset.f === (L.f || '')));
      const z = L.z || 0; $('.bk-zv', box).textContent = Math.round(ZS[z] * 100) + '%'; $('[data-z="-1"]', box).disabled = z <= -2; $('[data-z="1"]', box).disabled = z >= 2;
      // 미리 보기: 진짜 목록과 같은 모양(차례도 단계마다 이어서)
      const pv = $('.bkprev', box); pv.replaceChildren(); const cnt = [0, 0, 0];
      prevItems.forEach(([d, t]) => { cnt[d]++; for (let k = d + 1; k < 3; k++) cnt[k] = 0; const row = el(`<div class="bkpr" style="--pd:${d}"></div>`); row.appendChild(marker(spec[d], cnt[d])); row.appendChild(el(`<span class="bkpt">${esc(t)}</span>`)); pv.appendChild(row); });
    };
    const change = fn => { fn(spec[lv]); spec[lv] = okLv(spec[lv]) || { ...DEF[lv] }; changed = true; paint(); o.onChange && o.onChange(isDefault(spec) ? null : clone(spec)); };
    box.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t || t.disabled) return;
      if (t.dataset.lv !== undefined) { lv = +t.dataset.lv; paint(); return; }
      if (t.dataset.m) { change(L => { L.m = t.dataset.m; }); return; }
      if (t.dataset.f !== undefined) { change(L => { if (t.dataset.f) L.f = t.dataset.f; else delete L.f; }); return; }
      if (t.dataset.z) { change(L => { L.z = Math.max(-2, Math.min(2, (L.z || 0) + (+t.dataset.z))); if (!L.z) delete L.z; }); return; }
      if (t.classList.contains('bk-reset')) { spec = clone(DEF); changed = true; paint(); o.onChange && o.onChange(null); return; }
      if (t.classList.contains('bk-ok')) close();
    });
    box.addEventListener('pointerdown', e => { if (!e.target.closest('input')) e.preventDefault(); });   // 패널을 눌러도 편집기 고르기·초점은 그대로
    const onKey = e => { if (e.key === 'Escape' && !document.querySelector('.menu') && !Array.from(document.querySelectorAll('.backdrop')).some(b => !b.hidden && !(o.host && b.contains(o.host)))) { e.preventDefault(); e.stopPropagation(); close(); } };   // v0.39: 편집기를 품은 창(게시판 카탈로그)은 ‘위에 뜬 창’이 아님
    document.addEventListener('keydown', onKey, true);
    // 자리: 문서(편집기) 옆 빈 곳 — 목록을 가리지 않게. 넓은 곳이 없으면(폰) 화면 아래에 붙인다
    const place = () => {
      const W = box.offsetWidth, H = box.offsetHeight; let x = null, y = (o.y || 100) - 40;
      // 문서 창 바깥 → 없으면 글 줄(편집기) 바깥 — 왼쪽 먼저, 그다음 오른쪽
      for (const hr of [o.frame, o.host].filter(Boolean).map(e => e.getBoundingClientRect())) {
        if (hr.left - W - 14 >= 8) { x = hr.left - W - 14; break; }
        if (hr.right + 14 + W <= innerWidth - 8) { x = hr.right + 14; break; }
      }
      if (x == null) { if (innerWidth < 700) { box.classList.add('sheet'); return; } x = o.x || 100; }
      box.style.left = Math.max(8, Math.min(x, innerWidth - W - 8)) + 'px'; box.style.top = Math.max(8, Math.min(y, innerHeight - H - 8)) + 'px';
    };
    paint(); place();
    const onDoc = e => { if (!box.contains(e.target)) close(); };
    setTimeout(() => document.addEventListener('pointerdown', onDoc, true), 0);
    cur = { box, onDoc, onKey, done: () => o.onClose && o.onClose(changed) };
  }
  function close() {
    if (!cur) return; const c = cur; cur = null;
    document.removeEventListener('pointerdown', c.onDoc, true); document.removeEventListener('keydown', c.onKey, true); c.box.remove(); c.done();
  }
  return { SHAPE, TEXT, DEF, norm, specOf, isDefault, preset, presetOf, marker, markerHtml, label, nameOf, open, close, isOpen: () => !!cur };
})();
