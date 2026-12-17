# 영상함 그림 도구(dev/fig) — 견본: 화 보드 다른 모양 ‘설렘 곡선 보드’(작가 12/17 13:29 ‘화 보드를 다른 스타일로 할 만한 게 있을까요 —
#   지금은 너무 흔한 디자인’ → v8.2 보고의 ★ 아이디어 → 12/18 01:11 ‘일단 견본 그림부터 그려 주세요’). 앱 코드는 그대로 — 그림만.
#   빨랫줄 = 화 차례 · 화마다 집게에 원고 카드(길이 = 글자 수 · 집게 색 = 상태) · 줄 위에 설렘 온도(1~5) 곡선 · 카드 뒤에 곁 메모.
#   그림 1 전체 · 2 온도 정하기 · 3 열두 화 리듬 한눈에
# 쓰는 법(cd dev/fig): python3 pic83.py → /tmp/vbox-fig/out/v8.3 견본 N - ….png
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test'))
from harness import URL, install_routes, _serve
from playwright.sync_api import sync_playwright
OUT = '/tmp/vbox-fig/out'; os.makedirs(OUT, exist_ok=True)
def esc(s): return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
ST = {'draft': ('#A39E95', '초안'), 'write': ('#337EA9', '쓰는 중'), 'edit': ('#CB912F', '다듬는 중'), 'done': ('#448361', '완성')}
HEART = 'M0 3.2C0-.6 4.6-1.6 6 1.6 7.4-1.6 12-.6 12 3.2 12 7 6 10.6 6 10.6S0 7 0 3.2z'
CSS = """
*{box-sizing:border-box} body{margin:0;background:#E9E6DF}
.fig{position:relative;width:800px;background:var(--desk,#ECE9E1);font-family:var(--font-body);color:var(--ink);padding:0 0 14px}
.bar{display:flex;align-items:center;gap:10px;height:52px;padding:0 18px;border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--paper-3) 40%,var(--desk))}
.bar h3{margin:0;font:400 19px/1 var(--font-title);color:var(--ink)}
.bar .sub{font:500 12px/1 var(--font-body);color:var(--ink-3)}
.seg{margin-left:auto;display:inline-flex;padding:2px;border-radius:9px;background:color-mix(in srgb,var(--paper-3) 80%,var(--sheet));box-shadow:inset 0 0 0 1px rgba(0,0,0,.05)}
.seg span{height:26px;padding:0 11px;border-radius:7px;font:600 12px/26px var(--font-body);color:var(--ink-3)}
.seg span.on{background:var(--sheet);color:var(--ink);box-shadow:0 1px 3px rgba(40,34,20,.14)}
.board{position:relative;margin:14px 14px 0;border-radius:14px;background:var(--paper);border:1px solid var(--line);overflow:hidden;
  background-image:linear-gradient(color-mix(in srgb,var(--ink) 4%,transparent) 1px,transparent 1px);background-size:100% 28px}
.board svg.g{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.axis{position:absolute;left:12px;font:600 10px/1 var(--font-body);color:#C8607A;opacity:.8}
.card{position:absolute;width:104px;border-radius:4px 4px 8px 8px;background:var(--sheet);border:1px solid color-mix(in srgb,var(--ink) 13%,var(--line));box-shadow:0 6px 14px rgba(40,34,20,.12),0 1px 2px rgba(40,34,20,.08);padding:16px 9px 8px;transform-origin:50% 0}
.card .no{font:700 13px/1 var(--font-body)} .card .sb{font:500 10px/1.3 var(--font-body);color:var(--ink-2);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.card .ln{margin-top:9px;display:flex!important;flex-direction:column;gap:6px}.card .ln i{display:block!important;height:3px!important;border-radius:2px;background:rgba(36,35,33,.12)!important}
.card .ct{position:absolute;left:9px;bottom:7px;font:600 9.5px/1 var(--font-body);color:var(--ink-3)}
.card .chip{display:inline-flex;align-items:center;gap:3px;margin-top:6px;height:15px;padding:0 6px;border-radius:999px;font:600 9px/15px var(--font-body);border:1px solid}
.pin{position:absolute;width:14px;height:30px;border-radius:3px;box-shadow:0 2px 3px rgba(0,0,0,.18);z-index:3}
.pin::after{content:'';position:absolute;left:3px;right:3px;top:12px;height:3px;border-radius:2px;background:rgba(255,255,255,.55)}
.memo{position:absolute;padding:7px 9px;border-radius:3px;font:20px/1.05 var(--font-note);color:#5A4A33;box-shadow:0 3px 8px rgba(40,34,20,.12)}
.tag{position:absolute;padding:4px 10px 4px 14px;border-radius:2px 6px 6px 2px;clip-path:polygon(8px 0,100% 0,100% 100%,8px 100%,0 50%);font:600 11px/1.3 var(--font-body)}
.sw{position:absolute;display:grid;grid-template-columns:repeat(2,18px);gap:3px;padding:5px;border-radius:5px;background:var(--sheet);box-shadow:0 3px 8px rgba(40,34,20,.14)}
.sw i{display:block;height:18px;border-radius:3px}
.pt{position:absolute;transform:translate(-50%,-50%);font:700 11px/1 var(--font-body);color:#fff;z-index:4}
.peak{position:absolute;transform:translate(-50%,-100%);padding:3px 8px;border-radius:7px;background:#C8607A;color:#fff;font:600 11px/1.2 var(--font-body);white-space:nowrap;box-shadow:0 3px 8px rgba(200,96,122,.35)}
.peak::after{content:'';position:absolute;left:50%;bottom:-4px;margin-left:-4px;border:4px solid transparent;border-bottom:0;border-top-color:#C8607A}
.num{position:absolute;width:24px;height:24px;border-radius:50%;background:#D94F3D;color:#fff;font:700 13px/24px var(--font-body);text-align:center;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.25);z-index:20}
.legend{margin:12px 14px 0;padding:10px 14px;border-radius:12px;background:var(--sheet);border:1px solid var(--line);display:grid;grid-template-columns:1fr 1fr;gap:7px 18px;font:500 12.5px/1.45 var(--font-body);color:var(--ink)}
.legend div{display:flex;gap:8px;align-items:flex-start}.legend b{flex:none;display:inline-block;width:19px;height:19px;border-radius:50%;background:#D94F3D;color:#fff;font:700 11px/19px var(--font-body);text-align:center;margin-top:1px}
.legend.one{grid-template-columns:1fr}
.tipbox{position:absolute;z-index:15;padding:9px 11px;border-radius:11px;background:var(--sheet);border:1px solid var(--line-2);box-shadow:0 10px 26px rgba(40,34,20,.18);font:500 11.5px/1.4 var(--font-body)}
.tipbox .h{font:700 12px/1 var(--font-body);display:flex;align-items:center;gap:6px}
.hearts{display:flex;gap:4px;margin:8px 0 6px}.hearts svg{width:19px;height:17px}
.warn{position:absolute;z-index:6;padding:5px 9px;border-radius:8px;background:color-mix(in srgb,var(--n-yellow) 18%,var(--sheet));border:1px solid color-mix(in srgb,var(--n-yellow) 45%,var(--line));color:#8A5A0A;font:600 11px/1.3 var(--font-body);white-space:nowrap}
.zone{position:absolute;border-radius:10px;background:color-mix(in srgb,#C8607A 7%,transparent);border:1.5px dashed color-mix(in srgb,#C8607A 40%,transparent)}
.zone span{position:absolute;left:8px;top:6px;font:600 10.5px/1 var(--font-body);color:#B04E68}
"""
def sag(x, L, x0=30, x1=770, s=18):
    m = (x0 + x1) / 2; h = (x1 - x0) / 2
    return L + s * (1 - ((x - m) / h) ** 2)
def smooth(pts):
    if len(pts) < 2: return ''
    d = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i > 0 else pts[i]; p1 = pts[i]; p2 = pts[i + 1]; p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6); c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f' C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}'
    return d
def heart(x, y, s=1.4, fill='#C8607A', stroke='#fff'):
    return f'<path d="{HEART}" transform="translate({x - 6 * s:.1f} {y - 5.2 * s:.1f}) scale({s})" fill="{fill}" stroke="{stroke}" stroke-width="{1.4 / s:.2f}"/>'

def board(hwas, H=470, L=232, top=44, step=34, cardw=104, xs=None, small=False, extra='', svgx=''):
    n = len(hwas); xs = xs or [80 + i * ((640) / max(1, n - 1)) for i in range(n)]
    pts = [(x, top + (5 - h['t']) * step) for x, h in zip(xs, hwas)]
    svg = f'<svg class="g" viewBox="0 0 772 {H}" preserveAspectRatio="none">'
    for t in range(1, 6):
        y = top + (5 - t) * step; svg += f'<line x1="40" x2="760" y1="{y}" y2="{y}" stroke="#C8607A" stroke-opacity="{0.10 if t != 3 else 0.18}" stroke-dasharray="{"2 5" if t != 3 else "0"}"/>'
    area = smooth(pts) + f' L{pts[-1][0]:.1f} {top + 4 * step + 14} L{pts[0][0]:.1f} {top + 4 * step + 14} Z'
    svg += f'<defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7A4B5" stop-opacity=".45"/><stop offset="1" stop-color="#E7A4B5" stop-opacity="0"/></linearGradient></defs>'
    svg += f'<path d="{area}" fill="url(#ar)"/><path d="{smooth(pts)}" fill="none" stroke="#C8607A" stroke-width="2.6" stroke-linecap="round"/>'
    for (x, y), h in zip(pts, hwas):
        svg += f'<line x1="{x:.1f}" x2="{x:.1f}" y1="{y + 10:.1f}" y2="{sag(x, L) - 2:.1f}" stroke="#C8607A" stroke-opacity=".22" stroke-dasharray="2 4"/>'
    svg += svgx
    xsl = [30 + i * 7.4 for i in range(101)]
    svg += '<path d="' + 'M' + ' L'.join(f'{x:.1f} {sag(x, L):.1f}' for x in xsl) + '" fill="none" stroke="#9C8A6E" stroke-width="2" stroke-linecap="round"/>'
    svg += f'<circle cx="30" cy="{L}" r="5" fill="#8A7A60"/><circle cx="770" cy="{L}" r="5" fill="#8A7A60"/>'
    for (x, y), h in zip(pts, hwas): svg += heart(x, y, 1.75 if h['t'] >= 4 else 1.45)
    svg += '</svg>'
    html = f'<div class="board" style="height:{H}px">{svg}'
    for t in range(1, 6): html += f'<span class="axis" style="top:{top + (5 - t) * step - 5}px">{"♥" * 1} {t}</span>'
    for (x, y), h in zip(pts, hwas):
        py = sag(x, L)
        cw = cardw if not small else 52; ch = max(56 if small else 92, min(230 if not small else 130, (h['c'] / 5000) * (200 if not small else 112)))
        col, lab = ST[h['st']]
        rot = ((hash(h['no']) % 5) - 2) * 0.9
        for m in h.get('memos', []):
            html += m(x, py, ch)
        lines = ''.join(f'<i style="width:{w}%"></i>' for w in ([92, 86, 95, 70, 88, 64, 90, 80, 58][:max(2, int(ch / 24))]))
        if small:
            html += f'<div class="card" style="left:{x - cw / 2:.1f}px;top:{py + 8:.1f}px;width:{cw}px;height:{ch:.0f}px;padding:13px 6px 6px;transform:rotate({rot}deg)"><div class="no" style="font-size:11px">{esc(h["no"])}</div><div class="ln">{''.join(f'<i style="width:{w}%"></i>' for w in [90, 76, 86, 62][:max(1, int(ch / 34))])}</div></div>'
        else:
            html += f'<div class="card" style="left:{x - cw / 2:.1f}px;top:{py + 8:.1f}px;height:{ch:.0f}px;transform:rotate({rot}deg)"><div class="no">{esc(h["no"])}</div><div class="sb">{esc(h["sub"])}</div><span class="chip" style="color:{col};border-color:{col}55;background:{col}14">{lab}</span><div class="ln">{lines}</div><span class="ct">{h["c"]:,}자</span></div>'
        html += f'<div class="pin" style="left:{x - 7:.1f}px;top:{py - 13:.1f}px;background:{col};{"height:24px;width:11px;" if small else ""}"></div>'
    html += extra + '</div>'
    return html, pts, xs

def Y(py, ch, dy): return py + (ch + 8 + float(dy[1:]) if isinstance(dy, str) else dy)
def memo(dx, dy, txt, bg='#F7EBC6', rot=-6, w=None):
    return lambda x, py, ch=0: f'<div class="memo" style="left:{x + dx:.1f}px;top:{Y(py, ch, dy):.1f}px;background:{bg};transform:rotate({rot}deg);{f"width:{w}px;" if w else ""}">{esc(txt)}</div>'
def tagm(dx, dy, txt, bg, fg, rot=5):
    return lambda x, py, ch=0: f'<div class="tag" style="left:{x + dx:.1f}px;top:{Y(py, ch, dy):.1f}px;background:{bg};color:{fg};transform:rotate({rot}deg)">{esc(txt)}</div>'
def swm(dx, dy, cs, rot=-4):
    return lambda x, py, ch=0: f'<div class="sw" style="left:{x + dx:.1f}px;top:{Y(py, ch, dy):.1f}px;transform:rotate({rot}deg)">{"".join(f"<i style=background:{c}></i>" for c in cs)}</div>'
def num(n, x, y): return f'<span class="num" style="left:{x - 12:.0f}px;top:{y - 12:.0f}px">{n}</span>'
def page(title, sub, body, legend, one=False):
    lg = ''.join(f'<div><b>{i + 1}</b><span>{t}</span></div>' for i, t in enumerate(legend))
    return f'<style>{CSS}</style><div class="fig" id="fig"><div class="bar"><h3>{esc(title)}</h3><span class="sub">{esc(sub)}</span><div class="seg"><span>세로 칸</span><span class="on">설렘 곡선</span></div></div>{body}<div class="legend{" one" if one else ""}">{lg}</div></div>'

H1 = [
    {'no': '1화', 'sub': '파혼과 제안', 't': 2, 'c': 4820, 'st': 'done', 'memos': [memo(-44, 'b12', '울지 않더군', rot=-5, w=92)]},
    {'no': '2화', 'sub': '대공저의 밤', 't': 3, 'c': 5140, 'st': 'done', 'memos': [swm(-24, 'b12', ['#1F2A44', '#7A3E5C', '#C9A24A', '#E8D8C4'], rot=4)]},
    {'no': '3화', 'sub': '계약서의 빈칸', 't': 2, 'c': 3900, 'st': 'edit', 'memos': [tagm(-30, 'b14', '은 펜', '#F3EBC0', '#6B5813', -4)]},
    {'no': '4화', 'sub': '손목', 't': 4, 'c': 5050, 'st': 'edit', 'memos': [memo(-40, 'b12', '처음 이름', rot=4, w=84)]},
    {'no': '5화', 'sub': '서재의 불빛', 't': 3, 'c': 2650, 'st': 'write', 'memos': [tagm(-48, 'b14', '새벽 두 시', '#D9E6F3', '#2A4B70', 4)]},
    {'no': '6화', 'sub': '테라스 고백', 't': 5, 'c': 1200, 'st': 'draft', 'memos': [memo(-58, 'b16', '여기서 터진다!', bg='#F5D9DF', rot=-5, w=104)]},
]

def fig1():
    body, pts, xs = board(H1, H=560)
    x6, y6 = pts[5]
    body = body.replace('</div>\n', '</div>\n', 1)
    extra = f'<span class="peak" style="left:{x6:.0f}px;top:{y6 - 16:.0f}px">♥ 5 · 고백</span>'
    extra += num(1, 744, sag(744, 232) - 22) + num(2, pts[3][0] + 26, pts[3][1] - 18) + num(3, xs[4] + 30, sag(xs[4], 232) - 26) + num(4, xs[1] + 48, 520)
    body = body[:-6] + extra + '</div>'
    return page('1권 화 보드', '화 6 · 원고 22,760자', body, [
        '빨랫줄 = 화 차례 — 왼쪽부터 1화 · 2화 … 끌어서 순서도 바꿔요',
        '줄 위의 분홍 곡선 = 화마다 <b style="all:unset;font-weight:700">설렘 온도</b>(♥1~5) — 터지는 화가 한눈에',
        '집게에 원고 카드 — 카드 길이 = 글자 수 · 집게 색 = 상태(초안 · 쓰는 중 · 다듬는 중 · 완성)',
        '카드 아래에 그 화의 곁 메모(조각글 · 무드보드 · 키워드)가 같이 매달려요'])

def fig2():
    hw = [dict(h) for h in H1[2:5]]
    for h in hw: h['memos'] = []
    xs = [150, 400, 650]
    body, pts, _ = board(hw, H=610, L=372, top=186, step=36, xs=xs)
    x, y = pts[1]
    hearts = ''.join(f'<svg viewBox="-1 -1 14 13"><path d="{HEART}" fill="{"#C8607A" if i < 4 else "none"}" stroke="#C8607A" stroke-width="1.3"/></svg>' for i in range(5))
    extra = f'<div class="tipbox" style="left:{x - 118:.0f}px;top:14px;width:236px"><div class="h"><span style="color:#C8607A">♥</span>4화 설렘 온도 · 4</div><div class="hearts">{hearts}</div><div style="font:20px/1.15 var(--font-note);color:#7A4456;padding:6px 8px;border-radius:7px;background:#FBEFF2">손목을 잡는다 — 처음으로 이름을 부름</div><div style="margin-top:6px;color:var(--ink-3);font-size:10.5px">점을 위아래로 끌거나 하트를 눌러요</div></div>'
    extra += f'<div style="position:absolute;left:{x - 13:.0f}px;top:{y - 70:.0f}px;width:26px;height:140px;border-radius:13px;border:1.5px dashed #C8607A;opacity:.55"></div>'
    extra += num(1, x - 34, y - 40) + num(2, x + 118 + 20, 14 + 50) + num(3, x + 118 + 20, 14 + 96) + num(4, pts[0][0] + 44, pts[0][1] + 30)
    body = body[:-6] + extra + '</div>'
    return page('설렘 온도 정하기', '3화 ~ 5화 확대', body, [
        '곡선의 점을 위아래로 끌면 온도가 바뀌어요(♥1~5 — 칸에 딱딱)',
        '하트 다섯 개를 눌러도 돼요 — 곡선이 바로 따라 움직여요',
        '한 줄 메모 = 왜 설레는지(마우스를 올리면 말풍선으로)',
        '온도는 화마다 따로 저장 — 상태 · 글자 수와는 별개'])

def fig3():
    T = [2, 3, 2, 4, 3, 4, 2, 2, 2, 4, 5, 3]
    C = [4800, 5100, 3900, 5050, 4700, 5200, 3100, 2900, 3300, 4900, 5600, 4200]
    S_ = ['done'] * 6 + ['edit', 'edit', 'write', 'write', 'draft', 'draft']
    hw = [{'no': f'{i + 1}화', 'sub': '', 't': T[i], 'c': C[i], 'st': S_[i]} for i in range(12)]
    xs = [58 + i * 59 for i in range(12)]
    body, pts, _ = board(hw, H=430, L=226, top=42, step=34, xs=xs, small=True)
    extra = f'<div class="zone" style="left:{xs[3] - 26}px;top:30px;width:{xs[5] - xs[3] + 52}px;height:128px"><span>밀당 구간</span></div>'
    extra += f'<div class="warn" style="left:{xs[6] - 24}px;top:{pts[7][1] + 16:.0f}px">7~9화 ♥2 이하 셋 — 숨 고르기 맞나요?</div>'
    extra += f'<span class="peak" style="left:{pts[10][0]:.0f}px;top:{pts[10][1] - 16:.0f}px">♛ 11화</span>'
    extra += num(1, xs[6] - 36, pts[7][1] + 28) + num(2, pts[10][0] + 40, pts[10][1] - 30) + num(3, xs[3] - 40, 44) + num(4, xs[7], 406)
    body = body[:-6] + extra + '</div>'
    return page('1권 리듬 한눈에', '12화 · 줄여 보기', body, [
        '온도가 낮은 화가 길게 이어지면 노란 말로 살짝 알려 줘요(고칠지는 작가 몫)',
        '가장 높은 화에 왕관 — 클라이맥스가 어디인지',
        '오르락내리락이 촘촘한 곳 = 밀당 구간(분홍 점선)',
        '카드 길이로 분량 리듬도 — 짧은 화가 몰린 곳이 보여요'])

if __name__ == '__main__':
    with sync_playwright() as pw:
        _serve(); b = pw.chromium.launch()
        ctx = b.new_context(viewport={'width': 900, 'height': 900}, device_scale_factor=2); install_routes(ctx); page_ = ctx.new_page()
        page_.goto(URL); page_.wait_for_timeout(1500)
        for i, (fn, name) in enumerate([(fig1, '설렘 곡선 보드 전체'), (fig2, '설렘 온도 정하기'), (fig3, '열두 화 리듬 한눈에')], 1):
            page_.evaluate("(h) => { document.body.className = ''; document.body.innerHTML = h; }", fn()); page_.wait_for_timeout(500)
            page_.locator('#fig').screenshot(path=os.path.join(OUT, f'v8.3 견본 {i} - {name}.png'))
            print('saved', i, name)
        b.close()
