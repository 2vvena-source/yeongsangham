# v4.12 · v4.12.1 시험 — 같은 영상 알림(작가 12/9 13:51 ‘같은 영상이 이미 있으면 알려 주세요 · 확인 버튼 누르면 넣는 게 가능은 하게’
#   · 12/12 10:35 ‘그래도 넣기 단추로 — 확인 메시지 한 번 더 · 가서 보기도 여기서 · 바로 넣어지지 않아도 됨’ — v4.12의 ‘일단 놓기’를 물림)
#   ① Ctrl+V — 같은 구역에 있는 영상은 넣지 않음 · ‘이미 소분류 › 탭에 있어요’ + 가서 보기 · 그래도 넣기 · 가서 보기 = 있던 것을 고름
#      · 그래도 넣기 = 하나 더(골라짐) + ‘같은 영상을 ‘기본’에 하나 더 놓았어요’ + 되돌리기 · 그 되돌리기 = 그것만 빠짐
#   ② 다른 소분류에 있는 것 — 알림에 그 소분류 › 탭 · 가서 보기 = 그 소분류로   ③ 타래의 장 — ‘타래 ‘이름’ · …’ · 가서 보기 = 타래 창 · M.findVid가 장도 찾음
#   ④ 두 곳 이상 — ‘… 외 1곳에 있어요’   ⑤ 섞어 붙이기 — 새것만 놓고 ‘영상 1개를 … · 1개는 이미 있어 건너뜀’ + 가서 보기 · 그래도 넣기 · 되돌리기
#      · 다 이미 있던 여럿 — ‘이미 있는 영상 2개예요 — 첫 것은 …’ · 처음 보는 영상은 전과 같음 · 한 번에 붙인 같은 링크 둘은 하나만
#   ⑥ ‘＋ 위젯 › 영상 링크 붙여넣기’ 창도 같음
#   ⑦ 상자에 담기 — 판에 있는 영상은 담지 않고 알림(가서 보기 · 그래도 넣기) · 그래도 넣기 = 상자에 줄(again) · 상자에 이미 있는 것 — ‘이미 상자에 있는 영상이에요’ + 가서 보기(줄 반짝)
#   ⑧ 상자에서 놓기 — again 줄은 묻지 않고 놓음(되돌리기 한 번에 위젯 · 줄 둘 다) · 판에 있는 영상의 줄은 놓지 않고 상자에 그대로 + 알림 · 그래도 넣기 = 놓고 그 줄을 뺌(되돌리기 한 번에 둘 다)
#   ⑨ 스크랩존 — 영상함에만 있는 영상은 묻지 않음(공간마다 따로) · 스크랩존 안의 같은 영상 · 같은 링크 · 같은 파일 = 넣지 않고 가서 보기 · 그래도 넣기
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

MK = "const mk = ([n, t, b]) => new File([typeof b === 'number' ? new Uint8Array(b) : b], n, { type: t });"
PASTEF = "([specs, text]) => { " + MK + " const dt = new DataTransfer(); specs.forEach(s => dt.items.add(mk(s))); if (text) dt.setData('text/plain', text); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"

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
    W = page.evaluate
    toast = lambda: W("(() => { const t = document.getElementById('toast'); return t && t.classList.contains('on') ? (t.querySelector('span') || t).textContent : ''; })()")
    acts = lambda: W("[...document.querySelectorAll('#toast.on .tact')].map(b => b.textContent)")
    vids_in = lambda zone, vid: W(f"Object.values(S.items).filter(i => i.zone === '{zone}' && i.vid === '{vid}').map(i => i.id)")
    nitems = lambda: W("Object.keys(S.items).length")
    boxvids = lambda: W("Object.values(S.box).map(b => b.vid)")
    ASK = ['가서 보기', '그래도 넣기']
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
    W("Canvas.select('wv3')")
    n0 = nitems()
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(600)
    check('이미 있는 영상은 넣지 않음(v4.12.1 — 바로 넣지 않고 물음)', nitems() == n0 and vids_in(Z, 'dQw4w9WgXcQ') == ['wv1'], nitems() - n0)
    check(f'알림 ‘이미 {HERE}에 있어요’ + 가서 보기 · 그래도 넣기', toast() == f'이미 {HERE}에 있어요' and acts() == ASK, [toast(), acts()])
    tact('가서 보기')
    check('‘가서 보기’ → 있던 것(wv1)을 고름', W("Canvas.V.sel") == 'wv1' and W("UI.page") == P1, [W("Canvas.V.sel"), W("UI.page")])
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(600)
    tact('그래도 넣기')
    ids = vids_in(Z, 'dQw4w9WgXcQ'); new1 = [i for i in ids if i != 'wv1']
    check('‘그래도 넣기’ → 같은 영상이 하나 더 · 새것이 골라짐', len(ids) == 2 and len(new1) == 1 and W("Canvas.V.sel") == new1[0], [ids, W("Canvas.V.sel")])
    check(f'그 뒤 알림 ‘같은 영상을 ‘{ZN}’에 하나 더 놓았어요’ + 되돌리기', toast() == f'같은 영상을 ‘{ZN}’에 하나 더 놓았어요' and acts() == ['되돌리기'], [toast(), acts()])
    tact('되돌리기')
    check('그 되돌리기 → 하나 더 넣은 것만 빠짐', vids_in(Z, 'dQw4w9WgXcQ') == ['wv1'] and nitems() == n0, vids_in(Z, 'dQw4w9WgXcQ'))

    # ---------- ② 다른 소분류에 있는 영상 ----------
    paste(page, 'https://www.youtube.com/watch?v=zzzzzzzzzz9'); page.wait_for_timeout(600)
    FAR = W("Find.same('wv9').where")
    check(f'다른 소분류에 있는 것 — 넣지 않고 ‘이미 {FAR}에 있어요’', vids_in(Z, 'zzzzzzzzzz9') == [] and toast() == f'이미 {FAR}에 있어요' and FAR == '회귀물 자료 › 참고' and acts() == ASK, [toast(), FAR])
    tact('가서 보기')
    check('‘가서 보기’ → 그 소분류로 가서 그 위젯을 고름', W("UI.page") == 'p2' and W("Canvas.V.sel") == 'wv9', [W("UI.page"), W("Canvas.V.sel")])
    home()

    # ---------- ③ 타래의 장으로 있는 영상 ----------
    paste(page, 'https://youtu.be/pl000000001'); page.wait_for_timeout(600)
    TW = W("Find.same('pg1').where")
    check('타래의 장으로 있는 것 — 넣지 않고 ‘이미 타래 ‘고백 장면 모음’ · 소분류 › 탭에 있어요’', vids_in(Z, 'pl000000001') == [] and toast() == f'이미 {TW}에 있어요' and TW.startswith('타래 ‘고백 장면 모음’ · '), [toast(), TW])
    tact('가서 보기'); page.wait_for_timeout(400)
    check('‘가서 보기’ → 타래 창이 열림(그 장)', W("Tarae.isOpen('wtr')"), W("Tarae.isOpen('wtr')"))
    W("Tarae.close && Tarae.close()"); page.keyboard.press('Escape'); page.wait_for_timeout(300); home()

    # ---------- ④ 두 곳 이상 ----------
    paste(page, 'https://youtu.be/kJQP7kiw5Fk'); page.wait_for_timeout(500); tact('그래도 넣기')
    paste(page, 'https://youtu.be/kJQP7kiw5Fk'); page.wait_for_timeout(600)
    check('두 곳에 있으면 ‘이미 … 외 1곳에 있어요’', len(vids_in(Z, 'kJQP7kiw5Fk')) == 2 and toast() == f'이미 {HERE} 외 1곳에 있어요', [toast(), vids_in(Z, 'kJQP7kiw5Fk')])
    W("undo()"); page.wait_for_timeout(300)
    check('되돌려 하나로', len(vids_in(Z, 'kJQP7kiw5Fk')) == 1)

    # ---------- ⑤ 섞어 붙이기 ----------
    n0 = nitems()
    paste(page, 'https://youtu.be/aBcDeFgHiJk https://youtu.be/qqqqqqqqqq1'); page.wait_for_timeout(600)
    check('섞어 붙이기 — 새것만 놓음 · ‘영상 1개를 ‘기본’에 놓았어요 · 1개는 이미 있어 건너뜀’ + 가서 보기 · 그래도 넣기 · 되돌리기', nitems() == n0 + 1 and vids_in(Z, 'aBcDeFgHiJk') == ['wv3'] and toast() == f'영상 1개를 ‘{ZN}’에 놓았어요 · 1개는 이미 있어 건너뜀' and acts() == ['가서 보기', '그래도 넣기', '되돌리기'], [toast(), acts(), nitems() - n0])
    tact('그래도 넣기')
    check('섞어 붙인 뒤의 ‘그래도 넣기’ → 건너뛴 것도 놓음', nitems() == n0 + 2 and len(vids_in(Z, 'aBcDeFgHiJk')) == 2, nitems() - n0)
    W("undo(); undo()"); page.wait_for_timeout(300)
    check('되돌려 처음대로', nitems() == n0, nitems() - n0)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ https://youtu.be/aBcDeFgHiJk'); page.wait_for_timeout(600)
    check('다 이미 있던 여럿 — ‘이미 있는 영상 2개예요 — 첫 것은 …’ + 가서 보기 · 그래도 넣기 · 아무것도 안 놓음', nitems() == n0 and toast() == f'이미 있는 영상 2개예요 — 첫 것은 {HERE}' and acts() == ASK, [toast(), nitems() - n0])
    paste(page, 'https://youtu.be/qqqqqqqqqq3 https://youtu.be/qqqqqqqqqq3'); page.wait_for_timeout(600)
    check('처음 보는 영상은 전과 같음 · 한 번에 붙인 같은 링크 둘은 하나만', toast() == f'영상 1개를 ‘{ZN}’에 놓았어요' and acts() == ['되돌리기'] and len(vids_in(Z, 'qqqqqqqqqq3')) == 1, [toast(), acts(), vids_in(Z, 'qqqqqqqqqq3')])
    W("undo()"); page.wait_for_timeout(300)

    # ---------- ⑥ ＋ 위젯 › 영상 링크 붙여넣기 창 ----------
    page.click('#wbadd'); page.wait_for_timeout(300); page.click('.menu button:has-text("영상 링크 붙여넣기")'); page.wait_for_timeout(400)
    page.fill('.dlg textarea', 'https://youtu.be/dQw4w9WgXcQ'); page.click('.dlg button:has-text("담기")'); page.wait_for_timeout(600)
    check('‘영상 링크 붙여넣기’ 창도 — 넣지 않고 물음(가서 보기 · 그래도 넣기)', vids_in(Z, 'dQw4w9WgXcQ') == ['wv1'] and toast() == f'이미 {HERE}에 있어요' and acts() == ASK, [toast(), acts()])
    tact('그래도 넣기')
    check('그 창에서도 ‘그래도 넣기’ → 하나 더', len(vids_in(Z, 'dQw4w9WgXcQ')) == 2, vids_in(Z, 'dQw4w9WgXcQ'))
    W("undo()"); page.wait_for_timeout(300)

    # ---------- ⑦ 상자에 담기 ----------
    W("Box.open(true)"); page.wait_for_timeout(400)
    nb = len(boxvids())
    paste_box(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(600)
    check('상자 — 판에 있는 영상은 담지 않고 ‘이미 …에 있어요’ + 가서 보기 · 그래도 넣기', len(boxvids()) == nb and toast() == f'이미 {HERE}에 있어요' and acts() == ASK, [toast(), acts(), boxvids()])
    tact('그래도 넣기')
    BX = W("(Object.values(S.box).find(b => b.vid === 'dQw4w9WgXcQ') || {}).id")
    check('상자의 ‘그래도 넣기’ → 줄이 생기고(again) ‘같은 영상을 상자에 하나 더 담았어요’', BX and W(f"S.box['{BX}'].again === true") and toast() == '같은 영상을 상자에 하나 더 담았어요', [toast(), BX])
    paste_box(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(600)
    check('상자에 이미 있는 영상 — 또 담지 않음 · ‘이미 상자에 있는 영상이에요’ + 가서 보기', boxvids().count('dQw4w9WgXcQ') == 1 and toast() == '이미 상자에 있는 영상이에요' and acts() == ['가서 보기'], [toast(), acts()])
    tact('가서 보기')
    check('‘가서 보기’ → 상자의 그 줄이 반짝', W(f"!!document.querySelector('#vbx .vbx-r[data-id=\"{BX}\"].vb-fflash')"), BX)

    # ---------- ⑧ 상자에서 판에 놓기 ----------
    nb, n0 = len(boxvids()), nitems()
    W(f"Box.drop(['{BX}'], '{Z}', null)"); page.wait_for_timeout(600)
    check('그래도 넣기로 담은 줄(again)은 묻지 않고 놓음 · 줄은 상자에서 빠짐', nitems() == n0 + 1 and len(boxvids()) == nb - 1 and acts() == ['되돌리기'], [toast(), nitems() - n0, len(boxvids())])
    tact('되돌리기')
    check('알림의 되돌리기 한 번 → 놓은 위젯도 빠지고 상자 줄도 돌아옴', nitems() == n0 and W(f"!!S.box['{BX}']"), [nitems() - n0, len(boxvids())])
    W(f"(() => tx(null, (put, del) => del('box', '{BX}'), {{ quiet: true }}))()"); page.wait_for_timeout(200)
    paste_box(page, 'https://youtu.be/qqqqqqqqqq7'); page.wait_for_timeout(500)
    B7 = W("Object.values(S.box).find(b => b.vid === 'qqqqqqqqqq7').id")
    W("Box.open(false)"); page.wait_for_timeout(200)
    paste(page, 'https://youtu.be/qqqqqqqqqq7'); page.wait_for_timeout(500)   # 같은 영상을 판에 먼저 놓음(상자 줄은 그대로)
    W("Box.open(true)"); page.wait_for_timeout(300)
    nb, n0 = len(boxvids()), nitems()
    W(f"Box.drop(['{B7}'], '{Z}', null)"); page.wait_for_timeout(600)
    check('판에 이미 있는 영상의 줄 — 놓지 않고 상자에 그대로 · ‘이미 …에 있어요’ + 가서 보기 · 그래도 넣기', nitems() == n0 and len(boxvids()) == nb and W(f"!!S.box['{B7}']") and toast() == f'이미 {HERE}에 있어요' and acts() == ASK, [toast(), acts(), nitems() - n0])
    tact('그래도 넣기')
    check('‘그래도 넣기’ → 놓고 그 줄을 상자에서 뺌', nitems() == n0 + 1 and not W(f"!!S.box['{B7}']") and toast() == f'같은 영상을 ‘{ZN}’에 하나 더 놓았어요', [toast(), nitems() - n0])
    tact('되돌리기')
    check('그 되돌리기 한 번 → 위젯 빠지고 줄 돌아옴', nitems() == n0 and W(f"!!S.box['{B7}']"), nitems() - n0)
    W(f"Box.drop(['{B7}'], '{Z}', null)"); page.wait_for_timeout(400)
    W("Box.putAll && 0"); W("Box.open(false)"); page.wait_for_timeout(300)

    # ---------- ⑨ 스크랩존 ----------
    W("(() => { App.setSpace('scrap'); UI.page = 'ps'; UI.tab = 'ts'; App.render(); Canvas.setZone('zs'); })()"); page.wait_for_timeout(400)
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(700)
    check('스크랩존 — 영상함에만 있는 영상은 묻지 않고 놓음(공간마다 따로)', len(vids_in('zs', 'dQw4w9WgXcQ')) == 1 and toast() == '영상 1개를 ‘기본’에 놓았어요', toast())
    paste(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(700)
    SW = W("Find.same(Object.values(S.items).find(i => i.zone === 'zs' && i.vid === 'dQw4w9WgXcQ').id).where")
    check('스크랩존 안의 같은 영상 — 넣지 않고 ‘이미 모은 링크 › 기본에 있어요’ + 가서 보기 · 그래도 넣기', len(vids_in('zs', 'dQw4w9WgXcQ')) == 1 and toast() == f'이미 {SW}에 있어요' and SW == '모은 링크 › 기본' and acts() == ASK, [toast(), SW])
    tact('그래도 넣기')
    check('스크랩존 영상 ‘그래도 넣기’ → 둘', len(vids_in('zs', 'dQw4w9WgXcQ')) == 2)
    LINKS = "Object.values(S.items).filter(i => i.kind === 'link' && i.zone === 'zs')"
    paste(page, 'https://www.munpia.com/page/notice'); page.wait_for_timeout(500)
    n0 = W(f"{LINKS}.length")
    paste(page, 'https://www.munpia.com/page/notice'); page.wait_for_timeout(500)
    check('같은 링크 — 넣지 않고 ‘이미 모은 링크 › 기본에 있어요’ + 가서 보기 · 그래도 넣기', W(f"{LINKS}.length") == n0 and toast() == f'이미 {SW}에 있어요' and acts() == ASK, [toast(), acts()])
    tact('그래도 넣기')
    check('링크 ‘그래도 넣기’ → 같은 링크가 둘 · ‘링크 1개를 ‘기본’에 놓았어요’', W(f"{LINKS}.length") == n0 + 1 and toast() == '링크 1개를 ‘기본’에 놓았어요', [toast(), W(f"{LINKS}.length") - n0])
    FILES = "Object.values(S.items).filter(i => i.kind === 'file' && i.zone === 'zs')"
    W(PASTEF, [[['계약서 초안.pdf', 'application/pdf', 12009]], '계약서 초안.pdf']); page.wait_for_timeout(1500)
    f0 = W(f"{FILES}.length")
    W(PASTEF, [[['계약서 초안.pdf', 'application/pdf', 12009]], '계약서 초안.pdf']); page.wait_for_timeout(500)
    check('같은 이름 · 크기 파일 — 넣지 않고 ‘이미 …에 있어요’ + 가서 보기 · 그래도 넣기', f0 >= 1 and W(f"{FILES}.length") == f0 and toast() == f'이미 {SW}에 있어요' and acts() == ASK, [toast(), acts(), f0])
    tact('그래도 넣기'); page.wait_for_timeout(1500)
    check('파일 ‘그래도 넣기’ → 같은 파일이 둘(올림)', W(f"{FILES}.length") == f0 + 1, W(f"{FILES}.length") - f0)
    home()

    # ---------- ⑩ 안내 · 오류 ----------
    W("Guide.open(true)"); page.wait_for_timeout(300)
    g = W("document.querySelector('#guide .vb-gl li').textContent")
    check('안내 ‘담기’ 줄 — 넣지 않고 알려 줌 · 가서 보기 · 그래도 넣기', '같은 영상이 이미 있으면 넣지 않고' in g and '가서 보기' in g and '그래도 넣기' in g, g)
    W("Guide.open(false)")
    bad = [e for e in errs if 'favicon' not in e and 'fonts.googleapis' not in e]
    check('콘솔 오류 없음', not bad, bad)
    b.close()
print('ALL PASS' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
