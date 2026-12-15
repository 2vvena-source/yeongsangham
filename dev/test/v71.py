# v7.1 시험 — 상자에 사이트 주소(계획의 v7 ‘상자에서 사이트 주소 받기’ · 작가 12/15 15:20 ‘다음 진행’)
#   ① 상자 칸 안내 — ‘유튜브 · 사이트 링크를 붙여넣으세요’ · 빈 상자에 ‘사이트 주소는 스크랩존에 링크로’
#   ② 상자 칸에 사이트 주소 = 폰 공유와 같은 길(Share.putLinks) → 스크랩존 링크 위젯 · 알림 ‘가서 보기 · 되돌리기’ · 같은 주소는 ‘이미 스크랩존에’
#   ③ 영상 링크와 섞여 오면 영상은 상자 · 주소는 스크랩존 — 한 tx(되돌리기 한 번에 둘 다) · 알림 하나(판에 이미 있는 영상이면 dupSay 끝에)
#   ④ 치는 중(400ms 멈춤)에는 사이트 주소를 안 받음(치다 만 주소) — Enter로 받음 · 한꺼번에 들어온 글(자판 클립보드 칩처럼)은 받음 · 유튜브는 전처럼
#   ⑤ 더한 것 — 영상함 판의 Ctrl+V가 사이트 주소 · 사이트 꾸러미면 판에는 안 놓고 알림 ‘스크랩존에 놓기’ · 스크랩존 판은 전처럼
#   ⑥ 폰 — 상자 칸에 사이트 주소 → ‘가서 보기’는 상자를 닫고 스크랩존의 그 링크로
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import URL, install_routes, _serve, paste, paste_box
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

LINKS = "Object.values(S.items).filter(i => i.kind === 'link' && !i.trashed).map(i => { const z = S.zones[i.zone], t = z && S.tabs[z.tab], p = t && S.pages[t.page]; return [i.url, M.itemSpace(i), p ? p.name : '']; })"
URLS = "Object.values(S.items).filter(i => i.kind === 'link' && !i.trashed).map(i => i.url).sort()"
TOAST = "(() => { const t = document.getElementById('toast'); if (!t || !t.classList.contains('on')) return ''; const s = t.querySelector(':scope > span'); return (s ? s.textContent : t.textContent).trim(); })()"
ACTS = "[...document.querySelectorAll('#toast.on .tact')].map(b => b.textContent)"
TA = "document.querySelector('#vbx textarea').value"
HIDE = "document.getElementById('toast') && document.getElementById('toast').classList.remove('on')"
SEEN = "(url) => { const w = Object.entries(S.items).find(([k, i]) => i.url === url && !i.trashed); const e = w && document.querySelector(`.wbw[data-wb=\"${w[0]}\"]`); return [UI.space, UI.box, !!e && e.getBoundingClientRect().width > 0]; }"
PK = 'YTBOX1' + json.dumps({ 'v': 3, 'src': '2026 로판 표지 경향', 'page': { 'u': 'https://blog.naver.com/cover/2026', 't': '2026 로판 표지 경향', 'd': '색 · 구도 · 글자 정리', 'i': '', 'f': '' }, 'items': [] }, ensure_ascii=False)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    # ---------- PC ----------
    ctx = b.new_context(viewport={'width': 1060, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    W("Box.open(true)"); page.wait_for_timeout(500)
    st = W("[document.querySelector('#vbx textarea').placeholder, document.querySelector('#vbx .vbx-empty').textContent, document.querySelector('#appver') ? document.querySelector('#appver').textContent : '']")
    check('① 상자 칸 ‘유튜브 · 사이트 링크를 붙여넣으세요’ · 빈 상자 ‘사이트 주소는 스크랩존에 링크로 놓여요’', st[0] == '유튜브 · 사이트 링크를 붙여넣으세요 — 여러 개도 한 번에' and '사이트 주소는 스크랩존에 링크로 놓여요' in st[1], st)

    # ② 사이트 주소 하나
    paste_box(page, 'https://example.com/news/1'); page.wait_for_timeout(400)
    st = [W(LINKS), W(TA), W("M.boxRows().length"), W("UI.space")]
    check('② 상자 칸에 사이트 주소 → 스크랩존 ‘열어 둔 창’(처음이면 만듦)에 링크 · 칸 비움 · 상자 0 · 보던 곳(영상함) 그대로', st == [[['https://example.com/news/1', 'scrap', '열어 둔 창']], '', 0, 'video'], st)
    check('② 알림 ‘링크를 스크랩존 ‘열어 둔 창’에 놓았어요’ + 가서 보기 · 되돌리기', W(TOAST) == '링크를 스크랩존 ‘열어 둔 창’에 놓았어요' and W(ACTS) == ['가서 보기', '되돌리기'], [W(TOAST), W(ACTS)])
    page.click('#toast .tact:has-text("되돌리기")'); page.wait_for_timeout(400)
    check('② 알림의 되돌리기 → 링크 없어짐', W(LINKS) == [], W(LINKS))
    paste_box(page, 'https://example.com/news/1'); page.wait_for_timeout(400)
    page.click('#toast .tact:has-text("가서 보기")'); page.wait_for_timeout(1000)
    st = W(SEEN, 'https://example.com/news/1')
    check('② 다시 붙여넣고 ‘가서 보기’ → 스크랩존의 그 링크가 보임(PC는 상자 그대로)', st == ['scrap', True, True], st)
    page.click('#tabsx .ttab[data-t="main"]'); page.wait_for_timeout(600)
    paste_box(page, 'https://example.com/news/1'); page.wait_for_timeout(400)
    st = [W(URLS), W(TOAST), W(ACTS)]
    check('② 같은 주소 또 → 새로 안 놓임 · ‘이미 스크랩존에 있는 링크예요’ + 가서 보기', st == [['https://example.com/news/1'], '이미 스크랩존에 있는 링크예요', ['가서 보기']], st)

    # ③ 섞어 붙여넣기 — 영상 + 새 주소(앞 글이 제목) + 있던 주소
    W(HIDE); paste_box(page, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ\nhttps://example.com/news/1\n좋은 글 https://example.org/essay/7'); page.wait_for_timeout(600)
    st = [W("M.boxRows().map(r => r.vid)"), W(URLS), W("(Object.values(S.items).find(i => i.url === 'https://example.org/essay/7') || {}).title")]
    check('③ 섞어 붙여넣기 → 영상은 상자 · 새 주소는 스크랩존(앞 글 ‘좋은 글’이 제목) · 있던 주소는 건너뜀', st == [['dQw4w9WgXcQ'], ['https://example.com/news/1', 'https://example.org/essay/7'], '좋은 글'], st)
    check('③ 알림 하나 ‘영상 1개를 상자에 담았어요 · 링크 1개는 스크랩존 ‘열어 둔 창’에 · 이미 있는 링크 1개는 건너뜀’ + 가서 보기 · 되돌리기', W(TOAST) == '영상 1개를 상자에 담았어요 · 링크 1개는 스크랩존 ‘열어 둔 창’에 · 이미 있는 링크 1개는 건너뜀' and W(ACTS) == ['가서 보기', '되돌리기'], [W(TOAST), W(ACTS)])
    page.click('#toast .tact:has-text("되돌리기")'); page.wait_for_timeout(500)
    st = [W("M.boxRows().length"), W(URLS)]
    check('③ 되돌리기 한 번 → 상자 줄 · 새 링크 둘 다 물림(있던 링크는 그대로)', st == [0, ['https://example.com/news/1']], st)
    # 판에 이미 있는 영상 + 새 주소 → 같은 영상 알림(dupSay) 끝에 링크 · 되돌리기
    W("""(() => { const Z = Canvas.curZone(); tx(null, put => put('items', 'vv1', { kind: 'video', zone: Z.id, x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'aBcDeFgHiJk', url: 'https://www.youtube.com/watch?v=aBcDeFgHiJk', title: '짧은 영상', channel: '채널 가', dur: '0:45', memo: '', createdAt: Date.now() }), { quiet: true }); App.render(); })()""")
    page.wait_for_timeout(300); W(HIDE)
    paste_box(page, 'https://youtu.be/aBcDeFgHiJk https://dup.example.com/q'); page.wait_for_timeout(500)
    st = [W(TOAST), W(ACTS), W("M.boxRows().length"), 'https://dup.example.com/q' in W(URLS)]
    check('③ 판에 이미 있는 영상 + 새 주소 → ‘이미 …에 있어요 · 링크 1개는 스크랩존 ‘열어 둔 창’에’ + 가서 보기 · 그래도 넣기 · 되돌리기', st[0].startswith('이미 ') and st[0].endswith(' · 링크 1개는 스크랩존 ‘열어 둔 창’에') and st[1] == ['가서 보기', '그래도 넣기', '되돌리기'] and st[2] == 0 and st[3], st)
    page.click('#toast .tact:has-text("되돌리기")'); page.wait_for_timeout(400)
    check('③ 그 되돌리기 → 그 링크 물림', W(URLS) == ['https://example.com/news/1'], W(URLS))

    # ④ 치는 중 · Enter · 한꺼번에 · 유튜브
    W("document.querySelector('#vbx textarea').focus()")
    page.type('#vbx textarea', 'https://typed.example.org/a', delay=15); page.wait_for_timeout(800)
    st = [W(URLS), W(TA)]
    check('④ 사이트 주소를 손으로 치는 중(400ms 멈춤) → 안 놓임 · 칸에 그대로', st == [['https://example.com/news/1'], 'https://typed.example.org/a'], st)
    page.press('#vbx textarea', 'Enter'); page.wait_for_timeout(400)
    st = [W(URLS), W(TA), W(TOAST)]
    check('④ Enter → 스크랩존에 링크 · 칸 비움 · 알림', st[0] == ['https://example.com/news/1', 'https://typed.example.org/a'] and st[1] == '' and st[2] == '링크를 스크랩존 ‘열어 둔 창’에 놓았어요', st)
    page.type('#vbx textarea', 'hello', delay=10); page.press('#vbx textarea', 'Enter'); page.wait_for_timeout(300)
    st = [W(TOAST), W(TA), len(W(URLS))]
    check('④ 링크가 아닌 글 + Enter → ‘링크가 아니에요 — 유튜브나 사이트 주소(https://…)를 넣어 주세요’ · 칸에 그대로', st == ['링크가 아니에요 — 유튜브나 사이트 주소(https://…)를 넣어 주세요', 'hello', 2], st)
    W("""(() => { const ta = document.querySelector('#vbx textarea'); ta.value = ''; ta.dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward', bubbles: true })); ta.value = 'https://bulk.example.net/x'; ta.dispatchEvent(new InputEvent('input', { inputType: 'insertText', data: ta.value, bubbles: true })); })()""")
    page.wait_for_timeout(800)
    st = [W(URLS), W(TA)]
    check('④ 한 번에 들어온 주소(자판 클립보드 칩처럼 — 붙여넣기 이벤트 없이) → 400ms 뒤 스크랩존에 · 칸 비움', 'https://bulk.example.net/x' in st[0] and st[1] == '', st)
    page.type('#vbx textarea', 'https://youtu.be/kJQP7kiw5Fk', delay=10); page.wait_for_timeout(800)
    st = [W("M.boxRows().map(r => r.vid)"), W(TA)]
    check('④ 유튜브 주소는 치기만 해도 전처럼 상자에(400ms 멈춤)', st == [['kJQP7kiw5Fk'], ''], st)

    # ⑤ 더한 것 — 영상함 판의 Ctrl+V
    W("Box.open(false)"); page.wait_for_timeout(400); W(HIDE)
    n0 = W("Object.values(S.items).filter(i => !i.trashed).length"); page.mouse.move(600, 520)
    paste(page, 'https://www.munpia.com/page/x'); page.wait_for_timeout(300)
    st = [W("Object.values(S.items).filter(i => !i.trashed).length") - n0, W(TOAST), W(ACTS)]
    check('⑤ 영상함 판 Ctrl+V 사이트 주소 → 판에는 안 놓임 · 알림 ‘사이트 주소예요 — 영상함 판에는 영상만 놓여요’ + 스크랩존에 놓기', st == [0, '사이트 주소예요 — 영상함 판에는 영상만 놓여요', ['스크랩존에 놓기']], st)
    page.click('#toast .tact:has-text("스크랩존에 놓기")'); page.wait_for_timeout(400)
    st = [W(LINKS), W(TOAST), W(ACTS), W("UI.space")]
    check('⑤ ‘스크랩존에 놓기’ → 스크랩존 링크 · 알림 가서 보기 · 되돌리기 · 보던 곳 그대로', ['https://www.munpia.com/page/x', 'scrap', '열어 둔 창'] in st[0] and st[1] == '링크를 스크랩존 ‘열어 둔 창’에 놓았어요' and st[2] == ['가서 보기', '되돌리기'] and st[3] == 'video', st)
    W(HIDE); paste(page, PK); page.wait_for_timeout(300)
    check('⑤ 사이트 꾸러미(담기 단추)도 같은 알림(전에는 ‘스크랩존에서 붙여넣어 주세요’)', W(TOAST) == '사이트 주소예요 — 영상함 판에는 영상만 놓여요', W(TOAST))
    page.click('#toast .tact:has-text("스크랩존에 놓기")'); page.wait_for_timeout(400)
    st = W("(() => { const w = Object.values(S.items).find(i => i.url === 'https://blog.naver.com/cover/2026' && !i.trashed); return w ? [w.title, w.desc, M.itemSpace(w)] : null; })()")
    check('⑤ 꾸러미 → 제목 · 설명 그대로 스크랩존 링크', st == ['2026 로판 표지 경향', '색 · 구도 · 글자 정리', 'scrap'], st)
    W(HIDE); n1 = W("Object.values(S.items).filter(i => !i.trashed).length")
    paste(page, '그냥 글 몇 자'); page.wait_for_timeout(300)
    check('⑤ 그냥 글은 전처럼 아무 일 없음(알림 없음)', W("Object.values(S.items).filter(i => !i.trashed).length") == n1 and W(TOAST) == '', W(TOAST))
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(700); W(HIDE)
    n2 = len(W(URLS)); page.mouse.move(600, 520)
    paste(page, 'https://scrap.example.com/z'); page.wait_for_timeout(500)
    st = [len(W(URLS)) - n2, 'https://scrap.example.com/z' in W(URLS), W(TOAST)]
    check('⑤ 스크랩존 판의 Ctrl+V는 전처럼 판에 바로(‘사이트 주소예요’ 알림 없음)', st[0] == 1 and st[1] and not st[2].startswith('사이트 주소예요'), st)
    ctx.close()

    # ---------- 폰 ----------
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('phone: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('phone: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    W("Box.open(true)"); page.wait_for_timeout(600)
    st = W("[getComputedStyle(document.querySelector('#vbx .vbx-hint-m')).display, document.querySelector('#vbx .vbx-hint-m').textContent]")
    check('⑥ 폰 상자 칸 — 손가락 안내 그대로(‘칸을 누르고 ‘붙여넣기’’)', st[0] != 'none' and st[1].startswith('칸을 누르고'), st)
    paste_box(page, 'https://m.example.com/read/9'); page.wait_for_timeout(400)
    st = [W(LINKS), W(TOAST), W(ACTS), W(TA)]
    check('⑥ 폰 — 상자 칸에 사이트 주소 → 스크랩존 링크 · 알림 가서 보기 · 되돌리기 · 칸 비움', st == [[['https://m.example.com/read/9', 'scrap', '열어 둔 창']], '링크를 스크랩존 ‘열어 둔 창’에 놓았어요', ['가서 보기', '되돌리기'], ''], st)
    page.tap('#toast .tact:has-text("가서 보기")'); page.wait_for_timeout(1100)
    st = W(SEEN, 'https://m.example.com/read/9')
    check('⑥ 폰 ‘가서 보기’ → 상자 닫힘 · 스크랩존의 그 링크가 보임', st == ['scrap', False, True], st)
    ctx.close()

    check('콘솔 오류 없음', not errs, errs[:5])
    b.close()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
