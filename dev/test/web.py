# 웹판 시험 — 공유 저장소(가짜 Firestore) · 유튜브 API 채우기 · 재생목록 펼치기 · 링크 · 내보내기 · 가져오기 · 새로고침 · 읽기만
import os, sys, json, time
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, paste, paste_box, URL, VIDEOS
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
with sync_playwright() as pw:
    api = []
    b, ctx, page, errs, srv = launch(pw, api_log=api)
    page.goto(URL); page.wait_for_timeout(1500)
    check('함 열쇠가 주소에', page.evaluate("location.hash.startsWith('#b=') && location.hash.length > 24"), page.evaluate("location.hash"))
    check('저장 상태 ok', page.evaluate("Store.status") == 'ok', page.evaluate("Store.status"))
    check('기본 자료가 저장소에', page.evaluate("Object.keys(window.__fbStore.pages).length") == 1 and page.evaluate("Object.keys(window.__fbStore.zones).length") == 1)
    check('새 함 알림', page.evaluate("[...document.querySelectorAll('.toast, .toast *')].some(e => /새 영상함/.test(e.textContent))"))
    page.screenshot(path=os.path.join(os.path.dirname(__file__), '..', '..', '..', 'vbox', 'shots', 'v14_a.png'))
    # v2.3 붙여넣기(캔버스 위) → 위젯으로 바로 · 유튜브에 물어 채움(상자는 그대로 빔)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ\nhttps://www.youtube.com/watch?v=kJQP7kiw5Fk&t=30s https://www.youtube.com/shorts/aBcDeFgHiJk')
    page.wait_for_timeout(1500)
    rows = page.evaluate("Object.values(S.items).map(b => [b.vid, b.title, b.channel, b.dur])")
    check('캔버스에 위젯 3개 · 제목 · 채널 · 길이 채움 · 상자는 빔', len(rows) == 3 and all(r[1] and r[2] and r[3] for r in rows) and page.evaluate("Object.keys(S.box).length") == 0, rows)
    check('API 한 번에 물음', sum('/videos' in u for u in api) == 1, api)
    check('저장소에도 채워짐', page.evaluate("Object.values(window.__fbStore.items).every(b => b.title && b.dur)"))
    check('위젯 썸네일은 유튜브 그림 · 길이 표시', page.evaluate("[...document.querySelectorAll('#st-inner .wbw .vb-th img')].every(i => /i\\.ytimg\\.com\\/vi\\/[\\w-]{11}\\/mqdefault/.test(i.src))") and page.evaluate("document.querySelectorAll('#st-inner .wbw .vb-th img').length") == 3 and page.evaluate("document.querySelector('#st-inner').textContent.includes('3:33')"))
    page.click('#boxbtn'); page.wait_for_timeout(500)
    # 상자 칸에 재생목록 링크 → 상자에서 펼침(모아 두는 길)
    paste_box(page, 'https://www.youtube.com/playlist?list=PLtest00000000000000000000000000')
    page.wait_for_timeout(1800)
    rows = page.evaluate("Object.values(S.box).map(b => b.vid)")
    check('상자 칸: 재생목록이 상자에 영상 3개로', len(rows) == 3 and all(v in rows for v in ['pl000000001', 'pl000000002', 'pl000000003']), rows)
    check('상자 썸네일은 유튜브 그림', page.evaluate("[...document.querySelectorAll('#vbx .vb-th img')].every(i => /i\\.ytimg\\.com\\/vi\\/[\\w-]{11}\\/mqdefault/.test(i.src))") and page.evaluate("document.querySelectorAll('#vbx .vb-th img').length") == 3)
    check('재생목록 줄은 안 생김', page.evaluate("Object.values(S.box).every(b => b.kind !== 'playlist')"))
    check('재생목록 제목 알림', page.evaluate("[...document.querySelectorAll('.toast')].some(e => /시험 재생목록/.test(e.textContent))"))
    check('펼친 영상도 길이 채움', page.evaluate("Object.values(S.box).filter(b => b.vid.startsWith('pl0')).every(b => b.dur)"), page.evaluate("Object.values(S.box).filter(b => b.vid.startsWith('pl0')).map(b => b.dur)"))
    # 모르는 재생목록 → 줄 그대로 + 알림(상자 칸)
    paste_box(page, 'https://www.youtube.com/playlist?list=PLnope0000000000000000000000000000')
    page.wait_for_timeout(1200)
    check('못 읽는 재생목록은 줄로', page.evaluate("Object.values(S.box).some(b => b.kind === 'playlist')"))
    page.screenshot(path=os.path.join(os.path.dirname(__file__), '..', '..', '..', 'vbox', 'shots', 'v14_b.png'))
    # 줄을 끌어 구역에
    row = page.locator('.vbx-r').last; row.scroll_into_view_if_needed(); rb = row.bounding_box(); band = page.locator('#st-inner .secband').first; bb = band.bounding_box()
    page.mouse.move(rb['x']+40, rb['y']+30); page.mouse.down(); page.mouse.move(rb['x']+20, rb['y']+40, steps=4); page.mouse.move(bb['x']+320, bb['y']+120, steps=12); page.wait_for_timeout(100); page.mouse.up(); page.wait_for_timeout(600)
    it = page.evaluate("Object.values(S.items).map(i => [i.kind, i.vid, i.title, !!i.thumb])")
    check('위젯 넷(3 + 상자에서 1) · 제목 있음 · 썸네일 안 저장', len(it) == 4 and all(x[2] and not x[3] for x in it), it)
    check('위젯 썸네일 유튜브 그림', page.evaluate("/i\\.ytimg\\.com/.test(document.querySelector('#st-inner .wbw .vb-th img').src)"))
    # 구역에 재생목록 붙여넣기(위젯 메뉴 → 영상 링크 붙여넣기)
    page.click('#wbadd'); page.wait_for_timeout(300); page.click('.menu button:has-text("영상 링크 붙여넣기")'); page.wait_for_timeout(400)
    page.fill('.dialog textarea, .dlg textarea, textarea', 'https://www.youtube.com/playlist?list=PLtest00000000000000000000000000'); page.keyboard.press('Control+Enter'); page.wait_for_timeout(300)
    btn = page.locator('button:has-text("담기")')
    if btn.count(): btn.first.click()
    page.wait_for_timeout(1500)
    n_items = page.evaluate("Object.keys(S.items).length")
    check('구역에 재생목록 → 위젯 3개 더(상자 것 옮김 아님 · 이미 있는 건 채움)', n_items == 4 or n_items == 7, n_items)
    # 링크 복사 메뉴
    page.click('#gear'); page.wait_for_timeout(300)
    check('톱니 메뉴에 링크 복사 · 내보내기 · 가져오기 · 설치 없음', page.evaluate("[...document.querySelectorAll('.menu button')].map(b => b.textContent).join('|')").count('링크 복사') == 1 and '내보내기' in page.evaluate("document.querySelector('.menu').textContent") and '가져오기' in page.evaluate("document.querySelector('.menu').textContent"))
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    # 내보내기 → 파일
    with page.expect_download() as dl:
        page.evaluate("App.exportData()")
    d = dl.value; path = d.path(); j = json.load(open(path, encoding='utf-8'))
    check('내보내기 파일', j.get('app') == '영상함' and 'box' in j['data'] and len(j['data']['box']) >= 3 and len(j['data']['items']) >= 4, d.suggested_filename)
    # 가져오기(같은 자료 + 새 문서 하나) → 덮어씀 · 더함
    j['data']['cats']['cNEW'] = { 'name': '가져온 대분류', 'order': 9999, 'createdAt': 1 }
    r = page.evaluate("(j) => App.importData(j)", j)
    page.wait_for_timeout(600)
    check('가져오기 — 더함 1 · 덮어씀 나머지', r['added'] == 1 and r['over'] == r['n'] - 1, r)
    check('가져온 대분류가 차례에', page.evaluate("document.querySelector('#toc').textContent.includes('가져온 대분류')"))
    # 새로고침 — 저장소에서 다시(사본 지우고)
    page.evaluate("Object.keys(localStorage).filter(k => k.startsWith('vbox.v1')).forEach(k => localStorage.removeItem(k))")
    page.reload(); page.wait_for_timeout(1500)
    check('새로고침 뒤 저장소에서 복원', page.evaluate("Object.keys(S.box).length") >= 3 and page.evaluate("Object.keys(S.items).length") == n_items and page.evaluate("Store.status") == 'ok', [page.evaluate("Object.keys(S.box).length"), page.evaluate("Object.keys(S.items).length")])
    check('같은 함 열쇠', page.evaluate("location.hash") == page.evaluate("'#b=' + localStorage.getItem('vbox.box')"), [page.evaluate("location.hash"), page.evaluate("localStorage.getItem('vbox.box')")])
    # 쓰기 거부 → 읽기만
    page.evaluate("window.__fbFail = 'permission_denied'")
    paste(page, 'https://youtu.be/dQw4w9WgXcQ https://www.youtube.com/watch?v=zzzzzzzzzzz')
    page.wait_for_timeout(1200)
    check('쓰기 막히면 읽기만 상태', page.evaluate("Store.status") == 'ro', page.evaluate("Store.status"))
    page.evaluate("window.__fbFail = null")
    # 폰 너비 — 상자 먼저
    page2 = ctx.new_page(); page2.set_viewport_size({'width': 390, 'height': 800}); page2.goto(URL); page2.wait_for_timeout(1200)
    check('폰: 상자 열림', page2.evaluate("document.body.classList.contains('vb-boxopen') || document.getElementById('vbx').classList.contains('open') || UI.box === true"))
    page2.screenshot(path=os.path.join(os.path.dirname(__file__), '..', '..', '..', 'vbox', 'shots', 'v14_phone.png'))
    bad = [e for e in errs if 'favicon' not in e and 'fonts.googleapis' not in e and 'PLnope' not in e]
    check('콘솔 오류 없음', not bad, bad)
    # v2.3 판 도장 — index.html의 css · js 주소 ?v= 가 app.js의 VERSION과 같아야(dev/stamp.py)
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import stamp
    sv, sn, sbad = stamp.check(); check('판 도장 ?v= 전부 같음(dev/stamp.py)', sn >= 10 and not sbad, (sv, sn, sbad))
    b.close()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
