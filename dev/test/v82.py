# v8.2 시험 — 원고 본문 + 곁(작가 12/17 12:24 건의 · 13:29 견본 답 · 13:59 ‘무드보드 4x4 기준 · 1x1 · 1x2 · 2x1 · 2x2’)
#   ① 원고 = 화마다 원고 본문 · 빈 종이(누르면 바로 씀) · 화의 상태 칩 · 글자 수(본문) ② 곁 칸(가) — 이 화 · 작품 내내 · 머리 ‘n화 · 부제’ · 곁 단추 · 굴리면 따라옴
#   ③ 조각글 ‘원고에 넣기’(커서 없음 → 그 화 끝 · 서식째) · 넣음 표(곁 · 화 보드 · 작업대) · 되돌리기 한 번(본문 + 표)
#   ④ 쓰던 자리(커서)에 넣기 — 메모 보드 줄 ‘넣기’ · 편집기 그대로 ⑤ 조각글을 끌어 종이에 — 파란 줄 ‘여기에 들어가요’ · 블록 사이에
#   ⑥ 핀(작품 내내) — 다른 화의 곁에도 · 화 보드 맨 위 칩 · 빼기 ⑦ 무드보드 — 4×4 판(빈 칸 16) · ＋ 칸(색 · 그라데이션 · 무늬 · 그림) · 크기(1×1 · 2×1 · 1×2 · 2×2) · 끌어 옮기기 ·
#     손잡이 크기 · Delete · 팔레트 복사 · Ctrl+V #색 · 페이지 · 판 크기(5×5) · 되돌리기 ⑧ 메모 보드 — 한 줄 쓰기(Enter 다음 줄) · 누르면 복사 · 고치기 · Ctrl+V 여러 줄 · 끌어 차례 · 페이지
#   ⑨ 곁 모양 — 나(바깥 · 점선 · 끌어 자리 저장) · 좁은 창 = 서랍 · 숨기기 ⑩ 화 보드 — 원고 카드 · 곁 금 · 크림 조각글 · 무드보드 · 메모 보드 작은 그림 · ＋ 붙이기
#   ⑪ 작업대 — 원고 카드(책 · n화 원고 · 원고에서 쓰기) · 크림 조각글 · 핀 · ＋ 위젯 메뉴 ⑫ 복사 · 붙여넣기 · 휴지통 · 찾기 · 그림 정리 표 ⑬ 폰 — 서랍 · 콘솔 오류 없음
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import URL, install_routes, _serve
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
TOAST = "(() => { const t = document.getElementById('toast'); if (!t || !t.classList.contains('on')) return ''; const s = t.querySelector(':scope > span'); return (s ? s.textContent : t.textContent).trim(); })()"
HIDE = "document.getElementById('toast') && document.getElementById('toast').classList.remove('on')"
MENU = "[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim())"
def menu_pick(page, label):
    page.evaluate("(l) => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(l)); if (b) b.click(); }", label); page.wait_for_timeout(400)
def sub_pick(page, parent, label):   # 갈래 메뉴 — 위에 올려 펴고 고르기
    page.evaluate("(l) => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(l)); if (b) { b.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true })); b.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true })); b.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); b.click(); } }", parent); page.wait_for_timeout(500)
    menu_pick(page, label)
SEED = r"""() => { App.setSpace('story'); const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), now = Date.now();
  tx(null, put => {
    put('pages', P.id, Object.assign({}, P, { name: '달빛 계약' }));
    put('tabs', T.id, Object.assign({}, T, { name: '씨앗' })); put('zones', Z.id, Object.assign({}, Z, { name: '떠오른 것' }));
    put('tabs', 'T1', { page: P.id, name: '1권', order: (T.order || 0) + 1024, hwa: 1, createdAt: now });
    put('zones', 'Z1', { tab: 'T1', name: '파혼과 제안', order: 1024, createdAt: now }); put('zones', 'Z2', { tab: 'T1', name: '대공저의 밤', order: 2048, createdAt: now });
    put('items', 'A1', { kind: 'text', zone: 'Z1', x: 24, y: 40, w: 300, h: 180, z: 1, hidden: false, name: '테라스 첫마디', body: '“울지 않더군.”\n“1년이면 됩니다.”', ho: 1024, createdAt: now + 1 });
    put('items', 'A2', { kind: 'text', zone: 'Z1', x: 340, y: 40, w: 300, h: 180, z: 2, hidden: false, name: '돌려받을 것', body: '은 펜 · 겨울 망토', ho: 2048, createdAt: now + 2 });
    put('items', 'B1', { kind: 'text', zone: 'Z2', x: 24, y: 40, w: 300, h: 180, z: 1, hidden: false, name: '서재 불빛', body: '새벽 두 시 · 촛불 하나', ho: 1024, createdAt: now + 3 });
    put('items', 'MB', { kind: 'mood', zone: Z.id, x: 340, y: 40, w: 320, h: 384, z: 3, hidden: false, name: '북부의 겨울', pin: 1, cols: 4, pages: [{ id: 'p1', name: '', tiles: [{ id: 't1', k: 'col', c: '#1F2A44', cap: '밤하늘', x: 0, y: 0, w: 2, h: 2 }, { id: 't2', k: 'grad', c: '#2B3A67', c3: '#9A6A8E', c2: '#F0B999', ang: '135', cap: '해 질 녘', x: 2, y: 0, w: 1, h: 1 }] }], createdAt: now + 4 });
    put('items', 'CB', { kind: 'snip', zone: Z.id, x: 680, y: 40, w: 260, h: 240, z: 4, hidden: false, name: '이름과 호칭', pin: 1, pages: [{ id: 'p1', name: '', rows: [{ id: 'r1', t: '카일 에버하르트', n: '남주' }, { id: 'r2', t: '세레나 블랑', n: '여주' }] }], createdAt: now + 5 });
  }, { quiet: true });
  UI.tab = 'T1'; UI.view = 'tab'; UI.side = 'col'; UI.sv = {}; saveUI(); Undo.stack.length = 0; Undo.redo.length = 0; App.render(); return P.id; }"""
SIDE = "(() => { const a = document.querySelector('#st-inner .sd-col'); if (!a) return null; return { where: a.querySelector('.sd-where').textContent, here: [...a.querySelectorAll('[data-list=\"z\"] > .sd-w')].map(e => e.dataset.wb), pins: [...a.querySelectorAll('[data-list=\"pin\"] > .sd-w')].map(e => e.dataset.wb), btn: document.querySelector('.hwms-bar .sd-btn').textContent.trim(), on: document.querySelector('.hwms-bar .sd-btn').classList.contains('on') }; })()"
BODY = "(z) => { const w = Story.msOf(z)[0]; return w ? [w.id, w.body, Story.countOf(w)] : null; }"
def rect(W, sel):
    return W(f"(() => {{ const e = document.querySelector('{sel}'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }})()")
def show(W, sel, page=None):   # 곁 칸 안에서 그것이 보이게(곁 칸만 굴림 — 바깥 판은 맨 위)
    W(f"(() => {{ const e = document.querySelector('{sel}'); if (!e) return; const a = e.closest('.sd-col'); if (a) {{ const r = e.getBoundingClientRect(), q = a.getBoundingClientRect(); a.scrollTop += (r.top - q.top) - 50; }} }})()")
    if page: page.wait_for_timeout(150)
def click(page, W, sel, dx=None, dy=None, **kw):   # 보이게 한 뒤 그 자리를 마우스로
    show(W, sel, page); r = rect(W, sel); page.mouse.click(r[0] + (dx if dx is not None else r[2] / 2), r[1] + (dy if dy is not None else r[3] / 2), **kw)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1280, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    PS = W(SEED); page.wait_for_timeout(700); W(HIDE)

    # ① 원고 — 빈 종이 · 쓰기 · 화의 상태
    page.click('#stview [data-sv="ms"]'); page.wait_for_timeout(1000)
    st = W("[document.querySelectorAll('#st-inner .hwms-blank').length, document.querySelectorAll('#st-inner .hwms-pc').length, document.querySelectorAll('#st-inner .hwms-div, #st-inner .hwms-add').length, document.querySelector('.carhead .cstat').textContent]")
    check('① 원고 — 조각글은 종이에 없음 · 화마다 빈 종이 · 머리 줄 ‘원고 · 화 2 · 원고 0자’', st == [2, 0, 0, '원고 · 화 2 · 원고 0자'], st)
    page.click('.hwms-blank[data-hz="Z1"]'); page.wait_for_timeout(1100)
    m1 = W(BODY, 'Z1')
    check('① 빈 종이를 누르면 그 화의 원고 본문(ms)이 생기고 바로 씀', m1 and W(f"[Docs.textLive === '{m1[0]}', !!S.items['{m1[0]}'].ms, !!document.querySelector('.hwms-pc[data-wb=\"{m1[0]}\"].editing')]") == [True, True, True], m1)
    page.keyboard.type('연회장의 음악이 멎었다.'); page.keyboard.press('Enter'); page.keyboard.type('“세레나 블랑.”'); page.wait_for_timeout(1300)
    page.mouse.click(1270, 890); page.wait_for_timeout(900)
    m1 = W(BODY, 'Z1')
    meta = W("[document.querySelector('.hwms-hwa[data-hz=\"Z1\"] .meta .n').textContent, document.querySelector('.hwms-chip[data-hz=\"Z1\"] small').textContent, document.querySelector('.carhead .cstat').textContent]")
    check('① 쓴 글 저장 · 글자 수 = 본문(공백 포함 · 줄바꿈 뺌) · 화 머리 · 칩 · 머리 줄', m1[1] == '연회장의 음악이 멎었다.\n“세레나 블랑.”' and m1[2] == 22 and meta == ['22 / 5,000자(공백 포함)', '22', '원고 · 화 2 · 원고 22자'], [m1, meta])
    page.click('.hwms-hwa[data-hz="Z1"] .meta [data-zst]'); page.wait_for_timeout(350); menu_pick(page, '다듬는 중'); page.wait_for_timeout(400)
    check('① 화 머리의 상태 칩 → 다듬는 중(zone.pst)', W("[S.zones.Z1.pst, document.querySelector('.hwms-hwa[data-hz=\"Z1\"] .meta .st-chip').textContent]") == ['edit', '다듬는 중'])

    # ② 곁 칸
    sd = W(SIDE)
    check('② 곁 칸(가) — 머리 ‘1화 · 파혼과 제안’ · 이 화(조각글 둘) · 작품 내내(무드보드 · 메모 보드 — 작업대 탭에 있어도) · 곁 단추(켜짐 · 넷)', sd and sd['where'] == '1화 · 파혼과 제안' and sd['here'] == ['A1', 'A2'] and sd['pins'] == ['MB', 'CB'] and sd['on'] and sd['btn'] == '곁4', sd)
    lay = W("(() => { const p = document.querySelector('.hwms-paper').getBoundingClientRect(), a = document.querySelector('.sd-col').getBoundingClientRect(); return [Math.round(a.left - p.right), Math.round(a.width), getComputedStyle(document.querySelector('.sd-col')).position]; })()")
    check('② 곁 칸은 종이 오른쪽(26px 사이 · 300폭 · 따라 내려옴 sticky)', lay == [26, 300, 'sticky'], lay)
    page.click('.hwms-chip[data-hz="Z2"]'); page.wait_for_timeout(700)   # v8.7 짧은 원고는 굴러가지 않음(화면은 원고 끝에서 멈춤) — 칩 · 화 머리로 고르면 곁이 그 화로(긴 원고에서 굴리기는 v87.py)
    sd2 = W(SIDE)
    check('② 칩으로 2화를 고르면 곁도 2화(서재 불빛) · 작품 내내는 그대로', sd2['where'] == '2화 · 대공저의 밤' and sd2['here'] == ['B1'] and sd2['pins'] == ['MB', 'CB'], sd2)
    page.click('.hwms-chip[data-hz="Z1"]'); page.wait_for_timeout(600)

    # ③ 조각글 ‘원고에 넣기’ — 커서 없음 → 그 화 끝
    W(HIDE); n0 = W("Undo.stack.length")
    page.click('.sd-col .sd-w[data-wb="A1"] .sd-put'); page.wait_for_timeout(1400)
    m1 = W(BODY, 'Z1'); t3 = W(TOAST)
    check('③ ‘원고에 넣기’ → 1화 원고 끝에 그대로(두 줄 = 두 문단) · 알림(되돌리기)', m1[1] == '연회장의 음악이 멎었다.\n“세레나 블랑.”\n“울지 않더군.”\n“1년이면 됩니다.”' and '1화' in t3 and '끝에 넣었어요' in t3, [m1[1], t3])
    u3 = W("[S.items.A1.used && S.items.A1.used.z, (document.querySelector('.sd-w[data-wb=\"A1\"] .sd-used') || {}).textContent, document.querySelector('.sd-w[data-wb=\"A1\"]').classList.contains('used'), Undo.stack.length]")
    check('③ 넣은 조각글 = ‘✓ 원고에 넣음 · 1화’(조각글은 곁에 그대로) · 되돌리기 한 칸', u3[:3] == ['Z1', '원고에 넣음 · 1화', True] and u3[3] == n0 + 1, u3)
    flash = W("!!document.querySelector('.hwms-pc .blk.sd-flash')")
    check('③ 넣은 문단이 잠깐 번짐', flash)
    W("undo()"); page.wait_for_timeout(1300)
    check('③ 되돌리기 한 번 → 본문 · 넣음 표 둘 다 처음대로', W(BODY, 'Z1')[1] == '연회장의 음악이 멎었다.\n“세레나 블랑.”' and not W("S.items.A1.used"), [W(BODY, 'Z1'), W("S.items.A1.used")])
    W("redo()"); page.wait_for_timeout(1300)
    check('③ 다시 하기 → 다시 넣음', W(BODY, 'Z1')[1].endswith('“1년이면 됩니다.”') and W("!!S.items.A1.used"))

    # ④ 쓰던 자리(커서)에 — 메모 보드 줄 ‘넣기’
    r = W("(() => { const b = document.querySelector('.hwms-pc .bt'); const q = b.getBoundingClientRect(); return [q.left + 6, q.top + q.height / 2]; })()")
    page.mouse.click(r[0], r[1]); page.wait_for_timeout(900); page.keyboard.press('End'); page.wait_for_timeout(250)
    live = W("Docs.textLive")
    page.hover('.sd-col .sd-w[data-wb="CB"] .sn-r[data-r="r1"]'); page.wait_for_timeout(250)
    vis = W("getComputedStyle(document.querySelector('.sd-col .sd-w[data-wb=\"CB\"] .sn-r[data-r=\"r1\"] .ins')).display")
    page.click('.sd-col .sd-w[data-wb="CB"] .sn-r[data-r="r1"] .ins'); page.wait_for_timeout(700)
    l2 = W("[Docs.textLive, document.querySelector('.hwms-pc .bt').textContent]")
    check('④ 원고를 쓰는 중 메모 보드 줄에 올리면 ‘넣기’ → 쓰던 자리(첫 줄 끝)에 · 편집기는 그대로', live == m1[0] and vis != 'none' and l2 == [m1[0], '연회장의 음악이 멎었다.카일 에버하르트'], [live, vis, l2])
    page.keyboard.type('!'); page.wait_for_timeout(300)
    check('④ 넣은 뒤에도 그 자리에서 이어 씀', W("document.querySelector('.hwms-pc .bt').textContent") == '연회장의 음악이 멎었다.카일 에버하르트!')
    page.keyboard.press('Control+z'); page.keyboard.press('Control+z'); page.wait_for_timeout(500)
    check('④ 편집기 Ctrl+Z로 되돌림', W("document.querySelector('.hwms-pc .bt').textContent") == '연회장의 음악이 멎었다.', W("document.querySelector('.hwms-pc .bt').textContent"))
    page.mouse.click(1270, 890); page.wait_for_timeout(900)

    # ⑤ 끌어서 종이에 — 파란 줄 · 블록 사이
    W(HIDE); W("document.querySelector('#st-canvas').scrollTop = 0"); show(W, '.sd-col .sd-w[data-wb="A2"]', page)
    hd = rect(W, '.sd-col .sd-w[data-wb="A2"] .sd-h'); b1 = rect(W, '.hwms-pc .blk')
    page.mouse.move(hd[0] + 60, hd[1] + 15); page.mouse.down(); page.mouse.move(hd[0] + 40, hd[1] + 30, steps=4)
    page.mouse.move(b1[0] + 100, b1[1] + b1[3] + 4, steps=14); page.wait_for_timeout(200)
    mid = W("[!!document.querySelector('.sd-lift'), (document.querySelector('.sd-ins span') || {}).textContent, !!document.querySelector('.sd-w[data-wb=\"A2\"].sd-src')]")
    page.mouse.up(); page.wait_for_timeout(1400)
    bl = W("Story.msOf('Z1')[0] && Docs.textBody(Story.msOf('Z1')[0].id).then(b => b.blocks.map(x => x.runs.map(r => r.t).join('')))")
    check('⑤ 머리를 끌면 들린 카드 · 종이 위 파란 줄 ‘여기에 들어가요’', mid == [True, '여기에 들어가요', True], mid)
    check('⑤ 놓으면 그 자리(첫 문단 뒤)에 · 넣음 표', bl and bl[0] == '연회장의 음악이 멎었다.' and bl[1] == '은 펜 · 겨울 망토' and bl[2] == '“세레나 블랑.”' and W("S.items.A2.used && S.items.A2.used.z") == 'Z1', bl)

    # ⑥ 핀 — 작품 내내
    click(page, W, '.sd-col .sd-w[data-wb="A2"] .sd-pn'); page.wait_for_timeout(700)
    sd = W(SIDE)
    check('⑥ 핀을 누르면 ‘작품 내내’로(알림 · 되돌리기)', sd['here'] == ['A1'] and sd['pins'] == ['MB', 'CB', 'A2'] or sd['pins'] == ['A2', 'MB', 'CB'] or set(sd['pins']) == {'MB', 'CB', 'A2'}, [sd, W(TOAST)])
    page.click('.hwms-hwa[data-hz="Z2"] .hwms-h'); page.wait_for_timeout(700)   # v8.7 화 머리를 누르면 그 화가 지금 화
    check('⑥ 2화의 곁에도 작품 내내로 뜸', 'A2' in W(SIDE)['pins'] and W(SIDE)['here'] == ['B1'], W(SIDE))
    page.click('.hwms-hwa[data-hz="Z1"] .hwms-h'); page.wait_for_timeout(500)
    click(page, W, '.sd-col .sd-w[data-wb="A2"] .sd-pn'); page.wait_for_timeout(700)
    check('⑥ 다시 누르면 이 화 곁에만', W(SIDE)['here'] == ['A1', 'A2'] and 'A2' not in W(SIDE)['pins'], W(SIDE))

    # ⑦ 무드보드 — 4×4 · 칸 더하기 · 크기 · 옮기기 · 지우기 · 팔레트 · 페이지
    W(HIDE); W("document.querySelector('#st-canvas').scrollTop = 0")
    mb = "#st-inner .sd-col .sd-w[data-wb=\"MB\"]"
    g0 = W(f"[document.querySelectorAll('{mb} .mb-t').length, document.querySelectorAll('{mb} .mb-c').length, getComputedStyle(document.querySelector('{mb} .mb-grid')).gridTemplateColumns.split(' ').length]")
    check('⑦ 무드보드 = 4×4 판(칸 둘 = 2×2 하나 + 1×1 하나 · 빈 칸 11) · 네 줄', g0 == [2, 11, 4], g0)
    click(page, W, f'{mb} .mb-add'); page.wait_for_timeout(350)
    am = W(MENU)
    check('⑦ ＋ 칸 메뉴 — 그림 · 색 · 그라데이션 · 무늬 › · 새 페이지', all(any(x.startswith(k) for x in am) for k in ['그림', '색', '그라데이션', '무늬', '새 페이지']), am)
    menu_pick(page, '색'); page.wait_for_timeout(500)
    dl = W("[document.querySelector('.dlg h3').textContent, !!document.querySelector('.dlg .mb-pv .mb-t')]")
    page.fill('.dlg #f-cap', '와인'); page.wait_for_timeout(200); page.click('.dlg .ibtn.primary'); page.wait_for_timeout(700)
    t3 = W("Mood.tilesOf(S.items.MB).map(t => [t.k, t.cap, t.x, t.y, t.w, t.h])")
    check('⑦ 색 → 칸 창(미리보기) → 놓기 → 빈 칸 첫 자리(3, 0)에 1×1', dl == ['색 칸 놓기', True] and t3[-1][:2] == ['col', '와인'] and t3[-1][2:] == [3, 0, 1, 1], [dl, t3])
    click(page, W, f'{mb} .mb-add'); page.wait_for_timeout(350)
    sub_pick(page, '무늬', '타탄'); page.wait_for_timeout(600)
    t4 = W("Mood.tilesOf(S.items.MB).slice(-1)[0]")
    check('⑦ 무늬 › 타탄 → 바로 놓임(바탕 · 무늬 색 기본)', t4 and t4['k'] == 'pat' and t4['p'] == 'tartan' and t4['c'] == '#22304F', t4)
    tid = t4['id']
    click(page, W, f'{mb} .mb-t[data-t="{tid}"]', button='right'); page.wait_for_timeout(350)
    tm = W(MENU); sub_pick(page, '크기', '2×2'); page.wait_for_timeout(600)
    t5 = W(f"Mood.tilesOf(S.items.MB).find(t => t.id === '{tid}')")
    check('⑦ 칸 메뉴 — 바꾸기 · 크기(가로×세로) · 칸 지우기 → 크기 › 2×2', any(x.startswith('크기') for x in tm) and any(x.startswith('칸 지우기') for x in tm) and [t5['w'], t5['h']] == [2, 2], [tm, t5])
    sz = W("[...document.querySelectorAll('body > .menu')].length")
    # 끌어 옮기기
    show(W, f'{mb} .mb-grid', page); r = rect(W, f'{mb} .mb-t[data-t="t2"]'); c = W(f"(() => {{ const g = document.querySelector('{mb} .mb-grid'); const q = g.getBoundingClientRect(); return [q.left, q.top, g._row]; }})()")
    page.mouse.move(r[0] + 20, r[1] + 20); page.mouse.down(); page.mouse.move(r[0] + 30, r[1] + 40, steps=3)
    tgt = W(f"(() => {{ const g = document.querySelector('{mb} .mb-grid'); const q = g.getBoundingClientRect(), cw = (g.clientWidth - 16 - 15) / 4; return [q.left + 8 + 3 * (cw + 5) + 20, q.top + 8 + 4 * (g._row + 5) + 20]; }})()")
    page.mouse.move(tgt[0], tgt[1], steps=12); page.wait_for_timeout(150)
    mv = W("[!!document.querySelector('.mb-lift'), !!document.querySelector('.mb-drop')]")
    page.mouse.up(); page.wait_for_timeout(700)
    t2 = W("Mood.tilesOf(S.items.MB).find(t => t.id === 't2')")
    check('⑦ 칸을 끌면 들린 칸 · 점선 자리 → 놓은 칸(빈 자리 — 판 아래로 늘어남)으로', mv == [True, True] and [t2['x'], t2['y']] == [3, 4], [mv, t2])
    # 손잡이로 크기
    click(page, W, f'{mb} .mb-t[data-t="t1"]', 10, 10); page.wait_for_timeout(200)
    show(W, f'{mb} .mb-grid', page); rz = rect(W, f'{mb} .mb-t[data-t="t1"] .mb-rz')
    page.mouse.move(rz[0] + 8, rz[1] + 8); page.mouse.down(); page.mouse.move(rz[0] + 20, rz[1] + 4, steps=3)
    page.mouse.move(rz[0] - c[2] - 2, rz[1] + 8, steps=8); page.mouse.up(); page.wait_for_timeout(700)
    t1 = W("Mood.tilesOf(S.items.MB).find(t => t.id === 't1')")
    check('⑦ 오른쪽 아래 손잡이를 끌면 칸 크기(2×2 → 1×2)', [t1['w'], t1['h']] == [1, 2], t1)
    # Delete
    click(page, W, f'{mb} .mb-t[data-t="{tid}"]', 10, 10); page.wait_for_timeout(200)
    page.keyboard.press('Delete'); page.wait_for_timeout(600)
    check('⑦ 칸을 고르고 Delete = 그 칸만 지움(위젯은 그대로) · 알림', W(f"!Mood.tilesOf(S.items.MB).some(t => t.id === '{tid}') && !!S.items.MB && !S.items.MB.trashed") and '칸을 지웠어요' in W(TOAST), W(TOAST))
    W("undo()"); page.wait_for_timeout(500)
    check('⑦ 되돌리기 → 다시', W(f"Mood.tilesOf(S.items.MB).some(t => t.id === '{tid}')"))
    # 팔레트 · Ctrl+V #색
    click(page, W, f'{mb} .mb-sw[data-c="#1F2A44"]'); page.wait_for_timeout(500)
    check('⑦ 팔레트 동그라미 = 색 코드 복사', W("navigator.clipboard.readText()") == '#1F2A44' and '#1F2A44' in W(TOAST))
    W("Canvas.select('MB', false)"); W("navigator.clipboard.writeText('#448361')"); page.wait_for_timeout(200)
    n0 = W("Mood.count(S.items.MB)"); page.keyboard.press('Control+v'); page.wait_for_timeout(700)
    check('⑦ 무드보드를 고르고 Ctrl+V(#색 코드) → 색 칸', W("Mood.count(S.items.MB)") == n0 + 1 and W("Mood.tilesOf(S.items.MB).slice(-1)[0].c") == '#448361')
    # 그림
    W("""(async () => { const c = document.createElement('canvas'); c.width = 120; c.height = 60; const g = c.getContext('2d'); g.fillStyle = '#7A1F2B'; g.fillRect(0, 0, 120, 60); const bb = await new Promise(r => c.toBlob(r, 'image/png')); await Mood.addImages('MB', [new File([bb], '와인빛 드레스.png', { type: 'image/png' })]); return true; })()"""); page.wait_for_timeout(1200)
    im = W("Mood.tilesOf(S.items.MB).find(t => t.k === 'img')")
    imv = W(f"(() => {{ const e = document.querySelector('{mb} .mb-t.im img'); return e ? [e.naturalWidth > 0, e.getAttribute('src').slice(0, 10)] : null; }})()")
    check('⑦ 그림 파일 → 그림 칸(가로로 긴 그림 = 2×1 · 이름 = 파일 이름) · 보임', im and im['cap'] == '와인빛 드레스' and [im['w'], im['h']] == [2, 1] and im['blob'] and imv and imv[0], [im, imv])
    check('⑦ 그림은 정리 표가 셈(지우지 않게 — refsOf)', W(f"Scrap.refsOf(S.items.MB).includes('b:{im['blob']}')"))
    # 페이지
    click(page, W, f'{mb} .pg-add'); page.wait_for_timeout(700)
    pg = W(f"[Mood.pagesOf(S.items.MB).length, document.querySelectorAll('{mb} .mb-t').length, document.querySelectorAll('{mb} .mb-c').length, [...document.querySelectorAll('{mb} .pg-t')].map(x => [x.textContent, x.classList.contains('on')])]")
    check('⑦ ＋ 페이지 → 2쪽(빈 4×4) · 띠에 1 · 2', pg == [2, 0, 16, [['1', False], ['2', True]]], pg)
    click(page, W, f'{mb} .pg-t[data-pg="p1"]'); page.wait_for_timeout(600)
    check('⑦ 1쪽을 누르면 그 쪽 칸들(이 기기 UI.wpg)', W(f"document.querySelectorAll('{mb} .mb-t').length") == W("Mood.tilesOf(S.items.MB, 'p1').length") and W("UI.wpg.MB") == 'p1')
    W("Mood.setCols('MB', 5)"); page.wait_for_timeout(600)
    check('⑦ 판 크기 5×5(위젯 메뉴 ‘판 크기’) — 다섯 칸', W(f"getComputedStyle(document.querySelector('{mb} .mb-grid')).gridTemplateColumns.split(' ').length") == 5 and W("S.items.MB.cols") == 5)
    W("Mood.setCols('MB', 4)"); page.wait_for_timeout(400)

    # ⑧ 메모 보드
    cb = "#st-inner .sd-col .sd-w[data-wb=\"CB\"]"
    click(page, W, f'{cb} .sn-add'); page.wait_for_timeout(300)
    page.keyboard.type('북부 대공 전하'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    page.keyboard.type('블랑 영애'); page.keyboard.press('Tab'); page.keyboard.type('호칭'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    rs = W("Snip.rowsOf(S.items.CB).map(r => [r.t, r.n])")
    check('⑧ ＋ 한 줄 → 쓰고 Enter = 다음 줄 · Tab = 곁말 · Esc = 그만', rs == [['카일 에버하르트', '남주'], ['세레나 블랑', '여주'], ['북부 대공 전하', ''], ['블랑 영애', '호칭']], rs)
    click(page, W, f'{cb} .sn-r[data-r="r2"] .tx'); page.wait_for_timeout(500)
    ok8 = [W("navigator.clipboard.readText()"), W(f"!!document.querySelector('{cb} .sn-r[data-r=\"r2\"].ok .okm')")]
    check('⑧ 줄을 누르면 복사 · ‘✓ 복사함’', ok8 == ['세레나 블랑', True], ok8)
    show(W, f'{cb} .sn-r[data-r="r1"]', page); r = rect(W, f'{cb} .sn-r[data-r="r1"] .tx'); page.mouse.dblclick(r[0] + 20, r[1] + r[3] / 2); page.wait_for_timeout(300)
    page.fill(f'{cb} .sn-r.editing .sn-it', '카일 에버하르트 대공'); page.keyboard.press('Enter'); page.wait_for_timeout(500); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('⑧ 두 번 누르면 고치기', W("Snip.rowsOf(S.items.CB)[0].t") == '카일 에버하르트 대공')
    W("Canvas.select('CB', false)"); W("navigator.clipboard.writeText('＊　＊　＊\\t장면 전환\\n……\\n')"); page.wait_for_timeout(200)
    page.keyboard.press('Control+v'); page.wait_for_timeout(700)
    rs = W("Snip.rowsOf(S.items.CB).slice(-2).map(r => [r.t, r.n])")
    check('⑧ 메모 보드를 고르고 Ctrl+V → 줄마다 쌓음(탭 뒤 = 곁말 · 빈 줄 건너뜀)', rs == [['＊　＊　＊', '장면 전환'], ['……', '']] and '2줄' in W(TOAST), rs)
    show(W, f'{cb} .sn-rows', page); a8 = rect(W, f'{cb} .sn-r[data-r="r2"]'); z8 = rect(W, f'{cb} .sn-r:last-child')
    page.mouse.move(a8[0] + 60, a8[1] + 12); page.mouse.down(); page.mouse.move(a8[0] + 60, a8[1] + 24, steps=3); page.mouse.move(a8[0] + 60, z8[1] + z8[3] - 2, steps=10); page.mouse.up(); page.wait_for_timeout(700)
    check('⑧ 줄을 끌어 차례(세레나 블랑 → 맨 끝)', W("Snip.rowsOf(S.items.CB).slice(-1)[0].t") == '세레나 블랑', W("Snip.rowsOf(S.items.CB).map(r => r.t)"))
    click(page, W, f'{cb} .pg-add'); page.wait_for_timeout(600)
    check('⑧ 메모 보드도 ＋ 페이지(빈 쪽)', W(f"[Snip.pagesOf(S.items.CB).length, document.querySelectorAll('{cb} .sn-r').length]") == [2, 0])
    click(page, W, f'{cb} .pg-t[data-pg="p1"]'); page.wait_for_timeout(400)
    click(page, W, f'{cb} .sd-fo'); page.wait_for_timeout(400)
    check('⑧ 접기(이 기기) → 머리만', W(f"[document.querySelector('{cb}').classList.contains('fold'), getComputedStyle(document.querySelector('{cb} > .wbw-b')).display, !!UI.sdfold.CB]") == [True, 'none', True])
    click(page, W, f'{cb} .sd-fo'); page.wait_for_timeout(300)

    # ⑨ 곁 모양 — 나 · 서랍 · 숨기기
    page.click('.hwms-bar .sd-btn'); page.wait_for_timeout(700)
    t9 = W("[!document.querySelector('.sd-col, .sd-layer'), UI.side, document.querySelector('.hwms-bar .sd-btn').classList.contains('on')]")
    page.click('.hwms-bar .sd-btn'); page.wait_for_timeout(700)
    check('⑨ 곁 단추 = 켜고 끄기(견본 — 글만 볼 때) · 다시 누르면 쓰던 모양으로', t9 == [True, 'off', False] and W("[!!document.querySelector('.sd-col'), UI.side]") == [True, 'col'], t9)
    page.set_viewport_size({'width': 1500, 'height': 900}); page.wait_for_timeout(600)
    page.click('.hwms-bar .sd-btm'); page.wait_for_timeout(350)
    mm = W(MENU); menu_pick(page, '바깥에 자유롭게'); page.wait_for_timeout(900)
    fr = W("(() => { const b = document.querySelector('.hwms'); const p = document.querySelector('.hwms-paper').getBoundingClientRect(); return [b.className, [...document.querySelectorAll('.sd-layer > .sd-w')].map(e => { const r = e.getBoundingClientRect(); return [e.dataset.wb, Math.round(p.left - r.right)]; }), document.querySelectorAll('.sd-ties .sd-tie').length, [...document.querySelectorAll('.sd-pins .sd-w')].map(e => e.dataset.wb), !document.querySelector('.sd-col')]; })()")
    check('⑨ 곁 단추 옆 ▾ → 모양 메뉴(오른쪽 곁 칸 · 바깥에 자유롭게 · 숨기기)', any(x.startswith('오른쪽 곁 칸') for x in mm) and any(x.startswith('바깥에 자유롭게') for x in mm) and any(x.startswith('숨기기') for x in mm), mm)
    check('⑨ 나 = 종이 바깥(왼쪽 28px) · 화마다 그 화 옆 · 점선 · 작품 내내는 오른쪽 바깥', 'sdm-free' in fr[0] and fr[4] and len(fr[1]) == 3 and all(x[1] == 28 for x in fr[1] if x[0] in ('A1', 'A2')) and fr[2] >= 3 and fr[3] == ['MB', 'CB'], fr)
    hb = rect(W, '.sd-layer > .sd-w[data-wb="B1"] .sd-h')
    page.mouse.move(hb[0] + 60, hb[1] + 14); page.mouse.down(); page.mouse.move(hb[0] + 40, hb[1] + 40, steps=3); page.mouse.move(hb[0] - 10, hb[1] + 90, steps=10); page.mouse.up(); page.wait_for_timeout(700)
    sp = W("S.items.B1.sp")
    check('⑨ 바깥 카드를 끌면 그 자리(sp — 종이 왼쪽 · 화 머리 기준)로 남음', sp and sp['x'] < 0 and sp['y'] > 0, sp)
    page.set_viewport_size({'width': 900, 'height': 900}); page.wait_for_timeout(800)
    dr = W("[document.querySelector('.hwms').className, getComputedStyle(document.querySelector('.sd-col')).position, getComputedStyle(document.querySelector('.sd-col')).visibility]")
    page.click('.hwms-bar .sd-btn'); page.wait_for_timeout(500)
    dr2 = W("[document.querySelector('.hwms').classList.contains('sd-open'), getComputedStyle(document.querySelector('.sd-col')).visibility, document.querySelector('.hwms-bar .sd-btn').classList.contains('on')]")
    check('⑨ 좁은 창 = 서랍(닫혀 있음) → 곁 단추로 열림', 'sdm-drawer' in dr[0] and dr[1] == 'fixed' and dr[2] == 'hidden' and dr2 == [True, 'visible', True], [dr, dr2])
    page.mouse.click(300, 600); page.wait_for_timeout(500)
    check('⑨ 서랍 바깥을 누르면 닫힘', not W("document.querySelector('.hwms').classList.contains('sd-open')"))
    page.set_viewport_size({'width': 1280, 'height': 900}); page.wait_for_timeout(700)
    W("void Side.modeMenu(600, 200)"); page.wait_for_timeout(300); menu_pick(page, '숨기기'); page.wait_for_timeout(700)
    check('⑨ 숨기기 → 곁 없음 · 단추 꺼짐(이 기기 UI.side)', W("[!document.querySelector('.sd-col, .sd-layer'), !document.querySelector('.hwms-bar .sd-btn').classList.contains('on'), UI.side]") == [True, True, 'off'])
    W("void Side.modeMenu(600, 200)"); page.wait_for_timeout(300); menu_pick(page, '오른쪽 곁 칸'); page.wait_for_timeout(700)

    # ⑩ 화 보드
    page.click('#stview [data-sv="hwa"]'); page.wait_for_timeout(900)
    hw = W("(() => { const c = document.querySelector('.hw-col[data-hz=\"Z1\"]'); return [c.querySelector('.hw-msc .st-chip').textContent, c.querySelector('.hw-msc .ms-st .n').textContent, c.querySelector('.hw-msc p').textContent.slice(0, 12), c.querySelector('.hw-sec2').textContent, [...c.querySelectorAll('.hw-card')].map(x => [x.dataset.wb, x.className.includes('k-piece'), !!x.querySelector('.hw-used')]), [...document.querySelectorAll('.hw-pins .hw-pchip')].map(x => x.dataset.wb), document.querySelector('.hw-sum').textContent]; })()")
    check('⑩ 화 보드 — 원고 카드(상태 · 글자 수 / 목표 · 첫 줄) · 곁 n · 크림 조각글(넣음 표) · 맨 위 작품 내내(무드보드 · 메모 보드)', hw[0] == '다듬는 중' and hw[1].startswith(f"{W('Story.sumOf(\"Z1\")'):,} / 5,000자") and hw[2].startswith('연회장의') and hw[3] == '곁 2' and hw[4] == [['A1', True, True], ['A2', True, True]] and hw[5] == ['MB', 'CB'] and hw[6].startswith('화 2 · 원고'), hw)
    page.click('.hw-col[data-hz="Z2"] .hw-add'); page.wait_for_timeout(350)
    hm = W(MENU); menu_pick(page, '무드보드'); page.wait_for_timeout(900)
    nm = W("Story.listOf('Z2').find(w => w.kind === 'mood')")
    mini = W(f"!!document.querySelector('.hw-card.k-mood[data-wb=\"{nm['id'] if nm else ''}\"]')")
    check('⑩ ＋ 붙이기 › 무드보드 → 그 화에 새 무드보드(4×4 · 이름 ‘무드보드 2’) · 화 보드 카드', nm and nm['cols'] == 4 and nm['name'] == '무드보드 2' and mini and all(any(x.startswith(k) for x in hm) for k in ['조각글', '무드보드', '메모 보드', '영감 카드']), [nm and nm['name'], hm])
    page.dblclick(f'.hw-card[data-wb="{nm["id"]}"] .h b'); page.wait_for_timeout(1300)
    check('⑩ 무드보드 카드 두 번 → 원고의 곁에서 그것(2화)', W(f"[Story.viewOf(S.tabs.T1), (document.querySelector('.sd-where') || {{}}).textContent, !!document.querySelector('.sd-col .sd-w[data-wb=\"{nm['id']}\"]')]") == ['ms', '2화 · 대공저의 밤', True])

    # ⑪ 작업대
    page.click('#stview [data-sv="desk"]'); page.wait_for_timeout(900)
    W("document.querySelector('#st-canvas').scrollTop = 0"); page.wait_for_timeout(300)
    dk = W(f"(() => {{ const e = Canvas.elOf('{m1[0]}'); return [e.classList.contains('st-ms'), e.querySelector('.wbw-t').textContent, !!e.querySelector('.wbw-ic svg path'), e.querySelector('.msc-st .st-chip').textContent, e.querySelector('.msc-st .n').textContent, e.querySelector('.msc-x').textContent.slice(0, 10), !!e.querySelector('.msc-open')]; }})()")
    check('⑪ 작업대의 원고 본문 = 원고 카드(책 · ‘1화 원고’ · 상태 · 글자 수 · 첫 줄 · 원고에서 쓰기)', dk[0] and dk[1] == '1화 원고' and dk[3] == '다듬는 중' and dk[4] == f"{W('Story.sumOf(\"Z1\")'):,}" and dk[5].startswith('연회장의') and dk[6], dk)
    pc = W("(() => { const e = Canvas.elOf('A1'); return [e.classList.contains('st-piece'), getComputedStyle(e).backgroundColor, e.querySelector('.wbw-h .sd-n').textContent, (e.querySelector('.wbw-h .sd-u') || {}).textContent]; })()")
    check('⑪ 작업대의 조각글 = 크림빛 메모 · 머리에 글자 수 · 넣음 표(✓ 1화)', pc[0] and pc[1] == 'rgb(251, 246, 232)' and pc[2] == '20자' and pc[3] == '✓ 1화', pc)
    page.click(f'#st-inner .wbw[data-wb="{m1[0]}"] .msc-open'); page.wait_for_timeout(1300)
    check('⑪ 원고 카드 ‘원고에서 쓰기’ → 원고 종이에서 그 본문을 바로 씀', W(f"[Story.viewOf(S.tabs.T1), Docs.textLive === '{m1[0]}']") == ['ms', True])
    page.mouse.click(1270, 890); page.wait_for_timeout(700)
    page.click('#stview [data-sv="desk"]'); page.wait_for_timeout(700)
    page.click('#wbadd'); page.wait_for_timeout(300); wa = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('⑪ ＋ 위젯 메뉴 — 조각글 · 영감 카드 · 무드보드 · 메모 보드', all(any(x.startswith(k) for x in wa) for k in ['조각글', '영감 카드', '무드보드', '메모 보드']), wa)
    W("(() => { UI.tab = Object.values(S.tabs).find(t => t.name === '씨앗').id; saveUI(); App.render(); })()"); page.wait_for_timeout(700)
    hdr = W("(() => { const e = Canvas.elOf('MB'); return [e.querySelector('.wbw-t').textContent, e.querySelector('.wbw-h .sd-n').textContent, e.querySelector('.wbw-h .sd-pn').classList.contains('on'), !!e.querySelector('.wbw-ic svg circle')]; })()")
    check('⑪ 작업대의 무드보드 — 머리에 칸 수 · 핀(켜짐) · 팔레트 그림', hdr[0] == '북부의 겨울' and hdr[1].endswith('칸') and hdr[2] and hdr[3], hdr)

    # ⑫ 복사 · 붙여넣기 · 휴지통 · 찾기
    W(HIDE); W("Canvas.select('MB', false)"); page.keyboard.press('Control+c'); page.wait_for_timeout(300)
    page.mouse.move(900, 700); page.keyboard.press('Control+v'); page.wait_for_timeout(1000)
    cp = W("Object.values(S.items).filter(w => w.kind === 'mood' && !w.trashed && w.name === '북부의 겨울').map(w => [w.id, Mood.tilesOf(w, 'p1').length, Mood.pagesOf(w).length])")
    check('⑫ 무드보드 복사 · 붙여넣기 → 칸 · 쪽 그대로(그림은 같은 것을 함께 씀)', len(cp) == 2 and cp[0][1:] == cp[1][1:], cp)
    nid = [x[0] for x in cp if x[0] != 'MB'][0]
    W(f"Canvas.select('{nid}', false)"); page.keyboard.press('Delete'); page.wait_for_timeout(600)
    tr = W(f"[!S.items['{nid}'] || !!S.items['{nid}'].trashed, Trash.refs().some(r => r.startsWith('b:'))]")
    check('⑫ Delete → 휴지통(휴지통의 무드보드 그림도 ‘쓰는 중’)', tr == [True, True], tr)
    W("Find.open()"); page.wait_for_timeout(400); page.keyboard.type('블랑 영애'); page.wait_for_timeout(700)
    fr = W("[...document.querySelectorAll('.vb-find .vb-frow')].map(r => r.textContent)")
    check('⑫ 찾기 — 메모 보드의 줄 글로 그 보드가 나옴', any('이름과 호칭' in x for x in fr), fr[:3])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('PC 콘솔 오류 없음', not errs, errs[:5])

    # ⑬ 폰
    pctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True); install_routes(pctx); pp = pctx.new_page(); perrs = []
    pp.on('pageerror', lambda e: perrs.append(str(e))); pp.on('console', lambda m: m.type == 'error' and perrs.append(m.text))
    P = pp.evaluate; pp.goto(URL); pp.wait_for_timeout(1800)
    P(SEED); pp.wait_for_timeout(700); P("Box.open(false)"); pp.wait_for_timeout(300); P("Story.setView('ms')"); pp.wait_for_timeout(900)
    ph = P("[document.querySelector('.hwms').className, getComputedStyle(document.querySelector('.sd-col')).visibility]")
    pp.tap('.hwms-bar .sd-btn'); pp.wait_for_timeout(600)
    ph2 = P("[getComputedStyle(document.querySelector('.sd-col')).visibility, Math.round(document.querySelector('.sd-col').getBoundingClientRect().width), document.querySelectorAll('.sd-col .sd-w').length]")
    check('⑬ 폰 — 곁은 서랍(닫힘) → 곁 단추로 열림(화면 폭에 맞음)', 'sdm-drawer' in ph[0] and ph[1] == 'hidden' and ph2[0] == 'visible' and ph2[1] <= 360 and ph2[2] == 4, [ph, ph2])
    check('⑬ 폰 콘솔 오류 없음', not perrs, perrs[:5])
    pctx.close()

    b.close()
print('OK' if ok else 'FAIL')
sys.exit(0 if ok else 1)
