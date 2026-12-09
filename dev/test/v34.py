# v3.4 시험 — 다시 하기(작가 12/9 13:00 건의 ‘되돌리기를 되돌려 주는 것’) · 알림의 ‘을/를’
#   ① 끌어 옮기기 → Ctrl+Z(제자리) → Ctrl+Shift+Z(다시 옮김) → Ctrl+Z → Ctrl+Y · 알림 ‘되돌렸어요 … 다시 하기’ · ‘다시 했어요 … 되돌리기’
#   ② 알림의 ‘다시 하기’ 단추 · ③ 되돌린 뒤 새로 고치면 다시 할 것 없음(‘다시 할 것이 없어요’ · 아무것도 안 바뀜)
#   ④ 지우기(레이어 휴지통) → 되돌리기 → 다시 하기(다시 지움) → 되돌리기 · ⑤ 붙여넣기(새로 생긴 것) → 되돌리기 → 다시 하기(같은 것으로)
#   ⑥ 되돌린 뒤 같은 위젯의 메모를 쓰고 다시 하기 → 자리만 다시 · 메모는 그대로 · ⑦ 글 칸에서는 앱 다시 하기가 아님
#   ⑧ 톱니 메뉴 ‘다시 하기’(없으면 옅게) · ⑨ 편집기 쪽 기록(Store.record — 문서 스타일 모음)도 다시 하기 · ⑩ 그룹 만들기 되돌리기 · 다시 하기
#   ⑪ 새로고침 뒤에도 다시 한 그대로 · ⑫ 알림 ‘을/를’(받침 없는 이름 → ‘를’)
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
    def rect(sel): return W(f"(() => {{ const e = document.querySelector({json.dumps(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }})()")
    WB = lambda wid: f'#st-inner .wbw[data-wb="{wid}"]'
    toast = lambda: W("(document.querySelector('#toast') || {}).textContent || ''")
    tact = lambda: W("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent.trim())")
    pos = lambda wid: W(f"(() => {{ const w = S.items['{wid}']; return w ? [w.x, w.y] : null; }})()")
    def drag(wid, dx, dy):
        h = rect(WB(wid) + ' .wbw-h'); x, y = h[0] + 60, h[1] + 14
        page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x + dx / 2, y + dy / 2, steps=6); page.mouse.move(x + dx, y + dy, steps=6); page.mouse.up(); page.wait_for_timeout(500)
    def key(k): page.mouse.click(1300, 960); page.keyboard.press(k); page.wait_for_timeout(450)   # 판 빈 곳을 누른 뒤(글 칸 밖)
    page.goto(URL); page.wait_for_timeout(1400)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ\nhttps://youtu.be/kJQP7kiw5Fk'); page.wait_for_timeout(900)
    v0, v1 = W("Object.values(S.items).sort((a, b) => a.x - b.x).map(i => i.id)")
    W("Undo.stack.length = 0; Undo.redo.length = 0"); page.wait_for_timeout(100)
    check('준비 — 영상 둘', W("Object.keys(S.items).length") == 2)

    # ① 끌어 옮기기 → Ctrl+Z → Ctrl+Shift+Z → Ctrl+Z → Ctrl+Y
    p0 = pos(v0); drag(v0, 160, 300); p1 = pos(v0)
    check('끌어 옮김(되돌리기 칸에 하나)', p1 != p0 and W("Undo.stack.length") == 1, [p0, p1])
    key('Control+z')
    check('Ctrl+Z → 제자리 · 알림 ‘되돌렸어요’에 ‘다시 하기’ 단추', pos(v0) == p0 and '되돌렸어요' in toast() and tact() == ['다시 하기'], [pos(v0), toast(), tact()])
    key('Control+Shift+z')
    check('Ctrl+Shift+Z → 다시 옮김 · 알림 ‘다시 했어요’에 ‘되돌리기’ 단추', pos(v0) == p1 and '다시 했어요' in toast() and tact() == ['되돌리기'], [pos(v0), toast(), tact()])
    key('Control+z')
    check('또 Ctrl+Z → 제자리(다시 한 것도 되돌림)', pos(v0) == p0, pos(v0))
    key('Control+y')
    check('Ctrl+Y도 다시 하기', pos(v0) == p1, pos(v0))
    check('되돌리기 · 다시 하기를 오가도 칸 수 그대로(되돌리기 1 · 다시 하기 0)', W("[Undo.stack.length, Undo.redo.length]") == [1, 0])

    # ② 알림의 ‘다시 하기’ 단추
    key('Control+z'); page.click('#toast .tact:has-text("다시 하기")'); page.wait_for_timeout(450)
    check('알림의 ‘다시 하기’를 누르면 다시 옮김', pos(v0) == p1, pos(v0))

    # ③ 되돌린 뒤 새로 고치면 다시 할 것 없음
    key('Control+z'); q0 = pos(v1); drag(v1, 0, 320); q1 = pos(v1)
    check('되돌린 뒤 다른 것을 옮기면 다시 하기 칸이 비워짐', W("Undo.redo.length") == 0 and q1 != q0, W("Undo.redo.length"))
    key('Control+Shift+z')
    check('그때 Ctrl+Shift+Z → ‘다시 할 것이 없어요’ · 아무것도 안 바뀜', '다시 할 것이 없어요' in toast() and pos(v0) == p0 and pos(v1) == q1, [toast(), pos(v0), pos(v1)])

    # ④ 지우기(레이어 창 휴지통) → 되돌리기 → 다시 하기 → 되돌리기
    W("Layers.open(true)"); page.wait_for_timeout(500)
    page.hover(f'#wbl .wbl-r[data-id="{v1}"]'); page.click(f'#wbl .wbl-r[data-id="{v1}"] .tr'); page.wait_for_timeout(500)
    check('레이어 휴지통으로 지움', not W(f"!!S.items['{v1}']"))
    key('Control+z')
    check('되돌리기 → 다시 있음(자리 그대로)', W(f"!!S.items['{v1}']") and pos(v1) == q1 and W(f"!!document.querySelector('{WB(v1)}')"))
    key('Control+Shift+z')
    check('다시 하기 → 다시 지워짐(판 · 레이어 창에서도)', not W(f"!!S.items['{v1}']") and not W(f"!!document.querySelector('{WB(v1)}')") and not W(f"!!document.querySelector('#wbl .wbl-r[data-id=\"{v1}\"]')"))
    key('Control+z')
    check('또 되돌리기 → 다시 있음', W(f"!!S.items['{v1}']") and pos(v1) == q1)

    # ⑤ 붙여넣기(새로 생긴 것) → 되돌리기 → 다시 하기
    paste(page, 'https://youtu.be/aBcDeFgHiJk'); page.wait_for_timeout(900)
    new = W(f"Object.keys(S.items).filter(id => id !== '{v0}' && id !== '{v1}')")
    t_new = W(f"S.items['{new[0]}'].title") if new else None
    key('Control+z')
    check('붙여넣은 영상 → 되돌리기로 없어짐', len(new) == 1 and not W(f"!!S.items['{new[0]}']"), new)
    key('Control+Shift+z')
    check('다시 하기 → 같은 영상이 같은 자리 · 같은 제목으로', W(f"!!S.items['{new[0]}']") and W(f"S.items['{new[0]}'].title") == t_new and W(f"!!document.querySelector('{WB(new[0])}')"))

    # ⑥ 되돌린 뒤 같은 위젯의 메모를 쓰고 다시 하기 → 자리만 다시 · 메모 그대로
    r0 = pos(v1); drag(v1, 200, -160); r1 = pos(v1)
    key('Control+z')
    W(f"Store.write('items', '{v1}', Object.assign({{}}, S.items['{v1}'], {{ memo: '되돌린 뒤 쓴 메모' }})); scheduleRender()"); page.wait_for_timeout(300)
    key('Control+Shift+z')
    check('다시 하기는 되돌리기가 바꾼 칸만 — 자리는 다시 · 그사이 쓴 메모는 그대로', pos(v1) == r1 and W(f"S.items['{v1}'].memo") == '되돌린 뒤 쓴 메모', [r0, r1, pos(v1), W(f"S.items['{v1}'].memo")])
    key('Control+z')
    check('그 다시 하기를 되돌리면 메모는 그대로 · 자리만 제자리', pos(v1) == r0 and W(f"S.items['{v1}'].memo") == '되돌린 뒤 쓴 메모', [pos(v1), W(f"S.items['{v1}'].memo")])

    # ⑦ 글 칸에서는 앱 다시 하기가 아님
    nR = W("Undo.redo.length")
    W("(() => { const t = document.createElement('input'); t.id = 'zz-in'; t.style.cssText = 'position:fixed;left:10px;top:10px;z-index:9999'; document.body.appendChild(t); t.focus(); })()")
    page.keyboard.press('Control+Shift+z'); page.wait_for_timeout(300); page.keyboard.press('Control+y'); page.wait_for_timeout(300)
    check('글 칸(입력)에 커서가 있을 때는 Ctrl+Shift+Z · Ctrl+Y가 앱 다시 하기를 부르지 않음', W("Undo.redo.length") == nR and pos(v1) == r0)
    W("document.getElementById('zz-in').remove()")

    # ⑧ 톱니 메뉴
    page.click('#gear'); page.wait_for_timeout(350)
    it = W("(() => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.includes('다시 하기')); return b ? [b.textContent.trim(), b.classList.contains('dim')] : null; })()")
    check('톱니 메뉴에 ‘다시 하기 Ctrl+Shift+Z’(다시 할 것이 있으면 진하게)', it and 'Ctrl+Shift+Z' in it[0] and not it[1], it)
    page.click('body > .menu button:has-text("다시 하기")'); page.wait_for_timeout(450)
    check('톱니 › 다시 하기 → 다시 옮김', pos(v1) == r1, pos(v1))
    page.click('#gear'); page.wait_for_timeout(350)
    it = W("(() => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.includes('다시 하기')); return b ? b.classList.contains('dim') : null; })()")
    check('다시 할 것이 없으면 톱니의 ‘다시 하기’는 옅게', it is True, it)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ⑨ 편집기 쪽 기록(Store.record — 문서 스타일 모음 같은 것)
    W("Docs.ready()"); page.wait_for_timeout(1200)   # 편집기 받침(edshim — Store.record)은 문서를 처음 열 때 불러옴
    W("window.__st = 'B'; Store.record('스타일 모음 고침', () => { window.__st = 'A'; }, () => { window.__st = 'B'; })")
    check('편집기 쪽 기록이 오면 다시 하기 칸은 비워짐', W("Undo.redo.length") == 0)
    key('Control+z')
    check('편집기 쪽 기록 되돌리기(A) · 알림에 ‘다시 하기’', W("window.__st") == 'A' and tact() == ['다시 하기'], [W("window.__st"), tact()])
    key('Control+Shift+z')
    check('편집기 쪽 기록 다시 하기(B)', W("window.__st") == 'B')
    key('Control+z')
    check('또 되돌리기(A)', W("window.__st") == 'A')
    key('Control+Shift+z')

    # ⑩ 그룹 만들기 → 되돌리기 → 다시 하기
    g0 = W("Object.keys(S.groups).length")
    W("void Groups.create(Canvas.curZone().id)"); page.wait_for_timeout(700)
    if W("!!document.querySelector('.backdrop')"):
        page.click('.backdrop .dlg-f button.primary, .backdrop button:has-text("만들기")'); page.wait_for_timeout(600)
    g1 = W("Object.keys(S.groups)")
    key('Control+z')
    g2 = W("Object.keys(S.groups).length")
    key('Control+Shift+z')
    g3 = W("Object.keys(S.groups)")
    check('그룹 만들기 → 되돌리기(없어짐) → 다시 하기(같은 그룹)', len(g1) == g0 + 1 and g2 == g0 and g3 == g1, [g0, g1, g2, g3])

    # ⑪ 새로고침 뒤에도 다시 한 그대로
    page.reload(); page.wait_for_timeout(1600)
    check('새로고침 뒤 — 다시 한 자리 · 메모 · 그룹 그대로', pos(v1) == r1 and W(f"S.items['{v1}'].memo") == '되돌린 뒤 쓴 메모' and W("Object.keys(S.groups)") == g3, [pos(v1), W("Object.keys(S.groups)")])

    # ⑫ 알림의 ‘을/를’
    W(f"Store.write('items', '{v0}', Object.assign({{}}, S.items['{v0}'], {{ title: '잘리지 않는지' }})); scheduleRender()"); page.wait_for_timeout(300)
    W(f"Canvas.closeWidget ? Canvas.closeWidget('{v0}') : null"); page.wait_for_timeout(300)
    tt = toast()
    check('받침 없는 이름 → ‘…않는지’를 닫았어요(전에는 늘 ‘을’)', '‘잘리지 않는지’를 닫았어요' in tt, tt)
    check('eulOf — 받침 · 숫자 · 괄호 · 영어', W("[eulOf('지금 볼 것'), eulOf('글'), eulOf('3막 구조'), eulOf('강의 (1)'), eulOf('Despacito'), eulOf('영상 7')]") == ['을', '을', '를', '을', '를', '을'])

    check('페이지 오류 없음', not [e for e in errs if 'pageerror' in e], errs)
    print('ALL PASS' if ok else 'SOME FAILED')
    b.close(); srv.shutdown()
