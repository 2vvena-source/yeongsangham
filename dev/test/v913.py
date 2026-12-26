# v9.13 시험 — 책 다듬기 2단계: 편집 화면 정돈 + 1단계 검수에서 나온 것(비움 칸의 테두리 끄기)
#   작가 12/25 ‘편집 기능 나왔을 때 길게 설명 있는 것은 지워 주십시오. 정신 사납습니다(편집 — 조각을 눌러 고르고 손잡이로 끌어 옮겨요~ 등등)’
#          ‘전체적으로 끝 대신에 완료로 바꿀 수 있는 버튼이 있다면 바꿔 주십시오’
#          ‘종이 색만 사용자 설정 가능하게 해 주고(우리 사이트에 있는 색상 선택기 참고 · 투명도 조절 등) 테두리 기능은 없애 주십시오’
#   작가 12/26 08:54 ‘검수 1~3 잘됨 · 다만 도장 비움 > 테두리는 off 가능하게 해주세요 · 이어서 진행해주세요’
#   ① 비움 칸의 테두리 — 기본 켬 · 편집과 평소 화면에 똑같이(v9.12는 편집에서만 보였음) · [테두리]로 끄고 켬(bd: 0) · 끄면 색 단추도 걷힘 · 테두리 색(먹색 · 포인트 · 옅게 · 직접 — 투명도)
#      도장도 테두리도 없는 빈 칸은 편집에서만 빗줄 자리 표시 · 다른 무늬에는 단추 없음 · 이상한 값 · 되돌리기
#   ② 긴 설명 — 편집 띠는 단추만(한 줄 · 완료는 오른쪽 끝) · 틀 손보기 띠 한 마디 · 넣기 창 · 스티커 서랍 · 구분선 창
#   ③ ‘완료’ — 책의 두 띠 · 구분선 창 · 쪽 꾸미기 창 · 의뢰 카드 상태 · 단추 이름에 ‘끝’이 남지 않음(막대 · 상자 · 휴지통 · 보드는 v48 · v49 · v62 · v64, 퀘스트 수첩은 v99)
#   ④ 쪽 꾸미기 — 종이 색만(기본 넷 + 직접 고르기) · 고르는 동안 비춰 보임 · 취소 · 적용(투명도) · 다시 열면 그 색 · 불투명 · 기본 · 저장 · 다시 펼침 · 옛 테(pe)와 이상한 값은 버림 · 좁은 화면
import os, sys, json, re, glob
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
exec(open(os.path.join(HERE, 'v912.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
CLSS = "(id) => [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id).className.split(' ')"
ZF = "(id) => { const c = getComputedStyle([...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id).querySelector('.zf')); return { sh: c.boxShadow, bg: c.backgroundImage }; }"
TOOLS = "[...document.querySelectorAll('.zb.sel .zb-tools [data-zo]')].map(b => b.dataset.zo + (b.classList.contains('on') ? '*' : ''))"
DLG = "(() => { const d = [...document.querySelectorAll('.backdrop .dlg')].pop(); if (!d) return null; const pr = [...d.querySelectorAll('.ibtn.primary')].pop(); return { t: (d.querySelector('h3') || {}).textContent || '', p: (d.querySelector('.dlg-t p') || {}).textContent || '', ok: pr ? pr.textContent.trim() : '' }; })()"
BOOKC = "(() => { const e = document.querySelector('.dx-book'); return [e.className, e.style.getPropertyValue('--zsheet'), getComputedStyle(e).backgroundColor]; })()"
ENDS = "[...document.querySelectorAll('button')].filter(b => b.offsetParent && b.textContent.trim() === '끝').length"
NONE = {'sh': 'none', 'bg': 'none'}
def done(page, ms=420): page.evaluate("[...[...document.querySelectorAll('.backdrop .dlg')].pop().querySelectorAll('.ibtn.primary')].pop().click()"); page.wait_for_timeout(ms)   # 창의 맨 아래 단추(완료 · 닫기)
def edit_on(page): page.click('.bk-zed'); page.wait_for_timeout(450)
def edit_off(page): page.click('.bk-zend'); page.wait_for_timeout(450)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1456, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP)
    check('판 표시 = 지금 판(v9.13 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [9, 13], W("VERSION"))
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(600)
    z = W("Canvas.curZone().id"); w = W("(z) => Book.create(z, 'mag', { open: false, name: '시험 잡지' })", z); page.wait_for_timeout(500)
    W("(w) => Book.open(w)", w); page.wait_for_timeout(700); page.click('.bk-fillsmp'); page.wait_for_timeout(700)
    bg0 = W(BOOKC)
    edit_on(page)

    # ---------- ② 긴 설명 — 편집 띠는 단추만 ----------
    band = W("""(() => { const b = document.querySelector('.bk-zbar'), r = b.getBoundingClientRect(), q = s => b.querySelector(s).getBoundingClientRect(); return { n: [...b.querySelectorAll('button')].map(x => x.textContent.trim()), t: b.textContent.replace(/\\s+/g, ''), h: Math.round(r.height), l: Math.round(q('.bk-zadd').left - r.left), e: Math.round(r.right - q('.bk-zend').right), gap: Math.round(q('.bk-zend').left - q('.bk-zundo').right) }; })()""")
    check('② 편집 띠는 단추만 — 넣기 · 스티커 · 쪽 꾸미기 · 되돌리기 · 완료(긴 설명 없음 · 한 줄)', band['n'] == ['넣기', '스티커', '쪽 꾸미기', '되돌리기', '완료'] and band['t'] == '넣기스티커쪽꾸미기되돌리기완료' and band['h'] <= 52, band)
    check('② 도구는 왼쪽부터 · [완료]는 오른쪽 끝', band['l'] < 60 and band['e'] < 16 and band['gap'] > 300, band)
    check('② 단추에 손을 올리면 한 줄(title)이 뜸 — 쓰는 법은 단추와 안내로', W("['.bk-zadd', '.bk-zstk', '.bk-zpaper', '.bk-zundo', '.bk-zend', '.bk-zed'].every(s => (document.querySelector(s).title || '').length >= 4)") and '테' not in W("document.querySelector('.bk-zpaper').title"))

    # ---------- ① 비움 칸의 테두리 ----------
    selz(page, 'l', 'f:say'); add(page, 'note'); n1 = W("document.querySelector('.zb.sel').dataset.zid"); tool(page, 'half'); unsel(page); bottom(page)
    page.click('.dx-pg.l .zb-restadd'); page.wait_for_timeout(450); d1 = W(DLG)
    check('② 넣기 창(남은 자리) — 제목과 한 줄', d1 == {'t': '남은 자리에 무엇을 넣을까요', 'p': '고른 조각이 반쪽 폭으로 옆에 나란히 서요.', 'ok': '닫기'}, d1)
    page.click('.zl-pal button[data-t="~stk"]'); page.wait_for_timeout(500); d2 = W(DLG); hp = W("document.querySelector('.zs-help').textContent.trim()")
    check('② 스티커 서랍 — 제목 아래 글 없음 · 아래 안내는 한 마디', d2 == {'t': '스티커 서랍', 'p': '', 'ok': '닫기'} and 0 < len(hp) <= 24, [d2, hp])
    page.click('.zs-tabs [data-kind="stamp"]'); page.wait_for_timeout(300); page.click('.zs-card[data-id="b:s-done"]'); page.wait_for_timeout(700)
    f1 = W("document.querySelector('.zb.sel').dataset.zid"); unsel(page); bottom(page); selz(page, 'l', f1)
    c1, t1, z1 = W(CLSS, f1), W(TOOLS), W(ZF, f1)
    check('① 남은 자리 › 도장 → 비움 칸: 테두리 켜짐(기본) · 도구 줄에 [테두리](켜진 모양)와 색 단추', 'f-none' in c1 and 'bd' in c1 and 'no-st' not in c1 and t1 == ['fk', 'ftone', 'fcol', 'fh', 'fbd*', 'half*', 'dup', 'del'] and z1['sh'] != 'none' and z1['bg'] == 'none', [c1, t1, z1])
    check('① [테두리] 단추 — 이름 · 설명', W("(() => { const x = document.querySelector('.zb.sel .zb-tools [data-zo=fbd]'); return [x.textContent.trim(), x.title]; })()") == ['테두리', '테두리 — 누르면 꺼요'])
    unsel(page); page.mouse.move(5, 5); page.wait_for_timeout(150); z1r = W(ZF, f1)
    edit_off(page); bottom(page); z1v = W(ZF, f1)
    check('① 편집과 평소 화면에 똑같이 — [완료] 뒤에도 테두리가 그대로(v9.12에서는 편집에서만 보였음)', z1v == z1r and z1v['sh'] != 'none', [z1r, z1v])
    edit_on(page); bottom(page); selz(page, 'l', f1); tool(page, 'fbd')
    c2, t2 = W(CLSS, f1), W(TOOLS); W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); s2 = [x for x in W(E0, w)['z'] if x['id'] == f1][0]
    check('① [테두리]를 누르면 꺼짐 — 단추는 꺼진 모양 · 색 단추는 걷힘 · 저장(bd: 0)', 'bd' not in c2 and t2 == ['fk', 'fh', 'fbd', 'half*', 'dup', 'del'] and s2.get('bd') == 0 and W("document.querySelector('.zb.sel .zb-tools [data-zo=fbd]').title") == '테두리 — 누르면 켜요', [c2, t2, s2.get('bd')])
    unsel(page); page.mouse.move(5, 5); page.wait_for_timeout(150); z2r = W(ZF, f1)
    edit_off(page); bottom(page); z2v = W(ZF, f1)
    check('① 끈 테두리는 편집 · 평소 화면 어디에도 없음(도장이 있어 자리 표시도 없음) · 도장은 그대로', z2r == NONE and z2v == NONE and W("(id) => !![...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id).querySelector('.zs svg')", f1), [z2r, z2v])
    edit_on(page); bottom(page); selz(page, 'l', f1); tool(page, 'fbd')
    W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); s3 = [x for x in W(E0, w)['z'] if x['id'] == f1][0]
    check('① 다시 누르면 켜짐 — 저장에서 bd가 빠짐(기본 = 켬)', 'bd' in W(CLSS, f1) and 'bd' not in s3 and W(TOOLS)[4] == 'fbd*', [W(CLSS, f1), s3.get('bd', '-')])
    sh = [W(ZF, f1)['sh']]
    for i in range(2): tool(page, 'ftone'); sh.append(W(ZF, f1)['sh'])
    tool(page, 'ftone')
    check('① 테두리 색 — 먹색 · 포인트 · 옅게가 서로 다름', len(set(sh)) == 3 and 'none' not in sh, sh)
    tool(page, 'fcol', 400); pt = W("document.querySelector('.pick .pk-h b').textContent")
    page.fill('.pick .pk-hex', '#B4523F80'); page.wait_for_timeout(200); page.click('.pick .pk-ok'); page.wait_for_timeout(450); sh_own = W(ZF, f1)['sh']
    check('① 테두리 색 직접 고르기 — 사이트의 색상 선택기(‘테두리 색’) · 고른 색과 투명도 그대로', pt == '테두리 색' and '180, 82, 63' in sh_own and '0.5' in sh_own, [pt, sh_own])
    selz(page, 'l', f1); tool(page, 'fbd'); off = 'bd' not in W(CLSS, f1); page.click('.bk-zundo'); page.wait_for_timeout(350)
    check('① [되돌리기] — 끈 테두리가 다시 켜짐', off and 'bd' in W(CLSS, f1), W(CLSS, f1))
    # 도장이 없는 빈 칸 · 다른 무늬
    selz(page, 'l', 'f:say'); add(page, 'fill'); f2 = W("document.querySelector('.zb.sel').dataset.zid"); c0, t0 = W(CLSS, f2), W(TOOLS)
    for i in range(5): tool(page, 'fk')
    c5, t5 = W(CLSS, f2), W(TOOLS)
    check('① 다른 무늬에는 [테두리]가 없음 · ‘비움’으로 바꾸면 생김(켜짐)', 'f-dots' in c0 and 'bd' not in c0 and not any(x.startswith('fbd') for x in t0) and 'f-none' in c5 and 'bd' in c5 and 'no-st' in c5 and 'fbd*' in t5, [c0, t0, c5, t5])
    unsel(page); page.mouse.move(5, 5); page.wait_for_timeout(150); z5 = W(ZF, f2)
    selz(page, 'l', f2); tool(page, 'fbd'); unsel(page); page.mouse.move(5, 5); page.wait_for_timeout(150); z6 = W(ZF, f2)
    edit_off(page); z6v = W(ZF, f2)
    check('① 도장도 테두리도 없는 빈 칸 — 편집에서만 빗줄로 자리 표시(여백과 같게) · 평소 화면에는 아무것도 없음', z5['sh'] != 'none' and z5['bg'] == 'none' and z6['sh'] == 'none' and z6['bg'] != 'none' and z6v == NONE, [z5, z6, z6v])
    W("""async ([w, a, b]) => { const bk = await Book.load(w), z = bk.ents[0].z; z.find(q => q.id === a).bd = '0'; z.find(q => q.id === b).bd = '"><img src=x onerror=window.__x=1>'; Book.close(); await Book.flush(w); Book.open(w); }""", [w, f1, f2]); page.wait_for_timeout(900)
    edit_on(page)
    check('① 저장소의 이상한 값 — 숫자 0만 ‘끔’(그 밖은 켬) · 태그가 끼어들지 않음', 'bd' in W(CLSS, f1) and 'bd' in W(CLSS, f2) and not W("window.__x || null"), [W(CLSS, f1), W(CLSS, f2)])

    # ---------- ② ③ 창의 글과 [완료] ----------
    selz(page, 'l', 'f:say'); add(page, 'rule'); tool(page, 'rule', 450); d3 = W(DLG); h5 = W("document.querySelector('.backdrop .zl-h').textContent")
    check('② ③ 구분선 창 — 한 줄 안내 · ‘내 구분선’ · [완료]', d3 == {'t': '구분선', 'p': '누르면 바로 바뀌어요.', 'ok': '완료'} and h5 == '내 구분선', [d3, h5])
    done(page)
    page.click('.bk-zadd'); page.wait_for_timeout(350); d4 = W(DLG)
    check('② 넣기 창 — 제목만(긴 안내 글 없음)', d4['t'].endswith('쪽에 무엇을 넣을까요') and d4['p'] == '' and d4['ok'] == '닫기', d4)
    page.click('.zl-pal button[data-t="quest"]'); page.wait_for_timeout(450); q1 = W("document.querySelector('.zb.sel').dataset.zid")
    st0 = W("(id) => [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id).querySelector('.zq-st').textContent", q1)
    W("(id) => [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id).querySelector('.zq-st').click()", q1); page.wait_for_timeout(300)
    st1 = W("(id) => [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id).querySelector('.zq-st').textContent", q1)
    W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); qs = [x for x in W(E0, w)['z'] if x['id'] == q1][0]
    check('③ 의뢰 카드의 상태 — 진행 중 → 완료(‘끝냄’이 아님) · 저장 값은 done 그대로', [st0, st1] == ['진행 중', '완료'] and qs.get('state') == 'done', [st0, st1, qs.get('state')])
    check('③ 편집 화면에 ‘끝’이라는 단추가 없음', W(ENDS) == 0, W(ENDS))
    edit_off(page); page.click('.bk-edit'); page.wait_for_timeout(400)
    eb = W("(() => { const b = document.querySelector('.bk-edbar:not(.bk-zbar)'); return [b.hidden, b.querySelector('span').textContent, b.querySelector('.bk-edend').textContent.trim(), Math.round(b.getBoundingClientRect().height)]; })()")
    check('② ③ 틀 손보기 띠 — 한 마디 · [완료]', eb[0] is False and eb[1] == '틀 손보기 — 이 책의 모든 꼭지에 똑같이 적용돼요' and eb[2] == '완료' and eb[3] <= 52 and W(ENDS) == 0, eb)
    page.click('.bk-edend'); page.wait_for_timeout(350)
    check('② ③ [완료] → 손보기 모양이 걷힘', W("!document.querySelector('.dx').classList.contains('bk-ed') && document.querySelector('.bk-edbar').hidden"))
    bad = [os.path.basename(f) for f in glob.glob(os.path.join(ROOT, 'js', '*.js')) + glob.glob(os.path.join(ROOT, 'lab', '*.js')) if re.search(r">끝</(?:button|span)>|ok: '끝'|'편집 끝'|'끝냄'", open(f, encoding='utf-8').read())]
    check('③ 단추 이름에 ‘끝’ · ‘끝냄’이 남아 있지 않음(책 · 고르기 막대 · 상자 · 휴지통 · 사진 맞추기 · 보드 · 연습장)', not bad, bad)
    check('③ 사진 맞추기 · 상자 · 휴지통 · 고르기 막대의 [완료]', 'vb-cx-ok" title="Enter">완료</button>' in open(os.path.join(ROOT, 'js', 'photofit.js'), encoding='utf-8').read() and 'data-pk="end" title="고르기 완료(Esc)">완료</button>' in open(os.path.join(ROOT, 'js', 'box.js'), encoding='utf-8').read() and '<span>완료</span>' in open(os.path.join(ROOT, 'js', 'trash.js'), encoding='utf-8').read() and '<span>완료</span>' in open(os.path.join(ROOT, 'js', 'pick.js'), encoding='utf-8').read())

    # ---------- ④ 쪽 꾸미기 — 종이 색만 ----------
    edit_on(page); page.click('.bk-zpaper'); page.wait_for_timeout(450)
    d5 = W(DLG); sw = W("[...document.querySelectorAll('.backdrop .zl-papers [data-p]')].map(x => [x.dataset.p, x.textContent.trim(), x.classList.contains('on')])")
    check('④ 쪽 꾸미기 — 종이 색만: 기본 · 크림 · 안개 · 연분홍 · 직접 고르기 · [완료]', d5 == {'t': '쪽 꾸미기', 'p': '이 책의 모든 쪽에.', 'ok': '완료'} and sw == [['plain', '기본', True], ['cream', '크림', False], ['mist', '안개', False], ['rose', '연분홍', False], ['~', '직접 고르기', False]], [d5, sw])
    check('④ 테두리 기능은 없음(단추도 글도)', W("(() => { const d = [...document.querySelectorAll('.backdrop .dlg')].pop(); return !d.querySelector('[data-fr]') && !/테/.test(d.textContent); })()"))
    page.click('.zl-papers [data-p="cream"]'); page.wait_for_timeout(250); bc = W(BOOKC)
    check('④ 크림 → 바로 바뀜', bc[0] == 'dx-book p-cream zp zt' and bc[1] == '' and bc[2] != bg0[2] and W("Book.view.body.pp") == 'cream', bc)
    page.click('.zl-papers [data-p="~"]'); page.wait_for_timeout(400)
    pk = W("(() => { const p = document.querySelector('.pick'); return p ? [p.querySelector('.pk-h b').textContent, p.querySelector('.pk-h span').textContent, !!p.querySelector('.pk-pct')] : null; })()")
    page.fill('.pick .pk-hex', '#2F6B4A'); page.wait_for_timeout(150); page.fill('.pick .pk-pct', '30'); page.keyboard.press('Tab'); page.wait_for_timeout(300); pv = W(BOOKC)
    check('④ 직접 고르기 — 사이트의 색상 선택기(종이 색 · 투명도 포함) · 고르는 동안 쪽에 바로 비춰 보임(저장은 아직)', pk == ['종이 색', '투명도 포함', True] and pv[0] == 'dx-book p-own zp zt' and '#2f6b4a' in pv[1] and W("Book.view.body.pp") == 'cream', [pk, pv])
    page.click('.pick .pk-cancel'); page.wait_for_timeout(300); cc = W(BOOKC)
    check('④ 취소 — 고르기 전 그대로(크림)', cc == bc and W("!document.querySelector('.pick') && Book.view.body.pp === 'cream'"), cc)
    page.click('.zl-papers [data-p="~"]'); page.wait_for_timeout(400); page.fill('.pick .pk-hex', '#2F6B4A'); page.wait_for_timeout(150); page.fill('.pick .pk-pct', '30'); page.keyboard.press('Tab'); page.wait_for_timeout(200); page.click('.pick .pk-ok'); page.wait_for_timeout(350)
    ow = W(BOOKC); pp = W("Book.view.body.pp")
    check('④ 적용 — 고른 색이 종이 색으로(투명도만큼 기본 종이가 비침) · 견본 칸에 그 색 · 켜진 표시', pp == '#2f6b4a4d' and ow[0] == 'dx-book p-own zp zt' and ow[1] == 'color-mix(in srgb,#2f6b4a 30.2%,var(--sh0))' and ow[2] not in (bg0[2], bc[2], 'rgb(47, 107, 74)') and W("""(() => { const x = document.querySelector('.zl-papers [data-p="~"]'); return x.classList.contains('on') && x.querySelector('.pp-own').classList.contains('has') && !!x.querySelector('.pp-own').style.getPropertyValue('--c') && !document.querySelector('.zl-papers [data-p=cream]').classList.contains('on'); })()"""), [pp, ow])
    page.click('.zl-papers [data-p="~"]'); page.wait_for_timeout(400); v0 = W("document.querySelector('.pick .pk-hex').value + ' ' + document.querySelector('.pick .pk-pct').value")
    page.fill('.pick .pk-hex', '#F3E9D2'); page.wait_for_timeout(150); page.fill('.pick .pk-pct', '100'); page.keyboard.press('Tab'); page.wait_for_timeout(200); page.click('.pick .pk-ok'); page.wait_for_timeout(350)
    check('④ 다시 열면 고른 색에서 시작 · 불투명한 색은 #rrggbb로', v0 == '#2F6B4A 30%' and W("Book.view.body.pp") == '#f3e9d2' and W(BOOKC)[1] == 'color-mix(in srgb,#f3e9d2 100.0%,var(--sh0))', [v0, W("Book.view.body.pp"), W(BOOKC)])
    # 고르는 중에 창을 닫아도(완료) 비춰 보던 색이 남지 않음
    page.click('.zl-papers [data-p="~"]'); page.wait_for_timeout(400); page.fill('.pick .pk-hex', '#112233'); page.wait_for_timeout(200); mid = W(BOOKC)[1]
    done(page)
    check('④ 고르는 중에 [완료] — 색상 선택기는 닫히고 비춰 보던 색은 걷힘(저장된 색 그대로)', '#112233' in mid and W("!document.querySelector('.pick')") and W(BOOKC)[1] == 'color-mix(in srgb,#f3e9d2 100.0%,var(--sh0))' and W("Book.view.body.pp") == '#f3e9d2', [mid, W(BOOKC)])
    W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); bd = W("(w => window.__body(w))", w)
    edit_off(page); W("Book.close()"); page.wait_for_timeout(350); W("(w) => Book.open(w)", w); page.wait_for_timeout(800); ro = W(BOOKC)
    check('④ 저장 · 다시 펼쳐도 그 종이 색(편집을 켜지 않아도)', bd.get('pp') == '#f3e9d2' and 'pe' not in bd and ro[0] == 'dx-book p-own zp zt' and '#f3e9d2' in ro[1], [bd.get('pp'), ro])
    edit_on(page); page.click('.bk-zpaper'); page.wait_for_timeout(450); page.click('.zl-papers [data-p="plain"]'); page.wait_for_timeout(250); done(page)
    W("(w) => Book.flush(w)", w); page.wait_for_timeout(300)
    check('④ 기본 → 색을 걷음(저장에서도 빠짐)', W(BOOKC) == bg0 and W("Book.view.body.pp === undefined") and 'pp' not in W("(w => window.__body(w))", w), W(BOOKC))
    # 옛 책의 테 · 이상한 값 — 저장소에서 읽을 때 버림
    edit_off(page)
    W("""async (w) => { Book.close(); await Book.flush(w); const b = JSON.parse(JSON.stringify(window.__body(w))); b.pe = 'corner'; b.pp = 'red;background:url(//e.x/a)'; b.at = Date.now() + 5000; window.__fbRemote('bodies', w, b); Book.forget(w); Book.open(w); }""", w); page.wait_for_timeout(1000)
    r1 = W(BOOKC)
    check('④ 옛 책의 테(pe) · 이상한 종이 색 값 — 읽을 때 버리고 그리지 않음', r1 == bg0 and W("Book.view.body.pe === undefined && Book.view.body.pp === undefined") and W("(w => window.__body(w).pe)", w) == 'corner', [r1, W("[Book.view.body.pe || null, Book.view.body.pp || null]")])
    edit_on(page); page.click('.bk-zpaper'); page.wait_for_timeout(450); page.click('.zl-papers [data-p="rose"]'); page.wait_for_timeout(250); done(page); W("(w) => Book.flush(w)", w); page.wait_for_timeout(300); bd2 = W("(w => window.__body(w))", w)
    check('④ 그 책을 다시 저장하면 테는 저장소에서도 빠짐 · 종이 색은 그대로 됨', 'pe' not in bd2 and bd2.get('pp') == 'rose' and W(BOOKC)[0] == 'dx-book p-rose zp zt', [bd2.get('pe'), bd2.get('pp'), W(BOOKC)[0]])
    W("""async (w) => { Book.close(); await Book.flush(w); const b = JSON.parse(JSON.stringify(window.__body(w))); b.pp = '#AbCdEf80'; b.at = Date.now() + 9000; window.__fbRemote('bodies', w, b); Book.forget(w); Book.open(w); }""", w); page.wait_for_timeout(1000)
    check('④ 다른 기기에서 고른 색(#rrggbbaa)도 읽어 그림', W(BOOKC)[0] == 'dx-book p-own zp zt' and W(BOOKC)[1] == 'color-mix(in srgb,#AbCdEf 50.2%,var(--sh0))', W(BOOKC))

    # ---------- 좁은 화면 ----------
    edit_on(page); page.set_viewport_size({'width': 420, 'height': 820}); page.wait_for_timeout(500)
    nb = W("(() => { const b = document.querySelector('.bk-zbar'); return [[...b.querySelectorAll('button')].every(x => x.offsetParent), getComputedStyle(b.querySelector('.sp')).display, document.documentElement.scrollWidth <= innerWidth + 1]; })()")
    check('좁은 화면 — 편집 띠의 단추 다섯이 다 보이고 옆으로 넘치지 않음', nb == [True, 'none', True], nb)
    page.click('.bk-zpaper'); page.wait_for_timeout(450)
    check('좁은 화면 — 쪽 꾸미기 창이 화면 안에', W("(() => { const r = [...document.querySelectorAll('.backdrop .dlg')].pop().getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; })()"))
    done(page); page.set_viewport_size({'width': 1456, 'height': 900}); page.wait_for_timeout(300)
    W("Book.close()"); page.wait_for_timeout(300)
    check('저장소가 거절한 쓰기 없음(배열 안의 배열 — 진짜 저장소는 받지 않음)', not W("window.__fbNested || null"), W("window.__fbNested || null"))
    check('콘솔 오류 없음', not errs, errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
