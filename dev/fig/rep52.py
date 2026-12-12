# 영상함 그림 도구(dev/fig) — v5.2 보고 그림: 사진 맞추기(타래 표지 · 그림 위젯)
# 쓰는 법: cd dev/fig && python3 rep52.py → /tmp/vbox-fig/out/
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from pic52 import portrait
from playwright.sync_api import sync_playwright
import io, base64
from PIL import Image, ImageDraw, ImageFilter

OUT = '/tmp/vbox-fig/out'

def scene(W=900, H=420):
    """가로로 긴 배경 시안(그림 위젯용) — 하늘 · 성 · 길"""
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H; d.line([(0, y), (W, y)], fill=(int(250 - 70 * t), int(214 - 60 * t), int(190 - 20 * t)))
    d.ellipse([W * .70, H * .10, W * .84, H * .40], fill=(255, 240, 210))
    d.polygon([(W * .12, H * .78), (W * .20, H * .30), (W * .28, H * .78)], fill=(120, 96, 140))
    d.rectangle([W * .30, H * .42, W * .52, H * .78], fill=(132, 106, 150)); d.polygon([(W * .28, H * .44), (W * .41, H * .18), (W * .54, H * .44)], fill=(110, 86, 130))
    d.rectangle([0, H * .78, W, H], fill=(70, 62, 84))
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    bio = io.BytesIO(); im.save(bio, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(bio.getvalue()).decode()

SEED = r"""async ([por, sc]) => {
  App.setSpace('scrap'); await new Promise(r => setTimeout(r, 600));
  const Z = Canvas.curZone().id, now = Date.now();
  await Store.putBlob('gpor1', { data: por, w: 600, h: 800, type: 'image/png', name: '주인공 시안', at: now });
  await Store.putBlob('gsc1', { data: sc, w: 900, h: 420, type: 'image/png', name: '배경 시안', at: now });
  const page = (id, tr, prev, o) => ({ kind: 'image', tarae: tr, prev, o, w: 300, h: 420, name: '주인공 시안', memo: '', blob: 'gpor1', iw: 600, ih: 800, ow: 600, oh: 800, createdAt: now - 5000 + o, by: null });
  const link = (id, tr, prev, o, t) => ({ kind: 'link', tarae: tr, prev, o, w: 300, h: 40, url: 'https://namu.wiki/w/test', title: t, desc: '', image: '', icon: '', memo: '', createdAt: now - 4000 + o });
  tx(null, put => {
    put('items', 'tr1', { kind: 'tarae', zone: Z, x: 24, y: 40, w: 300, h: 256, z: 2, hidden: false, name: '주인공 설정', createdAt: now - 6000 });
    put('items', 'a1', page('a1', 'tr1', null, 1)); put('items', 'a2', link('a2', 'tr1', 'a1', 2, '말투 참고'));
    put('items', 'tr2', { kind: 'tarae', zone: Z, x: 384, y: 40, w: 320, h: 452, z: 3, hidden: false, name: '주인공 설정', createdAt: now - 6000, cov: { k: 'b:gpor1', x: .5, y: .08, s: 1.08 } });
    put('items', 'b1', page('b1', 'tr2', null, 1)); put('items', 'b2', link('b2', 'tr2', 'b1', 2, '말투 참고'));
    put('items', 'im1', { kind: 'image', zone: Z, x: 784, y: 40, w: 300, h: 360, z: 4, hidden: true, name: '배경 시안', memo: '첫 화 오프닝 — 노을 진 성', blob: 'gsc1', iw: 900, ih: 420, ow: 900, oh: 420, createdAt: now });
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render();
}"""
HIDE = "#toast,.toast{display:none!important}.secband .lab{visibility:hidden}.vb-tip{display:none!important}"
CAP = """([t, x, y, c]) => { let st = document.getElementById('mk-cap-css'); if (!st) { st = document.createElement('style'); st.id = 'mk-cap-css'; st.textContent = '.mk-cap{position:fixed;z-index:9990;font:700 14px/1 var(--font-gm);color:var(--ink-2);background:var(--paper);border:1px solid var(--line-2);border-radius:999px;padding:6px 12px;box-shadow:var(--shadow)}.mk-cap.b{color:var(--acc-a);border-color:color-mix(in srgb,var(--acc-a) 45%,var(--line-2))}'; document.head.appendChild(st); }
  const e = document.createElement('div'); e.className = 'mk-cap' + (c ? ' ' + c : ''); e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); }"""

def run(pw):
    b, ctx, page, errs, srv = launch(pw, width=1300, height=1000, scale=2)
    page.goto(URL); page.wait_for_timeout(1800)
    page.evaluate(SEED, [portrait(), scene()]); page.wait_for_timeout(1800)
    page.evaluate("([c]) => { const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s); }", [HIDE])
    W = page.evaluate
    R = lambda s: rect(page, s)
    # ── 그림 1: 표지가 위젯 키를 따라감 + 칩
    A = R('.wbw[data-wb="tr1"]'); B = R('.wbw[data-wb="tr2"]'); thB = R('.wbw[data-wb="tr2"] .wbw-b > .vb-th')
    page.mouse.move(thB['x'] + thB['w'] * .4, thB['y'] + thB['h'] * .55); page.wait_for_timeout(400)
    W("() => { const z = document.querySelector('.wbw[data-wb=\"tr2\"] .wbw-rz'); z.style.cssText += ';opacity:1;width:22px;height:22px;right:-2px;bottom:-2px;border-radius:6px;background:var(--paper);box-shadow:0 0 0 2px var(--acc-a),var(--shadow)'; }")
    chip = R('.wbw[data-wb="tr2"] .vb-cropb'); rz = R('.wbw[data-wb="tr2"] .wbw-rz')
    W(CAP, ['새로 만든 타래(300×256)', A['x'], A['y'] - 38, ''])
    W(CAP, ['모서리로 키운 타래', B['x'], B['y'] - 38, 'b'])
    legend = {'x': A['x'], 'y': A['y'] + A['h'] + 28, 'w': A['w'] + 20, 'head': '타래 표지 = 창',
        'rows': [(1, '모서리를 끌면 표지 사진 칸이 가로 · 세로 마음대로(영상 썸네일 비율에 안 묶임)'),
                 (2, '표지에 마우스 → 오른쪽 위 ‘사진 맞추기’(우클릭 메뉴에도)')]}
    anno(page, [(1, rz['x'] + rz['w'] + 20, rz['y'] + rz['h'] / 2), (2, chip['x'] + chip['w'] + 18, chip['y'] + chip['h'] / 2)], legend)
    page.wait_for_timeout(300)
    leg = R('.fx-leg')
    clip = {'x': A['x'] - 18, 'y': A['y'] - 52, 'width': B['x'] + B['w'] + 58 - (A['x'] - 18), 'height': max(leg['y'] + leg['h'], B['y'] + B['h']) + 24 - (A['y'] - 52)}
    shot(page, f'{OUT}/v5.2 그림 1 - 표지가 위젯 키를 따라감.png', clip); print('1', clip)
    W("() => document.querySelectorAll('.fx-n, .fx-leg, .fx-ring, .mk-cap').forEach(e => e.remove())")
    # ── 그림 2: 사진 맞추기 창(tr2 · 크게 1.45배로 맞춘 뒤 다시 열어 끄는 중 — 넘친 사진이 사방으로 보이게)
    W("() => { const w = S.items.tr2; tx(null, put => put('items', 'tr2', Object.assign({}, w, { cov: { k: 'b:gpor1', x: .5, y: .3, s: 1.45 } })), { quiet: true, raw: true }); }"); page.wait_for_timeout(700)
    page.mouse.move(thB['x'] + thB['w'] * .4, thB['y'] + thB['h'] * .55); page.wait_for_timeout(300)
    page.click('.wbw[data-wb="tr2"] .vb-cropb'); page.wait_for_timeout(700)
    OVR = "() => { const o = document.querySelector('.vb-cropx'); const r = s => { const b = o.querySelector(s).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }; return { w: r('.vb-cx-w'), i: r('.vb-cx-i'), bar: r('.vb-cx-bar'), rng: r('input[type=range]'), ok: r('.vb-cx-ok') }; }"
    o = W(OVR)
    cx, cy = o['w']['x'] + o['w']['w'] / 2, o['w']['y'] + o['w']['h'] / 2
    page.mouse.move(cx, cy); page.mouse.down(); page.mouse.move(cx, cy + 10, steps=4); page.wait_for_timeout(250)   # 끄는 중(3분할 눈금)
    W("() => { const h = document.querySelector('.vb-cx-h'); h.style.opacity = '1'; h.style.top = '64%'; }")
    hint = R('.vb-cx-h'); o = W(OVR)
    lx = o['i']['x'] + o['i']['w'] + 34
    legend = {'x': lx, 'y': o['w']['y'] + 4, 'w': 300, 'head': '사진 맞추기 — 자르는 프로그램처럼',
        'rows': [(1, '흰 테 안이 표지에 보일 자리 — 사진을 끌어서 옮김(끄는 동안 3분할 눈금)'),
                 (2, '테 밖으로 넘친 사진은 흐리게 보임'),
                 (3, '크기 막대 — 왼쪽 끝 사진 전체 · 눈금 꽉 채움 · 오른쪽 크게(휠 · 두 손가락도)'),
                 (4, '끝(Enter) 저장 · 취소(Esc) · 처음대로')]}
    anno(page, [(1, hint['x'] + hint['w'] + 18, hint['y'] + hint['h'] / 2),
                (2, (o['i']['x'] + o['w']['x']) / 2, o['w']['y'] + o['w']['h'] * .22),
                (3, o['bar']['x'] - 18, o['bar']['y'] + o['bar']['h'] / 2),
                (4, o['bar']['x'] + o['bar']['w'] + 18, o['bar']['y'] + o['bar']['h'] / 2)], legend)
    page.wait_for_timeout(300)
    leg = R('.fx-leg')
    x0 = min(o['bar']['x'] - 40, o['i']['x'] - 16); y0 = min(o['i']['y'], o['w']['y']) - 20
    clip = {'x': max(0, x0), 'y': max(0, y0), 'width': leg['x'] + leg['w'] + 20 - max(0, x0), 'height': max(o['bar']['y'] + o['bar']['h'] + 20, leg['y'] + leg['h'] + 16, o['i']['y'] + o['i']['h'] + 16) - max(0, y0)}
    shot(page, f'{OUT}/v5.2 그림 2 - 사진 맞추기.png', clip); print('2', clip)
    page.mouse.up(); page.keyboard.press('Escape'); page.wait_for_timeout(400)
    W("() => document.querySelectorAll('.fx-n, .fx-leg, .fx-ring, .mk-cap').forEach(e => e.remove())")
    # ── 그림 3: 그림 위젯도 꽉 차게(왼쪽은 v5.1까지의 모양을 흉내 — 빈 데)
    W("""() => { tx(null, put => { ['tr1', 'tr2'].forEach(k => put('items', k, Object.assign({}, S.items[k], { hidden: true })));
      const a = Object.assign({}, S.items.im1, { x: 24, hidden: false }); delete a.id; put('items', 'im1', a);
      const c = Object.assign({}, a, { x: 364, z: 9 }); put('items', 'im2', c); }, { quiet: true, raw: true }); App.render(); }"""); page.wait_for_timeout(1400)
    W("() => { const e = Canvas.elOf('im1'); const i = e.querySelector('.vb-ith img'); i.classList.remove('vb-ci'); i.style.cssText = 'width:100%;height:100%;object-fit:contain;position:static'; const c = e.querySelector('.vb-cropb'); if (c) c.remove(); }")
    P = R('.wbw[data-wb="im1"]'); Q = R('.wbw[data-wb="im2"]'); thQ = R('.wbw[data-wb="im2"] .vb-ith')
    page.mouse.move(thQ['x'] + thQ['w'] * .3, thQ['y'] + thQ['h'] * .6); page.wait_for_timeout(400)
    chip = R('.wbw[data-wb="im2"] .vb-cropb')
    W(CAP, ['v5.1까지 — 빈 데', P['x'], P['y'] - 38, ''])
    W(CAP, ['v5.2 — 그림 칸에 꽉 차게', Q['x'], Q['y'] - 38, 'b'])
    legend = {'x': P['x'], 'y': P['y'] + P['h'] + 24, 'w': Q['x'] + Q['w'] - P['x'], 'head': '그림 위젯도 — 그림 칸 = 창',
        'rows': [(1, '사진이 그림 칸에 꽉 차게(넘친 쪽은 잘림 — 사진 전체는 크게 보기나 막대 왼쪽 끝)'),
                 (2, '그림 칸에 마우스 → ‘사진 맞추기’(메모 칸에서는 ‘창으로’만)')]}
    anno(page, [(1, Q['x'] + Q['w'] + 22, thQ['y'] + thQ['h'] * .62), (2, chip['x'] + chip['w'] / 2, chip['y'] + chip['h'] + 18)], legend)
    page.wait_for_timeout(300)
    leg = R('.fx-leg')
    clip = {'x': P['x'] - 18, 'y': P['y'] - 52, 'width': Q['x'] + Q['w'] + 50 - (P['x'] - 18), 'height': leg['y'] + leg['h'] + 20 - (P['y'] - 52)}
    shot(page, f'{OUT}/v5.2 그림 3 - 그림 위젯도 꽉 차게.png', clip); print('3', clip, errs[:3])
    b.close(); srv.shutdown()

if __name__ == '__main__':
    with sync_playwright() as pw: run(pw)
