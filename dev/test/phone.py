import os, sys
os.environ.pop("NODE_OPTIONS", None)
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import launch, URL, paste as _paste, install_routes, _serve
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'vbox', 'shots')
payload = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'payload.txt'), encoding='utf-8').read()
with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    # 1) 꾸러미 붙여넣기(PC 너비)
    ctx = b.new_context(viewport={'width':1456,'height':900}, device_scale_factor=1.2); install_routes(ctx); page = ctx.new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL); page.wait_for_timeout(900)
    page.evaluate("""(t) => { Box.build(); const dt = new DataTransfer(); dt.setData('text/plain', t); document.querySelector('#vbx textarea').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""", payload)
    page.wait_for_timeout(500); page.click('#boxbtn'); page.wait_for_timeout(500)
    print('box', page.evaluate("Object.values(S.box).map(b => [b.title, !!b.thumb, b.dur])"))
    page.click('#vbx [data-all]'); page.wait_for_timeout(600)
    # 같은 영상 링크만 다시 붙여넣기 → 새로 담지 않음
    page.evaluate("""() => { const dt = new DataTransfer(); dt.setData('text/plain', 'https://youtu.be/dQw4w9WgXcQ'); document.querySelector('#vbx textarea').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""")
    page.wait_for_timeout(400); print('dup → box', page.evaluate("Object.keys(S.box).length"), 'items', page.evaluate("Object.keys(S.items).length"))
    page.click('#layersbtn'); page.wait_for_timeout(500)
    page.screenshot(path=SHOTS+'/v1_f.png')
    ctx.close()
    # 2) 폰 너비
    ctx = b.new_context(viewport={'width':390,'height':780}, device_scale_factor=2, is_mobile=True, has_touch=True); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('phone: ' + str(e)))
    page.goto(URL); page.wait_for_timeout(900); page.screenshot(path=SHOTS+'/v1_p1.png')
    print('phone: box auto-open', page.evaluate("UI.box"), page.evaluate("document.getElementById('cstage').classList.contains('vbx-on')"))
    # 메모에 모아 둔 글을 한 번에 붙여넣기(폰)
    page.evaluate("""() => { const ta = document.querySelector('#vbx textarea'); const dt = new DataTransfer(); dt.setData('text/plain', '3막 구조를 1시간에\\nhttps://youtu.be/kJQP7kiw5Fk?si=x\\n\\n[나] [오후 3:12] https://youtu.be/aaaaaaaaaaa 리액트 입문\\nhttps://www.youtube.com/watch?v=dQw4w9WgXcQ'); ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""")
    page.wait_for_timeout(500)
    print('phone: box rows', page.evaluate("Object.values(S.box).map(b => [b.vid, b.title, !!b.tguess])"))
    page.screenshot(path=SHOTS+'/v1_p2.png')
    page.click('#tocbtn'); page.wait_for_timeout(400); page.screenshot(path=SHOTS+'/v1_p3.png')
    print('errors', errs)
    b.close()
