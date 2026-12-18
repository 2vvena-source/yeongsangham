# 영상함 그림 도구(dev/fig) — v8.7 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep87.py → /tmp/vbox-fig/out/v8.7 그림 1 - ….png
#   1 곁줄은 제 안에서만 굴러감(화면 높이에 꼭 맞음 · 더 있는 쪽 끝이 흐림 · 끝에서 멈춤 · 화면은 원고 끝에서 멈춤)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep85.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # 틀(OV · R …)은 rep85.py 것 그대로
T = os.path.join(HERE, '..', 'test')
SEED = open(os.path.join(T, 'v82.py'), encoding='utf-8').read().split('SEED = r"""', 1)[1].split('"""', 1)[0]
MORE = open(os.path.join(T, 'v87.py'), encoding='utf-8').read().split('MORE = r"""', 1)[1].split('"""', 1)[0]
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v8.7 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1160}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    W("() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important}'; document.head.appendChild(s); }")
    page.set_viewport_size({'width': 1400, 'height': 900}); page.wait_for_timeout(300)
    W(SEED); page.wait_for_timeout(700); W(HIDE)
    page.click('#stview [data-sv="ms"]'); page.wait_for_timeout(900)
    W(MORE, 'long'); page.wait_for_timeout(900); W(HIDE)
    W("document.getElementById('st-canvas').scrollTop = 620"); page.wait_for_timeout(500)
    W("document.querySelector('#st-inner .sd-col').scrollTop = 300"); page.wait_for_timeout(400)
    page.set_viewport_size({'width': 1400, 'height': 1160}); page.wait_for_timeout(200)
    W("() => { document.getElementById('app').style.height = '876px'; window.dispatchEvent(new Event('resize')); App.render(); }"); page.wait_for_timeout(500)   # 범례 띠 자리 — 앱은 900 높이 그대로(곁 칸 높이도 다시 재게)
    W("document.getElementById('st-canvas').scrollTop = 620"); page.wait_for_timeout(400); W("document.querySelector('#st-inner .sd-col').scrollTop = 300"); page.wait_for_timeout(400)
    mid = lambda r: ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
    col = R(W, '#st-inner .sd-col'); pp = R(W, '#st-inner .hwms-paper'); bar = R(W, '#st-inner .hwms-bar'); cv = R(W, '#st-canvas')
    shot(page, W, '1 - 곁줄은 제 안에서만 굴러가요', [0, 0, 1400, 900],
         [(1, col[2] + 26, col[1] + 120), (2, col[2] + 26, col[3] - 46), (3, col[2] + 26, mid(col)[1] + 40), (4, pp[0] - 26, mid(cv)[1] + 60)],
         ['<b>곁줄은 화면 높이에 꼭 맞아요</b> — 막대 아래부터 화면 바닥까지(원고를 끝까지 굴려도 제자리)',
          '<b>더 있는 쪽 끝이 흐려져요</b> — 잘린 것이 아니라 아래(위)에 더 있다는 표시',
          '<b>곁줄 위에서 굴리면 곁줄만</b> — 끝에 닿으면 멈춰요. 원고 화면은 따라 내려가지 않아요',
          '<b>원고는 종이 위에서 굴려요</b> — 원고 끝에서 멈춰요(아래 빈 바닥 없음 · 짧은 원고는 아예 굴러가지 않음)'])
    b.close()
