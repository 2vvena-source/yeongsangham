# v8.6 시험 — 작가 12/18 19:43 ‘아이콘(왕관 등) 클릭 시엔 세부 내용 · 팝업 창은 창 가운데가 아니라 퀘스트창 우측에 붙어서(게임의 퀘스트창처럼) ·
#                              배너는 퀘스트 위젯 목록에선 안 보이게(상세창에서만) · 창 이름은 [상세 내용] · 할 일도 위젯엔 일단 안 보이게’
#   ① 아이콘 누르기 = ‘상세 내용’ 창 · 줄은 펼쳐지지 않음 · 그 줄에 표시(.sel) · 닫으면 풀림 · 아이콘 = 누르는 것(손 모양 · 말풍선 ‘상세 내용’) · Enter
#   ② 창 자리 — 위젯 오른쪽에 붙음(왼쪽 끝 = 위젯 오른쪽 + 8 · 위 = 위젯 위 끝(화면 안으로)) · 폭 480 · 바탕을 칠하지 않음 · 키가 바뀌어도 화면 안
#   ③ 열어 둔 채 다른 퀘스트의 아이콘 = 그 퀘스트로 · 같은 아이콘 = 닫힘 · 빈 바깥 = 닫힘 · 연 바로 뒤의 누르기(두 번 누르기의 둘째)는 닫지 않음
#   ④ 고친 것이 있으면 바깥을 눌러도 닫히지 않음(알림) · Esc = 버림 · [저장] = 저장
#   ⑤ 위젯의 펼친 줄 — 배너 · 할 일 없음(그림 · 할 일이 있어도) · [상세 내용] 단추 · 우클릭 메뉴 ‘상세 내용’ · 상세 내용 창에는 배너 · 할 일 그대로
#   ⑥ 새 퀘스트 창도 오른쪽에(제목 칸에 커서) · 상세 내용은 칸에 커서를 두지 않음
#   ⑦ 오른쪽에 자리가 없으면 왼쪽 · 좁은 창은 전처럼 가운데(바탕도 전처럼) · 창 크기를 바꾸면 다시 놓음 · 원고 곁의 퀘스트도 붙어 열림
#   ⑧ 폰 — 아이콘 톡 = 상세 내용(가운데 · 화면 안) · 콘솔 오류 없음
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__), 'v82.py'), encoding='utf-8').read().split("with sync_playwright() as pw:")[0])

DAY = "(d) => { const t = new Date(); const x = new Date(t.getFullYear(), t.getMonth(), t.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; }"
PIC = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAECAIAAAA8r+mnAAAAFElEQVR4nGP8z4AdMOEQHzwSAEQzAQdXPvUfAAAAAElFTkSuQmCC"
QSEED = f"""(id) => {{ const w = S.items[id], nw = jcopy(w), f = {DAY};
  nw.pages = [{{ id: 'p1', name: '', groups: [], qs: [
    {{ id: 'q1', t: '3화까지 고백 장면 쓰기', m: 1, lv: 7, due: f(3), b: '테라스에서 카일이 처음으로 이름을 부르는 장면.', td: '테라스 장면 초고\\n대사 다듬기\\n소리 내어 읽기', n: '장갑 묘사를 꼭 넣을 것', r: '좋아하는 케이크', p: '주말 반납', star: 1 }},
    {{ id: 'q2', t: '1화 퇴고', lv: 2, due: f(-1) }},
    {{ id: 'q3', t: '조연 이름 정하기', d: 1, da: f(0) }} ] }}];
  nw.x = 96; nw.y = 96; nw.w = 336; nw.h = 420; tx(null, put => put('items', id, nw), {{ quiet: true }}); }}"""
RECT = "(s) => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top), Math.round(q.right), Math.round(q.bottom)]; }"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1400, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    check('판 표시 = 지금 판(v8.6 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [int(x) for x in 'v8.6'[1:].split('.')])
    W(SEED); page.wait_for_timeout(800); W(HIDE)
    page.click('#stview [data-sv="desk"]'); page.wait_for_timeout(700)
    QS = W("() => Story.attach('quest', Canvas.curZone().id)"); page.wait_for_timeout(600)
    W(QSEED, QS); page.wait_for_timeout(600); W(HIDE)
    Q = f'#st-inner .wbw[data-wb="{QS}"]'
    R = lambda s: W(RECT, s)
    def tap(sel):   # 창의 바탕이 화면을 덮고 있어도 그 자리를 누름(사람 손처럼)
        r = R(sel); page.mouse.click((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
    dlg = lambda: W("(() => { const d = document.querySelector('.dlg.qs-dlg'); return d ? [d.querySelector('h3').textContent, document.getElementById('f-t').value] : null; })()")
    sel = lambda: W(f"[...document.querySelectorAll({Q!r} + ' .qs-q.sel')].map(e => e.dataset.q)")
    opened = lambda: W(f"[...document.querySelectorAll({Q!r} + ' .qs-q.open')].map(e => e.dataset.q)")
    qs = lambda: W(f"S.items[{QS!r}].pages[0].qs")
    page.mouse.click(1200, 820); page.wait_for_timeout(200)

    # ① 아이콘 = 상세 내용
    ic = W(f"(() => {{ const i = document.querySelector({Q!r} + ' .qs-q[data-q=\"q1\"] .qs-ic'); const c = getComputedStyle(i); return [i.getAttribute('role'), i.tabIndex, i.dataset.tip, i.dataset.tip2, c.cursor, c.backgroundColor]; }})()")
    check('① 아이콘 = 누르는 것(손 모양 · 말풍선 ‘상세 내용’ · 평소엔 칠한 판 없음)', ic[:5] == ['button', 0, '상세 내용', '메인 퀘스트', 'pointer'] and ic[5] in ('rgba(0, 0, 0, 0)', 'transparent'), ic)
    page.hover(Q + ' .qs-q[data-q="q1"] .qs-ic'); page.wait_for_timeout(350)
    check('① 손을 올리면 옅은 먹 동그라미', W(f"getComputedStyle(document.querySelector({Q!r} + ' .qs-q[data-q=\"q1\"] .qs-ic')).backgroundColor") not in ('rgba(0, 0, 0, 0)', 'transparent'))
    page.click(Q + ' .qs-q[data-q="q1"] .qs-ic'); page.wait_for_timeout(500); page.mouse.move(40, 880); page.wait_for_timeout(250)
    check('① 아이콘을 누르면 ‘상세 내용’ 창(그 퀘스트) · 줄은 펼쳐지지 않음', dlg() == ['상세 내용', '3화까지 고백 장면 쓰기'] and opened() == [], [dlg(), opened()])
    sl = W(f"(() => {{ const e = document.querySelector({Q!r} + ' .qs-q.sel .qs-row'); return e ? [getComputedStyle(e).boxShadow !== 'none', getComputedStyle(e).backgroundColor] : null; }})()")
    check('① 상세 내용이 열린 줄에 표시(포인트 색 왼쪽 줄 + 옅은 바탕)', sel() == ['q1'] and sl and sl[0], [sel(), sl])
    check('⑥ 상세 내용은 칸에 커서를 두지 않음(보는 것이 먼저)', W("document.activeElement === document.querySelector('.dlg.qs-dlg')"))

    # ② 자리
    wr, dr = R(Q), R('.dlg.qs-dlg')
    bd = W("(() => { const b = document.querySelector('.backdrop'); const c = getComputedStyle(b); return [b.classList.contains('qs-bd'), b.classList.contains('see'), c.backgroundColor, c.backdropFilter || c.webkitBackdropFilter || 'none', document.querySelector('.dlg.qs-dlg').dataset.side]; })()")
    check('② 창 = 위젯 오른쪽에 붙음(왼쪽 끝 = 위젯 오른쪽 + 8) · 폭 480', dr[0] == wr[2] + 8 and dr[2] - dr[0] == 480 and bd[4] == 'r', [wr, dr, bd[4]])
    check('② 위 = 위젯 위 끝(창이 길면 화면 안으로 올림) · 화면 밖으로 나가지 않음', (dr[1] == wr[1] or dr[3] == 900 - 12) and dr[1] >= 12 and dr[3] <= 900 - 12 and dr[2] <= 1400 - 12, [wr, dr])
    check('② 바탕을 칠하지 않음(판 · 위젯이 그대로 보임)', bd[0] and bd[1] and bd[2] in ('rgba(0, 0, 0, 0)', 'transparent') and bd[3] == 'none', bd)
    has = W("(() => { const d = document.querySelector('.dlg.qs-dlg'); return [[...d.querySelectorAll('#f-td .qs-tdr:not(.new) textarea')].map(t => t.value), !!d.querySelector('.qs-bnf'), d.querySelector('.qs-props').getBoundingClientRect().height < 44]; })()")
    check('⑤ 상세 내용 창에는 할 일 셋 · 배너 자리 그대로 · 속성 줄 알약 셋이 한 줄', has == [['테라스 장면 초고', '대사 다듬기', '소리 내어 읽기'], True, True], has)
    page.click('#f-td .qs-tdr.new textarea')
    for t in ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟']: page.keyboard.type(t); page.keyboard.press('Enter')
    page.wait_for_timeout(350); d2 = R('.dlg.qs-dlg')
    check('② 창 키가 늘어도 화면 안(위로 올려 다시 놓음)', d2[1] >= 12 and d2[3] <= 900 - 12 and d2[0] == dr[0], [dr, d2])
    page.keyboard.press('Escape'); page.wait_for_timeout(350)
    check('① 닫으면 줄 표시가 풀림 · 저장하지 않은 할 일은 버림', sel() == [] and qs()[0]['td'].count('\n') == 2 and not dlg(), [sel(), qs()[0].get('td')])

    # ③ 다른 아이콘 · 같은 아이콘 · 빈 바깥
    page.click(Q + ' .qs-q[data-q="q1"] .qs-ic'); page.wait_for_timeout(600)
    tap(Q + ' .qs-q[data-q="q2"] .qs-ic'); page.wait_for_timeout(600)
    check('③ 열어 둔 채 다른 퀘스트의 아이콘 = 그 퀘스트로 바뀜(표시도)', dlg() == ['상세 내용', '1화 퇴고'] and sel() == ['q2'], [dlg(), sel()])
    tap(Q + ' .qs-q[data-q="q2"] .qs-ic'); page.wait_for_timeout(500)
    check('③ 같은 아이콘을 또 누르면 닫힘', not dlg() and sel() == [])
    page.click(Q + ' .qs-q[data-q="q3"] .qs-ic'); page.wait_for_timeout(600)
    check('③ 완료한 퀘스트의 ✓ 아이콘도 상세 내용', dlg() == ['상세 내용', '조연 이름 정하기'], dlg())
    page.mouse.click(1250, 840); page.wait_for_timeout(450)
    check('③ 빈 바깥 = 닫힘(작가 앱 창 그대로)', not dlg())
    page.dblclick(Q + ' .qs-q[data-q="q2"] .qs-ic'); page.wait_for_timeout(600)
    check('③ 아이콘을 두 번 눌러도 열린 채(둘째 누르기가 닫지 않음)', dlg() == ['상세 내용', '1화 퇴고'], dlg())
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ④ 고친 것이 있으면 바깥을 눌러도 닫히지 않음
    page.click(Q + ' .qs-q[data-q="q2"] .qs-ic'); page.wait_for_timeout(600)
    page.fill('#f-b', '첫 장면부터 소리 내어 읽기'); page.wait_for_timeout(100)
    page.mouse.click(1250, 840); page.wait_for_timeout(400)
    check('④ 고친 것이 있으면 바깥을 눌러도 닫히지 않음 · 알림', dlg() == ['상세 내용', '1화 퇴고'] and '고친 내용' in (W(TOAST) or '') and W("document.getElementById('f-b').value") == '첫 장면부터 소리 내어 읽기', W(TOAST))
    tap(Q + ' .qs-q[data-q="q1"] .qs-ic'); page.wait_for_timeout(450)
    check('④ 고친 채로는 다른 아이콘을 눌러도 바뀌지 않음(적은 것이 사라지지 않게)', dlg() == ['상세 내용', '1화 퇴고'], dlg())
    W(HIDE); page.click('.dlg .ibtn.primary'); page.wait_for_timeout(500)
    check('④ [저장] = 저장되고 닫힘', not dlg() and qs()[1].get('b') == '첫 장면부터 소리 내어 읽기', qs()[1])
    page.click(Q + ' .qs-q[data-q="q2"] .qs-ic'); page.wait_for_timeout(600)
    page.fill('#f-b', '버릴 글'); page.keyboard.press('Escape'); page.wait_for_timeout(400)
    check('④ Esc = 고친 것을 버리고 닫힘', not dlg() and qs()[1].get('b') == '첫 장면부터 소리 내어 읽기')

    # ⑤ 위젯의 펼친 줄 — 배너 · 할 일 없음
    W(f"async (id) => {{ const bid = await Scrap.keepData({{ data: {PIC!r}, w: 8, h: 4 }}, '배너.png'); const w = S.items[id], nw = jcopy(w); nw.pages[0].qs[0].img = bid; tx(null, put => put('items', id, nw), {{ quiet: true }}); }}", QS); page.wait_for_timeout(500)
    page.click(Q + ' .qs-q[data-q="q1"] .qs-t'); page.wait_for_timeout(450); page.mouse.move(40, 880)
    row = W(f"(() => {{ const e = document.querySelector({Q!r} + ' .qs-q[data-q=\"q1\"]'); return [e.classList.contains('open'), !!e.querySelector('.qs-bn, img'), !!e.querySelector('.qs-td'), !!e.querySelector('.qs-body'), !!e.querySelector('.qs-memo'), !!e.querySelector('.qs-rw'), [...e.querySelectorAll('.qs-act button')].map(x => x.textContent.trim())]; }})()")
    check('⑤ 줄을 누르면 펼침 — 개요 · 메모 · 보상 · [완료] [상세 내용] · 배너 그림 · 할 일은 없음(그림 · 할 일이 있어도)', row == [True, False, False, True, True, True, ['완료', '상세 내용']], row)
    page.click(Q + ' .qs-q[data-q="q1"] .qs-ed'); page.wait_for_timeout(700)
    bn = W("(() => { const f = document.querySelector('.qs-bnf'); return f ? [f.dataset.s, f.querySelector('img').naturalWidth > 0] : null; })()")
    check('⑤ [상세 내용] 단추 = 같은 창 · 배너 그림은 이 창에', dlg() == ['상세 내용', '3화까지 고백 장면 쓰기'] and bn == ['pic', True], [dlg(), bn])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    page.click(Q + ' .qs-q[data-q="q2"] .qs-row', button='right'); page.wait_for_timeout(300)
    ml = W("[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim())")
    check('⑤ 우클릭 메뉴 — ‘상세 내용’(고치기 대신)', any(x.startswith('상세 내용') for x in ml) and not any(x.startswith('고치기') for x in ml), ml)
    page.click('body > .menu button:has-text("상세 내용")'); page.wait_for_timeout(600)
    check('⑤ 메뉴 ‘상세 내용’ = 같은 창(오른쪽에 붙어)', dlg() == ['상세 내용', '1화 퇴고'] and R('.dlg.qs-dlg')[0] == R(Q)[2] + 8, dlg())
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    page.dblclick(Q + ' .qs-q[data-q="q2"] .qs-t'); page.wait_for_timeout(600)
    check('⑤ 줄을 두 번 눌러도 상세 내용(전의 고치기)', dlg() == ['상세 내용', '1화 퇴고'] and opened() == ['q1'], [dlg(), opened()])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    W(f"() => {{ document.querySelector({Q!r} + ' .qs-q[data-q=\"q2\"] .qs-ic').focus(); }}"); page.keyboard.press('Enter'); page.wait_for_timeout(600)
    check('① 아이콘에 초점을 두고 Enter = 상세 내용', dlg() == ['상세 내용', '1화 퇴고'], dlg())
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ⑥ 새 퀘스트
    page.click(Q + ' .qs-add'); page.wait_for_timeout(500)
    nr = R('.dlg.qs-dlg')
    check('⑥ 새 퀘스트 창도 위젯 오른쪽에 · 제목 칸에 커서 · 이름 ‘새 퀘스트’', nr[0] == R(Q)[2] + 8 and W("document.activeElement === document.getElementById('f-t')") and dlg()[0] == '새 퀘스트', [nr, dlg()])
    page.keyboard.type('표지 문구'); page.mouse.click(1250, 840); page.wait_for_timeout(400)
    check('⑥ 새 퀘스트도 적은 것이 있으면 바깥을 눌러도 닫히지 않음', dlg() == ['새 퀘스트', '표지 문구'] and '적은 내용' in (W(TOAST) or ''), W(TOAST))
    page.keyboard.press('Escape'); page.wait_for_timeout(300); W(HIDE)

    # ⑦ 자리가 없으면 왼쪽 · 좁으면 가운데
    W(f"(id) => {{ const w = S.items[id], nw = jcopy(w); nw.x = 800; tx(null, put => put('items', id, nw), {{ quiet: true }}); }}", QS); page.wait_for_timeout(500)
    page.click(Q + ' .qs-q[data-q="q2"] .qs-ic'); page.wait_for_timeout(600)
    wr, dr = R(Q), R('.dlg.qs-dlg')
    check('⑦ 오른쪽에 자리가 없으면 왼쪽에 붙음(오른쪽 끝 = 위젯 왼쪽 − 8)', 1400 - 12 - wr[2] - 8 < 400 and dr[2] == wr[0] - 8 and W("document.querySelector('.dlg.qs-dlg').dataset.side") == 'l', [wr, dr])
    page.set_viewport_size({'width': 1000, 'height': 900}); page.wait_for_timeout(500)
    wr, dr = R(Q), R('.dlg.qs-dlg')
    check('⑦ 창 크기를 바꾸면 다시 놓음(화면 안 · 위젯과 겹치지 않음)', dr[0] >= 12 and dr[2] <= 1000 - 12 and (dr[2] <= wr[0] or dr[0] >= wr[2] or 'qs-bd' not in W("document.querySelector('.backdrop').className")), [wr, dr])
    page.set_viewport_size({'width': 700, 'height': 900}); page.wait_for_timeout(500)
    nb = W("(() => { const b = document.querySelector('.backdrop'), d = document.querySelector('.dlg.qs-dlg'), r = d.getBoundingClientRect(); return [b.classList.contains('qs-bd'), b.classList.contains('see'), getComputedStyle(b).backgroundColor, Math.abs((r.left + r.right) / 2 - innerWidth / 2) < 2, d.style.left]; })()")
    check('⑦ 좁은 창(700) = 전처럼 가운데 · 바탕도 전처럼', nb[0] is False and nb[1] is False and nb[2] not in ('rgba(0, 0, 0, 0)', 'transparent') and nb[3] and nb[4] == '', nb)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    page.set_viewport_size({'width': 1400, 'height': 900}); page.wait_for_timeout(500)
    W(f"(id) => {{ const w = S.items[id], nw = jcopy(w); nw.x = 96; tx(null, put => put('items', id, nw), {{ quiet: true }}); }}", QS); page.wait_for_timeout(400)
    page.click('#stview [data-sv="ms"]'); page.wait_for_timeout(900)
    SW = f'#st-inner .sd-w[data-wb="{QS}"]'
    if W(f"!!document.querySelector({SW!r} + ' .qs-q[data-q=\"q2\"] .qs-ic')"):
        W(f"() => document.querySelector({SW!r}).scrollIntoView({{ block: 'center' }})"); page.wait_for_timeout(300)
        tap(SW + ' .qs-q[data-q="q2"] .qs-ic'); page.wait_for_timeout(600)
        wr, dr = R(SW), R('.dlg.qs-dlg')
        check('⑦ 원고 곁의 퀘스트 — 곁 카드 옆에 붙어 열림(겹치지 않음 · 화면 안)', dlg() == ['상세 내용', '1화 퇴고'] and (dr[2] == wr[0] - 8 or dr[0] == wr[2] + 8) and dr[0] >= 12 and dr[2] <= 1400 - 12, [wr, dr])
        page.keyboard.press('Escape'); page.wait_for_timeout(300)
    else:
        check('⑦ 원고 곁의 퀘스트 — 곁 카드가 보임', False, '곁에 퀘스트 카드가 없음')
    page.click('#stview [data-sv="desk"]'); page.wait_for_timeout(600)

    # ⑧ 폰
    pc = b.new_context(viewport={'width': 390, 'height': 800}, device_scale_factor=2, has_touch=True, is_mobile=True); install_routes(pc); pp = pc.new_page()
    pp.on('pageerror', lambda e: errs.append('phone: ' + str(e))); pp.on('console', lambda m: m.type == 'error' and errs.append('phone: ' + m.text))
    P = pp.evaluate; pp.set_default_timeout(8000)
    pp.goto(URL); pp.wait_for_timeout(1800)
    P(SEED); pp.wait_for_timeout(700)
    P("() => { Story.setView && Story.setView('desk'); }"); pp.wait_for_timeout(500)
    PQ = P("() => Story.attach('quest', Canvas.curZone().id, { quiet: true })"); pp.wait_for_timeout(600)
    P(QSEED, PQ); pp.wait_for_timeout(500)
    P("() => { if (typeof Box !== 'undefined' && Box.open) Box.open(false); }"); pp.wait_for_timeout(400)
    P(f"() => {{ const i = document.querySelector('[data-wb=\"{PQ}\"] .qs-q[data-q=\"q1\"] .qs-ic'); i.scrollIntoView({{ block: 'center' }}); }}"); pp.wait_for_timeout(300)
    pp.tap(f'[data-wb="{PQ}"] .qs-q[data-q="q1"] .qs-ic'); pp.wait_for_timeout(700)
    ph = P("""(() => { const d = document.querySelector('.dlg.qs-dlg'); if (!d) return null; const b = document.querySelector('.backdrop'), r = d.getBoundingClientRect();
      return [d.querySelector('h3').textContent, b.classList.contains('qs-bd'), r.left >= 0 && r.right <= innerWidth + 0.5, r.top >= 0 && r.bottom <= innerHeight + 0.5, document.activeElement && document.activeElement.id]; })()""")
    check('⑧ 폰 — 아이콘 톡 = 상세 내용 · 가운데(붙이지 않음) · 화면 안 · 자판이 바로 뜨지 않음', ph and ph[0] == '상세 내용' and ph[1] is False and ph[2] and ph[3] and ph[4] != 'f-t', ph)
    pp.keyboard.press('Escape'); pp.wait_for_timeout(200)
    pc.close()

    errs2 = [e for e in errs if 'favicon' not in e]
    check('콘솔 오류 없음', not errs2, errs2[:4])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL')
