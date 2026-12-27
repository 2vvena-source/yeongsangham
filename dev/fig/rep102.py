# 영상함 그림 도구(dev/fig) — v10.2 보고 그림(쪽 지우기 · 파란 선 · [상세] 아래 · 이 영상함을 연 기기 · 색인 ★안). ‘따라 하기’ 꼴 그대로 — 한 그림에 할 일 하나 · 큰 글씨 한 줄 · 누를 곳만 밝게.
# 쓰는 법(cd dev/fig): FONTS=… python3 rep102.py [번호 …] → /tmp/vbox-fig/out/v10.2 그림 NN - ….png   (글과 그림은 전부 지어낸 예시)
#   1 어디에 둘까   2 쪽 지우기   3 파란 선   4 글을 긁으면 막대가(v10.1 — rep101.py의 1번과 같은 그림, 번호만)   5 연 기기   6 색인 안(★ — 아직 만들지 않은 것)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep101.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0].replace("v10.1 그림 {name}", "v10.2 그림 {name}"))
WORDS = "(() => { " + E_ + """ const P = Object.values(I || {}), im = i => P[i % Math.max(1, P.length)]; return [
  E('손끝', '몸짓', { mean: '닿기 직전의 한 박자. 닿은 순간보다 닿으려는 순간이 길게 남는다.', more: '손이 주어가 되면 얼굴 묘사를 뺄 수 있다.\\n장갑 · 찻잔 · 우산처럼 물건이 건너갈 때 같이 쓴다.' }, [{ t: '장갑을 건네는 손만 크게 잡는다', im: I.glove || im(0), f: { body: '얼굴을 보여 주지 않으니 독자가 표정을 채운다.', use: '대사는 “먼저 가지.” 한 줄만.' } }, { t: '찻잔을 받는 손이 한 번 미끄러진다', f: { body: '들킨 것은 손이지 마음이 아니라고 우긴다.' } }], { st: 1 }),
  E('시선', '몸짓', { mean: '먼저 피하는 쪽이 먼저 좋아한 쪽.' }, []), E('뒷모습', '몸짓', { mean: '돌아보지 않는 것도 대답이다.' }, []),
  E('우산', '물건', { mean: '하나를 둘이 쓰면 거리가 정해진다.' }, []), E('편지', '물건', { mean: '늦게 도착할수록 무거워진다.' }, []), E('열쇠', '물건', { mean: '주는 순간 고백이 된다.' }, []),
  E('호칭', '말', { mean: '처음 이름을 부르는 날.' }, []), E('존댓말', '말', { mean: '반말로 바뀌는 자리가 곧 고비.' }, []), E('첫눈', '계절', { mean: '약속이 없어도 나가게 된다.' }, []), E('소문', '', { mean: '당사자만 모른다.' }, [])]; })()"""
SEEDS = "(() => { " + E_ + """ return [E('편지가 늘 한 화 늦게 도착한다', '장치', { mean: '독자가 먼저 알고, 받는 사람이 늦게 안다. 엇갈림이 저절로 생긴다.', snag: '늦는 까닭이 우연이면 세 번은 못 쓴다.' }, [], { s: 'plan', sb: 1, tg: ['엇갈림'], im: 2 }),
  E('기억을 잃은 게 아니라 잃은 척하는 쪽', '', {}, [], { s: 'plan', tg: ['거짓말'], im: 3 }), E('이혼 서류에 도장을 찍은 날부터 남편이 일찍 들어온다', '', {}, [], { s: 'plan', im: 3 }), E('온실에서만 반말하는 사이', '', {}, [], { s: 'plan', tg: ['비밀'], im: 2 }), E('잘못 배달된 청첩장 두 장', '', {}, [], { s: 'plan' }), E('계약 결혼인데, 계약서를 쓴 쪽이 조항을 하나씩 어긴다', '설정', { mean: '규칙이 있어야 어기는 맛이 있다.' }, [], { s: 'done' })]; })()"""
OLDL = """.zb-here{left:-3px!important;right:-3px!important;height:3px!important;border-radius:2px!important;background:var(--accent)!important;animation:none!important}.zb-here::before,.zb-here::after{content:''!important;position:absolute;top:-3.5px!important;width:10px!important;height:10px!important;margin:0!important;border-radius:50%!important;background:var(--accent)!important;transform:none!important;box-shadow:none!important}.zb-here::before{left:-5px!important}.zb-here::after{right:-5px!important}"""
LB = """.zb-here{height:1.5px!important;background:repeating-linear-gradient(90deg,var(--dl) 0 8px,transparent 8px 13px)!important}.zb-here::before,.zb-here::after{content:'';position:absolute;top:50%!important;width:5px!important;height:5px!important;margin:-2.5px 0 0!important;border-radius:50%!important;background:var(--dl)!important;box-shadow:none!important;transform:none!important}.zb-here::before{left:-7px!important}.zb-here::after{left:auto!important;right:-7px!important}"""
LC = """.zb-here{height:9px!important;margin-top:-4px;border-radius:5px!important;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--accent) 24%,transparent) 6%,color-mix(in srgb,var(--accent) 24%,transparent) 94%,transparent)!important}.zb-here::before{display:none}"""
# ★안의 색인 — 실제 단계 색인의 부품(dx-tabs bk-ix-state)을 그대로 빌려 그린 모습
TABS_ = """([L, on]) => { const t = document.querySelector('.dx-tabs'); t.className = 'dx-tabs bk-ix-state'; t.innerHTML = '<button type="button" class="lst"><b>목록</b></button>' + L.map(([n, c]) => `<button type="button" class="${n === on ? 'on' : ''}" data-k="${n}"><b>${n.replace(/ /g, '')}</b>${c ? `<i>${c}</i>` : ''}</button>`).join('') + '<button type="button" style="min-height:0;height:27px;padding:0;color:var(--ink-3)" data-k="+">＋</button>'; }"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); fonts(ctx); page = ctx.new_page(); page.set_default_timeout(15000); page.on('pageerror', lambda e: print('ERR', e))
    page.goto(URL); page.wait_for_timeout(1800)
    if not FONTS: page.evaluate(STYLE)
    page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(900)
    page.evaluate("(() => { const s = document.createElement('style'); s.textContent = '.backdrop.bk-bd{align-items:flex-start!important}.dx.bk{height:868px!important;max-height:868px!important}'; document.head.appendChild(s); })()")
    W = page.evaluate; z = W("Canvas.curZone().id"); W(PIC); page.wait_for_timeout(300); quiet = lambda: W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')")
    OFF = (700, 1150); BK = [26, 8, 1374, 900]
    lab = lambda p, r, dx, dy, t, **k: hole(p, r, k.pop('pad', 7), t=t, at=[(r[0] - p['reg'][0]) * p['f'] + dx, (r[1] - p['reg'][1]) * p['f'] + dy], **k)
    def book(tpl, name, js, opt='{}'):
        w = W("([z, t, n, s]) => Book.create(z, t, { open: false, name: n, ents: eval(s) })", [z, tpl, name, js]); page.wait_for_timeout(400); W("([w, o]) => { Book.open(w, eval('(' + o + ')')); }", [w, opt]); page.wait_for_timeout(1100); quiet(); page.mouse.move(*OFF); return w
    css = lambda c: W("(c) => { let s = document.getElementById('lv'); if (!s) { s = document.createElement('style'); s.id = 'lv'; document.head.appendChild(s); } s.textContent = c; }", c)
    def shut(): W("Book.close()"); page.wait_for_timeout(350)

    # ---- 1 어디에 둘까
    if want(1):
        book('idea', '소재 창고', SEEDS, "{ view: 'plan' }"); page.click('.bv-ln[data-e] .bv-p.lg'); page.wait_for_timeout(400); quiet(); W("document.activeElement.blur()"); page.mouse.move(*OFF); page.wait_for_timeout(200)
        tb, ln, fs, pl = R(W, '.dx-tabs button[data-dst="plan"]'), R(W, '.bv-ln.sel .bv-p.lg'), R(W, '.dx-pg.r .bv-fst .bk-st'), R(W, '.dx-pg.r [data-place]'); p = part(page, BK, 1320)
        p['spots'] = [lab(p, tb, -300, 14, '① 오른쪽 귀에서 [적어 둠]'), lab(p, ln, -190, 44, '② 줄 끝의 글자 수(또는 [상세])'), lab(p, fs, (fs[2] - fs[0]) * p['f'] + 18, -13, '③ 어디로든 보내요', pad=3), lab(p, pl, (pl[2] - pl[0]) * p['f'] + 18, 0, '[어디에 둘까]는 여기', pad=3)]
        step(page, W, '01 - 어디에 둘까', 1, '[어디에 둘까]와 네 단계는 [상세] 종이의 맨 아래에 있어요', '어느 씨앗을 눌러도 같은 자리예요. 네 단계는 누르는 대로 옮겨지고, 그때마다 알림이 떠요', [p], p['h']); shut()
    # ---- 2 쪽 지우기
    if want(2):
        BX = "(t) => { const b = [...document.querySelectorAll('.menu button')].filter(x => x.offsetParent).find(x => x.textContent.startsWith(t)).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }"
        book('dict', '설렘 사전', WORDS, '{}'); W("(() => { Book.view.vw = ''; Book.view.eid = Book.view.body.ents[0].id; Book.view.iid = null; Book.zMode(false); })()"); page.wait_for_timeout(400); quiet(); lp = R(W, '.dx-pg.l'); page.mouse.click(lp[0] + 150, lp[1] + 505, button='right'); page.wait_for_timeout(300); W("(() => { const m = document.querySelector('.menu'); m.style.top = '330px'; })()"); page.wait_for_timeout(150); page.hover('.menu button:has-text("쪽 지우기")'); page.wait_for_timeout(450)
        mr, sm, mn = W(BX, '쪽 지우기'), R(W, '.msub'), R(W, '.menu'); g = [lp[0] + 20, lp[1] + 40, max(lp[2] + 30, sm[2] + 40), max(mn[3], sm[3]) + 26]; a = part(page, g, 640, x=40, y=40, cap='쪽을 우클릭하면'); a['spots'] = [hole(a, mr, 4), lab(a, sm, 6, -62, '여기서 골라요', pad=5)]; page.keyboard.press('Escape'); page.wait_for_timeout(200)
        W("(() => { const b = Book.view.body; b.ents = b.ents.filter(e => !['시선', '소문'].includes(e.h)); Book.zMode(false); })()"); page.wait_for_timeout(250); page.click('.dx-tabs button[data-c="ㅅ"]', button='right'); page.wait_for_timeout(350); tb, mn = R(W, '.dx-tabs button[data-c="ㅅ"]'), R(W, '.menu'); nm, d1, d2 = W(BX, '이름 바꾸기'), W(BX, '왼쪽 쪽만'), W(BX, '두 쪽 다'); wd = g[2] - g[0]; c = part(page, [1400 - wd, g[1], 1400, g[3]], 640, x=720, y=40, cap='오른쪽 색인을 우클릭해도')
        c['spots'] = [hole(c, tb, 5), lab(c, [d1[0], d1[1], d2[2], d2[3]], -40, (d2[3] - d1[1]) * c['f'] + 22, '여기서도 골라요', pad=4), hole(c, nm, 3)]; page.keyboard.press('Escape')
        step(page, W, '02 - 쪽 지우기', 2, '쪽을 우클릭하고 [쪽 지우기] — 왼쪽만, 오른쪽만, 두 쪽 다', '왼쪽만 지우면 그쪽은 백지가 되고 오른쪽은 그대로 남아요. 잘못 지웠으면 바로 Ctrl+Z', [a, c], max(a['h'], c['h']) + 40); shut()
    # ---- 3 파란 선
    if want(3):
        book('free', '소재 창고', PAGE); f1 = R(W, '.dx-pg.l .bk-fd[data-f="say"]'); P = []
        for i, (c, cap) in enumerate(((OLDL, '전'), ('', '지금 — 가는 선에 작은 마름모'), (LB, '이런 것도 돼요 ㄱ — 바느질 점선'), (LC, '이런 것도 돼요 ㄴ — 형광펜 한 줄'))):
            css(c); page.mouse.click(f1[0] + 300, f1[1] - 6, button='right'); page.wait_for_timeout(450); P.append(part(page, [f1[0] - 34, f1[1] - 118, f1[0] + 566, f1[1] + 78], 640, x=40 + 680 * (i % 2), y=40 + 268 * (i // 2), cap=cap, nodim=1)); page.keyboard.press('Escape'); page.wait_for_timeout(250)
        css(''); step(page, W, '03 - 파란 선', 3, '우클릭 · 옮기기 · [어디에 둘까]의 파란 선을 바꿨어요', '지금은 두 번째 그림이에요. ㄱ이나 ㄴ이 더 좋으면 글자만 말씀해 주세요', P, P[2]['y'] + P[2]['h']); shut()
    # ---- 5 연 기기
    if want(5):
        W("""() => { const n = Date.now(), H = 3600000, me = Seen.me(); __fbRemote('devs', me, { k: 'pc', os: 'Windows PC', br: '크롬', n: '내 PC', first: n - 9 * 24 * H, at: n, c: 31 }); __fbRemote('devs', 'vmyphone0001', { k: 'phone', os: 'iPhone', br: '사파리', n: '내 폰', first: n - 9 * 24 * H, at: n - 3 * H, c: 12 }); __fbRemote('devs', 'vfriend00001', { k: 'pc', os: 'Windows PC', br: '엣지', n: '친구 PC', first: n - 6 * 24 * H, at: n - 27 * H, c: 8 }); __fbRemote('devs', 'vstranger001', { k: 'phone', os: '안드로이드 폰', br: '크롬', first: n - 2 * H, at: n - 2 * H, c: 1 }); localStorage.setItem('vbox.devseen:' + Store.boxId, String(n - 5 * H)); }"""); page.wait_for_timeout(200)
        W("() => { Seen.open(); }"); page.wait_for_timeout(600); page.mouse.move(*OFF); dg = R(W, '.dvldlg'); nw = R(W, '.dvl-b.nw'); g = [dg[0] - 8, dg[1] - 8, dg[2] + 8, dg[3] + 8]; c = part(page, g, 720, x=640, y=40, cap='들어온 기기가 한 줄씩', nodim=1); c['spots'] = [lab(c, nw, -96, 44, '처음 온 기기에 붙는 표예요', pad=5)]; page.keyboard.press('Escape'); page.wait_for_timeout(300)
        page.click('#gear'); page.wait_for_timeout(300); mn = R(W, '.menu'); it = W("(() => { const b = [...document.querySelectorAll('.menu button')].find(x => x.textContent.startsWith('이 영상함을 연 기기')).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()"); a = part(page, [mn[0] - 130, 8, 1396, 480], 560, x=40, y=40, cap='톱니를 누르면'); a['spots'] = [hole(a, it, 4), hole(a, R(W, '#gear'), 4)]; page.keyboard.press('Escape'); page.wait_for_timeout(150)
        step(page, W, '05 - 이 영상함을 연 기기', 5, '누가 들어왔는지는 톱니 › [이 영상함을 연 기기]에서 봐요', '이름을 누르면 ‘내 폰’ · ‘친구 PC’처럼 바꿀 수 있어요. 처음 온 기기가 있으면 열 때 알림도 떠요', [a, c], max(a['h'], c['h']) + 40)
    # ---- 6 색인 ★안
    if want(6):
        book('dict', '설렘 사전', WORDS, '{}'); W("(() => { Book.view.vw = ''; Book.view.eid = Book.view.body.ents[0].id; Book.view.iid = null; Book.zMode(false); })()"); page.wait_for_timeout(400); quiet(); page.mouse.move(*OFF); page.wait_for_timeout(200); Y = [66, 566]; f = 490 / 374; a = part(page, [1374 - 250 / f, Y[0], 1374, Y[1]], 250, x=40, y=40, cap='지금', nodim=1); a['spots'] = [hole(a, R(W, '.dx-tabs'), 5)]
        W(TABS_, [[['몸짓', 3], ['물건', 3], ['말', 2], ['계절', 1], ['그 밖', 1]], '몸짓']); page.wait_for_timeout(250); c = part(page, [1000, Y[0], 1374, Y[1]], 490, x=335, y=40, cap='이렇게', nodim=1); t1 = R(W, '.dx-tabs'); c['spots'] = [lab(c, t1, -330, 60, '「몸짓」 「물건」 「말」…', pad=5)]
        q = R(W, '.dx-tabs button[data-k="물건"]'); W("([x, y]) => { U.menu([{ header: '물건 — 낱말 3' }, { id: 'a', label: '우산', kids: [{ id: 'x', label: '펼치기' }] }, { id: 'b', label: '열쇠', kids: [{ id: 'x', label: '펼치기' }] }, { id: 'c', label: '편지', kids: [{ id: 'x', label: '펼치기' }] }, 'sep', { id: 'ren', label: '이름 바꾸기', icon: 'edit' }, { id: 'up', label: '위로', icon: 'up' }, { id: 'dn', label: '아래로', icon: 'down' }, 'sep', { id: 'ix', label: 'ㄱ~ㅎ로 보기', icon: 'fold' }], x, y); }", [q[0] - 222, q[1] + 6]); page.wait_for_timeout(350); rn = W("(() => { const L = [...document.querySelectorAll('.menu button')], f = t => L.find(x => x.textContent.startsWith(t)).getBoundingClientRect(), a = f('이름 바꾸기'), b = f('아래로'); return [a.left, a.top, b.right, b.bottom]; })()")
        d = part(page, [1000, Y[0], 1374, Y[1]], 490, x=870, y=40, cap='우클릭하면', nodim=1); d['spots'] = [hole(d, q, 4), lab(d, rn, -6, (rn[3] - rn[1]) * d['f'] + 74, '이름도 순서도 마음대로', pad=4)]
        page.keyboard.press('Escape'); step(page, W, '06 - 색인 안', 6, '색인을 ㄱ~ㅎ 대신, 작가님이 붙인 이름으로 (아직 만들기 전이에요)', '낱말 이름 옆에 적는 「몸짓」 같은 갈래가 색인이 돼요. 이름을 바꾸면 그 낱말들이 함께 따라오고, 순서는 끌어도 돼요', [a, c, d], c['h'] + 40); shut()
    # ---- 4 글을 긁으면 막대가(v10.1)
    if want(4):
        SRC = open(os.path.join(HERE, 'rep101.py'), encoding='utf-8').read(); blk = SRC.split("    # ---- 1 글을 긁으면 막대가\n")[1].split("    # ---- 2 글꼴")[0]
        M = '.dx-pg.l .bk-fd[data-f="more"] [data-rich]'; ROW = "() => { const r = getSelection().getRangeAt(0).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }"; b0 = book
        def pickt(s_, t): W(SEL, [s_, t]); page.wait_for_timeout(250)
        def book(name): return b0('free', name, PAGE)
        exec("if True:\n" + blk.replace("want(1)", "True").replace("'01 - 글을 긁으면 막대가', 1,", "'04 - 글을 긁으면 막대가', 4,"))
    b.close()
