# 실제 뷰어: 꾸러미(썸네일) → 자산 창고로 옮겨지나 · 읽기만 되는 사람(view-only)
COMMAND, SHELL_DIR, RUNTIME_DIR, WORK_DIR = "/usr/local/bin/frame-emulator", "/opt/frame-emulator/sets/0eb5acb992ac4ef6209604d0fd4c0472b2e10021f9a45357020dff1cb1e30592/shell", "/opt/frame-emulator/sets/0eb5acb992ac4ef6209604d0fd4c0472b2e10021f9a45357020dff1cb1e30592/runtime", "/opt/frame-emulator/run"
SOURCE = "/home/claude/vbox/app"
import json, os, subprocess, sys, re, tempfile
from playwright.sync_api import sync_playwright, TimeoutError as WaitTimeout
os.environ.setdefault("NO_PROXY", "127.0.0.1,localhost"); os.environ.pop("NODE_OPTIONS", None)
bare = lambda t: re.sub(r"\?[^\s:)]*", "", t)
out = tempfile.mkdtemp(prefix="look-", dir=WORK_DIR)
viewer = sys.argv[1] if len(sys.argv) > 1 else 'owner'
payload = open('/home/claude/vbox/test/payload.txt').read()
serve = subprocess.Popen([COMMAND, "serve", SOURCE, "--shell-dir", SHELL_DIR, "--runtime-dir", RUNTIME_DIR, "--caps", "db,user,assets,downloads", "--viewer", viewer], stdout=subprocess.PIPE, text=True)
art_of = lambda page, ready: next((f for f in page.frames if f.url.startswith(ready["contentOrigin"] + "/_f/")), None)
def ready_wait(page):
    try: page.wait_for_function("() => (window.__frameEmulator?.diag()?.marks ?? []).some(m => m.ev === 'ready')", timeout=15000)
    except WaitTimeout: print('no ready mark')
    page.wait_for_timeout(1500)
try:
    ready = json.loads(serve.stdout.readline())
    with sync_playwright() as pw:
        browser = pw.chromium.connect_over_cdp(ready["cdp"]); ctx = browser.contexts[0]
        page = ctx.new_page(); errs = []
        page.on("console", lambda m: errs.append(m.type + ': ' + bare(m.text)[:240]) if m.type == 'error' and 'Content-Security-Policy directive' not in m.text and 'fonts.frame' not in (m.location.get('url') or '') else None)
        page.on("pageerror", lambda e: errs.append('uncaught: ' + bare(str(e))[:300]))
        page.goto(ready["shellUrl"]); ready_wait(page); art = art_of(page, ready)
        art.wait_for_function("() => Store.synced || Store.status === 'local' || Store.status === 'slow'", timeout=14000); page.wait_for_timeout(500)
        print('viewer', viewer, '| status', art.evaluate("Store.status"), 'canWrite', art.evaluate("Store.canWrite"), 'pages', art.evaluate("Object.keys(S.pages).length"))
        art.evaluate("""(t) => { const dt = new DataTransfer(); dt.setData('text/plain', t); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""", payload)
        page.wait_for_timeout(2500)
        print('box thumbs', art.evaluate("Object.values(S.box).map(b => b.thumb && b.thumb.k)"), 'status', art.evaluate("Store.status"), 'pending', art.evaluate("Object.keys(Store.pending).length"))
        art.locator('#boxbtn').click(); page.wait_for_timeout(900)
        print('img srcs', art.evaluate("[...document.querySelectorAll('.vbx-r img')].map(i => i.getAttribute('src').slice(0, 30) + ' ' + (i.naturalWidth > 0 ? 'loaded' : 'broken'))"))
        page.screenshot(path=out + '/emu3.png')
        print('errors:', '\n'.join(errs) if errs else 'none'); print('shots', out)
finally:
    serve.terminate(); serve.wait(timeout=10)
