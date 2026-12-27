# v10.1 시험 — 책의 글에 문서와 같은 꾸밈 막대(fmt.js)
#   작가 ‘편집, 서식 등은 우리 사이트에 있는 편집 기능 넣어 주시기 바랍니다(글자 색, 폰트 꾸미기 등등)’ · 틀의 글 칸도 [서식 쓰기]를 누르지 않고 바로(‘뭔지 모르겠다’고 하신 단추는 없앰)
#   ① 문서의 막대와 같음(단추 · 글꼴 · 색 · 단축키 — 문서 편집기에서 읽어 견줌)   ② 틀의 글 칸 넷(리드 · 본문 · 곁글 · 뽑은 문장)에 바로 — 하나씩 다   ③ 저장 · 새로고침 · 목록은 줄글 그대로   ④ 색상 선택기(비쳐 보임 · 취소 · 적용)
#   ⑤ 단축키(한글 자판이 켜져 있어도)   ⑥ 되돌리기 — 치기 · 한글 조합 · 지우기 · 꾸미기 · 붙이기가 섞여도   ⑦ 링크   ⑧ 붙여넣기 — 이 책의 글은 꾸밈째 · 남의 글은 글자만   ⑨ 글 조각 · 상세 종이 · 앞 판에서 꾸민 글
#   ⑩ 걸러 내기   ⑪ 도구 줄(칸도 글 조각과 같게 · 작게 · 크게가 제 크기에)   ⑫ 옮겨 담기 — 복제 · 프리셋 · 어디에 둘까 · 목록의 오른쪽   ⑬ 줄 바꿈   ⑭ 막대의 자리 · 닫힘 · 폰   ⑮ 열어 보기만 한 책은 그대로
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
exec(open(os.path.join(HERE, 'v917b.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
SEL = """([s, a, b]) => { const p = typeof s === 'string' ? document.querySelector(s) : s; p.scrollIntoView({ block: 'nearest' }); p.focus({ preventScroll: true }); const w = document.createTreeWalker(p, 5), r = document.createRange(); let n = 0, x, A = 0, B = 0;
  while ((x = w.nextNode())) { if (x.nodeType === 1) { if (x.tagName === 'BR') n++; continue; } const l = x.length; if (!A && a >= n && a < n + l) { r.setStart(x, a - n); A = 1; } if (!B && b > n && b <= n + l) { r.setEnd(x, b - n); B = 1; } n += l; } const g = getSelection(); g.removeAllRanges(); g.addRange(r); return String(g); }"""
def sel(page, s, a, b): r = page.evaluate(SEL, [s, a, b]); page.wait_for_timeout(70); return r
def bar(page, a, pick=None): page.click(f'.zl-fmt [data-a="{a}"]'); pick and page.click(f'.bpop {pick}'); page.wait_for_timeout(60)
CSX = "([s, k]) => { const e = document.querySelector(s), t = document.createTreeWalker(e, 4).nextNode(); return getComputedStyle(t.parentElement)[k]; }"   # 첫 글자의 지금 옷
HT = "(s) => document.querySelector(s).innerHTML"
BARN = "() => [...document.querySelectorAll('.zl-fmt button')].map(b => b.dataset.a)"
R2 = "(s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }"
RICH = """(() => { %s return [E('손끝', '몸짓', { mean: '닿기 직전의 한 박자.', more: '손이 주어가 되면 얼굴을 뺄 수 있다.\\n장갑 · 찻잔 · 우산.' }, [{ t: '장갑을 건네는 손', f: { body: '얼굴을 보여 주지 않는다.', use: '카일이 장갑을 벗는 장면' } }], { fr: { F: [{ id: 'mean', k: 'lead', n: '뜻' }, { id: 'more', k: 'text', n: '더 풀어서' }, { id: 'say', k: 'quote', n: '한마디', ph: '한 문장' }, { id: 'nb', k: 'side', n: '곁글' }], p: '', n: 1 }, z: [{ id: '@top', t: '@', p: 'top' }, { id: 'f:mean', t: 'f', f: 'mean' }, { id: 'f:more', t: 'f', f: 'more' }, { id: 'f:say', t: 'f', f: 'say' }, { id: 'f:nb', t: 'f', f: 'nb' }, { id: 'p1', t: 'p', html: '글 조각의 첫 줄.<br>둘째 줄.' }, { id: 'h9', t: 'h1', html: '큰 제목' }] })]; })()""" % G_
RICH = RICH.replace("장갑 · 찻잔 · 우산.' }", "장갑 · 찻잔 · 우산.', say: '먼저 가지.', nb: '대사는 한 줄만.' }")
E0 = "(() => { const e = Book.view.body.ents[0]; return JSON.parse(JSON.stringify({ f: e.f, fh: e.fh || null, z: e.z || null, its: e.its, h: e.h })); })()"
F = lambda k: f'.dx-pg.l .bk-fd[data-f="{k}"] [data-rich]'

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1456, 'height': 900}, device_scale_factor=1, permissions=['clipboard-read', 'clipboard-write']); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(7000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP); W(RGB); page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(600); z = W("Canvas.curZone().id"); cdp = ctx.new_cdp_session(page)
    check('판 표시 = 지금 판(v10.1 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [10, 1], W("VERSION"))

    # ---------- ① 문서의 막대와 같음 ----------
    d = W("""async () => { await Docs.ready(); Docs.create(Canvas.curZone().id); await new Promise(r => setTimeout(r, 1500)); const bt = [...document.querySelectorAll('.doc .edoc .bt')].find(e => e.isContentEditable); bt.focus(); document.execCommand('insertText', false, '문서의 글'); await new Promise(r => setTimeout(r, 200));
      const g = getSelection(), r = document.createRange(); r.selectNodeContents(bt); g.removeAllRanges(); g.addRange(r); await new Promise(r => setTimeout(r, 250)); const B = document.querySelector('.doc .bubble'), L = [...B.querySelectorAll('button')].map(b => b.dataset.a), H = Object.fromEntries([...B.querySelectorAll('button')].map(b => [b.dataset.a, b.innerHTML])), P = {};
      for (const a of ['bius', 'hd', 'color', 'hl']) { B.querySelector(`[data-a="${a}"]`).click(); await new Promise(r => setTimeout(r, 60)); P[a] = [...document.querySelectorAll('.bpop .pi:not(.palpi), .bpop .swb')].map(b => (b.title || '') + '|' + b.textContent.trim() + '|' + b.style.getPropertyValue('--c')); }
      const F = Editor.FONTS, C = Editor.COLORS; Docs.close(); return { L, H, P, F, C }; }"""); page.wait_for_timeout(600)
    w = mk(page, W, z, 'dict', '설렘 사전', RICH, ''); sel(page, F('more'), 0, 4)
    n = W("""async () => { const B = document.querySelector('.zl-fmt'), L = [...B.querySelectorAll('button')].map(b => b.dataset.a), H = Object.fromEntries([...B.querySelectorAll('button')].map(b => [b.dataset.a, b.innerHTML])), P = {};
      for (const a of ['bius', 'hd', 'color', 'hl']) { B.querySelector(`[data-a="${a}"]`).click(); await new Promise(r => setTimeout(r, 60)); P[a] = [...document.querySelectorAll('.bpop .pi, .bpop .swb')].map(b => (b.title || '') + '|' + b.textContent.trim() + '|' + b.style.getPropertyValue('--c')); B.querySelector(`[data-a="${a}"]`).click(); } return { L, H, P, F: Fmt.FONTS, C: Fmt.COLORS }; }""")
    check('① 글을 긁으면 뜨는 막대 — 문서 창과 같은 단추 · 같은 차례(블록 종류 · 개별 스타일 · 문서 링크만 없음)', n['L'] == [a for a in d['L'] if a not in ('type', 'pal', 'doc')] == ['bius', 'hd', 'font', 'sz+', 'sz-', 'color', 'hl', 'link', 'clear'], [n['L'], d['L']])
    strip_ = lambda h: h.replace(' ', '').replace('style="background:transparent;"', '').replace('style="border-bottom-color:transparent;"', '')
    check('① 단추의 그림도 문서와 똑같음', all(strip_(n['H'][k]) == strip_(d['H'][k]) for k in n['L']), [k for k in n['L'] if strip_(n['H'][k]) != strip_(d['H'][k])])
    check('① 글자 모양 다섯(단축키까지) · 제목 크기 넷 · 글자색 · 형광의 색 — 문서와 하나하나 같음', n['P']['bius'] == d['P']['bius'] and n['P']['hd'] == d['P']['hd'] and n['P']['hl'] == d['P']['hl'] and [x for x in d['P']['color'] if '뚫림' not in x] == n['P']['color'], [n['P']['color'], d['P']['color']])
    check('① 글꼴 다섯 — 문서와 같은 글꼴 · 같은 이름', n['F'][1:] == d['F'][1:] and n['C'] == d['C'], n['F'])

    # ---------- ② 틀의 글 칸에 바로 ----------
    ed0 = W("[...document.querySelectorAll('.dx-pg.l .bk-fd [data-v]')].map(x => [x.tagName, x.contentEditable])"); ok_ = []
    for k, t in (('mean', '닿기 직전'), ('more', '손이 주어'), ('say', '먼저 가지'), ('nb', '대사는')):
        s = F(k); got = sel(page, s, 0, len(t)); had = bool(W("!!document.querySelector('.zl-fmt')")); bar(page, 'color', '[data-v="n-red"]'); ok_.append([got == t, had, W(CSX, [s, 'color']) == 'rgb(212, 76, 71)'])
    page.wait_for_timeout(850)
    check('② 리드 · 본문 · 뽑은 문장 · 곁글 — 단추를 누르지 않고 글을 긁기만 하면 막대가 뜨고, 고른 색이 바로 입혀짐', W("document.querySelectorAll('.dx-pg.l textarea').length") == 0 and [x[1] for x in ed0] == ['true'] * 4 and [W(CSX, [F(k), 'color']) for k in ('mean', 'more', 'say', 'nb')] == ['rgb(212, 76, 71)'] * 4 and all(all(x) for x in ok_), [ed0, ok_])
    e = W(E0); check('② 글(f)은 줄글 그대로 · 꾸민 것은 따로(fh)', e['f'] == {'mean': '닿기 직전의 한 박자.', 'more': '손이 주어가 되면 얼굴을 뺄 수 있다.\n장갑 · 찻잔 · 우산.', 'say': '먼저 가지.', 'nb': '대사는 한 줄만.'} and sorted(e['fh']) == ['mean', 'more', 'nb', 'say'] and e['fh']['more'] == '<span style="color:var(--n-red);">손이 주어</span>가 되면 얼굴을 뺄 수 있다.<br>장갑 · 찻잔 · 우산.', e['fh'])
    s = F('more'); sel(page, s, 0, 5); bar(page, 'color', '[data-v=""]'); base = float(W(CSX, [s, 'fontSize'])[:-2]); r_ = {}
    for k, css, want in (('b', 'fontWeight', '700'), ('i', 'fontStyle', 'italic'), ('u', 'textDecorationLine', 'underline'), ('s', 'textDecorationLine', 'line-through'), ('code', 'fontFamily', 'ui-monospace')):
        bar(page, 'bius', f'[data-mk="{k}"]'); on = W("document.querySelector('.zl-fmt [data-a=\"bius\"]').classList.contains('on')"); v = W(CSX, [s, css]); bar(page, 'bius', f'[data-mk="{k}"]'); r_[k] = [want in v, on, W("document.querySelector('.zl-fmt [data-a=\"bius\"]').classList.contains('on')"), W(HT, s) == '손이 주어가 되면 얼굴을 뺄 수 있다.<br>장갑 · 찻잔 · 우산.', W("String(getSelection())")]
    check('② 굵게 · 기울임 · 밑줄 · 취소선 · 코드 — 켜고 끔 · 막대의 표시도 따라감 · 고른 글은 그대로 골라져 있음', all(v == [True, True, False, True, '손이 주어'] for v in r_.values()), r_)
    r_ = []
    for k in ('gm', 'sans', 'serif', 'danjung', 'hand'): bar(page, 'font', f'[data-f="{k}"]'); r_.append([W("(k) => getComputedStyle(document.documentElement).getPropertyValue('--font-' + k).trim().split(',')[0].replace(/['\"]/g, '')", k) in W(CSX, [s, 'fontFamily']).split(',')[0], W("document.querySelector('.zl-fmt [data-a=\"font\"]').classList.contains('on')")])
    bar(page, 'font', '[data-f=""]'); check('② 글꼴 다섯 · 기본으로', all(x == [True, True] for x in r_) and 'font-family' not in W(HT, s), r_)
    r_ = []
    for k in ('1', '2', '3'): bar(page, 'hd', f'[data-hd="{k}"]'); r_.append(round(float(W(CSX, [s, 'fontSize'])[:-2]) - base, 1))
    bar(page, 'hd', '[data-hd=""]'); check('② H 제목 크기 1 · 2 · 3 · 본문으로', r_ == [9, 4, 1] and '<span' not in W(HT, s), r_)
    r_ = []
    for a, n_ in (('sz+', 3), ('sz-', 5), ('sz-', 4), ('sz+', 14)): [bar(page, a) for _ in range(n_)]; r_.append(round(float(W(CSX, [s, 'fontSize'])[:-2]) - base, 1))
    check('② 가+ · 가− — 한 번에 2px · 끝이 있음(−4 ~ +16)', r_ == [6, -4, -4, 16], r_)
    sel(page, s, 0, 2); [bar(page, 'sz-') for _ in range(3)]; sel(page, s, 0, 5); bar(page, 'sz-'); check('② 크기가 섞인 글을 고르고 가− — 저마다 한 칸씩', W("[...document.querySelectorAll('%s span')].map(x => x.style.fontSize)" % s) == ['calc(1em + 8px)', 'calc(1em + 14px)'], W(HT, s))
    bar(page, 'hl', '[data-v="n-yellow"]'); bar(page, 'color', '[data-v="n-blue"]'); page.keyboard.press('Control+b'); page.wait_for_timeout(60); h1 = W(HT, s); st = W("[document.querySelector('.zl-fmt .cA').style.borderBottomColor, document.querySelector('.zl-fmt .cH').style.background, document.querySelectorAll('.zl-fmt .on').length]"); bar(page, 'clear')
    check('② 여럿을 겹쳐도 한 겹으로 · 막대가 지금 색을 보여 줌 · × 한 번에 다 지워짐', h1.count('<span') == 2 and h1.count('<b>') == 2 and 'var(--n-blue)' in st[0] and 'n-yellow' in st[1] and st[2] == 1 and W(HT, s) == '손이 주어가 되면 얼굴을 뺄 수 있다.<br>장갑 · 찻잔 · 우산.', [h1, st])

    # ---------- ③ 저장 · 새로고침 ----------
    sel(page, s, 3, 5); bar(page, 'hl', '[data-v="n-green"]'); bar(page, 'font', '[data-f="hand"]'); page.wait_for_timeout(900); W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); bd = W(BODY, w)['ents'][0]
    check('③ 저장소에 — 글은 f에 줄글로 · 꾸밈은 fh에(배열 안의 배열 없음)', bd['f']['more'].startswith('손이 주어가') and 'color-mix(in srgb, var(--n-green) 28%, transparent)' in bd['fh']['more'] and 'var(--font-hand)' in bd['fh']['more'], bd.get('fh'))
    h0 = W(HT, s); page.reload(); page.wait_for_timeout(1900); W(HELP); W(RGB); W("(w) => Book.open(w)", w); page.wait_for_timeout(800); check('③ 새로고침해도 꾸민 그대로', W(HT, s) == h0 and 'fh' in W(BODY, w)['ents'][0], W(HT, s))
    page.click('.dx-tabs [data-vw="list"]'); page.wait_for_timeout(400); page.click('.dx-pg.l .bv-row'); page.wait_for_timeout(250); l1 = W("[document.querySelector('.dx-pg.l .bv-row').textContent.includes('닿기 직전의 한 박자.'), document.querySelector('.dx-pg.l .bv-row').innerHTML.includes('n-red'), [...document.querySelectorAll('.dx-pg.r .bv-cf p')].map(p => p.innerHTML)]")
    check('③ 목록의 줄은 줄글 · 오른쪽에 펼친 것은 꾸민 그대로', l1[0] and not l1[1] and l1[2][0] == '<span style="color:var(--n-red);">닿기 직전</span>의 한 박자.' and 'var(--font-hand)' in l1[2][1], l1)
    W("(w) => Book.open(w, { ent: Book.view.body.ents[0].id })", w); page.wait_for_timeout(500)
    shut(page, W); W("async (w) => { (await Book.load(w)).ents[0].f.mean = '다른 곳에서 고친 글'; Book.open(w); }", w); page.wait_for_timeout(700); check('③ 글만 다른 길로 바뀌면 어긋난 꾸밈은 쓰지 않음', W(HT, F('mean')) == '다른 곳에서 고친 글', W(HT, F('mean')))

    # ---------- ④ 색상 선택기 ----------
    sel(page, s, 0, 2); bar(page, 'color', '[data-more]'); page.wait_for_timeout(150); page.fill('.pick .pk-hex', '12AB34'); page.wait_for_timeout(80); ov = W("(s) => { const p = document.querySelector('.pick').getBoundingClientRect(), t = document.querySelector(s + ' span').getBoundingClientRect(); return p.top >= t.bottom || p.bottom <= t.top || p.left >= t.right || p.right <= t.left; }", s); c1 = [W(CSX, [s, 'color']), 'n' if '12ab34' in json.dumps(W(E0)['fh']).lower() else 'y']; page.click('.pick .pk-cancel'); page.wait_for_timeout(100); c2 = [W(CSX, [s, 'color']), W("String(getSelection())"), W("!!document.querySelector('.zl-fmt')")]
    check('④ 다른 색… — 고르는 동안 글에 바로 비침(아직 저장은 안 됨) · 취소하면 처음 그대로 · 고른 글도 그대로', c1 == ['rgb(18, 171, 52)', 'y'] and c2[0] != 'rgb(18, 171, 52)' and c2[1:] == ['손이', True], [c1, c2])
    check('④ 색상 선택기는 비치는 글을 가리지 않음', ov is True, ov)
    bar(page, 'color', '[data-more]'); page.wait_for_timeout(150); page.fill('.pick .pk-hex', '12AB34'); page.click('.pick .pk-ok'); page.wait_for_timeout(100); bar(page, 'hl', '[data-more]'); page.wait_for_timeout(150); page.fill('.pick .pk-hex', 'FF8800'); page.click('.pick .pk-ok'); page.wait_for_timeout(900); fh = W(E0)['fh']['more']
    page.click('.zl-fmt [data-a="color"]'); own = W("[...document.querySelectorAll('.bpop .swb.on')].map(x => x.title)"); page.keyboard.press('Escape'); page.wait_for_timeout(80)
    check('④ 적용 — 직접 고른 색(형광은 비치게) · 다시 열면 ‘지금 색’으로 보임', 'rgb(18, 171, 52)' in fh and 'rgba(255, 136, 0, 0.35)' in fh and own == ['지금 색'], [fh, own])
    page.keyboard.press('Control+z'); page.keyboard.press('Control+z'); page.wait_for_timeout(60); check('④ 직접 고른 색도 Ctrl+Z 한 번에 하나', '12AB34'.lower() not in W(HT, s) and '18, 171' not in W(HT, s) and '255, 136' not in W(HT, s), W(HT, s))

    # ---------- ⑤ 단축키 ----------
    sel(page, s, 0, 5); bar(page, 'clear'); r_ = []
    for k, tag in (('Control+b', '<b>'), ('Control+i', '<i>'), ('Control+u', '<u>'), ('Control+Shift+X', '<s>'), ('Control+e', '<code')): page.keyboard.press(k); a_ = tag in W(HT, s); page.keyboard.press(k); r_.append([a_, tag in W(HT, s)])
    check('⑤ Ctrl+B · I · U · Ctrl+Shift+X · Ctrl+E — 문서와 같은 단축키로 켜고 끔', r_ == [[True, False]] * 5, r_)
    W("""() => { const e = document.activeElement; for (const [k, c, s] of [['ㅠ', 'KeyB', false], ['ㅌ', 'KeyX', true]]) e.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: c, ctrlKey: true, shiftKey: s, bubbles: true, cancelable: true })); }"""); k1 = W(HT, s); bar(page, 'clear'); bar(page, 'color', '[data-v="n-pink"]'); sel(page, s, 9, 11); page.keyboard.press('Control+Shift+H'); page.wait_for_timeout(60)
    check('⑤ 한글 자판이 켜져 있어도 듣고 · Ctrl+Shift+H는 최근에 쓴 색 다시', '<b><s>손이 주어</s></b>' in k1 and W(HT, s).count('var(--n-pink)') == 2, [k1, W(HT, s)])
    sel(page, s, 0, 12); bar(page, 'clear'); page.keyboard.press('ArrowRight'); page.keyboard.press('Control+b'); page.keyboard.type('굵은 말'); page.wait_for_timeout(80); check('⑤ 고른 글이 없을 때 Ctrl+B — 이어서 쓰는 글이 굵게', '<b>굵은 말</b>' in W("(s) => Fmt.clean(document.querySelector(s).innerHTML)", s), W(HT, s))

    # ---------- ⑥ 되돌리기 ----------
    w2 = mk(page, W, z, 'dict', '되돌리기', RICH, ''); T0 = W(HT, s); page.click(s); page.keyboard.press('Control+End'); hs = [T0]
    def ime(t):
        for c in t:
            if c == ' ': page.keyboard.type(' '); continue
            cdp.send('Input.imeSetComposition', {'text': c, 'selectionStart': 1, 'selectionEnd': 1}); cdp.send('Input.insertText', {'text': c})
    ime('한글로 씀'); page.wait_for_timeout(1000); hs.append(W(HT, s)); page.keyboard.press('Enter'); page.keyboard.type('new line'); page.wait_for_timeout(1000); hs.append(W(HT, s)); sel(page, s, 0, 2); bar(page, 'color', '[data-v="n-red"]'); hs.append(W(HT, s)); page.keyboard.press('Control+b'); hs.append(W(HT, s)); page.keyboard.press('Delete'); page.wait_for_timeout(80); hs.append(W(HT, s)); W("navigator.clipboard.writeText('붙인 글')"); page.keyboard.press('Control+v'); page.wait_for_timeout(80); hs.append(W(HT, s)); back = []
    for _ in range(9):
        page.keyboard.press('Control+z'); v = W(HT, s)
        if not back or back[-1] != v: back.append(v)
    nm = lambda h: W("(h) => Fmt.plain(Fmt.clean(h, true)) + '|' + Fmt.styled(Fmt.clean(h, true))", h); fw = []
    for _ in range(12):
        page.keyboard.press('Control+Shift+z'); v = W(HT, s)
        if not fw or fw[-1] != v: fw.append(v)
    check('⑥ 한글 조합 · Enter · 색 · 굵게 · 지우기 · 붙이기 — Ctrl+Z로 하나씩 거꾸로 처음까지', nm(back[-1]) == nm(T0) and all(nm(x) in [nm(y) for y in back] for x in hs[:-1]) and len(back) >= 6, [back[-1], len(back)])
    check('⑥ Ctrl+Shift+Z로 다시 끝까지 · 저장된 것도 화면과 같음', nm(fw[-1]) == nm(hs[-1]), [fw[-1], hs[-1]]); page.wait_for_timeout(900); check('⑥ 저장된 글 = 보이는 글', W(E0)['f']['more'] == W("(s) => Fmt.take(document.querySelector(s)).text", s), W(E0)['f'])
    page.keyboard.press('Control+End'); page.keyboard.type('가나다라마바사아자차카타파하' * 6, delay=2); page.keyboard.press('Control+z'); left = W("(s) => document.querySelector(s).textContent.length", s); check('⑥ 쉬지 않고 길게 쓴 글도 한 번에 다 사라지지 않음(마흔 자쯤씩)', left > 60, left)

    page.wait_for_timeout(50); page.keyboard.type('abc'); v0 = W(HT, s); page.keyboard.press('Shift+ArrowLeft'); page.keyboard.press('Shift+ArrowLeft'); page.keyboard.type('XYZ'); v1 = W(HT, s); page.keyboard.press('Control+z'); check('⑥ 고른 글 위에 바로 쓴 것도 한 걸음(쉬지 않고 썼어도)', v1 != v0 and nm(W(HT, s)) == nm(v0), [v0[-40:], v1[-40:], W(HT, s)[-40:]])

    # ---------- ⑦ 링크 ----------
    w3 = mk(page, W, z, 'dict', '링크', RICH, ''); sel(page, s, 0, 2); page.keyboard.press('Control+k'); page.wait_for_timeout(300); q = W("(document.querySelector('.dlg h3, .dlg .dlg-h') || document.querySelector('.dlg')).textContent"); page.keyboard.press('Control+a'); page.keyboard.type('ko.wikipedia.org/wiki/장갑'); page.keyboard.press('Enter'); page.wait_for_timeout(350); h1 = W(HT, s); on = W("document.querySelector('.zl-fmt [data-a=\"link\"]').classList.contains('on')")
    check('⑦ Ctrl+K · 링크 단추 — 주소를 물음(https://는 저절로 붙음) · 글에 이어지고 단추가 켜짐', '링크' in q and h1.startswith('<a class="r lk" href="https://ko.wikipedia.org/wiki/장갑" target="_blank" rel="noopener noreferrer">손이</a>') and on, [q, h1])
    page.wait_for_timeout(900); W("(w) => Book.open(w)", w3); page.wait_for_timeout(500); page.click(s + ' a.lk'); page.wait_for_timeout(250); m1 = W("[...document.querySelectorAll('body > .menu button, body > .menu .mh, body > .menu .hd')].map(x => x.textContent.trim())"); page.click('body > .menu button:has-text("주소 고치기")'); page.wait_for_timeout(300); v1 = W("document.querySelector('.dlg input').value"); page.keyboard.press('Control+a'); page.keyboard.type('javascript:alert(1)'); page.keyboard.press('Enter'); page.wait_for_timeout(300); h2 = W(HT, s)
    check('⑦ 링크를 누르면 — 새 탭에서 열기 · 주소 고치기 · 링크 지우기 · 지금 주소가 적혀 있음', any('새 탭' in x for x in m1) and any('지우기' in x for x in m1) and v1 == 'https://ko.wikipedia.org/wiki/장갑', [m1, v1])
    check('⑦ 위험한 주소(javascript:)는 이어지지 않고 한 줄 알림 · 전의 주소는 그대로', 'javascript' not in h2 and 'wiki/장갑' in h2 and '알아보지 못했어요' in W("(document.querySelector('.toast, #toast') || {}).textContent || ''"), h2)
    page.click(s + ' a.lk'); page.wait_for_timeout(250); page.click('body > .menu button:has-text("링크 지우기")'); page.wait_for_timeout(200); check('⑦ 링크 지우기', '<a' not in W(HT, s), W(HT, s))
    W("(s) => { document.querySelector(s).innerHTML = '<a class=\"r lk\" href=\"https://a.b/c\">손이</a> 주어'; document.querySelector(s).dispatchEvent(new Event('input', { bubbles: true })); }", s); page.click('.bk-zed'); page.wait_for_timeout(300); page.click(s + ' a.lk'); page.wait_for_timeout(250); check('⑦ [편집] 중에는 메뉴 대신 그 칸이 골라짐', W("[!!document.querySelector('body > .menu'), (document.querySelector('.zb.sel') || {}).dataset.zid]") == [False, 'f:more']); page.click('.bk-zend'); page.wait_for_timeout(250)

    # ---------- ⑧ 붙여넣기 ----------
    w4 = mk(page, W, z, 'dict', '붙이기', RICH, ''); sel(page, s, 0, 5); bar(page, 'color', '[data-v="n-green"]'); page.keyboard.press('Control+b'); page.keyboard.press('Control+c'); page.click('.dx-pg.r .k-text [data-rich]'); page.keyboard.press('Control+End'); page.keyboard.press('Control+v'); page.wait_for_timeout(120); R_ = '.dx-pg.r .k-text [data-rich]'; p1 = W(HT, R_)
    check('⑧ 책의 다른 칸에 붙이면 꾸밈째', p1 == '얼굴을 보여 주지 않는다.<span style="color:var(--n-green);"><b>손이 주어</b></span>', p1)
    page.click('.dx-pg.l .zb-p [data-zrich]'); page.keyboard.press('Control+Home'); page.keyboard.press('Control+v'); page.wait_for_timeout(120); p2 = W(E0)['z'][-2]['html']; check('⑧ 글 조각에도 · 고르고 잘라 옮기기(Ctrl+X)도', p2.startswith('<span style="color:var(--n-green);"><b>손이 주어</b></span>글 조각의'), p2)
    sel(page, s, 0, 5); page.keyboard.press('Control+x'); page.keyboard.press('Control+End'); page.keyboard.press('Control+v'); page.wait_for_timeout(120); p3 = W("(s) => Fmt.clean(document.querySelector(s).innerHTML, true)", s); check('⑧ … 잘라 낸 자리에서 사라지고 끝에 꾸밈째 붙음', p3.startswith('가 되면') and p3.endswith('우산.<span style="color:var(--n-green);"><b>손이 주어</b></span>'), p3)
    PS = """([s, t, h]) => { const e = document.querySelector(s), dt = new DataTransfer(); e.focus(); const r = document.createRange(), g = getSelection(); r.selectNodeContents(e); r.collapse(true); g.removeAllRanges(); g.addRange(r); dt.setData('text/plain', t); dt.setData('text/html', h); e.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"""
    W(PS, [s, '남의 글\r\n둘째 줄', '<h1 style="font-size:60px" onclick="x()">남의 글<script>1</script></h1>']); page.wait_for_timeout(100); p4 = W(HT, s); check('⑧ 다른 곳에서 가져온 글은 글자만(남의 서식 · script 없음) · 줄은 그대로', p4.startswith('남의 글<br>둘째 줄가 되면') and '<h1' not in p4 and 'script' not in p4, p4)

    # ---------- ⑨ 글 조각 · 상세 종이 · 앞 판에서 꾸민 글 ----------
    OLD = '<b>굵은 <i>말</i></b> · <mark>형광펜</mark> · <span style="background-color: rgba(244, 211, 94, 0.62);">풍선의 형광</span> · <span style="color: rgb(58, 91, 160); font-weight: 700;">포인트</span><br>둘째 줄'
    w5 = mk(page, W, z, 'idea', '구상', "(() => { %s return [P('우산', { lg: '%s', ha: 0 }), E('키우던 것', '소재', {}, [], { fr: { F: [], p: '', n: 1 }, z: [{ id: '@top', t: '@', p: 'top' }, { id: 'o1', t: 'p', html: '%s' }] })]; })()" % (G_, OLD, OLD), ''); O = '.dx-pg.l .zb-p [data-zrich]'; W("Book.open(Book.view.wid, { ent: Book.view.body.ents[1].id })"); page.wait_for_timeout(500)
    o1 = W("(s) => { const e = document.querySelector(s), c = x => getComputedStyle(x), f = t => { const w = document.createTreeWalker(e, 4); let n; while ((n = w.nextNode())) if (n.nodeValue.includes(t)) return n.parentElement; }; return [e.textContent, c(f('굵은')).fontWeight, c(f('말')).fontStyle, c(f('말')).fontWeight, !!f('형광펜').closest('mark'), c(f('풍선')).backgroundColor || c(f('풍선').parentElement).backgroundColor, c(f('포인트')).color, c(f('포인트')).fontWeight]; }", O)
    check('⑨ 앞 판의 풍선으로 꾸민 글 — 그대로 보임(굵게 · 겹친 기울임 · 형광펜 · 풍선의 형광 · 포인트 색)', o1[0] == '굵은 말 · 형광펜 · 풍선의 형광 · 포인트둘째 줄' and o1[1:5] == ['700', 'italic', '700', True] and '244, 211, 94' in o1[5] and o1[6:] == ['rgb(58, 91, 160)', '700'], o1)
    sel(page, O, 7, 10); st = W("document.querySelector('.zl-fmt .cH').style.background"); bar(page, 'hl', '[data-v="n-blue"]'); bar(page, 'bius', '[data-mk="u"]'); page.wait_for_timeout(100); z1 = W("Book.view.body.ents[1].z.find(x => x.id === 'o1').html"); check('⑨ 글 조각도 같은 막대 — 옛 형광펜 위에 새 색 · 저장은 그 조각에', '<mark>' not in z1 and 'var(--n-blue)' in z1 and '<u>' in z1 and st != 'transparent' and st != '', [z1, st])
    W("Book.open(Book.view.wid, { view: 'plan' })"); page.wait_for_timeout(500); page.click('.bv-ln:nth-child(1) .bv-p.lg'); page.wait_for_timeout(350); W("document.querySelector('.bv-lgp').scrollTop = 0"); sel(page, '.bv-lgp', 0, 2); bar(page, 'font', '[data-f="hand"]'); bar(page, 'sz+'); page.wait_for_timeout(150); lg = W("Book.view.body.ents[0].lg"); check('⑨ 상세 종이도 같은 막대 — 저절로 저장', lg.startswith('<span style="font-family:var(--font-hand);font-size:calc(1em + 2px);"><b>굵은</b></span>') and W("document.querySelector('.bv-lgn').textContent").endswith('자'), lg)
    sel(page, '.bv-lgp', 0, 1); page.click('[data-place]'); page.wait_for_timeout(450); g1 = W("document.querySelector('.gh .tx, .gh .gh-t').innerHTML"); page.keyboard.press('Escape'); page.wait_for_timeout(300); check('⑨ 꾸민 말의 한가운데만 골라 [어디에 둘까] — 꾸밈이 따라감', g1.startswith('<span style="font-family:var(--font-hand);') and '<b>굵</b>' in g1, g1)

    # ---------- ⑩ 걸러 내기 ----------
    bad = ['<img src=x onerror=alert(1)>가', '<script>alert(1)</script>나', '<a href="javascript:alert(1)">다</a>', '<span style="background:url(https://x/y.png)">라</span>', '<span style="position:fixed;top:0">마</span>', '<a href="https://ok.example/a" onclick="x()">바</a>', '<span class="evil hd1 x">사</span>', '<span style="font-family:Evil">아</span>', '<span style="font-size:999px">자</span>', '<span style="color:var(--evil)">차</span>', '<style>*{display:none}</style>카', '<svg onload=alert(1)>타</svg>파', '<iframe src=x></iframe>하']
    c_ = [W("(h) => Fmt.clean(h)", x) for x in bad]; j = ' '.join(c_)
    check('⑩ 저장소에서 온 글을 그릴 때 — script · onerror · javascript: · url() · 자리 고정 · 남의 글꼴과 크기 · 모르는 색은 모두 빠지고 글만 남음', c_[0] == '가' and c_[1] == '나' and c_[2] == '다' and c_[3] == '라' and c_[4] == '마' and c_[5] == '<a class="r lk" href="https://ok.example/a" target="_blank" rel="noopener noreferrer">바</a>' and c_[6] == '<span class="r hd1">사</span>' and c_[7:10] == ['아', '자', '차'] and c_[10] == '카' and '파' in c_[11] and 'onload' not in j and c_[12] == '하', c_)
    r_ = W("""() => { const S = ['<b>가</b>나', '<b>가<br>나</b>', '가<div>나</div><div><br></div><div>다</div>', '<span style="color:var(--n-red);font-size:calc(1em - 2px);">가</span>', '<span class="r hd2" style="font-size:calc(1em + 8px);">가</span>', '<span style="background-color:color-mix(in srgb, var(--acc-b) 28%, transparent);">가</span>', '<span style="color:#abc">가</span>', '&lt;b&gt; & "따옴표" \\'', '<br><br>가'];
      return S.map(x => { const a = Fmt.clean(x), b = Fmt.clean(a); return [a, a === b]; }); }""")
    check('⑩ 두 번 걸러도 같음 · 줄 바꿈은 언제나 꾸밈 밖에', all(x[1] for x in r_) and r_[1][0] == '<b>가</b><br><b>나</b>' and r_[2][0] == '가<br>나<br><br>다' and r_[4][0] == '<span class="r hd2" style="font-size:calc(1em + 8px);">가</span>' and r_[7][0] == '&lt;b&gt; &amp; &quot;따옴표&quot; &#39;' and r_[8][0] == '가', r_)

    # ---------- ⑪ 도구 줄 ----------
    W("(w) => Book.open(w)", w4); page.wait_for_timeout(600); page.click('.bk-zed'); page.wait_for_timeout(300); ZO = "[...document.querySelectorAll('.zb.sel .zb-tools [data-zo]')].map(b => b.dataset.zo + (b.classList.contains('on') ? '*' : '')).join()"; r_ = {}
    for k in ('mean', 'more', 'say', 'nb'): W("(k) => { const e = document.querySelector(`.zb[data-zid=\"f:${k}\"]`); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + 2, clientY: r.top + 2 })); }", k); page.wait_for_timeout(120); r_[k] = W(ZO)
    check('⑪ 틀의 글 칸도 글 조각과 같은 도구 · [서식 쓰기]는 없음', r_ == {'mean': 'sz,al,half,drop', 'more': 'sz,al,cols,cap,sc,half,drop', 'say': 'sz,al,half,drop', 'nb': 'sz,al,sc,half,drop'} and W("!document.body.textContent.includes('서식 쓰기')"), r_)
    def zsel(k): W("(k) => { const e = document.querySelector(`.zb[data-zid=\"${k}\"]`); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + 2, clientY: r.top + 2 })); }", k); page.wait_for_timeout(120)
    def zo(a): page.click(f'.zb.sel .zb-tools [data-zo="{a}"]'); page.wait_for_timeout(130)
    SZ_ = "(s) => { const c = getComputedStyle(document.querySelector(s)); return [parseFloat(c.fontSize), c.textAlign, c.columnCount]; }"; t0 = {k: W(SZ_, F(k))[0] for k in ('mean', 'more', 'say', 'nb')}; r_ = {}
    for k in t0: zsel('f:' + k); zo('sz'); a_ = W(SZ_, F(k))[0]; zo('sz'); b_ = W(SZ_, F(k))[0]; zo('sz'); zo('al'); r_[k] = [round(a_ / t0[k], 2), round(b_ / t0[k], 2), W(SZ_, F(k))[:2] == [t0[k], 'center']]
    check('⑪ 글자 크게 · 작게 · 보통, 가운데 — 네 칸 모두', all(v == [1.18, .88, True] for v in r_.values()), r_)
    zsel('f:more'); zo('cols'); zo('cap'); c1 = [W(SZ_, s)[2], W("(s) => getComputedStyle(document.querySelector(s), '::first-letter').float", s), W(ZO)]; zo('cols'); zo('cols'); zo('cols'); page.wait_for_timeout(100); zz = next(x for x in W(E0)['z'] if x['id'] == 'f:more'); check('⑪ 두 단 · 첫 글자 크게 · 두 단일 때는 투명 스크롤을 쓰지 않음', c1 == ['2', 'left', 'sz,al*,cols*,cap*,half,drop'] or c1 == ['2', 'left', 'sz,al,cols*,cap*,half,drop'] and zz['al'] == 'c', [c1, zz])
    r_ = {}
    for i_, t in (('h9', 'h1'), ('p1', 'p')): zsel(i_); q = f'.zb[data-zid="{i_}"] .tx'; m_ = W(SZ_, q)[0]; zo('sz'); a_ = W(SZ_, q)[0]; zo('sz'); b_ = W(SZ_, q)[0]; zo('sz'); r_[t] = [m_, a_ > m_, b_ < m_, round(a_ / m_, 2)]
    check('⑪ 글 조각의 크게 · 작게가 제 크기에 곱해짐(전에는 큰 제목을 ‘크게’로 하면 오히려 작아졌음)', r_['h1'][:3] == [46, True, True] and r_['h1'][3] == 1.18 and r_['p'] == [15, True, True, 1.1], r_)
    page.click('.bk-zundo'); page.wait_for_timeout(200); page.click('.bk-zend'); page.wait_for_timeout(200)

    # ---------- ⑫ 옮겨 담기 ----------
    w6 = mk(page, W, z, 'dict', '옮겨 담기', RICH, ''); sel(page, s, 0, 5); bar(page, 'color', '[data-v="n-red"]'); sel(page, F('say'), 0, 2); bar(page, 'hl', '[data-v="n-pink"]'); page.wait_for_timeout(850)
    page.click('.bk-emore'); page.wait_for_timeout(200); page.click('body > .menu button:has-text("이 쪽 복제")'); page.wait_for_timeout(300)
    if W("!!document.querySelector('body > .menu')"): page.click('body > .menu button:has-text("글까지")'); page.wait_for_timeout(300)
    page.wait_for_timeout(400); E_ = W("Book.view.body.ents.map(e => ({ h: e.h, f: e.f, fh: e.fh || null, id: e.id }))"); n_ = E_[-1]; W("(id) => Book.open(Book.view.wid, { ent: id })", n_['id']); page.wait_for_timeout(400)
    check('⑫ 이 쪽 복제(글까지) — 꾸밈도 따라옴 · 서로 상관없는 두 벌', len(E_) == 2 and n_['fh'] and 'n-red' in n_['fh']['more'] and 'n-red' in W(HT, s), n_)
    page.click('.bk-add'); page.wait_for_timeout(450); page.keyboard.type('새 낱말'); page.click('.dx-pg.l .bk-start [data-cp="shape"]:not(.t)'); page.wait_for_timeout(450); e3 = W("(() => { const e = Book.view.body.ents.find(x => x.id === Book.view.eid); return [e.f, e.fh || null]; })()"); check('⑫ 앞 쪽 복제(모양만) — 글도 꾸밈도 비어 있음', e3 == [{}, None], e3)
    W("(id) => Book.open(Book.view.wid, { ent: id })", E_[0]['id']); page.wait_for_timeout(400); page.click('.bk-psb'); page.wait_for_timeout(500); page.click('.pz-c[data-p="b:dict-L"] .t') if W("!!document.querySelector('.pz-c[data-p=\"b:dict-L\"]')") else page.click('.pz-c .t'); page.wait_for_timeout(600); e4 = W("(id) => { const e = Book.view.body.ents.find(x => x.id === id); return { f: e.f, fh: e.fh || null, z: e.z, F: e.fr.F.map(d => [d.id, d.k, d.n]) }; }", E_[0]['id']); al_ = json.dumps([e4['fh'], e4['z']], ensure_ascii=False)
    check('⑫ 프리셋을 입혀도 꾸민 글은 꾸민 그대로 옮겨 담김(칸이든 조각이든)', 'var(--n-red);\\">손이 주어</span>' in al_ and 'var(--n-pink)' in al_, e4)
    w7 = mk(page, W, z, 'idea', '소재 창고', "(() => { %s return [P('우산을 돌려주지 않는 남자', { lg: '%s <b>%s</b>', ha: 0 })]; })()" % (G_, T2, T3), 'plan'); page.click('.bv-ln:nth-child(1) .bv-p.lg'); page.wait_for_timeout(250); page.click('[data-place]'); page.wait_for_timeout(450); page.click('.dx-pg.l .bk-start [data-pset]'); page.wait_for_timeout(500); near(page, W, 'l', 'f:snag', .5); page.wait_for_timeout(150); g_ = W("(document.querySelector('.gh.in .gh-t') || {}).innerHTML"); p_ = W("Place.to"); W("(() => { const e = document.querySelector('.dx-pg.l [data-zid=\"f:snag\"]').getBoundingClientRect(); window.__pt = [e.left + 60, (e.top + e.bottom) / 2]; })()"); x_, y_ = W("window.__pt"); page.mouse.click(x_, y_); page.wait_for_timeout(500); e5 = W("(() => { const e = Book.view.body.ents[0]; return [e.f.snag || '', (e.fh || {}).snag || '', (e.z || []).map(x => x.id)]; })()")
    check('⑫ [어디에 둘까]에서 글 칸에 놓으면 — 칸은 그대로 있고 꾸민 글이 그 안에', p_.get('into') == 'f:snag' and '<b>' in (g_ or '') and e5[0] == T2 + ' ' + T3 and e5[1] == f'{T2} <b>{T3}</b>' and 'f:snag' in e5[2], [p_, g_, e5])

    # ---------- ⑬ 줄 바꿈 ----------
    w8 = mk(page, W, z, 'dict', '줄 바꿈', RICH, ''); page.click(F('say')); page.keyboard.press('Control+End'); page.keyboard.press('Enter'); page.keyboard.type('나중에 갈게.'); page.wait_for_timeout(950); e6 = W(E0); W("(w) => Book.open(w)", w8); page.wait_for_timeout(500); check('⑬ 뽑은 문장 · 한 줄 칸의 줄 바꿈도 남음 — 목록에서는 한 줄로', e6['f']['say'] == '먼저 가지. 나중에 갈게.' and e6['fh'] == {'say': '먼저 가지.<br>나중에 갈게.'} and W("(s) => document.querySelector(s).innerText", F('say')) == '먼저 가지.\n나중에 갈게.', e6)
    page.click(F('say')); page.keyboard.press('Control+a'); page.keyboard.press('Delete'); page.wait_for_timeout(100); e7 = [W(HT, F('say')), W("(s) => getComputedStyle(document.querySelector(s), '::before').content", F('say'))]; page.wait_for_timeout(850); e8 = W(E0); check('⑬ 다 지우면 옅은 안내가 다시 보이고 · 자료에도 흔적이 없음', e7[0] == '' and '여기에' in e7[1] or '한 문장' in e7[1] and 'say' not in e8['f'] and e8['fh'] is None, [e7, e8['f'], e8['fh']])

    # ---------- ⑭ 막대의 자리 · 닫힘 ----------
    sel(page, s, 0, 5); rb, rs = W(R2, '.zl-fmt'), W("(() => { const r = getSelection().getRangeAt(0).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); })()"); dx = W(R2, '.dx'); a1 = [rb[3] <= rs[1], rs[1] - rb[3] <= 12, rb[0] >= dx[0], rb[2] <= dx[2], W("(() => { const r = document.querySelector('.zl-fmt').getBoundingClientRect(), e = document.elementFromPoint(r.left + 20, r.top + 18); return !!e.closest('.zl-fmt'); })()")]
    check('⑭ 고른 글 바로 위 · 책 밖으로 나가지 않음 · 책 앞에', all(a1), [rb, rs, dx])
    page.click('.zl-fmt [data-a="font"]'); page.wait_for_timeout(80); page.keyboard.press('Escape'); page.wait_for_timeout(80); a2 = W("[!!document.querySelector('.bpop'), !!document.querySelector('.zl-fmt'), !!Book.view]"); page.click('.zl-fmt [data-a="font"]'); page.click('.zl-fmt [data-a="font"]'); a3 = W("!!document.querySelector('.bpop')"); page.click('.zl-fmt [data-a="font"]'); page.click('.dx-rh'); page.wait_for_timeout(100); a4 = W("[!!document.querySelector('.bpop'), !!document.querySelector('.zl-fmt')]")
    check('⑭ Esc는 작은 창만 닫음(책은 그대로) · 같은 단추를 다시 누르면 닫힘 · 다른 곳을 누르면 막대까지 사라짐', a2 == [False, True, True] and a3 is False and a4 == [False, False], [a2, a3, a4])
    sel(page, s, 0, 5); W("Book.close()"); page.wait_for_timeout(300); check('⑭ 책을 닫으면 막대도 남지 않음', W("!document.querySelector('.zl-fmt, .bpop')"))
    long_ = ' '.join([T1, T2, T3] * 60); w9 = mk(page, W, z, 'idea', '긴 글', "(() => { %s return [P('긴 것', { lg: '%s', ha: 0 })]; })()" % (G_, long_), 'plan'); page.click('.bv-ln:nth-child(1) .bv-p.lg'); page.wait_for_timeout(350); page.click('.bv-lgp'); page.keyboard.press('Control+a'); page.wait_for_timeout(100); v = "(() => { const b = document.querySelector('.zl-fmt'), r = b.getBoundingClientRect(), p = document.querySelector('.bv-lgp').getBoundingClientRect(); return [b.style.visibility, r.top >= 0 && r.bottom <= innerHeight, Math.round(p.top - r.bottom)]; })()"; b1 = W(v); W("document.querySelector('.bv-lgp').scrollTop = 400"); page.wait_for_timeout(120); b2 = W(v); W("document.querySelector('.bv-lgp').scrollTop = 0"); sel(page, '.bv-lgp', 0, 5); W("document.querySelector('.bv-lgp').scrollTop = 500"); page.wait_for_timeout(120); b3 = W(v)[0]; W("document.querySelector('.bv-lgp').scrollTop = 0"); page.wait_for_timeout(120); b4 = W(v)[0]
    check('⑭ 굴리는 종이 — 보이는 만큼의 위에 · 고른 글이 가려지면 막대도 숨고, 돌아오면 다시', b1[0] == '' and b1[1] and b2[0] == '' and b2[1] and b3 == 'hidden' and b4 == '', [b1, b2, b3, b4])
    W("document.querySelector('.bv-lgp').scrollTop = 420"); page.wait_for_timeout(100); y0 = W("(() => { const p = document.querySelector('.bv-lgp').getBoundingClientRect(), r = document.caretRangeFromPoint(p.left + 60, p.top + 150), n = r.startContainer; r.setStart(n, r.startOffset); r.setEnd(n, Math.min(n.length, r.startOffset + 6)); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return [document.querySelector('.bv-lgp').scrollTop, r.getBoundingClientRect().top]; })()"); page.wait_for_timeout(80); bar(page, 'color', '[data-v="n-red"]'); y1 = W("[document.querySelector('.bv-lgp').scrollTop, getSelection().getRangeAt(0).getBoundingClientRect().top]"); check('⑭ 굴려 둔 자리에서 꾸며도 글이 튀지 않음', abs(y0[0] - y1[0]) < 1 and abs(y0[1] - y1[1]) < 1, [y0, y1])
    t0_ = W("""() => { const p = document.querySelector('.bv-lgp'); p.innerHTML = Array.from({ length: 600 }, (_, i) => '가나다라마바사아자차카타파하 '.repeat(6) + i).join('<br>'); p.dispatchEvent(new Event('input', { bubbles: true })); const r = document.createRange(); r.setStart(p.firstChild, 0); r.setEnd(p.firstChild, 20); const g = getSelection(); g.removeAllRanges(); g.addRange(r); p.focus(); const a = performance.now(); p.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', code: 'KeyB', ctrlKey: true, bubbles: true, cancelable: true })); return [Math.round(performance.now() - a), p.textContent.length]; }"""); check('⑭ 오만 자가 넘는 글도 한 번 꾸미는 데 0.3초 안', t0_[1] > 50000 and t0_[0] < 300, t0_); W("Book.close()"); page.wait_for_timeout(300)

    # ---------- ⑮ 열어 보기만 한 책 ----------
    LEAD = "(() => { %s return [E('손끝', '', { mean: '뜻.', more: '\\n\\n  앞을 띄운 글\\n\\n끝', snag: '  ' }, [{ t: '하나', f: { body: '\\n풀이' } }])]; })()" % G_
    W("Book.cfg.old = true"); wa = mk(page, W, z, 'dict', '옛 쪽', LEAD, None); W("(w) => Book.flush(w)", wa); page.wait_for_timeout(300); j0 = W("(w) => JSON.stringify(window.__body(w).ents)", wa); W("(w) => Book.open(w)", wa); page.wait_for_timeout(600); page.click('.dx-pg.l .k-text [data-rich]'); page.wait_for_timeout(100); page.click('.dx-pg.r .k-text [data-rich]'); page.wait_for_timeout(900); W("Book.close()"); page.wait_for_timeout(300); W("(w) => Book.flush(w)", wa); page.wait_for_timeout(200); j1 = W("(w) => JSON.stringify(window.__body(w).ents)", wa); W("Book.cfg.old = false")
    drop = lambda j: [[{k: v for k, v in e['f'].items() if v.strip()}, e.get('fh'), [i['f'] for i in e['its']]] for e in json.loads(j)]; check('⑮ 이미 쓴 쪽은 열고 눌러만 봐서는 아무것도 바뀌지 않음(맨 앞을 띄워 둔 줄까지)', drop(j0) == drop(j1), [j0[:300], j1[:300]])

    # ---------- ⑭ 폰 ----------
    ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True); install_routes(ctx2); ph = ctx2.new_page(); ph.on('pageerror', lambda e: errs.append('ph: ' + str(e))); P = ph.evaluate
    ph.goto(URL); ph.wait_for_timeout(1800); P(HELP); P("App.setSpace('scrap')"); ph.wait_for_timeout(500); P("([z, s]) => Book.create(z || Canvas.curZone().id, 'dict', { open: false, name: '폰', ents: eval(s) }).then ? 0 : 0", [None, RICH]) if False else None
    wp = P("(s) => { const z = Canvas.curZone().id; return Book.create(z, 'dict', { open: false, name: '폰', ents: eval(s) }); }", RICH); ph.wait_for_timeout(400); P("(w) => Book.open(w)", wp); ph.wait_for_timeout(900); P(SEL, [s, 0, 5]); ph.wait_for_timeout(200)
    q1 = P("(() => { const r = document.querySelector('.zl-fmt').getBoundingClientRect(), t = getSelection().getRangeAt(0).getBoundingClientRect(); return [r.left >= 0, r.right <= innerWidth, r.top > t.bottom + 12]; })()"); ph.tap('.zl-fmt [data-a="color"]'); ph.wait_for_timeout(200); q2 = P("(() => { const r = document.querySelector('.bpop').getBoundingClientRect(); return [r.left >= 8, r.right <= innerWidth - 7, r.bottom <= innerHeight]; })()"); ph.tap('.bpop [data-v="n-red"]'); ph.wait_for_timeout(200); q3 = [P(HT, s).startswith('<span style="color:var(--n-red);">손이 주어</span>'), P("String(getSelection())")]
    check('⑭ 폰 — 막대는 고른 글의 아래에(기기의 메뉴가 위에 뜨므로) · 작은 창까지 화면 안 · 손가락으로 색을 골라도 고른 글이 풀리지 않음', q1 == [True] * 3 and q2 == [True] * 3 and q3 == [True, '손이 주어'], [q1, q2, q3]); ctx2.close()

    check('화면 오류 없음', not errs, errs[:6]); b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
