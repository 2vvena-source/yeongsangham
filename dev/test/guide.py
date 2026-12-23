import os, sys
os.environ.pop("NODE_OPTIONS", None)
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import launch, URL, paste as _paste, install_routes, _serve
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'vbox', 'shots')
with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); ctx = b.new_context(viewport={'width':1200,'height':900}, device_scale_factor=1.2); ctx.grant_permissions(['clipboard-read','clipboard-write']); install_routes(ctx)
    page = ctx.new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL); page.wait_for_timeout(800)
    page.click('#gear'); page.wait_for_timeout(250); page.click("body > .menu button:has-text('안내 —')"); page.wait_for_timeout(400); page.screenshot(path=SHOTS+'/v11_guide.png', full_page=False)
    page.click('[data-code]'); page.wait_for_timeout(400); page.screenshot(path=SHOTS+'/v11_code.png')
    print('selected', page.evaluate("(() => { const t = document.querySelector('.vb-code textarea'); return t.selectionEnd - t.selectionStart; })()"), 'len', page.evaluate("YTL.BOOKMARKLET.length"))
    page.click('.vb-code [data-copy]'); page.wait_for_timeout(300)
    print('status', page.evaluate("document.querySelector('.vb-code-s').textContent"))
    print('errors', errs)
    b.close()
