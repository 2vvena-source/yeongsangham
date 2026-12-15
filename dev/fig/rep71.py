# 영상함 그림 도구(dev/fig) — v7.1 보고 그림 셋: 상자 칸에 사이트 주소 · 섞어 붙여넣기 · (더한 것) 영상함 판 Ctrl+V 사이트 주소
# 쓰는 법(cd dev/fig): python3 rep71.py cap → python3 rep71.py compose → /tmp/vbox-fig/out/v7.1 그림 1~3 - ….png
import os, sys, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test'))
from harness import paste, paste_box

OUT = '/tmp/vbox-fig/out'; TMP = '/tmp/vbox-fig'
THUMBS = [('craftAAAAA1', 'craft'), ('rofanCCCCC3', 'rofan'), ('jazzBBBBBB2', 'jazz'), ('hookFFFFFF6', 'hook')]
SEED = r"""() => { const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), now = Date.now();
  const v = (id, vid, t, x, y) => ({ kind: 'video', zone: Z.id, x, y, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: '채널', dur: '12:30', memo: '', createdAt: now });
  tx(null, put => {
    put('pages', P.id, Object.assign({}, P, { name: '지금 볼 것' })); put('tabs', T.id, Object.assign({}, T, { name: '작법' }));
    put('zones', Z.id, Object.assign({}, Z, { name: '구조 공부', order: 1 }));
    put('items', 'v1', v('v1', 'craftAAAAA1', '3막 구조를 1시간에', 24, 40)); put('items', 'v2', v('v2', 'jazzBBBBBB2', '비 오는 날 재즈', 344, 40)); put('items', 'v3', v('v3', 'hookFFFFFF6', '첫 문장 후킹 연습', 664, 40));
  }, { quiet: true, raw: true });
  UI.pv = false; UI.view = 'tab'; saveUI(); Undo.stack.length = 0; App.render(); return Z.id; }"""
STYLE = "([id, c]) => { let s = document.getElementById(id); if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); } s.textContent = c; }"
d64 = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
NOANIM = "#toast,.toast{transition:none!important}"

def cap(pw):
    M = {}
    b, ctx, page, errs, srv = launch(pw, width=1060, height=700, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s)
    W(SEED); page.wait_for_timeout(700); W(STYLE, ['mk-na', NOANIM]); W("Canvas.select(null)")
    W("Box.open(true)"); page.wait_for_timeout(700); page.mouse.move(200, 690)
    def acts():
        return W("[...document.querySelectorAll('#toast.on .tact')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent, x: r.x, y: r.y, w: r.width, h: r.height }; })")
    def grab(name, x0, y0, x1, y1, extra):
        clip = {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}
        shot(page, f'{TMP}/{name}.png', clip)
        rel = lambda r: None if not r else {'x': r['x'] - x0, 'y': r['y'] - y0, 'w': r['w'], 'h': r['h']}
        M[name] = {'w': clip['width'], 'h': clip['height'], **{k: ([rel(x) | {'t': x.get('t', '')} for x in v] if isinstance(v, list) else rel(v)) for k, v in extra.items()}}

    # 그림 1 — 상자 칸에 사이트 주소
    paste_box(page, '웹소설 연재 주기 정리 https://blog.example.com/serial-cycle'); page.wait_for_timeout(450)
    bx, tt = R('#vbx'), R('#toast')
    grab('rep71-box', min(tt['x'], bx['x']) - 18, bx['y'] - 6, 1060, 700, {'box': bx, 'ta': R('#vbx .vbx-paste'), 'toast': tt, 'msg': R('#toast > span'), 'acts': acts(), 'empty': R('#vbx .vbx-empty')})
    M['t1'] = W("document.querySelector('#toast > span').textContent")

    # 그림 2 — 섞어 붙여넣기(영상 + 사이트 주소)
    W("document.getElementById('toast').classList.remove('on')"); page.wait_for_timeout(200)
    paste_box(page, 'https://youtu.be/rofanCCCCC3\n로맨스 클리셰 모음 https://note.example.com/cliche'); page.wait_for_timeout(300)
    W("""(() => { const r = M.boxRows()[0]; if (r) tx(null, put => put('box', r.id, Object.assign({}, S.box[r.id], { title: '로판 첫 화 분석', channel: '로판 연구소', dur: '18:42', tguess: false })), { quiet: true, raw: true }); Box.render(); })()""")
    page.wait_for_timeout(500)
    bx, tt = R('#vbx'), R('#toast')
    grab('rep71-mixed', min(tt['x'], bx['x']) - 18, bx['y'] - 6, 1060, 700, {'box': bx, 'row': R('#vbx .vbx-r'), 'toast': tt, 'msg': R('#toast > span'), 'acts': acts()})
    M['t2'] = W("document.querySelector('#toast > span').textContent")

    # 그림 3 — (더한 것) 영상함 판 Ctrl+V 사이트 주소
    W("Box.open(false)"); W("document.getElementById('toast').classList.remove('on')"); page.wait_for_timeout(600)
    page.mouse.move(520, 420); paste(page, 'https://www.munpia.com/novel/123'); page.wait_for_timeout(450)
    tt = R('#toast')
    grab('rep71-board', tt['x'] - 150, tt['y'] - 330, tt['x'] + tt['w'] + 150, 700, {'toast': tt, 'msg': R('#toast > span'), 'acts': acts()})
    M['t3'] = W("document.querySelector('#toast > span').textContent")
    M['ver'] = W("document.getElementById('ver').textContent"); M['errs'] = errs[:3]
    b.close(); srv.shutdown(); srv.server_close()
    json.dump(M, open(f'{TMP}/rep71.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['ver'], M['t1'], '|', M['t2'], '|', M['t3'], M['errs'], {k: (v['w'], v['h']) for k, v in M.items() if isinstance(v, dict)})

def page_for(pw, w=900, h=1500):
    b, ctx, page, errs, srv = launch(pw, width=w, height=h, scale=2)
    page.goto(URL); page.wait_for_timeout(1500)
    page.evaluate(STYLE, ['mk-hide', "#toast,.toast{display:none!important}#app,.app{visibility:hidden}"])
    return b, page, errs, srv

def put(page, html):
    page.evaluate("(h) => { document.querySelectorAll('#mk-comp, .fx-n, .fx-leg, .fx-ring').forEach(e => e.remove()); document.body.insertAdjacentHTML('beforeend', h); }", html); page.wait_for_timeout(500)

CAPCSS = "font:700 13.5px/1.3 var(--font-gm);color:#6E6A62"
def finish(page, name):
    leg = rect(page, '.fx-leg')
    if leg: page.evaluate("(h) => { document.getElementById('mk-comp').style.minHeight = h + 'px'; }", leg['y'] + leg['h'] + 18); page.wait_for_timeout(150)
    cp = rect(page, '#mk-comp')
    shot(page, f'{OUT}/{name}', {'x': 0, 'y': 0, 'width': cp['w'], 'height': cp['h']}); print(name, round(cp['w']), round(cp['h']))

def one(page, P, L, WI, cap_, src):
    put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 6}px {P}px {P + L}px;width:{P + L + WI + P + 6}px;box-sizing:border-box">
      <div style="{CAPCSS};margin:0 0 6px">{cap_}</div><img id="mk-a" src="{d64(src)}" style="display:block;width:{WI}px;border:1px solid #DDD8CE;border-radius:10px"></div>""")

def compose(pw):
    M = json.load(open(f'{TMP}/rep71.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)
    os.makedirs(OUT, exist_ok=True)
    P = 18; L = 22; WI = 800 - (P + L) - (P + 6)

    def frame(key, cap_):
        m = M[key]; one(page, P, L, WI, cap_, f'{TMP}/{key}.png'); A = R('#mk-a'); k = WI / m['w']
        return m, (lambda v: A['x'] + 1 + v * k), (lambda v: A['y'] + 1 + v * k), A, k
    above = lambda X, Y, r: (X(r['x'] + r['w'] / 2), Y(r['y']) - 17)   # 단추 · 글 바로 위(가리지 않게)

    # 그림 1 — 상자 칸에 사이트 주소
    m, X, Y, A, k = frame('rep71-box', 'PC · 상자를 열고 칸에 사이트 주소를 붙여넣으면')
    ta, msg = m['ta'], m['msg']; ac = {a['t']: a for a in m['acts']}
    nums = [(1, X(ta['x']) - 17, Y(ta['y'] + ta['h'] / 2)), (2, X(msg['x'] + 14), Y(msg['y']) - 17), above(X, Y, ac['가서 보기']), above(X, Y, ac['되돌리기'])]
    nums = [nums[0], nums[1], (3,) + nums[2], (4,) + nums[3]]
    legend = {'x': P + L, 'y': A['y'] + A['h'] + 14, 'w': WI, 'head': '상자에 사이트 주소 — 유튜브가 아닌 주소는 스크랩존에 링크로',
              'rows': [(1, '<b>상자 칸</b> — 여기에 붙여넣기(치고 Enter도). 칸의 안내 글이 ‘유튜브 · 사이트 링크를 붙여넣으세요’로 바뀌었어요'),
                       (2, '<b>알림</b> — 주소가 스크랩존 ‘열어 둔 창’(마지막에 본 스크랩존 소분류)에 링크로 놓였어요. 주소 앞 글이 제목'),
                       (3, '<b>가서 보기</b> — 스크랩존의 그 링크로(폰은 상자를 닫고 가요)'),
                       (4, '<b>되돌리기</b> — 놓은 링크를 물려요'),
                       ('', '<span class="s">같은 주소를 또 넣으면 ‘이미 스크랩존에 있는 링크예요’ + 가서 보기. 폰 공유로 들어온 주소와 같은 길이에요.</span>')]}
    anno(page, nums, legend); ring(page, X(ta['x']) - 3, Y(ta['y']) - 3, ta['w'] * k + 6, ta['h'] * k + 6); page.wait_for_timeout(300)
    finish(page, 'v7.1 그림 1 - 상자 칸에 사이트 주소.png')

    # 그림 2 — 섞어 붙여넣기
    m, X, Y, A, k = frame('rep71-mixed', '영상 링크와 사이트 주소를 한꺼번에 붙여넣으면')
    row, msg = m['row'], m['msg']; ac = {a['t']: a for a in m['acts']}
    nums = [(1, X(row['x']) - 17, Y(row['y'] + row['h'] / 2)), (2, X(msg['x'] + 14), Y(msg['y']) - 17), (3,) + above(X, Y, ac['되돌리기'])]
    legend = {'x': P + L, 'y': A['y'] + A['h'] + 14, 'w': WI, 'head': '섞어 붙여넣기 — 영상은 상자, 주소는 스크랩존',
              'rows': [(1, '<b>상자 줄</b> — 영상 링크는 전처럼 상자에 쌓여요'),
                       (2, '<b>알림 하나</b> — 둘 다 한 줄에 알려 줘요(이미 스크랩존에 있는 주소는 건너뜀)'),
                       (3, '<b>되돌리기 한 번</b> — 상자 줄과 스크랩존 링크를 함께 물려요'),
                       ('', '<span class="s">메모에 모아 둔 링크를 통째로 붙여넣을 때 좋아요. 가서 보기는 스크랩존의 그 링크로.</span>')]}
    anno(page, nums, legend); ring(page, X(row['x']) - 3, Y(row['y']) - 3, row['w'] * k + 6, row['h'] * k + 6); page.wait_for_timeout(300)
    finish(page, 'v7.1 그림 2 - 섞어 붙여넣기.png')

    # 그림 3 — (더한 것) 영상함 판 Ctrl+V
    m, X, Y, A, k = frame('rep71-board', '더한 것 · 영상함 판에서 사이트 주소를 Ctrl+V 하면')
    msg = m['msg']; ac = {a['t']: a for a in m['acts']}
    nums = [(1, X(msg['x'] + 14), Y(msg['y']) - 17), (2,) + above(X, Y, ac['스크랩존에 놓기'])]
    legend = {'x': P + L, 'y': A['y'] + A['h'] + 14, 'w': WI, 'head': '더한 것 — 영상함 판의 Ctrl+V가 사이트 주소일 때',
              'rows': [(1, '<b>알림</b> — 영상함 판에는 영상만 놓여서(전부터) 판에는 안 놓아요. 전에는 아무 일도 없었어요'),
                       (2, '<b>스크랩존에 놓기</b> — 누르면 상자 칸과 같은 길로 스크랩존에 링크(가서 보기 · 되돌리기)'),
                       ('', '<span class="s">스크랩존 판의 Ctrl+V는 그대로 판에 바로 놓여요. 담기 단추의 사이트 꾸러미도 이 알림으로.</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v7.1 그림 3 - 영상함 판 Ctrl+V 사이트 주소.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        (cap if sys.argv[1:] == ['cap'] else compose)(pw)
