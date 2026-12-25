# 영상함 그림 도구(dev/fig) — v9.12 보고 그림(책 다듬기 1단계: 반쪽 폭). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep912.py [번호 …] → /tmp/vbox-fig/out/v9.12 그림 NN - ….png   (책 속 글은 전부 지어낸 예시)
#   1 끌어 놓기 — 놓일 자리 표시(끄는 동안 조각은 제자리)   2 남은 자리 채우기(혼자 선 반쪽 옆의 ＋ 칸)   3 무늬 칸(무늬 여섯 · 색 · 높이)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep911.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep911의 도구(shot · box · selz · add …)
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.12 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
ZR_ = lambda W, zid: RJ(W, "(id) => [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id)", zid)
N = "(id, html, half) => Object.assign({ id, t: 'note', html, tone: 'y', tape: 1, tilt: 'l' }, half ? { w: 'half' } : {})"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('input')"); page.wait_for_timeout(900)
    z = W("Canvas.curZone().id"); w = W("(z) => Book.create(z, 'mag', { open: false, name: '손끝 수첩' })", z); page.wait_for_timeout(500)
    W("(w) => Book.open(w)", w); page.wait_for_timeout(800); page.click('.bk-fillsmp'); page.wait_for_timeout(900)
    page.click('.bk-zed'); page.wait_for_timeout(500); selz(page, 'l', 'f:say'); add(page, 'gap'); page.wait_for_timeout(300); W("(w) => Book.flush(w)", w); page.wait_for_timeout(300)   # 한 번 손대어 쪽을 조각으로 굳힘
    def lay(js, lead=True):   # 왼쪽 쪽의 조각 줄을 갈아 끼움(이름 줄 · 리드만 남기고 예시 조각을)
        W("""async ([w, js, lead]) => { const b = await Book.load(w), e = b.ents[0], keep = e.z.filter(x => x.id === '@top' || (lead && x.id === 'f:mean')); const N = """ + N + """; e.z = keep.concat((new Function('N', 'return ' + js))(N)); e.zx = ['f:body2', 'f:say'].concat(lead ? [] : ['f:mean']); Book.close(); await Book.flush(w); Book.open(w); }""", [w, js, lead]); page.wait_for_timeout(1000)
        page.click('.bk-zed'); page.wait_for_timeout(500)
    def pgl(last, pad=10):   # 왼쪽 쪽 — 마지막 조각 아래까지만(빈 종이는 잘라 냄)
        r = R(W, '.dx-pg.l'); return [r[0] - pad, r[1] - pad, r[2] + pad, min(r[3] + pad, ZR_(W, last)[3] + 64)]

    # ---- 1 끌어 놓기 — 놓일 자리 표시
    if want(1):
        lay("[N('a1', '손이 먼저 나가는 장면', 0), N('a2', '말 대신 건네는 물건', 1), N('a3', '눈을 피하는 쪽이 진다', 1), { id: 'p1', t: 'p', html: '반쪽 폭 둘은 나란히 선다. 그 위로 다른 조각을 끌고 가도 이제 아무것도 움직이지 않는다.' }]")
        selz(page, 'l', 'a1'); g = R(W, '.zb.sel > .zb-grip'); r2 = ZR_(W, 'a3')
        page.mouse.move(mid(g)[0], mid(g)[1]); page.mouse.down(); page.mouse.move(mid(g)[0] + 30, mid(g)[1] + 14, steps=3)
        page.mouse.move(mid(r2)[0] - 40, r2[3] - 8, steps=8); page.wait_for_timeout(200)
        gh = R(W, '.zb-ghost'); mk = R(W, '.zb-drop'); me = ZR_(W, 'a1')
        l2 = ZR_(W, 'a2')
        shot(page, W, '01 - 끌어 놓기 표시', pgl('p1'),
             [(1, gh[2] + 16, mid(gh)[1]), (2, (l2[2] + r2[0]) / 2, mk[1] - 26), (3, me[0] + 30, me[1] - 4), (4, mid(r2)[0] + 70, r2[1] - 4)],
             ['<b>손을 따라오는 이름표</b> — 지금 끄는 조각의 이름. 퀘스트 · 장면 묶음에서 끌 때와 같은 모양이에요',
              '<b>놓일 자리</b> — 포인트 색 줄. 줄과 줄 사이에만 나타나고, 조각을 밀어내지 않아요(전에는 이 줄이 끼어들면서 반쪽 둘을 갈라놓아 화면이 떨렸어요)',
              '<b>끄는 조각</b>은 놓을 때까지 제자리에 흐리게 남아요',
              '<b>나란한 반쪽 둘</b> — 그 위로 지나가도 그대로. 반쪽 조각을 끌 때는 반쪽 옆에 세로 막대가 떠서 반쪽끼리 자리를 바꿔요'])
        page.mouse.move(700, 30, steps=4); page.mouse.up(); page.wait_for_timeout(300)

    # ---- 2 남은 자리 채우기
    if want(2):
        lay("[N('a1', '말 대신 건네는 물건', 1), { id: 'p1', t: 'p', html: '반쪽 폭 조각이 혼자 서면 옆이 빈다. 편집에서는 그 자리에 점선 칸이 보인다.' }, N('a2', '눈을 피하는 쪽이 진다', 1), { id: 'f1', t: 'fill', k: 'none', h: 'm', w: 'half', st: [{ id: 's1', s: 'b:s-done', x: .5, y: .5, z: 84, r: -8, c: '#B4523F' }] }]")
        W("Zine.clear()"); page.wait_for_timeout(200)
        a1 = ZR_(W, 'a1'); rs = R(W, '.dx-pg.l .zb-rest'); ad = R(W, '.dx-pg.l .zb-restadd'); f1 = ZR_(W, 'f1')
        shot(page, W, '02 - 남은 자리 채우기', pgl('f1'),
             [(1, a1[0] + 30, a1[1] - 4), (2, mid(ad)[0] + 26, mid(ad)[1]), (3, rs[2] - 30, rs[1] - 4), (4, mid(f1)[0] + 70, mid(f1)[1])],
             ['<b>혼자 선 반쪽</b> — 반쪽 폭 조각 옆에 짝이 없을 때',
              '<b>남은 자리의 ＋</b> — 누르면 넣기 창이 열리고, 고른 조각이 반쪽 폭으로 이 자리에 서요(그림 · 붙임쪽지 · 뽑은 문장 · 무늬 칸 …)',
              '<b>끌어다 놓아도</b> — 다른 조각을 이 칸 위로 끌면 칸이 켜지고, 놓으면 그 조각이 반쪽이 되어 나란히 서요. 점선 칸은 편집에서만 보여요',
              '<b>도장 하나로</b> — ＋ › 도장 · 스티커를 고르면 빈 자리 한가운데에 도장만 놓여요'])

    # ---- 3 무늬 칸
    if want(3):
        F = "(id, k, o) => Object.assign({ id, t: 'fill', k, h: 'a', tone: 'ink', w: 'half' }, o || {})"
        lay("(F => [{ id: 'h0', t: 'h2', html: '무늬 칸' }, N('a1', '점', 1), F('b1', 'dots'), N('a2', '빗금', 1), F('b2', 'hatch', { tone: 'acc' }), N('a3', '줄', 1), F('b3', 'lines'), N('a4', '모눈', 1), F('b4', 'grid', { tone: 'dim' }), N('a5', '민무늬', 1), F('b5', 'solid', { c: '#B4523F55' })])(" + F + ")", False)
        selz(page, 'l', 'b1'); page.wait_for_timeout(250); W("document.querySelector('.dx-pg.l').scrollTop = 0"); page.wait_for_timeout(200)
        T = lambda a: R(W, f'.zb.sel .zb-tools [data-zo="{a}"]'); fk, ft, fc, fh = T('fk'), T('ftone'), T('fcol'), T('fh'); b5 = ZR_(W, 'b5')
        shot(page, W, '03 - 무늬 칸', pgl('b5'),
             [(1, mid(fk)[0], fk[1] - 16), (2, mid(ft)[0], ft[1] - 16), (3, mid(fc)[0], fc[1] - 16), (4, mid(fh)[0], fh[1] - 16), (5, b5[2] - 30, b5[1] - 4)],
             ['<b>무늬</b> — 누를 때마다 점 → 빗금 → 줄 → 모눈 → 민무늬 → 비움(스티커만 올려 두는 빈 칸)',
              '<b>색</b> — 먹색 · 포인트 · 옅게',
              '<b>색 직접 고르기</b> — 사이트의 색상 선택기(투명도까지)',
              '<b>높이</b> — 옆에 맞춤(옆 조각 키만큼) · 낮게 · 보통 · 높게',
              '<b>무늬 칸</b>은 [＋ 넣기]에도 있어요 — 온폭으로 두면 쪽을 가르는 띠가 되고, 위에 도장 · 스티커를 붙일 수 있어요'])
    b.close()
print('done')
