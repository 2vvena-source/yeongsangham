# 영상함 그림 도구(dev/fig) — v6.1 물음 그림: 보드(격자 칸 — 작업실 견본 그대로) 들이기 전에 물을 것 둘
#   물음 1 보드에 무엇이 올라가나(가 ★ 구역의 것 전부 · 나 작업실 견본처럼 고른 것만) · 물음 2 그룹은 보드에서(가 ★ 카드 한 장에 줄 · 나 낱장으로 풀기)
#   판의 진짜 위젯을 격자 자리(줄 폭 300 · 사이 24)에 놓고 줄 자리를 옅게 깔아 보드 모습을 흉내 냄(아직 없는 기능 — 그림만)
# 쓰는 법: cd dev/fig && python3 pic61.py → /tmp/vbox-fig/out/
import os, sys, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright

OUT = '/tmp/vbox-fig/out'; TMP = '/tmp/vbox-fig'
THUMBS = [('craftAAAAA1', 'craft'), ('rofanCCCCC3', 'rofan'), ('jazzBBBBBB2', 'jazz'), ('clicheDDDD4', 'cliche'), ('hookFFFFFF6', 'hook'), ('rainEEEEEE5', 'rain')]
# id, vid, 제목, 채널, 길이, 메모
V = [('v1', 'craftAAAAA1', '3막 구조를 1시간에 — 작법 강의', '글쓰기 연구소', '1:02:18', '2부 플롯 점검할 때 다시'),
     ('v2', 'rofanCCCCC3', '로판 인기작 첫 화 분석', '웹소설 작가 노트', '24:51', ''),
     ('v3', 'jazzBBBBBB2', '비 오는 날 재즈 — 집중용 3시간', 'Cafe Music BGM', '3:00:00', '원고 쓸 때 틀어 두기'),
     ('v4', 'clicheDDDD4', '회귀물 클리셰, 이렇게 비튼다', '장르 문법 연구', '18:07', ''),
     ('v5', 'hookFFFFFF6', '첫 문장 후킹 연습', '글쓰기 연구소', '12:30', ''),
     ('v6', 'rainEEEEEE5', '빗소리 1시간', '잠 오는 소리', '1:00:00', '')]
SEED = r"""([V]) => { const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), now = Date.now();
  tx(null, put => {
    put('cats', P.cat, Object.assign({}, S.cats[P.cat], { name: '웹소설' }));
    put('pages', P.id, Object.assign({}, P, { name: '작법 강의', icon: 'pen' }));
    put('tabs', T.id, Object.assign({}, T, { name: '이번 주' }));
    put('zones', Z.id, Object.assign({}, Z, { name: '볼 것' }));
    V.forEach((v, i) => put('items', v[0], { kind: 'video', zone: Z.id, x: 24, y: 24, w: 300, h: 268, z: i + 1, hidden: false, vid: v[1], url: 'https://www.youtube.com/watch?v=' + v[1], title: v[2], channel: v[3], dur: v[4], memo: v[5], createdAt: now - i * 3600e3 }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
# 격자 자리로 — { id: [줄, y] } · 없는 것은 숨김(hidden) · 그룹은 따로
PLACE = r"""([pos, hide]) => { tx(null, put => { Object.keys(S.items).forEach(id => { const w = S.items[id]; if (!w || w.kind !== 'video') return; const p = pos[id];
    put('items', id, Object.assign({}, w, p ? { x: 24 + p[0] * 324, y: p[1], hidden: false } : { hidden: !!hide.includes(id) || w.hidden })); }); }, { quiet: true, raw: true }); App.render(); }"""
STYLE = "([id, c]) => { let s = document.getElementById(id); if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); } s.textContent = c; }"
MOCK = r"""
#toast,.toast{display:none!important}.vb-tip{display:none!important}
.mk-lane{position:absolute;top:8px;width:300px;border-radius:14px;background:color-mix(in srgb,var(--ink) 4.5%,transparent);pointer-events:none;z-index:0}
.secband > .wbw{z-index:1}
.mk-hint{position:absolute;width:300px;padding:14px 16px;border:1.5px dashed var(--line-2);border-radius:14px;font:500 13.5px/1.55 var(--font-body);color:var(--ink-3);text-align:center;z-index:1;background:color-mix(in srgb,var(--paper) 70%,transparent)}
.mk-hint b{color:var(--ink-2);font-weight:600}
.mk-g{position:absolute;width:300px;border:1px solid color-mix(in srgb,var(--n-pink) 45%,var(--line));border-radius:14px;background:var(--paper);box-shadow:var(--shadow-1,0 1px 2px rgba(0,0,0,.06));overflow:hidden;z-index:1}
.mk-gh{display:flex;align-items:center;gap:8px;height:38px;padding:0 12px;background:color-mix(in srgb,var(--n-pink) 14%,var(--paper));border-bottom:1px solid color-mix(in srgb,var(--n-pink) 30%,var(--line))}
.mk-gh i{width:10px;height:10px;border-radius:3px;background:var(--n-pink);flex:none}
.mk-gh b{font:700 14px/1.2 var(--font-gm);color:color-mix(in srgb,var(--n-pink) 75%,var(--ink))}
.mk-gh span{font:500 12px/1.2 var(--font-body);color:var(--ink-3)}
.mk-gh em{margin-left:auto;font-style:normal;color:var(--ink-3);font-size:15px}
.mk-gr{display:flex;align-items:center;gap:10px;padding:9px 12px;border-top:1px solid var(--line)}
.mk-gr:first-of-type{border-top:0}
.mk-gr img{width:72px;height:41px;border-radius:6px;object-fit:cover;flex:none}
.mk-gr .tx{min-width:0;display:flex;flex-direction:column;gap:2px}
.mk-gr .tx b{font:600 13px/1.35 var(--font-body);color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mk-gr .tx span{font:500 11.5px/1.3 var(--font-body);color:var(--ink-3)}
.mk-gtag{position:absolute;display:flex;align-items:center;gap:6px;height:22px;padding:0 9px;border-radius:999px;background:color-mix(in srgb,var(--n-pink) 16%,var(--paper));border:1px solid color-mix(in srgb,var(--n-pink) 40%,var(--line));font:600 11.5px/1 var(--font-body);color:color-mix(in srgb,var(--n-pink) 75%,var(--ink));z-index:2}
.mk-gtag i{width:8px;height:8px;border-radius:2px;background:var(--n-pink)}
.secband > .wbw.mk-gw{border-top:3px solid var(--n-pink)}
body.mk-nolab .secband > .lab{visibility:hidden}
"""

def band_shot(page, tag, ncols, height, extra_js=None):
    W = page.evaluate
    Z = W("Canvas.curZone().id")
    W("""([Z, n, h]) => { const b = document.querySelector(`#st-inner .secband[data-sec="${Z}"]`); b.querySelectorAll('.mk-lane,.mk-hint,.mk-g,.mk-gtag').forEach(x => x.remove());
        for (let c = 0; c < n; c++) { const d = document.createElement('div'); d.className = 'mk-lane'; d.style.left = (24 + c * 324 - 8) + 'px'; d.style.width = '316px'; d.style.height = h + 'px'; b.prepend(d); }
        b.style.height = (h + 24) + 'px'; }""", [Z, ncols, height])
    if extra_js: W(extra_js[0], extra_js[1])
    page.wait_for_timeout(500)
    W("Canvas.select(null)"); page.mouse.move(5, 990); page.wait_for_timeout(300)
    b = rect(page, f'#st-inner .secband[data-sec="{Z}"]')
    clip = {'x': b['x'] + 4, 'y': b['y'] + 2, 'width': 24 + ncols * 324 - 4, 'height': height + 18}
    path = f'{TMP}/pic61-{tag}.png'; shot(page, path, clip)
    return {'w': clip['width'], 'h': clip['height']}

def compose(page, name, title_q, panels, legend_rows, nums, gap=22):
    """panels: [(label, path, meta)] 위아래로 · nums: [(n, panel_index, x, y)] 그림 안 자리(원래 px) · 오른쪽에 풀이"""
    W = page.evaluate; R = lambda s: rect(page, s)
    k = 0.66
    d64 = lambda p: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
    wmax = max(m['w'] for _, _, m in panels)
    parts = []
    for i, (lab, p, m) in enumerate(panels):
        parts.append(f'<div style="font:700 14px/1.3 var(--font-gm);color:{"var(--acc-a)" if "★" in lab else "#6E6A62"};margin:{0 if i == 0 else 16}px 0 7px">{lab}</div><img id="mk-p{i}" src="{d64(p)}" style="display:block;width:{round(m["w"] * k)}px;border:1px solid #DDD8CE;border-radius:10px;background:var(--desk)">')
    html = f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:var(--bg,#F6F4EF);padding:16px 18px 18px;width:{round(wmax * k) + 36 + 248 + gap}px">
      <div style="font:700 16.5px/1.35 var(--font-gm);color:var(--ink);margin:0 0 12px">{title_q}</div>{''.join(parts)}</div>"""
    W("() => document.getElementById('mk-comp') && document.getElementById('mk-comp').remove()")
    W("(h) => document.body.insertAdjacentHTML('beforeend', h)", html); page.wait_for_timeout(700)
    cp = R('#mk-comp'); p0 = R('#mk-p0')
    lx = p0['x'] + p0['w'] + gap
    legend = {'x': lx, 'y': p0['y'], 'w': cp['x'] + cp['w'] - lx - 16, 'head': '', 'rows': legend_rows}
    pts = []
    for n, pi, x, y in nums:
        pr = R(f'#mk-p{pi}'); pts.append((n, pr['x'] + x * k, pr['y'] + y * k))
    anno(page, pts, legend); page.wait_for_timeout(300)
    leg = R('.fx-leg')
    clip = {'x': 0, 'y': 0, 'width': cp['w'], 'height': max(cp['h'], leg['y'] + leg['h'] + 16)}
    shot(page, f'{OUT}/{name}.png', clip); print(name, clip)
    W("() => { document.getElementById('mk-comp').remove(); document.querySelectorAll('.fx-n, .fx-leg').forEach(e => e.remove()); }")

def run(pw):
    b, ctx, page, errs, srv = launch(pw, width=1100, height=1000, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate
    W(SEED, [V]); page.wait_for_timeout(900)
    W(STYLE, ['mk-css', MOCK])
    W("Box.open(false)"); page.wait_for_timeout(300)
    W("(() => { Canvas.setView('tab'); })()"); page.wait_for_timeout(500)
    th = {v[0]: W(f"M.thumbSrc(S.items['{v[0]}'])") for v in V}

    # ── 물음 1 가: 구역의 것이 전부 카드로(작업대에서 닫아 둔 v6만 빠짐)
    W(PLACE, [{'v1': [0, 16], 'v2': [1, 16], 'v3': [0, 316], 'v4': [1, 316]}, ['v5', 'v6']]); page.wait_for_timeout(800)
    m1a = band_shot(page, '1a', 2, 600)
    # ── 물음 1 나: 처음엔 빈 보드 — 레이어 창 눈을 켠 것만(둘)
    W(PLACE, [{'v2': [0, 16]}, ['v1', 'v3', 'v4', 'v5', 'v6']]); page.wait_for_timeout(800)
    m1b = band_shot(page, '1b', 2, 300, ["""() => { const b = document.querySelector('#st-inner .secband'); const h = document.createElement('div'); h.className = 'mk-hint'; h.style.left = (24 + 324) + 'px'; h.style.top = '16px';
        h.innerHTML = '나머지는 보드에 없어요.<br><b>레이어 창에서 눈을 켜면</b> 여기에 올라와요'; b.appendChild(h); }""", None])
    compose(page, 'v6.1 물음 1 - 보드에 올라가는 것', '물음 1 · 보드를 처음 열면 무엇이 카드로 올라가 있을까요?',
            [('가 ★ 구역에 놓인 영상이 처음부터 전부 카드로', f'{TMP}/pic61-1a.png', m1a), ('나 작업실 견본처럼 — 처음엔 빈 보드, 고른 것만', f'{TMP}/pic61-1b.png', m1b)],
            [(1, '<b>가</b> — 그 구역의 영상 · 글 · 타래가 처음부터 카드로. 작업대에서 닫아 둔 것만 빠져요'),
             (2, '카드의 X = 보드에서만 내리기 — 작업대는 그대로. 레이어 창의 눈으로 다시 올려요'),
             (3, '<b>나</b> — 작업실 견본 그대로. 처음엔 비어 있고, 레이어 창에서 눈을 켠 것만 올라와요'),
             ('', '<span class="s">★ 재생목록이 많아 하나씩 켜는 수고가 커서 가를 권해요</span>')],
            [(1, 0, 24 + 2 * 324 + 24, 450), (2, 0, 24 + 2 * 324 + 24, 31), (3, 1, 24 + 324 + 150, 120)], gap=50)

    # ── 물음 2: 그룹(남주 쪽 · 영상 셋)
    W("document.body.classList.add('mk-nolab')")
    # 가: 그룹 = 카드 한 장(그룹 색 머리 + 줄) · 그룹 밖 영상은 낱장
    W(PLACE, [{'v4': [1, 16]}, ['v1', 'v2', 'v3', 'v5', 'v6']]); page.wait_for_timeout(800)
    rows = ''.join(f'<div class="mk-gr"><img src="{th[i]}" alt=""><span class="tx"><b>{t}</b><span>{ch} · {d}</span></span></div>' for (i, _, t, ch, d, _) in V[:3])
    m2a = band_shot(page, '2a', 2, 300, ["""(rows) => { const b = document.querySelector('#st-inner .secband'); const g = document.createElement('div'); g.className = 'mk-g'; g.style.left = '24px'; g.style.top = '16px';
        g.innerHTML = '<div class="mk-gh"><i></i><b>남주 쪽</b><span>영상 3</span><em>✕</em></div>' + rows; b.appendChild(g); }""", rows])
    # 나: 그룹을 풀어 낱장 — 카드 위 그룹 색 띠 + 이름표
    W(PLACE, [{'v1': [0, 44], 'v2': [1, 44], 'v3': [0, 358], 'v4': [1, 358]}, ['v5', 'v6']]); page.wait_for_timeout(800)
    m2b = band_shot(page, '2b', 2, 660, ["""() => { const b = document.querySelector('#st-inner .secband'); [['v1', 0, 14], ['v2', 1, 14], ['v3', 0, 328]].forEach(([id, c, ty]) => { const w = b.querySelector(`.wbw[data-wb="${id}"]`); if (w) w.classList.add('mk-gw');
        const t = document.createElement('span'); t.className = 'mk-gtag'; t.style.left = (24 + c * 324 + 10) + 'px'; t.style.top = ty + 'px'; t.innerHTML = '<i></i>남주 쪽'; b.appendChild(t); }); }""", None])
    compose(page, 'v6.1 물음 2 - 그룹은 보드에서', '물음 2 · 그룹(그룹 상자)은 보드에서 어떻게 보일까요?',
            [('가 ★ 작업실 견본 그대로 — 그룹 = 카드 한 장, 안의 영상은 한 줄씩', f'{TMP}/pic61-2a.png', m2a), ('나 그룹을 풀어 낱장 카드로 — 그룹 색 띠 + 이름표', f'{TMP}/pic61-2b.png', m2b)],
            [(1, '<b>가</b> — 그룹 색 머리 + 안의 영상이 한 줄씩(작은 썸네일 · 제목 · 길이)'),
             ('', '<span class="s">줄을 누르면 그 자리에서 펼쳐져 영상 카드 몸(메모 · 언제 볼지) — 재생목록 한 장처럼 촘촘해요</span>'),
             (2, '<b>나</b> — 그룹 안 영상도 낱장 카드. 위에 그룹 색 띠와 이름표만'),
             ('', '<span class="s">★ 작가님이 작업실 견본에서 통과시킨 모양이라 가를 권해요</span>')],
            [(1, 0, 24 + 150, 280), (2, 1, 24 + 324 + 122, 25)])
    print('errs', errs[:4])
    b.close(); srv.shutdown(); srv.server_close()

os.makedirs(OUT, exist_ok=True)
with sync_playwright() as pw:
    run(pw)
