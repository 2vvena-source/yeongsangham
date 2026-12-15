# v7.0 시험 — 폰 보기 메뉴 · 폰 미리보기 칸 서랍 · 보드 자리는 이 기기에만(작가 12/15 10:00 ‘이어서 진행’ — 계획의 v7 모바일 첫 판)
#   ① PC(761 이상)는 주소 줄 단추 그대로 — ‘보기 ▾’(#viewdd)는 숨음
#   ② 폰(760 이하) — [작업대] · [탭 | 이어보기 | 전체] 대신 ‘보기 ▾’ 한 단추(지금 보기 이름 + 꺾쇠 · 작업실 견본 #st-wbvdd 그대로)
#   ③ 메뉴 = 머리 ‘구역 보기’ · 탭 · 이어보기 · 전체 · │ 미리보기 칸 · 탭 줄 · │ 작업대 · 보드(그림) — 고른 것 ✓ · ‘전체’에서는 칸 · 탭 줄 뺌
#   ④ 폰 미리보기 칸 = 판 위에 덮이는 서랍(판을 밀지 않음 · 그림자) · 탭을 고르면 닫힘 · 바깥을 누르면 닫힘
#   ⑤ 보드 자리 — 저절로 놓인 자리는 이 기기에만(Board.lpos · 공유 저장소 bp 쓰기 없음) · 줄 수가 같아도 줄 폭이 바뀌면 다시 놓아 카드 사이 24 그대로
import os, sys, re
sys.path.insert(0, os.path.dirname(__file__))
from harness import URL, install_routes, _serve
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

SEED = r"""() => { const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), now = Date.now();
  const v = (id, z, x, y, ex) => Object.assign({ kind: 'video', zone: z, x, y, w: 300, h: 268, z: 1, hidden: false, vid: (id + 'xxxxxxxxxxx').slice(0, 11), url: 'https://www.youtube.com/watch?v=' + (id + 'xxxxxxxxxxx').slice(0, 11), title: '영상 ' + id, channel: '채널', dur: '3:00', memo: '', createdAt: now }, ex || {});
  tx(null, put => {
    put('zones', Z.id, Object.assign({}, Z, { order: 1 }));
    put('items', 'v1', v('v1', Z.id, 24, 40)); put('items', 'v2', v('v2', Z.id, 344, 40)); put('items', 'v3', v('v3', Z.id, 664, 40));
    put('groups', 'g1', { zone: Z.id, x: 24, y: 340, w: 640, h: 330, z: 3, name: '남주 쪽', hue: 'n-pink', createdAt: now });
    put('items', 'k1', v('k1', Z.id, 16, 16, { group: 'g1' }));
    put('zones', 'Z2', { tab: T.id, name: '둘째 구역', order: 2 });
    put('items', 'w1', v('w1', 'Z2', 24, 40)); put('items', 'w2', v('w2', 'Z2', 344, 40));
    put('tabs', 'T2', { page: P.id, name: '둘째 탭', order: 99999 }); put('zones', 'Z3', { tab: 'T2', name: '기본', order: 1 });
    put('items', 'x1', v('x1', 'Z3', 24, 40)); put('items', 'x2', v('x2', 'Z3', 344, 40));
  }, { quiet: true, raw: true });
  UI.pv = false; UI.view = 'tab'; saveUI(); Undo.stack.length = 0; App.render(); return Z.id; }"""
# 판 하나(구역)의 카드 — 줄마다 위아래 사이
GAPS = r"""(zid) => { const cs = [...document.querySelectorAll(`#st-inner .secband[data-sec="${zid}"] .wbgrid > .wbw, #st-inner .secband[data-sec="${zid}"] .wbgrid > .wbg`)].map(c => { const r = c.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), h: Math.round(r.height), w: Math.round(r.width) }; });
  const byx = {}; cs.forEach(c => (byx[c.x] = byx[c.x] || []).push(c)); const gaps = []; Object.values(byx).forEach(col => { col.sort((a, b) => a.y - b.y); for (let i = 1; i < col.length; i++) gaps.push(col[i].y - (col[i - 1].y + col[i - 1].h)); });
  return { n: Object.keys(byx).length, w: [...new Set(cs.map(c => c.w))], gaps, cards: cs.length }; }"""
MENU = "[...document.querySelectorAll('body > .menu .mh, body > .menu button, body > .menu hr')].map(b => b.tagName === 'HR' ? '│' : b.classList.contains('mh') ? '#' + b.textContent.trim() : b.textContent.trim() + (b.querySelector('svg.ic') ? '◆' : ''))"
DD = "(() => { const d = document.querySelector('#viewdd'), cs = getComputedStyle(d); return { disp: cs.display, text: d.textContent.trim(), chev: !!d.querySelector('svg.ic.dd'), dis: d.disabled }; })()"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    # ---------- PC ----------
    ctx = b.new_context(viewport={'width': 1060, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    Z1 = W(SEED); page.wait_for_timeout(600); W("Box.open(false)"); page.wait_for_timeout(500)
    st = W("[getComputedStyle(document.querySelector('#viewdd')).display, getComputedStyle(document.querySelector('#viewseg')).display, getComputedStyle(document.querySelector('#formbtn')).display]")
    check('① PC — ‘보기 ▾’ 숨음 · [탭 | 이어보기 | 전체] · [작업대] 그대로', st == ['none', 'flex', 'flex'], st)
    # ⑤ PC — 보드 · 줄 수가 같아도(1060 = 두 줄) 미리보기 칸을 열면 줄 폭이 줄어 → 다시 놓아 사이 24 그대로(전에는 120까지 벌어졌음)
    writes = []
    W("""(() => { const w0 = Store.write.bind(Store); window.__bpw = 0; Store.write = (c, id, o) => { if (o && o.bp && !o.bp.u) window.__bpw++; return w0(c, id, o); }; })()""")
    page.click('#formbtn'); page.wait_for_timeout(900); W("Canvas.setView('stream')"); page.wait_for_timeout(900)
    a = W(GAPS, Z1)
    page.click('#pvbtn'); page.wait_for_timeout(1100)
    c = W(GAPS, Z1)
    page.click('#pvbtn'); page.wait_for_timeout(1100)
    d = W(GAPS, Z1)
    check('⑤ PC 보드 두 줄 — 미리보기 칸을 열어 줄 폭이 줄어도(줄 수 그대로) 카드 사이 24 · 닫아도 24', a['n'] == c['n'] == d['n'] == 2 and c['w'][0] < a['w'][0] and all(g == 24 for g in a['gaps'] + c['gaps'] + d['gaps']), [a, c, d])
    lp = W("Board.lpos('v1')"); cw = W(f"document.querySelector('#st-inner .secband[data-sec=\"{Z1}\"] .wbgrid')._cw")
    check('⑤ 저절로 놓인 자리 = 이 기기에(Board.lpos — 줄 수 · 줄 폭) · 공유 저장소 bp 쓰기 없음', lp and lp['n'] == 2 and lp['w'] == cw and W("window.__bpw") == 0 and W("['v1','v2','v3'].every(id => !S.items[id].bp) && !S.groups.g1.bp"), [lp, cw, W("window.__bpw")])
    page.set_viewport_size({'width': 1400, 'height': 900}); page.wait_for_timeout(1200)
    e = W(GAPS, Z1)
    check('⑤ 창을 넓혀 줄이 셋 — 읽는 차례로 다시 · 사이 24 · 쓰기 없음', e['n'] == 3 and all(g == 24 for g in e['gaps']) and W("window.__bpw") == 0 and W("Board.lpos('v1').n") == 3, [e, W("Board.lpos('v1')")])
    ctx.close()

    # ---------- 폰 ----------
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('phone: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('phone: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    Z1 = W(SEED); page.wait_for_timeout(600); W("Box.open(false)"); page.wait_for_timeout(600)
    def pick(label):
        loc = page.locator('body > .menu button').filter(has_text=re.compile('^' + re.escape(label) + '( ✓)?$'))
        loc.first.click(); page.wait_for_timeout(900)
    def open_menu():
        page.tap('#viewdd'); page.wait_for_timeout(400)
        return W(MENU)
    dd = W(DD)
    st = W("[getComputedStyle(document.querySelector('#viewseg')).display, getComputedStyle(document.querySelector('#formbtn')).display, getComputedStyle(document.querySelector('#pvbtn')).display, getComputedStyle(document.querySelector('#tabrowbtn')).display]")
    check('② 폰 — [작업대] · [탭 | 이어보기 | 전체] · 맨 왼쪽 단추 둘은 숨고 ‘보기 ▾’ 하나(지금 보기 ‘탭’ + 꺾쇠)', dd['disp'] != 'none' and dd['text'] == '탭' and dd['chev'] and not dd['dis'] and st == ['none', 'none', 'none', 'none'], [dd, st])
    r = W("(() => { const a = document.querySelector('#viewdd').getBoundingClientRect(), w = document.querySelector('#wbadd').getBoundingClientRect(), l = document.querySelector('#layersbtn').getBoundingClientRect(); return [a.left > w.right - 1, a.right < l.left + 1, Math.abs(a.top - w.top) < 4, a.right <= innerWidth]; })()")
    check('② 자리 = 주소 줄 둘째 줄 ‘＋ 위젯’과 ‘레이어’ 사이 · 화면 안', all(r), r)
    m = open_menu()
    check('③ 메뉴 — 구역 보기 · 탭 ✓ · 이어보기 · 전체 │ 미리보기 칸 · 탭 줄 ✓ │ 작업대 ✓ · 보드(그림)', m == ['#구역 보기', '탭 ✓', '이어보기', '전체', '│', '미리보기 칸', '탭 줄 ✓', '│', '작업대 ✓◆', '보드◆'], m)
    pick('이어보기')
    check('④ 이어보기 고름 → 보기 = 이어보기 · 단추 글 ‘이어보기’', W("Canvas.view()") == 'stream' and W(DD)['text'] == '이어보기', [W("Canvas.view()"), W(DD)])
    open_menu(); pick('보드')
    g = W(GAPS, Z1)
    check('④ 보드 고름 → 보드 · 단추 글 ‘보드 · 이어보기’ · 판 한 줄(카드 폭 = 판 폭) · 사이 24', W("Board.form()") == 'board' and W(DD)['text'] == '보드 · 이어보기' and g['n'] == 1 and len(g['w']) == 1 and all(x == 24 for x in g['gaps']), [W(DD), g])
    lp = W("Board.lpos('v1')")
    check('⑤ 폰 자리도 이 기기에(줄 수 1) · 공유 저장소에는 없음', lp and lp['n'] == 1 and W("!S.items.v1.bp"), lp)
    m = open_menu()
    check('③ 보드에서 메뉴 — 보드 ✓ · 이어보기 ✓', '보드 ✓◆' in m and '이어보기 ✓' in m and '작업대◆' in m, m)
    cv0 = W("document.querySelector('#st-canvas').getBoundingClientRect().left")
    pick('미리보기 칸')
    g2 = W(GAPS, Z1)
    pv = W("(() => { const p = document.querySelector('#cstage > .wbpv'), cs = getComputedStyle(p), r = p.getBoundingClientRect(); return { on: document.querySelector('#cstage').classList.contains('wbpv-on'), vis: cs.visibility, op: +cs.opacity, shadow: cs.boxShadow !== 'none', z: cs.zIndex, left: Math.round(r.left), w: Math.round(r.width), thumbs: p.querySelectorAll('[data-pt]').length }; })()")
    cv1 = W("document.querySelector('#st-canvas').getBoundingClientRect().left")
    check('⑥ 미리보기 칸 → 판 위에 덮이는 서랍(판은 제자리 · 그림자) · 탭 그림 둘', W("UI.pv") is True and pv['on'] and pv['vis'] == 'visible' and pv['op'] > 0.9 and pv['shadow'] and pv['thumbs'] == 2 and abs(cv1 - cv0) < 1, [pv, cv0, cv1])
    check('⑥ 판 폭 그대로라 보드 다시 놓지 않음(카드 폭 · 사이 그대로)', g2['w'] == g['w'] and all(x == 24 for x in g2['gaps']), [g, g2])
    top = W("(() => { const p = document.querySelector('#cstage > .wbpv').getBoundingClientRect(); const e = document.elementFromPoint(p.left + 60, p.top + 60); return !!(e && e.closest('.wbpv')); })()")
    check('⑥ 칸이 카드 위에 보임(칸 자리를 누르면 칸)', top)
    page.tap('#cstage > .wbpv [data-pt="T2"]'); page.wait_for_timeout(1000)
    check('⑦ 탭 그림(둘째 탭)을 누르면 그 탭 · 서랍이 닫힘', W("UI.tab") == 'T2' and W("UI.pv") is False and not W("document.querySelector('#cstage').classList.contains('wbpv-on')"), [W("UI.tab"), W("UI.pv")])
    open_menu(); pick('미리보기 칸')
    check('⑧ 다시 열기', W("UI.pv") is True)
    box = W("(() => { const r = document.querySelector('#st-canvas').getBoundingClientRect(); return [r.left + r.width - 40, r.top + r.height - 60]; })()")
    page.touchscreen.tap(box[0], box[1]); page.wait_for_timeout(700)
    check('⑧ 판(칸 바깥)을 누르면 서랍이 닫힘', W("UI.pv") is False and not W("document.querySelector('#cstage').classList.contains('wbpv-on')"), W("UI.pv"))
    open_menu(); pick('탭 줄')
    check('⑨ 탭 줄 끄기 → 판 위 탭 줄 숨음 · 메뉴에 ‘탭 줄’(✓ 없음)', W("UI.tabrow") is False and W("document.querySelector('#st-inner .wbnav.wbn-a').hidden") and '탭 줄' in open_menu(), W("UI.tabrow"))
    pick('탭 줄')
    check('⑨ 다시 켜기 → 탭 줄 보임', W("UI.tabrow") is True and not W("document.querySelector('#st-inner .wbnav.wbn-a').hidden"))
    open_menu(); pick('전체')
    m = open_menu()
    check('⑩ 전체 — 단추 글 ‘전체’(보드여도 이름만) · 메뉴에 칸 · 탭 줄 없음 · 전체 ✓', W(DD)['text'] == '전체' and m == ['#구역 보기', '탭', '이어보기', '전체 ✓', '│', '작업대◆', '보드 ✓◆'], [W(DD), m])
    pick('작업대')
    check('⑩ 전체에서 작업대 → 작업대 · 전체 전 보기(이어보기)로', W("Board.form()") == 'desk' and W("Canvas.view()") == 'stream' and W(DD)['text'] == '이어보기', [W("Board.form()"), W("Canvas.view()"), W(DD)])
    W("Timeline.open(true)"); page.wait_for_timeout(900)
    tl = W("(() => { const d = document.querySelector('#viewdd'), cs = getComputedStyle(d); return [document.querySelector('#libbar').classList.contains('vb-tldim'), +cs.opacity, cs.pointerEvents]; })()")
    check('⑪ 타임라인에서는 다른 판 단추처럼 흐리게 · 안 눌림', tl[0] and tl[1] < 0.5 and tl[2] == 'none', tl)
    W("Timeline.open(false)"); page.wait_for_timeout(600)
    check('⑫ 콘솔 오류 없음', not errs, errs)
    ctx.close(); b.close()
print('ALL PASS' if ok else 'SOME FAIL')
