# v9.3 시험 — 작가 12/19 14:32 ‘라벨 프리셋도 만들어 줄 수 있습니까?’
#   ① 라벨 묶음 창 — 여섯 묶음(작가님 일곱 갈래 · 설렘 포인트 · 관계 전개 · 인물 매력 · 연출 · 대사 · 소재 · 클리셰) · 라벨마다 뜻 · 더하면 없는 이름만(뜻 · 갈래 g와 함께)
#      이미 있는 이름은 건너뜀(작가가 적은 뜻 그대로) · ‘n개는 이미 있어요’ · 다 들어오면 ‘들어 있음’
#   ② 고르는 창 — 비었을 때 ‘일곱 개로 시작’ · ‘묶음 고르기…’ · 갈래별 머리(묶음 차례 · 그 안은 묶음 차례 · 내 라벨은 가나다) · 끝 줄 ‘묶음에서 더하기…’ · ‘라벨 정리…’
#   ③ 정리 창 — 갈래 머리(수) · ‘묶음에서 더하기…’
#   ④ 보관 용량 — 톱니 › ‘보관 용량’(메뉴에 합계) · 큰 숫자 · 막대 · 갈래 · 큰 것부터 · 요금 한 줄(설계 ‘함 전체 용량 보기’)
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__), 'v90.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
LBS = "(Labels.all().map(l => [l.n, l.g || '', l.d || '']))"
H6 = "[...document.querySelectorAll('.lbp h6')].map(h => h.textContent)"
CARD = "((k) => { const c = document.querySelector(`.lpk[data-k=\"${k}\"]`); return [c.querySelector('h4').textContent, c.querySelectorAll('dl > div').length, c.querySelector('.lpst').textContent, c.querySelector('.lpadd').textContent.trim(), c.querySelector('.lpadd').disabled]; })"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1400, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP)
    W("App.setSpace('scrap')"); page.wait_for_timeout(600); W(HIDE)
    check('판 표시 = 지금 판(v9.3 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and W("VERSION") >= 'v9.3', W("VERSION"))
    wid = W("Shots.create(Canvas.curZone().id, null, { name: '묶음 시험' })"); page.wait_for_timeout(600)
    W("async (a) => { const fs = []; for (let i = 1; i <= 3; i++) fs.push(await window.__mk(`p${i}.jpg`, 400, 560, i * 31)); Shots.addFiles(a, fs); }", wid); wait_up(page, W); W(HIDE)

    # ② 비었을 때
    page.click('.sx-lbadd'); page.wait_for_timeout(300)
    eb = W("[...document.querySelectorAll('.lbe .lbs')].map(b => b.textContent.trim())")
    check('② 비었을 때 두 길 — ‘일곱 개로 시작’ · ‘묶음 고르기…’', eb == ['일곱 개로 시작', '묶음 고르기…'], eb)
    page.keyboard.type('엇갈림'); page.keyboard.press('Enter'); page.wait_for_timeout(250)
    page.keyboard.type('비 오는 날'); page.keyboard.press('Enter'); page.wait_for_timeout(250)
    check('② 손으로 만든 두 라벨(엇갈림 · 비 오는 날)', sorted(x[0] for x in W(LBS)) == ['비 오는 날', '엇갈림'], W(LBS))
    page.click('.lbp .lbpk'); page.wait_for_timeout(400)

    # ① 묶음 창
    ks = W("[...document.querySelectorAll('.lpdlg .lpk')].map(c => c.dataset.k)")
    check('① 묶음 창 — 여섯 묶음(차례)', ks == ['base', 'flutter', 'arc', 'charm', 'craft', 'trope'], ks)
    c1 = W(CARD, 'flutter')
    check('① 설렘 포인트 — 8개 · 뜻까지 · [더하기]', c1 == ['설렘 포인트', 8, '', '더하기', False] and W("document.querySelector('.lpk[data-k=\"flutter\"] dd').textContent").startswith('몸 사이 거리'), c1)
    c2 = W(CARD, 'arc')
    check('① 관계 전개 — ‘엇갈림’은 이미 있음 → ‘1개는 이미 있어요’ · [7개 더하기]', c2[2] == '1개는 이미 있어요' and c2[3] == '7개 더하기', c2)
    page.click('.lpk[data-k="flutter"] .lpadd'); page.wait_for_timeout(400)
    c1b = W(CARD, 'flutter'); L = W(LBS)
    check('① 더하면 8개가 뜻 · 갈래(flutter)와 함께 · 카드는 ‘모두 들어 있어요’ · ‘들어 있음’(누를 수 없음) · 알림', c1b[2:] == ['모두 들어 있어요', '들어 있음', True] and sum(1 for x in L if x[1] == 'flutter' and x[2]) == 8 and '8개' in W(TOAST), [c1b, len(L), W(TOAST)])
    page.click('.lpk[data-k="arc"] .lpadd'); page.wait_for_timeout(400)
    L = W(LBS); ex = [x for x in L if x[0] == '엇갈림']
    check('① 관계 전개 — 7개만 더함 · 손으로 만든 ‘엇갈림’은 그대로(뜻 비어 있음 · 한 개)', len(ex) == 1 and ex[0][2] == '' and sum(1 for x in L if x[1] == 'arc') == 7, ex)
    page.click('.lpk[data-k="base"] .lpadd'); page.wait_for_timeout(400)
    check('① 작가님 일곱 갈래 — 일곱 이름이 뜻과 함께', sum(1 for x in W(LBS) if x[1] == 'base' and x[2]) == 7)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('① Esc = 묶음 창만 닫힘', W("!document.querySelector('.lpdlg') && !!document.querySelector('.sx-bd')"))

    # ② 갈래별 고르는 창
    page.click('.sx-lbadd'); page.wait_for_timeout(300)
    h6 = W(H6)
    check('② 갈래별 머리 — 자주 쓰는 것(손으로 붙인 둘) 다음 묶음 차례 · 내 라벨은 남은 것이 없어 빠짐', h6 == ['자주 쓰는 것', '작가님 일곱 갈래', '설렘 포인트', '관계 전개'], h6)
    first = W("(() => { const hs = [...document.querySelectorAll('.lbp h6')], h = hs.find(x => x.textContent === '관계 전개'); let n = h.nextElementSibling, out = []; while (n && n.tagName !== 'H6') { out.push(n.querySelector('b').textContent); n = n.nextElementSibling; } return out; })()")
    oft = W("(() => { const h = document.querySelector('.lbp h6'); let n = h.nextElementSibling, out = []; while (n && n.tagName !== 'H6') { out.push(n.querySelector('b').textContent); n = n.nextElementSibling; } return out; })()")
    check('② 관계 전개 갈래 — 묶음 차례(첫 만남 → 오해 → 계약 · 거래 …) · 자주 쓰는 것에 있는 #엇갈림은 거기에만(두 번 안 나옴)', first[:3] == ['#첫 만남', '#오해', '#계약 · 거래'] and len(first) == 7 and '#엇갈림' in oft, [first, oft])
    W("(() => { const r = [...document.querySelectorAll('.lbp .lbr')].find(b => b.textContent.includes('#눈맞춤')); r.click(); })()"); page.wait_for_timeout(200)
    W("(() => { const r = [...document.querySelectorAll('.lbp .lbr')].find(b => b.textContent.includes('#복선')); r && r.click(); })()"); page.wait_for_timeout(200)
    h6b = W(H6)
    check('② 하나 붙이면 ‘자주 쓰는 것’이 맨 위', h6b[0] == '자주 쓰는 것', h6b)
    page.keyboard.type('정적'); page.wait_for_timeout(250)
    hit = W("[...document.querySelectorAll('.lbp .lbr:not(.lbn) b')].map(b => b.textContent)")
    check('② 찾기는 뜻까지 — ‘정적’ → #고백 직전(말이 목까지 차오른 정적)', hit == ['#고백 직전'], hit)
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    fb = W("[...document.querySelectorAll('.lbp .lbf button')].map(b => b.textContent.trim())") if W("!!document.querySelector('.lbp')") else None
    page.click('.sx-lbadd'); page.wait_for_timeout(300)
    fb = W("[...document.querySelectorAll('.lbp .lbf button')].map(b => b.textContent.trim())")
    check('② 끝 줄 두 단추 — ‘묶음에서 더하기…’ · ‘라벨 정리…’', fb == ['묶음에서 더하기…', '라벨 정리…'], fb)

    # ③ 정리 창
    page.click('.lbp .lbed'); page.wait_for_timeout(400)
    gh = W("[...document.querySelectorAll('.lbdlg .lbgh')].map(g => g.textContent)")
    check('③ 정리 창 — 갈래 머리(수) · 손으로 만든 #엇갈림은 이름이 같아 관계 전개(8)에', gh == ['작가님 일곱 갈래7', '설렘 포인트8', '관계 전개8', '내 라벨1'], gh)
    rows = W("[...document.querySelectorAll('.lbdlg .lbrow')].length")
    check('③ 줄 = 라벨 수(24)', rows == 24 == len(W(LBS)), rows)
    page.click('.lbdlg .lbpk2'); page.wait_for_timeout(400)
    check('③ 정리 창의 ‘묶음에서 더하기…’ → 묶음 창이 위에', W("!!document.querySelector('.lpdlg')"))
    page.click('.lpk[data-k="trope"] .lpadd'); page.wait_for_timeout(300); page.keyboard.press('Escape'); page.wait_for_timeout(400)
    gh2 = W("[...document.querySelectorAll('.lbdlg .lbgh')].map(g => g.textContent)")
    check('③ 묶음 창을 닫으면 정리 창이 새로(소재 · 클리셰 8)', '소재 · 클리셰8' in gh2 and W("document.querySelectorAll('.lbdlg .lbrow').length") == 32, gh2)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    page.wait_for_timeout(800)
    conf = W("(window.__fbStore && window.__fbStore.conf && window.__fbStore.conf.labels) ? window.__fbStore.conf.labels.list.length : (S.conf.labels.list.length)")
    check('함 전체 conf/labels에 저장(32)', conf == 32, conf)
    # ④ 보관 용량(톱니 › 보관 용량)
    page.keyboard.press('Escape'); page.wait_for_timeout(500)   # 묶음 창 닫기
    W("async (z) => { const f = new File([new Uint8Array(2 * 1048576)], '대본 초안.hwp', { type: 'application/octet-stream' }); Canvas.placeScrap({ links: [], text: '', yt: [], files: [], uploads: [f], dirs: 0 }, z, { x: 60, y: 900 }); }", W("Canvas.curZone().id")); page.wait_for_timeout(1500); wait_up(page, W, 20000); W(HIDE)
    sc = W("Usage.scan()"); sz = W(f"S.items['{wid}'].sz")
    check('④ 셈 — 장면 묶음 1개(sz) · 파일 1개(2MB) · 합계', sc['shots'] == [1, sz] and sc['files'] == [1, 2 * 1048576] and sc['total'] == sz + 2 * 1048576, sc)
    page.click('#gear'); page.wait_for_timeout(300); gm = W(MENU)
    us = [x for x in gm if x.startswith('보관 용량')]
    check('④ 톱니 메뉴에 ‘보관 용량’ + 합계', len(us) == 1 and us[0].endswith(W("Usage.sizeText(Usage.total())")), [us, gm[-6:]])
    menu_pick(page, '보관 용량'); page.wait_for_timeout(400)
    d = W("(() => { const d = document.querySelector('.dlg.usdlg'); return d ? [d.querySelector('.us-big b').textContent + d.querySelector('.us-big span').textContent, [...d.querySelectorAll('.us-k dt')].map(x => x.textContent), [...d.querySelectorAll('.us-top li b')].map(x => x.textContent), d.querySelectorAll('.us-bar i').length] : null; })()")
    check('④ 보관 용량 창 — 큰 숫자 = 합계 · 갈래(장면 묶음 · 파일 · 그림 위젯) · 큰 것부터(파일이 먼저) · 막대 둘', d and d[0] == W("Usage.sizeText(Usage.total())") and d[1] == ['장면 묶음', '파일', '그림 위젯'] and d[2][0] == '대본 초안.hwp' and d[3] == 2, d)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('콘솔 오류 없음', not errs, errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
