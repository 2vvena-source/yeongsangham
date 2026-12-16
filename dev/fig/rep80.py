# 영상함 그림 도구(dev/fig) — v8.0 보고 그림(이야기존 — 진짜 화면). 글은 pic80.py(물음 그림)의 것을 그대로 씀.
#   그림 1 이야기존과 조각글 · 그림 2 보기 창의 영감 · 그림 3 상자에 급하게 영감 · 그림 4 화 보드 · 그림 5 원고 이어보기
# 쓰는 법(cd dev/fig): python3 rep80.py cap → python3 rep80.py compose → /tmp/vbox-fig/out/v8.0 그림 1~5 - ….png
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from rep71 import page_for, put, finish, STYLE, d64, CAPCSS
from pic80 import PIECES, SEEDS, HWA, MS, THUMBS
from playwright.sync_api import sync_playwright

OUT = '/tmp/vbox-fig/out'; TMP = '/tmp/vbox-fig'
NOANIM2 = "*{transition:none!important;animation:none!important}#toast{transition:none!important}.vb-tip{display:none!important}"
# 2화 · 3화 조각글은 글자 수를 맞추려고 뒤에 이어 붙이는 글(카드에는 첫머리만 · 원고 그림은 1화만 보임)
PAD = ['그의 목소리는 낮았지만 이상하게 또렷했다. 나는 대답하지 않고 창밖을 보았다. 비는 그칠 기미가 없었다.',
       '“계약은 계약이오.” 그가 말했다. 그런데 그 말을 하는 얼굴이 조금도 계약 같지 않았다.',
       '나는 찻잔을 내려놓았다. 손끝이 떨리는 걸 들키고 싶지 않았다. 이 저택에서 보낸 날들이 하나씩 떠올랐다.',
       '복도 끝에서 시녀들의 웃음소리가 들렸다. 나는 숨을 고르고, 그가 내민 손을 바라보았다.']
def padded(head, n):
    out = head; i = 0
    while len(out.replace('\n', '')) < n: out += '\n' + PAD[i % len(PAD)]; i += 1
    return out
LEN = {'첫날 밤의 규칙': 2380, '서재의 불빛': 2210, '비 오는 정원': 2380, '손끝이 먼저': 1790, '가면무도회 초대장': 1450}

SEED = r"""([PIECES, SEEDS, HWA, MS, LENS]) => { App.setSpace('story'); const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), C = S.cats[P.cat], now = Date.now();
  tx(null, put => {
    put('cats', C.id, Object.assign({}, C, { name: '연재작' }));
    put('pages', P.id, Object.assign({}, P, { name: '달빛 계약 결혼', icon: 'heart' }));
    put('tabs', T.id, Object.assign({}, T, { name: '씨앗' })); put('zones', Z.id, Object.assign({}, Z, { name: '영상에서 온 것' }));
    put('tabs', 'TP', { page: P.id, name: '조각글', order: (T.order || 0) + 1024, createdAt: now }); put('zones', 'ZP', { tab: 'TP', name: '쓰는 중 — 4화', order: 1024, createdAt: now });
    put('tabs', 'TB', { page: P.id, name: '1권', order: (T.order || 0) + 2048, hwa: 1, createdAt: now });
    HWA.forEach((h, i) => put('zones', 'H' + (i + 1), { tab: 'TB', name: h[1], order: 1024 * (i + 1), createdAt: now }));
    put('pages', 'P2', { cat: C.id, space: 'story', name: '북부의 겨울', icon: 'book', order: (P.order || 0) + 1024, createdAt: now });
    put('tabs', 'T21', { page: 'P2', name: '씨앗', order: 1024, createdAt: now }); put('zones', 'Z21', { tab: 'T21', name: '기본', order: 1024, createdAt: now });
    put('cats', 'C2', { name: '구상 중', space: 'story', order: (C.order || 0) + 1024, createdAt: now });
    put('pages', 'P3', { cat: 'C2', space: 'story', name: '악녀의 정원', icon: 'seeds', order: 1024, createdAt: now });
    put('tabs', 'T31', { page: 'P3', name: '씨앗', order: 1024, createdAt: now }); put('zones', 'Z31', { tab: 'T31', name: '기본', order: 1024, createdAt: now });
    PIECES.forEach((p, i) => put('items', p[0], { kind: 'text', zone: 'ZP', x: 24 + i * 300, y: 40, w: 280, h: 300, z: i + 1, hidden: false, name: p[1], body: p[3], pst: p[2], createdAt: now - 3e5 + i }));
    SEEDS.forEach((s, i) => put('items', s[0], { kind: 'video', seed: 1, t: s[5].split(':').reduce((a, x) => a * 60 + Number(x), 0), zone: Z.id, x: 24 + i * 300, y: 40, w: 280, h: 262, z: i + 1, hidden: false, vid: s[1], kind2: 'video', url: 'https://www.youtube.com/watch?v=' + s[1], title: s[2], channel: s[3], dur: s[4], memo: s[6], createdAt: now - 4e5 + i }));
    put('items', 'IT', { kind: 'text', seed: 1, zone: Z.id, x: 24, y: 330, w: 280, h: 150, z: 9, hidden: false, name: '', body: '프러포즈는 계약서 뒷면에 — 마지막 화에서', createdAt: now - 4e5 + 9 });
    let k = 0;
    HWA.forEach((h, i) => h[2].forEach((p, j) => { const ms = MS.find(m => m[0] === p[0]); const body = ms ? ms[3].join('\n') : (LENS[p[0]] || p[3]); put('items', 'W' + (k++), { kind: 'text', zone: 'H' + (i + 1), x: 24, y: 40 + j * 200, w: 300, h: 180, z: 1, hidden: false, name: p[0], body, pst: p[1], ho: (j + 1) * 1024, createdAt: now - 2e5 + k }); }));
    put('items', 'SX', { kind: 'video', seed: 1, t: 760, zone: 'H4', x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'rofanCCCCC3', kind2: 'video', url: 'https://www.youtube.com/watch?v=rofanCCCCC3', title: '비 오는 날 재회 장면 모음', channel: '로판 연구소', dur: '24:10', memo: '우산이 한쪽으로만 기울어 있다', ho: 1024, createdAt: now });
  }, { quiet: true, raw: true });
  UI.pv = false; UI.view = 'tab'; UI.box = false; saveUI(); Undo.stack.length = 0; Undo.redo.length = 0; App.render(); return P.id; }"""

def cap(pw):
    M = {}
    b, ctx, page, errs, srv = launch(pw, width=1060, height=720, scale=2)
    thumbs = {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS}
    install(ctx, thumbs)
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s)
    W(STYLE, ['rp-80', NOANIM2])
    def grab(name, x0, y0, x1, y1, extra):
        clip = {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}
        shot(page, f'{TMP}/{name}.png', clip)
        rel = lambda r: None if not r else {'x': r['x'] - x0, 'y': r['y'] - y0, 'w': r['w'], 'h': r['h']}
        M[name] = {'w': clip['width'], 'h': clip['height'], **{k: ([rel(x) | {'t': x.get('t', '')} for x in v] if isinstance(v, list) else rel(v)) for k, v in extra.items()}}

    lens = {p[0]: padded(p[3], LEN[p[0]]) for h in HWA for p in h[2] if p[0] in LEN}
    PID = W(SEED, [PIECES, SEEDS, HWA, MS, lens]); page.wait_for_timeout(1200)

    # 그림 1 — 조각글 탭
    W("(() => { UI.tab = 'TP'; saveUI(); App.render(); })()"); page.wait_for_timeout(1500); W("Canvas.select(null)"); W("document.getElementById('toast').classList.remove('on')")
    c2 = R('.wbw[data-wb="PB"] .st-chip')
    page.click('.wbw[data-wb="PB"] .st-chip'); page.wait_for_timeout(500); page.mouse.move(5, 715); page.wait_for_timeout(200)
    grab('r80-piece', 0, 0, 1060, 720, {'stab': R('#tabsx [data-t="story"]'), 'headA': R('.wbw[data-wb="PA"] .wbw-h'), 'menu': R('body > .menu'), 'cntC': R('.wbw[data-wb="PC"] .st-g'), 'add': R('#wbadd'), 'chipA': R('.wbw[data-wb="PA"] .st-chip')})
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # 그림 2 — 영상함의 보기 창 · 영감
    W("App.setSpace('video')"); page.wait_for_timeout(900)
    Z0 = W("Canvas.curZone().id")
    W(f"""tx(null, put => {{ const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(); put('pages', P.id, Object.assign({{}}, P, {{ name: '연출 공부' }})); put('tabs', T.id, Object.assign({{}}, T, {{ name: '비 오는 장면' }})); put('zones', Z.id, Object.assign({{}}, Z, {{ name: '재회' }}));
        put('items', 'wv', {{ kind: 'video', zone: Z.id, x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'rofanCCCCC3', kind2: 'video', url: 'https://www.youtube.com/watch?v=rofanCCCCC3', title: '비 오는 날 재회 장면 모음', channel: '로판 연구소', dur: '24:10', memo: '', createdAt: Date.now() }}); }}, {{ quiet: true, raw: true }}); Undo.stack.length = 0; App.render();""")
    page.wait_for_timeout(500)
    W("(() => { const z = Object.values(S.zones).find(z => z.name === '영상에서 온 것'); UI.seedTo = { zone: z.id, tab: z.tab }; saveUI(); })()")   # 놓을 곳은 이미 정해 둠(처음 한 번 고른 뒤의 모습)
    W("Watch.open('wv', 760)"); page.wait_for_timeout(2200)
    th = d64(thumbs['rofanCCCCC3'])
    W("""(th) => { const pl = document.querySelector('#vw .vw-pl'); const f = document.createElement('img'); f.src = th; f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:3'; pl.style.position = 'relative'; pl.appendChild(f); }""", th)
    page.wait_for_timeout(300)
    page.click('#vw .vw-insp'); page.wait_for_timeout(700); page.mouse.move(5, 715); page.wait_for_timeout(200)
    acts = W("[...document.querySelectorAll('#toast.on .tact')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent, x: r.x, y: r.y, w: r.width, h: r.height }; })")
    grab('r80-watch', 0, 0, 1060, 720, {'insp': R('#vw .vw-insp'), 'inspm': R('#vw .vw-inspm'), 'now': R('#vw .vw-now'), 'msg': R('#toast > span'), 'acts': acts, 'stab': R('#tabsx [data-t="story"]')})
    W("Watch.close()"); W("document.getElementById('toast').classList.remove('on')"); page.wait_for_timeout(400)

    # 그림 3 — 상자에 급하게 영감(이야기존 씨앗 탭 · 상자 열림)
    W("App.setSpace('story')"); page.wait_for_timeout(700)
    W(f"(() => {{ UI.page = '{PID}'; UI.tab = Object.values(S.tabs).find(t => t.page === '{PID}' && t.name === '씨앗').id; saveUI(); App.render(); }})()"); page.wait_for_timeout(1200)
    W("Box.open(true)"); page.wait_for_timeout(600)
    W("Box.addSeed('대사 없이 손끝만 — 3화 끝에 쓸 것')"); page.wait_for_timeout(300)
    W("document.getElementById('toast').classList.remove('on')")
    page.click('#vbx [data-seed]'); page.wait_for_timeout(300)
    page.keyboard.type('계약서 마지막 줄을 지우는 장면'); page.wait_for_timeout(300); W("Canvas.select(null)"); page.mouse.move(5, 715); page.wait_for_timeout(300)
    grab('r80-box', 0, 0, 1060, 720, {'seedb': R('#vbx [data-seed]'), 'ta': R('#vbx textarea'), 'row': R('#vbx .vbx-r[data-t="seed"]'), 'card': R('.wbw[data-wb="I1"]'), 'tc': R('.wbw[data-wb="I1"] .st-tc'), 'ich': R('.wbw[data-wb="I1"] .st-ich'), 'it': R('.wbw[data-wb="IT"]')})
    page.keyboard.press('Escape'); W("Box.open(false)"); page.wait_for_timeout(400)

    # 그림 4 — 화 보드(1권) · 끄는 중
    page.set_viewport_size({'width': 1140, 'height': 760}); page.wait_for_timeout(500)
    W("(() => { UI.tab = 'TB'; saveUI(); App.render(); })()"); page.wait_for_timeout(1300); W("Canvas.select(null)")
    a = W("(() => { const c = document.querySelector('.hw-card[data-wb=\"W6\"]').getBoundingClientRect(), g = document.querySelector('.hw-card[data-wb=\"W4\"]').getBoundingClientRect(); return [c.x + 70, c.y + c.height - 14, g.x + 150, g.y + g.height + 6]; })()")
    page.mouse.move(a[0], a[1]); page.mouse.down(); page.mouse.move(a[0] + 10, a[1] + 8, steps=3); page.mouse.move(a[2], a[3], steps=14); page.wait_for_timeout(300)
    cols = W("[...document.querySelectorAll('.hw-col')].map(e => { const r = e.getBoundingClientRect(); return { t: e.dataset.hz, x: r.x, y: r.y, w: r.width, h: r.height }; })")
    grab('r80-hw', 0, 0, 1140, 760, {'cols': cols, 'ms1': R('.hw-col[data-hz="H1"] .hw-ms'), 'ms4': R('.hw-col[data-hz="H4"] .hw-ms'), 'bar3': R('.hw-col[data-hz="H3"] .hw-bar'), 'lift': R('.hw-lift'), 'ins': R('.hw-ins'), 'sd': R('.hw-card[data-wb="SX"]'), 'goal': R('.hw-goal'), 'addcol': R('.hw-addcol'), 'tab': R('#st-inner .wbnav [data-tab="TB"]'), 'n2': R('.hw-col[data-hz="H2"] .hw-ch .n')})
    page.keyboard.press('Escape'); page.mouse.move(5, 5); W("document.elementFromPoint(5, 5)"); page.mouse.up(); page.wait_for_timeout(600)
    W("Undo.stack.length && Undo.stack[Undo.stack.length - 1].label && Undo.stack[Undo.stack.length - 1].label.includes('→') ? undo() : 0"); page.wait_for_timeout(400)
    W("document.getElementById('toast').classList.remove('on')")

    # 그림 5 — 원고 이어보기(1화)
    page.set_viewport_size({'width': 1140, 'height': 1000}); page.wait_for_timeout(400)
    W("Story.openMs('TB', 'H1')"); page.wait_for_timeout(1000); page.mouse.move(5, 995)
    grab('r80-ms', 0, 0, 1140, 1000, {'back': R('#st-inner .hwms-back'), 'chip1': R('#st-inner .hwms-chip.on'), 'copy': R('#st-inner .hwms-copy'), 'cpm': R('#st-inner .hwms-cpm'), 'h2': R('#st-inner .hwms-hwa h2'), 'div': R('#st-inner .hwms-div'), 'pc': R('#st-inner .hwms-pc')})

    M['errs'] = errs[:4]; M['ver'] = W("document.getElementById('ver').textContent")
    b.close(); srv.shutdown(); srv.server_close()
    json.dump(M, open(f'{TMP}/rep80.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['ver'], M['errs'], {k: (round(v['w']), round(v['h'])) for k, v in M.items() if isinstance(v, dict)})

def compose(pw):
    M = json.load(open(f'{TMP}/rep80.json'))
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

    m, X, Y, A, k = frame('r80-piece', '이야기존 › 달빛 계약 결혼 › 조각글 탭(예시 작품)')
    hA = m['headA']
    nums = [(1,) + left(X, Y, m['stab']), (2, X(hA['x']) - 16, Y(hA['y'] + hA['h'] / 2)), (3,) + left(X, Y, m['menu']), (4,) + right(X, Y, m['cntC']), (5,) + above(X, Y, m['add'])]
    legend = {**under(A), 'head': '이야기존 — 조각글',
              'rows': [(1, '<b>이야기존</b> — 위 띠 셋째 탭. 소분류 하나 = 작품 하나(처음 열면 ‘작품 › 첫 작품’)'),
                       (2, '<b>조각글</b> — 이야기존의 글 위젯은 모두 조각글(펜 머리). 판에서 바로 쓰고, 크게는 우클릭 › 창으로 크게 쓰기'),
                       (3, '<b>상태</b> — 바닥 줄의 칩을 누르면 초안 · 다듬는 중 · 완성(위젯 우클릭 ‘상태 ›’도)'),
                       (4, '<b>글자 수</b> — 공백 포함(줄바꿈은 뺌) · 쓰는 동안 편집기 상태 줄도 같은 셈'),
                       (5, '<b>＋ 위젯</b> › 조각글 · 영감 카드가 맨 앞 — 글을 판에 붙여넣어도(Ctrl+V) 조각글')]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.0 그림 1 - 이야기존과 조각글.png')

    m, X, Y, A, k = frame('r80-watch', '영상함에서 영상을 보다가 — 보기 창(놓을 곳은 처음 한 번 고른 뒤)')
    msg = m['msg']; ac = {a['t']: a for a in m['acts']}
    i1 = above(X, Y, m['insp']); i2 = above(X, Y, m['inspm'])
    nums = [(1, i1[0] - 8, i1[1]), (2, i2[0] + 10, i2[1]), (3, X(msg['x'] + 14), Y(msg['y']) - 16)] + ([(4,) + above(X, Y, ac['가서 보기'])] if '가서 보기' in ac else [])
    legend = {**under(A), 'head': '영상 장면 → 영감 카드',
              'rows': [(1, '<b>영감</b> — 한 번 누르면 지금 장면(▶ 12:40)의 링크가 담긴 카드가 이야기존의 정해 둔 곳에 바로. 영상은 그대로 흘러요'),
                       (2, '<b>▾</b> — 놓을 곳 바꾸기 · 이번만 상자에 담기(처음에는 고르는 창이 한 번 떠요 — v7.3 그 창)'),
                       (3, '<b>알림</b> — 어디에 놓였는지 + 가서 보기(이야기존으로) · 되돌리기'),
                       (4, '<b>가서 보기</b> — 이야기존의 그 카드로. 카드 썸네일을 누르면 그 장면부터 봐요')]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.0 그림 2 - 보기 창의 영감.png')

    m, X, Y, A, k = frame('r80-box', '이야기존 › 씨앗 탭 · 상자를 연 모습')
    nums = [(1,) + right(X, Y, m['seedb']), (2,) + left(X, Y, m['ta']), (3,) + left(X, Y, m['row']), (4,) + above(X, Y, m['tc']), (5,) + left(X, Y, m['it'])]
    legend = {**under(A), 'head': '급할 때는 상자에 영감(작가 12/16 ‘상자 안에 급하게’)',
              'rows': [(1, '<b>영감</b> — 상자 칸 아래(그림 옆). 칸에 쓴 글이 있으면 누르자마자 영감 카드 줄'),
                       (2, '<b>쓰는 칸</b> — 빈 칸에서 영감을 누르면 칸이 반짝 · 쓰고 Enter = 담기 · Esc = 그만'),
                       (3, '<b>영감 줄</b> — 이야기존 판에 끌어다 놓거나 ‘전부 ‘…’에’. 영상함 · 스크랩존 판에는 안 놓여요(알림)'),
                       (4, '<b>보기 창에서 온 영감 카드</b> — ▶ 시각 · ‘영감’ 칩 · 메모 칸에 떠오른 것'),
                       (5, '<b>상자에서 온 영감 카드</b> — 반짝 머리 글 카드(글자 수에 안 셈)')]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.0 그림 3 - 상자에 급하게 영감.png')

    m, X, Y, A, k = frame('r80-hw', '이야기존 › 1권 탭 — 탭 우클릭 › 화 보드로(조각글을 끄는 중)')
    c1 = m['cols'][0]
    nums = [(1, X(c1['x']) - 14, Y(c1['y'] + 20)), (2,) + left(X, Y, m['bar3']), (3,) + left(X, Y, m['ins'])] + ([(4,) + right(X, Y, m['sd'])] if m.get('sd') else []) + [(5,) + right(X, Y, m['ms4']), (6,) + left(X, Y, m['goal'])]
    legend = {**under(A), 'head': '화 보드 — 구역 하나 = 한 화',
              'rows': [(1, '<b>화 머리</b> — 1화 · 2화…(구역 차례) · 구역 이름은 부제 · 두 번 누르면 부제 · 우클릭 메뉴(이 화 목표 · 앞으로 · 뒤로)'),
                       (2, '<b>합계 / 목표 선</b> — 조각글의 공백 포함 합. 검은 금이 목표 — 90%를 넘으면 초록, 넘치면 주황'),
                       (3, '<b>끌어 차례</b> — 파란 줄 = 놓일 자리 · 점선 = 떠난 자리. 다른 화로도 · 되돌리기 한 번(손가락은 길게 눌러 메뉴)'),
                       (4, '<b>영감 카드</b>도 놓여요 — 글자 수에는 안 셈'),
                       (5, '<b>원고</b> — 그 화부터 원고처럼 이어 읽기(그림 5)'),
                       (6, '<b>목표 선</b> — 누르면 이 작품의 화마다 목표(기본 5,000자)'),
                       ('', S_('복사 · 잘라내기 · 붙여넣기(Ctrl+C · X · V)와 Delete는 카드를 누르고 — 붙인 것은 그 화 맨 끝. 끄려면 탭 우클릭 › 작업대로 보기.'))]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.0 그림 4 - 화 보드.png')

    m, X, Y, A, k = frame('r80-ms', '화 머리의 ‘원고’를 누르면')
    c1 = m['chip1']
    nums = [(1, X(c1['x'] + c1['w'] / 2), Y(c1['y'] + c1['h']) + 16), (2,) + above(X, Y, m['copy']), (3,) + left(X, Y, m['div']), (4,) + below(X, Y, m['back'])]
    legend = {**under(A), 'head': '원고 이어보기 — 한 화를 원고처럼',
              'rows': [(1, '<b>화 칩</b> — 누르면 그 화로 · 끝까지 내리면 다음 화로 이어져요'),
                       (2, '<b>원고 복사</b>(권유대로 넣음) — 지금 화의 글 전부를 클립보드로 · ▾ = 다른 화 · 이 탭 전부'),
                       (3, '<b>조각글 사이 금</b> — 상태 · 제목 · 글자 수. 글을 누르면 그 조각글을 창으로 크게 써요'),
                       (4, '<b>화 보드로</b> — 돌아가기(Esc)')]}
    anno(page, nums, legend); page.wait_for_timeout(300); finish(page, 'v8.0 그림 5 - 원고 이어보기.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        (cap if sys.argv[1:] == ['cap'] else compose)(pw)
