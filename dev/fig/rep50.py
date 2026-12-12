# 영상함 그림 도구(dev/fig) — 물음 그림(pic1~3 · v5 물음) · 보고 그림(rep50 · v5.0). 쓰는 법: cd dev/fig && python3 rep50.py [1 2 3] → /tmp/vbox-fig/out/
# v5.0 보고 그림 셋 — 진짜 앱(가짜 저장소)을 찍고 번호 · 범례를 얹음
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from pic1 import V
from playwright.sync_api import sync_playwright

SEED = """([V]) => {
  const Z = Canvas.curZone().id, now = Date.now(), d = n => { const x = new Date(); x.setDate(x.getDate() + n); return When.keyOf(x); };
  const vid = (id, x, y, v, z, ex) => Object.assign({ kind: 'video', zone: Z, x, y, w: 300, h: 268, z, hidden: false, vid: v[0], kind2: 'video', url: 'https://www.youtube.com/watch?v=' + v[0], title: v[1], tguess: false, channel: v[2], dur: v[3], thumb: null, memo: v[4], createdAt: now - 9000 + z, by: null }, ex || {});
  tx(null, put => {
    put('items', 'w0', vid('w0', 24, 24, V[0], 1, { when: d(0), st: 'ing' }));
    put('items', 'w1', vid('w1', 344, 24, V[1], 2, {}));
    put('items', 'w2', vid('w2', 24, 320, V[3], 3, { when: d(-2), st: 'again' }));
    put('items', 'w3', vid('w3', 344, 320, V[2], 4, { when: d(4), st: 'sort', memo: '첫 화 후킹 세 가지 정리' }));
    put('items', 'w4', vid('w4', 664, 24, V[5], 5, { st: 'sort', memo: '연습 문장 다섯 개 씀' }));
    put('items', 'w5', vid('w5', 664, 320, V[4], 6, { when: d(1) }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render();
}"""
HIDE = '#toast{display:none!important}.secband .lab{visibility:hidden}'

def boot(pw, w=1000, h=900):
    thumbs = { v[0]: make_thumb(v[0], PALETTES[v[5]]) for v in V }
    b, ctx, page, errs, srv = launch(pw, width=w, height=h, scale=2)
    install(ctx, thumbs)
    page.goto(URL); page.wait_for_timeout(1800)
    page.evaluate(SEED, [V]); page.wait_for_timeout(1200)
    page.evaluate("([c]) => { const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s); }", [HIDE])
    return b, page, errs, srv

def pic1(pw):
    b, page, errs, srv = boot(pw)
    page.evaluate("(() => { tx(null, put => ['w2', 'w3', 'w4', 'w5'].forEach(k => put('items', k, Object.assign({}, S.items[k], { hidden: true }))), { quiet: true, raw: true }); App.render(); })()"); page.wait_for_timeout(400)
    w1 = rect(page, '.wbw[data-wb="w1"]')
    page.mouse.move(w1['x'] + 150, w1['y'] + 120); page.wait_for_timeout(250)
    page.click('.wbw[data-wb="w1"] .vb-when'); page.wait_for_timeout(400)
    c0 = rect(page, '.wbw[data-wb="w0"] .vb-when'); c1 = rect(page, '.wbw[data-wb="w1"] .vb-when'); pop = rect(page, '.vb-whp'); w0 = rect(page, '.wbw[data-wb="w0"]')
    CAL = page.evaluate("Icons.svg('calendar', 'ic').replace('<svg', '<svg style=\"width:13px;height:13px;vertical-align:-2px\"')")
    ch = lambda cls, t: f'<span class="vb-when {cls}" style="margin:0 6px 0 0;cursor:default;visibility:visible">{CAL}{t}</span>'
    legend = { 'x': w0['x'], 'y': w0['y'] + w0['h'] + 18, 'w': 316, 'head': '언제 볼지 — 꼭 챙길 영상에만',
        'rows': [
            (1, '정한 날은 아래 줄 오른쪽 끝에 늘 보여요<br>' + ch('today', '오늘') + ch('soon', '내일') + ch('', '수요일') + ch('', '12/24 목') + ch('late', '12/10 지남')),
            (2, '안 정한 영상은 아무것도 없어요 — 마우스를 올린 동안만 흐린 ‘언제 볼지’'),
            (3, '누르면 작은 창: 빠른 날 넷 · 달력 · 날짜 지우기'),
            ('', '<span class="s">우클릭 메뉴 ‘언제 볼지…’로도(폰 · 아이패드는 이 길) · 타래 창의 장 · 전체 보기 카드에도 보여요</span>'),
        ]}
    anno(page, [(1, c0['x'] - 19, c0['y'] + c0['h'] / 2), (2, c1['x'] - 19, c1['y'] + c1['h'] / 2), (3, pop['x'] - 18, pop['y'] + 28)], legend)
    page.wait_for_timeout(250)
    leg = rect(page, '.fx-leg')
    top = w0['y'] - 14; bottom = max(leg['y'] + leg['h'], pop['y'] + pop['h']) + 16
    clip = { 'x': w0['x'] - 16, 'y': top, 'width': w1['x'] + w1['w'] + 20 - (w0['x'] - 16), 'height': bottom - top }
    shot(page, '/tmp/vbox-fig/out/v5.0 그림 1 - 언제 볼지.png', clip); print('pic1', clip, errs[:3])
    b.close(); srv.shutdown()

def pic2(pw):
    b, page, errs, srv = boot(pw, 1000, 1120)
    page.evaluate("(() => { const s = S.items; tx(null, put => { put('items', 'w1', Object.assign({}, s.w1, { x: 344, y: 24 })); }, { quiet: true, raw: true }); })()")
    th = rect(page, '.wbw[data-wb="w1"] .vb-th')
    page.mouse.move(th['x'] + 150, th['y'] + 90); page.wait_for_timeout(250)
    gh = rect(page, '.wbw[data-wb="w1"] .vb-st')
    page.click('.wbw[data-wb="w1"] .vb-st'); page.wait_for_timeout(400)
    mn = rect(page, 'body > .menu')
    p0 = rect(page, '.wbw[data-wb="w0"] .vb-st'); p2 = rect(page, '.wbw[data-wb="w2"] .vb-st'); p3 = rect(page, '.wbw[data-wb="w3"] .vb-st')
    w0 = rect(page, '.wbw[data-wb="w0"]'); w2 = rect(page, '.wbw[data-wb="w2"]'); w3 = rect(page, '.wbw[data-wb="w3"]')
    legend = { 'x': w2['x'], 'y': w2['y'] + w2['h'] + 18, 'w': w3['x'] + w3['w'] - w2['x'], 'head': '상태 — 볼 것은 표시 없음',
        'rows': [
            (1, '썸네일 왼쪽 위 알약 — <b style="color:var(--acc-a)">보는 중</b> · <b style="color:var(--acc-c)">정리 중</b> · <b style="color:var(--acc-b)">다시 볼 것</b>'),
            (2, '볼 것(아무 표시 없는 영상)은 썸네일에 마우스를 올린 동안만 흐린 ‘○ 상태’'),
            (3, '누르면 고르기 — ‘볼 것 — 표시 없음’을 고르면 알약이 사라져요'),
            ('', '<span class="s">우클릭 메뉴 ‘상태 ›’ · 보기 창 머리줄의 상태 단추 · 타래 창의 장에서도 · ‘다 봄’은 없어요(→ 정리 중)</span>'),
        ]}
    anno(page, [(1, p0['x'] + p0['w'] + 16, p0['y'] + p0['h'] / 2), (2, gh['x'] + gh['w'] + 16, gh['y'] + gh['h'] / 2), (3, mn['x'] + mn['w'] + 16, mn['y'] + 24)], legend)
    page.wait_for_timeout(250)
    leg = rect(page, '.fx-leg')
    top = w0['y'] - 14; bottom = leg['y'] + leg['h'] + 16
    clip = { 'x': w0['x'] - 16, 'y': top, 'width': w3['x'] + w3['w'] + 20 - (w0['x'] - 16), 'height': bottom - top }
    shot(page, '/tmp/vbox-fig/out/v5.0 그림 2 - 상태.png', clip); print('pic2', clip, errs[:3])
    b.close(); srv.shutdown()

def pic3(pw):
    b, page, errs, srv = boot(pw, 1360, 860)
    page.evaluate("Find.open()"); page.wait_for_timeout(600)
    page.click('.vb-fst button[data-s="sort"]'); page.wait_for_timeout(400)
    dlg = rect(page, '.dlg.vb-find'); chips = rect(page, '.vb-fst'); hd = rect(page, '.vb-fhd'); row = rect(page, '.vb-frow'); fx = rect(page, '.vb-frow .vb-fx'); fw = rect(page, '.vb-frow .vb-fwhen')
    legend = { 'x': dlg['x'] + dlg['w'] + 26, 'y': dlg['y'] + 40, 'w': 250, 'head': '찾기 — 상태로 보기',
        'rows': [
            (1, '찾기 칸 아래 칩 — 볼 것 · 보는 중 · 정리 중 · 다시 볼 것(같은 칩을 다시 누르면 전체)'),
            (2, '칸이 비어 있으면 그 상태의 영상 전부 — 날짜를 정한 것이 먼저'),
            (3, '줄마다 상태 · 언제 볼지 · 있는 곳 — 누르면 그 자리로 가서 반짝'),
            ('', '<span class="s">낱말을 치면 그 상태 안에서만 찾아요</span>'),
        ]}
    anno(page, [(1, chips['x'] - 18, chips['y'] + chips['h'] / 2), (2, hd['x'] + 90, hd['y'] + hd['h'] / 2), (3, fx['x'] - 16, fx['y'] - 6)], legend)
    page.wait_for_timeout(250)
    leg = rect(page, '.fx-leg')
    clip = { 'x': dlg['x'] - 34, 'y': dlg['y'] - 14, 'width': leg['x'] + leg['w'] + 18 - (dlg['x'] - 34), 'height': max(dlg['h'], leg['y'] + leg['h'] - dlg['y']) + 28 }
    shot(page, '/tmp/vbox-fig/out/v5.0 그림 3 - 찾기 상태 칩.png', clip); print('pic3', clip, errs[:3])
    b.close(); srv.shutdown()

if __name__ == '__main__':
    which = sys.argv[1:] or ['1', '2', '3']
    with sync_playwright() as pw:
        if '1' in which: pic1(pw)
        if '2' in which: pic2(pw)
        if '3' in which: pic3(pw)
