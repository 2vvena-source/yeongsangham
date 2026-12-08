/* ============================================================
   hangul.js · 한글 자모로 맞추기 (3-3c).
   / 메뉴·@ 문서 찾기처럼 치는 대로 거르는 목록에 쓴다. 글자를 초성·중성·종성으로 풀고 겹받침·겹모음도 풀어
   비교하므로, 조합 중인 글자('북ㅁ', '북맠', '콜앙')도 '북마크'·'콜아웃'에 맞는다. 띄어쓰기·대소문자는 보지 않는다.
   초성만 쳐도 찾는다('ㄱㅈㅁㅈ' → 감정 문장, 'ㅂㅁㅋ' → 북마크) — 찾는 글이 자음만이면 이름의 첫소리끼리도 비교한다.
   점수(작을수록 위): 이름 앞부분 0 · 이름의 낱말 앞 1 · 별명 앞 2 · 이름 가운데 3 · 별명 가운데 4 · 안 맞음 -1
   ============================================================ */
const Hangul = (() => {
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  // 겹받침·겹모음은 치는 차례대로 푼다(ㄺ = ㄹ+ㄱ, ㅘ = ㅗ+ㅏ). 쌍자음(ㄲ ㄸ ㅃ ㅆ ㅉ)은 한 번에 치므로 그대로
  const SPLIT = { 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ',
    'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ' };
  const cache = new Map();
  // 글 → 자모 줄. 한글 음절은 풀고, 낱자모(ㅁ, ㅘ…)도 같은 꼴로, 그 밖의 글자는 소문자로 그대로
  function jamo(s, keepSpace) {
    s = String(s == null ? '' : s).toLowerCase(); if (!keepSpace) s = s.replace(/\s+/g, '');
    const key = (keepSpace ? '1' : '0') + s; if (cache.has(key)) return cache.get(key);
    let out = '';
    for (const ch of s) {
      const c = ch.charCodeAt(0);
      if (c >= 0xAC00 && c <= 0xD7A3) { const i = c - 0xAC00, v = JUNG[Math.floor((i % 588) / 28)], f = JONG[i % 28]; out += CHO[Math.floor(i / 588)] + (SPLIT[v] || v) + (SPLIT[f] || f); }
      else out += SPLIT[ch] || ch;
    }
    if (cache.size > 4000) cache.clear(); cache.set(key, out); return out;
  }
  // 첫소리(초성)만: 한글 음절은 초성, 그 밖의 글자는 소문자 그대로(띄어쓰기는 뺌)
  function cho(s) { let out = ''; for (const ch of String(s == null ? '' : s).toLowerCase().replace(/\s+/g, '')) { const c = ch.charCodeAt(0); out += (c >= 0xAC00 && c <= 0xD7A3) ? CHO[Math.floor((c - 0xAC00) / 588)] : ch; } return out; }
  const choOnly = q => /^[ㄱ-ㅎ]+$/.test(q) && [...q].every(ch => CHO.includes(ch));   // 자음(첫소리로 쓰이는 것)만으로 된 찾는 글
  const at = (whole, words, a, f) => { const i = f(whole).indexOf(a); if (i < 0) return -1; if (i === 0) return 0; return words.some(w => f(w).startsWith(a)) ? 1 : 3; };
  // 한 이름에 대한 점수: 0 앞부분 · 1 낱말 앞 · 3 가운데 · -1 안 맞음. 초성만 친 경우는 첫소리 비교 점수와 더 좋은 쪽
  function score(q, text) {
    const a = jamo(q); if (!a) return 0; const words = String(text).split(/\s+/);
    let s = at(text, words, a, jamo);
    const qc = String(q).replace(/\s+/g, ''); if (choOnly(qc)) { const c = at(text, words, qc, cho); if (c >= 0 && (s < 0 || c < s)) s = c; }
    return s;
  }
  // 이름들과 별명들 중 가장 좋은 점수. 별명은 한 단계 아래(앞 2 · 가운데 4)
  function rank(q, names, aliases) {
    let s = -1; const take = v => { if (v >= 0 && (s < 0 || v < s)) s = v; };
    for (const n of names || []) take(score(q, n));
    for (const a of aliases || []) { const v = score(q, a); take(v < 0 ? -1 : v <= 1 ? 2 : 4); }
    return s;
  }
  // 목록 거르기: get(item) → { names, aliases }. 점수 순(같으면 원래 차례)
  function filter(q, items, get) {
    const out = []; items.forEach((it, i) => { const g = get(it); const s = rank(q, g.names, g.aliases); if (s >= 0) out.push({ it, s, i }); });
    out.sort((x, y) => x.s - y.s || x.i - y.i); return out.map(x => x.it);
  }
  return { jamo, cho, score, rank, filter };
})();
