# v6.0.2 시험 — 타임라인에서 바로 다루기(작가 12/12 22:43 ‘타임라인 내에서도 영상 언제 볼지 설정하는 것(드래그&드랍, 우클릭) · 삭제 등 — 조작이 더 잘 됐으면’)
#   ① 우클릭 = 카드 메뉴(언제 볼지… · 상태 › · 지우기 · 닫아 둔 것은 다시 켜기 · 상자 카드는 상자에서 빼기 · 타래의 장은 장 메뉴) — 메뉴가 뜬 카드에 테
#   ② Delete · Backspace = 마우스를 올린 카드(키보드로 옮겨 간 카드가 먼저) — 위젯 휴지통 · 장 지우기 · 상자에서 빼기 · 글 칸 · 메뉴 · 상자 칸에서는 그대로
#   ③ 끌어 놓기 — 영상 카드 → 달력의 날(오늘 · 앞날) = 그날 볼 것 · 지난 날 · 같은 날은 안 놓임 · 볼 날 칸 → 다른 날 = 그날 볼 영상째(되돌리기 하나)
#      · Esc = 그만 · 접어 둔 달력은 끄는 동안만 펼침 · ‹ › 위에 머물면 한 주씩 · 놓은 뒤 판으로 가지 않음 · 링크 · 상자 카드는 안 끌림 · 손가락은 안 끌림
#   ④ 전체 보기 카드도 같은 메뉴(Delete 귀띔은 타임라인만)
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

HELP = r"""window.__T = (() => {
  const p2 = n => String(n).padStart(2, '0');
  const dk = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const day = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  const at = (n, h) => { if (!n) return Date.now() - (h || 1) * 1000; const d = day(-n); d.setHours(h, 0, 0, 0); return +d; };
  return { dk, day, at, k: n => dk(day(n)) };
})();"""
SEED = r"""([Z]) => { const { at, k } = window.__T;
  const v = (vid, t, c, ex) => Object.assign({ kind: 'video', zone: Z, x: 24, y: 24, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: 'c', dur: '3:00', memo: '', createdAt: c }, ex || {});
  tx(null, put => {
    put('items', 'v1', v('bbbbbbbbbb1', '오늘 담은 영상', at(0, 5)));
    put('items', 'v2', v('bbbbbbbbbb2', '어제 담은 영상', at(1, 10), { x: 344 }));
    put('items', 'p3a', v('bbbbbbbbb3a', '사흘 뒤 볼 영상 A', at(2, 10), { x: 664, when: k(3) }));
    put('items', 'p3b', v('bbbbbbbbb3b', '사흘 뒤 볼 영상 B', at(2, 11), { x: 24, y: 320, when: k(3) }));
    put('items', 'h1', v('bbbbbbbbbh1', '닫아 둔 영상', at(1, 11), { x: 344, y: 320, hidden: true }));
    put('items', 'tr1', { kind: 'tarae', zone: Z, x: 664, y: 320, w: 300, h: 256, z: 2, hidden: false, name: '이어 볼 것', createdAt: at(4, 9) });
    put('items', 'pg1', Object.assign(v('bbbbbbbbpg1', '타래 1장', at(4, 10)), { zone: undefined, tarae: 'tr1', prev: null, o: 1 }));
    put('items', 'pg2', Object.assign(v('bbbbbbbbpg2', '타래 2장', at(4, 11)), { zone: undefined, tarae: 'tr1', prev: 'pg1', o: 2 }));
    put('box', 'b1', { id: 'b1', vid: 'bbbbbbbbbx1', kind: 'video', url: 'https://www.youtube.com/watch?v=bbbbbbbbbx1', title: '상자에 담은 영상', channel: '', dur: '', at: Date.now() - 3000 });
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
SCRAP = r"""async () => { const { at } = window.__T;
  App.setSpace('scrap'); await new Promise(r => setTimeout(r, 500));
  const Z = Canvas.curZone().id;
  tx(null, put => { put('items', 'L1', { kind: 'link', zone: Z, x: 24, y: 24, w: 300, h: 220, z: 1, hidden: false, url: 'https://example.org/a', title: '스크랩 링크', desc: '', image: '', icon: '', memo: '', createdAt: at(0, 3) }); }, { quiet: true, raw: true });
  App.setSpace('video'); }"""
CARD = lambda i: f'.tl-days .vb-card[data-card="{i}"]'
CELL = lambda k: f'.tl-c[data-k="{k}"]'
TOP = "[...document.querySelectorAll('body > .menu > button[role=menuitem]')].map(b => b.textContent.trim())"

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1400, height=950, scale=1)
    W = page.evaluate; page.set_default_timeout(8000)
    toast = lambda: W("(document.getElementById('toast') || {}).textContent || ''")
    ctr = lambda sel: W(f"(() => {{ const r = document.querySelector('{sel}').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }})()")
    def esc_all():
        for _ in range(2): page.keyboard.press('Escape'); page.wait_for_timeout(120)
    def undo():
        page.mouse.move(700, 60); page.keyboard.press('Control+z'); page.wait_for_timeout(500)
    def drag(frm, to, hold=0, mid=None):
        page.mouse.move(*frm); page.mouse.down(); page.mouse.move(frm[0] + 12, frm[1] + 10, steps=3)
        page.mouse.move(*to, steps=14)
        if hold: page.wait_for_timeout(hold)
        r = mid() if mid else None
        page.mouse.up(); page.wait_for_timeout(500); return r
    page.goto(URL); page.wait_for_timeout(1500); W(HELP)
    Z = W("Canvas.curZone().id"); W(SEED, [Z]); page.wait_for_timeout(600)
    page.evaluate(SCRAP); page.wait_for_timeout(1000)
    K = W("({ t: __T.k(0), d1: __T.k(1), d2: __T.k(2), d3: __T.k(3), d4: __T.k(4), m1: __T.k(-1) })")
    W("Box.open(false)"); page.wait_for_timeout(200)
    page.click('#toc [data-tl]'); page.wait_for_timeout(900)

    # ① 우클릭 = 카드 메뉴
    page.click(CARD('v1') + ' .vb-cbody', button='right'); page.wait_for_timeout(300)
    rows = W(TOP)
    check('① 영상 카드 우클릭 — 언제 볼지… · 상태 · 지우기(Delete)가 메뉴에', '언제 볼지…' in rows and any(r.startswith('상태') for r in rows) and rows[-1] == '지우기Delete' and rows[0] == '작업대의 이 자리로', rows)
    check('① 메뉴가 뜬 카드에 테', W(f"document.querySelector('{CARD('v1')}').classList.contains('tl-on')"))
    pt = W("(() => { const m = document.querySelector('body > .menu'); const r = m.getBoundingClientRect(); return [r.left, r.top]; })()")
    page.click('body > .menu > button[role=menuitem]:has-text("언제 볼지…")'); page.wait_for_timeout(300)
    pk = W("(() => { const p = document.querySelector('.vb-whp'); if (!p) return null; const r = p.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; })()")
    check('① 언제 볼지… = 작은 창(누른 자리 · 화면 안)', pk and pk['r'] <= 1400 and pk['b'] <= 950 and abs(pk['t'] - pt[1]) < 80, [pk, pt])
    check('① 메뉴가 닫히면 카드 테도 걷힘', W(f"!document.querySelector('{CARD('v1')}').classList.contains('tl-on')"))
    nxt = W("(() => { const b = document.querySelector('.vb-whp .q:nth-child(3)'); return b.dataset.d; })()")
    page.click('.vb-whp .q:nth-child(3)'); page.wait_for_timeout(600)
    check('① 다음 주를 고르면 언제 볼지 = 그날 · 카드에 날짜 · 달력 그날 칸이 볼 날', W("S.items.v1.when") == nxt and W(f"!!document.querySelector('{CARD('v1')} .vb-when')") and W(f"(() => {{ const c = document.querySelector('{CELL(nxt)}'); return !!c && c.classList.contains('plan'); }})()"), [W("S.items.v1.when"), nxt])
    page.click(CARD('v1') + ' .vb-cbody', button='right'); page.wait_for_timeout(300)
    page.hover('body > .menu > button[role=menuitem]:has-text("상태")'); page.wait_for_timeout(300)
    page.click('body > .menu .msub button[role=menuitem]:has-text("정리 중")'); page.wait_for_timeout(500)
    check('① 상태 › 정리 중 = 카드 알약', W("S.items.v1.st") == 'sort' and '정리 중' in W(f"(document.querySelector('{CARD('v1')} .vb-st') || {{}}).textContent || ''"))
    W("(() => { const w = Object.assign({}, S.items.v1); delete w.when; delete w.st; tx(null, put => put('items', 'v1', w), { quiet: true, raw: true }); })()"); page.wait_for_timeout(500)
    page.click(CARD('v2') + ' .vb-cbody', button='right'); page.wait_for_timeout(300)
    page.click('body > .menu > button[role=menuitem]:has-text("지우기")'); page.wait_for_timeout(600)
    check('① 지우기 = 휴지통 · 알림 · 카드가 빠짐 · 타임라인 그대로', W("!S.items.v2 && !!S.trash.v2 && UI.tl === true") and '지웠어요' in toast() and W(f"!document.querySelector('{CARD('v2')}')"), toast())
    undo()
    check('① 되돌리기 = 카드가 돌아옴', W("!!S.items.v2 && !S.trash.v2") and W(f"!!document.querySelector('{CARD('v2')}')"))
    page.click(CARD('h1') + ' .vb-cbody', button='right'); page.wait_for_timeout(300)
    rows = W(TOP)
    check('① 닫아 둔 위젯 카드 — ‘닫기’ 대신 ‘다시 켜기’', any('다시 켜기' in r for r in rows) and not any(r.startswith('닫기') for r in rows), rows)
    page.click('body > .menu > button[role=menuitem]:has-text("다시 켜기")'); page.wait_for_timeout(500)
    check('① 다시 켜기 = 눈 켜짐(옅은 카드가 또렷이)', W("S.items.h1.hidden === false") and W(f"!document.querySelector('{CARD('h1')}').classList.contains('tl-off')"))
    page.click(CARD('b1') + ' .vb-cbody', button='right'); page.wait_for_timeout(300)
    rows = W(TOP)
    check('① 상자 카드 우클릭 — 상자에서 보기 · 유튜브에서 보기 · 상자에서 빼기(Delete)', rows == ['상자에서 보기', '유튜브에서 보기', '상자에서 빼기Delete'], rows)
    page.click('body > .menu > button[role=menuitem]:has-text("상자에서 빼기")'); page.wait_for_timeout(500)
    check('① 상자에서 빼기 = 상자 줄이 빠지고 알림 · 카드가 빠짐', W("!S.box.b1") and '상자에서 뺐어요' in toast() and W(f"!document.querySelector('{CARD('b1')}')"), toast())
    undo(); check('① 되돌리기 = 상자 줄이 돌아옴', W("!!S.box.b1"))
    page.click(CARD('pg1') + ' .vb-cbody', button='right'); page.wait_for_timeout(300)
    rows = W(TOP)
    check('① 타래의 장 카드 — 장 메뉴(언제 볼지… · 장 지우기)', '언제 볼지…' in rows and '장 지우기' in rows, rows)
    esc_all()

    # ② Delete
    page.hover(CARD('v2') + ' .vb-ct'); page.wait_for_timeout(150)
    page.keyboard.press('Delete'); page.wait_for_timeout(600)
    check('② 마우스를 올린 카드 + Delete = 지우기(휴지통) — 앞서 우클릭해 초점이 남은 카드가 아니라', W("!S.items.v2 && !!S.trash.v2 && UI.tl === true && !!S.items.pg1") and '지웠어요' in toast(), toast())
    undo()
    page.hover(CARD('v2') + ' .vb-ct'); page.wait_for_timeout(150)
    page.keyboard.press('Backspace'); page.wait_for_timeout(600)
    check('② Backspace(맥 delete)도', W("!S.items.v2 && !!S.trash.v2"))
    undo()
    page.mouse.move(700, 30); page.wait_for_timeout(150)
    n0 = W("Object.keys(S.items).length + Object.keys(S.box).length")
    page.keyboard.press('Delete'); page.wait_for_timeout(400)
    check('② 카드 위가 아니면 Delete는 아무 일 없음', W("Object.keys(S.items).length + Object.keys(S.box).length") == n0)
    page.hover(CARD('h1') + ' .vb-ct'); page.mouse.move(700, 30); page.wait_for_timeout(100)
    W(f"document.querySelector('{CARD('v2')} .vb-cbody').focus()")
    page.keyboard.press('Delete'); page.wait_for_timeout(600)
    check('② 키보드로 옮겨 간(초점) 카드 + Delete = 지우기(마우스보다 나중이면)', W("!S.items.v2 && !!S.trash.v2 && !!S.items.h1"))
    undo()
    page.hover(CARD('b1') + ' .vb-ct'); page.keyboard.press('Delete'); page.wait_for_timeout(500)
    check('② 상자 카드 + Delete = 상자에서 빼기', W("!S.box.b1") and '상자에서 뺐어요' in toast(), toast())
    undo()
    page.hover(CARD('pg2') + ' .vb-ct'); page.keyboard.press('Delete'); page.wait_for_timeout(600)
    check('② 타래의 장 카드 + Delete = 장 지우기(알림 되돌리기)', W("!S.items.pg2 && !!S.items.pg1") and '지웠어요' in toast(), toast())
    undo(); check('② 되돌리기 = 장이 돌아옴', W("!!S.items.pg2"))
    page.hover(CARD('v2') + ' .vb-ct'); page.click(CARD('v2') + ' .vb-cbody', button='right'); page.wait_for_timeout(250)
    page.keyboard.press('Delete'); page.wait_for_timeout(400)
    check('② 메뉴가 떠 있는 동안 Delete는 쉼', W("!!S.items.v2"))
    esc_all()
    W("Box.open(true)"); page.wait_for_timeout(400)
    page.click('#vbx textarea'); page.keyboard.type('ab'); page.hover(CARD('v2') + ' .vb-ct')
    W("document.querySelector('#vbx textarea').focus()"); page.keyboard.press('Backspace'); page.keyboard.press('Delete'); page.wait_for_timeout(400)
    check('② 상자 칸에 글을 쓰는 중이면 Delete · Backspace는 글에', W("!!S.items.v2") and W("document.querySelector('#vbx textarea').value") == 'a', W("document.querySelector('#vbx textarea').value"))
    W("(() => { const t = document.querySelector('#vbx textarea'); t.value = ''; t.blur(); Box.open(false); })()"); page.wait_for_timeout(400)

    # ③ 끌어 놓기
    seen = drag(ctr(CARD('v1') + ' .vb-ct'), ctr(CELL(K['d2'])), mid=lambda: W(f"(() => {{ const g = document.querySelector('.tl-ghost'), c = document.querySelector('{CELL(K['d2'])}'); return {{ g: !!g, ok: !!g && g.classList.contains('ok'), hint: g ? g.querySelector('small').textContent : '', dz: document.querySelector('.tl-cal').classList.contains('tl-dz'), over: !!c && c.classList.contains('over'), lift: document.querySelector('{CARD('v1')}').classList.contains('tl-lift'), pastDz: [...document.querySelectorAll('.tl-c')].filter(x => x.dataset.k < __T.k(0)).some(x => x.classList.contains('dz')) }}; }})()"))
    check('③ 끄는 동안 — 끌림 그림 · 놓을 수 있는 날 표시 · 손 아래 날 채움 · 귀띔 ‘…에 볼 것’', seen['g'] and seen['ok'] and seen['dz'] and seen['over'] and seen['lift'] and not seen['pastDz'] and '에 볼 것' in seen['hint'], seen)
    check('③ 카드를 앞날 칸에 놓으면 그날 볼 것 · 알림 · 판으로 가지 않음', W("S.items.v1.when") == K['d2'] and W("UI.tl === true") and '에 볼 것' in toast(), [W("S.items.v1.when"), toast()])
    check('③ 그 칸이 볼 날 + 반짝 · 끌림 표시는 걷힘', W(f"(() => {{ const c = document.querySelector('{CELL(K['d2'])}'); return c.classList.contains('plan') && c.classList.contains('tl-hit'); }})()") and W("!document.querySelector('.tl-ghost') && !document.querySelector('.tl-cal').classList.contains('tl-dz') && !document.body.classList.contains('vb-dragging')"))
    undo(); check('③ 되돌리기 한 번 = 날짜가 빠짐', W("!S.items.v1.when"))
    drag(ctr(CARD('v1') + ' .vb-ct'), ctr(CELL(K['t'])))
    check('③ 오늘 칸에 놓으면 오늘 볼 것', W("S.items.v1.when") == K['t'])
    undo()
    page.click('.tl-nav [data-w="-1"]'); page.wait_for_timeout(300)
    seen = drag(ctr(CARD('v1') + ' .vb-ct'), ctr(CELL(K['m1'])), mid=lambda: W("(() => { const g = document.querySelector('.tl-ghost'); return { ok: g.classList.contains('ok'), hint: g.querySelector('small').textContent }; })()"))
    check('③ 지난 날 칸 — 안 놓임(귀띔 ‘지난 날에는 못 놓아요’)', not W("S.items.v1.when") and not seen['ok'] and '지난 날' in seen['hint'], seen)
    page.click('.tl-nav .tl-today'); page.wait_for_timeout(700)
    u0 = W("Undo.stack.length")
    seen = drag(ctr(CELL(K['d3'])), ctr(CELL(K['d4'])), mid=lambda: W("(() => { const g = document.querySelector('.tl-ghost'); return { b: g.querySelector('b').textContent, hint: g.querySelector('small').textContent }; })()"))
    check('③ 볼 날 칸을 끌어 다른 날에 = 그날 볼 영상째(둘 다) · 되돌리기 하나 · 알림', W("S.items.p3a.when") == K['d4'] and W("S.items.p3b.when") == K['d4'] and W("Undo.stack.length") == u0 + 1 and '볼 영상 2개' in toast() and '볼 영상 2' in seen['b'] and '옮기기' in seen['hint'], [W("[S.items.p3a.when, S.items.p3b.when]"), toast(), seen])
    check('③ 옮긴 날 칸에 둘 · 옛 날 칸은 비움', W(f"(document.querySelector('{CELL(K['d4'])} em') || {{}}).textContent") == '2' and W(f"!document.querySelector('{CELL(K['d3'])}').classList.contains('plan')"))
    undo(); check('③ 되돌리기 = 둘 다 옛 날로', W("S.items.p3a.when") == K['d3'] and W("S.items.p3b.when") == K['d3'])
    drag(ctr(CELL(K['d3'])), ctr(CELL(K['d3'])))
    check('③ 같은 날 칸에 놓으면 그대로', W("S.items.p3a.when") == K['d3'] and W("Undo.stack.length") == u0)
    page.click(CELL(K['d3'])); page.wait_for_timeout(400)
    check('③ 끌지 않고 누르면 전처럼 그날 볼 영상 목록', '볼 영상 2' in W("(document.querySelector('body > .menu .mh') || {}).textContent || ''"))
    esc_all()
    frm = ctr(CARD('v1') + ' .vb-ct'); to = ctr(CELL(K['d2']))
    page.mouse.move(*frm); page.mouse.down(); page.mouse.move(frm[0] + 12, frm[1] + 10, steps=3); page.mouse.move(*to, steps=10)
    page.keyboard.press('Escape'); page.wait_for_timeout(150)
    gone = W("!document.querySelector('.tl-ghost') && !document.querySelector('.tl-cal').classList.contains('tl-dz')")
    page.mouse.up(); page.wait_for_timeout(500)
    check('③ Esc = 그만(놓아도 그대로 · 끌림 표시 걷힘)', gone and not W("S.items.v1.when") and W("UI.tl === true"))
    page.click(CARD('v2') + ' .vb-cbody'); page.wait_for_timeout(800)
    check('③ 끈 뒤에도 카드를 누르면 전처럼 판의 그 자리', W("UI.tl === false && Canvas.V.sel === 'v2'"), W("[UI.tl, Canvas.V.sel]"))
    page.keyboard.press('Alt+ArrowLeft'); page.wait_for_timeout(800)
    # 접어 둔 달력
    page.click('.tl-fold'); page.wait_for_timeout(450)
    frm = ctr(CARD('v1') + ' .vb-ct')
    page.mouse.move(*frm); page.mouse.down(); page.mouse.move(frm[0] + 12, frm[1] + 10, steps=3); page.wait_for_timeout(450)
    op = W("(() => ({ fold: document.querySelector('.tl-cal').classList.contains('fold'), h: document.querySelector('.tl-calw').offsetHeight, ui: UI.tlfold }))()")
    page.mouse.move(*ctr(CELL(K['d1'])), steps=10); page.mouse.up(); page.wait_for_timeout(300)
    check('③ 접어 둔 달력 — 끄는 동안만 펼침(접힘 기억은 그대로)', not op['fold'] and op['h'] > 80 and op['ui'] is True, op)
    check('③ 접힌 때도 놓으면 그날', W("S.items.v1.when") == K['d1'])
    page.wait_for_timeout(1300)
    check('③ 놓은 것을 보여 준 뒤 다시 접힘', W("document.querySelector('.tl-cal').classList.contains('fold') && UI.tlfold === true"))
    page.click('.tl-fold'); page.wait_for_timeout(450); undo()
    # ‹ › 위에 머물면 한 주씩
    base0 = W("Timeline.state.base")
    frm = ctr(CARD('v1') + ' .vb-ct'); nx = ctr('.tl-nav [data-w="1"]')
    page.mouse.move(*frm); page.mouse.down(); page.mouse.move(frm[0] + 12, frm[1] + 10, steps=3); page.mouse.move(*nx, steps=10); page.wait_for_timeout(1500)
    base1 = W("Timeline.state.base")
    tgt = W("[...document.querySelectorAll('.tl-c')].pop().dataset.k")
    page.mouse.move(*ctr(CELL(tgt)), steps=8); page.mouse.up(); page.wait_for_timeout(500)
    check('③ › 위에 머물면 한 주씩 넘어감 → 먼 날에 놓기', base1 > base0 and W("S.items.v1.when") == tgt and tgt > K['d4'], [base0, base1, tgt, W("S.items.v1.when")])
    undo(); page.click('.tl-nav .tl-today'); page.wait_for_timeout(600)
    # 끌리지 않는 것
    drag(ctr(CARD('b1') + ' .vb-ct'), ctr(CELL(K['d2'])), mid=lambda: None)
    check('③ 상자 카드는 안 끌림(아직 위젯이 아님)', W("!S.items.b1 && !!S.box.b1") and W("UI.tl === true"))
    W("(() => { const c = document.querySelector('.tl-days .vb-card[data-card=\"v1\"] .vb-cbody'), r = c.getBoundingClientRect(); const o = { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: r.left + 20, clientY: r.top + 20 }; c.dispatchEvent(new PointerEvent('pointerdown', o)); for (let i = 1; i < 8; i++) document.dispatchEvent(new PointerEvent('pointermove', Object.assign({}, o, { clientX: r.left + 20 + i * 12, clientY: r.top + 20 - i * 30 }))); window.__tg = !!document.querySelector('.tl-ghost'); document.dispatchEvent(new PointerEvent('pointerup', o)); })()")
    check('③ 손가락(폰 · 아이패드)은 안 끌림 — 굴리기 그대로', W("window.__tg === false && !S.items.v1.when"))
    page.click('.tl-chips button[data-sp="scrap"]'); page.wait_for_timeout(800)
    drag(ctr(CARD('L1') + ' .vb-ct'), ctr('.tl-cal'))
    page.click(CARD('L1') + ' .vb-cbody', button='right'); page.wait_for_timeout(300)
    rows = W(TOP)
    check('③ 스크랩존 링크 카드 — 안 끌림 · 메뉴에 언제 볼지 없음 · 지우기 있음', W("!document.querySelector('.tl-ghost')") and '언제 볼지…' not in rows and rows[-1] == '지우기Delete', rows)
    esc_all()
    page.click('.tl-chips button[data-sp="video"]'); page.wait_for_timeout(800)

    # ④ 전체 보기 카드도 같은 메뉴
    page.click(CARD('v1') + ' .vb-cbody'); page.wait_for_timeout(800)
    page.click('#viewseg [data-view="all"]'); page.wait_for_timeout(700)
    page.click('#st-inner .vb-card[data-card="v1"] .vb-cbody', button='right'); page.wait_for_timeout(300)
    rows = W(TOP)
    check('④ 전체 보기 카드 — 언제 볼지… · 상태 · 지우기(Delete 귀띔은 타임라인만)', '언제 볼지…' in rows and any(r.startswith('상태') for r in rows) and rows[-1] == '지우기', rows)
    page.click('body > .menu > button[role=menuitem]:has-text("지우기")'); page.wait_for_timeout(600)
    check('④ 전체 보기에서 지우기 = 휴지통', W("!S.items.v1 && !!S.trash.v1") and W("!document.querySelector('#st-inner .vb-card[data-card=\"v1\"]')"))
    undo()
    page.click('#viewseg [data-view="tab"]'); page.wait_for_timeout(500)

    page.set_viewport_size({'width': 390, 'height': 844}); page.wait_for_timeout(500)
    W("Timeline.open(true)")   # 폰은 ☰ 차례 안에 타일 — 여기서는 바로 염
    page.wait_for_timeout(800)
    W(f"document.querySelector('{CARD('v2')}').dispatchEvent(new MouseEvent('contextmenu', {{ bubbles: true, cancelable: true, clientX: 200, clientY: 500 }}))"); page.wait_for_timeout(300)
    mr = W("(() => { const m = document.querySelector('body > .menu'); const r = m.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; })()")
    check('폰 — 카드 메뉴가 화면 안(언제 볼지 · 지우기)', mr[0] >= 0 and mr[1] <= 390 and mr[3] <= 844 and '언제 볼지…' in W(TOP), mr)
    esc_all()
    real = [e for e in errs if 'error' in e.lower()]
    check('콘솔 오류 없음', not real, real[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
