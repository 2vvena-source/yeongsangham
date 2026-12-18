# 영상함 그림 도구(dev/fig) — v8.5 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep85.py → /tmp/vbox-fig/out/v8.5 그림 N - ….png
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test'))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test', 'v82.py'), encoding='utf-8').read().split("with sync_playwright() as pw:")[0])
from harness import paste
OUT = '/tmp/vbox-fig/out'; os.makedirs(OUT, exist_ok=True)
OV = """([marks, legend, region]) => { let L = document.getElementById('fig-ov'); if (L) L.remove(); L = document.createElement('div'); L.id = 'fig-ov'; L.style.cssText = 'position:fixed;inset:0;z-index:99999;pointer-events:none';
  for (const [n, x, y] of marks) { const c = document.createElement('span'); c.textContent = n; c.style.cssText = `position:fixed;left:${x - 12}px;top:${y - 12}px;width:24px;height:24px;border-radius:50%;background:#D94F3D;color:#fff;font:700 13px/24px var(--font-body);text-align:center;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.25)`; L.appendChild(c); }
  const g = document.createElement('div'); g.id = 'fig-lg'; g.style.cssText = `position:fixed;left:${region[0]}px;top:${region[3]}px;width:${region[2] - region[0]}px;padding:10px 14px 12px;background:#FBFAF7;border-top:1px solid #DDD7CC;font:500 12.5px/1.5 var(--font-body);color:#242321;display:flex;flex-direction:column;gap:4px;box-sizing:border-box`;
  g.innerHTML = legend.map((t, i) => `<div style="display:flex;gap:8px"><b style="flex:none;width:19px;height:19px;border-radius:50%;background:#D94F3D;color:#fff;font:700 11px/19px var(--font-body);text-align:center;margin-top:1px">${i + 1}</b><span>${t}</span></div>`).join(''); L.appendChild(g);
  document.body.appendChild(L); return g.offsetHeight; }"""
def R(W, sel):
    return W(f"(() => {{ const e = document.querySelector({sel!r}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }})()")
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v8.5 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
NOTIP = "document.getElementById('vb-tip') && (document.getElementById('vb-tip').style.display = 'none')"
QSEED = r"""(id) => { const w = S.items[id]; const nw = jcopy(w); const t = new Date(); const f = d => { const x = new Date(t.getFullYear(), t.getMonth(), t.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; };
  nw.pages = [{ id: 'p1', name: '', groups: [], qs: [
   { id: 'q1', t: '3화까지 고백 장면 쓰기', m: 1, lv: 7, due: f(3), b: '테라스에서 카일이 처음으로 이름을 부르는 장면. 감정선은 절제.', td: '테라스 장면 초고\n대사 다듬기\n3화 엔딩 훅과 잇기', n: '장갑 묘사를 꼭 넣을 것 — 2화 복선.', r: '좋아하는 케이크', p: '주말 하루 자유 시간 반납', star: 1 },
   { id: 'q2', t: '1화 퇴고', lv: 2, due: f(-1) },
   { id: 'q5', t: '표지 문구 세 개 뽑기', due: f(9) } ] }];
  nw.w = 368; nw.h = 640; tx(null, put => put('items', id, nw), { quiet: true }); }"""
# 배너에 넣을 그림 — 화면 안에서 그려(저녁 테라스) 창에 붙여넣음(파일이 필요 없게)
PIC = r"""async () => { const W = 1280, H = 760, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#26345C'); sky.addColorStop(.55, '#D68E78'); sky.addColorStop(1, '#F6D6AA'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,250,235,${.35 + rnd() * .45})`; const r = rnd() < .8 ? 1.1 : 2; g.beginPath(); g.arc(rnd() * W, rnd() * H * .42, r, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,244,214,.94)'; g.beginPath(); g.arc(W * .76, H * .2, 44, 0, 7); g.fill();
  g.fillStyle = '#584A68'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, H * .6 + Math.sin(x / 170) * H * .055 + Math.sin(x / 61) * H * .02); g.lineTo(W, H); g.fill();
  g.fillStyle = '#2E283A'; g.fillRect(0, H * .8, W, H * .2); g.fillStyle = '#463C54'; g.fillRect(0, H * .8 - 9, W, 9); g.fillStyle = '#221E2C'; for (let x = 0; x < W; x += 38) g.fillRect(x, H * .8, 7, H * .2);
  for (const fx of [.18, .5, .84]) for (const [r, a] of [[70, .1], [42, .2], [18, .92]]) { g.fillStyle = `rgba(255,214,140,${a})`; g.beginPath(); g.arc(W * fx, H * .7, r, 0, 7); g.fill(); }
  const bb = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); const dt = new DataTransfer(); dt.items.add(new File([bb], '테라스 저녁.jpg', { type: 'image/jpeg' }));
  (document.activeElement || document.body).dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1500}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()   # 높게 — 창 전체 + 범례가 잘리지 않게
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    W("() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important}'; document.head.appendChild(s); }")
    W("Box.open(false)"); page.wait_for_timeout(300)   # 영상함의 빈 구역에(퀘스트는 모든 존) — 위젯이 왼쪽 위에 온전히 보이게
    QS = W("() => Story.attach('quest', Canvas.curZone().id)"); page.wait_for_timeout(700); W(HIDE)
    Q = f'.wbw[data-wb="{QS}"]'
    mid = lambda r: ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)

    # 1 퀘스트 창 — 새 창(칸마다 다른 생김새)
    page.click(Q + ' .qs-add'); page.wait_for_timeout(500); page.mouse.move(5, 5); page.wait_for_timeout(200)
    d = R(W, '.dlg.qs-dlg'); bn = R(W, '.qs-bnadd'); hd = R(W, '.qs-hd'); pr = R(W, '.qs-props'); sb = R(W, '.qs-sec.k-b'); st = R(W, '.qs-sec.k-td'); sn = R(W, '.qs-sec.k-n'); ou = R(W, '.qs-out')
    L = d[0] - 20
    shot(page, W, '1 - 퀘스트 창 새 모양', [d[0] - 44, d[1] - 14, d[2] + 14, d[3] + 14],
         [(1, L, mid(bn)[1]), (2, L, mid(hd)[1]), (3, L, mid(pr)[1]), (4, L, (sb[1] + sn[3]) / 2), (5, L, mid(ou)[1])],
         ['맨 위 = 배너 그림 자리(눌러서 고르기 · 끌어 놓기 · 붙여넣기 — 안 넣어도 돼요)', '제목 = 큰 제목 글꼴 + 밑줄 · 앞의 아이콘은 메인 · 서브를 따라 바뀜', '종류 · 난이도(− Lv ＋) · 기한(누르면 전과 같은 작은 달력)', '<b>개요</b>(왼쪽 줄 선) · <b>할 일</b>(번호 줄) · <b>메모</b>(크림빛 쪽지) — 따로따로', '<b>보상</b> = 옅은 초록 칸 · <b>실패 시</b> = 옅은 빨강 칸(적는 글은 기본색)'])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # 2 퀘스트 창 — 채운 모습(배너 그림 · 할 일)
    W(QSEED, QS); page.wait_for_timeout(600); W(HIDE)
    W(f"() => {{ Quest.editQuest({QS!r}, 'q1'); }}"); page.wait_for_timeout(600)
    W(PIC); page.wait_for_timeout(1300)
    page.click('#f-td .qs-tdr.new textarea'); page.keyboard.type('소리 내어 읽기'); page.wait_for_timeout(200)
    bp = R(W, '.qs-bnp'); page.mouse.move(*mid(bp)); page.wait_for_timeout(300)
    d = R(W, '.dlg.qs-dlg'); bb = R(W, '.qs-bnb'); bh = R(W, '.qs-bnh'); r4 = R(W, '#f-td .qs-tdr:nth-child(4)'); nw = R(W, '#f-td .qs-tdr.new'); L = d[0] - 20
    shot(page, W, '2 - 퀘스트 창 배너 그림과 할 일', [d[0] - 44, d[1] - 14, d[2] + 14, d[3] + 14],
         [(1, mid(bh)[0], bh[1] - 16), (2, mid(bb)[0], bb[1] - 16), (3, L, mid(r4)[1]), (4, L, mid(nw)[1])],
         ['배너 그림 — 그림을 끌어서 보이는 자리를 맞춰요(위아래)', '그림에 마우스를 올리면 [바꾸기] · [빼기]', '할 일은 한 줄에 하나 — Enter = 다음 줄 · 빈 줄에서 ← 지우기 = 줄 지움 · 줄 끝의 ×', '맨 아래는 늘 새 줄 칸 — 여러 줄을 붙여넣으면 줄마다 나뉘어요'])
    page.mouse.move(5, 5); page.click('.dlg .ibtn.primary'); page.wait_for_timeout(1000); W(HIDE)

    # 3 위젯 — 펼친 퀘스트(배너 · 개요 · 할 일 · 메모 · 보상 · 실패 시 글자 색)
    W("Canvas.select(null)"); page.click(Q + ' .qs-q[data-q="q1"] .qs-t'); page.wait_for_timeout(600); page.mouse.move(5, 5); page.wait_for_timeout(250)
    w = R(W, Q); wb = R(W, Q + ' .qs-bn'); td = R(W, Q + ' .qs-td'); me = R(W, Q + ' .qs-memo'); rw = R(W, Q + ' .qs-rw i'); pn = R(W, Q + ' .qs-pn i')
    shot(page, W, '3 - 펼친 퀘스트 보상과 실패 시 색', [w[0] - 60, w[1] - 14, w[2] + 60, w[3] + 14],
         [(1, w[0] - 22, mid(wb)[1]), (2, w[0] - 22, mid(td)[1]), (3, w[0] - 22, mid(me)[1]), (4, w[2] + 22, (rw[1] + pn[3]) / 2)],
         ['줄을 누르면 펼쳐져요 — 맨 위에 배너 그림', '개요 아래 할 일(번호 줄)', '메모는 크림빛 쪽지로', '<b>보상</b> 글자 = 옅은 초록 · <b>실패 시</b> 글자 = 옅은 빨강 — 적은 글은 기본색'])
    b.close()
