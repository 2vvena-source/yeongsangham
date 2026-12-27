# 영상함 그림 도구(dev/fig) — v9.17 ‘따라 하기’ 그림(작가 12/27 18:35 ‘이거는 다시알려주시겠어요? 이번에 정보가 많아서 어떤건지 모르겠어요. 그림까지 상세하게’ · ‘자세하게 다시 저에게 할 행동이나 예시를 만들어주시기 바랍니다’).
#   한 그림에 할 일 하나 — 위에 큰 글씨 한 줄, 누를 곳만 밝고 나머지는 어둡게. 예시 글(TXT)은 대화에 그대로 붙여 보냄(작가가 복사해서 따라 함).
# 쓰는 법(cd dev/fig): python3 help917.py [번호 …] → /tmp/vbox-fig/out/따라 하기 N - ….png
#   1 상세에 붙이기   2 어디에 둘까   3 자리 고르기   4 휠로 굴리기   5 높이 바꾸기
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT_ = os.path.dirname(os.path.dirname(HERE))
exec(open(os.path.join(HERE, 'rep917.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])
TXT = """우산을 돌려주지 않는 남자

비가 그친 뒤에도 남자는 우산을 접지 않는다. 여자가 묻는다. 왜 안 접어요? 남자는 하늘을 한 번 보고 대답한다. 아직 안 그쳤는데요. 여자가 손바닥을 내민다. 빗방울은 하나도 떨어지지 않는다.

두 사람은 계약 연애 중이다. 기한은 겨울까지. 조건은 세 가지. 손은 사람들 앞에서만 잡을 것, 서로의 집에는 가지 않을 것, 좋아하지 않을 것. 세 번째 조건은 여자가 넣었다. 남자는 그 줄을 오래 보다가 서명했다.

그날부터 남자는 비가 올 것 같은 날마다 우산을 하나만 들고 나온다. 두 개면 따로 걸어야 하니까. 여자는 그걸 한 달이 지나서야 알아차린다. 맑음이라고 적힌 날, 남자의 손에 접힌 우산이 들려 있는 것을 보고.

남자는 한 번도 좋아한다고 말하지 않는다. 대신 우산 바깥쪽 어깨만 늘 젖어 있다. 여자가 손수건으로 그 어깨를 처음 닦아 주는 장면이 5화 끝.

걸리는 것은 하나. 여자가 왜 세 번째 조건을 넣었는지가 약하다. 먼저 좋아했다가 버려진 적이 있고, 그 상대가 남자의 형이라면? 남자는 처음부터 알고 있었던 게 된다.

마지막 장면. 계약이 끝나는 날 비가 온다. 남자는 우산을 여자에게 쥐여 주고 빗속으로 걸어간다. 여자가 뛰어가 우산을 씌운다. 네 번째 조건 넣을래요. 뭔데요. 우산은 하나만 쓸 것."""
# 한 단계 = 위의 큰 글씨 + 화면(밝은 구멍 · 빨간 테 · 말풍선). parts = [{ src, w, h, x, y, cap }] · 구멍은 parts의 좌표계(px)
STEP = """([no, title, sub, parts, H]) => { document.querySelectorAll('#help-st').forEach(x => x.remove()); const W0 = 1400, s = document.createElement('div'); s.id = 'help-st'; s.style.cssText = `position:fixed;left:0;top:0;width:${W0}px;background:#F0EDE6;z-index:99999;padding:0 0 30px`;
  s.innerHTML = `<div style="display:flex;gap:20px;align-items:center;padding:28px 40px 20px"><b style="flex:none;width:54px;height:54px;border-radius:50%;background:#C8402F;color:#fff;font:700 29px/54px var(--font-ui,sans-serif);text-align:center">${no}</b><div><div style="font:400 33px/1.25 var(--font-title);color:#242321">${title}</div>${sub ? `<div style="font:500 19px/1.5 var(--font-ui,sans-serif);color:#6E6A62;margin-top:6px">${sub}</div>` : ''}</div></div><div id="help-body" style="position:relative;height:${H}px"></div>`;
  document.body.appendChild(s); const B = s.querySelector('#help-body');
  return Promise.all(parts.map((p, k) => new Promise(res => { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;border-radius:12px;overflow:hidden;border:1px solid #C9C3B8`;
    if (p.cap) { const c = document.createElement('div'); c.textContent = p.cap; c.style.cssText = `position:absolute;left:${p.x + 2}px;top:${p.y - 34}px;font:400 22px/1 var(--font-title);color:#242321`; B.appendChild(c); }
    const im = new Image(); im.style.cssText = 'display:block;width:100%'; im.onload = () => { d.appendChild(im); const S = p.spots || [];
      if (S.length) { const id = 'mk' + k; d.insertAdjacentHTML('beforeend', `<svg width="${p.w}" height="${p.h}" style="position:absolute;inset:0"><defs><mask id="${id}"><rect width="100%" height="100%" fill="#fff"/>${S.map(o => `<rect x="${o.r[0]}" y="${o.r[1]}" width="${o.r[2] - o.r[0]}" height="${o.r[3] - o.r[1]}" rx="${o.rx || 12}" fill="#000"/>`).join('')}</mask></defs>${p.nodim ? '' : `<rect width="100%" height="100%" fill="rgba(30,28,24,.46)" mask="url(#${id})"/>`}${S.filter(o => !o.soft).map(o => `<rect x="${o.r[0]}" y="${o.r[1]}" width="${o.r[2] - o.r[0]}" height="${o.r[3] - o.r[1]}" rx="${o.rx || 12}" fill="none" stroke="#C8402F" stroke-width="4"/>`).join('')}</svg>`);
        S.filter(o => o.t).forEach(o => { const t = document.createElement('div'); t.innerHTML = o.t; t.style.cssText = `position:absolute;left:${o.at[0]}px;top:${o.at[1]}px;background:#C8402F;color:#fff;font:700 21px/1.35 var(--font-ui,sans-serif);padding:9px 16px;border-radius:12px;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.28)`; d.appendChild(t); }); }
      res(1); }; im.src = p.src; B.appendChild(d); }))).then(() => s.getBoundingClientRect().height); }"""
def step(page, W, name, no, title, sub, parts, H):
    h = W(STEP, [no, title, sub, parts, H]); page.set_viewport_size({'width': 1400, 'height': int(h) + 20}); page.wait_for_timeout(250)
    page.screenshot(path=os.path.join(OUT, f'따라 하기 {name}.png'), clip={'x': 0, 'y': 0, 'width': 1400, 'height': int(h)}); W("document.getElementById('help-st').remove()"); page.set_viewport_size({'width': 1400, 'height': 1180}); page.wait_for_timeout(250); print('saved', name)
def part(page, reg, w, x=40, y=0, **k): f = w / (reg[2] - reg[0]); return dict({'src': cut(page, reg), 'x': x, 'y': y, 'w': w, 'h': round((reg[3] - reg[1]) * f), 'f': f, 'reg': reg}, **k)
def hole(p, r, pad=6, **k): f, g = p['f'], p['reg']; return dict({'r': [(r[0] - g[0]) * f - pad, (r[1] - g[1]) * f - pad, (r[2] - g[0]) * f + pad, (r[3] - g[1]) * f + pad]}, **k)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page(); page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); page.evaluate(STYLE); page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(900)
    page.evaluate("(() => { const s = document.createElement('style'); s.textContent = '.backdrop.bk-bd{align-items:flex-start!important}.dx.bk{height:868px!important;max-height:868px!important}'; document.head.appendChild(s); })()")
    W = page.evaluate; z = W("Canvas.curZone().id"); quiet = lambda: W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')")
    w = W("([z, s]) => Book.create(z, 'idea', { open: false, name: '소재 창고', ents: eval(s) })", [z, """(() => [{ id: 's1', h: '봄까지만 함께 살기로 했다', s: 'plan', f: {}, its: [], tg: ['계약결혼'] }, { id: 's2', h: '잘못 배달된 청첩장 두 장', s: 'plan', f: {}, its: [] }])()"""]); page.wait_for_timeout(400); W("(w) => { Book.open(w, { view: 'plan' }); }", w); page.wait_for_timeout(800); quiet()
    page.mouse.move(700, 1150)
    BK = [26, 8, 1374, 900]
    # ---- 1 상세에 붙이기
    lb = R(W, '.bv-ln.new .bv-lgb'); page.click('.bv-ln.new .bv-lgb'); page.wait_for_timeout(300); page.evaluate("t => { const d = new DataTransfer(); d.setData('text/plain', t); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }", TXT); page.wait_for_timeout(500)
    W("(() => { const p = document.querySelector('.bv-lgp'); p.scrollTop = 0; getSelection().removeAllRanges(); })()"); page.mouse.move(700, 1150); page.wait_for_timeout(200); quiet()
    lb, pp, pl = R(W, '.bv-ln.new .bv-lgb'), R(W, '.dx-pg.r .bv-lgp'), R(W, '[data-place]')
    if want(1):
        p = part(page, BK, 1320); p['spots'] = [hole(p, lb, 7, t='① [상세]를 누르고', at=[(lb[0] - BK[0]) * p['f'] - 196, (lb[3] - BK[1]) * p['f'] + 18]), hole(p, pp, 10, t='② 여기에 글을 붙여 넣어요 (Ctrl+V)', at=[(pp[0] - BK[0]) * p['f'] + 150, (pp[3] - BK[1]) * p['f'] - 70])]
        step(page, W, '1 - 상세에 붙이기', 1, '[상세]를 누르고, 오른쪽 종이에 글을 붙여 넣어요', '구상 노트의 [적어 둠] 쪽이에요. 종이에 쓴 글은 저절로 저장되고, 왼쪽에 한 줄로 남아요', [p], p['h'])
    if want(2):
        p = part(page, BK, 1320); p['spots'] = [hole(p, pl, 8, t='여기를 눌러요', at=[(pl[2] - BK[0]) * p['f'] + 26, (pl[1] - BK[1]) * p['f'] - 4])]
        step(page, W, '2 - 어디에 둘까 누르기', 2, '다 썼으면 종이 아래의 [어디에 둘까]를 눌러요', '방금 쓴 글을 책의 어느 자리에 넣을지 고르는 단추예요', [p], p['h'])
    page.click('[data-place]'); page.wait_for_timeout(500); page.locator('.bv-plc .p-pg.l .p-in').nth(2).hover(); page.wait_for_timeout(300); D = R(W, '.bv-pld'); bk = RN(W, '.bv-plc .p-pg.l .p-in', 2)
    if want(3):
        g = [D[0] - 6, D[1] - 6, D[2] + 6, D[3] + 6]; p = part(page, g, 1180, x=110); p['spots'] = [hole(p, bk, 9, t='‘왜 끌리나’ 아래의 이 선을 눌러요', at=[(bk[0] - g[0]) * p['f'] + 6, (bk[3] - g[1]) * p['f'] + 70])]
        step(page, W, '3 - 자리 누르기', 3, '작은 책이 떠요. 글을 넣고 싶은 자리의 선을 눌러요', '작은 책은 이 씨앗의 쪽을 줄여 놓은 것이에요. 선을 누르면 글이 들어가고, 아래 알림의 [펼치기]를 누르면 그 쪽이 펴져요', [p], p['h'])
    page.locator('.bv-plc .p-pg.l .p-in').nth(2).click(); page.wait_for_timeout(700); W("[...document.querySelectorAll('#toast .tact')].find(b => b.textContent.includes('펼치기')).click()"); page.wait_for_timeout(1900); quiet(); page.mouse.move(700, 1150); page.wait_for_timeout(200)
    pg = R(W, '.dx-pg.l'); g = [pg[0], pg[1], pg[2], pg[3]]; zb = R(W, '.zb-p > .zsc')
    if want(4):
        W("document.querySelector('.zb-p > .zsc').scrollTop = 0"); page.wait_for_timeout(200); a = part(page, g, 640, x=40, y=40, cap='굴리기 전', nodim=1); a['spots'] = [hole(a, zb, 6, t='글 위에서 휠을 굴려요', at=[(zb[0] - g[0]) * a['f'] + 150, (zb[3] - g[1]) * a['f'] - 78])]
        W("document.querySelector('.zb-p > .zsc').scrollTop = 9999"); page.wait_for_timeout(250); c = part(page, g, 640, x=720, y=40, cap='굴린 뒤', nodim=1); c['spots'] = [hole(c, zb, 6, t='글만 움직이고 아래 칸은 제자리', at=[(zb[0] - g[0]) * c['f'] + 90, (zb[3] - g[1]) * c['f'] + 20])]
        step(page, W, '4 - 휠로 굴리기', 4, '들어간 글 위에 마우스를 두고 휠을 굴려요', '긴 글이 정한 높이만큼만 보이고 그 안에서 굴러가요. 이게 ‘투명 스크롤’이에요(긴 글은 처음부터 켜져 있어요)', [a, c], a['h'] + 40)
    W("document.querySelector('.zb-p > .zsc').scrollTop = 0"); page.click('.bk-zed'); page.wait_for_timeout(400); page.click('.zb-p .tx', position={'x': 60, 'y': 14}); page.wait_for_timeout(300)
    if want(5):
        P = []; caps = ['보통(처음)', '한 번 누르면 — 높게', '두 번 — 낮게', '세 번 — 끄기(글 전부)']; lab = ['여기를 눌러요', '', '', '']
        for i in range(4):
            if i: page.click('.zb-tools [data-zo="sc"]'); page.wait_for_timeout(300)
            W("getSelection().removeAllRanges(); document.activeElement.blur()"); page.mouse.move(700, 1150); page.wait_for_timeout(200); quiet(); pg = R(W, '.dx-pg.l'); g = [pg[0], pg[1], pg[2], pg[1] + 700]; bt = R(W, '.zb-tools [data-zo="sc"]')
            q = part(page, g, 640, x=40 + 680 * (i % 2), y=40 + (i // 2) * 830, cap=caps[i], nodim=1); q['spots'] = [hole(q, bt, 5, **({'t': lab[i], 'at': [(bt[0] - g[0]) * q['f'] - 20, (bt[1] - g[1]) * q['f'] - 62]} if lab[i] else {}))]; P.append(q)
        step(page, W, '5 - 높이 바꾸기', 5, '[편집]을 켜고 글을 누른 뒤 [투명 스크롤]을 눌러요', '[편집]은 책 맨 위에 있어요. 누를 때마다 보이는 높이가 바뀌어요. 다 됐으면 오른쪽 위 [완료]', P, P[2]['y'] + P[2]['h'])
    b.close()
