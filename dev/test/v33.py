# v3.3 시험 — 함께 편집(덮어쓰기 막기 · 정한 것 ②): 같은 문서 · 글 위젯을 다른 곳(다른 기기 · 두 사람 · 다른 탭)이 고치는 중이면 ‘비춤’
#   다른 곳은 시험 틀의 __fbRemote(저장소에 바로 쓰고 알림 — 이 화면의 Store를 거치지 않음)로 흉내
#   ① 표 — 창을 열면 내 표 · 본문 지켜보기 · 닫으면 지움 · 이 브라우저 사본에는 없음
#   ② 비춤 — 다른 곳의 표가 있으면 읽기만(작가 앱 점선 · 상태 글) · 그쪽 저장 → 새 글로
#   ③ 넘겨받기 — 비춤을 누름 → 내 표 · 그쪽 마지막 저장(넘겨줌)을 받고 고치는 쪽
#   ④ 넘겨주기 — 고치는 중 다른 곳이 표를 가져감 → 남은 글 저장 · 비춤 · 비춤에서 친 글은 안 들어감
#   ⑤ 잠들었다 깸 — 내 표가 늦었고 그사이 다른 곳이 가져가 고침 → 쓰지 않고 저장소의 글로(덮어쓰기 없음)
#   ⑥ 표를 쥔 쪽이 이김 — 여기서 안 고쳤으면 그 글로 · 고쳤으면 이쪽 글로 다시
#   ⑦ 고치던 쪽이 닫음 → 비춤이 이어받음
#   ⑧ 판의 글 위젯 — 고치는 동안 내 표 · 다른 곳이 고치면 점선 · 누르면 넘겨받아 고침 · 넘겨주기 · 그쪽 글로 새로
#   ⑨ 새로고침 — 이 탭이 남긴 표 · 없는 위젯의 표는 치우고 다른 곳의 표는 그대로
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

def blocks(t): return json.dumps([{ 'id': 'd1', 'type': 'p', 'runs': [{ 't': t }] }], ensure_ascii=False)

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1000, scale=1)
    W = page.evaluate
    toast = lambda: W("(document.querySelector('#toast') || {}).textContent || ''")
    LV = lambda i: W(f"S.live['{i}'] ? S.live['{i}'].dev : null")
    SLV = lambda i: W(f"(__fbStore.live || {{}})['{i}'] ? __fbStore.live['{i}'].dev : null")
    TXT = lambda: W("[...document.querySelectorAll('.vb-doc .ehost .bt')].map(b => b.textContent).join('/')")
    SBODY = lambda i: W(f"(() => {{ const b = (__fbStore.bodies || {{}})['{i}']; return b ? [b.dev || null, b.blocks.map(x => (x.runs || []).map(r => r.t).join('')).join('/')] : null; }})()")
    MODE = lambda: W("Docs.mode")
    EDITABLE = lambda: W("(() => { const b = document.querySelector('.vb-doc .ehost .bt'); return b ? b.isContentEditable : null; })()")
    STATUS = lambda: W("(document.querySelector('#st-dsave') || {}).textContent || ''")
    def remote(c, i, body):
        W(f"__fbRemote('{c}', '{i}', {body})")
    page.goto(URL); page.wait_for_timeout(1400)
    W("App.setSpace('scrap')"); page.wait_for_timeout(500)
    ZS = W("Canvas.curZone().id")
    W(f"""(() => {{ tx(null, put => put('items', 'wdoc', {{ kind: 'doc', zone: '{ZS}', x: 24, y: 60, w: 320, h: 260, z: 1, hidden: false, name: '1화 초안', prev: '첫 장면', chars: 4, at: 5, createdAt: 1 }}), {{ quiet: true }}); return Store.putBody('wdoc', {{ blocks: {blocks('첫 장면')}, chars: 4, at: 5 }}); }})()""")
    page.wait_for_timeout(600)
    DEV = W("Live.dev")
    check('준비 — 문서 하나(본문 ‘첫 장면’) · 이 탭의 표 이름', bool(DEV) and SBODY('wdoc') == [None, '첫 장면'], DEV)

    # ① 표
    W("Docs.open('wdoc')"); page.wait_for_timeout(1800)
    check('창을 열면 고치는 쪽 · 내 표(화면 · 저장소) · 본문 지켜보기', [MODE(), LV('wdoc'), SLV('wdoc'), W("__fbWatchers()['bodies/wdoc'] || 0")] == ['edit', DEV, DEV, 1], [MODE(), LV('wdoc'), SLV('wdoc')])
    check('글은 ‘첫 장면’ · 고칠 수 있음', [TXT(), EDITABLE()] == ['첫 장면', True], TXT())
    page.wait_for_timeout(400)
    check('표는 이 브라우저 사본에 없음 · 백업 칸에도 없음', W("(() => { const j = JSON.parse(localStorage.getItem(Store.KEY) || '{}'); return [('live' in j), DATA_COLLS.includes('live')]; })()") == [False, False])
    W("Docs.close()"); page.wait_for_timeout(400)
    check('닫으면 내 표를 지움 · 지켜보기도 끔', [LV('wdoc'), SLV('wdoc'), W("__fbWatchers()['bodies/wdoc'] || 0")] == [None, None, 0])

    # ② 비춤
    remote('live', 'wdoc', "{ dev: 'dOther', at: Date.now() }"); page.wait_for_timeout(150)
    check('다른 곳의 표가 옴 → 다른 곳에서 고치는 중', W("Live.state('wdoc')") == 'other')
    W("Docs.open('wdoc')"); page.wait_for_timeout(1800)
    st = W("(() => { const h = document.querySelector('.vb-doc .ehost'); return [h.classList.contains('edoc'), h.classList.contains('ed-mirror'), getComputedStyle(h, '::before').content]; })()")
    check('비춤으로 열림 — 작가 앱 점선 ‘다른 곳에서 고치는 중 — 누르면 여기서 고쳐요’', MODE() == 'mirror' and st[:2] == [True, True] and '다른 곳에서 고치는 중 — 누르면 여기서 고쳐요' in st[2], st)
    check('읽기만 · 상태 ‘N자 · 다른 곳에서 고치는 중’ · 그쪽 표 그대로', [EDITABLE(), STATUS(), LV('wdoc')] == [False, '4자 · 다른 곳에서 고치는 중', 'dOther'], [EDITABLE(), STATUS()])
    remote('bodies', 'wdoc', f"{{ blocks: {blocks('첫 장면 — 비 오는 날')}, chars: 11, at: Date.now(), dev: 'dOther' }}"); page.wait_for_timeout(400)
    check('그쪽이 저장하면 새 글로 · 글자 수도', [TXT(), STATUS()] == ['첫 장면 — 비 오는 날', '11자 · 다른 곳에서 고치는 중'], [TXT(), STATUS()])
    check('판의 문서 위젯도 새 글로', '비 오는 날' in W("document.querySelector('#st-inner .wbw[data-wb=\"wdoc\"] .vb-dpv').textContent"))
    page.keyboard.type('X'); page.wait_for_timeout(200)
    check('비춤에 친 글은 안 들어감', TXT() == '첫 장면 — 비 오는 날')

    # ③ 넘겨받기
    W("window.__t0 = Date.now()")
    page.click('.vb-doc .ehost .bt'); page.wait_for_timeout(150)
    check('비춤을 누름 → ‘넘겨받는 중…’ · 내 표를 씀', [STATUS(), LV('wdoc'), SLV('wdoc')] == ['넘겨받는 중…', DEV, DEV], [STATUS(), LV('wdoc')])
    remote('bodies', 'wdoc', f"{{ blocks: {blocks('첫 장면 — 비 오는 날, 우산 없이')}, chars: 16, at: Date.now(), dev: 'dOther' }}"); page.wait_for_timeout(700)
    check('그쪽의 마지막 저장(넘겨줌)이 오면 바로 — 그 글로 고치는 쪽', [MODE(), TXT(), EDITABLE()] == ['edit', '첫 장면 — 비 오는 날, 우산 없이', True], [MODE(), TXT(), W("Date.now() - __t0")])
    check('알림 ‘여기서 고쳐요’', '여기서 고쳐요' in toast(), toast())
    check('넘겨받은 뒤에도 지켜보기는 하나', W("__fbWatchers()['bodies/wdoc'] || 0") == 1)

    # ④ 넘겨주기(깨어 있던 쪽)
    page.click('.vb-doc .ehost .bt'); page.keyboard.press('End'); page.keyboard.type(' 그리고'); page.wait_for_timeout(120)
    remote('live', 'wdoc', "{ dev: 'dOther', at: Date.now() }"); page.wait_for_timeout(900)
    check('다른 곳이 표를 가져감 → 친 글을 저장(넘겨줌)하고 비춤으로', [MODE(), SBODY('wdoc'), EDITABLE()] == ['mirror', [DEV, '첫 장면 — 비 오는 날, 우산 없이 그리고'], False], [MODE(), SBODY('wdoc')])
    check('알림 ‘다른 곳에서 이 글을 고치기 시작했어요’', '다른 곳에서 이 글을 고치기 시작했어요' in toast(), toast())
    check('그쪽 표는 그대로(지우지 않음)', [LV('wdoc'), SLV('wdoc')] == ['dOther', 'dOther'])

    # ⑤ 잠들었다 깸 — 덮어쓰기 막기
    page.click('.vb-doc .ehost .bt'); page.wait_for_timeout(1900)
    check('다시 넘겨받음(그쪽 저장이 없으면 1.5초 뒤)', [MODE(), LV('wdoc')] == ['edit', DEV], MODE())
    W("Live._age('wdoc', 60000)")
    W(f"(() => {{ __fbStore.live.wdoc = {{ dev: 'dPhone', at: Date.now() }}; __fbStore.bodies.wdoc = {{ blocks: {blocks('폰에서 밤새 고친 글')}, chars: 10, at: Date.now(), dev: 'dPhone' }}; }})()")
    check('(덮개를 닫은 사이 폰이 넘겨받아 고침 — 이 화면은 아직 모름)', [LV('wdoc'), W("Live.late('wdoc')")] == [DEV, True])
    page.click('.vb-doc .ehost .bt'); page.keyboard.press('End'); page.keyboard.type(' 덮어쓰기?'); page.wait_for_timeout(1600)
    check('깬 뒤 친 글은 저장소에 안 씀 — 폰의 글 그대로', SBODY('wdoc') == ['dPhone', '폰에서 밤새 고친 글'], SBODY('wdoc'))
    check('창은 비춤으로 · 폰의 글을 보여 줌 · 알림', [MODE(), TXT()] == ['mirror', '폰에서 밤새 고친 글'] and '다른 곳에서 이 글을 고치기 시작했어요' in toast(), [MODE(), TXT(), toast()])

    # ⑤-2 깼는데 표는 비어 있음 — 폰이 넘겨받아 고치고 닫은 뒤(그사이 본문만 바뀜)
    page.click('.vb-doc .ehost .bt'); page.wait_for_timeout(1900)
    check('넘겨받아 고치는 쪽(폰의 글로)', [MODE(), TXT(), LV('wdoc')] == ['edit', '폰에서 밤새 고친 글', DEV], [MODE(), TXT()])
    page.click('.vb-doc .ehost .bt'); page.keyboard.press('End'); page.keyboard.type(' 고침'); page.wait_for_timeout(1100)
    check('(여기서 고쳐 저장)', SBODY('wdoc') == [DEV, '폰에서 밤새 고친 글 고침'], SBODY('wdoc'))
    W("Live._age('wdoc', 60000)")
    W(f"(() => {{ delete __fbStore.live.wdoc; __fbStore.bodies.wdoc = {{ blocks: {blocks('폰이 고치고 닫은 글')}, chars: 10, at: Date.now(), dev: 'dPhone' }}; }})()")
    page.click('.vb-doc .ehost .bt'); page.keyboard.press('End'); page.keyboard.type(' 깬 뒤'); page.wait_for_timeout(1600)
    check('깬 뒤 친 글은 안 씀 — 폰이 고치고 닫은 글 그대로', SBODY('wdoc') == ['dPhone', '폰이 고치고 닫은 글'], SBODY('wdoc'))
    check('창은 그 글로(고치는 쪽 그대로 · 내 표) · 알림 ‘자리를 비운 사이’', [MODE(), TXT(), LV('wdoc'), SLV('wdoc')] == ['edit', '폰이 고치고 닫은 글', DEV, DEV] and '자리를 비운 사이' in toast(), [MODE(), TXT(), toast()])
    # ⑤-3 깨기만(안 침) — 화면이 다시 보이면 저장소를 보고 그 글로
    W("Live._age('wdoc', 60000)")
    W(f"(() => {{ __fbStore.bodies.wdoc = {{ blocks: {blocks('폰이 또 고친 글')}, chars: 8, at: Date.now(), dev: 'dPhone' }}; }})()")
    W("document.dispatchEvent(new Event('visibilitychange'))"); page.wait_for_timeout(900)
    check('화면이 다시 보이면(깸) 그사이 고친 글로 · 저장소는 그대로', [TXT(), SBODY('wdoc')] == ['폰이 또 고친 글', ['dPhone', '폰이 또 고친 글']], [TXT(), SBODY('wdoc')])
    # ⑤-4 깼는데 그사이 아무도 안 고침 — 친 글은 그대로 저장
    W("Live._age('wdoc', 60000)")
    page.click('.vb-doc .ehost .bt'); page.keyboard.press('End'); page.keyboard.type(' 이어서'); page.wait_for_timeout(1600)
    check('아무도 안 고쳤으면 깬 뒤 친 글도 저장', SBODY('wdoc') == [DEV, '폰이 또 고친 글 이어서'], SBODY('wdoc'))
    # ⑤-5 막 깬 뒤 늦게 온 다른 곳의 저장 — 이쪽이 고쳤어도 덮지 않고 그 글로
    W("Live._age('wdoc', 60000)"); W("document.dispatchEvent(new Event('visibilitychange'))"); page.wait_for_timeout(600)
    remote('bodies', 'wdoc', f"{{ blocks: {blocks('폰의 마지막 저장')}, chars: 8, at: Date.now(), dev: 'dPhone' }}"); page.wait_for_timeout(500)
    check('막 깬 뒤 늦게 온 저장은 그 글로(이쪽 글로 덮지 않음)', [TXT(), SBODY('wdoc')] == ['폰의 마지막 저장', ['dPhone', '폰의 마지막 저장']], [TXT(), SBODY('wdoc')])

    # ⑥ 표를 쥔 쪽이 이김
    W("Live._ungap('wdoc')")
    check('(깬 지 오래 — 고치는 쪽)', [MODE(), W("Live.late('wdoc')"), W("Live.gapped('wdoc')")] == ['edit', False, False])
    remote('bodies', 'wdoc', f"{{ blocks: {blocks('옛 탭의 늦은 저장')}, chars: 9, at: Date.now(), dev: 'dZ' }}"); page.wait_for_timeout(500)
    check('여기서 아직 안 고쳤으면 늦게 온 그 글로(이쪽 저장 없음)', [TXT(), SBODY('wdoc')[0]] == ['옛 탭의 늦은 저장', 'dZ'], [TXT(), SBODY('wdoc')])
    page.click('.vb-doc .ehost .bt'); page.keyboard.press('End'); page.keyboard.type(' 내 글'); page.wait_for_timeout(1100)
    remote('bodies', 'wdoc', f"{{ blocks: {blocks('옛 탭이 또 덮음')}, chars: 8, at: Date.now(), dev: 'dZ' }}"); page.wait_for_timeout(600)
    check('여기서 고친 뒤 다른 곳이 쓰면 이쪽 글로 다시(표를 쥔 쪽이 이김)', [SBODY('wdoc'), TXT()] == [[DEV, '옛 탭의 늦은 저장 내 글'], '옛 탭의 늦은 저장 내 글'], [SBODY('wdoc'), TXT()])

    # ⑦ 고치던 쪽이 닫음 → 비춤이 이어받음
    remote('live', 'wdoc', "{ dev: 'dOther', at: Date.now() }"); page.wait_for_timeout(900)
    check('(다른 곳이 넘겨받음 → 비춤)', MODE() == 'mirror')
    remote('live', 'wdoc', 'null'); page.wait_for_timeout(700)
    check('그쪽이 닫으면 이쪽이 이어받음 · 내 표 · 알림', [MODE(), LV('wdoc'), EDITABLE()] == ['edit', DEV, True] and '다른 곳에서 닫았어요' in toast(), [MODE(), LV('wdoc'), toast()])
    W("Docs.close()"); page.wait_for_timeout(400)
    check('닫음 → 표 지움', [LV('wdoc'), SLV('wdoc')] == [None, None])

    # ⑧ 판의 글 위젯
    W("App.setSpace('video')"); page.wait_for_timeout(500)
    ZA = W("Canvas.curZone().id")
    W(f"tx(null, put => put('items', 'wtx', {{ kind: 'text', zone: '{ZA}', x: 24, y: 60, w: 320, h: 200, z: 9, hidden: false, name: '', body: '고백 대사', createdAt: 1 }}), {{ quiet: true }})"); page.wait_for_timeout(1200)
    WB = '#st-inner .wbw[data-wb="wtx"]'
    W("Docs.startText('wtx')"); page.wait_for_timeout(1200)
    check('글 위젯을 고치는 동안 내 표 · 지켜보기', [W("Docs.textLive"), LV('wtx'), W("__fbWatchers()['bodies/wtx'] || 0")] == ['wtx', DEV, 1])
    W("Docs.stopText()"); page.wait_for_timeout(400)
    check('그만 고치면 표 지움', [W("Docs.textLive"), LV('wtx'), SLV('wtx'), W("__fbWatchers()['bodies/wtx'] || 0")] == [None, None, None, 0])
    remote('live', 'wtx', "{ dev: 'dOther', at: Date.now() }"); page.wait_for_timeout(500)
    st = W(f"(() => {{ const b = document.querySelector('{WB} .wbw-b'), h = b.querySelector('.wbw-ed'); return [b.classList.contains('vb-mirror'), h.classList.contains('edoc') && h.classList.contains('ed-mirror'), getComputedStyle(h, '::before').content]; }})()")
    check('다른 곳이 고치는 중 → 판의 글 위젯에 점선 ‘다른 곳에서 고치는 중 — 누르면 여기서 고쳐요’', st[:2] == [True, True] and '다른 곳에서 고치는 중' in st[2], st)
    page.click(f'{WB} .wbw-b .bt'); page.wait_for_timeout(150)
    check('누르면 ‘넘겨받는 중…’ · 내 표', '넘겨받는 중' in toast() and LV('wtx') == DEV, toast())
    page.wait_for_timeout(1800)
    check('1.5초 뒤 그 자리에서 고침 · 점선 없음', [W("Docs.textLive"), W(f"document.querySelector('{WB} .wbw-b').classList.contains('vb-mirror')")] == ['wtx', False])
    page.keyboard.press('End'); page.keyboard.type('!'); page.wait_for_timeout(100)
    remote('live', 'wtx', "{ dev: 'dOther', at: Date.now() }"); page.wait_for_timeout(900)
    check('다른 곳이 가져감 → 친 글 저장(넘겨줌) · 읽기로 · 점선', [W("Docs.textLive"), SBODY('wtx'), W(f"document.querySelector('{WB} .wbw-b').classList.contains('vb-mirror')")] == [None, [DEV, '고백 대사!'], True], [W("Docs.textLive"), SBODY('wtx')])
    check('알림 ‘다른 곳에서 이 글을 고치기 시작했어요’', '다른 곳에서 이 글을 고치기 시작했어요' in toast(), toast())
    W(f"(() => {{ const T = Date.now(); __fbRemote('bodies', 'wtx', {{ blocks: {blocks('고백 대사 — 비 맞으며')}, chars: 11, at: T, dev: 'dOther' }}); __fbRemote('items', 'wtx', Object.assign({{}}, S.items.wtx, {{ body: '고백 대사 — 비 맞으며', chars: 11, at: T }})); }})()")
    page.wait_for_timeout(900)
    check('그쪽이 고치면 판의 글 위젯도 새 글로(점선 그대로)', [W(f"document.querySelector('{WB} .wbw-b .bt').textContent"), W(f"document.querySelector('{WB} .wbw-b').classList.contains('vb-mirror')")] == ['고백 대사 — 비 맞으며', True])

    # ⑨ 새로고침 — 지난 표 치우기
    remote('live', 'wdoc', f"{{ dev: '{DEV}', at: Date.now() }}"); remote('live', 'wgone', "{ dev: 'dX', at: Date.now() }")
    page.wait_for_timeout(300); page.reload(); page.wait_for_timeout(3200)
    check('새로고침 — 이 탭이 남긴 표 · 없는 위젯의 표는 치우고 다른 곳이 고치는 글의 표는 그대로', [W("Live.dev"), SLV('wdoc'), SLV('wgone'), SLV('wtx')] == [DEV, None, None, 'dOther'], [SLV('wdoc'), SLV('wgone'), SLV('wtx')])
    check('콘솔 오류 없음', not [e for e in errs if 'error' in e.lower()], errs)
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
