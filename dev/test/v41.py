# v4.1 시험 — 타래 장 사이 메모(작가 12/9 14:32 ‘타래 사이에 메모 가능하게 · 매듭 달린 문서 느낌 · 메모용으로’)
#   ① 맨 아래 ‘메모 이어 쓰기’ — 작은 매듭(번호 없음) + 종이 · 바로 편집기(작가 편집기) · 창의 다른 곳을 누르면 저장하고 읽기로 · 되돌리기 한 번
#   ② 머리 ‘n장 · 메모 m · 길이’ · 장 번호는 영상 장만 · 판의 타래 위젯(네모 매듭 · 제목 줄엔 메모 없음)
#   ③ 장 사이 실 위의 ＋(손을 올리면) → 그 장 바로 아래 · ④ Esc — 편집기 차례(블록 고르기 → 풀기) 뒤에 쓰기만 마침, 창은 그대로
#   ⑤ 장 ⋯ ‘아래에 메모 끼우기’ · 메모 ⋯(판으로 꺼내기 · 메모 지우기) · ⑥ 판으로 꺼내기 = 글 위젯(300 × 180 · 본문 그대로) · 되돌리기
#   ⑦ 메모 지우기 · 되돌리기 · ⑧ 매듭 끌어 차례 · ⑨ 메모 안 붙여넣기는 글(장이 늘지 않음) · 메모 우클릭(쓰는 중엔 브라우저 것)
#   ⑩ 레이어 창(메모 줄 — 번호 없음 · 누르면 그 메모) · ⑪ 전체(장 카드는 영상만) · ⑫ 복사(메모 본문도 새 칸) · ⑬ 타래 지우기 알림 · 되돌리기
#   ⑭ 쓰는 중에 창 닫기 = 저장 · ⑮ 쓰는 중에 창 바깥 누르기 = 저장하고 닫힘 · ⑯ 새로고침 뒤 그대로 · 오류 없음
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, paste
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
    toast = lambda: W("(document.querySelector('#toast') || {}).textContent || ''")
    win = lambda: W("!!document.querySelector('.trl-dlg')")
    order = lambda tid: W(f"Tarae.line('{tid}').map(p => p.kind === 'text' ? 'M:' + (p.body || '').split('\\n')[0] : p.vid)")
    wpaste = lambda t: W("""(t) => { const dt = new DataTransfer(); dt.setData('text/plain', t); const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); (document.activeElement || document.body).dispatchEvent(ev); }""", t)
    def menu(label): page.click(f'body > .menu button:has-text("{label}")'); page.wait_for_timeout(500)
    def closewin():
        if win(): page.click('.trl-dlg .dlg-x'); page.wait_for_timeout(500)
    page.goto(URL); page.wait_for_timeout(1400)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ\nhttps://youtu.be/kJQP7kiw5Fk\nhttps://youtu.be/aaaaaaaaaa1'); page.wait_for_timeout(900)
    v0, v1, v2 = W("Object.values(S.items).sort((a, b) => a.y - b.y || a.x - b.x).map(i => i.id)")
    page.click(WB(v0) + ' .wbw-h', button='right'); page.wait_for_timeout(300); menu('타래로 이어 붙이기')
    tid = W("(Object.values(S.items).find(i => i.kind === 'tarae') || {}).id")
    page.click('.trl-dlg .trl-head'); page.wait_for_timeout(150)
    wpaste('https://youtu.be/kJQP7kiw5Fk'); page.wait_for_timeout(700)
    W("Undo.stack.length = 0; Undo.redo.length = 0")
    check('준비 — 타래 2장(창 열림)', win() and order(tid) == ['dQw4w9WgXcQ', 'kJQP7kiw5Fk'], order(tid))

    # ① 맨 아래 ‘메모 이어 쓰기’
    check('맨 아래에 ‘메모 이어 쓰기’', W("(() => { const b = document.querySelector('.trl-dlg .trl-add .vb-addm'); return !!b && !b.hidden && b.textContent.includes('메모 이어 쓰기'); })()"))
    page.click('.trl-dlg .trl-add .vb-addm'); page.wait_for_timeout(1400)
    m1 = W(f"(Tarae.line('{tid}').find(p => p.kind === 'text') || {{}}).id")
    M1 = W(f"S.items['{m1}']") if m1 else None
    check('메모 장 = 글 문서(zone 없음 · tarae · 맨 끝)', bool(M1) and M1['kind'] == 'text' and M1.get('tarae') == tid and 'zone' not in M1 and M1.get('prev') == W(f"Tarae.line('{tid}')[1].id"), M1)
    st = W(f"""(() => {{ const li = document.querySelector('.trl-dlg .trl-pg[data-pg="{m1}"]'); if (!li) return null; const k = li.querySelector('.trl-knot'); const sh = li.querySelector('.vb-msheet'); return [li.classList.contains('vb-tm'), k.classList.contains('vb-mk'), k.textContent.trim(), !!k.querySelector('svg'), !!sh && sh.dataset.wb === '{m1}', Math.round(k.getBoundingClientRect().width)]; }})()""")
    check('창 — 작은 매듭(메모 그림 · 번호 없음 · 24px) + 종이', st == [True, True, '', True, True, 24], st)
    st = W(f"[Docs.textLive === '{m1}', !!document.activeElement && document.activeElement.classList.contains('bt'), document.querySelector('.trl-dlg .vb-msheet').classList.contains('editing'), !!document.querySelector('.trl-dlg .vb-msheet .wbw-ed.edoc')]")
    check('바로 편집기(작가 편집기 · 커서가 글 칸)', st == [True, True, True, True], st)
    check('되돌리기 칸 하나(‘메모 끼우기’)', W("Undo.stack.length") == 1 and W("Undo.stack[0].label") == '메모 끼우기', W("Undo.stack.map(e => e.label)"))
    page.keyboard.type('# 2막 반전'); page.keyboard.press('Enter'); page.keyboard.type('주인공의 믿음을 깨는 쪽으로'); page.wait_for_timeout(300)
    check('마크다운 단축(# 제목) 그대로', W(f"!!document.querySelector('.trl-dlg .trl-pg[data-pg=\"{m1}\"] .blk.k-h1')"))
    page.click('.trl-dlg .trl-head'); page.wait_for_timeout(1200)
    st = W(f"""(() => {{ const w = S.items['{m1}'], sh = document.querySelector('.trl-dlg .vb-msheet'), h = sh.querySelector('.wbw-ed'); const b = (window.__fbStore.bodies || {{}})['{m1}']; return [Docs.textLive, sh.classList.contains('editing'), w.body.split('\\n')[0], !!w.at, !!b && b.blocks.length >= 2, h.classList.contains('edoc'), !!h.querySelector('.blk.k-h1'), !h.querySelector('[contenteditable="true"]'), !!document.querySelector('.trl-dlg')]; }})()""")
    check('창의 다른 곳을 누르면 저장 → 읽기만(서식 그대로) · 창은 그대로', st == [None, False, '2막 반전', True, True, True, True, True, True], st)

    # ② 머리 · 장 번호 · 판의 타래 위젯
    cnt = W("document.querySelector('.trl-dlg .trl-cnt').textContent")
    check('머리 — ‘2장 · 메모 1 · 길이’', cnt.startswith('2장 · 메모 1'), cnt)
    st = W("[...document.querySelectorAll('.trl-dlg .trl-pg > .trl-knot')].map(k => k.textContent.trim())")
    check('장 번호는 영상 장만(1 · 2 · 메모는 빈 매듭)', st == ['1', '2', ''], st)
    st = W(f"(() => {{ const e = document.querySelector('{WB(tid)}'); return [e.querySelector('.vb-trh span').textContent, [...e.querySelectorAll('.vb-knots i')].map(i => i.className), e.querySelector('.vb-trb').textContent.includes('반전')]; }})()")
    check('판의 타래 위젯 — ‘타래 · 2장 · 길이’ · 매듭 ●●▪ · 제목 줄엔 메모 없음', st[0].startswith('타래 · 2장') and st[1] == ['on', 'on', 'm'] and st[2] is False, st)

    # 되돌리기 · 다시 하기
    W("undo()"); page.wait_for_timeout(600)
    check('되돌리기 → 메모가 빠짐', not W(f"!!S.items['{m1}']") and W(f"!document.querySelector('.trl-dlg .trl-pg[data-pg=\"{m1}\"]')") and order(tid) == ['dQw4w9WgXcQ', 'kJQP7kiw5Fk'])
    W("redo()"); page.wait_for_timeout(1500)
    check('다시 하기 → 메모가 돌아옴(쓴 글 그대로)', order(tid) == ['dQw4w9WgXcQ', 'kJQP7kiw5Fk', 'M:2막 반전'] and W(f"!!document.querySelector('.trl-dlg .trl-pg[data-pg=\"{m1}\"] .blk.k-h1')"), order(tid))

    # ③ 장 사이 실 위의 ＋
    p0 = W(f"Tarae.line('{tid}')[0].id")
    page.hover(f'.trl-dlg .trl-pg[data-pg="{p0}"] .trl-title'); page.wait_for_timeout(400)
    st = W(f"""(() => {{ const b = document.querySelector('.trl-dlg .trl-pg[data-pg="{p0}"] > .vb-ins'); const k = document.querySelector('.trl-dlg .trl-pg[data-pg="{p0}"] > .trl-knot'); const r = b.getBoundingClientRect(), kr = k.getBoundingClientRect(); return [getComputedStyle(b).opacity, Math.abs((r.left + r.width / 2) - (kr.left + kr.width / 2)) < 2.5, r.top > kr.bottom]; }})()""")
    check('장에 손을 올리면 그 아래 실 위에 ＋(매듭과 같은 줄)', st == ['1', True, True], st)
    page.click(f'.trl-dlg .trl-pg[data-pg="{p0}"] > .vb-ins'); page.wait_for_timeout(1400)
    m2 = W(f"Tarae.line('{tid}')[1].id")
    check('＋ → 그 장 바로 아래에 메모 · 바로 편집기', W(f"S.items['{m2}'].kind") == 'text' and W(f"Docs.textLive === '{m2}'"), order(tid))
    page.keyboard.type('복선 확인'); page.wait_for_timeout(200)

    # ④ Esc — 쓰는 동안은 편집기 것(블록 고르기 ↔ 풀기 — 판의 글 위젯과 같음) · 창이 닫히지 않음
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    s1 = W(f"[!!document.querySelector('.trl-dlg'), Docs.textLive === '{m2}', !!document.querySelector('.trl-dlg .vb-msheet .wbw-ed.selmode')]")
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    s2 = W(f"[!!document.querySelector('.trl-dlg'), Docs.textLive === '{m2}', document.activeElement.classList.contains('bt')]")
    check('Esc — 편집기 것(블록 고름) · 창 · 쓰기 그대로', s1 == [True, True, True], s1)
    check('Esc 한 번 더 — 풀고 다시 글 칸(창은 그대로)', s2 == [True, True, True], s2)
    # 편집기 밖에 초점이 있을 때의 Esc(창 머리를 누르기 전 — 종이의 빈 곳) = 쓰기만 마침
    W("document.activeElement.blur()"); page.wait_for_timeout(100)
    page.keyboard.press('Escape'); page.wait_for_timeout(900)
    s3 = W(f"[!!document.querySelector('.trl-dlg'), Docs.textLive, S.items['{m2}'].body]")
    check('편집기 밖 Esc = 쓰기만 마침(저장) — 창은 그대로', s3 == [True, None, '복선 확인'], s3)
    page.keyboard.press('Escape'); page.wait_for_timeout(500)
    check('쓰지 않을 때 Esc = 창 닫기(전과 같음)', not win())
    page.click(WB(tid) + ' .wbw-b'); page.wait_for_timeout(700)
    check('다시 열면 — 1 · 메모 · 2 · 메모', order(tid) == ['dQw4w9WgXcQ', 'M:복선 확인', 'kJQP7kiw5Fk', 'M:2막 반전'] and W("[...document.querySelectorAll('.trl-dlg .trl-pg > .trl-knot')].map(k => k.textContent.trim())") == ['1', '', '2', ''], order(tid))

    # ⑤ 장 ⋯ ‘아래에 메모 끼우기’ · 메모 ⋯
    p1 = W(f"Tarae.line('{tid}')[2].id")
    page.click(f'.trl-dlg .trl-pg[data-pg="{p1}"] .trl-more'); page.wait_for_timeout(300)
    ml = W("[...document.querySelectorAll('body > .menu button')].map(b => b.querySelector('span').textContent.trim())")
    check('장 ⋯ 에 ‘아래에 메모 끼우기’ · 머리는 2장', '아래에 메모 끼우기' in ml and W("document.querySelector('body > .menu .mh').textContent").startswith('2장'), ml)
    menu('아래에 메모 끼우기'); page.wait_for_timeout(1000)
    m3 = W(f"Tarae.line('{tid}')[3].id")
    check('장 ⋯ → 그 장 아래에 메모(바로 씀)', W(f"S.items['{m3}'].kind") == 'text' and W(f"Docs.textLive === '{m3}'") and len(order(tid)) == 5, order(tid))
    page.keyboard.type('엔딩 후보'); page.wait_for_timeout(200)
    page.click(f'.trl-dlg .trl-pg[data-pg="{m3}"] .vb-mmore'); page.wait_for_timeout(300)
    ml = W("[...document.querySelectorAll('body > .menu button')].map(b => b.querySelector('span').textContent.trim())")
    check('메모 ⋯ — (v4.4 뒤 장이 있으면 여기서 갈래 치기…) · 판으로 꺼내기 · 메모 지우기(머리 = 메모 · 첫 줄)', ml == ['여기서 갈래 치기…', '판으로 꺼내기', '메모 지우기'] and W("document.querySelector('body > .menu .mh').textContent").startswith('메모 · 엔딩'), [ml, W("document.querySelector('body > .menu .mh').textContent")])

    # ⑥ 판으로 꺼내기 → 글 위젯
    menu('판으로 꺼내기'); page.wait_for_timeout(1500)
    Wm = W(f"S.items['{m3}']"); T = W(f"S.items['{tid}']")
    check('판으로 꺼내기 = 글 위젯(zone · 300 × 180 · tarae 없음 · 쓴 글 그대로)', Wm['kind'] == 'text' and Wm.get('zone') == T['zone'] and Wm['w'] == 300 and Wm['h'] == 180 and 'tarae' not in Wm and 'prev' not in Wm and Wm['body'] == '엔딩 후보', Wm)
    check('창은 그대로 · 창에서 빠짐 · 알림', win() and W(f"!document.querySelector('.trl-dlg .trl-pg[data-pg=\"{m3}\"]')") and '글 위젯으로 꺼냈어요' in toast(), toast())
    check('판에 글 위젯으로(같은 글)', W(f"(() => {{ const e = document.querySelector('{WB(m3)}'); return !!e && e.textContent.includes('엔딩 후보'); }})()"))
    W("undo()"); page.wait_for_timeout(900)
    check('되돌리기 → 다시 그 자리의 메모', order(tid)[3] == 'M:엔딩 후보' and W(f"!document.querySelector('{WB(m3)}')") and W(f"!!document.querySelector('.trl-dlg .trl-pg[data-pg=\"{m3}\"]')"), order(tid))

    # ⑦ 메모 지우기
    page.click(f'.trl-dlg .trl-pg[data-pg="{m3}"] .vb-mmore'); page.wait_for_timeout(300); menu('메모 지우기'); page.wait_for_timeout(600)
    check('메모 지우기 · 알림', not W(f"!!S.items['{m3}']") and '메모 ‘엔딩 후보’를 지웠어요' in toast(), toast())
    W("undo()"); page.wait_for_timeout(900)
    check('되돌리기 → 돌아옴', order(tid)[3] == 'M:엔딩 후보', order(tid))

    # ⑧ 매듭 끌어 차례 — 둘째 메모(‘2막 반전’)를 맨 위로
    k = page.locator(f'.trl-dlg .trl-pg[data-pg="{m1}"] > .trl-knot').bounding_box()
    t0 = page.locator(f'.trl-dlg .trl-pg[data-pg="{p0}"]').bounding_box()
    page.mouse.move(k['x'] + 12, k['y'] + 12); page.mouse.down(); page.mouse.move(k['x'] + 12, k['y'] - 30, steps=4)
    page.mouse.move(k['x'] + 12, t0['y'] + 8, steps=8); page.wait_for_timeout(200)
    gh = W("(() => { const g = document.querySelector('.vb-trghost'); return g ? g.textContent : null; })()")
    page.mouse.up(); page.wait_for_timeout(700)
    check('매듭 끌기 — 이름표 ‘메모 — 2막 반전’', gh == '메모 — 2막 반전', gh)
    check('놓으면 맨 위로 · 알림 ‘메모를 옮겼어요’ · 장 번호 그대로(1 · 2)', order(tid)[0] == 'M:2막 반전' and '메모를 옮겼어요' in toast() and W("[...document.querySelectorAll('.trl-dlg .trl-pg > .trl-knot')].map(k => k.textContent.trim())") == ['', '1', '', '2', ''], [order(tid), toast()])

    # ⑨ 메모 안 붙여넣기 · 우클릭
    n5 = len(order(tid))
    r = page.locator(f'.trl-dlg .trl-pg[data-pg="{m2}"] .wbw-b').bounding_box()
    page.mouse.click(r['x'] + r['width'] - 60, r['y'] + r['height'] / 2); page.wait_for_timeout(1000)
    check('메모를 누르면 그 자리에서 고침', W(f"Docs.textLive === '{m2}'"))
    u0 = W("Undo.stack.length")
    wpaste('https://youtu.be/ccccccccc33'); page.wait_for_timeout(500)
    check('메모 안 Ctrl+V = 글(장이 늘지 않음)', len(order(tid)) == n5 and 'ccccccccc33' in W(f"document.querySelector('.trl-dlg .trl-pg[data-pg=\"{m2}\"] .wbw-ed').textContent"), order(tid))
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    check('메모 안 Ctrl+Z = 편집기 것(붙인 글만 빠짐 · 판 되돌리기 아님)', 'ccccccccc33' not in W(f"document.querySelector('.trl-dlg .trl-pg[data-pg=\"{m2}\"] .wbw-ed').textContent") and W("Undo.stack.length") == u0 and len(order(tid)) == n5)
    page.click(f'.trl-dlg .trl-pg[data-pg="{m2}"] .wbw-b .bt', button='right'); page.wait_for_timeout(250)
    check('쓰는 중의 메모 글 위 우클릭 = 장 메뉴 아님', not W("!!document.querySelector('body > .menu')"))
    page.click('.trl-dlg .trl-head'); page.wait_for_timeout(1000)
    page.click(f'.trl-dlg .trl-pg[data-pg="{m2}"] .wbw-b', button='right'); page.wait_for_timeout(250)
    check('읽기만일 때 메모 우클릭 = 메모 메뉴', W("(document.querySelector('body > .menu .mh') || {}).textContent || ''").startswith('메모 · 복선'))
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    closewin()

    # ⑩ 레이어 창 · ⑪ 전체
    W("Layers.open(true)"); page.wait_for_timeout(500)
    row = f'#wbl .wbl-r[data-id="{tid}"]'
    check('레이어 창 타래 줄 — ‘2장 · 메모 3’', W(f"(document.querySelector('{row} .ct') || {{}}).textContent || ''") == '2장 · 메모 3', W(f"(document.querySelector('{row} .ct') || {{}}).textContent || ''"))
    page.click(row + ' .cv'); page.wait_for_timeout(400)
    st = W(f"[...document.querySelectorAll('#wbl .wbl-pgs[data-t=\"{tid}\"] .wbl-pg')].map(r => [r.classList.contains('vb-lm'), r.querySelector('i').textContent, r.querySelector('.nm').textContent])")
    check('장 줄 — 메모는 번호 없이 메모 그림 · 첫 줄', st == [[True, '', '2막 반전'], [False, '1', W(f"S.items['{p0}'].title")], [True, '', '복선 확인'], [False, '2', W(f"S.items['{p1}'].title")], [True, '', '엔딩 후보']], st)
    page.click(f'#wbl .wbl-pg[data-id="{m3}"]'); page.wait_for_timeout(700)
    check('메모 줄을 누르면 타래 창의 그 메모', win() and W(f"document.querySelector('.trl-dlg .trl-pg[data-pg=\"{m3}\"]').classList.contains('vb-flash')"))
    closewin(); W("Layers.open(false)")
    W("Canvas.setView('all')"); page.wait_for_timeout(900)
    st = W(f"[...document.querySelectorAll('#st-inner .vb-card .vb-ctr span')].map(s => s.textContent)")
    check('전체 — 장 카드는 영상만(타래 표 1장 · 2장)', st == [f"{W(f'Tarae.nameOf(S.items[{json.dumps(tid)}])')} · 1장", f"{W(f'Tarae.nameOf(S.items[{json.dumps(tid)}])')} · 2장"], st)
    W("Canvas.setView('tab')"); page.wait_for_timeout(900)

    # ⑫ 복사 — 메모 본문도 새 칸
    W(f"Canvas.select('{tid}')"); page.wait_for_timeout(200)
    W(f"Clip.take('copy', 'w', '{tid}')"); page.wait_for_timeout(200)
    check('복사 — 시스템 글에는 영상 주소만(메모는 빼고)', W("Clip.get().sig.split('\\n').length") == 3, W("Clip.get().sig"))
    W("Clip.pasteHere(null)"); page.wait_for_timeout(1500)
    trs = W("Object.values(S.items).filter(i => i.kind === 'tarae').map(i => i.id)")
    t2 = [x for x in trs if x != tid][0] if len(trs) > 1 else None
    st = W(f"""(async () => {{ const L = Tarae.line('{t2}'); const ms = L.filter(p => p.kind === 'text'); const a = Tarae.line('{tid}').find(p => p.kind === 'text' && p.body.startsWith('2막')); const c = ms.find(p => p.body.startsWith('2막')); const bb = c ? await Docs.body(c.id) : null; return [L.length, ms.length, !!c && c.id !== a.id, !!c && !!c.at, !!bb && bb.blocks.some(x => x.type === 'h1')]; }})()""") if t2 else None
    check('복사해 붙이면 메모도 새로(새 id · 본문도 새 칸 — 제목 서식 그대로)', st == [5, 3, True, True, True], st)

    # ⑬ 타래 지우기
    W("Clip.cancel(true)")
    W(f"Canvas.removeWidget('{tid}')"); page.wait_for_timeout(600)
    check('타래 지우기 알림 — ‘안의 2장 · 메모 3도’', '안의 2장 · 메모 3도' in toast() and not W(f"!!S.items['{m1}']"), toast())
    W("undo()"); page.wait_for_timeout(900)
    check('되돌리기 → 메모까지 돌아옴', order(tid) == ['M:2막 반전', 'dQw4w9WgXcQ', 'M:복선 확인', 'kJQP7kiw5Fk', 'M:엔딩 후보'], order(tid))

    # ⑭ 쓰는 중에 창 닫기 = 저장
    page.click(WB(tid) + ' .wbw-b'); page.wait_for_timeout(700)
    r = page.locator(f'.trl-dlg .trl-pg[data-pg="{m3}"] .wbw-b').bounding_box()
    page.mouse.click(r['x'] + r['width'] - 60, r['y'] + r['height'] / 2); page.wait_for_timeout(1000)
    page.keyboard.press('End'); page.keyboard.type(' 둘 다'); page.wait_for_timeout(150)
    page.click('.trl-dlg .dlg-x'); page.wait_for_timeout(1200)
    check('쓰는 중에 창 닫기 = 저장(편집기도 닫힘)', not win() and W("Docs.textLive") is None and W(f"S.items['{m3}'].body") == '엔딩 후보 둘 다', W(f"S.items['{m3}'].body"))
    # ⑮ 쓰는 중에 창 바깥 누르기
    page.click(WB(tid) + ' .wbw-b'); page.wait_for_timeout(700)
    r = page.locator(f'.trl-dlg .trl-pg[data-pg="{m3}"] .wbw-b').bounding_box()
    page.mouse.click(r['x'] + r['width'] - 60, r['y'] + r['height'] / 2); page.wait_for_timeout(1000)
    page.keyboard.press('End'); page.keyboard.type('!'); page.wait_for_timeout(150)
    page.mouse.click(8, 990); page.wait_for_timeout(1200)
    check('쓰는 중에 창 바깥을 누르면 = 저장하고 창이 닫힘', not win() and W("Docs.textLive") is None and W(f"S.items['{m3}'].body") == '엔딩 후보 둘 다!', W(f"S.items['{m3}'].body"))

    # ⑯ 새로고침 뒤 그대로
    page.reload(); page.wait_for_timeout(2600)
    page.click(WB(tid) + ' .wbw-b'); page.wait_for_timeout(1800)
    st = W(f"(() => {{ const li = document.querySelector('.trl-dlg .trl-pg[data-pg=\"{m1}\"]'); const h = li && li.querySelector('.wbw-ed'); return h ? [h.classList.contains('edoc'), !!h.querySelector('.blk.k-h1'), h.querySelector('.blk.k-h1 .bt').textContent] : null; }})()")
    check('새로고침 뒤 — 메모 그대로(서식 · 차례)', st == [True, True, '2막 반전'] and order(tid) == ['M:2막 반전', 'dQw4w9WgXcQ', 'M:복선 확인', 'kJQP7kiw5Fk', 'M:엔딩 후보 둘 다!'], [st, order(tid)])
    check('오류 없음', not errs, errs)
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
sys.exit(0 if ok else 1)
