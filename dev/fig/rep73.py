# 영상함 그림 도구(dev/fig) — v7.3 보고 그림 셋: 상자 바닥 줄(정해 둔 곳) · 놓을 곳 고르는 창 · 다른 탭에 놓았을 때 알림
# 쓰는 법(cd dev/fig): python3 rep73.py cap → python3 rep73.py compose → /tmp/vbox-fig/out/v7.3 그림 1~3 - ….png
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from rep71 import page_for, put, finish, STYLE, NOANIM, d64, CAPCSS
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test'))
from harness import paste_box

OUT = '/tmp/vbox-fig/out'; TMP = '/tmp/vbox-fig'
THUMBS = [('craftAAAAA1', 'craft'), ('rofanCCCCC3', 'rofan'), ('hookBBBBBB2', 'hook')]
SEED = r"""() => { const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), now = Date.now();
  const v = (id, zone, vid, t, x) => put => put('items', id, { kind: 'video', zone, x, y: 40, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: '작법 채널', dur: '24:10', memo: '', createdAt: now });
  tx(null, put => {
    put('pages', P.id, Object.assign({}, P, { name: '로판 작법' })); put('tabs', T.id, Object.assign({}, T, { name: '도입부' }));
    put('zones', Z.id, Object.assign({}, Z, { name: '첫 화 분석', order: 1 }));
    v('v1', Z.id, 'craftAAAAA1', '첫 문장으로 붙잡는 법', 24)(put);
    put('tabs', 'T2', { page: P.id, name: '대사', order: (T.order || 0) + 1024, createdAt: now });
    put('zones', 'Z2', { tab: 'T2', name: '명대사', order: 1024, createdAt: now }); put('zones', 'Z3', { tab: 'T2', name: '고백 장면', order: 2048, createdAt: now });
    put('tabs', 'T3', { page: P.id, name: '복선', order: (T.order || 0) + 2048, createdAt: now }); put('zones', 'Z5', { tab: 'T3', name: '기본', order: 1024, createdAt: now });
    put('pages', 'P2', { cat: P.cat, name: '연출 참고', icon: 'guide', order: (P.order || 0) + 1024, createdAt: now });
    put('tabs', 'T4', { page: 'P2', name: '장면', order: 1024, createdAt: now }); put('zones', 'Z4', { tab: 'T4', name: '재회 장면', order: 1024, createdAt: now });
  }, { quiet: true, raw: true });
  UI.pv = false; UI.view = 'tab'; UI.boxTo = {}; saveUI(); Undo.stack.length = 0; App.render(); return Z.id; }"""
HIDE = "document.getElementById('toast').classList.remove('on')"
UNFLASH = "document.querySelectorAll('#vbx .vbx-r').forEach(e => e.classList.remove('vbx-flash', 'flash', 'on'))"

def cap(pw):
    M = {}
    b, ctx, page, errs, srv = launch(pw, width=1060, height=720, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s)
    W(SEED); page.wait_for_timeout(700); W(STYLE, ['mk-na', NOANIM]); W("Canvas.select(null)")
    W("Box.open(true)"); page.wait_for_timeout(600); page.mouse.move(200, 710)
    def setv(t, ch):
        W(f"""(() => {{ const r = M.boxRows()[0]; if (r) tx(null, put => put('box', r.id, Object.assign({{}}, S.box[r.id], {{ title: '{t}', channel: '{ch}', dur: '18:42', tguess: false }})), {{ quiet: true, raw: true }}); Box.render(); }})()""")
    paste_box(page, 'https://youtu.be/rofanCCCCC3'); page.wait_for_timeout(300); setv('고백 직전 3초의 침묵', '로판 연구소')
    paste_box(page, 'https://youtu.be/hookBBBBBB2'); page.wait_for_timeout(300); setv('남주의 첫 고백 대사 모음', '대사 공방')
    paste_box(page, '고백은 대사보다 멈칫이 먼저\n— 손이 먼저 움직이고 말은 늦게'); page.wait_for_timeout(300)
    W(HIDE)

    def grab(name, x0, y0, x1, y1, extra):
        clip = {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}
        shot(page, f'{TMP}/{name}.png', clip)
        rel = lambda r: None if not r else {'x': r['x'] - x0, 'y': r['y'] - y0, 'w': r['w'], 'h': r['h']}
        M[name] = {'w': clip['width'], 'h': clip['height'], **{k: ([rel(x) | {'t': x.get('t', '')} for x in v] if isinstance(v, list) else rel(v)) for k, v in extra.items()}}
    acts = lambda: W("[...document.querySelectorAll('#toast.on .tact')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent, x: r.x, y: r.y, w: r.width, h: r.height }; })")

    # 그림 2 — 고르는 창(먼저 연다: 처음 = 지금 구역 → ‘대사’ 탭 → ‘고백 장면’)
    page.click('#vbx [data-to]'); page.wait_for_timeout(500)
    page.click('.vb-mvd .vb-mvtabs [data-tab="T2"]'); page.wait_for_timeout(250)
    page.click('.vb-mvd .dpk-sec[data-zone="Z3"]'); page.wait_for_timeout(300); page.mouse.move(10, 710)
    d = R('.vb-mvd')
    grab('rep73-dlg', d['x'] - 10, d['y'] - 10, d['x'] + d['w'] + 10, d['y'] + d['h'] + 10, {
        'rail': R('.vb-mvd .vb-mvr'), 'tab': R('.vb-mvd .vb-mvtabs [data-tab="T2"]'), 'sec': R('.vb-mvd .dpk-sec[data-zone="Z3"]'),
        'to': R('.vb-mvd .dpk-to'), 'ok': R('.vb-mvd .dlg-ft .ibtn.primary')})
    page.click('.vb-mvd .dlg-ft .ibtn.primary'); page.wait_for_timeout(500); W(HIDE); page.wait_for_timeout(300)

    # 그림 1 — 상자 바닥 줄(정해 둔 곳)
    W(UNFLASH); page.wait_for_timeout(200)
    bx = R('#vbx'); rs = W("[...document.querySelectorAll('#vbx .vbx-r')].map(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })")
    grab('rep73-box', bx['x'] - 18, bx['y'] - 6, bx['x'] + bx['w'] + 8, bx['y'] + bx['h'] + 6, {
        'to': R('#vbx .vbx-to'), 'x': R('#vbx [data-follow]'), 'all': R('#vbx [data-all]'), 'fold': R('#vbx [data-to]'), 'rows': rs})
    M['ft'] = W("[document.querySelector('#vbx [data-all] span').textContent, document.querySelector('#vbx .vbx-tol > span').textContent]")

    # 그림 3 — 다른 탭에 놓았을 때(지금 탭 ‘도입부’ 그대로 · 알림 가서 보기)
    page.click('#vbx [data-all]'); page.wait_for_timeout(700)
    tt = R('#toast')
    grab('rep73-away', 0, 0, 1060, 720, {'toast': tt, 'msg': R('#toast > span'), 'acts': acts(), 'tab': R('#st-inner .wbnav.wbn-a button.on'), 'box': R('#vbx')})
    M['t3'] = W("document.querySelector('#toast > span').textContent")
    M['ver'] = W("document.getElementById('ver').textContent"); M['errs'] = errs[:3]
    b.close(); srv.shutdown(); srv.server_close()
    json.dump(M, open(f'{TMP}/rep73.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['ver'], M['ft'], '|', M['t3'], M['errs'], {k: (round(v['w']), round(v['h'])) for k, v in M.items() if isinstance(v, dict)})

def compose(pw):
    M = json.load(open(f'{TMP}/rep73.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)
    os.makedirs(OUT, exist_ok=True)
    P = 18; L = 22; WI = 800 - (P + L) - (P + 6)

    def frame(key, cap_, wi=WI):
        m = M[key]
        put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 6}px {P}px {P + L}px;width:800px;box-sizing:border-box">
          <div style="{CAPCSS};margin:0 0 6px">{cap_}</div><img id="mk-a" src="{d64(f'{TMP}/{key}.png')}" style="display:block;width:{wi}px;border:1px solid #DDD8CE;border-radius:10px"></div>""")
        A = R('#mk-a'); k = wi / m['w']
        return m, (lambda v: A['x'] + 1 + v * k), (lambda v: A['y'] + 1 + v * k), A, k
    above = lambda X, Y, r: (X(r['x'] + r['w'] / 2), Y(r['y']) - 17)
    left = lambda X, Y, r: (X(r['x']) - 17, Y(r['y'] + r['h'] / 2))
    under = lambda A: {'x': P + L, 'y': A['y'] + A['h'] + 14, 'w': WI}

    # 그림 1 — 상자 바닥 줄(세로로 긴 상자라 범례는 오른쪽)
    m, X, Y, A, k = frame('rep73-box', 'PC · 상자에 놓을 곳을 정해 두면(영상함)', wi=round(M['rep73-box']['w'] * 1.18))
    nums = [(1, X(m['fold']['x'] + m['fold']['w'] / 2), Y(m['fold']['y'] + m['fold']['h']) + 15), (2,) + left(X, Y, m['all']), (3,) + left(X, Y, m['to'])]   # ①은 폴더 단추 아래(위는 핀 줄의 × 자리)
    lx = A['x'] + A['w'] + 18
    legend = {'x': lx, 'y': A['y'], 'w': 800 - lx - 18, 'head': '전부 놓을 곳 — 정해 두고 기억',
              'rows': [(1, '<b>폴더 단추</b> — 소분류 · 탭 · 구역을 골라 정해요(그림 2)'),
                       (2, '<b>전부 ‘고백 장면’에</b> — 다른 탭 · 소분류를 보고 있어도 늘 정해 둔 곳으로'),
                       (3, '<b>핀 줄</b> — 어디인지(소분류 › 탭) · <b>×</b>를 누르면 전처럼 지금 보는 구역에'),
                       ('', '<span class="s">이 기기가 영상함 · 스크랩존마다 따로 기억해요(새로고침해도 그대로). 줄 메뉴의 ‘…에 놓기’도 같은 곳. 그 구역을 지우면 그 탭의 맨 앞 구역, 탭도 지우면 지금 보는 구역으로.</span>')]}
    anno(page, nums, legend)
    ring(page, X(m['to']['x']) - 3, Y(m['to']['y']) - 3, m['to']['w'] * k + 6, (m['all']['y'] + m['all']['h'] - m['to']['y']) * k + 6); page.wait_for_timeout(300)
    finish(page, 'v7.3 그림 1 - 상자에 놓을 곳 정해 두기.png')

    # 그림 2 — 고르는 창
    m, X, Y, A, k = frame('rep73-dlg', '폴더 단추를 누르면 — 옮기기 창과 같은 모습')
    nums = [(1,) + left(X, Y, m['rail']), (2,) + above(X, Y, m['tab']), (3,) + above(X, Y, m['sec']), (4,) + left(X, Y, m['to']), (5,) + above(X, Y, m['ok'])]
    legend = {**under(A), 'head': '놓을 곳 고르기',
              'rows': [(1, '<b>어느 소분류</b> — 다른 소분류도 돼요'), (2, '<b>어느 탭</b> — 누르면 그 탭의 맨 앞 구역이 골라져요'),
                       (3, '<b>어느 구역</b> — 점선 자리 = 상자의 것이 들어갈 곳'), (4, '<b>놓을 곳 줄</b> — 대분류 › 소분류 › 탭 › 구역'),
                       (5, '<b>여기로 정하기</b>'), ('', '<span class="s">정해 둔 뒤에 다시 열면 왼쪽 아래에 ‘지금 보는 구역 따라가기’ 단추가 생겨요(정해 둔 것 풀기).</span>')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v7.3 그림 2 - 놓을 곳 고르는 창.png')

    # 그림 3 — 다른 탭에 놓았을 때
    m, X, Y, A, k = frame('rep73-away', '‘도입부’ 탭을 보면서 ‘전부 ‘고백 장면’에’를 누르면')
    msg = m['msg']; ac = {a['t']: a for a in m['acts']}
    nums = [(1, X(msg['x'] + 14), Y(msg['y']) - 17), (2,) + above(X, Y, ac['가서 보기']), (3,) + above(X, Y, ac['되돌리기'])]
    if m.get('tab'): nums.insert(0, (4,) + left(X, Y, m['tab']))   # 탭 위는 소분류 이름 자리
    legend = {**under(A), 'head': '판에 안 보이는 곳에 놓으면',
              'rows': [(1, '<b>알림</b> — 어느 탭 › 구역에 놓았는지'), (2, '<b>가서 보기</b> — 그 탭(소분류)로 가서 놓은 것을 골라 줘요'),
                       (3, '<b>되돌리기</b> — 한 번에 전부 상자로'), (4, '<b>지금 보던 탭은 그대로</b> — 놓았다고 화면이 넘어가지 않아요')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, 'v7.3 그림 3 - 다른 탭에 놓았을 때.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        (cap if sys.argv[1:] == ['cap'] else compose)(pw)
