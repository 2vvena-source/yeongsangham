# v9.15 시험 — 책 다듬기 4단계: 퀘스트 수첩의 모아 보는 쪽 [목록] · [예정] + 3단계 검수에서 나온 것(그림은 그림만 · [이 쪽만]은 어느 화면에서나)
#   작가 12/25 15:26 ‘퀘스트 수첩: 진행 중 앞에 ‘예정’으로 하나 더 · 예정 페이지는 할 일들을 정신없이 적어 둘 수 있도록 UI 고민해서 · 정신없이 만들어 두고 기한 / 우선도 / 중요도 / 태그 등 기록이 가능했으면’ · ‘퀘스트 목록 쪽도 신경 써서’
#   작가 12/27 01:01 ‘그냥 이미지만 보이는 느낌으로 · 이미지 영역쪽은 테두리와 색깔이 진해지는 게 꼭 필요한가요?’ · ‘이쪽만은 알림에서만 가능한가요? 뒤늦게 바꾸는 게 안 되나요?’
#   ① 그림은 그림만 — 테두리 · 남는 띠 없음(넓은 그림 · 긴 그림 · 색 종이 · 얼굴 · 배너 · 띠) · 칸의 높이가 그림을 따름 · 사진 틀을 끼운 것은 그 틀 그대로   ② [이 쪽만] — 평소 화면에서도 제목 바로 옆에(나중에도 · 다시 누르면 책의 제목)
#   ③ 책을 펴면 목록부터(빈 책은 예정에 커서) · 귀 다섯 · ← → 의 차례(목록 → 예정 → 퀘스트 하나씩 — 쏟아 적은 줄은 건너뜀)
#   ④ 예정 — 쓰고 Enter · 붙여넣은 여러 줄 · #태그와 ‘까지’ 알아듣기 · 줄 고치기(나누기 · 잇기 · 위에 끼우기 · 지우기 · ↑↓) · 빈 줄은 사라짐 · 아무 글자나 치면 적힘 · 쓰던 채로 닫아도 남음
#   ⑤ 무엇부터 할까 — 줄을 칸에 놓으면 우선도와 중요도가 한 번에 · 쪽지 옮기기 · 왼쪽으로 빼면 지움 · 반만 정한 것은 점선   ⑥ 네 칸 — 줄 · 의뢰서 · 우클릭 · 태그 창 · 달력 · Esc
#   ⑦ 상태 — 줄의 표 · 귀에 끌어 놓기 · 완료한 날 · 되돌리기   ⑧ 목록 — 묶어 보기 다섯 · 태그로 거르기 · 접기(이 기기가 기억) · 다른 묶음에 끌어 놓기 · 고른 것의 의뢰서(할 일은 바로) · 누르기 · 두 번 · Enter · ↑↓
#   ⑨ 표지 — 상태별 수 · 급한 것부터 · D-day · 바로 적기 · 되돌리기   ⑩ 옛 의뢰서의 ‘기한’ 글 → 기한 칸으로 한 번만   ⑪ 저장 · 다시 펼침 · 베껴 붙이기 · 백업 · 틀 바꾸기 · 그림 붙여넣기 · 찾기 · 별표
#   ⑫ 저장소의 나쁜 값 · 저장소가 거절한 쓰기 없음   ⑬ 어두운 화면 · 색 종이 · 좁은 화면 · 콘솔 오류 없음
import os, sys, json, datetime as dt
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
exec(open(os.path.join(HERE, 'v914.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
ES = "Book.view.body.ents.map(e => [e.h, e.s || 'ing', e.due || '', e.pr || 0, e.im || 0, (e.tg || []).join('/')])"
ONE = "(h) => { const e = Book.view.body.ents.find(x => x.h === h); return e ? [e.s || 'ing', e.due || '', e.pr || 0, e.im || 0, (e.tg || []).join('/')] : null; }"
LN = "[...document.querySelectorAll('.bv-ln[data-e] .bv-t')].map(t => t.value)"
GS = "[...document.querySelectorAll('.bv-g')].map(g => [g.querySelector('.bv-gh > b').textContent, +g.querySelector('.bv-gh > em').textContent, [...g.querySelectorAll('.bv-tt b')].map(x => x.textContent)])"
MAP = "[...document.querySelectorAll('.bv-slip')].map(x => [x.querySelector('span').textContent, x.closest('.bv-cell').dataset.pr + '/' + x.closest('.bv-cell').dataset.im, x.classList.contains('half')])"
ACT = "(() => { const a = document.activeElement; return [a.className, a.value == null ? '' : a.value, a.selectionStart == null ? -1 : a.selectionStart]; })()"
IXT = "[...document.querySelectorAll('.dx-tabs button')].map(b => [b.querySelector('b').textContent, b.querySelector('i') ? b.querySelector('i').textContent : '', b.classList.contains('on')])"
VW = "Book.view && Book.view.vw"
PS = "document.querySelector('.dx-pos').textContent"
def rect(page, sel, nth=0): return page.evaluate("([s, n]) => { const e = document.querySelectorAll(s)[n]; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }", [sel, nth])
def mid(r, fx=.5, fy=.5): return (r[0] + r[2] * fx, r[1] + r[3] * fy)
def ln(page, h): return page.evaluate("(h) => { const t = [...document.querySelectorAll('.bv-ln .bv-t')].find(x => x.value === h); return [...t.closest('.bv-lines').children].indexOf(t.closest('.bv-ln')) + 1; }", h)
def drag(page, a, b, steps=9, hold=None):
    page.mouse.move(*a); page.mouse.down(); page.mouse.move(a[0] + 5, a[1] + 4)
    for i in range(1, steps + 1): page.mouse.move(a[0] + (b[0] - a[0]) * i / steps, a[1] + (b[1] - a[1]) * i / steps)
    page.wait_for_timeout(120); r = page.evaluate(hold) if hold else None; page.mouse.up(); page.wait_for_timeout(520); return r   # 끌기 뒤 0.4초는 눌림을 삼킴(U.drag)
def grip(page, h): n = ln(page, h); page.hover(f'.bv-ln:nth-child({n})'); page.wait_for_timeout(60); return mid(rect(page, f'.bv-ln:nth-child({n}) .bv-grip'))
def row(page, h): return page.evaluate("(h) => { const r = [...document.querySelectorAll('.bv-row')].find(x => x.querySelector('.bv-tt b').textContent === h); r.scrollIntoView({ block: 'nearest' }); return r.dataset.e; }", h)
def pp(page, h, k): n = ln(page, h); page.hover(f'.bv-ln:nth-child({n})'); page.click(f'.bv-ln:nth-child({n}) .bv-p.{k}'); page.wait_for_timeout(250)
def tab(page, k): page.click(f'.dx-tabs [data-dst="{k}"]' if k != 'list' else '.dx-tabs [data-vw="list"]'); page.wait_for_timeout(300)
def mode(page, m): page.click(f'.bv-md [data-md="{m}"]'); page.wait_for_timeout(220)
def key(d): return d.isoformat()
def paste(page, text): page.evaluate("(t) => { const d = new DataTransfer(); d.setData('text/plain', t); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }", text); page.wait_for_timeout(250)
def raw_open(page, W, z, tpl, nm, body):   # 저장소에 이미 있던 책처럼 — 본문을 그대로 넣고 처음 여는 것처럼 읽음
    w = W("([z, t, n]) => Book.create(z, t, { open: false, name: n })", [z, tpl, nm]); page.wait_for_timeout(900)
    W("([w, b]) => { b.at = Date.now() + 5000; window.__fbRemote('bodies', w, b); Book.forget(w); Book.open(w); }", [w, body]); page.wait_for_timeout(900); return w

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1456, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP); W(RGB)
    check('판 표시 = 지금 판(v9.15 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [9, 15], W("VERSION"))
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(600); z = W("Canvas.curZone().id")
    MKP = """async ([w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#6FA3D8'; x.fillRect(0, 0, w, h); x.fillStyle = '#4E6B52'; x.fillRect(0, h * .65, w, h * .35);
      const b = await new Promise(r => c.toBlob(r, 'image/png')), k = await Scrap.keepImage(new File([b], 'a.png', { type: 'image/png' })); return { b: k.bid, w: k.r.w, h: k.r.h }; }"""
    wide, tall = W(MKP, [960, 400]), W(MKP, [400, 1100])

    # ---------- ① 그림은 그림만 ----------
    PLATE = """() => { const p = document.querySelector('.dx-pg.r .dx-plate'), i = p.querySelector('img'), s = getComputedStyle(p), t = getComputedStyle(i), r = i.getBoundingClientRect(), q = p.getBoundingClientRect(); return { bd: s.borderTopWidth, bg: __rgb(s.backgroundColor)[3], ibg: __rgb(t.backgroundColor)[3], w: Math.round(r.width), h: Math.round(r.height), ph: Math.round(q.height), nat: [i.naturalWidth, i.naturalHeight], fit: t.objectFit, sh: s.boxShadow }; }"""
    bad = {}
    for t in ['people', 'mag', 'quest', 'idea', 'dict', 'free']:
        w = newbook(page, W, z, t, '그림 ' + t)
        for nm, im in (('넓은', wide), ('긴', tall)):
            for pp0 in ('', '#ffe7b3'):
                W("([im, pp]) => { const e = Book.view.body.ents.find(x => x.its.length) || Book.view.body.ents[0]; Book.view.vw = ''; Book.view.eid = e.id; Book.view.iid = e.its[0].id; e.its[0].im = im; e.c = im; if (pp) Book.view.body.pp = pp; else delete Book.view.body.pp; Book.zMode(false); }", [im, pp0]); page.wait_for_timeout(260)
                p = W(PLATE); p['oth'] = W("""() => [...document.querySelectorAll('.dx-book .bk-cv, .dx-book .bk-strip button:not(.bk-addit), .dx-book .pf')].filter(e => e.querySelector('img') && e.getClientRects().length).map(e => { const s = getComputedStyle(e); return [e.className, s.borderTopWidth, (__rgb(s.backgroundColor) || [0, 0, 0, 0])[3]]; }).filter(x => x[1] !== '0px' || x[2] > 0)""")
                ok1 = p['bd'] == '0px' and p['bg'] == 0 and p['ibg'] == 0 and p['sh'] == 'none' and not p['oth'] and p['fit'] == 'contain' and abs(p['ph'] - p['h']) <= 1
                if nm == '넓은': ok1 = ok1 and (abs(p['h'] - p['w'] * 400 / 960) <= 2 or p['h'] >= 170)   # 넓은 그림 = 칸의 높이가 그림의 비율 그대로(위아래로 남는 띠가 생길 자리가 없음)
                else: ok1 = ok1 and 170 <= p['h'] <= 385   # 긴 그림은 높이에서 멈춤
                if not ok1: bad[f'{t} {nm} {pp0}'] = p
        W("Book.close()"); page.wait_for_timeout(180)
    check('① 책 속 그림 — 테두리도, 진해지는 바탕도 없이 그림만(틀 여섯 × 넓은 그림 · 긴 그림 × 흰 종이 · 노란 종이 — 큰 그림 · 얼굴 · 배너 · 작은 띠)', not bad, bad)
    w = newbook(page, W, z, 'mag', '틀 낀 사진'); W("(im) => { const e = Book.view.body.ents[0]; e.z = [{ id: 'k1', t: 'img', im, look: 'f' }, { id: 'k2', t: 'img', im }]; e.zx = Book.view.body.L.map(d => 'f:' + d.id); Book.zMode(false); }", wide); page.wait_for_timeout(300)
    fr = W("['k1', 'k2'].map(k => { const e = [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === k), s = getComputedStyle(e.querySelector('.zb-ph')); return [s.borderTopWidth, (__rgb(s.backgroundColor) || [0, 0, 0, 0])[3]]; })"); W("Book.close()"); page.wait_for_timeout(200)
    check('① [편집]에서 사진 틀을 끼운 그림은 그 틀 그대로 · 틀을 안 끼운 것은 그림만', fr[1] == ['0px', 0] and fr[0][0] == '1px', fr)

    # ---------- ② [이 쪽만] — 어느 화면에서나 ----------
    w = newbook(page, W, z, 'mag', '이 쪽만'); W("Book.view.body.ents.length < 2 && document.querySelector('.bk-add').click()"); page.wait_for_timeout(300)
    if W("document.querySelector('.dx-h1').textContent") == '': page.keyboard.type('둘째'); page.keyboard.press('Enter')
    W("(() => { const v = Book.view; v.eid = v.body.ents[0].id; Book.zMode(false); })()"); page.wait_for_timeout(250)
    vis = lambda s, f: W("([s, f]) => { const b = document.querySelector(`.dx-pg.${s} .bk-fd[data-f=\"${f}\"] .bk-only`); if (!b) return null; const c = getComputedStyle(b); return [+c.opacity, c.pointerEvents, b.classList.contains('on'), b.textContent]; }", [s, f])
    page.mouse.move(700, 870); page.wait_for_timeout(200); v0 = vis('l', 'mean'); page.hover('.dx-pg.l .bk-fd[data-f="mean"] .cn'); page.wait_for_timeout(250); v1 = vis('l', 'mean')
    check('② 평소 화면 — 제목에 손을 올리면 바로 옆에 [이 쪽만](평소에는 안 보임)', v0[0] == 0 and v1 == [1, 'auto', False, '이 쪽만'], [v0, v1])
    page.click('.dx-pg.l .bk-fd[data-f="mean"] .bk-only'); page.wait_for_timeout(300); page.keyboard.press('Control+A'); page.keyboard.type('이 꼭지의 첫 말'); page.keyboard.press('Enter'); page.wait_for_timeout(300)
    k1 = [W(CAPS, 'l')[0], W("Book.view.body.ents[0].nm"), W("Book.view.body.L.find(d => d.id === 'mean').n")]; W("(() => { const v = Book.view; v.eid = v.body.ents[1].id; Book.zMode(false); })()"); page.wait_for_timeout(250); k2 = W(CAPS, 'l')[0]
    check('② 켜고 쓰면 그 쪽의 제목만 바뀜 — 다른 쪽과 책의 제목은 그대로', k1 == ['이 꼭지의 첫 말', {'mean': '이 꼭지의 첫 말'}, '리드'] and k2 == '리드', [k1, k2])
    W("(w) => { Book.close(); return Book.flush(w); }", w); page.wait_for_timeout(300); W("(w) => { Book.forget(w); Book.open(w); }", w); page.wait_for_timeout(800)
    W("(() => { const v = Book.view; v.eid = v.body.ents[0].id; Book.zMode(false); })()"); page.wait_for_timeout(200); page.hover('.dx-pg.l .bk-fd[data-f="mean"] .cn'); page.wait_for_timeout(250); v2 = vis('l', 'mean'); page.click('.dx-pg.l .bk-fd[data-f="mean"] .bk-only'); page.wait_for_timeout(300)
    check('② 나중에 다시 펴도 켜져 있고, 누르면 책의 제목으로 돌아감', v2 == [1, 'auto', True, '이 쪽만'] and W(CAPS, 'l')[0] == '리드' and not W("Book.view.body.ents[0].nm"), [v2, W(CAPS, 'l')])
    page.click('.dx-pg.l .bk-fd[data-f="mean"] .cn'); page.mouse.move(700, 870); page.wait_for_timeout(250); v3 = vis('l', 'mean'); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('② 제목을 쓰는 동안에도 옆에 보임(손을 치워도)', v3[0] == 1 and v3[1] == 'auto', v3); W("Book.close()"); page.wait_for_timeout(250)

    # ---------- ③ 책을 펴면 ----------
    q = W("(z) => Book.create(z, 'quest', { name: '연재 준비' })", z); page.wait_for_timeout(1000)
    check('③ 새 퀘스트 수첩 — 예정 쪽에서 시작하고 바로 적히게 커서가 있음 · 귀 다섯(목록 · 예정 · 진행 중 · 완료 · 미룸)', W(VW) == 'plan' and 'bv-nw' in W(ACT)[0] and [x[0] for x in W(IXT)] == ['목록', '예정', '진행중', '완료', '미룸'] and [x[2] for x in W(IXT)] == [False, True, False, False, False], [W(VW), W(ACT), W(IXT)])
    e0 = W("[document.querySelector('.bv-h1').textContent, document.querySelector('.bv-n').textContent, document.querySelector('.bv-nw').placeholder, !!document.querySelector('.bv-tip .bk-fillsmp'), document.querySelector('.bv-map0').textContent, [...document.querySelectorAll('.bv-ax > b')].map(x => x.textContent)]")
    check('③ 빈 예정 쪽 — 빈 줄 · 쓰는 법 한 줄 · 견본 채우기 · 오른쪽은 ‘무엇부터 할까’ 판(가로 먼저 → 나중 · 세로 높음 → 낮음)', e0[0] == '예정' and e0[1] == '' and 'Enter' in e0[2] and e0[3] and e0[5] == ['먼저', '다음', '나중', '높음', '보통', '낮음'], e0)

    # ---------- ④ 예정 — 줄공책 ----------
    td = dt.date.today(); mon = td - dt.timedelta(days=td.weekday()); D = lambda n: key(td + dt.timedelta(days=n)); wd = lambda w, nx=0: key(mon + dt.timedelta(days=w + 7 * nx)); comeW = lambda w: key(td + dt.timedelta(days=(w - td.weekday()) % 7))
    def near(m, d):
        x = dt.date(td.year, m, d); return key(x if x >= td - dt.timedelta(days=7) else dt.date(td.year + 1, m, d))
    eom = lambda k: key((dt.date(td.year + (td.month - 1 + k + 1) // 12, (td.month - 1 + k + 1) % 12 + 1, 1)) - dt.timedelta(days=1))
    RD = {'답장 오늘까지': ('답장', '', td.isoformat()), '답장 내일까지': ('답장', '', D(1)), '답장 모레까지': ('답장', '', D(2)), '답장 글피까지': ('답장', '', D(3)), '초고 금요일까지': ('초고', '', comeW(4)), '금요일까지 초고': ('초고', '', comeW(4)), '금요일까지, 초고': ('초고', '', comeW(4)),
          '초고 이번 주 금요일까지': ('초고', '', wd(4)), '초고 다음 주 수요일까지': ('초고', '', wd(2, 1)), '초고 다음주 월요일까지': ('초고', '', wd(0, 1)), '초고 이번 주까지': ('초고', '', wd(6)), '초고 다음주까지': ('초고', '', wd(6, 1)), '초고 이번 달까지': ('초고', '', eom(0)), '초고 다음 달까지': ('초고', '', eom(1)),
          '초고 1/5까지': ('초고', '', near(1, 5)), '초고 1월 5일까지': ('초고', '', near(1, 5)), '초고 12/31까지 #원고': ('초고', '원고', near(12, 31)), '#원고 초고 #조사 다듬기': ('초고 다듬기', '원고/조사', ''),
          '초고 13/5까지': ('초고 13/5까지', '', ''), '초고 2/30까지': ('초고 2/30까지', '', ''), '3화까지 읽기': ('3화까지 읽기', '', ''), '회의 #1': ('회의 #1', '', ''), '#원고': ('원고', '원고', ''), '오늘까지': ('오늘까지', '', td.isoformat()), '색은 a#b 그대로': ('색은 a#b 그대로', '', ''), '금요일까지만 기다리기': ('금요일까지만 기다리기', '', '')}
    got = W("(L) => L.map(s => { const r = BView.read(s); return [s, r.h, r.tg.join('/'), r.due]; })", list(RD)); wrong = [g for g in got if tuple(g[1:]) != RD[g[0]]]
    check('④ 알아듣기 — #태그 · 오늘/내일/모레/글피 · 요일 · 이번/다음 주 · 이번/다음 달 · 1/5 · 1월 5일까지(날짜가 아닌 ‘까지’ · 숫자 · 글 속의 #은 쓴 그대로)', not wrong, wrong)
    check('④ 붙여넣은 글의 줄 머리(- • 1. ☐ [ ])는 뗌 · 빈 줄은 건너뜀', W("BView.lines('- 하나\\n• 둘\\n1. 셋\\n☐ 넷\\n[ ] 다섯\\n\\n   \\n2) 여섯\\n2026년 계획\\n-7도의 밤')") == ['하나', '둘', '셋', '넷', '다섯', '여섯', '2026년 계획', '-7도의 밤'], W("BView.lines('- 하나\\n• 둘\\n1. 셋\\n☐ 넷\\n[ ] 다섯\\n\\n   \\n2) 여섯\\n2026년 계획\\n-7도의 밤')"))
    for t in ('장갑 장면 다시', '제목 후보 스무 개 #원고', '표지 작가님께 답장 내일까지 #연락', '연재 요일 정하기 1/5까지'): page.keyboard.type(t); page.keyboard.press('Enter')
    page.wait_for_timeout(250); s1 = W(ES)
    check('④ 쓰고 Enter — 줄이 쌓이고 커서는 다음 줄에 그대로 · #태그와 ‘내일까지’는 글에서 빠져 붙음', s1 == [['장갑 장면 다시', 'plan', '', 0, 0, ''], ['제목 후보 스무 개', 'plan', '', 0, 0, '원고'], ['표지 작가님께 답장', 'plan', D(1), 0, 0, '연락'], ['연재 요일 정하기', 'plan', near(1, 5), 0, 0, '']] and 'bv-nw' in W(ACT)[0] and W(LN) == [x[0] for x in s1] and W("document.querySelector('.bv-n').textContent") == '4', [s1, W(ACT)])
    paste(page, '- 온실 사진 열 장\n- 겨울 외투 이름 #조사\n\n- 5화 끝'); s2 = W(LN)
    check('④ 여러 줄을 붙여넣으면 줄마다 하나 · 알림에 몇 줄인지', s2[4:] == ['온실 사진 열 장', '겨울 외투 이름', '5화 끝'] and W(ES)[5][5] == '조사' and '예정에 3줄을' in W(TOAST), [s2, W(TOAST)])
    n = ln(page, '제목 후보 스무 개'); page.click(f'.bv-ln:nth-child({n}) .bv-t'); page.keyboard.press('End'); page.keyboard.type(' — 짧은 것만 #급함'); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    a1 = W(ACT); page.keyboard.type('끼워 넣은 줄'); page.keyboard.press('ArrowUp'); page.wait_for_timeout(150); a2 = W(ACT)
    check('④ 있던 줄에서 Enter = 바로 아래에 새 줄 · 덧붙인 #태그도 알아들음 · ↑ 로 윗줄', a1[1] == '' and W(LN)[1:3] == ['제목 후보 스무 개 — 짧은 것만', '끼워 넣은 줄'] and W(ES)[1][5] == '원고/급함' and a2[1] == '제목 후보 스무 개 — 짧은 것만', [a1, a2, W(ES)[:3]])
    page.keyboard.press('Home'); page.keyboard.press('Enter'); page.wait_for_timeout(150); a3 = W(ACT); page.keyboard.type('위에 끼운 줄'); page.wait_for_timeout(100); l3 = W(LN)[:3]
    check('④ 줄 맨 앞에서 Enter = 위에 빈 줄', a3[1] == '' and l3 == ['장갑 장면 다시', '위에 끼운 줄', '제목 후보 스무 개 — 짧은 것만'], [a3, l3])
    n = ln(page, '제목 후보 스무 개 — 짧은 것만'); page.click(f'.bv-ln:nth-child({n}) .bv-t'); W("(() => { const t = document.activeElement; t.setSelectionRange(10, 10); })()"); page.keyboard.press('Enter'); page.wait_for_timeout(200); l4 = W(LN)[2:4]
    check('④ 글 가운데서 Enter = 두 줄로 나뉨', l4 == ['제목 후보 스무 개', '— 짧은 것만'] and W(ACT)[1:] == ['— 짧은 것만', 0], [l4, W(ACT)])
    page.keyboard.press('Control+A'); page.keyboard.press('Delete'); page.keyboard.press('Backspace'); page.wait_for_timeout(200); l5 = W(LN)[1:4]
    check('④ 빈 줄에서 Backspace = 그 줄이 사라지고 윗줄 끝으로', l5 == ['위에 끼운 줄', '제목 후보 스무 개', '끼워 넣은 줄'] and W(ACT)[1:] == ['제목 후보 스무 개', 10], [l5, W(ACT)])
    n = ln(page, '끼워 넣은 줄'); page.click(f'.bv-ln:nth-child({n}) .bv-t'); W("(() => { const t = document.activeElement; t.setSelectionRange(2, 2); document.execCommand('insertLineBreak'); })()"); page.wait_for_timeout(200); l6 = [W(LN)[3:5], W(ACT)[1:]]; page.keyboard.press('Control+A'); page.keyboard.press('Delete'); page.keyboard.press('Backspace'); page.keyboard.press('Control+A'); page.keyboard.type('끼워 넣은 줄'); page.wait_for_timeout(120)
    check('④ 글쇠 없이 들어온 줄바꿈(폰 자판 · 한글을 조합하던 중의 Enter)도 ‘아래에 새 줄’', l6 == [['끼워', '넣은 줄'], ['넣은 줄', 0]], l6)
    n = ln(page, '끼워 넣은 줄'); page.click(f'.bv-ln:nth-child({n}) .bv-t'); page.keyboard.press('Control+A'); page.keyboard.press('Delete'); page.click('.bv-h1'); page.wait_for_timeout(250)
    check('④ 글을 다 지우고 손을 떼면 줄이 사라짐', '끼워 넣은 줄' not in W(LN) and len(W(LN)) == 8, W(LN))
    page.hover(f".bv-ln:nth-child({ln(page, '위에 끼운 줄')})"); page.click(f".bv-ln:nth-child({ln(page, '위에 끼운 줄')}) .bv-x"); page.wait_for_timeout(300); d1 = [W(LN), W(TOAST)]; tact(page, '되돌리기'); d2 = W(LN)
    check('④ 줄 오른쪽 × = 지우기 → [되돌리기]로 그 자리에', '위에 끼운 줄' not in d1[0] and '지웠어요' in d1[1] and d2[1] == '위에 끼운 줄' and W(VW) == 'plan', [d1, d2])
    w1 = []
    for sel in ('.dx-pg.r .bv-h2', '.bv-h1', '.dx-pg.l .dx-rh', '.bv-map .bv-cell'): page.click(sel); page.wait_for_timeout(120); w1.append('bv-nw' in W(ACT)[0])
    page.keyboard.type('바로 적힘'); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    check('④ 어디를 누르든 커서가 새 줄에서 기다림 → 그냥 치면 바로 적힘(한글 첫 글자도 온전하게)', all(w1) and W(LN)[-1] == '바로 적힘', [w1, W(LN)[-2:]])
    # 한글을 조합하는 중에 — Enter로 한 줄(마지막 글자가 다음 줄에 남지 않음) · 다른 곳을 누르면 그 줄이 남고 커서는 새 줄로(v9.15.1)
    ime = ctx.new_cdp_session(page)
    def comp(seq): [ime.send('Input.imeSetComposition', {'text': s, 'selectionStart': len(s), 'selectionEnd': len(s)}) for s in seq]; page.wait_for_timeout(60)
    comp(['ㅈ', '자', '장']); ime.send('Input.insertText', {'text': '장'}); comp(['ㄱ', '가', '갑']); ime.send('Input.dispatchKeyEvent', {'type': 'keyDown', 'key': 'Process', 'code': 'Enter', 'windowsVirtualKeyCode': 229}); c0 = [W(LN)[-1], W(ACT)[1]]; ime.send('Input.insertText', {'text': '갑'}); page.keyboard.press('Enter'); page.wait_for_timeout(150); c1 = [W(LN)[-1], W(ACT)[1]]
    comp(['ㅂ', '비']); page.click('.dx-pg.r .bv-h2'); page.wait_for_timeout(200); c2 = [W(LN)[-1], 'bv-nw' in W(ACT)[0], W(ACT)[1]]
    check('④ 한글 조합 — 조합 중의 Enter는 글자를 맺기만 · 그다음 Enter에 한 줄 · 조합하다 다른 곳을 눌러도 그 줄이 남고 커서는 새 줄에', c0 == ['바로 적힘', '장갑'] and c1 == ['장갑', ''] and c2 == ['비', True, ''], [c0, c1, c2]); W("(() => { const b = Book.view.body; b.ents = b.ents.filter(e => !['장갑', '비'].includes(e.h)); BView.paint(); })()"); page.wait_for_timeout(120)
    W("document.activeElement.blur()"); page.keyboard.press('x'); page.keyboard.type(' 표시'); w2 = W(ACT); page.keyboard.press('Control+A'); page.keyboard.press('Delete')
    check('④ 커서가 다른 데로 가 있어도 글자를 치면 새 줄로', w2[1] == 'x 표시', w2)
    # 비어 있는 새 줄에서는 쪽을 볼 때의 글쇠가 그대로 — ← → 넘기기 · Delete 고른 줄 · Esc 책 닫기
    W("BView.paint()"); page.wait_for_timeout(100); k0 = 'bv-nw' in W(ACT)[0]; page.keyboard.press('ArrowLeft'); page.wait_for_timeout(250); k1 = W(VW); page.keyboard.press('ArrowRight'); page.wait_for_timeout(250); k2 = W(VW); page.keyboard.press('Escape'); page.wait_for_timeout(300); k3 = W("!!Book.view"); W("(w) => Book.open(w, { view: 'plan' })", q); page.wait_for_timeout(700)
    check('④ 커서가 기다리는 빈 줄에서 ← → 는 쪽 넘기기 · Esc는 책 닫기(한 번에)', k0 and k1 == 'list' and k2 == 'plan' and k3 is False and W(VW) == 'plan' and 'bv-nw' in W(ACT)[0], [k0, k1, k2, k3, W(ACT)])
    page.keyboard.type('쓰다 만 줄'); page.wait_for_timeout(80); W("(w) => { Book.close(); return Book.flush(w); }", q); page.wait_for_timeout(400); bd = W(BODY, q)
    check('④ Enter를 안 누르고 닫아도 쓰던 줄이 남음', bd['ents'][-1]['h'] == '쓰다 만 줄' and bd['ents'][-1]['s'] == 'plan', bd['ents'][-1])
    long = '아주 길게 쏟아 적은 한 줄 — ' * 4; W("(w) => Book.open(w)", q); page.wait_for_timeout(700); check('③ 줄이 있는 책을 펴면 목록부터', W(VW) == 'list' and W(IXT)[0][2] is True, W(VW))
    tab(page, 'plan'); page.keyboard.type(long); page.wait_for_timeout(100); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    lh = W("(() => { const L = [...document.querySelectorAll('.bv-ln[data-e]')], t = L[L.length - 1].querySelector('.bv-t'); return [t.offsetHeight % 34, t.offsetHeight >= 68, t.scrollHeight <= t.offsetHeight + 1, L.every(x => x.offsetHeight % 34 === 0)]; })()")
    check('④ 긴 줄은 두 줄 · 세 줄이 되고 공책 칸(34)에 맞음 — 잘리지 않음', lh == [0, True, True, True], lh)
    W("(() => { const b = Book.view.body; b.ents = b.ents.filter(e => !/^(아주 길게|쓰다 만|바로 적힘|위에 끼운)/.test(e.h)); BView.paint(); })()"); page.wait_for_timeout(150)

    # ---------- ⑤ 무엇부터 할까 ----------
    cell = lambda p, m: mid(rect(page, f'.bv-cell[data-pr="{p}"][data-im="{m}"]'), .5, .7)
    ov = drag(page, grip(page, '연재 요일 정하기'), cell(1, 3), hold="[document.querySelectorAll('.bv-cell.over').length, (document.querySelector('.bv-cell.over') || {}).dataset ? document.querySelector('.bv-cell.over').dataset.pr : '', document.querySelector('.zb-ghost').textContent, document.querySelectorAll('.bv-ln.src').length, document.querySelectorAll('.bv-ln[data-e]').length]")
    check('⑤ 줄을 끌어 칸에 — 끄는 동안 손을 따라오는 이름표 · 놓을 칸이 켜짐 · 줄은 제자리 → 놓으면 우선도와 중요도가 한 번에', ov == [1, '1', '연재 요일 정하기', 1, 7] and W(ONE, '연재 요일 정하기')[2:4] == [1, 3] and W(MAP) == [['연재 요일 정하기', '1/3', False]], [ov, W(ONE, '연재 요일 정하기'), W(MAP)])
    drag(page, grip(page, '온실 사진 열 장'), cell(3, 1)); drag(page, mid(rect(page, '.bv-cell[data-pr="3"][data-im="1"] .bv-slip')), cell(2, 2))
    check('⑤ 쪽지를 다른 칸으로 — 둘 다 바뀜 · 오른쪽 위에 몇 개를 놓았는지', W(ONE, '온실 사진 열 장')[2:4] == [2, 2] and W("document.querySelector('.dx-pg.r .dx-rh span').textContent") == '2 / 7', [W(ONE, '온실 사진 열 장'), W("document.querySelector('.dx-pg.r .dx-rh span').textContent")])
    L0 = rect(page, '.dx-pg.l .bv-pad'); drag(page, mid(rect(page, '.bv-cell[data-pr="2"][data-im="2"] .bv-slip')), (L0[0] + 220, L0[1] + L0[3] * .8))
    check('⑤ 쪽지를 왼쪽 공책으로 도로 끌면 둘 다 비워짐(줄은 그대로)', W(ONE, '온실 사진 열 장')[2:4] == [0, 0] and '온실 사진 열 장' in W(LN), W(ONE, '온실 사진 열 장'))
    o1 = W(LN); drag(page, grip(page, '5화 끝'), (L0[0] + 200, rect(page, '.bv-ln:nth-child(1)')[1] + 4)); o2 = W(LN)
    check('⑤ 줄 사이로 끌면 차례가 바뀜', o2 == ['5화 끝'] + [x for x in o1 if x != '5화 끝'], [o1, o2])
    W("(() => { const e = Book.view.body.ents.find(x => x.h === '겨울 외투 이름'); e.pr = 2; BView.paint(); })()"); page.wait_for_timeout(120); hf = [x for x in W(MAP) if x[0] == '겨울 외투 이름']
    check('⑤ 하나만 정한 것은 점선 쪽지로 가운데 칸에', hf == [['겨울 외투 이름', '2/2', True]], hf)
    page.click('.bv-cell[data-pr="1"][data-im="3"] .bv-slip'); page.wait_for_timeout(150); sl = W("[...document.querySelectorAll('.bv-ln.sel .bv-t, .bv-slip.sel span')].map(x => x.value || x.textContent)"); page.mouse.click(*cell(3, 1)); page.wait_for_timeout(200)
    check('⑤ 쪽지를 누르면 왼쪽 줄도 함께 켜짐 · 고른 채 빈 칸을 눌러도 옮겨짐(손가락)', sl == ['연재 요일 정하기', '연재 요일 정하기'] and W(ONE, '연재 요일 정하기')[2:4] == [3, 1], [sl, W(ONE, '연재 요일 정하기')])
    W("(() => { const f = h => Book.view.body.ents.find(x => x.h === h); Object.assign(f('연재 요일 정하기'), { pr: 1, im: 3 }); BView.paint(); })()"); page.wait_for_timeout(120)

    # ---------- ⑥ 네 칸 ----------
    W("document.activeElement.blur(); Book.view.eid = null; BView.paint()"); page.mouse.move(720, 868); page.wait_for_timeout(200)
    SL = "(h) => { const t = [...document.querySelectorAll('.bv-ln .bv-t')].find(x => x.value === h), l = t.closest('.bv-ln'); return ['tg', 'pr', 'im', 'due'].map(k => { const b = l.querySelector('.bv-p.' + k); return [b.classList.contains('no'), +(+getComputedStyle(b).opacity).toFixed(1)]; }); }"
    n0 = W(SL, '장갑 장면 다시'); x0 = W("(h) => { const l = [...document.querySelectorAll('.bv-ln')].find(x => x.querySelector('.bv-t').value === h), r = l.getBoundingClientRect(); return [Math.round(r.top), Math.round(l.querySelector('.bv-t').offsetWidth)]; }", '장갑 장면 다시'); page.hover(f".bv-ln:nth-child({ln(page, '장갑 장면 다시')})"); page.wait_for_timeout(200); n1 = W(SL, '장갑 장면 다시'); x1 = W("(h) => { const l = [...document.querySelectorAll('.bv-ln')].find(x => x.querySelector('.bv-t').value === h), r = l.getBoundingClientRect(); return [Math.round(r.top), Math.round(l.querySelector('.bv-t').offsetWidth)]; }", '장갑 장면 다시')
    check('⑥ 안 정한 칸은 안 보이다가 줄에 손을 올리면 옅게 — 줄은 흔들리지 않음', all(x == [True, 0] for x in n0) and all(x == [True, .5] for x in n1) and x0 == x1, [n0, n1, x0, x1])
    pp(page, '장갑 장면 다시', 'pr'); mp = W("[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim())"); menu(page, W, '다음'); pp(page, '장갑 장면 다시', 'im'); menu(page, W, '높음')
    check('⑥ 줄의 우선도 · 중요도 — 누르면 셋 중에(정한 뒤에는 ‘정하지 않음’도)', [x[-2:] for x in mp[:3]] == ['먼저', '다음', '나중'] and W(ONE, '장갑 장면 다시')[2:4] == [2, 3], [mp, W(ONE, '장갑 장면 다시')])
    pp(page, '장갑 장면 다시', 'pr'); mp2 = W("[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim())"); menu(page, W, '정하지 않음')
    check('⑥ ‘정하지 않음’ → 저장에서도 빠짐', '정하지 않음' in mp2 and W("!('pr' in Book.view.body.ents.find(x => x.h === '장갑 장면 다시'))"), mp2)
    pp(page, '장갑 장면 다시', 'due'); cal = W("!!document.querySelector('body > .vb-whp')"); page.keyboard.press('Escape'); page.wait_for_timeout(200); c2 = W("[!!document.querySelector('body > .vb-whp'), !!Book.view]")
    pp(page, '장갑 장면 다시', 'due'); W("(k) => { const p = document.querySelector('.vb-whp'), d = [...p.querySelectorAll('button')].find(b => (b.dataset.d || b.dataset.k || b.dataset.day) === k) || [...p.querySelectorAll('button')].find(b => b.textContent.trim() === '오늘'); d.click(); }", td.isoformat()); page.wait_for_timeout(300)
    check('⑥ 기한 — 사이트의 작은 달력 · Esc는 달력만 닫음(책은 그대로) · 고르면 D-day', cal and c2 == [False, True] and W(ONE, '장갑 장면 다시')[1] == td.isoformat() and 'D-day' in W("(h) => [...document.querySelectorAll('.bv-ln')].find(x => x.querySelector('.bv-t').value === h).querySelector('.bv-p.due').textContent", '장갑 장면 다시'), [cal, c2, W(ONE, '장갑 장면 다시')])
    pp(page, '장갑 장면 다시', 'tg'); page.keyboard.type('원고'); page.keyboard.press('Enter'); page.wait_for_timeout(150); page.keyboard.type('#새 태그'); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    tp1 = W("[...document.querySelectorAll('.bv-tp .bv-tg')].map(b => [b.textContent, b.classList.contains('on')])"); page.click('.bv-tp [data-t="연락"]'); page.wait_for_timeout(200); g1 = W(ONE, '장갑 장면 다시')[4]; page.click('.bv-tp [data-t="연락"]'); page.wait_for_timeout(200); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('⑥ 태그 창 — 쓰고 Enter로 붙임(#과 빈칸은 떼고) · 이 책의 태그를 눌러 붙이고 뗌 · Esc는 창만', ['#원고', True] in tp1 and ['#새태그', True] in tp1 and g1 == '원고/새태그/연락' and W(ONE, '장갑 장면 다시')[4] == '원고/새태그' and W("[!!document.querySelector('.bv-tp'), !!Book.view]") == [False, True], [tp1, g1, W(ONE, '장갑 장면 다시')])
    page.click(f".bv-ln:nth-child({ln(page, '5화 끝')}) .bv-t", button='right'); page.wait_for_timeout(300); mr = W("[...document.querySelectorAll('body > .menu > button')].map(b => b.querySelector('span') ? b.querySelector('span').textContent : b.textContent)"); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('⑥ 줄 우클릭 — 상태 · 기한 · 우선도 · 중요도 · 태그 · 위에 빈칸(v9.17) · 펼쳐서 쓰기 · 별표 · 지우기(길게 쓰기는 퀘스트에 없음)', all(any(k in m for m in mr) for k in ('상태', '기한', '우선도', '중요도', '태그', '위에 빈칸 넣기', '펼쳐서 쓰기', '별표', '지우기')) and len(mr) == 9, mr)

    # ---------- ⑦ 상태 ----------
    n = ln(page, '5화 끝'); page.click(f'.bv-ln:nth-child({n}) .bv-mk'); page.wait_for_timeout(250); ms = W("[...document.querySelectorAll('body > .menu > button')].map(b => (b.querySelector('span') || b).textContent)"); menu(page, W, '진행 중'); t1 = W(TST)
    check('⑦ 줄 앞의 표 — 상태 넷(예정 · 진행 중 · 완료 · 미룸) → 진행 중 = 줄이 빠지고 알림에 [펼치기] · [되돌리기]', ms == ['예정', '진행 중', '완료', '미룸'] and '5화 끝' not in W(LN) and W(ONE, '5화 끝')[0] == 'ing' and W("!('s' in Book.view.body.ents.find(x => x.h === '5화 끝'))") and t1 and '시작' in t1[0] and t1[1] == ['펼치기', '되돌리기'], [ms, t1])
    tact(page, '펼치기'); check('⑦ [펼치기] → 그 퀘스트의 의뢰서 한 쪽(이름 · 상태 넷 · 네 칸)', W(VW) == '' and W("document.querySelector('.dx-h1').textContent") == '5화 끝' and W("[...document.querySelectorAll('.dx-pg.l .bk-st button')].map(b => [b.textContent, b.classList.contains('on')])") == [['예정', False], ['진행 중', True], ['완료', False], ['미룸', False]] and W("[...document.querySelectorAll('.dx-pg.l .bv-st .c > b')].map(b => b.textContent)") == ['기한', '우선도', '중요도', '태그'], W("document.querySelector('.dx-pg.l').innerText.slice(0, 200)"))
    page.click('.dx-pg.l .bv-st [data-ps="pr:1"]'); page.wait_for_timeout(200); page.click('.dx-pg.l .bv-st [data-ps="im:2"]'); page.wait_for_timeout(200); s7 = W(ONE, '5화 끝')[2:4]; page.click('.dx-pg.l .bv-st [data-ps="im:2"]'); page.wait_for_timeout(200)
    page.click('.dx-pg.l .bv-st .c.tg .bv-tga'); page.wait_for_timeout(250); page.keyboard.type('원고'); page.keyboard.press('Enter'); page.wait_for_timeout(150); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    page.click('.dx-pg.l .bv-st .c.due .v'); page.wait_for_timeout(250); W("[...document.querySelectorAll('.vb-whp button')].find(b => b.textContent.trim() === '내일' || b.dataset.d === '%s').click()" % D(1)); page.wait_for_timeout(300)
    check('⑦ 펼친 쪽의 네 칸 — 리본 · 점을 누르면 바로(같은 것을 다시 누르면 지움) · 태그 · 기한', s7 == [1, 2] and W(ONE, '5화 끝') == ['ing', D(1), 1, 0, '원고'] and 'D-1' in W("document.querySelector('.dx-pg.l .bv-st .c.due').textContent"), [s7, W(ONE, '5화 끝')])
    page.click('.dx-pg.l .bk-st [data-s="done"]'); page.wait_for_timeout(250); dn = W("Book.view.body.ents.find(x => x.h === '5화 끝')"); page.click('.dx-pg.l .bk-st [data-s="hold"]'); page.wait_for_timeout(250); hd = W("Book.view.body.ents.find(x => x.h === '5화 끝')")
    check('⑦ 완료하면 완료한 날이 적히고 · 다른 상태로 바꾸면 지워짐', dn.get('s') == 'done' and dn.get('da') == td.isoformat() and hd.get('s') == 'hold' and 'da' not in hd, [dn.get('da'), hd.get('da')])
    tab(page, 'plan'); dr = drag(page, grip(page, '온실 사진 열 장'), mid(rect(page, '.dx-tabs [data-dst="done"]')), hold="[...document.querySelectorAll('.dx-tabs button.over')].map(b => b.dataset.dst)")
    check('⑦ 줄을 책 오른쪽 귀에 끌어다 놓기 — 귀가 켜지고 그 상태로(비어 있던 귀에도)', dr == ['done'] and W(ONE, '온실 사진 열 장')[0] == 'done', [dr, W(ONE, '온실 사진 열 장')]); u1 = W(LN); tact(page, '되돌리기')
    check('⑦ [되돌리기] → 예정의 그 자리로', '온실 사진 열 장' not in u1 and W(ONE, '온실 사진 열 장')[0] == 'plan' and '온실 사진 열 장' in W(LN) and W(VW) == 'plan', [u1, W(LN)])

    # ---------- ⑧ 목록 ----------
    W("Book.close()"); page.wait_for_timeout(250); q2 = newbook(page, W, z, 'quest', '목록 시험')
    check('⑧ 견본을 채우면 목록이 펼쳐짐', W(VW) == 'list' and W("document.querySelector('.bv-h1').textContent") == '퀘스트 목록', W(VW))
    g0 = W(GS); check('⑧ 상태 — 진행 중 · 예정 · 미룸 · 완료(완료는 접힘) · 줄에 할 일 몇 개 · 태그 · 우선도 · 중요도 · D-day', [x[0] for x in g0] == ['진행 중', '예정', '미룸', '완료'] and [x[1] for x in g0] == [2, 7, 1, 1] and g0[3][2] == [] and W("(() => { const r = document.querySelector('.bv-row'); return [r.querySelector('.bv-ck').textContent, r.querySelector('.bv-p.tg').textContent, r.querySelector('.bv-p.pr').textContent, r.querySelectorAll('.bv-p.im b.on').length, r.querySelector('.bv-p.due').textContent, r.classList.contains('sel')]; })()") == ['1/3', '#원고', '1', 3, 'D-3', True], g0)
    mode(page, 'due'); g1 = W(GS); mode(page, 'pr'); g2 = W(GS); mode(page, 'im'); g3 = W(GS); mode(page, 'tg'); g4 = W(GS)
    check('⑧ 기한 — 오늘부터 가까운 차례로 묶임 · 기한 없음은 뒤 · 미룸과 완료는 맨 뒤', g1[0][0] == '오늘' and g1[0][2] == ['표지 작가님께 답장'] and g1[-3][0] == '기한 없음' and [x[0] for x in g1[-2:]] == ['미룸', '완료'] and sum(x[1] for x in g1) == 11, g1)
    check('⑧ 우선도(먼저 · 다음 · 나중 · 아직) · 중요도(높음 · 보통 · 낮음 · 아직) · 태그(많이 쓴 것부터 · 태그 없음)', [x[0] for x in g2[:4]] == ['먼저', '다음', '나중', '아직'] and g2[0][2] == ['표지 작가님께 답장', '1화 첫 문장 정하기', '연재 요일 정하기'] and [x[0] for x in g3[:4]] == ['높음', '보통', '낮음', '아직'] and [x[0] for x in g4[:4]] == ['#원고', '#조사', '#연락', '태그 없음'], [g2, g3, g4])
    mode(page, 'state'); page.click('.bv-tf [data-tf="조사"]'); page.wait_for_timeout(200); f1 = [W(GS), W("document.querySelector('.bv-n').textContent")]; page.click('.bv-tf [data-tf="원고"]'); page.wait_for_timeout(200); f2 = W("document.querySelector('.bv-n').textContent"); page.click('.bv-tf [data-tf="조사"]'); page.click('.bv-tf [data-tf="원고"]'); page.wait_for_timeout(200)
    check('⑧ 태그로 거르기 — 그 태그가 붙은 것만 · 여럿을 켜면 합쳐서 · 다시 누르면 풀림', [x[1] for x in f1[0]] == [2, 1] and f1[1] == '3' and f2 == '6' and W("document.querySelector('.bv-n').textContent") == '11', [f1, f2])
    page.click('.bv-g[data-g="done"] .bv-gh'); page.wait_for_timeout(200); page.click('.bv-g[data-g="plan"] .bv-gh'); page.wait_for_timeout(200); mode(page, 'due'); W("Book.close()"); page.wait_for_timeout(250); W("(w) => Book.open(w)", q2); page.wait_for_timeout(700); r1 = [W("document.querySelector('.bv-md .on').textContent"), W(GS)]; mode(page, 'state'); r2 = W(GS)
    check('⑧ 묶는 법과 접은 묶음은 이 기기가 기억', r1[0] == '기한' and r2[1][2] == [] and r2[3][2] == ['인물 잡지에 두 사람 채우기'] and '완료' in W("document.querySelector('.bv-g[data-g=\"done\"] .bv-row').textContent"), [r1[0], r2])
    page.click('.bv-g[data-g="plan"] .bv-gh'); page.wait_for_timeout(200)
    page.click(f".bv-row[data-e=\"{row(page, '3화 고백 대사 지우기')}\"]"); page.wait_for_timeout(200)
    c1 = W("(() => { const R = document.querySelector('.dx-pg.r'); return [R.querySelector('.bv-ct').textContent, [...R.querySelectorAll('.dx-cap')].map(x => x.firstChild.textContent), [...R.querySelectorAll('.bv-tb b')].map(x => x.textContent), R.querySelectorAll('.bk-ck.ro li').length, [...R.querySelectorAll('.bv-cft button')].map(x => x.textContent), R.querySelectorAll('textarea, [contenteditable]').length]; })()")
    check('⑧ 줄을 누르면 오른쪽에 그 의뢰서 — 표 · 의뢰 내용 · 할 일 · 보상(빈 칸은 안 보임) · [펼쳐서 쓰기]', c1 == ['3화 고백 대사 지우기', ['의뢰서', '의뢰 내용', '할 일', '보상'], ['의뢰인', '난이도'], 3, ['펼쳐서 쓰기'], 0], c1)
    page.click('.dx-pg.r .bk-ck.ro li:nth-child(3) .b'); page.wait_for_timeout(200); check('⑧ 오른쪽에서 할 일을 바로 표시 — 왼쪽 줄의 수와 막대도 함께', W("(() => { const r = document.querySelector('.bv-row.sel'); return [r.querySelector('.bv-ck').textContent, r.querySelector('.bv-bar').style.width]; })()") == ['3/3', '100%'], W("document.querySelector('.bv-row.sel').textContent"))
    a0 = W("Book.view.eid"); page.keyboard.press('ArrowDown'); page.wait_for_timeout(150); a1 = W("document.querySelector('.bv-ct').textContent"); page.keyboard.press('ArrowUp'); page.wait_for_timeout(120); page.keyboard.press('ArrowUp'); page.wait_for_timeout(120); page.keyboard.press('Enter'); page.wait_for_timeout(300)
    check('⑧ ↑ ↓ 로 고르고 Enter로 펼침', a1 == '온실 사진 열 장 찾기' and W(VW) == '' and W("document.querySelector('.dx-h1').textContent") == '1화 첫 문장 정하기', [a1, W("document.querySelector('.dx-h1') && document.querySelector('.dx-h1').textContent")])
    tab(page, 'list'); page.dblclick(f".bv-row[data-e=\"{row(page, '북부 저택 자료 모으기')}\"] .bv-tt"); page.wait_for_timeout(350); check('⑧ 두 번 누르면 펼침', W(VW) == '' and W("document.querySelector('.dx-h1').textContent") == '북부 저택 자료 모으기', W("document.querySelector('.dx-pg.l').innerText.slice(0, 60)"))
    tab(page, 'list'); mode(page, 'pr'); a = row(page, '제목 후보 스무 개'); W("document.querySelector('.dx-pg.l').scrollTop = 0"); src = rect(page, f'.bv-row[data-e="{a}"]')
    if src[1] > 760: W("(id) => document.querySelector(`.bv-row[data-e=\"${id}\"]`).scrollIntoView({ block: 'end' })", a); page.wait_for_timeout(100); src = rect(page, f'.bv-row[data-e="{a}"]')
    dl = drag(page, mid(src, .4), mid(rect(page, '.bv-g[data-g="pr2"] .bv-ol'), .4), hold="[...document.querySelectorAll('.bv-g.over')].map(g => g.dataset.g)"); check('⑧ 줄을 다른 묶음에 끌어다 놓으면 그 값으로(우선도)', dl == ['pr2'] and W(ONE, '제목 후보 스무 개')[2] == 2, [dl, W(ONE, '제목 후보 스무 개')])
    mode(page, 'state'); drag(page, mid(rect(page, f'.bv-row[data-e="{a}"]'), .4), mid(rect(page, '.bv-g[data-g="ing"] .bv-ol'), .4)); check('⑧ 상태 묶음에 놓으면 상태가 — 알림에 되돌리기', W(ONE, '제목 후보 스무 개')[0] == 'ing' and '시작' in W(TOAST), [W(ONE, '제목 후보 스무 개'), W(TOAST)])
    o0 = W(GS)[0][2]; r0 = rect(page, f'.bv-row[data-e="{a}"]'); drag(page, mid(r0, .4), (r0[0] + 200, rect(page, '.bv-g[data-g="ing"] .bv-row')[1] + 4)); check('⑧ 같은 묶음 안에서는 차례가 바뀜(상태로 묶었을 때)', W(GS)[0][2] == ['제목 후보 스무 개'] + [x for x in o0 if x != '제목 후보 스무 개'], [o0, W(GS)[0][2]])
    page.click(f".bv-row[data-e=\"{row(page, '온실 사진 열 장 찾기')}\"]"); page.wait_for_timeout(200); st0 = W("[...document.querySelectorAll('.bv-cft button')].map(x => x.textContent)"); page.click('.bv-cft [data-start]'); page.wait_for_timeout(300)
    check('⑧ 예정인 것의 의뢰서에는 [시작하기]', st0 == ['시작하기', '펼쳐서 쓰기'] and W(ONE, '온실 사진 열 장 찾기')[0] == 'ing', [st0, W(ONE, '온실 사진 열 장 찾기')])
    # 차례
    W(CLR); tab(page, 'list'); seq = [W(PS)]
    for _ in range(3): page.keyboard.press('ArrowRight'); page.wait_for_timeout(250); seq.append(W(PS))
    W("(() => { const v = Book.view; })()"); page.keyboard.press('ArrowLeft'); page.wait_for_timeout(250); back1 = W(PS); page.keyboard.press('ArrowLeft'); page.wait_for_timeout(250); back2 = W(PS); page.keyboard.press('ArrowLeft'); page.wait_for_timeout(250); back3 = W(PS)
    check('③ ← → 의 차례 — 목록 → 예정 → 진행 중 첫 퀘스트 → 다음(쏟아 적은 예정의 줄은 한 장씩 넘기지 않음) · 거꾸로도', seq[0] == '퀘스트 목록' and seq[1] == '예정' and seq[2].startswith('제목 후보 스무 개') and [back1.split(' ①')[0], back2, back3] == [seq[2].split(' ①')[0], '예정', '퀘스트 목록'], [seq, back1, back2, back3])
    page.click('.bk-find'); page.wait_for_timeout(250); menu(page, W, '카일이 웃는'); check('⑪ 찾기 — 예정의 줄이면 예정 쪽의 그 줄로', W(VW) == 'plan' and W("document.querySelector('.bv-ln.sel .bv-t').value") == '카일이 웃는 장면 — 아껴 둘 것', W(VW))
    page.click('.bk-find'); page.wait_for_timeout(250); menu(page, W, '북부 저택'); check('⑪ 찾기 — 시작한 것이면 그 쪽으로', W(VW) == '' and W("document.querySelector('.dx-h1').textContent") == '북부 저택 자료 모으기')
    # 줄에도 별표 · 넣은 조각이 몇 개인지
    tab(page, 'list'); W("(() => { const e = Book.view.body.ents.find(x => x.h === '1화 첫 문장 정하기'); e.st = 1; e.z = [{ id: '@top', t: '@', p: 'top' }, { id: 'f:mean', t: 'f', f: 'mean' }, { id: 'n1', t: 'note', html: '메모' }]; Book.view.eid = e.id; BView.paint(); })()"); page.wait_for_timeout(150)
    s1 = W("[[...document.querySelectorAll('.bv-row')].filter(r => r.querySelector('.bv-sr')).map(r => r.querySelector('.bv-tt b').textContent), (document.querySelector('.bv-nz') || {}).textContent]"); W("(() => { const e = Book.view.body.ents.find(x => x.h === '1화 첫 문장 정하기'); delete e.st; delete e.z; BView.paint(); })()"); page.wait_for_timeout(120)
    check('⑧ 별표한 줄에는 작은 별 · [편집]에서 넣은 조각이 있으면 몇 개인지(펼치면 보임)', s1 == [['1화 첫 문장 정하기'], '넣은 조각 1 — 펼치면 보여요'], s1)
    # 별표만
    tab(page, 'list'); W("(() => { Book.view.body.ents.find(e => e.h === '5화 끝을 등으로 닫아 보기').st = 1; })()"); page.click('.bk-star'); page.wait_for_timeout(250); sx = [W(GS), W(IXT)]; tab(page, 'plan'); sy = W(LN); page.keyboard.type('별표 중에 적음'); page.keyboard.press('Enter'); page.wait_for_timeout(250)
    check('⑪ 별표한 것만 — 목록 · 예정도 그것만 · 그 상태에서 새로 적으면 다 보기로 풀림(적은 줄이 사라져 보이지 않게)', [x[1] for x in sx[0]] == [1] and sy == ['5화 끝을 등으로 닫아 보기'] and W("Book.view.star") is False and '별표 중에 적음' in W(LN), [sx, sy, W(LN)])
    # 그림 붙여넣기
    tab(page, 'list'); page.click(f".bv-row[data-e=\"{row(page, '1화 첫 문장 정하기')}\"]"); page.wait_for_timeout(150); W(PASTE, ['p.jpg', 90]); page.wait_for_timeout(1200); pi = W("[Book.view.vw, document.querySelector('.dx-h1').textContent, Book.view.body.ents.find(e => e.h === '1화 첫 문장 정하기').its.length]")
    check('⑪ 목록에서 그림을 붙여넣으면 고른 퀘스트를 펼쳐 거기에', pi == ['', '1화 첫 문장 정하기', 2], pi)
    tab(page, 'plan'); W("document.activeElement.blur(); Book.view.eid = null"); W(PASTE, ['p.jpg', 90]); page.wait_for_timeout(500); check('⑪ 고른 것이 없으면 어디에 붙일지 알려 줌(아무 일도 안 생김)', '펼친 쪽에' in W(TOAST) and W(VW) == 'plan', W(TOAST))
    # 틀 바꾸기 · 되돌리기
    n = W("Book.view.body.ents.length"); page.click('.bk-tplb'); page.wait_for_timeout(300); menux(page, W, '구상 노트 틀'); page.wait_for_timeout(400); m1 = [W(VW), W("document.querySelectorAll('.bv-ln, .bv-row').length"), W("Book.view.body.ents.length")]; page.click('.bk-tplb'); page.wait_for_timeout(300); menux(page, W, '퀘스트 수첩 틀'); page.wait_for_timeout(400)
    check('⑪ 틀을 바꾸면 그 틀의 화면으로(v9.17 — 예정 쪽이던 것은 구상 노트의 ‘적어 둔 씨앗’으로) · 도로 바꾸면 예정 · 기한 · 태그가 그대로', m1[0] == 'plan' and m1[1] > 0 and m1[2] == n and W(VW) == 'plan' and W(ONE, '1화 첫 문장 정하기')[1:] == [D(3), 1, 3, '원고'], [m1, W(VW), W(ONE, '1화 첫 문장 정하기')])
    page.click('.bk-zed'); page.wait_for_timeout(500); z1 = W("[Book.view.vw, Book.view.zm, document.querySelector('.dx-h1').textContent, !!document.querySelector('.dx-pg.l .zb')]"); selz(page, 'l', '@state'); page.click('.dx-pg.l .bv-st [data-ps="pr:3"]'); page.wait_for_timeout(250); z2 = W("Book.view.body.ents.find(e => e.h === document.querySelector('.dx-h1').textContent).pr"); page.keyboard.press('Control+Z'); page.wait_for_timeout(300); z3 = W("Book.view.body.ents.find(e => e.h === document.querySelector('.dx-h1').textContent).pr"); edit_off(page)
    check('⑪ 목록에서 [편집] → 고른 퀘스트를 펼쳐서 켬 · 편집 중에 바꾼 우선도도 Ctrl+Z로', z1[0] == '' and z1[1] is True and z1[3] and z2 == 3 and z3 != 3, [z1, z2, z3])

    # ---------- ⑨ 표지 ----------
    W("(w) => { Book.close(); return Book.flush(w); }", q2); page.wait_for_timeout(600)
    CV = "(w) => { const e = Canvas.elOf(w); return { cn: e.querySelector('.bk-cn').textContent, rows: [...e.querySelectorAll('.bk-rows li.q')].map(l => [l.querySelector('b').textContent, (l.querySelector('.bv-si') || { className: { baseVal: '' } }).className.baseVal.split(' s-')[1], (l.querySelector('.qs-due') || {}).textContent || '']), dump: !e.querySelector('.bk-dump').hidden }; }"
    c = W(CV, q2); it = W("(w) => [S.items[w].ns, S.items[w].cv[0]]", q2)
    check('⑨ 표지 — 상태별 수 · 급한 것이 맨 위(D-day) → 진행 중 → 예정 → 미룸 · 완료는 뒤 · 상태 표', c['rows'][0] == ['표지 작가님께 답장', 'plan', 'D-day'] and c['rows'][1][1] == 'ing' and '진행' in c['cn'] and '예정' in c['cn'] and c['cn'].index('진행') < c['cn'].index('예정') and [r[1] for r in c['rows']].index('hold') > max(i for i, r in enumerate(c['rows']) if r[1] == 'plan'), [c, it])
    box = f'.wbw[data-wb="{q2}"] .bk-dump input'; page.click(box); page.keyboard.type('표지에서 적음 #급함 내일까지'); page.keyboard.press('Enter'); page.wait_for_timeout(700)
    k = W(BODY, q2)['ents'][-1]; check('⑨ 표지에서 바로 적기 — 책을 펴지 않고 예정에(태그 · 기한도) · 커서는 그대로', not W("!!Book.view") and [k['h'], k['s'], k.get('due'), k.get('tg')] == ['표지에서 적음', 'plan', D(1), ['급함']] and '예정에 적었어요' in W(TOAST) and W("document.activeElement.matches('.bk-dump input')") and W(CV, q2)['rows'][1][0] == '표지에서 적음', [k, W(TOAST), W(CV, q2)['rows'][:3]])
    tact(page, '되돌리기'); page.wait_for_timeout(500); check('⑨ [되돌리기]', all(e['h'] != '표지에서 적음' for e in W(BODY, q2)['ents']), [e['h'] for e in W(BODY, q2)['ents']][-2:])
    page.click(f'.wbw[data-wb="{q2}"] .bk-rows li.q:first-child'); page.wait_for_timeout(800); v1 = [W(VW), W("(document.querySelector('.bv-ln.sel .bv-t') || {}).value")]; W("Book.close()"); page.wait_for_timeout(300); page.click(f'.wbw[data-wb="{q2}"] .bk-rows li.q.s-ing'); page.wait_for_timeout(800); v2 = W(VW); W("Book.close()"); page.wait_for_timeout(300)
    check('⑨ 표지의 예정 줄 → 예정 쪽의 그 줄 · 진행 중인 줄 → 그 퀘스트', v1 == ['plan', '표지 작가님께 답장'] and v2 == '', [v1, v2])
    m1 = W("(w) => { const d = document.createElement('div'); d.innerHTML = Book.mini(S.items[w], 3); return [...d.querySelectorAll('li')].map(l => l.textContent); }", q2); check('⑨ 작은 카드(화 보드 · 원고 곁)에도 급한 것부터 · D-day', '표지 작가님께 답장' in m1[0] and 'D-day' in m1[0], m1)

    # ---------- ⑩ 옛 의뢰서 ----------
    now = 1000 * int(dt.datetime.now().timestamp())
    old = {'bk': 1, 'tpl': 'quest', 'L': [{'id': 'info', 'k': 'table', 'n': '의뢰서', 'hz': 1, 'rows': ['의뢰인', '기한', '난이도']}, {'id': 'mean', 'k': 'lead', 'n': '의뢰 내용'}, {'id': 'todo', 'k': 'check', 'n': '할 일'}], 'R': [{'id': 'body', 'k': 'text', 'n': '한 일'}], 'X': [], 'ents': [
        {'id': 'o1', 'h': '날짜로 적은 것', 'k': '', 'f': {'info': [{'k': '의뢰인', 'v': '나'}, {'k': '기한', 'v': '1/5'}, {'k': '난이도', 'v': '★'}]}, 'its': [], 'at': now},
        {'id': 'o2', 'h': '글로 적은 것', 'k': '', 'f': {'info': [{'k': '의뢰인', 'v': '나'}, {'k': '기한', 'v': '이번 주 안에'}]}, 'its': [], 'at': now, 's': 'hold'},
        {'id': 'o3', 'h': '비워 둔 것', 'k': '', 'f': {'info': [{'k': '기한', 'v': ''}]}, 'its': [], 'at': now, 's': 'done'},
        {'id': 'o4', 'h': '2027년으로', 'k': '', 'f': {'info': [{'k': '기한', 'v': '2027년 3월 2일'}]}, 'its': [], 'at': now}]}
    w = raw_open(page, W, z, 'quest', '옛 수첩', old); om = W("Book.view.body.ents.map(e => [e.h, e.due || '', (e.f.info || []).map(r => r.k + '=' + r.v), e.s || 'ing'])"); rows = W("Book.view.body.L.find(d => d.id === 'info').rows")
    check('⑩ 옛 의뢰서의 ‘기한’ — 날짜는 기한 칸으로 · 글(‘이번 주 안에’)은 표에 그대로 · 빈 줄은 걷음 · 상태는 그대로', om == [['날짜로 적은 것', near(1, 5), ['의뢰인=나', '난이도=★'], 'ing'], ['글로 적은 것', '', ['의뢰인=나', '기한=이번 주 안에'], 'hold'], ['비워 둔 것', '', [], 'done'], ['2027년으로', '2027-03-02', [], 'ing']] and rows == ['의뢰인', '난이도'], [om, rows])
    W("(() => { const e = Book.view.body.ents[1]; e.f.info.push({ k: '기한', v: '12/31' }); e.at = Date.now(); })()"); W("(w) => { Book.close(); return Book.flush(w); }", w); page.wait_for_timeout(500); W("(w) => { Book.forget(w); Book.open(w); }", w); page.wait_for_timeout(800)
    check('⑩ 옮기는 것은 한 번만 — 그 뒤에 표에 적은 ‘기한’ 줄은 건드리지 않음', W("[Book.view.body.ents[1].due || '', Book.view.body.ents[1].f.info.length]") == ['', 3] and W(BODY, w).get('qv') == 2, W("Book.view.body.ents[1]")); W("Book.close()"); page.wait_for_timeout(250)

    # ---------- ⑪ 저장 · 베껴 붙이기 · 백업 ----------
    W("(w) => { Book.forget(w); Book.open(w); }", q2); page.wait_for_timeout(800); s0 = W(ES); check('⑪ 저장소에서 다시 읽어도 그대로(상태 · 기한 · 우선도 · 중요도 · 태그)', ['표지 작가님께 답장', 'plan', D(0), 1, 2, '연락'] in s0 and ['제목 후보 스무 개', 'ing', '', 2, 0, ''] in s0, s0); W("Book.close()"); page.wait_for_timeout(200)
    c2 = W("async (w) => { const id = U.uid(); await Store.write('items', id, Object.assign({}, S.items[w], { id, x: 900 })); await Book.cloneBody(w, id); return id; }", q2); page.wait_for_timeout(1000); cb = W(BODY, c2); check('⑪ 베껴 붙인 책 — 본문의 새 칸까지', [[e['h'], e.get('due'), e.get('tg')] for e in cb['ents']] == [[e['h'], e.get('due'), e.get('tg')] for e in W(BODY, q2)['ents']] and cb.get('qv') == 2, [cb.get('qv'), len(cb['ents'])])
    pk = W("async (w) => { const b = await Book.load(w); return Book.pack(b); }", q2); check('⑪ 백업에도(기한 · 우선도 · 중요도 · 태그 · 상태)', pk.get('qv') == 2 and any(e.get('due') and e.get('tg') and e.get('pr') and e.get('im') and e.get('s') == 'plan' for e in pk['ents']), pk.get('qv'))
    # 다른 기기에서 고친 것 — 펼쳐 둔 동안
    # ---------- ⑫ 나쁜 값 ----------
    evil = '<img src=x onerror="window.__xss=1">'
    badb = {'bk': 1, 'tpl': 'quest', 'qv': 1, 'L': old['L'], 'R': old['R'], 'X': [], 'ents': [
        {'id': 'x1', 'h': evil, 'k': evil, 's': 'plan', 'due': '2026-13-45', 'pr': 9, 'im': '2"><b>', 'tg': [evil, 'ok', 7, None, 'ok', '#  '], 'da': evil, 'f': {'mean': evil, 'todo': [{'id': 'c', 't': evil, 'd': 0}]}, 'its': [], 'at': now},
        {'id': 'x2"><i>', 'h': '정상', 's': evil, 'due': evil, 'pr': '2', 'im': 3.2, 'tg': 'x', 'f': {}, 'its': [], 'at': now}, {'id': 'x3', 'h': '완료한 것', 's': 'done', 'da': '어제', 'f': {}, 'its': [], 'at': now}]}
    w = raw_open(page, W, z, 'quest', '나쁜 값', badb)
    for m in ('due', 'pr', 'im', 'tg', 'state'): mode(page, m)
    page.click('.bv-g[data-g="done"] .bv-gh'); page.wait_for_timeout(150); tab(page, 'plan'); bx = W("(() => { const l = [...document.querySelectorAll('.bv-ln[data-e]')].find(x => x.querySelector('.bv-t').value.startsWith('<img')); return [[...l.querySelectorAll('.bv-tg:not(.n)')].map(t => t.textContent), l.querySelector('.bv-p.pr').classList.contains('no'), l.querySelectorAll('.bv-p.im b.on').length, l.querySelector('.bv-p.due').classList.contains('no')]; })()")
    check('⑫ 저장소의 나쁜 값 — 글은 글로만 · 없는 날짜 · 범위 밖의 우선도는 안 정한 것으로 · 이상한 상태는 진행 중으로 · 심은 코드가 돌지 않음', not W("window.__xss || 0") and bx[1:] == [True, 0, True] and len(bx[0]) == 2 and W("document.querySelectorAll('.dx-book img[src=\"x\"]').length") == 0 and W("BView.prOf({ pr: '2' })") == 2 and W("BView.imOf({ im: 3.2 })") == 3, [bx, W("window.__xss || 0")])
    W("(w) => { Book.close(); return Book.flush(w); }", w); page.wait_for_timeout(500); W("(w) => { const d = Object.assign({}, S.items[w], { cv: [{ id: 'x', h: '" + evil.replace('"', '\\"') + "', l: '', s: '\"><b>', d: '\"><b>', r: 'x' }], ns: ['<b>', 1, null, {}] }); window.__fbRemote('items', w, d); }", w); page.wait_for_timeout(700)
    check('⑫ 표지의 나쁜 값도 글로만', not W("window.__xss || 0") and W("(w) => Canvas.elOf(w).querySelectorAll('.bk-rows img, .bk-cn b, .bk-rows b b').length", w) == 0, W("(w) => Canvas.elOf(w).querySelector('.bk-cov').innerHTML.slice(0, 400)", w))

    # ---------- ⑬ 어두운 화면 · 색 종이 · 좁은 화면 ----------
    w = newbook(page, W, z, 'quest', '보임새'); left = {}
    CON = """() => { const bk = document.querySelector('.dx-book'), P = __rgb(getComputedStyle(bk).backgroundColor).slice(0, 3), over = (c, bg) => [0, 1, 2].map(i => c[i] * c[3] + bg[i] * (1 - c[3])); const bgOf = e => { let L = []; for (let x = e; x && x !== bk.parentNode; x = x.parentNode) { const c = __rgb(getComputedStyle(x).backgroundColor); if (c && c[3] > 0) { L.unshift(c); if (c[3] >= .999) break; } } let b = P; L.forEach(c => { b = over(c, b); }); return b; };
      const out = []; bk.querySelectorAll('.bv-t, .bv-tt b, .bv-tg, .bv-h1, .bv-h2, .bv-md button, .bv-gh b, .bv-slip span, .bv-ax > b, .bv-st .c > b, .bv-rb, .bv-tip b, .dx-tabs button b, .bk-st button').forEach(e => { if (!e.getClientRects().length || e.closest('.no') || (e.matches('.bv-rb') && e.closest('[data-ps]:not(.on)'))) return; const f = __rgb(getComputedStyle(e).color), b = bgOf(e), r = __cr(over(f, b), b); if (r < 3) out.push([e.className || e.tagName, e.textContent.slice(0, 12), +r.toFixed(2)]); }); return out; }"""
    for th in ('auto', 'dark'):
        W("(t) => { UI.theme = t; App.applyTheme(); }", th)
        for c in ('', '#ffe7b3', '#26375e', '#1b1b1b'):
            W("(c) => { if (c) Book.view.body.pp = c; else delete Book.view.body.pp; }", c); tab(page, 'plan'); page.mouse.move(720, 868); page.wait_for_timeout(120); a = W(CON); tab(page, 'list'); page.mouse.move(720, 868); page.wait_for_timeout(120); b0 = W(CON)
            if a or b0: left[f'{th} {c}'] = [a[:4], b0[:4]]
    check('⑬ 어두운 화면 · 색 종이(노랑 · 남색 · 검정)에서도 글과 표가 다 읽힘', not left, left)
    grey = {}
    W("() => { UI.theme = 'auto'; App.applyTheme(); Book.view.body.pp = '#ffe7b3'; }")
    for v in ('plan', 'list'): tab(page, v); page.mouse.move(720, 868); page.wait_for_timeout(150); grey[v] = W(GREY)
    check('⑬ 색을 준 책의 목록 · 예정 — 사이트의 회색이 남지 않음', all(not x for x in grey.values()), grey)
    W("() => { delete Book.view.body.pp; }"); fit = {}
    for vw0 in (1456, 1180, 1024, 900, 760, 420):
        page.set_viewport_size({'width': vw0, 'height': 820}); page.wait_for_timeout(300)
        for v in ('plan', 'list'):
            tab(page, v) if vw0 > 760 or W("getComputedStyle(document.querySelector('.dx-tabs')).display") != 'none' else None; page.wait_for_timeout(150)
            r = W("""() => { const bk = document.querySelector('.dx-book').getBoundingClientRect(), bad = [], L = document.querySelector('.dx-pg.l').getBoundingClientRect(); document.querySelectorAll('.dx-pg .bv-p:not(.no), .dx-pg .bv-tt b, .dx-pg .bv-t, .bv-slip, .bv-md, .bv-tf .bv-tg, .bv-st .v').forEach(e => { if (!e.getClientRects().length) return; const q = e.getBoundingClientRect(), pg = e.closest('.dx-pg').getBoundingClientRect(); if (q.right > pg.right + 1 || q.left < pg.left - 1) bad.push([e.className, Math.round(q.left), Math.round(q.right), Math.round(pg.right)]); });
              document.querySelectorAll('.bv-tt').forEach(e => { if (e.getClientRects().length && e.querySelector('b').getBoundingClientRect().width < 60) bad.push(['이름이 너무 좁음', e.textContent.slice(0, 14), Math.round(e.querySelector('b').getBoundingClientRect().width)]); });
              return [bad.slice(0, 4), document.documentElement.scrollWidth <= innerWidth + 1]; }""")
            if r[0] or not r[1]: fit[f'{vw0} {v}'] = r
    check('⑬ 폭 1456 · 1180 · 1024 · 900 · 760 · 420 — 줄 · 표 · 쪽지가 쪽 밖으로 나가지 않고 이름도 읽힘', not fit, fit)
    mb = W("(() => { const t = document.querySelector('.bk .dx-tabs'), b = document.querySelector('.dx-book'); return [getComputedStyle(t).display, [...t.querySelectorAll('b')].map(x => x.textContent), b.scrollHeight > b.clientHeight, [...document.querySelectorAll('.dx-pg')].filter(p => p.getClientRects().length).every(p => p.scrollHeight <= p.clientHeight + 2)]; })()")
    check('⑬ 좁은 화면 — 상태 색인이 책 위 한 줄로 · 쪽이 잘리지 않고 책 전체가 굴러감', mb[0] == 'flex' and mb[1] == ['목록', '예정', '진행중', '완료', '미룸'] and mb[2] and mb[3], mb)
    page.set_viewport_size({'width': 1100, 'height': 800}); page.wait_for_timeout(250); W("(() => { window.__sv = Book.view.body.ents; Book.view.body.ents = []; Book.view.vw = 'plan'; BView.paint(); })()"); page.wait_for_timeout(200)
    h0 = W("(() => { const h = document.querySelector('.bv-map0').getBoundingClientRect(), c = document.querySelector('.bv-cell[data-pr=\"2\"][data-im=\"2\"]').getBoundingClientRect(); return [h.left >= c.left + 4, h.right <= c.right - 4, h.top >= c.top, h.bottom <= c.bottom]; })()"); W("(() => { Book.view.body.ents = window.__sv; Book.view.vw = 'list'; BView.paint(); })()")
    check('⑬ 빈 판의 ‘왼쪽 줄을 끌어다 놓아요’는 가운데 칸 안에서 줄을 바꿈(1100)', h0 == [True] * 4, h0); page.set_viewport_size({'width': 420, 'height': 820}); page.wait_for_timeout(300); tab(page, 'list')
    page.click('.bv-row .bv-tt'); page.wait_for_timeout(300); check('⑬ 좁은 화면의 목록 — 누르면 바로 펼침(오른쪽 쪽이 없으므로)', W(VW) == '' and W("document.querySelector('.dx-book').scrollTop") == 0, [W(VW), W("document.querySelector('.dx-book').scrollTop")])
    page.set_viewport_size({'width': 1456, 'height': 900}); page.wait_for_timeout(300); W("Book.close()"); page.wait_for_timeout(300)

    check('저장소가 거절한 쓰기 없음(배열 안의 배열 — 진짜 저장소는 받지 않음)', not W("window.__fbNested || null"), W("window.__fbNested || null"))
    check('콘솔 오류 없음', not [e for e in errs if 'ERR_' not in e and '404' not in e], errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
