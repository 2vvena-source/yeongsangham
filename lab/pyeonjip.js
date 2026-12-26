/* ============================================================
   lab/pyeonjip.js · ‘책을 편집 프로그램처럼’ 견본 쪽 — 작가 12/24 12:18 ‘잡지 스타일을 더 확장 가능하게 · 투명 스크롤로 내용 더 · 항목 추가 · 서식 편집 ·
     편집 모드 · 꾸밈 요소와 위젯 기능을 묶어 잡지나 스크랩북처럼 · 구분선(벡터) · 이미지 자르기 · 체크리스트/퀘스트/키워드 보관함을 잡지에 어울리는 모양으로 ·
     구체적으로 어떻게 구현할지 모르겠으니 견본 페이지를 만들어 달라 · 틀만 있는 느낌 — 좀 더 자유롭게’.
   이것은 물음용 견본이다(진짜 책 · 함의 자료와 이어지지 않음 — 고친 것은 이 기기의 localStorage에만). 답을 받으면 같은 문법으로 책(book.js)에 넣는다.
   · 쪽 = 조각(block)을 위에서 아래로 쌓은 것. 조각은 손잡이로 끌어 옮기고(쪽 사이도), 반쪽 폭 둘은 나란히 선다. 쪽은 막대 없이 길게 굴러간다.
   · 조각 열여섯: 글(머리말 · 큰 제목 · 작은 제목 · 리드 · 본문 · 뽑은 문장 · 곁글) / 그림 · 붙임쪽지 · 구분선(벡터 12) · 여백 / 쓸모(할 일 · 의뢰 카드 · 꼬리표 · 표 · 링크 카드)
   · 스크랩북 꾸밈(더한 것 — 말씀의 ‘스크랩북처럼’): 그림 모양(반듯하게 · 둥글게 · 사진 틀) · 테이프 · 기울이기 — 그림과 붙임쪽지에 공통.
   · 보기 ↔ 편집: 보기에서는 손잡이 · 도구가 사라지고 글은 안 고쳐짐(체크 · 꼬리표 · 의뢰 상태는 보기에서도 눌림).
   ============================================================ */
(() => {
  const { $, $$, el, esc } = U; const ic = k => Icons.ui(k, 'ic');
  const KEY = 'vbox.lab.pyeonjip.v1';
  const uid = () => 'b' + Math.random().toString(36).slice(2, 9);
  /* ---------- 구분선 — 벡터 12 ---------- */
  const RULES = [['line', '가는 선'], ['double', '두 줄'], ['dots', '점선'], ['dash', '끊은 선'], ['bar', '짧은 막대'], ['diamond', '마름모'], ['stars', '별 셋'], ['leaf', '잎사귀'], ['wave', '물결'], ['zig', '지그재그'], ['curl', '덩굴'], ['knot', '매듭']];
  const star = x => `<path d="M${x} 4Q${x} 11 ${x + 7} 11Q${x} 11 ${x} 18Q${x} 11 ${x - 7} 11Q${x} 11 ${x} 4z" fill="currentColor" stroke="none"/>`;
  const ORN = {
    diamond: '<path d="M24 4.5l6.5 6.5-6.5 6.5-6.5-6.5z"/><circle cx="6" cy="11" r="1.4" fill="currentColor" stroke="none"/><circle cx="42" cy="11" r="1.4" fill="currentColor" stroke="none"/>',
    stars: star(12) + star(36) + star(60),
    leaf: '<path d="M3 11h42"/><path d="M24 11c-3-6-9-7.500-12.500-6 1.500 4 6.500 7 12.500 6z" fill="currentColor" stroke="none"/><path d="M24 11c3 6 9 7.500 12.500 6-1.500-4-6.500-7-12.500-6z" fill="currentColor" stroke="none"/>',
    curl: '<path d="M1 11c7 0 8-7 13-7 5.500 0 5.500 7.500 0 7.500-2.600 0-3.400-2.600-1.600-3.800"/><path d="M47 11c-7 0-8-7-13-7-5.500 0-5.500 7.500 0 7.500 2.600 0 3.400-2.600 1.600-3.800"/><circle cx="24" cy="11" r="1.900" fill="currentColor" stroke="none"/>',
    knot: '<path d="M2 11c4.500-9 13.500-9 22 0s17.500 9 22 0c-4.500-9-13.500-9-22 0s-17.500 9-22 0z"/>'
  };
  const ruleHtml = k => { const ln = '<i class="ln"></i>'; if (!ORN[k]) return `<span class="zr k-${k}">${ln}</span>`; const sv = `<svg viewBox="0 0 ${k === 'stars' ? 72 : 48} 22" aria-hidden="true">${ORN[k]}</svg>`; return `<span class="zr k-${k}">${k === 'stars' ? sv : ln + sv + ln}</span>`; };
  /* ---------- 견본 그림(지어낸 벡터 — 겨울 온실) ---------- */
  const PIC = (() => { const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 640"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F4B4A"/><stop offset=".6" stop-color="#6F8F7E"/><stop offset="1" stop-color="#C9D6BF"/></linearGradient></defs><rect width="900" height="640" fill="url(#g)"/><circle cx="700" cy="130" r="46" fill="#F4EBD0" opacity=".9"/><g stroke="#F4EBD0" stroke-width="5" fill="none" opacity=".55"><path d="M140 560V250l310-130 310 130v310"/><path d="M140 250h620M450 120v440M295 185v375M605 185v375M140 400h620"/></g><g fill="#22302C"><path d="M0 560h900v80H0z"/><path d="M200 560c-6-70 10-120 30-150 8 40 2 100-6 150zM250 560c4-50 30-80 60-96-6 40-26 76-44 96zM650 560c2-60-14-110-40-140-4 46 8 100 24 140zM700 560c-10-40-36-66-66-78 10 34 30 62 50 78z"/><path d="M398 560c-4-60 2-104 14-128 4-22 20-36 38-36s32 12 36 32c14 26 22 72 18 132z"/><circle cx="448" cy="370" r="30"/><path d="M520 560c0-50 8-88 22-110 4-18 16-28 30-28s26 10 30 26c12 24 18 62 16 112z"/><circle cx="572" cy="400" r="25"/></g><g fill="#F4EBD0" opacity=".8"><circle cx="120" cy="90" r="3"/><circle cx="260" cy="60" r="2.500"/><circle cx="380" cy="100" r="2"/><circle cx="560" cy="50" r="3"/><circle cx="820" cy="210" r="2.500"/><circle cx="60" cy="200" r="2"/></g></svg>`; return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); })();
  /* ---------- 처음 견본 ---------- */
  const T = (t, html, o = {}) => Object.assign({ id: uid(), t, html }, o);
  const first = () => ({ name: '이달의 인풋', paper: 'plain', frame: 'none',
    L: [
      { id: uid(), t: 'kick', text: '드라마 · 12월에 본 것' },
      T('h1', '말하지 않는 고백은 왜 더 크게 들리나'),
      T('lead', '고백 장면에서 대사를 지우면 남는 것은 손과 시선이다. 이번 달 본 세 장면이 모두 <span style="background-color: rgba(244, 211, 94, 0.62);">말하기 직전에</span> 끊겼다.'),
      { id: uid(), t: 'rule', k: 'diamond', len: 'm', tone: 'ink' },
      T('p', '첫 장면은 온실이다. 그는 장갑을 벗어 건네고, 받는 쪽이 뜻을 알기 전에 돌아선다. 카메라는 얼굴이 아니라 건네는 손을 잡는다. 표정이 없으니 보는 사람이 표정을 채운다.<br><br>둘째 장면은 우산이다. 하나를 둘이 쓰면 거리가 정해진다. 젖는 어깨가 마음의 크기다. 셋째는 호칭 — 부르는 이름이 바뀌는 날이 관계가 바뀌는 날이다. 세 장면 모두 <b>“좋아한다”</b>는 말이 없다.', { cols: 2, cap: true }),
      T('quote', '늦게 떨어지는 시선 쪽이 진다.'),
      { id: uid(), t: 'tags', title: '이 꼭지의 키워드 — 쓴 것은 눌러서 지워요', items: [{ t: '침묵', on: true }, { t: '건네는 손' }, { t: '젖는 어깨' }, { t: '호칭이 바뀌는 날' }, { t: '돌아서는 등' }] },
      { id: uid(), t: 'check', title: '내 글에 가져올 것', bar: true, items: [{ t: '3화 고백 장면에서 대사 두 줄 지우기', on: true }, { t: '손이 먼저 나오는 컷으로 시작하기' }, { t: '호칭 바꾸는 날을 12화로 미루기' }] }
    ],
    R: [
      { id: uid(), t: 'img', src: PIC, nw: 900, nh: 640, crop: { x: .2, y: .16, w: .62, h: .74 }, cap: '도판 ① 온실 — 얼굴 대신 건네는 손이 보이는 거리(지어낸 그림)', look: 'p' },
      { id: uid(), t: 'side', lb: '곁글 — 쓰는 사람의 메모', html: '얼굴을 숨기면 독자가 표정을 만든다. <u>설명하지 말고 가려라.</u>', w: 'half' },
      { id: uid(), t: 'table', title: '장면표', w: 'half', rows: [{ k: '곳', v: '겨울 온실' }, { k: '소품', v: '장갑 한 짝' }, { k: '시간', v: '해 질 녘' }] },
      { id: uid(), t: 'rule', k: 'stars', len: 'f', tone: 'dim' },
      { id: uid(), t: 'quest', title: '3화 고백 장면 다시 쓰기', state: 'ing', who: '나', due: '이번 주 일요일', lv: '★★★', reward: '4화가 열린다.', fail: '고백이 설명으로 남는다.' },
      { id: uid(), t: 'note', html: '우산 장면 — 어깨가 <b>젖는 쪽</b>을 먼저 보여 줄 것!', tone: 'y', tape: true, tilt: 'l', w: 'half' },
      { id: uid(), t: 'img', src: PIC, nw: 900, nh: 640, crop: { x: .4, y: .5, w: .34, h: .4 }, cap: '어깨 사이 한 뼘', look: 'f', tilt: 'r', w: 'half' },
      { id: uid(), t: 'link', title: '참고 — 견본함 설계(안)', url: 'https://claude.ai/artifact/Wz7DGGS8pPGNvARJmbvjUX', note: '링크 카드 — 만든 것 · 참고한 것의 주소와 한 줄 메모.' },
      { id: uid(), t: 'gap', h: 'm' },
      T('h2', '아래로 더 굴려 보세요'),
      T('p', '쪽은 막대 없이 길게 굴러갑니다. 조각을 얼마든지 더 쌓아도 책의 테는 그대로이고, 아래에 더 있으면 쪽 끝이 옅게 비칩니다.'),
      { id: uid(), t: 'rule', k: 'leaf', len: 'm', tone: 'acc' },
      T('p', '편집으로 바꾸면 조각마다 손잡이가 생겨요. 끌어서 차례를 바꾸고, 왼쪽 쪽으로도 옮겨 보세요.', { al: 'c', sz: 's' })
    ] });
  let D; try { D = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { D = null; }
  if (!D || !Array.isArray(D.L) || !Array.isArray(D.R)) D = first();
  let mode = 'view', sel = null, insAt = null; const hist = [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* 그림이 크면 이 기기에 못 남길 수 있음 */ } };
  const snap = () => { hist.push(JSON.stringify(D)); if (hist.length > 60) hist.shift(); };
  const find = id => { for (const pg of ['L', 'R']) { const i = D[pg].findIndex(b => b.id === id); if (i >= 0) return { pg, i, b: D[pg][i] }; } return null; };
  const edit = () => mode === 'edit';
  const CE = (ph, rich) => (edit() ? `contenteditable="${rich ? 'true' : 'plaintext-only'}" spellcheck="false"` : '') + (ph ? ` data-ph="${esc(ph)}"` : '');
  /* ---------- 글 다듬기(붙여넣은 서식은 걷어 내고, 굵게 · 기울임 · 밑줄 · 형광펜 · 색만 남김) ---------- */
  function clean(html) {
    const t = document.createElement('div'); t.innerHTML = html;
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) return; if (c.nodeType !== 1) { c.remove(); return; }
      walk(c); const tag = c.tagName;
      if (tag === 'DIV' || tag === 'P') { const fr = document.createDocumentFragment(); if (c.previousSibling) fr.appendChild(document.createElement('br')); fr.append(...c.childNodes); c.replaceWith(fr); return; }
      if (!/^(B|I|U|STRONG|EM|SPAN|BR|MARK)$/.test(tag)) { c.replaceWith(...c.childNodes); return; }
      const keep = {}; ['color', 'backgroundColor', 'fontWeight', 'fontStyle', 'textDecorationLine'].forEach(k => { if (c.style[k]) keep[k] = c.style[k]; });
      [...c.attributes].forEach(a => c.removeAttribute(a.name)); Object.assign(c.style, keep);
      if (tag === 'SPAN' && !c.getAttribute('style')) c.replaceWith(...c.childNodes);
    });
    walk(t); return t.innerHTML;
  }
  /* ---------- 조각 그리기 ---------- */
  const PH = { kick: '머리말 한 줄', h1: '큰 제목', h2: '작은 제목', lead: '리드 — 제목 아래에서 글 전체를 한두 문장으로', p: '본문', quote: '뽑은 문장' };
  const cropStyle = b => { const c = b.crop || { x: 0, y: 0, w: 1, h: 1 }; return { ar: `${(c.w * b.nw).toFixed(1)} / ${(c.h * b.nh).toFixed(1)}`, img: `width:${(100 / c.w).toFixed(3)}%;left:${(-c.x / c.w * 100).toFixed(3)}%;top:${(-c.y / c.h * 100).toFixed(3)}%` }; };
  function inner(b) {
    const t = b.t;
    if (t === 'kick') return `<div class="zb-kick" data-f="text" ${CE(PH.kick)}>${esc(b.text || '')}</div>`;
    if (PH[t]) return `<div class="tx s-${b.sz || 'm'} a-${b.al || 'l'}" data-rich ${CE(PH[t], true)}>${b.html || ''}</div>`;
    if (t === 'side') return `<b class="lb" data-f="lb" ${CE('곁글 이름')}>${esc(b.lb || '')}</b><div class="tx s-${b.sz || 'm'} a-${b.al || 'l'}" data-rich ${CE('옆에 덧붙이는 말', true)}>${b.html || ''}</div>`;
    if (t === 'note') return `<div class="zn"><div class="tx s-${b.sz || 'm'} a-${b.al || 'l'}" data-rich ${CE('붙여 둘 한마디', true)}>${b.html || ''}</div></div>`;
    if (t === 'img') { const s = cropStyle(b); return `<figure><div class="zb-ph" style="aspect-ratio:${s.ar}" title="${edit() ? '두 번 누르면 자르기' : ''}"><img src="${esc(b.src)}" alt="" draggable="false" style="${s.img}"></div>${b.cap == null ? '' : `<figcaption data-f="cap" ${CE('그림 설명')}>${esc(b.cap)}</figcaption>`}</figure>`; }
    if (t === 'rule') return ruleHtml(b.k);
    if (t === 'gap') return '';
    if (t === 'check') { const n = b.items.length, k = b.items.filter(x => x.on).length; return `<div class="zc-h"><b data-f="title" ${CE('할 일 이름')}>${esc(b.title || '')}</b><span class="zc-n">${k} / ${n}</span></div>${b.bar === false ? '' : `<i class="zc-bar"><u style="width:${n ? k / n * 100 : 0}%"></u></i>`}<ol>${b.items.map((x, i) => `<li class="${x.on ? 'on' : ''}" data-li="${i}"><button type="button" class="zc-box" data-tg aria-label="다 했어요">${ic('check')}</button><span class="t" data-lf="t" ${CE('할 일')}>${esc(x.t)}</span><button type="button" class="rm" data-rm title="줄 빼기">${ic('x')}</button></li>`).join('')}</ol><input class="zb-add" data-add placeholder="할 일을 쓰고 Enter">`; }
    if (t === 'quest') { const ST = { ing: '진행 중', done: '완료', hold: '미룸' }; return `<div class="zq-top"><span>의뢰서</span><button type="button" class="zq-st s-${b.state}" data-st title="누르면 바뀌어요">${ST[b.state] || ST.ing}</button></div><div class="zq-in"><div class="zq-t" data-f="title" ${CE('의뢰 이름')}>${esc(b.title || '')}</div><div class="zq-meta"><div><span>의뢰인</span><b data-f="who" ${CE('—')}>${esc(b.who || '')}</b></div><div><span>기한</span><b data-f="due" ${CE('—')}>${esc(b.due || '')}</b></div><div><span>난이도</span><b data-f="lv" ${CE('—')}>${esc(b.lv || '')}</b></div></div><div class="zq-rf"><div class="r"><span>— 보상</span><b data-f="reward" ${CE('해내면 얻는 것')}>${esc(b.reward || '')}</b></div><div class="f"><span>— 실패 시</span><b data-f="fail" ${CE('못 하면 잃는 것')}>${esc(b.fail || '')}</b></div></div></div>`; }
    if (t === 'tags') return `<div class="zt-h" data-f="title" ${CE('꼬리표 이름')}>${esc(b.title || '')}</div><div class="zt-l">${b.items.map((x, i) => `<span class="zb-tag${x.on ? ' on' : ''}" data-li="${i}" data-tg>${esc(x.t)}<button type="button" class="rm" data-rm title="빼기">${ic('x')}</button></span>`).join('')}<input class="zb-add" data-add placeholder="쓰고 Enter"></div>`;
    if (t === 'table') return `<div class="zt-h" data-f="title" ${CE('표 이름')}>${esc(b.title || '')}</div>${b.rows.map((r, i) => `<div class="tr" data-li="${i}"><b data-lf="k" ${CE('이름')}>${esc(r.k)}</b><span data-lf="v" ${CE('값')}>${esc(r.v)}</span><button type="button" class="rm" data-rm title="줄 빼기">${ic('x')}</button></div>`).join('')}<input class="zb-add" data-add placeholder="이름: 값 을 쓰고 Enter">`;
    if (t === 'link') return `<span class="zk-i">${esc((b.title || '링').trim().slice(0, 1))}</span><div><div class="zk-t" data-f="title" ${CE('이름')}>${esc(b.title || '')}</div><div class="zk-u" data-f="url" ${CE('https://…')}>${esc(b.url || '')}</div><div class="zk-n" data-f="note" ${CE('한 줄 메모')}>${esc(b.note || '')}</div></div>${/^https?:\/\//.test(b.url || '') ? `<a class="go" href="${esc(b.url)}" target="_blank" rel="noopener" aria-label="열기"></a>` : ''}`;
    return '';
  }
  const cls = b => `zb zb-${b.t}${b.w === 'half' ? ' w-half' : ''}${b.t === 'p' && b.cols === 2 ? ' c2' : ''}${b.t === 'p' && b.cap ? ' cap' : ''}${b.t === 'rule' ? ` l-${b.len || 'f'} t-${b.tone || 'ink'}` : ''}${b.t === 'gap' ? ` h-${b.h || 'm'}` : ''}${b.t === 'img' ? ` k-${lookOf(b)}` : ''}${b.t === 'note' ? ` n-${b.tone || 'y'}` : ''}${b.tilt ? ` r-${b.tilt}` : ''}${b.tape ? ' tp' : ''}`;
  const lookOf = b => b.look || (b.rd ? 'r' : 'p');
  const blockHtml = b => `<div class="${cls(b)}" data-id="${b.id}"><button type="button" class="zb-grip" title="끌어서 옮기기" aria-label="옮기기">${ic('grip')}</button>${inner(b)}<button type="button" class="zb-ins" title="이 아래에 넣기" aria-label="이 아래에 넣기">${ic('plus')}</button></div>`;
  const topIns = pg => `<div class="zb-top" data-pg="${pg}"><button type="button" class="zb-ins" title="맨 위에 넣기" aria-label="맨 위에 넣기">${ic('plus')}</button></div>`;
  const root = $('#zl'), book = $('.dx-book', root), PG = { L: $('.dx-pg.l', root), R: $('.dx-pg.r', root) };
  function render() {
    root.classList.toggle('ed', edit()); book.className = `dx-book p-${D.paper || 'plain'} f-${D.frame || 'none'}`;
    $('.bk-name', root).textContent = D.name; $('.zl-edbar', root).hidden = !edit();
    $$('.seg button', root).forEach(b => b.classList.toggle('on', b.dataset.m === mode)); $$('[data-ed]', root).forEach(b => { b.hidden = !edit(); });
    $('.dx-sub', root).textContent = `조각 ${D.L.length + D.R.length}개`;
    for (const k of ['L', 'R']) { const pg = PG[k], y = pg.scrollTop;
      pg.innerHTML = `<div class="dx-rh"><span>${esc(D.name)}</span><span>${k === 'L' ? '꼭지 ①' : '도판 · 쓸모'}</span></div><div class="zb-flow" data-pg="${k}">${topIns(k)}${D[k].map(blockHtml).join('')}</div><div class="zl-more"><i>아래에 더 있어요</i></div>`;
      pg.scrollTop = y; }
    paintMore(); if (sel && find(sel) && edit()) tools(sel); else sel = null;
  }
  const paintMore = () => Object.values(PG).forEach(pg => pg.classList.toggle('more', pg.scrollHeight - pg.scrollTop - pg.clientHeight > 14));
  Object.values(PG).forEach(pg => pg.addEventListener('scroll', paintMore, { passive: true })); addEventListener('resize', paintMore);
  const blockEl = id => $(`.zb[data-id="${id}"]`, root);
  /* ---------- 고르기 · 도구 줄 ---------- */
  const NEXT = (list, v) => list[(list.indexOf(v) + 1) % list.length];
  function tools(id) {
    $$('.zb-tools', root).forEach(x => x.remove()); $$('.zb.sel', root).forEach(x => x.classList.remove('sel')); sel = id;
    const f = find(id), e = blockEl(id); if (!f || !e || !edit()) return; const b = f.b; e.classList.add('sel');
    const B = (a, label, icon, on, title) => `<button type="button" data-a="${a}" class="${on ? 'on' : ''}" title="${esc(title || label)}">${icon ? ic(icon) : ''}${label ? `<span>${esc(label)}</span>` : ''}</button>`;
    const txt = !!PH[b.t] && b.t !== 'kick' || b.t === 'side' || b.t === 'note', out = [];
    if (txt) out.push(B('sz', '글자 ' + { s: '작게', m: '보통', l: '크게' }[b.sz || 'm'], '', false, '글자 크기'), B('al', { l: '왼쪽', c: '가운데', r: '오른쪽' }[b.al || 'l'], 'alignL', false, '줄 맞춤'));
    if (b.t === 'p') out.push(B('cols', '두 단', 'cols', b.cols === 2), B('cap', '첫 글자 크게', '', !!b.cap));
    if (b.t === 'img') out.push(B('crop', '자르기', 'crop'), B('pick', '바꾸기', 'image', false, '그림 바꾸기'), B('look', { p: '반듯하게', r: '둥글게', f: '사진 틀' }[lookOf(b)], '', false, '그림 모양'), B('capt', '설명', '', b.cap != null));
    if (b.t === 'note') out.push(B('tone', { y: '노랑', g: '풀빛', p: '분홍', b: '하늘' }[b.tone || 'y'], 'pal', false, '쪽지 색'));
    if (b.t === 'img' || b.t === 'note') out.push(B('tape', '테이프', '', !!b.tape), B('tilt', { '': '바로', l: '왼쪽으로', r: '오른쪽으로' }[b.tilt || ''], '', !!b.tilt, '기울이기'));
    if (b.t === 'rule') out.push(B('rule', '모양 · 길이 · 색', 'pal'));
    if (b.t === 'gap') out.push(B('gh', { s: '좁게', m: '보통', l: '넓게' }[b.h || 'm'], '', false, '여백 높이'));
    if (b.t === 'check') out.push(B('bar', '진행 막대', '', b.bar !== false));
    if (out.length) out.push('<i></i>');
    out.push(B('half', '반쪽 폭', 'cols', b.w === 'half', '반쪽 폭 — 반쪽 둘은 나란히 서요'), B('dup', '', 'copy', false, '하나 더'), `<button type="button" data-a="del" class="dz" title="지우기">${ic('trash')}</button>`);
    const bar = el(`<div class="zb-tools" role="toolbar">${out.join('')}</div>`); e.appendChild(bar);
    const pg = e.closest('.dx-pg'), pr = pg.getBoundingClientRect(), br = bar.getBoundingClientRect(); if (br.left < pr.left + 6) bar.classList.add('al');
    const lack = pr.top + 4 - br.top; if (lack > 0) { if (lack <= 90 && pg.scrollTop >= lack) pg.scrollTop -= lack; else { bar.style.top = (pr.top - e.getBoundingClientRect().top + 8) + 'px'; bar.classList.add('in'); } }   // 위에 자리가 없으면: 조금이면 쪽을 내려 주고, 많이 가려졌으면 보이는 곳 안쪽에 띄움
    bar.addEventListener('pointerdown', ev => ev.stopPropagation());
    bar.addEventListener('click', ev => { const a = (ev.target.closest('button') || {}).dataset; if (a && a.a) act(id, a.a); });
  }
  function act(id, a) {
    const f = find(id); if (!f) return; const b = f.b;
    if (a === 'crop') return crop(id); if (a === 'pick') return pickImage(id); if (a === 'rule') return ruleDialog(id);
    snap();
    if (a === 'sz') b.sz = NEXT(['m', 'l', 's'], b.sz || 'm'); else if (a === 'al') b.al = NEXT(['l', 'c', 'r'], b.al || 'l');
    else if (a === 'cols') b.cols = b.cols === 2 ? 1 : 2; else if (a === 'cap') b.cap = !b.cap; else if (a === 'look') { b.look = NEXT(['p', 'r', 'f'], lookOf(b)); delete b.rd; }
    else if (a === 'tone') b.tone = NEXT(['y', 'g', 'p', 'b'], b.tone || 'y'); else if (a === 'tape') b.tape = !b.tape; else if (a === 'tilt') b.tilt = NEXT(['', 'l', 'r'], b.tilt || '');
    else if (a === 'capt') b.cap = b.cap == null ? '' : null; else if (a === 'gh') b.h = NEXT(['m', 'l', 's'], b.h || 'm'); else if (a === 'bar') b.bar = b.bar === false;
    else if (a === 'half') b.w = b.w === 'half' ? 'full' : 'half';
    else if (a === 'dup') { const c = JSON.parse(JSON.stringify(b)); c.id = uid(); D[f.pg].splice(f.i + 1, 0, c); sel = c.id; }
    else if (a === 'del') { D[f.pg].splice(f.i, 1); sel = null; U.toast('조각을 지웠어요', 3200, { label: '되돌리기', fn: undo }); }
    save(); render();
  }
  function undo() { if (!hist.length) { U.toast('되돌릴 것이 없어요'); return; } D = JSON.parse(hist.pop()); save(); render(); }
  /* ---------- 글 고치기(그 자리에서) ---------- */
  let pre = null;
  root.addEventListener('focusin', ev => { if (ev.target.closest('[contenteditable], .zb-add')) pre = JSON.stringify(D); });
  root.addEventListener('focusout', ev => { if (!ev.target.closest('[contenteditable], .zb-add')) return; if (pre && pre !== JSON.stringify(D)) { hist.push(pre); if (hist.length > 60) hist.shift(); } pre = null; const z = ev.target.closest('.zb-link'); if (z) setTimeout(render, 0); });
  function take(t) {   // 칸 → 자료
    if (t.classList.contains('bk-name')) { D.name = t.textContent.trim() || '이름 없는 책'; save(); return; }
    const e = t.closest('.zb'), f = e && find(e.dataset.id); if (!f) return; const b = f.b;
    if (t.hasAttribute('data-rich')) b.html = clean(t.innerHTML);
    else if (t.dataset.f) b[t.dataset.f] = t.textContent;
    else if (t.dataset.lf) { const li = t.closest('[data-li]'); const L = b.items || b.rows; if (li && L[+li.dataset.li]) L[+li.dataset.li][t.dataset.lf] = t.textContent; }
    save();
  }
  root.addEventListener('input', ev => { const t = ev.target.closest('[contenteditable]'); if (t) take(t); });
  root.addEventListener('paste', ev => { const t = ev.target.closest('[contenteditable]'); if (!t) return; ev.preventDefault(); const s = (ev.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, s); });
  root.addEventListener('keydown', ev => {
    const t = ev.target;
    if (t.matches && t.matches('.zb-add') && ev.key === 'Enter') { ev.preventDefault(); const v = t.value.trim(); const f = find(t.closest('.zb').dataset.id); if (!v || !f) return; snap(); if (f.b.t === 'table') { const m = /^([^:：]+)[:：]\s*(.*)$/.exec(v); f.b.rows.push(m ? { k: m[1].trim(), v: m[2] } : { k: v, v: '' }); } else f.b.items.push({ t: v }); save(); render(); const n = $(`.zb[data-id="${f.b.id}"] .zb-add`, root); if (n) n.focus(); return; }
    if (t.isContentEditable && ev.key === 'Enter' && !t.hasAttribute('data-rich')) { ev.preventDefault(); t.blur(); }
  });
  /* ---------- 누르기 ---------- */
  root.addEventListener('click', ev => {
    const t = ev.target, e = t.closest('.zb'), f = e && find(e.dataset.id);
    const ins = t.closest('.zb-ins'); if (ins) { const tp = ins.closest('.zb-top'); insAt = tp ? { pg: tp.dataset.pg, i: 0 } : f ? { pg: f.pg, i: f.i + 1 } : null; palette(); return; }
    if (f && t.closest('[data-rm]') && edit()) { const li = t.closest('[data-li]'); snap(); (f.b.items || f.b.rows).splice(+li.dataset.li, 1); save(); render(); return; }
    if (f && t.closest('[data-tg]') && !(edit() && t.closest('[contenteditable]'))) { const li = t.closest('[data-li]'); snap(); const x = f.b.items[+li.dataset.li]; x.on = !x.on; save(); render(); return; }
    if (f && t.closest('[data-st]')) { snap(); f.b.state = NEXT(['ing', 'done', 'hold'], f.b.state || 'ing'); save(); render(); return; }
    if (edit()) { if (e) { if (sel !== e.dataset.id) tools(e.dataset.id); } else if (!t.closest('.dx-bar, .zl-edbar, .zb-tools')) { sel = null; $$('.zb-tools', root).forEach(x => x.remove()); $$('.zb.sel', root).forEach(x => x.classList.remove('sel')); } }
  });
  root.addEventListener('dblclick', ev => { const ph = ev.target.closest('.zb-ph'); if (ph && edit()) crop(ph.closest('.zb').dataset.id); });
  document.addEventListener('keydown', ev => {
    if (document.querySelector('.backdrop')) return; const typing = ev.target.isContentEditable || /^(INPUT|TEXTAREA)$/.test(ev.target.tagName);
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && !typing) { ev.preventDefault(); undo(); }
    else if ((ev.key === 'Delete' || ev.key === 'Backspace') && sel && edit() && !typing) { ev.preventDefault(); act(sel, 'del'); }
    else if (ev.key === 'Escape' && sel) { if (ev.target.blur && typing) ev.target.blur(); sel = null; fmtClose(); render(); }   // 쓰는 중이어도 Esc 한 번에 고르기가 풀림(도구 줄이 윗조각을 가리고 있을 때 비켜 주는 길)
  });
  /* ---------- 끌어서 옮기기(쪽 사이도) ---------- */
  root.addEventListener('pointerdown', ev => {
    const g = ev.target.closest('.zb-grip'); if (!g || !edit() || (ev.pointerType === 'mouse' && ev.button !== 0)) return; ev.preventDefault();
    const me = g.closest('.zb'), id = me.dataset.id, line = el('<div class="zb-drop"></div>'); let drop = null, moved = false; const y0 = ev.clientY, x0 = ev.clientX;
    const move = e => {
      if (!moved && Math.hypot(e.clientX - x0, e.clientY - y0) < 5) return; moved = true; me.classList.add('drag'); $$('.zb-tools', root).forEach(x => x.remove());
      const pg = (document.elementFromPoint(e.clientX, e.clientY) || root).closest('.dx-pg'); if (!pg) return; const flow = $('.zb-flow', pg);
      const r0 = pg.getBoundingClientRect(); if (e.clientY > r0.bottom - 40) pg.scrollTop += 14; else if (e.clientY < r0.top + 40) pg.scrollTop -= 14;
      const kids = $$(':scope > .zb', flow).filter(x => x !== me); let ref = null;
      for (const k of kids) { const r = k.getBoundingClientRect(); if (e.clientY < r.top + r.height / 2 && (!k.classList.contains('w-half') || e.clientX < r.right)) { ref = k; break; } }
      if (ref) flow.insertBefore(line, ref); else flow.appendChild(line); drop = { pg: flow.dataset.pg, before: ref ? ref.dataset.id : null };
    };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); line.remove(); me.classList.remove('drag');
      if (!moved) { tools(id); return; } if (!drop) { render(); return; }
      const f = find(id); snap(); D[f.pg].splice(f.i, 1); const to = D[drop.pg], j = drop.before ? to.findIndex(b => b.id === drop.before) : to.length; to.splice(j < 0 ? to.length : j, 0, f.b); sel = id; save(); render(); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
  /* ---------- 글 고른 곳의 서식 풍선 ---------- */
  let fmt = null;
  const fmtClose = () => { if (fmt) { fmt.remove(); fmt = null; } };
  document.addEventListener('selectionchange', () => {
    const s = getSelection(); if (!edit() || !s.rangeCount || s.isCollapsed) { fmtClose(); return; }
    const host = (s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement) || document.body).closest('[data-rich]'); if (!host || !root.contains(host)) { fmtClose(); return; }
    const r = s.getRangeAt(0).getBoundingClientRect(); if (!r.width && !r.height) { fmtClose(); return; }
    if (!fmt) { fmt = el(`<div class="zl-fmt" role="toolbar" aria-label="서식"><button type="button" data-c="bold" title="굵게"><b>가</b></button><button type="button" class="i" data-c="italic" title="기울임">가</button><button type="button" class="u" data-c="underline" title="밑줄">가</button><i></i><button type="button" data-c="hl" title="형광펜"><span class="sw" style="background:#F4D35E"></span></button><button type="button" data-c="acc" title="포인트 색 글자"><span class="sw" style="background:var(--accent)"></span></button><button type="button" data-c="dim" title="옅은 글자"><span class="sw" style="background:var(--ink-3)"></span></button><i></i><button type="button" data-c="clear" title="서식 지우기">${ic('x')}</button></div>`);
      document.body.appendChild(fmt);
      fmt.addEventListener('pointerdown', e => { e.preventDefault(); const c = (e.target.closest('button') || {}).dataset; if (!c || !c.c) return; const cs = getComputedStyle(document.documentElement);
        document.execCommand('styleWithCSS', false, true);
        if (c.c === 'hl') document.execCommand('hiliteColor', false, 'rgba(244, 211, 94, 0.62)'); else if (c.c === 'acc') document.execCommand('foreColor', false, cs.getPropertyValue('--accent').trim() || '#3A5BA0'); else if (c.c === 'dim') document.execCommand('foreColor', false, cs.getPropertyValue('--ink-3').trim() || '#8a867c'); else if (c.c === 'clear') document.execCommand('removeFormat'); else document.execCommand(c.c);
        const h = (getSelection().anchorNode && (getSelection().anchorNode.nodeType === 1 ? getSelection().anchorNode : getSelection().anchorNode.parentElement) || document.body).closest('[data-rich]'); if (h) take(h); }); }
    fmt.style.left = Math.max(8, Math.min(innerWidth - fmt.offsetWidth - 8, r.left + r.width / 2 - fmt.offsetWidth / 2)) + 'px'; fmt.style.top = Math.max(8, r.top - fmt.offsetHeight - 8) + 'px';
  });
  /* ---------- 넣기 창 — 그림 카드 ---------- */
  const lines = (...c) => c.map(k => `<i class="${k}"></i>`).join('');
  const PAL = [['글', [['kick', '머리말', '갈래 · 날짜 한 줄', lines('w6')], ['h1', '큰 제목', '', lines('k', 'k w6')], ['h2', '작은 제목', '', lines('m')], ['lead', '리드', '제목 아래 요약 한두 문장', lines('m w8', 'w8', 'w6')], ['p', '본문', '두 단 · 첫 글자 크게', lines('w8', 'w8', 'w8', 'w6')], ['quote', '뽑은 문장', '크게 뽑아 둘 한마디', lines('k w8')], ['side', '곁글', '옆에 덧붙이는 메모', lines('m w6', 'w8')]]],
    ['그림 · 꾸밈', [['img', '그림', '자르기 · 사진 틀 · 테이프', '', 'im'], ['note', '붙임쪽지', '손글씨 한마디 · 기울이기', '', 'nt'], ['rule', '구분선', '벡터 12가지', ruleHtml('diamond')], ['gap', '여백', '숨 쉴 자리', '']]],
    ['쓸모 — 잡지에 어울리는 모양으로', [['check', '할 일', '체크리스트 · 진행 막대', lines('m w6', 'w8', 'w8')], ['quest', '의뢰 카드', '퀘스트 — 기한 · 보상 · 실패 시', lines('k w6', 'w8')], ['tags', '꼬리표', '키워드 보관함 — 쓴 것은 지움', lines('w6', 'w8')], ['table', '표', '이름 – 값', lines('w8', 'w8', 'w8')], ['link', '링크 카드', '주소와 한 줄 메모', lines('m w6', 'w8')]]]];
  const MAKE = { kick: () => ({ text: '' }), h1: () => ({ html: '' }), h2: () => ({ html: '' }), lead: () => ({ html: '' }), p: () => ({ html: '' }), quote: () => ({ html: '' }), side: () => ({ lb: '곁글', html: '' }),
    img: () => ({ src: PIC, nw: 900, nh: 640, crop: { x: 0, y: 0, w: 1, h: 1 }, cap: '', look: 'p' }), note: () => ({ html: '', tone: 'y', tape: true, tilt: 'l' }), rule: () => ({ k: 'line', len: 'f', tone: 'ink' }), gap: () => ({ h: 'm' }),
    check: () => ({ title: '할 일', bar: true, items: [] }), quest: () => ({ title: '', state: 'ing', who: '', due: '', lv: '', reward: '', fail: '' }), tags: () => ({ title: '키워드', items: [] }), table: () => ({ title: '표', rows: [{ k: '', v: '' }] }), link: () => ({ title: '', url: '', note: '' }) };
  async function palette() {
    const at = insAt || (sel && find(sel) ? { pg: find(sel).pg, i: find(sel).i + 1 } : { pg: 'L', i: D.L.length }); insAt = null;
    const v = await U.dialog({ title: '무엇을 넣을까요', text: '카드를 누르면 그 자리에 조각이 생겨요. 넣은 뒤에는 손잡이로 끌어 옮기고, 눌러서 바로 고쳐요.', wide: true, cls: 'zl-pald', cancel: false, ok: '닫기',
      body: `<div class="zl-pal">${PAL.map(([g, L]) => `<h5>${esc(g)}</h5><div class="g">${L.map(([t, nm, sub, pv, c]) => `<button type="button" data-t="${t}"><span class="pv ${c || ''}">${pv}</span><b>${esc(nm)}</b><em>${esc(sub)}</em></button>`).join('')}</div>`).join('')}</div>`,
      onMount: (d, done) => d.addEventListener('click', ev => { const b = ev.target.closest('.zl-pal button'); if (b) done({ t: b.dataset.t }); }) });
    if (!v || !v.t) return;
    snap(); const b = Object.assign({ id: uid(), t: v.t }, MAKE[v.t]()); D[at.pg].splice(Math.min(at.i, D[at.pg].length), 0, b); sel = b.id; save(); render();
    const e = blockEl(b.id); if (e) { e.scrollIntoView({ block: 'center', behavior: 'smooth' }); const c = $('[contenteditable]', e); if (c) c.focus(); }
  }
  /* ---------- 구분선 고르기 ---------- */
  async function ruleDialog(id) {
    const f = find(id); if (!f) return; const b = f.b, was = JSON.stringify(D); let ch = false;
    const draw = d => { $$('.zl-rules button', d).forEach(x => x.classList.toggle('on', x.dataset.k === b.k)); $$('[data-len]', d).forEach(x => x.classList.toggle('on', x.dataset.len === (b.len || 'f'))); $$('[data-tone]', d).forEach(x => x.classList.toggle('on', x.dataset.tone === (b.tone || 'ink'))); };
    await U.dialog({ title: '구분선', text: '누르면 쪽에서 바로 바뀌어요.', see: true, cancel: false, ok: '완료',
      body: `<div class="zl-rules">${RULES.map(([k, nm]) => `<button type="button" data-k="${k}" title="${esc(nm)}">${ruleHtml(k)}</button>`).join('')}</div><div class="zl-crop"><div class="rt"><span class="seg">${[['s', '짧게'], ['m', '가운데'], ['f', '끝까지']].map(([k, n]) => `<button type="button" data-len="${k}">${n}</button>`).join('')}</span><span class="seg">${[['ink', '잉크'], ['acc', '포인트'], ['dim', '옅게']].map(([k, n]) => `<button type="button" data-tone="${k}">${n}</button>`).join('')}</span></div></div>`,
      onMount: d => { draw(d); d.addEventListener('click', ev => { const x = ev.target.closest('[data-k], [data-len], [data-tone]'); if (!x) return; if (x.dataset.k) b.k = x.dataset.k; if (x.dataset.len) b.len = x.dataset.len; if (x.dataset.tone) b.tone = x.dataset.tone; ch = true; save(); render(); draw(d); }); } });
    if (ch) hist.push(was);
  }
  /* ---------- 그림 — 바꾸기 · 자르기 ---------- */
  function pickImage(id) {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.addEventListener('change', () => { const file = inp.files && inp.files[0]; if (!file) return; const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => { const k = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        const f = find(id); if (!f) return; snap(); Object.assign(f.b, { src: c.toDataURL('image/jpeg', .86), nw: c.width, nh: c.height, crop: { x: 0, y: 0, w: 1, h: 1 } }); save(); render(); U.toast('그림을 바꿨어요 — [자르기]로 보일 곳을 정해요', 3200); };
      im.onerror = () => { URL.revokeObjectURL(url); U.toast('그림을 읽지 못했어요'); }; im.src = url; });
    inp.click();
  }
  async function crop(id) {
    const f = find(id); if (!f || f.b.t !== 'img') return; const b = f.b, k = Math.min(Math.min(580, innerWidth - 72) / b.nw, Math.min(430, innerHeight - 330) / b.nh, 1.6), W = Math.round(b.nw * k), H = Math.round(b.nh * k), MIN = 24;
    const c0 = b.crop || { x: 0, y: 0, w: 1, h: 1 }; let R = { x: c0.x * W, y: c0.y * H, w: c0.w * W, h: c0.h * H }, ratio = null;
    const RT = [['free', '자유', null], ['orig', '원본', b.nw / b.nh], ['1', '1 : 1', 1], ['43', '4 : 3', 4 / 3], ['34', '3 : 4', 3 / 4], ['169', '16 : 9', 16 / 9]];
    const ok = await U.dialog({ title: '그림 자르기', text: '네모를 끌어 옮기고, 가장자리 · 모서리를 끌어 크기를 정해요. 원본은 그대로 두고 보이는 곳만 바뀌어요.', wide: true, cls: 'zl-cropd', ok: '이대로 자르기',
      body: `<div class="zl-crop"><div class="st" style="width:${W}px;height:${H}px"><img src="${esc(b.src)}" alt="" draggable="false"><div class="cut">${['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se'].map(h => `<b class="hd ${h}" data-h="${h}"></b>`).join('')}</div></div><div class="rt"><span class="seg">${RT.map(([k2, n]) => `<button type="button" data-r="${k2}">${n}</button>`).join('')}</span><button type="button" class="ibtn" data-all>${ic('restore')}<span>처음대로</span></button><span class="sz"></span></div></div>`,
      onMount: d => {
        const st = $('.st', d), cut = $('.cut', d), sz = $('.sz', d);
        const paint = () => { Object.assign(cut.style, { left: R.x + 'px', top: R.y + 'px', width: R.w + 'px', height: R.h + 'px' }); sz.textContent = `${Math.round(R.w / k)} × ${Math.round(R.h / k)}`; $$('[data-r]', d).forEach(x => x.classList.toggle('on', (RT.find(q => q[0] === x.dataset.r)[2] || null) === ratio)); };
        const fit = () => { if (!ratio) return; let w = R.w, h = w / ratio; if (h > H) { h = H; w = h * ratio; } if (w > W) { w = W; h = w / ratio; } const cx = R.x + R.w / 2, cy = R.y + R.h / 2; R = { x: Math.max(0, Math.min(W - w, cx - w / 2)), y: Math.max(0, Math.min(H - h, cy - h / 2)), w, h }; };
        d.addEventListener('click', ev => { const r = ev.target.closest('[data-r]'); if (r) { ratio = RT.find(q => q[0] === r.dataset.r)[2]; fit(); paint(); } if (ev.target.closest('[data-all]')) { ratio = null; R = { x: 0, y: 0, w: W, h: H }; paint(); } });
        st.addEventListener('pointerdown', ev => { ev.preventDefault(); const h = (ev.target.closest('.hd') || {}).dataset, on = ev.target.closest('.cut'), r0 = Object.assign({}, R), x0 = ev.clientX, y0 = ev.clientY, sr = st.getBoundingClientRect();
          const mode2 = h ? h.h : on ? 'move' : 'new'; if (mode2 === 'new') { R = { x: ev.clientX - sr.left, y: ev.clientY - sr.top, w: MIN, h: MIN }; Object.assign(r0, R); }
          const mv = e => { const dx = e.clientX - x0, dy = e.clientY - y0; let { x, y, w, h: hh } = r0;
            if (mode2 === 'move') { x = Math.max(0, Math.min(W - w, x + dx)); y = Math.max(0, Math.min(H - hh, y + dy)); }
            else { const m = mode2 === 'new' ? 'se' : mode2; let x1 = x, y1 = y, x2 = x + w, y2 = y + hh;
              if (m.includes('w')) x1 = Math.max(0, Math.min(x2 - MIN, x1 + dx)); if (m.includes('e')) x2 = Math.min(W, Math.max(x1 + MIN, x2 + dx)); if (m.includes('n')) y1 = Math.max(0, Math.min(y2 - MIN, y1 + dy)); if (m.includes('s')) y2 = Math.min(H, Math.max(y1 + MIN, y2 + dy));
              if (ratio) { let nw = x2 - x1, nh = y2 - y1; if (m === 'n' || m === 's') nw = nh * ratio; else nh = nw / ratio; if (nw > W) { nw = W; nh = nw / ratio; } if (nh > H) { nh = H; nw = nh * ratio; }
                if (m.includes('w')) x1 = x2 - nw; else x2 = x1 + nw; if (m.includes('n')) y1 = y2 - nh; else y2 = y1 + nh;
                if (x1 < 0) { x2 -= x1; x1 = 0; } if (y1 < 0) { y2 -= y1; y1 = 0; } if (x2 > W) { x1 -= x2 - W; x2 = W; } if (y2 > H) { y1 -= y2 - H; y2 = H; } x1 = Math.max(0, x1); y1 = Math.max(0, y1); }
              x = x1; y = y1; w = x2 - x1; hh = y2 - y1; }
            R = { x, y, w, h: hh }; paint(); };
          const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); });
        paint();
      } });
    if (!ok) return; snap(); b.crop = { x: +(R.x / W).toFixed(4), y: +(R.y / H).toFixed(4), w: +(R.w / W).toFixed(4), h: +(R.h / H).toFixed(4) }; save(); render();
  }
  /* ---------- 쪽 꾸미기 ---------- */
  async function paper() {
    const was = JSON.stringify(D); let ch = false; const PP = [['plain', '기본', 'var(--sheet)'], ['cream', '크림', '#F1E6CF'], ['mist', '안개', '#DDE3E8'], ['rose', '연분홍', '#EFD9D5']], FR = [['none', '테 없음'], ['line', '가는 테'], ['corner', '모서리 장식']];
    const draw = d => { $$('[data-p]', d).forEach(x => x.classList.toggle('on', x.dataset.p === (D.paper || 'plain'))); $$('[data-fr]', d).forEach(x => x.classList.toggle('on', x.dataset.fr === (D.frame || 'none'))); };
    await U.dialog({ title: '쪽 꾸미기', text: '종이 색과 테 — 누르면 책에서 바로 바뀌어요.', see: true, cancel: false, ok: '완료',
      body: `<div class="zl-papers">${PP.map(([k, n, c]) => `<button type="button" data-p="${k}"><i style="background:${c}"></i>${n}</button>`).join('')}</div><div class="zl-crop"><div class="rt" style="justify-content:flex-start"><span class="seg">${FR.map(([k, n]) => `<button type="button" data-fr="${k}">${n}</button>`).join('')}</span></div></div>`,
      onMount: d => { draw(d); d.addEventListener('click', ev => { const x = ev.target.closest('[data-p], [data-fr]'); if (!x) return; if (x.dataset.p) D.paper = x.dataset.p; if (x.dataset.fr) D.frame = x.dataset.fr; ch = true; save(); render(); draw(d); }); } });
    if (ch) hist.push(was);
  }
  /* ---------- 위 띠 ---------- */
  $('.dx-bar', root).addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.m) { mode = b.dataset.m; sel = null; fmtClose(); render(); }
    else if (b.dataset.do === 'add') palette(); else if (b.dataset.do === 'paper') paper(); else if (b.dataset.do === 'undo') undo();
    else if (b.dataset.do === 'reset') U.dialog({ title: '처음 견본으로', text: '여기서 고친 것을 지우고 처음 견본으로 돌아가요.', ok: '돌아가기' }).then(ok => { if (!ok) return; snap(); D = first(); sel = null; save(); render(); });
  });
  $('.bk-name', root).addEventListener('input', ev => take(ev.target));
  render(); window.Pyeonjip = { get doc() { return D; }, get mode() { return mode; }, set(m) { mode = m; render(); }, RULES };
})();
