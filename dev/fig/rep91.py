# 영상함 그림 도구(dev/fig) — v9.1 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep91.py → /tmp/vbox-fig/out/v9.1 그림 N - ….png  (시험용 소설 PDF는 reportlab으로 그 자리에서 만듦 — 지어낸 글)
#   1 PDF를 쪽마다 원본 그대로   2 크게 키워도 글자가 선명(전체 | 폭 · Esc)   3 접은 줄 = 그림 위에 뜬 작은 판(끌어서 옆으로)
#   4 펼친 띠의 ⌄ 접기 단추   5 저장소 설정 전 — 안내 판   6 설정 순서 창(한 번만)
import os, sys, base64, re
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep90.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])
import harness
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.1 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
def wait_up(page, W):
    for _ in range(150):
        page.wait_for_timeout(200)
        if not W("Shots.uploading"): break
    page.wait_for_timeout(500)
def drawn(page, W):
    for _ in range(80):
        if W("(() => { const c = document.querySelector('.sx-pg > .sx-pdf canvas.b'); return !!c && c.classList.contains('on'); })()"): break
        page.wait_for_timeout(100)
    page.wait_for_timeout(300)

def novel():   # 지어낸 짧은 글(그림용) — 한글 글꼴은 PDF에 넣지 않은 꼴(CID) → 그리기 창이 cmaps로 읽음
    from reportlab.lib.pagesizes import A5
    from reportlab.pdfgen import canvas
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.cidfonts import UnicodeCIDFont
    from reportlab.lib.colors import Color
    import io
    pdfmetrics.registerFont(UnicodeCIDFont('HYSMyeongJo-Medium')); pdfmetrics.registerFont(UnicodeCIDFont('HYGothic-Medium'))
    W_, H_ = A5; buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=A5)
    PAGES = [
     ["온실 문이 열리자 김 서린 유리 너머로 그가 보였다.", "장갑을 벗던 손이 잠깐 멈췄다.", "", "“춥지 않아요.”", "", "말은 그렇게 했지만, 그는 이미 제 장갑을 벗어", "내 손에 쥐여 주고 있었다. 체온이 남은 가죽이", "손가락 사이로 천천히 스며들었다.", "", "“거짓말하는 사람치고는 손이 너무 빠르네요.”", "", "그가 고개를 돌렸다. 귀 끝이 붉었다."],
     ["나는 장갑을 돌려주지 않았다.", "돌려주면 이 순간이 끝날 것 같아서.", "", "온실 천장에서 녹은 눈이 한 방울 떨어졌다.", "그가 손을 뻗어 내 머리 위를 가렸다.", "", "“젖어요.”", "", "“당신이 더 젖었어요.”", "", "우리는 둘 다 웃지 않았다. 웃으면 들킬 것 같았다."],
     ["그날 밤, 나는 장갑을 베개 옆에 두고 잤다.", "", "손가락 끝에 남은 냄새가 흙이었는지, 겨울이었는지,", "아니면 그 사람이었는지 모르겠다.", "", "다만 내일도 온실 문을 열 이유가 생겼다는 것만은", "분명했다."]]
    c.setFillColor(Color(0.93, 0.91, 0.86)); c.rect(0, 0, W_, H_, fill=1, stroke=0)
    c.setFillColor(Color(0.20, 0.30, 0.26)); c.rect(0, H_ * 0.42, W_, H_ * 0.26, fill=1, stroke=0)
    c.setFillColor(Color(0.97, 0.96, 0.92)); c.setFont('HYSMyeongJo-Medium', 34); c.drawCentredString(W_ / 2, H_ * 0.55, '겨울 온실')
    c.setFont('HYGothic-Medium', 11); c.drawCentredString(W_ / 2, H_ * 0.47, '2권 · 장갑을 벗는 손'); c.showPage()
    for i, lines in enumerate(PAGES):
        c.setFillColor(Color(0.99, 0.985, 0.97)); c.rect(0, 0, W_, H_, fill=1, stroke=0)
        c.setFont('HYGothic-Medium', 8); c.setFillColor(Color(0.5, 0.5, 0.47)); c.drawString(48, H_ - 40, '겨울 온실 2권'); c.drawRightString(W_ - 48, 36, str(33 + i))
        c.setFillColor(Color(0.13, 0.13, 0.12)); c.setFont('HYSMyeongJo-Medium', 11.2); y = H_ - 72
        for ln in lines: c.drawString(48, y, ln); y -= 21
        c.showPage()
    c.save(); return buf.getvalue()
NOVEL = novel()
STYLE = "() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important} #app{height:900px!important} .backdrop{bottom:auto!important;height:900px!important}'; document.head.appendChild(s); window.dispatchEvent(new Event('resize')); }"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('scrap')"); page.wait_for_timeout(600)
    wid = W("Shots.create(Canvas.curZone().id, null, { name: '겨울 온실 2권' })"); page.wait_for_timeout(700)
    W("async (a) => { const u = Uint8Array.from(atob(a[1]), c => c.charCodeAt(0)); Shots.addFiles(a[0], [new File([u], '겨울 온실 2권.pdf', { type: 'application/pdf' })]); }", [wid, base64.b64encode(NOVEL).decode()]); wait_up(page, W)
    page.keyboard.press('ArrowRight'); drawn(page, W)
    page.fill('.sx-t', '장갑을 쥐여 주는 손')
    page.fill('.sx-y', '“춥지 않아요”라고 하면서 손은 이미 장갑을 벗고 있다. 말과 손이 어긋나는 자리에서 마음이 들킨다.')
    page.fill('.sx-u', '3화 온실 — 여주가 우산을 건네는 대목에 같은 어긋남을.'); page.wait_for_timeout(1100)
    W("document.activeElement && document.activeElement.blur()"); page.wait_for_timeout(200)

    # 1 PDF를 쪽마다 원본 그대로
    im = R(W, '.sx-pg > .sx-im'); sb = R(W, '.sx-sub'); s_ = R(W, '.sx-s'); mt = R(W, '.sx-meta'); op = R(W, '.sx-open'); ad = R(W, '.sx-top .sx-add')
    shot(page, W, '1 - PDF를 쪽마다 원본 그대로', [0, 0, 1400, 900],
         [(1, im[0] - 22, im[1] + 120), (2, sb[2] + 18, (sb[1] + sb[3]) / 2), (3, s_[0] - 10, (s_[1] + s_[3]) / 2 - 22), (4, mt[0] - 4, mt[1] - 18), (5, (op[0] + op[2]) / 2, op[1] - 18), (6, (ad[0] + ad[2]) / 2, ad[3] + 18)],
         ['<b>PDF가 쪽마다 한 장</b> — 원본 PDF를 그대로 그려요(글자도 원본 그대로 · 줄이지 않음). ← → · 휠 · 띠로 넘기고 장마다 메모',
          '<b>장 수 · 보관한 크기</b> — 원본 그대로 저장소에 둔 크기(용량 보기)',
          '<b>출처 칸</b> — 비워 두면 ‘PDF 이름 · 쪽’이 먼저 보여요',
          '<b>이 장의 정보</b> — 파일 이름 · 몇 쪽 · PDF 크기',
          '<b>원본</b> — 새 탭에서 원본 PDF를 이 쪽부터',
          '<b>장면 넣기 › PDF…</b> — 끌어다 놓아도 돼요. 판(스크랩존 · 이야기존)에 PDF를 놓으면 PDF마다 새 묶음(이름 = 파일 이름)'])

    # 2 크게 키워도 선명
    page.click('.sx-pg > .sx-im'); page.wait_for_timeout(500)
    W("(() => { const r = document.querySelector('.sx-zr'); r.value = '640'; r.dispatchEvent(new Event('input', { bubbles: true })); })()"); page.wait_for_timeout(300)
    W("(() => { const p = document.querySelector('.sx-pg'), b = document.querySelector('.sx-pg > .sx-pdf'); p.scrollLeft = b.offsetLeft + b.offsetWidth * 0.06; p.scrollTop = b.offsetTop + b.offsetHeight * 0.34; })()"); page.wait_for_timeout(1600)
    W("document.activeElement && document.activeElement.blur()")
    pg = R(W, '.sx-pg'); zr = R(W, '.sx-zr'); sg = R(W, '.sx-zseg'); zx = R(W, '.sx-zx'); zb = R(W, '.sx-zbar')
    shot(page, W, '2 - 크게 키워도 글자가 선명', [0, 0, 1400, 900],
         [(1, pg[0] + 40, pg[1] + 40), (2, (zr[0] + zr[2]) / 2, zb[1] - 16), (3, sg[2] + 18, (sg[1] + sg[3]) / 2), (4, zx[0] - 18, (zx[1] + zx[3]) / 2)],
         ['<b>키울수록 다시 그려요</b> — 보이는 부분만 그 크기로 새로 그려서, 그림처럼 뭉개지지 않고 글자가 또렷해요',
          '<b>크기 막대</b> — 끌거나 − + · Ctrl+휠',
          '<b>전체 · 폭</b> — 이름을 ‘한 장’에서 ‘전체’로 바꿨어요',
          '<b>닫기 = 이 단추 또는 Esc</b> — 바깥(어두운 판)을 눌러서는 안 닫혀요. 메모 칸에서 쓰던 중이면 첫 Esc는 칸에서 나오기만'])
    page.keyboard.press('Escape'); page.wait_for_timeout(300); page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # 3 접은 줄 — 그림 위에 뜬 작은 판(36장)
    sid = W("Shots.create(Canvas.curZone().id, { x: 720, y: 40 }, { name: '손이 먼저 나가는 장면' })"); page.wait_for_timeout(700)
    W(MAKE, [PAGE_SRC, 36]); W("(wid) => Shots.addFiles(wid, window.__files)", sid); wait_up(page, W)
    page.click('.sx-th:nth-child(12)'); page.wait_for_timeout(300)
    # 4 펼친 띠의 접기 단추(접기 전에)
    st = R(W, '.sx-strip'); fb = R(W, '.sx-fold')
    shot(page, W, '4 - 펼친 띠의 접기 단추', [st[0], st[1] - 20, st[2], st[3] + 6],
         [(1, fb[0] - 18, (fb[1] + fb[3]) / 2)],
         ['<b>⌄ 접기</b> — 단추를 크게 · 글자를 붙여 눈에 띄게. 누르면 띠가 접히고 그림 위에 작은 줄이 떠요'])
    page.click('.sx-fold'); page.wait_for_timeout(400)
    rt = R(W, '.sx-rt'); page.mouse.move(rt[0] + 60, (rt[1] + rt[3]) / 2); page.wait_for_timeout(300)
    W("(() => { const t = document.querySelector('.sx-rt'); t.scrollLeft = (t.scrollWidth - t.clientWidth) * 0.38; t.dispatchEvent(new Event('scroll')); })()"); page.wait_for_timeout(300)
    rl = R(W, '.sx-rail'); uf = R(W, '.sx-unfold'); sx = R(W, '.sx'); rt = R(W, '.sx-rt')
    shot(page, W, '3 - 접은 줄은 그림 위에 뜬 작은 판', [sx[0] - 10, sx[1] - 10, sx[2] + 10, sx[3] + 10],
         [(1, rl[0] - 18, rl[1] + 8), (2, rt[0] + 14, rt[1] - 18), (3, rt[2] - 14, rt[1] - 18), (4, uf[2] + 18, (uf[1] + uf[3]) / 2)],
         ['<b>띠를 접으면 그림 위에 작은 판으로 떠요</b> — 띠 자리를 비우니 그림이 아래까지 커져요. 평소엔 흐리게, 마우스를 올리면 진하게 살짝 떠올라요',
          '<b>많으면 마우스로 끌어서 옆으로</b> — 양 끝이 흐리면 그쪽에 더 있어요(휠도 됨)',
          '<b>끌지 않고 누르면 그 장으로</b> — 끄는 것과 누르는 것이 섞이지 않아요',
          '<b>⌃ 펼치기</b> — 띠가 돌아와요(이 기기에 기억)'])
    page.click('.sx-unfold'); page.wait_for_timeout(300); page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # 5 · 6 저장소 설정 전 — 새로 고침 뒤 PDF(작은 그림은 진짜 것 — 가짜 저장소가 새로 고침 뒤 주소로 내주게)
    TH = W("""async (wid) => { const out = {}; for (const [rel, u] of Object.entries(window.__fbBlobUrls || {})) { if (!rel.includes(wid) || !rel.endsWith('.t.jpg')) continue;
        const a = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); out[rel] = btoa(s); } return out; }""", wid)
    TH = {k: base64.b64decode(v) for k, v in TH.items()}
    def thumbs(route):
        u = route.request.url.split('?')[0]; hit = next((v for k, v in TH.items() if u.endswith(k)), None)
        if hit is None: route.fallback(); return
        route.fulfill(status=200, content_type='image/jpeg', body=hit)
    ctx.route(re.compile(r'https://files\.test/.*\.t\.jpg.*'), thumbs)
    harness.PDF_TEST['bytes'] = NOVEL; harness.PDF_TEST['cors'] = False
    page.reload(); page.wait_for_timeout(2000); W(STYLE); W("App.setSpace('scrap')"); page.wait_for_timeout(600)
    W("(w => Shots.open(w))", wid); page.wait_for_timeout(600); page.keyboard.press('ArrowRight'); page.wait_for_timeout(2500)
    ps = R(W, '.sx-pst'); gb = R(W, '.sx-pguide'); rb = R(W, '.sx-pretry'); ob = R(W, '.sx-popen'); stg = R(W, '.sx-stage')
    shot(page, W, '5 - 저장소 설정 전에는 안내 판', [0, 0, 1400, 900],
         [(1, ps[0] - 20, ps[1] + 22), (2, (gb[0] + gb[2]) / 2, gb[3] + 18), (3, (rb[0] + rb[2]) / 2, rb[3] + 18), (4, (ob[0] + ob[2]) / 2, ob[3] + 18)],
         ['<b>새로 고침 뒤 PDF를 펼치려면 저장소 설정이 한 번 필요해요</b> — 그 전에도 작은 그림으로 넘겨 보고 메모는 그대로 돼요',
          '<b>설정 순서 보기</b> — 다음 그림의 창(한 번만 하면 끝)',
          '<b>다시 해 보기</b> — 설정한 뒤에 누르면 원본이 펼쳐져요',
          '<b>원본을 새 탭에서</b> — 설정 전에도 브라우저로는 볼 수 있어요(이 쪽부터)'])
    page.click('.sx-pguide'); page.wait_for_timeout(500)
    W("document.activeElement && document.activeElement.blur()")
    dl = R(W, '.dlg.sx-guide'); co = R(W, '.sx-gopen'); cp = R(W, '.sx-gcopy'); gl = R(W, '.sx-gline'); g2 = R(W, '.sx-gd2')
    shot(page, W, '6 - PDF 설정 순서(한 번만)', [dl[0] - 24, dl[1] - 24, dl[2] + 24, dl[3] + 24],
         [(1, co[2] + 18, (co[1] + co[3]) / 2), (2, cp[2] + 18, (cp[1] + cp[3]) / 2), (3, gl[2] + 16, gl[1] + 10), (4, g2[2] - 10, g2[1] - 4)],
         ['<b>콘솔 열기</b> — 새 탭에서 영상함 프로젝트로 열리고, 아래에 검은 글 창(Cloud Shell)이 떠요(안 뜨면 오른쪽 위 &gt;_ 단추)',
          '<b>한 줄 복사</b> → 검은 글 창에 붙여 넣고 Enter(‘Authorize’ 창이 뜨면 그 단추)',
          '<b>이 줄이 하는 일</b> — 저장소에 ‘영상함 사이트(2vvena-source.github.io)만 읽어도 된다’고 적어요. 다른 사이트는 여전히 못 읽어요',
          '<b>100MB가 넘는 PDF는 따로</b> — 필요할 때만 저장소 규칙의 숫자 하나(100 → 2000)'])
    b.close()
