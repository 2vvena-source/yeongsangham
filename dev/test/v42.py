# v4.2 시험 — 텍스트(작가 12/9 14:32 ‘텍스트(및 서식)만 있는 위젯 — 문서 · 메모와 다름, 그냥 텍스트만 · 영상함 · 스크랩존 둘 다’ · 15:03 ‘(나) 방식 + 스케일 조절하는 바’ · 만드는 길 ‘＋ 위젯 › 텍스트’ · 빈 곳 우클릭)
#   ① ＋ 위젯 › 텍스트 — 글 문서(bare · ts 1 · 폭 240) · 바로 편집기 · 테 · 머리줄 · 바탕 없음 · 되돌리기 한 번
#   ② 서식(# 제목) · 바깥을 누르면 저장 · 높이를 적어 둠 · ③ 한 번 누르면 고름(고치지 않음) · 점선 테 + 모서리 · 오른쪽 막대
#   ④ 글을 끌면 옮김 · ⑤ 두 번 누르면 고침(손잡이 숨김) · ⑥ 모서리 = 글자째 배율(되돌리기) · ⑦ 오른쪽 막대 = 폭만
#   ⑧ 우클릭 메뉴(고치기 · 크기 처음대로 — 이름 바꾸기 · 창으로 크게 쓰기 없음) · ⑨ 빈 곳 우클릭 ‘여기에 텍스트’ · 그룹 안쪽 빈 곳 ‘여기에 텍스트’
#   ⑩ 레이어 창 줄(첫 줄 · 텍스트 그림) · 미리보기 칸(글 줄) · ⑪ 복사해 붙이기(본문 · 배율 그대로) · ⑫ 스크랩존 · ⑬ 글 위젯은 그대로 · ⑭ 새로고침 · 오류 없음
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
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1000, scale=1)
    W = page.evaluate
    WB = lambda wid: f'#st-inner .wbw[data-wb="{wid}"]'
    R = lambda s: W(f"(() => {{ const e = document.querySelector({json.dumps(s)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }})()")
    def menu(label): page.click(f'body > .menu button:has-text("{label}")'); page.wait_for_timeout(600)
    mitems = lambda: W("[...document.querySelectorAll('body > .menu button')].map(b => b.querySelector('span').textContent.trim())")
    page.goto(URL); page.wait_for_timeout(1400)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(800)
    W("Undo.stack.length = 0; Undo.redo.length = 0")

    # ① ＋ 위젯 › 텍스트
    page.click('#wbadd'); page.wait_for_timeout(300)
    check('＋ 위젯 메뉴 — ‘텍스트’가 글 위젯 위(v4.2.1 작가 16:14)', mitems()[:2] == ['텍스트', '글 위젯'], mitems())
    menu('텍스트'); page.wait_for_timeout(900)
    tid = W("(Object.values(S.items).find(i => i.kind === 'text' && i.bare) || {}).id")
    T = W(f"S.items['{tid}']") if tid else None
    check('텍스트 = 글 문서(bare · ts 1 · 폭 240)', bool(T) and T['kind'] == 'text' and T.get('bare') is True and T.get('ts') == 1 and T['w'] == 240, T)
    check('바로 편집기(커서가 글 칸)', W(f"[Docs.textLive === '{tid}', document.activeElement.classList.contains('bt')]") == [True, True])
    check('되돌리기 칸 하나(‘텍스트 더하기’)', W("Undo.stack.map(e => e.label)") == ['텍스트 더하기'], W("Undo.stack.map(e => e.label)"))
    st = W(f"""(() => {{ const e = document.querySelector('{WB(tid)}'), cs = getComputedStyle(e), h = e.querySelector('.wbw-h'); return [e.classList.contains('vb-bare'), cs.backgroundColor, cs.boxShadow, [...h.children].every(c => getComputedStyle(c).display === 'none')]; }})()""")
    check('테 · 머리줄 · 바탕 없음(머리줄 안의 것은 다 숨김)', st[0] and st[1] in ('rgba(0, 0, 0, 0)', 'transparent') and st[2] == 'none' and st[3], st)

    # ② 서식 · 저장 · 높이
    page.keyboard.type('# 3막 구조 정리'); page.keyboard.press('Enter'); page.keyboard.type('1막 일상과 균열 · 2막 시련'); page.wait_for_timeout(300)
    page.mouse.click(1250, 900); page.wait_for_timeout(1300)
    st = W(f"(() => {{ const w = S.items['{tid}'], e = document.querySelector('{WB(tid)}'); return [Docs.textLive, w.body.split('\\n')[0], !!w.at, !!e.querySelector('.wbw-ed.edoc .blk.k-h1'), Math.abs(w.h - e.offsetHeight) <= 2, w.h > 50]; }})()")
    check('바깥을 누르면 저장 → 읽기만(제목 서식) · 높이를 적어 둠', st == [None, '3막 구조 정리', True, True, True, True], st)
    fs = W(f"parseFloat(getComputedStyle(document.querySelector('{WB(tid)} .blk.k-h1 .bt')).fontSize)")
    check('글자 크기 — 제목 30px(배율 1)', abs(fs - 30) < 0.6, fs)

    # ③ 한 번 누르면 고름(고치지 않음)
    r = R(WB(tid))
    page.mouse.click(r[0] + 40, r[1] + 20); page.wait_for_timeout(500)
    st = W(f"[Canvas.V.sel === '{tid}', Docs.textLive, getComputedStyle(document.querySelector('{WB(tid)} .wbw-rz')).opacity, getComputedStyle(document.querySelector('{WB(tid)} .vb-wz')).opacity, getComputedStyle(document.querySelector('{WB(tid)}')).outlineStyle]")
    check('한 번 누르면 고름 — 고치지 않음 · 점선 테 + 모서리 · 오른쪽 막대', st == [True, None, '1', '1', 'dashed'], st)

    # ④ 글을 끌면 옮김
    x0 = W(f"S.items['{tid}'].x"); u0 = W("Undo.stack.length")
    page.mouse.move(r[0] + 60, r[1] + 22); page.mouse.down(); page.mouse.move(r[0] + 90, r[1] + 40, steps=4); page.mouse.move(r[0] + 160, r[1] + 70, steps=8); page.mouse.up(); page.wait_for_timeout(600)
    check('글을 끌면 옮김(되돌리기 한 번 · 고치지 않음)', W(f"S.items['{tid}'].x") > x0 + 60 and W("Undo.stack.length") == u0 + 1 and W("Docs.textLive") is None, [x0, W(f"S.items['{tid}'].x")])

    # ⑤ 두 번 누르면 고침
    r = R(WB(tid))
    page.mouse.dblclick(r[0] + 30, r[1] + r[3] - 14); page.wait_for_timeout(1200)
    st = W(f"[Docs.textLive === '{tid}', !!document.activeElement.closest('{WB(tid)}'), getComputedStyle(document.querySelector('{WB(tid)} .wbw-rz')).opacity, getComputedStyle(document.querySelector('{WB(tid)} > .wbw-h')).display]")
    check('두 번 누르면 그 자리에서 고침 — 손잡이 숨김 · 덮개 걷힘', st == [True, True, '0', 'none'], st)
    page.keyboard.press('End'); page.keyboard.type(' · 3막 선택'); page.wait_for_timeout(200)
    page.mouse.click(1250, 900); page.wait_for_timeout(1200)
    check('고친 글 저장', W(f"S.items['{tid}'].body.split('\\n')[1]") == '1막 일상과 균열 · 2막 시련 · 3막 선택', W(f"S.items['{tid}'].body"))

    # ⑥ 모서리 = 글자째 배율
    W(f"Canvas.select('{tid}')"); page.wait_for_timeout(200)
    w0, h0 = W(f"[S.items['{tid}'].w, S.items['{tid}'].h]"); u0 = W("Undo.stack.length")
    z = R(WB(tid) + ' .wbw-rz')
    page.mouse.move(z[0] + 6, z[1] + 6); page.mouse.down(); page.mouse.move(z[0] + 40, z[1] + 30, steps=4); page.mouse.move(z[0] + 126, z[1] + 66, steps=10); page.mouse.up(); page.wait_for_timeout(600)
    T = W(f"S.items['{tid}']")
    k = T['ts']
    check('모서리를 끌면 글자째 커짐(배율 · 폭 · 높이가 같은 비율)', k > 1.3 and abs(T['w'] / w0 - k) < 0.05 and abs(T['h'] / h0 - k) < 0.12 and W("Undo.stack.length") == u0 + 1 and W("Undo.stack[Undo.stack.length - 1].label") == '텍스트 크기', [w0, h0, T['w'], T['h'], k])
    fs2 = W(f"parseFloat(getComputedStyle(document.querySelector('{WB(tid)} .blk.k-h1 .bt')).fontSize)")
    check('제목 글자도 같은 배율로(30px × ts)', abs(fs2 - 30 * k) < 1, [fs2, 30 * k])
    W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 → 배율 1 · 폭 그대로', W(f"[S.items['{tid}'].ts, S.items['{tid}'].w]") == [1, w0])
    W("redo()"); page.wait_for_timeout(500)

    # ⑦ 오른쪽 막대 = 폭만
    W(f"Canvas.select('{tid}')"); page.wait_for_timeout(200)
    T0 = W(f"S.items['{tid}']")
    q = R(WB(tid) + ' .vb-wz')
    page.mouse.move(q[0] + 3, q[1] + 11); page.mouse.down(); page.mouse.move(q[0] - 20, q[1] + 11, steps=3); page.mouse.move(q[0] - 140, q[1] + 11, steps=8); page.mouse.up(); page.wait_for_timeout(600)
    T1 = W(f"S.items['{tid}']")
    check('오른쪽 막대를 끌면 폭만(배율 그대로 · 8px 눈금 · 줄이 바뀌어 높이도)', T1['ts'] == T0['ts'] and T1['w'] < T0['w'] - 100 and T1['w'] % 8 == 0 and T1['h'] > T0['h'] and W("Undo.stack[Undo.stack.length - 1].label") == '텍스트 폭', [T0['w'], T1['w'], T0['h'], T1['h']])

    # ⑧ 우클릭 메뉴
    r = R(WB(tid))
    page.mouse.click(r[0] + 20, r[1] + 16, button='right'); page.wait_for_timeout(300)
    ml = mitems()
    check('우클릭 메뉴 — 잘라내기 · 복사 · 고치기 · 크기 처음대로(이름 바꾸기 · 창으로 크게 쓰기 없음)', ml[:4] == ['잘라내기', '복사', '고치기', '크기 처음대로'] and '이름 바꾸기' not in ml and '창으로 크게 쓰기' not in ml, ml)
    menu('크기 처음대로')
    check('크기 처음대로 → 배율 1(폭도 그 비율로)', W(f"S.items['{tid}'].ts") == 1 and abs(W(f"S.items['{tid}'].w") - T1['w'] / T1['ts']) <= 2, W(f"[S.items['{tid}'].ts, S.items['{tid}'].w]"))
    page.mouse.click(r[0] + 20, r[1] + 16, button='right'); page.wait_for_timeout(300)
    check('배율 1이면 ‘크기 처음대로’ 없음', '크기 처음대로' not in mitems(), mitems())
    menu('고치기'); page.wait_for_timeout(900)
    check('메뉴 ‘고치기’ → 편집기', W(f"Docs.textLive === '{tid}'"))
    page.mouse.click(1250, 900); page.wait_for_timeout(900)

    # ⑨ 빈 곳 우클릭 ‘여기에 텍스트’ · 그룹 안쪽 빈 곳
    band = R('#st-inner .secband')
    n0 = W("Object.values(S.items).filter(i => i.bare).length")
    pt = W("(() => { const b = document.querySelector('#st-inner .secband'), r = b.getBoundingClientRect(); for (let y = r.bottom - 30; y > r.top + 40; y -= 24) for (let x = r.left + 60; x < r.right - 60; x += 40) if (document.elementFromPoint(x, y) === b) return [x, y, y - r.top - b.clientTop]; return null; })()")
    page.mouse.click(pt[0], pt[1], button='right'); page.wait_for_timeout(300)
    ml = mitems()
    check('빈 곳 우클릭 메뉴 — ‘여기에 텍스트’(글 위젯 위)', '여기에 텍스트' in ml and ml.index('여기에 텍스트') < ml.index('여기에 글 위젯'), ml)
    menu('여기에 텍스트'); page.wait_for_timeout(900)
    t2 = W(f"(Object.values(S.items).filter(i => i.bare && i.id !== '{tid}')[0] || {{}}).id")
    T2 = W(f"S.items['{t2}']") if t2 else {}
    check('누른 자리 근처에 새 텍스트 · 바로 씀', W("Object.values(S.items).filter(i => i.bare).length") == n0 + 1 and abs(T2.get('y', 0) - (pt[2] - 16)) < 24 and W(f"Docs.textLive === '{t2}'"), [T2, pt])
    page.keyboard.type('엔딩 후보'); page.mouse.click(1250, 900); page.wait_for_timeout(900)
    W("void Groups.create(Canvas.curZone().id, { x: 700, y: 120 })"); page.wait_for_timeout(400)
    if W("!!document.querySelector('.backdrop')"): page.click('.dlg .dlg-ft .ibtn.primary'); page.wait_for_timeout(700)
    gid = W("(Object.values(S.groups)[0] || {}).id")
    gb = R(f'#st-inner .frame[data-fid="{gid}"]') if gid else None
    if gb:
        page.mouse.click(gb[0] + gb[2] - 40, gb[1] + gb[3] - 30, button='right'); page.wait_for_timeout(300)
        ml = mitems()
        check('그룹 안쪽 빈 곳 우클릭 — ‘여기에 텍스트’', '여기에 텍스트' in ml, ml)
        if '여기에 텍스트' in ml:
            menu('여기에 텍스트'); page.wait_for_timeout(900)
            t3 = W(f"(Object.values(S.items).find(i => i.bare && i.group === '{gid}') || {{}}).id")
            check('그룹 안에 텍스트(그 그룹 · 바로 씀)', bool(t3) and W(f"Docs.textLive === '{t3}'"), t3)
            page.keyboard.type('묶음 메모'); page.mouse.click(1250, 900); page.wait_for_timeout(900)
        else: page.keyboard.press('Escape')
    else:
        check('그룹 만들기', False, 'no group')

    # ⑩ 레이어 창 · 미리보기 칸
    W("Layers.open(true)"); page.wait_for_timeout(500)
    st = W(f"(() => {{ const r = document.querySelector('#wbl .wbl-r[data-id=\"{tid}\"]'); return r ? [r.querySelector('.nm').textContent, !!r.querySelector('.kd svg path[d^=\"M8.5 9V8\"]')] : null; }})()")
    check('레이어 창 줄 — 이름 = 첫 줄 · 텍스트 그림', st == ['3막 구조 정리', True], st)
    W("Layers.open(false)")
    page.click('#pvbtn'); page.wait_for_timeout(600)
    check('미리보기 칸 — 텍스트는 테 없이 글 줄(line.tx)', W("document.querySelectorAll('.wbpv .pv line.tx').length") >= 2, W("document.querySelectorAll('.wbpv .pv line.tx').length"))
    page.click('#pvbtn'); page.wait_for_timeout(300)

    # ⑪ 복사해 붙이기
    W(f"(() => {{ const w = S.items['{tid}']; tx(null, put => put('items', w.id, Object.assign({{}}, w, {{ ts: 1.5, w: Math.round(w.w * 1.5) }})), {{ quiet: true }}); }})()"); page.wait_for_timeout(300)
    W(f"Clip.take('copy', 'w', '{tid}')"); page.wait_for_timeout(200)
    W("Clip.pasteHere(null)"); page.wait_for_timeout(1200)
    cp = W(f"(Object.values(S.items).find(i => i.bare && i.id !== '{tid}' && (i.body || '').startsWith('3막')) || {{}}).id")
    st = W(f"""(async () => {{ const c = S.items['{cp}']; if (!c) return null; const bb = await Docs.body(c.id); return [c.bare, c.ts, c.w === S.items['{tid}'].w, !!c.at, !!bb && bb.blocks.some(x => x.type === 'h1')]; }})()""") if cp else None
    check('복사해 붙이면 새 텍스트(테 없음 · 배율 · 폭 · 본문 서식 그대로)', st == [True, 1.5, True, True, True], st)
    W("Clip.cancel(true)")

    # ⑫ 스크랩존
    W("App.setSpace('scrap')"); page.wait_for_timeout(700)
    page.click('#wbadd'); page.wait_for_timeout(300)
    ml = mitems()
    check('스크랩존 ＋ 위젯 메뉴에도 ‘텍스트’(글 위젯(메모) 위)', '텍스트' in ml and ml.index('텍스트') + 1 == ml.index('글 위젯(메모)'), ml)
    menu('텍스트'); page.wait_for_timeout(900)
    ts_ = W("(Object.values(S.items).find(i => i.bare && M.itemSpace(i) === 'scrap') || {}).id")
    check('스크랩존에 텍스트 · 바로 씀', bool(ts_) and W(f"Docs.textLive === '{ts_}'"), ts_)
    page.keyboard.type('스크랩 텍스트'); page.mouse.click(1250, 900); page.wait_for_timeout(900)
    check('스크랩존 텍스트 저장 · 테 없음', W(f"S.items['{ts_}'].body") == '스크랩 텍스트' and W(f"document.querySelector('{WB(ts_)}').classList.contains('vb-bare')"))
    W("App.setSpace('video')"); page.wait_for_timeout(700)

    # ⑬ 글 위젯은 그대로
    gw = W("Canvas.addText(Canvas.curZone().id)"); page.wait_for_timeout(1200)
    st = W(f"(() => {{ const e = document.querySelector('{WB(gw)}'); return [!!S.items['{gw}'].bare, e.classList.contains('vb-bare'), getComputedStyle(e.querySelector('.wbw-t')).display !== 'none', S.items['{gw}'].w]; }})()")
    check('글 위젯은 예전 그대로(머리줄 · 300)', st == [False, False, True, 300], st)
    page.mouse.click(1250, 900); page.wait_for_timeout(700)

    # ⑭ 새로고침
    page.reload(); page.wait_for_timeout(2600)
    st = W(f"(() => {{ const e = document.querySelector('{WB(tid)}'); const h = e && e.querySelector('.wbw-ed'); return e ? [e.classList.contains('vb-bare'), e.style.getPropertyValue('--ts'), !!h.querySelector('.blk.k-h1'), h.querySelector('.blk.k-h1 .bt').textContent] : null; }})()")
    check('새로고침 뒤 — 테 없음 · 배율 · 서식 그대로', st == [True, '1.5', True, '3막 구조 정리'], st)
    check('오류 없음', not errs, errs)
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
sys.exit(0 if ok else 1)
