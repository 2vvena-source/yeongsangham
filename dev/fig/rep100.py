# 영상함 그림 도구(dev/fig) — v10 보고 그림(책 짜임을 새로 · 어디에 둘까를 진짜 쪽에서 · 적어 둠으로 되돌린 씨앗). ‘따라 하기’(help917.py) 꼴 그대로 — 작가 12/27 19:50 ‘이거 자체는 마음에 듬’: 한 그림에 할 일 하나 · 큰 글씨 한 줄 · 누를 곳만 밝게.
# 쓰는 법(cd dev/fig): python3 rep100.py [번호 …] → /tmp/vbox-fig/out/v10 그림 NN - ….png   (글과 그림은 전부 지어낸 예시)
#   1 새 쪽은 백지에서   2 앞 쪽 복제   3 프리셋 보관함   4 어디에 둘까   5 적어 둠으로 되돌리기   — 먼저 보내는 다섯(12/27)
#   6 우클릭하면 그 자리에   7 여럿을 한 번에   8 새 책 고르기   — 다음 검수에 따로
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT_ = os.path.dirname(os.path.dirname(HERE))
exec(open(os.path.join(HERE, 'help917.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])
PIC = open(os.path.join(HERE, 'v10', 'thumbs.py'), encoding='utf-8').read().split('PIC = r"""')[1].split('"""')[0]
def step(page, W, name, no, title, sub, parts, H):
    h = W(STEP, [no, title, sub, parts, H]); page.set_viewport_size({'width': 1400, 'height': int(h) + 20}); page.wait_for_timeout(250)
    page.screenshot(path=os.path.join(OUT, f'v10 그림 {name}.png'), clip={'x': 0, 'y': 0, 'width': 1400, 'height': int(h)}); W("document.getElementById('help-st').remove()"); page.set_viewport_size({'width': 1400, 'height': 1180}); page.wait_for_timeout(250); print('saved', name)
E_ = "const E = (h, k, f, its, x) => Object.assign({ id: U.uid(), h, k: k || '', f: f || {}, its: (its || []).map(i => Object.assign({ id: U.uid(), f: {}, at: Date.now() }, i)), at: Date.now() }, x || {}), P = (h, x) => E(h, '', {}, [], Object.assign({ s: 'plan' }, x)), I = window.__im;"
PEOPLE = "(() => { " + E_ + """ return [E('카일', '남주', { mean: '북부 대공. 말수가 적고, 화가 나면 존댓말이 사라진다.', prof: [{ k: '나이', v: '스물일곱' }, { k: '하는 일', v: '북부 대공' }, { k: '겉모습', v: '검은 외투 · 늘 장갑' }, { k: '말버릇', v: '“먼저 가지.”' }], say: '먼저 가지.', gap: '차갑다는 말을 듣지만 손이 먼저 움직이는 사람.' }, [{ t: '장갑을 벗어 준다', im: I.glove, f: { body: '말 대신 물건이 건너간다. 얼굴은 보여 주지 않는다.', use: '세라는 뜻을 한 박자 늦게 안다.' } }], { c: I.kyle })]; })()"""
UM = ['비가 그친 뒤에도 남자는 우산을 접지 않는다. 여자가 묻는다. 왜 안 접어요? 남자는 하늘을 한 번 보고 대답한다. 아직 안 그쳤는데요.', '', '두 사람은 계약 연애 중이다. 기한은 겨울까지. 조건은 세 가지. 손은 사람들 앞에서만 잡을 것, 서로의 집에는 가지 않을 것, 좋아하지 않을 것.', '', '남자는 한 번도 좋아한다고 말하지 않는다. 대신 우산 바깥쪽 어깨만 늘 젖어 있다.']
IDEA = "(() => { " + E_ + """ return [P('봄까지만 함께 살기로 했다'), P('우산을 돌려주지 않는 남자', { lg: %r, f: { mean: '고백을 미루는 방법이 물건이라서.' } }), P('잘못 배달된 청첩장 두 장')]; })()""" % '<br>'.join(UM)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page(); page.set_default_timeout(15000); page.on('pageerror', lambda e: print('ERR', e))
    page.goto(URL); page.wait_for_timeout(1800); page.evaluate(STYLE); page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(900)
    page.evaluate("(() => { const s = document.createElement('style'); s.textContent = '.backdrop.bk-bd{align-items:flex-start!important}.dx.bk{height:868px!important;max-height:868px!important}'; document.head.appendChild(s); })()")
    W = page.evaluate; z = W("Canvas.curZone().id"); W(PIC); page.wait_for_timeout(300); quiet = lambda: W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')")
    OFF = (700, 1150); BK = [26, 8, 1374, 900]
    def book(t, name, ents, view=''):
        w = W("([z, t, n, s]) => Book.create(z, t, { open: false, name: n, ents: eval(s) })", [z, t, name, ents]); page.wait_for_timeout(400); W("([w, v]) => { Book.open(w, v ? { view: v } : {}); }", [w, view]); page.wait_for_timeout(800); quiet(); page.mouse.move(*OFF); return w
    PG = lambda s, h=None: (lambda r: [r[0], r[1], r[2], r[1] + h if h else r[3]])(R(W, f'.dx-pg.{s}'))
    lab = lambda p, r, dx, dy, t, **k: hole(p, r, k.pop('pad', 7), t=t, at=[(r[0] - p['reg'][0]) * p['f'] + dx, (r[1] - p['reg'][1]) * p['f'] + dy], **k)

    # ---- 1 새 쪽은 백지에서 · 2 앞 쪽 복제
    if want(1) or want(2):
        book('people', '겨울 온실 사람들', PEOPLE); page.click('.bk-add'); page.wait_for_timeout(500); page.keyboard.type('세라'); page.wait_for_timeout(250); quiet(); page.mouse.move(*OFF)
        ad, st, nm = R(W, '.bk-add'), R(W, '.bk-start'), R(W, '.dx-pg.l .dx-h1'); sh = R(W, '.dx-pg.l .bk-two [data-cp="shape"]')
        if want(1):
            p = part(page, BK, 1320); f = p['f']; p['spots'] = [lab(p, ad, 24, 62, '① 여기를 누르면 백지가 열려요'), lab(p, [nm[0], nm[1], nm[0] + 200, nm[3]], 220, 6, '② 이름을 쓰고'), hole(p, st, 8, t='③ 여기서 모양을 골라도 되고, 그냥 빈 곳에 써도 돼요', at=[(st[0] - BK[0]) * f + 20, (st[3] - BK[1]) * f + 112])]
            step(page, W, '01 - 새 쪽은 백지에서', 1, '새 쪽은 백지예요', '아래 빈 곳을 누르면 그 자리에서 바로 글이 써져요. 다른 쪽과는 아무 상관이 없어요', [p], p['h'])
        if want(2):
            g = PG('l'); a = part(page, g, 640, x=40, y=40, cap='누르기 전', nodim=1); a['spots'] = [lab(a, sh, -8, 48, '여기를 눌러요', pad=5)]
            page.click('.dx-pg.l .bk-two [data-cp="shape"]'); page.wait_for_timeout(500); W("document.activeElement && document.activeElement.blur()"); quiet(); page.mouse.move(*OFF); page.wait_for_timeout(300)
            c = part(page, PG('l'), 640, x=720, y=40, cap='누른 뒤', nodim=1); step(page, W, '02 - 앞 쪽 복제', 2, '앞 쪽 복제의 [모양만]을 누르면, 앞 쪽과 같은 칸이 빈 채로 와요', '[글까지]를 누르면 글과 그림까지 가져와요. 복제한 뒤에는 서로 따로예요. 한쪽을 고쳐도 다른 쪽은 그대로예요', [a, c], a['h'] + 40)
        W("Book.close()"); page.wait_for_timeout(300)
    # ---- 3 프리셋 보관함
    if want(3):
        book('people', '겨울 온실 사람들', PEOPLE); pb = R(W, '.bk-psb'); page.click('.bk-psb'); page.wait_for_timeout(600); page.click('.pz-tabs [data-t="b1"]'); page.wait_for_timeout(500); page.mouse.move(*OFF); page.wait_for_timeout(200)
        D = W("(() => { let e = document.querySelector('.pz'); while (e.parentElement && !e.parentElement.classList.contains('backdrop')) e = e.parentElement; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()"); g = [D[0] - 14, D[1] - 14, D[2] + 14, D[3] + 14]; p = part(page, g, 1320); f = p['f']; tb, gh, cd = R(W, '.pz-tabs [data-t]'), R(W, '.pz-g .pz-gh'), R(W, '.pz-c'); te = R(W, '.pz-ta'); sv = R(W, '.pz-g .pz-sv, .pz-g [data-sv]');
        p['spots'] = [lab(p, [tb[0], tb[1], te[2], tb[3]], (te[2] - tb[0]) * f + 24, -2, '탭'), lab(p, [gh[0], gh[1], gh[0] + 74, gh[3]], 112, -6, '그룹'), hole(p, sv, 6, t='지금 쪽을 저장해요', at=[(sv[0] - g[0]) * f + 190, (sv[1] - g[1]) * f + 90]), hole(p, cd, 6, t='누르면 이 쪽에 들어와요', at=[(cd[0] - g[0]) * f + 34, (cd[3] - g[1]) * f - 108])]
        step(page, W, '03 - 프리셋 보관함', 3, '책 위의 [프리셋]을 누르면 보관함이 떠요', '작은 그림이 실제 쪽 모양이에요. 끌면 차례와 그룹이 바뀌고, 우클릭하면 이름 바꾸기 · 모양 고치기 · 지우기가 나와요', [p], p['h'])
        page.keyboard.press('Escape'); page.wait_for_timeout(300); W("Book.close()"); page.wait_for_timeout(300)
    # ---- 4 어디에 둘까 · 5 적어 둠으로 되돌리기
    if want(4) or want(5):
        book('idea', '소재 창고', IDEA, 'plan'); row = W("[...document.querySelectorAll('.bv-ln')].findIndex(x => x.textContent.includes('우산을')) + 1"); page.click(f'.bv-ln:nth-child({row}) .bv-p.lg'); page.wait_for_timeout(300); page.click('[data-place]'); page.wait_for_timeout(500)
        r = R(W, '.dx-pg.l .bk-fd[data-f="snag"]') if W("!!document.querySelector('.dx-pg.l .bk-fd[data-f=\"snag\"]')") else None
        if not r: W("0"); page.click('.dx-pg.l .bk-start [data-pset]'); page.wait_for_timeout(500); r = R(W, '.dx-pg.l .bk-fd[data-f="snag"]')
        y = r[1] - 6; page.mouse.move(r[0] + 150, y - 30); page.mouse.move(r[0] + 180, y); page.wait_for_timeout(300); quiet(); gh = R(W, '.gh')
        if want(4):
            a = part(page, BK, 1320); f = a['f']; a['spots'] = [hole(a, [gh[0], gh[1] - 9, gh[2], gh[3]], 5, soft=1, t='글이 마우스를 따라와요.<br>놓고 싶은 곳에서 눌러요', at=[(gh[2] - BK[0]) * f + 44, (gh[1] - BK[1]) * f + 18])]
            step(page, W, '04 - 어디에 둘까', 4, '[어디에 둘까]를 누르면 그 씨앗의 진짜 쪽이 펴져요', '글이 들어갈 모습이 그 자리에 그대로 보여요. 오른쪽 쪽에도 놓을 수 있고, 그만두려면 Esc', [a], a['h'])
        page.mouse.click(r[0] + 180, y); page.wait_for_timeout(2300); quiet(); page.mouse.move(*OFF); page.wait_for_timeout(200)
        if want(5):
            sb = R(W, '.dx-pg.l .bk-st [data-s="plan"]'); pt = PG('l')[1]; a = part(page, [BK[0], pt, BK[2], pt + 262], 1320, x=40, y=40, cap='쪽을 펴 놓고', nodim=1); a['spots'] = [lab(a, sb, 330, -8, '① [적어 둠]을 눌러요', pad=5)]
            page.click('.dx-pg.l .bk-st [data-s="plan"]'); page.wait_for_timeout(600); W("(() => { const b = [...document.querySelectorAll('#toast .tact')].find(x => x.textContent.includes('보러')); b && b.click(); })()"); page.wait_for_timeout(700); quiet(); page.mouse.move(*OFF)
            if W("!!document.querySelector('.bv-md.rt [data-rt=\"\"]')"): pass
            row = W("[...document.querySelectorAll('.bv-ln')].findIndex(x => x.textContent.includes('우산을')) + 1"); lg = R(W, f'.bv-ln:nth-child({row}) .bv-p.lg'); q = R(W, '.dx-pg.r')
            c = part(page, BK, 1320, x=40, y=a['h'] + 110, cap='[적어 둔 씨앗]에 가 보면', nodim=1); c['spots'] = [lab(c, lg, -330, 108, '② 줄 끝에 글자 수가 보여요. 눌러 보세요', pad=5), hole(c, [q[0] + 8, q[1] + 58, q[2] - 8, q[1] + 520], 0, t='③ 적어 둔 글이 그대로 있어요', at=[(q[0] - BK[0]) * c['f'] + 210, (q[1] - BK[1]) * c['f'] + 540])]
            step(page, W, '05 - 적어 둠으로 되돌리기', 5, '[적어 둠]으로 되돌려도 글은 그대로예요', '글자 수를 누르면 오른쪽에 그 쪽의 글이 나와요. 이어서 쓰려면 [펼쳐서 쓰기], 다시 올리려면 [키우기]', [a, c], c['y'] + c['h'])
        W("Book.close()"); page.wait_for_timeout(300)
    # ---- 6 우클릭하면 그 자리에
    if want(6):
        book('people', '겨울 온실 사람들', PEOPLE); f1 = R(W, '.dx-pg.l .bk-fd[data-f="say"]'); page.mouse.click(f1[0] + 330, f1[1] - 6, button='right'); page.wait_for_timeout(400); quiet(); hr, mn = R(W, '.zb-here'), R(W, 'body > .menu')
        p = part(page, [BK[0], BK[1], BK[2], max(BK[3], mn[3] + 16)], 1320); f = p['f']; p['spots'] = [hole(p, [hr[0], hr[1] - 4, hr[2], hr[3] + 4], 6, t='누른 자리에 파란 선', at=[(hr[0] - BK[0]) * f + 10, (hr[1] - BK[1]) * f - 66]), hole(p, mn, 6, t='고르면 그 선에 들어가요', at=[(mn[2] - BK[0]) * f + 24, (mn[1] - BK[1]) * f + 30])]
        step(page, W, '06 - 우클릭하면 그 자리에', 1, '쪽의 아무 데나 우클릭하면 그 자리에 넣을 수 있어요', '[편집]을 켜지 않아도 돼요. 글을 긁어 둔 채로 우클릭하면 복사 메뉴가 그대로 나와요', [p], p['h'])
        page.keyboard.press('Escape'); page.wait_for_timeout(200); W("Book.close()"); page.wait_for_timeout(300)
    # ---- 7 여럿을 한 번에
    if want(7):
        Z7 = "(() => { " + E_ + " let n = 0; const Z = (t, o) => Object.assign({ id: 'q' + (++n), t }, o); return [E('5화 짜기', '회차', {}, [], { zx: ['@list', '@state', 'f:mean', 'f:more'], z: [{ id: '@top', t: '@', p: 'top' }, Z('lead', { html: '우산을 돌려주러 간 날, 돌려주지 못하고 온다.' }), Z('check', { title: '장면', items: [{ t: '젖은 우산을 말리는 세라', on: 1 }, { t: '현관에서 마주친 카일' }, { t: '“비가 그치면요.”' }] }), Z('note', { html: '끝은 등으로 닫기', tone: 'g', w: 'half' }), Z('note', { html: '비는 그쳤는데 아무도 말하지 않는다', tone: 'y', w: 'half' }), Z('p', { html: '문이 닫히고, 우산은 안에 남는다.' })] })]; })()"
        book('free', '작업 공책', Z7); page.click('.bk-zed'); page.wait_for_timeout(500); quiet(); g = PG('l', 640); n = R(W, '.dx-pg.l .zb-note'); c = R(W, '.dx-pg.l .zb-check'); pg = R(W, '.dx-pg.l'); y1 = R(W, '.dx-pg.l .zb-p')[3] + 40
        page.mouse.move(pg[0] + 16, y1); page.mouse.down(); page.mouse.move(pg[0] + 120, y1 - 60, steps=4); page.mouse.move(pg[2] - 60, c[1] + 40, steps=8); page.wait_for_timeout(250); a = part(page, g, 640, x=40, y=40, cap='빈 곳에서 끌면', nodim=1); a['spots'] = [hole(a, [pg[0] + 16, y1 - 20, pg[0] + 36, y1], 4, t='여기서부터 끌어요', at=[(pg[0] - g[0]) * a['f'] + 70, (y1 - g[1]) * a['f'] + 6])]
        page.mouse.up(); page.wait_for_timeout(300); quiet(); page.mouse.move(*OFF); mb = R(W, '.zb-mbar'); d = part(page, g, 640, x=720, y=40, cap='손을 떼면', nodim=1); d['spots'] = [hole(d, mb, 5, t='끌면 함께 옮겨지고, [지우기]도 한 번에', at=[(mb[0] - g[0]) * d['f'] - 60, (y1 - g[1]) * d['f'] + 6])]
        step(page, W, '07 - 여럿을 한 번에', 2, '[편집]을 켜고 빈 곳에서 끌면 여럿이 한 번에 골라져요', 'Shift를 누른 채 하나씩 눌러 더해도 돼요. 전부는 Ctrl+A. 되돌리기는 Ctrl+Z', [a, d], a['h'] + 40)
        page.keyboard.press('Escape'); W("Book.close()"); page.wait_for_timeout(300)
    # ---- 8 새 책 고르기
    if want(8):
        W("z => { Book.add(z); }", z); page.wait_for_timeout(1200); quiet(); page.mouse.move(*OFF); D = W("(() => { const r = document.querySelector('.dlg').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()"); g = [D[0] - 14, D[1] - 14, D[2] + 14, D[3] + 14]; p = part(page, g, 1320, nodim=1); f = p['f']; fr = R(W, '.bk-tp[data-t="free"]'); p['spots'] = [hole(p, fr, 6)]
        step(page, W, '08 - 새 책 고르기', 3, '새 책은 실제 쪽 그림을 보고 골라요', '여기서 정하는 것은 [목록]의 모양과 첫 쪽뿐이에요. 그다음 쪽부터는 모두 백지에서 시작해요', [p], p['h'])
    b.close()
