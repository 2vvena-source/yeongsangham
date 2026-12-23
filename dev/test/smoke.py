import os, sys, json
os.environ.pop("NODE_OPTIONS", None)
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import launch, URL, paste as _paste, paste_box, install_routes, _serve
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'vbox', 'shots')
def paste(page, text):
    page.evaluate("""(t) => { const dt = new DataTransfer(); dt.setData('text/plain', t); const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); document.body.dispatchEvent(ev); }""", text)
with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw)
    page.goto(URL); page.wait_for_timeout(1200)
    print('pages', page.evaluate("Object.keys(S.pages).length"), 'zones', page.evaluate("Object.keys(S.zones).length"))
    page.screenshot(path=SHOTS+'/v1_a.png')
    # 붙여넣기 → 상자(v2.3부터 문서 붙여넣기는 캔버스 — 상자 길은 상자 칸에)
    page.evaluate("Box.build()"); paste_box(page, 'https://youtu.be/dQw4w9WgXcQ 그리고 https://www.youtube.com/watch?v=kJQP7kiw5Fk&t=30s https://www.youtube.com/shorts/aBcDeFgHiJk')
    page.wait_for_timeout(500)
    print('box rows', page.evaluate("Object.keys(S.box).length"), 'badge', page.evaluate("document.getElementById('boxn').textContent"))
    page.click('#boxbtn'); page.wait_for_timeout(600)
    page.screenshot(path=SHOTS+'/v1_b.png')
    # 줄을 끌어 구역에 놓기
    row = page.locator('.vbx-r').first; rb = row.bounding_box(); band = page.locator('#st-inner .secband').first; bb = band.bounding_box()
    page.mouse.move(rb['x']+40, rb['y']+30); page.mouse.down(); page.mouse.move(rb['x']+20, rb['y']+40, steps=4); page.mouse.move(bb['x']+320, bb['y']+120, steps=12); page.wait_for_timeout(100); page.mouse.up(); page.wait_for_timeout(500)
    print('items', page.evaluate("Object.values(S.items).map(i => [i.kind, i.x, i.y, i.zone.slice(0,3)])"), 'box', page.evaluate("Object.keys(S.box).length"))
    # 전부 여기에
    page.click('#vbx [data-all]'); page.wait_for_timeout(500)
    print('items after all', page.evaluate("Object.values(S.items).map(i => [i.x, i.y])"))
    # 위젯 끌기
    w = page.locator('#st-inner .wbw').first; hb = w.locator('.wbw-h').bounding_box()
    page.mouse.move(hb['x']+100, hb['y']+12); page.mouse.down(); page.mouse.move(hb['x']+140, hb['y']+40, steps=3); page.mouse.move(hb['x']+300, hb['y']+200, steps=10); page.mouse.up(); page.wait_for_timeout(400)
    print('after drag', page.evaluate("Object.values(S.items).map(i => [i.x, i.y, i.z])"))
    # 크기
    rz = w.locator('.wbw-rz').bounding_box(); page.mouse.move(rz['x']+9, rz['y']+9); page.mouse.down(); page.mouse.move(rz['x']+60, rz['y']+60, steps=6); page.mouse.up(); page.wait_for_timeout(300)
    print('size', page.evaluate("Object.values(S.items).map(i => [i.w, i.h])"))
    # 메모
    memo = w.locator('.vb-memo'); memo.click(); page.keyboard.type('1.5배속으로'); page.wait_for_timeout(900); page.keyboard.press('Escape')
    print('memo', page.evaluate("Object.values(S.items).map(i => i.memo)"))
    # 글 위젯
    page.click('#wbadd'); page.wait_for_timeout(300); page.click('.menu button:has-text("글 위젯")'); page.wait_for_timeout(300); page.keyboard.type('이번 주 볼 순서'); page.wait_for_timeout(900); page.keyboard.press('Escape')
    print('text', page.evaluate("Object.values(S.items).filter(i=>i.kind==='text').map(i => i.body)"))
    # 레이어 창
    page.click('#layersbtn'); page.wait_for_timeout(500)
    print('layer rows', page.locator('#wbl .wbl-r').count())
    page.screenshot(path=SHOTS+'/v1_c.png')
    # X → 숨김, 레이어 눈 → 켜기
    page.locator('#st-inner .wbw .wbw-x').first.click(); page.wait_for_timeout(400)
    print('hidden', page.evaluate("Object.values(S.items).filter(i=>i.hidden).length"), 'visible widgets', page.locator('#st-inner .wbw').count())
    page.locator('#wbl .wbl-r.off .ey').first.click(); page.wait_for_timeout(400)
    print('hidden after eye', page.evaluate("Object.values(S.items).filter(i=>i.hidden).length"))
    # 휴지통 + 되돌리기
    n0 = page.evaluate("Object.keys(S.items).length")
    page.locator('#wbl .wbl-r').first.hover(); page.locator('#wbl .wbl-r .tr').first.click(force=True); page.wait_for_timeout(300)
    print('after trash', page.evaluate("Object.keys(S.items).length"), '/', n0)
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    print('after undo', page.evaluate("Object.keys(S.items).length"))
    # 새로 열어도 남아 있나
    page.reload(); page.wait_for_timeout(1000)
    print('reload items', page.evaluate("Object.keys(S.items).length"), 'box', page.evaluate("Object.keys(S.box).length"))
    page.screenshot(path=SHOTS+'/v1_d.png')
    # 안내
    page.click('#gear'); page.wait_for_timeout(250); page.click("body > .menu button:has-text('안내 —')"); page.wait_for_timeout(400); page.screenshot(path=SHOTS+'/v1_e.png')
    print('bm len', page.evaluate("YTL.BOOKMARKLET.length"))
    print('\n'.join(errs) if errs else 'no console errors')
    b.close()
