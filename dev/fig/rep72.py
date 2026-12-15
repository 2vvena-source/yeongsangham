# 영상함 그림 도구(dev/fig) — v7.2 보고 그림 넷: 상자의 네 갈래 줄 · 영상함 판에 놓기 · 스크랩존 판에 놓기 · (더한 것) 영상함 판 Ctrl+V
# 쓰는 법(cd dev/fig): python3 rep72.py cap → python3 rep72.py compose → /tmp/vbox-fig/out/v7.2 그림 1~4 - ….png
import os, sys, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from rep71 import page_for, put, finish, STYLE, NOANIM, d64, CAPCSS
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test'))
from harness import paste, paste_box

OUT = '/tmp/vbox-fig/out'; TMP = '/tmp/vbox-fig'
THUMBS = [('craftAAAAA1', 'craft'), ('rofanCCCCC3', 'rofan')]
SUNSET = [(250, 176, 120), (238, 122, 92), (176, 92, 132), (62, 42, 72)]
SEED = r"""() => { const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), now = Date.now();
  tx(null, put => {
    put('pages', P.id, Object.assign({}, P, { name: '지금 볼 것' })); put('tabs', T.id, Object.assign({}, T, { name: '작법' }));
    put('zones', Z.id, Object.assign({}, Z, { name: '구조 공부', order: 1 }));
    put('cats', 'cS', { name: '스크랩', space: 'scrap', order: 1024, createdAt: now }); put('pages', 'pS', { cat: 'cS', space: 'scrap', name: '열어 둔 창', icon: 'window', order: 1024, createdAt: now });
    put('tabs', 'tS', { page: 'pS', name: '자료', order: 1024, createdAt: now }); put('zones', 'zS', { tab: 'tS', name: '표지 · 장면', order: 1024, createdAt: now });
  }, { quiet: true, raw: true });
  UI.pv = false; UI.view = 'tab'; saveUI(); Undo.stack.length = 0; App.render(); return Z.id; }"""
MKF = "const mkf = (b64, name) => { const bin = atob(b64); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new File([a], name, { type: 'image/png' }); };"
PASTE_IMG_BOX = "([b64, name]) => { " + MKF + " const dt = new DataTransfer(); dt.items.add(mkf(b64, name)); document.querySelector('#vbx textarea').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"
HIDE = "document.getElementById('toast').classList.remove('on')"
UNFLASH = "document.querySelectorAll('#vbx .vbx-r').forEach(e => e.classList.remove('vbx-flash', 'flash', 'on'))"

def cap(pw):
    M = {}
    b, ctx, page, errs, srv = launch(pw, width=1060, height=760, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s)
    W(SEED); page.wait_for_timeout(700); W(STYLE, ['mk-na', NOANIM]); W("Canvas.select(null)")
    W("Box.open(true)"); page.wait_for_timeout(700); page.mouse.move(200, 750)
    def acts():
        return W("[...document.querySelectorAll('#toast.on .tact')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent, x: r.x, y: r.y, w: r.width, h: r.height }; })")
    def rows():
        return W("[...document.querySelectorAll('#vbx .vbx-r')].map(e => { const r = e.getBoundingClientRect(); return { t: e.dataset.t, x: r.x, y: r.y, w: r.width, h: r.height }; })")
    def wids():
        return W("[...document.querySelectorAll('.wbw')].map(e => { const it = S.items[e.dataset.wb] || {}; const r = e.getBoundingClientRect(); return { t: it.kind || '', x: r.x, y: r.y, w: r.width, h: r.height }; }).filter(r => r.w > 0)")
    def grab(name, x0, y0, x1, y1, extra):
        clip = {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}
        shot(page, f'{TMP}/{name}.png', clip)
        rel = lambda r: None if not r else {'x': r['x'] - x0, 'y': r['y'] - y0, 'w': r['w'], 'h': r['h']}
        M[name] = {'w': clip['width'], 'h': clip['height'], **{k: ([rel(x) | {'t': x.get('t', '')} for x in v] if isinstance(v, list) else rel(v)) for k, v in extra.items()}}

    # 그림 1 — 상자의 네 갈래 줄
    paste_box(page, 'https://youtu.be/rofanCCCCC3'); page.wait_for_timeout(300)
    W("""(() => { const r = M.boxRows()[0]; if (r) tx(null, put => put('box', r.id, Object.assign({}, S.box[r.id], { title: '로판 첫 화 분석', channel: '로판 연구소', dur: '18:42', tguess: false })), { quiet: true, raw: true }); Box.render(); })()""")
    paste_box(page, '웹소설 연재 주기 정리 https://blog.example.com/serial-cycle'); page.wait_for_timeout(300)
    paste_box(page, '회귀 여주 첫 대사\n“이번엔 내가 먼저 떠나요.”'); page.wait_for_timeout(300)
    W(PASTE_IMG_BOX, [base64.b64encode(open(make_thumb('sunsetRoof1', SUNSET), 'rb').read()).decode(), '노을 진 옥상.png']); page.wait_for_timeout(1500)
    W(HIDE); page.wait_for_timeout(1400); W(UNFLASH); page.wait_for_timeout(200)
    bx = R('#vbx'); rs = rows()
    grab('rep72-box', bx['x'] - 18, bx['y'] - 6, bx['x'] + bx['w'] + 8, rs[-1]['y'] + rs[-1]['h'] + 14, {'box': bx, 'ta': R('#vbx .vbx-paste'), 'img': R('#vbx [data-img]'), 'rows': rs})
    M['rows1'] = W("[...document.querySelectorAll('#vbx .vbx-r')].map(e => e.dataset.t + ':' + e.querySelector('.vbx-t').textContent)")

    # 그림 2 — 영상함 판에 전부 놓기(영상 · 글만)
    page.click('#vbx [data-all]'); page.wait_for_timeout(900)
    W(UNFLASH); tt = R('#toast'); bx = R('#vbx')
    grab('rep72-main', 121, bx['y'] - 6, 1060, 760, {'toast': tt, 'msg': R('#toast > span'), 'acts': acts(), 'rows': rows(), 'wids': wids(), 'box': bx})
    M['t2'] = W("document.querySelector('#toast > span').textContent")

    # 그림 3 — 스크랩존 판에 전부 놓기(넷 다 — 한 줄로 놓여서 넓은 화면으로)
    W("undo()"); page.wait_for_timeout(500); W(HIDE)
    page.set_viewport_size({'width': 1440, 'height': 700}); page.wait_for_timeout(400)
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(900)
    page.click('#vbx [data-all]'); page.wait_for_timeout(1200)
    W("Box.open(false)"); page.wait_for_timeout(700); W("document.getElementById('st-canvas').scrollLeft = 0"); page.wait_for_timeout(300)
    tt = R('#toast'); ws = wids()
    x1 = max(w['x'] + w['w'] for w in ws) + 20; y0 = min(w['y'] for w in ws) - 44
    grab('rep72-scrap', 121, y0, x1, tt['y'] + tt['h'] + 12, {'toast': tt, 'msg': R('#toast > span'), 'acts': acts(), 'wids': ws})
    M['t3'] = W("document.querySelector('#toast > span').textContent")

    # 그림 4 — (더한 것) 영상함 판 Ctrl+V 사이트 주소
    W(HIDE); page.set_viewport_size({'width': 1060, 'height': 760}); page.click('#tabsx .ttab[data-t="main"]'); page.wait_for_timeout(800)
    page.mouse.move(520, 420); paste(page, 'https://www.munpia.com/novel/123'); page.wait_for_timeout(500)
    tt = R('#toast')
    grab('rep72-board', tt['x'] - 120, tt['y'] - 130, tt['x'] + tt['w'] + 120, 760, {'toast': tt, 'msg': R('#toast > span'), 'acts': acts()})
    M['t4'] = W("document.querySelector('#toast > span').textContent")
    M['ver'] = W("document.getElementById('ver').textContent"); M['errs'] = errs[:3]
    b.close(); srv.shutdown(); srv.server_close()
    json.dump(M, open(f'{TMP}/rep72.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['ver'], M['rows1'], '|', M['t2'], '|', M['t3'], '|', M['t4'], M['errs'], {k: (round(v['w']), round(v['h'])) for k, v in M.items() if isinstance(v, dict)})

def compose(pw):
    M = json.load(open(f'{TMP}/rep72.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)
    os.makedirs(OUT, exist_ok=True)
    P = 18; L = 22; WI = 800 - (P + L) - (P + 6)

    def frame(key, cap_, wi=WI, side=False):
        m = M[key]
        put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 6}px {P}px {P + L}px;width:800px;box-sizing:border-box">
          <div style="{CAPCSS};margin:0 0 6px">{cap_}</div><img id="mk-a" src="{d64(f'{TMP}/{key}.png')}" style="display:block;width:{wi}px;border:1px solid #DDD8CE;border-radius:10px"></div>""")
        A = R('#mk-a'); k = wi / m['w']
        return m, (lambda v: A['x'] + 1 + v * k), (lambda v: A['y'] + 1 + v * k), A, k
    above = lambda X, Y, r: (X(r['x'] + r['w'] / 2), Y(r['y']) - 17)
    left = lambda X, Y, r: (X(r['x']) - 17, Y(r['y'] + r['h'] / 2))
    right = lambda X, Y, r: (X(r['x'] + r['w']) + 17, Y(r['y'] + r['h'] / 2))
    under = lambda A: {'x': P + L, 'y': A['y'] + A['h'] + 14, 'w': WI}

    # 그림 1 — 네 갈래 줄(세로로 긴 상자라 범례는 오른쪽에)
    m, X, Y, A, k = frame('rep72-box', 'PC · 상자에 영상 · 링크 · 글 · 그림을 하나씩 담으면', wi=round(M['rep72-box']['w'] * 1.22))
    rs = {r['t']: r for r in m['rows']}; img = m['img']; ta = m['ta']
    nums = [(n,) + left(X, Y, rs[t]) for n, t in ((1, 'image'), (2, 'text'), (3, 'link'), (4, 'video'))]
    nums.append((5, X(img['x'] + img['w']) + 15, Y(img['y'] + img['h'] / 2)))
    lx = A['x'] + A['w'] + 18
    legend = {'x': lx, 'y': A['y'], 'w': 800 - lx - 18, 'head': '상자에 무엇이든 — 네 갈래 줄',
              'rows': [(1, '<b>그림 줄</b> — 캡처해서 칸에 Ctrl+V, 그림 파일을 상자에 끌어 놓기, ⑤ 단추'),
                       (2, '<b>글 줄(메모)</b> — 칸에 쓰고 Enter(줄 바꿈은 Shift+Enter). 글을 붙여넣어도 돼요. 첫 줄이 이름'),
                       (3, '<b>링크 줄</b> — 기사 · 사이트 주소. 주소 앞 글이 제목(이제 스크랩존에 바로 가지 않고 상자에)'),
                       (4, '<b>영상 줄</b> — 전처럼'),
                       (5, '<b>그림 단추</b> — 사진을 여럿 골라 한 번에'),
                       ('', '<span class="s">영상함 · 스크랩존 어디서 열어도 같은 상자예요. 줄을 오른쪽 클릭(폰은 길게)하면 링크 열기 · 글 고치기 · 그림 이름 바꾸기.</span>')]}
    anno(page, nums, legend); ring(page, X(img['x']) - 3, Y(img['y']) - 3, img['w'] * k + 6, img['h'] * k + 6); page.wait_for_timeout(300)
    finish(page, 'v7.2 그림 1 - 상자의 네 갈래 줄.png')

    # 그림 2 — 영상함 판에 놓기
    m, X, Y, A, k = frame('rep72-main', '영상함 판에서 ‘전부 ‘구조 공부’에’를 누르면')
    ws = [w for w in m['wids'] if w['t'] in ('video', 'text')]; ws = sorted(ws, key=lambda w: (w['y'], w['x']))[-2:]
    msg = m['msg']; ac = {a['t']: a for a in m['acts']}; rr = m['rows']
    nums = [(1,) + above(X, Y, w) for w in ws[:1]] + [(1,) + above(X, Y, w) for w in ws[1:]]
    nums += [(2,) + right(X, Y, rr[0])] if rr else []
    nums += [(3, X(msg['x'] + 14), Y(msg['y']) - 17), (4,) + above(X, Y, ac['되돌리기'])]
    legend = {**under(A), 'head': '영상함 판에 놓을 때 — 영상 · 글만',
              'rows': [(1, '<b>놓인 것</b> — 영상은 영상 위젯, 글은 메모 위젯으로'),
                       (2, '<b>상자에 남은 것</b> — 링크 · 그림은 스크랩존 판에만 놓여서 상자에 그대로'),
                       (3, '<b>알림 하나</b> — 무엇이 놓이고 무엇이 남았는지'),
                       (4, '<b>되돌리기</b> — 한 번에 전부 상자로'),
                       ('', '<span class="s">링크 · 그림 줄을 영상함 판으로 끌면 끄는 그림이 흐려지고, 놓아도 상자에 남아요.</span>')]}
    anno(page, nums, legend)
    for w in ws: ring(page, X(w['x']) - 3, Y(w['y']) - 3, w['w'] * k + 6, w['h'] * k + 6)
    page.wait_for_timeout(300)
    finish(page, 'v7.2 그림 2 - 영상함 판에 놓기.png')

    # 그림 3 — 스크랩존 판에 놓기
    m, X, Y, A, k = frame('rep72-scrap', '스크랩존 판에서 ‘전부 ‘표지 · 장면’에’를 누르면')
    byk = {}
    for w in m['wids']: byk.setdefault(w['t'], w)
    msg = m['msg']
    nums = [(n,) + above(X, Y, byk[t]) for n, t in ((1, 'video'), (2, 'image'), (3, 'text'), (4, 'link')) if t in byk]
    nums.append((5, X(msg['x'] + 14), Y(msg['y']) - 17))
    legend = {**under(A), 'head': '스크랩존 판에 놓을 때 — 넷 다',
              'rows': [(1, '<b>영상 위젯</b> — 스크랩존에도 놓여요(전부터)'),
                       (2, '<b>그림 위젯</b> — 같은 그림(다시 안 올려요) · 이름 그대로'),
                       (3, '<b>글 위젯</b> — 메모 그대로'),
                       (4, '<b>링크 위젯</b> — 상자 줄의 주소 · 제목 그대로'),
                       (5, '<b>알림 하나 + 되돌리기</b> — 되돌리면 넷 다 상자로'),
                       ('', '<span class="s">이야기존이 생기면 같은 상자에서 그쪽 판에도 놓이게 할게요.</span>')]}
    anno(page, nums, legend)
    for t in ('link', 'image', 'text', 'video'):
        if t in byk: w = byk[t]; ring(page, X(w['x']) - 3, Y(w['y']) - 3, w['w'] * k + 6, w['h'] * k + 6)
    page.wait_for_timeout(300)
    finish(page, 'v7.2 그림 3 - 스크랩존 판에 놓기.png')

    # 그림 4 — (더한 것) 영상함 판 Ctrl+V
    m, X, Y, A, k = frame('rep72-board', '더한 것 · 영상함 판에서 사이트 주소를 Ctrl+V 하면')
    msg = m['msg']; ac = {a['t']: a for a in m['acts']}
    nums = [(1, X(msg['x'] + 14), Y(msg['y']) - 17), (2,) + above(X, Y, ac['상자에 담기']), (3,) + above(X, Y, ac['스크랩존에 놓기'])]
    legend = {**under(A), 'head': '더한 것 — 영상함 판의 Ctrl+V가 사이트 주소 · 그림일 때',
              'rows': [(1, '<b>알림</b> — 영상함 판에는 영상만 놓여서 판에는 안 놓아요(전부터)'),
                       (2, '<b>상자에 담기</b> — 새 단추. 상자에 링크 줄로'),
                       (3, '<b>스크랩존에 놓기</b> — 전처럼 스크랩존에 링크로 바로'),
                       ('', '<span class="s">그림을 Ctrl+V 하면 ‘그림이에요 — …’ 알림에 ‘상자에 담기’ 하나. 스크랩존 판의 Ctrl+V는 그대로 판에 바로.</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v7.2 그림 4 - 영상함 판 Ctrl+V.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        (cap if sys.argv[1:] == ['cap'] else compose)(pw)
