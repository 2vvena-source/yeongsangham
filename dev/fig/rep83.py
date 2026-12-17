# 영상함 그림 도구(dev/fig) — v8.3 보고 그림(진짜 앱 · 가짜 저장소 · 헤드리스). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep83.py → /tmp/vbox-fig/out/v8.3 그림 N - ….png
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test'))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'test', 'v82.py'), encoding='utf-8').read().split("with sync_playwright() as pw:")[0])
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
    page.screenshot(path=os.path.join(OUT, f'v8.3 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
def into(W, sel, off=60):
    W(f"(() => {{ const e = document.querySelector({sel!r}); if (!e) return; const a = e.closest('.sd-col'); if (a) {{ const r = e.getBoundingClientRect(), q = a.getBoundingClientRect(); a.scrollTop += (r.top - q.top) - {off}; }} }})()")
NOTIP = "document.getElementById('vb-tip') && (document.getElementById('vb-tip').style.display = 'none')"
QSEED = r"""(id) => { const w = S.items[id]; const nw = jcopy(w); const t = new Date(); const f = d => { const x = new Date(t.getFullYear(), t.getMonth(), t.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; };
  nw.pages = [{ id: 'p1', name: '', groups: [{ id: 'g1', name: '1부 — 계약' }], qs: [
   { id: 'q1', t: '3화까지 고백 장면 쓰기', m: 1, lv: 7, due: f(3), b: '테라스에서 카일이 처음으로 이름을 부르는 장면. 감정선은 절제.', r: '좋아하는 케이크', p: '주말 하루 자유 시간 반납', star: 1 },
   { id: 'q2', t: '1화 퇴고', lv: 2, due: f(-1) },
   { id: 'q4', t: '대공저 지도 그리기', m: 1, lv: 11, g: 'g1', due: f(0) },
   { id: 'q3', t: '조연 이름 정하기', lv: 1, g: 'g1', d: 1, da: f(0) } ] }];
  tx(null, put => put('items', id, nw), { quiet: true }); }"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 900}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    W(SEED); page.wait_for_timeout(700); W(HIDE)
    W("() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important}'; document.head.appendChild(s); }")
    page.click('#stview [data-sv="ms"]'); page.wait_for_timeout(900)

    # 1 원고 — 파란 배경 없음 · 쓰는 중
    page.click('#st-inner .hwms-blank'); page.wait_for_timeout(1500)
    page.keyboard.type('“울지 않더군.” 테라스의 바람이 차가웠다. 그는 대답 대신 장갑을 벗었다.', delay=8); page.wait_for_timeout(1800)
    pc = R(W, '#st-inner .hwms-hwa[data-hz="Z1"] .hwms-pc'); hh = R(W, '#st-inner .hwms-hwa[data-hz="Z1"] .hwms-h'); ch = R(W, '#st-inner .hwms-hwa[data-hz="Z1"] [data-zst]')
    reg = [pc[0] - 70, hh[1] - 30, pc[2] + 30, pc[3] + 26]
    shot(page, W, '1 - 원고 쓸 때 파란 배경 없음', reg, [(1, pc[2] - 14, pc[3] + 2), (2, hh[0] - 50, hh[1] + 14), (3, ch[0] - 18, (ch[1] + ch[3]) / 2)],
         ['쓰는 동안 종이에 파란 배경 · 왼쪽 줄이 없어요 — 글만', '화 옆 파란 표시는 그대로(지금 화)', '글을 쓰기 시작하니 상태가 저절로 ‘쓰는 중’(한 번만 — 그다음은 직접)'])
    page.mouse.click(200, 640); page.wait_for_timeout(700)

    # 2 상태 메뉴 넷
    W("() => { const s = window.getSelection(); if (s) s.removeAllRanges(); }"); page.mouse.move(5, 880); page.wait_for_timeout(200)
    W("() => { const c = document.querySelector('#st-inner .hwms-hwa[data-hz=\"Z1\"] [data-zst]'); c.click(); }"); page.wait_for_timeout(400)
    mr = R(W, 'body > .menu'); ch = R(W, '#st-inner .hwms-hwa[data-hz="Z1"] [data-zst]')
    reg = [min(ch[0], mr[0]) - 40, ch[1] - 24, max(mr[2], ch[2]) + 220, mr[3] + 16]
    shot(page, W, '2 - 상태 넷', reg, [(1, mr[0] - 16, mr[1] + 50), (2, ch[0] - 16, ch[1] + 9)], ['상태 = 초안 · <b>쓰는 중</b> · 다듬는 중 · 완성 — 칩을 눌러 직접 골라요', '쓰는 중은 파란 칩'])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # 3 색 칸 창
    into(W, '#st-inner .sd-w[data-wb="MB"]', 40); page.wait_for_timeout(200)
    W("() => { Mood.addMenu('MB', 500, 300); }"); page.wait_for_timeout(300)
    page.evaluate("(l) => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(l)); if (b) b.click(); }", '색'); page.wait_for_timeout(600)
    W("(() => { const h = document.querySelector('.dlg .pk-hex'); h.value = '#7A3E5C'; h.dispatchEvent(new Event('input', { bubbles: true })); h.dispatchEvent(new Event('change', { bubbles: true })); })()")
    page.fill('#f-cap', '장미빛 새벽에 처음 이름을 부르던 순간'); page.wait_for_timeout(300)
    d = R(W, '.dlg.mb-dlgc'); sv = R(W, '.dlg .mb-sv'); pre = R(W, '.dlg .mb-pre'); cap = R(W, '#f-cap')
    shot(page, W, '3 - 색 칸 창', [d[0] - 20, d[1] - 20, d[2] + 70, d[3] + 20], [(1, sv[2] + 26, sv[1] + 30), (2, pre[2] + 26, (pre[1] + pre[3]) / 2), (3, cap[2] + 26, (cap[1] + cap[3]) / 2)],
         ['창을 열면 바로 색 고르기(작가 앱 색 고르기와 같은 모양 · 스포이트 · #코드)', '자주 쓰는 색 + 이 보드에서 쓴 색 — 누르면 그 색', '이름도 바로 써요 — 길면 칸에서 잘리고, 마우스를 올리면 말풍선에 풀 네임'])
    page.click('.dlg .ibtn.primary'); page.wait_for_timeout(700)

    # 4 사이트 말풍선
    tid = W("(S.items.MB.pages[0].tiles || []).filter(t => t.k === 'col' && (t.c || '').toLowerCase() === '#7a3e5c').map(t => t.id)[0]")
    sel = f'#st-inner .sd-w[data-wb="MB"] .mb-t[data-t="{tid}"]'
    into(W, '#st-inner .sd-w[data-wb="MB"]', 140); page.wait_for_timeout(200)
    t = R(W, sel); page.mouse.move((t[0] + t[2]) / 2, (t[1] + t[3]) / 2); page.wait_for_timeout(800)
    tip = R(W, '#vb-tip'); card = R(W, '#st-inner .sd-w[data-wb="MB"]')
    reg = [card[0] - 60, min(tip[1], card[1]) - 20, card[2] + 30, card[1] + 240]
    shot(page, W, '4 - 사이트 말풍선', reg, [(1, tip[0] - 16, tip[1] + 12), (2, t[0] - 4, t[3] + 14)],
         ['브라우저 기본 말풍선 대신 사이트 말풍선 — 풀 네임 + 색 코드(색 점)', '이름이 잘린 칸에만 떠요(다 보이면 안 뜸) · 누르거나 굴리면 바로 숨어요'])
    page.mouse.move(5, 880); page.wait_for_timeout(300)

    # 5 띄운 창
    W("() => document.querySelector('#st-inner .sd-w[data-wb=\"MB\"] .sd-pop').click()"); page.wait_for_timeout(800)
    h = R(W, '#sd-flts .sd-w .sd-t'); page.mouse.move(h[0] + 30, (h[1] + h[3]) / 2); page.mouse.down(); page.mouse.move(h[0] - 420, (h[1] + h[3]) / 2 + 40, steps=8); page.wait_for_timeout(300)
    f = R(W, '#sd-flts .sd-w'); rz = R(W, '#sd-flts .flt-rz'); hd = R(W, '#sd-flts .sd-w .sd-h')
    into(W, '#st-inner .sd-w[data-wb="MB"]', 300); page.wait_for_timeout(200); stub = R(W, '#st-inner .sd-w[data-wb="MB"] .sd-aw')
    reg = [f[0] - 34, 110, f[0] - 34 + 870, 880 - 120]
    marks = [(1, hd[0] + 140, hd[1] - 14), (2, rz[0] - 20, rz[3] + 16), (3, f[0] - 20, f[1] + 120)] + ([(4, stub[0] - 16, (stub[1] + stub[3]) / 2)] if stub and stub[1] < reg[3] - 10 else [])
    shot(page, W, '5 - 창으로 띄우기', reg, marks, ['머리를 끌면 옮기기 — 16px 칸에 딱딱 · 화면 가장자리에 달라붙음', '오른쪽 아래 모서리를 끌면 크기(무드보드 칸도 같이 커져요)', '끄는 동안 점 격자가 보여요', '곁에는 ‘창으로 띄워 둠 · 제자리로’만 — × 또는 제자리로 = 곁으로'])
    page.mouse.up(); page.wait_for_timeout(400)
    W("() => document.querySelector('#sd-flts .sd-x').click()"); page.wait_for_timeout(500)

    # 6 키워드 보관함 — 자유
    KW = W("() => Story.attach('kw', 'Z1')"); page.wait_for_timeout(600)
    W("(id) => { Kw.addTags(id, '첫눈, 겨울 망토, 은 펜, 새벽 두 시, 서재 불빛, 계약 1년, 울지 않더군'); }", KW); page.wait_for_timeout(500)
    W("(id) => { const w = S.items[id], nw = jcopy(w); const t = nw.pages[0].tags; t[2].d = 1; t[4].n = '2화 — 새벽 두 시, 촛불 하나'; t[6].s = 3; tx(null, put => put('items', id, nw), { quiet: true }); }", KW); page.wait_for_timeout(500)
    K = f'#st-inner .sd-w[data-wb="{KW}"]'; into(W, K, 30); page.wait_for_timeout(300)
    c = R(W, K); seg = R(W, K + ' .kv-seg'); t0 = R(W, K + ' .kv-t:nth-child(1)'); st = R(W, K + ' .kv-t.done .kv-st'); inp = R(W, K + ' .kv-inp')
    shot(page, W, '6 - 키워드 보관함 자유', [c[0] - 60, c[1] - 16, c[2] + 40, c[3] + 12], [(1, seg[2] + 16, seg[1] - 6), (2, t0[0] - 26, t0[1] + 4), (3, st[2] + 14, st[1] - 6), (4, inp[0] - 34, (inp[1] + inp[3]) / 2)],
         ['배열 — 자유 · 1열 · 2열 · 3열(페이지마다 따로)', '종이 꼬리표 — 끌어서 아무 데나(8px 격자) · 두 번 누르면 키워드 · 메모 · 색 · 크기', '마우스를 올려 ✓ = <b>씀</b>(원고에 쓴 것) — 빨간 도장', '쓰고 Enter — 쉼표로 여러 개 · 왼쪽 점 = 다음 꼬리표 색'])

    # 7 키워드 보관함 — 1열
    W("(id) => Kw.setLay(id, '1')", KW); page.wait_for_timeout(500); into(W, K, 30); page.wait_for_timeout(200)
    c = R(W, K); n5 = R(W, K + ' .kv-t:nth-child(5) .kv-note'); ck = R(W, K + ' .kv-t:nth-child(1) .kv-ck')
    shot(page, W, '7 - 키워드 보관함 1열', [c[0] - 50, c[1] - 16, c[2] + 40, c[3] + 12], [(1, c[0] - 26, (n5[1] + n5[3]) / 2), (2, ck[2] + 16, ck[1] + 6)],
         ['1열 = 꼬리표 + 메모 한 줄 — 써야 할 것 목록으로', '씀 네모가 늘 보여요 — 누르면 빨간 도장 · 끌어서 차례(2 · 3열도)'])

    # 8 체크리스트
    CK = W("() => Story.attach('chk', 'Z1')"); page.wait_for_timeout(500)
    W("(id) => { Chk.addItems(id, Chk.parse('- [x] 1화 퇴고\\n- 고백 장면 — 테라스\\n  - 대사 다듬기\\n  - [x] 장갑 묘사\\n- 표지 문구')); }", CK); page.wait_for_timeout(500)
    C = f'#st-inner .sd-w[data-wb="{CK}"]'; into(W, C, 30); page.wait_for_timeout(300)
    li = R(W, C + ' .ck-i:nth-child(2)'); page.mouse.move(li[0] + 120, (li[1] + li[3]) / 2); page.wait_for_timeout(300)
    c = R(W, C); bx = R(W, C + ' .ck-i:nth-child(1) .ck-box'); bar = R(W, C + ' .ck-bar'); gp = R(W, C + ' .ck-i:nth-child(2) .ck-grip'); eye = R(W, C + ' .ck-hide'); l3 = R(W, C + ' .ck-i:nth-child(3) .ck-box')
    W(NOTIP)
    shot(page, W, '8 - 체크리스트', [c[0] - 56, c[1] - 16, c[2] + 44, c[3] + 12], [(1, bx[0] - 34, (bx[1] + bx[3]) / 2), (2, (bar[0] + bar[2]) / 2, bar[1] - 12), (3, gp[0] - 26, (gp[1] + gp[3]) / 2), (4, eye[2] + 16, eye[1] - 6), (5, l3[0] - 40, l3[3] + 6)],
         ['끝이 둥근 네모 — 누르면 체크가 그려지고 글에 줄', '다 한 수 / 전체 · 막대(다 하면 ‘다 했어요’)', '손잡이 — 끌면 다른 줄이 비켜 줘요(마우스는 줄 어디서나)', '눈 = 다 한 것 접기', 'Tab = 들여쓰기 · Enter = 다음 줄 · Alt+↑↓ = 줄 옮기기'])
    page.mouse.move(5, 880)

    # 9 퀘스트
    QS = W("() => Story.attach('quest', 'Z1')"); page.wait_for_timeout(500)
    W(QSEED, QS); page.wait_for_timeout(500)
    Q = f'#st-inner .sd-w[data-wb="{QS}"]'; into(W, Q, 30); page.wait_for_timeout(300)
    page.click(Q + ' .qs-q[data-q="q1"] .qs-t'); page.wait_for_timeout(500); into(W, Q, 30); page.wait_for_timeout(300)
    c = R(W, Q); ic_ = R(W, Q + ' .qs-q[data-q="q1"] .qs-ic'); du = R(W, Q + ' .qs-q[data-q="q1"] .qs-due'); sr = R(W, Q + ' .qs-q[data-q="q1"] .qs-star'); rw = R(W, Q + ' .qs-q[data-q="q1"] .qs-rw'); dn = R(W, Q + ' .qs-q[data-q="q1"] .qs-done'); gh = R(W, Q + ' .qs-gh'); stp = R(W, Q + ' .qs-q[data-q="q3"] .qs-stamp')
    W(NOTIP)
    shot(page, W, '9 - 퀘스트', [c[0] - 60, c[1] - 16, c[2] + 44, c[3] + 12], [(1, ic_[0] - 24, ic_[1] + 2), (2, du[0] + 10, du[1] - 20), (3, sr[2] + 14, sr[1] - 4), (4, rw[0] - 26, rw[1] + 10), (5, dn[0] - 24, (dn[1] + dn[3]) / 2), (6, gh[0] - 26, (gh[1] + gh[3]) / 2), (7, stp[2] + 12, stp[3] + 6)],
         ['아이콘(메인 · 서브 따로 — 위젯 메뉴 › 아이콘) · Lv(난이도 색)', '기한 — D-day 또는 날짜(위젯 메뉴 › 기한 표시) · 지나면 붉게', '★ = 그 그룹 맨 위로', '누르면 펼침 — 내용 · 보상 · 실패 시', '[완료] — 완료한 것은 [완료 취소]로 다시 진행 중(지워지지 않아요)', '그룹 — 머리를 누르면 접기 · 끌어 넣기', '완료 도장 — 위 띠로 전부 · 진행 중 · 완료'])

    # 10 영상함에서도
    W("() => App.setSpace('video')"); page.wait_for_timeout(900)
    page.click('#wbadd'); page.wait_for_timeout(300); page.evaluate("(l) => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(l)); if (b) b.click(); }", '체크리스트'); page.wait_for_timeout(500)
    page.click('#wbadd'); page.wait_for_timeout(300); page.evaluate("(l) => { const b = [...document.querySelectorAll('body > .menu button')].find(x => x.textContent.trim().startsWith(l)); if (b) b.click(); }", '퀘스트'); page.wait_for_timeout(500)
    cid = W("document.querySelector('.wbw.k-chk').dataset.wb"); qid = W("document.querySelector('.wbw.k-quest').dataset.wb")
    W("([c]) => { Chk.addItems(c, Chk.parse('- [x] 브이로그 3편 보기\\n- 대사 받아 적기\\n- 장면 메모 정리')); }", [cid]); W(QSEED, qid); page.wait_for_timeout(500)
    tab = W("(() => { const t = [...document.querySelectorAll('button, a, [role=tab]')].find(x => x.textContent.trim() === '영상함' && x.getBoundingClientRect().top < 70 && x.getBoundingClientRect().left > 90); if (!t) return null; const r = t.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()")
    w1 = R(W, '.wbw.k-chk'); w2 = R(W, '.wbw.k-quest')
    reg = [w1[0] - 30, 14, w2[2] + 30, max(w1[3], w2[3]) + 16]
    shot(page, W, '10 - 영상함에서도', reg, ([(1, tab[0] - 13, (tab[1] + tab[3]) / 2)] if tab else []) + [(2, w1[0] + 40, w1[1] - 14), (3, w2[0] + 40, w2[1] - 14)],
         ['영상함(스크랩존도) — ＋ 위젯 › 체크리스트 · 퀘스트', '체크리스트', '퀘스트'])
    page.keyboard.press('Escape')
    b.close()
