# 영상함 그림 도구(dev/fig) — v9.2 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep92.py → /tmp/vbox-fig/out/v9.2 그림 N - ….png  (소설 PDF는 rep91의 지어낸 글 · 만화 쪽은 견본 3 그림)
#   1 창 크기(가장자리 · 화면 가득 · 메모 폭)   2 폭으로 굴려 읽기(PDF)   3 라벨 붙이기   4 라벨로 골라 보기   5 라벨 정리(뜻)   6 장 차례 바꾸기   7 100MB 넘는 PDF 설정
import os, sys, base64, re
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep91.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # NOVEL · STYLE · wait_up · drawn · MAKE · PAGE_SRC · OV · R
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.2 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
mid = lambda r: ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
def drag(page, a, dx, dy):
    page.mouse.move(*a); page.mouse.down(); page.mouse.move(a[0] + dx, a[1] + dy, steps=8); page.mouse.up(); page.wait_for_timeout(250)
def pick(page, W, name):   # 고르는 창에서 그 라벨 누르기
    W("(n) => [...document.querySelectorAll('.lbp .lbr')].find(b => b.querySelector('b') && b.querySelector('b').textContent === '#' + n).click()", name); page.wait_for_timeout(120)
def labels(page, W, names, new=()):
    page.click('.sx-lbadd'); page.wait_for_timeout(250)
    if W("!!document.querySelector('.lbe .lbs')"): page.click('.lbe .lbs'); page.wait_for_timeout(250)
    for n in names: pick(page, W, n)
    for n in new: page.keyboard.type(n); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('scrap')"); page.wait_for_timeout(600)

    # 만화 묶음 — 라벨 · 장 차례 · 창 크기
    sid = W("Shots.create(Canvas.curZone().id, { x: 720, y: 40 }, { name: '손이 먼저 나가는 장면' })"); page.wait_for_timeout(700)
    W(MAKE, [PAGE_SRC, 8]); W("(wid) => Shots.addFiles(wid, window.__files)", sid); wait_up(page, W)
    page.click('.sx-th:nth-child(1)'); page.wait_for_timeout(250); labels(page, W, ['관계성'], ['엇갈림'])
    page.click('.sx-th:nth-child(4)'); page.wait_for_timeout(250); labels(page, W, ['소재'])
    page.click('.sx-th:nth-child(6)'); page.wait_for_timeout(250); labels(page, W, ['관계성', '캐릭터성'])
    page.click('.sx-th:nth-child(7)'); page.wait_for_timeout(250); labels(page, W, ['장면'])
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(300); labels(page, W, ['관계성', '엇갈림', '장면'])
    page.fill('.sx-t', '장갑을 쥐여 주는 손')
    page.fill('.sx-y', '“춥지 않아요”라고 하면서 손은 이미 장갑을 벗고 있다. 말과 손이 어긋나는 자리에서 마음이 들킨다.')
    page.fill('.sx-u', '3화 온실 — 여주가 우산을 건네는 대목에 같은 어긋남을.'); page.wait_for_timeout(1100)
    W("document.activeElement && document.activeElement.blur()"); page.wait_for_timeout(200)

    W("Labels.manage()"); page.wait_for_timeout(400)
    for n, d in [('관계성', '둘 사이의 거리가 바뀌는 장면'), ('엇갈림', '같은 칸에 서지 못하는 순간'), ('장면', '그대로 옮겨 쓰고 싶은 연출'), ('캐릭터성', '그 인물만 할 법한 말 · 손짓')]:
        W("([n, d]) => { const r = [...document.querySelectorAll('.lbdlg .lbrow')].find(x => x.querySelector('.lbname').value === n); const m = r.querySelector('.lbmean'); m.value = d; m.dispatchEvent(new Event('change', { bubbles: true })); }", [n, d])
    page.wait_for_timeout(300); page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # 1 창 크기 — 조금 줄여 둘레가 보이게(끌기 그대로) · 손잡이는 그림에서만 붉게
    e = R(W, '.sx-rs[data-d="e"]'); drag(page, mid(e), -40, 0)
    s = R(W, '.sx-rs[data-d="s"]'); drag(page, mid(s), 0, -26)
    W("() => { const s = document.createElement('style'); s.id = 'fig-rs'; s.textContent = '.sx-rs{background:rgba(217,79,61,.32)} .sx-mdv::after{background:rgba(217,79,61,.55)!important}'; document.head.appendChild(s); }")
    sx = R(W, '.sx'); se = R(W, '.sx-rs[data-d="se"]'); ee = R(W, '.sx-rs[data-d="e"]'); mx = R(W, '.sx-max'); dv = R(W, '.sx-mdv'); sp = W("(() => { const r = [...document.querySelectorAll('.sx-top > .sx-sp')].map(e => e.getBoundingClientRect()).sort((a, b) => b.width - a.width)[0]; return [r.left, r.top, r.right, r.bottom]; })()")
    shot(page, W, '1 - 창 크기', [0, 0, 1400, 900],
         [(1, ee[2] + 16, (ee[1] + ee[3]) / 2 - 60), (2, se[2] + 14, se[3] + 14), (3, (mx[0] + mx[2]) / 2, mx[3] + 18), (4, mid(sp)[0], mid(sp)[1] + 22), (5, mid(dv)[0], dv[3] - 150)],
         ['<b>가장자리를 끌면 창이 커지고 작아져요</b> — 위 · 아래 · 양옆 어디든(그림에서만 붉게 · 실제로는 마우스를 올리면 화살표 모양이 바뀌어요). 창은 가운데라 양쪽으로 함께 늘어요',
          '<b>모서리</b> — 가로 · 세로를 한 번에. 정한 크기는 이 기기에 기억해서 다음에 열어도 그 크기',
          '<b>화면 가득</b> — 한 번 누르면 창이 화면 끝까지 · 다시 누르면 원래 크기',
          '<b>머리 줄 빈 곳을 두 번</b> — 화면 가득과 같은 일',
          '<b>그림과 메모 사이 선</b> — 끌어서 메모 칸을 넓히거나 좁혀요(이 기기에 기억)'])
    W("document.getElementById('fig-rs').remove()")

    # 3 라벨 붙이기 — 고르는 창
    page.click('.sx-lbadd'); page.wait_for_timeout(300)
    W("document.querySelector('.lbp input').blur()")
    lp = R(W, '.lbp'); lq = R(W, '.lbq'); ch = R(W, '.sx-lbs .lbc'); h6 = W("[...document.querySelectorAll('.lbp h6')].map(h => { const r = h.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })"); lm = R(W, '.lbm'); sx = R(W, '.sx'); mm = R(W, '.sx-memo')
    rg = [lp[0] - 90, sx[1] - 2, sx[2] + 10, max(lp[3], mm[1] + 300) + 24]
    shot(page, W, '3 - 라벨 붙이기', rg,
         [(1, ch[0] - 16, mid(ch)[1]), (2, lq[0] - 16, mid(lq)[1]), (3, h6[0][0] - 16, mid(h6[0])[1]), (4, h6[1][0] - 16, mid(h6[1])[1]), (5, lm[0] - 16, mid(lm)[1])],
         ['<b>이 장의 라벨</b> — 제목 아래 칩. 마우스를 올리면 뜻이 뜨고 ×로 떼요. ‘+’를 누르면 오른쪽 고르는 창',
          '<b>찾기 · 새로 만들기</b> — 이름을 치면 걸러지고, 없는 이름이면 Enter로 바로 만들어 붙여요(#는 안 쳐도 돼요)',
          '<b>자주 쓰는 것</b> — 많이 붙인 넷이 위에. 누르면 붙고 다시 누르면 떨어져요(창은 열린 채 — 여러 개를 연달아)',
          '<b>그 밖</b> — 가나다 순. 처음엔 ‘일곱 개로 시작’ 단추 하나로 작가님 일곱 개(#장면 #전개 #소재 #캐릭터성 #관계성 #차별적인 능력 #사회현상)가 한 번에',
          '<b>라벨 정리…</b> — 이름 · 뜻 고치기 · 지우기(그림 5). 라벨은 함 전체에 하나라 다른 묶음에서도 같은 라벨'])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # 4 라벨로 골라 보기
    page.click('.sx-lbf'); page.wait_for_timeout(250); W("[...document.querySelectorAll('body > .menu button')].find(b => b.textContent.trim().startsWith('#관계성')).click()"); page.wait_for_timeout(400)
    page.click('.sx-lbf'); page.wait_for_timeout(300)
    lf = R(W, '.sx-lbf'); mn = R(W, 'body > .menu'); rows = W("[...document.querySelectorAll('body > .menu button')].map(b => { const r = b.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })"); ths = R(W, '.sx-ths'); no = R(W, '.sx-no'); sx = R(W, '.sx')
    shot(page, W, '4 - 라벨로 골라 보기', [sx[0] - 10, sx[1] - 10, sx[2] + 10, sx[3] + 10],
         [(1, (lf[0] + lf[2]) / 2, lf[3] + 18), (2, rows[1][0] - 16, mid(rows[1])[1]), (3, ths[0] + 10, ths[1] - 14), (4, (no[0] + no[2]) / 2, no[3] + 18)],
         ['<b>머리 줄 [라벨]</b> — 고른 라벨이 단추에 보여요. 메뉴 맨 위 ‘전부’로 되돌려요',
          '<b>이 묶음에 붙은 라벨만</b> — 몇 장에 붙었는지 함께',
          '<b>띠 · 넘김 · 한눈에 모두 그 라벨의 장만</b> — #관계성인 석 장만 이어서 넘겨 봐요(번호는 원래 차례)',
          '<b>그 안에서 몇 번째</b> — 3장 가운데 2번째'])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # 5 라벨 정리 — 뜻 한 줄
    page.click('.sx-lbf'); page.wait_for_timeout(250); W("[...document.querySelectorAll('body > .menu button')].find(b => b.textContent.trim().startsWith('라벨 정리')).click()"); page.wait_for_timeout(400)
    W("document.activeElement && document.activeElement.blur()")
    W("(() => { const r = [...document.querySelectorAll('.lbdlg .lbrow')].find(x => x.querySelector('.lbname').value === '사회현상'); r.querySelector('.lbdel').click(); })()"); page.wait_for_timeout(200)
    dl = R(W, '.dlg.lbdlg'); hd = W("[...document.querySelectorAll('.lbdlg .lbh span')].map(e => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")
    sure = R(W, '.lbdlg .lbdel.sure'); ad2 = R(W, '.lbadd2')
    shot(page, W, '5 - 라벨 정리(뜻 한 줄)', [dl[0] - 24, dl[1] - 24, dl[2] + 24, dl[3] + 24],
         [(1, hd[0][2] + 16, mid(hd[0])[1]), (2, hd[1][2] + 16, mid(hd[1])[1]), (3, hd[2][0] - 16, mid(hd[2])[1]), (4, sure[2] + 16, mid(sure)[1]), (5, ad2[2] + 16, mid(ad2)[1])],
         ['<b>이름</b> — 눌러서 고치면 붙어 있던 모든 장에 그대로',
          '<b>뜻 한 줄</b> — 이 라벨을 언제 붙이는지. 장의 칩에 마우스를 올리면 떠요(작가님이 23:34에 ‘포함’이라 하신 칸)',
          '<b>붙인 수</b> — 함 전체에서 몇 장에 붙었는지',
          '<b>지우기는 두 번</b> — 한 번 누르면 ‘지울까요?’ · 한 번 더 누르면 장에서도 떨어져요',
          '<b>새 라벨</b> — 여기서도 만들어요(이름 · 뜻을 바로 적음)'])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # 6 장 차례 — 한눈에서 끌어 옮김
    page.click('.sx-lbf'); page.wait_for_timeout(250); W("[...document.querySelectorAll('body > .menu button')].find(b => b.textContent.trim().startsWith('전부')).click()"); page.wait_for_timeout(300)
    page.click('.sx-view [data-v=grid]'); page.wait_for_timeout(500)
    c2 = R(W, '.sx-gc:nth-child(2)'); c5 = R(W, '.sx-gc:nth-child(5)')
    page.mouse.move(*mid(c2)); page.mouse.down(); page.mouse.move(mid(c2)[0] + 24, mid(c2)[1] + 6, steps=3); page.mouse.move(c5[2] - 10, mid(c5)[1] + 16, steps=10); page.wait_for_timeout(250)
    gh = R(W, '.sx-ghost'); ins = R(W, '.sx-ins'); dc = R(W, '.sx-gc.drag'); lb = R(W, '.sx-gc .lb'); sx = R(W, '.sx'); gb = W("Math.max(...[...document.querySelectorAll('.sx-gc')].map(e => e.getBoundingClientRect().bottom))")
    shot(page, W, '6 - 장 차례 바꾸기', [sx[0] - 10, sx[1] - 10, sx[2] + 10, gb + 40],
         [(1, mid(dc)[0], dc[1] - 16), (2, gh[2] + 16, gh[1] + 8), (3, (ins[0] + ins[2]) / 2, ins[1] - 16), (4, lb[0] - 14, mid(lb)[1])],
         ['<b>한눈에 보기에서 카드를 끌어요</b> — 끄는 동안 원래 자리는 흐리게',
          '<b>따라오는 작은 그림</b> — 창 위아래 끝으로 가면 저절로 굴러요',
          '<b>놓일 자리</b> — 이 줄 자리에 들어가요. 놓으면 ‘2번째 장을 5번째로 옮겼어요 [되돌리기]’ 알림',
          '<b>카드에도 라벨</b> — 키보드로는 카드를 고르고 Alt + ← → 로 한 칸씩. 라벨로 골라 보는 중에는 옮기기를 쉬어요(빠진 장 사이가 헷갈리지 않게)'])
    page.mouse.up(); page.wait_for_timeout(400); page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # 2 폭으로 굴려 읽기 — 소설 PDF · 화면 가득
    wid = W("Shots.create(Canvas.curZone().id, null, { name: '겨울 온실 2권' })"); page.wait_for_timeout(700)
    W("async (a) => { const u = Uint8Array.from(atob(a[1]), c => c.charCodeAt(0)); Shots.addFiles(a[0], [new File([u], '겨울 온실 2권.pdf', { type: 'application/pdf' })]); }", [wid, base64.b64encode(NOVEL).decode()]); wait_up(page, W)
    if not W("document.querySelector('.sx').classList.contains('max')"): page.click('.sx-max'); page.wait_for_timeout(300)
    page.click('.sx-wfit [data-f=width]'); page.wait_for_timeout(300)
    page.keyboard.press('ArrowRight'); drawn(page, W)
    W("(() => { const p = document.querySelector('.sx-pg'), im = document.querySelector('.sx-pg > .sx-im'); p.scrollTop = Math.round(im.offsetTop + im.offsetHeight * 0.085); })()"); page.wait_for_timeout(1400)
    W("document.activeElement && document.activeElement.blur()")
    wf = R(W, '.sx-wfit'); pg = R(W, '.sx-pg'); mx = R(W, '.sx-max'); sx = R(W, '.sx')
    shot(page, W, '2 - 폭으로 굴려 읽기', [0, 0, 1400, 900],
         [(1, (mx[0] + mx[2]) / 2, mx[3] + 18), (2, (wf[0] + wf[2]) / 2, wf[3] + 18), (3, pg[0] + 40, pg[1] + 46), (4, (pg[0] + pg[2]) / 2, pg[3] - 26)],
         ['<b>화면 가득</b> — 창이 화면 끝까지(Esc로 닫기는 그대로)',
          '<b>창에서도 [전체 | 폭]</b> — 폭이면 쪽이 판 폭에 꽉 차요(원본의 2배까지). 묶음마다 기억 — 이 묶음은 늘 폭으로 열려요',
          '<b>원본에서 바로 그려요</b> — 창 크기가 바뀔 때마다 그 크기로 다시 그려서 글자가 뭉개지지 않아요(더 키우려면 그림을 눌러 크게 보기)',
          '<b>아래로 굴려 읽기</b> — 휠 · 스페이스로 한 화면씩. 끝에서 멈췄다가 다시 굴리면(또는 스페이스) 다음 쪽 맨 위부터 · Shift+스페이스는 거꾸로'])

    # 7 100MB 넘는 PDF — 설정 안내 ②
    page.click('.sx-top .sx-add'); page.wait_for_timeout(300); W("[...document.querySelectorAll('body > .menu button')].find(b => b.textContent.trim().startsWith('PDF 설정 안내')).click()"); page.wait_for_timeout(400)
    page.click('.sx-gtabs [data-g="2"]'); page.wait_for_timeout(250); W("document.activeElement && document.activeElement.blur()")
    dl = R(W, '.dlg.sx-guide'); tb = R(W, '.sx-gtabs'); P2 = '.sx-gp[data-g="2"]'
    op = R(W, P2 + ' .sx-gopen'); cp = R(W, P2 + ' .sx-gcopy'); gl = R(W, P2 + ' .sx-gline'); li = W("[...document.querySelectorAll('.sx-gp[data-g=\"2\"] .sx-gd > li > b')].map(l => { const g = document.createRange(); g.selectNodeContents(l); const r = g.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")
    shot(page, W, '7 - 100MB 넘는 PDF 올리기(필요할 때만)', [dl[0] - 24, dl[1] - 24, dl[2] + 24, dl[3] + 24],
         [(1, tb[0] - 14, mid(tb)[1]), (2, op[2] + 16, mid(op)[1]), (3, li[1][2] + 18, mid(li[1])[1]), (4, cp[2] + 16, mid(cp)[1]), (5, li[3][2] + 18, mid(li[3])[1])],
         ['<b>두 갈래</b> — ① 이미 끝낸 설정(새로 고침 뒤 PDF 펼치기) ② 100MB 넘는 PDF. 장면 넣기 › ‘PDF 설정 안내…’로 언제든 열려요',
          '<b>규칙 열기</b> — 새 탭에서 Firebase › Storage › 규칙 화면이 바로 열려요',
          '<b>규칙 글을 전부 지우기</b> — 글 칸을 한 번 누르고 Ctrl + A → Delete',
          '<b>규칙 복사 → 붙여 넣기</b> — 지금 규칙과 같고 노랗게 칠한 숫자 하나만(100 → 2000) 달라요. 2GB까지 받아요 · 남이 함을 엿볼 수 없게 막은 줄은 그대로',
          '<b>위쪽 ‘게시’</b> — ‘게시됨’이 보이면 끝. 영상함으로 돌아와 그 PDF를 다시 넣어요'])
    b.close()
