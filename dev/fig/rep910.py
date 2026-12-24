# 영상함 그림 도구(dev/fig) — v9.10 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep910.py [번호 …] → /tmp/vbox-fig/out/v9.10 그림 NN - ….png   (판 · 견본 쪽의 글과 그림은 전부 지어낸 예시)
#   작업존 · 잠금:  1 작업존(위 띠 다섯째 탭 · 예시 판)   2 비밀번호 정하기 창   3 메뉴의 ‘누구나 보게 열어 두기 / 잠그기’   4 잠긴 채(남이 보는 모습)   5 번호 넣는 창
#   편집 견본 쪽(lab/pyeonjip.html):  6 보기   7 편집(손잡이 · 도구 줄 · ＋)   8 넣기 창   9 구분선 열둘   10 그림 자르기   11 스크랩북 꾸밈 · 쓸모 조각   12 글자 서식 풍선
#   시험용 번호는 여기서 지어낸 값 — 번호 칸에 넣는 것은 이 컴퓨터(127.0.0.1)의 가짜 저장소 판에서만.
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep92.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])
ONLY = set(sys.argv[1:])
def want(*n): return not ONLY or any(str(x) in ONLY for x in n)
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.10 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
def box(W, sel, pad=26):
    r = R(W, sel); return [max(0, r[0] - pad), max(0, r[1] - pad), r[2] + pad, r[3] + pad]
def paste(page, text):
    page.evaluate("""(t) => { const dt = new DataTransfer(); dt.setData('text/plain', t); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }""", text); page.wait_for_timeout(650)
CODE = 'geurim-5104'
LAB = URL.split('#')[0].split('?')[0].rsplit('/', 1)[0] + '/lab/pyeonjip.html'

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx)
    ctx.route('**/fonts.googleapis.com/**', lambda r: r.continue_())
    W = None
    if want(1, 2, 3, 4, 5):
        page = ctx.new_page(); W = page.evaluate; page.set_default_timeout(15000)
        page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
        page.click('#tabsx .ttab[data-t="work"]'); page.wait_for_timeout(1200)
        # ---- 2 비밀번호 정하기(작업존에 처음 들어오면 한 번 뜸)
        d = R(W, '.backdrop .dlg'); fa = R(W, '.backdrop .dlg #f-a'); fb = R(W, '.backdrop .dlg #f-b'); okb = R(W, '.backdrop .dlg .ibtn.primary')
        if want(2):
            shot(page, W, '02 - 비밀번호 정하기', [d[0] - 40, d[1] - 40, d[2] + 40, d[3] + 40],
                 [(1, fa[0] - 18, mid(fa)[1]), (2, fb[0] - 18, mid(fb)[1]), (3, okb[2] + 2, okb[1] - 12)],
                 ['<b>번호는 직접 정해요</b> — 작업존에 처음 들어가면 이 창이 한 번 떠요. 네 글자 이상(숫자 · 글자 아무거나). 저는 번호를 모르고, 코드에도 넣지 않았어요',
                  '<b>한 번 더</b> — 잘못 눌렀을 때를 막으려고 같은 번호를 두 번 넣어요',
                  '<b>정하기</b> — 그때부터 다른 사람 · 다른 기기에는 ‘첫 화면’만 보여요. [취소]를 누르면 잠금 없이 쓰다가 차례의 [잠금 정하기]로 언제든 정해요'])
        page.fill('.backdrop .dlg #f-a', CODE); page.fill('.backdrop .dlg #f-b', CODE); page.click('.backdrop .dlg .ibtn.primary'); page.wait_for_timeout(1500)
        # 예시 판 — 지어낸 것
        W("""() => { const now = Date.now(), c = M.pagesRawIn('work')[0].cat; return tx(null, put => {
          [['pRol', '롤체 기본기 노트', 'star', 2048], ['pGal', '견본함', 'image', 3072], ['pVid', '영상함 만들기', 'tools', 4096]].forEach(([id, name, icon, order]) => { put('pages', id, { cat: c, space: 'work', name, icon, order, createdAt: now }); put('tabs', 't' + id, { page: id, name: '링크', order: 1024, createdAt: now }); put('zones', 'z' + id, { tab: 't' + id, name: '기본', order: 1024, createdAt: now }); });
          put('tabs', 'tRolM', { page: 'pRol', name: '메모', order: 2048, createdAt: now }); put('zones', 'zRolM', { tab: 'tRolM', name: '기본', order: 1024, createdAt: now });
          put('tabs', 'tRolD', { page: 'pRol', name: '문서', order: 3072, createdAt: now }); put('zones', 'zRolD', { tab: 'tRolD', name: '기본', order: 1024, createdAt: now });
        }, { quiet: true }); }"""); page.wait_for_timeout(700)
        paste(page, '여기는 누구나 보는 첫 화면이에요.\n만들고 있는 것의 소개만 적어 둬요.')
        W("App.goPage('pRol')"); page.wait_for_timeout(700)
        paste(page, 'https://example.com/rolche-note'); paste(page, 'https://example.com/rolche-note/augment-table')
        paste(page, '롤체 기본기 노트 — 3장까지 만듦.\n증강 표는 12/20 대화에서 만든 판이 마지막.\n다음: 4장 ‘돈 굴리기’ 그림부터.')
        page.wait_for_timeout(600)
        # ---- 1 작업존
        if want(1):
            tb = R(W, '#tabsx .ttab[data-t="work"]'); t1 = R(W, '#toc .tb[data-page="pRol"]'); pm = R(W, '#toc .tb .vb-pubm'); lk = R(W, '#toc [data-lock]'); ap = R(W, '#app'); nav = R(W, '#st-inner .wbnav.wbn-a .add'); w0 = W("(() => { const e = [...document.querySelectorAll('.wbw')].pop(), r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()")
            shot(page, W, '01 - 작업존', [ap[0], ap[1], ap[2], min(ap[3], 760)],
                 [(1, tb[2] + 18, mid(tb)[1]), (2, t1[2] + 14, mid(t1)[1]), (3, pm[2] + 14, pm[1] - 4), (4, lk[2] + 14, mid(lk)[1]), (5, nav[2] + 18, mid(nav)[1]), (6, w0[0] - 18, w0[1] + 46)],
                 ['<b>위 띠의 다섯째 탭 ‘작업존’</b> — AI로 만드는 것 · 만든 것을 모으는 존이에요. 톱니 메뉴의 ‘작업존으로’도 같아요',
                  '<b>차례</b> — 만든 것 하나가 소분류 하나(롤체 기본기 노트 · 견본함 · 영상함 만들기 …). 다른 존과 똑같이 더하고 · 옮기고 · 이름을 바꿔요',
                  '<b>눈 표시</b> — 누구나 보는 곳이라는 뜻. 처음에는 ‘첫 화면’만 열려 있어요(번호를 넣어 연 사람에게만 이 표시가 보여요)',
                  '<b>[잠금]</b> — 지금 잠그기 · 비밀번호 바꾸기 · 잠금 없애기',
                  '<b>탭</b> — 소분류 안에서 ‘링크 / 메모 / 문서’처럼 나눠요(탭 이름은 마음대로)',
                  '<b>판</b> — 링크를 붙여넣으면 링크 위젯, 글을 붙여넣으면 메모. 문서 · 그림 · 파일 · 책 · 체크리스트 · 퀘스트도 다른 존과 똑같이 놓여요'])
        # ---- 3 메뉴의 열어 두기 / 잠그기
        if want(3):
            page.click('#toc .tb[data-page="pGal"]', button='right'); page.wait_for_timeout(450)
            g = R(W, 'body > .menu'); row = W("(() => { const b = [...document.querySelectorAll('body > .menu > button')].find(b => b.textContent.includes('누구나 보게')); const r = b.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()"); t1 = R(W, '#toc .tb[data-page="pGal"]'); ap = R(W, '#app')
            shot(page, W, '03 - 누구나 보게 열어 두기', [ap[0], max(ap[1], g[1] - 230), min(ap[2], g[2] + 420), g[3] + 40],
                 [(1, t1[2] + 14, mid(t1)[1]), (2, row[2] + 16, mid(row)[1])],
                 ['<b>소분류(또는 탭)를 우클릭</b> — 폰에서는 길게 눌러요',
                  '<b>누구나 보게 열어 두기</b> — 고른 곳만 번호 없이 보이게 해요. 열려 있는 곳에서는 이 줄이 ‘잠그기 — 비밀번호로만’으로 바뀌어요. 탭은 그 소분류가 열려 있을 때만 따로 열 수 있어요'])
            page.keyboard.press('Escape'); page.wait_for_timeout(300)
        # ---- 4 잠긴 채
        W("Lock.lockNow()"); page.wait_for_timeout(900)
        if want(4):
            ap = R(W, '#app'); t0 = R(W, '#toc .tb[data-page]'); lk = R(W, '#toc [data-lock]'); lb = R(W, '#st-inner .wbnav .add.vb-lkb'); w0 = R(W, '.wbw')
            shot(page, W, '04 - 잠긴 채 (남이 보는 모습)', [ap[0], ap[1], ap[2], min(ap[3], 620)],
                 [(1, t0[2] + 14, mid(t0)[1]), (2, lk[2] + 14, mid(lk)[1]), (3, lb[2] + 16, mid(lb)[1]), (4, w0[2] + 18, w0[1] + 30)],
                 ['<b>차례에는 ‘첫 화면’만</b> — 다른 소분류 · 대분류는 이름도 보이지 않아요. 찾기 · 타임라인 · 휴지통 · 옮기기 창 · 사전에도 나오지 않아요',
                  '<b>[잠긴 것 열기]</b> — 누르면 번호 창. 한 번 열면 그 기기에서는 계속 열려 있어요',
                  '<b>탭 줄의 자물쇠</b> — 잠겨 있는 동안에는 탭 더하기 대신 자물쇠가 서요(틀 고치기 · 내보내기도 번호부터)',
                  '<b>첫 화면의 판</b> — 여기에 적은 것은 누구나 봐요. 소개 한 줄이나 연락처처럼 보여도 되는 것만 두세요'])
        # ---- 5 번호 창
        if want(5):
            page.click('#toc [data-lock]'); page.wait_for_timeout(500)
            d = R(W, '.backdrop .dlg'); fc = R(W, '.backdrop .dlg #f-code')
            shot(page, W, '05 - 번호 넣는 창', [d[0] - 40, d[1] - 40, d[2] + 40, d[3] + 40], [(1, fc[0] - 18, mid(fc)[1])],
                 ['<b>번호를 넣으면 열려요</b> — 틀리면 ‘번호가 달라요’만 뜨고 그대로예요. 번호를 잊으셨으면 저에게 말씀해 주세요(잠금을 풀어 드리고 새로 정하시면 돼요 — 자료는 그대로)'])
            page.keyboard.press('Escape'); page.wait_for_timeout(300)
        page.close()

    if want(6, 7, 8, 9, 10, 11, 12):
        ctx2 = b.new_context(viewport={'width': 1400, 'height': 1340}, device_scale_factor=2); page = ctx2.new_page(); W = page.evaluate; page.set_default_timeout(15000)
        page.goto(LAB); page.wait_for_timeout(2200)
        W("(() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important;scroll-behavior:auto!important} #toast,.toast{display:none!important} html,body.zl{height:900px!important} .backdrop{bottom:auto!important;height:900px!important}'; document.head.appendChild(s); })()")
        bk = lambda: R(W, '#zl')
        def reg(extra=0): r = bk(); return [r[0] - 14, 0, r[2] + 14, r[3] + 14 + extra]
        # ---- 6 보기
        if want(6):
            sg = R(W, '.seg'); h1 = R(W, '.zb-h1 .tx'); ld = R(W, '.zb-lead .tx'); rl = R(W, '.dx-pg.l .zb-rule .zr'); pp = R(W, '.zb-p .tx'); im = R(W, '.dx-pg.r .zb-ph'); mo = R(W, '.dx-pg.l')
            shot(page, W, '06 - 편집 견본 · 보기', reg(),
                 [(1, sg[0] - 16, mid(sg)[1]), (2, h1[0] - 20, h1[1] + 30), (3, ld[0] - 20, ld[1] + 16), (4, rl[0] - 60, mid(rl)[1]), (5, pp[0] - 20, pp[1] + 60), (6, im[0] + 30, im[1] + 30), (7, mo[2] + 2, mo[3] - 40)],
                 ['<b>보기 | 편집</b> — 보기는 읽는 모습 그대로(손잡이 · 도구 없음). 편집을 누르면 같은 쪽이 편집 화면이 돼요',
                  '<b>큰 제목</b> · 그 위의 작은 글은 <b>머리말</b>(갈래 · 날짜)',
                  '<b>리드</b> — 제목 바로 아래 한두 문장. 글 전체를 미리 말해 줘서 ‘읽을지 말지’를 정하게 해요',
                  '<b>구분선</b> — 그림 파일이 아니라 선(벡터)이라 어느 크기에서도 또렷해요',
                  '<b>본문</b> — 두 단 · 첫 글자 크게는 조각마다 켜고 꺼요',
                  '<b>그림</b> — 자른 모습으로 보여요(원본은 그대로)',
                  '<b>아래에 더 있어요</b> — 쪽은 막대 없이 길게 굴러가요. 조각을 얼마든지 더 쌓을 수 있어요'])
        page.click('.seg button[data-m="edit"]'); page.wait_for_timeout(400)
        # ---- 7 편집
        if want(7):
            page.click('.dx-pg.l .zb-p .tx'); page.wait_for_timeout(300); page.hover('.dx-pg.l .zb-p .tx'); page.wait_for_timeout(200)
            tl = R(W, '.zb.sel .zb-tools'); gp = R(W, '.zb.sel > .zb-grip'); ins = R(W, '.zb.sel > .zb-ins'); ad = R(W, '.dx-bar [data-do="add"]'); pa = R(W, '.dx-bar [data-do="paper"]'); un = R(W, '.dx-bar [data-do="undo"]')
            shot(page, W, '07 - 편집 견본 · 편집', reg(),
                 [(1, gp[0] - 16, mid(gp)[1]), (2, tl[0] - 16, mid(tl)[1]), (3, ins[2] + 16, mid(ins)[1]), (4, ad[0] - 16, mid(ad)[1] + 26), (5, mid(pa)[0], pa[3] + 18), (6, mid(un)[0] + 30, un[3] + 18)],
                 ['<b>손잡이</b> — 끌어서 차례를 바꿔요. 옆 쪽으로도 넘어가요',
                  '<b>고른 조각의 도구 줄</b> — 조각마다 다른 단추가 떠요(본문: 글자 크기 · 줄 맞춤 · 두 단 · 첫 글자 크게 / 공통: 반쪽 폭 · 하나 더 · 지우기)',
                  '<b>조각 아래 ＋</b> — 바로 그 아래에 끼워 넣어요',
                  '<b>[＋ 넣기]</b> — 넣을 수 있는 조각을 그림 카드로 골라요',
                  '<b>[쪽 꾸미기]</b> — 종이 색 넷 · 테(없음 · 가는 테 · 모서리 장식)',
                  '<b>[되돌리기]</b> — Ctrl+Z와 같아요. 글 · 옮기기 · 꾸밈 전부 한 걸음씩 되돌아가요'])
            page.keyboard.press('Escape'); page.wait_for_timeout(200)
        # ---- 12 서식 풍선
        if want(12):
            W("""(() => { const t = document.querySelector('.dx-pg.l .zb-lead .tx'); t.focus(); const n = t.firstChild, r = document.createRange(); r.setStart(n, 9); r.setEnd(n, 21); const s = getSelection(); s.removeAllRanges(); s.addRange(r); })()"""); page.wait_for_timeout(400)
            f = R(W, '.zl-fmt'); ld = R(W, '.zb-lead')
            shot(page, W, '12 - 글자 서식 풍선', [ld[0] - 60, f[1] - 50, ld[2] + 60, ld[3] + 40], [(1, f[0] - 18, mid(f)[1])],
                 ['<b>글자를 긁으면 서식 풍선</b> — 굵게 · 기울임 · 밑줄 · 형광펜 · 포인트 색 · 옅은 색 · 서식 지우기. 바깥에서 붙여넣은 글은 글자만 들어와요(남의 서식이 쪽을 흐트러뜨리지 않게)'])
            W("getSelection().removeAllRanges()"); page.mouse.click(700, 884); page.wait_for_timeout(200)
        # ---- 8 넣기 창
        if want(8):
            page.click('.dx-bar [data-do="add"]'); page.wait_for_timeout(500)
            d = R(W, '.backdrop .dlg'); g = W("[...document.querySelectorAll('.zl-pal h5')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")
            shot(page, W, '08 - 넣기 창', [d[0] - 30, d[1] - 30, d[2] + 30, d[3] + 30],
                 [(1, g[0][0] - 16, mid(g[0])[1]), (2, g[1][0] - 16, mid(g[1])[1]), (3, g[2][0] - 16, mid(g[2])[1])],
                 ['<b>글</b> — 머리말 · 큰 제목 · 작은 제목 · 리드 · 본문 · 뽑은 문장 · 곁글',
                  '<b>그림 · 꾸밈</b> — 그림 · 붙임쪽지 · 구분선 · 여백',
                  '<b>쓸모</b> — 판의 체크리스트 · 퀘스트 · 키워드 보관함 · 표 · 링크를 <b>잡지에 어울리는 모양</b>으로 바꿔 넣었어요(위젯을 그대로 던져 넣지 않음)'])
            page.keyboard.press('Escape'); page.wait_for_timeout(300)
        # ---- 9 구분선
        if want(9):
            page.click('.dx-pg.l .zb-rule'); page.wait_for_timeout(250); page.click('.zb.sel .zb-tools [data-a="rule"]'); page.wait_for_timeout(450)
            d = R(W, '.backdrop .dlg'); gr = R(W, '.zl-rules'); sg = W("[...document.querySelectorAll('.backdrop .zl-crop .seg')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })"); rl = R(W, '.zb.sel .zr')
            shot(page, W, '09 - 구분선 열둘', [min(rl[0] - 80, d[0] - 30), min(rl[1] - 60, d[1] - 30), d[2] + 30, d[3] + 30],
                 [(1, gr[0] - 16, gr[1] + 22), (2, sg[0][0] - 16, mid(sg[0])[1]), (3, sg[1][2] + 16, mid(sg[1])[1]), (4, rl[0] - 20, mid(rl)[1])],
                 ['<b>구분선 열둘</b> — 가는 선 · 두 줄 · 점선 · 끊은 선 · 짧은 막대 · 마름모 · 별 셋 · 잎사귀 · 물결 · 지그재그 · 덩굴 · 매듭. 전부 제가 그린 선(벡터)이에요',
                  '<b>길이</b> — 짧게 · 가운데 · 끝까지',
                  '<b>색</b> — 잉크 · 포인트 · 옅게',
                  '<b>쪽에서 바로</b> — 누르는 대로 뒤의 쪽에서 바뀌는 것을 보면서 골라요'])
            page.keyboard.press('Escape'); page.wait_for_timeout(300); page.keyboard.press('Escape'); page.wait_for_timeout(200)
        # ---- 10 자르기
        if want(10):
            page.dblclick('.dx-pg.r .zb-ph'); page.wait_for_timeout(600)
            d = R(W, '.backdrop .dlg'); cut = R(W, '.zl-crop .cut'); hd = R(W, '.zl-crop .hd.se'); rs = R(W, '.zl-crop .rt .seg'); al = R(W, '.zl-crop [data-all]'); sz = R(W, '.zl-crop .sz')
            shot(page, W, '10 - 그림 자르기', [d[0] - 30, d[1] - 30, d[2] + 30, d[3] + 30],
                 [(1, mid(cut)[0], mid(cut)[1]), (2, hd[2] + 14, hd[3] + 14), (3, rs[0] - 16, mid(rs)[1]), (4, mid(al)[0], al[3] + 16), (5, sz[2] + 16, mid(sz)[1])],
                 ['<b>밝은 네모가 보일 곳</b> — 안쪽을 끌면 옮겨지고, 바깥 어두운 곳을 끌면 새로 그려요',
                  '<b>손잡이 여덟</b> — 모서리 · 가장자리를 끌어 크기를 정해요',
                  '<b>비율</b> — 자유 · 원본 · 1 : 1 · 4 : 3 · 3 : 4 · 16 : 9. 고르면 끄는 동안에도 그 비율이 지켜져요',
                  '<b>처음대로</b> — 그림 전체로 되돌려요',
                  '<b>크기</b> — 잘라 보일 곳의 크기(원본 기준). 원본 그림은 지워지지 않아서 언제든 다시 잘라요'])
            page.keyboard.press('Escape'); page.wait_for_timeout(300)
        # ---- 11 스크랩북 꾸밈 · 쓸모 조각
        if want(11):
            page.click('.seg button[data-m="view"]'); page.wait_for_timeout(300)
            W("document.querySelector('.dx-pg.r').scrollTop = 640; document.querySelector('.dx-pg.l').scrollTop = 430"); page.wait_for_timeout(400)
            tg = R(W, '.zb-tags'); ck = R(W, '.zb-check'); qu = R(W, '.zb-quest'); st = R(W, '.zq-st'); nt = R(W, '.zb-note .zn'); ph = R(W, '.zb-img.w-half figure'); qt = R(W, '.zb-quote')
            shot(page, W, '11 - 쓸모 조각과 스크랩북 꾸밈', reg(),
                 [(1, tg[0] - 20, tg[1] + 40), (2, ck[0] - 20, ck[1] + 40), (3, qu[0] - 18, qu[1] + 60), (4, st[0] - 16, mid(st)[1] + 4), (5, nt[0] - 14, mid(nt)[1]), (6, ph[2] + 6, ph[1] + 40), (7, qt[0] - 20, mid(qt)[1])],
                 ['<b>꼬리표</b>(키워드 보관함) — 쓴 키워드는 눌러서 줄을 그어요. 종이 꼬리표 모양',
                  '<b>할 일</b>(체크리스트) — 번호 · 진행 막대 · ‘1 / 3’. 보기에서도 눌려요',
                  '<b>의뢰 카드</b>(퀘스트) — 의뢰인 · 기한 · 난이도 · 보상 · 실패 시',
                  '<b>상태 도장</b> — 누르면 진행 중 → 끝냄 → 미룸',
                  '<b>붙임쪽지</b>(더한 것) — 손글씨 · 색 넷 · 테이프 · 기울이기',
                  '<b>사진 틀</b>(더한 것) — 그림 모양을 반듯하게 · 둥글게 · 사진 틀로. 반쪽 폭 둘은 나란히 서요',
                  '<b>뽑은 문장</b> — 크게 뽑아 두는 한마디'])
        ctx2.close()
    b.close()
