# v2.6 시험 — 스크랩존(위 띠 둘째 탭 · 따로 쓰는 차례): 분야 바꾸기 · 기억 · 기본 소분류 · 새 소분류 창은 그 분야의 대분류만 ·
#             붙여넣기(주소 여러 줄 · 윗줄 제목 · [제목](주소) · 웹 페이지 링크(html) · 유튜브 → 영상 · 글 → 메모 · 그림 → 줄여 저장 · 담기 단추 꾸러미 → 카드) ·
#             겹치지 않게 놓기 · 이미 있는 링크 · 링크 위젯(한 줄 · 메모 · 카드 · 사이트 그림 · 드라이브 종류 표 · 마우스 올리면 이름표 · 열기 · 메모 쓰기 · 이름) ·
#             전체(카드 · 그림 크게 보기) · 레이어 창 · 미리보기 칸 · 끌어 놓기 · 되돌리기 · 새로고침(분야 · 그림 다시 불러옴) · 영상함은 그대로
import os, sys, base64, struct, zlib, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'vbox', 'shots'); os.makedirs(SHOTS, exist_ok=True)

def png(w, h, rgb):
    raw = b''.join(b'\x00' + bytes(rgb) * w for _ in range(h))
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b'')
PNG64 = base64.b64encode(png(320, 200, (200, 120, 160))).decode()
PASTE = """([text, html]) => { const dt = new DataTransfer(); if (text) dt.setData('text/plain', text); if (html) dt.setData('text/html', html); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"""
PASTE_IMG = """(b64) => { const bin = atob(b64); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); const f = new File([a], '노을.png', { type: 'image/png' }); const dt = new DataTransfer(); dt.items.add(f); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"""
DROP = """([x, y, uri]) => { const dt = new DataTransfer(); dt.setData('text/uri-list', uri); dt.setData('text/plain', uri); const cv = document.getElementById('st-canvas'); const t = document.elementFromPoint(x, y) || cv; t.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, clientX: x, clientY: y, bubbles: true, cancelable: true })); t.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, clientX: x, clientY: y, bubbles: true, cancelable: true })); }"""
LINKS = "Object.values(S.items).filter(i => i.kind === 'link' && !i.trashed)"
SEED = """() => { tx(null, put => { const c2 = uid('c'); put('cats', c2, { name: '공부', order: 2048, createdAt: Date.now() }); const p = uid('p'), t = uid('t'), z = uid('z'); put('pages', p, { cat: c2, name: 'React 강의', icon: 'book', order: 1024, createdAt: Date.now() }); put('tabs', t, { page: p, name: '기본', order: 1024, createdAt: Date.now() }); put('zones', z, { tab: t, name: '기본', order: 1024, createdAt: Date.now() }); }, { quiet: true }); Undo.stack.length = 0; App.render(); }"""
TOC = "[...document.querySelectorAll('#toc .tsep[data-cat] span, #toc .tb[data-page] .nm')].map(e => e.textContent)"

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw)
    import re as _re
    ctx.route(_re.compile(r'.*/og\.png$'), lambda r: r.fulfill(status=200, content_type='image/png', body=png(4, 3, (120, 110, 200))))
    page.goto(URL); page.wait_for_timeout(1400)
    page.evaluate(SEED); page.wait_for_timeout(300)
    page.evaluate("window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }")
    # ① 위 띠 — 탭 셋 · 분야 바꾸기
    st = page.evaluate("[...document.querySelectorAll('#tabsx .ttab')].map(b => b.dataset.t + (b.classList.contains('on') ? '*' : ''))")
    check('위 띠 탭 — 영상함(지금) · 스크랩존 · 이야기존(v8.0) · 인풋존(v9.5) — 안내는 v9.9부터 톱니로', st == ['main*', 'scrap', 'story', 'input', 'work'], st)   # v9.10 작업존
    page.evaluate("App.goPage(M.pages().find(p => p.name === 'React 강의').id)"); page.wait_for_timeout(300)
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(600)
    st = page.evaluate("[UI.space, M.pages().map(p => p.name), M.cats().map(c => c.name + ':' + c.space), document.querySelector('.path').textContent.trim(), document.querySelector('#tabsx .ttab.on').dataset.t, document.body.classList.contains('vb-scrap')]")
    check('스크랩존 → 기본 소분류 ‘스크랩 › 열어 둔 창’ · 차례는 스크랩존 것만 · 주소 줄 ‘스크랩존 › …’', st == ['scrap', ['열어 둔 창'], ['스크랩:scrap'], '스크랩존›열어 둔 창›기본', 'scrap', True], st)
    check('차례 = 스크랩 · 열어 둔 창 (영상함 대분류 안 보임)', page.evaluate(TOC) == ['스크랩', '열어 둔 창'], page.evaluate(TOC))
    page.click('#tabsx .ttab[data-t="main"]'); page.wait_for_timeout(500)
    st = page.evaluate("[UI.space, S.pages[UI.page].name, document.querySelector('.path').textContent.trim()]")
    check('영상함으로 → 보던 소분류(React 강의) 그대로 · 차례는 영상함 것', st == ['video', 'React 강의', '영상함›React 강의›기본'] and '스크랩' not in page.evaluate(TOC), [st, page.evaluate(TOC)])
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(500)
    check('다시 스크랩존 → 열어 둔 창(기억) · 기본 소분류는 하나만', page.evaluate("[S.pages[UI.page].name, M.pages().length]") == ['열어 둔 창', 1])
    page.click('#toc [data-add]'); page.wait_for_timeout(500)
    st = page.evaluate("[...document.querySelectorAll('.vb-npr .tsep[data-cat]')].map(e => e.textContent.trim())")
    check('스크랩존의 새 소분류 창 — 작은 차례에 스크랩존 대분류만', st == ['스크랩'], st)
    page.keyboard.type('연재 자료'); page.click('.dlg.vb-addpage .dlg-ft .primary'); page.wait_for_timeout(500)
    st = page.evaluate("(() => { const p = M.pages().find(x => x.name === '연재 자료'); return p ? [p.space, M.catSpace(S.cats[p.cat]), UI.page === p.id] : null; })()")
    check('새 소분류 ‘연재 자료’ = 스크랩존(space) · 그리로 감', st == ['scrap', 'scrap', True], st)
    page.keyboard.press('Control+z'); page.wait_for_timeout(400)
    page.evaluate("App.goPage(M.pages().find(p => p.name === '열어 둔 창').id)"); page.wait_for_timeout(300)
    # ② 붙여넣기 — 주소 여러 줄 · 윗줄 제목 · [제목](주소) · 드라이브 · 한글 주소
    page.mouse.move(700, 480)
    page.evaluate(PASTE, ["문피아 연재 공지\nhttps://www.munpia.com/page/notice\n[네이버 시리즈 — 로판 순위](https://series.naver.com/novel/top100List.series)\nhttps://docs.google.com/document/d/abc123/edit\nhttps://namu.wiki/w/%EB%A1%9C%EB%A7%A8%EC%8A%A4%ED%8C%90%ED%83%80%EC%A7%80", ""])
    page.wait_for_timeout(600)
    L = page.evaluate(f"{LINKS}.map(i => [Scrap.title(i), i.h, i.w])")
    check('주소 넷 → 링크 넷(윗줄 · [ ]( ) 제목 · 드라이브는 ‘구글 문서’ · 한글 주소는 조각 이름) · 한 줄 모양(40)', [x[0] for x in L] == ['문피아 연재 공지', '네이버 시리즈 — 로판 순위', '구글 문서', '로맨스판타지 — namu.wiki'] and all(x[1] == 40 for x in L), L)
    over = page.evaluate(f"(() => {{ const a = {LINKS}; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {{ const p = a[i], q = a[j]; if (p.x < q.x + q.w && p.x + p.w > q.x && p.y < q.y + q.h && p.y + p.h > q.y) return [p.title, q.title]; }} return null; }})()")
    check('새 링크끼리 겹치지 않음(손 자리부터 아래로)', over is None, over)
    st = page.evaluate("(() => { const e = [...document.querySelectorAll('.wbw.k-link')][0]; return [e.classList.contains('f-row'), !!e.querySelector('.wbw-ic .vb-fav'), e.querySelector('.vb-lhost').textContent, !!e.querySelector('.wbw-o'), getComputedStyle(e.querySelector('.wbw-b')).display]; })()")
    check('한 줄 링크 = 사이트 그림 · 제목 · 주소(munpia.com) · 열기 단추 · 몸 숨김', st == [True, True, 'munpia.com', True, 'none'], st)
    page.wait_for_timeout(300)
    check('사이트 그림이 안 열리면 첫 글자 표(M)', page.evaluate("(() => { const f = document.querySelector('.wbw.k-link .wbw-ic .vb-fav'); return [f.classList.contains('none'), f.dataset.l]; })()") == [True, 'M'])
    st = page.evaluate("(() => { const e = [...document.querySelectorAll('.wbw.k-link')].find(x => S.items[x.dataset.wb].url.includes('docs.google')); return [e.querySelector('.vb-fbadge') && e.querySelector('.vb-fbadge').textContent, e.querySelector('.vb-lhost').textContent]; })()")
    check('구글 문서 링크 = 종류 표 DOC · ‘문서’', st == ['DOC', '문서'], st)
    page.screenshot(path=os.path.join(SHOTS, 'v26_t_links.png'))
    # 마우스를 올리면 이름표
    hd = page.locator('.wbw.k-link .wbw-h').nth(1).bounding_box(); page.mouse.move(hd['x'] + 40, hd['y'] + 14); page.wait_for_timeout(700)
    st = page.evaluate("(() => { const t = document.querySelector('.vb-tip.on'); return t ? [t.querySelector('b').textContent, t.querySelector('.u').textContent] : null; })()")
    check('마우스를 올리면 이름표 — 전체 제목 · 전체 주소', st == ['네이버 시리즈 — 로판 순위', 'https://series.naver.com/novel/top100List.series'], st)
    page.mouse.move(5, 400); page.wait_for_timeout(300)
    check('마우스가 나가면 이름표 사라짐', page.evaluate("!document.querySelector('.vb-tip.on')"))
    # 열기 단추
    page.locator('.wbw.k-link .wbw-o').first.click(); page.wait_for_timeout(200)
    check('↗ 열기 → 새 탭으로 그 주소', page.evaluate("window.__opened.slice(-1)[0]") == 'https://www.munpia.com/page/notice', page.evaluate("window.__opened"))
    # ③ html 링크(글자가 제목) · 유튜브 → 영상 · 이미 있는 링크
    page.mouse.move(700, 480)
    page.evaluate(PASTE, ["", '<p>읽을거리: <a href="https://ridibooks.com/romance">리디 로맨스 신간</a> · <a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ">영상</a></p>'])
    page.wait_for_timeout(1200)
    st = page.evaluate("[Object.values(S.items).filter(i => i.kind === 'link' && i.url.includes('ridibooks')).map(i => i.title), Object.values(S.items).filter(i => i.kind === 'video').map(i => i.vid + ':' + i.title)]")
    check('웹 페이지에서 복사한 링크 → 글자가 제목 · 유튜브 주소는 영상 위젯(제목 저절로)', st == [['리디 로맨스 신간'], ['dQw4w9WgXcQ:Rick Astley - Never Gonna Give You Up']], st)
    n0 = page.evaluate(f"{LINKS}.length")
    page.evaluate(PASTE, ["https://www.munpia.com/page/notice", ""]); page.wait_for_timeout(400)
    tt = page.evaluate("document.getElementById('toast').textContent")
    check('이미 있는 링크 → 새로 안 만듦 · 알림에 그 자리 + 가서 보기 · 그래도 넣기(v4.12.1)', page.evaluate(f"{LINKS}.length") == n0 and tt.startswith('이미 ') and '에 있어요' in tt and page.evaluate("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent)") == ['가서 보기', '그래도 넣기'], tt)
    # ④ 글만 → 메모 · 그림 → 줄여 저장
    page.evaluate(PASTE, ["공모전 마감 12/20\n표지 의뢰 메일 보내기", ""]); page.wait_for_timeout(400)
    check('링크 없는 글 → 메모(글 위젯)', page.evaluate("Object.values(S.items).filter(i => i.kind === 'text').map(i => i.body)") == ['공모전 마감 12/20\n표지 의뢰 메일 보내기'])
    page.evaluate(PASTE_IMG, PNG64); page.wait_for_timeout(1600)
    st = page.evaluate("(() => { const w = Object.values(S.items).find(i => i.kind === 'image'); if (!w) return null; const e = document.querySelector('.wbw.k-image'); const im = e && e.querySelector('.vb-ith img'); return [w.name, w.ow + 'x' + w.oh, !!(window.__fbStore.blobs || {})[w.blob], (window.__fbStore.blobs[w.blob].data || '').slice(0, 23), im && im.src.slice(0, 23), e.querySelector('.vb-ch').textContent]; })()")
    check('그림 붙여넣기 → 그림 위젯 · 함의 blobs에 JPEG로 저장 · 바로 보임', st == ['노을', '320x200', True, 'data:image/jpeg;base64,', 'data:image/jpeg;base64,', '그림 · 320×200'], st)
    page.locator('.wbw.k-image .vb-ith').click(); page.wait_for_timeout(300)
    check('그림을 누르면 크게 보기', page.evaluate("!!document.querySelector('.vb-lb img') && document.querySelector('.vb-lb b').textContent === '노을'"))
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('Esc → 닫힘', page.evaluate("!document.querySelector('.vb-lb')"))
    # ⑤ 담기 단추 꾸러미(아무 사이트) → 카드
    pk = 'YTBOX1' + json.dumps({ 'v': 3, 'src': '2026 로판 표지 경향', 'page': { 'u': 'https://blog.naver.com/cover/2026', 't': '2026 로판 표지 경향', 'd': '색 · 구도 · 글자 정리', 'i': 'https://blog.naver.com/og.png', 'f': '' }, 'items': [] }, ensure_ascii=False)
    page.evaluate(PASTE, [pk, ""]); page.wait_for_timeout(600)
    st = page.evaluate("(() => { const w = Object.values(S.items).find(i => i.kind === 'link' && i.url.includes('cover/2026')); const e = document.querySelector(`.wbw[data-wb=\"${w.id}\"]`); return [w.title, w.desc, w.h, e.classList.contains('f-card'), !!e.querySelector('.vb-lth')]; })()")
    check('담기 단추 꾸러미 → 제목 · 설명 · 대표 그림 카드(268 · 카드 모양)', st == ['2026 로판 표지 경향', '색 · 구도 · 글자 정리', 268, True, True], st)
    # ⑥ 크기에 따라 한 줄 · 메모 · 카드
    rid = page.evaluate(f"{LINKS}.find(i => i.url.includes('ridibooks')).id")
    page.evaluate("(id) => { Canvas.select(null); const e = document.querySelector(`.wbw[data-wb=\"${id}\"]`); e.scrollIntoView({ block: 'center' }); }", rid); page.wait_for_timeout(200)
    rz = page.locator(f'.wbw[data-wb="{rid}"] .wbw-rz').bounding_box()
    page.mouse.move(rz['x'] + rz['width'] / 2, rz['y'] + rz['height'] / 2); page.mouse.down(); page.mouse.move(rz['x'] + 6, rz['y'] + 90, steps=8); page.mouse.up(); page.wait_for_timeout(400)
    st = page.evaluate("(id) => [S.items[id].h, document.querySelector(`.wbw[data-wb=\"${id}\"]`).className.match(/f-\\w+/)[0]]", rid)
    check('한 줄 링크를 아래로 끌어 키움 → 메모 모양(f-memo)', st[1] == 'f-memo' and 64 <= st[0] < 168, st)
    page.locator(f'.wbw[data-wb="{rid}"] .vb-memo').click(); page.keyboard.type('신간 표지 경향 보기'); page.mouse.click(5, 400); page.wait_for_timeout(300)
    check('링크 메모 쓰기 → 저장', page.evaluate("(id) => S.items[id].memo", rid) == '신간 표지 경향 보기')
    rz = page.locator(f'.wbw[data-wb="{rid}"] .wbw-rz').bounding_box()
    page.mouse.move(rz['x'] + rz['width'] / 2, rz['y'] + rz['height'] / 2); page.mouse.down(); page.mouse.move(rz['x'] + 6, rz['y'] + 140, steps=8); page.mouse.up(); page.wait_for_timeout(400)
    st = page.evaluate("(id) => { const e = document.querySelector(`.wbw[data-wb=\"${id}\"]`); return [e.className.match(/f-\\w+/)[0], !!e.querySelector('.vb-lth .vb-lban'), getComputedStyle(e.querySelector('.vb-lth')).display]; }", rid)
    check('더 키우면 카드 — 대표 그림이 없으면 사이트 색 바탕', st == ['f-card', True, 'block'], st)
    page.screenshot(path=os.path.join(SHOTS, 'v26_t_forms.png'))
    # 메뉴 › 메모 쓰기(한 줄이면 메모 높이로)
    mid = page.evaluate(f"{LINKS}.find(i => i.url.includes('munpia')).id")
    page.locator(f'.wbw[data-wb="{mid}"] .wbw-h').click(button='right'); page.wait_for_timeout(250)
    page.click('.menu button:has-text("메모 쓰기")'); page.wait_for_timeout(400)
    st = page.evaluate("(id) => [S.items[id].h, document.activeElement.classList.contains('vb-memo'), document.querySelector(`.wbw[data-wb=\"${id}\"]`).classList.contains('f-memo')]", mid)
    check('한 줄 링크의 메뉴 ‘메모 쓰기’ → 메모 높이로 열리고 커서', st == [120, True, True], st)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    # 이름 바꾸기(두 번 누르기)
    page.locator(f'.wbw[data-wb="{mid}"] .wbw-t').dblclick(); page.wait_for_timeout(300)
    page.fill('.dlg input', '문피아 공지'); page.keyboard.press('Enter'); page.wait_for_timeout(300)
    check('제목 두 번 누르기 → 이름 바꾸기', page.evaluate("(id) => S.items[id].title", mid) == '문피아 공지')
    # ⑦ 끌어 놓기 — 주소창의 주소를 구역 띠에
    band = page.locator('#st-inner .secband').first.bounding_box()
    page.evaluate("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(200)
    band = page.locator('#st-inner .secband').first.bounding_box()
    page.evaluate(DROP, [band['x'] + 1100, band['y'] + 80, 'https://www.kyobobook.co.kr/romance'])
    page.wait_for_timeout(500)
    st = page.evaluate("Object.values(S.items).filter(i => i.kind === 'link' && i.url.includes('kyobobook')).map(i => [Scrap.title(i), i.x > 700])")
    check('주소를 판에 끌어 놓기 → 놓은 자리에 링크', st == [['romance — kyobobook.co.kr', True]], st)
    # ⑧ 전체 · 레이어 창 · 미리보기 칸
    page.click('#viewseg [data-view="all"]'); page.wait_for_timeout(600)
    st = page.evaluate("[document.querySelector('.carhead .cstat').textContent, [...document.querySelectorAll('.vb-card')].map(c => (c.classList.contains('k-link') ? 'L' : c.classList.contains('k-image') ? 'I' : 'V'))]")
    check('전체 — 링크 · 그림 · 영상 카드(메모는 빠짐) · ‘카드 n’', st[0] == '전체 · 탭 1 · 카드 9' and sorted(st[1]) == sorted(['L'] * 7 + ['I', 'V']), st)
    page.locator('.vb-card.k-image .vb-th').click(); page.wait_for_timeout(300)
    check('전체의 그림 카드 → 크게 보기', page.evaluate("!!document.querySelector('.vb-lb')"))
    page.keyboard.press('Escape'); page.click('#viewseg [data-view="tab"]'); page.wait_for_timeout(400)
    page.click('#layersbtn'); page.wait_for_timeout(300)
    st = page.evaluate("[...document.querySelectorAll('.wbl-r .kd')].map(k => k.classList.contains('vb-kfav') ? 'L' : k.classList.contains('vb-kth') ? 'T' : 'K')")
    check('레이어 창 — 링크는 사이트 그림 · 그림 · 영상은 작은 그림', st.count('L') == 7 and st.count('T') == 2 and st.count('K') == 1, st)
    page.click('#layersbtn'); page.click('#pvbtn'); page.wait_for_timeout(500)
    st = page.evaluate("(() => { const b = document.querySelector('#cstage > .wbpv [data-pt]'); return [b.querySelectorAll('rect.w').length, b.querySelectorAll('image').length]; })()")
    check('미리보기 칸 — 스크랩존 탭의 그림(상자 10 · 그림 셋 이상)', st[0] == 10 and st[1] >= 3, st)
    page.click('#pvbtn'); page.wait_for_timeout(300)
    # ⑨ 되돌리기
    n1 = page.evaluate(f"{LINKS}.length")
    page.mouse.move(700, 480); page.evaluate(PASTE, ["https://a.example.com/one\nhttps://b.example.com/two", ""]); page.wait_for_timeout(400)
    page.keyboard.press('Control+z'); page.wait_for_timeout(400)
    check('붙여넣은 링크 둘 → 되돌리기 한 번에 사라짐', page.evaluate(f"{LINKS}.length") == n1, page.evaluate(f"{LINKS}.length"))
    # ⑩ 새로고침 — 분야 기억 · 그림은 저장소에서 다시
    page.reload(); page.wait_for_timeout(1800)
    st = page.evaluate("(() => { const im = document.querySelector('.wbw.k-image .vb-ith img'); return [UI.space, document.querySelector('#tabsx .ttab.on').dataset.t, !!im && im.src.startsWith('data:image/jpeg'), window.__fbGets || 0]; })()")
    check('새로고침 → 스크랩존 그대로 · 그림은 함의 blobs에서 다시 불러옴', st[:3] == ['scrap', 'scrap', True] and st[3] >= 1, st)
    # ⑪ 영상함은 그대로 — 주소 붙여넣기는 안 놓임 · 사이트 꾸러미는 알림
    page.click('#tabsx .ttab[data-t="main"]'); page.wait_for_timeout(500)
    nv = page.evaluate("Object.values(S.items).length")
    page.mouse.move(700, 480); page.evaluate(PASTE, ["https://www.munpia.com/page/x", ""]); page.wait_for_timeout(300)
    page.evaluate(PASTE, [pk, ""]); page.wait_for_timeout(300)
    check('영상함에서 그냥 주소 · 사이트 꾸러미 → 안 놓임(꾸러미는 ‘스크랩존에서’ 알림)', page.evaluate("Object.values(S.items).length") == nv and '스크랩존' in page.evaluate("document.getElementById('toast').textContent"), page.evaluate("document.getElementById('toast').textContent"))
    page.click('#gear'); page.wait_for_timeout(250); page.click('.menu button:has-text("스크랩존으로")'); page.wait_for_timeout(400)
    check('톱니 메뉴 ‘스크랩존으로’ → 스크랩존(위 띠 탭이 숨는 폰에서도)', page.evaluate("[UI.space, S.pages[UI.page].name]") == ['scrap', '열어 둔 창'], page.evaluate("[UI.space, S.pages[UI.page] && S.pages[UI.page].name]"))
    real = [e for e in errs if 'error' in e.split(':')[0]]
    check('콘솔 오류 없음', not real, real)
    b.close(); srv.shutdown()
print('ALL OK' if ok else 'SOME FAILED')
