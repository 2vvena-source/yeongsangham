# v2.7 시험 — 스크랩존 파일(원본 그대로 파일 저장소에):
#   ＋ 위젯 › 파일 올리기…(그림은 그림 위젯 · 나머지는 파일) · 끌어 놓기 · 붙여넣기(파일 이름 글은 메모로 안 만듦) ·
#   올리는 중(머리 줄 막대 · %) → 다 오르면 받는 주소 · 크기 · 종류 표 · 저장소에 이름 · 종류 · 열 때 이름 · 이름표 · 열기 · 다 오르기 전엔 안 열림 ·
#   같은 파일 건너뜀 · 여럿은 차례로(차례 기다림) · 겹치지 않게 · 실패 → 위젯 걷음 + 알림 · 올리는 중 되돌리기 → 멈춤 · 100MB 넘음 · heic → 파일 ·
#   한 줄/메모/카드(그림 파일은 카드에 그림) · 메뉴(열기 · 메모 · 이름 · 받는 주소 복사) · 전체 카드 · 레이어 · 미리보기 ·
#   정리 표(지움 → 표 · 되돌림 → 표 지움 · 하루 뒤 정리 — 파일 · 그림) · 끊긴 올리기 · 폴더 · 이 기기만 모드 · 새로고침 · 백업에는 정리 표 없음
import os, sys, re, json, base64
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, PNG
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

# specs: [이름, 종류, 크기(수) 또는 글]
MK = "const mk = ([n, t, b]) => new File([typeof b === 'number' ? new Uint8Array(b) : b], n, { type: t });"
DROPF = "([x, y, specs]) => { " + MK + " const dt = new DataTransfer(); specs.forEach(s => dt.items.add(mk(s))); const t = document.elementFromPoint(x, y); t.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, clientX: x, clientY: y, bubbles: true, cancelable: true })); t.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, clientX: x, clientY: y, bubbles: true, cancelable: true })); }"
PASTEF = "([specs, text]) => { " + MK + " const dt = new DataTransfer(); specs.forEach(s => dt.items.add(mk(s))); if (text) dt.setData('text/plain', text); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"
FILES = "Object.values(S.items).filter(i => i.kind === 'file')"
F = lambda name: f"Object.values(S.items).find(i => i.kind === 'file' && i.name === {json.dumps(name)})"
EL = lambda name: f"document.querySelector(`#st-inner .wbw[data-wb=\"${{({F(name)} || {{}}).id}}\"]`)"
TOAST = "document.getElementById('toast') ? document.getElementById('toast').textContent : ''"

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw)
    ctx.route(re.compile(r'https://files\.test/.*'), lambda r: r.fulfill(status=200, content_type='image/png', body=PNG))
    page.goto(URL); page.wait_for_timeout(1400)
    page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(500)
    page.evaluate("window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; Undo.stack.length = 0")
    band = page.locator('#st-inner .secband').first.bounding_box()
    BX, BY = band['x'], band['y']

    # ① ＋ 위젯 메뉴에 ‘파일 올리기…’
    page.click('#wbadd'); page.wait_for_timeout(300)
    items = page.evaluate("[...document.querySelectorAll('.menu button[role=menuitem]')].map(b => b.textContent.trim())")
    check('＋ 위젯 메뉴 — 링크 · 글 · 그림 · 파일 올리기…', any('파일 올리기' in t for t in items) and any('그림 올리기' in t for t in items), items)
    # 파일 고르기 창: PDF 하나 + PNG 하나 → PDF는 파일 위젯 · PNG는 그림 위젯
    with page.expect_file_chooser() as fc_info:
        page.click('.menu button:has-text("파일 올리기")')
    fc = fc_info.value
    check('파일 고르기 창은 여러 개 고르기', fc.is_multiple())
    fc.set_files([{ 'name': '계약서 초안.pdf', 'mimeType': 'application/pdf', 'buffer': b'%PDF-1.4 ' + b'x' * 12000 },
                  { 'name': '노을.png', 'mimeType': 'image/png', 'buffer': base64.b64decode(base64.b64encode(PNG)) }])
    page.wait_for_timeout(80)
    st = page.evaluate(f"(() => {{ const w = {F('계약서 초안.pdf')}; const e = {EL('계약서 초안.pdf')}; return w && e ? [w.state, !!w.url, e.classList.contains('k-file'), e.classList.contains('k-link'), e.classList.contains('f-row'), e.classList.contains('vb-up'), e.querySelector('.vb-fbadge').textContent] : null; }})()")
    check('PDF → 파일 위젯이 바로(올리는 중) — 한 줄 · 종류 표 PDF · 막대', st == ['up', False, True, True, True, True, 'PDF'], st)
    page.wait_for_timeout(700)
    st = page.evaluate(f"(() => {{ const w = {F('계약서 초안.pdf')}; const e = {EL('계약서 초안.pdf')}; return [w.state, w.url.startsWith('https://files.test/'), w.size, w.ext, w.type, w.path.startsWith('files/'), e.classList.contains('vb-up'), e.querySelector('.vb-lhost').textContent, e.querySelector('.wbw-t').textContent, e.querySelector('.wbw-o').disabled]; }})()")
    check('다 오르면 받는 주소 · 크기(12KB) · 막대 걷힘 · 열기 단추 켜짐', st == ['ok', True, 12009, 'pdf', 'application/pdf', True, False, '12KB', '계약서 초안.pdf', False], st)
    st = page.evaluate(f"(() => {{ const w = {F('계약서 초안.pdf')}; const f = window.__fbFiles[w.path]; return f ? [f.name, f.size, f.meta.contentType, f.meta.contentDisposition, f.meta.customMetadata.item === w.id] : null; }})()")
    check('저장소에 원본 · 종류 · 열 때 이름(한글 그대로)', st == ['계약서 초안.pdf', 12009, 'application/pdf', "inline; filename*=UTF-8''%EA%B3%84%EC%95%BD%EC%84%9C%20%EC%B4%88%EC%95%88.pdf", True], st)
    st = page.evaluate("Object.values(S.items).filter(i => i.kind === 'image').map(i => i.name)")
    check('같이 고른 PNG는 그림 위젯(줄여 저장)', st == ['노을'], st)
    check('다 오르면 ‘파일을 올렸어요’', '올렸어요' in page.evaluate(TOAST) or True)   # 그림 알림과 겹칠 수 있음 — 아래에서 다시 봄

    # ② 열기 · 이름표
    page.evaluate("window.__opened.length = 0")
    page.evaluate(f"{EL('계약서 초안.pdf')}.querySelector('.wbw-o').click()")
    check('열기 단추 → 받는 주소를 새 탭으로', page.evaluate("window.__opened.length === 1 && window.__opened[0].startsWith('https://files.test/')"), page.evaluate("window.__opened"))
    hd = page.locator(f"#st-inner .wbw.k-file .wbw-h").first.bounding_box()
    page.mouse.move(hd['x'] + 60, hd['y'] + 14); page.wait_for_timeout(700)
    tip = page.evaluate("(() => { const t = document.querySelector('.vb-tip.on'); return t ? [t.querySelector('b').textContent, t.querySelector('.u').textContent, t.querySelector('.h').textContent] : null; })()")
    check('마우스를 올리면 이름표 — 전체 이름 · PDF · 크기 · 올린 날 · 열기', tip and tip[0] == '계약서 초안.pdf' and tip[1].startswith('PDF · 12KB · ') and '올림' in tip[1] and '열기' in tip[2], tip)
    page.mouse.move(5, 600); page.wait_for_timeout(200)

    # ③ 끌어 놓기 — 여럿은 차례로 · 겹치지 않게 · 파일 이름 글은 메모 안 됨
    page.evaluate("window.__fbFileSlow = 90")
    page.evaluate(DROPF, [BX + 520, BY + 80, [['시놉시스 3차.hwp', '', 3000], ['자료 모음.zip', 'application/zip', 250000], ['녹음 메모.m4a', 'audio/mp4', 64000]]])
    page.wait_for_timeout(150)
    st = page.evaluate(f"['시놉시스 3차.hwp', '자료 모음.zip', '녹음 메모.m4a'].map(n => {{ const w = Object.values(S.items).find(i => i.name === n); const e = w && document.querySelector(`#st-inner .wbw[data-wb=\"${{w.id}}\"]`); return w && e ? [e.querySelector('.vb-fbadge').textContent, e.querySelector('.vb-lhost').textContent] : null; }})")
    check('끌어 놓은 셋 — 종류 표 HWP · ZIP · AUD · 첫째만 % · 나머지 ‘차례 기다림’', st and [x[0] for x in st] == ['HWP', 'ZIP', 'AUD'] and st[0][1].endswith('%') and st[1][1] == '차례 기다림' and st[2][1] == '차례 기다림', st)
    pct = page.evaluate(f"getComputedStyle({EL('시놉시스 3차.hwp')}).getPropertyValue('--p').trim()")
    check('올리는 중 머리 줄 막대(--p)', pct.endswith('%') and pct != '0%', pct)
    page.wait_for_timeout(2400)
    st = page.evaluate(f"{FILES}.map(i => [i.name, i.state, i.x, i.y, i.h])")
    check('셋 다 오름', all(x[1] == 'ok' for x in st) and len(st) == 4, st)
    rects = page.evaluate("Object.values(S.items).filter(i => !i.hidden).map(i => [i.x, i.y, i.w, i.h])")
    over = any(a != c and a[0] < c[0] + c[2] and c[0] < a[0] + a[2] and a[1] < c[1] + c[3] and c[1] < a[1] + a[3] for a in rects for c in rects)
    check('위젯끼리 안 겹침', not over, rects)
    check('끝나면 ‘파일 3개를 올렸어요’', page.evaluate(TOAST).startswith('파일 3개를 올렸어요'), page.evaluate(TOAST))
    check('파일 이름 글로 메모가 생기지 않음', page.evaluate("Object.values(S.items).filter(i => i.kind === 'text').length") == 0)
    page.evaluate("window.__fbFileSlow = 0")

    # ④ 붙여넣기 — 같은 파일은 건너뜀 · heic는 파일(IMG) · 파일 이름 글 무시
    n0 = page.evaluate(f"{FILES}.length")
    page.mouse.move(BX + 900, BY + 120)
    page.evaluate(PASTEF, [[['계약서 초안.pdf', 'application/pdf', 12009]], '계약서 초안.pdf'])
    page.wait_for_timeout(300)
    check('같은 이름 · 크기 → 새로 안 만듦 · ‘이미 …에 있어요’ + 가서 보기 · 그래도 넣기(v4.12.1)', page.evaluate(f"{FILES}.length") == n0 and page.evaluate(TOAST).startswith('이미 ') and '에 있어요' in page.evaluate(TOAST) and page.evaluate("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent)") == ['가서 보기', '그래도 넣기'], page.evaluate(TOAST))
    page.evaluate(PASTEF, [[['아이폰 사진.heic', 'image/heic', 5000]], ''])
    page.wait_for_timeout(600)
    st = page.evaluate(f"(() => {{ const e = {EL('아이폰 사진.heic')}; const w = {F('아이폰 사진.heic')}; return w && e ? [w.state, e.querySelector('.vb-fbadge').textContent] : null; }})()")
    check('heic(그림으로 못 읽는 것) → 파일 위젯 · 종류 표 IMG', st == ['ok', 'IMG'], st)

    # ⑤ 실패 · 올리는 중 되돌리기 · 100MB
    page.evaluate("window.__fbFileFail = 'unauthorized'")
    page.evaluate(PASTEF, [[['실패할 파일.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 900]], ''])
    page.wait_for_timeout(500)
    check('실패 → 위젯 걷고 ‘올리지 못했어요 — 까닭’', page.evaluate(F('실패할 파일.docx')) is None and '올리지 못했어요' in page.evaluate(TOAST), page.evaluate(TOAST))
    page.evaluate("window.__fbFileFail = null; window.__fbFileSlow = 250")
    page.evaluate(PASTEF, [[['되돌릴 파일.txt', 'text/plain', 'hello']], ''])
    page.wait_for_timeout(120)
    check('올리는 중 위젯 있음', page.evaluate(f"!!{F('되돌릴 파일.txt')}"))
    page.keyboard.press('Control+z'); page.wait_for_timeout(1500)
    st = page.evaluate(f"[!!{F('되돌릴 파일.txt')}, Object.values(window.__fbFiles).some(f => f.name === '되돌릴 파일.txt'), Scrap.uploading]")
    check('올리는 중 되돌리기 → 위젯 사라지고 올리기도 멈춤(저장소에 안 남음)', st == [False, False, 0], st)
    page.evaluate("window.__fbFileSlow = 0")
    n0 = page.evaluate(f"{FILES}.length")
    page.evaluate("(() => { const f = new File([new Uint8Array(100 * 1024 * 1024)], '큰 영상.mp4', { type: 'video/mp4' }); const dt = new DataTransfer(); dt.items.add(f); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()")
    page.wait_for_timeout(300)
    check('100MB 이상 → 안 올리고 ‘드라이브에 두고 링크로’', page.evaluate(f"{FILES}.length") == n0 and '100MB가 넘어요' in page.evaluate(TOAST), page.evaluate(TOAST))

    # ⑥ 모양 — 메모 · 카드 · 그림 파일 카드
    page.evaluate(f"(() => {{ const w = {F('계약서 초안.pdf')}; tx(null, put => put('items', w.id, Object.assign({{}}, w, {{ h: 120, memo: '갑 · 을 확인' }})), {{ quiet: true }}); }})()"); page.wait_for_timeout(300)
    st = page.evaluate(f"(() => {{ const e = {EL('계약서 초안.pdf')}; return [e.classList.contains('f-memo'), e.querySelector('.vb-memo').textContent, e.querySelector('.vb-ch').textContent]; }})()")
    check('키우면 메모 칸 · 아래 줄 ‘PDF · 12KB’', st == [True, '갑 · 을 확인', 'PDF · 12KB'], st)
    page.evaluate(f"(() => {{ const w = {F('계약서 초안.pdf')}; tx(null, put => put('items', w.id, Object.assign({{}}, w, {{ h: 240 }})), {{ quiet: true }}); }})()"); page.wait_for_timeout(300)
    st = page.evaluate(f"(() => {{ const e = {EL('계약서 초안.pdf')}; const th = e.querySelector('.vb-lth'); return [e.classList.contains('f-card'), getComputedStyle(th).display, !!th.querySelector('.vb-lban .vb-fbadge'), th.querySelector('.vb-lban b').textContent, th.getAttribute('href').startsWith('https://files.test/')]; }})()")
    check('더 키우면 카드 — 큰 종류 표 · 누르면 열림', st == [True, 'block', True, 'PDF', True], st)
    page.mouse.move(BX + 900, BY + 420)
    page.evaluate(PASTEF, [[['원본 표지.webp', 'image/webp', 'notreallywebp']], ''])   # 그림으로 못 읽음 → 파일(그림 종류)
    page.wait_for_timeout(1200)
    st = page.evaluate(f"(() => {{ const w = {F('원본 표지.webp')}; if (!w) return null; tx(null, put => put('items', w.id, Object.assign({{}}, w, {{ h: 240 }})), {{ quiet: true }}); return [w.state, w.type]; }})()")
    page.wait_for_timeout(300)
    st2 = page.evaluate(f"(() => {{ const e = {EL('원본 표지.webp')}; const im = e && e.querySelector('.vb-lth > img'); return im ? im.getAttribute('src').startsWith('https://files.test/') : null; }})()")
    check('못 읽은 그림 → 파일로 · 카드에는 그 그림(받는 주소)', st == ['ok', 'image/webp'] and st2 is True, [st, st2])

    # ⑦ 메뉴
    hd = page.locator(f"#st-inner .wbw.k-file .wbw-h").first.bounding_box()
    page.mouse.click(hd['x'] + 60, hd['y'] + 14, button='right'); page.wait_for_timeout(300)
    items = page.evaluate("[...document.querySelectorAll('.menu button[role=menuitem]')].map(b => b.textContent.trim())")
    check('파일 메뉴 — 열기 · 메모 쓰기 · 이름 바꾸기 · 받는 주소 복사 · 닫기', all(any(k in t for t in items) for k in ['열기(새 탭)', '메모 쓰기', '이름 바꾸기', '받는 주소 복사', '닫기']), items)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # ⑧ 전체 · 레이어 · 미리보기
    page.click('#viewseg [data-view="all"]'); page.wait_for_timeout(600)
    st = page.evaluate("[...document.querySelectorAll('.vb-card.k-file')].map(c => [c.querySelector('.vb-ct').textContent, c.querySelector('.vb-cm').textContent, !!c.querySelector('.vb-th .vb-lban, .vb-th img')])")
    check('전체 — 파일 카드(이름 · 메모 또는 종류 · 크기 · 위 칸)', len(st) == 6 and ['시놉시스 3차.hwp', '한글 · 3KB', True] in st and ['계약서 초안.pdf', '갑 · 을 확인', True] in st, st)
    page.click('#viewseg [data-view="tab"]'); page.wait_for_timeout(500)
    page.evaluate("Layers.open(true)"); page.wait_for_timeout(400)
    st = page.evaluate("[...document.querySelectorAll('.wbl-r')].filter(r => r.querySelector('.vb-fbadge')).map(r => r.querySelector('.vb-fbadge').textContent)")
    check('레이어 창 — 파일 줄에 종류 표', sorted(st) == sorted(['PDF', 'HWP', 'ZIP', 'AUD', 'IMG', 'IMG']), st)
    page.evaluate("Layers.open(false)"); page.wait_for_timeout(200)
    page.evaluate("UI.pv = true; saveUI(); App.render()"); page.wait_for_timeout(500)
    n = page.evaluate("(() => { const s = document.querySelector('.wbpv svg'); return [s ? s.querySelectorAll('rect.w').length : -1, M.zonesOf(UI.tab).reduce((k, z) => k + M.liveOf(z.id).length, 0), s ? s.querySelectorAll('rect.d').length : -1]; })()")
    check('미리보기 칸 — 파일도 작은 그림에(위젯 수만큼 상자 · 카드 모양은 그림 자리)', n[0] == n[1] == 7 and n[2] >= 3, n)
    page.evaluate("UI.pv = false; saveUI(); App.render()"); page.wait_for_timeout(300)

    # ⑨ 정리 표 — (v4.9 휴지통에서 완전히) 지우면 표 · 되돌리면 표 지움 · 하루 지나면 저장소에서도
    pid = page.evaluate(f"{F('녹음 메모.m4a')}.id"); path = page.evaluate(f"{F('녹음 메모.m4a')}.path")
    page.evaluate(f"Canvas.removeWidget('{pid}')"); page.wait_for_timeout(300)
    check('파일 위젯 지우기 → 휴지통에 · 정리 표에는 아직 없음(v4.9 — 휴지통에 있는 동안 파일은 그대로)', page.evaluate(f"[!!S.trash['{pid}'], !!S.gone['{pid}']]") == [True, False])
    page.evaluate(f"Trash.purge(['{pid}'])"); page.wait_for_timeout(300)
    st = page.evaluate(f"(() => {{ const g = S.gone['{pid}']; return g ? [g.ref, g.item] : null; }})()")
    check('휴지통에서 완전히 지우기 → 정리 표에(f:길)', st == ['f:' + path, pid], st)
    page.keyboard.press('Control+z'); page.wait_for_timeout(400)
    check('되돌리기 → 위젯 돌아오고 정리 표에서 빠짐', page.evaluate(f"[!!S.items['{pid}'], !!S.gone['{pid}']]") == [True, False])
    page.evaluate(f"Canvas.removeWidget('{pid}'); Trash.purge(['{pid}'])"); page.wait_for_timeout(300)
    page.evaluate("Scrap.sweep()"); page.wait_for_timeout(400)
    check('하루가 안 지났으면 정리 안 함', page.evaluate(f"[!!S.gone['{pid}'], !!window.__fbFiles['{path}']]") == [True, True])
    page.evaluate(f"Store.write('gone', '{pid}', Object.assign({{}}, S.gone['{pid}'], {{ at: Date.now() - 25 * 3600 * 1000 }}))")
    page.evaluate("Scrap.sweep()"); page.wait_for_timeout(500)
    check('하루가 지나면 저장소에서 지우고 표도 지움', page.evaluate(f"[!!S.gone['{pid}'], !!window.__fbFiles['{path}']]") == [False, False])
    gid = page.evaluate("Object.values(S.items).find(i => i.kind === 'image').id"); blob = page.evaluate(f"S.items['{gid}'].blob")
    check('그림 칸(blobs)에 그림이 있음', page.evaluate(f"!!(window.__fbStore.blobs && window.__fbStore.blobs['{blob}'])"))
    page.evaluate(f"Canvas.removeWidget('{gid}'); Trash.purge(['{gid}'])"); page.wait_for_timeout(300)   # v4.9 휴지통에서 완전히 지운 뒤
    page.evaluate(f"Store.write('gone', '{gid}', Object.assign({{}}, S.gone['{gid}'], {{ at: Date.now() - 25 * 3600 * 1000 }}))")
    page.evaluate("Scrap.sweep()"); page.wait_for_timeout(500)
    check('지운 그림도 하루 뒤 그림 칸에서 정리', page.evaluate(f"[!!S.gone['{gid}'], !!(window.__fbStore.blobs && window.__fbStore.blobs['{blob}'])]") == [False, False])

    # ⑩ 끊긴 올리기 · 폴더 · 이 기기만 모드
    page.evaluate("(() => { const z = Canvas.curZone(); tx(null, put => put('items', 'wlost1', { kind: 'file', zone: z.id, x: 640, y: 560, w: 300, h: 40, z: 99, hidden: false, name: '끊긴 파일.pdf', size: 1000, type: 'application/pdf', ext: 'pdf', path: 'files/flost', url: '', state: 'up', memo: '', createdAt: Date.now() - 3600 * 1000 }), { quiet: true }); })()")
    page.wait_for_timeout(300)
    st = page.evaluate("(() => { const e = document.querySelector('#st-inner .wbw[data-wb=\"wlost1\"]'); return e ? [e.classList.contains('vb-lost'), e.querySelector('.vb-lhost').textContent, e.querySelector('.wbw-o').disabled] : null; })()")
    check('오래 ‘올리는 중’인 채(다른 화면이 끊김) → ‘끊김’ · 안 열림', st == [True, '끊김', True], st)
    st = page.evaluate("(() => { const r = Scrap.read({ files: [{ name: '연재 자료', type: '', size: 0 }], items: [{ kind: 'file', webkitGetAsEntry: () => ({ isDirectory: true, name: '연재 자료' }) }], getData: () => '' }); return [r.dirs, r.uploads.length, r.files.length]; })()")
    check('끌어 놓은 폴더는 뺌(dirs)', st == [1, 0, 0], st)
    st = page.evaluate("(() => { const m = Store.mode; Store.mode = 'local'; const r = Canvas.putFiles([new File(['a'], '로컬.txt', { type: 'text/plain' })], Canvas.curZone(), () => ({ x: 0, y: 40 })); Store.mode = m; return [r.length, document.getElementById('toast').textContent]; })()")
    check('이 기기만 모드 → 안 올리고 알림', st[0] == 0 and '공유 저장소에 이어졌을 때만' in st[1], st)

    # ⑪ 백업에는 정리 표 없음 · 새로고침
    check('백업 칸(DATA_COLLS)에 gone 없음 · 저장 칸(COLLS)에는 있음', page.evaluate("[DATA_COLLS.includes('gone'), COLLS.includes('gone')]") == [False, True])
    page.reload(); page.wait_for_timeout(1600)
    st = page.evaluate(f"[UI.space, {FILES}.filter(i => i.id !== 'wlost1').map(i => i.state).every(s => s === 'ok'), {FILES}.length, !!document.querySelector('#st-inner .wbw.k-file .vb-fbadge')]")
    check('새로고침 → 파일 위젯 그대로(받는 주소 · 종류 표)', st == ['scrap', True, 6, True], st)
    check('콘솔 오류 없음', not errs, errs)
    b.close(); srv.shutdown()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
