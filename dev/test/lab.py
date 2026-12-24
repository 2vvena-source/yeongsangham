# 견본 쪽 시험 — lab/pyeonjip.html(‘책을 편집 프로그램처럼’ — 작가 12/24 12:18 ‘편집 모드 · 항목 추가 · 서식 · 구분선(벡터) · 그림 자르기 · 체크리스트/퀘스트/키워드를 잡지에 어울리게 · 투명 스크롤’)
#   물음용 견본이라 함(자료)과 이어지지 않는다 — 고친 것은 그 기기의 localStorage에만. 답을 받아 책(book.js)에 넣을 때 이 시험의 항목을 그대로 가져간다.
#   ① 보기 — 글 못 고침 · 손잡이 · 덧붙이는 칸 없음 · 체크 / 꼬리표 / 의뢰 상태는 눌림 · 쪽은 막대 없이 굴러가고 아래에 더 있으면 끝이 비침
#   ② 편집 — 넣기 창(카드 열여섯) · 구분선 12(모양 · 길이 · 색) · 그림 자르기(비율 · 원본 그대로) · 사진 틀 · 테이프 · 기울이기 · 붙임쪽지
#   ③ 끌어서 옆 쪽으로 · 반쪽 둘은 편집에서도 나란히 · 조각 아래 ＋ · 되돌리기 ④ 글자 서식 풍선 ⑤ 쪽 꾸미기 · 새로고침해도 남음 · 처음 견본으로 ⑥ 폰 폭
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from harness import _serve, PORT
from playwright.sync_api import sync_playwright
URL = f'http://127.0.0.1:{PORT}/lab/pyeonjip.html'
ok = True
def check(name, cond, extra=''):
    global ok
    if not cond: ok = False
    print(('PASS' if cond else 'FAIL') + ' ' + name + ((' — ' + str(extra)) if extra != '' and not cond else ''))
DOC = "Pyeonjip.doc"
def dlg_ok(page, ms=400): page.click('.backdrop:last-of-type .dlg .ibtn.primary'); page.wait_for_timeout(ms)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1); page = ctx.new_page()
    ctx.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css', body=''))
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1200)

    # ---------- ① 보기 ----------
    check('① 처음은 보기 — 고칠 수 있는 글 칸이 없고 손잡이 · ＋ · 덧붙이는 칸이 안 보임', W("Pyeonjip.mode === 'view' && !document.querySelector('.zb [contenteditable]') && [...document.querySelectorAll('.zb-grip, .zb-ins, .zb-add')].every(e => getComputedStyle(e).display === 'none')"))
    check('① 검색에 안 뜨게(noindex) · 남의 script 없음', W("document.querySelector('meta[name=robots]').content === 'noindex' && [...document.scripts].every(s => !s.src || new URL(s.src).origin === location.origin)"))
    check('① 쪽은 막대 없이 굴러감 · 아래에 더 있으면 끝이 비침', W("[...document.querySelectorAll('.dx-pg')].every(p => getComputedStyle(p).scrollbarWidth === 'none' && p.scrollHeight > p.clientHeight + 40 && p.classList.contains('more'))"))
    W("document.querySelector('.dx-pg.l').scrollTop = 99999"); page.wait_for_timeout(300)
    check('① 끝까지 굴리면 ‘더 있어요’가 사라짐', W("!document.querySelector('.dx-pg.l').classList.contains('more')"))
    n0 = W("document.querySelector('.zb-check .zc-n').textContent")
    page.click('.dx-pg.l .zb-check li:nth-child(2) .zc-box'); page.wait_for_timeout(200)
    check('① 보기에서도 할 일은 눌림(1/3 → 2/3) · 진행 막대가 따라감', n0 == '1 / 3' and W("document.querySelector('.zb-check .zc-n').textContent") == '2 / 3' and W("parseFloat(document.querySelector('.zb-check .zc-bar u').style.width)") > 60, n0)
    page.click('.dx-pg.l .zb-tag:nth-child(2)'); page.wait_for_timeout(200)
    check('① 꼬리표를 누르면 ‘쓴 것’으로 지워짐(보관함의 쓰임)', W(DOC + ".L.find(b => b.t === 'tags').items[1].on === true") and W("document.querySelectorAll('.zb-tag.on').length") == 2)
    W("document.querySelector('.dx-pg.r').scrollTop = 600"); page.wait_for_timeout(200)
    page.click('.zb-quest .zq-st'); page.wait_for_timeout(200)
    check('① 의뢰 카드의 상태 도장을 누르면 바뀜(진행 중 → 끝냄)', W(DOC + ".R.find(b => b.t === 'quest').state") == 'done' and W("document.querySelector('.zq-st').textContent") == '끝냄')
    check('① 견본에 조각 열여섯 가지가 다 들어 있음', len(set(W("[..." + DOC + ".L, ..." + DOC + ".R].map(b => b.t)"))) == 16, sorted(set(W("[..." + DOC + ".L, ..." + DOC + ".R].map(b => b.t)"))))

    # ---------- ② 편집 ----------
    page.click('.seg button[data-m="edit"]'); page.wait_for_timeout(400)
    check('② 편집 — 편집 띠 · [넣기] · [쪽 꾸미기] · [되돌리기]가 보이고 글 칸이 고쳐짐', W("!document.querySelector('.zl-edbar').hidden && [...document.querySelectorAll('.dx-bar [data-ed]')].every(b => !b.hidden) && document.querySelectorAll('.zb [contenteditable]').length > 20"))
    pair = "(() => { const a = document.querySelector('.zb-note').getBoundingClientRect(), c = document.querySelector('.zb-img.w-half').getBoundingClientRect(); return Math.abs(a.top - c.top) < 4 && c.left > a.right; })()"
    check('② 반쪽 폭 둘은 편집에서도 나란히 섬(붙임쪽지 + 사진 틀)', W(pair))
    nL = W(DOC + ".L.length")
    page.click('.dx-bar [data-do="add"]'); page.wait_for_timeout(400)
    check('② 넣기 창 — 그림 카드 열여섯(글 7 · 그림 · 꾸밈 4 · 쓸모 5)', W("[...document.querySelectorAll('.zl-pal .g')].map(g => g.children.length)") == [7, 4, 5])
    page.click('.zl-pal button[data-t="rule"]'); page.wait_for_timeout(500)
    check('② 구분선이 왼쪽 쪽 끝에 생기고 골라진 채', W(DOC + ".L.length") == nL + 1 and W(DOC + ".L[" + str(nL) + "].t") == 'rule' and W("document.querySelector('.zb.sel').classList.contains('zb-rule')"))
    page.click('.zb.sel .zb-tools [data-a="rule"]'); page.wait_for_timeout(400)
    check('② 구분선 고르기 — 벡터 열둘(그림 파일이 아니라 선)', W("document.querySelectorAll('.zl-rules button').length") == 12 and W("!document.querySelector('.zl-rules img')"))
    page.click('.zl-rules button[data-k="knot"]'); page.click('.backdrop [data-tone="acc"]'); page.click('.backdrop [data-len="m"]'); page.wait_for_timeout(300)
    check('② 모양 · 색 · 길이가 쪽에서 바로 바뀜', W("(() => { const b = " + DOC + ".L[" + str(nL) + "]; return b.k + '/' + b.tone + '/' + b.len; })()") == 'knot/acc/m' and W("!!document.querySelector('.zb-rule.t-acc.l-m .zr.k-knot svg')"))
    dlg_ok(page)
    W("document.querySelector('.dx-pg.r').scrollTop = 0"); page.wait_for_timeout(200)
    src0 = W(DOC + ".R[0].src.length")
    page.dblclick('.dx-pg.r .zb-ph'); page.wait_for_timeout(500)
    check('② 그림을 두 번 누르면 자르기 창 — 손잡이 여덟 · 비율 여섯', W("document.querySelectorAll('.zl-crop .hd').length") == 8 and W("[...document.querySelectorAll('.zl-crop [data-r]')].map(b => b.textContent)") == ['자유', '원본', '1 : 1', '4 : 3', '3 : 4', '16 : 9'])
    page.click('.zl-crop [data-r="1"]'); page.wait_for_timeout(200)
    box = page.locator('.zl-crop .cut').bounding_box()
    page.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); page.mouse.down(); page.mouse.move(box['x'] + box['width'] / 2 - 60, box['y'] + box['height'] / 2 - 20, steps=5); page.mouse.up(); page.wait_for_timeout(200)
    b2 = page.locator('.zl-crop .cut').bounding_box()
    check('② 네모를 끌면 옮겨짐(1 : 1 그대로)', abs(b2['x'] - (box['x'] - 60)) < 3 and abs(b2['width'] - b2['height']) < 2, [box, b2])
    h = page.locator('.zl-crop .hd.se').bounding_box()
    page.mouse.move(h['x'] + 7, h['y'] + 7); page.mouse.down(); page.mouse.move(h['x'] - 73, h['y'] - 50, steps=5); page.mouse.up(); page.wait_for_timeout(200)
    b3 = page.locator('.zl-crop .cut').bounding_box()
    check('② 모서리를 끌면 작아짐(비율은 그대로)', b3['width'] < b2['width'] - 40 and abs(b3['width'] - b3['height']) < 2, b3)
    dlg_ok(page)
    c = W(DOC + ".R[0].crop")
    check('② 자른 네모가 정사각으로 남고 원본 그림은 그대로(보이는 곳만 바뀜)', abs(c['w'] * 900 / (c['h'] * 640) - 1) < 0.03 and W(DOC + ".R[0].src.length") == src0 and abs(W("(() => { const r = document.querySelector('.dx-pg.r .zb-ph').getBoundingClientRect(); return r.width / r.height; })()") - 1) < 0.03, c)
    page.click('.dx-pg.r .zb-ph'); page.wait_for_timeout(200)
    page.click('.zb.sel .zb-tools [data-a="look"]'); page.click('.zb.sel .zb-tools [data-a="look"]'); page.click('.zb.sel .zb-tools [data-a="tape"]'); page.click('.zb.sel .zb-tools [data-a="tilt"]'); page.wait_for_timeout(200)
    check('② 그림 모양(반듯하게 → 둥글게 → 사진 틀) · 테이프 · 기울이기', W("document.querySelector('.dx-pg.r .zb-img').className.split(' ').filter(c => /^(k-|tp|r-)/.test(c)).join(' ')") == 'k-f r-l tp' and W("getComputedStyle(document.querySelector('.dx-pg.r .zb-img figure')).transform") != 'none')
    page.click('.zb.sel > .zb-ins'); page.wait_for_timeout(400); page.click('.zl-pal button[data-t="note"]'); page.wait_for_timeout(500)
    check('② 조각 아래 ＋ → 바로 그 아래에 붙임쪽지', W(DOC + ".R[1].t") == 'note' and W(DOC + ".R[1].tape === true"))
    page.keyboard.type('여기 다시 보기'); page.wait_for_timeout(200)
    check('② 넣자마자 바로 씀(쪽지 글)', W(DOC + ".R[1].html") == '여기 다시 보기')
    page.click('.zb.sel .zb-tools [data-a="tone"]'); page.wait_for_timeout(200)
    check('② 쪽지 색 바꾸기', W(DOC + ".R[1].tone") == 'g' and W("document.querySelector('.zb.sel').classList.contains('n-g')"))
    page.click('.zb.sel .zb-tools [data-a="del"]'); page.wait_for_timeout(300)
    check('② 지우기 → 사라지고 [되돌리기] 알림', W(DOC + ".R[1].t") != 'note' and '지웠어요' in W("(document.querySelector('.toast') || {}).textContent || ''"))

    # ---------- ③ 옮기기 · 되돌리기 ----------
    W("document.querySelectorAll('.dx-pg').forEach(p => p.scrollTop = 0)"); W("document.querySelector('.dx-pg.l').scrollTop = 300"); page.wait_for_timeout(300)
    qid = W(DOC + ".L.find(b => b.t === 'quote').id")
    page.click(f'.zb[data-id="{qid}"] .tx'); page.wait_for_timeout(200)
    g = page.locator(f'.zb[data-id="{qid}"] .zb-grip').bounding_box(); t = page.locator('.dx-pg.r .zb-flow > .zb').first.bounding_box()
    page.mouse.move(g['x'] + 8, g['y'] + 8); page.mouse.down(); page.mouse.move(t['x'] + 80, t['y'] + 60, steps=8); page.wait_for_timeout(100)
    check('③ 끄는 동안 놓일 자리에 줄이 보임', W("!!document.querySelector('.dx-pg.r .zb-drop') && document.querySelector('.zb.drag') !== null"))
    page.mouse.move(t['x'] + 80, t['y'] + 10, steps=4); page.mouse.up(); page.wait_for_timeout(400)
    check('③ 손잡이로 끌어 옆 쪽 맨 위로', W(DOC + ".R[0].t") == 'quote' and W("!" + DOC + ".L.some(b => b.t === 'quote')"), W(DOC + ".R.map(b => b.t).slice(0, 3)"))
    page.click('.dx-bar [data-do="undo"]'); page.wait_for_timeout(300)
    check('③ [되돌리기]로 제자리', W(DOC + ".L.some(b => b.t === 'quote')") and W(DOC + ".R[0].t") == 'img')
    sid = W(DOC + ".R.find(b => b.t === 'side').id"); W(f"document.querySelector('.zb[data-id=\"{sid}\"]').scrollIntoView({{ block: 'center' }})"); page.wait_for_timeout(200)
    page.click(f'.zb[data-id="{sid}"] .tx'); page.wait_for_timeout(200)
    tb = W("(() => { const t = document.querySelector('.zb.sel .zb-tools').getBoundingClientRect(), p = document.querySelector('.dx-pg.r').getBoundingClientRect(); return t.left >= p.left && t.right <= p.right; })()")
    check('③ 왼쪽 반쪽 조각의 도구 줄이 쪽 밖으로 잘리지 않음', tb)
    page.click('.zb.sel .zb-tools [data-a="half"]'); page.wait_for_timeout(200)
    check('③ 반쪽 폭 ↔ 온 폭', W(DOC + ".R.find(b => b.t === 'side').w") == 'full'); page.keyboard.press('Escape'); page.wait_for_timeout(200); page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    check('③ Ctrl+Z', W(DOC + ".R.find(b => b.t === 'side').w") == 'half')

    # ---------- ④ 글자 서식 ----------
    W("document.querySelector('.dx-pg.l').scrollTop = 0"); page.wait_for_timeout(200)
    page.click('.dx-pg.l .zb-lead .tx'); page.keyboard.press('Control+a'); page.wait_for_timeout(300)
    check('④ 글자를 고르면 서식 풍선(굵게 · 기울임 · 밑줄 · 형광펜 · 색 둘 · 지우기)', W("document.querySelectorAll('.zl-fmt button').length") == 7)
    page.dispatch_event('.zl-fmt [data-c="bold"]', 'pointerdown'); page.dispatch_event('.zl-fmt [data-c="hl"]', 'pointerdown'); page.wait_for_timeout(200)
    lead = W(DOC + ".L.find(b => b.t === 'lead').html")
    check('④ 굵게 + 형광펜이 자료에 남음', ('font-weight' in lead or '<b>' in lead) and 'background-color' in lead, lead[:120])
    page.dispatch_event('.zl-fmt [data-c="clear"]', 'pointerdown'); page.wait_for_timeout(200)
    lead = W(DOC + ".L.find(b => b.t === 'lead').html")
    check('④ 서식 지우기', 'font-weight' not in lead and '<b>' not in lead, lead[:120])
    W("(() => { const t = document.querySelector('.dx-pg.l .zb-p .tx'); t.focus(); const dt = new DataTransfer(); dt.setData('text/html', '<h1 style=\"font-size:60px\" onclick=\"x()\">큰 글<script>1</script></h1>'); dt.setData('text/plain', '붙여넣은 글'); t.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()"); page.wait_for_timeout(200)
    ph = W(DOC + ".L.find(b => b.t === 'p').html")
    check('④ 붙여넣기는 글자만(남의 서식 · script는 안 들어옴)', '붙여넣은 글' in ph and '<h1' not in ph and 'script' not in ph and 'onclick' not in ph, ph[:160])
    page.click('.dx-pg.l .zb-p .tx'); page.click('.zb.sel .zb-tools [data-a="cols"]'); page.wait_for_timeout(200)
    check('④ 본문 두 단 ↔ 한 단', W(DOC + ".L.find(b => b.t === 'p').cols") == 1 and W("getComputedStyle(document.querySelector('.dx-pg.l .zb-p .tx')).columnCount") == 'auto')

    # ---------- ⑤ 쪽 꾸미기 · 남기기 ----------
    page.keyboard.press('Escape'); page.mouse.click(700, 860)
    page.click('.dx-bar [data-do="paper"]'); page.wait_for_timeout(300); page.click('[data-p="cream"]'); page.click('[data-fr="corner"]'); page.wait_for_timeout(300); dlg_ok(page)
    check('⑤ 쪽 꾸미기 — 종이 색 · 테가 바로 바뀜', W("document.querySelector('.dx-book').className") == 'dx-book p-cream f-corner')
    page.click('.bk-name'); page.keyboard.press('Control+a'); page.keyboard.type('겨울 스크랩'); page.wait_for_timeout(200)
    page.reload(); page.wait_for_timeout(900)
    check('⑤ 새로고침해도 고친 것이 남음(이 기기) · 다시 열면 보기부터', W(DOC + ".paper") == 'cream' and W(DOC + ".name") == '겨울 스크랩' and W("Pyeonjip.mode") == 'view')
    page.click('.dx-bar [data-do="reset"]'); page.wait_for_timeout(300); dlg_ok(page)
    check('⑤ [처음 견본으로]', W(DOC + ".paper") == 'plain' and W(DOC + ".name") == '이달의 인풋' and W(DOC + ".L.length") == nL)

    # ---------- ⑥ 폰 폭 ----------
    p2 = ctx.new_page(); p2.set_viewport_size({'width': 400, 'height': 820}); p2.goto(URL); p2.wait_for_timeout(900)
    p2.click('.seg button[data-m="edit"]'); p2.wait_for_timeout(300)
    check('⑥ 폰 폭 — 두 쪽이 위아래로 · 본문 한 단 · 반쪽 폭은 온 폭 · 윗줄 단추가 화면 안', p2.evaluate("(() => { const l = document.querySelector('.dx-pg.l').getBoundingClientRect(), r = document.querySelector('.dx-pg.r').getBoundingClientRect(); const bs = [...document.querySelectorAll('.dx-bar button')].filter(b => !b.hidden).map(b => b.getBoundingClientRect()); return r.top >= l.bottom - 2 && getComputedStyle(document.querySelector('.zb-p.c2 .tx')).columnCount === '1' && document.querySelector('.zb.w-half').getBoundingClientRect().width > l.width * .7 && bs.every(b => b.left >= 0 && b.right <= innerWidth + 1) && document.documentElement.scrollWidth <= innerWidth; })()"))
    p2.close()
    check('콘솔 오류 없음', not errs, errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
