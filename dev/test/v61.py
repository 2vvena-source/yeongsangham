# v6.1 시험 — 보드(작가 12/13 01:28 v6.1 물음 답 ‘둘 다 가’ — 작업실 견본 v7 · v7.1의 결: 격자 칸 · 카드 · 그룹 카드)
#   ① [작업대]를 끄면 보드(소분류마다 · 이 기기만) · 다시 누르면 작업대 · 단추 모양(켜짐 = 작업대) · 머리 ‘보드 · … · 카드 n’
#   ② 물음 1 가 — 구역에 놓인 것이 처음부터 전부 카드(작업대에서 닫아 둔 것만 빠짐) · 격자(줄 폭 300 이상 · 사이 24 · 24px 눈금) · 처음 자리는 작업대 읽는 차례 · 자리를 적어 둠(되돌리기 기록 없이)
#   ③ 카드의 X = 보드에서만 내리기(nob · 작업대에는 그대로 · 알림 · 되돌리기 = 제자리로) · 빈 자리는 빈 채로(다른 카드가 안 움직임)
#   ④ 레이어 창(보드를 보는 동안): 머리 ‘보드’ · 눈 = 보드에 보이기 · 내린 것 / 닫아 둔 것은 감은 눈 · 눈을 누르면 보드에 올림(닫아 둔 것은 작업대에서도) · 줄을 누르면 그 카드
#   ⑤ 물음 2 가 — 그룹 = 카드 한 장(그룹 색 머리 · n개 · 안의 것 한 줄씩) · 줄을 누르면 펼쳐져 위젯 몸(썸네일 · 메모) · 다시 누르면 접힘 · 펼침은 기억(UI.bopen) · 그룹 카드 X = 그룹째 내리기
#   ⑥ 카드 메뉴(우클릭): ‘보드에서 내리기’ · ‘작업대에서 보기’(작업대로 가서 그 위젯) · ‘여러 개 고르기’ 없음 · 그룹 카드 메뉴(이름 · 색 · 모두 펼치기 · 접기 · 작업대에서 보기 · 내리기)
#   ⑦ 이어보기도 보드(탭마다 · 구역마다 판) · ‘전체’는 지금 것 그대로(보드여도) · 판 폭이 바뀌면(상자 열기) 줄 수가 바뀜 · 새로고침해도 보드 · 자리 그대로 · 줄 수가 바뀌면 저절로 놓인 자리는 읽는 차례로 다시(좁게 처음 열어도)
#   ⑧ 타임라인 · 찾기에서 카드로(보드의 그 카드가 골라짐) · 보드에서 내린 것이면 작업대로 · 메모를 쓰면 카드가 커지고 아래 카드가 비켜남 · Delete = 휴지통
#   ⑨ 스크랩존도 보드(링크 · 문서 카드는 작업대 키 그대로) · 크기 손잡이는 쉼 · 머리 끌기 = 카드 옮기기(v6.3 — 작업대 자리는 그대로)
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

SEED = r"""() => { const P = Canvas.curPage(), Z = Canvas.curZone(), now = Date.now();
  const v = (id, x, y, ex) => Object.assign({ kind: 'video', zone: Z.id, x, y, w: 300, h: 268, z: 1, hidden: false, vid: (id + 'xxxxxxxxxxx').slice(0, 11), url: 'https://www.youtube.com/watch?v=' + (id + 'xxxxxxxxxxx').slice(0, 11), title: '영상 ' + id, channel: '채널 ' + id, dur: '3:00', memo: '', createdAt: now }, ex || {});
  tx(null, put => {
    put('items', 'v1', v('v1', 24, 40)); put('items', 'v2', v('v2', 344, 40)); put('items', 'v3', v('v3', 664, 40));
    put('items', 'v4', v('v4', 984, 40, { hidden: true }));
    put('items', 't1', { kind: 'text', zone: Z.id, x: 24, y: 340, w: 300, h: 180, z: 2, hidden: false, name: '글 위젯', createdAt: now });
    put('groups', 'g1', { zone: Z.id, x: 344, y: 340, w: 640, h: 330, z: 3, name: '남주 쪽', hue: 'n-pink', createdAt: now });
    put('items', 'k1', v('k1', 16, 16, { group: 'g1' })); put('items', 'k2', v('k2', 332, 16, { group: 'g1' }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
CARDS = r"""() => [...document.querySelectorAll('#st-inner .wbgrid > [data-bc]:not(.wbc-out)')].map(e => ({ id: e.dataset.bc, x: parseInt(e.style.left), y: parseInt(e.style.top), w: parseInt(e.style.width), h: e.offsetHeight }))"""
POS = lambda W, cs: {c['id']: (c['x'], c['y']) for c in cs}
toast = lambda W: W("(document.getElementById('toast') || document.body).textContent")

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1280, height=900, scale=1)
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    W(SEED); page.wait_for_timeout(700)
    W("Box.open(false)"); page.wait_for_timeout(300)

    # ① 켜고 끄기
    check('① 처음은 작업대 — [작업대] 켜짐', W("Board.form()") == 'desk' and W("document.querySelector('#formbtn').getAttribute('aria-pressed')") == 'true' and not W("!!document.querySelector('#st-inner .wbgrid')"))
    page.click('#formbtn'); page.wait_for_timeout(900)
    check('① [작업대]를 끄면 보드 — 단추 꺼짐 · 판에 격자 · 작업대 위젯 걷힘', W("Board.form()") == 'board' and W("document.querySelector('#formbtn').getAttribute('aria-pressed')") == 'false' and W("!!document.querySelector('#st-inner .carpage.wbboard .secband.wbbz > .wbgrid')") and W("document.querySelectorAll('#st-inner .secband > .wbw, #st-inner .secband > .frame').length") == 0)
    check('① 머리 ‘보드 · 탭 1 · 구역 1 · 카드 5’', W("document.querySelector('.cstat').textContent") == '보드 · 탭 1 · 구역 1 · 카드 5', W("document.querySelector('.cstat').textContent"))
    check('① 보드는 소분류마다 · 이 기기만(UI.forms)', W("JSON.stringify(UI.forms)") == json.dumps({W("Canvas.curPage().id"): 'board'}, separators=(',', ':')))

    # ② 카드 · 격자
    cs = W(CARDS); ids = [c['id'] for c in cs]
    check('② 카드 = 구역의 것 전부(닫아 둔 v4만 빠짐) — 영상 셋 · 글 위젯 · 그룹 한 장', sorted(ids) == ['g1', 't1', 'v1', 'v2', 'v3'], ids)
    cw = cs[0]['w'] if cs else 0
    check('② 줄 폭 300 이상 · 사이 24 · 같은 폭', cw >= 300 and all(c['w'] == cw for c in cs) and sorted({c['x'] for c in cs}) == [0, cw + 24, 2 * (cw + 24)], [(c['id'], c['x'], c['w']) for c in cs])
    p = POS(W, cs)
    check('② 처음 자리 = 작업대 읽는 차례(위 줄 v1 · v2 · v3 → 아래 줄 글 위젯 · 그룹)', p['v1'] == (0, 0) and p['v2'] == (cw + 24, 0) and p['v3'] == (2 * (cw + 24), 0) and p['t1'][0] == 0 and p['g1'][0] == cw + 24 and p['t1'][1] > 0, p)
    check('② 카드 위끝이 24px 눈금 · 카드 키도 눈금(사이 24)', all(c['y'] % 24 == 0 for c in cs) and all((c['h'] + 24) % 24 == 0 for c in cs), [(c['id'], c['y'], c['h']) for c in cs])
    check('② 자리를 적어 둠(v7.0부터 이 기기에만 — Board.lpos · 공유 저장소 bp 없음) · 되돌리기 기록 없음', W("['v1','v2','v3','t1','g1'].every(id => Board.lpos(id)) && ['v1','v2','v3','t1'].every(id => !S.items[id].bp) && !S.groups.g1.bp") and W("Undo.stack.length") == 0, W("Undo.stack.length"))
    check('② 영상 카드 = 작업대 위젯 몸(썸네일 · 메모 칸 · 채널)', W("(() => { const e = document.querySelector('#st-inner .wbgrid > .wbw.wbc[data-bc=\"v1\"]'); return !!(e && e.querySelector('.vb-th') && e.querySelector('.vb-memo') && e.querySelector('.vb-ch')); })()"))
    check('② 크기 손잡이 숨김', W("getComputedStyle(document.querySelector('#st-inner .wbgrid > .wbw.wbc .wbw-rz')).display") == 'none')

    # ③ X = 보드에서 내리기
    page.click('#st-inner .wbgrid > .wbw.wbc[data-bc="v2"] .wbw-x'); page.wait_for_timeout(700)
    cs2 = W(CARDS); p2 = POS(W, cs2)
    check('③ X → v2 카드가 보드에서 빠짐 · nob · 작업대 그대로(hidden 아님)', 'v2' not in p2 and W("S.items.v2.nob === true && !S.items.v2.hidden"), list(p2))
    check('③ 알림 ‘보드에서 내렸어요 — 작업대에는 그대로’', '보드에서 내렸어요' in toast(W), toast(W))
    check('③ 빈 자리는 빈 채로 — 다른 카드 그대로', all(p2[k] == p[k] for k in p2), (p, p2))
    W("undo()"); page.wait_for_timeout(700)
    p3 = POS(W, W(CARDS))
    check('③ 되돌리기 → 제자리로 돌아옴', p3.get('v2') == p['v2'] and not W("!!S.items.v2.nob"), p3)

    # ④ 레이어 창
    W("Layers.open(true)"); page.wait_for_timeout(500)
    check('④ 레이어 창 머리 ‘보드’', W("!document.querySelector('#wbl .wbl-bdc').hidden"))
    check('④ 닫아 둔 v4 줄 = 감은 눈 · 덧말 ‘보드에 올리기’', W("(() => { const r = document.querySelector('#wbl .wbl-r[data-id=\"v4\"]'); const e = r && r.querySelector('.ey'); return !!(r && r.classList.contains('off') && e.title === '보드에 올리기'); })()"))
    W("document.querySelector('#wbl .wbl-r[data-id=\"v1\"] .ey').click()"); page.wait_for_timeout(700)
    check('④ 켜진 눈을 누르면 보드에서 내림(작업대 그대로)', W("S.items.v1.nob === true && !S.items.v1.hidden") and 'v1' not in POS(W, W(CARDS)))
    W("document.querySelector('#wbl .wbl-r[data-id=\"v1\"] .ey').click()"); page.wait_for_timeout(700)
    check('④ 다시 누르면 보드에 올림 — 제자리(비어 있으므로)', POS(W, W(CARDS)).get('v1') == p['v1'] and not W("!!S.items.v1.nob"))
    W("document.querySelector('#wbl .wbl-r[data-id=\"v4\"] .ey').click()"); page.wait_for_timeout(800)
    p4 = POS(W, W(CARDS))
    check('④ 닫아 둔 v4의 눈 → 보드에 올라오고 작업대에서도 보임 · 알림', 'v4' in p4 and W("S.items.v4.hidden === false") and '작업대에서도 다시 보여요' in toast(W), [p4.get('v4'), toast(W)])
    short = min(range(3), key=lambda col: max([0] + [y + h + 24 for (cid, (x, y)), h in [((c['id'], (c['x'], c['y'])), c['h']) for c in W(CARDS)] if x == col * (cw + 24) and cid != 'v4']))
    check('④ 자리가 없던 카드 = 가장 짧은 줄 끝', p4.get('v4', (-1, -1))[0] == short * (cw + 24), [p4.get('v4'), short])
    W("document.querySelector('#wbl .wbl-r[data-id=\"v3\"] .nm').click()"); page.wait_for_timeout(500)
    check('④ 줄을 누르면 그 카드가 골라짐', W("Canvas.V.sel") == 'v3' and W("document.querySelector('#st-inner .wbgrid > [data-bc=\"v3\"]').classList.contains('sel')"))
    W("Layers.open(false)"); page.wait_for_timeout(300)

    # ⑤ 그룹 카드
    gc = '#st-inner .wbgrid > .wbg[data-bc="g1"]'
    check('⑤ 그룹 카드 — 이름 · ‘2개’ · 그룹 색 · 줄 둘(제목 · 채널 · 길이 · 썸네일)', W(f"(() => {{ const g = document.querySelector('{gc}'); const rows = [...g.querySelectorAll('.wbg-b > .wbk')]; return [g.querySelector('.fname').textContent, g.querySelector('.fcnt').textContent, g.style.getPropertyValue('--fh'), rows.map(r => r.dataset.kid), rows[0].querySelector('.wbk-sub').textContent, !rows[0].querySelector('.wbk-th').hidden]; }})()") == ['남주 쪽', '2개', 'var(--n-pink)', ['k1', 'k2'], '채널 k1 · 3:00', True], W(f"document.querySelector('{gc}').outerHTML.slice(0, 200)"))
    h0 = W(f"document.querySelector('{gc}').offsetHeight")
    page.click(f'{gc} .wbk[data-kid="k1"] .wbk-h'); page.wait_for_timeout(600)
    check('⑤ 줄을 누르면 펼쳐짐 — 썸네일 · 메모 칸(위젯 몸) · 카드가 커짐 · 기억', W(f"(() => {{ const r = document.querySelector('{gc} .wbk[data-kid=\"k1\"]'); return !!(r.classList.contains('open') && r.querySelector('.vb-th') && r.querySelector('.vb-memo')); }})()") and W(f"document.querySelector('{gc}').offsetHeight") > h0 + 100 and W("!!(UI.bopen || {}).k1"))
    page.click(f'{gc} .wbk[data-kid="k1"] .wbk-h'); page.wait_for_timeout(600)
    check('⑤ 다시 누르면 접힘', not W(f"document.querySelector('{gc} .wbk[data-kid=\"k1\"]').classList.contains('open')") and not W("!!(UI.bopen || {}).k1"))
    page.click(f'{gc} > .fhead .wbw-x'); page.wait_for_timeout(700)
    check('⑤ 그룹 카드 X → 그룹째 보드에서 내림(작업대 상자 그대로)', W("S.groups.g1.nob === true && !S.groups.g1.hidden") and 'g1' not in POS(W, W(CARDS)))
    W("undo()"); page.wait_for_timeout(600)

    # ⑥ 메뉴
    box = W("(() => { const r = document.querySelector('#st-inner .wbgrid > [data-bc=\"v3\"] .wbw-h').getBoundingClientRect(); return [r.left + 60, r.top + 12]; })()")
    page.mouse.click(box[0], box[1], button='right'); page.wait_for_timeout(400)
    labs = W("[...document.querySelectorAll('body > .menu > button[role=menuitem]')].map(b => b.textContent.trim())")
    check('⑥ 카드 메뉴 — ‘보드에서 내리기’ · ‘작업대에서 보기’ · 닫기 · 여러 개 고르기 없음', any(l.startswith('보드에서 내리기') for l in labs) and '작업대에서 보기' in labs and not any(l.startswith('닫기') for l in labs) and not any(l.startswith('여러 개 고르기') for l in labs), labs)
    W("[...document.querySelectorAll('body > .menu > button[role=menuitem]')].find(b => b.textContent.trim() === '작업대에서 보기').click()"); page.wait_for_timeout(1100)
    check('⑥ ‘작업대에서 보기’ → 작업대 · 그 위젯이 골라짐', W("Board.form()") == 'desk' and W("Canvas.V.sel") == 'v3' and W("!!document.querySelector('#st-inner .secband > .wbw[data-wb=\"v3\"]')"))
    page.click('#formbtn'); page.wait_for_timeout(800)
    gb = W(f"(() => {{ const r = document.querySelector('{gc} > .fhead').getBoundingClientRect(); return [r.left + 60, r.top + 12]; }})()")
    page.mouse.click(gb[0], gb[1], button='right'); page.wait_for_timeout(400)
    glabs = W("[...document.querySelectorAll('body > .menu > button[role=menuitem]')].map(b => b.textContent.trim())")
    check('⑥ 그룹 카드 메뉴(v6.4 맨 위 ‘편집’)', [l for l in glabs if l][:8] == ['편집 — 줄 차례 · 빼기', '이름 바꾸기두 번 누르기', '색 바꾸기', '모두 펼치기', '모두 접기', '작업대에서 보기', '보드에서 내리기X', '지우기는 레이어 창에서'], glabs)
    W("[...document.querySelectorAll('body > .menu > button[role=menuitem]')].find(b => b.textContent.trim() === '모두 펼치기').click()"); page.wait_for_timeout(700)
    check('⑥ 모두 펼치기 → 줄 둘 다 펼침', W(f"document.querySelectorAll('{gc} .wbk.open').length") == 2)
    page.mouse.click(gb[0], gb[1], button='right'); page.wait_for_timeout(400)
    W("[...document.querySelectorAll('body > .menu > button[role=menuitem]')].find(b => b.textContent.trim() === '모두 접기').click()"); page.wait_for_timeout(700)
    check('⑥ 모두 접기', W(f"document.querySelectorAll('{gc} .wbk.open').length") == 0)

    # ⑦ 이어보기 · 전체 · 폭 · 새로고침
    W("""(() => { const P = Canvas.curPage(); tx(null, put => { put('tabs', 'T2', { page: P.id, name: '둘째 탭', order: 99999 }); put('zones', 'Z2', { tab: 'T2', name: '둘째 구역', order: 1 }); put('items', 'w1', { kind: 'video', zone: 'Z2', x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'w1xxxxxxxxx', url: 'https://www.youtube.com/watch?v=w1xxxxxxxxx', title: '둘째 탭 영상', channel: 'c', dur: '1:00', memo: '', createdAt: Date.now() }); }, { quiet: true, raw: true }); })()""")
    page.wait_for_timeout(500)
    W("Canvas.setView('stream')"); page.wait_for_timeout(900)
    check('⑦ 이어보기도 보드 — 구역마다 판(둘)', W("document.querySelectorAll('#st-inner .secband.wbbz > .wbgrid').length") == 2 and W("!!document.querySelector('#st-inner .wbgrid[data-key=\"z:Z2\"] > [data-bc=\"w1\"]')") and W("document.querySelector('.cstat').textContent").startswith('보드 · 이어보기'), W("document.querySelector('.cstat').textContent"))
    W("Canvas.setView('all')"); page.wait_for_timeout(700)
    check('⑦ ‘전체’는 지금 것 그대로(보드여도 영상 카드 격자 · 격자 판 없음)', W("!!document.querySelector('#st-inner .vb-all .vb-card')") and not W("!!document.querySelector('#st-inner .wbgrid')") and W("Board.form()") == 'board')
    page.click('#formbtn'); page.wait_for_timeout(900)
    check('⑦ ‘전체’에서 [작업대]를 누르면 전체 전 보기의 작업대로', W("Board.form()") == 'desk' and W("Canvas.view()") in ('tab', 'stream') and not W("!!document.querySelector('#st-inner .wbgrid')"))
    page.click('#formbtn'); page.wait_for_timeout(900)
    W("Canvas.setView('tab')"); page.wait_for_timeout(700)
    n0 = len({c['x'] for c in W(CARDS)})
    W("Box.open(true)"); page.wait_for_timeout(1200)
    n1 = len({c['x'] for c in W(CARDS)})
    check('⑦ 판 폭이 줄면(상자 열기) 줄 수가 줄어듦', n1 < n0, [n0, n1])
    W("Box.open(false)"); page.wait_for_timeout(1200)
    pb = POS(W, W(CARDS))
    page.reload(); page.wait_for_timeout(1800)
    pa = POS(W, W(CARDS))
    check('⑦ 새로고침해도 보드 · 자리 그대로', W("Board.form()") == 'board' and pa == pb, [pb, pa])

    # ⑦ 줄 수가 바뀌면 저절로 놓인 자리는 읽는 차례로 다시(좁은 화면에서 처음 열어도 넓은 화면에서 한 줄로 몰리지 않게 — 작업실 견본과 다른 점)
    W("""(() => { const P = Canvas.curPage(); tx(null, put => { put('tabs', 'T3', { page: P.id, name: '셋째 탭', order: 199999 }); put('zones', 'Z3', { tab: 'T3', name: '좁게 연 구역', order: 1 });
      ['n1', 'n2', 'n3'].forEach((id, i) => put('items', id, { kind: 'video', zone: 'Z3', x: 24 + i * 320, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: (id + 'xxxxxxxxxxx').slice(0, 11), url: 'https://www.youtube.com/watch?v=' + (id + 'xxxxxxxxxxx').slice(0, 11), title: '좁게 ' + id, channel: 'c', dur: '1:00', memo: '', createdAt: Date.now() })); }, { quiet: true, raw: true }); })()""")
    page.set_viewport_size({'width': 900, 'height': 900}); W("Box.open(true)"); page.wait_for_timeout(700)
    page.click('#st-inner [role=tab][data-tab="T3"]'); page.wait_for_timeout(1200)
    N = lambda: W("""[...document.querySelectorAll('#st-inner .wbgrid[data-key="z:Z3"] > [data-bc]:not(.wbc-out)')].map(e => [e.dataset.bc, parseInt(e.style.left), parseInt(e.style.top)])""")
    a = N()
    check('⑦ 좁은 판(상자를 연 채 · 한 줄)에서 처음 열면 한 줄로 · 자리를 적음(줄 수 1 — 이 기기에)', len(a) == 3 and {x for _, x, _ in a} == {0} and W("Board.lpos('n1') && Board.lpos('n1').n") == 1, [a, W("Board.lpos('n1')")])
    W("Box.open(false)"); page.wait_for_timeout(1300)
    b2 = N(); xs = sorted({x for _, x, _ in b2}); top = sorted([(x, i) for i, x, y in b2 if y == 0])
    check('⑦ 판이 넓어져 줄이 둘이 되면 읽는 차례로 다시 놓음(n1 · n2 위 줄 · n3 아래) · 자리를 고쳐 적음(줄 수 2 — 이 기기에 · 공유 저장소 쓰기 없음)', len(xs) == 2 and [i for _, i in top] == ['n1', 'n2'] and W("Board.lpos('n3') && Board.lpos('n3').n") == 2 and W("!S.items.n3.bp"), [b2, W("Board.lpos('n3')")])
    page.set_viewport_size({'width': 1280, 'height': 900}); page.wait_for_timeout(600)
    page.click('#st-inner [role=tab]:not([data-tab="T3"]):not([data-tab="T2"])'); page.wait_for_timeout(900)

    # ⑧ 타임라인 · 메모 · Delete
    W("Timeline.open(true)"); page.wait_for_timeout(800)
    page.click('.tl-days .vb-card[data-card="v1"] .vb-cbody'); page.wait_for_timeout(1000)
    check('⑧ 타임라인 카드 → 보드의 그 카드(골라짐 · 보드 그대로)', W("Board.form()") == 'board' and W("Canvas.V.sel") == 'v1' and W("document.querySelector('#st-inner .wbgrid > [data-bc=\"v1\"]').classList.contains('sel')"))
    W("(() => { const w = S.items.v2; tx(null, put => put('items', 'v2', Object.assign({}, w, { nob: true })), { quiet: true }); })()"); page.wait_for_timeout(500)
    W("Timeline.open(true)"); page.wait_for_timeout(800)
    page.click('.tl-days .vb-card[data-card="v2"] .vb-cbody'); page.wait_for_timeout(1100)
    check('⑧ 보드에서 내린 것이면 작업대로 가서 보여 줌 · 알림', W("Board.form()") == 'desk' and W("Canvas.V.sel") == 'v2' and '작업대에서 보여 드려요' in toast(W), toast(W))
    W("(() => { const w = S.items.v2; const n = Object.assign({}, w); delete n.nob; tx(null, put => put('items', 'v2', n), { quiet: true }); })()"); page.wait_for_timeout(300)
    page.click('#formbtn'); page.wait_for_timeout(900)
    below = [c for c in W(CARDS) if c['x'] == 0 and c['y'] > 0]
    y_below0 = below[0]['y'] if below else -1
    page.click('#st-inner .wbgrid > [data-bc="v1"] .vb-memo'); page.keyboard.type('첫 줄\n둘째 줄\n셋째 줄 길게 길게 길게 써서 카드가 커지는지 본다'); page.wait_for_timeout(300)
    page.mouse.click(1200, 880); page.wait_for_timeout(1300)
    below2 = [c for c in W(CARDS) if c['x'] == 0 and c['y'] > 0]
    check('⑧ 메모를 쓰면 카드가 커지고 아래 카드가 비켜남', below2 and below2[0]['y'] > y_below0, [y_below0, below2[0]['y'] if below2 else None])
    page.click('#st-inner .wbgrid > [data-bc="v3"] .wbw-h .wbw-t'); page.wait_for_timeout(200)
    page.keyboard.press('Delete'); page.wait_for_timeout(700)
    check('⑧ 카드를 누르고 Delete → 휴지통', W("!S.items.v3 || !!S.items.v3.trashed") and W("Object.keys(S.trash).some(k => k === 'v3' || (S.trash[k].item || {}).id === 'v3' || JSON.stringify(S.trash[k]).includes('\"v3\"'))") and 'v3' not in POS(W, W(CARDS)))

    # ⑨ 스크랩존
    W("""(async () => { App.setSpace('scrap'); await new Promise(r => setTimeout(r, 500)); const Z = Canvas.curZone().id;
      tx(null, put => { put('items', 'L1', { kind: 'link', zone: Z, x: 24, y: 40, w: 300, h: 220, z: 1, hidden: false, url: 'https://example.org/a', title: '스크랩 링크', desc: '', image: '', icon: '', memo: '', createdAt: Date.now() });
        put('items', 'L2', { kind: 'link', zone: Z, x: 344, y: 40, w: 300, h: 44, z: 1, hidden: false, url: 'https://example.org/b', title: '한 줄 링크', desc: '', image: '', icon: '', memo: '', createdAt: Date.now() }); }, { quiet: true, raw: true }); })()""")
    page.wait_for_timeout(900)
    check('⑨ 스크랩존은 처음엔 작업대(소분류마다)', W("Board.form()") == 'desk')
    page.click('#formbtn'); page.wait_for_timeout(900)
    lc = W(CARDS); lp = {c['id']: c for c in lc}
    check('⑨ 스크랩존 보드 — 링크 카드는 작업대 키 그대로(220 · 한 줄 44 → 눈금으로 올림)', 'L1' in lp and 'L2' in lp and lp['L1']['h'] == 240 and lp['L2']['h'] == 48 and W("document.querySelector('#st-inner .wbgrid > [data-bc=\"L2\"]').classList.contains('f-row')"), [(c['id'], c['h']) for c in lc])
    hb = W("(() => { const h = document.querySelector('#st-inner .wbgrid > [data-bc=\"L1\"] .wbw-h').getBoundingClientRect(); return [h.left + 80, h.top + 12]; })()")
    p0 = POS(W, W(CARDS)); page.mouse.move(hb[0], hb[1]); page.mouse.down(); page.mouse.move(hb[0] + 200, hb[1] + 120, steps=8); page.mouse.up(); page.wait_for_timeout(600)
    p9 = POS(W, W(CARDS))
    check('⑨ 카드 머리를 끌면 그 칸으로 옮겨짐(v6.3) · 작업대 자리 x · y는 그대로', p9.get('L1') != p0.get('L1') and p9['L1'][1] % 24 == 0 and W("S.items.L1.x") == 24 and W("S.items.L1.y") == 40 and W("!!(S.items.L1.bp && S.items.L1.bp.u === 1)"), [p0.get('L1'), p9.get('L1')])

    real = [e for e in errs if 'error' in e.lower()]
    check('콘솔 오류 없음', not real, real[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
