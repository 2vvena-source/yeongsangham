# v9.1 시험 — 작가 12/19 10:22 (v9.0.1 검수 답 · 건의 · PDF ★원본 그대로)
#   ① 크게 보기 — Esc로도 닫힘(칸에서 쓰던 중이면 먼저 칸에서 나오기) · 바깥을 눌러서는 안 닫힘 · 맞추기 이름 ‘전체 | 폭’
#   ② 접은 줄 — 띠 자리를 비우고 그림 위에 뜬 작은 판 · 흐리게(.55) → 올리면 진하게 · 많으면 마우스로 끌어서 옆으로(누르기와 섞이지 않음) · 펼친 띠의 ‘⌄ 접기’ 단추가 큼
#   ③ PDF 넣기 — 원본 한 파일 + 쪽마다 작은 그림 · 장마다 { e:'pdf', f, pn } · 가로 쪽은 가로로 · 위젯 장 수 · 용량(sz) · 같은 PDF는 다시 안 넣음 · 암호 걸린 PDF는 까닭을 알림
#   ④ PDF 보기 — 숨은 창(sandbox allow-scripts만 · 영상함 화면에는 pdf.js가 안 들어옴)이 그린 쪽 · 메모 칸 정보(이름 · 쪽 · PDF 크기) · 출처 자리 글 · 넘기기
#   ⑤ 크게 키우면 보이는 부분만 다시 선명하게(.d) · 굴리면 다시 덮음
#   ⑥ 새로 고침 뒤 — 저장소에서 받아 그림 · 저장소 설정(CORS)이 없으면 안내 판(설정 순서 창 — 붙여 넣을 한 줄 · 복사) · 설정 뒤 ‘다시 해 보기’
#   ⑦ 판에 놓은 PDF = PDF마다 묶음(이름 = 파일 이름) · 영상함 분야에서는 예전처럼 파일 · 장 빼기(같은 PDF의 다른 장이 있으면 PDF는 남김) · 정리 표 안전망 · 치우기(같은 파일 한 번)
#   ⑧ 화 보드 빈 묶음 카드 — ‘빈 묶음’이 한 번만 · 콘솔 오류 없음
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__), 'v90.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
import harness
FX = os.path.join(os.path.dirname(__file__), 'fx')
FOUR, FORTY, LOCKED = [open(os.path.join(FX, n), 'rb').read() for n in ('four.pdf', 'forty.pdf', 'locked.pdf')]

def add_pdf(page, W, wid, data, name):
    W("async (a) => { Shots.addFiles(a[0], [window.__b64(a[1], a[2], 'application/pdf')]); }", [wid, B64(data), name]); wait_up(page, W, 30000)
def drawn(page, W, ms=8000):   # 지금 장의 PDF 밑그림이 그려질 때까지
    for _ in range(int(ms / 100)):
        if W("(() => { const c = document.querySelector('.sx-pg > .sx-pdf canvas.b'); return !!c && c.classList.contains('on') && !!c.dataset.w; })()"): return True
        page.wait_for_timeout(100)
    return False
CVW = "(() => { const b = document.querySelector('.sx-pg > .sx-pdf'), c = b && b.querySelector('canvas.b'); return b ? [c.width, c.height, parseFloat(b.style.width), parseFloat(b.style.height)] : null; })()"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1400, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP)
    W("App.setSpace('scrap')"); page.wait_for_timeout(600); W(HIDE)
    check('판 표시 = 지금 판(v9.1 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [int(x) for x in 'v9.1'[1:].split('.')], W("VERSION"))

    # ③ PDF 넣기
    wid = W("Shots.create(Canvas.curZone().id, null, { name: 'PDF 시험' })"); page.wait_for_timeout(600)
    check('③ 빈 묶음 안내에 PDF', '그림 · PDF · 폴더 · zip' in W("document.querySelector('.sx-drop b').textContent"))
    page.click('.sx-top .sx-add'); page.wait_for_timeout(300); am = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('③ 장면 넣기 메뉴에 ‘PDF…’(쪽마다 한 장)', len(am) == 5 and am[1].startswith('PDF'), am)
    add_pdf(page, W, wid, FOUR, 'four.pdf'); W(HIDE)
    pg = W("(w => window.__body(w).pages)", wid); fs = W("(w => window.__sf(w))", wid)
    check('③ 4쪽 → 4장 · 장마다 e:pdf · 같은 파일 id · 쪽 1~4 · PDF 토큰', len(pg) == 4 and all(p['e'] == 'pdf' and p['f'] == pg[0]['f'] and p['k'] for p in pg) and [p['pn'] for p in pg] == [1, 2, 3, 4], pg)
    check('③ 저장소 = 원본 PDF 한 파일 + 쪽마다 작은 그림', sorted(x.split('.')[-1] for x in fs) == ['jpg', 'jpg', 'jpg', 'jpg', 'pdf'] and any(x.endswith(pg[0]['f'] + '.pdf') for x in fs), fs)
    check('③ 크기 = 100% 화면 크기(A4 794×1123) · 3쪽(가로)은 가로', (pg[0]['w'], pg[0]['h']) == (794, 1123) and pg[2]['w'] > pg[2]['h'], [(p['w'], p['h']) for p in pg])
    wd = W(f"(() => {{ const w = S.items['{wid}']; return [w.n, w.sz, w.cv.length]; }})()")
    check('③ 위젯 — 4장 · 용량 sz = PDF 바이트 · 표지 넉 장', wd == [4, len(FOUR), 4], wd)
    check('③ 위 줄 = ‘4장 · 7KB’(원본 그대로 보관한 크기)', W("document.querySelector('.sx-sub').textContent") == '4장 · 7KB', W("document.querySelector('.sx-sub').textContent"))
    add_pdf(page, W, wid, FOUR, 'four.pdf'); tt = W("document.getElementById('toast').textContent"); W(HIDE)
    check('③ 같은 PDF는 다시 안 넣음', len(W("(w => window.__body(w).pages)", wid)) == 4 and '이미' in tt, tt)
    add_pdf(page, W, wid, LOCKED, 'locked.pdf'); tt = W("document.getElementById('toast').textContent"); W(HIDE)
    check('③ 암호 걸린 PDF — 넣지 않고 까닭을 알림', len(W("(w => window.__body(w).pages)", wid)) == 4 and '암호 걸린 PDF' in tt, tt)

    # ④ PDF 보기
    check('④ 첫 장이 그려짐(밑그림)', drawn(page, W))
    cv = W(CVW); check('④ 밑그림 = 화면 크기 × 기기 배율(1)', cv and abs(cv[0] - round(cv[2])) <= 1 and abs(cv[1] - round(cv[3])) <= 2, cv)
    fr = W("[...document.querySelectorAll('iframe.pdf-fr')].map(f => [f.getAttribute('sandbox'), f.getAttribute('src')])")
    check('④ 그리기 창 = sandbox allow-scripts만(allow-same-origin 없음) · pdf/frame.html', fr == [['allow-scripts', 'pdf/frame.html?v=' + W("VERSION")]], fr)
    check('④ 영상함 화면에는 pdf.js가 안 들어옴(창 밖 주소에서만)', W("!performance.getEntriesByType('resource').some(e => /pdf\\/lib\\//.test(e.name)) && typeof pdfjsLib === 'undefined' && !document.querySelector('script[src*=\"pdf/lib\"]')"))
    fx = [f for f in page.frames if 'pdf/frame.html' in f.url][0]
    check('④ 그리기 창은 영상함 주소(함 열쇠)를 못 읽음', fx.evaluate("(() => { try { return 'read:' + parent.location.href; } catch (e) { return 'blocked'; } })()") == 'blocked' and fx.evaluate("self.origin") == 'null')
    mt = W("[document.querySelector('.sx-meta').textContent, document.querySelector('.sx-s').placeholder, document.querySelector('.sx-open').title]")
    check('④ 메모 칸 — 이름 · 쪽 · PDF 크기 · 출처 자리 글 · 원본은 이 쪽부터', mt[0] == 'four.pdf · 1쪽 · PDF 7KB' and mt[1] == 'four · 1쪽' and '이 쪽부터' in mt[2], mt)
    th = W("[document.querySelectorAll('.sx-ths .sx-th img').length, document.querySelector('.sx-pg > .sx-pdf').style.backgroundImage.startsWith('url(')]")
    check('④ 띠의 작은 그림 4 · 그리기 전엔 작은 그림이 바탕', th == [4, True], th)
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(200); page.keyboard.press('ArrowRight'); ok3 = drawn(page, W); cv3 = W(CVW)
    check('④ → → = 3쪽(가로) · 가로로 그려짐', ok3 and W("document.querySelector('.sx-mi').textContent") == '3번째 장' and cv3[0] > cv3[1], cv3)
    page.keyboard.press('Home'); drawn(page, W)

    # ① 크게 보기 — 전체 | 폭 · Esc
    page.click('.sx-pg > .sx-im'); page.wait_for_timeout(400)
    zs = W("[...document.querySelectorAll('.sx-zseg button')].map(b => b.textContent)")
    check('① 맞추기 이름 = 전체 | 폭(옛 ‘한 장’ → ‘전체’)', zs == ['전체', '폭'], zs)
    check('① 크기 막대 설명도 ‘전체’ · 닫기 단추에 (Esc)', '전체' in W("document.querySelector('.sx-zr').getAttribute('aria-label')") and '(Esc)' in W("document.querySelector('.sx-zx').title"))
    # ⑤ 키우면 보이는 부분만 선명하게
    W("(() => { const r = document.querySelector('.sx-zr'); r.value = '1000'; r.dispatchEvent(new Event('input', { bubbles: true })); })()"); page.wait_for_timeout(900)
    dt = W("""(() => { const b = document.querySelector('.sx-pg > .sx-pdf'), c = b.querySelector('canvas.b'), d = b.querySelector('canvas.d'), cw = parseFloat(b.style.width);
      return [cw, c.width, !d.hidden, d.width, parseFloat(d.style.width), d.dataset.r || '']; })()""")
    check('⑤ 크게 키우면 밑그림은 끝(PCAP)에 멈추고 · 보이는 부분은 제 크기로 다시(.d — 1점 = 1점)', dt[1] < dt[0] * 0.95 and dt[2] and abs(dt[3] / dt[4] - 1) < 0.02, dt)
    r0 = dt[5]; W("(() => { const p = document.querySelector('.sx-pg'); p.scrollTop += 900; p.scrollLeft += 600; })()"); page.wait_for_timeout(900)
    r1 = W("document.querySelector('.sx-pg > .sx-pdf canvas.d').dataset.r"); vis = W("""(() => { const p = document.querySelector('.sx-pg'), b = document.querySelector('.sx-pg > .sx-pdf'), d = b.querySelector('canvas.d'), pr = p.getBoundingClientRect(), dr = d.getBoundingClientRect();
      return !d.hidden && dr.left <= pr.left + 1 && dr.top <= pr.top + 1 && dr.right >= pr.right - 1 && dr.bottom >= pr.bottom - 1; })()""")
    check('⑤ 굴리면 새로 보이는 곳을 다시 선명하게 덮음', r1 != r0 and vis, [r0, r1])
    page.click('.sx-zseg [data-f=page]'); page.wait_for_timeout(500)
    check('⑤ ‘전체’로 줄이면 선명 칸(.d)은 접고 밑그림만', W("document.querySelector('.sx-pg > .sx-pdf canvas.d').hidden"))
    page.mouse.click(30, 450); page.wait_for_timeout(200)
    check('① 어두운 판(바깥)을 눌러도 크게 보기 그대로', W("document.querySelector('.sx').classList.contains('big')"))
    page.click('.sx-t'); page.keyboard.type('첫 장의 붉은 띠'); page.keyboard.press('Escape'); page.wait_for_timeout(150)
    check('① 칸에서 쓰던 중 Esc = 칸에서 나오기만(크게 보기 그대로)', W("document.querySelector('.sx').classList.contains('big') && !document.activeElement.closest('.sx-memo')"))
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    check('① 다시 Esc = 크게 보기 닫힘 · 묶음 창은 그대로', W("!!document.querySelector('.sx-bd') && !document.querySelector('.sx').classList.contains('big')"))
    page.wait_for_timeout(900)
    check('① 크게 보기에서 쓴 메모 저장', W("(w => window.__body(w).pages[0].t)", wid) == '첫 장의 붉은 띠')

    # ② 펼친 띠의 접기 단추 · 접은 줄(40장 — 끌어서 옆으로)
    fb = W("(() => { const b = document.querySelector('.sx-fold'), r = b.getBoundingClientRect(), i = b.querySelector('.ic').getBoundingClientRect(); return [Math.round(r.height), Math.round(r.width), b.textContent.trim(), Math.round(i.width), getComputedStyle(b).borderTopWidth]; })()")
    check('② 펼친 띠의 ⌄ 접기 단추 — 크게(높이 34 · 글 ‘접기’ · 18px 화살표 · 테두리)', fb[0] >= 32 and fb[1] >= 64 and fb[2] == '접기' and fb[3] >= 17 and fb[4] == '1px', fb)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    fid = W("Shots.create(Canvas.curZone().id, { x: 700, y: 40 }, { name: '마흔 쪽' })"); page.wait_for_timeout(500)
    add_pdf(page, W, fid, FORTY, 'forty.pdf'); W(HIDE)
    check('② 40쪽 PDF → 40장', len(W("(w => window.__body(w).pages)", fid)) == 40)
    page.click('.sx-fold'); page.wait_for_timeout(400)
    rl = W("""(() => { const r = document.querySelector('.sx-rail'), rr = r.getBoundingClientRect(), s = document.querySelector('.sx-stage').getBoundingClientRect(), i = document.querySelector('.sx-pg > .sx-im').getBoundingClientRect(), t = r.querySelector('.sx-rt');
      return [r.hidden, Math.round(s.bottom - rr.bottom), i.bottom > rr.top + 4, +getComputedStyle(r).opacity, t.scrollWidth > t.clientWidth + 20, t.classList.contains('sf-x'), getComputedStyle(t).cursor, getComputedStyle(document.querySelector('.sx-pg')).paddingBottom]; })()""")
    check('② 접으면 띠 자리를 비우고 그림 위에 뜬 작은 판(그림이 판 밑까지 · 흐리게 .55)', rl[0] is False and 14 <= rl[1] <= 26 and rl[2] and abs(rl[3] - 0.55) < 0.06 and rl[7] == '24px', rl)
    check('② 40장 — 줄이 넘쳐 옆으로 · 끝 흐림 · 손 모양(끌 수 있음)', rl[4] and rl[5] and rl[6] == 'grab', rl)
    rb = W("(() => { const r = document.querySelector('.sx-rt').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()")
    page.mouse.move(rb[0] + 40, (rb[1] + rb[3]) / 2); page.wait_for_timeout(350)
    hv = W("(() => { const r = document.querySelector('.sx-rail'); return [+getComputedStyle(r).opacity, new DOMMatrix(getComputedStyle(r).transform).m42]; })()")
    check('② 마우스를 올리면 진하게 · 살짝 떠오름(팝업)', abs(hv[0] - 1) < 0.02 and hv[1] < -2, hv)
    s0 = W("document.querySelector('.sx-rt').scrollLeft"); mi0 = W("document.querySelector('.sx-mi').textContent")
    page.mouse.move(rb[2] - 30, (rb[1] + rb[3]) / 2); page.mouse.down(); page.mouse.move(rb[0] + 30, (rb[1] + rb[3]) / 2, steps=14); page.mouse.up(); page.wait_for_timeout(250)
    s1 = W("document.querySelector('.sx-rt').scrollLeft")
    check('② 마우스로 끌면 줄이 옆으로 밀림 · 놓아도 장은 그대로(누르기와 안 섞임)', s1 > s0 + 100 and W("document.querySelector('.sx-mi').textContent") == mi0, [s0, s1, mi0])
    tgt = W("(() => { const r = document.querySelector('.sx-rt').getBoundingClientRect(), b = [...document.querySelectorAll('.sx-rth')].find(x => { const q = x.getBoundingClientRect(); return q.left > r.left + 30 && q.right < r.right - 30; }); const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, b.getAttribute('aria-label')]; })()")
    page.mouse.click(tgt[0], tgt[1]); page.wait_for_timeout(400)
    check('② 끌지 않고 누르면 그 장으로', W("document.querySelector('.sx-mi').textContent") == tgt[2].replace(' 장', ' 장'), [tgt[2], W("document.querySelector('.sx-mi').textContent")])
    page.mouse.move(rb[0] + 40, (rb[1] + rb[3]) / 2); s2 = W("document.querySelector('.sx-rt').scrollLeft"); mi2 = W("document.querySelector('.sx-mi').textContent"); page.mouse.wheel(0, 400); page.wait_for_timeout(250)
    check('② 휠도 줄만 옆으로(장은 그대로)', W("document.querySelector('.sx-rt').scrollLeft") > s2 and W("document.querySelector('.sx-mi').textContent") == mi2, [s2, mi2])
    page.click('.sx-unfold'); page.wait_for_timeout(300)
    check('② ⌃ 펼치기 → 띠가 돌아옴', W("!document.querySelector('.sx-strip').hidden && document.querySelector('.sx-rail').hidden && !UI.sxFold"))
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ⑦ 장 빼기 · 정리 표 · 판에 놓은 PDF · 영상함 분야
    W("(w => Shots.open(w))", wid); page.wait_for_timeout(500); drawn(page, W)
    pdfref = 'f:shots/%s/%s.pdf' % (wid, pg[0]['f'])
    page.click('.sx-del'); page.wait_for_timeout(600)
    gn = W("(a) => Object.values(S.gone || {}).filter(x => x && x.item === a).map(x => x.ref)", wid)
    check('⑦ PDF 장 하나 빼기 — 작은 그림만 정리 표에(같은 PDF의 다른 장이 남아 PDF 파일은 그대로)', len(gn) == 1 and gn[0].endswith('.t.jpg') and pdfref not in gn, gn)
    W("(a) => Store.write('gone', 'zz~test', { id: 'zz~test', ref: a[1], item: a[0], at: Date.now() - 2 * 86400000 })", [wid, pdfref]); page.wait_for_timeout(200)
    page.click('.sx-t'); page.keyboard.type(' — 다시'); page.click('.sx-y'); page.wait_for_timeout(1300)
    check('⑦ 정리 표 안전망 — 아직 쓰는 PDF가 표에 올라 있으면 저장할 때 뺌', not W("!!(S.gone || {})['zz~test']"))
    page.keyboard.press('Escape'); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    n0 = W("Object.values(S.items).filter(w => w.kind === 'shots').length"); f0 = W("Object.values(S.items).filter(w => w.kind === 'file').length")
    W("(a) => { const f = window.__b64(a, '겨울 온실 화보.pdf', 'application/pdf'); Canvas.placeScrap({ links: [], text: '', yt: [], files: [], uploads: [f], dirs: 0 }, Canvas.curZone().id, { x: 80, y: 700 }); }", B64(FOUR)); page.wait_for_timeout(800); wait_up(page, W, 30000); W(HIDE)
    nw = W("Object.values(S.items).filter(w => w.kind === 'shots').map(w => [w.name, w.n]).find(x => x[0] === '겨울 온실 화보')")
    check('⑦ 판에 놓은 PDF = 장면 묶음(이름 = 파일 이름 · 4장) · 파일 위젯은 안 생김', nw == ['겨울 온실 화보', 4] and W("Object.values(S.items).filter(w => w.kind === 'shots').length") == n0 + 1 and W("Object.values(S.items).filter(w => w.kind === 'file').length") == f0, nw)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    W("() => { const f = new File([new Uint8Array(3000).fill(120)], '깨진 자료.pdf', { type: 'application/pdf' }); Canvas.placeScrap({ links: [], text: '', yt: [], files: [], uploads: [f], dirs: 0 }, Canvas.curZone().id, { x: 420, y: 700 }); }"); page.wait_for_timeout(1500); W(HIDE)
    bw = W("[Object.values(S.items).filter(w => w.kind === 'file' && w.name === '깨진 자료.pdf').length, Object.values(S.items).filter(w => w.kind === 'shots' && w.name === '깨진 자료').length, !!document.querySelector('.sx-bd')]")
    check('⑦ PDF로 못 읽는 것(깨진 파일)은 예전처럼 파일 위젯 · 빈 묶음을 만들지 않음', bw == [1, 0, False], bw)
    check('⑦ 영상함 분야에서는 PDF를 예전처럼 파일로(장면 묶음은 스크랩존 · 이야기존)', W("(() => { const s = M.space(); App.setSpace('video'); const v = Shots.takesPdf(); App.setSpace(s); return v === false && Shots.takesPdf() === true; })()"))
    page.wait_for_timeout(600)

    # ⑥ 새로 고침 — 저장소에서 받아 그림 / 설정이 없으면 안내
    harness.PDF_TEST['bytes'] = FOUR; harness.PDF_TEST['cors'] = True; h0 = harness.PDF_TEST['hits']
    page.reload(); page.wait_for_timeout(2000); W(HELP); W("App.setSpace('scrap')"); page.wait_for_timeout(600); W(HIDE)
    W("(w => Shots.open(w))", wid); page.wait_for_timeout(300)
    check('⑥ 새로 고침 뒤 — 저장소에서 원본 PDF를 받아 그림', drawn(page, W, 12000) and harness.PDF_TEST['hits'] > h0 and W("document.querySelector('.sx-pst').hidden"), harness.PDF_TEST['hits'])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    harness.PDF_TEST['cors'] = False
    page.reload(); page.wait_for_timeout(2000); W(HELP); W("App.setSpace('scrap')"); page.wait_for_timeout(600); W(HIDE)
    W("(w => Shots.open(w))", wid); page.wait_for_timeout(2500)
    ps = W("(() => { const p = document.querySelector('.sx-pst'); return [p.hidden, p.dataset.st, p.querySelector('b') && p.querySelector('b').textContent, [...p.querySelectorAll('button')].map(b => b.textContent.trim())]; })()")
    check('⑥ 저장소 설정(CORS)이 없으면 — 안내 판(설정 순서 보기 · 다시 해 보기 · 원본을 새 탭에서)', ps[0] is False and ps[1] == 'cors' and '저장소 설정' in ps[2] and ps[3] == ['설정 순서 보기', '다시 해 보기', '원본을 새 탭에서'], ps)
    check('⑥ 그래도 작은 그림이 바탕 · 넘기기 · 메모는 됨', W("document.querySelector('.sx-pg > .sx-pdf').style.backgroundImage.includes('.t.jpg')") and W("(() => { document.querySelector('.sx-nv.next').click(); return document.querySelector('.sx-mi').textContent; })()") == '2번째 장')
    page.wait_for_timeout(300)
    check('⑥ 같은 PDF의 다른 장에서도 같은 안내(다시 받지 않음)', W("document.querySelector('.sx-pst').dataset.st") == 'cors')
    page.click('.sx-pguide'); page.wait_for_timeout(400)
    gd = W("""(() => { const d = document.querySelector('.dlg.sx-guide'); if (!d) return null; return [d.querySelectorAll('.sx-gp[data-g="1"] .sx-gd > li').length, d.querySelector('.sx-gline').textContent, d.querySelector('.sx-gopen').href, !!d.querySelector('.sx-gp[data-g="2"]') && d.querySelector('.sx-gp[data-g="2"]').hidden, d.querySelector('h3').textContent]; })()""")
    check('⑥ 설정 순서 창 — 네 걸음 · 붙여 넣을 한 줄(이 사이트만 · 이 저장소) · 콘솔 여는 단추 · 큰 PDF 칸', gd and gd[0] == 4 and 'https://2vvena-source.github.io' in gd[1] and 'gcloud storage buckets update gs://vbox-yeongsangham.firebasestorage.app --cors-file=cors.json' in gd[1] and 'cloudshell=true' in gd[2] and 'project=vbox-yeongsangham' in gd[2] and gd[3], gd)
    page.click('.sx-gcopy'); page.wait_for_timeout(300)
    check('⑥ ‘한 줄 복사’ = 그 줄이 클립보드에', W("navigator.clipboard.readText()") == gd[1])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('⑥ Esc = 설정 창만 닫힘(묶음 창 그대로)', W("!document.querySelector('.dlg.sx-guide') && !!document.querySelector('.sx-bd')"))
    harness.PDF_TEST['cors'] = True; page.click('.sx-pretry')
    check('⑥ 설정 뒤 ‘다시 해 보기’ → 원본이 펼쳐짐 · 안내 판 사라짐', drawn(page, W, 12000) and W("document.querySelector('.sx-pst').hidden"))
    W("Shots.guide(2)"); page.wait_for_timeout(300)
    check('⑥ 100MB 넘는 PDF 알림에서 열면 ‘큰 PDF’ 칸이 먼저 보임(v9.2 두 갈래 ②)', W("!!document.querySelector('.sx-guide .sx-gtabs [data-g=\"2\"].on') && !document.querySelector('.sx-guide .sx-gp[data-g=\"2\"]').hidden")); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ⑦ 치우기 — 같은 PDF 파일은 한 번만
    d0 = W("window.__fbFileDels || 0"); W("(w => Shots.purge(w))", fid); page.wait_for_timeout(1500)
    check('⑦ 묶음을 완전히 지우면 파일 전부(PDF 한 번 + 작은 그림 40)', W("window.__fbFileDels || 0") - d0 == 41 and not W("(w => window.__sf(w))", fid), W("window.__fbFileDels || 0") - d0)

    # ⑧ 이야기존 화 보드 — 빈 묶음 글은 한 번
    W("App.setSpace('story')"); page.wait_for_timeout(700); W(HIDE)
    page.click('#stview [data-sv="hwa"]'); page.wait_for_timeout(800)
    page.click('.hw-col .hw-add'); page.wait_for_timeout(300); menu_pick(page, '장면 묶음'); page.wait_for_timeout(700)
    eid = W("document.querySelector('.sx-bd') ? (Shots.view || {}).wid : null"); page.keyboard.press('Escape'); page.wait_for_timeout(500)
    hc = W("(e => { const c = document.querySelector(`.hw-card.k-shots[data-wb=\"${e}\"]`); return c ? [(c.textContent.match(/빈 묶음/g) || []).length, c.querySelector('.h .c').textContent] : null; })", eid)
    check('⑧ 화 보드의 빈 묶음 카드 — ‘빈 묶음’ 글이 한 번만(머리 글은 비움)', hc == [1, ''], hc)
    errs = [e for e in errs if 'net::ERR_FAILED' not in e]   # ⑥ 설정 없는 저장소를 흉내 낸 막힘(실제로도 콘솔에 한 줄)
    check('콘솔 오류 없음', not errs, errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
