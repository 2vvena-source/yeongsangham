# v4.4 시험 — 갈래(작가 12/9 23:43 ‘1~3 적어주신대로 · 4는 ★ 본줄만 보이고 ‘갈래 n’으로 갈래 수만’ — 물음 그림 v44-question)
#   ① 장 ⋯ ‘여기서 갈래 치기…’(뒤 장이 있을 때만) → 이름 → 빈 메모 한 장이 갈래 머리 · 바로 씀 · 갈림목 칩 · ‘갈래 — 이름’ · 점선 · 머리 ‘본줄 n장 · 갈래 m’
#   ② 갈래 길에서 붙여넣기 = 그 갈래 끝에(‘이 갈래에 이어져요’ · 알림) · 번호는 보는 길대로 · 본줄은 그대로
#   ③ 칩 = 그 길만(이 기기에 기억 — 첫 길을 고르면 지움) · ④ 판의 위젯 · 레이어 창 · 전체 · 복사 글 = 본줄만 + ‘갈래 n’(★)
#   ⑤ 이름을 비우면 ‘갈래 n’ · 되돌리기 · ⑥ 갈래 이름 바꾸기 · ⑦ 아래에 끼우기(ⓚ — 갈래 머리 자리면 이름을 이어받음)
#   ⑧ 갈래 머리 지우기(ⓗ — 다음 장이 이름 · 보던 길 그대로) · ⑨ 첫 장 지우기(ⓘ) · ⑩ 옮기기(맨 앞 · 매듭 끌기 — 머리 자리면 이름) · ⑪ 판으로 꺼내기
#   ⑫ 복사해 붙이기 = 갈래까지 · ⑬ 같은 영상 알림(갈래에 있으면) · ⑭ 갈래 안의 엉킴도 잃지 않고 고치면 풀림 · ⑮ 판에서 끌어 놓기 = 본줄 끝
#   ⑯ 스크랩존 타래도 · ⑰ 새로고침 뒤 그대로(고른 길도) · 오류 없음
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1000, scale=1)
    W = page.evaluate
    WB = lambda wid: f'#st-inner .wbw[data-wb="{wid}"]'
    PG = lambda pid: f'.trl-dlg .trl-pg[data-pg="{pid}"]'
    toast = lambda: W("(document.querySelector('#toast') || {}).textContent || ''")
    win = lambda: W("!!document.querySelector('.trl-dlg')")
    mitems = lambda: W("[...document.querySelectorAll('body > .menu button[role=\"menuitem\"]')].map(b => (b.querySelector('span') || b).textContent.trim())")
    def menu(label): page.click(f'body > .menu button:has-text("{label}")'); page.wait_for_timeout(500)
    def nomenu():
        if W("!!document.querySelector('body > .menu')"): page.keyboard.press('Escape'); page.wait_for_timeout(200)
    def closewin():
        if win(): page.click('.trl-dlg .dlg-x'); page.wait_for_timeout(400)
    def stopw(): W("Docs.textLive ? Docs.stopText() : null"); page.wait_for_timeout(700)
    wpaste = lambda t: W("""(t) => { const dt = new DataTransfer(); dt.setData('text/plain', t); const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); (document.activeElement || document.body).dispatchEvent(ev); }""", t)
    path = lambda tid: W(f"Tarae.pathIn('{tid}').map(p => p.id)")
    main = lambda tid: W(f"Tarae.line('{tid}').map(p => p.id)")
    seen = lambda: W("[...document.querySelectorAll('.trl-dlg .trl-line > li')].map(li => li.classList.contains('trl-fork') ? 'F' : li.classList.contains('trl-add') ? '+' : li.dataset.pg)")
    chips = lambda: W("[...document.querySelectorAll('.trl-dlg .trl-fork .chip')].map(c => c.childNodes[0].textContent + '|' + c.querySelector('.n').textContent + (c.classList.contains('on') ? '*' : ''))")
    knots = lambda: W("[...document.querySelectorAll('.trl-dlg .trl-pg:not(.vb-tm) > .trl-knot')].map(k => k.textContent)")
    cnt = lambda: W("document.querySelector('.trl-dlg .trl-cnt').textContent")
    sel = lambda tid: W(f"(JSON.parse(localStorage.getItem('vbox.ui') || '{{}}').trsel || {{}})['{tid}'] || null")
    it = lambda pid: W(f"S.items['{pid}'] ? Object.assign({{}}, S.items['{pid}']) : null")
    page.goto(URL); page.wait_for_timeout(1500)
    Z = W("Canvas.curZone().id")
    W(f"""(() => {{ tx(null, put => {{
      put('items', 'v1', {{ kind: 'video', zone: '{Z}', x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'aaaaaaaaaa1', kind2: 'video', url: 'https://youtu.be/aaaaaaaaaa1', title: '1화 — 처형대', channel: '연구소', dur: '10:00', memo: '', createdAt: 1 }});
      put('items', 'v9', {{ kind: 'video', zone: '{Z}', x: 700, y: 40, w: 300, h: 268, z: 2, hidden: false, vid: 'aaaaaaaaa99', kind2: 'video', url: 'https://youtu.be/aaaaaaaaa99', title: '판 영상', channel: '', dur: '3:00', memo: '', createdAt: 1 }});
    }}, {{ quiet: true }}); App.render(); }})()""")
    page.wait_for_timeout(500)
    tid = W("Tarae.fromWidget('v1')"); page.wait_for_timeout(500)
    closewin()
    W(f"(() => {{ const t = S.items['{tid}']; Store.write('items', t.id, Object.assign({{}}, t, {{ name: 'IF 시험' }})); }})()")
    W(f"Tarae.addPages('{tid}', [{{ vid: 'aaaaaaaaaa2', title: '2화 — 봄', dur: '5:00' }}, {{ vid: 'aaaaaaaaaa3', title: '3화 — 계단', dur: '6:00' }}])"); page.wait_for_timeout(500)
    M0 = main(tid); p2, p3 = M0[1], M0[2]
    check('준비 — 본줄 세 장 · 갈래 없음', len(M0) == 3 and M0[0] == 'v1' and W(f"Tarae.tree('{tid}').brN") == 0, M0)

    # ① 갈래 치기 — 메뉴(뒤 장이 있을 때만)
    W(f"Tarae.open('{tid}')"); page.wait_for_timeout(700)
    page.click(PG(p3) + ' .trl-more'); page.wait_for_timeout(300)
    check('끝 장 메뉴에는 ‘여기서 갈래 치기…’ 없음(작가 그대로 — 끝 장은 다음 장이 곧 이어짐)', '여기서 갈래 치기…' not in mitems(), mitems())
    nomenu()
    page.click(PG('v1') + ' .trl-more'); page.wait_for_timeout(300)
    mi = mitems()
    check('장 메뉴 — ‘아래에 메모 끼우기’ 다음 ‘여기서 갈래 치기…’', '여기서 갈래 치기…' in mi and mi.index('여기서 갈래 치기…') == mi.index('아래에 메모 끼우기') + 1 and '갈래 이름 바꾸기…' not in mi, mi)
    menu('여기서 갈래 치기…')
    dl = W("[...document.querySelectorAll('.dlg h3')].map(h => h.textContent)")
    check('이름 묻는 창 — ‘여기서 갈래 치기’ · 칸 ‘갈래 이름’', '여기서 갈래 치기' in dl and W("(document.querySelector('.dlg label[for=\"f-n\"]') || {}).textContent") == '갈래 이름', dl)
    page.fill('.dlg #f-n', '회귀 전'); page.keyboard.press('Enter'); page.wait_for_timeout(900)
    raw = W(f"Tarae.raw('{tid}').map(p => p.id)")
    h1 = [x for x in raw if x not in M0][0] if len(raw) == 4 else None
    H = it(h1) if h1 else {}
    check('갈래 머리 = 그 장에서 갈라진 빈 메모 · 이름', H.get('kind') == 'text' and H.get('prev') == 'v1' and H.get('branch') == '회귀 전' and not H.get('body'), H)
    check('바로 씀(편집기) · 창 그대로', win() and W(f"Docs.textLive === '{h1}'"))
    check('보는 길 = 그 갈래(이 기기)', path(tid) == ['v1', h1] and sel(tid) == {'v1': h1}, [path(tid), sel(tid)])
    check('창 — 1장 · 갈림목 · 갈래 머리 · 맨 아래', seen() == ['v1', 'F', h1, '+'], seen())
    check('갈림목 칩 — 본줄 2장 · 회귀 전 메모 1(고른 길 진하게)', chips() == ['본줄|2장', '회귀 전|메모 1*'], chips())
    check('갈래 머리 종이 맨 위 ‘갈래 — 회귀 전’ · 점선(머리 · 갈림목 · 맨 아래)', W(f"document.querySelector('{PG(h1)} .trl-brl').textContent") == '갈래 — 회귀 전' and W(f"document.querySelector('{PG(h1)}').classList.contains('onbr')") and W("document.querySelector('.trl-dlg .trl-fork').classList.contains('onbr')") and W("document.querySelector('.trl-dlg .trl-add').classList.contains('onbr')"))
    check('맨 아래 ‘이 갈래에 이어져요’', W("!document.querySelector('.trl-dlg .vb-onbr').hidden") and W("document.querySelector('.trl-dlg .vb-onbr').textContent") == '이 갈래에 이어져요')
    check('창 머리 ‘본줄 3장 · 갈래 1’', cnt().startswith('본줄 3장 · 갈래 1'), cnt())
    check('알림 — 갈래를 쳤어요', '갈래를 쳤어요' in toast(), toast())
    page.keyboard.type('그날 우산을 썼다면'); page.wait_for_timeout(200)
    stopw()
    check('메모가 저장됨(갈래 이름 그대로)', it(h1).get('body') == '그날 우산을 썼다면' and it(h1).get('branch') == '회귀 전', it(h1))

    # ② 갈래 길에서 붙여넣기 = 그 갈래 끝
    W("document.activeElement && document.activeElement.blur && document.activeElement.blur()")
    wpaste('https://youtu.be/aaaaaaaaaa4'); page.wait_for_timeout(700)
    raw = W(f"Tarae.raw('{tid}').map(p => p.id)"); p4 = [x for x in raw if x not in M0 + [h1]][0] if len(raw) == 5 else None
    check('붙여넣기 → 갈래 끝(앞 장 = 갈래 머리 · 이름 없음)', bool(p4) and it(p4).get('prev') == h1 and not it(p4).get('branch'), it(p4) if p4 else raw)
    check('알림 — ‘갈래 ‘회귀 전’에’', '갈래 ‘회귀 전’에' in toast(), toast())
    check('본줄은 그대로 · 보는 길 = 1장 → 머리 → 새 장', main(tid) == M0 and path(tid) == ['v1', h1, p4], [main(tid), path(tid)])
    check('번호는 보는 길대로(메모는 번호 없음) — 1 · 2', knots() == ['1', '2'], knots())
    check('칩 — 회귀 전 1장(남은 장)', chips() == ['본줄|2장', '회귀 전|1장*'], chips())
    check('창 머리 길이 = 보는 길(10:00 + 4화)', '본줄 3장 · 갈래 1' in cnt(), cnt())

    # ③ 칩 = 그 길만(이 기기에 기억)
    page.click('.trl-dlg .trl-fork .chip >> nth=0'); page.wait_for_timeout(400)
    check('‘본줄’ 칩 → 본줄만 · 맨 아래 점선 아님 · 고른 것 지움(첫 길)', seen() == ['v1', 'F', p2, p3, '+'] and not W("document.querySelector('.trl-dlg .trl-add').classList.contains('onbr')") and W("document.querySelector('.trl-dlg .vb-onbr').hidden") and sel(tid) is None, [seen(), sel(tid)])
    check('칩 — 본줄 진하게', chips() == ['본줄|2장*', '회귀 전|1장'], chips())
    page.click('.trl-dlg .trl-fork .chip >> nth=1'); page.wait_for_timeout(400)
    check('‘회귀 전’ 칩 → 갈래 길 · 이 기기에 기억', path(tid) == ['v1', h1, p4] and sel(tid) == {'v1': h1}, [path(tid), sel(tid)])
    closewin()

    # ④ ★ 판의 위젯 · 레이어 창 · 전체 · 복사 글 = 본줄만 + 갈래 수
    trh = W(f"document.querySelector('{WB(tid)} .vb-trh').textContent"); trb = W(f"document.querySelector('{WB(tid)} .vb-trb').textContent")
    check('판의 타래 위젯 — ‘타래 · 3장 · 갈래 1’ · 장 제목은 본줄만', trh.startswith('타래 · 3장 · 갈래 1') and '3장 3화' in trb and '4' not in trb.replace('1장', '').replace('2장', '').replace('3장', ''), [trh, trb])
    W(f"(() => {{ UI.lopen = Object.assign({{}}, UI.lopen || {{}}, {{ '{tid}': true }}); Layers.open(true); App.render(); }})()"); page.wait_for_timeout(600)
    lrows = W(f"[...document.querySelectorAll('.wbl-pgs[data-t=\"{tid}\"] .wbl-pg')].map(r => r.dataset.id)")
    lct = W(f"(document.querySelector('.wbl-r[data-id=\"{tid}\"] .ct') || {{}}).textContent")
    check('레이어 창 — 본줄 장 줄만 · ‘3장 · 갈래 1’', lrows == M0 and lct == '3장 · 갈래 1', [lrows, lct])
    W("Layers.open(false)")
    W("Canvas.setView('all')"); page.wait_for_timeout(800)
    cards = W("[...document.querySelectorAll('.vb-card .vb-ctr span')].map(s => s.textContent).filter(t => t.startsWith('IF 시험'))")
    check('전체 — 본줄 장만 카드(갈래 장 없음)', len(cards) == 3, cards)
    W("Canvas.setView('tab')"); page.wait_for_timeout(500)
    W(f"Clip.take('copy', 'w', '{tid}')"); page.wait_for_timeout(200)
    sig = W("Clip.get().sig")
    check('복사 글 — 본줄 주소만', 'aaaaaaaaaa3' in sig and 'aaaaaaaaaa4' not in sig, sig)
    W("Clip.cancel(true)"); page.wait_for_timeout(200)

    # ⑤ 이름을 비우면 ‘갈래 n’ · 되돌리기
    W(f"Tarae.open('{tid}')"); page.wait_for_timeout(600)
    page.click('.trl-dlg .trl-fork .chip >> nth=0'); page.wait_for_timeout(300)
    W(f"(() => {{ Tarae.forkAt('{p2}'); }})()"); page.wait_for_timeout(500)
    page.keyboard.press('Enter'); page.wait_for_timeout(900)
    h2 = W(f"(Tarae.raw('{tid}').find(p => p.prev === '{p2}' && p.branch) || {{}}).id")
    check('이름을 비우면 ‘갈래 1’(그 갈림목의 첫 갈래)', bool(h2) and it(h2).get('branch') == '갈래 1', it(h2) if h2 else None)
    check('창 머리 ‘본줄 3장 · 갈래 2’ · 2장 뒤 갈림목', cnt().startswith('본줄 3장 · 갈래 2') and seen() == ['v1', 'F', p2, 'F', h2, '+'], [cnt(), seen()])
    stopw(); W("undo()"); page.wait_for_timeout(600)
    check('되돌리기 한 번 — 갈래가 없어짐 · 창도', not it(h2) and cnt().startswith('본줄 3장 · 갈래 1') and seen() == ['v1', 'F', p2, p3, '+'], [cnt(), seen()])

    # ⑥ 갈래 이름 바꾸기(머리 메뉴)
    page.click('.trl-dlg .trl-fork .chip >> nth=1'); page.wait_for_timeout(300)
    page.click(PG(h1) + ' .trl-more'); page.wait_for_timeout(300)
    mi = mitems()
    check('갈래 머리 메뉴 — ‘갈래 이름 바꾸기…’(뒤 장이 있으니 ‘여기서 갈래 치기…’도)', '갈래 이름 바꾸기…' in mi and '여기서 갈래 치기…' in mi, mi)
    menu('갈래 이름 바꾸기…')
    page.fill('.dlg #f-n', '회귀 전 IF'); page.keyboard.press('Enter'); page.wait_for_timeout(600)
    check('이름이 바뀜 — 칩 · 종이 머리', it(h1).get('branch') == '회귀 전 IF' and chips()[1].startswith('회귀 전 IF|') and W(f"document.querySelector('{PG(h1)} .trl-brl').textContent") == '갈래 — 회귀 전 IF', [it(h1).get('branch'), chips()])
    W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 — 예전 이름', it(h1).get('branch') == '회귀 전' and chips()[1].startswith('회귀 전|'), chips())

    # ⑦ 아래에 끼우기(ⓚ) — 갈래 머리 자리면 새 장이 머리
    page.click(PG('v1') + ' .trl-more'); page.wait_for_timeout(300); menu('아래에 메모 끼우기'); page.wait_for_timeout(600)
    m1 = W(f"(Tarae.raw('{tid}').find(p => p.prev === 'v1' && p.kind === 'text') || {{}}).id")
    check('1장 아래 메모 — 갈래 머리 자리 → 새 메모가 머리(이름 이어받음) · 예전 머리는 그 뒤', bool(m1) and m1 != h1 and it(m1).get('branch') == '회귀 전' and it(h1).get('prev') == m1 and not it(h1).get('branch'), [it(m1) if m1 else None, it(h1)])
    check('보는 길 그대로 갈래 — 1장 · 새 머리 · 예전 머리 · 4화', path(tid) == ['v1', m1, h1, p4] and W(f"!!document.querySelector('{PG(m1)} .trl-brl')") and not W(f"!!document.querySelector('{PG(h1)} .trl-brl')"), path(tid))
    stopw(); W("undo()"); page.wait_for_timeout(600)
    check('되돌리기 — 예전대로', not it(m1) and it(h1).get('branch') == '회귀 전' and it(h1).get('prev') == 'v1' and path(tid) == ['v1', h1, p4], path(tid))

    # ⑧ 갈래 머리 지우기(ⓗ) — 다음 장이 이름 · 보던 길 그대로
    page.click(PG(h1) + ' .trl-more'); page.wait_for_timeout(300); menu('메모 지우기'); page.wait_for_timeout(600)
    P4 = it(p4)
    check('머리를 지우면 다음 장이 이름을 이어받고 앞 장 = 갈림목', not it(h1) and P4.get('branch') == '회귀 전' and P4.get('prev') == 'v1', P4)
    check('보던 길 그대로 — 1장 · 4화(종이 맨 위 ‘갈래 — 회귀 전’ · 영상 종이도)', path(tid) == ['v1', p4] and W(f"document.querySelector('{PG(p4)} .trl-brl').textContent") == '갈래 — 회귀 전' and W(f"document.querySelector('{PG(p4)} .trl-sheet').classList.contains('vb-hd')"), path(tid))
    br = W(f"(() => {{ const s = document.querySelector('{PG(p4)} .trl-sheet'), b = s.querySelector('.trl-brl').getBoundingClientRect(), t = s.querySelector('.trl-sh').getBoundingClientRect(), c = s.querySelector('.trl-cover').getBoundingClientRect(); return [b.top < t.top, b.left > c.right - 2, c.height > 60]; }})()")
    check('영상 종이 — ‘갈래 — 이름’은 제목 위 · 그림 칸 오른쪽', br == [True, True, True], br)
    W("undo()"); page.wait_for_timeout(600)
    check('되돌리기 — 머리 · 메모 그대로', it(h1) and it(h1).get('branch') == '회귀 전' and not it(p4).get('branch') and it(p4).get('prev') == h1 and path(tid) == ['v1', h1, p4], path(tid))

    # ⑨ 첫 장 지우기(ⓘ) — 이어지던 장이 첫 장 · 갈래는 그 장에
    W("Tarae.removePage('v1')"); page.wait_for_timeout(600)
    check('첫 장을 지우면 이어지던 장이 첫 장 · 갈래 머리는 그 장에', it(p2).get('prev') is None and it(h1).get('prev') == p2 and main(tid) == [p2, p3], [it(p2).get('prev'), it(h1).get('prev'), main(tid)])
    check('보던 갈래 그대로 보임', path(tid) == [p2, h1, p4], path(tid))
    W("undo()"); page.wait_for_timeout(600)
    check('되돌리기 — 1장 · 갈림목 그대로', main(tid) == M0 and it(h1).get('prev') == 'v1' and path(tid) == ['v1', h1, p4], [main(tid), path(tid)])

    # ⑩ 옮기기 — 맨 앞(본줄 첫 장으로) · 매듭 끌기로 갈래 머리 자리(이름 이어받음)
    W(f"Tarae.movePage('{tid}', '{p4}', null)"); page.wait_for_timeout(600)
    check('갈래의 장을 맨 앞으로 — 본줄 첫 장 · 갈래 머리는 그대로 1장 뒤', main(tid) == [p4, 'v1', p2, p3] and it(p4).get('prev') is None and not it(p4).get('branch') and it(h1).get('prev') == 'v1' and it(h1).get('branch') == '회귀 전', [main(tid), it(h1)])
    check('알림 — ‘이제 1장’', '이제 1장' in toast(), toast())
    W("undo()"); page.wait_for_timeout(600)
    check('되돌리기 — 예전대로', main(tid) == M0 and it(p4).get('prev') == h1 and path(tid) == ['v1', h1, p4], [main(tid), path(tid)])
    kb = W(f"(() => {{ const r = document.querySelector('{PG(p4)} > .trl-knot').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }})()")
    tg = W(f"(() => {{ const r = document.querySelector('{PG(h1)}').getBoundingClientRect(); return [r.left + 60, r.top + 6]; }})()")
    page.mouse.move(kb[0], kb[1]); page.mouse.down(); page.mouse.move(kb[0], kb[1] - 20, steps=4); page.mouse.move(tg[0], tg[1], steps=12); page.wait_for_timeout(200); page.mouse.up(); page.wait_for_timeout(700)
    check('매듭 끌기 — 4화를 갈래 머리 자리로 → 4화가 머리(이름 이어받음) · 메모는 그 뒤', it(p4).get('prev') == 'v1' and it(p4).get('branch') == '회귀 전' and it(h1).get('prev') == p4 and not it(h1).get('branch') and path(tid) == ['v1', p4, h1], [it(p4), it(h1), path(tid)])
    W("undo()"); page.wait_for_timeout(600)
    check('되돌리기 — 예전대로', path(tid) == ['v1', h1, p4] and it(h1).get('branch') == '회귀 전', path(tid))

    # ⑪ 판으로 꺼내기 — 갈래 머리(메모) → 글 위젯(갈래 이름 없음) · 다음 장이 머리
    W(f"Tarae.takeOut('{h1}')"); page.wait_for_timeout(700)
    T1 = it(h1)
    check('꺼낸 메모 = 판의 글 위젯(갈래 · 타래 칸 없음) · 4화가 머리', T1.get('zone') == Z and 'branch' not in T1 and not T1.get('tarae') and it(p4).get('branch') == '회귀 전' and it(p4).get('prev') == 'v1', [T1.get('zone'), T1.get('branch'), it(p4)])
    W("undo()"); page.wait_for_timeout(600)
    check('되돌리기 — 다시 갈래 머리', it(h1).get('tarae') == tid and it(h1).get('branch') == '회귀 전' and path(tid) == ['v1', h1, p4], path(tid))
    closewin()

    # ⑫ 복사해 붙이기 = 갈래까지
    W(f"Clip.take('copy', 'w', '{tid}')"); page.wait_for_timeout(200)
    W("Clip.pasteHere(null)"); page.wait_for_timeout(1200)
    t2 = W(f"Object.values(S.items).filter(i => i.kind === 'tarae' && i.id !== '{tid}').map(i => i.id)[0]")
    shape = lambda t: W(f"(() => {{ const V = Tarae.tree('{t}'); return [V.main.map(p => p.vid || p.body), [...V.lines.values()].map(l => l.map(p => (p.branch || '') + ':' + (p.vid || p.body)))]; }})()")
    check('붙인 타래 — 본줄 · 갈래(이름 · 차례) 그대로 · 새 id', bool(t2) and shape(t2) == shape(tid) and not set(W(f"Tarae.raw('{t2}').map(p => p.id)")) & set(W(f"Tarae.raw('{tid}').map(p => p.id)")), [shape(t2) if t2 else None, shape(tid)])
    W("undo()"); page.wait_for_timeout(500); W("Clip.cancel(true)")
    check('되돌리기 — 붙인 타래 없음', not W(f"Object.values(S.items).some(i => i.kind === 'tarae' && i.id !== '{tid}')"))

    # ⑬ 같은 영상 알림 — 갈래에 있으면 ‘갈래 ‘이름’에 있어요’
    W(f"Tarae.open('{tid}')"); page.wait_for_timeout(600)
    page.click('.trl-dlg .trl-fork .chip >> nth=0'); page.wait_for_timeout(300)
    W("document.activeElement && document.activeElement.blur && document.activeElement.blur()")
    wpaste('https://youtu.be/aaaaaaaaaa4'); page.wait_for_timeout(600)
    check('본줄을 보며 갈래에 있는 영상 — ‘이미 이 타래의 갈래 ‘회귀 전’에 있어요’ · 그래도 넣기', '이미 이 타래의 갈래 ‘회귀 전’에 있어요' in toast() and '그래도 넣기' in toast() and len(W(f"Tarae.raw('{tid}')")) == 5, toast())
    wpaste('https://youtu.be/aaaaaaaaaa2'); page.wait_for_timeout(600)
    check('보는 길의 영상 — ‘이미 이 타래의 2장이에요’', '이미 이 타래의 2장이에요' in toast(), toast())

    # ⑭ 갈래 안의 엉킴(같은 앞 장 둘 — 두 기기)도 잃지 않음 · 고치면 풀림
    page.click('.trl-dlg .trl-fork .chip >> nth=1'); page.wait_for_timeout(300)
    W(f"""tx(null, put => {{ put('items', 'tz1', {{ kind: 'video', tarae: '{tid}', prev: '{h1}', o: Date.now() + 5, vid: 'zzzzzzzzzz1', title: '엉킴 1' }}); put('items', 'tz2', {{ kind: 'video', tarae: '{tid}', prev: '{h1}', o: Date.now() + 9, vid: 'zzzzzzzzzz2', title: '엉킴 2' }}); }}, {{ quiet: true, raw: true }})"""); page.wait_for_timeout(500)
    check('같은 앞 장 셋 — 갈래 줄에 다 보임(o 차례) · 본줄 그대로', path(tid) == ['v1', h1, p4, 'tz1', 'tz2'] and main(tid) == M0 and seen() == ['v1', 'F', h1, p4, 'tz1', 'tz2', '+'], seen())
    check('칩 — 회귀 전 3장', chips() == ['본줄|2장', '회귀 전|3장*'], chips())
    W(f"Tarae.addMemo('{tid}')"); page.wait_for_timeout(600); stopw()
    mz = path(tid)[-1]
    check('고치면(메모 이어 쓰기) 갈래 줄이 사슬 하나로 · 메모는 갈래 끝', [it(x).get('prev') for x in [p4, 'tz1', 'tz2', mz]] == [h1, p4, 'tz1', 'tz2'] and it(mz).get('kind') == 'text', [it(x).get('prev') for x in [p4, 'tz1', 'tz2', mz]])
    W(f"""tx(null, (put, del) => {{ ['tz1', 'tz2', '{mz}'].forEach(i => del('items', i)); put('items', '{p4}', Object.assign({{}}, S.items['{p4}'], {{ prev: '{h1}' }})); }}, {{ quiet: true }})"""); page.wait_for_timeout(500)
    check('치움 — 갈래 = 머리 · 4화', path(tid) == ['v1', h1, p4], path(tid))
    closewin()

    # ⑮ 판에서 끌어 놓기 = 본줄 끝(판은 본줄만 보임)
    W(f"Tarae.absorb('v9', '{tid}')"); page.wait_for_timeout(600)
    check('판 영상을 타래에 — 본줄 끝(갈래를 보던 기기여도)', main(tid) == M0 + ['v9'] and it('v9').get('prev') == p3 and not it('v9').get('zone'), main(tid))
    check('알림 — 본줄 4장째', '4장째' in toast(), toast())
    check('판의 위젯 — ‘타래 · 4장 · 갈래 1’', W(f"document.querySelector('{WB(tid)} .vb-trh').textContent").startswith('타래 · 4장 · 갈래 1'))

    # ⑯ 스크랩존 타래도
    W("App.setSpace('scrap')"); page.wait_for_timeout(900)
    SZ = W("Canvas.curZone().id")
    W(f"""(() => {{ tx(null, put => {{ put('items', 'sl1', {{ kind: 'link', zone: '{SZ}', x: 24, y: 40, w: 300, h: 40, z: 1, hidden: false, url: 'https://brunch.co.kr/@a/1', title: '후킹 1', desc: '', image: '', icon: '', memo: '', createdAt: 1 }}); }}, {{ quiet: true }}); App.render(); }})()"""); page.wait_for_timeout(400)
    st = W("Tarae.fromWidget('sl1')"); page.wait_for_timeout(600)
    W("document.activeElement && document.activeElement.blur && document.activeElement.blur()")
    wpaste('https://brunch.co.kr/@a/2'); page.wait_for_timeout(600)
    s2 = W(f"Tarae.line('{st}')[1].id")
    W(f"(() => {{ Tarae.forkAt('sl1'); }})()"); page.wait_for_timeout(500)
    page.fill('.dlg #f-n', '다른 결말'); page.keyboard.press('Enter'); page.wait_for_timeout(900); stopw()
    W("document.activeElement && document.activeElement.blur && document.activeElement.blur()")
    wpaste('https://brunch.co.kr/@a/3'); page.wait_for_timeout(600)
    sp = W(f"Tarae.pathIn('{st}').map(p => p.kind + ':' + (p.url || '') + (p.branch ? '[' + p.branch + ']' : ''))")
    check('스크랩존 — 링크 장에서 갈래 · 갈래 끝에 링크 장', sp == ['link:https://brunch.co.kr/@a/1', 'text:[다른 결말]', 'link:https://brunch.co.kr/@a/3'] and W(f"Tarae.line('{st}').length") == 2, sp)
    closewin()
    W("App.setSpace('video')"); page.wait_for_timeout(800)

    # ⑰ 새로고침 뒤 그대로(고른 길도 — 이 기기)
    W("Store.saveLocal()"); page.wait_for_timeout(300)
    page.reload(); page.wait_for_timeout(1600)
    W(f"Tarae.open('{tid}')"); page.wait_for_timeout(700)
    check('새로고침 뒤 — 본줄 · 갈래 · 고른 길(갈래) 그대로', main(tid) == M0 + ['v9'] and path(tid) == ['v1', h1, p4] and seen() == ['v1', 'F', h1, p4, '+'] and chips() == ['본줄|3장', '회귀 전|1장*'], [main(tid), seen(), chips()])
    check('오류 없음', not errs, errs)
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
sys.exit(0 if ok else 1)
