# v2.9 시험 — 작가 12/8 검수 반영:
#   ① 파일 끌어 놓기 — 판 어디에 놓아도(띠 밖이면 지금 구역) · 판 밖 · 영상함에 떨어뜨려도 브라우저가 파일을 열지 않음
#   ② ↗(새 탭으로 열기) — 링크 · 파일 위젯 머리 · 영상 위젯 머리(유튜브) · 메뉴 그림도
#   ③ 문서 창이 겹쳐 안 닫히던 것 — 여는 중에 또 열어도 창 하나
#   ④ 집중모드(뒤 어둡게) 켬 · 끔 — 기억
#   ⑤ 문서 꾸미기 — 내지 · 선 색 · 진하기 · 블록 사이 · 기본값으로 · 모든 문서 기본값 · Esc는 꾸미기만 닫음 · 되돌리기
#   ⑥ 문서 위젯 — 본문 전부 · 크기를 넘으면 안에서 굴림(투명 막대) · 아래에 더 있을 때만 흐림 · 위젯에도 내지
#   ⑦ 백업 파일에 문서 본문 · 가져오면 본문도
import os, sys, re, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
OUT = 'M7 17 17 7'   # ↗ 그림의 첫 선
MK = "const mk = ([n, t, b]) => new File([typeof b === 'number' ? new Uint8Array(b) : b], n, { type: t });"
DROP = "([x, y, specs]) => { " + MK + " const dt = new DataTransfer(); specs.forEach(s => dt.items.add(mk(s))); const t = document.elementFromPoint(x, y); const o = new DragEvent('dragover', { dataTransfer: dt, clientX: x, clientY: y, bubbles: true, cancelable: true }); t.dispatchEvent(o); const d = new DragEvent('drop', { dataTransfer: dt, clientX: x, clientY: y, bubbles: true, cancelable: true }); t.dispatchEvent(d); return [o.defaultPrevented, dt.dropEffect, d.defaultPrevented, t.className || t.tagName]; }"
LONG = [{'id': f'b{i}', 'type': 'h1' if i == 0 else 'p', 'runs': [{'t': '긴 문서 제목' if i == 0 else f'{i}번째 문단 — 위젯 크기를 넘어가면 안에서 굴려 봅니다.'}]} for i in range(24)]

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=900, scale=1)
    page.goto(URL); page.wait_for_timeout(1400)
    page.evaluate("window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }")

    # ② 영상함 — 영상 위젯 머리에 ↗ (유튜브)
    page.evaluate("App.setSpace('video')"); page.wait_for_timeout(400)
    page.evaluate("(() => { const z = Canvas.curZone(); tx(null, put => put('items', 'wv1', { kind: 'video', zone: z.id, x: 20, y: 48, w: 300, h: 268, z: 1, hidden: false, vid: 'dQw4w9WgXcQ', title: '시험 영상', url: '' }), { quiet: true }); })()"); page.wait_for_timeout(400)
    st = page.evaluate(f"(() => {{ const e = document.querySelector('#st-inner .wbw[data-wb=\"wv1\"]'); const o = e && e.querySelector('.wbw-h .wbw-o'); if (!o) return null; o.click(); return [o.innerHTML.includes('{OUT}'), o.nextElementSibling && o.nextElementSibling.classList.contains('wbw-x'), window.__opened.pop()]; }})()")
    check('영상 위젯 머리 X 옆 ↗ → 유튜브 새 탭', st == [True, True, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'], st)
    # 영상함 판에 파일을 떨어뜨려도 브라우저가 열지 않음
    st = page.evaluate(DROP, [700, 500, [['안내.pdf', 'application/pdf', 100]]])
    check('영상함 판에 파일 — 끌어 놓기를 막아 브라우저가 파일을 안 엶', st[0] is True and st[1] == 'none', st)

    # ① 스크랩존 — 띠 밖에 놓아도 지금 구역에
    page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(500)
    band = page.locator('#st-inner .secband').first.bounding_box()
    cv = page.locator('#st-canvas').bounding_box()
    x, y = cv['x'] + cv['width'] - 30, cv['y'] + cv['height'] - 30
    inband = page.evaluate(f"!!document.elementsFromPoint({x}, {y}).find(e => e.closest && e.closest('#st-inner .secband'))")
    st = page.evaluate(DROP, [x, y, [['자료집.pdf', 'application/pdf', 3000]]]); page.wait_for_timeout(900)
    w = page.evaluate("Object.values(S.items).find(i => i.name === '자료집.pdf')")
    check('띠 밖(판 구석)에 놓아도 → 지금 구역에 파일 위젯', (not inband) and st[0] is True and st[2] is True and w and w['zone'] == page.evaluate("Canvas.curZone().id"), [inband, st, bool(w)])
    st = page.evaluate(DROP, [band['x'] + 400, band['y'] + 120, [['띠 위.hwp', '', 500]]]); page.wait_for_timeout(900)
    w = page.evaluate("Object.values(S.items).find(i => i.name === '띠 위.hwp')")
    check('띠 위에 놓으면 그 자리 근처', st[0] is True and w and abs(w['x'] + 150 - 400) < 200, [st, w and w['x']])
    st = page.evaluate(DROP, [60, 300, [['차례.pdf', 'application/pdf', 100]]]); page.wait_for_timeout(300)
    check('판 밖(왼쪽 차례)에 떨어뜨려도 브라우저가 안 엶 · 알림', st[0] is True and st[1] == 'none' and page.evaluate("Object.values(S.items).every(i => i.name !== '차례.pdf')"), st)

    # ② 링크 · 파일 위젯 머리 · 메뉴의 ↗
    page.evaluate("(() => { const dt = new DataTransfer(); dt.setData('text/plain', 'https://example.com/a'); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()"); page.wait_for_timeout(500)
    st = page.evaluate(f"[...document.querySelectorAll('#st-inner .wbw.k-link .wbw-o')].map(o => o.innerHTML.includes('{OUT}'))")
    check('링크 · 파일 위젯 머리의 열기 단추 = ↗ (박스 그림 아님)', len(st) >= 3 and all(st), st)
    hd = page.locator('#st-inner .wbw.k-link .wbw-h').first.bounding_box()
    page.mouse.click(hd['x'] + 40, hd['y'] + 14, button='right'); page.wait_for_timeout(300)
    st = page.evaluate(f"[...document.querySelectorAll('.menu button[role=menuitem]')].filter(b => b.textContent.includes('열기(새 탭)')).map(b => b.innerHTML.includes('{OUT}'))")
    check('메뉴 ‘열기(새 탭)’ 그림도 ↗', st == [True], st)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # ③ 문서 창 — 여는 중에 또 열어도 창 하나 · 닫힘
    page.evaluate("Undo.stack.length = 0")
    did = page.evaluate("(() => { const z = Canvas.curZone(); const id = 'wdoc1'; tx(null, put => put('items', id, { kind: 'doc', zone: z.id, x: 700, y: 48, w: 320, h: 240, z: 50, hidden: false, name: '긴 문서', prev: '긴 문서 제목', chars: 600, at: 1, createdAt: Date.now() }), { quiet: true }); window.__fbStore.bodies = window.__fbStore.bodies || {}; return id; })()")
    page.evaluate("Store.putBody('wdoc1', " + json.dumps({'blocks': LONG, 'chars': 600, 'at': 1}) + ")")
    page.evaluate("Docs.open('wdoc1'); Docs.open('wdoc1'); setTimeout(() => Docs.open('wdoc1'), 30)"); page.wait_for_timeout(2600)
    st = page.evaluate("[document.querySelectorAll('.vb-doc').length, document.querySelectorAll('.vb-dscrim').length]")
    check('여는 중에 또 열어도 문서 창 하나 · 바탕 하나', st == [1, 1], st)
    page.click('.vb-doc [data-a="close"]'); page.wait_for_timeout(400)
    check('✕ → 닫힘(창 · 바탕 다 걷힘)', page.evaluate("[document.querySelectorAll('.vb-doc').length, document.querySelectorAll('.vb-dscrim').length]") == [0, 0])

    # ⑥ 위젯 — 본문 전부 · 안에서 굴림 · 더 있을 때만 흐림
    page.wait_for_timeout(600)
    st = page.evaluate("(() => { const e = document.querySelector('#st-inner .wbw[data-wb=\"wdoc1\"]'); const pv = e.querySelector('.vb-dpv'); const cs = getComputedStyle(pv); return [pv.querySelectorAll('.blk').length, pv.scrollHeight > pv.clientHeight + 40, cs.overflowY, pv.classList.contains('sf-e'), pv.classList.contains('sf-s'), cs.scrollbarWidth, cs.maskImage.includes('gradient')]; })()")
    check('문서 위젯 — 본문 전부(24블록) · 크기를 넘으면 안에서 굴림(막대는 투명) · 아래 끝 흐림', st == [24, True, 'auto', True, False, 'none', True], st)
    page.evaluate("(() => { const pv = document.querySelector('#st-inner .wbw[data-wb=\"wdoc1\"] .vb-dpv'); pv.scrollTop = pv.scrollHeight; pv.dispatchEvent(new Event('scroll')); })()"); page.wait_for_timeout(200)
    check('끝까지 굴리면 아래 흐림이 걷히고 위가 흐려짐', page.evaluate("(() => { const pv = document.querySelector('#st-inner .wbw[data-wb=\"wdoc1\"] .vb-dpv'); return !pv.classList.contains('sf-e') && pv.classList.contains('sf-s'); })()"))
    pb = page.locator('#st-inner .wbw[data-wb="wdoc1"] .vb-dpv').bounding_box()
    page.mouse.move(pb['x'] + 60, pb['y'] + 60); page.mouse.wheel(0, -300); page.wait_for_timeout(300)
    check('바퀴로 위젯 안을 굴림(판은 그대로)', page.evaluate("document.querySelector('#st-inner .wbw[data-wb=\"wdoc1\"] .vb-dpv').scrollTop < document.querySelector('#st-inner .wbw[data-wb=\"wdoc1\"] .vb-dpv').scrollHeight - 400"))

    # ④ 집중모드
    page.evaluate("Docs.open('wdoc1')"); page.wait_for_timeout(1200)
    st = page.evaluate("[UI.dfocus !== false, document.querySelector('.vb-dscrim').classList.contains('on'), document.querySelector('.vb-doc [data-a=\"focus\"]').classList.contains('on'), document.querySelector('.vb-doc [data-a=\"focus\"]').textContent.trim(), [...document.querySelectorAll('.vb-doc .dtools [data-a=\"focus\"] svg path, .vb-doc .dtools [data-a=\"deco\"] svg path')].length >= 2]")
    check('집중모드 — 처음엔 켜짐(뒤 어둡게) · 단추 ‘집중모드’(달 그림) · ‘꾸미기’ 그림', st == [True, True, True, '집중모드', True], st)
    page.click('.vb-doc [data-a="focus"]'); page.wait_for_timeout(300)
    st = page.evaluate("[UI.dfocus, document.querySelector('.vb-dscrim').classList.contains('on'), getComputedStyle(document.querySelector('.vb-dscrim')).display, JSON.parse(localStorage.getItem('vbox.ui')).dfocus]")
    check('누르면 끔 — 뒤가 안 어두워짐 · 기억', st == [False, False, 'none', False], st)
    page.evaluate("Docs.close()"); page.evaluate("Docs.open('wdoc1')"); page.wait_for_timeout(900)
    check('다시 열어도 끈 채', page.evaluate("!document.querySelector('.vb-dscrim').classList.contains('on')"))
    page.click('.vb-doc [data-a="focus"]'); page.wait_for_timeout(200)
    check('다시 누르면 켬', page.evaluate("UI.dfocus === true && document.querySelector('.vb-dscrim').classList.contains('on')"))

    # ⑤ 꾸미기
    page.click('.vb-doc [data-a="deco"]'); page.wait_for_timeout(400)
    st = page.evaluate("(() => { const d = document.querySelector('.vb-deco'); return d ? [[...d.querySelectorAll('.vb-dk-bg .tcs')].map(b => b.dataset.v + (b.classList.contains('on') ? '*' : '')), [...d.querySelectorAll('.vb-dk-ink > button[data-v]')].map(b => b.textContent), !!d.querySelector('.vb-dk-sw .swb.more') && !d.querySelector('input[type=color]'), !!d.querySelector('input[type=range]'), [...d.querySelectorAll('.vb-dk-gap button')].length] : null; })()")
    check('꾸미기 창 — 내지 넷(줄이 기본) · 선 색 · 다른 색…(v2.10 작가 색 고르기 창) · 진하기 · 블록 사이', st == [['plain', 'lined*', 'gridp', 'staff'], ['연필', '잉크', '포인트 색'], True, True, 5], st)
    page.click('.vb-deco .vb-dk-bg .tcs[data-v="staff"]'); page.wait_for_timeout(200)
    page.click('.vb-deco .vb-dk-ink button[data-v="accent"]'); page.wait_for_timeout(200)
    page.evaluate("(() => { const r = document.querySelector('.vb-deco input[type=range]'); r.value = 35; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); })()"); page.wait_for_timeout(200)
    page.click('.vb-deco .vb-dk-gap button[data-v="50"]'); page.wait_for_timeout(300)
    st = page.evaluate("(() => { const db = document.getElementById('st-dbody'); const cs = db.style; return [JSON.stringify(S.items.wdoc1.deco), db.classList.contains('staff'), db.classList.contains('lined'), cs.getPropertyValue('--paper-ink'), cs.getPropertyValue('--paper-o'), cs.getPropertyValue('--blkgap'), getComputedStyle(db.querySelectorAll('.blk')[2]).marginTop]; })()")
    check('오선지 · 포인트 색 · 35% · 블록 사이 50% → 이 문서에만 · 바로 보임', st == ['{"bg":"staff","ink":"accent","opa":35,"gap":50}', True, False, 'var(--accent)', '35%', '14px', '14px'], st)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('Esc는 꾸미기 창만 닫음(문서 창은 그대로)', page.evaluate("[!!document.querySelector('.vb-deco'), !!document.querySelector('.vb-doc')]") == [False, True])
    page.evaluate("Docs.close()"); page.wait_for_timeout(700)
    st = page.evaluate("(() => { const pv = document.querySelector('#st-inner .wbw[data-wb=\"wdoc1\"] .vb-dpv'); return [pv.classList.contains('staff'), pv.style.getPropertyValue('--paper-o')]; })()")
    check('판 위 문서 위젯에도 같은 내지', st == [True, '35%'], st)
    n0 = page.evaluate("Undo.stack.length")
    page.evaluate("undo()"); page.wait_for_timeout(300)
    check('꾸밈도 되돌리기 한 번씩(블록 사이 50% → 이전)', page.evaluate("S.items.wdoc1.deco.gap === undefined && S.items.wdoc1.deco.bg === 'staff'") and n0 >= 4)
    page.evaluate("Docs.open('wdoc1')"); page.wait_for_timeout(900)
    page.click('.vb-doc [data-a="deco"]'); page.wait_for_timeout(300)
    page.click('.vb-deco [data-a="def"]'); page.wait_for_timeout(300)
    st = page.evaluate("(() => { const s = Store.settings(); return [s.docbg, s.docbgInk, s.docbgOpacity, s.blockGap]; })()")
    check('‘모든 문서 기본값’ → 함의 편집기 설정(conf)에', st == ['staff', 'accent', 35, 0], st)
    page.click('.vb-deco [data-a="reset"]'); page.wait_for_timeout(300)
    check('‘기본값으로’ → 이 문서 꾸밈을 지우고 기본값(이제 오선지)을 따름', page.evaluate("S.items.wdoc1.deco === null && document.getElementById('st-dbody').classList.contains('staff')"))
    page.mouse.click(30, 450); page.wait_for_timeout(300)
    check('바깥을 누르면 꾸미기 창 닫힘', page.evaluate("!document.querySelector('.vb-deco')"))
    page.evaluate("Docs.close()")

    # ⑦ 백업 파일에 문서 본문 · 가져오면 본문도
    st = page.evaluate("""(async () => { let blob = null; const ou = URL.createObjectURL; URL.createObjectURL = b => { blob = b; return 'blob:x'; }; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {}; await App.exportData(); URL.createObjectURL = ou; HTMLAnchorElement.prototype.click = oc; const j = JSON.parse(await blob.text()); return [!!j.bodies, j.bodies && j.bodies.wdoc1 && j.bodies.wdoc1.blocks.length, !!j.data.conf]; })()""")
    check('내보내기 — 백업 파일에 문서 본문(bodies) · 편집기 설정(conf)', st == [True, 24, True], st)
    st = page.evaluate("""(async () => { const j = { app: '영상함', v: 1, data: { items: { wdoc1: Object.assign({}, S.items.wdoc1) } }, bodies: { wdoc1: { blocks: [{ id: 'x1', type: 'h1', runs: [{ t: '가져온 본문' }] }], chars: 5 } } }; App.importData(j); await new Promise(r => setTimeout(r, 300)); const b = await Store.getBody('wdoc1'); const d = await Docs.body('wdoc1'); return [b.blocks[0].runs[0].t, d.blocks[0].runs[0].t]; })()""")
    check('가져오기 — 본문도 함에 · 화면도 새 본문', st == ['가져온 본문', '가져온 본문'], st)
    check('콘솔 오류 없음', not errs, errs)
    b.close(); srv.shutdown()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
