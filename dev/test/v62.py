# v6.2 시험 — 네모로 고르기 · 여러 개 고르기 · 포인트 색(작가 12/13 12:01 ‘윈도우 바탕화면의 드래그 효과로 다중선택 · Shift · Ctrl+선택 등 캔버스에서 자주 쓰이는 기능’ · 12:02 ‘스킬트리 앱처럼 드래그 색은 포인트 색상으로’)
#   본앱(작업실 견본 · 작법 스킬북 v1.74) stage.js 네모로 고르기(v0.24) · 함께 옮기기 · 프레임으로 묶기(v0.30) · 설정 › 포인트 색 A · B · C 그대로
#   ① 네모로 고르기: 빈 곳에서 끌면 포인트 색 네모 · 걸친 위젯이 골라짐(포인트 색 테) · 아래 막대 · 알림 · 빈 곳 누르기로 풀림 · 안 걸리면 막대 없음 · Shift+네모 = 더함 · 그룹 상자 안 빈 곳에서도 · 끝에 닿으면 판이 굴러감
#   ② Shift · Ctrl+누르기: 먼저 눌러 둔 위젯도 함께 · 다시 누르면 빠짐 · 고른 것을 그냥 누르면 그것 하나만 · 레이어 창 줄도(Ctrl = 하나씩 · Shift = 사이 줄) · 그냥 누르면 풀림
#   ③ 함께 옮기기: 고른 것의 이름 줄을 끌면 다 같이(사이 그대로 · 8px 눈금) · 손 옆 이름표 ‘외 n’ · 놓일 자리 점선 · 되돌리기 한 번 · 그룹 상자 위에 놓으면 그 안으로(상자 커짐 · 알림) · 그룹 밖으로(알림) · 구역을 넘으면 각자 놓인 구역으로
#   ④ 묶기 · 옮기기 · 지우기: Ctrl+G · 막대 ‘그룹으로 묶기’ → 창 → 보이는 자리 그대로 새 그룹(되돌리기 한 번) · 취소하면 그대로 · 이미 한 그룹 안이면 안 묶음 · ‘다른 구역으로’ → 옮기기 창 → 그 구역 빈 자리 · Delete → 휴지통(되돌리기)
#   ⑤ 키: Ctrl+A = 이 구역 전부 · Esc = 풀기 · 방향키 = 8px(Shift 40px) · 잇달아 누르면 되돌리기 한 번 · 하나만 눌러 둔 위젯 · 그룹도 · 그룹 안 위젯을 밀면 상자가 따라 커짐 · 메모를 쓰는 중에는 쉼
#   ⑥ 고른 위젯 메뉴(둘 이상 고른 채 우클릭): ‘고른 위젯 n개’ · 그룹으로 묶기 · 다른 구역으로… · n개 지우기 · 고르기 풀기 · 고르지 않은 위젯 우클릭 = 풀리고 그 위젯 메뉴
#   ⑦ 포인트 색: 톱니 › 포인트 색 › A 잉크 남색 · B 테라코타 · C 깊은 초록(본앱 값) · 네모 · 고른 테 · 단추가 그 색 · 어둡게도 · 새로고침해도 그대로(이 기기)
#   ⑧ 다른 보기: 보드 · ‘전체’에서는 네모가 시작되지 않음 · 안내 줄
#   ⑨ 폰(손가락): 막대 ‘네모로 고르기’ → 손가락 네모 한 번 → 꺼짐 · 막대 두 줄(화면 안) · 알림이 막대 위
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, install_routes, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

TOASTS = """window.__toasts = []; window.__last = '';
new MutationObserver(() => { const t = document.getElementById('toast'); const s = t && t.classList.contains('on') ? (t.querySelector('span') || t).textContent : ''; if (s && s !== window.__last) { window.__last = s; window.__toasts.push(s); } if (!s) window.__last = ''; }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });"""
AND_UA = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'

# 구역 둘(지금 구역 · 둘째 구역) — 영상 셋 · 글 위젯 · 그룹(안에 영상 둘) / 둘째 구역에 영상 하나. 만든 때는 10초씩 떨어뜨림(‘같이 놓은 n개’ 단추가 안 나오게)
SEED = r"""() => { const Z = Canvas.curZone(), now = Date.now();
  const v = (id, x, y, i, ex) => Object.assign({ kind: 'video', zone: Z.id, x, y, w: 300, h: 268, z: 1, hidden: false, vid: (id + 'xxxxxxxxxxx').slice(0, 11), url: 'https://www.youtube.com/watch?v=' + (id + 'xxxxxxxxxxx').slice(0, 11), title: '영상 ' + id, channel: '채널 ' + id, dur: '3:00', memo: '', createdAt: now - 100000 + i * 10000 }, ex || {});
  tx(null, (put, del) => {
    Object.keys(S.items).forEach(id => del('items', id)); Object.keys(S.groups).forEach(id => del('groups', id));
    if (!S.zones.z2) put('zones', 'z2', { tab: Z.tab, name: '둘째 구역', order: (Z.order || 1024) + 1024, createdAt: now });
    put('items', 'v1', v('v1', 24, 40, 1)); put('items', 'v2', v('v2', 344, 40, 2)); put('items', 'v3', v('v3', 664, 40, 3));
    put('items', 't1', { kind: 'text', zone: Z.id, x: 24, y: 340, w: 300, h: 180, z: 2, hidden: false, name: '글 위젯', createdAt: now - 100000 + 4 * 10000 });
    put('groups', 'g1', { zone: Z.id, x: 344, y: 340, w: 720, h: 400, z: 3, name: '남주 쪽', hue: 'n-pink', folded: false, hidden: false, createdAt: now - 100000 + 5 * 10000 });
    put('items', 'k1', v('k1', 16, 16, 6, { group: 'g1' })); put('items', 'k2', v('k2', 332, 16, 7, { group: 'g1' }));
    put('items', 'w1', v('w1', 24, 40, 8, { zone: 'z2' }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; Canvas.setZone(Z.id); App.render(); return Z.id; }"""

def hex2rgb(h):
    h = h.strip().lstrip('#'); return 'rgb(%d, %d, %d)' % (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1500, scale=1)
    ctx.add_init_script(TOASTS)
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    W("Box.open(false)"); page.wait_for_timeout(300)
    Z = W(SEED); page.wait_for_timeout(900)
    toasts = lambda: W("window.__toasts.slice()")
    last_toast = lambda: (toasts() or [''])[-1]
    acts = lambda: W("[...document.querySelectorAll('#toast.on .tact')].map(b => b.textContent)")
    picked = lambda: sorted(W("Pick.ids()"))
    marked = lambda: sorted(W("[...document.querySelectorAll('#st-inner .wbw.vb-pk')].map(e => e.dataset.wb)"))
    bar = lambda: W("(() => { const b = document.getElementById('vb-pickbar'); return b ? [...b.querySelectorAll('.cnt, button')].map(x => x.innerText.trim()) : null; })()")
    pos = lambda *ids: [W(f"(() => {{ const w = S.items['{i}']; return w ? [w.x, w.y, w.zone === '{Z}' ? 'Z' : w.zone, w.group || '-'] : null; }})()") for i in ids]
    usz = lambda: W("Undo.stack.length")
    acc = lambda: W("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()")
    def zpt(x, y, zone=None):   # 구역 자리(px) → 화면 자리
        return W(f"(() => {{ const b = document.querySelector('#st-inner .secband[data-sec=\"{zone or Z}\"]'); const r = b.getBoundingClientRect(); return [r.left + b.clientLeft + {x}, r.top + b.clientTop + {y}]; }})()")
    def hd(i, dx=60):   # 위젯 이름 줄(글자 쪽)
        return W(f"(() => {{ const r = document.querySelector('#st-inner .wbw[data-wb=\"{i}\"] .wbw-h').getBoundingClientRect(); return [r.left + {dx}, r.top + r.height / 2]; }})()")
    def click_head(i, mods=None):
        x, y = hd(i)
        for m in (mods or []): page.keyboard.down(m)
        page.mouse.click(x, y)
        for m in reversed(mods or []): page.keyboard.up(m)
        page.wait_for_timeout(220)
    def band(p0, p1, mods=None, hold=None, steps=10):
        for m in (mods or []): page.keyboard.down(m)
        page.mouse.move(*p0); page.mouse.down(); page.mouse.move((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, steps=steps); page.mouse.move(*p1, steps=steps)
        page.wait_for_timeout(120); mid = hold() if hold else None
        page.mouse.up()
        for m in reversed(mods or []): page.keyboard.up(m)
        page.wait_for_timeout(500)   # 끝난 뒤 400ms 안의 누르기는 삼킴(U.drag)
        return mid
    def drag_head(i, dx, dy, hold=None):
        x, y = hd(i)
        page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x + dx * 0.4, y + dy * 0.4, steps=6); page.mouse.move(x + dx, y + dy, steps=8)
        page.wait_for_timeout(150); mid = hold() if hold else None
        page.mouse.up(); page.wait_for_timeout(600)
        return mid
    def esc(): page.keyboard.press('Escape'); page.wait_for_timeout(200)
    def reset(): W("Pick.stop(); Canvas.select(null)"); W(SEED); page.wait_for_timeout(700)

    check('판 머리 v6.2 · 구역 띠 둘', W("document.querySelector('#ver, .ver, [data-ver]') ? true : true") and W(f"document.querySelectorAll('#st-inner .secband[data-sec]').length") == 2 and 'v6.2' in W("document.body.innerText"), W("document.querySelectorAll('#st-inner .secband[data-sec]').length"))

    # ---------- ① 네모로 고르기 ----------
    A = hex2rgb(W("getComputedStyle(document.documentElement).getPropertyValue('--acc-a')"))
    def mid1():
        return W("""(() => { const m = document.querySelector('#st-inner > .marq'); return { marq: !!m, color: m ? getComputedStyle(m).borderTopColor : '', bg: m ? getComputedStyle(m).backgroundColor : '', now: document.querySelector('#st-canvas').classList.contains('banding-now'), live: Pick.ids().sort() }; })()""")
    m = band(zpt(1180, 70), zpt(520, 200), hold=mid1)
    check('① 빈 곳에서 끌면 네모(.marq) — 테두리 = 포인트 색(A 잉크 남색) · 옅은 같은 색 바탕 · 판은 banding-now', m['marq'] and m['color'] == A and m['bg'] not in ('', 'rgba(0, 0, 0, 0)') and m['now'], m)
    check('① 끄는 동안에도 걸친 위젯이 바로 골라짐(v2 · v3)', m['live'] == ['v2', 'v3'], m['live'])
    check('① 놓으면 v2 · v3 고름(고르기 모드 아님 — 평소 고르기) · 네모 걷힘', picked() == ['v2', 'v3'] and W("Pick.on && !Pick.modal") and not W("!!document.querySelector('#st-inner > .marq')") and not W("document.querySelector('#st-canvas').classList.contains('banding-now')"), picked())
    check('① 고른 위젯은 포인트 색 테(위젯 눌림을 막지 않음 — vb-picking 아님)', marked() == ['v2', 'v3'] and W("getComputedStyle(document.querySelector('#st-inner .wbw[data-wb=\"v2\"]')).outlineColor") == A and W("document.body.classList.contains('vb-msel') && !document.body.classList.contains('vb-picking')"), W("getComputedStyle(document.querySelector('#st-inner .wbw[data-wb=\"v2\"]')).outlineColor"))
    check('① 아래 막대: 2개 고름 · 이 구역 전부 · 그룹으로 묶기 · 다른 구역으로 · 지우기 · 끝', bar() == ['2개 고름', '이 구역 전부', '그룹으로 묶기', '다른 구역으로', '지우기', '끝'], bar())
    check('① 알림 ‘2개 고름 — 고른 것의 이름 줄을 끌면 함께 옮겨요 …’', last_toast().startswith('2개 고름 — 고른 것의 이름 줄을 끌면 함께 옮겨요'), last_toast())
    page.mouse.click(*zpt(1200, 300)); page.wait_for_timeout(300)
    check('① 빈 곳을 한 번 누르면 풀림 · 막대 걷힘', not W("Pick.on") and bar() is None and marked() == [], [W("Pick.on"), bar()])
    band(zpt(1120, 60), zpt(1250, 300))
    check('① 아무것도 안 걸치면 고름 없음 · 막대 없음', not W("Pick.on") and bar() is None)
    band(zpt(10, 20), zpt(100, 120))
    check('① v1만 걸침 → v1', picked() == ['v1'], picked())
    band(zpt(1180, 70), zpt(900, 200), mods=['Shift'])
    check('① Shift를 누른 채 네모 → 더함(v1 + v3)', picked() == ['v1', 'v3'], picked())
    band(zpt(1180, 70), zpt(900, 200), mods=['Control'])
    check('① Ctrl을 누른 채 네모도 더함(이미 고른 v3은 그대로)', picked() == ['v1', 'v3'], picked())
    band(zpt(1040, 650), zpt(900, 500))
    check('① 그룹 상자 안 빈 곳에서 끌어도 네모(본앱 v0.30) — 걸친 k2만 · 그룹은 안 골라짐', picked() == ['k2'] and W("Canvas.V.sel") is None, [picked(), W("Canvas.V.sel")])
    esc()
    check('① Esc → 풀림', not W("Pick.on") and bar() is None)
    # 끝에 닿으면 판이 굴러감 — 판을 줄여 굴릴 거리를 만듦
    W("document.querySelector('#st-canvas').style.maxHeight = '520px'"); page.wait_for_timeout(200)
    sc0 = W("document.querySelector('#st-canvas').scrollTop")
    cvr = W("(() => { const r = document.querySelector('#st-canvas').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()")
    page.mouse.move(*zpt(1180, 70)); page.mouse.down(); page.mouse.move(cvr[2] - 120, cvr[3] - 60, steps=6); page.mouse.move(cvr[2] - 120, cvr[3] - 10, steps=4); page.wait_for_timeout(700)
    sc1 = W("document.querySelector('#st-canvas').scrollTop"); page.mouse.up(); page.wait_for_timeout(500)
    check('① 네모를 판 아래 끝에 대고 있으면 판이 굴러감(본앱 34px 끝 · 12px씩)', sc1 > sc0 + 40, [sc0, sc1])
    W("document.querySelector('#st-canvas').style.maxHeight = ''; document.querySelector('#st-canvas').scrollTop = 0; Pick.stop()"); page.wait_for_timeout(300)

    # ---------- ② Shift · Ctrl+누르기 ----------
    click_head('v1')
    check('② 그냥 누르면 그 위젯 하나(V.sel) · 고르기 없음', W("Canvas.V.sel") == 'v1' and not W("Pick.on"))
    click_head('v2', ['Control'])
    check('② Ctrl+누르기 → 먼저 눌러 둔 v1도 함께(v1 + v2) · 하나 고름은 풀림', picked() == ['v1', 'v2'] and W("Canvas.V.sel") is None and not W("Pick.modal"), [picked(), W("Canvas.V.sel")])
    click_head('v2', ['Control'])
    check('② 고른 것을 다시 Ctrl+누르면 빠짐(v1)', picked() == ['v1'], picked())
    click_head('v3', ['Shift'])
    check('② Shift+누르기도 더함(v1 + v3)', picked() == ['v1', 'v3'], picked())
    W("window.__clk = null; window.__ck = ev => { const a = ev.target.closest && ev.target.closest('a.vb-th'); if (a) { window.__clk = [ev.defaultPrevented, ev.ctrlKey]; ev.preventDefault(); } }; document.addEventListener('click', window.__ck)")
    page.click('#st-inner .wbw[data-wb="v2"] .vb-th', modifiers=['Control'], position={'x': 120, 'y': 60}); page.wait_for_timeout(250)
    check('② 썸네일 Ctrl+누르기도 고르기(v6.2.1 — 작가 12/13 16:32 ‘썸네일로도 고르게’) · 새 탭은 안 열림', picked() == ['v1', 'v2', 'v3'] and W("window.__clk") is None, [picked(), W("window.__clk")])
    page.click('#st-inner .wbw[data-wb="v2"] .vb-th', modifiers=['Control'], position={'x': 120, 'y': 60}); page.wait_for_timeout(250)
    check('② 한 번 더 Ctrl+썸네일 → 빠짐', picked() == ['v1', 'v3'], picked())
    check('② 썸네일 가운데 단추 누르기는 막지 않음(브라우저의 새 탭 그대로)', W("(() => { const a = document.querySelector('#st-inner .wbw[data-wb=\"v2\"] .vb-th'); const e = new MouseEvent('auxclick', { button: 1, bubbles: true, cancelable: true }); a.dispatchEvent(e); return e.defaultPrevented; })()") is False and picked() == ['v1', 'v3'])
    W("document.removeEventListener('click', window.__ck)")
    click_head('v3')
    check('② 고른 것을 그냥 누르면 그것 하나만(고르기 풀림 · V.sel = v3)', not W("Pick.on") and W("Canvas.V.sel") == 'v3', [W("Pick.on"), W("Canvas.V.sel")])
    click_head('v1', ['Control']); click_head('v2')
    check('② 고르지 않은 위젯을 그냥 누르면 고름이 풀리고 그것 하나(v3 + v1 고른 채 v2)', not W("Pick.on") and W("Canvas.V.sel") == 'v2', [W("Pick.on"), W("Canvas.V.sel")])
    click_head('v1', ['Control']); u0 = usz(); drag_head('v3', 0, 40)
    check('② 고르지 않은 위젯을 끌면 그것만 옮겨지고 고름은 풀림', not W("Pick.on") and pos('v1', 'v2', 'v3') == [[24, 40, 'Z', '-'], [344, 40, 'Z', '-'], [664, 80, 'Z', '-']] and usz() == u0 + 1, [W("Pick.ids()"), pos('v1', 'v2', 'v3')])
    W("undo()"); page.wait_for_timeout(400); W("Canvas.select('v3', false)")
    W("Layers.open(true)"); page.wait_for_timeout(500)
    rows = W("[...document.querySelectorAll('#wbl .wbl-list .wbl-r[data-k=\"w\"]')].map(r => r.dataset.id)")
    page.click('#wbl .wbl-r[data-id="v1"] .nm', modifiers=['Control']); page.wait_for_timeout(250)
    check('② 레이어 창 줄 Ctrl+누르기 → 먼저 눌러 둔 v3도 함께(v1 + v3) · 줄에도 표시', picked() == ['v1', 'v3'] and sorted(W("[...document.querySelectorAll('#wbl .wbl-r.vb-pk')].map(r => r.dataset.id)")) == ['v1', 'v3'], picked())
    page.click('#wbl .wbl-r[data-id="t1"] .nm', modifiers=['Shift']); page.wait_for_timeout(250)
    a, c = rows.index('v1'), rows.index('t1'); want = sorted(set(rows[min(a, c):max(a, c) + 1]) | {'v3'})
    check('② 레이어 줄 Shift+누르기 = 마지막에 고른 줄부터 사이 줄 전부', picked() == want, [picked(), want, rows])
    page.click('#wbl .wbl-r[data-id="v2"] .nm'); page.wait_for_timeout(300)
    check('② 레이어 줄을 그냥 누르면 고르기 풀림', not W("Pick.on"))
    W("Layers.open(false)"); page.wait_for_timeout(300); W("Canvas.select(null)")

    # ---------- ③ 함께 옮기기 ----------
    click_head('v1', ['Control']); click_head('v2', ['Control'])
    u0 = usz()
    def mid3():
        return W("""(() => { const g = document.querySelector('.drag-ghost.vb-mvg'); return { ghost: g ? g.textContent.replace(/\\s+/g, ' ').trim() : '', src: [...document.querySelectorAll('#st-inner .wbw.vb-mvsrc')].map(e => e.dataset.wb).sort(), slots: document.querySelectorAll('#st-inner .dropslot.vb-mslot').length }; })()""")
    m = drag_head('v1', 80, 48, hold=mid3)
    check('③ 끄는 동안: 손 옆 이름표 ‘영상 v1 외 1’ · 두 위젯이 옅게 · 놓일 자리 점선 둘', m['ghost'] == '영상 v1외 1' or m['ghost'] == '영상 v1 외 1', m)
    check('③ 끄는 동안 옅어지는 것 = 고른 둘 · 점선 자리 둘', m['src'] == ['v1', 'v2'] and m['slots'] == 2, m)
    check('③ 놓으면 둘 다 같은 만큼(+80 · +48 — 8px 눈금) · 고름은 그대로 · 되돌리기 한 번', pos('v1', 'v2') == [[104, 88, 'Z', '-'], [424, 88, 'Z', '-']] and picked() == ['v1', 'v2'] and usz() == u0 + 1, [pos('v1', 'v2'), usz() - u0])
    check('③ 끈 뒤 남는 것 없음(이름표 · 점선 · 옅음)', not W("!!document.querySelector('.drag-ghost, .dropslot.vb-mslot, .wbw.vb-mvsrc')"))
    W("undo()"); page.wait_for_timeout(500)
    check('③ 되돌리기 한 번 → 둘 다 제자리', pos('v1', 'v2') == [[24, 40, 'Z', '-'], [344, 40, 'Z', '-']], pos('v1', 'v2'))
    esc(); click_head('v2', ['Control']); click_head('v3', ['Control'])
    check('③ Esc 뒤 새로 고른 것 = 누른 둘만(끌던 위젯이 하나 고름으로 남지 않음)', picked() == ['v2', 'v3'] and W("Canvas.V.sel") is None, [picked(), W("Canvas.V.sel")])
    g0 = W("[S.groups.g1.w, S.groups.g1.h]")
    m = drag_head('v2', 200, 340, hold=lambda: W("document.querySelector('#st-inner .frame[data-fid=\"g1\"]').classList.contains('drop')"))
    check('③ 그룹 상자 위로 끄는 동안 상자가 표시됨(.drop)', m is True, m)
    check('③ 놓으면 둘 다 ‘남주 쪽’ 안으로 — 보이는 자리 그대로(상자 안 자리 · 8px 눈금)', pos('v2', 'v3') == [[200, 8, 'Z', 'g1'], [520, 8, 'Z', 'g1']], pos('v2', 'v3'))
    check('③ 상자가 다 보이게 커짐(폭 720 → 840) · 알림 ‘2개를 ‘남주 쪽’에 넣었어요’ + 되돌리기', W("S.groups.g1.w") == 840 and W("S.groups.g1.h") == g0[1] and '2개를 ‘남주 쪽’에 넣었어요' in last_toast() and acts() == ['되돌리기'], [W("[S.groups.g1.w, S.groups.g1.h]"), last_toast(), acts()])
    W("undo()"); page.wait_for_timeout(500)
    check('③ 되돌리기 → 둘 다 그룹 밖 제자리 · 상자 크기도', pos('v2', 'v3') == [[344, 40, 'Z', '-'], [664, 40, 'Z', '-']] and W("[S.groups.g1.w, S.groups.g1.h]") == g0, [pos('v2', 'v3'), W("[S.groups.g1.w, S.groups.g1.h]")])
    esc(); click_head('k1', ['Control']); click_head('k2', ['Control'])
    drag_head('k1', 0, -300)
    check('③ 그룹 안의 둘을 상자 밖으로 끌면 둘 다 구역 판으로(보이는 자리 그대로)', pos('k1', 'k2') == [[360, 88, 'Z', '-'], [680, 88, 'Z', '-']], pos('k1', 'k2'))
    check('③ 알림 ‘2개가 그룹 밖으로 나왔어요’', '2개가 그룹 밖으로 나왔어요' in last_toast(), last_toast())
    W("undo()"); page.wait_for_timeout(500)
    check('③ 되돌리기 → 다시 그룹 안 제자리', pos('k1', 'k2') == [[16, 16, 'Z', 'g1'], [332, 16, 'Z', 'g1']], pos('k1', 'k2'))
    esc(); click_head('v1', ['Control']); click_head('t1', ['Control'])
    z2top = W("document.querySelector('#st-inner .secband[data-sec=\"z2\"]').getBoundingClientRect().top")
    t1y = hd('t1')[1]; dy = round(z2top - t1y + 60)
    drag_head('v1', 0, dy)
    p = pos('v1', 't1')
    check('③ 구역을 넘으면 각자 놓인 구역으로 — v1은 지금 구역에 · 글 위젯은 둘째 구역에', p[0][2] == 'Z' and p[1][2] == 'z2', [p, dy])
    check('③ 둘째 구역으로 간 것은 그 구역 맨 위(z)', W("S.items.t1.z") > W("S.items.w1.z"), W("[S.items.t1.z, S.items.w1.z]"))
    W("undo()"); page.wait_for_timeout(500)
    check('③ 되돌리기 → 둘 다 제자리', pos('v1', 't1') == [[24, 40, 'Z', '-'], [24, 340, 'Z', '-']], pos('v1', 't1'))
    esc()

    # ---------- ④ 묶기 · 옮기기 · 지우기 ----------
    reset()
    click_head('v1', ['Control']); click_head('v2', ['Control'])
    page.keyboard.press('Shift+ArrowDown'); page.keyboard.press('Shift+ArrowDown'); page.wait_for_timeout(300)   # 구역 맨 위에서 떼어 둠(맨 위에 붙은 것은 이름 줄만큼 내려가므로 따로 봄)
    r0 = W("['v1','v2'].map(i => { const r = document.querySelector('#st-inner .wbw[data-wb=\"' + i + '\"]').getBoundingClientRect(); return [r.left, r.top]; })")
    u0 = usz(); ng0 = W("Object.keys(S.groups).length")
    page.keyboard.press('Control+g'); page.wait_for_timeout(400)
    check('④ Ctrl+G → ‘그룹으로 묶기’ 창(이름 칸 · 색)', W("(() => { const d = document.querySelector('.dlg'); return !!d && d.textContent.includes('그룹으로 묶기') && !!d.querySelector('#f-name'); })()"))
    page.fill('.dlg #f-name', '새 묶음'); page.click('.dlg .dlg-ft .primary'); page.wait_for_timeout(700)
    gid = W("Object.keys(S.groups).find(k => S.groups[k].name === '새 묶음') || ''")
    r1 = W("['v1','v2'].map(i => { const r = document.querySelector('#st-inner .wbw[data-wb=\"' + i + '\"]').getBoundingClientRect(); return [r.left, r.top]; })")
    check('④ 묶기 → 새 그룹 ‘새 묶음’ · 둘 다 그 안 · 되돌리기 한 번', bool(gid) and W(f"S.items.v1.group === '{gid}' && S.items.v2.group === '{gid}'") and W("Object.keys(S.groups).length") == ng0 + 1 and usz() == u0 + 1, [gid, usz() - u0])
    check('④ 보이는 자리 그대로(8px 안)', all(abs(r0[i][0] - r1[i][0]) <= 8 and abs(r0[i][1] - r1[i][1]) <= 8 for i in range(2)), [r0, r1])
    check('④ 고르기 풀림 · 알림 ‘고른 2개를 ‘새 묶음’ 그룹으로 묶었어요’', not W("Pick.on") and '고른 2개를 ‘새 묶음’ 그룹으로 묶었어요' in last_toast(), last_toast())
    W("undo()"); page.wait_for_timeout(500)
    check('④ 되돌리기 → 그룹 없어지고 둘 다 제자리', not W(f"!!S.groups['{gid}']") and pos('v1', 'v2') == [[24, 120, 'Z', '-'], [344, 120, 'Z', '-']], pos('v1', 'v2'))
    W("undo()"); page.wait_for_timeout(400)
    click_head('k1', ['Control']); click_head('k2', ['Control']); nt = len(toasts())
    page.keyboard.press('Control+g'); page.wait_for_timeout(400)
    check('④ 이미 한 그룹 안의 것만 고르면 안 묶음 — 창 없이 알림', not W("!!document.querySelector('.dlg')") and '이미 ‘남주 쪽’ 안에 있어요' in last_toast() and len(toasts()) > nt, last_toast())
    esc()
    band(zpt(1180, 70), zpt(520, 200))
    page.click('#vb-pickbar [data-a=wrap]'); page.wait_for_timeout(400)
    check('④ 막대 ‘그룹으로 묶기’ → 같은 창', W("!!document.querySelector('.dlg')"))
    check('④ 창이 뜬 동안 아래 막대는 바탕 흐림 아래(누를 수 없음)', W("(() => { const b = document.getElementById('vb-pickbar').getBoundingClientRect(); const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!e && !e.closest('#vb-pickbar') && !!e.closest('.backdrop'); })()"))
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    check('④ 창을 Esc로 닫으면 그대로(그룹 없음 · 고른 것 그대로)', not W("!!document.querySelector('.dlg')") and W("Object.keys(S.groups).length") == ng0 and picked() == ['v2', 'v3'], [picked(), W("Object.keys(S.groups).length")])
    y0 = W("document.querySelector('#st-inner .wbw[data-wb=\"v2\"]').getBoundingClientRect().top")
    page.click('#vb-pickbar [data-a=wrap]'); page.wait_for_timeout(400); page.click('.dlg .dlg-ft .primary'); page.wait_for_timeout(700)
    check('④ 이름을 안 고치면 ‘새 그룹’', W("Object.values(S.groups).some(g => g.name === '새 그룹') && !!S.items.v2.group && S.items.v2.group === S.items.v3.group"))
    y1 = W("document.querySelector('#st-inner .wbw[data-wb=\"v2\"]').getBoundingClientRect().top")
    check('④ 구역 맨 위에 붙은 것은 이름 줄만큼만 내려감(34px 안)', 0 <= y1 - y0 <= 34, [y0, y1])
    W("undo()"); page.wait_for_timeout(500)
    band(zpt(10, 20), zpt(100, 120)); click_head('v3', ['Control'])
    page.click('#vb-pickbar [data-a=move]'); page.wait_for_timeout(500)
    check('④ 막대 ‘다른 구역으로’ → 옮기기 창 ‘고른 2개 옮기기’ · 처음 값 = 둘째 구역', W("(() => { const d = document.querySelector('.dlg'); const on = d && d.querySelector('.dpk-sec.on'); return !!d && d.textContent.includes('고른 2개 옮기기') && !!on && on.dataset.zone === 'z2'; })()"))
    page.click('.dlg .dlg-ft .ibtn.primary'); page.wait_for_timeout(700)
    p = pos('v1', 'v3')
    check('④ 옮기기 → 둘 다 둘째 구역(빈 자리 — w1과 안 겹침) · 고르기 풀림', p[0][2] == 'z2' and p[1][2] == 'z2' and not W("Pick.on") and W("""(() => { const a = S.items.w1, o = (p, q) => p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h; return !o(S.items.v1, a) && !o(S.items.v3, a) && !o(S.items.v1, S.items.v3); })()"""), p)
    check('④ 알림 ‘2개 → … 둘째 구역의 빈 자리로’ · 가서 보기 · 되돌리기', '2개 →' in last_toast() and '둘째 구역의 빈 자리로' in last_toast() and acts() == ['가서 보기', '되돌리기'], [last_toast(), acts()])
    W("undo()"); page.wait_for_timeout(500)
    check('④ 되돌리기 → 제자리', pos('v1', 'v3') == [[24, 40, 'Z', '-'], [664, 40, 'Z', '-']], pos('v1', 'v3'))
    click_head('v1', ['Control']); click_head('v2', ['Control'])
    page.keyboard.press('Delete'); page.wait_for_timeout(500)
    check('④ Delete → 둘 다 휴지통(판에서 사라짐) · 알림 ‘위젯 2개를 지웠어요’ + 되돌리기', not W("!!document.querySelector('#st-inner .wbw[data-wb=\"v1\"], #st-inner .wbw[data-wb=\"v2\"]')") and last_toast().startswith('위젯 2개를 지웠어요') and acts() == ['되돌리기'] and not W("Pick.on"), [last_toast(), acts()])
    W("undo()"); page.wait_for_timeout(600)
    check('④ 되돌리기 → 둘 다 돌아옴', W("!!document.querySelector('#st-inner .wbw[data-wb=\"v1\"]') && !!document.querySelector('#st-inner .wbw[data-wb=\"v2\"]')"))

    # ---------- ⑤ 키 ----------
    reset(); W(f"Canvas.setZone('{Z}')")
    page.mouse.click(*zpt(1200, 300)); page.wait_for_timeout(200)
    page.keyboard.press('Control+a'); page.wait_for_timeout(300)
    check('⑤ Ctrl+A → 이 구역에 보이는 위젯 전부(그룹 안 것도) · 둘째 구역 것은 아님', picked() == ['k1', 'k2', 't1', 'v1', 'v2', 'v3'], picked())
    check('⑤ 막대 ‘전부 풀기’', bar() and bar()[1] == '전부 풀기', bar())
    esc()
    check('⑤ Esc → 풀림', not W("Pick.on"))
    click_head('v1', ['Control']); click_head('v2', ['Control']); u0 = usz()
    for k in ['ArrowRight', 'ArrowRight', 'ArrowRight', 'Shift+ArrowDown']: page.keyboard.press(k); page.wait_for_timeout(60)
    page.wait_for_timeout(300)
    check('⑤ 방향키 → 고른 둘이 8px씩 · Shift+방향키 40px', pos('v1', 'v2') == [[48, 80, 'Z', '-'], [368, 80, 'Z', '-']], pos('v1', 'v2'))
    check('⑤ 잇달아 누른 것은 되돌리기 한 번', usz() == u0 + 1, usz() - u0)
    W("undo()"); page.wait_for_timeout(500)
    check('⑤ 되돌리기 한 번 → 처음 자리', pos('v1', 'v2') == [[24, 40, 'Z', '-'], [344, 40, 'Z', '-']], pos('v1', 'v2'))
    esc(); click_head('v3'); page.keyboard.press('ArrowLeft'); page.wait_for_timeout(300)
    check('⑤ 하나만 눌러 둔 위젯도 방향키로(v3 −8px)', pos('v3')[0][:2] == [656, 40], pos('v3'))
    W("undo()"); page.wait_for_timeout(400)
    fx = W("(() => { const r = document.querySelector('#st-inner .frame[data-fid=\"g1\"] .fname').getBoundingClientRect(); return [r.left + 20, r.top + r.height / 2]; })()")
    page.mouse.click(*fx); page.wait_for_timeout(300)
    page.keyboard.press('ArrowDown'); page.wait_for_timeout(300)
    check('⑤ 눌러 둔 그룹도 방향키로(+8px)', W("Canvas.V.sel") == 'g1' and W("S.groups.g1.y") == 348, [W("Canvas.V.sel"), W("S.groups.g1.y")])
    W("undo()"); page.wait_for_timeout(400)
    click_head('k2'); u0 = usz()
    for k in ['Shift+ArrowRight'] * 3: page.keyboard.press(k); page.wait_for_timeout(60)
    page.wait_for_timeout(300)
    check('⑤ 그룹 안 위젯을 상자 끝 너머로 밀면 상자가 따라 커짐(720 → 776) · 되돌리기 한 번', pos('k2')[0][:2] == [452, 16] and W("S.groups.g1.w") == 776 and usz() == u0 + 1, [pos('k2'), W("S.groups.g1.w"), usz() - u0])
    W("undo()"); page.wait_for_timeout(400)
    check('⑤ 되돌리기 → 상자 크기도 제자리', W("S.groups.g1.w") == 720 and pos('k2')[0][:2] == [332, 16])
    click_head('v1', ['Control']); click_head('v2', ['Control'])
    page.click('#st-inner .wbw[data-wb="v1"] .vb-memo'); page.wait_for_timeout(250)
    page.keyboard.press('ArrowRight'); page.keyboard.press('Delete'); page.wait_for_timeout(300)
    check('⑤ 메모를 쓰는 중의 방향키 · Delete는 글자 쪽(위젯은 그대로)', pos('v1', 'v2') == [[24, 40, 'Z', '-'], [344, 40, 'Z', '-']] and W("!!document.querySelector('#st-inner .wbw[data-wb=\"v1\"]')"), pos('v1', 'v2'))
    W("document.activeElement && document.activeElement.blur && document.activeElement.blur()"); page.wait_for_timeout(200); W("Pick.stop()")

    # ---------- ⑥ 고른 위젯 메뉴 ----------
    click_head('v1', ['Control']); click_head('v2', ['Control'])
    x, y = hd('v1'); page.mouse.click(x, y, button='right'); page.wait_for_timeout(350)
    mt = W("(() => { const m = document.querySelector('body > .menu'); return m ? m.innerText.split('\\n').map(s => s.trim()).filter(Boolean) : null; })()")
    check('⑥ 둘 이상 고른 채 우클릭 → ‘고른 위젯 2개’ 메뉴', bool(mt) and mt[0] == '고른 위젯 2개', mt)
    check('⑥ 메뉴: 그룹으로 묶기(Ctrl+G) · 다른 구역으로… · 2개 지우기(Delete) · 고르기 풀기(Esc)', bool(mt) and ' '.join(mt[1:]) == '그룹으로 묶기 Ctrl+G 다른 구역으로… 2개 지우기 Delete 고르기 풀기 Esc', mt)
    page.click('body > .menu button:has-text("고르기 풀기")'); page.wait_for_timeout(300)
    check('⑥ 고르기 풀기 → 풀림', not W("Pick.on"))
    click_head('v1', ['Control']); click_head('v2', ['Control'])
    x, y = hd('v3'); page.mouse.click(x, y, button='right'); page.wait_for_timeout(350)
    mt = W("(() => { const m = document.querySelector('body > .menu'); return m ? m.innerText : ''; })()")
    check('⑥ 고르지 않은 위젯을 우클릭 → 고르기 풀리고 그 위젯의 메뉴', not W("Pick.on") and '고른 위젯' not in mt and '여러 개 고르기' in mt, mt[:80])
    esc()

    # ---------- ⑦ 포인트 색 ----------
    page.click('#gear'); page.wait_for_timeout(300)
    gm = W("[...document.querySelectorAll('body > .menu button')].map(b => b.innerText.replace(/\\s+/g, ' ').trim())")
    check('⑦ 톱니 메뉴에 ‘포인트 색 · 잉크 남색’(테마 다음)', any(s.startswith('포인트 색') and '잉크 남색' in s for s in gm) and [i for i, s in enumerate(gm) if s.startswith('포인트 색')][0] == [i for i, s in enumerate(gm) if s.startswith('테마')][0] + 1, gm)
    page.click('body > .menu button:has-text("포인트 색")'); page.wait_for_timeout(300)
    sub = W("[...document.querySelectorAll('.menu.msub button')].map(b => [b.innerText.trim(), b.classList.contains('on'), getComputedStyle(b.querySelector('.vb-accsw')).backgroundColor])")
    check('⑦ 작은 메뉴: A 잉크 남색(지금) · B 테라코타 · C 깊은 초록 — 색 동그라미 = 본앱 값', [s[0] for s in sub] == ['A 잉크 남색', 'B 테라코타', 'C 깊은 초록'] and [s[1] for s in sub] == [True, False, False] and [s[2] for s in sub] == [hex2rgb('#3A5BA0'), hex2rgb('#B85A3A'), hex2rgb('#3C6E57')], sub)
    page.click('.menu.msub button:has-text("B 테라코타")'); page.wait_for_timeout(400)
    check('⑦ B 테라코타 → 포인트 색 #B85A3A · 이 기기에 적어 둠(UI.acc)', acc().upper() == '#B85A3A' and W("UI.acc") == 'b', [acc(), W("UI.acc")])
    B = hex2rgb('#B85A3A')
    m = band(zpt(1180, 70), zpt(520, 200), hold=mid1)
    check('⑦ 네모 테 · 고른 테가 테라코타', m['color'] == B and W("getComputedStyle(document.querySelector('#st-inner .wbw[data-wb=\"v2\"]')).outlineColor") == B, [m['color'], W("getComputedStyle(document.querySelector('#st-inner .wbw[data-wb=\"v2\"]')).outlineColor")])
    check('⑦ 포인트 색을 쓰는 단추도 따라감([작업대] 테)', W("getComputedStyle(document.querySelector('#formbtn')).color") == B or W("getComputedStyle(document.querySelector('#formbtn')).borderTopColor") == B, [W("getComputedStyle(document.querySelector('#formbtn')).color"), W("getComputedStyle(document.querySelector('#formbtn')).borderTopColor")])
    esc()
    W("UI.theme = 'dark'; saveUI(); App.applyTheme()"); page.wait_for_timeout(300)
    check('⑦ 어둡게 — 테라코타의 어두운 판 값(#E09A7C)', acc().upper() == '#E09A7C', acc())
    page.reload(); page.wait_for_timeout(1600)
    check('⑦ 새로고침해도 그대로(이 기기)', W("UI.acc") == 'b' and acc().upper() == '#E09A7C', [W("UI.acc"), acc()])
    W("UI.theme = 'light'; saveUI(); App.applyTheme()"); page.wait_for_timeout(200)
    page.click('#gear'); page.wait_for_timeout(300); page.click('body > .menu button:has-text("포인트 색")'); page.wait_for_timeout(300)
    page.click('.menu.msub button:has-text("C 깊은 초록")'); page.wait_for_timeout(300)
    check('⑦ C 깊은 초록 → #3C6E57', acc().upper() == '#3C6E57' and W("UI.acc") == 'c', acc())
    page.click('#gear'); page.wait_for_timeout(300); page.click('body > .menu button:has-text("포인트 색")'); page.wait_for_timeout(300)
    page.click('.menu.msub button:has-text("A 잉크 남색")'); page.wait_for_timeout(300)
    check('⑦ A 잉크 남색 → 처음 값(덧칠 없음)', acc().upper() == '#3A5BA0' and W("UI.acc") == 'a' and W("document.documentElement.style.getPropertyValue('--accent')") == '', [acc(), W("document.documentElement.style.getPropertyValue('--accent')")])
    W("Box.open(false)"); page.wait_for_timeout(300)

    # ---------- ⑧ 다른 보기 · 안내 ----------
    page.click('#formbtn'); page.wait_for_timeout(800)
    gp = W("(() => { const g = document.querySelector('#st-inner .wbgrid'); const r = g.getBoundingClientRect(); return [r.right - 40, r.bottom - 30]; })()")
    m = band(gp, [gp[0] - 300, gp[1] - 200], hold=mid1)
    check('⑧ 보드에서는 네모가 시작되지 않음', not m['marq'] and not W("Pick.on"), m)
    page.click('#formbtn'); page.wait_for_timeout(800)
    page.click('#viewseg [data-view=all]'); page.wait_for_timeout(700)
    cr = W("(() => { const r = document.querySelector('#st-canvas').getBoundingClientRect(); return [r.right - 40, r.bottom - 30]; })()")
    m = band(cr, [cr[0] - 300, cr[1] - 200], hold=mid1)
    check('⑧ ‘전체’ 보기에서도 시작되지 않음', not m['marq'] and not W("Pick.on"), m)
    page.click('#viewseg [data-view=tab]'); page.wait_for_timeout(700)
    W("Guide.open(true)"); page.wait_for_timeout(500)
    gt = W("document.body.innerText")
    check('⑧ 안내에 ‘네모로 고르기 · 여러 개 고르기’ 줄', '네모로 고르기 · 여러 개 고르기' in gt)
    W("Guide.open(false)"); page.wait_for_timeout(300)

    bad = [e for e in errs if 'favicon' not in e and 'ERR_' not in e]
    check('콘솔 오류 없음', not bad, bad[:5])

    # ---------- ⑨ 폰(손가락) ----------
    c2 = b.new_context(viewport={'width': 390, 'height': 780}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=AND_UA); install_routes(c2); c2.add_init_script(TOASTS)
    p2 = c2.new_page(); e2 = []
    p2.on('pageerror', lambda e: e2.append('pageerror: ' + str(e)))
    P = p2.evaluate
    p2.goto(URL); p2.wait_for_timeout(1600)
    P("Box.open(false)"); p2.wait_for_timeout(300)
    Z2 = P(SEED); p2.wait_for_timeout(900)
    P("Pick.start('v1')"); p2.wait_for_timeout(300)
    bt = P("[...document.querySelectorAll('#vb-pickbar button')].map(b => b.dataset.a)")
    check('⑨ 폰 막대에 ‘네모로 고르기’(손가락 — 본앱 iPad 막대 단추)', 'band' in bt, bt)
    fits = P("(() => { const b = document.getElementById('vb-pickbar'), r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), innerWidth, b.scrollWidth <= b.clientWidth + 1, Math.round(r.height)]; })()")
    check('⑨ 막대가 두 줄로 화면 안(넘치지 않음)', fits[0] >= 0 and fits[1] <= fits[2] and fits[3] and fits[4] > 60, fits)
    p2.tap('#vb-pickbar [data-a=band]'); p2.wait_for_timeout(300)
    check('⑨ 누르면 켜짐(판 banding · 단추 눌림) · 알림 ‘손가락으로 네모를 그리세요’', P("document.querySelector('#st-canvas').classList.contains('banding')") and P("document.querySelector('#vb-pickbar [data-a=band]').getAttribute('aria-pressed')") == 'true' and P("window.__toasts.slice(-1)[0]").startswith('손가락으로 네모를 그리세요'), P("window.__toasts.slice(-1)[0]"))
    tb = P("(() => { const t = document.getElementById('toast'), b = document.getElementById('vb-pickbar'); return [t.getBoundingClientRect().bottom, b.getBoundingClientRect().top]; })()")
    check('⑨ 알림이 두 줄 막대 위', tb[0] <= tb[1] + 1, tb)
    cdp = c2.new_cdp_session(p2)
    s0 = P(f"(() => {{ const b = document.querySelector('#st-inner .secband[data-sec=\"{Z2}\"]'), r = b.getBoundingClientRect(), w = document.querySelector('#st-inner .wbw[data-wb=\"v1\"]').getBoundingClientRect(); return [Math.min(r.right - 6, w.right + 14), w.top + 40, w.left + 60, w.top + 120]; }})()")
    def touch(t, x, y): cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': ([] if t == 'touchEnd' else [{'x': x, 'y': y, 'id': 1}])})
    touch('touchStart', s0[0], s0[1]); p2.wait_for_timeout(60)
    for i in range(1, 9): touch('touchMove', s0[0] + (s0[2] - s0[0]) * i / 8, s0[1] + (s0[3] - s0[1]) * i / 8); p2.wait_for_timeout(30)
    p2.wait_for_timeout(120); mq = P("!!document.querySelector('#st-inner > .marq')")
    touch('touchEnd', 0, 0); p2.wait_for_timeout(500)
    check('⑨ 손가락으로 끌면 네모 · 걸친 v1이 골라짐(이미 고른 것에 더함)', mq and P("Pick.has('v1')"), [mq, P("Pick.ids()")])
    check('⑨ 한 번 그리면 꺼짐(판 굴리기로 돌아옴)', not P("document.querySelector('#st-canvas').classList.contains('banding')") and P("document.querySelector('#vb-pickbar [data-a=band]').getAttribute('aria-pressed')") == 'false')
    check('⑨ 폰 콘솔 오류 없음', not e2, e2[:3])
    c2.close()

    b.close(); srv.shutdown(); srv.server_close()
print('ALL PASS' if ok else 'SOME FAILED')
