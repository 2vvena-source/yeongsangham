# 영상함 물음 · 보고 그림 도구 — 진짜 앱(가짜 저장소 · 가짜 유튜브)을 헤드리스로 띄워 씨앗을 넣고,
# 그림에 쓸 모양을 얹은 뒤 잘라 찍는다. 번호 동그라미 · 범례도 화면 안에 HTML로 얹는다(글꼴이 앱과 같게).
import os, sys, io, re, random, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test'))
import harness
from harness import URL
from PIL import Image, ImageDraw, ImageFilter

THUMB_DIR = '/tmp/vbox-fig/thumbs'   # 그림 도구가 만든 가짜 썸네일(저장소 밖)
os.makedirs(THUMB_DIR, exist_ok=True); os.makedirs('/tmp/vbox-fig/out', exist_ok=True)

# 썸네일 — 영상마다 흐린 덩어리 그림(물음 1 그림과 같은 결)
PALETTES = {
    'craft': [(54, 92, 70), (190, 214, 150), (226, 232, 170), (40, 70, 52)],
    'jazz':  [(30, 26, 44), (120, 70, 110), (170, 90, 160), (20, 20, 30)],
    'rofan': [(240, 220, 200), (215, 160, 170), (160, 120, 170), (250, 238, 226)],
    'cliche':[(36, 48, 84), (90, 120, 200), (140, 170, 220), (24, 30, 60)],
    'rain':  [(60, 70, 80), (120, 140, 150), (200, 210, 214), (40, 46, 54)],
    'hook':  [(120, 80, 50), (230, 190, 150), (250, 230, 200), (90, 60, 40)],
}
def make_thumb(vid, pal, seed=0):
    p = os.path.join(THUMB_DIR, vid + '.png')
    if os.path.exists(p): return p
    rnd = random.Random(vid + str(seed))
    W, H = 640, 360
    img = Image.new('RGB', (W, H), pal[0])
    d = ImageDraw.Draw(img)
    d.rectangle([0, int(H * 0.62), W, H], fill=pal[3])
    for i in range(5):
        c = pal[1 + (i % 2)]
        cx, cy = rnd.randint(0, W), rnd.randint(int(H * 0.15), int(H * 0.7))
        rx, ry = rnd.randint(110, 220), rnd.randint(60, 120)
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=c)
    img = img.filter(ImageFilter.GaussianBlur(10))
    img.save(p)
    return p

def install(ctx, thumbs):
    # 썸네일 길만 바꿔 끼움(나머지는 harness 그대로)
    def th(route):
        u = route.request.url
        m = re.search(r'/vi/([^/]+)/', u)
        vid = m.group(1) if m else ''
        if vid in thumbs:
            route.fulfill(status=200, content_type='image/png', body=open(thumbs[vid], 'rb').read())
        else:
            route.fulfill(status=200, content_type='image/png', body=harness.PNG)
    ctx.route(re.compile(r'https://i\.ytimg\.com/.*'), th)

def launch(pw, width=900, height=640, scale=2):
    srv = harness._serve()
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': width, 'height': height}, device_scale_factor=scale)
    harness.install_routes(ctx)
    errs = []
    page = ctx.new_page()
    page.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error',) else None)
    page.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    return b, ctx, page, errs, srv

# 번호 동그라미 · 범례 — 화면 안에 HTML로(앱 글꼴). 좌표는 CSS px.
ANNO_CSS = r"""
.fx-n{position:fixed;z-index:9999;width:26px;height:26px;border-radius:50%;background:#C8372D;color:#fff;font:700 15px/26px var(--font-gm);text-align:center;box-shadow:0 0 0 2.5px #fff,0 2px 6px rgba(0,0,0,.25);pointer-events:none}
.fx-leg{position:fixed;z-index:9998;background:rgba(255,255,255,.97);border:1.5px solid #C8372D;border-radius:12px;padding:10px 14px 10px 12px;font:500 14.5px/1.55 var(--font-gm);color:#242321;box-shadow:0 6px 22px rgba(0,0,0,.16);pointer-events:none;word-break:keep-all}
.fx-leg .r{display:flex;gap:8px;align-items:flex-start;margin:3px 0}
.fx-leg .r i{flex:none;width:20px;height:20px;border-radius:50%;background:#C8372D;color:#fff;font:700 12px/20px var(--font-gm);text-align:center;font-style:normal;margin-top:1px}
.fx-leg .h{font:700 15.5px/1.4 var(--font-gm);margin:0 0 6px;color:#242321}
.fx-leg .s{color:#6E6A62;font-size:13.5px}
.fx-leg b{font-weight:700}
.fx-ring{position:fixed;z-index:9997;border:2.5px dashed #C8372D;border-radius:12px;pointer-events:none}
"""
def anno(page, nums, legend=None):
    """nums: [(n, x, y)] — 동그라미 가운데 좌표(CSS px, 화면 기준). legend: dict(x, y, w, head, rows=[(n|'' , html)])"""
    page.evaluate("""([css, nums, leg]) => {
      let st = document.getElementById('fx-css'); if (!st) { st = document.createElement('style'); st.id = 'fx-css'; document.head.appendChild(st); } st.textContent = css;
      document.querySelectorAll('.fx-n, .fx-leg, .fx-ring').forEach(e => e.remove());
      for (const [n, x, y] of nums) { const e = document.createElement('div'); e.className = 'fx-n'; e.textContent = n; e.style.left = (x - 13) + 'px'; e.style.top = (y - 13) + 'px'; document.body.appendChild(e); }
      if (leg) { const e = document.createElement('div'); e.className = 'fx-leg'; e.style.left = leg.x + 'px'; e.style.top = leg.y + 'px'; if (leg.w) e.style.width = leg.w + 'px';
        e.innerHTML = (leg.head ? `<div class="h">${leg.head}</div>` : '') + leg.rows.map(([n, h]) => `<div class="r">${n === '' ? '<span style="width:20px;flex:none"></span>' : `<i>${n}</i>`}<span>${h}</span></div>`).join(''); document.body.appendChild(e); }
    }""", [ANNO_CSS, nums, legend])

def ring(page, x, y, w, h):
    page.evaluate("""([x, y, w, h]) => { const e = document.createElement('div'); e.className = 'fx-ring'; Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); document.body.appendChild(e); }""", [x, y, w, h])

def rect(page, sel):
    return page.evaluate("""(s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }""", sel)

def shot(page, path, clip=None):
    page.screenshot(path=path, clip=clip) if clip else page.screenshot(path=path)
    return path
