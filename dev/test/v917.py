# v9.17 시험 — 책 다듬기 5단계: 목록을 다른 틀에도
#   작가 12/25 15:26 ‘참고로 위에 적은 목록 느낌은 구상 같은 다른 견본에도 있었으면 합니다’(위에 적은 것 = 퀘스트의 ‘정신없이 적어 둘 수 있는’ 쪽과 목록)
#   ① 틀 여섯 모두 — 귀의 [목록] · 묶는 법 · 줄의 모양이 틀마다 · 색인 귀의 글자와 번호는 그대로 · ← →의 차례
#   ② 구상 노트의 적어 둔 씨앗 — 새 책은 쓰는 줄부터 · 쓰고 Enter · #태그 · ‘봄까지만’을 날짜로 읽지 않음 · 줄에 붙는 것은 태그와 끌림만 · 우클릭   ③ 무엇이 끌리나 — 끌어다 놓기(칸 · 이름 위) · 옮기기 · 빼기 · 눌러서
#   ④ 키우기 — [키우기] · 쓰기 시작하면 저절로 · 가지를 더해도 · 단계 이름 넷 · 귀에 끌어 놓기   ⑤ 씨앗 목록 — 쓰기로 함이 맨 위 · 묵힘은 접힘 · 둘째 줄(왜 끌리나 · 가지) · 별표는 마지막 낱말에 · 끌림 · 갈래 · 태그
#   ⑥ 인물 잡지 — 얼굴 카드 두 줄 · 갈래로 묶기(남주와 여주가 나란히) · 그림이 없으면 첫 글자 · 프로필 앞 두 값 · ↑↓는 눈에 보이는 아래로 · 오른쪽은 얼굴부터 · 순간을 누르면 그 장 · 갈래 바꾸기(끌기 · 우클릭)
#   ⑦ 사전 — 여백의 첫소리 · 맨 아래 적는 줄(제자리로 들어감 · 여러 줄 · 쓰다 만 글이 남음 · 한글 조합)   ⑧ 잡지 · 빈 책 — 차례 번호 · 끌어서 차례 바꾸기 · 그림
#   ⑨ 태그 — 상태가 없는 틀의 쪽에서는 붙인 것만 보임 · ⋯ 메뉴의 ‘태그…’ · 거르기   ⑩ 표지 — 구상 노트의 단계 표와 끌림 · 바로 적기 · 줄을 누르면   ⑪ 틀 바꾸기 — 보던 자리에 · 예정이던 것도 한 장씩 넘겨짐 · 접은 묶음이 섞이지 않음
#   ⑫ 저장 · 다시 펼침 · 부르는 이름을 바꾼 책 · 저장소의 나쁜 값   ⑬ 좁은 화면 · 어두운 화면 · 콘솔 오류 없음
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
exec(open(os.path.join(HERE, 'v916.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
install_routes = _routes0   # 여기서는 앱이 여는 그대로(책을 펴면 첫 쪽부터 — 목록을 볼 때는 { view: 'list' })
G_ = "const E = (h, k, f, its, x) => Object.assign({ id: U.uid(), h, k: k || '', f: f || {}, its: (its || []).map(i => Object.assign({ id: U.uid(), f: {}, at: Date.now() }, i)), at: Date.now() }, x || {}), P = (h, x) => E(h, '', {}, [], Object.assign({ s: 'plan' }, x)), im = (a, b) => ({ g: [a, b, 160] });"
IDEA = "(() => { %s return [E('계약 결혼인데, 계약서를 쓴 쪽이 조항을 하나씩 어긴다', '소재', { mean: '규칙이 있어야 어기는 맛이 있다.' }, [{ t: '만약에 — 첫 조항이', im: im('#5B4B3A', '#D8C3A5') }, { t: '만약에 — 모른 척' }], { st: 1, s: 'done', im: 3, tg: ['계약결혼'] }), E('편지가 늘 한 화 늦게 도착한다', '장치', { mean: '독자가 먼저 안다.' }, [{ t: '누군가의 손이라면' }], { im: 2, tg: ['엇갈림'] }), E('먼저 반한 쪽이 끝까지 아닌 척한다', '소재', {}, [{ t: '친구만 안다면' }], { im: 3 }), P('기억을 잃은 척하는 쪽', { im: 3 }), P('봄까지만 함께 살기로 했다', { im: 1, tg: ['계약결혼'] }), P('잘못 배달된 청첩장 두 장'), E('회귀한 사람이 둘이다', '장치', {}, [], { s: 'hold' })]; })()" % G_
PEOPLE = "(() => { %s const pf = (a, b, c) => [{ k: '나이', v: a }, { k: '하는 일', v: b }, { k: '말버릇', v: c || '' }]; return [E('카일', '남주', { mean: '말수가 적다.', prof: pf('스물일곱', '북부 대공', '먼저 가지.'), say: '먼저 가지.' }, [{ t: '장갑을 벗어 준다', im: im('#5B4B3A', '#D8C3A5') }, { t: '이름을 부른다' }], { st: 1, c: im('#1F2A44', '#93A4C4') }), E('세라', '여주', { mean: '온실의 주인.', prof: pf('스물넷', '온실 관리인') }, [{ t: '장갑을 돌려주지 않는다', im: im('#2F5A46', '#B9D3BF') }], { tg: ['온실'] }), E('테오', '조연', { mean: '집사.', prof: pf('쉰둘', '저택의 집사') }), E('헬렌', '조연', { mean: '언니.' }), E('이사벨', '조연', { prof: pf('', '황녀') })]; })()" % G_
DICT = "(() => { %s return [['손끝', '몸짓', '닿기 직전의 한 박자.', 1], ['우산', '물건', '거리가 정해진다.', 1], ['가을', '때', ''], ['손수건', '물건', '돌려주러 가는 길.'], ['호칭', '말', '', 1], ['ending', '', '']].map(([h, k, m, p]) => E(h, k, m ? { mean: m } : {}, p ? [{ t: '보기 하나', im: im('#5B4B3A', '#D8C3A5') }] : [])); })()" % G_
MAG = "(() => { %s return [['말하지 않는 고백', '만화', '고백하는 사람이 아무도 말하지 않는다.', 1], ['싸운 다음 날의 도시락', '드라마', '화해의 말 없이.', 1], ['빗소리로 끝나는 첫 화', '만화', '', 0]].map(([h, k, m, p]) => E(h, k, m ? { mean: m, body2: '가나다라 '.repeat(300) } : {}, p ? [{ t: '도판 하나', im: im('#B8793A', '#F0DDB8') }] : [])); })()" % G_
FREE = "(() => { %s return [E('약속들', '원고', { mean: '셋 남았다.' }, [{ t: '하나' }]), E('저택 구조', '설정'), E('축제 날', '설정', { mean: '해 뜰 때부터.' })]; })()" % G_
SEED = {'idea': IDEA, 'people': PEOPLE, 'dict': DICT, 'mag': MAG, 'free': FREE}
MD = "[...document.querySelectorAll('.bv-md button')].map(b => b.textContent + (b.classList.contains('on') ? '*' : ''))"
RW = "[...document.querySelectorAll('.dx-pg.l .bv-row')].map(r => r.querySelector('.bv-tt b').textContent)"
SELH = "(document.querySelector('.bv-row.sel .bv-tt b') || {}).textContent"
H1 = "(document.querySelector('.bv-h1') || {}).textContent"
RT = "(document.querySelector('.bv-ct') || {}).textContent"
def make(page, W, z, tpl, nm, open_=True):
    w = W("([z, t, n, s]) => Book.create(z, t, { open: false, name: n, ents: eval(s) })", [z, tpl, nm, SEED[tpl]]); page.wait_for_timeout(350)
    if open_: W("(w) => { Book.open(w, { view: 'list' }); }", w); page.wait_for_timeout(700)
    return w
def shut(page, W): W("Book.close()"); page.wait_for_timeout(250)
def rsel(page, h): return f".dx-pg.l .bv-row[data-e=\"{row(page, h)}\"]"
def rpick(page, h): page.click(rsel(page, h), position={'x': 60, 'y': 14}); page.wait_for_timeout(180)

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1456, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP); W(RGB)
    check('판 표시 = 지금 판(v9.17 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')][:2] >= [9, 17], W("VERSION"))
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(600); z = W("Canvas.curZone().id")

    # ---------- ① 틀 여섯 모두 ----------
    WANT = {'idea': ('씨앗 목록', ['상태*', '끌림', '갈래', '태그']), 'people': ('인물 목록', ['갈래*', '가나다', '태그']), 'dict': ('낱말 목록', ['가나다*', '갈래', '태그']), 'mag': ('꼭지 목록', ['실린 차례*', '갈래', '태그']), 'free': ('쪽 목록', ['적은 차례*', '갈래', '태그'])}
    BK_, got = {}, {}
    for t in ('idea', 'people', 'dict', 'mag', 'free'):
        BK_[t] = make(page, W, z, t, '목록 ' + t); got[t] = [W(VW), W(H1), W(MD), W("(() => { const b = document.querySelector('.dx-tabs button'); return [b.dataset.vw, b.classList.contains('on'), document.querySelectorAll('.dx-tabs button.on').length]; })()"), W("!!document.querySelector('.bv-row.sel') && document.querySelector('.bv-row.sel .bv-tt b').textContent === document.querySelector('.bv-ct').textContent"), W("!!document.querySelector('.dx-pg.l .bv-nl .bv-nw')")]; shut(page, W)
    bad = {t: g for t, g in got.items() if g != ['list', WANT[t][0], WANT[t][1], ['list', True, 1], True, t != 'idea']}
    check('① 어느 틀이든 [목록]이 있음 — 제목 · 묶는 법 · 오른쪽 귀의 [목록] · 맨 위의 것이 골라져 오른쪽에 · 맨 아래 적는 줄(구상 노트는 쏟아 적는 쪽이 따로)', not bad, bad)
    W("(w) => { Book.open(w, { view: 'list' }); }", BK_['dict']); page.wait_for_timeout(600); tb = W("[...document.querySelectorAll('.dx-tabs button')].map(b => b.textContent)"); seq = []
    for k in ('ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft'): page.keyboard.press(k); page.wait_for_timeout(220); seq.append(W(PS))
    check('① 사전의 귀 = 목록 + 첫소리 그대로 · ← → 는 목록 → 낱말 하나씩(가나다), 거꾸로 오면 목록에서 멈춤', tb[:3] == ['목록', 'ㄱ', 'ㄴ'] and tb[-1] == 'A' and seq == ['가을', '손끝 ① / ①', '가을', '낱말 목록', '낱말 목록'], [tb, seq])
    page.click('.dx-tabs [data-c="ㅎ"]'); page.wait_for_timeout(250); a1 = [W(VW), W("document.querySelector('.dx-h1').textContent")]; page.click('.dx-tabs [data-vw="list"]'); page.wait_for_timeout(250)
    check('① 귀의 글자를 누르면 그 낱말로 · [목록]으로 돌아오면 보던 것이 골라져 있음', a1 == ['', '호칭'] and W(VW) == 'list' and W(SELH) == '호칭', [a1, W(SELH)]); shut(page, W)

    # ---------- ② 적어 둔 씨앗 ----------
    w = W("(z) => Book.create(z, 'idea', { name: '소재 창고' })", z); page.wait_for_timeout(1000)
    e0 = [W(VW), W(H1), 'bv-nw' in W(ACT)[0], W("document.querySelector('.bv-tip').textContent"), W("document.querySelector('.bv-h2').textContent"), W("document.querySelector('.bv-map0').textContent"), [x[0] for x in W(IXT)]]
    check('② 새 구상 노트 — ‘적어 둔 씨앗’에서 시작하고 바로 적히게 커서가 있음 · 귀 다섯 · 오른쪽은 ‘무엇이 끌리나’', e0[:3] == ['plan', '적어 둔 씨앗', True] and '#짝사랑' in e0[3] and '기한' not in e0[3] and e0[4] == '무엇이 끌리나' and e0[6] == ['목록', '적어둠', '키우는중', '쓰기로함', '묵힘'], e0)
    L0 = ['봄까지만 함께 살기로 했다', '금요일까지 기다리기로 한 약혼 #계약결혼', '12/25까지 말하지 않기로', '우산을 돌려주지 않는 사람 #짝사랑 #비', '사흘 안에 떠나는 사람']
    for t in L0: page.keyboard.type(t); page.keyboard.press('Enter'); page.wait_for_timeout(60)
    s2 = W(ES); check('② 쓰고 Enter — ‘까지 · 안에’를 날짜로 읽지 않고 글 그대로 · #태그만 붙음 · 단계는 적어 둠', s2 == [['봄까지만 함께 살기로 했다', 'plan', '', 0, 0, ''], ['금요일까지 기다리기로 한 약혼', 'plan', '', 0, 0, '계약결혼'], ['12/25까지 말하지 않기로', 'plan', '', 0, 0, ''], ['우산을 돌려주지 않는 사람', 'plan', '', 0, 0, '짝사랑/비'], ['사흘 안에 떠나는 사람', 'plan', '', 0, 0, '']], s2)
    paste(page, '- 온실에서만 반말하는 사이\n- 잘못 배달된 청첩장 내일까지\n'); t2 = W(TOAST); check('② 여러 줄 붙여넣기 — 줄마다 하나(날짜는 그대로) · 알림', W(LN)[-2:] == ['온실에서만 반말하는 사이', '잘못 배달된 청첩장 내일까지'] and '2줄을 적어 두었어요' in t2, [W(LN), t2])
    page.fill(f".bv-ln:nth-child({ln(page, '사흘 안에 떠나는 사람')}) .bv-t", '사흘 안에 떠나는 사람 #이별 모레까지'); page.keyboard.press('Tab'); page.wait_for_timeout(200)
    check('② 있던 줄에 덧붙여도 태그만', W(ONE, '사흘 안에 떠나는 사람 모레까지') == ['plan', '', 0, 0, '이별'], W(ES))
    page.hover(f".bv-ln:nth-child(1)"); page.wait_for_timeout(120); sl = W("[...document.querySelectorAll('.bv-ln:nth-child(1) .bv-p')].map(x => x.className.replace(/bv-p| no|\\s/g, ''))"); pp(page, L0[0], 'im'); hm = W("document.querySelector('body > .menu').innerText"); mi = menu_txt(W); pick(page, '자꾸 생각난다')
    check('② 줄 끝에 붙는 것은 긴 글 · 태그 · 끌림뿐 — 끌림은 세 가지(꼭 쓰고 싶다 · 자꾸 생각난다 · 적어만 둔다)', sl == ['lg', 'tg', 'im'] and '끌림' in hm and mi[:3] == ['꼭 쓰고 싶다', '자꾸 생각난다', '적어만 둔다'] and W(ONE, L0[0])[4 - 1 + 0:4] == [2], [sl, mi, W(ONE, L0[0])])
    page.click(f".bv-ln:nth-child({ln(page, L0[0])}) .bv-t", button='right'); page.wait_for_timeout(300); mr = W("[...document.querySelectorAll('body > .menu > button')].map(b => (b.querySelector('span') || b).textContent)"); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('② 우클릭 — 이 틀에 있는 것만(기한 · 우선도 없음)', [x for x in mr] == ['상태', '끌림', '태그…', '위에 빈칸 넣기', '상세 쓰기', '펼쳐서 쓰기', '별표', '지우기'], mr)

    # ---------- ③ 무엇이 끌리나 ----------
    PULL = "[...document.querySelectorAll('.bv-slip')].map(x => [x.querySelector('span').textContent, x.closest('.bv-cell').dataset.im])"
    cl = lambda m: mid(rect(page, f'.bv-lv.l{m} .bv-cell'), .5, .75)
    ov = drag(page, grip(page, '우산을 돌려주지 않는 사람'), cl(3), hold="[document.querySelectorAll('.bv-cell.over').length, document.querySelector('.bv-cell.over').dataset.im, document.querySelector('.zb-ghost').textContent]")
    drag(page, grip(page, '온실에서만 반말하는 사이'), mid(rect(page, '.bv-lv.l3 .n')))
    check('③ 줄을 끌어 단에 놓기 — 켜지고, 이름(‘꼭 쓰고 싶다’) 위에 놓아도 됨 · 우선도는 생기지 않음', ov == [1, '3', '우산을 돌려주지 않는 사람'] and sorted(W(PULL)) == sorted([['봄까지만 함께 살기로 했다', '2'], ['우산을 돌려주지 않는 사람', '3'], ['온실에서만 반말하는 사이', '3']]) and W("Book.view.body.ents.every(e => !('pr' in e))") and W("document.querySelector('.dx-pg.r .dx-rh span').textContent") == '3 / 7', [ov, W(PULL)])
    drag(page, mid(rect(page, '.bv-lv.l2 .bv-slip')), cl(1)); k1 = W(ONE, L0[0])[3]; L_ = rect(page, '.dx-pg.l .bv-pad'); drag(page, mid(rect(page, '.bv-lv.l1 .bv-slip')), (L_[0] + 220, L_[1] + L_[3] * .85)); k2 = W("(h) => 'im' in Book.view.body.ents.find(e => e.h === h)", L0[0])
    check('③ 쪽지를 다른 단으로 · 왼쪽 공책으로 도로 끌면 비워짐', k1 == 1 and k2 is False, [k1, k2])
    page.click(f".bv-ln:nth-child({ln(page, L0[0])}) .bv-t"); page.wait_for_timeout(120); page.mouse.click(*cl(1)); page.wait_for_timeout(220); check('③ 줄을 고른 채 단을 눌러도(손가락)', W(ONE, L0[0])[3] == 1, W(ONE, L0[0]))

    # ---------- ④ 키우기 ----------
    W("document.activeElement.blur()"); tab(page, 'list'); g0 = W(GS); rpick(page, '우산을 돌려주지 않는 사람'); b4 = W("[...document.querySelectorAll('.bv-cft button')].map(x => x.textContent)"); ns = W("[...document.querySelectorAll('.dx-pg.r .bk-st button')].map(x => x.textContent)")
    page.click('.bv-cft [data-start]'); page.wait_for_timeout(350); k4 = [W(VW), W("document.querySelector('.dx-h1').textContent"), W(ONE, '우산을 돌려주지 않는 사람')[0], W("document.activeElement.closest('.bk-fd') && document.activeElement.closest('.bk-fd').dataset.f")]
    check('④ 적어 둔 씨앗의 오른쪽은 [키우기] 하나 → 펼쳐지고 ‘키우는 중’ · 커서는 ‘왜 끌리나’에', [x[0] for x in g0] == ['적어 둠'] and b4 == ['키우기'] and ns == ['적어 둠', '키우는 중', '쓰기로 함', '묵힘'] and k4 == ['', '우산을 돌려주지 않는 사람', 'ing', 'mean'], [g0, b4, ns, k4])
    page.keyboard.type('돌려줄 날을 미루는 것이 곧 고백.'); tab(page, 'list'); rpick(page, '12/25까지 말하지 않기로'); page.dblclick(rsel(page, '12/25까지 말하지 않기로') + ' .bv-tt'); page.wait_for_timeout(350); st0 = W("document.querySelector('.dx-pg.l .bk-st .on').textContent")
    page.click('.dx-pg.l .k-lead [data-v]'); page.keyboard.type('크리스마스에 밝혀지는 비밀'); page.wait_for_timeout(950); st1 = [W("document.querySelector('.dx-pg.l .bk-st .on').textContent"), W("(() => { const a = document.activeElement; return [a.value, a.selectionStart]; })()"), W(IXT)[2]]
    check('④ 그냥 펼쳐서 써도 — 쓰기 시작하면 저절로 ‘키우는 중’(쓰던 커서는 그대로 · 귀의 수도)', st0 == '적어 둠' and st1[0] == '키우는 중' and st1[1] == ['크리스마스에 밝혀지는 비밀', 14] and st1[2] == ['키우는중', '2', True], [st0, st1])
    tab(page, 'list'); page.dblclick(rsel(page, '온실에서만 반말하는 사이') + ' .bv-tt'); page.wait_for_timeout(350); page.click('.dx-pg.l .bk-addit'); page.wait_for_timeout(350); check('④ 가지를 하나 더해도 ‘키우는 중’', W(ONE, '온실에서만 반말하는 사이')[0] == 'ing' and W("document.querySelector('.dx-pg.l .bk-st .on').textContent") == '키우는 중', W(ONE, '온실에서만 반말하는 사이'))
    st2 = W("[...document.querySelectorAll('.dx-pg.l .bv-st .c > b')].map(b => b.textContent)"); page.click('.dx-pg.l .bv-st [data-ps="im:2"]'); page.wait_for_timeout(200); page.click('.dx-pg.l .bk-st [data-s="done"]'); page.wait_for_timeout(250); rh = W("document.querySelector('.dx-pg.l .dx-rh i').textContent")
    check('④ 펼친 쪽 — 단계와 두 칸(끌림 · 태그) · ‘쓰기로 함’', st2 == ['끌림', '태그'] and W(ONE, '온실에서만 반말하는 사이')[:4] == ['done', '', 0, 2] and '쓰기로 함' in rh, [st2, W(ONE, '온실에서만 반말하는 사이'), rh])
    page.click('.dx-pg.l .dx-h1'); page.keyboard.press('End'); page.keyboard.type(' #비밀 내일까지'); page.keyboard.press('Enter'); page.wait_for_timeout(300); check('④ 이름에 쓴 #태그는 알아듣고 날짜는 글로', W(ONE, '온실에서만 반말하는 사이 내일까지')[1:] == ['', 0, 2, '비밀'], W(ES))
    tab(page, 'plan'); dr = drag(page, grip(page, '봄까지만 함께 살기로 했다'), mid(rect(page, '.dx-tabs [data-dst="hold"]')), hold="[...document.querySelectorAll('.dx-tabs button.over')].map(b => b.dataset.dst)"); t4 = W(TST)
    check('④ 줄을 [묵힘] 귀에 끌어다 놓기 — 알림에 되돌리기', dr == ['hold'] and W(ONE, '봄까지만 함께 살기로 했다')[0] == 'hold' and t4 and '묵힘' in t4[0] and '되돌리기' in t4[1], [dr, t4]); shut(page, W)

    # ---------- ⑤ 씨앗 목록 ----------
    W("(w) => { Book.open(w, { view: 'list' }); }", BK_['idea']); page.wait_for_timeout(700); g5 = W(GS)
    check('⑤ 상태 — 쓰기로 함 → 키우는 중 → 적어 둠 → 묵힘(접힘) · 윗줄의 수', [[x[0], x[1], len(x[2])] for x in g5] == [['쓰기로 함', 1, 1], ['키우는 중', 2, 2], ['적어 둠', 3, 3], ['묵힘', 1, 0]] and W("document.querySelector('.dx-sub').textContent") == '쓰기로 함 1 · 키우는 중 2 · 적어 둠 3 · 묵힘 1', [g5, W("document.querySelector('.dx-sub').textContent")])
    L2 = W("[...document.querySelectorAll('.bv-row')].map(r => [r.querySelector('.bv-l2 em') ? r.querySelector('.bv-l2 em').textContent : null, r.querySelector('.bv-its') ? r.querySelector('.bv-its').textContent : null])")
    check('⑤ 둘째 줄 — 왜 끌리나(없으면 첫 가지)와 가지 수 · 적어 두기만 한 것은 한 줄', L2 == [['규칙이 있어야 어기는 맛이 있다.', '가지 2'], ['독자가 먼저 안다.', '가지 1'], ['친구만 안다면', '가지 1'], [None, None], [None, None], [None, None]], L2)
    sr = W("(() => { const b = document.querySelector('.bv-row .bv-tt b'), s = b.querySelector('.bv-sr').getBoundingClientRect(), n = b.querySelector('.nw').getBoundingClientRect(); return [Math.abs((s.top + s.bottom) / 2 - (n.top + n.bottom) / 2) < 8, b.querySelector('.nw').getClientRects().length]; })()")
    check('⑤ 별표는 마지막 낱말 옆에(별만 아랫줄로 떨어지지 않음)', sr == [True, 1], sr)
    mode(page, 'im'); g1 = [[x[0], x[2]] for x in W(GS)]; mode(page, 'k'); g2 = [[x[0], x[1]] for x in W(GS)]; mode(page, 'tg'); g3 = [[x[0], x[1]] for x in W(GS)]
    check('⑤ 끌림으로(쓰기로 함 → 키우는 중 → 적어 둠 차례) · 갈래로 · 태그로 — 묵힘은 늘 맨 뒤', g1 == [['꼭 쓰고 싶다', ['계약 결혼인데, 계약서를 쓴 쪽이 조항을 하나씩 어긴다', '먼저 반한 쪽이 끝까지 아닌 척한다', '기억을 잃은 척하는 쪽']], ['자꾸 생각난다', ['편지가 늘 한 화 늦게 도착한다']], ['적어만 둔다', ['봄까지만 함께 살기로 했다']], ['아직', ['잘못 배달된 청첩장 두 장']], ['묵힘', []]] and g2 == [['소재', 2], ['장치', 1], ['갈래 없음', 3], ['묵힘', 1]] and g3 == [['#계약결혼', 2], ['#엇갈림', 1], ['태그 없음', 3], ['묵힘', 1]], [g1, g2, g3])
    mode(page, 'im'); dg = drag(page, mid(rect(page, rsel(page, '잘못 배달된 청첩장 두 장')), .4), mid(rect(page, '.bv-g[data-g="im2"] .bv-ol'), .4), hold="[...document.querySelectorAll('.bv-g.over')].map(g => g.dataset.g)"); mode(page, 'k'); drag(page, mid(rect(page, rsel(page, '잘못 배달된 청첩장 두 장')), .4), mid(rect(page, '.bv-g[data-g="k:장치"] .bv-ol'), .4))
    check('⑤ 다른 묶음에 끌어다 놓으면 끌림이 · 갈래가 바뀜', dg == ['im2'] and W("(() => { const e = Book.view.body.ents.find(x => x.h === '잘못 배달된 청첩장 두 장'); return [e.im, e.k]; })()") == [2, '장치'], [dg, W("Book.view.body.ents.map(e => [e.h, e.im, e.k])")])
    mode(page, 'state'); drag(page, mid(rect(page, rsel(page, '기억을 잃은 척하는 쪽')), .4), mid(rect(page, '.bv-g[data-g="done"] .bv-ol'), .4)); check('⑤ 상태 묶음에 놓으면 단계가', W(ONE, '기억을 잃은 척하는 쪽')[0] == 'done', W(ONE, '기억을 잃은 척하는 쪽'))
    rpick(page, '편지가 늘 한 화 늦게 도착한다'); r5 = W("(() => { const R = document.querySelector('.dx-pg.r'); return [[...R.querySelectorAll('.bv-cfs .dx-cap')].map(x => x.firstChild.textContent), [...R.querySelectorAll('.bv-il span')].map(x => x.textContent), [...R.querySelectorAll('.bv-cft button')].map(x => x.textContent)]; })()"); page.click('.dx-pg.r .bv-il button'); page.wait_for_timeout(350)
    check('⑤ 오른쪽 — 왜 끌리나 · 가지 목록 → 가지를 누르면 그 장이 펼쳐짐', r5 == [['왜 끌리나', '가지'], ['누군가의 손이라면'], ['펼쳐서 쓰기']] and W(VW) == '' and W("document.querySelector('.dx-pg.r .dx-t').value") == '누군가의 손이라면', [r5, W(VW)]); shut(page, W)

    # ---------- ⑥ 인물 잡지 ----------
    W("(w) => { Book.open(w, { view: 'list' }); }", BK_['people']); page.wait_for_timeout(700)
    p1 = W("[...document.querySelectorAll('.bv-g')].map(g => { const r = g.getBoundingClientRect(); return [g.querySelector('.bv-gh > b').textContent, Math.round(r.left), Math.round(r.top), Math.round(r.width)]; })"); pl = rect(page, '.dx-pg.l .bv-gs')
    check('⑥ 갈래로 묶임 — 남주와 여주가 반쪽씩 나란히 · 조연 셋은 한 줄 가득', [x[0] for x in p1] == ['남주', '여주', '조연'] and p1[0][2] == p1[1][2] and p1[1][1] > p1[0][1] + 200 and p1[0][3] < pl[2] * .56 and p1[2][3] > pl[2] * .95, p1)
    c6 = W("[...document.querySelectorAll('.bv-row')].map(r => { const f = r.querySelector('.bv-fc'), q = r.getBoundingClientRect(); return [r.querySelector('b').textContent, f.querySelector('.bk-grad, img') ? '그림' : f.textContent, (r.querySelector('.p') || {}).textContent || '', (r.querySelector('em') || {}).textContent || '', [...r.querySelectorAll('.g .bv-tg')].map(x => x.textContent).join(' '), !!r.querySelector('.bv-kk'), Math.round(q.left), Math.round(q.top)]; })")
    check('⑥ 카드 — 얼굴(없으면 순간의 그림 · 그것도 없으면 이름 첫 글자) · 프로필 앞 두 값 · 한 줄 소개 · 태그', [x[:6] for x in c6] == [['카일', '그림', '스물일곱 · 북부 대공', '말수가 적다.', '', False], ['세라', '그림', '스물넷 · 온실 관리인', '온실의 주인.', '#온실', False], ['이사벨', '이', '황녀', '', '', False], ['테오', '테', '쉰둘 · 저택의 집사', '집사.', '', False], ['헬렌', '헬', '', '언니.', '', False]] and c6[2][7] == c6[3][7] and c6[3][6] > c6[2][6] + 200 and c6[4][7] > c6[2][7], c6)
    rpick(page, '카일'); sq = []
    for k in ('ArrowDown', 'ArrowDown', 'ArrowUp', 'ArrowUp'): page.keyboard.press(k); page.wait_for_timeout(130); sq.append(W(SELH))
    check('⑥ ↑ ↓ 는 눈에 보이는 바로 아래 · 위의 카드로', sq == ['이사벨', '헬렌', '이사벨', '카일'], sq)
    r6 = W("(() => { const R = document.querySelector('.dx-pg.r'); return [!!R.querySelector('.bv-pf > .bv-fc .bk-grad'), [...R.querySelectorAll('.dx-cap')].map(x => x.firstChild.textContent), [...R.querySelectorAll('.bv-tb.one > div')].map(x => x.textContent), (R.querySelector('p.quote') || {}).textContent, R.querySelectorAll('textarea, [contenteditable]').length, !!R.querySelector('.bv-tga.w')]; })()")
    check('⑥ 오른쪽 — 얼굴 · 한 줄 소개 · 프로필 · 한마디 · 순간 · 태그 붙이는 자리', r6 == [True, ['한 줄 소개', '프로필', '한마디', '순간'], ['나이스물일곱', '하는 일북부 대공', '말버릇먼저 가지.'], '먼저 가지.', 0, True], r6)
    page.click('.dx-pg.r .bv-il li:nth-child(2) button'); page.wait_for_timeout(350); s6 = [W("document.querySelector('.dx-h1').textContent"), W("document.querySelector('.dx-pg.r .dx-t').value")]; page.click('.dx-tabs [data-vw="list"]'); page.wait_for_timeout(250); check('⑥ 순간을 누르면 그 장으로', s6 == ['카일', '이름을 부른다'], s6)
    dk = drag(page, mid(rect(page, rsel(page, '헬렌')), .6), mid(rect(page, '.bv-g[data-g="k:여주"] .bv-ol')), hold="[...document.querySelectorAll('.bv-g.over')].map(g => g.dataset.g)"); page.click(rsel(page, '테오'), button='right', position={'x': 60, 'y': 14}); page.wait_for_timeout(300); m6 = W("[...document.querySelectorAll('body > .menu > button')].map(b => (b.querySelector('span') || b).textContent)"); page.hover('body > .menu button:has-text("갈래")'); page.wait_for_timeout(350); km = menu_txt(W); page.locator('.menu button:has-text("남주")').last.click(); page.wait_for_timeout(350)
    check('⑥ 갈래 바꾸기 — 다른 묶음에 끌어다 놓기 · 우클릭의 갈래(쓰던 갈래 중에서)', dk == ['k:여주'] and m6 == ['갈래', '태그…', '상세 쓰기', '펼쳐서 쓰기', '별표', '지우기'] and W("Object.fromEntries(Book.view.body.ents.map(e => [e.h, e.k || '']))") == {'카일': '남주', '세라': '여주', '테오': '남주', '헬렌': '여주', '이사벨': '조연'}, [dk, m6, km, W("Book.view.body.ents.map(e => [e.h, e.k])")])
    mode(page, 'abc'); a6 = [W(RW), W("document.querySelectorAll('.bv-gh').length"), W("[...document.querySelectorAll('.bv-row .bv-kk')].map(x => x.textContent)[0]")]; check('⑥ 가나다 — 묶음 머리 없이 · 이름 옆에 갈래', a6 == [['세라', '이사벨', '카일', '테오', '헬렌'], 0, '「여주」'], a6)
    page.click('.dx-pg.l .bv-nw'); page.keyboard.type('레온 #기사'); page.keyboard.press('Enter'); page.wait_for_timeout(300); n6 = [W(RW), W(SELH), W(RT), W("(() => { const e = Book.view.body.ents.find(x => x.h === '레온'); return [e.tg, 's' in e]; })()"), 'bv-nw' in W(ACT)[0]]
    check('⑥ 맨 아래 줄에 쓰고 Enter — 가나다의 제자리로 들어가고 골라짐 · #태그 · 단계는 안 붙음 · 커서는 그대로', n6 == [['레온', '세라', '이사벨', '카일', '테오', '헬렌'], '레온', '레온', [['기사'], False], True], n6); shut(page, W)
    w9 = W("(z) => Book.create(z, 'people', { open: false, name: '갈래 없는 책', ents: [{ id: 'q1', h: '하나', f: {}, its: [] }, { id: 'q2', h: '가온', f: {}, its: [] }] })", z); page.wait_for_timeout(300); W("(w) => { Book.open(w, { view: 'list' }); }", w9); page.wait_for_timeout(600); check('⑥ 갈래를 아직 안 적은 책은 가나다부터', '가나다*' in W(MD) and W(RW) == ['가온', '하나'], [W(MD), W(RW)]); shut(page, W)

    # ---------- ⑦ 사전 ----------
    W("(w) => { Book.open(w, { view: 'list' }); }", BK_['dict']); page.wait_for_timeout(700)
    d7 = W("[...document.querySelectorAll('.bv-row')].map(r => [r.querySelector('.bv-gu').textContent, r.querySelector('b').textContent, (r.querySelector('.bv-kk') || {}).textContent || '', (r.querySelector('em') || {}).textContent || '', (r.querySelector('.bv-its') || {}).textContent || '', !!r.querySelector('.bv-th .bk-grad')])")
    check('⑦ 여백에 첫소리(바뀔 때만) · 낱말 「갈래」 뜻 · 보기 수 · 작은 그림', d7 == [['ㄱ', '가을', '「때」', '', '', False], ['ㅅ', '손끝', '「몸짓」', '닿기 직전의 한 박자.', '보기 1', True], ['', '손수건', '「물건」', '돌려주러 가는 길.', '', False], ['ㅇ', '우산', '「물건」', '거리가 정해진다.', '보기 1', True], ['ㅎ', '호칭', '「말」', '', '보기 1', True], ['A', 'ending', '', '', '', False]], d7)
    page.click('.dx-pg.l .bv-nw'); page.keyboard.type('쓰다 만 낱'); rpick(page, '우산'); k7 = [W(RT), W("document.querySelector('.dx-pg.l .bv-nw').value"), len(W(RW))]; page.click('.dx-pg.r .bv-cft [data-open]'); page.wait_for_timeout(350); k8 = [W("document.querySelector('.dx-h1').textContent"), W("Book.view.body.ents.map(e => e.h)")[-1]]
    check('⑦ 쓰다가 다른 줄을 눌러도 — 그 줄이 골라지고 쓰던 글은 그대로 · 쪽을 떠날 때 하나로 적힘(잃지 않음)', k7 == ['우산', '쓰다 만 낱', 6] and k8 == ['우산', '쓰다 만 낱'], [k7, k8])
    page.click('.dx-tabs [data-vw="list"]'); page.wait_for_timeout(250); page.click('.dx-pg.l .bv-nw'); paste(page, '1. 목도리\n2. 찻잔 #겨울\n\n- 이마'); ta = W(TOAST); check('⑦ 여러 줄을 붙여넣으면 줄마다 하나 — 모두 제자리로 · 알림', W(RW) == ['가을', '목도리', '손끝', '손수건', '쓰다 만 낱', '우산', '이마', '찻잔', '호칭', 'ending'] and '3줄을 적었어요' in ta, [W(RW), ta])
    page.click('.bv-tf [data-tf="겨울"]'); page.wait_for_timeout(200); f7 = W(RW); page.click('.dx-pg.l .bv-nw'); page.keyboard.type('거리'); page.keyboard.press('Enter'); page.wait_for_timeout(300); check('⑦ 태그로 거르기 · 거른 채로 새로 적으면 다 보기로(적은 것이 안 보이지 않게)', f7 == ['찻잔'] and '거리' in W(RW) and len(W(RW)) == 11, [f7, W(RW)])
    page.click('.dx-pg.l .bv-nw'); c7 = W("""(() => { const t = document.querySelector('.dx-pg.l .bv-nw'), K = (o) => t.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ bubbles: true, cancelable: true, key: 'Enter' }, o))); t.value = '한글'; t.dispatchEvent(new InputEvent('input', { bubbles: true })); K({ isComposing: true, keyCode: 229 }); const a = Book.view.body.ents.length; K({ keyCode: 13 }); return [Book.view.body.ents.length - a, document.querySelector('.dx-pg.l .bv-nw').value]; })()"""); check('⑦ 한글 조합 중의 Enter는 글자를 맺기만 · 그다음 Enter에 적힘', c7 == [1, ''], c7)
    page.keyboard.press('ArrowUp'); page.wait_for_timeout(150); u7 = W("document.activeElement.matches('.bv-nw')"); page.click('.dx-pg.l .bv-nw'); page.keyboard.press('Escape'); page.wait_for_timeout(150); check('⑦ 빈 줄에서 ↑ 는 목록으로 · Esc는 줄에서만 나옴(책은 그대로)', u7 is False and W("!!Book.view && !document.activeElement.matches('.bv-nw')"), u7)
    W("(() => { const b = Book.view.body; for (let i = 0; i < 60; i++) b.ents.push({ id: 'z' + i, h: '하나' + String(i).padStart(2, '0'), f: {}, its: [] }); BView.paint(); })()"); page.wait_for_timeout(200)
    nl = W("(() => { const p = document.querySelector('.dx-pg.l'), n = p.querySelector('.bv-nl').getBoundingClientRect(), r = p.getBoundingClientRect(); const a = [n.bottom <= r.bottom + 1, n.top > r.bottom - 90, p.scrollHeight > p.clientHeight + 400]; p.scrollTop = 99999; const m = p.querySelector('.bv-nl').getBoundingClientRect(), L = [...p.querySelectorAll('.bv-row')].pop().getBoundingClientRect(); return a.concat(L.bottom <= m.top + 2); })()"); check('⑦ 목록이 길어도 적는 줄은 늘 아래에 떠 있음 · 끝까지 내리면 마지막 줄을 가리지 않음', nl == [True, True, True, True], nl); W("Book.view.body.ents = Book.view.body.ents.filter(e => !/^하나\\d\\d$/.test(e.h)); BView.paint()"); shut(page, W)

    # ---------- ⑧ 잡지 · 빈 책 ----------
    W("(w) => { Book.open(w, { view: 'list' }); }", BK_['mag']); page.wait_for_timeout(700)
    TOC = "[...document.querySelectorAll('.bv-row')].map(r => [r.querySelector('.bv-gu').textContent, r.querySelector('b').textContent, (r.querySelector('.bv-kk') || {}).textContent || '', !!r.querySelector('.bv-th')])"; m8 = W(TOC)
    check('⑧ 잡지의 차례 — 큰 번호 · 갈래 · 제목 · 그림(없으면 자리도 없음)', m8 == [['1', '말하지 않는 고백', '「만화」', True], ['2', '싸운 다음 날의 도시락', '「드라마」', True], ['3', '빗소리로 끝나는 첫 화', '「만화」', False]], m8)
    r8 = W("(() => { const R = document.querySelector('.dx-pg.r'), p = R.querySelector('p.cl'), h = p.getBoundingClientRect().height, l = parseFloat(getComputedStyle(p).lineHeight); return [!!R.querySelector('.bv-sp .bk-grad'), Math.round(h / l), [...R.querySelectorAll('.dx-cap')].map(x => x.firstChild.textContent)]; })()"); check('⑧ 오른쪽 — 도판이 맨 위 · 긴 본문은 일곱 줄까지만(펼치면 다)', r8 == [True, 7, ['리드', '본문', '도판']], r8)
    A8 = rect(page, rsel(page, '빗소리로 끝나는 첫 화')); drag(page, mid(A8, .4), (A8[0] + 200, rect(page, '.bv-row')[1] + 6)); o8 = [W(RW), [x[0] for x in W(TOC)]]; page.click('.dx-tabs [data-n="0"]'); page.wait_for_timeout(250); o9 = W("document.querySelector('.dx-h1').textContent"); page.click('.dx-tabs [data-vw="list"]'); page.wait_for_timeout(200)
    check('⑧ 실린 차례에서는 끌어서 차례를 바꿈 — 번호와 귀의 번호도 따라감', o8 == [['빗소리로 끝나는 첫 화', '말하지 않는 고백', '싸운 다음 날의 도시락'], ['1', '2', '3']] and o9 == '빗소리로 끝나는 첫 화', [o8, o9])
    mode(page, 'k'); k8 = W(TOC); check('⑧ 갈래로 묶어도 번호는 실린 차례의 번호 · 묶음 이름이 있으니 줄의 갈래는 빠짐', [[x[0], x[1], x[2]] for x in k8] == [['1', '빗소리로 끝나는 첫 화', ''], ['2', '말하지 않는 고백', ''], ['3', '싸운 다음 날의 도시락', '']], k8); shut(page, W)
    W("(w) => { Book.open(w, { view: 'list' }); }", BK_['free']); page.wait_for_timeout(600); page.click('.dx-pg.l .bv-nw'); page.keyboard.type('새로 적은 쪽'); page.keyboard.press('Enter'); page.wait_for_timeout(250); f8 = W("[...document.querySelectorAll('.bv-row')].map(r => [r.querySelector('.bv-gu').textContent, r.querySelector('b').textContent])"); check('⑧ 빈 책 — 번호 · 새로 적으면 끝에', f8 == [['1', '약속들'], ['2', '저택 구조'], ['3', '축제 날'], ['4', '새로 적은 쪽']], f8)

    # ---------- ⑨ 태그 ----------
    page.click('.dx-tabs [data-n="1"]'); page.wait_for_timeout(300); t0 = W("!!document.querySelector('.dx-pg.l .bv-tl')"); page.click('.dx-pg.l .bk-emore'); page.wait_for_timeout(300); pick(page, '태그…'); page.keyboard.type('북부 내일까지'); page.keyboard.press('Enter'); page.wait_for_timeout(200); page.keyboard.press('Escape'); page.wait_for_timeout(250); t1 = [W("[...document.querySelectorAll('.dx-pg.l .bv-tl .bv-tg')].map(x => x.textContent)"), W("Book.view.body.ents[1].tg"), W("'due' in Book.view.body.ents[1]"), W("!!Book.view")]
    check('⑨ 쪽에서는 붙인 것이 없으면 아무것도 안 보임 → ⋯ 메뉴의 ‘태그…’로 붙이면 이름 아래 한 줄(날짜로 읽지 않음)', t0 is False and t1 == [['#북부내일까지'], ['북부내일까지'], False, True], [t0, t1])
    page.click('.dx-pg.l .bv-tl .bv-tga'); page.wait_for_timeout(250); page.keyboard.type('설정집'); page.keyboard.press('Enter'); page.wait_for_timeout(150); page.keyboard.press('Escape'); page.wait_for_timeout(200); page.click('.dx-tabs [data-vw="list"]'); page.wait_for_timeout(250); mode(page, 'tg'); check('⑨ 옆의 ＋로 더 붙임 · 목록에서 태그로 묶임', [x[0] for x in W(GS)] == ['#북부내일까지', '#설정집', '태그 없음'] and W(RW)[0] == '저택 구조', W(GS)); shut(page, W)

    # ---------- ⑩ 표지 ----------
    W("(w) => Book.flush(w)", BK_['idea']); page.wait_for_timeout(500); CV = "(w) => { const e = Canvas.elOf(w); return { cn: e.querySelector('.bk-cn').textContent, rows: [...e.querySelectorAll('.bk-rows li.q')].map(l => [l.querySelector('b').textContent, l.querySelector('.bv-si').className.baseVal.split(' s-')[1], l.querySelectorAll('.bv-im b.on').length, getComputedStyle(l).flexDirection]), dump: !e.querySelector('.bk-dump').hidden, due: e.querySelectorAll('.qs-due').length }; }"
    c = W(CV, BK_['idea']); check('⑩ 구상 노트의 표지 — 쓰기로 함 → 키우는 중(끌리는 것부터) → 적어 둠(막 적은 것부터) → 묵힘 · 단계의 표 · 끌림의 점 · 바로 적는 칸', [x[1] for x in c['rows']] == ['done', 'done', 'ing', 'ing', 'plan', 'plan', 'hold'] and [x[0] for x in c['rows']][2:6] == ['먼저 반한 쪽이 끝까지 아닌 척한다', '편지가 늘 한 화 늦게 도착한다', '잘못 배달된 청첩장 두 장', '봄까지만 함께 살기로 했다'] and c['rows'][0][2] == 3 and c['rows'][0][3] == 'row' and c['dump'] and c['due'] == 0 and '씨앗 7' in c['cn'], c)
    page.click(f'.wbw[data-wb="{BK_["idea"]}"] .bk-dump input'); page.keyboard.type('원수의 집에 월말까지 머문다 #원수'); page.keyboard.press('Enter'); page.wait_for_timeout(700); k = W(BODY, BK_['idea'])['ents'][-1]; c2 = W(CV, BK_['idea'])
    check('⑩ 표지에서 바로 적기 — 날짜로 읽지 않음 · 알림 · 막 적은 것이 적어 둔 것 중 맨 위', [k['h'], k['s'], k.get('due'), k.get('tg')] == ['원수의 집에 월말까지 머문다', 'plan', None, ['원수']] and '적어 두었어요' in W(TOAST) and '예정' not in W(TOAST) and c2['rows'][4][0] == '원수의 집에 월말까지 머문다', [k, W(TOAST), c2['rows']])
    page.click(f'.wbw[data-wb="{BK_["idea"]}"] .bk-rows li.q.s-plan'); page.wait_for_timeout(800); v1 = [W(VW), W("(document.querySelector('.bv-ln.sel .bv-t') || {}).value")]; shut(page, W); page.click(f'.wbw[data-wb="{BK_["idea"]}"] .bk-rows li.q.s-ing'); page.wait_for_timeout(800); v2 = [W(VW), W("document.querySelector('.dx-h1').textContent")]; shut(page, W)
    check('⑩ 표지의 적어 둔 줄 → 그 줄로 · 키우는 줄 → 그 씨앗의 쪽으로', v1 == ['plan', '원수의 집에 월말까지 머문다'] and v2 == ['', '먼저 반한 쪽이 끝까지 아닌 척한다'], [v1, v2])
    page.click(f'.wbw[data-wb="{BK_["mag"]}"] .bk-cn'); page.wait_for_timeout(800); v3 = [W(VW), W("document.querySelector('.dx-h1').textContent")]; shut(page, W); check('⑩ 다른 틀의 표지를 누르면 첫 쪽부터(작가 12/27 — Shift+누르면 목록부터: v917b) · 바로 적는 칸은 없음', v3[0] == '' and v3[1] and W("(w) => Canvas.elOf(w).querySelector('.bk-dump').hidden", BK_['mag']), v3)

    # ---------- ⑪ 틀 바꾸기 ----------
    q = newbook(page, W, z, 'quest', '할 일'); page.click('.bv-g[data-g="done"] .bv-gh'); page.wait_for_timeout(150); tab(page, 'plan')
    def tpl(name): page.click('.bk-tplb'); page.wait_for_timeout(300); pick(page, name); page.wait_for_timeout(250)
    tpl('구상 노트 틀'); x1 = [W(VW), W(H1), len(W(LN))]; tab(page, 'list'); x2 = [[g[0], len(g[2])] for g in W(GS)]; W("document.querySelector('.bv-g[data-g=\"hold\"] .bv-gh').click()"); page.wait_for_timeout(150); tpl('사전 틀'); x3 = [W(VW), W(MD), len(W(RW))]
    check('⑪ 틀을 바꿔도 보던 자리에 — 예정 → 적어 둔 씨앗 · 목록 → 목록 · 묶는 법과 접은 묶음은 그 틀의 처음대로(완료를 펴 둔 것이 따라오지 않음)', x1 == ['plan', '적어 둔 씨앗', 7] and x2 == [['쓰기로 함', 1], ['키우는 중', 2], ['적어 둠', 7], ['묵힘', 0]] and x3[0] == 'list' and x3[1] == ['가나다*', '갈래', '태그'] and x3[2] == 11, [x1, x2, x3])
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(200); n = 1; seen = [W(PS).split(' ①')[0].split(' ②')[0]]
    for _ in range(20):
        if W("document.querySelector('.dx-next').disabled"): break
        page.keyboard.press('ArrowRight'); page.wait_for_timeout(90); seen.append(W("document.querySelector('.dx-h1').textContent"))
    check('⑪ 예정이던 것도 사전에서는 한 장씩 넘겨짐(빠지는 것이 없음)', len(set(seen)) == 11, seen)
    h11 = W("document.querySelector('.dx-h1').textContent"); tpl('잡지 틀'); check('⑪ 쪽을 펴 놓고 바꾸면 그 쪽이 새 틀로', W(VW) == '' and W("document.querySelector('.dx-h1').textContent") == h11, [W(VW), h11]); tpl('바로 앞의 짜임으로'); check('⑪ 바로 앞의 짜임으로 — 그 쪽 그대로', W("Book.view.body.tpl") == 'dict' and W("document.querySelector('.dx-h1').textContent") == h11, W("Book.view.body.tpl")); shut(page, W)
    e11 = W("(z) => Book.create(z, 'idea', { open: false, name: '빈 노트' })", z); page.wait_for_timeout(250); W("(w) => { Book.open(w, { view: 'list' }); }", e11); page.wait_for_timeout(500); y1 = W(VW); tpl('인물 잡지 틀'); y2 = [W(VW), W("document.querySelector('.dx-none b').textContent")]; shut(page, W); check('⑪ 빈 책 — 구상 노트는 적는 쪽 · 인물 잡지로 바꾸면 ‘첫 인물 쓰기’', y1 == 'plan' and y2 == ['', '아직 빈 책이에요'], [y1, y2])

    # ---------- ⑫ 저장 · 이름 · 나쁜 값 ----------
    s0 = W("async (w) => { const b = await Book.load(w); return JSON.stringify(b.ents.map(e => [e.h, e.s || '', e.im || 0, e.tg || [], e.k || ''])); }", BK_['idea']); W("(w) => Book.flush(w)", BK_['idea']); page.wait_for_timeout(300); W("(w) => { Book.forget(w); }", BK_['idea']); s1 = W("async (w) => { const b = await Book.load(w); return JSON.stringify(b.ents.map(e => [e.h, e.s || '', e.im || 0, e.tg || [], e.k || ''])); }", BK_['idea']); check('⑫ 저장소에서 다시 읽어도 그대로(단계 · 끌림 · 태그 · 갈래)', s0 == s1, [s0, s1])
    W("async (w) => { const b = await Book.load(w); b.nm = { ent: '소재', it: '갈래길' }; await Book.flush(w); Book.open(w, { view: 'plan' }); }", BK_['idea']); page.wait_for_timeout(700); n1 = [W(H1), W(PS), W("document.querySelector('.bk-add span').textContent")]; page.click('.dx-tabs [data-vw="list"]'); page.wait_for_timeout(200); n1.append(W(H1)); n1.append(W("document.querySelector('.bv-its').textContent")); shut(page, W)
    W("async (w) => { const b = await Book.load(w); b.nm = { ent: '제품', it: '사진' }; await Book.flush(w); Book.open(w, { view: 'list' }); }", BK_['people']); page.wait_for_timeout(700); n2 = [W(H1), W("document.querySelector('.bv-nw').placeholder")]; shut(page, W); check('⑫ 부르는 이름을 바꾼 책 — ‘적어 둔 소재’ · ‘소재 목록’ · ‘제품 목록’ · ‘새 제품’', n1 == ['적어 둔 소재', '적어 둔 소재', '소재', '소재 목록', '갈래길 2'] and n2 == ['제품 목록', '새 제품 — 쓰고 Enter'], [n1, n2])
    X = '<img src=x onerror=window.__xss=1>'
    bad = {'bk': 1, 'L': [{'id': 'mean', 'k': 'lead', 'n': X}, {'id': 'prof', 'k': 'table', 'n': '표'}, {'id': 'say', 'k': 'quote', 'n': '말'}], 'R': [], 'ents': [{'id': 'x1', 'h': X, 'k': X, 's': X, 'im': 9, 'pr': 'a', 'due': 'zz', 'tg': [X, 3, None], 'f': {'mean': X, 'prof': [{'k': X, 'v': X}, 5, None], 'say': X}, 'its': [{'id': 'i1', 't': X, 'f': {}, 'im': {'g': ['red;}', X]}}]}, {'id': 'x2', 'h': None, 'f': None, 'its': None, 'st': 1}, {'id': 'x3', 'h': '멀쩡한 것', 's': 'plan', 'im': 2, 'f': {}, 'its': []}]}
    res = {}
    for t in ('idea', 'people', 'dict', 'mag', 'free'):
        wb = raw_open(page, W, z, t, '나쁜 ' + t, dict(bad, tpl=t)); page.click('.dx-tabs [data-vw="list"]'); page.wait_for_timeout(250); res[t] = [W(VW), len(W(RW))]
        for m in W("[...document.querySelectorAll('.bv-md button')].map(b => b.dataset.md)"): mode(page, m)
        page.click('.dx-pg.l .bv-row >> nth=0', position={'x': 60, 'y': 14}); page.wait_for_timeout(120); res[t].append(W("document.querySelectorAll('.dx-book img, .dx-tabs img').length"))
        if t == 'idea': tab(page, 'plan'); res[t].append(W(LN))
        shut(page, W)
    check('⑫ 저장소의 나쁜 값 — 글은 글로만 · 심은 코드가 돌지 않음 · 틀마다 목록이 뜸', not W("window.__xss || 0") and all(v[0] == 'list' and v[1] == 3 and v[2] == 0 for v in res.values()) and res['idea'][3] == ['멀쩡한 것'], res)

    # ---------- ⑬ 어두운 화면 · 좁은 화면 ----------
    W("document.documentElement.dataset.theme = 'dark'"); page.wait_for_timeout(150); dk = {}
    LUM = """(sel) => { const L = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, bg = __rgb(getComputedStyle(document.querySelector('.dx-pg.l')).backgroundColor), B = bg && bg[3] ? bg : __rgb(getComputedStyle(document.querySelector('.dx-book')).backgroundColor); return [...document.querySelectorAll(sel)].map(e => { const c = __rgb(getComputedStyle(e).color), a = L(c), b = L(B); return [e.className || e.tagName, +((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toFixed(1)]; }).filter(x => x[1] < 3); }"""
    for t in ('people', 'dict', 'mag'): W("(w) => { Book.open(w, { view: 'list' }); }", BK_[t]); page.wait_for_timeout(500); dk[t] = W(LUM, '.dx-pg .bv-tt b, .dx-pg .bv-tt em, .bv-kk, .bv-ct, .bv-il span, .bv-cf p, .bk-t-mag .bv-gu'); shut(page, W)
    check('⑬ 어두운 화면에서도 글이 읽힘', all(not v for v in dk.values()), dk); W("delete document.documentElement.dataset.theme")
    page.set_viewport_size({'width': 390, 'height': 844}); page.wait_for_timeout(300); ph = {}
    for t in ('idea', 'people', 'dict', 'mag', 'free'):
        W("(w) => { Book.open(w, { view: 'list' }); }", BK_[t]); page.wait_for_timeout(600); a = W("(() => { const B = document.querySelector('.dx-book'), tb = document.querySelector('.dx-tabs'), t = tb.getBoundingClientRect(), l = document.querySelector('.dx-pg.l').getBoundingClientRect(); return [getComputedStyle(tb).display, t.bottom <= l.top + 2, Math.round(t.height), B.scrollWidth <= B.clientWidth + 1, [...document.querySelectorAll('.dx-pg.l .bv-row')].every(r => r.getBoundingClientRect().right <= innerWidth), getComputedStyle(document.querySelector('.dx-pg.r')).display, tb.querySelector('button.on').textContent]; })()")
        page.click('.dx-pg.l .bv-row >> nth=1', position={'x': 60, 'y': 14}); page.wait_for_timeout(350); a.append(W(VW)); page.click('.dx-tabs [data-vw="list"]'); page.wait_for_timeout(300); a.append(W(VW)); ph[t] = a; shut(page, W)
    check('⑬ 좁은 화면 — 귀가 책 위에 한 줄로 · 목록이 화면 폭에 맞음 · 누르면 바로 펼침 · [목록]으로 돌아옴', all(v[0] == 'flex' and v[1] and v[2] <= 44 and v[3] and v[4] and v[5] == 'none' and v[6] == '목록' and v[7] == '' and v[8] == 'list' for v in ph.values()), ph)
    W("(w) => { Book.open(w, { view: 'list' }); }", BK_['idea']); page.wait_for_timeout(500); page.click('.dx-pg.l .bv-row >> nth=0', position={'x': 60, 'y': 14}); page.wait_for_timeout(350); po = W("(() => { const p = document.querySelector('.dx-pos').getBoundingClientRect(), n = document.querySelector('.dx-next').getBoundingClientRect(), v = document.querySelector('.dx-prev').getBoundingClientRect(); return [p.right <= n.left, p.left >= v.right, document.querySelector('.dx-pos b').getBoundingClientRect().right <= p.right + 1]; })()"); check('⑬ 문장처럼 긴 이름도 아래 단추와 겹치지 않음(몇 번째인지는 남음)', po == [True, True, True], po); shut(page, W)

    check('⑫ 저장소가 거절한 쓰기 없음(배열 안의 배열)', not W("window.__fbNested || null"), W("window.__fbNested || null"))
    check('⑬ 콘솔 오류 없음', not [e for e in errs if 'ERR_' not in e and '404' not in e], errs[:6])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
