# v4.6 시험 — 영상 시각(작가가 고른 추천 ★2 ‘시각 링크’ · 12/9 13:51 건의 — vtime.js)
#   ① 메모 속 시각: 영상 위젯 · 타래 영상 장 메모의 12:40 · 1:02:03(영상 길이 안) = 시각 표 → 누르면 유튜브 그 장면부터(새 탭) · 쓰는 중에는 보통 글 · 나오면 다시 표
#   ② 영상 시각 넣기: 문서 창 ‘영상 시각’ · Ctrl+Shift+K(판의 글 위젯 · 타래 메모 장) → 고르는 창(썸네일 격자 · 찾기(초성) · 같은 영상은 하나 · 재생목록 빼고 · 18개씩 더 보기)
#      → ②단계(분 · 초 · 막대 · 넣을 글) → 커서 자리에 ‘제목 · 12:40’ 링크(편집기 보통 링크 — 저장 · Ctrl+Z · 이어 치는 글은 링크 밖) · 고른 글자 = 링크 글 · 본문에 커서가 없으면 맨 끝
#      타래 메모 장 = 바로 앞 영상 장을 골라 둔 채 ②부터
#   ③ 문서 속 시각 링크를 누르면 메뉴: 보기 · 영상함에서 그 영상 · 시각 바꾸기(글이 ‘… · 시각’ 꼴이면 시각만 바뀜) · 링크 지우기 · 읽기만이면 앞 둘 · 오류 없음
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1000, scale=1)
    W = page.evaluate
    WB = lambda wid: f'#st-inner .wbw[data-wb="{wid}"]'
    dlg = lambda: W("!!document.querySelector('.dlg.vb-vt')")
    step2 = lambda: W("(() => { const e = document.querySelector('.dlg.vb-vt .vb-vt2'); return !!e && !e.hidden; })()")
    cards = lambda: W("[...document.querySelectorAll('.dlg.vb-vt .vb-vtc > b')].map(e => e.textContent)")
    menu = lambda: W("(() => { const m = document.querySelector('body > .menu'); return m ? m.innerText.split('\\n').map(s => s.trim()).filter(Boolean) : null; })()")
    opened = lambda: W("window.__opened.slice()")
    def runs(sel='.vb-doc .ehost'):
        return W(f"(() => {{ const h = document.querySelector('{sel}'); if (!h) return null; return [...h.querySelectorAll('.bt')].map(bt => {{ const out = []; [...bt.childNodes].forEach(n => {{ const x = [n.nodeType === 3 ? '' : (JSON.parse(n.dataset.m || '{{}}').link || ''), n.textContent.replace(/\\u200B/g, '')]; if (!x[1]) return; const l = out[out.length - 1]; if (l && l[0] === x[0]) l[1] += x[1]; else out.push(x); }}); return out; }}); }})()")
    zw = lambda sel='.vb-doc .ehost': W(f"(() => {{ const h = document.querySelector('{sel}'); return h ? (h.textContent.match(/\\u200B/g) || []).length : -1; }})()")
    page.goto(URL); page.wait_for_timeout(1500)
    W("(() => { window.__opened = []; window.open = function (u) { window.__opened.push(u); return null; }; })()")
    Z = W("Canvas.curZone().id")
    W(f"""(() => {{ tx(null, put => {{
      put('items', 'v1', {{ kind: 'video', zone: '{Z}', x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'aaaaaaaaaa1', kind2: 'video', url: 'https://youtu.be/aaaaaaaaaa1', title: '계약 결혼 3화 — 우산 장면', channel: '웹소설 연구소', dur: '15:00', memo: '도입 @0:45 · 우산 @12:40 — 설렘\\n밤 23:30은 @ 없음 · @1:02:03은 길이 밖 · 2024:12도 아님', createdAt: 10 }});
      put('items', 'v2', {{ kind: 'video', zone: '{Z}', x: 360, y: 40, w: 300, h: 268, z: 2, hidden: false, vid: 'aaaaaaaaaa2', kind2: 'video', url: 'https://youtu.be/aaaaaaaaaa2', title: '비밀 정원의 밀회', channel: '로판 작법 노트', dur: '', memo: '고백 @1:02:15', createdAt: 20 }});
      put('items', 'v1b', {{ kind: 'video', zone: '{Z}', x: 700, y: 400, w: 300, h: 268, z: 7, hidden: false, vid: 'aaaaaaaaaa1', kind2: 'video', url: 'https://youtu.be/aaaaaaaaaa1', title: '계약 결혼 3화 — 우산 장면', channel: '웹소설 연구소', dur: '15:00', memo: '', createdAt: 5 }});
      put('items', 'pl1', {{ kind: 'video', zone: '{Z}', x: 1040, y: 400, w: 300, h: 268, z: 8, hidden: false, vid: 'PLaaaaaaaaaaaaaa', kind2: 'playlist', url: 'https://youtube.com/playlist?list=PLaaaaaaaaaaaaaa', title: '재생목록 — 빼야 함', channel: '', dur: '', memo: '', createdAt: 6 }});
      put('items', 'tx1', {{ kind: 'text', zone: '{Z}', x: 24, y: 400, w: 300, h: 180, z: 4, hidden: false, name: '', body: '플롯 메모', createdAt: 40 }});
      put('items', 'dc1', {{ kind: 'doc', zone: '{Z}', x: 700, y: 40, w: 320, h: 260, z: 3, hidden: false, name: '3화 플롯', prev: '우산 장면은 여기서 본다', chars: 12, at: 1, createdAt: 30 }});
      put('items', 'v4', {{ kind: 'video', zone: '{Z}', x: 360, y: 400, w: 300, h: 268, z: 5, hidden: false, vid: 'aaaaaaaaaa4', kind2: 'video', url: 'https://youtu.be/aaaaaaaaaa4', title: '타래 1장 — 시작', channel: '', dur: '20:00', memo: '시작 @3:05', createdAt: 60 }});
      put('box', 'bx1', {{ vid: 'aaaaaaaaaa9', kind: 'video', url: 'https://youtu.be/aaaaaaaaaa9', title: '상자 속 영상 — 첫 키스 장면 분석', channel: '드라마 리뷰', dur: '18:22', at: 3 }});
    }}, {{ quiet: true }}); App.render(); }})()""")
    W("Store.putBody('dc1', { blocks: [{ id: 'b1', type: 'p', runs: [{ t: '우산 장면은 여기서 본다' }] }, { id: 'b2', type: 'p', runs: [{ t: '둘째 줄' }] }], chars: 14, at: 1 })")
    page.wait_for_timeout(500)
    tid = W("Tarae.fromWidget('v4')"); page.wait_for_timeout(500)
    if W("!!document.querySelector('.trl-dlg')"): page.click('.trl-dlg .dlg-x'); page.wait_for_timeout(300)
    W(f"""(() => {{ const t0 = Date.now(); tx(null, put => put('items', 'm1', {{ kind: 'text', tarae: '{tid}', prev: 'v4', o: t0, name: '', body: '이 장면 메모', createdAt: t0 }}), {{ quiet: true }}); }})()""")
    page.wait_for_timeout(300)
    W("document.querySelectorAll('.toast, #toast').forEach(t => t.remove())")

    # ① 메모 속 시각
    st = W(f"[...document.querySelectorAll('{WB('v1')} .vb-memo .vb-ts:not(.bad)')].map(e => [e.textContent, +e.dataset.t])")
    bad = W(f"[...document.querySelectorAll('{WB('v1')} .vb-memo .vb-ts.bad')].map(e => [e.textContent, e.dataset.t || null, e.title])")
    check('(v4.6.2) @를 붙인 시각만 단추 — @0:45 · @12:40(그냥 23:30 · 2024:12는 글 그대로)', st == [['@0:45', 45], ['@12:40', 760]], st)
    check('(v4.6.2) 영상 길이(15:00)보다 뒤인 @1:02:03은 흐린 단추 — 누르는 시각 없음 · 풍선에 까닭', len(bad) == 1 and bad[0][0] == '@1:02:03' and bad[0][1] is None and '영상 길이(15:00)보다 뒤' in bad[0][2], bad)
    st = W(f"(() => {{ const t = document.querySelector('{WB('v1')} .vb-memo .vb-ts:not(.bad)'); return [getComputedStyle(t, '::before').content, getComputedStyle(t.querySelector('.vb-at')).display]; }})()")
    check('(v4.6.2) 단추에는 @ 대신 ▶(적은 글은 @12:40 그대로)', '▶' in st[0] and st[1] == 'none', st)
    check('메모 속 시각 — 글은 그대로', True and W(f"document.querySelector('{WB('v1')} .vb-memo').textContent === S.items.v1.memo"), st)
    check('길이를 모르면 @시각은 다 단추(@1:02:15)', W(f"[...document.querySelectorAll('{WB('v2')} .vb-memo .vb-ts:not(.bad)')].map(e => e.textContent)") == ['@1:02:15'])
    st = W(f"(() => {{ const m = document.querySelector('{WB('v1')} .vb-memo'); return [m.style.getPropertyValue('--vb-ml'), Math.round(m.getBoundingClientRect().height), Math.round(parseFloat(getComputedStyle(m).lineHeight))]; }})()")
    check('(v4.6.2) 판의 영상 위젯 메모는 칸에 드는 줄 수만큼(반쯤 잘린 줄 없음)', st[0] == '1' and st[1] <= st[2] + 1, st)
    page.click(f"{WB('v1')} .vb-memo .vb-ts >> nth=1"); page.wait_for_timeout(250)
    mm = W("[...document.querySelectorAll('body > .menu.vw-ask > *')].map(e => e.textContent.trim())")   # v4.10 바로 유튜브가 아니라 고르는 칸이 먼저(보면서 메모 · 유튜브에서 보기)
    check('(v4.10) 시각 표를 누르면 고르는 칸이 먼저 — ‘12:40부터’ · 아직 새 탭 없음 · 메모는 쓰는 중이 되지 않음', len(mm) == 3 and mm[1] == '보면서 메모12:40부터 · 앱 안에서' and mm[2] == '유튜브에서 보기12:40부터 · 새 탭' and opened() == [] and not W("document.activeElement.classList.contains('vb-memo')"), [mm, opened()])
    page.click('body > .menu.vw-ask button >> nth=1'); page.wait_for_timeout(250)
    check('‘유튜브에서 보기’ → 유튜브 그 장면부터(새 탭) · 메모는 쓰는 중이 되지 않음', opened() == ['https://www.youtube.com/watch?v=aaaaaaaaaa1&t=760s'] and not W("document.activeElement.classList.contains('vb-memo')"), [opened(), W("document.activeElement.className")])
    page.click(f"{WB('v1')} .vb-memo", position={'x': 4, 'y': 8}); page.wait_for_timeout(250)
    st = W(f"[document.activeElement.classList.contains('vb-memo'), getComputedStyle(document.querySelector('{WB('v1')} .vb-ts')).backgroundColor, getComputedStyle(document.querySelector('{WB('v1')} .vb-ts')).cursor]")
    check('메모를 쓰는 중에는 보통 글(표 바탕 · 손가락 모양 없음)', st == [True, 'rgba(0, 0, 0, 0)', 'text'], st)
    st = W(f"(() => {{ const e = document.querySelector('{WB('v1')}'); return [getComputedStyle(e.querySelector('.vb-ts .vb-at')).display, getComputedStyle(e.querySelector('.vb-meta'), '::before').content, Math.round(e.querySelector('.vb-th').getBoundingClientRect().height), getComputedStyle(e.querySelector('.vb-ch')).display]; }})()")
    check('(v4.6.2) 쓰는 중 — @가 보이고 · 아래 줄에 ‘@12:40처럼 쓰면 …’ 알림(채널 대신) · 썸네일은 얇은 띠(메모 칸이 넓어짐)', st[0] == 'inline' and '@12:40처럼 쓰면' in st[1] and st[2] == 40 and st[3] == 'none', st)
    page.keyboard.press('Control+End'); page.keyboard.type(' · 끝 @14:59 · 그냥 14:30'); page.wait_for_timeout(150); page.keyboard.press('Escape'); page.wait_for_timeout(900)
    st = W(f"[S.items.v1.memo.endsWith('끝 @14:59 · 그냥 14:30'), [...document.querySelectorAll('{WB('v1')} .vb-memo .vb-ts:not(.bad)')].map(e => e.textContent), Math.round(document.querySelector('{WB('v1')} .vb-th').getBoundingClientRect().height) > 100]")
    check('나오면 저장 · 새 @시각도 단추로(그냥 14:30은 글) · 썸네일 다시 크게', st == [True, ['@0:45', '@12:40', '@14:59'], True], st)
    # (v4.6.1) 쓰는 중에 이미 저장됐어도(멈춤 0.6초) 나오면 바로 표
    page.click(f"{WB('v2')} .vb-memo", position={'x': 4, 'y': 8}); page.wait_for_timeout(200)
    page.keyboard.press('Control+End'); page.keyboard.type(' · 끝 @1:05:00'); page.wait_for_timeout(1100)
    st0 = W("S.items.v2.memo.endsWith('끝 @1:05:00')")
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    st = W(f"[...document.querySelectorAll('{WB('v2')} .vb-memo .vb-ts')].map(e => e.textContent)")
    check('쓰는 중에 저장된 뒤 나와도 바로 표(v4.6.1 — 진짜 사이트에서 찾음)', st0 and st == ['@1:02:15', '@1:05:00'], [st0, st])
    W(f"Tarae.open('{tid}')"); page.wait_for_timeout(900)
    st = W("[...document.querySelectorAll('.trl-pg[data-pg=\"v4\"] .vb-tmemo .vb-ts')].map(e => e.textContent)")
    page.click('.trl-pg[data-pg="v4"] .vb-tmemo .vb-ts'); page.wait_for_timeout(250)
    page.click('body > .menu.vw-ask button >> nth=1'); page.wait_for_timeout(250)   # v4.10 고르는 칸 → 유튜브에서 보기
    check('타래 영상 장 메모의 @시각도 단추 · 누르면(고르는 칸 → 유튜브에서 보기) 그 장면부터', st == ['@3:05'] and opened()[-1] == 'https://www.youtube.com/watch?v=aaaaaaaaaa4&t=185s', [st, opened()[-1:]])
    W("(() => { const m = document.querySelector('.trl-pg[data-pg=\"v4\"] .vb-tmemo'); m.focus(); })()"); page.wait_for_timeout(200)
    st = W("(() => { const li = document.querySelector('.trl-pg[data-pg=\"v4\"]'); const m = li.querySelector('.vb-meta'); return [document.activeElement === li.querySelector('.vb-tmemo'), getComputedStyle(m, '::before').content, getComputedStyle(m).display]; })()")
    check('(v4.6.2) 타래 메모를 쓰는 중에도 아래 줄에 ‘@12:40처럼 쓰면 …’ 알림', st[0] and '@12:40처럼 쓰면' in st[1] and st[2] != 'none', st)
    W("document.activeElement && document.activeElement.blur && document.activeElement.blur()"); page.wait_for_timeout(300)

    # ②-1 타래 메모 장에서 Ctrl+Shift+K → 앞 영상 장을 골라 둔 채 ②부터
    W("Docs.startText('m1')"); page.wait_for_timeout(1500)
    page.keyboard.press('Control+Shift+K'); page.wait_for_timeout(700)
    st = W("[!!document.querySelector('.dlg.vb-vt'), (() => { const e = document.querySelector('.dlg.vb-vt .vb-vt2'); return !!e && !e.hidden; })(), (document.querySelector('.vb-vtinfo b') || {}).textContent, (document.querySelector('#vt-txt') || {}).value, document.activeElement && document.activeElement.id]")
    check('타래 메모 장 — 바로 앞 영상 장(1장)을 골라 둔 채 시각부터 · 분 칸에 초점', st == [True, True, '타래 1장 — 시작', '타래 1장 — 시작 · 0:00', 'vt-m'], st)
    page.keyboard.type('3:05'); page.keyboard.press('Enter'); page.wait_for_timeout(1200)
    st = runs('.trl-pg[data-pg="m1"] .edoc')
    check('메모 장에 ‘타래 1장 — 시작 · 3:05’ 링크', st and any(x[0] == 'https://www.youtube.com/watch?v=aaaaaaaaaa4&t=185s' and x[1] == '타래 1장 — 시작 · 3:05' for x in sum(st, [])), st)
    W("Docs.stopText()"); page.wait_for_timeout(700)
    W("Tarae.close && Tarae.close()"); page.wait_for_timeout(500)
    if W("!!document.querySelector('.trl-dlg')"): page.click('.trl-dlg .dlg-x'); page.wait_for_timeout(300)

    # ②-2 문서 창 — 커서 자리에
    W("Docs.open('dc1')"); page.wait_for_timeout(1700)
    check('문서 창 도구줄에 ‘영상 시각’(꾸미기 앞)', W("(() => { const b = document.querySelector('.vb-doc .dtools [data-a=\"vtime\"]'); return !!b && b.nextElementSibling === document.querySelector('.vb-doc .dtools [data-a=\"deco\"]') && b.textContent.trim() === '영상 시각'; })()"))
    W("(() => { const bt = document.querySelector('.vb-doc .ehost .bt'); bt.focus(); const t = bt.firstChild; const r = document.createRange(); r.setStart(t, 2); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); })()")
    page.click('.vb-doc .dtools [data-a="vtime"]'); page.wait_for_timeout(900)
    st = cards()
    check('고르는 창 ① — 썸네일 격자 · 같은 영상은 하나 · 재생목록 빼고 · 상자 영상도 · 최근 것부터(지금 공간 먼저)', dlg() and not step2() and st[:3] == ['타래 1장 — 시작', '비밀 정원의 밀회', '계약 결혼 3화 — 우산 장면'] and st.count('계약 결혼 3화 — 우산 장면') == 1 and '재생목록 — 빼야 함' not in st and '상자 속 영상 — 첫 키스 장면 분석' in st and W("document.activeElement.id") == 'f-q', [st, W("document.activeElement.id")])
    page.fill('.dlg.vb-vt #f-q', 'ㄱㅇ'); page.wait_for_timeout(500)
    check('찾기(초성 ㄱㅇ → 계약 결혼이 맨 앞 · 비밀 정원은 빠짐)', cards()[:1] == ['계약 결혼 3화 — 우산 장면'] and '비밀 정원의 밀회' not in cards(), cards())
    page.fill('.dlg.vb-vt #f-q', '계약'); page.wait_for_timeout(400)
    page.keyboard.press('Enter'); page.wait_for_timeout(400)
    st = W("[document.querySelector('.vb-vtinfo b').textContent, document.querySelector('.vb-vtinfo small').textContent, document.querySelector('#vt-m').value, document.querySelector('#vt-s').value, document.querySelector('#vt-r').max, document.querySelector('.vb-vtnow').textContent, document.querySelector('#vt-txt').value, document.querySelector('.dlg.vb-vt button.primary').textContent]")
    check('Enter = ②단계(고른 영상 · 채널 · 길이 · 0분 00초 · 막대 0~900 · 넣을 글 자동 · 단추 ‘넣기’)', st == ['계약 결혼 3화 — 우산 장면', '웹소설 연구소 · 길이 15:00', '0', '00', '900', '0:00 / 15:00', '계약 결혼 3화 — 우산 장면 · 0:00', '넣기'], st)
    page.keyboard.type('12:40'); page.wait_for_timeout(150)
    st = W("[document.querySelector('#vt-r').value, document.querySelector('.vb-vtnow').textContent, document.querySelector('#vt-txt').value]")
    check('분 칸에 ‘12:40’을 통째로 → 막대 · 넣을 글이 따라옴', st == ['760', '12:40 / 15:00', '계약 결혼 3화 — 우산 장면 · 12:40'], st)
    page.keyboard.press('Enter'); page.wait_for_timeout(500)
    page.keyboard.type('에서'); page.wait_for_timeout(1300)
    st = runs()
    check('커서 자리에 링크(편집기 보통 링크 — 주소에 t=760s) · 이어 친 글은 링크 밖', not dlg() and st and st[0] == [['', '우산'], ['https://www.youtube.com/watch?v=aaaaaaaaaa1&t=760s', '계약 결혼 3화 — 우산 장면 · 12:40'], ['', '에서 장면은 여기서 본다']], st)
    z1 = zw(); page.keyboard.press('ArrowLeft'); page.keyboard.press('ArrowRight'); page.wait_for_timeout(150); z2 = zw()
    check('링크 뒤 보이지 않는 글자 — 치는 동안만 · 화살표 키에 지워짐(화면 글과 저장 글이 같아짐)', z1 == 1 and z2 == 0 and W("document.querySelector('.vb-doc .ehost .bt').textContent") == '우산계약 결혼 3화 — 우산 장면 · 12:40에서 장면은 여기서 본다', [z1, z2])
    st = W("(async () => { const b = await Docs.body('dc1'); return JSON.stringify(b.blocks[0].runs); })()")
    check('저장(본문 bodies)', '"link":"https://www.youtube.com/watch?v=aaaaaaaaaa1&t=760s"' in st, st)
    check('문서 속 시각 링크 모양 — ▶ + 테라코타', W("(() => { const e = document.querySelector('.vb-doc .ehost .r.lk'); return [getComputedStyle(e, '::before').content, getComputedStyle(e).color === getComputedStyle(document.body).getPropertyValue('--acc-b').trim() || getComputedStyle(e).color !== getComputedStyle(document.querySelector('.vb-doc .ehost .bt')).color]; })()") == ['"▶︎"', True])
    # 되돌리기 · 다시
    page.keyboard.press('Control+z'); page.wait_for_timeout(400); page.keyboard.press('Control+z'); page.wait_for_timeout(400)
    st1 = runs()
    page.keyboard.press('Control+Shift+z'); page.wait_for_timeout(400); page.keyboard.press('Control+Shift+z'); page.wait_for_timeout(400)
    st2 = runs()
    check('Ctrl+Z로 링크 넣기 전으로 · Ctrl+Shift+Z로 다시', st1 and st1[0] == [['', '우산 장면은 여기서 본다']] and st2 and st2[0][1][0].endswith('t=760s'), [st1, st2])

    # ③ 링크를 누르면 메뉴
    page.click('.vb-doc .ehost .r.lk'); page.wait_for_timeout(400)
    st = menu()
    check('링크 메뉴 — 머리(이름 · 시각) · 보기 · 영상함에서 그 영상 · 시각 바꾸기 · 링크 지우기', st == ['계약 결혼 3화 — 우산 장면 · 12:40', '12:40부터 보기 — 유튜브', '영상함에서 그 영상 보기', '시각 바꾸기', '링크 지우기'], st)
    page.click('body > .menu >> text=12:40부터 보기'); page.wait_for_timeout(300)
    check('보기 → 유튜브 그 장면부터', opened()[-1] == 'https://www.youtube.com/watch?v=aaaaaaaaaa1&t=760s', opened()[-1:])
    page.click('.vb-doc .ehost .r.lk'); page.wait_for_timeout(400)
    page.click('body > .menu >> text=시각 바꾸기'); page.wait_for_timeout(600)
    st = W("[(() => { const e = document.querySelector('.dlg.vb-vt .vb-vt2'); return !!e && !e.hidden; })(), document.querySelector('#vt-m').value, document.querySelector('#vt-s').value, document.querySelector('#vt-txt').value]")
    check('시각 바꾸기 — ②단계 · 지금 시각(12분 40초) · 넣을 글 그대로', st == [True, '12', '40', '계약 결혼 3화 — 우산 장면 · 12:40'], st)
    page.fill('#vt-m', '1'); page.fill('#vt-s', '5'); page.wait_for_timeout(100)
    check('글이 ‘… · 시각’ 꼴이면 시각만 따라 바뀜', W("document.querySelector('#vt-txt').value") == '계약 결혼 3화 — 우산 장면 · 1:05')
    page.keyboard.press('Enter'); page.wait_for_timeout(900)
    st = runs()
    check('링크가 1:05로(주소 t=65s · 글도)', st and st[0][1] == ['https://www.youtube.com/watch?v=aaaaaaaaaa1&t=65s', '계약 결혼 3화 — 우산 장면 · 1:05'], st)
    page.click('.vb-doc .ehost .r.lk'); page.wait_for_timeout(400)
    page.click('body > .menu >> text=링크 지우기'); page.wait_for_timeout(900)
    st = runs()
    check('링크 지우기 — 글은 남고 링크만 빠짐', st and st[0] == [['', '우산계약 결혼 3화 — 우산 장면 · 1:05에서 장면은 여기서 본다']], st)
    # 고른 글자 = 링크 글
    W("(() => { const bt = document.querySelectorAll('.vb-doc .ehost .bt')[1]; bt.focus(); const t = bt.firstChild; const r = document.createRange(); r.setStart(t, 0); r.setEnd(t, 2); const s = getSelection(); s.removeAllRanges(); s.addRange(r); })()")
    page.keyboard.press('Control+Shift+K'); page.wait_for_timeout(700)
    page.click('.dlg.vb-vt .vb-vtc >> nth=1'); page.wait_for_timeout(300)
    st = W("document.querySelector('#vt-txt').value")
    page.fill('#vt-m', '62'); page.fill('#vt-s', '15'); page.keyboard.press('Enter'); page.wait_for_timeout(900)
    st2 = runs()
    check('고른 글자를 두고 열면 그 글자가 링크 글(시각을 바꿔도 그대로) · 1시간 넘는 시각', st == '둘째' and st2 and st2[1] == [['https://www.youtube.com/watch?v=aaaaaaaaaa2&t=3735s', '둘째'], ['', ' 줄']], [st, st2])
    # 본문에 커서가 없으면 맨 끝
    W("getSelection().removeAllRanges(); document.activeElement && document.activeElement.blur && document.activeElement.blur()")
    page.click('.vb-doc .dtools [data-a="vtime"]'); page.wait_for_timeout(800)
    page.click('.dlg.vb-vt .vb-vtc >> nth=0'); page.wait_for_timeout(300); page.keyboard.press('Enter'); page.wait_for_timeout(900)
    st = runs()
    check('본문에 커서가 없으면 맨 끝에', st and st[-1][-1] == ['https://www.youtube.com/watch?v=aaaaaaaaaa4&t=0s', '타래 1장 — 시작 · 0:00'], st and st[-1])
    # 영상함에서 그 영상 보기 → 문서 창을 닫고 그 위젯
    page.click('.vb-doc .ehost .bt >> nth=1 >> .r.lk'); page.wait_for_timeout(400)
    page.click('body > .menu >> text=영상함에서 그 영상 보기'); page.wait_for_timeout(900)
    check('영상함에서 그 영상 보기 → 문서 창이 닫히고 그 위젯이 골라짐', W("[!document.querySelector('.vb-doc'), Canvas.V.sel]") == [True, 'v2'], W("[!document.querySelector('.vb-doc'), Canvas.V.sel]"))

    # ②-3 판의 글 위젯 — 쓰는 중 Ctrl+Shift+K
    W("Docs.startText('tx1')"); page.wait_for_timeout(1500)
    page.keyboard.press('Control+End'); page.keyboard.press('Control+Shift+K'); page.wait_for_timeout(700)
    check('판의 글 위젯에서 Ctrl+Shift+K → 고르는 창', dlg() and not step2())
    page.click('.dlg.vb-vt .vb-vtc >> nth=2'); page.wait_for_timeout(300)
    page.keyboard.type('12'); page.keyboard.press('Tab'); page.keyboard.type('40'); page.wait_for_timeout(100)
    page.click('.dlg.vb-vt button.primary'); page.wait_for_timeout(900)
    W("Docs.stopText()"); page.wait_for_timeout(1300)
    st = runs(f"{WB('tx1')} .edoc")
    check('글 위젯에 링크(넣기 단추) · 저장', st and st[0][-1] == ['https://www.youtube.com/watch?v=aaaaaaaaaa1&t=760s', '계약 결혼 3화 — 우산 장면 · 12:40'] and '계약 결혼 3화 — 우산 장면 · 12:40' in W("S.items.tx1.body"), st)
    # 읽기만(판의 글 위젯 몸) — 메뉴는 보기 · 그 영상만 · 고치기 시작 안 함
    page.click(f"{WB('tx1')} .r.lk"); page.wait_for_timeout(400)
    st = menu()
    check('읽기만인 곳의 링크 — 보기 · 영상함에서 그 영상만(고치기 시작 안 함)', st == ['계약 결혼 3화 — 우산 장면 · 12:40', '12:40부터 보기 — 유튜브', '영상함에서 그 영상 보기'] and W("Docs.textLive") is None, [st, W("Docs.textLive")])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    # 글을 쓰는 곳이 아니면 Ctrl+Shift+K는 아무 일 없음
    W("document.activeElement && document.activeElement.blur && document.activeElement.blur(); getSelection().removeAllRanges()")
    page.mouse.click(1200, 900); page.keyboard.press('Control+Shift+K'); page.wait_for_timeout(400)
    check('글을 쓰는 곳이 아니면 Ctrl+Shift+K는 그대로(창 안 뜸)', not dlg())
    # 더 보기 — 영상이 18개보다 많으면
    W(f"""(() => {{ tx(null, put => {{ for (let i = 0; i < 20; i++) put('items', 'm' + i + 'x', {{ kind: 'video', zone: '{Z}', x: 1400 + i * 10, y: 40, w: 300, h: 268, z: 20 + i, hidden: false, vid: 'bbbbbbbbb' + String(i).padStart(2, '0'), kind2: 'video', url: 'https://youtu.be/x', title: '많은 영상 ' + i, channel: '', dur: '3:00', memo: '', createdAt: 100 + i }}); }}, {{ quiet: true }}); App.render(); }})()""")
    page.wait_for_timeout(400)
    W("Docs.open('dc1')"); page.wait_for_timeout(1500)
    page.click('.vb-doc .dtools [data-a="vtime"]'); page.wait_for_timeout(800)
    n0 = len(cards()); mt = W("(document.querySelector('.dlg.vb-vt .vb-fmore') || {}).textContent")
    page.click('.dlg.vb-vt .vb-fmore'); page.wait_for_timeout(400)
    n1 = len(cards())
    import re as _re
    nm = int(_re.search(r'(\d+)개 더', mt or '').group(1)) if mt and _re.search(r'(\d+)개 더', mt) else -1
    check('18개씩 — 맨 아래 ‘더 보기’ → 더 붙음', n0 == 18 and nm > 0 and n1 == 18 + nm, [n0, mt, n1])
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('Esc — 창만 닫힘(문서 창 그대로)', not dlg() and W("!!document.querySelector('.vb-doc')"))
    W("Docs.close()"); page.wait_for_timeout(500)
    check('오류 없음', not errs, errs)
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAILED')
