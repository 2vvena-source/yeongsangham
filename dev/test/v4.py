# v4 시험 — 타래(작가 12/9 13:00 ‘장 판으로 꺼내기 필요합니다’ · ‘나머지 이어서 진행’ — 물음 그림 v4-question의 모양)
#   ① 영상 위젯 메뉴 ‘타래로 이어 붙이기’ — 그 자리에 타래 위젯 · 그 영상이 1장(zone 없음 · 메모 그대로) · 창이 열리고 이어 붙이기 칸 · 되돌리기 한 번
#   ② 창에서 Ctrl+V = 이어 붙이기 · 같은 영상은 건너뜀 · 링크 칸 Enter(창은 그대로) · ③ 상자에서 고르기(누른 차례대로 · 상자에서 빠짐 · 되돌리기 한 번)
#   ④ 메모(그 자리에서 · Esc는 메모만) · 이름(그 자리에서 — 판의 머리도) · ⑤ 매듭 끌어 차례 · Ctrl+Z
#   ⑥ 장 ⋯ › 판으로 꺼내기(타래 옆 · 메모 그대로 · 창은 그대로) · 되돌리기 · ⑦ 장 지우기 · 되돌리기
#   ⑧ 영상 위젯을 타래 위젯 위에 끌어 놓기(테 · 알약 → 마지막 장) · 같은 영상은 제자리 · ⑨ 판의 타래 위젯(표지 · n장 · 제목들 · 누르면 창)
#   ⑩ 레이어 창(› 장 줄 · 누르면 그 장) · ⑪ 전체(장 카드 · 타래 표 · 누르면 창 · 장 메뉴) · ⑫ 복사 · 잘라 붙이기(장도 새로 · 장이 따라감) · 그룹째 복사
#   ⑬ 지우기(장도 함께 · 되돌리기) · 만들기를 되돌리면 창도 닫힘 · 다시 하기 · ⑭ 장 차례 엉킴(같은 앞 장 둘 · 고리)도 잃지 않음 · ⑮ 가져오기가 장을 들임 · ⑯ 새로고침 뒤 그대로
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, paste, paste_box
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
    win = lambda: W("!!document.querySelector('.trl-dlg')")
    vids = lambda tid: W(f"Tarae.line('{tid}').map(p => p.vid)")
    wpaste = lambda t: W("""(t) => { const dt = new DataTransfer(); dt.setData('text/plain', t); const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); (document.activeElement || document.body).dispatchEvent(ev); }""", t)
    def menu(label): page.click(f'body > .menu button:has-text("{label}")'); page.wait_for_timeout(500)
    def closewin():
        if win(): page.click('.trl-dlg .dlg-x'); page.wait_for_timeout(400)
    page.goto(URL); page.wait_for_timeout(1400)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ\nhttps://youtu.be/kJQP7kiw5Fk\nhttps://youtu.be/aaaaaaaaaa1'); page.wait_for_timeout(900)
    v0, v1, v2 = W("Object.values(S.items).sort((a, b) => a.y - b.y || a.x - b.x).map(i => i.id)")
    W(f"(() => {{ const w = S.items['{v0}']; Store.write('items', w.id, Object.assign({{}}, w, {{ memo: '첫 메모' }})); Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }})()"); page.wait_for_timeout(300)
    at0 = W(f"[S.items['{v0}'].x, S.items['{v0}'].y, S.items['{v0}'].zone]")
    check('준비 — 영상 셋', W("Object.keys(S.items).length") == 3)

    # ① 영상 위젯 메뉴 ‘타래로 이어 붙이기’
    page.click(WB(v0) + ' .wbw-h', button='right'); page.wait_for_timeout(300)
    check('영상 위젯 메뉴에 ‘타래로 이어 붙이기’', W("[...document.querySelectorAll('body > .menu button')].some(b => b.textContent.includes('타래로 이어 붙이기'))"))
    # v4.0.2 메뉴 정리(작가 14:32) — 맨 위 알약 · 잘라내기 · 복사 · 제목 바꾸기 · … · 닫기 · 레이어 창에서 보기 · 다른 구역으로 · 메모 쓰기 없음 · 폭 좁게
    ml = W("[...document.querySelectorAll('body > .menu button')].map(b => b.querySelector('span').textContent.trim())")
    check('v4.0.2 영상 메뉴 차례 — 알약 ‘타래로 이어 붙이기’ · 잘라내기 · 복사 · 제목 바꾸기 … 닫기 · 레이어 창에서 보기 · 다른 구역으로… · (v4.8) 여러 개 고르기', ml[:4] == ['타래로 이어 붙이기', '잘라내기', '복사', '제목 바꾸기'] and ml[-4:] == ['닫기 — 눈 끄기', '레이어 창에서 보기', '다른 구역으로…', '여러 개 고르기'] and W("document.querySelector('body > .menu button').classList.contains('vb-mpill')"), ml)
    check('v4.0.2 ‘메모 쓰기’ 없음 · 메뉴 폭 216px 이하', '메모 쓰기' not in ml and W("document.querySelector('body > .menu').getBoundingClientRect().width") <= 216.5, W("document.querySelector('body > .menu').getBoundingClientRect().width"))
    menu('타래로 이어 붙이기')
    tid = W("(Object.values(S.items).find(i => i.kind === 'tarae') || {}).id")
    T = W(f"S.items['{tid}']") if tid else None
    check('그 자리에 타래 위젯(이름 = 영상 제목)', bool(T) and [T['x'], T['y'], T['zone']] == at0 and T['name'] == W(f"S.items['{v0}'].title") and bool(T['name']), T)
    P0 = W(f"S.items['{v0}']")
    check('그 영상이 1장(zone · 자리 없음 · tarae · prev null · 메모 그대로)', P0.get('tarae') == tid and 'zone' not in P0 and 'x' not in P0 and P0.get('prev') is None and P0.get('memo') == '첫 메모', P0)
    check('판에서는 영상 위젯이 사라지고 타래 위젯이 섬', not W(f"!!document.querySelector('{WB(v0)}')") and W(f"!!document.querySelector('{WB(tid)}')"))
    check('창이 열림 — 1장 · 이어 붙이기 칸이 열려 있음(링크 칸에 초점)', win() and W("document.querySelectorAll('.trl-dlg .trl-pg').length") == 1 and W("!document.querySelector('.trl-dlg .vb-tradd').hidden") and W("document.activeElement && document.activeElement.classList.contains('vb-trin')"))
    check('머리 — ‘1장 · 3:33’ · 사는 곳', W("document.querySelector('.trl-dlg .trl-cnt').textContent") == '1장 · 3:33' and '›' in W("document.querySelector('.trl-dlg .trl-where').textContent"), [W("document.querySelector('.trl-dlg .trl-cnt').textContent"), W("document.querySelector('.trl-dlg .trl-where').textContent")])
    check('되돌리기 칸 하나(‘타래 만들기’)', W("Undo.stack.length") == 1 and W("Undo.stack[0].label") == '타래 만들기')
    check('구역 · 탭 수 — 타래는 위젯 하나로(장은 안 셈)', W(f"M.itemsOf(S.items['{tid}'].zone).length") == 3 and W(f"M.itemsOf(S.items['{tid}'].zone).every(i => i.id !== '{v0}')"))

    # ② 창에서 Ctrl+V · 같은 영상 건너뜀 · 링크 칸 Enter
    page.click('.trl-dlg .trl-head'); page.wait_for_timeout(150)
    wpaste('https://youtu.be/bbbbbbbbbb2\nhttps://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(700)
    check('창에서 Ctrl+V → 이어 붙임(같은 영상은 건너뜀 · 알림에 ‘그래도 넣기’)', vids(tid) == ['dQw4w9WgXcQ', 'bbbbbbbbbb2'] and '이미 있는 1개는 건너뜀' in toast() and W("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent.trim())") == ['그래도 넣기', '되돌리기'], [vids(tid), toast()])
    wpaste('https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(500)
    check('같은 영상만 붙이면 ‘이미 이 타래의 1장이에요’ + ‘그래도 넣기’(안 넣음)', '이미 이 타래의 1장이에요' in toast() and W("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent.trim())") == ['그래도 넣기'] and len(vids(tid)) == 2, toast())
    page.click('#toast .tact:has-text("그래도 넣기")'); page.wait_for_timeout(600)
    check('‘그래도 넣기’ → 같은 영상이 한 장 더(3장)', vids(tid) == ['dQw4w9WgXcQ', 'bbbbbbbbbb2', 'dQw4w9WgXcQ'], vids(tid))
    page.click('.trl-dlg .trl-head'); page.keyboard.press('Control+z'); page.wait_for_timeout(500)
    check('되돌리기 → 다시 두 장', vids(tid) == ['dQw4w9WgXcQ', 'bbbbbbbbbb2'], vids(tid))
    page.click('.trl-dlg .trl-addb') if W("!document.querySelector('.trl-dlg .trl-addb').hidden") else None; page.wait_for_timeout(200)
    check('판에는 영상 위젯이 새로 서지 않음', W("Object.values(S.items).filter(i => i.kind === 'video' && i.zone).length") == 2)
    page.fill('.trl-dlg .vb-trin', 'https://youtu.be/cccccccccc3'); page.press('.trl-dlg .vb-trin', 'Enter'); page.wait_for_timeout(700)
    check('링크 칸 Enter → 이어 붙임 · 창은 그대로', vids(tid) == ['dQw4w9WgXcQ', 'bbbbbbbbbb2', 'cccccccccc3'] and win(), vids(tid))
    pids = W(f"Tarae.line('{tid}').map(p => p.id)")
    check('장 차례 = prev 사슬', W(f"Tarae.line('{tid}').map(p => p.prev)") == [None, pids[0], pids[1]])

    # ③ 상자에서 고르기
    closewin()
    paste_box(page, 'https://youtu.be/dddddddddd4\nhttps://youtu.be/eeeeeeeeee5'); page.wait_for_timeout(800)
    nbox0 = W("Object.keys(S.box).length")
    page.click(WB(tid) + ' .wbw-b'); page.wait_for_timeout(500)
    check('타래 위젯을 누르면 창', win() and W("document.querySelectorAll('.trl-dlg .trl-pg').length") == 3)
    page.click('.trl-dlg .trl-addb'); page.wait_for_timeout(300)
    check('‘상자에서 고르기’에 상자 수', W("document.querySelector('.trl-dlg [data-a=\"box\"] .n').textContent") == str(nbox0), nbox0)
    page.click('.trl-dlg [data-a="box"]'); page.wait_for_timeout(500)
    rows = W("[...document.querySelectorAll('.vb-bxdlg .vb-bxr')].map(b => b.querySelector('b').textContent)")
    check('상자 줄이 다 보임', len(rows) == nbox0, rows)
    page.click('.vb-bxdlg .vb-bxr:nth-child(2)'); page.click('.vb-bxdlg .vb-bxr:nth-child(1)'); page.wait_for_timeout(200)
    check('누른 차례가 번호로 · 단추 ‘2개 이어 붙이기’', W("[...document.querySelectorAll('.vb-bxdlg .vb-bxn')].map(i => i.textContent)") == ['2', '1'] and W("document.querySelector('.vb-bxdlg .dlg-ft .primary').textContent") == '2개 이어 붙이기')
    order = W("[...document.querySelectorAll('.vb-bxdlg .vb-bxr')].map(b => S.box[b.dataset.id].vid)")
    page.click('.vb-bxdlg .dlg-ft .primary'); page.wait_for_timeout(700)
    check('누른 차례대로 이어 붙임 · 상자에서 빠짐', vids(tid)[3:] == [order[1], order[0]] and W("Object.keys(S.box).length") == nbox0 - 2, [vids(tid), order, W("Object.keys(S.box).length")])
    page.click('.trl-dlg .trl-head'); page.keyboard.press('Control+z'); page.wait_for_timeout(500)
    check('Ctrl+Z 한 번 → 두 장이 빠지고 상자에 돌아옴(창은 그대로)', len(vids(tid)) == 3 and W("Object.keys(S.box).length") == nbox0 and win(), [vids(tid), W("Object.keys(S.box).length")])
    page.keyboard.press('Control+Shift+z'); page.wait_for_timeout(500)
    check('다시 하기 → 다섯 장', len(vids(tid)) == 5 and W("document.querySelectorAll('.trl-dlg .trl-pg').length") == 5)

    # ④ 메모 · 이름
    p1 = W(f"Tarae.line('{tid}')[1].id")
    page.click(f'.trl-dlg .trl-pg[data-pg="{p1}"] .vb-tmemo'); page.keyboard.type('둘째 장 메모'); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('장 메모 — 그 자리에서 써서 저장 · Esc는 메모에서만 나옴', W(f"S.items['{p1}'].memo") == '둘째 장 메모' and win(), W(f"S.items['{p1}'].memo"))
    page.click('.trl-dlg .vb-trn'); page.keyboard.press('Control+a'); page.keyboard.type('웹소설 마케팅 공부'); page.keyboard.press('Enter'); page.wait_for_timeout(400)
    check('이름 — 그 자리에서(Enter) · 판의 머리도', W(f"S.items['{tid}'].name") == '웹소설 마케팅 공부' and W(f"document.querySelector('{WB(tid)} .wbw-t').textContent") == '웹소설 마케팅 공부' and win())

    # ⑤ 매듭 끌어 차례
    L0 = W(f"Tarae.line('{tid}').map(p => p.id)")
    k3 = rect(f'.trl-dlg .trl-pg[data-pg="{L0[2]}"] .trl-knot'); s1 = rect(f'.trl-dlg .trl-pg[data-pg="{L0[0]}"] .trl-sheet')
    page.mouse.move(k3[0] + 15, k3[1] + 15); page.mouse.down(); page.mouse.move(k3[0] + 15, k3[1] - 40, steps=6)
    check('끄는 동안 이름표가 손을 따라옴 — 창(어두운 막)보다 위에(v4.0.2)', W("!!document.querySelector('.vb-trghost')") and W("+getComputedStyle(document.querySelector('.vb-trghost')).zIndex > +getComputedStyle(document.querySelector('.backdrop')).zIndex"), W("[getComputedStyle(document.querySelector('.vb-trghost')).zIndex, getComputedStyle(document.querySelector('.backdrop')).zIndex]"))
    page.mouse.move(s1[0] + 60, s1[1] + 8, steps=8); page.wait_for_timeout(100)
    check('맨 앞 위에 놓을 자리 선', W("!!document.querySelector('.trl-dl:not([hidden])')"))
    page.mouse.up(); page.wait_for_timeout(500)
    L1 = W(f"Tarae.line('{tid}').map(p => p.id)")
    check('3장을 맨 앞으로 — 차례 · 알림 ‘이제 1장’', L1 == [L0[2], L0[0], L0[1], L0[3], L0[4]] and '이제 1장' in toast(), [L1, toast()])
    check('창의 매듭 번호도 새 차례', W("[...document.querySelectorAll('.trl-dlg .trl-pg')].map(li => li.dataset.pg)") == L1)
    page.click('.trl-dlg .trl-head'); page.keyboard.press('Control+z'); page.wait_for_timeout(500)
    check('Ctrl+Z → 처음 차례', W(f"Tarae.line('{tid}').map(p => p.id)") == L0)

    # ⑥ 장 ⋯ › 판으로 꺼내기
    tw = W(f"S.items['{tid}']")
    page.click(f'.trl-dlg .trl-pg[data-pg="{p1}"] .trl-more'); page.wait_for_timeout(300)
    check('장 메뉴 — 유튜브 · 제목 · 판으로 꺼내기 · 장 지우기', W("[...document.querySelectorAll('body > .menu button')].map(b => b.textContent)") and all(x in ''.join(W("[...document.querySelectorAll('body > .menu button')].map(b => b.textContent)")) for x in ['유튜브에서 보기', '제목 바꾸기', '판으로 꺼내기', '장 지우기']))
    menu('판으로 꺼내기')
    P1 = W(f"S.items['{p1}']")
    beside = (P1.get('x', 0) >= tw['x'] + tw['w'] + 10 and P1.get('y') == tw['y']) or (P1.get('y', 0) >= tw['y'] + tw['h'] + 10 and P1.get('x') == tw['x'])   # 오른쪽이 차 있으면 아래
    check('판으로 꺼냄 — 같은 문서가 영상 위젯(구역 · 타래 옆 · 메모 그대로)', P1.get('zone') == tw['zone'] and 'tarae' not in P1 and 'prev' not in P1 and beside and P1.get('memo') == '둘째 장 메모', P1)
    check('꺼낸 영상 위젯이 판에 섬', W(f"!!document.querySelector('{WB(p1)}')"))
    check('타래는 네 장(사슬 이어짐) · 창은 그대로', W(f"Tarae.line('{tid}').map(p => p.id)") == [L0[0], L0[2], L0[3], L0[4]] and W(f"Tarae.line('{tid}').map(p => p.prev)") == [None, L0[0], L0[2], L0[3]] and win() and W("document.querySelectorAll('.trl-dlg .trl-pg').length") == 4)
    check('알림 ‘판으로 꺼냈어요’ · 가서 보기 · 되돌리기', '판으로 꺼냈어요' in toast() and W("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent.trim())") == ['가서 보기', '되돌리기'], toast())
    page.click('.trl-dlg .trl-head'); page.keyboard.press('Control+z'); page.wait_for_timeout(500)
    check('되돌리기 → 다시 2장(메모 그대로)', W(f"Tarae.line('{tid}').map(p => p.id)") == L0 and W(f"S.items['{p1}'].memo") == '둘째 장 메모' and 'zone' not in W(f"S.items['{p1}']"))

    # ⑦ 장 지우기
    p4 = L0[4]
    page.click(f'.trl-dlg .trl-pg[data-pg="{p4}"] .trl-sheet', button='right', position={'x': 40, 'y': 20}); page.wait_for_timeout(300)
    menu('장 지우기')
    check('장 지우기(우클릭 메뉴) — 문서가 없어지고 네 장', not W(f"!!S.items['{p4}']") and len(vids(tid)) == 4 and '지웠어요' in toast())
    page.click('.trl-dlg .trl-head'); page.keyboard.press('Control+z'); page.wait_for_timeout(500)
    check('되돌리기 → 다섯 장', W(f"Tarae.line('{tid}').map(p => p.id)") == L0)
    closewin()
    check('창 닫기', not win())

    # ⑧ 영상 위젯을 타래 위젯 위에 끌어 놓기
    W("Canvas.select(null)"); page.wait_for_timeout(100)
    src0 = W(f"[S.items['{v1}'].x, S.items['{v1}'].y]")
    h = rect(WB(v1) + ' .wbw-h'); t = rect(WB(tid))
    page.mouse.move(h[0] + 60, h[1] + 14); page.mouse.down(); page.mouse.move(h[0] + 80, h[1] + 40, steps=4)
    page.mouse.move(t[0] + t[2] / 2, t[1] + t[3] / 2, steps=10); page.wait_for_timeout(150)
    check('타래 위에 오면 진한 테 + ‘‘이름’에 이어 붙이기’ 알약', W(f"document.querySelector('{WB(tid)}').classList.contains('drop')") and '이어 붙이기' in W("(document.querySelector('#st-inner .vb-trpill') || {}).textContent || ''"), W("(document.querySelector('#st-inner .vb-trpill') || {}).textContent || ''"))
    page.mouse.up(); page.wait_for_timeout(600)
    P = W(f"S.items['{v1}']")
    check('놓으면 그 타래의 마지막 장(판에서 사라짐)', P.get('tarae') == tid and 'zone' not in P and vids(tid)[-1] == P['vid'] and not W(f"!!document.querySelector('{WB(v1)}')"), P)
    check('테 · 알약은 걷힘 · 알림 ‘6장째’', not W("!!document.querySelector('#st-inner .wbw.k-tarae.drop, #st-inner .vb-trpill')") and '6장째' in toast(), toast())
    W("document.querySelector('#st-canvas').click()"); page.keyboard.press('Control+z'); page.wait_for_timeout(600)
    check('Ctrl+Z → 제자리의 영상 위젯', W(f"[S.items['{v1}'].x, S.items['{v1}'].y]") == src0 and W(f"!!document.querySelector('{WB(v1)}')") and len(vids(tid)) == 5)
    # 같은 영상(이미 그 타래에 있는)은 제자리
    W(f"(() => {{ const w = S.items['{v1}']; Store.write('items', w.id, Object.assign({{}}, w, {{ vid: 'bbbbbbbbbb2' }})); App.render(); }})()"); page.wait_for_timeout(300)
    h = rect(WB(v1) + ' .wbw-h'); t = rect(WB(tid))
    page.mouse.move(h[0] + 60, h[1] + 14); page.mouse.down(); page.mouse.move(t[0] + t[2] / 2, t[1] + t[3] / 2, steps=12); page.mouse.up(); page.wait_for_timeout(600)
    check('이미 그 타래에 있는 영상 — 제자리 · ‘이미 이 타래의 2장’ + ‘그래도 넣기’', W(f"[S.items['{v1}'].x, S.items['{v1}'].y]") == src0 and 'zone' in W(f"S.items['{v1}']") and '이미 이 타래의 2장' in toast() and W("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent.trim())") == ['그래도 넣기'], [W(f"[S.items['{v1}'].x, S.items['{v1}'].y]"), toast()])
    check('제자리로 돌아온 위젯이 판에 그대로(하나)', W(f"document.querySelectorAll('{WB(v1)}').length") == 1)
    page.click('#toast .tact:has-text("그래도 넣기")'); page.wait_for_timeout(600)
    check('‘그래도 넣기’ → 6장째로', len(vids(tid)) == 6 and W(f"S.items['{v1}'].tarae") == tid, vids(tid))
    W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 → 제자리', W(f"[S.items['{v1}'].x, S.items['{v1}'].y]") == src0 and len(vids(tid)) == 5)
    W(f"(() => {{ const w = S.items['{v1}']; Store.write('items', w.id, Object.assign({{}}, w, {{ vid: 'kJQP7kiw5Fk' }})); App.render(); }})()"); page.wait_for_timeout(300)

    # ⑨ 판의 타래 위젯
    body = W(f"document.querySelector('{WB(tid)} .wbw-b').innerText")
    check('판의 타래 위젯 — ‘타래 · 5장’ · 매듭 다섯 · 장 제목을 → 로', '타래 · 5장' in body and W(f"document.querySelectorAll('{WB(tid)} .vb-knots i').length") == 5 and '1장 ' in body and '→ 2장' in body, body)
    check('표지 = 첫 장 썸네일', W(f"(document.querySelector('{WB(tid)} .vb-th img') || {{}}).getAttribute && document.querySelector('{WB(tid)} .vb-th img').getAttribute('src')") == W(f"M.thumbSrc(Tarae.line('{tid}')[0])"))
    page.click(WB(tid) + ' .wbw-h', button='right'); page.wait_for_timeout(300)
    check('타래 위젯 메뉴 — ‘타래 창 열기’ · 이름 바꾸기 · 잘라내기 · 복사', all(x in ''.join(W("[...document.querySelectorAll('body > .menu button')].map(b => b.textContent)")) for x in ['타래 창 열기', '이름 바꾸기', '잘라내기', '복사']))
    tm = W("(() => { const b = document.querySelector('body > .menu button[role=\"menuitem\"]'); return b ? [b.querySelector('span').textContent.trim(), b.classList.contains('vb-mpill')] : null; })()")
    check('v4.2.1 타래 위젯 메뉴 — 맨 위 알약 ‘타래 창 열기’(작가 16:14)', tm == ['타래 창 열기', True], tm)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # ⑩ 레이어 창
    W("Layers.open(true)"); page.wait_for_timeout(500)
    R = f'#wbl .wbl-r[data-id="{tid}"]'
    check('레이어 창 타래 줄 — › · ‘5장’', W(f"!!document.querySelector('{R} .cv')") and W(f"document.querySelector('{R} .ct').textContent") == '5장')
    page.click(R + ' .cv'); page.wait_for_timeout(300)
    check('› 누르면 장 줄 다섯(번호 · 제목)', W("document.querySelectorAll('#wbl .wbl-pg').length") == 5 and W("[...document.querySelectorAll('#wbl .wbl-pg i')].map(i => i.textContent)") == ['1', '2', '3', '4', '5'])
    page.click(f'#wbl .wbl-pg[data-id="{L0[3]}"]'); page.wait_for_timeout(700)
    check('장 줄을 누르면 타래 창의 그 장(반짝)', win() and W(f"!!document.querySelector('.trl-dlg .trl-pg[data-pg=\"{L0[3]}\"].vb-flash')"))
    closewin()
    page.click(f'#wbl .wbl-pg[data-id="{L0[3]}"]', button='right'); page.wait_for_timeout(300)
    check('장 줄 우클릭 = 장 메뉴(‘타래 창에서 보기’ 포함)', '타래 창에서 보기' in ''.join(W("[...document.querySelectorAll('body > .menu button')].map(b => b.textContent)")))
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    page.click(R + ' .cv'); page.wait_for_timeout(300)
    check('› 다시 누르면 접힘', W("document.querySelectorAll('#wbl .wbl-pg').length") == 0)
    W("Layers.open(false)")

    # ⑪ 전체
    W("Canvas.setView('all')"); page.wait_for_timeout(600)
    cards = W("[...document.querySelectorAll('#st-inner .vb-card')].map(c => c.dataset.card)")
    check('전체 — 타래 자리에 장 카드 다섯(차례대로) + 다른 영상', [c for c in cards if c in L0] == L0 and len(cards) == 7, cards)
    check('장 카드에 ‘타래 이름 · n장’ 표', W(f"document.querySelector('#st-inner .vb-card[data-card=\"{L0[1]}\"] .vb-ctr').textContent") == '웹소설 마케팅 공부 · 2장')
    check('전체의 수 — 영상 7', '영상 7' in W("document.querySelector('#st-inner .cstat').textContent"), W("document.querySelector('#st-inner .cstat').textContent"))
    page.click(f'#st-inner .vb-card[data-card="{L0[2]}"] .vb-cbody'); page.wait_for_timeout(700)
    check('장 카드를 누르면 타래 창의 그 장(전체 보기 그대로)', win() and W(f"!!document.querySelector('.trl-dlg .trl-pg[data-pg=\"{L0[2]}\"].vb-flash')") and W("Canvas.view()") == 'all')
    closewin()
    page.click(f'#st-inner .vb-card[data-card="{L0[2]}"]', button='right'); page.wait_for_timeout(300)
    mm = ''.join(W("[...document.querySelectorAll('body > .menu button')].map(b => b.textContent)"))
    check('장 카드 메뉴 — 타래 창에서 보기 · 작업대의 타래 자리로 · 판으로 꺼내기', all(x in mm for x in ['타래 창에서 보기', '작업대의 타래 자리로', '판으로 꺼내기']), mm)
    menu('작업대의 타래 자리로')
    check('‘작업대의 타래 자리로’ — 탭 보기 · 타래 위젯 고름', W("Canvas.view()") != 'all' and W("Canvas.V.sel") == tid)

    # ⑫ 복사 · 잘라 붙이기 · 그룹째 복사
    W(f"Canvas.select('{tid}')"); page.wait_for_timeout(100)
    W(f"Clip.take('copy', 'w', '{tid}')"); page.wait_for_timeout(200)
    check('복사 — 시스템 글에 이름 + 장 주소', W("Clip.get().sig.split('\\n')[0]") == '웹소설 마케팅 공부' and W("Clip.get().sig.split('\\n').length") == 6)
    W("Clip.pasteHere(null)"); page.wait_for_timeout(800)
    t2 = W(f"Object.values(S.items).filter(i => i.kind === 'tarae' && i.id !== '{tid}').map(i => i.id)")
    t2 = t2[0] if t2 else None
    check('붙이면 새 타래 — 장도 새로(같은 영상 · 같은 차례 · 다른 id)', bool(t2) and vids(t2) == vids(tid) and not set(W(f"Tarae.line('{t2}').map(p => p.id)")) & set(L0) and W(f"Tarae.line('{t2}')[1].memo") == '둘째 장 메모', t2 and vids(t2))
    check('원래 타래는 그대로', W(f"Tarae.line('{tid}').map(p => p.id)") == L0)
    W("Clip.cancel(true)")
    zone2 = W("(() => { const z = Canvas.curZone(); const id = uid('z'); tx(null, put => put('zones', id, { tab: z.tab, name: '둘째', order: 99999, createdAt: Date.now() }), { quiet: true }); return id; })()"); page.wait_for_timeout(400)
    W(f"Clip.take('cut', 'w', '{t2}')"); W(f"Clip.pasteHere({{ zone: '{zone2}' }})"); page.wait_for_timeout(800)
    check('잘라 붙이기 — 타래가 다른 구역으로 · 장은 그대로 따라감', W(f"S.items['{t2}'].zone") == zone2 and len(vids(t2)) == 5)
    W(f"void Groups.create(S.items['{t2}'].zone, {{ x: 900, y: 60 }})"); page.wait_for_timeout(500)
    if W("!!document.querySelector('.backdrop')"): page.click('.dlg .dlg-ft .ibtn.primary'); page.wait_for_timeout(600)
    gid = W("(Object.values(S.groups)[0] || {}).id")
    if gid:
        W(f"tx(null, put => Groups.intoOps(put, '{gid}', S.items['{t2}']), {{ quiet: true }})"); page.wait_for_timeout(400)
        W(f"Clip.take('copy', 'g', '{gid}')"); W(f"Clip.pasteHere({{ zone: '{zone2}' }})"); page.wait_for_timeout(900)
        t3 = W(f"Object.values(S.items).filter(i => i.kind === 'tarae' && i.group && i.group !== '{gid}').map(i => i.id)")
        check('그룹째 복사 — 안의 타래도 장째 새로', len(t3) == 1 and vids(t3[0]) == vids(t2) and not set(W(f"Tarae.line('{t3[0]}').map(p => p.id)")) & set(W(f"Tarae.line('{t2}').map(p => p.id)")), t3)
        W("Clip.cancel(true)")
        # 그룹 안 타래에서 판으로 꺼내기 — 그 그룹 안
        pg = W(f"Tarae.line('{t2}')[0].id"); W(f"Tarae.takeOut('{pg}')"); page.wait_for_timeout(500)
        check('그룹 안 타래에서 꺼내면 그 그룹 안 타래 옆', W(f"S.items['{pg}'].group") == gid and W(f"S.items['{pg}'].zone") == zone2, W(f"S.items['{pg}']"))
    else:
        check('그룹 만들기', False, 'no group')

    # ⑬ 지우기(장도 함께) · 만들기를 되돌리면 창도 닫힘
    n_items = W("Object.keys(S.items).length")
    W(f"Canvas.removeWidget('{tid}')"); page.wait_for_timeout(500)
    check('타래 지우기 → 장도 함께 · 알림 ‘안의 5장도’', not W(f"!!S.items['{tid}']") and not any(W(f"!!S.items['{p}']") for p in L0) and '안의 5장도' in toast(), toast())
    W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 → 타래와 다섯 장 그대로', W(f"Tarae.line('{tid}').map(p => p.id)") == L0 and W("Object.keys(S.items).length") == n_items)
    page.click(WB(v2) + ' .wbw-h', button='right'); page.wait_for_timeout(300); menu('타래로 이어 붙이기')
    t4 = W(f"(Object.values(S.items).find(i => i.kind === 'tarae' && Tarae.line(i.id).some(p => p.id === '{v2}')) || {{}}).id")
    check('또 하나 만들면 창이 그 타래로', win() and W("document.querySelector('.trl-dlg .trl').dataset.id") == t4)
    page.click('.trl-dlg .trl-head'); page.keyboard.press('Control+z'); page.wait_for_timeout(600)
    check('만들기를 되돌리면 창도 닫히고 영상 위젯이 제자리', not win() and not W(f"!!S.items['{t4}']") and 'zone' in W(f"S.items['{v2}']") and W(f"!!document.querySelector('{WB(v2)}')"))
    W("redo()"); page.wait_for_timeout(500)
    check('다시 하기 → 타래가 다시(1장)', W(f"!!S.items['{t4}']") and vids(t4) == [W(f"S.items['{v2}'].vid")])
    W("undo()"); page.wait_for_timeout(400)

    # ⑭ 장 차례 엉킴도 잃지 않음
    W("""(() => { const z = Canvas.curZone(); tx(null, put => { put('items', 'tz', { kind: 'tarae', zone: z.id, x: 24, y: 900, w: 300, h: 256, z: 50, hidden: false, name: '엉킴', createdAt: 1 });
      put('items', 'q1', { kind: 'video', tarae: 'tz', prev: null, o: 1, vid: 'qqqqqqqqqq1', title: 'q1' }); put('items', 'q2', { kind: 'video', tarae: 'tz', prev: 'q1', o: 2, vid: 'qqqqqqqqqq2', title: 'q2' });
      put('items', 'q3', { kind: 'video', tarae: 'tz', prev: 'q1', o: 3, vid: 'qqqqqqqqqq3', title: 'q3' }); put('items', 'q4', { kind: 'video', tarae: 'tz', prev: 'q5', o: 4, vid: 'qqqqqqqqqq4', title: 'q4' });
      put('items', 'q5', { kind: 'video', tarae: 'tz', prev: 'q4', o: 5, vid: 'qqqqqqqqqq5', title: 'q5' }); put('items', 'q6', { kind: 'video', tarae: 'tz', prev: 'gone', o: 6, vid: 'qqqqqqqqqq6', title: 'q6' }); }, { quiet: true, raw: true }); })()"""); page.wait_for_timeout(300)
    lz = W("Tarae.line('tz').map(p => p.id)")
    check('같은 앞 장 둘 · 고리 · 없는 앞 장 — 여섯 장이 다 보임', sorted(lz) == ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'] and lz[:2] == ['q1', 'q2'], lz)
    W("Tarae.movePage('tz', 'q6', null)"); page.wait_for_timeout(300)
    check('고치면 사슬이 하나로 풀림', W("Tarae.line('tz').map(p => p.prev)") == [None] + W("Tarae.line('tz').map(p => p.id)")[:-1])

    # ⑮ 가져오기가 장을 들임
    W("""App.importData({ data: { items: { ti9: { kind: 'tarae', zone: Canvas.curZone().id, x: 400, y: 900, w: 300, h: 256, z: 60, hidden: false, name: '가져온 타래' }, pi9: { kind: 'video', tarae: 'ti9', prev: null, o: 1, vid: 'iiiiiiiiii9', title: '가져온 장' } } } })"""); page.wait_for_timeout(500)
    check('가져오기 — zone 없는 장도 들어옴(타래의 장)', W("!!S.items.pi9") and W("Tarae.line('ti9').length") == 1)

    # ⑯ 새로고침 뒤 그대로
    W("Store.saveLocal()"); page.wait_for_timeout(300)
    page.reload(); page.wait_for_timeout(1600)
    check('새로고침 뒤 — 타래 · 장 차례 · 메모 그대로', W(f"Tarae.line('{tid}').map(p => p.id)") == L0 and W(f"S.items['{p1}'].memo") == '둘째 장 메모' and W(f"!!document.querySelector('{WB(tid)}')"))
    check('오류 없음', not errs, errs)
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
sys.exit(0 if ok else 1)
