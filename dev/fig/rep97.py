# 영상함 그림 도구(dev/fig) — v9.7 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep97.py → /tmp/vbox-fig/out/v9.7 그림 N - ….png  (만화 쪽은 견본 3 그림 — 지어낸 것)
#   1 핀 줄(한 줄 · 문서 단추)   2 핀 문서   3 고른 장 쟁반   4 다른 묶음은 표지로   5 이어지는 메모   6 사건 강도 1~5단계
#   7 라벨 · 장 수 표시(설정)   8 마우스를 올릴 때만   9 영감 카드 놓을 곳(어느 존)   10 보관 용량 합계 보는 곳
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep92.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep91 · rep90 도구 + drag · mid · labels
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.7 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
def at(W, sel, fx, fy):
    r = R(W, sel); return (r[0] + (r[2] - r[0]) * fx, r[1] + (r[3] - r[1]) * fy)
MENU_R = "(() => { const m = document.querySelector('body > .menu'); const b = m.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()"
SUB_R = "(() => { const m = document.querySelector('.menu.msub'); const b = m.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()"
ITEM_R = "(t => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(t)).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })"
VIDW = lambda zid, wid='wv': f"""tx(null, put => put('items', '{wid}', {{ kind: 'video', zone: '{zid}', x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'rofanCCCCC3', kind2: 'video', url: 'https://www.youtube.com/watch?v=rofanCCCCC3', title: '비 오는 날 재회', channel: '로판 연구소', dur: '24:10', memo: '', createdAt: Date.now() }}), {{ quiet: true, raw: true }}); App.render();"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    ZV = W("Canvas.curZone().id")
    for sp in ('scrap', 'story'):
        W(f"App.setSpace('{sp}')"); page.wait_for_timeout(700)
    W("App.setSpace('input')"); page.wait_for_timeout(900)
    W("(() => { const p = M.pages()[0]; Store.write('pages', p.id, Object.assign({}, p, { name: '겨울 온실' })); })()"); page.wait_for_timeout(300)
    z = W("Canvas.curZone().id")

    # 다른 묶음 둘(표지로 고르기에 쓸 것) — 먼저 만들어 둠
    o1 = W("(z) => Shots.create(z, { x: 400, y: 50 }, { name: '고백 장면 모음', open: false })", z); page.wait_for_timeout(400)
    W(MAKE, [PAGE_SRC, 8]); W("(wid) => Shots.addFiles(wid, window.__files.slice(4, 7))", o1); wait_up(page, W)
    o2 = W("(z) => Shots.create(z, { x: 760, y: 50 }, { name: '손 · 시선 연출', open: false })", z); page.wait_for_timeout(400)
    W("(wid) => Shots.addFiles(wid, [window.__files[2], window.__files[0], window.__files[5], window.__files[7]])", o2); wait_up(page, W)
    if W("!!Shots.view"): W("Shots.close()"); page.wait_for_timeout(400)

    # 묶음 하나(만화 8쪽)
    sid = W("(z) => Shots.create(z, { x: 40, y: 50 }, { name: '겨울 온실 1권' })", z); page.wait_for_timeout(600)
    W("(wid) => Shots.addFiles(wid, window.__files)", sid); wait_up(page, W)
    W("Labels.seed()"); page.wait_for_timeout(200)
    sx = R(W, '.sx'); FULL = [sx[0] - 30, sx[1] - 10, sx[2] + 30, sx[3] + 10]

    # ---- 2 핀 문서(먼저 — 쓰는 모습) · 1 핀 줄
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(500)
    page.fill('.sx-t', '손이 먼저 나간다'); page.keyboard.press('Escape'); page.wait_for_timeout(150)
    page.click('.sx-pinadd'); page.wait_for_timeout(200); page.mouse.click(*at(W, '.sx-im', 0.64, 0.56)); page.wait_for_timeout(300)
    page.keyboard.type('장갑 — 얼굴 대신 손만 크게'); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    page.click('.sx-pinadd'); page.wait_for_timeout(200); page.mouse.click(*at(W, '.sx-im', 0.3, 0.24)); page.wait_for_timeout(300)
    page.keyboard.type('‘슥’ — 효과음 한 글자가 대사 노릇'); page.keyboard.press('Enter'); page.wait_for_timeout(300)
    page.click('.sx-pr:nth-child(1) .sx-pdo'); page.wait_for_timeout(1200)
    page.keyboard.type('## 왜 얼굴이 아니라 손인가'); page.keyboard.press('Enter'); page.wait_for_timeout(120)
    page.keyboard.type('표정을 보여 주면 마음이 다 읽힌다. 손만 보여 주니 독자가 표정을 상상한다.'); page.keyboard.press('Enter'); page.wait_for_timeout(120)
    page.keyboard.type('온기를 물건에 실었다'); page.keyboard.press('Shift+Home'); page.wait_for_timeout(100); page.click('.sx-pdbar [data-tool=b]'); page.wait_for_timeout(150); page.click('.sx-pdbar [data-tool=hl]'); page.wait_for_timeout(300)
    if W("!!document.querySelector('body > .menu, .pal, .hlpal')"): page.keyboard.press('Escape'); page.wait_for_timeout(200)
    page.click('.sx-pded .bt >> nth=2'); page.keyboard.press('End'); page.keyboard.type(' — 장갑이 손보다 먼저 닿는다.'); page.keyboard.press('Enter'); page.wait_for_timeout(120)
    page.click('.sx-pdbar [data-tool=bullet]'); page.wait_for_timeout(150)
    page.keyboard.type('내 글 3화 — 고백 직전에 손만 쓰기'); page.keyboard.press('Enter'); page.keyboard.type('시선은 일부러 안 마주치게'); page.wait_for_timeout(1700)
    print('pin doc', W("JSON.stringify(Shots.view.body.pages[2].pins[0].d.blocks.map(b => [b.type, (b.runs || []).map(r => r.t).join('').slice(0, 14)]))"))
    bk = R(W, '.sx-pdback'); st = R(W, '.sx-pdst'); tt = R(W, '.sx-pdt'); br = R(W, '.sx-pdbar'); ed = R(W, '.sx-pdhost'); hp = R(W, '.sx-pin.hot')
    shot(page, W, '2 - 핀 문서', FULL,
         [(1, hp[0] - 16, mid(hp)[1]), (2, tt[0] - 18, mid(tt)[1]), (3, br[0] - 18, mid(br)[1]), (4, ed[0] - 18, ed[1] + 60), (5, st[0] - 18, mid(st)[1]), (6, bk[0] - 18, mid(bk)[1])],
         ['<b>지금 쓰는 핀</b> — 그림에서 그 핀이 진하게 보여요(다른 핀을 누르면 그 핀의 글로 바뀌어요)',
          '<b>핀 번호 + 한 줄</b> — 한 줄 메모는 그대로 제목 자리에(여기서 고쳐도 돼요)',
          '<b>서식 줄</b> — 글 종류(제목 · 본문) · 굵게 · 기울임 · 밑줄 · 취소선 · 글자색 · 형광 · 목록 · 번호 · 체크 · 인용 · 링크 · 서식 지우기. 문서 위젯과 같은 편집기라 <b>/</b> 메뉴 · <b>##</b> 같은 단축도 그대로',
          '<b>글</b> — 길게, 서식 그대로. 쓰는 동안 메모 칸이 조금 넓어져요',
          '<b>글자 수</b> — 적는 대로 저절로 저장',
          '<b>← 이 장의 메모</b> — 돌아가기(Esc 두 번 · 장을 넘겨도 저장되고 닫혀요)'])
    page.click('.sx-pdback'); page.wait_for_timeout(500)
    W("document.querySelector('.sx-memo').scrollTop = 0; document.activeElement && document.activeElement.blur()"); page.mouse.move(700, 1120); page.wait_for_timeout(200)
    r1 = R(W, '.sx-pr:nth-child(1) .sx-pt'); do = R(W, '.sx-pr:nth-child(1) .sx-pdo'); pv = R(W, '.sx-pr:nth-child(1) .sx-pdv'); d2 = R(W, '.sx-pr:nth-child(2) .sx-pdo'); p1 = R(W, '.sx-pin'); mm = R(W, '.sx-memo')
    shot(page, W, '1 - 핀 줄', FULL,
         [(1, r1[0] - 44, mid(r1)[1]), (2, do[2] + 30, mid(do)[1] - 6), (3, pv[0] - 44, mid(pv)[1] + 6), (4, d2[2] + 30, mid(d2)[1]), (5, p1[0] - 16, mid(p1)[1])],
         ['<b>한 줄</b> — 지금처럼 핀마다 한 줄(그대로 써도 돼요)',
          '<b>문서 단추</b> — 누르면 그 핀의 글 한 편(그림 2). 글이 있으면 색이 들어오고 글자 수가 붙어요',
          '<b>글 첫머리</b> — 문서에 쓴 글의 앞부분이 한 줄 밑에 비쳐요(눌러도 열려요)',
          '<b>아직 한 줄만인 핀</b> — 문서 그림만(누르면 빈 글에서 시작)',
          '<b>그림의 핀을 두 번 누르기</b> — 그 핀의 문서가 바로 열려요'])

    # ---- 6 사건 강도 1~5단계
    page.click('.sx-evt'); page.wait_for_timeout(300); page.keyboard.press('Home'); page.wait_for_timeout(200)
    for e in [1, 2, 5, 3, 4, 4, 2, 1]:
        page.keyboard.press(str(e)); page.wait_for_timeout(80); page.keyboard.press('ArrowRight'); page.wait_for_timeout(120)
    page.click('.sx-th:nth-child(4)'); page.wait_for_timeout(400)
    W("document.querySelector('.sx-memo').scrollTop = 0"); page.mouse.move(700, 1120); page.wait_for_timeout(200)
    er = R(W, '.sx-ev'); es = R(W, '.sx-evs'); ew = R(W, '.sx-evw'); mm = R(W, '.sx-memo')
    shot(page, W, '6 - 사건 강도 1~5단계', [mm[0] - 60, mm[1] - 6, mm[2] + 2, er[3] + 90],
         [(1, er[0] - 18, mid(er)[1]), (2, ew[2] - 4, ew[1] - 20)],
         ['<b>막대 다섯</b> — 1단계부터 5단계까지(누르거나 숫자 키 1~5 · 다시 누르면 지움)',
          '<b>이름</b> — ‘잔잔 · 술렁 · 고조 · 격렬 · 절정’ 대신 그냥 <b>n단계</b>'])
    page.click('.sx-evt'); page.wait_for_timeout(250)

    # ---- 3 고른 장 쟁반
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(300)
    page.click('.sx-th:nth-child(6)', modifiers=['Shift']); page.wait_for_timeout(400)
    page.hover('.sx-act[data-a=run]'); page.wait_for_timeout(250)
    tp = R(W, '.sx-trp'); a1 = R(W, '.sx-act[data-a=run]'); a2 = R(W, '.sx-act[data-a=new]'); a3 = R(W, '.sx-act[data-a=doc]'); a4 = R(W, '.sx-act[data-a=to]'); e4 = R(W, '.sx-act[data-a=to] > em'); hd = R(W, '.sx-trcopy'); t3 = R(W, '.sx-th:nth-child(3)'); t6 = R(W, '.sx-th:nth-child(6)'); tn = R(W, '.sx-trn'); sa = R(W, '.sx-sall')
    shot(page, W, '3 - 고른 장 쟁반', FULL,
         [(1, t6[2] + 22, t6[1] + 16), (2, tp[0] + 6, tp[1] + 4), (3, a1[0] + 4, a1[1] + 2), (4, a2[0] + 4, a2[1] + 2), (5, a3[0] + 4, a3[1] + 2), (6, a4[0] + 4, a4[1] + 2), (7, e4[2] + 26, mid(e4)[1]), (8, sa[0] - 18, mid(sa)[1])],
         ['<b>고르기</b> — 띠에서 3쪽을 보다가 6쪽을 <b>Shift</b>+누르면(하나씩은 Ctrl) 아래에 쟁반이 떠요',
          '<b>무엇을</b> — 왼쪽에 고른 장이 그대로(작은 그림)',
          '<b>한 흐름으로 묶기</b> — 이 묶음 안에서 3–6쪽을 한 줄로 잇기(그림 5). 손을 올리면 띠에서 묶일 쪽이 먹색 테로 미리 보여요',
          '<b>새 묶음 만들기</b> — 고른 장만 담은 새 위젯이 판에 생겨요',
          '<b>문서로 만들기</b> — 그림 · 메모 · 핀(핀 문서도 서식 그대로)이 문서 한 편으로',
          '<b>다른 묶음에 넣기</b> — 이미 있는 묶음 끝에(여럿이면 표지를 보고 골라요 · 그림 4)',
          '<b>어디에 생기는지</b> — 카드마다 맨 아래 한 줄(‘기본’ 구역에 새 위젯 · 새 문서 · 묶음 2개 중에 골라요). 누르면 바로 되고, 알림에 ‘되돌리기’ · ‘열어 보기’',
          '<b>머리 줄</b> — 고른 수 · 범위 · 전부 고르기 · 글로 복사 · ✕(그만 — Esc도)'])

    # ---- 4 다른 묶음은 표지로
    page.click('.sx-act[data-a=to]'); page.wait_for_timeout(400); page.mouse.move(700, 1120); page.wait_for_timeout(200)
    tr = R(W, '.sx-tray'); bk = R(W, '.sx-trback'); g1 = R(W, '.sx-tgt:nth-child(1)'); g2 = R(W, '.sx-tgt:nth-child(2)'); n2 = R(W, '.sx-tgt:nth-child(2) > em'); st2 = R(W, '.sx-strip')
    shot(page, W, '4 - 다른 묶음은 표지로', [tr[0] - 70, tr[1] - 30, tr[2] + 70, st2[3] + 4],
         [(1, bk[0] - 18, mid(bk)[1]), (2, g1[2] + 4, g1[1] + 8), (3, g2[2] + 22, mid(n2)[1])],
         ['<b>어느 묶음에 넣을까요?</b> — ‘다른 묶음에 넣기’를 누르면 쟁반이 묶음 고르기로 바뀌어요. ← 로 돌아가요(Esc도)',
          '<b>묶음마다 표지</b> — 판에 있는 그 위젯의 앞 장들 그대로(이름만 읽지 않아도 알아봐요). 누르면 고른 장이 그 묶음 끝에 들어가요',
          '<b>이름 · 장 수 · 어느 존</b> — 다른 존의 묶음도 나와요(지금 존의 것이 앞)'])
    page.click('.sx-trback'); page.wait_for_timeout(250)

    # ---- 5 이어지는 메모
    page.click('.sx-act[data-a=run]'); page.wait_for_timeout(600)
    page.fill('.sx-r1', '엇갈리다 처음 같은 칸에'); page.wait_for_timeout(100)
    rows = [('오해 — 등을 돌린 채 한 마디', ''), ('엇갈림 — 둘이 다른 칸에', '같은 방인데 칸을 나눠서 멀어 보이게 했다'), ('장갑', ''), ('뒤늦게 앎 — 처음 같은 칸', '')]
    for i, (t, y) in enumerate(rows):
        page.click(f'.sx-rc:nth-child({i + 1}) .sx-rc1'); page.wait_for_timeout(200)
        if i == 0: page.keyboard.press('Control+a')
        page.keyboard.type(t); page.wait_for_timeout(80)
        if y: page.keyboard.press('Enter'); page.keyboard.type(y); page.wait_for_timeout(80)
    page.fill('.sx-ry', '네 쪽 동안 둘이 한 칸에 같이 나오지 않다가 6쪽에서 처음 같은 칸에 선다 — 대사 없이도 풀렸다는 걸 안다.'); page.wait_for_timeout(100)
    page.keyboard.press('Escape'); page.wait_for_timeout(150)
    page.click('.sx-rlbadd'); page.wait_for_timeout(300); page.keyboard.type('관계성'); page.wait_for_timeout(200); page.keyboard.press('Enter'); page.wait_for_timeout(250); page.keyboard.press('Escape'); page.wait_for_timeout(250)
    page.click('.sx-rc:nth-child(2) .sx-rcb'); page.wait_for_timeout(400)
    W("document.querySelector('.sx-memo').scrollTop = 0; document.activeElement && document.activeElement.blur()"); page.mouse.move(700, 1120); page.wait_for_timeout(250)
    rl = R(W, '.sx-runlb'); rs = R(W, '.sx-rsw'); r1 = R(W, '.sx-r1'); c1 = R(W, '.sx-rc:nth-child(1)'); c2 = R(W, '.sx-rc:nth-child(2)'); ry = R(W, '.sx-ry'); rx = R(W, '.sx-runx'); cb = R(W, '.sx-rc:nth-child(3) .sx-rcb')
    shot(page, W, '5 - 이어지는 메모', FULL,
         [(1, rl[2] + 16, mid(rl)[1]), (2, rs[0] - 16, mid(rs)[1]), (3, r1[0] - 20, mid(r1)[1]), (4, c1[0] - 22, mid(c1)[1]), (5, c2[0] - 22, mid(c2)[1]), (6, cb[0] - 22, mid(cb)[1]), (7, ry[0] - 20, mid(ry)[1]), (8, rx[0] - 16, mid(rx)[1])],
         ['<b>띠 위 한 줄</b> — 3–6쪽이 한 흐름. 첫 쪽 위 이름표에 흐름의 이름',
          '<b>[이 장 | 이어진 장면]</b> — 흐름 안의 쪽에서는 메모 칸을 둘로 바꿔 봐요',
          '<b>흐름의 이름</b> — 무엇이 이어지나 · 그 아래 라벨',
          '<b>쪽마다의 메모가 한 줄에 꿰여 이어져요</b> — 작은 그림 · 쪽 번호 · 그 쪽의 한 줄. [이 장]에서 적은 바로 그 글이라, 여기서 고치면 거기도 바뀌어요(대사는 없어요)',
          '<b>지금 보는 쪽</b> — 색 테 · 둘째 칸(왜 좋았나)까지 펼쳐져요. 줄에 들어가면 왼쪽 그림도 그 쪽으로 넘어가요',
          '<b>작은 그림</b> — 누르면 그 쪽으로',
          '<b>이어서 보니</b> — 흐름 전체를 보고 드는 생각 하나(그 아래 ‘내 글에 쓴다면’)',
          '<b>풀기</b> — 흐름만 풀어요(쪽마다의 메모는 그대로 · 되돌리기)'])
    W("Shots.close()"); page.wait_for_timeout(500)

    # ---- 7 라벨 · 장 수 표시(설정) · 10 보관 용량 합계 보는 곳
    lid = W("(Labels.all().find(l => l.n === '관계성') || Labels.all()[0]).id"); l2 = W("(Labels.all().find(l => l.n === '장면') || Labels.all()[1]).id")
    W("(a) => { Labels.setW(a[0], a[2], true); Labels.setW(a[1], a[3], true); }", [sid, o1, lid, l2]); page.wait_for_timeout(500)
    W("Canvas.select(null)"); page.wait_for_timeout(200)
    page.click('#gear'); page.wait_for_timeout(350)
    mr = W(MENU_R); iu = W(ITEM_R, '보관 용량'); gr = R(W, '#gear')
    shot(page, W, '10 - 보관 용량 합계 보는 곳', [mr[0] - 150, mr[1] - 60, mr[2] + 14, mr[3] + 16],
         [(1, gr[0] - 16, mid(gr)[1]), (2, mr[0] - 18, mid(iu)[1])],
         ['<b>톱니</b> — 화면 오른쪽 위, 판 번호(v9.7) 왼쪽의 단추',
          '<b>보관 용량</b> — 그 줄 오른쪽 끝 숫자가 지금까지 쓴 <b>합계</b>예요(원본 파일 전부 — 그림 속 1.4MB는 시험용). 줄을 누르면 창 맨 위 큰 숫자도 같은 값이고, 무료 5GB 눈금 · 한 달 요금 어림이 그 아래에 있어요'])
    page.click('body > .menu button:has-text("라벨 · 장 수 표시")'); page.wait_for_timeout(350)
    it = W(ITEM_R, '라벨 · 장 수 표시'); sr = W(SUB_R)
    s2 = W("(() => { const b = [...document.querySelectorAll('.menu.msub button')][1].getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()")
    shot(page, W, '7 - 라벨 · 장 수 표시(설정)', [min(mr[0], sr[0]) - 60, mr[1] - 60, max(mr[2], sr[2]) + 14, mr[3] + 16],
         [(1, gr[0] - 16, mid(gr)[1]), (2, sr[0] - 18, mid(s2)[1])],
         ['<b>톱니</b>(오른쪽 위) › <b>라벨 · 장 수 표시</b> — 줄 끝에 지금 값(늘 보임 / 올릴 때만)',
          '<b>마우스를 올릴 때만</b> — 위젯에 얹히는 라벨 꼬리표와 장면 묶음의 장 수(머리 줄 · 아래 줄)를 숨겨 두었다가, 그 위젯에 마우스를 올리면 보여 줘요(이 기기에만 · 손가락 기기는 늘 보임)'])
    page.click('.menu.msub button:has-text("마우스를 올릴 때만")'); page.wait_for_timeout(400)

    # ---- 8 마우스를 올릴 때만
    a = R(W, f'.wbw[data-wb="{sid}"]'); bb = R(W, f'.wbw[data-wb="{o1}"]'); cc = R(W, f'.wbw[data-wb="{o2}"]')
    page.mouse.move(*mid(a)); page.wait_for_timeout(350)
    lb = R(W, f'.wbw[data-wb="{sid}"] > .wlb'); cm = R(W, f'.wbw[data-wb="{sid}"] .sx-cm'); hn = R(W, f'.wbw[data-wb="{sid}"] > .wbw-h .sd-n')
    shot(page, W, '8 - 마우스를 올릴 때만', [a[0] - 40, a[1] - 60, cc[2] + 40, max(a[3], bb[3], cc[3]) + 40],
         [(1, lb[2] + 18, mid(lb)[1]), (2, hn[0] - 16, mid(hn)[1] - 26), (3, mid(bb)[0], bb[1] - 22)],
         ['<b>마우스를 올린 위젯 — 라벨 꼬리표</b>(왼쪽 아래 · 누르면 라벨 고르기)',
          '<b>장 수</b> — 머리 줄의 ‘8장’과 오른쪽 아래 ‘8장 · 메모 n’. 꼬리표와 겹치지 않게 장 수 줄은 오른쪽으로 옮겼어요',
          '<b>나머지 위젯</b> — 꼬리표 · 장 수 없이 표지만(라벨이 붙어 있어도 숨김). 톱니에서 ‘늘 보이기’로 되돌려요'])
    page.click('#gear'); page.wait_for_timeout(300); page.click('body > .menu button:has-text("라벨 · 장 수 표시")'); page.wait_for_timeout(300); page.click('.menu.msub button:has-text("늘 보이기")'); page.wait_for_timeout(300)

    # ---- 9 영감 카드 놓을 곳(어느 존)
    W("App.setSpace('video')"); page.wait_for_timeout(800)
    W(VIDW(ZV)); page.wait_for_timeout(400)
    W("void Story.pickSeedDest()"); page.wait_for_timeout(900)
    page.click('.vb-mvsp [data-sp=input]'); page.wait_for_timeout(400); page.mouse.move(700, 1120); page.wait_for_timeout(200)
    dg = R(W, '.dlg.vb-mvd'); sp = R(W, '.vb-mvsp'); rr = R(W, '.vb-mvr'); sc = R(W, '.vb-mvsecs .dpk-sec'); to = R(W, '.dpk-to')
    shot(page, W, '9 - 영감 카드 놓을 곳', [dg[0] - 50, dg[1] - 20, dg[2] + 50, dg[3] + 20],
         [(1, sp[0] - 18, mid(sp)[1]), (2, rr[0] - 18, mid(rr)[1]), (3, sc[2] + 18, mid(sc)[1]), (4, to[0] - 18, mid(to)[1])],
         ['<b>어느 존</b> — 영상함 · 스크랩존 · 이야기존 · 인풋존 어디든(전에는 이야기존만). 위 띠 탭과 같은 그림',
          '<b>그 존의 소분류 · 탭</b> — 누르는 대로 오른쪽이 바뀌어요',
          '<b>구역</b> — 반짝 그림 자리에 영감 카드가 놓여요',
          '<b>놓을 곳</b> — 존 이름부터 한 줄로. 보기 창의 ‘영감’은 여기에 바로 놓이고(이 기기에 기억), ‘＋ 위젯 › 영감 카드’는 어느 존에서나 돼요'])
    b.close()
