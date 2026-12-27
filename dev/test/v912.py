# v9.12 시험 — 책 다듬기 1단계: 반쪽 폭(끌어 놓기 표시 고침 · 남은 자리 채우기 · 무늬 칸)
#   작가 12/25 ‘반쪽 폭 적용한 곳에 남은 공간을 꾸미는(다른 요소로 채우든 뭘 하든) 방법도 생각해 주세요. 갖다 둘 때의 미리보기(드래그&드랍)가 렉 걸린 것처럼 무수히 많이 이동 — 오류 같은데 확인 바랍니다’
#   12/26 ‘안 급하니까 차근차근 하나씩 · 검수는 몰아서 하게 하지 말 것’ → 한 단계만.
#   ① 끌기 — 놓일 자리 표시는 겹쳐 그림(쪽의 짜임 밖): 나란한 반쪽 둘 위에서 손을 흔들어도 표시 · 조각이 제자리 · 손을 따라오는 이름표 · 줄 위 / 아래 · 반쪽끼리는 세로 막대 · 제자리에 놓으면 아무 일 없음
#      틀 조각은 옆 쪽으로 못 감(표시 없음) · 쪽 밖에서 놓으면 제자리 · 자유 조각은 옆 쪽으로
#   ② 남은 자리 — 혼자 선 반쪽 옆에 자리 표시(편집에서만 · 보기의 짜임은 그대로) · ＋ → 넣기 창 → 반쪽으로 나란히 · 끌어다 놓으면 반쪽이 됨 · 도장을 고르면 ‘비움’ 칸 위 한가운데 · 좁은 화면에서는 숨김
#   ③ 무늬 칸 — 넣기 카드 · 무늬 여섯 · 색(먹색 · 포인트 · 옅게 · 직접 — 투명도) · 높이 넷 · 저장 꼴 · 나쁜 값은 기본으로 · 되돌리기 · 저장소가 거절한 쓰기 없음 · 콘솔 오류 없음
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'v99.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
ZL = "[...document.querySelectorAll('.dx-pg.l .zb')].map(e => e.dataset.zid)"
ZR = "[...document.querySelectorAll('.dx-pg.r .zb')].map(e => e.dataset.zid)"
E0 = "(w => { const b = window.__body(w); return b && b.ents && b.ents[0]; })"
RECT = "([s, id]) => { const e = [...document.querySelectorAll(`.dx-pg.${s} .zb`)].find(x => x.dataset.zid === id); const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }"
POS = "(ids) => ids.map(id => { const e = [...document.querySelectorAll('.dx-pg .zb')].find(x => x.dataset.zid === id); const r = e.getBoundingClientRect(); return Math.round(r.left) + ',' + Math.round(r.top); }).join('|')"
MARK = """() => { const o = document.querySelector('.zb-rest.over'); if (o) return 'rest:' + o.dataset.zrest; const l = document.querySelector('.zb-drop'); if (!l || !l.isConnected) return ''; const r = l.getBoundingClientRect(); return l.className.replace('zb-drop', '').trim() + ':' + l.closest('.zb-flow').dataset.zs + ':' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.width) + ',' + Math.round(r.height); }"""
HALF = "(id) => [...document.querySelectorAll('.dx-pg .zb')].find(x => x.dataset.zid === id).classList.contains('w-half')"
REL = "(ids) => { const f = document.querySelector('.dx-pg.l .zb-flow').getBoundingClientRect(); return ids.map(id => { const r = [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id).getBoundingClientRect(); return Math.round(r.left - f.left) + ',' + Math.round(r.top - f.top) + ',' + Math.round(r.width) + ',' + Math.round(r.height); }).join('|'); }"
RESTS = "[...document.querySelectorAll('.dx-pg.l .zb-rest')].filter(x => getComputedStyle(x).display !== 'none').map(x => x.dataset.zrest)"
def add(page, t, ms=450): page.click('.bk-zadd'); page.wait_for_timeout(350); page.click(f'.zl-pal button[data-t="{t}"]'); page.wait_for_timeout(ms)
def selz(page, side, zid, ms=250): page.evaluate("([s, id]) => { const e = [...document.querySelectorAll(`.dx-pg.${s} .zb`)].find(x => x.dataset.zid === id); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + 3, clientY: r.top + 3 })); }", [side, zid]); page.wait_for_timeout(ms)
def tool(page, a, ms=280): page.click(f'.zb.sel .zb-tools [data-zo="{a}"]'); page.wait_for_timeout(ms)
def unsel(page): page.evaluate("Zine.clear()"); page.wait_for_timeout(120)   # 고른 것 풀기(Esc는 고른 것이 없을 때 편집을 끄므로 쓰지 않음)
def grab(page, side, zid):   # 손잡이를 집어 조금 움직임(끌기 시작)
    selz(page, side, zid); g = page.locator('.zb.sel > .zb-grip').bounding_box()
    page.mouse.move(g['x'] + g['width'] / 2, g['y'] + g['height'] / 2); page.mouse.down(); page.mouse.move(g['x'] + 26, g['y'] + 14, steps=3); page.wait_for_timeout(40)
def bottom(page): page.evaluate("document.querySelector('.dx-pg.l').scrollTop = 99999"); page.wait_for_timeout(250)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1456, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP); W("Book.cfg.old = true")
    check('판 표시 = 지금 판(v9.12 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [9, 12], W("VERSION"))
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(600)
    z = W("Canvas.curZone().id"); w = W("(z) => Book.create(z, 'mag', { open: false, name: '시험 잡지' })", z); page.wait_for_timeout(500)
    W("(w) => Book.open(w)", w); page.wait_for_timeout(700); page.click('.bk-fillsmp'); page.wait_for_timeout(700)
    page.click('.bk-zed'); page.wait_for_timeout(500)

    # ---------- ① 끌기 — 표시가 쪽의 짜임을 건드리지 않음 ----------
    ids = []
    for i in range(3):
        selz(page, 'l', 'f:say'); add(page, 'note'); ids.append(W("document.querySelector('.zb.sel').dataset.zid"))
    n1, n2, n3 = ids   # 차례(위 → 아래): n3 · n2 · n1 (뽑은 문장 아래에 차례로 끼워 넣음)
    for i in (n1, n2): selz(page, 'l', i); tool(page, 'half')
    unsel(page); bottom(page)
    rl, rr, rf = W(RECT, ['l', n2]), W(RECT, ['l', n1]), W(RECT, ['l', n3])
    check('① 준비 — 반쪽 둘이 나란히(같은 높이 · 왼쪽 n2 · 오른쪽 n1) · 그 위에 온폭 n3 · 남은 자리 없음', W(ZL)[-3:] == [n3, n2, n1] and rl[1] == rr[1] and rl[0] < rr[0] and rf[1] < rl[1] and W(RESTS) == [], [rl, rr, rf])
    grab(page, 'l', n3); tx, ty = rr[0] + rr[2] / 2, rr[1] + 8
    page.mouse.move(tx, ty, steps=6); page.wait_for_timeout(60); seen, pos = set(), set()
    for k in range(16):
        page.mouse.move(tx + (k % 2), ty + (k % 3) - 1); page.wait_for_timeout(25); seen.add(W(MARK)); pos.add(W(POS, ids))
    check('① 온폭 조각을 나란한 반쪽 위에서 흔들어도 — 놓일 자리 표시는 한 자리 · 조각은 모두 제자리(전에는 움직일 때마다 뒤바뀜)', len(seen) == 1 and len(pos) == 1 and list(seen)[0].startswith('h:L:'), [seen, len(pos)])
    check('① 표시는 쪽의 짜임 밖(겹쳐 그림) · 줄 위(반쪽 둘의 위)에 온폭 가로줄', W("(() => { const l = document.querySelector('.zb-drop'), c = getComputedStyle(l); return c.position === 'absolute' && c.pointerEvents === 'none'; })()") and abs(int(list(seen)[0].split(':')[2].split(',')[1]) - (rl[1] - 9)) <= 6 and int(list(seen)[0].split(',')[2]) > rl[2] * 1.8, seen)
    check('① 끄는 동안 — 손을 따라오는 이름표(붙임쪽지) · 끄는 조각은 흐리게 · 다른 조각의 손잡이 · ＋는 뜨지 않음', W("(() => { const g = document.querySelector('.zb-ghost'); return !!g && g.textContent.trim() === '붙임쪽지' && document.body.classList.contains('vb-dragging') && document.querySelectorAll('.zb.drag').length === 1; })()") and W("(id) => { const e = [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id); return getComputedStyle(e.querySelector(':scope > .zb-ins')).display; }", n1) == 'none')
    page.mouse.move(rr[0] + rr[2] / 2, rr[1] + rr[3] - 4, steps=4); page.wait_for_timeout(60); m2 = W(MARK)
    check('① 줄의 아래쪽 절반으로 가면 — 그 줄 아래 가로줄', m2.startswith('h:L:') and int(m2.split(':')[2].split(',')[1]) > rr[1] + rr[3] - 2, m2)
    page.mouse.up(); page.wait_for_timeout(350); unsel(page); bottom(page)
    a2, b2 = W(RECT, ['l', n2]), W(RECT, ['l', n1])
    check('① 놓으면 그 자리로(반쪽 둘 아래) · 반쪽 둘은 그대로 나란히 · 이름표 · 표시가 사라짐', W(ZL)[-3:] == [n2, n1, n3] and a2[1] == b2[1] and W("!document.querySelector('.zb-ghost') && !document.querySelector('.zb-drop') && !document.body.classList.contains('vb-dragging') && !document.querySelector('.zb.drag')"), W(ZL)[-3:])
    W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); z0 = json.dumps(W(E0, w)['z'], ensure_ascii=False)
    # 제자리에 놓기 — 아무 일도 없음
    grab(page, 'l', n3); r3 = W(RECT, ['l', n3]); page.mouse.move(r3[0] + r3[2] / 2, r3[1] + 6, steps=4); page.wait_for_timeout(60); page.mouse.up(); page.wait_for_timeout(350)
    W("(w) => Book.flush(w)", w); page.wait_for_timeout(300)
    check('① 제 자리 바로 위에 놓으면 차례 그대로 · 저장 꼴도 그대로', W(ZL)[-3:] == [n2, n1, n3] and json.dumps(W(E0, w)['z'], ensure_ascii=False) == z0)
    # 반쪽을 끌면 — 반쪽 옆 세로 막대
    unsel(page); bottom(page); a2, b2 = W(RECT, ['l', n2]), W(RECT, ['l', n1])
    grab(page, 'l', n1); page.mouse.move(a2[0] + a2[2] * .2, a2[1] + 10, steps=6); page.wait_for_timeout(70); mv = W(MARK)
    check('① 반쪽을 끌어 다른 반쪽의 왼쪽 절반 위로 — 그 왼쪽에 세로 막대(줄 높이만큼)', mv.startswith('v:L:') and int(mv.split(',')[2]) <= 4 and abs(int(mv.split(',')[3]) - a2[3]) <= 3 and int(mv.split(':')[2].split(',')[0]) < a2[0], mv)
    page.mouse.up(); page.wait_for_timeout(350); unsel(page); bottom(page)
    check('① 놓으면 반쪽끼리 자리가 바뀜(n1 · n2) · 여전히 나란히', W(ZL)[-3:] == [n1, n2, n3] and W(RECT, ['l', n1])[1] == W(RECT, ['l', n2])[1] and W(RECT, ['l', n1])[0] < W(RECT, ['l', n2])[0], W(ZL)[-3:])
    # 틀 조각은 옆 쪽으로 못 감 · 쪽 밖
    grab(page, 'l', 'f:mean'); rp = page.locator('.dx-pg.r').bounding_box(); page.mouse.move(rp['x'] + rp['width'] / 2, rp['y'] + 200, steps=6); page.wait_for_timeout(70); mo = W(MARK)
    page.mouse.up(); page.wait_for_timeout(300)
    check('① 틀 조각을 옆 쪽 위로 — 표시 없음 · 놓아도 제자리', mo == '' and W(ZL)[:4] == ['@top', 'f:mean', 'f:body2', 'f:say'] and 'f:mean' not in W(ZR), mo)
    unsel(page); bottom(page); grab(page, 'l', n3); page.mouse.move(700, 40, steps=6); page.wait_for_timeout(70); mo2 = W(MARK); page.mouse.up(); page.wait_for_timeout(300)
    check('① 쪽 밖(윗줄)에서 놓으면 — 표시 없음 · 제자리', mo2 == '' and W(ZL)[-3:] == [n1, n2, n3], mo2)
    unsel(page); bottom(page); grab(page, 'l', n3); pr = W(RECT, ['r', '@t']); page.mouse.move(pr[0] + 60, pr[1] + 4, steps=8); page.wait_for_timeout(70); mr = W(MARK); page.mouse.up(); page.wait_for_timeout(400)
    check('① 넣은 조각은 옆 쪽으로 — 오른쪽 쪽에 가로줄 → 놓으면 그 자리(한 줄 위)', mr.startswith('h:R:') and W(ZR)[W(ZR).index('@t') - 1] == n3 and n3 not in W(ZL), [mr, W(ZR)])
    page.keyboard.press('Control+z'); page.wait_for_timeout(450)
    check('① Ctrl+Z — 옮기기 전으로', W(ZL)[-3:] == [n1, n2, n3] and n3 not in W(ZR), W(ZL)[-3:])

    # ---------- ② 남은 자리 ----------
    unsel(page); selz(page, 'l', n2); tool(page, 'half'); unsel(page); bottom(page)   # n2를 온폭으로 — n1이 혼자 선 반쪽
    r1 = W(RECT, ['l', n1]); rs = page.locator('.dx-pg.l .zb-rest').first.bounding_box()
    check('② 혼자 선 반쪽 옆에 남은 자리 표시(같은 줄 · 오른쪽 · 같은 높이) · ＋ 단추', W(RESTS) == [n1] and abs(rs['y'] - r1[1]) <= 2 and rs['x'] > r1[0] + r1[2] and abs(rs['height'] - r1[3]) <= 2 and W("!!document.querySelector('.dx-pg.l .zb-rest .zb-restadd')"), [r1, rs])
    lay_e = W(REL, ids); page.click('.bk-zend'); page.wait_for_timeout(450); bottom(page)
    check('② 보기에서는 자리 표시가 안 보임 · 조각의 짜임(자리 · 크기)은 편집 때와 같음', W(RESTS) == [] and W(REL, ids) == lay_e, [W(REL, ids), lay_e])
    page.click('.bk-zed'); page.wait_for_timeout(450); bottom(page)
    page.click('.dx-pg.l .zb-restadd'); page.wait_for_timeout(450)
    check('② ＋ → 넣기 창(‘남은 자리에 무엇을 넣을까요’)', W("document.querySelector('.backdrop:last-of-type .dlg h3').textContent") == '남은 자리에 무엇을 넣을까요' and W("!!document.querySelector('.zl-pal button[data-t=\"fill\"]')"))
    page.click('.zl-pal button[data-t="note"]'); page.wait_for_timeout(500); n4 = W("document.querySelector('.zb.sel').dataset.zid"); unsel(page); bottom(page)
    check('② 고른 조각이 반쪽 폭으로 그 옆에 — 같은 줄 · 자리 표시 사라짐', W(HALF, n4) and W(ZL)[W(ZL).index(n1) + 1] == n4 and W(RECT, ['l', n4])[1] == W(RECT, ['l', n1])[1] and W(RECT, ['l', n4])[0] > W(RECT, ['l', n1])[0] and W(RESTS) == [], W(ZL)[-4:])
    page.click('.bk-zundo'); page.wait_for_timeout(450); unsel(page); bottom(page)   # 방금 넣은 쪽지에 커서가 있어 Ctrl+Z는 글자 되돌리기 — 띠의 [되돌리기]로
    check('② [되돌리기] — 넣은 조각이 빠지고 남은 자리가 다시', n4 not in W(ZL) and W(RESTS) == [n1])
    # 끌어다 놓기 — 온폭 조각이 반쪽이 되어 나란히
    rs = page.locator('.dx-pg.l .zb-rest').first.bounding_box(); grab(page, 'l', n3); page.mouse.move(rs['x'] + rs['width'] / 2, rs['y'] + rs['height'] / 2, steps=8); page.wait_for_timeout(70); mk = W(MARK)
    check('② 조각을 남은 자리 위로 끌면 — 그 칸이 켜짐(줄 표시는 없음)', mk == 'rest:' + n1 and W("!document.querySelector('.zb-drop')"), mk)
    page.mouse.up(); page.wait_for_timeout(400); unsel(page); bottom(page)
    check('② 놓으면 — 그 조각이 반쪽이 되어 나란히(n1 · n3) · 남은 자리 없음', W(HALF, n3) and W(ZL)[W(ZL).index(n1) + 1] == n3 and W(RECT, ['l', n3])[1] == W(RECT, ['l', n1])[1] and W(RESTS) == [], W(ZL)[-3:])
    W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); zz = W(E0, w)['z']
    check('② 저장 꼴 — 조각의 w:half만(자리 표시는 자료가 아님)', [x.get('w') for x in zz if x['id'] in (n1, n3)] == ['half', 'half'] and all(x['t'] in ('@', 'f', 'note') for x in zz), [(x['id'], x['t'], x.get('w')) for x in zz])
    # 도장으로 채우기 — n3을 다시 온폭으로
    selz(page, 'l', n3); tool(page, 'half'); unsel(page); bottom(page)
    page.click('.dx-pg.l .zb-restadd'); page.wait_for_timeout(450); page.click('.zl-pal button[data-t="~stk"]'); page.wait_for_timeout(500)
    page.click('.zs-tabs [data-kind="stamp"]'); page.wait_for_timeout(300); page.click('.zs-card[data-id="b:s-done"]'); page.wait_for_timeout(700)
    f1 = W("document.querySelector('.zb.sel').dataset.zid"); unsel(page); bottom(page); W("(w) => Book.flush(w)", w); page.wait_for_timeout(300)
    fb = [x for x in W(E0, w)['z'] if x['id'] == f1][0]
    check('② 남은 자리 ＋ → 도장 · 스티커 → 도장을 고르면 — 스티커만 올려 두는 빈 칸(무늬 ‘비움’ · 반쪽)이 옆에 서고 도장은 그 한가운데', fb['t'] == 'fill' and fb['k'] == 'none' and fb.get('w') == 'half' and len(fb['st']) == 1 and fb['st'][0]['s'] == 'b:s-done' and fb['st'][0]['x'] == .5 and fb['st'][0]['y'] == .5 and W(RECT, ['l', f1])[1] == W(RECT, ['l', n1])[1], fb)
    page.click('.bk-zend'); page.wait_for_timeout(450); bottom(page)
    check('② 보기에서도 도장이 보임(v9.13 — 빈 칸의 테두리는 켜 둔 대로 편집과 똑같이: 기본 켬 · 끄는 것은 v913.py)', W("(id) => { const e = [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id); return !!e.querySelector('.zs svg') && getComputedStyle(e.querySelector('.zf')).boxShadow !== 'none' && getComputedStyle(e.querySelector('.zf')).backgroundImage === 'none'; }", f1))
    page.click('.bk-zed'); page.wait_for_timeout(450)

    # ---------- ③ 무늬 칸 ----------
    selz(page, 'l', 'f:say'); add(page, 'fill'); f2 = W("document.querySelector('.zb.sel').dataset.zid")
    CLS = "(id) => [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id).className"
    check('③ 넣기 › 무늬 칸 — 점 무늬 · 옆에 맞춤 · 먹색 · 도구 줄(무늬 · 색 · 직접 고르기 · 높이 · 반쪽 폭 · 하나 더 · 지우기)', all(c in W(CLS, f2).split() for c in ['zb-fill', 'f-dots', 'h-a', 't-ink']) and W("getComputedStyle(document.querySelector('.zb.sel .zf')).backgroundImage") != 'none' and W("[...document.querySelectorAll('.zb.sel .zb-tools [data-zo]')].map(b => b.dataset.zo).join()") == 'fk,ftone,fcol,fh,half,dup,del', W(CLS, f2))
    ks = []
    for i in range(6): tool(page, 'fk'); ks.append([c for c in W(CLS, f2).split() if c.startswith('f-')][0])
    check('③ 무늬 — 누를 때마다 점 → 빗금 → 줄 → 모눈 → 민무늬 → 비움 → 점', ks == ['f-hatch', 'f-lines', 'f-grid', 'f-solid', 'f-none', 'f-dots'], ks)
    hs = []
    for i in range(4): tool(page, 'fh'); hs.append([c for c in W(CLS, f2).split() if c.startswith('h-')][0])
    ts = []
    for i in range(3): tool(page, 'ftone'); ts.append([c for c in W(CLS, f2).split() if c.startswith('t-')][0])
    check('③ 높이(낮게 → 보통 → 높게 → 옆에 맞춤) · 색(포인트 → 옅게 → 먹색)', hs == ['h-s', 'h-m', 'h-l', 'h-a'] and ts == ['t-acc', 't-dim', 't-ink'], [hs, ts])
    tool(page, 'fcol', 400)
    check('③ 색 직접 고르기 — 사이트의 색상 선택기(투명도 칸 있음)', W("!!document.querySelector('.pick .pk-hex') && !!document.querySelector('.pick .pk-pct')"))
    page.fill('.pick .pk-hex', '#B4523F80'); page.wait_for_timeout(200); page.click('.pick .pk-ok'); page.wait_for_timeout(450)
    W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); fb2 = [x for x in W(E0, w)['z'] if x['id'] == f2][0]
    check('③ 고른 색이 투명도까지 저장(#rrggbbaa) · 무늬에 그 색 · 단추 이름 ‘고른 색’', fb2.get('c', '').lower() == '#b4523f80' and W("(id) => { const e = [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id).querySelector('.zf'); return getComputedStyle(e).color; }", f2).replace(' ', '') in ('rgba(180,82,63,0.5)', 'rgba(180,82,63,0.502)') and W("document.querySelector('.zb.sel .zb-tools [data-zo=\"ftone\"]').textContent.trim()") == '고른 색', [fb2, W("(id) => getComputedStyle([...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id).querySelector('.zf')).color", f2)])
    tool(page, 'ftone'); W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); fb3 = [x for x in W(E0, w)['z'] if x['id'] == f2][0]
    check('③ 색 단추를 누르면 고른 색을 풀고 먹색으로', 'c' not in fb3 and fb3['tone'] == 'ink', fb3)
    # 무늬 칸 위에 스티커 — 한가운데
    page.click('.bk-zstk'); page.wait_for_timeout(500); page.click('.zs-tabs [data-kind="stamp"]'); page.wait_for_timeout(300); page.click('.zs-card[data-id="b:s-star"], .zs-card[data-id]:nth-of-type(2)'); page.wait_for_timeout(700)
    W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); fb4 = [x for x in W(E0, w)['z'] if x['id'] == f2][0]
    check('③ 무늬 칸을 고른 채 [스티커] → 그 칸 한가운데에 붙음', len(fb4.get('st', [])) == 1 and fb4['st'][0]['x'] == .5 and fb4['st'][0]['y'] == .5, fb4.get('st'))
    # 나쁜 값 — 저장소에서 온 것은 그릴 때 기본으로
    W("""async ([w, id]) => { const b = await Book.load(w), x = b.ents[0].z.find(q => q.id === id); x.k = '"><img src=x onerror=window.__x=1>'; x.h = 'zz'; x.tone = 'x y'; x.c = 'red;background:url(//e.x/a)'; Book.close(); await Book.flush(w); Book.open(w); }""", [w, f2]); page.wait_for_timeout(900)
    page.click('.bk-zed'); page.wait_for_timeout(450)
    check('③ 저장소의 나쁜 값은 기본으로 그림(점 · 옆에 맞춤 · 먹색 · 색 없음) — 태그 · 스타일이 끼어들지 않음', all(c in W(CLS, f2).split() for c in ['f-dots', 'h-a', 't-ink']) and W("(id) => { const e = [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id); return !e.querySelector('img') && !e.querySelector('.zf').getAttribute('style') && !window.__x; }", f2), W(CLS, f2))
    selz(page, 'l', f2); tool(page, 'dup'); f3 = W("document.querySelector('.zb.sel').dataset.zid"); page.keyboard.press('Delete'); page.wait_for_timeout(350)
    check('③ 하나 더 · Delete — 다른 조각과 같게', f3 != f2 and f3 not in W(ZL) and f2 in W(ZL))

    # ---------- 빈 쪽으로 끌기 ----------
    for zid in ['@plate', '@strip', '@t', 'f:body', 'f:use', '@foot']:
        if zid in W(ZR): selz(page, 'r', zid); tool(page, 'drop')
    unsel(page)
    check('준비 — 오른쪽 쪽의 틀 조각을 모두 빼면 빈 쪽(‘첫 조각’ 칸)', W(ZR) == [] and W("getComputedStyle(document.querySelector('.dx-pg.r .zb-top')).height") == '110px', W(ZR))
    grab(page, 'l', n2); tp = page.locator('.dx-pg.r .zb-top').bounding_box(); page.mouse.move(tp['x'] + tp['width'] / 2, tp['y'] + tp['height'] / 2, steps=8); page.wait_for_timeout(70)
    ov = W("(() => { const t = document.querySelector('.dx-pg.r .zb-top'); return [t.classList.contains('over'), getComputedStyle(t).height, !!document.querySelector('.zb-drop')]; })()")
    page.mouse.up(); page.wait_for_timeout(400)
    check('빈 쪽 위로 끌면 — ‘첫 조각’ 칸이 켜짐(모양은 그대로 · 줄 표시 없음) → 놓으면 그 쪽의 첫 조각', ov == [True, '110px', False] and W(ZR) == [n2] and n2 not in W(ZL), [ov, W(ZR)])
    page.click('.bk-zundo'); page.wait_for_timeout(450)
    check('[되돌리기] — 옮기기 전으로', W(ZR) == [] and n2 in W(ZL))
    unsel(page)

    # ---------- 좁은 화면 ----------
    unsel(page); selz(page, 'l', f1); tool(page, 'half'); unsel(page)   # f1을 온폭으로 → n1이 혼자 선 반쪽
    check('준비 — 넓은 화면에서 남은 자리 하나', W(RESTS) == [n1], W(RESTS))
    page.set_viewport_size({'width': 420, 'height': 820}); page.wait_for_timeout(500)
    check('좁은 화면 — 반쪽은 온폭 · 남은 자리 표시는 숨김 · 옆으로 넘치지 않음', W(RESTS) == [] and W("document.documentElement.scrollWidth <= innerWidth + 1") and W("(id) => { const p = document.querySelector('.dx-pg.l'), e = [...p.querySelectorAll('.zb')].find(x => x.dataset.zid === id); return e.getBoundingClientRect().width > p.clientWidth * .7 - 40; }", n1))
    page.set_viewport_size({'width': 1456, 'height': 900}); page.wait_for_timeout(300)
    W("Book.close()"); page.wait_for_timeout(300)
    check('저장소가 거절한 쓰기 없음(배열 안의 배열 — 진짜 저장소는 받지 않음)', not W("window.__fbNested || null"), W("window.__fbNested || null"))
    check('콘솔 오류 없음', not errs, errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
