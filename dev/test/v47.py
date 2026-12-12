# v4.7 시험 — 폰에서 바로 담기(작가가 고른 추천 ★3 · share.js) + 위젯 안쪽 우클릭(작가 12/10 12:54)
#   ① manifest share_target(GET ./?st=제목&sx=글&su=주소) — 안드로이드 크롬에서 설치한 앱이 유튜브 ‘공유’ 목록에 ‘영상함’
#   ② 공유로 열리면(?st · sx · su) 저장소를 다 읽은 뒤 상자에 담고 · 상자를 열고 새 줄 반짝 · 알림 · 주소창의 공유 글은 지움(새로고침해도 두 번 담기지 않음)
#   ③ 아이폰 단축어 #b=열쇠&add=<공유한 것>(인코딩한 것 · 안 한 것 · &t= 붙은 것) — 새로 열 때 · 이미 열린 창(hashchange) · #add=만 있어도 · 다른 함이면 옮겨 가서
#   ④ 이미 있는 영상 · 재생목록(펼침) · 유튜브가 아닌 주소 = 스크랩존에 링크 위젯(작가 답 ‘나’ — 마지막에 본 스크랩존 자리 · 가서 보기 · 되돌리기 · 이미 있는 링크 · 링크 없는 글)
#   ⑤ 이 기기에서 처음 연 영상함(새 함)이면 ‘어느 영상함에 담을까요?’ — 큰 줄 둘(쓰던 영상함 · 새 영상함) · 링크 살피기 · 붙여넣기 단추 · 옮겨 가 담기 · 닫으면 안 담음
#   ⑥ 톱니 › ‘폰에서 바로 담기’ — PC는 QR(이 함 링크 + &setup=1) 장부터 · 한 장에 한 걸음(그림 + 한 문장) · 칩(안드로이드 넷 · 아이폰 여덟) · ← → · Enter · 주소 복사
#   ⑦ QR · 보낸 링크(#b=열쇠&setup=1)로 열면 그 폰에 맞는 걸음이 저절로(주소에서 표는 지움 · 새로고침하면 다시 안 뜸) · 설치 단추(브라우저가 설치할 수 있다고 알릴 때)
#   ⑧ 위젯 안쪽 우클릭 — 글 위젯 · 문서 위젯의 글 위에서도 머리줄과 같은 메뉴(쓰는 중은 편집기 · 브라우저 몫)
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
CLIP = """window.__clip = []; window.__clipText = ''; try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: t => { window.__clip.push(t); return Promise.resolve(); }, readText: () => Promise.resolve(window.__clipText || '') } }); } catch (e) { /* */ }"""
IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'
AND_UA = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
SAM_UA = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36'
PROMPT = """(() => { const ev = new Event('beforeinstallprompt'); ev.prompt = () => { window.__prompted = (window.__prompted || 0) + 1; }; ev.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(ev); })()"""

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1000, scale=1)
    ctx.add_init_script(TOASTS); ctx.add_init_script(CLIP)
    W = page.evaluate
    BASE = URL   # http://127.0.0.1:PORT/index.html
    toasts = lambda: W("window.__toasts.slice()")
    boxvids = lambda: W("Object.values(S.box).map(b => b.vid).sort()")
    links = lambda: W("Object.values(S.items).filter(i => i.kind === 'link').map(i => [i.url, i.title, M.itemSpace(i), (S.pages[(S.tabs[(S.zones[i.zone] || {}).tab] || {}).page] || {}).name, (S.tabs[(S.zones[i.zone] || {}).tab] || {}).name])")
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

    # ④ 이미 있는 영상 · 재생목록 · 유튜브가 아닌 주소(스크랩존에 링크로 — 작가 답 ‘나’)
    n0 = len(boxvids())
    fresh_go(BASE + '?sx=' + quote('https://youtu.be/aBcDeFgHiJk'))
    check('판에 이미 있는 영상 — 다시 담지 않음 · 알림에 그 자리(v4.12.1 ‘이미 …에 있어요’ + 가서 보기 · 그래도 넣기)', len(boxvids()) == n0 and any(t.startswith('이미 ') and '에 있어요' in t for t in toasts()), toasts())
    fresh_go(BASE + '?su=' + quote('https://www.youtube.com/playlist?list=PLtest00000000000000000000000000'), 2600)
    check('재생목록을 공유하면 펼쳐 담음(이미 있는 것은 건너뜀)', 'pl000000003' in boxvids() and boxvids().count('pl000000001') == 1, boxvids())
    n0 = len(boxvids())
    fresh_go(BASE + '?st=' + quote('좋은 기사') + '&su=' + quote('https://example.com/news/1'))
    st = [links(), W("M.space()"), W("location.search"), len(boxvids()) == n0]
    check('유튜브가 아닌 주소 — 스크랩존 ‘열어 둔 창’(처음이면 만듦)에 링크 위젯으로 · 제목 = 공유 제목 · 상자는 그대로 · 보던 곳(영상함) 그대로 · 주소창 정리', st == [[['https://example.com/news/1', '좋은 기사', 'scrap', '열어 둔 창', '기본']], 'video', '', True], st)
    check('알림 ‘링크를 스크랩존 ‘열어 둔 창’에 놓았어요’ + 가서 보기 · 되돌리기', any('링크를 스크랩존 ‘열어 둔 창’에 놓았어요' in t for t in toasts()) and W("[...document.querySelectorAll('#toast.on .tact')].map(b => b.textContent)") == ['가서 보기', '되돌리기'], [toasts(), W("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent)")])
    page.click('#toast .tact:has-text("가서 보기")'); page.wait_for_timeout(600)
    st = W("(() => { const w = Object.values(S.items).find(i => i.kind === 'link'); const e = Canvas.elOf(w.id); return [M.space(), (S.pages[UI.page] || {}).name, !!e, e ? e.classList.contains('sel') || Canvas.V.sel === w.id : false]; })()")
    check('‘가서 보기’ — 스크랩존의 그 소분류로 가서 그 링크 위젯을 고름', st == ['scrap', '열어 둔 창', True, True], st)
    W("App.setSpace('video')"); page.wait_for_timeout(300)
    fresh_go(BASE + '?st=' + quote('좋은 기사') + '&sx=' + quote('https://example.com/news/1'))
    check('이미 스크랩존에 있는 링크 — 다시 놓지 않음 · ‘이미 스크랩존에 있는 링크예요’', len(links()) == 1 and any('이미 스크랩존에 있는 링크예요' in t for t in toasts()), toasts())
    fresh_go(BASE + '?sx=' + quote('둘째 기사\nhttps://example.com/news/2'))
    check('글 속 주소 · 윗줄이 제목', sorted(links())[1][:3] == ['https://example.com/news/2', '둘째 기사', 'scrap'], links())
    page.click('#toast .tact:has-text("되돌리기")'); page.wait_for_timeout(400)
    check('‘되돌리기’ — 놓은 링크가 없어짐', len(links()) == 1, links())
    # 마지막에 본 스크랩존 자리(둘째 탭)에
    W("App.setSpace('scrap')"); page.wait_for_timeout(300)
    W("(() => { const p = Canvas.curPage(); const t = uid('t'), z = uid('z'); tx(null, put => { put('tabs', t, { page: p.id, name: '읽을 것', order: 2048, createdAt: Date.now() }); put('zones', z, { tab: t, name: '기본', order: 1024, createdAt: Date.now() }); }, { quiet: true }); Canvas.pickTab(t); })()"); page.wait_for_timeout(300)
    W("App.setSpace('video')"); page.wait_for_timeout(300)
    fresh_go(BASE + '#b=' + K + '&add=' + quote('https://example.org/read/3', safe=''))
    st = [l for l in links() if l[0] == 'https://example.org/read/3']
    check('마지막에 본 스크랩존 탭(‘읽을 것’)의 구역에 놓임 · 알림에 ‘열어 둔 창 › 읽을 것’(단축어 주소로도)', st == [['https://example.org/read/3', '', 'scrap', '열어 둔 창', '읽을 것']] and any('‘열어 둔 창 › 읽을 것’에 놓았어요' in t for t in toasts()), [st, toasts()])
    n0 = len(boxvids()); nl = len(links())
    fresh_go(BASE + '?sx=' + quote('https://youtu.be/zzzzzzzzzz9 그리고 https://example.com/both'))
    check('유튜브와 다른 주소가 함께 오면 — 영상만 상자에(전과 같음)', 'zzzzzzzzzz9' in boxvids() and len(links()) == nl, [boxvids(), links()])
    fresh_go(BASE + '?sx=' + quote('주소 없이 글만'))
    check('링크가 없는 글 — ‘담을 주소를 찾지 못했어요’', any('담을 주소를 찾지 못했어요' in t for t in toasts()) and len(links()) == nl, toasts())

    # ⑤ 이 기기에서 처음 연 영상함(새 함) — 어느 영상함에
    Q = '.dlg.vb-shq'
    qst = lambda: W("(() => { const d = document.querySelector('.dlg.vb-shq'); if (!d) return null; const vis = s => { const e = d.querySelector(s); return !!e && !e.hidden; }; return [vis('.vb-shq1'), vis('.vb-shq2'), [...d.querySelectorAll('.dlg-ft button')].filter(x => !x.hidden).map(x => x.textContent.trim())]; })()")
    W("localStorage.removeItem('vbox.box')")
    fresh_go(BASE + '?st=' + quote('새 함에서 받은 영상') + '&sx=' + quote('https://youtu.be/zzzzzzzzzz1'))
    st = W("[!!document.querySelector('.dlg.vb-shq'), (document.querySelector('.dlg.vb-shq .vb-shwt b') || {}).textContent, !!document.querySelector('.dlg.vb-shq .vb-shth img'), [...document.querySelectorAll('.dlg.vb-shq .vb-shopt b')].map(e => e.textContent), FB.fresh, FB.boxId !== '" + K + "', Object.values(S.box).some(b => b.vid === 'zzzzzzzzzz1')]")
    check('새 함에서 받은 공유 — ‘어느 영상함에 담을까요?’(담을 영상의 썸네일 · 제목) · 큰 줄 둘 · 아직 담지 않음', st == [True, '새 함에서 받은 영상', True, ['쓰던 영상함에 담기', '새 영상함에 담기'], True, True, False], st)
    check('처음 화면 — 고르는 줄만 · 아래는 ‘담지 않기’ 하나', qst() == [True, False, ['담지 않기']], qst())
    check('새 함 알림(‘새 영상함을 열었어요’)은 띄우지 않음 — 창이 대신', not any('새 영상함을 열었어요' in t for t in toasts()), toasts())
    page.click(Q + ' .vb-shopt[data-go="mine"]'); page.wait_for_timeout(300)
    check('‘쓰던 영상함에 담기’ → 링크 칸 + 붙여넣기 단추 · 아래는 뒤로 · 그 영상함에 담기', qst() == [False, True, ['뒤로', '그 영상함에 담기']] and W("!!document.querySelector('.dlg.vb-shq [data-paste]')"), qst())
    page.click(Q + ' [data-move]'); page.wait_for_timeout(300)
    st = W("[!!document.querySelector('.dlg.vb-shq'), document.querySelector('.dlg.vb-shq [data-hint]').classList.contains('vb-bad'), document.querySelector('.dlg.vb-shq [data-hint]').textContent]")
    check('빈 칸으로 누르면 — 창은 그대로 · 칸 아래 붉은 글', st[0] and st[1] and '링크를 붙여넣어 주세요' in st[2], st)
    page.fill(Q + ' #vb-shlink', 'https://example.com/없는주소')
    check('고쳐 치면 붉은 글이 걷힘', not W("document.querySelector('.dlg.vb-shq [data-hint]').classList.contains('vb-bad')"))
    page.press(Q + ' #vb-shlink', 'Enter'); page.wait_for_timeout(300)
    st = W("[!!document.querySelector('.dlg.vb-shq'), document.querySelector('.dlg.vb-shq [data-hint]').textContent]")
    check('영상함 링크가 아니면(Enter) — 창은 그대로 · ‘영상함 링크가 아니에요’', st[0] and '영상함 링크가 아니에요' in st[1], st)
    page.click(Q + ' .vb-shback'); page.wait_for_timeout(200)
    check('‘뒤로’ — 고르는 줄로', qst() == [True, False, ['담지 않기']], qst())
    page.click(Q + ' .vb-shopt[data-go="mine"]'); page.wait_for_timeout(200)
    page.fill(Q + ' #vb-shlink', 'https://2vvena-source.github.io/yeongsangham/#b=' + K); page.click(Q + ' [data-move]')
    page.wait_for_timeout(2200)
    st = W("[FB.boxId, location.hash, localStorage.getItem('vbox.box'), Object.values(S.box).filter(b => b.vid === 'zzzzzzzzzz1').length, sessionStorage.getItem('vbox.share'), !!document.querySelector('.dlg.vb-shq')]")
    check('쓰던 함 링크를 넣으면 그 함으로 옮겨 가(새로고침) 그 상자에 담음', st == [K, '#b=' + K, K, 1, None, False], st)
    W("localStorage.removeItem('vbox.box')")
    fresh_go(BASE + '?sx=' + quote('https://youtu.be/zzzzzzzzzz8'))
    page.click(Q + ' .vb-shopt[data-go="mine"]'); page.wait_for_timeout(200)
    W("window.__clipText = '영상함 https://2vvena-source.github.io/yeongsangham/#b=" + K + "'"); page.click(Q + ' [data-paste]'); page.wait_for_timeout(2300)
    st = W("[FB.boxId, Object.values(S.box).filter(b => b.vid === 'zzzzzzzzzz8').length, !!document.querySelector('.dlg.vb-shq')]")
    check('‘붙여넣기’ 단추 — 복사해 둔 링크를 읽어 바로 그 함으로 옮겨 가 담음', st == [K, 1, False], st)
    W("localStorage.removeItem('vbox.box')")
    fresh_go(BASE + '?sx=' + quote('https://youtu.be/zzzzzzzzzz2'))
    nb = W("FB.boxId")
    page.click(Q + ' .vb-shopt[data-go="here"]'); page.wait_for_timeout(700)
    st = W("[FB.boxId, Object.values(S.box).filter(b => b.vid === 'zzzzzzzzzz2').length, !!document.querySelector('.dlg.vb-shq'), sessionStorage.getItem('vbox.share')]")
    check('‘새 영상함에 담기’ — 이 새 함의 상자에', st == [nb, 1, False, None] and nb != K, st)
    W("localStorage.removeItem('vbox.box')")
    fresh_go(BASE + '?sx=' + quote('https://youtu.be/zzzzzzzzzz3'))
    page.click(Q + ' .dlg-x'); page.wait_for_timeout(500)
    check('창을 닫으면 담지 않음(‘담지 않았어요’)', not W("Object.values(S.box).some(b => b.vid === 'zzzzzzzzzz3')") and any('담지 않았어요' in t for t in toasts()) and W("sessionStorage.getItem('vbox.share')") is None, toasts())
    W("localStorage.removeItem('vbox.box')")
    fresh_go(BASE + '?sx=' + quote('https://youtu.be/zzzzzzzzzz7'))
    st0 = W("[!!document.querySelector('.dlg.vb-shq'), sessionStorage.getItem('vbox.share')]")
    page.reload(); page.wait_for_timeout(1700)
    st = W("[!!document.querySelector('.dlg.vb-shq'), Object.values(S.box).some(b => b.vid === 'zzzzzzzzzz7'), sessionStorage.getItem('vbox.share')]")
    check('묻는 창에 답 없이 떠나면(새로고침) — 새 함에 저절로 담기지 않음 · 남은 것 없음', st0 == [True, None] and st == [False, False, None], [st0, st])
    W("localStorage.removeItem('vbox.box')")
    fresh_go(BASE + '?st=' + quote('새 함에서 받은 기사') + '&su=' + quote('https://example.com/fresh/1'))
    st = W("[(document.querySelector('.dlg.vb-shq .vb-shwt b') || {}).textContent, (document.querySelector('.dlg.vb-shq .vb-shwt small') || {}).textContent, !!document.querySelector('.dlg.vb-shq .vb-shth img')]")
    page.keyboard.press('Enter'); page.wait_for_timeout(300); still = W("!!document.querySelector('.dlg.vb-shq')")
    page.focus(Q + ' .vb-shopt[data-go="here"]'); page.keyboard.press('Enter'); page.wait_for_timeout(700)
    check('키보드 — 창에서 그냥 Enter는 닫지 않음 · 줄에 초점을 두고 Enter = 그 줄', still and not W("!!document.querySelector('.dlg.vb-shq')"), still)
    check('새 함에서 받은 링크(유튜브 아님)도 같은 창(제목 · 사이트) → ‘새 영상함에’ = 스크랩존에 링크로', st == ['새 함에서 받은 기사', 'example.com', False] and [l[:3] for l in links() if l[0] == 'https://example.com/fresh/1'] == [['https://example.com/fresh/1', '새 함에서 받은 기사', 'scrap']], [st, links()])   # 시험용 가짜 저장소는 함을 가르지 않음

    # 다른 함 링크 + add= (이미 열린 창) → 그 함으로 옮겨 가서 담기
    fresh_go(BASE + '#b=' + K, 1500)
    K2 = 'zzOtherBox' + 'x' * 14
    W("location.hash = '#b=" + K2 + "&add=' + encodeURIComponent('https://youtu.be/zzzzzzzzzz4')"); page.wait_for_timeout(2400)
    st = W("[FB.boxId, location.hash, Object.values(S.box).filter(b => b.vid === 'zzzzzzzzzz4').length]")
    check('다른 함 열쇠 + add= — 그 함으로 옮겨 간 뒤 담김', st == [K2, '#b=' + K2, 1], st)
    fresh_go(BASE + '#b=' + K, 1500)

    # ⑥ 톱니 › 폰에서 바로 담기 — 이어 놓는 법(PC는 QR 장부터)
    D = '.dlg.vb-shd'
    wz = lambda p=page: p.evaluate("(() => { const d = document.querySelector('.dlg.vb-shd'); if (!d) return null; const g = d.querySelector('.vb-shpg'), seg = d.querySelector('.vb-shseg'), vis = s => { const e = d.querySelector(s); return !!e && !e.hidden; }; return { k: g.dataset.k, no: (g.querySelector('.vb-shno') || {}).textContent, t: (g.querySelector('h4') || {}).textContent, seg: seg.hidden ? null : [...seg.querySelectorAll('button')].filter(x => x.classList.contains('on')).map(x => x.dataset.os).join(), dots: d.querySelectorAll('.vb-shdots i').length, dot: [...d.querySelectorAll('.vb-shdots i')].findIndex(i => i.classList.contains('on')), prev: vis('.vb-shprev'), next: vis('.vb-shnext'), ok: vis('.dlg-ft .ibtn.primary:not(.vb-shnext)'), art: !!g.querySelector('.vb-shart svg') }; })()")
    page.click('#gear'); page.wait_for_timeout(300)
    items = W("[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim())")
    check('톱니 메뉴 — ‘이 영상함 링크 복사’ 바로 아래 ‘폰에서 바로 담기 — 유튜브 공유’', any(t.startswith('폰에서 바로 담기') for t in items) and [i for i, t in enumerate(items) if t.startswith('이 영상함 링크 복사')][0] + 1 == [i for i, t in enumerate(items) if t.startswith('폰에서 바로 담기')][0], items)
    page.click('body > .menu button:has-text("폰에서 바로 담기")'); page.wait_for_timeout(900)
    s0 = wz()
    check('PC — 첫 장은 QR(‘PC에서’ · 폰 칩 없음 · 점 다섯 = QR + 안드로이드 넷 · ‘다음’만)', s0 and [s0['k'], s0['no'], s0['seg'], s0['dots'], s0['dot'], s0['prev'], s0['next'], s0['ok']] == ['qr', 'PC에서', None, 5, 0, False, True, False], s0)
    qr = W("(() => { const s = document.querySelector('.dlg.vb-shd .vb-shqr svg'); if (!s) return null; const vb = s.getAttribute('viewBox').split(' ').map(Number); const r = s.querySelector('rect'), p = s.querySelector('path'); return [vb[2], r.getAttribute('fill'), p.getAttribute('fill'), (p.getAttribute('d').match(/M/g) || []).length, typeof qrcode]; })()")
    check('QR이 그려짐(작은 도서관은 이때 처음 불러옴 · 흰 바탕 · 검은 네모 · 둘레 여백 4칸)', qr is not None and qr[0] >= 21 + 8 and qr[1] == '#fff' and qr[2] == '#111' and qr[3] > 200 and qr[4] == 'function', qr)
    link = W("FB.link() + '&setup=1'")
    try:
        import cv2, numpy as np
        png = page.locator(D + ' .vb-shqr').screenshot(); img = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_COLOR)
        img = cv2.resize(img, None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST); got = cv2.QRCodeDetector().detectAndDecode(img)[0]
        if not got and hasattr(cv2, 'QRCodeDetectorAruco'): got = cv2.QRCodeDetectorAruco().detectAndDecode(img)[0]   # v4.11.3 OpenCV 5의 기본 읽개는 함 열쇠(QR 무늬)에 따라 못 읽는 그림이 있음 — 같은 그림을 Aruco 읽개는 읽음(12/11 확인)
        check('QR을 읽으면 이 함 링크 + &setup=1', got == link and link.endswith('#b=' + K + '&setup=1'), [got, link])
    except ImportError:
        print('SKIP QR 읽기(cv2 없음)')
    page.click(D + ' [data-copylink]'); page.wait_for_timeout(300)
    check('‘QR 대신 링크 복사’ — 같은 주소가 복사됨 · 알림', W("window.__clip.slice(-1)[0]") == link and any('링크를 복사했어요' in t for t in toasts()), [W("window.__clip.slice()"), toasts()[-1:]])
    page.click(D + ' .vb-shnext'); page.wait_for_timeout(250)
    s1 = wz()
    check('‘다음’ → 안드로이드 첫 걸음(1 / 4 · 칩 = 안드로이드 · 그림 한 장 · 이전 · 다음)', [s1['k'], s1['no'], s1['seg'], s1['dot'], s1['prev'], s1['next'], s1['ok'], s1['art']] == ['install', '1 / 4', 'and', 1, True, True, False, True], s1)
    check('PC에서는 설치 단추 없이 길만(⋮ → 홈 화면에 추가 → 설치)', not W("!!document.querySelector('.dlg.vb-shd [data-install]')") and '홈 화면에 추가' in W("document.querySelector('.dlg.vb-shd .vb-shtx p').textContent"))
    ks = [s1['k']]
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(150); ks.append(wz()['k'])
    page.keyboard.press('Enter'); page.wait_for_timeout(150); ks.append(wz()['k'])
    page.keyboard.press('ArrowLeft'); page.wait_for_timeout(150); ks.append(wz()['k'])
    check('→ · Enter = 다음 · ← = 이전(창은 닫히지 않음)', ks == ['install', 'ytshare', 'sheet', 'ytshare'], ks)
    page.click(D + ' .vb-shnext'); page.wait_for_timeout(120); page.click(D + ' .vb-shnext'); page.wait_for_timeout(150)
    s2 = wz()
    check('안드로이드 마지막 걸음(4 / 4 — 상자에 담김) · ‘다음’ 대신 ‘다 됐어요’', [s2['k'], s2['no'], s2['next'], s2['ok']] == ['done', '4 / 4', False, True] and W("document.querySelector('.dlg.vb-shd .dlg-ft .ibtn.primary:not(.vb-shnext)').textContent") == '다 됐어요', s2)
    page.click(D + ' .vb-shseg button[data-os="ios"]'); page.wait_for_timeout(250)
    s3 = wz(); addr = W("document.querySelector('.dlg.vb-shd .vb-shaddr textarea').value")
    check('아이폰 칩 — 첫 걸음 ‘주소 복사’(1 / 8 · 점 아홉) · 넣을 주소 = 이 함 링크 + &add=', [s3['k'], s3['no'], s3['seg'], s3['dots'], s3['dot']] == ['addr', '1 / 8', 'ios', 9, 1] and addr == W("FB.link()") + '&add=' and addr.endswith('#b=' + K + '&add='), [s3, addr])
    page.click(D + ' [data-copy]'); page.wait_for_timeout(300)
    check('‘주소 복사’ — 그 주소가 복사됨 · 알림', W("window.__clip.slice(-1)[0]") == addr and any('주소를 복사했어요' in t for t in toasts()), [W("window.__clip.slice()"), toasts()[-1:]])
    ks = []
    for _ in range(9):
        ks.append(wz()['k'])
        if not wz()['next']: break
        page.click(D + ' .vb-shnext'); page.wait_for_timeout(120)
    check('아이폰 걸음 여덟 — 주소 → ＋ → 이름 → 공유 시트 → URL 열기 → 주소 붙이기 → 공유 → 담김(걸음마다 그림)', ks == ['addr', 'iplus', 'iname', 'itoggle', 'iaction', 'iurl', 'ishare', 'done'], ks)
    page.click(D + ' .dlg-ft .ibtn.primary:not(.vb-shnext)'); page.wait_for_timeout(300)
    check('‘다 됐어요’ → 닫힘', not W("!!document.querySelector('.dlg.vb-shd')"))
    # 복사한 주소 그대로 단축어가 연 것처럼(끝에 유튜브 주소를 붙여) — 담김
    fresh_go(addr + 'https://youtu.be/zzzzzzzzzz5?si=Q')
    check('복사한 주소 + 공유한 유튜브 주소로 열면 담김', 'zzzzzzzzzz5' in boxvids() and W("location.hash") == '#b=' + K, [boxvids(), W("location.hash")])

    # ⑦ QR · 보낸 링크(#b=열쇠&setup=1)
    fresh_go(BASE + '#b=' + K + '&setup=1', 1900)
    s = wz()
    check('PC에서 그 링크로 열어도 이어 놓는 법이 뜸(QR 장) · 주소의 표는 지움', s and s['k'] == 'qr' and W("[location.hash, sessionStorage.getItem('vbox.setup')]") == ['#b=' + K, None], [s, W("location.hash")])
    page.reload(); page.wait_for_timeout(1600)
    check('새로고침하면 다시 뜨지 않음', wz() is None)
    W("location.hash = '#b=" + K + "&setup=1'"); page.wait_for_timeout(900)
    check('이미 열린 창에서 그 링크를 열어도(새로고침 없이) 뜸', wz() is not None and W("location.hash") == '#b=' + K, W("location.hash"))
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('오류 없음(PC)', not [e for e in errs if 'favicon' not in e], errs)

    def phone(ua, w=390, h=844):
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=ua)
        install_routes(c); c.add_init_script(TOASTS); c.add_init_script(CLIP)
        p = c.new_page(); e = []
        p.on('console', lambda m: e.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None); p.on('pageerror', lambda x: e.append('pageerror: ' + str(x)))
        return c, p, e
    FIT = "(() => { const d = document.querySelector('.dlg.vb-shd, .dlg.vb-shq'), r = d.getBoundingClientRect(), bb = d.querySelector('.dlg-b'); return [r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, bb.scrollWidth <= bb.clientWidth + 1, getComputedStyle(bb).scrollbarWidth, document.activeElement.tagName]; })()"

    # 안드로이드 폰(크롬) — QR로 열면 안드로이드 걸음이 저절로 · 설치 단추
    c2, p2, e2 = phone(AND_UA)
    p2.goto(BASE + '#b=' + K + '&setup=1'); p2.wait_for_timeout(2000)
    s = wz(p2)
    check('안드로이드 폰 — QR 링크로 열면 QR 장 없이 안드로이드 첫 걸음(1 / 4 · 점 넷) · 이 함이 열림', s and [s['k'], s['no'], s['seg'], s['dots'], s['prev']] == ['install', '1 / 4', 'and', 4, False] and p2.evaluate("[FB.boxId, location.hash]") == [K, '#b=' + K], [s, p2.evaluate("location.hash")])
    ft = p2.evaluate(FIT)
    check('폰 — 창이 화면 안 · 옆으로 넘치지 않음 · 스크롤 막대 없음 · 자판이 튀어나오지 않음', ft[0] and ft[1] and ft[2] == 'none' and ft[3] not in ('INPUT', 'TEXTAREA'), ft)
    check('설치할 수 있다는 알림 전에는 길만 · 크롬이면 ‘크롬에서 열어야’ 글 없음', not p2.evaluate("!!document.querySelector('.dlg.vb-shd [data-install]')") and not p2.evaluate("!!document.querySelector('.dlg.vb-shd .vb-warn')"))
    p2.evaluate(PROMPT); p2.wait_for_timeout(300)
    check('브라우저가 설치할 수 있다고 알리면 그 장에 ‘이 폰에 설치하기’ 단추가 생김', p2.evaluate("(document.querySelector('.dlg.vb-shd [data-install]') || {}).textContent") == '이 폰에 설치하기')
    hs = []
    hs.append(p2.evaluate("document.querySelector('.dlg.vb-shd').offsetHeight"))
    p2.click('.dlg.vb-shd [data-install]'); p2.wait_for_timeout(500)
    s = wz(p2)
    check('단추 → 설치 창을 띄우고 · 설치하면 알림 + 다음 걸음으로', p2.evaluate("window.__prompted") == 1 and s['k'] == 'ytshare' and any('설치했어요' in t for t in p2.evaluate("window.__toasts.slice()")), [s, p2.evaluate("window.__toasts.slice()")])
    for _ in range(3):
        hs.append(p2.evaluate("document.querySelector('.dlg.vb-shd').offsetHeight"))
        if wz(p2)['next']: p2.click('.dlg.vb-shd .vb-shnext'); p2.wait_for_timeout(150)
    check('걸음을 넘겨도 창 높이가 그대로(아래 단추 자리가 안 움직임 — 설치 단추가 있는 장만 조금 큼)', len(set(hs[1:])) == 1 and hs[0] >= hs[1], hs)
    check('오류 없음(안드로이드 폰)', not [x for x in e2 if 'favicon' not in x], e2)
    c2.close()
    # 삼성 인터넷 등 크롬이 아닌 안드로이드 브라우저 — ‘크롬에서 열어야’
    c2, p2, e2 = phone(SAM_UA)
    p2.goto(BASE + '#b=' + K); p2.wait_for_timeout(1500)
    p2.evaluate("(() => { Share.setup(); })()"); p2.wait_for_timeout(500)
    check('크롬이 아닌 안드로이드 브라우저 — 첫 걸음에 ‘크롬에서 열어야 공유 목록에 떠요’', '크롬' in (p2.evaluate("(document.querySelector('.dlg.vb-shd .vb-warn') || {}).textContent") or ''))
    c2.close()
    # 아이폰 — QR로 열면 아이폰 걸음 · 단축어 주소 · 단축어로 열면 상자
    c2, p2, e2 = phone(IOS_UA)
    p2.goto(BASE + '#b=' + K + '&setup=1'); p2.wait_for_timeout(2000)
    s = wz(p2)
    check('아이폰 — QR 링크로 열면 아이폰 첫 걸음(주소 복사 · 1 / 8 · 점 여덟)', s and [s['k'], s['no'], s['seg'], s['dots']] == ['addr', '1 / 8', 'ios', 8] and p2.evaluate("document.querySelector('.dlg.vb-shd .vb-shaddr textarea').value").endswith('#b=' + K + '&add='), s)
    ft = p2.evaluate(FIT)
    check('아이폰 — 창이 화면 안 · 옆으로 넘치지 않음 · 자판이 튀어나오지 않음', ft[0] and ft[1] and ft[2] == 'none' and ft[3] not in ('INPUT', 'TEXTAREA'), ft)
    fits = []
    for _ in range(8):
        fits.append(p2.evaluate(FIT)[:2])
        if not wz(p2)['next']: break
        p2.click('.dlg.vb-shd .vb-shnext'); p2.wait_for_timeout(120)
    check('아이폰 걸음 여덟 모두 화면 안', len(fits) == 8 and all(f == [True, True] for f in fits), fits)
    p2.keyboard.press('Escape'); p2.wait_for_timeout(300)
    p2.goto('about:blank'); p2.goto(BASE + '#b=' + K + '&add=' + quote('https://youtu.be/zzzzzzzzzz6', safe='')); p2.wait_for_timeout(1100)
    st = p2.evaluate("[Object.values(S.box).some(b => b.vid === 'zzzzzzzzzz6'), document.querySelector('#cstage').classList.contains('vbx-on'), (() => { const r = document.querySelector('#vbx .vbx-r.vb-fflash'); if (!r) return false; const q = r.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; })(), !!document.querySelector('.dlg.vb-shd')]")
    check('폰 — 단축어로 열면 상자에 담기고 · 상자가 열리고 · 새 줄이 보임(이어 놓는 법은 다시 안 뜸)', st == [True, True, True, False], st)
    check('오류 없음(아이폰)', not [x for x in e2 if 'favicon' not in x], e2)
    c2.close()
    # 작은 폰(360 × 640) — 새 함에서 받은 공유 묻는 창도 화면 안
    c2, p2, e2 = phone(AND_UA, 360, 640)
    p2.goto(BASE + '?st=' + quote('계약 결혼 3화 — 우산 장면') + '&sx=' + quote('https://youtu.be/dQw4w9WgXcQ')); p2.wait_for_timeout(1900)
    f1 = p2.evaluate(FIT); p2.click('.dlg.vb-shq .vb-shopt[data-go="mine"]'); p2.wait_for_timeout(300); f2 = p2.evaluate(FIT)
    check('작은 폰 — 묻는 창(두 화면 모두) 화면 안 · 옆으로 넘치지 않음 · 자판이 저절로 뜨지 않음', f1[0] and f1[1] and f2[0] and f2[1] and f2[3] != 'INPUT', [f1, f2])
    p2.keyboard.press('Escape'); p2.wait_for_timeout(200)
    p2.evaluate("(() => { Share.setup(); })()"); p2.wait_for_timeout(500)
    fits = []
    for _ in range(4):
        fits.append(p2.evaluate(FIT)[:2])
        if not wz(p2)['next']: break
        p2.click('.dlg.vb-shd .vb-shnext'); p2.wait_for_timeout(120)
    check('작은 폰 — 안드로이드 걸음 넷 모두 화면 안', len(fits) == 4 and all(f == [True, True] for f in fits), fits)
    check('오류 없음(작은 폰)', not [x for x in e2 if 'favicon' not in x], e2)
    c2.close()

    # ⑧ 위젯 안쪽 우클릭(작가 12/10 12:54 ‘글 위젯 내부도 우클릭으로 같은 메뉴’)
    fresh_go(BASE + '#b=' + K, 1500)
    W("UI.box = false; saveUI(); Box.open(false)")
    W(f"""(() => {{ tx(null, put => {{ put('items', 'wt1', {{ kind: 'text', zone: '{Z}', x: 360, y: 40, w: 320, h: 200, z: 5, hidden: false, name: '', body: '첫 줄\\n둘째 줄\\n셋째 줄', createdAt: 1 }}); }}, {{ quiet: true }}); App.render(); }})()""")
    page.wait_for_timeout(2200)
    menu = lambda: W("(() => { const m = document.querySelector('body > .menu'); return m ? [...m.querySelectorAll('.mh, button > span:first-of-type')].map(e => e.textContent.trim()) : null; })()")
    at = lambda sel, dx=12: W("(() => { const r = document.querySelector('" + sel + "').getBoundingClientRect(); return [r.left + Math.min(" + str(dx) + ", r.width / 2), r.top + r.height / 2]; })()")
    hd = at('#st-inner .wbw[data-wb="wt1"] .wbw-h', 40); page.mouse.click(hd[0], hd[1], button='right'); page.wait_for_timeout(300)
    mh = menu(); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    tx_ = at('#st-inner .wbw[data-wb="wt1"] .wbw-b .bt'); page.mouse.click(tx_[0], tx_[1], button='right'); page.wait_for_timeout(300)
    mb = menu()
    check('글 위젯 — 안쪽 글 위에서 우클릭해도 머리줄과 같은 메뉴(잘라내기 · 복사 · 이름 바꾸기 · 창으로 크게 쓰기 · 닫기 · 레이어 창에서 보기 · 다른 구역으로)', mb is not None and mb == mh and '창으로 크게 쓰기' in mb and W("Docs.textLive") is None, [mh, mb])
    page.click('body > .menu button:has-text("창으로 크게 쓰기")'); page.wait_for_timeout(1500)
    check('그 메뉴의 ‘창으로 크게 쓰기’ → 문서 창(위 줄에 ‘영상 시각’ 단추)', W("!!document.querySelector('.vb-doc [data-a=\"vtime\"]')"))
    W("Docs.close()"); page.wait_for_timeout(600)
    page.mouse.click(tx_[0], tx_[1]); page.wait_for_timeout(1200)
    live = W("Docs.textLive"); page.mouse.click(tx_[0] + 4, tx_[1], button='right'); page.wait_for_timeout(300)
    check('쓰는 중에는 위젯 메뉴가 뜨지 않음(편집기 · 브라우저 몫 — 작가 앱 작업대와 같게)', live == 'wt1' and menu() is None and W("Docs.textLive") == 'wt1', [live, menu()])
    page.mouse.click(1100, 800); page.wait_for_timeout(700)
    mm = at('#st-inner .wbw[data-wb="v1"] .vb-memo'); page.mouse.click(mm[0], mm[1], button='right'); page.wait_for_timeout(300)
    check('영상 위젯 메모 칸은 전과 같음(글 칸 — 위젯 메뉴 없음)', menu() is None, menu())
    page.keyboard.press('Escape'); page.mouse.click(1100, 800); page.wait_for_timeout(300)
    # 스크랩존 문서 위젯 미리보기 글 위
    W("App.setSpace('scrap')"); page.wait_for_timeout(400)
    W("Store.putBody('wd1', " + json.dumps({'blocks': [{'id': 'b0', 'type': 'p', 'runs': [{'t': '문서 첫 줄'}]}, {'id': 'b1', 'type': 'p', 'runs': [{'t': '문서 둘째 줄'}]}], 'chars': 12, 'at': 1}) + ")")
    W("(() => { const z = Canvas.curZone(); tx(null, put => put('items', 'wd1', { kind: 'doc', zone: z.id, x: 420, y: 60, w: 320, h: 240, z: 50, hidden: false, name: '설정 노트', prev: '설정 노트', chars: 12, at: 1, createdAt: Date.now() }), { quiet: true }); })()")
    W("App.render()"); page.wait_for_timeout(2400)
    dt = at('#st-inner .wbw[data-wb="wd1"] .wbw-b .bt'); page.mouse.click(dt[0], dt[1], button='right'); page.wait_for_timeout(300)
    md = menu()
    check('문서 위젯 — 미리보기 글 위에서 우클릭해도 위젯 메뉴(문서 창이 열리지 않음)', md is not None and md[0] == '설정 노트' and '잘라내기' in md and not W("Docs.isOpen()"), md)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('오류 없음(우클릭)', not [e for e in errs if 'favicon' not in e], errs)
    b.close(); srv.shutdown(); srv.server_close()
print('ALL PASS' if ok else 'SOME FAILED')
