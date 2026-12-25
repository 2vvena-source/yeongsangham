# 영상함 그림 도구(dev/fig) — v9.11 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep911.py [번호 …] → /tmp/vbox-fig/out/v9.11 그림 NN - ….png   (책 속 글 · 그림 · 스티커 파일은 전부 지어낸 예시)
#   책 편집:  1 [편집]을 켠 책(손잡이 · 도구 줄 · ＋ · 편집 띠)   2 넣기 창(카드 열일곱 + 뺀 틀 조각 다시 넣기)   3 꾸민 쪽(보기 — 구분선 · 붙임쪽지 · 할 일 · 꼬리표 · 의뢰 카드 · 붙인 도장)
#            9 그림 자르기   10 쪽 꾸미기(종이 색 · 테)
#   구분선 · 스티커:  4 구분선 창(기본 열둘 · 내 구분선 — PNG · SVG 파일 · 놓는 법)   5 스티커 서랍   6 붙인 스티커의 도구 줄
#   스티커 제작:  7 조각 고쳐 만들기(색 · 굵기 · 투명도 · 크기 · 돌리기 · 글자 · 조각 더하기)   8 Claude에게 맡기기(주문서 → 받은 SVG 붙여넣기)
import os, sys, zlib, struct, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep92.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep91 · rep90 도구 + drag · mid
ONLY = set(sys.argv[1:])
def want(*n): return not ONLY or any(str(x) in ONLY for x in n)
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.11 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
def box(W, sel, pad=30):
    r = R(W, sel); return [max(0, r[0] - pad), max(0, r[1] - pad), r[2] + pad, r[3] + pad]
RJ = lambda W, js, a=None: W("(a) => { const e = (" + js + ")(a); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }", a)
LAST = "[...document.querySelectorAll('.backdrop .dlg')].pop()"
def dlg(W, pad=30): r = RJ(W, "() => " + LAST); return [max(0, r[0] - pad), max(0, r[1] - pad), r[2] + pad, r[3] + pad]
def ok(page): page.evaluate("(() => { const d = " + LAST + "; d.querySelector('.ibtn.primary').click(); })()"); page.wait_for_timeout(450)
def add(page, t, ms=450): page.click('.bk-zadd'); page.wait_for_timeout(350); page.click(f'.zl-pal button[data-t="{t}"]'); page.wait_for_timeout(ms)
def selz(page, side, zid, ms=250): page.evaluate("([s, id]) => { const e = [...document.querySelectorAll(`.dx-pg.${s} .zb`)].find(x => x.dataset.zid === id); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + 3, clientY: r.top + 3 })); }", [side, zid]); page.wait_for_timeout(ms)
def idof(W, side, kind, nth=0): return W("([s, k, n]) => [...document.querySelectorAll(`.dx-pg.${s} .zb.zb-${k}`)][n].dataset.zid", [side, kind, nth])
def _png(w, h, px):
    raw = b''.join(b'\x00' + b''.join(bytes(px(x, y)) for x in range(w)) for y in range(h))
    ck = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + ck(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) + ck(b'IDAT', zlib.compress(raw)) + ck(b'IEND', b'')
TMP = tempfile.mkdtemp(prefix='fig911-')
SVG_FILE = os.path.join(TMP, '하트 구분선.svg'); PNG_FILE = os.path.join(TMP, '마름모 띠.png')
open(SVG_FILE, 'w', encoding='utf-8').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 24" fill="none" stroke="#B4523F" stroke-width="1.4" stroke-linecap="round"><path d="M4 12H94M146 12H236"/><path d="M120 20c-7.500-4.900-10.500-8.400-10.500-12 0-3 2.300-4.800 4.800-4.800 2.100 0 4.100 1.200 5.700 3.400 1.600-2.200 3.600-3.400 5.700-3.400 2.500 0 4.800 1.800 4.800 4.800 0 3.600-3 7.100-10.500 12z" fill="#B4523F" stroke="none"/><circle cx="101" cy="12" r="1.4" fill="#B4523F" stroke="none"/><circle cx="139" cy="12" r="1.4" fill="#B4523F" stroke="none"/></svg>')
def _dia(x, y):   # 마름모가 이어지는 띠(투명 바탕)
    cx = (x % 20) - 10; cy = y - 9; d = abs(cx) + abs(cy)
    return (58, 91, 160, 255) if d <= 6 else (58, 91, 160, 110) if d <= 8 else (0, 0, 0, 0)
open(PNG_FILE, 'wb').write(_png(240, 18, _dia))
# 그림 조각에 넣을 예시 그림(노을 지는 온실 창 — 지어낸 것)
SCENE = """async () => { const c = document.createElement('canvas'); c.width = 960; c.height = 640; const g = c.getContext('2d');
  let s = g.createLinearGradient(0, 0, 0, 640); s.addColorStop(0, '#2C3552'); s.addColorStop(.55, '#C9785A'); s.addColorStop(1, '#F2C48D'); g.fillStyle = s; g.fillRect(0, 0, 960, 640);
  g.fillStyle = '#F7E3B0'; g.beginPath(); g.arc(660, 400, 70, 0, 7); g.fill();
  g.fillStyle = '#1F2233'; g.beginPath(); g.moveTo(0, 520); g.bezierCurveTo(240, 430, 420, 560, 640, 500); g.bezierCurveTo(780, 465, 880, 520, 960, 490); g.lineTo(960, 640); g.lineTo(0, 640); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; for (let x = 120; x < 960; x += 240) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); } g.beginPath(); g.moveTo(0, 210); g.lineTo(960, 210); g.stroke();
  g.fillStyle = '#14162180'; g.beginPath(); g.ellipse(300, 470, 34, 44, 0, 0, 7); g.fill(); g.fillRect(268, 500, 64, 140); g.beginPath(); g.ellipse(400, 485, 30, 40, 0, 0, 7); g.fill(); g.fillRect(372, 512, 58, 128);
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); const f = new File([b], '온실의 저녁.jpg', { type: 'image/jpeg' }); const dt = new DataTransfer(); dt.items.add(f); document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"""
REPLY = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M60.0 10.0L62.3 8.3L64.6 7.3L67.0 7.1L69.2 7.9L71.2 9.5L72.9 11.7L74.5 13.9L76.1 15.8L77.8 16.9L79.9 17.4L82.3 17.2L85.0 16.7L87.8 16.4L90.4 16.6L92.5 17.6L94.0 19.4L94.9 21.9L95.4 24.6L95.6 27.4L96.0 29.8L97.0 31.6L98.5 33.0L100.7 34.0L103.3 35.0L105.9 36.1L108.0 37.6L109.3 39.6L109.8 41.9L109.3 44.5L108.3 47.1L107.2 49.5L106.3 51.8L106.2 53.9L106.9 55.9L108.3 57.9L110.0 60.0L111.7 62.3L112.7 64.6L112.9 67.0L112.1 69.2L110.5 71.2L108.3 72.9L106.1 74.5L104.2 76.1L103.1 77.8L102.6 79.9L102.8 82.3L103.3 85.0L103.6 87.8L103.4 90.4L102.4 92.5L100.6 94.0L98.1 94.9L95.4 95.4L92.6 95.6L90.2 96.0L88.4 97.0L87.0 98.5L86.0 100.7L85.0 103.3L83.9 105.9L82.4 108.0L80.4 109.3L78.1 109.8L75.5 109.3L72.9 108.3L70.5 107.2L68.2 106.3L66.1 106.2L64.1 106.9L62.1 108.3L60.0 110.0L57.7 111.7L55.4 112.7L53.0 112.9L50.8 112.1L48.8 110.5L47.1 108.3L45.5 106.1L43.9 104.2L42.2 103.1L40.1 102.6L37.7 102.8L35.0 103.3L32.2 103.6L29.6 103.4L27.5 102.4L26.0 100.6L25.1 98.1L24.6 95.4L24.4 92.6L24.0 90.2L23.0 88.4L21.5 87.0L19.3 86.0L16.7 85.0L14.1 83.9L12.0 82.4L10.7 80.4L10.2 78.1L10.7 75.5L11.7 72.9L12.8 70.5L13.7 68.2L13.8 66.1L13.1 64.1L11.7 62.1L10.0 60.0L8.3 57.7L7.3 55.4L7.1 53.0L7.9 50.8L9.5 48.8L11.7 47.1L13.9 45.5L15.8 43.9L16.9 42.2L17.4 40.1L17.2 37.7L16.7 35.0L16.4 32.2L16.6 29.6L17.6 27.5L19.4 26.0L21.9 25.1L24.6 24.6L27.4 24.4L29.8 24.0L31.6 23.0L33.0 21.5L34.0 19.3L35.0 16.7L36.1 14.1L37.6 12.0L39.6 10.7L41.9 10.2L44.5 10.7L47.1 11.7L49.5 12.8L51.8 13.7L53.9 13.8L55.9 13.1L57.9 11.7z" stroke-width="2.6"/><circle cx="60" cy="60" r="39" stroke-width="1.1" stroke-dasharray="3 4"/><text x="60" y="58" text-anchor="middle" font-size="24" font-weight="700" font-family="\'Noto Serif KR\',serif" fill="currentColor" stroke="none">설렘</text><text x="60" y="80" text-anchor="middle" font-size="12" font-weight="700" font-family="\'Noto Serif KR\',serif" fill="currentColor" stroke="none">주의</text></svg>'

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2, accept_downloads=True); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('input')"); page.wait_for_timeout(900)
    z = W("Canvas.curZone().id"); w = W("(z) => Book.create(z, 'mag', { open: false, name: '손끝 수첩' })", z); page.wait_for_timeout(500)
    W("(w) => Book.open(w)", w); page.wait_for_timeout(800); page.click('.bk-fillsmp'); page.wait_for_timeout(900)
    dx = lambda pad=14: (lambda r: [r[0] - pad, max(0, r[1] - pad), r[2] + pad, r[3] + pad])(R(W, '.dx.bk'))
    page.click('.bk-zed'); page.wait_for_timeout(500)

    # ---- 1 [편집]을 켠 책
    if want(1):
        selz(page, 'l', 'f:mean'); page.wait_for_timeout(200)
        zed = R(W, '.bk-zed'); bar = R(W, '.bk-zbar'); gp = R(W, '.zb.sel > .zb-grip'); tl = R(W, '.zb.sel .zb-tools'); ins = R(W, '.zb.sel > .zb-ins'); ad = R(W, '.bk-zadd'); sk = R(W, '.bk-zstk'); pp = R(W, '.bk-zpaper'); un = R(W, '.bk-zundo'); en = R(W, '.bk-zend'); rp = RJ(W, "() => document.querySelector('.dx-pg.r .zb')")
        shot(page, W, '01 - 책의 편집', dx(),
             [(1, mid(zed)[0], zed[1] - 14), (2, gp[0] - 16, mid(gp)[1]), (3, tl[0] - 16, mid(tl)[1]), (4, ins[2] + 16, mid(ins)[1]), (5, mid(ad)[0], ad[3] + 16), (6, mid(sk)[0], sk[3] + 16), (7, mid(pp)[0], pp[3] + 16), (8, mid(un)[0], un[3] + 16), (9, rp[0] + 40, rp[1] + 50)],
             ['<b>윗줄의 [편집]</b> — 켜면 지금 보던 쪽이 그대로 <b>조각</b>으로 나뉘어요. 틀 여섯 가지(사전 · 인물 잡지 · 잡지 · 퀘스트 수첩 · 구상 노트 · 빈 책) 어디서나 같아요',
              '<b>손잡이</b> — 조각을 눌러 고르고, 끌어서 차례를 바꿔요. 새로 넣은 조각은 옆 쪽으로도 넘어가요(틀의 조각은 제 쪽 안에서만)',
              '<b>고른 조각의 도구 줄</b> — 틀의 글 칸: <b>[서식 쓰기]</b>(글 조각으로 바꿔 굵게 · 색 · 형광펜을 줌) · 반쪽 폭 · 이 쪽에서 빼기(적어 둔 글은 남아요). 넣은 조각: 글자 크기 · 줄 맞춤 · 두 단 · 하나 더 · 지우기 …',
              '<b>조각 아래 ＋</b> — 바로 그 아래에 끼워 넣어요',
              '<b>[＋ 넣기]</b> — 넣을 조각을 그림 카드로 골라요(그림 02)',
              '<b>[스티커]</b> — 스티커 서랍: 구분선 · 도장 · 스티커(그림 05)',
              '<b>[쪽 꾸미기]</b> — 종이 색 · 테(그림 10)',
              '<b>[되돌리기]</b> — Ctrl+Z와 같아요. [끝]이나 Esc로 편집을 마쳐요',
              '<b>오른쪽 쪽도 조각</b> — 그림 · 장 띠 · 한 줄 · 칸. 꾸민 것은 그 쪽(표제 · 장)에만 적용되고, 손대지 않은 쪽은 전과 똑같아요'])
        page.keyboard.press('Escape'); page.wait_for_timeout(200); page.click('.bk-zed') if not W("document.querySelector('.dx').classList.contains('bk-zm')") else None; page.wait_for_timeout(300)

    # ---- 2 넣기 창(뺀 틀 조각 다시 넣기까지)
    if want(2):
        selz(page, 'l', 'f:say'); page.click('.zb.sel .zb-tools [data-zo="drop"]'); page.wait_for_timeout(400); selz(page, 'l', 'f:mean')
        page.click('.bk-zadd'); page.wait_for_timeout(500)
        g = W("[...document.querySelectorAll('.zl-pal h5')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })"); sc = R(W, '.zl-pal button[data-t="~stk"]')
        shot(page, W, '02 - 넣기 창', dlg(W),
             [(1, g[0][0] - 16, mid(g[0])[1]), (2, g[1][0] - 16, mid(g[1])[1]), (3, sc[2] - 6, sc[1] + 4), (4, g[2][0] - 16, mid(g[2])[1])] + ([(5, g[3][0] - 16, mid(g[3])[1])] if len(g) > 3 else []),
             ['<b>글</b> — 머리말 · 큰 제목 · 작은 제목 · 리드 · 본문(두 단 · 첫 글자 크게) · 뽑은 문장 · 곁글',
              '<b>그림 · 꾸밈</b> — 그림(자르기 · 사진 틀 · 테이프) · 붙임쪽지 · 구분선 · 여백',
              '<b>도장 · 스티커</b> — 스티커 서랍으로 가요',
              '<b>쓸모</b> — 할 일(체크리스트) · 의뢰 카드(퀘스트) · 꼬리표(키워드 보관함) · 표 · 링크 카드. 위젯을 그대로 넣지 않고 <b>책에 어울리는 모양</b>으로 바꿨어요',
              '<b>이 틀의 조각 — 뺀 것 다시 넣기</b> — 이 쪽에서 뺀 틀 칸(여기서는 ‘뽑은 문장’)을 적어 둔 글 그대로 다시 넣어요'])
        page.click('.zl-pal [data-back="f:say"]') if W("!!document.querySelector('.zl-pal [data-back=\"f:say\"]')") else page.keyboard.press('Escape'); page.wait_for_timeout(500)

    # 쪽 꾸미기 — 뒤 그림들에 쓸 조각을 넣어 둠
    selz(page, 'l', 'f:mean'); page.click('.bk-zadd'); page.wait_for_timeout(350); page.click('.zl-pal button[data-t="rule"]'); page.wait_for_timeout(450)
    rid = idof(W, 'l', 'rule')
    add(page, 'note'); page.keyboard.type('3화 — 대사는 지우고 손만 남기기'); page.wait_for_timeout(200)
    nid = idof(W, 'l', 'note')
    add(page, 'check'); page.click('.dx-pg.l .zb-check [data-zf="title"]'); page.keyboard.press('Control+a'); page.keyboard.type('다음 원고에서 할 일'); page.wait_for_timeout(150)
    for t in ['고백 대사 두 줄 지우기', '장갑이 먼저 건너가게', '마지막 칸은 빈 손']: page.fill('.zb-check .zb-add', t); page.keyboard.press('Enter'); page.wait_for_timeout(250)
    page.click('.zb-check li:nth-child(1) .zc-box'); page.wait_for_timeout(250)
    add(page, 'tags'); page.click('.dx-pg.l .zb-tags [data-zf="title"]'); page.keyboard.press('Control+a'); page.keyboard.type('쓸 키워드'); page.wait_for_timeout(150)
    for t in ['침묵', '젖는 어깨', '장갑', '빈 손']: page.fill('.zb-tags .zb-add', t); page.keyboard.press('Enter'); page.wait_for_timeout(220)
    page.click('.zb-tag:nth-child(1)'); page.wait_for_timeout(250)
    add(page, 'quest'); page.keyboard.type('말 없는 고백 한 장면'); page.wait_for_timeout(200)
    W("""(() => { const q = document.querySelector('.dx-pg.l .zb-quest'), set = (k, v) => { const e = q.querySelector(`[data-zf="${k}"]`); e.focus(); e.textContent = v; e.dispatchEvent(new InputEvent('input', { bubbles: true })); e.blur(); }; set('who', '담당 편집자'); set('due', '1월 둘째 주'); set('lv', '★★☆'); set('reward', '3화가 한 칸 조용해진다'); set('fail', '또 말로 설명하게 된다'); })()"""); page.wait_for_timeout(500)
    qid = idof(W, 'l', 'quest')

    # ---- 4 구분선 창 — 기본 열둘 · 내 구분선(PNG · SVG 파일)
    selz(page, 'l', rid); page.click('.zb.sel .zb-tools [data-zo="rule"]'); page.wait_for_timeout(500)
    with page.expect_file_chooser() as fc: page.click('.zl-rules.mine [data-do="file"]')
    fc.value.set_files([SVG_FILE, PNG_FILE]); page.wait_for_timeout(1600); page.click('.backdrop [data-len="m"]'); page.wait_for_timeout(300)
    if want(4):
        gr = R(W, '.zl-rules:not(.mine)'); mh = R(W, '.zl-h'); m0 = R(W, '.zl-rules.mine [data-s]'); fb = R(W, '.zl-rules.mine [data-do="file"]'); mb = R(W, '.zl-rules.mine [data-do="make"]'); rows = W("[...document.querySelectorAll('.zl-opt .r')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })"); rl = RJ(W, "() => document.querySelector('.dx-pg.l .zb-rule')"); d = dlg(W)
        shot(page, W, '04 - 구분선 창', [min(rl[0] - 50, d[0]), min(rl[1] - 40, d[1]), d[2], d[3]],
             [(1, gr[0] - 16, gr[1] + 24), (2, m0[0] - 16, mid(m0)[1]), (3, mid(fb)[0], fb[1] - 14), (4, mb[2] + 16, mid(mb)[1]), (5, rows[0][0] - 16, mid(rows[0])[1]), (6, rows[3][0] - 16, mid(rows[3])[1]), (7, rl[0] - 20, mid(rl)[1])],
             ['<b>기본 열둘</b> — 가는 선 · 두 줄 · 점선 · 끊은 선 · 짧은 막대 · 마름모 · 별 셋 · 잎사귀 · 물결 · 지그재그 · 덩굴 · 매듭(전부 벡터)',
              '<b>내 구분선</b> — 넣은 파일과 만든 것이 여기 모여요. 왼쪽은 SVG 파일, 오른쪽은 투명 PNG 파일(예시)',
              '<b>[파일 넣기]</b> — PNG · SVG 파일을 고르면 내 구분선이 돼요(여러 개 한꺼번에도). PNG는 투명 바탕을 살려 그대로, SVG는 script · 바깥 주소를 걸러 내고 저장해요',
              '<b>[스티커 제작]</b> — 지금 고른 구분선에서 시작해 고쳐 만들어요(그림 07 · 08)',
              '<b>길이 · 색 · 투명도</b> — 색의 맨 끝 단추는 직접 고르기',
              '<b>놓는 법</b>(내 구분선일 때) — 그대로 · 양옆에 선 · 이어 붙이기(무늬를 쪽 폭만큼 되풀이)',
              '<b>쪽에서 바로</b> — 누르는 대로 뒤의 쪽이 바뀌어요'])
    ok(page)

    # ---- 5 스티커 서랍
    selz(page, 'l', qid); page.click('.bk-zstk'); page.wait_for_timeout(600)
    if want(5):
        page.click('.zs-tabs [data-kind="deco"]'); page.wait_for_timeout(400); page.hover('.zs-card[data-id="b:d-heart"]'); page.wait_for_timeout(250)
        tb = R(W, '.zs-tabs .seg'); fb = R(W, '.zs-tabs [data-do="file"]'); mb = R(W, '.zs-tabs [data-do="make"]'); c0 = R(W, '.zs-card[data-id="b:d-star"]'); pe = R(W, '.zs-card[data-id="b:d-heart"] .ops')
        shot(page, W, '05 - 스티커 서랍', dlg(W),
             [(1, tb[0] - 16, mid(tb)[1]), (2, mid(fb)[0], fb[1] - 14), (3, mid(mb)[0] + 20, mb[3] + 16), (4, c0[0] - 14, mid(c0)[1]), (5, pe[2] + 12, pe[1] - 6)],
             ['<b>갈래 셋</b> — 구분선 열둘 · 도장 여섯 · 스티커 열둘(기본) + 내 것. 전부 제가 그린 벡터예요',
              '<b>[파일 넣기 — PNG · SVG]</b> — 가지고 계신 그림을 내 스티커로',
              '<b>[스티커 제작]</b> — 새로 만들거나 Claude에게 맡겨요',
              '<b>카드를 누르면</b> — 도장 · 스티커는 고른 조각에 붙고, 구분선은 조각으로 들어가요',
              '<b>연필</b> — 그 스티커를 스티커 제작에서 고쳐요(기본 것은 베껴서 — 원본은 그대로). 내 것에는 휴지통도 떠요'])
    page.click('.zs-tabs [data-kind="stamp"]'); page.wait_for_timeout(300); page.click('.zs-card[data-id="b:s-done"]'); page.wait_for_timeout(900)

    # ---- 6 붙인 스티커
    if want(6):
        st = R(W, '.zs.sel'); tl = R(W, '.zs-tools'); bs = W("[...document.querySelectorAll('.zs-tools [data-zso]')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })"); q = RJ(W, "() => document.querySelector('.dx-pg.l .zb-quest')")
        shot(page, W, '06 - 붙인 스티커', [q[0] - 70, tl[1] - 60, q[2] + 110, q[3] + 30],
             [(1, st[0] - 14, st[3] + 6), (2, mid(bs[0])[0], bs[0][1] - 14), (3, mid(bs[2])[0] + 14, bs[2][1] - 14), (4, mid(bs[4])[0], bs[4][1] - 14), (5, mid(bs[5])[0], bs[5][1] - 14), (6, mid(bs[6])[0] + 6, bs[6][1] - 14), (7, bs[7][2] + 14, mid(bs[7])[1])],
             ['<b>붙인 도장</b> — 고른 조각 위에 겹쳐 붙어요. 끌어서 아무 데나(다른 조각 위로도) 옮기고, 보기에서도 그대로 보여요',
              '<b>− ＋</b> — 크기', '<b>돌리기</b> — 왼쪽 · 오른쪽으로 조금씩', '<b>투명도</b> — 누를 때마다 100 → 80 → 60 → 40 → 25%',
              '<b>색</b> — ‘따라가는 색’으로 그린 스티커는 여기서 고른 색이 돼요(PNG는 한 색으로)',
              '<b>고치기</b> — 스티커 제작으로. 기본 것은 베껴서 내 스티커가 돼요', '<b>떼기</b> — Delete 글쇠도 같아요'])
    page.mouse.click(8, 8) if False else None

    # ---- 3 꾸민 쪽(보기)
    if want(3):
        page.keyboard.press('Escape'); page.wait_for_timeout(200)
        if W("document.querySelector('.dx').classList.contains('bk-zm')"): page.click('.bk-zend'); page.wait_for_timeout(400)
        W("(() => { const p = document.querySelector('.dx-pg.l'), e = p.querySelector('.zb-rule'); p.scrollTop += e.getBoundingClientRect().top - p.getBoundingClientRect().top - 26; })()"); page.wait_for_timeout(400)
        g = lambda k: RJ(W, "(k) => document.querySelector('.dx-pg.l .zb-' + k)", k); rl = g('rule'); nt = g('note'); ck = g('check'); tg = g('tags'); qu = g('quest'); stp = RJ(W, "() => document.querySelector('.dx-pg.l .zb-quest > .zs')"); bx = RJ(W, "() => document.querySelector('.dx-pg.l .zb-check .zc-box')")
        shot(page, W, '03 - 꾸민 쪽 (보기)', dx(),
             [(1, rl[0] - 20, mid(rl)[1]), (2, nt[0] - 20, mid(nt)[1]), (3, ck[0] - 20, ck[1] + 20), (4, bx[2] + 300, mid(bx)[1]), (5, tg[0] - 20, tg[1] + 20), (6, qu[0] - 20, qu[1] + 60), (7, stp[2] + 12, stp[1] + 6)],
             ['<b>구분선</b> — 내 구분선(SVG 파일)을 ‘그대로’ 놓은 모습', '<b>붙임쪽지</b> — 손글씨 · 테이프 · 기울이기',
              '<b>할 일</b>(체크리스트) — 번호 · 진행 막대 · ‘1 / 3’', '<b>보기에서도 눌려요</b> — 할 일 체크 · 꼬리표 줄 긋기 · 의뢰 도장 바꾸기는 편집을 켜지 않아도 돼요',
              '<b>꼬리표</b>(키워드 보관함) — 쓴 키워드는 눌러서 줄을 그어요', '<b>의뢰 카드</b>(퀘스트) — 의뢰인 · 기한 · 난이도 · 보상 · 실패 시',
              '<b>붙인 도장</b> — 편집을 끄면 손잡이 · 도구 없이 이렇게 읽는 모습만 남아요'])
        page.click('.bk-zed'); page.wait_for_timeout(500)

    # ---- 7 · 8 스티커 제작
    if want(7, 8):
        if not W("document.querySelector('.dx').classList.contains('bk-zm')"): page.click('.bk-zed'); page.wait_for_timeout(400)
        W("(() => { const e = document.querySelector('.dx-pg.l .zb-quest > .zs'); e.scrollIntoView({ block: 'center' }); })()"); page.wait_for_timeout(300)
        sb = R(W, '.dx-pg.l .zb-quest > .zs'); page.mouse.click((sb[0] + sb[2]) / 2, (sb[1] + sb[3]) / 2); page.wait_for_timeout(400); page.click('.zs-tools [data-zso="make"]'); page.wait_for_timeout(800)
        page.click('.zs-texts [data-ti="0"]'); page.wait_for_timeout(250); page.fill('.zs-text', '설렘'); page.wait_for_timeout(250)
        page.click('.zs-adds [data-add="heart"]'); page.wait_for_timeout(300)
        for _ in range(6): page.click('.zs-el [data-do="small"]')
        page.wait_for_timeout(200)
        hb = R(W, '.zs-stage svg > path:last-of-type'); drag(page, ((hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2), 0, 60)
        cb = R(W, '.zs-stage circle'); page.mouse.click((cb[0] + cb[2]) / 2, cb[1] + 3); page.wait_for_timeout(350)
        if want(7):
            stg = R(W, '.zs-st'); bxs = R(W, '.zs-box'); ad = R(W, '.zs-adds'); rows = W("[...document.querySelectorAll('.zs-el .zs-row')].filter(e => !e.hidden).map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })"); tx = R(W, '.zs-textsw'); un = R(W, '.zs-pvb [data-do="undo"]'); sv = RJ(W, "() => " + LAST + ".querySelector('.ibtn.primary')"); kd = RJ(W, "() => document.querySelector('.zs-side .zs-row:nth-child(2) .seg')")
            shot(page, W, '07 - 스티커 제작 · 고쳐 만들기', dlg(W),
                 [(1, bxs[0] - 16, bxs[1] + 20), (2, kd[2] + 16, mid(kd)[1]), (3, ad[0] - 16, mid(ad)[1]), (4, rows[0][0] - 16, (rows[0][1] + rows[1][3]) / 2), (5, rows[2][0] - 16, (rows[2][1] + rows[3][3]) / 2), (6, rows[4][0] - 16, mid(rows[4])[1]), (7, tx[0] - 16, mid(tx)[1]), (8, mid(un)[0], un[3] + 14), (9, mid(sv)[0], sv[1] - 14)],
                 ['<b>미리 보기</b> — 조각을 눌러 고르고(점선 네모), <b>끌어서 옮겨요</b>. 바탕은 종이 · 어두운 바탕 · 투명으로 바꿔 봐요',
                  '<b>갈래</b> — 구분선 · 도장 · 스티커. 서랍의 어느 칸에 들어갈지예요',
                  '<b>조각 더하기</b> — 글자 · 선 · 동그라미 · 네모 · 별 · 하트를 가운데에 놓아요(여기서는 하트를 더해 아래로 옮겼어요)',
                  '<b>채움 · 선 색</b> — 없음 · 따라가는 색(붙인 곳에서 색을 바꿈) · 열 가지 · 직접 고르기',
                  '<b>선 굵기 · 투명도</b> — 고른 조각만', '<b>크기 · 돌리기</b> — 고른 조각을 제자리에서. 그 아래 [맨 앞으로] · [이 조각 빼기]',
                  '<b>글자</b> — 그림 속 글자를 눌러 바로 고쳐요(도장 글자 ‘완료’ → ‘설렘’)',
                  '<b>[되돌리기]</b> — 한 걸음씩. 아래로 내리면 전체 투명도 · 전부 따라가는 색으로 · 빈 판으로 · SVG / PNG 내려받기',
                  '<b>[내 스티커에 저장]</b> — 서랍에 들어가요. 내 스티커를 고쳐 저장하면 붙여 둔 곳 모두에 반영돼요'])
        if want(8):
            page.mouse.click(R(W, '.zs-st')[0] + 12, R(W, '.zs-st')[1] + 12); page.wait_for_timeout(200)
            page.fill('.zs-req', '테두리를 꽃잎처럼 구불구불하게, 안쪽 원은 점선으로. 글자 아래에 작게 ‘주의’를 넣어 줘'); page.wait_for_timeout(200)
            W("""(t) => { const dt = new DataTransfer(); dt.setData('text/plain', '```svg\\n' + t + '\\n```'); document.querySelector('.zs-maker').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""", REPLY); page.wait_for_timeout(600)
            rq = R(W, '.zs-req'); a1 = R(W, '.zs-ai [data-do="ask"]'); a2 = R(W, '.zs-ai [data-do="paste"]'); a3 = R(W, '.zs-ai [data-do="order"]'); stg = R(W, '.zs-st')
            shot(page, W, '08 - 스티커 제작 · Claude에게 맡기기', dlg(W),
                 [(1, rq[0] - 16, mid(rq)[1]), (2, a1[0] - 16, mid(a1)[1]), (3, mid(a2)[0], a2[1] - 12), (4, a3[2] + 16, mid(a3)[1]), (5, stg[0] + 40, stg[1] + 40)],
                 ['<b>바라는 것</b> — 말로 적어요(예: 테두리를 꽃잎처럼, 안쪽 원은 점선으로, 글자 아래에 ‘주의’)',
                  '<b>[Claude 대화 열기]</b> — 주문서(바라는 것 + 지킬 규칙 + 지금 그림)를 복사하고, Claude 새 대화를 새 탭으로 열어요. 입력 칸에 주문서가 들어가 있으면 그대로 보내고, 비어 있으면 Ctrl+V',
                  '<b>[받은 SVG 붙여넣기]</b> — Claude가 준 SVG 코드를 복사해 와서 눌러요(이 창에서 Ctrl+V도 같아요). script · 바깥 주소는 걸러 내고 그려요',
                  '<b>[주문서만 복사]</b> — 이미 열어 둔 대화(지금 이 대화도 돼요)에 붙여넣을 때',
                  '<b>받은 그림이 반영된 모습</b>(예시) — 마음에 안 들면 [되돌리기], 더 고치려면 다시 맡기거나 조각을 눌러 손봐요. 사이트 안에서 Claude를 바로 부르지는 못해서(공개 사이트라 열쇠를 넣을 수 없음) 이렇게 오가는 방식이에요'])
        page.evaluate("(() => { const d = " + LAST + "; const b = [...d.querySelectorAll('.dlg-foot .ibtn, .ibtn')].find(x => x.textContent.trim() === '취소'); if (b) b.click(); })()"); page.wait_for_timeout(500)

    # ---- 9 그림 자르기
    if want(9):
        if not W("document.querySelector('.dx').classList.contains('bk-zm')"): page.click('.bk-zed'); page.wait_for_timeout(400)
        selz(page, 'l', nid); W(SCENE); page.wait_for_timeout(1500)
        page.wait_for_function("(document.querySelector('.dx-pg.l .zb-img img[data-b]') || {}).src"); iid = idof(W, 'l', 'img'); selz(page, 'l', iid)
        W("document.querySelector('.dx-pg.l .zb-img .zb-ph').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))"); page.wait_for_timeout(800)
        page.click('.zl-crop [data-r="43"]'); page.wait_for_timeout(300)
        cut = R(W, '.zl-crop .cut'); hd = R(W, '.zl-crop .hd.se'); rs = R(W, '.zl-crop .rt .seg'); al = R(W, '.zl-crop [data-all]'); sz = R(W, '.zl-crop .sz')
        shot(page, W, '09 - 그림 자르기', dlg(W),
             [(1, mid(cut)[0], mid(cut)[1]), (2, hd[2] + 14, hd[3] + 14), (3, rs[0] - 16, mid(rs)[1]), (4, mid(al)[0], al[3] + 16), (5, sz[2] + 16, mid(sz)[1])],
             ['<b>밝은 네모가 보일 곳</b> — 안쪽을 끌면 옮겨지고, 바깥 어두운 곳을 끌면 새로 그려요. 그림 조각을 <b>두 번 누르거나</b> 도구 줄의 [자르기]로 열어요. 틀의 그림(오른쪽 쪽의 큰 그림)도 두 번 누르면 그림 조각으로 바뀌면서 이 창이 열려요',
              '<b>손잡이 여덟</b> — 모서리 · 가장자리를 끌어 크기를 정해요',
              '<b>비율</b> — 자유 · 원본 · 1 : 1 · 4 : 3 · 3 : 4 · 16 : 9. 고르면 끄는 동안에도 그 비율이 지켜져요',
              '<b>처음대로</b> — 그림 전체로 되돌려요',
              '<b>크기</b> — 잘라 보일 곳의 크기. 원본 그림은 지워지지 않아서 언제든 다시 잘라요(그림은 고른 조각 아래에 Ctrl+V로 붙여넣거나, 넣기 창의 ‘그림’으로)'])
        page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # ---- 10 쪽 꾸미기
    if want(10):
        if not W("document.querySelector('.dx').classList.contains('bk-zm')"): page.click('.bk-zed'); page.wait_for_timeout(400)
        page.keyboard.press('Escape'); page.wait_for_timeout(200)
        if not W("document.querySelector('.dx').classList.contains('bk-zm')"): page.click('.bk-zed'); page.wait_for_timeout(400)
        W("document.querySelector('.dx-pg.l').scrollTop = 0"); page.click('.bk-zpaper'); page.wait_for_timeout(500); page.click('.zl-papers [data-p="cream"]'); page.click('.backdrop [data-fr="corner"]'); page.wait_for_timeout(400)
        pp = R(W, '.zl-papers'); fr = RJ(W, "() => document.querySelector('.backdrop [data-fr]').closest('.seg')"); d = dlg(W); bk = dx()
        shot(page, W, '10 - 쪽 꾸미기', [bk[0], bk[1], bk[2], bk[3]],
             [(1, pp[0] - 16, mid(pp)[1]), (2, fr[0] - 16, mid(fr)[1]), (3, bk[0] + 60, bk[1] + 190)],
             ['<b>종이 색</b> — 기본 · 크림 · 안개 · 연분홍', '<b>테</b> — 없음 · 가는 테 · 모서리 장식',
              '<b>책 한 권에</b> — 종이와 테는 그 책의 모든 쪽에 적용돼요(조각 꾸밈은 쪽마다 따로). 누르는 대로 뒤의 책이 바뀌어요'])
        ok(page)
    b.close()
