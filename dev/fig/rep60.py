# 영상함 그림 도구(dev/fig) — v5.2.1 · v6.0 보고 그림: Delete로 지우기 · 타임라인(날마다 매듭 + 달력 두 줄 · 스크랩존 종류별)
# 쓰는 법: cd dev/fig && python3 rep60.py → /tmp/vbox-fig/out/
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from pic52 import portrait
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont

OUT = '/tmp/vbox-fig/out'
THUMBS = [('craftAAAAA1', 'craft'), ('rofanCCCCC3', 'rofan'), ('jazzBBBBBB2', 'jazz'), ('clicheDDDD4', 'cliche'), ('rainEEEEEE5', 'rain'), ('hookFFFFFF6', 'hook')]
AT = r"""window.__at = (n, h, m) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); d.setHours(h, m || 0, 0, 0); return +d; };"""
SEED = r"""() => { const at = window.__at; const Z = Canvas.curZone().id;
  const v = (vid, t, ch, c, ex) => Object.assign({ kind: 'video', zone: Z, x: 24, y: 24, w: 300, h: 268, z: 1, hidden: false, vid, url: 'https://www.youtube.com/watch?v=' + vid, title: t, channel: ch, dur: '18:20', memo: '', createdAt: c }, ex || {});
  tx(null, put => {
    put('items', 'v1', v('craftAAAAA1', '3막 구조 — 미드포인트 잡는 법', '작법 연구소', at(0, 14, 20), { x: 24, y: 24 }));
    put('box', 'bx1', { id: 'bx1', vid: 'rofanCCCCC3', kind: 'video', url: 'https://www.youtube.com/watch?v=rofanCCCCC3', title: '로판 1화 첫 문장 분석', channel: '웹소설 읽는 밤', dur: '24:05', at: at(0, 9, 5) });
    put('items', 'v3', v('clicheDDDD4', '회귀물 클리셰 모음', '장르 사전', at(1, 21, 14), { x: 344, y: 24 }));
    put('items', 'v4', v('rainEEEEEE5', '빗소리 2시간 — 집중용', '소리 상점', at(1, 9, 3), { x: 664, y: 24, dur: '2:00:00' }));
    put('items', 'v5', v('hookFFFFFF6', '첫 화 후킹 대사 10', '작법 연구소', at(3, 16, 40), { x: 24, y: 320 }));
    put('items', 'v6', v('jazzBBBBBB2', '로맨스 BGM 재즈', '음악', at(6, 11, 5), { x: 344, y: 320, dur: '3:02:11' }));
    put('items', 'v7', v('rofanCCCCC3', '악역 영애 분석', '웹소설 읽는 밤', at(8, 23, 30), { x: 664, y: 320 }));
    put('items', 'v8', v('clicheDDDD4', '계약 결혼 클리셰', '장르 사전', at(9, 13, 12), { x: 984, y: 320 }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render(); }"""
SCRAP = r"""async ([por]) => { const at = window.__at;
  App.setSpace('scrap'); await new Promise(r => setTimeout(r, 600));
  const Z = Canvas.curZone().id;
  await Store.putBlob('gpor1', { data: por, w: 600, h: 800, type: 'image/png', name: '주인공 시안', at: Date.now() });
  const L = (id, url, t, c, x) => put => put('items', id, { kind: 'link', zone: Z, x, y: 24, w: 300, h: 220, z: 1, hidden: false, url, title: t, desc: '', image: '', icon: '', memo: '', createdAt: c });
  tx(null, put => {
    L('L1', 'https://namu.wiki/w/%EB%A1%9C%EB%A7%A8%EC%8A%A4%20%ED%8C%90%ED%83%80%EC%A7%80', '로맨스 판타지 — 장르 정리', at(0, 15, 2), 24)(put);
    L('L2', 'https://ko.wikipedia.org/wiki/%EB%B9%85%ED%86%A0%EB%A6%AC%EC%95%84_%EC%8B%9C%EB%8C%80', '빅토리아 시대 옷차림', at(0, 11, 40), 344)(put);
    put('items', 'I1', { kind: 'image', zone: Z, x: 664, y: 24, w: 300, h: 360, z: 1, hidden: false, name: '주인공 시안', memo: '', blob: 'gpor1', iw: 600, ih: 800, ow: 600, oh: 800, createdAt: at(0, 13, 18) });
    put('items', 'F1', { kind: 'file', zone: Z, x: 24, y: 300, w: 300, h: 64, z: 1, hidden: false, name: '1권 플롯.pdf', size: 482113, type: 'application/pdf', ext: 'pdf', path: 'files/x1', url: 'https://example.com/plot.pdf', state: 'ok', memo: '', createdAt: at(0, 10, 7) });
    put('items', 'D2', { kind: 'doc', zone: Z, x: 344, y: 420, w: 300, h: 220, z: 1, hidden: false, name: '남주 대사 노트', prev: '“그대가 원한다면, 이 성을 통째로.”', chars: 412, createdAt: at(1, 22, 30) });
  }, { quiet: true, raw: true });
  App.render(); }"""
HIDE = "#toast,.toast{display:none!important}"
CAP = """([t, x, y, c]) => { let st = document.getElementById('mk-cap-css'); if (!st) { st = document.createElement('style'); st.id = 'mk-cap-css'; st.textContent = '.mk-cap{position:fixed;z-index:9990;font:700 14px/1 var(--font-gm);color:var(--ink-2);background:var(--paper);border:1px solid var(--line-2);border-radius:999px;padding:6px 12px;box-shadow:var(--shadow)}.mk-cap.b{color:var(--acc-a);border-color:color-mix(in srgb,var(--acc-a) 45%,var(--line-2))}.mk-key{position:fixed;z-index:9990;font:700 15px/1 var(--font-gm);color:#242321;background:#fff;border:1.5px solid #b9b3a7;border-bottom-width:4px;border-radius:9px;padding:9px 14px 7px;box-shadow:0 3px 10px rgba(0,0,0,.12)}'; document.head.appendChild(st); }
  const e = document.createElement('div'); e.className = c === 'key' ? 'mk-key' : 'mk-cap' + (c ? ' ' + c : ''); e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); }"""
CLEAR = "() => document.querySelectorAll('.fx-n, .fx-leg, .fx-ring, .mk-cap, .mk-key').forEach(e => e.remove())"

def stack(paths, out, gap=0, bg=(247, 245, 240)):
    ims = [Image.open(p) for p in paths]
    W = max(i.width for i in ims); H = sum(i.height for i in ims) + gap * (len(ims) - 1)
    im = Image.new('RGB', (W, H), bg); y = 0
    for i in ims: im.paste(i, (0, y)); y += i.height + gap
    im.save(out); return out

def run(pw):
    b, ctx, page, errs, srv = launch(pw, width=1000, height=820, scale=2)
    install(ctx, {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS})
    page.goto(URL); page.wait_for_timeout(1800); page.evaluate(AT)
    page.evaluate(SEED); page.wait_for_timeout(1500)
    W = page.evaluate; R = lambda s: rect(page, s)
    # ── v5.2.1 그림: 이름 줄을 눌러 고르고 Delete → 휴지통 · 알림 되돌리기(두 위젯만 보이게)
    W("() => document.querySelectorAll('#toast, .toast').forEach(e => e.classList.remove('on'))")
    W("([c]) => { const s = document.createElement('style'); s.id = 'mk-only'; s.textContent = c; document.head.appendChild(s); }", ['#st-inner .wbw:not([data-wb="v1"]):not([data-wb="v3"]){visibility:hidden!important}.secband .lab,.wbnav{visibility:hidden}.secband{border-top-color:transparent!important}'])
    page.click('#st-inner .wbw[data-wb="v3"] .wbw-h', position={'x': 120, 'y': 14}); page.wait_for_timeout(400)
    A = R('#st-inner .wbw[data-wb="v1"]'); B = R('#st-inner .wbw[data-wb="v3"]'); H = R('#st-inner .wbw[data-wb="v3"] .wbw-h')
    x0, x1 = A['x'] - 16, B['x'] + B['w'] + 150
    W(CAP, ['누르기 전', A['x'], A['y'] - 42, ''])
    W(CAP, ['Delete', B['x'] + B['w'] + 30, B['y'] + B['h'] / 2 - 20, 'key'])
    anno(page, [(1, H['x'] + H['w'] - 104, H['y'] - 4), (2, B['x'] + B['w'] + 62, B['y'] + B['h'] / 2 + 36)])
    page.wait_for_timeout(250)
    shot(page, '/tmp/vbox-fig/r1a.png', {'x': x0, 'y': A['y'] - 54, 'width': x1 - x0, 'height': A['h'] + 54 + 16})
    W(CLEAR)
    page.keyboard.press('Delete'); page.wait_for_timeout(700)
    W(f"() => {{ const t = document.getElementById('toast'); Object.assign(t.style, {{ top: '{A['y'] + A['h'] + 22}px', bottom: 'auto', left: '{A['x']}px', right: 'auto', transform: 'none', transition: 'none' }}); }}")
    page.mouse.move(A['x'] + 60, A['y'] + A['h'] + 40); page.wait_for_timeout(300)   # 마우스를 올려 두면 알림이 안 사라짐
    T = R('#toast')
    W(CAP, ['누른 뒤 — 판에서 사라지고 휴지통으로(빈 자리)', A['x'], A['y'] - 42, 'b'])
    anno(page, [(3, T['x'] + T['w'] + 22, T['y'] + T['h'] / 2)], {'x': A['x'], 'y': T['y'] + T['h'] + 22, 'w': x1 - x0 - 40, 'head': '판에서 누른 위젯 + Delete = 지우기',
        'rows': [(1, '위젯 이름 줄을 한 번 눌러 고름(파란 테)'), (2, 'Delete(맥 키보드는 delete) — 레이어 끄기(X)가 아니라 지우기 · 휴지통에 30일'),
                 (3, '아래 알림의 ‘되돌리기’ 또는 Ctrl+Z로 그 자리에 되살아남')]})
    ring(page, B['x'], B['y'], B['w'], B['h'])
    page.wait_for_timeout(250)
    L = R('.fx-leg')
    shot(page, '/tmp/vbox-fig/r1b.png', {'x': x0, 'y': A['y'] - 54, 'width': x1 - x0, 'height': L['y'] + L['h'] + 16 - (A['y'] - 54)})
    W(CLEAR)
    stack(['/tmp/vbox-fig/r1a.png', '/tmp/vbox-fig/r1b.png'], f'{OUT}/v5.2.1 그림 - Delete로 지우기.png', gap=12)
    print('v521', x1 - x0)
    W("() => { const t = document.getElementById('toast'); t.removeAttribute('style'); t.classList.remove('on'); document.getElementById('mk-only').remove(); }")
    page.keyboard.press('Control+z'); page.wait_for_timeout(700)
    W("Canvas.select(null)")

    # ── v6.0 그림 1: 타임라인 한눈에
    W("([c]) => { const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s); }", [HIDE])
    page.click('#toc [data-tl]'); page.wait_for_timeout(1400)
    page.set_viewport_size({'width': 860, 'height': 1120}); page.wait_for_timeout(500)
    W("([c]) => { const s = document.createElement('style'); s.id = 'mk-t1'; s.textContent = c; document.head.appendChild(s); }", ['.tl-day:not(.today){visibility:hidden}'])
    tile = R('#toc [data-tl]'); cal = R('.tl-cal'); knot = R('.tl-day.today .tl-knot')
    card = R('.tl-day.today .vb-card[data-card="v1"]'); at = R('.tl-day.today .vb-card[data-card="v1"] .tl-at')
    bxc = R('.tl-day.today .vb-card[data-card="bx1"]'); bpill = R('.tl-day.today .vb-card[data-card="bx1"] .vb-cw'); chips = R('.tl-chips'); cells = R('.tl-calg')
    nums = [(1, tile['x'] + tile['w'] - 6, tile['y'] + 4), (2, cells['x'] - 14, cells['y'] + cells['h'] * .62), (3, knot['x'] - 14, knot['y'] - 12),
            (4, at['x'] + at['w'] / 2, at['y'] - 18), (5, bpill['x'] + bpill['w'] + 18, bpill['y'] + bpill['h'] / 2), (6, chips['x'] - 16, chips['y'] + chips['h'] / 2)]
    anno(page, nums, {'x': card['x'], 'y': card['y'] + card['h'] + 18, 'w': 860 - card['x'] - 28, 'head': '타임라인 — 날마다 담은 것',
        'rows': [(1, '왼쪽 차례 ‘공용’의 <b>타임라인</b> — 차례는 그대로'), (2, '달력 두 줄 = 고른 주 + 그다음 주 · 날 칸에 그날 담은 것'),
                 (3, '날마다 매듭 하나 · 새 날이 위'), (4, '카드 — 담은 시각 · 소분류 › 탭(글 쪽을 누르면 판의 그 자리)'),
                 (5, '상자에 담아 둔 영상도 그날에 ‘상자’로'), (6, '영상함 · 스크랩존 바꿔 보기')]})
    page.wait_for_timeout(300)
    leg = R('.fx-leg')
    clip = {'x': 0, 'y': 108, 'width': 860, 'height': leg['y'] + leg['h'] + 18 - 108}
    shot(page, f'{OUT}/v6.0 그림 1 - 타임라인.png', clip); print('t1', clip)
    W("() => document.getElementById('mk-t1').remove()"); page.set_viewport_size({'width': 1000, 'height': 820}); page.wait_for_timeout(400)
    W(CLEAR)

    # ── v6.0 그림 2: 둘째 줄의 날을 누르면 그 주가 위 줄로
    page.click('.tl-nav [data-w="-1"]'); page.wait_for_timeout(500); page.mouse.move(4, 400); page.wait_for_timeout(200)
    k = W("(() => { const c = [...document.querySelectorAll('.tl-calg .tl-c')].slice(7).filter(x => x.classList.contains('has') && !x.classList.contains('today')); return (c[0] || [...document.querySelectorAll('.tl-calg .tl-c.today')][0]).dataset.k; })()")
    cal = R('.tl-cal'); cell = R(f'.tl-c[data-k="{k}"]')
    W(f"() => document.querySelector('.tl-c[data-k=\"{k}\"]').style.boxShadow = 'inset 0 0 0 2.5px #C8372D'")
    W(CAP, ['누르기 전 — ‹ 한 번: 지난주 + 이번 주', cal['x'] + 160, cal['y'] + 10, ''])
    anno(page, [(1, cell['x'] + cell['w'] + 2, cell['y'] + cell['h'] * .62)])
    page.wait_for_timeout(250)
    c1 = {'x': cal['x'] - 14, 'y': cal['y'] - 8, 'width': cal['w'] + 28, 'height': cal['h'] + 11}
    W("() => { document.querySelector('.tl-days').style.visibility = 'hidden'; }")
    shot(page, '/tmp/vbox-fig/r2a.png', c1)
    W("() => { document.querySelector('.tl-days').style.visibility = ''; }")
    W(CLEAR); W(f"() => document.querySelector('.tl-c[data-k=\"{k}\"]') && (document.querySelector('.tl-c[data-k=\"{k}\"]').style.boxShadow = '')")
    page.click(f'.tl-c[data-k="{k}"]'); page.wait_for_timeout(1400); page.mouse.move(4, 400); page.wait_for_timeout(200)
    cal = R('.tl-cal'); cell = R(f'.tl-c[data-k="{k}"]'); sec = R(f'.tl-day[data-k="{k}"] .tl-dh'); secn = R(f'.tl-day[data-k="{k}"] .tl-dh .n')
    W(CAP, ['누른 뒤 — 그 주가 위 줄 + 그다음 주', cal['x'] + 160, cal['y'] + 10, 'b'])
    row1 = R('.tl-calg .tl-c')
    anno(page, [(2, row1['x'] - 14, row1['y'] + row1['h'] / 2), (3, secn['x'] + secn['w'] + 20, secn['y'] + secn['h'] / 2)])
    page.wait_for_timeout(250)
    c2 = {'x': cal['x'] - 14, 'y': cal['y'], 'width': cal['w'] + 28, 'height': (sec['y'] + sec['h'] + 10) - cal['y']}
    shot(page, '/tmp/vbox-fig/r2b.png', c2)
    W(CLEAR)
    W("() => { document.body.insertAdjacentHTML('beforeend', '<div id=\"lgbox\" style=\"position:fixed;left:0;top:0;width:1000px;height:170px;background:#F7F5F0;z-index:9000\"></div>'); }")
    anno(page, [], {'x': 14, 'y': 10, 'w': int(c1['width']) - 40, 'head': '달력 — 고른 주를 기준으로 그다음 주까지(딱 반으로 나누지 않음)',
        'rows': [(1, '둘째 줄의 날을 누르면'), (2, '그 주가 위 줄로 올라오고 둘째 줄은 그다음 주'), (3, '아래 목록은 그날로 굴러가 이름이 반짝 · 아래를 굴리면 달력도 따라옴 · ‘오늘’ = 처음으로')]})
    page.wait_for_timeout(250)
    L = R('.fx-leg')
    shot(page, '/tmp/vbox-fig/r2c.png', {'x': 0, 'y': 0, 'width': c1['width'], 'height': L['y'] + L['h'] + 12})
    W("() => document.getElementById('lgbox').remove()"); W(CLEAR)
    stack(['/tmp/vbox-fig/r2a.png', '/tmp/vbox-fig/r2b.png', '/tmp/vbox-fig/r2c.png'], f'{OUT}/v6.0 그림 2 - 둘째 줄의 날을 누르면.png', gap=10)
    print('t2', c1, c2)

    # ── v6.0 그림 3: 스크랩존은 날 안에서 종류별로(머리 띠 + 오늘)
    page.click('.tl-nav .tl-today'); page.wait_for_timeout(900)
    page.set_viewport_size({'width': 1000, 'height': 1400}); page.wait_for_timeout(400)
    page.evaluate(SCRAP, [portrait()]); page.wait_for_timeout(1600)
    if W("M.space()") != 'scrap': page.click('.tl-chips button[data-sp="scrap"]')
    page.wait_for_timeout(1200)
    W("document.getElementById('vbtl').scrollTop = 0"); page.wait_for_timeout(500)
    hd = R('.tl-h'); chips = R('.tl-chips'); day = R('.tl-day.today'); tin = R('.tl-in')
    kl = W("(() => { const e = document.querySelector('.tl-day.today .tl-kind .tl-kl'), r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; })()")
    c2nd = R('.tl-day.today .tl-kind .tl-grid .vb-card:nth-child(2)')
    lx = c2nd['x'] + c2nd['w'] + 30
    anno(page, [(1, chips['x'] - 16, chips['y'] + chips['h'] / 2), (2, kl['x'] + kl['w'] + 18, kl['y'] + kl['h'] / 2)],
         {'x': lx, 'y': c2nd['y'] + 6, 'w': tin['x'] + tin['w'] - lx - 24, 'head': '스크랩존 타임라인',
          'rows': [(1, '위 칩 ‘스크랩존’'), (2, '날 안에서 링크 · 그림 · 파일 · 문서 · 유튜브가 따로(종류 이름 + 수)'), ('', '<span class="s">카드는 영상함과 같음 — 글 쪽을 누르면 판의 그 자리</span>')]})
    page.wait_for_timeout(300)
    x0, x1 = tin['x'] + 14, tin['x'] + tin['w'] - 10
    shot(page, '/tmp/vbox-fig/r3a.png', {'x': x0, 'y': hd['y'] - 12, 'width': x1 - x0, 'height': hd['h'] + 24})
    shot(page, '/tmp/vbox-fig/r3b.png', {'x': x0, 'y': day['y'] - 10, 'width': x1 - x0, 'height': day['h'] + 18})
    stack(['/tmp/vbox-fig/r3a.png', '/tmp/vbox-fig/r3b.png'], f'{OUT}/v6.0 그림 3 - 스크랩존은 종류별로.png', gap=6)
    print('t3', x1 - x0, day['h'])
    print('errs', errs[:4])
    b.close(); srv.shutdown()

with sync_playwright() as pw:
    run(pw)
