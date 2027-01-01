/* ============================================================
   js/thread.js · 타래(v11) — 떠오르는 대로 한 토막씩 쌓는 글. 책의 쪽에 넣는 조각(zine.js 't: th')이자, 책의 글에서 노션처럼 치는 글(블록)이 사는 곳
     작가 12/28 08:18 — 원문은 설계서 ‘책 다듬기 차례’. 읽은 뜻: 타래는 쪽에 넣는 위젯 · 모양은 고르기(지금의 막대는 그대로 두고, 가볍게 적는 새 모양이 처음) · 토막 사이에 그림 같은 조각 · 구분선(---)과 목록 · 할 일 · 접기 · / 메뉴.
     글은 문서 편집기(js/ed/editor.js)를 그 자리에 앉혀서 씀 — 치는 법 · 꾸밈 막대 · / 메뉴 · 블록 옮기기가 문서와 똑같음(js/ed는 고치지 않음). 편집기를 불러오기 전과 작은 그림에서는 같은 생김새를 여기서 그림(view).
   자료: 조각 { t:'th', lk 모양, fo 글꼴, tm 적은 시간(1 보임 · 0 숨김), bl:[블록 — 문서 편집기의 것 그대로], g 같은 타래의 이름(그림이 끼어 둘로 나뉘었을 때) } · 글 조각(p · side · note …)도 bl이 있으면 블록으로 씀.
       토막 = 맨 바깥 블록의 kn(떠오른 때 — ms). 첫 블록과 구분선 다음 블록은 kn이 없어도 토막의 처음.
       html = 블록을 줄글로 편 것(찾기 · 목록 · 표지 · 글자 수가 전처럼 읽음) — 저장할 때는 빼고, 읽을 때 다시 폄(slim · thaw).
     모양(lk): memo 막메모(처음) · slip 쪽지 · num 번호 · line 타래(막대) · '' 그냥 글
   손길: 빈 줄에서 Enter = 새 토막 · 토막 머리에서 Backspace = 윗토막에 붙임 · 아래 [이어서 떠오른 것] = 새 토막 · 토막 사이의 ＋ = 그 자리에 그림 · 표 · 할 일 … · 오른쪽 위 = 모양 고르기
   어디에 저장하는지는 주인(H = book.js ZH.th)이 앎.
   ============================================================ */
const Thread = (() => {
  const { $, $$, el, esc } = U, ic = k => Icons.ui(k, 'ic'), jc = v => JSON.parse(JSON.stringify(v));
  let H = null; const live = new Set();   // live = 지금 편집기가 앉아 있는 글들
  const now = () => Date.now(), clampN = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- 모양 ---------- */
  const LK = [['memo', '막메모', '<path d="M3 4.5h14M3 15.5h10"/><path d="M3.4 10h.01M7 10h.01M10.6 10h.01M14.2 10h.01" stroke-width="2.1"/>'], ['slip', '쪽지', '<path d="M3 3h11a2 2 0 0 1 2 2v2.4H5a2 2 0 0 1-2-2z"/><path d="M8 10.6h11a2 2 0 0 1 2 2V17H10a2 2 0 0 1-2-2z"/>'], ['num', '번호', '<path d="M4 3.4L5.4 2.6V8M3.4 12.8c.5-1.3 3-1.2 2.6.4-.3 1-1.6 1.7-2.6 3.4H6.2"/><path d="M10.5 5.4H21M10.5 14.8h8"/>'], ['line', '타래', '<circle cx="5" cy="4.6" r="2.1"/><circle cx="5" cy="15.4" r="2.1"/><path d="M5 6.9v6.2M10.5 4.6H21M10.5 15.4h7.5"/>'], ['', '그냥 글', '<path d="M3 4.5h18M3 10h18M3 15.5h11"/>']];
  const lkOf = b => (b && LK.some(x => x[0] === b.lk) ? b.lk : 'memo'), lkName = k => (LK.find(x => x[0] === k) || LK[0])[1], lkIc = k => `<svg viewBox="0 0 24 20" aria-hidden="true">${(LK.find(x => x[0] === k) || LK[0])[2]}</svg>`;
  // 글꼴(fo) — 그 타래 하나에. 없으면 모양의 제 글씨(쪽지 = 손글씨) · 적은 시간(tm) — 1 보임 · 0 숨김 · 없으면 모든 타래에 정해 둔 대로(함의 설정 thTime)
  const FT = [['', '처음 그대로'], ['gm', '지마켓 산스'], ['sans', '고딕'], ['serif', '명조'], ['danjung', '단정해'], ['hand', '손글씨']], foOf = b => (b && b.fo && FT.some(x => x[0] === b.fo) ? b.fo : ''), tmAll = () => { try { return Store.settings().thTime !== 0; } catch (e) { return true; } }, tmOn = b => (b && (b.tm === 0 || b.tm === 1) ? b.tm === 1 : tmAll());

  /* ---------- 블록 — 저장소에서 온 것은 여기서 걸러 읽음(함 주소를 아는 사람은 누구나 쓰므로) ---------- */
  const TY = /^(p|h[123]|sm[123]|dlg|bullet|number|check|quote|toggle|callout|code|hr|image|table|cols|bookmark)$/, EDITLESS = /^(cols|bookmark|table)$/, SOLID = /^(image|table|cols|bookmark|hr)$/;
  const bid = () => 'b' + U.uid(), mk = (type, t, x) => Object.assign({ id: bid(), type: type || 'p', runs: [{ t: t || '' }] }, x || {});
  const okL = u => typeof u === 'string' && /^(https?:\/\/|mailto:)/i.test(u), runsIn = R => (Array.isArray(R) ? R.filter(r => r && typeof r === 'object' && typeof r.t === 'string') : []), txt = b => runsIn(b && b.runs).map(r => r.t).join('');
  function clean(L, d = 0) {
    if (!Array.isArray(L) || d > 8) return []; const seen = new Set();
    return L.filter(b => b && typeof b === 'object').map(b0 => { const b = jc(b0); b.id = /^[\w:-]{1,40}$/.test(b.id || '') && !seen.has(b.id) ? b.id : bid(); seen.add(b.id); if (!TY.test(b.type)) b.type = 'p'; b.runs = runsIn(b.runs); b.runs.forEach(r => { if (r.link != null && !okL(r.link)) delete r.link; }); if (!b.runs.length) b.runs = [{ t: '' }]; if (Array.isArray(b.kids) && b.kids.length) b.kids = clean(b.kids, d + 1); else delete b.kids; if (b.type === 'cols') b.cols = (Array.isArray(b.cols) ? b.cols : []).filter(c => c && typeof c === 'object').map(c => Object.assign({}, c, { id: String(c.id || bid()), blocks: clean(c.blocks, d + 1) })); if (b.kn != null && !(+b.kn > 0)) delete b.kn; return b; });
  }
  const kidsOf = b => (Array.isArray(b.kids) ? b.kids : []).concat(b.type === 'cols' ? (b.cols || []).flatMap(c => c.blocks || []) : []);
  const some = (L, f) => (L || []).some(b => b && (f(b) || some(kidsOf(b), f))), has = L => some(L, b => !!txt(b).trim() || (SOLID.test(b.type) && b.type !== 'hr')) || (L || []).filter(b => b && b.type === 'hr').length > 0;
  const cells = b => (Array.isArray(b.rows) ? b.rows : []).map(r => (Array.isArray(r && r.cells) ? r.cells : []));
  // 블록 → 줄글(html). 꾸밈의 열쇠는 fmt.js와 같음 · 제목은 그 줄의 글자 꾸밈으로 · 목록과 할 일은 앞에 표를 붙여
  const fr = r => { const o = { t: r.t }; ['link', 'c', 'h', 'f', 'hd', 'sz'].forEach(k => { if (r[k]) o[k] = r[k]; }); ['b', 'i', 'u', 's', 'code'].forEach(k => { if (r[k]) o[k] = 1; }); return o; };
  function flat(L) {
    const R = []; let any = false; const line = rs => { if (any) R.push({ t: '\n' }); any = true; rs.forEach(r => String(r.t).split('\n').forEach((s, i) => { if (i) R.push({ t: '\n' }); if (s) R.push(Object.assign({}, r, { t: s })); })); };
    const go = (A, d) => { let n = 0; (A || []).forEach(b => { if (!b) return; n = b.type === 'number' ? n + 1 : 0; const pad = '\u3000'.repeat(d), hd = /^h[123]$/.test(b.type) ? +b.type[1] : b.type === 'toggle' && b.h ? +b.h : 0, pre = pad + (b.type === 'bullet' ? '• ' : b.type === 'number' ? `${n}. ` : b.type === 'check' ? (b.checked ? '☑ ' : '☐ ') : '');
      if (b.type === 'hr') line([]); else if (b.type === 'table') cells(b).forEach(c => line([{ t: pad + c.map(x => txt(x).replace(/\n/g, ' ')).filter(s => s.trim()).join(' · ') }])); else if (b.type === 'cols') (b.cols || []).forEach(c => go(c.blocks, d)); else if (b.type === 'bookmark') line([{ t: pad + String(b.title || b.url || '') }]); else if (b.type !== 'image' || txt(b).trim()) line([...(pre ? [{ t: pre }] : []), ...runsIn(b.runs).filter(r => r.t).map(r => (hd ? Object.assign(fr(r), { hd }) : fr(r)))]);
      go(b.kids, d + 1); }); };
    go(L, 0); while (R.length && R[R.length - 1].t === '\n') R.pop(); return Fmt.out(R);
  }
  // 줄글(html) → 블록. 한 줄이 한 블록 · 줄 전체가 제목 글씨면 제목 블록
  function lines(html) {
    const d = document.createElement('div'); d.innerHTML = Fmt.clean(html, true); const L = [[]]; Fmt.read(d).R.forEach(r => { if (r.t === '\n') L.push([]); else L[L.length - 1].push(r); }); return L;
  }
  const er = r => { const o = { t: r.t }; ['link', 'c', 'h', 'f', 'hd', 'sz'].forEach(k => { if (r[k]) o[k] = k === 'h' && r[k] === 'mark' ? 'n-yellow' : r[k]; }); ['b', 'i', 'u', 's', 'code'].forEach(k => { if (r[k]) o[k] = true; }); return o; };
  const ofLine = R => { const rs = R.map(er), hd = rs.length && rs[0].hd && rs.every(r => r.hd === rs[0].hd) ? rs[0].hd : 0; if (hd) rs.forEach(r => { delete r.hd; }); return Object.assign(mk(hd ? 'h' + hd : 'p'), { runs: rs.length ? rs : [{ t: '' }] }); };
  const from = html => (String(html || '').trim() ? lines(html).map(ofLine) : []);
  const blocksOf = b => { const L = b && Array.isArray(b.bl) ? clean(b.bl) : null; return L && L.length ? L : from(b && b.html); };
  // 책에 저장할 때는 줄글을 빼고(같은 글이 두 벌이면 책의 한도를 두 배로 먹음), 읽을 때 다시 폄
  const slim = z => (Array.isArray(z) && z.some(x => x && Array.isArray(x.bl) && x.html) ? z.map(x => { if (!x || !Array.isArray(x.bl) || !x.html) return x; const n = Object.assign({}, x); delete n.html; return n; }) : z), thaw = z => { (z || []).forEach(x => { if (x && Array.isArray(x.bl)) { x.bl = clean(x.bl); x.html = flat(x.bl); } }); };
  // 첫 토막의 글 — 목록 · 표지의 한 줄
  function lead(b) { const L = blocksOf(b), o = []; for (let i = 0; i < L.length; i++) { if (i && ((L[i].kn && L[i].type !== 'hr') || L[i - 1].type === 'hr') && o.length) break; const t = txt(L[i]).replace(/\s+/g, ' ').trim(); if (t) o.push(t); if (o.join(' ').length > 120) break; } return o.join(' '); }

  /* ---------- 떠오른 때 ---------- */
  // v12 1분 안은 ‘방금’, 그 뒤로는 적은 시각 그대로(3:18 AM) — 오늘이 아니면 날짜를 앞에. 화면을 펴 둔 채 1분이 지나면 그 자리에서 바뀜(ripen)
  const HM = d => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
  function when(t, n0) {
    t = +t; if (!(t > 0)) return ''; const n = n0 || now(), d = new Date(t), q = new Date(n), day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), k = Math.round((day(q) - day(d)) / 864e5), h = HM(d); if (n - t < 60000 && n >= t) return '방금';
    return k <= 0 ? h : k === 1 ? `어제 ${h}` : d.getFullYear() === q.getFullYear() ? `${d.getMonth() + 1}월 ${d.getDate()}일 ${h}` : `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}. ${h}`;
  }
  let tw = 0; const ripen = () => { if (tw) return; tw = setTimeout(() => { tw = 0; live.forEach(r => { if (!r.dead && r.h.isConnected && r.h.querySelector('[data-w="방금"]')) deco(r); }); if ([...live].some(r => !r.dead && r.h.isConnected && r.h.querySelector('[data-w="방금"]'))) ripen(); }, 5000); };
  // 토막 나누기 — 블록마다 { k 토막의 처음, z 끝, n 몇째 토막, w 떠오른 때(앞 토막과 같으면 비움) } · o = { n0 앞 조각에 이미 있던 토막 수 } — 그림이 토막 한가운데에 끼어 나뉘었으면 뒤쪽의 첫 블록은 앞 토막의 이어짐(kn 없음)
  function knots(L, lk, o = {}) {
    if (!lk) return L.map(() => ({ n: 0 })); let n = o.n0 || 0, was = o.w0 || ''; const K = L.map((b, i) => { const h = i > 0 && L[i - 1].type === 'hr' && b.type !== 'hr', k = (!i && !o.n0) || (!!b.kn && b.type !== 'hr') || h; let w = ''; if (k) { n++; const t = when(b.kn); if (t && t !== was) w = t; if (t) was = t; } return { k, n, w, h, f: !i }; }); K.forEach((x, i) => { x.z = i === K.length - 1 || K[i + 1].k || (lk === 'slip' && L[i + 1].type === 'hr'); }); return K;   // 쪽지에서는 구분선이 보이지 않으므로(종이가 갈리는 것이 곧 구분) 그 앞이 토막의 끝
  }

  /* ---------- 그리기(편집기를 불러오기 전 · 작은 그림) — 문서 편집기의 생김새(app.css .blk) 그대로 ---------- */
  const HEXC = /^#[0-9a-f]{3,8}$/i, TOKN = /^[a-z][a-z0-9-]{0,20}$/, cv = c => (HEXC.test(c || '') ? c : TOKN.test(c || '') ? `var(--${c})` : ''), hv = c => (HEXC.test(c || '') ? (c.length === 7 ? c + '59' : c) : TOKN.test(c || '') ? `color-mix(in srgb,var(--${c}) 28%,transparent)` : ''), bgv = c => { if (HEXC.test(c || '')) return c; const m = /^([a-z][a-z0-9-]{0,20})(?::(\d{1,3}))?$/.exec(c || ''); return m ? `color-mix(in srgb,var(--${m[1]}) ${m[2] || 14}%,transparent)` : ''; };
  function rH(r) {
    const c = (r.b ? ' b' : '') + (r.i ? ' i' : '') + (r.u ? ' u' : '') + (r.s ? ' s' : '') + (r.code ? ' cd' : '') + (r.link ? ' lk' : '') + (r.doc ? ' dl' : '') + (/^[123]$/.test(r.hd || '') ? ' hd' + r.hd : ''), z = clampN(Math.round(+r.sz) || 0, -2, 8), s = (cv(r.c) ? `color:${cv(r.c)};` : '') + (hv(r.h) ? `background:${hv(r.h)};` : '') + (z ? `font-size:calc(1em + ${z * 2}px);` : '') + (TOKN.test(r.f || '') ? `font-family:var(--font-${r.f});` : '');
    return c || s ? `<span class="r${c}"${s ? ` style="${s}"` : ''}>${esc(r.t)}</span>` : esc(r.t);
  }
  const dvOf = b => (b && b.dv && b.dv !== 'line' && Zine.RULES.some(x => x[0] === b.dv) ? b.dv : '');   // 구분선의 모양(책의 구분선 조각과 같은 열둘) — 없으면 가는 선
  const rsH = b => runsIn(b.runs).map(rH).join('') + (/\n$/.test(txt(b)) ? '<br>' : ''), okU = u => (/^https?:\/\/[^\s<>"'`]+$/i.test(String(u || '').trim()) ? String(u).trim() : '');
  function view(L, K, sub = 0) {
    let n = 0; return (L || []).map((b, i) => {
      const t = TY.test(b.type) ? b.type : 'p', k = K && K[i], kd = t === 'toggle' ? (/^[123]$/.test(b.h || '') ? 'h' + b.h : 'p') : /^(h[123]|sm[123]|quote|callout|code|dlg)$/.test(t) ? t : 'p', st = (cv(b.c) ? `color:${cv(b.c)};` : '') + (b.bg && bgv(b.bg) ? `background:${bgv(b.bg)};` : '') + (/^(image|bookmark)$/.test(t) ? `--iw:${clampN(+b.w || 100, 10, 100)}%;` : '') + (cv(b.mk) ? `--mk:${cv(b.mk)};` : ''); n = t === 'number' ? n + 1 : 0;
      const cx = `blk t-${t}${t === 'hr' && dvOf(b) ? ' dv' : ''} k-${kd}${b.align === 'c' ? ' al-c' : b.align === 'r' ? ' al-r' : ''}${b.bg ? ' has-bg' : ''}${t === 'toggle' && b.closed ? ' closed' : ''}${t === 'callout' && b.noIcon ? ' noic' : ''}${kc(k)}`, bt = `<div class="bt">${rsH(b)}</div>`;
      let h = bt; if (t === 'hr') h = `<hr>${dvOf(b) ? `<span class="hrl">${Zine.ruleHtml(dvOf(b))}</span>` : ''}<div class="bt"></div>`; else if (t === 'image') h = `<figure class="fig"><img src="${esc(okU(b.img) || (/^(data:image|blob:)/.test(b.img || '') ? b.img : ''))}" alt="" draggable="false" loading="lazy"></figure>${txt(b) ? bt : ''}`;
      else if (t === 'table') h = `<div class="xtw"><div class="xtin"><table class="xtb${b.hr ? ' xhr' : ''}${b.hc ? ' xhc' : ''}"><tbody>${cells(b).map(c => `<tr>${c.map(x => `<td class="xtc"${bgv(x.bg) ? ` style="background:${bgv(x.bg)}"` : ''}><div class="xtct">${rsH(x)}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
      else if (t === 'cols') h = `<div class="colwrap">${(b.cols || []).map(c => `<div class="col"${/^[\d.]{1,8}$/.test(c.w || '') ? ` style="flex:${c.w}"` : ''}>${view(c.blocks)}</div>`).join('')}</div>`; else if (t === 'bookmark') h = `<div class="bmw"><div class="bmk mline"><b>${esc(String(b.title || b.url || '').slice(0, 120))}</b></div></div>`;
      else if (t === 'number') h = `<span class="bn">${n}.</span>${bt}`; else if (t === 'bullet') h = `<i class="bb${sub ? ' sub' : ''}"></i>${bt}`; else if (t === 'check') h = `<span class="bc${b.checked ? ' on' : ''}"></span>${bt}`; else if (t === 'toggle') h = `<span class="tg">${Icons.ui('chevron')}</span>${bt}`; else if (t === 'callout' && !b.noIcon) h = `<span class="ci">${Icons.svg(TOKN.test(b.icon || '') ? b.icon : 'memo', 'ic')}</span>${bt}`;
      return `<div class="${cx}"${st ? ` style="${st}"` : ''}${k && k.w ? ` data-w="${esc(k.w)}"` : ''}${k && k.k ? ` data-n="${k.n}"` : ''}>${h}${b.kids && b.kids.length ? `<div class="kids">${view(b.kids, null, t === 'bullet' ? sub + 1 : 0)}</div>` : ''}</div>`;
    }).join('');
  }
  const kc = k => (!k || !k.n ? '' : (k.k ? ' kn' : '') + (k.h ? ' kh' : '') + (k.f ? ' k0' : '') + (k.z ? ' ke' : '') + (k.n % 2 ? '' : ' kb'));
  const PHT = { memo: '떠오르는 대로 — 빈 줄에서 Enter를 치면 새 토막이 돼요', slip: '한 장에 하나씩', num: '첫째로', line: '여기서부터 이어져요', '': '여기에 써요 — / 를 치면 넣을 것이 나와요' }, ADD = { memo: '이어서 떠오른 것', slip: '한 장 더', num: '그다음', line: '이어서 떠오른 것' };
  // 타래 조각의 속 — o = { n0 · w0 앞 조각에서 이어지는 번호와 때, more 뒤에 이어지는 조각이 있나 }
  function html(b, o = {}) {
    const lk = lkOf(b), L = blocksOf(b), K = knots(L, lk, o), no = !has(L), fo = foOf(b), nt = !tmOn(b); if (nt) K.forEach(k => { k.w = ''; });
    return `<div class="th k-${lk || 'none'}${no ? ' no' : ''}${o.more ? ' more' : ''}${o.n0 ? ' cont' : ''}${fo ? ' fo fo-' + fo : ''}"${fo ? ` style="--thf:var(--font-${fo})"` : ''}${nt ? ' data-nt="1"' : ''} data-lk="${lk}" data-n0="${o.n0 || 0}" data-w0="${esc(o.w0 || '')}">${lk === 'slip' ? '<div class="th-bg" aria-hidden="true"></div>' : ''}<div class="th-ed edoc st" data-thb>${no ? `<div class="blk t-p k-p${lk ? ' kn k0 ke' : ''}"${lk ? ' data-n="' + ((o.n0 || 0) + 1) + '"' : ''}><div class="bt" data-ph="${esc(PHT[lk])}"></div></div>` : view(L, K)}</div>${lk && !o.more ? `<button type="button" class="th-add" data-n="${(o.n0 || 0) + (K.filter(x => x.k).length || 1) + 1}" title="새 토막 — 빈 줄에서 Enter를 쳐도 돼요"><span>${ADD[lk]}</span></button>` : ''}<button type="button" class="th-lk" tabindex="-1" title="타래의 모양 · 글꼴 · 적은 시간" aria-label="타래의 모양">${lkIc(lk)}<span>${lkName(lk)}</span></button></div>`;
  }
  // 글 조각 · 글 칸이 블록을 가졌을 때 — cls = 그 글 칸의 것(글씨는 그 칸의 것을 따름)
  const slot = (L0, cls, ph, at = '') => { const L = clean(L0), no = !has(L); return `<div class="th k-none sl${no ? ' no' : ''}" data-lk=""><div class="${cls} th-ed edoc st" data-thb${at}${ph ? ` data-p0="${esc(ph)}"` : ''}>${no ? `<div class="blk t-p k-p"><div class="bt" data-ph="${esc(ph || '')}"></div></div>` : view(L)}</div></div>`; };

  /* ---------- 편집기 앉히기 — 쪽을 그린 뒤(after) · 다시 그리기 전에 거둠(drop) ---------- */
  const boxOf = h => h.parentElement, tops = h => [...h.children].filter(x => x.classList.contains('blk')), recAt = n => { const h = n && n.closest && n.closest('.th-ed'); return h && h._th ? h._th : null; };
  function after(root) {
    if (!H || !root) return; live.forEach(r => { if (!r.h.isConnected) kill(r); }); const L = $$('.th-ed', root).filter(h => !h._th && !h.closest('.bk-th, [inert]')); if (!L.length) return; L.forEach(h => { look1(boxOf(h)); h.addEventListener('pointerdown', early); });
    if (typeof Editor !== 'undefined') L.forEach(mount); else Docs.ready().then(() => L.forEach(mount)).catch(() => { /* 알림은 docs.js가 */ });
  }
  const early = ev => { const h = ev.currentTarget; if (!h._th && ev.button === 0) h._want = { x: ev.clientX, y: ev.clientY }; };   // 편집기가 오기 전에 누른 자리 — 오는 대로 거기에 커서
  function mount(h) {
    if (!h.isConnected || h._th || !H) return; const q = H.where(h), f = q && H.hold(q); if (!f) return; const B = q.fid ? clean(f.o.fb && f.o.fb[q.fid]) : f.b ? blocksOf(f.b) : [], box = boxOf(h), r = { h, box, q, lk: box.dataset.lk || '', dead: false, fresh: !has(B), ed: null, mo: null }; h._th = r; live.add(r); h.removeEventListener('pointerdown', early);
    r.ed = Editor.mount(h, { doc: { id: `bk:${q.wid}:${q.eid}:${q.iid || ''}:${q.pid}`, name: '', styles: null, fmt: null }, load: async () => ({ blocks: B.length ? B : [mk('p')], chars: 1 }), save: async L => { if (!r.dead) put(r, L); }, count: () => 0, docs: () => Docs.docList(), onGoDoc: id => H.goDoc(id), onEdit: () => typed(r), undoOut: { at: () => (H ? H.undoAt(q) : 0), undo: () => H && H.undo(), redoAt: () => (H && H.canRe() ? 1 : 0), redo: () => H && H.redo() } });   // Ctrl+Z — 그림을 끼우거나 모양을 바꾼 것이 글보다 나중이면 그것부터
    r.mo = new MutationObserver(rs => { let re = false; rs.forEach(m => { m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.classList.contains('slash')) lift(n); else if (n.classList.contains('blk')) re = true; }); m.removedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('blk')) re = true; }); }); if (re) deco(r); }); r.mo.observe(h, { childList: true });
    Promise.resolve().then(() => Promise.resolve()).then(() => { h.classList.remove('st'); if (r.dead) return; if (h._want) { const w = h._want; h._want = null; place(r, w); } });
  }
  function kill(r) { if (!live.has(r)) return; r.dead = true; live.delete(r); if (r.mo) r.mo.disconnect(); if (r.ed) { try { r.ed.destroy(); } catch (e) { /* 이미 내려감 */ } } r.h._th = null; $$('body > .slash.vb-lift').forEach(x => x.remove()); }
  const drop = root => { live.forEach(r => { if (root && !root.contains(r.h)) return; pull(r); kill(r); }); };
  const pull = r => { if (r.dead || !r.ed || !r.ed.dirty) return false; put(r, r.ed.blocks); return true; };
  const commit = () => { let ch = false; live.forEach(r => { if (pull(r)) ch = true; }); return ch; };
  const off = f => live.forEach(r => { if (!f || f(r)) r.dead = true; });   // 자료를 밖에서 고친 글 — 편집기에 남은 옛 글이 덮어쓰지 않게(다음에 그릴 때 새로 앉음)
  function put(r, L0) {
    const f = H && H.hold(r.q, true); if (!f) return; const L = clean(L0); if (r.lk) { if (r.fresh && has(L) && L[0] && !L[0].kn) { const t = now(); L[0].kn = t; const b0 = r.ed && r.ed.blocks[0]; if (b0 && b0.id === L[0].id) b0.kn = t; } L.forEach((b, i) => { if (i && !b.kn && L[i - 1].type === 'hr' && b.type !== 'hr') { b.kn = now(); const x = r.ed && r.ed.blocks[i]; if (x && x.id === b.id) x.kn = b.kn; } }); } if (has(L)) r.fresh = false;
    if (r.q.fid) H.fset(r.q, has(L) ? L : []); else { f.b.bl = has(L) ? L : []; f.b.html = flat(f.b.bl); }
    H.soft(r.q);
  }
  let tk = 0; function typed(r) { if (r.dead) return; const no = !has(r.ed.blocks); if (r.box.classList.contains('no') !== no) { r.box.classList.toggle('no', no); if (!no) H.began(r.q); } if (r.lk === 'slip') slips(r.box); cancelAnimationFrame(tk); tk = requestAnimationFrame(() => H && H.moved && H.moved(r.q)); }
  const byId = (L, id) => { let x = null; some(L, b => { if (b.id === id) x = b; return !!x; }); return x; };
  // 토막의 표 — 편집기가 블록을 다시 그릴 때마다 덧입힘(js/ed는 토막을 모름)
  function deco(r) {
    if (r.dead || !r.ed) return; const L = r.ed.blocks, D = tops(r.h), n0 = +r.box.dataset.n0 || 0, K = knots(L, r.lk, { n0, w0: r.box.dataset.w0 || '' }); if (r.box.dataset.nt) K.forEach(k => { k.w = ''; }); D.forEach((d, i) => { const k = K[i]; if (!k) return; d.classList.remove('kn', 'kh', 'k0', 'ke', 'kb'); kc(k).trim().split(' ').filter(Boolean).forEach(c => d.classList.add(c)); if (k.w) d.dataset.w = k.w; else delete d.dataset.w; if (k.k && k.n) d.dataset.n = k.n; else delete d.dataset.n; });
    r.h.querySelectorAll('.blk.t-hr').forEach(d => { const b = byId(L, d.dataset.id), k = dvOf(b), o = d.querySelector(':scope > .hrl'); d.classList.toggle('dv', !!k); if (o && (!k || o.dataset.k !== k)) o.remove(); if (k && !(o && o.dataset.k === k)) { const x = el(`<span class="hrl" data-k="${k}">${Zine.ruleHtml(k)}</span>`); d.insertBefore(x, d.querySelector(':scope > .bt')); } });
    const no = !has(L); r.box.classList.toggle('no', no); { const bt = D.length === 1 && D[0].querySelector(':scope > .bt'); if (bt && no) bt.dataset.ph = r.lk || !r.h.dataset.p0 ? PHT[r.lk] : r.h.dataset.p0; } const a = $(':scope > .th-add', r.box); if (a) a.dataset.n = n0 + (K.filter(x => x.k).length || 1) + 1; look1(r.box); if (K.some(k => k.w === '방금')) ripen();
  }
  // 쪽지 — 토막마다 종이 한 장. 폭은 글에 맞추고 하나씩 엇갈려 놓음(종이는 편집기 뒤의 층에 그림)
  const seenB = d => !(d.classList.contains('t-hr') && d.closest('.k-slip'));   // 쪽지에서 숨는 구분선은 자리가 없음 — 자리를 잴 때 건너뜀
  const look1 = box => { if (box.dataset.lk === 'slip') slips(box); };
  function slips(box) {
    const h = $(':scope > .th-ed', box), bg = $(':scope > .th-bg', box); if (!h || !bg || !h.clientWidth) return; const D = tops(h).filter(seenB), W = h.clientWidth, G = []; D.forEach(d => { if (d.classList.contains('kn') || !G.length) G.push([]); G[G.length - 1].push(d); d.style.marginLeft = ''; d.style.width = ''; });
    const R = document.createRange(), w = G.map(g => { let m = 0; g.forEach(d => { const l = d.getBoundingClientRect().left; if (d.matches('.t-table, .t-cols, .t-image, .t-bookmark, .t-callout, .t-code')) { m = W * .9; return; } d.querySelectorAll('.bt').forEach(x => { R.selectNodeContents(x); [...R.getClientRects()].forEach(q => { m = Math.max(m, q.right - l); }); }); }); return Math.ceil(clampN(m + 18, 74, W)); });
    G.forEach((g, i) => { const x = g[0].classList.contains('kb') ? W - w[i] : 0; g.forEach(d => { d.style.width = w[i] + 'px'; d.style.marginLeft = x + 'px'; }); }); const y0 = bg.getBoundingClientRect().top;
    const P = G.map((g, i) => { const a = g[0].getBoundingClientRect(), z = g[g.length - 1].getBoundingClientRect(); return `<i class="${g[0].classList.contains('kb') ? 'b' : 'a'}" style="left:${(g[0].classList.contains('kb') ? W - w[i] : 0)}px;top:${(a.top - y0).toFixed(1)}px;width:${w[i]}px;height:${(z.bottom - a.top).toFixed(1)}px"></i>`; }).join(''); if (bg.innerHTML !== P) bg.innerHTML = P;
  }
  addEventListener('resize', () => $$('.th[data-lk="slip"]').forEach(b => { if (!b.closest('.bk-th')) slips(b); }));
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => $$('.th[data-lk="slip"]').forEach(b => { if (!b.closest('.bk-th')) slips(b); }));
  // / 메뉴 · @ — 쪽에 잘리지 않게 화면 맨 위 층으로(docs.js lift와 같은 자리 셈)
  function lift(m) {
    const r0 = m.getBoundingClientRect(); m.classList.add('vb-lift', 'in-bk'); document.body.appendChild(m); const put1 = () => { if (!m.isConnected) { mo.disconnect(); return; } const h = m.offsetHeight, w = m.offsetWidth; let t = r0.top; if (t + h > innerHeight - 8) { const g = getSelection(), c = g && g.rangeCount ? g.getRangeAt(0).getBoundingClientRect() : null, a = c && c.height ? c.top : r0.top - 26; t = Math.max(8, a - h - 4); } m.style.top = t + 'px'; m.style.left = clampN(r0.left, 8, Math.max(8, innerWidth - w - 8)) + 'px'; }, mo = new MutationObserver(put1); mo.observe(m, { childList: true }); put1();
  }

  /* ---------- 커서 ---------- */
  function caret(bt, end) { bt.focus({ preventScroll: true }); const g = getSelection(), r = document.createRange(); r.selectNodeContents(bt); r.collapse(!end); g.removeAllRanges(); g.addRange(r); }
  function place(r, w) {
    if (w === 'end') { tail(r); return; }
    if (w.id) { const d = r.h.querySelector(`.blk[data-id="${CSS.escape(w.id)}"] > .bt`); if (!d || d.closest('.t-hr')) { tail(r); return; } caret(d, false); if (w.off) { const g = getSelection(), t = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); let n = w.off, x; while ((x = t.nextNode())) { if (n <= x.nodeValue.length) { g.collapse(x, n); break; } n -= x.nodeValue.length; } if (!x) caret(d, true); } if (w.slash) d.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: '/' })); see(d); return; }
    let c = null; try { c = document.caretRangeFromPoint ? document.caretRangeFromPoint(w.x, w.y) : null; } catch (e) { c = null; } const n = c && (c.startContainer.nodeType === 1 ? c.startContainer : c.startContainer.parentElement), bt = n && n.closest && n.closest('.bt'); if (bt && r.h.contains(bt)) { bt.focus({ preventScroll: true }); const g = getSelection(); g.removeAllRanges(); g.addRange(c); } else tail(r); }
  const tail = r => { const L = [...r.h.querySelectorAll('.bt[contenteditable="true"]')].filter(x => x.offsetParent), x = L[L.length - 1]; if (x) caret(x, true); return x || null; };
  function focus(h, w = 'end') { const e = h && (h.matches('.th-ed') ? h : $('.th-ed', h)); if (!e) return false; if (e._th && e._th.ed && !e.classList.contains('st')) place(e._th, w); else e._want = w; return true; }   // w = 'end' | { x, y } 누른 자리 | { id 블록, off 글자, slash / 메뉴를 열기 }
  const see = d => { const p = d.closest('.dx-pg'); if (!p) return; const a = d.getBoundingClientRect(), b = p.getBoundingClientRect(); if (a.bottom > b.bottom - 26) p.scrollTop += a.bottom - b.bottom + 44; else if (a.top < b.top + 20) p.scrollTop -= b.top + 20 - a.top; };
  const at0 = bt => { const g = getSelection(); if (!g.rangeCount || !g.isCollapsed || !bt.contains(g.anchorNode)) return false; const r = document.createRange(); r.selectNodeContents(bt); r.setEnd(g.anchorNode, g.anchorOffset); return !r.toString().replace(/\u200b/g, ''); };
  const press = (bt, key) => bt.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, bubbles: true, cancelable: true }));

  /* ---------- 줄글 → 블록(노션처럼 친 것) — fmt.js가 줄 머리의 표를 알아보면 부름 ----------
     글 조각 · 글 칸 하나를 그 자리에서 블록 글로 바꿈: 한 줄이 한 블록, 표를 친 줄만 그 모양으로. o = { R 친 그대로의 글, s 표의 처음, a 표의 끝, k 그 줄이 될 것('/' = 메뉴), x 덧붙일 값 } */
  function turn(h, o) {
    if (!H) return false; if (typeof Editor === 'undefined') { Docs.ready().then(() => { const t = Fmt.at(); if (t && t.h === h && t.a === o.a && h.isConnected) turn(h, o); }).catch(() => { /* 알림은 docs.js가 */ }); return false; }
    const q = H.where(h), f = q && H.hold(q, true); if (!f || (!q.fid && !f.b)) return false; if (q.fid) H.fhtml(q, Fmt.out(o.R)); else f.b.html = Fmt.out(o.R); H.snap({ q, a: o.a });
    const S = R => { const L = [[]]; R.forEach(r => { if (r.t === '\n') L.push([]); else L[L.length - 1].push(r); }); return L; }, i = S(Fmt.cut(o.R, 0, o.s)).length - 1, B = S(o.k === '/' ? o.R : [...Fmt.cut(o.R, 0, o.s), ...Fmt.cut(o.R, o.a, 1e9)]).map(ofLine), b = B[i]; let at = b; if (!b) return false;
    if (o.k === 'hr') { B.splice(i, 0, Object.assign(mk('hr'), o.x || {})); if (i + 2 < B.length && !txt(b)) { B.splice(i + 1, 1); at = B[i + 1]; } } else if (o.k !== '/') { if (o.k === 'toggle' && /^h[123]$/.test(b.type)) b.h = +b.type[1]; b.type = o.k; Object.assign(b, o.x || {}); }   // 글 사이의 줄에서 친 구분선은 그 줄 자리에 — 빈 줄이 하나 더 생기지 않게
    if (q.fid) H.fset(q, B); else { const g = H.hold(q, true); if (!g || !g.b) return false; g.b.bl = B; g.b.html = flat(B); } H.soft(q); H.redraw(q); const n = H.node(q), e = n && $('.th-ed', n); if (e) focus(e, { id: at.id, off: o.k === '/' ? 1 : 0, slash: o.k === '/' }); return true;
  }
  Fmt.onTurn(turn);
  // 커서가 어디 있나 → 되돌린 뒤 그 자리로(book.js가 물음)
  // 방금 손을 뗀 타래로 돌아가 거기서 되돌리기(책의 Ctrl+Z가 부름) — 편집기가 아직 그 글을 쥐고 있을 때만
  function again(r) { if (!r || r.dead || !live.has(r) || !r.ed || !r.h.isConnected || r.back) return false; const l = tops(r.h).pop(), bt = l && l.querySelector('.bt'); if (!bt) return false; const t0 = JSON.stringify(r.ed.blocks); r.back = true; try { bt.focus({ preventScroll: true }); caret(bt, true); bt.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', code: 'KeyZ', ctrlKey: true, bubbles: true, cancelable: true })); } finally { r.back = false; } if (r.dead) return true; const ok = JSON.stringify(r.ed.blocks) !== t0, a = document.activeElement; if (ok && a && r.h.contains(a)) see(a); return ok; }   // r.dead = 편집기에 남은 것이 없어 그 자리에서 책의 걸음으로 이미 되돌림
  function spot() { const a = document.activeElement, r = recAt(a), bt = r && a.closest('.bt'), g = getSelection(); if (bt && g.rangeCount && bt.contains(g.anchorNode)) { const x = document.createRange(); x.selectNodeContents(bt); x.setEnd(g.anchorNode, g.anchorOffset); return { q: r.q, id: bt.parentElement.dataset.id, off: x.toString().length }; } const t = Fmt.at(), q = t && H && H.where(t.h); return q ? { q, a: t.a } : null; }
  function backTo(c) { const n = c && H && H.node(c.q); if (!n) return false; const e = $('.th-ed', n), t = $('[data-zrich], [data-rich]', n); if (e) return focus(e, c.id ? { id: c.id, off: c.off } : 'end'); if (!t) return false; Fmt.caret(t, Math.min(c.a == null ? 1e9 : c.a, Fmt.text(Fmt.read(t).R).length)); return true; }

  /* ---------- 새 토막 ---------- */
  function add(r) {
    if (!r || r.dead || !r.ed) return; const L = r.ed.blocks, z = L[L.length - 1], bare = z && z.type === 'p' && !txt(z) && !kidsOf(z).length; if (bare) { if (L.length > 1 && !z.kn) z.kn = now(); deco(r); const bt = tail(r); if (bt) see(bt); return; }
    if (z && !SOLID.test(z.type) && !/^(toggle|callout|code)$/.test(z.type) && !kidsOf(z).length) { const n = L.length; for (let i = 0; i < 2; i++) { const bt = tail(r); if (!bt) break; press(bt, 'Enter'); const y = r.ed.blocks[r.ed.blocks.length - 1]; if (r.ed.blocks.length > n && y.type === 'p') break; } }   // 편집기의 Enter로 — 되돌리기(Ctrl+Z)가 이어지게
    let y = r.ed.blocks[r.ed.blocks.length - 1]; if (!y || y === z || txt(y) || y.type !== 'p') { r.ed.reset(r.ed.blocks.concat(mk('p'))); y = r.ed.blocks[r.ed.blocks.length - 1]; } y.kn = now(); put(r, r.ed.blocks); deco(r); const bt = tail(r); if (bt) see(bt);
  }
  // 편집기보다 먼저 받는 글쇠(바깥 칸의 capture) — 빈 줄에서 Enter = 새 토막 · 토막 머리에서 Backspace = 윗토막에 붙임
  function onKey(ev) {
    const r = recAt(ev.target); if (!r || r.dead || !r.ed || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey || !/^(Enter|Backspace)$/.test(ev.key) || busy(r)) return; const bt = ev.target.closest('.bt'), d = bt && bt.parentElement; if (!d || d.parentElement !== r.h) return; const L = r.ed.blocks, i = L.findIndex(b => b.id === d.dataset.id), b = L[i]; if (!b) return; if (!r.lk || !i) { const t0 = bt.textContent.replace(/\u200b/g, ''); if (ev.key === 'Enter' && b.type === 'p' && t0 in Fmt.LOOKS && !kidsOf(b).length) { ev.preventDefault(); ev.stopPropagation(); ruleBy(r, b, bt, Fmt.LOOKS[t0]); } return; } const t = bt.textContent.replace(/\u200b/g, '');
    if (ev.key === 'Enter' && b.type === 'p' && t in Fmt.LOOKS && !kidsOf(b).length) { ev.preventDefault(); ev.stopPropagation(); ruleBy(r, b, bt, Fmt.LOOKS[t]); return; }
    if (ev.key === 'Enter') { if (b.type !== 'p' || t || kidsOf(b).length) return; ev.preventDefault(); ev.stopPropagation(); if (b.kn || L[i - 1].type === 'hr') return; b.kn = now(); put(r, L); deco(r); see(d); return; }
    if (!b.kn || !t || !at0(bt) || L[i - 1].type === 'hr') return; ev.preventDefault(); ev.stopPropagation(); delete b.kn; put(r, L); deco(r);
  }
  // *** · === · ~~~ 만 쓰고 Enter — 별 셋 · 두 줄 · 물결 구분선. 편집기의 ‘--- ’ 길로 보낸 뒤 모양만 얹음(되돌리기가 이어지게)
  function ruleBy(r, b, bt, k) { bt.textContent = '--- '; caret(bt, true); bt.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: ' ' })); const x = byId(r.ed.blocks, b.id); if (!x || x.type !== 'hr') return; if (k) x.dv = k; put(r, r.ed.blocks); deco(r); const a = document.activeElement; if (a && a.closest && a.closest('.th-ed') === r.h) see(a); }
  // 구분선을 우클릭 — 모양 고르기
  const ruleGrid = () => [{ header: '구분선 모양' }, { cols: 4, grid: Zine.RULES.map(([k, n]) => ({ id: 'dv:' + k, label: n, ihtml: `<i class="mzr">${Zine.ruleHtml(k)}</i>` })) }];
  function setRule(q, id, k) { const n = H && H.node(q), h = n && $('.th-ed', n), r = h && h._th; if (!r || !r.ed) return; commit(); H.snap({ q }); const b = byId(r.ed.blocks, id); if (!b || b.type !== 'hr') return; if (k == null) { const cut1 = L => L.filter(x => x !== b).map(x => { if (Array.isArray(x.kids)) { x.kids = cut1(x.kids); if (!x.kids.length) delete x.kids; } return x; }), L = cut1(r.ed.blocks); put(r, L); r.ed.reset(L); H.redraw(q); return; } if (k === 'line') delete b.dv; else b.dv = k; put(r, r.ed.blocks); deco(r); }   // k 없음 = 지우기
  // 편집기가 글쇠를 쥐고 있나 — / 메뉴 · @ · 꾸밈 막대 · 블록 고르기(책이 Esc나 화살표를 가져가지 않게)
  const busy = r => !!r && (r.h.matches('.selmode, .xsel, .bselecting') || !!document.querySelector('body > .slash.vb-lift') || !!$('.slash, .bpop', r.h) || !!(r.ed && r.ed.popOpen));
  function key(ev) { const r = recAt(ev.target); if (!r) return false; if (ev.key === 'Escape') { if (busy(r)) return true; const b = $('.bubble:not([hidden])', r.h) || document.querySelector('body > .bubble.float:not(.zl-fmt):not([hidden])'); return !!b; } return !!(ev.target.closest('.bt, .xtct') || r.h === ev.target); }   // true = 책은 손대지 않음

  /* ---------- 토막 사이에 넣기 · 나뉜 타래 잇기 ----------
     그림 같은 조각은 타래를 그 자리에서 둘로 나눠 사이에 놓음(두 쪽은 같은 g — 번호와 막대가 이어짐). 사이의 것을 빼면 다시 하나로(knit). */
  function splitAt(L, i, x, reid) {   // L 쪽의 조각 줄 · i 그 타래의 차례 · x 몇째 블록 앞에서 → 넣을 자리(차례)
    const b = L[i], B = blocksOf(b); if (x <= 0) return i; if (x >= B.length) return i + 1; const g = b.g || b.id, z = B.slice(x), n = Object.assign({}, jc(b), { id: reid(), g, bl: z, html: flat(z) }); delete n.st; b.g = g; b.bl = B.slice(0, x); b.html = flat(b.bl); L.splice(i + 1, 0, n); off(r => r.q.pid === b.id); return i + 1;
  }
  function knit(L) {   // 같은 타래의 두 쪽이 나란히 서면 하나로
    let ch = false; for (let i = 1; i < (L || []).length; i++) { const a = L[i - 1], b = L[i]; if (!a || !b || a.t !== 'th' || b.t !== 'th' || !a.g || a.g !== b.g || a.w === 'half' || b.w === 'half') continue; const B = blocksOf(b); while (B.length && a.bl && a.bl.length && B.length === 1 && !has(B)) B.pop(); a.bl = blocksOf(a).concat(B); a.html = flat(a.bl); if (Array.isArray(b.st)) a.st = (a.st || []).concat(b.st); L.splice(i, 1); i--; ch = true; off(r => r.q.pid === a.id || r.q.pid === b.id); }
    (L || []).forEach(a => { if (a && a.t === 'th' && a.g && !L.some(b => b !== a && b && b.t === 'th' && b.g === a.g)) delete a.g; }); return ch;
  }
  // 조각 줄을 그릴 때 — 조각마다 앞에서 이어지는 번호 · 뒤에 이어지나 · 사이에 낀 조각의 옆줄
  function chain(L) {
    const at = new Map(), G = new Map(); (L || []).forEach((b, i) => { if (b && b.t === 'th' && b.g) { if (!G.has(b.g)) G.set(b.g, []); G.get(b.g).push(i); } }); G.forEach(I => { let n0 = 0, w0 = ''; I.forEach((i, k) => { const b = L[i], K = knots(blocksOf(b), lkOf(b), { n0, w0 }); at.set(b.id, { n0, w0, more: k < I.length - 1 }); n0 += K.filter(x => x.k).length; K.forEach(x => { if (x.w) w0 = x.w; }); if (k < I.length - 1) for (let j = i + 1; j < I[k + 1]; j++) if (L[j] && L[j].t !== 'th') at.set(L[j].id, { thru: lkOf(b) }); }); }); return at;
  }
  // 누른 높이에 가까운 토막 사이 — { i 몇째 블록 앞, y 화면의 자리 } · all = 토막이 아니라 블록 사이까지(그냥 글)
  function gapAt(box, y) {
    const h = $('.th-ed', box), D = h ? tops(h) : [], lk = box.dataset.lk; if (D.length < 2) return null; const S = []; const V = D.filter(seenB); if (!V.length) return null; D.forEach((d, i) => { const v = V.indexOf(d); if (v > 0 && (!lk || d.classList.contains('kn'))) { const a = V[v - 1].getBoundingClientRect(), r = d.getBoundingClientRect(), pad = lk && lk !== 'slip' ? parseFloat(getComputedStyle(d).paddingTop) || 0 : 0; S.push({ i, y: (a.bottom + r.top + pad) / 2 }); } });
    const a = V[0].getBoundingClientRect().top, z = V[V.length - 1].getBoundingClientRect().bottom; S.unshift({ i: 0, y: a }); S.push({ i: D.length, y: z }); return S.reduce((p, q) => (Math.abs(q.y - y) < Math.abs(p.y - y) ? q : p));
  }
  // 붙여넣은 · 끌어 놓은 그림 — 커서가 있던 블록 아래(끌어 놓은 자리)에 그림 조각으로. 그 아래로 이어 쓸 줄을 남김
  function caretAt(ev) { const r = recAt(ev.target); if (!r) return null; const d = ev.target.closest('.blk'), t = d && tops(r.h).find(x => x.contains(d)), i = t ? tops(r.h).indexOf(t) : r.ed.blocks.length - 1; return { r, i: i + 1, bare: !!(r.ed.blocks[i] && r.ed.blocks[i].type === 'p' && !txt(r.ed.blocks[i])) }; }

  /* ---------- 눌림 ---------- */
  function wire(root, host) {
    H = host; root.addEventListener('keydown', onKey, true);
    root.addEventListener('click', ev => {
      const t = ev.target; if (!t.closest) return; { const a = t.closest('.th-add'); if (a) { ev.stopPropagation(); const h = $('.th-ed', a.parentElement); if (h._th) add(h._th); else h._want = 'end'; return; } }
      { const k = t.closest('.th-lk'); if (k) { ev.stopPropagation(); pickLook(k); return; } } { const p = t.closest('.th-in'); if (p) { ev.stopPropagation(); const b = p.parentElement, q = H.where($('.th-ed', b)); if (q) H.insert(q, +p.dataset.i, p); } }
    }, true);
    // 토막 사이에 손을 올리면 ＋ — 그 자리에 그림 · 표 · 할 일을 끼움
    root.addEventListener('pointermove', ev => {
      if (ev.pointerType !== 'mouse' || ev.buttons) return; const b = ev.target.closest && ev.target.closest('.th[data-lk]'), old = $('.th-in', root); if (!b || b.matches('.no, .sl') || b.closest('.bk-th')) { if (old && !(ev.target.closest && ev.target.closest('.th-in'))) old.remove(); return; } if (ev.target.closest('.th-in')) return; const g = gapAt(b, ev.clientY); if (!g || Math.abs(g.y - ev.clientY) > 11) { if (old) old.remove(); return; }
      const y = Math.round(g.y - b.getBoundingClientRect().top); if (old && old.parentElement === b && +old.dataset.i === g.i) return; if (old) old.remove(); const p = el(`<button type="button" class="th-in" tabindex="-1" data-i="${g.i}" title="여기에 그림 · 표 · 할 일 …" aria-label="여기에 넣기">${ic('plus')}</button>`); p.style.top = y + 'px'; b.appendChild(p);
    });
    root.addEventListener('pointerleave', () => { const o = $('.th-in', root); if (o) o.remove(); });
    const files = ev => [...((ev.dataTransfer && ev.dataTransfer.files) || [])].filter(f => /^image\//.test(f.type || ''));
    root.addEventListener('drop', ev => { const b = ev.target.closest && ev.target.closest('.th[data-lk]'), F = b && files(ev), h = b && $('.th-ed', b); if (!b || !F.length || !h._th) return; ev.preventDefault(); ev.stopPropagation(); h.classList.remove('dropping'); const dx = $('.dx', root); if (dx) dx.classList.remove('bk-over'); const g = gapAt(b, ev.clientY); H.files(h._th.q, g ? g.i : ev.clientY < b.getBoundingClientRect().top + b.offsetHeight / 2 ? 0 : 1e6, F); }, true);   // 편집기의 그림 넣기(문서용 창고)보다 먼저 — 책의 그림 조각이 되게
  }
  function paste(ev, F) { const c = F.length ? caretAt(ev) : null; if (!c) return false; commit(); H.files(c.r.q, c.bare ? c.i - 1 : c.i, F, c.bare); return true; }   // book.js의 붙여넣기 길목에서
  async function pickLook(btn) { const b = btn.parentElement, q = H.where($('.th-ed', b)), r = btn.getBoundingClientRect(), f = q && H.hold(q), v = await U.menu(lookItems(b.dataset.lk, f && f.b), Math.max(8, r.right - 210), r.bottom + 4); if (v && H) H.look(q, v); }
  const lookItems = (cur, p) => [{ header: '타래의 모양' }, ...LK.map(([k, n]) => ({ id: 'lk:' + k, label: n, ihtml: lkIc(k), on: k === cur, hint: { memo: '가볍게', slip: '한 장씩', num: '차례대로', line: '줄로 이어', '': '나누지 않고' }[k] })), ...(p && p.t === 'th' ? ['sep', { header: '글꼴' }, { cols: 3, grid: FT.map(([k, n]) => ({ id: 'fo:' + k, label: n, ihtml: `<i class="mfo${foOf(p) === k ? ' on' : ''}" style="font-family:var(--font-${k || { slip: 'hand', num: 'serif', line: 'serif' }[cur] || 'body'})">가나</i>` })) }, ...(cur ? ['sep', { id: 'tm:t', label: tmOn(p) ? '이 타래의 시간 숨기기' : '이 타래의 시간 보이기', icon: tmOn(p) ? 'eyeoff' : 'eye' }, { id: 'tm:a', label: tmAll() ? '모든 타래의 시간 숨기기' : '모든 타래의 시간 보이기', icon: tmAll() ? 'eyeoff' : 'eye' }] : [])] : [])];
  // 타래 위의 우클릭 — 누른 토막에 할 수 있는 일. y = 누른 높이
  function items(box, y) {
    const h = $('.th-ed', box), r = h && h._th, lk = box.dataset.lk, q0 = h && H.where(h), f0 = q0 && H.hold(q0), LI = lookItems(lk, f0 && f0.b).slice(1); if (!r || !lk) return [{ id: 'th:look', label: '모양', ihtml: lkIc(lk), kids: LI }]; const D = tops(h), k = D.reduce((n, d, i) => (d.classList.contains('kn') && d.getBoundingClientRect().top <= y ? i : n), 0), K = D.map((d, i) => (d.classList.contains('kn') ? i : -1)).filter(i => i >= 0), n = K.indexOf(k);
    return [{ id: 'th:look', label: '타래의 모양', hint: '글꼴 · 시간', ihtml: lkIc(lk), kids: LI }, ...(K.length > 1 ? [{ id: 'th:t', label: '이 토막', svg: 'tarae', kids: [{ id: `th:up:${n}`, label: '위로', icon: 'up', dim: n <= 0 }, { id: `th:down:${n}`, label: '아래로', icon: 'down', dim: n >= K.length - 1 }, { id: `th:join:${n}`, label: '윗토막에 붙이기', icon: 'fold', dim: n <= 0 }, 'sep', { id: `th:del:${n}`, label: '이 토막 지우기', icon: 'trash', danger: true }] }] : [])];
  }
  function chunks(L) { const C = []; L.forEach((b, i) => { if (!i || (b.kn && b.type !== 'hr') || (L[i - 1].type === 'hr' && b.type !== 'hr')) C.push([]); C[C.length - 1].push(b); }); return C; }
  function chunkAct(b, a, n) {   // 우클릭에서 고른 일을 자료에 — 바뀌었으면 true
    const C = chunks(blocksOf(b)), c = C[n]; if (!c) return false; if (a === 'del') C.splice(n, 1); else if (a === 'join') { if (!n) return false; delete c[0].kn; const p = C[n - 1]; while (p.length > 1 && p[p.length - 1].type === 'hr') p.pop(); C.splice(n - 1, 2, p.concat(c)); } else { const m = n + (a === 'up' ? -1 : 1); if (!C[m]) return false; [c, C[m]].forEach(x => { while (x.length > 1 && x[x.length - 1].type === 'hr') x.pop(); if (!x[0].kn) x[0].kn = now(); }); C.splice(n, 1); C.splice(m, 0, c); }
    b.bl = C.flat(); b.html = flat(b.bl); off(r => r.q.pid === b.id); return true;
  }
  return { LK, FT, foOf, tmAll, tmOn, lkOf, lkName, lkIc, html, slot, view, flat, from, lines, ofLine, blocksOf, clean, has, lead, slim, thaw, when, txt, mk, after, drop, commit, off, wire, key, paste, focus, add, splitAt, knit, chain, gapAt, items, chunkAct, recAt, ruleGrid, setRule, spot, backTo, again, get live() { return live; } };
})();
