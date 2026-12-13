# 영상함 그림 도구(dev/fig) — v6.2.1 · v6.3 보고 그림 셋: 썸네일로 고르기 · 보드 카드 끌어 옮기기 · 그룹 카드에 넣기
# 쓰는 법(cd dev/fig): python3 rep63.py cap → python3 rep63.py compose → /tmp/vbox-fig/out/v6.2.1 그림 · v6.3 그림 1~2 - ….png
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
    b, ctx, page, errs, srv = launch(pw, width=960, height=1300, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s); M = {}
    W("Box.open(false)"); page.wait_for_timeout(300)
    Z = W(SEED); page.wait_for_timeout(900)
    W(STYLE, ['mk-hide', HIDE])
    page.mouse.move(950, 1290); W("Canvas.select(null)"); page.wait_for_timeout(300)
    rel = lambda r, c: {'x': r['x'] - c['x'], 'y': r['y'] - c['y'], 'w': r['w'], 'h': r['h']}

    # 그림 0 — v6.2.1 Ctrl+썸네일 = 고르기(작업대)
    for i in ('v1', 'v2'):
        th = R(f'#st-inner .wbw[data-wb="{i}"] .vb-th'); page.keyboard.down('Control'); page.mouse.click(th['x'] + th['w'] * 0.62, th['y'] + th['h'] * 0.55); page.keyboard.up('Control'); page.wait_for_timeout(350)
    page.mouse.move(950, 1290); page.wait_for_timeout(200)
    v1, v2 = R('#st-inner .wbw[data-wb="v1"]'), R('#st-inner .wbw[data-wb="v2"]')
    c0 = {'x': v1['x'] - 30, 'y': v1['y'] - 40, 'width': v2['x'] + v2['w'] + 12 - (v1['x'] - 30), 'height': v1['h'] + 64}
    shot(page, f'{TMP}/rep63-th.png', c0)
    bar = R('#vb-pickbar')
    shot(page, f'{TMP}/rep63-bar.png', {'x': bar['x'] - 3, 'y': bar['y'] - 3, 'width': bar['w'] + 6, 'height': bar['h'] + 6})
    M['th'] = {'w': c0['width'], 'h': c0['height'], 'th1': rel(R('#st-inner .wbw[data-wb="v1"] .vb-th'), c0), 'th2': rel(R('#st-inner .wbw[data-wb="v2"] .vb-th'), c0), 'v2': rel(v2, c0),
               'bar': {'w': bar['w'] + 6, 'h': bar['h'] + 6, 'cnt': rel(R('#vb-pickbar .cnt'), {'x': bar['x'] - 3, 'y': bar['y'] - 3})}, 'ids': W("Pick.ids()"), 'cnt': W("document.querySelector('#vb-pickbar .cnt').textContent")}
    W("Pick.stop(); Canvas.select(null)"); page.wait_for_timeout(300)

    # 보드로
    page.click('#formbtn'); page.wait_for_timeout(1300)
    page.mouse.move(950, 1290); W("Canvas.select(null)"); page.wait_for_timeout(300)
    card = lambda i: f'#st-inner .wbgrid > [data-bc="{i}"]'
    def press(i, dx=70):
        r = R(card(i) + (' > .fhead' if i.startswith('g') else ' > .wbw-h')); x, y = r['x'] + dx, r['y'] + 14
        page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x + 8, y + 6, steps=2); return x, y
    M['layout'] = W("[...document.querySelectorAll('#st-inner .wbgrid > [data-bc]')].map(e => [e.dataset.bc, parseInt(e.style.left), parseInt(e.style.top)])")
    grid = R('#st-inner .wbgrid'); lab = R('#st-inner .secband.wbbz')

    # 그림 1 — 끌어 옮기기: v3(첫 줄 v1 아래)를 v1 자리 위쪽 절반으로
    r1 = R(card('v1'))
    press('v3')
    page.mouse.move(r1['x'] + 100, r1['y'] + 140, steps=12); page.wait_for_timeout(500)
    ph = R('#st-inner .wbgrid > .wbph'); dg = R(card('v3')); n1 = R(card('v1')); t1 = R(card('t1'))
    c1 = {'x': grid['x'] - 22, 'y': lab['y'] - 4, 'width': grid['w'] + 44, 'height': n1['y'] + n1['h'] + 26 - (lab['y'] - 4)}
    shot(page, f'{TMP}/rep63-drag.png', c1)
    M['drag'] = {'w': c1['width'], 'h': c1['height'], 'ph': rel(ph, c1), 'dg': rel(dg, c1), 'v1': rel(n1, c1), 'v1o': rel(r1, c1), 't1': rel(t1, c1)}
    page.mouse.up(); page.wait_for_timeout(900)
    M['drop1'] = W("[S.items.v3.bp, S.items.v1.bp, Undo.stack.map(e => e.label)]")
    W("undo()"); page.wait_for_timeout(900)

    # 그림 2 — 그룹 카드에 넣기: v2(둘째 줄 맨 위)를 그룹 카드 몸 위로
    g = R(card('g1')); v2b = R(card('v2'))
    press('v2')
    page.mouse.move(g["x"] + 86, g["y"] + 62, steps=14); page.wait_for_timeout(500)
    gd = R(card('g1')); pl = R('#st-inner .wbgrid > .wbin'); dg2 = R(card('v2'))
    c2 = {'x': g['x'] - 16, 'y': g['y'] - 46, 'width': g['w'] + 34, 'height': max(dg2['y'] + dg2['h'], g['y'] + g['h']) + 16 - (g['y'] - 46)}
    shot(page, f'{TMP}/rep63-in-a.png', c2)
    M['in'] = {'w': c2['width'], 'h': c2['height'], 'g': rel(gd, c2), 'pill': rel(pl, c2), 'dg': rel(dg2, c2), 'v2o': rel(v2b, c2), 'pilltx': W("document.querySelector('#st-inner .wbgrid > .wbin').textContent")}
    page.mouse.up(); page.wait_for_timeout(1000)
    W(STYLE, ['mk-hide', ''])
    W("Canvas.select(null)"); page.mouse.move(950, 1290); page.wait_for_timeout(300)
    gb = R(card('g1')); row = R(f'{card("g1")} .wbk[data-kid="v2"]')
    c3 = {'x': gb['x'] - 16, 'y': gb['y'] - 46, 'width': gb['w'] + 34, 'height': gb['h'] + 46 + 20}
    shot(page, f'{TMP}/rep63-in-b.png', c3)
    to = R('#toast')
    if to: shot(page, f'{TMP}/rep63-toast.png', {'x': to['x'] - 4, 'y': to['y'] - 4, 'width': to['w'] + 8, 'height': to['h'] + 8})
    M['in2'] = {'w': c3['width'], 'h': c3['height'], 'g': rel(gb, c3), 'row': rel(row, c3), 'toast': {'w': to['w'] + 8, 'h': to['h'] + 8} if to else None,
                'state': W("[S.items.v2.group, S.groups.g1.h, (document.getElementById('toast') || {}).textContent]")}
    W(STYLE, ['mk-hide', HIDE])
    M['ver'] = W("document.getElementById('ver').textContent")
    json.dump(M, open(f'{TMP}/rep63.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['ver'], M['th']['ids'], M['th']['cnt'], M['drop1'], M['in2']['state'], 'errs', errs[:3]); b.close(); srv.shutdown(); srv.server_close()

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
    M = json.load(open(f'{TMP}/rep63.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)
    os.makedirs(OUT, exist_ok=True)

    # v6.2.1 그림 — 썸네일로 고르기
    m = M['th']; k = 0.95; P = 18; L = 22
    W0 = round(m['w'] * k); kb = 0.9; WB = round(m['bar']['w'] * kb)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P}px {P}px {P + L}px;width:{max(W0, WB) + 2 * P + L}px;box-sizing:border-box">
      <div style="{CAPCSS};margin:0 0 6px">작업대 — Ctrl(맥 ⌘)을 누른 채 썸네일 둘을 차례로 누른 뒤</div>
      <img id="mk-i" src="{d64(f'{TMP}/rep63-th.png')}" style="display:block;width:{W0}px;border:1px solid #DDD8CE;border-radius:8px">
      <div style="{CAPCSS};margin:16px 0 6px">아래 막대</div>
      <img id="mk-b" src="{d64(f'{TMP}/rep63-bar.png')}" style="display:block;width:{WB}px"></div>""")
    I, B = R('#mk-i'), R('#mk-b'); X = lambda v: I['x'] + 1 + v * k; Y = lambda v: I['y'] + 1 + v * k
    t1, t2 = m['th1'], m['th2']; cnt = m['bar']['cnt']
    nums = [(1, X(t1['x'] + t1['w']) - 22, Y(t1['y']) + 22),
            (2, X(t2['x'] + t2['w']) - 22, Y(t2['y']) + 22),
            (3, B['x'] - 18, B['y'] + B['h'] / 2)]
    legend = {'x': P + L, 'y': B['y'] + B['h'] + 14, 'w': max(W0, WB), 'head': '썸네일로도 고르기 — Ctrl · ⌘ + 썸네일 누르기',
              'rows': [(1, '<b>Ctrl+썸네일</b> — 그 위젯이 골라져요(포인트 색 테). 한 번 더 누르면 풀려요'),
                       (2, '<b>또 Ctrl+썸네일</b> — 하나씩 더해져요(이름 줄 · 몸을 누를 때와 같아요)'),
                       (3, '<b>아래 막대</b> — ‘n개 고름’ · 그룹으로 묶기 · 다른 구역으로 · 지우기'),
                       ('', '<span class="s">새 탭으로 열기는 썸네일을 <b>가운데 단추(휠)</b>로 누르거나 머리의 <b>↗</b>. 그냥 누르면 전처럼 고르는 칸(보면서 메모 · 유튜브에서 보기).</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v6.2.1 그림 - 썸네일로 고르기.png')

    # v6.3 그림 1 — 끌어 옮기기
    m = M['drag']; k = min(0.86, 800 / m['w']); P = 18; L = 22
    W1 = round(m['w'] * k)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P}px {P}px {P + L}px;width:{W1 + 2 * P + L}px;box-sizing:border-box">
      <div style="{CAPCSS};margin:0 0 6px">보드 — ‘비 오는 날 재즈’ 카드의 머리를 잡고 맨 위 카드 자리로 끄는 중</div>
      <img id="mk-i" src="{d64(f'{TMP}/rep63-drag.png')}" style="display:block;width:{W1}px;border:1px solid #DDD8CE;border-radius:8px"></div>""")
    I = R('#mk-i'); X = lambda v: I['x'] + 1 + v * k; Y = lambda v: I['y'] + 1 + v * k
    ph, dg, v1 = m['ph'], m['dg'], m['v1']
    nums = [(1, X(dg['x'] + dg['w'] * 0.64), Y(dg['y'] + 18)),
            (2, X(ph['x'] + ph['w'] * 0.5), Y(ph['y'] + min(60, (dg['y'] - ph['y']) / 2))),
            (3, X(v1['x']) - 15, Y(v1['y'] + v1['h'] - 70))]
    legend = {'x': P + L, 'y': I['y'] + I['h'] + 14, 'w': W1, 'head': '보드 카드 끌어 옮기기 — 머리를 잡고 끌기',
              'rows': [(1, '<b>손을 따라오는 카드</b> — 머리(이름 줄)를 잡고 끌어요. 머리의 단추(↗ · X)를 누른 채로는 안 끌려요'),
                       (2, '<b>놓일 칸(점선)</b> — 다른 카드의 위쪽 절반이면 그 자리로, 아래쪽 절반이면 그 바로 아래로. 빈 곳이면 그 눈금'),
                       (3, '<b>비켜 내려간 카드</b> — 그 줄의 카드가 미끄러져 내려가요. 다른 줄 · 빈자리는 그대로'),
                       ('', '<span class="s">놓으면 되돌리기 한 번(밀린 카드도 함께) · <b>Esc</b> = 그만두기(제자리) · 판 위아래 끝에 대면 저절로 굴러요. 같은 구역 안에서만 옮기고, 작업대의 자리는 그대로예요. 한 번 옮긴 보드는 화면 폭이 바뀌어도 그 배치 그대로예요.</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v6.3 그림 1 - 보드 카드 끌어 옮기기.png')

    # v6.3 그림 2 — 그룹 카드에 넣기
    ma, mb = M['in'], M['in2']; P = 18; L = 22; GAP = 30
    k = min(0.9, (800 - (P + L) - GAP - (P + 20)) / (ma['w'] + mb['w'])); WA, WB2 = round(ma['w'] * k), round(mb['w'] * k)
    tw = mb['toast']
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 20}px {P}px {P + L}px;width:{P + L + WA + GAP + WB2 + P + 20}px;box-sizing:border-box;display:flex;gap:{GAP}px;align-items:flex-start">
      <div><div style="{CAPCSS};margin:0 0 6px">위젯 카드를 그룹 카드 위로 끄는 중</div><img id="mk-a" src="{d64(f'{TMP}/rep63-in-a.png')}" style="display:block;width:{WA}px;border:1px solid #DDD8CE;border-radius:8px"></div>
      <div><div style="{CAPCSS};margin:0 0 6px">놓은 뒤 — 그룹 안 한 줄로</div><img id="mk-b" src="{d64(f'{TMP}/rep63-in-b.png')}" style="display:block;width:{WB2}px;border:1px solid #DDD8CE;border-radius:8px">
        {f'<img id="mk-t" src="{d64(f"{TMP}/rep63-toast.png")}" style="display:block;width:{min(WB2, round(tw["w"] * 0.8))}px;margin-top:12px">' if tw else ''}</div></div>""")
    A, Bi = R('#mk-a'), R('#mk-b'); Tt = R('#mk-t')
    XA = lambda v: A['x'] + 1 + v * k; YA = lambda v: A['y'] + 1 + v * k
    XB = lambda v: Bi['x'] + 1 + v * k; YB = lambda v: Bi['y'] + 1 + v * k
    g, pl, rw = ma['g'], ma['pill'], mb['row']
    nums = [(1, XA(pl['x'] + pl['w']) + 16, YA(pl['y'] + pl['h'] / 2)),
            (2, XA(g['x']) - 13, YA(g['y'] + g['h'] * 0.62)),
            (3, XB(rw['x'] + rw['w']) + 16, YB(rw['y'] + rw['h'] / 2))]
    if Tt: nums.append((4, Tt['x'] + Tt['w'] + 16, Tt['y'] + Tt['h'] / 2))
    bottom = max(A['y'] + A['h'], (Tt['y'] + Tt['h']) if Tt else Bi['y'] + Bi['h'])
    legend = {'x': P + L, 'y': bottom + 14, 'w': WA + GAP + WB2, 'head': '그룹 카드에 넣기 — 위젯 카드를 그룹 카드 위에 놓기',
              'rows': [(1, '<b>‘이름’에 넣기</b> — 손이 그룹 카드 몸 위에 오면 떠요. 이때는 아무 카드도 비키지 않아요'),
                       (2, '<b>진해진 테</b> — 들어갈 그룹. 머리 위아래 틈이면 넣기가 아니라 그 자리로 옮기기'),
                       (3, '<b>그룹 안 한 줄</b> — 작업대에서도 그 그룹 상자 안(안의 것 아래 빈 자리 · 상자가 다 보이게 커짐)'),
                       (4, '<b>알림 · 되돌리기</b> — 되돌리면 카드가 제자리로 돌아와요'),
                       ('', '<span class="s">같은 구역의 그룹에만 들어가요. 그룹 카드끼리는 넣지 않고 자리만 옮겨요.</span>')]}
    if not Tt: legend['rows'] = [r for r in legend['rows'] if r[0] != 4]
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v6.3 그림 2 - 그룹 카드에 넣기.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        (cap if sys.argv[1:] == ['cap'] else compose)(pw)
