# 영상함 그림 도구(dev/fig) — v9.5 보고 그림. 쓰는 법(cd dev/fig): python3 rep95.py → /tmp/vbox-fig/out/v9.5 그림 N - ….png
#   1 인풋존 탭   2 인풋존 ＋ 위젯   3 인풋존 문서(원고 자리)   4 위젯 라벨 꼬리표   5 위젯 라벨 붙이기(우클릭 › 라벨…)   6 찾기에서 #라벨
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep92.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep91 · rep90 도구 + drag · mid · labels
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.5 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
MENU_R = "(() => { const m = document.querySelector('body > .menu'); const b = m.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()"
ITEM_R = "(t => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(t)).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 900}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('input')"); page.wait_for_timeout(900); W(HIDE)
    W("(() => { const p = M.pages()[0]; Store.write('pages', p.id, Object.assign({}, p, { name: '재혼 황후 1부' })); })()"); page.wait_for_timeout(300)
    z = W("Canvas.curZone().id")

    # 1 인풋존 탭(빈 작업대)
    page.mouse.move(700, 700); page.wait_for_timeout(200)
    tb = R(W, '#tabsx .ttab[data-t="input"]'); toc = R(W, '#toc .tpage, .vb-toc .on, [data-page]') if W("!!document.querySelector('#toc .tpage')") else R(W, '#psegs'); sv = R(W, '#stview'); ad = R(W, '#wbadd')
    shot(page, W, '1 - 인풋존 탭', [0, 0, 1400, 330],
         [(1, tb[0] + 8, tb[3] + 12), (2, R(W, '#psegs')[0] + 40, R(W, '#psegs')[3] + 12), (3, sv[0] + 30, sv[3] + 12), (4, ad[0] - 14, mid(ad)[1])],
         ['<b>인풋존</b> — 위 띠 넷째 탭. 만화 · 드라마 · 소설 · 영화를 모아 왜 좋은지 적는 곳(처음 열면 ‘인풋 › 첫 인풋’ — 이름은 바꿔 써요)',
          '<b>소분류 하나 = 보고 있는 작품(또는 주제) 하나</b> — 차례 · 탭 · 구역은 이야기존과 같아요',
          '<b>[작업대 | 화 보드 | 문서]</b> — 이야기존 틀 그대로, 원고 자리만 <b>문서</b>(화마다 분석을 적는 본문)',
          '<b>＋ 위젯</b> — 맨 위가 장면 묶음(그림 2)'])

    # 2 ＋ 위젯 메뉴
    page.click('#wbadd'); page.wait_for_timeout(400)
    mr = W(MENU_R); s1 = W(ITEM_R, '장면 묶음'); s2 = W(ITEM_R, '조각글'); s3 = W(ITEM_R, '무드보드')
    shot(page, W, '2 - 인풋존 위젯', [mr[0] - 60, mr[1] - 20, mr[2] + 260, mr[3] + 20],
         [(1, s1[2] + 14, mid(s1)[1]), (2, s2[2] + 14, mid(s2)[1]), (3, s3[2] + 14, mid(s3)[1])],
         ['<b>장면 묶음</b> — 인풋존에서는 맨 위. 만화 · 장면 캡처 · PDF를 원본 그대로, 장마다 메모 · 라벨',
          '<b>조각글</b> — 떠오른 것을 메모로. 화의 문서에 넣을 수 있어요(이야기존의 원고에 넣기와 같은 길)',
          '<b>그 밖</b> — 무드보드 · 키워드 보관함 · 체크리스트 · 퀘스트 · 메모 보드 · 링크 · 그림 · 파일 · 문서 · 그룹 — 이야기존과 같아요'])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # 3 문서 화면(원고 자리)
    tid = W("Canvas.curTab(Canvas.curPage()).id")
    W(f"Story.setHwa('{tid}', true)"); page.wait_for_timeout(500); W(HIDE)
    W("Story.setView('ms')"); page.wait_for_timeout(900); W(HIDE); page.mouse.move(5, 5)
    sv = R(W, '#stview button[data-sv="ms"]'); cp = R(W, '.hwms .hwms-copy'); hd = R(W, '.hwms-hd, .hwms .hwms-head, .hwms > div') if W("!!document.querySelector('.hwms-hd')") else R(W, '.hwms .hwms-copy')
    paper = W("(() => { const p = document.querySelector('.hwms .ms-sheet, .hwms .hwms-sheet, .hwms [class*=sheet]'); const b = (p || document.querySelector('.hwms')).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()")
    side = W("(() => { const p = document.querySelector('.sd-col, #st-inner .sd-col, .side-col'); if (!p) return null; const b = p.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()")
    marks = [(1, sv[0] - 4, sv[3] + 12), (2, mid(cp)[0], cp[3] + 14), (3, paper[0] + 30, paper[1] + 26)]
    legend = ['<b>[문서]</b> — 원고 자리. 탭을 ‘문서 탭’으로 켜면(탭 우클릭 › 문서 탭으로) 구역 하나가 한 화예요',
              '<b>문서 복사</b> — 지금 화 · 그 탭 전부를 한 번에 복사(이야기존의 원고 복사와 같음)',
              '<b>화마다 문서 한 장</b> — 그 화(그 작품의 1화 · 2화 …)를 보고 왜 좋은지, 무엇을 가져올지 적어요. 글자 수 · 목표 선도 그대로']
    if side: marks.append((4, side[0] - 18, side[1] + 18)); legend.append('<b>곁</b> — 문서 옆에 장면 묶음 · 조각글 · 무드보드를 두고 보며 써요')
    shot(page, W, '3 - 인풋존 문서', [120, 50, 1400, 640], marks, legend)
    W("Story.setView('desk')"); page.wait_for_timeout(700); W(HIDE)

    # 4 위젯 꼬리표
    W("Labels.seed(); Labels.addPack('flutter'); Labels.addPack('arc')"); page.wait_for_timeout(200)
    W("(z) => Canvas.placeScrap({ links: ['https://example.com/romance-review', 'https://example.org/scene-note'], text: '', yt: [], files: [], uploads: [], dirs: 0 }, z, { x: 40, y: 330 })", z); page.wait_for_timeout(900)
    sid = W("Shots.create(Canvas.curZone().id, { x: 380, y: 40 }, { name: '재혼 황후 1부 — 첫 만남 장면' })"); page.wait_for_timeout(700); page.keyboard.press('Escape'); page.wait_for_timeout(400)
    W(MAKE, [PAGE_SRC, 6]); W("(wid) => Shots.addFiles(wid, window.__files)", sid); wait_up(page, W); W(HIDE)
    W("(z) => Canvas.addText(z, 40, 40)", z); page.wait_for_timeout(500); W("document.activeElement && document.activeElement.blur()"); page.keyboard.press('Escape'); page.wait_for_timeout(250); page.keyboard.press('Escape'); page.wait_for_timeout(250)
    pid = W("Object.values(S.items).find(w => w.kind === 'text' && !w.ms && w.zone === Canvas.curZone().id).id")
    W("(id) => { const w = S.items[id]; Store.write('items', id, Object.assign({}, w, { x: 40, y: 40, w: 300, h: 250, body: '황제가 손수건을 건네는 장면 — 말보다 손이 먼저. 내 2화 재회 장면에 이 순서를 가져오기.' })); }", pid); page.wait_for_timeout(400)
    links = W("Object.values(S.items).filter(w => w.kind === 'link').map(w => w.id)"); print('links', len(links))
    W("(id) => { const w = S.items[id]; Store.write('items', id, Object.assign({}, w, { x: 40, y: 330, h: 150, w: 300, title: '리뷰 — 재혼 황후 1부 첫 만남', memo: '손수건 장면이 왜 설레는지 — 말보다 손이 먼저' })); }", links[0]); page.wait_for_timeout(300)
    W("(id) => { const w = S.items[id]; Store.write('items', id, Object.assign({}, w, { x: 40, y: 510, w: 300, title: '장면 메모 — 질투와 보호' })); }", links[1]); page.wait_for_timeout(300)
    for wid, names in [(pid, ['거리 좁히기', '첫 만남']), (sid, ['첫 만남', '관계성', '눈맞춤', '반전 다정']), (links[0], ['관계성', '오해']), (links[1], ['질투', '보호'])]:
        W("([id, names]) => names.forEach(n => Labels.setW(id, Labels.all().find(l => l.n === n).id, true))", [wid, names])
    W(HIDE); page.mouse.click(1200, 760); page.wait_for_timeout(700); W(HIDE)
    t1 = R(W, f'.wbw[data-wb="{sid}"] > .wlb'); t2 = R(W, f'.wbw[data-wb="{links[1]}"] > .wlb'); t3 = R(W, f'.wbw[data-wb="{pid}"] > .wlb')
    bx = W("(ids) => { let a = [1e9, 1e9, -1e9, -1e9]; ids.forEach(id => { const r = document.querySelector(`.wbw[data-wb=\"${id}\"]`).getBoundingClientRect(); a = [Math.min(a[0], r.left), Math.min(a[1], r.top), Math.max(a[2], r.right), Math.max(a[3], r.bottom)]; }); return a; }", [pid, sid] + links)
    shot(page, W, '4 - 위젯 라벨 꼬리표', [bx[0] - 40, bx[1] - 40, bx[2] + 40, bx[3] + 30],
         [(1, t1[0] - 14, mid(t1)[1]), (2, t2[2] + 14, mid(t2)[1]), (3, t3[0] - 14, mid(t3)[1])],
         ['<b>꼬리표</b> — 위젯 왼쪽 아래. 라벨 둘까지 이름 + 나머지 수(마우스를 올리면 전부 · 뜻까지)',
          '<b>한 줄짜리 위젯</b> — 오른쪽에 꼬리표 그림 + 수만(키우면 이름이 보여요)',
          '<b>누르면</b> — 그 위젯의 라벨 고르는 창(그림 5). 장면 묶음의 장에 쓰던 라벨 · 즐겨찾기 · 묶음 그대로'])

    # 5 우클릭 › 라벨… → 고르는 창(메뉴 · 범례가 잘리지 않게 키 큰 창)
    page.set_viewport_size({'width': 1400, 'height': 1300}); page.wait_for_timeout(500)
    hr = R(W, f'.wbw[data-wb="{links[0]}"] .wbw-h')
    W(f"(() => {{ const h = document.querySelector('.wbw[data-wb=\"{links[0]}\"] .wbw-h'); h.dispatchEvent(new MouseEvent('contextmenu', {{ bubbles: true, clientX: {int(hr[0]) + 60}, clientY: {int(hr[1]) + 10} }})); }})()"); page.wait_for_timeout(450)
    it = W(ITEM_R, '라벨…'); mr = W(MENU_R)
    shot(page, W, '5 - 위젯 라벨 붙이기', [max(0, mr[0] - 340), mr[1] - 20, mr[2] + 280, mr[3] + 20],
         [(1, it[2] + 14, mid(it)[1])],
         ['<b>우클릭 › 라벨…</b> — 영상 · 링크 · 그림 · 파일 · 문서 · 조각글 · 장면 묶음 · 타래에. 오른쪽 작은 글 = 붙어 있는 라벨(첫 이름 외 n) · 누르면 고르는 창(누른 자리 옆)'])
    menu_pick(page, '라벨…'); page.wait_for_timeout(400); W("document.querySelector('.lbp input') && document.querySelector('.lbp input').blur()")
    lp = R(W, '.lbp'); on1 = W("(() => { const r = document.querySelector('.lbp .lbr.on'); const b = r.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()")
    shot(page, W, '5b - 위젯 라벨 고르는 창', [max(0, lp[0] - 40), lp[1] - 30, lp[2] + 460, lp[3] + 20],
         [(1, on1[2] + 16, mid(on1)[1])],
         ['<b>고르는 창</b> — 장면 묶음에서 쓰던 그 창 그대로(즐겨찾기가 위 · 갈래별 · 찾기 · 새 이름 Enter). 체크된 것이 이 위젯에 붙은 라벨 · 붙이고 떼기는 Ctrl+Z로 되돌려요'])
    page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # 6 찾기 #라벨
    W("Find.open()"); page.wait_for_timeout(500); page.keyboard.type('#관계성'); page.wait_for_timeout(700)
    dl = R(W, '.dlg'); rows = W("[...document.querySelectorAll('.drow')].slice(0, 2).map(r => { const b = r.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })")
    shot(page, W, '6 - 찾기에서 라벨', [dl[0] - 24, dl[1] - 24, dl[2] + 24, dl[3] + 24],
         [(1, rows[0][0] - 14, mid(rows[0])[1])] + ([(2, rows[1][0] - 14, mid(rows[1])[1])] if len(rows) > 1 else []),
         ['<b>장면 묶음</b> — 찾기(Ctrl+F)에 #라벨을 치면 그 라벨이 붙은 것이 모여요. 장면 묶음은 묶음에 붙인 라벨 · 안의 장에 붙인 라벨 둘 다로',
          '<b>링크 · 그림 · 문서 · 조각글도</b> — 어느 존 · 어느 소분류든(누르면 그 자리로 가서 반짝)'])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    b.close()
