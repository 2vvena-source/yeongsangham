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
    # ① 새 소분류 창(v2.4 미니 차례 — 대분류 고르기 = 놓일 자리 누르기)
    from harness import RAIL
    page.click('#toc [data-add]'); page.wait_for_timeout(350)
    check('미니 차례: 주제 › 지금 볼 것 · ★ / 둘째 › 나 — 새 타일은 지금 대분류(주제) 맨 아래 · 내림 목록 없음', page.evaluate(RAIL) == ['주제', '지금 볼 것', '★', '둘째', '나'] and page.evaluate("!document.querySelector('.dlg.vb-addpage select')"), page.evaluate(RAIL))
    page.click('.dlg.vb-addpage .vb-npadd'); page.wait_for_timeout(250)
    check('‘＋ 새 대분류’ → 이름 칸이 열리고 초점이 감', page.evaluate("document.activeElement === document.querySelector('.vb-npcat input')") and page.evaluate(RAIL)[-2:] == ['[]', '★'])
    page.locator('.vb-npr > .tsep[data-cat]').nth(1).click(); page.wait_for_timeout(350)
    check('둘째 구분선을 누르면 새 대분류 칸은 접히고 새 타일은 둘째 맨 위', page.evaluate(RAIL) == ['주제', '지금 볼 것', '둘째', '★', '나'] and page.evaluate("!document.querySelector('.vb-npadd').hidden"), page.evaluate(RAIL))
    page.fill('.dlg.vb-addpage #f-name', '다'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    check('만들기 → 둘째 › 다 · 나', page.evaluate(TOC) == ['주제', '지금 볼 것', '둘째', '다', '나'] and page.evaluate("S.pages[UI.page].name") == '다', page.evaluate(TOC))
    page.screenshot(path=os.path.join(SHOTS, 'v23_a.png'))
    # 구분선 우클릭 → 여기에 소분류 더하기 → 그 대분류 맨 아래에서 시작
    page.click('#toc .tsep[data-cat]', button='right'); page.wait_for_timeout(300)
    check('구분선 메뉴 첫 줄 ‘여기에 소분류 더하기’', page.evaluate("[...document.querySelectorAll('.menu button')].map(b => b.textContent.trim())")[0] == '여기에 소분류 더하기')
    page.click('.menu button:has-text("여기에 소분류 더하기")'); page.wait_for_timeout(350)
    check('주제 구분선에서 열면 새 타일이 주제 맨 아래', page.evaluate(RAIL)[:3] == ['주제', '지금 볼 것', '★'], page.evaluate(RAIL))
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
    # 같은 링크 다시 → v4.12.1: 넣지 않고 ‘이미 …에 있어요’ + 가서 보기 · 그래도 넣기(작가 12/12 10:35) — 그래도 넣기 → 하나 더 · 그 되돌리기
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(500)
    tt = page.evaluate("document.getElementById('toast').textContent")
    check('이미 있는 영상은 넣지 않고(v4.12.1) 알림에 그 자리 · 가서 보기 · 그래도 넣기', page.evaluate("Object.keys(S.items).length") == 3 and tt.startswith('이미 ') and '에 있어요' in tt and page.evaluate("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent)") == ['가서 보기', '그래도 넣기'], tt)
    page.click('#toast .tact:has-text("그래도 넣기")'); page.wait_for_timeout(300)
    check('그래도 넣기 → 같은 영상이 하나 더', page.evaluate("Object.keys(S.items).length") == 4)
    page.click('#toast .tact:has-text("되돌리기")'); page.wait_for_timeout(300)
    check('그 알림의 되돌리기 → 하나 더 넣은 것만 빠짐', page.evaluate("Object.keys(S.items).length") == 3)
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
    # v4.12: 붙여넣기는 편집 칸(글을 치는 곳 — .wbw-ed 안의 contenteditable)에서 — 전에는 껍데기 .wbw-ed에 보내 판으로 갔는데 같은 영상이라 건너뛰어 통과했던 것
    page.evaluate("""() => { const ed = [...document.querySelectorAll('#st-inner .wbw.k-text .wbw-ed *')].find(e => e.isContentEditable); ed.focus(); const dt = new DataTransfer(); dt.setData('text/plain', 'https://youtu.be/dQw4w9WgXcQ'); ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""")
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
