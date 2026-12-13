# v6.3 시험 — 보드 카드 끌어 옮기기 · 그룹 카드에 넣기(작가 12/13 16:32 ‘이어서 진행’ — 계획의 v6.1.1 · 작업실 견본 v7.1 wireDrag · aim · solve 그대로)
#   ① 머리를 잡고 끌면 손을 따라옴 · 점선(.wbph) · 줄 자리(.wbln) · 판 drag · 몸 wbc-dragging
#   ② 다른 카드 위쪽 절반 = 그 카드 자리로(그 카드 · 아래 카드가 비켜 내려감) · 놓으면 자리(bp u:1) · 이 판의 카드가 다 그 자리로 굳음(작업실 견본처럼) · 되돌리기 한 번 ‘카드 옮기기’ · 알림 없음 · 작업대 자리 그대로
#   ③ 아래쪽 절반 = 그 바로 아래로(위 빈자리는 빈 채로) · ④ 빈 곳 = 윗변이 닿은 눈금 · 다른 카드는 그대로 · 판 아래 너머로 가도 가장 낮은 카드 아래 두 칸까지만
#   ⑤ Esc = 그만두기(제자리 · 적지 않음 · 놓는 손이 누르기가 되지 않음) · 머리의 단추를 눌러 끌면 안 끌림 · 끄는 판 끝에서 굴림
#   ⑥ 그룹 카드 위 = 진한 테 + ‘이름’에 넣기 · 점선 숨김 · 놓으면 그 그룹 안(작업대 상자 안 아래 빈 자리 · 상자 커짐) · 알림 · 되돌리기 = 제자리 카드로
#   ⑦ 그룹 카드도 끌어 옮김 · ⑧ 새로고침해도 그 자리 · 판 줄 수가 줄면 오른쪽 자리는 마지막 줄에 보이기만(적지 않음) · 다시 넓어지면 제자리
#   ⑨ 이어보기 — 다른 구역 띠 위로 가도 제 판 안 · 구역 그대로 · ⑩ 손가락(touch) 끌기 · 끄는 중 길게 누르기 메뉴 없음 · ⑪ 작업대로 돌아가면 위젯 자리 그대로
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

SEED = r"""() => { const P = Canvas.curPage(), Z = Canvas.curZone(), now = Date.now();
  const v = (id, x, y, ex) => Object.assign({ kind: 'video', zone: Z.id, x, y, w: 300, h: 268, z: 1, hidden: false, vid: (id + 'xxxxxxxxxxx').slice(0, 11), url: 'https://www.youtube.com/watch?v=' + (id + 'xxxxxxxxxxx').slice(0, 11), title: '영상 ' + id, channel: '채널 ' + id, dur: '3:00', memo: '', createdAt: now }, ex || {});
  tx(null, put => {
    put('items', 'v1', v('v1', 24, 40)); put('items', 'v2', v('v2', 344, 40)); put('items', 'v3', v('v3', 664, 40));
    put('items', 't1', { kind: 'text', zone: Z.id, x: 24, y: 340, w: 300, h: 180, z: 2, hidden: false, name: '글 위젯', createdAt: now });
    put('groups', 'g1', { zone: Z.id, x: 344, y: 340, w: 640, h: 330, z: 3, name: '남주 쪽', hue: 'n-pink', createdAt: now });
    put('items', 'k1', v('k1', 16, 16, { group: 'g1' })); put('items', 'k2', v('k2', 332, 16, { group: 'g1' }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
CARDS = r"""(key) => [...document.querySelectorAll('#st-inner .wbgrid' + (key ? '[data-key="' + key + '"]' : '') + ' > [data-bc]:not(.wbc-out)')].map(e => ({ id: e.dataset.bc, x: parseInt(e.style.left), y: parseInt(e.style.top), w: parseInt(e.style.width), h: e.offsetHeight }))"""
toast = lambda W: W("(document.getElementById('toast') || document.body).textContent")

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1280, height=900, scale=1)
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    W(SEED); page.wait_for_timeout(700)
    W("Box.open(false)"); page.wait_for_timeout(300)
    page.click('#formbtn'); page.wait_for_timeout(1000)
    Z1 = W("Canvas.curZone().id")
    pos = lambda key=None: {c['id']: (c['x'], c['y']) for c in W(CARDS, key)}
    dims = lambda key=None: {c['id']: c for c in W(CARDS, key)}
    def rect(sel):
        return W(f"(() => {{ const r = document.querySelector({json.dumps(sel)}).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }})()")
    card = lambda i: f'#st-inner .wbgrid > [data-bc="{i}"]'
    def head(i):
        sel = card(i) + (' > .fhead' if i.startswith('g') else ' > .wbw-h')
        r = rect(sel); return [r[0] + 70, r[1] + 14]
    def press(i):
        x, y = head(i); page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x + 10, y + 6, steps=2); return x, y
    def move_to(x, y, steps=10): page.mouse.move(x, y, steps=steps); page.wait_for_timeout(250)
    def drop(): page.mouse.up(); page.wait_for_timeout(900)
    menu_open = lambda: W("!!document.querySelector('body > .menu')")

    d0 = dims(); p0 = pos()
    cw = d0['v1']['w']; GX = 24
    check('준비 — 보드 · 줄 셋(v1 · v2 · v3 위 줄 · 글 위젯 · 그룹 아래)', W("Board.form()") == 'board' and p0['v1'] == (0, 0) and p0['v2'] == (cw + GX, 0) and p0['v3'] == (2 * (cw + GX), 0) and p0['t1'][0] == 0 and p0['g1'][0] == cw + GX, p0)
    check('준비 — 머리 덧말 ‘끌어서 옮기기’(위젯 카드 · 그룹 카드)', W(f"document.querySelector('{card('v1')} > .wbw-h').title.startsWith('끌어서 옮기기')") and W(f"document.querySelector('{card('g1')} > .fhead').title.startsWith('끌어서 옮기기')"))
    grid = rect('#st-inner .wbgrid')

    # ① 끄는 동안
    press('v3')
    v1r = rect(card('v1'))
    move_to(v1r[0] + cw / 2, v1r[1] + 30)
    st = W(f"""(() => {{ const e = document.querySelector('{card('v3')}'), g = e.parentElement, ph = g.querySelector(':scope > .wbph'); return {{ drag: e.classList.contains('dragging'), body: document.body.classList.contains('wbc-dragging'), grid: g.classList.contains('drag'), lanes: g.querySelectorAll(':scope > .wbln').length, ph: !!ph && !ph.hidden, phx: ph ? parseInt(ph.style.left) : -1, phy: ph ? parseInt(ph.style.top) : -1, left: parseInt(e.style.left), top: parseInt(e.style.top), z: getComputedStyle(e).zIndex }}; }})()""")
    check('① 머리를 잡고 끌면 손을 따라옴 · 맨 위(z 40) · 판 drag · 몸 wbc-dragging', st['drag'] and st['body'] and st['grid'] and st['z'] == '40' and abs(st['left'] - (v1r[0] - grid[0] + cw / 2 - 70)) <= 12, st)
    check('① 줄 자리 셋(.wbln) · 놓일 자리 점선 = v1 자리(0, 0)', st['lanes'] == 3 and st['ph'] and (st['phx'], st['phy']) == (0, 0), st)
    mid = pos()
    check('② 다른 카드 위쪽 절반 → v1 · 글 위젯이 비켜 내려감(끄는 동안)', mid['v1'][1] > 0 and mid['t1'][1] > p0['t1'][1] and mid['v2'] == p0['v2'] and mid['g1'] == p0['g1'], mid)
    n_undo = W("Undo.stack.length")
    drop()
    p1 = pos(); rows = lambda i: (d0[i]['h'] + 24) // 24
    check('② 놓으면 v3 = (0, 0) · v1은 그 아래 · 글 위젯은 그 아래', p1['v3'] == (0, 0) and p1['v1'] == (0, rows('v3') * 24) and p1['t1'] == (0, (rows('v3') + rows('v1')) * 24), p1)
    check('② 다른 줄은 그대로(v2 · 그룹) · 셋째 줄은 비어 있음', p1['v2'] == p0['v2'] and p1['g1'] == p0['g1'] and not any(x == 2 * (cw + GX) for x, _ in p1.values()), p1)
    check('② 자리 = bp { c, r, u: 1 } — 끈 카드 · 밀린 카드 · 그대로인 카드까지 이 판 전부(판 폭이 바뀌어도 배치 그대로) · 다른 칸 없음', W("JSON.stringify(S.items.v3.bp)") == '{"c":0,"r":0,"u":1}' and W("JSON.stringify(S.items.v2.bp)") == json.dumps({'c': 1, 'r': 0, 'u': 1}, separators=(',', ':')) and W("['v1','t1'].every(id => S.items[id].bp.u === 1 && S.items[id].bp.c === 0) && S.groups.g1.bp.u === 1 && S.groups.g1.bp.c === 1"), [W("S.items.v3.bp"), W("S.items.v1.bp"), W("S.items.v2.bp"), W("S.groups.g1.bp")])
    check('② 되돌리기 한 번 ‘카드 옮기기’(다섯 함께) · 알림 없음', W("Undo.stack.length") == n_undo + 1 and W("Undo.stack[Undo.stack.length - 1].label") == '카드 옮기기' and W("Undo.stack[Undo.stack.length - 1].changes.length") == 5 and '카드 옮기기' not in toast(W), [W("Undo.stack.map(e => [e.label, (e.changes || []).length])"), toast(W)])
    check('② 작업대 자리(x · y · z)는 그대로', W("[S.items.v3.x, S.items.v3.y, S.items.v3.z, S.items.v1.x, S.items.v1.y]") == [664, 40, 1, 24, 40])
    check('② 끝나면 점선 · 줄 자리 · 끄는 표시가 걷힘 · 메뉴 안 뜸', W("!document.querySelector('#st-inner .wbph, #st-inner .wbln, #st-inner .wbgrid.drag, #st-inner .dragging') && !document.body.classList.contains('wbc-dragging')") and not menu_open())
    page.wait_for_timeout(600)
    check('② 다시 그려도 그 자리(움찔하지 않음)', pos() == p1, pos())
    W("undo()"); page.wait_for_timeout(900)
    check('② 되돌리기 → 모두 제자리', pos() == p0, pos())

    # ③ 아래쪽 절반 = 그 바로 아래로
    press('v1')
    t1r = rect(card('t1'))
    move_to(t1r[0] + cw / 2, t1r[3] - 16)
    drop()
    p3 = pos()
    check('③ 글 위젯 아래쪽 절반 → 그 바로 아래 · 글 위젯은 그대로(위 빈자리는 빈 채로)', p3['t1'] == p0['t1'] and p3['v1'] == (0, p0['t1'][1] + d0['t1']['h'] + 24) and not any(c == (0, 0) for c in p3.values()), p3)
    W("undo()"); page.wait_for_timeout(800)

    # ④ 빈 곳 = 윗변이 닿은 눈금
    sx, sy = press('v2')
    v3r = rect(card('v3'))
    ty = v3r[3] + 150
    move_to(v3r[0] + cw / 2, ty)
    drop()
    p4 = pos(); want = round((p0['v2'][1] + (ty - sy)) / 24) * 24
    check('④ 빈 곳 → 셋째 줄 · 윗변이 닿은 눈금 · 그룹은 제자리(위로 당겨지지 않음)', p4['v2'][0] == 2 * (cw + GX) and p4['v2'][1] % 24 == 0 and abs(p4['v2'][1] - want) <= 24 and p4['v2'][1] >= p0['v3'][1] + d0['v3']['h'] + 24 and p4['g1'] == p0['g1'], [p4['v2'], want])
    W("undo()"); page.wait_for_timeout(800)
    # 판 아래 너머 — 끝에 대고 굴려 가도 가장 낮은 카드 아래 두 칸까지만(그 너머로 끝없이 굴러가지 않음)
    press('v2')
    cv = rect('#st-canvas')
    move_to(v3r[0] + cw / 2, cv[3] - 8)
    page.wait_for_timeout(1500)
    sc1 = W("document.getElementById('st-canvas').scrollTop"); page.wait_for_timeout(500); sc2 = W("document.getElementById('st-canvas').scrollTop")
    drop()
    p4b = pos(); low = max((y + d0[i]['h'] + 24) // 24 for i, (x, y) in p0.items() if i != 'v2') + 2
    check('④ 판 아래 끝에 대고 있어도 가장 낮은 카드 아래 두 칸까지만 · 굴림도 거기서 멈춤(큰 빈 틈 없음)', p4b['v2'][0] == 2 * (cw + GX) and p4b['v2'][1] <= low * 24 and sc1 == sc2, [p4b['v2'], low * 24, sc1, sc2])
    W("undo()"); page.wait_for_timeout(800)
    W("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(300)

    # ⑤ Esc · 단추 · 끝에서 굴림
    press('v1')
    move_to(grid[0] + 2 * (cw + GX) + cw / 2, grid[1] + 300)
    n_undo = W("Undo.stack.length")
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    esc_state = W("!document.querySelector('#st-inner .wbph, #st-inner .dragging') && !document.body.classList.contains('wbc-dragging')")
    drop()
    check('⑤ Esc → 그만두기 — 제자리 · 적지 않음 · 끄는 표시 걷힘', esc_state and pos() == p0 and W("Undo.stack.length") == n_undo and not W("!!(S.items.v1.bp && S.items.v1.bp.u)"), pos())
    check('⑤ Esc 뒤 놓는 손이 누르기가 되지 않음(메뉴 · 보기 창 없음)', not menu_open() and not W("!!document.querySelector('.vb-watch:not([hidden])')"))
    ob = rect(card('v1') + ' > .wbw-h .wbw-o')
    page.mouse.move(ob[0] + 6, ob[1] + 6); page.mouse.down(); page.mouse.move(ob[0] + 200, ob[1] + 160, steps=8); page.wait_for_timeout(150)
    dragging = W("!!document.querySelector('#st-inner .dragging')")
    page.mouse.up(); page.wait_for_timeout(500)
    check('⑤ 머리의 단추(↗)를 눌러 끌면 안 끌림', not dragging and pos() == p0)
    press('v1')
    cv = rect('#st-canvas')
    page.mouse.move(cv[0] + 300, cv[3] - 10, steps=10); page.wait_for_timeout(900)
    sc = W("document.getElementById('st-canvas').scrollTop")
    page.keyboard.press('Escape'); drop()
    check('⑤ 판 아래 끝에 대면 저절로 굴림 · 그만두면 제자리', sc > 30 and pos() == p0, sc)
    W("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(300)

    # ⑥ 그룹 카드에 넣기
    press('v2')
    g1r = rect(card('g1'))
    move_to(g1r[0] + cw / 2, g1r[1] + 70)
    st6 = W(f"""(() => {{ const g = document.querySelector('{card('g1')}'), pl = document.querySelector('#st-inner .wbgrid > .wbin'), ph = document.querySelector('#st-inner .wbgrid > .wbph'); return {{ drop: g.classList.contains('drop'), pill: pl ? pl.textContent : '', phHidden: !ph || ph.hidden, g1: [parseInt(g.style.left), parseInt(g.style.top)] }}; }})()""")
    check('⑥ 그룹 카드 위 → 진한 테 · ‘남주 쪽’에 넣기 · 점선 숨김 · 그룹 카드는 제자리', st6['drop'] and st6['pill'] == '‘남주 쪽’에 넣기' and st6['phHidden'] and tuple(st6['g1']) == p0['g1'], st6)
    g_h0 = W("S.groups.g1.h"); n_undo = W("Undo.stack.length")
    drop()
    k = W("(() => { const w = S.items.v2, a = S.items.k1, b = S.items.k2; return { group: w.group, x: w.x, y: w.y, below: w.y >= Math.max(a.y + a.h, b.y + b.h), z: w.z > Math.max(a.z || 0, b.z || 0) }; })()")
    check('⑥ 놓으면 그 그룹 안 — 작업대 상자 안 아래 빈 자리(x 16 · 안의 것 아래) · 맨 위 z', k['group'] == 'g1' and k['x'] == 16 and k['below'] and k['z'], k)
    check('⑥ 상자가 다 보이게 커짐', W("S.groups.g1.h") > g_h0 and W("S.items.v2.y + S.items.v2.h <= S.groups.g1.h - 16"), [g_h0, W("S.groups.g1.h"), W("S.items.v2.y + S.items.v2.h")])
    rows6 = W(f"[...document.querySelectorAll('{card('g1')} .wbg-b > .wbk')].map(r => r.dataset.kid)")
    check('⑥ 그룹 카드에 줄로 들어감(3개) · 보드 카드에서는 빠짐 · 테 · 알약 걷힘', rows6 == ['k1', 'k2', 'v2'] and 'v2' not in pos() and W(f"document.querySelector('{card('g1')} .fcnt').textContent") == '3개' and not W("!!document.querySelector('#st-inner .wbg.drop, #st-inner .wbin')"), rows6)
    check('⑥ 알림 ‘‘영상 v2’를 ‘남주 쪽’에 넣었어요’ · 되돌리기 한 번', '‘영상 v2’를 ‘남주 쪽’에 넣었어요' in toast(W) and W("Undo.stack.length") == n_undo + 1, toast(W))
    W("undo()"); page.wait_for_timeout(900)
    check('⑥ 되돌리기 → 그룹 밖 · 카드 제자리 · 상자 크기 그대로', not W("S.items.v2.group") and pos().get('v2') == p0['v2'] and W("S.groups.g1.h") == g_h0, pos())
    # 그룹 카드 위아래 틈(머리 위)은 넣기가 아니라 자리
    press('v2')
    move_to(g1r[0] + cw / 2, g1r[1] - 6)
    gap = W("!!document.querySelector('#st-inner .wbg.drop')")
    page.keyboard.press('Escape'); drop()
    check('⑥ 그룹 카드 머리 바로 위 틈은 넣기가 아님(테 없음)', not gap)

    # ⑦ 그룹 카드도 끌어 옮김(그룹은 그룹에 안 들어감)
    press('g1')
    v3r = rect(card('v3'))
    move_to(v3r[0] + cw / 2, v3r[3] - 16)
    drop()
    p7 = pos()
    check('⑦ 그룹 카드를 끌어 v3 아래로 · bp u:1 · 둘째 줄은 v2만', p7['g1'] == (2 * (cw + GX), p0['v3'][1] + d0['v3']['h'] + 24) and W("S.groups.g1.bp.u === 1 && S.groups.g1.bp.c === 2") and p7['v2'] == p0['v2'], p7)
    check('⑦ 그룹 작업대 자리 그대로', W("[S.groups.g1.x, S.groups.g1.y]") == [344, 340])

    # ⑧ 새로고침 · 줄 수
    page.reload(); page.wait_for_timeout(1800)
    check('⑧ 새로고침해도 그 자리', pos() == p7, pos())
    W("Box.open(true)"); page.wait_for_timeout(1300)
    p8 = pos(); xs = sorted({x for x, _ in p8.values()})
    check('⑧ 판이 좁아져 줄이 둘이면 셋째 줄 자리(그룹)는 마지막 줄에 보이기만 — 적지 않음', len(xs) == 2 and p8['g1'][0] == xs[-1] and W("S.groups.g1.bp.c") == 2, [p8, W("S.groups.g1.bp")])
    W("Box.open(false)"); page.wait_for_timeout(1300)
    check('⑧ 다시 넓어지면 제자리', pos() == p7, pos())
    W("undo()"); page.wait_for_timeout(800)

    # ⑨ 이어보기 — 제 판 안
    W("""(() => { const P = Canvas.curPage(); tx(null, put => { put('tabs', 'T2', { page: P.id, name: '둘째 탭', order: 99999 }); put('zones', 'Z2', { tab: 'T2', name: '둘째 구역', order: 1 }); put('items', 'w1', { kind: 'video', zone: 'Z2', x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'w1xxxxxxxxx', url: 'https://www.youtube.com/watch?v=w1xxxxxxxxx', title: '둘째 탭 영상', channel: 'c', dur: '1:00', memo: '', createdAt: Date.now() }); }, { quiet: true, raw: true }); })()""")
    page.wait_for_timeout(500)
    page.set_viewport_size({'width': 1280, 'height': 1800}); page.wait_for_timeout(400)
    W("Canvas.setView('stream')"); page.wait_for_timeout(1000)
    W("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(300)
    z1before = pos('z:' + Z1)
    x, y = head('v1'); page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x + 10, y + 6, steps=2)
    z2 = rect('#st-inner .wbgrid[data-key="z:Z2"]')
    cvr = rect('#st-canvas')
    ty = min(z2[1] + 40, cvr[3] - 60)
    move_to(z2[0] + cw / 2, ty)
    drop()
    z1after = pos('z:' + Z1); low9 = max((yy + d0[i]['h'] + 24) // 24 for i, (xx, yy) in z1before.items() if i != 'v1' and i in d0) + 2
    check('⑨ 이어보기 — 다른 구역 띠 위로 가도 제 판 안 · 구역 그대로 · 가장 낮은 카드 아래 두 칸까지', 'v1' in z1after and 'v1' not in pos('z:Z2') and W("S.items.v1.zone") == Z1 and z1after['v1'][1] <= low9 * 24, [z1after.get('v1'), low9 * 24])
    W("undo()"); page.wait_for_timeout(800)
    W("Canvas.setView('tab')"); page.wait_for_timeout(900)
    page.set_viewport_size({'width': 1280, 'height': 900}); page.wait_for_timeout(500)
    W("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(300)

    # ⑩ 손가락(touch) 끌기 — 끄는 중 길게 눌러도 메뉴 없음
    p10 = pos()
    hx, hy = head('v3'); v1r = rect(card('v1'))
    W(f"""(async () => {{ const h = document.querySelector('{card('v3')} > .wbw-h'), o = {{ bubbles: true, cancelable: true, composed: true, pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1 }};
      const at = (x, y) => Object.assign({{}}, o, {{ clientX: x, clientY: y }}), wait = ms => new Promise(r => setTimeout(r, ms));
      h.dispatchEvent(new PointerEvent('pointerdown', at({hx}, {hy})));
      for (let i = 1; i <= 12; i++) {{ document.dispatchEvent(new PointerEvent('pointermove', at({hx} + ({v1r[0] + cw / 2} - {hx}) * i / 12, {hy} + ({v1r[1] + 30} - {hy}) * i / 12))); await wait(16); }}
      await wait(700); window.__lp = !!document.querySelector('body > .menu');
      document.dispatchEvent(new PointerEvent('pointerup', Object.assign(at({v1r[0] + cw / 2}, {v1r[1] + 30}), {{ buttons: 0 }}))); }})()""")
    page.wait_for_timeout(900)
    p10b = pos()
    check('⑩ 손가락으로 머리를 끌어도 옮겨짐(v3 → v1 자리)', p10b['v3'] == (0, 0) and p10b['v1'][1] > 0, p10b)
    check('⑩ 끄는 중 길게 누르기 메뉴가 뜨지 않음', W("window.__lp") is False and not menu_open())
    W("undo()"); page.wait_for_timeout(800)

    # ⑪ 작업대로 돌아가면 위젯 자리 그대로
    page.click('#formbtn'); page.wait_for_timeout(900)
    check('⑪ 작업대 — 위젯 자리 그대로(보드에서 옮겨도)', W("Board.form()") == 'desk' and W("[...['v1','v2','v3']].map(id => { const e = document.querySelector('#st-inner .secband > .wbw[data-wb=\"' + id + '\"]'); return e ? [parseInt(e.style.left), parseInt(e.style.top)] : null; })") == [[24, 40], [344, 40], [664, 40]])
    wx = W("(() => { const r = document.querySelector('#st-inner .secband > .wbw[data-wb=\"v1\"] > .wbw-h').getBoundingClientRect(); return [r.left + 70, r.top + 14]; })()")
    bp0 = W("JSON.stringify(S.items.v1.bp)")
    page.mouse.move(*wx); page.mouse.down(); page.mouse.move(wx[0] + 40, wx[1] + 200, steps=8); page.mouse.up(); page.wait_for_timeout(700)
    check('⑪ 작업대에서 끌면 x · y가 바뀜(보드 자리 bp는 그대로)', W("S.items.v1.y") > 40 and W("JSON.stringify(S.items.v1.bp)") == bp0, [W("S.items.v1.x"), W("S.items.v1.y"), W("S.items.v1.bp"), bp0])

    real = [e for e in errs if 'error' in e.lower()]
    check('콘솔 오류 없음', not real, real[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
