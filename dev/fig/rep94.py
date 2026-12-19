# 영상함 그림 도구(dev/fig) — v9.4 보고 그림. 쓰는 법(cd dev/fig): python3 rep94.py → /tmp/vbox-fig/out/v9.4 그림 N - ….png
#   1 묶음 창에서 바로 고치기   2 고르는 창(즐겨찾기 · ☆)   3 즐겨찾기 창   4 한눈에서 들어간 장([← 한눈에])   5 돌아온 한눈에(보던 자리 · 테두리)   6 보관 용량(무료 5GB 눈금)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep92.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep91 · rep90 도구 + drag · mid · labels
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.4 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
ROWR = "(n => { const r = [...document.querySelectorAll('.lwdlg .lwr')].find(x => x.querySelector('.lwr-ni').value === n); const b = r.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })"
def tall(page, W, on, h=1760):
    if on:
        page.set_viewport_size({'width': 1400, 'height': h}); W(f"() => {{ const s = document.createElement('style'); s.id = 'fig-tall'; s.textContent = '.backdrop{{height:{h - 300}px!important}}'; document.head.appendChild(s); }}")
    else:
        W("document.getElementById('fig-tall') && document.getElementById('fig-tall').remove()"); page.set_viewport_size({'width': 1400, 'height': 1180})
    page.wait_for_timeout(400)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('scrap')"); page.wait_for_timeout(600)
    sid = W("Shots.create(Canvas.curZone().id, { x: 720, y: 40 }, { name: '손이 먼저 나가는 장면' })"); page.wait_for_timeout(700)
    W(MAKE, [PAGE_SRC, 36]); W("(wid) => Shots.addFiles(wid, window.__files)", sid); wait_up(page, W)
    W("Labels.seed()"); W("Labels.addPack('flutter')"); page.wait_for_timeout(300)
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(300); labels(page, W, ['관계성', '눈맞춤', '거리 좁히기'])
    page.click('.sx-th:nth-child(5)'); page.wait_for_timeout(300); labels(page, W, ['관계성', '질투'])
    W("Labels.setFavs(['눈맞춤', '관계성', '고백 직전', '질투'].map(n => Labels.all().find(l => l.n === n).id))"); page.wait_for_timeout(200)
    W("(() => { const l = Labels.all().find(x => x.n === '반전 다정'); Labels.setLabel(l.id, { d: '차갑던 쪽이 처음 보이는 다정 — 손수건 · 우산' }); })()")

    # 1 묶음 창 — 바로 고치기(뜻 칸 하나를 고치는 중)
    tall(page, W, True, 1700)
    W("Labels.packs()"); page.wait_for_timeout(600); W("document.activeElement && document.activeElement.blur()")
    W("(() => { const r = [...document.querySelectorAll('.lwdlg .lwr')].find(x => x.querySelector('.lwr-ni').value === '눈맞춤'); const i = r.querySelector('.lwr-d'); i.focus(); i.value = '시선이 먼저 닿고 늦게 떨어지는 컷 — 세 번째에 웃음'; i.setSelectionRange(i.value.length, i.value.length); })()")
    page.wait_for_timeout(200)
    dl = R(W, '.dlg.lwdlg'); kn = R(W, '.lwk[data-k="flutter"] .lwk-n'); kd = R(W, '.lwk[data-k="flutter"] .lwk-d'); rr = W(ROWR, '눈맞춤')
    st = W("(() => { const r = [...document.querySelectorAll('.lwdlg .lwr')].find(x => x.querySelector('.lwr-ni').value === '질투'); const b = r.querySelector('.lwr-st').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()")
    rm = W("(() => { const r = [...document.querySelectorAll('.lwdlg .lwr')].find(x => x.querySelector('.lwr-ni').value === '손끝'); const b = r.querySelector('.lwr-m').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()")
    ad = R(W, '.lwk[data-k="flutter"] .lwk-add'); nb = R(W, '.lwdlg .lw-new'); rc = R(W, '.lw-rec h5')
    shot(page, W, '1 - 묶음 창에서 바로 고치기', [dl[0] - 24, dl[1] - 24, dl[2] + 24, dl[3] + 24],
         [(1, kn[0] - 18, mid(kn)[1]), (2, rr[0] + 22, rr[3] - 13), (3, st[0] - 14, mid(st)[1]), (4, rm[2] + 14, mid(rm)[1]), (5, ad[0] - 14, mid(ad)[1]), (6, nb[0] - 16, mid(nb)[1]), (7, rc[0] - 16, mid(rc)[1])],
         ['<b>묶음 이름 · 한 줄 설명</b> — 누르면 바로 고쳐요(추천에서 가져온 묶음도 작가님 것)',
          '<b>라벨 이름 · 뜻</b> — 그 자리에서 고치고 Enter(또는 다른 데를 누르면) 저장. 이미 있는 이름은 막아요 · 붙어 있던 장의 칩도 그대로 바뀜',
          '<b>빈 별</b> — 누르면 즐겨찾기(채운 별). 고르는 창 맨 위에 모여요',
          '<b>⋯</b> — 다른 묶음으로 옮기기 · 즐겨찾기 · 라벨 지우기(한 번 묻고)',
          '<b>라벨 더하기</b> — 그 묶음 끝에 새 줄이 생기고 바로 이름을 쳐요',
          '<b>찾기 · 새 묶음 · 즐겨찾기 창…</b> — 묶음 ⋯에서는 앞으로 · 뒤로 · 묶음 지우기(라벨은 ‘내 라벨’로)',
          '<b>추천 묶음</b> — 아직 안 가져온 것. 더하면 위로 들어와 마음대로 고쳐요(없는 이름만 · 있는 칩은 줄 그어 보임)'])
    W("document.activeElement && document.activeElement.blur()"); page.keyboard.press('Escape'); page.wait_for_timeout(400)
    W("(() => { const l = Labels.all().find(x => x.n === '눈맞춤'); Labels.setLabel(l.id, { d: '시선이 먼저 닿고 늦게 떨어지는 컷' }); })()")
    tall(page, W, False)

    # 2 고르는 창 — 맨 위 즐겨찾기 · 줄의 ☆
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(300)
    page.click('.sx-lbadd'); page.wait_for_timeout(350); W("document.querySelector('.lbp input').blur()")
    hv = W("(() => { const r = [...document.querySelectorAll('.lbp .lbr')].find(b => b.querySelector('b').textContent === '#장면'); const b = r.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()")
    page.mouse.move(mid(hv)[0], mid(hv)[1]); page.wait_for_timeout(200)
    lp = R(W, '.lbp'); fh = R(W, '.lbp .lbfh'); fe = R(W, '.lbp .lbfe'); hs = W("(() => { const r = [...document.querySelectorAll('.lbp .lbr')].find(b => b.querySelector('b').textContent === '#장면').querySelector('.lbst').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()")
    fb = R(W, '.lbp .lbf'); sx = R(W, '.sx'); mm = R(W, '.sx-memo')
    rg = [lp[0] - 90, sx[1] - 2, sx[2] + 10, max(lp[3], mm[1] + 300) + 24]
    shot(page, W, '2 - 고르는 창(즐겨찾기)', rg,
         [(1, fh[0] - 16, mid(fh)[1]), (2, fe[2] + 14, mid(fe)[1]), (3, hs[2] + 14, mid(hs)[1]), (4, fb[0] - 14, mid(fb)[1])],
         ['<b>즐겨찾기</b> — 작가님이 고른 차례대로 맨 위(옛 ‘자주 쓰는 것’ 자리). 아직 안 골랐으면 많이 붙인 넷',
          '<b>고치기</b> — 즐겨찾기 창(그림 3)',
          '<b>빈 별</b> — 줄에 마우스를 올리면 보여요. 누르면 즐겨찾기에 넣고 빼기(라벨을 붙이는 것과는 따로)',
          '<b>끝 줄</b> — ‘라벨 묶음…’(그림 1) · ‘즐겨찾기…’(그림 3). 창을 닫으면 고르던 자리로 돌아와요'])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # 3 즐겨찾기 창
    W("Labels.favorites()"); page.wait_for_timeout(500); W("document.activeElement && document.activeElement.blur()")
    page.mouse.move(*mid(R(W, '.lfdlg .lfr:nth-child(2)'))); page.wait_for_timeout(150)
    dl = R(W, '.dlg.lfdlg'); q = R(W, '.lfdlg .lf-q'); r1 = R(W, '.lfdlg .lfr:nth-child(1)'); hd = R(W, '.lfdlg .lfr:nth-child(2) .lfr-h'); ud = R(W, '.lfdlg .lfr:nth-child(2) .lfr-dn'); xx = R(W, '.lfdlg .lfr:nth-child(3) .lfr-x'); gg = R(W, '.lfdlg .lfr:nth-child(4) .lfr-g')
    shot(page, W, '3 - 즐겨찾기 창', [dl[0] - 24, dl[1] - 24, dl[2] + 24, dl[3] + 24],
         [(1, q[0] - 16, mid(q)[1]), (2, r1[0] - 16, mid(r1)[1]), (3, hd[0] - 4, hd[3] + 12), (4, ud[0] - 2, ud[3] + 12), (5, xx[2] + 14, mid(xx)[1]), (6, gg[0] - 2, gg[3] + 12)],
         ['<b>찾아 넣기</b> — 이름이나 뜻 일부를 쳐서 Enter. 없는 이름이면 새로 만들어 넣어요',
          '<b>번호 = 차례</b> — 고르는 창 맨 위에 이 차례대로',
          '<b>손잡이</b> — 잡고 위아래로 끌어 차례 바꾸기',
          '<b>↑ ↓</b> — 한 칸씩',
          '<b>채운 별</b> — 누르면 즐겨찾기에서 빠져요(라벨은 그대로)',
          '<b>어느 묶음의 라벨인지</b>'])
    page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # 4 · 5 한눈에로 돌아가기
    page.click('.sx-view [data-v=grid]'); page.wait_for_timeout(500)
    W("(() => { const g = document.querySelector('.sx-grid'); g.scrollTop = Math.round((g.scrollHeight - g.clientHeight) * 0.62); })()"); page.wait_for_timeout(300)
    cid = W("(() => { const g = document.querySelector('.sx-grid').getBoundingClientRect(); const cs = [...document.querySelectorAll('.sx-gc')].filter(x => { const r = x.getBoundingClientRect(); return r.top > g.top + 40 && r.bottom < g.bottom - 20; }); return cs[Math.min(9, cs.length - 1)].dataset.p; })()")
    page.click(f'.sx-gc[data-p="{cid}"]'); page.wait_for_timeout(600); page.mouse.move(5, 5)
    sx = R(W, '.sx'); bk = R(W, '.sx-back')
    shot(page, W, '4 - 한눈에서 들어간 장', [sx[0] - 10, sx[1] - 10, sx[2] + 10, sx[3] + 10],
         [(1, bk[0] - 4, bk[3] + 14)],
         ['<b>← 한눈에</b> — 한눈에서 카드를 눌러 들어오면 머리 줄 맨 앞에 생겨요. 누르거나 <b>Esc</b> · 마우스 옆 <b>뒤로</b> 단추로 돌아가요(그림 5)'])
    page.click('.sx-back'); page.wait_for_timeout(600); page.mouse.move(5, 5); W("document.activeElement && document.activeElement.blur()")
    cr = R(W, '.sx-gc.cur .im'); vw = R(W, '.sx-view'); sx = R(W, '.sx')
    shot(page, W, '5 - 돌아온 한눈에', [sx[0] - 10, sx[1] - 10, sx[2] + 10, sx[3] + 10],
         [(1, cr[0] - 16, cr[1] + 16), (2, vw[0] - 16, mid(vw)[1])],
         ['<b>보던 장</b> — 테두리. 굴려 둔 자리 그대로 돌아와요(넘겨 보다 멀리 갔으면 지금 장이 보이는 데까지만 살짝)',
          '<b>보기 단추</b> — [한눈에]로 와도 그 묶음에서 굴려 둔 자리를 기억해요(창을 닫았다 열어도 — 사이트를 켜 둔 동안)'])
    page.keyboard.press('Escape'); page.wait_for_timeout(500)

    # 6 보관 용량 — 그림용 예: 7.5GB(무료 5GB를 넘었을 때)
    W("(id) => { const w = S.items[id]; Store.write('items', id, Object.assign({}, w, { sz: 640 * 1048576 })); }", sid)
    for nm, sz in [('겨울 온실 2권', int(3.1 * 1073741824)), ('재회 장면 모음', int(2.1 * 1073741824))]:
        k = W(f"Shots.create(Canvas.curZone().id, null, {{ name: '{nm}' }})"); page.wait_for_timeout(400); page.keyboard.press('Escape'); page.wait_for_timeout(300)
        W("([id, sz]) => { const w = S.items[id]; Store.write('items', id, Object.assign({}, w, { sz, n: 40 })); }", [k, sz])
    W("async (z) => { const fs = [new File([new Uint8Array(1024)], '참고 영상 3화.mp4', { type: 'video/mp4' }), new File([new Uint8Array(1024)], '촬영 메모.hwp', { type: 'application/octet-stream' })]; Canvas.placeScrap({ links: [], text: '', yt: [], files: [], uploads: fs, dirs: 0 }, z, { x: 60, y: 900 }); }", W("Canvas.curZone().id")); page.wait_for_timeout(1500); wait_up(page, W)
    W("() => Object.values(S.items).filter(w => w.kind === 'file').forEach(w => Store.write('items', w.id, Object.assign({}, w, { size: w.name.endsWith('.mp4') ? int16() : 24 * 1048576 })))".replace('int16()', str(int(1.66 * 1073741824))))
    page.wait_for_timeout(500); W(STYLE)
    tall(page, W, True, 1640)
    W("() => { Usage.open(); }"); page.wait_for_timeout(500)
    dl = R(W, '.dlg.usdlg'); fr = R(W, '.us-free'); tr = R(W, '.us-track s'); sy = R(W, '.us-say'); ft = R(W, '.us-fut'); nt = R(W, '.us-note'); lk = R(W, '.us-links')
    shot(page, W, '6 - 보관 용량', [dl[0] - 24, dl[1] - 24, dl[2] + 24, dl[3] + 24],
         [(1, fr[0] - 16, fr[1] + 4), (2, tr[2] + 14, mid(tr)[1]), (3, sy[0] - 16, mid(sy)[1]), (4, ft[0] - 16, ft[1] + 12), (5, nt[0] - 16, mid(nt)[1]), (6, lk[0] - 16, mid(lk)[1])],
         ['<b>무료 5GB 금</b> — 막대는 이제 ‘얼마나 찼나’가 아니라 무료 칸 눈금이에요(그림은 7.5GB일 때의 예)',
          '<b>넘은 만큼</b> — 빗금. 멈추거나 지워지지 않고, 넘은 만큼만 요금이 붙어요',
          '<b>한 줄로</b> — 지금 한 달에 얼마쯤인지(보관만)',
          '<b>앞으로</b> — 10 · 50 · 100 · 500GB가 되면 한 달에(보관만). 지금과 가까운 줄에 ‘지금쯤’',
          '<b>볼 때 · 올릴 때</b> — 내려받기는 한 달 100GB까지 무료 · 한 번 본 장면은 이 기기가 기억 · 올리는 양은 무료(횟수는 한 달 5천 번까지 무료)',
          '<b>실제로 쓴 양 · 예산 알림</b> — 파이어베이스 콘솔이 새 탭으로(정확한 값은 거기)'])
    b.close()
