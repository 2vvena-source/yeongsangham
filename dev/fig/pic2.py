# 물음 그림 v5-2 — 상태(가 안 둠 · 나 ★ 다 봄 하나 · 다 넷)
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from pic1 import V, MOCK
from playwright.sync_api import sync_playwright

W, H, GX, Y0, GY = 232, 236, 30, 52, 24
COLS = [24, 24 + W + GX, 24 + 2 * (W + GX)]
# (위젯 id, 칸, 줄, 영상 번호, 메모)
CELLS = [
    ('a1', 0, 0, 0, '2부 플롯 점검할 때 다시'), ('a2', 0, 1, 3, '연재 3화 전에 보기'),
    ('b1', 1, 0, 2, '첫 화 후킹 세 가지 정리'), ('b2', 1, 1, 5, '연습 문장 다섯 개 씀'),
    ('c1', 2, 0, 1, '원고 쓸 때 틀어 두기'), ('c2', 2, 1, 4, '잠 안 올 때'),
]
SEED = """([V, CELLS, COLS, W, H, Y0, GY]) => {
  const Z = Canvas.curZone().id, now = Date.now();
  tx(null, put => {
    CELLS.forEach(([id, c, r, vi, memo], i) => { const v = V[vi];
      put('items', id, { kind: 'video', zone: Z, x: COLS[c], y: Y0 + r * (H + GY), w: W, h: H, z: i + 1, hidden: false, vid: v[0], kind2: 'video', url: 'https://www.youtube.com/watch?v=' + v[0], title: v[1], tguess: false, channel: v[2], dur: v[3], thumb: null, memo, createdAt: now - 9000 + i, by: null }); });
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render();
}"""
DRESS = """([css]) => {
  const st = document.createElement('style'); st.textContent = css + '\\n.secband .lab,.wbw-zlab,.vb-zlab{visibility:hidden}'; document.head.appendChild(st);
  const cal = Icons.svg('calendar', 'ic'), chk = Icons.ui('check');
  const q = (id, s) => document.querySelector(`.wbw[data-wb="${id}"] ${s}`);
  const meta = id => q(id, '.vb-meta');
  // 가 — 안 둠: 날짜만(다 본 것도 겉모습 그대로)
  meta('a1').insertAdjacentHTML('afterbegin', `<span class="mk-when today">${cal}오늘</span>`);
  // 나 — 다 봄 하나
  meta('b1').insertAdjacentHTML('afterbegin', `<span class="mk-when soon">${cal}내일</span>`);
  q('b1', '.vb-th').insertAdjacentHTML('beforeend', `<span class="mk-chk" id="mk-k">${chk}</span>`);
  document.querySelector('.wbw[data-wb="b2"]').classList.add('mk-done');
  q('b2', '.vb-th').insertAdjacentHTML('beforeend', `<span class="mk-donebadge" id="mk-db"><i>${chk}</i>다 봄</span>`);
  meta('b2').insertAdjacentHTML('afterbegin', `<span class="mk-when done" id="mk-dw">${chk}12/12 다 봄</span>`);
  // 다 — 넷(알약)
  meta('c1').insertAdjacentHTML('afterbegin', `<span class="mk-pill ing" id="mk-p1">보는 중</span>`);
  meta('c2').insertAdjacentHTML('afterbegin', `<span class="mk-pill again" id="mk-p2">다시 볼 것</span>`);
  const p2 = document.getElementById('mk-p2').getBoundingClientRect();
  const m = document.createElement('div'); m.className = 'menu'; m.id = 'mk-menu';
  m.innerHTML = `<div class="mh">상태</div>` + [['todo', '볼 것'], ['ing', '보는 중'], ['done', '다 봄'], ['again', '다시 볼 것']].map(([k, n]) => `<button role="menuitem" style="justify-content:space-between"><span class="mk-pill ${k}">${n}</span>${k === 'again' ? '<span style="color:var(--ink-2);display:inline-flex">' + chk + '</span>' : ''}</button>`).join('');
  m.style.left = (p2.left - 4) + 'px'; m.style.top = (p2.bottom + 8) + 'px'; m.style.minWidth = '150px'; document.body.appendChild(m);
}"""
COLHEAD = """([cols]) => { cols.forEach(([x, y, h]) => { const e = document.createElement('div'); e.className = 'mk-col'; e.innerHTML = h; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); }); }"""

if __name__ == '__main__':
    thumbs = { v[0]: make_thumb(v[0], PALETTES[v[5]]) for v in V }
    with sync_playwright() as pw:
        b, ctx, page, errs, srv = launch(pw, width=1000, height=1040, scale=2)
        install(ctx, thumbs)
        page.goto(URL); page.wait_for_timeout(1800)
        page.evaluate(SEED, [V, CELLS, COLS, W, H, Y0, GY]); page.wait_for_timeout(1200)
        b1 = rect(page, '.wbw[data-wb="b1"]')
        page.mouse.move(b1['x'] + 120, b1['y'] + 90); page.wait_for_timeout(300)
        page.evaluate(DRESS, [MOCK]); page.wait_for_timeout(400)
        r = { k: rect(page, f'.wbw[data-wb="{k}"]') for k in ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'] }
        page.evaluate(COLHEAD, [[
            [r['a1']['x'], r['a1']['y'] - 40, '<em>가</em>안 둠'],
            [r['b1']['x'], r['b1']['y'] - 40, '<em class="star">나 ★</em>‘다 봄’ 하나'],
            [r['c1']['x'], r['c1']['y'] - 40, '<em>다</em>넷 <small>처음 설계 그림의 알약</small>'],
        ]])
        k = rect(page, '#mk-k'); db = rect(page, '#mk-db'); dw = rect(page, '#mk-dw'); p1 = rect(page, '#mk-p1'); mn = rect(page, '#mk-menu')
        legend = {
            'x': r['a2']['x'], 'y': r['a2']['y'] + r['a2']['h'] + 22, 'w': r['b2']['x'] + r['b2']['w'] - r['a2']['x'],
            'head': '상태 — 가 · 나 ★ · 다 중 하나',
            'rows': [
                ('', '<b>가</b> 안 둠 — 다 본 영상도 겉모습이 그대로(날짜를 지우거나 위젯을 지움)'),
                (1, '<b>나</b> 썸네일에 마우스를 올리면 왼쪽 위에 ○ → 누르면 다 봄 <span class="s">(보기 창 머리줄 · 우클릭 메뉴에도 · 한 번 더 누르면 풀림)</span>'),
                (2, '다 본 영상 = 썸네일 옅게 + ‘✓ 다 봄’ · 날짜 자리에 다 본 날'),
                (3, '<b>다</b> 아래 줄에 알약 — 볼 것 · 보는 중 · 다 봄 · 다시 볼 것'),
                (4, '알약을 누르면 고르기'),
                ('', '<span class="s">어느 쪽이든 타래 창 · 전체 보기 카드에도 같은 표 · 날짜(그림 1)와 함께 씀</span>'),
            ]}
        anno(page, [
            (1, k['x'] + k['w'] + 16, k['y'] + k['h'] / 2),
            (2, db['x'] + db['w'] + 16, db['y'] + db['h'] / 2),
            (3, p1['x'] - 19, p1['y'] + p1['h'] / 2),
            (4, mn['x'] + mn['w'] + 18, mn['y'] + 22),
        ], legend)
        page.wait_for_timeout(300)
        leg = rect(page, '.fx-leg')
        bottom = max(leg['y'] + leg['h'], mn['y'] + mn['h']) + 18
        x0 = r['a1']['x'] - 18; right = max(r['c1']['x'] + r['c1']['w'] + 20, mn['x'] + mn['w'] + 40)
        clip = { 'x': x0, 'y': r['a1']['y'] - 50, 'width': right - x0, 'height': bottom - (r['a1']['y'] - 50) }
        print('clip', clip)
        shot(page, '/tmp/vbox-fig/v5-2.png', clip)
        print(errs[:5])
        b.close(); srv.shutdown()
