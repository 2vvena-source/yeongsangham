# 영상함 그림 도구(dev/fig) — v9.15 보고 그림(책 다듬기 4단계: 퀘스트 수첩의 [예정] · [목록] + 그림은 그림만 · [이 쪽만]은 어느 화면에서나). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep915.py [번호 …] → /tmp/vbox-fig/out/v9.15 그림 NN - ….png   (책 속 글과 그림은 전부 지어낸 예시)
#   1 예정(줄공책 + 무엇부터 할까)   2 목록(묶어 보기 · 거르기 · 의뢰서)   3 그림은 그림만(전 | 지금)   4 [이 쪽만] — 평소 화면에서
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep914.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep914 · rep911의 도구(cut · STAGE · PIC · R · want …)
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.15 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
OLD = """() => { const cut = []; for (const s of document.styleSheets) { let L; try { L = s.cssRules; } catch (e) { continue; } for (let i = L.length - 1; i >= 0; i--) { const t = L[i].selectorText || ''; if (/\\.bkz.*\\.dx-plate/.test(t)) { cut.push(t); s.deleteRule(i); } } } return cut; }"""   # 이 판에서 더한 ‘그림은 그림만’ 규칙을 걷어 전의 모습으로

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    def fresh():
        ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page(); page.set_default_timeout(15000)
        page.goto(URL); page.wait_for_timeout(1800); page.evaluate(STYLE); page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(900)
        page.evaluate("(() => { const s = document.createElement('style'); s.textContent = '.backdrop.bk-bd{align-items:flex-start!important}.dx.bk{height:868px!important;max-height:868px!important}'; document.head.appendChild(s); })()"); return page   # 책 창은 보통 화면 높이만큼 — 아래는 범례 자리
    page = fresh(); W = page.evaluate; z = W("Canvas.curZone().id"); im = W(PIC)
    def book(tpl, name):
        w = W("([z, t, n]) => Book.create(z, t, { open: false, name: n })", [z, tpl, name]); page.wait_for_timeout(400); W("(w) => Book.open(w)", w); page.wait_for_timeout(700); page.click('.bk-fillsmp'); page.wait_for_timeout(700); return w
    def calm(blur=True):
        if blur: W("document.activeElement && document.activeElement.blur()")
        W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')"); page.mouse.move(4, 4); page.wait_for_timeout(300)
    row = lambda h, s: W("([h, s]) => { const l = [...document.querySelectorAll('.bv-ln')].find(x => x.querySelector('.bv-t').value === h), r = l.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }", [h, s])
    lrow = lambda h, s: W("([h, s]) => { const l = [...document.querySelectorAll('.bv-row')].find(x => x.querySelector('.bv-tt b').textContent === h), r = l.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }", [h, s])

    # ---- 1 예정 — 쏟아 적고, 나중에 판에 놓기
    if want(1):
        book('quest', '연재 준비'); page.click('.dx-tabs [data-vw="plan"]'); page.wait_for_timeout(400)
        # 끄는 중의 모습 — ‘겨울 외투 이름 찾아보기’를 판의 가운데 칸으로
        page.hover('.bv-ln:nth-child(5)'); g = row('겨울 외투 이름 찾아보기', '.bv-grip'); c = R(W, '.bv-cell[data-pr="2"][data-im="2"]')
        page.mouse.move(*mid(g)); page.mouse.down(); page.mouse.move(mid(g)[0] + 6, mid(g)[1] + 4)
        for i in range(1, 9): page.mouse.move(mid(g)[0] + (c[0] + 26 - mid(g)[0]) * i / 8, mid(g)[1] + (mid(c)[1] - mid(g)[1]) * i / 8)
        page.wait_for_timeout(250); W("document.querySelector('.bv-nw') && (document.querySelector('.bv-nw').value = '비 오는 날의 장갑')")
        d = R(W, '.dx.bk'); nw, tg, gh, mk, tb = R(W, '.bv-ln.new .bv-mk'), row('표지 작가님께 답장', '.bv-ps'), R(W, '.zb-ghost'), row('온실 사진 열 장 찾기', '.bv-mk'), R(W, '.dx-tabs [data-dst="ing"]')
        shot(page, W, '01 - 예정', [d[0] - 14, max(0, d[1] - 14), d[2] + 14, d[3] + 14], [(1, nw[0] - 15, mid(nw)[1]), (2, tg[0] - 16, mid(tg)[1]), (3, mid(gh)[0], gh[3] + 20), (4, mk[0] - 15, mid(mk)[1]), (5, tb[2] + 6, tb[1] + 1)],
             ['<b>떠오르는 대로 쓰고 Enter</b> — 정리하지 않고 줄부터 쌓아요. 여러 줄을 붙여넣으면 줄마다 하나예요',
              '<b>줄 끝에 #태그 · 금요일까지 · 1/5까지</b> — 글에서 빠져 태그와 기한으로 붙어요. 이 자리를 눌러 정해도 돼요',
              '<b>줄을 끌어 판에 놓기</b> — 가로는 우선도(먼저 → 나중), 세로는 중요도. 한 번에 둘 다 정해져요',
              '<b>줄 앞의 동그라미</b> — 누르면 상태를 바꿔요. 진행 중으로 바꾸면 의뢰서 한 쪽이 돼요',
              '<b>책 오른쪽 귀</b> — 목록 · 예정 · 진행 중 · 완료 · 미룸. 줄을 여기에 끌어다 놓아도 상태가 바뀌어요'])
        page.mouse.up(); page.wait_for_timeout(600); W("Book.close()"); page.wait_for_timeout(300)

    # ---- 2 목록
    if want(2):
        book('quest', '연재 준비'); page.click('.bv-md [data-md="due"]'); page.wait_for_timeout(300); calm()
        d = R(W, '.dx.bk'); md, tf, mk, ps, ct, go = R(W, '.bv-md'), R(W, '.bv-tf'), lrow('연재 요일 정하기', '.bv-mk'), lrow('3화 고백 대사 지우기', '.bv-ps'), R(W, '.bv-ct'), R(W, '.bv-cft [data-open]')
        shot(page, W, '02 - 목록', [d[0] - 14, max(0, d[1] - 14), d[2] + 14, d[3] + 14], [(1, md[2] + 18, mid(md)[1]), (2, tf[0] - 16, tf[1] + 11), (3, mk[0] - 14, mid(mk)[1]), (4, ps[2] + 18, mid(ps)[1]), (5, ct[0] - 20, mid(ct)[1]), (6, go[2] + 18, mid(go)[1])],
             ['<b>묶어 보기</b> — 상태 · 기한 · 우선도 · 중요도 · 태그. 줄을 다른 묶음에 끌어다 놓으면 그 값으로 바뀌어요',
              '<b>태그로 거르기</b> — 누른 태그가 붙은 것만 보여요',
              '<b>상태</b> — 줄에서 바로 바꿔요',
              '<b>태그 · 우선도(리본의 번호) · 중요도(점 셋) · 남은 날</b> — 정하지 않은 것은 안 보이고, 줄에 마우스를 올리면 자리가 나와요',
              '<b>고른 퀘스트의 의뢰서</b> — 할 일은 여기서 바로 표시할 수 있어요',
              '<b>펼쳐서 쓰기</b> — 그 퀘스트의 쪽으로 가요(줄을 두 번 눌러도)'])
        W("Book.close()"); page.wait_for_timeout(300)

    # ---- 3 그림은 그림만 — 전 | 지금
    if want(3):
        book('mag', '손끝 수첩'); W("(im) => { const b = Book.view.body; b.ents[0].its[0].im = im; document.querySelector('.dx-pg.r .dx-t').value = '언덕 위의 온실'; Book.zMode(false); }", im); page.wait_for_timeout(600); calm()
        rg = R(W, '.dx-pg.r'); tt = R(W, '.dx-pg.r .dx-t'); r = [rg[0] + 14, rg[1] + 2, rg[2] - 14, tt[3] + 7]; now = cut(page, r); pn = R(W, '.dx-plate img')
        W(OLD); page.wait_for_timeout(300); tt = R(W, '.dx-pg.r .dx-t'); r0 = [rg[0] + 14, rg[1] + 2, rg[2] - 14, tt[3] + 7]; old = cut(page, r0); po = R(W, '.dx-plate')
        w1 = 640; k = w1 / (r[2] - r[0]); H = (r0[3] - r0[1]) * k
        p = W(STAGE, [[{'src': old, 'x': 40, 'y': 34, 'w': w1, 'cap': '전'}, {'src': now, 'x': 720, 'y': 34, 'w': w1, 'cap': '지금'}], 1400, 34 + 30 + H + 40])
        a1 = (p[0][0] + (mid(po)[0] - r0[0]) * k, p[0][1] + (po[1] + 20 - r0[1]) * k); a2 = (p[1][0] + (pn[0] - r[0]) * k + 26, p[1][1] + (pn[1] - r[1]) * k + 26)
        shot(page, W, '03 - 그림은 그림만', [0, 0, 1400, max(p[0][3], p[1][3]) + 26], [(1, a1[0], a1[1]), (2, a2[0], a2[1])],
             ['<b>전</b> — 그림마다 테두리가 있고, 칸의 비율과 다르면 위아래에 진한 띠가 남았어요',
              '<b>지금</b> — 그림만 보여요. 칸의 높이가 그림을 따라가서 남는 자리가 없어요(여섯 틀 전부 · 얼굴과 배너 그림도)'])
        page.context.close(); page = fresh(); W = page.evaluate; z = W("Canvas.curZone().id"); im = W(PIC)

    # ---- 4 [이 쪽만] — 평소 화면에서
    if want(4):
        book('people', '겨울 온실 사람들'); W("Book.view.eid = Book.view.body.ents.find(e => e.h === '카일').id; Book.zMode(false)"); page.wait_for_timeout(400); calm()
        T = '.dx-pg.l .bk-fd[data-f="prof"] .cn'; O = '.dx-pg.l .bk-fd[data-f="prof"] .bk-only'; page.hover(T); page.wait_for_timeout(300)
        pg = R(W, '.dx-pg.l'); gp = R(W, '.dx-pg.l .bk-fd[data-f="prof"]'); r1 = [pg[0] + 8, pg[1] + 4, pg[2] - 8, gp[3] + 10]; a = cut(page, r1); o1 = R(W, O)
        page.click(O); page.wait_for_timeout(350); page.keyboard.press('Control+A'); page.keyboard.type('전과 기록'); page.keyboard.press('Enter'); page.wait_for_timeout(350); page.hover(T); page.wait_for_timeout(300); r3 = r1; c = cut(page, r3); o2 = R(W, O)
        w1 = 640; k = w1 / (r1[2] - r1[0]); H1 = (r1[3] - r1[1]) * k
        p = W(STAGE, [[{'src': a, 'x': 40, 'y': 34, 'w': w1, 'cap': '평소 화면 — 제목에 마우스를 올리면'}, {'src': c, 'x': 720, 'y': 34, 'w': w1, 'cap': '켜고 바꾼 뒤'}], 1400, 34 + 30 + H1 + 40])
        m1 = (p[0][0] + (o1[2] + 16 - r1[0]) * k, p[0][1] + (mid(o1)[1] - r1[1]) * k); m2 = (p[1][0] + (o2[2] + 16 - r3[0]) * k, p[1][1] + (mid(o2)[1] - r3[1]) * k)
        shot(page, W, '04 - 이 쪽만', [0, 0, 1400, max(p[0][3], p[1][3]) + 26], [(1, m1[0], m1[1]), (2, m2[0], m2[1])],
             ['<b>제목 옆 [이 쪽만]</b> — 누르고 제목을 쓰면 이 쪽에서만 바뀌어요. 다른 쪽은 그대로예요',
              '<b>나중에 언제든</b> — 제목에 마우스를 올리면 켜 둔 표시가 보이고, 다시 누르면 책의 제목으로 돌아가요'])
        W("document.getElementById('fig-stage').remove(); Book.close()"); page.wait_for_timeout(300)
    b.close()
print('done')
