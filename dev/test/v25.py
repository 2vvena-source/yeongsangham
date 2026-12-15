# v2.5 시험 — 미리보기 칸(왼쪽 기둥 · 탭마다 작은 그림): 주소 줄 맨 왼쪽 단추로 열고 닫기(스르륵 · 캔버스 비켜 줌 · 이 기기 기억) ·
#             그림(구역 띠 · 위젯 상자 · 영상 썸네일) · 이름 · 수 · 지금 탭 테 · 누르기(탭 · 이어보기 굴림) · 이어보기 따라감 · 우클릭 탭 메뉴 · ＋ 탭 ·
#             끌어서 차례(저장 · 되돌리기) · 위젯을 옮기면 그림도 · 전체에서는 닫힘(기억은 그대로) · 새로고침 · 폰은 서랍(v7.0)
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'vbox', 'shots'); os.makedirs(SHOTS, exist_ok=True)
SEED = """() => { const c2 = uid('c'), c3 = uid('c'); tx(null, put => {
    put('cats', c2, { name: '공부', order: 2048, createdAt: Date.now() }); put('cats', c3, { name: '쉬는 시간', order: 3072, createdAt: Date.now() });
    const c1 = M.cats()[0].id;
    const mk = (cat, name, icon, order) => { const p = uid('p'); put('pages', p, { cat, name, icon, order, createdAt: Date.now() }); const t = uid('t'), z = uid('z'); put('tabs', t, { page: p, name: '기본', order: 1024, createdAt: Date.now() }); put('zones', z, { tab: t, name: '기본', order: 1024, createdAt: Date.now() }); return p; };
    mk(c2, 'React 강의', 'book', 1024); mk(c2, '작법 강의', 'pen', 2048); mk(c3, '음악', 'heart', 1024);
    const p0 = M.pages()[0]; const t0 = M.tabsOf(p0.id)[0]; put('tabs', t0.id, Object.assign({}, S.tabs[t0.id], { name: '이번 주' }));
    const z0 = M.zonesOf(t0.id)[0]; put('zones', z0.id, Object.assign({}, S.zones[z0.id], { name: '강의' }));
    const z1 = uid('z'); put('zones', z1, { tab: t0.id, name: '참고 자료', order: 2048, createdAt: Date.now() });
    const t1 = uid('t'), t2 = uid('t'), z2 = uid('z'), z3 = uid('z');
    put('tabs', t1, { page: p0.id, name: '주말', order: 2048, createdAt: Date.now() }); put('zones', z2, { tab: t1, name: '기본', order: 1024, createdAt: Date.now() });
    put('tabs', t2, { page: p0.id, name: '짬 날 때', order: 3072, createdAt: Date.now() }); put('zones', z3, { tab: t2, name: '기본', order: 1024, createdAt: Date.now() });
    const V = (zone, x, y, vid, title, ch, dur, memo, hidden) => put('items', 'w' + vid, { kind: 'video', zone, x, y, w: 300, h: 268, z: 1, hidden: !!hidden, vid, kind2: 'video', url: 'https://youtu.be/' + vid, title, channel: ch, dur, memo: memo || '', createdAt: Date.now() });
    V(z0.id, 340, 48, 'aaaaaaaaaa2', '2강 — 훅과 렌더링', '코딩애플', '52:40');
    V(z0.id, 24, 56, 'aaaaaaaaaa1', '1강 — 컴포넌트와 상태', '코딩애플', '48:12', 'useState부터. 1.5배속으로.\\n둘째 줄');
    V(z1, 24, 48, 'aaaaaaaaaa3', '3막 구조를 1시간에', '글쓰기 연구소', '1:02:18', '2부 플롯 점검할 때 다시');
    V(z1, 340, 400, 'aaaaaaaaaa4', '비 오는 날 재즈', 'Jazz Room', '3:00:00');
    V(z1, 656, 48, 'aaaaaaaaaa9', '닫아 둔 영상', '채널', '1:00', '', true);
    put('items', 'wtext1', { kind: 'text', zone: z1, x: 656, y: 400, w: 300, h: 180, z: 1, hidden: false, name: '이번 주 볼 순서', body: '월 1강', createdAt: Date.now() });
    V(z2, 24, 48, 'aaaaaaaaaa5', '15분 파스타', '요리하는 작가', '14:50', '토요일 점심');
    V(z3, 24, 48, 'aaaaaaaaaa7', '웹소설 마케팅', '연재 연구소', '41:20');
  }, { quiet: true }); Undo.stack.length = 0; App.render(); }"""
PANE = "[...document.querySelectorAll('#cstage > .wbpv [data-pt]')].map(b => b.querySelector('.t').firstChild.textContent + '|' + b.querySelector('.n').textContent + (b.classList.contains('on') ? '*' : ''))"
ROW = "[...document.querySelectorAll('#st-inner .wbn-a [data-tab]')].map(b => b.firstChild.textContent + '|' + b.querySelector('.n').textContent + (b.classList.contains('on') ? '*' : ''))"
TABS = "M.tabsOf(M.pages()[0].id).map(t => t.name)"
PIC = "(i) => { const b = document.querySelectorAll('#cstage > .wbpv [data-pt]')[i]; return [b.querySelectorAll('rect.w').length, b.querySelectorAll('image').length, b.querySelectorAll('line.zb').length, b.querySelectorAll('rect.d').length]; }"
OPEN = "[document.querySelector('#cstage').classList.contains('wbpv-on'), getComputedStyle(document.querySelector('#st-canvas')).marginLeft, document.querySelector('#cstage > .wbpv').inert]"
def item(page, i): return page.locator('#cstage > .wbpv [data-pt]').nth(i)
def drag_item(page, i, j, above=True):
    a = item(page, i).bounding_box(); t = item(page, j).bounding_box()
    page.mouse.move(a['x'] + a['width'] / 2, a['y'] + a['height'] / 2); page.mouse.down()
    page.mouse.move(a['x'] + a['width'] / 2 + 2, a['y'] + a['height'] / 2 - 9, steps=3)
    page.mouse.move(t['x'] + t['width'] / 2, t['y'] + (8 if above else t['height'] - 8), steps=16); page.wait_for_timeout(150)
    page.mouse.up(); page.wait_for_timeout(500)

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw)
    page.goto(URL); page.wait_for_timeout(1400)
    page.evaluate(SEED); page.wait_for_timeout(400)
    # ① 처음 — 단추는 살아 있고 칸은 닫혀 있음
    st = page.evaluate("[document.querySelector('#pvbtn').disabled, document.querySelector('#pvbtn').classList.contains('on'), document.querySelector('#pvbtn').title]")
    check('주소 줄 맨 왼쪽 단추 살아남 · 꺼져 있음 · 이름 ‘탭 미리보기 칸 열기’', st == [False, False, '탭 미리보기 칸 열기'], st)
    check('처음엔 칸 닫힘(캔버스 제자리 · 칸은 손에 안 닿음)', page.evaluate(OPEN) == [False, '0px', True], page.evaluate(OPEN))
    # ② 열기
    page.click('#pvbtn'); page.wait_for_timeout(500)
    check('단추 → 칸 열림 · 캔버스가 152px 비켜 줌', page.evaluate(OPEN) == [True, '152px', False], page.evaluate(OPEN))
    st = page.evaluate("[getComputedStyle(document.querySelector('#cstage > .wbpv')).opacity, getComputedStyle(document.querySelector('#cstage > .wbpv')).width, document.querySelector('#pvbtn').classList.contains('on'), document.querySelector('#pvbtn').getAttribute('aria-pressed'), document.querySelector('#pvbtn').title, JSON.parse(localStorage.getItem('vbox.ui')).pv]")
    check('칸 보임(152px) · 단추 켜짐 · ‘닫기’ · 이 기기에 기억(UI.pv)', st == ['1', '152px', True, 'true', '탭 미리보기 칸 닫기', True], st)
    pane0 = page.evaluate(PANE)
    check('탭마다 그림 셋 — 이름 · 위젯 수(탭 줄과 같음) · 지금 탭에 테', [x.split('|')[0] for x in pane0] == ['이번 주', '주말', '짬 날 때'] and [x.replace('*', '') for x in pane0] == [x.replace('*', '') for x in page.evaluate(ROW)] and pane0[0].endswith('*'), [pane0, page.evaluate(ROW)])
    check('이번 주 그림 = 위젯 상자 5(닫은 영상 빼고 · 글 위젯 포함) · 영상 썸네일 4 · 구역 띠 사이 줄 1', page.evaluate(PIC, 0) == [5, 4, 1, 4], page.evaluate(PIC, 0))
    check('주말 · 짬 날 때 그림 = 상자 1 · 썸네일 1 · 띠 줄 0', page.evaluate(PIC, 1) == [1, 1, 0, 1] and page.evaluate(PIC, 2) == [1, 1, 0, 1], [page.evaluate(PIC, 1), page.evaluate(PIC, 2)])
    check('썸네일 = 그 영상의 i.ytimg.com 그림', page.evaluate("[...document.querySelectorAll('#cstage > .wbpv [data-pt]')[1].querySelectorAll('image')].map(i => i.getAttribute('href'))") == ['https://i.ytimg.com/vi/aaaaaaaaaa5/mqdefault.jpg'])
    check('맨 아래 ‘＋ 탭’', page.evaluate("(() => { const a = document.querySelector('#cstage > .wbpv').lastElementChild; return a.matches('button.add[data-ptadd]') && a.textContent.trim() === '탭'; })()"))
    page.screenshot(path=os.path.join(SHOTS, 'v25_open.png'))
    # ③ 누르기 — 탭 보기
    item(page, 1).click(); page.wait_for_timeout(350)
    st = [page.evaluate("S.tabs[UI.tab].name"), page.evaluate(PANE)[1].endswith('*'), page.evaluate(ROW)[1].endswith('*'), page.evaluate("document.querySelector('.path').textContent.includes('주말')")]
    check('주말 그림 누름 → 지금 탭 주말 · 칸 테 · 탭 줄 · 주소 줄이 따라감', st == ['주말', True, True, True], st)
    # ④ 우클릭 → 탭 메뉴
    item(page, 2).click(button='right'); page.wait_for_timeout(300)
    st = page.evaluate("(() => { const m = document.querySelector('.menu'); return m ? [m.textContent.includes('짬 날 때'), m.textContent.includes('이름 바꾸기'), m.textContent.includes('탭 지우기')] : null; })()")
    check('우클릭 → 그 탭의 메뉴(이름 바꾸기 · 탭 지우기)', st == [True, True, True], st)
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    check('Esc → 메뉴 닫힘 · 지금 탭 그대로', page.evaluate("!document.querySelector('.menu')") and page.evaluate("S.tabs[UI.tab].name") == '주말')
    # ⑤ 이어보기 — 누르면 그 자리로 굴러감 · 굴리면 테가 따라감
    page.click('#viewseg [data-view="stream"]'); page.wait_for_timeout(700)
    check('이어보기에서도 칸 열림', page.evaluate(OPEN)[0] is True)
    page.evaluate("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(500)
    item(page, 1).click(); page.wait_for_timeout(1000)
    gap = page.evaluate("(() => { const s = document.querySelector('.vb-tsec[data-tsec=\"' + UI.tab + '\"]'); const nav = document.querySelector('#st-inner .wbn-a'); return Math.round(s.getBoundingClientRect().top - nav.getBoundingClientRect().bottom); })()")
    check('이어보기: 주말 그림 누름 → 주말 머리 줄이 탭 줄 바로 아래로 굴러감', page.evaluate("S.tabs[UI.tab].name") == '주말' and abs(gap) <= 2, gap)
    page.mouse.move(800, 600); page.mouse.wheel(0, -2000); page.wait_for_timeout(700)
    check('위로 굴리면 칸의 테도 이번 주로(다시 그리지 않고 표시만)', page.evaluate(PANE)[0].endswith('*') and page.evaluate("S.tabs[UI.tab].name") == '이번 주', page.evaluate(PANE))
    page.screenshot(path=os.path.join(SHOTS, 'v25_stream.png'))
    # ⑥ 전체 — 칸은 닫고 기억은 그대로
    page.click('#viewseg [data-view="all"]'); page.wait_for_timeout(600)
    st = page.evaluate("[document.querySelector('#cstage').classList.contains('wbpv-on'), getComputedStyle(document.querySelector('#st-canvas')).marginLeft, document.querySelector('#pvbtn').disabled, UI.pv]")
    check('전체 → 칸 닫힘 · 단추 잠김 · 켜 둔 기억은 그대로', st == [False, '0px', True, True], st)
    page.click('#viewseg [data-view="tab"]'); page.wait_for_timeout(600)
    check('탭 보기로 → 칸이 다시 열림', page.evaluate(OPEN) == [True, '152px', False], page.evaluate(OPEN))
    # ⑦ 끌어서 차례 — 짬 날 때를 맨 위로
    drag_item(page, 2, 0, above=True)
    st = [page.evaluate(TABS), [x.split('|')[0] for x in page.evaluate(PANE)], [x.split('|')[0] for x in page.evaluate(ROW)]]
    check('짬 날 때 그림을 맨 위로 끌어 놓음 → 탭 차례 저장 · 칸 · 탭 줄이 같은 차례', st[0] == ['짬 날 때', '이번 주', '주말'] and st[1] == st[0] and st[2] == st[0], st)
    check('끈 뒤 누름이 번지지 않음(지금 탭 그대로)', page.evaluate("S.tabs[UI.tab].name") == '이번 주', page.evaluate("S.tabs[UI.tab].name"))
    page.keyboard.press('Control+z'); page.wait_for_timeout(450)
    check('되돌리기 한 번 → 차례 그대로', page.evaluate(TABS) == ['이번 주', '주말', '짬 날 때'] and [x.split('|')[0] for x in page.evaluate(PANE)] == ['이번 주', '주말', '짬 날 때'], page.evaluate(TABS))
    drag_item(page, 0, 1, above=False)
    check('이번 주를 주말 아래로 → 주말 · 이번 주 · 짬 날 때', page.evaluate(TABS) == ['주말', '이번 주', '짬 날 때'], page.evaluate(TABS))
    page.keyboard.press('Control+z'); page.wait_for_timeout(450)
    # ⑧ 위젯을 옮기면 그림도
    x0 = page.evaluate("document.querySelectorAll('#cstage > .wbpv [data-pt]')[1].querySelector('rect.w').getAttribute('x')")
    page.evaluate("tx('옮김', put => put('items', 'waaaaaaaaaa5', Object.assign({}, S.items.waaaaaaaaaa5, { x: 600 })), { quiet: true })"); page.wait_for_timeout(400)
    x1 = page.evaluate("document.querySelectorAll('#cstage > .wbpv [data-pt]')[1].querySelector('rect.w').getAttribute('x')")
    check('주말의 영상을 옮기면 주말 그림 속 상자도 옮겨 감', x0 != x1 and float(x1) > float(x0), [x0, x1])
    page.keyboard.press('Control+z'); page.wait_for_timeout(400)
    # ⑨ ＋ 탭
    page.click('#cstage > .wbpv button.add'); page.wait_for_timeout(350)
    page.keyboard.type('다음 주'); page.keyboard.press('Enter'); page.wait_for_timeout(600)
    st = page.evaluate(PANE)
    check('칸의 ＋ 탭 → 새 탭 ‘다음 주’가 맨 아래 그림으로 · 지금 탭', len(st) == 4 and st[3] == '다음 주|0*', st)
    page.keyboard.press('Control+z'); page.wait_for_timeout(450)
    check('되돌리기 → 그림 셋', len(page.evaluate(PANE)) == 3, page.evaluate(PANE))
    # ⑩ 새로고침 — 연 채로(움직이지 않고)
    page.reload(); page.wait_for_timeout(1500)
    st = page.evaluate("[document.querySelector('#cstage').classList.contains('wbpv-on'), getComputedStyle(document.querySelector('#st-canvas')).marginLeft, document.querySelector('#pvbtn').classList.contains('on'), document.querySelectorAll('#cstage > .wbpv [data-pt]').length]")
    check('새로고침 → 칸이 열린 채 · 단추 켜짐 · 그림 셋', st == [True, '152px', True, 3], st)
    # ⑪ 닫기
    page.click('#pvbtn'); page.wait_for_timeout(500)
    st = page.evaluate("[document.querySelector('#cstage').classList.contains('wbpv-on'), getComputedStyle(document.querySelector('#st-canvas')).marginLeft, getComputedStyle(document.querySelector('#cstage > .wbpv')).visibility, UI.pv, document.querySelector('#pvbtn').title]")
    check('단추 다시 → 칸 닫힘 · 캔버스 제자리 · 기억도 꺼짐', st == [False, '0px', 'hidden', False, '탭 미리보기 칸 열기'], st)
    # ⑫ 다른 소분류 — 그 소분류의 탭(기본 하나)
    page.click('#pvbtn'); page.wait_for_timeout(300)
    page.click('#toc .tb[data-page]:nth-of-type(2)') if False else page.evaluate("App.goPage(M.pagesInToc()[1].id)"); page.wait_for_timeout(500)
    check('다른 소분류 → 그 소분류의 탭 그림(기본 하나)', page.evaluate(PANE) == ['기본|0*'], page.evaluate(PANE))
    page.evaluate("App.goPage(M.pagesInToc()[0].id)"); page.wait_for_timeout(400)
    # ⑬ 폰 — v7.0부터 칸은 판 위에 덮이는 서랍(‘보기 ▾’ 메뉴로 열고 닫음 · 맨 왼쪽 단추는 숨음 — v70.py)
    page.set_viewport_size({'width': 700, 'height': 900}); page.wait_for_timeout(500)
    st = page.evaluate("[getComputedStyle(document.querySelector('#cstage > .wbpv')).display, getComputedStyle(document.querySelector('#pvbtn')).display, getComputedStyle(document.querySelector('#st-canvas')).marginLeft]")
    check('폰 폭(700px) → 켜 둔 칸은 서랍으로 보임 · 맨 왼쪽 단추 숨김 · 캔버스 제자리(밀지 않음)', st == ['flex', 'none', '0px'], st)
    page.set_viewport_size({'width': 1456, 'height': 900}); page.wait_for_timeout(300)
    real = [e for e in errs if 'error' in e.split(':')[0]]
    check('콘솔 오류 없음', not real, real)
    b.close(); srv.shutdown()
print('ALL OK' if ok else 'SOME FAILED')
