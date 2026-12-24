# v9.5 시험 — 작가 12/19 19:31 ‘다음 작업도 함께 진행해 주세요’(설계서 1절 다음: 인풋존 탭 · 라벨을 장면 묶음 밖에도 — v9.2 물음 ★붙임)
#   ① 인풋존 탭 — 위 띠 넷째(영상함 · 스크랩존 · 이야기존 · 인풋존 · 안내) · 처음 열면 ‘인풋 › 첫 인풋’ · 이야기존 틀 그대로(작업대 · 화 보드 · 곁 · 조각글 · 장면 묶음)
#      원고 자리 이름만 ‘문서’([작업대 | 화 보드 | 문서] · 문서 복사 · 탭을 문서에 넣기) — 이야기존은 그대로 ‘원고’ · ＋ 위젯 맨 위 = 장면 묶음 · 안내 · 타임라인 · 찾기의 공간 이름
#   ② 위젯 라벨 — 영상 · 링크 · 그림 · 파일 · 문서 · 글(조각글) · 장면 묶음 · 타래 · 우클릭 ‘라벨…’ · 왼쪽 아래 꼬리표(둘 + 나머지 수 · 한 줄 위젯은 수만) · 누르면 고르는 창
#      같은 conf/labels(붙인 수) · 되돌리기 · 원고(문서) 본문 · 텍스트는 빼기 · 찾기에서 #라벨(장면 묶음은 장에 붙은 라벨도)
#   ③ 위 띠 탭 다섯이 좁은 창(1040px)에도 다 보임
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__), 'v90.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
TABS = "[...document.querySelectorAll('#tabsx .ttab')].map(b => b.textContent.trim())"
SV = "[...document.querySelectorAll('#stview button[data-sv]')].map(b => b.textContent.trim())"
WLB = "(id => { const t = document.querySelector(`.wbw[data-wb=\"${id}\"] > .wlb`); return t ? [t.textContent, t.classList.contains('tiny')] : null; })"
ID = "(n => (Labels.all().find(l => l.n === n) || {}).id)"
def row_click(page, name):
    page.evaluate("(n) => { const r = [...document.querySelectorAll('.lbp .lbr')].find(x => x.querySelector('b') && x.querySelector('b').textContent === '#' + n); r.click(); }", name); page.wait_for_timeout(250)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1400, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP)
    check('판 표시 = 지금 판(v9.5 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [int(x) for x in 'v9.5'[1:].split('.')], W("VERSION"))

    # ① 인풋존 탭
    check('① 위 띠 탭 — 영상함 · 스크랩존 · 이야기존 · 인풋존 · 작업존(안내는 v9.9부터 톱니로 · 작업존은 v9.10)', W(TABS) == ['영상함', '스크랩존', '이야기존', '인풋존', '작업존'], W(TABS))
    page.click('#tabsx .ttab[data-t=input]'); page.wait_for_timeout(800); W(HIDE)
    st = W("[M.space(), M.cats().map(c => c.name), M.pages().map(p => [p.name, p.icon]), document.body.classList.contains('vb-story'), document.body.classList.contains('vb-input'), document.querySelector('#tabsx .ttab.on').dataset.t, document.querySelector('#psegs .pseg').textContent]")
    check('① 처음 열면 ‘인풋 › 첫 인풋’(씨앗 그림) · 이야기존 모양(vb-story) · 주소 줄 맨 앞 ‘인풋존’', st == ['input', ['인풋'], [['첫 인풋', 'seeds']], True, True, 'input', '인풋존'], st)
    check('① 보기 셋 — [작업대 | 화 보드 | 문서](원고 자리 = 문서)', W(SV) == ['작업대', '화 보드', '문서'] and W("document.getElementById('stview').hidden") is False, W(SV))
    page.click('#wbadd'); page.wait_for_timeout(350); wm = W(MENU)
    check('① ＋ 위젯 — 맨 위 장면 묶음(인풋의 첫 도구) · 조각글 · 영감 카드 · 무드보드 … 이야기존과 같은 것', wm[0].startswith('장면 묶음') and '만화' in wm[0] and any(x.startswith('조각글') and '문서에 넣기' in x for x in wm) and any(x.startswith('영감 카드') for x in wm) and any(x.startswith('무드보드') for x in wm), wm[:5])
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    z = W("Canvas.curZone().id")
    W("(z) => Canvas.addText(z, 60, 60)", z); page.wait_for_timeout(500); W("document.activeElement && document.activeElement.blur()"); page.keyboard.press('Escape'); page.wait_for_timeout(250); page.keyboard.press('Escape'); page.wait_for_timeout(250)
    pid = W("Object.values(S.items).find(w => w.kind === 'text').id")
    check('① 인풋존의 글 위젯 = 조각글(이야기존과 같은 메모)', W(f"Story.isPiece(S.items['{pid}'])") is True)
    tid = W("Canvas.curTab(Canvas.curPage()).id"); W(HIDE)
    W(f"Story.setHwa('{tid}', true)"); page.wait_for_timeout(500); t1 = W(TOAST)
    check('① 탭을 문서에 넣기 — 알림도 ‘문서’', '탭을 문서에 넣었어요' in t1 and '[화 보드] · [문서]' in t1, t1)
    W("Story.setView('ms')"); page.wait_for_timeout(800)
    ms = W("(() => { const h = document.querySelector('.hwms'); return h ? [h.querySelector('.hwms-copy').textContent.trim(), h.textContent.includes('기본 문서'), h.textContent.includes('원고')] : null; })()")
    check('① 문서 화면 — ‘문서 복사’ · ‘기본 문서’ · ‘원고’ 글자 없음', ms == ['문서 복사', True, False], ms)
    page.click('#tabsx .ttab[data-t=story]'); page.wait_for_timeout(800); W(HIDE)
    check('① 이야기존은 그대로 [작업대 | 화 보드 | 원고]', W(SV) == ['작업대', '화 보드', '원고'] and W("M.pages().map(p => p.name)") == ['첫 작품'], [W(SV), W("M.pages().map(p => p.name)")])
    W("(() => { const t = Canvas.curTab(Canvas.curPage()); Story.setHwa(t.id, true); Story.setView('ms'); })()"); page.wait_for_timeout(800)
    check('① 이야기존 원고 화면 — ‘원고 복사’', W("document.querySelector('.hwms .hwms-copy').textContent.trim()") == '원고 복사')
    W(HIDE); page.click('#tabsx .ttab[data-t=input]'); page.wait_for_timeout(800); W(HIDE)
    check('① 인풋존으로 돌아오면 보던 소분류 · 문서 화면 그대로', W("M.space()") == 'input' and W("Story.curView()") == 'ms' and W(SV)[2] == '문서')
    W("Story.setView('desk')"); page.wait_for_timeout(500)
    gd = W("(() => { Guide.open(true); const t = document.body.innerText; Guide.open(false); return t.includes('인풋존') && t.includes('원고</b> 자리가') || t.includes('원고 자리가'); })()")
    check('① 안내에 인풋존 한 줄(원고 자리가 문서)', gd)
    page.wait_for_timeout(400)

    # ② 위젯 라벨
    W("(z) => Canvas.placeScrap({ links: ['https://example.com/a'], text: '', yt: [], files: [], uploads: [], dirs: 0 }, z, { x: 420, y: 60 })", z); page.wait_for_timeout(700); W(HIDE)
    lid = W("Object.values(S.items).find(w => w.kind === 'link').id")
    sid = W("Shots.create(Canvas.curZone().id, { x: 420, y: 320 }, { name: '겨울 온실 1권' })"); page.wait_for_timeout(600); page.keyboard.press('Escape'); page.wait_for_timeout(400)
    W("async (a) => { const fs = []; for (let i = 1; i <= 3; i++) fs.push(await window.__mk(`p${i}.jpg`, 400, 560, i * 31)); Shots.addFiles(a, fs); }", sid); wait_up(page, W); W(HIDE)
    W("Labels.seed(); Labels.addPack('flutter')"); page.wait_for_timeout(200)
    W(f"(() => {{ const h = document.querySelector('.wbw[data-wb=\"{lid}\"] .wbw-h'); h.dispatchEvent(new MouseEvent('contextmenu', {{ bubbles: true, clientX: 500, clientY: 120 }})); }})()"); page.wait_for_timeout(400)
    m1 = W(MENU)
    check('② 위젯 우클릭 — ‘라벨…’', any(x.startswith('라벨…') for x in m1), m1)
    menu_pick(page, '라벨…'); page.wait_for_timeout(300)
    check('② ‘라벨…’ → 고르는 창(누른 자리 옆)', W("!!document.querySelector('.lbp')"))
    row_click(page, '관계성'); row_click(page, '질투')
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    lw = W(f"S.items['{lid}'].lb"); ids = [W(ID, '관계성'), W(ID, '질투')]
    check('② 붙이면 위젯에 lb(같은 conf/labels의 id) · 붙인 수 +1', lw == ids and W(f"Labels.byId('{ids[0]}').u") == 1, [lw, ids])
    check('② 한 줄짜리 링크 — 꼬리표는 오른쪽에 수만', W(WLB, lid) == ['2', True], W(WLB, lid))
    W(f"(id => {{ const w = S.items[id]; Store.write('items', id, Object.assign({{}}, w, {{ h: 160 }})); }})", lid); page.wait_for_timeout(500)
    check('② 키우면 꼬리표 — 이름 둘', W(WLB, lid) == ['#관계성#질투', False], W(WLB, lid))
    page.click(f'.wbw[data-wb="{lid}"] > .wlb'); page.wait_for_timeout(300)
    on = W("[...document.querySelectorAll('.lbp .lbr.on b')].map(b => b.textContent)")
    check('② 꼬리표를 누르면 그 위젯의 고르는 창(붙은 것 체크)', sorted(on) == ['#관계성', '#질투'], on)
    row_click(page, '눈맞춤'); row_click(page, '보호'); page.keyboard.press('Escape'); page.wait_for_timeout(400)
    check('② 셋 넘으면 둘 + 나머지 수', W(WLB, lid) == ['#관계성#질투+2', False], W(WLB, lid))
    page.keyboard.press('Control+z'); page.wait_for_timeout(500)
    check('② 되돌리기(Ctrl+Z) — 마지막에 붙인 것부터', W(f"S.items['{lid}'].lb.length") == 3, W(f"S.items['{lid}'].lb"))
    can = W(f"[Labels.canW(S.items['{pid}']), Labels.canW(S.items['{sid}']), Labels.canW({{ kind: 'text', ms: 1 }}), Labels.canW({{ kind: 'text', bare: true }}), Labels.canW({{ kind: 'mood' }})]")
    check('② 붙일 수 있는 것 — 조각글 · 장면 묶음 O / 문서(원고) 본문 · 텍스트 · 무드보드 X', can == [True, True, False, False, False], can)
    # 장면 묶음의 장에 라벨 → 찾기에서
    W(f"(async (w) => {{ await Shots.open(w); }})('{sid}')"); page.wait_for_timeout(900)
    page.click('.sx-lbadd'); page.wait_for_timeout(300); row_click(page, '고백 직전'); page.keyboard.press('Escape'); page.wait_for_timeout(300); page.keyboard.press('Escape'); page.wait_for_timeout(1500)
    W("Find.open()"); page.wait_for_timeout(500)
    page.keyboard.type('#관계성'); page.wait_for_timeout(500)
    f1 = W("[...document.querySelectorAll('.drow')].map(r => r.textContent)")
    lt = W(f"Canvas.title(S.items['{lid}'])")
    check('② 찾기 #관계성 — 그 라벨을 붙인 위젯 하나(맞은 글 = #관계성)', len(f1) == 1 and f1[0].startswith(lt) and '#관계성' in f1[0], [lt, f1[:3]])
    W("(() => { const i = document.querySelector('.dlg input'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); })()"); page.keyboard.type('고백 직전'); page.wait_for_timeout(500)
    f2 = W("[...document.querySelectorAll('.drow')].map(r => r.textContent)")
    check('② 찾기 ‘고백 직전’ — 장에 그 라벨이 붙은 장면 묶음', any('겨울 온실 1권' in x for x in f2), f2[:3])
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    # 이름을 바꾸면 꼬리표도
    W(f"Labels.setLabel('{ids[0]}', {{ n: '관계의 온도' }})"); W("document.dispatchEvent(new CustomEvent('labels-changed'))"); W("App.render()"); page.wait_for_timeout(500)
    check('② 라벨 이름을 바꾸면 위젯 꼬리표도', W(WLB, lid)[0].startswith('#관계의 온도'), W(WLB, lid))
    page.wait_for_timeout(800)
    cf = W(f"(window.__fbStore && window.__fbStore.items && window.__fbStore.items['{lid}']) ? window.__fbStore.items['{lid}'].lb : S.items['{lid}'].lb")
    check('② 저장 — 위젯 문서에 lb', isinstance(cf, list) and len(cf) == 3, cf)

    # ③ 좁은 창에도 탭 다섯
    page.set_viewport_size({'width': 1040, 'height': 800}); page.wait_for_timeout(500)
    fit = W("(() => { const ts = [...document.querySelectorAll('#tabsx .ttab')], g = document.querySelector('#gear').getBoundingClientRect(); const last = ts[ts.length - 1].getBoundingClientRect(); return [ts.every(t => t.getBoundingClientRect().width >= 110), last.right <= g.left, ts.length]; })()")
    check('③ 1040px 창 — 탭이 다 보임(톱니와 안 겹침 · 안내 탭은 v9.9부터 톱니로 · v9.10부터 다섯)', fit == [True, True, 5], fit)
    check('콘솔 오류 없음', not errs, errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
