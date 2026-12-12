# v5.2.1 시험 — 판에서 누른 위젯 + Delete = 지우기(작가 12/12 20:00 건의 ‘요소들(위젯 등등) 클릭하고 delete 클릭하면 아예 삭제되게 · 레이어 끄는 것 X’)
#   ① 위젯 이름 줄을 누르면 골라짐 → Delete → 휴지통으로(판에서 사라짐 · 닫기(hidden)가 아님) · 알림 ‘…를 지웠어요’ · 되돌리기 · Ctrl+Z
#   ② Backspace(맥 키보드의 delete)도 · 타래는 안의 장도 · 그룹 이름표를 누르고 Delete = 상자만 지우기(묻고 · 안의 것은 그 자리에)
#   ③ 안 지우는 때: 글을 쓰는 중(글 위젯 · 메모 칸) · 메뉴가 열림 · 창(휴지통 · 타래 창)이 열림 · 아무것도 안 골랐을 때 · 보기 창 · 상자 칸 · 사진 맞추기
#   ④ 여러 개 고르는 중의 Delete는 그대로(고른 것만) · 레이어 창 줄을 누르고 Delete · X(닫기)는 그대로 닫기
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

SEED = r"""([Z]) => { const now = Date.now();
  const v = (id, vid, x, y, t) => ({ kind: 'video', zone: Z, x, y, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: 'ch', dur: '3:00', memo: '', createdAt: now });
  tx(null, put => {
    put('items', 'v1', v('v1', 'aaaaaaaaaa1', 24, 24, '첫 영상'));
    put('items', 'v2', v('v2', 'aaaaaaaaaa2', 344, 24, '둘째 영상'));
    put('items', 'v3', v('v3', 'aaaaaaaaaa3', 664, 24, '셋째 영상'));
    put('items', 't1', { kind: 'text', zone: Z, x: 24, y: 320, w: 300, h: 160, z: 1, hidden: false, name: '글', createdAt: now });
    put('items', 'tr1', { kind: 'tarae', zone: Z, x: 344, y: 320, w: 300, h: 256, z: 2, hidden: false, name: '이어 볼 것', createdAt: now });
    put('items', 'p1', Object.assign(v('p1', 'aaaaaaaaaa4', 0, 0, '1장'), { zone: undefined, tarae: 'tr1', prev: null, o: 1 }));
    put('items', 'p2', Object.assign(v('p2', 'aaaaaaaaaa5', 0, 0, '2장'), { zone: undefined, tarae: 'tr1', prev: 'p1', o: 2 }));
    put('groups', 'gG0000000001', { zone: Z, x: 680, y: 344, w: 384, h: 330, z: 9, name: '남주 쪽', hue: 'n-pink', createdAt: 1 });
    put('items', 'v4', Object.assign(v('v4', 'aaaaaaaaaa6', 16, 16, '그룹 안 영상'), { group: 'gG0000000001' }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
WB = lambda i: f'#st-inner .wbw[data-wb="{i}"]'

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1400, height=950, scale=1)
    W = page.evaluate; page.set_default_timeout(8000)
    it = lambda i: W(f"S.items['{i}'] || null")
    trash = lambda i: W(f"!!(S.trash && S.trash['{i}'])")
    toast = lambda: W("(document.getElementById('toast') || document.body).textContent")
    sel = lambda: W("Canvas.V.sel")
    def head(i, button='left'):
        page.click(WB(i) + ' .wbw-h', position={'x': 90, 'y': 14}, button=button); page.wait_for_timeout(300)
    page.goto(URL); page.wait_for_timeout(1500)
    Z = W("Canvas.curZone().id"); W(SEED, [Z]); page.wait_for_timeout(1200)

    # ①
    head('v1')
    check('① 이름 줄을 누르면 골라짐', sel() == 'v1', sel())
    page.keyboard.press('Delete'); page.wait_for_timeout(500)
    check('① Delete = 지우기 — 판에서 사라지고 휴지통에(닫기가 아님)', it('v1') is None and trash('v1') and W(f"!document.querySelector('{WB('v1')}')"), [it('v1'), trash('v1')])
    check('① 알림 ‘첫 영상’을 지웠어요 · 되돌리기', '첫 영상' in toast() and '지웠어요' in toast() and '되돌리기' in toast(), toast()[:80])
    check('① 고른 것은 풀림', sel() is None, sel())
    page.keyboard.press('Control+z'); page.wait_for_timeout(600)
    check('① Ctrl+Z = 되살아남(같은 자리)', (it('v1') or {}).get('x') == 24 and not trash('v1') and W(f"!!document.querySelector('{WB('v1')}')"), it('v1'))
    head('v1'); page.keyboard.press('Delete'); page.wait_for_timeout(500)
    W("(() => { const b = [...document.querySelectorAll('#toast button, .toast button')].find(x => x.textContent.includes('되돌리기')); if (b) b.click(); })()"); page.wait_for_timeout(600)
    check('① 알림의 되돌리기로도', it('v1') is not None and not trash('v1'))
    # ②
    head('v2'); page.keyboard.press('Backspace'); page.wait_for_timeout(500)
    check('② Backspace(맥의 delete)도 지우기', it('v2') is None and trash('v2'))
    head('tr1'); page.keyboard.press('Delete'); page.wait_for_timeout(500)
    check('② 타래는 안의 장도 함께(휴지통 한 줄)', it('tr1') is None and it('p1') is None and it('p2') is None and trash('tr1'), [it('tr1'), it('p1')])
    page.keyboard.press('Control+z'); page.wait_for_timeout(600)
    check('② 되돌리면 장도 함께', it('tr1') is not None and it('p1') is not None and it('p2') is not None)
    page.click('#st-inner .frame[data-fid="gG0000000001"] .fhead', position={'x': 60, 'y': 12}); page.wait_for_timeout(300)
    gsel = sel()
    page.keyboard.press('Delete'); page.wait_for_timeout(500)
    dlg = W("(() => { const d = [...document.querySelectorAll('.backdrop .dlg, .backdrop')].map(x => x.textContent).join(' '); return d; })()")
    check('② 그룹 이름표를 누르고 Delete → 묻기(상자만 · 안의 것은 그 자리에)', gsel == 'gG0000000001' and '그룹 지우기' in dlg and '상자만' in dlg, [gsel, dlg[:80]])
    W("(() => { const b = [...document.querySelectorAll('.backdrop button')].find(x => x.textContent.trim() === '지우기'); if (b) b.click(); })()"); page.wait_for_timeout(600)
    check('② 지우기 → 상자만 없어지고 안의 영상은 그 자리에', W("!S.groups.gG0000000001") and it('v4') is not None and not it('v4').get('group'), [W("!!S.groups.gG0000000001"), it('v4')])
    page.keyboard.press('Control+z'); page.wait_for_timeout(600)
    check('② 되돌리면 그룹도', W("!!S.groups.gG0000000001") and (it('v4') or {}).get('group') == 'gG0000000001')
    # ③
    W("Canvas.select(null)"); page.wait_for_timeout(200)
    n0 = W("Object.keys(S.items).length")
    page.keyboard.press('Delete'); page.wait_for_timeout(300)
    check('③ 아무것도 안 골랐으면 그대로', W("Object.keys(S.items).length") == n0)
    head('v3'); page.click(WB('v3') + ' .vb-memo'); page.wait_for_timeout(400)
    page.keyboard.type('메모'); page.keyboard.press('Backspace'); page.keyboard.press('Delete'); page.wait_for_timeout(400)
    check('③ 메모 칸에 쓰는 중의 Backspace · Delete는 글자만', it('v3') is not None, it('v3') and it('v3').get('memo'))
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    head('t1'); page.wait_for_timeout(200)
    page.dblclick(WB('t1') + ' .wbw-b'); page.wait_for_timeout(600)
    page.keyboard.press('Delete'); page.wait_for_timeout(400)
    check('③ 글 위젯 안에서 쓰는 중이면 그대로', it('t1') is not None)
    page.mouse.click(1300, 900); page.wait_for_timeout(300)
    head('v3'); page.click(WB('v3') + ' .wbw-h', position={'x': 90, 'y': 14}, button='right'); page.wait_for_timeout(300)
    page.keyboard.press('Delete'); page.wait_for_timeout(300)
    check('③ 메뉴가 열려 있으면 그대로', it('v3') is not None and W("!!document.querySelector('body > .menu')"))
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    head('v3'); W("Trash.open()"); page.wait_for_timeout(500)
    page.keyboard.press('Delete'); page.wait_for_timeout(300)
    check('③ 창(휴지통)이 열려 있으면 그대로', it('v3') is not None)
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    head('v3'); W("(() => { const b = document.querySelector('#vbx'); if (!b) return; b.setAttribute('tabindex', '-1'); b.focus(); })()")
    page.keyboard.press('Delete'); page.wait_for_timeout(300)
    check('③ 상자 칸에 있을 때는 그대로', it('v3') is not None)
    # ④
    W("Canvas.select(null)"); head('v3'); page.click(WB('v3') + ' .wbw-h', position={'x': 90, 'y': 14}, button='right'); page.wait_for_timeout(300)
    page.click('body > .menu button:has-text("여러 개 고르기")'); page.wait_for_timeout(400)
    page.keyboard.press('Delete'); page.wait_for_timeout(500)
    check('④ 여러 개 고르는 중의 Delete는 고른 것만(그대로)', it('v3') is None and trash('v3') and it('v1') is not None and not W("Pick.on"))
    page.keyboard.press('Control+z'); page.wait_for_timeout(600)
    head('v3'); page.click(WB('v3') + ' .wbw-x'); page.wait_for_timeout(500)
    check('④ X는 그대로 닫기(눈 끄기 — 휴지통 아님)', (it('v3') or {}).get('hidden') is True and not trash('v3'))
    page.keyboard.press('Control+z'); page.wait_for_timeout(500)
    W("Layers.open ? Layers.open(true) : UI.layers = true"); page.wait_for_timeout(500)
    if W("!!document.querySelector('#wbl .wbl-r[data-id=\"v1\"]')"):
        page.click('#wbl .wbl-r[data-id="v1"] .nm, #wbl .wbl-r[data-id="v1"]'); page.wait_for_timeout(300)
        page.keyboard.press('Delete'); page.wait_for_timeout(500)
        check('④ 레이어 창 줄을 누르고 Delete도 지우기', it('v1') is None and trash('v1'), sel())
    else:
        check('④ 레이어 창 줄을 누르고 Delete도 지우기', False, 'no layer row')
    check('콘솔 오류 없음', not [e for e in errs if 'error' in e.lower()], errs[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
