# v4.5 시험 — 찾기(작가 12/9 13:51 고른 추천 ★1 ‘제목 · 채널 · 메모로 영상함 전체 → 누르면 그 자리로 반짝’ · 물음 그림 v45-question)
#   ① 소분류 머리 줄 오른쪽 끝 ‘찾기’ 단추(작가 12/10 01:28) → 창(찾기 칸에 초점) · 빈 칸 = 최근에 담은 것 · ② 제목으로 → 누르면 창이 닫히고 그 위젯 반짝 · 고름
#   ③ 채널 · 메모로(맞은 글 한 줄 · 굵게) · ④ 초성(ㅎㄱ — 작가 Hangul) · ⑤ 다른 공간(스크랩존) — 있는 곳에 공간 이름 · 누르면 공간이 바뀌고 반짝
#   ⑥ 타래 장(갈래 안) → 타래 창의 그 장(그 길로) · ⑦ 닫아 둔 위젯 → 레이어 창의 그 줄 반짝 + 알림 · ⑧ 상자 줄 → 상자를 열고 그 줄 반짝
#   ⑨ ↑ ↓ · Enter · Esc · Ctrl+F(판에서 열림 · 글 칸 · 다른 창에서는 안 열림) · ⑩ 맞는 것 없음 · ⑪ 20개씩 · ‘더 보기’(작가 01:28) · 오류 없음
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1000, scale=1)
    W = page.evaluate
    WB = lambda wid: f'#st-inner .wbw[data-wb="{wid}"]'
    toast = lambda: W("(document.querySelector('#toast') || {}).textContent || ''")
    fwin = lambda: W("!!document.querySelector('.dlg.vb-find')")
    rows = lambda: W("[...document.querySelectorAll('.dlg.vb-find .vb-frow')].map(r => r.querySelector('.vb-ft > b').textContent)")
    def q(text):
        page.fill('.dlg.vb-find #f-q', text); page.wait_for_timeout(350)
    def fopen():
        if not fwin(): page.click('.carhead [data-find]'); page.wait_for_timeout(500)
    def fclose():
        if fwin(): page.keyboard.press('Escape'); page.wait_for_timeout(300)
    page.goto(URL); page.wait_for_timeout(1500)
    Z = W("Canvas.curZone().id")
    W(f"""(() => {{ tx(null, put => {{
      put('items', 'v1', {{ kind: 'video', zone: '{Z}', x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'aaaaaaaaaa1', kind2: 'video', url: 'https://youtu.be/aaaaaaaaaa1', title: '회귀물 1화 — 처형대에서 눈뜨기', channel: '웹소설 연구소', dur: '12:40', memo: '첫 장면은 죽음 직전부터', createdAt: 10 }});
      put('items', 'v2', {{ kind: 'video', zone: '{Z}', x: 360, y: 40, w: 300, h: 268, z: 2, hidden: true, vid: 'aaaaaaaaaa2', kind2: 'video', url: 'https://youtu.be/aaaaaaaaaa2', title: '비밀 정원의 밀회', channel: '로판 작법 노트', dur: '9:00', memo: '', createdAt: 20 }});
      put('items', 'v3', {{ kind: 'video', zone: '{Z}', x: 700, y: 40, w: 300, h: 268, z: 3, hidden: false, vid: 'aaaaaaaaaa3', kind2: 'video', url: 'https://youtu.be/aaaaaaaaaa3', title: '계약 결혼 3화', channel: '웹소설 연구소', dur: '8:00', memo: '남주가 우산을 씌워 주는 장면 — 설렘 포인트', createdAt: 30 }});
      put('items', 'tx1', {{ kind: 'text', zone: '{Z}', x: 24, y: 360, w: 300, h: 180, z: 4, hidden: false, name: '', body: '플롯 메모\\n2막에서 회귀 사실이 들킴', createdAt: 40 }});
      put('box', 'bx1', {{ vid: 'aaaaaaaaaa9', kind: 'video', url: 'https://youtu.be/aaaaaaaaaa9', title: '상자 속 영상 — 첫 키스 장면 분석', channel: '드라마 리뷰', dur: '', at: 50 }});
    }}, {{ quiet: true }}); App.render(); }})()""")
    page.wait_for_timeout(500)
    # 타래(1장 v4 · 2장) + 1장에서 갈래 ‘회귀 전’(메모 머리 → 영상 장)
    W(f"""(() => {{ tx(null, put => put('items', 'v4', {{ kind: 'video', zone: '{Z}', x: 24, y: 600, w: 300, h: 268, z: 5, hidden: false, vid: 'aaaaaaaaaa4', kind2: 'video', url: 'https://youtu.be/aaaaaaaaaa4', title: '타래 1장 — 시작', channel: '', dur: '', memo: '', createdAt: 60 }}), {{ quiet: true }}); App.render(); }})()""")
    page.wait_for_timeout(300)
    tid = W("Tarae.fromWidget('v4')"); page.wait_for_timeout(500)
    if W("!!document.querySelector('.trl-dlg')"): page.click('.trl-dlg .dlg-x'); page.wait_for_timeout(300)
    W(f"Tarae.addPages('{tid}', [{{ vid: 'aaaaaaaaaa5', title: '타래 2장 — 본줄', dur: '' }}])"); page.wait_for_timeout(300)
    W(f"""(() => {{ const t0 = Date.now(); tx(null, put => {{ put('items', 'hd1', {{ kind: 'text', tarae: '{tid}', prev: 'v4', o: t0, branch: '회귀 전', name: '', body: '그날 우산을 썼다면', createdAt: t0 }}); put('items', 'bp1', {{ kind: 'video', tarae: '{tid}', prev: 'hd1', o: t0 + 5, vid: 'aaaaaaaaaa6', kind2: 'video', url: 'https://youtu.be/aaaaaaaaaa6', title: '갈래 속 영상 — 다른 결말', channel: '', dur: '', memo: '', createdAt: t0 + 5 }}); }}, {{ quiet: true }}); }})()""")
    page.wait_for_timeout(300)
    # 스크랩존 링크
    W("App.setSpace('scrap')"); page.wait_for_timeout(800)
    SZ = W("Canvas.curZone().id")
    W(f"""(() => {{ tx(null, put => put('items', 'lk1', {{ kind: 'link', zone: '{SZ}', x: 24, y: 40, w: 300, h: 40, z: 1, hidden: false, url: 'https://brunch.co.kr/@writer/7', title: '후회 남주 클리셰 정리', desc: '', image: '', icon: '', memo: '회귀물과 섞을 때', createdAt: 70 }}), {{ quiet: true }}); App.render(); }})()""")
    page.wait_for_timeout(300)
    W("App.setSpace('video')"); page.wait_for_timeout(800)
    W("document.querySelectorAll('.toast, #toast').forEach(t => t.remove())")

    # ① 단추(소분류 머리 줄 오른쪽 끝) → 창 · 빈 칸 = 최근에 담은 것
    hb = W("(() => { const h = document.querySelector('.carhead'), b = h && h.querySelector('[data-find]'); if (!b) return null; const r = b.getBoundingClientRect(), q = h.getBoundingClientRect(); return [h.lastElementChild === b, Math.round(q.right - r.right), Math.round(Math.abs((r.top + r.height / 2) - (q.top + q.height / 2))), getComputedStyle(b).opacity, b.textContent.trim()]; })()")
    check('찾기 단추 = 소분류 머리 줄 오른쪽 끝(늘 보임) · 머리 맨 위 줄에는 없음', bool(hb) and hb[0] and hb[1] <= 20 and hb[2] <= 3 and hb[3] == '1' and hb[4] == '찾기' and not W("!!document.querySelector('#findbtn')"), hb)
    # ①-2 (v4.5.1) 옮긴 적 없는 레이어 창 = 이름 줄 바로 아래 · 상자를 열면 상자 왼쪽 — 찾기 단추를 가리지 않음 · 옮긴 창은 옮긴 자리 그대로
    st0 = W("[!!UI.layers, !!UI.box]")
    cover = lambda: W("(() => { const b = document.querySelector('.carhead [data-find]'), r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), l = document.querySelector('#wbl'), lr = l.getBoundingClientRect(), x = document.querySelector('.vbx'), on = document.querySelector('#cstage').classList.contains('vbx-on'), h = document.querySelector('.carhead').getBoundingClientRect(); return [!!e && b.contains(e), Math.round(lr.top - h.bottom), on ? Math.round(x.getBoundingClientRect().left - lr.right) : null, l.classList.contains('vb-home')]; })()")
    W("Box.open(false); Layers.open(true)"); page.wait_for_timeout(450); c1 = cover()
    W("Box.open(true)"); page.wait_for_timeout(450); c2 = cover()
    check('레이어 창(옮긴 적 없음)이 찾기 단추를 가리지 않음 — 이름 줄 바로 아래 · 상자를 열면 상자 왼쪽', c1[0] and 6 <= c1[1] <= 14 and c1[3] and c2[0] and 6 <= c2[1] <= 14 and c2[2] is not None and c2[2] >= 10, [c1, c2])
    W("UI.lw = { x: 40, y: 220 }; Layers.open(true)"); page.wait_for_timeout(200)
    mv = W("(() => { const l = document.querySelector('#wbl'); return [l.offsetLeft, l.offsetTop, l.classList.contains('vb-home')]; })()")
    check('옮겨 둔 레이어 창은 옮긴 자리 그대로', mv == [40, 220, False], mv)
    W(f"delete UI.lw; saveUI(); Layers.open({'true' if st0[0] else 'false'}); Box.open({'true' if st0[1] else 'false'})"); page.wait_for_timeout(450)
    # ①-3 (v4.5.1) 좁은 PC 창 + 상자 — 머리 줄은 한 줄(두 줄로 서지 않음): 1000 = 다 보임 · 900 = ‘작업대 · 탭 …’ 글만 빠짐 · 820 = 찾기는 돋보기만 · 이름은 안 잘림
    hd = lambda: W("(() => { const h = document.querySelector('.carhead'), n = h.querySelector('.cnm'), s = h.querySelector('.cstat'), b = h.querySelector('[data-find]'), q = b.getBoundingClientRect(), e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return [Math.round(h.getBoundingClientRect().height), n.scrollWidth > n.clientWidth, getComputedStyle(s).display, getComputedStyle(b.querySelector('span')).display, b.contains(e), Math.round(h.getBoundingClientRect().right - q.right), h.scrollWidth > h.clientWidth]; })()")
    W("Box.open(true)"); nh = {}
    for wd in (1000, 900, 820):
        page.set_viewport_size({'width': wd, 'height': 900}); page.wait_for_timeout(450); nh[wd] = hd()
    page.set_viewport_size({'width': 1360, 'height': 1000}); page.wait_for_timeout(300)
    W(f"Box.open({'true' if st0[1] else 'false'})"); page.wait_for_timeout(450)
    one = lambda v: v[0] <= 50 and not v[1] and v[4] and v[5] <= 20 and not v[6]
    check('좁은 PC 창 + 상자 — 머리 줄 한 줄 · 이름 안 잘림 · 찾기 오른쪽 끝(1000 다 · 900 상태 글 빠짐 · 820 돋보기만)', one(nh[1000]) and nh[1000][2] != 'none' and nh[1000][3] != 'none' and one(nh[900]) and nh[900][2] == 'none' and nh[900][3] != 'none' and one(nh[820]) and nh[820][2] == 'none' and nh[820][3] == 'none', nh)
    page.click('.carhead [data-find]'); page.wait_for_timeout(500)
    check('누르면 찾기 창 · 칸에 초점', fwin() and W("document.activeElement && document.activeElement.id === 'f-q'"))
    r0 = rows()
    check('빈 칸 = ‘최근에 담은 것’(상자 빼고 · 최근 것부터 · 지금 공간 먼저)', W("document.querySelector('.dlg.vb-find .vb-fhd').textContent") == '최근에 담은 것' and '상자 속 영상 — 첫 키스 장면 분석' not in r0 and len(r0) <= 12 and r0[0] == '갈래 속 영상 — 다른 결말', r0)

    # ② 제목으로 → 누르면 그 위젯 반짝
    q('계약 결혼')
    check('제목으로 찾기', rows() == ['계약 결혼 3화'], rows())
    check('있는 곳 — 소분류 › 탭(지금 공간은 공간 이름 없이)', W("document.querySelector('.dlg.vb-find .vb-frow small').textContent").startswith(W("Canvas.curPage().name") + ' › '), W("document.querySelector('.dlg.vb-find .vb-frow small').textContent"))
    page.click('.dlg.vb-find .vb-frow'); page.wait_for_timeout(250)
    check('누르면 창이 닫히고 그 위젯 반짝 · 고름', not fwin() and W(f"document.querySelector('{WB('v3')}').classList.contains('vb-flash')") and W("Canvas.V.sel") == 'v3')

    # ③ 채널 · 메모로
    fopen(); q('설렘 포인트')
    check('메모로 찾기 — 맞은 글 한 줄(맞은 글자 굵게)', rows() == ['계약 결혼 3화'] and W("(document.querySelector('.dlg.vb-find .vb-ft > i b') || {}).textContent") == '설렘 포인트', W("(document.querySelector('.dlg.vb-find .vb-ft > i') || {}).innerHTML"))
    q('웹소설 연구소')
    check('채널로 찾기 — 그 채널 영상들', set(rows()) == {'계약 결혼 3화', '회귀물 1화 — 처형대에서 눈뜨기'}, rows())
    q('2막')
    check('글 위젯의 글로도', rows() == ['플롯 메모'], rows())

    # ④ 초성(작가 Hangul — 처음 열 때 불러옴)
    page.wait_for_timeout(1200)
    q('ㄱㅇㄱㅎ')
    check('초성만 쳐도(ㄱㅇㄱㅎ → 계약 결혼)', W("typeof Hangul") == 'object' and rows()[:1] == ['계약 결혼 3화'], [W("typeof Hangul"), rows()])
    q('회귀')
    r4 = rows()
    check('‘회귀’ — 제목이 맞은 것 먼저 · 메모 · 갈래 이름 · 다른 공간의 메모도', r4[0] in ('회귀물 1화 — 처형대에서 눈뜨기',) and '그날 우산을 썼다면' in r4 and '후회 남주 클리셰 정리' in r4, r4)

    # ⑤ 다른 공간
    q('후회 남주')
    wh = W("document.querySelector('.dlg.vb-find .vb-frow small').textContent")
    check('다른 공간 것 — 있는 곳이 ‘스크랩존 › ’부터', wh.startswith('스크랩존 › '), wh)
    page.keyboard.press('Enter'); page.wait_for_timeout(700)
    check('Enter → 스크랩존으로 바뀌고 그 링크 위젯 반짝', not fwin() and W("M.space()") == 'scrap' and W(f"!!document.querySelector('{WB('lk1')}')") and W("Canvas.V.sel") == 'lk1', [W("M.space()"), W("Canvas.V.sel")])
    W("App.setSpace('video')"); page.wait_for_timeout(700)

    # ⑥ 타래 장(갈래 안) → 타래 창의 그 장(그 길로)
    fopen(); q('다른 결말')
    check('타래 장 — 있는 곳에 ‘타래 ‘이름’ · 갈래 ‘회귀 전’’', '갈래 ‘회귀 전’' in W("document.querySelector('.dlg.vb-find .vb-frow small').textContent"), W("document.querySelector('.dlg.vb-find .vb-frow small').textContent"))
    page.click('.dlg.vb-find .vb-frow'); page.wait_for_timeout(1000)
    check('누르면 타래 창 · 그 장이 보이는 길(갈래)', W("!!document.querySelector('.trl-dlg')") and W(f"Tarae.pathIn('{tid}').map(p => p.id)") == ['v4', 'hd1', 'bp1'] and W("!!document.querySelector('.trl-dlg .trl-pg[data-pg=\"bp1\"]')"), W(f"Tarae.pathIn('{tid}').map(p => p.id)"))
    page.click('.trl-dlg .dlg-x'); page.wait_for_timeout(400)

    # ⑦ 닫아 둔 위젯 → 레이어 창의 그 줄
    W("UI.layers = false; saveUI(); Layers.open(false)")
    fopen(); q('비밀 정원')
    check('닫아 둔 위젯 — ‘닫혀 있음’', W("document.querySelector('.dlg.vb-find .vb-frow small').textContent").endswith('· 닫혀 있음'))
    page.click('.dlg.vb-find .vb-frow'); page.wait_for_timeout(500)
    check('누르면 레이어 창이 열리고 그 줄 반짝 · 알림', W("!document.querySelector('#wbl').hidden") and W("!!document.querySelector('#wbl .wbl-r[data-id=\"v2\"].vb-fflash')") and '레이어 창 줄의 눈' in toast(), toast())
    W("Layers.open(false)")

    # ⑧ 상자 줄
    fopen(); q('첫 키스')
    check('상자 줄 — 있는 곳 ‘상자’', rows() == ['상자 속 영상 — 첫 키스 장면 분석'] and W("document.querySelector('.dlg.vb-find .vb-frow small').textContent") == '상자')
    page.click('.dlg.vb-find .vb-frow'); page.wait_for_timeout(600)
    check('누르면 상자가 열리고 그 줄 반짝', W("UI.box") and W("!!document.querySelector('#vbx .vbx-r[data-id=\"bx1\"].vb-fflash')"))
    W("Box.open(false)"); page.wait_for_timeout(300)

    # ⑨ ↑ ↓ · Enter · Esc · Ctrl+F
    page.mouse.click(700, 900); page.wait_for_timeout(200)
    W("document.activeElement && document.activeElement.blur && document.activeElement.blur()")
    page.keyboard.press('Control+f'); page.wait_for_timeout(500)
    check('판에서 Ctrl+F = 찾기 창', fwin())
    q('웹소설')
    page.keyboard.press('ArrowDown'); page.wait_for_timeout(150)
    sel2 = W("[...document.querySelectorAll('.dlg.vb-find .vb-frow')].findIndex(r => r.classList.contains('on'))")
    check('↓ = 다음 줄 고름', sel2 == 1, sel2)
    pick = rows()[1]
    page.keyboard.press('Enter'); page.wait_for_timeout(600)
    want = 'v1' if pick.startswith('회귀물') else 'v3'
    check('Enter = 고른 줄로', not fwin() and W("Canvas.V.sel") == want, [pick, W("Canvas.V.sel")])
    fopen(); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('Esc = 창만 닫힘', not fwin())
    page.click(WB('tx1') + ' .wbw-b'); page.wait_for_timeout(1500)
    live = W("Docs.textLive")
    page.keyboard.press('Control+f'); page.wait_for_timeout(400)
    check('글을 쓰는 중의 Ctrl+F는 찾기 창을 열지 않음(브라우저 찾기 그대로)', live == 'tx1' and not fwin(), [live, fwin()])
    W("Docs.stopText()"); page.wait_for_timeout(600)

    # ⑩ 맞는 것 없음
    fopen(); q('없는낱말zzz')
    check('맞는 것이 없으면 안내', W("(document.querySelector('.dlg.vb-find .vb-fnone') || {}).textContent || ''").startswith('맞는 것이 없어요'))
    fclose()

    # ⑪ 20개씩 · ‘더 보기’(작가 12/10 01:28 ‘결과는 더보기를 누르면 더 볼 수 있게’)
    W(f"""(() => {{ tx(null, put => {{ for (let k = 0; k < 25; k++) put('items', 'sm' + k, {{ kind: 'video', zone: '{Z}', x: 24 + (k % 5) * 320, y: 1000 + Math.floor(k / 5) * 290, w: 300, h: 268, z: 20 + k, hidden: false, vid: 'smsmsmsm' + String(k).padStart(3, '0'), kind2: 'video', url: 'https://youtu.be/x', title: '설렘 장면 ' + (k + 1), channel: '', dur: '', memo: '', createdAt: 100 + k }}); }}, {{ quiet: true }}); App.render(); }})()""")
    page.wait_for_timeout(500)
    fopen(); q('설렘 장면')
    more = lambda: W("(document.querySelector('.dlg.vb-find .vb-fmore') || {}).textContent || ''")
    hd = lambda: W("document.querySelector('.dlg.vb-find .vb-fhd').textContent")
    check('찾은 것 25개 — 처음 20줄 + 맨 아래 ‘더 보기 — 5개 더’', len(rows()) == 20 and more().strip() == '더 보기 — 5개 더' and hd() == '찾은 것 25개 — 20개 보는 중', [len(rows()), more(), hd()])
    page.click('.dlg.vb-find .vb-fmore'); page.wait_for_timeout(300)
    check('‘더 보기’ → 25줄 다 · 단추 없어짐 · 찾기 칸에 초점 그대로', len(rows()) == 25 and not more() and hd() == '찾은 것 25개' and W("document.activeElement && document.activeElement.id === 'f-q'"), [len(rows()), more(), hd()])
    q('설렘 장면 2')
    check('새로 치면 다시 처음부터(20개씩)', 0 < len(rows()) <= 20, rows())
    q('')
    check('빈 칸 — 최근에 담은 것 12줄 + ‘더 보기 — 12개 더’', len(rows()) == 12 and more().startswith('더 보기 — 12개 더'), [len(rows()), more()])
    fclose()
    check('오류 없음', not errs, errs)
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
sys.exit(0 if ok else 1)
