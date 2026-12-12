# 물음 그림 v5-1 — 언제 볼지(날짜)
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright

V = [
    ('craftAAAAA1', '3막 구조를 1시간에 — 작법 강의', '글쓰기 연구소', '1:02:18', '2부 플롯 점검할 때 다시 — 중간점 설명이 좋음', 'craft'),
    ('jazzBBBBBB2', '비 오는 날 재즈 — 집중용 3시간', 'Cafe Music BGM', '3:00:00', '원고 쓸 때 틀어 두기', 'jazz'),
    ('rofanCCCCC3', '로판 인기작 첫 화 분석', '웹소설 작가 노트', '24:51', '', 'rofan'),
    ('clicheDDDD4', '회귀물 클리셰, 이렇게 비튼다', '장르 문법 연구', '18:07', '', 'cliche'),
    ('rainEEEEEE5', '빗소리 1시간', '잠 오는 소리', '1:00:00', '', 'rain'),
    ('hookFFFFFF6', '첫 문장 후킹 연습', '글쓰기 연구소', '12:30', '', 'hook'),
]
MOCK = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mock.css'), encoding='utf-8').read() + '\n#toast{display:none!important}'

SEED = """([V]) => {
  const P = UI.page, T = UI.tab, Z = Canvas.curZone().id, C = S.pages[P].cat, now = Date.now();
  const vid = (id, zone, x, y, v, z) => ({ kind: 'video', zone, x, y, w: 300, h: 268, z, hidden: false, vid: v[0], kind2: 'video', url: 'https://www.youtube.com/watch?v=' + v[0], title: v[1], tguess: false, channel: v[2], dur: v[3], thumb: null, memo: v[4], createdAt: now - 9000 + z, by: null });
  tx(null, put => {
    put('tabs', T, Object.assign({}, S.tabs[T], { name: '이번 주' }));
    put('pages', 'p2', { cat: C, name: '정리할 것', icon: 'pen', order: S.pages[P].order + 1024, createdAt: now });
    put('pages', 'p3', { cat: C, name: '연구 주제', icon: 'book', order: S.pages[P].order + 2048, createdAt: now });
    put('tabs', 't2', { page: P, name: '주말', order: S.tabs[T].order + 1024, createdAt: now });
    put('tabs', 't3', { page: P, name: '짬 날 때', order: S.tabs[T].order + 2048, createdAt: now });
    put('zones', 'z2', { tab: 't2', name: '기본', order: 1024, createdAt: now });
    put('zones', 'z3', { tab: 't3', name: '기본', order: 1024, createdAt: now });
    put('items', 'w0', vid('w0', Z, 24, 24, V[0], 1));
    put('items', 'w1', vid('w1', Z, 344, 24, V[1], 2));
    put('items', 'x2', vid('x2', 'z2', 24, 24, V[2], 3));
    put('items', 'x3', vid('x3', 'z2', 344, 24, V[3], 4));
    put('items', 'x4', vid('x4', 'z3', 24, 24, V[4], 5));
    put('items', 'x5', vid('x5', 'z3', 344, 24, V[5], 6));
    put('items', 'x6', vid('x6', 'z3', 664, 24, V[2], 7));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render();
}"""

DRESS = """([css]) => {
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const cal = Icons.svg('calendar', 'ic');
  const meta = id => document.querySelector(`.wbw[data-wb="${id}"] .vb-meta`);
  // ① 날짜가 있는 위젯 — 오늘
  meta('w0').insertAdjacentHTML('afterbegin', `<span class="mk-when today" id="mk-c0">${cal}오늘</span>`);
  // ② 날짜가 없는 위젯 — 마우스를 올리면 흐리게 ‘언제 볼지’(눌린 모양)
  meta('w1').insertAdjacentHTML('afterbegin', `<span class="mk-when ghost on" id="mk-c1">${cal}언제 볼지</span>`);
  // ③ 고르는 작은 창
  const days = []; const head = ['일', '월', '화', '수', '목', '금', '토'];
  head.forEach((d, i) => days.push(`<span class="wd">${d}</span>`));
  [29, 30].forEach(d => days.push(`<span class="d o">${d}</span>`));
  for (let d = 1; d <= 31; d++) days.push(`<span class="d ${d < 12 ? 'p' : ''} ${d === 12 ? 't' : ''} ${d === 16 ? 'h' : ''}">${d}</span>`);
  [1, 2].forEach(d => days.push(`<span class="d o">${d}</span>`));
  const pop = document.createElement('div'); pop.className = 'mk-pop'; pop.id = 'mk-pop';
  pop.innerHTML = `<div class="mk-q"><button>오늘<small>12/12 토</small></button><button>내일<small>12/13 일</small></button><button class="hov">다음 주<small>12/14 월</small></button><button>다음 주말<small>12/19 토</small></button></div>
    <div class="mk-mh"><span>‹</span><b>2026년 12월</b><span>›</span></div><div class="mk-g">${days.join('')}</div>
    <div class="mk-f"><span>날짜 지우기</span><span style="color:var(--ink-3)">Esc 닫기</span></div>`;
  document.body.appendChild(pop);
  const c1 = document.getElementById('mk-c1').getBoundingClientRect();
  pop.style.left = (c1.left - 10) + 'px'; pop.style.top = (c1.bottom + 8) + 'px';
  // ④ 더한 것 — 오늘 볼 것 · 지난 것이 있는 소분류 타일 · 탭에 작은 수
  const tile = document.querySelector(`.tb[data-page="${UI.page}"] .tile`); tile.insertAdjacentHTML('beforeend', '<i class="mk-dot" id="mk-d">1</i>');
  const tab = document.querySelector(`.wbnav [data-tab="${UI.tab}"] .n`); tab.insertAdjacentHTML('afterend', '<i class="mk-tdot" id="mk-t"></i>');
}"""

if __name__ == '__main__':
    thumbs = { v[0]: make_thumb(v[0], PALETTES[v[5]]) for v in V }
    with sync_playwright() as pw:
        b, ctx, page, errs, srv = launch(pw, width=1000, height=880, scale=2)
        install(ctx, thumbs)
        page.goto(URL); page.wait_for_timeout(1800)
        page.evaluate(SEED, [V]); page.wait_for_timeout(1200)
        w1 = rect(page, '.wbw[data-wb="w1"]')
        page.mouse.move(w1['x'] + 150, w1['y'] + 120); page.wait_for_timeout(300)
        page.evaluate(DRESS, [MOCK]); page.wait_for_timeout(500)
        c0 = rect(page, '#mk-c0'); c1 = rect(page, '#mk-c1'); pop = rect(page, '#mk-pop'); d = rect(page, '#mk-d'); w0 = rect(page, '.wbw[data-wb="w0"]')
        CAL = page.evaluate("Icons.svg('calendar', 'ic').replace('<svg', '<svg style=\"width:13px;height:13px;vertical-align:-2px\"')")
        ch = lambda cls, t: f'<span class="mk-when {cls}" style="cursor:default">{CAL}{t}</span>'
        legend = {
            'x': w0['x'], 'y': w0['y'] + w0['h'] + 20, 'w': 318,
            'head': '언제 볼지 — 가 ★ 날짜',
            'rows': [
                (1, '위젯 아래 줄에 날짜. 지나면 붉게<br><span class="mk-legchip">' + ch('today', '오늘') + ch('soon', '내일') + ch('', '수요일') + ch('', '12/24 목') + ch('late', '12/10 지남') + '</span>'),
                (2, '날짜가 없으면 마우스를 올릴 때만 흐리게 → 누르면 ③ <span class="s">(우클릭 메뉴에도)</span>'),
                (3, '빠른 날 넷 · 달력 · 날짜 지우기'),
                (4, '<b>더한 것</b>: 오늘 볼 것 · 지난 것이 있으면 소분류 타일에 작은 수 · 탭 이름 옆에 점'),
                ('', '<span class="s">타래 창 · 전체 보기 카드에도 같은 날짜<br>나 = 두지 않음(메모에 글로 씀)</span>'),
            ]}
        anno(page, [
            (1, c0['x'] - 19, c0['y'] + c0['h'] / 2),
            (2, c1['x'] - 19, c1['y'] + c1['h'] / 2),
            (3, pop['x'] + pop['w'] + 18, pop['y'] + 26),
            (4, d['x'] + d['w'] + 16, d['y'] + 6),
        ], legend)
        page.wait_for_timeout(300)
        leg = rect(page, '.fx-leg')
        bottom = max(leg['y'] + leg['h'], pop['y'] + pop['h']) + 18
        right = max(pop['x'] + pop['w'] + 40, w1['x'] + w1['w'] + 24)
        clip = { 'x': 17, 'y': 100, 'width': right - 17, 'height': bottom - 100 }
        print('clip', clip)
        shot(page, '/tmp/vbox-fig/v5-1.png', clip)
        print(errs[:5])
        b.close(); srv.shutdown()
