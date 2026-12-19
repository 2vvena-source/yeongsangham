# 영상함 그림 도구(dev/fig) — v9.3 보고 그림. 쓰는 법(cd dev/fig): python3 rep93.py → /tmp/vbox-fig/out/v9.3 그림 N - ….png
#   1 라벨 묶음 창   2 고르는 창(갈래별)   3 보관 용량
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep92.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep91 · rep90 도구 + drag · mid · labels
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.3 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('scrap')"); page.wait_for_timeout(600)
    sid = W("Shots.create(Canvas.curZone().id, { x: 720, y: 40 }, { name: '손이 먼저 나가는 장면' })"); page.wait_for_timeout(700)
    W(MAKE, [PAGE_SRC, 8]); W("(wid) => Shots.addFiles(wid, window.__files)", sid); wait_up(page, W)
    W("Labels.seed()"); W("Labels.addPack('flutter')"); W("Labels.addPack('arc')"); W("Labels.make('다정')"); page.wait_for_timeout(300)   # 다정 = 작가가 먼저 만든 이름(인물 매력은 일부만)

    # 1 묶음 창 — 설렘 포인트 · 관계 전개는 이미 더함, 나머지는 아직
    page.set_viewport_size({'width': 1400, 'height': 1760}); W("() => { const s = document.createElement('style'); s.id = 'fig-tall'; s.textContent = '.backdrop{height:1440px!important}'; document.head.appendChild(s); }")
    W("Labels.packs()"); page.wait_for_timeout(600); W("document.activeElement && document.activeElement.blur()")
    dl = R(W, '.dlg.lpdlg'); h4 = R(W, '.lpk[data-k="craft"] h4'); dt = R(W, '.lpk[data-k="craft"] dl > div'); ad = R(W, '.lpk[data-k="craft"] .lpadd'); st = R(W, '.lpk[data-k="flutter"] .lpst'); b0 = R(W, '.lpk[data-k="charm"] .lpadd')
    rg = [dl[0] - 24, dl[1] - 24, dl[2] + 24, dl[3] + 24]
    shot(page, W, '1 - 라벨 묶음', rg,
         [(1, h4[0] - 16, mid(h4)[1]), (2, dt[0] - 14, mid(dt)[1]), (3, ad[0] - 16, mid(ad)[1]), (4, st[0] - 14, mid(st)[1]), (5, b0[0] - 16, mid(b0)[1])],
         ['<b>묶음</b> — 로맨스를 뜯어보기 좋게 미리 고른 여섯(작가님 일곱 갈래 · 설렘 포인트 · 관계 전개 · 인물 매력 · 연출 · 대사 · 소재 · 클리셰)',
          '<b>#이름 — 뜻 한 줄</b> — 더하면 뜻까지 함께 들어와요(정리 창에서 언제든 고쳐요)',
          '<b>더하기</b> — 그 묶음의 라벨이 한 번에. 이미 있는 이름은 건너뛰어요',
          '<b>모두 들어 있어요</b> — 이미 더한 묶음',
          '<b>일부만 있으면 ‘n개 더하기’</b> — 작가님이 먼저 만든 같은 이름 · 적어 둔 뜻은 그대로'])
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    W("document.getElementById('fig-tall').remove()"); page.set_viewport_size({'width': 1400, 'height': 1180}); page.wait_for_timeout(400)

    # 2 고르는 창 — 갈래별
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(300); labels(page, W, ['관계성', '눈맞춤', '엇갈림'])
    page.click('.sx-th:nth-child(5)'); page.wait_for_timeout(300); labels(page, W, ['관계성', '질투'])
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(300)
    page.click('.sx-lbadd'); page.wait_for_timeout(350); W("document.querySelector('.lbp input').blur()")
    lp = R(W, '.lbp'); hs = W("[...document.querySelectorAll('.lbp h6')].map(h => { const r = h.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, h.textContent]; })"); fb = R(W, '.lbp .lbf'); sx = R(W, '.sx'); mm = R(W, '.sx-memo')
    h2 = [h for h in hs if h[4] == '작가님 일곱 갈래'][0]
    rg = [lp[0] - 90, sx[1] - 2, sx[2] + 10, max(lp[3], mm[1] + 300) + 24]
    shot(page, W, '2 - 고르는 창(갈래별)', rg,
         [(1, hs[0][0] - 16, mid(hs[0])[1]), (2, h2[0] - 16, mid(h2)[1]), (3, fb[0] - 14, mid(fb)[1])],
         ['<b>자주 쓰는 것</b> — 많이 붙인 넷이 맨 위(갈래와 상관없이)',
          '<b>갈래별</b> — 묶음에서 온 라벨은 그 묶음 이름 아래, 묶음에 적힌 차례대로. 손으로 만든 라벨은 ‘내 라벨’(가나다)',
          '<b>끝 줄</b> — ‘묶음에서 더하기…’(그림 1) · ‘라벨 정리…’(갈래마다 모아 보임)'])
    page.keyboard.press('Escape'); page.wait_for_timeout(250); page.keyboard.press('Escape'); page.wait_for_timeout(500)

    # 3 보관 용량 — 크기는 그림용으로 큰 값을 적어 둠(셈은 그대로)
    W("(id) => { const w = S.items[id]; Store.write('items', id, Object.assign({}, w, { sz: 860 * 1048576 })); }", sid)
    for nm, sz in [('겨울 온실 2권', int(1.4 * 1073741824)), ('재회 장면 모음', 262 * 1048576)]:
        k = W(f"Shots.create(Canvas.curZone().id, null, {{ name: '{nm}' }})"); page.wait_for_timeout(400); page.keyboard.press('Escape'); page.wait_for_timeout(300)
        W("([id, sz]) => { const w = S.items[id]; Store.write('items', id, Object.assign({}, w, { sz, n: 40 })); }", [k, sz])
    W("async (z) => { const fs = [new File([new Uint8Array(1024)], '참고 영상 3화.mp4', { type: 'video/mp4' }), new File([new Uint8Array(1024)], '촬영 메모.hwp', { type: 'application/octet-stream' })]; Canvas.placeScrap({ links: [], text: '', yt: [], files: [], uploads: fs, dirs: 0 }, z, { x: 60, y: 900 }); }", W("Canvas.curZone().id")); page.wait_for_timeout(2500)
    W("() => Object.values(S.items).filter(w => w.kind === 'file').forEach(w => Store.write('items', w.id, Object.assign({}, w, { size: w.name.endsWith('.mp4') ? 1.1 * 1073741824 : 24 * 1048576 })))")
    page.wait_for_timeout(500); W(STYLE)
    W("() => { Usage.open(); }"); page.wait_for_timeout(500)
    dl = R(W, '.dlg.usdlg'); bg = R(W, '.us-big'); br = R(W, '.us-bar'); k1 = R(W, '.us-k > div'); tp = R(W, '.us-top'); nt = R(W, '.us-note')
    shot(page, W, '3 - 보관 용량', [dl[0] - 24, dl[1] - 24, dl[2] + 24, dl[3] + 24],
         [(1, bg[0] - 16, mid(bg)[1]), (2, br[0] - 16, mid(br)[1]), (3, k1[0] - 16, mid(k1)[1]), (4, tp[0] - 16, tp[1] + 14), (5, nt[0] - 16, mid(nt)[1])],
         ['<b>원본 그대로 보관한 합계</b> — 톱니 › ‘보관 용량’(메뉴에도 합계가 작게)',
          '<b>한 줄 막대</b> — 장면 묶음(색) · 파일(진한 회색) · 휴지통(빗금)',
          '<b>갈래별</b> — 장면 묶음 · 파일 · 휴지통(30일 뒤 저절로 지워짐) · 그림 위젯은 함 안에 작게라 셈에 안 들어가요',
          '<b>큰 것부터</b> — 여섯 개까지 · 어디에 있는지(분야 › 소분류)',
          '<b>요금 한 줄</b> — 12/18에 알아본 값(1GB 한 달 약 0.02달러 · 5GB 무료)'])
    b.close()
