# v9.8.1 시험 — v9.8 검수 반영(작가 12/23 20:12)
#   ① ‘왜 좋았나’ — [이어진 장면] → [이 장]으로 바꾼 뒤에도 접힘 · [펼쳐 보기] · 접힌 채 굴리기(숨은 채 높이를 재서 석 줄로 잘리던 것)
#   ② 한눈에의 흐린 장 — 흑백이 아니라 색이 살짝 남음
#   ③ 페이지 띠 ‘마우스를 올릴 때만’ — 페이지가 있는 위젯 다섯 가지 모두(체크리스트 · 키워드 보관함 · 무드보드 · 퀘스트 · 메모 보드)
#   ④ 사전 · 돌아보기로 돌아가기 — 묶음 창 윗줄 [← 사전] · 판 위 알약 · 그 표제어 · 그 장면 그대로 · 돌아보기는 뽑아 둔 장 그대로 · 새로 열면 잊음 · 폰 폭의 윗줄
#   ⑤ 돌아보기 빈 화면의 오른쪽 글
#   ⑥ 창 크기 견본 — 안내의 단추 · 견본 소분류와 위젯 일곱 · 띠의 알약 아홉(창마다 가장자리 손잡이 여덟) · ✓ · 닫기 · 떠났다 오면 다시 · 치우면 보던 곳으로 · 되돌리기 · 주소 ?sample=win · 좁은 화면
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__), 'v90.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
MK = lambda pre, n, hue: f"async (a) => {{ const fs = []; for (let i = 1; i <= {n}; i++) fs.push(await window.__mk(`{pre}${{String(i).padStart(2, '0')}}.jpg`, 400, 560, i * {hue})); Shots.addFiles(a, fs); }}"
LID = "(n => (Labels.all().find(l => l.n === n) || {}).id)"
LONG = '\n'.join(f'손끝이 닿기 직전에 한 박자 멈추는 것이 이 장면의 전부다. 줄 {i}' for i in range(1, 16))
Y = "(() => { const t = document.querySelector('.sx-y'), b = document.querySelector('.sx-yx'); return { cap: t.classList.contains('cap'), h: Math.round(t.getBoundingClientRect().height), btn: b.hidden ? null : b.textContent.trim(), st: Math.round(t.scrollTop), sh: t.scrollHeight }; })()"
def drag(page, sel, dx, dy):
    r = page.evaluate(f"(() => {{ const r = document.querySelector('{sel}').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }})()")
    page.mouse.move(r[0], r[1]); page.mouse.down(); page.mouse.move(r[0] + dx / 2, r[1] + dy / 2, steps=4); page.mouse.move(r[0] + dx, r[1] + dy, steps=4); page.mouse.up(); page.wait_for_timeout(350)
POS = "document.querySelector('.dx-pos').textContent"
DB = "(() => { const b = document.querySelector('.sx-dback'); return b ? [b.hidden, b.textContent.trim()] : null; })()"
PILL = "(() => { const p = document.querySelector('.dx-ret'); return p ? p.textContent.trim() : null; })()"
CNT = "[Object.keys(S.items).length, Object.keys(S.pages).length, Object.keys(S.cats).length, Object.keys(S.zones).length, Object.keys(S.tabs).length]"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1400, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP)
    check('판 표시 = 지금 판(v9.8.1 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [int(x) for x in 'v9.8.1'[1:].split('.')], W("VERSION"))
    W("Labels.seed()"); page.wait_for_timeout(300)
    ids = {n: W(LID, n) for n in ('관계성', '장면')}

    # ---------- ⑤ 돌아보기 빈 화면 ----------
    W("Dict.open({ mode: 'again' })"); page.wait_for_timeout(600)
    e5 = W("[...document.querySelectorAll('.dx-pg .dx-none')].map(n => n.innerText.replace(/\\s+/g, ' ').trim())")
    check('⑤ 돌아보기 빈 화면 — 오른쪽 글이 돌아보기 것(사전의 ‘라벨을 붙이면 … 사전처럼 모여요’가 아님)', len(e5) == 2 and '돌아볼 장면이 아직 없어요' in e5[1] and '사전처럼' not in e5[1] and '그림과 메모가' in e5[1], e5)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    W("Dict.open({ mode: 'dict' })"); page.wait_for_timeout(600)
    e5b = W("[...document.querySelectorAll('.dx-pg .dx-none')].map(n => n.innerText.replace(/\\s+/g, ' ').trim())")
    check('⑤ 사전 빈 화면의 글은 그대로', len(e5b) == 2 and '사전처럼 모여요' in e5b[1], e5b)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ---------- 자료: 인풋존 묶음(6장 · 1~3쪽은 이어진 장면) ----------
    page.click('#tabsx .ttab[data-t=input]'); page.wait_for_timeout(800); W(HIDE)
    sid = W("Shots.create(Canvas.curZone().id, { x: 420, y: 60 }, { name: '겨울 온실 1권' })"); page.wait_for_timeout(600)
    W(MK('p', 6, 27), sid); wait_up(page, W); W(HIDE); page.wait_for_timeout(400)
    page.keyboard.press('Escape'); page.wait_for_timeout(600)
    W("""async ([ids, wid, LONG]) => { const body = await Shots.load(wid), P = body.pages;
      Object.assign(P[0], { t: '장갑을 건네는 손', y: LONG, lb: [ids['관계성']], im: 5 }); Object.assign(P[1], { t: '이름을 처음 부르는 순간', y: '짧게.', lb: [ids['관계성']], im: 2 }); Object.assign(P[3], { t: '창가의 역광', y: '빛이 먼저 온다.', lb: [ids['장면']] });
      body.runs = [{ id: 'r1', ps: [P[0].id, P[1].id, P[2].id], t: '세 쪽의 흐름', y: LONG, lb: [], at: Date.now() }];
      Labels.bump(ids['관계성'], 2); Labels.bump(ids['장면'], 1); Shots.save(wid); }""", [ids, sid, LONG])
    page.wait_for_timeout(1300)

    # ---------- ① ‘왜 좋았나’ — 이 장 ----------
    W(f"void Shots.open('{sid}')"); page.wait_for_timeout(1200)
    page.click('.sx-rsw [data-mv=run]'); page.wait_for_timeout(400)
    rc = W("(() => { const t = document.querySelector('.sx-rm .sx-rcy'); return t ? [t.classList.contains('cap'), Math.round(t.getBoundingClientRect().height)] : null; })()")
    check('① [이어진 장면] — 흐름의 ‘왜 좋았나’는 짧게 접힘(68)', rc == [True, 68], rc)
    page.click('.sx-rsw [data-mv=page]'); page.wait_for_timeout(400)
    y1 = W(Y)
    check('① [이어진 장면] → [이 장] — 긴 ‘왜 좋았나’가 접힌 높이(190)로 · [펼쳐 보기]가 보임(고치기 전: 석 줄 72에서 잘리고 단추 없음)', y1['cap'] and y1['h'] == 190 and y1['btn'] == '펼쳐 보기' and y1['sh'] > 400, y1)
    r = W("(() => { const r = document.querySelector('.sx-y').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()")
    page.mouse.move(r[0], r[1]); page.mouse.wheel(0, 120); page.wait_for_timeout(300)
    y2 = W(Y)
    check('① 접힌 채로 굴림 — 그 칸 안에서 내려감(띠는 안 보임 · 끝이 흐림)', y2['st'] > 60 and y2['cap'] and W("getComputedStyle(document.querySelector('.sx-y')).scrollbarWidth") == 'none', y2)
    page.click('.sx-yx'); page.wait_for_timeout(300)
    y3 = W(Y)
    check('① [펼쳐 보기] — 다 보임 · 단추는 [접기]', (not y3['cap']) and y3['h'] >= y3['sh'] - 2 and y3['btn'] == '접기', y3)
    page.click('.sx-yx'); page.wait_for_timeout(300)
    check('① [접기] — 다시 190', W(Y)['h'] == 190 and W(Y)['btn'] == '펼쳐 보기')
    page.click('.sx-rsw [data-mv=run]'); page.wait_for_timeout(300); page.click('.sx-rsw [data-mv=page]'); page.wait_for_timeout(400)
    check('① 몇 번을 오가도 그대로', W(Y)['h'] == 190 and W(Y)['btn'] == '펼쳐 보기', W(Y))
    W("document.querySelector('.sx').focus()"); page.keyboard.press('ArrowRight'); page.wait_for_timeout(400)
    if W("Shots.view.mv") != 'page': page.click('.sx-rsw [data-mv=page]'); page.wait_for_timeout(300)
    y4 = W(Y)
    check('① 짧은 글인 장 — 접을 것이 없으니 단추도 없음', y4['btn'] is None and not y4['cap'], y4)
    page.keyboard.press('ArrowLeft'); page.wait_for_timeout(400)

    # ---------- ② 한눈에의 흐린 장 ----------
    if W("document.querySelector('.sx-wt').hidden"): page.click('.sx-wtt'); page.wait_for_timeout(400)
    page.click('.sx-view [data-v=grid]'); page.wait_for_timeout(500)
    page.click('.sx-gbs button[data-i="5"]'); page.wait_for_timeout(400)
    dm = W("(() => { const c = document.querySelector('.sx-gc.dimx .im img'); return c ? [getComputedStyle(c).filter, document.querySelectorAll('.sx-gc.dimx').length, getComputedStyle(document.querySelector('.sx-gc.dimx')).opacity] : null; })()")
    check('② 5단계만 강조 — 나머지 다섯 장은 흐리되 색이 남음(saturate .55 — 흑백 grayscale이 아님)', dm is not None and dm[0] == 'saturate(0.55)' and 'grayscale' not in dm[0] and dm[1] == 5, dm)
    page.click('.sx-gball'); page.wait_for_timeout(200)
    page.click('.sx-view [data-v=flip]'); page.wait_for_timeout(300); page.click('.sx-wtt'); page.wait_for_timeout(300)
    page.keyboard.press('Escape'); page.wait_for_timeout(700)
    check('묶음 창 닫힘', W("!Shots.view"))

    # ---------- ④ 사전으로 돌아가기 ----------
    W(f"Dict.open({{ mode: 'dict', label: '{ids['관계성']}' }})"); page.wait_for_timeout(700)
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(300)
    check('④ 사전 — ‘관계성 ② / ②’에서', W(POS) == '관계성 ② / ②', W(POS))
    page.click('.dx-plate'); page.wait_for_timeout(1000)
    st = W("[!!Shots.view, !Dict.view, Shots.view && Shots.view.i, Dict.backLabel()]")
    check('④ 그림을 누르면 묶음의 그 장 — 윗줄 맨 앞에 [← 사전]', st == [True, True, 1, '사전'] and W(DB) == [False, '사전'] and W("document.querySelector('.sx-top').firstElementChild.classList.contains('sx-dback')"), [st, W(DB)])
    page.click('.sx-dback'); page.wait_for_timeout(900)
    check('④ [← 사전] — 묶음이 닫히고 사전이 보던 표제어 · 그 장면(②)으로', W("[!Shots.view, !!Dict.view, Dict.view && Dict.view.mode]") == [True, True, 'dict'] and W(POS) == '관계성 ② / ②' and W("document.querySelector('.dx-ol button.on').dataset.i") == '1', W(POS))
    check('④ 돌아오면 돌아갈 자리는 비움(알약 없음)', W("Dict.backLabel()") == '' and W(PILL) is None)
    page.click('.dx-plate'); page.wait_for_timeout(900); page.keyboard.press('Escape'); page.wait_for_timeout(700)
    check('④ 묶음 창을 그냥 닫으면 — 판 아래에 알약 [← 사전으로 돌아가기 ×]', W("!Shots.view") and W(PILL) == '사전으로 돌아가기', W(PILL))
    pz = W("(() => { const p = document.querySelector('.dx-ret'), r = p.getBoundingClientRect(); return [Math.abs(r.left + r.width / 2 - innerWidth / 2) < 2, r.bottom < innerHeight - 40, +getComputedStyle(p).zIndex < 70]; })()")
    check('④ 알약 — 가운데 · 알림(아래 28)과 안 겹치는 높이 · 창이 뜨면 그 아래', pz == [True, True, True], pz)
    W(f"void Shots.open('{sid}')"); page.wait_for_timeout(1000)
    check('④ 돌아갈 자리가 있는 동안은 다른 길로 연 묶음에도 [← 사전]', W(DB) == [False, '사전'])
    page.keyboard.press('Escape'); page.wait_for_timeout(700)
    page.click('.dx-retb'); page.wait_for_timeout(900)
    check('④ 알약을 누르면 — 사전의 그 자리 · 알약은 사라짐', W("!!Dict.view") and W(POS) == '관계성 ② / ②' and W(PILL) is None, W(POS))
    page.click('.dx-plate'); page.wait_for_timeout(900); page.keyboard.press('Escape'); page.wait_for_timeout(700)
    page.click('.dx-retx'); page.wait_for_timeout(300)
    check('④ 알약의 × — 돌아갈 자리를 잊음', W(PILL) is None and W("Dict.backLabel()") == '')
    W(f"void Shots.open('{sid}')"); page.wait_for_timeout(1000)
    check('④ 잊은 뒤에는 묶음 창에 [← 사전]이 없음', W(DB) == [True, '사전'], W(DB)); page.keyboard.press('Escape'); page.wait_for_timeout(700)
    # 표제어를 넘겨 다른 낱말에서 떠났다 오기
    W(f"Dict.open({{ mode: 'dict', label: '{ids['장면']}' }})"); page.wait_for_timeout(700)
    check('④ 다른 표제어 ‘장면’에서', W(POS).startswith('장면 ①'), W(POS))
    page.click('.dx-go'); page.wait_for_timeout(1000)
    check('④ [묶음에서 열기]로 떠나도 같음 — 그 장(4번째) · [← 사전]', W("Shots.view && Shots.view.i") == 3 and W(DB) == [False, '사전'])
    page.click('.sx-dback'); page.wait_for_timeout(900)
    check('④ 돌아오면 ‘장면’ 그대로(첫 표제어로 돌아가지 않음)', W(POS).startswith('장면 ①') and W("document.querySelector('.dx-h1').value || document.querySelector('.dx-h1').textContent") == '장면', W(POS))
    # 차례에서 새로 열면 잊음
    page.click('.dx-plate'); page.wait_for_timeout(900); page.keyboard.press('Escape'); page.wait_for_timeout(700)
    check('④ (다시 떠남 — 알약)', W(PILL) == '사전으로 돌아가기')
    page.click('#toc [data-dict=dict]'); page.wait_for_timeout(800)
    check('④ 차례에서 사전을 새로 열면 — 첫 표제어부터 · 알약은 사라짐', W(POS).startswith('관계성 ①') and W(PILL) is None and W("Dict.backLabel()") == '', W(POS))
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    # 돌아보기
    W("Dict.open({ mode: 'again' })"); page.wait_for_timeout(700)
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(300)
    a0 = W(POS); s0 = W("Dict.view.sess.map(e => (e.p || e.r || e.w).id).join()"); n0 = W("Dict.view.seen.size")
    check('④ 돌아보기 — 둘째 장에서', a0.startswith('② /'), a0)
    page.click('.dx-plate'); page.wait_for_timeout(900)
    check('④ 돌아보기에서 그림을 누르면 — 묶음 윗줄 [← 돌아보기]', W(DB) == [False, '돌아보기'], W(DB))
    page.click('.sx-dback'); page.wait_for_timeout(900)
    a1 = W("[Dict.view && Dict.view.mode, document.querySelector('.dx-pos').textContent, Dict.view.sess.map(e => (e.p || e.r || e.w).id).join(), Dict.view.seen.size]")
    check('④ [← 돌아보기] — 뽑아 둔 장 · 보던 차례(②) · 본 표시 그대로(새로 뽑지 않음)', a1 == ['again', a0, s0, n0], a1)
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    # 위젯 항목 [그 자리로] · 폰 폭
    page.click('#tabsx .ttab[data-t=main]'); page.wait_for_timeout(700); W(HIDE)
    W(f"""(() => {{ const z = Canvas.curZone(); tx(null, put => put('items', 'wv', {{ kind: 'video', zone: z.id, x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'rofanCCCCC3', kind2: 'video', url: 'https://www.youtube.com/watch?v=rofanCCCCC3', title: '비 오는 날의 고백 장면', channel: '로판 연구', lb: ['{ids['장면']}'], createdAt: Date.now() }}), {{ quiet: true }}); Labels.bump('{ids['장면']}', 1); App.render(); }})()"""); page.wait_for_timeout(500)
    page.click('#tabsx .ttab[data-t=input]'); page.wait_for_timeout(700); W(HIDE)
    W(f"Dict.open({{ mode: 'dict', label: '{ids['장면']}' }})"); page.wait_for_timeout(700)
    page.click('.dx-ol button[data-i="1"]'); page.wait_for_timeout(300)
    page.click('.dx-go'); page.wait_for_timeout(1200)
    check('④ 위젯 항목의 [그 자리로] — 영상함의 그 위젯으로 가고 · 알약이 따라옴', W("[!Dict.view, M.space(), Canvas.V.sel === 'wv']") == [True, 'video', True] and W(PILL) == '사전으로 돌아가기', [W("[M.space(), Canvas.V.sel]"), W(PILL)])
    page.click('.dx-retb'); page.wait_for_timeout(900)
    check('④ 알약 — 사전의 ‘장면’ 둘째 항목(그 위젯)으로', W(POS).startswith('장면 ②'), W(POS))
    page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # ---------- ③ 페이지 띠 — 다섯 위젯 ----------
    page.click('#tabsx .ttab[data-t=input]'); page.wait_for_timeout(700); W(HIDE)
    W("""(() => { const z = Canvas.curZone().id, now = Date.now(), b = (o, x, y, w, h, k) => Object.assign({ zone: z, x, y, w, h, z: 20 + k, hidden: false, createdAt: now }, o);
      tx(null, put => {
        put('items', 'pCK', b({ kind: 'chk', name: '체크', pages: [{ id: 'p1', name: '', items: [{ id: 'r1', t: '하나' }] }, { id: 'p2', name: '', items: [] }] }, 24, 420, 260, 220, 1));
        put('items', 'pKW', b({ kind: 'kw', name: '키워드', pages: [{ id: 'p1', name: '', lay: 'free', tags: [{ id: 'k1', t: '첫 눈' }] }] }, 300, 420, 280, 220, 2));
        put('items', 'pMB', b({ kind: 'mood', name: '무드', cols: 4, pages: [{ id: 'p1', name: '', tiles: [{ id: 't1', k: 'col', c: '#1F2A44', cap: '밤', x: 0, y: 0, w: 2, h: 2 }] }] }, 596, 420, 280, 300, 3));
        put('items', 'pQS', b({ kind: 'quest', name: '퀘스트', pages: [{ id: 'p1', name: '', groups: [], qs: [{ id: 'q0', t: '첫 줄', lv: 1 }] }, { id: 'p2', name: '', groups: [], qs: [] }] }, 892, 420, 300, 260, 4));
        put('items', 'pSN', b({ kind: 'snip', name: '메모 보드', pages: [{ id: 'p1', name: '', rows: [{ id: 's1', t: '한 줄', n: '' }] }, { id: 'p2', name: '', rows: [] }] }, 24, 660, 260, 200, 5));
      }, { quiet: true }); App.render(); })()"""); page.wait_for_timeout(700); W(HIDE)
    KIDS = ['pCK', 'pKW', 'pMB', 'pQS', 'pSN']
    OPS = "(ids => ids.map(id => { const e = document.querySelector(`.wbw[data-wb=${id}] .mb-pgs`); return e && !e.hidden ? getComputedStyle(e).opacity : null; }))"
    page.mouse.move(5, 5); page.wait_for_timeout(300)
    check('③ 페이지 띠가 있는 위젯 = 체크리스트 · 키워드 보관함 · 무드보드 · 퀘스트 · 메모 보드(처음에는 늘 보임)', W(OPS, KIDS) == ['1'] * 5, W(OPS, KIDS))
    W("(() => { UI.tags = 'hover'; saveUI(); App.applyTheme(); })()"); page.mouse.move(5, 5); page.wait_for_timeout(500)
    check('③ ‘마우스를 올릴 때만’ — 다섯 가지 모두 숨음', W("document.documentElement.classList.contains('vb-tagh')") and W(OPS, KIDS) == ['0'] * 5, W(OPS, KIDS))
    seen = []
    for k in KIDS:
        r = W(f"(() => {{ const r = document.querySelector('.wbw[data-wb={k}]').getBoundingClientRect(); return [r.left + 50, r.top + 14, innerHeight]; }})()")
        if r[1] > r[2] - 20:
            W(f"document.querySelector('.wbw[data-wb={k}]').scrollIntoView({{ block: 'center' }})"); page.wait_for_timeout(200)
            r = W(f"(() => {{ const r = document.querySelector('.wbw[data-wb={k}]').getBoundingClientRect(); return [r.left + 50, r.top + 14]; }})()")
        page.mouse.move(r[0], r[1]); page.wait_for_timeout(450); seen.append(W(OPS, KIDS))
    check('③ 마우스를 올린 그 위젯만 띠가 보임(다섯 번 — 차례로)', seen == [['1' if i == j else '0' for j in range(5)] for i in range(5)], seen)
    W("(() => { UI.tags = 'on'; saveUI(); App.applyTheme(); })()"); page.mouse.move(5, 5); page.wait_for_timeout(300)
    W("(() => { tx(null, (put, del) => ['pCK', 'pKW', 'pMB', 'pQS', 'pSN'].forEach(id => del('items', id)), { quiet: true }); App.render(); })()"); page.wait_for_timeout(500)

    # ---------- ⑥ 창 크기 견본 ----------
    pg0 = W("UI.page"); c0 = W(CNT)
    page.click('#gear'); page.wait_for_timeout(250); page.click("body > .menu button:has-text('안내 —')"); page.wait_for_timeout(600)
    gb = W("(() => { const b = document.querySelector('#guide [data-sample]'); return b ? [b.textContent.trim(), b.closest('li').querySelector('b').textContent] : null; })()")
    check('⑥ 안내 ‘창 크기’ 줄에 [견본으로 한 번에 확인]', gb == ['견본으로 한 번에 확인', '창 크기'], gb)
    page.click('#guide [data-sample]'); page.wait_for_timeout(900)
    s1 = W("(() => { const p = Sample.pageOf(); return p && [p.name, M.pageSpace(p), UI.page === p.id, S.cats[p.cat].name, !UI.guide]; })()")
    check('⑥ 누르면 — 보던 존(인풋존)에 ‘견본 › 창 크기 견본’ 소분류를 놓고 그리로 감(안내는 닫힘)', s1 == ['창 크기 견본', 'input', True, '견본', True], s1)
    ws = W("(() => { const p = Sample.pageOf(), z = M.zonesOf(M.tabsOf(p.id)[0].id)[0]; return Object.values(S.items).filter(w => w.zone === z.id).sort((a, b) => a.z - b.z).map(w => w.sk + ':' + w.kind + (w.seed ? '*' : '')); })()")
    check('⑥ 견본 위젯 일곱 — 문서 · 조각글 · 영감 카드 · 퀘스트 · 타래 · 키워드 보관함 · 무드보드', ws == ['doc:doc', 'text:text', 'seed:text*', 'quest:quest', 'tarae:tarae', 'kw:kw', 'mood:mood'], ws)
    fit = W("(() => { const c = document.getElementById('cstage').getBoundingClientRect(); return [...document.querySelectorAll('#st-inner .wbw')].every(w => { const r = w.getBoundingClientRect(); return r.left >= c.left && r.right <= c.right + 1; }); })()")
    check('⑥ 일곱 위젯이 한 화면 폭 안에(1400)', fit)
    bar = W("(() => { const b = document.querySelector('.vb-smp'); return b && [b.previousElementSibling.id, b.nextElementSibling.id, b.querySelector('b').textContent, [...b.querySelectorAll('.vb-smp-c')].map(x => x.textContent.trim()), b.querySelector('.vb-smp-n').textContent, b.querySelector('.vb-smp-rm').textContent.trim(), Math.round(b.getBoundingClientRect().height) < 60]; })()")
    check('⑥ 주소 줄 바로 아래 한 줄 띠 — 창 아홉 가지 · [견본 치우기] · ×', bar == ['libbar', 'stage', '창 크기 견본', ['문서', '글 · 조각글', '영감 카드', '메모 고치기', '퀘스트', '타래', '키워드', '무드보드 칸', '라벨 묶음'], '창 9가지', '견본 치우기', True], bar)
    hb0 = W("Math.round(document.querySelector('.vb-smp').getBoundingClientRect().height)")
    res = {}
    for k, sel in [('doc', '#cstage > .doc.popup'), ('text', '#cstage > .doc.popup'), ('seed', '#cstage > .doc.popup'), ('memo', '.dlg.vb-memod'), ('quest', '.dlg.qs-dlg'), ('tarae', '.dlg.trl-dlg'), ('kw', '.dlg.kv-dlg'), ('mood', '.dlg.mb-dlg'), ('labels', '.dlg.lwdlg')]:
        page.click(f'.vb-smp-c[data-k={k}]'); page.wait_for_timeout(900)
        res[k] = W(f"(() => {{ const d = document.querySelector('{sel}'); return d ? d.querySelectorAll(':scope > .vb-rs').length : -1; }})()")
        if k == 'doc':   # 문서 창 — 오른쪽 가장자리를 끌면 넓어지고, 띠가 창의 가장자리를 가리지 않음
            g = W("(() => { const d = document.querySelector('#cstage > .doc.popup'), r = d.getBoundingClientRect(), s = document.querySelector('.vb-smp').getBoundingClientRect(); return [Math.round(r.width), r.top >= s.bottom]; })()")
            drag(page, '#cstage > .doc.popup > .vb-rs[data-d="e"]', 80, 0)
            w1 = W("Math.round(document.querySelector('#cstage > .doc.popup').getBoundingClientRect().width)")
            check('⑥ 견본의 문서 창 — 띠 아래에서 열리고(가장자리를 안 가림) · 오른쪽 가장자리를 80 끌면 160 넓어져 기억됨', g[1] and w1 == g[0] + 160 and W("UI.win && UI.win.doc && UI.win.doc.w") == w1, [g, w1, W("UI.win || null")])
            W("Docs.close()"); page.wait_for_timeout(500)
            page.click('.vb-smp-c[data-k=doc]'); page.wait_for_timeout(900)
            check('⑥ 닫았다 다시 열어도 그 폭', W("Math.round(document.querySelector('#cstage > .doc.popup').getBoundingClientRect().width)") == w1)
            page.dblclick('#cstage > .doc.popup > .vb-rs[data-d="e"]'); page.wait_for_timeout(400)
            check('⑥ 가장자리를 두 번 누르면 처음 크기', W("Math.round(document.querySelector('#cstage > .doc.popup').getBoundingClientRect().width)") == g[0] and not W("UI.win && UI.win.doc"), W("UI.win || null"))
        if k in ('doc', 'text', 'seed'): W("Docs.close()"); page.wait_for_timeout(500)
        elif k == 'labels': W("(() => { const b = [...document.querySelectorAll('.dlg.lwdlg button')].find(x => /닫기|완료/.test(x.textContent)); if (b) b.click(); })()"); page.wait_for_timeout(400)
        else: page.wait_for_timeout(250); page.keyboard.press('Escape'); page.wait_for_timeout(450)
        if W("document.querySelectorAll('.backdrop:not([hidden])').length"): W("document.querySelectorAll('.backdrop:not([hidden])').forEach(x => x.remove())")
    check('⑥ 알약 아홉 — 누르면 그 창이 바로 열리고, 창마다 가장자리 · 모서리 손잡이 여덟', res == {k: 8 for k in ['doc', 'text', 'seed', 'memo', 'quest', 'tarae', 'kw', 'mood', 'labels']}, res)
    tick = W("[document.querySelector('.vb-smp-n').textContent, document.querySelectorAll('.vb-smp-c.ok').length, Math.round(document.querySelector('.vb-smp').getBoundingClientRect().height)]")
    check('⑥ 열어 본 것은 ✓ · ‘9 / 9 열어 봄’ · 띠 높이는 그대로(줄이 안 흔들림)', tick == ['9 / 9 열어 봄', 9, hb0], [tick, hb0])
    check('⑥ ‘메모 고치기’ 견본은 저장하지 않음(상자가 그대로)', W("Object.keys(S.box).length") == 0, W("Object.keys(S.box).length"))
    page.click('.vb-smp-x'); page.wait_for_timeout(300)
    check('⑥ × — 띠만 닫힘(견본은 남음)', W("[!document.querySelector('.vb-smp'), !!Sample.pageOf()]") == [True, True])
    W("App.render()"); page.wait_for_timeout(300)
    check('⑥ 닫아 둔 동안은 다시 그려도 안 뜸', W("!document.querySelector('.vb-smp')"))
    W(f"App.goPage('{pg0}')"); page.wait_for_timeout(500)
    check('⑥ 다른 소분류에서는 띠가 없음', W("!document.querySelector('.vb-smp')"))
    W("App.goPage(Sample.pageOf().id)"); page.wait_for_timeout(500)
    check('⑥ 견본 소분류에 다시 오면 띠가 다시 뜸(본 표시는 그대로)', W("[!!document.querySelector('.vb-smp'), document.querySelectorAll('.vb-smp-c.ok').length]") == [True, 9])
    W(f"App.goPage('{pg0}')"); page.wait_for_timeout(400)
    page.click('#gear'); page.wait_for_timeout(250); page.click("body > .menu button:has-text('안내 —')"); page.wait_for_timeout(500); page.click('#guide [data-sample]'); page.wait_for_timeout(900)
    check('⑥ 안내의 단추를 다시 눌러도 견본은 한 벌(새로 만들지 않음)', W("Object.values(S.pages).filter(p => p.sample === 'win').length") == 1 and W("!!document.querySelector('.vb-smp')"))
    c1 = W(CNT)
    check('⑥ 견본이 더한 것 = 위젯 7 · 소분류 1 · 대분류 1 · 구역 1 · 탭 1', [c1[i] - c0[i] for i in range(5)] == [7, 1, 1, 1, 1], [c0, c1])
    page.click('.vb-smp-rm'); page.wait_for_timeout(900)
    r4 = W("[!Sample.pageOf(), UI.page, !document.querySelector('.vb-smp'), (document.querySelector('#toast.on') || {}).textContent || '']")
    check('⑥ [견본 치우기] — 소분류 · 위젯 · 대분류가 한 번에 사라지고 보던 소분류로 돌아감 · 알림에 되돌리기', r4[0] and r4[1] == pg0 and r4[2] and '견본을 치웠어요' in r4[3] and W(CNT) == c0, [r4, W(CNT), c0])
    W("[...document.querySelectorAll('#toast.on .tact')].find(b => b.textContent === '되돌리기').click()"); page.wait_for_timeout(900)
    check('⑥ 되돌리기 한 번 — 견본이 통째로 돌아옴(문서 본문도)', W(CNT) == c1 and W("!!Sample.pageOf()") and W("(async () => { const d = Object.values(S.items).find(w => w.sk === 'doc'); const b = await Docs.body(d.id); return !!(b && b.blocks && b.blocks.length === 3); })()"), W(CNT))
    W("Sample.wipe(false)"); page.wait_for_timeout(600)
    check('⑥ 다시 치움 — 처음 수로', W(CNT) == c0, [W(CNT), c0])
    # 위젯을 손으로 지운 뒤 알약 — 다시 한 벌
    page.click('#gear'); page.wait_for_timeout(250); page.click("body > .menu button:has-text('안내 —')"); page.wait_for_timeout(500); page.click('#guide [data-sample]'); page.wait_for_timeout(900)
    W("(() => { const q = Object.values(S.items).find(w => w.sk === 'quest'); tx(null, (put, del) => del('items', q.id), { quiet: true }); App.render(); })()"); page.wait_for_timeout(400)
    page.click('.vb-smp-c[data-k=quest]'); page.wait_for_timeout(900)
    check('⑥ 견본 위젯이 지워져 있으면 — 한 벌을 다시 놓고 알림(창은 한 번 더 눌러서)', W("Object.values(S.pages).filter(p => p.sample === 'win').length") == 1 and W("Object.values(S.items).filter(w => w.sk).length") == 7 and '다시 놓았어요' in (W("(document.querySelector('#toast.on') || {}).textContent") or ''), W("(document.querySelector('#toast.on') || {}).textContent"))
    page.click('.vb-smp-c[data-k=quest]'); page.wait_for_timeout(900)
    check('⑥ 한 번 더 누르면 퀘스트 창', W("!!document.querySelector('.dlg.qs-dlg')")); page.wait_for_timeout(250); page.keyboard.press('Escape'); page.wait_for_timeout(450)
    page.click('.vb-smp-rm'); page.wait_for_timeout(900)
    check('⑥ 치움', W(CNT) == c0, [W(CNT), c0])
    # 주소 ?sample=win
    page.goto(URL + '?sample=win'); page.wait_for_timeout(2600); W(HELP)
    u = W("[location.search.includes('sample'), !!Sample.pageOf(), !!document.querySelector('.vb-smp'), Sample.pageOf() && UI.page === Sample.pageOf().id]")
    check('⑥ 주소 끝 ?sample=win — 함을 읽은 뒤 견본이 바로 열리고 주소에서는 지워짐', u == [False, True, True, True], u)
    page.click('.vb-smp-rm'); page.wait_for_timeout(900)
    check('⑥ 치움(주소로 연 것)', W("!Sample.pageOf()"))
    # 좁은 화면 — 창 크기를 못 바꾸니 견본도 알림만
    page.set_viewport_size({'width': 700, 'height': 900}); page.wait_for_timeout(500)
    W("Sample.open()"); page.wait_for_timeout(500)
    check('⑥ 폭 760 아래 — 견본을 놓지 않고 알림만(‘PC 화면에서’)', W("!Sample.pageOf()") and 'PC 화면에서' in (W("(document.querySelector('#toast.on') || {}).textContent") or ''), W("(document.querySelector('#toast.on') || {}).textContent"))
    # 폰 폭 — 묶음 창 윗줄
    page.set_viewport_size({'width': 390, 'height': 844}); page.wait_for_timeout(600)
    TOP = "(() => { const t = document.querySelector('.sx-top'), x = t.querySelector('.sx-x').getBoundingClientRect(), d = t.querySelector('.sx-dback'); return [t.scrollWidth <= t.clientWidth + 1, x.left >= 0 && x.right <= innerWidth, d.hidden, d.hidden ? 0 : Math.round(d.querySelector('span').getBoundingClientRect().width), d.hidden ? 0 : d.querySelectorAll('.ic').length]; })()"
    W(f"void Shots.open('{sid}')"); page.wait_for_timeout(1000)
    check('④ 폰 폭(390) — 묶음 창 윗줄이 화면 안에 들어오고 × 가 보임(고치기 전: × 가 화면 밖으로 밀림)', W(TOP)[:3] == [True, True, True], W(TOP))
    page.keyboard.press('Escape'); page.wait_for_timeout(600)
    W(f"Dict.open({{ mode: 'dict', label: '{ids['관계성']}' }})"); page.wait_for_timeout(700); page.click('.dx-plate'); page.wait_for_timeout(1000)
    check('④ 폰 폭 — [← 사전]은 그림만(화살표 + 사전 그림) · 그래도 윗줄이 화면 안 · × 보임', W(TOP) == [True, True, False, 0, 2], W(TOP))
    page.click('.sx-dback'); page.wait_for_timeout(900)
    check('④ 폰 폭 — 눌러서 사전으로', W("!!Dict.view && !Shots.view"))
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    page.set_viewport_size({'width': 1400, 'height': 900}); page.wait_for_timeout(400)

    check('콘솔 오류 없음', not errs, errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
