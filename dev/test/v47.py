# v4.7 시험 — 폰에서 바로 담기(작가가 고른 추천 ★3 · share.js)
#   ① manifest share_target(GET ./?st=제목&sx=글&su=주소) — 안드로이드 크롬에서 설치한 앱이 유튜브 ‘공유’ 목록에 ‘영상함’
#   ② 공유로 열리면(?st · sx · su) 저장소를 다 읽은 뒤 상자에 담고 · 상자를 열고 새 줄 반짝 · 알림 · 주소창의 공유 글은 지움(새로고침해도 두 번 담기지 않음)
#   ③ 아이폰 단축어 #b=열쇠&add=<공유한 것>(인코딩한 것 · 안 한 것 · &t= 붙은 것) — 새로 열 때 · 이미 열린 창(hashchange) · #add=만 있어도 · 다른 함이면 옮겨 가서
#   ④ 이미 있는 영상 · 유튜브가 아닌 주소(알림만 — 물음 ③ ★가) · 재생목록(펼침)
#   ⑤ 이 기기에서 처음 연 영상함(새 함)이면 ‘어느 영상함에 담을까요?’ — 링크가 아니면 다시 묻기 · 붙여넣은 함으로 옮겨 가 담기 · ‘이 새 영상함에 담기’
#   ⑥ 톱니 › ‘폰에서 바로 담기’ — 안드로이드 · 아이폰 칩(폰 따라 처음 칩) · 단축어 주소(이 함 링크 + &add=) · 주소 복사 · 폰 폭 · 오류 없음
import os, sys, json
from urllib.parse import quote
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, install_routes
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

TOASTS = """window.__toasts = []; window.__last = '';
new MutationObserver(() => { const t = document.getElementById('toast'); const s = t && t.classList.contains('on') ? (t.querySelector('span') || t).textContent : ''; if (s && s !== window.__last) { window.__last = s; window.__toasts.push(s); } if (!s) window.__last = ''; }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });"""
CLIP = """window.__clip = []; try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: t => { window.__clip.push(t); return Promise.resolve(); }, readText: () => Promise.resolve('') } }); } catch (e) { /* */ }"""
IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1000, scale=1)
    ctx.add_init_script(TOASTS); ctx.add_init_script(CLIP)
    W = page.evaluate
    BASE = URL   # http://127.0.0.1:PORT/index.html
    toasts = lambda: W("window.__toasts.slice()")
    boxvids = lambda: W("Object.values(S.box).map(b => b.vid).sort()")
    def fresh_go(u, wait=1700):
        page.goto('about:blank'); page.goto(u); page.wait_for_timeout(wait)

    # 준비 — 함 하나(이 브라우저의 마지막 함) · 판에 영상 하나
    page.goto(URL); page.wait_for_timeout(1500)
    K = W("FB.boxId"); Z = W("Canvas.curZone().id")
    W(f"""(() => {{ tx(null, put => {{ put('items', 'v1', {{ kind: 'video', zone: '{Z}', x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'aBcDeFgHiJk', kind2: 'video', url: 'https://youtu.be/aBcDeFgHiJk', title: '짧은 영상', channel: '채널 가', dur: '0:45', createdAt: 10 }}); }}, {{ quiet: true }}); App.render(); }})()""")
    page.wait_for_timeout(300)

    # ① manifest
    mf = W("fetch('manifest.webmanifest').then(r => r.json())")
    st = mf.get('share_target') or {}
    check('manifest share_target — GET ./ · 제목 st · 글 sx · 주소 su(안드로이드 공유 목록에 ‘영상함’)', st.get('method') == 'GET' and st.get('action') == './' and st.get('params') == {'title': 'st', 'text': 'sx', 'url': 'su'}, st)
    check('index.html에 share.js · 톱니 메뉴 그림(phone)', W("!!document.querySelector('script[src^=\"js/share.js\"]') && typeof Share === 'object' && !!Icons.UI.phone"))

    # ② 안드로이드 공유(주소에 ?st · sx · su — 함 열쇠 없이 · 이 브라우저의 마지막 함)
    W("UI.box = false; saveUI()")
    fresh_go(BASE + '?st=' + quote('계약 결혼 3화 — 우산 장면') + '&sx=' + quote('https://youtu.be/dQw4w9WgXcQ?si=AbCdEf') + '&su=', 1100)
    st = W("[FB.boxId, location.search, location.hash, Object.values(S.box).filter(b => b.vid === 'dQw4w9WgXcQ').length, document.querySelector('#cstage').classList.contains('vbx-on'), sessionStorage.getItem('vbox.share')]")
    check('공유로 열면 — 그 함(마지막 함)의 상자에 담김 · 주소창의 공유 글은 지움(#b=열쇠만) · 상자가 열림', st == [K, '', '#b=' + K, 1, True, None], st)
    check('알림 ‘영상 1개를 상자에 담았어요’ · 새 줄 반짝', any('영상 1개를 상자에 담았어요' in t for t in toasts()) and W("!!document.querySelector('#vbx .vbx-r.vb-fflash')"), toasts())
    page.wait_for_timeout(1600)
    tt = W("(Object.values(S.box).find(b => b.vid === 'dQw4w9WgXcQ') || {}).title")
    check('제목은 유튜브에 물어 채움(공유 글의 제목 → 진짜 제목)', tt == 'Rick Astley - Never Gonna Give You Up', tt)
    page.reload(); page.wait_for_timeout(1500)
    check('새로고침해도 두 번 담기지 않음', W("Object.values(S.box).filter(b => b.vid === 'dQw4w9WgXcQ').length") == 1 and not any('담았어요' in t for t in toasts()), toasts())

    # ③ 아이폰 단축어 — #b=열쇠&add=…
    fresh_go(BASE + '#b=' + K + '&add=' + quote('https://youtu.be/kJQP7kiw5Fk', safe=''))
    check('단축어 주소(인코딩한 것)로 새로 열면 담김 · 주소는 #b=열쇠만', 'kJQP7kiw5Fk' in boxvids() and W("location.hash") == '#b=' + K, [boxvids(), W("location.hash")])
    W("window.__mark = 1")
    W("location.hash = '#b=" + K + "&add=https://www.youtube.com/watch?v=pl000000001&t=30s'"); page.wait_for_timeout(900)
    st = W("[window.__mark, location.hash, Object.values(S.box).filter(b => b.vid === 'pl000000001').map(b => b.url)]")
    check('이미 열린 창에 단축어가 열면(인코딩 안 한 것 · &t= 붙음) — 새로고침 없이 담김 · 시각도 그대로', st == [1, '#b=' + K, ['https://www.youtube.com/watch?v=pl000000001&t=30s']], st)
    W("location.hash = '#add=' + encodeURIComponent('https://youtube.com/shorts/pl000000002')"); page.wait_for_timeout(900)
    st = W("[window.__mark, location.hash, Object.values(S.box).filter(b => b.vid === 'pl000000002').length]")
    check('#add=만 있어도(열쇠 없이) 이 함에 · 주소에 열쇠를 남김', st == [1, '#b=' + K, 1], st)

    # ④ 이미 있는 영상 · 유튜브가 아닌 주소 · 재생목록
    n0 = len(boxvids())
    fresh_go(BASE + '?sx=' + quote('https://youtu.be/aBcDeFgHiJk'))
    check('판에 이미 있는 영상 — 다시 담지 않음 · ‘이미 있는 영상이에요’', len(boxvids()) == n0 and any('이미 있는 영상' in t for t in toasts()), toasts())
    fresh_go(BASE + '?st=' + quote('좋은 기사') + '&su=' + quote('https://example.com/news/1'))
    check('유튜브가 아닌 주소 — 담지 않고 알림만(★가) · 주소창 정리', len(boxvids()) == n0 and any('유튜브 영상이 아니에요' in t for t in toasts()) and W("location.search") == '', [toasts(), W("location.search")])
    fresh_go(BASE + '?su=' + quote('https://www.youtube.com/playlist?list=PLtest00000000000000000000000000'), 2600)
    check('재생목록을 공유하면 펼쳐 담음(이미 있는 것은 건너뜀)', 'pl000000003' in boxvids() and boxvids().count('pl000000001') == 1, boxvids())

    # ⑤ 이 기기에서 처음 연 영상함(새 함)
    W("localStorage.removeItem('vbox.box')")
    fresh_go(BASE + '?sx=' + quote('새 함에서 받은 영상 https://youtu.be/zzzzzzzzzz1'))
    st = W("[!!document.querySelector('.dlg.vb-shq'), (document.querySelector('.dlg.vb-shq .vb-shwhat') || {}).textContent, FB.fresh, FB.boxId !== '" + K + "', Object.values(S.box).some(b => b.vid === 'zzzzzzzzzz1')]")
    check('새 함에서 받은 공유 — ‘어느 영상함에 담을까요?’ 창(담을 것 보임) · 아직 담지 않음', st == [True, '새 함에서 받은 영상', True, True, False], st)
    check('새 함 알림(‘새 영상함을 열었어요’)은 띄우지 않음 — 창이 대신', not any('새 영상함을 열었어요' in t for t in toasts()), toasts())
    page.fill('.dlg.vb-shq #f-link', 'https://example.com/없는주소'); page.click('.dlg.vb-shq .dlg-ft .primary'); page.wait_for_timeout(500)
    check('링크가 아니면 알림 · 다시 묻기', W("!!document.querySelector('.dlg.vb-shq')") and any('영상함 링크가 아니에요' in t for t in toasts()), toasts())
    page.fill('.dlg.vb-shq #f-link', 'https://2vvena-source.github.io/yeongsangham/#b=' + K); page.click('.dlg.vb-shq .dlg-ft .primary')
    page.wait_for_timeout(2200)
    st = W("[FB.boxId, location.hash, localStorage.getItem('vbox.box'), Object.values(S.box).filter(b => b.vid === 'zzzzzzzzzz1').length, sessionStorage.getItem('vbox.share'), !!document.querySelector('.dlg.vb-shq')]")
    check('쓰던 함 링크를 붙여넣으면 그 함으로 옮겨 가(새로고침) 그 상자에 담음', st == [K, '#b=' + K, K, 1, None, False], st)
    W("localStorage.removeItem('vbox.box')")
    fresh_go(BASE + '?sx=' + quote('https://youtu.be/zzzzzzzzzz2'))
    nb = W("FB.boxId")
    page.click('.dlg.vb-shq .dlg-ft button:has-text("이 새 영상함에 담기")'); page.wait_for_timeout(700)
    st = W("[FB.boxId, Object.values(S.box).filter(b => b.vid === 'zzzzzzzzzz2').length, !!document.querySelector('.dlg.vb-shq'), sessionStorage.getItem('vbox.share')]")
    check('‘이 새 영상함에 담기’ — 이 새 함의 상자에', st == [nb, 1, False, None] and nb != K, st)
    W("localStorage.removeItem('vbox.box')")
    fresh_go(BASE + '?sx=' + quote('https://youtu.be/zzzzzzzzzz3'))
    page.click('.dlg.vb-shq .dlg-x'); page.wait_for_timeout(500)
    check('창을 닫으면 담지 않음(‘담지 않았어요’)', not W("Object.values(S.box).some(b => b.vid === 'zzzzzzzzzz3')") and any('담지 않았어요' in t for t in toasts()) and W("sessionStorage.getItem('vbox.share')") is None, toasts())

    W("localStorage.removeItem('vbox.box')")
    fresh_go(BASE + '?sx=' + quote('https://youtu.be/zzzzzzzzzz7'))
    st0 = W("[!!document.querySelector('.dlg.vb-shq'), sessionStorage.getItem('vbox.share')]")
    page.reload(); page.wait_for_timeout(1700)
    st = W("[!!document.querySelector('.dlg.vb-shq'), Object.values(S.box).some(b => b.vid === 'zzzzzzzzzz7'), sessionStorage.getItem('vbox.share')]")
    check('묻는 창에 답 없이 떠나면(새로고침) — 새 함에 저절로 담기지 않음 · 남은 것 없음', st0 == [True, None] and st == [False, False, None], [st0, st])

    # 다른 함 링크 + add= (이미 열린 창) → 그 함으로 옮겨 가서 담기
    fresh_go(BASE + '#b=' + K, 1500)
    K2 = 'zzOtherBox' + 'x' * 14
    W("location.hash = '#b=" + K2 + "&add=' + encodeURIComponent('https://youtu.be/zzzzzzzzzz4')"); page.wait_for_timeout(2400)
    st = W("[FB.boxId, location.hash, Object.values(S.box).filter(b => b.vid === 'zzzzzzzzzz4').length]")
    check('다른 함 열쇠 + add= — 그 함으로 옮겨 간 뒤 담김', st == [K2, '#b=' + K2, 1], st)
    fresh_go(BASE + '#b=' + K, 1500)

    # ⑥ 톱니 › 폰에서 바로 담기
    page.click('#gear'); page.wait_for_timeout(300)
    items = W("[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim())")
    check('톱니 메뉴 — ‘이 영상함 링크 복사’ 바로 아래 ‘폰에서 바로 담기 — 유튜브 공유’', any(t.startswith('폰에서 바로 담기') for t in items) and [i for i, t in enumerate(items) if t.startswith('이 영상함 링크 복사')][0] + 1 == [i for i, t in enumerate(items) if t.startswith('폰에서 바로 담기')][0], items)
    page.click('body > .menu button:has-text("폰에서 바로 담기")'); page.wait_for_timeout(500)
    seg = lambda: W("[...document.querySelectorAll('.dlg.vb-shd .vb-shseg button')].map(b => [b.textContent, b.classList.contains('on')])")
    vis = lambda: W("[...document.querySelectorAll('.dlg.vb-shd .vb-shos')].filter(s => !s.hidden).map(s => s.dataset.os)")
    check('만드는 법 창 — 칩 둘(PC는 안드로이드 먼저) · 안드로이드 단계 셋', seg() == [['안드로이드', True], ['아이폰 · 아이패드', False]] and vis() == ['and'] and W("document.querySelectorAll('.dlg.vb-shd .vb-shos[data-os=\"and\"] li').length") == 3, [seg(), vis()])
    page.click('.dlg.vb-shd .vb-shseg button[data-os="ios"]'); page.wait_for_timeout(200)
    addr = W("document.querySelector('.dlg.vb-shd .vb-shaddr textarea').value")
    check('아이폰 칩 — 단축어 단계 넷 · 넣을 주소 = 이 함 링크 + &add=', vis() == ['ios'] and W("document.querySelectorAll('.dlg.vb-shd .vb-shos[data-os=\"ios\"] li').length") == 4 and addr == W("FB.link()") + '&add=' and addr.endswith('#b=' + K + '&add='), addr)
    page.click('.dlg.vb-shd [data-copy]'); page.wait_for_timeout(300)
    check('‘주소 복사’ — 그 주소가 복사됨 · 알림', W("window.__clip.slice()") == [addr] and any('주소를 복사했어요' in t for t in toasts()), [W("window.__clip.slice()"), toasts()[-1:]])
    page.click('.dlg.vb-shd .dlg-ft .primary'); page.wait_for_timeout(300)
    check('닫기', not W("!!document.querySelector('.dlg.vb-shd')"))
    # 복사한 주소 그대로 단축어가 연 것처럼(끝에 유튜브 주소를 붙여) — 담김
    fresh_go(addr + 'https://youtu.be/zzzzzzzzzz5?si=Q')
    check('복사한 주소 + 공유한 유튜브 주소로 열면 담김', 'zzzzzzzzzz5' in boxvids() and W("location.hash") == '#b=' + K, [boxvids(), W("location.hash")])
    check('오류 없음(PC)', not [e for e in errs if 'favicon' not in e], errs)

    # 폰(아이폰 폭 · 손가락) — 공유로 열면 상자 · 만드는 법 창은 아이폰 칩이 먼저 · 화면 밖으로 넘치지 않음
    ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=IOS_UA)
    install_routes(ctx2); ctx2.add_init_script(TOASTS); ctx2.add_init_script(CLIP)
    p2 = ctx2.new_page(); e2 = []
    p2.on('console', lambda m: e2.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None); p2.on('pageerror', lambda e: e2.append('pageerror: ' + str(e)))
    p2.goto(BASE + '#b=' + K); p2.wait_for_timeout(1500)
    p2.goto('about:blank'); p2.goto(BASE + '#b=' + K + '&add=' + quote('https://youtu.be/zzzzzzzzzz6', safe='')); p2.wait_for_timeout(1100)
    st = p2.evaluate("[Object.values(S.box).some(b => b.vid === 'zzzzzzzzzz6'), document.querySelector('#cstage').classList.contains('vbx-on'), (() => { const r = document.querySelector('#vbx .vbx-r.vb-fflash'); if (!r) return false; const q = r.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; })()]")
    check('폰 — 단축어로 열면 상자에 담기고 · 상자가 열리고 · 새 줄이 보임', st == [True, True, True], st)
    p2.evaluate("(() => { Share.setup(); })()"); p2.wait_for_timeout(500)
    st = p2.evaluate("[[...document.querySelectorAll('.dlg.vb-shd .vb-shseg button')].map(b => b.classList.contains('on')), (() => { const d = document.querySelector('.dlg.vb-shd').getBoundingClientRect(); return d.left >= 0 && d.right <= innerWidth && d.top >= 0 && d.bottom <= innerHeight; })(), document.activeElement.tagName]")
    check('폰 — 만드는 법 창은 아이폰 칩이 먼저 · 화면 안 · 자판이 튀어나오지 않음(칸에 초점 없음)', st[0] == [False, True] and st[1] and st[2] not in ('INPUT', 'TEXTAREA'), st)
    sw = p2.evaluate("(() => { const b = document.querySelector('.dlg.vb-shd .dlg-b'); return [b.scrollWidth <= b.clientWidth + 1, getComputedStyle(b).scrollbarWidth]; })()")
    check('폰 — 옆으로 넘치지 않음 · 스크롤 막대 없음', sw == [True, 'none'], sw)
    check('오류 없음(폰)', not [e for e in e2 if 'favicon' not in e], e2)
    ctx2.close()
    b.close(); srv.shutdown(); srv.server_close()
print('ALL PASS' if ok else 'SOME FAILED')
