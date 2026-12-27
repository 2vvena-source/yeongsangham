# 영상함 그림 도구(dev/fig) — v10.1 보고 그림(책의 글에 문서와 같은 꾸밈 막대). ‘따라 하기’(help917.py) 꼴 그대로 — 한 그림에 할 일 하나 · 큰 글씨 한 줄 · 누를 곳만 밝게.
# 쓰는 법(cd dev/fig): python3 rep101.py [번호 …] → /tmp/vbox-fig/out/v10.1 그림 NN - ….png   (글과 그림은 전부 지어낸 예시)
#   1 글을 긁으면 막대가   2 글꼴 · 크기 · 색   3 색 직접 고르기   4 칸의 글자 크기와 줄 맞춤
#   진짜 글씨로 찍으려면 FONTS에 @fontsource의 nanum-pen-script · noto-serif-kr · noto-sans-kr을 푼 폴더를(npm pack — 저장소에는 넣지 않음). 없으면 이 컴퓨터의 글씨로 찍힘
import glob, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT_ = os.path.dirname(os.path.dirname(HERE))
exec(open(os.path.join(HERE, 'help917.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])
PIC = open(os.path.join(HERE, 'v10', 'thumbs.py'), encoding='utf-8').read().split('PIC = r"""')[1].split('"""')[0]
FONTS = os.environ.get('FONTS', '')
def fonts(ctx):
    if not FONTS: return
    D = {re.search(r'fontsource-(.+)-\d+\.\d+\.\d+$', os.path.dirname(p)).group(1): p for p in glob.glob(os.path.join(FONTS, '*', 'package'))}
    css = ''.join(open(os.path.join(p, w + '.css'), encoding='utf-8').read().replace('./files/', f'https://fonts.gstatic.com/{k}/') for k, p in D.items() for w in ('400', '500', '600') if os.path.exists(os.path.join(p, w + '.css')))
    ctx.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css; charset=utf-8', body=css)); ctx.route('https://fonts.gstatic.com/**', lambda r: r.fulfill(path=os.path.join(D[r.request.url.split('/')[3]], 'files', r.request.url.split('/')[-1]), headers={'access-control-allow-origin': '*', 'content-type': 'font/woff2'}))
def step(page, W, name, no, title, sub, parts, H, more=None):
    h = W(STEP, [no, title, sub, parts, H]); more and W(more); page.set_viewport_size({'width': 1400, 'height': int(h) + 20}); page.wait_for_timeout(250)
    page.screenshot(path=os.path.join(OUT, f'v10.1 그림 {name}.png'), clip={'x': 0, 'y': 0, 'width': 1400, 'height': int(h)}); W("document.getElementById('help-st').remove()"); page.set_viewport_size({'width': 1400, 'height': 1180}); page.wait_for_timeout(250); print('saved', name)
E_ = "const E = (h, k, f, its, x) => Object.assign({ id: U.uid(), h, k: k || '', f: f || {}, its: (its || []).map(i => Object.assign({ id: U.uid(), f: {}, at: Date.now() }, i)), at: Date.now() }, x || {}), I = window.__im;"
MORE = '비가 그친 뒤에도 남자는 우산을 접지 않는다. 여자가 묻는다. 왜 안 접어요? 남자는 하늘을 한 번 보고 대답한다. 아직 안 그쳤는데요.\\n\\n남자는 한 번도 좋아한다고 말하지 않는다. 대신 우산 바깥쪽 어깨만 늘 젖어 있다.'
PAGE = "(() => { " + E_ + """ const F = [{ id: 'mean', k: 'lead', n: '한 줄' }, { id: 'more', k: 'text', n: '본문' }, { id: 'say', k: 'quote', n: '뽑은 문장' }]; return [E('우산을 돌려주지 않는 남자', '소재', { mean: '고백을 미루는 방법이 물건이라서.', more: '%s', say: '아직 안 그쳤는데요.' }, [{ t: '손잡이에 감긴 파란 끈', im: I.umb || Object.values(I)[0], f: {}, fr: { F: [{ id: 'body', k: 'text', n: '메모' }], p: 'plate', n: 1 }, z: [{ id: '@plate', t: '@', p: 'plate' }, { id: '@t', t: '@', p: 't' }, { id: 'f:body', t: 'f', f: 'body' }] }], { fr: { F, p: '', n: 1 }, z: [{ id: '@top', t: '@', p: 'top' }, ...F.map(d => ({ id: 'f:' + d.id, t: 'f', f: d.id }))] })]; })()""" % MORE
SEL = """([s, t]) => { const p = document.querySelector(s); p.focus({ preventScroll: true }); const w = document.createTreeWalker(p, 4), r = document.createRange(); let x; while ((x = w.nextNode())) { const i = x.nodeValue.indexOf(t); if (i >= 0) { r.setStart(x, i); r.setEnd(x, i + t.length); break; } } const g = getSelection(); g.removeAllRanges(); g.addRange(r); }"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); fonts(ctx); page = ctx.new_page(); page.set_default_timeout(15000); page.on('pageerror', lambda e: print('ERR', e))
    page.goto(URL); page.wait_for_timeout(1800)
    if not FONTS: page.evaluate(STYLE)
    page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(900)
    page.evaluate("(() => { const s = document.createElement('style'); s.textContent = '.backdrop.bk-bd{align-items:flex-start!important}.dx.bk{height:868px!important;max-height:868px!important}'; document.head.appendChild(s); })()")
    W = page.evaluate; z = W("Canvas.curZone().id"); W(PIC); page.wait_for_timeout(300); quiet = lambda: W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')")
    OFF = (700, 1150); BK = [26, 8, 1374, 900]; M = '.dx-pg.l .bk-fd[data-f="more"] [data-rich]'; ROW = "() => { const r = getSelection().getRangeAt(0).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }"
    def book(name):
        w = W("([z, n, s]) => Book.create(z, 'free', { open: false, name: n, ents: eval(s) })", [z, name, PAGE]); page.wait_for_timeout(400); W("(w) => Book.open(w)", w); page.wait_for_timeout(1100); quiet(); page.mouse.move(*OFF); return w
    def pickt(s, t): W(SEL, [s, t]); page.wait_for_timeout(250)
    def bar(a, p=None): page.click(f'.zl-fmt [data-a="{a}"]'); page.wait_for_timeout(120); p and page.click(f'.bpop {p}'); page.wait_for_timeout(150)
    PG = lambda s, h=None: (lambda r: [r[0], r[1], r[2], r[1] + h if h else r[3]])(R(W, f'.dx-pg.{s}'))
    lab = lambda p, r, dx, dy, t, **k: hole(p, r, k.pop('pad', 7), t=t, at=[(r[0] - p['reg'][0]) * p['f'] + dx, (r[1] - p['reg'][1]) * p['f'] + dy], **k)

    # ---- 1 글을 긁으면 막대가
    if want(1):
        book('소재 창고'); pickt(M, '우산을 접지 않는다'); page.mouse.move(*OFF); t, br = W(ROW), R(W, '.zl-fmt'); p = part(page, [BK[0], BK[1], BK[2], 640], 1320); f = p['f']
        p['spots'] = [hole(p, [min(t[0], br[0]), br[1], max(t[2], br[2]), t[3]], 6, t='글을 긁으면 바로 위에 떠요', at=[(max(t[2], br[2]) - BK[0]) * f + 30, (br[1] - BK[1]) * f + 6])]
        g = [br[0] - 4, br[1] - 4, br[2] + 4, br[3] + 4]; q = part(page, g, 1180, x=110, y=p['h'] + 40); names = dict(bius='굵게 · 기울임', hd='제목 크기', font='글꼴', **{'sz+': '크게', 'sz-': '작게'}, color='글자색', hl='형광', link='링크', clear='지우기')
        xs = [[(R(W, f'.zl-fmt [data-a="{k}"]')[0] + R(W, f'.zl-fmt [data-a="{k}"]')[2]) / 2, n] for k, n in names.items()]; H = q['y'] + q['h'] + 60
        more = "(() => { const B = document.getElementById('help-body'); " + ''.join(f"{{ const t = document.createElement('div'); t.textContent = '{n}'; t.style.cssText = 'position:absolute;top:{q['y'] + q['h'] + 14}px;left:{110 + (x - g[0]) * q['f']:.0f}px;transform:translateX(-50%);font:700 20px/1.2 var(--font-body);color:#C8402F;white-space:nowrap'; B.appendChild(t); }}" for x, n in xs) + " })()"
        step(page, W, '01 - 글을 긁으면 막대가', 1, '책의 글을 긁으면, 문서와 똑같은 꾸밈 막대가 떠요', '본문 · 한 줄 · 뽑은 문장 · 곁글 · 쪽지 · 제목, 그리고 [상세]에서도 같아요. [편집]은 켜지 않아도 돼요', [p, q], H, more); W("Book.close()"); page.wait_for_timeout(300)
    # ---- 2 글꼴 · 크기 · 색
    if want(2):
        book('소재 창고'); g = PG('l', 560); pickt(M, '우산을 접지 않는다'); page.click('.zl-fmt [data-a="font"]'); page.wait_for_timeout(250); page.mouse.move(*OFF); a = part(page, g, 640, x=40, y=40, cap='고르는 중', nodim=1); fb, fh = R(W, '.zl-fmt [data-a="font"]'), R(W, '.bpop [data-f="hand"]')
        a['spots'] = [lab(a, fb, -60, -66, '① [가]를 누르고', pad=5), lab(a, fh, 150, 2, '② 글꼴을 골라요', pad=4)]
        page.click('.bpop [data-f="hand"]'); page.wait_for_timeout(150); [bar('sz+') for _ in range(4)]; bar('color', '[data-v="n-blue"]'); pickt(M, '아직 안 그쳤는데요.'); bar('hl', '[data-v="n-yellow"]'); page.keyboard.press('Control+b'); pickt(M, '우산 바깥쪽 어깨만 늘 젖어 있다'); bar('color', '[data-v="n-red"]'); bar('bius', '[data-mk="u"]'); pickt('.dx-pg.l .bk-fd[data-f="mean"] [data-rich]', '물건'); bar('font', '[data-f="danjung"]'); bar('sz+'); bar('sz+'); W("getSelection().removeAllRanges(); document.activeElement.blur()"); page.wait_for_timeout(500); quiet(); page.mouse.move(*OFF)
        c = part(page, g, 640, x=720, y=40, cap='이렇게까지 돼요', nodim=1); step(page, W, '02 - 글꼴과 크기와 색', 2, '글꼴도, 크기도, 색도 고른 글자만 바뀌어요', '[가]는 글꼴, [가+] [가−]는 크기, [A]는 글자색, [형]은 형광이에요. 잘못 눌렀으면 Ctrl+Z', [a, c], a['h'] + 40); W("Book.close()"); page.wait_for_timeout(300)
    # ---- 3 색 직접 고르기
    if want(3):
        book('소재 창고'); pickt(M, '아직 안 그쳤는데요.'); page.click('.zl-fmt [data-a="color"]'); page.wait_for_timeout(200); page.mouse.move(*OFF); mo = R(W, '.bpop [data-more]'); g = PG('l', 560); a = part(page, g, 640, x=40, y=40, cap='[A]를 누르면', nodim=1); a['spots'] = [lab(a, mo, -6, 52, '[다른 색…]을 눌러요', pad=4)]
        page.click('.bpop [data-more]'); page.wait_for_timeout(300); page.fill('.pick .pk-hex', 'C2527A'); page.wait_for_timeout(250); W("document.activeElement.blur()"); page.mouse.move(*OFF); pk, ok = R(W, '.pick'), R(W, '.pick .pk-ok'); tx = W("(() => { const s = [...document.querySelectorAll('.dx-pg.l .bk-fd[data-f=\"more\"] span')].find(x => x.textContent.includes('아직')); const r = s.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()")
        c = part(page, [g[0], g[1], g[2], max(g[3], pk[3] + 12)], 640, x=720, y=40, cap='색을 끌어서 고르는 동안', nodim=1); c['spots'] = [lab(c, tx, 0, -58, '글에 바로 비쳐요', pad=4), lab(c, ok, -190, -8, '마음에 들면', pad=4)]
        step(page, W, '03 - 색 직접 고르기', 3, '준비된 색에 없으면 [다른 색…]에서 직접 골라요', '고르는 동안 글에 바로 비쳐 보여요. [적용]을 눌러야 저장되고, [취소]하면 처음 그대로예요', [a, c], max(a['h'], c['h']) + 40); page.click('.pick .pk-cancel'); W("Book.close()"); page.wait_for_timeout(300)
    # ---- 4 칸의 글자 크기와 줄 맞춤
    if want(4):
        book('소재 창고'); page.click('.bk-zed'); page.wait_for_timeout(500); page.click(M, position={'x': 300, 'y': 30}); page.wait_for_timeout(250); W("document.activeElement.blur()"); quiet(); page.mouse.move(*OFF); page.wait_for_timeout(200); g = PG('l', 640); a = part(page, g, 640, x=40, y=40, cap='누르기 전', nodim=1); tb = R(W, '.zb.sel .zb-tools'); a['spots'] = [lab(a, tb, 0, -64, '칸을 누르면 뜨는 줄', pad=4)]
        page.click('.zb.sel .zb-tools [data-zo="sz"]'); page.wait_for_timeout(200); page.click('.zb.sel .zb-tools [data-zo="cap"]'); page.wait_for_timeout(200); W("document.activeElement.blur()"); page.keyboard.press('Escape'); page.wait_for_timeout(200); page.click('.dx-pg.l .bk-fd[data-f="mean"] [data-rich]', position={'x': 16, 'y': 6}); page.wait_for_timeout(200); page.click('.zb.sel .zb-tools [data-zo="al"]'); page.wait_for_timeout(200); page.click('.bk-zend'); page.wait_for_timeout(400); quiet(); page.mouse.move(*OFF)
        c = part(page, PG('l', 640), 640, x=720, y=40, cap='글자 크게 · 첫 글자 크게 · 한 줄은 가운데', nodim=1); step(page, W, '04 - 칸의 글자 크기와 줄 맞춤', 4, '[편집]을 켜고 글 칸을 누르면, 칸 통째로도 꾸며요', '글자 크기 · 줄 맞춤 · 두 단 · 첫 글자 크게. 전에 있던 [서식 쓰기]는 없앴어요', [a, c], a['h'] + 40); W("Book.close()"); page.wait_for_timeout(300)
    b.close()
