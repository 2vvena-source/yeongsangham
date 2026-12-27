# 영상함 그림 도구(dev/fig) — v9.16 보고 그림(v9.15 검수에서 나온 것: ‘#원고 금요일까지’ · 이 쪽만 새로 짜기 · 그림은 어디서나 그림만). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep916.py [번호 …] → /tmp/vbox-fig/out/v9.16 그림 NN - ….png   (글과 그림은 전부 지어낸 예시)
#   1 쓰면 알아들어요(쓰는 동안 | Enter를 치면)   2 쪽 새로 짜기(어디서 누르나 | 빈 쪽에 칸 넣기)   3 이 쪽만 그리고 책 전체에(다 짠 쪽 | 다른 인물)   4 그림은 그림만(사전 · 장면 묶음 · 보기 창 — 전 | 지금)
import os, sys, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT_ = os.path.dirname(os.path.dirname(HERE))
exec(open(os.path.join(HERE, 'rep915.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep915 · rep914 · rep911의 도구(cut · STAGE · PIC · R · want …)
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.16 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
# 지어낸 만화 쪽 셋(세로) — 비 오는 창가 · 우산 하나 · 온실의 문
PAGES = """() => { const R = [], mk = (n, d) => new Promise(res => { const c = document.createElement('canvas'); c.width = 900; c.height = 1260; const g = c.getContext('2d'); d(g); c.toBlob(b => res(new File([b], n, { type: 'image/png' })), 'image/png'); });
  const sky = (g, a, b, z) => { const s = g.createLinearGradient(0, 0, 0, 1260); s.addColorStop(0, a); s.addColorStop(.7, b); s.addColorStop(1, z || b); g.fillStyle = s; g.fillRect(0, 0, 900, 1260); }, rain = (g, n, c) => { g.strokeStyle = c; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = (i * 137) % 900, y = (i * 211) % 1180; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 12, y + 54); g.stroke(); } };
  const who = (g, x, y, k, c, h) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, 58 * k, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 92 * k, y + 420 * k); g.bezierCurveTo(x - 104 * k, y + 140 * k, x - 66 * k, y + 74 * k, x, y + 70 * k); g.bezierCurveTo(x + 66 * k, y + 74 * k, x + 104 * k, y + 140 * k, x + 92 * k, y + 420 * k); g.fill(); g.fillStyle = h; g.beginPath(); g.arc(x, y - 12 * k, 62 * k, Math.PI, 0); g.bezierCurveTo(x + 66 * k, y + 22 * k, x - 66 * k, y - 20 * k, x - 62 * k, y - 12 * k); g.fill(); };
  R.push(mk('01 우산 하나.png', g => { sky(g, '#37516E', '#7E93A8', '#C9BFA8'); rain(g, 70, 'rgba(230,238,246,.42)'); g.fillStyle = '#54626B'; g.fillRect(0, 1080, 900, 180); who(g, 350, 610, 1.12, '#2C3A48', '#1C252E'); who(g, 566, 660, 1, '#C9B28C', '#6B4A36'); g.strokeStyle = '#2A2320'; g.lineWidth = 9; g.beginPath(); g.moveTo(462, 330); g.lineTo(462, 900); g.stroke(); g.fillStyle = '#B4473B'; g.beginPath(); g.moveTo(120, 470); g.bezierCurveTo(170, 250, 330, 200, 462, 200); g.bezierCurveTo(594, 200, 754, 250, 804, 470); g.quadraticCurveTo(746, 420, 690, 470); g.quadraticCurveTo(633, 420, 576, 470); g.quadraticCurveTo(519, 420, 462, 470); g.quadraticCurveTo(405, 420, 348, 470); g.quadraticCurveTo(291, 420, 234, 470); g.quadraticCurveTo(177, 420, 120, 470); g.fill(); }));
  R.push(mk('02 비 오는 창가.png', g => { g.fillStyle = '#D9CDB6'; g.fillRect(0, 0, 900, 1260); g.save(); g.beginPath(); g.rect(130, 130, 640, 760); g.clip(); sky(g, '#5E7F93', '#A9BDBE'); g.fillStyle = '#6E8F78'; g.beginPath(); g.arc(250, 900, 210, 0, 7); g.arc(560, 940, 260, 0, 7); g.fill(); rain(g, 46, 'rgba(255,255,255,.5)'); g.restore(); g.strokeStyle = '#7A5C43'; g.lineWidth = 26; g.strokeRect(130, 130, 640, 760); g.lineWidth = 16; g.beginPath(); g.moveTo(450, 130); g.lineTo(450, 890); g.moveTo(130, 500); g.lineTo(770, 500); g.stroke(); g.fillStyle = '#8D6B4F'; g.fillRect(70, 890, 760, 54); g.fillStyle = '#F4EEE2'; g.beginPath(); g.moveTo(560, 890); g.lineTo(586, 730); g.lineTo(684, 730); g.lineTo(710, 890); g.fill(); g.strokeStyle = '#4C6B50'; g.lineWidth = 8; [[-60, -190], [0, -240], [62, -180]].forEach(([x, y]) => { g.beginPath(); g.moveTo(635, 736); g.quadraticCurveTo(635 + x * .3, 640, 635 + x, 736 + y); g.stroke(); g.fillStyle = '#D98A8F'; g.beginPath(); g.arc(635 + x, 730 + y, 38, 0, 7); g.fill(); }); }));
  R.push(mk('03 온실의 문.png', g => { sky(g, '#BFD8C4', '#EDE7CB', '#D8CFA6'); g.fillStyle = '#5E8468'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(60 + i * 100, 1120 - (i % 3) * 60, 70, 190, (i % 2 ? .3 : -.3), 0, 7); g.fill(); } g.strokeStyle = '#F7F3E4'; g.lineWidth = 20; g.beginPath(); g.moveTo(200, 1180); g.lineTo(200, 470); g.bezierCurveTo(200, 180, 700, 180, 700, 470); g.lineTo(700, 1180); g.moveTo(450, 250); g.lineTo(450, 1180); g.moveTo(200, 620); g.lineTo(700, 620); g.stroke(); who(g, 560, 720, .9, '#3C5563', '#26343D'); }));
  return Promise.all(R); }"""
OLDCSS = subprocess.run(['git', '-C', ROOT_, 'show', '7d87116:css/vbox.css'], capture_output=True, text=True).stdout   # v9.15.1의 모양(‘전’ 그림)
SWAP = """(css) => { document.querySelectorAll('link[rel=stylesheet]').forEach(l => { if (/vbox\\.css/.test(l.href)) l.disabled = true; }); const s = document.createElement('style'); s.id = 'oldcss'; s.textContent = css; document.head.appendChild(s); }"""
BACK = "(() => { document.getElementById('oldcss').remove(); document.querySelectorAll('link[rel=stylesheet]').forEach(l => { if (/vbox\\.css/.test(l.href)) l.disabled = false; }); })()"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    def fresh():
        ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page(); page.set_default_timeout(15000)
        page.goto(URL); page.wait_for_timeout(1800); page.evaluate(STYLE); page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(900)
        page.evaluate("(() => { const s = document.createElement('style'); s.textContent = '.backdrop.bk-bd,.backdrop.dx-bd,.backdrop.sx-bd{align-items:flex-start!important}.dx.bk,.dx{height:868px!important;max-height:868px!important}'; document.head.appendChild(s); })()"); return page
    page = fresh(); W = page.evaluate; z = W("Canvas.curZone().id"); im = W(PIC)
    def book(tpl, name, fill=True):
        w = W("([z, t, n]) => Book.create(z, t, { open: false, name: n })", [z, tpl, name]); page.wait_for_timeout(400); W("(w) => { Book.open(w); }", w); page.wait_for_timeout(700)
        if fill: page.click('.bk-fillsmp'); page.wait_for_timeout(700)
        return w
    def calm(blur=True):
        if blur: W("document.activeElement && document.activeElement.blur()")
        W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')"); page.mouse.move(4, 4); page.wait_for_timeout(300)
    def two(a, c, capa, capb, ra, rb, w1=640):   # 조각 둘을 나란히 → 자리와 배율
        ka, kb = w1 / (ra[2] - ra[0]), w1 / (rb[2] - rb[0]); H = max((ra[3] - ra[1]) * ka, (rb[3] - rb[1]) * kb)
        p = W(STAGE, [[{'src': a, 'x': 40, 'y': 34, 'w': w1, 'cap': capa}, {'src': c, 'x': 720, 'y': 34, 'w': w1, 'cap': capb}], 1400, 34 + 30 + H + 40]); return p, ka, kb
    at = lambda p, r, k, x, y: (p[0] + (x - r[0]) * k, p[1] + (y - r[1]) * k)

    # ---- 1 쓰면 알아들어요
    if want(1):
        book('quest', '연재 준비', False); page.wait_for_timeout(300)
        for t in ('장갑 장면 다시 쓰기', '표지 시안 받기 내일까지 #표지'): page.keyboard.type(t); page.keyboard.press('Enter')
        page.keyboard.type('#원고 금요일까지'); page.wait_for_timeout(300); W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')")
        pg = R(W, '.dx-pg.l'); nw = R(W, '.bv-ln.new'); r1 = [pg[0] + 8, pg[1] + 6, pg[2] - 8, nw[3] + 96]; a = cut(page, r1); pv = R(W, '.bv-ln.new .bv-ps.pv')
        page.keyboard.press('Enter'); page.keyboard.type('#금요일까지'); page.keyboard.press('Enter'); page.wait_for_timeout(300); W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')"); c = cut(page, r1); l3, l4 = R(W, '.bv-ln:nth-child(3) .bv-ps'), R(W, '.bv-ln:nth-child(4) .bv-ps')
        p, ka, kb = two(a, c, '쓰는 동안', 'Enter를 치면', r1, r1)
        m1, m2, m3 = at(p[0], r1, ka, pv[0] - 14, mid(pv)[1]), at(p[1], r1, kb, l3[0] + 62, mid(l3)[1]), at(p[1], r1, kb, l4[0] + 62, mid(l4)[1])
        shot(page, W, '01 - 쓰면 알아들어요', [0, 0, 1400, max(p[0][3], p[1][3]) + 26], [(1, *m1), (2, *m2), (3, *m3)],
             ['<b>쓰는 동안 줄 끝에 먼저 보여요</b> — 태그와 남은 날을 제대로 알아들었는지 Enter 전에 볼 수 있어요',
              '<b>#원고 금요일까지</b> — 태그와 날짜만 써도 돼요. 그 줄의 이름은 ‘원고’가 되고, 이름은 언제든 고쳐요',
              '<b>#금요일까지</b> — #을 붙여도 날짜면 기한이에요. 금욜까지 · 1/5까지 · 5일까지 · 주말까지 · 1월 말까지 · 사흘 안에 · D-3도 알아들어요'])
        W("document.getElementById('fig-stage').remove(); Book.close()"); page.wait_for_timeout(300)

    # ---- 2 쪽 새로 짜기   3 이 쪽만 그리고 책 전체에
    if want(2, 3):
        book('people', '겨울 온실 사람들'); W("Book.view.eid = Book.view.body.ents.find(e => e.h === '세라').id; Book.zMode(false)"); page.wait_for_timeout(400); calm()
        T = '.dx-pg.l .bk-fd[data-f="say"] .cn'; page.hover(T); page.wait_for_timeout(250); page.click('.dx-pg.l .bk-fd[data-f="say"] [data-re]'); page.wait_for_timeout(350)
        pg = R(W, '.dx-pg.l'); mn = R(W, 'body > .menu'); r1 = [pg[0] + 8, pg[1] + 4, pg[2] - 8, max(mn[3] + 60, pg[1] + 520)]; pb = R(W, '.dx-pg.l .bk-fd[data-f="say"] [data-re]'); a = cut(page, r1); mb = R(W, 'body > .menu button:nth-of-type(2)')
        page.click('body > .menu button:has-text("빈 쪽에서 새로")'); page.wait_for_timeout(500)
        for k, t in (('lead', '두 사람이 처음 만난 날'), ('table', '관계'), ('quote', '둘만의 말')): page.click(f'.dx-pg.l .bk-pal [data-ak="{k}"]'); page.wait_for_timeout(200); page.keyboard.type(t); page.keyboard.press('Enter'); page.wait_for_timeout(200)
        calm(); pg = R(W, '.dx-pg.l'); r2 = [pg[0] + 8, pg[1] + 4, pg[2] - 8, pg[1] + 4 + (r1[3] - r1[1])]; c = cut(page, r2); ow, pl_, bk_ = R(W, '.dx-pg.l .bk-own [data-oa="all"]'), R(W, '.dx-pg.l .bk-pal [data-ak="check"]'), R(W, '.dx-pg.l .bk-pal [data-ax="gap"]')
        if want(2):
            p, ka, kb = two(a, c, '어디서 — 아무 구역 제목에나 마우스를 올리면', '빈 쪽에서 새로 — 칸을 골라 넣는 중', r1, r2)
            ms = [(1, *at(p[0], r1, ka, pb[2] + 14, mid(pb)[1])), (2, *at(p[0], r1, ka, mb[2] + 16, mid(mb)[1])), (3, *at(p[1], r2, kb, pl_[2] + 16, mid(pl_)[1])), (4, *at(p[1], r2, kb, bk_[2] + 16, mid(bk_)[1])), (5, *at(p[1], r2, kb, ow[0] + 4, ow[1] - 14))]
            shot(page, W, '02 - 쪽 새로 짜기', [0, 0, 1400, max(p[0][3], p[1][3]) + 26], ms,
                 ['<b>제목 옆 [쪽 새로 짜기]</b> — 이름 옆 ⋯ 메뉴와 [틀 손보기]의 ‘이 쪽만’에서도 열려요',
                  '<b>어디서 시작할지</b> — 지금 모양에서 고치거나, 빈 쪽에서, 또는 다른 틀의 쪽을 가져와서',
                  '<b>칸 넣기</b> — 누르면 그 자리에 생기고 제목부터 바로 써요. 칸마다 ↑ ↓ ×로 옮기고 빼요',
                  '<b>뺀 칸</b> — 적어 둔 글은 지워지지 않아요. 누르면 글까지 그대로 돌아와요',
                  '<b>책 전체에 · 책의 틀로</b> — 이 짜임을 모든 쪽에 쓰거나, 이 쪽을 원래대로 되돌려요'])
            W("document.getElementById('fig-stage').remove()")
        page.click('.bk-edend'); page.wait_for_timeout(300)
        if want(3):
            F = W("Book.view.body.ents.find(e => e.h === '세라').fr.F.map(d => d.id)")
            page.fill(f'.dx-pg.l .bk-fd[data-f="{F[0]}"] [data-v]', '비가 그치기를 기다리던 온실. 서로의 우산을 못 본 척했다.'); page.locator('.dx-pg.l .bk-tr .k').first.fill('부르는 말'); page.locator('.dx-pg.l .bk-tr .v').first.fill('카일 님'); page.hover('.dx-pg.l .bk-fd.k-table'); page.click('.dx-pg.l .bk-tradd'); page.locator('.dx-pg.l .bk-tr .k').nth(1).fill('아는 비밀'); page.locator('.dx-pg.l .bk-tr .v').nth(1).fill('장갑 속의 흉터')
            page.fill('.dx-pg.l .bk-qt', '그 우산, 제 것입니다.'); calm(); page.wait_for_timeout(300); pg = R(W, '.dx-pg.l'); r1 = [pg[0] + 8, pg[1] + 4, pg[2] - 8, pg[1] + 560]; a = cut(page, r1); tg = R(W, '.dx-pg.l .bk-ownt')
            W("Book.view.eid = Book.view.body.ents.find(e => e.h === '카일').id; Book.zMode(false)"); page.wait_for_timeout(400); calm(); c = cut(page, r1); hd = R(W, '.dx-pg.l .bk-fd[data-f="prof"] .cn')
            p, ka, kb = two(a, c, '새로 짠 세라의 쪽', '카일의 쪽', r1, r1)
            shot(page, W, '03 - 이 쪽만 그리고 책 전체에', [0, 0, 1400, max(p[0][3], p[1][3]) + 26], [(1, *at(p[0], r1, ka, tg[0] - 14, mid(tg)[1])), (2, *at(p[1], r1, kb, hd[2] + 18, mid(hd)[1]))],
                 ['<b>이 쪽만의 짜임</b> — 따로 짠 쪽의 머리에 옅게 보여요. 누르면 고치기 · 이 짜임을 책 전체에 · 책의 틀로 되돌리기',
                  '<b>다른 쪽은 그대로</b> — [책 전체에]를 누르면 카일의 쪽도 같은 짜임이 돼요. 되돌릴 때는 언제든 책 이름 옆 틀 단추의 ‘바로 앞의 짜임으로’'])
            W("document.getElementById('fig-stage').remove()")
        W("Book.close()"); page.wait_for_timeout(300)

    # ---- 4 그림은 그림만 — 사전 · 장면 묶음 · 보기 창
    if want(4):
        s = W("(z) => Shots.create(z, { x: 700, y: 40 }, { name: '비 오는 날의 장면', open: false })", z); page.wait_for_timeout(300); W("async (w) => { Shots.addFiles(w, await (" + PAGES + ")()); }", s)
        for _ in range(60):
            if W("(w) => { const i = S.items[w]; return (i && i.n || 0) >= 3 && !Shots.uploading; }", s): break
            page.wait_for_timeout(200)
        page.wait_for_timeout(600); W("Labels.seed()"); page.wait_for_timeout(200)
        W("""async ([w]) => { const id = (Labels.all().find(l => l.n === '관계성') || {}).id, b = await Shots.load(w), P = b.pages; Object.assign(P[0], { t: '우산 하나에 둘', y: '한 사람은 어깨가 젖는다. 그 사람만 모른다.', u: '3화 끝, 온실에서 돌아오는 길', lb: [id], at: Date.now() - 864e5 }); Labels.bump(id, 1); Shots.save(w); }""", [s]); page.wait_for_timeout(900)
        W("([z]) => { Shots.load && 0; }", [z]); pi = W("async () => { const f = (await (" + PAGES + ")())[0], k = await Scrap.keepImage(f); return { b: k.bid, w: k.r.w, h: k.r.h }; }")
        W("([z, i]) => { tx(null, put => put('items', 'figimg', { kind: 'image', zone: z, x: 40, y: 40, w: 300, h: 300, z: 1, hidden: false, name: '우산 하나에 둘', memo: '', blob: i.b, iw: i.w, ih: i.h, ow: i.w, oh: i.h, createdAt: Date.now() }), { quiet: true }); App.render(); }", [z, pi]); page.wait_for_timeout(500)
        AR = .92
        def three():
            out = []
            W("(() => { void Dict.open({ mode: 'dict' }); })()"); page.wait_for_timeout(900); calm(); q = R(W, '.dx-pg.r'); r = [q[0] + 12, q[1] + 6, q[2] - 12, q[1] + 6 + (q[2] - q[0] - 24) * AR]; out.append(cut(page, r)); W("Dict.close()"); page.wait_for_timeout(300)
            W("(w) => { Shots.open(w); }", s); page.wait_for_timeout(1200); calm(); q = R(W, '.sx-stage'); w_ = q[2] - q[0]; h_ = q[3] - q[1]; e_ = min(w_, (h_ + 108) / AR); r = [q[0], q[1] + 1, q[0] + e_, q[1] + 1 + e_ * AR]; out.append(cut(page, r)); W("Shots.close()"); page.wait_for_timeout(300)
            W("(() => { void Watch.open('figimg'); })()"); page.wait_for_timeout(800); calm(); q = R(W, '#vw'); r = [q[0] + 1, q[1] + 1, q[2] - 1, q[1] + 1 + (q[2] - q[0] - 2) * AR]; out.append(cut(page, r)); W("Watch.close()"); page.wait_for_timeout(300); return out
        now = three(); W(SWAP, OLDCSS); page.wait_for_timeout(500); old = three(); W(BACK); page.wait_for_timeout(300)
        w1 = 424; g = 24; H = w1 * AR; parts = []; caps = ['사전 · 돌아보기', '장면 묶음', '그림을 보면서 메모']
        for i in range(3): parts.append({'src': old[i], 'x': 40 + i * (w1 + g), 'y': 34, 'w': w1, 'cap': f'전 — {caps[i]}'})
        for i in range(3): parts.append({'src': now[i], 'x': 40 + i * (w1 + g), 'y': 34 + H + 64, 'w': w1, 'cap': f'지금 — {caps[i]}'})
        p = W(STAGE, [parts, 1400, 34 + H * 2 + 64 + 80])
        shot(page, W, '04 - 그림은 그림만', [0, 0, 1400, p[5][3] + 26], [(1, p[0][0] - 2, p[0][1] + 2), (2, p[3][0] - 2, p[3][1] + 2)],
             ['<b>전</b> — 그림 둘레에 선이 있거나, 남는 자리가 한 단계 진한 색으로 채워졌어요',
              '<b>지금</b> — 어디서나 그림만 보여요. 판의 그림 · 링크 · 파일 위젯, 타래, 상자, 무드보드, 퀘스트 배너, 전체 보기의 카드까지 같아요'])
        W("document.getElementById('fig-stage').remove()")
    b.close()
print('done')
