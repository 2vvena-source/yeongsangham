# v5.0 시험 — 언제 볼지 · 상태(작가 12/12 12:29 v5 물음 답: 1 가 ‘특별한 영상만 날짜 · 안 정한 건 자연스럽게 · 마우스를 올리면 언제 볼지’ ·
#   2 나 + ‘다 봄 말고 정리 중 · 찾기에서 볼 것 · 보는 중 · 정리 중 · 다시 볼 것으로 분류 · 볼 것은 표시 없게’)
#   ① 날짜 칩 — 안 정한 영상은 안 보임(자리는 잡아 둠 — 마우스를 올려도 줄이 안 움찔) · 마우스를 올리면 흐린 ‘언제 볼지’ · 오늘 · 내일 · 요일 · 12/24 목 · 지남(붉게)
#   ② 작은 창 — 빠른 날 넷(오늘 · 내일 · 다음 주 월 · 주말 토) · 달력(오늘 테 · 고른 날 · 앞뒤 달) · 날짜 지우기 · Esc · 바깥 · 칩 다시 누름 · 되돌리기 · 다시 하기
#   ③ 상태 — 볼 것은 표시 없음(썸네일에 마우스를 올리면 흐린 ‘상태’) · 누르면 메뉴(보는 중 · 정리 중 · 다시 볼 것 · 볼 것) · 알약 · 썸네일 누름(고르는 칸)과 안 섞임
#   ④ 우클릭 메뉴 ‘언제 볼지…’ · ‘상태 ›’(옆 메뉴) · 메뉴 폭 · 처음 · 끝 줄은 전과 같음
#   ⑤ 타래 창의 영상 장 — 칩 · 알약 · 장 ⋯ 메뉴 · 그림 칸 누름과 안 섞임   ⑥ 전체 보기 카드 — 보기만(정한 것만)   ⑦ 보기 창 머리줄 상태 단추
#   ⑧ 찾기 — 상태 칩(볼 것 · 보는 중 · 정리 중 · 다시 볼 것 · 전체) · 칸이 비면 그 상태 전부(날짜 정한 것이 먼저) · 낱말과 함께 · 줄의 알약 · 날짜
#   ⑨ 복사해 붙이기 · 판으로 꺼내기 · 타래로 이어 붙이기에 함께 감 · 링크 · 글 위젯엔 없음 · 새로고침 뒤 그대로 · 폰(마우스 없음 — 흐린 것 안 보임 · 메뉴로)
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, paste
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

SEED = """([Z]) => {
  const now = Date.now(), d = n => { const x = new Date(); x.setDate(x.getDate() + n); return When.keyOf(x); };
  const v = (id, x, y, vid, t, ex) => Object.assign({ kind: 'video', zone: Z, x, y, w: 300, h: 268, z: 1, hidden: false, vid, kind2: 'video', url: 'https://www.youtube.com/watch?v=' + vid, title: t, tguess: false, channel: '채널 가', dur: '3:33', thumb: null, memo: '', createdAt: now - 9000, by: null }, ex || {});
  tx(null, put => {
    put('items', 'v0', v('v0', 24, 24, 'dQw4w9WgXcQ', '안 정한 영상'));
    put('items', 'v1', v('v1', 344, 24, 'kJQP7kiw5Fk', '오늘 볼 영상', { when: d(0), st: 'ing' }));
    put('items', 'v2', v('v2', 664, 24, 'aBcDeFgHiJk', '지난 영상', { when: d(-2), st: 'again' }));
    put('items', 'v3', v('v3', 24, 320, 'pl000000001', '내일 영상', { when: d(1) }));
    put('items', 'v4', v('v4', 344, 320, 'pl000000002', '사흘 뒤 영상', { when: d(3), st: 'sort' }));
    put('items', 'v5', v('v5', 664, 320, 'pl000000003', '열흘 뒤 영상', { when: d(10) }));
    put('items', 'tx1', { kind: 'text', zone: Z, x: 984, y: 24, w: 240, h: 120, z: 2, hidden: false, name: '', body: '글 위젯', createdAt: now - 8000 });
    put('items', 'tr', { kind: 'tarae', zone: Z, x: 984, y: 320, w: 300, h: 256, z: 3, hidden: false, name: '공부 타래', createdAt: now - 3000 });
    put('items', 'pg1', { kind: 'video', tarae: 'tr', o: 1, vid: 'zzzzzzzzz01', title: '장 하나', channel: '채널 나', dur: '1:00', url: 'https://www.youtube.com/watch?v=zzzzzzzzz01', memo: '', when: d(2), st: 'sort', createdAt: now - 2900 });
    put('items', 'pg2', { kind: 'video', tarae: 'tr', prev: 'pg1', o: 2, vid: 'zzzzzzzzz02', title: '장 둘', channel: '채널 나', dur: '2:00', url: 'https://www.youtube.com/watch?v=zzzzzzzzz02', memo: '', createdAt: now - 2800 });
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render();
}"""

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1500, height=1000, scale=1)
    W = page.evaluate
    page.goto(URL); page.wait_for_timeout(1500)
    Z = W("Canvas.curZone().id")
    W(SEED, [Z]); page.wait_for_timeout(700)
    q = lambda id, s: f'.wbw[data-wb="{id}"] {s}'
    vis = lambda sel: W(f"(() => {{ const e = document.querySelector('{sel}'); if (!e) return null; const cs = getComputedStyle(e); return cs.visibility === 'visible' && cs.display !== 'none' && +cs.opacity > 0.5; }})()")
    txt = lambda sel: W(f"(() => {{ const e = document.querySelector('{sel}'); return e ? e.textContent.trim() : null; }})()")
    cls = lambda sel: W(f"(() => {{ const e = document.querySelector('{sel}'); return e ? e.className : null; }})()")
    rect = lambda sel: W(f"(() => {{ const e = document.querySelector('{sel}'); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }})()")
    menu_labels = lambda: W("[...document.querySelectorAll('body > .menu:not(.msub) button')].map(b => (b.querySelector('span') || b).textContent.trim())")
    def away(): page.mouse.move(3, 990); page.wait_for_timeout(150)
    away()

    # ① 날짜 칩
    check('① 안 정한 영상 — 칩 자리는 있고(ghost) 안 보임 · 글은 ‘언제 볼지’', cls(q('v0', '.vb-when')) == 'vb-when ghost' and vis(q('v0', '.vb-when')) is False and txt(q('v0', '.vb-when')) == '언제 볼지')
    r0 = rect(q('v0', '.vb-meta')); c0 = rect(q('v0', '.vb-ch'))
    v0 = rect('.wbw[data-wb="v0"]'); page.mouse.move(v0[0] + 150, v0[1] + 80); page.wait_for_timeout(200)
    check('① 마우스를 올리면 흐린 ‘언제 볼지’가 보임 · 줄 높이 · 채널 자리 그대로(움찔 없음)', vis(q('v0', '.vb-when')) is True and rect(q('v0', '.vb-meta')) == r0 and rect(q('v0', '.vb-ch')) == c0, [r0, rect(q('v0', '.vb-meta'))])
    away()
    check('① 오늘 — ‘오늘’(today) · 늘 보임', txt(q('v1', '.vb-when')) == '오늘' and 'today' in cls(q('v1', '.vb-when')) and vis(q('v1', '.vb-when')) is True)
    check('① 내일 — ‘내일’(soon)', txt(q('v3', '.vb-when')) == '내일' and 'soon' in cls(q('v3', '.vb-when')))
    wd3 = W("(() => { const x = new Date(); x.setDate(x.getDate() + 3); return '일월화수목금토'[x.getDay()] + '요일'; })()")
    check('① 사흘 뒤 — 요일', txt(q('v4', '.vb-when')) == wd3, txt(q('v4', '.vb-when')))
    md10 = W("(() => { const x = new Date(); x.setDate(x.getDate() + 10); return (x.getMonth() + 1) + '/' + x.getDate() + ' ' + '일월화수목금토'[x.getDay()]; })()")
    check('① 열흘 뒤 — ‘12/24 목’ 꼴', txt(q('v5', '.vb-when')) == md10, [txt(q('v5', '.vb-when')), md10])
    check('① 지난 날 — ‘… 지남’ · 붉게(late)', txt(q('v2', '.vb-when')).endswith('지남') and 'late' in cls(q('v2', '.vb-when')) and W(f"getComputedStyle(document.querySelector('{q('v2', '.vb-when')}')).color") == W("getComputedStyle(document.documentElement).getPropertyValue('--danger').trim() && (() => { const s = document.createElement('span'); s.style.color = 'var(--danger)'; document.body.appendChild(s); const c = getComputedStyle(s).color; s.remove(); return c; })()"))
    check('① 칩은 아래 줄 오른쪽 끝 · 채널은 왼쪽 그대로', rect(q('v1', '.vb-when'))[0] + rect(q('v1', '.vb-when'))[2] >= rect('.wbw[data-wb="v1"]')[0] + 300 - 20 and rect(q('v1', '.vb-ch'))[0] == rect(q('v0', '.vb-ch'))[0] + 320)
    check('① 글 위젯 · 타래 위젯엔 칩 · 알약 없음', W("!document.querySelector('.wbw[data-wb=\"tx1\"] .vb-when, .wbw[data-wb=\"tx1\"] .vb-st, .wbw[data-wb=\"tr\"] .vb-when, .wbw[data-wb=\"tr\"] .vb-st')"))

    # ② 작은 창
    page.mouse.move(v0[0] + 150, v0[1] + 80); page.wait_for_timeout(150)
    page.click(q('v0', '.vb-when')); page.wait_for_timeout(300)
    qn = W("[...document.querySelectorAll('.vb-whq button b')].map(b => b.textContent)")
    exp_we = W("(() => { const d = new Date().getDay(); return d === 6 || d === 0 ? '다음 주말' : '이번 주말'; })()")
    check('② 칩을 누르면 작은 창 — 빠른 날 넷(오늘 · 내일 · 다음 주 · 주말)', W("!!document.querySelector('.vb-whp')") and qn == ['오늘', '내일', '다음 주', exp_we], qn)
    check('② 작은 창은 칩 아래(오른쪽 끝을 맞춤) · 화면 안', (lambda p, c: p and c and p[1] >= c[1] + c[3] and p[0] + p[2] <= 1500)(rect('.vb-whp'), rect(q('v0', '.vb-when'))), [rect('.vb-whp'), rect(q('v0', '.vb-when'))])
    check('② 달력 — 오늘 테(t) · 날짜 지우기는 꺼짐(안 정함)', W("!!document.querySelector('.vb-whg .d.t')") and W("document.querySelector('.vb-whf [data-clear]').disabled"))
    check('② 칩은 눌린 모양(on — 마우스를 치워도 보임)', 'on' in cls(q('v0', '.vb-when')))
    nm = W("(() => { const t = new Date(), dw = t.getDay(), x = new Date(t.getFullYear(), t.getMonth(), t.getDate() + (((8 - dw) % 7) || 7)); return When.keyOf(x); })()")
    page.click('.vb-whq button:nth-child(3)'); page.wait_for_timeout(300)
    check('② ‘다음 주’ = 다음 월요일 · 창 닫힘 · 칩에 그 날', W("S.items.v0.when") == nm and not W("!!document.querySelector('.vb-whp')") and 'ghost' not in cls(q('v0', '.vb-when')), [W("S.items.v0.when"), nm])
    page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    check('② Ctrl+Z — 날짜 칸이 없어짐(되돌리기)', 'when' not in W("Object.keys(S.items.v0)") and 'ghost' in cls(q('v0', '.vb-when')))
    page.keyboard.press('Control+Shift+z'); page.wait_for_timeout(300)
    check('② Ctrl+Shift+Z — 다시', W("S.items.v0.when") == nm)
    away(); page.click(q('v0', '.vb-when')); page.wait_for_timeout(300)
    check('② 정한 날이 고른 날(s)로 · 날짜 지우기 켜짐', W(f"document.querySelector('.vb-whg .d.s').dataset.d") == nm and not W("document.querySelector('.vb-whf [data-clear]').disabled"))
    m0 = txt('.vb-whm b'); page.click('.vb-whm [data-nav="1"]'); page.wait_for_timeout(200); m1 = txt('.vb-whm b')
    check('② 다음 달 › — 달이 바뀜 · 창은 그대로', m0 != m1 and W("!!document.querySelector('.vb-whp')"), [m0, m1])
    k15 = W("(() => { const b = [...document.querySelectorAll('.vb-whg .d:not(.o)')].find(b => b.textContent === '15'); return b ? b.dataset.d : null; })()")
    page.click(f'.vb-whg .d[data-d="{k15}"]'); page.wait_for_timeout(300)
    check('② 달력에서 고른 날 — 저장 · 닫힘', W("S.items.v0.when") == k15 and not W("!!document.querySelector('.vb-whp')"), k15)
    page.click(q('v0', '.vb-when')); page.wait_for_timeout(200); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('② Esc — 창만 닫힘(날짜 그대로)', not W("!!document.querySelector('.vb-whp')") and W("S.items.v0.when") == k15)
    page.click(q('v0', '.vb-when')); page.wait_for_timeout(200); page.click(q('v0', '.vb-when')); page.wait_for_timeout(200)
    check('② 칩을 다시 누르면 닫힘', not W("!!document.querySelector('.vb-whp')"))
    page.click(q('v0', '.vb-when')); page.wait_for_timeout(200); page.mouse.click(700, 960); page.wait_for_timeout(200)
    check('② 바깥을 누르면 닫힘', not W("!!document.querySelector('.vb-whp')"))
    page.click(q('v0', '.vb-when')); page.wait_for_timeout(200); page.click('.vb-whf [data-clear]'); page.wait_for_timeout(300); away()
    check('② 날짜 지우기 — 칸이 없어지고 다시 안 보임', 'when' not in W("Object.keys(S.items.v0)") and vis(q('v0', '.vb-when')) is False)

    # ③ 상태
    away()
    check('③ 볼 것 — 표시 없음(흐린 ‘상태’는 숨음)', cls(q('v0', '.vb-st')) == 'vb-st ghost' and vis(q('v0', '.vb-st')) is False)
    th = rect(q('v0', '.vb-th')); page.mouse.move(th[0] + 100, th[1] + 60); page.wait_for_timeout(250)
    check('③ 썸네일에 마우스 — 흐린 ‘상태’가 보임', vis(q('v0', '.vb-st')) is True and txt(q('v0', '.vb-st')) == '상태')
    check('③ 보는 중 · 다시 볼 것 알약(썸네일 왼쪽 위)', txt(q('v1', '.vb-st')) == '보는 중' and 'st-ing' in cls(q('v1', '.vb-st')) and txt(q('v2', '.vb-st')) == '다시 볼 것' and (lambda s, t: s[0] - t[0] <= 10 and s[1] - t[1] <= 10)(rect(q('v1', '.vb-st')), rect(q('v1', '.vb-th'))))
    page.click(q('v0', '.vb-st')); page.wait_for_timeout(300)
    ml = menu_labels()
    check('③ 누르면 메뉴 — 보는 중 · 정리 중 · 다시 볼 것 · 볼 것(지금)', ml == ['보는 중', '정리 중', '다시 볼 것', '볼 것 — 표시 없음'] and W("[...document.querySelectorAll('body > .menu button')].pop().textContent.includes('지금')"), ml)
    check('③ 알약을 눌러도 고르는 칸(보면서 메모)이 안 뜸', not W("!!document.querySelector('.vw-ask, #vw-ask, .vb-ask')"))
    page.click('body > .menu button:has-text("정리 중")'); page.wait_for_timeout(300)
    check('③ 정리 중 — 저장(st = sort) · 알약', W("S.items.v0.st") == 'sort' and txt(q('v0', '.vb-st')) == '정리 중' and 'st-sort' in cls(q('v0', '.vb-st')))
    page.click(q('v0', '.vb-st')); page.wait_for_timeout(300); page.click('body > .menu button:has-text("볼 것 — 표시 없음")'); page.wait_for_timeout(300)
    check('③ 볼 것으로 — 칸이 없어짐 · 다시 흐린 것', 'st' not in W("Object.keys(S.items.v0)") and 'ghost' in cls(q('v0', '.vb-st')))
    check('③ 알약 누름이 판의 유튜브로 가지 않음(새 탭 없음)', len(ctx.pages) == 1)

    # ④ 우클릭 메뉴
    away()
    hd = rect(q('v1', '.wbw-h')); page.mouse.click(hd[0] + 120, hd[1] + 12, button='right'); page.wait_for_timeout(300)
    ml = menu_labels()
    check('④ 우클릭 — ‘언제 볼지…’ · ‘상태’(제목 바꾸기 다음) · 처음 · 끝 줄 그대로', ml[:4] == ['타래로 이어 붙이기', '잘라내기', '복사', '제목 바꾸기'] and ml[4:6] == ['언제 볼지…', '상태'] and ml[-1] == '여러 개 고르기', ml)
    check('④ 귀띔 — 언제 볼지 ‘오늘’ · 상태 ‘보는 중’ · 메뉴 폭 216px 이하', W("[...document.querySelectorAll('body > .menu button')].map(b => b.querySelector('.mhint') ? b.querySelector('.mhint').textContent : '')")[4:6] == ['오늘', '보는 중'] and W("document.querySelector('body > .menu').getBoundingClientRect().width") <= 216.5, W("[...document.querySelectorAll('body > .menu button')].map(b => b.querySelector('.mhint') ? b.querySelector('.mhint').textContent : '')"))
    page.hover('body > .menu button:has-text("상태")'); page.wait_for_timeout(400)
    sub = W("[...document.querySelectorAll('.menu.msub button, .menu .msub button')].map(b => b.querySelector('span').textContent.trim())")
    check('④ ‘상태’ 옆 메뉴 — 넷', sub == ['보는 중', '정리 중', '다시 볼 것', '볼 것 — 표시 없음'], sub)
    page.click('.menu.msub button:has-text("다시 볼 것"), .menu .msub button:has-text("다시 볼 것")'); page.wait_for_timeout(300)
    check('④ 옆 메뉴에서 ‘다시 볼 것’ — 저장', W("S.items.v1.st") == 'again' and txt(q('v1', '.vb-st')) == '다시 볼 것')
    page.mouse.click(hd[0] + 120, hd[1] + 12, button='right'); page.wait_for_timeout(300)
    page.click('body > .menu button:has-text("언제 볼지")'); page.wait_for_timeout(300)
    check('④ ‘언제 볼지…’ — 그 위젯의 칩에 작은 창', W("!!document.querySelector('.vb-whp')") and 'on' in cls(q('v1', '.vb-when')))
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # ⑤ 타래 창
    away(); W("Tarae.open('tr')"); page.wait_for_timeout(800)
    P1 = '.trl-pg[data-pg="pg1"]'
    check('⑤ 타래 창 장 — 알약 ‘정리 중’ · 칩(이틀 뒤 요일)', txt(P1 + ' .vb-st') == '정리 중' and txt(P1 + ' .vb-when') and txt(P1 + ' .vb-when').endswith('요일'), [txt(P1 + ' .vb-st'), txt(P1 + ' .vb-when')])
    check('⑤ 날짜 없는 장 — 칩은 숨음(마우스를 올려야)', 'ghost' in (cls('.trl-pg[data-pg="pg2"] .vb-when') or 'ghost') and vis('.trl-pg[data-pg="pg2"] .vb-when') is not True)
    page.click(P1 + ' .vb-st'); page.wait_for_timeout(300)
    page.click('body > .menu button:has-text("보는 중")'); page.wait_for_timeout(300)
    check('⑤ 창에서 알약 → 보는 중 · 창은 그대로 · 새 탭 없음', W("S.items.pg1.st") == 'ing' and W("!!document.querySelector('.trl-dlg')") and len(ctx.pages) == 1)
    mo = rect(P1 + ' .trl-more'); page.mouse.click(mo[0] + mo[2] / 2, mo[1] + mo[3] / 2); page.wait_for_timeout(300)
    ml = menu_labels()
    check('⑤ 장 ⋯ 메뉴에 ‘언제 볼지…’ · ‘상태’', '언제 볼지…' in ml and '상태' in ml, ml)
    page.click('body > .menu button:has-text("언제 볼지")'); page.wait_for_timeout(300)
    check('⑤ 장 ⋯ › 언제 볼지 — 그 장의 칩에 작은 창', W("!!document.querySelector('.vb-whp')") and 'on' in cls(P1 + ' .vb-when'))
    page.click('.vb-whq button:nth-child(1)'); page.wait_for_timeout(300)
    check('⑤ 오늘로 — 장에 저장 · 칩 ‘오늘’', W("S.items.pg1.when") == W("When.today()") and txt(P1 + ' .vb-when') == '오늘')
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    if W("!!document.querySelector('.trl-dlg')"): page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ⑥ 전체 보기 카드
    W("(() => { UI.view = 'all'; App.render(); })()"); page.wait_for_timeout(600)
    C = lambda id, s: f'.vb-card[data-card="{id}"] {s}'
    check('⑥ 카드 — 상태 알약 · 날짜(보기만 — 누르는 것 아님)', txt(C('v2', '.vb-st')) == '다시 볼 것' and W(f"!document.querySelector('{C('v2', '.vb-st')}').hasAttribute('role')") and W(f"document.querySelector('{C('v2', '.vb-when')}').tagName") == 'SPAN' and txt(C('v2', '.vb-when')).endswith('지남'))
    check('⑥ 안 정한 영상 카드 — 아무것도 없음', W(f"!document.querySelector('{C('v0', '.vb-st')}') && !document.querySelector('{C('v0', '.vb-when')}')"))
    check('⑥ 타래 장 카드도 — 보는 중 · 오늘', txt(C('pg1', '.vb-st')) == '보는 중' and txt(C('pg1', '.vb-when')) == '오늘')
    W("(() => { UI.view = 'tab'; App.render(); })()"); page.wait_for_timeout(600)

    # ⑦ 보기 창 머리줄
    W("Watch.edit('v0')"); page.wait_for_timeout(1500)
    check('⑦ 보기 창 머리줄 — 흐린 ‘상태’ 단추', txt('#vw .vw-st') == '상태' and W("!document.querySelector('#vw .vw-st').hidden"))
    page.click('#vw .vw-st'); page.wait_for_timeout(300); page.click('body > .menu button:has-text("보는 중")'); page.wait_for_timeout(400)
    check('⑦ 보는 중 — 영상에 저장 · 머리줄 · 판의 알약 함께', W("S.items.v0.st") == 'ing' and txt('#vw .vw-st') == '보는 중' and 'st-ing' in cls('#vw .vw-st') and txt(q('v0', '.vb-st')) == '보는 중')
    W("Watch.close()"); page.wait_for_timeout(300)

    # ⑧ 찾기
    W("Find.open()"); page.wait_for_timeout(500)
    chips = W("[...document.querySelectorAll('.vb-fst button')].map(b => b.textContent.trim())")
    check('⑧ 찾기 창 — 상태 칩 다섯(전체 · 볼 것 · 보는 중 · 정리 중 · 다시 볼 것) · 처음은 전체', chips == ['전체', '볼 것', '보는 중', '정리 중', '다시 볼 것'] and W("document.querySelector('.vb-fst button.on').dataset.s") == '', chips)
    rows = lambda: W("[...document.querySelectorAll('.vb-frow .vb-ft > b')].map(b => b.textContent)")
    page.click('.vb-fst button[data-s="ing"]'); page.wait_for_timeout(300)
    r = rows()
    check('⑧ 보는 중 — 그 영상만(판 · 타래 장) · 머리 ‘보는 중 n개’ · 줄에 알약', sorted(x.replace('보는 중', '', 1) for x in r) == sorted(['안 정한 영상', '장 하나']) and txt('.vb-fhd') == '보는 중 2개' and W("document.querySelectorAll('.vb-frow .vb-fx.st-ing').length") == 2, [r, txt('.vb-fhd')])
    check('⑧ 날짜 정한 것이 먼저(장 하나 = 오늘)', r[0].endswith('장 하나'), r)
    page.click('.vb-fst button[data-s="none"]'); page.wait_for_timeout(300)
    r = rows()
    check('⑧ 볼 것 — 상태 없는 영상만(글 위젯 · 타래 위젯 빼고) · 날짜 정한 것(내일 · 열흘 뒤)이 먼저', set(r) == {'내일 영상', '열흘 뒤 영상', '장 둘'} and r[:2] == ['내일 영상', '열흘 뒤 영상'], r)
    page.fill('#f-q', '열흘'); page.wait_for_timeout(300)
    check('⑧ 낱말과 함께 — 볼 것 중 ‘열흘’ · 머리 ‘찾은 것 1개 — 볼 것’', rows() == ['열흘 뒤 영상'] and txt('.vb-fhd').startswith('찾은 것 1개') and '볼 것' in txt('.vb-fhd'), [rows(), txt('.vb-fhd')])
    check('⑧ 줄의 날짜 글(있는 곳 뒤)', W("document.querySelector('.vb-frow .vb-fwhen') ? document.querySelector('.vb-frow .vb-fwhen').textContent : ''") == md10)
    page.click('.vb-fst button[data-s="none"]'); page.wait_for_timeout(300)
    check('⑧ 같은 칩을 다시 누르면 전체', W("document.querySelector('.vb-fst button.on').dataset.s") == '' and '열흘 뒤 영상' in rows())
    page.fill('#f-q', ''); page.click('.vb-fst button[data-s="sort"]'); page.wait_for_timeout(300)
    check('⑧ 정리 중 — 사흘 뒤 영상(장 하나는 보는 중으로 바뀜)', rows() == ['정리 중사흘 뒤 영상'], rows())
    page.click('.vb-frow'); page.wait_for_timeout(700)
    check('⑧ 줄을 누르면 그 자리로(창 닫힘 · 그 위젯 고름)', not W("Find.isOpen()") and W("Canvas.sel ? Canvas.sel() : (document.querySelector('.wbw.sel') || {}).dataset.wb") in ('v4', None) and W("!!document.querySelector('.wbw.sel[data-wb=\"v4\"]')"))

    # ⑨ 복사 · 판으로 꺼내기 · 이어 붙이기 · 링크 · 새로고침
    W("Clip.take('copy', 'w', 'v2')"); page.wait_for_timeout(200)
    n0 = W("Object.keys(S.items).length")
    page.mouse.move(700, 900); page.wait_for_timeout(100); page.keyboard.press('Control+v'); page.wait_for_timeout(700)
    nid = W("Object.values(S.items).filter(i => i.title === '지난 영상' && i.id !== 'v2').map(i => i.id)[0] || null")
    check('⑨ 복사해 붙이기 — 날짜 · 상태 함께', nid and W(f"S.items['{nid}'].when") == W("S.items.v2.when") and W(f"S.items['{nid}'].st") == 'again', [n0, nid])
    W("Tarae.fromWidget('v3')"); page.wait_for_timeout(700)
    pv3 = W("Object.values(S.items).find(i => i.tarae && i.title === '내일 영상')")
    check('⑨ 타래로 이어 붙이기 — 장에 날짜 그대로', bool(pv3) and pv3.get('when') == W("(() => { const x = new Date(); x.setDate(x.getDate() + 1); return When.keyOf(x); })()"))
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    if W("!!document.querySelector('.trl-dlg')"): page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('⑨ 링크 · 글은 날짜를 못 가짐(setWhen 거절)', W("When.setWhen('tx1', When.today())") is False and 'when' not in W("Object.keys(S.items.tx1)"))
    W("App.setSpace('scrap')"); page.wait_for_timeout(600)
    ZS = W("Canvas.curZone().id")
    W(f"""tx(null, put => put('items', 'L1', {{ kind: 'link', zone: '{ZS}', x: 24, y: 24, w: 300, h: 200, z: 1, hidden: false, url: 'https://example.com/a', title: '링크', desc: '', image: '', icon: '', memo: '', createdAt: Date.now(), by: null }}), {{ quiet: true, raw: true }}); App.render();""")
    page.wait_for_timeout(500)
    check('⑨ 스크랩존 링크 위젯 — 칩 · 알약 없음', W("!!document.querySelector('.wbw[data-wb=\"L1\"]')") and W("!document.querySelector('.wbw[data-wb=\"L1\"] .vb-when, .wbw[data-wb=\"L1\"] .vb-st')"))
    W("App.setSpace('video')"); page.wait_for_timeout(600)
    page.wait_for_timeout(500); page.reload(); page.wait_for_timeout(1600)
    check('⑨ 새로고침 뒤 그대로 — 날짜 · 상태 · 칩 · 알약', W("S.items.v2.st") == 'again' and txt(q('v1', '.vb-when')) == '오늘' and txt(q('v2', '.vb-st')) == '다시 볼 것')

    # ⑨ 폰 — 마우스 없음
    ph = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    from harness import install_routes
    install_routes(ph)
    pp = ph.new_page(); pp.goto(URL); pp.wait_for_timeout(1500)
    PZ = pp.evaluate("Canvas.curZone().id"); pp.evaluate(SEED, [PZ]); pp.wait_for_timeout(700)
    pp.evaluate("(() => { if (typeof Box !== 'undefined' && UI.box) Box.open(false); })()"); pp.wait_for_timeout(300)
    pv = lambda sel: pp.evaluate(f"(() => {{ const e = document.querySelector('{sel}'); if (!e) return null; const cs = getComputedStyle(e); return cs.visibility === 'visible' && +cs.opacity > 0.5; }})()")
    check('⑨ 폰 — 흐린 ‘언제 볼지’ · ‘상태’는 안 보임(마우스가 없음) · 정한 것은 보임', pv(q('v0', '.vb-when')) is False and pv(q('v0', '.vb-st')) is False and pv(q('v1', '.vb-when')) is True and pv(q('v1', '.vb-st')) is True)
    pp.evaluate("Canvas.menu ? Canvas.menu('v0', 100, 200) : document.querySelector('.wbw[data-wb=\"v0\"] .wbw-h').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 100, clientY: 200 }))"); pp.wait_for_timeout(400)
    pml = pp.evaluate("[...document.querySelectorAll('body > .menu:not(.msub) button')].map(b => (b.querySelector('span') || b).textContent.trim())")
    check('⑨ 폰 — 길게 누른 메뉴(우클릭과 같음)에 언제 볼지 · 상태', '언제 볼지…' in pml and '상태' in pml, pml)
    pp.click('body > .menu button:has-text("언제 볼지")'); pp.wait_for_timeout(400)
    pr = pp.evaluate("(() => { const e = document.querySelector('.vb-whp'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()")
    check('⑨ 폰 — 작은 창이 화면 안', pr and pr[0] >= 0 and pr[2] <= 390 and pr[1] >= 0 and pr[3] <= 844, pr)
    ph.close()

    check('콘솔 오류 없음', not [e for e in errs if 'error' in e.lower()], errs[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
