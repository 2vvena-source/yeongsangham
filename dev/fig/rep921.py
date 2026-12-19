# 영상함 그림 도구(dev/fig) — v9.2.1 보고 그림. 쓰는 법(cd dev/fig): python3 rep921.py → /tmp/vbox-fig/out/v9.2.1 그림 1 - 차례 바로잡기.png
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep92.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep91 · rep90 도구 + drag · mid
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.2.1 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('scrap')"); page.wait_for_timeout(600)
    sid = W("Shots.create(Canvas.curZone().id, { x: 720, y: 40 }, { name: '손이 먼저 나가는 장면' })"); page.wait_for_timeout(700)
    W(MAKE, [PAGE_SRC, 8]); W("(wid) => Shots.addFiles(wid, window.__files)", sid); wait_up(page, W)
    page.click('.sx-view [data-v=grid]'); page.wait_for_timeout(500)
    def mv(a, z):
        ra, rz = R(W, f'.sx-gc:nth-child({a})'), R(W, f'.sx-gc:nth-child({z})')
        page.mouse.move(*mid(ra)); page.mouse.down(); page.mouse.move(mid(ra)[0] + 20, mid(ra)[1], steps=3); page.mouse.move(rz[0] + 8, mid(rz)[1], steps=8); page.mouse.up(); page.wait_for_timeout(700)
    for a, z in [(2, 6), (7, 1), (3, 8)]: mv(a, z)
    page.wait_for_timeout(5600)
    page.click('.sx-ord'); page.wait_for_timeout(350)
    od = R(W, '.sx-ord'); it = W("(() => { const r = [...document.querySelectorAll('body > .menu button')][0].getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()"); gc = R(W, '.sx-gc:nth-child(1)'); sx = R(W, '.sx')
    gb = W("Math.max(...[...document.querySelectorAll('.sx-gc')].map(e => e.getBoundingClientRect().bottom))")
    shot(page, W, '1 - 차례 바로잡기', [sx[0] - 10, sx[1] - 10, sx[2] + 10, gb + 40],
         [(1, (od[0] + od[2]) / 2, od[3] + 18), (2, it[0] - 16, mid(it)[1]), (3, gc[0] + 14, gc[1] - 14)],
         ['<b>[차례]</b> — 한눈에 보기에서만 머리 줄에 나와요',
          '<b>이름 · 쪽 순으로 다시 놓기</b> — 넣을 때의 차례로(그림은 파일 이름 · 숫자는 숫자 순, PDF는 쪽 순). 마음에 안 들면 Ctrl + Z',
          '<b>끌어 옮긴 것도 Ctrl + Z</b> — 알림이 사라진 뒤에도 되돌리고, Ctrl + Shift + Z(또는 Ctrl + Y)로 다시 해요'])
    b.close()
