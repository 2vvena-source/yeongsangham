# 구상 노트의 흐름 — 설계 그림(아직 만들지 않은 모습을 진짜 화면 위에 얹어 찍음)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); sys.argv = [os.path.join(HERE, 'rep102.py')] + sys.argv[1:]; __file__ = os.path.join(HERE, 'rep102.py')
exec(open(os.path.join(HERE, 'rep102.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0].replace("v10.2 그림 {name}", "구상 설계 {name}"))
CSS = r"""
.th{position:relative;margin:2px 0 0;padding:0 0 0 30px;flex:1;min-height:0;overflow:hidden}
.th-i{position:relative;padding:15px 0 16px;border-bottom:1px solid var(--line)}
.th-i:last-child{border-bottom:0}
.th-i::before{content:'';position:absolute;left:-22px;top:33px;bottom:-20px;border-left:1.5px solid var(--line-2)}
.th-i:last-child::before{display:none}
.th-i > u{position:absolute;left:-27.5px;top:19px;width:11px;height:11px;border-radius:50%;border:1.6px solid var(--ink-3);background:var(--sheet);text-decoration:none;box-sizing:content-box}
.th-i.on > u{border-color:var(--accent);background:var(--accent)}
.th-i > em{display:block;margin:0 0 5px;font:500 11.5px/1.4 var(--font-body);font-style:normal;color:var(--ink-3)}
.th-i > h5{margin:0 0 3px;font:400 19px/1.45 var(--font-title);color:var(--ink)}
.th-i > p{margin:0;font:400 15.5px/1.85 var(--font-serif);color:var(--ink);word-break:keep-all}
.th-i.add > u{border-style:dashed;background:var(--sheet)}
.th-i.add > p{color:var(--ink-3)}
.th-i.on{margin-left:-6px;padding-left:6px;background:color-mix(in srgb,var(--accent) 5%,transparent);border-radius:4px}
.th-ttl{margin:0;font:400 27px/1.35 var(--font-title);color:var(--ink);word-break:keep-all}
.dx-pg.r.thp{display:flex;flex-direction:column}
.thp .bv-hd{align-items:flex-start;margin-bottom:2px}
.thp .bv-cft{margin-top:auto}
.ov{display:grid;grid-template-columns:1fr 1fr;gap:20px 22px;margin-top:20px}
.ov-c{min-width:0}
.ov-s{position:relative;display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--line-2);background:var(--sheet);box-shadow:0 1px 0 var(--line),0 8px 18px -12px rgba(40,34,20,.35);aspect-ratio:1222/745;overflow:hidden}
.ov-s > .bk-th{position:relative;width:auto;height:100%;margin:0;border:0;box-shadow:none;overflow:hidden;background:transparent}
.ov-s > .bk-th + .bk-th{border-left:1px solid var(--line)}
.ov-s > i{border-left:1px solid var(--line)}
.ov-c b{display:block;margin:9px 0 0;font:400 16px/1.35 var(--font-title);color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ov-c span{display:block;margin-top:2px;font:500 12px/1.4 var(--font-body);color:var(--ink-3)}
.ov-c.on .ov-s{box-shadow:0 0 0 2px var(--accent),0 10px 20px -12px rgba(40,34,20,.4);border-color:transparent}
.ovh{display:flex;align-items:baseline;gap:12px;margin:26px 0 0}.ovh h1{margin:0;font:400 46px/1.15 var(--font-title);color:var(--ink)}.ovh em{font:400 22px/1 var(--font-serif);font-style:normal;color:var(--ink-3)}
.dx-pg.r .ovh h1{visibility:hidden}.dx-pg.r .ovh span{margin-left:auto;font:500 12.5px/1 var(--font-body);color:var(--ink-3)}
.dx-rh.ovr{min-height:0}
.ov .zb-flow > .zb-p{position:relative;padding-left:30px;padding-bottom:14px;border-bottom:1px solid var(--line)}.ov .zb-flow > .zb-p::before{content:'';position:absolute;left:3px;top:12px;width:12px;height:12px;border-radius:50%;border:2.5px solid var(--ink-3);background:var(--sheet);z-index:1}.ov .zb-flow > .zb-p + .zb-p::after{content:'';position:absolute;left:10px;top:-60px;height:72px;border-left:2.5px solid var(--line-2)}
.ov-c.new .ov-s{display:grid;grid-template-columns:1fr;place-items:center;border-style:dashed;background:none;box-shadow:none;color:var(--ink-3);font:600 14px/1 var(--font-body)}
"""
# 이야기 견본(지어낸 것)
T1 = [['12월 24일 밤', '', '비가 그친 뒤에도 남자는 우산을 접지 않는다. 여자가 묻는다. 왜 안 접어요? 남자는 하늘을 한 번 보고 대답한다. 아직 안 그쳤는데요.'],
      ['12월 25일 아침', '둘의 사정', '계약 연애 중. 기한은 겨울까지. 세 번째 조건은 여자가 넣었다. 비 오는 날에는 꼭 같이 퇴근할 것.'],
      ['어제', '', '사실 그 우산은 여자 것. 남자는 첫날부터 알고 있었다. 돌려주지 않는 까닭이 곧 고백이 된다.'],
      ['오늘', '마지막 장면', '맑은 날, 남자가 우산을 들고 서 있다.']]
TH = """([L, o]) => L.map((x, i) => `<div class="th-i${o && o.on === i ? ' on' : ''}"><u></u><em>${x[0]}</em>${x[1] ? `<h5>${x[1]}</h5>` : ''}<p>${x[2]}</p></div>`).join('') + (o && o.add ? `<div class="th-i add"><u></u><p>${o.add}</p></div>` : '')"""
PAPER = "([L, o]) => { const th = " + TH + """; const p = document.querySelector('.dx-pg.r'), st = p.querySelector('.bv-fst'); p.classList.add('thp'); const foot = `<div class="bv-cft lg">${st ? st.outerHTML : ''}</div>`; p.innerHTML = `<div class="dx-rh"><i>${o.rh}</i><i>토막 ${L.length}</i></div><div class="bv-hd"><h2 class="th-ttl">${o.t}</h2><div class="bv-md rt"><button type="button">${o.a}</button><button type="button" class="on">상세</button></div></div><div class="th">${th([L, o])}</div>${foot}`; }"""
def H(L): return ''.join(('<h5>%s</h5>' % t if t else '') + x for _, t, x in L)
SEED5 = "(() => { " + E_ + """ return [E('우산을 돌려주지 않는 남자', '', {}, [], { s: 'plan', lg: '비가 그친 뒤에도', tg: ['계약연애'], im: 3 }), E('기억을 잃은 게 아니라 잃은 척하는 쪽', '', {}, [], { s: 'plan', tg: ['거짓말'], im: 3 }), E('이혼 서류에 도장을 찍은 날부터 남편이 일찍 들어온다', '', {}, [], { s: 'plan', im: 3 }), E('온실에서만 반말하는 사이', '', {}, [], { s: 'plan', tg: ['비밀'], im: 2 }), E('잘못 배달된 청첩장 두 장', '', {}, [], { s: 'plan' }), E('편지가 늘 한 화 늦게 도착한다', '', {}, [], {}), E('첫눈 오는 날의 파혼식', '', {}, [], { s: 'done' })]; })()"""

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
    if want(1):
        book('idea', '소재 창고', SEED5, "{ view: 'plan' }"); page.click('.bv-ln[data-e] .bv-p.lg'); page.wait_for_timeout(400); quiet(); W("document.activeElement.blur()"); page.mouse.move(*OFF)
        W(PAPER, [T1, {'t': '우산을 돌려주지 않는 남자', 'rh': '적어 둠', 'a': '끌림', 'add': '이어서 떠오른 것'}]); W("([n]) => { const x = document.querySelector('.bv-ln .bv-p.lg'); if (x) x.innerHTML = `<span style='display:inline-flex;align-items:center;gap:5px'>${Icons.svg('tarae', 'ic').replace('<svg', '<svg style=\"width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.7\"')}${n}</span>`; }", ['4']); page.wait_for_timeout(300)
        n = lambda i: R(W, f'.th-i:nth-child({i})'); f1, hd, ad, pl = n(3), W("(() => { const x = document.querySelector('.th-i:nth-child(2) h5'), r = document.createRange(); r.selectNodeContents(x); const q = r.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; })()"), n(5), R(W, '.bv-fst .bk-st'); kg = W("(() => { const q = document.querySelector('.bv-fst [data-s=\"ing\"]').getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; })()")
        p = part(page, BK, 1320, nodim=1); X = lambda r, x: (x - r[0]) * p['f']
        p['spots'] = [lab(p, [f1[0] - 10, f1[1] + 4, f1[2] + 6, f1[3] - 4], X([f1[0] - 10], 330), 30, '① 어느 토막이든 눌러서 바로 고쳐요', pad=4), lab(p, hd, X(hd, hd[2] + 26), -25, '‘# ’으로 시작하면 제목', pad=5), lab(p, [ad[0] - 10, ad[1] + 6, ad[2] + 6, ad[1] + 56], X([ad[0] - 10], 330), 8, '② 여기에 쓰면 한 토막이 더 쌓여요', pad=4), lab(p, kg, X(kg, 330), -10, '③ 마음이 가면 [키우는 중]으로', pad=4)]
        step(page, W, '1 - 상세는 타래', 1, '상세는 타래예요 — 떠오를 때마다 한 토막씩 쌓아요', '토막 사이의 줄은 저절로 생겨요. 쓰던 글 가운데서 ‘---’를 치면 거기서 둘로 나뉘어요', [p], p['h']); shut()
    ROWN = "([n]) => { const x = document.querySelector('.bv-ln .bv-p.lg'); if (x) x.innerHTML = Icons.svg('tarae', 'ic') + n; }"
    G = "(() => { " + E_ + """ const P = Object.values(I || {}), top = { id: '@top', t: '@', p: 'top' }, st = { id: '@state', t: '@', p: 'state' }, plate = { id: '@plate', t: '@', p: 'plate' }, tt = { id: '@t', t: '@', p: 't' }, p = (h, x) => Object.assign({ id: U.uid(), t: 'p', html: h }, x || {});
      const S = (h, L, its, x) => E(h, '', {}, (its || []).map(i => ({ t: i.t, im: i.im, fr: { F: [], p: i.im ? 'plate' : '', n: 1 }, z: [...(i.im ? [plate] : []), tt, ...(i.L || []).map(q => p(q))] })), Object.assign({ fr: { F: [], n: 1 }, z: [top, st, ...L.map(q => typeof q === 'string' ? p(q) : Object.assign({ id: U.uid() }, q))] }, x || {}));
      return [S('우산을 돌려주지 않는 남자', ['비가 그친 뒤에도 남자는 우산을 접지 않는다. 여자가 묻는다. 왜 안 접어요? 남자는 하늘을 한 번 보고 대답한다. 아직 안 그쳤는데요.', '계약 연애 중. 기한은 겨울까지. 세 번째 조건은 여자가 넣었다. 비 오는 날에는 꼭 같이 퇴근할 것.', '사실 그 우산은 여자 것. 남자는 첫날부터 알고 있었다. 돌려주지 않는 까닭이 곧 고백이 된다.', '맑은 날, 남자가 우산을 들고 서 있다.'], [{ t: '처음 나란히 걷는 날', im: I.umb || P[0], L: ['어깨 하나가 늘 젖어 있는 쪽이 누구인지, 독자가 먼저 알게 한다.'] }], { tg: ['계약연애'], im: 3 }),
        S('편지가 늘 한 화 늦게 도착한다', ['독자가 먼저 알고, 받는 사람이 늦게 안다. 엇갈림이 저절로 생긴다.', { t: 'quote', html: '이미 끝난 줄 알았는데, 편지는 이제 도착했다.' }, '늦는 까닭이 우연이면 세 번은 못 쓴다. 누가 일부러 늦추고 있다면?'], [{ t: '봉투', im: I.letter || P[3 % P.length], L: ['우체국 소인은 석 달 전.'] }], { im: 2 }),
        S('계약서를 쓴 쪽이 먼저 어긴다', ['조항은 모두 열둘. 여자가 하나 어길 때마다 남자는 벌칙 대신 부탁을 하나씩 받는다.', '마지막 조항은 비어 있다. 서로 상대가 적은 줄 안다.', '열두 번째 조항에 뭐라고 쓸 뻔했는지는 맨 끝 화에서.'], [], { im: 3, tg: ['계약결혼'] }),
        S('낮에는 상사, 밤에는 세입자', ['월세는 늘 하루 먼저 들어온다. 회사에서는 결재를 하루 미룬다.', '집주인과 세입자 사이의 규칙이 회사에서 거꾸로 뒤집힌다.'], [{ t: '현관 앞', im: I.glove || P[1 % P.length], L: ['열쇠를 건네는 손이 먼저 떨린다.'] }], { im: 2 }),
        S('첫눈 오는 날의 파혼식', ['파혼을 알리는 자리에 하객이 왔다. 한 사람만 축의금 봉투를 들고.', '봉투 안에는 돈 대신 오래된 사진 한 장.'], [], { im: 1 }),
        S('이름을 부르지 않는 왕자', ['모두를 직함으로 부르는 사람이, 한 사람 앞에서만 말끝을 흐린다.', '처음 이름을 부르는 날이 곧 고백하는 날.'], [{ t: '호칭의 순서', L: ['영애 → 그대 → … → 이름'] }], { im: 2 }),
        E('기억을 잃은 척하는 쪽', '', {}, [], { s: 'plan' }), E('온실에서만 반말하는 사이', '', {}, [], { s: 'plan' }), E('이혼 서류에 도장을 찍은 날부터', '', {}, [], { s: 'plan' }), E('잘못 배달된 청첩장 두 장', '', {}, [], { s: 'plan' }), S('겨울에만 여는 서점', ['다음 겨울에 쓰기.'], [], { s: 'hold' }), S('대공의 서른 번째 맞선', ['1화 시작.'], [], { s: 'done' })]; })()"""
    LEFT = "([L]) => { const th = " + TH + "; const f = document.querySelector('.dx-pg.l .zb-flow'); f.querySelectorAll('.zb-p').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'th'; d.style.marginTop = '4px'; d.innerHTML = th([L, { add: '이어서 떠오른 것' }]); f.appendChild(d); }"
    OVER = """([st, nm, metas, per]) => { const B = Book.view.body, E = B.ents.filter(e => (e.s || 'ing') === st), L = document.querySelector('.dx-pg.l'), R = document.querySelector('.dx-pg.r'); [L, R].forEach(p => { p.className = p.className.replace(/ ?bv[^ ]*/g, ''); });
      const cell = (e, i) => `<div class="ov-c" data-k="${i}"><div class="ov-s">${Book.thumb({ s: 'L', o: e, raw: 1 }, { name: Book.view.name || nm.book })}${e.its[0] ? Book.thumb({ s: 'R', o: e.its[0], e, raw: 1 }, { name: nm.book }) : '<i></i>'}</div><b>${e.h}</b><span>${metas[i] || ''}</span></div>`;
      const H = E.map(cell), add = `<div class="ov-c new"><div class="ov-s">＋ 새 장</div></div>`; const A = H.slice(0, per), C = H.slice(per).concat(add);
      L.innerHTML = `<div class="dx-rh"><span>${nm.book}</span><i>${nm.st}</i></div><div class="ovh"><h1>${nm.st}</h1><em>${E.length}</em></div><div class="ov">${A.join('')}</div>`; R.innerHTML = `<div class="dx-rh"><span style="visibility:hidden">.</span><i>${nm.sub || '한눈에'}</i></div><div class="ovh"><h1>.</h1></div><div class="ov">${C.join('')}</div>`; Book.setShots(L); Book.setShots(R); }"""
    ONTAB = "([k]) => { document.querySelectorAll('.dx-tabs button').forEach(b => b.classList.toggle('on', b.dataset.dst === k)); }"
    if want(2):
        book('idea', '소재 창고', G, '{}'); W("(() => { Book.view.vw = ''; Book.view.eid = Book.view.body.ents[0].id; Book.view.iid = null; Book.zMode(false); })()"); page.wait_for_timeout(500); quiet(); W("document.activeElement.blur()"); page.mouse.move(*OFF); W(LEFT, [T1]); page.wait_for_timeout(300)
        B2 = part(page, BK, 1320, x=40, y=0, nodim=1, cap='그 아이디어만의 한 장이 바로 펴져요'); t0, t9, rp = R(W, '.dx-pg.l .th-i:first-child'), R(W, '.dx-pg.l'), R(W, '.dx-pg.r'); shut()
        book('idea', '소재 창고', SEED5, "{ view: 'plan' }"); page.click('.bv-ln[data-e] .bv-p.lg'); page.wait_for_timeout(400); quiet(); W("document.activeElement.blur()"); page.mouse.move(*OFF); W(PAPER, [T1, {'t': '우산을 돌려주지 않는 남자', 'rh': '적어 둠', 'a': '끌림', 'add': '이어서 떠오른 것'}]); page.wait_for_timeout(200)
        fs, kg = R(W, '.bv-fst .bk-st'), W("(() => { const q = document.querySelector('.bv-fst [data-s=\"ing\"]').getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; })()"); A = part(page, [fs[0] - 30, fs[1] - 22, fs[0] + 560, fs[3] + 20], 760, x=40, y=40, nodim=1, cap='적어 둠의 상세에서'); A['spots'] = [lab(A, kg, (kg[2] - kg[0]) * A['f'] + 188, -4, '[키우는 중]을 누르면', pad=4)]
        B2['y'] = A['y'] + A['h'] + 78; B2['spots'] = [lab(B2, [t0[0] - 30, t0[1], t9[2] - 40, t9[3] - 6], (t9[2] - 40 - t0[0]) * B2['f'] - 236, -112, '쌓아 둔 글이 그대로 있어요', pad=3), lab(B2, [rp[0] + 34, rp[1] + 548, rp[2] - 34, rp[3] - 14], 20, 62, '오른쪽 장에 그림이나 장면을 더 붙여 키워요', pad=3)]
        step(page, W, '2 - 키우는 중은 한 장에 하나', 2, '[키우는 중]을 누르면, 그 아이디어만의 한 장이 돼요', '어디에 둘지 고르는 일은 없어져요. 적어 둠에서 쓰던 그대로 이어서 쓰면 돼요', [A, B2], B2['y'] + B2['h']); shut()
    if want(3):
        book('idea', '소재 창고', G, '{}'); W("(() => { Book.view.vw = ''; Book.view.eid = Book.view.body.ents[0].id; Book.view.iid = null; Book.zMode(false); })()"); page.wait_for_timeout(500); quiet(); W("document.activeElement.blur()"); page.mouse.move(*OFF)
        W(OVER, ['ing', {'book': '소재 창고', 'st': '키우는 중', 'sub': ''}, ['토막 4 · 가지 1 · 오늘', '토막 3 · 가지 1 · 어제', '토막 3 · 어제', '토막 2 · 가지 1 · 12월 25일', '토막 2 · 12월 24일', '토막 2 · 가지 1 · 12월 22일'], 4]); page.wait_for_timeout(500)
        W("([a, b]) => { document.querySelector('.dx-pos').textContent = a; document.querySelector('.dx-hint').textContent = b; }", ['키우는 중', '→ ‘우산을 돌려주지 않는 남자’부터 한 장씩']); page.wait_for_timeout(100)
        p = part(page, BK, 1320, nodim=1); tb, c2, nw = R(W, '.dx-tabs button[data-dst="ing"]'), R(W, '.ov-c[data-k="1"]'), R(W, '.ov-c.new .ov-s')
        p['spots'] = [lab(p, tb, -326, -78, '① 오른쪽 귀에서 [키우는 중]', pad=5), lab(p, c2, 0, -74, '② 누르면 그 장이 펴져요', pad=8), lab(p, nw, 30, (nw[3] - nw[1]) * p['f'] + 22, '새 아이디어는 새 장으로', pad=4)]
        step(page, W, '3 - 장들이 한눈에', 3, '[키우는 중]을 펴면, 장들이 한눈에 보여요', '쓰기로 함과 묵힘도 똑같아요. 장을 끌면 차례가 바뀌고, 오른쪽 귀에 놓으면 단계가 바뀌어요', [p], p['h']); shut()
    Q = "(() => { " + E_ + """ const top = { id: '@top', t: '@', p: 'top' }, st = { id: '@state', t: '@', p: 'state' }, p = h => ({ id: U.uid(), t: 'p', html: h }), D = n => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
      const S = (h, L, x) => E(h, '', {}, [], Object.assign({ fr: { F: [], n: 1 }, z: [top, st, ...L.map(p)] }, x || {})), N = (h, x) => E(h, '', {}, [], Object.assign({ s: 'plan' }, x || {}));
      return [N('고백 장면을 대사 없이 다시 쓰기', { tg: ['3화'], pr: 1, im: 3, due: D(2) }), N('여주 말버릇 하나만 정하기', { tg: ['인물'], pr: 2 }), N('북부 겨울 사진 모으기', { tg: ['자료'] }), N('제목 후보 열 개', { im: 2 }), N('투고처 마감일 확인', { pr: 1, due: D(5) }),
        S('3화 초고 마치기', ['오늘은 첫 장면만. 우산을 접지 않는 데까지.', '막히면 대사부터 지워 보기.'], { pr: 1, im: 3, due: D(3), tg: ['3화'] }), S('남주 시점 외전 한 편', ['여자가 모르는 하루를 쓴다.', '마지막 줄은 본편 1화의 첫 줄과 같게.'], { pr: 2, im: 2 }), S('감정선 표 다시 그리기', ['4화와 7화 사이가 비어 있다.'], { pr: 2 }), S('프롤로그 다듬기', ['끝냄.'], { s: 'done' }), S('팬아트 정리', ['나중에.'], { s: 'hold' })]; })()"""
    TQ = [['12월 26일 밤', '', '대사를 반으로 줄여 본다. 말 대신 손이 움직이게.'], ['어제', '참고할 장면', '장갑을 벗어 주는 데서 얼굴을 보여 주지 않는다. 표정은 독자가 채운다.'], ['오늘', '막힌 곳', '남자가 먼저 말하면 긴장이 풀린다. 여자가 묻고, 남자는 대답을 한 화 미룬다.']]
    PILL = "([S, on]) => `<div class=\"bv-fst\"><div class=\"bk-st\">${S.map(x => `<button type=\"button\" class=\"${x === on ? 'on' : ''}\"${x === on ? ' data-s=\"plan\"' : ''}>${x}</button>`).join('')}</div></div>`"
    if want(4):
        book('quest', '이번 달 퀘스트', Q, "{ view: 'plan' }"); page.wait_for_timeout(300); W("document.activeElement.blur()"); page.mouse.move(*OFF)
        W("() => { const r = document.querySelector('.dx-pg.r'); r.insertAdjacentHTML('beforeend', (" + PILL + ")([['예정', '진행 중', '완료', '미룸'], '예정'])); }"); W(PAPER, [TQ, {'t': '고백 장면을 대사 없이 다시 쓰기', 'rh': '예정', 'a': '무엇부터', 'add': '이어서 떠오른 것'}]); W("() => { const l = document.querySelector('.bv-ln[data-e]'); l.classList.add('sel'); }"); page.wait_for_timeout(300)
        A = part(page, BK, 640, x=40, y=40, nodim=1, cap='예정 — 줄마다 상세가 생겨요'); th = R(W, '.dx-pg.r .th'); A['spots'] = [hole(A, [th[0], th[1] + 14, th[2], th[1] + 392], 3)]; shut()
        book('quest', '이번 달 퀘스트', Q, '{}'); W("(() => { Book.view.vw = ''; Book.view.eid = Book.view.body.ents[5].id; Book.view.iid = null; Book.zMode(false); })()"); page.wait_for_timeout(500); quiet(); W("document.activeElement.blur()"); page.mouse.move(*OFF)
        W(OVER, ['ing', {'book': '이번 달 퀘스트', 'st': '진행 중', 'sub': ''}, ['D-3 · 토막 2 · 오늘', '토막 2 · 어제', '토막 1 · 12월 25일'], 3]); page.wait_for_timeout(500)
        W("([a, b]) => { document.querySelector('.dx-pos').textContent = a; document.querySelector('.dx-hint').textContent = b; }", ['진행 중', '→ ‘3화 초고 마치기’부터 한 장씩']); page.wait_for_timeout(100); C = part(page, BK, 640, x=720, y=40, nodim=1, cap='진행 중 · 완료 · 미룸 — 한눈에'); C['spots'] = [hole(C, [R(W, '.ov')[0], R(W, '.ov')[1], R(W, '.ov')[2], R(W, '.ov')[3]], 5)]
        step(page, W, '4 - 퀘스트도 같은 방식', 4, '퀘스트도 같은 방식이에요', '예정에는 타래로 쌓고, 진행 중부터는 퀘스트 하나가 한 장. 기한 · 우선도 · 중요도는 지금 그대로예요', [A, C], A['h'] + 40); shut()
    b.close()
