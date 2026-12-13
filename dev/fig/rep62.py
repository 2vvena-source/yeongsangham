# 영상함 그림 도구(dev/fig) — v6.2 보고 그림 넷: 네모로 고르기 · 함께 옮기기 · 고른 위젯 메뉴 · 포인트 색
# 쓰는 법(cd dev/fig): python3 rep62.py cap → python3 rep62.py compose → /tmp/vbox-fig/out/v6.2 그림 1~4 - ….png
import os, sys, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright

OUT = '/tmp/vbox-fig/out'; TMP = '/tmp/vbox-fig'
THUMBS = [('craftAAAAA1', 'craft'), ('rofanCCCCC3', 'rofan'), ('jazzBBBBBB2', 'jazz'), ('hookFFFFFF6', 'hook'), ('rainEEEEEE5', 'rain')]
SEED = r"""() => { const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), now = Date.now();
  const v = (id, vid, t, ch, x, y, i, ex) => Object.assign({ kind: 'video', zone: Z.id, x, y, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: ch, dur: '12:30', memo: '', createdAt: now - 100000 + i * 10000 }, ex || {});
  tx(null, put => {
    put('pages', P.id, Object.assign({}, P, { name: '지금 볼 것' }));
    put('tabs', T.id, Object.assign({}, T, { name: '작법' }));
    put('zones', Z.id, Object.assign({}, Z, { name: '구조 공부' }));
    put('items', 'v1', v('v1', 'craftAAAAA1', '3막 구조를 1시간에', '작법 교실', 24, 40, 1, { memo: '2부 플롯 점검할 때 다시 — 미드포인트 장면에서 멈추고 메모', dur: '58:12' }));
    put('items', 'v2', v('v2', 'rofanCCCCC3', '로판 첫 화 분석', '웹소설 연구소', 344, 40, 2, { dur: '24:05' }));
    put('items', 'v3', v('v3', 'jazzBBBBBB2', '비 오는 날 재즈', '잔잔한 소리', 664, 40, 3, { dur: '1:02:00' }));
    put('items', 't1', { kind: 'text', zone: Z.id, x: 24, y: 340, w: 300, h: 180, z: 2, hidden: false, name: '이번 주 볼 순서', createdAt: now - 50000 });
    put('groups', 'g1', { zone: Z.id, x: 344, y: 340, w: 640, h: 330, z: 3, name: '남주 쪽', hue: 'n-pink', folded: false, hidden: false, createdAt: now - 40000 });
    put('items', 'k1', v('k1', 'hookFFFFFF6', '첫 문장 후킹 연습', '문장 공방', 16, 16, 7, { group: 'g1', memo: '첫 문장에 질문을 던지는 방식 — 내 1화에 써 보기', dur: '9:41' }));
    put('items', 'k2', v('k2', 'rainEEEEEE5', '빗소리 1시간', '잔잔한 소리', 332, 16, 8, { group: 'g1', dur: '1:00:00' }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); return Z.id; }"""
HIDE = "#toast,.toast{display:none!important}"
STYLE = "([id, c]) => { let s = document.getElementById(id); if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); } s.textContent = c; }"
d64 = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()

def cap(pw):
    b, ctx, page, errs, srv = launch(pw, width=1280, height=1000, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s); M = {}
    W("Box.open(false)"); page.wait_for_timeout(300)
    Z = W(SEED); page.wait_for_timeout(900)
    W(STYLE, ['mk-hide', HIDE])
    page.mouse.move(1270, 990); W("Canvas.select(null)"); page.wait_for_timeout(300)
    zpt = lambda x, y: W(f"(() => {{ const b = document.querySelector('#st-inner .secband[data-sec=\"{Z}\"]'); const r = b.getBoundingClientRect(); return [r.left + b.clientLeft + {x}, r.top + b.clientTop + {y}]; }})()")
    hd = lambda i: W(f"(() => {{ const r = document.querySelector('#st-inner .wbw[data-wb=\"{i}\"] .wbw-h').getBoundingClientRect(); return [r.left + 60, r.top + r.height / 2]; }})()")
    rel = lambda r, c: {'x': r['x'] - c['x'], 'y': r['y'] - c['y'], 'w': r['w'], 'h': r['h']}
    # 그림 1 — 네모로 고르기(끄는 중) · 놓은 뒤 아래 막대
    p0, p1 = zpt(40, 324), zpt(905, 196)
    page.mouse.move(*p0); page.mouse.down(); page.mouse.move((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, steps=8); page.mouse.move(*p1, steps=8); page.wait_for_timeout(300)
    v1, v3 = R('#st-inner .wbw[data-wb="v1"]'), R('#st-inner .wbw[data-wb="v3"]')
    c1 = {'x': v1['x'] - 40, 'y': v1['y'] - 44, 'width': v3['x'] + v3['w'] + 30 - (v1['x'] - 40), 'height': p0[1] + 14 - (v1['y'] - 44)}
    shot(page, f'{TMP}/rep62-band.png', c1)
    mq = R('#st-inner > .marq')
    M['band'] = {'w': c1['width'], 'h': c1['height'], 'p0': [p0[0] - c1['x'], p0[1] - c1['y']], 'marq': rel(mq, c1), 'v3': rel(v3, c1), 'v1': rel(v1, c1)}
    page.mouse.up(); page.wait_for_timeout(700)
    bar = R('#vb-pickbar')
    shot(page, f'{TMP}/rep62-bar.png', {'x': bar['x'] - 3, 'y': bar['y'] - 3, 'width': bar['w'] + 6, 'height': bar['h'] + 6})
    btn = lambda a: rel(R(f'#vb-pickbar [data-a={a}]'), {'x': bar['x'] - 3, 'y': bar['y'] - 3})
    M['bar'] = {'w': bar['w'] + 6, 'h': bar['h'] + 6, 'cnt': rel(R('#vb-pickbar .cnt'), {'x': bar['x'] - 3, 'y': bar['y'] - 3}), 'wrap': btn('wrap'), 'move': btn('move'), 'rm': btn('rm'), 'x': btn('x'), 'ids': W("Pick.ids()")}
    # 그림 3 — 고른 위젯 메뉴(셋 고른 채 가운데 것을 우클릭)
    th = R('#st-inner .wbw[data-wb="v3"] .vb-th'); page.mouse.click(th['x'] + 120, th['y'] + 30, button='right'); page.wait_for_timeout(500)
    mn = R('body > .menu')
    c3 = {'x': v1['x'] - 40, 'y': v1['y'] - 44, 'width': max(mn['x'] + mn['w'] + 10, v3['x'] + v3['w'] + 30) - (v1['x'] - 40), 'height': max(mn['y'] + mn['h'], v1['y'] + v1['h']) + 22 - (v1['y'] - 44)}
    shot(page, f'{TMP}/rep62-menu.png', c3)
    rows = W("[...document.querySelectorAll('body > .menu > *')].map(e => { const r = e.getBoundingClientRect(); return { t: e.innerText.replace(/\\s+/g, ' ').trim(), x: r.x, y: r.y, w: r.width, h: r.height }; })")
    M['menu'] = {'w': c3['width'], 'h': c3['height'], 'menu': rel(mn, c3), 'rows': [dict(rel(r, c3), t=r['t']) for r in rows]}
    page.keyboard.press('Escape'); page.wait_for_timeout(300); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    # 그림 2 — 함께 옮기기(v1 · v3 고른 채 v3을 그룹 위로 — v1은 구역 판 · v3은 상자 안)
    W("tx(null, put => { put('items', 't1', Object.assign({}, S.items.t1, { hidden: true })); put('items', 'k2', Object.assign({}, S.items.k2, { hidden: true })); }, { quiet: true })"); page.wait_for_timeout(500)
    W(STYLE, ['mk-hide', HIDE + '#vb-pickbar{visibility:hidden!important}'])
    page.mouse.move(1270, 990); W("Canvas.select(null)"); page.wait_for_timeout(200)
    for i in ('v1', 'v3'):
        x, y = hd(i); page.keyboard.down('Control'); page.mouse.click(x, y); page.keyboard.up('Control'); page.wait_for_timeout(250)
    x, y = hd('v3'); page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x + 10, y + 150, steps=8); page.mouse.move(x + 16, y + 336, steps=10); page.wait_for_timeout(400)
    g = R('#st-inner .frame[data-fid="g1"]'); gh = R('.drag-ghost.vb-mvg')
    c2 = {'x': v1['x'] - 40, 'y': v1['y'] - 44, 'width': g['x'] + g['w'] + 28 - (v1['x'] - 40), 'height': g['y'] + g['h'] + 24 - (v1['y'] - 44)}
    shot(page, f'{TMP}/rep62-drag.png', c2)
    slots = W("[...document.querySelectorAll('#st-inner .dropslot.vb-mslot')].map(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })")
    M['drag'] = {'w': c2['width'], 'h': c2['height'], 'ghost': rel(gh, c2), 'g': rel(g, c2), 'slots': [rel(s, c2) for s in slots], 'v1': rel(v1, c2), 'v3': rel(v3, c2)}
    page.mouse.up(); page.wait_for_timeout(700)
    M['drop'] = {'v1': W("[S.items.v1.zone === '" + Z + "', S.items.v1.group || '-']"), 'v3': W("[S.items.v3.group || '-']"), 'toast': W("window.__t || ''")}
    W("undo()"); page.wait_for_timeout(500); W("Pick.stop(); Canvas.select(null)")
    W("tx(null, put => { put('items', 't1', Object.assign({}, S.items.t1, { hidden: false })); put('items', 'k2', Object.assign({}, S.items.k2, { hidden: false })); }, { quiet: true })"); page.wait_for_timeout(500)
    W(STYLE, ['mk-hide', HIDE])
    # 그림 4 — 포인트 색: 톱니 › 포인트 색(작은 메뉴) · 테라코타로 고른 모습
    page.click('#gear'); page.wait_for_timeout(400)
    page.hover('body > .menu button:has-text("포인트 색")'); page.wait_for_timeout(300)
    page.click('body > .menu button:has-text("포인트 색")'); page.wait_for_timeout(500)
    m0, m1 = R('body > .menu:not(.msub)'), R('.menu.msub')
    L, T = min(m0['x'], m1['x']) - 12, min(m0['y'], m1['y']) - 12
    c4a = {'x': L, 'y': T, 'width': max(m0['x'] + m0['w'], m1['x'] + m1['w']) + 12 - L, 'height': max(m0['y'] + m0['h'], m1['y'] + m1['h']) + 12 - T}
    shot(page, f'{TMP}/rep62-gear.png', c4a)
    accrow = W("(() => { const b = [...document.querySelectorAll('body > .menu:not(.msub) button')].find(x => x.textContent.includes('포인트 색')); const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()")
    subs = W("[...document.querySelectorAll('.menu.msub button')].map(e => { const r = e.getBoundingClientRect(); return { t: e.innerText.trim(), x: r.x, y: r.y, w: r.width, h: r.height }; })")
    M['gear'] = {'w': c4a['width'], 'h': c4a['height'], 'row': rel(accrow, c4a), 'sub': rel(m1, c4a), 'subs': [dict(rel(s, c4a), t=s['t']) for s in subs]}
    page.click('.menu.msub button:has-text("B 테라코타")'); page.wait_for_timeout(500)
    page.mouse.move(1270, 990); page.wait_for_timeout(200)
    p0, p1 = zpt(40, 324), zpt(560, 196)
    page.mouse.move(*p0); page.mouse.down(); page.mouse.move((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, steps=8); page.mouse.move(*p1, steps=8); page.wait_for_timeout(300)
    v2 = R('#st-inner .wbw[data-wb="v2"]'); fb = R('#formbtn')
    c4b = {'x': v1['x'] - 40, 'y': v1['y'] - 44, 'width': v2['x'] + v2['w'] + 30 - (v1['x'] - 40), 'height': p0[1] + 14 - (v1['y'] - 44)}
    shot(page, f'{TMP}/rep62-terra.png', c4b)
    M['terra'] = {'w': c4b['width'], 'h': c4b['height'], 'marq': rel(R('#st-inner > .marq'), c4b), 'v2': rel(v2, c4b)}
    page.mouse.up(); page.wait_for_timeout(500); page.keyboard.press('Escape')
    shot(page, f'{TMP}/rep62-fb.png', {'x': fb['x'] - 6, 'y': fb['y'] - 6, 'width': fb['w'] + 12, 'height': fb['h'] + 12})
    M['fb'] = {'w': fb['w'] + 12, 'h': fb['h'] + 12}
    W("UI.acc = 'a'; saveUI(); App.applyTheme()")
    M['ver'] = W("document.getElementById('ver').textContent")
    json.dump(M, open(f'{TMP}/rep62.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['ver'], M['bar']['ids'], M['drop'], 'errs', errs[:3]); b.close(); srv.shutdown(); srv.server_close()

def page_for(pw, w=900, h=1200):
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
    M = json.load(open(f'{TMP}/rep62.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)

    # 그림 1 — 네모로 고르기
    m, mb = M['band'], M['bar']; k = 0.8; P = 18; L = 22
    W1 = round(m['w'] * k); kb = 0.9; WB = round(mb['w'] * kb)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P}px {P}px {P + L}px;width:{W1 + 2 * P + L}px;box-sizing:border-box">
      <div style="{CAPCSS};margin:0 0 6px">빈 곳에서 누른 채 끄는 중</div>
      <img id="mk-i" src="{d64(f'{TMP}/rep62-band.png')}" style="display:block;width:{W1}px;border:1px solid #DDD8CE;border-radius:8px">
      <div style="{CAPCSS};margin:16px 0 6px">손을 떼면 — 아래 막대</div>
      <img id="mk-b" src="{d64(f'{TMP}/rep62-bar.png')}" style="display:block;width:{WB}px;margin-left:{round((W1 - WB) / 2)}px"></div>""")
    I, B = R('#mk-i'), R('#mk-b'); X = lambda v: I['x'] + 1 + v * k; Y = lambda v: I['y'] + 1 + v * k
    mq, v3 = m['marq'], m['v3']
    nums = [(1, X(m['p0'][0]) - 19, Y(m['p0'][1]) - 2),
            (2, X(mq['x'] + mq['w'] * 0.56), Y(mq['y'])),
            (3, X(v3['x'] + v3['w']) - 2, Y(v3['y']) - 15),
            (4, B['x'] - 18, B['y'] + B['h'] / 2)]
    legend = {'x': P + L, 'y': B['y'] + B['h'] + 14, 'w': W1, 'head': '네모로 고르기 — 윈도우 바탕화면처럼',
              'rows': [(1, '<b>빈 곳에서 누른 채 끌기</b> — 그룹 상자 안 빈 곳에서도 돼요'),
                       (2, '<b>포인트 색 네모</b> — 톱니 › 포인트 색을 바꾸면 이 색도 바뀌어요(→ 그림 4)'),
                       (3, '<b>네모에 걸친 위젯</b> — 끄는 동안 바로 골라져요(포인트 색 테)'),
                       (4, '<b>아래 막대</b> — 이 구역 전부 · 그룹으로 묶기 · 다른 구역으로 · 지우기 · 끝'),
                       ('', '<span class="s">Shift · Ctrl을 누른 채 끌면 더해요. 위젯은 Shift · Ctrl+이름 줄 누르기로 하나씩 더하고 빼요. 빈 곳을 한 번 누르면 · Esc면 풀려요.</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v6.2 그림 1 - 네모로 고르기.png')

    # 그림 2 — 함께 옮기기
    m = M['drag']; k = 0.8; P = 18; L = 22
    W2 = round(m['w'] * k)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P}px {P}px {P + L}px;width:{W2 + 2 * P + L}px;box-sizing:border-box">
      <div style="{CAPCSS};margin:0 0 6px">고른 둘(3막 구조 · 비 오는 날 재즈) 중 하나의 이름 줄을 그룹 쪽으로 끄는 중</div>
      <img id="mk-i" src="{d64(f'{TMP}/rep62-drag.png')}" style="display:block;width:{W2}px;border:1px solid #DDD8CE;border-radius:8px"></div>""")
    I = R('#mk-i'); X = lambda v: I['x'] + 1 + v * k; Y = lambda v: I['y'] + 1 + v * k
    gh, gg, ss = m['ghost'], m['g'], sorted(m['slots'], key=lambda s: s['x'])
    nums = [(1, X(gh['x'] + gh['w']) + 18, Y(gh['y'] + gh['h'] / 2)),
            (2, X(ss[0]['x'] + ss[0]['w'] / 2), Y(ss[0]['y'] + ss[0]['h'] / 2)),
            (3, X(gg['x'] + gg['w']) - 2, Y(gg['y']) - 16)]
    legend = {'x': P + L, 'y': I['y'] + I['h'] + 14, 'w': W2, 'head': '함께 옮기기 — 고른 것의 이름 줄을 끌면 다 같이',
              'rows': [(1, '<b>손 옆 이름표</b> — 잡은 위젯 이름 ‘외 n’. 원래 자리의 위젯은 옅어져요'),
                       (2, '<b>놓일 자리(점선)</b> — 서로의 거리 그대로. 구역을 넘으면 각자 놓인 구역으로 가요'),
                       (3, '<b>그룹 상자 위</b> — 상자가 표시되고 그 안으로 들어가요(상자는 다 보이게 커져요). 상자 밖으로 끌면 그룹에서 나와요'),
                       ('', '<span class="s">되돌리기 한 번이면 전부 제자리예요. 방향키로도 조금씩 옮겨요(8px · Shift 40px).</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    ring(page, X(ss[0]['x']) - 4, Y(ss[0]['y']) - 4, ss[0]['w'] * k + 8, ss[0]['h'] * k + 8)
    finish(page, 'v6.2 그림 2 - 함께 옮기기.png')

    # 그림 3 — 고른 위젯 메뉴
    m = M['menu']; k = 0.8; P = 18; L = 22
    W3 = round(m['w'] * k)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 18}px {P}px {P + L}px;width:{W3 + 2 * P + L + 18}px;box-sizing:border-box">
      <div style="{CAPCSS};margin:0 0 6px">셋을 고른 채 그중 하나를 우클릭(폰은 길게)</div>
      <img id="mk-i" src="{d64(f'{TMP}/rep62-menu.png')}" style="display:block;width:{W3}px;border:1px solid #DDD8CE;border-radius:8px"></div>""")
    I = R('#mk-i'); X = lambda v: I['x'] + 1 + v * k; Y = lambda v: I['y'] + 1 + v * k
    mn = m['menu']; rows = [r for r in m['rows'] if r['t']]
    pick = lambda s: next(r for r in rows if r['t'].startswith(s))
    rw, rv, rr, rx = pick('그룹으로 묶기'), pick('다른 구역으로'), pick('3개 지우기'), pick('고르기 풀기')
    nx = X(mn['x'] + mn['w']) + 18
    nums = [(1, nx, Y(rw['y'] + rw['h'] / 2)), (2, nx, Y(rv['y'] + rv['h'] / 2)), (3, nx, Y(rr['y'] + rr['h'] / 2)), (4, nx, Y(rx['y'] + rx['h'] / 2))]
    legend = {'x': P + L, 'y': I['y'] + I['h'] + 14, 'w': W3 + 18, 'head': '고른 위젯 메뉴 — 고른 것 전부에',
              'rows': [(1, '<b>그룹으로 묶기</b>(Ctrl+G) — 이름 · 색을 정하면 보이는 자리 그대로 이름 붙은 상자에 담겨요'),
                       (2, '<b>다른 구역으로…</b> — 옮기기 창에서 고른 구역의 빈 자리로 차례대로 가요'),
                       (3, '<b>n개 지우기</b>(Delete) — 휴지통에 30일 · 알림의 되돌리기로 한 번에 돌아와요'),
                       (4, '<b>고르기 풀기</b>(Esc)'),
                       ('', '<span class="s">키 — Ctrl+A = 이 구역 전부 · 방향키 = 조금씩 옮기기(잇달아 눌러도 되돌리기 한 번). 고르지 않은 위젯을 우클릭하면 고름이 풀리고 그 위젯 메뉴예요.</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v6.2 그림 3 - 고른 위젯 메뉴.png')

    # 그림 4 — 포인트 색
    mg, mt, mf = M['gear'], M['terra'], M['fb']; P = 18; L = 22; GAP = 34
    kg = 0.8; kt = 0.55; WG, WT = round(mg['w'] * kg), round(mt['w'] * kt)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P}px {P}px {P + L}px;width:{P + L + WG + GAP + WT + P}px;box-sizing:border-box;display:flex;gap:{GAP}px;align-items:flex-start">
      <div><div style="{CAPCSS};margin:0 0 6px">톱니 › 포인트 색</div><img id="mk-a" src="{d64(f'{TMP}/rep62-gear.png')}" style="display:block;width:{WG}px;border:1px solid #DDD8CE;border-radius:8px"></div>
      <div><div style="{CAPCSS};margin:0 0 6px">B 테라코타를 고른 뒤 — 네모 · 고른 테</div><img id="mk-b" src="{d64(f'{TMP}/rep62-terra.png')}" style="display:block;width:{WT}px;border:1px solid #DDD8CE;border-radius:8px">
        <div style="{CAPCSS};margin:12px 0 6px">단추도 같은 색</div><img id="mk-f" src="{d64(f'{TMP}/rep62-fb.png')}" style="display:block;width:{round(mf['w'])}px"></div></div>""")
    A, Bi, Fi = R('#mk-a'), R('#mk-b'), R('#mk-f')
    XA = lambda v: A['x'] + 1 + v * kg; YA = lambda v: A['y'] + 1 + v * kg
    XB = lambda v: Bi['x'] + 1 + v * kt; YB = lambda v: Bi['y'] + 1 + v * kt
    row, sub, mq = mg['row'], mg['sub'], mt['marq']
    nums = [(1, XA(row['x'] + row['w']) + 17, YA(row['y'] + row['h'] / 2)),
            (2, XA(sub['x']) - 17, YA(sub['y'] + 16)),
            (3, XB(mq['x'] + mq['w'] * 0.4), YB(mq['y']))]
    legend = {'x': P + L, 'y': max(A['y'] + A['h'], Fi['y'] + Fi['h']) + 16, 'w': WG + GAP + WT, 'head': '포인트 색 — 본앱(스킬트리 앱) 설정과 같은 셋',
              'rows': [(1, '<b>톱니 › 포인트 색</b> — 지금 색 동그라미와 이름이 보여요'),
                       (2, '<b>A 잉크 남색 · B 테라코타 · C 깊은 초록</b> — 본앱 값 그대로. 어둡게 테마에서는 밝은 판 값으로'),
                       (3, '<b>네모 · 고른 테 · 단추</b> — 고른 색을 따라가요. 이 기기에 기억해요(새로고침해도 그대로)')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v6.2 그림 4 - 포인트 색.png')
    print('errs', errs[:3]); b.close(); srv.shutdown(); srv.server_close()

os.makedirs(OUT, exist_ok=True)
with sync_playwright() as pw:
    if sys.argv[1] == 'cap': cap(pw)
    else: compose(pw)
