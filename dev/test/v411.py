# v4.11 시험 — 메모에 서식(작가 12/11 14:04 ‘영상 안에 메모하는 게 불편 — 좀 더 문서에 가깝게 · 쓰기 쉽게 · 당연히 서식 등이 가능해야 · 크게 보기 등도 잘 작성할 수 있어야’ · memo.js · watch.js)
#   ① 보기 창의 메모 = 작가 편집기 + 서식 줄(도구 열셋 · 처음 폭에 한 줄) · 글 메모는 그대로 읽힘(@0:30 = ▶ 링크) · 열기만 해서는 아무것도 쓰지 않음 · 빈 메모의 안내 글
#   ② 서식 → 본문(bodies) + mat + memo(글로 옮긴 것): 굵게(단추 · Ctrl+B) · 블록 종류 · 목록 · 글자색 · 형광 · 링크 · 서식 지우기 → 서식이 다 없어지면 글만(mat 지움 · 본문은 정리 표에)
#   ③ 작은 창(블록 종류 · 글자색) · 대화상자(링크)는 보기 창 위 · 꾸밈 막대는 띄우지 않음 · / 메뉴는 화면 맨 위 층
#   ④ @ 지금 시각 = 시각 링크: 맨 끝 새 줄 · 커서 자리(앞뒤 한 칸) · 고른 글자는 지우지 않음 · 누르면 그 장면(쓰는 중이 아니면 커서를 두지 않음) · 우클릭 메뉴 · 다른 영상의 시각 링크는 전처럼 메뉴
#   ⑤ 판 · 타래의 메모 칸: 서식 있는 메모는 서식 그대로 읽기만 → 누르면 보기 창(틀지 않음 · 메모 끝에 커서) · 시각 링크는 시각 표처럼 · 서식 없는 메모는 전처럼 그 자리에서
#   ⑥ 다른 곳의 고침: 다른 기기의 서식 메모 · 옛 판이 글만 고침(글이 이김) · 여기서 고치는 중이면 그대로 · 본문을 못 읽으면 읽기만(조금 뒤 다시) · 편집기를 못 불러오면 전처럼 글만
#   ⑦ 닫기 · 바꾸기 · 지우기(휴지통 · 되살리기) · 복사 · 타래 복사 · 백업 내보내기 · 가져오기 · 새로고침
#   ⑧ 창 모양: 큰 창(메모 칸 480~560 · 키 640 이상 · 글자 15px) · 옛 메모 칸 높이 기억(mh)은 쓰지 않음 · Esc의 차례 · 자판 · 붙여넣기가 판으로 새지 않음 · 폰
#   ⑪ (v4.11.1) 시각 단추의 가장자리: 단추 바로 뒤 · 줄 맨 앞 단추 앞에서 치는 글은 단추 밖(Shift · 한글 조합도) · 지나가기만 하면 남는 것 없음 · 끝 숫자를 고치면 그 시각으로 · 쓰다 만 것은 글로 · 링크 속의 ‘@ 지금 시각’은 그 링크 밖에
#   ⑫ (v4.11.3) 글자로 친 @시각: 뒤에 띄어쓰기 · 문장부호 · Enter면 바로 단추(작은 창 · 큰 창) · 치는 중 · 길이보다 뒤(알림) · 꾸민 글 안 · 한글 조합 · 키 229는 그대로(나올 때 단추)
import os, sys, json, re
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL, install_routes
import harness as H
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False

AND_UA = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
YT1, YT2, YT3 = 'dQw4w9WgXcQ', 'kJQP7kiw5Fk', 'aBcDeFgHiJk'
L1 = lambda t: f'https://www.youtube.com/watch?v={YT1}&t={t}s'
HOOK = """window.__opened = []; window.open = function (u) { window.__opened.push(u); return null; };
// 창의 메모 i번째 블록의 글자 a~b를 고름(b가 없으면 끝까지 · a도 없으면 통째 · a === b면 커서)
window.__vsel = (i, a, b) => {
  const bts = document.querySelectorAll('#vw .vw-ed .blk > .bt'); const bt = bts[i < 0 ? bts.length + i : i]; if (!bt) return false;
  const tw = document.createTreeWalker(bt, NodeFilter.SHOW_TEXT); const nodes = []; let n; while ((n = tw.nextNode())) nodes.push(n);
  const total = nodes.reduce((k, x) => k + x.data.length, 0); if (a == null) a = 0; if (b == null) b = total;
  const at = off => { let k = off; for (const x of nodes) { if (k <= x.data.length) return [x, k]; k -= x.data.length; } const l = nodes[nodes.length - 1]; return l ? [l, l.data.length] : [bt, 0]; };
  const r = document.createRange(); const p1 = at(a), p2 = at(b); r.setStart(p1[0], p1[1]); r.setEnd(p2[0], p2[1]);
  bt.focus({ preventScroll: true }); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true;
};"""
WB = lambda i: f'#st-inner .wbw[data-wb="{i}"]'
RECT = "(s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }"
MP = "(() => { const ed = Watch.memoEd, w = S.items[Watch.id]; return ed && w ? Memo.toPlain(ed.blocks, w.vid) : document.querySelector('#vw .vw-memo').textContent; })()"
EDUP = "() => typeof Watch !== 'undefined' && Watch.isOpen() && !!Watch.memoEd && !!document.querySelector('#vw .vw-ed .blk')"
INM = "(() => { const a = document.activeElement; return !!(a && a !== document.body && a.closest && a.closest('#vw .vw-memo')); })()"
TOP = "(s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.left + Math.min(r.width / 2, 30), r.top + Math.min(r.height / 2, 14)); return [+getComputedStyle(e).zIndex || getComputedStyle(e).zIndex, !!t && e.contains(t)]; }"

def seed_js(Z):
    v = lambda i, x, y, vid, t, z, memo='', dur='3:33', h=300: f"put('items', '{i}', {{ id: '{i}', kind: 'video', zone: '{Z}', x: {x}, y: {y}, w: 300, h: {h}, z: {z}, hidden: false, vid: '{vid}', kind2: 'video', url: 'https://www.youtube.com/watch?v={vid}', title: '{t}', tguess: false, channel: '채널 가', dur: '{dur}', thumb: null, memo: {json.dumps(memo, ensure_ascii=False)}, createdAt: Date.now() - 9000 }});"
    return "tx(null, put => {" + v('wv1', 24, 40, YT1, '비 오는 날 재즈', 1, '@0:30 첫 장면\n둘째 줄 우산') + v('wv2', 344, 40, YT2, '집중할 때 듣는 피아노', 2, '', '4:42') + v('wv3', 664, 40, YT3, '세 번째 영상', 3, '글만 있는 메모', '0:45') + f"""
      put('items', 'wtr', {{ id: 'wtr', kind: 'tarae', zone: '{Z}', x: 24, y: 380, w: 300, h: 256, z: 5, hidden: false, name: '고백 장면 모음', createdAt: Date.now() - 3000 }});
      put('items', 'pg1', {{ id: 'pg1', kind: 'video', tarae: 'wtr', o: 1, vid: 'pl000000001', kind2: 'video', url: 'https://www.youtube.com/watch?v=pl000000001', title: '장 하나', dur: '10:01', memo: '@1:00 장 메모', createdAt: Date.now() - 2900 }});
      put('items', 'pg2', {{ id: 'pg2', kind: 'video', tarae: 'wtr', prev: 'pg1', o: 2, vid: 'pl000000002', kind2: 'video', url: 'https://www.youtube.com/watch?v=pl000000002', title: '장 둘', dur: '1:02:03', memo: '', createdAt: Date.now() - 2800 }});
    }}, {{ quiet: true, raw: true }}); Undo.stack.length = 0; Undo.redo.length = 0; Layers.open(false); Box.open(false); App.render();"""

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=900, scale=1)
    ctx.add_init_script(HOOK)
    W = page.evaluate; page.set_default_timeout(8000)
    opened = lambda: W("window.__opened.slice()")
    ylog = lambda: [list(x) for x in H.YT['log']]
    menu = lambda: W("[...document.querySelectorAll('body > .menu > *')].map(e => e.textContent.trim())")
    rect = lambda s: W(RECT, s)
    plain = lambda: W(MP)
    blocks = lambda: W("Watch.memoEd.blocks.map(b => [b.type, b.runs])")
    runs = lambda i: W(f"(() => {{ const b = Watch.memoEd.blocks; return b[{i} < 0 ? b.length + ({i}) : {i}].runs; }})()")
    types = lambda: W("Watch.memoEd.blocks.map(b => b.type)")
    links = lambda s='#vw .vw-memo': W(f"[...document.querySelectorAll('{s} .r.lk')].map(e => e.textContent)")
    chips = lambda s: W(f"[...document.querySelectorAll('{s} .vb-ts')].map(e => e.textContent)")
    it = lambda i: W(f"S.items['{i}'] || null")
    body = lambda i: W(f"Store.getBody('{i}')")
    is_open = lambda: W("typeof Watch !== 'undefined' && Watch.isOpen()")
    toast = lambda: W("[...document.querySelectorAll('.toast')].map(e => e.textContent.trim()).pop() || ''")
    def ed_up(p=None):
        try: (p or page).wait_for_function(EDUP, timeout=5000)
        except Exception: pass
        (p or page).wait_for_timeout(120)
    def wopen(i): W(f"Watch.open('{i}')"); page.wait_for_timeout(450); ed_up()
    def vsel(i, a=None, b=None): r = W("([i, a, b]) => window.__vsel(i, a, b)", [i, a, b]); page.wait_for_timeout(260); return r
    def tool(k): page.click(f'#vw .vw-bar [data-tool="{k}"]'); page.wait_for_timeout(220)
    def set_t(t): H.yt_set(page, t=t); page.wait_for_timeout(650)
    saved = lambda: page.wait_for_timeout(1000)   # 편집기는 멈춘 뒤 0.7초에 저장
    page.goto(URL); page.wait_for_timeout(1500)
    Z = W("Canvas.curZone().id")
    W(seed_js(Z)); page.wait_for_timeout(500)
    check('씨앗 — 영상 위젯 셋 · 타래(영상 장 둘) · 판 표시 v4.1x · memo.js', sorted(W("Object.values(S.items).filter(i => i.zone).map(i => i.id)")) == ['wtr', 'wv1', 'wv2', 'wv3'] and W("document.body.innerText.includes(VERSION) && (() => { const m = /^v(\\d+)\\.(\\d+)/.exec(VERSION); return !!m && (+m[1] > 4 || (+m[1] === 4 && +m[2] >= 10)); })()") and W("typeof Memo === 'object' && typeof Memo.put") == 'function', W("Object.keys(S.items)"))

    # ---------- ① 편집기 + 서식 줄 ----------
    gets0 = W("window.__fbGets || 0")
    wopen('wv1')
    tools = W("[...document.querySelectorAll('#vw .vw-bar [data-tool]')].map(b => b.dataset.tool)")
    check('보기 창의 메모 = 작가 편집기 · 그 위에 서식 줄(도구 열셋: 블록 종류 · 굵게 · 기울임 · 밑줄 · 취소선 · 글자색 · 형광 · 목록 · 번호 · 체크 · 인용 · 링크 · 서식 지우기)', W("!!Watch.memoEd && document.querySelector('#vw .vw-ed').classList.contains('edoc')") and tools == ['type', 'b', 'i', 'u', 's', 'color', 'hl', 'bullet', 'number', 'check', 'quote', 'link', 'clear'] and W("document.querySelector('#vw .vw-bar').hidden") is False, tools)
    tt = W("[...document.querySelectorAll('#vw .vw-bar [data-tool]')].map(b => b.title).slice(0, 5).concat([document.querySelector('#vw .vw-bar .tyn').textContent, document.querySelector('#vw .vw-bar .wr-bar').getAttribute('role'), document.querySelectorAll('#vw .vw-bar .wr-sep').length])")
    check('단추 설명 · 단축키(작가 앱 도구바와 같은 글) · 블록 종류 이름 · 구분선 셋', tt == ['블록 종류', '굵게 (Ctrl+B)', '기울임 (Ctrl+I)', '밑줄 (Ctrl+U)', '취소선 (Ctrl+Shift+X)', '글', 'toolbar', 3], tt)
    g = W("(() => { const R = s => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }; const t = document.querySelector('#vw .wr-tools'); return { vw: R('#vw'), mbox: R('#vw .vw-mbox'), bar: R('#vw .vw-bar'), memo: R('#vw .vw-memo'), fit: [t.clientWidth, t.scrollWidth, t.className], fs: getComputedStyle(document.querySelector('#vw .vw-ed')).fontSize }; })()")
    check('작은 창: 폭 480 · 메모 상자 208(서식 줄 38 + 글 칸) · 서식 줄이 메모 상자 머리에 · 도구가 한 줄에 다 보임(넘침 없음) · 글자 13.5px', g['vw'][2] == 480 and g['mbox'][3] == 208 and g['bar'][3] == 38 and g['bar'][1] < g['memo'][1] and g['bar'][1] >= g['mbox'][1] and g['fit'][1] <= g['fit'][0] and 'ov' not in g['fit'][2] and g['fs'] == '13.5px', g)
    bl = blocks()
    check('글 메모는 줄마다 문단으로 · @0:30은 그 영상의 시각 링크(▶ 0:30)로 읽힘', bl == [['p', [{'t': '0:30', 'link': L1(30)}, {'t': ' 첫 장면'}]], ['p', [{'t': '둘째 줄 우산'}]]] and links() == ['0:30'] and plain() == '@0:30 첫 장면\n둘째 줄 우산', bl)
    lk = W("(() => { const e = document.querySelector('#vw .vw-ed .r.lk'); const cs = getComputedStyle(e, '::before'); return [cs.content.length > 2, getComputedStyle(e).color === getComputedStyle(document.querySelector('#vw .vw-now')).color]; })()")
    check('시각 링크 모양: ▶ + 테라코타(문서 속 시각 링크와 같은 결)', lk == [True, True], lk)
    page.wait_for_timeout(900)
    gets = W("window.__fbGets || 0") - gets0
    st = [it('wv1').get('memo'), it('wv1').get('mat'), body('wv1'), gets, W("Object.keys(S.gone || {}).length")]
    check('열기만 해서는 아무것도 쓰지 않음(memo 그대로 · mat 없음 · 본문 칸 없음 · 본문을 읽으러 가지도 않음)', st == ['@0:30 첫 장면\n둘째 줄 우산', None, None, 0, 0], st)
    check('‘@ 지금 시각’ 줄 오른쪽 끝에 저장 상태(‘저장됨’)', W("document.querySelector('#vw .vw-save').textContent") == '저장됨' and W("document.querySelector('#vw .vw-save').dataset.st") == 'ok', W("document.querySelector('#vw .vw-save').textContent"))
    wopen('wv2')
    ph = W("(() => { const m = document.querySelector('#vw .vw-memo'), h = m.querySelector('.vw-ed'); return [m.classList.contains('vw-none'), getComputedStyle(h, '::before').content]; })()")
    check('빈 메모 → 칸에 안내 글(‘보면서 메모 — ‘@ 지금 시각’을 누르면 …’)', ph[0] is True and '보면서 메모' in ph[1] and plain() == '', ph)
    page.click('#vw .vw-memo', position={'x': 200, 'y': 120}); page.wait_for_timeout(200)
    check('글 칸 아래 빈 곳을 눌러도 첫 줄에 커서', W(INM) and W("document.activeElement.classList.contains('bt')"))
    page.keyboard.type('첫 줄'); page.keyboard.press('Enter'); page.keyboard.type('둘째 줄'); page.wait_for_timeout(250)
    busy = W("[document.querySelector('#vw .vw-save').textContent, document.querySelector('#vw .vw-save').dataset.st, document.querySelector('#vw .vw-memo').classList.contains('vw-none')]")
    saved()
    st = [it('wv2').get('memo'), it('wv2').get('mat'), body('wv2'), W("document.querySelector('#vw .vw-save').textContent"), W(f"document.querySelector('{WB('wv2')} .vb-memo').textContent")]
    check('쓰면: 안내 글이 사라지고 ‘고치는 중’ → 멈추면 저장(‘저장됨’) — 서식이 없으니 글만(mat · 본문 없음) · Enter = 새 줄 · 판의 메모 칸에도 바로', busy == ['고치는 중', 'busy', False] and st == ['첫 줄\n둘째 줄', None, None, '저장됨', '첫 줄\n둘째 줄'], [busy, st])

    # ---------- ② 서식 → 본문 + mat ----------
    wopen('wv1')
    vsel(1, 0, 2)
    ts = W("Watch.memoEd.toolState()")
    tool('b'); saved()
    w1 = it('wv1'); b1 = body('wv1')
    check('글자를 고르고 ‘굵게’ → 그 글자만 굵게', runs(1) == [{'b': True, 't': '둘째'}, {'t': ' 줄 우산'}] and ts['text'] is True, [runs(1), ts])
    check('서식이 생기면: 본문 칸(bodies — 문서 · 글 위젯과 같은 칸)에 그 위젯 id로 + 위젯에 mat(본문의 때) · memo는 글로 옮긴 것 그대로', isinstance(w1.get('mat'), (int, float)) and w1['mat'] > 0 and b1 and b1['at'] == w1['mat'] and [x['type'] for x in b1['blocks']] == ['p', 'p'] and b1['blocks'][1]['runs'][0] == {'b': True, 't': '둘째'} and w1['memo'] == '@0:30 첫 장면\n둘째 줄 우산', [w1.get('mat'), b1 and b1.get('at'), w1.get('memo')])
    on = W("(() => { const b = document.querySelector('#vw .vw-bar [data-tool=\"b\"]'), i = document.querySelector('#vw .vw-bar [data-tool=\"i\"]'); return [b.classList.contains('on'), b.getAttribute('aria-pressed'), i.classList.contains('on')]; })()")
    vsel(1, 3, 5); off = W("document.querySelector('#vw .vw-bar [data-tool=\"b\"]').classList.contains('on')")
    check('서식 줄의 ‘굵게’가 켜짐(고른 글자가 굵을 때만)', on == [True, 'true', False] and off is False, [on, off])
    vsel(0, 5, 7); page.keyboard.press('Control+i'); page.wait_for_timeout(250)
    check('자판으로도(Ctrl+I = 기울임 — 편집기 것 그대로)', runs(0) == [{'t': '0:30', 'link': L1(30)}, {'t': ' '}, {'i': True, 't': '첫 '}, {'t': '장면'}] or runs(0)[2] == {'i': True, 't': '첫 '}, runs(0))
    vsel(1, 1, 1); tool('type')
    pp = W(TOP, 'body > .bpop'); pt = W("[...document.querySelectorAll('body > .bpop .pi[data-t]')].map(x => x.dataset.t)")
    check('‘블록 종류 ▾’ → 작은 창이 보기 창 위에(가려지지 않음) · 종류 목록', pp and pp[0] == 78 and pp[1] is True and pt[:4] == ['p', 'h1', 'h2', 'h3'] and 'bullet' in pt and 'quote' in pt, [pp, pt])
    page.click('body > .bpop .pi[data-t="h2"]'); page.wait_for_timeout(300)
    check('→ 제목 2 · 서식 줄의 이름도 ‘제목 2’', types() == ['p', 'h2'] and W("document.querySelector('#vw .vw-bar .tyn').textContent") == '제목 2', types())
    vsel(0, 1, 1); tool('bullet')
    on = W("[document.querySelector('#vw .vw-bar [data-tool=\"bullet\"]').classList.contains('on'), document.querySelector('#vw .vw-bar .tyn').textContent]")
    check('‘목록’ 단추 → 그 줄이 불릿 목록 · 단추 켜짐', types() == ['bullet', 'h2'] and on[0] is True, [types(), on])
    tool('check'); t1 = types(); tool('quote'); t2 = types(); tool('number'); t3 = types()
    check('체크 · 인용 · 번호도', [t1[0], t2[0], t3[0]] == ['check', 'quote', 'number'], [t1, t2, t3])
    vsel(1, 3, 5); tool('color')
    pp = W(TOP, 'body > .bpop'); bub = W("(() => { const x = document.querySelector('#vw .vw-ed > .bubble'); return x ? getComputedStyle(x).display : '없음'; })()")
    check('‘글자색’ → 작은 창이 보기 창 위 · 고른 글자 위의 꾸밈 막대는 띄우지 않음(서식 줄이 그 일)', pp and pp[0] == 78 and pp[1] is True and bub in ('none', '없음'), [pp, bub])
    page.click('body > .bpop .swb[data-v="n-red"]'); page.wait_for_timeout(300)
    vsel(1, 6, 8); tool('hl'); page.click('body > .bpop .swb >> nth=1'); page.wait_for_timeout(300)
    r1 = runs(1)
    check('→ 글자색 · 형광', [x.get('c') for x in r1 if x.get('c')] == ['n-red'] and len([x for x in r1 if x.get('h')]) == 1, r1)
    vsel(1, 3, 5); page.wait_for_timeout(150)
    tc = W("getComputedStyle(document.querySelector('#vw .vw-bar [data-tool=\"color\"] .tgl')).getPropertyValue('--tc').trim()")
    check('서식 줄의 ‘글자색’ 밑줄이 고른 글자의 색으로', tc != '', tc)
    tool('link')
    dz = W(TOP, '.backdrop:not([hidden])'); dt = W("(() => { const d = document.querySelector('.backdrop:not([hidden]) .dlg'); return d ? d.textContent.slice(0, 12) : ''; })()")
    check('‘링크’ → 주소 창이 보기 창 위에(가려지지 않음)', dz and dz[0] == 76 and '링크 주소' in dt and W("(() => { const d = document.querySelector('.backdrop:not([hidden]) .dlg'), r = d.getBoundingClientRect(); return d.contains(document.elementFromPoint(r.left + r.width / 2, r.top + 16)); })()"), [dz, dt])
    page.fill('.backdrop:not([hidden]) .dlg input', 'https://example.com/a'); page.keyboard.press('Enter'); page.wait_for_timeout(400)
    r1 = runs(1); saved(); w1 = it('wv1')
    check('→ 그 글자에 링크(서식) · 창은 열린 채 · memo(글로 옮긴 것)는 글자만', any(x.get('link') == 'https://example.com/a' for x in r1) and is_open() and w1['memo'] == '@0:30 첫 장면\n둘째 줄 우산' and w1.get('mat'), [r1, w1.get('memo')])
    # / 메뉴 — 화면 맨 위 층
    W("Watch.memoEd.focusEnd()"); page.keyboard.press('Enter'); page.wait_for_timeout(150); page.keyboard.type('/'); page.wait_for_timeout(400)
    sl = W("(() => { const m = document.querySelector('.slash'); if (!m) return null; const r = m.getBoundingClientRect(), v = document.querySelector('#vw .vw-memo').getBoundingClientRect(); return [m.parentElement === document.body, m.classList.contains('vb-lift'), +getComputedStyle(m).zIndex, r.height > 100, m.contains(document.elementFromPoint(r.left + 20, r.top + 20)), r.bottom <= innerHeight]; })()")
    check('/ 메뉴는 메모 칸에 잘리지 않게 화면 맨 위 층으로(화면 안)', sl == [True, True, 96, True, True, True], sl)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    e1 = [W("!!document.querySelector('.slash')"), W(INM)]
    page.keyboard.press('Backspace'); page.keyboard.press('Backspace'); page.wait_for_timeout(200)
    check('그때 Esc는 / 메뉴만 닫음(메모는 쓰는 중 그대로)', e1 == [False, True], e1)
    # 서식 지우기 → 글만
    saved(); m0 = it('wv1')['mat']
    for i in (0, 1):
        vsel(i); tool('clear'); page.click('body > .bpop .pi[data-cl="all"]'); page.wait_for_timeout(300)
    saved(); w1 = it('wv1'); gone = W("S.gone && S.gone.wv1 || null")
    check('서식을 다 지우면(서식 지우기 › 바탕글로) 글만 남음 — mat 지움 · 본문은 정리 표에(하루 뒤 지움)', types() == ['p', 'p'] and w1.get('mat') is None and 'mat' not in w1 and gone and gone.get('ref') == 'd:wv1' and W("document.querySelector('#vw .vw-bar .tyn').textContent") == '글', [types(), w1.get('mat'), gone, w1.get('memo')])
    check('서식 지우기는 링크도 지움(편집기 것 그대로) — 시각 링크였던 글자는 글로 남음', w1['memo'] == '0:30 첫 장면\n둘째 줄 우산' and links() == [], [w1['memo'], links()])
    cm = W(f"(() => {{ const m = document.querySelector('{WB('wv1')} .vb-memo'); return [m.getAttribute('contenteditable'), m.classList.contains('vb-rich'), m.textContent]; }})()")
    check('판의 메모 칸도 전처럼 쓰는 칸으로 돌아옴', cm == ['plaintext-only', False, '0:30 첫 장면\n둘째 줄 우산'], cm)
    vsel(1, 0, 2); page.keyboard.press('Control+b'); saved(); w1 = it('wv1')
    check('다시 서식(Ctrl+B) → mat · 본문 다시 · 정리 표에서 빠짐', (w1.get('mat') or 0) > m0 and body('wv1')['at'] == w1['mat'] and W("!(S.gone && S.gone.wv1)"), [m0, w1.get('mat'), W("S.gone")])

    # ---------- ④ @ 지금 시각 = 시각 링크 ----------
    W("document.activeElement && document.activeElement.blur(); getSelection().removeAllRanges()"); page.wait_for_timeout(150)
    set_t(207); page.click('#vw .vw-now'); page.wait_for_timeout(300)
    st = [runs(-1), W(INM), len(blocks())]
    check('쓰는 중이 아닐 때 → 맨 끝 새 줄에 시각 링크(▶ 3:27) + 한 칸 · 바로 이어 쓰게 커서', st == [[{'link': L1(207), 't': '3:27'}, {'t': ' '}], True, 3], st)
    page.keyboard.type('비 냄새'); page.wait_for_timeout(200)
    check('이어 쓴 글은 링크 밖에', runs(-1) == [{'link': L1(207), 't': '3:27'}, {'t': ' 비 냄새'}], runs(-1))
    vsel(0, 8, 8); set_t(65); page.click('#vw .vw-now'); page.wait_for_timeout(300); page.keyboard.type('끼움'); page.wait_for_timeout(250)
    check('쓰는 중이면 커서 자리에(앞 글자와 한 칸 띄우고 · 뒤에도 한 칸)', plain().split('\n')[0] == '0:30 첫 장 @1:05 끼움면', plain())
    vsel(1, 0, 2); set_t(10); page.click('#vw .vw-now'); page.wait_for_timeout(300)
    check('글자를 고른 채 누르면 그 글자는 지우지 않고 그 뒤에', plain().split('\n')[1] == '둘째 @0:10  줄 우산' and runs(1)[0].get('b') is True and runs(1)[0]['t'].startswith('둘째'), [plain(), runs(1)])
    saved(); w1 = it('wv1')
    check('저장: memo에는 시각 링크가 @시각으로(판의 시각 표 · 찾기 · 옛 판이 읽는 글) · 서식은 본문에', w1['memo'] == '0:30 첫 장 @1:05 끼움면\n둘째 @0:10  줄 우산\n@3:27 비 냄새' and w1.get('mat') and len(body('wv1')['blocks']) == 3, w1['memo'])
    W("document.activeElement && document.activeElement.blur(); getSelection().removeAllRanges(); window.__opened.length = 0"); page.wait_for_timeout(150); n0 = len(ylog())
    page.click('#vw .vw-ed .r.lk >> nth=2'); page.wait_for_timeout(300)
    check('시각 링크(▶ 3:27)를 누르면 창이 그 장면으로 · 쓰는 중이 아니면 커서를 두지 않음 · 메뉴 · 새 탭 없음', ylog()[n0:] == [['seek', YT1, 207], ['play', YT1]] and W(INM) is False and menu() == [] and opened() == [], [ylog()[n0:], W(INM), menu()])
    vsel(2, 6, 6); n0 = len(ylog()); page.click('#vw .vw-ed .r.lk >> nth=0'); page.wait_for_timeout(300)
    check('쓰는 중에 눌러도 그 장면으로(메모는 쓰는 중 그대로)', ylog()[n0:] == [['seek', YT1, 65], ['play', YT1]] and W(INM) is True, [ylog()[n0:], W(INM)])
    page.click('#vw .vw-ed .r.lk >> nth=0', button='right'); page.wait_for_timeout(300); m = menu()
    check('우클릭 → 메뉴(…부터 보기 — 유튜브 · 영상함에서 그 영상 보기 · 시각 바꾸기 · 링크 지우기)', m == ['비 오는 날 재즈 · 1:05', '1:05부터 보기 — 유튜브', '영상함에서 그 영상 보기', '시각 바꾸기', '링크 지우기'], m)
    page.click('body > .menu button >> nth=2'); page.wait_for_timeout(500)
    dz = W(TOP, '.backdrop:not([hidden])'); dd = W("(() => { const d = document.querySelector('.backdrop:not([hidden]) .dlg'); return d ? [d.classList.contains('vb-vt'), !!d.querySelector('#vt-m'), d.querySelector('.vb-vttx').hidden] : null; })()")
    check('‘시각 바꾸기’ → 시각 고르는 창이 보기 창 위에 · 글자가 시각뿐인 링크라 ‘넣을 글’ 칸은 없음', dz and dz[0] == 76 and dd == [True, True, True], [dz, dd])
    page.fill('#vt-m', '2'); page.fill('#vt-s', '00'); page.wait_for_timeout(150); page.click('.backdrop:not([hidden]) .dlg button.primary'); page.wait_for_timeout(500)
    check('→ 그 링크의 시각이 바뀜 — 글자도 그 시각으로(▶ 2:00)', links()[0] == '2:00' and any(r.get('link') == L1(120) and r.get('t') == '2:00' for r in runs(0)) and plain().split('\n')[0] == '0:30 첫 장 @2:00 끼움면', [links(), runs(0)])
    page.click('#vw .vw-ed .r.lk >> nth=1', button='right'); page.wait_for_timeout(300); page.click('body > .menu button >> nth=3'); page.wait_for_timeout(400)
    check('‘링크 지우기’ → 글자만 남음', plain().split('\n')[1] == '둘째 0:10  줄 우산' and not any(r.get('link') for r in runs(1)), [plain(), runs(1)])
    # 다른 영상의 시각 링크 — 전처럼 메뉴
    W("Watch.memoEd.focusEnd()"); page.keyboard.press('Enter'); page.wait_for_timeout(150)
    W(f"VTime.put(VTime.caret(), 'https://www.youtube.com/watch?v={YT2}&t=40s', '피아노 · 0:40')"); page.wait_for_timeout(300)
    W("document.activeElement && document.activeElement.blur(); getSelection().removeAllRanges()"); n0 = len(ylog())
    page.click('#vw .vw-ed .r.lk >> nth=-1'); page.wait_for_timeout(300); m = menu()
    check('다른 영상의 시각 링크는 문서에서처럼 메뉴(그 장면으로 가지 않음)', len(m) >= 3 and '0:40부터 보기 — 유튜브' in m and ylog()[n0:] == [], [m, ylog()[n0:]])
    page.keyboard.press('Escape'); page.wait_for_timeout(250)
    check('메모에 커서가 있어도 그때의 Esc는 메뉴만 닫음(메모는 쓰는 중 그대로)', menu() == [] and W(INM) is True, [menu(), W(INM)])
    saved()
    check('그 줄은 memo에 글자 그대로(다른 영상의 링크는 @로 바꾸지 않음)', it('wv1')['memo'].split('\n')[-1] == '피아노 · 0:40', it('wv1')['memo'])
    W("Watch.memoEd.focusEnd()"); page.wait_for_timeout(150)
    page.keyboard.press('Control+Shift+K'); page.wait_for_timeout(600)
    dd = W("(() => { const d = document.querySelector('.backdrop:not([hidden]) .dlg.vb-vt'); return d ? [!d.querySelector('.vb-vt2').hidden, d.querySelector('.vb-vtinfo b').textContent] : null; })()")
    check('메모에서 Ctrl+Shift+K(영상 시각 넣기) → 보고 있는 그 영상이 먼저 골라져 있음', dd == [True, '비 오는 날 재즈'], dd)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('→ Esc는 그 창만 닫음(보기 창은 그대로)', is_open() and W("document.querySelectorAll('.backdrop:not([hidden])').length") == 0)
    # 글자로 친 @시각(v4.6.2의 버릇 그대로)
    W("Watch.memoEd.focusEnd()"); page.keyboard.press('Enter'); page.wait_for_timeout(150)
    page.keyboard.type('@'); page.wait_for_timeout(250)
    at1 = W("[!!document.querySelector('.slash'), document.activeElement.classList.contains('bt')]")
    page.keyboard.type('1:20 직접 쓴 시각 @9:59'); page.wait_for_timeout(250)
    rb = runs(-1)
    check('메모에서 @를 쳐도 ‘문서 링크’ 찾기는 뜨지 않음(@는 시각을 쓰는 글자) · @1:20 뒤 띄어쓰기에 바로 단추(v4.11.3) · 치는 중인 끝의 @9:59는 글자 그대로', at1 == [False, True] and rb == [{'t': '1:20', 'link': L1(80)}, {'t': ' 직접 쓴 시각 @9:59'}], [at1, rb])
    vsel(-1, 5, 7); tool('link'); page.wait_for_timeout(200)
    mid = runs(-1)
    page.fill('.backdrop:not([hidden]) .dlg input', 'https://example.com/b'); page.keyboard.press('Enter'); page.wait_for_timeout(400)
    ra = runs(-1)
    check('링크 주소 창으로 간 것은 ‘메모에서 나온 것’이 아님 — 끝의 @9:59는 아직 글자 · 고른 글자에 링크가 제대로 걸림', mid == [{'t': '1:20', 'link': L1(80)}, {'t': ' 직접 쓴 시각 @9:59'}] and ra == [{'t': '1:20', 'link': L1(80)}, {'t': ' '}, {'link': 'https://example.com/b', 't': '직접'}, {'t': ' 쓴 시각 @9:59'}], [mid, ra])
    page.click('#vw .wbl-h b'); page.wait_for_timeout(600)
    ra = runs(-1)
    check('메모에서 나와도(창 머리를 누름) ▶ 1:20 그대로 · 영상 길이(3:33)보다 뒤인 @9:59는 글자 그대로 · 바로 저장', ra == [{'t': '1:20', 'link': L1(80)}, {'t': ' '}, {'link': 'https://example.com/b', 't': '직접'}, {'t': ' 쓴 시각 @9:59'}] and it('wv1')['memo'].split('\n')[-1] == '@1:20 직접 쓴 시각 @9:59' and W(INM) is False, [ra, it('wv1')['memo']])
    W("Watch.memoEd.focusEnd()"); page.keyboard.type(' @0:15'); page.click('#vw [data-close]'); page.wait_for_timeout(400)
    lb = body('wv1')['blocks'][-1]['runs']
    check('@시각을 치고 바로 창을 닫아도 링크로 저장', lb[-1] == {'t': '0:15', 'link': L1(15)} and it('wv1')['memo'].endswith('@9:59 @0:15'), lb)
    wopen('wv1')

    # ---------- ⑤ 판 · 타래의 메모 칸 ----------
    W("Watch.close()"); page.wait_for_timeout(300)
    RB = [{'id': 'a1', 'type': 'h2', 'runs': [{'t': '장면 정리'}]}, {'id': 'a2', 'type': 'p', 'runs': [{'t': '0:30', 'link': L1(30)}, {'t': ' 첫 장면 '}, {'t': '굵게', 'b': True}]}, {'id': 'a3', 'type': 'bullet', 'runs': [{'t': '목록 하나'}]}, {'id': 'a4', 'type': 'bullet', 'runs': [{'t': '목록 둘'}]}, {'id': 'a5', 'type': 'p', 'runs': [{'t': '마지막 줄'}]}]
    RT = '장면 정리\n@0:30 첫 장면 굵게\n목록 하나\n목록 둘\n마지막 줄'
    r = W("(bl) => Memo.put('wv1', bl, 20)", RB); page.wait_for_timeout(700)
    w1 = it('wv1')
    check('씨앗: 서식 메모(제목 · 시각 링크 · 굵게 · 목록) — memo에는 글로 옮긴 것', r['fancy'] is True and w1['memo'] == RT and w1['mat'] == r['mat'] and W("Memo.rich(S.items.wv1) && !Memo.rich(S.items.wv3)"), [r, w1['memo']])
    cm = W(f"(() => {{ const m = document.querySelector('{WB('wv1')} .vb-memo'); const cs = getComputedStyle(m); return {{ cls: m.className.split(' ').sort().join(' '), ce: m.getAttribute('contenteditable'), title: m.title, mid: m.dataset.mid, blk: [...m.querySelectorAll('.blk')].map(d => d.className.replace('blk ', '').split(' ')[0]), bold: !!m.querySelector('.r[data-m*=\\'\"b\\\":true\\']'), lk: [...m.querySelectorAll('.r.lk')].map(e => e.textContent), fits: m.clientHeight <= parseFloat(cs.maxHeight) + 1, over: m.scrollHeight > m.clientHeight + 2, ro: [...m.querySelectorAll('.bt')].every(x => x.getAttribute('contenteditable') === 'false'), bh: m.querySelectorAll('.bh').length, cur: cs.cursor }}; }})()")
    check('판의 메모 칸: 서식 그대로(제목 · 문단 · 목록 · 굵게 · ▶ 0:30) · 읽기만(고칠 수 없음 · 손잡이 없음) · 덧말 ‘서식 있는 메모 — 누르면 보기 창에서 고쳐요’', cm['cls'] == 'vb-memo vb-more vb-rich' and cm['ce'] == 'false' and cm['title'] == '서식 있는 메모 — 누르면 보기 창에서 고쳐요' and cm['mid'] == 'wv1' and cm['blk'] == ['t-h2', 't-p', 't-bullet', 't-bullet', 't-p'] and cm['lk'] == ['0:30'] and cm['ro'] and cm['bh'] == 0 and cm['cur'] == 'pointer', cm)
    check('칸에 드는 만큼만(넘치면 아래 끝을 옅게)', cm['fits'] and cm['over'], cm)
    c3 = W(f"(() => {{ const m = document.querySelector('{WB('wv3')} .vb-memo'); return [m.getAttribute('contenteditable'), m.classList.contains('vb-rich'), m.textContent]; }})()")
    check('서식 없는 메모는 전처럼 그 자리에서 고치는 글 칸', c3 == ['plaintext-only', False, '글만 있는 메모'], c3)
    page.click(f"{WB('wv3')} .vb-memo"); page.keyboard.type(' 덧붙임'); page.keyboard.press('Escape'); page.wait_for_timeout(400)
    check('→ 쓰면 전처럼 저장(mat 없음)', it('wv3')['memo'] == '글만 있는 메모 덧붙임' and 'mat' not in it('wv3') and not is_open(), it('wv3'))
    W("window.__opened.length = 0"); n0 = len(ylog())
    page.click(f"{WB('wv1')} .vb-memo .blk >> nth=4"); page.wait_for_timeout(500); ed_up(); page.wait_for_timeout(300)
    nw = [x for x in ylog()[n0:] if x[0] == 'new']
    st = W("(() => { const s = getSelection(), bts = document.querySelectorAll('#vw .vw-ed .blk > .bt'); return [Watch.isOpen(), Watch.id, !!(s.anchorNode && bts[bts.length - 1].contains(s.anchorNode)), document.querySelectorAll('body > .menu').length]; })()")
    check('서식 있는 메모를 누르면 보기 창이 그 영상으로 열림 — 고르는 칸 없이 · 영상은 틀지 않고 세워 둠(autoplay 0) · 메모 맨 끝에 커서', st == [True, 'wv1', True, 0] and W(INM) and len(nw) == 1 and nw[0][1] == YT1 and nw[0][3].get('autoplay') == 0 and opened() == [], [st, nw])
    emb = H.YT['embeds'][-1]; key = W("(location.hash.match(/b=([\\w-]+)/) || [])[1] || ''")
    check('그때의 영상 칸 주소도 영상 id · 틀기 설정 · 사이트 이름까지만(영상함 열쇠 없음)', emb.startswith(f'https://www.youtube.com/embed/{YT1}?enablejsapi=1&origin=') and emb.endswith('&autoplay=0&playsinline=1&rel=0') and len(key) > 8 and key not in emb and '#' not in emb, emb)
    check('창의 메모도 같은 서식', types() == ['h2', 'p', 'bullet', 'bullet', 'p'] and plain() == RT and runs(1)[2] == {'t': '굵게', 'b': True}, [types(), plain()])
    W("document.activeElement && document.activeElement.blur(); getSelection().removeAllRanges()"); n0 = len(ylog())
    page.click(f"{WB('wv1')} .vb-memo .blk >> nth=0"); page.wait_for_timeout(500)
    check('이미 그 영상으로 열려 있으면 영상은 그대로 · 메모에 커서만', [x for x in ylog()[n0:] if x[0] == 'new'] == [] and W(INM) and W("Watch.id") == 'wv1', ylog()[n0:])
    W("document.activeElement && document.activeElement.blur(); getSelection().removeAllRanges()"); n0 = len(ylog())
    page.click(f"{WB('wv1')} .vb-memo .r.lk"); page.wait_for_timeout(300)
    check('판의 서식 메모 속 ▶ 0:30 — 창이 그 영상이면 그 장면으로(시각 표처럼)', ylog()[n0:] == [['seek', YT1, 30], ['play', YT1]] and menu() == [], [ylog()[n0:], menu()])
    W("Watch.close()"); page.wait_for_timeout(250)
    page.click(f"{WB('wv1')} .vb-memo .r.lk"); page.wait_for_timeout(300); m = menu()
    check('창이 닫혀 있으면 고르는 칸(‘0:30부터’)', m == ['비 오는 날 재즈', '보면서 메모0:30부터 · 앱 안에서', '유튜브에서 보기0:30부터 · 새 탭'] and not is_open(), m)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    page.click('#viewseg [data-view="all"]'); page.wait_for_timeout(600)
    cmt = W("document.querySelector('.vb-card[data-card=\"wv1\"] .vb-cm').textContent")
    fr = W("[Find.rowsFor('마지막 줄').some(r => r.i && r.i.id === 'wv1'), Find.rowsFor('목록 둘').some(r => r.i && r.i.id === 'wv1')]")
    check('‘전체’ 카드의 메모 첫 줄 · 찾기는 memo(글로 옮긴 것)로 전처럼', cmt == '장면 정리' and fr == [True, True], [cmt, fr])
    W("Canvas.setView('tab')"); page.wait_for_timeout(500)
    # 타래의 영상 장
    W("Tarae.open('wtr')"); page.wait_for_timeout(900)
    tm = W("(() => { const m = document.querySelector('.trl-pg[data-pg=\"pg1\"] .vb-tmemo'); return [m.getAttribute('contenteditable'), m.classList.contains('vb-rich'), m.textContent]; })()")
    PB = [{'id': 'p1', 'type': 'p', 'runs': [{'t': '1:00', 'link': 'https://www.youtube.com/watch?v=pl000000001&t=60s'}, {'t': ' 장 메모'}]}, {'id': 'p2', 'type': 'quote', 'runs': [{'t': '인용 한 줄'}]}]
    W("(bl) => Memo.put('pg1', bl, 9)", PB); page.wait_for_timeout(700)
    tr = W("(() => { const m = document.querySelector('.trl-pg[data-pg=\"pg1\"] .vb-tmemo'); return [m.getAttribute('contenteditable'), m.classList.contains('vb-rich'), [...m.querySelectorAll('.blk')].map(d => d.className.replace('blk ', '').split(' ')[0]), m.dataset.mid, S.items.pg1.memo]; })()")
    check('타래 창의 영상 장 메모: 글이면 전처럼 쓰는 칸 · 서식이 생기면 서식 그대로(읽기만)', tm == ['plaintext-only', False, '@1:00 장 메모'] and tr == ['false', True, ['t-p', 't-quote'], 'pg1', '@1:00 장 메모\n인용 한 줄'], [tm, tr])
    n0 = len(ylog()); page.click('.trl-pg[data-pg="pg1"] .vb-tmemo .blk >> nth=1'); page.wait_for_timeout(500); ed_up(); page.wait_for_timeout(300)
    st = W("(() => { const v = document.querySelector('#vw'), r = v.getBoundingClientRect(); return [Watch.isOpen(), Watch.id, !!document.querySelector('.backdrop:not([hidden]) .trl-dlg'), v.contains(document.elementFromPoint(r.left + r.width / 2, r.top + 20)), +getComputedStyle(document.querySelector('.backdrop')).zIndex]; })()")
    check('그 메모를 누르면 보기 창이 타래 창 위에 열림(타래 창은 그대로 아래 — 70) · 틀지 않음 · 메모에 커서', st == [True, 'pg1', True, True, 70] and W(INM) and [x[3].get('autoplay') for x in ylog()[n0:] if x[0] == 'new'] == [0], [st, ylog()[n0:]])
    page.keyboard.type(' 덧'); saved()
    tr = W("[S.items.pg1.memo, document.querySelector('.trl-pg[data-pg=\"pg1\"] .vb-tmemo').textContent.includes('인용 한 줄 덧'), !!S.items.pg1.mat]")
    check('창에서 고치면 타래 창의 그 장 메모에도 바로', tr == ['@1:00 장 메모\n인용 한 줄 덧', True, True], tr)
    vsel(1, 1, 1); tool('type'); page.wait_for_timeout(200)
    pz = W(TOP, 'body > .bpop'); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    e1 = W(f"[!!document.querySelector('body > .bpop'), !!document.querySelector('.backdrop:not([hidden]) .trl-dlg'), Watch.isOpen(), {INM}]")
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    e2 = W(f"[!!document.querySelector('.backdrop:not([hidden]) .trl-dlg'), Watch.isOpen(), {INM}]")
    check('타래 창 위에서: 서식 줄의 작은 창도 보기 창 위 · Esc는 작은 창만 닫음(타래 창 · 보기 창 · 메모의 커서 그대로) → 다음 Esc는 메모에서 나옴(타래 창은 그대로)', pz and pz[0] == 78 and pz[1] and e1 == [False, True, True, True] and e2 == [True, True, False], [pz, e1, e2])
    np0 = W("Tarae.pages('wtr').length")
    W("(() => { const host = document.querySelector('#vw .vw-ed'); host.focus(); const dt = new DataTransfer(); dt.setData('text/plain', 'https://youtu.be/aaaaaaaaaaa'); host.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()"); page.wait_for_timeout(500)
    check('보기 창의 메모에 붙여넣은 것은 타래의 장 · 상자로 가지 않음', W("Tarae.pages('wtr').length") == np0 and W("Object.keys(S.box || {}).length") == 0, [np0, W("Tarae.pages('wtr').length")])
    W("Watch.close()"); page.wait_for_timeout(200); page.keyboard.press('Escape'); page.wait_for_timeout(400)
    check('창을 닫고 Esc → 타래 창이 닫힘(전처럼)', not W("!!document.querySelector('.backdrop:not([hidden]) .trl-dlg')") and not is_open())

    # ---------- ⑥ 다른 곳의 고침 ----------
    wopen('wv1')
    RB2 = [{'id': 'b1', 'type': 'h1', 'runs': [{'t': '다른 기기의 제목'}]}, {'id': 'b2', 'type': 'p', 'runs': [{'t': '본문 '}, {'t': '색', 'c': 'n-blue'}]}]
    W("(bl) => { const at = Date.now() + 5000; window.__fbRemote('bodies', 'wv1', { blocks: bl, chars: 10, at }); window.__fbRemote('items', 'wv1', Object.assign({}, S.items.wv1, { memo: '다른 기기의 제목\\n본문 색', mat: at })); }", RB2); page.wait_for_timeout(900)
    cm = W(f"[...document.querySelectorAll('{WB('wv1')} .vb-memo .blk')].map(d => d.className.replace('blk ', '').split(' ')[0])")
    check('다른 기기가 서식 메모를 고치면 열린 창 · 판의 메모 칸에도 그 서식으로(여기서 고치는 중이 아닐 때)', types() == ['h1', 'p'] and runs(1)[1] == {'t': '색', 'c': 'n-blue'} and cm == ['t-h1', 't-p'], [types(), runs(1), cm])
    W("window.__fbRemote('items', 'wv1', Object.assign({}, S.items.wv1, { memo: '옛 판이 고친 글\\n@1:00 새 줄' }))"); page.wait_for_timeout(900)
    cm = W(f"(() => {{ const m = document.querySelector('{WB('wv1')} .vb-memo'); return [m.classList.contains('vb-rich'), m.querySelectorAll('.blk').length, m.textContent, [...m.querySelectorAll('.vb-ts')].map(e => e.textContent)]; }})()")
    check('옛 판이 글(memo)만 고치면 글이 이김 — 창은 그 글(줄마다 문단 · ▶ 1:00) · 판의 칸도 그 글', types() == ['p', 'p'] and plain() == '옛 판이 고친 글\n@1:00 새 줄' and links() == ['1:00'] and cm == [True, 0, '옛 판이 고친 글\n@1:00 새 줄', ['@1:00']], [types(), plain(), cm])
    W("Watch.memoEd.focusEnd()"); page.keyboard.type('!'); saved(); w1 = it('wv1')
    cm = W(f"(() => {{ const m = document.querySelector('{WB('wv1')} .vb-memo'); return [m.getAttribute('contenteditable'), m.classList.contains('vb-rich')]; }})()")
    check('→ 거기서 이어 고치면 글 메모로 정리(mat 지움 · 판의 칸은 다시 쓰는 칸)', w1['memo'] == '옛 판이 고친 글\n@1:00 새 줄!' and 'mat' not in w1 and cm == ['plaintext-only', False], [w1.get('memo'), w1.get('mat'), cm])
    page.keyboard.type('쓰는 중'); W("window.__fbRemote('items', 'wv1', Object.assign({}, S.items.wv1, { memo: '끼어든 글' }))"); page.wait_for_timeout(300)
    mid = plain(); saved()
    check('여기서 고치는 중에 온 고침은 덮지 않음 — 쓰던 글 그대로 · 멈추면 내 글이 저장', mid.endswith('새 줄!쓰는 중') and it('wv1')['memo'].endswith('새 줄!쓰는 중'), [mid, it('wv1')['memo']])
    W("Watch.close()"); page.wait_for_timeout(250)
    # 본문을 못 읽음 — 읽기만 · 조금 뒤 다시
    W("(bl) => Memo.put('wv2', bl, 6)", [{'id': 'c1', 'type': 'h3', 'runs': [{'t': '피아노 제목'}]}, {'id': 'c2', 'type': 'p', 'runs': [{'t': '본문'}]}]); page.wait_for_timeout(500)
    W("window.__fbGetFail = 'unavailable'; window.__fbRemote('items', 'wv2', Object.assign({}, S.items.wv2, { mat: S.items.wv2.mat + 10 }))"); page.wait_for_timeout(300)
    W("Watch.open('wv2')"); page.wait_for_timeout(1300)
    st = W("(() => { const m = document.querySelector('#vw .vw-memo'), w = m.querySelector('.vw-wait'); return [m.classList.contains('vw-hold'), w && w.textContent, document.querySelector('#vw .vw-bar').hidden, [...m.querySelectorAll('.bt')].every(x => x.getAttribute('contenteditable') === 'false'), m.querySelector('.vw-ed').textContent, document.querySelector('#vw .vw-save').textContent]; })()")
    check('서식 본문을 못 읽으면(인터넷 · 다른 기기가 막 고침): 글만 보이고 읽기만 — ‘서식을 불러오는 중이에요 …’ · 서식 줄 숨김 · 저장 상태 칸은 빈 채', st == [True, '서식을 불러오는 중이에요 — 불러오면 고칠 수 있어요', True, True, '피아노 제목본문', ''], st)
    set_t(12); page.click('#vw .vw-now'); page.wait_for_timeout(300)
    page.click('#vw .vw-memo .bt >> nth=1'); page.keyboard.type('덮어쓰기'); page.wait_for_timeout(900)
    check('그동안은 고칠 수 없음(‘@ 지금 시각’ = ‘메모를 여는 중이에요 …’ · 자판도 듣지 않음) — 글로 덮어써 서식을 잃지 않게', it('wv2')['memo'] == '피아노 제목\n본문' and '메모를 여는 중이에요' in toast(), [it('wv2')['memo'], toast()])
    cm = W(f"(() => {{ const m = document.querySelector('{WB('wv2')} .vb-memo'); return [m.classList.contains('vb-rich'), m.getAttribute('contenteditable'), m.textContent]; }})()")
    check('판의 칸도 글로 보이되 읽기만', cm == [True, 'false', '피아노 제목\n본문'], cm)
    W("window.__fbGetFail = null; window.__fbRemote('bodies', 'wv2', { blocks: [{ id: 'c1', type: 'h3', runs: [{ t: '피아노 제목' }] }, { id: 'c2', type: 'p', runs: [{ t: '본문' }] }], chars: 6, at: S.items.wv2.mat })"); page.wait_for_timeout(5600)
    st = W("(() => { const m = document.querySelector('#vw .vw-memo'); return [m.classList.contains('vw-hold'), !!m.querySelector('.vw-wait'), document.querySelector('#vw .vw-bar').hidden, m.querySelector('.bt').getAttribute('contenteditable')]; })()")
    check('본문이 오면(조금 뒤 스스로 다시 읽음) 서식 그대로 고칠 수 있음', st == [False, False, False, 'true'] and types() == ['h3', 'p'], [st, types()])
    W("Watch.close()"); page.wait_for_timeout(200)
    cm = W(f"[...document.querySelectorAll('{WB('wv2')} .vb-memo .blk')].length")
    check('판의 칸도 서식으로(조금 뒤 다시 읽음)', cm == 2 or (page.wait_for_timeout(4500) or W(f"[...document.querySelectorAll('{WB('wv2')} .vb-memo .blk')].length") == 2), cm)
    # 본문이 아예 없음(오래된 mat) — 글에서
    W("Store.write('items', 'wv3', Object.assign({}, S.items.wv3, { memo: '본문 잃은 메모', mat: Date.now() - 200000 }))"); page.wait_for_timeout(300)
    W("Watch.open('wv3')"); page.wait_for_timeout(1900); ed_up()
    st = W("[document.querySelector('#vw .vw-memo').classList.contains('vw-hold'), document.querySelector('#vw .vw-bar').hidden]")
    W("Watch.memoEd.focusEnd()"); page.keyboard.type('.'); saved()
    check('본문이 아예 없으면(오래된 mat) 글에서 바로 고침 — 저장하면 mat 정리', st == [False, False] and it('wv3')['memo'] == '본문 잃은 메모.' and 'mat' not in it('wv3'), [st, it('wv3')])
    W("Watch.close()"); page.wait_for_timeout(200)
    W("window.__fbRemote('bodies', 'wv3', { blocks: [{ id: 'o1', type: 'h1', runs: [{ t: '옛 본문' }] }], chars: 3, at: Date.now() - 300000 }); Store.write('items', 'wv3', Object.assign({}, S.items.wv3, { mat: Date.now() - 200000 }))"); page.wait_for_timeout(300)
    W("Watch.open('wv3')"); page.wait_for_timeout(1900); ed_up()
    st = W("[document.querySelector('#vw .vw-memo').classList.contains('vw-hold'), document.querySelector('#vw .vw-bar').hidden, document.querySelector('#vw .vw-ed .bt').getAttribute('contenteditable')]")
    check('본문이 mat보다 옛것인 채 오래됐으면(본문 쓰기가 실패한 것) 읽기만에 갇히지 않고 글에서 고침', st == [False, False, 'true'] and types() == ['p'] and plain() == '본문 잃은 메모.', [st, types(), plain()])
    W("Watch.close()"); page.wait_for_timeout(200)

    # ---------- ⑦ 닫기 · 바꾸기 · 지우기 · 복사 · 백업 ----------
    W("(bl) => Memo.put('wv1', bl, 20)", RB); page.wait_for_timeout(500)
    wopen('wv1'); W("Watch.memoEd.focusEnd()"); page.keyboard.type(' 닫기 전'); page.click('#vw [data-close]'); page.wait_for_timeout(300)
    w1 = it('wv1'); b1 = body('wv1')
    check('쓰다가 바로 닫아도 저장(글 · 서식 본문 둘 다)', not is_open() and w1['memo'] == RT + ' 닫기 전' and b1['at'] == w1['mat'] and b1['blocks'][4]['runs'][0]['t'] == '마지막 줄 닫기 전', [w1['memo'], b1['blocks'][4]])
    wopen('wv1'); W("Watch.memoEd.focusEnd()"); page.keyboard.type(' 바꾸기 전'); W("Watch.open('wv3')"); page.wait_for_timeout(500); ed_up()
    check('쓰다가 다른 영상으로 바꿔도 앞 메모는 그 위젯에 저장 · 창은 새 영상의 메모', it('wv1')['memo'] == RT + ' 닫기 전 바꾸기 전' and W("Watch.id") == 'wv3' and plain() == '본문 잃은 메모.', [it('wv1')['memo'], plain()])
    wopen('wv1'); W("Watch.memoEd.focusEnd()"); page.keyboard.type(' 지우기 전'); W("Canvas.removeWidget('wv1')"); page.wait_for_timeout(500)
    st = W("[Watch.isOpen(), !S.items.wv1, !!S.trash.wv1, Trash.refs().includes('d:wv1'), !(S.gone && S.gone.wv1)]")
    check('보던 위젯을 지우면 창이 닫힘 · 휴지통에 있는 동안 서식 본문은 그대로(정리 표에 오르지 않음)', st == [False, True, True, True, True] and body('wv1') is not None, st)
    W("Trash.restore(['wv1'])"); page.wait_for_timeout(900)
    cm = W(f"[...document.querySelectorAll('{WB('wv1')} .vb-memo .blk')].length")
    check('되살리면 서식 메모 그대로', it('wv1').get('mat') and cm == 5 and it('wv1')['memo'].startswith(RT), [it('wv1').get('memo'), cm])
    W(f"Clip.take('copy', 'w', 'wv1'); Clip.pasteHere({{ zone: '{Z}' }})"); page.wait_for_timeout(1400)
    cid = W(f"Object.values(S.items).filter(i => i.vid === '{YT1}' && i.id !== 'wv1' && i.zone).map(i => i.id)")
    cw = it(cid[0]) if cid else {}; cb = body(cid[0]) if cid else None
    check('복사해 붙이면 서식 메모도 새 위젯의 것으로(본문을 새 칸에 · mat도 제 것)', len(cid) == 1 and cw.get('mat') and cw['mat'] != it('wv1')['mat'] and cb and cb['at'] == cw['mat'] and [x['type'] for x in cb['blocks']] == ['h2', 'p', 'bullet', 'bullet', 'p'] and cw['memo'] == it('wv1')['memo'], [cid, cw.get('mat'), cb and len(cb['blocks'])])
    if cid:
        W("([id, bl]) => Memo.put(id, bl, 3)", [cid[0], [{'id': 'z1', 'type': 'quote', 'runs': [{'t': '복사본만'}]}]]); page.wait_for_timeout(500)
        check('복사본을 고쳐도 원본은 그대로', [x['type'] for x in body('wv1')['blocks']] == ['h2', 'p', 'bullet', 'bullet', 'p'] and it(cid[0])['memo'] == '복사본만' and it('wv1')['memo'].startswith(RT))
        cmc = W(f"[...document.querySelectorAll('{WB(cid[0])} .vb-memo .blk')].map(d => d.className.replace('blk ', '').split(' ')[0])")
        check('복사본의 메모 칸도 서식으로', cmc == ['t-quote'], cmc)
    W(f"Clip.take('copy', 'w', 'wtr'); Clip.pasteHere({{ zone: '{Z}' }})"); page.wait_for_timeout(1500)
    tids = W("Object.values(S.items).filter(i => i.kind === 'tarae' && i.id !== 'wtr').map(i => i.id)")
    pgs = W("(t) => Tarae.pages(t).map(p => [p.id, p.vid, p.mat || 0, p.memo])", tids[0]) if tids else []
    pb = body(pgs[0][0]) if pgs else None
    check('타래를 복사하면 영상 장의 서식 메모도 새 장의 것으로', len(tids) == 1 and len(pgs) == 2 and pgs[0][2] and pgs[0][2] != it('pg1')['mat'] and pb and pb['at'] == pgs[0][2] and [x['type'] for x in pb['blocks']] == ['p', 'quote'] and pgs[1][2] == 0, [tids, pgs])
    ex = W("""(async () => { let blob = null; const ou = URL.createObjectURL; URL.createObjectURL = b => { blob = b; return 'blob:x'; }; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () {}; await App.exportData(); URL.createObjectURL = ou; HTMLAnchorElement.prototype.click = oc; return blob ? JSON.parse(await blob.text()) : null; })()""")
    bk = sorted((ex or {}).get('bodies', {}).keys())
    check('백업 내보내기: 서식 메모의 본문도 함께(문서 · 글 위젯의 본문과 같은 칸) · 글 메모는 본문 없음', ex and 'wv1' in bk and 'pg1' in bk and 'wv2' in bk and 'wv3' not in bk and [x['type'] for x in ex['bodies']['wv1']['blocks']] == ['h2', 'p', 'bullet', 'bullet', 'p'] and ex['data']['items']['wv1'].get('mat'), bk)
    j = json.loads(json.dumps(ex)); j['bodies']['wv1'] = {'blocks': [{'id': 'i1', 'type': 'h1', 'runs': [{'t': '가져온 서식'}]}], 'chars': 6}; j['data']['items']['wv1']['memo'] = '가져온 서식'
    j['data']['items']['wzz'] = {'kind': 'video', 'zone': Z, 'x': 664, 'y': 380, 'w': 300, 'h': 268, 'z': 30, 'hidden': False, 'vid': 'zzzzzzzzzzz', 'kind2': 'video', 'url': 'https://www.youtube.com/watch?v=zzzzzzzzzzz', 'title': '본문 없이 온 것', 'memo': '글만 온 메모', 'mat': 12345}
    W("(j) => { App.importData(j); }", j); page.wait_for_timeout(1300)
    cm = W(f"[...document.querySelectorAll('{WB('wv1')} .vb-memo .blk')].map(d => d.className.replace('blk ', '').split(' ')[0])")
    check('백업 가져오기: 서식 메모의 본문도 들어옴(판의 메모 칸이 그 서식으로)', [x['type'] for x in body('wv1')['blocks']] == ['h1'] and it('wv1')['memo'] == '가져온 서식' and cm == ['t-h1'], [body('wv1'), cm])
    check('본문 없이 mat만 온 메모는 글 메모로(mat 버림 — 그 자리에서 고치는 칸)', it('wzz') and 'mat' not in it('wzz') and W(f"document.querySelector('{WB('wzz')} .vb-memo').getAttribute('contenteditable')") == 'plaintext-only', it('wzz'))
    W("(bl) => Memo.put('wv1', bl, 20)", RB); page.wait_for_timeout(600)
    page.reload(); page.wait_for_timeout(2200)
    W("Layers.open(false); Box.open(false)"); page.wait_for_timeout(600)
    cm = W(f"[...document.querySelectorAll('{WB('wv1')} .vb-memo .blk')].map(d => d.className.replace('blk ', '').split(' ')[0])")
    wopen('wv1')
    check('새로고침 뒤: 판의 메모 칸은 서식 그대로 · 창을 열면 그 서식으로 고침', cm == ['t-h2', 't-p', 't-bullet', 't-bullet', 't-p'] and types() == ['h2', 'p', 'bullet', 'bullet', 'p'] and plain() == RT, [cm, types()])

    # ---------- ⑧ 창 모양 · Esc · 자판 ----------
    W("UI.vw = { mh: 72, big: false }; saveUI(); Watch.close()"); wopen('wv1')
    check('옛 메모 칸 높이 기억(mh — 서식 줄이 없던 때의 값)은 쓰지 않음: 처음 높이 208', rect('#vw .vw-mbox')[3] == 208 and rect('#vw')[2] == 480, [rect('#vw .vw-mbox'), rect('#vw')])
    ed0 = W("(window.__ed0 = Watch.memoEd, window.__host0 = document.querySelector('#vw .vw-ed'), true)")
    page.click('#vw [data-big]'); page.wait_for_timeout(400)
    g = W("(() => { const R = s => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }; const t = document.querySelector('#vw .wr-tools'); return { vw: R('#vw'), pl: R('#vw .vw-pl'), side: R('#vw .vw-side'), mbox: R('#vw .vw-mbox'), memo: R('#vw .vw-memo'), fs: getComputedStyle(document.querySelector('#vw .vw-ed')).fontSize, lh: getComputedStyle(document.querySelector('#vw .vw-ed .bt')).lineHeight, fit: [t.clientWidth, t.scrollWidth, t.className], same: window.__ed0 === Watch.memoEd && window.__host0 === document.querySelector('#vw .vw-ed') }; })()")
    check('큰 창: 메모 칸을 넓게(480~560) · 창의 키 640 이상(화면이 허락하는 만큼) · 메모 상자가 아래까지 · 글자 15px · 도구가 한 줄에 다 보임 · 같은 편집기 그대로(쓰던 글이 끊기지 않음)', 480 <= g['side'][2] <= 560 and g['vw'][3] >= 640 and g['vw'][3] <= 852 and g['mbox'][3] > 480 and g['memo'][3] > 440 and g['fs'] == '15px' and g['fit'][1] <= g['fit'][0] and g['same'] and g['pl'][0] + g['pl'][2] <= g['side'][0] + 1, g)
    W("Watch.memoEd.focusEnd()"); page.wait_for_timeout(150); page.keyboard.type(' 큰 창에서'); page.wait_for_timeout(200)
    vsel(4, 0, 3); tool('b'); page.wait_for_timeout(200)
    check('큰 창에서도 쓰기 · 서식', plain().endswith('마지막 줄 큰 창에서') and runs(4)[0] == {'b': True, 't': '마지막'}, [plain(), runs(4)])
    tool('type'); page.wait_for_timeout(200); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    e1 = W(f"[!!document.querySelector('body > .bpop'), document.querySelector('#vw').classList.contains('big'), {INM}]")
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    e2 = W(f"[document.querySelector('#vw').classList.contains('big'), {INM}]")
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    e3 = W("[document.querySelector('#vw').className, Watch.isOpen()]")
    check('Esc의 차례(큰 창): 작은 창(블록 종류)만 닫음 → 메모에서 나옴 → 작은 창으로', e1 == [False, True, True] and e2 == [True, False] and e3 == ['wbl float', True], [e1, e2, e3])
    saved()
    # 자판 · 복사 · 붙여넣기가 판으로 새지 않음
    W("Clip.cancel(true); Canvas.select('wv2')"); page.wait_for_timeout(150)
    n_items = W("Object.keys(S.items).length"); u0 = W("Undo.stack.length")
    W("Watch.memoEd.focusEnd()"); page.keyboard.type('지움'); page.keyboard.press('Backspace'); page.keyboard.press('Delete'); page.keyboard.press('Control+z'); page.wait_for_timeout(300)
    W("(() => { const bt = document.activeElement; const dt = new DataTransfer(); bt.dispatchEvent(new ClipboardEvent('copy', { clipboardData: dt, bubbles: true, cancelable: true })); const d2 = new DataTransfer(); d2.setData('text/plain', 'https://youtu.be/bbbbbbbbbbb'); bt.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d2, bubbles: true, cancelable: true })); })()"); page.wait_for_timeout(500)
    st = W("[Object.keys(S.items).length, Undo.stack.length, !!S.items.wv2, !!Clip.get(), Object.keys(S.box || {}).length]")
    check('메모에서 쓰는 자판(지우기 · Ctrl+Z) · 복사 · 붙여넣기는 판으로 새지 않음(고른 위젯이 지워지지 않고 · 판의 되돌리기 · 위젯 복사 · 상자 그대로)', st == [n_items, u0, True, False, 0], st)
    saved(); W("Watch.close()"); page.wait_for_timeout(200)

    # ---------- ⑪ 시각 단추의 가장자리 · 글자로 고친 시각 · 링크 속의 ‘@ 지금 시각’(v4.11.1) ----------
    #   (진짜 사이트에서 본 것: 링크 끝에 커서를 두고 ‘@ 지금 시각’ → 시각 링크가 그 링크 속에 들어가 앞의 띄어쓰기 · 이어 친 글이 그 링크가 됨.
    #    같은 뿌리: 브라우저는 링크 바로 뒤 · 줄 맨 앞 링크의 바로 앞에서 치는 글을 그 링크 글자에 붙임 — ▶ 0:30 뒤에 쓴 글이 단추가 되고 memo 글이 ‘0:30X @0:30’으로)
    L = lambda t: L1(t)
    def eseed(memo, dur='3:33'):
        W("Watch.close()"); page.wait_for_timeout(150)
        W(f"tx(null, put => {{ put('items', 'we1', {{ id: 'we1', kind: 'video', zone: '{Z}', x: 984, y: 40, w: 300, h: 300, z: 9, hidden: false, vid: '{YT1}', kind2: 'video', url: 'https://www.youtube.com/watch?v={YT1}', title: '가장자리', tguess: false, channel: '채널 가', dur: '{dur}', thumb: null, memo: {json.dumps(memo, ensure_ascii=False)}, createdAt: Date.now() }}); }}, {{ quiet: true, raw: true }}); App.render();"); page.wait_for_timeout(250)
        wopen('we1')
    def eol(i=0): bx = page.locator('#vw .vw-ed .blk').nth(i).bounding_box(); page.mouse.click(bx['x'] + bx['width'] - 8, bx['y'] + bx['height'] / 2); page.wait_for_timeout(260)
    RR = lambda i=0: W(f"(() => {{ const b = Watch.memoEd.blocks[{i}]; return b ? b.runs.map(r => (r.link ? '[' + r.t + ']' : r.t)).join('|') : null; }})()")
    em = lambda: [it('we1').get('memo'), bool(it('we1').get('mat'))]
    zws = lambda: W("[...document.querySelectorAll('#vw .vw-ed .bt')].reduce((k, x) => k + (x.textContent.match(/\\u200b/g) || []).length, 0)")
    leave = lambda: (page.click('#vw .wbl-h b'), page.wait_for_timeout(600))
    cdp = ctx.new_cdp_session(page)
    def ime(steps, final):   # 한글 조합(자판이 글자를 만들어 가는 동안)을 브라우저에 그대로 시킴
        for t in steps: cdp.send('Input.imeSetComposition', {'text': t, 'selectionStart': len(t), 'selectionEnd': len(t)}); page.wait_for_timeout(50)
        cdp.send('Input.insertText', {'text': final}); page.wait_for_timeout(120)
    # 줄 끝의 단추 뒤
    eseed('첫 장면 @0:30\n@1:00 둘째 장면'); eol(0)
    c0 = W("(() => { const s = getSelection(), n = s.anchorNode; return [n.nodeType, n.parentElement.classList.contains('bt'), !!(n.parentElement.closest('.r.lk'))]; })()")
    page.keyboard.type('X'); saved()
    check('줄 끝의 ▶ 0:30 뒤를 누르고 치는 글은 단추 밖에(커서가 단추 글자 안에 놓이지 않음) — memo ‘첫 장면 @0:30X’ · 서식 아님', c0 == [3, True, False] and RR(0) == '첫 장면 |[0:30]|X' and runs(0)[1] == {'t': '0:30', 'link': L(30)} and em() == ['첫 장면 @0:30X\n@1:00 둘째 장면', False], [c0, RR(0), em()])
    # 줄 맨 앞의 단추 앞
    eol(1); page.keyboard.press('Home'); page.wait_for_timeout(200); page.keyboard.type('Y'); saved()
    check('줄 맨 앞의 ▶ 1:00 앞(Home)에서 치는 글도 단추 밖에', RR(1) == 'Y|[1:00]| 둘째 장면' and em() == ['첫 장면 @0:30X\nY@1:00 둘째 장면', False], [RR(1), em()])
    # 단추와 글 사이(화살표로 단추 끝까지)
    page.keyboard.press('Home')
    for _ in range(5): page.keyboard.press('ArrowRight'); page.wait_for_timeout(40)
    page.wait_for_timeout(200); page.keyboard.type('Z'); saved()
    check('단추 바로 뒤(화살표로 단추 끝에 선 커서)에서 치는 글도 밖에', RR(1) == 'Y|[1:00]|Z 둘째 장면', RR(1))
    # 꾸밈 키(Shift)만 누른 뒤 · Shift+글자
    eseed('첫 장면 @0:30'); eol(0); page.keyboard.down('Shift'); page.wait_for_timeout(30); page.keyboard.up('Shift'); page.wait_for_timeout(120); page.keyboard.type('x'); page.keyboard.press('Shift+A'); saved()
    check('Shift만 눌렀다 떼고 친 글 · Shift+글자(쌍자음 · 대문자 · 문장부호)도 밖에', RR(0) == '첫 장면 |[0:30]|xA' and em() == ['첫 장면 @0:30xA', False], [RR(0), em()])
    # 한글 조합
    eseed('첫 장면 @0:30\n@1:00 둘째'); eol(0); ime(['ㅇ', '우', '웃'], '웃'); eol(1); page.keyboard.press('Home'); page.wait_for_timeout(200); ime(['ㄱ', '가'], '가'); saved()
    check('한글(자판 조합)로 쳐도: 단추 뒤 ‘웃’ · 줄 맨 앞 단추 앞 ‘가’가 단추 밖에', RR(0) == '첫 장면 |[0:30]|웃' and RR(1) == '가|[1:00]| 둘째' and em() == ['첫 장면 @0:30웃\n가@1:00 둘째', False], [RR(0), RR(1), em()])
    # 지나가기만 — 남는 것 없음
    eseed('가 @1:00 나'); eol(0)
    for k in ['Home'] + ['ArrowRight'] * 8 + ['ArrowLeft'] * 3 + ['End', 'Home', 'End']: page.keyboard.press(k); page.wait_for_timeout(45)
    page.wait_for_timeout(250); d0 = [RR(0), zws(), W("Watch.memoEd.dirty")]
    leave(); saved()
    check('커서만 지나가면(화살표 · Home · End) 아무것도 바뀌지 않음 — 고친 것으로 치지 않고 · 보이지 않는 글자가 남지 않음 · 저장 없음', d0 == ['가 |[1:00]| 나', 0, False] and zws() == 0 and em() == ['가 @1:00 나', False] and RR(0) == '가 |[1:00]| 나', [d0, zws(), em()])
    # 가장자리에서 Shift+화살표로 고르기
    eol(0); page.keyboard.press('Home')
    for _ in range(6): page.keyboard.press('ArrowRight'); page.wait_for_timeout(40)
    for _ in range(4): page.keyboard.press('Shift+ArrowLeft'); page.wait_for_timeout(40)
    page.wait_for_timeout(200)
    check('단추 끝에서 Shift+←로 고르기는 전처럼(단추 글자 ‘1:00’이 골라짐)', W("getSelection().toString()") == '1:00', W("getSelection().toString()"))
    # 단추 끝에서 Enter · 줄 맨 앞 단추 앞에서 Enter
    eseed('@0:30'); eol(0); page.keyboard.press('Enter'); page.wait_for_timeout(250); page.keyboard.type('둘째'); saved()
    r1 = [RR(0), RR(1), em()]
    eseed('@0:30 뒤'); eol(0); page.keyboard.press('Home'); page.wait_for_timeout(200); page.keyboard.press('Enter'); saved()
    check('단추 끝에서 Enter = 새 줄(단추는 그대로) · 줄 맨 앞 단추 앞에서 Enter = 단추가 아랫줄로', r1 == ['[0:30]', '둘째', ['@0:30\n둘째', False]] and [RR(0), RR(1), em()] == ['', '[0:30]| 뒤', ['\n@0:30 뒤', False]], [r1, RR(0), RR(1), em()])
    # 글자로 고친 시각 — 끝 숫자를 지우고 다시 침
    eseed('첫 장면 @0:30'); eol(0); page.keyboard.press('Backspace'); page.wait_for_timeout(200)
    h0 = [RR(0), zws()]
    page.keyboard.type('5'); saved(); h1 = [RR(0), em()]
    page.keyboard.type(' 우산'); saved(); h2 = [RR(0), em()]
    n0 = len(H.YT['log']); page.click('#vw .vw-ed .r.lk'); page.wait_for_timeout(300); k0 = ylog()[n0:][:1]
    leave()
    check('단추 끝 숫자를 지우면(0:3) 단추는 쓰다 만 것 — 이어 친 숫자가 단추에 붙어 0:35 → 그 시각으로 저장(@0:35) · 그 뒤에 친 글은 다시 단추 밖', h0 == ['첫 장면 |[0:3]', 0] and h1 == ['첫 장면 |[0:35]', ['첫 장면 @0:35', False]] and h2 == ['첫 장면 |[0:35]| 우산', ['첫 장면 @0:35 우산', False]], [h0, h1, h2])
    check('→ 메모에서 나오면 단추도 그 시각(0:35)의 링크 · 누르면 그 장면', runs(0)[1] == {'t': '0:35', 'link': L(35)} and em() == ['첫 장면 @0:35 우산', False], runs(0))
    n0 = len(H.YT['log']); page.click('#vw .vw-ed .r.lk'); page.wait_for_timeout(300)
    check('→ ▶ 0:35를 누르면 35초로(메모에서 나오기 전 — 쓰는 중에 눌러도 보이는 그 시각)', ylog()[n0:][:1] == [['seek', YT1, 35]] and k0 == [['seek', YT1, 35]], [k0, ylog()[n0:]])
    # 쓰다 만 시각 · 영상 길이보다 뒤
    eseed('첫 장면 @0:30'); eol(0); page.keyboard.press('Backspace'); page.keyboard.press('Backspace'); saved(); p0 = em()
    leave(); p1 = [plain(), links(), em()]
    eseed('첫 장면 @0:30'); eol(0); page.keyboard.press('Backspace'); page.keyboard.press('Backspace'); page.keyboard.press('Backspace'); page.keyboard.type('9:59'); saved(); leave()
    check('쓰다 만 시각(0:)은 글로(v4.10의 @0:처럼 — 링크를 풂) · 영상 길이(3:33)보다 뒤로 고친 것(0 + 9:59 = 09:59)도 글로', p0 == ['첫 장면 0:', False] and p1 == ['첫 장면 0:', [], ['첫 장면 0:', False]] and [plain(), links(), em()] == ['첫 장면 09:59', [], ['첫 장면 09:59', False]], [p0, p1, plain(), links(), em()])
    # 단추 바로 뒤에 숫자 — 글로는 되살릴 수 없으니 본문을 둠
    eseed('@0:30'); eol(0); page.keyboard.type('5'); saved(); q0 = [RR(0), em()]
    W("Watch.close()"); page.wait_for_timeout(300); wopen('we1')
    check('단추 바로 뒤에 숫자를 붙여 쓰면(▶ 0:30 + 5) 글(@0:305)로는 단추를 되살릴 수 없음 → 본문을 두어(mat) 다시 열어도 단추 그대로', q0 == ['[0:30]|5', ['@0:305', True]] and RR(0) == '[0:30]|5' and runs(0)[0] == {'t': '0:30', 'link': L(30)}, [q0, RR(0)])
    # 이름을 붙인 시각 링크는 그대로(가장자리도 편집기 그대로)
    eseed('우산 장면 끝'); vsel(0, 0, 5); W("VTime.put(VTime.caret(), VTime.urlT('" + YT1 + "', 80), '우산 장면')"); page.wait_for_timeout(300); page.keyboard.press('Escape'); page.wait_for_timeout(200); leave(); saved()
    check('이름을 붙인 시각 링크(‘우산 장면’ → 1:20)는 건드리지 않음', runs(0)[0] == {'t': '우산 장면', 'link': L(80)} and em()[1] is True and it('we1')['memo'].startswith('우산 장면 @1:20'), [runs(0), em()])
    # 링크 속의 ‘@ 지금 시각’
    eseed('우산 장면 굵게 링크'); vsel(0, 9, 11); tool('link'); page.wait_for_timeout(350); page.fill('.backdrop:not([hidden]) .dlg input', 'https://example.com/a'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    page.click('#vw .vw-memo', position={'x': 220, 'y': 150}); page.wait_for_timeout(260)
    c1 = W("(() => { const s = getSelection(), n = s.anchorNode; return !!(n && n.parentElement && n.parentElement.closest('.r.lk')); })()")
    set_t(72); page.click('#vw .vw-now'); page.wait_for_timeout(300); page.keyboard.type('이어 쓴 글'); saved()
    ra = runs(0)
    check('커서가 다른 링크의 끝(글 끝의 ‘링크’ 안)일 때 ‘@ 지금 시각’ → 시각 링크는 그 링크 밖에: 링크 글자 그대로 · 한 칸 · ▶ 1:12 · 한 칸 · 이어 쓴 글은 보통 글', c1 is True and ra == [{'t': '우산 장면 굵게 '}, {'link': 'https://example.com/a', 't': '링크'}, {'t': ' '}, {'link': L(72), 't': '1:12'}, {'t': ' 이어 쓴 글'}] and it('we1')['memo'] == '우산 장면 굵게 링크 @1:12 이어 쓴 글' and W("document.querySelectorAll('#vw .vw-ed .r.lk .r.lk').length") == 0, [c1, ra, it('we1')['memo']])
    vsel(0, 10, 10); page.wait_for_timeout(150); set_t(75); page.click('#vw .vw-now'); saved()
    check('→ 링크 글자 가운데(‘링|크’)에 커서를 두고 눌러도 링크를 가르지 않고 그 뒤에(뒤 한 칸은 이어 쓸 자리)', RR(0) == '우산 장면 굵게 |[링크]| |[1:15]|  |[1:12]| 이어 쓴 글' and runs(0)[1] == {'link': 'https://example.com/a', 't': '링크'}, RR(0))
    # 단추 끝 · 줄 맨 앞 단추 앞에서 ‘@ 지금 시각’
    eseed('@0:30 뒤'); eol(0); page.keyboard.press('Home'); page.wait_for_timeout(200); set_t(5); page.click('#vw .vw-now'); saved(); s0 = RR(0)
    eseed('@0:30'); eol(0); set_t(40); page.click('#vw .vw-now'); page.wait_for_timeout(250); page.keyboard.type('뒤'); saved()
    check('줄 맨 앞 단추 앞 · 단추 끝에서 ‘@ 지금 시각’ → 단추끼리 겹치지 않고 한 칸씩', s0 == '[0:05]| |[0:30]| 뒤' and RR(0) == '[0:30]| |[0:40]| 뒤' and em() == ['@0:30 @0:40 뒤', False] and W("document.querySelectorAll('#vw .vw-ed .r.lk .r.lk').length") == 0, [s0, RR(0), em()])
    # 글 위젯 · 문서에서 쓰는 ‘영상 시각 넣기’도 링크 속에 넣지 않음(vtime.js put) · Memo.tidy
    tj = W("""(() => { const w = S.items.we1, U1 = t => VTime.urlT(w.vid, t), B = runs => [{ id: 'a', type: 'p', runs }];
      const T = runs => { const r = Memo.tidy(B(runs), w); return r ? r[0].runs.map(x => (x.link ? '[' + x.t + '>' + VTime.parseLink(x.link).t + ']' : x.t)).join('|') : null; };
      return [T([{ t: '1:00', link: U1(60) }]), T([{ t: '1:05', link: U1(60) }]), T([{ t: ' 01:05 ', link: U1(60), b: true }]), T([{ t: '1:0', link: U1(60) }]), T([{ t: '9:59', link: U1(60) }]), T([{ t: '우산 1:05', link: U1(60) }]), T([{ t: '1:05', link: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk&t=60s' }]), T([{ t: '1:', link: U1(60) }, { t: '05', link: U1(60), b: true }]),
        VTime.whole('1:05'), VTime.whole('1:02:03'), VTime.whole('1:5'), VTime.whole('1:60'), VTime.whole('1:75:00'), VTime.whole('90:15')]; })()""")
    check('Memo.tidy: 온전한 다른 시각 → 그 시각의 링크(글자도 고른 꼴 · 앞뒤 빈칸은 밖으로 · 꾸밈은 그대로) · 쓰다 만 것 · 길이보다 뒤 → 글 · 이름 붙인 것 · 다른 영상의 링크 · 맞는 단추는 그대로', tj == [None, '[1:05>65]', ' |[1:05>65]| ', '1:0', '9:59', None, None, '[1:05>65]', 65, 3723, None, None, None, 5415], tj)
    # 단추는 한 덩어리(v4.11.2) — 줄 끝에서 재생 표 ▶ 와 시각이 갈라지지 않음(진짜 사이트에서 본 것: 줄 끝에 ▶ 만 남고 0:00은 다음 줄)
    eseed('\n'.join('가' * n + ' @0:30 뒤' for n in range(26, 40)) + '\n이름 붙인 것')
    CH = "[...document.querySelectorAll('#vw .vw-ed .r.lk')].map(e => [e.classList.contains('vt-chip'), e.getClientRects().length])"
    c0 = W(CH)
    W("document.querySelectorAll('#vw .vw-ed .r.lk').forEach(e => e.classList.remove('vt-chip'))"); page.wait_for_timeout(120); c1 = W(CH)
    W("VTime.chips(document.querySelector('#vw .vw-ed'))"); page.wait_for_timeout(120); c2 = W(CH)
    check('시각 단추(▶ 0:30)는 한 덩어리: 줄 끝에 걸려도 재생 표와 시각이 한 줄에(표 .vt-chip — 표를 떼면 갈라지는 줄이 있음 = 시험이 그 경우를 밟음)', len(c0) == 14 and all(x == [True, 1] for x in c0) and any(x[1] == 2 for x in c1) and all(x == [True, 1] for x in c2), [c0, c1])
    vsel(14, 0, 6); W("VTime.put(VTime.caret(), VTime.urlT('" + YT1 + "', 80), '이름 붙인 것')"); page.wait_for_timeout(400)
    nm = W("(() => { const e = [...document.querySelectorAll('#vw .vw-ed .r.lk')].pop(); return [e.textContent.replace(/\\u200b/g, ''), e.classList.contains('vt-chip')]; })()")
    eseed('@0:30 뒤'); eol(0); page.keyboard.press('Backspace'); page.keyboard.press('Backspace'); page.keyboard.press('Backspace'); page.wait_for_timeout(250)   # 뒤 · 빈칸 · 끝 숫자
    pc = W("(() => { const e = document.querySelector('#vw .vw-ed .r.lk'); return [e.textContent, e.classList.contains('vt-chip')]; })()")
    page.keyboard.type('5'); page.wait_for_timeout(250)
    pc2 = W("(() => { const e = document.querySelector('#vw .vw-ed .r.lk'); return [e.textContent, e.classList.contains('vt-chip')]; })()")
    check('이름을 붙인 시각 링크 · 쓰다 만 단추(0:3)에는 표가 없음(글이 길면 전처럼 줄이 바뀜) · 다시 온전해지면(0:35) 표', nm == ['이름 붙인 것', False] and pc == ['0:3', False] and pc2 == ['0:35', True], [nm, pc, pc2])
    saved(); leave(); W("Watch.close()"); page.wait_for_timeout(300)
    W("(() => { const w = S.items.we1; Memo.put('we1', [{ id: 'a', type: 'p', runs: [{ t: '굵게', b: true }, { t: ' ' }, { t: '0:35', link: VTime.urlT(w.vid, 35) }, { t: ' 끝' }] }], 6); })()"); page.wait_for_timeout(900)
    cv = W(f"[...document.querySelectorAll('{WB('we1')} .vb-memo .r.lk')].map(e => [e.textContent, e.classList.contains('vt-chip')])")
    check('판의 메모 칸(서식 그대로 읽기)의 단추에도 표', cv == [['0:35', True]], cv)

    # ---------- ⑫ (v4.11.3) 글자로 친 @시각 — 띄어쓰기 · 문장부호 · Enter에 바로 단추(작가 12/11 21:21 검수 4 ‘창 머리가 뭔지 모르겠음 · 큰 창에선 되고 작은 창에선 안 됨’) ----------
    def shape(big):
        if W("document.querySelector('#vw').classList.contains('big')") != big: page.click('#vw [data-big]'); page.wait_for_timeout(400)
    LK = "[...document.querySelectorAll('#vw .vw-ed .r.lk')].map(e => [e.textContent, e.classList.contains('vt-chip'), e.parentElement.classList.contains('bt')])"
    eseed('첫 장면'); shape(False); eol(0); page.keyboard.type(' @0:05'); page.wait_for_timeout(200); a0 = RR(0)
    page.keyboard.type(' '); page.wait_for_timeout(250); a1 = [RR(0), W(INM), W("(() => { const s = getSelection(); return [s.anchorNode.nodeType, s.anchorNode.data, s.anchorOffset]; })()")]
    page.keyboard.type('뒤'); saved(); a2 = [RR(0), em(), W(LK)]
    check('작은 창: @0:05를 치는 동안은 글 → 뒤에 띄어쓰기를 치면 바로 ▶ 0:05(메모는 쓰는 중 그대로 · 커서는 띄어쓰기 뒤) → 이어 쓴 글은 보통 글 · 저장 글은 @0:05 · 단추는 한 덩어리(표)',
          a0 == '첫 장면 @0:05' and a1 == ['첫 장면 |[0:05]| ', True, [3, ' ', 1]] and a2 == ['첫 장면 |[0:05]| 뒤', ['첫 장면 @0:05 뒤', False], [['0:05', True, True]]], [a0, a1, a2])
    page.keyboard.press('Control+z'); page.wait_for_timeout(300); u1 = RR(0); page.keyboard.press('Control+y'); page.wait_for_timeout(300); u2 = RR(0)
    check('→ Ctrl+Z는 친 글과 함께 되돌림 · Ctrl+Y로 다시(단추 그대로)', u1 == '첫 장면' and u2 == '첫 장면 |[0:05]| 뒤', [u1, u2])
    eseed('둘'); shape(True); eol(0); page.keyboard.type(' @0:07'); page.keyboard.press('Enter'); page.wait_for_timeout(250); page.keyboard.type('다음'); saved()
    b1 = [W("document.querySelector('#vw').classList.contains('big')"), RR(0), RR(1), em()]
    check('큰 창: @0:07 뒤에서 Enter → 단추가 되고 다음 줄에서 이어 씀', b1 == [True, '둘 |[0:07]', '다음', ['둘 @0:07\n다음', False]], b1)
    shape(False)
    eseed(''); page.click('#vw .vw-memo'); page.wait_for_timeout(200); page.keyboard.type('(@0:09) 앞 @0:1'); page.wait_for_timeout(150); f0 = RR(0)
    page.keyboard.type('5'); page.wait_for_timeout(150); f1 = RR(0); page.keyboard.type(' @0:01:05.'); page.wait_for_timeout(250); f2 = RR(0)
    check('문장부호 · 쌍점 시각: ‘(@0:09)’의 ) 에 단추 · 치는 중인 @0:1 → @0:15는 그대로 · @0:01:05 뒤 마침표 → ▶ 1:05', f0 == '(|[0:09]|) 앞 @0:1' and f1 == '(|[0:09]|) 앞 @0:15' and f2 == '(|[0:09]|) 앞 |[0:15]| |[1:05]|.', [f0, f1, f2])
    eseed('굵게'); vsel(0); page.keyboard.press('Control+b'); page.wait_for_timeout(250); eol(0); page.keyboard.type(' @0:11'); page.wait_for_timeout(150); page.keyboard.type(' 끝'); saved()
    e1 = [runs(0), W(LK), em()]
    check('꾸민 글 안(굵게): 덩어리를 갈라 단추도 굵게 · 단추는 글 칸 바로 아래(가장자리 지킴이 알아봄) · 이어 쓴 글도 굵게',
          e1[0] == [{'b': True, 't': '굵게 '}, {'b': True, 'link': L1(11), 't': '0:11'}, {'b': True, 't': ' 끝'}] and e1[1] == [['0:11', True, True]] and e1[2][1] is True, e1)
    eseed('', dur='0:45'); page.click('#vw .vw-memo'); page.wait_for_timeout(200); page.keyboard.type('@1:20 '); page.wait_for_timeout(300)
    check('영상 길이(0:45)보다 뒤인 @1:20 → 글 그대로 + 알림 ‘@1:20 — 이 영상(0:45)보다 뒤라 단추로 바꾸지 않았어요’', RR(0) == '@1:20 ' and toast().startswith('@1:20 — 이 영상(0:45)보다 뒤라'), [RR(0), toast()])
    eseed(''); page.click('#vw .vw-memo'); page.wait_for_timeout(200); page.keyboard.type('@0:20'); ime(['ㄱ', '가'], '가'); page.wait_for_timeout(200); h0 = RR(0); leave(); h1 = RR(0)
    check('한글을 시각 바로 뒤에 붙여 쓰면(조합) 그대로 두어 조합을 건드리지 않음 → 메모에서 나올 때 단추', h0 == '@0:20가' and h1 == '[0:20]|가', [h0, h1])
    eseed(''); page.click('#vw .vw-memo'); page.wait_for_timeout(200); page.keyboard.type('@0:25')
    cdp.send('Input.dispatchKeyEvent', {'type': 'rawKeyDown', 'windowsVirtualKeyCode': 229, 'nativeVirtualKeyCode': 229, 'key': 'Unidentified', 'code': ''}); cdp.send('Input.insertText', {'text': ' '}); cdp.send('Input.dispatchKeyEvent', {'type': 'keyUp', 'windowsVirtualKeyCode': 229, 'key': 'Unidentified'}); page.wait_for_timeout(250)
    i0 = RR(0); leave(); i1 = RR(0)
    check('자판이 조합으로 넣은 띄어쓰기(누른 키 229 — 폰 자판)에는 그대로 → 메모에서 나올 때 단추', i0 == '@0:25 ' and i1 == '[0:25]| ', [i0, i1])
    eseed('여기'); shape(False); eol(0); page.keyboard.type(' @0:30'); page.wait_for_timeout(150); leave()
    check('작은 창: 아무것도 안 치고 창 머리(영상 이름 줄)를 눌러도 전처럼 단추', RR(0) == '여기 |[0:30]', RR(0))
    W("Watch.close()"); page.wait_for_timeout(300)
    leak = [u for u in H.YT['embeds'] if key in u or 'forigin' in u or '%23' in u or '#' in u] + [x for x in ylog() if key in json.dumps(x)]
    check('시험 내내: 유튜브로 간 주소 어디에도 영상함 열쇠 없음 · 영상 칸 말고 유튜브로 간 청 없음', len(H.YT['embeds']) >= 8 and not leak and H.YT['other'] == [], [len(H.YT['embeds']), leak[:2], H.YT['other'][:2]])
    gd = open(os.path.join(os.path.dirname(__file__), '..', '..', 'js', 'guide.js'), encoding='utf-8').read()
    check('안내 줄에 ‘메모에 서식’(v4.11) · 글자로 친 @시각은 띄어쓰기에 바로 단추(v4.11.3)', '<b>메모에 서식</b>(v4.11)' in gd and '<b>보면서 메모</b>(v4.10)' in gd and '쓰고 <b>띄어쓰기</b>(또는 <kbd>Enter</kbd>)를 치면 바로 ▶ 링크' in gd)
    check('화면 오류 없음', not errs, errs[:4])

    # ---------- ⑥-나 편집기를 불러오지 못하면 전처럼 글만 ----------
    c4 = b.new_context(viewport={'width': 1200, 'height': 800}); install_routes(c4); c4.add_init_script(HOOK); p4 = c4.new_page(); P4 = p4.evaluate
    c4.route(re.compile(r'.*/js/ed/editor\.js.*'), lambda route: route.abort())
    p4.goto(URL); p4.wait_for_timeout(1500)
    Z4 = P4("Canvas.curZone().id"); P4(seed_js(Z4)); p4.wait_for_timeout(400)
    P4("Watch.open('wv1')"); p4.wait_for_timeout(1500)
    st = P4("(() => { const m = document.querySelector('#vw .vw-memo'); return [!!Watch.memoEd, m.getAttribute('contenteditable'), m.textContent, [...m.querySelectorAll('.vb-ts')].map(e => e.textContent), document.querySelector('#vw .vw-bar').hidden]; })()")
    check('편집기를 불러오지 못하면: 전처럼 글만 쓰는 칸(시각은 ▶ 단추 · 서식 줄 없음)', st == [False, 'plaintext-only', '@0:30 첫 장면\n둘째 줄 우산', ['@0:30'], True], st)
    p4.click('#vw .vw-memo'); p4.keyboard.press('Control+End'); p4.keyboard.type(' 글만'); p4.wait_for_timeout(900)
    H.yt_set(p4, t=42); p4.wait_for_timeout(650); p4.click('#vw .vw-now'); p4.wait_for_timeout(300); p4.keyboard.press('Escape'); p4.wait_for_timeout(400)
    check('→ 쓰기 · ‘@ 지금 시각’(@0:42 글로) · 저장이 전처럼', P4("S.items.wv1.memo") == '@0:30 첫 장면\n둘째 줄 우산 글만 @0:42 ' and 'mat' not in P4("S.items.wv1"), P4("S.items.wv1.memo"))
    c4.close()

    # ---------- ⑩ 폰 ----------
    c2 = b.new_context(viewport={'width': 390, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=AND_UA); install_routes(c2); c2.add_init_script(HOOK); p2 = c2.new_page(); e2 = []
    p2.on('pageerror', lambda e: e2.append(str(e))); p2.on('console', lambda mm: e2.append(mm.text) if mm.type == 'error' else None)
    P = p2.evaluate
    p2.goto(URL); p2.wait_for_timeout(1500)
    ZP = P("Canvas.curZone().id"); P(seed_js(ZP)); p2.wait_for_timeout(500)
    P("Watch.open('wv1')"); p2.wait_for_timeout(700); ed_up(p2)
    g = P("(() => { const R = s => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }; const t = document.querySelector('#vw .wr-tools'); return { vw: R('#vw'), mbox: R('#vw .vw-mbox'), bar: R('#vw .vw-bar'), memo: R('#vw .vw-memo'), fit: [t.clientWidth, t.scrollWidth, t.className, getComputedStyle(t).touchAction], n: document.querySelectorAll('#vw .vw-bar [data-tool]').length }; })()")
    check('폰: 작은 창은 화면 위쪽에 폭 가득 · 메모 상자(서식 줄 + 글 칸)가 화면 안 · 서식 줄은 옆으로 밀어 보는 줄(잘린 쪽은 옅게)', g['vw'][:3] == [8, 8, 374] and g['vw'][1] + g['vw'][3] <= 760 and g['mbox'][3] >= 104 and g['memo'][3] >= 60 and g['fit'][1] > g['fit'][0] and 'ovr' in g['fit'][2] and g['fit'][3] == 'pan-x' and g['n'] == 13, g)
    n0 = len(H.YT['log']); p2.tap('#vw .vw-ed .r.lk >> nth=0'); p2.wait_for_timeout(300)
    check('폰: ▶ 0:30을 누르면 그 장면으로 · 메모에 커서를 두지 않음(자판이 올라오지 않게)', [list(x) for x in H.YT['log'][n0:]] == [['seek', YT1, 30], ['play', YT1]] and P(INM) is False, [H.YT['log'][n0:], P(INM)])
    H.yt_set(p2, t=207); p2.wait_for_timeout(650); p2.tap('#vw .vw-now'); p2.wait_for_timeout(300)
    check('폰: @ 지금 시각 → 맨 끝 새 줄에 시각 링크', P(MP) == '@0:30 첫 장면\n둘째 줄 우산\n@3:27 ', P(MP))
    P("window.__vsel(1, 0, 2)"); p2.wait_for_timeout(300); p2.tap('#vw .vw-bar [data-tool="b"]'); p2.wait_for_timeout(1100)
    check('폰: 글자를 고르고 서식 줄의 ‘굵게’', P("Watch.memoEd.blocks[1].runs[0]") == {'b': True, 't': '둘째'} and P("!!S.items.wv1.mat"), P("Watch.memoEd.blocks[1].runs"))
    P("document.activeElement && document.activeElement.blur()"); p2.wait_for_timeout(200)
    p2.tap('#vw [data-big]'); p2.wait_for_timeout(400)
    g = P("(() => { const R = s => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }; return { vw: R('#vw'), pl: R('#vw .vw-pl'), side: R('#vw .vw-side'), mbox: R('#vw .vw-mbox'), fs: getComputedStyle(document.querySelector('#vw .vw-ed')).fontSize }; })()")
    check('폰: 크게 = 화면 가득(위 영상 · 아래 메모) · 글자 14.5px', g['vw'] == [0, 0, 390, 760] and g['pl'][1] < g['side'][1] and g['mbox'][3] > 300 and g['fs'] == '14.5px', g)
    p2.tap('#vw [data-close]'); p2.wait_for_timeout(300)
    cm = P(f"(() => {{ const m = document.querySelector('{WB('wv1')} .vb-memo'); return [m.classList.contains('vb-rich'), m.querySelectorAll('.blk').length]; }})()")
    check('폰: 닫기 · 저장됨 · 판의 메모 칸은 서식으로', not P("Watch.isOpen()") and P("S.items.wv1.memo") == '@0:30 첫 장면\n둘째 줄 우산\n@3:27 ' and cm == [True, 3], [P("S.items.wv1.memo"), cm])
    p2.tap(f"{WB('wv1')} .vb-memo .blk >> nth=1"); p2.wait_for_timeout(700); ed_up(p2)
    check('폰: 서식 있는 메모를 누르면 보기 창', P("Watch.isOpen() && Watch.id === 'wv1'") and [x[3].get('autoplay') for x in [list(y) for y in H.YT['log']] if x[0] == 'new'][-1] == 0)
    check('폰 화면 오류 없음', not e2, e2[:3])
    c2.close()
    b.close(); srv.shutdown(); srv.server_close()
print('ALL PASS' if ok else 'SOME FAIL')
sys.exit(0 if ok else 1)
