# v7.3 시험 — 상자 ‘전부 놓을 곳’(작가 12/15 21:37 ‘상자가 존재하는 곳에는 전부 — 기본뿐 아니라 폴더 지정 가능하게(구역이든, 탭이든) · 이전에 지정한 위치를 기억해서 ‘전부 ‘ㅇㅇ’에’ 버튼이 작동’)
#   ① 처음 = 따라가기(전부 ‘기본’에 · 핀 줄 없음) ② 폴더 단추 → 옮기기 창 상자 모드(처음 = 지금 구역 · 상자 점선 자리 · ‘놓을 곳’ 줄)
#   ③ 탭을 누르면 그 탭 맨 앞 구역 ④ 정하기 → 단추 글 · 핀 줄 · 기억 ⑤ 새로고침해도 그대로
#   ⑥ 탭 보기 · 다른 탭 = 판에 없는 곳 → 놓기(영상 · 글 — 링크는 상자에) · 지금 탭 · 고른 것 그대로 · 알림 ‘가서 보기’ + 되돌리기 ⑦ 가서 보기 ⑧ 되돌리기
#   ⑨ 이어보기(그 탭이 판에 있음) → 가서 보기 없이 그 자리 고름 ⑩ 줄 메뉴 ‘…에 놓기’ = 같은 곳 ⑪ 상자 메뉴(고르기… · 따라가기)
#   ⑫ 다른 소분류 ⑬ 구역이 없어지면 그 탭 맨 앞 구역 · 탭도 없으면 따라가기 ⑭ 핀 줄 × ⑮ 창의 ‘지금 보는 구역 따라가기’
#   ⑯ 공간마다 따로(영상함 · 스크랩존) ⑰ 판에 끌어 놓기(Box.drop)는 그 자리 그대로 ⑱ 옮기기 창(위젯 옮기기)은 그대로 ⑲ 폰 — 바닥 줄 · 창
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from harness import URL, install_routes, _serve, paste_box
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
SEED = r"""() => { const P = Canvas.curPage(), T = Canvas.curTab(P), now = Date.now();
  tx(null, put => {
    put('tabs', 'T2', { page: P.id, name: '작법', order: (T.order || 0) + 1024, createdAt: now });
    put('zones', 'Z2', { tab: 'T2', name: '구조 공부', order: 1024, createdAt: now }); put('zones', 'Z3', { tab: 'T2', name: '대사', order: 2048, createdAt: now });
    put('pages', 'P2', { cat: P.cat, name: '다른 소분류', icon: 'guide', order: (P.order || 0) + 1024, createdAt: now });
    put('tabs', 'T4', { page: 'P2', name: '모음', order: 1024, createdAt: now }); put('zones', 'Z4', { tab: 'T4', name: '보관', order: 1024, createdAt: now });
    put('cats', 'cS', { name: '스크랩', space: 'scrap', order: 1024, createdAt: now }); put('pages', 'pS', { cat: 'cS', space: 'scrap', name: '열어 둔 창', icon: 'window', order: 1024, createdAt: now });
    put('tabs', 'tS', { page: 'pS', name: '기본', order: 1024, createdAt: now }); put('zones', 'zS', { tab: 'tS', name: '모아 둔 곳', order: 1024, createdAt: now });
  }, { quiet: true, raw: true });
  UI.view = 'tab'; saveUI(); Undo.stack.length = 0; App.render(); return [Canvas.curZone().id, P.id, P.name, T.id]; }"""
TOAST = "(() => { const t = document.getElementById('toast'); if (!t || !t.classList.contains('on')) return ''; const s = t.querySelector(':scope > span'); return (s ? s.textContent : t.textContent).trim(); })()"
ACTS = "[...document.querySelectorAll('#toast.on .tact')].map(b => b.textContent)"
HIDE = "document.getElementById('toast') && document.getElementById('toast').classList.remove('on')"
FT = "[document.querySelector('#vbx [data-all] span').textContent, document.querySelector('#vbx .vbx-to').hidden, (document.querySelector('#vbx .vbx-tol > span') || {}).textContent || '', Box.destOf().fixed]"
DLG = "(() => { const d = document.querySelector('.vb-mvd'); if (!d) return null; const on = d.querySelector('.dpk-sec.on b'); return { title: d.querySelector('h3').textContent, ghost: !!d.querySelector('.dpk-ghost.vb-mvbox'), on: on ? on.textContent : '', btns: [...d.querySelectorAll('.dlg-ft .ibtn')].map(b => b.textContent.trim()), to: d.querySelector('.dpk-to').textContent, mark: [...d.querySelectorAll('.vb-mvmk')].map(x => x.closest('.dpk-sec').querySelector('b').textContent) }; })()"
ITEMS = "(zid) => Object.values(S.items).filter(i => i.zone === zid && !i.trashed).map(i => i.kind).sort()"
MENU = "[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim())"
def ok_btn(page): page.click('.vb-mvd .dlg-ft .ibtn.primary'); page.wait_for_timeout(350)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []; api = []
    ctx = b.new_context(viewport={'width': 1060, 'height': 900}, device_scale_factor=1); install_routes(ctx, api); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    Z1, P1, P1N, T1 = W(SEED); page.wait_for_timeout(400)
    W("Box.open(true)"); page.wait_for_timeout(500)

    st = W(FT)
    check('① 처음 = 따라가기 — ‘전부 ‘기본’에’ · 핀 줄 숨김 · 폴더 단추', st == ['전부 ‘기본’에', True, '', False] and W("!!document.querySelector('#vbx [data-to]') && !document.querySelector('#vbx [data-to]').disabled"), st)

    page.click('#vbx [data-to]'); page.wait_for_timeout(400)
    st = W(DLG)
    check('② 폴더 단추 → 옮기기 창 상자 모드(제목 · 상자 점선 자리 · 처음 = 지금 구역 · ‘여기로 정하기’ · 따라가기 단추 없음 · ‘놓을 곳’ 줄)', bool(st) and st['title'] == '상자 — 전부 놓을 곳' and st['ghost'] and st['on'] == '기본' and '여기로 정하기' in st['btns'] and '지금 보는 구역 따라가기' not in st['btns'] and st['to'].startswith('놓을 곳') and st['mark'] == [], st)
    page.click('.vb-mvd .vb-mvtabs [data-tab="T2"]'); page.wait_for_timeout(200)
    st = W(DLG)
    check('③ 탭 ‘작법’을 누르면 그 탭 맨 앞 구역 ‘구조 공부’ · 놓을 곳 줄', st['on'] == '구조 공부' and '작법' in st['to'] and '구조 공부' in st['to'], st)
    ok_btn(page)
    st = W(FT); t = W(TOAST); mem = W("JSON.stringify(UI.boxTo)")
    check('④ 정하기 → ‘전부 ‘구조 공부’에’ · 핀 줄 ‘소분류 › 작법 · 정해 둠’ · 이 기기에 기억 · 알림', st == ['전부 ‘구조 공부’에', False, f'{P1N} › 작법 · 정해 둠', True] and '"zone":"Z2"' in mem and '"tab":"T2"' in mem and t == f'전부 놓을 곳을 정했어요 — ‘{P1N} › 작법 › 구조 공부’', [st, mem, t])

    page.reload(); page.wait_for_timeout(1600); W("Box.open(true)"); page.wait_for_timeout(400)
    st = W(FT)
    check('⑤ 새로고침해도 그대로(정해 둔 곳 · 핀 줄)', st == ['전부 ‘구조 공부’에', False, f'{P1N} › 작법 · 정해 둠', True] and W("Canvas.curZone().id") == Z1, st)

    paste_box(page, 'https://youtu.be/craftAAAAA1'); page.wait_for_timeout(300)
    paste_box(page, '회귀 여주 첫 대사\n“이번엔 내가 먼저 떠나요.”'); page.wait_for_timeout(300)
    paste_box(page, '연재 주기 정리 https://example.com/serial'); page.wait_for_timeout(400)
    W(HIDE); W("Canvas.select(null)")
    page.click('#vbx [data-all]'); page.wait_for_timeout(500)
    t = W(TOAST); a = W(ACTS)
    st = W(f"[({ITEMS})('Z2'), ({ITEMS})('{Z1}'), M.boxRows().map(b => Box.typeOf(b)), UI.tab, Canvas.curPage().id, !!document.querySelector('#st-inner .wbw.sel')]")
    check('⑥ 탭 보기 · 다른 탭 → 영상 · 글은 ‘구조 공부’에 · 링크는 상자에 · 지금 탭 · 고른 것 그대로 · 알림 ‘작법 › 구조 공부’ + 가서 보기 · 되돌리기', st == [['text', 'video'], [], ['link'], T1, P1, False] and '‘작법 › 구조 공부’에 놓았어요' in t and '링크 1개는 스크랩존 · 이야기존 판에만 놓여요' in t and a == ['가서 보기', '되돌리기'], [st, t, a])
    page.locator('#toast.on .tact', has_text='가서 보기').click(); page.wait_for_timeout(700)
    st = W("[UI.tab, Canvas.curZone().id, (() => { const e = document.querySelector('#st-inner .wbw.sel'); return e ? (S.items[e.dataset.wb] || {}).zone : null; })()]")
    check('⑦ 가서 보기 → 그 탭 · 그 구역 · 놓은 것을 고름', st == ['T2', 'Z2', 'Z2'], st)
    W("undo()"); page.wait_for_timeout(500)
    st = W(f"[({ITEMS})('Z2'), M.boxRows().map(b => Box.typeOf(b)).sort()]")
    check('⑧ 되돌리기 한 번 → 놓은 것이 상자로', st == [[], ['link', 'text', 'video']], st)

    W(f"(() => {{ UI.tab = '{T1}'; UI.view = 'stream'; saveUI(); App.render(); }})()"); page.wait_for_timeout(700); W(HIDE); W("Canvas.select(null)")
    has_band = W("!!document.querySelector('#st-inner .secband[data-sec=\"Z2\"]')")
    page.click('#vbx [data-all]'); page.wait_for_timeout(600)
    t = W(TOAST); a = W(ACTS)
    st = W("(() => { const e = document.querySelector('#st-inner .wbw.sel'); return e ? (S.items[e.dataset.wb] || {}).zone : null; })()")
    check('⑨ 이어보기(그 탭이 판에 있음) → 가서 보기 없이 놓고 그 자리를 고름', has_band and a == ['되돌리기'] and '‘구조 공부’에 놓았어요' in t and st == 'Z2', [has_band, t, a, st])
    W("undo()"); page.wait_for_timeout(400)
    W(f"(() => {{ UI.view = 'tab'; UI.tab = '{T1}'; saveUI(); App.render(); }})()"); page.wait_for_timeout(500); W(HIDE)

    rid = W("M.boxRows().find(b => Box.typeOf(b) === 'text').id")
    page.click(f'#vbx .vbx-r[data-id="{rid}"]', button='right'); page.wait_for_timeout(300)
    st = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('⑩ 줄 메뉴 ‘…에 놓기’ = 정해 둔 곳', '‘구조 공부’에 놓기' in st, st)
    page.click('#vbx [data-menu]')
    page.wait_for_timeout(300)
    st = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('⑪ 상자 메뉴 — 전부 ‘구조 공부’에 · 전부 놓을 곳 고르기… · 지금 보는 구역 따라가기', any(x.startswith('전부 ‘구조 공부’에') for x in st) and '전부 놓을 곳 고르기…' in st and '지금 보는 구역 따라가기' in st, st)

    page.click('#vbx [data-to]'); page.wait_for_timeout(400)
    st = W(DLG)
    page.click('.vb-mvd .vb-mvr .tb[data-page="P2"]'); page.wait_for_timeout(250)
    st2 = W(DLG); ok_btn(page)
    ft = W(FT)
    check('⑫ 다른 소분류 — 창의 ‘지금 놓는 곳’ 표 · 따라가기 단추 → ‘다른 소분류’를 누르면 ‘보관’ · 정하기', st['mark'] == ['구조 공부'] and '지금 보는 구역 따라가기' in st['btns'] and st2['on'] == '보관' and ft == ['전부 ‘보관’에', False, '다른 소분류 › 모음 · 정해 둠', True], [st, st2, ft])
    W(HIDE); page.click('#vbx [data-all]'); page.wait_for_timeout(500)
    a = W(ACTS); st = W(f"[({ITEMS})('Z4'), Canvas.curPage().id]")
    page.locator('#toast.on .tact', has_text='가서 보기').click(); page.wait_for_timeout(700)
    st2 = W("[Canvas.curPage().id, UI.tab, Canvas.curZone().id]")
    check('⑫ 다른 소분류에 놓기 → 지금 소분류 그대로 · 가서 보기 → 그 소분류 · 탭 · 구역', st == [['text', 'video'], P1] and a == ['가서 보기', '되돌리기'] and st2 == ['P2', 'T4', 'Z4'], [st, a, st2])
    W("undo()"); page.wait_for_timeout(300); W(f"App.goPage('{P1}')"); page.wait_for_timeout(500); W(HIDE)

    page.click('#vbx [data-to]'); page.wait_for_timeout(400)
    page.click(f'.vb-mvd .vb-mvr .tb[data-page="{P1}"]'); page.wait_for_timeout(200)
    page.click('.vb-mvd .vb-mvtabs [data-tab="T2"]'); page.wait_for_timeout(200)
    page.click('.vb-mvd .dpk-sec[data-zone="Z3"]'); page.wait_for_timeout(200); ok_btn(page)
    a1 = W(FT)
    W("tx(null, (put, del) => del('zones', 'Z3'), { quiet: true, raw: true })"); page.wait_for_timeout(400)
    a2 = W(FT)
    W("tx(null, (put, del) => { del('zones', 'Z2'); del('tabs', 'T2'); }, { quiet: true, raw: true })"); page.wait_for_timeout(400)
    a3 = W(FT)
    check('⑬ ‘대사’로 정함 → 그 구역이 없어지면 그 탭 맨 앞 ‘구조 공부’(정해 둠) → 탭도 없으면 따라가기(‘기본’)', a1[0] == '전부 ‘대사’에' and a2 == ['전부 ‘구조 공부’에', False, f'{P1N} › 작법 · 정해 둠', True] and a3 == ['전부 ‘기본’에', True, f'{P1N} › 작법 · 정해 둠', False], [a1, a2, a3])

    W("UI.boxTo = { video: { zone: 'Z4', tab: 'T4' } }; saveUI(); Box.render()"); page.wait_for_timeout(200)
    b1 = W(FT); W(HIDE); page.click('#vbx [data-follow]'); page.wait_for_timeout(300)
    b2 = W(FT); t = W(TOAST)
    check('⑭ 핀 줄 × → 따라가기(‘기본’) · 알림', b1[0] == '전부 ‘보관’에' and b2[0] == '전부 ‘기본’에' and b2[1] is True and b2[3] is False and t == '이제 지금 보는 구역에 놓아요', [b1, b2, t])
    W("UI.boxTo = { video: { zone: 'Z4', tab: 'T4' } }; saveUI(); Box.render()"); page.wait_for_timeout(200)
    page.click('#vbx [data-to]'); page.wait_for_timeout(400)
    page.locator('.vb-mvd .dlg-ft .ibtn', has_text='지금 보는 구역 따라가기').click(); page.wait_for_timeout(300)
    st = W(FT)
    check('⑮ 창의 ‘지금 보는 구역 따라가기’ → 따라가기', st[0] == '전부 ‘기본’에' and st[3] is False and not W("!!document.querySelector('.vb-mvd')"), st)

    W("UI.boxTo = { video: { zone: 'Z4', tab: 'T4' } }; saveUI(); Box.render()"); page.wait_for_timeout(200)
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(700)
    s1 = W(FT)
    W("UI.boxTo = Object.assign({}, UI.boxTo, { scrap: { zone: 'zS', tab: 'tS' } }); saveUI(); Box.render()"); page.wait_for_timeout(200)
    s2 = W(FT)
    page.click('#tabsx .ttab[data-t="main"]'); page.wait_for_timeout(700)
    s3 = W(FT)
    check('⑯ 공간마다 따로 — 스크랩존은 따라가기(‘모아 둔 곳’) · 스크랩존을 정해도 영상함은 ‘보관’', s1[0] == '전부 ‘모아 둔 곳’에' and s1[3] is False and s2 == ['전부 ‘모아 둔 곳’에', False, '열어 둔 창 › 기본 · 정해 둠', True] and s3[0] == '전부 ‘보관’에' and s3[3] is True, [s1, s2, s3])

    W(HIDE); W("Canvas.select(null)")
    rid = W("M.boxRows().find(b => Box.typeOf(b) === 'text').id")
    W(f"Box.drop(['{rid}'], '{Z1}', {{ x: 120, y: 80 }})"); page.wait_for_timeout(500)
    a = W(ACTS); st = W(f"[({ITEMS})('{Z1}'), ({ITEMS})('Z4'), (() => {{ const e = document.querySelector('#st-inner .wbw.sel'); return e ? (S.items[e.dataset.wb] || {{}}).zone : null; }})()]")
    check('⑰ 판에 끌어 놓기(Box.drop — 지금 판의 구역)는 그 자리 그대로 · 가서 보기 없음 · 놓은 것을 고름', st == [['text'], [], Z1] and a == ['되돌리기'], [st, a])

    wid = W(f"Object.values(S.items).find(i => i.zone === '{Z1}' && !i.trashed).id")
    W(f"(() => {{ window.__mv = 'open'; MovePick.open({{ title: 't', from: '{Z1}', w: S.items['{wid}'] }}).then(r => {{ window.__mv = r; }}); }})()"); page.wait_for_timeout(400)
    st = W("(() => { const d = document.querySelector('.vb-mvd'); return d ? [[...d.querySelectorAll('.dlg-ft .ibtn')].map(b => b.textContent.trim()), d.querySelector('.dpk-tol').textContent, !!d.querySelector('.dpk-ghost.vb-mvbox'), [...d.querySelectorAll('.dpk-sec.here')].length] : null; })()")
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('⑱ 옮기기 창(위젯 옮기기)은 그대로 — 취소 · 옮기기 · ‘가는 곳’ · 상자 그림 없음 · 지금 있는 곳 표', st is not None and st[0] == ['취소', '옮기기'] and st[1] == '가는 곳' and st[2] is False and st[3] == 1 and W("window.__mv") is None, st)
    check('⑲ PC 콘솔 오류 없음', not errs, errs[:3])
    ctx.close()

    # ---------- 폰 ----------
    ctx = b.new_context(viewport={'width': 400, 'height': 780}, device_scale_factor=2, is_mobile=True, has_touch=True); install_routes(ctx, api); page = ctx.new_page()
    perrs = []; page.on('pageerror', lambda e: perrs.append(str(e)))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500); W(SEED); page.wait_for_timeout(300)
    W("Box.open(true)"); page.wait_for_timeout(500)
    paste_box(page, 'https://youtu.be/craftAAAAA1'); page.wait_for_timeout(400)
    st = W("(() => { const h = document.querySelector('#vbx'); const hr = h.getBoundingClientRect(); const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left >= hr.left - 1, b.right <= Math.min(hr.right, innerWidth) + 1, b.bottom <= innerHeight + 1, b.width > 20]; }; return [r('#vbx [data-all]'), r('#vbx [data-to]')]; })()")
    check('⑲ 폰 — 바닥 줄의 전부 단추 · 폴더 단추가 화면 안', st == [[True, True, True, True], [True, True, True, True]], st)
    page.tap('#vbx [data-to]'); page.wait_for_timeout(500)
    st = W("(() => { const d = document.querySelector('.vb-mvd'); if (!d) return null; const r = d.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), innerWidth, d.querySelector('h3').textContent]; })()")
    check('⑲ 폰 — 고르기 창이 화면 안', st is not None and st[0] >= 0 and st[1] <= st[2] and st[3] == '상자 — 전부 놓을 곳', st)
    page.tap('.vb-mvd .vb-mvtabs [data-tab="T2"]'); page.wait_for_timeout(200); page.tap('.vb-mvd .dlg-ft .ibtn.primary'); page.wait_for_timeout(400)
    st = W(FT)
    check('⑲ 폰 — 손가락으로 정하기', st[0] == '전부 ‘구조 공부’에' and st[3] is True, st)
    check('⑲ 폰 오류 없음', not perrs, perrs[:3])
    b.close()
print('ALL OK' if ok else 'SOME FAIL')
