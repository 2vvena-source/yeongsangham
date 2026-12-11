# v4.12 시험 — 같은 영상 알림(작가 12/9 13:51 ‘같은 영상이 이미 있으면 알려 주세요’ · 12/12 00:18 ‘어디에 있는지 알려 주든지, 일단 올려는 주되 경고 알림 — 아예 영상이 안 올라가니까 답답’)
#   ① Ctrl+V — 같은 구역에 있는 영상도 새로 놓음 · 알림 ‘‘기본’에 놓았어요 — 같은 영상이 소분류 › 탭에도 있어요’ + 가서 보기 · 되돌리기 · 새 것이 골라짐 · 가서 보기 = 있던 것을 고름
#   ② 다른 소분류에 있는 것 — 알림에 그 소분류 › 탭 · 가서 보기 = 그 소분류로
#   ③ 타래의 장으로 있는 것 — ‘타래 ‘이름’ · 소분류 › 탭’ · 가서 보기 = 타래 창의 그 장 · M.findVid가 장도 찾음
#   ④ 두 곳 이상 — ‘… 외 1곳에도’ · ⑤ 섞어 붙이기 — ‘영상 2개를 … — 1개는 …에도’ · 알림의 되돌리기 = 이번에 놓은 것 전부
#   ⑥ ‘＋ 위젯 › 영상 링크 붙여넣기’ 창도 같음
#   ⑦ 상자에 담기 — 판에 있는 영상도 담고 그 자리 알림(가서 보기 · 되돌리기) · 상자에 이미 있는 영상만은 또 담지 않음 — ‘이미 상자에 있는 영상이에요’ + 가서 보기(상자의 그 줄 반짝)
#   ⑧ 상자에서 판에 놓기 — 같은 영상이면 알림 · 놓기와 상자 줄 빼기가 되돌리기 한 번(전에는 둘)
#   ⑨ 스크랩존 — 영상함에만 있는 영상은 알림 없음(공간마다 따로 · v2.6) · 스크랩존 안에서 같은 영상이면 알림
#   ⑩ 안내 글 · 콘솔 오류 없음
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, paste, paste_box
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

TOASTS = """window.__toasts = []; window.__last = '';
new MutationObserver(() => { const t = document.getElementById('toast'); const s = t && t.classList.contains('on') ? (t.querySelector('span') || t).textContent : ''; if (s && s !== window.__last) { window.__last = s; window.__toasts.push(s); } if (!s) window.__last = ''; }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });"""

def seed_js(Z):
    v = lambda i, zone, x, y, vid, t, z: f"put('items', '{i}', {{ kind: 'video', zone: {zone}, x: {x}, y: {y}, w: 300, h: 268, z: {z}, hidden: false, vid: '{vid}', kind2: 'video', url: 'https://www.youtube.com/watch?v={vid}', title: '{t}', tguess: false, channel: '채널 가', dur: '3:33', thumb: null, memo: '', createdAt: Date.now() - {90000 - z * 1000} }});"
    zq = f"'{Z}'"
    return "tx(null, put => {" + v('wv1', zq, 24, 40, 'dQw4w9WgXcQ', '비 오는 날 재즈', 1) + v('wv2', zq, 344, 40, 'kJQP7kiw5Fk', '집중할 때 듣는 피아노', 2) + v('wv3', zq, 664, 40, 'aBcDeFgHiJk', '잠들기 전 빗소리', 3) + f"""
      put('items', 'wtr', {{ kind: 'tarae', zone: '{Z}', x: 24, y: 360, w: 300, h: 256, z: 5, hidden: false, name: '고백 장면 모음', createdAt: Date.now() - 3000 }});
      put('items', 'pg1', {{ kind: 'video', tarae: 'wtr', o: 1, vid: 'pl000000001', title: '장 하나', createdAt: Date.now() - 2900 }});
      put('items', 'pg2', {{ kind: 'video', tarae: 'wtr', prev: 'pg1', o: 2, vid: 'pl000000002', title: '장 둘', createdAt: Date.now() - 2800 }});
      put('cats', 'c2', {{ name: '둘째', order: 4096, createdAt: Date.now() }});
      put('pages', 'p2', {{ cat: 'c2', name: '회귀물 자료', icon: 'star', order: 1024, createdAt: Date.now() }});
      put('tabs', 't2', {{ page: 'p2', name: '참고', order: 1024, createdAt: Date.now() }});
      put('zones', 'z2', {{ tab: 't2', name: '기본', order: 1024, createdAt: Date.now() }});
      put('cats', 'cs', {{ name: '스크랩', space: 'scrap', order: 1024, createdAt: Date.now() }});
      put('pages', 'ps', {{ cat: 'cs', space: 'scrap', name: '모은 링크', icon: 'window', order: 1024, createdAt: Date.now() }});
      put('tabs', 'ts', {{ page: 'ps', name: '기본', order: 1024, createdAt: Date.now() }});
      put('zones', 'zs', {{ tab: 'ts', name: '기본', order: 1024, createdAt: Date.now() }});
    """ + v('wv9', "'z2'", 24, 40, 'zzzzzzzzzz9', '먼 곳의 영상', 1) + "}, { quiet: true, raw: true }); Undo.stack.length = 0; Undo.redo.length = 0; App.render();"

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1000, scale=1)
    ctx.add_init_script(TOASTS)
    W = page.evaluate
    toast = lambda: W("(() => { const t = document.getElementById('toast'); return t && t.classList.contains('on') ? (t.querySelector('span') || t).textContent : ''; })()")
    acts = lambda: W("[...document.querySelectorAll('#toast.on .tact')].map(b => b.textContent)")
    vids_in = lambda zone, vid: W(f"Object.values(S.items).filter(i => i.zone === '{zone}' && i.vid === '{vid}').map(i => i.id)")
    nitems = lambda: W("Object.keys(S.items).length")
    boxvids = lambda: W("Object.values(S.box).map(b => b.vid)")
    def tact(label):
        page.click(f'#toast.on .tact:has-text("{label}")'); page.wait_for_timeout(500)
    def home():
        W(f"(() => {{ App.setSpace('video'); UI.page = '{P1}'; UI.tab = '{T1}'; App.render(); Canvas.setZone('{Z}'); }})()"); page.wait_for_timeout(350)
    page.goto(URL); page.wait_for_timeout(1500)
    Z = W("Canvas.curZone().id"); T1 = W("UI.tab"); P1 = W("UI.page")
    W(seed_js(Z)); page.wait_for_timeout(500)
    ZN = W(f"S.zones['{Z}'].name"); HERE = W("Find.same('wv1').where")
    check('씨앗 — 이 구역에 영상 셋 · 타래(장 둘) · 다른 소분류에 영상 하나 · 자리 글', len(vids_in(Z, 'dQw4w9WgXcQ')) == 1 and W("Tarae.raw('wtr').length") == 2 and HERE == W(f"S.pages['{P1}'].name + ' › ' + S.tabs['{T1}'].name"), [HERE, ZN])
    check('M.findVid가 타래의 장도 찾음(판에 없고 장으로만 있는 영상)', W("(M.findVid('pl000000002') || {}).id") == 'pg2' and W("M.sameVids('dQw4w9WgXcQ').map(i => i.id)") == ['wv1'], W("(M.findVid('pl000000002') || {}).id"))

    # ---------- ① 같은 구역에 있는 영상을 Ctrl+V ----------
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(600)
    ids = vids_in(Z, 'dQw4w9WgXcQ'); new1 = [i for i in ids if i != 'wv1']
    check('이미 있는 영상도 새로 놓음(전에는 건너뜀) — 같은 영상 위젯이 둘', len(ids) == 2 and len(new1) == 1, ids)
    check(f'알림 ‘‘{ZN}’에 놓았어요 — 같은 영상이 {HERE}에도 있어요’ + 가서 보기 · 되돌리기', toast() == f'‘{ZN}’에 놓았어요 — 같은 영상이 {HERE}에도 있어요' and acts() == ['가서 보기', '되돌리기'], [toast(), acts()])
    check('새로 놓은 것이 골라져 있음', new1 and W("Canvas.V.sel") == new1[0], W("Canvas.V.sel"))
    tact('가서 보기')
    check('‘가서 보기’ → 있던 것(wv1)을 고름', W("Canvas.V.sel") == 'wv1' and W("UI.page") == P1, [W("Canvas.V.sel"), W("UI.page")])
    W("undo()"); page.wait_for_timeout(300)
    check('되돌리기(Ctrl+Z) → 새로 놓은 것만 빠짐', vids_in(Z, 'dQw4w9WgXcQ') == ['wv1'], vids_in(Z, 'dQw4w9WgXcQ'))

    # ---------- ② 다른 소분류에 있는 영상 ----------
    W("window.__toasts = []")
    paste(page, 'https://www.youtube.com/watch?v=zzzzzzzzzz9'); page.wait_for_timeout(600)
    FAR = W("Find.same('wv9').where")
    check(f'다른 소분류에 있는 것 — 여기에 놓고 알림에 ‘{FAR}’', len(vids_in(Z, 'zzzzzzzzzz9')) == 1 and toast() == f'‘{ZN}’에 놓았어요 — 같은 영상이 {FAR}에도 있어요' and FAR == '회귀물 자료 › 참고', [toast(), FAR])
    tact('가서 보기')
    check('‘가서 보기’ → 그 소분류로 가서 그 위젯을 고름', W("UI.page") == 'p2' and W("Canvas.V.sel") == 'wv9', [W("UI.page"), W("Canvas.V.sel")])
    home()

    # ---------- ③ 타래의 장으로 있는 영상 ----------
    paste(page, 'https://youtu.be/pl000000001'); page.wait_for_timeout(600)
    TW = W("Find.same('pg1').where")
    check('타래의 장으로 있는 것 — 놓고 알림에 ‘타래 ‘고백 장면 모음’ · 소분류 › 탭’', len(vids_in(Z, 'pl000000001')) == 1 and toast() == f'‘{ZN}’에 놓았어요 — 같은 영상이 {TW}에도 있어요' and TW.startswith('타래 ‘고백 장면 모음’ · '), [toast(), TW])
    tact('가서 보기'); page.wait_for_timeout(400)
    check('‘가서 보기’ → 타래 창이 열림(그 장)', W("Tarae.isOpen('wtr')"), W("Tarae.isOpen('wtr')"))
    W("Tarae.close && Tarae.close()"); page.keyboard.press('Escape'); page.wait_for_timeout(300); home()

    # ---------- ④ 두 곳 이상 ----------
    paste(page, 'https://youtu.be/kJQP7kiw5Fk'); page.wait_for_timeout(500)
    paste(page, 'https://youtu.be/kJQP7kiw5Fk'); page.wait_for_timeout(600)
    check('세 번째로 놓으면 ‘… 외 1곳에도 있어요’ · 위젯 셋', len(vids_in(Z, 'kJQP7kiw5Fk')) == 3 and toast() == f'‘{ZN}’에 놓았어요 — 같은 영상이 {HERE} 외 1곳에도 있어요', [toast(), vids_in(Z, 'kJQP7kiw5Fk')])
    W("undo(); undo()"); page.wait_for_timeout(300)

    # ---------- ⑤ 섞어 붙이기 · 알림의 되돌리기 ----------
    n0 = nitems()
    paste(page, 'https://youtu.be/aBcDeFgHiJk https://youtu.be/qqqqqqqqqq1'); page.wait_for_timeout(600)
    check('섞어 붙이기 — 둘 다 놓음 · ‘영상 2개를 … — 1개는 …에도 있어요’', nitems() == n0 + 2 and toast() == f'영상 2개를 ‘{ZN}’에 놓았어요 — 1개는 {HERE}에도 있어요' and acts() == ['가서 보기', '되돌리기'], [toast(), nitems() - n0])
    tact('되돌리기')
    check('알림의 되돌리기 → 이번에 놓은 둘 다 빠짐', nitems() == n0 and vids_in(Z, 'aBcDeFgHiJk') == ['wv3'], nitems() - n0)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ https://youtu.be/aBcDeFgHiJk'); page.wait_for_timeout(600)
    check('둘 다 이미 있던 것 — ‘2개는 이미 있던 영상이에요(첫 것은 …)’', toast() == f'영상 2개를 ‘{ZN}’에 놓았어요 — 2개는 이미 있던 영상이에요(첫 것은 {HERE})', toast())
    W("undo()"); page.wait_for_timeout(300)
    paste(page, 'https://youtu.be/qqqqqqqqqq3'); page.wait_for_timeout(600)
    check('처음 보는 영상은 전과 같음 — ‘영상 1개를 ‘기본’에 놓았어요’ + 되돌리기', toast() == f'영상 1개를 ‘{ZN}’에 놓았어요' and acts() == ['되돌리기'], [toast(), acts()])
    W("undo()"); page.wait_for_timeout(300)

    # ---------- ⑥ ＋ 위젯 › 영상 링크 붙여넣기 창 ----------
    page.click('#wbadd'); page.wait_for_timeout(300); page.click('.menu button:has-text("영상 링크 붙여넣기")'); page.wait_for_timeout(400)
    page.fill('.dlg textarea', 'https://youtu.be/dQw4w9WgXcQ'); page.click('.dlg button:has-text("담기")'); page.wait_for_timeout(600)
    check('‘영상 링크 붙여넣기’ 창도 — 놓고 알림(가서 보기 · 되돌리기)', len(vids_in(Z, 'dQw4w9WgXcQ')) == 2 and toast() == f'‘{ZN}’에 놓았어요 — 같은 영상이 {HERE}에도 있어요' and acts() == ['가서 보기', '되돌리기'], [toast(), acts()])
    W("undo()"); page.wait_for_timeout(300)

    # ---------- ⑦ 상자에 담기 ----------
    W("Box.open(true)"); page.wait_for_timeout(400)
    paste_box(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(600)
    check('상자 — 판에 있는 영상도 담고 알림에 그 자리 + 가서 보기 · 되돌리기', boxvids().count('dQw4w9WgXcQ') == 1 and toast() == f'영상 1개를 상자에 담았어요 — 같은 영상이 {HERE}에도 있어요' and acts() == ['가서 보기', '되돌리기'], [toast(), acts(), boxvids()])
    paste_box(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(600)
    check('상자에 이미 있는 영상 — 또 담지 않음 · ‘이미 상자에 있는 영상이에요’ + 가서 보기', boxvids().count('dQw4w9WgXcQ') == 1 and toast() == '이미 상자에 있는 영상이에요' and acts() == ['가서 보기'], [toast(), acts()])
    tact('가서 보기')
    BX = W("Object.values(S.box).find(b => b.vid === 'dQw4w9WgXcQ').id")
    check('‘가서 보기’ → 상자의 그 줄이 반짝', W(f"!!document.querySelector('#vbx .vbx-r[data-id=\"{BX}\"].vb-fflash')"), BX)

    # ---------- ⑧ 상자에서 판에 놓기 ----------
    nb, n0 = len(boxvids()), nitems()
    W(f"Box.drop(['{BX}'], '{Z}', null)"); page.wait_for_timeout(600)
    check('상자 줄을 놓으면 — 같은 영상이어도 놓고(줄은 상자에서 빠짐) 알림 · 가서 보기 · 되돌리기', nitems() == n0 + 1 and len(boxvids()) == nb - 1 and toast() == f'‘{ZN}’에 놓았어요 — 같은 영상이 {HERE}에도 있어요' and acts() == ['가서 보기', '되돌리기'], [toast(), nitems() - n0, len(boxvids())])
    tact('되돌리기')
    check('알림의 되돌리기 한 번 → 놓은 위젯도 빠지고 상자 줄도 돌아옴(전에는 줄만)', nitems() == n0 and len(boxvids()) == nb and W(f"!!S.box['{BX}']"), [nitems() - n0, len(boxvids())])
    paste_box(page, 'https://youtu.be/qqqqqqqqqq7'); page.wait_for_timeout(500)
    B7 = W("Object.values(S.box).find(b => b.vid === 'qqqqqqqqqq7').id")
    n0 = nitems()
    W(f"Box.drop(['{B7}'], '{Z}', null)"); page.wait_for_timeout(600)
    t7 = toast()
    check('처음 보는 영상을 상자에서 놓으면 전과 같은 알림 + 되돌리기', nitems() == n0 + 1 and t7.endswith(f'‘{ZN}’에 놓았어요') and acts() == ['되돌리기'], [t7, acts()])
    tact('되돌리기')
    check('그 되돌리기도 한 번에 둘 다(위젯 빠짐 · 줄 돌아옴)', nitems() == n0 and W(f"!!S.box['{B7}']"), nitems() - n0)
    W("Box.open(false)"); page.wait_for_timeout(300)

    # ---------- ⑨ 스크랩존 ----------
    W("(() => { App.setSpace('scrap'); UI.page = 'ps'; UI.tab = 'ts'; App.render(); Canvas.setZone('zs'); })()"); page.wait_for_timeout(400)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(700)
    check('스크랩존 — 영상함에만 있는 영상은 알림 없이 놓음(공간마다 따로)', len(vids_in('zs', 'dQw4w9WgXcQ')) == 1 and toast() == '영상 1개를 ‘기본’에 놓았어요', toast())
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(700)
    SW = W("Find.same(Object.values(S.items).find(i => i.zone === 'zs' && i.vid === 'dQw4w9WgXcQ').id).where")
    check('스크랩존 안에서 같은 영상 — 놓고 알림에 스크랩존의 자리', len(vids_in('zs', 'dQw4w9WgXcQ')) == 2 and toast() == f'‘기본’에 놓았어요 — 같은 영상이 {SW}에도 있어요' and SW == '모은 링크 › 기본', [toast(), SW])
    home()

    # ---------- ⑩ 안내 · 오류 ----------
    W("Guide.open(true)"); page.wait_for_timeout(300)
    g = W("document.querySelector('#guide .vb-gl li').textContent")
    check('안내 ‘담기’ 줄에 같은 영상 알림(가서 보기 · 되돌리기 · 상자는 또 담지 않음)', '같은 영상이 이미 있어도 그대로 놓고' in g and '가서 보기' in g and '되돌리기' in g and '상자에 이미 있는 영상만은 또 담지 않아요' in g, g)
    W("Guide.open(false)")
    bad = [e for e in errs if 'favicon' not in e and 'fonts.googleapis' not in e]
    check('콘솔 오류 없음', not bad, bad)
    b.close()
print('ALL PASS' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
