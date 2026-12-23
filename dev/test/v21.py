# v2.1 시험 — 뒤로 · 앞으로(단추 · Alt+← →) · 앞 · 다음 소분류 · 탭 끌어 차례 · 대분류 끌어 차례 · 새로고침 뒤 뒤로 줄 유지
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, paste, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'vbox', 'shots')
with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw)
    page.goto(URL); page.wait_for_timeout(1400)
    # 자료: 대분류 둘(주제 · 둘째), 소분류 셋(지금 볼 것 · 가 · 나), 탭 셋(기본 · 둘 · 셋)
    page.evaluate("""() => { const c2 = uid('c'); tx(null, put => {
        put('cats', c2, { name: '둘째', order: 2048, createdAt: Date.now() });
        const p1 = uid('p'), p2 = uid('p'); const c1 = M.cats()[0].id;
        put('pages', p1, { cat: c1, name: '가', icon: 'book', order: 2048, createdAt: Date.now() });
        put('pages', p2, { cat: c2, name: '나', icon: 'star', order: 1024, createdAt: Date.now() });
        [p1, p2].forEach(p => { const t = uid('t'), z = uid('z'); put('tabs', t, { page: p, name: '기본', order: 1024, createdAt: Date.now() }); put('zones', z, { tab: t, name: '기본', order: 1024, createdAt: Date.now() }); });
        const p0 = M.pages()[0].id; ['둘', '셋'].forEach((n, i) => { const t = uid('t'); put('tabs', t, { page: p0, name: n, order: (i + 2) * 1024, createdAt: Date.now() }); put('zones', uid('z'), { tab: t, name: '기본', order: 1024, createdAt: Date.now() }); });
      }, { quiet: true }); App.render(); }""")
    page.wait_for_timeout(400)
    names = page.evaluate("[...document.querySelectorAll('#toc .tsep[data-cat] span, #toc .tb[data-page] .nm')].map(e => e.textContent)")
    check('차례: 주제 › 지금 볼 것 · 가 / 둘째 › 나', names == ['주제', '지금 볼 것', '가', '둘째', '나'], names)
    # 뒤로 · 앞으로
    check('처음엔 뒤로 꺼짐', page.evaluate("document.getElementById('nav-back').disabled"))
    page.click('#toc .tb[data-page] >> nth=1'); page.wait_for_timeout(250)   # 가
    page.click('#st-inner .wbn-a [data-tab]:nth-child(1)'); page.wait_for_timeout(200)
    page.click('#toc .tb[data-page] >> nth=2'); page.wait_for_timeout(250)   # 나
    cur = page.evaluate("S.pages[UI.page].name")
    check('나로 감', cur == '나', cur)
    check('뒤로 켜짐 · 앞으로 꺼짐', page.evaluate("!document.getElementById('nav-back').disabled && document.getElementById('nav-fwd').disabled"))
    page.click('#nav-back'); page.wait_for_timeout(250)
    check('뒤로 → 가', page.evaluate("S.pages[UI.page].name") == '가', page.evaluate("S.pages[UI.page].name"))
    page.keyboard.press('Alt+ArrowLeft'); page.wait_for_timeout(250)
    check('Alt+← → 지금 볼 것', page.evaluate("S.pages[UI.page].name") == '지금 볼 것')
    page.keyboard.press('Alt+ArrowRight'); page.wait_for_timeout(250)
    check('Alt+→ → 가', page.evaluate("S.pages[UI.page].name") == '가')
    page.click('#nav-fwd'); page.wait_for_timeout(250)
    check('앞으로 → 나 · 앞으로 꺼짐', page.evaluate("S.pages[UI.page].name") == '나' and page.evaluate("document.getElementById('nav-fwd').disabled"))
    # 안내도 줄에
    page.click('#gear'); page.wait_for_timeout(250); page.click("body > .menu button:has-text('안내 —')"); page.wait_for_timeout(300); page.click('#nav-back'); page.wait_for_timeout(300)
    check('안내 → 뒤로 → 나', page.evaluate("!UI.guide && S.pages[UI.page].name === '나'"))
    # 앞 · 다음 소분류(머리 단추)
    page.click('#st-inner .carhead .carnav:first-child'); page.wait_for_timeout(250)
    check('앞 소분류 → 가', page.evaluate("S.pages[UI.page].name") == '가')
    page.click('#st-inner .carhead .carnav:first-child'); page.wait_for_timeout(250)
    check('앞 소분류 → 지금 볼 것 · 앞 단추 꺼짐', page.evaluate("S.pages[UI.page].name") == '지금 볼 것' and page.evaluate("document.querySelector('#st-inner .carhead .carnav:first-child').disabled"))
    page.click('#st-inner .carhead .carnav[aria-label="다음 소분류"]'); page.wait_for_timeout(250)   # v4.5 머리 줄 끝에 ‘찾기’가 붙어 다음 소분류는 맨 끝 아이가 아님
    check('다음 소분류 → 가', page.evaluate("S.pages[UI.page].name") == '가')
    page.click('#toc .tb[data-page] >> nth=0'); page.wait_for_timeout(300)
    page.keyboard.press('Escape'); page.wait_for_timeout(150)   # v8.4 소분류를 누르면 뜨는 탭 팝업을 닫고(탭 줄을 덮음)
    # 탭 끌어 차례: '셋'을 맨 앞으로
    tabs = page.locator('#st-inner .wbn-a [data-tab]'); t3 = tabs.nth(2).bounding_box(); t1 = tabs.nth(0).bounding_box()
    page.mouse.move(t3['x'] + t3['width'] / 2, t3['y'] + t3['height'] / 2); page.mouse.down(); page.mouse.move(t3['x'] + 10, t3['y'] + 12, steps=4); page.mouse.move(t1['x'] + 4, t1['y'] + t1['height'] / 2, steps=12); page.wait_for_timeout(80); page.mouse.up(); page.wait_for_timeout(500)
    order = page.evaluate("M.tabsOf(UI.page).map(t => t.name)")
    check('탭 끌어 차례: 셋 · 기본 · 둘', order == ['셋', '기본', '둘'], order)
    check('탭 차례가 저장소에', page.evaluate("Object.values(window.__fbStore.tabs).filter(t => t.page === UI.page).sort((a,b) => a.order - b.order).map(t => t.name)") == ['셋', '기본', '둘'])
    check('끈 뒤 탭이 바뀌지 않음(클릭 삼킴)', page.evaluate("S.tabs[UI.tab].name") == '기본', page.evaluate("S.tabs[UI.tab].name"))
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    check('되돌리기 → 기본 · 둘 · 셋', page.evaluate("M.tabsOf(UI.page).map(t => t.name)") == ['기본', '둘', '셋'])
    # 대분류 끌어 차례: '둘째' 구분선을 맨 위로
    s2 = page.locator('#toc .tsep[data-cat]').nth(1).bounding_box(); s1 = page.locator('#toc .tsep[data-cat]').nth(0).bounding_box()
    page.mouse.move(s2['x'] + s2['width'] / 2, s2['y'] + s2['height'] / 2); page.mouse.down(); page.mouse.move(s2['x'] + s2['width'] / 2, s2['y'] - 10, steps=4); page.mouse.move(s1['x'] + s1['width'] / 2, s1['y'] - 2, steps=14); page.wait_for_timeout(80); page.mouse.up(); page.wait_for_timeout(500)
    names = page.evaluate("[...document.querySelectorAll('#toc .tsep[data-cat] span, #toc .tb[data-page] .nm')].map(e => e.textContent)")
    check('대분류 끌어 차례: 둘째 › 나 / 주제 › 지금 볼 것 · 가', names == ['둘째', '나', '주제', '지금 볼 것', '가'], names)
    check('대분류 차례가 저장소에', page.evaluate("Object.values(window.__fbStore.cats).sort((a,b) => a.order - b.order).map(c => c.name)") == ['둘째', '주제'])
    check('앞 · 다음 소분류도 새 차례대로', page.evaluate("M.pagesInToc().map(p => p.name)") == ['나', '지금 볼 것', '가'])
    page.screenshot(path=os.path.join(SHOTS, 'v21_a.png'))
    # 새로고침 → 뒤로 줄이 남아 있음
    page.reload(); page.wait_for_timeout(1400)
    check('새로고침 뒤 뒤로 켜짐', page.evaluate("!document.getElementById('nav-back').disabled"))
    bad = [e for e in errs if 'favicon' not in e and 'fonts.googleapis' not in e]
    check('콘솔 오류 없음', not bad, bad)
    b.close()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
