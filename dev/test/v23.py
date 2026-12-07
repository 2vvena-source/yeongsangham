# v2.3 시험 — 새 소분류 창의 대분류는 내림 목록(끝의 ‘새 대분류…’ → 이름 칸) · 구분선 메뉴 ‘여기에 소분류 더하기’ · Ctrl+V는 캔버스에 바로(마우스 아래 구역 · 지금 구역 · 재생목록 · 이미 있는 영상 · 구역 없으면 상자)
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, paste, paste_box, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'vbox', 'shots'); os.makedirs(SHOTS, exist_ok=True)
TOC = "[...document.querySelectorAll('#toc .tsep[data-cat] span, #toc .tb[data-page] .nm')].map(e => e.textContent)"
with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw)
    page.goto(URL); page.wait_for_timeout(1400)
    page.evaluate("""() => { const c2 = uid('c'); tx(null, put => {
        put('cats', c2, { name: '둘째', order: 2048, createdAt: Date.now() });
        const p2 = uid('p'); put('pages', p2, { cat: c2, name: '나', icon: 'star', order: 1024, createdAt: Date.now() });
        const t = uid('t'), z = uid('z'); put('tabs', t, { page: p2, name: '기본', order: 1024, createdAt: Date.now() }); put('zones', z, { tab: t, name: '기본', order: 1024, createdAt: Date.now() });
        const t0 = M.tabsOf(M.pages()[0].id)[0].id; put('zones', uid('z'), { tab: t0, name: '둘째 구역', order: 2048, createdAt: Date.now() });
      }, { quiet: true }); App.render(); }""")
    page.wait_for_timeout(400)
    # ① 새 소분류 창 — 대분류는 내림 목록
    page.click('#toc [data-add]'); page.wait_for_timeout(350)
    sel = page.evaluate("const s = document.querySelector('.dlg.vb-addpage select#f-cat'); s && [s.tagName, [...s.options].map(o => o.textContent), s.selectedOptions[0].textContent]")
    check('대분류 칸은 내림 목록: 주제 · 둘째 · ＋ 새 대분류… — 지금 보는 소분류의 대분류(주제)가 골라짐', sel and sel[1] == ['주제', '둘째', '＋ 새 대분류…'] and sel[2] == '주제', sel)
    check('새 대분류 이름 칸은 숨어 있음', page.evaluate("document.querySelector('.dlg.vb-addpage #f-catname').closest('.field').classList.contains('ft-hidden')"))
    page.select_option('.dlg.vb-addpage select#f-cat', '__new'); page.wait_for_timeout(200)
    check('‘새 대분류…’를 고르면 이름 칸이 열리고 초점이 감', page.evaluate("!document.querySelector('.dlg.vb-addpage #f-catname').closest('.field').classList.contains('ft-hidden') && document.activeElement.id === 'f-catname'"))
    page.select_option('.dlg.vb-addpage select#f-cat', page.evaluate("M.cats()[1].id")); page.wait_for_timeout(200)
    check('둘째를 고르면 이름 칸이 다시 숨음', page.evaluate("document.querySelector('.dlg.vb-addpage #f-catname').closest('.field').classList.contains('ft-hidden')"))
    page.fill('.dlg.vb-addpage #f-name', '다'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    check('만들기 → 둘째 › 나 · 다', page.evaluate(TOC) == ['주제', '지금 볼 것', '둘째', '나', '다'] and page.evaluate("S.pages[UI.page].name") == '다', page.evaluate(TOC))
    page.screenshot(path=os.path.join(SHOTS, 'v23_a.png'))
    # 구분선 우클릭 → 여기에 소분류 더하기 → 그 대분류가 골라져 있음
    page.click('#toc .tsep[data-cat]', button='right'); page.wait_for_timeout(300)
    check('구분선 메뉴 첫 줄 ‘여기에 소분류 더하기’', page.evaluate("[...document.querySelectorAll('.menu button')].map(b => b.textContent.trim())")[0] == '여기에 소분류 더하기')
    page.click('.menu button:has-text("여기에 소분류 더하기")'); page.wait_for_timeout(350)
    check('주제 구분선에서 열면 대분류 = 주제', page.evaluate("document.querySelector('.dlg.vb-addpage select#f-cat').selectedOptions[0].textContent") == '주제')
    page.screenshot(path=os.path.join(SHOTS, 'v23_addpage.png'))
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    # ② Ctrl+V → 캔버스에 바로. 지금 볼 것(구역 둘)으로 가서
    page.evaluate("App.goPage(M.pages()[0].id)"); page.wait_for_timeout(400)
    zones = page.evaluate("M.zonesOf(UI.tab).map(z => [z.id, z.name])")
    check('지금 볼 것: 구역 기본 · 둘째 구역', [z[1] for z in zones] == ['기본', '둘째 구역'], zones)
    # 마우스를 둘째 구역 띠 위에 두고 붙여넣기 → 그 구역의 손 자리에
    band2 = page.locator('#st-inner .secband').nth(1).bounding_box()
    page.mouse.move(band2['x'] + 420, band2['y'] + 160); page.wait_for_timeout(100)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(1200)
    it = page.evaluate("Object.values(S.items).map(i => [i.vid, i.zone, i.x, i.y, i.title])")
    check('마우스 아래 구역(둘째 구역)에 위젯 하나 · 손 자리 · 제목 채움', len(it) == 1 and it[0][1] == zones[1][0] and it[0][2] > 100 and it[0][4], it)
    check('알림 ‘영상 1개를 둘째 구역에 놓았어요’ + 되돌리기 · 상자는 빔', page.evaluate("document.getElementById('toast').textContent").startswith('영상 1개를 ‘둘째 구역’에 놓았어요') and page.evaluate("!!document.querySelector('#toast .tact')") and page.evaluate("Object.keys(S.box).length") == 0)
    check('새 위젯이 골라져 있음', page.evaluate("Canvas.V.sel") == page.evaluate("Object.keys(S.items)[0]"))
    page.screenshot(path=os.path.join(SHOTS, 'v23_paste.png'))
    # 마우스가 캔버스 밖(차례 위)이면 지금 구역(기본)의 빈 자리에
    page.evaluate("Canvas.setZone(M.zonesOf(UI.tab)[0].id)"); page.wait_for_timeout(100)
    tb = page.locator('#toc .tb[data-page]').first.bounding_box(); page.mouse.move(tb['x'] + 10, tb['y'] + 10); page.wait_for_timeout(100)
    paste(page, 'https://www.youtube.com/watch?v=kJQP7kiw5Fk https://www.youtube.com/shorts/aBcDeFgHiJk'); page.wait_for_timeout(1200)
    it = page.evaluate("Object.values(S.items).map(i => [i.vid, i.zone])")
    check('캔버스 밖에서 붙여넣기 → 지금 구역(기본)에 위젯 둘 더', len(it) == 3 and sum(1 for x in it if x[1] == zones[0][0]) == 2, it)
    # 같은 링크 다시 → 새로 만들지 않음
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(500)
    check('이미 있는 영상은 새로 안 만듦 + 알림', page.evaluate("Object.keys(S.items).length") == 3 and page.evaluate("document.getElementById('toast').textContent").startswith('이미 있는 영상이에요'))
    # 재생목록 → 펼쳐서 그 구역에
    paste(page, 'https://www.youtube.com/playlist?list=PLtest00000000000000000000000000'); page.wait_for_timeout(1800)
    it = page.evaluate("Object.values(S.items).map(i => i.vid)")
    check('재생목록을 붙여넣으면 영상 3개가 구역에', len(it) == 6 and all(v in it for v in ['pl000000001', 'pl000000002', 'pl000000003']), it)
    # 되돌리기
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    check('되돌리기 → 재생목록 3개 빠짐', page.evaluate("Object.keys(S.items).length") == 3)
    # 상자 칸에 붙여넣으면 여전히 상자
    page.click('#boxbtn'); page.wait_for_timeout(400)
    paste_box(page, 'https://www.youtube.com/watch?v=zzzzzzzzzzz'); page.wait_for_timeout(500)
    check('상자 칸에 붙여넣기는 상자에', page.evaluate("Object.keys(S.box).length") == 1 and page.evaluate("Object.keys(S.items).length") == 3)
    check('상자 안내글: Ctrl+V는 캔버스에 바로', page.evaluate("document.querySelector('#vbx .vbx-hint-pc').textContent").startswith('PC에서 Ctrl+V는 캔버스에 바로'))
    # 글 칸에 붙여넣기는 글(캔버스로 안 감)
    page.evaluate("Canvas.addText(M.zonesOf(UI.tab)[0].id)"); page.wait_for_timeout(300)
    page.evaluate("""() => { const ed = document.querySelector('#st-inner .wbw.k-text .wbw-ed'); ed.focus(); const dt = new DataTransfer(); dt.setData('text/plain', 'https://youtu.be/dQw4w9WgXcQ'); ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""")
    page.wait_for_timeout(300)
    check('글 칸에 붙여넣기는 위젯을 만들지 않음', page.evaluate("Object.values(S.items).filter(i => i.kind === 'video').length") == 3)
    # 구역이 없으면(안내 탭) → 상자
    page.evaluate("Guide.open(true)"); page.wait_for_timeout(300)
    paste(page, 'https://www.youtube.com/watch?v=yyyyyyyyyyy'); page.wait_for_timeout(500)
    check('안내 탭에서 붙여넣기 → 상자', page.evaluate("Object.keys(S.box).length") == 2 and page.evaluate("Object.values(S.items).filter(i => i.kind === 'video').length") == 3)
    page.evaluate("Guide.open(false)"); page.wait_for_timeout(200)
    bad = [e for e in errs if 'favicon' not in e and 'fonts.googleapis' not in e]
    check('콘솔 오류 없음', not bad, bad)
    b.close()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
