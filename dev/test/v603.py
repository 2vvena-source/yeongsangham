# v6.0.3 시험 — 타임라인에서 카드를 눌러 판으로 가면 구역이 잘려 보이던 것(작가 12/12 23:32 ‘2005년 생태박물관 영상 — 클릭하면 원래 있는 곳으로 이동하는데 구역이 잘려 보이는? 지저분한 상태’)
#   뿌리: 판으로 돌아오는 그리기에서 판(Canvas.render)이 아직 숨은 채(타임라인의 .vb-tlon을 걷는 것이 그 뒤) 그려져 구역 띠 높이를 0으로 재고(fitBand) 가장 작은 248px로 —
#        위젯이 띠 밖으로 넘치고, 이어보기에서는 다음 탭이 그 위를 덮음. 자료는 그대로(띠 높이는 그림에만).
#   ① 타임라인 → 카드 → 이어보기 판: 띠 높이 ≥ 위젯 아래 끝 · 다음 탭 머리가 위젯을 덮지 않음  ② 새로고침(타임라인이 열린 채) 뒤에도  ③ 탭 보기 · 구역 둘
#   ④ 타임라인이 열린 동안 자료가 바뀌어도(숨은 판 그리기) 띠를 줄이지 않음  ⑤ 안내 페이지를 다녀와도  · 그룹 상자의 안쪽 판도(같은 뿌리 — 16px로 줄던 것)
#   ⑥ 보기는 그대로 — 이어보기 · 탭에서 타임라인 카드를 누르면 그 보기 그대로(전에는 옛 기억 view0를 따라 이어보기 → 탭으로 바뀔 수 있었음) · 전체에서 왔을 때만 전체 전 보기로
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

SEED = r"""() => {
  const now = Date.now(), v = (id, zone, x, y, t, c) => ({ kind: 'video', zone, x, y, w: 300, h: 268, z: 1, hidden: false, vid: id.padEnd(11, 'x').slice(0, 11), url: 'https://www.youtube.com/watch?v=' + id.padEnd(11, 'x').slice(0, 11), title: t, channel: 'c', dur: '3:00', memo: '', createdAt: c });
  const P = Canvas.curPage().id;
  tx(null, put => {
    put('tabs', 'T1', { name: '기본', page: P, order: 1 }); put('tabs', 'T2', { name: '22', page: P, order: 2 });
    put('zones', 'Z1', { name: '기본', tab: 'T1', order: 1 }); put('zones', 'Z2', { name: '기본', tab: 'T2', order: 1 });
    put('zones', 'Z1b', { name: '둘째 구역', tab: 'T1', order: 2 });
    put('items', 'a1', v('aaaa1', 'Z1', 96, 40, '먼작귀', now - 60000));
    put('items', 'a2', v('aaaa2', 'Z1', 352, 48, '2005년 중학교 생태 박물관 견학 영상', now - 30000));
    put('items', 'b1', v('bbbb1', 'Z1b', 24, 24, '둘째 구역 영상', now - 90000));
    put('groups', 'gG0000000603', { zone: 'Z1', x: 680, y: 40, w: 384, h: 288, z: 9, name: '그룹 상자', hue: 'n-pink', createdAt: 1 });
    put('items', 'g1', Object.assign(v('gggg1', 'Z1', 16, 16, '그룹 안 영상', now - 120000), { group: 'gG0000000603' }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
# 이어보기에서 a2가 든 띠(Z1)의 높이와 위젯 아래 끝 · 그 띠 아래에 오는 것(둘째 구역 띠 · 다음 탭 머리)이 위젯 위를 덮는지
MEASURE = r"""() => { const b = document.querySelector('#st-inner .secband[data-sec="Z1"]'), a = document.querySelector('#st-inner .wbw[data-wb="a2"]'); if (!b || !a) return null;
  a.scrollIntoView({ block: 'nearest' });   // 화면 밖이면 보이게(덮였는지는 보이는 자리에서 잼)
  const br = b.getBoundingClientRect(); let bottom = -1e9; b.querySelectorAll(':scope > .wbw').forEach(e => { bottom = Math.max(bottom, e.getBoundingClientRect().bottom); });
  const w = a.getBoundingClientRect();
  const hit = document.elementFromPoint(w.left + w.width / 2, w.bottom - 12);
  return { band: Math.round(br.height), need: Math.round(bottom - br.top + 36), over: Math.round(bottom - br.bottom), covered: !(hit && hit.closest && hit.closest('.wbw[data-wb="a2"]')), what: hit && (String(hit.className) || hit.tagName) }; }"""

# 그룹 상자의 안쪽 판 — 숨은 판에서 재면 16px로 줄어 안의 위젯이 잘림
GRP = r"""() => { const fe = document.querySelector('#st-inner .frame[data-fid="gG0000000603"]'); if (!fe) return null; const body = fe.querySelector('.fbody'), fc = fe.querySelector('.fcanvas'), m = fe.querySelector('.wbw[data-wb="g1"]');
  return { fw: parseInt(fc.style.width) || 0, fh: parseInt(fc.style.height) || 0, bw: body.clientWidth, bh: body.clientHeight, mb: m ? m.offsetTop + m.offsetHeight : -1 }; }"""
gok = lambda g: bool(g) and g['bw'] > 100 and g['fw'] >= g['bw'] and g['fh'] >= g['bh'] and g['fh'] >= g['mb']

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1400, height=1000, scale=1)
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    W(SEED); page.wait_for_timeout(700)
    W("(() => { Canvas.setView ? Canvas.setView('stream') : (UI.view = 'stream'); saveUI(); App.render(); })()"); page.wait_for_timeout(600)
    check('준비 — 이어보기', W("UI.view") == 'stream', W("UI.view"))
    m0 = W(MEASURE)
    g0 = W(GRP)
    check('준비 — 그룹 상자 안쪽 판', gok(g0), g0)
    check('준비 — 그냥 판에서는 띠가 위젯을 다 담음', m0 and m0['over'] <= 0 and not m0['covered'], m0)

    # ① 타임라인 → 카드 → 판
    W("Timeline.open(true)"); page.wait_for_timeout(800)
    page.click('.tl-days .vb-card[data-card="a2"] .vb-cbody'); page.wait_for_timeout(900)
    m1 = W(MEASURE)
    check('① 타임라인에서 카드를 눌러 온 이어보기 판 — 띠가 위젯을 다 담음(전에는 248px로 잘림)', W("UI.tl === false") and m1 and m1['band'] >= m1['need'] - 1 and m1['over'] <= 0, m1)
    check('① 다음 것(둘째 구역 · 다음 탭 머리)이 위젯을 덮지 않음', m1 and not m1['covered'], m1)
    check('① 그 위젯이 골라짐(반짝)', W("Canvas.V.sel") == 'a2')
    g1 = W(GRP)
    check('① 그룹 상자의 안쪽 판도 제 크기(숨은 판에서 재어 16px로 줄지 않음)', gok(g1), g1)

    # ② 타임라인이 열린 채 새로고침 → 카드 → 판
    W("Timeline.open(true)"); page.wait_for_timeout(600)
    page.reload(); page.wait_for_timeout(1800)
    check('② 새로고침해도 타임라인', W("UI.tl === true"))
    page.click('.tl-days .vb-card[data-card="a2"] .vb-cbody'); page.wait_for_timeout(900)
    m2 = W(MEASURE)
    check('② 새로고침 뒤 카드 → 판도 띠가 위젯을 다 담음', m2 and m2['band'] >= m2['need'] - 1 and not m2['covered'], m2)
    g2 = W(GRP)
    check('② 새로고침 뒤에도 그룹 상자 안쪽 판이 제 크기', gok(g2), g2)

    # ④ 타임라인이 열린 동안 자료가 바뀌어도(숨은 판이 다시 그려져도) 띠를 줄이지 않음
    W("Timeline.open(true)"); page.wait_for_timeout(600)
    h0 = W("parseInt(document.querySelector('#st-inner .secband[data-sec=\"Z1\"]').style.height) || 0")
    W("(() => { const w = S.items.b1; tx(null, put => put('items', 'b1', Object.assign({}, w, { title: '둘째 구역 영상(고침)' })), { quiet: true }); })()"); page.wait_for_timeout(600)
    h1 = W("parseInt(document.querySelector('#st-inner .secband[data-sec=\"Z1\"]').style.height) || 0")
    check('④ 타임라인이 열린 동안 판이 다시 그려져도 띠 높이를 줄이지 않음', h1 >= h0 and h1 > 248, [h0, h1])
    page.click('.tl-days .vb-card[data-card="b1"] .vb-cbody'); page.wait_for_timeout(900)
    m4 = W(MEASURE)
    check('④ 그 뒤 다른 카드로 판에 와도 띠가 위젯을 다 담음', m4 and m4['band'] >= m4['need'] - 1, m4)

    # ⑤ 안내 페이지를 다녀와도
    W("Guide.open(true)"); page.wait_for_timeout(500)
    W("(() => { const w = S.items.a1; tx(null, put => put('items', 'a1', Object.assign({}, w, { memo: '안내 보는 동안 고침' })), { quiet: true }); })()"); page.wait_for_timeout(500)
    W("Guide.open(false)"); page.wait_for_timeout(700)
    m5 = W(MEASURE)
    check('⑤ 안내 페이지를 다녀와도 띠가 위젯을 다 담음', m5 and m5['band'] >= m5['need'] - 1 and not m5['covered'], m5)

    # ③ 탭 보기(구역 둘)
    W("(() => { Canvas.setView ? Canvas.setView('tab') : (UI.view = 'tab'); saveUI(); App.render(); })()"); page.wait_for_timeout(500)
    W("Timeline.open(true)"); page.wait_for_timeout(600)
    page.click('.tl-days .vb-card[data-card="a2"] .vb-cbody'); page.wait_for_timeout(900)
    m3 = W(MEASURE)
    check('③ 탭 보기 — 타임라인 카드로 와도 띠가 위젯을 다 담고 둘째 구역이 덮지 않음', W("UI.view") == 'tab' and m3 and m3['band'] >= m3['need'] - 1 and not m3['covered'], [W("UI.view"), m3])

    # ⑥ 보기는 그대로 — 이어보기에서 타임라인 카드를 누르면 이어보기(전에는 옛 기억 view0 = 탭이면 탭으로 바뀜) · 전체에서 왔을 때만 전체 전 보기로
    W("(() => { Canvas.setView('tab'); Canvas.setView('all'); Canvas.setView('stream'); })()"); page.wait_for_timeout(500)
    check('⑥ 준비 — 이어보기 · 옛 기억(전체 전 보기)은 탭', W("[UI.view, UI.view0]") == ['stream', 'tab'], W("[UI.view, UI.view0]"))
    W("Timeline.open(true)"); page.wait_for_timeout(600)
    page.click('.tl-days .vb-card[data-card="a2"] .vb-cbody'); page.wait_for_timeout(900)
    check('⑥ 이어보기에서 타임라인 카드 → 이어보기 그대로(탭으로 바뀌지 않음)', W("UI.view") == 'stream' and W("UI.tl") is False, W("[UI.view, UI.tl]"))
    W("Canvas.setView('all')"); page.wait_for_timeout(500)
    W("Canvas.goTo('a2')"); page.wait_for_timeout(700)
    check('⑥ 전체에서 카드 → 전체 전 보기(이어보기)로', W("UI.view") == 'stream', W("UI.view"))
    W("Canvas.setView('tab')"); page.wait_for_timeout(400)
    W("Timeline.open(true)"); page.wait_for_timeout(600)
    page.click('.tl-days .vb-card[data-card="a2"] .vb-cbody'); page.wait_for_timeout(900)
    check('⑥ 탭 보기에서 타임라인 카드 → 탭 그대로', W("UI.view") == 'tab', W("UI.view"))

    real = [e for e in errs if 'error' in e.lower()]
    check('콘솔 오류 없음', not real, real[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
