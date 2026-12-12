# 영상함 그림 도구(dev/fig) — v6.0.1 보고 그림: 앞날 칸에 볼 날 · 달력 접기
# 쓰는 법: cd dev/fig && python3 rep601.py → /tmp/vbox-fig/out/
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright
from PIL import Image

OUT = '/tmp/vbox-fig/out'
THUMBS = [('craftAAAAA1', 'craft'), ('rofanCCCCC3', 'rofan'), ('jazzBBBBBB2', 'jazz'), ('clicheDDDD4', 'cliche'), ('rainEEEEEE5', 'rain'), ('hookFFFFFF6', 'hook')]
SEED = r"""() => { const Z = Canvas.curZone().id;
  const at = (n, h, m) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); d.setHours(h, m || 0, 0, 0); return Math.min(+d, Date.now() - 5000); };
  const wk = n => { const d = new Date(); d.setDate(d.getDate() + n); return When.keyOf(d); };
  const v = (vid, t, ch, c, ex) => Object.assign({ kind: 'video', zone: Z, x: 24, y: 24, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: ch, dur: '18:20', memo: '', createdAt: c }, ex || {});
  tx(null, put => {
    put('items', 'v1', v('craftAAAAA1', '3막 구조 — 미드포인트 잡는 법', '작법 연구소', at(0, 14, 20), { x: 24 }));
    put('items', 'v2', v('rofanCCCCC3', '로판 1화 첫 문장 분석', '웹소설 읽는 밤', at(1, 21, 14), { x: 344, when: wk(2) }));
    put('items', 'v3', v('hookFFFFFF6', '첫 화 후킹 대사 10', '작법 연구소', at(3, 16, 40), { x: 664, when: wk(2) }));
    put('items', 'v4', v('clicheDDDD4', '계약 결혼 클리셰', '장르 사전', at(4, 13, 12), { x: 984, when: wk(5) }));
    put('items', 'v5', v('jazzBBBBBB2', '로맨스 BGM 재즈', '음악', at(6, 11, 5), { y: 320, dur: '3:02:11' }));
    put('items', 'v6', v('rainEEEEEE5', '빗소리 2시간 — 집중용', '소리 상점', at(8, 9, 3), { x: 344, y: 320, dur: '2:00:00' }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
HIDE = "#toast,.toast{display:none!important}"
CAP = """([t, x, y, c]) => { let st = document.getElementById('mk-cap-css'); if (!st) { st = document.createElement('style'); st.id = 'mk-cap-css'; st.textContent = '.mk-cap{position:fixed;z-index:9990;font:700 14px/1 var(--font-gm);color:var(--ink-2);background:var(--paper);border:1px solid var(--line-2);border-radius:999px;padding:6px 12px;box-shadow:var(--shadow)}.mk-cap.b{color:var(--acc-a);border-color:color-mix(in srgb,var(--acc-a) 45%,var(--line-2))}'; document.head.appendChild(st); }
  const e = document.createElement('div'); e.className = 'mk-cap' + (c ? ' ' + c : ''); e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); }"""
CLEAR = "() => document.querySelectorAll('.fx-n, .fx-leg, .fx-ring, .mk-cap').forEach(e => e.remove())"

def stack(paths, out, gap=0, bg=(247, 245, 240)):
    ims = [Image.open(p) for p in paths]
    W = max(i.width for i in ims); H = sum(i.height for i in ims) + gap * (len(ims) - 1)
    im = Image.new('RGB', (W, H), bg); y = 0
    for i in ims: im.paste(i, (0, y)); y += i.height + gap
    im.save(out); return out

def run(pw):
    b, ctx, page, errs, srv = launch(pw, width=900, height=900, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s)
    page.evaluate(SEED); page.wait_for_timeout(1200)
    W("([c]) => { const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s); }", [HIDE])
    page.click('#toc [data-tl]'); page.wait_for_timeout(1300)
    page.mouse.move(5, 600)
    # ── 그림 1: 앞날 칸 = 볼 날 + 누르면 목록
    k2 = W("(() => { const d = new Date(); d.setDate(d.getDate() + 2); return When.keyOf(d); })()")
    k5 = W("(() => { const d = new Date(); d.setDate(d.getDate() + 5); return When.keyOf(d); })()")
    cal = R('.tl-cal'); c2 = R(f'.tl-c[data-k="{k2}"]'); c5 = R(f'.tl-c[data-k="{k5}"]')
    page.click(f'.tl-c[data-k="{k2}"]'); page.wait_for_timeout(600)
    mn = R('body > .menu')
    em = R(f'.tl-c[data-k="{k2}"] em')
    W("([c]) => { const s = document.createElement('style'); s.id = 'mk-hd'; s.textContent = c; document.head.appendChild(s); }", ['.tl-days{visibility:hidden}'])
    lx = mn['x'] + mn['w'] + 24
    lw = cal['x'] + cal['w'] - lx
    use_right = lw > 260
    legend = {'x': lx if use_right else cal['x'], 'y': mn['y'] if use_right else mn['y'] + mn['h'] + 16, 'w': lw if use_right else cal['w'],
              'head': '앞날 칸 = 볼 날',
              'rows': [(1, '‘언제 볼지’로 날짜를 정한 영상이 그날 칸에(점선)'), (2, '둘 이상이면 수'), (3, '칸을 누르면 그날 볼 영상 목록 — 줄을 누르면 판의 그 자리')]}
    anno(page, [(1, c5['x'] - 10, c5['y'] + c5['h'] * .62), (2, em['x'] + em['w'] / 2, em['y'] - 17), (3, mn['x'] - 14, mn['y'] + 22)], legend)
    page.wait_for_timeout(300)
    leg = R('.fx-leg')
    bottom = max(mn['y'] + mn['h'], leg['y'] + leg['h']) + 18
    clip = {'x': cal['x'] - 22, 'y': cal['y'] - 6, 'width': cal['w'] + 40, 'height': bottom - (cal['y'] - 6)}
    shot(page, f'{OUT}/v6.0.1 그림 1 - 앞날 칸에 볼 날.png', clip); print('1', clip)
    W(CLEAR); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    W("() => document.getElementById('mk-hd').remove()")
    # ── 그림 2: 달력 접기(펼친 머리 줄 → 접힌 머리 줄)
    page.mouse.move(5, 600)
    cal = R('.tl-cal'); fb = R('.tl-fold')
    W(CAP, ['펼친 때', cal['x'] + 200, cal['y'] + 9, ''])
    anno(page, [(1, fb['x'] + fb['w'] + 13, fb['y'] + fb['h'] / 2)])
    page.wait_for_timeout(250)
    shot(page, '/tmp/vbox-fig/f2a.png', {'x': cal['x'] - 14, 'y': cal['y'] - 8, 'width': cal['w'] + 30, 'height': 112})
    W(CLEAR)
    page.click('.tl-fold'); page.wait_for_timeout(600); page.mouse.move(5, 600); page.wait_for_timeout(200)
    W("([c]) => { const s = document.createElement('style'); s.id = 'mk-hd'; s.textContent = c; document.head.appendChild(s); }", ['.tl-days{visibility:hidden}'])
    cal = R('.tl-cal'); fb = R('.tl-fold'); pk = R('.tl-pick')
    W(CAP, ['접은 때 — 머리 줄만', cal['x'] + 330, cal['y'] + 9, 'b'])
    anno(page, [(2, pk['x'] + pk['w'] + 16, pk['y'] + pk['h'] / 2), (3, fb['x'] + fb['w'] + 13, fb['y'] + fb['h'] / 2)])
    page.wait_for_timeout(250)
    shot(page, '/tmp/vbox-fig/f2b.png', {'x': cal['x'] - 14, 'y': cal['y'] - 8, 'width': cal['w'] + 30, 'height': cal['h'] + 18})
    W(CLEAR)
    W("() => { document.body.insertAdjacentHTML('beforeend', '<div id=\"lgbox\" style=\"position:fixed;left:0;top:0;width:900px;height:200px;background:#F7F5F0;z-index:9000\"></div>'); }")
    anno(page, [], {'x': 14, 'y': 10, 'w': int(cal['w']) - 20, 'head': '달력 접기 — 새로고침해도 그대로',
        'rows': [(1, '달력 오른쪽 위 ⌃ = 접기'), (2, '접으면 머리 줄만 — 그달 · 고른 날(굴리면 따라옴) · ‘오늘’'), (3, '⌄ = 다시 펼치기')]})
    page.wait_for_timeout(250)
    L = R('.fx-leg')
    shot(page, '/tmp/vbox-fig/f2c.png', {'x': 0, 'y': 0, 'width': cal['w'] + 30, 'height': L['y'] + L['h'] + 12})
    W("() => document.getElementById('lgbox').remove()"); W(CLEAR)
    stack(['/tmp/vbox-fig/f2a.png', '/tmp/vbox-fig/f2b.png', '/tmp/vbox-fig/f2c.png'], f'{OUT}/v6.0.1 그림 2 - 달력 접기.png', gap=10)
    print('errs', errs[:4])
    b.close(); srv.shutdown(); srv.server_close()

with sync_playwright() as pw:
    run(pw)
