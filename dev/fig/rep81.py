# 영상함 그림 도구(dev/fig) — v8.1 보고 그림(이야기존 보기 셋 · 원고에서 바로 고치기 — 진짜 화면). 글은 pic80.py(물음 그림)의 것 + 챕터 2 몇 줄.
#   그림 1 보기 셋 · 그림 2 원고에서 바로 고치기 · 그림 3 이 화만 · 그림 4 이어보기 원고 · 그림 5 이어보기 화 보드 · 그림 6 작업대 구역 구분선 · 그림 7 원고 탭 넣고 빼기
# 쓰는 법(cd dev/fig): python3 rep81.py cap → python3 rep81.py compose → /tmp/vbox-fig/out/v8.1 그림 1~7 - ….png
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from rep71 import page_for, put, finish, STYLE, d64, CAPCSS
from rep80 import SEED, LEN, padded, NOANIM2, OUT, TMP
from pic80 import PIECES, SEEDS, HWA, MS, THUMBS
from playwright.sync_api import sync_playwright

MI = """(t) => { const b = [...document.querySelectorAll('.menu button[role=menuitem]')].find(x => x.textContent.includes(t)); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }"""
NOTOAST = "document.getElementById('toast').classList.remove('on')"
CH2 = r"""() => { const P = Canvas.curPage(), now = Date.now();
  tx(null, put => {
    put('tabs', 'TC', { page: P.id, name: '챕터 2', order: (S.tabs.TB.order || 0) + 1024, hwa: 1, createdAt: now });
    put('zones', 'ZC1', { tab: 'TC', name: '재회', order: 1024, createdAt: now });
    put('items', 'C1', { kind: 'text', zone: 'ZC1', x: 24, y: 40, w: 280, h: 200, z: 1, hidden: false, name: '다시 만난 밤', body: '석 달 만이었다.\n그는 여전히 정원의 같은 자리에 서 있었다. 비에 젖은 어깨가 낯설 만큼 넓었다.\n“기다리지 말라고 했잖아요.”\n“기다린 적 없소. 매일 지나갔을 뿐이지.”', pst: 'draft', ho: 1024, createdAt: now });
    put('items', 'D1', { kind: 'text', zone: 'H4', x: 340, y: 40, w: 280, h: 200, z: 3, hidden: false, name: '초대장', body: '가면무도회의 초대장은 금박이었다.\n“가면은 안 쓰겠소.” 그가 말했다. “내가 누구 곁에 서 있는지, 다들 알아보도록.”\n나는 초대장을 접었다. 손끝이 뜨거웠다.', pst: 'draft', ho: 4096, createdAt: now - 10 });
    put('items', 'C2', { kind: 'text', zone: 'ZC1', x: 24, y: 260, w: 280, h: 200, z: 2, hidden: false, name: '빗속의 대답', body: '“그럼 오늘은요?”\n그가 우산을 접었다. 빗방울이 우리 사이로 떨어졌다.\n“오늘은 멈췄소.”', pst: 'edit', ho: 2048, createdAt: now + 1 });
  }, { quiet: true, raw: true });
  UI.sv = {}; UI.msOne = false; Undo.stack.length = 0; App.render(); }"""

def cap(pw):
    M = {}
    b, ctx, page, errs, srv = launch(pw, width=1140, height=760, scale=2)
    thumbs = {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS}
    install(ctx, thumbs)
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s); I = lambda t: W(MI, t)
    W(STYLE, ['rp-81', NOANIM2 + '#toast{display:none!important}.vb-tip{display:none!important}'])
    def grab(name, x0, y0, x1, y1, extra):
        clip = {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}
        shot(page, f'{TMP}/{name}.png', clip)
        rel = lambda r: None if not r else {'x': r['x'] - x0, 'y': r['y'] - y0, 'w': r['w'], 'h': r['h']}
        M[name] = {'w': clip['width'], 'h': clip['height'], **{k: rel(v) for k, v in extra.items()}}
    lens = {p[0]: padded(p[3], LEN[p[0]]) for h in HWA for p in h[2] if p[0] in LEN}
    W(SEED, [PIECES, SEEDS, HWA, MS, lens]); page.wait_for_timeout(1000)
    W(CH2); page.wait_for_timeout(600)

    # 그림 1 — 주소 줄의 보기 셋(1권 · 원고) — 넓은 창(표가 위 띠의 빈자리에 들게)
    page.set_viewport_size({'width': 1400, 'height': 760}); page.wait_for_timeout(500)
    W("(() => { UI.tab = 'TB'; saveUI(); App.render(); })()"); page.wait_for_timeout(400)
    W("Story.setView('ms')"); page.wait_for_timeout(1000); W("Canvas.select(null)")
    grab('r81-view', 0, 0, 1400, 330, {'plus': R('#st-inner .wbnav .add'), 'sv': R('#stview'), 'desk': R('#stview [data-sv="desk"]'), 'hwa': R('#stview [data-sv="hwa"]'), 'ms': R('#stview [data-sv="ms"]'),
                                      'seg': R('#viewseg'), 'tabs': R('#st-inner .wbnav [data-tab="TB"]'), 'tc': R('#st-inner .wbnav [data-tab="TC"]'), 'stat': R('#st-inner .carhead .cstat')})

    # 그림 2 — 원고에서 바로 고치기(1화 첫 조각글 끝에 커서)
    page.set_viewport_size({'width': 1140, 'height': 760}); page.wait_for_timeout(500)
    W("document.querySelector('#st-canvas').scrollTop = 0"); page.wait_for_timeout(300)
    W("document.querySelector('#st-canvas').scrollTop = 90"); page.wait_for_timeout(300)
    pc = R('.hwms-pc[data-wb="W0"] .wbw-b'); page.mouse.click(pc['x'] + pc['w'] * 0.55, pc['y'] + 12); page.wait_for_timeout(1200)
    page.keyboard.press('End'); page.wait_for_timeout(200)
    W("(() => { const e = document.querySelector('.hwms-div[data-wb=\"W1\"]'); })()")
    grab('r81-edit', 120, 110, 1140, 760, {'pc': R('.hwms-pc[data-wb="W0"]'), 'div': R('.hwms-div[data-wb="W0"]'), 'chip': R('.hwms-div[data-wb="W0"] .st-chip'), 'more': R('.hwms-div[data-wb="W0"] .hwms-more'),
                                         'meta': R('.hwms-hwa[data-hz="H1"] .meta'), 'hd': R('.hwms-hwa[data-hz="H1"] .hwms-h'), 'div2': R('.hwms-div[data-wb="W1"]'), 'chipbar': R('.hwms-chip[data-hz="H1"]')})
    page.mouse.click(1130, 750); page.wait_for_timeout(600)

    # 그림 3 — 이 화만(4화 · 다음 화 = 챕터 2의 5화)
    W("Canvas.setZone('H4')"); W("Story.setOne(true, 'H4')"); page.wait_for_timeout(1000)
    grab('r81-one', 120, 196, 1140, 760, {'one': R('.hwms-one'), 'nav': R('.hwms-nav'), 'prev': R('.hwms-nav [data-go]:first-child'), 'next': R('.hwms-nav > [data-go]:last-child'), 'at': R('.hwms-nav .at'),
                                        'chips': R('.hwms-chips'), 'hd': R('.hwms-hwa .hwms-h'), 'add': R('.hwms-add')})
    W("Story.setOne(false)"); page.wait_for_timeout(600)

    # 그림 4 — 이어보기 + 원고(1권 끝 · 챕터 2 종이)
    W("(() => { tx(null, put => put('tabs', 'TP', Object.assign({}, S.tabs.TP, { hwa: null })), { quiet: true, raw: true }); })()")
    page.click('#viewseg [data-view="stream"]'); page.wait_for_timeout(1000)
    W("(() => { const s = document.querySelector('.hwms-paper[data-tsec=\"TC\"]'), cv = document.querySelector('#st-canvas'); cv.scrollTop += s.getBoundingClientRect().top - cv.getBoundingClientRect().top - 330; })()"); page.wait_for_timeout(800)
    grab('r81-stream', 120, 110, 1140, 760, {'cl': R('.hwms-cl[data-tab="TC"]'), 'cl1': R('.hwms-cl[data-tab="TB"]'), 'end': R('.hwms-paper[data-tsec="TB"] .hwms-end'), 'ch2': R('.hwms-paper[data-tsec="TC"] .hwms-ch'),
                                           'h5': R('.hwms-hwa[data-hz="ZC1"] .hwms-h'), 'p1': R('.hwms-paper[data-tsec="TB"]'), 'p2': R('.hwms-paper[data-tsec="TC"]'), 'tt': R('.hwms-tt'), 'chip5': R('.hwms-chip[data-hz="ZC1"]')})

    # 그림 5 — 이어보기 + 화 보드(작업대 탭 줄 · 챕터 줄 둘)
    W("Story.setView('hwa')"); page.wait_for_timeout(900)
    page.set_viewport_size({'width': 1140, 'height': 1010}); page.wait_for_timeout(600)
    W("document.querySelector('#st-canvas').scrollTop = 0"); page.wait_for_timeout(500)
    grab('r81-hw', 120, 110, 1140, 1010, {'off': R('.hw-off'), 'hwon': R('.hw-off .hw-hwon'), 'th1': R('.hw-sec[data-tsec="TB"] .hw-th'), 'th2': R('.hw-sec[data-tsec="TC"] .hw-th'),
                                       'c4': R('.hw-col[data-hz="H4"] .hw-ch .t b'), 'c5': R('.hw-col[data-hz="ZC1"] .hw-ch .t b'), 'c5s': R('.hw-col[data-hz="ZC1"] .hw-ch .t span'), 'c5ms': R('.hw-col[data-hz="ZC1"] .hw-ms'), 'sum': R('.hw-h .hw-sum')})

    # 그림 6 — 작업대(1권)의 구역 = 구분선
    page.set_viewport_size({'width': 1140, 'height': 760}); page.wait_for_timeout(400)
    page.click('#viewseg [data-view="tab"]'); page.wait_for_timeout(500)
    W("Story.setView('desk')"); page.wait_for_timeout(500)
    W("(() => { UI.tab = 'TB'; UI.zone.TB = 'H2'; saveUI(); App.render(); })()"); page.wait_for_timeout(700)
    W("(() => { const ws = ['W0', 'W1', 'W2'], H2 = ['W3', 'W4']; tx(null, put => { ws.forEach((id, i) => put('items', id, Object.assign({}, S.items[id], { x: 24 + i * 300, y: 40, h: 170 }))); H2.forEach((id, i) => put('items', id, Object.assign({}, S.items[id], { x: 24 + i * 300, y: 40, h: 170 }))); }, { quiet: true, raw: true }); App.render(); })()"); page.wait_for_timeout(900)
    W("document.querySelector('#st-canvas').scrollTop = 0"); page.wait_for_timeout(300)
    labs = W("[...document.querySelectorAll('#st-inner .secband > .lab')].slice(0, 2).map(l => { const r = l.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })")
    bands = W("[...document.querySelectorAll('#st-inner .secband')].slice(0, 2).map(l => { const r = l.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: 2 }; })")
    grab('r81-desk', 120, 110, 1140, 760, {'l1': labs[0] if labs else None, 'l2': labs[1] if len(labs) > 1 else None, 'b2': bands[1] if len(bands) > 1 else None, 'sv': R('#stview')})

    # 그림 7 — 탭 메뉴(씨앗 = 작업대 탭 · 원고 탭으로)
    W("(() => { UI.tab = 'TP'; saveUI(); App.render(); })()"); page.wait_for_timeout(600)
    tp = R('#st-inner .wbnav [data-tab="TP"]')
    page.click('#st-inner .wbnav [data-tab="TP"]', button='right', position={'x': 6, 'y': tp['h'] - 2}); page.wait_for_timeout(500); page.mouse.move(1130, 750); page.wait_for_timeout(200)
    W("(() => { const m = document.querySelector('body > .menu'); m.style.top = (m.getBoundingClientRect().top + 34) + 'px'; })()"); page.wait_for_timeout(150)   # 그림 표가 탭 줄 아래 빈자리에 들게(메뉴만 조금 내림)
    grab('r81-tab', 120, 110, 1140, 560, {'tab': R('#st-inner .wbnav [data-tab="TP"]'), 'menu': R('body > .menu'), 'on': I('원고 탭으로'), 'tb': R('#st-inner .wbnav [data-tab="TB"]')})
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    M['errs'] = errs[:4]
    b.close(); srv.shutdown(); srv.server_close()
    json.dump(M, open(f'{TMP}/rep81.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['errs'], {k: (round(v['w']), round(v['h'])) for k, v in M.items() if isinstance(v, dict)})
    print({k: [n for n, v in M[k].items() if v is None] for k in M if isinstance(M[k], dict)})

def compose(pw):
    M = json.load(open(f'{TMP}/rep81.json'))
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
    above = lambda X, Y, r, d=16: (X(r['x'] + r['w'] / 2), Y(r['y']) - d)
    below = lambda X, Y, r, d=16: (X(r['x'] + r['w'] / 2), Y(r['y'] + r['h']) + d)
    left = lambda X, Y, r, d=16: (X(r['x']) - d, Y(r['y'] + r['h'] / 2))
    right = lambda X, Y, r, d=16: (X(r['x'] + r['w']) + d, Y(r['y'] + r['h'] / 2))
    under = lambda A: {'x': P + L, 'y': A['y'] + A['h'] + 14, 'w': WI}
    S_ = lambda t: f'<span class="s">{t}</span>'

    m, X, Y, A, k = frame('r81-view', '이야기존 › 달빛 계약 결혼 › 1권 — 주소 줄 오른쪽(원고를 고른 모습)')
    nums = [(1,) + above(X, Y, m['desk'], 13), (2,) + above(X, Y, m['hwa'], 13), (3,) + above(X, Y, m['ms'], 13), (4,) + above(X, Y, m['seg'], 13), (5,) + right(X, Y, m['plus'], 16)]
    legend = {**under(A), 'head': '보기 셋 — 한 번 누르면 바로 바뀌어요(소분류마다 기억)',
              'rows': [(1, '<b>작업대</b> — 자유 캔버스. 영감 · 영상 · 조각글을 마음대로 놓는 곳(지금까지의 판)'),
                       (2, '<b>화 보드</b> — 화마다 세로 칸. 조각글 차례를 짜고 다른 화로 옮기는 곳'),
                       (3, '<b>원고</b> — 종이에서 이어 읽고, 누른 자리에서 바로 고치는 곳'),
                       (4, '<b>탭 · 이어보기</b> — 탭 = 지금 챕터만 · 이어보기 = 챕터 전부를 이어서(그림 4 · 5)'),
                       (5, '<b>탭 줄의 책 표 = 원고 탭(챕터)</b> — 탭 = 챕터 · 구역 = 화. 화 번호는 챕터를 넘어 이어 세요'),
                       ('', S_('작업대 탭(예: ‘씨앗’)에서 [화 보드] · [원고]를 누르면 그 탭이 원고 탭이 돼요(알림의 되돌리기로 취소).'))]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.1 그림 1 - 보기 셋.png')

    m, X, Y, A, k = frame('r81-edit', '원고 — 1화 첫 조각글의 글을 누른 모습(창 없이 그 자리에서 편집기)')
    pc = m['pc']
    nums = [(1,) + left(X, Y, {'x': pc['x'], 'y': pc['y'] + 40, 'w': pc['w'], 'h': 30}, 12), (2,) + right(X, Y, m['more'], 14), (3,) + right(X, Y, m['meta'], 10), (4,) + below(X, Y, m['chipbar'], 12)]
    legend = {**under(A), 'head': '원고에서 바로 고치기 — 판의 글 위젯과 같은 편집기',
              'rows': [(1, '<b>글을 누르면 그 자리에서</b> — 커서가 누른 곳에. 고치는 조각글은 왼쪽 띠 · 바깥을 누르면 저장하고 읽기로'),
                       (2, '<b>조각글 줄</b> — 상태 칩(누르면 고르기) · 이름(두 번 = 이름 바꾸기) · 글자 수 · ⋯ 메뉴'),
                       (3, '<b>화 머리</b> — 글자 수 / 목표 · 막대가 쓰는 대로 바로 바뀌어요'),
                       (4, '<b>화 칩</b> — 화마다 글자 수가 같이 바뀌어요. 누르면 그 화로'),
                       ('', S_('조각글 끝에서 ↓ = 다음 조각글 · 처음에서 ↑ = 앞 조각글로 넘어가 이어 써요. 화 끝 ‘＋ 조각글’ = 새 조각글을 그 자리에서 · 화 보드에서 조각글을 두 번 눌러도 여기로 와요.'))]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.1 그림 2 - 원고에서 바로 고치기.png')

    m, X, Y, A, k = frame('r81-one', '원고 — 막대의 ‘이 화만’을 고른 모습(4화 한 장)')
    nums = [(1,) + below(X, Y, m['one']), (2,) + above(X, Y, m['prev']), (3,) + above(X, Y, m['next']), (4,) + below(X, Y, m['chips'], 12)]
    legend = {**under(A), 'head': '전부 | 이 화만 — 여러 장 또는 쓰는 화 한 장',
              'rows': [(1, '<b>전부 · 이 화만</b> — 전부 = 화를 이어서 굴려 읽기 · 이 화만 = 지금 쓰는 화 한 장'),
                       (2, '<b>앞 화</b> — 한 장씩 넘기기'),
                       (3, '<b>다음 화</b> — 챕터를 넘어가요(1권의 4화 다음 = 챕터 2의 5화). 맨 끝이면 ‘＋ n화 더하기’'),
                       (4, '<b>화 칩</b> — 누르면 그 화 한 장으로(전부일 때는 그 자리로 굴러감)')]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.1 그림 3 - 이 화만.png')

    m, X, Y, A, k = frame('r81-stream', '원고 + [이어보기] — 1권 끝과 챕터 2 사이를 굴려 본 모습')
    nums = [(1,) + right(X, Y, m['chip5'], 16), (2,) + left(X, Y, m['end'], 12), (3,) + left(X, Y, m['ch2'], 30), (4,) + left(X, Y, m['h5'], 30)]
    legend = {**under(A), 'head': '이어보기 — 챕터마다 종이 한 장, 위아래로',
              'rows': [(1, '<b>챕터 칩</b> — 막대의 화 칩 사이에 챕터 이름(‘챕터 2’ · 5화). 챕터 이름을 누르면 그 챕터의 첫 화로'),
                       (2, '<b>챕터 끝</b> — ‘1권 끝 · 화 · 글자 수’ 옆 ‘＋ n화 더하기’'),
                       (3, '<b>다음 종이 = 다음 챕터</b> — 맨 위에 챕터 이름 · 화 범위 · 글자 수'),
                       (4, '<b>화 번호 이어 셈</b> — 1권이 1~4화라 챕터 2는 5화부터'),
                       ('', S_('굴리면 탭 줄 · 화 칩이 지금 읽는 곳을 따라와요. 작업대 탭(씨앗 · 조각글)은 맨 위에 얇은 줄로만.'))]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.1 그림 4 - 이어보기 원고.png')

    m, X, Y, A, k = frame('r81-hw', '화 보드 + [이어보기] — 챕터마다 한 줄')
    nums = [(1,) + right(X, Y, {'x': m['off']['x'] + 260, 'y': m['off']['y'], 'w': 1, 'h': m['off']['h']}, 0) if False else (1,) + left(X, Y, m['hwon'], 12), (2,) + right(X, Y, m['th1'] | {'w': 200}, 10), (3,) + right(X, Y, m['th2'] | {'w': 200}, 10), (4,) + right(X, Y, m['c5ms'], 26)]
    legend = {**under(A), 'head': '이어보기 화 보드 — 챕터 줄을 넘어 끌어 옮겨도 돼요',
              'rows': [(1, '<b>작업대 탭</b>(조각글 · 씨앗) — 원고에 안 들어가요. ‘원고 탭으로’를 누르면 챕터가 돼요'),
                       (2, '<b>챕터 1(1권)</b> — 이름 · 화 범위 · 조각글 수 · 글자 수. 두 번 누르면 이름 바꾸기'),
                       (3, '<b>챕터 2</b> — 다음 줄. 카드를 끌어 다른 챕터의 화로 옮겨도 돼요(카드 메뉴 ‘다른 화로’도 모든 챕터)'),
                       (4, '<b>5화(챕터 2의 첫 화)</b> — 번호가 챕터를 넘어 이어져요')]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.1 그림 5 - 이어보기 화 보드.png')

    m, X, Y, A, k = frame('r81-desk', '작업대 — 1권(원고 탭)의 구역')
    nums = []
    if m.get('l1'): nums.append((1,) + right(X, Y, m['l1'], 12))
    if m.get('b2'): nums.append((2,) + right(X, Y, {'x': m['b2']['x'] + 820, 'y': m['b2']['y'] - 14, 'w': 1, 'h': 2}, 0))
    legend = {**under(A), 'head': '이야기존의 구역 = 얇은 구분선',
              'rows': [(1, '<b>이름</b> — 원고 탭이면 ‘1화 · 부제’(구역 이름이 부제) · 작업대 탭이면 구역 이름 그대로'),
                       (2, '<b>구분선</b> — 탭 모양 이름표 대신 실선 한 줄(지금 구역은 선이 살짝 진해요)'),
                       ('', S_('영상함 · 스크랩존의 구역은 그대로예요.'))]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.1 그림 6 - 작업대 구역 구분선.png')

    m, X, Y, A, k = frame('r81-tab', '조각글 탭(작업대 탭)을 우클릭한 모습')
    tb_ = m['tab']; nums = [(1,) + below(X, Y, {'x': tb_['x'] + tb_['w'] * 0.5, 'y': tb_['y'], 'w': tb_['w'] * 0.5, 'h': tb_['h']}, 12), (2,) + right(X, Y, m['on'], 12), (3,) + below(X, Y, m['tb'], 12)]
    legend = {**under(A), 'head': '원고 탭 넣고 빼기 — 탭마다',
              'rows': [(1, '<b>탭 우클릭</b>(폰 · 아이패드는 길게 누르기)'),
                       (2, '<b>원고 탭으로</b> — 이 탭이 챕터가 돼요(구역 = 화). 원고 탭이면 이 자리가 ‘원고에서 빼기’'),
                       (3, '<b>책 표</b> — 원고 탭이라는 표시')]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.1 그림 7 - 원고 탭 넣고 빼기.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        (cap if sys.argv[1:] == ['cap'] else compose)(pw)
