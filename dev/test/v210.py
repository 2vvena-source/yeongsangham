# v2.10 시험 — 작가 12/8 21:54 검수 반영:
#   ① 집중모드 — 더 어둡게(작가 .scrim .22 → .55)
#   ② 꾸미기 — 내지 선 색 ‘직접 고르기’를 작가 앱 색 고르기 창(picker.js)으로: 색 줄 끝 ‘…’ · 끄는 동안 바로 보임 · 적용 · 취소 · Esc는 색 창만 · 지금 색 동그라미
#   ③ 글 위젯 = 작가 앱 편집기(작업대 글 위젯 그대로) — 읽기만 편집기 · 누른 자리에서 고침 · 바깥 누르면 저장 · 마크다운 단축 · 굵게 · / 메뉴(잘리지 않게 위로 꺼냄) ·
#      예전 글 위젯(글만) 줄마다 문단 · 편집기 안 Ctrl+Z · 붙여넣기 · Delete는 편집기 몫 · 새로고침 뒤 그대로 · 지우면 정리 표 · 백업 본문 · 스크랩존 메모(붙여넣은 글)도
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
LONG = [{'id': f'b{i}', 'type': 'h1' if i == 0 else 'p', 'runs': [{'t': '문서' if i == 0 else f'{i}번째 문단'}]} for i in range(6)]
W = lambda wid: f"document.querySelector('#st-inner .wbw[data-wb=\"{wid}\"]')"

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=900, scale=1)
    page.goto(URL); page.wait_for_timeout(1400)

    # ① 집중모드 — 더 어둡게
    page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(500)
    page.evaluate("(() => { const z = Canvas.curZone(); tx(null, put => put('items', 'wdoc1', { kind: 'doc', zone: z.id, x: 700, y: 48, w: 320, h: 240, z: 50, hidden: false, name: '문서', prev: '문서', chars: 30, at: 1, createdAt: Date.now() }), { quiet: true }); })()")
    page.evaluate("Store.putBody('wdoc1', " + json.dumps({'blocks': LONG, 'chars': 30, 'at': 1}) + ")")
    page.evaluate("Docs.open('wdoc1')"); page.wait_for_timeout(2600)
    st = page.evaluate("[document.querySelector('.vb-dscrim').classList.contains('on'), getComputedStyle(document.querySelector('.vb-dscrim')).backgroundColor]")
    check('집중모드 — 켜면 뒤가 더 어둡게(v2.10.1 .7)', st == [True, 'rgba(28, 24, 16, 0.7)'], st)

    # ② 꾸미기 — 색 줄 끝 ‘…’ = 작가 앱 색 고르기 창
    page.click('.vb-doc [data-a="deco"]'); page.wait_for_timeout(400)
    st = page.evaluate("(() => { const d = document.querySelector('.vb-deco'); return [!!d.querySelector('input[type=color]'), !!d.querySelector('.vb-dk-sw .swb.more'), d.querySelector('.vb-dk-cur').hidden]; })()")
    check('꾸미기 — 브라우저 색 칸 대신 ‘…’(다른 색) · 지금 색 동그라미는 고른 색이 있을 때만', st == [False, True, True], st)
    page.click('.vb-deco .vb-dk-sw .swb.more'); page.wait_for_timeout(300)
    st = page.evaluate("(() => { const p = [...document.querySelectorAll('.pick')].find(x => !x.classList.contains('vb-deco')); return p ? [p.querySelector('.pk-h b').textContent, !!p.querySelector('.pk-sv'), !!p.querySelector('.pk-hue'), !!p.querySelector('.pk-hex'), !!p.querySelector('.pk-al'), !!document.querySelector('.vb-deco')] : null; })()")
    check('‘…’ → 작가 앱 색 고르기 창(색 면 · 색상 띠 · HEX — 투명도 없이) · 꾸미기 창은 그대로', st == ['내지 선 색', True, True, True, False, True], st)
    page.fill('.pick .pk-hex', 'C0392B'); page.dispatch_event('.pick .pk-hex', 'input'); page.wait_for_timeout(200)
    st = page.evaluate("[document.getElementById('st-dbody').style.getPropertyValue('--paper-ink'), JSON.stringify(S.items.wdoc1.deco || null)]")
    check('색을 고르는 동안 문서에 바로 보임(아직 안 적힘)', st[0].lower() == '#c0392b' and st[1] == 'null', st)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    st = page.evaluate("[!!(Picker.isOpen && Picker.isOpen()), !!document.querySelector('.vb-deco'), document.getElementById('st-dbody').style.getPropertyValue('--paper-ink'), JSON.stringify(S.items.wdoc1.deco || null)]")
    check('Esc → 색 창만 닫히고 원래 색으로(꾸미기 창 · 문서 창 그대로)', st == [False, True, 'var(--line-2)', 'null'], st)
    page.click('.vb-deco .vb-dk-sw .swb.more'); page.wait_for_timeout(300)
    page.fill('.pick .pk-hex', '2E86C1'); page.dispatch_event('.pick .pk-hex', 'input'); page.wait_for_timeout(100)
    page.click('.pick .pk-ok'); page.wait_for_timeout(300)
    st = page.evaluate("(() => { const c = document.querySelector('.vb-deco .vb-dk-cur'); return [JSON.stringify(S.items.wdoc1.deco), c.hidden, c.style.getPropertyValue('--c'), document.getElementById('st-dbody').style.getPropertyValue('--paper-ink'), !!document.querySelector('.vb-deco')]; })()")
    check('적용 → 이 문서 내지 선 색 · 지금 색 동그라미 · 꾸미기 창 그대로', st == ['{"ink":"#2e86c1"}', False, '#2e86c1', '#2e86c1', True], st)
    page.click('.vb-deco .vb-dk-sw .swb.more'); page.wait_for_timeout(300)
    st = page.evaluate("[S.items.wdoc1.deco.ink, document.querySelector('.pick .pk-hex').value, document.querySelector('.vb-deco .vb-dk-cur').classList.contains('on'), Undo.stack.length]")
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    st2 = page.evaluate("[S.items.wdoc1.deco.ink, Undo.stack.length, !!document.querySelector('.vb-deco')]")
    check('‘…’를 다시 열어도 고른 색 그대로(처음 값 = 지금 색) · 지금 색은 골라진 표 · 취소면 되돌리기 칸도 그대로', st[:3] == ['#2e86c1', '#2E86C1', True] and st2 == ['#2e86c1', st[3], True], [st, st2])
    page.click('.vb-deco .vb-dk-ink button[data-v="pencil"]'); page.wait_for_timeout(200)
    check('연필로 바꾸면 지금 색 동그라미는 걷힘(작가 앱 색 줄과 같게)', page.evaluate("S.items.wdoc1.deco.ink === 'pencil' && document.querySelector('.vb-deco .vb-dk-cur').hidden"))
    page.evaluate("Docs.close()"); page.wait_for_timeout(600)

    # ③ 글 위젯 — 예전 글 위젯(글만)은 편집기로 줄마다 문단
    page.evaluate("App.setSpace('video')"); page.wait_for_timeout(400)
    page.evaluate("(() => { const z = Canvas.curZone(); tx(null, put => put('items', 'wold', { kind: 'text', zone: z.id, x: 20, y: 48, w: 300, h: 180, z: 1, hidden: false, name: '', body: '첫 줄\\n둘째 줄', createdAt: 1 }), { quiet: true }); })()")
    page.wait_for_timeout(2000)
    st = page.evaluate(f"(() => {{ const h = {W('wold')}.querySelector('.wbw-ed'); return [h.classList.contains('edoc'), [...h.querySelectorAll('.blk .bt')].map(x => x.textContent), !!h.querySelector('[contenteditable=\"true\"]')]; }})()")
    check('예전 글 위젯(글만) → 읽기만 편집기 · 줄마다 문단', st == [True, ['첫 줄', '둘째 줄'], False], st)

    # 새 글 위젯 — 바로 편집기 · 마크다운 단축 · 굵게
    n0 = page.evaluate("Undo.stack.length")
    nid = page.evaluate("Canvas.addText(Canvas.curZone().id)"); page.wait_for_timeout(1500)
    check('＋ 글 위젯 → 바로 편집기(커서가 글 칸에)', page.evaluate(f"[Docs.textLive === '{nid}', document.activeElement.classList.contains('bt'), {W(nid)}.classList.contains('editing')]") == [True, True, True])
    page.keyboard.type('# 서윤'); page.keyboard.press('Enter'); page.keyboard.type('굵은 글'); page.keyboard.press('Shift+Home'); page.keyboard.press('Control+b'); page.keyboard.press('End'); page.keyboard.press('Enter')
    page.keyboard.type('+ 불릿'); page.wait_for_timeout(300)
    st = page.evaluate(f"[...{W(nid)}.querySelectorAll('.blk')].map(b => [...b.classList].find(c => c.startsWith('t-')) || '')")
    check('마크다운 단축 — # 제목 · + 불릿 (작가 편집기 그대로)', st[:3] == ['t-h1', 't-p', 't-bullet'], st)
    # / 메뉴 — 위젯에 잘리지 않게 화면 맨 위 층으로
    page.keyboard.press('Enter'); page.keyboard.press('Enter'); page.keyboard.type('/'); page.wait_for_timeout(400)
    st = page.evaluate(f"(() => {{ const m = document.querySelector('.slash'); if (!m) return null; const r = m.getBoundingClientRect(), wb = {W(nid)}.querySelector('.wbw-b').getBoundingClientRect(); return [m.parentElement === document.body, getComputedStyle(m).position, r.bottom <= innerHeight, r.bottom > wb.bottom, m.querySelectorAll('.mi').length > 5]; }})()")
    check('/ 메뉴 — 위젯 밖까지 다 보임(화면 맨 위 층)', st == [True, 'fixed', True, True, True], st)
    page.keyboard.type('인용'); page.wait_for_timeout(300); page.keyboard.press('Enter'); page.wait_for_timeout(300); page.keyboard.type('버리기엔 아까운 문장'); page.wait_for_timeout(200)
    check('/ 메뉴에서 고른 블록(인용)', page.evaluate(f"!!{W(nid)}.querySelector('.blk.k-quote') && !document.querySelector('.slash')"))
    # 편집기 안 Ctrl+Z · 붙여넣기 · Delete는 편집기 몫
    page.keyboard.press('Control+z'); page.wait_for_timeout(200)
    page.evaluate("(() => { const dt = new DataTransfer(); dt.setData('text/plain', 'https://youtu.be/dQw4w9WgXcQ'); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()"); page.wait_for_timeout(400)
    page.keyboard.press('Delete'); page.wait_for_timeout(200)
    st = page.evaluate(f"[Undo.stack.length, Object.values(S.items).filter(i => i.kind === 'video').length, !!S.items['{nid}'], Docs.textLive === '{nid}']")
    check('편집기 안 Ctrl+Z · 붙여넣기 · Delete — 판 되돌리기 · 새 위젯 · 위젯 지우기가 아님', st == [n0 + 1, 0, True, True], st)
    # 바깥 누르기 → 저장하고 읽기로
    page.mouse.click(1000, 700); page.wait_for_timeout(1200)
    st = page.evaluate(f"(() => {{ const w = S.items['{nid}'], e = {W(nid)}, h = e.querySelector('.wbw-ed'); const b = (window.__fbStore.bodies || {{}})['{nid}']; return [Docs.textLive, e.classList.contains('editing'), w.body.split('\\n')[0], !!w.at, !!b && b.blocks.length >= 3, !!h.querySelector('.blk.k-h1'), !!h.querySelector('.blk.t-bullet'), !h.querySelector('[contenteditable=\"true\"]')]; }})()")
    check('바깥을 누르면 저장 → 읽기만(제목 · 불릿 서식 그대로) · 위젯 글(body)도', st == [None, False, '서윤', True, True, True, True, True], st)
    # 다시 누르면 그 자리에서
    r = page.locator(f'#st-inner .wbw[data-wb="{nid}"] .blk.k-h1 .bt').bounding_box()
    page.mouse.click(r['x'] + 4, r['y'] + r['height'] / 2); page.wait_for_timeout(1000)
    st = page.evaluate(f"[Docs.textLive === '{nid}', document.activeElement.closest('.blk') && document.activeElement.closest('.blk').classList.contains('k-h1'), getSelection().anchorOffset <= 1]")
    check('다시 누르면 누른 자리(제목 앞)에서 고침', st == [True, True, True], st)
    page.keyboard.type('★'); page.wait_for_timeout(100)
    # 다른 글 위젯을 누르면 앞 위젯은 저장 · 그 위젯이 편집기로
    r = page.locator('#st-inner .wbw[data-wb="wold"] .blk .bt').nth(1).bounding_box()
    page.mouse.click(r['x'] + r['width'] + 6, r['y'] + r['height'] / 2); page.wait_for_timeout(1300)
    st = page.evaluate(f"[Docs.textLive, S.items['{nid}'].body.split('\\n')[0]]")
    check('다른 글 위젯을 누르면 — 앞 것은 저장(★서윤) · 누른 위젯이 편집기로', st == ['wold', '★서윤'], st)
    page.keyboard.type(' 더함'); page.wait_for_timeout(200)
    page.mouse.click(1000, 700); page.wait_for_timeout(1200)
    st = page.evaluate("[S.items.wold.body, !!S.items.wold.at, !!(window.__fbStore.bodies || {}).wold]")
    check('예전 글 위젯도 고치면 본문으로 저장(글만은 함께 고침)', st == ['첫 줄\n둘째 줄 더함', True, True], st)
    # 이름표 · 메뉴 그대로
    page.locator(f'#st-inner .wbw[data-wb="{nid}"] .wbw-h').click(button='right'); page.wait_for_timeout(300)
    check('머리 우클릭 메뉴 그대로', page.evaluate("!!document.querySelector('.menu')"))
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # 새로고침 뒤 그대로
    page.reload(); page.wait_for_timeout(2600)
    st = page.evaluate(f"(() => {{ const e = {W(nid)}; const h = e && e.querySelector('.wbw-ed'); return h ? [h.classList.contains('edoc'), !!h.querySelector('.blk.k-h1'), h.querySelector('.blk.k-h1 .bt').textContent] : null; }})()")
    check('새로고침 뒤에도 서식 그대로', st == [True, True, '★서윤'], st)

    # 다른 기기에서 고침(위젯이 먼저 오고 본문은 조금 뒤) → 다시 읽어 새 글
    page.evaluate(f"""(() => {{ const w = S.items['{nid}']; const at = Date.now(); window.__fbStore.bodies['{nid}'] = {{ blocks: [{{ id: 'r1', type: 'h2', runs: [{{ t: '다른 기기' }}] }}], chars: 4, at }}; Store.write('items', '{nid}', Object.assign({{}}, w, {{ body: '다른 기기', at }})); }})()""")
    page.wait_for_timeout(2200)
    check('다른 기기가 고친 글 — 새 본문으로 다시 그림', page.evaluate(f"(() => {{ const h = {W(nid)}.querySelector('.wbw-ed'); return !!h.querySelector('.blk.k-h2') && h.textContent.includes('다른 기기'); }})()"))

    # 지우면 정리 표 · 백업 본문
    st = page.evaluate("""(async () => { let blob = null; const ou = URL.createObjectURL; URL.createObjectURL = b => { blob = b; return 'blob:x'; }; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {}; await App.exportData(); URL.createObjectURL = ou; HTMLAnchorElement.prototype.click = oc; const j = JSON.parse(await blob.text()); return Object.keys(j.bodies || {}).sort(); })()""")
    check('내보내기 — 고친 글 위젯 본문도 백업 파일에', st == sorted([nid, 'wdoc1', 'wold']), st)
    page.evaluate(f"tx('지우기', put => put('items', '{nid}', null))"); page.wait_for_timeout(300)
    st = page.evaluate(f"Object.values(S.gone).map(g => g.ref)")
    check('고친 글 위젯을 지우면 정리 표(하루 뒤 본문도 지움)', f'd:{nid}' in st, st)

    # 스크랩존 — 붙여넣은 글(메모)도 편집기로
    page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(500)
    band = page.locator('#st-inner .secband').first.bounding_box(); page.mouse.move(band['x'] + 60, band['y'] + 300)
    page.evaluate("(() => { const dt = new DataTransfer(); dt.setData('text/plain', '메모 첫 줄\\n메모 둘째 줄'); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()"); page.wait_for_timeout(1500)
    st = page.evaluate("(() => { const w = Object.values(S.items).find(i => i.kind === 'text' && (i.body || '').startsWith('메모 첫')); const h = w && document.querySelector(`#st-inner .wbw[data-wb=\"${w.id}\"] .wbw-ed`); return h ? [h.classList.contains('edoc'), h.querySelectorAll('.blk').length] : null; })()")
    check('스크랩존 — 붙여넣은 글(메모)도 편집기로 · 줄마다 문단', st == [True, 2], st)
    check('콘솔 오류 없음', not errs, errs)
    b.close(); srv.shutdown()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
