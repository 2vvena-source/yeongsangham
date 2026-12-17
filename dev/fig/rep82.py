# 영상함 그림 도구(dev/fig) — v8.2 보고 그림(원고 본문 · 곁 · 조각글 넣기 · 무드보드 · 메모 보드 · 화 보드 · 작업대 — 진짜 화면).
#   그림 1 원고와 곁 칸 · 2 조각글 넣기 전과 후 · 3 끌어서 넣기 · 4 바깥에 자유롭게(나) · 5 무드보드 4x4 · 6 칸 크기 · 7 메모 보드 · 8 화 보드 · 9 작업대
#   cap 번호도 같은 차례(cap 10 = 좁은 창 서랍 — 찍기만, 보고에는 안 씀)
# 쓰는 법(cd dev/fig): python3 rep82.py cap → python3 rep82.py compose → /tmp/vbox-fig/out/v8.2 그림 1~9 - ….png
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from rep71 import page_for, put, finish, STYLE, d64, CAPCSS
from rep80 import NOANIM2, OUT, TMP
from pic80 import SEEDS, HWA, MS, THUMBS
from pic82 import IMG
from playwright.sync_api import sync_playwright

B1 = MS[0][3] + MS[1][3]   # 1화 본문(파혼 선언 + 달빛 아래 제안)
B2 = ['대공저의 첫날 밤은 생각보다 조용했다. 문 너머에서 발소리가 멈췄다가, 다시 멀어졌다.', '나는 계약서의 다섯째 줄을 다시 읽었다. 침실은 따로. 사교계에는 함께.', '“잠이 안 오십니까.”', '새벽 두 시, 서재에는 아직 불이 켜져 있었다.']
B3 = ['비가 쏟아지기 시작한 건 정원 한가운데서였다.', '머리 위로 그림자가 졌다. 우산이었다.']
SEED = r"""async ([SEEDS, B1, B2, B3, IMG]) => { App.setSpace('story'); const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), C = S.cats[P.cat], now = Date.now();
  const svgFile = (uri, name) => new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 480; c.height = 336; const g = c.getContext('2d'); const k = Math.max(480 / im.width, 336 / im.height); g.drawImage(im, (480 - im.width * k) / 2, (336 - im.height * k) / 2, im.width * k, im.height * k); c.toBlob(b => res(new File([b], name + '.jpg', { type: 'image/jpeg' })), 'image/jpeg', 0.9); }; im.src = uri; });
  const keep = async (key, name) => { const { bid, r } = await Scrap.keepImage(await svgFile(IMG[key], name)); return { k: 'img', blob: bid, iw: r.w, ih: r.h, cap: name }; };
  const castle = await keep('castle', '대공저의 밤'), candle = await keep('candle', '촛불 하나'), frost = await keep('frost', '서리 낀 창'), dress = await keep('dress', '와인빛 드레스');
  const T_ = (o, x, y, w, h, id) => Object.assign({ id, x, y, w, h }, o);
  const north = [T_(castle, 0, 0, 2, 2, 'mt1'), T_({ k: 'col', c: '#1F2A44', cap: '밤하늘' }, 2, 0, 1, 1, 'mt2'), T_({ k: 'grad', c: '#2B3A67', c3: '#9A6A8E', c2: '#F0B999', ang: '135', cap: '해 질 녘' }, 3, 0, 1, 1, 'mt3'),
    T_({ k: 'pat', p: 'tartan', c: '#22304F', c2: '#8C1F2B', cap: '북부 타탄' }, 2, 1, 1, 1, 'mt4'), T_(candle, 3, 1, 1, 2, 'mt5'), T_({ k: 'col', c: '#7A1F2B', cap: '와인' }, 0, 2, 1, 1, 'mt6'), T_(dress, 1, 2, 2, 1, 'mt7'),
    T_({ k: 'col', c: '#8E99A6', cap: '카일의 눈' }, 0, 3, 1, 1, 'mt8'), T_({ k: 'pat', p: 'lace', c: '#7A1F2B', c2: '#F1DCC0', cap: '레이스 점' }, 2, 3, 1, 1, 'mt9')];
  const rain = [T_(frost, 0, 0, 2, 2, 'rt1'), T_({ k: 'col', c: '#C9D6DF', cap: '서리' }, 2, 0, 1, 1, 'rt2'), T_({ k: 'grad', c: '#F5F8FA', c2: '#B5C7D8', ang: '160', cap: '새벽 서리' }, 3, 0, 1, 1, 'rt3'), T_({ k: 'pat', p: 'diag', c: '#C9D3DD', c2: '#FFFFFF', cap: '은사 줄' }, 2, 1, 2, 1, 'rt4')];
  tx(null, put => {
    put('cats', C.id, Object.assign({}, C, { name: '연재작' }));
    put('pages', P.id, Object.assign({}, P, { name: '달빛 계약 결혼', icon: 'heart' }));
    put('tabs', T.id, Object.assign({}, T, { name: '씨앗' })); put('zones', Z.id, Object.assign({}, Z, { name: '작품 내내 쓰는 것' }));
    put('tabs', 'TB', { page: P.id, name: '1권', order: (T.order || 0) + 2048, hwa: 1, createdAt: now });
    [['H1', '파혼과 제안', 'done'], ['H2', '대공저의 밤', 'edit'], ['H3', '젖은 어깨', 'draft'], ['H4', '가면무도회', 'draft']].forEach((h, i) => put('zones', h[0], { tab: 'TB', name: h[1], order: 1024 * (i + 1), pst: h[2], createdAt: now }));
    put('items', 'MS1', { kind: 'text', ms: 1, zone: 'H1', x: 24, y: 44, w: 250, h: 330, z: 1, hidden: false, name: '', body: B1.join('\n'), createdAt: now + 1 });
    put('items', 'MS2', { kind: 'text', ms: 1, zone: 'H2', x: 24, y: 44, w: 250, h: 330, z: 1, hidden: false, name: '', body: B2.join('\n'), createdAt: now + 2 });
    put('items', 'MS3', { kind: 'text', ms: 1, zone: 'H3', x: 24, y: 44, w: 250, h: 330, z: 1, hidden: false, name: '', body: B3.join('\n'), createdAt: now + 3 });
    const pc = (id, z, x, y, name, body, ho) => put('items', id, { kind: 'text', zone: z, x, y, w: 226, h: 150, z: 2, hidden: false, name, body, ho, createdAt: now + 10 + ho });
    pc('P1', 'H1', 292, 44, '테라스 첫마디 — 후보', '① “울지 않더군.”\n② “연회장 사람 전부가 들었소.”\n③ “1년이면 됩니다.”\n→ ①로 열고 ③으로 닫기', 1024);
    pc('P2', 'H1', 292, 212, '레온에게 돌려받을 것', '은 펜 · 겨울 망토 · 진주 핀\n— 망토는 3화 정원에서 카일이 다시 덮어 줌(복선)', 2048);
    pc('P3', 'H2', 292, 44, '서재 불빛 — 몇 시?', '새벽 두 시 · 촛불 하나 · 장부를 덮는 손', 1024);
    pc('P4', 'H3', 292, 44, '우산 각도', '우산이 한쪽으로만 기울어 있다 — 젖은 건 그의 어깨뿐', 1024);
    pc('P5', 'H4', 292, 44, '왈츠 세 걸음', '하나, 그의 손이 허리에 닿았다.\n둘, 음악이 바뀌었다.\n셋, 발을 밟았다. 일부러.', 1024);
    put('items', 'RB', { kind: 'mood', zone: 'H3', x: 536, y: 44, w: 300, h: 300, z: 3, hidden: false, name: '무드 · 비 오는 정원', cols: 4, pages: [{ id: 'p1', name: '', tiles: rain }], ho: 2048, createdAt: now + 30 });
    put('items', 'MB', { kind: 'mood', zone: Z.id, x: 24, y: 44, w: 470, h: 470, z: 3, hidden: false, name: '무드 · 북부의 겨울', pin: 1, cols: 4, pages: [{ id: 'p1', name: '', tiles: north }, { id: 'p2', name: '가면무도회', tiles: [] }], createdAt: now + 40 });
    put('items', 'CB', { kind: 'snip', zone: Z.id, x: 512, y: 44, w: 260, h: 300, z: 4, hidden: false, name: '이름과 호칭', pin: 1, pages: [{ id: 'p1', name: '', rows: [['카일 에버하르트', '남주'], ['세레나 블랑', '여주'], ['레온 아스틴', '전 약혼자'], ['북부 대공 전하', ''], ['블랑 영애', ''], ['에버하르트 대공비', '1년 계약']].map((r, i) => ({ id: 'r' + i, t: r[0], n: r[1] })) }], createdAt: now + 50 });
    put('items', 'CM', { kind: 'snip', zone: Z.id, x: 790, y: 44, w: 240, h: 230, z: 5, hidden: false, name: '기호 · 장면 전환', pin: 1, pages: [{ id: 'p1', name: '', rows: [['＊　＊　＊', '장면 전환'], ['「 」', ''], ['……', ''], ['─', '']].map((r, i) => ({ id: 'k' + i, t: r[0], n: r[1] })) }], createdAt: now + 60 });
    SEEDS.slice(0, 1).forEach((s, i) => put('items', s[0], { kind: 'video', seed: 1, t: 760, zone: Z.id, x: 1050, y: 44, w: 260, h: 246, z: 6, hidden: false, vid: s[1], kind2: 'video', url: 'https://www.youtube.com/watch?v=' + s[1], title: s[2], channel: s[3], dur: s[4], memo: s[6], createdAt: now - 1e5 }));
  }, { quiet: true, raw: true });
  UI.pv = false; UI.view = 'tab'; UI.box = false; UI.tab = 'TB'; UI.zone.TB = 'H1'; UI.side = 'col'; UI.sv = {}; UI.msOne = false; UI.sdfold = { CM: 1 }; saveUI(); Undo.stack.length = 0; Undo.redo.length = 0; App.render(); return P.id; }"""
MI = """(t) => { const b = [...document.querySelectorAll('.menu button[role=menuitem]')].find(x => x.textContent.includes(t)); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }"""

def cap(pw, which):
    M = json.load(open(f'{TMP}/rep82.json')) if os.path.exists(f'{TMP}/rep82.json') else {}
    b, ctx, page, errs, srv = launch(pw, width=1240, height=860, scale=2)
    thumbs = {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS}
    install(ctx, thumbs); ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s)
    W(STYLE, ['r82', NOANIM2 + '.blk.sd-flash{animation:none!important}'])
    print('seed', W(SEED, [SEEDS, B1, B2, B3, IMG])); page.wait_for_timeout(1500)
    W("document.getElementById('toast').classList.remove('on')")
    def grab(name, x0, y0, x1, y1, extra):
        clip = {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}
        shot(page, f'{TMP}/{name}.png', clip)
        rel = lambda r: None if not r else {'x': r['x'] - x0, 'y': r['y'] - y0, 'w': r['w'], 'h': r['h']}
        M[name] = {'w': clip['width'], 'h': clip['height'], **{k: rel(v) for k, v in extra.items()}}
    def to_ms(zone='H1'):
        W(f"(() => {{ UI.tab = 'TB'; UI.zone.TB = '{zone}'; saveUI(); }})()"); W("Story.setView('ms')"); page.wait_for_timeout(1300)
        W("document.querySelector('#st-canvas').scrollTop = 0"); page.wait_for_timeout(600); W("Canvas.select(null)")
    def caret_in(text, end=True):
        r = W("""(t) => { const b = [...document.querySelectorAll('.hwms-pc .bt')].find(x => x.textContent.includes(t)); if (!b) return null; b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); return [q.left + q.width - 3, q.top + q.height - 8]; }""", text)
        page.mouse.click(r[0], r[1]); page.wait_for_timeout(900)
        if end: page.keyboard.press('End'); page.wait_for_timeout(200)

    # 그림 1 — 원고와 곁 칸
    if 1 in which:
        to_ms('H1')
        caret_in('손이 떨리지 않아서 다행이었다.'); page.mouse.move(1230, 850); page.wait_for_timeout(400)
        grab('r1', 120, 108, 1240, 860, {'paper': R('.hwms-paper'), 'h1': R('.hwms-hwa[data-hz="H1"] .hwms-h'), 'chip': R('.hwms-hwa[data-hz="H1"] .meta .st-chip'), 'meta': R('.hwms-hwa[data-hz="H1"] .meta'),
                                         'pc': R('.hwms-pc[data-wb="MS1"]'), 'side': R('.sd-col'), 'sh': R('.sd-col .sd-sh'), 'add': R('.sd-col .sd-add'), 'sec1': R('.sd-col [data-sec="z"]'), 'sec2': R('.sd-col [data-sec="pin"]'),
                                         'btn': R('.hwms-bar .sd-btn'), 'btm': R('.hwms-bar .sd-btm'), 'p1': R('.sd-col .sd-w[data-wb="P1"]'), 'mb': R('.sd-col .sd-w[data-wb="MB"]')})
        page.mouse.click(1235, 855); page.wait_for_timeout(600)

    # 그림 2 — 조각글 넣기 전 · 넣은 뒤(커서 없음 → 그 화 끝)
    if 2 in which:
        to_ms('H1')
        W("""(() => { const s = document.querySelector('.hwms-hwa[data-hz="H1"]'); const cv = document.querySelector('#st-canvas'); cv.scrollTop += s.getBoundingClientRect().bottom - 520; })()"""); page.wait_for_timeout(800)
        W("document.querySelector('.sd-col').scrollTop = 0"); page.wait_for_timeout(300)
        bar = R('.hwms-bar'); pap = R('.hwms-paper'); sd = R('.sd-col'); y0 = bar['y'] + bar['h'] + 4
        page.mouse.move(1230, 850); page.wait_for_timeout(300)
        lastb = "(() => { const b = [...document.querySelectorAll('.hwms-pc[data-wb=MS1] .blk')].filter(x => x.textContent.trim()).pop(); const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()"
        sec = R('.hwms-hwa[data-hz="H1"]'); p2 = R('.sd-col .sd-w[data-wb="P2"]')
        M['r2where'] = W("document.querySelector('.sd-col .sd-where').textContent")
        grab('r2a', pap['x'] + 24, y0, sd['x'] + sd['w'] + 14, max(sec['y'] + sec['h'], p2['y'] + p2['h']) + 14, {'p2': p2, 'put': R('.sd-col .sd-w[data-wb="P2"] .sd-put'), 'last': W(lastb)})
        page.click('.sd-col .sd-w[data-wb="P2"] .sd-put'); page.wait_for_timeout(1700)
        sec = R('.hwms-hwa[data-hz="H1"]')
        W(f"""(() => {{ const t = document.getElementById('toast'); t.style.left = '{pap['x'] + 60}px'; t.style.bottom = 'auto'; t.style.top = '{sec['y'] + sec['h'] + 8}px'; t.style.transform = 'none'; t.style.right = 'auto'; }})()"""); page.wait_for_timeout(300)
        W("""document.querySelectorAll('.blk.sd-flash').forEach(b => b.style.background = 'color-mix(in srgb, var(--acc-a) 13%, transparent)')""")
        page.mouse.move(1230, 850); page.wait_for_timeout(300)
        insr = W("(() => { const bs = [...document.querySelectorAll('.blk.sd-flash')]; if (!bs.length) return null; const a = bs[0].getBoundingClientRect(), z = bs[bs.length - 1].getBoundingClientRect(); return { x: a.x, y: a.y, w: a.width, h: z.bottom - a.y }; })()")
        M['r2where2'] = W("document.querySelector('.sd-col .sd-where').textContent")
        tr = R('#toast'); p2 = R('.sd-col .sd-w[data-wb="P2"]')
        grab('r2b', pap['x'] + 24, y0, sd['x'] + sd['w'] + 14, max(tr['y'] + tr['h'], p2['y'] + p2['h']) + 12, {'p2': p2, 'used': R('.sd-col .sd-w[data-wb="P2"] .sd-used'), 'toast': tr, 'ins': insr})
        W("(() => { const t = document.getElementById('toast'); t.classList.remove('on'); t.removeAttribute('style'); })()")
        W("undo()"); page.wait_for_timeout(1200)

    # 그림 3 — 끌어서 넣기(파란 줄) — 손은 ‘그러시죠.’ 바로 아래 문단의 윗부분(줄은 그 사이) · 들린 카드는 줄 아래로
    if 3 in which:
        to_ms('H1'); W("document.querySelector('.sd-col').scrollTop = 0"); page.wait_for_timeout(300)
        hd = R('.sd-col .sd-w[data-wb="P1"] .sd-h'); pap = R('.hwms-paper'); bar = R('.hwms-bar')
        tb = W("""(() => { const b = [...document.querySelectorAll('.hwms-pc[data-wb="MS1"] .blk')].find(x => x.textContent.trim() === '“그러시죠.”'); const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()""")
        page.mouse.move(hd['x'] + 70, hd['y'] + 16); page.mouse.down(); page.mouse.move(hd['x'] + 50, hd['y'] + 40, steps=4)
        page.mouse.move(pap['x'] + 400, tb['y'] + tb['h'] + 24, steps=16); page.wait_for_timeout(350)
        ins = R('.sd-ins'); lf = R('.sd-lift'); sd = R('.sd-col'); lab = R('.sd-ins span')
        y0 = max(bar['y'] + bar['h'] + 4, tb['y'] - 282); y1 = min(860, max(lf['y'] + lf['h'], sd['y'] + 520) + 14)
        page.mouse.move(pap['x'] + 400, tb['y'] + tb['h'] + 24); page.wait_for_timeout(200)
        grab('r3', pap['x'] + 24, y0, sd['x'] + sd['w'] + 14, y1, {'ins': ins, 'lab': lab, 'lift': lf, 'src': R('.sd-col .sd-w.sd-src'), 'side': sd})
        page.mouse.up(); page.wait_for_timeout(1500)
        M['r3after'] = W("Docs.textBody('MS1').then(b => Editor.plain(b.blocks).split('\\n').slice(4, 9))")
        W("undo()"); page.wait_for_timeout(1200)

    # 그림 4 — 바깥에 자유롭게(나)
    if 4 in which:
        page.set_viewport_size({'width': 1500, 'height': 900}); page.wait_for_timeout(500)
        to_ms('H1'); W("UI.side = 'free'; saveUI(); App.render()"); page.wait_for_timeout(1200)
        page.mouse.move(1490, 890); page.wait_for_timeout(300)
        grab('r4', 120, 108, 1500, 900, {'paper': R('.hwms-paper'), 'p1': R('.sd-layer > .sd-w[data-wb="P1"]'), 'p2': R('.sd-layer > .sd-w[data-wb="P2"]'), 'tie': R('.sd-tie.l'), 'pins': R('.sd-pinsin'), 'btm': R('.hwms-bar .sd-btm')})
        W("UI.side = 'col'; saveUI(); App.render()"); page.set_viewport_size({'width': 1240, 'height': 860}); page.wait_for_timeout(600)

    # 그림 5 — 무드보드 4×4(작업대에서 넓게 · 칸 하나를 고름) · 그림 6 — 칸 크기 메뉴
    if 5 in which or 6 in which:
        W("Story.setView('desk')"); page.wait_for_timeout(500)
        W("(() => { UI.tab = Object.values(S.tabs).find(t => t.name === '씨앗').id; saveUI(); App.render(); })()"); page.wait_for_timeout(900)
        W("document.querySelector('#st-canvas').scrollTop = 0"); page.wait_for_timeout(400)
        W(STYLE, ['r82h', '.wbw[data-wb="CB"],.wbw[data-wb="CM"],.wbw[data-wb="I1"]{visibility:hidden!important}'])   # 그림에 상관없는 위젯은 잠깐 가림(찍기만)
        W("Canvas.select('MB', false)"); page.wait_for_timeout(200)
        t = R('.wbw[data-wb="MB"] .mb-t[data-t="mt7"]'); page.mouse.click(t['x'] + 20, t['y'] + 14); page.wait_for_timeout(350)
        page.mouse.move(1235, 855); page.wait_for_timeout(300)
        r = R('.wbw[data-wb="MB"]')
        if 5 in which:
            grab('r5', r['x'] - 36, r['y'] - 12, r['x'] + r['w'] + 14, r['y'] + r['h'] + 14, {'mb': r, 'castle': R('.wbw[data-wb="MB"] .mb-t[data-t="mt1"]'), 'sel': R('.wbw[data-wb="MB"] .mb-t[data-t="mt7"]'), 'rz': R('.wbw[data-wb="MB"] .mb-t[data-t="mt7"] .mb-rz'),
                                                                                         'empty': W("(() => { const t7 = document.querySelector('.wbw[data-wb=MB] .mb-t[data-t=mt7]').getBoundingClientRect(); const c = [...document.querySelectorAll('.wbw[data-wb=MB] .mb-c')].map(e => e.getBoundingClientRect()).filter(q => q.top > t7.bottom - 2).sort((a, b) => a.left - b.left)[0]; return c ? { x: c.x, y: c.y, w: c.width, h: c.height } : null; })()"),
                                                                                         'pal': R('.wbw[data-wb="MB"] .mb-pal'), 'add': R('.wbw[data-wb="MB"] .mb-add'), 'pgs': R('.wbw[data-wb="MB"] .mb-pgs'), 'pin': R('.wbw[data-wb="MB"] .wbw-h .sd-pn')})
        if 6 in which:
            page.mouse.click(t['x'] + t['w'] - 24, t['y'] + t['h'] - 16, button='right'); page.wait_for_timeout(400)
            mi = W(MI, '크기'); page.mouse.move(mi['x'] + 40, mi['y'] + mi['h'] / 2); page.wait_for_timeout(700)
            menus = W("[...document.querySelectorAll('.menu')].map(m => { const q = m.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height }; }).filter(q => q.w > 0)")
            x1 = max([r['x'] + r['w'] + 14] + [q['x'] + q['w'] + 44 for q in menus]); y1 = max([r['y'] + r['h'] + 14] + [q['y'] + q['h'] + 14 for q in menus])
            grab('r5m', r['x'] - 36, r['y'] - 12, min(1240, x1), min(860, y1), {'mb': r, 'sel': R('.wbw[data-wb="MB"] .mb-t[data-t="mt7"]'), 'mi': mi, 'm0': menus[0] if menus else None, 'm1': menus[1] if len(menus) > 1 else None,
                                                                                    'cur': W(MI, '2×1')})
            page.keyboard.press('Escape'); page.wait_for_timeout(200); page.keyboard.press('Escape'); page.wait_for_timeout(300)
        W(STYLE, ['r82h', ''])

    # 그림 7 — 메모 보드(곁에서 — 원고를 쓰는 중)
    if 7 in which:
        to_ms('H1'); caret_in('“그러시죠.”')
        W("""(() => { const c = document.querySelector('.sd-col .sd-w[data-wb="CB"]'); const a = document.querySelector('.sd-col'); a.scrollTop += c.getBoundingClientRect().top - a.getBoundingClientRect().top - 36; })()"""); page.wait_for_timeout(400)
        W("Side.copy('세레나 블랑', '‘세레나 블랑’을 복사했어요')"); page.wait_for_timeout(200)
        W("""(() => { const li = document.querySelector('.sd-col .sd-w[data-wb="CB"] .sn-r[data-r="r1"]'); li.classList.add('ok'); li.insertAdjacentHTML('beforeend', `<span class="okm">${Icons.ui('check', 'ic')}복사함</span>`); })()""")
        h = R('.sd-col .sd-w[data-wb="CB"] .sn-r[data-r="r3"]'); page.mouse.move(h['x'] + 60, h['y'] + h['h'] / 2); page.wait_for_timeout(400)
        cb = R('.sd-col .sd-w[data-wb="CB"]'); cm = R('.sd-col .sd-w[data-wb="CM"]'); pap = R('.hwms-paper')
        W(f"""(() => {{ const t = document.getElementById('toast'); t.style.left = '{cb['x']}px'; t.style.top = '{cm['y'] + cm['h'] + 12}px'; t.style.bottom = 'auto'; t.style.right = 'auto'; t.style.transform = 'none'; }})()"""); page.wait_for_timeout(300)
        tr = R('#toast')
        grab('r6', pap['x'] + 300, max(150, cb['y'] - 16), cb['x'] + cb['w'] + 40, min(860, max(cm['y'] + cm['h'], tr['y'] + tr['h']) + 16),
             {'cb': cb, 'hov': h, 'ins': R('.sd-col .sd-w[data-wb="CB"] .sn-r[data-r="r3"] .ins'), 'ok': R('.sd-col .sd-w[data-wb="CB"] .sn-r[data-r="r1"]'), 'add': R('.sd-col .sd-w[data-wb="CB"] .sn-add'),
              'pgs': R('.sd-col .sd-w[data-wb="CB"] .mb-pgs'), 'cm': cm, 'toast': tr, 'caret': W("(() => { const s = getSelection(); const r = s.getRangeAt(0).getBoundingClientRect(); return { x: r.x, y: r.y, w: 2, h: r.height }; })()")})
        W("(() => { const t = document.getElementById('toast'); t.classList.remove('on'); t.removeAttribute('style'); })()")
        page.mouse.click(1235, 855); page.wait_for_timeout(600)

    # 그림 8 — 화 보드
    if 8 in which:
        W("Story.setView('hwa')"); page.wait_for_timeout(1100); W("document.querySelector('#st-canvas').scrollTop = 0"); page.wait_for_timeout(400)
        page.mouse.move(1235, 855); page.wait_for_timeout(300)
        grab('r7', 120, 108, 1240, 860, {'c1': R('.hw-col[data-hz="H1"] .hw-msc'), 'chip': R('.hw-col[data-hz="H1"] .hw-msc .st-chip'), 'p1': R('.hw-col[data-hz="H1"] .hw-card[data-wb="P1"]'), 'sec': R('.hw-col[data-hz="H1"] .hw-sec2'),
                                         'mb3': R('.hw-col[data-hz="H3"] .hw-card[data-wb="RB"]'), 'pins': R('.hw-pins'), 'pchip': W("(() => { const t = [...document.querySelectorAll('.hw-pins .hw-pchip')].pop(); if (!t) return null; const r = t.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()"), 'add4': R('.hw-col[data-hz="H4"] .hw-add'), 'c4': R('.hw-col[data-hz="H4"] .hw-msc')})

    # 그림 9 — 작업대(1권 › 3화 구역 — 원고 카드 · 조각글 · 그 화의 무드보드)
    if 9 in which:
        W("Story.setView('desk')"); page.wait_for_timeout(500)
        W("(() => { UI.tab = 'TB'; UI.zone.TB = 'H3'; saveUI(); App.render(); })()"); page.wait_for_timeout(900)
        W("Canvas.select(null)"); W("(() => { const b = document.querySelector('.secband[data-sec=H3]'); const cv = document.querySelector('#st-canvas'); cv.scrollTop += b.getBoundingClientRect().top - 206; })()"); page.wait_for_timeout(600)   # 위 막대 둘(이름 · 탭 줄) 아래로
        page.mouse.move(1235, 855); page.wait_for_timeout(300)
        bd = R('.secband[data-sec="H3"]'); rb = R('.wbw[data-wb="RB"]'); ms3 = R('.wbw[data-wb="MS3"]')
        grab('r8', ms3['x'] - 40, bd['y'] - 4, rb['x'] + rb['w'] + 40, min(860, max(rb['y'] + rb['h'], ms3['y'] + ms3['h']) + 20),
             {'ms': ms3, 'open': R('.wbw[data-wb="MS3"] .msc-open'), 'chip': R('.wbw[data-wb="MS3"] .msc-st .st-chip'), 'p4': R('.wbw[data-wb="P4"]'), 'rb': rb, 'pin': R('.wbw[data-wb="RB"] .wbw-h .sd-pn'), 'lab': R('.secband[data-sec="H3"] > .lab')})

    # 찍기만 10 — 좁은 창(아이패드 세로 820) = 서랍
    if 10 in which:
        page.set_viewport_size({'width': 820, 'height': 1000}); page.wait_for_timeout(600)
        to_ms('H1'); page.click('.hwms-bar .sd-btn'); page.wait_for_timeout(700)
        page.mouse.move(10, 990); page.wait_for_timeout(300)
        grab('r9', 0, 0, 820, 1000, {'btn': R('.hwms-bar .sd-btn'), 'col': R('.sd-col'), 'mode': R('.sd-col .sd-mode')})
        page.set_viewport_size({'width': 1240, 'height': 860}); page.wait_for_timeout(400)

    M['errs'] = errs[:4]
    b.close(); srv.shutdown(); srv.server_close()
    json.dump(M, open(f'{TMP}/rep82.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['errs'], {k: (round(v['w']), round(v['h'])) for k, v in M.items() if isinstance(v, dict)})
    print({k: [x for x, v in M[k].items() if v is None] for k in M if isinstance(M[k], dict)})
    print('r3after', M.get('r3after'))

def compose(pw, which):
    M = json.load(open(f'{TMP}/rep82.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)
    os.makedirs(OUT, exist_ok=True)
    P = 18; L = 22; WI = 800 - (P + L) - (P + 6)
    FADE = '-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 56px);mask-image:linear-gradient(90deg,transparent 0,#000 56px);'
    def frame(key, cap_, wi=WI, fade=False):
        m = M[key]; wi = min(wi, m['w'] * 1.05)
        put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 6}px {P}px {P + L}px;width:800px;box-sizing:border-box">
          <div style="{CAPCSS};margin:0 0 6px">{cap_}</div><img id="mk-a" src="{d64(f'{TMP}/{key}.png')}" style="display:block;width:{wi}px;border:1px solid #DDD8CE;border-radius:10px;{FADE if fade else ''}"></div>""")
        A = R('#mk-a'); k = wi / m['w']
        return m, (lambda v: A['x'] + 1 + v * k), (lambda v: A['y'] + 1 + v * k), A, k
    def frame2(ka, kb, ca, cb):   # 위아래 두 장(넣기 전 · 넣은 뒤)
        ma, mb = M[ka], M[kb]; wa = min(WI, ma['w'] * 1.05); wb = min(WI, mb['w'] * 1.05)
        put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 6}px {P}px {P + L}px;width:800px;box-sizing:border-box">
          <div style="{CAPCSS};margin:0 0 6px">{ca}</div><img id="mk-a" src="{d64(f'{TMP}/{ka}.png')}" style="display:block;width:{wa}px;border:1px solid #DDD8CE;border-radius:10px">
          <div style="{CAPCSS};margin:16px 0 6px">{cb}</div><img id="mk-b" src="{d64(f'{TMP}/{kb}.png')}" style="display:block;width:{wb}px;border:1px solid #DDD8CE;border-radius:10px"></div>""")
        A = R('#mk-a'); B_ = R('#mk-b'); k1 = wa / ma['w']; k2 = wb / mb['w']
        return ma, mb, (lambda v: A['x'] + 1 + v * k1), (lambda v: A['y'] + 1 + v * k1), (lambda v: B_['x'] + 1 + v * k2), (lambda v: B_['y'] + 1 + v * k2), A, B_
    above = lambda X, Y, r, d=16: (X(r['x'] + r['w'] / 2), Y(r['y']) - d)
    below = lambda X, Y, r, d=16: (X(r['x'] + r['w'] / 2), Y(r['y'] + r['h']) + d)
    left = lambda X, Y, r, d=16: (X(r['x']) - d, Y(r['y'] + r['h'] / 2))
    right = lambda X, Y, r, d=16: (X(r['x'] + r['w']) + d, Y(r['y'] + r['h'] / 2))
    inside = lambda X, Y, r, d=18: (X(r['x']) + d, Y(r['y']) + d)
    under = lambda A: {'x': P + L, 'y': A['y'] + A['h'] + 14, 'w': WI}
    S_ = lambda t: f'<span class="s">{t}</span>'
    def done(nums, legend, name):
        anno(page, nums, legend); page.wait_for_timeout(300); finish(page, name)

    if 1 in which:
        m, X, Y, A, k = frame('r1', 'v8.2 — 원고(1권 · 1화를 쓰는 중) + 오른쪽 곁 칸(가)')
        pa = m['paper']
        done([(1, X(pa['x']) - 14, Y(m['pc']['y'] + 60)), (2,) + left(X, Y, m['chip'], 14), (3,) + right(X, Y, m['sh'], 16), (4,) + left(X, Y, m['sec1'], 14), (5,) + left(X, Y, m['sec2'], 14), (6,) + above(X, Y, dict(m['btn'], w=m['btn']['w'] + m['btm']['w']), 14)],
             {**under(A), 'head': '원고 = 화마다 본문 한 장 · 곁 = 그 옆의 메모 자리',
              'rows': [(1, '<b>원고 본문</b> — 조각글 줄 · ‘＋ 조각글’ 없이 그냥 이어 써요. 누른 자리에서 바로(편집기 그대로). 아직 안 쓴 화는 <b>빈 종이</b>(누르면 바로 써요)'),
                       (2, '<b>화의 상태</b> — 초안 · 다듬는 중 · 완성(누르면 고르기). 글자 수 / 목표는 본문만 세요'),
                       (3, '<b>곁 머리</b> — 지금 화(굴리면 따라 바뀜) · ‘＋ 붙이기’ = 조각글 · 무드보드 · 메모 보드 · 오른쪽 끝 = 곁 모양'),
                       (4, '<b>이 화</b> — 1화에 붙은 조각글(크림빛 메모)'),
                       (5, '<b>작품 내내</b> — 핀을 꽂은 것. 어느 화를 쓰든 늘 곁에(씨앗 탭에 둔 무드보드 · 메모 보드도)'),
                       (6, '<b>곁 단추</b> — 누르면 곁 켜고 끄기(글만 볼 때) · 옆 ▾ = 모양(오른쪽 곁 칸 · 바깥에 자유롭게 · 숨기기)'),
                       ('', S_('곁 칸은 굴려도 막대 아래에 붙어 있고, 길면 곁만 따로 굴러요. 써 둔 조각글은 곁에 메모로 그대로 있고, 본문은 빈 종이부터예요(답 5).'))]},
             'v8.2 그림 1 - 원고와 곁 칸.png')

    if 2 in which:
        ma, mb, XA, YA, XB, YB, A, B_ = frame2('r2a', 'r2b', '① 넣기 전 — 1화 끝 · 곁의 조각글 ‘레온에게 돌려받을 것’', '② ‘원고에 넣기’를 누른 뒤')
        done([(1,) + left(XA, YA, ma['put'], 14), (2,) + left(XB, YB, dict(mb['ins'], h=30), 12), (3,) + right(XB, YB, mb['used'], 16), (4,) + right(XB, YB, mb['toast'], 16)],
             {**under(B_), 'head': '조각글을 넣으면 — 본문에 문단으로 들어가고, 조각글은 곁에 남아요',
              'rows': [(1, '<b>원고에 넣기</b> — 쓰던 자리(커서)가 있으면 그 자리, 없으면 그 화 원고 끝에'),
                       (2, '<b>들어간 글</b> — 조각글의 줄이 문단으로(서식 그대로) · 잠깐 파랗게 번쩍(그림에서는 옅은 파랑으로 남겨 둠)'),
                       (3, '<b>넣음 표시</b> — 글이 옅어지고 ‘✓ 원고에 넣음 · 1화’. 조각글은 곁에 그대로(지워도 되고 둬도 되고)'),
                       (4, '<b>알림 · 되돌리기</b> — 한 번이면 본문과 넣음 표시가 함께 처음대로'),
                       ('', S_('원고를 쓰는 중(커서가 깜박일 때)에 누르면 그 커서 자리에 들어가요 — 그때 되돌리기는 Ctrl+Z.'))]},
             'v8.2 그림 2 - 조각글 넣기 전과 후.png')

    if 3 in which:
        m, X, Y, A, k = frame('r3', 'v8.2 — 곁의 조각글을 끌어서 종이에 놓기')
        done([(1,) + below(X, Y, m['lift'], 2), (2,) + right(X, Y, m['lab'], 16), (3,) + left(X, Y, dict(m['src'], y=max(m['src']['y'], 0), h=60), 13)],
             {**under(A), 'head': '끌어서 넣기 — 문단 사이 어디든',
              'rows': [(1, '<b>들린 조각글</b> — 곁에서 머리를 잡고 끌어요'),
                       (2, '<b>파란 줄 ‘여기에 들어가요’</b> — 손을 따라 문단 사이를 옮겨 다녀요. 놓으면 그 자리에(이 그림은 ‘그러시죠.’ 바로 아래)'),
                       (3, '<b>있던 자리</b> — 옅게. 넣은 뒤에도 곁에 그대로(넣음 표시)'),
                       ('', S_('바깥에 자유롭게(그림 4)에서도 같아요 — 카드를 종이 위에 놓으면 넣고, 바깥에 놓으면 자리만 옮겨요. 되돌리기 한 번이면 처음대로.'))]},
             'v8.2 그림 3 - 끌어서 넣기.png')

    if 4 in which:
        m, X, Y, A, k = frame('r4', 'v8.2 — 곁 모양 ‘바깥에 자유롭게’(나 · 넓은 창 1500)')
        done([(1,) + above(X, Y, m['p1'], 14), (2,) + below(X, Y, dict(m['tie'], y=m['tie']['y'] - m['p1']['y'] + m['p2']['y']), 30), (3,) + left(X, Y, dict(m['pins'], h=30), 16), (4,) + below(X, Y, m['btm'], 14)],
             {**under(A), 'head': '나 — 종이 바깥을 판처럼',
              'rows': [(1, '<b>화마다 그 화 옆</b> — 처음엔 왼쪽 바깥에 차례로. 머리를 끌면 왼쪽 · 오른쪽 어디든, 놓은 자리가 남아요'),
                       (2, '<b>점선</b> — 카드에서 종이까지. 글과 함께 굴러가요'),
                       (3, '<b>작품 내내</b> — 오른쪽 바깥에 붙어 따라 내려와요'),
                       (4, '<b>곁 단추 옆 ▾</b> — 모양 고르기(오른쪽 곁 칸 · 바깥에 자유롭게 · 숨기기 — 이 기기에 기억)'),
                       ('', S_('창이 좁으면(1224 폭 아래) 저절로 오른쪽 곁 칸으로, 더 좁으면(아이패드 세로 · 폰) 서랍으로 열고 닫아요.'))]},
             'v8.2 그림 4 - 바깥에 자유롭게.png')

    if 5 in which:
        m, X, Y, A, k = frame('r5', 'v8.2 — 무드보드 4×4(작업대 · 칸 하나를 고른 모습)')
        nums = [(1,) + left(X, Y, dict(m['castle'], h=40), 17), (2,) + inside(X, Y, m['sel'], 20), (4,) + left(X, Y, m['pal'], 17), (5,) + left(X, Y, m['pgs'], 17), (6,) + below(X, Y, m['add'], 12)]
        if m.get('empty'): nums.insert(2, (3, X(m['empty']['x'] + m['empty']['w'] / 2), Y(m['empty']['y'] + m['empty']['h'] / 2)))
        done(nums,
             {**under(A), 'head': '무드보드 — 4×4 판에 그림 · 색 · 그라데이션 · 무늬(빈 칸은 비워 둬도 돼요)',
              'rows': [(1, '<b>칸 크기는 제각각</b>(가로×세로) — 성 그림 2×2 · 밤하늘 1×1 · 촛불 1×2 · 드레스 2×1'),
                       (2, '<b>고른 칸</b> — 파란 테. 오른쪽 아래 손잡이를 끌면 크기 · 칸을 끌면 옮기기 · Delete = 그 칸만 지움 · 그림 칸은 두 번 누르면 크게 보기'),
                       (3, '<b>빈 칸</b> — 점선(마우스를 올리거나 보드를 고르면 보여요). 두 번 누르면 그 자리에 ‘＋ 칸’ 메뉴'),
                       (4, '<b>팔레트</b> — 색 · 그라데이션의 색이 모여요. 누르면 #코드 복사'),
                       (5, '<b>페이지</b> — ‘＋ 페이지’로 쪽 늘리기(1 · 가면무도회). 두 번 = 이름 · 우클릭 = 차례 · 지우기'),
                       (6, '<b>＋ 칸</b> — 그림(파일 · 붙여넣기 · 끌어 놓기) · 색 · 그라데이션 · 무늬 여덟'),
                       ('', S_('위젯을 키우면 칸도 같이 커져요(판은 4×4 그대로). 더 큰 판은 위젯 메뉴 › 판 크기(5×5 · 6×6). 무드보드는 몇 개든 — 화마다 따로 둬도 돼요(그림 8 · 9).'))]},
             'v8.2 그림 5 - 무드보드 4x4.png')

    if 6 in which:
        m, X, Y, A, k = frame('r5m', 'v8.2 — 칸 크기(고른 칸 우클릭 › 크기)')
        nums = [(1,) + inside(X, Y, m['sel'], 20)]
        if m.get('m1'): nums.append((2,) + right(X, Y, dict(m['m1'], h=60), 16))
        done(nums,
             {**under(A), 'head': '칸 크기 — 가로×세로',
              'rows': [(1, '<b>고른 칸</b> — 와인빛 드레스(지금 2×1 — 메뉴에 표시)'),
                       (2, '<b>크기</b> — 1×1 한 칸 · 2×1 · 1×2 · 2×2 · 3×1 · 3×2 · 2×3 · 3×3 · 4×2 · 4×4. 고르면 바로 바뀌고, 겹치는 칸은 아래로 밀려요(되돌리기 한 번)'),
                       ('', S_('손잡이로 끌어도 같아요(칸 단위로 맞춰짐). 폰 · 아이패드는 칸을 길게 눌러 메뉴.'))]},
             'v8.2 그림 6 - 무드보드 칸 크기.png')

    if 7 in which:
        m, X, Y, A, k = frame('r6', 'v8.2 — 메모 보드(곁 · 1화를 쓰는 중)', fade=True)
        cb = m['cb']
        done([(1,) + left(X, Y, m['hov'], 14), (2,) + left(X, Y, m['ins'], 14), (3,) + left(X, Y, m['ok'], 14), (4,) + left(X, Y, dict(m['add'], x=cb['x']), 14), (5,) + left(X, Y, dict(m['cm'], h=34), 14), (6,) + right(X, Y, m['toast'], 14)],
             {**under(A), 'head': '메모 보드 — 붙여 쓸 글을 줄로(여러 개 · 페이지)',
              'rows': [(1, '<b>줄</b> — 누르면 복사(곁말 ‘남주’ 같은 것은 빼고 글만) · 두 번 = 고치기 · 끌어서 차례'),
                       (2, '<b>넣기</b> — 원고를 쓰는 중이면 줄에 올렸을 때 떠요. 누르면 커서 자리에 바로'),
                       (3, '<b>✓ 복사함</b> — 누른 줄에 잠깐'),
                       (4, '<b>＋ 한 줄</b> — Enter = 다음 줄. 보드를 고르고 Ctrl+V = 여러 줄이 한꺼번에(탭 뒤는 곁말)'),
                       (5, '<b>여러 개 · 접기</b> — ‘기호 · 장면 전환’은 접어 둔 보드(머리만)'),
                       (6, '<b>알림</b>'),
                       ('', S_('페이지는 아래 띠 ‘＋ 페이지’. 작업대에서는 같은 보드가 위젯으로.'))]},
             'v8.2 그림 7 - 메모 보드.png')

    if 8 in which:
        m, X, Y, A, k = frame('r7', 'v8.2 — 화 보드(1권)')
        done([(1,) + left(X, Y, dict(m['c1'], h=40), 14), (2,) + left(X, Y, dict(m['p1'], h=34), 14), (3,) + left(X, Y, dict(m['mb3'], h=40), 14), (4,) + right(X, Y, m['pchip'], 16), (5,) + left(X, Y, dict(m['c4'], h=40), 14)],
             {**under(A), 'head': '화 보드 — 화마다 원고 카드 + 곁',
              'rows': [(1, '<b>원고 카드</b> — 화의 상태 · 글자 수 / 목표 · 막대 · 첫 줄. 누르면 원고 종이에서 그 화'),
                       (2, '<b>곁</b> — 그 화의 조각글(크림빛). 끌어서 다른 화로 · 두 번 누르면 원고 곁에서 쓰기'),
                       (3, '<b>화마다 무드보드</b> — 3화만의 ‘비 오는 정원’(작은 그림)'),
                       (4, '<b>작품 내내</b> — 핀을 꽂은 것은 맨 위 한 줄(누르면 메뉴)'),
                       (5, '<b>빈 종이</b> — 아직 안 쓴 화. 누르면 원고에서 바로 쓰기 · 칸 아래 ‘＋ 붙이기’'),
                       ('', S_('합계 · 막대는 원고 본문만 세요(조각글 · 영감 카드는 안 셈).'))]},
             'v8.2 그림 8 - 화 보드.png')

    if 9 in which:
        m, X, Y, A, k = frame('r8', 'v8.2 — 작업대(1권 › 3화 구역)')
        done([(1,) + left(X, Y, dict(m['ms'], h=40), 15), (2,) + below(X, Y, m['open'], 13), (3,) + above(X, Y, m['p4'], 13), (4,) + above(X, Y, m['rb'], 13)],
             {**under(A), 'head': '작업대 — 같은 것이 판에서는',
              'rows': [(1, '<b>원고 카드</b> — 그 화의 원고 본문(책 · ‘3화 원고’ · 상태 칩 · 글자 수 / 목표 · 막대 · 첫 줄)'),
                       (2, '<b>원고에서 쓰기</b> — 또는 두 번 누르면 원고 종이로 가서 바로'),
                       (3, '<b>조각글</b> — 크림빛 메모 · 머리에 글자 수(넣었으면 ✓)'),
                       (4, '<b>무드보드</b> — 이 화의 것(머리의 핀을 누르면 작품 내내)'),
                       ('', S_('‘＋ 위젯’에도 무드보드 · 메모 보드(몇 개든). 위젯을 다른 화 구역으로 옮기면 그 화의 곁으로.'))]},
             'v8.2 그림 9 - 작업대.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    which = {int(x) for x in sys.argv[2:]} or {1, 2, 3, 4, 5, 6, 7, 8, 9}
    with sync_playwright() as pw:
        (cap if sys.argv[1] == 'cap' else compose)(pw, which)
