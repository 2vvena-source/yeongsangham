# 영상함 그림 도구(dev/fig) — v9.8.1 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep981.py [번호 …] → /tmp/vbox-fig/out/v9.8.1 그림 NN - ….png  (만화 쪽은 견본 3 그림 — 지어낸 것)
#   1 견본 여는 곳(안내)   2 창 크기 견본 띠   3 이 장 — 펼쳐 보기   4 흐린 장에 색   5 사전으로 돌아가기(묶음 윗줄)   6 사전으로 돌아가기(판 위 알약)
#   7 페이지 띠가 있는 위젯 다섯   8 지금의 사전 — 무엇이 어디서 오나
#   9 · 10 = ‘내 사전’ 제안 견본(아직 안 만든 것 — 진짜 사전 화면에 내용을 바꿔 얹은 그림): 9 판 위의 모습 · 10 펼친 모습
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep92.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep91 · rep90 도구 + drag · mid · labels
ONLY = set(sys.argv[1:])
def want(n): return not ONLY or str(n) in ONLY
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.8.1 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
LID = "(n => (Labels.all().find(l => l.n === n) || {}).id)"
DAY = 864e5
LONGY = '\n'.join(['장갑을 건네는 손만 크게 잡고 얼굴은 보여 주지 않는다.', '표정이 없으니 독자가 표정을 채운다.', '다음 칸에서 바로 돌아서는 것까지가 한 호흡이라, 받는 사람이 뜻을 알기도 전에 장면이 끝난다.', '', '효과음은 ‘슥’ 한 글자뿐인데 그 한 글자가 대사 노릇을 한다.', '손이 닿는 칸은 없다 — 닿기 직전에서 끊고, 다음 쪽 첫 칸은 이미 빈 손이다.', '', '그래서 독자는 닿은 순간을 직접 그리게 되고, 그게 제일 길게 남는다.', '색은 장갑만 진하고 나머지는 눈빛처럼 옅다. 시선이 갈 곳이 하나뿐이다.', '', '내 장면에서도 ‘닿는 순간’을 빼 보면 어떨까.', '고백 대사를 쓰지 않고 물건이 건너가는 것만으로.'])

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    for sp in ('scrap', 'story'):
        W(f"App.setSpace('{sp}')"); page.wait_for_timeout(700)
    W("(() => { const p = M.pages()[0]; Store.write('pages', p.id, Object.assign({}, p, { name: '북부 대공의 계약' })); const z = Canvas.curZone(); Store.write('zones', z.id, Object.assign({}, z, { name: '3화 — 첫 눈' })); })()"); page.wait_for_timeout(300)
    ZS = W("Canvas.curZone().id")
    W("App.setSpace('input')"); page.wait_for_timeout(900)
    W("(() => { const p = M.pages()[0]; Store.write('pages', p.id, Object.assign({}, p, { name: '겨울 온실' })); })()"); page.wait_for_timeout(300)
    z = W("Canvas.curZone().id")
    W("Labels.seed(); Labels.addPack('flutter')"); page.wait_for_timeout(200)
    ids = {n: W(LID, n) for n in ('관계성', '장면', '전개', '손끝', '눈맞춤', '거리 좁히기')}
    W("(id) => Labels.setLabel(id, { d: '두 사람 사이의 거리가 바뀌는 순간. 말보다 행동이 먼저 가고, 당사자보다 독자가 먼저 안다.' })", ids['관계성'])
    o1 = W("(z) => Shots.create(z, { x: 400, y: 50 }, { name: '편지는 한 화 늦게', open: false })", z); page.wait_for_timeout(400)
    W(MAKE, [PAGE_SRC, 8]); W("(wid) => Shots.addFiles(wid, window.__files.slice(4, 8))", o1); wait_up(page, W)
    if W("!!Shots.view"): W("Shots.close()"); page.wait_for_timeout(400)
    sid = W("(z) => Shots.create(z, { x: 40, y: 50 }, { name: '겨울 온실 1권' })", z); page.wait_for_timeout(600)
    W("(wid) => Shots.addFiles(wid, window.__files)", sid); wait_up(page, W)
    W("Shots.close()"); page.wait_for_timeout(500)
    now = W("Date.now()")
    W("""async ([ids, now, DAY, a, o, y]) => { const B = await Shots.load(a), P = B.pages, Q = (await Shots.load(o)).pages; const set = (p, v) => Object.assign(p, v);
      set(P[2], { t: '얼굴을 숨기니 ‘슥’ 한 글자가 고백처럼 읽힌다', y, u: '카일이 장갑을 벗어 주는 장면. 얼굴 묘사를 빼고 손과 온기만. 대사는 “먼저 가지.” 한 줄.', lb: [ids['관계성'], ids['손끝']], st: 1, im: 5, at: now - 48 * DAY, s: '1권 37쪽', pins: [{ id: 'q1', x: .64, y: .56, t: '장갑 — 얼굴 대신 손만 크게' }, { id: 'q2', x: .3, y: .2, t: '‘슥’ 효과음 하나' }] });
      set(P[0], { t: '직함으로만 부르다가, 화가 났을 때 처음 이름이 나온다', y: '이름 한 번이 고백보다 세다.', lb: [ids['관계성'], ids['전개']], im: 4, at: now - 31 * DAY });
      set(P[1], { t: '싸운 다음 날에도 도시락은 두 개다', y: '화해의 말 없이 화해가 끝난다.', lb: [ids['관계성']], im: 3, at: now - 12 * DAY, sn: now - 9 * DAY, sc: 1 });
      set(P[3], { t: '돌아서는 등', y: '받는 쪽이 뜻을 알기 전에 끝난다.', lb: [ids['전개']], im: 5, at: now - 47 * DAY });
      set(P[4], { t: '시선이 먼저 닿고, 늦게 떨어진다', y: '늦게 떨어지는 쪽이 진다.', lb: [ids['눈맞춤'], ids['관계성']], im: 4, at: now - 3 * DAY });
      set(P[5], { t: '우산 하나, 어깨가 젖는 쪽', lb: [ids['거리 좁히기'], ids['관계성']], im: 2, at: now - 20 * DAY });
      set(P[6], { t: '창가의 역광', lb: [ids['장면']], at: now - 25 * DAY });
      B.runs = [{ id: 'r1', ps: [P[2].id, P[3].id], t: '장갑을 건네고 돌아서기까지', y: '두 쪽이 한 호흡이다. 건네는 칸과 돌아서는 칸 사이에 말이 없다.', lb: [ids['전개']], at: now - 40 * DAY }];
      set(Q[0], { t: '먼저 와 있었다는 것을 영수증의 시각이 말해 준다', y: '설명 없이 물건으로 증명한다.', lb: [ids['관계성']], at: now - 75 * DAY, s: '20화' });
      set(Q[1], { t: '둘만 아는 손짓이 생기고, 남들 앞에서 딱 한 번 쓴다', lb: [ids['관계성'], ids['손끝']], at: now - 6 * DAY });
      [['관계성', 7], ['손끝', 2], ['전개', 3], ['눈맞춤', 1], ['거리 좁히기', 1], ['장면', 1]].forEach(([n, k]) => Labels.bump(ids[n], k));
      const w = S.items[a]; Store.write('items', a, Object.assign({}, w, { im: 1 })); Shots.save(a); Shots.save(o); }""", [ids, now, DAY, sid, o1, LONGY]); page.wait_for_timeout(1500)
    PG0 = W("UI.page")

    # ---- 1 견본 여는 곳(안내)
    if want(1):
        page.click('#toc [data-guide]'); page.wait_for_timeout(700)
        W("document.querySelector('#guide [data-sample]').scrollIntoView({ block: 'center' })"); page.wait_for_timeout(300)
        bt = R(W, '#guide [data-sample]'); li = R(W, "#guide li:has([data-sample])"); gd = R(W, '#guide .vb-gd')
        shot(page, W, '01 - 창 크기 견본 여는 곳', [gd[0] - 30, li[1] - 70, gd[2] + 30, li[3] + 60],
             [(1, mid(bt)[0], bt[1] - 20)],
             ['<b>[견본으로 한 번에 확인]</b> — [안내](차례의 ‘공용’ 또는 위쪽 탭)를 열면 16번 ‘창 크기’ 줄에 있어요. 누르면 지금 보던 존에 ‘창 크기 견본’ 소분류가 생기고 그리로 가요'])
        W("Guide.open(false)"); page.wait_for_timeout(400)

    # ---- 2 창 크기 견본 띠
    if want(2):
        W("Sample.open()"); page.wait_for_timeout(1100)
        for k in ('memo', 'kw'):
            page.click(f'.vb-smp-c[data-k={k}]'); page.wait_for_timeout(800); page.keyboard.press('Escape'); page.wait_for_timeout(450)
        page.click('.vb-smp-c[data-k=doc]'); page.wait_for_timeout(1100)
        pullsel = '#cstage > .doc.popup > .vb-rs[data-d="e"]'; r = R(W, pullsel); x, y = mid(r)
        page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x + 60, y, steps=4); page.mouse.up(); page.wait_for_timeout(350)
        page.mouse.move(5, 5); page.wait_for_timeout(200)
        sm = R(W, '.vb-smp'); cl = R(W, '.vb-smp-l'); c1 = R(W, '.vb-smp-c[data-k=doc]'); c4 = R(W, '.vb-smp-c[data-k=quest]'); rm = R(W, '.vb-smp-rm'); xx = R(W, '.vb-smp-x'); d = R(W, '#cstage > .doc.popup'); se = R(W, '#cstage > .doc.popup > .vb-rs[data-d="se"]'); ap = R(W, '#app')
        shot(page, W, '02 - 창 크기 견본 띠', [ap[0], sm[1] - 70, ap[2], d[3] + 50],
             [(1, mid(c1)[0], c1[3] + 20), (2, mid(c4)[0], c4[3] + 20), (3, d[2] + 20, mid(d)[1]), (4, se[2] + 22, se[3] + 6), (5, mid(rm)[0], rm[3] + 20), (6, mid(xx)[0] + 4, xx[3] + 20)],
             ['<b>열어 본 창은 ✓</b> — 지금은 문서 · 메모 고치기 · 키워드 셋을 열어 봤어요',
              '<b>알약 아홉</b> — 누르면 그 창이 바로 열려요: 문서 · 글·조각글 · 영감 카드 · 메모 고치기 · 퀘스트 · 타래 · 키워드 · 무드보드 칸 · 라벨 묶음',
              '<b>가장자리</b>를 잡고 끌면 폭 · 길이가 바뀌어요(띠는 창 위쪽 줄이라 가장자리를 가리지 않아요)',
              '<b>모서리의 작은 꺾쇠</b> — 폭과 길이를 한 번에. 닫았다 다시 열어도 그 크기 · 가장자리를 두 번 누르면 처음 크기',
              '<b>[견본 치우기]</b> — 견본 소분류와 위젯 일곱을 한 번에 지우고 보던 곳으로 돌아가요(알림의 되돌리기로 살릴 수 있어요)',
              '<b>×</b> — 띠만 닫아요. 견본 소분류에 다시 오면 띠도 다시 떠요'])
        W("Docs.close()"); page.wait_for_timeout(500); W("(() => { UI.win = {}; saveUI(); })()")
        W("Sample.wipe(false)"); page.wait_for_timeout(700); W("document.querySelector('#toast').classList.remove('on')")
        W(f"App.goPage('{PG0}')"); page.wait_for_timeout(600)

    # ---- 3 이 장 — 펼쳐 보기
    W("(wid) => { void Shots.open(wid); }", sid); page.wait_for_timeout(1200)
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(600)
    sx = R(W, '.sx'); FULL = [sx[0] - 30, sx[1] - 10, sx[2] + 30, sx[3] + 10]; mm = R(W, '.sx-memo')
    if want(3):
        page.click('.sx-rsw [data-mv=run]'); page.wait_for_timeout(400); page.click('.sx-rsw [data-mv=page]'); page.wait_for_timeout(500)
        yy = R(W, '.sx-y'); page.mouse.move(mid(yy)[0], mid(yy)[1]); page.mouse.wheel(0, 60); page.wait_for_timeout(300); page.mouse.move(5, 5); page.wait_for_timeout(200)
        yy = R(W, '.sx-y'); yx = R(W, '.sx-yx'); sw = R(W, '.sx-rsw [data-mv=page]')
        shot(page, W, '03 - 이 장에서도 펼쳐 보기', [mm[0] - 330, sx[1] - 10, sx[2] + 30, sx[3] + 10],
             [(1, mid(sw)[0], sw[1] - 18), (2, yy[0] - 18, mid(yy)[1]), (3, yx[0] - 16, mid(yx)[1])],
             ['<b>[이 장]</b> — 이어진 장면에 든 장에서 [이어진 장면] ↔ [이 장]을 오가도 이제 그대로예요(전에는 이때 석 줄에서 잘렸어요)',
              '<b>접힌 ‘왜 좋았나’</b> — 여덟 줄쯤에서 접히고, 마우스를 올려 굴리면 그 칸 안에서 이어져요(막대 없이 · 더 있는 쪽 끝이 흐림). 그림은 조금 굴린 모습',
              '<b>[펼쳐 보기]</b> — 누르면 전부 펼쳐지고 [접기]로 바뀌어요'])

    # ---- 4 흐린 장에 색 — 견본 만화는 흑백이라, 이 그림만 쪽마다 색을 입힌 묶음으로
    W("Shots.close()"); page.wait_for_timeout(500)
    if want(4):
        W("""async () => { const tint = ['#F4B6C2', '#A8D5F2', '#FFD58A', '#B9E4C9', '#D6C1F0', '#F7C59F', '#A9DDD6', '#F2A7A7'], out = [];
          for (let i = 0; i < 8; i++) { const bmp = await createImageBitmap(window.__files[i]); const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; const x = c.getContext('2d');
            x.drawImage(bmp, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = tint[i]; x.fillRect(0, 0, c.width, c.height);
            const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); out.push(new File([blob], `c${i + 1}.jpg`, { type: 'image/jpeg' })); }
          window.__cfiles = out; }""")
        cid = W("(z) => Shots.create(z, { x: 760, y: 50 }, { name: '색을 입힌 견본' })", z); page.wait_for_timeout(600)
        W("(wid) => Shots.addFiles(wid, window.__cfiles)", cid); wait_up(page, W)
        W("Shots.close()"); page.wait_for_timeout(500)
        W("""async (wid) => { const P = (await Shots.load(wid)).pages; [4, 3, 5, 5, 4, 2, 1, 3].forEach((v, i) => { P[i].im = v; P[i].t = ['이름을 처음 부르는 순간', '도시락은 두 개', '장갑을 건네는 손', '돌아서는 등', '시선이 먼저 닿는다', '우산 하나', '창가의 역광', '편지'][i]; });
          const w = S.items[wid]; Store.write('items', wid, Object.assign({}, w, { im: 1 })); Shots.save(wid); }""", cid); page.wait_for_timeout(1300)
        W("(wid) => { void Shots.open(wid); }", cid); page.wait_for_timeout(1200)
        page.click('.sx-view [data-v=grid]'); page.wait_for_timeout(600)
        page.click('.sx-gbs button[data-i="5"]'); page.wait_for_timeout(400); page.mouse.move(5, 5); page.wait_for_timeout(250)
        sx = R(W, '.sx'); gb = R(W, '.sx-gbs button[data-i="5"]'); c1 = R(W, '.sx-gc:nth-child(1)'); c3 = R(W, '.sx-gc:nth-child(3)')
        shot(page, W, '04 - 흐린 장에도 색이 남음', [sx[0] - 30, sx[1] - 10, sx[2] + 30, min(sx[3] + 10, c1[3] + 240)],
             [(1, mid(gb)[0], gb[3] + 20), (2, mid(c3)[0], c3[1] + 40), (3, mid(c1)[0], c1[1] + 40)],
             ['<b>5단계</b>만 골랐어요',
              '<b>고른 단계의 장</b> — 또렷하게',
              '<b>나머지 장</b> — 흐려지되 이제 색이 살짝 남아요(전에는 완전 흑백). 색이 보이도록 이 그림만 쪽마다 색을 입힌 견본을 썼어요'])
        page.click('.sx-gball'); page.wait_for_timeout(250)
        W("Shots.close()"); page.wait_for_timeout(500)
        W("(wid) => { tx(null, (put, del) => del('items', wid), { quiet: true }); App.render(); }", cid); page.wait_for_timeout(400)

    # ---- 5 · 6 사전으로 돌아가기
    if want(5) or want(6):
        W("(id) => Dict.open({ mode: 'dict', label: id })", ids['관계성']); page.wait_for_timeout(1300)
        page.click('.dx-ol button[data-i="2"]'); page.wait_for_timeout(500)
        page.click('.dx-plate'); page.wait_for_timeout(1300); page.mouse.move(5, 5); page.wait_for_timeout(200)
        sx = R(W, '.sx'); db = R(W, '.sx-dback'); tp = R(W, '.sx-top')
        if want(5):
            shot(page, W, '05 - 사전으로 돌아가기(묶음 창 윗줄)', [sx[0] - 30, sx[1] - 10, sx[2] + 30, sx[1] + 430],
                 [(1, mid(db)[0], db[3] + 22)],
                 ['<b>[← 사전]</b> — 사전에서 그림(또는 [묶음에서 열기])을 눌러 묶음으로 왔을 때 윗줄 맨 앞에 떠요. 누르면 묶음이 닫히고 <b>보던 표제어 · 그 장면</b>으로 돌아가요(돌아보기에서 왔으면 [← 돌아보기] — 뽑아 둔 열 장과 본 표시 그대로)'])
        page.keyboard.press('Escape'); page.wait_for_timeout(700); page.mouse.move(5, 5)
        if want(6):
            W("(() => { const p = document.querySelector('.dx-ret'); p.style.bottom = (innerHeight - document.getElementById('app').getBoundingClientRect().bottom + 74) + 'px'; })()")   # 그림 도구가 앱 높이를 900으로 묶어 둬서 — 진짜 화면처럼 판 아래쪽에
            pl = R(W, '.dx-ret'); pb = R(W, '.dx-retb'); px = R(W, '.dx-retx'); ap = R(W, '#app'); wb = R(W, f'.wbw[data-wb="{sid}"]')
            pl = R(W, '.dx-ret'); pb = R(W, '.dx-retb'); px = R(W, '.dx-retx')
            shot(page, W, '06 - 사전으로 돌아가기(판 위 알약)', [ap[0], wb[1] - 150, ap[2], ap[3] + 10],
                 [(1, pb[0] - 20, mid(pb)[1]), (2, px[2] + 20, mid(px)[1])],
                 ['<b>[← 사전으로 돌아가기]</b> — 묶음 창을 그냥 닫았거나, 사전에서 ‘그 자리로’ · ‘쓴 곳’ · ‘가서 보기’로 판에 나왔을 때 아래 가운데에 떠 있어요. 누르면 보던 자리로',
                  '<b>×</b> — 돌아갈 자리를 잊어요(차례에서 사전을 새로 열어도 사라져요)'])
        W("Dict.back()"); page.wait_for_timeout(700); page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # ---- 8 지금의 사전 — 무엇이 어디서 오나
    if want(8) or want(10):
        W("(id) => Dict.open({ mode: 'dict', label: id })", ids['관계성']); page.wait_for_timeout(1300)
        page.click('.dx-ol button[data-i="2"]'); page.wait_for_timeout(500); page.mouse.move(5, 5)
        dx = R(W, '.dx'); hw = R(W, '.dx-h1'); df = R(W, 'textarea.dx-df'); ol = R(W, '.dx-ol'); pl = R(W, '.dx-plate'); tb = R(W, '.dx-tabs'); see = R(W, '.dx-see'); tn = R(W, '.dx-turn'); tt = R(W, '.dx-t'); bk = R(W, '.dx-book'); md = R(W, '.dx-mode'); pk = R(W, '.dx-pack'); st = R(W, '.dx-star'); mi = R(W, '.dx-mine'); cl = R(W, '.dx-cols')
        DX = [dx[0] - 40, dx[1] - 10, dx[2] + 40, dx[3] + 10]
        if want(8):
            shot(page, W, '08 - 지금의 사전 · 무엇이 어디서 오나', DX,
                 [(1, bk[0] - 4, mid(hw)[1]), (2, bk[0] - 4, mid(df)[1]), (3, bk[0] - 4, mid(ol)[1]), (4, pl[0] + 26, pl[1] + 26), (5, cl[0] - 18, mid(cl)[1]), (6, tb[2] + 16, mid(tb)[1]), (7, bk[0] - 4, mid(see)[1]), (8, (pk[0] + st[2]) / 2, pk[3] + 18), (9, mid(tn)[0] - 240, mid(tn)[1]), (10, mi[0] - 18, mid(mi)[1])],
                 ['<b>표제어 = 라벨 하나</b> — 장이나 위젯에 붙여 둔 라벨이 낱말이 돼요(한 번도 안 붙인 라벨은 안 나와요). 누르면 라벨 이름을 고쳐요',
                  '<b>뜻 = 라벨의 뜻 한 줄</b> — 라벨 묶음 창에서 적는 그 뜻과 같은 것',
                  '<b>항목 = 그 라벨을 붙인 것 전부</b> — 장면 묶음의 장 · 이어진 장면 · 라벨을 붙인 위젯(영상 · 스크랩 …)이 네 존에서 모여요. ¶ 뒤는 출처',
                  '<b>도판 = 그 장의 그림</b> — 누르면 묶음의 그 장으로(이제 [← 사전]으로 돌아와요)',
                  '<b>풀이 = 묶음 메모 칸의 그 글</b> — 한 줄 · 왜 좋았나 · 내 글에 쓴다면 · 핀 메모. 여기서 고치면 묶음에 바로 저장돼요',
                  '<b>색인</b> — ㄱㄴㄷ으로 건너뛰기(낱말이 없는 글자는 흐림)',
                  '<b>함께 붙인 라벨</b> — 같은 장에 같이 붙은 라벨. 눌러서 그 표제어로',
                  '<b>추리기</b> — 갈래(라벨 묶음별) · 표제어 찾기 · 아무 데나 펴기 · 별표한 것만',
                  '<b>넘기기</b> — ← →로 한 장면씩, 다 넘기면 다음 표제어',
                  '<b>[내 작품으로]</b> — 보던 장면을 이야기존의 영감 카드로'])

        # ---- 10 내 사전(제안 견본) — 펼친 모습: 진짜 사전 화면에 내용을 바꿔 얹음
        if want(10):
            page.click('.dx-ol button[data-i="4"]'); page.wait_for_timeout(500); page.mouse.move(5, 5)
            img = W("document.querySelector('.dx-plate img').src")
            W("""(img) => { const r = document.querySelector('.dx'), $ = s => r.querySelector(s), ic = k => Icons.ui(k, 'ic'), pen = Icons.svg('pen', 'ic');
              $('.dx-ti').textContent = '겨울 온실 인물 사전'; $('.dx-sub').textContent = '내 사전 · 표제어 6';
              $('.dx-mode').style.display = 'none';
              $('.dx-pack').outerHTML = `<button type="button" class="ibtn primary mk-addh">${ic('plus')}<span>표제어</span></button><button type="button" class="ibtn mk-fld">${ic('tools')}<span>풀이 칸 고르기</span></button>`;
              const L = $('.dx-pg.l'), Rg = $('.dx-pg.r');
              L.innerHTML = `<div class="dx-rh"><span>겨울 온실 인물 사전</span><i>ㅋ</i></div>
                <div class="dx-hw"><h1 class="dx-h1">카일</h1><span>「인물」</span><em>항목 4</em></div>
                <h6 class="dx-cap">뜻<em>한 줄로</em></h6>
                <textarea class="dx-df" rows="1">북부 대공. 말수가 적고, 화가 나면 존댓말이 사라진다.</textarea>
                <h6 class="dx-cap">항목<em>누르면 오른쪽에 펼쳐져요</em></h6>
                <ol class="dx-ol">
                  <li><button type="button" class="on"><b>①</b><span>장갑을 벗어 주는 손 <cite>¶ 「겨울 온실 1권」 3번째 장에서 담음</cite></span></button></li>
                  <li><button type="button"><b>②</b><span>화가 나면 처음으로 이름을 부른다 <cite>¶ 직접 씀</cite></span></button></li>
                  <li><button type="button"><b>③</b><span>싸운 다음 날에도 도시락은 두 개 <cite>¶ 「겨울 온실 1권」 2번째 장에서 담음</cite></span></button></li>
                  <li><button type="button"><b>④</b><span>편지를 한 화 늦게 부친다 <cite>¶ 직접 씀</cite></span></button></li>
                </ol>
                <button type="button" class="mk-add mk-adde">${ic('plus')}<span>항목</span></button>
                <div class="dx-see">☞ 함께 보기 <button type="button" data-l="a">세라</button><i>,</i> <button type="button" data-l="b">장갑</button></div>`;
              Rg.innerHTML = `<div class="dx-rh"><i>도판과 풀이</i><span>카일 ① / ④</span></div>
                <button type="button" class="dx-plate"><img src="${img}" alt="" draggable="false"></button>
                <div class="dx-cap2"><b>도판 ①</b><span>「겨울 온실 1권」 3번째 장에서 담음</span><button type="button" class="dx-go mk-img">${ic('image')}<span>그림 바꾸기</span></button></div>
                <textarea class="dx-t" rows="1">장갑을 벗어 주는 손</textarea>
                <div class="dx-cols"><div><h6 class="dx-cap mk-cap">첫인상<i class="mk-pen">${pen}</i></h6><textarea class="dx-y" rows="3">차갑다. 그런데 손이 먼저 움직인다.\\n말로는 “먼저 가지.” 한 줄이 전부.</textarea></div>
                  <aside><h6 class="mk-cap">말버릇<i class="mk-pen">${pen}</i></h6><textarea class="dx-u" rows="2">“먼저 가지.” · “됐다.”\\n화가 나면 직함을 떼고 이름만.</textarea></aside></div>
                <h6 class="dx-cap mk-cap">숨기는 것<i class="mk-pen">${pen}</i></h6>
                <textarea class="dx-y mk-y3" rows="2">추위를 타는 것. 그래서 장갑을 벗어 주는 일이 가볍지 않다.</textarea>
                <button type="button" class="mk-add mk-addf">${ic('plus')}<span>칸</span></button>`;
              const tabs = $('.dx-tabs'); [...tabs.querySelectorAll('button')].forEach(b => { const c = b.textContent.trim(), has = 'ㅅㅇㅈㅊㅋㅍ'.includes(c); b.disabled = false; b.classList.toggle('no', !has); b.classList.toggle('on', c === 'ㅋ'); });
              $('.dx-pos').textContent = '카일 ① / ④'; const h = $('.dx-hint'); if (h) h.textContent = '다 넘기면 다음 표제어 ‘편지’';
              const st = document.createElement('style'); st.id = 'mk-st'; st.textContent = `.mk-add{display:inline-flex;align-items:center;gap:5px;height:28px;margin:8px 0 4px;padding:0 12px 0 8px;border:1px dashed var(--line-2);border-radius:999px;background:transparent;font:600 12px/1 var(--font-body);color:var(--ink-2)}.mk-add .ic{width:14px;height:14px}.mk-cap{display:flex;align-items:center;gap:6px}.mk-pen{display:inline-grid;place-items:center;color:var(--ink-3)}.mk-pen .ic,.mk-pen svg{width:13px;height:13px}.dx-pg.r h6.mk-cap{margin-top:14px}.mk-y3{min-height:48px}`; document.head.appendChild(st);
              r.querySelectorAll('textarea').forEach(t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }); }""", img); page.wait_for_timeout(500)
            ah = R(W, '.mk-addh'); fl = R(W, '.mk-fld'); hw = R(W, '.dx-h1'); df = R(W, 'textarea.dx-df'); ae = R(W, '.mk-adde'); c1 = R(W, '.dx-ol li:nth-child(1) cite'); c2 = R(W, '.dx-ol li:nth-child(2) cite'); mg = R(W, '.mk-img'); cp = R(W, '.dx-cols .mk-cap'); af = R(W, '.mk-addf'); tb = R(W, '.dx-tabs'); bk = R(W, '.dx-book'); ti = R(W, '.dx-ti')
            shot(page, W, '10 - 내 사전(제안 견본) · 펼친 모습', DX,
                 [(1, mid(ti)[0], ti[3] + 18), (2, mid(ah)[0], ah[3] + 18), (3, bk[0] - 4, mid(hw)[1]), (4, ae[2] + 18, mid(ae)[1]), (5, c1[2] + 16, mid(c1)[1]), (6, mg[0] - 18, mid(mg)[1]), (7, cp[0] - 18, mid(cp)[1]), (8, af[2] + 18, mid(af)[1]), (9, tb[2] + 16, mid(tb)[1])],
                 ['<b>책 이름</b> — 내가 지은 사전 한 권. 차례의 대표 사전과 따로, 여러 권을 둘 수 있어요',
                  '<b>[＋ 표제어]</b> — 낱말을 내가 더해요(라벨과 상관없이). [풀이 칸 고르기]는 ⑦ ⑧을 한꺼번에',
                  '<b>표제어 · 뜻</b> — 눌러서 바로 써요',
                  '<b>[＋ 항목]</b> — 한 줄을 적어 항목을 더해요. 끌어서 차례도 바꿔요',
                  '<b>출처</b> — ‘직접 씀’ 또는 ‘…에서 담음’. 대표 사전 · 돌아보기 · 묶음 쟁반의 [내 사전에 담기]로 장면을 가져오면 그림과 메모가 따라오고, 출처를 누르면 원래 장으로 가요',
                  '<b>그림</b> — 붙여넣기 · 끌어다 놓기 · 묶음의 장에서 고르기. 그림 없는 항목도 돼요',
                  '<b>풀이 칸 이름</b> — 눌러서 바꿔요. 이 책은 ‘첫인상 · 말버릇 · 숨기는 것’ — 책마다 달라요',
                  '<b>[＋ 칸]</b> — 풀이 칸을 더하고 빼요(책 한 권에 한 벌)',
                  '<b>색인</b> — 표제어를 더하면 ㄱㄴㄷ이 저절로. <b>※ 제안 그림 — 아직 만들지 않은 화면이에요</b>'])
            W("document.getElementById('mk-st').remove()")
        page.keyboard.press('Escape'); page.wait_for_timeout(500)

    # ---- 7 페이지 띠가 있는 위젯 다섯
    if want(7):
        W("App.setSpace('story')"); page.wait_for_timeout(900)
        W(f"""(() => {{ const zid = '{ZS}', now = Date.now(), b = (o, x, y, w, h, k) => Object.assign({{ zone: zid, x, y, w, h, z: 20 + k, hidden: false, createdAt: now }}, o);
          tx(null, put => {{
            put('items', 'pCK', b({{ kind: 'chk', name: '3화 퇴고', pages: [{{ id: 'p1', name: '', items: [{{ id: 'r1', t: '첫 문장 다시', d: 1 }}, {{ id: 'r2', t: '장갑 묘사 줄이기' }}] }}, {{ id: 'p2', name: '4화', items: [] }}] }}, 40, 60, 250, 230, 1));
            put('items', 'pKW', b({{ kind: 'kw', name: '겨울 낱말', pages: [{{ id: 'p1', name: '', lay: 'free', tags: [{{ id: 'k1', t: '첫 눈' }}, {{ id: 'k2', t: '장갑' }}, {{ id: 'k3', t: '온실' }}] }}, {{ id: 'p2', name: '봄', lay: 'free', tags: [] }}] }}, 310, 60, 270, 230, 2));
            put('items', 'pMB', b({{ kind: 'mood', name: '북부의 겨울', cols: 4, pages: [{{ id: 'p1', name: '', tiles: [{{ id: 't1', k: 'col', c: '#1F2A44', cap: '밤하늘', x: 0, y: 0, w: 2, h: 2 }}, {{ id: 't2', k: 'col', c: '#C9D3DF', cap: '첫 눈', x: 2, y: 0, w: 2, h: 1 }}, {{ id: 't3', k: 'col', c: '#7A1F2B', cap: '목도리', x: 2, y: 1, w: 1, h: 1 }}] }}, {{ id: 'p2', name: '대공저', tiles: [] }}] }}, 600, 60, 270, 300, 3));
            put('items', 'pQS', b({{ kind: 'quest', name: '이번 주', pages: [{{ id: 'p1', name: '', groups: [], qs: [{{ id: 'q0', t: '3화 초고', lv: 2 }}, {{ id: 'q1', t: '인물 사전 채우기', lv: 1 }}] }}, {{ id: 'p2', name: '다음 주', groups: [], qs: [] }}] }}, 890, 60, 290, 260, 4));
            put('items', 'pSN', b({{ kind: 'snip', name: '메모 보드', pages: [{{ id: 'p1', name: '', rows: [{{ id: 's1', t: '“먼저 가지.”', n: '' }}, {{ id: 's2', t: '닿기 직전에서 끊기', n: '' }}] }}, {{ id: 'p2', name: '대사', rows: [] }}] }}, 40, 320, 250, 220, 5));
          }}, {{ quiet: true }}); UI.tags = 'hover'; saveUI(); App.applyTheme(); App.render(); }})()"""); page.wait_for_timeout(1000)
        q = R(W, '.wbw[data-wb=pQS]'); page.mouse.move(q[0] + 80, q[1] + 16); page.wait_for_timeout(500)
        rs = {k: R(W, f'.wbw[data-wb={k}]') for k in ('pCK', 'pKW', 'pMB', 'pQS', 'pSN')}; pg = R(W, '.wbw[data-wb=pQS] .mb-pgs'); ap = R(W, '#app')
        shot(page, W, '07 - 페이지 띠가 있는 위젯 다섯', [rs['pCK'][0] - 40, rs['pCK'][1] - 60, rs['pQS'][2] + 40, rs['pSN'][3] + 40],
             [(1, mid(rs['pCK'])[0], rs['pCK'][1] - 20), (2, mid(rs['pKW'])[0], rs['pKW'][1] - 20), (3, mid(rs['pMB'])[0], rs['pMB'][1] - 20), (4, mid(rs['pQS'])[0], rs['pQS'][1] - 20), (5, mid(rs['pSN'])[0], rs['pSN'][1] - 20), (6, pg[0] - 18, mid(pg)[1])],
             ['<b>체크리스트</b>', '<b>키워드 보관함</b>', '<b>무드보드</b>', '<b>퀘스트</b>', '<b>메모 보드</b> — 페이지가 있는 위젯은 이 다섯 가지예요',
              '<b>마우스를 올린 위젯만</b> 아래 페이지 띠가 보여요(그림은 퀘스트에 올린 모습 — 나머지 넷은 숨음). 톱니 › 라벨 · 페이지 표시 › ‘마우스를 올릴 때만’이 다섯 가지 모두에 이미 적용돼 있어요'])
        W("(() => { UI.tags = 'on'; saveUI(); App.applyTheme(); tx(null, (put, del) => ['pCK', 'pKW', 'pMB', 'pQS', 'pSN'].forEach(id => del('items', id)), { quiet: true }); App.render(); })()"); page.wait_for_timeout(500)

    # ---- 9 내 사전(제안 견본) — 판 위의 모습: 문서 위젯 하나를 사전 위젯처럼 꾸밈
    if want(9):
        W("App.setSpace('story')"); page.wait_for_timeout(900)
        W(f"""(() => {{ const zid = '{ZS}', now = Date.now();
          tx(null, put => {{
            put('items', 'mkD', {{ kind: 'doc', zone: zid, x: 40, y: 60, w: 310, h: 300, z: 30, hidden: false, name: '겨울 온실 인물 사전', prev: '', chars: 0, at: 1, createdAt: now }});
            put('items', 'mkT', {{ kind: 'doc', zone: zid, x: 376, y: 60, w: 250, h: 220, z: 31, hidden: false, name: '3화 설계', prev: '카일이 장갑을 벗어 준다.', chars: 34, at: 1, createdAt: now }});
          }}, {{ quiet: true }});
          Docs.seed('mkT', {{ blocks: [{{ id: 'b1', type: 'h2', runs: [{{ t: '이번 화에서 일어나는 일' }}] }}, {{ id: 'b2', type: 'p', runs: [{{ t: '카일이 장갑을 벗어 준다. 얼굴은 보여 주지 않고 손과 온기만.' }}] }}, {{ id: 'b3', type: 'p', runs: [{{ t: '대사는 “먼저 가지.” 한 줄.' }}] }}], chars: 52, at: 1 }}); App.render(); }})()"""); page.wait_for_timeout(1100)
        W("""(() => { const w = document.querySelector('.wbw[data-wb=mkD]'), ic = k => Icons.ui(k, 'ic');
          w.querySelector('.wbw-ic').innerHTML = ic('dict'); w.querySelector('.vb-dchip').textContent = '사전';
          const rows = [['세라', '온실의 주인. 웃을 때 눈이 먼저 웃는다'], ['온실', '둘이 처음 단둘이 있게 되는 곳'], ['장갑', '둘 사이의 첫 낱말'], ['첫 눈', '약속의 날짜'], ['카일', '북부 대공. 화가 나면 존댓말이 사라진다'], ['편지', '늘 한 화 늦게 닿는다']];
          w.querySelector('.wbw-b').innerHTML = `<div class="mk-cv"><div class="mk-ix">${'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split('').map(c => `<i class="${'ㅅㅇㅈㅊㅋㅍ'.includes(c) ? 'on' : ''}">${c}</i>`).join('')}</div>
            <ul class="mk-hl">${rows.map(r => `<li><b>${r[0]}</b><span>${r[1]}</span></li>`).join('')}</ul>
            <div class="mk-ft"><span>표제어 6 · 항목 14</span><button type="button">${ic('plus')}<span>표제어</span></button></div></div>`;
          const st = document.createElement('style'); st.id = 'mk-st'; st.textContent = `.mk-cv{height:100%;display:flex;flex-direction:column;padding:10px 14px 10px;box-sizing:border-box;font-family:var(--font-body)}.mk-ix{display:flex;justify-content:space-between;padding:0 2px 8px;border-bottom:1px solid color-mix(in srgb,var(--ink) 13%,var(--line))}.mk-ix i{font:600 11px/1 var(--font-body);font-style:normal;color:var(--line-2)}.mk-ix i.on{color:var(--ink)}.mk-hl{flex:1;min-height:0;list-style:none;margin:0;padding:6px 0 0;overflow:hidden}.mk-hl li{display:flex;align-items:baseline;gap:10px;padding:5px 2px;border-bottom:1px dotted color-mix(in srgb,var(--line) 80%,transparent)}.mk-hl b{flex:none;width:44px;font:400 16px/1.25 var(--font-title);color:var(--ink)}.mk-hl span{min-width:0;font:500 12px/1.4 var(--font-body);color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mk-ft{flex:none;display:flex;align-items:center;justify-content:space-between;padding-top:8px;font:500 11.5px/1 var(--font-body);color:var(--ink-3)}.mk-ft button{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 10px 0 7px;border:1px dashed var(--line-2);border-radius:999px;background:transparent;font:600 12px/1 var(--font-body);color:var(--ink-2)}.mk-ft .ic{width:13px;height:13px}`; document.head.appendChild(st); })()"""); page.wait_for_timeout(400)
        page.mouse.move(5, 5); page.wait_for_timeout(200)
        d = R(W, '.wbw[data-wb=mkD]'); t = R(W, '.wbw[data-wb=mkT]'); ix = R(W, '.mk-ix'); hl = R(W, '.mk-hl'); bt = R(W, '.mk-ft button'); hd = R(W, '.wbw[data-wb=mkD] .wbw-h'); add = R(W, '#wbadd')
        shot(page, W, '09 - 내 사전(제안 견본) · 판 위의 모습', [d[0] - 50, add[1] - 20, max(t[2] + 36, add[2] + 16), d[3] + 40],
             [(1, mid(add)[0], add[3] + 18), (2, mid(hd)[0], hd[1] - 18), (3, d[0] - 18, mid(ix)[1]), (4, d[0] - 18, mid(hl)[1]), (5, mid(t)[0], t[1] - 18)],
             ['<b>[＋ 위젯] › 사전</b> — 문서를 만들 듯 어느 존 · 어느 구역에든 놓아요',
              '<b>사전 위젯 한 권</b> — 이름을 지어요. 두 번 누르면 책이 펼쳐져요(다음 그림)',
              '<b>색인</b> — 낱말이 있는 글자만 진하게',
              '<b>표제어와 뜻</b>이 표지에 죽 보여요 — 눌러서 그 낱말로 바로 펼치기',
              '<b>문서 위젯</b>(견주어 보시라고 옆에 둔 것) — 사전 위젯도 이것처럼 옮기고 · 크기를 바꾸고 · 여러 권 둬요. <b>※ 제안 그림 — 아직 만들지 않은 화면이에요</b>'])
        W("document.getElementById('mk-st').remove(); tx(null, (put, del) => ['mkD', 'mkT'].forEach(id => del('items', id)), { quiet: true }); App.render();"); page.wait_for_timeout(400)
    b.close()
