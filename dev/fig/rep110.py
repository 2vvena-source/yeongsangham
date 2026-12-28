# 영상함 그림 도구(dev/fig) — v11 보고 그림(상세 = 첫 쪽 · 타래 · 목차 · 노션처럼 치기). ‘따라 하기’ 꼴 그대로 — 한 그림에 할 일 하나 · 큰 글씨 한 줄 · 누를 곳만 밝게.
# 쓰는 법(cd dev/fig): FONTS=… python3 rep110.py [번호 …] → /tmp/vbox-fig/out/v11 그림 NN - ….png   (글과 그림은 전부 지어낸 예시)
#   1 상세에 막 적기   2 토막 사이에 그림   3 키우는 중을 누르면   4 목차 — 장과 그룹   5 노션처럼 치기   6 켜고 끄는 것(글꼴 · 시간 · 요약 · 할 것들 · 아래 탭)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep101.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0].replace("v10.1 그림 {name}", "v11 그림 {name}"))
T_ = E_ + """ const P = (h, x) => E(h, '', {}, [], Object.assign({ s: 'plan' }, x || {})), D0 = Date.now(), A = { rain: { g: ['#3B4B66', '#93A4C4', 165], a: 'rain' }, letter: { g: ['#8E3B46', '#E9C7C2', 150], a: 'letter' }, lunch: { g: ['#B8793A', '#F0DDB8', 140], a: 'lunch' } }, T = L => ({ id: 'z' + U.uid(), t: 'th', lk: 'memo', bl: L.map(([t, d]) => ({ id: 'b' + U.uid(), type: 'p', runs: [{ t }], kn: D0 - (d || 0) * 36e5 })) }), ST_ = [{ id: '@top', t: '@', p: 'top' }, { id: '@state', t: '@', p: 'state' }], K = (h, k, L, its, x) => E(h, k, {}, (its || []).map(([t, im, txt]) => ({ t, fr: { F: [], p: '', n: 1 }, z: [{ id: '@t', t: '@', p: 't' }, ...(im ? [{ id: 'i' + U.uid(), t: 'img', im, cap: '', look: 'p' }] : []), ...(txt ? [{ id: 'p' + U.uid(), t: 'p', html: txt }] : [])] })), Object.assign({ fr: { F: [], n: 1 }, z: [...ST_, T(L)] }, x || {}));"""
IDEA = "(() => { " + T_ + """ return [P('우산을 돌려주지 않는 남자'), P('기억을 잃은 게 아니라 잃은 척하는 쪽', { tg: ['거짓말'] }), P('온실에서만 반말하는 사이', { im: 2 }), P('잘못 배달된 청첩장 두 장'),
  K('편지가 늘 한 화 늦게 도착한다', '엇갈림', [['독자가 먼저 알고, 받는 사람이 늦게 안다.', 30], ['늦는 까닭이 우연이면 세 번은 못 쓴다.', 5]], [['늦게 온 봉투', A.letter], ['누가 붙들고 있나', null, '집사. 나쁜 뜻이 아니라 겁이 나서.']], { im: 3 }), K('이혼 서류를 낸 날부터 남편이 일찍 들어온다', '계약', [['도장을 찍고 나서야 저녁을 같이 먹는다.', 60]], [['식탁', A.lunch]], { im: 3 }), K('계약서를 쓴 쪽이 먼저 어긴다', '계약', [['첫 조항이 ‘서로 손대지 않는다’라면.', 80]], [], { im: 2 }), K('이름을 부르지 않는 왕자', '말', [['모두를 직함으로 부르는 사람.', 90]], [], { im: 2 }), K('첫눈 오는 날의 파혼식', '계절', [['하객이 모두 와 버렸다.', 100]], [['눈길', A.rain]], { im: 1 }),
  K('겨울에만 여는 서점', '', [['다음 겨울에.', 200]], [], { s: 'hold' }), K('대공의 서른 번째 맞선', '', [['1화부터 도망.', 300]], [], { s: 'done' })]; })()"""
NOTE = "(() => { " + T_ + """ const b = (type, t, x) => Object.assign({ id: 'b' + U.uid(), type, runs: [{ t }] }, x || {}), R = r => ({ id: 'b' + U.uid(), type: 'p', runs: r }); return [E('치는 것', '', {}, [], { fr: { F: [], p: '', n: 1 }, z: [{ id: '@top', t: '@', p: 'top' }, { id: 'p1', t: 'p', sz: 'l', html: ['## 5화에서 할 것', '[x] 우산을 돌려주러 가기', '[] 못 돌려주고 오기', '---', '+ 비는 이미 그쳤다', '+ 아무도 말하지 않는다', '&gt; 왜 말하지 않나', '&quot; 아직 안 그쳤는데요.', '어깨가 **젖어 있다**', '***'].join('<br>') }] }),
  E('되는 것', '', {}, [], { fr: { F: [], p: '', n: 1 }, z: [{ id: '@top', t: '@', p: 'top' }, { id: 'p2', t: 'p', sz: 'l', bl: [b('h2', '5화에서 할 것'), b('check', '우산을 돌려주러 가기', { checked: true }), b('check', '못 돌려주고 오기'), b('hr', ''), b('bullet', '비는 이미 그쳤다'), b('bullet', '아무도 말하지 않는다'), b('toggle', '왜 말하지 않나'), b('quote', '아직 안 그쳤는데요.'), R([{ t: '어깨가 ' }, { t: '젖어 있다', b: true }]), b('hr', '', { dv: 'stars' })] }] })]; })()"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); fonts(ctx); page = ctx.new_page(); page.set_default_timeout(15000); page.on('pageerror', lambda e: print('ERR', e))
    page.goto(URL); page.wait_for_timeout(1800)
    if not FONTS: page.evaluate(STYLE)
    page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(900)
    page.evaluate("(() => { const s = document.createElement('style'); s.textContent = '.backdrop.bk-bd{align-items:flex-start!important}.dx.bk{height:868px!important;max-height:868px!important}'; document.head.appendChild(s); })()")
    W = page.evaluate; z = W("Canvas.curZone().id"); W(PIC); page.wait_for_timeout(300); quiet = lambda: W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')")
    OFF = (700, 1150); BK = [26, 8, 1374, 900]; K = page.keyboard
    lab = lambda p, r, dx, dy, t, **k: hole(p, r, k.pop('pad', 7), t=t, at=[(r[0] - p['reg'][0]) * p['f'] + dx, (r[1] - p['reg'][1]) * p['f'] + dy], **k)
    def book(tpl, name, js, opt='{}'):
        w = W("([z, t, n, s]) => Book.create(z, t, { open: false, name: n, ents: eval(s) })", [z, tpl, name, js]); page.wait_for_timeout(400); W("([w, o]) => { Book.open(w, eval('(' + o + ')')); }", [w, opt]); page.wait_for_timeout(1200); quiet(); page.mouse.move(*OFF); return w
    def shut(): W("Book.close()"); page.wait_for_timeout(350)
    RT = lambda s, n=0: W("([s, n]) => { const r = document.createRange(), e = document.querySelectorAll(s)[n]; r.selectNodeContents(e); const q = r.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }", [s, n])
    def memo():
        page.hover('.bv-ln:nth-child(1)'); page.click('.bv-ln:nth-child(1) .bv-p.lg'); page.wait_for_timeout(700)
        for i, t in enumerate(('비가 그친 뒤에도 남자는 우산을 접지 않는다.', '사실 그 우산은 처음부터 여자 것.', '돌려주면 만날 핑계가 없어지니까')): (K.press('Enter'), K.press('Enter')) if i else None; K.type(t)
        page.wait_for_timeout(900); quiet()

    # ---- 1 상세에 막 적기
    if want(1):
        book('idea', '구상 노트', IDEA, "{ view: 'plan' }"); memo(); page.hover('.bv-ln:nth-child(1)'); page.wait_for_timeout(200); lg, k2 = R(W, '.bv-ln.sel .bv-p.lg'), RT('.dx-pg.r .th-ed > .blk.kn .bt', 1); page.hover('.dx-pg.r .th-ed > .blk >> nth=2'); page.wait_for_timeout(300); W("(() => { const x = document.querySelector('.th-in'); if (x) x.style.display = 'none'; })()"); lk = R(W, '.dx-pg.r .th-lk'); p = part(page, BK, 1320)
        p['spots'] = [lab(p, lg, -190, 46, '① 줄 끝의 [상세]를 누르면'), lab(p, [k2[0] - 2, k2[1], k2[2], k2[3]], -2, 128, '② 빈 줄에서 Enter를 한 번 더 치면 새 토막', pad=6), hole(p, lk, 5, t='③ 모양은 여기서 골라요', at=[(lk[2] - BK[0]) * p['f'] - 246, (lk[1] - BK[1]) * p['f'] - 62])]
        step(page, W, '01 - 상세에 막 적기', 1, '[상세]를 누르면 커서가 바로 놓여요. 떠오르는 대로 쓰면 돼요', '이름을 안 지어도 돼요. 여기 적은 것이 그대로 그 아이디어의 첫 쪽이 돼요', [p], p['h']); shut()
    # ---- 2 토막 사이에 그림
    if want(2):
        book('idea', '구상 노트', IDEA, "{ view: 'plan' }"); memo(); pg = R(W, '.dx-pg.r'); g = [pg[0], pg[1] + 62, pg[2], pg[1] + 602]; r = R(W, '.dx-pg.r .th-ed > .blk.kn:not(.k0)'); page.mouse.move((r[0] + r[2]) / 2, r[1] + 4); page.mouse.move((r[0] + r[2]) / 2 + 3, r[1] + 6); page.wait_for_timeout(350); q = R(W, '.th-in'); a = part(page, g, 640, x=40, y=40, cap='토막 사이에 마우스를 올리면', nodim=1); a['spots'] = [hole(a, q, 8, t='＋를 눌러요', at=[(q[2] - g[0]) * a['f'] + 24, (q[1] - g[1]) * a['f'] - 8])]
        W("(() => { const e = Book.view.body.ents[0], i = e.z.findIndex(x => x.t === 'th'), B = Thread.blocksOf(e.z[i]), k = B.findIndex((b, j) => j && b.kn), g = e.z[i].id; const im = { g: ['#3B4B66', '#93A4C4', 165], a: 'rain' }; const A = Object.assign({}, e.z[i], { g, bl: B.slice(0, k) }), Z = Object.assign({}, e.z[i], { id: 'zz9', g, bl: B.slice(k) }); [A, Z].forEach(x => { x.html = Thread.flat(x.bl); }); e.z.splice(i, 1, A, { id: 'pic9', t: 'img', im, cap: '', look: 'p', ar: 3.7 }, Z); Thread.off(); BView.redraw(); })()"); page.wait_for_timeout(900); page.mouse.move(*OFF); W("document.activeElement.blur()"); page.wait_for_timeout(300)
        c = part(page, g, 640, x=720, y=40, cap='그 사이에 들어가요', nodim=1); step(page, W, '02 - 토막 사이에 그림', 2, '토막과 토막 사이에 그림 · 표 · 할 일을 끼울 수 있어요', '그림은 복사해서 Ctrl+V만 해도 쓰던 토막 바로 아래로 들어가요', [a, c], a['h'] + 40); shut()
    # ---- 3 키우는 중을 누르면
    if want(3):
        book('idea', '구상 노트', IDEA, "{ view: 'plan' }"); memo(); s = R(W, '.dx-pg.r .bk-st [data-s="ing"]'); pg = R(W, '.dx-pg.r'); g = [pg[0], pg[1], pg[2], pg[1] + 330]; a = part(page, g, 600, x=40, y=40, cap='적어 둠의 상세에서', nodim=1); a['spots'] = [lab(a, s, -40, 54, '[키우는 중]을 누르면', pad=5)]
        page.click('.dx-pg.r .bk-st [data-s="ing"]'); page.wait_for_timeout(700); page.click('.dx-pg.l [data-dadd], .dx-pg.r .bk-addit, .dx-rh .bk-itadd') if W("!!document.querySelector('.dx-pg.l [data-dadd], .dx-pg.r .bk-addit, .dx-rh .bk-itadd')") else None; page.wait_for_timeout(700); K.type('비 오는 날의 골목'); page.wait_for_timeout(500); W("document.activeElement.blur()"); quiet(); page.mouse.move(*OFF); page.wait_for_timeout(300); c = part(page, BK, 1320, x=40, y=a['h'] + 110, cap='그 아이디어가 책으로 펼쳐져요', nodim=1); l, r = R(W, '.dx-pg.l'), R(W, '.dx-pg.r')
        c['spots'] = [hole(c, [l[0] + 20, l[1] + 70, l[2] - 20, l[1] + 470], 0, t='적어 둔 것이 첫 쪽', at=[(l[0] - BK[0]) * c['f'] + 60, (l[1] - BK[1]) * c['f'] + 500]), hole(c, [r[0] + 20, r[1] + 10, r[2] - 20, r[1] + 470], 0, t='그 뒤로 그림 · 표 · 글을 놓은 장을 ＋로 붙여요', at=[(r[0] - BK[0]) * c['f'] + 40, (r[1] - BK[1]) * c['f'] + 500])]
        step(page, W, '03 - 키우는 중을 누르면', 3, '키우고 싶어지면 [키우는 중]. 그대로 두 쪽으로 펼쳐져요', '적어 둔 글은 어디로 옮겨도 그대로예요', [a, c], c['y'] + c['h']); shut()
    # ---- 4 목차
    if want(4):
        book('idea', '구상 노트', IDEA, '{}'); page.click('.dx-tabs [data-st="ing"]'); page.wait_for_timeout(1200); page.click('.tc-np'); K.type('아껴 둘 것'); K.press('Enter'); page.wait_for_timeout(700); quiet()
        CD = "(h) => { const r = [...document.querySelectorAll('.tc-c')].find(x => x.textContent.includes(h)).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }"; cr = W(CD, '편지가'); dst = R(W, '.dx-pg.r .tc-cs, .dx-pg.r .tc-g'); page.mouse.move(cr[0] + 60, cr[1] + 40); page.mouse.down(); page.mouse.move(cr[0] + 80, cr[1] + 60); page.mouse.move(dst[0] + 120, dst[1] + 60, steps=6); page.wait_for_timeout(300)
        tg, fl, gn, gh = R(W, '.bk-tg'), R(W, '.tc-fl .in'), W("(() => { const e = [...document.querySelectorAll('.dx-pg.l .tc-gn')].find(x => x.textContent); const r = e.getBoundingClientRect(); return [r.left, r.top, r.left + 90, r.bottom]; })()"), R(W, '.zb-ghost'); p = part(page, BK, 1320); f = p['f']
        p['spots'] = [hole(p, tg, 6, t='① 어느 책 어느 목록에나 있어요', at=[(tg[0] - BK[0]) * f + 2, (tg[1] - BK[1]) * f - 64]), hole(p, fl, 6, t='② 탭 하나가 한 장. ＋로 늘려요', at=[(fl[2] - BK[0]) * f + 26, (fl[1] - BK[1]) * f - 6]), lab(p, gn, 140, -10, '③ 장 안은 그룹으로', pad=5), hole(p, gh, 6, t='④ 카드를 끌어 옮겨요', at=[(gh[0] - BK[0]) * f + 20, (gh[3] - BK[1]) * f + 22])]
        step(page, W, '04 - 목차', 4, '[목차]에서 찾아서, 카드를 누르면 그 상세가 펴져요', '한 장에 욱여넣지 않아도 돼요. 장은 원하는 만큼 늘리고, 한 장은 아래로 굴러가요', [p], p['h']); page.mouse.up(); page.wait_for_timeout(200); shut()
    # ---- 5 노션처럼 치기
    if want(5):
        book('free', '작업 공책', NOTE, '{}'); W("Book.view.eid = Book.view.body.ents[0].id; BView.redraw && 0; Book.zMode(false)"); page.wait_for_timeout(700); quiet(); page.mouse.move(*OFF); bx = lambda: (lambda r: [r[0], r[1] + 62, r[2], r[1] + 560])(R(W, '.dx-pg.l')); a = part(page, bx(), 640, x=40, y=40, cap='이렇게 치면', nodim=1); W("Book.view.eid = Book.view.body.ents[1].id; Book.zMode(false)"); page.wait_for_timeout(1200); page.mouse.move(*OFF); c = part(page, bx(), 640, x=720, y=40, cap='치는 순간 이렇게', nodim=1)
        step(page, W, '05 - 노션처럼 치기', 5, '책의 글, 문서, 메모 어디서나 노션처럼 쳐요', '빈 줄에서 / 를 치면 넣을 수 있는 것이 다 나와요. 싫으면 바로 Ctrl+Z', [a, c], a['h'] + 40); shut()
    # ---- 6 켜고 끄는 것
    if want(6):
        book('idea', '구상 노트', IDEA, "{ view: 'plan' }"); memo(); pg = R(W, '.dx-pg.r'); look = lambda t: (page.hover('.dx-pg.r .th'), page.click('.dx-pg.r .th-lk'), page.wait_for_timeout(300), page.locator('body > .menu button', has_text=t).first.click() if t else None, page.wait_for_timeout(500))
        look('쪽지'); look('명조'); look(None); m = R(W, 'body > .menu'); lk = R(W, '.dx-pg.r .th-lk'); g = [pg[0], pg[1] + 60, pg[2], max(m[3] + 16, pg[1] + 600)]; a = part(page, g, 640, x=40, y=40, cap='타래의 글꼴과 적은 시간', nodim=1); K.press('Escape'); page.wait_for_timeout(200)
        a['spots'] = [lab(a, lk, -330, -62, '글 오른쪽 위의 이 단추를 누르면', pad=5)]
        look('막메모'); look('처음 그대로'); W("document.activeElement.blur()"); page.click('.dx-pg.r [data-sum="s"]'); page.wait_for_timeout(300); K.type('돌려주지 않는 것이 고백'); page.click('.dx-pg.r [data-sum="t"]'); page.wait_for_timeout(300); K.type('여자가 아는 날 정하기'); K.press('Enter'); page.wait_for_timeout(300); W("document.activeElement.blur()"); quiet(); page.mouse.move(*OFF); page.wait_for_timeout(300)
        sw = R(W, '.dx-pg.r .sm-tg'); c = part(page, g, 640, x=720, y=40, cap='한 줄 요약과 할 것들', nodim=1); c['spots'] = [lab(c, sw, -210, -106, '누르면 켜지고, 또 누르면 꺼져요', pad=5)]; shut()
        book('idea', '구상 노트', IDEA, '{}'); page.click('.dx-tabs [data-st="ing"]'); page.wait_for_timeout(900); page.click('.tc-np'); K.type('아껴 둘 것'); K.press('Enter'); page.wait_for_timeout(500); page.click('.tc-fl [data-fl="0"]'); page.wait_for_timeout(500); W("Toc.setHov(true)"); quiet(); page.mouse.move(*OFF); page.wait_for_timeout(500); bt = R(W, '.dx-turn'); mx = (bt[0] + bt[2]) / 2; h = [mx - 330, bt[1] - 74, mx + 330, bt[3] + 6]
        d = part(page, h, 640, x=40, y=a['h'] + 110, cap='목차 — 평소에는 쪽 넘기기', nodim=1); page.mouse.move((bt[0] + bt[2]) / 2, (bt[1] + bt[3]) / 2); page.wait_for_timeout(500); e = part(page, h, 640, x=720, y=a['h'] + 110, cap='마우스를 올리면 탭', nodim=1); W("Toc.setHov(false)"); quiet()
        step(page, W, '06 - 켜고 끄는 것', 6, '글꼴, 적은 시간, 요약, 할 것들, 아래 탭은 골라서 켜고 꺼요', '꺼도 적어 둔 것은 지워지지 않아요. 아래 탭은 톱니 › 라벨 · 페이지 표시에서 골라요', [a, c, d, e], d['y'] + d['h']); shut()
    b.close()
