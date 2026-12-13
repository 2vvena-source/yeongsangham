# 영상함 그림 도구(dev/fig) — v6.4.1 보고 그림 둘: 보드 구역 켜기 움직임(끈 띠 → 켜는 중 → 다 켬) · 미리보기 칸의 보드 그림
# 쓰는 법(cd dev/fig): python3 rep641.py cap → python3 rep641.py compose → /tmp/vbox-fig/out/v6.4.1 그림 1~2 - ….png
#   켜는 중 그림은 움직임을 그 자리에서 멈춰 찍음(document.getAnimations — 0.12초 자리 · 움직임 끝 정리 타이머는 찍는 동안만 늦춤)
import os, sys, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright

OUT = '/tmp/vbox-fig/out'; TMP = '/tmp/vbox-fig'
THUMBS = [('craftAAAAA1', 'craft'), ('rofanCCCCC3', 'rofan'), ('jazzBBBBBB2', 'jazz'), ('hookFFFFFF6', 'hook'), ('rainEEEEEE5', 'rain')]
SEED = r"""() => { const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), now = Date.now();
  const v = (id, vid, z, t, x, y, ex) => Object.assign({ kind: 'video', zone: z, x, y, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: '채널', dur: '12:30', memo: '', createdAt: now }, ex || {});
  tx(null, put => {
    put('pages', P.id, Object.assign({}, P, { name: '지금 볼 것' })); put('tabs', T.id, Object.assign({}, T, { name: '작법' }));
    put('zones', Z.id, Object.assign({}, Z, { name: '구조 공부', order: 1 }));
    put('items', 'v1', v('v1', 'craftAAAAA1', Z.id, '3막 구조를 1시간에', 24, 40)); put('items', 'v2', v('v2', 'rofanCCCCC3', Z.id, '로판 첫 화 분석', 344, 40)); put('items', 'v3', v('v3', 'jazzBBBBBB2', Z.id, '비 오는 날 재즈', 664, 40));
    put('groups', 'g1', { zone: Z.id, x: 24, y: 340, w: 640, h: 330, z: 3, name: '남주 쪽', hue: 'n-pink', createdAt: now });
    put('items', 'k1', v('k1', 'hookFFFFFF6', Z.id, '첫 문장 후킹 연습', 16, 16, { group: 'g1' })); put('items', 'k2', v('k2', 'rainEEEEEE5', Z.id, '빗소리 1시간', 332, 16, { group: 'g1' }));
    put('zones', 'Z2', { tab: T.id, name: '분위기', order: 2 });
    put('items', 'w1', v('w1', 'rainEEEEEE5', 'Z2', '새벽 카페 소리', 24, 40)); put('items', 'w2', v('w2', 'jazzBBBBBB2', 'Z2', '비 오는 날 피아노', 344, 40));
    put('tabs', 'T2', { page: P.id, name: '참고 영상', order: 99999 }); put('zones', 'Z3', { tab: 'T2', name: '기본', order: 1 });
    put('items', 'x1', v('x1', 'rofanCCCCC3', 'Z3', '회귀 여주 독백', 24, 40)); put('items', 'x2', v('x2', 'craftAAAAA1', 'Z3', '장면 전환 연습', 344, 40)); put('items', 'x3', v('x3', 'hookFFFFFF6', 'Z3', '고백 장면', 24, 340));
  }, { quiet: true, raw: true });
  UI.pv = true; saveUI(); Undo.stack.length = 0; App.render(); return Z.id; }"""
HIDE = "#toast,.toast{display:none!important}"
STYLE = "([id, c]) => { let s = document.getElementById(id); if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); } s.textContent = c; }"
d64 = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()

def cap(pw):
    b, ctx, page, errs, srv = launch(pw, width=1280, height=1800, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s); M = {}
    W("Box.open(false)"); Z = W(SEED); page.wait_for_timeout(900)
    W("Canvas.setView('stream')"); page.wait_for_timeout(800)
    page.click('#formbtn'); page.wait_for_timeout(1300)
    W(STYLE, ['mk-hide', HIDE]); W("App.render(); Canvas.select(null)"); page.mouse.move(1270, 1790); page.wait_for_timeout(600)
    band = lambda zid: f'#st-inner .secband[data-sec="{zid}"]'
    rel = lambda r, c: {'x': r['x'] - c['x'], 'y': r['y'] - c['y'], 'w': r['w'], 'h': r['h']}

    # 그림 2 — 미리보기 칸의 보드 그림(칸 + 판 왼쪽)
    pv = R('.wbpv'); cv = R('#st-canvas'); b1 = R(band(Z)); b2 = R(band('Z2'))
    ad = R('.wbpv .add'); c0 = {'x': pv['x'] - 2, 'y': pv['y'] - 2, 'width': pv['w'] + 4, 'height': ad['y'] + ad['h'] + 14 - (pv['y'] - 2)}
    shot(page, f'{TMP}/rep641-pv.png', c0)
    c1 = {'x': b1['x'] - 6, 'y': b1['y'] - 6, 'width': b1['w'] + 12, 'height': b2['y'] + b2['h'] + 6 - (b1['y'] - 6)}
    shot(page, f'{TMP}/rep641-board.png', c1)
    M['board'] = {'w': c1['width'], 'h': c1['height']}
    M['pv'] = {'w': c0['width'], 'h': c0['height'], 't1': rel(R('.wbpv [data-pt]:nth-of-type(1) .pv'), c0), 't2': rel(R('.wbpv [data-pt]:nth-of-type(2) .pv'), c0),
               'g': rel(R(f'#st-inner .wbgrid > [data-bc="g1"]'), c0), 'grp': W("(() => { const s = document.querySelector('.wbpv [data-pt] svg rect.w.bg'); const r = s.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()"),
               'zb': W("(() => { const s = document.querySelector('.wbpv [data-pt] svg line.zb'); const r = s.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()")}
    M['pv']['grp'] = rel(M['pv']['grp'], c0); M['pv']['zb'] = rel(M['pv']['zb'], c0)

    # 그림 1 — 구역 끄기 → 켜는 중 → 다 켬(같은 자리로 자름)
    W("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(300)
    full = R(band(Z)); top = full['y'] - 8; cw = 520; x0 = full['x'] - 10
    clip = lambda h: {'x': x0, 'y': top, 'width': cw, 'height': h}
    H = 600
    shot(page, f'{TMP}/rep641-on.png', clip(H))
    W(f"Canvas.toggleZone('{Z}'); 0"); page.wait_for_timeout(1000)
    shot(page, f'{TMP}/rep641-off.png', clip(H))
    eye = R(band(Z) + ' .lab .zey')
    M['an'] = {'w': cw, 'h': H, 'eye': rel(eye, {'x': x0, 'y': top}), 'full': full['h']}
    W("window.__st = window.setTimeout; window.setTimeout = (fn, ms, ...a) => window.__st(fn, ms >= 300 && ms <= 400 ? 600000 : ms, ...a); 0")
    W(f"Canvas.toggleZone('{Z}'); 0")
    W("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))))")
    M['an']['paused'] = W("(() => { const as = document.getAnimations(); as.forEach(a => { a.pause(); a.currentTime = 120; }); return as.length; })()")
    page.wait_for_timeout(200)
    M['an']['midh'] = W(f"document.querySelector('{band(Z)}').getBoundingClientRect().height")
    shot(page, f'{TMP}/rep641-mid.png', clip(H))
    W(f"(() => {{ window.setTimeout = window.__st; document.getAnimations().forEach(a => a.finish()); const b = document.querySelector('{band(Z)}'); b.classList.remove('wbz-anim', 'wbz-opening'); Canvas.fitBand(b); }})()")
    page.wait_for_timeout(500)
    M['an']['endh'] = W(f"document.querySelector('{band(Z)}').getBoundingClientRect().height")
    M['ver'] = W("document.getElementById('ver').textContent")
    json.dump(M, open(f'{TMP}/rep641.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['ver'], M['an'], 'errs', errs[:3]); b.close(); srv.shutdown(); srv.server_close()

def page_for(pw, w=900, h=1300):
    b, ctx, page, errs, srv = launch(pw, width=w, height=h, scale=2)
    page.goto(URL); page.wait_for_timeout(1500)
    page.evaluate(STYLE, ['mk-hide', HIDE + "#app,.app{visibility:hidden}"])
    return b, page, errs, srv

def put(page, html):
    page.evaluate("(h) => { document.querySelectorAll('#mk-comp, .fx-n, .fx-leg, .fx-ring').forEach(e => e.remove()); document.body.insertAdjacentHTML('beforeend', h); }", html); page.wait_for_timeout(500)

CAPCSS = "font:700 13.5px/1.3 var(--font-gm);color:#6E6A62"
def finish(page, name):
    leg = rect(page, '.fx-leg')
    if leg: page.evaluate("(h) => { document.getElementById('mk-comp').style.minHeight = h + 'px'; }", leg['y'] + leg['h'] + 18); page.wait_for_timeout(150)
    cp = rect(page, '#mk-comp')
    shot(page, f'{OUT}/{name}', {'x': 0, 'y': 0, 'width': cp['w'], 'height': cp['h']}); print(name, round(cp['w']), round(cp['h']))

def compose(pw):
    M = json.load(open(f'{TMP}/rep641.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)
    os.makedirs(OUT, exist_ok=True)
    P = 18; L = 22; GAP = 22

    # 그림 1 — 구역 켜기 움직임(세 칸)
    m = M['an']; k = min(0.6, (800 - (P + L) - 2 * GAP - (P + 6)) / (3 * m['w'])); WI = round(m['w'] * k)
    cell = lambda cap, src, i: f"<div><div style=\"{CAPCSS};margin:0 0 6px\">{cap}</div><img id=\"mk-{i}\" src=\"{d64(src)}\" style=\"display:block;width:{WI}px;border:1px solid #DDD8CE;border-radius:8px\"></div>"
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 6}px {P}px {P + L}px;width:{P + L + 3 * WI + 2 * GAP + P + 6}px;box-sizing:border-box;display:flex;gap:{GAP}px;align-items:flex-start">
      {cell('① 끈 구역 — 이름표만', f'{TMP}/rep641-off.png', 'a')}{cell('② 눈을 누르면 — 늘어나는 중', f'{TMP}/rep641-mid.png', 'b')}{cell('③ 다 켬', f'{TMP}/rep641-on.png', 'c')}</div>""")
    A, Bm, C = R('#mk-a'), R('#mk-b'), R('#mk-c')
    e = m['eye']
    nums = [(1, A['x'] + 1 + (e['x'] + e['w']) * k + 16, A['y'] + 1 + (e['y'] + e['h'] / 2) * k),
            (2, Bm['x'] + Bm['w'] - 14, Bm['y'] + 1 + min(m['midh'], m['h'] - 30) * k - 6),
            (3, C['x'] + 1 + (e['x'] + e['w']) * k + 16, C['y'] + 1 + (e['y'] + e['h'] / 2) * k)]
    legend = {'x': P + L, 'y': max(A['y'] + A['h'], Bm['y'] + Bm['h'], C['y'] + C['h']) + 14, 'w': 3 * WI + 2 * GAP, 'head': '보드 구역 끄기 · 켜기 — 이어보기에서 구역 이름표 끝의 눈',
              'rows': [(1, '<b>끈 구역</b> — 이름표 한 줄로 접혀요(감은 눈). 끌 때는 카드가 옅어지며 띠가 줄어들어요'),
                       (2, '<b>켜는 중</b> — 접힌 띠에서 늘어나며 카드가 나타나요(0.3초). 전에는 보드에서만 확 펴졌어요'),
                       (3, '<b>다 켬</b> — 늘어난 그 높이 그대로 멈춰요(끝에서 튀지 않음)'),
                       ('', '<span class="s">작업대와 같은 움직임이에요. 레이어 창의 구역 눈으로 켜고 꺼도 같아요.</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v6.4.1 그림 1 - 보드 구역 켜기 움직임.png')

    # 그림 2 — 미리보기 칸의 보드 그림
    m = M['pv']; mb = M['board']; k = 2.0; WI = round(m['w'] * k); GAP2 = 56
    k2 = (800 - (P + L) - WI - GAP2 - (P + 6)) / mb['w']; WB = round(mb['w'] * k2)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 6}px {P}px {P + L}px;width:{P + L + WI + GAP2 + WB + P + 6}px;box-sizing:border-box;display:flex;gap:{GAP2}px;align-items:flex-start">
      <div><div style="{CAPCSS};margin:0 0 6px">미리보기 칸(크게)</div><img id="mk-i" src="{d64(f'{TMP}/rep641-pv.png')}" style="display:block;width:{WI}px;border:1px solid #DDD8CE;border-radius:8px"></div>
      <div><div style="{CAPCSS};margin:0 0 6px">그 탭의 보드(이어보기 · 작게)</div><img id="mk-b" src="{d64(f'{TMP}/rep641-board.png')}" style="display:block;width:{WB}px;border:1px solid #DDD8CE;border-radius:8px"></div></div>""")
    I = R('#mk-i'); Bd = R('#mk-b'); X = lambda v: I['x'] + 1 + v * k; Y = lambda v: I['y'] + 1 + v * k
    t1, t2, gr, zb, g = m['t1'], m['t2'], m['grp'], m['zb'], m['g']
    rx = I['x'] + I['w'] + 18
    nums = [(1, rx, Y(t1['y']) + 10),
            (2, rx, Y(gr['y'] + gr['h'] / 2)),
            (3, rx, Y(zb['y']) + 6),
            (4, rx, Y(t2['y']) + 14)]
    legend = {'x': P + L, 'y': max(I['y'] + I['h'], Bd['y'] + Bd['h']) + 14, 'w': WI + GAP2 + WB, 'head': '미리보기 칸의 보드 그림 — 보드인 소분류는 탭 그림도 보드 모양',
              'rows': [(1, '<b>지금 탭의 그림</b> — 판처럼 줄 칸에 카드가 놓인 모습 · 영상 카드는 썸네일'),
                       (2, '<b>그룹 카드</b> — 그 그룹 색으로 옅게 칠한 카드(오른쪽 보드의 ‘남주 쪽’)'),
                       (3, '<b>구역 사이 옅은 줄</b> — 위는 ‘구조 공부’, 아래는 ‘분위기’. 꺼 둔 구역은 이어보기 그림에서 접힌 띠'),
                       (4, '<b>다른 탭</b> — 아직 안 본 탭도 같은 줄 수로 대강 그려요(한 번 보면 그 자리로)'),
                       ('', '<span class="s">카드를 끌어 옮기면 그림도 그 자리로 · [작업대]로 돌아가면 작업대 그림. 썸네일까지 그리는 것은 더한 것 2.</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v6.4.1 그림 2 - 미리보기 칸 보드 그림.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        (cap if sys.argv[1:] == ['cap'] else compose)(pw)
