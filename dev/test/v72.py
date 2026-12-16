# v7.2 시험 — 상자에 무엇이든(작가 12/15 16:08 ‘상자에도 기사나 사이트 등 영상 외의 요소 — 텍스트로만 된 메모도, 이미지도 · 스크랩존과 추후 만들 이야기존’)
#   ① 줄 갈래 넷 — 영상 · 링크 · 글 · 그림(data-t) · 이름 · 모양
#   ② 그림 줄 — 상자 칸에 그림 붙여넣기 · ‘그림’ 단추(여럿) · 상자에 끌어 놓기 · 그림은 저장소(blobs)에 · 줄 썸네일
#   ③ 놓기 — 영상함 판: 글은 놓이고(글 위젯) 링크 · 그림은 상자에 그대로(알림) · 끌기 그림 ‘no’ · 되돌리기 한 번
#   ④ 전부 놓기(섞임) — 영상함 판 = 영상 · 글만 · 스크랩존 판 = 넷 다(링크 위젯 · 같은 그림 · 글 위젯 · 영상) · 한 되돌리기
#   ⑤ 줄 메뉴 — 링크 열기 · 제목 · 글 고치기(여러 줄) · 그림 이름 · 영상함 판에서 링크 ‘놓기’는 흐림(스크랩존 판에만)
#   ⑥ 뺀 그림 줄의 그림 → 정리 표(gone) · 되돌리면 정리 표만 지움(sweep이 상자의 그림 줄도 셈)
#   ⑦ 찾기 · 타임라인(스크랩존 = 상자의 링크 · 그림 줄 · 영상함 = 영상 줄만) · 타래 ‘상자에서 고르기’ = 영상 줄만 · 유튜브 채우기는 영상 줄만
#   ⑧ 영상함 판 Ctrl+V 그림 → 알림 ‘상자에 담기’ · ⑨ 폰 — ‘그림’ 단추 · 글 붙여넣기
import os, sys, json, struct, zlib, base64
sys.path.insert(0, os.path.dirname(__file__))
from harness import URL, install_routes, _serve, paste, paste_box
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
def png(w, h, rgb):
    raw = b''.join(b'\x00' + bytes(rgb) * w for _ in range(h))
    ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw)) + ch(b'IEND', b'')
P1 = base64.b64encode(png(40, 30, (200, 120, 90))).decode(); P2 = base64.b64encode(png(20, 40, (90, 140, 200))).decode()
MKF = "const mkf = (b64, name) => { const bin = atob(b64); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new File([a], name, { type: 'image/png' }); };"
PASTE_IMG_BOX = "([b64, name]) => { " + MKF + " const dt = new DataTransfer(); dt.items.add(mkf(b64, name)); document.querySelector('#vbx textarea').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"
PASTE_IMG_BODY = "([b64, name]) => { " + MKF + " const dt = new DataTransfer(); dt.items.add(mkf(b64, name)); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"
DROP_BOX = "([b64, name]) => { " + MKF + " const dt = new DataTransfer(); dt.items.add(mkf(b64, name)); const h = document.querySelector('#vbx'); h.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true })); const on = h.classList.contains('vbx-dropon'); h.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })); return [on, h.classList.contains('vbx-dropon')]; }"
SEED = r"""() => { const now = Date.now();
  tx(null, put => { put('cats', 'cS', { name: '스크랩', space: 'scrap', order: 1024, createdAt: now }); put('pages', 'pS', { cat: 'cS', space: 'scrap', name: '열어 둔 창', icon: 'window', order: 1024, createdAt: now });
    put('tabs', 'tS', { page: 'pS', name: '기본', order: 1024, createdAt: now }); put('zones', 'zS', { tab: 'tS', name: '기본', order: 1024, createdAt: now }); }, { quiet: true, raw: true });
  Undo.stack.length = 0; App.render(); return Canvas.curZone().id; }"""
TOAST = "(() => { const t = document.getElementById('toast'); if (!t || !t.classList.contains('on')) return ''; const s = t.querySelector(':scope > span'); return (s ? s.textContent : t.textContent).trim(); })()"
ACTS = "[...document.querySelectorAll('#toast.on .tact')].map(b => b.textContent)"
HIDE = "document.getElementById('toast') && document.getElementById('toast').classList.remove('on')"
ROWS = "[...document.querySelectorAll('#vbx .vbx-r')].map(e => [e.dataset.t, e.querySelector('.vbx-t').textContent])"
KINDS = "M.boxRows().map(b => Box.typeOf(b)).sort()"
ITEMS = "(zid) => Object.values(S.items).filter(i => i.zone === zid && !i.trashed).map(i => i.kind).sort()"
MENU = "[...document.querySelectorAll('body > .menu button')].map(b => b.textContent.trim() + (b.classList.contains('dim') || b.disabled || b.getAttribute('aria-disabled') === 'true' ? '(흐림)' : ''))"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []; api = []
    # ---------- PC ----------
    ctx = b.new_context(viewport={'width': 1060, 'height': 900}, device_scale_factor=1); install_routes(ctx, api); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    ZV = W(SEED); page.wait_for_timeout(400)
    W("Box.open(true)"); page.wait_for_timeout(500)

    # ① 줄 갈래 넷
    paste_box(page, 'https://youtu.be/dQw4w9WgXcQ'); page.wait_for_timeout(300)
    paste_box(page, '로판 표지 경향 https://example.com/cover'); page.wait_for_timeout(300)
    paste_box(page, '회귀 여주 첫 대사\n“이번엔 내가 먼저 떠나요.”'); page.wait_for_timeout(300)
    W(PASTE_IMG_BOX, [P1, '노을.png']); page.wait_for_timeout(1200)
    st = W(ROWS)
    check('① 줄 갈래 넷(새것이 위) — 그림 · 글 · 링크 · 영상 · 이름(그림 이름 · 글 첫 줄 · 링크 제목 · 영상 제목)', [x[0] for x in st] == ['image', 'text', 'link', 'video'] and st[0][1] == '노을' and st[1][1] == '회귀 여주 첫 대사' and st[2][1] == '로판 표지 경향', st)
    st = W("(() => { const b = M.boxRows().find(x => x.kind === 'image'); const e = document.querySelector(`#vbx .vbx-r[data-id=\"${b.id}\"] .vb-th img`); return [!!b.blob, b.iw, b.ih, b.ow, b.oh, !!e && e.src.startsWith('data:image/jpeg'), Box.nameOf(b)]; })()")
    check('② 그림 붙여넣기 → 그림 줄(줄여서 저장소에 · 원래 크기 40×30) · 줄 썸네일', st == [True, 40, 30, 40, 30, True, '노을'], st)
    blob1 = W("M.boxRows().find(x => x.kind === 'image').blob")
    st = W(f"Store.getBlob('{blob1}').then(x => !!(x && x.data && x.data.startsWith('data:image/jpeg')))")
    check('② 그림은 저장소(blobs)에 — 다른 기기에서도 보임', st is True, st)
    with page.expect_file_chooser() as fc:
        page.click('#vbx [data-img]')
    fc.value.set_files([{ 'name': '표지 시안 A.png', 'mimeType': 'image/png', 'buffer': base64.b64decode(P1) }, { 'name': '표지 시안 B.png', 'mimeType': 'image/png', 'buffer': base64.b64decode(P2) }])
    page.wait_for_timeout(1500)
    st = [W(TOAST), sorted(b2['name'] for b2 in W("M.boxRows().filter(x => x.kind === 'image')"))]
    check('② ‘그림’ 단추 → 여럿 골라 그림 줄 둘 · 알림 ‘그림 2개를 상자에 담았어요’', st == ['그림 2개를 상자에 담았어요', ['노을', '표지 시안 A', '표지 시안 B']], st)
    st = W(DROP_BOX, [P2, '인물 참고.png']); page.wait_for_timeout(1200)
    check('② 상자에 그림 파일을 끌어 놓기 → 테(끄는 동안) · 그림 줄', st == [True, False] and '인물 참고' in [x['name'] for x in W("M.boxRows().filter(x => x.kind === 'image')")], [st, W(ROWS)[:2]])
    W(HIDE)

    # ③ 놓기 — 영상함 판
    link = W("M.boxRows().find(x => x.kind === 'link').id"); memo = W("M.boxRows().find(x => x.kind === 'text').id")
    W(f"Box.drop(['{link}'], '{ZV}', {{ x: 40, y: 60 }})"); page.wait_for_timeout(300)
    st = [W(TOAST), W(ACTS), W(f"!!S.box['{link}']"), W(ITEMS, ZV)]
    check('③ 영상함 판에 링크 줄 → 안 놓임 · 상자에 그대로 · 알림 ‘링크 1개는 스크랩존 · 이야기존 판에만 놓여요 — 상자에 그대로 둠’(v8.0 이야기존)', st == ['링크 1개는 스크랩존 · 이야기존 판에만 놓여요 — 상자에 그대로 둠', [], True, []], st)
    # 진짜 끌기 — 글 줄을 영상함 판 띠에
    rr = W(f"(() => {{ const r = document.querySelector('#vbx .vbx-r[data-id=\"{memo}\"]').getBoundingClientRect(); const z = document.querySelector('#st-inner .secband[data-sec=\"{ZV}\"]').getBoundingClientRect(); return [r.x + 30, r.y + 20, z.x + 200, z.y + 90]; }})()")
    page.mouse.move(rr[0], rr[1]); page.mouse.down(); page.mouse.move(rr[0] - 40, rr[1] + 10, steps=4); page.mouse.move(rr[2], rr[3], steps=8)
    gs = W("(() => { const g = document.querySelector('.vb-ghost'); return g ? [g.classList.contains('ok'), g.classList.contains('no')] : null; })()")
    page.mouse.up(); page.wait_for_timeout(400)
    st = [W(ITEMS, ZV), W(f"!!S.box['{memo}']"), W(TOAST), W(ACTS), W("(Object.values(S.items).find(i => i.kind === 'text') || {}).body")]
    check('③ 글 줄을 끌어 영상함 판에 → 끄는 동안 ‘ok’ · 글 위젯(본문 그대로) · 상자에서 빠짐 · 알림 + 되돌리기', gs == [True, False] and st == [['text'], False, '‘회귀 여주 첫 대사’를 ‘기본’에 놓았어요', ['되돌리기'], '회귀 여주 첫 대사\n“이번엔 내가 먼저 떠나요.”'], [gs, st])
    page.click('#toast .tact:has-text("되돌리기")'); page.wait_for_timeout(400)
    check('③ 되돌리기 한 번 → 글 위젯 없어지고 줄은 상자에', W(ITEMS, ZV) == [] and W(f"!!S.box['{memo}']"), [W(ITEMS, ZV), W(f"!!S.box['{memo}']")])
    rr = W(f"(() => {{ const r = document.querySelector('#vbx .vbx-r[data-id=\"{link}\"]').getBoundingClientRect(); const z = document.querySelector('#st-inner .secband[data-sec=\"{ZV}\"]').getBoundingClientRect(); return [r.x + 30, r.y + 20, z.x + 200, z.y + 90]; }})()")
    page.mouse.move(rr[0], rr[1]); page.mouse.down(); page.mouse.move(rr[0] - 40, rr[1] + 10, steps=4); page.mouse.move(rr[2], rr[3], steps=8)
    gs = W("(() => { const g = document.querySelector('.vb-ghost'); return g ? [g.classList.contains('ok'), g.classList.contains('no'), !!document.querySelector('#st-inner .secband.drop')] : null; })()")
    page.mouse.up(); page.wait_for_timeout(300)
    check('③ 링크 줄을 끌어 영상함 판 위에 → 끄는 그림 ‘no’(띠에 불 안 들어옴) · 놓아도 상자에 그대로', gs == [False, True, False] and W(f"!!S.box['{link}']") and W(ITEMS, ZV) == [], [gs, W(ITEMS, ZV)])
    W(HIDE)

    # ⑤ 줄 메뉴
    W(f"(() => {{ const e = document.querySelector('#vbx .vbx-r[data-id=\"{link}\"]'); const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('contextmenu', {{ bubbles: true, cancelable: true, clientX: r.x + 50, clientY: r.y + 10 }})); }})()"); page.wait_for_timeout(300)
    st = W(MENU); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('⑤ 링크 줄 메뉴(영상함) — ‘기본’에 놓기(흐림 · 스크랩존 판에만) · 열기(새 탭) · 제목 적기 · 여러 개 고르기 · 상자에서 빼기', len(st) == 5 and st[0].startswith('‘기본’에 놓기') and '(흐림)' in st[0] and st[1] == '열기(새 탭)' and st[2] == '제목 적기' and st[4] == '상자에서 빼기', st)
    W(f"(() => {{ const e = document.querySelector('#vbx .vbx-r[data-id=\"{memo}\"]'); const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('contextmenu', {{ bubbles: true, cancelable: true, clientX: r.x + 50, clientY: r.y + 10 }})); }})()"); page.wait_for_timeout(300)
    st = W(MENU)
    page.click('body > .menu button:has-text("글 고치기")'); page.wait_for_timeout(300)
    W("(() => { const t = document.querySelector('.backdrop textarea'); t.value = '회귀 여주 첫 대사(고침)\\n“이번엔 내가 먼저 떠나요.”\\n— 3화 끝'; t.dispatchEvent(new Event('input', { bubbles: true })); })()")
    page.click('.backdrop .ibtn.primary'); page.wait_for_timeout(300)
    check('⑤ 글 줄 메뉴 — ‘기본’에 놓기(영상함도 됨) · 글 고치기 → 여러 줄 창 · 고친 본문 · 이름(첫 줄)도', not st[0].endswith('(흐림)') and '글 고치기' in st and W(f"S.box['{memo}'].body") == '회귀 여주 첫 대사(고침)\n“이번엔 내가 먼저 떠나요.”\n— 3화 끝' and W(f"Box.nameOf(S.box['{memo}'])") == '회귀 여주 첫 대사(고침)', [st, W(f"S.box['{memo}'].body")])
    img0 = W("M.boxRows().find(x => x.kind === 'image' && x.name === '노을').id")
    W(f"(() => {{ const e = document.querySelector('#vbx .vbx-r[data-id=\"{img0}\"]'); const r = e.getBoundingClientRect(); e.dispatchEvent(new MouseEvent('contextmenu', {{ bubbles: true, cancelable: true, clientX: r.x + 50, clientY: r.y + 10 }})); }})()"); page.wait_for_timeout(300)
    page.click('body > .menu button:has-text("이름 바꾸기")'); page.wait_for_timeout(300)
    page.fill('.backdrop input', '노을 진 옥상'); page.click('.backdrop .ibtn.primary'); page.wait_for_timeout(300)
    check('⑤ 그림 줄 메뉴 — 이름 바꾸기', W(f"S.box['{img0}'].name") == '노을 진 옥상' and '노을 진 옥상' in [x[1] for x in W(ROWS)], W(ROWS))
    W(HIDE)

    # ④ 전부 놓기 — 영상함 판(영상 · 글만)
    n0 = len(W(KINDS))
    page.click('#vbx [data-all]'); page.wait_for_timeout(500)
    st = [W(ITEMS, ZV), W(KINDS), W(TOAST), W(ACTS)]
    check('④ 영상함 판 ‘전부 ‘기본’에’ → 영상 · 글만 놓임 · 링크 · 그림은 상자에 · 알림 하나 + 되돌리기', st[0] == ['text', 'video'] and st[1] == ['image', 'image', 'image', 'image', 'link'] and st[2] == '영상 1개 · 글 1개를 ‘기본’에 놓았어요 · 링크 1개 · 그림 4개는 스크랩존 · 이야기존 판에만 놓여요 — 상자에 그대로 둠' and st[3] == ['되돌리기'], st)
    page.click('#toast .tact:has-text("되돌리기")'); page.wait_for_timeout(400)
    check('④ 되돌리기 한 번 → 영상 · 글 위젯 없어지고 줄 다 돌아옴', W(ITEMS, ZV) == [] and len(W(KINDS)) == n0, [W(ITEMS, ZV), W(KINDS)])
    # 스크랩존 판(넷 다)
    page.click('#tabsx .ttab[data-t="scrap"]'); page.wait_for_timeout(700)
    zS = W("Canvas.curZone().id")
    check('④ 스크랩존으로 — 상자는 그대로(두 공간이 같은 상자)', zS == 'zS' and W("UI.box") and len(W(ROWS)) == n0, [zS, W("UI.box"), len(W(ROWS))])
    W(HIDE); page.click('#vbx [data-all]'); page.wait_for_timeout(700)
    st = [W(ITEMS, 'zS'), W(KINDS), W(TOAST), W(ACTS)]
    check('④ 스크랩존 판 ‘전부 ‘기본’에’ → 넷 다 놓임(영상 · 링크 · 글 · 그림) · 상자 빔 · 알림 하나', st[0] == ['image', 'image', 'image', 'image', 'link', 'text', 'video'] and st[1] == [] and st[2] == '영상 1개 · 링크 1개 · 글 1개 · 그림 4개를 ‘기본’에 놓았어요' and st[3] == ['되돌리기'], st)
    st = W(f"(() => {{ const im = Object.values(S.items).find(i => i.kind === 'image' && i.blob === '{blob1}'); const l = Object.values(S.items).find(i => i.kind === 'link'); const e = im && document.querySelector(`.wbw[data-wb=\"${{im.id}}\"]`); return [!!im && im.name, im && im.iw, im && im.h > 140, l && [l.url, l.title], !!e]; }})()")
    check('④ 그림 위젯은 같은 그림(저장소 그대로 · 다시 안 올림) · 이름 · 크기 · 링크 위젯은 주소 · 제목 그대로', st == ['노을 진 옥상', 40, True, ['https://example.com/cover', '로판 표지 경향'], True], st)
    page.wait_for_timeout(500)
    st = W(f"(() => {{ const im = Object.values(S.items).find(i => i.kind === 'image' && i.blob === '{blob1}'); const e = document.querySelector(`.wbw[data-wb=\"${{im.id}}\"] .vb-ith img`); return !!e && e.src.startsWith('data:image/jpeg'); }})()")
    check('④ 판의 그림 위젯에 그림이 보임', st is True, st)
    page.click('#toast .tact:has-text("되돌리기")') if W(ACTS) else W("undo()")
    page.wait_for_timeout(500)
    check('④ 되돌리기 한 번 → 넷 다 상자로', W(ITEMS, 'zS') == [] and len(W(KINDS)) == n0, [W(ITEMS, 'zS'), W(KINDS)])

    # ⑦ 찾기 · 타임라인 · 타래 · 채우기
    names = W("(() => { const P = Find.pool().filter(r => r.box); return ['고침', 'example', '옥상', 'Rick'].map(q => Find.filter(q, P).map(r => Find.titleOf(r))); })()")
    check('⑦ 찾기 — 상자의 글(본문) · 링크(주인 이름) · 그림(이름) · 영상도 찾힘', names[0] == ['회귀 여주 첫 대사(고침)'] and names[1] == ['로판 표지 경향'] and names[2] == ['노을 진 옥상'] and len(names[3]) == 1, names)
    W("Timeline.open(true)"); page.wait_for_timeout(900)
    st = W("[...document.querySelectorAll('.vb-card[data-box]')].map(c => (c.classList.contains('k-link') ? 'link' : c.classList.contains('k-image') ? 'image' : 'video')).sort()")
    check('⑦ 스크랩존 타임라인 — 상자의 링크 · 그림 줄이 ‘상자’ 카드로(글 · 영상은 안 보임)', st == ['image', 'image', 'image', 'image', 'link'], st)
    W("Timeline.open(false)"); page.click('#tabsx .ttab[data-t="main"]'); page.wait_for_timeout(600); W("Timeline.open(true)"); page.wait_for_timeout(900)
    st = W("[...document.querySelectorAll('.vb-card[data-box]')].length")
    check('⑦ 영상함 타임라인 — 상자의 영상 줄만', st == 1, st)
    W("Timeline.open(false)"); page.wait_for_timeout(400)
    check('⑦ 타래 ‘상자에서 고르기’는 영상 줄만(M.boxVids)', W("M.boxVids().map(b => b.vid)") == ['dQw4w9WgXcQ'], W("M.boxVids().map(b => b.vid)"))
    api.clear(); W("YTAPI.fillSoon && YTAPI.fillSoon(0)"); page.wait_for_timeout(1500)
    bad = [u for u in api if 'undefined' in u or 'id=&' in u or u.endswith('id=')]
    check('⑦ 유튜브 채우기는 영상 줄만(링크 · 글 · 그림 줄 id로 묻지 않음)', not bad, bad[:3])

    # ⑥ 뺀 그림 줄 — 정리 표
    W(HIDE); img2 = W("M.boxRows().find(x => x.kind === 'image' && x.name === '표지 시안 B')"); bid2 = img2['blob']
    page.click(f"#vbx .vbx-r[data-id=\"{img2['id']}\"] .vbx-x", force=True); page.wait_for_timeout(400)
    st = [W(f"!!S.box['{img2['id']}']"), W(f"Object.values(S.gone || {{}}).some(g => g.ref === 'b:{bid2}')"), W(TOAST)]
    check('⑥ 그림 줄 빼기 → 상자에서 빠지고 그 그림은 정리 표(gone)에 · 알림 + 되돌리기', st == [False, True, '‘표지 시안 B’를 상자에서 뺐어요'], st)
    W("undo()"); page.wait_for_timeout(400)
    W("Scrap.sweep()"); page.wait_for_timeout(800)
    st = [W(f"!!S.box['{img2['id']}']"), W(f"Object.values(S.gone || {{}}).some(g => g.ref === 'b:{bid2}')"), W(f"Store.getBlob('{bid2}').then(x => !!(x && x.data))")]
    check('⑥ 되돌리면 줄이 돌아오고 정리할 때(sweep) 정리 표만 지움 · 그림은 저장소에 그대로', st == [True, False, True], st)

    # ⑧ 영상함 판 Ctrl+V 그림
    W("Box.open(false)"); page.wait_for_timeout(300); W(HIDE); nimg = len([x for x in W(KINDS) if x == 'image'])
    page.mouse.move(600, 520); W(PASTE_IMG_BODY, [P1, 'image.png']); page.wait_for_timeout(300)
    st = [W(TOAST), W(ACTS)]
    check('⑧ 영상함 판 Ctrl+V 그림 → 판에는 안 놓임 · 알림 ‘그림이에요 — 영상함 판에는 영상만 놓여요’ + 상자에 담기', st == ['그림이에요 — 영상함 판에는 영상만 놓여요', ['상자에 담기']] and W(ITEMS, ZV) == [], st)
    page.click('#toast .tact:has-text("상자에 담기")'); page.wait_for_timeout(1200)
    st = [len([x for x in W(KINDS) if x == 'image']) - nimg, W("M.boxRows()[0].name"), W(TOAST), W(ACTS)]
    check('⑧ ‘상자에 담기’ → 그림 줄(이름 없는 ‘image’는 ‘그림’) · 알림 상자 열기 · 되돌리기', st == [1, '그림', '그림을 상자에 담았어요', ['상자 열기', '되돌리기']], st)
    ctx.close()

    # ---------- 폰 ----------
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True); install_routes(ctx); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('phone: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('phone: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1500)
    W("Box.open(true)"); page.wait_for_timeout(600)
    with page.expect_file_chooser() as fc:
        page.tap('#vbx [data-img]')
    fc.value.set_files([{ 'name': '참고 사진.png', 'mimeType': 'image/png', 'buffer': base64.b64decode(P1) }]); page.wait_for_timeout(1300)
    check('⑨ 폰 — ‘그림’ 단추 → 사진 고르기 → 그림 줄', W("M.boxRows().map(b => [Box.typeOf(b), b.name || ''])") == [['image', '참고 사진']], W("M.boxRows().map(b => [Box.typeOf(b), b.name || ''])"))
    paste_box(page, '폰에서 적은 장면 메모'); page.wait_for_timeout(400)
    check('⑨ 폰 — 글 붙여넣기 → 메모 줄', W("M.boxRows()[0].body") == '폰에서 적은 장면 메모', W("M.boxRows()[0]"))
    ctx.close()

    check('콘솔 오류 없음', not errs, errs[:5])
    b.close()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
