# 영상함 그림 도구(dev/fig) — v8.6 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep86.py → /tmp/vbox-fig/out/v8.6 그림 N - ….png
#   1 아이콘을 누르면 ‘상세 내용’이 퀘스트 위젯 오른쪽에 붙어 열림(배너 그림 · 할 일은 이 창에서만)   2 위젯의 펼친 줄(배너 그림 · 할 일 없음 · [상세 내용])
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep85.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # 틀(OV · R · QSEED · PIC …)은 rep85.py 것 그대로
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v8.6 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1500}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    W("() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important}'; document.head.appendChild(s); }")
    W("Box.open(false)"); page.wait_for_timeout(300)
    QS = W("() => Story.attach('quest', Canvas.curZone().id)"); page.wait_for_timeout(700); W(HIDE)
    Q = f'.wbw[data-wb="{QS}"]'
    mid = lambda r: ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
    W(QSEED, QS); page.wait_for_timeout(600); W(HIDE)
    W(f"(id) => {{ const w = S.items[id], nw = jcopy(w); nw.w = 336; nw.h = 470; tx(null, put => put('items', id, nw), {{ quiet: true }}); }}", QS); page.wait_for_timeout(400)
    # 배너 그림 · 할 일 한 줄 더 → 저장
    W(f"() => {{ Quest.editQuest({QS!r}, 'q1'); }}"); page.wait_for_timeout(600)
    page.click('#f-b'); W(PIC); page.wait_for_timeout(1300)
    page.click('#f-td .qs-tdr.new textarea'); page.keyboard.type('소리 내어 읽기'); page.wait_for_timeout(200)
    page.click('.dlg .ibtn.primary'); page.wait_for_timeout(1000); W(HIDE)
    W("Canvas.select(null)"); page.mouse.click(1300, 1400); page.wait_for_timeout(200)

    # 1 아이콘 → 상세 내용이 오른쪽에 붙어 열림
    page.click(Q + ' .qs-q[data-q="q1"] .qs-ic'); page.wait_for_timeout(700); page.mouse.move(1380, 1480); page.wait_for_timeout(300); W(NOTIP)
    w = R(W, Q); d = R(W, '.dlg.qs-dlg'); icn = R(W, Q + ' .qs-q[data-q="q1"] .qs-ic'); bn = R(W, '.qs-bnp'); td = R(W, '.qs-sec.k-td'); h3 = R(W, '.dlg.qs-dlg h3')
    shot(page, W, '1 - 아이콘을 누르면 상세 내용이 오른쪽에', [w[0] - 46, min(w[1], d[1]) - 16, d[2] + 46, max(w[3], d[3]) + 16],
         [(1, w[0] - 22, mid(icn)[1]), (2, h3[0] + 104, mid(h3)[1]), (3, d[2] + 22, mid(bn)[1]), (4, d[2] + 22, mid(td)[1])],
         ['줄 앞의 <b>아이콘</b>(왕관 등)을 누르면 <b>상세 내용</b> — 열린 줄은 파란 줄로 표시돼요',
          '창은 화면 가운데가 아니라 <b>퀘스트 위젯 오른쪽에 붙어</b> 열려요(오른쪽에 자리가 없으면 왼쪽) · 창 이름 = 상세 내용',
          '<b>배너 그림</b>은 이 창에서만 보여요(위젯 목록에는 없음)',
          '<b>할 일</b>도 이 창에서만 · 열어 둔 채 다른 퀘스트의 아이콘을 누르면 그 퀘스트로 바뀌어요'])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # 2 위젯의 펼친 줄 — 배너 그림 · 할 일 없음
    page.click(Q + ' .qs-q[data-q="q1"] .qs-t'); page.wait_for_timeout(600); page.mouse.move(1380, 1480); page.wait_for_timeout(250); W(NOTIP)
    w = R(W, Q); body = R(W, Q + ' .qs-body'); kv = R(W, Q + ' .qs-kv'); ed = R(W, Q + ' .qs-ed')
    shot(page, W, '2 - 위젯의 펼친 줄', [w[0] - 60, w[1] - 14, w[2] + 60, w[3] + 14],
         [(1, w[0] - 22, (body[1] + kv[3]) / 2), (2, w[2] + 22, mid(ed)[1])],
         ['줄을 누르면 펼쳐져요 — 개요 · 메모 · 보상 · 실패 시만(배너 그림 · 할 일은 여기 없음)', '<b>[상세 내용]</b> = 아이콘과 같은 창이 오른쪽에 열려요'])
    b.close()
