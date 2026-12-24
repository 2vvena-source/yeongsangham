# v8.7 시험 — 작가 12/18 21:22 ‘곁줄 왜 아래가 잘리는지 · 곁줄 줄대로 화면 길어지게 하든지, 확실하게 원고 사이즈에 맞게 줄이든지(처음엔 화면 크기) 해서
#                              스크롤 바닥에 닿으면 멈추게 · 위젯 끝까지 스크롤 내렸을 때 화면도 더 내려가 버림’
#   ① 처음엔 화면 크기 — 짧은 원고는 화면이 굴러가지 않음 · 곁 칸은 막대 아래 ~ 화면 바닥에 꼭 맞음
#   ② 곁 칸 위에서 굴리면 곁 칸만 — 끝에 닿으면 멈춤(원고 화면은 그대로 · 곁 칸도 제자리)
#   ③ 더 있는 쪽 끝만 흐림(.sf-s 위 · .sf-e 아래) — 다 보이면 흐림 없음
#   ④ 긴 원고 — 곁 칸 위에서 굴려도 원고는 그대로 · 종이 위에서 굴리면 원고가 굴러가고 곁 칸은 막대 아래에 붙어 있음
#   ⑤ 원고 끝까지 굴려도 곁 칸은 제자리(밀려 올라가지 않음) · 화면은 원고 끝에서 멈춤(마지막 종이 아래 40px)
#   ⑥ 지금 화 — 굴리면 막대에 닿은 화 · 끝까지 굴리면 마지막 화 · 칩 · 화 머리 · 그 화의 글을 누르면 그 화(120px 넘게 굴리기 전까지) · 쓰는 동안은 쓰는 화
#   ⑦ 바깥 모양 — ‘작품 내내’ 묶음도 끝에서 멈춤 · 제자리 ⑧ 이 화만 — 화면은 종이 끝에서 멈춤 ⑨ 서랍 — 끝에서 멈춤 · 흐리지 않음 · 콘솔 오류 없음
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__), 'v82.py'), encoding='utf-8').read().split("with sync_playwright() as pw:")[0])

# 곁 칸을 길게(퀘스트 아홉 · 체크리스트 — 작품 내내) · 원고 본문(long = 화마다 60문단 · 0 = 두 줄 · tail = 1화만 길고 2화 · 3화는 두 줄)
MORE = r"""(mode) => { const now = Date.now(), Z = Object.values(S.zones).find(z => z.name === '떠오른 것');
  const long = Array.from({ length: 60 }, (_, i) => `${i + 1}번째 문단. 연회장의 음악이 멎었다. 세레나는 고개를 들지 않았다. 그가 다가오는 소리만 들었다.`).join('\n'), two = '첫 줄.\n둘째 줄.';
  tx(null, put => {
    put('items', 'QS', { kind: 'quest', zone: Z.id, x: 24, y: 300, w: 336, h: 420, z: 5, hidden: false, name: '이번 주 퀘스트', pin: 1, pages: [{ id: 'p1', name: '', groups: [], qs: Array.from({ length: 9 }, (_, i) => ({ id: 'q' + i, t: `퀘스트 ${i + 1} — 장면 쓰기`, lv: i + 1, b: '개요 한 줄' })) }], createdAt: now + 6 });
    put('items', 'CK', { kind: 'chk', zone: Z.id, x: 380, y: 300, w: 300, h: 420, z: 6, hidden: false, name: '퇴고 점검', pin: 1, pages: [{ id: 'p1', name: '', rows: [] }], createdAt: now + 7 });
    if (mode === 'tail') { put('zones', 'Z3', { tab: 'T1', name: '첫 아침', order: 3072, createdAt: now }); put('items', 'C1', { kind: 'text', zone: 'Z3', x: 24, y: 40, w: 300, h: 180, z: 1, hidden: false, name: '식탁의 침묵', body: '은 식기 소리만', ho: 1024, createdAt: now + 9 }); }
    (mode === 'tail' ? ['Z1', 'Z2', 'Z3'] : ['Z1', 'Z2']).forEach((z, i) => put('items', 'MS' + i, { kind: 'text', zone: z, x: 24, y: 400, w: 300, h: 180, z: 9, hidden: false, name: '', body: mode === 'long' || (mode === 'tail' && !i) ? long : two, ms: 1, ho: 512, createdAt: now + 10 + i }));
  }, { quiet: true }); App.render(); }"""
G = r"""() => { const cv = document.getElementById('st-canvas'), q = cv.getBoundingClientRect(), bar = document.querySelector('#st-inner .hwms-bar').getBoundingClientRect();
  const a = document.querySelector('#st-inner .sd-col') || document.querySelector('#st-inner .sd-pinsin'), r = a ? a.getBoundingClientRect() : null, ps = [...document.querySelectorAll('#st-inner .hwms-paper')], lp = ps.length ? ps[ps.length - 1].getBoundingClientRect() : null;
  return { cvTop: Math.round(cv.scrollTop), cvMax: Math.round(cv.scrollHeight - cv.clientHeight), cvB: Math.round(q.bottom), barB: Math.round(bar.bottom),
    col: r ? [Math.round(r.top), Math.round(r.bottom)] : null, st: a ? Math.round(a.scrollTop) : null, max: a ? Math.round(a.scrollHeight - a.clientHeight) : null,
    ob: a ? getComputedStyle(a).overscrollBehaviorY : null, fade: a ? [a.classList.contains('sf-s'), a.classList.contains('sf-e')] : null, paperB: lp ? Math.round(lp.bottom) : null }; }"""
WHERE = "(() => { const a = document.querySelector('#st-inner .sd-col .sd-where'); return a ? a.textContent : null; })()"
CHIP = "(() => { const c = document.querySelector('.hwms-chip.on'); return c ? c.dataset.hz : null; })()"

def boot(pw, w, h, mode, side='col'):
    b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page(); errs = []
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000); page.goto(URL); page.wait_for_timeout(1800)
    W(SEED); page.wait_for_timeout(700); W(HIDE)
    if side != 'col': W(f"(() => {{ UI.side = '{side}'; saveUI(); }})()")
    page.click('#stview [data-sv="ms"]'); page.wait_for_timeout(900)
    W(MORE, mode); page.wait_for_timeout(900); W(HIDE)
    return b, page, W, errs
def over(page, W, sel, dy=200):   # 그 위에 마우스를 올림
    r = W(f"(() => {{ const q = document.querySelector({sel!r}).getBoundingClientRect(); return [q.left + q.width / 2, q.top + {dy}]; }})()"); page.mouse.move(r[0], r[1])
def wheel(page, n, d=240):
    for _ in range(n): page.mouse.wheel(0, d); page.wait_for_timeout(70)
    page.wait_for_timeout(450)

with sync_playwright() as pw:
    _serve()
    # ── 짧은 원고(두 줄씩) ──
    b, page, W, errs = boot(pw, 1400, 900, 0)
    check('판 표시 = 지금 판(v8.7 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [int(x) for x in 'v8.7'[1:].split('.')])
    g = W(G)
    check('① 처음엔 화면 크기 — 짧은 원고는 화면이 굴러가지 않음', g['cvMax'] <= 1, g)
    check('① 곁 칸은 막대 아래 ~ 화면 바닥 사이에 꼭 맞음(바닥에서 14px 안쪽)', g['col'][0] >= g['barB'] and g['cvB'] - 14 <= g['col'][1] <= g['cvB'], g)
    check('② 곁 칸 = 끝에서 멈추는 굴림 칸(overscroll-behavior: contain) · 넘치는 만큼 굴림', g['ob'] == 'contain' and g['max'] > 300, g)
    check('③ 맨 위 — 아래에 더 있음(아래 끝만 흐림)', g['fade'] == [False, True], g)
    over(page, W, '#st-inner .sd-col'); wheel(page, 2)
    g1 = W(G)
    check('③ 가운데 — 위 · 아래 둘 다 흐림', 0 < g1['st'] < g1['max'] and g1['fade'] == [True, True], g1)
    wheel(page, 14); g2 = W(G)
    check('② 곁 칸 위에서 굴리면 곁 칸만 끝까지 · 화면은 그대로 · 곁 칸도 제자리', g2['st'] == g2['max'] and g2['cvTop'] == 0 and g2['col'] == g['col'], [g, g2])
    check('③ 맨 아래 — 위 끝만 흐림', g2['fade'] == [True, False], g2)
    wheel(page, 8); g3 = W(G)
    check('② 끝에 닿은 뒤 더 굴려도 멈춰 있음(화면이 따라 내려가지 않음)', g3['st'] == g3['max'] and g3['cvTop'] == 0 and g3['col'] == g['col'], g3)
    last = W("(() => { const a = document.querySelector('#st-inner .sd-col'), c = [...a.querySelectorAll('.sd-w')].pop().getBoundingClientRect(), q = a.getBoundingClientRect(); return [Math.round(c.bottom), Math.round(q.bottom)]; })()")
    check('② 맨 아래 위젯이 끝까지 보임(잘리지 않음)', last[0] <= last[1], last)
    # 지금 화 — 굴러가지 않는 원고에서는 눌러서
    W("document.querySelector('#st-inner .sd-col').scrollTop = 0"); page.wait_for_timeout(200)
    check('⑥ 처음 = 1화', W(WHERE) == '1화 · 파혼과 제안' and W(CHIP) == 'Z1', [W(WHERE), W(CHIP)])
    page.click('.hwms-chip[data-hz="Z2"]'); page.wait_for_timeout(500)
    check('⑥ 칩으로 2화 → 곁도 2화(굴러가지 않아도)', W(WHERE) == '2화 · 대공저의 밤' and W(CHIP) == 'Z2' and W(G)['cvTop'] == 0, [W(WHERE), W(CHIP)])
    page.click('.hwms-hwa[data-hz="Z1"] .hwms-h'); page.wait_for_timeout(400)
    check('⑥ 1화 머리를 누르면 1화', W(WHERE) == '1화 · 파혼과 제안' and W(CHIP) == 'Z1')
    page.click('.hwms-hwa[data-hz="Z2"] .hwms-pc'); page.wait_for_timeout(700)
    check('⑥ 2화의 글을 누르면 2화(쓰는 화가 지금 화) · 그 자리에서 바로 고침', W(WHERE) == '2화 · 대공저의 밤' and W(CHIP) == 'Z2' and W("!!document.querySelector('.hwms-hwa[data-hz=\"Z2\"] .hwms-pc.editing')"), [W(WHERE), W(CHIP)])
    page.keyboard.type('셋째 줄'); page.wait_for_timeout(500)
    check('⑥ 쓰는 동안에도 2화 그대로', W(WHERE) == '2화 · 대공저의 밤' and W("Canvas.curZone().id") == 'Z2')
    page.mouse.click(180, 860); page.wait_for_timeout(700)
    # 다 보이면 흐림 없음
    W("tx(null, put => { ['QS', 'CK', 'MB'].forEach(id => put('items', id, Object.assign({}, S.items[id], { hidden: true }))); }, { quiet: true })"); page.wait_for_timeout(700)
    g4 = W(G)
    check('③ 곁이 다 보이면 흐림 없음 · 굴릴 것도 없음', g4['max'] <= 1 and g4['fade'] == [False, False], g4)
    check('짧은 원고 — 콘솔 오류 없음', not errs, errs[:3]); b.close()

    # ── 긴 원고(화마다 60문단) ──
    b, page, W, errs = boot(pw, 1400, 900, 'long')
    g = W(G)
    check('④ 긴 원고는 원고만큼 굴러감', g['cvMax'] > 3000, g)
    over(page, W, '#st-inner .sd-col'); wheel(page, 24); g1 = W(G)
    check('④ 곁 칸 위에서 굴리면 곁 칸만 — 원고는 그대로(스물네 번을 굴려도)', g1['st'] == g1['max'] and g1['cvTop'] == 0, g1)
    over(page, W, '#st-inner .hwms-paper', 300); wheel(page, 4); g2 = W(G)
    check('④ 종이 위에서 굴리면 원고가 굴러가고 · 곁 칸은 막대 아래 12px에 붙어 따라옴', g2['cvTop'] > 600 and abs(g2['col'][0] - (g2['barB'] + 12)) <= 1 and g2['col'][1] <= g2['cvB'], g2)
    check('⑥ 1화를 읽는 동안은 1화', W(WHERE) == '1화 · 파혼과 제안')
    W("(() => { const cv = document.getElementById('st-canvas'), s = document.querySelector('.hwms-hwa[data-hz=\"Z2\"]'), bar = document.querySelector('.hwms-bar'); cv.scrollTop += s.getBoundingClientRect().top - bar.getBoundingClientRect().bottom - 20; })()"); page.wait_for_timeout(600)
    check('⑥ 굴려서 2화 머리가 막대에 닿으면 곁도 2화', W(WHERE) == '2화 · 대공저의 밤' and W(CHIP) == 'Z2', [W(WHERE), W(CHIP)])
    W("document.getElementById('st-canvas').scrollTop = 400"); page.wait_for_timeout(600)
    check('⑥ 위로 굴리면 다시 1화', W(WHERE) == '1화 · 파혼과 제안' and W(CHIP) == 'Z1')
    page.click('.hwms-chip[data-hz="Z2"]'); page.wait_for_timeout(600); g3 = W(G)
    hd = W("Math.round(document.querySelector('.hwms-hwa[data-hz=\"Z2\"]').getBoundingClientRect().top - document.querySelector('.hwms-bar').getBoundingClientRect().bottom)")
    check('⑥ 칩 = 그 화 자리로 굴러감(화 머리가 막대 바로 아래) · 곁도 2화', W(WHERE) == '2화 · 대공저의 밤' and 0 <= hd <= 20, [W(WHERE), hd])
    W("document.getElementById('st-canvas').scrollTop -= 300"); page.wait_for_timeout(600)
    check('⑥ 칩으로 간 뒤 위로 굴려 1화가 맨 위에 오면 1화(붙들지 않음)', W(WHERE) == '1화 · 파혼과 제안', W(WHERE))
    W("(() => { const cv = document.getElementById('st-canvas'); cv.scrollTop = cv.scrollHeight; })()"); page.wait_for_timeout(700); g4 = W(G)
    check('⑤ 원고 끝까지 굴려도 곁 칸은 제자리(막대 아래 12px · 밀려 올라가지 않음)', g4['cvTop'] == g4['cvMax'] and abs(g4['col'][0] - (g4['barB'] + 12)) <= 1 and g4['cvB'] - 14 <= g4['col'][1] <= g4['cvB'], g4)
    check('⑤ 화면은 원고 끝에서 멈춤 — 마지막 종이 아래 40px(빈 바닥 없음)', 38 <= g4['cvB'] - g4['paperB'] <= 42, g4)
    over(page, W, '#st-inner .sd-col'); W("document.querySelector('#st-inner .sd-col').scrollTop = 0"); wheel(page, 20, -240); g5 = W(G)
    check('② 위로 굴려도 곁 칸만(맨 위에서 멈춤 — 원고는 끝에 그대로)', g5['st'] == 0 and g5['cvTop'] == g5['cvMax'], g5)
    check('긴 원고 — 콘솔 오류 없음', not errs, errs[:3]); b.close()

    # ── 끝자락의 짧은 화(1화만 길고 2화 · 3화는 두 줄) ──
    b, page, W, errs = boot(pw, 1400, 900, 'tail')
    for _ in range(3): W("(() => { const cv = document.getElementById('st-canvas'); cv.scrollTop = cv.scrollHeight; })()"); page.wait_for_timeout(450)   # 종이는 보일 때 그려져 키가 자람 — 끝에 닿을 때까지
    vis = W("['Z2', 'Z3'].map(z => { const r = document.querySelector(`.hwms-hwa[data-hz=\"${z}\"]`).getBoundingClientRect(), q = document.getElementById('st-canvas').getBoundingClientRect(), bar = document.querySelector('.hwms-bar').getBoundingClientRect(); return r.top > bar.bottom + 60 && r.bottom < q.bottom; })")
    check('⑥ 끝까지 굴리면 마지막 화(3화 — 막대까지 못 올라와도) · 2화 · 3화가 한 화면에', W(WHERE) == '3화 · 첫 아침' and vis == [True, True], [W(WHERE), vis])
    page.click('.hwms-chip[data-hz="Z2"]'); page.wait_for_timeout(600)
    check('⑥ 끝자락의 2화를 칩으로 고르면 2화(끝까지 굴려 있어도)', W(WHERE) == '2화 · 대공저의 밤' and W(CHIP) == 'Z2', [W(WHERE), W(CHIP)])
    W("document.getElementById('st-canvas').scrollTop -= 80"); page.wait_for_timeout(600)
    check('⑥ 조금 굴려도 그대로 2화(120px 안쪽)', W(WHERE) == '2화 · 대공저의 밤', W(WHERE))
    page.click('.hwms-hwa[data-hz="Z3"] .hwms-h'); page.wait_for_timeout(500)
    check('⑥ 3화 머리를 누르면 3화', W(WHERE) == '3화 · 첫 아침' and W(CHIP) == 'Z3')
    W("document.getElementById('st-canvas').scrollTop -= 1500"); page.wait_for_timeout(700)
    check('⑥ 멀리 굴려 고른 화가 화면에서 벗어나면 굴린 자리의 화(1화)', W(WHERE) == '1화 · 파혼과 제안' and W(CHIP) == 'Z1', [W(WHERE), W(CHIP)])
    W("(() => { const cv = document.getElementById('st-canvas'); cv.scrollTop = cv.scrollHeight; })()"); page.wait_for_timeout(700)
    check('⑥ 다시 끝까지 = 마지막 화', W(WHERE) == '3화 · 첫 아침')
    page.click('.hwms-hwa[data-hz="Z2"] .hwms-pc'); page.wait_for_timeout(700)
    check('⑥ 끝자락 2화의 글을 누르면 2화(끝까지 굴려 있어도)', W(WHERE) == '2화 · 대공저의 밤' and W(CHIP) == 'Z2' and W("Docs.textLive && S.items[Docs.textLive].zone") == 'Z2', [W(WHERE), W(CHIP)])
    h0 = W("document.getElementById('st-canvas').scrollHeight")
    for i in range(9): page.keyboard.type(f'{i}번째 줄을 이어 씁니다.'); page.keyboard.press('Enter')
    page.wait_for_timeout(500)
    for _ in range(2): W("(() => { const cv = document.getElementById('st-canvas'); cv.scrollTop = cv.scrollHeight; })()"); page.wait_for_timeout(400)
    h1 = W("document.getElementById('st-canvas').scrollHeight")
    check('⑥ 쓰는 동안은 쓰는 화 — 글이 늘어 화면이 200px 넘게 따라 내려가도 2화(마지막 화로 넘어가지 않음)', h1 - h0 > 200 and W(WHERE) == '2화 · 대공저의 밤' and W(CHIP) == 'Z2', [h1 - h0, W(WHERE), W(CHIP)])
    page.mouse.click(180, 860); page.wait_for_timeout(700)
    check('⑥ 다 쓴 뒤에도 굴리기 전까지는 2화', W("!Docs.textLive") and W(WHERE) == '2화 · 대공저의 밤', [W("Docs.textLive"), W(WHERE)])
    W("document.getElementById('st-canvas').scrollTop -= 900"); page.wait_for_timeout(600)
    check('⑥ 굴려 옮기면 굴린 자리의 화(1화)', W(WHERE) == '1화 · 파혼과 제안', W(WHERE))
    for _ in range(2): W("(() => { const cv = document.getElementById('st-canvas'); cv.scrollTop = cv.scrollHeight; })()"); page.wait_for_timeout(400)
    # ⑧ 이 화만
    page.click('.hwms-one [data-one="1"]'); page.wait_for_timeout(900)
    W("(() => { const cv = document.getElementById('st-canvas'); cv.scrollTop = cv.scrollHeight; })()"); page.wait_for_timeout(500); g = W(G)
    check('⑧ 이 화만 — 짧은 화 한 장은 굴러가지 않음 · 곁 칸 제자리', g['cvMax'] <= 1 and g['col'][1] <= g['cvB'], g)
    page.click('.hwms-nav [data-go]'); page.wait_for_timeout(900)
    cur = W("Canvas.curZone().id")
    page.click('.hwms-one [data-one="0"]'); page.wait_for_timeout(900)
    check('⑧ ‘전부’로 돌아오면 보던 화가 지금 화', W(CHIP) == cur and W(WHERE).startswith({'Z1': '1화', 'Z2': '2화', 'Z3': '3화'}[cur]), [cur, W(CHIP), W(WHERE)])
    check('끝자락 — 콘솔 오류 없음', not errs, errs[:3]); b.close()

    # ── ⑦ 바깥 모양(넓은 창) ──
    b, page, W, errs = boot(pw, 1500, 700, 'long', 'free')
    fr = W("[document.querySelector('#st-inner .hwms').classList.contains('sdm-free'), !!document.querySelector('#st-inner .sd-pinsin')]")
    g = W(G)
    check('⑦ 바깥 모양 — ‘작품 내내’ 묶음 = 끝에서 멈추는 굴림 칸 · 넘치면 아래 끝 흐림', fr == [True, True] and g['ob'] == 'contain' and g['max'] > 100 and g['fade'] == [False, True], [fr, g])
    over(page, W, '#st-inner .sd-pinsin', 120); wheel(page, 16); g1 = W(G)
    check('⑦ 묶음 위에서 굴리면 묶음만 · 원고는 그대로', g1['st'] == g1['max'] and g1['cvTop'] == 0 and g1['fade'] == [True, False], g1)
    W("(() => { const cv = document.getElementById('st-canvas'); cv.scrollTop = cv.scrollHeight; })()"); page.wait_for_timeout(700); g2 = W(G)
    check('⑦ 원고 끝까지 굴려도 묶음은 제자리(막대 아래 12px)', abs(g2['col'][0] - (g2['barB'] + 12)) <= 1 and g2['col'][1] <= g2['cvB'], g2)
    check('바깥 모양 — 콘솔 오류 없음', not errs, errs[:3]); b.close()

    # ── ⑨ 좁은 창 = 서랍 ──
    b, page, W, errs = boot(pw, 900, 700, 'long')
    page.click('.hwms-bar .sd-btn'); page.wait_for_timeout(500)
    g = W(G); dr = W("document.querySelector('#st-inner .hwms').classList.contains('sdm-drawer') && document.querySelector('#st-inner .hwms').classList.contains('sd-open')")
    check('⑨ 서랍 — 끝에서 멈추는 굴림 칸 · 제 바탕이 있어 흐리지 않음', dr and g['ob'] == 'contain' and g['max'] > 100 and g['fade'] == [False, False], [dr, g])
    over(page, W, '#st-inner .sd-col', 300); wheel(page, 20); g1 = W(G)
    check('⑨ 서랍을 끝까지 굴려도 뒤의 원고는 그대로', g1['st'] == g1['max'] and g1['cvTop'] == 0, g1)
    check('서랍 — 콘솔 오류 없음', not errs, errs[:3]); b.close()
print('ALL PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
