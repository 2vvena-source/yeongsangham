# 실제 뷰어(에뮬레이터)에서: 저장소(db) 흉내와 함께 — 붙여넣기 → 상자 → 끌어 놓기 → 새로고침 뒤 남아 있나
COMMAND, SHELL_DIR, RUNTIME_DIR, WORK_DIR = "/usr/local/bin/frame-emulator", "/opt/frame-emulator/sets/0eb5acb992ac4ef6209604d0fd4c0472b2e10021f9a45357020dff1cb1e30592/shell", "/opt/frame-emulator/sets/0eb5acb992ac4ef6209604d0fd4c0472b2e10021f9a45357020dff1cb1e30592/runtime", "/opt/frame-emulator/run"
SOURCE = "/home/claude/vbox/app"
import json, os, subprocess, sys, re, tempfile
from playwright.sync_api import sync_playwright, TimeoutError as WaitTimeout
os.environ.setdefault("NO_PROXY", "127.0.0.1,localhost"); os.environ.pop("NODE_OPTIONS", None)
bare = lambda t: re.sub(r"\?[^\s:)]*", "", t)
out = tempfile.mkdtemp(prefix="look-", dir=WORK_DIR)
viewer = sys.argv[1] if len(sys.argv) > 1 else 'owner'
serve = subprocess.Popen([COMMAND, "serve", SOURCE, "--shell-dir", SHELL_DIR, "--runtime-dir", RUNTIME_DIR, "--caps", "db,user,assets,downloads", "--viewer", viewer], stdout=subprocess.PIPE, text=True)
def art_of(page, ready):
    return next((f for f in page.frames if f.url.startswith(ready["contentOrigin"] + "/_f/")), None)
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
        page.goto(ready["shellUrl"]); ready_wait(page)
        art = art_of(page, ready)
        print('status', art.evaluate("Store.status"), 'mode', art.evaluate("Store.mode"), 'uid', art.evaluate("Store.uid"), 'owner', art.evaluate("Store.isOwner"), 'canWrite', art.evaluate("Store.canWrite"))
        art.wait_for_function("() => Store.synced || Store.status === 'local'", timeout=12000)
        page.wait_for_timeout(600)
        print('synced', art.evaluate("Store.synced"), 'status', art.evaluate("Store.status"), 'pages', art.evaluate("Object.keys(S.pages).length"))
        art.evaluate("""() => { const dt = new DataTransfer(); dt.setData('text/plain', 'https://youtu.be/dQw4w9WgXcQ https://www.youtube.com/watch?v=kJQP7kiw5Fk'); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""")
        page.wait_for_timeout(800)
        print('box', art.evaluate("Object.keys(S.box).length"), 'pending', art.evaluate("Object.keys(Store.pending).length"))
        art.locator('#boxbtn').click(); page.wait_for_timeout(700)
        art.locator('#vbx [data-all]').click(); page.wait_for_timeout(1200)
        print('items', art.evaluate("Object.keys(S.items).length"), 'box', art.evaluate("Object.keys(S.box).length"), 'pending', art.evaluate("Object.keys(Store.pending).length"))
        page.screenshot(path=out + '/emu1.png')
        # 썸네일을 누르면 새 탭(앵커)
        n0 = len(ctx.pages)
        try: art.locator('#st-inner .wbw .vb-th').first.click(timeout=3000); page.wait_for_timeout(1000)
        except Exception as e: print('thumb click err', type(e).__name__)
        print('new pages after thumb click', len(ctx.pages) - n0)
        # 새로고침 → 저장소에서 다시
        page.reload(); ready_wait(page); art = art_of(page, ready)
        art.wait_for_function("() => Store.synced || Store.status === 'local'", timeout=12000); page.wait_for_timeout(800)
        print('after reload: status', art.evaluate("Store.status"), 'items', art.evaluate("Object.keys(S.items).length"), 'box', art.evaluate("Object.keys(S.box).length"))
        page.screenshot(path=out + '/emu2.png')
        print('errors:', '\n'.join(errs) if errs else 'none')
        print('shots', out)
finally:
    serve.terminate(); serve.wait(timeout=10)
