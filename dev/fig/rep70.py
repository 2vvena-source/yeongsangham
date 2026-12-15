# 영상함 그림 도구(dev/fig) — v7.0 보고 그림 셋: 폰 ‘보기 ▾’ 메뉴 · 폰 미리보기 칸 서랍 · PC 보드에서 미리보기 칸을 열어도 카드 사이 고르게(고치기 전 · 뒤)
# 쓰는 법(cd dev/fig): python3 rep70.py cap → python3 rep70.py compose → /tmp/vbox-fig/out/v7.0 그림 1~3 - ….png
#   폰 그림은 390 폭 · 손가락(is_mobile · has_touch) · 고치기 전 그림은 v6.4.1의 board.js(/tmp/v70/board_old.js — 없으면 git show 5b81ebe로 만듦)를 그 길에 끼워 찍음
import os, sys, json, base64, re, subprocess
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
    put('items', 'v4', v('v4', 'hookFFFFFF6', Z.id, '첫 문장 후킹 연습', 24, 340));
    put('zones', 'Z2', { tab: T.id, name: '분위기', order: 2 });
    put('items', 'w1', v('w1', 'rainEEEEEE5', 'Z2', '새벽 카페 소리', 24, 40)); put('items', 'w2', v('w2', 'jazzBBBBBB2', 'Z2', '비 오는 날 피아노', 344, 40));
    put('tabs', 'T2', { page: P.id, name: '참고 영상', order: 99999 }); put('zones', 'Z3', { tab: 'T2', name: '기본', order: 1 });
    put('items', 'x1', v('x1', 'rofanCCCCC3', 'Z3', '회귀 여주 독백', 24, 40)); put('items', 'x2', v('x2', 'craftAAAAA1', 'Z3', '장면 전환 연습', 344, 40)); put('items', 'x3', v('x3', 'hookFFFFFF6', 'Z3', '고백 장면', 24, 340));
  }, { quiet: true, raw: true });
  UI.pv = false; UI.view = 'tab'; saveUI(); Undo.stack.length = 0; App.render(); return Z.id; }"""
HIDE = "#toast,.toast{display:none!important}"
STYLE = "([id, c]) => { let s = document.getElementById(id); if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); } s.textContent = c; }"
d64 = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
OLD = '/tmp/v70/board_old.js'

def phone(pw, w=390, h=844):
    srv = harness._serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True); harness.install_routes(ctx)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    errs = []; page = ctx.new_page()
    page.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type == 'error' else None); page.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    return b, ctx, page, errs, srv

def cap(pw):
    M = {}; rel = lambda r, c: {'x': r['x'] - c['x'], 'y': r['y'] - c['y'], 'w': r['w'], 'h': r['h']}
    # ---------- 그림 1 · 2 — 폰 ----------
    b, ctx, page, errs, srv = phone(pw)
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s)
    W("Box.open(false)"); Z = W(SEED); page.wait_for_timeout(900)
    W(STYLE, ['mk-hide', HIDE]); W("App.render(); Canvas.select(null)"); page.wait_for_timeout(600)
    C = {'x': 0, 'y': 0, 'width': 390, 'height': 640}; c0 = {'x': 0, 'y': 0}
    def menu_rects():
        items = W("[...document.querySelectorAll('body > .menu button')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), x: r.x, y: r.y, w: r.width, h: r.height }; })")
        mh = R('body > .menu .mh'); mn = R('body > .menu')
        return {'items': items, 'mh': mh, 'menu': mn}
    page.tap('#viewdd'); page.wait_for_timeout(500)
    M['m1'] = {'dd': R('#viewdd'), **menu_rects()}
    shot(page, f'{TMP}/rep70-menu.png', C)
    page.locator('body > .menu button').filter(has_text=re.compile('^보드( ✓)?$')).first.click(); page.wait_for_timeout(1000)
    page.tap('#viewdd'); page.wait_for_timeout(400)
    page.locator('body > .menu button').filter(has_text=re.compile('^이어보기( ✓)?$')).first.click(); page.wait_for_timeout(1200)
    W("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(400)
    M['m2'] = {'dd': R('#viewdd'), 'card': R('#st-inner .wbgrid > [data-bc="v1"]'), 'grid': R('#st-inner .wbgrid')}
    shot(page, f'{TMP}/rep70-board.png', C)
    # 그림 2 — 서랍
    page.tap('#viewdd'); page.wait_for_timeout(400)
    page.locator('body > .menu button').filter(has_text=re.compile('^미리보기 칸( ✓)?$')).first.click(); page.wait_for_timeout(1200)
    M['d1'] = {'pv': R('#cstage > .wbpv'), 't1': R('#cstage > .wbpv [data-pt]:nth-of-type(1) .pv'), 't2': R('#cstage > .wbpv [data-pt="T2"] .pv'), 'cv': R('#st-canvas'), 'card': R('#st-inner .wbgrid > [data-bc="v1"]')}
    shot(page, f'{TMP}/rep70-drawer.png', C)
    page.tap('#cstage > .wbpv [data-pt="T2"]'); page.wait_for_timeout(1300)
    M['d2'] = {'dd': R('#viewdd'), 'tab': R('#st-inner .wbnav.wbn-a [data-tab="T2"]'), 'head': R('#st-inner .vb-tsec[data-tsec="T2"]') or R('#st-inner .wbnav.wbn-a'), 'pvon': W("document.querySelector('#cstage').classList.contains('wbpv-on')"), 'tabnow': W("UI.tab")}
    shot(page, f'{TMP}/rep70-picked.png', C)
    M['ver'] = W("document.getElementById('ver').textContent"); M['perrs'] = errs[:3]
    b.close(); srv.shutdown(); srv.server_close()

    # ---------- 그림 3 — PC 보드 두 줄 · 미리보기 칸 열기(고치기 전 · 뒤) ----------
    if not os.path.exists(OLD):
        os.makedirs(os.path.dirname(OLD), exist_ok=True); open(OLD, 'w').write(subprocess.check_output(['git', '-C', harness.ROOT, 'show', '5b81ebe:js/board.js']).decode())   # v6.4.1의 board.js
    for tag in ('before', 'after'):
        b, ctx, page, errs, srv = launch(pw, width=1060, height=1250, scale=2)
        install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
        if tag == 'before': ctx.route(re.compile(r'.*/js/board\.js.*'), lambda r: r.fulfill(status=200, content_type='text/javascript', body=open(OLD, encoding='utf-8').read()))
        page.goto(URL); page.wait_for_timeout(1800)
        W = page.evaluate; R = lambda s: rect(page, s)
        W("Box.open(false)"); Z = W(SEED); page.wait_for_timeout(900)
        W(STYLE, ['mk-hide', HIDE]); W("Canvas.setView('stream')"); page.wait_for_timeout(700)
        page.click('#formbtn'); page.wait_for_timeout(1300)
        W("App.render(); Canvas.select(null)"); page.mouse.move(1050, 1240); page.wait_for_timeout(500)
        page.click('#pvbtn'); page.wait_for_timeout(1500); page.mouse.move(1050, 1240); page.wait_for_timeout(400)
        bd = R(f'#st-inner .secband[data-sec="{Z}"]'); pv = R('#cstage > .wbpv'); c1 = R(f'#st-inner .secband[data-sec="{Z}"] .wbgrid > [data-bc="v1"]')
        clip = {'x': pv['x'], 'y': bd['y'] - 6, 'width': c1['x'] + c1['w'] + 14 - pv['x'], 'height': bd['h'] + 12}   # 칸 + 왼쪽 줄
        shot(page, f'{TMP}/rep70-{tag}.png', clip)
        cards = W(f"[...document.querySelectorAll('#st-inner .secband[data-sec=\"{Z}\"] .wbgrid > .wbw')].map(e => {{ const r = e.getBoundingClientRect(); return {{ id: e.dataset.bc, x: r.x, y: r.y, w: r.width, h: r.height }}; }})")
        M[tag] = {'w': clip['width'], 'h': clip['height'], 'cards': [rel(c, clip) | {'id': c['id']} for c in cards], 'errs': errs[:3]}
        b.close(); srv.shutdown(); srv.server_close()
    json.dump(M, open(f'{TMP}/rep70.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['ver'], M['d2'], M['perrs'], M['before']['errs'], M['after']['errs'])

def page_for(pw, w=900, h=1500):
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

def two(page, P, L, GAP, WI, a, b):
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 6}px {P}px {P + L}px;width:{P + L + 2 * WI + GAP + P + 6}px;box-sizing:border-box;display:flex;gap:{GAP}px;align-items:flex-start">
      <div><div style="{CAPCSS};margin:0 0 6px">{a[0]}</div><img id="mk-a" src="{d64(a[1])}" style="display:block;width:{WI}px;border:1px solid #DDD8CE;border-radius:10px"></div>
      <div><div style="{CAPCSS};margin:0 0 6px">{b[0]}</div><img id="mk-b" src="{d64(b[1])}" style="display:block;width:{WI}px;border:1px solid #DDD8CE;border-radius:10px"></div></div>""")

def compose(pw):
    M = json.load(open(f'{TMP}/rep70.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)
    os.makedirs(OUT, exist_ok=True)
    P = 18; L = 22; GAP = 44
    WI = (800 - (P + L) - GAP - (P + 6)) // 2; k = WI / 390

    # 그림 1 — 폰 ‘보기 ▾’ 메뉴
    two(page, P, L, GAP, WI, ('① 폰 — 주소 줄의 ‘보기 ▾’를 누르면', f'{TMP}/rep70-menu.png'), ('② ‘보드’ · ‘이어보기’를 고른 뒤', f'{TMP}/rep70-board.png'))
    A, B = R('#mk-a'), R('#mk-b'); XA = lambda v: A['x'] + 1 + v * k; YA = lambda v: A['y'] + 1 + v * k; XB = lambda v: B['x'] + 1 + v * k; YB = lambda v: B['y'] + 1 + v * k
    m = M['m1']; it = {x['t']: x for x in m['items']}
    dd = m['dd']; mn = m['menu']
    g1 = it['이어보기']; g2 = it['탭 줄 ✓']; g3 = it['보드']
    dd2 = M['m2']['dd']
    nums = [(1, XA(362), YA(dd['y'] + dd['h'] / 2)),
            (2, XA(mn['x'] + mn['w']) + 16, YA(g1['y'] + g1['h'] / 2)),
            (3, XA(mn['x'] + mn['w']) + 16, YA(g2['y'] - 4)),
            (4, XA(mn['x'] + mn['w']) + 16, YA(g3['y'] - 2)),
            (5, XB(375), YB(dd2['y'] + dd2['h'] / 2))]
    legend = {'x': P + L, 'y': max(A['y'] + A['h'], B['y'] + B['h']) + 14, 'w': 2 * WI + GAP, 'head': '폰 보기 메뉴 — 숨어 있던 보기 단추들을 한 단추에',
              'rows': [(1, '<b>보기 ▾</b> — 주소 줄 둘째 줄(＋ 위젯과 레이어 사이). 지금 보기 이름이 적혀 있어요'),
                       (2, '<b>탭 · 이어보기 · 전체</b> — PC의 [탭 | 이어보기 | 전체]와 같아요(고른 것에 ✓)'),
                       (3, '<b>미리보기 칸 · 탭 줄</b> — PC 주소 줄 맨 왼쪽 단추 둘과 같아요(‘전체’에서는 빠짐)'),
                       (4, '<b>작업대 · 보드</b> — PC의 [작업대] 단추와 같아요. 이제 폰에서도 보드'),
                       (5, '<b>보드 · 이어보기 ▾</b> — 고른 보기가 단추에 · 폰 보드는 한 줄로 카드가 내려와요'),
                       ('', '<span class="s">PC도 창을 좁게(폭 760 아래) 줄이면 똑같이 나와요.</span>')]}
    anno(page, nums, legend)
    ring(page, XA(dd['x']) - 4, YA(dd['y']) - 3, dd['w'] * k + 8, dd['h'] * k + 6); ring(page, XB(dd2['x']) - 4, YB(dd2['y']) - 3, dd2['w'] * k + 8, dd2['h'] * k + 6); page.wait_for_timeout(300)   # 번호는 줄 오른쪽 끝 빈자리 · 단추는 점선 테
    finish(page, 'v7.0 그림 1 - 폰 보기 메뉴.png')

    # 그림 2 — 폰 미리보기 칸 서랍
    two(page, P, L, GAP, WI, ('① 메뉴 ‘미리보기 칸’ — 판 위에 덮임', f'{TMP}/rep70-drawer.png'), ('② 탭 그림을 누르면 — 그 탭 · 칸은 닫힘', f'{TMP}/rep70-picked.png'))
    A, B = R('#mk-a'), R('#mk-b')
    d = M['d1']; d2 = M['d2']; pv = d['pv']; t2 = d['t2']; cv = d['cv']; cd = d['card']
    tb = d2['tab'] or d2['head']
    nums = [(1, XA(pv['x'] + pv['w'] / 2), YA(pv['y'] + 330)),
            (2, XA(t2['x'] + t2['w']) + 16, YA(t2['y'] + t2['h'] / 2)),
            (3, XA(pv['x'] + pv['w'] + 70), YA(min(cd['y'] + cd['h'] + 26, 622))),
            (4, XB(tb['x'] + tb['w'] + 50), YB(tb['y'] + tb['h'] / 2))]
    legend = {'x': P + L, 'y': max(A['y'] + A['h'], B['y'] + B['h']) + 14, 'w': 2 * WI + GAP, 'head': '폰 미리보기 칸 — 왼쪽 차례 서랍처럼 판 위에 덮여요',
              'rows': [(1, '<b>미리보기 칸</b> — 왼쪽에서 판 위로 덮여요(그림자). 판은 밀리지 않아 카드 · 이름이 그대로'),
                       (2, '<b>탭 그림</b> — 누르면 그 탭으로(이어보기는 그 자리로 굴러감)'),
                       (3, '<b>판</b> — 칸 바깥을 누르면 칸이 닫혀요'),
                       (4, '<b>고른 탭</b> — 칸은 저절로 닫히고 판이 다 보여요. 다시 열려면 ‘보기 ▾’ › 미리보기 칸'),
                       ('', '<span class="s">PC(넓은 창)는 전처럼 칸이 옆에 서고 판을 비켜 줘요. 폰에서 덮는 것은 더한 것.</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v7.0 그림 2 - 폰 미리보기 칸 서랍.png')

    # 그림 3 — PC 보드 · 미리보기 칸을 열어도 카드 사이 고르게
    mb, ma = M['before'], M['after']; WI3 = (800 - (P + L) - GAP - (P + 6)) // 2; k3 = WI3 / ma['w']
    two(page, P, L, GAP, WI3, ('고치기 전 — 칸을 열면 카드 사이가 벌어짐', f'{TMP}/rep70-before.png'), ('이제 — 카드 사이 늘 고르게', f'{TMP}/rep70-after.png'))
    A, B = R('#mk-a'), R('#mk-b')
    def gap_mid(cards, im, kk):
        cs = sorted([c for c in cards if abs(c['x'] - min(x['x'] for x in cards)) < 4], key=lambda c: c['y'])
        if len(cs) < 2: return None
        a, b2 = cs[0], cs[1]; return (im['x'] + 1 + (a['x'] + a['w'] * 0.62) * kk, im['y'] + 1 + ((a['y'] + a['h'] + b2['y']) / 2) * kk)   # 그 줄 가운데쯤 · 두 카드 사이
    p1 = gap_mid(mb['cards'], A, k3); p2 = gap_mid(ma['cards'], B, k3)
    nums = [(1, p1[0], p1[1])] if p1 else []
    if p2: nums.append((2, p2[0], p2[1]))
    legend = {'x': P + L, 'y': max(A['y'] + A['h'], B['y'] + B['h']) + 14, 'w': 2 * WI3 + GAP, 'head': 'PC 보드 — 미리보기 칸을 열고 닫아도 카드 사이가 고르게',
              'rows': [(1, '<b>고치기 전</b> — 줄 수가 그대로인 채 판이 좁아지면 카드만 작아지고 자리는 그대로라 사이가 벌어졌어요'),
                       (2, '<b>이제</b> — 판 폭이 바뀌면 읽는 차례로 다시 놓아 사이 24 그대로(상자를 열 때 · 창 크기를 바꿀 때도)'),
                       ('', '<span class="s">손으로 옮긴 카드의 자리는 그대로 지켜요. 손으로 옮기지 않은 보드는 처음 한 번 읽는 차례로 다시 놓일 수 있어요.</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v7.0 그림 3 - 보드 카드 사이 고르게.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        (cap if sys.argv[1:] == ['cap'] else compose)(pw)
