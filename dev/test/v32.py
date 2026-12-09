# v3.2 시험 — 잘라내기 · 복사 · 붙여넣기(작가 12/8 23:49 건의 — 다른 탭 · 구역으로 쉽게 · 영상함의 것을 스크랩존에도 · 복사도)
#   ① 잘라내기(Ctrl+X) — 클립 · 클립 막대 · 옅게 점선 · Esc로 풂 · Ctrl+V(마우스 자리 구역) → 옮겨짐 · 되돌리기 한 번 · 클립 비워짐 · 알림
#   ② 복사(메뉴) — 원래 것은 그대로 · 판 빈 곳 메뉴 ‘여기에 붙여넣기’ · Ctrl+V로 또 · 겹치지 않음 · 되돌리기는 마지막 것만
#   ③ 다른 탭(탭 메뉴) · 다른 소분류(차례 우클릭) · 구역 이름표 메뉴 · 알림 ‘가서 보기’
#   ④ 스크랩존 — 영상함에서 잘라 위 띠 스크랩존에서 ‘여기에 붙여넣기’ · 되돌리기
#   ⑤ 그룹 — 복사(안의 것 새로 · 글 위젯 본문 새 칸) · 잘라 붙이기(안의 것 함께) · 문서 본문도
#   ⑥ 다른 데서 새로 복사해 온 글이면 원래 붙여넣기 · 글 칸 · 고른 글이 있으면 원래 복사 · 지워지면 클립 비움 · 레이어 창 · 전체 카드 · 새로고침
#   v3.3.2 복사해 둔 것 표시 — 겹선 테(옅어지지 않음) · 복사한 순간 테가 조여 듦 · 잘라 둔 것과 다름 · 그룹 상자 · 레이어 창 ‘복사해 둠’ · 전체 카드 · 비우면 없어짐(작가 12/9 10:35)
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, paste
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1100, scale=1)
    W = page.evaluate
    def rect(sel): return W(f"(() => {{ const e = document.querySelector({json.dumps(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }})()")
    def menu_pick(label): page.click(f'body > .menu button:has-text("{label}")'); page.wait_for_timeout(450)
    def menu_texts(): return W("[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim())")
    WB = lambda wid: f'#st-inner .wbw[data-wb="{wid}"]'
    BAND = lambda zid: f'#st-inner .secband[data-sec="{zid}"]'
    toast = lambda: W("(document.querySelector('#toast') || {}).textContent || ''")
    CLIP = "JSON.stringify(Clip.get() && [Clip.get().mode, Clip.get().kind, Clip.get().id])"
    BAR = "(document.querySelector('#vb-clipbar') || {}).textContent || ''"
    def sel(wid):
        h = rect(WB(wid) + ' .wbw-h'); page.mouse.click(h[0] + 90, h[1] + 14); page.wait_for_timeout(200)
    page.goto(URL); page.wait_for_timeout(1400)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ\nhttps://youtu.be/kJQP7kiw5Fk\nhttps://youtu.be/aBcDeFgHiJk'); page.wait_for_timeout(900)
    v0, v1, v2 = W("Object.values(S.items).sort((a, b) => a.x - b.x).map(i => i.id)")
    ZA = W("Canvas.curZone().id"); PA = W("Canvas.curPage().id"); TA = W("Canvas.curTab(Canvas.curPage()).id")
    W(f"""(() => {{ const pg = Canvas.curPage(), t = Canvas.curTab(pg), z = Canvas.curZone(), now = Date.now();
      tx(null, put => {{
        put('zones', 'zB0000000001', {{ tab: t.id, name: '나중에 볼 것', order: (z.order || 0) + 2048, createdAt: now }});
        put('tabs', 'tB0000000001', {{ page: pg.id, name: '장면 자료', order: (t.order || 0) + 2048, createdAt: now }});
        put('zones', 'zC0000000001', {{ tab: 'tB0000000001', name: '고백 장면', order: 1024, createdAt: now }});
        put('pages', 'pR0000000001', {{ cat: pg.cat, name: '작법 참고', icon: 'guide', order: (pg.order || 0) + 2048, createdAt: now }});
        put('tabs', 'tR0000000001', {{ page: 'pR0000000001', name: '기본', order: 1024, createdAt: now }});
        put('zones', 'zR0000000001', {{ tab: 'tR0000000001', name: '참고', order: 1024, createdAt: now }});
      }}, {{ quiet: true }}); UI.view = 'tab'; saveUI(); App.render(); }})()""")
    page.wait_for_timeout(800)
    ZB, ZC, ZR = 'zB0000000001', 'zC0000000001', 'zR0000000001'
    check('준비 — 영상 셋 · 구역 · 탭 · 소분류 더', W("[Object.keys(S.items).length, Object.keys(S.zones).length, Object.keys(S.pages).length]") == [3, 4, 2])

    # ① 잘라내기 — Ctrl+X · Esc · Ctrl+V
    sel(v0); page.keyboard.press('Control+x'); page.wait_for_timeout(400)
    st = W(f"[{CLIP}, {BAR}, document.querySelector('{WB(v0)}').classList.contains('vb-cut'), S.items['{v0}'].zone]")
    check('Ctrl+X → 잘라 둠(클립) · 클립 막대 ‘잘라 둔 것 ‘제목’ · 여기에 붙여넣기 · 취소’ · 그 자리에 옅게 점선 · 아직 안 옮겨짐',
          st[0] == json.dumps(['cut', 'w', v0]) .replace(' ', '') and '잘라 둔 것' in st[1] and '여기에 붙여넣기' in st[1] and '취소' in st[1] and st[2] and st[3] == ZA, st)
    check('잘라 둘 때 알림 — 옮길 곳에서 Ctrl+V', '잘라 뒀어요' in toast() and 'Ctrl+V' in toast(), toast())
    check('v3.3.2 잘라 둔 것은 겹선 테가 아님(옅게 · 점선)', W(f"(() => {{ const e = document.querySelector('{WB(v0)}'), cs = getComputedStyle(e); return [e.classList.contains('vb-copy'), cs.outlineStyle, +cs.opacity < 0.6]; }})()") == [False, 'dashed', True])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('Esc → 잘라내기 그만둠(클립 · 막대 · 점선 없음)', W(f"[{CLIP}, !!document.querySelector('#vb-clipbar'), document.querySelector('{WB(v0)}').classList.contains('vb-cut')]") == ['null', False, False])
    sel(v0); page.keyboard.press('Control+x'); page.wait_for_timeout(300)
    bB = rect(BAND(ZB)); page.mouse.move(bB[0] + 420, bB[1] + 110); page.wait_for_timeout(100)
    n0 = W("Undo.stack.length"); page.keyboard.press('Control+v'); page.wait_for_timeout(800)
    w0 = W(f"S.items['{v0}']")
    check('Ctrl+V(마우스가 ‘나중에 볼 것’ 위) → 그 구역 마우스 자리 근처로 옮겨짐 · 되돌리기 한 번(‘잘라 붙이기’) · 클립 비워짐 · 막대 없음',
          w0['zone'] == ZB and abs(w0['x'] - (420 - 150)) <= 40 and W(f"[Undo.stack.length - {n0}, Undo.stack[Undo.stack.length - 1].label, {CLIP}, !!document.querySelector('#vb-clipbar')]") == [1, '잘라 붙이기', 'null', False], [w0['zone'], w0['x'], w0['y']])
    check('알림 — ‘제목’ → 기본 › 나중에 볼 것 · 되돌리기', '→ 기본 › 나중에 볼 것' in toast() and '되돌리기' in toast(), toast())
    W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 → 제자리', W(f"S.items['{v0}'].zone") == ZA)

    # ② 복사 — 메뉴 · 판 빈 곳 메뉴 · Ctrl+V 또
    page.click(WB(v1) + ' .wbw-h', button='right'); page.wait_for_timeout(300)
    mt = menu_texts()
    check('위젯 메뉴에 ‘잘라내기 Ctrl+X’ · ‘복사 Ctrl+C’', any(t.startswith('잘라내기') and 'Ctrl+X' in t for t in mt) and any(t.startswith('복사') and 'Ctrl+C' in t for t in mt), mt)
    menu_pick('복사')
    st = W(f"[{CLIP}, {BAR}, document.querySelector('{WB(v1)}').classList.contains('vb-cut')]")
    check('메뉴 ‘복사’ → 복사해 둠 · 막대 ‘복사해 둔 것 … 비우기’ · 원래 것은 옅어지지 않음', st[0] == json.dumps(['copy', 'w', v1]).replace(' ', '') and '복사해 둔 것' in st[1] and '비우기' in st[1] and not st[2], st)
    st = W(f"(() => {{ const e = document.querySelector('{WB(v1)}'), cs = getComputedStyle(e); return [e.classList.contains('vb-copy'), cs.outlineStyle, parseFloat(cs.outlineWidth) >= 5, +cs.opacity]; }})()")
    check('v3.3.2 복사해 둔 위젯 — 겹선 테(두 줄) · 진하기 그대로', st == [True, 'double', True, 1], st)
    st = W(f"(() => {{ Clip.take('copy', 'w', '{v1}'); const e = document.querySelector('{WB(v1)}'); return [e.classList.contains('vb-copynow'), getComputedStyle(e).animationName]; }})()")
    page.wait_for_timeout(900)
    check('v3.3.2 복사한 순간 테가 바깥에서 조여 듦(잠깐) — 겹선 테는 남음', st == [True, 'vb-copynow'] and W(f"[document.querySelector('{WB(v1)}').classList.contains('vb-copynow'), document.querySelector('{WB(v1)}').classList.contains('vb-copy')]") == [False, True], st)
    bB = rect(BAND(ZB)); page.mouse.click(bB[0] + 700, bB[1] + 150, button='right'); page.wait_for_timeout(300)
    mt = menu_texts()
    check('판 빈 곳 메뉴 맨 위 ‘여기에 붙여넣기 — ‘제목’’', mt and mt[0].startswith('여기에 붙여넣기 — ‘Luis Fonsi'), mt[:2])
    n0 = W("Undo.stack.length"); menu_pick('여기에 붙여넣기'); page.wait_for_timeout(600)
    cps = W(f"Object.values(S.items).filter(i => i.vid === S.items['{v1}'].vid && i.id !== '{v1}').map(i => [i.zone, i.x, i.y, i.title === S.items['{v1}'].title])")
    check('붙여넣기 → ‘나중에 볼 것’ 누른 자리 근처에 새 영상(같은 영상 · 제목) · 원래 것은 그대로 · 되돌리기 한 번(‘복사해 붙이기’)',
          len(cps) == 1 and cps[0][0] == ZB and cps[0][3] and abs(cps[0][1] - (700 - 150)) <= 40 and W(f"[S.items['{v1}'].zone, Undo.stack.length - {n0}, Undo.stack[Undo.stack.length - 1].label]") == [ZA, 1, '복사해 붙이기'], cps)
    check('복사는 클립이 남음(또 붙일 수 있게)', W(CLIP) == json.dumps(['copy', 'w', v1]).replace(' ', ''))
    check('v3.3.2 붙인 뒤에도 겹선 테는 원래 것에만(새로 붙인 것에는 없음)', W(f"[...document.querySelectorAll('#st-inner .wbw.vb-copy')].map(e => e.dataset.wb)") == [v1])
    page.mouse.move(bB[0] + 700, bB[1] + 150); page.wait_for_timeout(100)
    page.keyboard.press('Control+v'); page.wait_for_timeout(700)
    cps = W(f"Object.values(S.items).filter(i => i.vid === S.items['{v1}'].vid && i.id !== '{v1}').map(i => [i.zone, i.x, i.y])")
    check('같은 자리에서 Ctrl+V로 또 → 하나 더(겹치지 않게 옆 빈 곳)', len(cps) == 2 and (cps[0][1], cps[0][2]) != (cps[1][1], cps[1][2]), cps)
    W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 → 마지막 붙인 것만 걷힘', W(f"Object.values(S.items).filter(i => i.vid === S.items['{v1}'].vid).length") == 2)

    # ③ 다른 탭 · 다른 소분류 · 구역 이름표
    page.click(f'#st-inner .wbnav.wbn-a [data-tab="tB0000000001"]', button='right'); page.wait_for_timeout(300)
    mt = menu_texts(); check('탭 메뉴 ‘이 탭에 붙여넣기 — ‘제목’’', any(t.startswith('이 탭에 붙여넣기 — ') for t in mt), mt[:2])
    menu_pick('이 탭에 붙여넣기')
    cps = W(f"Object.values(S.items).filter(i => i.vid === S.items['{v1}'].vid && i.zone === '{ZC}').length")
    check('탭에 붙여넣기 → 그 탭의 구역(고백 장면) 빈 자리', cps == 1)
    check('보이지 않는 곳에 붙였으면 알림에 ‘가서 보기’', '가서 보기' in W("[...document.querySelectorAll('#toast .tact')].map(b => b.textContent).join(',')"), toast())
    page.click('#toast .tact:has-text("가서 보기")'); page.wait_for_timeout(900)
    check('가서 보기 → 그 탭', W("UI.tab") == 'tB0000000001')
    W(f"UI.tab = '{TA}'; saveUI(); App.render()"); page.wait_for_timeout(600)
    page.click('#toc .tb[data-page="pR0000000001"]', button='right'); page.wait_for_timeout(300)
    mt = menu_texts(); check('차례 소분류 메뉴 ‘이 소분류에 붙여넣기 — ‘제목’’', any(t.startswith('이 소분류에 붙여넣기 — ') for t in mt), mt[:2])
    menu_pick('이 소분류에 붙여넣기')
    check('소분류에 붙여넣기 → 그 소분류의 구역(참고)', W(f"Object.values(S.items).filter(i => i.vid === S.items['{v1}'].vid && i.zone === '{ZR}').length") == 1)
    page.click(BAND(ZB) + ' > .lab', button='right'); page.wait_for_timeout(300)
    mt = menu_texts(); check('구역 이름표 메뉴 ‘이 구역에 붙여넣기 — ‘제목’’', any(t.startswith('이 구역에 붙여넣기 — ') for t in mt), mt[:3])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    page.click('#vb-clipbar [data-a="x"]'); page.wait_for_timeout(300)
    check('막대 ‘비우기’ → 클립 없음 · 막대 없음', W(f"[{CLIP}, !!document.querySelector('#vb-clipbar')]") == ['null', False])
    page.mouse.click(rect(BAND(ZB))[0] + 700, rect(BAND(ZB))[1] + 150, button='right'); page.wait_for_timeout(300)
    check('클립이 없으면 빈 곳 메뉴에 붙여넣기 줄 없음', not any(t.startswith('여기에 붙여넣기') for t in menu_texts()), menu_texts()[:2])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # ④ 스크랩존으로 — 영상함에서 잘라 위 띠 스크랩존에서
    sel(v2); page.keyboard.press('Control+x'); page.wait_for_timeout(300)
    W("App.setSpace('scrap')"); page.wait_for_timeout(900)
    st = W(f"[M.space(), {BAR}]")
    check('스크랩존으로 가도 클립 막대가 그대로(잘라 둔 것 ‘짧은 영상’)', st[0] == 'scrap' and '잘라 둔 것' in st[1] and '짧은 영상' in st[1], st)
    page.click('#vb-clipbar [data-a="paste"]'); page.wait_for_timeout(800)
    st = W(f"[M.itemSpace(S.items['{v2}']), !!document.querySelector('{WB(v2)}'), {CLIP}]")
    check('‘여기에 붙여넣기’ → 스크랩존의 지금 구역으로 옮겨짐(판에 보임) · 클립 비워짐', st == ['scrap', True, 'null'], st)
    W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 → 영상함 제자리', W(f"[M.itemSpace(S.items['{v2}']), S.items['{v2}'].zone]") == ['video', ZA])
    W("App.setSpace('video')"); page.wait_for_timeout(800)

    # ⑤ 그룹 — 복사(안의 것 새로 · 본문 새 칸) · 잘라 붙이기
    W(f"""(() => {{ tx(null, put => {{ put('groups', 'gG0000000001', {{ zone: '{ZA}', x: 24, y: 360, w: 700, h: 300, z: 20, name: '남주 쪽', hue: 'n-pink', createdAt: 1 }});
        put('items', 'wtx', {{ kind: 'text', zone: '{ZA}', group: 'gG0000000001', x: 16, y: 16, w: 300, h: 180, z: 1, hidden: false, name: '', body: '', createdAt: 1 }});
        put('items', '{v0}', Object.assign({{}}, S.items['{v0}'], {{ group: 'gG0000000001', x: 340, y: 16 }})); }}, {{ quiet: true }}); }})()""")
    page.wait_for_timeout(600)
    W("Docs.ready().then(() => Docs.save('wtx', [{ id: 'b1', type: 'p', runs: [{ t: '고백은 비 오는 날' }] }], 9))"); page.wait_for_timeout(900)
    check('준비 — 그룹 안에 글 위젯(본문 칸 · at) · 영상', W("[!!S.items.wtx.at, M.membersOf('gG0000000001').length]") == [True, 2])
    page.click('#st-inner .frame[data-fid="gG0000000001"] > .fhead .fname', button='right'); page.wait_for_timeout(300)
    mt = menu_texts(); check('그룹 메뉴에 ‘잘라내기’ · ‘복사(안의 것도)’', any(t.startswith('잘라내기') for t in mt) and any(t.startswith('복사') and '안의 것도' in t for t in mt), mt)
    menu_pick('복사')
    check('v3.3.2 그룹 복사해 둠 — 상자에 겹선 테', W("(() => { const f = document.querySelector('#st-inner .frame[data-fid=\"gG0000000001\"]'); return [f.classList.contains('vb-copy'), getComputedStyle(f).outlineStyle]; })()") == [True, 'double'])
    W(f"Clip.pasteHere({{ zone: '{ZB}' }})"); page.wait_for_timeout(1200)
    ng = W(f"Object.values(S.groups).filter(g => g.zone === '{ZB}').map(g => g.id)")
    st = W(f"(() => {{ const g = '{ng[0] if ng else ''}'; const ks = M.membersOf(g); return [ks.length, ks.map(k => k.kind).sort().join(','), ks.every(k => k.zone === '{ZB}' && k.group === g), ks.some(k => k.id === 'wtx' || k.id === '{v0}')]; }})()")
    check('그룹 복사 → ‘나중에 볼 것’에 새 상자 + 안의 것도 새로(글 · 영상 — 새 id) · 원래 그룹 그대로', len(ng) == 1 and st == [2, 'text,video', True, False] and W("M.membersOf('gG0000000001').length") == 2, [ng, st])
    nt = W(f"M.membersOf('{ng[0]}').find(k => k.kind === 'text').id")
    page.wait_for_timeout(600)
    bodyc = W(f"Docs.body('{nt}').then(b => b && b.blocks.map(x => x.runs.map(r => r.t).join('')).join('/'))")
    stored = W(f"Store.getBody('{nt}').then(b => !!b && b.blocks.length)")
    check('글 위젯 본문도 새 칸에(같은 글 · 저장소에도) — 원래 본문과 따로', bodyc == '고백은 비 오는 날' and stored == 1 and nt != 'wtx', [bodyc, stored])
    W(f"Docs.save('{nt}', [{{ id: 'b1', type: 'p', runs: [{{ t: '복사본만 고침' }}] }}], 6)"); page.wait_for_timeout(500)
    check('복사본을 고쳐도 원래 글은 그대로', W("Docs.body('wtx').then(b => b.blocks[0].runs[0].t)") == '고백은 비 오는 날')
    page.click('#vb-clipbar [data-a="x"]'); page.wait_for_timeout(200)
    check('v3.3.2 비우기 → 겹선 테 없어짐', W("document.querySelectorAll('.vb-copy, .vb-cut').length") == 0)
    W("Canvas.select('gG0000000001', false)"); page.keyboard.press('Control+x'); page.wait_for_timeout(300)
    check('그룹을 고르고 Ctrl+X → 그룹 잘라 둠 · 상자 옅게', W(f"[{CLIP}, document.querySelector('#st-inner .frame[data-fid=\"gG0000000001\"]').classList.contains('vb-cut')]") == [json.dumps(['cut', 'g', 'gG0000000001']).replace(' ', ''), True])
    W("Clip.pasteHere({ tab: 'tB0000000001' })"); page.wait_for_timeout(900)
    st = W(f"[S.groups.gG0000000001.zone, S.items.wtx.zone, S.items['{v0}'].zone, S.items.wtx.group, {CLIP}]")
    check('잘라 붙이기 → 상자 · 안의 것 모두 ‘고백 장면’(그룹 그대로) · 클립 비워짐', st == [ZC, ZC, ZC, 'gG0000000001', 'null'], st)
    check('알림 — ‘남주 쪽 그룹’ → 장면 자료 › 고백 장면', '남주 쪽 그룹’ → 장면 자료 › 고백 장면' in toast(), toast())
    W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 → 상자째 제자리', W(f"[S.groups.gG0000000001.zone, S.items.wtx.zone]") == [ZA, ZA])
    # 문서 위젯 본문
    W(f"""(() => {{ tx(null, put => put('items', 'wdoc', {{ kind: 'doc', zone: '{ZB}', x: 24, y: 400, w: 320, h: 260, z: 30, hidden: false, name: '1화 초안', prev: '첫 장면', chars: 4, at: 5, createdAt: 1 }}), {{ quiet: true }}); return Store.putBody('wdoc', {{ blocks: [{{ id: 'd1', type: 'p', runs: [{{ t: '첫 장면' }}] }}], chars: 4, at: 5 }}); }})()""")
    page.wait_for_timeout(500)
    W("Clip.take('copy', 'w', 'wdoc')"); W(f"Clip.pasteHere({{ zone: '{ZR}' }})"); page.wait_for_timeout(1000)
    nd = W(f"Object.values(S.items).find(i => i.kind === 'doc' && i.zone === '{ZR}')")
    check('문서 복사 → 새 문서(이름 · 첫머리 같고 본문도 새 칸)', nd and nd['name'] == '1화 초안' and nd['id'] != 'wdoc' and W(f"Store.getBody('{nd['id']}').then(b => b && b.blocks[0].runs[0].t)") == '첫 장면', nd and nd.get('id'))
    W("Clip.cancel(true)")
    # 그룹째 복사 — 안에서 닫아 둔 것은 닫힌 채로
    W(f"""(() => {{ tx(null, put => {{ put('groups', 'gH0000000001', {{ zone: '{ZB}', x: 700, y: 900, w: 400, h: 420, z: 40, name: '닫힘 시험', hue: 'n-blue', createdAt: 1 }});
        put('items', 'wh1', {{ kind: 'text', zone: '{ZB}', group: 'gH0000000001', x: 16, y: 16, w: 300, h: 160, z: 1, hidden: true, name: '', body: '닫아 둔 글', createdAt: 1 }});
        put('items', 'wh2', {{ kind: 'text', zone: '{ZB}', group: 'gH0000000001', x: 16, y: 200, w: 300, h: 160, z: 2, hidden: false, name: '', body: '열린 글', createdAt: 1 }}); }}, {{ quiet: true }}); }})()""")
    page.wait_for_timeout(400)
    W("Clip.take('copy', 'g', 'gH0000000001')"); W(f"Clip.pasteHere({{ zone: '{ZC}' }})"); page.wait_for_timeout(1000)
    hk = W(f"(() => {{ const g = Object.values(S.groups).find(x => x.zone === '{ZC}' && x.name === '닫힘 시험'); return g ? M.membersOf(g.id).map(k => [k.body, !!k.hidden]).sort() : null; }})()")
    check('그룹째 복사 — 안에서 닫아 둔 것은 닫힌 채로 · 열린 것은 열린 채로', hk == [['닫아 둔 글', True], ['열린 글', False]], hk)
    W("Clip.take('copy', 'w', 'wh1')"); W(f"Clip.pasteHere({{ zone: '{ZC}' }})"); page.wait_for_timeout(800)
    one = W(f"Object.values(S.items).filter(i => i.zone === '{ZC}' && i.body === '닫아 둔 글' && !i.group).map(i => !!i.hidden)")
    check('하나만 복사해 붙이면 보이게(레이어 창에서 닫아 둔 것을 골라 복사했을 때)', one == [False], one)
    W("Clip.cancel(true)")

    # ⑥ 다른 데서 복사해 온 글 · 글 칸 · 고른 글 · 지워짐 · 레이어 창 · 전체 카드 · 새로고침
    sel(v1); page.keyboard.press('Control+c'); page.wait_for_timeout(300)
    check('Ctrl+C → 복사해 둠', W(CLIP) == json.dumps(['copy', 'w', v1]).replace(' ', ''))
    W("Layers.open(true)"); page.wait_for_timeout(500)
    check('v3.3.2 레이어 창 — 복사해 둔 줄에 ‘· 복사해 둠’(옅어지지 않음)', W(f"(() => {{ const r = document.querySelector('#wbl .wbl-r[data-id=\"{v1}\"]'); return !!r && r.classList.contains('vb-copy') && !r.classList.contains('vb-cut') && getComputedStyle(r, '::after').content.includes('복사해 둠') && +getComputedStyle(r.querySelector('.nm')).opacity === 1; }})()"))
    W("Layers.open(false)"); page.wait_for_timeout(200)
    nv0 = W("Object.keys(S.items).length")
    page.mouse.move(rect(BAND(ZB))[0] + 900, rect(BAND(ZB))[1] + 60)
    paste(page, 'https://youtu.be/pl000000001')
    page.wait_for_timeout(900)
    check('다른 데서 새로 복사해 온 유튜브 링크면 원래 붙여넣기(그 영상이 새로) · 클립은 그대로', W("Object.values(S.items).some(i => i.vid === 'pl000000001')") and W(CLIP) == json.dumps(['copy', 'w', v1]).replace(' ', ''))
    n1 = W("Object.keys(S.items).length"); paste(page, ''); page.wait_for_timeout(700)
    check('받은 글이 비었으면 이 클립을 붙임', W("Object.keys(S.items).length") == n1 + 1)
    W("Docs.startText('wtx')"); page.wait_for_timeout(1200)
    page.keyboard.press('Control+a'); page.keyboard.press('Control+c'); page.wait_for_timeout(300)
    check('글 위젯을 고치는 중 Ctrl+C는 글 복사(클립 그대로)', W(CLIP) == json.dumps(['copy', 'w', v1]).replace(' ', ''))
    W("Docs.stopText()"); page.wait_for_timeout(500)
    W(f"Canvas.select('{v0}', false)")
    seltext = W("""(() => { const tw = document.createTreeWalker(document.querySelector('#st-inner'), NodeFilter.SHOW_TEXT);
      for (let n = tw.nextNode(); n; n = tw.nextNode()) { const el = n.parentElement; if (!n.textContent.trim() || !el || el.closest('.vb-doc, .edoc, input, textarea')) continue;
        if (getComputedStyle(el).userSelect === 'none' || getComputedStyle(el).webkitUserSelect === 'none') continue; if (!el.getClientRects().length) continue;
        const r = document.createRange(); r.selectNodeContents(n); getSelection().removeAllRanges(); getSelection().addRange(r); const t = String(getSelection()); if (t.trim()) return t; }
      return ''; })()""")
    page.keyboard.press('Control+c'); page.wait_for_timeout(300)
    check('판의 글자를 골라 두고 Ctrl+C는 그 글 복사(클립 그대로)', bool(seltext.strip()) and W(CLIP) == json.dumps(['copy', 'w', v1]).replace(' ', ''), seltext)
    W("getSelection().removeAllRanges()")
    sel(v0); page.keyboard.press('Control+x'); page.wait_for_timeout(300)
    W("Layers.open(true)"); page.wait_for_timeout(500)
    check('레이어 창 — 잘라 둔 줄은 옅게 · ‘잘라 둠’', W(f"(() => {{ const r = document.querySelector('#wbl .wbl-r[data-id=\"{v0}\"]'); return !!r && r.classList.contains('vb-cut') && getComputedStyle(r, '::after').content.includes('잘라 둠') && (() => {{ const a = r.querySelector('.nm').getBoundingClientRect(), t = r.getBoundingClientRect(); return a.right < t.right - 40; }})(); }})()"))
    W("Layers.open(false)")
    W(f"tx(null, put => put('items', '{v0}', Object.assign({{}}, S.items['{v0}'], {{ trashed: true }})), {{ quiet: true }})"); page.wait_for_timeout(500)
    check('잘라 둔 것이 지워지면 클립 비움(막대도)', W(f"[{CLIP}, !!document.querySelector('#vb-clipbar')]") == ['null', False])
    W("undo()"); page.wait_for_timeout(500)
    W("UI.view = 'all'; saveUI(); App.render()"); page.wait_for_timeout(800)
    page.click(f'#st-inner .vb-card[data-card="{v1}"]', button='right'); page.wait_for_timeout(300)
    mt = menu_texts(); check('전체 보기 카드 메뉴에 잘라내기 · 복사', any(t.startswith('잘라내기') for t in mt) and any(t.startswith('복사') for t in mt), mt)
    menu_pick('복사')
    check('v3.3.2 전체 보기 — 복사해 둔 카드에 겹선 테', W(f"(() => {{ const c = document.querySelector('#st-inner .vb-card[data-card=\"{v1}\"]'); return [c.classList.contains('vb-copy'), getComputedStyle(c).outlineStyle]; }})()") == [True, 'double'])
    W("UI.view = 'tab'; saveUI(); App.render()"); page.wait_for_timeout(600)
    page.wait_for_timeout(800); page.reload(); page.wait_for_timeout(1800)
    check('새로고침 — 복사해 둔 것 그대로(막대)', W(CLIP) == json.dumps(['copy', 'w', v1]).replace(' ', '') and '복사해 둔 것' in W(BAR))
    check('v3.3.2 새로고침 뒤에도 겹선 테 · 조여 듦은 없음(복사한 순간만)', W(f"(() => {{ const e = document.querySelector('{WB(v1)}'); return !!e && [e.classList.contains('vb-copy'), e.classList.contains('vb-copynow')]; }})()") == [True, False])
    check('콘솔 오류 없음', not [e for e in errs if 'error' in e.lower()], errs)
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
sys.exit(0 if ok else 1)
