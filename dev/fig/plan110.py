# 구상 노트 v11 — 설계 그림 둘째 벌(아직 만들지 않은 모습을 진짜 화면 위에 얹어 찍음): 5 타래 모양 고르기 · 6 아이디어 책의 첫 쪽 · 7 목차는 카탈로그
#   쓰는 법: cd dev/fig && FONTS=… VBOX_PORT=8793 python3 plan110.py [5 6 7] → /tmp/vbox-fig/out/구상 설계 N - ….png   (글과 그림은 전부 지어낸 예시)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); sys.argv = [os.path.join(HERE, 'plan103.py')] + sys.argv[1:]; __file__ = os.path.join(HERE, 'plan103.py')
exec(open(os.path.join(HERE, 'plan103.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])
{ (exec('\n'.join(l[4:] for l in open(os.path.join(HERE, 'plan103.py'), encoding='utf-8').read().split('\n    G = ', 1)[1].join(['    G = ', '']).split('\n    LEFT = ')[0].split('\n')), globals()), 0) }
CSS += r"""
.mn{position:relative}
.mn .k{position:relative}
.mn .k > em{font:500 10.5px/1 var(--font-body);font-style:normal;color:var(--ink-3)}
.mn .k p{margin:0;word-break:keep-all}
.mn .k h5{margin:0 0 2px;font:400 18px/1.45 var(--font-title);color:var(--ink)}
/* 막메모 */
.mn.mak .k{padding:0 0 0 1px}.mn.mak .k + .k{margin-top:17px;padding-top:18px}
.mn.mak .k + .k::before{content:'';position:absolute;left:1px;top:0;width:20px;height:6px;background:no-repeat 0 50%/20px 6px url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 6'%3E%3Cpath d='M1 4C4 .8 6.6.8 9.6 3s5.6 2.2 9.4-.8' fill='none' stroke='%23b9b3a5' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")}
.mn.mak .k > em{position:absolute;right:0;top:-5px;opacity:.75}.mn.mak .k:first-child > em{display:none}
.mn.mak p{font:400 15px/1.8 var(--font-body);color:color-mix(in srgb,var(--ink) 82%,var(--sheet));letter-spacing:-.005em}
.mn.mak .add p{color:var(--ink-3)}
/* 쪽지 */
.mn.slip{display:flex;flex-direction:column;align-items:flex-start;gap:9px}
.mn.slip .k{max-width:88%;padding:10px 17px 9px 16px;background:color-mix(in srgb,var(--ink) 5%,var(--sheet));border-radius:3px 14px 14px 14px}
.mn.slip .k:nth-child(even){align-self:flex-end;background:color-mix(in srgb,#D9B74A 20%,var(--sheet));border-radius:14px 3px 14px 14px}
.mn.slip p{font:400 21px/1.42 var(--font-note);color:var(--ink)}
.mn.slip .k > em{display:block;margin-top:3px;opacity:.75}
.mn.slip .add{background:none!important;border:1.5px dashed var(--line-2);align-self:flex-start!important;border-radius:3px 14px 14px 14px!important}.mn.slip .add p{color:var(--ink-3)}
/* 번호 */
.mn.num .k{padding:0 0 0 44px}.mn.num .k + .k{margin-top:15px;padding-top:15px;border-top:1px solid var(--line)}
.mn.num .k > u{position:absolute;left:2px;top:-3px;font:400 27px/1.3 var(--font-title);color:color-mix(in srgb,var(--ink) 34%,transparent);text-decoration:none}.mn.num .k + .k > u{top:12px}
.mn.num p{font:400 15.5px/1.85 var(--font-serif);color:var(--ink)}.mn.num .k > em{display:none}.mn.num .add p{color:var(--ink-3)}
/* 타래(지금 그대로) */
.mn.line{padding-left:28px}.mn.line .k{padding:0 0 16px}.mn.line .k::before{content:'';position:absolute;left:-21px;top:20px;bottom:-4px;border-left:1.5px solid var(--line-2)}.mn.line .k:last-child::before{display:none}
.mn.line .k > u{position:absolute;left:-26.5px;top:3px;width:11px;height:11px;border-radius:50%;border:1.6px solid var(--ink-3);background:var(--sheet);box-sizing:content-box}.mn.line .add > u{border-style:dashed}
.mn.line .k > em{display:block;margin-bottom:6px}.mn.line p{font:400 15.5px/1.85 var(--font-serif);color:var(--ink)}.mn.line .add p{color:var(--ink-3)}.mn.line .add > em{display:none}
.mn .ph{display:block;width:100%;border-radius:3px;overflow:hidden;margin:2px 0 4px}.mn .ph img{display:block;width:100%;height:auto}
/* 첫 쪽 */
.fp{display:grid;grid-template-columns:1.12fr 1fr;gap:0 26px;margin:6px 0 20px;padding:15px 0 16px;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.fp h6{margin:0 0 7px;font:600 11.5px/1 var(--font-body);color:var(--ink-3);display:flex;align-items:baseline;gap:7px}.fp h6 i{font-style:normal;font-weight:500}
.fp .sum p{margin:0;font:400 17.5px/1.62 var(--font-title);color:var(--ink);word-break:keep-all}
.fp .td div{display:flex;gap:9px;align-items:flex-start;padding:3px 0;font:400 14px/1.5 var(--font-body);color:var(--ink)}.fp .td div::before{content:'';flex:none;width:12px;height:12px;margin-top:4px;border:1.4px solid var(--ink-3);border-radius:3px}.fp .td .on{color:var(--ink-3);text-decoration:line-through}.fp .td .on::before{background:var(--ink-3);border-color:var(--ink-3)}
.fp .td .ad{color:var(--ink-3)}.fp .td .ad::before{border-style:dashed}
.nx{display:flex;gap:8px;margin-top:20px;padding-top:13px;border-top:1px solid var(--line);align-items:center;font:500 12.5px/1 var(--font-body);color:var(--ink-3)}.nx b{font:500 12.5px/1 var(--font-body);color:var(--ink);padding:7px 11px;border:1px solid var(--line-2);border-radius:999px}.nx b.ad{color:var(--ink-3);border-style:dashed}
/* 목차 */
.ct-h{display:flex;align-items:baseline;gap:11px;margin:20px 0 4px}.ct-h h1{margin:0;font:400 38px/1.2 var(--font-title);color:var(--ink)}.ct-h em{font:400 19px/1 var(--font-serif);font-style:normal;color:var(--ink-3)}
.ct-g{margin-top:17px}.ct-g > h3{display:flex;align-items:center;gap:8px;margin:0 0 11px;font:600 13.5px/1 var(--font-body);color:var(--ink)}.ct-g > h3 i{font:500 12px/1 var(--font-body);font-style:normal;color:var(--ink-3)}.ct-g > h3::after{content:'';flex:1;border-top:1px solid var(--line)}
.ct-g .ov{margin:0;gap:15px 20px}.ct-g .ov-c b{margin-top:7px;font-size:15px}.ct-g .ov-c span{font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ct-ad{display:inline-flex;margin-top:18px;padding:7px 12px;border:1px dashed var(--line-2);border-radius:999px;font:500 12.5px/1 var(--font-body);color:var(--ink-3)}
.dx-pg.ctp{overflow:hidden}
.ct-fl{position:absolute;left:0;right:0;top:-1px;display:flex;justify-content:center;gap:5px}.ct-fl b{padding:9px 16px 10px;border:1px solid var(--line-2);border-top:0;border-radius:0 0 11px 11px;background:color-mix(in srgb,var(--sheet) 60%,var(--paper-2));font:500 13px/1 var(--font-body);color:var(--ink-2)}.ct-fl b.on{background:var(--sheet);color:var(--ink);font-weight:700}.ct-fl b i{font-style:normal;font-weight:500;color:var(--ink-3);margin-left:6px}
.ct-tg{display:inline-flex;border:1px solid var(--line-2);border-radius:999px;padding:3px;gap:2px;background:var(--sheet)}.ct-tg b{padding:7px 15px;border-radius:999px;font:600 13px/1 var(--font-body);color:var(--ink-2)}.ct-tg b.on{background:var(--ink);color:var(--sheet)}
"""
M1 = [['', '', '비 오는 날마다 우산을 빌려주는 남자. 돌려받지는 않는다.'], ['밤 11시', '', '돌려받지 않는 이유 = 다시 만날 핑계를 남겨 두려고? 너무 귀여운가…'], ['오늘 8시', '', '여자가 먼저 눈치챈다. 근데 모르는 척. 빌린 우산이 벌써 세 개.'], ['지금', '', '세 번째 우산에는 이름표가 붙어 있음!!']]
MN = """([k, L, add, im]) => `<div class="mn ${k}">` + L.map((x, i) => `<div class="k">${k === 'line' ? '<u></u>' : k === 'num' ? `<u>${i + 1}</u>` : ''}${k === 'slip' ? '' : `<em>${x[0]}</em>`}${x[1] ? `<h5>${x[1]}</h5>` : ''}${x[3] ? `<span class="ph">${im}</span>` : ''}<p>${x[2]}</p>${k === 'slip' && x[0] ? `<em>${x[0]}</em>` : ''}</div>`).join('') + (add ? `<div class="k add">${k === 'line' ? '<u></u>' : k === 'num' ? `<u>${L.length + 1}</u>` : ''}<p>${add}</p></div>` : '') + '</div>'"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); fonts(ctx); page = ctx.new_page(); page.set_default_timeout(15000); page.on('pageerror', lambda e: print('ERR', e))
    page.goto(URL); page.wait_for_timeout(1800)
    if not FONTS: page.evaluate(STYLE)
    page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(900)
    page.evaluate("(c) => { const s = document.createElement('style'); s.textContent = '.backdrop.bk-bd{align-items:flex-start!important}.dx.bk{height:868px!important;max-height:868px!important}' + c; document.head.appendChild(s); }", CSS)
    W = page.evaluate; z = W("Canvas.curZone().id"); W(PIC); page.wait_for_timeout(300); quiet = lambda: W("document.querySelector('#toast') && document.querySelector('#toast').classList.remove('on')")
    OFF = (700, 1150); BK = [26, 8, 1374, 900]
    lab = lambda p, r, dx, dy, t, **k: hole(p, r, k.pop('pad', 7), t=t, at=[(r[0] - p['reg'][0]) * p['f'] + dx, (r[1] - p['reg'][1]) * p['f'] + dy], **k)
    def book(tpl, name, js, opt='{}'):
        w = W("([z, t, n, s]) => Book.create(z, t, { open: false, name: n, ents: eval(s) })", [z, tpl, name, js]); page.wait_for_timeout(400); W("([w, o]) => { Book.open(w, eval('(' + o + ')')); }", [w, opt]); page.wait_for_timeout(1100); quiet(); page.mouse.move(*OFF); return w
    def shut(): W("Book.close()"); page.wait_for_timeout(350)
    if want(5):
        book('idea', '소재 창고', SEED5, "{ view: 'plan' }"); page.click('.bv-ln[data-e] .bv-p.lg'); page.wait_for_timeout(400); quiet(); W("document.activeElement.blur()"); page.mouse.move(*OFF); P = []
        for i, (k, cap) in enumerate((('mak', '막메모 — 새로. 처음에는 이 모양'), ('slip', '쪽지 — 새로'), ('num', '번호 — 새로. 순서를 정할 때'), ('line', '타래 — 지금 그대로'))):
            W("([k, L]) => { const p = document.querySelector('.dx-pg.r'); p.classList.add('thp'); p.innerHTML = '<div style=\"height:18px\"></div>' + (" + MN + ")([k, L, '이어서 떠오른 것', '']); }", [k, M1]); page.wait_for_timeout(200)
            r = R(W, '.dx-pg.r'); P.append(part(page, [r[0] + 14, r[1] + 26, r[2] - 14, r[1] + 26 + 352], 640, x=40 + 680 * (i % 2), y=40 + 470 * (i // 2), nodim=1, cap=cap))
        step(page, W, '5 - 타래 모양 고르기', 5, '타래는 모양을 골라 써요 — 가볍게 적을 때는 막메모', '글은 그대로 두고 모양만 바뀌어요. 막 적을 때는 막메모, 굳어지면 타래처럼', P, P[2]['y'] + P[2]['h']); shut()
    FIRST = "([L, S, T, NX]) => { const im = document.querySelector('.dx-pg.r img'), f = document.querySelector('.dx-pg.l .zb-flow'); f.querySelectorAll('.zb-p,.zb-quote').forEach(x => x.remove()); const d = document.createElement('div'); d.innerHTML = `<div class=\"fp\"><div class=\"sum\"><h6>한 줄로</h6><p>${S}</p></div><div class=\"td\"><h6>할 것들 <i>1 / 3</i></h6>${T.map(x => `<div class=\"${x[1]}\">${x[0]}</div>`).join('')}</div></div>` + (" + MN + ")(['line', L, '이어서 떠오른 것', im ? `<img src=\"${im.currentSrc || im.src}\">` : '']); f.appendChild(d); }"
    F1 = [['12월 24일', '', '비가 그친 뒤에도 남자는 우산을 접지 않는다. 왜 안 접어요? 아직 안 그쳤는데요.'], ['어제', '', '이 각도. 어깨 하나가 늘 젖어 있는 쪽이 누구인지 독자가 먼저 안다.', 1], ['오늘', '', '사실 그 우산은 여자 것. 남자는 첫날부터 알고 있었다.']]
    if want(6):
        book('idea', '소재 창고', G, '{}'); W("(() => { Book.view.vw = ''; Book.view.eid = Book.view.body.ents[0].id; Book.view.iid = null; Book.zMode(false); })()"); page.wait_for_timeout(700); quiet(); W("document.activeElement.blur()"); page.mouse.move(*OFF); W(FIRST, [F1, '우산을 돌려주지 않는 남자와, 그걸 알면서 모르는 척하는 여자.', [['첫 장면 쓰기', 'on'], ['남자 직업 정하기', ''], ['우산 사진 더 모으기', ''], ['할 일을 쓰고 Enter', 'ad']], []]); W("() => { document.querySelectorAll('.mn .ph img').forEach(i => { i.style.height = '150px'; i.style.objectFit = 'cover'; }); }"); page.wait_for_timeout(400)
        p = part(page, BK, 1320, nodim=1); fp, ph, rp = R(W, '.fp'), R(W, '.mn .ph'), R(W, '.dx-pg.r')
        p['spots'] = [lab(p, fp, 268, -64, '① 요약과 할 것들', pad=6), lab(p, ph, 250, 96, '② 타래 사이에도 그림', pad=6), lab(p, [rp[0] + 34, rp[1] + 22, rp[2] - 34, rp[3] - 70], 130, 528, '③ 뒤로 장을 덧붙여요', pad=2)]
        step(page, W, '6 - 아이디어 책의 첫 쪽', 6, '상세는 그 아이디어 책의 첫 쪽이에요', '적어 둠에서 열든 키우는 중에서 열든 같은 쪽이고, 어디서나 바로 고쳐요. 요약과 할 것들은 필요할 때만 켜요', [p], p['h']); shut()
    CAT = """([nm, A, B2, flaps]) => { const E = Book.view.body.ents, L = document.querySelector('.dx-pg.l'), R = document.querySelector('.dx-pg.r'); [L, R].forEach(p => { p.className = p.className.replace(/ ?bv[^ ]*/g, '') + ' ctp'; });
      const cell = ([i, m]) => { const e = E[i]; return `<div class="ov-c" data-k="${i}"><div class="ov-s">${Book.thumb({ s: 'L', o: e, raw: 1 }, { name: nm })}${e.its[0] ? Book.thumb({ s: 'R', o: e.its[0], e, raw: 1 }, { name: nm }) : '<i></i>'}</div><b>${e.h}</b><span>${m}</span></div>`; };
      const pg = (P, hd) => `<div class="dx-rh"><span>${hd}</span><i>목차</i></div><div class="ct-h"><h1>${P.n}</h1><em>${P.c}</em></div>` + P.g.map(g => `<div class="ct-g"><h3>${g[0]} <i>${g[1].length}</i></h3><div class="ov">${g[1].map(cell).join('')}</div></div>`).join('') + (P.ad ? `<span class="ct-ad">＋ 그룹</span>` : '');
      L.innerHTML = pg(A, nm); R.innerHTML = pg(B2, '<i style="visibility:hidden">.</i>'); Book.setShots(L); Book.setShots(R);
      const t = document.querySelector('.dx-turn') || document.querySelector('.dx-pos').parentElement; t.style.position = 'relative'; t.innerHTML = `<div class="ct-fl">${flaps.map(f => `<b class="${f[2] ? 'on' : ''}">${f[0]}${f[1] ? `<i>${f[1]}</i>` : ''}</b>`).join('')}</div>`; const g = document.createElement('div'); g.className = 'ct-tg'; g.style.cssText = 'position:absolute;left:0;top:14px'; g.innerHTML = '<b class="on">목차</b><b>상세</b>'; t.appendChild(g); }"""
    if want(7):
        book('idea', '소재 창고', G, '{}'); W("(() => { Book.view.vw = ''; Book.view.eid = Book.view.body.ents[0].id; Book.view.iid = null; Book.zMode(false); })()"); page.wait_for_timeout(700); quiet(); W("document.activeElement.blur()"); page.mouse.move(*OFF)
        W(CAT, ['소재 창고', {'n': '계약과 거짓말', 'c': 4, 'g': [['겨울 이야기', [[0, '우산을 돌려주지 않는 남자와…'], [4, '파혼을 알리는 자리에 하객이']]], ['계약서', [[2, '조항은 모두 열둘'], [3, '낮에는 결재를 미루고']]]]}, {'n': '엇갈림', 'c': 2, 'ad': 1, 'g': [['늦게 도착하는 것', [[1, '독자가 먼저 알고'], [5, '처음 이름을 부르는 날']]]]}, [['계약과 거짓말', '4', 1], ['엇갈림', '2', 1], ['짝사랑', '3', 0], ['언젠가', '7', 0], ['＋', '', 0]]]); page.wait_for_timeout(600)
        p = part(page, [26, 8, 1374, 916], 1320, nodim=1); h1, g2, fl, tg, sp = R(W, '.dx-pg.l .ct-h h1'), R(W, '.dx-pg.l .ct-g:nth-of-type(4)'), R(W, '.ct-fl b:nth-child(3)'), R(W, '.ct-tg'), R(W, '.dx-pg.r .ov-c')
        p['spots'] = [lab(p, tg, 134, -8, '① 목차 / 상세 토글', pad=6), lab(p, [R(W, '.ct-fl b:nth-child(1)')[0], fl[1], R(W, '.ct-fl b:last-child')[2], fl[3]], 462, -6, '② 한 장이 한 탭 — 원하는 만큼', pad=6), lab(p, g2, 118, -14, '③ 같은 주제는 그룹으로', pad=5), lab(p, sp, 6, 262, '④ 누르면 그 상세가 펴져요', pad=8)]
        step(page, W, '7 - 목차는 카탈로그', 7, '목차는 한 장 한 장이 탭, 그 안은 주제별 그룹이에요', '키우는 중만이 아니라 어느 목록에서나 같은 자리에 [목차 | 상세]. 장은 원하는 만큼 늘리고, 끌어서 다른 그룹이나 탭에 놓아요', [p], p['h']); shut()
    b.close()
