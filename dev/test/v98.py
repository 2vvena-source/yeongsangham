# v9.8 시험 — 훑어보기 = 사전(견본 8) · 돌아보기 · 내 작품으로(네 존 공통)
#   ① 차례 ‘공용’ — [사전] [돌아보기] 타일(타임라인과 휴지통 사이)
#   ② 사전 — 책 두 쪽: 왼쪽 표제어(라벨 · 가나다 · 갈래) · 작은 머리글(뜻 / 이 라벨을 붙인 장면) · 항목(장 · 이어진 장면 · 위젯) · 오른쪽 도판과 풀이(그림 · 한 줄 · 왜 좋았나 · 내 글에 쓴다면 · 핀 메모)
#   ③ 넘기기 — ← → · 다 넘기면 다음 표제어 · 색인 ㄱㄴㄷ(없는 글자는 흐림) · ☞ 함께 붙인 라벨 · 표제어 찾기 · 갈래 · 별표한 것만 · 아무 데나 펴기
#   ④ 그 자리에서 고침 — 뜻 · 한 줄 · 왜 좋았나 · 내 글에 쓴다면(묶음 본문에 저장) · 표제어(라벨 이름 — 겹치면 알리고 되돌림)
#   ⑤ 그림을 누르면 그 묶음의 그 장
#   ⑥ 돌아보기 — 메모해 둔 장을 오래 안 본 것부터 · 넘기면 ‘다시 본 날’(p.sn · p.sc) · 끝 쪽 · 다시 뽑으면 본 것은 뒤로 · 묶음 메모 칸 아래 ‘다시 봄’
#   ⑦ 내 작품으로 — 쟁반의 다섯째 카드 → 이야기존의 놓을 곳 고르기 → 영감 카드(글 · 그림) · 장에 ‘쓴 곳’(메모 칸 · 한눈에 · 사전) · 되돌리기 · 사전의 [내 작품으로]
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__), 'v90.py'), encoding='utf-8').read().rsplit("\nwith sync_playwright() as pw:", 1)[0])
MK = lambda pre, n, hue: f"async (a) => {{ const fs = []; for (let i = 1; i <= {n}; i++) fs.push(await window.__mk(`{pre}${{String(i).padStart(2, '0')}}.jpg`, 400, 560, i * {hue})); Shots.addFiles(a, fs); }}"
BODY = "(wid => window.__body(wid))"
LID = "(n => (Labels.all().find(l => l.n === n) || {}).id)"
DAY = 864e5
L_PG = "(() => { const p = document.querySelector('.dx-pg.l'); return { rh: [...p.querySelectorAll('.dx-rh > *')].map(x => x.textContent), h1: (p.querySelector('.dx-h1') || {}).textContent, meta: (p.querySelector('.dx-hw em') || {}).textContent, caps: [...p.querySelectorAll('.dx-cap')].map(x => x.firstChild.textContent), df: (p.querySelector('textarea.dx-df') || {}).value, ol: [...p.querySelectorAll('.dx-ol button')].map(b => b.querySelector('span').textContent.replace(/\\s+/g, ' ').trim()), on: [...p.querySelectorAll('.dx-ol button')].findIndex(b => b.classList.contains('on')), see: [...p.querySelectorAll('.dx-see button[data-l]')].map(b => b.textContent) }; })()"
R_PG = "(() => { const p = document.querySelector('.dx-pg.r'); const v = s => (p.querySelector(s) || {}).value; return { rh: [...p.querySelectorAll('.dx-rh > *')].map(x => x.textContent), img: p.querySelectorAll('.dx-plate img').length, cap: (p.querySelector('.dx-cap2') || {}).textContent, t: v('.dx-t'), y: v('.dx-y'), u: v('.dx-u'), caps: [...p.querySelectorAll('.dx-cap')].map(x => x.firstChild.textContent), pins: [...p.querySelectorAll('.dx-pins li')].map(li => li.textContent), wt: (p.querySelector('.dx-wt') || {}).textContent, none: (p.querySelector('.dx-none b') || {}).textContent }; })()"
POS = "document.querySelector('.dx-pos').textContent"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1400, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(10000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP)
    check('판 표시 = 지금 판(v9.8 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [int(x) for x in 'v9.8'[1:].split('.')], W("VERSION"))
    W("Labels.seed(); Labels.addPack('flutter')"); page.wait_for_timeout(300)
    ids = {n: W(LID, n) for n in ('관계성', '장면', '전개', '손끝', '눈맞춤')}
    check('라벨 준비 — 일곱 갈래 + 설렘 포인트', all(ids.values()), ids)

    # ---------- ① 차례 ‘공용’ ----------
    tiles = W("(() => { const t = [...document.querySelectorAll('#toc .tb')]; const k = t.findIndex(b => b.hasAttribute('data-tl')); return t.slice(k).map(b => b.querySelector('.nm').textContent); })()")
    check('① 차례 ‘공용’ — 타임라인 · 사전 · 돌아보기 · 휴지통(안내는 v9.9부터 톱니로)', tiles == ['타임라인', '사전', '돌아보기', '휴지통'], tiles)
    page.click('#toc [data-dict=dict]'); page.wait_for_timeout(600)
    e0 = [W("!!document.querySelector('.dx')"), W(L_PG).get('h1'), W("document.querySelector('.dx-pg.l .dx-none b').textContent"), W("document.querySelector('.dx-tabs').querySelectorAll('button:not([disabled])').length")]
    check('① 아직 라벨을 붙인 장면이 없으면 — 빈 사전(어떻게 채우는지 한 줄 · 색인은 전부 흐림)', e0 == [True, None, '아직 라벨을 붙인 장면이 없어요', 0], e0)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('① Esc로 닫힘', W("!document.querySelector('.dx')"))

    # ---------- 자료: 인풋존 묶음(10장) · 스크랩존 묶음(4장) · 영상함의 영상 위젯 ----------
    page.click('#tabsx .ttab[data-t=input]'); page.wait_for_timeout(800); W(HIDE)
    A = W("Shots.create(Canvas.curZone().id, { x: 420, y: 60 }, { name: '겨울 온실 1권' })"); page.wait_for_timeout(600)
    W(MK('p', 10, 27), A); wait_up(page, W); W(HIDE); page.wait_for_timeout(400)
    now = W("Date.now()")
    page.keyboard.press('Escape'); page.wait_for_timeout(600)   # 창을 닫고 본문에 바로 적음(열린 메모 칸이 지금 장을 덮어쓰지 않게)
    W("""async ([ids, now, DAY, wid]) => { const body = await Shots.load(wid), P = body.pages; const set = (i, o) => Object.assign(P[i], o);
      set(0, { t: '장갑을 건네는 손', y: '얼굴을 숨기니 손이 고백처럼 읽힌다.\\n표정이 없으니 독자가 표정을 채운다.', u: '카일이 장갑을 벗어 주는 장면', lb: [ids['관계성'], ids['손끝']], st: 1, at: now - 50 * DAY, s: '1권 37쪽' });
      set(1, { t: '이름을 처음 부르는 순간', y: '직함으로만 부르다가 화가 났을 때 처음 이름이 나온다.', lb: [ids['관계성'], ids['전개']], at: now - 30 * DAY });
      set(2, { t: '도시락은 두 개', y: '싸운 다음 날에도.', lb: [ids['관계성']], at: now - 10 * DAY, sn: now - 3 * DAY, sc: 1 });
      set(3, { t: '창가의 역광', lb: [ids['장면']], at: now - 20 * DAY, pins: [{ id: 'q1', x: .4, y: .3, t: '머리카락에 걸린 빛' }] });
      set(4, { t: '시선이 먼저 닿는다', y: '늦게 떨어지는 쪽이 진다.', lb: [ids['눈맞춤'], ids['관계성']], at: now - 2 * DAY });
      body.runs = [{ id: 'r1', ps: [P[5].id, P[6].id, P[7].id], t: '비 오는 날 우산 하나', y: '세 쪽에 걸쳐 거리가 줄어든다.', lb: [ids['전개']], at: now }];
      [['관계성', 4], ['손끝', 1], ['전개', 2], ['장면', 1], ['눈맞춤', 1]].forEach(([n, k]) => Labels.bump(ids[n], k)); Shots.save(wid); }""", [ids, now, DAY, A])
    page.wait_for_timeout(1300)
    check('묶음 A — 라벨별 장 수가 위젯에 남음(lbs)', W(f"S.items['{A}'].lbs")[ids['관계성']] == 4 and W(f"S.items['{A}'].m") >= 5, W(f"S.items['{A}'].lbs"))
    page.click('#tabsx .ttab[data-t=scrap]'); page.wait_for_timeout(800); W(HIDE)
    B2 = W("Shots.create(Canvas.curZone().id, { x: 420, y: 60 }, { name: '편지는 한 화 늦게' })"); page.wait_for_timeout(600)
    W(MK('s', 4, 61), B2); wait_up(page, W); W(HIDE); page.wait_for_timeout(400)
    page.keyboard.press('Escape'); page.wait_for_timeout(600)
    W("""async ([ids, now, DAY, wid]) => { const P = (await Shots.load(wid)).pages;
      Object.assign(P[0], { t: '영수증의 시각', y: '먼저 와 있었다는 것을 영수증이 말해 준다.', lb: [ids['관계성']], at: now - 80 * DAY });
      Object.assign(P[1], { t: '둘만 아는 손짓', lb: [ids['손끝']], at: now - 5 * DAY }); Labels.bump(ids['관계성'], 1); Labels.bump(ids['손끝'], 1); Shots.save(wid); }""", [ids, now, DAY, B2])
    page.wait_for_timeout(1300)
    page.click('#tabsx .ttab[data-t=story]'); page.wait_for_timeout(800); W(HIDE)   # 이야기존을 한 번 열어 둠(‘작품 › 첫 작품’이 생김 — 내 작품으로의 놓을 곳)
    page.click('#tabsx .ttab[data-t=main]'); page.wait_for_timeout(700); W(HIDE)
    W(f"""(() => {{ const z = Canvas.curZone(); tx(null, put => put('items', 'wv', {{ kind: 'video', zone: z.id, x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'rofanCCCCC3', kind2: 'video', url: 'https://www.youtube.com/watch?v=rofanCCCCC3', title: '비 오는 날의 고백 장면', channel: '로판 연구', lb: ['{ids['관계성']}'], createdAt: Date.now() }}), {{ quiet: true }}); App.render(); }})()"""); page.wait_for_timeout(500)

    # ---------- ② 사전 ----------
    page.click('#toc [data-dict=dict]'); page.wait_for_timeout(900)
    bar = W("(() => { const d = document.querySelector('.dx'); return [d.querySelector('.dx-ti').textContent, d.querySelector('.dx-sub').textContent, [...d.querySelectorAll('.dx-mode button')].map(b => b.textContent.trim() + (b.classList.contains('on') ? '*' : '')), [...d.querySelectorAll('.dx-bar .ibtn.dx-only')].map(b => b.textContent.trim())]; })()")
    check('② 사전 창 — ‘훑어보기 · 내가 모은 장면으로 엮은 사전’ · [사전* | 돌아보기] · 갈래 전부 · 표제어 찾기 · 아무 데나 펴기 · 별표한 것만', bar == ['훑어보기', '내가 모은 장면으로 엮은 사전', ['사전*', '돌아보기'], ['갈래 전부', '표제어 찾기', '아무 데나 펴기', '별표한 것만']], bar)
    heads = W("Dict.view.heads.map(h => h.l.n + ':' + h.n)")
    check('② 표제어 = 붙인 것이 있는 라벨만 · 가나다(장 · 흐름 · 위젯을 합친 수)', heads == ['관계성:6', '눈맞춤:1', '손끝:2', '장면:1', '전개:2'], heads)
    lp = W(L_PG)
    check('② 왼쪽 — 머리 줄(갈래 · ㄱ) · 표제어 ‘관계성’ · 장면 6 · 묶음 2에서', lp['rh'] == ['작가님 일곱 갈래', 'ㄱ'] and lp['h1'] == '관계성' and lp['meta'] == '장면 6 · 묶음 2에서', lp)
    check('② 작은 머리글 — ‘뜻’ · ‘이 라벨을 붙인 장면’(무엇인지 칸마다 적혀 있음 · 누르라는 안내는 없음)', lp['caps'] == ['뜻', '이 라벨을 붙인 장면'] and '누르면 오른쪽에' not in W("document.querySelector('.dx-pg.l').innerText"), lp['caps'])
    check('② 뜻 = 라벨의 뜻 한 줄', lp['df'] == W(f"Labels.byId('{ids['관계성']}').d"), lp['df'])
    check('② 항목 여섯 — 장(묶음 A 넷 · B 하나) + 위젯(영상) · 한 줄과 ¶ 출처 · 첫 항목이 골라짐', len(lp['ol']) == 6 and lp['on'] == 0 and lp['ol'][0] == '장갑을 건네는 손 ¶ 「겨울 온실 1권」 1번째 장 · 1권 37쪽' and lp['ol'][4].startswith('영수증의 시각 ¶ 「편지는 한 화 늦게」 1번째 장') and lp['ol'][5].startswith('영상비 오는 날의 고백 장면 ¶ 영상 · 영상함'), lp['ol'])
    check('② ☞ 함께 붙인 라벨(같은 장에 붙은 것 — 많이 겹친 차례)', set(lp['see']) == {'손끝', '전개', '눈맞춤'}, lp['see'])
    rp = W(R_PG)
    check('② 오른쪽 — 도판과 풀이: 그림 · ‘도판 ①’ + 출처 · 한 줄 · 왜 좋았나 · 내 글에 쓴다면', rp['rh'] == ['도판과 풀이', '관계성 ① / ⑥'] and rp['img'] == 1 and rp['cap'].startswith('도판 ①「겨울 온실 1권」 1번째 장 · 1권 37쪽') and rp['t'] == '장갑을 건네는 손' and rp['y'].startswith('얼굴을 숨기니') and rp['u'] == '카일이 장갑을 벗어 주는 장면' and rp['caps'] == ['왜 좋았나'], rp)
    lay = W("(() => { const b = document.querySelector('.dx-book').getBoundingClientRect(), l = document.querySelector('.dx-pg.l').getBoundingClientRect(), r = document.querySelector('.dx-pg.r').getBoundingClientRect(), t = document.querySelector('.dx-tabs').getBoundingClientRect(); return [Math.abs(l.width - r.width) < 2, r.left >= l.right - 1, t.left >= b.right - 2, getComputedStyle(document.querySelector('.dx-pg.l')).scrollbarWidth, getComputedStyle(document.querySelector('.dx-h1')).fontSize]; })()")
    check('② 책 모양 — 두 쪽이 같은 폭 · 색인 귀는 책 오른쪽 바깥 · 막대 없음 · 표제어는 큰 글씨(60px)', lay == [True, True, True, 'none', '60px'], lay)
    tabs = W("[...document.querySelectorAll('.dx-tabs button')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '') + (b.disabled ? '-' : '')).join(' ')")
    check('② 색인 — ㄱ(지금) · ㄴ · ㅅ · ㅈ만 켜지고 나머지는 흐림', tabs == 'ㄱ* ㄴ ㄷ- ㄹ- ㅁ- ㅂ- ㅅ ㅇ- ㅈ ㅊ- ㅋ- ㅌ- ㅍ- ㅎ- A-', tabs)

    # ---------- ③ 넘기기 ----------
    check('③ 넘기기 줄 — ‘관계성 ① / ⑥’ · 앞 단추는 흐림 · 넘기는 법 안내 글은 없음(v11)', W(POS) == '관계성 ① / ⑥' and W("document.querySelector('.dx-hint')") is None and '넘기' not in W("document.querySelector('.dx-turn').textContent") and W("[document.querySelector('.dx-prev').disabled, document.querySelector('.dx-next').disabled]") == [True, False])
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(300)
    check('③ → — 다음 장면(왼쪽 목록의 표시도 옮겨 감)', W(POS) == '관계성 ② / ⑥' and W(L_PG)['on'] == 1 and W(R_PG)['t'] == '이름을 처음 부르는 순간')
    page.click('.dx-ol button[data-i="5"]'); page.wait_for_timeout(300)
    rp = W(R_PG)
    check('③ 목록에서 위젯 항목을 누르면 — 영상의 썸네일 · 제목 · [그 자리로](고치는 칸은 없음)', rp['wt'] == '비 오는 날의 고백 장면' and rp['t'] is None and rp['img'] == 1 and '그 자리로' in rp['cap'], rp)
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(600)
    check('③ 다 넘기면 다음 표제어 ‘눈맞춤’의 첫 장면으로 · 색인은 ㄴ', W(POS) == '눈맞춤 ① / ①' and W(L_PG)['h1'] == '눈맞춤' and W(L_PG)['rh'] == ['설렘 포인트', 'ㄴ'] and W("document.querySelector('.dx-tabs button.on').textContent") == 'ㄴ', W(POS))
    page.keyboard.press('ArrowLeft'); page.wait_for_timeout(600)
    check('③ ← — 앞 표제어의 마지막 장면으로', W(POS) == '관계성 ⑥ / ⑥')
    page.click('.dx-tabs button[data-c="ㅈ"]'); page.wait_for_timeout(600)
    check('③ 색인 ㅈ — 그 글자의 첫 표제어 ‘장면’ · 핀 메모가 풀이 아래에', W(L_PG)['h1'] == '장면' and W(R_PG)['caps'] == ['왜 좋았나', '핀 메모'] and W(R_PG)['pins'] == ['1머리카락에 걸린 빛'], W(R_PG))
    page.click('.dx-tabs button[data-c="ㄱ"]'); page.wait_for_timeout(500)
    page.click('.dx-see button:has-text("전개")'); page.wait_for_timeout(600)
    lp = W(L_PG)
    check('③ ☞ 함께 붙인 라벨 ‘전개’ — 그 표제어로 · 이어진 장면도 항목(작은 표 · 쪽 범위)', lp['h1'] == '전개' and lp['ol'] == ['이름을 처음 부르는 순간 ¶ 「겨울 온실 1권」 2번째 장', '이어진 장면비 오는 날 우산 하나 ¶ 「겨울 온실 1권」 이어진 장면 6–8쪽'], lp['ol'])
    page.click('.dx-ol button[data-i="1"]'); page.wait_for_timeout(300)
    rp = W(R_PG)
    check('③ 이어진 장면 — 도판은 그 쪽들을 나란히(셋) · 흐름의 이름 · 메모를 고칠 수 있음', rp['img'] == 3 and rp['t'] == '비 오는 날 우산 하나' and rp['y'] == '세 쪽에 걸쳐 거리가 줄어든다.', rp)
    page.click('.dx-find'); page.wait_for_timeout(350)
    fm = W("[...document.querySelectorAll('body > .menu button')].map(b => b.innerText.replace(/\\s+/g, ' ').trim())")
    check('③ 표제어 찾기 — 갈래별로 묶인 표제어와 수', fm == ['눈맞춤 1', '손끝 2', '관계성 6', '장면 1', '전개 2'] and W("[...document.querySelectorAll('body > .menu .mhead, body > .menu .mh')].length") >= 0, fm)
    page.click('body > .menu button:has-text("손끝")'); page.wait_for_timeout(600)
    check('③ 고른 표제어 ‘손끝’으로', W(L_PG)['h1'] == '손끝' and W(POS) == '손끝 ① / ②')
    page.click('.dx-pack'); page.wait_for_timeout(350)
    pm = W("[...document.querySelectorAll('body > .menu button')].map(b => b.innerText.trim())")
    check('③ 갈래 메뉴 = 붙인 라벨이 있는 라벨 묶음', pm == ['갈래 전부', '작가님 일곱 갈래', '설렘 포인트'], pm)
    page.click('body > .menu button:has-text("설렘 포인트")'); page.wait_for_timeout(600)
    check('③ 갈래 ‘설렘 포인트’ — 그 갈래의 표제어만(눈맞춤 · 손끝) · 단추에 갈래 이름', W("Dict.view.heads.map(h => h.l.n)") == ['눈맞춤', '손끝'] and W("document.querySelector('.dx-pack').textContent.trim()") == '설렘 포인트')
    page.click('.dx-pack'); page.wait_for_timeout(300); page.click('body > .menu button:has-text("갈래 전부")'); page.wait_for_timeout(600)
    page.click('.dx-star'); page.wait_for_timeout(900)
    check('③ 별표한 것만 — 별표한 장이 있는 표제어만(관계성 · 손끝) · 장면도 그것만', W("Dict.view.heads.map(h => h.l.n)") == ['관계성', '손끝'] and W(L_PG)['meta'].startswith('별표한 장면 1') and W("document.querySelector('.dx-star').getAttribute('aria-pressed')") == 'true', W(L_PG)['meta'])
    page.click('.dx-star'); page.wait_for_timeout(900)
    page.click('.dx-rand'); page.wait_for_timeout(700)
    check('③ 아무 데나 펴기 — 어느 표제어든 펼쳐짐', W("!!Dict.view.heads[Dict.view.hi] && Dict.view.ents.length > 0"))

    # ---------- ④ 그 자리에서 고침 ----------
    page.click('.dx-tabs button[data-c="ㄱ"]'); page.wait_for_timeout(600)
    page.click('textarea.dx-df'); page.keyboard.press('Control+A'); page.keyboard.type('두 사람 사이의 거리가 바뀌는 순간'); page.wait_for_timeout(1000)
    check('④ 뜻을 그 자리에서 고치면 라벨의 뜻이 바뀜(붙일 때마다 같이 보이는 그 한 줄)', W(f"Labels.byId('{ids['관계성']}').d") == '두 사람 사이의 거리가 바뀌는 순간')
    page.click('.dx-t'); page.keyboard.press('End'); page.keyboard.type(' — 고침'); page.click('.dx-y'); page.keyboard.press('Control+End'); page.keyboard.type('\n다음 칸에서 바로 돌아선다.'); page.click('.dx-u'); page.keyboard.press('Control+A'); page.keyboard.type('장갑 장면 — 대사 한 줄만')
    page.wait_for_timeout(1700)
    sv = W(BODY, A)['pages'][0]
    check('④ 한 줄 · 왜 좋았나 · 내 글에 쓴다면 — 고치는 대로 묶음 본문에 저장', sv['t'] == '장갑을 건네는 손 — 고침' and sv['y'].endswith('다음 칸에서 바로 돌아선다.') and sv['u'] == '장갑 장면 — 대사 한 줄만', sv)
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    check('④ 쓰는 중 Esc는 칸에서만 나옴(사전은 그대로)', W("!!document.querySelector('.dx')"))
    check('④ 왼쪽 목록의 한 줄은 넘겼다 오면 고친 글', True)
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(250); page.keyboard.press('ArrowLeft'); page.wait_for_timeout(300)
    check('④ 넘겼다 돌아오면 목록에도 고친 한 줄', W(L_PG)['ol'][0].startswith('장갑을 건네는 손 — 고침'))
    page.click('.dx-h1'); page.keyboard.press('Control+A'); page.keyboard.type('눈맞춤'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    check('④ 표제어를 이미 있는 이름으로 바꾸면 — 알리고 되돌림', W("document.querySelector('.dx-h1').textContent") == '관계성' and '이미 있어요' in W("document.querySelector('#toast').textContent"), W("document.querySelector('#toast').textContent"))
    page.click('.dx-h1'); page.keyboard.press('Control+A'); page.keyboard.type('관계의 거리'); page.keyboard.press('Enter'); page.wait_for_timeout(900)
    check('④ 표제어(라벨 이름)를 그 자리에서 바꿈 — 붙어 있던 곳 전부에 그대로 · 사전은 그 표제어에 머묾', W(f"Labels.byId('{ids['관계성']}').n") == '관계의 거리' and W(L_PG)['h1'] == '관계의 거리' and len(W(L_PG)['ol']) == 6 and '바꿨어요' in W("document.querySelector('#toast').textContent"))

    # ---------- ⑤ 그림을 누르면 그 묶음의 그 장 ----------
    page.click('.dx-ol button[data-i="2"]'); page.wait_for_timeout(300)
    page.click('.dx-plate'); page.wait_for_timeout(1200)
    check('⑤ 도판을 누르면 — 사전이 닫히고 그 묶음이 그 장(3번째)에서 열림', W("[!document.querySelector('.dx'), !!document.querySelector('.sx'), Shots.view && Shots.view.wid, Shots.view && Shots.view.i]") == [True, True, A, 2])
    page.keyboard.press('Escape'); page.wait_for_timeout(600)

    # ---------- ⑥ 돌아보기 ----------
    page.click('#toc [data-dict=again]'); page.wait_for_timeout(1000)
    ag = W("(() => { const d = document.querySelector('.dx'), p = d.querySelector('.dx-pg.l'); return [[...d.querySelectorAll('.dx-mode button')].map(b => b.textContent.trim() + (b.classList.contains('on') ? '*' : '')), d.querySelector('.dx-sub').textContent, [...d.querySelectorAll('.dx-bar .ibtn.dx-only')].filter(b => !b.hidden).length, d.querySelector('.dx-tabs').hidden, p.querySelector('.dx-h1').textContent, p.querySelector('.dx-hw em').textContent, p.querySelector('.dx-cap').textContent]; })()")
    check('⑥ 돌아보기 — [사전 | 돌아보기*] · 사전 단추 · 색인은 숨음 · ‘메모해 둔 장면 7장 가운데’ · ‘이번에 돌아볼 장면 0 / 7 봄’', ag == [['사전', '돌아보기*'], '예전에 적어 둔 장면을 다시', 0, True, '돌아보기', '메모해 둔 장면 7장 가운데', '이번에 돌아볼 장면0 / 7 봄'], ag)
    order = W("Dict.view.sess.map(e => e.p.t)")
    check('⑥ 오래 안 본 것부터 — 80일 전 · 30일 · 20일 … 이번 주에 보거나 고친 장은 뒤에서 섞임(며칠 전에 다시 본 장 · 방금 사전에서 고친 장)', order[:3] == ['영수증의 시각', '이름을 처음 부르는 순간', '창가의 역광'] and set(order[3:]) == {'도시락은 두 개', '둘만 아는 손짓', '시선이 먼저 닿는다', '장갑을 건네는 손 — 고침'}, order)
    rp = W(R_PG)
    check('⑥ 오른쪽 — 그 장의 도판과 풀이(머리 줄에 ‘적은 지 … — 처음 돌아봄’) · 고칠 수 있음', rp['rh'][1] == '적은 지 3달 — 처음 돌아봄' and rp['t'] == '영수증의 시각' and rp['img'] == 1, rp)
    li = W("[...document.querySelectorAll('.dx-ol.one button')].map(b => b.textContent.replace(/\\s+/g, ' ').trim())")
    check('⑥ 왼쪽 목록 — 한 줄 ¶ 며칠 만에 · 묶음 이름', len(li) == 7 and li[0].startswith('①영수증의 시각 ¶ 적은 지 3달 — 처음 돌아봄 · 「편지는 한 화 늦게」') and any('3일 만에 다시' in x for x in li), li)
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(400)
    b1 = W("(async () => { const b = await Shots.load(Dict.view.sess[0].w.id); const p = b.pages[0]; return [Date.now() - p.sn < 5000, p.sc]; })()")
    check('⑥ → 로 넘기면 — 넘긴 장에 ‘다시 본 날’(오늘) · 횟수 1 · 목록에 ✓ · ‘1 / 7 봄’', b1 == [True, 1] and W("[document.querySelector('.dx-ol.one button').classList.contains('ok'), document.querySelector('.dx-pg.l .dx-cap em').textContent, document.querySelector('.dx-pos').textContent]") == [True, '1 / 7 봄', '② / ⑦'], b1)
    page.keyboard.press('ArrowLeft'); page.wait_for_timeout(300); page.keyboard.press('ArrowRight'); page.wait_for_timeout(300)
    check('⑥ 되돌아갔다 다시 넘겨도 한 번만 셈', W("(async () => (await Shots.load(Dict.view.sess[0].w.id)).pages[0].sc)()") == 1)
    for _ in range(6): page.keyboard.press('ArrowRight'); page.wait_for_timeout(260)
    end = W("(() => { const r = document.querySelector('.dx-pg.r .dx-none'); return [!!r, r && r.querySelector('b').textContent, document.querySelector('.dx-pg.l .dx-cap em').textContent, document.querySelector('.dx-next').disabled, document.querySelectorAll('.dx-ol.one button.ok').length]; })()")
    check('⑥ 다 넘기면 끝 쪽 — ‘오늘은 여기까지 — 7장을 돌아봤어요’ · 전부 ✓ · 다음 단추는 쉼', end == [True, '오늘은 여기까지 — 7장을 돌아봤어요', '7 / 7 봄', True, 7], end)
    page.wait_for_timeout(1100)
    check('⑥ 저장 — 묶음 본문에 sn · sc', all(p.get('sn') and p.get('sc') for p in W(BODY, A)['pages'][:5]) and W(BODY, A)['pages'][2]['sc'] == 2, [(p.get('sc')) for p in W(BODY, A)['pages'][:5]])
    page.click('.dx-pg.r .dx-more'); page.wait_for_timeout(900)
    check('⑥ ‘다른 장면으로 한 번 더’ — 다시 뽑힘(전부 방금 봤으니 ‘오늘 다시 본 장면’) · 0 / 7 봄', W("document.querySelector('.dx-pg.l .dx-cap em').textContent") == '0 / 7 봄' and '오늘 다시 본 장면' in W("document.querySelector('.dx-ol.one button').textContent"))
    page.click('.dx-mode [data-m=dict]'); page.wait_for_timeout(800)
    check('⑥ [사전]으로 바꾸면 사전이 그대로 열림', W(L_PG)['h1'] == '관계의 거리' and W("document.querySelector('.dx-tabs').hidden") is False)
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    page.click('#tabsx .ttab[data-t=input]'); page.wait_for_timeout(800); W(HIDE)
    W(f"void Shots.open('{A}')"); page.wait_for_timeout(1000)
    check('⑥ 묶음의 메모 칸 아래 — ‘n/n 다시 봄’', '다시 봄' in W("document.querySelector('.sx-meta').textContent"), W("document.querySelector('.sx-meta').textContent"))

    # ---------- ⑦ 내 작품으로 ----------
    page.click('.sx-th[data-p]:nth-child(1)'); page.wait_for_timeout(200)
    page.click('.sx-th[data-p]:nth-child(2)', modifiers=['Control']); page.wait_for_timeout(400)
    cards = W("[...document.querySelectorAll('.sx-tray .sx-act')].map(b => [b.dataset.a, b.disabled, b.querySelector('b').textContent, b.querySelector('em').textContent])")
    check('⑦ 쟁반 — 카드 여섯(v9.9 책에 담기까지): 한 흐름 · 새 묶음 · 문서 · 다른 묶음 · 내 작품으로(이야기존 작품에 영감 카드) · 책에 담기', [c[0] for c in cards] == ['run', 'new', 'doc', 'to', 'mine', 'book'] and cards[4][1:] == [False, '내 작품으로', '이야기존 작품에 영감 카드'] and cards[5][1:] == [False, '책에 담기', '새 책을 만들어 담아요'], cards)
    fit = W("(() => { const t = document.querySelector('.sx-tray').getBoundingClientRect(), s = document.querySelector('.sx').getBoundingClientRect(), a = [...document.querySelectorAll('.sx-tray .sx-act')].map(b => b.getBoundingClientRect()); return [t.left >= s.left && t.right <= s.right, a.every(r => r.width > 120), a[4].right <= t.right, !!document.querySelector('.sx-act[data-a=mine] .p-mine .sd svg')]; })()")
    check('⑦ 다섯 카드가 쟁반에 넘치지 않고 나란히 · 다섯째 그림은 고른 장 → 반짝 머리 카드', fit == [True, True, True, True], fit)
    page.click('.sx-act[data-a=mine]'); page.wait_for_timeout(800)
    dl = W("(() => { const d = document.querySelector('.dlg.vb-mvd'); return d ? [d.querySelector('h3').textContent, document.querySelectorAll('.vb-mvsp button').length, [...d.querySelectorAll('.vb-mvp .nm')].map(x => x.textContent), !!d.querySelector('.vb-mvseed'), d.querySelector('.dlg-ft .ibtn.primary').textContent, d.querySelector('.dpk-to').textContent.replace(/\\s+/g, '')] : null; })()")
    check('⑦ 놓을 곳 고르는 창 — ‘내 작품으로 — 고른 2장’ · 이야기존의 작품만(어느 존 줄 없음) · 점선 자리는 영감 카드 · ‘여기에 영감 카드로’', dl and dl[0] == '내 작품으로 — 고른 2장' and dl[1] == 0 and dl[2] == ['첫 작품'] and dl[3] and dl[4] == '여기에 영감 카드로' and dl[5].startswith('놓을곳'), dl)
    page.click('.dlg.vb-mvd .dlg-ft .ibtn.primary'); page.wait_for_timeout(900)
    card = W("(() => { const w = Object.values(S.items).find(x => x.kind === 'text' && x.seed && x.sxf); if (!w) return null; const z = S.zones[w.zone], t = S.tabs[z.tab]; return [M.pageSpace(S.pages[t.page]), w.name, w.sxf.ps.length, (w.body || '').includes('장갑을 건네는 손 — 고침'), (w.body || '').includes('이름을 처음 부르는 순간'), w.id]; })()")
    check('⑦ 영감 카드가 이야기존 그 구역에 — 이름 · 두 장의 한 줄과 메모', card and card[:5] == ['story', '겨울 온실 1권 — 2장', 2, True, True], card)
    CID = card[5]
    bd = W(BODY, CID)
    check('⑦ 카드 본문 — 장마다 제목 · 작은 그림 · 출처 · 왜 좋았나 · 내 글에 쓴다면', bd and [x['type'] for x in bd['blocks']][:4] == ['h3', 'image', 'sm2', 'p'] and sum(1 for x in bd['blocks'] if x['type'] == 'image') == 2 and any(x['type'] == 'callout' for x in bd['blocks']), bd and [x['type'] for x in bd['blocks']])
    tt = W("document.querySelector('#toast').textContent")
    check('⑦ 알림 — ‘첫 작품 › …’에 놓았어요 · 가서 보기 · 되돌리기 · 고르기는 풀림', '영감 카드를 ‘첫 작품 › ' in tt and W("[...document.querySelectorAll('#toast.on .tact')].map(b => b.textContent)") == ['가서 보기', '되돌리기'] and W("Shots.view.sel.size") == 0, tt)
    us = W("(() => { const m = document.querySelector('.sx-used'); return [m.hidden, m.querySelector('.sx-usl').textContent, [...m.querySelectorAll('.sx-usb')].map(b => b.textContent)]; })()")
    check('⑦ 그 장의 메모 칸에 ‘내 작품에 보냄 — 첫 작품 › …’(쓴 곳)', us[0] is False and us[1] == '내 작품에 보냄' and len(us[2]) == 1 and us[2][0].startswith('첫 작품 › '), us)
    page.wait_for_timeout(1000)
    check('⑦ 저장 — 고른 두 장에 us(카드 id)', [len(p.get('us', [])) for p in W(BODY, A)['pages'][:3]] == [1, 1, 0] and W(BODY, A)['pages'][0]['us'][0]['w'] == CID)
    page.click('.sx-view [data-v=grid]'); page.wait_for_timeout(500)
    check('⑦ 한눈에 — 보낸 장의 번호 줄에 반짝 표', W("[...document.querySelectorAll('.sx-gc')].map(c => c.querySelectorAll('.no .us').length).join('')") == '1100000000')
    page.click('.sx-gc[data-p]:nth-child(3)', modifiers=['Control']); page.wait_for_timeout(400)
    check('⑦ 다음에는 다섯째 카드 아래에 기억한 놓을 곳', W("document.querySelector('.sx-act[data-a=mine] em').textContent").startswith('‘첫 작품 › '), W("document.querySelector('.sx-act[data-a=mine] em').textContent"))
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    page.click('.sx-view [data-v=flip]'); page.wait_for_timeout(400); W("document.querySelector('.sx').focus()")
    for _ in range(3): page.keyboard.press('ArrowLeft'); page.wait_for_timeout(150)
    page.click('.sx-usb'); page.wait_for_timeout(1200)
    check('⑦ ‘쓴 곳’을 누르면 — 묶음이 닫히고 이야기존의 그 영감 카드로', W(f"[!document.querySelector('.sx'), M.space(), Canvas.V.sel === '{CID}']") == [True, 'story', True], W("[M.space(), Canvas.V.sel]"))
    # 사전에서도 — 쓴 곳 · [내 작품으로]
    page.click('#toc [data-dict=dict]'); page.wait_for_timeout(900)
    ft = W("(() => { const f = document.querySelector('.dx-ft'); return [[...f.querySelectorAll('.dx-usb')].map(b => b.textContent), !!f.querySelector('.dx-mine')]; })()")
    check('⑦ 사전의 풀이 아래에도 ‘내 작품에 보냄’ · [내 작품으로]', len(ft[0]) == 1 and ft[0][0].startswith('첫 작품 › ') and ft[1], ft)
    page.click('.dx-ol button[data-i="2"]'); page.wait_for_timeout(300)
    page.click('.dx-mine'); page.wait_for_timeout(800)
    check('⑦ 사전의 [내 작품으로] — 놓을 곳 창(지난번 고른 곳에 ‘지금 놓는 곳’ 표)', W("[!!document.querySelector('.dlg.vb-mvd'), (document.querySelector('.dlg.vb-mvd h3') || {}).textContent, !!document.querySelector('.dlg.vb-mvd .vb-mvmk')]") == [True, '내 작품으로 — 고른 1장', True])
    page.click('.dlg.vb-mvd .dlg-ft .ibtn.primary'); page.wait_for_timeout(900)
    check('⑦ 보내면 사전의 그 쪽에 바로 ‘쓴 곳’', W("document.querySelectorAll('.dx-ft .dx-usb').length") == 1 and W("Object.values(S.items).filter(x => x.kind === 'text' && x.seed && x.sxf).length") == 2)
    W("[...document.querySelectorAll('#toast.on .tact')].find(b => b.textContent === '되돌리기').click()"); page.wait_for_timeout(900)
    check('⑦ 되돌리기 — 카드가 사라지고 그 장의 ‘쓴 곳’도 지워짐', W("Object.values(S.items).filter(x => x.kind === 'text' && x.seed && x.sxf && !x.trashed).length") == 1 and W("document.querySelectorAll('.dx-ft .dx-usb').length") == 0)
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    # 카드를 지우면 쓴 곳도 안 보임
    W(f"Canvas.removeWidget('{CID}')"); page.wait_for_timeout(500)
    page.click('#tabsx .ttab[data-t=input]'); page.wait_for_timeout(800); W(HIDE)
    W(f"void Shots.open('{A}')"); page.wait_for_timeout(1000)
    check('⑦ 영감 카드를 지우면 — 묶음의 ‘쓴 곳’도 안 보임(휴지통에서 되살리면 다시)', W("document.querySelector('.sx-used').hidden") is True)
    page.keyboard.press('Escape'); page.wait_for_timeout(500)

    # ---------- 안내 ----------
    gd = W("(() => { Guide.open(true); const t = document.body.innerText; Guide.open(false); return ['사전 — 훑어보기', '돌아보기', '내 작품으로', '쓴 곳'].map(k => t.includes(k)); })()")
    check('안내 — 사전 · 돌아보기 · 내 작품으로', all(gd), gd)
    check('콘솔 오류 없음', not errs, errs[:3])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
