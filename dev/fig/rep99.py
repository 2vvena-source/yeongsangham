# 영상함 그림 도구(dev/fig) — v9.9 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep99.py [번호 …] → /tmp/vbox-fig/out/v9.9 그림 NN - ….png  (만화 쪽은 견본 3 그림 — 지어낸 것 · 책 속 글도 지어낸 예시)
#   1 안내는 톱니로(깨끗해진 차례)   2 ＋ 위젯 › 책 — 틀 고르기   3 틀 견본 여섯 권(판 · 띠)
#   4 사전 틀   5 인물 잡지 틀   6 잡지 틀   7 퀘스트 수첩 틀   8 구상 노트 틀
#   9 틀 손보기(칸 이름 · 차례 · 더하기 · 빼기)   10 틀 이름 메뉴(틀 바꾸기 · 이 틀 그대로 빈 책 하나 더)
#   11 쟁반의 [책에 담기]   12 책 고르기 → 어디에   13 담아 온 장(…에서 담음 · 묶음에서 열기)   14 묶음 윗줄의 [← 책]
#   15 빈 책 틀로 만든 ‘화면 견본 도감’(갤러리 = 견본함의 0단계 · 책을 사전 밖에 쓰는 예)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep92.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep91 · rep90 도구 + drag · mid · labels
ONLY = set(sys.argv[1:])
def want(n): return not ONLY or str(n) in ONLY
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.9 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
DAY = 864e5
def box(W, sel, pad=26):   # 그 창 둘레
    r = R(W, sel); return [max(0, r[0] - pad), max(0, r[1] - pad), r[2] + pad, r[3] + pad]
def esc2(page):
    for _ in range(2): page.keyboard.press('Escape'); page.wait_for_timeout(250)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('input')"); page.wait_for_timeout(900)
    W("(() => { const p = M.pages()[0]; Store.write('pages', p.id, Object.assign({}, p, { name: '겨울 온실' })); })()"); page.wait_for_timeout(300)
    z = W("Canvas.curZone().id"); PG0 = W("UI.page")
    sid = W("(z) => Shots.create(z, { x: 40, y: 50 }, { name: '겨울 온실 1권' })", z); page.wait_for_timeout(600)
    W(MAKE, [PAGE_SRC, 8]); W("(wid) => Shots.addFiles(wid, window.__files)", sid); wait_up(page, W)
    W("Shots.close()"); page.wait_for_timeout(500)
    now = W("Date.now()")
    W("""async ([now, DAY, a]) => { const B = await Shots.load(a), P = B.pages; const set = (p, v) => Object.assign(p, v);
      set(P[2], { t: '얼굴을 숨기니 ‘슥’ 한 글자가 고백처럼 읽힌다', y: '장갑을 건네는 손만 크게 잡고 얼굴은 보여 주지 않는다.\\n표정이 없으니 독자가 표정을 채운다.', u: '카일이 장갑을 벗어 주는 장면. 대사는 “먼저 가지.” 한 줄.', st: 1, at: now - 48 * DAY });
      set(P[3], { t: '돌아서는 등', y: '받는 쪽이 뜻을 알기 전에 끝난다.', at: now - 47 * DAY });
      set(P[4], { t: '시선이 먼저 닿고, 늦게 떨어진다', y: '늦게 떨어지는 쪽이 진다.', at: now - 3 * DAY });
      Shots.save(a); }""", [now, DAY, sid]); page.wait_for_timeout(1400)

    # ---- 1 안내는 톱니로
    if want(1):
        page.click('#gear'); page.wait_for_timeout(450)
        g = R(W, "body > .menu"); gi = W("(() => { const b = [...document.querySelectorAll('body > .menu > button')].find(b => b.textContent.trim().startsWith('안내')); const r = b.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()")
        tl = R(W, '#toc [data-tl]'); tr = R(W, '#toc [data-trash]'); tb = R(W, '#tabsx .ttab[data-t="input"]'); ap = R(W, '#app'); gr = R(W, '#gear')
        shot(page, W, '01 - 안내는 톱니로', [ap[0], ap[1], ap[2], max(g[3], tr[3]) + 40],
             [(1, gi[0] - 18, mid(gi)[1]), (2, tl[2] + 16, mid(tl)[1]), (3, tb[2] + 20, mid(tb)[1])],
             ['<b>톱니 › 안내</b> — 안내는 이제 여기 한 곳에서 열어요(쓰는 법 · 링크 · 폰 · 앱). 존을 바꾸는 줄 바로 아래 첫 줄이에요',
              '<b>차례의 ‘공용’</b> — 안내 타일을 뺐어요. 타임라인 · 사전 · 돌아보기 · 휴지통만 남아요',
              '<b>위쪽 탭</b> — 존 넷만 남겼어요. 안내 탭도 같은 뜻으로 함께 뺐어요(더한 것 — 탭은 다시 두길 원하시면 말씀해 주세요)'])
        page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ---- 2 틀 고르기
    if want(2):
        page.click('#wbadd'); page.wait_for_timeout(350); mi = W("(() => { const b = [...document.querySelectorAll('body > .menu > button')].find(b => b.textContent.trim().startsWith('책')); b.click(); return 1; })()"); page.wait_for_timeout(700)
        d = R(W, '.dlg.bk-pick'); c1 = R(W, '.bk-tp[data-t="dict"]'); m1 = R(W, '.bk-tp[data-t="mag"] .bk-mn'); sm = R(W, '.bk-smpb')
        shot(page, W, '02 - 책 틀 고르기', [d[0] - 30, d[1] - 30, d[2] + 30, d[3] + 30],
             [(1, c1[0] + 4, c1[1] + 4), (2, m1[2] - 6, m1[1] + 8), (3, sm[0] - 18, mid(sm)[1])],
             ['<b>＋ 위젯 › 책</b>을 누르면 틀을 고르는 창이 떠요. 틀 여섯: 사전 · 인물 잡지 · 잡지 · 퀘스트 수첩 · 구상 노트 · 빈 책. 카드 아래 한 줄이 ‘이럴 때 써요’',
              '<b>작은 책 그림</b> — 그 틀의 두 쪽이 어떻게 짜이는지 미리 보여요. 고르면 판에 책 위젯이 놓이고 바로 펼쳐져요',
              '<b>[틀 여섯 가지를 견본으로 한 번에 보기]</b> — 예시가 채워진 책 여섯 권이 견본 소분류에 생겨요(다 보면 한 번에 치움)'])
        page.keyboard.press('Escape'); page.wait_for_timeout(400)

    W("Book.sample()"); page.wait_for_timeout(1500)

    # ---- 3 견본 여섯 권
    if want(3):
        sm = R(W, '.vb-smp.bk-smp'); p1 = R(W, '.bk-smp .vb-smp-c[data-k="free"]'); rm = R(W, '.bk-smp .vb-smp-rm'); ap = R(W, '#app')
        ws = W("[...document.querySelectorAll('#st-inner .wbw.k-book')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")
        bot = max(r[3] for r in ws); w0 = ws[0]; ch = R(W, '#st-inner .wbw.k-book .bk-chip'); ix = R(W, '#st-inner .wbw.k-book .bk-cix'); rw = R(W, '#st-inner .wbw.k-book .bk-rows li'); nw = R(W, '#st-inner .wbw.k-book .bk-new')
        shot(page, W, '03 - 틀 견본 여섯 권', [ap[0], sm[1] - 60, ap[2], min(bot + 40, ap[3])],
             [(1, p1[2] + 18, mid(p1)[1]), (2, ch[2] + 16, mid(ch)[1]), (3, ix[2] + 14, mid(ix)[1]), (4, rw[0] - 16, mid(rw)[1]), (5, nw[0] - 16, mid(nw)[1]), (6, mid(rm)[0], rm[3] + 20)],
             ['<b>띠의 알약 여섯</b> — 누르면 그 틀의 견본 책이 바로 펼쳐져요. 펼쳐 본 것은 ✓',
              '<b>판 위의 책 위젯</b> — 틀 이름과 수(낱말 3 · 보기 4 처럼). 다른 위젯처럼 끌어 옮기고 크기를 바꿔요',
              '<b>색인 줄</b> — 사전 · 인물 잡지는 ㄱㄴㄷ 가운데 든 것만 진하게',
              '<b>표제 줄</b> — 누르면 그 표제부터 펼쳐져요(작은 그림 · 이름 · 한 줄)',
              '<b>[＋ 낱말]</b> — 책을 펼치면서 새 표제를 바로 써요(틀에 따라 인물 · 꼭지 · 퀘스트 · 씨앗 · 쪽)',
              '<b>[견본 치우기]</b> — 소분류와 책 여섯 권을 한 번에 지워요(알림에서 되돌리기)'])

    def open_smp(k):
        page.click(f'.bk-smp .vb-smp-c[data-k="{k}"]'); page.wait_for_timeout(1100); page.mouse.move(5, 5); page.wait_for_timeout(200)
    def rr(sel): return R(W, sel)

    # ---- 4 사전 틀
    if want(4):
        open_smp('dict')
        dx = rr('.dx'); nm = rr('.bk-name'); tp = rr('.bk-tplb'); ad = rr('.bk-add'); h1 = rr('.dx-pg.l .dx-h1'); df = rr('.dx-pg.l textarea.dx-df'); ol = rr('.dx-pg.l .dx-ol'); pl = rr('.dx-pg.r .dx-plate'); t = rr('.dx-pg.r .dx-t'); tabs = rr('.dx-tabs'); pos = rr('.dx-pos'); ed = rr('.bk-edit'); fd = rr('.bk-find')
        shot(page, W, '04 - 사전 틀', box(W, '.dx', 30),
             [(1, mid(nm)[0], nm[3] + 16), (2, mid(ad)[0], ad[3] + 16), (3, h1[0] - 18, mid(h1)[1]), (4, df[0] - 18, mid(df)[1]), (5, ol[0] - 18, ol[1] + 14), (6, pl[0] + 18, pl[1] + 18), (7, t[0] - 18, mid(t)[1]), (8, tabs[2] + 16, tabs[1] + 60), (9, mid(pos)[0], pos[1] - 16), (10, mid(ed)[0], ed[3] + 16)],
             ['<b>책 이름 · 틀 이름</b> — 이름은 눌러서 바로 바꿔요. ‘사전 틀’을 누르면 다른 틀로 바꾸거나 같은 틀의 빈 책을 하나 더 만들어요',
              '<b>[＋ 낱말]</b> — 새 표제. 사전 틀은 가나다 차례로 알아서 끼워 넣어요',
              '<b>낱말 · 갈래</b> — 그 자리에서 눌러 써요. 저장 단추는 없어요(쓰는 대로 저장)',
              '<b>뜻 · 더 풀어서</b> — 왼쪽 쪽의 칸. 이 칸들이 ‘틀’이에요',
              '<b>보기 목록</b> — 이 낱말에 딸린 장면들. 누르면 오른쪽 쪽이 그 보기로 · [＋ 보기]',
              '<b>그림</b> — 붙여넣기(Ctrl+V) · 끌어 놓기 · 눌러서 고르기. 견본은 색 칸으로 채웠어요',
              '<b>한 줄 · 풀이 · 내 글에 쓴다면</b> — 오른쪽 쪽의 칸',
              '<b>색인</b> — 낱말이 있는 글자만 살아 있어요',
              '<b>넘기기</b> — ← → · 스페이스. 보기를 다 넘기면 다음 낱말',
              '<b>찾기 · 아무 데나 펴기 · 별표한 것만 · 틀 손보기</b>'])
        esc2(page)

    # ---- 5 인물 잡지 틀
    if want(5):
        open_smp('people')
        fc = rr('.dx-pg.l .bk-cv'); tb = rr('.dx-pg.l .bk-tb'); qt = rr('.dx-pg.l .bk-fd.k-quote'); gp = rr('.dx-pg.l .bk-fd[data-f="gap"]'); ol = rr('.dx-pg.l .dx-ol'); pl = rr('.dx-pg.r .dx-plate'); us = rr('.dx-pg.r .dx-u')
        shot(page, W, '05 - 인물 잡지 틀', box(W, '.dx', 30),
             [(1, fc[0] + 16, fc[1] + 16), (2, tb[2] - 8, tb[1] + 10), (3, qt[0] - 18, qt[1] + 12), (4, gp[0] - 18, gp[1] + 12), (5, ol[0] - 18, ol[1] + 14), (6, pl[0] + 18, pl[1] + 18), (7, us[0] - 18, mid(us)[1])],
             ['<b>얼굴 자리</b> — 인물의 대표 그림(끌어 놓기 · 붙여넣기 · 눌러서 고르기)',
              '<b>프로필 표</b> — 이름–값 줄. 줄 이름도 값도 눌러서 고치고, 손을 올리면 [＋ 줄] · 줄 빼기',
              '<b>한마디</b> — 이 사람만 할 수 있는 말(큰따옴표 장식)',
              '<b>겉과 속</b> — 첫인상과 실제 사이의 틈',
              '<b>순간 목록</b> — 이 인물이 드러나는 장면들',
              '<b>그 순간의 그림</b>과 한 줄',
              '<b>이 순간에 보이는 것 · 상대에게는</b> — 오른쪽 쪽의 칸'])
        esc2(page)

    # ---- 6 잡지 틀
    if want(6):
        open_smp('mag')
        h1 = rr('.dx-pg.l .dx-h1'); ld = rr('.dx-pg.l textarea.dx-df'); ce = rr('.dx-pg.l .bk-ce'); qt = rr('.dx-pg.l .bk-fd.k-quote'); pl = rr('.dx-pg.r .dx-plate'); st = rr('.dx-pg.r .bk-strip'); tabs = rr('.dx-tabs')
        shot(page, W, '06 - 잡지 틀', box(W, '.dx', 30),
             [(1, h1[0] - 18, mid(h1)[1]), (2, ld[0] - 18, mid(ld)[1]), (3, ce[0] - 18, ce[1] + 14), (4, qt[0] - 18, qt[1] + 12), (5, pl[0] + 18, pl[1] + 18), (6, st[0] - 18, mid(st)[1]), (7, tabs[2] + 16, tabs[1] + 30)],
             ['<b>큰 제목</b> — 꼭지 하나가 기사 한 편. 쪽 머리에 No. 1',
              '<b>리드</b> — 이 꼭지를 두세 줄로',
              '<b>본문(두 단)</b> — 잡지처럼 두 단으로 흘러요. 본 것 · 읽은 것을 기사처럼',
              '<b>뽑은 문장</b> — 가장 남은 한 문장을 크게',
              '<b>도판</b> — 큰 그림 한 장',
              '<b>도판 띠</b> — 이 꼭지의 그림들. 누르면 그 도판으로 · ＋ 로 더하기',
              '<b>색인은 번호</b> — 잡지 · 구상 노트 · 빈 책은 쓴 차례대로(⋯ 에서 앞으로 · 뒤로)'])
        esc2(page)

    # ---- 7 퀘스트 수첩 틀
    if want(7):
        open_smp('quest')
        bn = rr('.dx-pg.l .bk-cv'); stt = rr('.dx-pg.l .bk-st'); tb = rr('.dx-pg.l .bk-tb'); ck = rr('.dx-pg.l .k-check'); hf = rr('.dx-pg.l .bk-half'); pl = rr('.dx-pg.r'); tabs = rr('.dx-tabs')
        shot(page, W, '07 - 퀘스트 수첩 틀', box(W, '.dx', 30),
             [(1, bn[0] + 16, bn[1] + 14), (2, stt[2] + 14, mid(stt)[1]), (3, tb[0] - 18, mid(tb)[1]), (4, ck[0] - 18, ck[1] + 14), (5, hf[0] - 18, mid(hf)[1]), (6, pl[0] + 20, pl[1] + 70), (7, tabs[2] + 16, tabs[1] + 40)],
             ['<b>배너 그림</b> 자리',
              '<b>상태</b> — 진행 중 · 끝냄 · 미룸. 누르면 바뀌고 색인도 그 칸으로',
              '<b>의뢰서</b> — 의뢰인 · 기한 · 난이도(가로 표)',
              '<b>할 일</b> — 쓰고 Enter로 쌓고, 네모를 누르면 다 함. 막대가 진행을 보여요',
              '<b>보상 | 실패 시</b> — 나란히, 색으로 구분',
              '<b>기록</b> — 오늘 한 것을 한 장씩(그림은 있어도 없어도)',
              '<b>색인 = 상태</b> — 진행 중인 것이 먼저 보여요. 실제 할 일에도, 작중 의뢰에도 써요'])
        esc2(page)

    # ---- 8 구상 노트 틀
    if want(8):
        open_smp('idea')
        h1 = rr('.dx-pg.l .dx-h1'); a = rr('.dx-pg.l textarea.dx-df'); sg = rr('.dx-pg.l .bk-fd[data-f="snag"]'); ck = rr('.dx-pg.l .k-check'); ol = rr('.dx-pg.l .dx-ol'); t = rr('.dx-pg.r .dx-t'); us = rr('.dx-pg.r .dx-u')
        shot(page, W, '08 - 구상 노트 틀', box(W, '.dx', 30),
             [(1, h1[0] - 18, mid(h1)[1]), (2, a[0] - 18, mid(a)[1]), (3, sg[0] - 18, sg[1] + 12), (4, ck[0] - 18, ck[1] + 14), (5, ol[0] - 18, ol[1] + 14), (6, t[0] - 18, mid(t)[1]), (7, us[0] - 18, mid(us)[1])],
             ['<b>씨앗 한 줄</b> — 무슨 이야기인가',
              '<b>왜 끌리나</b> — 이 씨앗의 무엇이 나를 붙잡나',
              '<b>걸리는 것</b> — 약한 곳 · 아직 모르는 것',
              '<b>키우려면</b> — 할 일 칸',
              '<b>가지 목록</b> — 씨앗에서 뻗는 ‘만약에’들',
              '<b>만약에 —</b> 가지 한 줄 · 그러면 벌어지는 일',
              '<b>살릴 장면</b> — 꼭 쓰고 싶은 한 장면'])
        esc2(page)

    # ---- 9 틀 손보기
    if want(9):
        open_smp('free')
        page.click('.bk-edit'); page.wait_for_timeout(500)
        page.click('.dx-pg.l .bk-addf'); page.wait_for_timeout(450)
        bar = rr('.bk-edbar'); cn = rr('.dx-pg.l .cn'); tl = rr('.dx-pg.l .bk-ftl'); af = rr('.dx-pg.l .bk-addf'); mn = rr('body > .menu'); en = rr('.bk-edend')
        shot(page, W, '09 - 틀 손보기', box(W, '.dx', 30),
             [(1, bar[0] + 16, mid(bar)[1]), (2, cn[0] - 18, mid(cn)[1]), (3, tl[2] + 14, mid(tl)[1]), (4, af[0] - 18, mid(af)[1]), (5, mn[2] + 16, mn[1] + 60), (6, mid(en)[0], en[3] + 16)],
             ['<b>[틀 손보기]</b>를 누르면 이 띠가 떠요 — 칸의 이름 · 차례 · 더하기 · 빼기를 그 자리에서',
              '<b>칸 이름</b> — 눌러서 바꿔요(‘한 줄’ → ‘로그라인’처럼)',
              '<b>↑ ↓ ×</b> — 차례를 옮기고, 칸을 빼요. 뺀 칸에 적어 둔 글은 지워지지 않아요',
              '<b>[＋ 칸]</b> — 왼쪽 · 오른쪽 쪽마다',
              '<b>칸의 종류 여섯</b> — 한 줄 · 글 · 곁글 · 뽑은 문장 · 표 · 할 일. 뺀 칸이 있으면 여기서 다시 넣어요',
              '<b>[끝]</b> — 손본 칸은 이 책의 모든 쪽에 똑같이 놓여요. 틀 여섯 어디서나 돼요'])
        page.keyboard.press('Escape'); page.wait_for_timeout(250); W("Book.view && document.querySelector('.bk-edend') && document.querySelector('.bk-edend').click()"); page.wait_for_timeout(300); esc2(page)

    # ---- 10 틀 이름 메뉴
    if want(10):
        open_smp('dict')
        page.click('.bk-tplb'); page.wait_for_timeout(450)
        mn = rr('body > .menu'); tp = rr('.bk-tplb'); dx = rr('.dx')
        last = W("(() => { const b = [...document.querySelectorAll('body > .menu > button')].pop().getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()")
        first = W("(() => { const b = document.querySelectorAll('body > .menu > button')[2].getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()")
        shot(page, W, '10 - 틀 이름 메뉴', [dx[0] - 30, dx[1] - 30, dx[2] + 30, max(mn[3] + 60, dx[1] + 420)],
             [(1, tp[2] + 14, mid(tp)[1]), (2, first[2] + 14, mid(first)[1]), (3, last[2] + 14, mid(last)[1])],
             ['<b>틀 이름</b>(지금은 ‘사전 틀’)을 누르면 이 메뉴가 떠요',
              '<b>틀 바꾸기</b> — 사전으로 모으던 것을 잡지나 인물 잡지 틀로. 같은 칸의 글은 그대로 보이고, 그 틀에 없는 칸의 글은 지워지지 않고 남아요(알림에서 되돌리기)',
              '<b>이 틀 그대로 빈 책 하나 더</b> — 손본 칸까지 똑같은 빈 책. 내가 만든 틀을 다른 책에도 쓰는 길이에요'])
        page.keyboard.press('Escape'); page.wait_for_timeout(300); esc2(page)

    # ---- 11 · 12 책에 담기
    W(f"App.goPage('{PG0}')"); page.wait_for_timeout(700)
    mag = W("Book.books().find(w => w.sk === 'mag').id")
    if want(11) or want(12) or want(13) or want(14):
        W("(a) => void Shots.open(a)", sid); page.wait_for_timeout(1200)
        page.click('.sx-strip .sx-th:nth-child(3)'); page.keyboard.down('Shift'); page.click('.sx-strip .sx-th:nth-child(5)'); page.keyboard.up('Shift'); page.wait_for_timeout(500); page.mouse.move(5, 5); page.wait_for_timeout(200)
    if want(11):
        tr = rr('.sx-tray'); bk = rr('.sx-act[data-a="book"]'); lf = rr('.sx-trp'); sx = rr('.sx'); tn = rr('.sx-trn')
        shot(page, W, '11 - 쟁반의 책에 담기', [sx[0] - 20, tr[1] - 150, sx[2] + 20, tr[3] + 30],
             [(1, mid(lf)[0], lf[3] + 16), (2, bk[2] - 8, bk[1] + 8)],
             ['<b>고른 장</b> — 장면 묶음에서 장을 고르면(Shift · Ctrl+누르기) 쟁반이 올라와요',
              '<b>[책에 담기]</b> — 여섯째 카드. 고른 장의 그림과 메모를 책의 한 장으로 가져가요. 글은 베껴 담고(책에서 고쳐도 묶음은 그대로), 그림은 묶음의 것을 함께 써요'])
    if want(12) or want(13) or want(14):
        page.click('.sx-act[data-a="book"]'); page.wait_for_timeout(700)
        page.click(f'.bk-tkb[data-w="{mag}"]'); page.wait_for_timeout(600); page.mouse.move(5, 5); page.wait_for_timeout(150)
    if want(12):
        d = rr('.dlg.bk-take'); lf = rr('.bk-tkl'); cd = rr(f'.bk-tkb[data-w="{mag}"]'); nw = rr('.bk-tkb[data-new]'); mn = rr('body > .menu')
        each = W("(() => { const b = document.querySelectorAll('body > .menu > button')[0].getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()")
        old = W("(() => { const b = [...document.querySelectorAll('body > .menu > button')].pop().getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()")
        shot(page, W, '12 - 책 고르기와 어디에', [d[0] - 30, d[1] - 30, d[2] + 30, max(d[3], mn[3]) + 40],
             [(1, lf[0] + 12, lf[1] + 2), (2, cd[2] - 6, cd[1] + 6), (3, each[2] + 14, mid(each)[1]), (4, old[2] + 14, mid(old)[1])],
             ['<b>고른 장</b> — 왼쪽에 그대로',
              '<b>책 카드</b> — 가진 책이 표지로 보여요. 누르면 그 아래에 ‘어디에’ 메뉴(창은 그대로 — 메뉴를 닫고 다른 책을 골라도 돼요). 맨 끝 카드는 [새 책 만들기] — 틀부터 골라요',
              '<b>새 꼭지로</b> — 장마다 하나씩, 또는 하나에 모아서',
              '<b>있던 꼭지에</b> — 그 꼭지의 도판으로 덧붙여요'])
    if want(13) or want(14):
        W("(() => { const b = [...document.querySelectorAll('body > .menu > button')].find(b => b.textContent.includes('하나에 모아서')); b.click(); })()"); page.wait_for_timeout(1200)
        W("Shots.close()"); page.wait_for_timeout(400)
        W("async (w) => { const b = await Book.load(w); const e = b.ents[b.ents.length - 1]; e.h = '말하지 않는 고백'; e.f.mean = '건네는 손과 돌아서는 등 — 말이 한 줄도 없는데 고백으로 읽힌다.'; Book.save(w); Book.open(w, { ent: e.id, it: e.its[0].id }); }", mag); page.wait_for_timeout(1300); page.mouse.move(5, 5); page.wait_for_timeout(200)
    if want(13):
        cap = rr('.dx-pg.r .dx-cap2'); go = rr('.dx-pg.r [data-go]'); pl = rr('.dx-pg.r .dx-plate'); st = rr('.dx-pg.r .bk-strip'); y = rr('.dx-pg.r .dx-y')
        shot(page, W, '13 - 담아 온 장', box(W, '.dx', 30),
             [(1, pl[0] + 18, pl[1] + 18), (2, cap[0] - 18, mid(cap)[1]), (3, mid(go)[0], go[3] + 16), (4, y[0] - 18, y[1] + 12), (5, st[0] - 18, mid(st)[1])],
             ['<b>그림</b> — 묶음의 작은 그림을 함께 써요(새로 올리지 않음). 누르면 묶음의 그 장으로 가서 원본을 크게 봐요. 묶음에서 그 장을 빼도 책의 그림은 남아요',
              '<b>‘…에서 담음’</b> — 어느 묶음의 몇 번째 장에서 왔는지',
              '<b>[묶음에서 열기]</b> — 그 묶음의 그 장으로 가요. 다녀오는 길은 다음 그림',
              '<b>글은 베껴 담은 것</b> — 한 줄 · 왜 좋았나 · 내 글에 쓴다면이 이 칸들로 들어와요. 여기서 고쳐도 묶음의 메모는 그대로',
              '<b>도판 띠</b> — 함께 담은 장들'])
    if want(14):
        page.click('.dx-pg.r [data-go]'); page.wait_for_timeout(1400); page.mouse.move(5, 5); page.wait_for_timeout(200)
        db = rr('.sx-dback'); sx = rr('.sx'); top = rr('.sx-top')
        shot(page, W, '14 - 책으로 돌아가기', [sx[0] - 20, sx[1] - 20, sx[2] + 20, top[3] + 230],
             [(1, mid(db)[0], db[3] + 18)],
             ['<b>[← 책]</b> — 책에서 [묶음에서 열기]로 왔으면 묶음 윗줄 맨 앞에 떠요. 누르면 보던 책의 그 장으로 돌아가요(묶음을 닫았으면 판 아래 알약 ‘책으로 돌아가기’)'])

    # ---- 15 빈 책 틀로 만든 ‘화면 견본 도감’ — 갤러리(견본함)의 0단계 · 책을 사전 밖에 쓰는 한 예(지금 판으로 되는 것 · 도판은 이 앱의 진짜 화면을 찍어 붙여넣음)
    if want(15):
        import base64
        if W("!!Shots.view"): W("Shots.close()"); page.wait_for_timeout(400)
        if W("!!Book.view"): W("Book.close()"); page.wait_for_timeout(400)
        W("document.querySelectorAll('body > .dx-ret').forEach(x => x.remove())")
        W(f"App.goPage('{PG0}')"); page.wait_for_timeout(700)
        W("(a) => void Shots.open(a)", sid); page.wait_for_timeout(1200)
        page.click('.sx-strip .sx-th:nth-child(1)'); page.keyboard.down('Shift'); page.click('.sx-strip .sx-th:nth-child(2)'); page.keyboard.up('Shift'); page.wait_for_timeout(500); page.mouse.move(5, 5); page.wait_for_timeout(250)
        t = rr('.sx-tray'); tray_png = page.screenshot(clip={'x': t[0] - 10, 'y': t[1] - 10, 'width': t[2] - t[0] + 20, 'height': t[3] - t[1] + 20})
        W("Shots.close()"); page.wait_for_timeout(500)
        W("Book.open(Book.books().find(w => w.sk === 'mag').id)"); page.wait_for_timeout(1200); page.mouse.move(5, 5); page.wait_for_timeout(200)
        d = rr('.dx-book'); book_png = page.screenshot(clip={'x': d[0], 'y': d[1], 'width': d[2] - d[0], 'height': d[3] - d[1]})
        W("Book.close()"); page.wait_for_timeout(500)
        cat = W("""(z) => Book.create(z, 'free', { open: false, name: '화면 견본 도감',
          frame: { L: [{ id: 'mean', k: 'lead', n: '한 줄', ph: '' }, { id: 'when', k: 'text', n: '언제 쓰나', ph: '' }, { id: 'todo', k: 'check', n: '지킬 것', ph: '지킬 것을 쓰고 Enter' }, { id: 'say', k: 'quote', n: '주문 문구', ph: 'AI에게 그대로 붙여 넣을 한 줄' }],
                   R: [{ id: 'body', k: 'text', n: '눈여겨볼 곳', ph: '' }, { id: 'use', k: 'side', n: '바꾸고 싶은 점', ph: '' }] },
          ents: [{ id: 'g1', h: '쟁반', k: '움직임', st: 1, at: Date.now(), f: { mean: '고른 것을 왼쪽에, 할 수 있는 일을 오른쪽에 그림 카드로.', when: '여러 개를 고른 뒤 무엇을 할지 물을 때.\\n글자만 있는 메뉴 대신 쓴다.', todo: [{ id: 'a', t: '못 하는 카드는 흐리게 두고 이유를 적는다', d: 0 }, { id: 'b', t: '결과가 어디에 생기는지 카드에 적는다', d: 0 }], say: '견본 ‘쟁반’처럼 — 고른 것을 왼쪽에, 결과를 카드로.' },
                   its: [{ id: 'i1', t: '고른 두 장과 결과 카드 여섯', f: { body: '카드마다 작은 그림이 결과를 미리 보여 준다.\\n카드 아래 한 줄이 ‘어디에 생기는지’.', use: '스킬북 소재함에는 카드를 둘만.' }, at: Date.now() }] },
                 { id: 'g2', h: '책 두 쪽', k: '움직임', at: Date.now(), f: { mean: '왼쪽은 글, 오른쪽은 그림. 넘겨 보고 색인으로 건너뛴다.', when: '모아 둔 것을 훑어볼 때.', todo: [{ id: 'c', t: '그 자리에서 고칠 수 있게', d: 0 }], say: '견본 ‘책 두 쪽’처럼 — 표제 · 한 줄 · 도판.' },
                   its: [{ id: 'i2', t: '잡지 틀의 두 쪽', f: { body: '큰 제목 · 두 단 본문 · 도판 띠.' }, at: Date.now() }] }] })""", z); page.wait_for_timeout(900)
        PASTE = """async (b64) => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], 'shot.png', { type: 'image/png' })); document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"""
        for eid, iid, png in (('g2', 'i2', book_png), ('g1', 'i1', tray_png)):
            W("([w, e, i]) => Book.open(w, { ent: e, it: i })", [cat, eid, iid]); page.wait_for_timeout(1000)
            W(PASTE, base64.b64encode(png).decode()); page.wait_for_timeout(1700)
            if eid == 'g2': W("Book.close()"); page.wait_for_timeout(500)
        page.mouse.move(5, 5); page.wait_for_timeout(300)
        nm = rr('.bk-name'); h1 = rr('.dx-pg.l .dx-h1'); wh = rr('.dx-pg.l .bk-fd[data-f="when"]'); ck = rr('.dx-pg.l .k-check'); qt = rr('.dx-pg.l .bk-fd.k-quote'); pl = rr('.dx-pg.r .dx-plate'); y = rr('.dx-pg.r .dx-y'); us = rr('.dx-pg.r .dx-u')
        shot(page, W, '15 - 빈 책으로 만든 견본 도감', box(W, '.dx', 30),
             [(1, mid(nm)[0], nm[3] + 16), (2, h1[0] - 18, mid(h1)[1]), (3, wh[0] - 18, wh[1] + 12), (4, ck[0] - 18, ck[1] + 14), (5, qt[0] - 18, qt[1] + 12), (6, pl[0] + 18, pl[1] + 18), (7, y[0] - 18, y[1] + 12)],
             ['<b>빈 책 틀로 만든 ‘화면 견본 도감’</b> — 지금 판으로 되는 것이에요. [틀 손보기]로 칸 이름만 바꿨어요(왼쪽 넷 · 오른쪽 둘)',
              '<b>쪽 하나 = 견본 한 점</b>(쟁반 · 책 두 쪽 …) · 갈래에 움직임 · 위젯 · 문서',
              '<b>언제 쓰나</b> — 글 칸',
              '<b>지킬 것</b> — 할 일 칸을 그대로',
              '<b>주문 문구</b> — 뽑은 문장 칸. AI에게 그대로 붙여 넣을 한 줄',
              '<b>도판</b> — 마음에 든 화면을 찍어 붙여넣기(Ctrl+V). 이 그림은 영상함의 쟁반을 찍은 것',
              '<b>눈여겨볼 곳 · 바꾸고 싶은 점</b> — 오른쪽 칸. 새 앱(견본함)이 생기면 여기 모은 것이 첫 ‘내 메모’가 돼요'])
        esc2(page)
    b.close()
print('done')
