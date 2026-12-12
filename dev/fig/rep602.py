# 영상함 그림 도구(dev/fig) — v6.0.2 보고 그림: 타임라인 카드 우클릭 · 끌어 놓기(달력의 날 = 언제 볼지)
# 쓰는 법: cd dev/fig && python3 rep602.py → /tmp/vbox-fig/out/
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright

OUT = '/tmp/vbox-fig/out'
THUMBS = [('craftAAAAA1', 'craft'), ('rofanCCCCC3', 'rofan'), ('jazzBBBBBB2', 'jazz'), ('clicheDDDD4', 'cliche'), ('rainEEEEEE5', 'rain'), ('hookFFFFFF6', 'hook')]
SEED = r"""() => { const Z = Canvas.curZone().id;
  const at = (n, h, m) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); d.setHours(h, m || 0, 0, 0); return Math.min(+d, Date.now() - 5000); };
  const wk = n => { const d = new Date(); d.setDate(d.getDate() + n); return When.keyOf(d); };
  const v = (vid, t, ch, c, ex) => Object.assign({ kind: 'video', zone: Z, x: 24, y: 24, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: ch, dur: '18:20', memo: '', createdAt: c }, ex || {});
  tx(null, put => {
    put('items', 'v1', v('craftAAAAA1', '3막 구조 — 미드포인트 잡는 법', '작법 연구소', at(0, 14, 20), { x: 24 }));
    put('items', 'v7', v('rainEEEEEE5', '빗소리 2시간 — 집중용', '소리 상점', at(0, 11, 3), { x: 664, dur: '2:00:00' }));
    put('items', 'v2', v('rofanCCCCC3', '로판 1화 첫 문장 분석', '웹소설 읽는 밤', at(1, 21, 14), { x: 344, when: wk(2) }));
    put('items', 'v3', v('hookFFFFFF6', '첫 화 후킹 대사 10', '작법 연구소', at(3, 16, 40), { x: 664, when: wk(2) }));
    put('items', 'v4', v('clicheDDDD4', '계약 결혼 클리셰', '장르 사전', at(4, 13, 12), { x: 984, when: wk(5) }));
    put('items', 'v5', v('jazzBBBBBB2', '로맨스 BGM 재즈', '음악', at(6, 11, 5), { y: 320, dur: '3:02:11' }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
HIDE = "#toast,.toast{display:none!important}"
CLEAR = "() => document.querySelectorAll('.fx-n, .fx-leg, .fx-ring, .mk-cap').forEach(e => e.remove())"
STYLE = "([id, c]) => { let s = document.getElementById(id); if (!s) { s = document.createElement('style'); s.id = id; document.head.appendChild(s); } s.textContent = c; }"

def run(pw):
    b, ctx, page, errs, srv = launch(pw, width=900, height=900, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s)
    page.evaluate(SEED); page.wait_for_timeout(1200)
    W(STYLE, ['mk-hide', HIDE])
    W("Box.open(false)"); page.wait_for_timeout(300)
    page.click('#toc [data-tl]'); page.wait_for_timeout(1300)
    page.mouse.move(5, 600)
    card = R('.tl-days .vb-card[data-card="v1"]')

    # ── 그림 1: 카드 우클릭 — 메뉴(언제 볼지… · 상태 · 지우기) · 메뉴가 뜬 카드에 테
    W(STYLE, ['mk-hd', '.tl-days .vb-card:not([data-card="v1"]),.tl-day:not(.today){visibility:hidden}'])
    page.mouse.click(card['x'] + card['w'] * .62, card['y'] + card['h'] * .32, button='right'); page.wait_for_timeout(500)
    mn = R('body > .menu')
    rows = W("[...document.querySelectorAll('body > .menu > button[role=menuitem]')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), y: r.top + r.height / 2 }; })")
    yw = next(r['y'] for r in rows if r['t'].startswith('언제 볼지'))
    ys = next(r['y'] for r in rows if r['t'].startswith('상태'))
    yd = next(r['y'] for r in rows if r['t'].startswith('지우기'))
    lx = mn['x'] + mn['w'] + 44
    legend = {'x': lx, 'y': mn['y'] + 4, 'w': min(330, 884 - lx), 'head': '카드 우클릭(폰은 길게 누르기)',
              'rows': [(1, '메뉴가 뜬 카드에 테'), (2, '언제 볼지… · 상태 — 판에서와 같은 작은 창'), (3, '지우기 — 휴지통 30일 · 알림의 되돌리기'), ('', '카드에 마우스를 올리고 <b>Delete</b>를 눌러도 지워져요')]}
    anno(page, [(1, card['x'] - 14, card['y'] + card['h'] * .55), (2, mn['x'] + mn['w'] + 18, (yw + ys) / 2), (3, mn['x'] + mn['w'] + 18, yd)], legend)
    page.wait_for_timeout(300)
    leg = R('.fx-leg')
    top = card['y'] - 40
    clip = {'x': card['x'] - 34, 'y': top, 'width': min(900 - (card['x'] - 34), max(leg['x'] + leg['w'], mn['x'] + mn['w']) + 16 - (card['x'] - 34)), 'height': max(mn['y'] + mn['h'], leg['y'] + leg['h'], card['y'] + card['h']) + 16 - top}
    shot(page, f'{OUT}/v6.0.2 그림 1 - 카드 우클릭.png', clip); print('1', clip)
    W(CLEAR); page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ── 그림 2: 끌어 놓기 — 카드를 달력의 앞날 칸에(끄는 중)
    page.mouse.move(5, 600); page.wait_for_timeout(200)
    k3 = W("(() => { const d = new Date(); d.setDate(d.getDate() + 3); return When.keyOf(d); })()")
    card = R('.tl-days .vb-card[data-card="v1"]'); cell = R(f'.tl-c[data-k="{k3}"]')
    sx, sy = card['x'] + card['w'] * .5, card['y'] + card['h'] * .72
    page.mouse.move(sx, sy); page.mouse.down(); page.mouse.move(sx + 14, sy - 10, steps=3)
    tx, ty = cell['x'] + cell['w'] * .42, cell['y'] + cell['h'] * .55
    page.mouse.move(tx, ty, steps=16); page.wait_for_timeout(350)
    cal = R('.tl-cal'); gh = R('.tl-ghost'); cell = R(f'.tl-c[data-k="{k3}"]')
    lx = card['x'] + card['w'] + 40
    legend = {'x': lx, 'y': card['y'] - 2, 'w': cal['x'] + cal['w'] - lx, 'head': '끌어 놓기 = 언제 볼지',
              'rows': [(1, '영상 카드를 끌어서'), (2, '끄는 동안 — 어느 날에 놓일지 글로'), (3, '오늘 · 앞날 칸에 놓으면 그날 볼 것(점선 = 놓을 수 있는 날 · 지난 날은 흐리게)'),
                       ('', '볼 날 칸을 끌어 다른 날에 놓으면 그날 볼 영상째 옮겨요'), ('', '‹&nbsp;› 위에 잠깐 머물면 한 주씩 · Esc = 그만')]}
    anno(page, [(1, card['x'] - 14, card['y'] + card['h'] * .5), (2, gh['x'] + gh['w'] + 16, gh['y'] + gh['h'] / 2), (3, cell['x'] + cell['w'] * .24, cell['y'] + cell['h'] + 12)], legend)
    page.wait_for_timeout(300)
    leg = R('.fx-leg')
    top = cal['y'] - 8
    clip = {'x': cal['x'] - 22, 'y': top, 'width': cal['w'] + 40, 'height': max(card['y'] + card['h'], leg['y'] + leg['h']) + 16 - top}
    shot(page, f'{OUT}/v6.0.2 그림 2 - 끌어 놓기.png', clip); print('2', clip)
    W(CLEAR); page.mouse.up(); page.wait_for_timeout(400)
    print('errs', errs[:4])
    b.close(); srv.shutdown(); srv.server_close()

with sync_playwright() as pw:
    run(pw)
