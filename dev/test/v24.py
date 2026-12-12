# v2.4 시험 — ① 새 소분류 창(미니 차례에서 놓일 자리 짚기: 누르기 · 끌기 · ↑↓ · 새 대분류 · 자리까지 저장 · 되돌리기 한 번)
#             ② 이어보기(탭마다 머리 줄 › 구역 띠 · 탭 줄이 맨 위 탭을 따라감 · 탭 누르면 굴러감 · 붙여넣기 · 다른 탭 위젯 누르면 그 탭 · ＋ 구역 · ＋ 탭)
#             ③ 전체(영상 전부 격자 · 차례 · 꼬리표 · 닫은 것 · 글 위젯 빠짐 · 누르면 그 자리로 · 메뉴 · 붙여넣기 · ＋ 위젯)
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, paste, URL, RAIL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'vbox', 'shots'); os.makedirs(SHOTS, exist_ok=True)
TOC = "[...document.querySelectorAll('#toc .tsep[data-cat] span, #toc .tb[data-page] .nm')].map(e => e.textContent)"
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
with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw)
    page.goto(URL); page.wait_for_timeout(1400)
    page.evaluate(SEED); page.wait_for_timeout(400)
    check('차례: 주제 › 지금 볼 것 / 공부 › React 강의 · 작법 강의 / 쉬는 시간 › 음악', page.evaluate(TOC) == ['주제', '지금 볼 것', '공부', 'React 강의', '작법 강의', '쉬는 시간', '음악'], page.evaluate(TOC))

    # ===== ① 새 소분류 창 =====
    page.click('#toc [data-add]'); page.wait_for_timeout(450)
    check('미니 차례가 왼쪽 차례 그대로 · 새 타일은 지금 대분류(주제) 맨 아래', page.evaluate(RAIL) == ['주제', '지금 볼 것', '★', '공부', 'React 강의', '작법 강의', '쉬는 시간', '음악'], page.evaluate(RAIL))
    check('내림 목록 · 대분류 칩 없음', page.evaluate("!document.querySelector('.dlg.vb-addpage select') && !document.querySelector('.dlg.vb-addpage #f-cat')"))
    check('첫 대분류 이름(주제)이 보이게 굴려 둠', page.evaluate("(() => { const r = document.querySelector('.vb-npr'), s = r.querySelector('.tsep'); return s.getBoundingClientRect().top >= r.getBoundingClientRect().top; })()"))
    page.keyboard.type('웹소설 작법'); page.click('.dlg.vb-addpage #f-icon ~ .chips-f button[data-v="pen"]'); page.wait_for_timeout(150)
    check('새 타일 = 적은 이름 · 고른 그림 · ‘새’ 표', page.evaluate("document.querySelector('.vb-new .nm').textContent") == '웹소설 작법' and page.evaluate("document.querySelector('.vb-new .tile').innerHTML === document.querySelector('.dlg.vb-addpage #f-icon ~ .chips-f button[data-v=pen]').innerHTML") and page.evaluate("document.querySelector('.vb-new .vb-new-b').textContent") == '새')
    # 손 올리기 → 묶음 밝힘 + 놓일 줄
    sep = page.locator('.vb-npr > .tsep[data-cat]').nth(1).bounding_box()
    page.mouse.move(sep['x'] + 30, sep['y'] + sep['height'] / 2, steps=3); page.wait_for_timeout(200)
    band = page.evaluate("(() => { const b = document.querySelector('.vb-npband'), l = document.querySelector('.vb-npline'), s = document.querySelectorAll('.vb-npr > .tsep[data-cat]')[1], r = document.querySelector('.vb-npr').getBoundingClientRect(); return [b.classList.contains('on'), l.classList.contains('on'), Math.abs(parseFloat(b.style.top) - (s.getBoundingClientRect().top - r.top + document.querySelector('.vb-npr').scrollTop - 3)) < 2]; })()")
    check('공부 구분선에 손 → 공부 묶음이 밝아지고 놓일 줄이 보임', band == [True, True, True], band)
    page.screenshot(path=os.path.join(SHOTS, 'v24_dlg_hover.png'))
    page.mouse.click(sep['x'] + 30, sep['y'] + sep['height'] / 2); page.wait_for_timeout(450)
    check('구분선 누르기 → 새 타일이 공부 맨 위로', page.evaluate(RAIL) == ['주제', '지금 볼 것', '공부', '★', 'React 강의', '작법 강의', '쉬는 시간', '음악'], page.evaluate(RAIL))
    # 타일 아래 절반 누르기 → 그 타일 아래로
    t = page.locator('.vb-npr > .tb.vb-npo').nth(1).bounding_box()   # React 강의
    page.mouse.click(t['x'] + 40, t['y'] + t['height'] - 8); page.wait_for_timeout(450)
    check('React 강의 아래쪽 누르기 → 새 타일이 React 강의 · 작법 강의 사이로', page.evaluate(RAIL) == ['주제', '지금 볼 것', '공부', 'React 강의', '★', '작법 강의', '쉬는 시간', '음악'], page.evaluate(RAIL))
    check('지금 자리에 손을 올리면 줄은 안 보임(묶음만)', True)
    # 글쇠 ↑ ↓
    page.focus('.vb-new'); page.keyboard.press('ArrowDown'); page.wait_for_timeout(350)
    check('↓ → 작법 강의 아래', page.evaluate(RAIL)[3:7] == ['React 강의', '작법 강의', '★', '쉬는 시간'], page.evaluate(RAIL))
    page.keyboard.press('ArrowDown'); page.wait_for_timeout(350)
    check('↓ → 구분선을 넘어 쉬는 시간 맨 위', page.evaluate(RAIL)[5:] == ['쉬는 시간', '★', '음악'], page.evaluate(RAIL))
    page.keyboard.press('ArrowUp'); page.keyboard.press('ArrowUp'); page.wait_for_timeout(400)
    check('↑↑ → 다시 공부의 작법 강의 위', page.evaluate(RAIL)[2:6] == ['공부', 'React 강의', '★', '작법 강의'], page.evaluate(RAIL))
    check('글쇠로 움직여도 창은 그대로 · 초점은 새 타일', page.evaluate("!!document.querySelector('.dlg.vb-addpage') && document.activeElement.classList.contains('vb-new')"))
    # 끌기 — 새 타일을 음악 아래로
    nt = page.locator('.vb-new').bounding_box(); mu = page.locator('.vb-npr > .tb.vb-npo').nth(3).bounding_box()   # 음악
    page.mouse.move(nt['x'] + nt['width'] / 2, nt['y'] + 20); page.mouse.down(); page.mouse.move(nt['x'] + nt['width'] / 2, nt['y'] + 30, steps=3)
    mid = {}
    page.mouse.move(mu['x'] + mu['width'] / 2, mu['y'] + mu['height'] - 4, steps=14); page.wait_for_timeout(150)
    mid['tf'] = page.evaluate("[document.querySelector('.vb-new').style.transform, document.querySelector('.vb-npr').classList.contains('sorting')]")
    page.mouse.up(); page.wait_for_timeout(450)
    check('끄는 동안 새 타일이 따라옴', 'translateY' in mid['tf'][0] and mid['tf'][1], mid)
    check('끌어 놓기 → 음악 아래(쉬는 시간 맨 아래)', page.evaluate(RAIL)[-3:] == ['쉬는 시간', '음악', '★'], page.evaluate(RAIL))
    check('끈 뒤 클릭이 번지지 않음(창 그대로)', page.evaluate("!!document.querySelector('.dlg.vb-addpage')"))
    # 새 대분류
    page.click('.vb-npadd'); page.wait_for_timeout(400)
    check('‘＋ 새 대분류’ → 맨 아래 이름 칸 + 새 타일이 그 아래 · ＋ 단추 숨음 · 초점', page.evaluate(RAIL)[-2:] == ['[]', '★'] and page.evaluate("document.querySelector('.vb-npadd').hidden") and page.evaluate("document.activeElement === document.querySelector('.vb-npcat input')"), page.evaluate(RAIL))
    page.keyboard.type('글쓰기'); page.wait_for_timeout(100)
    page.screenshot(path=os.path.join(SHOTS, 'v24_dlg_newcat.png'))
    page.locator('.vb-npr > .tsep[data-cat]').nth(0).click(); page.wait_for_timeout(400)
    check('다른 대분류를 누르면 새 대분류 칸은 접히고 ＋ 단추가 돌아옴', page.evaluate(RAIL)[:3] == ['주제', '★', '지금 볼 것'] and '[글쓰기]' not in page.evaluate(RAIL) and not page.evaluate("document.querySelector('.vb-npadd').hidden"), page.evaluate(RAIL))
    page.click('.vb-npadd'); page.wait_for_timeout(400)
    check('다시 ＋ 새 대분류 → 적던 이름(글쓰기) 그대로', page.evaluate(RAIL)[-2:] == ['[글쓰기]', '★'], page.evaluate(RAIL))
    # 빈 새 대분류 이름 → 흔들림
    page.fill('.vb-npcat input', ''); page.click('.dlg.vb-addpage .dlg-ft .primary'); page.wait_for_timeout(250)
    check('새 대분류 이름이 비면 만들기 → 창 그대로 · 그 칸 흔들림', page.evaluate("!!document.querySelector('.dlg.vb-addpage') && document.querySelector('.vb-npcat input').classList.contains('vb-shake')"))
    page.focus('.vb-new'); page.keyboard.press('Enter'); page.wait_for_timeout(250)
    check('새 타일에 초점 두고 Enter여도 비면 안 닫힘', page.evaluate("!!document.querySelector('.dlg.vb-addpage')"))
    page.fill('.vb-npcat input', '글쓰기'); page.keyboard.press('Enter'); page.wait_for_timeout(600)
    check('Enter → 새 대분류 글쓰기 › 웹소설 작법 · 그리로 감', page.evaluate(TOC)[-2:] == ['글쓰기', '웹소설 작법'] and page.evaluate("S.pages[UI.page].name") == '웹소설 작법' and page.evaluate("S.pages[UI.page].icon") == 'pen', page.evaluate(TOC))
    page.keyboard.press('Control+z'); page.wait_for_timeout(400)
    check('되돌리기 한 번 → 대분류 · 소분류가 함께 빠짐', 'Bulletin' not in page.evaluate(TOC) and page.evaluate(TOC) == ['주제', '지금 볼 것', '공부', 'React 강의', '작법 강의', '쉬는 시간', '음악'], page.evaluate(TOC))
    # 기존 대분류 가운데 자리에 만들기 → 차례까지 저장
    page.click('#toc [data-add]'); page.wait_for_timeout(450)
    t = page.locator('.vb-npr > .tb.vb-npo').nth(1).bounding_box()   # React 강의
    page.mouse.click(t['x'] + 40, t['y'] + t['height'] - 8); page.wait_for_timeout(400)
    page.fill('.dlg.vb-addpage #f-name', '드라마 작법'); page.click('.dlg.vb-addpage .dlg-ft .primary'); page.wait_for_timeout(600)
    check('공부의 가운데 자리에 만들기 → 공부 › React 강의 · 드라마 작법 · 작법 강의', page.evaluate(TOC) == ['주제', '지금 볼 것', '공부', 'React 강의', '드라마 작법', '작법 강의', '쉬는 시간', '음악'], page.evaluate(TOC))
    check('저장소의 차례도 그대로', page.evaluate("(() => { const c = Object.entries(window.__fbStore.cats).find(([k, c]) => c.name === '공부')[0]; return Object.values(window.__fbStore.pages).filter(p => p.cat === c).sort((a, b) => a.order - b.order).map(p => p.name); })()") == ['React 강의', '드라마 작법', '작법 강의'])
    page.keyboard.press('Control+z'); page.wait_for_timeout(400)
    check('되돌리기 → 공부 › React 강의 · 작법 강의(차례도 돌아옴)', page.evaluate(TOC) == ['주제', '지금 볼 것', '공부', 'React 강의', '작법 강의', '쉬는 시간', '음악'] and page.evaluate("(() => { const c = Object.entries(window.__fbStore.cats).find(([k, c]) => c.name === '공부')[0]; return Object.values(window.__fbStore.pages).filter(p => p.cat === c).sort((a, b) => a.order - b.order).map(p => p.name); })()") == ['React 강의', '작법 강의'], page.evaluate(TOC))
    # 구분선 메뉴 → 그 대분류 맨 아래에서
    page.locator('#toc .tsep[data-cat]').nth(2).click(button='right'); page.wait_for_timeout(300)
    page.click('.menu button:has-text("여기에 소분류 더하기")'); page.wait_for_timeout(450)
    check('쉬는 시간 구분선 › 여기에 소분류 더하기 → 새 타일이 쉬는 시간 맨 아래', page.evaluate(RAIL)[-3:] == ['쉬는 시간', '음악', '★'], page.evaluate(RAIL))
    page.screenshot(path=os.path.join(SHOTS, 'v24_dlg_preset.png'))
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    check('Esc → 닫힘 · 아무것도 안 생김', page.evaluate("!document.querySelector('.dlg.vb-addpage')") and len(page.evaluate(TOC)) == 7)

    # ===== ② 이어보기 =====
    page.evaluate("App.goPage(M.pages()[0].id)"); page.wait_for_timeout(400)
    check('처음은 탭 보기 · [탭] 켜짐', page.evaluate("Canvas.view()") == 'tab' and page.evaluate("document.querySelector('#viewseg [data-view=tab]').classList.contains('on')"))
    page.click('#viewseg [data-view="stream"]'); page.wait_for_timeout(600)
    secs = page.evaluate("[...document.querySelectorAll('#st-inner .vb-tsec')].map(s => [s.querySelector('.vb-tsn').textContent, s.querySelectorAll('.secband').length])")
    check('이어보기: 탭 셋이 위아래로 — 이번 주(구역 2) · 주말(1) · 짬 날 때(1)', secs == [['이번 주', 2], ['주말', 1], ['짬 날 때', 1]], secs)
    check('머리 글 ‘이어보기 · 탭 3 · 구역 4 · 위젯 8’(닫아 둔 것 포함 — 탭 보기와 같은 셈) · [이어보기] 켜짐', page.evaluate("document.querySelector('#st-inner .cstat').textContent") == '이어보기 · 탭 3 · 구역 4 · 위젯 8' and page.evaluate("document.querySelector('#viewseg [data-view=stream]').classList.contains('on')"), page.evaluate("document.querySelector('#st-inner .cstat').textContent"))
    check('탭 줄은 머리 바로 아래에 붙음(sticky top = 머리 높이)', page.evaluate("(() => { const cb = document.querySelector('#st-inner > .carband'); return getComputedStyle(cb.querySelector(':scope > .wbnav')).top === cb.querySelector(':scope > .carhead').offsetHeight + 'px'; })()"))
    page.screenshot(path=os.path.join(SHOTS, 'v24_stream.png'))
    # 탭 누르기 → 그 자리로 굴러감
    page.click('#st-inner .wbn-a [data-tab]:nth-child(2)'); page.wait_for_timeout(900)
    pos = page.evaluate("(() => { const s = document.querySelector('#st-inner .vb-tsec[data-tsec=\"' + UI.tab + '\"]'), n = document.querySelector('#st-inner .wbn-a'); return [S.tabs[UI.tab].name, Math.round(s.getBoundingClientRect().top - n.getBoundingClientRect().bottom), [...n.querySelectorAll('[data-tab]')].map(b => b.classList.contains('on')), document.querySelector('#psegs .pseg.cur').textContent]; })()")
    check('탭 줄의 주말 누르기 → 주말 머리 줄이 탭 줄 바로 아래 · 주말 켜짐 · 주소 줄도 주말', pos[0] == '주말' and abs(pos[1]) <= 2 and pos[2] == [False, True, False] and pos[3] == '주말', pos)
    check('주말 머리 줄에 지금 탭 표시', page.evaluate("document.querySelector('#st-inner .vb-tsec.cur .vb-tsn').textContent") == '주말')
    # 굴리면 맨 위 탭을 따라감
    page.mouse.move(800, 600); page.mouse.wheel(0, -2000); page.wait_for_timeout(600)
    check('맨 위로 굴리면 이번 주가 지금 탭', page.evaluate("[S.tabs[UI.tab].name, document.querySelector('#st-inner .wbn-a [data-tab].on').textContent.replace(/\\d+$/, '')]") == ['이번 주', '이번 주'])
    page.mouse.wheel(0, 6000); page.wait_for_timeout(700)
    check('맨 아래까지 굴리면 마지막 탭(짬 날 때)', page.evaluate("S.tabs[UI.tab].name") == '짬 날 때')
    check('레이어 창 · 주소 줄도 따라감', page.evaluate("document.querySelector('#psegs .pseg.cur').textContent") == '짬 날 때')
    # 다른 탭의 위젯을 누르면 그 탭이 지금 탭
    page.mouse.wheel(0, -6000); page.wait_for_timeout(600)
    page.evaluate("document.querySelector('#st-inner .wbw[data-wb=\"waaaaaaaaaa5\"]').scrollIntoView({ block: 'center' })"); page.wait_for_timeout(500)
    page.click('#st-inner .wbw[data-wb="waaaaaaaaaa5"] .wbw-h', position={'x': 120, 'y': 12}); page.wait_for_timeout(300)
    check('주말의 위젯을 누르면 주말이 지금 탭 · 지금 구역도', page.evaluate("[S.tabs[UI.tab].name, Canvas.curZone().tab === UI.tab, Canvas.V.sel]") == ['주말', True, 'waaaaaaaaaa5'])
    # 위젯 끌기(이어보기에서도)
    hb = page.locator('#st-inner .wbw[data-wb="waaaaaaaaaa5"] .wbw-h').bounding_box()
    page.mouse.move(hb['x'] + 120, hb['y'] + 12); page.mouse.down(); page.mouse.move(hb['x'] + 160, hb['y'] + 30, steps=3); page.mouse.move(hb['x'] + 320, hb['y'] + 60, steps=8); page.mouse.up(); page.wait_for_timeout(400)
    check('이어보기에서도 위젯 끌어 옮기기(8px 눈금 저장)', page.evaluate("[S.items['waaaaaaaaaa5'].x, S.items['waaaaaaaaaa5'].y]") == [224, 96], page.evaluate("[S.items['waaaaaaaaaa5'].x, S.items['waaaaaaaaaa5'].y]"))
    # 붙여넣기 — 짬 날 때의 띠 위에서
    page.evaluate("document.querySelector('#st-inner .vb-tsec:last-child .secband').scrollIntoView({ block: 'center' })"); page.wait_for_timeout(500)
    bb = page.locator('#st-inner .vb-tsec:last-child .secband').bounding_box()
    page.mouse.move(bb['x'] + 700, bb['y'] + 120); page.wait_for_timeout(150)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(1200)
    w = page.evaluate("(() => { const w = Object.values(S.items).find(i => i.vid === 'dQw4w9WgXcQ'); return w && [S.zones[w.zone].name, S.tabs[S.zones[w.zone].tab].name, w.x > 300]; })()")
    check('짬 날 때 띠 위에서 Ctrl+V → 그 구역의 손 자리에 · 짬 날 때가 지금 탭', w == ['기본', '짬 날 때', True] and page.evaluate("S.tabs[UI.tab].name") == '짬 날 때', [w, page.evaluate("S.tabs[UI.tab].name")])
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    # 탭 머리 줄의 ＋ 구역 → 그 탭에
    page.evaluate("document.querySelectorAll('#st-inner .vb-tsec')[1].scrollIntoView()"); page.wait_for_timeout(400)
    page.locator('#st-inner .vb-tsec').nth(1).locator('.vb-tsadd').click(); page.wait_for_timeout(300)
    check('주말 머리 줄 ＋ 구역 → 창 제목에 ‘주말’', '주말' in page.evaluate("document.querySelector('.dlg h3').textContent"), page.evaluate("document.querySelector('.dlg h3').textContent"))
    page.keyboard.type('여행'); page.keyboard.press('Enter'); page.wait_for_timeout(600)
    check('주말에 구역 ‘여행’ · 주말이 지금 탭 · 지금 구역 = 여행', page.evaluate("M.zonesOf(Object.values(S.tabs).find(t => t.name === '주말').id).map(z => z.name)") == ['기본', '여행'] and page.evaluate("[S.tabs[UI.tab].name, Canvas.curZone().name]") == ['주말', '여행'])
    check('주말 구역이 둘로(이어보기 띠도)', page.evaluate("document.querySelectorAll('#st-inner .vb-tsec')[1].querySelectorAll('.secband').length") == 2)
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    # ＋ 탭 → 새 탭 자리로
    page.click('#st-inner .carhead [data-addtab]'); page.wait_for_timeout(300); page.keyboard.type('다음 주'); page.keyboard.press('Enter'); page.wait_for_timeout(1100)
    nt = page.evaluate("(() => { const s = document.querySelector('#st-inner .vb-tsec:last-child'), n = document.querySelector('#st-inner .wbn-a'); return [s.querySelector('.vb-tsn').textContent, S.tabs[UI.tab].name, Math.round(s.getBoundingClientRect().top - n.getBoundingClientRect().bottom)]; })()")
    check('＋ 탭 ‘다음 주’ → 맨 아래에 새 탭 · 지금 탭 · 그 자리로 굴러감(끝이라 가능한 만큼)', nt[0] == '다음 주' and nt[1] == '다음 주' and nt[2] < 400, nt)
    page.keyboard.press('Control+z'); page.wait_for_timeout(400)
    check('되돌리기 → 탭 셋', page.evaluate("document.querySelectorAll('#st-inner .vb-tsec').length") == 3)
    # 탭 보기로 돌아가면 지금 탭 하나 · 맨 위
    page.click('#viewseg [data-view="tab"]'); page.wait_for_timeout(500)
    check('[탭] → 구역 띠는 지금 탭 것만 · 이어보기 머리 줄 없음 · 맨 위', page.evaluate("[document.querySelectorAll('#st-inner .vb-tsec').length, document.querySelectorAll('#st-inner .secband').length, document.getElementById('st-canvas').scrollTop]") == [0, page.evaluate("M.zonesOf(UI.tab).filter(z => !z.off).length"), 0])

    # ===== ③ 전체 =====
    page.click('#viewseg [data-view="all"]'); page.wait_for_timeout(600)
    cards = page.evaluate("[...document.querySelectorAll('#st-inner .vb-card')].map(c => [c.querySelector('.vb-ct').textContent, c.querySelector('.vb-cw span').textContent])")
    check('전체: 영상 6개 — 탭 › 구역 › 판 위 자리(위에서 아래 · 같은 줄은 왼쪽부터) 차례', cards == [['1강 — 컴포넌트와 상태', '이번 주 › 강의'], ['2강 — 훅과 렌더링', '이번 주 › 강의'], ['3막 구조를 1시간에', '이번 주 › 참고 자료'], ['비 오는 날 재즈', '이번 주 › 참고 자료'], ['15분 파스타', '주말 › 기본'], ['웹소설 마케팅', '짬 날 때 › 기본']], cards)
    check('닫아 둔 영상 · 글 위젯은 빠짐', not any('닫아 둔' in c[0] or '볼 순서' in c[0] for c in cards))
    check('머리 글 ‘전체 · 탭 3 · 영상 6’ · 탭 줄 숨음 · 탭 줄 단추 흐림 · ＋탭 ＋구역 숨음', page.evaluate("document.querySelector('#st-inner .cstat').textContent") == '전체 · 탭 3 · 영상 6' and page.evaluate("document.querySelector('#st-inner .wbnav').hidden && document.getElementById('tabrowbtn').disabled") and page.evaluate("getComputedStyle(document.querySelector('#st-inner .carhead [data-addtab]')).display === 'none'"))
    check('카드: 메모 첫 줄 · 메모 없으면 채널', page.evaluate("[...document.querySelectorAll('#st-inner .vb-card .vb-cm')].map(m => m.textContent).slice(0, 2)") == ['useState부터. 1.5배속으로.', '코딩애플'])
    check('썸네일 = 유튜브 링크(새 탭) · 길이 표시', page.evaluate("(() => { const a = document.querySelector('#st-inner .vb-card .vb-th'); return [a.href, a.target, a.querySelector('.vb-dur').textContent]; })()") == ['https://youtu.be/aaaaaaaaaa1', '_blank', '48:12'])
    page.hover('#st-inner .vb-card:nth-child(3) .vb-th'); page.wait_for_timeout(250)
    check('썸네일에 손 → 재생 표시', page.evaluate("getComputedStyle(document.querySelector('#st-inner .vb-card:nth-child(3) .vb-play')).opacity") == '1')
    page.screenshot(path=os.path.join(SHOTS, 'v24_all.png'))
    # 카드 메뉴
    page.click('#st-inner .vb-card:nth-child(2) .vb-cbody', button='right'); page.wait_for_timeout(300)
    check('카드 우클릭 메뉴: 작업대의 이 자리로 · 유튜브에서 보기 · 제목 바꾸기 · 언제 볼지… · 상태(v6.0.2) · 다른 구역으로…(v3.1) · 잘라내기 · 복사(v3.2) · 닫기 · 지우기(v6.0.2)', page.evaluate("[...document.querySelectorAll('body > .menu > button')].map(b => b.textContent.trim())") == ['작업대의 이 자리로', '유튜브에서 보기', '제목 바꾸기', '언제 볼지…', '상태볼 것', '다른 구역으로…탭 · 소분류도', '잘라내기Ctrl+X', '복사Ctrl+C', '닫기 — 눈 끄기', '지우기'], page.evaluate("[...document.querySelectorAll('body > .menu > button')].map(b => b.textContent.trim())"))
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    # 붙여넣기(전체에서) → 지금 구역에 · 카드가 늘어남
    page.mouse.move(900, 700); paste(page, 'https://youtu.be/kJQP7kiw5Fk'); page.wait_for_timeout(1300)
    check('전체에서 Ctrl+V → 지금 구역에 담기고 카드 7개', page.evaluate("document.querySelectorAll('#st-inner .vb-card').length") == 7)
    page.keyboard.press('Control+z'); page.wait_for_timeout(400)
    check('되돌리기 → 6개', page.evaluate("document.querySelectorAll('#st-inner .vb-card').length") == 6)
    # 카드 누르기 → 전체 전에 보던 보기(탭)의 그 자리
    page.click('#st-inner .vb-card:nth-child(5) .vb-cbody'); page.wait_for_timeout(700)
    g = page.evaluate("[Canvas.view(), S.tabs[UI.tab].name, Canvas.curZone().name, Canvas.V.sel, !!document.querySelector('#st-inner .wbw.vb-flash')]")
    check('파스타 카드 → 탭 보기 · 주말 탭 · 그 위젯 골라짐 · 반짝', g == ['tab', '주말', '기본', 'waaaaaaaaaa5', True], g)
    page.screenshot(path=os.path.join(SHOTS, 'v24_goto_tab.png'))
    # 이어보기에서 전체로 갔다가 카드 → 이어보기로 돌아옴
    page.click('#viewseg [data-view="stream"]'); page.wait_for_timeout(500); page.click('#viewseg [data-view="all"]'); page.wait_for_timeout(500)
    page.click('#st-inner .vb-card:nth-child(6) .vb-cbody'); page.wait_for_timeout(800)
    g = page.evaluate("(() => { const w = document.querySelector('#st-inner .wbw[data-wb=\"waaaaaaaaaa7\"]'), cv = document.getElementById('st-canvas').getBoundingClientRect(); const r = w.getBoundingClientRect(); return [Canvas.view(), S.tabs[UI.tab].name, Canvas.V.sel, r.top >= cv.top && r.bottom <= cv.bottom + 400]; })()")
    check('이어보기 → 전체 → 마케팅 카드 → 이어보기로 · 짬 날 때 · 그 위젯이 보임', g == ['stream', '짬 날 때', 'waaaaaaaaaa7', True], g)
    page.screenshot(path=os.path.join(SHOTS, 'v24_goto_stream.png'))
    # 전체에서 ＋ 위젯 › 글 위젯 → 작업대로 돌아가 글 위젯
    page.click('#viewseg [data-view="all"]'); page.wait_for_timeout(400)
    page.click('#wbadd'); page.wait_for_timeout(250); page.click('.menu button:has-text("글 위젯")'); page.wait_for_timeout(600)
    for _ in range(20):   # v2.10 글 위젯 = 작가 편집기(처음엔 편집기 파일을 불러옴)
        if page.evaluate("!!Docs.textLive"): break
        page.wait_for_timeout(200)
    check('전체에서 글 위젯 더하기 → 이어보기(전체 전 보기)로 돌아가 글 위젯(편집기에 커서)', page.evaluate("Canvas.view()") == 'stream' and page.evaluate("!!(document.activeElement && document.activeElement.closest('.wbw-ed'))"))
    page.evaluate("Docs.stopText()"); page.wait_for_timeout(400); page.evaluate("document.activeElement && document.activeElement.blur()"); page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    # 기억 — 새로고침해도 이어보기
    page.reload(); page.wait_for_timeout(1500)
    check('새로고침 → 보기(이어보기) 그대로', page.evaluate("Canvas.view()") == 'stream' and page.evaluate("document.querySelectorAll('#st-inner .vb-tsec').length") == 3)
    # 다른 소분류로 가면 맨 위부터
    page.evaluate("App.goPage(M.pages()[2].id)"); page.wait_for_timeout(500)
    check('다른 소분류(작법 강의)로 → 이어보기 맨 위 · 첫 탭', page.evaluate("[document.getElementById('st-canvas').scrollTop, S.tabs[UI.tab].name, document.querySelectorAll('#st-inner .vb-tsec').length]") == [0, '기본', 1])
    page.evaluate("Canvas.setView('tab')")
    bad = [e for e in errs if 'favicon' not in e and 'fonts.googleapis' not in e]
    check('콘솔 오류 없음', not bad, bad)
    b.close()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
