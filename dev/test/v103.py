# v10.3 시험 — 줄 머리의 #로 제목 만들기(글을 쓰는 곳 어디서나) · 검색에서 빼는 표시
#   ① 책의 글 조각 — ‘# ’ ‘## ’ ‘### ’ · #H · #HH · #HHH · 한글 자판(#ㅗ) · 이미 쓴 줄의 머리에서 · 한글 조합
#   ② Enter = 다음 줄은 보통 글 · Shift+Enter = 제목 그대로 · 빈 제목 줄의 Enter = 보통 글 · 줄 머리의 Enter = 위에 빈 줄
#   ③ Backspace = 보통 글로 · 그다음은 윗줄과 합침 · 바로 Ctrl+Z = 친 그대로   ④ 저장 · 새로고침 — 보이지 않는 글자가 남지 않음
#   ⑤ 틀의 글 칸 · 상세에서도   ⑥ 문서 · 글 위젯 · 메모에서도 #H(코드 블록 · 한 줄 칸은 그대로)   ⑦ 아닌 것 — 줄 가운데의 # · #태그 · 네 개   ⑧ 첫 화면에 검색에서 빼는 표시
import os, sys, json, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
exec(open(os.path.join(HERE, 'v917b.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
HT = "(s) => document.querySelector(s).innerHTML"
CL = "(s) => Fmt.take(document.querySelector(s)).html"
P = '.dx-pg.l .zb-flow .zb-p [data-zrich]'
NIL = '\u200b'
H = lambda n, t: f'<span class="r hd{n}">{t}</span>'

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1456, 'height': 900}, device_scale_factor=1, permissions=['clipboard-read', 'clipboard-write']); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append(str(e))); page.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    W = page.evaluate; page.set_default_timeout(7000); page.goto(URL); page.wait_for_timeout(1800); page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(600); z = W("Canvas.curZone().id"); cdp = ctx.new_cdp_session(page)
    def ime(t):   # 한글은 조합으로(IME) · 나머지는 글쇠로
        for c in t:
            if ord(c) < 0x1100: page.keyboard.type(c); continue
            cdp.send('Input.imeSetComposition', {'text': c, 'selectionStart': 1, 'selectionEnd': 1}); cdp.send('Input.insertText', {'text': c})
        page.wait_for_timeout(40)
    def fresh(s=P):   # 그 칸을 비우고 커서를 둠
        page.click(s); page.keyboard.press('Control+a'); page.keyboard.press('Delete'); page.wait_for_timeout(60)
    got = lambda s=P: W(CL, s)
    KEY = page.keyboard.press
    def blank(name):
        W("""async ([z, n]) => { const id = 'bk' + n; const w = { id, kind: 'book', zone: z, name: n, tpl: 'blank', view: 'card', w: 30, h: 24, x: 0, y: 0, createdAt: Date.now() }; Store.write('items', id, w);
          await Store.putBody(id, { tpl: 'blank', at: 1, ents: [{ id: 'e1', h: '', f: {}, its: [], fr: { F: [], p: { s: 'm', c: 1 }, n: 1 }, z: [{ id: 'z1', t: 'p', html: '' }] }, { id: 'e2', h: '둘째', f: {}, its: [] }] }); await new Promise(r => setTimeout(r, 150)); await Book.open(id); }""", [z, name]); page.wait_for_timeout(700); W("(() => { Book.view.vw = ''; Book.view.eid = 'e1'; Book.zMode(false); })()"); page.wait_for_timeout(300)
    blank('제목시험')

    # ---------- ① 치면 바로 ----------
    r_ = []
    for m, n in (('# ', 1), ('## ', 2), ('### ', 3), ('#H ', 1), ('#HH ', 2), ('#HHH ', 3), ('#h ', 1), ('#ㅗ ', 1), ('#ㅗㅗ ', 2)):
        fresh(); ime(m); mid = got(); ime('첫 만남'); r_.append([m, mid, got() == H(n, '첫 만남')])
    check('① ‘# ’ ‘## ’ ‘### ’ · #H · #HH · #HHH(한글 자판이면 #ㅗ) — 기호는 사라지고 이어 쓰는 글이 제목 1 · 2 · 3', all(x[1] == '' and x[2] for x in r_), r_)
    fresh(); ime('# 큰 글'); s1 = W("(s) => { const e = document.querySelector(s), x = e.querySelector('.hd1'); return [getComputedStyle(x).fontSize, getComputedStyle(e).fontSize]; }", P); check('① 보이는 크기도 바로 커짐(본문보다 9px)', abs(float(s1[0][:-2]) - float(s1[1][:-2]) - 9) < .6, s1)
    fresh(); ime('위 글'); KEY('Enter'); ime('# 제목'); KEY('Enter'); ime('아래 글'); g1 = W("(s) => { const e = document.querySelector(s), t = document.createTreeWalker(e, 4), r = document.createRange(), Y = []; let x; while ((x = t.nextNode())) { r.selectNodeContents(x); const q = r.getBoundingClientRect(); Y.push([q.top, q.bottom]); } return [Y[1][0] - Y[0][1], Y[2][0] - Y[1][1]]; }", P); check('① 글 가운데의 제목 줄은 위가 아래보다 조금 더 떠 있음', len(g1) == 2 and 4 < g1[0] - g1[1] < 16, g1)
    fresh(); ime('이미 쓴 문장'); KEY('Home'); ime('## '); a1 = got(); ime('앞'); check('① 이미 쓴 줄의 머리에서 쳐도 그 줄이 통째로 제목 · 커서는 줄 머리에', a1 == H(2, '이미 쓴 문장') and got() == H(2, '앞이 미 쓴 문장'.replace('이 미', '이미')), [a1, got()])
    fresh(); ime('첫 줄'); KEY('Enter'); ime('### 둘째'); KEY('Enter'); ime('셋째'); check('① 가운데 줄만 — 위아래 줄은 보통 글 그대로', got() == '첫 줄<br>' + H(3, '둘째') + '<br>셋째', got())
    fresh(); ime('굵게 할 말'); KEY('Control+a'); KEY('Control+b'); KEY('Home'); ime('# '); check('① 꾸며 둔 줄이면 꾸밈은 그대로 두고 제목만 얹음', got() == '<span class="r hd1"><b>굵게 할 말</b></span>', got())

    # ---------- ② Enter ----------
    fresh(); ime('# 제목'); KEY('Enter'); ime('본문 한 줄'); KEY('Enter'); ime('본문 두 줄'); check('② 제목 줄에서 Enter — 다음 줄부터는 보통 글', got() == H(1, '제목') + '<br>본문 한 줄<br>본문 두 줄', got())
    y = W("(s) => { const e = document.querySelector(s), r = document.createRange(), t = document.createTreeWalker(e, 4); const Y = []; let x; while ((x = t.nextNode())) { r.selectNodeContents(x); Y.push(Math.round(r.getBoundingClientRect().top)); } return Y; }", P); check('② 줄마다 제 줄에 보임(겹치거나 붙지 않음)', len(y) == 3 and y[0] < y[1] < y[2], y)
    fresh(); ime('# 제목'); KEY('Enter'); c1 = W("(s) => { const g = getSelection(), e = document.querySelector(s), r = g.getRangeAt(0).getBoundingClientRect(), h = e.querySelector('.hd1').getBoundingClientRect(); return [r.top, h.bottom, r.height]; }", P); check('② 아직 아무것도 쓰지 않은 다음 줄에도 커서가 그 줄에 보임', c1[0] >= c1[1] - 6 and c1[2] > 8, c1)
    fresh(); ime('# 앞뒤'); KEY('ArrowLeft'); KEY('Enter'); check('② 제목 가운데에서 Enter — 앞은 제목, 뒤는 보통 글', got() == H(1, '앞') + '<br>뒤', got())
    fresh(); ime('# 제목'); KEY('Home'); KEY('Enter'); check('② 제목의 맨 앞에서 Enter — 위에 빈 줄이 생기고 제목은 그대로', got() == '<br>' + H(1, '제목'), got())
    fresh(); ime('## 가'); KEY('Shift+Enter'); ime('나'); check('② Shift+Enter — 제목 안에서 줄만 바꿈', got() == H(2, '가') + '<br>' + H(2, '나'), got())
    fresh(); ime('# '); KEY('Enter'); ime('그냥 글'); check('② 아무것도 쓰지 않은 제목 줄에서 Enter — 줄은 그대로, 보통 글로', got() == '그냥 글', got())
    fresh(); ime('# 하나'); KEY('Enter'); ime('## 둘'); KEY('Enter'); ime('### 셋'); KEY('Enter'); ime('넷'); check('② 제목 다음 줄에서 바로 또 #', got() == '<br>'.join([H(1, '하나'), H(2, '둘'), H(3, '셋'), '넷']), got())

    # ---------- ③ Backspace · 되돌리기 ----------
    fresh(); ime('# 제목'); KEY('Home'); KEY('Backspace'); b1 = got(); check('③ 제목 줄의 머리에서 Backspace — 글은 그대로, 보통 글로', b1 == '제목', b1)
    fresh(); ime('# '); KEY('Backspace'); ime('보통'); check('③ # 바로 뒤에 마음이 바뀌면 Backspace 한 번', got() == '보통', got())
    fresh(); ime('# 제목'); KEY('Enter'); KEY('Backspace'); ime('끝'); check('③ Enter 뒤에 Backspace 한 번이면 제목 줄 끝으로(헛걸음 없음)', got() == H(1, '제목끝'), got())
    fresh(); ime('# 제목'); KEY('Enter'); ime('이어진 글'); KEY('Home'); KEY('Backspace'); check('③ 보통 줄을 제목 줄에 붙이면 이어진 글도 제목', got() == H(1, '제목이어진 글'), got())
    fresh(); ime('위'); KEY('Enter'); KEY('Enter'); ime('# 제목'); KEY('Home'); KEY('Backspace'); b2 = got(); KEY('Backspace'); check('③ 두 번 — 먼저 보통 글로, 다음은 윗줄(빈 줄)과 합침', b2 == '위<br><br>제목' and got() == '위<br>제목', [b2, got()])
    fresh(); ime('# '); u0 = got(); KEY('Control+z'); u1 = got(); ime('원고'); check('③ 바로 Ctrl+Z — 친 그대로 ‘# ’이 돌아와 글로 쓸 수 있음', u0 == '' and u1 in ('# ', '#\u00a0') and re.sub('\u00a0', ' ', got()) == '# 원고', [u0, u1, got()])
    fresh(); ime('# 제목'); KEY('Enter'); ime('본문'); [KEY('Control+z') for _ in range(8)]; z0 = got(); [KEY('Control+Shift+z') for _ in range(10)]; check('③ 거꾸로 처음까지 · 다시 끝까지', z0 in ('', '#') and got() == H(1, '제목') + '<br>본문', [z0, got()])

    # ---------- ④ 저장 · 새로고침 ----------
    fresh(); ime('# 장면'); KEY('Enter'); ime('비가 온다.'); KEY('Enter'); ime('## '); page.wait_for_timeout(900); B1 = W("JSON.stringify(Book.view.body.ents[0].z)"); page.click('.dx-pg.r', position={'x': 200, 'y': 40}); page.wait_for_timeout(400)
    check('④ 저장되는 글에 보이지 않는 글자가 없음(빈 제목 줄도)', NIL not in B1 and '장면' in B1, B1)
    check('④ 칸을 떠나면 화면에서도 걷힘', NIL not in W(HT, P), W(HT, P)[:200])
    ctx.storage_state(); wid = W("Book.view.wid"); W("Book.close()"); page.wait_for_timeout(500); W("(id) => Book.open(id)", wid); page.wait_for_timeout(700); W("(() => { Book.view.vw = ''; Book.view.eid = 'e1'; Book.zMode(false); })()"); page.wait_for_timeout(300); check('④ 닫았다 열어도 제목 그대로', got().startswith(H(1, '장면') + '<br>비가 온다.'), got())
    fresh(); ime('# 가나'); KEY('ArrowLeft'); KEY('ArrowLeft'); n0 = W("(s) => document.querySelector(s).innerHTML", P); KEY('Backspace'); check('④ 화살표가 헛걸음하지 않음 — ← 두 번이면 줄 머리', NIL not in n0 and got() == '가나', [n0, got()])

    # ---------- ⑤ 틀의 글 칸 · 상세 종이 ----------
    W("Book.close()"); page.wait_for_timeout(300); w1 = mk(page, W, z, 'dict', '설렘 사전', "(() => { %s return [E('손끝', '몸짓', { mean: '뜻', more: '덧붙인 말' }, [{ t: '장', f: { body: '본문' } }])]; })()" % G_, '')
    F = '.dx-pg.l .bk-fd[data-f="more"] [data-rich]'; fresh(F); ime('#H 큰 갈래'); KEY('Enter'); ime('풀어 쓴 말'); page.wait_for_timeout(700); check('⑤ 사전 같은 틀의 글 칸에서도 · 목록에 쓰는 줄글에는 기호 없이', got(F) == H(1, '큰 갈래') + '<br>풀어 쓴 말' and W("Book.view.body.ents[0].f.more") == '큰 갈래\n풀어 쓴 말', [got(F), W("Book.view.body.ents[0].f")])
    W("Book.close()"); page.wait_for_timeout(300); w2 = mk(page, W, z, 'idea', '구상 노트', "(() => { %s return [P('우산 하나', { lg: '처음 적은 말', ha: 0 })]; })()" % G_, 'plan'); page.click('.bv-ln:nth-child(1) .bv-p.lg'); page.wait_for_timeout(700); KEY('Enter'); ime('## 갈래 하나'); KEY('Enter'); ime('비가 그치지 않는다.'); page.wait_for_timeout(900)
    l5 = W("(() => { const t = Book.view.body.ents[0].z.find(x => x.t === 'th'); return [t.bl.map(b => [b.type, Thread.txt(b)]), t.html]; })()"); check('⑤ 구상 노트의 상세(첫 쪽의 막메모)에서도 — 줄글로 편 것에는 제목 글씨로', l5[0] == [['p', '처음 적은 말'], ['h2', '갈래 하나'], ['p', '비가 그치지 않는다.']] and l5[1] == '처음 적은 말<br>' + H(2, '갈래 하나') + '<br>비가 그치지 않는다.', l5)
    cnt_ = W("document.querySelector('.dx-pg.r .dt-n').textContent"); check('⑤ 글자 수에 기호 · 보이지 않는 글자가 섞이지 않음', cnt_ == str(len('처음 적은 말갈래 하나비가 그치지 않는다.')) + '자', cnt_)
    W("Book.close()"); page.wait_for_timeout(400)

    W("""async (z) => { const id = 'bktitle', w = { id, kind: 'book', zone: z, name: '제목 조각', tpl: 'blank', view: 'card', w: 30, h: 24, x: 0, y: 0, createdAt: Date.now() }; Store.write('items', id, w);
      await Store.putBody(id, { tpl: 'blank', at: 1, ents: [{ id: 'e1', h: '가', f: {}, its: [], fr: { F: [], p: { s: 'm', c: 1 }, n: 1 }, z: [{ id: 'z1', t: 'h1', html: '' }] }] }); await new Promise(r => setTimeout(r, 150)); await Book.open(id); }""", z); page.wait_for_timeout(700); W("(() => { Book.view.vw = ''; Book.view.eid = 'e1'; Book.zMode(false); })()"); page.wait_for_timeout(300); T = '.dx-pg.l .zb-h1 [data-zrich]'; fresh(T); ime('# 큰 제목'); check('⑤ 이미 제목인 조각(큰 제목 · 작은 제목)에서는 기호만 걷고 더 커지지 않음', got(T) == '큰 제목', got(T)); W("Book.close()"); page.wait_for_timeout(400)

    # ---------- ⑥ 문서 · 글 위젯 · 메모 ----------
    BL = "() => [...document.querySelectorAll('.doc .edoc .blk')].map(d => [(/ t-([a-z0-9]+)/.exec(' ' + d.className) || [])[1], d.querySelector('.bt').textContent])"
    W("async () => { await Docs.ready(); Docs.create(Canvas.curZone().id); await new Promise(r => setTimeout(r, 1500)); [...document.querySelectorAll('.doc .edoc .bt')].find(e => e.isContentEditable).focus(); }"); ime('#H 하나'); KEY('Enter'); ime('#HH 둘'); KEY('Enter'); ime('#ㅗㅗㅗ 셋'); KEY('Enter'); ime('## 넷'); KEY('Enter'); ime('다섯 #H 여섯'); page.wait_for_timeout(200); d1 = W(BL)
    check('⑥ 문서에서도 #H · #HH · #HHH(전부터 되던 # · ##도 그대로 · 줄 가운데의 #H는 글자 그대로)', d1[:5] == [['h1', '하나'], ['h2', '둘'], ['h3', '셋'], ['h2', '넷'], ['p', '다섯 #H 여섯']], d1)
    KEY('Enter'); ime('#H '); KEY('Control+z'); page.wait_for_timeout(100); d2 = W(BL)[5]; check('⑥ 문서에서도 바로 Ctrl+Z면 보통 글로', d2[0] == 'p', d2); W("Docs.close()"); page.wait_for_timeout(600)

    # ---------- ⑦ 아닌 것 ----------
    blank('아닌것'); r_ = []
    for t in ('오늘은 # 하나', '#태그 하나', '#### 넷', '#Hello 말', '#HHHH 넷', '1# 하나'): fresh(); ime(t); r_.append(re.sub('\u00a0', ' ', got()) == t)
    check('⑦ 줄 가운데의 # · #태그 · 네 개 이상 · #Hello — 글자 그대로', all(r_), r_)
    fresh(); W("navigator.clipboard.writeText('# 붙인 글')"); KEY('Control+v'); page.wait_for_timeout(120); check('⑦ 붙여 넣은 글의 #은 그대로(바꾸지 않음)', got() == '# 붙인 글', got()); W("Book.close()"); page.wait_for_timeout(300)

    # ---------- ⑧ 검색에서 빼는 표시 ----------
    src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read(); m = re.search(r'<meta name="robots" content="([^"]+)">', src); check('⑧ 첫 화면에 ‘검색에서 빼 달라’는 표시 · 스크립트보다 앞에', bool(m) and 'noindex' in m.group(1) and 'nofollow' in m.group(1) and src.index(m.group(0)) < src.index('<script'), m and m.group(0))
    y = open(os.path.join(ROOT, '_config.yml'), encoding='utf-8').read(); check('⑧ 작업 기록(dev · README)은 사이트에 싣지 않음 · 딸린 쪽 둘에도 같은 표시', re.search(r'^exclude:\n\s+- dev\n\s+- README\.md', y, re.M) and all('noindex' in open(os.path.join(ROOT, *f.split('/')), encoding='utf-8').read() for f in ('pdf/frame.html', 'lab/pyeonjip.html')), y[-80:])
    check('화면 오류 0', not [e for e in errs if 'net::' not in e and 'Failed to load' not in e], errs[:4]); b.close()
print('ALL PASS' if ok else 'SOME FAILED'); sys.exit(0 if ok else 1)
