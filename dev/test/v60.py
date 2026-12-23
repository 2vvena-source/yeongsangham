# v6.0 시험 — 공용 ‘타임라인’(작가 12/12 16:53 답 ‘날마다 매듭(가) + 상단에는 달력(나) — 2주씩 · 딱 2분할이 아니라 선택한 주를 기준으로 그다음 주까지’ · ‘⑤ 스크랩존 칩 — 링크 · 그림 · 파일 등도 날마다 따로’)
#   ① 차례 ‘공용’ 타일 → 차례는 그대로 · 오른쪽 판 자리에 타임라인 · 주소 ‘영상함 › 타임라인’ · 판 단추는 쉬고 상자 단추는 그대로
#   ② 달력 두 줄(고른 주 + 그다음 주) · 오늘이 든 주가 위 · 앞날은 못 누름 · 날 칸 = 썸네일 겹침 + 수(날 숫자와 안 겹침)
#   ③ 날마다 매듭 · 새것이 위 · 오늘 · 어제 · 카드(담은 시각 · 소분류 › 탭 · 상자) · 닫아 둔 것은 옅게 · 글 위젯은 안 나옴
#   ④ ‹ › 한 주씩 · 둘째 줄의 날을 누르면 그 주가 위 줄로 + 그날로 굴러감 · ‘오늘’ · 아래를 굴리면 달력도 그 주로 · 맨 위 = 오늘의 주
#   ⑤ 많으면 이어 그림(굴리면 더 · 안 그린 날을 누르면 거기까지 그림)
#   ⑥ 카드 → 판의 그 자리(뒤로 = 타임라인) · 닫아 둔 것 = 레이어 창 · 타래의 장 = 타래 창 · 상자 줄 = 상자(타임라인 그대로)
#   ⑦ 스크랩존 칩 — 날 안에서 링크 · 그림 · 파일 · 문서 · 유튜브가 따로(상자 줄은 영상함만) · 빈 때 안내
#   ⑧ 타임라인에서는: 붙여넣은 유튜브 링크는 상자로 · 복사해 둔 위젯은 안 붙음(알림) · 여러 개 고르기 · Delete 쉼 · 안내 ↔ 타임라인 · 새로고침해도 그대로 · 소분류 타일 · 위로 = 판
#   ⑨ 폰 — 옆으로 안 넘침 · 카드 두 줄 · 새로 담은 것은 바로 그날에
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, paste
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

# 날짜 도우미(브라우저 시간대 그대로) — at(n, h) = n일 전 h시(오늘이면 지금 바로 앞)
HELP = r"""window.__T = (() => {
  const p2 = n => String(n).padStart(2, '0');
  const dk = t => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const day = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
  const at = (n, h, m = 0) => { if (!n) return Date.now() - (h || 1) * 1000; const d = day(n); d.setHours(h, m, 0, 0); return +d; };
  const sun = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return dk(+d); };
  return { dk, day, at, sun };
})();"""
SEED = r"""([Z]) => { const { at } = window.__T;
  const P = Canvas.curPage().id;
  const v = (vid, t, c, ex) => Object.assign({ kind: 'video', zone: Z, x: 24, y: 24, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: '채널', dur: '12:34', memo: '', createdAt: c }, ex || {});
  tx(null, put => {
    put('tabs', 'tOld', { page: P, name: '옛것', order: 4096, createdAt: 1 }); put('zones', 'zOld', { tab: 'tOld', name: '기본', order: 1024, createdAt: 1 });
    put('items', 'v1', v('aaaaaaaaaa1', '오늘 영상 A', at(0, 10), { x: 24 }));
    put('items', 'v2', v('aaaaaaaaaa2', '오늘 영상 B', at(0, 5), { x: 344 }));
    put('box', 'bx1', { id: 'bx1', vid: 'boxboxboxb1', kind: 'video', url: 'https://www.youtube.com/watch?v=boxboxboxb1', title: '상자 영상', channel: '상자 채널', dur: '3:00', at: at(0, 2) });
    put('items', 'v3', v('aaaaaaaaaa3', '어제 영상', at(1, 20), { x: 664 }));
    put('items', 'vh', v('aaaaaaaaaah', '닫아 둔 영상', at(2, 9), { x: 24, y: 320, hidden: true }));
    put('items', 'v4', v('aaaaaaaaaa4', '사흘 전 영상', at(3, 14), { x: 984 }));
    put('items', 'tr1', { kind: 'tarae', zone: Z, x: 344, y: 320, w: 300, h: 256, z: 2, hidden: false, name: '이어 볼 것', createdAt: at(5, 9) });
    put('items', 'p1', Object.assign(v('aaaaaaaaap1', '타래 1장', at(5, 10)), { zone: undefined, tarae: 'tr1', prev: null, o: 1 }));
    put('items', 'p2', Object.assign(v('aaaaaaaaap2', '타래 2장', at(5, 11)), { zone: undefined, tarae: 'tr1', prev: 'p1', o: 2 }));
    put('items', 'v5', v('aaaaaaaaaa5', '아흐레 전 영상', at(9, 8), { zone: 'zOld' }));
    put('items', 'v6', v('aaaaaaaaaa6', '보름 전 영상', at(16, 19), { zone: 'zOld' }));
    put('items', 'v7', v('aaaaaaaaaa7', '달포 전 영상', at(40, 12), { zone: 'zOld' }));
    for (let i = 0; i < 130; i++) put('items', 'vb' + i, v(('bulk' + i + 'xxxxxxxxx').slice(0, 11), '옛 영상 ' + i, at(50 + (i % 70), 9 + (i % 9)), { zone: 'zOld', x: 24 + (i % 4) * 320, y: 24 + Math.floor(i / 4) * 290 }));
    put('items', 't1', { kind: 'text', zone: Z, x: 664, y: 320, w: 300, h: 160, z: 1, hidden: false, name: '글 위젯', createdAt: at(0, 3) });
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
SCRAP = r"""([Z]) => { const { at } = window.__T;
  tx(null, put => {
    put('items', 'L1', { kind: 'link', zone: Z, x: 24, y: 24, w: 300, h: 220, z: 1, hidden: false, url: 'https://example.com/a', title: '링크 하나', desc: '', image: '', icon: '', memo: '', createdAt: at(0, 8) });
    put('items', 'I1', { kind: 'image', zone: Z, x: 344, y: 24, w: 300, h: 240, z: 1, hidden: false, name: '그림 하나', memo: '', blob: 'blNone1', iw: 400, ih: 300, createdAt: at(0, 7) });
    put('items', 'S1', { kind: 'video', zone: Z, x: 664, y: 24, w: 300, h: 268, z: 1, hidden: false, vid: 'scrapscrap1', url: 'https://www.youtube.com/watch?v=scrapscrap1', title: '스크랩 유튜브', channel: 'c', dur: '1:00', memo: '', createdAt: at(0, 6) });
    put('items', 'F1', { kind: 'file', zone: Z, x: 24, y: 300, w: 300, h: 64, z: 1, hidden: false, name: '자료.pdf', size: 12345, type: 'application/pdf', ext: 'pdf', path: 'files/x1', url: 'https://example.com/f.pdf', state: 'ok', memo: '', createdAt: at(1, 9) });
    put('items', 'D1', { kind: 'doc', zone: Z, x: 344, y: 300, w: 300, h: 220, z: 1, hidden: false, name: '문서 하나', prev: '첫머리', chars: 3, createdAt: at(1, 10) });
    put('items', 'T2', { kind: 'text', zone: Z, x: 664, y: 320, w: 300, h: 160, z: 1, hidden: false, name: '스크랩 글', createdAt: at(0, 4) });
  }, { quiet: true, raw: true });
  App.render(); }"""

TL = '#vbtl'
with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1400, height=950, scale=1)
    W = page.evaluate; page.set_default_timeout(8000)
    st = lambda: W("Timeline.state")
    toast = lambda: W("(document.getElementById('toast') || document.body).textContent")
    page.goto(URL); page.wait_for_timeout(1500)
    W(HELP)
    Z = W("Canvas.curZone().id"); W(SEED, [Z]); page.wait_for_timeout(1200)
    T = W("(() => { const T = window.__T, k = n => T.dk(+T.day(n)); return { today: k(0), y1: k(1), d2: k(2), d3: k(3), d5: k(5), d9: k(9), d16: k(16), d40: k(40), d119: k(119), sun0: T.sun(Date.now()), sun16: T.sun(+T.day(16)), sun119: T.sun(+T.day(119)) }; })()")

    # ① 여는 곳
    check('① 차례 공용에 타임라인 타일(공용의 첫 타일 — v9.9부터 안내는 톱니로 · 휴지통 앞)', W("(() => { const a = [...document.querySelectorAll('#toc .tb')].map(x => x.dataset.guide != null ? 'g' : x.dataset.tl != null ? 'tl' : x.dataset.trash != null ? 'tr' : x.dataset.dict != null ? 'dx' : ''); const i = a.indexOf('tl'); return i > 0 && !a.includes('g') && a.slice(i + 1).filter(k => k !== 'dx')[0] === 'tr' && a[a.length - 1] === 'tr'; })()"))   # v9.8 사이에 사전 · 돌아보기 타일
    page.click('#toc [data-tl]'); page.wait_for_timeout(900)
    check('① 누르면 타임라인(UI.tl) — 판 자리에', W("UI.tl === true && !document.getElementById('vbtl').hidden && getComputedStyle(document.querySelector('#cstage > .canvas')).display === 'none'"))
    check('① 차례는 그대로 보이고 타임라인 타일이 켜짐 · 소분류 타일은 꺼짐', W("(() => { const on = [...document.querySelectorAll('#toc .tb.on')]; return on.length === 1 && on[0].dataset.tl != null && document.getElementById('toc').offsetWidth > 40; })()"))
    check('① 주소 ‘영상함 › 타임라인’', W("document.getElementById('psegs').textContent.replace(/\\s/g, '')") == '영상함›타임라인')
    check('① 판 단추(위젯 · 보기 · 레이어)는 쉬고 상자 단추는 그대로', W("(() => { const cs = x => getComputedStyle(document.getElementById(x)); return cs('wbadd').pointerEvents === 'none' && cs('layersbtn').pointerEvents === 'none' && cs('boxbtn').pointerEvents !== 'none' && +cs('boxbtn').opacity === 1; })()"))
    check('① 레이어 창 · 미리보기 칸은 안 보임', W("(() => { const l = document.getElementById('wbl'); return !l || getComputedStyle(l).display === 'none'; })()"))

    # ② 달력
    cal = W("(() => { const c = [...document.querySelectorAll('.tl-calg .tl-c')]; return { n: c.length, wd: document.querySelectorAll('.tl-calg .tl-wd').length, keys: c.map(x => x.dataset.k), today: c.filter(x => x.classList.contains('today')).map(x => x.dataset.k), sel: c.filter(x => x.classList.contains('sel')).map(x => x.dataset.k), fut: c.filter(x => x.classList.contains('fut')).every(x => x.disabled), futN: c.filter(x => x.classList.contains('fut')).length }; })()")
    check('② 달력 = 요일 7 + 날 14칸(두 줄)', cal['n'] == 14 and cal['wd'] == 7, cal)
    check('② 위 줄 = 오늘이 든 주(일요일부터) · 오늘 칸이 골라져 있음', st()['base'] == T['sun0'] and cal['keys'][0] == T['sun0'] and cal['today'] == [T['today']] and cal['sel'] == [T['today']], [st(), cal['keys'][:2]])
    check('② 둘째 줄 = 그다음 주 · 앞날은 못 누름', cal['keys'].index(T['today']) < 7 and cal['futN'] >= 7 and cal['fut'], cal['futN'])
    tc = W(f"(() => {{ const c = document.querySelector('.tl-c[data-k=\"{T['today']}\"]'), n = c.querySelector('.tl-cn').getBoundingClientRect(), im = [...c.querySelectorAll('.tl-ct img')].map(x => x.getBoundingClientRect()); return {{ imgs: im.length, em: (c.querySelector('em') || {{}}).textContent, clear: im.every(r => r.top >= n.bottom - 1 || r.left >= n.right), has: c.classList.contains('has') }}; }})()")
    check('② 오늘 칸 = 썸네일 겹침 셋 + 수 3 · 날 숫자와 안 겹침', tc['imgs'] == 3 and tc['em'] == '3' and tc['clear'] and tc['has'], tc)
    check('② 담은 것이 없는 지난날은 흐리게(못 누름)', W("[...document.querySelectorAll('.tl-calg .tl-c:not(.fut):not(.has)')].every(x => x.disabled)"))

    # ③ 날마다
    days = W("[...document.querySelectorAll('.tl-day')].slice(0, 6).map(s => ({ k: s.dataset.k, b: s.querySelector('.tl-dh b').textContent, t: (s.querySelector('.tl-dh .t') || {}).textContent || '', n: s.querySelector('.tl-dh .n').textContent, cards: [...s.querySelectorAll('.vb-card')].map(c => c.dataset.card) }))")
    check('③ 새 날이 위 — 오늘 · 어제 · 그 앞', [d['k'] for d in days[:4]] == [T['today'], T['y1'], T['d2'], T['d3']], [d['k'] for d in days])
    check('③ 오늘 · 어제 표', days[0]['t'] == '오늘' and days[1]['t'] == '어제' and days[2]['t'] == '', [d['t'] for d in days[:3]])
    check('③ 오늘 = 새것이 위(상자 줄 → B → A) · 글 위젯은 안 나옴', days[0]['cards'] == ['bx1', 'v2', 'v1'], days[0]['cards'])
    check('③ 날 머리 수 ‘영상 3 · 그중 상자에 1’', '영상 3' in days[0]['n'] and '상자에 1' in days[0]['n'], days[0]['n'])
    cv = W("(() => { const c = document.querySelector('.tl-day .vb-card[data-card=\"v1\"]'), bx = document.querySelector('.tl-day .vb-card[data-card=\"bx1\"]'); return { at: c.querySelector('.tl-at').textContent, cw: c.querySelector('.vb-cw span').textContent, bcw: bx.querySelector('.vb-cw span').textContent, th: !!c.querySelector('.vb-th img') }; })()")
    check('③ 카드 = 썸네일 · 담은 시각(시:분) · 소분류 › 탭', cv['th'] and len(cv['at']) == 5 and cv['at'][2] == ':' and cv['cw'] == '지금 볼 것 › 기본', cv)
    check('③ 상자 줄 카드의 알약은 ‘상자’', cv['bcw'] == '상자', cv['bcw'])
    check('③ 닫아 둔 것은 옅게(tl-off)', W("document.querySelector('.tl-day .vb-card[data-card=\"vh\"]').classList.contains('tl-off')"))
    check('③ 타래의 장도 그날에(타래 표 · 소분류 › 탭)', W("(() => { const c = document.querySelector('.tl-day .vb-card[data-card=\"p1\"]'); return !!c && c.querySelector('.vb-ctr').textContent.includes('이어 볼 것') && c.querySelector('.vb-cw span').textContent === '지금 볼 것 › 기본'; })()"))
    check('③ 매듭(날마다 하나) · 오늘 매듭은 색', W("document.querySelectorAll('.tl-day .tl-knot').length === document.querySelectorAll('.tl-day').length && getComputedStyle(document.querySelector('.tl-day.today .tl-knot')).backgroundColor !== getComputedStyle(document.querySelectorAll('.tl-day .tl-knot')[1]).backgroundColor"))

    # ④ 달력 다루기
    page.click('.tl-nav [data-w="-1"]'); page.wait_for_timeout(300)
    s1 = st(); keys = W("[...document.querySelectorAll('.tl-calg .tl-c')].map(x => x.dataset.k)")
    check('④ ‹ = 한 주 앞 — 위 줄 지난주 · 둘째 줄 이번 주', keys[7] == T['sun0'] and s1['base'] != T['sun0'], [s1, keys[0], keys[7]])
    row2 = W("(() => { const c = [...document.querySelectorAll('.tl-calg .tl-c')].slice(7).filter(x => x.classList.contains('has') && !x.classList.contains('today')); return c.length ? c[0].dataset.k : null; })()") or T['today']
    page.click(f'.tl-c[data-k="{row2}"]'); page.wait_for_timeout(1000)
    s2 = st(); keys2 = W("[...document.querySelectorAll('.tl-calg .tl-c')].map(x => x.dataset.k)")
    pos = W(f"(() => {{ const h = document.getElementById('vbtl'), s = document.querySelector('.tl-day[data-k=\"{row2}\"]'), c = document.querySelector('.tl-cal'); return Math.round(s.getBoundingClientRect().top - c.getBoundingClientRect().bottom); }})()")
    check('④ 둘째 줄의 날을 누르면 그 주가 위 줄로(딱 반 나눔 아님) · 고른 날 표', s2['base'] == T['sun0'] and keys2[0] == T['sun0'] and s2['sel'] == row2 and W(f"document.querySelector('.tl-c[data-k=\"{row2}\"]').classList.contains('sel')"), [s2, row2])
    check('④ 아래 목록이 그날로 굴러감(달력 바로 밑)', (row2 == T['today'] and W("document.getElementById('vbtl').scrollTop") < 8) or (-4 <= pos <= 40), pos)
    page.click('.tl-nav [data-w="1"]'); page.wait_for_timeout(300)
    check('④ › = 한 주 뒤', st()['base'] != T['sun0'] and W("document.querySelector('.tl-calg .tl-c').dataset.k") > T['sun0'])
    page.click('.tl-nav .tl-today'); page.wait_for_timeout(1100)
    check('④ ‘오늘’ = 오늘이 든 주 · 맨 위로', st()['base'] == T['sun0'] and st()['sel'] == T['today'] and W("document.getElementById('vbtl').scrollTop") < 8, [st(), W("document.getElementById('vbtl').scrollTop")])
    check('④ 맨 위 · 오늘이면 ‘오늘’ 단추는 쉼', W("document.querySelector('.tl-nav .tl-today').disabled"))
    page.wait_for_timeout(500)
    W(f"(() => {{ const h = document.getElementById('vbtl'), s = document.querySelector('.tl-day[data-k=\"{T['d16']}\"]'), c = document.querySelector('.tl-cal'); const stuck = (parseFloat(getComputedStyle(c).top) || 0) + c.offsetHeight; h.scrollTop = h.scrollTop + s.getBoundingClientRect().top - h.getBoundingClientRect().top - stuck + 2; }})()")
    page.wait_for_timeout(500)
    check('④ 아래를 굴려 보름 전 날을 읽으면 달력도 그 주가 위 줄', st()['base'] == T['sun16'] and st()['sel'] == T['d16'], [st(), T['sun16']])
    check('④ 그때 ‘오늘’ 단추가 살아남', not W("document.querySelector('.tl-nav .tl-today').disabled"))
    W("document.getElementById('vbtl').scrollTop = 0"); page.wait_for_timeout(500)
    check('④ 맨 위로 돌아오면 오늘의 주', st()['base'] == T['sun0'] and st()['sel'] == T['today'], st())

    # ⑤ 많으면 이어 그림
    s5 = st()
    check('⑤ 처음엔 다 안 그림(이어 그림)', s5['shown'] < s5['days'] and s5['days'] >= 75 and W("!document.querySelector('.tl-more').hidden"), s5)
    for _ in range(14):
        W("(() => { const h = document.getElementById('vbtl'); h.scrollTop = h.scrollHeight; })()"); page.wait_for_timeout(250)
        if st()['shown'] >= st()['days']: break
    check('⑤ 끝까지 굴리면 다 그림', st()['shown'] == st()['days'] and W("document.querySelector('.tl-more').hidden"), st())
    page.click('#toc [data-tl]'); page.wait_for_timeout(1300)
    check('⑤ 열려 있을 때 타일을 또 누르면 오늘로 · 맨 위로', st()['base'] == T['sun0'] and st()['sel'] == T['today'] and W("document.getElementById('vbtl').scrollTop") < 8, [st(), W("document.getElementById('vbtl').scrollTop")])
    W("Timeline.open(false)"); page.wait_for_timeout(300); W("Timeline.open(true)"); page.wait_for_timeout(700)
    check('⑤ 다시 열면 오늘부터 · 조금만', st()['shown'] < st()['days'] and st()['base'] == T['sun0'], st())
    for _ in range(25):
        if W(f"!!document.querySelector('.tl-c[data-k=\"{T['d119']}\"]')"): break
        page.click('.tl-nav [data-w="-1"]'); page.wait_for_timeout(120)
    page.click(f'.tl-c[data-k="{T["d119"]}"]'); page.wait_for_timeout(1200)
    check('⑤ 안 그린 먼 날을 누르면 거기까지 그리고 그날로', W(f"!!document.querySelector('.tl-day[data-k=\"{T['d119']}\"]')") and st()['sel'] == T['d119'] and st()['base'] == T['sun119'] and W(f"(() => {{ const s = document.querySelector('.tl-day[data-k=\"{T['d119']}\"]').getBoundingClientRect(), h = document.getElementById('vbtl').getBoundingClientRect(); return s.top < h.bottom && s.bottom > h.top; }})()"), st())
    page.click('.tl-nav .tl-today'); page.wait_for_timeout(1100)

    # ⑥ 카드 → 그 자리
    page.click('.tl-day .vb-card[data-card="v3"] .vb-cbody'); page.wait_for_timeout(900)
    check('⑥ 카드 글 쪽을 누르면 판의 그 자리(타임라인 닫힘 · 그 위젯이 골라짐)', W("UI.tl === false && Canvas.V.sel === 'v3' && !!document.querySelector('#st-inner .wbw[data-wb=\"v3\"]')") and '타임라인' not in W("document.getElementById('psegs').textContent"), W("[UI.tl, Canvas.V.sel]"))
    page.keyboard.press('Alt+ArrowLeft'); page.wait_for_timeout(800)
    check('⑥ 뒤로(Alt+←) = 타임라인', W("UI.tl === true && !document.getElementById('vbtl').hidden"))
    page.keyboard.press('Alt+ArrowRight'); page.wait_for_timeout(800)
    check('⑥ 앞으로 = 다시 판', W("UI.tl === false"))
    page.click('#toc [data-tl]'); page.wait_for_timeout(700)
    page.click('.tl-day .vb-card[data-card="v6"] .vb-cbody'); page.wait_for_timeout(900)
    check('⑥ 다른 탭의 것도 그 탭으로(옛것)', W("UI.tl === false && UI.tab === 'tOld' && Canvas.V.sel === 'v6'"), W("[UI.tab, Canvas.V.sel]"))
    page.click('#toc [data-tl]'); page.wait_for_timeout(700)
    page.click('.tl-day .vb-card[data-card="vh"] .vb-cbody'); page.wait_for_timeout(900)
    check('⑥ 닫아 둔 것 = 레이어 창의 그 줄 + 알림', W("UI.tl === false && UI.layers === true") and '닫아 둔 위젯' in toast(), toast()[:60])
    W("Layers.open(false)"); page.click('#toc [data-tl]'); page.wait_for_timeout(700)
    page.click('.tl-day .vb-card[data-card="p2"] .vb-cbody'); page.wait_for_timeout(1200)
    check('⑥ 타래의 장 = 타래 창의 그 장', W("UI.tl === false && Tarae.isOpen('tr1')"))
    page.keyboard.press('Escape'); page.wait_for_timeout(500)
    page.click('#toc [data-tl]'); page.wait_for_timeout(700)
    page.click('.tl-day .vb-card[data-card="bx1"] .vb-cbody'); page.wait_for_timeout(900)
    check('⑥ 상자 줄 = 상자가 열리고 타임라인은 그대로', W("UI.box === true && UI.tl === true && document.getElementById('cstage').classList.contains('vbx-on')"))
    check('⑥ 상자를 열면 타임라인이 상자 옆으로 비킴', W("(() => { const a = document.getElementById('vbtl').getBoundingClientRect(), x = document.getElementById('vbx').getBoundingClientRect(); return a.right <= x.left + 2; })()"))
    W("Box.open(false)"); page.wait_for_timeout(400)

    # ⑦ 스크랩존 칩
    page.click('.tl-chips button[data-sp="scrap"]'); page.wait_for_timeout(900)
    check('⑦ 스크랩존 칩 = 공간이 바뀌고 타임라인은 그대로 · 칩 켜짐', W("M.space() === 'scrap' && UI.tl === true && document.querySelector('.tl-chips button[data-sp=\"scrap\"]').classList.contains('on')"))
    check('⑦ 비었으면 안내 글', W("!document.querySelector('.tl-empty').hidden && document.querySelector('.tl-empty').textContent.includes('링크')") and W("document.querySelectorAll('.tl-day').length") == 0)
    check('⑦ 주소 ‘스크랩존 › 타임라인’', W("document.getElementById('psegs').textContent.replace(/\\s/g, '')") == '스크랩존›타임라인')
    SZ = W("(() => { const z = Object.values(S.zones).find(z => { const t = S.tabs[z.tab], p = t && S.pages[t.page]; return p && M.pageSpace(p) === 'scrap'; }); return z ? z.id : null; })()")
    check('⑦ (스크랩존 기본 구역이 있음)', bool(SZ), SZ)
    W(SCRAP, [SZ]); page.wait_for_timeout(900)
    sd = W("[...document.querySelectorAll('.tl-day')].map(s => ({ k: s.dataset.k, n: s.querySelector('.tl-dh .n').textContent, kinds: [...s.querySelectorAll('.tl-kind')].map(k => [k.dataset.kind, k.querySelector('.tl-kl').textContent, [...k.querySelectorAll('.vb-card')].map(c => c.dataset.card)]) }))")
    check('⑦ 새로 담은 것이 바로 그날에(다시 그림)', len(sd) == 2 and sd[0]['k'] == T['today'] and sd[1]['k'] == T['y1'], [d['k'] for d in sd])
    check('⑦ 오늘 = 링크 · 그림 · 유튜브가 종류별로 따로(그 차례)', [k[0] for k in sd[0]['kinds']] == ['link', 'image', 'video'] and sd[0]['kinds'][0][1] == '링크 1' and sd[0]['kinds'][2][2] == ['S1'], sd[0]['kinds'])
    check('⑦ 어제 = 파일 · 문서 · 글 위젯은 안 나옴', [k[0] for k in sd[1]['kinds']] == ['file', 'doc'] and not W("!!document.querySelector('.tl-day .vb-card[data-card=\"T2\"]')"), sd[1]['kinds'])
    check('⑦ 날 머리 수 ‘링크 1 · 그림 1 · 유튜브 1’', sd[0]['n'].replace('· ', '', 1).strip() == '링크 1 · 그림 1 · 유튜브 1', sd[0]['n'])
    check('⑦ 상자 줄은 스크랩존 타임라인에 없음', not W("!!document.querySelector('.tl-day .vb-card[data-card=\"bx1\"]')"))
    check('⑦ 카드 알약 = 스크랩존 소분류 › 탭', W("document.querySelector('.tl-day .vb-card[data-card=\"L1\"] .vb-cw span').textContent.includes('›')"))
    page.click('.tl-chips button[data-sp="video"]'); page.wait_for_timeout(800)
    check('⑦ 영상함 칩으로 돌아오면 오늘부터', W("M.space() === 'video' && UI.tl === true") and st()['base'] == T['sun0'] and W("document.querySelectorAll('.tl-day .vb-card[data-card=\"v1\"]').length") == 1)

    # ⑧ 타임라인에서 쉬는 것 · 오가기
    n0 = W("Object.keys(S.items).length"); b0 = W("Object.keys(S.box).length")
    paste(page, 'https://www.youtube.com/watch?v=newnewnew01'); page.wait_for_timeout(900)
    check('⑧ 붙여넣은 유튜브 링크는 판이 아니라 상자로', W("Object.keys(S.items).length") == n0 and W("Object.keys(S.box).length") == b0 + 1, [W("Object.keys(S.items).length") - n0, W("Object.keys(S.box).length") - b0])
    check('⑧ 그 상자 줄이 바로 오늘에', W("(() => { const s = document.querySelector('.tl-day.today'); return !!s && s.querySelectorAll('.vb-card[data-box]').length === 2; })()"))
    W("Box.open(false)")
    page.click('#toc [data-page]'); page.wait_for_timeout(700)
    page.click('#st-inner .wbw[data-wb="v1"] .wbw-h', position={'x': 90, 'y': 14}); page.wait_for_timeout(200)
    page.keyboard.press('Control+c'); page.wait_for_timeout(300)
    has_clip = W("!!(typeof Clip !== 'undefined' && Clip.get && Clip.get())")
    page.click('#toc [data-tl]'); page.wait_for_timeout(700)
    n1 = W("Object.keys(S.items).length")
    page.keyboard.press('Control+v'); page.wait_for_timeout(600)
    check('⑧ 복사해 둔 위젯은 타임라인에 안 붙음 — 알림', has_clip and W("Object.keys(S.items).length") == n1 and '타임라인에는 붙일 수 없어요' in toast(), [has_clip, toast()[:50]])
    check('⑧ 클립 막대의 ‘여기에 붙여넣기’도 쉼', W("(() => { const b = document.querySelector('[data-a=\"paste\"]'); return !b || b.disabled; })()"))
    W("Clip.cancel && Clip.cancel(true)")
    W("Pick.start('v1')"); page.wait_for_timeout(400)
    check('⑧ 여러 개 고르기는 안 됨(알림)', not W("Pick.on") and '타임라인에는 고를 것이 없어요' in toast(), toast()[:50])
    W("Canvas.V.sel = 'v2'"); page.keyboard.press('Delete'); page.wait_for_timeout(400)
    check('⑧ Delete는 쉼(지우지 않음)', W("!!S.items.v2"))
    W("Canvas.V.sel = null")
    page.click('#gear'); page.wait_for_timeout(250); page.click("body > .menu button:has-text('안내 —')"); page.wait_for_timeout(600)
    check('⑧ 안내(v9.9부터 톱니 › 안내)를 열면 타임라인 타일은 꺼짐 · 차례에 안내 타일은 없음', W("UI.guide === true && !document.querySelector('#toc [data-guide]') && !document.querySelector('#toc [data-tl]').classList.contains('on')"))
    page.click('#tabsx .ttab[data-t="main"]'); page.wait_for_timeout(700)
    check('⑧ 안내에서 위 띠 ‘영상함’ = 안내 닫고 보던 타임라인으로', W("UI.guide === false && UI.tl === true && !document.getElementById('vbtl').hidden && document.getElementById('guide').hidden"))
    page.click('#gear'); page.wait_for_timeout(250); page.click("body > .menu button:has-text('안내 —')"); page.wait_for_timeout(500); W("Timeline.open(true)"); page.wait_for_timeout(700)
    check('⑧ 안내 중에 타임라인을 열면(뒤로 · 앞으로 등) 안내가 닫힘', W("UI.guide === false && UI.tl === true && !document.getElementById('vbtl').hidden && document.getElementById('guide').hidden"))
    page.reload(); page.wait_for_timeout(1800); W(HELP)
    check('⑧ 새로고침해도 타임라인 그대로', W("UI.tl === true && !document.getElementById('vbtl').hidden && document.querySelectorAll('.tl-day').length > 3"))
    page.click('#nav-up'); page.wait_for_timeout(700)
    check('⑧ 위로(소분류 첫 탭) = 판으로', W("UI.tl === false && getComputedStyle(document.querySelector('#cstage > .canvas')).display !== 'none'"))
    page.click('#toc [data-tl]'); page.wait_for_timeout(600)
    page.click('#toc [data-page]'); page.wait_for_timeout(700)
    check('⑧ 소분류 타일 = 판으로 · 판 단추가 살아남', W("UI.tl === false && getComputedStyle(document.getElementById('wbadd')).pointerEvents !== 'none'"))

    # ⑨ 폰
    page.set_viewport_size({'width': 390, 'height': 844}); page.wait_for_timeout(500)
    W("Timeline.open(true)"); page.wait_for_timeout(900)
    ph = W("(() => { const h = document.getElementById('vbtl'), g = document.querySelector('.tl-day .tl-grid'), cs = [...g.querySelectorAll('.vb-card')].slice(0, 2).map(c => c.getBoundingClientRect()); const cal = document.querySelector('.tl-calg').getBoundingClientRect(); return { over: h.scrollWidth - h.clientWidth, row: cs.length === 2 && Math.abs(cs[0].top - cs[1].top) < 2, calIn: cal.right <= window.innerWidth + 1 && cal.left >= -1, cellH: document.querySelector('.tl-c').offsetHeight }; })()")
    check('⑨ 폰 — 옆으로 안 넘침 · 달력이 화면 안', ph['over'] <= 1 and ph['calIn'], ph)
    check('⑨ 폰 — 카드 한 줄에 둘', ph['row'], ph)
    check('콘솔 오류 없음', not [e for e in errs if 'error' in e.lower()], errs[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
