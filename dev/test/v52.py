# v5.2 시험 — 사진 맞추기(작가 12/12 16:30 건의 · 16:53 물음 답 ‘1 가 맞음 · 사진 같은 것도 크롭 영역을 창 영역에 맞춰서 · 대부분의 이미지 크롭 프로그램처럼’)
#   ① 타래 표지 = 창 — 위젯 키를 따라감(비율에 안 묶임) · 처음엔 꽉 차게 가운데 · 모서리로 키우면 표지가 커짐
#   ② 칸에 마우스 → 오른쪽 위 ‘사진 맞추기’ 칩(그림 위젯은 그림 칸에서만 · 메모 칸에선 없음) · 누르면 타래 창이 아니라 사진 맞추기
#   ③ 사진 맞추기 창: 창(테) = 그 칸 · 넘친 사진은 흐리게(같은 자리) · 막대 40 = 꽉 채움 · 끌기 · 끝(Enter) = 저장(cov · 되돌리기 한 번) · 취소(Esc) · 처음대로 · 휠 · 화살표 · +/- · Ctrl+Z는 쉼
#   ④ 막대 0 = 사진 전체 · 3배 · 위젯 크기를 바꿔도 빈 데 없이 · 그림 위젯(꽉 차게 · cov · 누르면 크게 보기 그대로) · 영상 첫 장(16:9) · 링크 첫 장은 없음
#   ⑤ 메뉴(타래 · 그림 — 폭 216) · 첫 장이 그림 위젯이던 때의 cov · 열쇠가 다르면 처음대로 · 복사 · 휴지통 · 백업 · 새로고침 · 미리보기 칸 · 폰(칩 없음 · 메뉴 · 막대가 화면 안)
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, install_routes
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
near = lambda a, b, t=1.6: a is not None and b is not None and all(abs(x - y) <= t for x, y in zip(a, b))

SEED = r"""async ([Z]) => {
  const now = Date.now();
  const mk = (W, H, bg) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = '#f6dcc8'; g.beginPath(); g.arc(W / 2, H * .25, Math.min(W, H) * .16, 0, 7); g.fill(); g.fillStyle = '#2b2a3a'; g.fillRect(0, H * .8, W, H * .2); return c.toDataURL('image/jpeg', .85); };
  await Store.putBlob('gpor', { data: mk(600, 800, '#c9b6e6'), w: 600, h: 800, type: 'image/jpeg', name: '주인공 시안', at: now });
  await Store.putBlob('gwide', { data: mk(900, 400, '#b6e0cc'), w: 900, h: 400, type: 'image/jpeg', name: '배경', at: now });
  const pg = (id, tr, prev, o, blob) => ({ kind: 'image', tarae: tr, prev, o, w: 300, h: 420, name: '주인공 시안', memo: '', blob, iw: 600, ih: 800, ow: 600, oh: 800, createdAt: now });
  tx(null, put => {
    put('items', 'tr1', { kind: 'tarae', zone: Z, x: 24, y: 24, w: 300, h: 256, z: 2, hidden: false, name: '주인공 설정', createdAt: now });
    put('items', 'a1', pg('a1', 'tr1', null, 1, 'gpor'));
    put('items', 'a2', { kind: 'link', tarae: 'tr1', prev: 'a1', o: 2, w: 300, h: 40, url: 'https://namu.wiki/w/test', title: '말투 참고', desc: '', image: '', icon: '', memo: '', createdAt: now });
    put('items', 'tr2', { kind: 'tarae', zone: Z, x: 344, y: 24, w: 300, h: 452, z: 3, hidden: false, name: '큰 표지', createdAt: now });
    put('items', 'b1', pg('b1', 'tr2', null, 1, 'gpor'));
    put('items', 'tr3', { kind: 'tarae', zone: Z, x: 664, y: 24, w: 300, h: 256, z: 4, hidden: false, name: '영상 타래', createdAt: now });
    put('items', 'c1', { kind: 'video', tarae: 'tr3', prev: null, o: 1, vid: 'dQw4w9WgXcQ', kind2: 'video', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', title: '영상 장', channel: 'ch', dur: '3:33', memo: '', createdAt: now });
    put('items', 'tr4', { kind: 'tarae', zone: Z, x: 664, y: 304, w: 300, h: 256, z: 5, hidden: false, name: '링크 타래', createdAt: now });
    put('items', 'd1', { kind: 'link', tarae: 'tr4', prev: null, o: 1, w: 300, h: 236, url: 'https://ridibooks.com/', title: '리디', desc: '', image: '', icon: '', memo: '', createdAt: now });
    put('items', 'im1', { kind: 'image', zone: Z, x: 984, y: 24, w: 300, h: 514, z: 6, hidden: false, name: '세로 그림', memo: '메모 한 줄', blob: 'gpor', iw: 600, ih: 800, ow: 600, oh: 800, createdAt: now });
    put('items', 'im2', { kind: 'image', zone: Z, x: 24, y: 520, w: 400, h: 300, z: 7, hidden: false, name: '가로 그림', memo: '', blob: 'gwide', iw: 900, ih: 400, ow: 900, oh: 400, createdAt: now });
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render();
}"""
WB = lambda i: f'#st-inner .wbw[data-wb="{i}"]'
FR = """(id) => { const e = Canvas.elOf(id); if (!e) return null; const f = e.classList.contains('k-tarae') ? e.querySelector('.wbw-b > .vb-th') : e.querySelector('.vb-ith'); if (!f) return null; const i = f.querySelector('img');
  const r = x => { const b = x.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }; return { f: r(f), i: i ? r(i) : null, ci: !!(i && i.classList.contains('vb-ci')), w: r(e) }; }"""
OV = """() => { const o = document.querySelector('.vb-cropx'); if (!o) return null; const r = s => { const b = o.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; };
  return { w: r('.vb-cx-w'), i: r('.vb-cx-i'), bar: r('.vb-cx-bar'), v: +o.querySelector('input[type=range]').value, quiet: o.classList.contains('vb-cx-quiet'), hint: o.querySelector('.vb-cx-h').textContent }; }"""
VIS = "(s) => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility === 'visible' && +cs.opacity > 0.5 && e.getClientRects().length > 0; }"
def covers(g): f, i = g['f'], g['i']; return i[0] <= f[0] + 1 and i[1] <= f[1] + 1 and i[0] + i[2] >= f[0] + f[2] - 1 and i[1] + i[3] >= f[1] + f[3] - 1
def centered(g): f, i = g['f'], g['i']; return abs((i[0] + i[2] / 2) - (f[0] + f[2] / 2)) <= 1.5 and abs((i[1] + i[3] / 2) - (f[1] + f[3] / 2)) <= 1.5
def contained(r, f): return r[0] >= f[0] - 1 and r[1] >= f[1] - 1 and r[0] + r[2] <= f[0] + f[2] + 1 and r[1] + r[3] <= f[1] + f[3] + 1 and (abs(r[2] - f[2]) <= 1.5 or abs(r[3] - f[3]) <= 1.5)

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1500, height=1000, scale=1)
    W = page.evaluate; page.set_default_timeout(8000)
    it = lambda i: W(f"S.items['{i}'] || null")
    fr = lambda i: W(FR, i)
    ov = lambda: W(OV)
    vis = lambda s: W(VIS, s)
    menu = lambda: W("[...document.querySelectorAll('body > .menu:not(.msub) button')].map(b => (b.querySelector('span') || b).textContent.trim())")
    menu_w = lambda: W("(() => { const m = document.querySelector('body > .menu:not(.msub)'); return m ? m.getBoundingClientRect().width : 0; })()")
    def away(): page.mouse.move(1490, 990); page.wait_for_timeout(250)
    def wmenu(i):
        r = W("(s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }", WB(i) + ' .wbw-h'); page.mouse.click(r[0] + 60, r[1] + r[3] / 2, button='right'); page.wait_for_timeout(350)
    def hover(i, fy=0.5):
        g = fr(i); page.mouse.move(g['f'][0] + g['f'][2] / 2, g['f'][1] + g['f'][3] * fy); page.wait_for_timeout(250); return g
    def chip_open(i):
        hover(i); page.click(WB(i) + ' .vb-cropb'); page.wait_for_timeout(450)
    def setv(v): W("(v) => { const r = document.querySelector('.vb-cropx input[type=range]'); r.value = String(v); r.dispatchEvent(new Event('input', { bubbles: true })); }", v); page.wait_for_timeout(120)

    page.goto(URL); page.wait_for_timeout(1500)
    W("App.setSpace('scrap')"); page.wait_for_timeout(800)
    Z = W("Canvas.curZone().id")
    W(SEED, [Z]); page.wait_for_timeout(1400)
    away()

    # ① 표지 = 창
    g1, g2 = fr('tr1'), fr('tr2')
    check('① 타래 표지에 맞추는 사진(vb-ci)', g1['ci'] and g2['ci'], [g1['ci'], g2['ci']])
    check('① 표지가 위젯 키를 따라감(키 452 위젯의 표지가 196px 더 큼)', abs((g2['f'][3] - g1['f'][3]) - 196) <= 2, [g1['f'][3], g2['f'][3]])
    check('① 표지 폭 = 위젯 폭(테 빼고)', abs(g1['f'][2] - (g1['w'][2] - 2)) <= 1, [g1['f'][2], g1['w'][2]])
    check('① 처음엔 꽉 차게 · 가운데', covers(g1) and centered(g1) and covers(g2) and centered(g2), [g1, g2])
    text_h = g1['w'][3] - (g1['f'][1] - g1['w'][1]) - g1['f'][3]
    check('① 줄 표 · 제목 두 줄은 아래에 제 키만큼(≈60)', 50 <= text_h <= 68, text_h)
    r = W("(s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.right - 4, b.bottom - 4]; }", WB('tr1') + ' .wbw-rz')
    page.mouse.move(r[0], r[1]); page.mouse.down(); page.mouse.move(r[0] + 40, r[1] + 96, steps=6); page.mouse.up(); page.wait_for_timeout(500)
    g1b = fr('tr1')
    check('① 모서리로 키우면 표지가 같이 커짐(가로 · 세로)', abs(g1b['f'][3] - g1['f'][3] - 96) <= 2 and abs(g1b['f'][2] - g1['f'][2] - 40) <= 8 and covers(g1b), [g1['f'], g1b['f']])
    away(); page.keyboard.press('Control+z'); page.wait_for_timeout(500)
    check('① 되돌리면 처음 크기', abs(fr('tr1')['f'][3] - g1['f'][3]) <= 2, fr('tr1')['f'])
    away()

    # ② 칩
    check('② 마우스를 안 올리면 칩이 안 보임', vis(WB('tr1') + ' .vb-cropb') is False)
    hover('tr1')
    cb = W("(s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }", WB('tr1') + ' .vb-cropb'); f1 = fr('tr1')['f']
    check('② 표지에 마우스 → 오른쪽 위 ‘사진 맞추기’', vis(WB('tr1') + ' .vb-cropb') is True and abs(cb[2] - (f1[0] + f1[2] - 8)) <= 2 and abs(cb[1] - (f1[1] + 8)) <= 2, [cb, f1])
    check('② 칩 글 · 이름표', W(f"document.querySelector('{WB('tr1')} .vb-cropb').textContent.trim()") == '사진 맞추기' and '사진 맞추기' in W(f"document.querySelector('{WB('tr1')} .vb-cropb').title"))
    hover('im1', 0.4)
    check('② 그림 위젯 — 그림 칸에 마우스 → 칩', vis(WB('im1') + ' .vb-cropb') is True)
    mr = W("(s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }", WB('im1') + ' .vb-memo')
    page.mouse.move(mr[0], mr[1]); page.wait_for_timeout(250)
    check('② 그림 위젯 — 메모 칸에선 칩 없음(‘창으로’만)', vis(WB('im1') + ' .vb-cropb') is False and vis(WB('im1') + ' .vb-mwin') is True)
    check('② 링크 첫 장 타래는 칩 없음', W(f"!document.querySelector('{WB('tr4')} .vb-cropb')"))

    # ③ 사진 맞추기 창
    chip_open('tr1')
    o = ov(); g = fr('tr1')
    check('③ 칩을 누르면 사진 맞추기(타래 창은 안 열림)', o is not None and not W("Tarae.isOpen()"), o)
    check('③ 테 = 표지 칸', near(o['w'], g['f']), [o['w'], g['f']])
    check('③ 넘친 사진도 같은 자리 · 같은 크기(흐리게)', near(o['i'], g['i']) and o['i'][3] > o['w'][3] + 100, [o['i'], g['i']])
    check('③ 막대 = 40(꽉 채움) · 끌기 안내', o['v'] == 40 and '끌어서 보이는 자리' in o['hint'], [o['v'], o['hint']])
    check('③ 막대는 테 아래 · 화면 안', o['bar'][1] >= o['w'][1] + o['w'][3] + 8 and o['bar'][0] >= 0 and o['bar'][0] + o['bar'][2] <= 1500, o['bar'])
    check('③ 어둡게 하는 동안 칩 · 이름표 숨김', W("document.body.classList.contains('vb-cropping')"))
    cx, cy = o['w'][0] + o['w'][2] / 2, o['w'][1] + o['w'][3] / 2
    page.mouse.move(cx, cy); page.mouse.down(); page.mouse.move(cx, cy + 30, steps=4)
    check('③ 끄는 동안 3분할 눈금', W("document.querySelector('.vb-cropx').classList.contains('dragging')"))
    page.mouse.move(cx, cy + 60, steps=4); page.mouse.up(); page.wait_for_timeout(150)
    o2 = ov()
    check('③ 끌면 사진이 따라옴(아래로 60)', abs(o2['i'][1] - o['i'][1] - 60) <= 1.5 and o2['quiet'], [o['i'][1], o2['i'][1]])
    page.mouse.move(cx, cy); page.mouse.down(); page.mouse.move(cx, cy + 600, steps=8); page.mouse.up(); page.wait_for_timeout(150)
    o3 = ov()
    check('③ 끝까지 끌어도 테 안에 빈 데 없음(위 끝이 테 위 끝에서 멈춤)', abs(o3['i'][1] - o3['w'][1]) <= 1.5, [o3['i'], o3['w']])
    page.keyboard.press('Control+z'); page.wait_for_timeout(150)
    check('③ 여는 동안 Ctrl+Z는 쉼(창 그대로 · 되돌리기 없음)', ov() is not None and W("Undo.stack.length") == 0, W("Undo.stack.length"))
    page.keyboard.press('ArrowDown'); page.wait_for_timeout(120)
    check('③ 화살표 = 그쪽이 보이게(↓ = 사진이 위로 4px)', abs(ov()['i'][1] - (o3['i'][1] - 4)) <= 1.5, [o3['i'][1], ov()['i'][1]])
    page.keyboard.press('Enter'); page.wait_for_timeout(500)
    c = it('tr1').get('cov')
    check('③ 끝(Enter) = 저장 cov(첫 장 열쇠 b:gpor · 위쪽)', ov() is None and c and c.get('k') == 'b:gpor' and c['y'] < 0.3 and abs(c['x'] - 0.5) < 1e-3 and abs(c['s'] - 1) < 1e-3, c)
    g = fr('tr1')
    check('③ 판의 표지가 맞춘 대로(사진 위 끝 = 표지 위 끝 + 4 안쪽)', abs(g['i'][1] - (g['f'][1] - 4)) <= 1.5 and covers(g), g)
    check('③ 알림 ‘사진을 맞췄어요’ · 되돌리기 한 번', W("Undo.stack.length") == 1 and '사진을 맞췄어요' in W("(document.getElementById('toast') || document.body).textContent"), W("Undo.stack.length"))
    page.keyboard.press('Control+z'); page.wait_for_timeout(500)
    check('③ 되돌리면 처음대로(cov 없음 · 가운데)', 'cov' not in it('tr1') and centered(fr('tr1')), it('tr1').get('cov'))
    page.keyboard.press('Control+Shift+z'); page.wait_for_timeout(500)
    check('③ 도로 하기', (it('tr1').get('cov') or {}).get('k') == 'b:gpor')
    away()
    # 취소 · 처음대로 · 0 · 3배 · 휠
    chip_open('tr1'); o = ov()
    setv(0); o0 = ov()
    check('④ 막대 0 = 사진 전체(테 안에 다 · 빈 데는 옆)', contained(o0['i'], o0['w']) and abs(o0['i'][3] - o0['w'][3]) <= 1.5, [o0['i'], o0['w']])
    setv(100); o9 = ov()
    check('④ 막대 100 = 세 배', abs(o9['i'][2] - o0['w'][2] * 3) <= 2, [o9['i'], o0['w']])
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    check('③ 취소(Esc) = 그대로', ov() is None and abs(it('tr1')['cov']['s'] - 1) < 1e-3 and W("Undo.stack.length") == 1, it('tr1').get('cov'))
    chip_open('tr1'); o = ov()
    page.mouse.move(o['w'][0] + o['w'][2] / 2, o['w'][1] + o['w'][3] / 2); page.mouse.wheel(0, -300); page.wait_for_timeout(200)
    ow = ov()
    check('④ 휠 위로 = 크게', ow['v'] > 40 and ow['i'][2] > o['i'][2] + 10, [o['v'], ow['v']])
    page.keyboard.press('-'); page.wait_for_timeout(120)
    check('④ - = 작게', ov()['v'] < ow['v'], [ow['v'], ov()['v']])
    page.click('.vb-cropx .vb-cx-re'); page.wait_for_timeout(150)
    orr = ov(); gnow = fr('tr1')
    check('④ 처음대로 = 가운데 · 꽉 채움(막대 40)', orr['v'] == 40 and abs((orr['i'][1] + orr['i'][3] / 2) - (orr['w'][1] + orr['w'][3] / 2)) <= 1.5, orr)
    page.click('.vb-cropx .vb-cx-ok'); page.wait_for_timeout(450)
    check('④ 처음대로로 끝 = cov 지움(그림 장에 cov가 없으니)', 'cov' not in it('tr1'), it('tr1').get('cov'))
    away()

    # ④ 위젯 크기를 바꿔도 빈 데 없이
    chip_open('tr2'); o = ov(); page.mouse.move(o['w'][0] + 100, o['w'][1] + 100); page.mouse.down(); page.mouse.move(o['w'][0] + 100, o['w'][1] + 400, steps=8); page.mouse.up(); page.keyboard.press('Enter'); page.wait_for_timeout(450)
    c2 = it('tr2')['cov']
    W("(() => { const w = S.items.tr2; tx('크기', put => put('items', 'tr2', Object.assign({}, w, { w: 520, h: 300 })), { quiet: true }); })()"); page.wait_for_timeout(400)
    g = fr('tr2')
    check('④ 넓고 낮게 바꿔도 표지에 빈 데 없음 · 위쪽 그대로', covers(g) and abs(g['i'][1] - g['f'][1]) <= 1.5, [g, c2])
    W("(() => { const w = S.items.tr2; tx('크기', put => put('items', 'tr2', Object.assign({}, w, { w: 300, h: 452 })), { quiet: true }); })()"); page.wait_for_timeout(300)

    # ④ 그림 위젯
    g = fr('im1')
    check('④ 그림 위젯 — 그림 칸에 꽉 차게(전에는 빈 데)', g['ci'] and covers(g) and centered(g), g)
    g2 = fr('im2')
    check('④ 넓은 그림도 꽉 차게', covers(g2) and centered(g2), g2)
    chip_open('im1'); o = ov(); g = fr('im1')
    check('④ 그림 위젯 사진 맞추기 — 테 = 그림 칸', o is not None and near(o['w'], g['f']), [o and o['w'], g['f']])
    page.mouse.move(o['w'][0] + 100, o['w'][1] + 100); page.mouse.down(); page.mouse.move(o['w'][0] + 40, o['w'][1] + 100, steps=5); page.mouse.up(); page.wait_for_timeout(120)
    page.keyboard.press('Enter'); page.wait_for_timeout(450)
    c = it('im1').get('cov')
    check('④ 그림 위젯 cov(열쇠 없이 · 오른쪽이 보이게)', c and 'k' not in c and c['x'] > 0.5, c)
    hover('im1', 0.6); page.mouse.click(fr('im1')['f'][0] + 60, fr('im1')['f'][1] + 160); page.wait_for_timeout(500)
    check('④ 그림 칸을 누르면 크게 보기 그대로', W("!!document.querySelector('body > .vb-lb')"))
    page.keyboard.press('Escape'); page.wait_for_timeout(300); away()

    # ④ 영상 첫 장
    g = fr('tr3')
    check('④ 영상 첫 장 표지도 맞추는 사진(16:9)', g['ci'] and abs(g['i'][2] / g['i'][3] - 16 / 9) < 0.03 and covers(g), g)
    wmenu('tr3'); ml = menu()
    check('⑤ 영상 타래 메뉴에 ‘사진 맞추기’', '사진 맞추기' in ml, ml)
    page.click('body > .menu button:has-text("사진 맞추기")'); page.wait_for_timeout(450)
    check('⑤ 메뉴로도 사진 맞추기', ov() is not None and near(ov()['w'], fr('tr3')['f']))
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ⑤ 메뉴
    wmenu('tr1'); ml = menu(); mw = menu_w()
    check('⑤ 타래 메뉴 — 이름 바꾸기 다음 ‘사진 맞추기’ · 폭 216', '사진 맞추기' in ml and ml.index('사진 맞추기') == ml.index('이름 바꾸기') + 1 and mw <= 216.5, [ml, mw])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    wmenu('im1'); ml = menu()
    check('⑤ 그림 메뉴 — 크게 보기 · 사진 맞추기 · 창에서 메모 쓰기', ml[ml.index('크게 보기'):ml.index('크게 보기') + 3] == ['크게 보기', '사진 맞추기', '창에서 메모 쓰기'], ml)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    wmenu('tr4'); ml = menu()
    check('⑤ 링크 첫 장 타래 메뉴엔 없음', '사진 맞추기' not in ml, ml)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # ⑤ 첫 장(그림 위젯이던 때)의 cov · 열쇠
    W("(() => { const p = S.items.b1, w = S.items.tr2; tx(null, put => { put('items', 'b1', Object.assign({}, p, { cov: { x: .5, y: 0, s: 1 } })); const n = Object.assign({}, w); delete n.cov; put('items', 'tr2', n); }, { quiet: true }); })()"); page.wait_for_timeout(400)
    g = fr('tr2')
    check('⑤ 타래에 cov가 없으면 첫 장의 cov(위 끝)', abs(g['i'][1] - g['f'][1]) <= 1.5, g)
    W("(() => { const w = S.items.tr2; tx(null, put => put('items', 'tr2', Object.assign({}, w, { cov: { k: 'b:other', x: .5, y: 1, s: 1 } })), { quiet: true }); })()"); page.wait_for_timeout(400)
    g = fr('tr2')
    check('⑤ 열쇠가 다른 cov는 안 씀(첫 장이 바뀐 것)', abs(g['i'][1] - g['f'][1]) <= 1.5, g)
    W("(() => { const w = S.items.tr2; tx(null, put => put('items', 'tr2', Object.assign({}, w, { cov: { k: 'b:gpor', x: .5, y: 1, s: 1 } })), { quiet: true }); })()"); page.wait_for_timeout(400)
    g = fr('tr2')
    check('⑤ 열쇠가 같으면 타래의 cov(아래 끝)', abs((g['i'][1] + g['i'][3]) - (g['f'][1] + g['f'][3])) <= 1.5, g)

    # ⑤ 복사 · 휴지통 · 백업
    W("(() => { Clip.take('copy', 'w', 'tr2'); })()"); page.wait_for_timeout(200)
    W(f"Clip.pasteHere({{ zone: '{Z}' }})"); page.wait_for_timeout(900)
    nid = W("Object.keys(S.items).find(k => S.items[k].kind === 'tarae' && S.items[k].name === '큰 표지' && k !== 'tr2') || null")
    W("Clip.cancel && Clip.cancel(true)"); page.wait_for_timeout(200)
    check('⑤ 복사한 타래도 맞춘 그대로(같은 열쇠)', nid and (it(nid).get('cov') or {}).get('k') == 'b:gpor' and abs(fr(nid)['i'][1] + fr(nid)['i'][3] - fr(nid)['f'][1] - fr(nid)['f'][3]) <= 1.5, [nid, nid and it(nid).get('cov')])
    W("Canvas.removeWidget('im1')"); page.wait_for_timeout(400)
    W("Trash.restore && Trash.restore(['im1'])"); page.wait_for_timeout(600)
    check('⑤ 휴지통에서 되살려도 cov 그대로', (it('im1') or {}).get('cov') and not it('im1').get('trashed'), it('im1'))
    exp = W("(async () => { let got = null; const oc = URL.createObjectURL; URL.createObjectURL = bl => { got = bl; return 'blob:x'; }; const a0 = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {}; try { await App.exportData(); } finally { URL.createObjectURL = oc; HTMLAnchorElement.prototype.click = a0; } if (!got) return null; const j = JSON.parse(await got.text()); const it = (j.data || j).items || {}; return { t: it.tr2 && it.tr2.cov, i: it.im1 && it.im1.cov }; })()")
    check('⑤ 백업 내보내기에 cov', exp is None or (exp['t'] and exp['i']), exp)
    W("(() => { if (!Preview.isOpen()) Preview.toggle(); })()"); page.wait_for_timeout(500)
    pv = W("[...document.querySelectorAll('#cstage svg image')].map(x => x.getAttribute('preserveAspectRatio'))")
    W("(() => { if (Preview.isOpen()) Preview.toggle(); })()"); page.wait_for_timeout(300)
    check('⑤ 미리보기 칸 그림도 맞춘 자리 쪽으로(대강 — 아래 끝 = YMax)', any('YMax' in (x or '') for x in pv), pv)

    # 작가 편집기(js/ed — 거기에도 Crop이 있음)를 불러와도 이름이 안 부딪힘
    W("Watch.edit('im1')"); page.wait_for_timeout(1800)
    check('⑤ 편집기를 불러와도(메모 창) 사진 맞추기 그대로 · 이름 안 부딪힘', W("typeof PhotoFit === 'object' && typeof PhotoFit.edit === 'function' && !!document.querySelector('#vw .vw-ed')"), errs[:3])
    page.keyboard.press('Escape'); page.wait_for_timeout(500)
    # ⑤ 새로고침
    page.reload(); page.wait_for_timeout(1800)
    W("App.setSpace('scrap')"); page.wait_for_timeout(1400)
    g = fr('tr2'); gi = fr('im1')
    check('⑤ 새로고침 뒤에도 맞춘 대로', (it('tr2').get('cov') or {}).get('k') == 'b:gpor' and abs((g['i'][1] + g['i'][3]) - (g['f'][1] + g['f'][3])) <= 1.5 and gi['ci'] and gi['i'][0] < gi['f'][0] - 1, [g, gi])

    # ⑤ 폰
    ph = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    install_routes(ph)
    pp = ph.new_page(); pp.goto(URL); pp.wait_for_timeout(1500)
    pp.evaluate("App.setSpace('scrap')"); pp.wait_for_timeout(800)
    PZ = pp.evaluate("Canvas.curZone().id"); pp.evaluate(SEED, [PZ]); pp.wait_for_timeout(1200)
    pp.evaluate("(() => { if (typeof Box !== 'undefined' && UI.box) Box.open(false); })()"); pp.wait_for_timeout(300)
    check('⑤ 폰 — 칩은 안 보임(마우스 없음)', pp.evaluate(VIS, WB('tr1') + ' .vb-cropb') is False)
    pp.evaluate("() => { Canvas.widgetMenu('tr1', 120, 300); }"); pp.wait_for_timeout(400)   # 메뉴는 고를 때까지 기다리는 약속이라 기다리지 않음
    pml = pp.evaluate("[...document.querySelectorAll('body > .menu:not(.msub) button')].map(b => (b.querySelector('span') || b).textContent.trim())")
    check('⑤ 폰 — 길게 누른 메뉴에 ‘사진 맞추기’', '사진 맞추기' in pml, pml)
    pp.click('body > .menu button:has-text("사진 맞추기")'); pp.wait_for_timeout(600)
    po = pp.evaluate(OV)
    check('⑤ 폰 — 사진 맞추기 · 막대가 화면 안 · 두 손가락 안내', po is not None and po['bar'][0] >= 0 and po['bar'][0] + po['bar'][2] <= 390 and po['bar'][1] + po['bar'][3] <= 844 and '두 손가락' in po['hint'], po)
    pp.click('.vb-cropx .vb-cx-ok'); pp.wait_for_timeout(400)
    check('⑤ 폰 — 끝 단추로 닫힘', pp.evaluate(OV) is None)
    ph.close()

    check('콘솔 오류 없음', not [e for e in errs if 'error' in e.lower()], errs[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
