# 영상함 그림 도구(dev/fig) — v11.1 보고 그림(단추 아래에 펼쳐서 고르기 · 테이프 색과 의뢰 카드 테두리 · 스티커 단추 둘 · 미뤄 둔 ‘책에 담기’). ‘따라 하기’ 꼴 그대로 — 한 그림에 할 일 하나 · 큰 글씨 한 줄 · 누를 곳만.
# 쓰는 법(cd dev/fig): FONTS=… python3 rep111.py [번호 …] → /tmp/vbox-fig/out/v11.1 그림 NN - ….png   (글과 그림은 전부 지어낸 예시)
#   7 단추 아래에 펼쳐서 고르기   8 테이프 색 · 의뢰 카드 테두리   9 스티커 단추 둘   10 책에 담기     (번호는 v11의 1~6에 이어서 — 검수를 한 번에 하실 때 쓰는 차례)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep110.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0].replace("v11 그림 {name}", "v11.1 그림 {name}"))
SHOTS = """async () => { const I = window.__im, L = []; const D = [['#3B4B66', '#93A4C4'], ['#8E3B46', '#E9C7C2'], ['#B8793A', '#F0DDB8'], ['#33583F', '#CBDDBE'], ['#5B5470', '#CFC8E0']]; for (let i = 0; i < 5; i++) { const c = document.createElement('canvas'); c.width = 900; c.height = 600; const g = c.getContext('2d'), a = g.createLinearGradient(0, 0, 300, 600); a.addColorStop(0, D[i][0]); a.addColorStop(1, D[i][1]); g.fillStyle = a; g.fillRect(0, 0, 900, 600); g.fillStyle = 'rgba(255,255,255,.86)'; g.strokeStyle = 'rgba(255,255,255,.86)'; g.lineWidth = 10; g.lineCap = 'round'; if (i === 0) { g.beginPath(); g.arc(450, 290, 150, Math.PI, 0); g.fill(); g.beginPath(); g.moveTo(450, 290); g.lineTo(450, 460); g.arc(420, 460, 30, 0, Math.PI); g.stroke(); } else if (i === 1) { g.fillRect(280, 200, 340, 210); g.strokeStyle = D[i][0]; g.beginPath(); g.moveTo(285, 205); g.lineTo(450, 330); g.lineTo(615, 205); g.stroke(); } else if (i === 2) { g.fillRect(230, 230, 190, 150); g.fillRect(480, 230, 190, 150); } else if (i === 3) { g.beginPath(); g.arc(450, 300, 110, 0, 7); g.fill(); } else { g.fillRect(330, 150, 240, 320); } L.push(await new Promise(r => c.toBlob(b => r(new File([b], `scene${i + 1}.png`, { type: 'image/png' })), 'image/png'))); } window.__files = L; return L.length; }"""
DECO = "(() => { " + T_ + """ return [E('우산을 돌려주지 않는 남자', '', {}, [{ t: '이번 주에 할 것', fr: { F: [], p: '', n: 1 }, z: [{ id: '@t', t: '@', p: 't' }, { id: 'q1', t: 'quest', title: '우산을 돌려주러 가기', state: 'ing', who: '여자', due: '금요일까지', lv: '3', reward: '이름을 한 번 불러 준다', fail: '계약이 한 달 는다', st: [{ id: 's1', s: 'b:s-done', x: .84, y: .6, z: 92, r: -9, c: '#B4523F' }] }, { id: 'c1', t: 'check', title: '그전에', items: [{ t: '우산 살 고치기', on: 1 }, { t: '끈 다시 감기' }] }] }],
  { fr: { F: [], p: '', n: 1 }, z: [{ id: '@top', t: '@', p: 'top' }, { id: 'p1', t: 'p', html: '비가 그친 뒤에도 남자는 우산을 접지 않는다. 여자가 묻는다. 왜 안 접어요?' }, { id: 'i1', t: 'img', im: A.rain, cap: '아직 안 그쳤는데요', look: 'r', tilt: 'l', w: 'half', ar: 1.34 }, { id: 'n1', t: 'note', html: '봄까지만 빌리는 걸로.<br>그 뒤는 내가 정한다.', tone: 'y', tape: 1, tilt: 'r', w: 'half' }, { id: 'p2', t: 'p', html: '여자가 손바닥을 내민다. 빗방울은 하나도 떨어지지 않는다. 돌려주면 끝나는 사이라서, 남자는 돌려주는 날을 하루씩 미룬다.' }] })]; })()"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); fonts(ctx); page = ctx.new_page(); page.set_default_timeout(15000); page.on('pageerror', lambda e: print('ERR', e))
    page.goto(URL); page.wait_for_timeout(1800)
    if not FONTS: page.evaluate(STYLE)
    page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(900)
    page.evaluate("(() => { const s = document.createElement('style'); s.textContent = '.backdrop.bk-bd{align-items:flex-start!important}.dx.bk{height:868px!important;max-height:868px!important}'; document.head.appendChild(s); })()")
    W = page.evaluate; z = W("Canvas.curZone().id"); W(PIC); page.wait_for_timeout(300); quiet = lambda: W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')")
    OFF = (700, 1150); K = page.keyboard
    lab = lambda p, r, dx, dy, t, **k: hole(p, r, k.pop('pad', 7), t=t, at=[(r[0] - p['reg'][0]) * p['f'] + dx, (r[1] - p['reg'][1]) * p['f'] + dy], **k)
    ZB = lambda i: f'.dx-pg .zb-flow > .zb[data-zid="{i}"]'
    def book(): w = W("([z, s]) => Book.create(z, 'free', { open: false, name: '작업 공책', ents: eval(s) })", [z, DECO]); page.wait_for_timeout(400); W("(w) => Book.open(w)", w); page.wait_for_timeout(1000); quiet(); page.click('.bk-zed'); page.wait_for_timeout(500)
    def sel(i): r = R(W, ZB(i)); page.mouse.click(r[2] - 14, min(r[1] + 50, r[3] - 8)); page.wait_for_timeout(350)
    def tool(a): page.click(f'.zb.sel .zb-tools [data-zo="{a}"]'); page.wait_for_timeout(350)
    def pk(v): page.click(f'.zb-pick [data-zc="{v}"]'); page.wait_for_timeout(300)
    def off(): page.mouse.move(*OFF); page.wait_for_timeout(250); quiet()
    def shut(): W("Book.close()"); page.wait_for_timeout(350)

    # ---- 7 단추 아래에 펼쳐서 고르기
    if want(7):
        book(); sel('i1'); tool('look'); off(); pg = R(W, '.dx-pg.l'); g = [pg[0], pg[1] + 116, pg[2], pg[1] + 640]; a = part(page, g, 640, x=40, y=40, cap='그림을 누르고 모양 단추를 누르면', nodim=1); bt, pn = R(W, '.zb-tools [data-zo="look"]'), R(W, '.zb-pick')
        a['spots'] = [lab(a, bt, -100, -62, '① 누를 때마다 다음 모양', pad=5), lab(a, pn, 214, 198, '② 여기서 바로 골라도 돼요', pad=4)]; page.mouse.click(300, 860); page.wait_for_timeout(300)
        sel('n1'); tool('tone'); pk('tone:b'); off(); c = part(page, g, 640, x=720, y=40, cap='쪽지 색, 기울이기, 글자 크기도 같아요', nodim=1)
        step(page, W, '07 - 단추 아래에 펼쳐서 고르기', 7, '누를 때마다 바뀌고, 그 아래에 고를 것이 다 펼쳐져요', '책에서 [편집]을 켜고 그림이나 쪽지를 누르면 단추 줄이 떠요. 딴 데를 누르면 접혀요', [a, c], a['h'] + 40); shut()
    # ---- 8 테이프 색 · 의뢰 카드
    if want(8):
        book(); sel('i1'); tool('look'); pk('look:f'); tool('tape'); pk('tape:#E8A3ABB3'); pk('tape:~'); page.fill('.pick .pk-hex', '#D77A8A'); page.fill('.pick .pk-pct', '55%'); K.press('Tab'); page.wait_for_timeout(200); page.evaluate("document.activeElement.blur()"); off(); pg = R(W, '.dx-pg.l'); pr = R(W, '.pick'); g = [pg[0], pg[1] + 116, pr[2] + 16, max(pr[3] + 14, pg[1] + 640)]; f = 780 / (g[2] - g[0]); a = part(page, g, 780, x=40, y=40, cap='테이프 — 색을 고르거나 [직접]에서 만들기', nodim=1); al, pn = R(W, '.pick .pk-al'), R(W, '.zb-pick [data-zc="tape:~"]')
        a['spots'] = [lab(a, pn, -70, -118, '① [직접]을 누르면', pad=3), lab(a, al, 70, -108, '② 이 줄이 투명도', pad=6)]; page.click('.pick .pk-ok'); page.wait_for_timeout(300); page.mouse.click(300, 860); page.wait_for_timeout(300)
        sel('q1'); tool('qb'); off(); q, tb = R(W, ZB('q1')), R(W, '.zb-tools'); g2 = [q[0] - 34, tb[1] - 12, q[2] + 30, q[3] + 22]; c = part(page, g2, 500, x=860, y=40, cap='의뢰 카드 — 각지게, 둥글게, 두 줄', nodim=1)
        step(page, W, '08 - 테이프 색과 의뢰 카드 테두리', 8, '테이프는 색과 투명도까지, 의뢰 카드는 둥글게도 돼요', '껐다 켜도 고른 색은 남아 있어요', [a, c], a['h'] + 40); shut()
    # ---- 9 스티커 단추 둘
    if want(9):
        book(); r = R(W, '.dx-pg.r .zs'); page.mouse.click((r[0] + r[2]) / 2, (r[1] + r[3]) / 2); page.wait_for_timeout(350); off(); q, tb = R(W, ZB('q1')), R(W, '.zs-tools'); mk = R(W, '.zs-tools [data-zso="make"]'); g = [q[0] - 24, q[1] - 74, max(q[2], tb[2]) + 20, q[3] + 24]; a = part(page, g, 500, x=40, y=40, cap='붙여 둔 도장을 누르고', nodim=1); a['spots'] = [lab(a, mk, -66, -66, '[고치기]', pad=5)]
        page.click('.zs-tools [data-zso="make"]'); page.wait_for_timeout(700); page.click('.zs-texts [data-ti="0"]'); page.fill('.zs-text', '금요일'); page.wait_for_timeout(250); page.evaluate("document.activeElement.blur()"); off(); d = R(W, '.dlg.zs-mkd'); ok, nw = R(W, '.zs-mkd .dlg-ft .primary'), R(W, '.zs-mkd .dlg-ft button:nth-last-child(2)')
        c = part(page, [d[0], d[1], d[2], d[3]], 780, x=580, y=40, cap='고친 뒤에', nodim=1); c['spots'] = [lab(c, ok, -160, -62, '있는 것만 바꾸기', pad=5), lab(c, nw, -270, -62, '서랍에 새로 하나', pad=5)]
        step(page, W, '09 - 스티커 단추 둘', 9, '있는 스티커를 고칠 때는 [편집]과 [내 스티커에 저장]이 따로예요', '쪽에서 열면 붙여 둔 그 한 장만, 서랍에서 열면 그 스티커가 바뀌어요', [a, c], c['h'] + 40); page.click('.zs-mkd .dlg-ft button:has-text("취소")'); page.wait_for_timeout(300); shut()
    # ---- 10 책에 담기(v9.9 — 작가 12/26 ‘뭔지 나중에 다시 알려주세요’ → 한 장으로)
    if want(10):
        R99 = open(os.path.join(HERE, 'rep99.py'), encoding='utf-8').read(); W("App.setSpace('input')"); page.wait_for_timeout(700); z2 = W("Canvas.curZone().id")
        sid = W("(z) => Shots.create(z, { x: 40, y: 50 }, { name: '비 오는 날 장면' })", z2); page.wait_for_timeout(500); W(SHOTS); W("(wid) => Shots.addFiles(wid, window.__files)", sid); page.wait_for_timeout(3500); quiet()
        mag = W("([z]) => Book.create(z, 'mag', { open: false, name: '비의 문법', ents: [] })", [z2]); page.wait_for_timeout(300); W("Shots.close()"); page.wait_for_timeout(300); W("async (a) => { const B = await Shots.load(a), P = B.pages; Object.assign(P[0], { t: '우산을 접지 않는다', y: '비가 그쳤는데 접지 않으니, 말이 없어도 고백으로 읽힌다.', u: '계약 연애의 마지막 날에.' }); Object.assign(P[1], { t: '늦게 온 편지', y: '독자가 먼저 안다.' }); Shots.save(a); }", sid); page.wait_for_timeout(1500); W("(a) => void Shots.open(a)", sid); page.wait_for_timeout(1300)
        page.click('.sx-strip .sx-th:nth-child(1)'); page.keyboard.down('Shift'); page.click('.sx-strip .sx-th:nth-child(2)'); page.keyboard.up('Shift'); page.wait_for_timeout(700); quiet(); page.mouse.move(*OFF); page.wait_for_timeout(200)
        tr, bk = R(W, '.sx-tray'), R(W, '.sx-act[data-a="book"]'); sx = R(W, '.sx'); g = [sx[0], max(sx[1], tr[1] - 330), sx[2], min(sx[3], tr[3] + 10)]; a = part(page, g, 760, x=40, y=40, cap='모아 둔 장면을 고르면 아래에 카드가 떠요', nodim=1); a['spots'] = [lab(a, bk, -160, -62, '맨 끝의 [책에 담기]', pad=4)]
        page.click('.sx-act[data-a="book"]'); page.wait_for_timeout(700); page.click(f'.bk-tkb[data-w="{mag}"]'); page.wait_for_timeout(600); W("(() => { [...document.querySelectorAll('body > .menu > button')].find(b => b.textContent.includes('장마다 하나')).click(); })()"); page.wait_for_timeout(1300)
        W("Shots.close()"); page.wait_for_timeout(400); W("(w) => Book.open(w)", mag); page.wait_for_timeout(1300); quiet(); page.mouse.move(*OFF); page.wait_for_timeout(200); print(W("Book.view.body.ents.map(e => [e.h, e.its.length, e.its[0] && e.its[0].im ? Object.keys(e.its[0].im).join() : ''])"))   # 정말 담긴 그대로
        bx = R(W, '.dx-book'); c = part(page, [bx[0], bx[1], bx[2], bx[1] + 760], 500, x=860, y=40, cap='그 장면이 책의 한 장으로', nodim=1)
        step(page, W, '10 - 책에 담기', 10, '영상과 만화에서 모아 둔 장면을, 책의 한 장으로 옮겨 담는 단추예요', '글은 베껴 담으니, 책에서 고쳐도 모아 둔 장면은 그대로예요', [a, c], a['h'] + 40)
    b.close()
