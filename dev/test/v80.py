# v8.0 시험 — 이야기존(작가 12/15 21:37 고른 셋 · 12/16 19:17 ‘전부 권유대로 · 다만 상자 안에 급하게 영감카드 쓰고 싶을 때 · 이야기존도 복사 붙여넣기, 잘라내기’)
#   ① 위 띠 셋째 탭 · 처음 열면 ‘작품 › 첫 작품’ · 주소 줄 · 톱니 메뉴의 공간 둘
#   ② ＋ 위젯 › 조각글 → 바로 쓰기 · 바닥 줄(초안 · n자 · 공백 포함) · 편집기 상태 줄 · 저장하는 글자 수도 공백 포함 · 이름 없으면 ‘조각글’
#   ③ 상태 칩 → 메뉴 → 다듬는 중 · 되돌리기 · 위젯 메뉴 ‘상태 ›’ ④ 영상함으로 옮기면 보통 글 위젯 — 돌아오면 다시 조각글
#   ⑤ 이야기존 판에 글 붙여넣기 → 조각글
#   ⑥ 상자 ‘영감’ — 쓴 글이면 바로 영감 줄 · 빈 칸이면 영감 쓰기(Enter · Esc) · 영상함 판에는 안 놓임(알림) · 이야기존 판 → 반짝 글 위젯
#   ⑦ 보기 창 ‘영감’ — 이야기존이 비었으면 상자(영상 장면 줄) · 처음 = 고르는 창(이야기존 차례 · 반짝 자리) · 카드(t · ▶ 시각 · 영감 칩) · 다시 = 바로 · ▾ 메뉴 · 가서 보기
#   ⑧ 영감 카드 썸네일 → 그 장면부터 ⑨ 탭 메뉴 ‘화 보드로’ → 세로 칸 · 합계 / 목표 · 막대 · 영감은 안 셈 · 화 더하기
#   ⑩ 끌어 차례 · 다른 화로 · 되돌리기 한 번 · Alt+↓ · 카드 메뉴 ⑪ Ctrl+C · Ctrl+X · Ctrl+V · Delete — 화 보드 카드(붙인 것은 그 화 맨 끝)
#   ⑫ 목표(작품 · 화마다) ⑬ 원고 이어보기 · 원고 글 · Esc ⑭ 상자에서 화 칸으로 · 작업대로 ⑮ 전체 · 타임라인 · 찾기 ⑯ 영상함 · 스크랩존 그대로 ⑰ 폰
#   v8.2부터 조각글 = 메모(머리에 글자 수 · 상태는 화로 zone.pst) · 글자 수 · 원고 = 화마다 원고 본문(ms: 1) — ② · ③ · ④ · ⑤ · ⑨ · ⑩ · ⑬ · ⑮를 그에 맞게 고침
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import URL, install_routes, _serve, paste
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
TOAST = "(() => { const t = document.getElementById('toast'); if (!t || !t.classList.contains('on')) return ''; const s = t.querySelector(':scope > span'); return (s ? s.textContent : t.textContent).trim(); })()"
ACTS = "[...document.querySelectorAll('#toast.on .tact')].map(b => b.textContent)"
HIDE = "document.getElementById('toast') && document.getElementById('toast').classList.remove('on')"
MENU = "[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim())"
def menu_pick(page, label):
    page.evaluate("(l) => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(l)); if (b) b.click(); }", label); page.wait_for_timeout(350)
SEEDS = "() => Object.values(S.items).filter(w => w.seed && !w.trashed).map(w => [w.kind, w.t == null ? null : w.t, M.itemSpace(w)])"
HW = "(() => { const h = document.querySelector('#st-inner .hw'); if (!h) return null; return { cols: [...h.querySelectorAll('.hw-col')].map(c => [c.querySelector('.hw-ch .t b').textContent, (c.querySelector('.hw-ch .t span') || {}).textContent || '', c.querySelector('.hw-msc .ms-st .n').textContent, c.querySelector('.hw-msc .ms-st .n').className, [...c.querySelectorAll('.hw-card')].map(x => x.dataset.wb)]), sum: h.querySelector('.hw-sum').textContent, goal: h.querySelector('.hw-goal').textContent }; })()"
ORDER = "(tid) => M.zonesOf(tid).map(z => Story.listOf(z.id).map(w => w.id).join(','))"
VIDW = lambda zid, wid='wv': f"""tx(null, put => put('items', '{wid}', {{ kind: 'video', zone: '{zid}', x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'rofanCCCCC3', kind2: 'video', url: 'https://www.youtube.com/watch?v=rofanCCCCC3', title: '비 오는 날 재회', channel: '로판 연구소', dur: '24:10', memo: '', createdAt: Date.now() }}), {{ quiet: true, raw: true }}); App.render();"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []; api = []
    ctx = b.new_context(viewport={'width': 1200, 'height': 900}, device_scale_factor=1); install_routes(ctx, api); page = ctx.new_page()
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    Z0 = W("Canvas.curZone().id")
    W(VIDW(Z0)); page.wait_for_timeout(400)

    # ⑦-1 이야기존이 비었어도(v9.7 영감 카드는 어느 존이든 — 작가 12/23) 고르는 창이 뜸 — 닫고, 이번만 상자에(영상 장면 줄)
    W("Watch.open('wv', 760)"); page.wait_for_timeout(1800)
    ib = W("(() => { const b = document.querySelector('#vw .vw-insp'); return b ? [b.disabled, document.querySelector('#vw .vw-inspw').hidden, b.textContent.trim()] : null; })()")
    check('⑦ 보기 창 — ‘@ 지금 시각’ 옆 영감 단추(영상이 뜨면 켜짐)', ib == [False, False, '영감'], ib)
    page.click('#vw .vw-insp'); page.wait_for_timeout(900)
    d0 = W("(() => { const d = document.querySelector('.vb-mvd'); return d ? [[...d.querySelectorAll('.vb-mvsp button')].map(b => [b.textContent, b.classList.contains('on')]), [...d.querySelectorAll('.vb-mvp .nm')].map(x => x.textContent), !!d.querySelector('.vb-mvseed')] : null; })()")
    check('⑦ v9.7 이야기존이 비었어도 고르는 창 — ‘어느 존’ 다섯(v9.10 작업존) · 지금 존(영상함)부터 · 반짝 자리', d0 and [x[0] for x in d0[0]] == ['영상함', '스크랩존', '이야기존', '인풋존', '작업존'] and [x[1] for x in d0[0]] == [True, False, False, False, False] and len(d0[1]) >= 1 and d0[2], d0)
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    check('⑦ 닫으면 아무것도 안 생김 · 놓을 곳도 안 정해짐', not W("!!document.querySelector('.vb-mvd')") and W("Object.values(S.items).filter(w => w.seed).length") == 0 and not W("UI.seedTo"))
    page.click('#vw .vw-inspm'); page.wait_for_timeout(350); menu_pick(page, '이번만 상자에'); page.wait_for_timeout(500)
    rows = W("M.boxRows().map(r => [r.kind, r.sv, r.st, r.title])")
    check('⑦ ▾ 이번만 상자에 → 상자에 영감 줄(영상 장면 · 12:40)', rows == [['seed', 'rofanCCCCC3', 760, '비 오는 날 재회']], [rows, W(TOAST)])
    check('⑦ 영감 줄은 영상 줄로 세지 않음(M.boxVids)', W("M.boxVids().length") == 0)
    W("Watch.close()"); W(HIDE)

    # ① 위 띠 셋째 탭 · 처음 열면 기본 소분류
    tabs = W("[...document.querySelectorAll('#tabsx .ttab')].map(b => b.dataset.t)")
    check('① 위 띠 탭 — 영상함 · 스크랩존 · 이야기존 · (v9.5 인풋존) — 안내는 v9.9부터 톱니로', tabs == ['main', 'scrap', 'story', 'input', 'work'], tabs)   # v9.10 작업존
    page.click('#tabsx [data-t="story"]'); page.wait_for_timeout(900)
    st = W("[M.space(), document.querySelector('#psegs [data-home]').textContent, M.pages().map(p => [S.cats[p.cat].name, p.name, p.icon]), document.querySelector('#tabsx [data-t=\"story\"]').classList.contains('on'), document.body.classList.contains('vb-story')]")
    check('① 처음 열면 ‘작품 › 첫 작품’(책) · 주소 줄 ‘이야기존’ · 탭 켜짐', st == ['story', '이야기존', [['작품', '첫 작품', 'book']], True, True], st)
    page.click('#gear'); page.wait_for_timeout(300)
    gm = W(MENU)[:2]; page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('① 톱니 메뉴 — 다른 공간 둘(영상함으로 · 스크랩존으로)', len(gm) == 2 and gm[0].startswith('영상함으로') and gm[1].startswith('스크랩존으로'), gm)
    ZS = W("Canvas.curZone().id"); TS = W("Canvas.curTab(Canvas.curPage()).id"); PS = W("Canvas.curPage().id")

    # ② ＋ 위젯 › 조각글
    page.click('#wbadd'); page.wait_for_timeout(300)
    am = W(MENU)
    check('② ＋ 위젯 메뉴 — 조각글 · 영감 카드가 앞', am[:2] == ['조각글글자 수 · 상태', '영감 카드떠오른 것 한 줄'] or (am[0].startswith('조각글') and am[1].startswith('영감 카드')), am[:3])
    menu_pick(page, '조각글'); page.wait_for_timeout(900)
    page.keyboard.type('가나다 라마바'); page.keyboard.press('Enter'); page.keyboard.type('사아자'); page.wait_for_timeout(1300)
    stl = W("(() => { const e = document.querySelector('#st-inner .wbw.editing'); const s = e && e.querySelector('.estat, .ed-status, .wr-stat'); return e ? (e.textContent.match(/\\d+자/) || [''])[0] : ''; })()")
    page.mouse.click(1150, 860); page.wait_for_timeout(1200)
    P1 = W("Object.values(S.items).find(w => w.kind === 'text' && !w.seed && M.itemSpace(w) === 'story').id")
    pf = W(f"(() => {{ const w = S.items['{P1}'], e = Canvas.elOf('{P1}'); return [w.body, w.chars, Story.countOf(w), (e.querySelector('.wbw-h .sd-n') || {{}}).textContent || null, e.querySelector('.wbw-t').textContent, e.classList.contains('st-piece'), !e.querySelector('.st-pf')]; }})()")
    check('② 조각글(메모) — 머리에 글자 수 10자 · 상태 줄 없음(v8.2 상태는 화로) · 이름 ‘조각글’', pf[3] == '10자' and pf[4] == '조각글' and pf[5] and pf[6], pf)
    check('② 글자 수 = 공백 포함 · 줄바꿈 뺌(저장하는 chars도 같음)', pf[0] == '가나다 라마바\n사아자' and pf[1] == 10 and pf[2] == 10, pf[:3])

    # ③ v8.2 조각글 위젯 메뉴 — 상태 대신 ‘원고에 넣기’ · ‘작품 내내 곁에’(상태는 화 — ⑨)
    r = W(f"(() => {{ const e = Canvas.elOf('{P1}').querySelector('.wbw-h'), r = e.getBoundingClientRect(); return [r.x + 60, r.y + 10]; }})()")
    page.mouse.click(r[0], r[1], button='right'); page.wait_for_timeout(350)
    wm = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('③ 조각글 위젯 메뉴 — ‘원고에 넣기’ · ‘작품 내내 곁에’ · 상태 ›는 없음(화로)', any(x.startswith('원고에 넣기') for x in wm) and any(x.startswith('작품 내내 곁에') for x in wm) and not any(x.startswith('상태') for x in wm), wm)

    # ⑤ 이야기존 판에 글 붙여넣기 → 조각글
    page.mouse.move(700, 600); paste(page, '비가 쏟아지기 시작한 건 정원 한가운데서였다.'); page.wait_for_timeout(900)
    P2 = W("Object.values(S.items).filter(w => w.kind === 'text' && !w.seed && M.itemSpace(w) === 'story').sort((a, b) => b.createdAt - a.createdAt)[0]")
    check('⑤ 판에 글 붙여넣기 → 조각글(머리에 글자 수)', P2 and P2['body'].startswith('비가') and W(f"!!Canvas.elOf('{P2['id']}').querySelector('.wbw-h .sd-n')"), P2 and P2['body'])
    P2 = P2['id']

    # ④ 영상함으로 옮기면 보통 글 위젯
    W(f"(() => {{ const w = S.items['{P2}']; tx(null, put => put('items', w.id, Object.assign({{}}, w, {{ zone: '{Z0}', x: 400, y: 40 }})), {{ quiet: true }}); }})()"); page.wait_for_timeout(300)
    W("App.setSpace('video')"); page.wait_for_timeout(800)
    mv = W(f"(() => {{ const e = Canvas.elOf('{P2}'); return e ? [!!e.querySelector('.wbw-h .sd-n'), e.classList.contains('st-piece'), e.querySelector('.wbw-t').textContent] : null; }})()")
    check('④ 영상함에서는 보통 글 위젯(글자 수 없음 · 이름 ‘글’)', mv == [False, False, '글'], mv)
    W("undo()"); page.wait_for_timeout(300)

    # ⑥ 상자 ‘영감’
    W("Box.open(true)"); page.wait_for_timeout(500)
    page.fill('#vbx textarea', '우산이 한쪽으로만 기울어 있다'); page.click('#vbx [data-seed]'); page.wait_for_timeout(500)
    sr = W("M.boxRows().filter(r => r.kind === 'seed' && !r.sv).map(r => r.body)")
    check('⑥ 상자 — 쓴 글 + 영감 단추 → 영감 줄(칸 비움)', sr == ['우산이 한쪽으로만 기울어 있다'] and W("document.querySelector('#vbx textarea').value") == '', sr)
    page.click('#vbx [data-seed]'); page.wait_for_timeout(300)
    sm1 = W("[document.querySelector('#vbx .vbx-paste').classList.contains('vbx-seeding'), document.querySelector('#vbx textarea').placeholder, document.activeElement === document.querySelector('#vbx textarea')]")
    page.keyboard.type('왈츠 세 걸음 — 발을 밟는 장면'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    sr2 = W("M.boxRows().filter(r => r.kind === 'seed' && !r.sv).map(r => r.body)")
    check('⑥ 빈 칸 + 영감 = 영감 쓰기(칸 반짝 · 안내) → Enter → 영감 줄', sm1[0] and '영감 카드로' in sm1[1] and sm1[2] and '왈츠 세 걸음 — 발을 밟는 장면' in sr2 and not W("document.querySelector('#vbx .vbx-paste').classList.contains('vbx-seeding')"), [sm1, sr2])
    page.click('#vbx [data-seed]'); page.wait_for_timeout(200); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('⑥ 영감 쓰기 중 Esc = 그만', not W("document.querySelector('#vbx .vbx-paste').classList.contains('vbx-seeding')"))
    rowv = W("(() => { const e = document.querySelector('#vbx .vbx-r[data-t=\"seed\"]'); return e ? [e.querySelector('.vbx-m').textContent, !!e.querySelector('.vbx-sth')] : null; })()")
    check('⑥ 영감 줄 모양(반짝 · ‘영감 · n자’)', rowv and rowv[0].startswith('영감') and rowv[1], rowv)
    seedIds = W("M.boxRows().filter(r => r.kind === 'seed').map(r => r.id)")
    cn = W(f"{json.dumps(seedIds)}.map(i => Box.canIn(S.box[i], '{Z0}'))")
    check('⑥ v9.7 영감 줄은 영상함 판에도 놓을 수 있음(어느 존이든 — 놓기는 v97.py) · 상자에 셋', cn == [True, True, True] and len(W("M.boxRows().filter(r => r.kind === 'seed')")) == 3, cn)
    W(HIDE); W("App.setSpace('story')"); page.wait_for_timeout(700)
    txt = [i for i in seedIds if W(f"!S.box['{i}'].sv")]
    W(f"Box.drop({json.dumps(txt)}, '{ZS}', null)"); page.wait_for_timeout(600)
    sd = W("Object.values(S.items).filter(w => w.seed && w.kind === 'text').map(w => { const e = Canvas.elOf(w.id); return [w.body, !!e && e.classList.contains('st-seed'), !!e && !!e.querySelector('.st-ich'), !!e && !e.querySelector('.st-pf'), !!e && e.querySelector('.wbw-t').textContent]; })")
    check('⑥ 이야기존 판 → 영감 카드(반짝 · 바닥 줄 없음 · 이름 ‘영감 카드’ — 이름이 없으면 칩은 안 붙임)', len(sd) == 2 and all(x[1] and not x[2] and x[3] and x[4] == '영감 카드' for x in sd), sd)
    W(HIDE)

    # ⑦ 보기 창 영감 — 처음 = 고르는 창
    W("App.setSpace('video')"); page.wait_for_timeout(700)
    W("Watch.open('wv', 760)"); page.wait_for_timeout(1500)
    page.click('#vw .vw-insp'); page.wait_for_timeout(900)
    dl = W("(() => { const d = document.querySelector('.vb-mvd'); return d ? [d.querySelector('h3').textContent, [...d.querySelectorAll('.vb-mvp .nm')].map(x => x.textContent), !!d.querySelector('.vb-mvseed'), d.querySelector('.dlg-ft .ibtn.primary').textContent] : null; })()")
    check('⑦ 처음 = 고르는 창(이야기존 차례 · 반짝 자리 · 여기로 정하기)', dl and dl[0].startswith('영감 카드') and dl[1] == ['첫 작품'] and dl[2] and dl[3] == '여기로 정하기', dl)
    page.click('.vb-mvd .dlg-ft .ibtn.primary'); page.wait_for_timeout(900)
    vs = W("Object.values(S.items).filter(w => w.seed && w.kind === 'video').map(w => [w.t, w.vid, M.itemSpace(w), w.zone])")
    check('⑦ 영감 카드(영상 · t 760 · 이야기존) + 알림(가서 보기 · 되돌리기) · 기억', len(vs) == 1 and vs[0][:3] == [760, 'rofanCCCCC3', 'story'] and '▶ 12:40' in W(TOAST) and W(ACTS) == ['가서 보기', '되돌리기'] and W("UI.seedTo && UI.seedTo.zone") == vs[0][3], [vs, W(TOAST)])
    W(HIDE); page.click('#vw .vw-insp'); page.wait_for_timeout(700)
    check('⑦ 다시 누르면 창 없이 바로', not W("!!document.querySelector('.vb-mvd')") and len(W("Object.values(S.items).filter(w => w.seed && w.kind === 'video')")) == 2)
    W("undo()"); page.wait_for_timeout(300); W(HIDE)
    page.click('#vw .vw-inspm'); page.wait_for_timeout(350)
    im = W(MENU)
    check('⑦ ▾ 메뉴 — 놓을 곳 바꾸기 · 이번만 상자에', len(im) >= 2 and im[0].startswith('놓을 곳 바꾸기') and im[1].startswith('이번만 상자에'), im)
    menu_pick(page, '이번만 상자에'); page.wait_for_timeout(500)
    check('⑦ 이번만 상자에 → 영상 장면 영감 줄', len(W("M.boxRows().filter(r => r.kind === 'seed' && r.sv)")) == 2, W("M.boxRows().map(r => r.kind)"))
    W(HIDE); page.click('#vw .vw-insp'); page.wait_for_timeout(700)
    W("[...document.querySelectorAll('#toast .tact')].find(b => b.textContent === '가서 보기').click()"); page.wait_for_timeout(1300)
    go = W("[M.space(), Canvas.V.sel && S.items[Canvas.V.sel] && S.items[Canvas.V.sel].seed, (() => { const e = Canvas.elOf(Canvas.V.sel); return e ? [(e.querySelector('.st-tc') || {}).textContent, (e.querySelector('.st-ich') || {}).textContent] : null; })()]")
    check('⑦ 가서 보기 → 이야기존 · 그 카드(▶ 12:40 · 영감)', go[0] == 'story' and go[1] == 1 and go[2] == ['▶ 12:40', '영감'], go)
    SV = W("Canvas.V.sel")
    W("Watch.close()"); page.wait_for_timeout(300)

    # ⑧ 영감 카드 썸네일 → 그 장면부터
    page.click(f'#st-inner .wbw[data-wb="{SV}"] .vb-th'); page.wait_for_timeout(400)
    am2 = W(MENU)
    check('⑧ 썸네일 → 고르는 칸이 ‘12:40부터’', any('12:40부터' in x for x in am2), am2)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # ⑨ 화 보드
    W(f"""(() => {{ const z0 = S.zones['{ZS}']; tx(null, put => {{ put('zones', z0.id, Object.assign({{}}, z0, {{ name: '1화' }})); put('zones', 'H2', {{ tab: '{TS}', name: '대공저의 밤', order: z0.order + 1024, createdAt: Date.now() }}); }}, {{ quiet: true }}); }})()""")
    W(f"""(() => {{ const ws = Object.values(S.items).filter(w => w.zone === '{ZS}' && w.kind === 'text' && !w.seed); tx(null, put => {{ put('items', 'Q1', {{ kind: 'text', zone: 'H2', x: 20, y: 40, w: 300, h: 180, z: 1, hidden: false, name: '첫날 밤의 규칙', body: '{'가' * 4800}', createdAt: Date.now() }}); put('items', 'Q2', {{ kind: 'text', zone: 'H2', x: 20, y: 240, w: 300, h: 180, z: 1, hidden: false, name: '서재의 불빛', body: '{'나' * 900}', createdAt: Date.now() + 5 }}); put('items', 'M1', {{ kind: 'text', ms: 1, zone: '{ZS}', x: 700, y: 40, w: 300, h: 330, z: 1, hidden: false, name: '', body: '{'다' * 1200}', createdAt: Date.now() + 6 }}); put('items', 'M2', {{ kind: 'text', ms: 1, zone: 'H2', x: 700, y: 40, w: 300, h: 330, z: 1, hidden: false, name: '', body: '{'라' * 5700}', createdAt: Date.now() + 7 }}); }}, {{ quiet: true }}); }})()""")
    page.wait_for_timeout(400)
    r = W(f"(() => {{ const b = document.querySelector('#st-inner .wbnav [data-tab=\"{TS}\"]').getBoundingClientRect(); return [b.x + 20, b.y + 10]; }})()")
    page.mouse.click(r[0], r[1], button='right'); page.wait_for_timeout(350)
    tm = W(MENU)
    check('⑨ 이야기존 탭 메뉴에 ‘원고 탭으로’(v8.1 — 전에는 ‘화 보드로’)', any(x.startswith('원고 탭으로') for x in tm), tm)
    menu_pick(page, '원고 탭으로'); page.wait_for_timeout(900)   # v8.1 정한 보기가 없으면 원고 탭이 생긴 소분류는 화 보드부터
    hw = W(HW)
    check('⑨ 세로 칸 — 1화 · 2화(부제 ‘대공저의 밤’) · 1화 부제 없음', hw and [c[0] for c in hw['cols']] == ['1화', '2화'] and hw['cols'][0][1] == '' and hw['cols'][1][1] == '대공저의 밤', hw and hw['cols'])
    n1 = W(f"Story.sumOf('{ZS}')")
    check('⑨ 합계 = 원고 본문만(v8.2 — 조각글 메모 · 영감 카드는 안 셈) · 곁 카드 = 본문 빼고', n1 == 1200 and hw['cols'][0][2].startswith('1,200 /') and len(hw['cols'][0][4]) == len(W(f"Story.listOf('{ZS}')")) and 'M1' not in hw['cols'][0][4] and len(W(f"Story.piecesOf('{ZS}')")) < len(hw['cols'][0][4]), hw['cols'][0])
    check('⑨ 2화 5,700자 — 넘침(주황) · 목표 5,000자', hw['cols'][1][2].startswith('5,700') and 'over' in hw['cols'][1][3] and '5,000자' in hw['goal'], hw['cols'][1])
    check('⑨ 머리 줄 — 화 2 · 원고 n자', hw['sum'] == '화 2 · 원고 6,900자', hw['sum'])
    page.click(f'.hw-col[data-hz="{ZS}"] .hw-msc [data-zst]'); page.wait_for_timeout(350)
    zm = W(MENU); menu_pick(page, '다듬는 중'); page.wait_for_timeout(500)
    check('⑨ 원고 카드의 상태 칩 → 메뉴(v8.3 쓰는 중 더함 — 넷) → 다듬는 중(화의 상태 zone.pst) · 되돌리기', zm[:4] == ['초안', '쓰는 중', '다듬는 중', '완성'] and W(f"[S.zones['{ZS}'].pst, document.querySelector('.hw-col[data-hz=\"{ZS}\"] .hw-msc .st-chip').textContent]") == ['edit', '다듬는 중'], zm)
    W("undo()"); page.wait_for_timeout(400)
    W("Canvas.select(null)"); page.click('#st-inner .hw-addcol'); page.wait_for_timeout(600)
    check('⑨ ‘3화 더하기’ → 3화 칸', [c[0] for c in W(HW)['cols']] == ['1화', '2화', '3화'] and W(f"M.zonesOf('{TS}')[2].name") == '3화')
    H3 = W(f"M.zonesOf('{TS}')[2].id")
    zn = W(f"[S.zones['{ZS}'].name, Story.zName('{ZS}'), Story.zName('{H3}')]")
    check('⑨ 알림 · 상자 단추에 보일 이름 — 화 보드에서는 ‘1화’(구역 이름 대신) · 3화', zn[1] == '1화' and zn[2] == '3화', zn)

    # ⑩ 끌어 차례 · 다른 화로
    a = W("(() => { const c = document.querySelector('.hw-card[data-wb=\"Q2\"]').getBoundingClientRect(), d = document.querySelector('.hw-card[data-wb=\"Q1\"]').getBoundingClientRect(); return [c.x + 80, c.y + c.height - 12, d.x + 80, d.y + 6]; })()")
    n0 = W("Undo.stack.length")
    page.mouse.move(a[0], a[1]); page.mouse.down(); page.mouse.move(a[0] + 10, a[1] - 10, steps=3); page.mouse.move(a[2], a[3], steps=10); page.wait_for_timeout(150)
    mid = W("[!!document.querySelector('.hw-lift'), !!document.querySelector('.hw-ins'), !!document.querySelector('.hw-card.hw-src'), !!document.querySelector('.hw-col.drop')]")
    page.mouse.up(); page.wait_for_timeout(700)
    check('⑩ 끄는 동안 — 들린 카드 · 파란 줄 · 점선 자리 · 칸 테', mid == [True, True, True, True], mid)
    check('⑩ 2화 안 차례 바꿈(Q2 → 맨 앞) · 되돌리기 한 번', W(ORDER, TS)[1] == 'Q2,Q1' and W("Undo.stack.length") == n0 + 1, W(ORDER, TS))
    a = W(f"(() => {{ const c = document.querySelector('.hw-card[data-wb=\"Q1\"]').getBoundingClientRect(), d = document.querySelector('.hw-col[data-hz=\"{H3}\"] .hw-list').getBoundingClientRect(); return [c.x + 80, c.y + c.height - 12, d.x + 60, d.y + 6]; }})()")
    page.mouse.move(a[0], a[1]); page.mouse.down(); page.mouse.move(a[0] + 10, a[1] + 10, steps=3); page.mouse.move(a[2], a[3], steps=12); page.mouse.up(); page.wait_for_timeout(800)
    check('⑩ 다른 화로(Q1 → 3화) · 알림 ‘→ 3화’', W(ORDER, TS)[1:] == ['Q2', 'Q1'] and '3화' in W(TOAST), [W(ORDER, TS), W(TOAST)])
    W("undo()"); page.wait_for_timeout(500)
    check('⑩ 되돌리기 → 2화로', W(ORDER, TS)[1] == 'Q2,Q1', W(ORDER, TS))
    page.click('.hw-card[data-wb="Q2"] p'); page.wait_for_timeout(200)
    page.keyboard.press('Alt+ArrowDown'); page.wait_for_timeout(500)
    check('⑩ Alt+↓ = 아래로', W(ORDER, TS)[1] == 'Q1,Q2', W(ORDER, TS))
    r = W("(() => { const c = document.querySelector('.hw-card[data-wb=\"Q2\"]').getBoundingClientRect(); return [c.x + 60, c.y + 30]; })()")
    page.mouse.click(r[0], r[1], button='right'); page.wait_for_timeout(350)
    cm = W(MENU)
    check('⑩ 카드 메뉴 — 원고 곁에서 쓰기 · 원고에 넣기 · 위로 · 아래로 · 다른 화로 · 잘라내기 · 복사 · 이름 · 지우기', all(any(x.startswith(k) for x in cm) for k in ['원고 곁에서 쓰기', '원고에 넣기', '위로', '아래로', '다른 화로', '잘라내기', '복사', '이름 바꾸기', '지우기']), cm)
    menu_pick(page, '위로'); page.wait_for_timeout(500)
    check('⑩ 메뉴 ‘위로’', W(ORDER, TS)[1] == 'Q2,Q1', W(ORDER, TS))

    # ⑪ 복사 · 잘라내기 · 붙여넣기 · Delete
    W(HIDE); page.click('.hw-card[data-wb="Q2"] p'); page.wait_for_timeout(150)
    page.keyboard.press('Control+c'); page.wait_for_timeout(300)
    W(f"Canvas.setZone('{H3}')"); page.mouse.move(5, 880)
    page.keyboard.press('Control+v'); page.wait_for_timeout(900)
    o3 = W(ORDER, TS)
    cp = W(f"Story.cardsOf('{H3}').map(w => [w.name, w.body.length, w.ho != null])")
    check('⑪ Ctrl+C → Ctrl+V — 3화에 복사본(이름 · 글 그대로)', cp == [['서재의 불빛', 900, True]] or (len(cp) == 1 and cp[0][0] == '서재의 불빛' and cp[0][1] == 900), [o3, cp, W(TOAST)])
    W(HIDE); page.click('.hw-card[data-wb="Q1"] p'); page.wait_for_timeout(150)
    page.keyboard.press('Control+x'); page.wait_for_timeout(300)
    cut = W("!!document.querySelector('.hw-card[data-wb=\"Q1\"].vb-cut')")
    r3 = W(f"(() => {{ const d = document.querySelector('.hw-col[data-hz=\"{H3}\"] .hw-ch').getBoundingClientRect(); return [d.x + 40, d.y + 20]; }})()")
    page.mouse.move(r3[0], r3[1]); page.keyboard.press('Control+v'); page.wait_for_timeout(900)   # 마우스가 3화 칸 위 → 그 화로
    o4 = W(ORDER, TS); t4 = W(TOAST)
    check('⑪ Ctrl+X(옅게) → Ctrl+V — 3화 맨 끝으로 옮김 · 알림은 ‘n화’로(구역 이름 대신)', cut and o4[1] == 'Q2' and o4[2].endswith(',Q1') and '3화' in (t4 or ''), [cut, o4, t4])
    W("undo()"); page.wait_for_timeout(500)
    W(HIDE); page.click('.hw-card[data-wb="Q1"] p'); page.wait_for_timeout(150)
    page.keyboard.press('Delete'); page.wait_for_timeout(600)
    check('⑪ Delete = 지우기(휴지통) · 알림', W("S.items['Q1'] ? !!S.items['Q1'].trashed : true") and not W("!!document.querySelector('.hw-card[data-wb=\"Q1\"]')"), W(TOAST))
    W("undo()"); page.wait_for_timeout(600)
    check('⑪ 되돌리기 → 다시 2화에', 'Q1' in W(ORDER, TS)[1], W(ORDER, TS))

    # ⑫ 목표
    W(HIDE); page.click('#st-inner .hw-goal'); page.wait_for_timeout(400)
    page.fill('.dlg input', '4000'); page.keyboard.press('Enter'); page.wait_for_timeout(600)
    hw = W(HW)
    check('⑫ 목표 선 — 작품마다 4,000자(머리 줄 · 칸 머리)', '4,000자' in hw['goal'] and all('/ 4,000자' in c[2] for c in hw['cols']) and W(f"S.pages['{PS}'].goal") == 4000, [hw['goal'], [c[2] for c in hw['cols']]])
    r = W(f"(() => {{ const c = document.querySelector('.hw-col[data-hz=\"{H3}\"] .hw-ch').getBoundingClientRect(); return [c.x + 30, c.y + 30]; }})()")
    page.mouse.click(r[0], r[1], button='right'); page.wait_for_timeout(350)
    hm = W(MENU)
    menu_pick(page, '이 화 목표'); page.wait_for_timeout(400)
    page.fill('.dlg input', '3000'); page.keyboard.press('Enter'); page.wait_for_timeout(600)
    check('⑫ 화 머리 메뉴(원고 · 조각글 쓰기 · 부제 · 이 화 목표 …) → 3화만 3,000자', any(x.startswith('원고에서 보기') for x in hm) and W(f"S.zones['{H3}'].goal") == 3000 and '/ 3,000자' in W(HW)['cols'][2][2], [hm, W(HW)['cols'][2][2]])

    # ⑬ 원고 이어보기
    page.click(f'.hw-col[data-hz="{ZS}"] .hw-ms'); page.wait_for_timeout(800)
    msv = W("(() => { const m = document.querySelector('#st-inner .hwms'); if (!m) return null; return [m.querySelectorAll('.hwms-hwa').length, [...m.querySelectorAll('.hwms-hwa h2')].map(x => x.textContent), m.querySelectorAll('.hwms-pc').length, m.querySelectorAll('.hwms-div').length, [...m.querySelectorAll('.hwms-chip')].map(x => x.textContent), m.querySelector('.hwms-chip.on').textContent, !document.querySelector('#st-inner .hw')]; })()")
    npc = W(f"M.zonesOf('{TS}').reduce((n, z) => n + Story.msOf(z.id).length, 0)")
    check('⑬ 원고 — 화 셋(제목 · 부제) · 원고 본문(1화 · 2화) · 빈 종이(3화) · 칩(1화 켜짐) · 보드 대신', msv and msv[0] == 3 and msv[1][1] == '2화 · 대공저의 밤' and msv[2] == npc == 2 and msv[6] and msv[5].startswith('1화') and W("document.querySelectorAll('#st-inner .hwms-blank').length") == 1, msv)
    mt = W(f"Story.msText(['H2'])")
    check('⑬ 원고 글(2화) = 원고 본문 · 조각글 메모 · 영감 카드 빠짐', mt == '라' * 5700, mt[:40])
    page.click('#st-inner .hwms-copy'); page.wait_for_timeout(600)
    cl = W("navigator.clipboard.readText().catch(() => '')")
    check('⑬ 원고 복사 → 클립보드(지금 화)', (cl and cl == W(f"Story.msText(['{ZS}'])")) or '복사' in W(TOAST) or W("!!document.querySelector('.dlg textarea')"), [cl[:30] if cl else cl, W(TOAST)])
    page.click('#stview [data-sv="hwa"]'); page.wait_for_timeout(600)   # v8.1 원고 막대의 ‘화 보드로’ · Esc 대신 주소 줄 [화 보드]
    check('⑬ 주소 줄 [화 보드] → 화 보드로(v8.1)', W("!!document.querySelector('#st-inner .hw') && !document.querySelector('#st-inner .hwms')"))

    # ⑭ 상자에서 화 칸으로 · 작업대로
    vrow = W("M.boxRows().filter(r => r.kind === 'seed' && r.sv)[0].id")
    a = W(f"(() => {{ const r = document.querySelector('#vbx .vbx-r[data-id=\"{vrow}\"]').getBoundingClientRect(), d = document.querySelector('.hw-col[data-hz=\"{H3}\"] .hw-list').getBoundingClientRect(); return [r.x + 80, r.y + 20, d.x + 60, d.y + 20]; }})()")
    page.mouse.move(a[0], a[1]); page.mouse.down(); page.mouse.move(a[0] - 20, a[1], steps=3); page.mouse.move(a[2], a[3], steps=14); page.wait_for_timeout(150)
    dropOn = W(f"!!document.querySelector('.hw-col[data-hz=\"{H3}\"].drop')")
    page.mouse.up(); page.wait_for_timeout(900)
    last = W(f"Story.cardsOf('{H3}').slice(-1)[0]")
    check('⑭ 상자 영감 줄 → 화 칸에 끌어 놓기(칸 테) → 그 화 맨 끝 영감 카드(영상 · t)', dropOn and last and last['seed'] == 1 and last['kind'] == 'video' and last['t'] == 760, [dropOn, last and [last['kind'], last.get('t')]])
    W(HIDE); W("Canvas.select(null)")
    r = W(f"(() => {{ const b = document.querySelector('#st-inner .wbnav [data-tab=\"{TS}\"]').getBoundingClientRect(); return [b.x + 20, b.y + 10]; }})()")
    page.mouse.click(r[0], r[1], button='right'); page.wait_for_timeout(350)
    tm2 = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    page.click('#stview [data-sv="desk"]'); page.wait_for_timeout(800)   # v8.1 작업대 = 주소 줄 [작업대](탭 메뉴는 ‘원고에서 빼기’)
    wk = W("[!!document.querySelector('#st-inner .hw'), document.querySelectorAll('#st-inner .secband').length, !!Canvas.elOf('Q2') && Canvas.elOf('Q2').classList.contains('wbw')]")
    check('⑭ 주소 줄 [작업대] → 구역 띠 · 위젯 그대로 · 탭 메뉴는 ‘원고에서 빼기’', wk == [False, 3, True] and any(x.startswith('원고에서 빼기') for x in tm2), [tm2, wk])

    # ⑮ 전체 · 타임라인 · 찾기
    W("Canvas.setView('all')"); page.wait_for_timeout(700)
    al = W("[...document.querySelectorAll('#st-inner .vb-card')].map(c => c.querySelector('.vb-cm').textContent)")
    check('⑮ 전체 보기 — 조각글 카드(n자) · 원고 카드(원고 · n자) · 영감 카드도', any(x == '10자' for x in al) and any(x == '원고 · 1,200자' for x in al) and any(x == '영감 카드' for x in al), al[:8])
    W("Canvas.setView('tab')"); page.wait_for_timeout(500)
    page.click('[data-tl], #tlbtn, .toc [data-k="tl"]') if W("!!document.querySelector('[data-tl], #tlbtn')") else W("Timeline.open && Timeline.open(true)")
    page.wait_for_timeout(900)
    tl = W("(() => { const h = document.querySelector('.tl-sub'); return h ? [h.textContent, [...document.querySelectorAll('.tl-chips button')].map(b => b.dataset.sp), [...document.querySelectorAll('.tl-kl')].map(x => x.textContent)] : null; })()")
    check('⑮ 타임라인 — ‘이야기존에 날마다 쓰고 담은 것’ · 공간 칩 셋 · 조각글 · 영감', tl and tl[0].startswith('이야기존') and tl[1] == ['video', 'scrap', 'story'] and any(x.startswith('조각글') for x in tl[2]) and any(x.startswith('영감') for x in tl[2]), tl)
    W("UI.tl = false; App.render()"); page.wait_for_timeout(400)
    W("Find.open()"); page.wait_for_timeout(500); page.keyboard.type('서재'); page.wait_for_timeout(700)
    fd = W("[...document.querySelectorAll('.vb-find .fd-r, .vb-fd .vb-fr, .find-r, [data-fid], .fd-row')].length")
    fr = W("[...document.querySelectorAll('.vb-find .vb-frow')].map(r => r.textContent)")
    check('⑮ 찾기 — 조각글이 나옴(이야기존 › …)', any('서재의 불빛' in x for x in fr), fr[:3])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ⑯ 영상함 · 스크랩존 그대로
    W("App.setSpace('video')"); page.wait_for_timeout(700)
    page.click('#wbadd'); page.wait_for_timeout(300); vm = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('⑯ 영상함 ＋ 위젯 메뉴 — 조각글은 없음 · 글 위젯 · v9.7 영감 카드(어느 존이든 — 작가 12/23)', not any(x.startswith('조각글') for x in vm) and any(x.startswith('글 위젯') for x in vm) and any(x.startswith('영감 카드') for x in vm), vm)
    tid0 = W("Canvas.curTab(Canvas.curPage()).id")
    r = W(f"(() => {{ const b = document.querySelector('#st-inner .wbnav [data-tab=\"{tid0}\"]').getBoundingClientRect(); return [b.x + 20, b.y + 10]; }})()")
    page.mouse.click(r[0], r[1], button='right'); page.wait_for_timeout(350); vt = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('⑯ 영상함 탭 메뉴에 화 보드 없음', not any('화 보드' in x for x in vt), vt)
    W("App.setSpace('scrap')"); page.wait_for_timeout(800)
    check('⑯ 스크랩존 그대로(첫 화면 · 주소 줄)', W("document.querySelector('#psegs [data-home]').textContent") == '스크랩존' and W("M.space()") == 'scrap')
    check('PC 콘솔 오류 없음', not errs, errs[:4])

    # ⑰ 폰 400×780
    ctx2 = b.new_context(viewport={'width': 400, 'height': 780}, device_scale_factor=2, has_touch=True, is_mobile=True); install_routes(ctx2, api); m = ctx2.new_page(); merrs = []
    m.on('pageerror', lambda e: merrs.append('m: ' + str(e))); m.on('console', lambda x: x.type == 'error' and merrs.append('m: ' + x.text))
    m.goto(URL); m.wait_for_timeout(1800); M_ = m.evaluate
    M_("App.setSpace('story')"); m.wait_for_timeout(800)
    M_("""(() => { const t = Canvas.curTab(Canvas.curPage()), z = Canvas.curZone(); tx(null, put => { put('zones', 'm2', { tab: t.id, name: '2화', order: 9999, createdAt: Date.now() }); put('zones', 'm3', { tab: t.id, name: '3화', order: 19999, createdAt: Date.now() }); put('items', 'mA', { kind: 'text', zone: z.id, x: 0, y: 40, w: 300, h: 180, z: 1, hidden: false, name: '첫 장면', body: '첫 장면 글', createdAt: Date.now() }); put('items', 'mB', { kind: 'text', zone: 'm2', x: 0, y: 40, w: 300, h: 180, z: 1, hidden: false, name: '둘째', body: '둘째 장면', createdAt: Date.now() }); }, { quiet: true }); Story.setHwa(t.id, true); })()""")
    m.wait_for_timeout(900)
    ph = M_("(() => { const c = document.querySelector('#st-inner .hw-cols'); return c ? [c.scrollWidth > c.clientWidth, document.querySelectorAll('#st-inner .hw-col').length, Math.round(document.querySelector('#st-inner .hw-col').getBoundingClientRect().width)] : null; })()")
    check('⑰ 폰 — 화 보드 가로로 굴림(칸 셋 · 214폭)', ph and ph[0] and ph[1] == 3 and ph[2] == 214, ph)
    bx = M_("(() => { const c = document.querySelector('.hw-card[data-wb=\"mA\"]').getBoundingClientRect(); return [c.x + 60, c.y + 30]; })()")
    m.touchscreen.tap(bx[0], bx[1]); m.wait_for_timeout(300)
    M_("""(() => { const c = document.querySelector('.hw-card[data-wb="mA"] p'); const r = c.getBoundingClientRect(); const o = { bubbles: true, clientX: r.x + 20, clientY: r.y + 5, pointerType: 'touch', pointerId: 7 }; c.dispatchEvent(new PointerEvent('pointerdown', o)); })()"""); m.wait_for_timeout(750)
    M_("document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'touch', pointerId: 7 }))"); m.wait_for_timeout(300)
    pm = M_(MENU)
    check('⑰ 폰 — 카드를 길게 누르면 메뉴(다른 화로 · 위로 · 아래로)', any(x.startswith('다른 화로') for x in pm) or any(x.startswith('아래로') for x in pm), pm)
    m.keyboard.press('Escape'); m.wait_for_timeout(200)
    check('⑰ 폰 콘솔 오류 없음', not merrs, merrs[:4])
    b.close()
print('OK' if ok else 'SOME FAILED')
