# v9.14 시험 — 책 다듬기 3단계: 구역 제목 바꾸기 + 2단계 검수에서 나온 것(종이 색을 따라가는 빈 색 · 글자 색)
#   작가 12/25 ‘인물 잡지 — 프로필 부분 프로필로 고정하지 마시고, 이름 바꿀 수 있게 해 주시면 감사하겠습니다. 제품 소개 등에도 사용하기 좋아 보여서요!’ ‘다른 곳의 뽑은 문장, 리드, 본문 등의 구역 제목도 수정 가능하게(겉과 속 이런 것 다 포함하실 것)’
#   작가 12/26 17:31 ‘색상 설정하고 나면, 이미지 등의 빈 색 같은 것도 신경 써 주시면 감사하겠습니다. 그 외에 쪽 꾸미기에 흐린 글자 / 검은 글자 색깔 선택이 가능했으면 합니다’ · 물은 둘은 ★안대로(책 전체 · 편집에서는 그 쪽만 · 부르는 이름도 함께)
#   ① 종이 색 — 색을 준 책에는 사이트의 회색(바탕 · 선 · 흐린 글자)이 하나도 남지 않음(틀 여섯 · 보기 · 편집 · 틀 손보기 · 넣은 조각) · 기본 종이는 전과 똑같음 · 도구 줄은 사이트 색 그대로
#      글자의 기본 = 종이에 맞춤(어두운 종이면 밝은 글자 · 어두운 화면의 밝은 종이도) — 또렷함(대비)을 잼
#   ② 쪽 꾸미기 창 — 종이 · 검은 글자 · 흐린 글자 세 줄 · 견본 칸은 지금 종이 위의 그 글자 · 준비된 색 · 직접 고르기(비춤 · 취소 · 적용 · 투명도) · 기본으로 · 저장 · 다시 펼침 · 이상한 값은 버림
#      베껴 붙인 책 · ‘이 틀 그대로’ · 백업에도 · 이어 붙인 구분선도 그 글자색으로
#   ③ 구역 제목 — 어느 화면에서나 눌러 바로(여섯 틀 · 왼쪽 오른쪽 전부) → 이 책의 모든 쪽에 · 알림의 [이 쪽만] · [되돌리기] · 비우면 제목 없이(편집에서는 자리가 보임) · 흐린 글도 두루 맞는 말로
#      [편집]의 [이 쪽만] — 쓰던 글도 이 쪽에만(책으로 새지 않음) · 끄면 책의 제목 · [되돌리기] · 바탕을 눌러 닫아도 쓰던 제목이 남음 · 태그가 되지 않음
#   ④ 부르는 이름 — 틀 손보기 띠의 셋(틀 · 왼쪽 쪽 · 오른쪽 쪽) · 목록 제목과 쪽 머리에서도 → 단추 · 목록 · 머리 · 그림 아래 · 표지 · 메뉴 · 알림까지 · 비우면 틀의 이름 · 되돌리기 · 다른 칸에 쓰던 글은 그대로 · 틀을 바꾸면 그 틀의 이름 · 나쁜 값
#   ⑤ 표의 줄 이름 — 새 쪽은 보던 쪽의 줄 이름을 물려받음 · [모든 ○○에] · 틀 손보기에서는 곧바로 모든 쪽에(글이 적힌 줄은 지우지 않음)   ⑥ 의뢰 카드 안의 이름표
#   ⑦ 인물 잡지 → ‘제품 소개’ 책 — 틀에 박힌 말이 하나도 남지 않음   ⑧ 좁은 화면 · 저장소가 거절한 쓰기 없음 · 콘솔 오류 없음
#   ⑨ v9.14.1(진짜 사이트에서 걸어 보며 찾은 것) — 책을 펴 둔 동안의 알림은 쪽 넘기는 줄을 가리지 않음 · 쪽 꾸미기 창은 뒤를 어둡게 하지 않음 · 이름을 짓지 않은 책은 틀 이름과 책 이름이 함께
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
exec(open(os.path.join(HERE, 'v913.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
PIC = """async () => { const c = document.createElement('canvas'); c.width = 960; c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#6FA3D8'; x.fillRect(0, 0, 960, 400); x.fillStyle = '#4E6B52'; x.fillRect(0, 260, 960, 140);
  const b = await new Promise(r => c.toBlob(r, 'image/png')), k = await Scrap.keepImage(new File([b], 'a.png', { type: 'image/png' })); return { b: k.bid, w: k.r.w, h: k.r.h }; }"""
RGB = """window.__rgb = s => { let m = /^rgba?\\(([\\d.]+), ([\\d.]+), ([\\d.]+)(?:, ([\\d.]+))?/.exec(s); if (m) return [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]]; m = /^color\\(srgb ([\\d.e-]+) ([\\d.e-]+) ([\\d.e-]+)(?: \\/ ([\\d.]+))?/.exec(s); return m ? [m[1] * 255, m[2] * 255, m[3] * 255, m[4] == null ? 1 : +m[4]] : null; };
window.__lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
window.__cr = (a, b) => { const x = __lum(a), y = __lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }; 0;"""
# 책 안에서 보이는 모든 바탕 · 테두리 · 글자 색 가운데 사이트의 중립색(회색 · 베이지)이 그대로 남은 것 — 도구 줄과 손잡이는 뺌
GREY = """(() => { const N = ['FBFAF7', 'F7F6F2', 'F0EDE6', 'E8E4DB', 'E1DDD5', 'C9C3B8', 'A39E95', '6E6A62', 'EAE9E5'].map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))), out = {}, bk = document.querySelector('.dx-book');
  const hit = c => c && c[3] > .02 && N.some(n => Math.abs(n[0] - c[0]) < 2.5 && Math.abs(n[1] - c[1]) < 2.5 && Math.abs(n[2] - c[2]) < 2.5);
  [bk, ...bk.querySelectorAll('*')].forEach(e => { if (e.closest('.zb-tools, .zs-tools, .zb-ins, .zb-restadd, svg, .zb-note, .zb-img.k-f') || !e.getClientRects().length) return;
    [null, '::before', '::after'].forEach(ps => { const s = getComputedStyle(e, ps); if (ps && (s.content === 'none' || s.content === 'normal')) return; const P = [['bg', s.backgroundColor]]; if (e.textContent.trim() || ps) P.push(['글', s.color]); ['Top', 'Right', 'Bottom', 'Left'].forEach(k => { if (parseFloat(s['border' + k + 'Width']) > 0 && s['border' + k + 'Style'] !== 'none') P.push(['선', s['border' + k + 'Color']]); });
      P.forEach(([k, v]) => { if (hit(__rgb(v))) out[`${k} ${e.tagName.toLowerCase()}.${String(e.className && e.className.baseVal == null ? e.className : '').split(' ').join('.')}${ps || ''} ${v}`] = 1; }); }); });
  return Object.keys(out).slice(0, 12); })()"""
TONE = """(() => { const b = document.querySelector('.dx-book'), g = s => { const e = b.querySelector(s); return e ? __rgb(getComputedStyle(e).backgroundColor) : null; }, P = __rgb(getComputedStyle(b).backgroundColor), I = __rgb(getComputedStyle(b).color), hx = v => { const h = Zine.hexIn(v); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
  return { band: g('.dx-plate img'), paper: P, ink: I, crInk: +__cr(P, I).toFixed(2), crDim: +__cr(P, hx('--ink-3')).toFixed(2), crMid: +__cr(P, hx('--ink-2')).toFixed(2), crAcc: +__cr(P, hx('--accent')).toFixed(2) }; })()"""
TST = "(() => { const t = document.querySelector('#toast.on'); return t ? [(t.querySelector('span') || t).textContent, [...t.querySelectorAll('.tact')].map(b => b.textContent)] : null; })()"
CAPS = "(s) => [...document.querySelectorAll(`.dx-pg.${s} .cn`)].map(x => x.textContent)"
CLR = "document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on', 'act', 'tacts')"
def cn(side, fid): return f'.dx-pg.{side} .bk-fd[data-f="{fid}"] .cn'
def title(page, side, fid, txt, end='Enter'):
    page.click(cn(side, fid)); page.keyboard.press('Control+A'); page.keyboard.type(txt) if txt else page.keyboard.press('Delete')
    if end: page.keyboard.press(end)
    page.wait_for_timeout(250)
def tact(page, label): page.click(f'#toast.on .tact:has-text("{label}")'); page.wait_for_timeout(350)
def name(page, k, v): page.click(f'.bk-nms .nm[data-nm="{k}"]'); page.keyboard.press('Control+A'); page.keyboard.type(v) if v else page.keyboard.press('Delete'); page.keyboard.press('Enter'); page.wait_for_timeout(300)
def pick(page, hexv, pct=None):
    page.fill('.pick .pk-hex', hexv); page.wait_for_timeout(120)
    if pct: page.fill('.pick .pk-pct', pct); page.keyboard.press('Tab'); page.wait_for_timeout(180)
def ed(page, on=True): page.click('.bk-edit' if on else '.bk-edend'); page.wait_for_timeout(350)
def newbook(page, W, z, tpl, nm, fill=True):
    w = W("([z, t, n]) => Book.create(z, t, { open: false, name: n })", [z, tpl, nm]); page.wait_for_timeout(300); W("(w) => Book.open(w)", w); page.wait_for_timeout(600)
    if fill:
        page.click('.bk-fillsmp'); page.wait_for_timeout(500)   # v9.17 견본에 사람 둘(테오 · 헬렌)과 쏟아 적은 씨앗이 늘어남 — 그전 시험은 늘기 전의 견본(인물 둘 · 씨앗 둘)으로
        W("(() => { const v = Book.view, b = v.body, n = { people: 2, idea: 2 }[b.tpl]; if (!n || b.ents.length <= n) return; b.ents = b.ents.slice(0, n); if (b.tpl === 'idea') b.ents.forEach(e => { delete e.s; }); v.vw = ''; v.eid = null; Book.zMode(false); })()"); page.wait_for_timeout(150)
    W(CLR); return w

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1456, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP); W(RGB)
    check('판 표시 = 지금 판(v9.14 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [9, 14], W("VERSION"))
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(600); z = W("Canvas.curZone().id"); im = W(PIC)

    # ---------- ① 종이 색을 따라가는 바탕 · 선 · 흐린 글자 ----------
    Y = '#ffe7b3'; left, plain0 = {}, {}
    XZ = """[{ id: 'q1', t: 'quest', title: '3화', state: 'ing' }, { id: 't1', t: 'tags', title: '키워드', items: [{ t: '장갑' }, { t: '우산', on: 1 }] }, { id: 'c1', t: 'check', title: '할 일', items: [{ t: '첫 문장', on: 1 }, { t: '끝' }] }, { id: 'b1', t: 'table', title: '표', rows: [{ k: '이름', v: '값' }] }, { id: 'l1', t: 'link', title: '자료', url: 'https://example.com', note: '메모' }, { id: 'p1', t: 'quote', html: '뽑은 말' }, { id: 's1', t: 'side', lb: '곁글', html: '덧붙임' }, { id: 'i1', t: 'img', im: null, cap: '설명' }, { id: 'r1', t: 'rule', k: 'line', len: 'f', tone: 'dim' }, { id: 'f1', t: 'fill', k: 'dots', h: 'm', tone: 'dim', w: 'half' }]"""
    for t in ['people', 'mag', 'quest', 'idea', 'dict', 'free']:
        w = newbook(page, W, z, t, '색 ' + t)
        W("([im, X]) => { const e = Book.view.body.ents.find(x => x.its.length) || Book.view.body.ents[0]; Book.view.vw = ''; Book.view.eid = e.id; e.its[0].im = im; Book.zMode(false); }", [im, None]); page.wait_for_timeout(250); page.mouse.move(5, 5)
        plain0[t] = [W("document.querySelector('.dx-book').className"), len(W(GREY)) > 0]
        W("(y) => { Book.view.body.pp = y; Book.zMode(false); }", Y); page.wait_for_timeout(250); page.mouse.move(5, 5); page.wait_for_timeout(120); left[t] = W(GREY)
        page.click('.bk-edit'); page.wait_for_timeout(250); left[t + ' 손보기'] = W(GREY); page.click('.bk-edend'); page.wait_for_timeout(200)
        W("(X) => { const L = eval(X); const c = Book.view.body.ents.find(x => x.id === Book.view.eid); c.z = [{ id: '@top', t: '@', p: 'top' }].concat(L); c.zx = Book.view.body.L.map(d => 'f:' + d.id); Book.zMode(true); }", XZ); page.wait_for_timeout(300); left[t + ' 편집'] = W(GREY)
        W("Book.close()"); page.wait_for_timeout(200)
    check('① 색을 준 책 — 사이트의 회색 · 베이지가 책 안에 하나도 남지 않음(틀 여섯 × 보기 · 틀 손보기 · 편집에 넣은 조각)', all(v == [] for v in left.values()), {k: v for k, v in left.items() if v})
    check('① 기본 종이는 전과 똑같음(색을 다시 정하지 않음)', all(v == ['dx-book', True] for v in plain0.values()), plain0)
    w = newbook(page, W, z, 'mag', '색 시험'); W("(im) => { Book.view.body.ents[0].its[0].im = im; Book.zMode(false); }", im); page.wait_for_timeout(300)
    t0 = W(TONE)
    def paper(o): W("(o) => { const b = Book.view.body; ['pp', 'pi', 'pd'].forEach(k => { delete b[k]; }); Object.assign(b, o); Book.zMode(!!o.zm); }", o); page.wait_for_timeout(250)
    paper({'pp': Y}); t1 = W(TONE)
    warm = lambda c: c[0] - c[2]
    check('① 사진에는 남는 띠가 없음 — v9.15부터 그림만(작가 12/27 ‘그냥 이미지만 보이는 느낌으로’ · v9.14에서는 종이 색 톤의 띠였음)', t0['band'][3] == 0 and t1['band'][3] == 0, [t0['band'], t1['band'], t1['paper']])
    check('① 노란 종이에서 흐린 글자가 전보다 또렷함(전에는 2.2) · 검은 글자는 그대로', t1['crDim'] >= 2.8 and t1['crInk'] >= 12 and t1['ink'][:3] == t0['ink'][:3], t1)
    paper({'pp': '#1f2a44'}); t2 = W(TONE)
    check('① 어두운 종이 — 글자가 저절로 밝아짐(검은 · 흐린 · 포인트 다 읽힘)', t2['crInk'] >= 9 and t2['crDim'] >= 3 and t2['crMid'] >= 5 and t2['crAcc'] >= 4.5, t2)
    paper({'pp': '#1f2a44', 'zm': 1}); selz(page, 'l', 'f:mean'); tb = W("(() => { const e = document.querySelector('.zb.sel .zb-tools'), r = getComputedStyle(document.documentElement), g = v => __rgb(getComputedStyle(e)[v]); return [g('backgroundColor'), r.getPropertyValue('--paper').trim(), __cr(g('backgroundColor'), __rgb(getComputedStyle(e.querySelector('button:not(.on)')).color)).toFixed(1)]; })()")
    check('① 조각의 도구 줄은 사이트 색 그대로 — 종이가 어두워도 읽힘', tb[0][:3] == [247, 246, 242] and float(tb[2]) >= 4.5, tb)
    W("() => { UI.theme = 'dark'; App.applyTheme(); }"); paper({'pp': Y}); t3 = W(TONE); paper({'pp': 'cream'}); t4 = W(TONE); paper({}); t5 = [W("document.querySelector('.dx-book').className"), W(TONE)['crInk']]
    check('① 어두운 화면에서 밝은 종이를 골라도 글자가 묻히지 않음(전에는 밝은 글자 그대로라 안 보였음) · 기본 종이는 그대로', t3['crInk'] >= 12 and t3['crDim'] >= 2.8 and t4['crInk'] >= 4.5 and t5[0] == 'dx-book' and t5[1] >= 10, [t3, t4, t5])
    W("() => { UI.theme = 'auto'; App.applyTheme(); }")

    # ---------- ② 쪽 꾸미기 창 ----------
    paper({'pp': Y, 'zm': 1}); page.click('.bk-zpaper'); page.wait_for_timeout(450)
    ROWS = "(a) => [...document.querySelectorAll(`.backdrop .zl-papers [${a}]`)].map(x => [x.getAttribute(a), x.textContent.trim().replace(/^가나?/, ''), x.classList.contains('on')])"
    lb = W("[...document.querySelectorAll('.zl-pset .r > span')].map(x => x.textContent)"); ri, rd = W(ROWS, 'data-i'), W(ROWS, 'data-d'); d0 = W(DLG)
    check('② 쪽 꾸미기 — 종이 · 검은 글자 · 흐린 글자 세 줄(기본 · 밤색 · 남색 · 흰색 · 직접 고르기)', d0 == {'t': '쪽 꾸미기', 'p': '이 책의 모든 쪽에.', 'ok': '완료'} and lb == ['종이', '검은 글자제목 · 본문', '흐린 글자안내 · 번호'] and [x[1] for x in ri] == ['기본', '밤색', '남색', '흰색', '직접 고르기'] == [x[1] for x in rd] and ri[0][2] and rd[0][2] and sum(x[2] for x in ri + rd) == 2, [d0, lb, ri, rd])
    til = W("(() => { const t = document.querySelector('.zl-papers [data-i=\"#4a3524\"] i'), n = document.querySelector('.zl-papers [data-d=\"\"] i'), s = getComputedStyle(t); return [__rgb(s.backgroundColor).slice(0, 3).map(Math.round), __rgb(s.color).slice(0, 3), t.textContent, n.textContent, __cr(__rgb(getComputedStyle(n).backgroundColor), __rgb(getComputedStyle(n).color)).toFixed(1)]; })()")
    check('② 견본 칸 = 지금 종이 위에 그 글자를 얹은 모습', til[0] == [255, 231, 179] and til[1] == [74, 53, 36] and til[2:4] == ['가', '가나'] and 2.8 <= float(til[4]) <= 4, til)
    page.click('.zl-papers [data-i="#4a3524"]'); page.wait_for_timeout(200); page.click('.zl-papers [data-d="#8a6a4a"]'); page.wait_for_timeout(200)
    g1 = W("(() => { const q = (s, p) => __rgb(getComputedStyle(document.querySelector('.dx-pg' + s), p || null).color).slice(0, 3).map(Math.round); return { h1: q('.l .dx-h1'), body: q('.l .bk-ce'), dim: q('.r .dx-cap2'), no: q('.l .dx-rh i') }; })()")
    check('② 누르면 바로 — 제목 · 본문은 밤색, 안내 · 번호는 흐린 밤색 · 켜진 표시', g1 == {'h1': [74, 53, 36], 'body': [74, 53, 36], 'dim': [138, 106, 74], 'no': [138, 106, 74]} and W("['pi', 'pd'].map(k => Book.view.body[k])") == ['#4a3524', '#8a6a4a'] and W("document.querySelector('.zl-papers [data-i=\"#4a3524\"]').classList.contains('on') && !document.querySelector('.zl-papers [data-i=\"\"]').classList.contains('on')"), g1)
    page.click('.zl-papers [data-d="~"]'); page.wait_for_timeout(400); pk = W("[document.querySelector('.pick .pk-h b').textContent, document.querySelector('.pick .pk-hex').value]"); pick(page, '#B4523F', '60'); pv = W("Zine.hexIn('--ink-3')"); sv = W("Book.view.body.pd")
    page.click('.pick .pk-cancel'); page.wait_for_timeout(250); pc = W("Zine.hexIn('--ink-3')")
    check('② 흐린 글자 직접 고르기 — 지금 색에서 시작 · 고르는 동안 쪽에 비침(투명도만큼 종이가 섞임) · 취소하면 그대로', pk == ['흐린 글자 색', '#8A6A4A'] and pv == '#d28e6d' and sv == '#8a6a4a' and pc == '#8a6a4a', [pk, pv, sv, pc])
    page.click('.zl-papers [data-i="~"]'); page.wait_for_timeout(400); pick(page, '#7A2E3B', '100'); page.click('.pick .pk-ok'); page.wait_for_timeout(300)
    page.click('.zl-papers [data-d="~"]'); page.wait_for_timeout(400); pick(page, '#B4523F', '60'); page.click('.pick .pk-ok'); page.wait_for_timeout(300)
    o2 = W("['data-i', 'data-d'].map(a => { const x = document.querySelector(`.zl-papers [${a}=\"~\"]`); return [x.classList.contains('on'), x.querySelector('i').classList.contains('has'), __rgb(getComputedStyle(x.querySelector('i')).color).slice(0, 3).map(Math.round)]; })")
    check('② 적용 — 저장 값은 #rrggbb · #rrggbbaa · 직접 고르기 칸에 그 색', W("['pi', 'pd'].map(k => Book.view.body[k])") == ['#7a2e3b', '#b4523f99'] and o2 == [[True, True, [122, 46, 59]], [True, True, [210, 142, 109]]], [W("['pi', 'pd'].map(k => Book.view.body[k])"), o2])
    done(page); W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); bd = W("(w) => window.__body(w)", w)
    edit_off(page); W("Book.close()"); page.wait_for_timeout(250); W("(w) => { Book.forget(w); Book.open(w); }", w); page.wait_for_timeout(800)
    check('② 저장 · 다시 펼쳐도 그 색(편집을 켜지 않아도)', [bd.get(k) for k in ('pp', 'pi', 'pd')] == [Y, '#7a2e3b', '#b4523f99'] and [W("Zine.hexIn('--ink')"), W("Zine.hexIn('--ink-3')")] == ['#7a2e3b', '#d28e6d'], [bd.get('pp'), bd.get('pi'), bd.get('pd')])
    # 이어 붙인 구분선 · 서식 풍선의 옅은 글자
    W("async () => { const d = Object.assign({}, Sticker.get('b:r-diamond') || Sticker.list().find(x => x.kind === 'rule')); const e = Book.view.body.ents[0]; Book.zMode(true); Zine.clear(); }"); page.wait_for_timeout(250)
    rid = W("(Sticker.list().find(x => x.kind === 'rule' && x.svg) || Sticker.list().find(x => x.kind === 'rule') || {}).id"); selz(page, 'l', 'f:say'); add(page, 'rule')
    W("(r) => { const e = Book.view.body.ents[0], b = e.z.find(x => x.t === 'rule'); b.s = r; b.fit = 'rep'; delete b.c; Book.zMode(true); }", rid); page.wait_for_timeout(300); bake = W("decodeURIComponent((document.querySelector('.zb-rule .f-rep') || { style: {} }).style.backgroundImage || '')")
    page.click('.bk-zpaper'); page.wait_for_timeout(400); page.click('.zl-papers [data-i="#26375e"]'); page.wait_for_timeout(350); bake2 = W("decodeURIComponent((document.querySelector('.zb-rule .f-rep') || { style: {} }).style.backgroundImage || '')")
    check('② 이어 붙이는 구분선(색을 그림에 구움)도 쪽의 글자색으로 — 글자색을 바꾸면 따라 바뀜', '#7a2e3b' in bake and '#26375e' in bake2 and '#7a2e3b' not in bake2, [rid, bake[:160], bake2[:160]])
    page.click('.zl-papers [data-i=""]'); page.wait_for_timeout(200); page.click('.zl-papers [data-d=""]'); page.wait_for_timeout(200); page.click('.zl-papers [data-p="plain"]'); page.wait_for_timeout(250); done(page); W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); bn = W("(w) => window.__body(w)", w)
    check('② 셋 다 ‘기본’ → 처음 그대로(저장에서도 빠짐)', W("document.querySelector('.dx-book').className") == 'dx-book' and not W("document.querySelector('.dx-book').getAttribute('style')") and not any(k in bn for k in ('pp', 'pi', 'pd')), W("document.querySelector('.dx-book').outerHTML.slice(0, 120)"))
    W("""async (w) => { Book.close(); await Book.flush(w); const b = JSON.parse(JSON.stringify(window.__body(w))); b.pi = 'red;background:url(//e.x/a)'; b.pd = '#12345'; b.pp = '#FFE7B3'; b.at = Date.now() + 5000; window.__fbRemote('bodies', w, b); Book.forget(w); Book.open(w); }""", w); page.wait_for_timeout(900)
    check('② 저장소의 이상한 글자색 값은 버림(종이 색은 읽음)', W("document.querySelector('.dx-book').className") == 'dx-book p-own zp zt' and W("Book.view.body.pi === undefined && Book.view.body.pd === undefined") and 'url' not in W("document.querySelector('.dx-book').getAttribute('style')"), W("document.querySelector('.dx-book').getAttribute('style')"))
    W("Book.close()"); page.wait_for_timeout(250)

    # ---------- ③ 구역 제목 ----------
    allc = {}
    for t in ['people', 'mag', 'quest', 'idea', 'dict', 'free']:
        w = newbook(page, W, z, t, '제목 ' + t); q = "(() => { const b = Book.view.body, A = s => [...document.querySelectorAll(`.dx-pg.${s} .cn`)]; return [A('l').map(x => x.dataset.fn).join() === b.L.map(d => d.id).join(), A('r').map(x => x.dataset.fn).join() === b.R.map(d => d.id).join(), [...A('l'), ...A('r')].every(x => x.isContentEditable && x.title.startsWith('구역 제목'))]; })()"
        if t == 'quest': page.click('.dx-tabs [data-st="ing"]'); page.wait_for_timeout(250)   # v9.15 퀘스트 수첩은 목록부터 — 퀘스트 한 쪽으로
        allc[t] = [W(q)]; page.click('.bk-zed'); page.wait_for_timeout(300); allc[t].append(W(q)); page.click('.bk-zend'); page.wait_for_timeout(200); W("Book.close()"); page.wait_for_timeout(150)
    check('③ 구역 제목은 전부 눌러서 고칠 수 있음 — 틀 여섯 · 왼쪽 오른쪽 · 보기와 [편집] 둘 다', all(v == [[True] * 3] * 2 for v in allc.values()), allc)
    w = newbook(page, W, z, 'people', '온실 카탈로그'); e0 = W("Book.view.eid"); two = W("Book.view.body.ents.map(e => e.id)")
    title(page, 'l', 'prof', '제품 정보'); a1 = [W(CAPS, 'l'), W(TST)]
    check('③ 평소 화면에서 눌러 바로 — 책 전체에 · 알림에 [이 쪽만] · [되돌리기]', a1[0] == ['한 줄 소개', '제품 정보', '한마디', '겉과 속'] and a1[1] == ['‘프로필’을 ‘제품 정보’로 바꿨어요 — 이 책의 모든 인물에', ['이 쪽만', '되돌리기']], a1)
    page.click('.dx-next'); page.wait_for_timeout(300); a2 = [W("Book.view.eid") != e0, W(CAPS, 'l')]
    check('③ 다른 인물의 쪽에도 같은 제목', a2 == [True, ['한 줄 소개', '제품 정보', '한마디', '겉과 속']], a2)
    page.click('.dx-prev'); page.wait_for_timeout(300)
    title(page, 'l', 'say', '좌우명'); tact(page, '이 쪽만'); a3 = [W("Book.view.body.L.find(d => d.id === 'say').n"), W("(id) => Book.view.body.ents.map(e => e.nm || null)", 0), W(CAPS, 'l'), W(TST)]; page.click('.dx-next'); page.wait_for_timeout(300); a3b = W(CAPS, 'l')[2]; page.click('.dx-prev'); page.wait_for_timeout(300)
    check('③ 알림의 [이 쪽만] — 책의 제목은 그대로 두고 이 인물의 쪽만', a3[0] == '한마디' and [x for x in a3[1] if x] == [{'say': '좌우명'}] and a3[2][2] == '좌우명' and a3b == '한마디' and a3[3][0].startswith('이 쪽의 제목만 바뀌었어요'), [a3, a3b])
    title(page, 'l', 'say', '입버릇 한 줄'); a4 = [W("Book.view.body.L.find(d => d.id === 'say').n"), W(CAPS, 'l')[2], W(TST)]
    check('③ 그 쪽만으로 정해 둔 제목은 다시 고쳐도 그 쪽만', a4[0] == '한마디' and a4[1] == '입버릇 한 줄' and a4[2][0].startswith('이 쪽의 제목만 바꿨어요'), a4)
    title(page, 'l', 'gap', '첫인상과 실제'); tact(page, '되돌리기'); a5 = [W(CAPS, 'l')[3], W("Book.view.body.L.find(d => d.id === 'gap').n")]
    check('③ 알림의 [되돌리기]', a5 == ['겉과 속', '겉과 속'], a5)
    title(page, 'r', 'use', '손님에게는'); a6 = [W(CAPS, 'r'), W(TST)[0], W("Book.view.body.R.find(d => d.id === 'use').n")]
    check('③ 오른쪽 쪽의 제목도 — ‘모든 순간에’', a6 == [['이 순간에 보이는 것', '손님에게는'], '‘상대에게는’을 ‘손님에게는’으로 바꿨어요 — 이 책의 모든 순간에', '손님에게는'], a6)
    # 비우면 제목 없이
    title(page, 'l', 'gap', ''); page.mouse.move(5, 5); a7 = [W(TST)[0], W("(() => { const f = document.querySelector('.bk-fd[data-f=\"gap\"]'); return [f.classList.contains('no-t'), getComputedStyle(f.querySelector('.dx-cap')).display]; })()")]
    edit_on(page); a8 = W("(() => { const f = document.querySelector('.bk-fd[data-f=\"gap\"]'), c = f.querySelector('.cn'); return [getComputedStyle(f.querySelector('.dx-cap')).display, getComputedStyle(c, '::before').content, c.getBoundingClientRect().width > 20]; })()")
    check('③ 제목을 비우면 — 평소에는 제목 줄이 없고 · [편집]에서는 ‘제목 없음’ 자리가 보임', a7 == ['‘겉과 속’ 제목을 지웠어요 — 이 책의 모든 인물에서(다시 쓰려면 [편집])', [True, 'none']] and a8 == ['flex', '"제목 없음"', True], [a7, a8])
    title(page, 'l', 'gap', '속사정'); a9 = [W(TST)[0], W("Book.view.body.L.find(d => d.id === 'gap').n"), W("document.querySelector('.bk-fd[data-f=\"gap\"]').classList.contains('no-t')")]
    check('③ [편집]에서 다시 쓰면 책 전체에 돌아옴', a9 == ['구역 제목 ‘속사정’을 썼어요 — 이 책의 모든 인물에', '속사정', False], a9)
    # [이 쪽만] 단추
    page.hover('.dx-pg.l .bk-fd[data-f="mean"] .cn'); page.wait_for_timeout(200)
    b1 = W("(() => { const q = f => document.querySelector(`.dx-pg.l .bk-fd[data-f=\"${f}\"] .bk-only`), o = f => +getComputedStyle(q(f)).opacity; const c = q('mean').parentElement.getBoundingClientRect(); return [q('mean').textContent, q('mean').classList.contains('on'), q('say').classList.contains('on'), o('mean') > .9, o('say') > .9, o('prof') < .5, c.height < 14]; })()")
    check('③ [편집] — 제목 옆 [이 쪽만](손을 올리면 · 켜 둔 것은 늘) · 제목 줄의 높이는 그대로', b1 == ['이 쪽만', False, True, True, True, True, True], b1)
    page.click(cn('l', 'mean')); page.keyboard.press('Control+A'); page.keyboard.type('카탈로그 한 줄'); page.click('.dx-pg.l .bk-fd[data-f="mean"] .bk-only'); page.wait_for_timeout(350)
    b2 = [W("Book.view.body.L.find(d => d.id === 'mean').n"), W("(id) => Book.view.body.ents.find(e => e.id === id).nm", e0), W("(() => { const a = document.activeElement; return [a.className, a.textContent, String(getSelection())]; })()")]
    check('③ 제목을 쓰다가 [이 쪽만] — 쓰던 글은 이 쪽에만(책의 제목으로 새지 않음) · 그 자리에서 이어 쓰게 골라 둠', b2 == ['한 줄 소개', {'say': '입버릇 한 줄', 'mean': '카탈로그 한 줄'}, ['cn', '카탈로그 한 줄', '카탈로그 한 줄']], b2)
    page.keyboard.type('표지 문구'); page.keyboard.press('Enter'); page.wait_for_timeout(250); b3 = [W("Book.view.body.L.find(d => d.id === 'mean').n"), W("(id) => Book.view.body.ents.find(e => e.id === id).nm.mean", e0)]
    page.click('.bk-zundo'); page.wait_for_timeout(300); b3.append(W(CAPS, 'l')[0]); page.click('.bk-zundo'); page.wait_for_timeout(300); b3.append(W(CAPS, 'l')[0])
    check('③ 이어 쓴 제목도 이 쪽만 · 띠의 [되돌리기]로 한 걸음씩', b3 == ['한 줄 소개', '표지 문구', '카탈로그 한 줄', '한 줄 소개'], b3)
    title(page, 'l', 'gap', '비밀'); W(CLR); b35 = [W("Book.view.body.L.find(d => d.id === 'gap').n")]; page.click('.bk-zundo'); page.wait_for_timeout(300); b35 += [W("Book.view.body.L.find(d => d.id === 'gap').n"), W(CAPS, 'l')[0]]
    title(page, 'l', 'gap', '비밀'); tact(page, '되돌리기'); n0 = W("Book.view.hist.length"); title(page, 'l', 'gap', '비밀'); tact(page, '이 쪽만'); b35 += [n0, W("Book.view.hist.length"), W(CAPS, 'l')[3]]; page.click('.bk-zundo'); page.wait_for_timeout(300); b35 += [W(CAPS, 'l')[3]]
    check('③ [편집] 중에 책 전체에 바꾼 제목도 띠의 [되돌리기]로 한 걸음(다른 것이 되돌려지지 않음) · 알림에서 되돌리면 걸음도 빠짐', b35[:3] == ['비밀', '속사정', '한 줄 소개'] and b35[4] == b35[3] + 1 and b35[5:] == ['비밀', '속사정'], b35)
    page.click('.dx-pg.l .bk-fd[data-f="say"] .bk-only'); page.wait_for_timeout(350); b4 = [W(CAPS, 'l')[2], W("(id) => Book.view.body.ents.find(e => e.id === id).nm || null", e0), W(TST)]
    check('③ [이 쪽만]을 끄면 책의 제목으로 · [되돌리기]', b4[0] == '한마디' and b4[1] is None and b4[2] == ['책의 제목 ‘한마디’로 돌아왔어요', ['되돌리기']], b4)
    tact(page, '되돌리기'); check('③ 되돌리면 이 쪽만의 제목이 다시', W(CAPS, 'l')[2] == '입버릇 한 줄', W(CAPS, 'l'))
    b5 = W("(() => { const p = s => { const e = document.querySelector(`.dx-pg.l .bk-fd[data-f=\"${s}\"] [data-v]`); return e.placeholder == null ? e.dataset.ph : e.placeholder; }; return [p('mean'), p('say'), p('gap')]; })()")
    check('③ 칸의 흐린 글 — 제목을 바꾼 칸은 두루 맞는 말로(그대로인 칸은 틀의 말)', b5 == ['이 사람을 한 문장으로', '여기에 써요', '여기에 써요'], b5)
    selz(page, 'l', 'f:say'); tool(page, 'drop', 350); b6 = W(TST)[0]; page.click('.bk-zundo'); page.wait_for_timeout(300)
    check('③ 조각을 부르는 말도 이 쪽의 제목으로(빼기 알림)', b6.startswith('‘입버릇 한 줄’을 이 쪽에서 뺐어요'), b6)
    edit_off(page); W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); sv = W("(w) => { const b = window.__body(w); return [b.L.map(d => d.n), b.R.map(d => d.n), b.ents.map(e => e.nm || 0).filter(Boolean)]; }", w)
    check('③ 저장 꼴 — 칸의 이름(책) · 표제의 nm(그 쪽만)', sv == [['한 줄 소개', '제품 정보', '한마디', '속사정'], ['이 순간에 보이는 것', '손님에게는'], [{'say': '입버릇 한 줄'}]], sv)
    page.click(cn('l', 'mean')); page.keyboard.press('Control+A'); page.keyboard.type('바탕을 눌러 닫기'); page.mouse.click(8, 450); page.wait_for_timeout(500)
    b7 = [W("!Book.view"), W("(w) => window.__body(w).L[0].n", w)]
    check('③ 제목을 쓰다가 바탕을 눌러 닫아도 남음', b7 == [True, '바탕을 눌러 닫기'], b7)
    W("(w) => Book.open(w)", w); page.wait_for_timeout(700); XS = '<img src=x onerror=window.__x=1>'
    title(page, 'l', 'mean', XS); W("""(x) => { const b = Book.view.body; b.R[0].n = x; b.ents.forEach(e => { e.nm = { say: x }; }); Book.zMode(true); }""", XS); page.wait_for_timeout(300)
    b8 = [W("window.__x || 0"), W("document.querySelectorAll('.dx-pg .cn img').length"), W(CAPS, 'l')[0]]
    check('③ 제목에 태그를 써도 글자로만(그 쪽만의 제목 · 오른쪽도)', b8 == [0, 0, XS[:24]], b8)
    W("Book.close()"); page.wait_for_timeout(200)
    W("""async (w) => { await Book.flush(w); const b = JSON.parse(JSON.stringify(window.__body(w))); b.L[0].n = { a: 1 }; b.L[1].n = null; b.ents[0].nm = { say: 5, gap: '좋음' }; b.ents[1].nm = 'x'; b.nm = { n: 7, ent: ['a'], it: '' }; b.at = Date.now() + 5000; window.__fbRemote('bodies', w, b); Book.forget(w); Book.open(w); }""", w); page.wait_for_timeout(900)
    b9 = [W("Book.view.body.L.map(d => d.n)"), W("Book.view.body.ents.map(e => e.nm || null)"), W("Book.view.body.nm === undefined")]
    check('③ ④ 저장소의 이상한 이름 값은 버림(그려지는 데 탈이 없음)', b9[0][:2] == ['', ''] and sorted(b9[1], key=str) == sorted([{'gap': '좋음'}, None], key=str) and b9[2] and W("document.querySelectorAll('.dx-pg.l .cn').length") == 4, b9)
    W("Book.close()"); page.wait_for_timeout(200)

    # ---------- ④ 부르는 이름 · ⑦ 제품 소개 책 ----------
    w = newbook(page, W, z, 'people', '온실 카탈로그 2'); ed(page)
    c0 = W("(() => { const b = document.querySelector('.bk-edbar:not(.bk-zbar)'); return [[...b.querySelectorAll('.bk-nms .nl')].map(x => x.firstChild.textContent), [...b.querySelectorAll('.nm')].map(x => x.textContent), Math.round(b.getBoundingClientRect().height)]; })()")
    check('④ 틀 손보기 띠 — 부르는 이름 셋(틀 · 왼쪽 쪽 · 오른쪽 쪽) · 한 줄', c0[0] == ['틀', '왼쪽 쪽', '오른쪽 쪽'] and c0[1] == ['인물 잡지', '인물', '순간'] and c0[2] <= 54, c0)
    name(page, 'n', '제품 소개'); m1 = W(TST)[0]; name(page, 'ent', '제품'); m2 = W(TST)[0]; name(page, 'it', '사진'); m3 = W(TST)[0]
    check('④ 알림 — 무엇이 어디까지 바뀌었는지', [m1, m2, m3] == ['틀 이름을 ‘제품 소개’로 바꿨어요 — 표지와 윗줄에', '‘인물’을 ‘제품’으로 불러요 — ＋ 단추 · 목록 · 표지까지 이 책 전체에', '‘순간’을 ‘사진’으로 불러요 — ＋ 단추 · 목록 · 표지까지 이 책 전체에'], [m1, m2, m3])
    ed(page, False)
    SEE = """(() => { const r = document.querySelector('.dx'), t = s => (r.querySelector(s) || {}).textContent; return { add: t('.bk-add span'), tpl: t('.bk-tplb span'), sub: t('.dx-sub'), list: t('.dx-pg.l .bk-lcap .nm'), plus: t('.dx-pg.l .bk-addit span'), rh: t('.dx-pg.r .dx-rh i'), cap: t('.dx-pg.r .dx-cap2 b'), more: t('.dx-pg.r .bk-itmore span'), n: t('.dx-pg.l .dx-hw > em'), face: t('.bk-cv.face span'), kick: r.querySelector('.bk-kick').dataset.ph, rt: t('.dx-pg.r .cn') }; })()"""
    c1 = W(SEE)
    check('④ 단추 · 윗줄 · 목록 · 쪽 머리 · 그림 아래 · 갈래 자리 · 얼굴 자리까지 · 틀의 기본 제목 속 이름도(‘이 사진에 보이는 것’)', c1 == {'add': '제품', 'tpl': '제품 소개 틀', 'sub': '제품 2 · 사진 3', 'list': '사진', 'plus': '사진', 'rh': '사진', 'cap': '사진 ①', 'more': '이 사진', 'n': '사진 1', 'face': '대표 그림', 'kick': '제품', 'rt': '이 사진에 보이는 것'}, c1)
    page.click('.bk-find'); page.wait_for_timeout(250); mh = W("[...document.querySelectorAll('body > .menu .mh')].map(x => x.textContent)"); page.keyboard.press('Escape'); page.wait_for_timeout(150)
    page.click('.bk-emore'); page.wait_for_timeout(250); mh += W("[...document.querySelectorAll('body > .menu button span')].map(x => x.textContent)"); page.keyboard.press('Escape'); page.wait_for_timeout(150)
    page.click('.bk-itmore'); page.wait_for_timeout(250); mh += W("[...document.querySelectorAll('body > .menu button span')].map(x => x.textContent)"); page.keyboard.press('Escape'); page.wait_for_timeout(150)
    check('④ 메뉴의 말도', '제품 찾기' in mh and any('이 제품 지우기' in x for x in mh) and any('다른 제품으로' in x for x in mh) and any('이 사진 지우기' in x for x in mh) and not any('인물' in x or '순간' in x for x in mh), mh)
    # ⑦ 나머지 구역 제목과 표의 줄 이름까지 바꾸면 — 틀에 박힌 말이 남지 않음
    for f, n in [('mean', '한 줄 설명'), ('prof', '제품 정보'), ('say', '손님의 말'), ('gap', '쓰는 법')]: title(page, 'l', f, n)
    title(page, 'r', 'use', '덧붙임')
    ed(page); rows = ['값', '크기', '색', '소재', '만든 곳']
    for i, r in enumerate(rows):
        q = f'.dx-pg.l .bk-fd[data-f="prof"] .bk-tr:nth-child({i + 1}) .k'; page.click(q); page.keyboard.press('Control+A'); page.keyboard.type(r); page.keyboard.press('Tab'); page.wait_for_timeout(120)
    c2 = [W("Book.view.body.L.find(d => d.id === 'prof').rows"), W("Book.view.body.ents.map(e => e.f.prof.map(r => r.k))"), W("Book.view.body.ents.map(e => e.f.prof.filter(r => r.v).length)")]
    check('⑤ 틀 손보기에서 표의 줄 이름을 바꾸면 — 모든 쪽과 틀에 곧바로 · 적어 둔 값은 그대로', c2 == [rows, [rows, rows], [5, 5]], c2)
    ed(page, False); W(CLR); page.click('.bk-add'); page.wait_for_timeout(450); page.click('.dx-pg.r .bk-addit2'); page.wait_for_timeout(400); W("document.activeElement.blur()"); page.mouse.move(5, 5); page.wait_for_timeout(200)
    txt = W("""(() => { const r = document.querySelector('.dx'), out = []; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const p = w.currentNode.parentElement; if (p.closest('[hidden], svg')) continue; out.push(w.currentNode.nodeValue); } r.querySelectorAll('input, textarea').forEach(x => out.push(x.value, x.placeholder)); r.querySelectorAll('[data-ph]').forEach(x => { if (!x.textContent) out.push(x.dataset.ph); }); r.querySelectorAll('.dx-book [title], .dx-bar [title]').forEach(x => out.push(x.title)); return out.map(s => String(s || '').trim()).filter(Boolean); })()""")
    bad = [x for x in txt if any(k in x for k in ('인물', '순간', '프로필', '한마디', '겉과 속', '얼굴', '이 사람', '나이', '하는 일', '겉모습', '말버릇', '손버릇', '상대'))]
    check('⑦ 인물 잡지 → 제품 소개 책: 새 제품의 쪽에 틀에 박힌 말이 하나도 없음(글 · 흐린 글 · 손을 올렸을 때의 설명까지)', bad == [] and '제품 정보' in txt and '만든 곳' in txt and '대표 그림' in txt, bad or txt[:30])
    W("(w) => Book.flush(w)", w); page.wait_for_timeout(400); W("Book.close()"); page.wait_for_timeout(500)
    cov = W("(w) => { const e = document.querySelector(`[data-wb=\"${w}\"]`), t = s => (e.querySelector(s) || {}).textContent; return [t('.bk-chip'), t('.bk-cn'), t('.bk-new span'), [...e.querySelectorAll('.bk-rows b')].pop().textContent, S.items[w].nm, window.__body(w).nm]; }", w); nm3 = {'n': '제품 소개', 'ent': '제품', 'it': '사진'}
    check('④ 판의 표지도 — 갈래표 · 수 · ＋ 단추 · 이름 없는 줄(위젯 문서와 본문에 저장)', cov == ['제품 소개', '제품 3 · 사진 4', '제품', '이름 없는 제품', nm3, nm3], cov)
    W("(w) => { Book.forget(w); Book.open(w); }", w); page.wait_for_timeout(800)
    check('④ 다시 펼쳐도 그 이름', W(SEE)['tpl'] == '제품 소개 틀' and W(SEE)['rh'] == '사진', W(SEE))
    # 그 자리에서 · 비우면 · 되돌리기 · 다른 칸에 쓰던 글
    page.click('.dx-pg.l .bk-lcap .nm'); page.keyboard.press('Control+A'); page.keyboard.type('컷'); page.keyboard.press('Enter'); page.wait_for_timeout(300); c3 = [W(SEE)['cap'][:1], W(SEE)['rh'], W(SEE)['rt']]
    page.click('.dx-pg.r .dx-rh .nm'); page.keyboard.press('Control+A'); page.keyboard.press('Delete'); page.keyboard.press('Enter'); page.wait_for_timeout(300); c3 += [W(SEE)['list'], W("Book.view.body.nm.it === undefined"), W(SEE)['rt']]
    check('④ 목록 제목 · 오른쪽 쪽 머리를 눌러도 바뀜 · 비우면 틀의 이름으로', c3 == ['컷', '컷', '이 컷에 보이는 것', '순간', True, '이 순간에 보이는 것'], c3)
    tact(page, '되돌리기'); check('④ 알림의 [되돌리기]', [W(SEE)['list'], W(SEE)['rt']] == ['컷', '이 컷에 보이는 것'], W(SEE))
    ed(page); page.click('.bk-nms .nm[data-nm="ent"]'); page.keyboard.press('Control+A'); page.keyboard.type('물건'); page.click('.dx-pg.l .bk-fd[data-f="mean"] [data-v]'); page.keyboard.type('쓰던 글'); page.wait_for_timeout(300)
    c4 = W("(() => { const a = document.activeElement; return [a.matches('.dx-df'), a.value.includes('쓰던 글'), document.querySelector('.bk-add span').textContent, document.querySelector('.bk-kick').dataset.ph, document.querySelector('.bk-edbar span').textContent]; })()")
    check('④ 이름을 고치고 곧바로 다른 칸에 써도 — 쓰던 자리와 글이 그대로 · 이름은 바뀜', c4 == [True, True, '물건', '물건', '틀 손보기 — 이 책의 모든 물건에 똑같이 적용돼요'], c4)
    W("document.activeElement.blur()"); page.wait_for_timeout(150)
    name(page, 'ent', '<b>"x"</b>'); c5 = [W("document.querySelector('.bk-add span').textContent"), W("Book.view.body.nm.ent"), W("[...document.querySelectorAll('.dx b b, .dx i b, .dx span b, .dx em b')].filter(x => !x.closest('.bk-nms') && /x/.test(x.textContent)).map(x => x.parentElement.outerHTML.slice(0, 160))")]; name(page, 'ent', '아주 긴 이름을 적어도 열네 자까지만')
    check('④ 태그가 되는 글자는 닮은 글자로 · 열네 자까지', c5 == ['‹b›”x”‹/b›', '‹b›”x”‹/b›', []] and len(W("Book.view.body.nm.ent")) <= 14, [c5, W("Book.view.body.nm.ent")])
    name(page, 'ent', '제품'); ed(page, False)
    # 같은 틀로 하나 더 · 틀 바꾸기
    W("() => { const b = Book.view.body; b.pp = '#ffe7b3'; b.pi = '#4a3524'; Book.zMode(false); }"); page.wait_for_timeout(200)
    page.click('.bk-tplb'); menu(page, W, '이 틀 그대로 빈 책 하나 더'); page.wait_for_timeout(700); page.keyboard.type('첫 제품'); page.wait_for_timeout(200); w2 = W("Book.view.wid"); W("(w) => Book.flush(w)", w2); page.wait_for_timeout(300)
    c6 = W("(w) => { const b = window.__body(w); return [b.nm, b.pp, b.pi, b.L.map(d => d.n), b.L.find(d => d.id === 'prof').rows]; }", w2)
    check('④ ② 이 틀 그대로 빈 책 하나 더 — 이름 · 구역 제목 · 표의 줄 이름 · 종이와 글자 색까지', w2 != w and c6[0] == {'n': '제품 소개', 'ent': '제품', 'it': '컷'} and c6[1:3] == ['#ffe7b3', '#4a3524'] and c6[3] == ['한 줄 설명', '제품 정보', '손님의 말', '쓰는 법'] and c6[4] == rows, c6)
    page.click('.bk-tplb'); menux(page, W, '잡지 틀'); page.wait_for_timeout(300); c7 = [W("document.querySelector('.bk-add span').textContent"), W("Book.view.body.nm === undefined"), W("document.querySelector('.bk-tplb span').textContent")]; tact(page, '되돌리기'); c7 += [W("document.querySelector('.bk-add span').textContent"), W(CAPS, 'l')[1]]
    W("(w) => Book.flush(w)", w2); page.wait_for_timeout(200)
    check('④ 틀을 바꾸면 그 틀의 이름으로 · 되돌리면 정해 둔 이름이 돌아옴', c7 == ['꼭지', True, '잡지 틀', '제품', '제품 정보'], c7)
    W("Book.close()"); page.wait_for_timeout(300)
    # 베껴 붙이기 · 백업
    c8 = W("""async ([a, b]) => { await Book.cloneBody(a, 'w_clone_914'); const c = await Book.load('w_clone_914'); const p = Book.pack(await Book.load(a)); return [c.nm, c.pp, c.pi, p.nm, p.pp, p.pi, p.bk]; }""", [w2, w])
    check('④ ② 베껴 붙인 책 · 백업 파일에도 이름과 색이 들어감', c8 == [c6[0], '#ffe7b3', '#4a3524', c6[0], '#ffe7b3', '#4a3524', 1] and 'Book.pack(' in open(os.path.join(ROOT, 'js', 'app.js'), encoding='utf-8').read(), c8)
    W("(w) => { S.items[w] = Object.assign({}, S.items[w], { nm: { n: '<img src=x onerror=window.__x=2>', ent: '\"><img src=x onerror=window.__x=3>', it: 5 } }); Canvas.render(); }", w); page.wait_for_timeout(400)
    c9 = W("(w) => { const e = document.querySelector(`[data-wb=\"${w}\"]`); return [window.__x || 0, e.querySelectorAll('.bk-b img[src=x]').length, e.querySelector('.bk-chip').textContent]; }", w)
    check('④ 남이 위젯 문서에 넣은 나쁜 이름도 글자로만', c9[:2] == [0, 0] and c9[2].startswith('‹img'), c9)

    # ---------- ⑤ 표의 줄 이름(평소 화면) ----------
    w = newbook(page, W, z, 'people', '줄 이름'); q = '.dx-pg.l .bk-fd[data-f="prof"] .bk-tr:nth-child(1) .k'
    page.click(q); page.keyboard.press('Control+A'); page.keyboard.type('나이대'); page.keyboard.press('Tab'); page.wait_for_timeout(250); r1 = [W(TST), W("Book.view.body.ents.map(e => e.f.prof[0].k).sort()"), W("Book.view.body.L.find(d => d.id === 'prof').rows[0]")]
    check('⑤ 평소 화면에서는 그 인물의 줄 이름만 · 알림에 [모든 인물에]', r1 == [['이 인물의 ‘나이’만 ‘나이대’로 바꿨어요', ['모든 인물에']], ['나이', '나이대'], '나이'], r1)
    tact(page, '모든 인물에'); r2 = [W("Book.view.body.ents.map(e => e.f.prof[0].k)"), W("Book.view.body.L.find(d => d.id === 'prof').rows[0]"), W("Book.view.body.ents.every(e => !!e.f.prof[0].v)")]
    check('⑤ [모든 인물에] — 다른 인물과 틀의 기본 줄까지 · 값은 그대로', r2 == [['나이대', '나이대'], '나이대', True], r2)
    page.click('.dx-pg.l .bk-fd[data-f="prof"] .bk-tr:nth-child(2) .k'); page.keyboard.press('Control+A'); page.keyboard.type('직업'); page.keyboard.press('Tab'); page.wait_for_timeout(200); W(CLR)
    page.click('.bk-add'); page.wait_for_timeout(400); r3 = W("[...document.querySelectorAll('.dx-pg.l .bk-fd[data-f=\"prof\"] .bk-tr')].map(x => [x.querySelector('.k').value, x.querySelector('.v').value])")
    check('⑤ 새 인물 — 보던 인물의 줄 이름을 물려받음(값은 빈 채)', r3 == [['나이대', ''], ['직업', ''], ['겉모습', ''], ['말버릇', ''], ['손버릇', '']], r3)
    W("() => { const b = Book.view.body; b.ents.forEach(e => { if (e.f.prof) e.f.prof.forEach(r => { if (r.k === '겉모습' && e !== b.ents[1]) r.v = ''; }); }); b.ents[1].f.prof.find(r => r.k === '겉모습').v = '흙 묻은 앞치마'; Book.view.eid = b.ents[0].id; Book.zMode(false); }"); page.wait_for_timeout(200)
    ed(page); page.hover('.dx-pg.l .bk-fd[data-f="prof"] .bk-tr:nth-child(3)'); page.click('.dx-pg.l .bk-fd[data-f="prof"] .bk-tr:nth-child(3) .x'); page.wait_for_timeout(250)
    r4 = [W("Book.view.body.L.find(d => d.id === 'prof').rows"), W("Book.view.body.ents.slice(0, 2).map(e => e.f.prof.some(r => r.k === '겉모습'))")]
    check('⑤ 틀 손보기에서 줄을 빼면 — 틀과 빈 줄에서만 빠짐(글이 적힌 줄은 남음)', '겉모습' not in r4[0] and r4[1] == [False, True], r4)
    page.click('.dx-pg.l .bk-fd[data-f="prof"] .bk-tradd'); page.keyboard.type('향'); page.keyboard.press('Tab'); page.wait_for_timeout(250); r5 = [W("Book.view.body.L.find(d => d.id === 'prof').rows.slice(-1)[0]"), W("Book.view.body.ents.every(e => !e.f.prof || e.f.prof.some(r => r.k === '향'))")]
    check('⑤ 틀 손보기에서 더한 줄은 모든 쪽에', r5 == ['향', True], r5)
    ed(page, False)

    # ---------- ⑥ 의뢰 카드 안의 이름표 ----------
    edit_on(page); W("Zine.clear()"); selz(page, 'l', 'f:gap'); add(page, 'quest'); s0 = W("document.activeElement.dataset.zf || document.activeElement.className"); qid = W("document.querySelector('.zb.sel').dataset.zid")
    QL = "(id) => { const e = [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id); return [...e.querySelectorAll('[data-zn]')].map(x => x.textContent); }"
    s1 = W(QL, qid); page.click('.dx-pg.l .zb-quest [data-zn="who"]'); page.keyboard.press('Control+A'); page.keyboard.type('맡긴 손님'); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    page.click('.dx-pg.l .zb-quest [data-zn="top"]'); page.keyboard.press('Control+A'); page.keyboard.type('주문서'); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    page.click('.dx-pg.l .zb-quest [data-zn="fail"]'); page.keyboard.press('Control+A'); page.keyboard.press('Delete'); page.keyboard.press('Enter'); page.wait_for_timeout(250); s2 = [W(QL, qid), W("(id) => Book.view.body.ents.flatMap(e => e.z || []).find(b => b.id === id).nm", qid)]
    check('⑥ 의뢰 카드 — 넣으면 커서는 이름 칸에 · 의뢰서 · 의뢰인 · 기한 · 난이도 · 보상 · 실패 시를 눌러 바꿈(비우면 원래 이름)', s0 == 'title' and s1 == ['의뢰서', '의뢰인', '기한', '난이도', '보상', '실패 시'] and s2 == [['주문서', '맡긴 손님', '기한', '난이도', '보상', '실패 시'], {'who': '맡긴 손님', 'top': '주문서'}], [s0, s1, s2])
    edit_off(page); W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); W("Book.close()"); page.wait_for_timeout(200)

    # ---------- ⑨ v9.14.1 — 알림 자리 · 쪽 꾸미기 창의 바탕 · 책 이름을 아직 짓지 않은 책 ----------
    GEO = """() => { const t = document.querySelector('#toast.on').getBoundingClientRect(), f = document.querySelector('.dx-turn'), r = f.getBoundingClientRect(), n = f.querySelector('.dx-next').getBoundingClientRect(), h = document.elementFromPoint(n.left + n.width / 2, n.top + n.height / 2);
      return [Math.round(r.top - t.bottom), t.top > 0, !!(h && h.closest('.dx-next'))]; }"""
    w = newbook(page, W, z, 'people', '알림 자리'); g = {}
    for vw, vh in [(1456, 900), (1920, 1080), (1280, 720), (1024, 1366), (820, 1180), (420, 820)]:
        page.set_viewport_size({'width': vw, 'height': vh}); page.wait_for_timeout(250); W("U.toast('‘프로필’을 ‘제품 정보’로 바꿨어요 — 이 책의 모든 인물에', 6000, [{ label: '이 쪽만', fn() {} }, { label: '되돌리기', fn() {} }])"); page.wait_for_timeout(220); g[f'{vw}x{vh}'] = W(GEO); W(CLR); page.wait_for_timeout(180)
    check('⑨ 책을 펴 둔 동안의 알림은 쪽 넘기는 줄을 가리지 않음(여섯 화면)', all(4 <= v[0] <= 40 and v[1] and v[2] for v in g.values()), g)
    page.set_viewport_size({'width': 1456, 'height': 900}); page.wait_for_timeout(250); W("U.toast('단추 하나인 알림', 6000, { label: '되돌리기', fn() {} })"); page.wait_for_timeout(200)
    gp = W("(() => { const t = document.querySelector('#toast.on'), s = t.querySelector('span').getBoundingClientRect(), b = t.querySelector('.tact').getBoundingClientRect(), at = r => document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [!at(s).closest('#toast'), !!at(b).closest('.tact')]; })()"); W(CLR); check('⑨ 알림의 글 자리는 눌림을 쪽으로 보내고 단추만 눌림', gp == [True, True], gp)
    # 제목 바탕 — 글자가 알약의 가운데(위아래 틈이 비슷)에 · 줄 높이는 그대로
    TT = "(() => { const c = document.querySelector('.dx-pg.l .bk-fd[data-f=\"prof\"] .cn'), k = c.closest('.dx-cap'), s = getComputedStyle(c); return [parseFloat(s.paddingTop), parseFloat(s.paddingBottom), Math.round(k.getBoundingClientRect().height * 10) / 10]; })()"
    ed(page); page.mouse.move(5, 5); page.wait_for_timeout(150); t1 = W(TT); cut = W("[...document.querySelectorAll('.bk-nms .nm')].filter(x => x.scrollWidth > x.clientWidth + 1).map(x => [x.textContent, x.scrollWidth, x.clientWidth])"); im1 = page.screenshot(clip=W("(() => { const r = document.querySelector('.dx-pg.l .bk-fd[data-f=\"prof\"] .cn').getBoundingClientRect(); return { x: r.left + 5, y: r.top, width: r.width - 10, height: r.height }; })()")); ed(page, False)
    from PIL import Image; import io; g1 = Image.open(io.BytesIO(im1)).convert('L'); rows = [y for y in range(g1.height) if min(g1.crop((0, y, g1.width, y + 1)).getdata()) < 120]
    check('⑨ 부르는 이름 칸 — 글자가 잘리지 않음', cut == [], cut)
    check('⑨ 틀 손보기의 제목 — 글자 위아래가 바탕에 붙지 않음', t1[0] == 4 and t1[1] == 2 and rows and rows[0] >= 2 and g1.height - 1 - rows[-1] >= 2, [t1, rows[:1], rows[-1:], g1.height])
    page.set_viewport_size({'width': 1456, 'height': 900}); page.wait_for_timeout(250); e0 = W("Book.view.eid"); title(page, 'l', 'prof', '제품 정보'); page.click('.dx-turn .dx-next' if W("!document.querySelector('.dx-next').disabled") else '.dx-turn .dx-prev', timeout=1500); page.wait_for_timeout(300)
    g1 = [W("Book.view.eid") != e0, '제품 정보' in W(CAPS, 'l'), W(TST)[1]]; check('⑨ 제목을 바꾸고 알림이 떠 있는 채로 바로 넘겨 — 다른 인물도 바뀐 것을 봄', g1 == [True, True, ['이 쪽만', '되돌리기']], g1); W(CLR)
    page.click('.bk-zed'); page.wait_for_timeout(350); bg0 = W("getComputedStyle(document.querySelector('.dx-book')).backgroundColor"); page.click('.bk-zpaper'); page.wait_for_timeout(400); W("U.toast('쪽을 꾸미는 중의 알림', 4000, { label: '되돌리기', fn() {} })"); page.wait_for_timeout(200)
    g2 = W("(() => { const d = document.querySelector('.zl-paperd'), b = getComputedStyle(d.parentElement), t = document.querySelector('#toast.on').getBoundingClientRect(), o = [...d.querySelectorAll('button')].pop().getBoundingClientRect(), h = document.elementFromPoint(o.left + o.width / 2, o.top + o.height / 2); return [b.backgroundColor, b.backdropFilter || 'none', t.bottom < d.getBoundingClientRect().top, !!(h && d.contains(h)), getComputedStyle(document.querySelector('.dx-book')).backgroundColor]; })()")
    check('⑨ 쪽 꾸미기 창 — 뒤가 어두워지지 않음(고르는 색이 그대로 보임) · 알림은 위로(완료를 가리지 않음)', g2 == ['rgba(0, 0, 0, 0)', 'none', True, True, bg0], g2); W(CLR); page.click('.zl-paperd .btn.primary, .zl-paperd .ibtn.primary, .zl-paperd [data-ok]') if W("!!document.querySelector('.zl-paperd .btn.primary, .zl-paperd .ibtn.primary, .zl-paperd [data-ok]')") else page.keyboard.press('Escape'); page.wait_for_timeout(300)
    if W("!!document.querySelector('.zl-paperd')"): page.keyboard.press('Escape'); page.wait_for_timeout(300)
    edit_off(page); W("Book.close()"); page.wait_for_timeout(250)
    W("Dict.open({ mode: 'dict' })"); page.wait_for_timeout(600); W("U.toast('사전을 펴 둔 동안의 알림', 5000)"); page.wait_for_timeout(220); gd = W("(() => { const f = document.querySelector('.dx-bd .dx-turn'), t = document.querySelector('#toast.on').getBoundingClientRect(); return f ? Math.round(f.getBoundingClientRect().top - t.bottom) : 'none'; })()"); W(CLR); W("Dict.close()"); page.wait_for_timeout(300)
    W("U.toast('판의 알림', 3000)"); page.wait_for_timeout(200); gb = W("(() => { const t = document.querySelector('#toast.on').getBoundingClientRect(); return Math.round(innerHeight - t.bottom); })()"); W(CLR); check('⑨ 사전도 같은 자리 · 책을 닫으면 알림은 원래 자리(아래 28px)', (gd == 'none' or 4 <= gd <= 40) and gb == 28, [gd, gb])
    # 책 이름 — 새로 만든 그대로면 틀 이름과 함께 · 따로 지은 이름은 그대로
    w1 = W("(z) => Book.create(z, 'people', { open: false })", z); page.wait_for_timeout(250); n0 = W("(w) => S.items[w].name", w1); W("(w) => Book.open(w)", w1); page.wait_for_timeout(500); page.click('.bk-add'); page.wait_for_timeout(300); page.keyboard.type('물레'); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    BN = "(w) => [S.items[w].name, document.querySelector('.bk-name').textContent, document.querySelector('.dx-pg.l .dx-rh span').textContent, document.querySelector('.bk-tplb span').textContent]"
    ed(page); name(page, 'n', '제품 소개'); h1 = [W(BN, w1), W(TST)]; tact(page, '되돌리기'); h2 = W(BN, w1); name(page, 'n', '제품 소개'); W(CLR); name(page, 'n', '상품 소개'); h3 = W(BN, w1); W(CLR); name(page, 'n', ''); h4 = W(BN, w1); W(CLR); name(page, 'n', '제품 소개'); W(CLR)
    check('⑨ 이름을 짓지 않은 책 — 틀 이름을 바꾸면 책 이름 · 윗줄도 함께(되돌리기 · 다시 바꾸기 · 비우기까지)', n0.startswith('인물 잡지') and h1 == [['제품 소개'] * 3 + ['제품 소개 틀'], ['틀 이름을 ‘제품 소개’로 바꿨어요 — 책 이름도 함께', ['되돌리기']]] and h2 == [n0] * 3 + ['인물 잡지 틀'] and h3 == ['상품 소개'] * 3 + ['상품 소개 틀'] and h4[0].startswith('인물 잡지') and h4[3] == '인물 잡지 틀', [n0, h1, h2, h3, h4])
    ed(page, False); W("(w) => Book.flush(w)", w1); page.wait_for_timeout(300); W("Book.close()"); page.wait_for_timeout(300); h5 = W("(w) => { const e = document.querySelector(`[data-wb=\"${w}\"]`); return [e.textContent.includes('제품 소개'), e.querySelector('.bk-chip').textContent]; }", w1)
    w2 = W("(z) => Book.create(z, 'people', { open: false })", z); page.wait_for_timeout(250); n2 = W("(w) => S.items[w].name", w2); W("(w) => Book.open(w)", w2); page.wait_for_timeout(500); page.click('.bk-add'); page.wait_for_timeout(250); page.keyboard.press('Escape'); page.wait_for_timeout(150)
    if W("!Book.view"): W("(w) => Book.open(w)", w2); page.wait_for_timeout(400)
    ed(page); name(page, 'n', '제품 소개'); h6 = W("(w) => S.items[w].name", w2); W(CLR); page.click('.bk-name'); page.keyboard.press('Control+A'); page.keyboard.type('나의 가게'); page.keyboard.press('Enter'); page.wait_for_timeout(250); name(page, 'n', '가게 소개'); h7 = [W("(w) => S.items[w].name", w2), W(TST)[0]]; W(CLR)
    check('⑨ 표지에도 · 같은 이름의 책이 있으면 번호 · 따로 지은 책 이름은 건드리지 않음', h5 == [True, '제품 소개'] and n2.startswith('인물 잡지') and h6 == '제품 소개 2' and h7 == ['나의 가게', '틀 이름을 ‘가게 소개’로 바꿨어요 — 표지와 윗줄에'], [h5, n2, h6, h7])
    ed(page, False); W("Book.close()"); page.wait_for_timeout(300)

    # ---------- ⑧ 좁은 화면 ----------
    w = newbook(page, W, z, 'mag', '좁은 화면'); page.set_viewport_size({'width': 420, 'height': 820}); page.wait_for_timeout(400)
    page.click('.bk-edit'); page.wait_for_timeout(300); n1 = W("(() => { const b = document.querySelector('.bk-nms'), r = b.getBoundingClientRect(); return [[...b.querySelectorAll('.nm')].every(x => { const q = x.getBoundingClientRect(); return q.width > 10 && q.right <= innerWidth + 1; }), r.left >= 0, document.documentElement.scrollWidth <= innerWidth + 1]; })()"); page.click('.bk-edend'); page.wait_for_timeout(250)
    page.click('.bk-zed'); page.wait_for_timeout(300); page.click('.bk-zpaper'); page.wait_for_timeout(450); n2 = W("(() => { const d = [...document.querySelectorAll('.backdrop .dlg')].pop(), r = d.getBoundingClientRect(); return [r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, [...d.querySelectorAll('.zl-papers button')].every(x => { const q = x.getBoundingClientRect(); return q.right <= r.right + 1; })]; })()"); done(page)
    check('⑧ 좁은 화면 — 부르는 이름 셋 · 쪽 꾸미기 세 줄이 화면 안에', n1 == [True, True, True] and n2 == [True, True], [n1, n2])
    page.set_viewport_size({'width': 1456, 'height': 900}); page.wait_for_timeout(300); W("Book.close()"); page.wait_for_timeout(300)
    check('저장소가 거절한 쓰기 없음(배열 안의 배열 — 진짜 저장소는 받지 않음)', not W("window.__fbNested || null"), W("window.__fbNested || null"))
    check('콘솔 오류 없음', not errs, errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
