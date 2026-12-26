# v6.4 시험 — 그룹 카드 편집(작가 12/13 20:17 ‘이어서 진행’ — 작업실 견본 v7.2 편집 모드: 연필 · 줄 끌기 · 그룹에서 빼기 · 다른 그룹으로)
#   ① 머리의 연필(X 앞) — 누르면 편집 모드: 카드 wbg-ed · 연필 on(aria-pressed) · ‘편집 중’ · 줄은 모두 접힌 채 손잡이(.wbk-grip) · 펼쳐 둔 줄도 접힘(끝내면 다시 펼쳐짐)
#   ② 편집 모드의 줄을 누르면 고르기만(펼쳐지지 않음) · 연필을 두 번 눌러도 이름 바꾸기 창이 뜨지 않음
#   ③ 카드 안에서 줄 끌기 = 차례 바꾸기(유령 · 점선 칸 · 줄 사이를 옮겨 다님) · 놓으면 그룹의 ko(보드만의 차례) · 되돌리기 한 번 ‘그룹 안 줄 차례’ · 작업대 자리 · 겹친 차례 z 그대로
#   ④ 카드 밖 빈 칸에 놓기 = 그룹에서 빼기 — 줄 걷힘 · 판의 점선(놓일 칸 = 카드가 되었을 때의 키) · ‘이름’에서 빼기 · 놓으면 그 칸(bp u:1) · 작업대 자리는 상자 옆 · 알림 · 되돌리기 한 번 · 차례(ko)에서도 지움
#   ⑤ 다른 그룹 카드 위 = 진한 테 + ‘이름’에 넣기(빼기 알약 없음) · 놓으면 그 그룹의 줄 맨 끝 · 알림 · 되돌리기
#   ⑥ Esc = 그만두기(카드 밖에서 · 카드 안에서 차례를 바꾸던 중에도 제자리 · 적지 않음)
#   ⑦ 편집이 아닐 때는 줄을 끌어도 줄 끌기가 아님 · ⑧ 카드 메뉴 ‘편집 — 줄 차례 · 빼기’ / ‘편집 완료’(편집 중에는 모두 펼치기 · 접기 걷음) · 줄 메뉴의 ‘그룹에서 빼기’
#   ⑨ 손가락(touch)으로 줄 끌기 · ⑩ 새로고침하면 편집 모드는 꺼지고(이 기기 · 지금만) 줄 차례는 그대로 · 작업대 · 레이어 창 차례 그대로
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
    put('groups', 'g1', { zone: Z.id, x: 344, y: 340, w: 640, h: 620, z: 3, name: '남주 쪽', hue: 'n-pink', createdAt: now });
    put('items', 'k1', v('k1', 16, 16, { group: 'g1', z: 1 })); put('items', 'k2', v('k2', 332, 16, { group: 'g1', z: 2 })); put('items', 'k3', v('k3', 16, 300, { group: 'g1', z: 3 }));
    put('groups', 'g2', { zone: Z.id, x: 1000, y: 340, w: 340, h: 330, z: 4, name: '여주 쪽', hue: 'n-blue', createdAt: now });
    put('items', 'k4', v('k4', 16, 16, { group: 'g2' }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
CARDS = r"""(key) => [...document.querySelectorAll('#st-inner .wbgrid' + (key ? '[data-key="' + key + '"]' : '') + ' > [data-bc]:not(.wbc-out)')].map(e => ({ id: e.dataset.bc, x: parseInt(e.style.left), y: parseInt(e.style.top), w: parseInt(e.style.width), h: e.offsetHeight }))"""
toast = lambda W: W("(document.getElementById('toast') || document.body).textContent")

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1280, height=1000, scale=1)
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    W(SEED); page.wait_for_timeout(700)
    W("Box.open(false)"); page.wait_for_timeout(300)
    page.click('#formbtn'); page.wait_for_timeout(1000)
    pos = lambda key=None: {c['id']: (c['x'], c['y']) for c in W(CARDS, key)}
    dims = lambda key=None: {c['id']: c for c in W(CARDS, key)}
    def rect(sel):
        return W(f"(() => {{ const r = document.querySelector({json.dumps(sel)}).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }})()")
    card = lambda i: f'#st-inner .wbgrid > [data-bc="{i}"]'
    row = lambda g, k: f'{card(g)} > .wbg-b > .wbk[data-kid="{k}"]'
    rows_of = lambda g: W(f"[...document.querySelectorAll('{card(g)} > .wbg-b > .wbk')].map(r => r.dataset.kid)")
    edb = lambda g: card(g) + ' > .fhead .wbg-edb'
    def rhead(g, k):
        r = rect(row(g, k) + ' > .wbk-h'); return [r[0] + 90, r[1] + 16]
    def press_row(g, k):
        x, y = rhead(g, k); page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x + 6, y + 8, steps=2); return x, y
    def move_to(x, y, steps=10): page.mouse.move(x, y, steps=steps); page.wait_for_timeout(250)
    def drop(): page.mouse.up(); page.wait_for_timeout(900)
    menu_labels = lambda: W("[...document.querySelectorAll('body > .menu [role=menuitem]')].map(b => b.textContent.trim())")
    menu_open = lambda: W("!!document.querySelector('body > .menu')")
    drag_gone = lambda: W("!document.querySelector('#st-inner .wbk-ghost, #st-inner .wbph, #st-inner .wbln, #st-inner .wbout, #st-inner .wbin, #st-inner .wbk-probe, #st-inner .wbk-ph, #st-inner .wbk-gone, #st-inner .wbgrid.drag, #st-inner .wbg.drop') && !document.body.classList.contains('wbc-dragging') && !Board.dragging()")

    p0 = pos(); d0 = dims(); cw = d0['v1']['w']; GX = 24
    check('준비 — 보드 · 위 줄 v1 · v2 · v3 · 아래 줄 글 위젯 · 남주 쪽(k1 · k2 · k3) · 여주 쪽(k4)', W("Board.form()") == 'board' and p0['t1'][0] == 0 and p0['g1'][0] == cw + GX and p0['g2'][0] == 2 * (cw + GX) and rows_of('g1') == ['k1', 'k2', 'k3'] and rows_of('g2') == ['k4'], [p0, rows_of('g1')])
    eb = W(f"(() => {{ const b = document.querySelector('{edb('g1')}'); return b && {{ next: b.nextElementSibling && b.nextElementSibling.classList.contains('wbw-x'), pressed: b.getAttribute('aria-pressed'), title: b.title, on: b.classList.contains('on') }}; }})()")
    check('① 머리에 연필(X 앞) · 꺼진 채(aria-pressed false) · 덧말 ‘편집 — …’', eb and eb['next'] and eb['pressed'] == 'false' and eb['title'].startswith('편집 — 안의 줄을 끌어') and not eb['on'], eb)

    # 펼쳐 둔 줄(k2) — 편집 모드에서는 접힘 · 끝내면 다시 펼쳐짐
    page.click(row('g1', 'k2') + ' > .wbk-h'); page.wait_for_timeout(500)
    check('준비 — 줄 k2 펼침', W(f"document.querySelector('{row('g1', 'k2')}').classList.contains('open')"))
    h_open = d0['g1']['h']; page.wait_for_timeout(300)
    page.click(edb('g1')); page.wait_for_timeout(700)
    st = W(f"""(() => {{ const e = document.querySelector('{card('g1')}'), b = e.querySelector(':scope > .fhead .wbg-edb'), rs = [...e.querySelectorAll(':scope > .wbg-b > .wbk')];
      return {{ ed: e.classList.contains('wbg-ed'), on: b.classList.contains('on'), pressed: b.getAttribute('aria-pressed'), cnt: e.querySelector('.fcnt').textContent, grips: rs.filter(r => r.querySelector(':scope > .wbk-h > .wbk-grip')).length, open: rs.filter(r => r.classList.contains('open') || r.querySelector(':scope > .wbw-b')).length, title: rs[0].querySelector('.wbk-h').title, cv: getComputedStyle(rs[0].querySelector('.wbk-cv')).display, label: e.getAttribute('aria-label') }}; }})()""")
    check('① 연필을 누르면 편집 모드 — wbg-ed · 연필 on · ‘편집 중’ · 줄 셋 모두 손잡이 · › 숨김', st['ed'] and st['on'] and st['pressed'] == 'true' and st['cnt'] == '편집 중' and st['grips'] == 3 and st['cv'] == 'none' and st['label'].endswith('편집 중'), st)
    check('① 펼쳐 둔 줄도 접힘(펼침은 기억 — UI.bopen 그대로) · 덧말 ‘끌어서 차례 바꾸기…’', st['open'] == 0 and W("!!(UI.bopen || {}).k2") and st['title'].startswith('끌어서 차례 바꾸기'), st)
    check('① 다른 그룹 카드(여주 쪽)는 그대로', not W(f"document.querySelector('{card('g2')}').classList.contains('wbg-ed')") and W(f"document.querySelector('{card('g2')} .fcnt').textContent") == '1개')

    # ② 누르면 고르기만
    page.click(row('g1', 'k1') + ' > .wbk-h'); page.wait_for_timeout(500)
    check('② 편집 모드의 줄을 누르면 고르기만(펼쳐지지 않음)', W("Canvas.V.sel") == 'k1' and not W(f"document.querySelector('{row('g1', 'k1')}').classList.contains('open')") and not W("!!(UI.bopen || {}).k1"))
    page.dblclick(edb('g1')); page.wait_for_timeout(700)
    check('② 연필을 두 번 눌러도 이름 바꾸기 창 없음(켜고 끔 — 다시 편집 모드)', not W("!!document.querySelector('.backdrop .dlg')") and W(f"document.querySelector('{card('g1')}').classList.contains('wbg-ed')"))

    # ③ 카드 안 줄 끌기 = 차례 바꾸기
    z0 = W("['k1','k2','k3'].map(id => [S.items[id].x, S.items[id].y, S.items[id].z])")
    press_row('g1', 'k3')
    k1r = rect(row('g1', 'k1'))
    move_to(k1r[0] + 120, k1r[1] + 6)
    st3 = W(f"""(() => {{ const g = document.querySelector('{card('g1')}').parentElement, gh = g.querySelector(':scope > .wbk-ghost'), me = document.querySelector('{row('g1', 'k3')}');
      return {{ ghost: !!gh, ghostWb: gh && (gh.hasAttribute('data-wb') || gh.hasAttribute('data-kid')), ph: me.classList.contains('wbk-ph'), lanes: g.querySelectorAll(':scope > .wbln').length, drag: g.classList.contains('drag'), body: document.body.classList.contains('wbc-dragging'), order: [...document.querySelectorAll('{card('g1')} > .wbg-b > .wbk')].map(r => r.dataset.kid), out: !!g.querySelector(':scope > .wbout'), phCard: g.querySelector(':scope > .wbph') && !g.querySelector(':scope > .wbph').hidden, elOf: Canvas.elOf('k3') === me }}; }})()""")
    check('③ 끄는 동안 — 유령(위젯으로 잡히지 않음) · 제 줄은 점선 칸 · 줄 자리 · 판 drag · 몸 wbc-dragging', st3['ghost'] and not st3['ghostWb'] and st3['ph'] and st3['lanes'] == 3 and st3['drag'] and st3['body'] and st3['elOf'], st3)
    check('③ 카드 안 — 줄 사이를 옮겨 다님(k3이 맨 위로) · 판의 점선 · 빼기 알약 없음', st3['order'] == ['k3', 'k1', 'k2'] and not st3['out'] and not st3['phCard'], st3)
    n_undo = W("Undo.stack.length")
    drop()
    check('③ 놓으면 그 차례 — 줄 k3 · k1 · k2 · 그룹의 ko', rows_of('g1') == ['k3', 'k1', 'k2'] and W("JSON.stringify(S.groups.g1.ko)") == '["k3","k1","k2"]', [rows_of('g1'), W("S.groups.g1.ko")])
    check('③ 되돌리기 한 번 ‘그룹 안 줄 차례’ · 끄는 표시 걷힘 · 편집 모드 그대로', W("Undo.stack.length") == n_undo + 1 and W("Undo.stack[Undo.stack.length - 1].label") == '그룹 안 줄 차례' and drag_gone() and W(f"document.querySelector('{card('g1')}').classList.contains('wbg-ed')"))
    check('③ 작업대 자리 · 겹친 차례(z) 그대로(레이어 창 차례 그대로)', W("['k1','k2','k3'].map(id => [S.items[id].x, S.items[id].y, S.items[id].z])") == z0)
    check('③ 다른 카드 자리 그대로(카드 자리는 적지 않음)', pos() == p0 and not W("!!(S.items.v1.bp && S.items.v1.bp.u)"), pos())
    W("undo()"); page.wait_for_timeout(800)
    check('③ 되돌리기 → 처음 차례(k1 · k2 · k3) · ko 없음', rows_of('g1') == ['k1', 'k2', 'k3'] and not W("!!S.groups.g1.ko"))
    W("redo()"); page.wait_for_timeout(800)
    check('③ 다시 하기 → k3 · k1 · k2', rows_of('g1') == ['k3', 'k1', 'k2'])

    # ⑥ Esc — 카드 안에서 차례를 바꾸던 중
    press_row('g1', 'k2')
    k3r = rect(row('g1', 'k3'))
    move_to(k3r[0] + 120, k3r[1] + 6)
    mid6 = rows_of('g1'); n_undo = W("Undo.stack.length")
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    after6 = rows_of('g1'); gone6 = drag_gone()
    drop()
    check('⑥ 카드 안에서 바꾸던 중 Esc → 제 차례로(적지 않음 · 끄는 표시 걷힘)', mid6 == ['k2', 'k3', 'k1'] and after6 == ['k3', 'k1', 'k2'] and gone6 and W("Undo.stack.length") == n_undo and rows_of('g1') == ['k3', 'k1', 'k2'], [mid6, after6])
    check('⑥ Esc 뒤 놓는 손이 누르기가 되지 않음(메뉴 없음)', not menu_open())

    # ④ 카드 밖 빈 칸에 놓기 = 그룹에서 빼기(k1 → 첫 줄 글 위젯 아래 빈 칸)
    gb0 = W("[S.groups.g1.x, S.groups.g1.y, S.groups.g1.w, S.groups.g1.h]")
    press_row('g1', 'k1')
    t1r = rect(card('t1')); grid = rect('#st-inner .wbgrid')
    ty = t1r[3] + 120
    move_to(t1r[0] + cw / 2, ty)
    st4 = W("""(() => { const g = document.querySelector('#st-inner .wbgrid'), ph = g.querySelector(':scope > .wbph'), out = g.querySelector(':scope > .wbout'), me = g.querySelector('.wbg[data-wg="g1"] .wbk[data-kid="k1"]');
      return { ph: !!ph && !ph.hidden, phx: ph && parseInt(ph.style.left), phy: ph && parseInt(ph.style.top), phh: ph && ph.offsetHeight, out: out && out.textContent, gone: me.classList.contains('wbk-gone'), drop: !!g.querySelector('.wbg.drop'), land: Board.dragging() }; })()""")
    check('④ 카드 밖 — 제 줄 걷힘 · 판에 점선(첫 줄 · 글 위젯 아래) · ‘남주 쪽’에서 빼기', st4['ph'] and st4['phx'] == 0 and st4['phy'] >= p0['t1'][1] + d0['t1']['h'] and st4['out'] == '‘남주 쪽’에서 빼기' and st4['gone'] and not st4['drop'], st4)
    n_undo = W("Undo.stack.length")
    drop()
    p4 = pos(); d4 = dims()
    check('④ 놓으면 그룹에서 빠져 카드로 — 점선 자리 그대로(첫 줄)', not W("S.items.k1.group") and 'k1' in p4 and p4['k1'] == (st4['phx'], st4['phy']) and rows_of('g1') == ['k3', 'k2'], [p4.get('k1'), st4, rows_of('g1')])
    check('④ 점선 칸 키 = 카드가 된 뒤의 키(눈금으로 올린 키)', abs(st4['phh'] - W("parseInt(document.querySelector('#st-inner .wbgrid > [data-bc=\"k1\"]').style.minHeight)")) <= 1, [st4['phh'], W("document.querySelector('#st-inner .wbgrid > [data-bc=\"k1\"]').style.minHeight")])
    check('④ 보드 자리 bp { c: 0, r, u: 1 } · 이 판의 카드도 다 그 자리로 굳음', W("JSON.stringify(S.items.k1.bp)") == json.dumps({'c': 0, 'r': st4['phy'] // 24, 'u': 1}, separators=(',', ':')) and W("['v1','v2','v3','t1','g1','g2'].every(id => { const it = S.items[id] || S.groups[id]; return it.bp && it.bp.u === 1; })"), W("S.items.k1.bp"))
    kx = W("(() => { const w = S.items.k1, g = S.groups.g1; return { x: w.x, y: w.y, outside: !(w.x < g.x + g.w && w.x + w.w > g.x && w.y < g.y + g.h && w.y + w.h > g.y), z: w.z > Math.max(...Object.values(S.items).filter(i => i.zone === w.zone && !i.group && i.id !== 'k1').map(i => i.z || 0), ...Object.values(S.groups).filter(q => q.zone === w.zone).map(q => q.z || 0)) }; })()")
    check('④ 작업대 자리는 상자 밖 옆(Groups.nextToBox) · 맨 위(z) · 상자 자리 · 크기 그대로', kx['outside'] and kx['z'] and W("[S.groups.g1.x, S.groups.g1.y, S.groups.g1.w, S.groups.g1.h]") == gb0, kx)
    check('④ 줄 차례(ko)에서도 지움 → k3 · k2', W("JSON.stringify(S.groups.g1.ko)") == '["k3","k2"]', W("S.groups.g1.ko"))
    check('④ 알림 ‘‘영상 k1’을 ‘남주 쪽’에서 뺐어요’ · 되돌리기 한 번 · 끄는 표시 걷힘', '‘영상 k1’을 ‘남주 쪽’에서 뺐어요' in toast(W) and W("Undo.stack.length") == n_undo + 1 and drag_gone(), toast(W))
    check('④ 뺀 카드가 골라짐', W("Canvas.V.sel") == 'k1')
    W("undo()"); page.wait_for_timeout(900)
    check('④ 되돌리기 → 다시 그룹 안 · 그 차례(k3 · k1 · k2) · 카드 자리 그대로(굳힌 것도 풀림)', W("S.items.k1.group") == 'g1' and rows_of('g1') == ['k3', 'k1', 'k2'] and 'k1' not in pos() and pos() == p0 and not W("!!(S.items.v1.bp && S.items.v1.bp.u)"), [rows_of('g1'), pos()])

    # ⑥ Esc — 카드 밖에서
    press_row('g1', 'k2')
    move_to(t1r[0] + cw / 2, ty)
    n_undo = W("Undo.stack.length")
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    gone6b = drag_gone()
    drop()
    check('⑥ 카드 밖에서 Esc → 제자리(줄 다시 보임 · 적지 않음)', gone6b and rows_of('g1') == ['k3', 'k1', 'k2'] and W("S.items.k2.group") == 'g1' and W("Undo.stack.length") == n_undo and pos() == p0)

    # ⑤ 다른 그룹 카드 위 = 그 그룹으로
    press_row('g1', 'k2')
    g2r = rect(card('g2'))
    move_to(g2r[0] + cw / 2, g2r[1] + 60)
    st5 = W(f"""(() => {{ const g = document.querySelector('{card('g2')}'), gr = g.parentElement, pl = gr.querySelector(':scope > .wbin:not(.wbout)'), ph = gr.querySelector(':scope > .wbph'); return {{ drop: g.classList.contains('drop'), own: document.querySelector('{card('g1')}').classList.contains('drop'), pill: pl && pl.textContent, out: !!gr.querySelector(':scope > .wbout'), phHidden: !ph || ph.hidden }}; }})()""")
    check('⑤ 여주 쪽 카드 위 → 진한 테 · ‘여주 쪽’에 넣기 · 빼기 알약 · 점선 없음', st5['drop'] and not st5['own'] and st5['pill'] == '‘여주 쪽’에 넣기' and not st5['out'] and st5['phHidden'], st5)
    n_undo = W("Undo.stack.length")
    drop()
    check('⑤ 놓으면 여주 쪽의 줄 맨 끝(k4 · k2) · 남주 쪽에서 빠짐(k3 · k1)', W("S.items.k2.group") == 'g2' and rows_of('g2') == ['k4', 'k2'] and rows_of('g1') == ['k3', 'k1'], [rows_of('g2'), rows_of('g1')])
    check('⑤ 남주 쪽 차례(ko)에서도 지움', W("JSON.stringify(S.groups.g1.ko)") == '["k3","k1"]', W("S.groups.g1.ko"))
    check('⑤ 알림 ‘‘영상 k2’를 ‘여주 쪽’에 넣었어요’ · 되돌리기 한 번 · 끄는 표시 걷힘', '‘영상 k2’를 ‘여주 쪽’에 넣었어요' in toast(W) and W("Undo.stack.length") == n_undo + 1 and drag_gone(), toast(W))
    W("undo()"); page.wait_for_timeout(900)
    check('⑤ 되돌리기 → 남주 쪽 그 차례(k3 · k1 · k2) · 여주 쪽 k4', rows_of('g1') == ['k3', 'k1', 'k2'] and rows_of('g2') == ['k4'] and W("S.items.k2.group") == 'g1')

    # ⑨ 손가락(touch)으로 줄 끌기 — k2를 맨 위로
    hx, hy = rhead('g1', 'k2'); k3r = rect(row('g1', 'k3'))
    W(f"""(async () => {{ const h = document.querySelector('{row('g1', 'k2')} > .wbk-h'), o = {{ bubbles: true, cancelable: true, composed: true, pointerId: 9, pointerType: 'touch', isPrimary: true, button: 0, buttons: 1 }};
      const at = (x, y) => Object.assign({{}}, o, {{ clientX: x, clientY: y }}), wait = ms => new Promise(r => setTimeout(r, ms));
      h.dispatchEvent(new PointerEvent('pointerdown', at({hx}, {hy})));
      for (let i = 1; i <= 12; i++) {{ document.dispatchEvent(new PointerEvent('pointermove', at({hx}, {hy} + ({k3r[1] + 6} - {hy}) * i / 12))); await wait(16); }}
      await wait(700); window.__lp = !!document.querySelector('body > .menu');
      document.dispatchEvent(new PointerEvent('pointerup', Object.assign(at({hx}, {k3r[1] + 6}), {{ buttons: 0 }}))); }})()""")
    page.wait_for_timeout(1000)
    check('⑨ 손가락으로 줄을 끌어도 차례가 바뀜(k2 · k3 · k1) · 끄는 중 길게 누르기 메뉴 없음', rows_of('g1') == ['k2', 'k3', 'k1'] and W("window.__lp") is False and not menu_open(), rows_of('g1'))

    # ⑧ 카드 메뉴 · 줄 메뉴
    hr = rect(card('g1') + ' > .fhead')
    page.mouse.click(hr[0] + 60, hr[1] + 14, button='right'); page.wait_for_timeout(400)
    m1 = menu_labels()
    check('⑧ 편집 중 카드 메뉴 — ‘편집 완료’(켜짐) · 모두 펼치기 · 접기 없음', any(t.startswith('편집 완료') for t in m1) and not any('모두 펼치기' in t for t in m1) and W("!!document.querySelector('body > .menu [role=menuitem].on')"), m1)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    rr = rect(row('g1', 'k3') + ' > .wbk-h')
    page.mouse.click(rr[0] + 90, rr[1] + 14, button='right'); page.wait_for_timeout(400)
    m2 = menu_labels()
    check('⑧ 편집 모드 줄의 우클릭 = 위젯 메뉴(‘그룹에서 빼기’)', any('그룹에서 빼기' in t for t in m2), m2)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    page.mouse.click(hr[0] + 60, hr[1] + 14, button='right'); page.wait_for_timeout(400)
    W("[...document.querySelectorAll('body > .menu [role=menuitem]')].find(b => b.textContent.trim().startsWith('편집 완료')).click()"); page.wait_for_timeout(800)
    st8 = W(f"""(() => {{ const e = document.querySelector('{card('g1')}'), rs = [...e.querySelectorAll(':scope > .wbg-b > .wbk')]; return {{ ed: e.classList.contains('wbg-ed'), cnt: e.querySelector('.fcnt').textContent, grips: e.querySelectorAll('.wbk-grip').length, open: rs.filter(r => r.classList.contains('open')).map(r => r.dataset.kid), pressed: e.querySelector('.wbg-edb').getAttribute('aria-pressed') }}; }})()""")
    check('⑧ ‘편집 완료’ → 편집 모드 끝 · ‘3개’ · 손잡이 없음 · 펼쳐 두었던 k2가 다시 펼쳐짐', not st8['ed'] and st8['cnt'] == '3개' and st8['grips'] == 0 and st8['open'] == ['k2'] and st8['pressed'] == 'false', st8)
    page.mouse.click(hr[0] + 60, hr[1] + 14, button='right'); page.wait_for_timeout(400)
    m3 = menu_labels()
    check('⑧ 편집이 아닐 때 카드 메뉴 — ‘편집 — 줄 차례 · 빼기’ · 모두 펼치기 · 접기', any(t.startswith('편집 — 줄 차례 · 빼기') for t in m3) and any('모두 펼치기' in t for t in m3), m3)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ⑦ 편집이 아닐 때 줄을 끌어도 줄 끌기가 아님
    x7, y7 = rhead('g1', 'k3'); page.mouse.move(x7, y7); page.mouse.down(); page.mouse.move(x7 + 40, y7 + 120, steps=8); page.wait_for_timeout(200)
    no7 = W("!document.querySelector('#st-inner .wbk-ghost') && !Board.dragging()")
    page.mouse.up(); page.wait_for_timeout(500)
    check('⑦ 편집이 아닐 때 줄을 끌면 줄 끌기가 아님(유령 없음 · 차례 그대로)', no7 and rows_of('g1') == ['k2', 'k3', 'k1'])

    # ⑩ 새로고침 · 작업대
    page.reload(); page.wait_for_timeout(1800)
    check('⑩ 새로고침 — 편집 모드는 꺼짐(이 기기 · 지금만) · 줄 차례는 그대로(k2 · k3 · k1)', not W(f"document.querySelector('{card('g1')}').classList.contains('wbg-ed')") and rows_of('g1') == ['k2', 'k3', 'k1'])
    page.click('#formbtn'); page.wait_for_timeout(900)
    check('⑩ 작업대 — 그룹 안 위젯 자리 · 겹친 차례 그대로', W("Board.form()") == 'desk' and W("['k1','k2','k3'].map(id => [S.items[id].x, S.items[id].y, S.items[id].z])") == z0, W("['k1','k2','k3'].map(id => [S.items[id].x, S.items[id].y, S.items[id].z])"))

    real = [e for e in errs if 'error' in e.lower()]
    check('콘솔 오류 없음', not real, real[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
