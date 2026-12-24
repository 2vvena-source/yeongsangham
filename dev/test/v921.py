# v9.2.1 시험 — 작가 12/19 14:32 검수 5 ‘옮긴 것 메시지까지 뜨는데 되돌릴 것이 없다고 뜸 — 순서가 망가졌다’
#   ① 장 차례 바꾸기가 앱의 되돌리기 칸에 — Ctrl+Z로 되돌림(알림이 사라진 뒤에도) · Ctrl+Shift+Z · Ctrl+Y로 다시 · 알림의 [되돌리기]도 같은 길(두 번 되돌리지 않음)
#   ② 놓을 자리 = 손이 있는 줄의 카드 중에서(여러 줄일 때 윗줄 · 아랫줄로 새지 않음) — 놓일 자리 줄과 결과가 같음
#   ③ 머리 줄 [차례](한눈에 보기에서만) → ‘이름 · 쪽 순으로 다시 놓기’ — 그림은 파일 이름(숫자는 숫자 순) · PDF는 쪽 순 · Ctrl+Z로 되돌림
#   ④ Alt + ← →는 브라우저 뒤로 가기로 새지 않음(카드에 초점이 없으면 지금 장을 옮김)
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__), 'v90.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
FX = os.path.join(os.path.dirname(__file__), 'fx')
FOUR = open(os.path.join(FX, 'four.pdf'), 'rb').read()
R = lambda W, sel: W(f"(() => {{ const r = document.querySelector({sel!r}).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }})()")
ORDER = "(w => window.__body(w).pages.map(p => p.nm + (p.pn ? '#' + p.pn : '')))"
SEEN = "[...document.querySelectorAll('.sx-gc')].map(c => c.dataset.p)"
NAMES = "(w => window.__body(w).pages.map(p => p.id))"
def drag(page, W, a, b, after=True):
    ra, rb = R(W, a), R(W, b)
    page.mouse.move((ra[0] + ra[2]) / 2, (ra[1] + ra[3]) / 2); page.mouse.down(); page.mouse.move((ra[0] + ra[2]) / 2 + 20, (ra[1] + ra[3]) / 2, steps=3)
    page.mouse.move(rb[2] - 6 if after else rb[0] + 6, (rb[1] + rb[3]) / 2, steps=8); page.wait_for_timeout(120)
    ins = W("(() => { const i = document.querySelector('.sx-ins'); if (!i) return null; const r = i.getBoundingClientRect(); return [r.left, r.top]; })()")
    page.mouse.up(); page.wait_for_timeout(1300); return ins

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1400, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP)
    W("App.setSpace('scrap')"); page.wait_for_timeout(600); W(HIDE)
    check('판 표시 = 지금 판(v9.2.1 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [int(x) for x in 'v9.2.1'[1:].split('.')], W("VERSION"))
    wid = W("Shots.create(Canvas.curZone().id, null, { name: '차례 시험' })"); page.wait_for_timeout(600)
    W("async (a) => { const fs = []; for (let i = 1; i <= 12; i++) fs.push(await window.__mk(`p${i}.jpg`, 400, 560, i * 19)); Shots.addFiles(a, fs); }", wid); wait_up(page, W)
    W("async (a) => { Shots.addFiles(a[0], [window.__b64(a[1], 'four.pdf', 'application/pdf')]); }", [wid, B64(FOUR)]); wait_up(page, W, 30000); W(HIDE)
    o0 = W(ORDER, wid)
    check('준비 — 그림 12장(이름 순 p1 … p12) 뒤에 PDF 4쪽', o0 == [f'p{i}.jpg' for i in range(1, 13)] + [f'four.pdf#{i}' for i in range(1, 5)], o0)
    page.click('.sx-view [data-v=flip]'); page.wait_for_timeout(300)
    check('③ 넘겨 보기에서는 [차례]가 숨음', W("document.querySelector('.sx-ord').hidden"))
    page.click('.sx-view [data-v=grid]'); page.wait_for_timeout(400)
    check('③ 한눈에 보기에서는 머리 줄에 [차례]', not W("document.querySelector('.sx-ord').hidden") and W("document.querySelector('.sx-ord').textContent.trim()") == '차례')

    # ① Ctrl+Z · 다시 하기
    stack0 = W("Undo.stack.length")
    drag(page, W, '.sx-gc:nth-child(1)', '.sx-gc:nth-child(3)')
    o1 = W(ORDER, wid)
    check('① 1번째를 3번째 뒤로 — 차례 바뀜 · 되돌리기 칸에 하나 쌓임', o1[:3] == ['p2.jpg', 'p3.jpg', 'p1.jpg'] and W("Undo.stack.length") == stack0 + 1, [o1[:4], W("Undo.stack.length"), stack0])
    W(HIDE); page.wait_for_timeout(5600)
    check('① 알림이 사라진 뒤', W(TOAST) == '')
    W("document.activeElement && document.activeElement.blur()"); page.keyboard.press('Control+z'); page.wait_for_timeout(1300)
    check('① Ctrl+Z → 원래 차례(저장까지) · 알림 ‘되돌렸어요 — 장 차례 바꾸기’', W(ORDER, wid) == o0 and '되돌렸어요' in W(TOAST) and '장 차례' in W(TOAST), [W(ORDER, wid)[:4], W(TOAST)])
    check('① 한눈에 카드도 원래 차례', W(SEEN) == W(NAMES, wid))
    page.keyboard.press('Control+Shift+z'); page.wait_for_timeout(1300)
    check('① Ctrl+Shift+Z → 다시 옮긴 차례', W(ORDER, wid) == o1, W(ORDER, wid)[:4])
    page.keyboard.press('Control+z'); page.wait_for_timeout(1300)
    check('① 다시 Ctrl+Z → 원래 차례', W(ORDER, wid) == o0)
    page.keyboard.press('Control+y'); page.wait_for_timeout(1300)
    check('① Ctrl+Y도 다시 하기', W(ORDER, wid) == o1)
    page.keyboard.press('Control+z'); page.wait_for_timeout(1300)
    n1 = W("Undo.stack.length")
    drag(page, W, '.sx-gc:nth-child(2)', '.sx-gc:nth-child(4)')
    check('① 또 옮김', W(ORDER, wid)[:4] == ['p1.jpg', 'p3.jpg', 'p4.jpg', 'p2.jpg'], W(ORDER, wid)[:4])
    W("document.querySelector('#toast .tact').click()"); page.wait_for_timeout(1300)
    check('① 알림의 [되돌리기] → 원래 차례 · 칸에서도 빠짐(두 번 되돌리지 않음)', W(ORDER, wid) == o0 and W("Undo.stack.length") == n1, [W(ORDER, wid)[:4], W("Undo.stack.length"), n1])

    # ② 여러 줄 — 손이 있는 줄
    cols = W("(() => { const c = [...document.querySelectorAll('.sx-gc')].map(e => Math.round(e.getBoundingClientRect().top)); return c.filter(t => t === c[0]).length; })()")
    check('② 시험 판 — 카드가 여러 줄(한 줄에 ' + str(cols) + '장)', 2 <= cols < 16, cols)
    a_i, b_i = 1, cols + 2   # 첫 줄 첫 카드 → 둘째 줄 둘째 카드의 앞쪽
    rb = R(W, f'.sx-gc:nth-child({b_i})'); ra = R(W, '.sx-gc:nth-child(1)')
    page.mouse.move((ra[0] + ra[2]) / 2, (ra[1] + ra[3]) / 2); page.mouse.down(); page.mouse.move((ra[0] + ra[2]) / 2 + 20, (ra[1] + ra[3]) / 2, steps=3)
    page.mouse.move(rb[0] + 8, rb[3] - 6, steps=10); page.wait_for_timeout(150)   # 아랫줄 카드의 아래 끝 가까이 — 전에는 셋째 줄로 샐 수 있었음
    ins = W("(() => { const r = document.querySelector('.sx-ins').getBoundingClientRect(); return [r.left, r.top, r.bottom]; })()")
    page.mouse.up(); page.wait_for_timeout(1300)
    o2 = W(ORDER, wid)
    check('② 놓일 자리 줄이 그 카드의 줄 · 왼쪽', abs(ins[1] - rb[1]) < 2 and abs(ins[0] - (rb[0] - 9)) < 3, [ins, rb])
    check('② 결과도 줄이 보인 자리(그 카드 바로 앞)', o2.index('p1.jpg') == b_i - 2 and o2[b_i - 1] == o0[b_i - 1], [o2[:b_i + 1], b_i])
    page.keyboard.press('Control+z'); page.wait_for_timeout(1300)
    check('② Ctrl+Z', W(ORDER, wid) == o0)

    # ③ 이름 · 쪽 순으로 다시 놓기
    for x, y in [(1, 5), (3, 9), (14, 2), (16, 1)]:
        drag(page, W, f'.sx-gc:nth-child({x})', f'.sx-gc:nth-child({y})', after=False)
    o3 = W(ORDER, wid)
    check('③ 여러 번 옮겨 뒤섞임', o3 != o0 and sorted(o3) == sorted(o0), o3)
    page.click('.sx-ord'); page.wait_for_timeout(300); mm = W(MENU)
    check('③ [차례] 메뉴 — ‘이름 · 쪽 순으로 다시 놓기’', mm == ['이름 · 쪽 순으로 다시 놓기그림은 파일 이름 · PDF는 쪽'] or (len(mm) == 1 and mm[0].startswith('이름 · 쪽 순으로 다시 놓기')), mm)
    menu_pick(page, '이름 · 쪽 순으로'); page.wait_for_timeout(1300)
    o4 = W(ORDER, wid)
    check('③ 이름 · 쪽 순(four.pdf 1~4쪽 → p1 … p12 — 숫자는 숫자 순) · 알림', o4 == [f'four.pdf#{i}' for i in range(1, 5)] + [f'p{i}.jpg' for i in range(1, 13)] and '이름 · 쪽 순' in W(TOAST), [o4, W(TOAST)])
    check('③ 한눈에 카드도 그 차례', W(SEEN) == W(NAMES, wid))
    page.keyboard.press('Control+z'); page.wait_for_timeout(1300)
    check('③ Ctrl+Z → 뒤섞였던 차례로', W(ORDER, wid) == o3, W(ORDER, wid))
    page.keyboard.press('Control+Shift+z'); page.wait_for_timeout(1300)
    page.click('.sx-ord'); page.wait_for_timeout(300); menu_pick(page, '이름 · 쪽 순으로'); page.wait_for_timeout(600)
    check('③ 이미 그 차례면 그렇다고만', '이미 이름 · 쪽 순' in W(TOAST), W(TOAST))

    # ④ Alt + ←
    h0 = W("location.hash"); W("document.activeElement && document.activeElement.blur()"); a0 = W(ORDER, wid)
    page.keyboard.press('Alt+ArrowRight'); page.wait_for_timeout(1300); a1 = W(ORDER, wid)
    sw = [i for i in range(len(a0)) if a0[i] != a1[i]]
    check('④ 카드에 초점이 없을 때 Alt+→ — 페이지는 그대로(뒤로 · 앞으로 가지 않음) · 지금 장이 한 칸 뒤로', W("location.hash") == h0 and len(sw) == 2 and sw[1] == sw[0] + 1 and a1[sw[0]] == a0[sw[1]], [W("location.hash"), h0, sw])
    page.keyboard.press('Alt+ArrowLeft'); page.wait_for_timeout(1300)
    check('④ Alt+← → 다시 제자리', W(ORDER, wid) == a0 and W("location.hash") == h0, W(ORDER, wid)[:4])

    # 위젯 표지(첫 넉 장)도 따라감
    page.keyboard.press('Escape'); page.wait_for_timeout(1500)
    cv = W(f"S.items['{wid}'].cv.map(c => c.id)"); ids = W(NAMES, wid)[:4]
    check('위젯 표지(cv) = 지금 첫 넉 장', cv == ids, [cv, ids])
    check('콘솔 오류 없음', not errs, errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
