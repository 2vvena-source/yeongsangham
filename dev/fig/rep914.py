# 영상함 그림 도구(dev/fig) — v9.14 보고 그림(책 다듬기 3단계: 구역 제목 바꾸기 + 종이 색을 따라가는 빈 색 · 글자 색). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep914.py [번호 …] → /tmp/vbox-fig/out/v9.14 그림 NN - ….png   (책 속 글과 그림은 전부 지어낸 예시)
#   1 종이 색을 따라가는 빈 색(전 | 지금)   2 쪽 꾸미기 — 검은 글자 · 흐린 글자   3 구역 제목(눌러서 책 전체 · 이 쪽만)   4 부르는 이름(인물 잡지 → 제품 소개)
import os, sys, base64
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep911.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep911의 도구(shot · box · selz · add …)
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.14 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
def cut(page, r): return 'data:image/png;base64,' + base64.b64encode(page.screenshot(clip={'x': r[0], 'y': r[1], 'width': r[2] - r[0], 'height': r[3] - r[1]})).decode()
# 오려 낸 화면 조각을 한 판에 늘어놓음 — parts = [{ src, x, y, w(보일 폭), cap(위에 붙는 말), pl(테 없이) }] → 조각마다 자리
STAGE = """([parts, w, h]) => { const o = document.getElementById('fig-stage'); if (o) o.remove(); const s = document.createElement('div'); s.id = 'fig-stage'; s.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;background:#F0EDE6;z-index:9000`; document.body.appendChild(s);
  return Promise.all(parts.map(p => new Promise(res => { const b = document.createElement('div'); b.style.cssText = `position:absolute;left:${p.x}px;top:${p.y}px;width:${p.w}px`; if (p.cap) { const c = document.createElement('div'); c.textContent = p.cap; c.style.cssText = 'font:400 19px/1 var(--font-title);color:#242321;margin:0 0 11px 2px'; b.appendChild(c); }
    const i = new Image(); i.style.cssText = `display:block;width:100%;${p.pl ? '' : 'border:1px solid #C9C3B8;border-radius:10px;'}`; i.onload = () => { b.appendChild(i); const r = i.getBoundingClientRect(); res([r.left, r.top, r.right, r.bottom]); }; i.src = p.src; s.appendChild(b); }))); }"""
PIC = """async () => { const c = document.createElement('canvas'); c.width = 1200; c.height = 500; const g = c.getContext('2d'); let s = g.createLinearGradient(0, 0, 0, 500); s.addColorStop(0, '#5F87B8'); s.addColorStop(.62, '#E9C9A4'); s.addColorStop(1, '#F4E2C0'); g.fillStyle = s; g.fillRect(0, 0, 1200, 500);
  g.fillStyle = '#F8EBC4'; g.beginPath(); g.arc(880, 300, 52, 0, 7); g.fill(); g.fillStyle = '#5B7A68'; g.beginPath(); g.moveTo(0, 390); g.bezierCurveTo(300, 280, 520, 420, 800, 360); g.bezierCurveTo(960, 325, 1080, 380, 1200, 340); g.lineTo(1200, 500); g.lineTo(0, 500); g.fill();
  g.fillStyle = '#3F5A4B'; g.beginPath(); g.moveTo(0, 450); g.bezierCurveTo(260, 390, 620, 480, 1200, 420); g.lineTo(1200, 500); g.lineTo(0, 500); g.fill(); g.fillStyle = '#F6F2E8'; g.fillRect(300, 300, 150, 92); g.fillStyle = '#B4523F'; g.beginPath(); g.moveTo(284, 304); g.lineTo(375, 244); g.lineTo(466, 304); g.fill(); g.fillStyle = '#5F87B8'; for (const x of [322, 366, 410]) g.fillRect(x, 324, 24, 36);
  const b = await new Promise(r => c.toBlob(r, 'image/png')), k = await Scrap.keepImage(new File([b], '언덕 위의 온실.png', { type: 'image/png' })); return { b: k.bid, w: k.r.w, h: k.r.h }; }"""
GOODS = """(im) => { const id = () => U.uid(), R = (v) => ['값', '크기', '색', '소재', '만든 곳'].map((k, i) => ({ k, v: v[i] })); const b = Book.view.body;
  b.ents = [{ id: id(), h: '온실 장갑', k: '소품', f: { mean: '손이 시린 사람에게 먼저 건네는 장갑.', prof: R(['1만 8천 원', '한 가지', '이끼 · 재', '양모 · 가죽', '북쪽 온실']), say: '벗어 주기 좋은 장갑이었다.', gap: '끼는 것보다 건네는 데 더 자주 쓰인다. 안쪽에 이름을 수놓을 수 있다.' }, its: [{ id: id(), t: '벗어서 건네는 손', im, f: { body: '손만 크게 보인다. 얼굴은 화면 밖에.', use: '포장 상자에 이 장면을 넣는다.' } }, { id: id(), t: '이름을 수놓은 안쪽', im: { g: ['#5B4B3A', '#D8C3A5', 150] }, f: {} }] },
    { id: id(), h: '김 서린 찻잔', k: '그릇', f: { mean: '두 손으로 감싸야 하는 잔.', prof: R(['2만 4천 원', '240ml', '흰색', '도자기', '강가 공방']) }, its: [{ id: id(), t: '창가', im: { g: ['#B8793A', '#F0DDB8', 140] }, f: {} }] }];
  b.L.forEach(d => { d.n = { mean: '한 줄 설명', prof: '제품 정보', say: '손님의 말', gap: '쓰는 법' }[d.id] || d.n; if (d.id === 'prof') d.rows = ['값', '크기', '색', '소재', '만든 곳']; }); b.R.forEach(d => { d.n = { body: '이 사진에 보이는 것', use: '덧붙임' }[d.id] || d.n; }); b.nm = { n: '제품 소개', ent: '제품', it: '사진' }; Book.view.eid = b.ents.find(e => e.h === '온실 장갑').id; Book.view.iid = null; Book.zMode(false); }"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('input')"); page.wait_for_timeout(900); im = W(PIC); z = W("Canvas.curZone().id")
    def book(tpl, name):
        w = W("([z, t, n]) => Book.create(z, t, { open: false, name: n })", [z, tpl, name]); page.wait_for_timeout(400); W("(w) => Book.open(w)", w); page.wait_for_timeout(700); page.click('.bk-fillsmp'); page.wait_for_timeout(700); return w
    def calm(): W("Zine.clear(); document.activeElement && document.activeElement.blur(); document.querySelectorAll('.dx-pg').forEach(p => { p.scrollTop = 0; })"); page.mouse.move(4, 4); page.wait_for_timeout(300)

    # ---- 1 종이 색을 따라가는 빈 색 — 전 | 지금
    if want(1):
        book('mag', '손끝 수첩'); W("(im) => { const b = Book.view.body; b.pp = '#ffe7b3'; b.ents[0].its[0].im = im; document.querySelector('.dx-pg.r .dx-t').value = '언덕 위의 온실'; Book.zMode(false); }", im); page.wait_for_timeout(600); calm()
        rg = R(W, '.dx-pg.r'); st = R(W, '.bk-strip'); tt = R(W, '.dx-pg.r .dx-t'); r = [rg[0] + 14, rg[1] + 2, rg[2] - 14, tt[3] + 7]
        now = cut(page, r)
        W("(() => { const e = document.querySelector('.dx-book'); e.className = 'dx-book p-own'; e.style.background = 'var(--zsheet)'; })()"); page.wait_for_timeout(200); old = cut(page, r)
        w1 = 640; k = w1 / (r[2] - r[0]); H = (r[3] - r[1]) * k
        p = W(STAGE, [[{'src': old, 'x': 40, 'y': 34, 'w': w1, 'cap': '전'}, {'src': now, 'x': 720, 'y': 34, 'w': w1, 'cap': '지금'}], 1400, 34 + 30 + H + 40])
        pl = R(W, '.dx-plate'); cp = R(W, '.dx-pg.r .dx-cap2 > span'); at = lambda q, x, y: (q[0] + (x - r[0]) * k, q[1] + (y - r[1]) * k)
        a1, a2, a3 = at(p[0], mid(pl)[0], pl[1] + 14), at(p[1], mid(pl)[0], pl[1] + 14), at(p[1], cp[0] + 78, mid(cp)[1])
        shot(page, W, '01 - 종이 색을 따라가는 빈 색', [0, 0, 1400, p[1][3] + 26], [(1, a1[0], a1[1]), (2, a2[0], a2[1]), (3, a3[0], a3[1])],
             ['<b>전</b> — 종이를 노랗게 바꿔도 사진 위아래에 남는 띠는 회색 그대로였어요',
              '<b>지금</b> — 띠가 종이 색을 따라가요. 선 · 점선 · 빈 칸 · 진행 막대 · 색인도 함께요',
              '<b>흐린 글자</b> — 회색 대신 종이와 어울리는 톤으로 바뀌고, 전보다 또렷해요'])
        W("document.getElementById('fig-stage').remove(); Book.close()"); page.wait_for_timeout(300)

    # ---- 2 쪽 꾸미기 — 검은 글자 · 흐린 글자
    if want(2):
        book('mag', '손끝 수첩'); W("(im) => { const b = Book.view.body; b.pp = '#ffe7b3'; b.pi = '#4a3524'; b.pd = '#8a6a4a'; b.ents[0].its[0].im = im; document.querySelector('.dx-pg.r .dx-t').value = '언덕 위의 온실'; Book.zMode(true); }", im); page.wait_for_timeout(600); calm()
        page.click('.bk-zpaper'); page.wait_for_timeout(500); page.mouse.move(4, 4)
        dg = RJ(W, "() => " + LAST); d = R(W, '.dx.bk'); q = lambda s: R(W, s); i0, i1, d1, own = q('.zl-papers [data-i=""]'), q('.zl-papers [data-i="#4a3524"]'), q('.zl-papers [data-d="#8a6a4a"]'), q('.zl-papers [data-i="~"]'); h1 = q('.dx-pg.l .dx-h1'); no = q('.dx-pg.l .dx-rh i'); cp = q('.dx-pg.r .dx-cap2 > span')
        shot(page, W, '02 - 쪽 꾸미기 글자 색', [d[0] - 14, max(0, d[1] - 14), d[2] + 14, max(d[3] + 14, dg[3] + 20)],
             [(1, i1[0] - 4, i1[1] - 4), (1, h1[0] - 22, h1[1] + 26), (2, d1[0] - 4, d1[1] - 4), (2, no[0] - 20, mid(no)[1]), (3, own[2] + 16, mid(own)[1] - 8), (4, i0[0] - 4, i0[1] - 4)],
             ['<b>검은 글자</b> — 제목과 본문의 색',
              '<b>흐린 글자</b> — 번호 · 안내 · 그림 아래 글의 색',
              '<b>직접 고르기</b> — 색상 선택기가 옆에 열려요(투명도까지). 고르는 동안 쪽에 바로 비쳐요',
              '<b>기본</b> — 종이에 맞춰 저절로 정해져요. 어두운 종이를 고르면 글자가 밝아져요'])
        ok(page); W("Book.close()"); page.wait_for_timeout(300)

    # ---- 3 구역 제목 — 눌러서 책 전체 · 이 쪽만
    if want(3):
        W("(() => { const s = document.createElement('style'); s.id = 'fig-toast'; s.textContent = '#toast.on{display:inline-flex!important}'; document.head.appendChild(s); })()")
        book('people', '겨울 온실 사람들'); W("Book.view.eid = Book.view.body.ents.find(e => e.h === '카일').id; Book.zMode(false)"); page.wait_for_timeout(400); calm()
        T = '.dx-pg.l .bk-fd[data-f="prof"] .cn'; page.click(T); page.keyboard.press('Control+A'); page.keyboard.type('기록 카드'); page.keyboard.press('End'); page.wait_for_timeout(250)
        pg = R(W, '.dx-pg.l'); gp = R(W, '.dx-pg.l .bk-fd[data-f="prof"]'); r1 = [pg[0] + 8, pg[1] + 4, pg[2] - 8, gp[3] + 10]; a = cut(page, r1); c1 = R(W, T)
        page.keyboard.press('Enter'); page.wait_for_timeout(350); to = R(W, '#toast'); tg = W("[...document.querySelectorAll('#toast .tact')].map(b => { const r = b.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })"); r2 = [to[0] - 4, to[1] - 4, to[2] + 4, to[3] + 4]
        W("document.querySelector('#toast').style.boxShadow = '0 0 0 40px #F0EDE6'"); tb = cut(page, r2); W("document.querySelector('#toast').style.boxShadow = ''")
        page.click('#toast .tact:has-text("되돌리기")'); page.wait_for_timeout(350); page.click('.bk-zed'); page.wait_for_timeout(450); page.hover(T); page.click('.dx-pg.l .bk-fd[data-f="prof"] .bk-only'); page.wait_for_timeout(350); page.keyboard.type('전과 기록'); page.keyboard.press('Enter'); page.wait_for_timeout(350); W("Zine.clear()"); page.hover('.dx-pg.l .bk-fd[data-f="mean"] .cn'); page.wait_for_timeout(300)
        pg3 = R(W, '.dx-pg.l'); gp3 = R(W, '.dx-pg.l .bk-fd[data-f="prof"]'); r3 = [pg3[0] + 8, pg3[1] + 4, pg3[2] - 8, gp3[3] + 10]; c = cut(page, r3); on = R(W, '.dx-pg.l .bk-fd[data-f="prof"] .bk-only')
        w1 = 640; k = w1 / (r1[2] - r1[0]); H1 = (r1[3] - r1[1]) * k; k3 = w1 / (r3[2] - r3[0]); tw = (r2[2] - r2[0])
        p = W(STAGE, [[{'src': a, 'x': 40, 'y': 34, 'w': w1, 'cap': '평소 화면 — 제목을 누르고 바로 쓰기'}, {'src': tb, 'x': 40, 'y': 34 + 30 + H1 + 26, 'w': tw, 'pl': 1}, {'src': c, 'x': 720, 'y': 34, 'w': w1, 'cap': '[편집]을 켰을 때 — 이 쪽만 다르게'}], 1400, 34 + 30 + H1 + 130])
        at = lambda q, r, k, x, y: (q[0] + (x - r[0]) * k, q[1] + (y - r[1]) * k)
        m1 = at(p[0], r1, k, c1[0] - 34, mid(c1)[1]); m2 = at(p[1], r2, 1, mid(tg[0])[0], tg[0][3] + 18); m3 = at(p[1], r2, 1, mid(tg[1])[0], tg[1][3] + 18); m4 = at(p[2], r3, k3, on[2] + 20, mid(on)[1])
        shot(page, W, '03 - 구역 제목', [0, 0, 1400, max(p[1][3] + 46, p[2][3] + 26)], [(1, m1[0], m1[1]), (2, m2[0], m2[1]), (3, m3[0], m3[1]), (4, m4[0], m4[1])],
             ['<b>제목을 누르고 바로 쓰기</b> — Enter를 누르면 이 책의 모든 인물 쪽이 함께 바뀌어요(오른쪽 쪽의 제목도 같아요)',
              '<b>알림의 [이 쪽만]</b> — 방금 바꾼 제목을 이 쪽에만 남기고, 다른 쪽은 원래 제목으로 둬요',
              '<b>[되돌리기]</b> — 바꾸기 전으로',
              '<b>제목 옆 [이 쪽만]</b> — [편집]을 켜고 제목에 마우스를 올리면 보여요. 켜면 그 쪽만 따로, 끄면 책의 제목으로 돌아가요'])
        W("document.getElementById('fig-stage').remove(); document.getElementById('fig-toast').remove(); Book.close()"); page.wait_for_timeout(300)

    # ---- 4 부르는 이름 — 인물 잡지 → 제품 소개
    if want(4):
        book('people', '온실 카탈로그'); W(GOODS, im); page.wait_for_timeout(600); page.click('.bk-edit'); page.wait_for_timeout(500); calm()
        d = R(W, '.dx.bk'); n = [R(W, f'.bk-nms .nm[data-nm="{k}"]') for k in ('n', 'ent', 'it')]; tp, ad, su, lc, rh, cp = (R(W, s) for s in ('.bk-tplb', '.bk-add', '.dx-sub', '.dx-pg.l .bk-lcap .nm', '.dx-pg.r .dx-rh i', '.dx-pg.r .dx-cap2 b')); pt = R(W, '.dx-pg.l .bk-fd[data-f="prof"] .cn')
        vis = lc is not None and lc[3] < d[3] - 90
        shot(page, W, '04 - 부르는 이름', [d[0] - 14, max(0, d[1] - 14), d[2] + 14, d[3] + 14],
             [(1, mid(n[0])[0], n[0][3] + 13), (1, tp[0] + 4, tp[3] + 8), (2, mid(n[1])[0], n[1][3] + 13), (2, ad[0] - 6, ad[3] + 4), (3, mid(n[2])[0], n[2][3] + 13), (3, rh[2] + 18, mid(rh)[1]), (3, cp[0] - 20, mid(cp)[1]), (4, pt[0] - 34, mid(pt)[1])] + ([(3, lc[2] + 8, lc[3] + 12)] if vis else []),
             ['<b>틀</b> — 인물 잡지 → 제품 소개. 윗줄 단추와 판의 표지에 보여요',
              '<b>왼쪽 쪽</b> — 인물 → 제품. ＋ 단추 · 찾기 · 표지에 보여요',
              '<b>오른쪽 쪽</b> — 순간 → 사진. 목록 · 쪽 머리 · 그림 아래에 보여요(그 자리를 눌러도 바뀌어요)',
              '<b>구역 제목</b> — 제품 정보 · 손님의 말처럼, 제목은 눌러서 바꿔요(그림 03). 부르는 이름은 비우면 원래대로 돌아가요'])
        W("Book.close()")
    b.close()
print('done')
