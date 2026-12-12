# v5.1 시험 — 링크 · 그림 · 파일 메모를 창에서(작가 12/12 12:29 v5 물음 3 ‘가 — 창에서 썼으면’ · 그림 ‘v5 물음 3 - 메모 칸’ 가 ★)
#   ① 판의 메모 칸 오른쪽 위 ‘창으로’ — 마우스를 메모 칸에 올린 동안만 · 그 자리에서 쓰는 중에는 없음 · 이름표는 메모 칸 위에서는 위젯 밖에(가리지 않게)
#   ② 창 = 보면서 메모와 같은 창: 머리(사이트 그림 · 제목 · 링크 열기) · 위 칸 링크 카드(대표 그림 자리 · 제목 · 설명 · 주소 — 누르면 새 탭) · ‘링크를 보면서 메모’ · 서식 줄 + 편집기 · 상태 단추 · @ 지금 시각 없음
#   ③ 서식 → 본문 + mat + memo(글로 옮긴 것) · 판의 메모 칸 서식 그대로(읽기만) → 누르면 창 · 서식을 다 지우면 글만(mat 지움 · 그 자리에서 다시 고침)
#   ④ 우클릭 ‘창에서 메모 쓰기’(링크 · 그림 · 파일 — 서식 있는 메모는 ‘메모 쓰기’ 없이) · 메뉴 폭 216 · 빈 메모의 안내 글 · 글 메모는 글만 저장(mat 없음)
#   ⑤ 그림 창(그 비율 · 누르면 크게 보기 · 크게 보기의 Esc는 크게 보기만) · 파일 창(이름 · 종류 · 크기 · 새 탭 · 올리는 중이면 안 열림) · 큰 창
#   ⑥ 영상 ↔ 링크 바꾸기(영상 칸을 걷고 다시) · 타래 장(제목 줄 ‘창으로’ · 장 ⋯ 메뉴 · 타래 창 위에 뜸) · 영상 메모는 그대로(‘창으로’ · 메뉴 줄 없음)
#   ⑦ 복사 · 휴지통(되살리기 · 완전히 지우기 — 정리 표 id~m) · 그림(그림 + 본문 둘) · 백업 · 새로고침 · @는 문서 링크 찾기(편집기 그대로) · @0:30은 글 · 폰(메뉴로 · 창이 화면 안)
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, install_routes
import harness as H
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

HOOK = """window.__opened = []; window.open = function (u) { window.__opened.push(u); return null; };
window.__vsel = (i, a, b) => {
  const bts = document.querySelectorAll('#vw .vw-ed .blk > .bt'); const bt = bts[i < 0 ? bts.length + i : i]; if (!bt) return false;
  const tw = document.createTreeWalker(bt, NodeFilter.SHOW_TEXT); const nodes = []; let n; while ((n = tw.nextNode())) nodes.push(n);
  const total = nodes.reduce((k, x) => k + x.data.length, 0); if (a == null) a = 0; if (b == null) b = total;
  const at = off => { let k = off; for (const x of nodes) { if (k <= x.data.length) return [x, k]; k -= x.data.length; } const l = nodes[nodes.length - 1]; return l ? [l, l.data.length] : [bt, 0]; };
  const r = document.createRange(); const p1 = at(a), p2 = at(b); r.setStart(p1[0], p1[1]); r.setEnd(p2[0], p2[1]);
  bt.focus({ preventScroll: true }); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true;
};"""
SEED = r"""async ([Z, ZV]) => {
  const now = Date.now();
  const c = document.createElement('canvas'); c.width = 600; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#c9a27e'; g.fillRect(0, 0, 600, 400); g.fillStyle = '#333'; g.fillRect(40, 300, 200, 40);
  const data = c.toDataURL('image/jpeg', .85);
  await Store.putBlob('gimg1', { data, w: 600, h: 400, type: 'image/jpeg', name: '표지 시안', at: now });
  tx(null, put => {
    put('items', 'L1', { kind: 'link', zone: Z, x: 24, y: 24, w: 300, h: 236, z: 2, hidden: false, url: 'https://brunch.co.kr/@novelist/128', title: '웹소설 플랫폼별 독자층 한눈에 보기', desc: '카카오페이지 · 네이버 시리즈 · 리디 — 연령대와 선호 장르를 표로 정리', image: '', icon: '', memo: '리디 독자 = 로판 비중 높음\n카카오 = 남성향 판타지', createdAt: now - 6000, by: null });
    put('items', 'L2', { kind: 'link', zone: Z, x: 24, y: 290, w: 300, h: 120, z: 3, hidden: false, url: 'https://www.joara.com/best', title: '조아라 베스트', desc: '', image: '', icon: '', memo: '', createdAt: now - 5000, by: null });
    put('items', 'L3', { kind: 'link', zone: Z, x: 24, y: 440, w: 300, h: 40, z: 4, hidden: false, url: 'https://novel.naver.com/best', title: '네이버 웹소설 베스트', desc: '', image: '', icon: '', memo: '한 줄 링크 메모', createdAt: now - 4000, by: null });
    put('items', 'I1', { kind: 'image', zone: Z, x: 348, y: 24, w: 300, h: 294, z: 5, hidden: false, name: '표지 시안', memo: '배경 톤 더 따뜻하게', blob: 'gimg1', iw: 600, ih: 400, ow: 600, oh: 400, createdAt: now - 3000, by: null });
    put('items', 'F1', { kind: 'file', zone: Z, x: 348, y: 344, w: 300, h: 120, z: 6, hidden: false, name: '기획서_3화.docx', size: 48213, type: 'application/msword', ext: 'docx', path: 'files/f1', url: 'https://example.com/f1.docx', state: 'ok', memo: '3화 갈등 정리', createdAt: now - 2000, by: null });
    put('items', 'F2', { kind: 'file', zone: Z, x: 348, y: 490, w: 300, h: 120, z: 7, hidden: false, name: '올리는중.pdf', size: 2048000, type: 'application/pdf', ext: 'pdf', path: 'files/f2', url: '', state: 'up', memo: '', createdAt: now - 1000, by: null });
    put('items', 'tr', { kind: 'tarae', zone: Z, x: 672, y: 24, w: 300, h: 256, z: 8, hidden: false, name: '자료 타래', createdAt: now - 900 });
    put('items', 'p1', { kind: 'link', tarae: 'tr', o: 1, prev: null, w: 300, h: 236, url: 'https://ridibooks.com/category/new', title: '리디 신간', desc: '', image: '', icon: '', memo: '장 메모', createdAt: now - 800 });
    put('items', 'V1', { kind: 'video', zone: ZV, x: 24, y: 24, w: 300, h: 268, z: 1, hidden: false, vid: 'dQw4w9WgXcQ', kind2: 'video', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', title: '영상 하나', tguess: false, channel: '채널', dur: '3:33', thumb: null, memo: '영상 메모', createdAt: now - 9000, by: null });
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render();
}"""
WB = lambda i: f'#st-inner .wbw[data-wb="{i}"]'
RECT = "(s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }"
EDUP = "() => typeof Watch !== 'undefined' && Watch.isOpen() && !!Watch.memoEd && !!document.querySelector('#vw .vw-ed .blk')"
INM = "(() => { const a = document.activeElement; return !!(a && a !== document.body && a.closest && a.closest('#vw .vw-memo')); })()"
VIS = "(s) => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility === 'visible' && +cs.opacity > 0.5 && e.getClientRects().length > 0; }"

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1500, height=1000, scale=1)
    ctx.add_init_script(HOOK)
    W = page.evaluate; page.set_default_timeout(8000)
    rect = lambda s: W(RECT, s)
    vis = lambda s: W(VIS, s)
    it = lambda i: W(f"S.items['{i}'] || null")
    menu = lambda: W("[...document.querySelectorAll('body > .menu:not(.msub) button')].map(b => (b.querySelector('span') || b).textContent.trim())")
    menu_w = lambda: W("(() => { const m = document.querySelector('body > .menu:not(.msub)'); return m ? m.getBoundingClientRect().width : 0; })()")
    def esc_menu(): page.keyboard.press('Escape'); page.wait_for_timeout(200)
    def ed_up(p=None):
        try: (p or page).wait_for_function(EDUP, timeout=6000)
        except Exception: pass
        (p or page).wait_for_timeout(150)
    def vsel(i, a=None, bb=None): r = W("([i, a, b]) => window.__vsel(i, a, b)", [i, a, bb]); page.wait_for_timeout(260); return r
    def tool(k): page.click(f'#vw .vw-bar [data-tool="{k}"]'); page.wait_for_timeout(220)
    saved = lambda: page.wait_for_timeout(1100)
    def away(): page.mouse.move(1490, 990); page.wait_for_timeout(250)
    def wmenu(i):
        r = rect(WB(i) + ' .wbw-h'); page.mouse.click(r[0] + 60, r[1] + r[3] / 2, button='right'); page.wait_for_timeout(350)

    page.goto(URL); page.wait_for_timeout(1500)
    ZV = W("Canvas.curZone().id")
    W("App.setSpace('scrap')"); page.wait_for_timeout(800)
    Z = W("Canvas.curZone().id")
    W(SEED, [Z, ZV]); page.wait_for_timeout(1000)
    away()

    # ① 판의 메모 칸 ‘창으로’
    check('① 링크 · 그림 · 파일 메모 칸에 ‘창으로’ 단추가 있음(영상 메모에는 없음 — 아래 ⑥)', all(W(f"!!document.querySelector('{WB(i)} .vb-note > .vb-mwin')") for i in ['L1', 'L2', 'I1', 'F1']))
    check('① 마우스를 안 올렸으면 안 보임', vis(WB('L1') + ' .vb-mwin') is False)
    nr = rect(WB('L1') + ' .vb-note'); page.mouse.move(nr[0] + 80, nr[1] + 12); page.wait_for_timeout(800)
    br = rect(WB('L1') + ' .vb-mwin')
    check('① 메모 칸에 마우스를 올리면 오른쪽 위에 보임', vis(WB('L1') + ' .vb-mwin') is True and br[0] + br[2] <= nr[0] + nr[2] and br[0] + br[2] >= nr[0] + nr[2] - 12 and abs(br[1] - nr[1]) <= 8, [br, nr])
    tip = W("(() => { const t = document.querySelector('.vb-tip.on'); if (!t) return null; const r = t.getBoundingClientRect(); return [r.top, r.bottom]; })()"); wr = rect(WB('L1'))
    check('① 메모 칸 위에서는 이름표가 위젯 밖에(메모 · 단추를 가리지 않음)', tip is not None and (tip[1] <= wr[1] + 1 or tip[0] >= wr[1] + wr[3] - 1), [tip, wr])
    tr_ = rect(WB('L1') + ' .vb-lth'); page.mouse.move(tr_[0] + 60, tr_[1] + 30); page.wait_for_timeout(700)
    tip2 = W("(() => { const t = document.querySelector('.vb-tip.on'); if (!t) return null; const r = t.getBoundingClientRect(); return [r.top, r.bottom]; })()")
    check('① 대표 그림 자리 위에서는 단추 없음 · 이름표는 전처럼 머리 줄 아래', vis(WB('L1') + ' .vb-mwin') is False and tip2 is not None and abs(tip2[0] - (wr[1] + rect(WB('L1') + ' .wbw-h')[3] + 6)) <= 3, [tip2, wr])
    page.click(WB('L2') + ' .vb-memo'); page.wait_for_timeout(300)
    check('① 그 자리에서 쓰는 중(.editing)에는 단추 없음', W(f"document.querySelector('{WB('L2')}').classList.contains('editing')") and W(f"getComputedStyle(document.querySelector('{WB('L2')} .vb-mwin')).display") == 'none')
    page.keyboard.press('Escape'); away()

    # ② 창 — 링크
    page.mouse.move(nr[0] + 80, nr[1] + 12); page.wait_for_timeout(500)
    page.click(WB('L1') + ' .vb-mwin'); page.wait_for_timeout(500); ed_up()
    check('② ‘창으로’ → 보기 창이 그 링크로(kind link · id L1)', W("Watch.isOpen() && Watch.kind === 'link' && Watch.id === 'L1'"), [W("Watch.kind"), W("Watch.id")])
    hd = W("(() => { const h = document.getElementById('vw'); return { t: h.querySelector('.wbl-h b').textContent, fav: !!h.querySelector('.wbl-ic .vb-fav'), out: h.querySelector('[data-out]').title, outHidden: h.querySelector('[data-out]').hidden, st: h.querySelector('.vw-st').hidden, now: h.querySelector('.vw-now').hidden, small: h.querySelector('.vw-tools small').textContent, k: h.dataset.k }; })()")
    check('② 머리 = 사이트 그림 · 링크 제목 · ↗ ‘링크 열기(새 탭)’ · 상태 단추 없음', hd['t'] == '웹소설 플랫폼별 독자층 한눈에 보기' and hd['fav'] and hd['out'] == '링크 열기(새 탭)' and not hd['outHidden'] and hd['st'], hd)
    check('② ‘@ 지금 시각’ 대신 ‘링크를 보면서 메모’', hd['now'] and hd['small'] == '링크를 보면서 메모' and hd['k'] == 'link', hd)
    card = W("(() => { const a = document.querySelector('#vw .vw-pl a.vw-card'); if (!a) return null; return { href: a.getAttribute('href'), tg: a.target, b: a.querySelector('.vw-ctx b').textContent, d: (a.querySelector('.vw-ctx .d') || {}).textContent, u: a.querySelector('.vw-ctx .u').textContent, ban: !!a.querySelector('.vw-ban .vb-lban, .vw-ban > img') }; })()")
    check('② 위 칸 = 링크 카드(대표 그림 자리 · 제목 · 설명 · 주소 — 새 탭)', card and card['href'] == 'https://brunch.co.kr/@novelist/128' and card['tg'] == '_blank' and card['b'] == '웹소설 플랫폼별 독자층 한눈에 보기' and '연령대' in (card['d'] or '') and card['u'] == 'brunch.co.kr/@novelist/128' and card['ban'], card)
    check('② 영상 칸 없음 · 서식 줄 열셋 · 메모 = 그 링크의 글 · 메모 끝에 커서', W("!document.querySelector('#vw iframe')") and W("document.querySelectorAll('#vw .vw-bar [data-tool]').length") == 13 and W("Memo.toPlain(Watch.memoEd.blocks, '')") == '리디 독자 = 로판 비중 높음\n카카오 = 남성향 판타지' and W(INM))
    page.click('#vw [data-out]'); page.wait_for_timeout(200)
    check('② 머리 ↗ = 그 링크를 새 탭', W("window.__opened.slice(-1)[0]") == 'https://brunch.co.kr/@novelist/128', W("window.__opened"))

    # ③ 서식 → 본문 + mat
    vsel(0, 8, 10); page.keyboard.press('Control+b'); saved()
    w1 = it('L1'); bd = W("Store.getBody('L1')")
    check('③ 굵게 → 위젯 mat · memo는 글로 옮긴 것 그대로', bool(w1.get('mat')) and w1['memo'] == '리디 독자 = 로판 비중 높음\n카카오 = 남성향 판타지', w1)
    check('③ 본문(bodies/L1)에 굵게', bd is not None and any(r.get('b') for r in bd['blocks'][0]['runs']), bd and bd['blocks'][0])
    W("Watch.close()"); page.wait_for_timeout(700); away()
    mm = W(f"(() => {{ const m = document.querySelector('{WB('L1')} .vb-memo'); return {{ c: m.className, ce: m.getAttribute('contenteditable'), b: !!m.querySelector('.vb-med b, .vb-med strong, .vb-med [style*=\"font-weight\"], .vb-med .r.b'), t: m.title }}; }})()")
    check('③ 판의 메모 칸 = 서식 그대로(읽기만)', 'vb-rich' in mm['c'] and mm['ce'] == 'false' and mm['t'] == '서식 있는 메모 — 누르면 창에서 고쳐요', mm)
    hb = W(f"(() => {{ const m = document.querySelector('{WB('L1')} .vb-memo'); return [m.getBoundingClientRect().height, m.scrollHeight]; }})()")
    check('③ 카드 모양 링크의 서식 메모는 두 줄까지(대표 그림이 줄지 않음)', hb[0] <= 2 * 12.5 * 1.55 + 1 and rect(WB('L1') + ' .vb-lth')[3] >= 100, [hb, rect(WB('L1') + ' .vb-lth')])
    page.click(WB('L1') + ' .vb-memo'); page.wait_for_timeout(500); ed_up()
    check('③ 판의 서식 메모를 누르면 창(메모 끝에 커서)', W("Watch.isOpen() && Watch.id === 'L1'") and W(INM))
    vsel(0); tool('clear'); page.click('body > .bpop .pi[data-cl="all"]'); page.wait_for_timeout(300); saved()
    w1b = it('L1')
    check('③ 서식을 다 지우면 글만(mat 지움 · memo 그대로)', not w1b.get('mat') and w1b['memo'] == '리디 독자 = 로판 비중 높음\n카카오 = 남성향 판타지', w1b)
    check('③ 정리 표에 그 본문(L1~m · d:L1 — 하루 뒤 지움)', W("(S.gone && S.gone['L1~m'] && S.gone['L1~m'].ref) || null") == 'd:L1', W("S.gone"))
    W("Watch.close()"); page.wait_for_timeout(600); away()
    check('③ 판의 메모 칸이 다시 그 자리에서 쓰는 글 칸', W(f"document.querySelector('{WB('L1')} .vb-memo').getAttribute('contenteditable')") == 'plaintext-only' and 'vb-rich' not in W(f"document.querySelector('{WB('L1')} .vb-memo').className"))

    # ④ 우클릭 메뉴
    wmenu('L2'); ml = menu(); mw = menu_w()
    check('④ 링크 메뉴 — 메모 쓰기 · 창에서 메모 쓰기 · 주소 복사 · 폭 216 이하', '메모 쓰기' in ml and '창에서 메모 쓰기' in ml and ml.index('창에서 메모 쓰기') == ml.index('메모 쓰기') + 1 and '주소 복사' in ml and mw <= 216.5, [ml, mw])
    page.click('body > .menu button:has-text("창에서 메모 쓰기")'); page.wait_for_timeout(500); ed_up()
    check('④ ‘창에서 메모 쓰기’ → 창 · 빈 메모 안내 글', W("Watch.id === 'L2' && Watch.kind === 'link'") and W("document.querySelector('#vw .vw-memo').classList.contains('vw-none')") and W("document.querySelector('#vw .vw-ed').dataset.ph") == '메모 — 굵게 · 목록 · 색은 위 서식 줄에서', W("document.querySelector('#vw .vw-ed').dataset.ph"))
    page.keyboard.type('조아라는 성인 비중'); saved()
    w2 = it('L2')
    check('④ 서식 없는 글은 memo만(mat 없음) · 판에 바로', w2['memo'] == '조아라는 성인 비중' and not w2.get('mat') and W(f"document.querySelector('{WB('L2')} .vb-memo').textContent") == '조아라는 성인 비중', w2)
    page.keyboard.type(' @0:30'); page.keyboard.press('Space'); saved()
    check('④ 링크 메모의 @0:30은 글(시각 단추 아님)', W("document.querySelectorAll('#vw .vw-memo .r.lk').length") == 0 and it('L2')['memo'] == '조아라는 성인 비중 @0:30 ' and not it('L2').get('mat'), it('L2')['memo'])
    page.keyboard.type('@'); page.wait_for_timeout(500)
    sl = W("!!document.querySelector('.slash')")
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('④ 링크 메모의 @는 편집기 그대로(문서 링크 찾기) · Esc는 그것만 닫고 창은 그대로', sl and W("!document.querySelector('.slash')") and W("Watch.isOpen()") and '@' in W("Memo.toPlain(Watch.memoEd.blocks, '')"), sl)
    W("Watch.close()"); page.wait_for_timeout(500); away()
    wmenu('I1'); ml = menu()
    check('④ 그림 메뉴 — 크게 보기 · 창에서 메모 쓰기', '크게 보기' in ml and '창에서 메모 쓰기' in ml and menu_w() <= 216.5, ml); esc_menu()
    wmenu('F1'); ml = menu()
    check('④ 파일 메뉴 — 열기 · 메모 쓰기 · 창에서 메모 쓰기 · 받는 주소 복사', all(k in ml for k in ['열기(새 탭)', '메모 쓰기', '창에서 메모 쓰기', '받는 주소 복사']) and menu_w() <= 216.5, ml); esc_menu()

    # ⑤ 그림 · 파일 · 큰 창
    W("Watch.edit('I1')"); page.wait_for_timeout(500); ed_up()
    im = W("(() => { const h = document.getElementById('vw'), pl = h.querySelector('.vw-pl'), r = pl.getBoundingClientRect(); return { k: h.dataset.k, ar: pl.style.getPropertyValue('--ar'), img: !!pl.querySelector('.vw-img img[src^=\"data:image\"]'), w: r.width, h: r.height, out: h.querySelector('[data-out]').hidden, ic: !!h.querySelector('.wbl-ic svg'), small: h.querySelector('.vw-tools small').textContent }; })()")
    check('⑤ 그림 창 — 그 그림 · 그 비율(3:2) · ↗ 없음 · ‘그림을 보면서 메모’', im['k'] == 'image' and im['ar'] == '1.5' and im['img'] and abs(im['h'] - min(300, im['w'] / 1.5)) < 2 and im['out'] and im['small'] == '그림을 보면서 메모', im)
    page.click('#vw .vw-img'); page.wait_for_timeout(400)
    check('⑤ 그림을 누르면 크게 보기', W("!!document.querySelector('body > .vb-lb')"))
    W("Watch.setBig(true)"); page.wait_for_timeout(300)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('⑤ 크게 보기의 Esc는 크게 보기만(큰 창은 그대로)', W("!document.querySelector('body > .vb-lb')") and W("Watch.isOpen() && Watch.big"))
    bi = W("(() => { const pl = document.querySelector('#vw .vw-pl'), side = document.querySelector('#vw .vw-side'); const a = pl.getBoundingClientRect(), c = side.getBoundingClientRect(); return [a.width, a.height, c.left >= a.right - 1, c.width]; })()")
    check('⑤ 큰 창 — 왼쪽에 그림 · 오른쪽에 메모', bi[0] > 600 and bi[1] > 400 and bi[2] and 470 <= bi[3] <= 570, bi)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('⑤ 큰 창의 Esc(메모 밖) = 작은 창', not W("Watch.big"))
    W("Watch.edit('F1')"); page.wait_for_timeout(500); ed_up()
    fc = W("(() => { const h = document.getElementById('vw'), a = h.querySelector('.vw-pl .vw-card'); return { tag: a.tagName, href: a.getAttribute('href'), b: a.querySelector('.vw-ctx b').textContent, u: a.querySelector('.vw-ctx .u').textContent, badge: !!h.querySelector('.wbl-ic .vb-fbadge'), out: h.querySelector('[data-out]').title, dis: h.querySelector('[data-out]').disabled, small: h.querySelector('.vw-tools small').textContent }; })()")
    check('⑤ 파일 창 — 이름 · 종류 · 크기 · 누르면 새 탭 · 머리 종류 표', fc['tag'] == 'A' and fc['href'] == 'https://example.com/f1.docx' and fc['b'] == '기획서_3화.docx' and fc['u'] == '워드 · 47KB' and fc['badge'] and fc['out'] == '파일 열기(새 탭)' and not fc['dis'] and fc['small'] == '파일을 보면서 메모', fc)
    W("Watch.setBig(true)"); page.wait_for_timeout(300)
    bc = W("(() => { const a = document.querySelector('#vw .vw-pl .vw-card').getBoundingClientRect(), p = document.querySelector('#vw .vw-pl').getBoundingClientRect(); return [a.width, Math.abs((a.left + a.right) / 2 - (p.left + p.right) / 2) < 2, a.top > p.top]; })()")
    check('⑤ 큰 창 — 카드가 왼쪽 칸 가운데(폭 640까지)', bc[0] <= 641 and bc[1] and bc[2], bc)
    W("Watch.setBig(false)"); page.wait_for_timeout(200)
    W("Watch.edit('F2')"); page.wait_for_timeout(500); ed_up()
    f2 = W("(() => { const h = document.getElementById('vw'), a = h.querySelector('.vw-pl .vw-card'); return { tag: a.tagName, href: a.getAttribute('href'), u: a.querySelector('.vw-ctx .u').textContent, dis: h.querySelector('[data-out]').disabled }; })()")
    check('⑤ 올리는 중인 파일 — 안 열림(링크 없음 · ↗ 꺼짐)', f2['tag'] == 'DIV' and f2['href'] is None and f2['dis'] and '올리는 중' in f2['u'], f2)
    W("tx(null, put => put('items', 'F2', Object.assign({}, S.items.F2, { url: 'https://example.com/f2.pdf', state: 'ok' })), { quiet: true, raw: true }); App.render();"); page.wait_for_timeout(400)
    f2b = W("(() => { const h = document.getElementById('vw'), a = h.querySelector('.vw-pl .vw-card'); return { tag: a.tagName, href: a.getAttribute('href'), dis: h.querySelector('[data-out]').disabled }; })()")
    check('⑤ 다 오르면 그 자리에서 열 수 있게 바뀜', f2b['tag'] == 'A' and f2b['href'] == 'https://example.com/f2.pdf' and not f2b['dis'], f2b)

    # ⑥ 영상 ↔ 링크 · 타래 장 · 영상 메모는 그대로
    n0 = len(H.YT['embeds'])
    W("Watch.open('V1')"); page.wait_for_timeout(900); ed_up()
    v = W("(() => { const h = document.getElementById('vw'); return { k: h.dataset.k, fr: !!h.querySelector('.vw-pl iframe'), card: !!h.querySelector('.vw-card'), now: h.querySelector('.vw-now').hidden, st: h.querySelector('.vw-st').hidden, ph: h.querySelector('.vw-ed') && h.querySelector('.vw-ed').dataset.ph, out: h.querySelector('[data-out]').title, ic: !!h.querySelector('.wbl-ic svg') }; })()")
    check('⑥ 영상으로 바꾸면 영상 칸 · @ 지금 시각 · 상태 단추 · 영상 안내 글(얼굴은 걷힘)', v['k'] == 'video' and v['fr'] and not v['card'] and not v['now'] and not v['st'] and '@ 지금 시각' in (v['ph'] or '') and v['out'].startswith('유튜브에서 열기') and len(H.YT['embeds']) == n0 + 1, v)
    W("Watch.edit('L1')"); page.wait_for_timeout(500); ed_up()
    check('⑥ 다시 링크로 — 영상 칸을 걷고 카드', W("!document.querySelector('#vw iframe') && !!document.querySelector('#vw .vw-card') && Watch.kind === 'link'"))
    W("Watch.close()"); page.wait_for_timeout(400)
    W("App.setSpace('main')"); page.wait_for_timeout(700)
    check('⑥ 영상 위젯 메모에는 ‘창으로’ 없음', W(f"!document.querySelector('{WB('V1')} .vb-mwin')") and W(f"!!document.querySelector('{WB('V1')} .vb-memo')"))
    wmenu('V1'); ml = menu()
    check('⑥ 영상 위젯 메뉴에는 ‘창에서 메모 쓰기’ 없음(보면서 메모는 썸네일로)', '창에서 메모 쓰기' not in ml and '메모 쓰기' not in ml, ml); esc_menu()
    W("App.setSpace('scrap')"); page.wait_for_timeout(700)
    W("Tarae.open('tr')"); page.wait_for_timeout(900)
    sh = rect('.trl-pg[data-pg="p1"] .trl-sheet')
    check('⑥ 타래 장 — 마우스를 안 올렸으면 ‘창으로’ 안 보임', vis('.trl-pg[data-pg="p1"] .vb-mwin-t') is False)
    page.mouse.move(sh[0] + sh[2] - 150, sh[1] + 70); page.wait_for_timeout(300)
    bt = rect('.trl-pg[data-pg="p1"] .vb-mwin-t'); mo = rect('.trl-pg[data-pg="p1"] .trl-more')
    check('⑥ 타래 장에 마우스 → 제목 줄 ⋯ 앞에 ‘창으로’', vis('.trl-pg[data-pg="p1"] .vb-mwin-t') is True and bt[0] + bt[2] <= mo[0] + 1 and abs(bt[1] - mo[1]) <= 2, [bt, mo])
    page.click('.trl-pg[data-pg="p1"] .vb-mwin-t'); page.wait_for_timeout(500); ed_up()
    top = W("(() => { const r = document.querySelector('#vw .vw-memo').getBoundingClientRect(); const e = document.elementFromPoint(r.left + 40, r.top + 12); return !!(e && e.closest('#vw')); })()")
    check('⑥ 타래 장의 창 — 타래 창 위에 뜸(메모를 누를 수 있음)', W("Watch.id === 'p1' && Watch.kind === 'link'") and top and W("!!document.querySelector('.backdrop:not([hidden]) .trl-dlg')"))
    vsel(0); page.keyboard.press('Control+i'); saved()
    page.mouse.move(700, 960); page.wait_for_timeout(300)
    check('⑥ 장 메모에 서식 → 타래 창의 메모 칸이 서식 그대로', bool(it('p1').get('mat')) and 'vb-rich' in W("document.querySelector('.trl-pg[data-pg=\"p1\"] .vb-tmemo').className"))
    W("Watch.close()"); page.wait_for_timeout(300)
    mr = rect('.trl-pg[data-pg="p1"] .trl-more'); page.mouse.click(mr[0] + 10, mr[1] + 10); page.wait_for_timeout(350)
    ml = menu()
    check('⑥ 장 ⋯ 메뉴 — 창에서 메모 쓰기', '창에서 메모 쓰기' in ml, ml)
    page.click('body > .menu button:has-text("창에서 메모 쓰기")'); page.wait_for_timeout(500); ed_up()
    check('⑥ 장 메뉴 → 창(그 장)', W("Watch.id === 'p1'"))
    W("Watch.close()"); page.wait_for_timeout(300)
    W("Tarae.close()"); page.wait_for_timeout(500)

    # ⑦ 복사 · 휴지통 · 그림 · 백업 · 새로고침
    W("Watch.edit('L1')"); page.wait_for_timeout(500); ed_up()
    vsel(1, 0, 3); page.keyboard.press('Control+b'); saved()
    W("Watch.close()"); page.wait_for_timeout(400)
    W("Clip.take('copy', 'w', 'L1')"); page.wait_for_timeout(200)
    before = set(W("Object.keys(S.items)"))
    W(f"Clip.pasteHere({{ zone: '{Z}' }})"); page.wait_for_timeout(1400)
    new = [k for k in W("Object.keys(S.items)") if k not in before]
    nb = W(f"Store.getBody('{new[0]}')") if new else None
    check('⑦ 복사해 붙이기 — 새 위젯에도 본문 · mat', len(new) == 1 and bool(it(new[0]).get('mat')) and nb is not None and any(r.get('b') for r in nb['blocks'][1]['runs']), [new, nb and nb['blocks']])
    W("Clip.cancel(true)")
    W("Canvas.removeWidget('L1')"); page.wait_for_timeout(500)
    check('⑦ 휴지통으로 — 본문은 정리 표에 안 올림(휴지통에 있는 동안 둠)', not W("!!(S.gone && S.gone['L1~m'] && S.gone['L1~m'].ref === 'd:L1' && S.gone['L1~m'].at > Date.now() - 3000)") and W("!!S.trash.L1"))
    W("Trash.restore(['L1'])"); page.wait_for_timeout(600)
    check('⑦ 되살리기 — 서식 메모 그대로', bool(it('L1') and it('L1').get('mat')) and 'vb-rich' in W(f"document.querySelector('{WB('L1')} .vb-memo').className"))
    W("Watch.edit('I1')"); page.wait_for_timeout(500); ed_up()
    vsel(0, 0, 2); page.keyboard.press('Control+b'); saved()
    W("Watch.close()"); page.wait_for_timeout(300)
    check('⑦ 그림 위젯의 정리 거리 = 그림 + 메모 본문', W("JSON.stringify(Scrap.refsOf(S.items.I1))") == '["b:gimg1","d:I1"]', W("JSON.stringify(Scrap.refsOf(S.items.I1))"))
    W("Canvas.removeWidget('I1')"); page.wait_for_timeout(400)
    check('⑦ 휴지통의 그림 · 본문은 쓰는 중(정리하지 않음)', set(W("Trash.refs()")) >= {'b:gimg1', 'd:I1'}, W("Trash.refs()"))
    W("Trash.purge(['I1'])"); page.wait_for_timeout(500)
    g = W("({ a: S.gone && S.gone.I1 && S.gone.I1.ref, b: S.gone && S.gone['I1~m'] && S.gone['I1~m'].ref })")
    check('⑦ 완전히 지우면 정리 표에 둘(I1 = 그림 · I1~m = 본문)', g['a'] == 'b:gimg1' and g['b'] == 'd:I1', g)
    exp = W("(async () => { let got = null; const oc = URL.createObjectURL; URL.createObjectURL = bl => { got = bl; return 'blob:x'; }; const a0 = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {}; try { await App.exportData(); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = a0; } if (!got) return null; const j = JSON.parse(await got.text()); return { b: !!(j.bodies && j.bodies.L1 && j.bodies.L1.blocks), mat: !!(j.data && j.data.items && j.data.items.L1 && j.data.items.L1.mat) }; })()") if W("typeof App.exportData === 'function'") else None
    check('⑦ 백업 내보내기에 링크 메모 본문', exp is None or (exp['b'] and exp['mat']), exp)
    page.reload(); page.wait_for_timeout(1800)
    W("App.setSpace('scrap')"); page.wait_for_timeout(1200)
    check('⑦ 새로고침 뒤에도 서식 메모(판 · 읽기만)', bool(it('L1').get('mat')) and 'vb-rich' in W(f"document.querySelector('{WB('L1')} .vb-memo').className"))

    # ⑦ 폰 — 마우스 없음
    ph = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    install_routes(ph)
    pp = ph.new_page(); pp.goto(URL); pp.wait_for_timeout(1500)
    PZV = pp.evaluate("Canvas.curZone().id"); pp.evaluate("App.setSpace('scrap')"); pp.wait_for_timeout(800)
    PZ = pp.evaluate("Canvas.curZone().id"); pp.evaluate(SEED, [PZ, PZV]); pp.wait_for_timeout(900)
    pp.evaluate("(() => { if (typeof Box !== 'undefined' && UI.box) Box.open(false); })()"); pp.wait_for_timeout(300)
    check('⑦ 폰 — ‘창으로’ 단추는 안 보임(마우스 없음)', pp.evaluate(VIS, WB('L1') + ' .vb-mwin') is False)
    pp.evaluate(f"document.querySelector('{WB('L1')} .wbw-h').dispatchEvent(new MouseEvent('contextmenu', {{ bubbles: true, cancelable: true, clientX: 100, clientY: 200 }}))"); pp.wait_for_timeout(400)
    pml = pp.evaluate("[...document.querySelectorAll('body > .menu:not(.msub) button')].map(b => (b.querySelector('span') || b).textContent.trim())")
    check('⑦ 폰 — 길게 누른 메뉴에 ‘창에서 메모 쓰기’', '창에서 메모 쓰기' in pml, pml)
    pp.click('body > .menu button:has-text("창에서 메모 쓰기")'); pp.wait_for_timeout(600); ed_up(pp)
    pr = pp.evaluate("(() => { const r = document.getElementById('vw').getBoundingClientRect(), c = document.querySelector('#vw .vw-card').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, c.height]; })()")
    check('⑦ 폰 — 창이 위쪽 폭 가득 · 화면 안 · 카드가 짧게', pr[0] >= 0 and pr[2] <= 390 and pr[1] >= 0 and pr[3] <= 844 and pr[4] <= 200, pr)
    pp.evaluate("Watch.setBig(true)"); pp.wait_for_timeout(300)
    pb = pp.evaluate("(() => { const r = document.getElementById('vw').getBoundingClientRect(), m = document.querySelector('#vw .vw-mbox').getBoundingClientRect(); return [r.width, r.height, m.height]; })()")
    check('⑦ 폰 — 크게 보기 = 화면 가득 · 메모 칸이 넉넉', pb[0] == 390 and pb[1] >= 840 and pb[2] >= 300, pb)
    ph.close()

    check('콘솔 오류 없음', not [e for e in errs if 'error' in e.lower()], errs[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
