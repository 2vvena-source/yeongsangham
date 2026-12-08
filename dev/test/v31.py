# v3.1 시험 — 작가 12/8 23:49 건의 · 물음
#   ① 글 위젯 꾸미기 — 창의 꾸미기 단추 · ‘글 위젯 꾸미기’ 창(처음 무지 · 블록 사이 0 · ‘모든 문서 기본값’ 없음) · 고른 내지 · 진하기 · 블록 사이가 창과 판의 글 위젯 둘 다에 ·
#      기본값으로 · 되돌리기 · 문서 스타일(본문 판 at 그대로 · 판에도) · 문서 위젯의 기본값은 그대로(줄)
#   ② 구역끼리 끌어 옮기기 — 아래로 끌면 띠가 늘어남(그대로) · 처음 높이 + HOP(v3.1.1 60px) 자리에 점선 안내 줄 · 넘으면 다음 구역(테 · 알약 · 늘던 띠는 제 높이) ·
#      놓으면 그 구역(되돌리기 한 번 · 알림) · 위로 다른 띠 안 · 늘이기만 한 것은 제 구역 · 그룹 상자째(안의 것도) · 다른 구역의 그룹 안으로 ·
#      이어보기(탭을 건너 · 꺼 둔 구역은 건너뜀) · 가장자리 굴림
#   ③ 옮기기 창 — 위젯 · 그룹 · 전체 카드 · 레이어 창 줄 메뉴 ‘다른 구역으로…’ · 작은 차례 · 탭 줄 · 구역 판(지금 있는 곳 · 점선 자리) · 가는 곳 줄 ·
#      빈 자리로 · 알림(가서 보기 · 되돌리기) · 갈 곳이 없으면 ‘옮기기’ 흐림 · Enter로 닫히지 않음 · 그룹은 안의 것도 함께
#   ④ 새로고침 뒤에도 그대로
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, paste
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1400, scale=1)
    W = page.evaluate
    def rect(sel): return W(f"(() => {{ const e = document.querySelector({json.dumps(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }})()")
    def menu_pick(label): page.click(f'body > .menu button:has-text("{label}")'); page.wait_for_timeout(350)
    def menu_has(label): return W(f"[...document.querySelectorAll('body > .menu button')].some(b => b.textContent.includes({json.dumps(label)}))")
    def steps(x0, y0, x1, y1, n=18):
        for i in range(1, n + 1): page.mouse.move(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); page.wait_for_timeout(16)
        page.wait_for_timeout(120)
    WB = lambda wid: f'#st-inner .wbw[data-wb="{wid}"]'
    BAND = lambda zid: f'#st-inner .secband[data-sec="{zid}"]'
    FR = lambda gid: f'#st-inner .frame[data-fid="{gid}"]'
    toast = lambda: W("(document.querySelector('#toast') || {}).textContent || ''")
    page.goto(URL); page.wait_for_timeout(1400)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ\nhttps://youtu.be/kJQP7kiw5Fk\nhttps://youtu.be/aBcDeFgHiJk'); page.wait_for_timeout(900)
    vids = W("Object.values(S.items).sort((a, b) => a.x - b.x).map(i => i.id)")
    v0, v1, v2 = vids
    ZA = W("Canvas.curZone().id"); TA = W("Canvas.curTab(Canvas.curPage()).id")
    W("""(() => { const pg = Canvas.curPage(), zA = Canvas.curZone(), tA = Canvas.curTab(pg), now = Date.now();
      tx(null, put => {
        put('zones', 'zB0000000001', { tab: tA.id, name: '나중에 볼 것', order: (zA.order || 0) + 2048, createdAt: now });
        put('tabs', 'tB0000000001', { page: pg.id, name: '장면 자료', order: (tA.order || 0) + 2048, createdAt: now });
        put('zones', 'zC0000000001', { tab: 'tB0000000001', name: '고백 장면', order: 1024, createdAt: now });
        put('zones', 'zD0000000001', { tab: 'tB0000000001', name: '재회', order: 2048, createdAt: now });
        put('tabs', 'tE0000000001', { page: pg.id, name: '한 구역 탭', order: (tA.order || 0) + 4096, createdAt: now });
        put('zones', 'zE0000000001', { tab: 'tE0000000001', name: '혼자', order: 1024, createdAt: now });
      }, { quiet: true }); })()""")
    W("UI.view = 'tab'; saveUI(); App.render()"); page.wait_for_timeout(800)
    ZB, ZC, ZD, ZE = 'zB0000000001', 'zC0000000001', 'zD0000000001', 'zE0000000001'
    check('준비 — 영상 셋(기본) · 구역 넷 더(나중에 볼 것 · 고백 장면 · 재회 · 혼자) · 탭 셋', len(vids) == 3 and W("Object.keys(S.zones).length") == 5 and W("Object.keys(S.tabs).length") == 3)

    # ① 글 위젯 꾸미기
    W(f"tx(null, put => put('items', 'wtx', {{ kind: 'text', zone: '{ZA}', x: 24, y: 400, w: 320, h: 180, z: 99, hidden: false, name: '', body: '첫 줄\\n둘째 줄\\n셋째 줄', createdAt: 1 }}), {{ quiet: true }})")
    page.wait_for_timeout(1500)
    BB = WB('wtx') + ' .wbw-b'
    PAPER = f"(() => {{ const b = document.querySelector('{BB}'); return [['lined', 'gridp', 'staff'].filter(k => b.classList.contains(k)), b.style.getPropertyValue('--paper-ink'), b.style.getPropertyValue('--p-sz')]; }})()"
    check('글 위젯 — 처음은 무지(지금 판 모습 그대로 — 꾸밈 · 스타일 없음)', W(PAPER) == [[], '', ''], W(PAPER))
    check('기본값 — 글 위젯은 무지 · 블록 사이 0 / 문서 위젯은 그대로 줄', W("[Docs.decoOf({ kind: 'text' }).bg, Docs.decoOf({ kind: 'text' }).gap, Docs.decoOf({ kind: 'doc' }).bg]") == ['plain', 0, 'lined'])
    page.click(WB('wtx') + ' .wbw-h', button='right'); page.wait_for_timeout(300); menu_pick('창으로 크게 쓰기'); page.wait_for_timeout(1600)
    st = W("(() => { const d = document.querySelector('.vb-doc'); return d ? [!!d.querySelector('[data-a=\"deco\"]'), d.querySelector('#st-dbody').className] : null; })()")
    check('글 위젯 창에 ‘꾸미기’ 단추 · 창 몸도 처음은 무지', st == [True, 'dbody'], st)
    page.click('.vb-doc [data-a="deco"]'); page.wait_for_timeout(400)
    st = W("[document.querySelector('.vb-deco .vb-dk-t').textContent, !!document.querySelector('.vb-deco [data-a=\"def\"]'), !!document.querySelector('.vb-deco [data-a=\"style\"]'), [...document.querySelectorAll('.vb-deco .vb-dk-bg .tcs')].map(b => b.dataset.v + (b.classList.contains('on') ? '*' : '')), [...document.querySelectorAll('.vb-deco .vb-dk-gap button.on')].map(b => b.dataset.v)]")
    check('꾸미기 창 — ‘글 위젯 꾸미기’ · 무지가 처음 · 블록 사이 0% · 문서 스타일… · ‘모든 문서 기본값’은 없음', st == ['글 위젯 꾸미기', False, True, ['plain*', 'lined', 'gridp', 'staff'], ['0']], st)
    page.click('.vb-deco .vb-dk-bg .tcs[data-v="lined"]'); page.wait_for_timeout(500)
    st = W(f"[JSON.stringify(S.items.wtx.deco), document.querySelector('#st-dbody').classList.contains('lined'), document.querySelector('{BB}').classList.contains('lined'), Undo.stack[Undo.stack.length - 1].label]")
    check('줄 → 이 글 위젯에 적힘(되돌리기 기록) · 창 · 판의 글 위젯 둘 다 줄 내지', st == ['{"bg":"lined"}', True, True, '내지 바꾸기'], st)
    W("(() => { const r = document.querySelector('.vb-deco input[type=range]'); r.value = 30; r.dispatchEvent(new Event('input', { bubbles: true })); })()"); page.wait_for_timeout(150)
    check('진하기를 끄는 동안 판의 글 위젯에도 바로', W(f"document.querySelector('{BB}').style.getPropertyValue('--paper-o')") == '30%')
    W("(() => { const r = document.querySelector('.vb-deco input[type=range]'); r.dispatchEvent(new Event('change', { bubbles: true })); })()"); page.wait_for_timeout(300)
    page.click('.vb-deco .vb-dk-gap button[data-v="50"]'); page.wait_for_timeout(500)
    st = W(f"[S.items.wtx.deco.opa, S.items.wtx.deco.gap, document.querySelector('{BB}').style.getPropertyValue('--blkgap'), document.querySelector('{BB}').style.getPropertyValue('--paper-o')]")
    check('진하기 30 · 블록 사이 50% → 판의 글 위젯에도', st == [30, 50, '14px', '30%'], st)
    page.click('.vb-deco [data-a="reset"]'); page.wait_for_timeout(500)
    st = W(f"[S.items.wtx.deco || null, {PAPER}]")
    check('기본값으로 → 처음(무지) · 판의 글 위젯도 꾸밈 없이', st == [None, [[], '', '']], st)
    W("undo()"); page.wait_for_timeout(600)
    st = W(f"[S.items.wtx.deco && S.items.wtx.deco.bg, document.querySelector('{BB}').classList.contains('lined'), document.querySelector('{BB}').style.getPropertyValue('--blkgap')]")
    check('되돌리기 → 줄 · 블록 사이 다시(판에도)', st == ['lined', True, '14px'], st)
    page.click('.vb-deco [data-a="style"]'); page.wait_for_timeout(700)
    check('‘문서 스타일…’ → 작가 문서 스타일 창', W("!!document.querySelector('.spk[aria-label=\"문서 스타일\"]')"))
    at0 = W("S.items.wtx.at || 0")
    tpl = W("(() => { const b = [...document.querySelectorAll('.spk[aria-label=\"문서 스타일\"] .tcs[data-a=\"tpl\"]')].find(x => !x.classList.contains('on')); return b ? b.dataset.v : null; })()")
    page.click(f'.spk[aria-label="문서 스타일"] .tcs[data-a="tpl"][data-v="{tpl}"]'); page.wait_for_timeout(700)
    st = W(f"[S.items.wtx.styles && S.items.wtx.styles.tpl, (S.items.wtx.at || 0) === {at0}, !!document.querySelector('{BB}').style.getPropertyValue('--p-sz'), document.querySelector('{BB}').classList.contains('lined')]")
    check('템플릿을 고르면 이 글 위젯 머리에 · 본문 판(at)은 그대로 · 판의 글 위젯에도 문서 스타일(내지도 그대로)', st == [tpl, True, True, True], st)
    page.keyboard.press('Escape'); page.wait_for_timeout(300); W("Docs.close()"); page.wait_for_timeout(900)
    st = W(f"[document.querySelector('{BB}').classList.contains('lined'), !!document.querySelector('{BB}').style.getPropertyValue('--p-sz'), !!document.querySelector('{BB} .edoc')]")
    check('창을 닫아도 판의 글 위젯은 꾸민 그대로(편집기 글 · 줄 내지 · 스타일)', st == [True, True, True], st)
    W(f"tx(null, put => put('items', 'wtx', Object.assign({{}}, S.items.wtx, {{ zone: '{ZE}', x: 24, y: 40 }})), {{ quiet: true }})"); page.wait_for_timeout(700)   # 끌기 시험에 걸리지 않게 ‘혼자’로

    # ② 구역끼리 끌어 옮기기 — 탭 보기
    bA = rect(BAND(ZA)); h = rect(WB(v0) + ' .wbw-h'); x0, y0 = h[0] + 60, h[1] + 14
    page.mouse.move(x0, y0); page.mouse.down()
    steps(x0, y0, x0, bA[1] + bA[3] + 40)
    st = W(f"[document.querySelector('{BAND(ZA)}').offsetHeight > {bA[3]}, (document.querySelector('{BAND(ZA)} > .vb-hopln') || {{}}).textContent || '', !document.querySelector('#st-inner .secband.drop'), document.querySelector('{WB(v0)}').parentElement.dataset.sec]")
    check('아래로 끌면 띠가 늘어남(그대로) · 건너갈 자리에 점선 안내 ‘여기까지 내리면 ‘나중에 볼 것’으로’', st == [True, '여기까지 내리면 ‘나중에 볼 것’으로', True, ZA], st)
    ln = rect(BAND(ZA) + ' > .vb-hopln'); bA2 = rect(BAND(ZA))
    check('안내 줄 자리 = 띠의 처음 높이 + 60(v3.1.1 — 120의 절반)', abs((ln[1] - bA2[1]) - (bA[3] + 60)) <= 2, [ln[1] - bA2[1], bA[3]])
    steps(x0, bA[1] + bA[3] + 40, x0, bA[1] + bA[3] + 150)
    st = W(f"[document.querySelector('{BAND(ZB)}').classList.contains('drop'), (document.querySelector('{BAND(ZB)} > .vb-hoppill') || {{}}).textContent || '', document.querySelector('{BAND(ZA)}').offsetHeight, document.querySelector('{WB(v0)}').parentElement.dataset.sec, !document.querySelector('{BAND(ZA)} > .vb-hopln')]")
    check('넘으면 다음 구역 — 그 띠에 테 · ‘‘나중에 볼 것’으로 옮기기’ · 늘던 띠는 처음 높이로 · 위젯이 그 띠로', st == [True, '‘나중에 볼 것’으로 옮기기', bA[3], ZB, True], st)
    n0 = W("Undo.stack.length"); page.mouse.up(); page.wait_for_timeout(600)
    st = W(f"[S.items['{v0}'].zone, S.items['{v0}'].x % 8, S.items['{v0}'].y % 8, Undo.stack.length - {n0}, Undo.stack[Undo.stack.length - 1].label, !document.querySelector('#st-inner .secband.drop, #st-inner .vb-hoppill, #st-inner .vb-hopln'), Canvas.curZone().id]")
    check('놓으면 그 구역(8px 눈금) · 되돌리기 한 번(‘다른 구역으로 옮기기’) · 표시는 걷힘 · 지금 구역도 그곳', st == [ZB, 0, 0, 1, '다른 구역으로 옮기기', True, ZB], st)
    check('알림 — ‘제목’ → ‘나중에 볼 것’ + 되돌리기', '→ ‘나중에 볼 것’' in toast() and '되돌리기' in toast(), toast())
    W("undo()"); page.wait_for_timeout(600)
    check('되돌리기 → 제 구역 제자리', W(f"[S.items['{v0}'].zone, !!document.querySelector('{BAND(ZA)} > {WB(v0).split(' ')[-1]}')]") == [ZA, True])
    # v3.1.1 — 절반 거리: 처음 아래 끝 + 50px에서는 그대로, + 72px이면 건너감
    bA = rect(BAND(ZA)); h = rect(WB(v0) + ' .wbw-h'); x0, y0 = h[0] + 60, h[1] + 14
    page.mouse.move(x0, y0); page.mouse.down(); steps(x0, y0, x0, bA[1] + bA[3] + 50)
    st50 = W(f"[document.querySelector('{BAND(ZB)}').classList.contains('drop'), document.querySelector('{WB(v0)}').parentElement.dataset.sec]")
    steps(x0, bA[1] + bA[3] + 50, x0, bA[1] + bA[3] + 72, n=6)
    st72 = W(f"[document.querySelector('{BAND(ZB)}').classList.contains('drop'), document.querySelector('{WB(v0)}').parentElement.dataset.sec]")
    check('v3.1.1 절반 거리 — 아래 끝 + 50px은 제 구역 · + 72px이면 다음 구역', st50 == [False, ZA] and st72 == [True, ZB], [st50, st72])
    page.mouse.up(); page.wait_for_timeout(600)
    check('놓으면 다음 구역 → 되돌리기', W(f"S.items['{v0}'].zone") == ZB); W("undo()"); page.wait_for_timeout(600)
    # 늘이기만(문턱 안) — 제 구역에 그대로 · 띠가 맞게
    bA = rect(BAND(ZA)); h = rect(WB(v1) + ' .wbw-h'); x0, y0 = h[0] + 60, h[1] + 14
    page.mouse.move(x0, y0); page.mouse.down(); steps(x0, y0, x0, bA[1] + bA[3] + 30); page.mouse.up(); page.wait_for_timeout(600)
    w1 = W(f"S.items['{v1}']"); bh = W(f"document.querySelector('{BAND(ZA)}').offsetHeight")
    check('문턱 안에서 놓으면 제 구역 · 아래로 옮겨지고 띠가 늘어남(작가 ‘꼭 기억’)', w1['zone'] == ZA and w1['y'] > 200 and bh > bA[3], [w1['zone'], w1['y'], bh, bA[3]])
    W("undo()"); page.wait_for_timeout(600)
    # 위로 — 다른 띠 안에 손이 들어가면
    W(f"tx(null, put => put('items', '{v0}', Object.assign({{}}, S.items['{v0}'], {{ zone: '{ZB}', x: 24, y: 40 }})), {{ quiet: true }})"); page.wait_for_timeout(700)
    bA = rect(BAND(ZA)); h = rect(WB(v0) + ' .wbw-h'); x0, y0 = h[0] + 60, h[1] + 14
    page.mouse.move(x0, y0); page.mouse.down(); steps(x0, y0, x0 + 300, bA[1] + 340)
    st = W(f"[document.querySelector('{BAND(ZA)}').classList.contains('drop'), (document.querySelector('{BAND(ZA)} > .vb-hoppill') || {{}}).textContent || '']")
    check('위로 — 다른 띠 안에 손이 들어가면 그 구역(조사 ‘으로’ · ‘로’)', st[0] and st[1] in ('‘기본’으로 옮기기', '‘기본’로 옮기기'), st)
    page.mouse.up(); page.wait_for_timeout(600)
    check('놓으면 위 구역으로', W(f"S.items['{v0}'].zone") == ZA)
    # 그룹 상자째 — 안의 것도 함께
    W(f"tx(null, put => {{ put('groups', 'gG0000000001', {{ zone: '{ZA}', x: 680, y: 344, w: 384, h: 288, z: 9, name: '남주 쪽', hue: 'n-pink', createdAt: 1 }}); put('items', '{v2}', Object.assign({{}}, S.items['{v2}'], {{ group: 'gG0000000001', x: 16, y: 16 }})); }}, {{ quiet: true }})")
    page.wait_for_timeout(800)
    bA = rect(BAND(ZA)); fh = rect(FR('gG0000000001') + ' > .fhead'); x0, y0 = fh[0] + 120, fh[1] + 14
    page.mouse.move(x0, y0); page.mouse.down(); steps(x0, y0, x0, bA[1] + bA[3] + 150)
    st = W(f"[document.querySelector('{BAND(ZB)}').classList.contains('drop'), document.querySelector('{FR('gG0000000001')}').parentElement.dataset.sec, !!document.querySelector('{FR('gG0000000001')} {WB(v2).split(' ')[-1]}')]")
    check('상자 이름 줄을 끌어도 같은 길 — 다음 구역 띠로 상자째(안의 위젯도 함께 보임)', st == [True, ZB, True], st)
    n0 = W("Undo.stack.length"); page.mouse.up(); page.wait_for_timeout(700)
    st = W(f"[S.groups.gG0000000001.zone, S.items['{v2}'].zone, S.items['{v2}'].group, Undo.stack.length - {n0}, S.groups.gG0000000001.y >= 32]")
    check('놓으면 그룹 · 안의 위젯 모두 그 구역(되돌리기 한 번 · 상자 위 끝은 이름표 아래)', st == [ZB, ZB, 'gG0000000001', 1, True], st)
    check('알림 — ‘남주 쪽’ 그룹 → ‘나중에 볼 것’ — 안의 1개도 함께', '‘남주 쪽’ 그룹 → ‘나중에 볼 것’ — 안의 1개도 함께' in toast(), toast())
    W("undo()"); page.wait_for_timeout(600)
    check('되돌리기 → 상자 · 안의 것 함께 제 구역', W(f"[S.groups.gG0000000001.zone, S.items['{v2}'].zone]") == [ZA, ZA])
    W("redo()" if W("typeof redo === 'function'") else f"tx(null, put => {{ put('groups', 'gG0000000001', Object.assign({{}}, S.groups.gG0000000001, {{ zone: '{ZB}', x: 400, y: 40 }})); put('items', '{v2}', Object.assign({{}}, S.items['{v2}'], {{ zone: '{ZB}' }})); }}, {{ quiet: true }})")
    page.wait_for_timeout(700)
    if W("S.groups.gG0000000001.zone") != ZB:
        W(f"tx(null, put => {{ put('groups', 'gG0000000001', Object.assign({{}}, S.groups.gG0000000001, {{ zone: '{ZB}', x: 400, y: 40 }})); put('items', '{v2}', Object.assign({{}}, S.items['{v2}'], {{ zone: '{ZB}' }})); }}, {{ quiet: true }})"); page.wait_for_timeout(700)
    # 다른 구역의 그룹 안으로
    bA = rect(BAND(ZA)); h = rect(WB(v1) + ' .wbw-h'); x0, y0 = h[0] + 60, h[1] + 14
    page.mouse.move(x0, y0); page.mouse.down(); steps(x0, y0, x0, bA[1] + bA[3] + 150)
    fb = rect(FR('gG0000000001') + ' > .fbody'); steps(x0, bA[1] + bA[3] + 150, fb[0] + 200, fb[1] + 150)
    st = W(f"[document.querySelector('{FR('gG0000000001')}').classList.contains('drop'), (document.querySelector('{BAND(ZB)} > .wbin:not(.vb-hoppill)') || {{}}).textContent || '']")
    check('건너간 구역의 그룹 위 — 진한 테 + ‘남주 쪽’에 넣기', st == [True, '‘남주 쪽’에 넣기'], st)
    page.mouse.up(); page.wait_for_timeout(700)
    st = W(f"[S.items['{v1}'].zone, S.items['{v1}'].group, Undo.stack[Undo.stack.length - 1].label, !!document.querySelector('{FR('gG0000000001')} .fcanvas > {WB(v1).split(' ')[-1]}')]")
    check('놓으면 그 구역의 그 그룹 안(‘다른 구역의 그룹에 넣기’)', st == [ZB, 'gG0000000001', '다른 구역의 그룹에 넣기', True], st)
    check('알림 — ‘나중에 볼 것’ · ‘남주 쪽’ 안', '‘나중에 볼 것’ · ‘남주 쪽’ 안' in toast(), toast())

    # 이어보기 — 탭을 건너 · 꺼 둔 구역은 건너뜀 · 가장자리 굴림
    W("UI.view = 'stream'; saveUI(); App.render()"); page.wait_for_timeout(1000)
    W("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(300)
    W(f"tx(null, put => put('items', '{v0}', Object.assign({{}}, S.items['{v0}'], {{ zone: '{ZB}', x: 24, y: 360 }})), {{ quiet: true }})"); page.wait_for_timeout(800)
    bB = rect(BAND(ZB)); h = rect(WB(v0) + ' .wbw-h'); x0, y0 = h[0] + 60, h[1] + 14
    check('이어보기 준비 — ‘나중에 볼 것’ 아래 끝이 화면 안', bB[1] + bB[3] + 160 < 1400, bB)
    page.mouse.move(x0, y0); page.mouse.down(); steps(x0, y0, x0, bB[1] + bB[3] + 40)
    check('이어보기 — 탭의 마지막 구역에서는 다음 탭의 첫 구역으로 안내', W(f"(document.querySelector('{BAND(ZB)} > .vb-hopln') || {{}}).textContent || ''") == '여기까지 내리면 ‘고백 장면’으로')
    steps(x0, bB[1] + bB[3] + 40, x0, bB[1] + bB[3] + 150)
    check('넘으면 다음 탭의 구역(탭 머리를 건너)', W(f"document.querySelector('{BAND(ZC)}').classList.contains('drop')"))
    page.mouse.up(); page.wait_for_timeout(700)
    check('놓으면 그 탭의 구역으로', W(f"S.items['{v0}'].zone") == ZC)
    W("undo()"); page.wait_for_timeout(600)
    W(f"tx(null, put => put('zones', '{ZC}', Object.assign({{}}, S.zones['{ZC}'], {{ off: true }})), {{ quiet: true }})"); page.wait_for_timeout(800)
    bB = rect(BAND(ZB)); h = rect(WB(v0) + ' .wbw-h'); x0, y0 = h[0] + 60, h[1] + 14
    page.mouse.move(x0, y0); page.mouse.down(); steps(x0, y0, x0, bB[1] + bB[3] + 40)
    check('꺼 둔 구역은 건너뜀 — 안내도 그다음 구역(‘재회’로)', W(f"(document.querySelector('{BAND(ZB)} > .vb-hopln') || {{}}).textContent || ''") == '여기까지 내리면 ‘재회’로')
    steps(x0, bB[1] + bB[3] + 40, x0, bB[1] + bB[3] + 160)
    st = W(f"[document.querySelector('{BAND(ZD)}').classList.contains('drop'), (document.querySelector('{BAND(ZD)} > .vb-hoppill') || {{}}).textContent || '', document.querySelector('{BAND(ZC)}').classList.contains('drop')]")
    check('넘으면 꺼 둔 ‘고백 장면’을 건너 ‘재회’ — ‘‘재회’로 옮기기’', st == [True, '‘재회’로 옮기기', False], st)
    page.mouse.up(); page.wait_for_timeout(700)
    check('놓으면 ‘재회’', W(f"S.items['{v0}'].zone") == ZD)
    W("undo()"); page.wait_for_timeout(500)
    W(f"tx(null, put => {{ const z = Object.assign({{}}, S.zones['{ZC}']); delete z.off; put('zones', '{ZC}', z); }}, {{ quiet: true }})"); page.wait_for_timeout(800)
    # 가장자리 굴림 — 작업대 아래 끝 가까이에 손을 두면 굴러감
    W("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(300)
    W(f"tx(null, put => {{ for (let i = 0; i < 4; i++) put('items', 'wlong' + i, {{ kind: 'text', zone: '{ZD}', x: 24, y: 40 + i * 300, w: 300, h: 180, z: 50 + i, hidden: false, name: '', body: '긴 구역', createdAt: 1 }}); }}, {{ quiet: true }})"); page.wait_for_timeout(900)
    cvr = rect('#st-canvas'); sh = W("[document.getElementById('st-canvas').scrollHeight, document.getElementById('st-canvas').clientHeight]")
    h = rect(WB(v0) + ' .wbw-h'); x0, y0 = h[0] + 60, h[1] + 14
    page.mouse.move(x0, y0); page.mouse.down(); steps(x0, y0, x0 + 40, cvr[1] + cvr[3] - 12, n=24)
    page.wait_for_timeout(700)
    st0 = W("document.getElementById('st-canvas').scrollTop")
    check('가장자리 굴림 — 아래 끝 가까이에 손을 두면 작업대가 굴러감', st0 > 40, [st0, sh])
    page.keyboard.press('Escape'); page.mouse.up(); page.wait_for_timeout(700)
    if W(f"S.items['{v0}'].zone") != ZA: W("undo()"); page.wait_for_timeout(500)
    W("tx(null, put => { for (let i = 0; i < 4; i++) put('items', 'wlong' + i, Object.assign({}, S.items['wlong' + i], { trashed: true })); }, { quiet: true })"); page.wait_for_timeout(500)
    W(f"tx(null, put => put('items', '{v0}', Object.assign({{}}, S.items['{v0}'], {{ zone: '{ZA}', x: 24, y: 40 }})), {{ quiet: true }})")
    W("UI.view = 'tab'; UI.tab = '" + TA + "'; saveUI(); App.render()"); page.wait_for_timeout(900)

    # ③ 옮기기 창
    page.click(WB(v0) + ' .wbw-h', button='right'); page.wait_for_timeout(300)
    check('위젯 메뉴에 ‘다른 구역으로…’', menu_has('다른 구역으로…'))
    menu_pick('다른 구역으로…'); page.wait_for_timeout(600)
    D = '.dlg.vb-mvd'
    STATE = f"""(() => {{ const d = document.querySelector('{D}'); if (!d) return null; return {{
      title: d.querySelector('h3').textContent,
      rail: [...d.querySelectorAll('.vb-mvr > .tsep, .vb-mvr > .tb')].map(e => (e.classList.contains('on') ? '*' : '') + e.textContent.trim()),
      tabs: [...d.querySelectorAll('.vb-mvtabs [data-tab]')].map(e => (e.classList.contains('on') ? '*' : '') + e.firstChild.textContent.trim()),
      secs: [...d.querySelectorAll('.vb-mvsecs .dpk-sec')].map(e => (e.classList.contains('on') ? '*' : '') + (e.getAttribute('aria-disabled') === 'true' ? '!' : '') + e.querySelector('.dpk-sech b').textContent),
      here: (d.querySelector('.vb-mvsecs .dpk-sec.here .dpk-here') || {{}}).textContent || '',
      ghost: !!d.querySelector('.vb-mvsecs .dpk-sec.on .dpk-ghost'),
      to: [...d.querySelectorAll('.dpk-to .dpk-seg')].map(e => e.textContent).join('›'), ok: !d.querySelector('.dlg-ft .ibtn.primary').disabled }}; }})()"""
    st = W(STATE)
    check('옮기기 창 — 제목 · 작은 차례(지금 소분류) · 탭 줄(지금 탭) · 구역 판(지금 있는 곳은 못 고름 · 다른 첫 구역) · 점선 자리 · 가는 곳 줄',
          st and st['title'].startswith('‘Rick Astley') and st['title'].endswith('옮기기') and st['rail'][-1] == '*지금 볼 것' and st['tabs'] == ['*기본', '장면 자료', '한 구역 탭']
          and st['secs'] == ['!기본', '*나중에 볼 것'] and st['here'] == '지금 있는 곳' and st['ghost'] and st['to'].endswith('지금 볼 것›기본›나중에 볼 것') and st['ok'], st)
    st = W(f"[document.querySelectorAll('{D} .dpk-sec.here .dpk-doc.vb-mvv:not(.dpk-ghost) img').length, !!document.querySelector('{D} .dpk-sec.on .dpk-ghost.vb-mvv img'), [...document.querySelectorAll('{D} .dpk-sec.here .dpk-doc')].map(e => e.className)]")
    check('영상 타일 · 점선 자리는 썸네일 그림', st[:2] == [1, True], st)
    page.click(f'{D} .vb-mvtabs [data-tab="tB0000000001"]'); page.wait_for_timeout(250)
    st = W(STATE)
    check('탭을 누르면 그 탭의 구역 판 · 첫 구역이 골라짐', st['tabs'][1] == '*장면 자료' and st['secs'] == ['*고백 장면', '재회'] and st['to'].endswith('장면 자료›고백 장면'), st)
    page.click(f'{D} .vb-mvsecs .dpk-sec[data-zone="{ZD}"]'); page.wait_for_timeout(250)
    check('구역 판을 누르면 그곳 · 가는 곳 줄도', W(STATE)['to'].endswith('장면 자료›재회'))
    n0 = W("Undo.stack.length"); page.click(f'{D} .dlg-ft .ibtn.primary'); page.wait_for_timeout(700)
    w0 = W(f"S.items['{v0}']")
    check('옮기기 → 그 구역의 빈 자리 · 그룹 밖 · 되돌리기 한 번', w0['zone'] == ZD and [w0['x'], w0['y']] == [24, 40] and not w0.get('group') and W(f"Undo.stack.length - {n0}") == 1, [w0['zone'], w0['x'], w0['y']])
    check('알림 — ‘제목’ → 장면 자료 › 재회의 빈 자리로 · 가서 보기 · 되돌리기', '→ 장면 자료 › 재회의 빈 자리로' in toast() and W("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent).join(',')") == '가서 보기,되돌리기', toast())
    page.click('#toast .tact:has-text("가서 보기")'); page.wait_for_timeout(900)
    check('가서 보기 → 그 탭으로 가서 그 위젯 반짝', W(f"[UI.tab, !!document.querySelector('{WB(v0)}.vb-flash')]") == ['tB0000000001', True])
    W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 → 제자리', W(f"[S.items['{v0}'].zone, S.items['{v0}'].x, S.items['{v0}'].y]") == [ZA, 24, 40])
    # 갈 곳이 없는 탭(구역 하나)
    W("void Canvas.moveWidget('wtx')"); page.wait_for_timeout(600)
    st = W(STATE)
    check('구역 하나뿐인 탭에서 열면 — 고를 구역이 없어 ‘옮기기’ 흐림 · 가는 곳 ‘다른 구역을 골라 주세요’', st['tabs'][2] == '*한 구역 탭' and st['secs'] == ['!혼자'] and not st['ok'] and '다른 구역을 골라 주세요' in W(f"document.querySelector('{D} .dpk-to').textContent"), st)
    page.keyboard.press('Enter'); page.wait_for_timeout(300)
    check('그때 Enter로는 닫히지 않음', W(f"!!document.querySelector('{D}')"))
    page.click(f'{D} .vb-mvtabs [data-tab="{TA}"]'); page.wait_for_timeout(250)
    check('다른 탭을 고르면 ‘옮기기’가 켜짐', W(STATE)['ok'] and W(STATE)['secs'][0] == '*기본')
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    check('Esc → 옮기지 않고 닫힘', not W(f"!!document.querySelector('{D}')") and W("S.items.wtx.zone") == ZE)
    # 그룹 — 안의 것도 함께
    W("void Groups.moveBox('gG0000000001')"); page.wait_for_timeout(600)
    st = W(STATE)
    check('그룹 메뉴 길(옮기기 창) — ‘‘남주 쪽’ 그룹 옮기기’ · 지금 있는 곳 = 나중에 볼 것 · 처음 고른 곳 = 기본', st['title'] == '‘남주 쪽’ 그룹 옮기기' and st['secs'] == ['*기본', '!나중에 볼 것'], st)
    page.click(f'{D} .vb-mvtabs [data-tab="tB0000000001"]'); page.wait_for_timeout(250)
    page.click(f'{D} .dlg-ft .ibtn.primary'); page.wait_for_timeout(700)
    st = W(f"[S.groups.gG0000000001.zone, S.items['{v1}'].zone, S.items['{v2}'].zone, S.groups.gG0000000001.y >= 32]")
    check('옮기기 → 그룹 · 안의 것 모두 ‘고백 장면’', st == [ZC, ZC, ZC, True], st)
    check('알림 — 그룹 → 장면 자료 › 고백 장면의 빈 자리로 — 안의 2개도 함께', '그룹 → 장면 자료 › 고백 장면의 빈 자리로 — 안의 2개도 함께' in toast(), toast())
    page.click('#toast .tact:has-text("가서 보기")'); page.wait_for_timeout(900)
    check('가서 보기 → 그 탭 · 그 상자 반짝', W("[UI.tab, !!document.querySelector('#st-inner .frame[data-fid=\"gG0000000001\"].flash')]") == ['tB0000000001', True])
    # 메뉴 — 그룹 · 전체 카드 · 레이어 창 줄
    page.click(FR('gG0000000001') + ' > .fhead .fname', button='right'); page.wait_for_timeout(300)
    check('그룹 메뉴에 ‘다른 구역으로…’', menu_has('다른 구역으로…')); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    W("UI.view = 'all'; saveUI(); App.render()"); page.wait_for_timeout(900)
    page.click(f'#st-inner .vb-card[data-card="{v0}"]', button='right'); page.wait_for_timeout(300)
    check('전체 보기 카드 메뉴에 ‘다른 구역으로…’', menu_has('다른 구역으로…')); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    W("UI.view = 'tab'; UI.tab = '" + TA + "'; saveUI(); App.render()"); page.wait_for_timeout(800)
    W(f"Canvas.setZone('{ZA}'); Layers.open(true)"); page.wait_for_timeout(500)
    page.click(f'#wbl .wbl-r[data-id="{v0}"] .nm', button='right'); page.wait_for_timeout(300)
    check('레이어 창 줄 메뉴에도 ‘다른 구역으로…’', menu_has('다른 구역으로…')); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    W("Layers.open(false)")

    # ④ 새로고침 뒤에도 그대로
    page.wait_for_timeout(1200); page.reload(); page.wait_for_timeout(1800)
    st = W(f"[S.items['{v0}'].zone, S.groups.gG0000000001.zone, S.items['{v2}'].zone, JSON.stringify(S.items.wtx.deco), !!(S.items.wtx.styles && S.items.wtx.styles.tpl)]")
    check('새로고침 — 옮긴 자리 · 글 위젯 꾸밈 · 스타일 그대로', st == [ZA, ZC, ZC, '{"bg":"lined","opa":30,"gap":50}', True], st)
    W(f"UI.tab = 'tE0000000001'; UI.view = 'tab'; saveUI(); App.render()"); page.wait_for_timeout(1500)
    st = W(f"[document.querySelector('{BB}').classList.contains('lined'), !!document.querySelector('{BB}').style.getPropertyValue('--p-sz')]")
    check('새로고침 — 판의 글 위젯도 줄 내지 · 문서 스타일', st == [True, True], st)

    check('콘솔 오류 없음', not [e for e in errs if 'error' in e.lower()], errs)
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
sys.exit(0 if ok else 1)
