# 영상함 그림 도구(dev/fig) — v9.0 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep90.py → /tmp/vbox-fig/out/v9.0 그림 N - ….png
#   1 장면 묶음 — 넘겨 보기(큰 그림 = 원본 · 이 장의 메모 · 아래 띠 · 보기 셋)
#   2 넣는 길 — 빈 묶음(끌어 놓는 자리) · 장면 넣기 메뉴(그림 여러 장 · 폴더째 · zip)
#   3 판의 위젯 · 한눈에(전부를 작게)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep85.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # 틀(OV · R …)은 rep85.py 것 그대로
P91 = open(os.path.join(HERE, 'pic91.py'), encoding='utf-8').read()
_seg = ("  let s = 7; const rnd" + P91.split("  let s = 7; const rnd", 1)[1].split("  const BIG = page(37, true)", 1)[0]).split('\n')
PAGE_SRC = '\n'.join(l for l in _seg if 'const paint = new Function' not in l)   # 만화 한 쪽을 화면 안에서 그리는 함수(견본 3 것 그대로 — 지어낸 그림)
MAKE = r"""async (a) => { const [SRC, n] = a; const page = new Function(SRC + '\n return page;')(); const out = [];
  for (let i = 1; i <= n; i++) { const u = page(i === 3 ? 37 : i, i === 3); const b = await (await fetch(u)).blob(); out.push(new File([b], `${String(i + 31).padStart(3, '0')}.jpg`, { type: 'image/jpeg' })); }
  window.__files = out; return out.length; }"""
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.0 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
mid = lambda r: ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    W("() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important} #app{height:900px!important} .backdrop.sx-bd{bottom:auto!important;height:900px!important}'; document.head.appendChild(s); window.dispatchEvent(new Event('resize')); }")
    W("App.setSpace('scrap')"); page.wait_for_timeout(600)

    # 2 넣는 길 — 빈 묶음
    wid = W("Shots.create(Canvas.curZone().id, null, { name: '손이 먼저 나가는 장면' })"); page.wait_for_timeout(700)
    page.click('.sx-top .sx-add'); page.wait_for_timeout(300)
    dr = R(W, '.sx-drop'); mn = R(W, 'body > .menu'); ad = R(W, '.sx-top .sx-add')
    rows = W("[...document.querySelectorAll('body > .menu button')].map(b => { const r = b.getBoundingClientRect(); return [r.left, r.top + r.height / 2]; })")
    shot(page, W, '2 - 넣는 길(여러 장 · 폴더째 · zip)', [0, 0, 1400, 900],
         [(1, dr[0] - 22, mid(dr)[1]), (2, rows[0][0] - 20, rows[0][1]), (3, rows[1][0] - 20, rows[1][1]), (4, rows[2][0] - 20, rows[2][1])],
         ['<b>끌어다 놓기</b> — 그림 여러 장 · 폴더 · zip을 이 창 어디에나 놓으면 이 묶음에 들어가요(판에 폴더를 놓으면 그 폴더 이름으로 새 묶음)',
          '<b>그림 고르기</b> — 여러 장을 한 번에. 이름 순으로 놓여요(1 · 2 · … · 10 — 숫자는 숫자로)',
          '<b>폴더째</b> — 안쪽 폴더의 그림까지 전부',
          '<b>zip · cbz</b> — 이 자리에서 풀어서 쪽마다 한 장으로. 줄이지 않고 원본 그대로 보관해요'])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # 1 넘겨 보기
    W(MAKE, [PAGE_SRC, 14]); W("(wid) => Shots.addFiles(wid, window.__files)", wid)
    for _ in range(80):
        page.wait_for_timeout(200)
        if not W("Shots.uploading"): break
    page.wait_for_timeout(500)
    page.click('.sx-th:nth-child(7)'); page.wait_for_timeout(250); page.fill('.sx-t', '돌아서는 뒷모습'); page.wait_for_timeout(100)
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(300)
    page.fill('.sx-t', '장갑을 벗어 주는 손')
    page.fill('.sx-y', '입으로는 “춥지 않아요”라고 하는데 손이 먼저 나간다. 말과 행동이 어긋나는 순간에 마음이 들킨다.\n칸이 좁아졌다가 마지막에 넓어지는 호흡도 좋았다.')
    page.fill('.sx-u', '3화 온실 장면 — 여주가 우산을 건네는 대목에 같은 어긋남을.')
    page.fill('.sx-s', '겨울 온실 2권 34쪽'); page.click('.sx-st'); page.wait_for_timeout(1200)
    W("document.activeElement && document.activeElement.blur()"); page.wait_for_timeout(200)
    im = R(W, '.sx-im'); t = R(W, '.sx-t'); y = R(W, '.sx-sec'); u = R(W, '.sx-use'); sr = R(W, '.sx-src'); th = R(W, '.sx-th.on'); vw = R(W, '.sx-view'); nx = R(W, '.sx-nv.next'); mf = R(W, '.sx-mf')
    shot(page, W, '1 - 장면 묶음(넘겨 보기 + 장마다 메모)', [0, 0, 1400, 900],
         [(1, im[2] + 22, im[1] + 60), (2, mid(nx)[0], nx[3] + 20), (3, t[0] - 16, mid(t)[1]), (4, y[0] - 16, y[1] + 8), (5, u[0] - 16, mid(u)[1]), (6, sr[0] - 16, mid(sr)[1]), (7, th[2] + 14, th[1] - 6), (8, vw[2] + 18, mid(vw)[1])],
         ['<b>큰 그림 = 올린 원본 그대로</b> — 누르면 폭에 맞춰 크게(다시 누르면 한 장이 다 보이게). 세로로 긴 그림은 굴려서 봐요',
          '<b>넘기기</b> — ← → · 스페이스 · 휠 · 양옆 단추',
          '<b>한 줄</b> — 이 장에서 무엇이 좋았나(나중에 훑어보기 · 사전에 이 줄이 나와요)',
          '<b>왜 좋았나</b> — 길게 풀어 적는 칸',
          '<b>내 글에 쓴다면</b> — 내 작품 어디에 어떻게',
          '<b>출처</b> · 오른쪽 위 별표(다시 보고 싶은 장) · 맨 아래 원본 열기 · 이 장 빼기',
          '<b>아래 띠</b> — 점이 찍힌 장 = 메모한 장. 누르면 그 장으로',
          '<b>보기 셋</b> — 넘겨 보기 · 한눈에(전부 작게) · 메모만(메모한 장만 넘김)'])

    # 3 판의 위젯 · 한눈에
    page.click('.sx-view [data-v="grid"]'); page.wait_for_timeout(400)
    page.keyboard.press('Escape'); page.wait_for_timeout(500)
    W(f"(() => {{ const w = S.items['{wid}']; tx(null, put => put('items', '{wid}', Object.assign({{}}, w, {{ x: 32, y: 56 }})), {{ quiet: true }}); Canvas.select(null); }})()"); page.wait_for_timeout(400)
    cd = R(W, f'.wbw[data-wb="{wid}"]'); cv = R(W, f'.wbw[data-wb="{wid}"] .sx-cov'); cm = R(W, f'.wbw[data-wb="{wid}"] .sx-cm')
    x0, y0 = max(0, cd[0] - 60), max(0, cd[1] - 70)
    shot(page, W, '3 - 판의 위젯(겹쳐 펼친 쪽 묶음)', [x0, y0, x0 + 640, cd[3] + 40],
         [(1, cv[2] + 16, mid(cv)[1]), (2, cm[2] - 150, mid(cm)[1])],
         ['<b>앞의 넉 장이 겹쳐 보여요</b> — 누르면 묶음 창이 열려요. 위젯을 넓히면 나란히 펴져요',
          '<b>장 수 · 메모한 장 수</b> — 판에는 이것만 실려서, 수백 장을 넣어도 함이 무거워지지 않아요'])
    b.close()
