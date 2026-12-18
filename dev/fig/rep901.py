# 영상함 그림 도구(dev/fig) — v9.0.1 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep901.py → /tmp/vbox-fig/out/v9.0.1 그림 N - ….png
#   1 크게 보기(화면 가득 · 크기 막대 · 메모는 그대로 · 닫기 단추로만)
#   2 아래 띠 접기 — 접으면 그림 아래 흐린 미리보기 줄
#   3 이야기존 화 보드 · 원고 곁의 장면 묶음
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep90.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # 틀(OV · R · PAGE_SRC · MAKE)은 rep90.py 것 그대로
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.0.1 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
def wait_up(page, W):
    for _ in range(80):
        page.wait_for_timeout(200)
        if not W("Shots.uploading"): break
    page.wait_for_timeout(400)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    W("() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important} #app{height:900px!important} .backdrop.sx-bd{bottom:auto!important;height:900px!important}'; document.head.appendChild(s); window.dispatchEvent(new Event('resize')); }")
    W("App.setSpace('scrap')"); page.wait_for_timeout(600)
    wid = W("Shots.create(Canvas.curZone().id, null, { name: '손이 먼저 나가는 장면' })"); page.wait_for_timeout(700)
    W(MAKE, [PAGE_SRC, 14]); W("(wid) => Shots.addFiles(wid, window.__files)", wid); wait_up(page, W)
    page.click('.sx-th:nth-child(7)'); page.wait_for_timeout(250); page.fill('.sx-t', '돌아서는 뒷모습'); page.wait_for_timeout(100)
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(300)
    page.fill('.sx-t', '장갑을 벗어 주는 손')
    page.fill('.sx-y', '입으로는 “춥지 않아요”라고 하는데 손이 먼저 나간다. 말과 행동이 어긋나는 순간에 마음이 들킨다.')
    page.fill('.sx-u', '3화 온실 장면 — 여주가 우산을 건네는 대목에 같은 어긋남을.'); page.fill('.sx-s', '겨울 온실 2권 34쪽'); page.wait_for_timeout(1100)

    # 1 크게 보기
    page.click('.sx-im'); page.wait_for_timeout(500)
    page.click('.sx-zi'); page.wait_for_timeout(250)
    W("(() => { const p = document.querySelector('.sx-pg'); p.scrollTop = 300; p.scrollLeft = (p.scrollWidth - p.clientWidth) / 2; })()"); page.wait_for_timeout(200)
    W("document.activeElement && document.activeElement.blur()")
    zx = R(W, '.sx-zx'); zb = R(W, '.sx-zbar'); zr = R(W, '.sx-zr'); sg = R(W, '.sx-zseg'); pg = R(W, '.sx-pg'); mm = R(W, '.sx-memo'); t = R(W, '.sx-t'); zt = R(W, '.sx-zt')
    shot(page, W, '1 - 크게 보기(화면 가득 · 크기 막대)', [0, 0, 1400, 900],
         [(1, zt[2] + 20, (zt[1] + zt[3]) / 2), (2, (zr[0] + zr[2]) / 2, zb[1] - 16), (3, sg[2] + 18, (sg[1] + sg[3]) / 2), (4, pg[0] + 150, pg[1] + 360), (5, t[0] - 16, (t[1] + t[3]) / 2), (6, zx[0] - 18, (zx[1] + zx[3]) / 2)],
         ['<b>그림을 누르면 창 밖으로 화면 가득</b> — 처음은 폭에 맞춰 크게(아래로 굴려 봄)',
          '<b>크기 막대</b> — 끌거나 − + 로 더 크게 · 작게. 숫자는 원본 크기 대비(Ctrl+휠 · 노트북 두 손가락 벌리기도)',
          '<b>한 장 · 폭</b> — 한 장이 다 보이게 / 폭에 맞춰',
          '<b>키운 그림은 끌어서 옮겨요</b> — ← → · 양옆 단추로 넘겨도 크기는 그대로',
          '<b>메모는 그대로</b> — 눌러서 써도 크게 보기가 안 꺼져요(Esc는 칸에서 나오기만)',
          '<b>닫기 단추로만 닫혀요</b> — 묶음 창으로 돌아가요'])
    page.click('.sx-zx'); page.wait_for_timeout(300)

    # 2 띠 접기
    page.click('.sx-fold'); page.wait_for_timeout(400); page.mouse.move(60, 60); page.wait_for_timeout(200)
    rl = R(W, '.sx-rail'); uf = R(W, '.sx-unfold'); im = R(W, '.sx-im'); sx = R(W, '.sx')
    shot(page, W, '2 - 아래 띠 접기(흐린 미리보기 줄)', [sx[0] - 10, sx[1] - 10, sx[2] + 10, sx[3] + 10],
         [(1, rl[0] - 18, (rl[1] + rl[3]) / 2), (2, uf[2] + 18, (uf[1] + uf[3]) / 2), (3, im[0] - 24, im[1] + 120)],
         ['<b>접으면 아래 띠 대신 작은 그림 줄</b> — 흐리게 떠 있다가 마우스를 올리면 진해져요(앱의 열차처럼) · 누르면 그 장',
          '<b>펼치기</b> — 띠가 돌아와요. 띠 오른쪽 끝 ⌄ 가 접기 · 이 기기에 기억',
          '<b>그만큼 그림이 커져요</b> — ‘← → · 휠로 넘겨요’ 안내 글은 없앴어요'])
    page.click('.sx-unfold'); page.wait_for_timeout(300); page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # 3 이야기존 — 화 보드 · 원고 곁
    W("App.setSpace('story')"); page.wait_for_timeout(700)
    page.click('#stview [data-sv="hwa"]'); page.wait_for_timeout(800)
    page.click('.hw-col .hw-add'); page.wait_for_timeout(300)
    W("(l) => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(l)); if (b) b.click(); }", '장면 묶음'); page.wait_for_timeout(700)
    hid = W("(Shots.view || {}).wid"); W("(wid) => Shots.addFiles(wid, window.__files.slice(0, 6))", hid); wait_up(page, W)
    page.keyboard.press('Escape'); page.wait_for_timeout(500)
    W(f"(() => {{ const w = S.items['{hid}']; tx(null, put => put('items', '{hid}', Object.assign({{}}, w, {{ name: '고백 직전의 침묵' }})), {{ quiet: true }}); }})()"); page.wait_for_timeout(400)
    hc = R(W, f'.hw-card.k-shots'); ha = R(W, '.hw-col .hw-add')
    page.screenshot(path=os.path.join(OUT, 'tmp-hwa.png'))
    page.click('#stview [data-sv="ms"]'); page.wait_for_timeout(900)
    sc = R(W, '#st-inner .sd-w.k-shots'); sa = R(W, '#st-inner .sd-add')
    # 화 보드(왼쪽) · 원고 곁(오른쪽)을 한 장으로 붙여 범례 — 자리는 CSS px로 옮겨 셈
    from PIL import Image
    import base64
    page.screenshot(path=os.path.join(OUT, 'tmp-ms.png'))
    ca, cb, G, K = (130, 205, 520, 575), (918, 262, 1238, 622), 28, 1.3
    A = Image.open(os.path.join(OUT, 'tmp-hwa.png')).crop(tuple(v * 2 for v in ca)); B = Image.open(os.path.join(OUT, 'tmp-ms.png')).crop(tuple(v * 2 for v in cb))
    wa, wb, hh = ca[2] - ca[0], cb[2] - cb[0], max(ca[3] - ca[1], cb[3] - cb[1])
    C = Image.new('RGB', ((wa + G + wb) * 2, hh * 2), (247, 245, 240)); C.paste(A, (0, 0)); C.paste(B, ((wa + G) * 2, 0)); C.save(os.path.join(OUT, 'tmp-both.png'))
    DW, DH = round((wa + G + wb) * K), round(hh * K)
    W("""(a) => { const [src, w, h] = a; const d = document.createElement('div'); d.id = 'fig-both'; d.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;z-index:99990;background:#F7F5F0`; const im = new Image(); im.src = src; im.style.cssText = `width:${w}px;height:${h}px;display:block`; d.appendChild(im); document.body.appendChild(d); }""", ['data:image/png;base64,' + base64.b64encode(open(os.path.join(OUT, 'tmp-both.png'), 'rb').read()).decode(), DW, DH])
    page.wait_for_timeout(400)
    pa = lambda x, y: ((x - ca[0]) * K, (y - ca[1]) * K)
    pb = lambda x, y: ((wa + G + x - cb[0]) * K, (y - cb[1]) * K)
    m1 = pa(hc[2] - 4, hc[1] + 2); m2 = pa(ha[0] + 2, (ha[1] + ha[3]) / 2); m3 = pb(sc[0] + 2, sc[1] + 2); m4 = pb(sa[0] - 4, (sa[1] + sa[3]) / 2)
    shot(page, W, '3 - 이야기존 화 보드 · 원고 곁에서도', [0, 0, DW, DH],
         [(1, m1[0], m1[1]), (2, m2[0], m2[1]), (3, m3[0], m3[1]), (4, m4[0], m4[1])],
         ['<b>화 보드</b> — 그 화 칸에 장면 묶음 카드(앞의 넉 장 · 장 수) · 두 번 누르면 묶음 창 · 끌어서 다른 화로',
          '<b>화 보드의 ‘붙이기’</b>에도 장면 묶음',
          '<b>원고</b> — 곁에 같은 표지 · 누르면 묶음 창 · 핀을 누르면 작품 내내(모든 화의 곁에)',
          '<b>곁의 ‘붙이기’</b>에도 장면 묶음 · 스크랩존은 전체 보기 · 보드 · 타임라인에도 나와요'])
    for f in ['tmp-hwa.png', 'tmp-ms.png', 'tmp-both.png']: os.remove(os.path.join(OUT, f))
    b.close()
