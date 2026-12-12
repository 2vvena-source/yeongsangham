# 영상함 그림 도구(dev/fig) — 물음 그림: 작가 12/12 16:30 건의 ‘타래가 되면 사진이 영상 썸네일 비율로 고정 → 스케일바로 자유롭게(자유변형) · 썸네일 위치 변경’
# 쓰는 법: cd dev/fig && python3 pic52.py → /tmp/vbox-fig/out/
import os, sys, io, re, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = '/tmp/vbox-fig/out'

def portrait(W=600, H=800):
    """세로로 긴 인물 시안(사진 대신 덩어리 그림) — 16:7로 자르면 얼굴이 잘린다"""
    im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H; d.line([(0, y), (W, y)], fill=(int(236 - 30 * t), int(226 - 40 * t), int(240 - 20 * t)))
    d.ellipse([W * 0.14, H * 0.06, W * 0.86, H * 0.56], fill=(214, 196, 226))                 # 뒤 동그라미(빛)
    d.rounded_rectangle([W * 0.22, H * 0.52, W * 0.78, H * 1.05], radius=120, fill=(92, 74, 118))   # 몸
    d.ellipse([W * 0.33, H * 0.18, W * 0.67, H * 0.44], fill=(246, 222, 206))                 # 얼굴
    d.chord([W * 0.30, H * 0.13, W * 0.70, H * 0.40], 180, 360, fill=(58, 44, 70))           # 머리
    d.ellipse([W * 0.41, H * 0.31, W * 0.45, H * 0.335], fill=(58, 44, 70)); d.ellipse([W * 0.55, H * 0.31, W * 0.59, H * 0.335], fill=(58, 44, 70))
    im = im.filter(ImageFilter.GaussianBlur(0.8)); d = ImageDraw.Draw(im)
    try:
        f = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 44, index=1)
        d.text((W * 0.08, H * 0.88), '주인공 시안', fill=(250, 246, 240), font=f)
    except Exception: pass
    bio = io.BytesIO(); im.save(bio, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(bio.getvalue()).decode()

SEED = r"""async ([img]) => {
  App.setSpace('scrap'); await new Promise(r => setTimeout(r, 600));
  const Z = Canvas.curZone().id, now = Date.now();
  await Store.putBlob('gpor1', { data: img, w: 600, h: 800, type: 'image/png', name: '주인공 시안', at: now });
  const page = (id, tr, prev, o, name) => ({ kind: 'image', tarae: tr, prev, o, w: 300, h: 420, name, memo: '', blob: 'gpor1', iw: 600, ih: 800, ow: 600, oh: 800, createdAt: now - 5000 + o, by: null });
  tx(null, put => {
    put('items', 'tr1', { kind: 'tarae', zone: Z, x: 24, y: 40, w: 300, h: 256, z: 2, hidden: false, name: '주인공 설정', createdAt: now - 6000 });
    put('items', 'a1', page('a1', 'tr1', null, 1, '주인공 시안'));
    put('items', 'a2', { kind: 'link', tarae: 'tr1', prev: 'a1', o: 2, w: 300, h: 40, url: 'https://namu.wiki/w/test', title: '말투 참고', desc: '', image: '', icon: '', memo: '', createdAt: now - 4000 });
    put('items', 'tr2', { kind: 'tarae', zone: Z, x: 384, y: 40, w: 300, h: 452, z: 3, hidden: false, name: '주인공 설정', createdAt: now - 6000 });
    put('items', 'b1', page('b1', 'tr2', null, 1, '주인공 시안'));
    put('items', 'b2', { kind: 'link', tarae: 'tr2', prev: 'b1', o: 2, w: 300, h: 40, url: 'https://namu.wiki/w/test', title: '말투 참고', desc: '', image: '', icon: '', memo: '', createdAt: now - 4000 });
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render();
}"""

MOCK = r"""
#toast,.toast{display:none!important}.secband .lab{visibility:hidden}.vb-tip{display:none!important}
.mk-cap{position:fixed;z-index:9990;font:700 14px/1 var(--font-gm);color:var(--ink-2);background:var(--paper);border:1px solid var(--line-2);border-radius:999px;padding:6px 12px;box-shadow:var(--shadow)}
.mk-cap.b{color:var(--acc-a);border-color:color-mix(in srgb,var(--acc-a) 45%,var(--line-2))}
/* ‘이렇게’ — 사진 칸이 위젯 키를 따라감(자유 변형) · 보이는 자리 · 크기 */
.wbw[data-wb="tr2"] .wbw-b .vb-th{aspect-ratio:auto;flex:1 1 auto;min-height:0;position:relative}
.wbw[data-wb="tr2"] .wbw-b .vb-th img{object-fit:cover;object-position:50% 16%;transform:scale(1.08);transform-origin:50% 22%}
.wbw[data-wb="tr2"] .wbw-b .vb-th::after{content:'';position:absolute;inset:6px;border:2px dashed color-mix(in srgb,var(--acc-a) 80%,#fff);border-radius:8px;pointer-events:none}
.mk-move{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:6px;padding:7px 12px 7px 10px;border-radius:999px;background:rgba(28,24,20,.62);color:#fff;font:600 12.5px/1 var(--font-body);white-space:nowrap}
.mk-move svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mk-scale{position:absolute;left:14px;right:14px;bottom:14px;display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:12px;background:rgba(255,255,255,.92);box-shadow:var(--shadow);font:600 11.5px/1 var(--font-body);color:var(--ink-2)}
.mk-scale .tr{position:relative;flex:1;height:4px;border-radius:2px;background:var(--line-2)}
.mk-scale .tr i{position:absolute;left:0;top:0;bottom:0;width:38%;border-radius:2px;background:var(--acc-a)}
.mk-scale .tr b{position:absolute;left:38%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff;border:2px solid var(--acc-a)}
.mk-scale .ok{margin-left:2px;border:0;border-radius:8px;background:var(--ink);color:var(--paper);font:700 11.5px/1 var(--font-body);padding:6px 9px}
.mk-fit{position:absolute;right:10px;top:10px;display:flex;align-items:center;gap:5px;padding:5px 9px 5px 7px;border-radius:8px;background:var(--paper);border:1px solid var(--line-2);box-shadow:var(--shadow);font:600 11.5px/1 var(--font-body);color:var(--ink-2)}
.mk-fit svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.wbw[data-wb="tr2"] .wbw-rz{opacity:1!important;width:22px;height:22px;right:-2px;bottom:-2px;border-radius:6px;background:var(--paper);box-shadow:0 0 0 2px var(--acc-a),var(--shadow)}
"""

def pic(pw):
    b, ctx, page, errs, srv = launch(pw, width=1000, height=1000, scale=2)
    page.goto(URL); page.wait_for_timeout(1800)
    page.evaluate(SEED, [portrait()]); page.wait_for_timeout(1600)
    page.evaluate("([c]) => { const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s); }", [MOCK])
    page.wait_for_timeout(500)
    # ‘이렇게’ 위젯 — 사진 맞추기 중 모양(끌어서 자리 · 크기 막대 · 끝) + 들어가는 단추
    page.evaluate("""() => {
      const th = document.querySelector('.wbw[data-wb="tr2"] .wbw-b .vb-th');
      th.insertAdjacentHTML('beforeend', `<span class="mk-move"><svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>끌어서 보이는 자리</span>
        <span class="mk-scale"><span>전체</span><span class="tr"><i></i><b></b></span><span>크게</span><button class="ok" type="button">끝</button></span>
        <span class="mk-fit"><svg viewBox="0 0 24 24"><path d="M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2"/></svg>사진 맞추기</span>`);
    }""")
    page.mouse.move(990, 990); page.wait_for_timeout(300)
    A = rect(page, '.wbw[data-wb="tr1"]'); B = rect(page, '.wbw[data-wb="tr2"]')
    thA = rect(page, '.wbw[data-wb="tr1"] .vb-th'); mv = rect(page, '.mk-move'); sc = rect(page, '.mk-scale'); fit = rect(page, '.mk-fit'); rz = rect(page, '.wbw[data-wb="tr2"] .wbw-rz')
    page.evaluate("""([a, b]) => {
      const cap = (t, x, y, c) => { const e = document.createElement('div'); e.className = 'mk-cap' + (c ? ' ' + c : ''); e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); };
      cap('지금 — 영상 썸네일 비율로 잘림', a.x, a.y - 36); cap('이렇게 — 가 ★', b.x, b.y - 36, 'b');
    }""", [A, B])
    legend = { 'x': A['x'], 'y': A['y'] + A['h'] + 26, 'w': A['w'] + 22, 'head': '타래 표지 사진 — 이렇게 이해했어요',
        'rows': [
            (1, '크기 손잡이를 끌면 사진 칸이 가로 · 세로 자유롭게(비율에 안 묶임)'),
            (2, '사진을 끌어 보이는 자리를 옮김(썸네일 위치)'),
            (3, '크기 막대 — 왼쪽 끝은 사진 전체, 오른쪽은 크게'),
            (4, '표지에 마우스 → ‘사진 맞추기’ → ② ③ → 끝'),
            ('', '<b>나</b> 손보기 없이 — 사진을 안 자르고 그 비율 그대로(표지 칸이 사진을 따라감)'),
        ]}
    anno(page, [(1, rz['x'] + rz['w'] + 20, rz['y'] + rz['h'] / 2), (2, mv['x'] + mv['w'] + 18, mv['y'] + mv['h'] / 2), (3, sc['x'] + sc['w'] + 18, sc['y'] + sc['h'] / 2), (4, fit['x'] + fit['w'] + 18, fit['y'] + fit['h'] / 2)], legend)
    page.wait_for_timeout(300)
    leg = rect(page, '.fx-leg')
    top = A['y'] - 52; bottom = max(leg['y'] + leg['h'], B['y'] + B['h']) + 20
    x0 = A['x'] - 18; clip = { 'x': x0, 'y': top, 'width': B['x'] + B['w'] + 56 - x0, 'height': bottom - top }
    shot(page, f'{OUT}/v5.2 물음 - 타래 표지 사진.png', clip); print('pic', clip, errs[:3])
    b.close(); srv.shutdown()

if __name__ == '__main__':
    with sync_playwright() as pw: pic(pw)
