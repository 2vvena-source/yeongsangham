# v4.10 시험 — 보면서 메모(작가 12/11 11:13 ‘가, 나 선택 모드 먼저 — 거기서 고르게’ · ‘창 모양 가, 나 둘 다 가능했으면’ · watch.js)
#   ① 고르는 칸: 영상 썸네일을 누르면 메뉴가 먼저(영상 이름 · 보면서 메모 · 유튜브에서 보기) · Esc = 아무 일 없음 · 유튜브 = 새 탭 · Ctrl+누르기 · 고르는 중 · 재생목록 위젯 · ↗는 전처럼
#   ② 보기 창: 떠 있는 작은 창 · 이름 · 영상(가짜 영상 칸 mockyt.html — 출처가 다른 진짜 iframe) · 그 위젯의 메모 · 화면 안 · 대화상자보다 위
#      (v4.10.3 · v4.10.4) 영상함 열쇠(주소의 #b=…)가 유튜브로 가지 않음 — 영상 칸 주소 · 유튜브가 보는 온 곳(referrer) · 유튜브 재생기 script를 받지 않음 · 유튜브 출처와만 말함
#   ③ @ 지금 시각: 보고 있는 시각이 단추에 · 누르면 메모 맨 끝 새 줄에 @3:27 + 바로 이어 씀 · 쓰는 중이면 커서 자리 · 빈 메모면 첫 줄 · 멈추면 · 나가면 저장(판의 위젯에도)
#   ④ 시각 단추: 창의 메모 = 그 장면으로(새 탭 없음) · 판의 메모 = 창이 그 영상이면 그 장면, 아니면 고르는 칸(‘0:05부터’)
#   ⑤ 창 모양: 크게(가운데 · 왼쪽 영상 · 오른쪽 메모 · 어두운 막 · 같은 iframe) ↔ 작게 · Esc · 막 누르기 · 기억
#   ⑥ 끌어 옮기기 · 모서리로 크기 · 기억 · 새로고침 뒤 그대로 · 화면이 줄면 안으로
#   ⑦ 닫기(쓰던 메모 저장 · 재생기 치움) · 다른 영상으로 바꾸기 · 위젯이 지워지면 닫힘 · 다른 기기의 메모 · 이름 바뀜
#   ⑧ 틀 수 없는 영상(막아 둠 · 지워짐 · 그 밖의 번호) · 영상 칸과 이어지지 않음(아무 말 없음 · 주소가 안 열림) → 까닭 + 유튜브에서 열기 · 다시 시도
#   ⑨ ‘전체’ 카드 · 타래 창의 영상 장(창이 타래 창 위에 · 장의 메모 · Esc는 메모만)
#   ⑩ 폰: 고르는 칸 → 화면 위쪽 폭 가득 → 크게 = 화면 가득
#   (v4.11) 창의 메모 = 작가 편집기 — 여기서는 전과 같은 일(도장 · 저장 · 시각 누르기 · 닫기 · 다른 기기)이 편집기로도 되는지를 본다. 글은 ‘글로 옮긴 것’(시각 링크 = @0:30)으로 견줌. 서식은 v411.py
import os, sys, json, re
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, install_routes
import harness as H
from urllib.parse import quote
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

AND_UA = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
YT1, YT2, YT3 = 'dQw4w9WgXcQ', 'kJQP7kiw5Fk', 'aBcDeFgHiJk'
HOOK = """window.__opened = []; window.open = function (u) { window.__opened.push(u); return null; };
window.__clk = null; document.addEventListener('click', ev => { const a = ev.target && ev.target.closest ? ev.target.closest('a.vb-th') : null; if (a) { window.__clk = [ev.defaultPrevented, ev.ctrlKey]; ev.preventDefault(); } });"""
WB = lambda i: f'#st-inner .wbw[data-wb="{i}"]'
RECT = "(s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }"
MP = "(() => { const ed = Watch.memoEd, w = S.items[Watch.id]; return ed && w ? Memo.toPlain(ed.blocks, w.vid) : document.querySelector('#vw .vw-memo').textContent; })()"
EDUP = "() => typeof Watch !== 'undefined' && Watch.isOpen() && !!Watch.memoEd && !!document.querySelector('#vw .vw-ed .blk')"
INM = "(() => { const a = document.activeElement; return !!(a && a !== document.body && a.closest && a.closest('#vw .vw-memo')); })()"

def seed_js(Z):
    v = lambda i, x, y, vid, t, z, memo='', dur='3:33': f"put('items', '{i}', {{ id: '{i}', kind: 'video', zone: '{Z}', x: {x}, y: {y}, w: 300, h: 268, z: {z}, hidden: false, vid: '{vid}', kind2: 'video', url: 'https://www.youtube.com/watch?v={vid}', title: '{t}', tguess: false, channel: '채널 가', dur: '{dur}', thumb: null, memo: {json.dumps(memo, ensure_ascii=False)}, createdAt: Date.now() - {9000 - z * 1000} }});"
    return "tx(null, put => {" + v('wv1', 24, 40, YT1, '비 오는 날 재즈', 1, '@0:30 첫 장면\n@2:10 우산') + v('wv2', 344, 40, YT2, '집중할 때 듣는 피아노', 2, '', '4:42') + v('wv3', 664, 40, YT3, '틀 수 없는 영상', 3, '', '0:45') + f"""
      put('items', 'wpl', {{ id: 'wpl', kind: 'video', zone: '{Z}', x: 24, y: 340, w: 300, h: 268, z: 4, hidden: false, vid: 'PLtest00000000000000000000000000', kind2: 'playlist', url: 'https://www.youtube.com/playlist?list=PLtest00000000000000000000000000', title: '시험 재생목록', memo: '', createdAt: Date.now() - 4000 }});
      put('items', 'wtr', {{ id: 'wtr', kind: 'tarae', zone: '{Z}', x: 344, y: 340, w: 300, h: 256, z: 5, hidden: false, name: '고백 장면 모음', createdAt: Date.now() - 3000 }});
      put('items', 'pg1', {{ id: 'pg1', kind: 'video', tarae: 'wtr', o: 1, vid: 'pl000000001', kind2: 'video', url: 'https://www.youtube.com/watch?v=pl000000001', title: '장 하나', dur: '10:01', memo: '@1:00 장 메모', createdAt: Date.now() - 2900 }});
      put('items', 'pg2', {{ id: 'pg2', kind: 'video', tarae: 'wtr', prev: 'pg1', o: 2, vid: 'pl000000002', kind2: 'video', url: 'https://www.youtube.com/watch?v=pl000000002', title: '장 둘', dur: '1:02:03', memo: '', createdAt: Date.now() - 2800 }});
    }}, {{ quiet: true, raw: true }}); Undo.stack.length = 0; Undo.redo.length = 0; Layers.open(false); Box.open(false); App.render();"""

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=900, scale=1)
    ctx.add_init_script(HOOK)
    W = page.evaluate; page.set_default_timeout(8000)
    opened = lambda: W("window.__opened.slice()")
    ylog = lambda: [list(x) for x in H.YT['log']]   # 가짜 영상 칸의 기록(new · seek · play · pause · drop)
    menu = lambda: W("[...document.querySelectorAll('body > .menu > *')].map(e => e.textContent.trim())")
    rect = lambda s: W(RECT, s)
    memo_text = lambda: W(MP)   # (v4.11) 창의 메모 — 편집기의 글을 글로 옮긴 것(시각 링크는 @0:30)
    chips = lambda s='#vw .vw-memo': W(f"[...document.querySelectorAll('{s} .vb-ts')].map(e => e.textContent)")   # 판 · 타래의 글 메모 속 시각 표
    links = lambda s='#vw .vw-memo': W(f"[...document.querySelectorAll('{s} .r.lk')].map(e => e.textContent)")   # (v4.11) 편집기 속 시각 링크(▶ 0:30)
    is_open = lambda: W("typeof Watch !== 'undefined' && Watch.isOpen()")
    def ed_up(p=None):   # (v4.11) 창의 메모에 편집기가 설 때까지(처음에는 편집기 파일을 불러옴)
        try: (p or page).wait_for_function(EDUP, timeout=5000)
        except Exception: pass
        (p or page).wait_for_timeout(120)
    def pick_in(): page.click('body > .menu.vw-ask button >> nth=0'); page.wait_for_timeout(450); ed_up()
    def wopen(i): W(f"Watch.open('{i}')"); page.wait_for_timeout(450); ed_up()
    def pick_yt(): page.click('body > .menu.vw-ask button >> nth=1'); page.wait_for_timeout(250)
    def set_t(t): H.yt_set(page, t=t); page.wait_for_timeout(650)   # 가짜 영상 칸의 ‘보고 있는 시각’
    page.goto(URL); page.wait_for_timeout(1500)
    Z = W("Canvas.curZone().id")
    W(seed_js(Z)); page.wait_for_timeout(500)
    check('씨앗 — 영상 위젯 셋 · 재생목록 위젯 · 타래(영상 장 둘) · 판 표시 v4.1x', sorted(W("Object.values(S.items).filter(i => i.zone).map(i => i.id)")) == ['wpl', 'wtr', 'wv1', 'wv2', 'wv3'] and W("document.body.innerText.includes(VERSION) && (() => { const m = /^v(\\d+)\\.(\\d+)/.exec(VERSION); return !!m && (+m[1] > 4 || (+m[1] === 4 && +m[2] >= 10)); })()"), W("Object.keys(S.items)"))

    g0 = W("(() => { let t; try { t = typeof YT; } catch (e) { t = 'err'; } return [t, typeof YTL, typeof YTL.parse, 'YT' in window]; })()")
    check('(v4.10.1) 앱은 전역 이름 YT를 쓰지 않음(유튜브 재생기 것 — 링크 읽기 묶음은 YTL)', g0 == ['undefined', 'object', 'function', False], g0)

    # ---------- ① 고르는 칸 ----------
    tt = W(f"[document.querySelector('{WB('wv1')} .vb-th').title, document.querySelector('{WB('wpl')} .vb-th').title, Watch.can(S.items.wv1), Watch.can(S.items.wpl), Watch.can(S.items.wtr)]")
    check('썸네일 덧말 ‘누르면 고르기 — 보면서 메모 · 유튜브에서 보기’ · 재생목록 위젯은 전처럼 ‘유튜브에서 보기(새 탭)’', tt == ['누르면 고르기 — 보면서 메모 · 유튜브에서 보기', '유튜브에서 보기(새 탭)', True, False, False], tt)
    page.click(f"{WB('wv1')} .vb-th"); page.wait_for_timeout(300)
    m = menu(); cls = W("document.querySelector('body > .menu').className")
    check('썸네일을 누르면 고르는 칸이 먼저 — 영상 이름 · 보면서 메모(앱 안에서) · 유튜브에서 보기(새 탭)', m == ['비 오는 날 재즈', '보면서 메모앱 안에서', '유튜브에서 보기새 탭'] and 'vw-ask' in cls, [m, cls])
    check('고르기 전에는 새 탭도 보기 창도 없음 · 브라우저의 새 탭은 막음', opened() == [] and not is_open() and W("window.__clk") == [True, False], [opened(), W("window.__clk")])
    mr, th = rect('body > .menu'), rect(f"{WB('wv1')} .vb-th")
    check('고르는 칸은 누른 자리(썸네일 위)에', th[0] <= mr[0] <= th[0] + th[2] and th[1] <= mr[1] <= th[1] + th[3], [mr, th])
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    check('Esc → 칸만 닫힘(아무 일 없음)', menu() == [] and opened() == [] and not is_open())
    page.click(f"{WB('wv1')} .vb-th"); page.wait_for_timeout(250); page.mouse.click(1200, 700); page.wait_for_timeout(250)
    check('바깥을 눌러도 칸만 닫힘', menu() == [] and opened() == [] and not is_open())
    page.click(f"{WB('wv1')} .vb-th"); page.wait_for_timeout(250); pick_yt()
    check('‘유튜브에서 보기’ → 새 탭으로 그 영상 · 보기 창은 안 열림', opened() == [f'https://www.youtube.com/watch?v={YT1}'] and not is_open() and menu() == [], opened())
    W("window.__opened.length = 0; window.__clk = null")
    page.click(f"{WB('wv1')} .vb-th", modifiers=['Control']); page.wait_for_timeout(250)
    check('Ctrl+누르기 → 칸 없이 고르기(v6.2.1 — 작가 12/13 16:32 ‘썸네일로도 고르게’ · 새 탭은 가운데 단추 · 머리 ↗)', menu() == [] and W("window.__clk") is None and opened() == [] and W("Pick.has('wv1') && !Pick.modal"), [W("window.__clk"), W("Pick.ids()")])
    W("Pick.stop()")
    W("window.__clk = null"); page.click(f"{WB('wpl')} .vb-th"); page.wait_for_timeout(250)
    check('재생목록 위젯 썸네일 → 칸 없이 전처럼', menu() == [] and W("window.__clk") == [False, False], W("window.__clk"))
    W("Pick.start()"); page.wait_for_timeout(200); page.click(WB('wv1'), position={'x': 150, 'y': 120}); page.wait_for_timeout(250)   # 고르는 동안은 위젯이 통째로 누름을 받음 — 썸네일 자리를 누름
    check('여러 개 고르는 중에는 썸네일을 눌러도 고르기만(칸 없음)', menu() == [] and W("Pick.on && Pick.has('wv1')") and not is_open(), W(f"document.querySelector('{WB('wv1')}').className"))
    W("Pick.stop()"); page.wait_for_timeout(200)
    page.click(f"{WB('wv1')} .wbw-h .wbw-o"); page.wait_for_timeout(250)
    check('이름 줄의 ↗는 전처럼 바로 유튜브(칸 없음)', menu() == [] and opened() == [f'https://www.youtube.com/watch?v={YT1}'], opened())
    W("window.__opened.length = 0")
    W(f"document.querySelector('{WB('wv1')} .vb-th').focus()"); page.keyboard.press('Enter'); page.wait_for_timeout(300)
    mr = rect('body > .menu')
    check('자판(Enter)으로 눌러도 칸 — 썸네일 가운데쯤', len(menu()) == 3 and mr and th[0] <= mr[0] <= th[0] + th[2] and th[1] <= mr[1] <= th[1] + th[3], [mr, th])
    page.keyboard.press('Escape'); page.wait_for_timeout(200)

    # ---------- ② 보기 창 ----------
    page.click(f"{WB('wv1')} .vb-th"); page.wait_for_timeout(250); pick_in()
    st = W("[Watch.isOpen(), Watch.id, document.querySelector('#vw').className, document.querySelector('#vw .wbl-h b').textContent, !!document.querySelector('#vw .vw-pl iframe'), document.querySelector('#vw-bd').hidden]")
    check('‘보면서 메모’ → 보기 창(작은 창) — 이름 · 영상 자리에 재생기 · 새 탭 없음', st == [True, 'wv1', 'wbl float', '비 오는 날 재즈', True, True] and opened() == [], [st, opened()])
    g1 = W("(() => { let t; try { t = typeof YT; } catch (e) { t = 'err'; } return [t, 'YT' in window, typeof window.onYouTubeIframeAPIReady, [...document.scripts].filter(x => /youtube|ytimg|google/.test(x.src)).map(x => x.src), typeof YTL.parse]; })()")
    check('(v4.10.4) 유튜브 재생기 script를 받지 않음 — 화면에 유튜브 script 없음 · 전역 YT 없음 · youtube.com으로 간 청은 영상 칸 주소뿐', g1 == ['undefined', False, 'undefined', [], 'function'] and H.YT['other'] == [] and len(H.YT['embeds']) == 1, [g1, H.YT['other'], H.YT['embeds']])
    lg = ylog()
    check('재생기 = 그 영상 · 바로 재생 · 화면 안에서(playsinline) · 처음부터', len(lg) == 1 and lg[0][:3] == ['new', YT1, 0] and lg[0][3].get('autoplay') == 1 and lg[0][3].get('playsinline') == 1 and 'start' not in lg[0][3], lg)
    check('메모 = 그 위젯의 메모(시각은 ▶ 링크) — (v4.11) 작가 편집기 + 서식 줄', memo_text() == '@0:30 첫 장면\n@2:10 우산' and links() == ['0:30', '2:10'] and W("!!Watch.memoEd && !document.querySelector('#vw .vw-bar').hidden && document.querySelectorAll('#vw .vw-bar [data-tool]').length") == 13, [memo_text(), links()])
    # (v4.10.3) 영상함 열쇠(주소의 #b=…)가 유튜브로 가지 않음 — 영상 칸(iframe)은 앱이 직접 만들고, 그 주소에는 영상 id · 틀기 설정 · 사이트 이름(origin)만
    src, key, org = W("document.querySelector('#vw .vw-pl iframe').getAttribute('src')"), W("(location.hash.match(/b=([\\w-]+)/) || [])[1] || ''"), W("location.origin")
    fa = W("(() => { const f = document.querySelector('#vw .vw-pl iframe'); return [f.getAttribute('referrerpolicy'), /autoplay/.test(f.getAttribute('allow') || ''), f.hasAttribute('allowfullscreen'), f.className]; })()")
    check('(v4.10.3) 영상 칸 주소 = 영상 id · 틀기 설정 · 사이트 이름까지만 — 이 화면의 주소(영상함 열쇠 #b=…)는 실리지 않음', len(key) > 8 and src == f'https://www.youtube.com/embed/{YT1}?enablejsapi=1&origin={quote(org, safe="")}&autoplay=1&playsinline=1&rel=0' and key not in src and 'forigin' not in src and '#' not in src and '%23' not in src, [src, key])
    seen = lg[0][4] if lg and len(lg[0]) > 4 else {}
    check('(v4.10.3) 유튜브 쪽에서 본 것: 제 주소 = 그 주소 그대로 · 온 곳(referrer) = 사이트 이름까지(주소 전체 · # 뒤 없음) · 재생 허락', fa == ['strict-origin-when-cross-origin', True, True, 'vw-yt'] and seen.get('href') == src and seen.get('ref') == org + '/' and key not in json.dumps(seen), [fa, seen])
    W("window.__msgs = []; window.addEventListener('message', ev => window.__msgs.push([ev.origin, typeof ev.data === 'string' ? ev.data.slice(0, 60) : '?']))"); page.wait_for_timeout(600)
    mo = W("[...new Set(window.__msgs.map(x => x[0]))]")
    check('(v4.10.4) 영상 칸과 이어짐 — 말은 유튜브 출처(https://www.youtube.com)와만 오감 · 가짜 영상 칸이 버린 말(출처가 틀린 것) 없음', mo == ['https://www.youtube.com'] and not [x for x in ylog() if x[0] in ('drop', 'bad')], [mo, [x for x in ylog() if x[0] in ('drop', 'bad')]])
    n0 = len(ylog()); W("window.postMessage(JSON.stringify({ event: 'onError', info: 150, id: 1, channel: 'widget' }), '*'); const f2 = document.createElement('iframe'); f2.id = 'zz'; f2.srcdoc = '<scr' + 'ipt>parent.postMessage(JSON.stringify({ event: \"onError\", info: 150, id: 1, channel: \"widget\" }), \"*\")</scr' + 'ipt>'; f2.style.display = 'none'; document.body.appendChild(f2)"); page.wait_for_timeout(400)
    check('(v4.10.4) 유튜브 출처의 그 영상 칸이 아닌 곳에서 온 말은 듣지 않음(이 화면 · 다른 iframe이 ‘틀 수 없음’이라고 해도 그대로)', W("!document.querySelector('#vw .vw-err') && !document.querySelector('#vw .vw-now').disabled") and is_open(), W("document.querySelector('#vw .vw-pl').innerHTML.slice(0, 200)"))
    W("document.getElementById('zz').remove()")
    g = W("(() => { const e = document.querySelector('#vw'), r = e.getBoundingClientRect(), cs = getComputedStyle(e), p = document.querySelector('#vw .vw-pl').getBoundingClientRect(); return { pos: cs.position, z: +cs.zIndex, inside: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, w: Math.round(r.width), ratio: Math.round(p.width / p.height * 100) / 100, rz: getComputedStyle(document.querySelector('#vw .wbl-rz')).display, grip: getComputedStyle(document.querySelector('#vw .wbl-grip')).display }; })()")
    check('창: 화면에 붙박이 · 대화상자(70)보다 위 · 화면 안 · 폭 480(v4.11 — 전에는 400) · 영상 16:9 · 끄는 손잡이와 크기 모서리', g['pos'] == 'fixed' and g['z'] == 72 and g['inside'] and g['w'] == 480 and abs(g['ratio'] - 1.78) < 0.03 and g['rz'] != 'none' and g['grip'] != 'none', g)
    bt = W("(() => { const b = document.querySelector('#vw [data-big]'); return [b.title, b.getAttribute('aria-pressed'), document.querySelector('#vw [data-out]').title, document.querySelector('#vw [data-close]').title]; })()")
    check('머리줄 단추: 크게 보기 · 유튜브에서 열기 · 닫기', bt == ['크게 보기 — 화면 가운데 큰 창으로', 'false', '유튜브에서 열기(새 탭) — 보던 곳부터', '닫기'], bt)

    # ---------- ③ @ 지금 시각 ----------
    set_t(207)
    nb = W("(() => { const b = document.querySelector('#vw .vw-now'); return [b.textContent, b.disabled, document.querySelector('#vw .vw-tools small').textContent]; })()")
    check('단추에 보고 있는 시각(3:27)', nb == ['@ 지금 시각3:27', False, '누르면 메모에 들어가요'], nb)
    page.click('#vw .vw-now'); page.wait_for_timeout(250)
    st = [memo_text(), W(INM)]
    check('누르면 메모 맨 끝 새 줄에 ‘@3:27 ’(▶ 3:27 링크) · 바로 이어 쓰게 메모가 쓰는 중', st == ['@0:30 첫 장면\n@2:10 우산\n@3:27 ', True] and links() == ['0:30', '2:10', '3:27'], [st, links()])
    page.keyboard.type('비 냄새'); page.wait_for_timeout(150); page.keyboard.press('Escape'); page.wait_for_timeout(950)
    st = W(f"[S.items.wv1.memo, {INM}, document.querySelector('{WB('wv1')} .vb-memo').textContent, S.items.wv1.mat || 0]")
    check('이어 쓰고 Esc(나가기) → 그 위젯 메모에 저장(서식이 없으니 글만 — 새 칸 없음) · 판의 위젯에도 바로', st == ['@0:30 첫 장면\n@2:10 우산\n@3:27 비 냄새', False, '@0:30 첫 장면\n@2:10 우산\n@3:27 비 냄새', 0] and is_open(), st)
    check('창의 메모는 ▶ 링크 셋 · 판의 메모 칸은 전처럼 ▶ 단추 셋(글 그대로 — 그 자리에서 고침)', links() == ['0:30', '2:10', '3:27'] and chips(f"{WB('wv1')} .vb-memo") == ['@0:30', '@2:10', '@3:27'] and W(f"document.querySelector('{WB('wv1')} .vb-memo').getAttribute('contenteditable')") == 'plaintext-only', [links(), chips(f"{WB('wv1')} .vb-memo")])
    W("Watch.memoEd.focusEnd()"); page.keyboard.type(' 끝'); set_t(65)
    page.click('#vw .vw-now'); page.wait_for_timeout(200)
    st = [memo_text(), W(INM)]
    check('쓰는 중에 누르면 커서 자리에(앞 글과 한 칸 띄움) · 쓰는 중 그대로', st == ['@0:30 첫 장면\n@2:10 우산\n@3:27 비 냄새 끝 @1:05 ', True], st)
    page.keyboard.type('x'); page.wait_for_timeout(1000)
    st = W(f"[S.items.wv1.memo.endsWith('끝 @1:05 x'), {INM}]")
    check('쓰다 멈추면(0.7초) 저장 — 쓰는 중은 그대로', st == [True, True], [st, W("S.items.wv1.memo")])
    check('메모에서 쓴 것은 상자로 가지 않음(붙여넣기 · 자판은 글)', W("Object.keys(S.box || {}).length") == 0 and W("Object.values(S.items).filter(i => i.zone).length") == 5)

    # ---------- ⑦-가 다른 영상으로 ----------
    n0 = len(ylog())
    wopen('wv2')
    lg = ylog()[n0:]
    st = W("[Watch.id, document.querySelector('#vw .wbl-h b').textContent, " + MP + ", document.querySelectorAll('#vw .vw-pl iframe').length, document.querySelector('#vw .vw-memo.vw-none .vw-ed').dataset.ph]")
    check('다른 영상을 열면 같은 창이 그 영상으로 — 앞 재생기는 치우고 새로 · 메모는 그 위젯 것(빈 칸 안내 글)', st == ['wv2', '집중할 때 듣는 피아노', '', 1, '보면서 메모 — ‘@ 지금 시각’을 누르면 그 장면이 적혀요'] and [x[:2] for x in lg] == [['new', YT2]] and W("document.querySelector('#vw .vw-pl iframe').getAttribute('src')").startswith(f'https://www.youtube.com/embed/{YT2}?'), [st, lg])
    check('바꾸기 전에 쓰던 메모는 앞 위젯에 저장', W("S.items.wv1.memo") == '@0:30 첫 장면\n@2:10 우산\n@3:27 비 냄새 끝 @1:05 x', W("S.items.wv1.memo"))
    set_t(5); page.click('#vw .vw-now'); page.wait_for_timeout(200)
    check('빈 메모에서는 첫 줄에 바로 ‘@0:05 ’', memo_text() == '@0:05 ', memo_text())
    page.keyboard.type('도입'); page.keyboard.press('Escape'); page.wait_for_timeout(950)
    check('→ 저장', W("S.items.wv2.memo") == '@0:05 도입', W("S.items.wv2.memo"))

    # ---------- ④ 시각 단추 ----------
    wopen('wv1'); W("window.__opened.length = 0"); n0 = len(ylog())
    page.click('#vw .vw-memo .r.lk >> nth=1'); page.wait_for_timeout(250)
    lg = ylog()[n0:]
    st = W(f"[{INM}, document.querySelector('#vw .vw-now b').textContent]")
    check('창의 메모에서 ▶ 2:10 → 창이 그 장면으로(130초) · 재생 · 새 탭 없음 · 메모는 쓰는 중이 되지 않음', lg == [['seek', YT1, 130], ['play', YT1]] and opened() == [] and menu() == [] and st == [False, '2:10'], [lg, opened(), st])
    n0 = len(ylog()); page.click(f"{WB('wv1')} .vb-memo .vb-ts >> nth=0"); page.wait_for_timeout(250)
    check('판의 위젯 메모에서 ▶ 0:30 — 창이 그 영상이면 묻지 않고 그 장면으로', ylog()[n0:] == [['seek', YT1, 30], ['play', YT1]] and opened() == [] and menu() == [], [ylog()[n0:], menu()])
    n0 = len(ylog()); page.click(f"{WB('wv2')} .vb-memo .vb-ts"); page.wait_for_timeout(250)
    m = menu()
    check('다른 영상의 ▶ 0:05 → 고르는 칸(‘0:05부터’)', m == ['집중할 때 듣는 피아노', '보면서 메모0:05부터 · 앱 안에서', '유튜브에서 보기0:05부터 · 새 탭'] and ylog()[n0:] == [], m)
    pick_yt()
    check('‘유튜브에서 보기’ → 그 장면부터 새 탭 · 창은 보던 영상 그대로', opened() == [f'https://www.youtube.com/watch?v={YT2}&t=5s'] and W("Watch.id") == 'wv1', [opened(), W("Watch.id")])
    W("window.__opened.length = 0"); page.click(f"{WB('wv2')} .vb-memo .vb-ts"); page.wait_for_timeout(250); n0 = len(ylog()); pick_in()
    lg = ylog()[n0:]
    check('‘보면서 메모’ → 창이 그 영상으로 · 그 장면(5초)부터', W("Watch.id") == 'wv2' and [x[:3] for x in lg] == [['new', YT2, 5]] and lg[0][3].get('start') == 5 and opened() == [], lg)
    W("Watch.close()"); page.wait_for_timeout(200)
    page.click(f"{WB('wv1')} .vb-memo .vb-ts >> nth=1"); page.wait_for_timeout(250); m = menu(); n0 = len(ylog()); pick_in()
    lg = ylog()[n0:]
    check('창이 닫혀 있을 때 ▶ 2:10 → 고르는 칸 → 보면서 메모 = 그 장면부터 열림', m[1:] == ['보면서 메모2:10부터 · 앱 안에서', '유튜브에서 보기2:10부터 · 새 탭'] and W("Watch.id") == 'wv1' and lg and lg[0][:3] == ['new', YT1, 130], [m, lg])

    # ---------- ⑤ 창 모양 ----------
    W("window.__if = document.querySelector('#vw .vw-pl iframe')"); n0 = len(ylog())
    page.click('#vw [data-big]'); page.wait_for_timeout(350)
    g = W("(() => { const R = s => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }; const b = document.querySelector('#vw [data-big]'); return { cls: document.querySelector('#vw').className, vw: R('#vw'), pl: R('#vw .vw-pl'), side: R('#vw .vw-side'), mbox: R('#vw .vw-mbox'), bd: !document.querySelector('#vw-bd').hidden, bz: +getComputedStyle(document.querySelector('#vw-bd')).zIndex, same: window.__if === document.querySelector('#vw .vw-pl iframe'), ui: UI.vw.big, ls: JSON.parse(localStorage.getItem('vbox.ui')).vw.big, title: b.title, pressed: b.getAttribute('aria-pressed'), rz: getComputedStyle(document.querySelector('#vw .wbl-rz')).display, iw: innerWidth, ih: innerHeight }; })()")
    cx = abs((g['vw'][0] + g['vw'][2] / 2) - g['iw'] / 2) <= 1 and abs((g['vw'][1] + g['vw'][3] / 2) - g['ih'] / 2) <= 1
    check('‘크게 보기’ → 큰 창: 화면 가운데 · 뒤에 어두운 막 · 이 기기에 기억', 'big' in g['cls'] and 'float' not in g['cls'] and cx and g['bd'] and g['bz'] == 71 and g['ui'] is True and g['ls'] is True, g)
    check('큰 창: 왼쪽 영상 · 오른쪽 메모((v4.11) 칸을 넓게 480~560 · 창의 키 640 이상) — 메모 칸이 아래까지', g['pl'][0] + g['pl'][2] <= g['side'][0] + 1 and 480 <= g['side'][2] <= 560 and g['mbox'][3] > 450 and g['vw'][2] > 1000 and g['vw'][3] >= 640 and g['rz'] == 'none', g)
    check('모양을 바꿔도 같은 재생기 그대로(영상이 끊기지 않음) · 단추는 ‘작게 보기’', g['same'] and ylog()[n0:] == [] and g['title'] == '작게 보기 — 판 위에 떠 있는 작은 창으로' and g['pressed'] == 'true', [g['same'], ylog()[n0:], g['title']])
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    check('Esc → 작은 창으로(닫히지 않음)', W("document.querySelector('#vw').className") == 'wbl float' and is_open() and W("document.querySelector('#vw-bd').hidden") and W("UI.vw.big") is False)
    page.click('#vw [data-big]'); page.wait_for_timeout(250); page.mouse.click(12, 450); page.wait_for_timeout(250)
    check('막을 누르면 작은 창으로', W("document.querySelector('#vw').className") == 'wbl float' and is_open() and W("window.__if === document.querySelector('#vw .vw-pl iframe')"))
    page.click('#vw [data-big]'); page.wait_for_timeout(250)
    W("Watch.memoEd.focusEnd()"); page.wait_for_timeout(150); a0 = W(INM); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    a = W(f"[document.querySelector('#vw').classList.contains('big'), {INM}]") if a0 else ['메모에 커서가 없음']
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('큰 창에서 메모를 쓰는 중의 Esc는 메모에서만 나옴 → 한 번 더 Esc = 작은 창', a == [True, False] and W("document.querySelector('#vw').className") == 'wbl float', a)
    page.click('#vw [data-big]'); page.wait_for_timeout(200); page.click('#vw [data-close]'); page.wait_for_timeout(250)
    wopen('wv1')
    check('크게 본 채 닫았다 다시 열면 큰 창으로(마지막 모양을 기억)', W("document.querySelector('#vw').classList.contains('big')") and W("!document.querySelector('#vw-bd').hidden"))
    page.click('#vw [data-big]'); page.wait_for_timeout(250)

    # ---------- ⑥ 끌어 옮기기 · 크기 ----------
    r0 = rect('#vw'); hx, hy = r0[0] + 150, r0[1] + 20
    page.mouse.move(hx, hy); page.mouse.down(); page.mouse.move(hx - 100, hy - 30, steps=4); page.mouse.move(hx - 300, hy - 100, steps=6); page.mouse.up(); page.wait_for_timeout(250)   # (v4.11) 창이 길어져 위로 옮김(아래로 늘릴 자리)
    r1 = rect('#vw')
    check('머리줄을 끌면 옮겨짐 · 자리를 기억', r1[0] == r0[0] - 300 and r1[1] == r0[1] - 100 and r1[2:] == r0[2:] and W("[UI.vw.x, UI.vw.y]") == [r1[0], r1[1]] and not W("document.querySelector('#vw').classList.contains('moving')"), [r0, r1, W("UI.vw")])
    m0 = rect('#vw .vw-mbox'); cxr, cyr = r1[0] + r1[2] - 5, r1[1] + r1[3] - 5
    page.mouse.move(cxr, cyr); page.mouse.down(); page.mouse.move(cxr, cyr + 30, steps=3); page.mouse.move(cxr, cyr + 80, steps=4); page.mouse.up(); page.wait_for_timeout(250)
    r2, m2 = rect('#vw'), rect('#vw .vw-mbox')
    check('모서리를 아래로 끌면 메모 칸이 그만큼 길어짐(폭 그대로)', r2[2] == r1[2] and m2[3] == m0[3] + 80 and r2[3] == r1[3] + 80, [r1, r2, m0, m2])
    cxr, cyr = r2[0] + r2[2] - 5, r2[1] + r2[3] - 5
    page.mouse.move(cxr, cyr); page.mouse.down(); page.mouse.move(cxr + 40, cyr, steps=3); page.mouse.move(cxr + 120, cyr, steps=4); page.mouse.up(); page.wait_for_timeout(250)
    r3, p3 = rect('#vw'), rect('#vw .vw-pl')
    check('모서리를 옆으로 끌면 폭이 늘고 영상도 16:9로 커짐 · 아래 끝은 손 자리 그대로 · 크기를 기억', r3[2] == r2[2] + 120 and abs(p3[2] / p3[3] - 16 / 9) < 0.03 and abs(r3[3] - r2[3]) <= 2 and W("[UI.vw.w, UI.vw.mh2]") == [r3[2], rect('#vw .vw-mbox')[3]], [r2, r3, p3, W("UI.vw")])
    cxr, cyr = r3[0] + r3[2] - 5, r3[1] + r3[3] - 5
    page.mouse.move(cxr, cyr); page.mouse.down(); page.mouse.move(cxr - 100, cyr - 100, steps=3); page.mouse.move(cxr - 700, cyr - 700, steps=5); page.mouse.up(); page.wait_for_timeout(250)
    r4 = rect('#vw')
    check('아무리 줄여도 폭 360 · 메모 상자 112까지((v4.11) 서식 줄 + 글 세 줄쯤)', r4[2] == 360 and rect('#vw .vw-mbox')[3] == 112, [r4, rect('#vw .vw-mbox')])
    hx, hy = r4[0] + 150, r4[1] + 20
    page.mouse.move(hx, hy); page.mouse.down(); page.mouse.move(hx + 300, hy - 100, steps=4); page.mouse.move(hx + 3000, hy - 900, steps=6); page.mouse.up(); page.wait_for_timeout(250)
    r5 = rect('#vw')
    check('화면 밖으로 끌어도 머리줄이 남음(위는 0 · 옆은 80px)', r5[1] == 0 and r5[0] == 1360 - 80, r5)
    saved = W("JSON.stringify(UI.vw)")
    page.reload(); page.wait_for_timeout(1500)
    check('새로고침 → 보기 창은 닫힌 채(다시 열지 않음) · 자료는 그대로', not is_open() and W("S.items.wv1.memo").endswith('@1:05 x'))
    W("Layers.open(false); Box.open(false)"); wopen('wv1')
    r6 = rect('#vw')
    check('다시 열면 기억한 크기 · 자리(화면 안으로 당겨서)', r6[2] == 360 and r6[0] == 1360 - 360 - 8 and r6[1] == 8 and rect('#vw .vw-mbox')[3] == 112, [r6, saved])
    page.set_viewport_size({'width': 900, 'height': 640}); page.wait_for_timeout(400)
    r7 = rect('#vw')
    check('화면이 줄면 창도 안으로', r7[0] + r7[2] <= 900 and r7[1] + r7[3] <= 640 and r7[0] >= 0, r7)
    page.set_viewport_size({'width': 1360, 'height': 900}); page.wait_for_timeout(300)
    W("UI.vw = { big: false }; saveUI(); Watch.close()"); wopen('wv1')

    # ---------- ⑦ 닫기 · 지워짐 · 다른 기기 ----------
    W("Watch.memoEd.focusEnd()"); page.keyboard.type('y'); n0 = len(ylog())
    page.click('#vw [data-close]'); page.wait_for_timeout(250)
    check('× → 닫힘 · 영상 칸 치움 · 쓰던 메모는 저장', not is_open() and W("document.querySelector('#vw').hidden") and ylog()[n0:] == [] and W("S.items.wv1.memo").endswith('@1:05 xy') and W("document.querySelectorAll('#vw iframe').length") == 0, [ylog()[n0:], W("S.items.wv1.memo")])
    wopen('wv1')
    W("window.__fbRemote('items', 'wv1', Object.assign({}, S.items.wv1, { memo: '다른 기기에서 고친 메모 @1:00', title: '비 오는 날 재즈(고침)' }))"); page.wait_for_timeout(600)
    st = [memo_text(), W("document.querySelector('#vw .wbl-h b').textContent")]
    check('다른 기기가 메모 · 이름을 고치면 열린 창에도 바로', st == ['다른 기기에서 고친 메모 @1:00', '비 오는 날 재즈(고침)'] and links() == ['1:00'], [st, links()])
    wopen('wv2'); n0 = len(ylog())
    W("Canvas.removeWidget('wv2')"); page.wait_for_timeout(400)
    check('보던 위젯을 지우면 창도 닫힘(영상 칸 치움)', not is_open() and ylog()[n0:] == [] and W("document.querySelectorAll('#vw iframe').length") == 0 and W("!S.items.wv2 && !!S.trash.wv2"), ylog()[n0:])
    W("undo()"); page.wait_for_timeout(400)
    check('되돌리면 위젯만 돌아옴(창은 닫힌 채) · 메모 그대로', not is_open() and W("S.items.wv2.memo") == '@0:05 도입')
    wopen('wv1'); set_t(42); W("window.__opened.length = 0"); n0 = len(ylog())
    page.click('#vw [data-out]'); page.wait_for_timeout(250)
    check('머리줄 ↗ → 보던 곳(0:42)부터 유튜브 새 탭 · 창의 영상은 멈춤', opened() == [f'https://www.youtube.com/watch?v={YT1}&t=42s'] and ylog()[n0:] == [['pause', YT1]] and is_open(), [opened(), ylog()[n0:]])

    # ---------- ⑧ 틀 수 없는 영상 ----------
    H.YT['bad'][YT3] = 150; W("window.__opened.length = 0"); wopen('wv3'); page.wait_for_timeout(200)
    st = W("(() => { const e = document.querySelector('#vw .vw-err'), b = document.querySelector('#vw .vw-now'); return [e && e.querySelector('p').textContent, e && [...e.querySelectorAll('button')].map(x => x.textContent.trim()), b.disabled, b.textContent, document.querySelector('#vw .vw-tools small').textContent, !!document.querySelector('#vw .vw-ph')]; })()")
    check('여기서 틀 수 없는 영상(유튜브 밖 재생을 막아 둠 등) → 영상 자리에 까닭 + ‘유튜브에서 열기’ · ‘@ 지금 시각’은 쉼', st == ['이 영상은 여기서 틀 수 없어요. 유튜브 밖 재생을 막아 둔 영상일 수 있어요.', ['유튜브에서 열기'], True, '@ 지금 시각0:00', '영상을 틀 수 없어요', False], st)
    page.click('#vw .vw-err [data-yt]'); page.wait_for_timeout(200)
    check('‘유튜브에서 열기’ → 새 탭', opened() == [f'https://www.youtube.com/watch?v={YT3}'], opened())
    page.click('#vw .vw-memo', position={'x': 200, 'y': 90}); page.wait_for_timeout(150); page.keyboard.type('나중에 유튜브에서'); page.keyboard.press('Escape'); page.wait_for_timeout(950)   # (v4.11) 글 아래 빈 곳을 눌러도 맨 끝에서 이어 씀
    check('틀 수 없어도 메모는 쓸 수 있음', W("S.items.wv3.memo") == '나중에 유튜브에서', W("S.items.wv3.memo"))
    W("Store.write('items', 'wv3', Object.assign({}, S.items.wv3, { memo: '@0:20 나중에 유튜브에서' })); window.__opened.length = 0"); page.wait_for_timeout(600); n0 = len(ylog())
    page.click('#vw .vw-memo .r.lk'); page.wait_for_timeout(250)
    check('(v4.10.2) 틀 수 없는 영상의 메모 ▶ 0:20 → 그 장면부터 유튜브 새 탭(창은 그대로)', opened() == [f'https://www.youtube.com/watch?v={YT3}&t=20s'] and ylog()[n0:] == [] and is_open() and menu() == [], [opened(), ylog()[n0:]])
    H.YT['bad'][YT3] = 100; W("Watch.close()"); wopen('wv3'); page.wait_for_timeout(200)
    st = W("[document.querySelector('#vw .vw-err p').textContent, [...document.querySelectorAll('#vw .vw-err button')].map(x => x.textContent.trim())]")
    check('지워진 · 비공개 영상(100) → ‘틀 수 없어요. 지워졌거나 비공개일 수 있어요.’', st == ['이 영상을 틀 수 없어요. 지워졌거나 비공개일 수 있어요.', ['유튜브에서 열기']], st)
    H.YT['bad'][YT3] = 153; W("Watch.close()"); wopen('wv3'); page.wait_for_timeout(200)
    st = W("[document.querySelector('#vw .vw-err p').textContent, [...document.querySelectorAll('#vw .vw-err button')].map(x => x.textContent.trim()), document.querySelector('#vw .vw-now').disabled]")
    check('(v4.10.4) 그 밖의 번호(153 등) → ‘여기서 틀지 못했어요 (유튜브 알림 153)’ + 다시 시도 · 유튜브에서 열기', st == ['이 영상을 여기서 틀지 못했어요. (유튜브 알림 153)', ['다시 시도', '유튜브에서 열기'], True], st)
    H.YT['bad'].pop(YT3); page.click('#vw .vw-err [data-retry]'); page.wait_for_timeout(600)
    check('(v4.10.4) 다시 시도 → 영상이 뜸(까닭 글 사라짐 · @ 지금 시각 살아남)', W("!document.querySelector('#vw .vw-err') && document.querySelectorAll('#vw .vw-pl iframe').length === 1 && !document.querySelector('#vw .vw-now').disabled"))
    H.YT['noready'] = True; W("Watch.close()"); wopen('wv2'); page.wait_for_timeout(300)
    check('(v4.10.4) ‘준비됨’ 알림이 오지 않아도 시각이 오고 영상이 돌면 준비된 것으로(@ 지금 시각 살아남)', W("!document.querySelector('#vw .vw-now').disabled && !document.querySelector('#vw .vw-ph')"))
    H.YT['noready'] = False
    H.yt_set(page, t=100, state=1, rate=1, freeze=True); page.wait_for_timeout(700); n1 = W("Watch.now()"); page.wait_for_timeout(1100); n2 = W("Watch.now()")
    check('(v4.10.4) 재생 중이면 마지막 알림 뒤로 흐른 만큼 더함(1초까지) — 유튜브 재생기 script의 셈과 같게', 100.4 < n1 < 101 and n2 == 101, [n1, n2])
    wopen('wv1')
    check('다른 영상을 열면 까닭 글은 사라지고 그 영상이', W("!document.querySelector('#vw .vw-err') && !!document.querySelector('#vw .vw-pl iframe') && !document.querySelector('#vw .vw-now').disabled"))
    W("Watch.close()")

    # ---------- ⑨ ‘전체’ 카드 · 타래 창 ----------
    page.click('#viewseg [data-view="all"]'); page.wait_for_timeout(600)
    ct = W("document.querySelector('.vb-card[data-card=\"wv1\"] .vb-th').title")
    page.click('.vb-card[data-card="wv1"] .vb-th'); page.wait_for_timeout(300); m = menu()
    check('‘전체’ 보기의 영상 카드 썸네일도 고르는 칸', m[1:] == ['보면서 메모앱 안에서', '유튜브에서 보기새 탭'] and ct == '누르면 고르기 — 보면서 메모 · 유튜브에서 보기', [m, ct])
    pick_in()
    check('→ 보기 창(그 위젯의 메모)', W("Watch.id") == 'wv1' and memo_text() == '다른 기기에서 고친 메모 @1:00')
    W("Watch.close(); Canvas.setView('tab')"); page.wait_for_timeout(500)
    W("Tarae.open('wtr')"); page.wait_for_timeout(900)
    ct = W("document.querySelector('.trl-pg[data-pg=\"pg1\"] .trl-cover').title")
    page.click('.trl-pg[data-pg="pg1"] .trl-cover'); page.wait_for_timeout(300); m = menu()
    check('타래 창의 영상 장 썸네일도 고르는 칸', m == [W("S.items.pg1.title"), '보면서 메모앱 안에서', '유튜브에서 보기새 탭'] and ct == '누르면 고르기 — 보면서 메모 · 유튜브에서 보기' and W("window.__clk && window.__clk[0]") is True, [m, ct])
    pick_in()
    st = W("(() => { const v = document.querySelector('#vw'), r = v.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + 20); return [Watch.id, !!document.querySelector('.backdrop .trl-dlg'), v.contains(top), " + MP + ", +getComputedStyle(document.querySelector('.backdrop')).zIndex]; })()")
    check('→ 보기 창이 타래 창 위에 뜸(타래 창은 그대로) · 메모는 그 장의 메모', st == ['pg1', True, True, '@1:00 장 메모', 70], st)
    set_t(75); page.click('#vw .vw-now'); page.wait_for_timeout(200); page.keyboard.type('고백'); page.wait_for_timeout(100); page.keyboard.press('Escape'); page.wait_for_timeout(950)
    st = W("[S.items.pg1.memo, !!document.querySelector('.backdrop .trl-dlg'), document.querySelector('.trl-pg[data-pg=\"pg1\"] .vb-tmemo').textContent, [...document.querySelectorAll('.trl-pg[data-pg=\"pg1\"] .vb-tmemo .vb-ts')].map(e => e.textContent)]")
    check('@ 지금 시각 → 그 장의 메모에 · 메모의 Esc는 메모에서만 나옴(타래 창은 안 닫힘) · 타래 창의 그 장 메모에도 바로', st == ['@1:00 장 메모\n@1:15 고백', True, '@1:00 장 메모\n@1:15 고백', ['@1:00', '@1:15']], st)
    n0 = len(ylog()); page.click('.trl-pg[data-pg="pg1"] .vb-tmemo .vb-ts >> nth=1'); page.wait_for_timeout(250)
    check('타래 창의 장 메모에서 ▶ 1:15 — 창이 그 영상이면 그 장면으로', ylog()[n0:] == [['seek', 'pl000000001', 75], ['play', 'pl000000001']] and menu() == [], ylog()[n0:])
    page.click('#vw [data-big]'); page.wait_for_timeout(300)
    st = W("(() => { const v = document.querySelector('#vw'), r = v.getBoundingClientRect(); return [v.classList.contains('big'), v.contains(document.elementFromPoint(r.left + 40, r.top + 100)), document.elementFromPoint(6, 6) === document.querySelector('#vw-bd')]; })()")
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    check('타래 창 위에서도 큰 창(막이 타래 창을 덮음) · Esc = 작은 창으로(타래 창은 그대로)', st == [True, True, True] and W("document.querySelector('#vw').className") == 'wbl float' and W("!!document.querySelector('.backdrop .trl-dlg')"), st)
    W("Watch.close()"); page.wait_for_timeout(150); page.keyboard.press('Escape'); page.wait_for_timeout(400)
    check('창을 닫고 Esc → 타래 창이 닫힘(전처럼)', not W("!!document.querySelector('.backdrop .trl-dlg')") and not is_open())
    check('안내 줄에 ‘보면서 메모’', '<b>보면서 메모</b>(v4.10)' in open(os.path.join(os.path.dirname(__file__), '..', '..', 'js', 'guide.js'), encoding='utf-8').read())
    check('화면 오류 없음', not errs, errs[:4])
    leak = [u for u in H.YT['embeds'] if key in u or 'forigin' in u or '%23' in u or '#' in u] + [x for x in ylog() if key in json.dumps(x)]
    check('(v4.10.3 · v4.10.4) 시험 내내: 유튜브로 간 주소 · 가짜 영상 칸이 본 것 어디에도 영상함 열쇠 없음 · 재생기 script 등 다른 청 없음 · 출처가 틀려 버려진 말 없음', len(H.YT['embeds']) >= 8 and not leak and H.YT['other'] == [] and not [x for x in ylog() if x[0] in ('drop', 'bad')], [len(H.YT['embeds']), leak[:2], H.YT['other'][:2]])

    # ---------- ⑧-나 영상 칸과 이어지지 않음 ----------
    c3 = b.new_context(viewport={'width': 1200, 'height': 800}); install_routes(c3); c3.add_init_script(HOOK); p3 = c3.new_page(); P3 = p3.evaluate
    p3.goto(URL); p3.wait_for_timeout(1500)
    Z3 = P3("Canvas.curZone().id"); P3(seed_js(Z3)); p3.wait_for_timeout(400)
    NET = "(() => { const e = document.querySelector('#vw .vw-err'); return e ? [e.querySelector('p').textContent, [...e.querySelectorAll('button')].map(x => x.textContent.trim()), document.querySelector('#vw .vw-now').disabled, document.querySelectorAll('#vw iframe').length, document.querySelector('#vw .vw-tools small').textContent] : null; })()"
    H.YT['mute'] = True; P3("Watch.open('wv1')"); p3.wait_for_timeout(4000)
    mid = P3("[!!document.querySelector('#vw .vw-err'), !!document.querySelector('#vw .vw-ph'), document.querySelector('#vw .vw-now').disabled, document.querySelector('#vw .vw-tools small').textContent]")
    p3.wait_for_timeout(4800); st = P3(NET)
    check('영상 칸의 쪽은 떴는데 아무 말이 없으면: 8초까지는 ‘불러오는 중’ → 까닭 + 다시 시도 · 유튜브에서 열기 · 영상 칸은 치움', mid == [False, True, True, '영상을 불러오는 중…'] and st == ['영상을 불러오지 못했어요. 인터넷을 확인해 주세요.', ['다시 시도', '유튜브에서 열기'], True, 0, '영상을 틀 수 없어요'], [mid, st])
    H.YT['mute'] = False; n0 = len(H.YT['log']); p3.click('#vw .vw-err [data-retry]'); p3.wait_for_timeout(900)
    st = P3("[!document.querySelector('#vw .vw-err'), document.querySelectorAll('#vw .vw-pl iframe').length, document.querySelector('#vw .vw-now').disabled]")
    check('다시 시도 → 영상이 뜸', st == [True, 1, False] and [x[:2] for x in H.YT['log'][n0:]] == [['new', YT1]], [st, H.YT['log'][n0:]])
    P3("Watch.close()")
    EMB_RE = re.compile(r'https://www\.youtube\.com/embed/.*'); c3.route(EMB_RE, lambda route: route.abort())
    P3("Watch.open('wv2')"); p3.wait_for_timeout(8900); st = P3(NET)
    check('영상 칸의 주소가 아예 안 열려도(인터넷 끊김 · 막힘) 같은 까닭 글', st == ['영상을 불러오지 못했어요. 인터넷을 확인해 주세요.', ['다시 시도', '유튜브에서 열기'], True, 0, '영상을 틀 수 없어요'], st)
    c3.unroute(EMB_RE); p3.click('#vw .vw-err [data-yt]'); p3.wait_for_timeout(200)
    check('그때 ‘유튜브에서 열기’ → 새 탭', P3("window.__opened.slice()") == [f'https://www.youtube.com/watch?v={YT2}'], P3("window.__opened.slice()"))
    c3.close()

    # ---------- ⑩ 폰 ----------
    c2 = b.new_context(viewport={'width': 390, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=AND_UA); install_routes(c2); c2.add_init_script(HOOK); p2 = c2.new_page(); e2 = []
    p2.on('pageerror', lambda e: e2.append(str(e))); p2.on('console', lambda mm: e2.append(mm.text) if mm.type == 'error' else None)
    P = p2.evaluate
    p2.goto(URL); p2.wait_for_timeout(1500)
    ZP = P("Canvas.curZone().id"); P(seed_js(ZP)); p2.wait_for_timeout(500)
    p2.tap(f"{WB('wv1')} .vb-th"); p2.wait_for_timeout(350)
    m = P("[...document.querySelectorAll('body > .menu > *')].map(e => e.textContent.trim())"); mr = P(RECT, 'body > .menu')
    check('폰: 썸네일을 누르면 고르는 칸(화면 안)', m == ['비 오는 날 재즈', '보면서 메모앱 안에서', '유튜브에서 보기새 탭'] and mr[0] >= 0 and mr[0] + mr[2] <= 390, [m, mr])
    p2.tap('body > .menu.vw-ask button >> nth=0'); p2.wait_for_timeout(600); ed_up(p2)
    g = P("(() => { const R = s => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }; return { open: Watch.isOpen(), vw: R('#vw'), pl: R('#vw .vw-pl'), grip: getComputedStyle(document.querySelector('#vw .wbl-grip')).display, rz: getComputedStyle(document.querySelector('#vw .wbl-rz')).display, opened: window.__opened.length }; })()")
    check('폰: 보기 창이 화면 위쪽에 폭 가득(끄는 손잡이 · 크기 모서리 없음)', g['open'] and g['vw'][0] == 8 and g['vw'][1] == 8 and g['vw'][2] == 374 and g['vw'][1] + g['vw'][3] <= 760 and g['grip'] == 'none' and g['rz'] == 'none' and g['opened'] == 0, g)
    H.yt_set(p2, t=207); p2.wait_for_timeout(650); p2.tap('#vw .vw-now'); p2.wait_for_timeout(250)
    check('폰: @ 지금 시각 → 메모에', P(MP) == '@0:30 첫 장면\n@2:10 우산\n@3:27 ', P(MP))
    P("document.activeElement && document.activeElement.blur()"); p2.wait_for_timeout(250)
    p2.tap('#vw [data-big]'); p2.wait_for_timeout(350)
    g = P("(() => { const R = s => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }; return { vw: R('#vw'), pl: R('#vw .vw-pl'), side: R('#vw .vw-side'), mbox: R('#vw .vw-mbox') }; })()")
    check('폰: 크게 = 화면 가득(위 영상 · 아래 메모)', g['vw'] == [0, 0, 390, 760] and g['pl'][1] < g['side'][1] and g['pl'][2] == 390 and g['mbox'][3] > 300, g)
    p2.tap('#vw [data-big]'); p2.wait_for_timeout(250); p2.tap('#vw .vw-memo .r.lk >> nth=0'); p2.wait_for_timeout(250)
    check('폰: 작게 → 메모의 ▶ 0:30 = 그 장면으로', P("document.querySelector('#vw').className") == 'wbl float' and ylog()[-2:] == [['seek', YT1, 30], ['play', YT1]], ylog()[-2:])
    p2.tap('#vw [data-close]'); p2.wait_for_timeout(250)
    check('폰: 닫기 · 저장됨', not P("Watch.isOpen()") and P("S.items.wv1.memo") == '@0:30 첫 장면\n@2:10 우산\n@3:27 ', P("S.items.wv1.memo"))
    check('폰 화면 오류 없음', not e2, e2[:3])
    c2.close()
    b.close(); srv.shutdown(); srv.server_close()
print('ALL PASS' if ok else 'SOME FAIL')
sys.exit(0 if ok else 1)
