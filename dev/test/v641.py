# v6.4.1 시험 — 보드 구역 끄기 · 켜기 움직임 · 미리보기 칸의 보드 그림(작가 12/13 22:12 ‘다음 것까지 함께 — 몰아서 검수’)
#   ① 이어보기 · 보드 — 구역 눈으로 끄기 = 띠가 이름표 높이로 줄어듦(움직임 · 카드 옅어짐) · 다시 켜기 = 접힌 띠에서 늘어남(전에는 확 펴지고 옅어짐만) · 끝나도 높이가 튀지 않음
#   ② 미리보기 칸 — 보드인 소분류는 보드 모양(줄 칸이 그림 폭을 채움 · 카드마다 제자리 · 그룹 카드 = 그 색으로 옅게 · 구역 사이 옅은 줄) · 작업대로 돌아가면 작업대 그림
#   ③ 아직 안 그린 탭(탭 보기)은 그 소분류의 줄 수로 어림 · ④ 꺼 둔 구역은 이어보기 그림에서 카드 없이 접힌 띠 · ⑤ 카드를 끌어 옮기면 그림도 그 자리
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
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
    put('items', 'x1', v('x1', 'Z3', 24, 40)); put('items', 'x2', v('x2', 'Z3', 344, 40)); put('items', 'x3', v('x3', 'Z3', 664, 40)); put('items', 'x4', v('x4', 'Z3', 24, 340));
  }, { quiet: true, raw: true });
  UI.pv = true; saveUI(); Undo.stack.length = 0; App.render(); return Z.id; }"""
REC = r"""([zid, ms]) => new Promise(res => { const out = [], t0 = performance.now();
  const step = () => { const b = document.querySelector(`#st-inner .secband[data-sec="${zid}"]`), t = Math.round(performance.now() - t0);
    if (b) out.push({ t, h: b.offsetHeight, sh: b.style.height, anim: b.classList.contains('wbz-anim'), off: b.classList.contains('wbz-off') });
    if (t < ms) requestAnimationFrame(step); else res(out); };
  requestAnimationFrame(step); })"""
# 미리보기 칸 그림 하나(탭 id) — 카드 칸(rect.w) · 그룹(rect.w.bg) · 그림 자리(rect.d) · 구역 사이 줄(line.zb) · 작업대 그룹 상자(rect.f)
PV = r"""(tid) => { const s = document.querySelector(`.wbpv [data-pt="${tid}"] svg`); if (!s) return null;
  const rs = [...s.querySelectorAll('rect.w')]; return { cards: rs.length, groups: s.querySelectorAll('rect.w.bg').length, frames: s.querySelectorAll('rect.f').length, zb: s.querySelectorAll('line.zb').length, d: s.querySelectorAll('rect.d').length,
    xs: [...new Set(rs.map(r => (+r.getAttribute('x')).toFixed(1)))].sort((a, b) => a - b), ws: [...new Set(rs.map(r => (+r.getAttribute('width')).toFixed(1)))], pos: rs.map(r => [+(+r.getAttribute('x')).toFixed(1), +(+r.getAttribute('y')).toFixed(1)]) }; }"""

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1280, height=1000, scale=1)
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    Z1 = W(SEED); page.wait_for_timeout(700)
    W("Box.open(false)"); W("Canvas.setView('tab')"); page.wait_for_timeout(700)
    T1 = W("Canvas.curTab(Canvas.curPage()).id")
    desk = W(PV, T1)
    check('준비 — 미리보기 칸 열림 · 작업대 그림(그룹 상자 = 점선 rect.f)', W("Preview.isOpen()") and desk and desk['frames'] == 1 and desk['groups'] == 0, desk)
    page.click('#formbtn'); page.wait_for_timeout(1200)
    W("App.render()"); page.wait_for_timeout(400)
    n = W(f"Board.lastOf('{Z1}').n")
    # ③ 아직 안 그린 탭(탭 보기) — 그 소분류의 줄 수로 어림
    t2 = W(PV, 'T2')
    check('③ 탭 보기 · 안 그린 탭(둘째 탭) — 보드 그림 · 같은 줄 수로 어림(카드 넷)', t2 and t2['cards'] == 4 and len(t2['xs']) == min(n, 4) and W("!Board.lastOf('Z3')"), [t2, n])
    W("Canvas.setView('stream')"); page.wait_for_timeout(900)
    W("App.render()"); page.wait_for_timeout(400)
    pv = W(PV, T1)
    check('② 보드 그림 — 카드 다섯(영상 넷 · 그룹 하나) · 그룹은 색 칠한 카드(rect.w.bg) · 작업대 상자 점선 없음', pv['cards'] == 6 and pv['groups'] == 1 and pv['frames'] == 0, pv)
    check('② 줄 칸이 그림 폭을 채움 — 줄 수 = 판의 줄 수 · 칸 폭 하나', len(pv['xs']) == n and len(pv['ws']) == 1 and abs(float(pv['xs'][0]) - 4) < 0.2, [n, pv['xs'], pv['ws']])
    check('② 구역 사이 옅은 줄 하나 · 영상 카드는 그림 자리(rect.d)', pv['zb'] == 1 and pv['d'] == 5, pv)
    lay = W(f"Board.lastOf('{Z1}').cards.map(c => [c.id, c.c, c.r])")
    check('② 카드 자리 = 판이 마지막으로 셈한 자리(Board.lastOf)', len(lay) == 4 and all(isinstance(c[1], int) for c in lay), lay)


    # ① 구역 끄기 · 켜기 움직임
    W("document.getElementById('st-canvas').scrollTop = 0"); page.wait_for_timeout(200)
    h0 = W(f"document.querySelector('#st-inner .secband[data-sec=\"{Z1}\"]').offsetHeight")
    W("([z, ms]) => { window.__rec = (" + REC + ")([z, ms]); }", [Z1, 800])
    W(f"Canvas.toggleZone('{Z1}'); 0")
    off = W("window.__rec"); page.wait_for_timeout(400)
    mids = [r['h'] for r in off if r['anim']]
    check('① 끄기 — 띠가 움직이며 줄어듦(사이 높이가 있음) · 끝은 접힌 띠 40', len(mids) >= 3 and any(40 < m < h0 - 20 for m in mids) and off[-1]['off'] and off[-1]['h'] == 40, [h0, mids[:6], off[-1]])
    W("([z, ms]) => { window.__rec = (" + REC + ")([z, ms]); }", [Z1, 900])
    W(f"Canvas.toggleZone('{Z1}'); 0")
    on = W("window.__rec"); page.wait_for_timeout(500)
    grow = [r for r in on if r['anim']]
    check('① 켜기 — 접힌 띠에서 늘어남(움직이는 동안 높이를 붙들고 · 사이 높이가 있음 — 전에는 확 펴짐)', len(grow) >= 3 and all(r['sh'] for r in grow) and any(60 < r['h'] < h0 - 40 for r in grow), [r['h'] for r in grow][:8])
    hend = W(f"document.querySelector('#st-inner .secband[data-sec=\"{Z1}\"]').offsetHeight")
    check('① 켜기 끝 — 늘어난 높이 그대로(움직임이 끝나도 튀지 않음 · 처음 높이)', abs(max(r['h'] for r in grow) - hend) <= 2 and abs(hend - h0) <= 2 and not on[-1]['anim'], [max(r['h'] for r in grow), hend, h0])

    # ④ 꺼 둔 구역은 그림에서 접힌 띠
    W(f"Canvas.toggleZone('{Z1}'); 0"); page.wait_for_timeout(900)
    pvoff = W(PV, T1)
    check('④ 꺼 둔 구역 — 그림에서 그 구역 카드 없이 접힌 띠(둘째 구역 카드 둘만)', pvoff['cards'] == 2 and pvoff['zb'] == 1, pvoff)
    W(f"Canvas.toggleZone('{Z1}'); 0"); page.wait_for_timeout(900)

    # ⑤ 카드를 끌어 옮기면 그림도 그 자리
    p0 = W(PV, T1)['pos']
    card = lambda i: f'#st-inner .wbgrid > [data-bc="{i}"]'
    def rect(sel): return W(f"(() => {{ const r = document.querySelector({json.dumps(sel)}).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }})()")
    hr = rect(card('v3') + ' > .wbw-h'); t = rect(card('v1'))
    page.mouse.move(hr[0] + 70, hr[1] + 14); page.mouse.down(); page.mouse.move(hr[0] + 80, hr[1] + 20, steps=2)
    page.mouse.move(t[0] + 100, t[1] + 30, steps=10); page.wait_for_timeout(250); page.mouse.up(); page.wait_for_timeout(900)
    p1 = W(PV, T1)['pos']
    check('⑤ 카드를 끌어 옮기면(v3 → 맨 위) 그림의 카드 자리도 바뀜', p1 != p0 and W(f"Board.lastOf('{Z1}').cards.find(c => c.id === 'v3').r") == 0 and W(f"Board.lastOf('{Z1}').cards.find(c => c.id === 'v3').c") == 0, [p0[:3], p1[:3]])

    # 작업대로 돌아가면 작업대 그림
    page.click('#formbtn'); page.wait_for_timeout(900)
    back = W(PV, T1)
    check('② 작업대로 돌아가면 작업대 그림(그룹 상자 점선)', back['frames'] == 1 and back['groups'] == 0, back)

    real = [e for e in errs if 'error' in e.lower()]
    check('콘솔 오류 없음', not real, real[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
