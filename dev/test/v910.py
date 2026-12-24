# v9.10 시험 — 작업존(위 띠 다섯째 탭) · 잠금(lock.js — 작가 12/24 12:18 ‘새 존 · 다른 탭처럼 기능 다 · 기본 화면 외에 다른 차례나 서브게시판은 비밀번호’)
#   ① 위 띠 탭 다섯 · 톱니 ‘작업존으로’ · 처음 열면 ‘작업 › 첫 화면 › 기본’(누구나 보는 화면) · ＋ 위젯 메뉴는 스크랩존과 같음
#   ② 비밀번호 — 처음 오면 정하기 창 · 차례의 [잠금 정하기] · 짧음 / 두 칸 다름 → 다시 · 저장소에는 번호가 그대로 없음(소금 + 값) · 정한 기기는 열린 채
#   ③ 열려 있을 때 — 눈 표시 · 소분류 · 탭 메뉴의 열어 두기 / 잠그기
#   ④ 지금 잠그기 → 차례 · 탭 줄 · 찾기 · 타임라인 · 휴지통 · 책 고르기에 가려진 것이 없음 · 틀 고치기 · 내보내기 · 가서 보기는 번호 창
#   ⑤ 틀린 번호 / 맞는 번호 · 새로고침해도 열린 채 · 잠그고 새로고침하면 잠긴 채 ⑥ 번호 바꾸기 → 다른 기기는 다시 잠김
#   ⑦ 첫 화면까지 잠그면 ‘이 존은 잠겨 있어요’ · 기본 소분류를 또 만들지 않음 ⑧ 다른 존은 그대로 ⑨ 잠금 없애기 ⑩ 폰 폭 · 콘솔 오류 없음
#   시험용 번호는 이 파일에서 지어낸 값(진짜 번호 아님) — 번호 칸에 넣는 것은 이 컴퓨터(127.0.0.1)의 시험 판에서만.
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__), 'v99.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
from harness import paste
CODE, CODE2 = 'sihyeom-7391', 'sihyeom-2468'
DLG = "(() => { const d = [...document.querySelectorAll('.backdrop .dlg')].pop(); return d ? { t: (d.querySelector('h3') || {}).textContent || '', p: (d.querySelector('.dlg-t p') || {}).textContent || '', n: d.querySelectorAll('input[type=password]').length } : null; })()"
TOC = "[...document.querySelectorAll('#toc > .tsep, #toc > .tb')].map(e => e.classList.contains('tsep') ? '— ' + e.textContent.trim() : e.querySelector('.nm').textContent.trim())"
TABS = "[...document.querySelectorAll('#st-inner .wbnav.wbn-a [data-tab]')].map(b => S.tabs[b.dataset.tab].name)"
BODIES = "Find.pool().filter(r => r.i).map(r => r.i.body || r.i.name || '')"
def dlg_ok(page, ms=900): page.click('.backdrop:last-of-type .dlg .ibtn.primary'); page.wait_for_timeout(ms)
def esc(page): page.keyboard.press('Escape'); page.wait_for_timeout(300)
def fill(page, sel, v): page.fill(f'.backdrop:last-of-type .dlg {sel}', v)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1456, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP)
    check('판 표시 = 지금 판(v9.10 이상)', W("document.getElementById('ver').textContent") == W("VERSION"), W("VERSION"))

    # ---------- ① 작업존 ----------
    tabs = W("[...document.querySelectorAll('#tabsx .ttab')].map(e => e.textContent.trim())")
    check('① 위 띠의 탭 = 존 다섯(작업존이 다섯째)', tabs == ['영상함', '스크랩존', '이야기존', '인풋존', '작업존'], tabs)
    page.click('#gear'); page.wait_for_timeout(300)
    gm = W("[...document.querySelectorAll('body > .menu > button')].map(b => b.textContent.trim())")
    check('① 톱니 메뉴에 ‘작업존으로’', any(x.startswith('작업존으로') for x in gm), gm[:6]); esc(page)
    page.click('#tabsx .ttab[data-t="work"]'); page.wait_for_timeout(1100)
    d = W(DLG)
    check('② 작업존에 처음 오면 비밀번호 정하기 창이 뜸(번호 칸 둘)', bool(d) and d['t'] == '작업존 비밀번호 정하기' and d['n'] == 2, d)
    esc(page); page.wait_for_timeout(300)
    check('② 닫으면 ‘나중에’ 알림 · 이 기기에는 다시 묻지 않음(차례의 타일로)', '차례의 [잠금 정하기]' in W(TOAST) and W("!!localStorage.getItem('vbox.locknudge:' + (Store.boxId || 'local'))"), W(TOAST))
    check('① 처음 열면 ‘작업 › 첫 화면 › 기본’ — 주소 줄', W("document.getElementById('psegs').textContent") == '작업존›첫 화면›기본', W("document.getElementById('psegs').textContent"))
    toc = W(TOC)
    check('① 차례 — 작업 › 첫 화면 · 더하기 · [잠금 정하기] · 공용', toc == ['— 작업', '첫 화면', '더하기', '잠금 정하기', '— 공용', '타임라인', '사전', '돌아보기', '휴지통'], toc)
    P0, T0 = W("UI.page"), W("UI.tab"); Z0 = W("Canvas.curZone().id")
    check('① 첫 화면 소분류 · 기본 탭 = 누구나 보는 화면(pub)', W("([p, t]) => S.pages[p].pub === true && S.tabs[t].pub === true && M.pageSpace(S.pages[p]) === 'work'", [P0, T0]))
    page.click('#wbadd'); page.wait_for_timeout(300)
    wm = W("[...document.querySelectorAll('body > .menu > button')].map(b => (b.querySelector('span') || b).textContent.trim())")
    check('① ＋ 위젯 메뉴 = 스크랩존 틀(링크 · 글 · 그림 · 파일 · 장면 묶음 · 문서 · 책 · 체크리스트 · 퀘스트 · 그룹)', all(any(x.startswith(k) for x in wm) for k in ['링크 넣기', '텍스트', '글 위젯', '그림 올리기', '파일 올리기', '장면 묶음', '문서', '책', '체크리스트', '퀘스트', '그룹']), wm); esc(page)
    paste(page, '열린 메모 하나'); page.wait_for_timeout(700)
    check('① 붙여넣기 → 첫 화면에 글 위젯', W("(z) => M.itemsOf(z).filter(i => i.kind === 'text').length", Z0) == 1)
    check('② 아직 번호가 없으면 잠긴 것이 없음 · 차례 타일은 ‘정하기’ 모양', W("!Lock.has() && !Lock.locked() && document.querySelector('#toc [data-lock]').classList.contains('unset')"))

    # ---------- ② 비밀번호 정하기 ----------
    page.click('#toc [data-lock]'); page.wait_for_timeout(400)
    fill(page, '#f-a', 'ab'); fill(page, '#f-b', 'ab'); dlg_ok(page)
    check('② 짧은 번호 → ‘네 글자 이상’으로 다시 물음', '네 글자 이상' in (W(DLG) or {}).get('p', ''), W(DLG))
    fill(page, '#f-a', CODE); fill(page, '#f-b', CODE + 'x'); dlg_ok(page)
    check('② 두 칸이 다르면 다시 물음', '두 칸이 달라요' in (W(DLG) or {}).get('p', ''), W(DLG))
    fill(page, '#f-a', CODE); fill(page, '#f-b', CODE); dlg_ok(page, 1500)
    lk = W("S.conf.lock ? JSON.stringify(S.conf.lock) : ''")
    check('② 정함 — 저장소에는 소금 + 값만(번호 그대로는 없음)', bool(lk) and CODE not in lk and len(json.loads(lk)['h']) == 64 and len(json.loads(lk)['s']) == 32 and json.loads(lk)['n'] >= 10000, lk[:80])
    check('② 정한 기기는 열린 채 · 알림', W("Lock.has() && Lock.opened() && !Lock.locked()") and '비밀번호를 정했어요' in W(TOAST), W(TOAST))
    check('② 차례 타일 이름이 ‘잠금’으로', W("document.querySelector('#toc [data-lock] .nm').textContent") == '잠금')
    H1 = json.loads(lk)['h']

    # ---------- ③ 열려 있을 때 — 가려질 것 만들기 · 눈 표시 · 메뉴 ----------
    W("""([p0]) => { const c = S.pages[p0].cat, now = Date.now(); tx(null, put => {
      put('pages', 'pSec', { cat: c, space: 'work', name: '비밀 기획', icon: 'key', order: 2048, createdAt: now }); put('tabs', 'tSec', { page: 'pSec', name: '기본', order: 1024, createdAt: now }); put('zones', 'zSec', { tab: 'tSec', name: '기본', order: 1024, createdAt: now });
      put('tabs', 'tSec2', { page: 'pSec', name: '둘째', order: 2048, createdAt: now }); put('zones', 'zSec2', { tab: 'tSec2', name: '기본', order: 1024, createdAt: now });
      put('cats', 'cHid', { name: '숨은 대분류', space: 'work', order: 4096, createdAt: now }); put('pages', 'pHid', { cat: 'cHid', space: 'work', name: '롤체 노트', icon: 'list', order: 1024, createdAt: now }); put('tabs', 'tHid', { page: 'pHid', name: '기본', order: 1024, createdAt: now }); put('zones', 'zHid', { tab: 'tHid', name: '기본', order: 1024, createdAt: now });
      put('tabs', 'tPriv', { page: p0, name: '속 탭', order: 2048, createdAt: now }); put('zones', 'zPriv', { tab: 'tPriv', name: '기본', order: 1024, createdAt: now });
      put('groups', 'gSec', { zone: 'zSec', x: 400, y: 40, w: 300, h: 200, name: '비밀 그룹', z: 1, createdAt: now });
    }, { quiet: true }); App.render(); }""", [P0]); page.wait_for_timeout(500)
    W("App.goPage('pSec')"); page.wait_for_timeout(500); paste(page, '비밀 메모 가나다'); page.wait_for_timeout(600); paste(page, '지울 비밀 메모'); page.wait_for_timeout(600)
    W("Canvas.pickTab('tPriv')"); page.wait_for_timeout(500); paste(page, '속 탭 메모 라마바'); page.wait_for_timeout(600)
    BK = W("Book.create('zSec', 'dict', { name: '비밀 사전' })"); page.wait_for_timeout(500); W("Book.close && Book.close()"); page.wait_for_timeout(300)
    SECW = W("M.itemsOf('zSec').find(i => i.kind === 'text' && (i.body || '').includes('비밀 메모')).id"); DELW = W("M.itemsOf('zSec').find(i => (i.body || '').includes('지울')).id")
    W("App.goPage('pSec')"); page.wait_for_timeout(400); page.click(f'#st-inner .wbw[data-wb="{DELW}"] .wbw-h', position={'x': 12, 'y': 8}); page.keyboard.press('Delete'); page.wait_for_timeout(600)
    check('③ 준비 — 비밀 소분류의 것 하나를 휴지통으로', W("Trash.count()") == 1, W("Trash.count()"))
    toc = W(TOC)
    check('③ 열려 있으면 전부 보임(대분류 둘 · 소분류 셋)', toc[:7] == ['— 작업', '첫 화면', '비밀 기획', '— 숨은 대분류', '롤체 노트', '더하기', '잠금'], toc)
    check('③ 눈 표시 — 차례의 ‘첫 화면’에만', W("[...document.querySelectorAll('#toc .tb[data-page]')].filter(b => b.querySelector('.vb-pubm')).map(b => b.querySelector('.nm').textContent)") == ['첫 화면'])
    W("([p]) => App.goPage(p)", [P0]); page.wait_for_timeout(400)
    check('③ 눈 표시 — 탭 줄의 ‘기본’에만(‘속 탭’은 없음)', W("[...document.querySelectorAll('#st-inner .wbnav.wbn-a [data-tab]')].map(b => [S.tabs[b.dataset.tab].name, !!b.querySelector('.vb-pubt')])") == [['기본', True], ['속 탭', False]])
    page.click('#toc .tb[data-page="pSec"]', button='right'); page.wait_for_timeout(300)
    mm = W("[...document.querySelectorAll('body > .menu > button')].map(b => (b.querySelector('span') || b).textContent.trim())")
    check('③ 잠긴 소분류의 메뉴에 ‘누구나 보게 열어 두기’', '누구나 보게 열어 두기' in mm, mm)
    menu(page, W, '누구나 보게 열어 두기')
    check('③ 열어 두면 그 소분류 + 첫 탭이 pub(둘째 탭은 그대로 잠김) · 되돌리기 알림', W("S.pages.pSec.pub === true && S.tabs.tSec.pub === true && !S.tabs.tSec2.pub") and '누구나 보게 열어 뒀어요' in W(TOAST), W(TOAST))
    page.click('#toc .tb[data-page="pSec"]', button='right'); page.wait_for_timeout(300); menu(page, W, '잠그기')
    check('③ 다시 잠그기 → pub 표시가 빠짐', W("!S.pages.pSec.pub"), W("JSON.stringify(S.pages.pSec)"))
    W("tx(null, put => put('tabs', 'tSec', Object.assign({}, S.tabs.tSec, { pub: undefined })), { quiet: true })"); W("(() => { const t = Object.assign({}, S.tabs.tSec); delete t.pub; Store.write('tabs', 'tSec', t); })()"); page.wait_for_timeout(200)

    # ---------- ④ 지금 잠그기 ----------
    W("App.goPage('pSec')"); page.wait_for_timeout(400)
    NRAW = W("M.pagesRawIn('work').length")
    page.click('#toc [data-lock]'); page.wait_for_timeout(300); menu(page, W, '지금 잠그기'); page.wait_for_timeout(500)
    check('④ 잠금 — 이 기기도 잠김 · 알림', W("Lock.locked() && Lock.frozen()") and '잠갔어요' in W(TOAST), W(TOAST))
    toc = W(TOC)
    check('④ 차례 — 첫 화면 + [잠긴 것 열기]뿐(더하기 · 숨은 대분류 · 비밀 소분류 없음)', toc == ['— 작업', '첫 화면', '잠긴 것 열기', '— 공용', '타임라인', '사전', '돌아보기', '휴지통'], toc)
    check('④ 잠긴 소분류에 서 있었어도 첫 화면으로', W("([p]) => Canvas.curPage().id === p", [P0]) and W("document.getElementById('psegs').textContent") == '작업존›첫 화면›기본', W("document.getElementById('psegs').textContent"))
    check('④ 탭 줄 — ‘기본’만 + 자물쇠(＋ 대신)', W(TABS) == ['기본'] and W("!!document.querySelector('#st-inner .wbnav.wbn-a .add.vb-lkb')"), W(TABS))
    bodies = W(BODIES)
    check('④ 찾기 모음 — 열린 것만(비밀 메모 · 속 탭 메모 · 비밀 사전 · 비밀 그룹 없음)', '열린 메모 하나' in bodies and not any('비밀' in x or '속 탭' in x for x in bodies) and W("!Find.pool().some(r => r.g)"), bodies)
    check('④ 휴지통 — 잠긴 곳에서 지운 것은 안 보임(자료에는 그대로)', W("Trash.count() === 0 && Object.keys(S.trash).length === 1"))
    check('④ 옮기기 · 고르기 목록 — 작업존은 첫 화면 › 기본뿐', W("M.pagesIn('work').map(p => p.name).join()") == '첫 화면' and W("M.catsIn('work').map(c => c.name).join()") == '작업' and W("([p]) => M.tabsOf(p).map(t => t.name).join()", [P0]) == '기본')
    check('④ 책 고르기 · 사전 모음에 잠긴 책이 없음(쓰는 곳 세기는 그대로)', W("Book.books().length === 0") and W("Object.values(S.items).filter(w => w.kind === 'book').length === 1"))
    page.click('#toc [data-tl]'); page.wait_for_timeout(600)
    tl = W("document.getElementById('vbtl').textContent")
    check('④ 타임라인에 가려진 것이 없음', '비밀' not in tl and '속 탭' not in tl and W("UI.tl === true"), tl[:120])
    W("([p]) => App.goPage(p)", [P0]); page.wait_for_timeout(400)
    page.click(f'#toc .tb[data-page="{P0}"]', button='right'); page.wait_for_timeout(400)
    check('④ 틀 고치기는 멈춤 — 소분류 우클릭 → 메뉴 대신 번호 창', (W(DLG) or {}).get('t') == '잠긴 곳이에요' and W("!document.querySelector('body > .menu')"), W(DLG)); esc(page)
    page.click('#st-inner .wbnav.wbn-a .add.vb-lkb'); page.wait_for_timeout(400)
    check('④ 탭 줄의 자물쇠 → 번호 창', (W(DLG) or {}).get('t') == '잠긴 곳이에요'); esc(page)
    page.dblclick('#st-inner .wbnav.wbn-a [data-tab]'); page.wait_for_timeout(400)
    check('④ 탭 이름 바꾸기도 번호 창', (W(DLG) or {}).get('t') == '잠긴 곳이에요'); esc(page)
    W("void App.exportData()"); page.wait_for_timeout(400)
    check('④ 내보내기 → 번호 창(백업 파일에는 전부 들어가므로)', (W(DLG) or {}).get('t') == '잠긴 곳이에요'); esc(page)
    W("(id) => Canvas.goTo(id)", SECW); page.wait_for_timeout(400)
    check('④ 잠긴 것으로 ‘가서 보기’ → 번호 창 · 자리는 그대로', (W(DLG) or {}).get('t') == '잠긴 곳이에요' and W("([p]) => UI.page === p", [P0])); esc(page)
    W("App.goPage('pSec')"); page.wait_for_timeout(400)
    check('④ 잠긴 소분류로 가기 → 번호 창', (W(DLG) or {}).get('t') == '잠긴 곳이에요' and W("([p]) => UI.page === p", [P0])); esc(page)
    check('④ 잠긴 채로 기본 소분류를 또 만들지 않음', W("M.pagesRawIn('work').length") == NRAW, [NRAW, W("M.pagesRawIn('work').length")])
    paste(page, '손님이 남긴 메모'); page.wait_for_timeout(600)
    check('④ 열린 탭에는 잠긴 채로도 놓을 수 있음', W("(z) => M.itemsOf(z).some(i => (i.body || '').includes('손님이 남긴'))", Z0))

    # ---------- ⑤ 번호로 열기 ----------
    page.click('#toc [data-lock]'); page.wait_for_timeout(400)
    fill(page, '#f-code', 'teullin-beonho'); dlg_ok(page, 1500)
    check('⑤ 틀린 번호 → ‘번호가 달라요’ · 여전히 잠김', '번호가 달라요' in (W(DLG) or {}).get('p', '') and W("Lock.locked()"), W(DLG))
    fill(page, '#f-code', CODE); dlg_ok(page, 1500)
    toc = W(TOC)
    check('⑤ 맞는 번호 → 전부 보임 · 알림', W("!Lock.locked()") and toc[:7] == ['— 작업', '첫 화면', '비밀 기획', '— 숨은 대분류', '롤체 노트', '더하기', '잠금'] and '열었어요' in W(TOAST), [toc, W(TOAST)])
    check('⑤ 탭 줄 · 휴지통 · 찾기도 돌아옴', W(TABS) == ['기본', '속 탭'] and W("Trash.count()") == 1 and any('비밀 메모' in x for x in W(BODIES)))
    page.reload(); page.wait_for_timeout(1800); W(HELP)
    check('⑤ 새로고침해도 이 기기는 열린 채', W("Lock.has() && !Lock.locked()") and '비밀 기획' in W(TOC), W(TOC))
    W("App.goPage('pSec')"); page.wait_for_timeout(400); W("Lock.lockNow()"); page.wait_for_timeout(400); page.reload(); page.wait_for_timeout(1800); W(HELP)
    check('⑤ 잠그고 새로고침 → 잠긴 채 · 보던 잠긴 소분류 대신 첫 화면', W("Lock.locked()") and W(TOC)[:3] == ['— 작업', '첫 화면', '잠긴 것 열기'] and W("([p]) => Canvas.curPage().id === p", [P0]), W(TOC))

    # ---------- ⑥ 번호 바꾸기 ----------
    page.click('#toc [data-lock]'); page.wait_for_timeout(400); fill(page, '#f-code', CODE); dlg_ok(page, 1500)
    page.click('#toc [data-lock]'); page.wait_for_timeout(300); menu(page, W, '비밀번호 바꾸기'); page.wait_for_timeout(300)
    fill(page, '#f-a', CODE2); fill(page, '#f-b', CODE2); dlg_ok(page, 1500)
    H2 = W("S.conf.lock.h")
    check('⑥ 번호 바꾸기 → 값이 달라지고 이 기기는 열린 채', H2 != H1 and W("!Lock.locked()") and '비밀번호를 바꿨어요' in W(TOAST), W(TOAST))
    W("([k, h]) => localStorage.setItem(k, h)", ['vbox.unlock:' + W("Store.boxId || 'local'"), H1]); page.reload(); page.wait_for_timeout(1800); W(HELP)
    check('⑥ 옛 번호로 열어 둔 다른 기기는 다시 잠김', W("Lock.locked()"))
    page.click('#toc [data-lock]'); page.wait_for_timeout(400); fill(page, '#f-code', CODE); dlg_ok(page, 1500)
    check('⑥ 옛 번호는 안 맞음', W("Lock.locked()") and '번호가 달라요' in (W(DLG) or {}).get('p', ''))
    fill(page, '#f-code', CODE2); dlg_ok(page, 1500)
    check('⑥ 새 번호로 열림', W("!Lock.locked()"))

    # ---------- ⑦ 첫 화면까지 잠그면 ----------
    page.click(f'#toc .tb[data-page="{P0}"]', button='right'); page.wait_for_timeout(300); menu(page, W, '잠그기')
    W("Lock.lockNow()"); page.wait_for_timeout(500)
    check('⑦ 보이는 소분류가 없으면 ‘이 존은 잠겨 있어요’ + [비밀번호로 열기]', '이 존은 잠겨 있어요' in W("(document.querySelector('.vb-nopage') || {}).textContent || ''") and W(TOC)[:1] == ['잠긴 것 열기'], W(TOC))
    page.reload(); page.wait_for_timeout(1800); W(HELP)
    check('⑦ 새로고침해도 기본 소분류를 또 만들지 않음', W("M.pagesRawIn('work').length") == NRAW and W("Lock.locked()"), W("M.pagesRawIn('work').length"))
    page.click('.vb-nopage button'); page.wait_for_timeout(400); fill(page, '#f-code', CODE2); dlg_ok(page, 1500)
    page.click(f'#toc .tb[data-page="{P0}"]', button='right'); page.wait_for_timeout(300); menu(page, W, '누구나 보게 열어 두기')
    check('⑦ 다시 열어 둠', W("([p]) => S.pages[p].pub === true", [P0]))

    # ---------- ⑧ 다른 존은 그대로 ----------
    W("Lock.lockNow()"); page.wait_for_timeout(400)
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(700)
    page.click('#toc .tb[data-page]', button='right'); page.wait_for_timeout(300)
    check('⑧ 잠겨 있어도 스크랩존의 틀 고치기는 그대로(메뉴가 뜸)', W("!!document.querySelector('body > .menu')") and not W(DLG)); esc(page)
    check('⑧ 스크랩존 차례에는 잠금 타일이 없음', W("!document.querySelector('#toc [data-lock]')"))
    page.click('#tabsx .ttab[data-t="work"]'); page.wait_for_timeout(700)

    # ---------- ⑨ 잠금 없애기 ----------
    page.click('#toc [data-lock]'); page.wait_for_timeout(400); fill(page, '#f-code', CODE2); dlg_ok(page, 1500)
    page.click('#toc [data-lock]'); page.wait_for_timeout(300); menu(page, W, '잠금 없애기'); page.wait_for_timeout(300)
    check('⑨ 잠금 없애기 — 한 번 더 물음', (W(DLG) or {}).get('t') == '잠금 없애기'); dlg_ok(page, 900)
    check('⑨ 없앰 → 번호 표가 지워지고 전부 보임 · 타일은 다시 ‘잠금 정하기’', W("!Lock.has() && !S.conf.lock") and '비밀 기획' in W(TOC) and W("document.querySelector('#toc [data-lock] .nm').textContent") == '잠금 정하기', W(TOC))
    b2 = ctx.new_page(); b2.set_viewport_size({'width': 390, 'height': 800}); b2.goto(URL); b2.wait_for_timeout(1800)
    b2.click('#gear'); b2.wait_for_timeout(300)
    g2 = b2.evaluate("[...document.querySelectorAll('body > .menu > button')].map(b => b.textContent.trim())")
    check('⑩ 폰 폭 — 톱니 메뉴에 다른 존 넷(지금은 작업존) · 번호 창이 다시 뜨지 않음', len([x for x in g2 if '으로위 띠 탭' in x]) == 4 and b2.evaluate("M.space() === 'work' && !document.querySelector('.backdrop')"), g2[:6]); b2.keyboard.press('Escape'); b2.close()
    check('저장소가 거절한 쓰기 없음', not W("window.__fbNested || null"), W("window.__fbNested || null"))
    check('콘솔 오류 없음', not errs, errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
