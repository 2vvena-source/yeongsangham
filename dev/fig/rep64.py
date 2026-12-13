# 영상함 그림 도구(dev/fig) — v6.4 보고 그림 셋: 그룹 카드 편집(연필 · 줄 차례) · 줄을 카드 밖으로(그룹에서 빼기) · 다른 그룹 카드로
# 쓰는 법(cd dev/fig): python3 rep64.py cap → python3 rep64.py compose → /tmp/vbox-fig/out/v6.4 그림 1~3 - ….png
import os, sys, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright

OUT = '/tmp/vbox-fig/out'; TMP = '/tmp/vbox-fig'
THUMBS = [('craftAAAAA1', 'craft'), ('rofanCCCCC3', 'rofan'), ('jazzBBBBBB2', 'jazz'), ('hookFFFFFF6', 'hook'), ('rainEEEEEE5', 'rain'), ('craftGGGGG7', 'craft'), ('rofanHHHHH8', 'rofan')]
SEED = r"""() => { const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), now = Date.now();
  const v = (id, vid, t, ch, x, y, i, ex) => Object.assign({ kind: 'video', zone: Z.id, x, y, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: ch, dur: '12:30', memo: '', createdAt: now - 100000 + i * 10000 }, ex || {});
  tx(null, put => {
    put('pages', P.id, Object.assign({}, P, { name: '지금 볼 것' }));
    put('tabs', T.id, Object.assign({}, T, { name: '작법' }));
    put('zones', Z.id, Object.assign({}, Z, { name: '구조 공부' }));
    put('items', 'v1', v('v1', 'craftAAAAA1', '3막 구조를 1시간에', '작법 교실', 24, 40, 1, { dur: '58:12' }));
    put('items', 'v2', v('v2', 'rofanCCCCC3', '로판 첫 화 분석', '웹소설 연구소', 344, 40, 2, { dur: '24:05' }));
    put('items', 'v3', v('v3', 'jazzBBBBBB2', '비 오는 날 재즈', '잔잔한 소리', 664, 40, 3, { dur: '1:02:00' }));
    put('items', 't1', { kind: 'text', zone: Z.id, x: 24, y: 340, w: 300, h: 180, z: 2, hidden: false, name: '이번 주 볼 순서', createdAt: now - 50000 });
    put('groups', 'g1', { zone: Z.id, x: 344, y: 340, w: 640, h: 620, z: 3, name: '남주 쪽', hue: 'n-pink', folded: false, hidden: false, createdAt: now - 40000 });
    put('items', 'k1', v('k1', 'hookFFFFFF6', '첫 문장 후킹 연습', '문장 공방', 16, 16, 7, { group: 'g1', z: 1, memo: '첫 문장에 질문을 던지는 방식 — 내 1화에 써 보기', dur: '9:41' }));
    put('items', 'k2', v('k2', 'rainEEEEEE5', '빗소리 1시간', '잔잔한 소리', 332, 16, 8, { group: 'g1', z: 2, dur: '1:00:00' }));
    put('items', 'k3', v('k3', 'craftGGGGG7', '고백 장면 연출 — 침묵 쓰기', '작법 교실', 16, 300, 9, { group: 'g1', z: 3, dur: '17:20' }));
    put('groups', 'g2', { zone: Z.id, x: 1000, y: 340, w: 340, h: 330, z: 4, name: '여주 쪽', hue: 'n-blue', folded: false, hidden: false, createdAt: now - 30000 });
    put('items', 'k4', v('k4', 'rofanHHHHH8', '회귀 여주 독백 모음', '웹소설 연구소', 16, 16, 10, { group: 'g2', dur: '31:08' }));
    put('items', 'k5', v('k5', 'jazzBBBBBB2', '새벽 카페 소리', '잔잔한 소리', 16, 300, 11, { group: 'g2', dur: '2:00:00' }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); return Z.id; }"""
HIDE = "#toast,.toast{display:none!important}"
STYLE = "([id, c]) => { let s = document.getElementById(id); if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); } s.textContent = c; }"
d64 = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()

def cap(pw):
    b, ctx, page, errs, srv = launch(pw, width=1180, height=1300, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s); M = {}
    W("Box.open(false)"); page.wait_for_timeout(300)
    Z = W(SEED); page.wait_for_timeout(900)
    W(STYLE, ['mk-hide', HIDE])
    page.click('#formbtn'); page.wait_for_timeout(1300)
    page.mouse.move(1170, 1290); W("Canvas.select(null)"); page.wait_for_timeout(300)
    rel = lambda r, c: {'x': r['x'] - c['x'], 'y': r['y'] - c['y'], 'w': r['w'], 'h': r['h']}
    card = lambda i: f'#st-inner .wbgrid > [data-bc="{i}"]'
    row = lambda g, k: f'{card(g)} > .wbg-b > .wbk[data-kid="{k}"]'
    def press_row(g, k):
        r = R(row(g, k) + ' > .wbk-h'); x, y = r['x'] + 110, r['y'] + 18
        page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x + 6, y + 8, steps=2); return x, y
    M['layout'] = W("[...document.querySelectorAll('#st-inner .wbgrid > [data-bc]')].map(e => [e.dataset.bc, parseInt(e.style.left), parseInt(e.style.top)])")
    grid = R('#st-inner .wbgrid')

    # 그림 1 — 편집 모드(연필) · 카드 안에서 줄 끌기(k3을 맨 위로)
    g0 = R(card('g1'))
    shot(page, f'{TMP}/rep64-before.png', {'x': g0['x'] - 14, 'y': g0['y'] - 14, 'width': g0['w'] + 28, 'height': g0['h'] + 28})
    M['before'] = {'w': g0['w'] + 28, 'h': g0['h'] + 28, 'edb': rel(R(card('g1') + ' > .fhead .wbg-edb'), {'x': g0['x'] - 14, 'y': g0['y'] - 14})}
    page.click(card('g1') + ' > .fhead .wbg-edb'); page.wait_for_timeout(700)
    page.mouse.move(1170, 1290); W("Canvas.select(null)"); page.wait_for_timeout(300)
    k1r = R(row('g1', 'k1'))
    press_row('g1', 'k3')
    page.mouse.move(k1r['x'] + 150, k1r['y'] + 8, steps=12); page.wait_for_timeout(600)
    g = R(card('g1')); gh = R('#st-inner .wbgrid > .wbk-ghost'); ph = R(row('g1', 'k3'))
    c1 = {'x': g['x'] - 14, 'y': g['y'] - 14, 'width': max(g['x'] + g['w'], gh['x'] + gh['w']) + 14 - (g['x'] - 14), 'height': max(g['h'], gh['y'] + gh['h'] - g['y']) + 28}
    shot(page, f'{TMP}/rep64-sort.png', c1)
    M['sort'] = {'w': c1['width'], 'h': c1['height'], 'edb': rel(R(card('g1') + ' > .fhead .wbg-edb'), c1), 'cnt': rel(R(card('g1') + ' > .fhead .fcnt'), c1), 'gh': rel(gh, c1), 'ph': rel(ph, c1),
                 'grip': rel(R(row('g1', 'k2') + ' > .wbk-h .wbk-grip'), c1), 'order': W(f"[...document.querySelectorAll('{card('g1')} > .wbg-b > .wbk')].map(r => r.dataset.kid)")}
    page.mouse.up(); page.wait_for_timeout(900)
    M['sorted'] = W("[S.groups.g1.ko, Undo.stack.map(e => e.label)]")
    page.mouse.move(1170, 1290); W("Canvas.select(null)"); page.wait_for_timeout(300)

    # 그림 2 — 줄을 카드 밖 빈 칸으로(그룹에서 빼기): k1을 첫 줄 글 위젯 아래로
    t1 = R(card('t1'))
    press_row('g1', 'k1')
    page.mouse.move(t1['x'] + 150, t1['y'] + t1['h'] + 24, steps=14); page.wait_for_timeout(700)
    gh = R('#st-inner .wbgrid > .wbk-ghost'); ph = R('#st-inner .wbgrid > .wbph'); pl = R('#st-inner .wbgrid > .wbout'); g = R(card('g1'))
    top = t1['y'] - 16; c2 = {'x': grid['x'] - 18, 'y': top, 'width': g['x'] + g['w'] + 16 - (grid['x'] - 18), 'height': max(ph['y'] + ph['h'], g['y'] + g['h'], gh['y'] + gh['h']) + 18 - top}
    shot(page, f'{TMP}/rep64-out-a.png', c2)
    M['out'] = {'w': c2['width'], 'h': c2['height'], 'gh': rel(gh, c2), 'ph': rel(ph, c2), 'pill': rel(pl, c2), 'g': rel(g, c2), 'pilltx': W("document.querySelector('#st-inner .wbgrid > .wbout').textContent")}
    page.mouse.up(); page.wait_for_timeout(1000)
    W(STYLE, ['mk-hide', ''])
    page.mouse.move(1170, 1290); page.wait_for_timeout(300)
    nk = R(card('k1')); g = R(card('g1'))
    c3 = {'x': grid['x'] - 18, 'y': top, 'width': g['x'] + g['w'] + 16 - (grid['x'] - 18), 'height': max(nk['y'] + nk['h'], g['y'] + g['h']) + 18 - top}
    shot(page, f'{TMP}/rep64-out-b.png', c3)
    to = R('#toast')
    if to: shot(page, f'{TMP}/rep64-out-toast.png', {'x': to['x'] - 4, 'y': to['y'] - 4, 'width': to['w'] + 8, 'height': to['h'] + 8})
    M['out2'] = {'w': c3['width'], 'h': c3['height'], 'k1': rel(nk, c3), 'g': rel(g, c3), 'toast': {'w': to['w'] + 8, 'h': to['h'] + 8} if to else None,
                 'state': W("[S.items.k1.group || null, S.items.k1.bp, S.groups.g1.ko, (document.getElementById('toast') || {}).textContent]")}
    W(STYLE, ['mk-hide', HIDE])
    W("undo()"); page.wait_for_timeout(900)
    page.mouse.move(1170, 1290); W("Canvas.select(null)"); page.wait_for_timeout(300)

    # 그림 3 — 다른 그룹 카드로: k2를 여주 쪽 카드 위로
    g2 = R(card('g2')); k5r = R(row('g2', 'k5'))
    press_row('g1', 'k2')
    page.mouse.move(g2['x'] + 125, k5r['y'] + k5r['h'] / 2, steps=14); page.wait_for_timeout(700)
    gd = R(card('g2')); pl = R('#st-inner .wbgrid > .wbin:not(.wbout)'); gh = R('#st-inner .wbgrid > .wbk-ghost'); g1r = R(card('g1'))
    x0 = min(g1r['x'], gd['x']) - 16; x1 = max(g1r['x'] + g1r['w'], gd['x'] + gd['w'], gh['x'] + gh['w']) + 16; y0 = min(g1r['y'], gd['y'], pl['y']) - 16; y1 = max(g1r['y'] + g1r['h'], gd['y'] + gd['h'], gh['y'] + gh['h']) + 18
    x1 = min(x1, 1178); c4 = {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}   # 화면 밖까지 자르면 창을 넓혀 찍어서(판이 다시 놓임) 화면 안으로만
    shot(page, f'{TMP}/rep64-in-a.png', c4)
    M['in'] = {'w': c4['width'], 'h': c4['height'], 'g2': rel(gd, c4), 'pill': rel(pl, c4), 'gh': rel(gh, c4), 'g1': rel(g1r, c4), 'pilltx': W("document.querySelector('#st-inner .wbgrid > .wbin:not(.wbout)').textContent")}
    page.mouse.up(); page.wait_for_timeout(1000)
    W(STYLE, ['mk-hide', ''])
    page.mouse.move(1170, 1290); W("Canvas.select(null)"); page.wait_for_timeout(300)
    gb = R(card('g2')); rw = R(row('g2', 'k2'))
    c5 = {'x': gb['x'] - 16, 'y': gb['y'] - 26, 'width': gb['w'] + 32, 'height': gb['h'] + 26 + 18}
    shot(page, f'{TMP}/rep64-in-b.png', c5)
    to = R('#toast')
    if to: shot(page, f'{TMP}/rep64-in-toast.png', {'x': to['x'] - 4, 'y': to['y'] - 4, 'width': to['w'] + 8, 'height': to['h'] + 8})
    M['in2'] = {'w': c5['width'], 'h': c5['height'], 'row': rel(rw, c5), 'toast': {'w': to['w'] + 8, 'h': to['h'] + 8} if to else None,
                'state': W("[S.items.k2.group, (document.getElementById('toast') || {}).textContent]")}
    W(STYLE, ['mk-hide', HIDE])
    M['ver'] = W("document.getElementById('ver').textContent")
    json.dump(M, open(f'{TMP}/rep64.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['ver'], M['sort']['order'], M['sorted'], M['out']['pilltx'], M['out2']['state'], M['in']['pilltx'], M['in2']['state'], 'errs', errs[:3]); b.close(); srv.shutdown(); srv.server_close()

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
    M = json.load(open(f'{TMP}/rep64.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)
    os.makedirs(OUT, exist_ok=True)
    P = 18; L = 22; GAP = 30

    # 그림 1 — 편집 모드 · 줄 차례
    ma, mb = M['before'], M['sort']
    k = min(0.9, (800 - (P + L) - GAP - (P + 20)) / (ma['w'] + mb['w'])); WA, WB = round(ma['w'] * k), round(mb['w'] * k)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 20}px {P}px {P + L}px;width:{P + L + WA + GAP + WB + P + 20}px;box-sizing:border-box;display:flex;gap:{GAP}px;align-items:flex-start">
      <div><div style="{CAPCSS};margin:0 0 6px">보드의 그룹 카드 — 머리에 연필</div><img id="mk-a" src="{d64(f'{TMP}/rep64-before.png')}" style="display:block;width:{WA}px;border:1px solid #DDD8CE;border-radius:8px"></div>
      <div><div style="{CAPCSS};margin:0 0 6px">연필을 누른 뒤 — 맨 아래 줄을 맨 위로 끄는 중</div><img id="mk-b" src="{d64(f'{TMP}/rep64-sort.png')}" style="display:block;width:{WB}px;border:1px solid #DDD8CE;border-radius:8px"></div></div>""")
    A, Bi = R('#mk-a'), R('#mk-b')
    XA = lambda v: A['x'] + 1 + v * k; YA = lambda v: A['y'] + 1 + v * k
    XB = lambda v: Bi['x'] + 1 + v * k; YB = lambda v: Bi['y'] + 1 + v * k
    e0, e1, cn, gh, ph, gr = ma['edb'], mb['edb'], mb['cnt'], mb['gh'], mb['ph'], mb['grip']
    nums = [(1, XA(e0['x'] + e0['w'] / 2), YA(e0['y']) - 16),
            (2, XB(cn['x']) - 16, YB(cn['y'] + cn['h'] / 2)),
            (3, XB(gr['x']) - 15, YB(gr['y'] + gr['h'] / 2)),
            (4, XB(gh['x'] + gh['w']) + 16, YB(gh['y'] + gh['h'] / 2)),
            (5, XB(ph['x']) - 15, YB(ph['y'] + ph['h'] / 2))]
    legend = {'x': P + L, 'y': max(A['y'] + A['h'], Bi['y'] + Bi['h']) + 14, 'w': WA + GAP + WB, 'head': '그룹 카드 편집 — 연필을 누르면 안의 줄을 끌어 차례 바꾸기',
              'rows': [(1, '<b>연필</b>(X 앞) — 누르면 편집 모드, 다시 누르면 끝. 머리 우클릭 메뉴의 ‘편집’도 같아요'),
                       (2, '<b>편집 중</b> — 카드 테가 포인트 색. 안의 줄은 모두 접혀요(펼쳐 둔 줄은 편집을 끝내면 다시 펼쳐져요)'),
                       (3, '<b>손잡이</b> — 줄마다 왼쪽에. 줄을 누르기만 하면 고르기, 잡고 끌면 옮기기'),
                       (4, '<b>손을 따라오는 줄</b> — 카드 안에서 위아래로 끌면 다른 줄이 비켜 줘요'),
                       (5, '<b>들어갈 자리(점선)</b> — 놓으면 그 차례로. 되돌리기 한 번 · <b>Esc</b> = 그만두기'),
                       ('', '<span class="s">줄 차례는 보드에서만 바뀌어요 — 작업대의 자리와 레이어 창 차례는 그대로(아래 ‘답 주실 것’ 1).</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v6.4 그림 1 - 그룹 카드 편집 줄 차례.png')

    # 그림 2 — 그룹에서 빼기
    ma, mb = M['out'], M['out2']
    k = min(0.9, (800 - (P + L) - GAP - (P + 20)) / (ma['w'] + mb['w'])); WA, WB = round(ma['w'] * k), round(mb['w'] * k)
    tw = mb['toast']
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 20}px {P}px {P + L}px;width:{P + L + WA + GAP + WB + P + 20}px;box-sizing:border-box;display:flex;gap:{GAP}px;align-items:flex-start">
      <div><div style="{CAPCSS};margin:0 0 6px">편집 중인 카드의 줄을 카드 밖 빈 칸으로 끄는 중</div><img id="mk-a" src="{d64(f'{TMP}/rep64-out-a.png')}" style="display:block;width:{WA}px;border:1px solid #DDD8CE;border-radius:8px"></div>
      <div><div style="{CAPCSS};margin:0 0 6px">놓은 뒤 — 그 칸에 카드로</div><img id="mk-b" src="{d64(f'{TMP}/rep64-out-b.png')}" style="display:block;width:{WB}px;border:1px solid #DDD8CE;border-radius:8px">
        {f'<img id="mk-t" src="{d64(f"{TMP}/rep64-out-toast.png")}" style="display:block;width:{min(WB, round(tw["w"] * 0.8))}px;margin-top:12px">' if tw else ''}</div></div>""")
    A, Bi = R('#mk-a'), R('#mk-b'); Tt = R('#mk-t')
    XA = lambda v: A['x'] + 1 + v * k; YA = lambda v: A['y'] + 1 + v * k
    XB = lambda v: Bi['x'] + 1 + v * k; YB = lambda v: Bi['y'] + 1 + v * k
    pl, ph, g, nk = ma['pill'], ma['ph'], ma['g'], mb['k1']
    nums = [(1, XA(pl['x'] + pl['w']) + 16, YA(pl['y'] + pl['h'] / 2)),
            (2, XA(ph['x']) + 2, YA(ph['y'] + ph['h']) - 18),
            (3, XA(g['x'] + g['w']) - 4, YA(g['y']) - 14),
            (4, XB(nk['x'] + nk['w']) - 4, YB(nk['y']) - 14)]
    if Tt: nums.append((5, Tt['x'] + Tt['w'] + 16, Tt['y'] + Tt['h'] / 2))
    bottom = max(A['y'] + A['h'], (Tt['y'] + Tt['h']) if Tt else Bi['y'] + Bi['h'])
    legend = {'x': P + L, 'y': bottom + 14, 'w': WA + GAP + WB, 'head': '그룹에서 빼기 — 편집 중인 줄을 카드 밖 빈 칸에 놓기',
              'rows': [(1, '<b>‘남주 쪽’에서 빼기</b> — 손이 카드 밖으로 나가면 떠요'),
                       (2, '<b>놓일 칸(점선)</b> — 카드가 되었을 때의 크기 그대로. 다른 카드 위면 그 위아래로(카드 끌기와 같아요)'),
                       (3, '<b>줄이 빠진 그룹 카드</b> — 손이 카드 안으로 돌아오면 다시 차례 바꾸기'),
                       (4, '<b>놓은 칸에 카드로</b> — 작업대에서는 그룹 상자 옆으로 나와요'),
                       (5, '<b>알림 · 되돌리기</b> — 되돌리면 그룹 안 그 차례로 돌아가요'),
                       ('', '<span class="s">줄 우클릭 메뉴의 ‘그룹에서 빼기’도 전처럼 있어요(편집 모드가 아니어도).</span>')]}
    if not Tt: legend['rows'] = [r for r in legend['rows'] if r[0] != 5]
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v6.4 그림 2 - 줄을 카드 밖으로 그룹에서 빼기.png')

    # 그림 3 — 다른 그룹으로
    ma, mb = M['in'], M['in2']
    k = min(0.9, (800 - (P + L) - GAP - (P + 20)) / (ma['w'] + mb['w'])); WA, WB = round(ma['w'] * k), round(mb['w'] * k)
    tw = mb['toast']
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 20}px {P}px {P + L}px;width:{P + L + WA + GAP + WB + P + 20}px;box-sizing:border-box;display:flex;gap:{GAP}px;align-items:flex-start">
      <div><div style="{CAPCSS};margin:0 0 6px">‘남주 쪽’의 줄을 ‘여주 쪽’ 카드 위로 끄는 중</div><img id="mk-a" src="{d64(f'{TMP}/rep64-in-a.png')}" style="display:block;width:{WA}px;border:1px solid #DDD8CE;border-radius:8px"></div>
      <div><div style="{CAPCSS};margin:0 0 6px">놓은 뒤</div><img id="mk-b" src="{d64(f'{TMP}/rep64-in-b.png')}" style="display:block;width:{WB}px;border:1px solid #DDD8CE;border-radius:8px">
        {f'<img id="mk-t" src="{d64(f"{TMP}/rep64-in-toast.png")}" style="display:block;width:{min(WB, round(tw["w"] * 0.8))}px;margin-top:12px">' if tw else ''}</div></div>""")
    A, Bi = R('#mk-a'), R('#mk-b'); Tt = R('#mk-t')
    XA = lambda v: A['x'] + 1 + v * k; YA = lambda v: A['y'] + 1 + v * k
    XB = lambda v: Bi['x'] + 1 + v * k; YB = lambda v: Bi['y'] + 1 + v * k
    pl, g2, rw = ma['pill'], ma['g2'], mb['row']
    nums = [(1, XA(pl['x'] + pl['w']) + 12, YA(pl['y']) - 10),
            (2, XA(g2['x']) + 24, YA(g2['y'] + g2['h']) + 18),
            (3, XB(rw['x'] + rw['w']) + 16, YB(rw['y'] + rw['h'] / 2))]
    if Tt: nums.append((4, Tt['x'] + Tt['w'] + 16, Tt['y'] + Tt['h'] / 2))
    bottom = max(A['y'] + A['h'], (Tt['y'] + Tt['h']) if Tt else Bi['y'] + Bi['h'])
    legend = {'x': P + L, 'y': bottom + 14, 'w': WA + GAP + WB, 'head': '다른 그룹으로 — 편집 중인 줄을 다른 그룹 카드 위에 놓기',
              'rows': [(1, '<b>‘여주 쪽’에 넣기</b> — 손이 다른 그룹 카드 몸 위에 오면 떠요(빼기 알약 대신)'),
                       (2, '<b>진해진 테</b> — 들어갈 그룹'),
                       (3, '<b>줄 맨 끝에</b> — 작업대에서도 그 그룹 상자 안(안의 것 아래 빈 자리)'),
                       (4, '<b>알림 · 되돌리기</b> — 되돌리면 원래 그룹 그 차례로'),
                       ('', '<span class="s">같은 구역의 그룹에만 들어가요.</span>')]}
    if not Tt: legend['rows'] = [r for r in legend['rows'] if r[0] != 4]
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v6.4 그림 3 - 다른 그룹 카드로.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        (cap if sys.argv[1:] == ['cap'] else compose)(pw)
