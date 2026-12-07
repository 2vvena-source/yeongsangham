# v2.2 시험 — 끌어 차례가 매끄럽게(잡은 것이 손을 따라오고 나머지가 비켜 줌 — 탭 · 차례 타일 · 대분류 묶음) · 타일 끌어 차례 · 다른 대분류로 · 첫 구분선 위로는 못 감 · 새 소분류 창(미리보기 · 새 대분류 칸 · 빈 이름)
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, paste, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'vbox', 'shots'); os.makedirs(SHOTS, exist_ok=True)
TOC = "[...document.querySelectorAll('#toc .tsep[data-cat] span, #toc .tb[data-page] .nm')].map(e => e.textContent)"
def drag(page, a, b, hold=None, dx=0, dy=0):   # a에서 b로(가운데 → 가운데 + dx · dy), hold(page)는 놓기 전에 들여다보기
    page.mouse.move(a['x'] + a['width'] / 2, a['y'] + a['height'] / 2); page.mouse.down()
    page.mouse.move(a['x'] + a['width'] / 2 + 9, a['y'] + a['height'] / 2 + 9, steps=3)
    page.mouse.move(b['x'] + b['width'] / 2 + dx, b['y'] + b['height'] / 2 + dy, steps=14); page.wait_for_timeout(120)
    if hold: hold(page)
    page.mouse.up(); page.wait_for_timeout(500)
with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw)
    page.goto(URL); page.wait_for_timeout(1400)
    page.evaluate("""() => { const c2 = uid('c'); tx(null, put => {
        put('cats', c2, { name: '둘째', order: 2048, createdAt: Date.now() });
        const p1 = uid('p'), p2 = uid('p'); const c1 = M.cats()[0].id;
        put('pages', p1, { cat: c1, name: '가', icon: 'book', order: 2048, createdAt: Date.now() });
        put('pages', p2, { cat: c2, name: '나', icon: 'star', order: 1024, createdAt: Date.now() });
        [p1, p2].forEach(p => { const t = uid('t'), z = uid('z'); put('tabs', t, { page: p, name: '기본', order: 1024, createdAt: Date.now() }); put('zones', z, { tab: t, name: '기본', order: 1024, createdAt: Date.now() }); });
        const p0 = M.pages()[0].id; ['둘', '셋'].forEach((n, i) => { const t = uid('t'); put('tabs', t, { page: p0, name: n, order: (i + 2) * 1024, createdAt: Date.now() }); put('zones', uid('z'), { tab: t, name: '기본', order: 1024, createdAt: Date.now() }); });
      }, { quiet: true }); App.render(); }""")
    page.wait_for_timeout(400)
    check('차례: 주제 › 지금 볼 것 · 가 / 둘째 › 나', page.evaluate(TOC) == ['주제', '지금 볼 것', '가', '둘째', '나'], page.evaluate(TOC))
    # ① 탭 끌기 — 끄는 동안: 잡은 탭이 손을 따라오고(transform) 지나친 탭은 비켜 줌(transform), DOM은 그대로
    tabs = page.locator('#st-inner .wbn-a [data-tab]'); t3 = tabs.nth(2).bounding_box(); t1 = tabs.nth(0).bounding_box()
    mid = {}
    def look(pg):
        mid['dom'] = pg.evaluate("[...document.querySelectorAll('#st-inner .wbn-a [data-tab]')].map(b => b.textContent.replace(/\\d+$/, ''))")
        mid['tf'] = pg.evaluate("[...document.querySelectorAll('#st-inner .wbn-a [data-tab]')].map(b => b.style.transform)")
        mid['cls'] = pg.evaluate("[...document.querySelectorAll('#st-inner .wbn-a [data-tab]')].map(b => b.className)")
        mid['sorting'] = pg.evaluate("document.querySelector('#st-inner .wbn-a').classList.contains('sorting') && document.body.classList.contains('vb-dragging')")
        pg.screenshot(path=os.path.join(SHOTS, 'v22_tabdrag.png'))
    drag(page, t3, t1, hold=look, dx=-t1['width'] / 2 + 4)
    check('끄는 동안 DOM은 그대로(기본 · 둘 · 셋)', mid['dom'] == ['기본', '둘', '셋'], mid['dom'])
    check('끄는 동안 잡은 탭은 손을 따라오고(translateX) 다른 두 탭은 비켜 줌', 'translateX' in mid['tf'][2] and 'translateX' in mid['tf'][0] and 'translateX' in mid['tf'][1], mid['tf'])
    check('끄는 동안 .drag · .lead · .sorting · body.vb-dragging', 'drag' in mid['cls'][2] and 'lead' in mid['cls'][2] and mid['sorting'], (mid['cls'], mid['sorting']))
    order = page.evaluate("M.tabsOf(UI.page).map(t => t.name)")
    check('놓으면 탭 차례: 셋 · 기본 · 둘(저장)', order == ['셋', '기본', '둘'] and page.evaluate("Object.values(window.__fbStore.tabs).filter(t => t.page === UI.page).sort((a,b) => a.order - b.order).map(t => t.name)") == ['셋', '기본', '둘'], order)
    check('놓은 뒤 transform · drag 표시 없음', page.evaluate("[...document.querySelectorAll('#st-inner .wbn-a [data-tab]')].every(b => !b.style.transform && !b.classList.contains('drag')) && !document.body.classList.contains('vb-dragging')"))
    check('끈 뒤 탭이 바뀌지 않음(클릭 삼킴)', page.evaluate("S.tabs[UI.tab].name") == '기본')
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    check('되돌리기 → 기본 · 둘 · 셋', page.evaluate("M.tabsOf(UI.page).map(t => t.name)") == ['기본', '둘', '셋'])
    # 빠른 손: 누르고 한 번에 멀리(첫 움직임이 7px을 훌쩍 넘음) — 누른 자리부터 세어 손 자리에 놓인다(진짜 사이트 12/7 검수: 한가운데 가던 것)
    t3 = tabs.nth(2).bounding_box(); t1 = tabs.nth(0).bounding_box()
    page.mouse.move(t3['x'] + t3['width'] / 2, t3['y'] + t3['height'] / 2); page.mouse.down(); page.mouse.move(t1['x'] + 4, t1['y'] + t1['height'] / 2, steps=1); page.wait_for_timeout(60); page.mouse.up(); page.wait_for_timeout(400)
    check('한 번에 멀리 끌어도 손 자리에: 셋 · 기본 · 둘', page.evaluate("M.tabsOf(UI.page).map(t => t.name)") == ['셋', '기본', '둘'], page.evaluate("M.tabsOf(UI.page).map(t => t.name)"))
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    # 제자리에 놓으면 아무 일 없음
    t2 = tabs.nth(1).bounding_box(); n0 = page.evaluate("Undo.stack.length")
    drag(page, t2, t2, dx=6)
    check('제자리에 놓으면 저장 · 되돌리기 줄 그대로', page.evaluate("M.tabsOf(UI.page).map(t => t.name)") == ['기본', '둘', '셋'] and page.evaluate("Undo.stack.length") == n0)
    # ② 차례 타일 끌기 — 같은 대분류 안에서: ‘가’를 ‘지금 볼 것’ 위로
    tiles = lambda: page.locator('#toc .tb[data-page]')
    ga = tiles().nth(1).bounding_box(); jg = tiles().nth(0).bounding_box()
    mid2 = {}
    def look2(pg):
        mid2['tf'] = pg.evaluate("[...document.querySelectorAll('#toc .tb[data-page]')].map(b => b.style.transform)")
        mid2['sep'] = pg.evaluate("[...document.querySelectorAll('#toc .tsep[data-cat]')].map(b => b.style.transform)")
        pg.screenshot(path=os.path.join(SHOTS, 'v22_tiledrag.png'))
    drag(page, ga, jg, hold=look2, dy=-jg['height'] / 2 + 6)
    check('끄는 동안 잡은 타일은 따라오고(translateY) 지나친 타일은 비켜 줌 · 구분선은 그대로', 'translateY' in mid2['tf'][1] and 'translateY' in mid2['tf'][0] and mid2['sep'] == ['', ''], (mid2['tf'], mid2['sep']))
    check('타일 끌어 차례: 주제 › 가 · 지금 볼 것', page.evaluate(TOC) == ['주제', '가', '지금 볼 것', '둘째', '나'], page.evaluate(TOC))
    check('소분류 차례가 저장소에', page.evaluate("Object.values(window.__fbStore.pages).filter(p => p.cat === M.cats()[0].id).sort((a,b) => a.order - b.order).map(p => p.name)") == ['가', '지금 볼 것'])
    check('알림 ‘소분류 차례를 바꿨어요’ + 되돌리기', page.evaluate("document.getElementById('toast').textContent").startswith('소분류 차례를 바꿨어요') and page.evaluate("!!document.querySelector('#toast .tact')"))
    check('앞 · 다음 소분류도 새 차례대로', page.evaluate("M.pagesInToc().map(p => p.name)") == ['가', '지금 볼 것', '나'])
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    check('되돌리기 → 지금 볼 것 · 가', page.evaluate(TOC) == ['주제', '지금 볼 것', '가', '둘째', '나'])
    # ③ 다른 대분류로: ‘가’를 ‘나’ 아래로 → 둘째로 옮겨짐
    ga = tiles().nth(1).bounding_box(); na = tiles().nth(2).bounding_box()
    drag(page, ga, na, dy=na['height'] / 2 - 6)
    check('타일을 다른 대분류로: 주제 › 지금 볼 것 / 둘째 › 나 · 가', page.evaluate(TOC) == ['주제', '지금 볼 것', '둘째', '나', '가'], page.evaluate(TOC))
    check('‘가’의 대분류가 둘째로 · 차례 저장', page.evaluate("const p = Object.values(window.__fbStore.pages).find(p => p.name === '가'); const cid = Object.entries(window.__fbStore.cats).find(([k, c]) => c.name === '둘째')[0]; p.cat === cid && p.order > Object.values(window.__fbStore.pages).find(p => p.name === '나').order"))
    check('알림 ‘가’를 ‘둘째’로 옮겼어요', page.evaluate("document.getElementById('toast').textContent").startswith('‘가’을 ‘둘째’로 옮겼어요'), page.evaluate("document.getElementById('toast').textContent"))
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    check('되돌리기 → 주제로 돌아옴', page.evaluate(TOC) == ['주제', '지금 볼 것', '가', '둘째', '나'], page.evaluate(TOC))
    # ④ 첫 구분선 위로는 못 감: ‘지금 볼 것’을 맨 위(주제 구분선 위)로 끌어도 첫 자리
    jg = tiles().nth(0).bounding_box(); s1 = page.locator('#toc .tsep[data-cat]').nth(0).bounding_box()
    drag(page, jg, s1, dy=-30)
    check('첫 구분선 위로는 못 감 — 차례 그대로', page.evaluate(TOC) == ['주제', '지금 볼 것', '가', '둘째', '나'], page.evaluate(TOC))
    # ⑤ 대분류 묶음 끌기(v2.1)도 새 결로: ‘둘째’를 맨 위로
    s2 = page.locator('#toc .tsep[data-cat]').nth(1).bounding_box(); s1 = page.locator('#toc .tsep[data-cat]').nth(0).bounding_box()
    mid3 = {}
    def look3(pg):
        mid3['tf'] = pg.evaluate("[...document.querySelectorAll('#toc .tsep[data-cat], #toc .tb[data-page]')].map(b => b.style.transform)")
        mid3['drag'] = pg.evaluate("[...document.querySelectorAll('#toc .drag')].length")
        pg.screenshot(path=os.path.join(SHOTS, 'v22_groupdrag.png'))
    drag(page, s2, s1, hold=look3, dy=-s1['height'] / 2 - 2)
    check('묶음을 끄는 동안 구분선 + 타일이 함께 따라오고(2) 주제 묶음(3)은 비켜 줌', mid3['drag'] == 2 and all('translateY' in t for t in mid3['tf']), (mid3['drag'], mid3['tf']))
    check('대분류 끌어 차례: 둘째 › 나 / 주제 › 지금 볼 것 · 가', page.evaluate(TOC) == ['둘째', '나', '주제', '지금 볼 것', '가'], page.evaluate(TOC))
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    # ⑥ 새 소분류 창
    page.click('#toc [data-add]'); page.wait_for_timeout(350)
    check('창: 미리보기 타일 ‘이름’ · 대분류 내림 목록 주제 · 둘째 · ＋ 새 대분류…(v2.3)', page.evaluate("document.querySelector('.dlg.vb-addpage .vb-pv .nm').textContent") == '이름' and page.evaluate("[...document.querySelectorAll('.dlg.vb-addpage select#f-cat option')].map(b => b.textContent.trim())") == ['주제', '둘째', '＋ 새 대분류…'])
    check('새 대분류 이름 칸은 숨어 있음 · 초점은 이름 칸', page.evaluate("document.querySelector('.dlg.vb-addpage #f-catname').closest('.field').classList.contains('ft-hidden') && document.activeElement.id === 'f-name'"))
    check('그림 칸은 네모 40px · 지금 그림 표시', page.evaluate("const b = document.querySelector('.dlg.vb-addpage #f-icon ~ .chips-f button.on'); b && Math.round(b.getBoundingClientRect().width) === 40 && Math.round(b.getBoundingClientRect().height) === 40 && b.title === '사용법'"))
    page.keyboard.press('Enter'); page.wait_for_timeout(200)
    check('빈 이름으로 Enter → 창은 그대로 · 이름 칸이 흔들림', page.evaluate("!!document.querySelector('.dlg.vb-addpage') && document.querySelector('.dlg.vb-addpage #f-name').classList.contains('vb-shake')"))
    page.click('.dlg.vb-addpage .dlg-ft .primary'); page.wait_for_timeout(200)
    check('빈 이름으로 만들기 → 창은 그대로', page.evaluate("!!document.querySelector('.dlg.vb-addpage')"))
    page.keyboard.type('React 강의'); page.wait_for_timeout(150)
    check('적는 대로 미리보기 타일에', page.evaluate("document.querySelector('.dlg.vb-addpage .vb-pv .nm').textContent") == 'React 강의')
    page.click('.dlg.vb-addpage #f-icon ~ .chips-f button[data-v="book"]'); page.wait_for_timeout(150)
    check('그림을 고르면 미리보기도 그 그림', page.evaluate("document.querySelector('.dlg.vb-addpage .vb-pv .tile').innerHTML === document.querySelector('.dlg.vb-addpage #f-icon ~ .chips-f button[data-v=book]').innerHTML"))
    page.select_option('.dlg.vb-addpage select#f-cat', '__new'); page.wait_for_timeout(200)
    check('‘새 대분류’를 고르면 이름 칸이 열리고 초점이 감', page.evaluate("!document.querySelector('.dlg.vb-addpage #f-catname').closest('.field').classList.contains('ft-hidden') && document.activeElement.id === 'f-catname'"))
    page.keyboard.press('Enter'); page.wait_for_timeout(200)
    check('대분류 이름 비면 Enter → 창 그대로 · 그 칸 흔들림', page.evaluate("!!document.querySelector('.dlg.vb-addpage') && document.querySelector('.dlg.vb-addpage #f-catname').classList.contains('vb-shake')"))
    page.keyboard.type('공부'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    check('Enter → 창 닫히고 공부 › React 강의 가 생겨 그리로 감', page.evaluate("!document.querySelector('.dlg.vb-addpage')") and page.evaluate(TOC) == ['주제', '지금 볼 것', '가', '둘째', '나', '공부', 'React 강의'] and page.evaluate("S.pages[UI.page].name") == 'React 강의' and page.evaluate("S.pages[UI.page].icon") == 'book', page.evaluate(TOC))
    page.screenshot(path=os.path.join(SHOTS, 'v22_a.png'))
    # 다시 열면 지금 대분류(공부)가 골라져 있고 새 대분류 칸은 숨음 · Esc로 닫힘
    page.click('#toc [data-add]'); page.wait_for_timeout(300)
    check('다시 열면 지금 보는 소분류의 대분류(공부)가 골라져 있음', page.evaluate("document.querySelector('.dlg.vb-addpage select#f-cat').selectedOptions[0].textContent.trim()") == '공부')
    page.screenshot(path=os.path.join(SHOTS, 'v22_addpage.png'))
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('Esc → 닫힘', page.evaluate("!document.querySelector('.dlg.vb-addpage')"))
    bad = [e for e in errs if 'favicon' not in e and 'fonts.googleapis' not in e]
    check('콘솔 오류 없음', not bad, bad)
    b.close()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
