# 영상함 그림 도구(dev/fig) — v6.0.3 보고 그림: 타임라인 카드로 판에 왔을 때 구역 띠(고치기 전 · 고친 뒤)
# 쓰는 법(cd dev/fig):
#   1) 고치기 전 코드로(git stash) python3 rep603.py cap before   2) 지금 코드로 python3 rep603.py cap after
#   3) python3 rep603.py compose → /tmp/vbox-fig/out/v6.0.3 그림 1 - 판으로 올 때 구역 띠.png
import os, sys, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright

OUT = '/tmp/vbox-fig/out'; TMP = '/tmp/vbox-fig'
THUMBS = [('ecoAAAAAAA1', 'rain'), ('ecoBBBBBBB2', 'jazz')]
SEED = r"""() => { const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone();
  const v = (vid, t, x, c) => ({ kind: 'video', zone: Z.id, x, y: 40, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: '채널', dur: '19:14', memo: '', createdAt: c });
  tx(null, put => {
    put('pages', P.id, Object.assign({}, P, { name: '시리즈 보는거' }));
    put('tabs', T.id, Object.assign({}, T, { name: '기본' }));
    put('zones', Z.id, Object.assign({}, Z, { name: '기본' }));
    put('tabs', 'tT2', { name: '22', page: P.id, order: (T.order || 0) + 1 });
    put('zones', 'zZ2', { name: '기본', tab: 'tT2', order: 1 });
    put('items', 'a1', v('ecoAAAAAAA1', '시리즈 1화', 24, Date.now() - 60000));
    put('items', 'a2', v('ecoBBBBBBB2', '생태 박물관 견학 영상', 344, Date.now() - 30000));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
HIDE = "#toast,.toast{display:none!important}"
STYLE = "([id, c]) => { let s = document.getElementById(id); if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); } s.textContent = c; }"

def cap(pw, tag):
    b, ctx, page, errs, srv = launch(pw, width=1100, height=900, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s)
    W(SEED); page.wait_for_timeout(900)
    W(STYLE, ['mk-hide', HIDE])
    W("Box.open(false)"); page.wait_for_timeout(300)
    W("(() => { UI.view0 = 'stream'; saveUI(); Canvas.setView('stream'); })()"); page.wait_for_timeout(500)   # 작가 함과 같게(이어보기 · 전체 전 보기도 이어보기)
    W("Timeline.open(true)"); page.wait_for_timeout(1000)
    page.click('.tl-days .vb-card[data-card="a2"] .vb-cbody'); page.wait_for_timeout(1200)
    page.mouse.move(1090, 890); page.wait_for_timeout(200)
    W("Canvas.select(null)"); page.wait_for_timeout(300)
    ver = W("document.body.textContent.match(/v6\\.0\\.\\d/) ? document.body.textContent.match(/v6\\.0\\.\\d/)[0] : ''")
    band = R(f'#st-inner .secband[data-sec="{W("Canvas.curZone().id")}"]')
    sec = W("(() => { const b = document.querySelector('#st-inner .wbw[data-wb=\"a2\"]').closest('.vb-tsec'); const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()")
    a2 = R('#st-inner .wbw[data-wb="a2"]')
    x0, y0 = band['x'], sec['y'] - 2
    clip = {'x': x0, 'y': y0, 'width': a2['x'] + a2['w'] + 56 - x0, 'height': band['y'] + 404 - y0}
    path = f'{TMP}/rep603-{tag}.png'
    shot(page, path, clip)
    meta = {'w': clip['width'], 'h': clip['height'], 'bandBottom': band['y'] + band['h'] - y0, 'vidBottom': a2['y'] + a2['h'] - y0, 'vidRight': a2['x'] + a2['w'] - x0, 'ver': ver, 'bandH': band['h']}
    json.dump(meta, open(f'{TMP}/rep603-{tag}.json', 'w')); print(tag, meta, 'errs', errs[:3])
    b.close(); srv.shutdown(); srv.server_close()

def compose(pw):
    b, ctx, page, errs, srv = launch(pw, width=900, height=1000, scale=2)
    page.goto(URL); page.wait_for_timeout(1500)
    W = page.evaluate; R = lambda s: rect(page, s)
    k = 0.8
    mb, ma = json.load(open(f'{TMP}/rep603-before.json')), json.load(open(f'{TMP}/rep603-after.json'))
    d64 = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
    html = f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:var(--bg,#F6F4EF);padding:14px 16px 16px;width:{round(mb['w'] * k) + 32 + 250}px;font-family:var(--font-gm)">
      <div style="font:700 13.5px/1.3 var(--font-gm);color:#6E6A62;margin:0 0 6px">고치기 전({mb['ver'] or 'v6.0.2'})</div>
      <img id="mk-b" src="{d64(f'{TMP}/rep603-before.png')}" style="display:block;width:{round(mb['w'] * k)}px;border:1px solid #DDD8CE;border-radius:8px">
      <div style="font:700 13.5px/1.3 var(--font-gm);color:#6E6A62;margin:14px 0 6px">고친 뒤({ma['ver'] or 'v6.0.3'})</div>
      <img id="mk-a" src="{d64(f'{TMP}/rep603-after.png')}" style="display:block;width:{round(ma['w'] * k)}px;border:1px solid #DDD8CE;border-radius:8px">
    </div>"""
    W("(h) => document.body.insertAdjacentHTML('beforeend', h)", html); page.wait_for_timeout(600)
    ib, ia, cp = R('#mk-b'), R('#mk-a'), R('#mk-comp')
    lx = ib['x'] + ib['w'] + 22
    legend = {'x': lx, 'y': ib['y'] + 4, 'w': cp['x'] + cp['w'] - lx - 14, 'head': '타임라인 카드를 눌러 판으로 올 때',
              'rows': [(1, '고치기 전 — 구역 띠가 가장 작은 높이에서 끊겨, 아래 탭 머리가 영상의 아래쪽을 덮었어요'),
                       (2, '고친 뒤 — 띠가 영상 아래 끝까지 늘어나고, 아래 탭은 그 밑에서 시작해요'),
                       ('', '<span class="s">그룹 상자 안쪽이 작아지던 것도 같은 까닭이라 함께 고쳤어요. 자료는 그대로예요.</span>')]}
    nums = [(1, ib['x'] + (mb['vidRight'] + 26) * k, ib['y'] + mb['bandBottom'] * k + 10), (2, ia['x'] + (ma['vidRight'] + 26) * k, ia['y'] + ma['bandBottom'] * k - 14)]
    anno(page, nums, legend); page.wait_for_timeout(300)
    leg = R('.fx-leg')
    clip = {'x': 0, 'y': 0, 'width': cp['w'], 'height': max(cp['h'], leg['y'] + leg['h'] + 16)}
    shot(page, f'{OUT}/v6.0.3 그림 1 - 판으로 올 때 구역 띠.png', clip); print('compose', clip, 'errs', errs[:3])
    b.close(); srv.shutdown(); srv.server_close()

os.makedirs(OUT, exist_ok=True)
with sync_playwright() as pw:
    if sys.argv[1] == 'cap': cap(pw, sys.argv[2])
    else: compose(pw)
