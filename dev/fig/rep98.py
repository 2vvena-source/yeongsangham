# 영상함 그림 도구(dev/fig) — v9.7.1 · v9.8 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep98.py → /tmp/vbox-fig/out/v9.8 그림 N - ….png  (만화 쪽은 견본 3 그림 — 지어낸 것)
#   1 창 크기(문서 창)   2 왜 좋았나 펼쳐 보기   3 중요도 매기기   4 한눈에 — 흐리게   5 한눈에 — 모아 보기   6 옮기기 창의 어느 존
#   7 보기 창의 영감 ▾ 자리   8 사전   9 돌아보기   10 내 작품으로(쟁반 다섯째 카드)   11 쓴 곳   12 페이지 띠 — 올릴 때만
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep92.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep91 · rep90 도구 + drag · mid · labels
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.8 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
def pull(page, W, sel, dx, dy):
    r = R(W, sel); x, y = mid(r); page.mouse.move(x, y); page.mouse.down(); page.mouse.move(x + dx / 2, y + dy / 2, steps=3); page.mouse.move(x + dx, y + dy, steps=3); page.mouse.up(); page.wait_for_timeout(300)
LID = "(n => (Labels.all().find(l => l.n === n) || {}).id)"
DAY = 864e5
LONGY = '\n'.join(['장갑을 건네는 손만 크게 잡고 얼굴은 보여 주지 않는다.', '표정이 없으니 독자가 표정을 채운다.', '다음 칸에서 바로 돌아서는 것까지가 한 호흡이라, 받는 사람이 뜻을 알기도 전에 장면이 끝난다.', '', '효과음은 ‘슥’ 한 글자뿐인데 그 한 글자가 대사 노릇을 한다.', '손이 닿는 칸은 없다 — 닿기 직전에서 끊는다.', '온기는 물건(장갑)에 실어 보낸다. 말로 하면 가벼워질 마음을 물건이 대신 든다.', '', '여기서 배울 것: 고백 장면에서 얼굴을 숨기면 손이 얼굴 노릇을 한다.', '다음 화 첫 칸이 장갑을 낀 손이면 대답이 된다.', '같은 작가의 3권 11쪽도 같은 방식 — 우산 손잡이.'])

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    ZV = W("Canvas.curZone().id")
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
    W("""async ([ids, now, DAY, a, o, y]) => { const P = (await Shots.load(a)).pages, Q = (await Shots.load(o)).pages; const set = (p, v) => Object.assign(p, v);
      set(P[2], { t: '얼굴을 숨기니 ‘슥’ 한 글자가 고백처럼 읽힌다', y, u: '카일이 장갑을 벗어 주는 장면. 얼굴 묘사를 빼고 손과 온기만. 대사는 “먼저 가지.” 한 줄.', lb: [ids['관계성'], ids['손끝']], st: 1, im: 5, at: now - 48 * DAY, s: '1권 37쪽', pins: [{ id: 'q1', x: .64, y: .56, t: '장갑 — 얼굴 대신 손만 크게' }, { id: 'q2', x: .3, y: .24, t: '‘슥’ — 효과음 한 글자가 대사 노릇' }] });
      set(P[0], { t: '직함으로만 부르다가, 화가 났을 때 처음 이름이 나온다', y: '이름 한 번이 고백보다 세다.', lb: [ids['관계성'], ids['전개']], im: 4, at: now - 31 * DAY });
      set(P[1], { t: '싸운 다음 날에도 도시락은 두 개다', y: '화해의 말 없이 화해가 끝난다.', lb: [ids['관계성']], im: 3, at: now - 12 * DAY, sn: now - 9 * DAY, sc: 1 });
      set(P[4], { t: '시선이 먼저 닿고, 늦게 떨어진다', y: '늦게 떨어지는 쪽이 진다.', lb: [ids['눈맞춤'], ids['관계성']], im: 4, at: now - 3 * DAY });
      set(P[5], { t: '우산 하나, 어깨가 젖는 쪽', lb: [ids['거리 좁히기'], ids['관계성']], im: 2, at: now - 20 * DAY });
      set(P[6], { t: '창가의 역광', lb: [ids['장면']], at: now - 25 * DAY });
      set(Q[0], { t: '먼저 와 있었다는 것을 영수증의 시각이 말해 준다', y: '설명 없이 물건으로 증명한다.', lb: [ids['관계성']], at: now - 75 * DAY, s: '20화' });
      set(Q[1], { t: '둘만 아는 손짓이 생기고, 남들 앞에서 딱 한 번 쓴다', lb: [ids['관계성'], ids['손끝']], at: now - 6 * DAY });
      [['관계성', 7], ['손끝', 2], ['전개', 1], ['눈맞춤', 1], ['거리 좁히기', 1], ['장면', 1]].forEach(([n, k]) => Labels.bump(ids[n], k));
      const w = S.items[a]; Store.write('items', a, Object.assign({}, w, { im: 1 })); Shots.save(a); Shots.save(o); }""", [ids, now, DAY, sid, o1, LONGY]); page.wait_for_timeout(1500)

    # ---- 1 창 크기(문서 창)
    W("""(z) => { tx(null, put => put('items', 'wd1', { kind: 'doc', zone: z, x: 760, y: 50, w: 320, h: 240, z: 50, hidden: false, name: '3화 설계 — 첫 눈', prev: '3화 설계', chars: 12, at: 1, createdAt: Date.now() }), { quiet: true }); App.render(); }""", z); page.wait_for_timeout(500)
    W("void Docs.open('wd1')"); page.wait_for_timeout(1500)
    page.click('#st-dbody .ehost'); page.keyboard.type('## 이번 화에서 일어나는 일'); page.keyboard.press('Enter'); page.keyboard.type('카일이 장갑을 벗어 준다. 얼굴은 보여 주지 않고 손과 온기만 — 대사는 “먼저 가지.” 한 줄.'); page.keyboard.press('Enter'); page.keyboard.type('다음 칸에서 바로 돌아선다. 받는 사람이 뜻을 알기도 전에 장면이 끝나야 한다.'); page.wait_for_timeout(400)
    pull(page, W, '#cstage > .doc.popup > .vb-rs[data-d="e"]', 150, 0); pull(page, W, '#cstage > .doc.popup > .vb-rs[data-d="s"]', 0, -150)
    d = R(W, '#cstage > .doc.popup'); se = R(W, '#cstage > .doc.popup > .vb-rs[data-d="se"]'); cs = R(W, '#cstage')
    shot(page, W, '1 - 창 크기(문서 창)', [cs[0], cs[1], cs[2], d[3] + 60],
         [(1, d[2] + 20, mid(d)[1]), (2, mid(d)[0], d[3] + 22), (3, se[2] + 22, se[3] + 4)],
         ['<b>옆 가장자리</b>를 잡고 끌면 폭이 — 창은 가운데에 둔 채 양쪽으로 늘어나요',
          '<b>위 · 아래 가장자리</b>를 끌면 길이가 바뀌어요',
          '<b>모서리의 작은 꺾쇠</b> — 폭과 길이를 한 번에. 크기는 이 기기에 기억하고, 가장자리를 <b>두 번 누르면</b> 처음 크기로 돌아가요. 문서 · 글 · 조각글 · 영감 카드 창이 같은 크기를 쓰고, 메모 고치기 · 퀘스트 · 타래 · 키워드 · 무드보드 칸 · 라벨 묶음 창도 같은 방법이에요'])
    W("document.querySelector('#cstage > .doc.popup [data-a=close]').click()"); page.wait_for_timeout(600)
    W("(() => { UI.win = {}; saveUI(); })()")

    # ---- 2 왜 좋았나 — 펼쳐 보기
    W("(wid) => { void Shots.open(wid); }", sid); page.wait_for_timeout(1200)
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(600)
    sx = R(W, '.sx'); FULL = [sx[0] - 30, sx[1] - 10, sx[2] + 30, sx[3] + 10]
    yy = R(W, '.sx-y'); yx = R(W, '.sx-yx'); mm = R(W, '.sx-memo')
    shot(page, W, '2 - 왜 좋았나 펼쳐 보기', [mm[0] - 330, sx[1] - 10, sx[2] + 30, sx[3] + 10],
         [(1, yy[0] - 18, mid(yy)[1]), (2, yx[0] - 16, mid(yx)[1] - 24)],
         ['<b>길게 적은 ‘왜 좋았나’</b>는 여덟 줄쯤에서 접혀요 — 칸 안에서 굴리면 이어지고(막대 없음), 더 있는 쪽 끝이 흐려져요',
          '<b>[펼쳐 보기]</b> — 누르면 전부 펼쳐지고 [접기]로 바뀌어요(이 기기에 기억). [이어진 장면]의 줄은 더 짧게(석 줄) 접히고, 줄마다 [펼쳐 보기]가 있어요'])

    # ---- 3 중요도 매기기
    wt = R(W, '.sx-wt'); ws = R(W, '.sx-wts'); tb = R(W, '.sx-wtt'); ev = R(W, '.sx-evt')
    shot(page, W, '3 - 중요도 매기기', FULL,
         [(1, mid(tb)[0], tb[1] - 20), (2, ws[0] - 60, mid(wt)[1]), (3, ev[0] - 18, mid(ev)[1])],
         ['<b>[중요도]</b> — 아래 띠에서 켜고 꺼요(이 묶음만 · 끄면 매긴 값은 남고 표시만 숨어요)',
          '<b>점 다섯</b> — 눌러서 1~5단계(같은 점을 다시 누르면 지움 · 단축키 <b>Shift+숫자</b>). 사건 강도는 오르는 막대, 중요도는 점이라 한눈에 달라요',
          '<b>사건 강도</b>는 그대로 따로 — 둘 다 켜면 메모 칸에 두 줄이 나란히'])

    # ---- 4 한눈에 — 흐리게
    page.click('.sx-view [data-v=grid]'); page.wait_for_timeout(600)
    page.click('.sx-gbs button[data-i="4"]'); page.wait_for_timeout(250); page.click('.sx-gbs button[data-i="5"]'); page.wait_for_timeout(350)
    page.mouse.move(5, 5); page.wait_for_timeout(200)
    gb = R(W, '.sx-gbs'); gm = R(W, '.sx-gbm'); ga = R(W, '.sx-gball'); c1 = R(W, '.sx-gc:nth-child(1)'); c2 = R(W, '.sx-gc:nth-child(2)'); im = R(W, '.sx-gc:nth-child(1) .no .imk')
    G = [sx[0] - 30, sx[1] - 10, sx[2] + 30, min(sx[3] + 10, c1[3] + 300)]
    shot(page, W, '4 - 한눈에 · 그 단계만 또렷하게', G,
         [(1, mid(gb)[0], gb[3] + 20), (2, mid(c2)[0], c2[1] + 40), (3, im[2] + 18, mid(im)[1]), (4, mid(ga)[0], ga[3] + 20)],
         ['<b>단계 단추</b> — 점의 수가 단계, 옆 숫자는 그 단계인 장 수. 누르면 고르고(여럿도), 다시 누르면 풀어요',
          '<b>흐리게</b> — 고른 단계가 아닌 장은 제자리에서 흐려져요(차례는 그대로)',
          '<b>카드의 점</b> — 그 장에 매긴 중요도',
          '<b>[전부]</b> — 고른 단계를 한 번에 풀어요'])

    # ---- 5 한눈에 — 모아 보기
    page.click('.sx-gball'); page.wait_for_timeout(250); page.click('.sx-gbm [data-m=gather]'); page.wait_for_timeout(450)
    h1 = R(W, '.sx-grid > .sx-gh'); gm = R(W, '.sx-gbm')
    shot(page, W, '5 - 한눈에 · 모아 보기', FULL,
         [(1, mid(gm)[0], gm[3] + 20), (2, h1[0] - 16, mid(h1)[1])],
         ['<b>[모아 보기]</b> — 단계가 높은 것부터 모여요(다시 [흐리게]를 누르면 원래 차례로 · 고른 보기는 이 기기에 기억)',
          '<b>단계마다 머리 줄</b> — 점 · 단계 · 장 수. 단계 단추를 고르면 그 단계만 남고, 맨 끝에는 ‘안 매긴 장’이 모여요'])
    page.click('.sx-gbm [data-m=dim]'); page.wait_for_timeout(300)

    # ---- 10 내 작품으로(쟁반 다섯째 카드)
    page.click('.sx-gc:nth-child(3)', modifiers=['Control']); page.wait_for_timeout(250); page.click('.sx-gc:nth-child(1)', modifiers=['Control']); page.wait_for_timeout(450)
    tr = R(W, '.sx-tray'); mc = R(W, '.sx-act[data-a=mine]'); tp = R(W, '.sx-trp')
    shot(page, W, '10 - 내 작품으로(쟁반 다섯째 카드)', [sx[0] - 30, tr[1] - 250, sx[2] + 30, sx[3] + 10],
         [(1, tp[0] - 4, mid(tp)[1]), (2, mid(mc)[0], mc[3] + 22)],
         ['<b>고른 장</b> — 한눈에나 띠에서 Shift · Ctrl+누르기(또는 [고르기])',
          '<b>내 작품으로</b> — 다섯째 카드. 누르면 이야기존의 어느 작품 · 어느 화에 놓을지 고르는 창이 뜨고, 고른 장의 그림 · 한 줄 · 왜 좋았나 · 내 글에 쓴다면이 <b>영감 카드</b> 한 장으로 놓여요'])
    page.click('.sx-act[data-a=mine]'); page.wait_for_timeout(900)
    page.click('.dlg.vb-mvd .dlg-ft .ibtn.primary'); page.wait_for_timeout(1000)
    W("document.querySelector('#toast').classList.remove('on')")

    # ---- 11 쓴 곳
    page.click('.sx-view [data-v=flip]'); page.wait_for_timeout(500); page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(500)
    W("(() => { const m = document.querySelector('.sx-memo'), u = m.querySelector('.sx-used'); m.scrollTop = Math.max(0, u.offsetTop - 260); })()"); page.wait_for_timeout(300)
    us = R(W, '.sx-used'); ub = R(W, '.sx-usb'); mt = R(W, '.sx-meta')
    shot(page, W, '11 - 쓴 곳', [mm[0] - 330, sx[1] - 10, sx[2] + 30, sx[3] + 10],
         [(1, us[0] - 18, mid(us)[1]), (2, ub[2] + 18, mid(ub)[1])],
         ['<b>내 작품에 보냄</b> — 이 장을 영감 카드로 보낸 적이 있으면 ‘내 글에 쓴다면’ 아래에 남아요(카드를 지우면 사라져요)',
          '<b>쓴 곳 ‘작품 › 화’</b> — 누르면 묶음이 닫히고 이야기존의 그 영감 카드로 가요. 한눈에 카드의 번호 줄에도 작은 반짝 표가 붙어요'])
    W("Shots.close()"); page.wait_for_timeout(500)

    # ---- 8 사전
    W("(id) => Dict.open({ mode: 'dict', label: id })", ids['관계성']); page.wait_for_timeout(1300)
    page.click('.dx-ol button[data-i="2"]'); page.wait_for_timeout(500); page.mouse.move(5, 5)
    dx = R(W, '.dx'); hw = R(W, '.dx-h1'); df = R(W, 'textarea.dx-df'); ol = R(W, '.dx-ol'); pl = R(W, '.dx-plate'); tb = R(W, '.dx-tabs'); see = R(W, '.dx-see'); tn = R(W, '.dx-turn'); tt = R(W, '.dx-t'); bk = R(W, '.dx-book'); md = R(W, '.dx-mode'); cols = R(W, '.dx-cols')
    DX = [dx[0] - 40, dx[1] - 10, dx[2] + 40, dx[3] + 10]
    shot(page, W, '8 - 사전(훑어보기)', DX,
         [(1, bk[0] - 4, mid(hw)[1]), (2, bk[0] - 4, mid(df)[1]), (3, bk[0] - 4, mid(ol)[1]), (4, pl[0] + 26, pl[1] + 26), (5, mid(tt)[0] + 40, tt[1] - 16), (6, tb[2] + 16, mid(tb)[1]), (7, bk[0] - 4, mid(see)[1]), (8, mid(tn)[0] - 240, mid(tn)[1])],
         ['<b>표제어 = 라벨</b> — 라벨 하나가 사전의 낱말 하나. 누르면 이름을 바로 고쳐요',
          '<b>뜻</b> — 그 라벨이 나에게 무엇인지 한 줄(작은 머리글이 칸마다 붙어 있어요)',
          '<b>이 라벨을 붙인 장면</b> — 한 줄과 ¶ 출처. 누르면 오른쪽에 펼쳐져요(장 · 이어진 장면 · 라벨을 붙인 위젯)',
          '<b>도판</b> — 그 장의 그림. 누르면 묶음의 그 장이 열려요',
          '<b>한 줄 · 왜 좋았나 · 내 글에 쓴다면 · 핀 메모</b> — 전부 그 자리에서 고쳐요(묶음에 바로 저장)',
          '<b>색인</b> — ㄱㄴㄷ으로 건너뛰어요(라벨이 없는 글자는 흐림)',
          '<b>함께 붙인 라벨</b> — 눌러서 그 표제어로',
          '<b>넘기기</b> — ← →로 한 장면씩, 다 넘기면 다음 표제어로. 위 줄: 갈래(라벨 묶음) · 표제어 찾기 · 아무 데나 펴기 · 별표한 것만'])

    # ---- 9 돌아보기
    page.click('.dx-mode [data-m=again]'); page.wait_for_timeout(1100)
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(350); page.keyboard.press('ArrowRight'); page.wait_for_timeout(450); page.mouse.move(5, 5)
    W("document.activeElement && document.activeElement.blur()"); page.wait_for_timeout(150)
    ol = R(W, '.dx-ol'); rh = R(W, '.dx-pg.r .dx-rh'); tn = R(W, '.dx-turn'); md = R(W, '.dx-mode'); mi = R(W, '.dx-mine'); ok1 = R(W, '.dx-ol button.ok'); mo = R(W, '.dx-pg.l .dx-more')
    shot(page, W, '9 - 돌아보기', DX,
         [(1, mid(md)[0], md[3] + 20), (2, bk[0] - 4, mid(ol)[1]), (3, rh[2] - 150, rh[1] - 16), (4, mid(tn)[0] - 240, mid(tn)[1]), (5, mi[0] - 18, mid(mi)[1]), (6, mo[2] + 18, mid(mo)[1])],
         ['<b>[돌아보기]</b> — 사전과 같은 책에서 바꿔 봐요(차례 ‘공용’의 [돌아보기]로 바로 열려요)',
          '<b>이번에 돌아볼 장면</b> — 메모해 둔 장 가운데 오래 안 본 것부터, 같은 주 안에서는 섞어서 열 장. 넘긴 장에는 ✓',
          '<b>며칠 만에</b> — 마지막으로 다시 본 날부터(처음이면 적은 날부터)',
          '<b>넘기기</b> — → 로 넘기면 그 장에 ‘다시 본 날’이 남아 다음에는 뒤로 가요',
          '<b>[내 작품으로]</b> — 다시 보다가 쓸 곳이 떠오르면 바로 영감 카드로(‘내 글에 쓴다면’도 그 자리에서 적어요)',
          '<b>다른 장면으로 다시 뽑기</b>'])
    page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # ---- 6 옮기기 창의 어느 존
    W("(wid) => { void Canvas.moveWidget(wid); }", o1); page.wait_for_timeout(900)
    page.click('.vb-mvsp [data-sp=story]'); page.wait_for_timeout(400)
    dg = R(W, '.dlg.vb-mvd'); sp = R(W, '.vb-mvsp'); to = R(W, '.dpk-to'); sec = R(W, '.dpk-sec')
    shot(page, W, '6 - 옮기기 창의 어느 존', [dg[0] - 50, dg[1] - 20, dg[2] + 50, dg[3] + 20],
         [(1, sp[0] - 18, mid(sp)[1]), (2, sec[0] - 18, mid(sec)[1]), (3, to[0] - 18, mid(to)[1])],
         ['<b>어느 존</b> — 위젯 우클릭 › ‘다른 구역으로…’, 고른 여러 개 옮기기, 그룹 옮기기 창 맨 위에 넷이 다 떠요. 누르면 아래 차례가 그 존 것으로 바뀌어요',
          '<b>구역</b> — 점선 자리에 옮길 것이 놓여요',
          '<b>가는 곳</b> — 존 이름부터 한 줄. ‘옮기기’를 누르면 그 존으로 건너가고, 알림의 [가서 보기] · [되돌리기]가 그대로 돼요'])
    page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # ---- 7 보기 창의 영감 ▾ 자리
    W("App.setSpace('video')"); page.wait_for_timeout(900)
    W(f"""tx(null, put => put('items', 'wv', {{ kind: 'video', zone: '{ZV}', x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'rofanCCCCC3', kind2: 'video', url: 'https://www.youtube.com/watch?v=rofanCCCCC3', title: '비 오는 날 재회', channel: '로판 연구소', dur: '24:10', memo: '', createdAt: Date.now() }}), {{ quiet: true, raw: true }}); App.render();"""); page.wait_for_timeout(700)
    W("Watch.open('wv', 760)"); page.wait_for_timeout(2200)
    W("(() => { document.querySelectorAll('#vw .vw-insp, #vw .vw-inspm, #vw .vw-now').forEach(b => { b.disabled = false; }); })()")
    vw = R(W, '#vw'); ib = R(W, '#vw .vw-insp'); im2 = R(W, '#vw .vw-inspm'); wb = R(W, '.wbw[data-wb=wv]')
    shot(page, W, '7 - 보기 창의 영감 ▾ 자리', [min(wb[0], vw[0]) - 40, min(wb[1], vw[1]) - 50, vw[2] + 40, vw[3] + 30],
         [(1, mid(wb)[0], wb[1] - 22), (2, mid(ib)[0] - 10, ib[1] - 22), (3, im2[2] + 10, im2[1] - 22)],
         ['<b>보기 창</b>은 영상 위젯의 썸네일을 눌러 영상을 틀면 뜨는 큰 창이에요(영상함 · 스크랩존 어디서든)',
          '<b>[영감]</b> — 영상 바로 아래 줄, ‘@ 지금 시각’ 옆(창을 크게 키우면 이 줄이 오른쪽 메모 칸 맨 위로 가요). 누르면 보던 장면(지금 시각)이 영감 카드로 놓여요',
          '<b>작은 화살표(↓)</b> — [영감]에 붙어 있는 오른쪽 반쪽. 지난번에 ‘▾’라고 적은 것이 이것이에요. 누르면 ‘놓을 곳 바꾸기…(어느 존이든)’ · ‘이번만 상자에 담기’'])
    W("Watch.close()"); page.wait_for_timeout(500)

    # ---- 12 페이지 띠 — 올릴 때만
    W("App.setSpace('story')"); page.wait_for_timeout(900)
    W(f"""(() => {{ tx(null, put => {{
      put('items', 'MB1', {{ kind: 'mood', zone: '{ZS}', x: 40, y: 330, w: 300, h: 330, z: 3, hidden: false, name: '북부의 겨울', cols: 4, pages: [{{ id: 'p1', name: '', tiles: [{{ id: 't1', k: 'col', c: '#1F2A44', cap: '밤하늘', x: 0, y: 0, w: 2, h: 2 }}, {{ id: 't2', k: 'col', c: '#C9D3DF', cap: '첫 눈', x: 2, y: 0, w: 2, h: 1 }}, {{ id: 't3', k: 'col', c: '#7A1F2B', cap: '목도리', x: 2, y: 1, w: 1, h: 1 }}, {{ id: 't4', k: 'col', c: '#E8E1D3', cap: '편지지', x: 3, y: 1, w: 1, h: 1 }}] }}, {{ id: 'p2', name: '대공저', tiles: [] }}] , createdAt: Date.now() }});
      put('items', 'MB2', {{ kind: 'mood', zone: '{ZS}', x: 380, y: 330, w: 300, h: 330, z: 3, hidden: false, name: '온실', cols: 4, pages: [{{ id: 'p1', name: '', tiles: [{{ id: 't1', k: 'col', c: '#4F6F52', cap: '잎', x: 0, y: 0, w: 2, h: 2 }}, {{ id: 't2', k: 'col', c: '#D9E4C7', cap: '유리', x: 2, y: 0, w: 2, h: 2 }}] }}, {{ id: 'p2', name: '밤', tiles: [] }}], createdAt: Date.now() }});
    }}, {{ quiet: true }}); UI.tags = 'hover'; saveUI(); App.applyTheme(); App.render(); }})()"""); page.wait_for_timeout(900)
    a = R(W, '.wbw[data-wb=MB1]'); c = R(W, '.wbw[data-wb=MB2]')
    page.mouse.move(a[0] + 80, a[1] + 120); page.wait_for_timeout(500)
    pg = R(W, '.wbw[data-wb=MB1] .mb-pgs'); pg2 = R(W, '.wbw[data-wb=MB2] .mb-pgs')
    shot(page, W, '12 - 페이지 띠도 올릴 때만', [a[0] - 40, a[1] - 50, c[2] + 40, max(a[3], c[3]) + 40],
         [(1, mid(pg)[0], pg[1] - 18), (2, mid(pg2)[0], pg2[1] - 18)],
         ['<b>마우스를 올린 위젯</b> — 아래의 페이지 띠(쪽 단추 · ＋ 페이지)가 보여요',
          '<b>올리지 않은 위젯</b> — 띠가 숨어요(자리는 그대로라 판이 들썩이지 않아요). 톱니 › <b>라벨 · 페이지 표시</b> › ‘마우스를 올릴 때만’ — 라벨 꼬리표 · 장 수와 함께 무드보드 · 메모 보드 · 키워드 · 체크리스트 · 퀘스트의 페이지 띠도 따라요'])
    b.close()
