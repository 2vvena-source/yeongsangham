import sys, os
H = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(H, 'thumbs.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])
SEED = open(os.path.join(H, 'seed.js'), encoding='utf-8').read()
with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': 1456, 'height': 900}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page(); W = page.evaluate
    page.goto(URL); page.wait_for_timeout(1800); W("App.setSpace('scrap')"); page.wait_for_timeout(900); z = W("Canvas.curZone().id"); W(SEED)
    def clip(s, n): r = W("(s) => { const r = document.querySelector('.dx-pg.' + s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }", s); page.screenshot(path=f'{OUT}/t-{n}.png', clip={'x': r[0] + 1, 'y': r[1] + 1, 'width': r[2] - 2, 'height': r[3] - 2})
    for t, vs in (('idea', [('plan', 'l', 'plan-idea'), ('list', 'l', 'list-idea')]), ('quest', [('list', 'l', 'list-quest'), ('list', 'r', 'quest-r'), ('plan', 'l', 'plan-quest')])):
        w = W("([z, t]) => window.mk(z, t)", [z, t]); page.wait_for_timeout(400)
        for v, s, n in vs:
            W("([w, v]) => { Book.open(w, { view: v }); }", [w, v]); page.wait_for_timeout(700)
            if t == 'quest' and W("Book.view.body.ents.length") == 0: page.click('.bk-fillsmp'); page.wait_for_timeout(500); W("v => document.querySelector(`.dx-tabs [data-vw=\"${v}\"]`).click()", v); page.wait_for_timeout(300)
            W("document.activeElement.blur(); document.querySelector('#toast').style.display = 'none'"); page.mouse.move(4, 4); page.wait_for_timeout(200); clip(s, n); W("Book.close()"); page.wait_for_timeout(200)
    b.close()
