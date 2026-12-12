# v6.0.1 시험 — 타임라인 손보기(작가 12/12 21:11 답)
#   ① 6 ‘왼쪽 차례는 스크랩존으로 바뀌지만 타임라인은 영상존 그대로’ → 공간을 오가는 모든 길(칩 · 위 띠 · 뒤로 · 앞으로)에서 차례 · 타임라인이 같은 공간
#      (찾은 구멍: 타임라인끼리 뒤로 · 앞으로 오가면 다시 그리지 않았음) · 한 칸이 그리다 막혀도 타임라인은 그림 · 타임라인이 막히면 알림 글(옛 공간을 남기지 않음)
#   ② ‘비어 있는 둘째 줄(앞날)에 언제 볼지로 정한 영상을 그날 칸에 — 네’ → 앞날 칸 = 볼 날(썸네일 · 수 · 누르면 그날 볼 영상 목록 → 판의 그 자리)
#   ③ ‘위에 고정된 달력은 접는 게 가능하게’ → 접기 단추(머리 줄만 · 고른 날 글 · 새로고침해도 그대로)
#   ④ 타임라인에서 상자 ‘전부 ○○에’ — 판이 숨어 있어도 한 줄로 늘어놓지 않음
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
  const sun = d => { const x = new Date(d); x.setDate(x.getDate() - x.getDay()); return dk(x); };
  return { dk, day, at, sun, k: n => dk(day(n)) };
})();"""
SEED = r"""([Z]) => { const { at, k } = window.__T;
  const v = (vid, t, c, ex) => Object.assign({ kind: 'video', zone: Z, x: 24, y: 24, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: 'c', dur: '3:00', memo: '', createdAt: c }, ex || {});
  tx(null, put => {
    put('items', 'v1', v('aaaaaaaaaa1', '오늘 담은 영상', at(0, 5)));
    put('items', 'p2a', v('aaaaaaaaaa2', '모레 볼 영상 A', at(3, 10), { x: 344, when: k(2) }));
    put('items', 'p2b', v('aaaaaaaaaa3', '모레 볼 영상 B', at(4, 10), { x: 664, when: k(2) }));
    put('items', 'p5', v('aaaaaaaaaa5', '닷새 뒤 볼 영상', at(5, 10), { x: 24, y: 320, when: k(5) }));
    put('items', 'p20', v('aaaaaaaaa20', '스무날 뒤 볼 영상', at(6, 10), { x: 344, y: 320, when: k(20) }));
    put('items', 'pt', v('aaaaaaaaaat', '오늘 볼 영상', at(7, 10), { x: 664, y: 320, when: k(0) }));
    put('items', 'pp', v('aaaaaaaaaap', '지난 날짜 영상', at(8, 10), { x: 24, y: 620, when: k(-3) }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
SCRAP = r"""async () => { const { at, k } = window.__T;
  App.setSpace('scrap'); await new Promise(r => setTimeout(r, 500));
  const Z = Canvas.curZone().id;
  tx(null, put => {
    put('items', 'L1', { kind: 'link', zone: Z, x: 24, y: 24, w: 300, h: 220, z: 1, hidden: false, url: 'https://example.org/a', title: '스크랩 링크', desc: '', image: '', icon: '', memo: '', createdAt: at(0, 3) });
    put('items', 'SV', { kind: 'video', zone: Z, x: 344, y: 24, w: 300, h: 268, z: 1, hidden: false, vid: 'scrapscrap1', url: 'https://www.youtube.com/watch?v=scrapscrap1', title: '스크랩 볼 영상', channel: 'c', dur: '1:00', memo: '', createdAt: at(2, 9), when: k(3) });
  }, { quiet: true, raw: true });
  App.setSpace('video'); }"""
# 지금 보이는 카드가 모두 지금 공간의 것인지 + 차례가 지금 공간의 것인지
CHK = r"""(() => { const sp = M.space(); const ids = [...document.querySelectorAll('.tl-day .vb-card')].map(c => c.dataset.card);
  const bad = ids.filter(id => { const i = S.items[id]; if (!i) return sp !== 'video'; const h = i.tarae ? S.items[i.tarae] : i; return M.itemSpace(h) !== sp; });
  const toc = [...document.querySelectorAll('#toc [data-page]')].map(b => S.pages[b.dataset.page]).filter(Boolean);
  return { sp, n: ids.length, bad: bad.length, tocOk: toc.length > 0 && toc.every(p => M.pageSpace(p) === sp), sub: document.querySelector('.tl-sub').textContent }; })()"""

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1400, height=950, scale=1)
    W = page.evaluate; page.set_default_timeout(8000)
    toast = lambda: W("(document.getElementById('toast') || document.body).textContent")
    page.goto(URL); page.wait_for_timeout(1500); W(HELP)
    Z = W("Canvas.curZone().id"); W(SEED, [Z]); page.wait_for_timeout(600)
    page.evaluate(SCRAP); page.wait_for_timeout(1200)
    K = W("({ t: __T.k(0), d2: __T.k(2), d5: __T.k(5), d20: __T.k(20), dm3: __T.k(-3), d3: __T.k(3), sun20: __T.sun(__T.day(20)), sun0: __T.sun(__T.day(0)) })")
    page.click('#toc [data-tl]'); page.wait_for_timeout(900)

    # ② 앞날 칸 = 볼 날
    c2 = W(f"(() => {{ const c = document.querySelector('.tl-c[data-k=\"{K['d2']}\"]'); return c && {{ cls: c.className, dis: c.disabled, em: (c.querySelector('em') || {{}}).textContent || '', imgs: c.querySelectorAll('.tl-ct img').length, tip: c.title }}; }})()")
    check('② 모레(앞날) 칸 = 볼 날 — 누를 수 있음 · 썸네일 둘 · 수 2', c2 and 'plan' in c2['cls'] and 'fut' in c2['cls'] and not c2['dis'] and c2['em'] == '2' and c2['imgs'] == 2, c2)
    check('② 칸에 마우스 = 그날 볼 영상 제목', c2 and '볼 영상 2' in c2['tip'] and '모레 볼 영상 A' in c2['tip'], c2 and c2['tip'])
    c5 = W(f"(() => {{ const c = document.querySelector('.tl-c[data-k=\"{K['d5']}\"]'); return c && {{ cls: c.className, em: (c.querySelector('em') || {{}}).textContent || '', imgs: c.querySelectorAll('.tl-ct img').length }}; }})()")
    check('② 닷새 뒤 칸 = 볼 날 하나(수는 둘 이상만)', c5 and 'plan' in c5['cls'] and c5['em'] == '' and c5['imgs'] == 1, c5)
    check('② 오늘 칸은 그대로(오늘 볼 영상은 칸에 안 섞음)', W(f"!document.querySelector('.tl-c[data-k=\"{K['t']}\"]').classList.contains('plan')"))
    check('② 볼 날이 없는 앞날은 그대로 못 누름', W("[...document.querySelectorAll('.tl-c.fut:not(.plan)')].every(c => c.disabled)"))
    page.click(f'.tl-c[data-k="{K["d2"]}"]'); page.wait_for_timeout(500)
    menu = W("(() => { const m = document.querySelector('body > .menu'); return m && { head: (m.querySelector('.mh') || {}).textContent || '', rows: [...m.querySelectorAll('button[role=menuitem]')].map(b => b.textContent), th: m.querySelectorAll('img.tl-mth').length }; })()")
    check('② 볼 날 칸을 누르면 그날 볼 영상 목록(머리 · 줄 둘 · 썸네일)', menu and '볼 영상 2' in menu['head'] and len(menu['rows']) == 2 and any('모레 볼 영상 B' in r for r in menu['rows']) and menu['th'] == 2, menu)
    check('② 목록이 떠도 달력 · 목록은 그대로(굴러가지 않음)', W("Timeline.state.sel") == K['t'])
    page.click('body > .menu button[role=menuitem]:has-text("모레 볼 영상 B")'); page.wait_for_timeout(900)
    check('② 줄을 누르면 판의 그 위젯(골라짐)', W("UI.tl === false && Canvas.V.sel === 'p2b'"), W("[UI.tl, Canvas.V.sel]"))
    page.keyboard.press('Alt+ArrowLeft'); page.wait_for_timeout(800)
    check('② 뒤로 = 타임라인', W("UI.tl === true"))
    for _ in range(4):
        if W(f"!!document.querySelector('.tl-c[data-k=\"{K['d20']}\"]')"): break
        page.click('.tl-nav [data-w="1"]'); page.wait_for_timeout(200)
    check('② › 로 앞 주로 가면 스무날 뒤 볼 날도', W(f"(() => {{ const c = document.querySelector('.tl-c[data-k=\"{K['d20']}\"]'); return !!c && c.classList.contains('plan'); }})()"))
    page.click('.tl-nav .tl-today'); page.wait_for_timeout(900)
    W(f"(() => {{ const w = S.items.v1; tx(null, put => put('items', 'v1', Object.assign({{}}, w, {{ when: '{K['d5']}' }})), {{ quiet: true, raw: true }}); }})()"); page.wait_for_timeout(700)
    check('② 언제 볼지를 정하면 바로 그날 칸에(수 2)', W(f"(document.querySelector('.tl-c[data-k=\"{K['d5']}\"] em') || {{}}).textContent") == '2')
    W(f"(() => {{ const w = Object.assign({{}}, S.items.v1); delete w.when; tx(null, put => put('items', 'v1', w), {{ quiet: true, raw: true }}); }})()"); page.wait_for_timeout(700)
    check('② 날짜를 지우면 칸에서도 빠짐', W(f"!document.querySelector('.tl-c[data-k=\"{K['d5']}\"] em')"))
    page.click('.tl-chips button[data-sp="scrap"]'); page.wait_for_timeout(900)
    check('② 스크랩존 달력은 스크랩존 영상의 볼 날만', W(f"(() => {{ const a = document.querySelector('.tl-c[data-k=\"{K['d3']}\"]'), b = document.querySelector('.tl-c[data-k=\"{K['d2']}\"]'); return !!a && a.classList.contains('plan') && !!b && !b.classList.contains('plan'); }})()"))

    # ① 공간을 오가는 길마다 차례 · 타임라인이 같은 공간
    r = W(CHK); check('① 칩 스크랩존 — 카드 · 차례 · 머리 글이 스크랩존', r['sp'] == 'scrap' and r['n'] > 0 and r['bad'] == 0 and r['tocOk'] and r['sub'] == '스크랩존에 날마다 담은 것', r)
    page.click('#nav-back'); page.wait_for_timeout(800)
    r = W(CHK); check('① 뒤로(스크랩존 → 영상함 타임라인) — 카드 · 차례 다 영상함(전에는 옛 공간이 남았음)', r['sp'] == 'video' and r['bad'] == 0 and r['tocOk'] and r['sub'] == '영상함에 날마다 담은 것', r)
    page.click('#nav-fwd'); page.wait_for_timeout(800)
    r = W(CHK); check('① 앞으로 — 다시 스크랩존', r['sp'] == 'scrap' and r['bad'] == 0 and r['tocOk'], r)
    page.click('#tabsx .ttab[data-t="main"]'); page.wait_for_timeout(700)
    r = W(CHK); check('① 위 띠 영상함 — 영상함', r['sp'] == 'video' and r['bad'] == 0 and r['tocOk'], r)
    W("(() => { window.__pv = Preview.render; Preview.render = () => { throw new Error('시험 — 미리보기 칸이 막힘'); }; })()")
    page.click('.tl-chips button[data-sp="scrap"]'); page.wait_for_timeout(800)
    r = W(CHK); check('① 다른 칸이 그리다 막혀도 타임라인은 새 공간으로', r['sp'] == 'scrap' and r['n'] > 0 and r['bad'] == 0 and r['tocOk'], r)
    check('① 막힌 칸은 콘솔에 이름을 남김', any('그리다 막힘 — 미리보기 칸' in e for e in errs), [e for e in errs if '막힘' in e][:1])
    W("(() => { Preview.render = window.__pv; })()")
    W("(() => { window.__cd = Canvas.card; Canvas.card = () => { throw new Error('시험 — 카드가 막힘'); }; })()")
    page.click('.tl-chips button[data-sp="video"]'); page.wait_for_timeout(800)
    check('① 타임라인이 막히면 옛 공간의 카드를 남기지 않고 알림 글', W("!!document.querySelector('.tl-err') && !document.querySelector('.tl-day')") and '캡처' in W("document.querySelector('.tl-err').textContent"))
    W("(() => { Canvas.card = window.__cd; App.render(); })()"); page.wait_for_timeout(600)
    r = W(CHK); check('① 막힘이 풀리면 다음 그리기에서 다시', r['sp'] == 'video' and r['n'] > 0 and r['bad'] == 0 and not W("!!document.querySelector('.tl-err')"), r)

    # ③ 달력 접기
    h0 = W("document.querySelector('.tl-calw').offsetHeight")
    page.click('.tl-fold'); page.wait_for_timeout(450)
    f = W("(() => { const c = document.querySelector('.tl-cal'), b = document.querySelector('.tl-fold'); return { fold: UI.tlfold, cls: c.classList.contains('fold'), h: document.querySelector('.tl-calw').offsetHeight, exp: b.getAttribute('aria-expanded'), title: b.title, pick: document.querySelector('.tl-pick').textContent, wHidden: getComputedStyle(document.querySelector('.tl-w')).display === 'none', today: getComputedStyle(document.querySelector('.tl-today')).display !== 'none' }; })()")
    check('③ 접기 = 칸이 접히고 머리 줄만(고른 날 글 · 오늘 · 펼치기)', f['fold'] and f['cls'] and h0 > 80 and f['h'] < 4 and f['exp'] == 'false' and f['title'] == '달력 펼치기' and '12월' in f['pick'] and f['wHidden'] and f['today'], [h0, f])
    check('③ 접힌 머리 줄은 얇게(60px 아래)', W("document.querySelector('.tl-cal').offsetHeight") < 60, W("document.querySelector('.tl-cal').offsetHeight"))
    W("(() => { const h = document.getElementById('vbtl'), s = [...document.querySelectorAll('.tl-day')].pop(); h.scrollTop = h.scrollTop + s.getBoundingClientRect().top - h.getBoundingClientRect().top - 60; })()"); page.wait_for_timeout(500)
    lastk = W("[...document.querySelectorAll('.tl-day')].pop().dataset.k")
    check('③ 접힌 채로 굴려도 고른 날 글이 따라옴', W("Timeline.state.sel") == lastk and W("document.querySelector('.tl-pick').textContent") != f['pick'], [W("Timeline.state.sel"), lastk, W("document.querySelector('.tl-pick').textContent")])
    page.reload(); page.wait_for_timeout(1800); W(HELP)
    check('③ 새로고침해도 접힌 채', W("UI.tl === true && UI.tlfold === true && document.querySelector('.tl-cal').classList.contains('fold')"))
    page.click('.tl-fold'); page.wait_for_timeout(450)
    check('③ 펼치기 = 칸이 다시', W("UI.tlfold === false && document.querySelector('.tl-calw').offsetHeight > 80 && document.querySelector('.tl-fold').title === '달력 접기' && document.querySelector('.tl-pick').textContent === ''"))

    # ④ 타임라인에서 상자 ‘전부 ○○에’
    W("(() => { const now = Date.now(); tx(null, put => { ['b1', 'b2', 'b3'].forEach((id, i) => put('box', id, { id, vid: 'boxboxbox0' + i, kind: 'video', url: 'https://www.youtube.com/watch?v=boxboxbox0' + i, title: '상자 ' + i, channel: '', dur: '', at: now - i * 1000 })); }, { quiet: true, raw: true }); })()"); page.wait_for_timeout(500)
    W("Box.open(true)"); page.wait_for_timeout(400)
    page.click('#vbx [data-all]'); page.wait_for_timeout(900)
    xs = W("Object.values(S.items).filter(i => /^boxboxbox0/.test(i.vid || '')).map(i => i.x)")
    check('④ 타임라인에서 ‘전부 ○○에’ — 한 줄(세로)로만 늘어놓지 않음', len(xs) == 3 and len(set(xs)) > 1, xs)
    check('④ 그동안 타임라인은 그대로 · 오늘에 새로 놓인 카드', W("UI.tl === true") and W("document.querySelectorAll('.tl-day.today .vb-card').length") >= 4)

    page.set_viewport_size({'width': 390, 'height': 844}); page.wait_for_timeout(500)
    W("Box.open(false)"); page.wait_for_timeout(300)
    check('폰 — 접기 단추 · 달력이 화면 안', W("(() => { const b = document.querySelector('.tl-fold').getBoundingClientRect(), c = document.querySelector('.tl-calg').getBoundingClientRect(); return b.right <= innerWidth && b.width > 20 && c.right <= innerWidth + 1; })()"))
    real = [e for e in errs if 'error' in e.lower() and '시험 —' not in e and '그리다 막힘' not in e and '타임라인을 그리다' not in e]
    check('콘솔 오류 없음(시험으로 일부러 막은 것 빼고)', not real, real[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
