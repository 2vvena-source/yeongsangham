# v8.1 시험 — 이야기존 보기(작가 12/17 00:22 ‘화 보드 on/off 접근성 · [이어보기]도 · 챕터 1,2,3 · 구역은 구분선 · 원고 페이지 안에서 편집 · 여러 장 또는 쓰는 페이지만 · 보드에서 켤 때도 이 디자인’)
#   ① 주소 줄 [작업대 | 화 보드 | 원고] — 이야기존에서만(영상함은 [작업대] 그대로) · 처음 = 작업대
#   ② 작업대 탭에서 [화 보드] → 그 탭이 원고 탭(되돌리기) · [원고] · [작업대]로 왔다 갔다(전에는 화 보드가 켜지면 [작업대]가 안 먹음)
#   ③ 탭 메뉴 ‘원고 탭으로’ · ‘원고에서 빼기’ · 탭 줄의 책 표 ④ 화 번호 = 챕터를 넘어 이어 셈 · 화 더하기 번호
#   ⑤ 이어보기 + 화 보드 = 챕터마다 한 줄 · 작업대 탭은 얇은 줄(원고 탭으로) ⑥ 이어보기 + 원고 = 챕터마다 종이 한 장 · 칩(챕터 이름) · 굴리면 지금 챕터
#   ⑦ 원고 종이에서 바로 고치기(창 없음 · 같은 편집기) · 글자 수가 바로 ⑧ 조각글 끝에서 ↓ · 처음에서 ↑ ⑨ 조각글 줄(상태 칩 · ⋯ 메뉴 · Alt+↓)
#   ⑩ 원고의 ＋ 조각글 → 바로 씀 ⑪ 화 보드의 조각글 두 번 → 원고에서 그 조각글 · ＋ 조각글도 ⑫ 전부 | 이 화만 · 앞 화 · 다음 화(챕터를 넘어)
#   ⑬ 원고 복사 — 챕터 전부 · 작품 전부(챕터 이름 줄) ⑭ 작업대의 구역 = 구분선(탭 모양 이름표 아님) · 원고 탭이면 ‘n화 · 부제’ · 영상함은 그대로
#   ⑮ ＋ 위젯 › 조각글 — 원고면 지금 원고 화에 바로 ⑯ 이야기존은 격자 보드 안 씀 ⑰ 복사 · 붙여넣기(원고의 화) ⑱ 고치는 중 뼈대가 바뀌어도 편집기 그대로
#   ⑲ 폰 — 보기 ▾ 메뉴에 작업대 · 화 보드 · 원고 ⑳ 빈 이야기존도 주소 줄 세 칸(누를 수 없음) · 콘솔 오류 없음
#   v8.2부터 원고 = 화마다 원고 본문(ms: 1) · 조각글은 곁의 메모 — ⑦~⑪ · ⑬ · ⑮ · ⑰ · ⑱을 본문 · 곁으로 고침(나머지는 그대로)
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import URL, install_routes, _serve
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
TOAST = "(() => { const t = document.getElementById('toast'); if (!t || !t.classList.contains('on')) return ''; const s = t.querySelector(':scope > span'); return (s ? s.textContent : t.textContent).trim(); })()"
HIDE = "document.getElementById('toast') && document.getElementById('toast').classList.remove('on')"
MENU = "[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim())"
def menu_pick(page, label):
    page.evaluate("(l) => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(l)); if (b) b.click(); }", label); page.wait_for_timeout(400)
SV = "[...document.querySelectorAll('#stview button')].filter(b => b.classList.contains('on')).map(b => b.dataset.sv).join(',')"
# 이야기존 한 작품 — 씨앗(작업대 탭 · 영감 글) · 챕터 1(원고 탭이 아님 — ②에서 [화 보드]로) · 챕터 2
SEED = r"""() => { App.setSpace('story'); const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), now = Date.now();
  tx(null, put => {
    put('pages', P.id, Object.assign({}, P, { name: '달빛 계약' }));
    put('tabs', T.id, Object.assign({}, T, { name: '씨앗' })); put('zones', Z.id, Object.assign({}, Z, { name: '떠오른 것' }));
    put('items', 'S1', { kind: 'text', seed: 1, zone: Z.id, x: 24, y: 40, w: 300, h: 160, z: 1, hidden: false, name: '', body: '프러포즈는 계약서 뒷면에', createdAt: now });
    put('tabs', 'T1', { page: P.id, name: '챕터 1', order: (T.order || 0) + 1024, createdAt: now });
    put('zones', 'Z1', { tab: 'T1', name: '기본', order: 1024, createdAt: now }); put('zones', 'Z2', { tab: 'T1', name: '계약', order: 2048, createdAt: now });
    put('tabs', 'T2', { page: P.id, name: '챕터 2', order: (T.order || 0) + 2048, hwa: 1, createdAt: now });
    put('zones', 'Z3', { tab: 'T2', name: '재회', order: 1024, createdAt: now });
    put('items', 'A1', { kind: 'text', ms: 1, zone: 'Z1', x: 24, y: 40, w: 300, h: 330, z: 1, hidden: false, name: '', body: '비가 왔다.\n그가 우산을 내밀었다.', createdAt: now + 1 });
    put('items', 'A2', { kind: 'text', zone: 'Z1', x: 24, y: 240, w: 300, h: 180, z: 2, hidden: false, name: '두 번째 눈길', body: '“또 뵙네요.”', ho: 2048, createdAt: now + 2 });
    put('items', 'B1', { kind: 'text', ms: 1, zone: 'Z2', x: 24, y: 40, w: 300, h: 330, z: 1, hidden: false, name: '', body: '서명은 단 한 줄이었다.', createdAt: now + 3 });
    put('items', 'C1', { kind: 'text', ms: 1, zone: 'Z3', x: 24, y: 40, w: 300, h: 330, z: 1, hidden: false, name: '', body: '석 달 만이었다.', createdAt: now + 4 });
    put('items', 'C2', { kind: 'text', zone: 'Z3', x: 24, y: 240, w: 300, h: 180, z: 2, hidden: false, name: '빗속의 대답', body: '“기다렸소.”', pst: 'edit', ho: 2048, createdAt: now + 5 });
  }, { quiet: true });
  UI.tab = 'T1'; UI.view = 'tab'; saveUI(); Undo.stack.length = 0; Undo.redo.length = 0; App.render(); return P.id; }"""
MSV = "(() => { const m = document.querySelector('#st-inner .hwms'); if (!m) return null; return { sheets: [...m.querySelectorAll('.hwms-paper')].map(s => s.dataset.tsec), hwa: [...m.querySelectorAll('.hwms-hwa h2')].map(x => x.textContent), pcs: [...m.querySelectorAll('.hwms-pc')].map(x => x.dataset.wb), chips: [...m.querySelectorAll('.hwms-chips > *')].map(x => x.textContent.trim()), off: [...m.querySelectorAll('.hwms-off b')].map(x => x.textContent) }; })()"
def pc_rect(W, wid):
    return W(f"(() => {{ const e = document.querySelector('.hwms-pc[data-wb=\"{wid}\"] .wbw-b'); if (!e) return null; e.scrollIntoView({{ block: 'center' }}); const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }})()")

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []; api = []
    ctx = b.new_context(viewport={'width': 1280, 'height': 900}, device_scale_factor=1); install_routes(ctx, api); page = ctx.new_page()
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)

    # ① 주소 줄
    v0 = W("[document.querySelector('#stview').hidden, document.querySelector('#formbtn').hidden]")
    PS = W(SEED); page.wait_for_timeout(700); W(HIDE)
    v1 = W(f"[document.querySelector('#stview').hidden, document.querySelector('#formbtn').hidden, {SV}, [...document.querySelectorAll('#stview button')].map(b => b.textContent.trim())]")
    check('① 영상함은 [작업대] 그대로 · 이야기존은 [작업대 | 화 보드 | 원고](처음 = 작업대)', v0 == [True, False] and v1 == [False, True, 'desk', ['작업대', '화 보드', '원고']], [v0, v1])

    # ② 작업대 탭에서 [화 보드] → 원고 탭 · 되돌리기 · 왔다 갔다
    page.click('#stview [data-sv="hwa"]'); page.wait_for_timeout(700)
    s2 = W(f"[S.tabs['T1'].hwa, !!document.querySelector('#st-inner .hw'), {SV}, document.querySelectorAll('#st-inner .hw-col').length]")
    t2 = W(TOAST)
    check('② 작업대 탭에서 [화 보드] → 그 탭이 원고 탭 · 화 보드(칸 둘) · 알림 ‘원고에 넣었어요’', s2 == [1, True, 'hwa', 2] and '원고에 넣었어요' in t2, [s2, t2])
    page.click('#stview [data-sv="desk"]'); page.wait_for_timeout(600)
    s3 = W(f"[!!document.querySelector('#st-inner .hw'), document.querySelectorAll('#st-inner .secband').length, {SV}, S.tabs['T1'].hwa]")
    check('② 화 보드에서 [작업대] → 구역 띠(작업대) — 원고 탭은 그대로', s3 == [False, 2, 'desk', 1], s3)
    page.click('#stview [data-sv="ms"]'); page.wait_for_timeout(800)
    s4 = W(f"[!!document.querySelector('#st-inner .hwms'), {SV}, document.querySelector('.carhead .cstat').textContent]")
    check('② [원고] → 원고 종이 · 머리 줄 ‘원고 · 화 n · 원고 n자’(v8.2 글자 수 = 원고 본문)', s4[0] and s4[1] == 'ms' and s4[2] == f"원고 · 화 2 · 원고 {W('Story.sumOf("Z1") + Story.sumOf("Z2")'):,}자", s4)
    page.click('#stview [data-sv="hwa"]'); page.wait_for_timeout(600)
    check('② [화 보드] ↔ [원고] ↔ [작업대] 한 번씩 눌러 바로 바뀜', W(f"[!!document.querySelector('#st-inner .hw'), !document.querySelector('#st-inner .hwms'), {SV}]") == [True, True, 'hwa'])
    W(HIDE)

    # ③ 탭 메뉴 · 탭 줄 표
    r = W("(() => { const b = document.querySelector('#st-inner .wbnav [data-tab=\"T1\"]').getBoundingClientRect(); return [b.x + 20, b.y + 10]; })()")
    page.mouse.click(r[0], r[1], button='right'); page.wait_for_timeout(350)
    tm = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    r = W(f"(() => {{ const b = document.querySelector('#st-inner .wbnav [data-tab=\"{W('Object.values(S.tabs).find(t => t.name === \"씨앗\").id')}\"]').getBoundingClientRect(); return [b.x + 20, b.y + 10]; }})()")
    page.mouse.click(r[0], r[1], button='right'); page.wait_for_timeout(350)
    tm2 = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    marks = W("[...document.querySelectorAll('#st-inner .wbnav [data-tab]')].map(b => [[...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(''), !!b.querySelector('.vb-hwt')])")
    check('③ 탭 메뉴 — 원고 탭은 ‘원고에서 빼기’ · 작업대 탭은 ‘원고 탭으로’', any(x.startswith('원고에서 빼기') for x in tm) and any(x.startswith('원고 탭으로') for x in tm2), [tm, tm2])
    check('③ 탭 줄 — 원고 탭(챕터)에 책 표', marks == [['씨앗', False], ['챕터 1', True], ['챕터 2', True]], marks)

    # ④ 화 번호 이어 셈
    nm = W("[Story.hwaName('Z1'), Story.hwaName('Z2'), Story.hwaName('Z3'), Story.zName('Z3')]")
    check('④ 화 번호 = 챕터를 넘어 이어 셈(챕터 2의 첫 화 = 3화 · 부제)', nm == ['1화', '2화 · 계약', '3화 · 재회', '3화 · 재회'], nm)
    W("(() => { UI.tab = 'T2'; saveUI(); App.render(); })()"); page.wait_for_timeout(600)
    cols = W("[[...document.querySelectorAll('#st-inner .hw-col .hw-ch .t b')].map(x => x.textContent), document.querySelector('#st-inner .hw-addcol').textContent.trim()]")
    check('④ 챕터 2의 화 보드 — 3화 칸 · ‘4화 더하기’', cols == [['3화'], '4화 더하기'], cols)

    # ⑤ 이어보기 + 화 보드
    page.click('#viewseg [data-view="stream"]'); page.wait_for_timeout(900)
    st = W("[[...document.querySelectorAll('#st-inner .hw .hw-sec')].map(s => s.dataset.tsec), [...document.querySelectorAll('#st-inner .hw .hw-th b')].map(x => x.textContent), [...document.querySelectorAll('#st-inner .hw .hw-off b')].map(x => x.textContent), [...document.querySelectorAll('#st-inner .hw .hw-col .hw-ch .t b')].map(x => x.textContent), document.querySelectorAll('#st-inner > * > .secband, #st-inner .secband').length]")
    check('⑤ 이어보기 + 화 보드 — 챕터마다 한 줄(1~2화 · 3화) · 작업대 탭은 얇은 줄 · 띠 없음', st == [['T1', 'T2'], ['챕터 1', '챕터 2'], ['씨앗'], ['1화', '2화', '3화'], 0], st)

    # ⑥ 이어보기 + 원고
    page.click('#stview [data-sv="ms"]'); page.wait_for_timeout(900)
    W("document.querySelector('#st-canvas').scrollTop = 0"); page.wait_for_timeout(400)
    mv = W(MSV)
    check('⑥ 이어보기 + 원고 — 챕터마다 종이 한 장 · 화 셋 · 원고 본문 셋(조각글은 곁) · 작업대 탭은 얇은 줄', mv and mv['sheets'] == ['T1', 'T2'] and mv['hwa'] == ['1화', '2화 · 계약', '3화 · 재회'] and mv['pcs'] == ['A1', 'B1', 'C1'] and mv['off'] == ['씨앗'], mv)
    check('⑥ 막대 칩 — 챕터 이름 · 화마다 글자 수', mv and mv['chips'][0] == '챕터 1' and mv['chips'][3] == '챕터 2' and mv['chips'][4].startswith('3화'), mv and mv['chips'])
    W("document.querySelector('.hwms-paper[data-tsec=\"T2\"]').scrollIntoView()"); page.wait_for_timeout(700)
    cur = W("[UI.tab, (Canvas.curZone() || {}).id, (document.querySelector('.hwms-chip.on') || {}).textContent]")
    check('⑥ 챕터 2까지 굴리면 지금 탭 · 지금 화 · 칩이 따라옴', cur[0] == 'T2' and cur[1] == 'Z3' and cur[2].startswith('3화'), cur)

    # ⑦ 원고에서 바로 고치기
    r = pc_rect(W, 'C1'); page.wait_for_timeout(200)
    page.mouse.click(r[0] + r[2] - 4, r[1] + r[3] / 2); page.wait_for_timeout(1000)
    lv = W("[Docs.textLive, !!document.querySelector('.hwms-pc[data-wb=\"C1\"].editing'), !!document.querySelector('.vb-doc, .doc.popup'), !!(document.activeElement && document.activeElement.closest('.hwms-pc[data-wb=\"C1\"]'))]")
    check('⑦ 원고 글을 누르면 그 자리에서 편집기(창 없음)', lv == ['C1', True, False, True], lv)
    page.keyboard.press('End'); page.keyboard.type(' 그는 그대로였다.'); page.wait_for_timeout(1600)
    bd = W("[S.items['C1'].body, Story.countOf(S.items['C1']), document.querySelector('.hwms-hwa[data-hz=\"Z3\"] .meta .n').textContent, Story.sumOf('Z3')]")
    check('⑦ 쓴 글이 바로 저장 · 화 머리의 글자 수(원고 본문)도 바로', bd[0] == '석 달 만이었다. 그는 그대로였다.' and bd[1] == bd[3] == len('석 달 만이었다. 그는 그대로였다.') and bd[2].startswith(f"{bd[3]:,} /"), bd)

    # ⑧ ↓ · ↑ 조각글 넘나들기
    page.keyboard.press('Home'); page.keyboard.press('ArrowUp'); page.wait_for_timeout(900)
    d1 = W("Docs.textLive")
    page.keyboard.press('End'); page.keyboard.press('ArrowDown'); page.wait_for_timeout(900)
    d2 = W("Docs.textLive")
    check('⑧ 본문 처음에서 ↑ = 앞 화의 원고 · 끝에서 ↓ = 다음 화의 원고(챕터를 넘어 이어 씀)', d1 == 'B1' and d2 == 'C1', [d1, d2])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    page.mouse.click(1250, 880); page.wait_for_timeout(700)
    check('⑧ 바깥을 누르면 저장하고 읽기로', W("Docs.textLive") is None and W("S.items['C1'].body") == '석 달 만이었다. 그는 그대로였다.')

    # ⑨ v8.2 화의 상태(원고 화 머리) · 본문 메뉴
    W("document.querySelector('.hwms-hwa[data-hz=\"Z3\"]').scrollIntoView({ block: 'center' })"); page.wait_for_timeout(300)
    page.click('.hwms-hwa[data-hz="Z3"] .meta [data-zst]'); page.wait_for_timeout(350)
    sm = W(MENU); menu_pick(page, '완성'); page.wait_for_timeout(500)
    check('⑨ 화 머리의 상태 칩 → 메뉴 → 완성(화의 상태 zone.pst)', sm == ['초안', '쓰는 중', '다듬는 중', '완성'] and W("[S.zones['Z3'].pst, document.querySelector('.hwms-hwa[data-hz=\"Z3\"] .meta .st-chip').textContent]") == ['done', '완성'], sm)
    r = pc_rect(W, 'C1'); page.mouse.click(r[0] + 20, r[1] + 8, button='right'); page.wait_for_timeout(350)
    pm = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(250)
    check('⑨ 본문 우클릭 — 여기서 쓰기 · 창으로 크게 쓰기 · 이 화 원고 복사 · 화 보드에서 보기 · 작업대에서 보기', all(any(x.startswith(k) for x in pm) for k in ['여기서 쓰기', '창으로 크게 쓰기', '이 화 원고 복사', '화 보드에서 보기', '작업대에서 보기']), pm)

    # ⑩ v8.2 빈 종이 — 화를 더하면 빈 종이 · 누르면 그 화의 원고 본문이 생기고 바로 씀
    W("document.querySelector('.hwms-addh[data-tab=\"T2\"]').scrollIntoView({ block: 'center' })"); page.wait_for_timeout(200)
    page.click('.hwms-addh[data-tab="T2"]'); page.wait_for_timeout(900)
    nz = W("M.zonesOf('T2').slice(-1)[0].id")
    W(f"document.querySelector('.hwms-blank[data-hz=\"{nz}\"]').scrollIntoView({{ block: 'center' }})"); page.wait_for_timeout(300)
    page.click(f'.hwms-blank[data-hz="{nz}"]'); page.wait_for_timeout(1200)
    nid = W(f"(Story.msOf('{nz}')[0] || {{}}).id || null")
    ad = W(f"[!!'{nid}', Docs.textLive === '{nid}', !!document.querySelector('.hwms-pc[data-wb=\"{nid}\"].editing'), !!document.querySelector('.vb-doc, .doc.popup'), !document.querySelector('.hwms-blank[data-hz=\"{nz}\"]')]")
    check('⑩ 빈 종이를 누르면 그 화의 원고 본문이 생기고 그 자리에서 바로 씀(창 없음)', ad == [True, True, True, False, True], ad)
    page.keyboard.type('새 장면.'); page.wait_for_timeout(1300)
    page.mouse.click(1250, 880); page.wait_for_timeout(600)
    check('⑩ 새 원고 본문 글 저장 · 작업대에는 원고 카드(ms)', W(f"[S.items['{nid}'].body, !!S.items['{nid}'].ms, S.items['{nid}'].zone]") == ['새 장면.', True, nz])
    W(f"tx(null, (put, del) => {{ del('items', '{nid}'); del('zones', '{nz}'); }}, {{ quiet: true }})"); page.wait_for_timeout(500)

    # ⑪ 화 보드에서 조각글 열기 → 원고
    page.click('#viewseg [data-view="tab"]'); page.wait_for_timeout(500)
    W("(() => { UI.tab = 'T1'; saveUI(); App.render(); })()"); page.wait_for_timeout(500)
    page.click('#stview [data-sv="hwa"]'); page.wait_for_timeout(700)
    page.dblclick('.hw-card[data-wb="A2"] p'); page.wait_for_timeout(1300)
    ob = W(f"[{SV}, !!document.querySelector('#st-inner .hwms'), Docs.textLive, !!document.querySelector('.vb-doc, .doc.popup'), !!document.querySelector('.sd-w[data-wb=\"A2\"].editing')]")
    check('⑪ 화 보드의 조각글을 두 번 → 원고로 넘어가 곁의 그 조각글에서 바로 씀(창 없음)', ob == ['ms', True, 'A2', False, True], ob)
    page.mouse.click(1250, 880); page.wait_for_timeout(500)
    page.click('#stview [data-sv="hwa"]'); page.wait_for_timeout(600)
    page.click('.hw-col[data-hz="Z1"] .hw-add'); page.wait_for_timeout(400)
    hm = W(MENU); menu_pick(page, '조각글'); page.wait_for_timeout(1300)
    nid2 = W("Story.listOf('Z1').slice(-1)[0].id")
    o2 = W(f"[{SV}, Docs.textLive === '{nid2}', !!document.querySelector('.vb-doc, .doc.popup'), !!document.querySelector('.sd-col .sd-w[data-wb=\"' + '{nid2}' + '\"]')]")
    check('⑪ 화 보드의 ＋ 붙이기 › 조각글 → 원고의 곁에서 그 새 조각글을 바로 씀', o2 == ['ms', True, False, True] and all(any(x.startswith(k) for x in hm) for k in ['조각글', '무드보드', '메모 보드', '영감 카드']), [o2, hm])
    page.mouse.click(1250, 880); page.wait_for_timeout(600)

    # ⑫ 전부 | 이 화만
    W("Canvas.setZone('Z2')")
    page.click('.hwms-one [data-one="1"]'); page.wait_for_timeout(700)
    on = W("[UI.msOne, [...document.querySelectorAll('.hwms-hwa h2')].map(x => x.textContent), (document.querySelector('.hwms-nav .at') || {}).textContent, [...document.querySelectorAll('.hwms-nav [data-go]')].map(x => x.textContent.trim())]")
    check('⑫ 이 화만 → 지금 화(2화) 한 장 · 앞 화 · 다음 화', on == [True, ['2화 · 계약'], '2화 · 모두 3화', ['1화', '3화']], on)
    page.click('.hwms-nav [data-go="Z3"]'); page.wait_for_timeout(700)
    nx = W("[[...document.querySelectorAll('.hwms-hwa h2')].map(x => x.textContent), UI.tab, document.querySelector('.hwms-ch b').textContent, !!document.querySelector('.hwms-nav .hwms-addh')]")
    check('⑫ 다음 화 → 챕터를 넘어 3화(지금 탭도 챕터 2) · 끝이면 ‘화 더하기’', nx == [['3화 · 재회'], 'T2', '챕터 2', True], nx)
    page.click('.hwms-one [data-one="0"]'); page.wait_for_timeout(700)
    check('⑫ 전부 → 그 챕터의 화 전부', W("[!UI.msOne, document.querySelectorAll('.hwms-hwa').length]") == [True, 1])

    # ⑬ 원고 복사
    page.click('.hwms-cpm'); page.wait_for_timeout(350)
    cm = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('⑬ 원고 복사 ↓ — 화마다 · 챕터 전부 · 작품 전부(챕터 2)', any(x.startswith('3화') for x in cm) and any(x.startswith('‘챕터 2’ 전부') for x in cm) and any(x.startswith('‘달빛 계약’ 전부 — 챕터 2') for x in cm), cm)
    allt = W("Story.msText(['Z1', 'Z2', 'Z3'], true, true)")
    check('⑬ 작품 전부 = 챕터 이름 줄 · 화 제목 · 원고 본문(조각글 메모는 안 들어감)', allt.startswith('챕터 1\n\n1화\n\n비가 왔다.\n그가 우산을 내밀었다.\n\n\n2화 · 계약\n\n서명은 단 한 줄이었다.') and '\n\n\n챕터 2\n\n3화 · 재회\n\n석 달 만이었다. 그는 그대로였다.' in allt and '또 뵙네요' not in allt, allt[:120])

    # ⑭ 작업대의 구역 = 구분선
    page.click('#stview [data-sv="desk"]'); page.wait_for_timeout(700)
    W("(() => { UI.tab = 'T1'; saveUI(); App.render(); })()"); page.wait_for_timeout(500)
    lb = W("[...document.querySelectorAll('#st-inner .secband > .lab')].map(l => { const c = getComputedStyle(l); return [l.querySelector('b').textContent, c.borderBottomWidth, c.backgroundColor, getComputedStyle(l.closest('.secband')).borderTopStyle]; })")
    check('⑭ 이야기존 작업대의 구역 — 탭 모양 이름표 대신 구분선(실선) + 이름 · 원고 탭이면 ‘n화 · 부제’', [x[0] for x in lb] == ['1화', '2화 · 계약'] and all(x[1] == '0px' and x[2] in ('rgba(0, 0, 0, 0)', 'transparent') and x[3] == 'solid' for x in lb), lb)

    # ⑮ ＋ 위젯 › 조각글 — 원고면 지금 원고 화에 바로
    page.click('#stview [data-sv="ms"]'); page.wait_for_timeout(700)
    W("Canvas.setZone('Z2')")
    page.click('#wbadd'); page.wait_for_timeout(300)
    am = W("[document.querySelector('body > .menu .mh').textContent, ...[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim())]"); menu_pick(page, '조각글'); page.wait_for_timeout(1300)
    nid3 = W("Story.listOf('Z2').slice(-1)[0].id")
    check('⑮ ＋ 위젯 › 조각글(원고) → 지금 화(2화)의 곁에 · 바로 씀', am[0].startswith('‘2화 · 계약’') and W(f"[Docs.textLive === '{nid3}', !!document.querySelector('.vb-doc, .doc.popup'), !!document.querySelector('.sd-col .sd-w[data-wb=\"' + '{nid3}' + '\"].editing')]") == [True, False, True], [am[:2], nid3])
    page.mouse.click(1250, 880); page.wait_for_timeout(600)

    # ⑯ 격자 보드 안 씀
    W(f"(() => {{ UI.forms = Object.assign({{}}, UI.forms || {{}}, {{ ['{PS}']: 'board' }}); saveUI(); App.render(); }})()"); page.wait_for_timeout(500)
    check('⑯ 이야기존은 격자 보드를 안 씀(예전에 켜 둔 것이 있어도)', W("[Board.form(), Board.on(), !!document.querySelector('#st-inner .wbboard')]") == ['desk', False, False])

    # ⑰ 복사 · 붙여넣기 — 원고의 화로
    W("Canvas.select('A2', false)"); page.wait_for_timeout(200)
    page.keyboard.press('Control+c'); page.wait_for_timeout(400)
    r = W("(() => { const s = document.querySelector('.hwms-hwa[data-hz=\"Z2\"] .meta'); s.scrollIntoView({ block: 'center' }); const q = s.getBoundingClientRect(); return [q.x + 200, q.y + 8]; })()")
    page.mouse.move(r[0], r[1]); page.wait_for_timeout(200)
    n0 = W("Story.listOf('Z2').length")
    page.keyboard.press('Control+v'); page.wait_for_timeout(900)
    lastz2 = W("(() => { const w = Story.listOf('Z2').slice(-1)[0]; return [w.name, w.body]; })()")
    check('⑰ 조각글을 고르고 Ctrl+C → 다른 화 위에서 Ctrl+V → 그 화의 곁 맨 끝에 복사본', W("Story.listOf('Z2').length") == n0 + 1 and lastz2 == ['두 번째 눈길', '“또 뵙네요.”'], lastz2)
    W(HIDE)

    # ⑱ 고치는 동안 뼈대가 바뀌어도 편집기 그대로
    r = pc_rect(W, 'B1'); page.mouse.click(r[0] + r[2] - 4, r[1] + r[3] / 2); page.wait_for_timeout(1000)
    W("tx(null, put => put('zones', 'Z9', { tab: S.zones[S.items['B1'].zone].tab, name: '외전', order: 9999, createdAt: Date.now() }), { quiet: true })"); page.wait_for_timeout(700)
    page.keyboard.type('!'); page.wait_for_timeout(1300)
    kp = W("[Docs.textLive, !!(document.activeElement && document.activeElement.closest('.hwms-pc[data-wb=\"B1\"]')), S.items['B1'].body, !!document.querySelector('.hwms-hwa[data-hz=\"Z9\"]')]")
    check('⑱ 쓰는 동안 다른 곳에서 화가 늘어도(뼈대 다시 지음) 편집기 · 커서 그대로', kp == ['B1', True, '서명은 단 한 줄이었다.!', True], kp)
    page.mouse.click(1250, 880); page.wait_for_timeout(600)

    # ⑳ 빈 이야기존(소분류를 다 지움) — 주소 줄은 세 칸 그대로(누를 수 없음) · 예전 [작업대] 단추는 숨음 · 안내 글도 보기 셋 말
    W("(() => { tx(null, (put, del) => { M.pages().forEach(p => { M.tabsOf(p.id).forEach(t => { M.zonesOf(t.id).forEach(z => { Object.values(S.items).filter(w => w.zone === z.id).forEach(w => del('items', w.id)); del('zones', z.id); }); del('tabs', t.id); }); del('pages', p.id); }); M.cats().forEach(c => del('cats', c.id)); }, { quiet: true }); UI.page = null; UI.tab = null; App.render(); })()"); page.wait_for_timeout(700)
    em = W("(() => { const b = [...document.querySelectorAll('#stview button')]; return [M.pages().length, !document.querySelector('#stview').hidden && getComputedStyle(document.querySelector('#stview')).display != 'none', b.length == 3 && b.every(x => x.disabled), document.querySelector('#formbtn').hidden || getComputedStyle(document.querySelector('#formbtn')).display == 'none', /주소 줄 \[화 보드\]/.test(document.querySelector('#st-inner').textContent)]; })()")
    check('⑳ 소분류를 다 지운 빈 이야기존 — 주소 줄 [작업대 | 화 보드 | 원고]는 그대로(누를 수 없음) · 예전 [작업대] 단추 없음 · 안내 글', em == [0, True, True, True, True], em)

    check('PC 콘솔 오류 없음', not errs, errs[:5])

    # ⑲ 폰
    pctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True); install_routes(pctx, api); pp = pctx.new_page(); perrs = []
    pp.on('pageerror', lambda e: perrs.append(str(e))); pp.on('console', lambda m: m.type == 'error' and perrs.append(m.text))
    P = pp.evaluate; pp.goto(URL); pp.wait_for_timeout(1800)
    P(SEED); pp.wait_for_timeout(700)
    vis = P("[getComputedStyle(document.querySelector('#stview')).display, getComputedStyle(document.querySelector('#viewdd')).display]")
    pp.click('#viewdd'); pp.wait_for_timeout(350)
    vm = P(MENU)
    P("(l) => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(l)); if (b) b.click(); }", '원고'); pp.wait_for_timeout(900)
    check('⑲ 폰 — 주소 줄 바꾸개는 숨고 ‘보기 ▾’ 메뉴에 작업대 · 화 보드 · 원고 → 원고', vis[0] == 'none' and vis[1] != 'none' and any(x.startswith('작업대') for x in vm) and any(x.startswith('화 보드') for x in vm) and any(x.startswith('원고') for x in vm) and P("!!document.querySelector('#st-inner .hwms')"), [vis, vm])
    check('⑲ 폰 콘솔 오류 없음', not perrs, perrs[:5])
    pctx.close()

    b.close()
print('OK' if ok else 'FAIL')
sys.exit(0 if ok else 1)
