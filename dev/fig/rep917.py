# 영상함 그림 도구(dev/fig) — v9.17 보고 그림(작가 12/27 15:51의 것: 줄 사이 빈칸 · 길게 쓰기 · 어디에 둘까 · 투명 스크롤 · 태그 우클릭). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep917.py [번호 …] → /tmp/vbox-fig/out/v9.17 그림 NN - ….png   (글과 그림은 전부 지어낸 예시)
#   1 줄 사이 빈칸   2 길게 쓰기   3 어디에 둘까   4 투명 스크롤   5 태그 우클릭   (목록은 미리 보기 그림 넷 — 12/27 15:33에 보냄)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT_ = os.path.dirname(os.path.dirname(HERE))
exec(open(os.path.join(HERE, 'rep916.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.17 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
RN = lambda W, sel, n: W("([s, n]) => { const r = document.querySelectorAll(s)[n].getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }", [sel, n])
SEEDS = """(() => { let n = 0; const P = (h, x) => Object.assign({ id: 's' + (++n), h, s: 'plan', f: {}, its: [] }, x || {}), E = (h, f, its, x) => Object.assign({ id: 's' + (++n), h, k: '소재', f, its: (its || []).map((t, i) => ({ id: 's' + n + 'i' + i, t, f: {} })) }, x || {});
  return [E('편지가 늘 한 화 늦게 도착한다', { mean: '독자가 먼저 안다.' }, ['누군가의 손이라면']), P('봄까지만 함께 살기로 했다', { tg: ['계약결혼'], im: 3 }), P('원수의 집에 가정교사로 들어간다', { tg: ['계약결혼'] }), P('온실에서만 반말하는 사이', { br: 1, tg: ['비밀'], im: 2 }), P('잘못 배달된 청첩장 두 장'), P('죽은 줄 알았던 약혼자가 조문객으로 온다', { tg: ['엇갈림'] })]; })()"""
LONG = ['비가 그친 뒤에도 우산을 접지 않는 사람을 보았다.', '', '왜 접지 않느냐고 물으면, 아직 돌려주지 못해서라고 대답할 것 같은 얼굴이었다. 처음에는 짝사랑이라고 생각했다. 그런데 며칠을 더 생각해 보니 이건 기다림에 관한 이야기다. 돌려주면 끝나는 사이라서, 돌려주지 않는 쪽을 고른 사람.', '',
        '여자는 우산을 잃어버린 줄 안다. 남자는 그 우산을 들고 매일 같은 정류장에 선다. 비가 오지 않는 날에도 들고 있으니 사람들이 웃는다. 여자만 웃지 않는다. 자기 우산인 줄 모르면서, 손잡이에 감긴 파란 끈을 자꾸 본다.', '',
        '끈은 여자가 감은 것이다. 비 오는 날 손이 미끄러진다고 감아 두었던 것. 그걸 알아보는 순간이 이 이야기의 한가운데여야 한다.', '', '고백은 마지막에 우산으로 한다. “이제 돌려드려도 될까요.” 여자가 대답 대신 우산을 편다. 비는 오지 않는다.']
HT = lambda: '<br>'.join(LONG)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page(); page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); page.evaluate(STYLE); page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(900)
    page.evaluate("(() => { const s = document.createElement('style'); s.textContent = '.backdrop.bk-bd{align-items:flex-start!important}.dx.bk{height:868px!important;max-height:868px!important}'; document.head.appendChild(s); })()")
    W = page.evaluate; z = W("Canvas.curZone().id"); quiet = lambda: W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')")
    def seeds(name, view='plan'):
        w = W("([z, n, s]) => Book.create(z, 'idea', { open: false, name: n, ents: eval(s) })", [z, name, SEEDS]); page.wait_for_timeout(400); W("([w, v]) => { Book.open(w, v ? { view: v } : {}); }", [w, view]); page.wait_for_timeout(800); quiet(); return w
    def two(a, c, capa, capb, ra, rb, w1=640):
        ka, kb = w1 / (ra[2] - ra[0]), w1 / (rb[2] - rb[0]); H = max((ra[3] - ra[1]) * ka, (rb[3] - rb[1]) * kb)
        p = W(STAGE, [[{'src': a, 'x': 40, 'y': 34, 'w': w1, 'cap': capa}, {'src': c, 'x': 720, 'y': 34, 'w': w1, 'cap': capb}], 1400, 34 + 30 + H + 40]); return p, ka, kb
    at = lambda p, r, k, x, y: (p[0] + (x - r[0]) * k, p[1] + (y - r[1]) * k)
    done = lambda: (W("document.getElementById('fig-stage') && document.getElementById('fig-stage').remove(); Book.close()"), page.wait_for_timeout(300))
    ln = lambda h: f".bv-ln:nth-child({W('(h) => [...document.querySelectorAll(`.bv-lines > li`)].findIndex(l => l.querySelector(`.bv-t`) && l.querySelector(`.bv-t`).value === h) + 1', h)})"

    # ---- 1 줄 사이 빈칸
    if want(1):
        seeds('소재 창고'); page.click('.bv-ln.new .bv-t'); page.keyboard.press('Enter'); page.wait_for_timeout(200); pg = R(W, '.dx-pg.l'); nw = R(W, '.bv-ln.new'); r1 = [pg[0] + 8, pg[1] + 6, pg[2] - 6, nw[3] + 122]; a = cut(page, r1); 
        gl = W("[...document.querySelectorAll('.bv-ln.gap')].map(x => { const r = x.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")
        page.keyboard.type('우산을 돌려주지 않는 사람 #짝사랑'); page.keyboard.press('Enter'); page.wait_for_timeout(200); page.click('.bv-ln.gap .bv-t'); page.wait_for_timeout(200); quiet(); page.hover('.bv-ln.gap'); page.wait_for_timeout(150); c = cut(page, r1); g2 = R(W, '.bv-ln.gap'); x2 = R(W, '.bv-ln.gap .bv-x')
        p, ka, kb = two(a, c, '빈 줄에서 Enter를 누르면', '빈칸을 누르면', r1, r1)
        m1, m2, m3, m4 = at(p[0], r1, ka, gl[-1][0] + 60, (gl[-1][1] + gl[-1][3]) / 2), at(p[0], r1, ka, nw[0] + 258, mid(nw)[1]), at(p[1], r1, kb, g2[0] + 60, mid(g2)[1]), at(p[1], r1, kb, x2[0] - 14, mid(x2)[1])
        shot(page, W, '01 - 줄 사이 빈칸', [0, 0, 1400, max(p[0][3], p[1][3]) + 26], [(1, *m1), (2, *m2), (3, *m3), (4, *m4)],
             ['<b>빈 줄에서 Enter</b> — 그 줄이 빈칸으로 남아요(구분선 없이 자리만). 두 번 누르면 두 칸', '<b>이어서 쓰면 돼요</b> — 빈칸은 씨앗이나 퀘스트로 세지 않아요. 붙여넣은 글의 빈 줄도 빈칸이 돼요',
              '<b>빈칸을 누르면 거기에 써요</b> — 줄과 줄 사이에 하나 끼워 넣을 때도 이 자리', '<b>× 나 Backspace</b>로 없애요. 줄을 끌면 빈칸을 넘어 옮겨 가고, 지운 줄의 빈칸은 아래 줄이 이어받아요'])
        done()

    # ---- 2 길게 쓰기   3 어디에 둘까
    if want(2, 3):
        seeds('소재 창고'); page.click('.bv-ln.new .bv-lgb'); page.wait_for_timeout(300)
        for i, t in enumerate(LONG):
            if i: page.keyboard.press('Enter')
            if t: page.keyboard.insert_text(t)
        page.wait_for_timeout(300); W("(() => { const p = document.querySelector('.bv-lgp'); p.scrollTop = 0; getSelection().removeAllRanges(); })()"); page.wait_for_timeout(200); quiet(); page.mouse.move(700, 1150); page.wait_for_timeout(150)
        if want(2):
            nb, sl, pr, rt, plc = R(W, '.bv-ln.new .bv-lgb'), R(W, '.bv-ln.sel'), R(W, '.dx-pg.r .bv-lgp'), R(W, '.bv-md.rt'), R(W, '[data-place]'); lgn = R(W, '.bv-ln.sel .bv-p.lg')
            shot(page, W, '02 - 바로 길게 쓰기', [26, 8, 1374, 900], [(1, nb[0] - 14, mid(nb)[1]), (2, pr[0] + 330, pr[1] + 179), (3, lgn[0] - 14, mid(lgn)[1]), (4, rt[0] - 16, mid(rt)[1]), (5, plc[2] + 16, plc[1] - 6)],
                 ['<b>[길게]</b>를 누르면 오른쪽이 넓은 종이가 돼요', '<b>생각나는 대로 길게</b> — 저절로 저장돼요. 길어지면 막대 없이 굴러가고 끝만 흐려져요(투명 스크롤). 글자를 긁으면 굵게 · 형광펜', '<b>왼쪽에 한 줄이 생겨요</b> — 제목을 비워 두면 첫 문장이 이름이 되고, 옆의 숫자를 누르면 다시 그 종이로',
                  '<b>끌림 | 길게 쓰기</b> — 오른쪽 쪽을 오가요', '<b>[어디에 둘까]</b> — 자리는 다 쓰고 나서 정해요(그림 03)'])
        if want(3):
            page.click('[data-place]'); page.wait_for_timeout(500); page.locator('.bv-plc .p-pg.l .p-in').nth(2).hover(); page.wait_for_timeout(250); D = R(W, '.bv-pld'); w_, bk = R(W, '.bv-plc .p-top'), RN(W, '.bv-plc .p-pg.l .p-in', 2); tx = R(W, '.bv-plc .p-pg.r .p-bx.tx'); it = R(W, '.bv-plc .p-its button')
            shot(page, W, '03 - 어디에 둘까', [D[0] - 34, D[1] - 30, D[2] + 34, D[3] + 26], [(1, w_[0] - 14, w_[1] + 17), (2, bk[2] + 2, mid(bk)[1]), (3, tx[0] + 8, tx[3] + 3), (4, it[2] + 16, mid(it)[1])],
                 ['<b>어느 쪽에</b> — 이 씨앗, 새 씨앗, 이미 있는 다른 씨앗. 많으면 위에서 찾아요', '<b>사이의 줄을 누르면 거기에</b> — 오른쪽의 작은 책은 그 쪽에 지금 놓여 있는 차례 그대로예요', '<b>글 칸을 누르면 그 글에 이어서</b>', '<b>오른쪽 쪽이면</b> 새 가지로, 또는 있는 가지에. 글을 긁어 고른 채로 [어디에 둘까]를 누르면 고른 부분만 옮겨 가요'])
            page.keyboard.press('Escape'); page.wait_for_timeout(300)
        done()

    # ---- 4 투명 스크롤
    if want(4):
        w = seeds('소재 창고', ''); W("(h) => { const e = Book.view.body.ents[0]; e.z = [{ id: '@top', t: '@', p: 'top' }, { id: '@state', t: '@', p: 'state' }, { id: 'f:mean', t: 'f', f: 'mean' }, { id: 'zp', t: 'p', html: h, sc: 'm' }, { id: 'f:snag', t: 'f', f: 'snag' }, { id: 'f:todo', t: 'f', f: 'todo' }, { id: '@list', t: '@', p: 'list' }]; Book.zMode(false); }", HT()); page.wait_for_timeout(400); W("document.activeElement && document.activeElement.blur()"); quiet()
        W("document.querySelector('.zb-p > .zsc').scrollTop = 0"); page.wait_for_timeout(200); pg = R(W, '.dx-pg.l'); r1 = [pg[0] + 6, pg[1] + 4, pg[2] - 4, pg[1] + 660]; page.mouse.move(700, 1150); a = cut(page, r1); z1 = R(W, '.zb-p')
        page.click('.bk-zed'); page.wait_for_timeout(350); page.click('.zb-p .tx', position={'x': 60, 'y': 14}); page.wait_for_timeout(300); W("getSelection().removeAllRanges()"); pg2 = R(W, '.dx-pg.l'); r2 = [pg2[0] + 6, pg2[1] + 4, pg2[2] - 4, pg2[1] + 660 if pg2[3] > pg2[1] + 660 else pg2[3]]; page.mouse.move(700, 1150); page.wait_for_timeout(150); c = cut(page, r2); bt = R(W, '.zb-tools [data-zo="sc"]')
        p, ka, kb = two(a, c, '평소', '편집', r1, r2); m1, m2, m3 = at(p[0], r1, ka, z1[2] - 60, z1[1] + 90), at(p[0], r1, ka, z1[2] - 26, z1[3] - 12), at(p[1], r2, kb, mid(bt)[0], bt[1] - 14)
        shot(page, W, '04 - 투명 스크롤', [0, 0, 1400, max(p[0][3], p[1][3]) + 26], [(1, *m1), (2, *m2), (3, *m3)],
             ['<b>긴 글이 정한 높이 안에서 굴러가요</b> — 막대는 없고, 아래의 다른 칸이 밀려나지 않아요', '<b>아래에 더 있으면</b> 끝이 흐려지고 작은 꺾쇠가 보여요', '<b>[편집]에서 글을 누르고 [투명 스크롤]</b> — 누를 때마다 보통 · 높게 · 낮게 · 끄기. 틀에 있던 글 칸(걸리는 것 …)에도 돼요. 600자가 넘는 글을 [어디에 둘까]로 놓으면 처음부터 켜져 있어요'])
        done()

    # ---- 5 태그 우클릭
    if want(5):
        seeds('소재 창고', 'list'); page.click('.bv-tf .bv-tg', button='right'); page.wait_for_timeout(350); pg = R(W, '.dx-pg.l'); r1 = [pg[0] + 6, pg[1] + 4, pg[2] - 4, pg[1] + 430]; a = cut(page, r1); mn = R(W, 'body > .menu'); page.click('body > .menu button:has-text("이름 바꾸기")'); page.wait_for_timeout(250); page.keyboard.type('계약'); page.keyboard.press('Enter'); page.wait_for_timeout(400); page.mouse.move(700, 1150); W("(() => { const t = document.querySelector('#toast'), S = (k, v) => t.style.setProperty(k, v, 'important'); S('display', 'flex'); S('left', '%dpx'); S('right', 'auto'); S('bottom', 'auto'); S('top', '%dpx'); S('transform', 'none'); S('opacity', '1'); S('z-index', '9999'); })()" % (pg[0] + 62, pg[1] + 368)); page.wait_for_timeout(250); c = cut(page, r1); t2 = R(W, '.bv-tf .bv-tg'); t3 = R(W, '#toast'); W("document.querySelector('#toast').style.setProperty('display', 'none', 'important')")
        p, ka, kb = two(a, c, '태그를 우클릭하면', '이름을 바꾸면', r1, r1); m1, m2, m3 = at(p[0], r1, ka, mn[2] + 14, mn[1] + 30), at(p[1], r1, kb, t2[2] + 4, t2[1] - 6), at(p[1], r1, kb, t3[2] - 2, t3[1] - 4)
        shot(page, W, '05 - 태그 우클릭', [0, 0, 1400, max(p[0][3], p[1][3]) + 26], [(1, *m1), (2, *m2), (3, *m3)],
             ['<b>이름 바꾸기 · 이 태그 지우기</b> — 위의 거르기 줄, 줄 끝의 태그, 펼친 쪽의 태그 어디서나. 손가락은 길게 눌러요', '<b>이 책 안의 그 태그가 모두 바뀌어요</b> — 이미 있는 이름으로 바꾸면 하나로 합쳐져요', '<b>[되돌리기]</b> — 지운 것도 되돌아와요. 한 곳에서만 떼려면 줄의 태그를 우클릭해 [여기서만 떼기]'])
        done()
    b.close()
