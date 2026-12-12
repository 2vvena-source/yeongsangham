# 영상함 그림 도구(dev/fig) — v6.1 보고 그림 넷: 보드 · 카드 X · 그룹 카드 · 레이어 창
# 쓰는 법(cd dev/fig): python3 rep61.py cap → python3 rep61.py compose → /tmp/vbox-fig/out/v6.1 그림 1~4 - ….png
import os, sys, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright

OUT = '/tmp/vbox-fig/out'; TMP = '/tmp/vbox-fig'
THUMBS = [('craftAAAAA1', 'craft'), ('rofanCCCCC3', 'rofan'), ('clicheDDDD4', 'cliche'), ('hookFFFFFF6', 'hook'), ('rainEEEEEE5', 'rain')]
SEED = r"""() => { const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), now = Date.now();
  const v = (id, vid, t, ch, x, y, ex) => Object.assign({ kind: 'video', zone: Z.id, x, y, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: ch, dur: '12:30', memo: '', createdAt: now }, ex || {});
  tx(null, put => {
    put('pages', P.id, Object.assign({}, P, { name: '지금 볼 것' }));
    put('tabs', T.id, Object.assign({}, T, { name: '작법' }));
    put('zones', Z.id, Object.assign({}, Z, { name: '구조 공부' }));
    put('items', 'v1', v('v1', 'craftAAAAA1', '3막 구조를 1시간에', '작법 교실', 24, 40, { memo: '2부 플롯 점검할 때 다시 — 미드포인트 장면에서 멈추고 메모', dur: '58:12' }));
    put('items', 'v2', v('v2', 'rofanCCCCC3', '로판 첫 화 분석', '웹소설 연구소', 344, 40, { dur: '24:05' }));
    put('items', 'v4', v('v4', 'clicheDDDD4', '클리셰 모음(나중에)', '채널', 664, 40, { hidden: true }));
    put('items', 't1', { kind: 'text', zone: Z.id, x: 24, y: 340, w: 300, h: 180, z: 2, hidden: false, name: '이번 주 볼 순서', body: '1. 3막 구조\n2. 로판 첫 화\n3. 남주 쪽 두 개', createdAt: now });
    put('groups', 'g1', { zone: Z.id, x: 344, y: 340, w: 640, h: 330, z: 3, name: '남주 쪽', hue: 'n-pink', createdAt: now });
    put('items', 'k1', v('k1', 'hookFFFFFF6', '첫 문장 후킹 연습', '문장 공방', 16, 16, { group: 'g1', memo: '첫 문장에 질문을 던지는 방식 — 내 1화에 써 보기', dur: '9:41' }));
    put('items', 'k2', v('k2', 'rainEEEEEE5', '빗소리 1시간', '잔잔한 소리', 332, 16, { group: 'g1', dur: '1:00:00' }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
HIDE = "#toast,.toast{display:none!important}"
STYLE = "([id, c]) => { let s = document.getElementById(id); if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); } s.textContent = c; }"
d64 = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()

def cap(pw):
    b, ctx, page, errs, srv = launch(pw, width=960, height=860, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s); M = {}
    W(SEED); page.wait_for_timeout(900)
    W(STYLE, ['mk-hide', HIDE])
    W("Box.open(false)"); page.wait_for_timeout(300)
    page.click('#formbtn'); page.wait_for_timeout(1200)
    page.mouse.move(950, 850); W("Canvas.select(null)"); page.wait_for_timeout(400)
    st, fb = R('#st-inner'), R('#formbtn')
    card = lambda id: R(f'#st-inner .wbgrid > [data-bc="{id}"]')
    cs = {k: card(k) for k in ('v1', 'v2', 't1', 'g1')}
    bot = max(c['y'] + c['h'] for c in cs.values())
    # 그림 1 — 보드 전체(머리 띠 아래 탭 줄부터 · 작업대 단추 위 둘레까지)
    c1 = {'x': st['x'], 'y': fb['y'] - 46, 'width': st['w'], 'height': bot + 22 - (fb['y'] - 46)}
    shot(page, f'{TMP}/rep61-board.png', c1)
    rel = lambda r, c: {'x': r['x'] - c['x'], 'y': r['y'] - c['y'], 'w': r['w'], 'h': r['h']}
    M['board'] = {'w': c1['width'], 'h': c1['height'], 'fb': rel(fb, c1), 'cards': {k: rel(v, c1) for k, v in cs.items()}, 'x2': rel(R('#st-inner .wbgrid > [data-bc="v2"] .wbw-x'), c1), 'th1': rel(R('#st-inner .wbgrid > [data-bc="v1"] .vb-th'), c1)}
    # 그림 3 — 그룹 카드 접힘 · 펼침
    g = cs['g1']
    shot(page, f'{TMP}/rep61-g0.png', {'x': g['x'] - 1, 'y': g['y'] - 1, 'width': g['w'] + 2, 'height': g['h'] + 2})
    gq = '#st-inner .wbgrid > [data-bc="g1"]'
    M['g0'] = {'w': g['w'] + 2, 'h': g['h'] + 2, 'row': rel(R(f'{gq} .wbk[data-kid="k1"]'), {'x': g['x'] - 1, 'y': g['y'] - 1}), 'x': rel(R(f'{gq} > .fhead .wbw-x'), {'x': g['x'] - 1, 'y': g['y'] - 1})}
    page.click(f'{gq} .wbk[data-kid="k1"] .wbk-h'); page.wait_for_timeout(900)
    page.mouse.move(950, 850); W("Canvas.select(null)"); page.wait_for_timeout(400)
    W(f"document.querySelector('{gq}').scrollIntoView({{block: 'center'}})"); page.wait_for_timeout(500)   # 펼치면 화면 아래로 넘침 — 판을 굴려 카드째 보이게
    g = card('g1')
    shot(page, f'{TMP}/rep61-g1.png', {'x': g['x'] - 1, 'y': g['y'] - 1, 'width': g['w'] + 2, 'height': g['h'] + 2})
    o = {'x': g['x'] - 1, 'y': g['y'] - 1}
    M['g1'] = {'w': g['w'] + 2, 'h': g['h'] + 2, 'row': rel(R(f'{gq} .wbk[data-kid="k1"]'), o), 'body': rel(R(f'{gq} .wbk[data-kid="k1"] > .wbw-b'), o), 'row2': rel(R(f'{gq} .wbk[data-kid="k2"]'), o)}
    page.click(f'{gq} .wbk[data-kid="k1"] .wbk-h'); page.wait_for_timeout(900)
    page.mouse.move(950, 850); W("Canvas.select(null)"); W("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(500)
    # 그림 2 — 카드 X 뒤(빈 자리 · 알림)
    v2 = card('v2')
    W(STYLE, ['mk-hide', ''])
    page.click('#st-inner .wbgrid > [data-bc="v2"] .wbw-x'); page.wait_for_timeout(700)
    page.mouse.move(950, 700); W("Canvas.select(null)"); page.wait_for_timeout(250)
    gr = R('#st-inner .wbgrid'); bot2 = max(c['y'] + c['h'] for c in [card('v1'), card('t1'), card('g1')])
    c2 = {'x': gr['x'] - 14, 'y': gr['y'] - 14, 'width': gr['w'] + 28, 'height': bot2 + 14 - (gr['y'] - 14)}
    ts = R('#toast'); tb = W("(() => { const b = [...document.querySelectorAll('#toast button')].find(x => x.textContent.includes('되돌리기')); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()")
    shot(page, f'{TMP}/rep61-xtoast.png', {'x': ts['x'] - 2, 'y': ts['y'] - 2, 'width': ts['w'] + 4, 'height': ts['h'] + 4})
    shot(page, f'{TMP}/rep61-xafter.png', c2)
    M['x'] = {'w': c2['width'], 'h': c2['height'], 'slot': rel(v2, c2), 'g1': rel(card('g1'), c2), 'tw': ts['w'] + 4, 'th': ts['h'] + 4, 'tb': rel(tb, {'x': ts['x'] - 2, 'y': ts['y'] - 2}) if tb else None, 'ttext': W("document.getElementById('toast').textContent")}
    W(STYLE, ['mk-hide', HIDE]); page.wait_for_timeout(200)
    # 그림 4 — 레이어 창(보드를 보는 동안 · v2는 내린 채)
    W("Layers.open(true)"); page.wait_for_timeout(700)
    page.mouse.move(20, 850); page.wait_for_timeout(300)
    lw = R('#wbl')
    c4 = {'x': lw['x'] - 1, 'y': lw['y'] - 1, 'width': lw['w'] + 2, 'height': lw['h'] + 2}
    shot(page, f'{TMP}/rep61-layers.png', c4)
    row = lambda id: rel(R(f'#wbl .wbl-r[data-id="{id}"]'), c4)
    eye = lambda id: rel(R(f'#wbl .wbl-r[data-id="{id}"] .ey'), c4)
    M['l'] = {'w': c4['width'], 'h': c4['height'], 'chip': rel(R('#wbl .wbl-bdc'), c4), 'v2': row('v2'), 'v4': row('v4'), 'v1': row('v1'), 'e2': eye('v2'), 'e4': eye('v4')}
    M['ver'] = W("document.getElementById('ver').textContent")
    json.dump(M, open(f'{TMP}/rep61.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['ver'], 'errs', errs[:3]); b.close(); srv.shutdown(); srv.server_close()

def page_for(pw, w=900, h=1100):
    b, ctx, page, errs, srv = launch(pw, width=w, height=h, scale=2)
    page.goto(URL); page.wait_for_timeout(1500)
    page.evaluate(STYLE, ['mk-hide', HIDE + "#app,.app{visibility:hidden}"])
    return b, page, errs, srv

def put(page, html):
    page.evaluate("(h) => { document.querySelectorAll('#mk-comp, .fx-n, .fx-leg, .fx-ring').forEach(e => e.remove()); document.body.insertAdjacentHTML('beforeend', h); }", html); page.wait_for_timeout(500)

CAPCSS = "font:700 13.5px/1.3 var(--font-gm);color:#6E6A62"
def finish(page, name, extra_h=0):
    leg = rect(page, '.fx-leg')
    if leg: page.evaluate("(h) => { document.getElementById('mk-comp').style.minHeight = h + 'px'; }", leg['y'] + leg['h'] + 18); page.wait_for_timeout(150)
    cp = rect(page, '#mk-comp')
    hh = cp['h'] + extra_h
    shot(page, f'{OUT}/{name}', {'x': 0, 'y': 0, 'width': cp['w'], 'height': hh}); print(name, round(cp['w']), round(hh))

def compose(pw):
    M = json.load(open(f'{TMP}/rep61.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)

    # 그림 1 — 보드
    m = M['board']; k = 0.86; P = 18
    W1 = round(m['w'] * k)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px;width:{W1 + 2 * P}px;box-sizing:border-box">
      <img id="mk-i" src="{d64(f'{TMP}/rep61-board.png')}" style="display:block;width:{W1}px;border:1px solid #DDD8CE;border-radius:8px"></div>""")
    I = R('#mk-i'); X = lambda v: I['x'] + 1 + v * k; Y = lambda v: I['y'] + 1 + v * k
    fb, cd, x2, th = m['fb'], m['cards'], m['x2'], m['th1']
    nums = [(1, X(fb['x'] + fb['w'] / 2), Y(fb['y']) - 4 - 15),
            (2, X(th['x']) + 22, Y(th['y']) + 22),
            (3, X(cd['g1']['x']) - 12, Y(cd['g1']['y']) + 20),
            (4, X(x2['x'] + x2['w'] / 2), Y(x2['y'] + x2['h']) + 19)]
    legend = {'x': P, 'y': I['y'] + I['h'] + 14, 'w': W1, 'head': '보드 — [작업대]를 끄면',
              'rows': [(1, '<b>[작업대] 단추</b> — 끄면 보드, 다시 누르면 작업대예요. 소분류마다 따로 기억해요(이 기기)'),
                       (2, '<b>카드</b> — 구역에 놓인 것이 처음부터 전부 올라와요(작업대에서 닫아 둔 것만 빠짐). 줄 폭은 판 폭에 맞춰 늘고 줄어요'),
                       (3, '<b>그룹</b> — 카드 한 장. 안의 것이 한 줄씩(→ 그림 3)'),
                       (4, '<b>X</b> — 보드에서만 내려요. 작업대에는 그대로(→ 그림 2)'),
                       ('', '<span class="s">이어보기 · 스크랩존도 같아요. ‘전체’는 지금 그대로예요. 끌어 옮기기는 다음 판(v6.1.1)이에요.</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    for r in [(X(fb['x']) - 4, Y(fb['y']) - 4, fb['w'] * k + 8, fb['h'] * k + 8), (X(x2['x']) - 3, Y(x2['y']) - 3, x2['w'] * k + 6, x2['h'] * k + 6)]: ring(page, *r)
    finish(page, 'v6.1 그림 1 - 보드.png')

    # 그림 2 — 카드 X 뒤
    m = M['x']; k = 0.8; P = 18
    W2 = round(m['w'] * k); TW = round(m['tw'] * k)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px;width:{W2 + 2 * P}px;box-sizing:border-box">
      <div style="{CAPCSS};margin:0 0 6px">‘로판 첫 화 분석’ 카드의 X를 누른 뒤</div>
      <img id="mk-i" src="{d64(f'{TMP}/rep61-xafter.png')}" style="display:block;width:{W2}px;border:1px solid #DDD8CE;border-radius:8px">
      <div style="{CAPCSS};margin:14px 0 6px">아래에 뜨는 알림</div>
      <img id="mk-t" src="{d64(f'{TMP}/rep61-xtoast.png')}" style="display:block;width:{TW}px;margin-left:{round((W2 - TW) / 2)}px"></div>""")
    I = R('#mk-i'); T = R('#mk-t'); X = lambda v: I['x'] + 1 + v * k; Y = lambda v: I['y'] + 1 + v * k
    sl, tb = m['slot'], m['tb']
    nums = [(1, X(sl['x'] + sl['w'] / 2), Y(sl['y'] + sl['h'] / 2))]
    if tb: nums.append((2, T['x'] + (tb['x'] + tb['w']) * k + 22, T['y'] + (tb['y'] + tb['h'] / 2) * k))
    legend = {'x': P, 'y': T['y'] + T['h'] + 16, 'w': W2, 'head': '카드의 X — 보드에서만 내리기',
              'rows': [(1, '<b>내린 카드 자리</b> — 빈 채로 남아요. 아래 카드(남주 쪽)는 올라오지 않고 그대로예요'),
                       (2, '<b>[되돌리기]</b> — 제자리로 돌아와요. 작업대에는 처음부터 그대로 있어요'),
                       ('', '<span class="s">내린 카드는 레이어 창의 눈으로도 다시 올려요(→ 그림 4)</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(200)
    ring(page, X(sl['x']), Y(sl['y']), sl['w'] * k, sl['h'] * k)
    finish(page, 'v6.1 그림 2 - 카드 X.png')

    # 그림 3 — 그룹 카드
    m0, m1 = M['g0'], M['g1']; k = 0.9; P = 18; L = 34; GAP = 46
    A, B = round(m0['w'] * k), round(m1['w'] * k)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P}px {P}px {P + L}px;width:{P + L + A + GAP + B + P}px;box-sizing:border-box;display:flex;gap:{GAP}px;align-items:flex-start">
      <div><div style="{CAPCSS};margin:0 0 6px">접힘</div><img id="mk-a" src="{d64(f'{TMP}/rep61-g0.png')}" style="display:block;width:{A}px"></div>
      <div><div style="{CAPCSS};margin:0 0 6px">첫 줄을 누른 뒤 — 펼침</div><img id="mk-b" src="{d64(f'{TMP}/rep61-g1.png')}" style="display:block;width:{B}px"></div></div>""")
    Ia, Ib = R('#mk-a'), R('#mk-b')
    r0, xb, body = m0['row'], m0['x'], m1['body']
    nums = [(1, Ia['x'] - 19, Ia['y'] + (r0['y'] + r0['h'] / 2) * k),
            (2, Ib['x'] - 23, Ib['y'] + (body['y'] + body['h'] / 2) * k),
            (3, Ia['x'] + (xb['x'] + xb['w'] / 2) * k, Ia['y'] - 16)]
    legend = {'x': P + L, 'y': max(Ia['y'] + Ia['h'], Ib['y'] + Ib['h']) + 16, 'w': A + GAP + B, 'head': '그룹 카드 — 안의 것이 한 줄씩',
              'rows': [(1, '<b>줄</b> — 누르면 그 자리에서 펼쳐져요. 다시 누르면 접혀요(펼친 것은 기억해요)'),
                       (2, '<b>펼친 줄</b> — 작업대 위젯 몸 그대로예요. 썸네일을 누르면 보면서 메모, 메모 칸에 바로 써요'),
                       (3, '<b>그룹 카드의 X</b> — 그룹째 보드에서 내려요(작업대 상자는 그대로)'),
                       ('', '<span class="s">그룹 머리를 우클릭(폰은 길게) — 이름 · 색 · 모두 펼치기 · 모두 접기 · 작업대에서 보기</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(200)
    ring(page, Ia['x'] + xb['x'] * k - 3, Ia['y'] + xb['y'] * k - 3, xb['w'] * k + 6, xb['h'] * k + 6)
    finish(page, 'v6.1 그림 3 - 그룹 카드.png')

    # 그림 4 — 레이어 창
    m = M['l']; k = 1.15; P = 18; L = 36; LW = 330
    A = round(m['w'] * k)
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P + 30}px {P}px {P}px {P + L}px;width:{P + L + A + 24 + LW + P}px;box-sizing:border-box">
      <img id="mk-i" src="{d64(f'{TMP}/rep61-layers.png')}" style="display:block;width:{A}px"></div>""")
    I = R('#mk-i'); X = lambda v: I['x'] + v * k; Y = lambda v: I['y'] + v * k
    ch, r2, r4, r1 = m['chip'], m['v2'], m['v4'], m['v1']
    nums = [(1, X(ch['x'] + ch['w'] / 2), I['y'] - 17),
            (2, I['x'] - 20, Y(r2['y'] + r2['h'] / 2)),
            (3, I['x'] - 20, Y(r4['y'] + r4['h'] / 2)),
            (4, I['x'] - 20, Y(r1['y'] + r1['h'] / 2))]
    legend = {'x': I['x'] + I['w'] + 24, 'y': I['y'], 'w': LW, 'head': '레이어 창 — 보드를 보는 동안',
              'rows': [(1, '<b>‘보드’</b> — 지금 눈이 ‘보드에 보이기’라는 뜻이에요'),
                       (2, '<b>보드에서 내린 것</b> — 감은 눈. 눈을 누르면 다시 올라와요(빈 자리가 있으면 제자리)'),
                       (3, '<b>작업대에서 닫아 둔 것</b> — 감은 눈. 눈을 누르면 보드와 작업대 둘 다에 보여요'),
                       (4, '<b>줄을 누르면</b> — 보드의 그 카드가 골라져요'),
                       ('', '<span class="s">작업대로 돌아가면 눈은 원래대로 ‘작업대에 보이기’예요</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(200)
    for e in (m['e2'], m['e4']): ring(page, X(e['x']) - 3, Y(e['y']) - 3, e['w'] * k + 6, e['h'] * k + 6)
    finish(page, 'v6.1 그림 4 - 레이어 창.png')
    print('errs', errs[:3]); b.close(); srv.shutdown(); srv.server_close()

os.makedirs(OUT, exist_ok=True)
with sync_playwright() as pw:
    if sys.argv[1] == 'cap': cap(pw)
    else: compose(pw)
