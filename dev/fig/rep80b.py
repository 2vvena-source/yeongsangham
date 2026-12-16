# 영상함 그림 도구(dev/fig) — v8.0 더 자세한 설명 그림(작가 12/16 21:38 ‘4, 5번 더 자세히’ — 화 보드 · 원고의 메뉴)
#   그림 6 화 보드 켜고 끄기 · 그림 7 화 보드 카드 메뉴 · 그림 8 화 머리 메뉴 · 그림 9 원고 복사 고르기
# 쓰는 법(cd dev/fig): python3 rep80b.py cap → python3 rep80b.py compose → /tmp/vbox-fig/out/v8.0 그림 6~9 - ….png
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from rep71 import page_for, put, finish, STYLE, d64, CAPCSS
from rep80 import SEED, LEN, padded, NOANIM2, OUT, TMP
from pic80 import PIECES, SEEDS, HWA, MS, THUMBS
from playwright.sync_api import sync_playwright

MI = """(t) => { const b = [...document.querySelectorAll('.menu button[role=menuitem]')].find(x => x.textContent.includes(t)); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }"""
NOTOAST = "document.getElementById('toast').classList.remove('on')"

def cap(pw):
    M = {}
    b, ctx, page, errs, srv = launch(pw, width=1060, height=720, scale=2)
    thumbs = {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS}
    install(ctx, thumbs)
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s); I = lambda t: W(MI, t)
    W(STYLE, ['rp-80b', NOANIM2])
    def grab(name, x0, y0, x1, y1, extra):
        clip = {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}
        shot(page, f'{TMP}/{name}.png', clip)
        rel = lambda r: None if not r else {'x': r['x'] - x0, 'y': r['y'] - y0, 'w': r['w'], 'h': r['h']}
        M[name] = {'w': clip['width'], 'h': clip['height'], **{k: rel(v) for k, v in extra.items()}}
    lens = {p[0]: padded(p[3], LEN[p[0]]) for h in HWA for p in h[2] if p[0] in LEN}
    W(SEED, [PIECES, SEEDS, HWA, MS, lens]); page.wait_for_timeout(1200)

    # 그림 6 — 1권 탭을 작업대로 둔 채 탭 우클릭
    W("(() => { tx(null, put => put('tabs', 'TB', Object.assign({}, S.tabs.TB, { hwa: null })), { quiet: true, raw: true }); Undo.stack.length = 0; UI.tab = 'TB'; saveUI(); App.render(); })()")
    page.wait_for_timeout(1300); W("Canvas.select(null)"); W(NOTOAST)
    tb = R('#st-inner .wbnav [data-tab="TB"]')
    page.click('#st-inner .wbnav [data-tab="TB"]', button='right', position={'x': tb['w'] - 3, 'y': tb['h'] / 2}); page.wait_for_timeout(500); page.mouse.move(1050, 710); page.wait_for_timeout(200)
    zl = W("(() => { const e = document.querySelector('.secband [title^=\"구역\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()")
    grab('r80b-on', 0, 0, 1060, 720, {'tab': R('#st-inner .wbnav [data-tab="TB"]'), 'menu': R('body > .menu'), 'on': I('화 보드로'), 'zl': zl})
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # 그림 7 — 화 보드 · 카드 메뉴(다른 화로 › 펼침)
    page.set_viewport_size({'width': 1140, 'height': 760}); page.wait_for_timeout(400)
    W("(() => { tx(null, put => { put('tabs', 'TB', Object.assign({}, S.tabs.TB, { hwa: 1 })); put('tabs', 'TX', { page: S.tabs.TB.page, name: '외전', order: (S.tabs.TB.order || 0) + 1024, createdAt: Date.now() }); ['H3', 'H4'].forEach(z => put('zones', z, Object.assign({}, S.zones[z], { tab: 'TX' }))); }, { quiet: true, raw: true }); Undo.stack.length = 0; App.render(); })()")
    page.wait_for_timeout(1200); W("Canvas.select(null)"); W(NOTOAST); W(STYLE, ['rp-80b-hide', '.hw-addcol{visibility:hidden}'])
    c4 = R('.hw-card[data-wb="W4"]'); page.mouse.click(c4['x'] + c4['w'] - 14, c4['y'] + c4['h'] - 10, button='right'); page.wait_for_timeout(500)
    to = I('다른 화로'); page.mouse.move(to['x'] + to['w'] / 2, to['y'] + to['h'] / 2); page.wait_for_timeout(500)
    sub = R('.menu.msub')
    grab('r80b-card', 0, 0, 1140, 760, {'card': R('.hw-card[data-wb="W4"]'), 'menu': R('.menu:not(.msub)'), 'big': I('창으로 크게 쓰기'), 'st': I('상태'), 'up': I('위로'), 'down': I('아래로'), 'to': to, 'sub': sub,
                                       'cut': I('잘라내기'), 'copy': I('복사'), 'ren': I('이름 바꾸기'), 'del': I('지우기')})
    page.keyboard.press('Escape'); page.keyboard.press('Escape'); page.wait_for_timeout(300); W("document.querySelectorAll('.menu').forEach(m => m.remove())")

    # 그림 8 — 화 머리 메뉴(카드 하나를 복사해 둔 뒤)
    W("Clip.take('copy', 'w', 'W6')"); page.wait_for_timeout(300); W(NOTOAST); W("Canvas.select(null)")
    hb = R('.hw-col[data-hz="H2"] .hw-bar'); page.mouse.click(hb['x'] + hb['w'] - 6, hb['y'] + hb['h'] / 2, button='right'); page.wait_for_timeout(500); page.mouse.move(1130, 740); page.wait_for_timeout(200)
    grab('r80b-col', 0, 0, 1140, 760, {'ch': R('.hw-col[data-hz="H2"] .hw-ch'), 'menu': R('body > .menu'), 'paste': I('이 화에 붙여넣기'), 'ms': I('원고로 이어 읽기'), 'add': I('조각글 쓰기'),
                                      'ren': I('부제 바꾸기'), 'goal': I('이 화 목표'), 'lt': I('앞으로'), 'rt': I('뒤로'), 'del': I('이 화 지우기'), 'bar': R('#vb-clipbar')})
    page.keyboard.press('Escape'); page.wait_for_timeout(300); W("Clip.cancel(true)"); W("document.querySelectorAll('.menu').forEach(m => m.remove())")

    # 그림 9 — 원고 · 원고 복사 ▾(3화 · 4화를 1권으로 되돌린 뒤)
    W("(() => { const e = document.getElementById('rp-80b-hide'); if (e) e.remove(); })()")
    W("(() => { tx(null, (put, del) => { ['H3', 'H4'].forEach(z => put('zones', z, Object.assign({}, S.zones[z], { tab: 'TB' }))); del('tabs', 'TX'); }, { quiet: true, raw: true }); Undo.stack.length = 0; App.render(); })()"); page.wait_for_timeout(800)
    W("Story.openMs('TB', 'H1')"); page.wait_for_timeout(1000); W(NOTOAST)
    page.click('#st-inner .hwms-cpm'); page.wait_for_timeout(500); page.mouse.move(600, 700); page.wait_for_timeout(200)
    grab('r80b-cpy', 0, 0, 1140, 760, {'copy': R('#st-inner .hwms-copy'), 'cpm': R('#st-inner .hwms-cpm'), 'menu': R('body > .menu'), 'z1': I('1화'), 'z4': I('4화'), 'all': I('전부'), 'chip': R('#st-inner .hwms-chip.on')})

    M['errs'] = errs[:4]
    b.close(); srv.shutdown(); srv.server_close()
    json.dump(M, open(f'{TMP}/rep80b.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['errs'], {k: (round(v['w']), round(v['h'])) for k, v in M.items() if isinstance(v, dict)})
    print({k: [n for n, v in M[k].items() if v is None] for k in M if isinstance(M[k], dict)})

def compose(pw):
    M = json.load(open(f'{TMP}/rep80b.json'))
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
    above = lambda X, Y, r: (X(r['x'] + r['w'] / 2), Y(r['y']) - 16)
    below = lambda X, Y, r: (X(r['x'] + r['w'] / 2), Y(r['y'] + r['h']) + 16)
    left = lambda X, Y, r: (X(r['x']) - 16, Y(r['y'] + r['h'] / 2))
    right = lambda X, Y, r: (X(r['x'] + r['w']) + 16, Y(r['y'] + r['h'] / 2))
    under = lambda A: {'x': P + L, 'y': A['y'] + A['h'] + 14, 'w': WI}
    S_ = lambda t: f'<span class="s">{t}</span>'
    mid = lambda a, b: {'x': a['x'], 'y': a['y'], 'w': a['w'], 'h': b['y'] + b['h'] - a['y']}   # 두 줄을 한 묶음으로

    m, X, Y, A, k = frame('r80b-on', '이야기존 › 달빛 계약 결혼 › 1권 탭(아직 작업대) — 탭을 우클릭한 모습')
    nums = [(1,) + below(X, Y, m['tab']), (2,) + right(X, Y, m['on'])] + ([(3,) + left(X, Y, m['zl'])] if m.get('zl') else [])
    legend = {**under(A), 'head': '화 보드 켜기 · 끄기 — 탭마다 따로',
              'rows': [(1, '<b>탭 우클릭</b> — 이야기존의 탭(예: ‘1권’). 폰 · 아이패드는 탭을 길게 누르기'),
                       (2, '<b>화 보드로</b> — 이 탭이 화 보드로 바뀌어요. 끌 때는 같은 메뉴의 ‘작업대로 보기’'),
                       (3, '<b>구역 = 화</b> — 이 탭의 구역이 차례대로 1화 · 2화…가 되고, 구역 이름은 그 화의 부제가 돼요'),
                       ('', S_('켜고 꺼도 카드는 하나도 안 옮겨져요 — 같은 카드를 보는 모양만 바뀌어요(되돌리기도 돼요).'))]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.0 그림 6 - 화 보드 켜고 끄기.png')

    m, X, Y, A, k = frame('r80b-card', '화 보드 — 2화의 조각글 카드를 우클릭(‘다른 화로’에 손을 올린 모습)')
    cd = m['card']; nums = [(1,) + below(X, Y, {'x': cd['x'], 'y': cd['y'], 'w': 60, 'h': cd['h']}), (2,) + right(X, Y, m['st']), (3,) + right(X, Y, mid(m['up'], m['down'])), (4,) + right(X, Y, m['sub']),
            (5,) + right(X, Y, mid(m['cut'], m['copy'])), (6,) + right(X, Y, m['del'])]
    legend = {**under(A), 'head': '카드 메뉴 — 끌지 않아도 다 돼요',
              'rows': [(1, '<b>카드 우클릭</b>(폰 · 아이패드는 길게 누르기) — 맨 위 ‘창으로 크게 쓰기’는 카드를 두 번 눌러도 같아요'),
                       (2, '<b>상태</b> — 초안 · 다듬는 중 · 완성(카드의 칩을 눌러도 같아요)'),
                       (3, '<b>위로 · 아래로</b> — 이 화 안에서 한 칸씩(키보드 Alt+↑ · Alt+↓)'),
                       (4, '<b>다른 화로</b> — 고른 화의 맨 끝으로 옮겨요(끌어서 옮기는 것과 같아요)'),
                       (5, '<b>잘라내기 · 복사</b> — 그다음 화 머리 우클릭 ‘이 화에 붙여넣기’(또는 그 화 위에서 Ctrl+V)'),
                       (6, '<b>지우기</b> — 휴지통으로(30일 · 되돌리기 돼요)')]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.0 그림 7 - 화 보드 카드 메뉴.png')

    m, X, Y, A, k = frame('r80b-col', '화 보드 — 카드 하나를 복사해 둔 뒤 2화의 머리를 우클릭')
    nums = [(1,) + above(X, Y, m['ch']), (2,) + right(X, Y, m['paste']), (3,) + right(X, Y, mid(m['ms'], m['add'])), (4,) + right(X, Y, mid(m['ren'], m['goal'])),
            (5,) + right(X, Y, mid(m['lt'], m['rt'])), (6,) + right(X, Y, m['del'])] + ([(7,) + above(X, Y, m['bar'])] if m.get('bar') else [])
    legend = {**under(A), 'head': '화 머리 메뉴 — 한 화를 통째로 다룰 때',
              'rows': [(1, '<b>화 머리 우클릭</b>(폰 · 아이패드는 길게 누르기) — 그냥 누르면 ‘지금 화’가 되고, 두 번 누르면 부제 바꾸기'),
                       (2, '<b>이 화에 붙여넣기</b> — 복사 · 잘라 둔 카드가 있을 때만 보여요. 이 화의 맨 끝에 붙어요'),
                       (3, '<b>원고로 이어 읽기 · 조각글 쓰기</b> — 원고는 그림 5 · 9. 조각글 쓰기 = 이 화에 새 조각글(큰 창이 바로 열림)'),
                       (4, '<b>부제 바꾸기 · 이 화 목표</b> — 부제는 구역 이름. 목표를 비우면 작품 목표(위 ‘목표 선’)를 따라요'),
                       (5, '<b>앞으로 · 뒤로</b> — 화 차례를 바꿔요(2화 ↔ 1화). 번호는 저절로 다시 매겨져요'),
                       (6, '<b>이 화 지우기</b> — 빈 화일 때만(카드가 있으면 흐리게)')] + ([(7, '<b>복사해 둔 것 띠</b> — 붙여넣기를 단추로도 · 다 쓰면 ‘비우기’')] if m.get('bar') else [])}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.0 그림 8 - 화 머리 메뉴.png')

    m, X, Y, A, k = frame('r80b-cpy', '원고 이어보기 — 원고 복사 옆 화살표(↓)를 누른 모습')
    nums = [(1,) + left(X, Y, m['copy']), (2,) + above(X, Y, m['cpm']), (3,) + left(X, Y, mid(m['z1'], m['z4'])), (4,) + left(X, Y, m['all'])]
    legend = {**under(A), 'head': '원고 복사 — 연재처에 붙여넣기 좋게',
              'rows': [(1, '<b>원고 복사</b> — 지금 보고 있는 화(불 켜진 화 칩)의 조각글을 차례대로, 사이에 빈 줄 하나'),
                       (2, '<b>옆 화살표(↓)</b> — 복사할 화를 골라요'),
                       (3, '<b>화마다</b> — 오른쪽 숫자가 그 화의 글자 수(공백 포함). 화 제목 없이 본문만'),
                       (4, '<b>‘1권’ 전부</b> — 이 탭의 모든 화를 ‘1화 · 부제’ 제목과 함께(화 사이는 빈 줄 둘)'),
                       ('', S_('영감 카드 · 링크 같은 다른 카드는 원고에도 복사에도 안 들어가요 — 조각글만.'))]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.0 그림 9 - 원고 복사 고르기.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        (cap if sys.argv[1:] == ['cap'] else compose)(pw)
