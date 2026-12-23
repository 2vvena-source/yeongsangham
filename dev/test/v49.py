# v4.9 시험 — 휴지통(작가 12/10 19:46 ‘여는 곳: 가 · 상자에서 뺀 영상은 넣지 않음’ · trash.js — 판에서 지운 위젯이 30일)
#   ① 지우면 휴지통에: 레이어 창 휴지통 · 여러 개 지우기 → items에서 빠지고 trash 칸에(위젯 · 있던 곳 · 지운 때) · Ctrl+Z로 물리면 휴지통에서도 빠짐 · 다시 하기
#      상자에서 뺀 줄 · 타래 창에서 지운 장 · 올리는 중인 파일은 안 들어감 · 타래는 장째 한 줄
#   ② 여는 곳: 차례 ‘공용’의 휴지통 타일(안내 다음) · 톱니 › 휴지통(개수)
#   ③ 창: 설명 글 · ‘지운 것 n개’ · 새로 지운 것부터 · 줄 = 이름 · 있던 곳 · 지운 날 · 남은 날 · 되살리기 · ×
#   ④ 되살리기: 있던 구역 · 자리 · 맨 위 · 닫아 둔 것은 켜서 · 타래는 장째 · 알림(가서 보기 · 되돌리기) · 구역이 없어졌으면 지금 구역의 빈 자리 · 다른 공간 것은 그 공간에(가서 보기 = 공간부터)
#   ⑤ 고르기: 줄을 눌러 고름 · 전부 ↔ 전부 풀기 · n개 되살리기(되돌리기 한 번) · Esc = 고르기만 끝
#   ⑥ 완전히 지우기: × → 묻고 → 되돌리기에 안 올라감 · 그림 · 본문은 휴지통에 있는 동안 그대로(정리 표에 없음 · sweep해도 남음) → 완전히 지우면 정리 표 → 하루 뒤 저장소에서 · 모두 비우기
#   ⑦ 30일: 지난 것은 저절로(expire · 새로고침 뒤) · 남은 날 글
#   ⑧ 다른 기기가 지운 것이 열린 창에 · 새로고침해도 그대로 · 백업 칸에는 없음
#   ⑨ 폰: ☰ 차례의 휴지통 → 창이 화면 안 · 남은 날은 작은 글 줄 · 되살리기
import os, sys, json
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
AND_UA = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
DAY = 24 * 3600 * 1000
PNG1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

def seed_js(Z):
    v = lambda i, x, y, vid, t, z: f"put('items', '{i}', {{ kind: 'video', zone: '{Z}', x: {x}, y: {y}, w: 300, h: 268, z: {z}, hidden: false, vid: '{vid}', kind2: 'video', url: 'https://www.youtube.com/watch?v={vid}', title: '{t}', tguess: false, channel: '채널 가', dur: '3:33', thumb: null, memo: '', createdAt: Date.now() - {9000 - z * 1000} }});"
    return "tx(null, put => {" + v('wv1', 24, 40, 'dQw4w9WgXcQ', '비 오는 날 재즈', 1) + v('wv2', 344, 40, 'kJQP7kiw5Fk', '집중할 때 듣는 피아노', 2) + v('wv3', 664, 40, 'aBcDeFgHiJk', '잠들기 전 빗소리', 3) + f"""
      put('items', 'wt1', {{ kind: 'text', zone: '{Z}', x: 24, y: 340, w: 300, h: 180, z: 4, hidden: false, name: '우산 장면 메모', body: '비가 온다', memo: '', createdAt: Date.now() - 4000 }});
      put('items', 'wtr', {{ kind: 'tarae', zone: '{Z}', x: 344, y: 340, w: 300, h: 256, z: 5, hidden: false, name: '고백 장면 모음', createdAt: Date.now() - 3000 }});
      put('items', 'pg1', {{ kind: 'video', tarae: 'wtr', o: 1, vid: 'pl000000001', title: '장 하나', createdAt: Date.now() - 2900 }});
      put('items', 'pg2', {{ kind: 'video', tarae: 'wtr', prev: 'pg1', o: 2, vid: 'pl000000002', title: '장 둘', createdAt: Date.now() - 2800 }});
      put('items', 'pg3', {{ kind: 'text', tarae: 'wtr', prev: 'pg2', o: 3, body: '사이 메모', createdAt: Date.now() - 2700 }});
    }}, {{ quiet: true, raw: true }}); Undo.stack.length = 0; Undo.redo.length = 0;"""

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1000, scale=1)
    ctx.add_init_script(TOASTS)
    W = page.evaluate
    last_toast = lambda: (W("window.__toasts.slice()") or [''])[-1]
    acts = lambda: W("[...document.querySelectorAll('#toast.on .tact')].map(b => b.textContent)")
    live = lambda: sorted(W("Object.values(S.items).filter(i => i.kind && i.zone).map(i => i.id)"))
    trash = lambda: W("Trash.list().map(e => e.id)")
    rows = lambda: W("[...document.querySelectorAll('.dlg.tm .tm-r')].map(r => r.dataset.id)")
    top = lambda: W("(() => { const t = document.querySelector('.dlg.tm .tm-top'); return t ? [(t.querySelector('b') || {}).textContent || '', ...[...t.querySelectorAll('button')].map(b => b.textContent.trim())] : null; })()")
    is_open = lambda: W("!!document.querySelector('.dlg.tm')")
    def close_dlg():
        if is_open(): page.click('.dlg.tm .dlg-ft .ibtn.primary'); page.wait_for_timeout(250)
    page.goto(URL); page.wait_for_timeout(1500)
    Z = W("Canvas.curZone().id")
    W(seed_js(Z)); page.wait_for_timeout(500)
    check('씨앗 — 판에 위젯 다섯(영상 셋 · 글 · 타래) · 타래 안에 장 셋', live() == ['wt1', 'wtr', 'wv1', 'wv2', 'wv3'] and W("Tarae.raw('wtr').length") == 3, live())

    # ---------- ① 지우면 휴지통에 ----------
    W("Layers.open(true)"); page.wait_for_timeout(350)
    r1 = page.locator('#wbl .wbl-r[data-id="wv1"]'); r1.hover(); r1.locator('.tr').click(); page.wait_for_timeout(400)
    e1 = W("(() => { const e = S.trash.wv1; return e ? [e.id, e.w.id, e.w.title, e.w.zone, e.where, e.sp, Array.isArray(e.pages) && e.pages.length, Math.abs(Date.now() - e.at) < 5000] : null; })()")
    check('레이어 창 휴지통 → 판에서 빠지고 휴지통 칸에(위젯 그대로 · 있던 곳 · 공간 · 지운 때)', 'wv1' not in live() and not W("!!S.items.wv1") and e1 == ['wv1', 'wv1', '비 오는 날 재즈', Z, '영상함 › 지금 볼 것 › 기본', 'video', 0, True], e1)
    check('알림은 그대로 — ‘…지웠어요’ + 되돌리기', '‘비 오는 날 재즈’를 지웠어요' in last_toast() and acts() == ['되돌리기'], [last_toast(), acts()])
    page.wait_for_timeout(200)
    check('저장소의 trash 칸에도(다른 기기 · 새로고침용)', W("Object.keys(window.__fbStore.trash || {})") == ['wv1'] and W("!(window.__fbStore.items || {}).wv1"), W("Object.keys(window.__fbStore.trash || {})"))
    page.keyboard.press('Control+z'); page.wait_for_timeout(400)
    check('Ctrl+Z — 위젯이 돌아오고 휴지통에서도 빠짐', 'wv1' in live() and trash() == [] and W("S.items.wv1.x") == 24, [live(), trash()])
    page.keyboard.press('Control+Shift+z'); page.wait_for_timeout(400)
    check('다시 하기 — 다시 휴지통으로', 'wv1' not in live() and trash() == ['wv1'], [live(), trash()])
    page.keyboard.press('Control+z'); page.wait_for_timeout(400)
    r = W("Canvas.removeWidgets(['wv1', 'wv2'])"); page.wait_for_timeout(400)
    check('여러 개 지우기 → 위젯마다 휴지통 줄 하나(되돌리기는 한 번)', r == {'n': 2, 'pages': 0} and sorted(trash()) == ['wv1', 'wv2'] and W("Undo.stack.length") == 1, [r, trash(), W("Undo.stack.length")])
    W("undo()"); page.wait_for_timeout(400)
    check('되돌리기 한 번에 둘 다 돌아옴 · 휴지통 비움', live() == ['wt1', 'wtr', 'wv1', 'wv2', 'wv3'] and trash() == [], [live(), trash()])
    # 상자에서 뺀 줄은 안 들어감
    W("Box.ingest('https://youtu.be/pl000000003')"); page.wait_for_timeout(1500)
    bid = W("M.boxRows()[0].id"); W(f"Box.remove('{bid}')"); page.wait_for_timeout(300)
    check('상자에서 뺀 영상은 휴지통에 안 들어감', W("M.boxRows().length") == 0 and trash() == [], trash())
    # 타래 창에서 지운 장은 안 들어감 · 타래 위젯은 장째 한 줄
    W("Tarae.removePage('pg2')"); page.wait_for_timeout(400)
    check('타래 창에서 지운 장은 휴지통에 안 들어감(되돌리기로)', not W("!!S.items.pg2") and trash() == [] and W("Tarae.raw('wtr').length") == 2, trash())
    W("undo()"); page.wait_for_timeout(400)
    W("Canvas.removeWidget('wtr')"); page.wait_for_timeout(400)
    et = W("(() => { const e = S.trash.wtr; return e ? [e.w.kind, e.pages.map(p => p.id).sort(), Trash.nameOf(e)] : null; })()")
    check('타래를 지우면 장째 휴지통 한 줄 — 이름 ‘… — 타래(안의 2장 · 메모 1)’ · 장도 items에서 빠짐', et == ['tarae', ['pg1', 'pg2', 'pg3'], '고백 장면 모음 — 타래(안의 2장 · 메모 1)'] and not W("!!S.items.pg1 || !!S.items.pg2 || !!S.items.pg3 || !!S.items.wtr") and trash() == ['wtr'], et)
    # 올리는 중인 파일은 그냥 지움
    W(f"tx(null, put => put('items', 'wup', {{ kind: 'file', zone: '{Z}', x: 700, y: 400, w: 300, h: 96, z: 9, hidden: false, name: '올리는 중.zip', size: 10, state: 'up', path: 'files/wup', createdAt: Date.now() }}), {{ quiet: true, raw: true }})"); page.wait_for_timeout(200)
    W("Canvas.removeWidget('wup')"); page.wait_for_timeout(300)
    check('올리는 중인 파일은 휴지통에 안 들어감', not W("!!S.items.wup") and trash() == ['wtr'], trash())
    W("Canvas.removeWidget('wt1')"); page.wait_for_timeout(300)
    W("Canvas.removeWidget('wv3')"); page.wait_for_timeout(300)
    check('새로 지운 것부터(영상 셋 → 글 → 타래)', trash() == ['wv3', 'wt1', 'wtr'], trash())
    W("Layers.open(false)"); page.wait_for_timeout(200)

    # ---------- ② 여는 곳 ----------
    toc = W("[...document.querySelectorAll('#toc > *')].map(e => e.matches('.tsep') ? '—' + e.textContent.trim() : e.textContent.trim())")
    check('차례 — ‘공용’ 아래 안내 다음에 휴지통 타일(맨 끝 — v6.0부터 사이에 타임라인)', toc[-1] == '휴지통' and '—공용' in toc and toc.index('안내') > toc.index('—공용') and toc[toc.index('안내') + 1:-1] in ([], ['타임라인'], ['타임라인', '사전', '돌아보기']) and W("!!document.querySelector('#toc [data-trash] .tile svg')"), toc)
    check('휴지통 타일 덧말에 지금 개수', '지금 3개' in W("document.querySelector('#toc [data-trash]').title"), W("document.querySelector('#toc [data-trash]').title"))
    page.click('#gear'); page.wait_for_timeout(250)
    ml = W("[...document.querySelectorAll('body > .menu [role=menuitem]')].map(e => e.textContent.trim())")
    i_tr = next((i for i, t in enumerate(ml) if t.startswith('휴지통')), -1)
    check('톱니 메뉴 — ‘가져오기’ 다음 줄에 휴지통(개수)', i_tr > 0 and ml[i_tr - 1].startswith('가져오기') and ml[i_tr] == '휴지통3개', ml)
    page.locator('body > .menu [role=menuitem]', has_text='휴지통').click(); page.wait_for_timeout(400)
    check('톱니 › 휴지통 → 휴지통 창', is_open() and W("document.querySelector('.dlg.tm h3').textContent") == '휴지통')
    close_dlg()
    check('닫기 단추로 닫힘', not is_open())
    page.click('#toc [data-trash]'); page.wait_for_timeout(400)
    check('차례의 휴지통 타일 → 휴지통 창', is_open())

    # ---------- ③ 창 ----------
    check('설명 글 — 30일 동안 · 저절로 비워짐', W("document.querySelector('.dlg.tm .dlg-t p').textContent") == '지운 것은 30일 동안 여기 있어요. 그 뒤에는 저절로 비워져요.')
    check('위 줄 — ‘지운 것 3개’ · 고르기 · 모두 비우기', top() == ['지운 것 3개', '고르기', '모두 비우기'], top())
    check('줄 차례 = 새로 지운 것부터', rows() == ['wv3', 'wt1', 'wtr'], rows())
    r0 = W("(() => { const r = document.querySelector('.dlg.tm .tm-r'); return [r.querySelector('.tm-tx b').textContent, r.querySelector('.tm-tx small').textContent, r.querySelector('.tm-left').textContent, !!r.querySelector('.tm-th img'), r.querySelector('.tm-re').textContent.trim(), r.querySelector('.tm-x').getAttribute('aria-label')]; })()")
    check('줄 — 이름 · 있던 곳 · 오늘 지움 · 30일 남음 · 썸네일 · 되살리기 · ×(완전히 지우기)', r0 == ['잠들기 전 빗소리', '영상함 › 지금 볼 것 › 기본 · 오늘 지움 · 30일 남음', '30일 남음', True, '되살리기', '완전히 지우기'], r0)
    check('PC에서는 남은 날이 알약에만 보임(작은 글의 덧글은 숨김)', W("getComputedStyle(document.querySelector('.dlg.tm .tm-tx small i')).display") == 'none' and W("getComputedStyle(document.querySelector('.dlg.tm .tm-left')).display") != 'none')
    kinds = W("[...document.querySelectorAll('.dlg.tm .tm-r')].map(r => [r.querySelector('.tm-tx b').textContent, !!r.querySelector('.tm-th img'), !!r.querySelector('.tm-th svg')])")
    check('글 · 타래 줄은 그림 대신 종류 아이콘 · 타래 이름에 장 수', kinds[1] == ['우산 장면 메모', False, True] and kinds[2] == ['고백 장면 모음 — 타래(안의 2장 · 메모 1)', False, True], kinds)
    W("Store.write('trash', 'wt1', Object.assign({}, S.trash.wt1, { at: Date.now() - 3 * 86400000 - 3600000 })); App.render()"); page.wait_for_timeout(300)
    r3 = W("(() => { const r = document.querySelector('.dlg.tm .tm-r[data-id=wt1]'); return [r.querySelector('.tm-tx small').textContent, r.querySelector('.tm-left').textContent]; })()")
    check('사흘 전에 지운 것 — ‘3일 전 지움’ · ‘27일 남음’ · 차례는 뒤로', r3 == ['영상함 › 지금 볼 것 › 기본 · 3일 전 지움 · 27일 남음', '27일 남음'] and rows() == ['wv3', 'wtr', 'wt1'], [r3, rows()])
    g = W("(() => { const d = document.querySelector('.dlg.tm').getBoundingClientRect(), l = document.querySelector('.dlg.tm .tm-list'); return [Math.round(d.width), d.bottom <= innerHeight - 60, getComputedStyle(l).overflowY, document.querySelector('.dlg.tm').parentElement.classList.contains('tm-bd')]; })()")
    check('창 폭 640 · 아래 띠(알림 자리)를 비움 · 줄 칸만 굴림', g[0] == 640 and g[1] and g[2] == 'auto' and g[3], g)

    # ---------- ④ 되살리기 ----------
    page.click('.dlg.tm .tm-r[data-id=wv3] .tm-re'); page.wait_for_timeout(450)
    st = W(f"(() => {{ const w = S.items.wv3; return w ? [w.zone === '{Z}', w.x, w.y, w.z > Math.max(0, ...M.itemsOf('{Z}').filter(i => i.id !== 'wv3').map(i => i.z || 0)), w.hidden, 'trashed' in w] : null; }})()")
    check('되살리기 → 있던 구역 · 있던 자리 · 맨 위 · 휴지통에서 빠짐 · 창은 그대로', st == [True, 664, 40, True, False, False] and trash() == ['wtr', 'wt1'] and rows() == ['wtr', 'wt1'] and is_open() and top()[0] == '지운 것 2개', [st, trash(), top()])
    check('알림 — ‘…되살렸어요’ + 가서 보기 · 되돌리기', last_toast() == '‘잠들기 전 빗소리’를 되살렸어요' and acts() == ['가서 보기', '되돌리기'], [last_toast(), acts()])
    check('되살린 위젯이 판에 다시 그려짐', W("!!document.querySelector('#st-inner .wbw[data-wb=wv3]')"))
    page.locator('#toast .tact', has_text='되돌리기').click(); page.wait_for_timeout(450)
    check('알림의 되돌리기 → 다시 휴지통(지운 때는 그대로)', 'wv3' not in live() and rows() == ['wv3', 'wtr', 'wt1'], rows())
    # 타래 — 장째
    page.click('.dlg.tm .tm-r[data-id=wtr] .tm-re'); page.wait_for_timeout(450)
    check('타래 되살리기 → 장 셋도 함께 · 차례 그대로', 'wtr' in live() and W("Tarae.line('wtr').map(p => p.id)") == ['pg1', 'pg2', 'pg3'] and W("Undo.stack.length >= 1"), W("Tarae.raw('wtr').map(p => p.id)"))
    check('알림 이름은 타래 이름만', last_toast() == '‘고백 장면 모음’을 되살렸어요', last_toast())
    # 가서 보기
    page.click('.dlg.tm .tm-r[data-id=wv3] .tm-re'); page.wait_for_timeout(400)
    page.locator('#toast .tact', has_text='가서 보기').click(); page.wait_for_timeout(600)
    check('가서 보기 → 창이 닫히고 그 위젯을 고름', not is_open() and W("Canvas.V.sel") == 'wv3', [is_open(), W("Canvas.V.sel")])
    # 닫아 둔 것을 지웠다 되살리면 켜짐
    W("Canvas.closeWidget('wv2')"); page.wait_for_timeout(250); W("Canvas.removeWidget('wv2')"); page.wait_for_timeout(300)
    check('닫아 둔 위젯도 휴지통에(닫힌 채로 적어 둠)', W("S.trash.wv2.w.hidden") is True)
    W("Trash.restore(['wv2'])"); page.wait_for_timeout(350)
    check('되살리면 켜서 돌려줌', W("S.items.wv2.hidden") is False and W("!!document.querySelector('#st-inner .wbw[data-wb=wv2]')"))
    # 있던 구역이 없어진 것 — 지금 구역의 빈 자리에
    Z2 = W(f"(() => {{ const id = uid('z'); tx(null, put => {{ put('zones', id, {{ tab: S.zones['{Z}'].tab, name: '둘째 구역', order: 2048, createdAt: Date.now() }}); put('items', 'wz1', {{ kind: 'video', zone: id, x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'pl000000003', title: '구역과 함께 사라진 영상', createdAt: Date.now() }}); }}, {{ quiet: true, raw: true }}); return id; }})()"); page.wait_for_timeout(300)
    W("Canvas.removeWidget('wz1')"); page.wait_for_timeout(300)
    check('둘째 구역의 위젯 — 있던 곳 글에 구역 이름까지(탭과 이름이 다를 때)', W("S.trash.wz1.where") == '영상함 › 지금 볼 것 › 기본 › 둘째 구역', W("S.trash.wz1.where"))
    W(f"tx(null, (put, del) => del('zones', '{Z2}'), {{ quiet: true }}); Canvas.setZone('{Z}')"); page.wait_for_timeout(300)
    page.click('#toc [data-trash]'); page.wait_for_timeout(400)
    page.click('.dlg.tm .tm-r[data-id=wz1] .tm-re'); page.wait_for_timeout(450)
    st = W(f"(() => {{ const w = S.items.wz1; if (!w) return null; const hit = Object.values(S.items).filter(i => i.zone === w.zone && i.id !== w.id && !i.hidden).some(i => w.x < i.x + i.w && w.x + w.w > i.x && w.y < i.y + i.h && w.y + w.h > i.y); return [w.zone === '{Z}', hit]; }})()")
    check('있던 구역이 없어졌으면 지금 보는 구역의 빈 자리에(다른 위젯과 겹치지 않게)', st == [True, False], st)
    check('알림 — ‘있던 구역이 없어 ‘기본’에 놓았어요’', last_toast() == '‘구역과 함께 사라진 영상’을 되살렸어요 — 있던 구역이 없어 ‘기본’에 놓았어요', last_toast())
    close_dlg()
    # 그룹 안의 위젯 — 그룹이 있으면 그 안으로 · 없어졌으면 구역 판으로
    W(f"tx(null, put => {{ put('groups', 'g1', {{ zone: '{Z}', x: 700, y: 640, w: 360, h: 340, name: '묶음', hue: 0, z: 20, createdAt: Date.now() }}); put('items', 'wg1', {{ kind: 'video', zone: '{Z}', group: 'g1', x: 16, y: 16, w: 300, h: 268, z: 1, hidden: false, vid: 'gggggggggg1', title: '그룹 안 영상', createdAt: Date.now() }}); put('items', 'wg2', {{ kind: 'video', zone: '{Z}', group: 'g1', x: 16, y: 300, w: 300, h: 268, z: 2, hidden: false, vid: 'gggggggggg2', title: '그룹 안 영상 둘', createdAt: Date.now() }}); }}, {{ quiet: true, raw: true }})"); page.wait_for_timeout(300)
    W("Canvas.removeWidgets(['wg1', 'wg2'])"); page.wait_for_timeout(300)
    W("Trash.restore(['wg1'])"); page.wait_for_timeout(300)
    check('그룹 안에서 지운 것 — 그룹이 있으면 그 안 제자리로', W("[S.items.wg1.group, S.items.wg1.x, S.items.wg1.y]") == ['g1', 16, 16] and W("M.membersOf('g1').map(i => i.id)") == ['wg1'])
    W("tx(null, (put, del) => del('groups', 'g1'), { quiet: true })"); page.wait_for_timeout(200)
    W("Trash.restore(['wg2'])"); page.wait_for_timeout(300)
    check('그룹이 없어졌으면 구역 판의 것으로(group 칸 지움)', W("'group' in S.items.wg2") is False and W(f"S.items.wg2.zone === '{Z}'"))
    W("Canvas.removeWidgets(['wg1', 'wg2', 'wz1'])"); page.wait_for_timeout(300); W("Trash.purge(['wg1', 'wg2', 'wz1'])"); page.wait_for_timeout(300)
    # 다른 공간(스크랩존)의 것
    W("App.setSpace('scrap')"); page.wait_for_timeout(700)
    ZS = W("Canvas.curZone().id")
    W(f"window.__fbStore.blobs = Object.assign(window.__fbStore.blobs || {{}}, {{ bx1: {{ data: '{PNG1}' }} }});")
    W(f"""tx(null, put => {{
      put('items', 'lk1', {{ kind: 'link', zone: '{ZS}', x: 24, y: 40, w: 300, h: 96, z: 1, hidden: false, url: 'https://example.com/cliche', title: '로맨스 판타지 클리셰 50선', desc: '', image: '', icon: '', memo: '', createdAt: Date.now() }});
      put('items', 'im1', {{ kind: 'image', zone: '{ZS}', x: 344, y: 40, w: 300, h: 220, z: 2, hidden: false, name: '우산 그림', blob: 'bx1', ow: 1, oh: 1, memo: '', createdAt: Date.now() }});
      put('items', 'dc1', {{ kind: 'doc', zone: '{ZS}', x: 664, y: 40, w: 300, h: 220, z: 3, hidden: false, name: '설정 문서', prev: '첫 줄', chars: 3, at: Date.now(), createdAt: Date.now() }});
    }}, {{ quiet: true, raw: true }})"""); page.wait_for_timeout(300)
    W("Store.putBody('dc1', { blocks: [{ type: 'p', text: '첫 줄' }], chars: 3, at: Date.now() })"); page.wait_for_timeout(200)
    W("Canvas.removeWidgets(['lk1', 'im1', 'dc1'])"); page.wait_for_timeout(400)
    check('스크랩존의 링크 · 그림 · 문서도 휴지통에 — 있던 곳 ‘스크랩존 › …’', sorted(W("['lk1', 'im1', 'dc1'].map(id => S.trash[id] && S.trash[id].sp + '|' + S.trash[id].where)")) == sorted(['scrap|스크랩존 › 열어 둔 창 › 기본'] * 3), W("S.trash.lk1 && S.trash.lk1.where"))
    check('그림 · 문서는 휴지통에 있는 동안 정리 표에 없음', W("Object.values(S.gone || {}).map(g => g.ref)") == [], W("Object.values(S.gone || {}).map(g => g.ref)"))
    W("App.setSpace('video')"); page.wait_for_timeout(600)
    page.click('#toc [data-trash]'); page.wait_for_timeout(500)
    th = W("[...document.querySelectorAll('.dlg.tm .tm-r')].map(r => [r.dataset.id, !!r.querySelector('.tm-th img'), (r.querySelector('.tm-th img') || {}).src || ''])")
    im = [t for t in th if t[0] == 'im1'][0]
    check('휴지통 줄 — 그림 위젯은 함의 그림 칸에서 불러온 그림', im[1] and im[2].startswith('data:image/png'), th)
    check('링크 · 문서 줄은 종류 아이콘(빈칸 아님)', W("['lk1', 'dc1'].map(id => { const s = document.querySelector(`.dlg.tm .tm-r[data-id=${id}] .tm-th svg`); return !!s && s.innerHTML.length > 20; })") == [True, True])
    page.click('.dlg.tm .tm-r[data-id=lk1] .tm-re'); page.wait_for_timeout(450)
    check('영상함을 보던 중 스크랩존 것을 되살림 → 그 공간 제자리에(지금 화면은 영상함 그대로)', W(f"S.items.lk1.zone === '{ZS}'") and W("M.space()") == 'video' and last_toast() == '‘로맨스 판타지 클리셰 50선’을 되살렸어요', [W("M.space()"), last_toast()])
    page.locator('#toast .tact', has_text='가서 보기').click(); page.wait_for_timeout(800)
    check('가서 보기 → 스크랩존으로 바꿔 그 위젯으로', W("M.space()") == 'scrap' and W("Canvas.V.sel") == 'lk1' and not is_open(), [W("M.space()"), W("Canvas.V.sel")])
    W("App.setSpace('video')"); page.wait_for_timeout(600)

    # ---------- ⑤ 고르기 ----------
    W("Canvas.removeWidgets(['wv1', 'wv2', 'wv3'])"); page.wait_for_timeout(400)
    page.click('#toc [data-trash]'); page.wait_for_timeout(400)
    n0 = len(rows())
    page.click('.dlg.tm [data-a=pick]'); page.wait_for_timeout(250)
    check('고르기 → 위 줄이 ‘눌러서 고르세요 · 전부 · 되살리기(못 누름) · 끝’ · 줄마다 동그라미 · 줄의 단추는 숨김', top() == ['눌러서 고르세요', '전부', '되살리기', '끝'] and W("document.querySelector('.dlg.tm [data-a=re]').disabled") and W("getComputedStyle(document.querySelector('.dlg.tm .tm-ck')).display") == 'grid' and W("getComputedStyle(document.querySelector('.dlg.tm .tm-r .tm-re')).display") == 'none', top())
    page.click('.dlg.tm .tm-r[data-id=wv1]'); page.wait_for_timeout(200); page.click('.dlg.tm .tm-r[data-id=wv2] .tm-th'); page.wait_for_timeout(200)
    check('줄을 누르면 고름(둘) — ‘2개 고름 · 2개 되살리기’', top() == ['2개 고름', '전부', '2개 되살리기', '끝'] and sorted(W("[...document.querySelectorAll('.dlg.tm .tm-r.on')].map(r => r.dataset.id)")) == ['wv1', 'wv2'], top())
    page.click('.dlg.tm .tm-r[data-id=wv2]'); page.wait_for_timeout(200)
    check('다시 누르면 풀림', top()[0] == '1개 고름')
    page.click('.dlg.tm [data-a=all]'); page.wait_for_timeout(200)
    check('전부 → 다 고름 · 단추는 ‘전부 풀기’', top() == [f'{n0}개 고름', '전부 풀기', f'{n0}개 되살리기', '끝'], top())
    page.click('.dlg.tm [data-a=all]'); page.wait_for_timeout(200)
    check('전부 풀기 → 0', top()[0] == '눌러서 고르세요')
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    check('고르는 중 Esc = 고르기만 끝(창은 그대로)', is_open() and top()[1] == '고르기', top())
    page.click('.dlg.tm [data-a=pick]'); page.wait_for_timeout(200)
    for i in ('wv1', 'wv2', 'wv3'): page.click(f'.dlg.tm .tm-r[data-id={i}]'); page.wait_for_timeout(120)
    u0 = W("Undo.stack.length")
    page.click('.dlg.tm [data-a=re]'); page.wait_for_timeout(500)
    check('3개 되살리기 → 셋 다 판에 · 고르기 끝 · 되돌리기는 한 번', all(i in live() for i in ('wv1', 'wv2', 'wv3')) and top()[1] == '고르기' and W("Undo.stack.length") == u0 + 1 and last_toast() == '3개를 되살렸어요' and acts() == ['되돌리기'], [live(), top(), last_toast(), acts()])
    zz = W("['wv1', 'wv2', 'wv3'].map(id => S.items[id].z)")
    check('여러 개를 되살리면 겹친 차례가 서로 다름(먼저 지운 것이 아래)', len(set(zz)) == 3, zz)
    page.locator('#toast .tact', has_text='되돌리기').click(); page.wait_for_timeout(450)
    check('되돌리기 한 번 → 셋 다 다시 휴지통', not any(i in live() for i in ('wv1', 'wv2', 'wv3')) and len(rows()) == n0, rows())
    page.click('.dlg.tm [data-a=pick]'); page.wait_for_timeout(200); page.click('.dlg.tm [data-a=end]'); page.wait_for_timeout(200)
    check('끝 단추 → 고르기 끝', top()[1] == '고르기' and W("getComputedStyle(document.querySelector('.dlg.tm .tm-ck')).display") == 'none')

    # ---------- ⑥ 완전히 지우기 ----------
    u0 = W("Undo.stack.length")
    page.click('.dlg.tm .tm-r[data-id=im1] .tm-x'); page.wait_for_timeout(350)
    cf = W("(() => { const ds = [...document.querySelectorAll('.backdrop .dlg')]; const d = ds[ds.length - 1]; return [ds.length, d.querySelector('h3').textContent, d.querySelector('.dlg-t p').textContent, [...d.querySelectorAll('.dlg-ft .ibtn')].map(b => b.textContent.trim())]; })()")
    check('× → 묻는 창 ‘완전히 지우기 — …되돌릴 수 없어요’(취소 · 지우기)', cf == [2, '완전히 지우기', '‘우산 그림’을 완전히 지워요. 되돌릴 수 없어요.', ['취소', '지우기']], cf)
    page.locator('.backdrop .dlg').last.locator('.dlg-ft .ibtn', has_text='취소').click(); page.wait_for_timeout(250)
    check('취소 → 그대로', 'im1' in rows() and is_open())
    W("Scrap.sweep()"); page.wait_for_timeout(400)
    check('휴지통에 있는 그림은 정리(sweep)해도 그림 칸에 남음', W("!!(window.__fbStore.blobs || {}).bx1"))
    page.click('.dlg.tm .tm-r[data-id=im1] .tm-x'); page.wait_for_timeout(300)
    page.locator('.backdrop .dlg').last.locator('.dlg-ft .ibtn.primary').click(); page.wait_for_timeout(450)
    check('지우기 → 휴지통에서 빠짐 · 되돌리기에 안 올라감 · 알림', 'im1' not in rows() and not W("!!S.trash.im1") and W("Undo.stack.length") == u0 and last_toast() == '‘우산 그림’을 완전히 지웠어요' and is_open(), [rows(), last_toast()])
    check('완전히 지운 그림은 그때 정리 표에(b:그림)', W("(S.gone.im1 || {}).ref") == 'b:bx1', W("Object.values(S.gone || {}).map(g => g.ref)"))
    W("Store.write('gone', 'im1', Object.assign({}, S.gone.im1, { at: Date.now() - 25 * 3600 * 1000 }))"); W("Scrap.sweep()"); page.wait_for_timeout(500)
    check('하루 뒤 그림 칸에서 지움', W("[!!S.gone.im1, !!(window.__fbStore.blobs || {}).bx1]") == [False, False])
    check('문서는 아직 휴지통 — 본문 그대로', W("!!(window.__fbStore.bodies || {}).dc1") and W("!S.gone.dc1"))
    W("Trash.restore(['dc1'])"); page.wait_for_timeout(300)
    check('문서 되살리기 — 본문이 살아 있음', W("!!S.items.dc1") and W("!!(window.__fbStore.bodies || {}).dc1") and W("!S.gone.dc1"))
    W("Canvas.removeWidget('dc1')"); page.wait_for_timeout(300); W("Trash.purge(['dc1'])"); page.wait_for_timeout(300)
    check('문서를 완전히 지우면 정리 표에(d:id)', W("(S.gone.dc1 || {}).ref") == 'd:dc1')
    W("undo()"); page.wait_for_timeout(400)
    check('완전히 지운 뒤 지우기를 되돌리면(Ctrl+Z) 위젯이 돌아오고 정리 표에서 빠짐(본문 지켜짐)', W("!!S.items.dc1") and W("!S.gone.dc1") and W("!S.trash.dc1"), [W("!!S.items.dc1"), W("!!S.gone.dc1")])
    W("Canvas.removeWidget('dc1')"); page.wait_for_timeout(300)
    nn = len(rows())
    page.click('.dlg.tm [data-a=empty]'); page.wait_for_timeout(350)
    cf = W("(() => { const ds = [...document.querySelectorAll('.backdrop .dlg')]; const d = ds[ds.length - 1]; return [d.querySelector('h3').textContent, d.querySelector('.dlg-t p').textContent, [...d.querySelectorAll('.dlg-ft .ibtn')].map(b => b.textContent.trim())]; })()")
    check('모두 비우기 → 묻는 창(개수)', cf == ['휴지통 비우기', f'{nn}개를 완전히 지워요. 되돌릴 수 없어요.', ['취소', '비우기']], cf)
    page.locator('.backdrop .dlg').last.locator('.dlg-ft .ibtn.primary').click(); page.wait_for_timeout(500)
    check('비우기 → 0개 · 빈 모습 · 위 줄 단추 없음 · 알림', trash() == [] and rows() == [] and '휴지통이 비어 있어요' in W("document.querySelector('.dlg.tm .tm-empty').textContent") and top() is not None and top()[1:] == [] and last_toast() == f'휴지통을 비웠어요 — {nn}개', [trash(), top(), last_toast()])
    page.wait_for_timeout(200)
    check('저장소의 trash 칸도 비움', W("Object.keys(window.__fbStore.trash || {})") == [])
    close_dlg()

    # ---------- ⑦ 30일 ----------
    W(f"tx(null, put => {{ ['wa', 'wb', 'wc'].forEach((id, i) => put('items', id, {{ kind: 'video', zone: '{Z}', x: 24 + i * 320, y: 700, w: 300, h: 268, z: 30 + i, hidden: false, vid: 'eeeeeeeeee' + i, title: '기한 ' + id, createdAt: Date.now() }})); }}, {{ quiet: true, raw: true }})"); page.wait_for_timeout(250)
    W("Canvas.removeWidgets(['wa', 'wb', 'wc'])"); page.wait_for_timeout(300)
    W("Store.write('trash', 'wa', Object.assign({}, S.trash.wa, { at: Date.now() - 31 * 86400000 })); Store.write('trash', 'wb', Object.assign({}, S.trash.wb, { at: Date.now() - 29 * 86400000 - 3600000 }));"); page.wait_for_timeout(200)
    k = W("Trash.expire()"); page.wait_for_timeout(300)
    check('30일이 지난 것만 저절로 비움', k == 1 and sorted(trash()) == ['wb', 'wc'], [k, trash()])
    page.click('#toc [data-trash]'); page.wait_for_timeout(400)
    lb = W("(() => { const r = document.querySelector('.dlg.tm .tm-r[data-id=wb]'); return [r.querySelector('.tm-tx small').textContent, r.querySelector('.tm-left').textContent]; })()")
    check('하루 남은 것 — ‘29일 전 지움 · 1일 남음’', lb == ['영상함 › 지금 볼 것 › 기본 · 29일 전 지움 · 1일 남음', '1일 남음'], lb)
    close_dlg()
    W("Store.write('trash', 'wb', Object.assign({}, S.trash.wb, { at: Date.now() - 40 * 86400000 }))"); page.wait_for_timeout(400)
    page.reload(); page.wait_for_timeout(1800)
    check('새로고침 — 휴지통은 그대로(저장소) · 그 사이 30일이 지난 것은 열 때 비움', trash() == ['wc'], trash())

    # ---------- ⑧ 다른 기기 · 백업 ----------
    page.click('#toc [data-trash]'); page.wait_for_timeout(400)
    W(f"window.__fbRemote('trash', 'wr1', {{ w: {{ id: 'wr1', kind: 'video', zone: '{Z}', x: 24, y: 1000, w: 300, h: 268, z: 1, hidden: false, vid: 'rrrrrrrrrr1', title: '다른 기기가 지운 영상' }}, pages: [], at: Date.now(), where: '영상함 › 지금 볼 것 › 기본', sp: 'video' }})"); page.wait_for_timeout(500)
    check('다른 기기가 지운 것 — 열린 창에 바로 줄이 생김(새것이 위)', rows() == ['wr1', 'wc'] and top()[0] == '지운 것 2개', rows())
    W("window.__fbRemote('trash', 'wr1', null)"); page.wait_for_timeout(500)
    check('다른 기기가 되살리거나 비우면 줄이 빠짐', rows() == ['wc'], rows())
    close_dlg()
    # 판에 살아 있는 위젯과 같은 id의 휴지통 줄(백업을 가져왔거나, 다른 기기의 지우기가 반만 도착한 잠깐)은 보이지 않음 — 지우지는 않음
    W(f"tx(null, put => put('items', 'wv9', {{ kind: 'video', zone: '{Z}', x: 24, y: 1300, w: 300, h: 268, z: 50, hidden: false, vid: 'vvvvvvvvvv9', title: '살아 있는 영상', createdAt: Date.now() }}), {{ quiet: true, raw: true }})"); page.wait_for_timeout(200)
    W(f"window.__fbRemote('trash', 'wv9', {{ w: {{ id: 'wv9', kind: 'video', zone: '{Z}', x: 24, y: 1300, w: 300, h: 268, z: 50, hidden: false, vid: 'vvvvvvvvvv9', title: '살아 있는 영상' }}, pages: [], at: Date.now(), where: '영상함 › 지금 볼 것 › 기본', sp: 'video' }})"); page.wait_for_timeout(400)
    check('판에 살아 있는 위젯과 같은 것은 휴지통 줄로 보이지 않음(칸에는 그대로)', 'wv9' not in trash() and W("!!S.trash.wv9") and W("Trash.count()") == 1, [trash(), W("Trash.count()")])
    W("window.__fbRemote('trash', 'wv9', null)"); page.wait_for_timeout(300)
    # 판에서 여러 개 고르던 중에 휴지통을 열면 고르기는 끝남(아래 막대가 창 위에 뜨지 않게)
    W("Pick.start('wv9')"); page.wait_for_timeout(250)
    on0 = W("Pick.on && !!document.getElementById('vb-pickbar')")
    page.click('#toc [data-trash]'); page.wait_for_timeout(400)
    check('여러 개 고르던 중에 휴지통을 열면 고르기 끝 · 아래 막대 없음', on0 and not W("Pick.on") and not W("!!document.getElementById('vb-pickbar')") and is_open(), [on0, W("Pick.on")])
    close_dlg()
    check('백업 칸(DATA_COLLS)에는 trash 없음 · 저장 칸(COLLS)에는 있음', W("[DATA_COLLS.includes('trash'), COLLS.includes('trash')]") == [False, True])
    st = W("""(async () => { let blob = null; const ou = URL.createObjectURL; URL.createObjectURL = b => { blob = b; return 'blob:x'; }; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {}; await App.exportData(); URL.createObjectURL = ou; HTMLAnchorElement.prototype.click = oc; const j = JSON.parse(await blob.text()); return [Object.keys(j.data).includes('trash'), JSON.stringify(j).includes('기한 wc')]; })()""")
    check('내보낸 백업 파일에 휴지통 것은 없음', st == [False, False], st)
    check('안내 줄에 ‘휴지통’', '<b>휴지통</b>(v4.9)' in open(os.path.join(os.path.dirname(__file__), '..', '..', 'js', 'guide.js'), encoding='utf-8').read())
    check('PC 화면 오류 없음', not errs, errs[:3])

    # ---------- ⑨ 폰 ----------
    c2 = b.new_context(viewport={'width': 390, 'height': 780}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=AND_UA); install_routes(c2); c2.add_init_script(TOASTS)
    p2 = c2.new_page(); e2 = []
    p2.on('pageerror', lambda e: e2.append('pageerror: ' + str(e))); p2.on('console', lambda m: e2.append(m.text) if m.type == 'error' else None)
    P = p2.evaluate
    p2.goto(URL); p2.wait_for_timeout(1700)
    P("Box.open(false)"); p2.wait_for_timeout(250)
    ZP = P("Canvas.curZone().id")
    P(f"tx(null, put => {{ ['m1', 'm2'].forEach((id, i) => put('items', id, {{ kind: 'video', zone: '{ZP}', x: 24, y: 40 + i * 300, w: 300, h: 268, z: 40 + i, hidden: false, vid: 'mmmmmmmmmm' + i, title: '폰에서 지울 영상 ' + (i + 1), createdAt: Date.now() }})); }}, {{ quiet: true, raw: true }})"); p2.wait_for_timeout(300)
    P("Canvas.removeWidgets(['m1', 'm2'])"); p2.wait_for_timeout(400)
    p2.tap('#tocbtn'); p2.wait_for_timeout(350)
    check('폰: ☰ 차례에 휴지통 타일', P("document.querySelector('#toc').classList.contains('open')") and P("!!document.querySelector('#toc [data-trash]')"))
    p2.tap('#toc [data-trash]'); p2.wait_for_timeout(500)
    g2 = P("(() => { const d = document.querySelector('.dlg.tm'); if (!d) return null; const r = d.getBoundingClientRect(); const row = d.querySelector('.tm-r').getBoundingClientRect(); return [r.left >= 0 && r.right <= innerWidth, row.right <= r.right && row.left >= r.left, document.querySelector('#toc').classList.contains('open'), getComputedStyle(d.querySelector('.tm-left')).display, getComputedStyle(d.querySelector('.tm-tx small i')).display, getComputedStyle(d.querySelector('.tm-re span')).display, d.querySelector('.tm-r').scrollWidth <= d.querySelector('.tm-r').clientWidth + 1]; })()")
    check('폰: 휴지통 창이 화면 안 · 차례는 닫힘 · 남은 날은 작은 글 줄에 · ‘되살리기’는 그림만 · 줄이 넘치지 않음', g2 == [True, True, False, 'none', 'inline', 'none', True], g2)
    p2.tap('.dlg.tm [data-a=pick]'); p2.wait_for_timeout(250)
    f2 = P("(() => { const t = document.querySelector('.dlg.tm .tm-top'); return [t.scrollWidth <= t.clientWidth + 1, [...t.querySelectorAll('button')].every(b => b.getBoundingClientRect().right <= innerWidth)]; })()")
    check('폰: 고르기 위 줄이 한 줄에 다 들어감', f2 == [True, True], f2)
    p2.tap('.dlg.tm .tm-r[data-id=m1]'); p2.wait_for_timeout(200); p2.tap('.dlg.tm .tm-r[data-id=m2]'); p2.wait_for_timeout(200)
    f3 = P("(() => { const t = document.querySelector('.dlg.tm .tm-top'); return [t.querySelector('b').textContent, t.scrollWidth <= t.clientWidth + 1]; })()")
    check('폰: 줄을 눌러 둘 고름 — 위 줄이 넘치지 않음', f3 == ['2개 고름', True], f3)
    p2.tap('.dlg.tm [data-a=re]'); p2.wait_for_timeout(500)
    check('폰: 2개 되살리기 → 판에 돌아옴 · 알림 + 되돌리기', sorted(P("Object.values(S.items).filter(i => i.zone && /^m\\d$/.test(i.id)).map(i => i.id)")) == ['m1', 'm2'] and P("window.__toasts.slice(-1)[0]") == '2개를 되살렸어요' and P("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent)") == ['되돌리기'])
    tb = P("(() => { const t = document.getElementById('toast').getBoundingClientRect(), d = document.querySelector('.dlg.tm').getBoundingClientRect(); return t.top >= d.bottom - 1; })()")
    check('폰: 알림이 창 아래 띠에(닫기를 가리지 않음)', tb is True, tb)
    p2.tap('.dlg.tm .dlg-ft .ibtn.primary'); p2.wait_for_timeout(300)
    p2.tap('#gear'); p2.wait_for_timeout(300)
    check('폰: 톱니 메뉴에도 휴지통', P("[...document.querySelectorAll('body > .menu [role=menuitem]')].some(e => e.textContent.trim().startsWith('휴지통'))"))
    check('폰 화면 오류 없음', not e2, e2[:3])
    c2.close()
    b.close(); srv.shutdown(); srv.server_close()
print('ALL PASS' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
