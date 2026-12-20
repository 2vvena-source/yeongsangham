# 영상함 그림 도구(dev/fig) — v9.6 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep96.py → /tmp/vbox-fig/out/v9.6 그림 N - ….png  (만화 쪽은 견본 3 그림 — 지어낸 것)
#   1 핀 메모   2 대사 옮겨 적기   3 사건 강도   4 띠에서 여러 장 고르기   5 이어진 장면   6 한눈에서 고르기   7 골라 모으기   8 문서로 모은 것   9 판에 생긴 것   10 조각글 머리 줄
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep92.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep91 · rep90 도구 + drag · mid · labels
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.6 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
MENU_R = "(() => { const m = document.querySelector('body > .menu'); const b = m.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()"
ITEM_R = "(t => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(t)).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })"
def mpick(page, t):
    page.evaluate("(t) => [...document.querySelectorAll('.menu button')].find(x => x.textContent.includes(t)).click()", t); page.wait_for_timeout(400)
def at(W, sel, fx, fy):
    r = R(W, sel); return (r[0] + (r[2] - r[0]) * fx, r[1] + (r[3] - r[1]) * fy)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('input')"); page.wait_for_timeout(900)
    W("(() => { const p = M.pages()[0]; Store.write('pages', p.id, Object.assign({}, p, { name: '겨울 온실' })); })()"); page.wait_for_timeout(300)
    z = W("Canvas.curZone().id")

    # 10 조각글 머리 줄(먼저 — 빈 판에서)
    W("(z) => Canvas.addText(z, 60, 60)", z); page.wait_for_timeout(500); W("document.activeElement && document.activeElement.blur()"); page.keyboard.press('Escape'); page.wait_for_timeout(200); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    tw = W("Object.values(S.items).find(w => w.kind === 'text').id")
    W("(id) => { const w = S.items[id]; Store.write('items', id, Object.assign({}, w, { x: 0, y: 0, w: 300, h: 150 })); }", tw); page.wait_for_timeout(400)
    W("(id) => { const t = document.querySelector(`.wbw[data-wb=\"${id}\"] .ehost, .wbw[data-wb=\"${id}\"] [contenteditable]`); }", tw)
    hd = R(W, f'.wbw[data-wb="{tw}"] .wbw-h')
    shot(page, W, '10 - 조각글 머리 줄', [max(0, hd[0] - 110), hd[1] - 90, hd[0] + 640, hd[3] + 150],
         [(1, hd[2] + 18, mid(hd)[1])],
         ['<b>조각글 머리 줄</b> — 판 맨 위 왼쪽에 놓아도 ‘조각글’ 글자가 깨끗해요(전에는 구역 이름 ‘기본’이 겹쳐 ‘기본조각글’로 보였어요). 구역 이름은 이제 위젯 밑 — 빈자리에서는 그대로 보이고, 위젯이 올라오면 위젯이 덮어요(이야기존 · 인풋존 작업대)'])
    W("(id) => { const w = S.items[id]; Store.write('items', id, Object.assign({}, w, { hidden: true })); }", tw); page.wait_for_timeout(300)

    # 묶음 하나(만화 8쪽)
    sid = W("(z) => Shots.create(z, { x: 40, y: 50 }, { name: '겨울 온실 1권' })", z); page.wait_for_timeout(600)
    W(MAKE, [PAGE_SRC, 8]); W("(wid) => Shots.addFiles(wid, window.__files)", sid); wait_up(page, W)
    W("Labels.seed()"); page.wait_for_timeout(200)
    sx = R(W, '.sx')

    # 1 핀 메모 — 3쪽(큰 장면)
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(500)
    page.fill('.sx-t', '손이 먼저 나간다'); page.keyboard.press('Escape'); page.wait_for_timeout(150)
    page.click('.sx-pinadd'); page.wait_for_timeout(200); page.mouse.click(*at(W, '.sx-im', 0.64, 0.56)); page.wait_for_timeout(300)
    page.keyboard.type('장갑 — 얼굴 대신 손만 크게. 온기를 물건에 실었다'); page.keyboard.press('Enter'); page.wait_for_timeout(200)
    page.click('.sx-pinadd'); page.wait_for_timeout(200); page.mouse.click(*at(W, '.sx-im', 0.3, 0.24)); page.wait_for_timeout(300)
    page.keyboard.type('‘슥’ — 효과음 한 글자가 대사 노릇'); page.keyboard.press('Enter'); page.wait_for_timeout(300)
    page.mouse.click(*at(W, '.sx-im', 0.78, 0.16), button='right'); page.wait_for_timeout(300)
    p1 = R(W, '.sx-pin'); pa = R(W, '.sx-pinadd'); pl = R(W, '.sx-pinl'); mr = W(MENU_R)
    shot(page, W, '1 - 핀 메모', [sx[0] - 30, sx[1] - 10, sx[2] + 30, sx[3] + 10],
         [(1, p1[0] - 16, mid(p1)[1]), (2, pa[2] + 18, mid(pa)[1]), (3, pl[2] + 18, mid(pl)[1]), (4, mr[2] + 18, mid(mr)[1])],
         ['<b>핀</b> — 쪽 위에서 짚고 싶은 자리(한 칸 · 표정 · 대사)에 물방울 핀이 꽂혀요. 네모는 그리지 않아요. 핀은 끌어서 옮겨요',
          '<b>[＋ 꽂기]</b> — 누른 뒤 그림을 짚으면 그 자리에 핀(Esc = 그만)',
          '<b>핀마다 한 줄</b> — 그 자리가 왜 좋은지. 번호를 누르면 그 핀이 반짝, 줄에 손을 올리면 그 핀이 진해져요 · × = 빼기(되돌리기)',
          '<b>그림 우클릭</b> — ‘핀 꽂기’ 바로(크게 보기에서도 — 핀은 그림을 따라 커져요)'])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # 2 대사 옮겨 적기
    page.click('.sx-dl'); page.keyboard.type('세린: 장갑, 두고 갔어요'); page.keyboard.press('Enter'); page.keyboard.type('카일: …'); page.keyboard.press('Enter'); page.keyboard.type('카일: 고마워'); page.wait_for_timeout(200)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    W("document.querySelector('.sx-memo').scrollTop = 0"); page.wait_for_timeout(150)
    dl = R(W, '.sx-dl'); dc = R(W, '.sx-dls .sx-dlc'); th = R(W, '.sx-th:nth-child(3)'); mm = R(W, '.sx-memo')
    shot(page, W, '2 - 대사 옮겨 적기', [mm[0] - 20, mm[1] - 6, mm[2] + 10, mm[3] + 4],
         [(1, dl[0] - 14, mid(dl)[1]), (2, dc[2] + 4, dc[1] - 12)],
         ['<b>대사 옮겨 적기</b> — 한 줄에 한 말풍선(누가: 말). 줄 공책처럼 줄이 그어져 있어요 · 대사만 적어도 ‘메모한 장’',
          '<b>복사</b> — 이 장의 대사를 그대로(내 글에 붙여 넣어 리듬을 보기)'])

    # 3 사건 강도
    page.click('.sx-evt'); page.wait_for_timeout(300)
    page.keyboard.press('Home'); page.wait_for_timeout(200)
    for e in [1, 2, 5, 3, 4, 4, 2, 1]:
        page.keyboard.press(str(e)); page.wait_for_timeout(80); page.keyboard.press('ArrowRight'); page.wait_for_timeout(120)
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(400)
    W("document.querySelector('.sx-memo').scrollTop = 0"); page.wait_for_timeout(150)
    et = R(W, '.sx-evt'); er = R(W, '.sx-ev'); eg = R(W, '.sx-evg circle.on')
    shot(page, W, '3 - 사건 강도', [sx[0] - 30, sx[1] - 10, sx[2] + 30, sx[3] + 10],
         [(1, et[0] - 14, mid(et)[1]), (2, er[0] - 14, mid(er)[1]), (3, eg[2] + 30, eg[3] + 2)],
         ['<b>[사건 강도]</b> — 켜고 끄기(기본 끔 · 이 묶음만). 끄면 숨기만 하고 매긴 값은 그대로',
          '<b>장마다 1~5</b> — 잔잔 · 술렁 · 고조 · 격렬 · 절정. 막대를 누르거나 숫자 키 1~5(다시 누르면 지움)',
          '<b>띠 아래 굽이</b> — 쪽을 넘기며 사건이 어디서 오르고 내리는지 한 줄로(지금 장은 진한 점 · 한눈에는 눈금)'])

    # 4 띠에서 여러 장 고르기
    page.click('.sx-th:nth-child(6)', modifiers=['Shift']); page.wait_for_timeout(300)
    t3 = R(W, '.sx-th:nth-child(3)'); t6 = R(W, '.sx-th:nth-child(6)'); sb = R(W, '.sx-selbar'); sn = R(W, '.sx-sn'); sr = R(W, '.sx-srun'); sg = R(W, '.sx-sgo'); sxx = R(W, '.sx-sx')
    shot(page, W, '4 - 띠에서 여러 장 고르기', [sx[0] - 30, sx[1] - 10, sx[2] + 30, sx[3] + 10],
         [(1, mid([t3[0], t3[1], t6[2], t6[3]])[0], t3[3] + 28), (2, sb[0] - 16, mid(sb)[1]), (3, mid(sr)[0], sr[1] - 16), (4, mid(sg)[0], sg[1] - 16), (5, sxx[2] + 16, mid(sxx)[1])],
         ['<b>고르기</b> — 띠에서 3쪽을 보다가 6쪽을 <b>Shift</b>+누르면 사이가 다 골라져요 · 하나씩은 <b>Ctrl</b>+누르기 · 전부는 Ctrl+A',
          '<b>고른 수 · 자리</b> — 4장 · 3–6쪽(흩어져 있으면 ‘사이 흩어진 쪽’)',
          '<b>이어진 장면으로</b> — 처음부터 끝까지를 한 흐름으로(그림 5)',
          '<b>골라 모으기</b> — 새 묶음 · 다른 묶음 · 문서 · 글로 복사(그림 7)',
          '<b>그만</b> — × 또는 Esc(Esc는 고르기부터 한 겹씩)'])

    # 5 이어진 장면
    page.click('.sx-srun'); page.wait_for_timeout(500)
    page.fill('.sx-r1', '엇갈리다 처음 같은 칸에'); page.fill('.sx-ry', '오해(3) → 엇갈림(4) → 장갑(5) → 뒤늦게 앎(6). 네 쪽 동안 둘이 한 칸에 같이 나오지 않다가 6쪽에서 처음 같은 칸에 선다 — 대사 없이도 풀렸다는 걸 안다.'); page.fill('.sx-ru', '3~4화: 둘을 같은 장면에 두지 않다가 4화 끝에서 처음 같은 방에. 한 화 반을 끈다.'); page.wait_for_timeout(200)
    page.keyboard.press('Escape'); page.wait_for_timeout(150)
    page.click('.sx-rlbadd'); page.wait_for_timeout(300); page.keyboard.type('관계성'); page.wait_for_timeout(200); page.keyboard.press('Enter'); page.wait_for_timeout(250); page.keyboard.press('Escape'); page.wait_for_timeout(250)
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(250); page.click('.sx-rsw button[data-mv=page]'); page.wait_for_timeout(200)
    page.click('.sx-dl'); page.keyboard.type('세린: 그건 오해예요'); page.keyboard.press('Escape'); page.wait_for_timeout(150)
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(250)
    page.click('.sx-rpill'); page.wait_for_timeout(300)
    W("document.querySelector('.sx-memo').scrollTop = 0"); page.wait_for_timeout(150)
    rl = R(W, '.sx-runlb'); rp = R(W, '.sx-rpill'); rs = R(W, '.sx-rsw'); r1 = R(W, '.sx-r1'); rd = R(W, '.sx-rdls') if W("!document.querySelector('.sx-rdls').hidden") else R(W, '.sx-ru'); rx = R(W, '.sx-runx')
    shot(page, W, '5 - 이어진 장면', [sx[0] - 30, sx[1] - 10, sx[2] + 30, sx[3] + 10],
         [(1, rl[2] + 16, mid(rl)[1]), (2, rp[0] - 16, mid(rp)[1]), (3, rs[0] - 14, mid(rs)[1]), (4, r1[0] - 20, mid(r1)[1]), (5, rd[0] - 20, rd[1] + 10), (6, rx[0] - 16, mid(rx)[1])],
         ['<b>띠 위 한 줄</b> — 3–6쪽이 한 흐름. 첫 쪽 위 이름표에 흐름의 이름(견본 5 그대로)',
          '<b>넘길 때</b> — 지금이 흐름의 몇 번째인지(3 / 4). 누르면 흐름의 메모',
          '<b>[이 장 | 이어진 장면]</b> — 쪽마다의 메모는 그대로 따로, 흐름 메모는 흐름에 하나',
          '<b>흐름 메모</b> — 한 줄 · 라벨 · 이 흐름이 왜 좋았나 · 내 글에 쓴다면(몇 쪽을 끌었나 · 어디서 풀었나)',
          '<b>흐름의 대사</b> — 흐름 안 쪽들의 대사를 쪽 번호와 함께 차례대로(복사)',
          '<b>풀기</b> — 흐름만 풀어요(쪽 메모는 그대로 · 되돌리기)'])

    # 6 한눈에서 고르기
    W("(() => { const id = (Labels.all().find(l => l.n === '장면') || {}).id, p = Shots.view.body.pages; [0, 2, 6].forEach(i => { p[i].lb = (p[i].lb || []).concat(id); }); })()")
    page.click('.sx-view button[data-v=grid]'); page.wait_for_timeout(500)
    page.click('.sx-pick'); page.wait_for_timeout(200)
    for n in [1, 3, 7]:
        page.click(f'.sx-gc:nth-child({n})'); page.wait_for_timeout(120)
    page.mouse.move(700, 1100); page.wait_for_timeout(150)
    pk = R(W, '.sx-pick'); c1 = R(W, '.sx-gc:nth-child(1) .ck'); gb = R(W, '.sx-selbar'); pn = R(W, '.sx-gc:nth-child(3) .no'); gl = R(W, '.sx-gc > .sx-runlb')
    shot(page, W, '6 - 한눈에서 고르기', [sx[0] - 30, sx[1] - 10, sx[2] + 30, sx[3] + 10],
         [(1, mid(pk)[0], pk[3] + 16), (2, c1[0] - 14, mid(c1)[1]), (3, gb[0] - 16, mid(gb)[1]), (4, pn[2] + 14, mid(pn)[1]), (5, gl[2] + 16, mid(gl)[1])],
         ['<b>[고르기]</b> — 한눈에서 누르면 카드마다 동그라미 · 카드를 누르면 고르고 다시 누르면 빼요(손가락도)',
          '<b>고른 장</b> — 파란 동그라미 · 테두리',
          '<b>아래 막대</b> — 고른 수 · 이어진 장면으로 · 골라 모으기 · 전부 고르기(라벨로 골라 보는 중이면 ‘#라벨 전부’ — 그 장만 한 번에)',
          '<b>핀 수 · 사건 강도 눈금</b> — 쪽 번호 옆',
          '<b>이어진 장면</b> — 한눈에도 위에 한 줄 · 첫 쪽 그림 위에 이름표'])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # 7 골라 모으기(메뉴)
    page.click('.sx-view button[data-v=flip]'); page.wait_for_timeout(400)
    page.click('.sx-th:nth-child(1)'); page.wait_for_timeout(250); page.click('.sx-th:nth-child(3)', modifiers=['Control']); page.wait_for_timeout(150); page.click('.sx-th:nth-child(5)', modifiers=['Control']); page.wait_for_timeout(150)
    page.click('.sx-sgo'); page.wait_for_timeout(400)
    mr = W(MENU_R); bb = R(W, '.sx-selbar'); i1 = W(ITEM_R, '새 묶음으로'); i2 = W(ITEM_R, '문서로'); i3 = W(ITEM_R, '글로 복사'); hh = W("(() => { const h = [...document.querySelectorAll('body > .menu .mh')].find(x => x.textContent.includes('다른 묶음')).getBoundingClientRect(); return [h.left, h.top, h.right, h.bottom]; })()")
    shot(page, W, '7 - 골라 모으기', [min(mr[0], bb[0]) - 60, mr[1] - 24, max(mr[2], bb[2]) + 70, bb[3] + 18],
         [(1, mr[2] + 16, mid(i1)[1]), (2, mr[2] + 16, mid(i2)[1]), (3, mr[2] + 16, mid(i3)[1]), (4, mr[2] + 16, mid(hh)[1] + 12)],
         ['<b>새 묶음으로</b> — 고른 장만 새 묶음 하나(같은 구역). 메모 · 라벨 · 핀 · 대사도 함께, 통째로 든 이어진 장면도 따라가요',
          '<b>문서로</b> — 장마다 제목 · 작은 그림 · 출처 · 왜 좋았나 · 대사(대사 블록) · 핀 · 내 글에 쓴다면(그림 8)',
          '<b>글로 복사</b> — 같은 내용을 글로(다른 곳에 붙여 넣기)',
          '<b>다른 묶음에 더하기</b> — 고른 장을 다른 묶음 끝에(이미 있는 장은 빼요 · 되돌리기). 파일은 어느 쪽이든 새로 올리지 않고 함께 써요 — 보관 용량이 늘지 않아요'])
    mpick(page, '문서로'); page.wait_for_timeout(800)
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(200); page.click('.sx-th:nth-child(6)', modifiers=['Shift']); page.wait_for_timeout(200)
    page.click('.sx-sgo'); page.wait_for_timeout(300); mpick(page, '새 묶음으로'); page.wait_for_timeout(900)
    W("Shots.close()"); page.wait_for_timeout(500)

    # 9 판에 생긴 것
    nid = W("Object.values(S.items).find(w => w.kind === 'shots' && w.from).id"); did = W("Object.values(S.items).find(w => w.kind === 'doc').id")
    W("(a) => { const [nid, did] = a; Store.write('items', nid, Object.assign({}, S.items[nid], { x: 400, y: 50 })); Store.write('items', did, Object.assign({}, S.items[did], { x: 760, y: 50 })); }", [nid, did]); page.wait_for_timeout(600)
    W("Canvas.select(null)"); page.mouse.move(1300, 1100); page.wait_for_timeout(300)
    o = R(W, f'.wbw[data-wb="{sid}"]'); n = R(W, f'.wbw[data-wb="{nid}"]'); d = R(W, f'.wbw[data-wb="{did}"]')
    shot(page, W, '9 - 판에 생긴 것', [o[0] - 30, o[1] - 50, d[2] + 40, max(o[3], d[3]) + 30],
         [(1, mid(o)[0], o[1] - 22), (2, mid(n)[0], n[1] - 22), (3, mid(d)[0], d[1] - 22)],
         ['<b>원래 묶음</b> — 그대로(8쪽)',
          '<b>골라 모은 묶음</b> — ‘겨울 온실 1권 — 고른 4장’. 원래 묶음의 파일을 함께 써서 보관 용량이 늘지 않아요 · 한쪽에서 장을 빼도 다른 쪽이 쓰면 파일은 남아요',
          '<b>문서</b> — ‘겨울 온실 1권 — 고른 장면’(누르면 문서 창 · 그림 8)'])

    # 8 문서로 모은 것
    W("(id) => Docs.open(id)", did); page.wait_for_timeout(2500)
    W("(() => { const e = [...document.querySelectorAll('aside.doc [data-id]')].find(x => x.textContent.includes('이어진 장면 3–6쪽')); if (e) e.scrollIntoView({ block: 'start' }); })()"); page.wait_for_timeout(400)
    dw = R(W, '.doc.popup, aside.doc')
    hs = W("(() => { const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }; const all = [...document.querySelectorAll('aside.doc [data-id]')]; const f = t => { const e = all.find(x => x.textContent.includes(t)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }; const fig = (() => { const h = all.find(x => x.textContent.includes('3번째 장')); let n = h && h.nextElementSibling; while (n && !n.querySelector('figure')) n = n.nextElementSibling; const e = n && n.querySelector('figure'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })(); return [f('3번째 장'), fig, f('장갑, 두고 갔어요'), f('핀 1 —'), f('이어진 장면 3–6쪽')]; })()")
    LG = ['<b>장마다 제목</b> — n번째 장 — 한 줄(묶음에서의 차례)', '<b>작은 그림</b> — 그 장(원본 파일을 함께 씀)', '<b>대사</b> — 문서의 대사 블록으로(말풍선 하나가 한 줄 — 적은 그대로)', '<b>핀 메모</b> — 핀마다 한 줄', '<b>이어진 장면</b> — 흐름 메모는 그 흐름 앞에(제목 · 라벨 · 왜 좋았나 · 내 글에)']
    print('doc marks', [bool(x) for x in hs])
    marks, legend = [], []
    for i, rr in enumerate(hs):
        if not rr: continue
        if rr[3] < dw[1] or rr[1] > min(dw[3], 1170): continue
        k = len(marks) + 1; marks.append((k, (rr[2] + 16) if i == 1 else (rr[0] - 16), mid(rr)[1])); legend.append(LG[i])
    shot(page, W, '8 - 문서로 모은 것', [dw[0] - 40, dw[1] - 10, dw[2] + 40, min(dw[3], 1170) + 6], marks, legend)
    b.close()
