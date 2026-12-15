# v7.1 · v7.2 시험 — 상자 칸에 들어오는 것(작가 12/15 15:20 v7.1 ‘상자에 사이트 주소’ → 16:08 v7.2 ‘상자에도 기사 · 사이트 · 텍스트 메모 · 이미지’)
#   ① 상자 칸 안내 — ‘링크 · 글 · 그림을 붙여넣으세요’ · 빈 상자 글 · 안내 줄(PC Ctrl+V는 캔버스에 바로 — 전과 같음) · ‘그림’ 단추
#   ② 사이트 주소 → 상자의 링크 줄(v7.2 — v7.1은 스크랩존에 바로였음) · 알림 ‘링크 1개를 상자에 담았어요’ + 되돌리기 · 같은 주소는 ‘이미 상자에 있는 링크예요’ + 가서 보기
#   ③ 영상 링크와 섞여 오면 영상 줄 + 링크 줄 — 한 tx(되돌리기 한 번에 둘 다) · 알림 하나(판에 이미 있는 영상이면 같은 영상 알림 끝에)
#   ④ 치는 중(400ms 멈춤)에는 사이트 주소 · 글을 안 받음 — Enter로 받음(링크 없는 글 = 메모 줄) · 한꺼번에 들어온 글(자판 클립보드 칩)은 링크만 받음 · 유튜브는 전처럼
#   ⑤ 영상함 판의 Ctrl+V 사이트 주소 · 사이트 꾸러미 → 판에는 안 놓고 알림 ‘상자에 담기’ · ‘스크랩존에 놓기’ · 그냥 글은 아무 일 없음 · 스크랩존 판은 전처럼
#   ⑥ 폰 — 상자 칸에 사이트 주소 → 링크 줄 · 손가락 안내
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
BOX = "M.boxRows().map(b => b.vid ? 'v:' + b.vid : b.kind + ':' + (b.url || b.body || b.name)).sort()"
TOAST = "(() => { const t = document.getElementById('toast'); if (!t || !t.classList.contains('on')) return ''; const s = t.querySelector(':scope > span'); return (s ? s.textContent : t.textContent).trim(); })()"
ACTS = "[...document.querySelectorAll('#toast.on .tact')].map(b => b.textContent)"
TA = "document.querySelector('#vbx textarea').value"
HIDE = "document.getElementById('toast') && document.getElementById('toast').classList.remove('on')"
PK = 'YTBOX1' + json.dumps({ 'v': 3, 'src': '2026 로판 표지 경향', 'page': { 'u': 'https://blog.naver.com/cover/2026', 't': '2026 로판 표지 경향', 'd': '색 · 구도 · 글자 정리', 'i': '', 'f': '' }, 'items': [] }, ensure_ascii=False)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    # ---------- PC ----------
    ctx = b.new_context(viewport={'width': 1060, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    W("Box.open(true)"); page.wait_for_timeout(500)
    st = W("[document.querySelector('#vbx textarea').placeholder, document.querySelector('#vbx .vbx-empty').textContent, document.querySelector('#vbx .vbx-hint-pc').textContent, !!document.querySelector('#vbx [data-img]')]")
    check('① 칸 ‘링크 · 글 · 그림을 붙여넣으세요 — 글은 쓰고 Enter’ · 빈 상자 · PC 안내 줄 그대로 · ‘그림’ 단추', st[0].startswith('링크 · 글 · 그림을 붙여넣으세요') and '글, 그림을' in st[1] and st[2].startswith('PC에서 Ctrl+V는 캔버스에 바로') and st[3], st)

    # ② 사이트 주소 하나 → 상자의 링크 줄
    paste_box(page, '웹소설 연재 주기 정리 https://example.com/news/1'); page.wait_for_timeout(400)
    st = [W(BOX), W(TA), W(LINKS), W("UI.space"), W("(M.boxRows()[0] || {}).title")]
    check('② 상자 칸에 사이트 주소 → 상자의 링크 줄(제목 = 주소 앞 글) · 칸 비움 · 판에는 안 놓임 · 보던 곳 그대로', st == [['link:https://example.com/news/1'], '', [], 'video', '웹소설 연재 주기 정리'], st)
    check('② 알림 ‘링크 1개를 상자에 담았어요’ + 되돌리기(상자가 열려 있으니 상자 열기 없음)', W(TOAST) == '링크 1개를 상자에 담았어요' and W(ACTS) == ['되돌리기'], [W(TOAST), W(ACTS)])
    st = W("(() => { const e = document.querySelector('#vbx .vbx-r'); return e ? [e.dataset.t, e.querySelector('.vbx-t').textContent, e.querySelector('.vbx-m').textContent.includes('example.com'), e.querySelector('a.vb-th').getAttribute('href')] : null; })()")
    check('② 링크 줄 모양 — 사이트 띠 · 제목 · 주인 이름(example.com) · 누르면 그 사이트', st == ['link', '웹소설 연재 주기 정리', True, 'https://example.com/news/1'], st)
    page.click('#toast .tact:has-text("되돌리기")'); page.wait_for_timeout(400)
    check('② 알림의 되돌리기 → 링크 줄 없어짐', W(BOX) == [], W(BOX))
    paste_box(page, 'https://example.com/news/1'); page.wait_for_timeout(400); W(HIDE)
    paste_box(page, 'https://example.com/news/1'); page.wait_for_timeout(400)
    st = [W(BOX), W(TOAST), W(ACTS)]
    check('② 같은 주소 또 → 새로 안 담김 · ‘이미 상자에 있는 링크예요’ + 가서 보기', st == [['link:https://example.com/news/1'], '이미 상자에 있는 링크예요', ['가서 보기']], st)

    # ③ 섞어 붙여넣기 — 영상 + 새 주소(앞 글이 제목) + 있던 주소
    W(HIDE); paste_box(page, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ\nhttps://example.com/news/1\n좋은 글 https://example.org/essay/7'); page.wait_for_timeout(600)
    st = [W(BOX), W("(Object.values(S.box).find(b => b.url === 'https://example.org/essay/7') || {}).title")]
    check('③ 섞어 붙여넣기 → 영상 줄 + 새 링크 줄(앞 글 ‘좋은 글’이 제목) · 있던 주소는 건너뜀', st == [['link:https://example.com/news/1', 'link:https://example.org/essay/7', 'v:dQw4w9WgXcQ'], '좋은 글'], st)
    check('③ 알림 하나 ‘영상 1개 · 링크 1개를 상자에 담았어요 · 이미 있는 링크 1개는 건너뜀’ + 되돌리기', W(TOAST) == '영상 1개 · 링크 1개를 상자에 담았어요 · 이미 있는 링크 1개는 건너뜀' and W(ACTS) == ['되돌리기'], [W(TOAST), W(ACTS)])
    page.click('#toast .tact:has-text("되돌리기")'); page.wait_for_timeout(500)
    check('③ 되돌리기 한 번 → 영상 줄 · 새 링크 줄 둘 다 물림(있던 줄은 그대로)', W(BOX) == ['link:https://example.com/news/1'], W(BOX))
    W("""(() => { const Z = Canvas.curZone(); tx(null, put => put('items', 'vv1', { kind: 'video', zone: Z.id, x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'aBcDeFgHiJk', url: 'https://www.youtube.com/watch?v=aBcDeFgHiJk', title: '짧은 영상', channel: '채널 가', dur: '0:45', memo: '', createdAt: Date.now() }), { quiet: true }); App.render(); })()""")
    page.wait_for_timeout(300); W(HIDE)
    paste_box(page, 'https://youtu.be/aBcDeFgHiJk https://dup.example.com/q'); page.wait_for_timeout(500)
    st = [W(TOAST), W(ACTS), 'link:https://dup.example.com/q' in W(BOX), any(x.startswith('v:') for x in W(BOX))]
    check('③ 판에 이미 있는 영상 + 새 주소 → ‘이미 …에 있어요 · 링크 1개도 상자에 담았어요’ + 가서 보기 · 그래도 넣기 · 되돌리기', st[0].startswith('이미 ') and st[0].endswith(' · 링크 1개도 상자에 담았어요') and st[1] == ['가서 보기', '그래도 넣기', '되돌리기'] and st[2] and not st[3], st)
    page.click('#toast .tact:has-text("되돌리기")'); page.wait_for_timeout(400)
    check('③ 그 되돌리기 → 그 링크 줄 물림', W(BOX) == ['link:https://example.com/news/1'], W(BOX))

    # ④ 치는 중 · Enter · 메모 · 한꺼번에 · 유튜브
    W("document.querySelector('#vbx textarea').focus()")
    page.type('#vbx textarea', 'https://typed.example.org/a', delay=15); page.wait_for_timeout(800)
    st = [W(BOX), W(TA)]
    check('④ 사이트 주소를 손으로 치는 중(400ms 멈춤) → 안 담김 · 칸에 그대로', st == [['link:https://example.com/news/1'], 'https://typed.example.org/a'], st)
    page.press('#vbx textarea', 'Enter'); page.wait_for_timeout(400)
    st = [W(BOX), W(TA), W(TOAST)]
    check('④ Enter → 링크 줄 · 칸 비움 · 알림', st[0] == ['link:https://example.com/news/1', 'link:https://typed.example.org/a'] and st[1] == '' and st[2] == '링크 1개를 상자에 담았어요', st)
    page.type('#vbx textarea', '회귀 여주 첫 대사 구상', delay=10); page.wait_for_timeout(700)
    check('④ 링크 없는 글을 치는 중(멈춤) → 안 담김 · 칸에 그대로', W(TA) == '회귀 여주 첫 대사 구상' and len(W(BOX)) == 2, [W(TA), W(BOX)])
    page.keyboard.down('Shift'); page.keyboard.press('Enter'); page.keyboard.up('Shift'); page.keyboard.type('둘째 줄', delay=10)
    page.press('#vbx textarea', 'Enter'); page.wait_for_timeout(400)
    st = [W("(Object.values(S.box).find(b => b.kind === 'text') || {}).body"), W(TA), W(TOAST), W(ACTS)]
    check('④ Shift+Enter = 줄 바꿈 · Enter → 메모 줄(두 줄 그대로) · 칸 비움 · ‘메모를 상자에 담았어요’ + 되돌리기', st == ['회귀 여주 첫 대사 구상\n둘째 줄', '', '메모를 상자에 담았어요', ['되돌리기']], st)
    st = W("(() => { const e = [...document.querySelectorAll('#vbx .vbx-r')].find(x => x.dataset.t === 'text'); return e ? [e.querySelector('.vbx-t').textContent, e.querySelector('.vbx-m').textContent.split('12/')[0].replace(/\\d+:\\d+.*/, '')] : null; })()")
    check('④ 메모 줄 모양 — 첫 줄이 이름 · ‘글 · n자’(빈칸 빼고)', st and st[0] == '회귀 여주 첫 대사 구상' and st[1].startswith('글 · 12자'), st)
    W("""(() => { const ta = document.querySelector('#vbx textarea'); ta.value = ''; ta.dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward', bubbles: true })); ta.value = 'https://bulk.example.net/x'; ta.dispatchEvent(new InputEvent('input', { inputType: 'insertText', data: ta.value, bubbles: true })); })()""")
    page.wait_for_timeout(800)
    st = [W(BOX), W(TA)]
    check('④ 한 번에 들어온 주소(자판 클립보드 칩처럼 — 붙여넣기 이벤트 없이) → 400ms 뒤 링크 줄 · 칸 비움', 'link:https://bulk.example.net/x' in st[0] and st[1] == '', st)
    W("""(() => { const ta = document.querySelector('#vbx textarea'); ta.value = ''; ta.dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward', bubbles: true })); ta.value = '한꺼번에 들어온 글 한 줄입니다'; ta.dispatchEvent(new InputEvent('input', { inputType: 'insertText', data: ta.value, bubbles: true })); })()""")
    page.wait_for_timeout(800)
    check('④ 한꺼번에 들어온 글(링크 없음)은 저절로 안 담김(Enter를 기다림)', W(TA) == '한꺼번에 들어온 글 한 줄입니다' and sum(1 for x in W(BOX) if x.startswith('text:')) == 1, [W(TA), W(BOX)])
    W("(() => { const ta = document.querySelector('#vbx textarea'); ta.value = ''; ta.dispatchEvent(new InputEvent('input', { inputType: 'deleteContentBackward', bubbles: true })); })()")
    page.type('#vbx textarea', 'https://youtu.be/kJQP7kiw5Fk', delay=10); page.wait_for_timeout(800)
    st = [[x for x in W(BOX) if x.startswith('v:')], W(TA)]
    check('④ 유튜브 주소는 치기만 해도 전처럼 상자에(400ms 멈춤)', st == [['v:kJQP7kiw5Fk'], ''], st)
    W(HIDE); paste_box(page, '그냥 붙여넣은 메모 한 덩어리\n두 번째 줄'); page.wait_for_timeout(400)
    check('④ 링크 없는 글을 붙여넣으면 바로 메모 줄', 'text:그냥 붙여넣은 메모 한 덩어리\n두 번째 줄' in W(BOX) and W(TOAST) == '메모를 상자에 담았어요', [W(BOX), W(TOAST)])

    # ⑤ 영상함 판의 Ctrl+V
    W("Box.open(false)"); page.wait_for_timeout(400); W(HIDE)
    n0 = W("Object.values(S.items).filter(i => !i.trashed).length"); nb0 = len(W(BOX)); page.mouse.move(600, 520)
    paste(page, 'https://www.munpia.com/page/x'); page.wait_for_timeout(300)
    st = [W("Object.values(S.items).filter(i => !i.trashed).length") - n0, W(TOAST), W(ACTS)]
    check('⑤ 영상함 판 Ctrl+V 사이트 주소 → 판에는 안 놓임 · 알림 ‘사이트 주소예요 — 영상함 판에는 영상만 놓여요’ + 상자에 담기 · 스크랩존에 놓기', st == [0, '사이트 주소예요 — 영상함 판에는 영상만 놓여요', ['상자에 담기', '스크랩존에 놓기']], st)
    page.click('#toast .tact:has-text("상자에 담기")'); page.wait_for_timeout(400)
    st = [len(W(BOX)) - nb0, 'link:https://www.munpia.com/page/x' in W(BOX), W(TOAST), W(ACTS)]
    check('⑤ ‘상자에 담기’ → 상자의 링크 줄 · 알림 상자 열기 · 되돌리기(상자가 닫혀 있으니)', st == [1, True, '링크 1개를 상자에 담았어요', ['상자 열기', '되돌리기']], st)
    W(HIDE); paste(page, 'https://www.munpia.com/page/y'); page.wait_for_timeout(300)
    page.click('#toast .tact:has-text("스크랩존에 놓기")'); page.wait_for_timeout(400)
    st = [W(LINKS), W(TOAST), W(ACTS), W("UI.space")]
    check('⑤ ‘스크랩존에 놓기’ → 스크랩존 링크(v7.1 그대로) · 알림 가서 보기 · 되돌리기 · 보던 곳 그대로', ['https://www.munpia.com/page/y', 'scrap', '열어 둔 창'] in st[0] and st[1] == '링크를 스크랩존 ‘열어 둔 창’에 놓았어요' and st[2] == ['가서 보기', '되돌리기'] and st[3] == 'video', st)
    W(HIDE); paste(page, PK); page.wait_for_timeout(300)
    check('⑤ 사이트 꾸러미(담기 단추)도 같은 알림', W(TOAST) == '사이트 주소예요 — 영상함 판에는 영상만 놓여요', W(TOAST))
    page.click('#toast .tact:has-text("상자에 담기")'); page.wait_for_timeout(400)
    st = W("(() => { const w = Object.values(S.box).find(b => b.url === 'https://blog.naver.com/cover/2026'); return w ? [w.title, w.desc] : null; })()")
    check('⑤ 꾸러미 → 제목 · 설명 그대로 링크 줄', st == ['2026 로판 표지 경향', '색 · 구도 · 글자 정리'], st)
    W(HIDE); n1 = W("Object.values(S.items).filter(i => !i.trashed).length"); nb1 = len(W(BOX))
    paste(page, '그냥 글 몇 자'); page.wait_for_timeout(300)
    check('⑤ 그냥 글은 전처럼 아무 일 없음(알림 없음 · 상자에도 안 담김)', W("Object.values(S.items).filter(i => !i.trashed).length") == n1 and len(W(BOX)) == nb1 and W(TOAST) == '', W(TOAST))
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
    st = W("[getComputedStyle(document.querySelector('#vbx .vbx-hint-m')).display, document.querySelector('#vbx .vbx-hint-m').textContent, getComputedStyle(document.querySelector('#vbx [data-img]')).display]")
    check('⑥ 폰 상자 칸 — 손가락 안내(‘칸을 누르고 ‘붙여넣기’ — 링크 · 글 · 그림 다 돼요’) · ‘그림’ 단추 보임', st[0] != 'none' and st[1].startswith('칸을 누르고') and st[2] != 'none', st)
    paste_box(page, 'https://m.example.com/read/9'); page.wait_for_timeout(400)
    st = [W(BOX), W(TOAST), W(ACTS), W(TA)]
    check('⑥ 폰 — 상자 칸에 사이트 주소 → 링크 줄 · 알림 · 칸 비움', st == [['link:https://m.example.com/read/9'], '링크 1개를 상자에 담았어요', ['되돌리기'], ''], st)
    ctx.close()

    check('콘솔 오류 없음', not errs, errs[:5])
    b.close()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
