# v9.16 시험 — v9.15 검수에서 나온 것 셋: ‘#원고 금요일까지’ 알아듣기 · 이 쪽만 새로 짜기(와 책 전체에) · 그림은 어디서나 그림만
#   작가 12/27 12:37 ‘#원고 금요일까지 라고 치면 안됨. 어떻게 해야됨? 그냥#금요일까지 해도 안됨’
#   작가 12/27 12:37 ‘[ 이쪽만 ] >> 전체적으로 적용되는 것도 있었으면 함(이쪽만 아예 새로 만드는 느낌도 가능했으면 하다는 것임)’
#   작가 12/27 12:37 ‘사전과 돌아보기의 그림도 테두리 없이 >> 이것도 그렇게 해주세요! 그림이 들어가는 모든곳 다 살펴봐주세요’
#   ① 읽는 표 — 하루를 정해 놓고(12/27 일 · 12/30 수 · 1/31 · 윤년) 사람이 쓰는 꼴 예순 가지   ② 예정 줄 — 치는 동안 알약 · Enter · 태그와 기한만 쓴 줄 · 있던 줄에 덧붙이기 · 여러 줄 붙여넣기 · 잘못 읽지 않기
#   ③ 다른 곳에서도 — 의뢰서 제목 · [＋ 퀘스트] · 표지의 바로 적기 · 태그 창   ④ v9.15에서 글로 남은 줄 — 책을 펼 때 한 번만 바뀜
#   ⑤ [쪽 새로 짜기] — 제목 옆 알약 셋 · 지금 모양에서 · 빈 쪽에서(칸 줄 · 제목부터 쓰기) · 차례 · 빼기 · 뺀 칸 다시 · 그림 자리 · 다른 쪽은 그대로   ⑥ 다른 틀에서 · 책 전체에 · 책의 틀로 · 전에 짜 둔 모양으로 · 제목 하나를 모든 쪽에 · 되돌리기 · 바로 앞의 짜임으로(v9.16.1 — 알림이 사라진 뒤에도)
#   ⑦ 남는 것 — 저장 · 다시 펼침 · 새로고침 · 베껴 붙이기 · 백업 · 틀 바꾸기 · 저장소의 나쁜 값 · 저장소가 거절한 쓰기 없음   ⑧ 함께 쓰는 곳 — [편집](조각을 놓은 쪽) · 퀘스트의 의뢰서와 목록 · 표지   ⑨ 좁은 화면 · 어두운 화면
#   ⑩ 그림은 그림만 — 사전 · 돌아보기 · 장면 묶음(위젯 · 큰 그림 · 띠 · 한눈에 · 쟁반) · 그림 · 파일 · 링크 위젯 · 타래(판 · 창) · 보기 창(작게 · 크게) · 상자 · 무드보드 · 퀘스트 배너 · 카드 · 휴지통 — 선 없음 · 테 없음 · 띠 없음   ⑪ 라벨 붙인 그림 위젯이 사전에 그림으로   ⑫ 콘솔 오류 없음
import os, sys, json, io, re as _re, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
exec(open(os.path.join(HERE, 'v915.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
LID = "(n => (Labels.all().find(l => l.n === n) || {}).id)"
RD = "([s, n]) => { const r = BView.read(s, n); return [r.h, r.tg.join('/'), r.due]; }"
CAPS = "(s) => [...document.querySelectorAll(`.dx-pg.${s} .bk-fd`)].map(x => x.querySelector('.cn').textContent)"
FR = "(i) => { const e = Book.view.body.ents[i]; return e.fr || null; }"
TOAST = "(document.querySelector('.toast') || { textContent: '' }).textContent"
# 그림 둘레 — 선 굵기의 합 · 0 0 0 Npx 테(그림자로 그린 선) · 칸과 그림의 바탕이 비치는 정도(0 = 종이 그대로)
BARE = """(L) => { const al = c => { const m = /rgba?\\(([^)]+)\\)/.exec(c); if (!m) return c === 'transparent' ? 0 : 1; const p = m[1].split(',').map(Number); return p.length > 3 ? p[3] : 1; }, ring = v => /(?:^|[\\s)])0px 0px 0px [1-9][\\d.]*px/.test(v);
  return L.map(([n, box, im, cover]) => { const b = document.querySelector(box); if (!b) return [n, '칸 없음']; const i = im ? b.querySelector(im) : b; if (!i) return [n, '그림 없음']; const s = getComputedStyle(b), t = getComputedStyle(i), a = getComputedStyle(b, '::after'), bad = [];
    ['Top', 'Right', 'Bottom', 'Left'].forEach(d => { if (parseFloat(s[`border${d}Width`]) > 0) bad.push('칸 선 ' + d); if (parseFloat(t[`border${d}Width`]) > 0) bad.push('그림 선 ' + d); }); if (ring(s.boxShadow)) bad.push('칸 테 ' + s.boxShadow); if (ring(t.boxShadow)) bad.push('그림 테 ' + t.boxShadow); if (a.content !== 'none' && ring(a.boxShadow) && parseFloat(a.width) > b.clientWidth * .8) bad.push('덮은 테');
    if (!cover && al(s.backgroundColor) > 0) bad.push('띠 색 ' + s.backgroundColor); if (!cover && im && al(t.backgroundColor) > 0) bad.push('그림 바탕 ' + t.backgroundColor); return [n, bad.join(' · ')]; }).filter(x => x[1]); }"""
def says(page, W, sel, text): page.click(sel); page.keyboard.type(text)
def menu_txt(W): return W("[...document.querySelectorAll('body > .menu button')].map(b => (b.querySelector('span') || b).textContent)")
def pick(page, text): page.click(f'body > .menu button:has-text("{text}")'); page.wait_for_timeout(350)
def pill(page, side, fid, k): page.hover(f'.dx-pg.{side} .bk-fd[data-f="{fid}"] .cn'); page.wait_for_timeout(120); page.click(f'.dx-pg.{side} .bk-fd[data-f="{fid}"] [data-{k}]'); page.wait_for_timeout(300)
def undo(page): page.click('.toast .tact:last-child'); page.wait_for_timeout(350)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1456, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP); W(RGB)
    check('판 표시 = 지금 판(v9.16 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')][:2] >= [9, 16], W("VERSION"))
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(600); z = W("Canvas.curZone().id")

    # ---------- ① 읽는 표 ----------
    F1 = '2027-01-01'; N1 = '2026-12-27T12:40:00'
    T1 = {'#원고 금요일까지': ('원고', '원고', F1), '#금요일까지': ('금요일까지', '', F1), '금요일까지': ('금요일까지', '', F1), '3화 초고 #원고 금요일까지': ('3화 초고', '원고', F1), '4화 초고 #금요일까지': ('4화 초고', '', F1), '5화 금요일 까지': ('5화', '', F1), '6화 #원고 금욜까지': ('6화', '원고', F1),
          '7화 #원고,금요일까지': ('7화', '원고', F1), '8화 #원고 #금요일까지': ('8화', '원고', F1), '9화#원고 금요일까지': ('9화', '원고', F1), '10화 초고 금요일까지 #원고': ('10화 초고', '원고', F1), '11화#원고#금요일까지': ('11화', '원고', F1), '#내일까지 #급함': ('급함', '급함', '2026-12-28'), '#원고 1/5까지': ('원고', '원고', '2027-01-05'), '#원고 #연재': ('원고 연재', '원고/연재', ''),
          '표지 시안 내일 오후 3시까지': ('표지 시안 오후 3시까지', '', '2026-12-28'), '내일까지 표지': ('표지', '', '2026-12-28'), '장 보기 오늘까지!': ('장 보기', '', '2026-12-27'), '(금요일까지) 원고 보내기': ('원고 보내기', '', F1), '원고 보내기 (금요일까지)': ('원고 보내기', '', F1), '초고, 금요일까지': ('초고', '', F1), '초고 - 금요일까지': ('초고', '', F1),
          '다음 주 금요일까지 콘티': ('콘티', '', F1), '다음주금요일까지 콘티': ('콘티', '', F1), '이번 주까지 정리': ('정리', '', '2026-12-27'), '다음 주말까지': ('다음 주말까지', '', '2027-01-03'), '주말까지 대청소': ('대청소', '', '2026-12-27'), '1월 5일까지 투고': ('투고', '', '2027-01-05'), '1월5일(화)까지 투고': ('투고', '', '2027-01-05'), '1/5 화요일까지 투고': ('투고', '', '2027-01-05'),
          '2027-01-05까지 투고': ('투고', '', '2027-01-05'), '27.1.5까지 투고': ('투고', '', '2027-01-05'), '2027년 1월 5일까지 투고': ('투고', '', '2027-01-05'), '5일까지 투고': ('투고', '', '2027-01-05'), '31일까지 투고': ('투고', '', '2026-12-31'), '1월 말까지 투고': ('투고', '', '2027-01-31'), '1월까지 투고': ('투고', '', '2027-01-31'), '월말까지 정산': ('정산', '', '2026-12-31'), '연말까지 정산': ('정산', '', '2026-12-31'),
          '이번 달 안에 정산': ('정산', '', '2026-12-31'), '사흘 안에 답장': ('답장', '', '2026-12-30'), '3일 안에 답장': ('답장', '', '2026-12-30'), '일주일 안에 답장': ('답장', '', '2027-01-03'), '2주 뒤까지 답장': ('답장', '', '2027-01-10'), '한 달 안에 답장': ('답장', '', '2027-01-27'), '자료 D-3': ('자료', '', '2026-12-30'), '자료 D-day': ('자료', '', '2026-12-27'), '1/5 18:00까지 접수': ('18:00까지 접수', '', '2027-01-05'), '목요일까지는 꼭 보내기': ('꼭 보내기', '', '2026-12-31')}
    wrong = {k: W(RD, [k, N1]) for k, v in T1.items() if W(RD, [k, N1]) != list(v)}
    check('① 읽는 표 — #원고 금요일까지 · #금요일까지 · 붙여 쓴 것 · 띄어 쓴 것 · 금욜 · 괄호 · 시각은 글에 · 날짜 꼴 · 며칠 안에 · D-3 (일요일에)', not wrong, wrong)
    KEEP = ['12화 금요일', '이 일까지 끝내기', '지금까지 쓴 것 모으기', '여기까지 읽음', '3화까지 쓰기', 'https://a.kr/x#top 읽기', '#3 번 문항', '#', '토요일 약속 잡기', '2/30까지 뭐', '13/1까지', '1.5까지 뭐', '평점 3.5까지 올리기', '인물 셋까지 정하기', '밤까지 쓰기', '2월 29일까지 뭐', '색은 a#b 그대로', '금요일까지만 기다리기']
    wrong = {k: W(RD, [k, N1]) for k in KEEP if W(RD, [k, N1]) != [k, '', '']}
    check('① 날짜가 아닌 ‘까지’ · 숫자 · 주소 속의 # · 없는 날은 쓴 그대로', not wrong and W(RD, ['C# 공부 #공부', N1]) == ['C# 공부', '공부', ''], wrong)
    T2 = [('초고 금요일까지', '2026-12-30T09:00:00', '2027-01-01'), ('초고 수요일까지', '2026-12-30T09:00:00', '2026-12-30'), ('초고 화요일까지', '2026-12-30T09:00:00', '2027-01-05'), ('초고 이번 주까지', '2026-12-30T09:00:00', '2027-01-03'), ('초고 다음 주까지', '2026-12-30T09:00:00', '2027-01-10'), ('초고 한 달 안에', '2027-01-31T09:00:00', '2027-02-28'), ('초고 31일까지', '2027-02-10T09:00:00', '2027-03-31'), ('초고 2월 29일까지', '2028-02-10T09:00:00', '2028-02-29'), ('초고 12/25까지', '2026-12-27T09:00:00', '2026-12-25'), ('초고 12/1까지', '2026-12-27T09:00:00', '2027-12-01')]
    wrong = [(s, n, W(RD, [s, n])[2]) for s, n, d in T2 if W(RD, [s, n])[2] != d]
    check('① 오늘이 다른 날이어도 — 이번 주에 지난 요일은 다음 주 · 달 끝 · 윤년 · 막 지난 날은 그대로, 오래 지난 날은 내년', not wrong, wrong)

    # ---------- ② 예정 줄 ----------
    w = newbook(page, W, z, 'quest', '할 일 수첩', False); page.wait_for_timeout(500)
    td = dt.date.today(); fri = td + dt.timedelta(days=(4 - td.weekday()) % 7); FR0 = key(fri)
    check('② 예정 — 빈 책은 쓰는 줄에 커서 · 아래 도움말에 쓰는 본보기 한 줄', 'bv-nw' in W(ACT)[0] and '3화 초고 #원고 금요일까지' in W("document.querySelector('.bv-tip').textContent"), W("document.querySelector('.bv-tip').textContent"))
    PV = "(() => { const p = document.querySelector('.bv-ln.new .bv-ps.pv'); return p.hidden ? null : [[...p.querySelectorAll('.bv-tg')].map(x => x.textContent), (p.querySelector('.qs-due') || {}).textContent || '']; })()"
    page.keyboard.type('#원고'); page.wait_for_timeout(150); a = W(PV); page.keyboard.type(' 금요일'); page.wait_for_timeout(120); a2 = W(PV); page.keyboard.type('까지'); page.wait_for_timeout(150); a3 = W(PV)
    check('② 치는 동안 — 알아들은 #태그가 줄 끝에 먼저 보이고, ‘까지’를 마치는 순간 D-day도', a == [['#원고'], ''] and a2 == [['#원고'], ''] and a3 and a3[0] == ['#원고'] and _re.match(r'^(D-\d+|오늘)$', a3[1]), [a, a2, a3])
    page.keyboard.press('Enter'); page.wait_for_timeout(150)
    check('② ‘#원고 금요일까지’ + Enter — 태그 #원고 · 기한 금요일 · 줄의 이름은 ‘원고’ · 알약은 걷히고 커서는 다음 줄', W(ES) == [['원고', 'plan', FR0, 0, 0, '원고']] and W(PV) is None and 'bv-nw' in W(ACT)[0], W(ES))
    page.keyboard.type('#금요일까지'); page.keyboard.press('Enter'); page.keyboard.type('3화 초고#원고#내일까지'); page.keyboard.press('Enter'); page.wait_for_timeout(150)
    check('② ‘#금요일까지’ — 태그가 아니라 기한 · 붙여 써도', W(ES)[1:] == [['금요일까지', 'plan', FR0, 0, 0, ''], ['3화 초고', 'plan', key(td + dt.timedelta(days=1)), 0, 0, '원고']], W(ES))
    page.keyboard.type('그냥 할 일'); page.keyboard.press('Enter'); page.wait_for_timeout(100); n = ln(page, '그냥 할 일'); page.click(f'.bv-ln:nth-child({n}) .bv-t'); page.keyboard.press('End'); page.keyboard.type(' #조사 모레까지'); page.wait_for_timeout(180)
    lv = W("(n) => { const l = document.querySelector(`.bv-ln:nth-child(${n})`); return [[...l.querySelectorAll('.bv-tg')].map(x => x.textContent), !!l.querySelector('.qs-due')]; }", n); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    check('② 있던 줄에 덧붙여도 — 치는 동안 그 줄의 칸에 먼저 보이고, Enter에 붙음', lv == [['#조사'], True] and W(ONE, '그냥 할 일') == ['plan', key(td + dt.timedelta(days=2)), 0, 0, '조사'], [lv, W(ES)])
    page.click('.bv-nw'); paste(page, '- 표지 시안 #표지 내일까지\n- #금요일까지\n· 장 보기'); page.wait_for_timeout(300)
    check('② 여러 줄 붙여넣기 — 줄마다 따로 읽음', [e for e in W(ES)[-3:]] == [['표지 시안', 'plan', key(td + dt.timedelta(days=1)), 0, 0, '표지'], ['금요일까지', 'plan', FR0, 0, 0, ''], ['장 보기', 'plan', '', 0, 0, '']], W(ES)[-3:])
    page.click('.bv-ln:nth-child(2) .bv-t'); page.wait_for_timeout(80); W("document.activeElement.blur()"); page.wait_for_timeout(200); w2 = W(ES)[1]
    page.click('.bv-ln:nth-child(2) .bv-p.due'); page.wait_for_timeout(300); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('② 이름이 된 ‘금요일까지’를 눌러 보기만 해서는 다시 읽지 않음(기한도 이름도 그대로)', w2 == ['금요일까지', 'plan', FR0, 0, 0, ''] and W(ES)[1] == w2, W(ES)[1])

    # ---------- ③ 다른 곳에서도 ----------
    page.click('.bk-add'); page.wait_for_timeout(350); page.keyboard.type('#연락 내일까지'); page.keyboard.press('Enter'); page.wait_for_timeout(600)
    e = W("Book.view.body.ents.find(x => (x.tg || []).includes('연락'))"); check('③ [＋ 퀘스트]로 만든 것도 — 이름 자리에 써도 태그와 기한', bool(e) and e['h'] == '연락' and e.get('due') == key(td + dt.timedelta(days=1)), e)
    page.click('.dx-h1'); page.keyboard.press('End'); page.keyboard.type(' 두 통 #급함'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    e = W("Book.view.body.ents.find(x => (x.tg || []).includes('급함'))"); check('③ 의뢰서의 제목을 고치며 덧붙인 #태그도', bool(e) and e['h'] == '연락 두 통' and sorted(e['tg']) == ['급함', '연락'] and e.get('due') == key(td + dt.timedelta(days=1)), e)
    page.click('.dx-tabs [data-dst="plan"]'); page.wait_for_timeout(300); n = ln(page, '장 보기'); page.hover(f'.bv-ln:nth-child({n})'); page.click(f'.bv-ln:nth-child({n}) .bv-p.tg'); page.wait_for_timeout(300); page.keyboard.type('금요일까지'); page.keyboard.press('Enter'); page.wait_for_timeout(300)
    check('③ 태그 창에 날짜를 써도 — 태그가 아니라 기한으로', W(ONE, '장 보기') == ['plan', FR0, 0, 0, ''], W(ONE, '장 보기')); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    W("Book.close()"); page.wait_for_timeout(500); box = f'.wbw[data-wb="{w}"] .bk-dump input'
    if W("(s) => !!document.querySelector(s)", box):
        page.click(box); page.keyboard.type('#급함 금요일까지'); page.keyboard.press('Enter'); page.wait_for_timeout(900)
        e = W(BODY, w)['ents'][-1]; check('③ 판의 표지에서 바로 적어도', e['h'] == '급함' and e.get('tg') == ['급함'] and e.get('due') == FR0 and '#급함' in W(TOAST), [e, W(TOAST)])
    else: check('③ 판의 표지에 바로 적는 칸이 있음', False, box)

    # ---------- ④ v9.15에서 글로 남은 줄 ----------
    A0 = int(dt.datetime(2026, 12, 27, 2, 30).timestamp() * 1000); Q0 = W("Book.TPL.quest")
    old = {'bk': 1, 'tpl': 'quest', 'qv': 1, 'L': Q0['L'], 'R': Q0['R'], 'X': [], 'ents': [{'id': 'o1', 'h': '#원고 금요일까지', 's': 'plan', 'f': {}, 'its': [], 'at': A0}, {'id': 'o2', 'h': '3화 초고', 's': 'plan', 'tg': ['원고', '금요일까지'], 'f': {}, 'its': [], 'at': A0}, {'id': 'o3', 'h': '회의 #1', 's': 'plan', 'f': {}, 'its': [], 'at': A0}, {'id': 'o4', 'h': '벌써 정한 것', 's': 'plan', 'tg': ['내일까지'], 'due': '2027-03-01', 'f': {}, 'its': [], 'at': A0}, {'id': 'o5', 'h': '하는 중 #메모', 'f': {}, 'its': [], 'at': A0}]}
    w5 = raw_open(page, W, z, 'quest', '옛 수첩', old); G = lambda: W("Book.view.body.ents.map(e => [e.h, (e.tg || []).join('/'), e.due || ''])")
    want = [['원고', '원고', '2027-01-01'], ['3화 초고', '원고', '2027-01-01'], ['회의 #1', '', ''], ['벌써 정한 것', '', '2027-03-01'], ['하는 중 #메모', '', '']]
    check('④ 글로 남은 ‘#원고 금요일까지’와 태그가 되어 버린 ‘금요일까지’ — 적은 날을 기준으로 태그와 기한으로(정해 둔 기한 · 진행 중인 제목은 그대로)', G() == want, G())
    W("(() => { const e = Book.view.body.ents[2]; e.h = '회의 #원고'; Book.save(Book.view.wid); })()"); page.wait_for_timeout(900); W("Book.close()"); W("(w) => Book.forget(w)", w5); W("(w) => { Book.open(w); }", w5); page.wait_for_timeout(800)
    check('④ 한 번만 — 그 뒤에 적은 글은 책을 다시 펴도 건드리지 않음', G()[2] == ['회의 #원고', '', ''] and W(BODY, w5).get('qv') == 2, [G(), W(BODY, w5).get('qv')]); W("Book.close()"); page.wait_for_timeout(300)

    # ---------- ⑤ 쪽 새로 짜기 ----------
    w = newbook(page, W, z, 'people', '인물 잡지'); page.wait_for_timeout(500); ei = W("Book.view.body.ents.findIndex(e => e.id === document.querySelector('.dx-pg.l').dataset.e)"); L0 = ['한 줄 소개', '프로필', '한마디', '겉과 속']; oth = 1 if ei == 0 else 0
    check('⑤ (자료) 인물 둘 이상 · 책의 틀 네 칸', W("Book.view.body.ents.length") >= 2 and W(CAPS, 'l') == L0, [W("Book.view.body.ents.length"), W(CAPS, 'l')])
    page.mouse.move(700, 890); page.wait_for_timeout(200); vis = "(f) => [...document.querySelectorAll(`.dx-pg.l .bk-fd[data-f=\"${f}\"] .bk-only`)].map(b => [b.textContent, +getComputedStyle(b).opacity > .5])"; v0 = W(vis, 'gap'); page.hover('.dx-pg.l .bk-fd[data-f="gap"] .cn'); page.wait_for_timeout(300); v1 = W(vis, 'gap')
    check('⑤ 구역 제목에 손을 올리면 [이 쪽만] [쪽 새로 짜기] — 평소에는 안 보임', v0 == [['이 쪽만', False], ['쪽 새로 짜기', False]] and v1 == [['이 쪽만', True], ['쪽 새로 짜기', True]], [v0, v1])
    page.click('.dx-pg.l .bk-fd[data-f="gap"] [data-re]'); page.wait_for_timeout(300); m = menu_txt(W)
    check('⑤ 누르면 — 지금 모양에서 · 빈 쪽에서 새로 · 다른 틀의 쪽으로(되돌릴 것이 없는 쪽에는 나머지가 안 보임)', m == ['지금 모양에서 고치기', '빈 쪽에서 새로', '다른 틀의 쪽으로'], m)
    pick(page, '지금 모양에서'); bar = W("[[...document.querySelectorAll('.bk-eds button')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')), [...document.querySelectorAll('.dx-pg.l .bk-own button')].map(b => b.textContent), document.querySelector('.dx-pg.l .bk-own b').textContent]")
    check('⑤ 손보기가 ‘이 쪽만’으로 열림 — 아직 손대지 않았으면 책의 틀 그대로', bar == [['모든 쪽', '이 쪽만*'], ['빈 쪽에서 새로', '다른 틀에서'], '지금은 책의 틀 그대로'] and W(FR, ei) is None, bar)
    f0 = W("(i) => JSON.stringify(Book.view.body.ents[i].f)", ei); page.click('.dx-pg.l .bk-own [data-oa="blank"]'); page.wait_for_timeout(400)
    pal = W("[...document.querySelectorAll('.dx-pg.l .bk-pal .r')].map(r => [...r.querySelectorAll('button')].map(b => b.textContent.trim()))")
    check('⑤ [빈 쪽에서 새로] — 칸도 얼굴도 걷힘 · 갈래 여섯 + 그림 자리가 바로 보이고 · 뺀 칸이 아래 줄에 · 적어 둔 글은 그대로', W(CAPS, 'l') == [] and not W("!!document.querySelector('.dx-pg.l .bk-cv')") and pal == [['한 줄', '글', '곁글', '뽑은 문장', '표', '할 일', '얼굴'], L0] and W("(i) => JSON.stringify(Book.view.body.ents[i].f)", ei) == f0, pal)
    for k, t in (('lead', '두 사람이 처음 만난 날'), ('table', '관계'), ('quote', '둘만의 말')): page.click(f'.dx-pg.l .bk-pal [data-ak="{k}"]'); page.wait_for_timeout(180); page.keyboard.type(t); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    check('⑤ 칸을 누르면 바로 제목부터 — 치면 그 이름 · 쪽이 새로 짜임', W(CAPS, 'l') == ['두 사람이 처음 만난 날', '관계', '둘만의 말'] and [d['k'] for d in W(FR, ei)['F']] == ['lead', 'table', 'quote'], W(FR, ei))
    fid = W(FR, ei)['F'][2]['id']; page.click(f'.dx-pg.l .bk-fd[data-f="{fid}"] [data-fa="up"]'); page.wait_for_timeout(250); c1 = W(CAPS, 'l'); page.click(f'.dx-pg.l .bk-pal [data-ax="gap"]'); page.wait_for_timeout(250); c2 = W(CAPS, 'l'); page.click(f'.dx-pg.l .bk-fd[data-f="{fid}"] [data-fa="del"]'); page.wait_for_timeout(250)
    check('⑤ ↑ 차례 · 뺀 칸 다시(글도 함께) · × 빼면 아래 줄에', c1 == ['두 사람이 처음 만난 날', '둘만의 말', '관계'] and c2 == c1 + ['겉과 속'] and W(CAPS, 'l') == ['두 사람이 처음 만난 날', '관계', '겉과 속'] and '둘만의 말' in W("[...document.querySelectorAll('.dx-pg.l .bk-pal [data-ax]')].map(b => b.textContent.trim())") and W("document.querySelector('.dx-pg.l .bk-fd[data-f=\"gap\"] [data-v]').value") == json.loads(f0).get('gap', ''), [c1, c2, W(CAPS, 'l')])
    page.click('.dx-pg.l .bk-pal [data-ak="pic"]'); page.wait_for_timeout(300); p1 = W("!!document.querySelector('.dx-pg.l .bk-cv.face')"); page.click('.dx-pg.l .bk-cvw .bk-px'); page.wait_for_timeout(300); p2 = W("!!document.querySelector('.dx-pg.l .bk-cv')"); page.click('.dx-pg.l .bk-pal [data-ak="pic"]'); page.wait_for_timeout(300)
    check('⑤ 그림 자리도 넣고(얼굴) 뺄 수 있음 — 넣어 둔 그림은 남음', [p1, p2, W("!!document.querySelector('.dx-pg.l .bk-cv.face')")] == [True, False, True] and W(FR, ei).get('p') == 'face')
    page.click('.bk-edend'); page.wait_for_timeout(300); tag = W("(document.querySelector('.dx-pg.l .bk-ownt') || {}).textContent"); mine = W(CAPS, 'l'); W("([e]) => { Book.view.eid = e; Book.zMode(false); }", [W(f"Book.view.body.ents[{oth}].id")]); page.wait_for_timeout(300)
    check('⑤ [끝] — 그 쪽 머리에 옅은 ‘이 쪽만의 짜임’ · 다른 인물의 쪽은 책의 틀 그대로', tag == '이 쪽만의 짜임' and mine == ['두 사람이 처음 만난 날', '관계', '겉과 속'] and W(CAPS, 'l') == L0 and W(FR, oth) is None and not W("!!document.querySelector('.bk-ownt')"), [tag, mine, W(CAPS, 'l')])
    W("([e]) => { Book.view.eid = e; Book.zMode(false); }", [W(f"Book.view.body.ents[{ei}].id")]); page.wait_for_timeout(300)
    # 칸마다 바로 쓰임
    lid = W(FR, ei)['F'][0]['id']; page.fill(f'.dx-pg.l .bk-fd[data-f="{lid}"] [data-v]', '비가 오던 날의 온실'); page.click('.dx-pg.l .dx-rh'); page.wait_for_timeout(300)
    check('⑤ 새 칸에 쓴 글이 그 인물에 남음', W(f"Book.view.body.ents[{ei}].f['{lid}']") == '비가 오던 날의 온실')

    # ---------- ⑥ 다른 틀에서 · 책 전체에 · 되돌리기 ----------
    page.click('.dx-pg.l .bk-ownt'); page.wait_for_timeout(300); m = menu_txt(W); check('⑥ 머리의 ‘이 쪽만의 짜임’을 누르면 — 고치기 · 빈 쪽 · 다른 틀 · 책 전체에 · 책의 틀로', m == ['고치기', '빈 쪽에서 새로', '다른 틀의 쪽으로', '이 짜임을 책 전체에', '책의 틀로 되돌리기'], m)
    pick(page, '이 짜임을 책 전체에'); la = W("Book.view.body.L.map(d => d.n)"); W("([e]) => { Book.view.eid = e; Book.zMode(false); }", [W(f"Book.view.body.ents[{oth}].id")]); page.wait_for_timeout(300)
    check('⑥ [책 전체에] — 모든 인물의 쪽이 그 짜임 · 빠진 칸은 뺀 칸으로(글은 그대로) · 알림에 되돌리기', la == mine and W(CAPS, 'l') == mine and W(FR, ei) is None and sorted(x['n'] for x in W("Book.view.body.X") if x['side'] == 'L') == sorted(['한 줄 소개', '프로필', '한마디']) and '되돌리기' in W(TOAST), [la, W("Book.view.body.X")])
    undo(page); check('⑥ 되돌리기 — 책의 틀도 그 쪽의 짜임도 처음대로', W("Book.view.body.L.map(d => d.n)") == L0 and [d['n'] for d in W(FR, ei)['F']] == mine and W(CAPS, 'l') == L0, W("Book.view.body.L.map(d => d.n)"))
    W("([e]) => { Book.view.eid = e; Book.zMode(false); }", [W(f"Book.view.body.ents[{ei}].id")]); page.wait_for_timeout(300); page.click('.dx-pg.l .bk-ownt'); page.wait_for_timeout(250); pick(page, '책의 틀로 되돌리기'); c1 = W(CAPS, 'l'); pill(page, 'l', 'gap', 're'); m = menu_txt(W); pick(page, '전에 짜 둔 모양으로'); c2 = W(CAPS, 'l'); page.click('.bk-edend'); page.wait_for_timeout(250)
    check('⑥ [책의 틀로] 돌아가도 짜 둔 모양이 남아 [전에 짜 둔 모양으로] 한 번에', c1 == L0 and '전에 짜 둔 모양으로' in m and c2 == mine and W(f"Book.view.body.ents[{ei}].f['{lid}']") == '비가 오던 날의 온실', [c1, m, c2])
    page.click('.dx-pg.l .bk-ownt'); page.wait_for_timeout(250); pick(page, '책의 틀로 되돌리기'); page.wait_for_timeout(200)
    # 오른쪽 쪽
    pill(page, 'r', 'use', 're'); page.hover('body > .menu button:has-text("다른 틀의 쪽으로")'); page.wait_for_timeout(300); pick(page, '구상 노트 틀'); it = "Book.view.body.ents.find(e => e.id === document.querySelector('.dx-pg.l').dataset.e).its.find(i => i.id === document.querySelector('.dx-pg.r').dataset.i)"
    check('⑥ 오른쪽 쪽도 — [다른 틀의 쪽으로] 구상 노트의 짜임 · 왼쪽은 그대로', W(CAPS, 'r') == ['그러면 벌어지는 일', '살릴 장면'] and W(CAPS, 'l') == L0 and bool(W(it + ".fr")), W(CAPS, 'r'))
    page.click('.dx-pg.r .dx-cap2 .bk-px'); page.wait_for_timeout(300); q1 = [W("!!document.querySelector('.dx-pg.r .dx-plate')"), W("!!document.querySelector('.dx-pg.r .bk-pal [data-ak=\"pic\"]')"), bool(W(it + ".im"))]; page.click('.dx-pg.r .bk-pal [data-ak="pic"]'); page.wait_for_timeout(300)
    check('⑥ 오른쪽의 그림 자리 — × 로 빼면 글만 있는 쪽, 다시 넣으면 그 그림', q1 == [False, True, True] and W("!!document.querySelector('.dx-pg.r .dx-plate')"), q1)
    page.click('.bk-eds [data-eds="all"]'); page.wait_for_timeout(300); o1 = [W("[...document.querySelectorAll('.dx-pg.r .bk-own')].map(x => x.textContent)"), W("document.querySelectorAll('.dx-pg.r .bk-ftl').length"), W("document.querySelectorAll('.dx-pg.l .bk-ftl').length"), W("document.querySelector('.dx-pg.r').classList.contains('noed')"), W("getComputedStyle(document.querySelector('.dx-pg.r .bk-fd')).outlineStyle"), W("getComputedStyle(document.querySelector('.dx-pg.l .bk-fd')).outlineStyle")]
    check('⑥ ‘모든 쪽’을 고르면 — 따로 짠 쪽에는 손보기 단추도 점선도 없고 그 까닭 한 줄 + [이 쪽만 고치기]', o1[0] and '책의 틀을 따르지 않아요' in o1[0][0] and o1[1] == 0 and o1[2] == 4 and o1[3] and o1[4] == 'none' and o1[5] == 'dashed', o1)
    page.click('.dx-pg.r .bk-own [data-oa="me"]'); page.wait_for_timeout(250); page.click('.dx-pg.r .bk-own [data-oa="off"]'); page.wait_for_timeout(300); page.click('.bk-edend'); page.wait_for_timeout(250); check('⑥ [책의 틀로]', W(CAPS, 'r') == ['이 순간에 보이는 것', '상대에게는'] and not W(it + ".fr") and bool(W(it + ".fx")), W(CAPS, 'r'))
    # 제목 하나
    pill(page, 'l', 'say', 'only'); page.keyboard.press('Control+A'); page.keyboard.type('입버릇'); page.keyboard.press('Enter'); page.wait_for_timeout(350); t1 = [W("Book.view.body.L.find(d => d.id === 'say').n"), W(CAPS, 'l')[2]]; page.hover('.dx-pg.l .bk-fd[data-f="say"] .cn'); page.wait_for_timeout(200); page.click('.dx-pg.l .bk-fd[data-f="say"] [data-tall]'); page.wait_for_timeout(350); t2 = [W("Book.view.body.L.find(d => d.id === 'say').n"), W(f"Book.view.body.ents[{ei}].nm || null")]; undo(page); t3 = [W("Book.view.body.L.find(d => d.id === 'say').n"), W(f"Book.view.body.ents[{ei}].nm || null")]
    check('⑥ [이 쪽만]의 거꾸로 — 이 쪽에서 바꾼 제목을 [모든 쪽에] · 되돌리기', t1 == ['한마디', '입버릇'] and t2 == ['입버릇', None] and t3 == ['한마디', {'say': '입버릇'}], [t1, t2, t3])
    # 부르는 이름을 바꾸면 — 따로 짠 쪽의 기본 제목(‘이 순간에 보이는 것’)도 따라감
    pill(page, 'r', 'use', 're'); pick(page, '지금 모양에서'); page.click('.dx-pg.r .bk-fd[data-f="use"] [data-fa="del"]'); page.wait_for_timeout(250); n0 = W(CAPS, 'r'); page.click('.bk-eds [data-eds="all"]'); page.wait_for_timeout(250); page.click('.bk-nms [data-nm="it"]'); page.keyboard.press('Control+A'); page.keyboard.type('대목'); page.keyboard.press('Enter'); page.wait_for_timeout(350); n1 = [W(CAPS, 'r'), W("Book.view.body.R[0].n")]; page.click('.bk-nms [data-nm="it"]'); page.keyboard.press('Control+A'); page.keyboard.type('순간'); page.keyboard.press('Enter'); page.wait_for_timeout(350); n2 = [W(CAPS, 'r'), W("Book.view.body.R[0].n")]; page.click('.bk-edend'); page.wait_for_timeout(200)
    check('⑥ 부르는 이름을 바꾸면 따로 짠 쪽의 기본 제목 속 이름도 함께', n0 == ['이 순간에 보이는 것'] and n1 == [['이 대목에 보이는 것'], '이 대목에 보이는 것'] and n2 == [['이 순간에 보이는 것'], '이 순간에 보이는 것'], [n0, n1, n2])
    # 책의 그림 자리(모든 쪽)
    page.click('.bk-edit'); page.wait_for_timeout(300); check('⑥ 펼친 쪽에 따로 짠 쪽이 있으면 [틀 손보기]는 ‘이 쪽만’부터(책 전체를 모르고 바꾸지 않게)', W("Book.view.eds") == 'me'); page.click('.bk-eds [data-eds="all"]'); page.wait_for_timeout(250); page.click('.dx-pg.l .bk-cvw .bk-px'); page.wait_for_timeout(250); g1 = [W("Book.view.body.fp || null"), W("!!document.querySelector('.dx-pg.l .bk-cv')")]; page.click('.dx-pg.l .bk-pal [data-ak="pic"]'); page.wait_for_timeout(250); g2 = [W("Book.view.body.fp || null"), W("!!document.querySelector('.dx-pg.l .bk-cv.face')")]; page.click('.dx-pg.l .bk-cvw .bk-px'); page.wait_for_timeout(200); page.click('.bk-edend'); page.wait_for_timeout(200)
    check('⑥ ‘모든 쪽’에서 뺀 얼굴 자리는 책 전체에(다시 넣으면 처음대로)', g1 == [{'L': ''}, False] and g2 == [None, True] and W("Book.view.body.fp") == {'L': ''}, [g1, g2])

    # 바로 앞의 짜임으로(v9.16.1) — 알림이 사라진 뒤에도
    W("Book.close()"); page.wait_for_timeout(300); wp = newbook(page, W, z, 'people', '되돌아갈 책'); page.wait_for_timeout(500); GO = "([e]) => { Book.view.eid = e; Book.zMode(false); }"; LN = "Book.view.body.L.map(d => d.n)"
    pe = W("Book.view.body.ents.findIndex(e => e.id === document.querySelector('.dx-pg.l').dataset.e)"); po = 1 if pe == 0 else 0; I = [W(f"Book.view.body.ents[{k}].id") for k in (pe, po)]
    def goto(k): W(GO, [I[k]]); page.wait_for_timeout(300)
    def tplm(): page.click('.bk-tplb'); page.wait_for_timeout(300); return menu_txt(W)
    m0 = tplm(); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    page.click('.dx-pg.l .bk-fd[data-f="gap"] .cn'); page.keyboard.press('Control+A'); page.keyboard.type('첫인상'); page.keyboard.press('Enter'); page.wait_for_timeout(300); BK = ['한 줄 소개', '프로필', '한마디', '첫인상']
    pill(page, 'l', 'gap', 're'); m1 = menu_txt(W); pick(page, '빈 쪽에서 새로'); page.click('.dx-pg.l .bk-pal [data-ak="text"]'); page.wait_for_timeout(180); page.keyboard.type('한 장면'); page.keyboard.press('Enter'); page.wait_for_timeout(200); page.click('.bk-edend'); page.wait_for_timeout(250); sid = W(FR, pe)['F'][0]['id']
    page.click('.dx-pg.l .bk-ownt'); page.wait_for_timeout(250); pick(page, '이 짜임을 책 전체에'); tt = W(TOAST); goto(1); c0 = W(CAPS, 'l'); page.fill(f'.dx-pg.l .bk-fd[data-f="{sid}"] [data-v]', '다른 사람의 장면'); page.click('.dx-pg.l .dx-rh'); page.wait_for_timeout(300)
    check('⑥ 책 전체를 바꾼 적이 없으면 ‘바로 앞의 짜임으로’가 안 보임 · 퍼뜨린 알림이 나중에 되돌릴 자리를 말해 줌', not any('바로 앞' in x for x in m0 + m1) and '책 이름 옆의 틀 단추' in tt and c0 == ['한 장면'], [m0, m1, tt, c0])
    pill(page, 'l', sid, 're'); pick(page, '지금 모양에서'); bx = "[...document.querySelectorAll('.dx-pg.l .bk-pal [data-ax]')].map(b => b.textContent.trim())"; q0 = W(bx); page.click('.dx-pg.l .bk-pal [data-ax="prof"]'); page.wait_for_timeout(300); q1 = [W(CAPS, 'l'), W(bx), [d['n'] for d in W(FR, po)['F']], W(LN), [d['n'] for d in W("Book.view.body.X")]]; page.click('.dx-pg.l .bk-own [data-oa="off"]'); page.wait_for_timeout(300); page.click('.bk-edend'); page.wait_for_timeout(250); W("(o) => { const e = Book.view.body.ents.find(x => x.id === o); delete e.fx; }", I[1])
    check('⑥ (v9.16.2) 책 전체에서 뺀 칸도 ‘이 쪽만’에서 다시 — 그 쪽에만 돌아오고 책의 틀은 그대로', sorted(q0) == sorted(BK) and q1[0] == ['한 장면', '프로필'] and sorted(q1[1]) == sorted(['한 줄 소개', '한마디', '첫인상']) and q1[2] == ['한 장면', '프로필'] and q1[3] == ['한 장면'] and '프로필' in q1[4], [q0, q1])
    pill(page, 'l', sid, 're'); m2 = menu_txt(W); pick(page, '책 전체를 바로 앞의 짜임으로')
    R1 = "([i, o, s]) => { const b = Book.view.body, e = b.ents.find(x => x.id === i), q = b.ents.find(x => x.id === o); return [b.L.map(d => d.n), e.fr ? e.fr.F.map(d => d.n) : null, q.fr || null, q.f[s] || '', b.X.filter(d => d.side === 'L').map(d => d.n), b.pv.L.map(d => d.n)]; }"
    back = [BK, ['한 장면'], None, '다른 사람의 장면', ['한 장면'], ['한 장면']]; r1 = W(R1, I + [sid]); c1 = W(CAPS, 'l')
    check('⑥ [쪽 새로 짜기] 맨 아래 ‘책 전체를 바로 앞의 짜임으로’ — 손본 제목까지 그 책의 틀 · 퍼뜨린 쪽은 다시 이 쪽만의 짜임 · 그 사이에 쓴 글은 뺀 칸으로 남음', '책 전체를 바로 앞의 짜임으로' in m2 and r1 == back and c1 == BK, [m2, r1, c1])
    undo(page); r2 = W(R1, I + [sid]); fw = [['한 장면'], None, None, '다른 사람의 장면', sorted(['한 줄 소개', '프로필', '한마디', '첫인상']), BK]; r2[4] = sorted(r2[4])
    check('⑥ 그 알림의 되돌리기 — 퍼뜨린 짜임 그대로', r2 == fw, r2)
    m3 = tplm(); hint = W("(() => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.includes('바로 앞의 짜임으로')); return b ? b.textContent : ''; })()"); pick(page, '바로 앞의 짜임으로'); r3 = W(R1, I + [sid]); page.wait_for_timeout(1000)
    page.reload(); page.wait_for_timeout(1800); W(HELP); W(RGB); page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(700); W("(w) => { Book.open(w); }", wp); page.wait_for_timeout(800); r4 = W(R1, I + [sid]); tplm(); pick(page, '바로 앞의 짜임으로'); r5 = W(R1, I + [sid]); r5[4] = sorted(r5[4])
    check('⑥ 틀 바꾸기 목록에서도 · 새로고침 뒤에도 — 한 번 더 누르면 다시 퍼뜨린 짜임으로', '바로 앞의 짜임으로' in m3 and '인물 잡지 틀' in hint and r3 == back and r4 == back and r5 == fw, [m3, hint, r3, r4, r5]); tplm(); pick(page, '바로 앞의 짜임으로')
    # 틀을 바꿨다가 다시 고르면 — 손본 그대로(부르는 이름까지)
    page.click('.bk-edit'); page.wait_for_timeout(300); W("Book.view.eds === 'me' && document.querySelector('.bk-eds [data-eds=\"all\"]').click()"); page.wait_for_timeout(250); page.click('.bk-nms [data-nm="ent"]'); page.keyboard.press('Control+A'); page.keyboard.type('등장인물'); page.keyboard.press('Enter'); page.wait_for_timeout(300); page.click('.bk-edend'); page.wait_for_timeout(250)
    tplm(); pick(page, '구상 노트 틀'); page.wait_for_timeout(300); t1 = [W(LN), W("Book.view.body.nm || null"), W(TOAST)]; tplm(); page.click('body > .menu button:has-text("인물 잡지 틀")'); page.wait_for_timeout(400); t2 = [W(LN), W("(Book.view.body.nm || {}).ent"), W("Book.view.body.pv.tpl"), W(TOAST)]; goto(1); c5 = W(CAPS, 'l')
    check('⑥ 틀을 바꿔 봤다가 전의 틀을 다시 고르면 — 손본 칸 이름 · 부르는 이름까지 그대로(맨 처음 틀로 돌아가지 않음)', t1[0] == ['왜 끌리나', '걸리는 것', '키우려면'] and t1[1] is None and t2[:3] == [BK, '등장인물', 'idea'] and '되돌렸어요' in t2[3] and c5 == BK, [t1, t2, c5]); page.wait_for_timeout(900)
    pv = W("async (w) => [Object.keys(Book.pack(await Book.load(w))), Object.keys((await Store.getBody(w)) || {})]", wp); check('⑥ 저장에는 남고, 백업 · 다른 책으로는 따라가지 않음', 'pv' not in pv[0] and 'pv' in pv[1], pv); W("Book.close()"); page.wait_for_timeout(250)
    P1 = W("Book.TPL.people"); ent = [{'id': 'p1', 'h': '하나', 'f': {}, 'its': []}, {'id': 'p2', 'h': '둘', 'f': {}, 'its': []}]
    got = []
    for bad in ('글자', {'tpl': '없는 틀', 'L': P1['L'], 'R': P1['R']}, {'tpl': 'people', 'L': 'x', 'R': []}, {'tpl': 'people', 'L': [None, {'id': 'a', 'k': 'evil', 'n': 'x'}, {'id': 'mean', 'k': 'lead', 'n': '<img src=x onerror="window.__x=1">'}], 'R': [], 'X': 7, 'nm': {'ent': '<b>글'}, 'fp': 3, 'me': {'id': 9, 'on': 1}}):
        raw_open(page, W, z, 'people', '나쁜 앞', {'bk': 1, 'tpl': 'people', 'L': P1['L'], 'R': P1['R'], 'X': [], 'pv': bad, 'ents': ent}); got.append(W("Book.view.body.pv || null")); 
        if got[-1]: tplm(); pick(page, '바로 앞의 짜임으로'); got.append([W(CAPS, 'l'), W("window.__x || 0"), W("(Book.view.body.nm || {}).ent || ''")])
        W("Book.close()"); page.wait_for_timeout(250)
    check('⑥ 저장소의 나쁜 앞 짜임은 버림 · 칸 이름은 글로만', got[:3] == [None, None, None] and [d['id'] for d in got[3]['L']] == ['mean'] and got[3]['X'] == [] and 'fp' not in got[3] and 'me' not in got[3] and got[4][0] == ['<img src=x onerror="window.__x=1">'[:24]] and got[4][1] == 0, got)
    W("(w) => { Book.open(w); }", w); page.wait_for_timeout(700); W(GO, [W(f"Book.view.body.ents[{ei}].id")]); page.wait_for_timeout(300)

    # ---------- ⑦ 남는 것 ----------
    pill(page, 'l', 'gap', 're'); pick(page, '빈 쪽에서 새로'); page.click('.dx-pg.l .bk-pal [data-ak="check"]'); page.wait_for_timeout(200); page.keyboard.type('만나기 전에'); page.keyboard.press('Enter'); page.wait_for_timeout(200); page.click('.dx-pg.l .bk-pal [data-ak="table"]'); page.wait_for_timeout(200); page.keyboard.type('첫 만남'); page.keyboard.press('Enter'); page.wait_for_timeout(200); page.click('.bk-edend'); page.wait_for_timeout(250)
    page.click('.dx-pg.l .bk-cknew'); page.keyboard.type('우산 챙기기'); page.keyboard.press('Enter'); page.wait_for_timeout(200); page.locator('.dx-pg.l .bk-tr .k').first.fill('장소'); page.locator('.dx-pg.l .bk-tr .v').first.fill('온실'); page.click('.dx-pg.l .dx-rh'); page.wait_for_timeout(1200)
    bd = W(BODY, w); e = bd['ents'][ei]; cid, tid = e['fr']['F'][0]['id'], e['fr']['F'][1]['id']
    check('⑦ 저장 — 쪽의 짜임 · 새 칸의 글(할 일 · 표) · 책의 그림 자리', [d['n'] for d in e['fr']['F']] == ['만나기 전에', '첫 만남'] and e['fr'].get('p') == '' and e['f'][cid][0]['t'] == '우산 챙기기' and e['f'][tid][0] == {'k': '장소', 'v': '온실'} and bd.get('fp') == {'L': ''}, e)
    W("Book.close()"); W("(w) => Book.forget(w)", w); W("(w) => { Book.open(w); }", w); page.wait_for_timeout(700); W("([e]) => { Book.view.eid = e; Book.zMode(false); }", [e['id']]); page.wait_for_timeout(300); check('⑦ 다시 펼쳐도 그 모양', W(CAPS, 'l') == ['만나기 전에', '첫 만남'] and not W("!!document.querySelector('.dx-pg.l .bk-cv')"), W(CAPS, 'l'))
    pk = W("async (w) => Book.pack(await Book.load(w))", w); c2w = W("async (w) => { const id = U.uid(); await Store.write('items', id, Object.assign({}, S.items[w], { id, x: 900 })); await Book.cloneBody(w, id); return id; }", w); page.wait_for_timeout(900); cb = W(BODY, c2w)
    check('⑦ 백업과 베껴 붙인 책에도', pk['ents'][ei]['fr'] == e['fr'] and pk.get('fp') == {'L': ''} and cb['ents'][ei]['fr'] == e['fr'] and cb.get('fp') == {'L': ''})
    P0 = W("Book.TPL.people"); bad = {'bk': 1, 'tpl': 'people', 'L': P0['L'], 'R': P0['R'], 'X': [], 'fp': {'L': '<img src=x onerror=alert(1)>', 'R': 7}, 'ents': [
        {'id': 'b1', 'h': '나쁜 짜임', 'f': {'mean': '그대로'}, 'its': [{'id': 'i1', 't': '장', 'f': {}, 'fr': {'F': 'x'}, 'fx': 5}], 'fr': {'F': [None, 7, {'id': 'q1', 'k': 'evil', 'n': '<b>'}, {'id': 'mean', 'k': 'lead', 'n': {'a': 1}}, {'id': 'z1', 'k': 'text', 'n': '<img src=x onerror="window.__x=1">'}], 'X': 'no', 'p': '<svg>'}, 'fx': []},
        {'id': 'b2', 'h': '빈 짜임', 'f': {}, 'its': [], 'fr': {'F': [], 'p': 'plate'}}]}
    wb = raw_open(page, W, z, 'people', '나쁜 값', bad); W("([e]) => { Book.view.eid = e; Book.zMode(false); }", ['b1']); page.wait_for_timeout(300)
    k = W("[Book.view.body.ents[0].fr, Book.view.body.ents[0].fx || null, Book.view.body.ents[0].its[0].fr || null, Book.view.body.fp || null, window.__x || 0]"); check('⑦ 저장소의 나쁜 값 — 모르는 칸은 버리고, 글은 글로만(꾸밈말이 실행되지 않음)', [d['id'] for d in k[0]['F']] == ['mean', 'z1'] and k[0]['F'][0]['n'] == '' and 'p' not in k[0] and k[1:] == [None, None, None, 0] and W(CAPS, 'l')[1] == '<img src=x onerror="window.__x=1">'[:24], k)
    W("([e]) => { Book.view.eid = e; Book.zMode(false); }", ['b2']); page.wait_for_timeout(300); check('⑦ 칸이 하나도 없는 쪽도 이름과 [＋ 순간]은 있음', W(CAPS, 'l') == [] and W("document.querySelector('.dx-pg.l .dx-h1').textContent") == '빈 짜임' and W("!!document.querySelector('.dx-pg.l .bk-addit')"))
    W("Book.close()"); page.wait_for_timeout(300); W("(w) => { Book.open(w); }", w); page.wait_for_timeout(700); page.click('.bk-tplb'); page.wait_for_timeout(300); pick(page, '구상 노트 틀'); page.wait_for_timeout(300); W("([e]) => { Book.view.eid = e; Book.zMode(false); }", [e['id']]); page.wait_for_timeout(300)
    t1 = [W(CAPS, 'l'), W("Book.view.body.fp || null")]; W("([e]) => { Book.view.eid = e; Book.zMode(false); }", [W(f"Book.view.body.ents[{oth}].id")]); page.wait_for_timeout(300); t2 = W(CAPS, 'l'); check('⑦ 책의 틀을 바꿔도 따로 짠 쪽은 그 모양 그대로(다른 쪽만 새 틀)', t1 == [['만나기 전에', '첫 만남'], None] and t2 == ['왜 끌리나', '걸리는 것', '키우려면'], [t1, t2])
    page.reload(); page.wait_for_timeout(1800); W(HELP); W(RGB); page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(700)

    # ---------- ⑧ 함께 쓰는 곳 ----------
    w = newbook(page, W, z, 'people', '편집과 함께'); page.wait_for_timeout(500); ei = W("Book.view.body.ents.findIndex(e => e.id === document.querySelector('.dx-pg.l').dataset.e)")
    pill(page, 'l', 'gap', 're'); pick(page, '빈 쪽에서 새로'); page.click('.dx-pg.l .bk-pal [data-ak="lead"]'); page.wait_for_timeout(200); page.keyboard.type('리드'); page.keyboard.press('Enter'); page.wait_for_timeout(150); page.click('.dx-pg.l .bk-pal [data-ak="text"]'); page.wait_for_timeout(200); page.keyboard.type('본문'); page.keyboard.press('Enter'); page.wait_for_timeout(200); page.click('.bk-edend'); page.wait_for_timeout(250)
    page.click('.bk-zed'); page.wait_for_timeout(500); check('⑧ [편집]에서도 견본의 색 칸(그림 자리)이 제 키로 보임', (W("document.querySelector('.dx-pg.r .dx-plate.g') ? document.querySelector('.dx-pg.r .dx-plate.g').getBoundingClientRect().height : 0")) > 150); fl = "[...document.querySelectorAll('.dx-pg.l .zb')].map(x => x.dataset.zid)"; z1 = W(fl); F2 = [d['id'] for d in W(FR, ei)['F']]
    check('⑧ [편집]에서도 — 새로 짠 칸이 조각으로 놓임(책의 틀 칸은 없음)', all('f:' + i in z1 for i in F2) and not any(x in z1 for x in ('f:mean', 'f:prof', 'f:gap')), z1)
    selz(page, 'l', 'f:' + F2[1]); add(page, 'p'); page.keyboard.type('사이에 끼운 글'); page.wait_for_timeout(200); unsel(page)
    grab(page, 'l', 'f:' + F2[1]); t = W(RECT, ['l', 'f:' + F2[0]]); page.mouse.move(t[0] + t[2] / 2, t[1] + 4, steps=8); page.wait_for_timeout(120); page.mouse.up(); page.wait_for_timeout(500); unsel(page); gp = True
    z2 = W(fl); check('⑧ [편집]에서 새로 짠 칸을 끌어 옮기고 조각을 끼움 — 그 쪽에만 남음', gp is not None and z2.index('f:' + F2[1]) < z2.index('f:' + F2[0]) and len(z2) == len(z1) + 1, [gp, z1, z2])
    page.click('.bk-zend'); page.wait_for_timeout(400); check('⑧ [편집]을 끝내도 그 모양', W(CAPS, 'l') == ['본문', '리드'] and '사이에 끼운 글' in W("document.querySelector('.dx-pg.l').textContent"), W(CAPS, 'l'))
    page.click('.dx-pg.l .bk-ownt'); page.wait_for_timeout(250); pick(page, '고치기'); page.click('.dx-pg.l .bk-pal [data-ak="quote"]'); page.wait_for_timeout(250); page.keyboard.type('뽑은 말'); page.keyboard.press('Enter'); page.wait_for_timeout(250); c1 = W(CAPS, 'l'); F3 = W(FR, ei)['F'][-1]['id']; page.click(f'.dx-pg.l .bk-fd[data-f="{F3}"] [data-fa="up"]'); page.wait_for_timeout(300); c2 = W(CAPS, 'l'); page.click(f'.dx-pg.l .bk-fd[data-f="{F2[0]}"] [data-fa="del"]'); page.wait_for_timeout(300); c3 = W(CAPS, 'l'); page.click('.bk-edend'); page.wait_for_timeout(300)
    check('⑧ 조각으로 꾸민 쪽을 [이 쪽만] 손보기에서 — 칸을 더하고 · 옮기고 · 빼도 화면이 그대로 따라옴', c1[-1] == '뽑은 말' and len(c1) == 3 and c2 == ['본문', '뽑은 말', '리드'] and '리드' not in c3 and len(c3) == 2 and W(CAPS, 'l') == c3, [c1, c2, c3])
    W("Book.close()"); page.wait_for_timeout(300)
    w = newbook(page, W, z, 'quest', '의뢰서도'); page.wait_for_timeout(500); W("(() => { const e = Book.view.body.ents.find(x => (x.s || 'ing') === 'ing'); Book.view.vw = ''; Book.view.eid = e.id; Book.zMode(false); })()"); page.wait_for_timeout(400); qe = W("document.querySelector('.dx-pg.l').dataset.e"); q0 = W(CAPS, 'l')
    pill(page, 'l', 'mean', 're'); pick(page, '빈 쪽에서 새로'); page.click('.dx-pg.l .bk-pal [data-ak="check"]'); page.wait_for_timeout(250); page.keyboard.type('오늘 할 것'); page.keyboard.press('Enter'); page.wait_for_timeout(250); page.click('.bk-edend'); page.wait_for_timeout(300)
    page.click('.dx-pg.l .bk-cknew'); page.keyboard.type('첫 문단'); page.keyboard.press('Enter'); page.keyboard.type('둘째 문단'); page.keyboard.press('Enter'); page.wait_for_timeout(200); page.locator('.dx-pg.l .bk-ck .b').first.click(); page.wait_for_timeout(200); hs = [W(CAPS, 'l'), W("!!document.querySelector('.dx-pg.l .bv-st')"), W("!!document.querySelector('.dx-pg.l .bk-cv, .dx-pg.l .bk-cvw')")]
    page.click('.dx-tabs [data-vw="list"]'); page.wait_for_timeout(300); W("(id) => { const r = document.querySelector(`.bv-row[data-e=\"${id}\"]`); r.click(); }", qe); page.wait_for_timeout(300); pr = W("(id) => document.querySelector(`.bv-row[data-e=\"${id}\"]`).textContent", qe); rr = W("document.querySelector('.dx-pg.r').textContent")
    check('⑧ 퀘스트의 의뢰서도 새로 짤 수 있음 — 상태 · 기한 · 우선도 칸은 그대로 · 배너 자리는 걷힘 · 목록의 진행(1/2)과 오른쪽 의뢰서가 새 칸을 따라옴', len(q0) == 5 and hs == [['오늘 할 것'], True, False] and '1/2' in pr.replace(' ', '') and '오늘 할 것' in rr and '첫 문단' in rr, [q0, hs, pr])
    W("Book.close()"); page.wait_for_timeout(400)

    # ---------- ⑨ 좁은 화면 · 어두운 화면 ----------
    w = newbook(page, W, z, 'people', '좁게'); page.wait_for_timeout(500); page.set_viewport_size({'width': 760, 'height': 900}); page.wait_for_timeout(500); page.click('.bk-edit'); page.wait_for_timeout(300); page.click('.bk-eds [data-eds="me"]'); page.wait_for_timeout(300)
    ov = W("(() => { const d = document.querySelector('.dx').getBoundingClientRect(), out = []; document.querySelectorAll('.bk-edbar button, .bk-own button, .bk-pal button, .bk-eds button').forEach(b => { const r = b.getBoundingClientRect(); if (r.width && (r.left < d.left - 1 || r.right > d.right + 1)) out.push(b.textContent); }); return out; })()"); check('⑨ 좁은 화면 — 손보기 띠 · 이 쪽만의 띠 · 칸 줄이 창 밖으로 나가지 않음', not ov, ov); page.click('.bk-edend'); page.wait_for_timeout(200); page.set_viewport_size({'width': 1456, 'height': 900}); page.wait_for_timeout(300)
    W("document.documentElement.setAttribute('data-theme', 'dark')"); page.wait_for_timeout(200); page.click('.bk-edit'); page.wait_for_timeout(200); page.click('.bk-eds [data-eds="me"]'); page.wait_for_timeout(300)
    cr = W("""(() => { const lum = c => { const m = c.match(/[\\d.]+/g).slice(0, 3).map(v => { v = v / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; }, bgOf = e => { while (e) { const b = getComputedStyle(e).backgroundColor, m = /rgba?\\(([^)]+)\\)/.exec(b), a = m ? m[1].split(',').map(Number) : [0, 0, 0, 0]; if (a.length < 4 || a[3] > .5) return b; e = e.parentElement; } return 'rgb(0,0,0)'; };
      return [...document.querySelectorAll('.bk-own b, .bk-own button, .bk-pal button, .bk-pal i, .bk-eds button')].map(e => { const a = lum(getComputedStyle(e).color), z = lum(bgOf(e)); return [e.textContent.trim(), +((Math.max(a, z) + .05) / (Math.min(a, z) + .05)).toFixed(2)]; }).filter(x => x[1] < 3.4); })()"""); check('⑨ 어두운 화면 — 새 띠와 칸 줄의 글자가 바탕과 충분히 구별됨', not cr, cr); page.click('.bk-edend'); W("document.documentElement.removeAttribute('data-theme')"); W("Book.close()"); page.wait_for_timeout(400)

    # ---------- ⑩ 그림은 그림만 ----------
    from PIL import Image as _I, ImageDraw as _D
    def _pic(w_, h_, c):
        im = _I.new('RGB', (w_, h_), c); d = _D.Draw(im); r = min(w_, h_) * .28; d.ellipse([w_/2 - r, h_/2 - r, w_/2 + r, h_/2 + r], fill=(245, 240, 235)); f = io.BytesIO(); im.save(f, 'PNG'); return f.getvalue()
    PIC = {'wide': _pic(1200, 420, (214, 104, 60)), 'tall': _pic(420, 1200, (47, 120, 120))}; ctx.route(_re.compile(r'https://img\.test/.*'), lambda route: route.fulfill(status=200, content_type='image/png', headers={'access-control-allow-origin': '*'}, body=PIC['tall' if 'tall' in route.request.url else 'wide']))
    MKI = "async ([w, h, c]) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, w, h); const b = await new Promise(r => k.toBlob(r, 'image/png')), g = await Scrap.keepImage(new File([b], 'a.png', { type: 'image/png' })); return { b: g.bid, w: g.r.w, h: g.r.h }; }"
    A, B = W(MKI, [1200, 420, '#D6683C']), W(MKI, [420, 1200, '#2F7878'])
    zz = W("async () => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === '탭' && x.closest('.wbh, .wbtop, header, .pgh')); return null; }")
    z2 = W("(() => { const z = Canvas.curZone(), id = U.uid(); tx(null, put => put('zones', id, Object.assign({}, z, { id, name: '그림 구역', order: 99, y: 2400 })), { quiet: true }); App.render(); return S.zones[id] ? id : z.id; })()")
    W("""([z, A, B, lb]) => { const N = Date.now(), im = (id, x, y, w, h, i, o) => [id, Object.assign({ kind: 'image', zone: z, x, y, w, h, z: 1, hidden: false, name: id, memo: '', blob: i.b, iw: i.w, ih: i.h, ow: i.w, oh: i.h, createdAt: N }, o || {})];
      const L = [im('pw', 20, 20, 300, 230, A), im('pt', 340, 20, 240, 330, B, { cov: { x: .5, y: .5, s: 0 } }), im('pf', 600, 20, 260, 330, A, { cov: { x: .5, y: .5, s: 0 } }), ['pl', { kind: 'link', zone: z, x: 880, y: 20, w: 270, h: 230, z: 1, hidden: false, url: 'https://example.com/a', title: '그림 링크', image: 'https://img.test/wide.png', desc: '', createdAt: N }], ['pfi', { kind: 'file', zone: z, x: 1180, y: 20, w: 250, h: 230, z: 1, hidden: false, name: '그림.png', type: 'image/png', size: 34567, url: 'https://img.test/tall.png', state: 'ok', memo: '', createdAt: N }],
        ['pm', { kind: 'mood', zone: z, x: 20, y: 380, w: 320, h: 260, z: 1, hidden: false, name: '무드', cols: 4, pages: [{ id: 'p1', name: '', tiles: [{ id: 't1', k: 'img', blob: A.b, iw: A.w, ih: A.h, x: 0, y: 0, w: 2, h: 1, cap: '' }] }], createdAt: N }], ['pq', { kind: 'quest', zone: z, x: 360, y: 380, w: 300, h: 260, z: 1, hidden: false, name: '퀘스트', due: 'dday', pages: [{ id: 'p1', name: '', groups: [], qs: [{ id: 'q1', t: '배너', m: 1, b: '', img: A.b, iy: 50 }] }], createdAt: N }],
        ['ptr', { kind: 'tarae', zone: z, x: 1000, y: 380, w: 280, h: 250, z: 1, hidden: false, name: '타래', createdAt: N }], ['pt1', { kind: 'image', tarae: 'ptr', prev: null, o: N, name: '1장', memo: '', blob: B.b, iw: B.w, ih: B.h, cov: { x: .5, y: .5, s: 0 }, createdAt: N }], ['pt2', { kind: 'link', tarae: 'ptr', prev: 'pt1', o: N + 1, url: 'https://example.com/b', title: '2장', desc: '', image: 'https://img.test/wide.png', memo: '', createdAt: N }], ['pt3', { kind: 'file', tarae: 'ptr', prev: 'pt2', o: N + 2, name: '3장.png', type: 'image/png', size: 100, url: 'https://img.test/tall.png', state: 'ok', memo: '', createdAt: N }]];
      tx(null, put => L.forEach(([i, d]) => put('items', i, d)), { quiet: true }); App.render(); }""", [z2, A, B, 0]); page.wait_for_timeout(900)
    sx = W("(z) => Shots.create(z, { x: 680, y: 380 }, { name: '장면', open: false })", z2); page.wait_for_timeout(300)
    W("""async (wid) => { const mk = (n, w, h, c) => new Promise(res => { const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, w, h); k.toBlob(b => res(new File([b], n, { type: 'image/jpeg' })), 'image/jpeg', .9); }); Shots.addFiles(wid, [await mk('01.jpg', 800, 1120, '#D6683C'), await mk('02.jpg', 1400, 600, '#2F7878'), await mk('03.jpg', 800, 1120, '#7A4FA0'), await mk('04.jpg', 800, 1120, '#C7A04B')]); }""", sx); wait_up(page, W); page.wait_for_timeout(700)
    W("Labels.seed(); Labels.addPack('flutter')"); page.wait_for_timeout(300); lb = W(LID, '관계성')
    W("""async ([id, wid]) => { const b = await Shots.load(wid), P = b.pages, N = Date.now(), D = 864e5; Object.assign(P[0], { t: '긴 장', y: '메모', lb: [id], at: N - 50 * D }); Object.assign(P[1], { t: '넓은 장', y: '메모', lb: [id], at: N - 40 * D }); b.runs = [{ id: 'r1', ps: [P[2].id, P[3].id], t: '이어진', y: '메모', lb: [id], at: N }]; Labels.bump(id, 3); Shots.save(wid); tx(null, put => ['pt', 'pl', 'pfi', 'ptr'].forEach(i => put('items', i, Object.assign({}, S.items[i], { lb: [id] }))), { quiet: true }); }""", [lb, sx]); page.wait_for_timeout(1200)
    bad = W(BARE, [['그림 위젯(꽉)', '.wbw[data-wb="pw"] .vb-ith', 'img'], ['그림 위젯(전체 · 긴)', '.wbw[data-wb="pt"] .vb-ith', 'img'], ['그림 위젯(전체 · 넓은)', '.wbw[data-wb="pf"] .vb-ith', 'img'], ['링크 위젯', '.wbw[data-wb="pl"] .vb-lth', 'img'], ['그림 파일 위젯', '.wbw[data-wb="pfi"] .vb-lth', 'img'], ['타래 위젯', '.wbw[data-wb="ptr"] .vb-th', 'img'], ['무드보드', '.wbw[data-wb="pm"] .mb-t.im', 'img'], ['장면 묶음 위젯', f'.wbw[data-wb="{sx}"] .sx-cov > span', 'img', 1]])
    same = W(f"(() => {{ const g = e => {{ const c = getComputedStyle(e).backgroundColor; return c; }}; return [g(document.querySelector('.wbw[data-wb=\"{sx}\"] .sx-card')), g(document.querySelector('.wbw[data-wb=\"{sx}\"] .sx-cov'))]; }})()")
    check('⑩ 판의 위젯 — 그림(꽉 · 전체로 맞춤) · 링크 · 그림 파일 · 타래 · 무드보드 · 장면 묶음: 선 · 테 · 띠 없음', not bad and same == ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)'], [bad, same])
    W("void Watch.open('pt')"); page.wait_for_timeout(700); bad = W(BARE, [['보기 창', '#vw .vw-pl', 'img'], ['보기 창 단추', '#vw .vw-img', 'img']]); W("Watch.setBig(true)"); page.wait_for_timeout(600); bad += W(BARE, [['보기 창(크게)', '#vw .vw-pl', 'img']]); W("Watch.setBig(false)"); W("Watch.close()"); W("void Watch.open('pfi')"); page.wait_for_timeout(600); bad += W(BARE, [['보기 창 · 파일', '#vw .vw-ban', 'img']]); W("Watch.close()"); page.wait_for_timeout(200)
    W("void Tarae.open('ptr')"); page.wait_for_timeout(900); bad += W(BARE, [['타래 창 · 그림', '.trl-sheet.vb-k-image .trl-cover', 'img'], ['타래 창 · 링크', '.trl-sheet.vb-k-link .trl-cover', 'img'], ['타래 창 · 파일', '.trl-sheet.vb-k-file .trl-cover', 'img']]); W("Tarae.close()"); page.wait_for_timeout(300)
    check('⑩ 보기 창(작게 · 크게) · 타래 창(그림 · 링크 · 그림 파일)', not bad, bad)
    W("(() => { Quest.editQuest('pq', 'q1'); })()"); page.wait_for_timeout(800); bad = W(BARE, [['퀘스트 배너', '.qs-bnp', 'img', 1]]); page.keyboard.press('Escape'); page.wait_for_timeout(400)
    W("([A, B]) => { const N = Date.now(); tx(null, put => { put('box', 'bxA', { kind: 'image', blob: A.b, iw: A.w, ih: A.h, name: '넓은', at: N }); put('box', 'bxB', { kind: 'image', blob: B.b, iw: B.w, ih: B.h, name: '긴', at: N - 1 }); }, { quiet: true }); Box.open(true); App.render(); }", [A, B]); page.wait_for_timeout(600)
    bad += W(BARE, [['상자의 그림 줄', '.vbx-r.t-image .vb-th', 'img']]); fill = W("[...document.querySelectorAll('.vbx-r.t-image .vb-th')].map(t => { const a = t.getBoundingClientRect(), i = t.querySelector('img'), r = i.getBoundingClientRect(); return [Math.round(a.width - r.width), Math.round(a.height - r.height), getComputedStyle(i).objectFit]; })"); W("Box.open(false)"); page.wait_for_timeout(200)
    check('⑩ 퀘스트 배너 · 상자의 그림 줄(칸을 가득 채움 — 위아래 띠가 남지 않음)', not bad and len(fill) == 2 and all(x == [0, 0, 'cover'] for x in fill), [bad, fill])
    W("(a) => { Shots.open(a); }", sx); page.wait_for_timeout(1100); bad = W(BARE, [['묶음 · 둘레', '.sx-stage', '.sx-im', 1], ['묶음 · 띠', '.sx-th:not(.on)', 'img', 1]])
    st = W("[getComputedStyle(document.querySelector('.sx-stage')).backgroundColor, getComputedStyle(document.querySelector('.sx-im')).boxShadow]"); W("(() => { [...document.querySelectorAll('.sx button')].find(x => /한눈에/.test(x.textContent)).click(); })()"); page.wait_for_timeout(600); bad2 = W(BARE, [['묶음 · 한눈에', '.sx-gc:not(.cur) .im', 'img', 1]]); gb = W("getComputedStyle(document.querySelector('.sx-grid')).backgroundColor")
    W("(() => { [...document.querySelectorAll('.sx button')].find(x => /고르기/.test(x.textContent)).click(); })()"); page.wait_for_timeout(300); page.locator('.sx-gc').nth(0).click(); page.locator('.sx-gc').nth(1).click(); page.wait_for_timeout(500); bad2 += W(BARE, [['쟁반의 작은 그림', '.sx-tray .pic .pg', 'img', 1]]) if W("!!document.querySelector('.sx-tray .pic .pg img')") else []
    check('⑩ 장면 묶음 창 — 큰 그림의 둘레가 종이색 그대로(그림자 · 선 없음) · 띠 · 한눈에 · 쟁반', st == ['rgba(0, 0, 0, 0)', 'none'] and gb == 'rgba(0, 0, 0, 0)' and not bad and not bad2, [st, gb, bad, bad2]); W("Shots.close()"); page.wait_for_timeout(300)

    # ---------- ⑪ 사전 · 돌아보기 ----------
    W("(id) => { void Dict.open({ mode: 'dict', label: id }); }", lb); page.wait_for_timeout(900); seen, bad, sizes = [], [], []
    for i in range(7):
        r = W("(() => { const p = document.querySelector('.dx-pg.r .dx-plate'), pg = document.querySelector('.dx-pg.r').getBoundingClientRect(); if (!p) return [document.querySelector('.dx-pos').textContent, null]; const q = p.getBoundingClientRect(), im = [...p.querySelectorAll('img')], ok = im.every(x => x.complete && x.naturalWidth > 0), n = im[0]; return [document.querySelector('.dx-pos').textContent, im.length, ok, Math.round(q.height), Math.round(n.naturalWidth / n.naturalHeight * 100) / 100, p.className, q.right <= pg.right + 1]; })()"); seen.append(r)
        if r[1]: bad += W(BARE, [[f'사전 {i}', '.dx-pg.r .dx-plate', 'img', 1 if 'run' in r[5] else 0]])
        page.keyboard.press('ArrowRight'); page.wait_for_timeout(450)
    check('⑪ 사전의 도판 — 긴 장 · 넓은 장 · 이어진 장면 · 위젯: 선도 띠도 없이 그림만', not bad and len([x for x in seen if x[1]]) == 7, [bad, seen]); W("Dict.close()"); page.wait_for_timeout(200)
    kinds = [x[4] for x in seen if x[1] and ' w' in x[5]]; check('⑪ 라벨을 붙인 그림 · 링크 · 그림 파일 · 타래는 아이콘이 아니라 그 그림으로', len(kinds) == 4 and sorted(kinds) == [0.35, 0.35, 0.35, 2.86], seen)
    W("([z, id]) => { tx(null, put => put('items', 'dlb', { kind: 'doc', zone: z, x: 1180, y: 660, w: 250, h: 200, z: 1, hidden: false, name: '라벨 붙인 문서', prev: '첫 줄', chars: 3, lb: [id], createdAt: Date.now() }), { quiet: true }); }", [z2, W(LID, '손끝')]); page.wait_for_timeout(300); W("(id) => { void Dict.open({ mode: 'dict', label: id }); }", W(LID, '손끝')); page.wait_for_timeout(700)
    nd = W("(() => { const p = document.querySelector('.dx-pg.r'); return [!!p.querySelector('.dx-plate'), p.querySelector('.dx-wt').textContent, Math.round(p.querySelector('.dx-cap2').getBoundingClientRect().top - p.querySelector('.dx-rh').getBoundingClientRect().bottom)]; })()"); check('⑪ 그림이 없는 위젯(문서)은 빈 상자 없이 바로 제목부터', nd[0] is False and nd[1] == '라벨 붙인 문서' and 8 <= nd[2] <= 40, nd)
    page.click('.dx-mode button:nth-child(2)'); page.wait_for_timeout(800); bad = W(BARE, [['돌아보기', '.dx-pg.r .dx-plate', 'img']]); check('⑪ 돌아보기의 도판도', not bad, bad); W("Dict.close()"); page.wait_for_timeout(300)
    W("tx(null, (put, del) => Trash.send(put, del, Object.assign({ id: 'pw' }, S.items.pw), []), { quiet: true })"); page.wait_for_timeout(300); page.click('.vm button:has-text("전체"), button:text-is("전체")'); page.wait_for_timeout(800); bad = W(BARE, [['카드 · 그림', '.vb-card.k-image .vb-th', 'img', 1], ['카드 · 링크', '.vb-card.k-link .vb-th', 'img', 1], ['카드 · 장면 묶음', '.vb-card.k-shots .vb-th', 'img']]); cbg = W("getComputedStyle(document.querySelector('.vb-card.k-shots .vb-th')).backgroundColor"); W("Canvas.setView('tab')"); W("void Trash.open()"); page.wait_for_timeout(600); bad += W(BARE, [['휴지통', '.tm-th', 'img', 1]]); W("Trash.close()"); page.wait_for_timeout(200)
    check('⑪ 전체 보기의 카드 · 휴지통', not bad and cbg == 'rgba(0, 0, 0, 0)', [bad, cbg])

    # ---------- ⑫ ----------
    check('⑫ 저장소가 거절한 쓰기 없음(배열 안의 배열 — 진짜 저장소는 받지 않음)', not W("window.__fbNested || null"), W("window.__fbNested || null"))
    check('⑫ 콘솔 오류 없음', not [e for e in errs if 'ERR_' not in e and '404' not in e], errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
