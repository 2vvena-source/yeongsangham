# 영상함 그림 도구(dev/fig) — v8.4 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep84.py → /tmp/vbox-fig/out/v8.4 그림 N - ….png
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test'))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test', 'v82.py'), encoding='utf-8').read().split("with sync_playwright() as pw:")[0])
from harness import paste
OUT = '/tmp/vbox-fig/out'; os.makedirs(OUT, exist_ok=True)
OV = """([marks, legend, region]) => { let L = document.getElementById('fig-ov'); if (L) L.remove(); L = document.createElement('div'); L.id = 'fig-ov'; L.style.cssText = 'position:fixed;inset:0;z-index:99999;pointer-events:none';
  for (const [n, x, y] of marks) { const c = document.createElement('span'); c.textContent = n; c.style.cssText = `position:fixed;left:${x - 12}px;top:${y - 12}px;width:24px;height:24px;border-radius:50%;background:#D94F3D;color:#fff;font:700 13px/24px var(--font-body);text-align:center;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.25)`; L.appendChild(c); }
  const g = document.createElement('div'); g.id = 'fig-lg'; g.style.cssText = `position:fixed;left:${region[0]}px;top:${region[3]}px;width:${region[2] - region[0]}px;padding:10px 14px 12px;background:#FBFAF7;border-top:1px solid #DDD7CC;font:500 12.5px/1.5 var(--font-body);color:#242321;display:flex;flex-direction:column;gap:4px;box-sizing:border-box`;
  g.innerHTML = legend.map((t, i) => `<div style="display:flex;gap:8px"><b style="flex:none;width:19px;height:19px;border-radius:50%;background:#D94F3D;color:#fff;font:700 11px/19px var(--font-body);text-align:center;margin-top:1px">${i + 1}</b><span>${t}</span></div>`).join(''); L.appendChild(g);
  document.body.appendChild(L); return g.offsetHeight; }"""
def R(W, sel):
    return W(f"(() => {{ const e = document.querySelector({sel!r}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }})()")
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v8.4 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
NOTIP = "document.getElementById('vb-tip') && (document.getElementById('vb-tip').style.display = 'none')"
QSEED = r"""(id) => { const w = S.items[id]; const nw = jcopy(w); const t = new Date(); const f = d => { const x = new Date(t.getFullYear(), t.getMonth(), t.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; };
  nw.pages = [{ id: 'p1', name: '', groups: [{ id: 'g1', name: '1부 — 계약' }], qs: [
   { id: 'q1', t: '3화까지 고백 장면 쓰기', m: 1, lv: 7, due: f(3), b: '테라스에서 카일이 처음으로 이름을 부르는 장면. 감정선은 절제.', r: '좋아하는 케이크', p: '주말 하루 자유 시간 반납', star: 1 },
   { id: 'q2', t: '1화 퇴고', lv: 2, due: f(-1) },
   { id: 'q5', t: '표지 문구 세 개 뽑기', due: f(9) },
   { id: 'q4', t: '대공저 지도 그리기', m: 1, lv: 11, g: 'g1', due: f(0) },
   { id: 'q3', t: '조연 이름 정하기', lv: 1, g: 'g1', d: 1, da: f(0) } ] }];
  nw.w = 360; nw.h = 610; tx(null, put => put('items', id, nw), { quiet: true }); }"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1400}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()   # 1400 높이 — 범례가 잘리지 않게
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    W("() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important}'; document.head.appendChild(s); }")

    # 1 레이어 창 고정
    paste(page, 'https://youtu.be/dQw4w9WgXcQ\nhttps://youtu.be/kJQP7kiw5Fk\nhttps://youtu.be/aBcDeFgHiJk'); page.wait_for_timeout(1500); W(HIDE)
    W("() => { const p = Canvas.curPage(); const now = Date.now(); tx(null, put => { put('tabs', 'TB2', { page: p.id, name: '다시 볼 것', order: 9000, createdAt: now }); put('zones', 'ZB2', { tab: 'TB2', name: '기본', order: 1024, createdAt: now }); put('tabs', 'TB3', { page: p.id, name: '작법 참고', order: 9500, createdAt: now }); put('zones', 'ZB3', { tab: 'TB3', name: '기본', order: 1024, createdAt: now }); put('items', 'IX1', { kind: 'text', zone: 'ZB2', x: 24, y: 40, w: 300, h: 180, z: 1, name: '다시 볼 장면', body: '2:14 — 손을 놓는 장면', createdAt: now }); }, { quiet: true }); App.render(); }"); page.wait_for_timeout(500)
    W("Layers.open(true)"); page.wait_for_timeout(400); page.click('#wbl .pin'); page.wait_for_timeout(700); W(HIDE)
    page.mouse.move(700, 880); page.wait_for_timeout(200)
    pin = R(W, '#wbl .pin'); fold = R(W, '#wbl .fold'); dk = R(W, '#wbl'); cs = R(W, '#cstage')
    reg = [dk[0] - 560, cs[1] - 50, cs[2] + 8, cs[1] + 470]
    shot(page, W, '1 - 레이어 창 고정', reg, [(1, (pin[0] + pin[2]) / 2, pin[3] + 18), (2, dk[0] - 1, cs[1] + 300), (3, (fold[0] + fold[2]) / 2 + 4, fold[3] + 18)],
         ['핀 = 오른쪽에 고정(원래 작가 앱 레이어 창의 그 단추) — 다시 누르면 떠 있는 창으로', '판이 기둥만큼 비켜 줘요 — 레이어 창이 위젯을 가리지 않음 · 상자를 열면 상자 왼쪽에 붙음', '고정한 채 접으면 아이콘만 남는 좁은 기둥 · 이 기기에 기억(폰은 늘 떠 있는 창)'])
    page.click('#wbl .pin'); page.wait_for_timeout(400); W("Layers.open(false)"); page.wait_for_timeout(300); W(HIDE)

    # 2 차례 탭 팝업
    PID = W("Canvas.curPage().id")
    page.click(f'#toc [data-page="{PID}"]'); page.wait_for_timeout(600); hh = R(W, '.vb-tocpop .tp-h'); page.mouse.move(hh[0] + 40, (hh[1] + hh[3]) / 2); page.wait_for_timeout(200)   # 팝업 위에 — 마우스가 떠나면 닫히니
    tl = R(W, f'#toc [data-page="{PID}"]'); pp = R(W, '.vb-tocpop'); on = R(W, '.vb-tocpop .tp-r.on'); r3 = R(W, '.vb-tocpop .tp-r[data-pt="TB3"]')
    reg = [0, tl[1] - 60, pp[2] + 260, pp[3] + 40]
    shot(page, W, '2 - 차례 탭 팝업', reg, [(1, tl[0] + 8, tl[1] + 4), (2, on[2] + 14, (on[1] + on[3]) / 2), (3, r3[2] + 14, (r3[1] + r3[3]) / 2)],
         ['왼쪽 차례의 소분류를 누르면 — 그 소분류로 가면서 옆에 탭 팝업(미리보기 칸은 안 열림)', '탭마다 작은 그림 · 이름 · 위젯 수 — 지금 보는 탭은 먹 테', '누르면 그 탭으로 · 닫힘 = 같은 소분류 다시 · 바깥 · Esc · 마우스가 떠나고 잠깐 뒤'])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # 이야기존 씨앗
    W(SEED); page.wait_for_timeout(800); W(HIDE)
    page.click('#stview [data-sv="desk"]'); page.wait_for_timeout(700)
    W("() => { UI.tab = M.tabsOf(Canvas.curPage().id)[0].id; saveUI(); App.render(); }"); page.wait_for_timeout(500)
    W("() => { const w = S.items.CB, nw = jcopy(w); nw.x = 1400; tx(null, put => put('items', 'CB', nw), { quiet: true }); }"); page.wait_for_timeout(300)

    # 3 무드보드 칸 이름
    MB = '#st-inner .wbw[data-wb="MB"]'; mb = R(W, MB)
    t1 = R(W, MB + ' .mb-t[data-t="t1"]'); page.mouse.move((t1[0] + t1[2]) / 2, (t1[1] + t1[3]) / 2); page.wait_for_timeout(500); W(NOTIP)
    others = W(f"[...document.querySelectorAll({MB!r} + ' .mb-t:not([data-t=\"t1\"])')].map(e => {{ const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }})")
    o = others[0] if others else t1
    em = W(f"(() => {{ const e = document.querySelector({MB!r} + ' .mb-t[data-t=\"t1\"] > em'); if (!e) return null; const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }})()") or [t1[0], t1[3] - 24, t1[0] + 60, t1[3] - 8]   # 글자 끝 바로 옆에
    shot(page, W, '3 - 무드보드 칸 이름', [mb[0] - 50, mb[1] - 16, mb[2] + 50, mb[3] + 12], [(1, em[2] + 18, (em[1] + em[3]) / 2), (2, (o[0] + o[2]) / 2, o[1] - 2)],
         ['마우스를 올린 칸에만 이름이 떠요', '평소엔 색 · 그림만 — 고른 칸은 이름이 보여요'])
    page.mouse.move(5, 880)

    # 4 키워드 보관함 — 심플
    KW = W("() => Story.attach('kw', Canvas.curZone().id)"); page.wait_for_timeout(600)
    W("(id) => { Kw.addTags(id, '첫눈, 겨울 망토, 은 펜, 새벽 두 시, 서재 불빛, 계약 1년, 울지 않더군'); }", KW); page.wait_for_timeout(500)
    W("(id) => { const w = S.items[id], nw = jcopy(w); const t = nw.pages[0].tags; t[2].d = 1; t[4].n = '2화 — 새벽 두 시, 촛불 하나'; t[6].s = 3; nw.x = 700; nw.y = 40; nw.look = 'plain'; tx(null, put => put('items', id, nw), { quiet: true }); }", KW); page.wait_for_timeout(600); W(HIDE)
    K = f'#st-inner .wbw[data-wb="{KW}"]'; page.mouse.click(1300, 860); page.wait_for_timeout(300); page.mouse.move(5, 880)
    c = R(W, K); t0 = R(W, K + ' .kv-t:nth-child(1)'); dn = R(W, K + ' .kv-t.done'); big = R(W, K + ' .kv-t.s3')
    shot(page, W, '4 - 키워드 보관함 심플', [c[0] - 50, c[1] - 16, c[2] + 50, c[3] + 12], [(1, t0[0] - 18, t0[1] + 2), (2, dn[2] + 14, dn[1] + 2), (3, big[2] + 16, (big[1] + big[3]) / 2)],
         ['심플 = 사이트 칩 모양 — 둥근 알약 · 옅은 색 · 앞에 색 점', '씀 = 초록 ✓ + 줄 · 배열 · 끌기 · 두 번 고치기는 그대로', '‘크게’는 제목 글꼴 · 위젯 메뉴 › 모양에서 언제든 바꿔요'])

    # 5 위젯 메뉴
    hd = R(W, K + ' .wbw-h'); W(f"() => {{ Canvas.widgetMenu({KW!r}, {int(hd[2]) - 30}, {int(hd[1]) + 20}); }}"); page.wait_for_timeout(500)
    m = R(W, 'body > .menu'); pill = R(W, 'body > .menu .vb-mpill')
    hrs = W("[...document.querySelectorAll('body > .menu hr')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })")
    rn = W("(() => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith('이름 바꾸기')); const r = b.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()")
    lay = W("(() => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith('모양')); const r = b.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()")
    cl = W("(() => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith('닫기')); const r = b.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()")
    shot(page, W, '5 - 키워드 보관함 메뉴', [m[0] - 250, m[1] - 16, m[2] + 70, m[3] + 14], [(1, m[2] + 24, (pill[1] + pill[3]) / 2), (2, m[2] + 24, rn[1] - 20), (3, m[2] + 24, (lay[1] + lay[3]) / 2), (4, m[2] + 24, (cl[1] + cl[3]) / 2)],
         ['맨 위 눈에 띄는 알약 = 키워드 더하기(아래 칸에 바로 커서)', '잘라내기 · 복사 · 이름 바꾸기 — 한 묶음', '구분선 아래 새 묶음 — 배열 · <b>모양(종이 꼬리표 · 심플)</b> · 페이지 …', '닫기 위 구분선은 그대로 · 무드보드 · 메모 보드 · 체크리스트 · 퀘스트도 같게'])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    W(f"() => {{ const w = S.items[{KW!r}], nw = jcopy(w); nw.x = 1500; tx(null, put => put('items', {KW!r}, nw), {{ quiet: true }}); }}"); page.wait_for_timeout(300)

    # 6 체크리스트
    CK = W("() => Story.attach('chk', Canvas.curZone().id)"); page.wait_for_timeout(700)
    W("(id) => { const w = S.items[id], nw = jcopy(w); nw.x = 700; nw.y = 40; nw.h = 330; tx(null, put => put('items', id, nw), { quiet: true }); }", CK); page.wait_for_timeout(400)
    C = f'#st-inner .wbw[data-wb="{CK}"]'
    page.click(C + ' .ck-nin'); page.keyboard.type('고백 장면 — 테라스', delay=4); page.keyboard.press('Enter'); page.keyboard.press('Tab'); page.keyboard.type('대사 다듬기', delay=4); page.keyboard.press('Enter'); page.keyboard.type('장갑 묘사', delay=4); page.keyboard.press('Enter')
    page.keyboard.press('Shift+Tab'); page.keyboard.type('1화 퇴고', delay=4); page.keyboard.press('Enter'); page.wait_for_timeout(300)
    W(f"(id) => {{ const w = S.items[id], nw = jcopy(w); nw.pages[0].items[3].d = 1; tx(null, put => put('items', id, nw), {{ quiet: true }}); }}", CK); page.wait_for_timeout(300)
    page.click(C + ' .ck-nin'); page.keyboard.type('표지 문구', delay=4); page.wait_for_timeout(300); W(NOTIP)
    c = R(W, C); nw_ = R(W, C + ' .ck-new'); l1 = R(W, C + ' .ck-i:nth-child(2) .ck-box'); t2 = R(W, C + ' .ck-i:nth-child(1) .ck-t')
    shot(page, W, '6 - 체크리스트', [c[0] - 56, c[1] - 16, c[2] + 56, c[3] + 12], [(1, nw_[0] - 22, (nw_[1] + nw_[3]) / 2), (2, l1[0] - 30, (l1[1] + l1[3]) / 2), (3, t2[2] - 70, t2[1] - 2)],
         ['맨 아래 새 줄 칸 — 쓰고 Enter = 한 줄 · 칸이 남아 이어서 쭉(붙이자마자 여기에 커서)', '쓰는 중 Tab = 들여쓴 줄 · Shift+Tab = 다시 바깥', '글을 누르면 누른 그 자리에서 고쳐요 · 끌기 · 체크 · 눈은 그대로'])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    W(f"() => {{ const w = S.items[{CK!r}], nw = jcopy(w); nw.x = 1500; tx(null, put => put('items', {CK!r}, nw), {{ quiet: true }}); }}"); page.wait_for_timeout(300)

    # 7 퀘스트
    QS = W("() => Story.attach('quest', Canvas.curZone().id)"); page.wait_for_timeout(600)
    W(QSEED, QS); page.wait_for_timeout(300)
    W(f"() => {{ const w = S.items[{QS!r}], nw = jcopy(w); nw.x = 700; nw.y = 40; tx(null, put => put('items', {QS!r}, nw), {{ quiet: true }}); }}"); page.wait_for_timeout(500); W(HIDE)
    Q = f'#st-inner .wbw[data-wb="{QS}"]'
    page.click(Q + ' .qs-q[data-q="q1"] .qs-t'); page.wait_for_timeout(500); page.mouse.move(5, 880); page.wait_for_timeout(200); W(NOTIP)
    c = R(W, Q); tb = R(W, Q + ' .qs-flt'); ic1 = R(W, Q + ' .qs-q[data-q="q1"] .qs-ic'); du = R(W, Q + ' .qs-q[data-q="q1"] .qs-due'); sr = R(W, Q + ' .qs-q[data-q="q1"] .qs-star'); kv = R(W, Q + ' .qs-q[data-q="q1"] .qs-kv'); dn = R(W, Q + ' .qs-q[data-q="q1"] .qs-done'); gh = R(W, Q + ' .qs-gh'); d3 = R(W, Q + ' .qs-q[data-q="q3"] .qs-ic')
    shot(page, W, '7 - 퀘스트', [c[0] - 56, c[1] - 16, c[2] + 56, c[3] + 12], [(1, tb[0] - 24, (tb[1] + tb[3]) / 2), (2, ic1[0] - 24, (ic1[1] + ic1[3]) / 2), (3, du[0] - 2, du[1] - 16), (4, sr[2] + 18, (sr[1] + sr[3]) / 2), (5, kv[0] - 26, kv[1] + 14), (6, dn[0] - 26, (dn[1] + dn[3]) / 2), (7, gh[0] - 24, (gh[1] + gh[3]) / 2), (8, d3[0] - 24, (d3[1] + d3[3]) / 2)],
         ['보기 — 전부 · 진행 중 · 완료(수)', '메인은 진한 아이콘 + 굵은 제목 · 서브는 옅게(아이콘은 위젯 메뉴에서)', 'Lv 칩 · 기한 D-3 — 오늘은 파랑 · 지나면 빨강(날짜로도 볼 수 있어요)', '★ = 그 그룹 맨 위로(마우스를 올리면 보여요)', '줄을 누르면 그 자리에서 펼침 — 내용 · 보상 · 실패 시', '[완료] · [고치기] — 완료하면 알림에 보상 · [완료 취소]로 언제든 되돌림', '그룹 = 띠 · 누르면 접기 · ＋ ⋯는 마우스를 올리면', '완료한 것 = 초록 ✓ · 제목에 줄 · 완료한 날(도장 없음)'])
    page.click(Q + ' .qs-q[data-q="q1"] .qs-t'); page.wait_for_timeout(300)

    # 8 퀘스트 창
    page.click(Q + ' .qs-add'); page.wait_for_timeout(500)
    page.fill('#f-t', '2화 엔딩 훅 다시 쓰기'); page.click('.qs-dlg .chips-f[role="radiogroup"] button[data-v="1"]')
    for _ in range(5): page.click('.qs-lvb[data-d="1"]')
    page.click('#f-due'); page.wait_for_timeout(400); page.mouse.move(5, 880)
    d = R(W, '.dlg.qs-dlg'); ty = R(W, '.qs-dlg .chips-f'); lv = R(W, '.qs-lvf'); due = R(W, '#f-due'); pk = R(W, '.vb-whp'); gc = R(W, '#f-g ~ .chips-f')
    reg = [d[0] - 40, d[1] - 16, max(d[2], pk[2]) + 50, max(d[3], pk[3]) + 16]
    shot(page, W, '8 - 퀘스트 창', reg, [(1, ty[0] - 20, ty[1] - 8), (2, lv[0] - 20, lv[1] - 8), (3, due[0] - 20, (due[1] + due[3]) / 2), (4, pk[2] + 20, pk[1] + 30), (5, gc[0] - 20, (gc[1] + gc[3]) / 2)],
         ['종류 — 메인 · 서브(그 아이콘 그대로)', '난이도 — − n + (칸을 눌러 바로 써도 · ↑↓도 · 0이면 숨김)', '기한 — 누르면 작은 달력(브라우저 날짜 칸 대신)', '‘언제 볼지’와 같은 달력 — 오늘 · 내일 · 다음 주 · 주말 · 날짜 · 기한 없애기', '그룹 — 칩으로 바로(그룹이 있을 때)'])
    page.keyboard.press('Escape'); page.wait_for_timeout(200); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    b.close()
