# 영상함 그림 도구(dev/fig) — v5.1 보고 그림 셋(링크 · 그림 · 파일 메모를 창에서). 쓰는 법: cd dev/fig && python3 rep51.py [1 2 3] → /tmp/vbox-fig/out/
import os, sys, io, re, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = '/tmp/vbox-fig/out'

def art(kind, W, H):
    """대표 그림 · 그림 위젯에 쓸 가짜 그림(사진 대신 — 덩어리 그림)"""
    im = Image.new('RGB', (W, H), (0, 0, 0)); d = ImageDraw.Draw(im)
    if kind == 'og':   # 링크 대표 그림 — 표 모양 안내 그림(밝은 종이 · 막대)
        for y in range(H):
            t = y / H; d.line([(0, y), (W, y)], fill=(int(246 - 10 * t), int(238 - 14 * t), int(226 - 18 * t)))
        cols = [(214, 120, 96), (122, 150, 196), (150, 178, 132)]
        bx = int(W * 0.12); bw = int(W * 0.16)
        for i, (c, hh) in enumerate(zip(cols, [0.55, 0.38, 0.47])):
            x = bx + i * int(bw * 1.45); top = int(H * (0.82 - hh))
            d.rounded_rectangle([x, top, x + bw, int(H * 0.82)], radius=10, fill=c)
        d.line([(int(W * 0.08), int(H * 0.82)), (int(W * 0.92), int(H * 0.82))], fill=(120, 110, 100), width=3)
        for i in range(4):
            y = int(H * (0.2 + i * 0.12)); d.rounded_rectangle([int(W * 0.66), y, int(W * 0.9), y + int(H * 0.05)], radius=6, fill=(225, 214, 200))
    else:   # 그림 위젯 — 표지 시안(노을 · 달 · 언덕)
        for y in range(H):
            t = y / H; d.line([(0, y), (W, y)], fill=(int(250 - 70 * t), int(196 - 90 * t), int(170 - 30 * t)))
        d.ellipse([int(W * 0.62), int(H * 0.14), int(W * 0.8), int(H * 0.14) + int(W * 0.18)], fill=(255, 244, 222))
        d.polygon([(0, int(H * 0.78)), (int(W * 0.3), int(H * 0.58)), (int(W * 0.62), int(H * 0.8)), (0, H)], fill=(96, 70, 92))
        d.polygon([(int(W * 0.35), H), (int(W * 0.7), int(H * 0.66)), (W, int(H * 0.76)), (W, H)], fill=(70, 52, 78))
        im = im.filter(ImageFilter.GaussianBlur(1.2))
        d = ImageDraw.Draw(im)
        try:   # 한글 글꼴(없으면 글자 없이)
            f = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 60, index=1)
            d.text((int(W * 0.08), int(H * 0.1)), '달빛 계약', fill=(70, 44, 66), font=f)
        except Exception: pass
    bio = io.BytesIO(); im.save(bio, 'PNG'); return bio.getvalue()

OG = art('og', 1200, 630)
COVER = art('cover', 900, 600)

SEED = r"""async ([cover]) => {
  App.setSpace('scrap'); await new Promise(r => setTimeout(r, 600));
  const Z = Canvas.curZone().id, now = Date.now();
  await Store.putBlob('gcov1', { data: cover, w: 900, h: 600, type: 'image/png', name: '표지 시안', at: now });
  tx(null, put => {
    put('items', 'L1', { kind: 'link', zone: Z, x: 24, y: 24, w: 300, h: 268, z: 2, hidden: false, url: 'https://brunch.co.kr/@novelist/128', title: '웹소설 플랫폼별 독자층 한눈에 보기', desc: '카카오페이지 · 네이버 시리즈 · 리디 — 연령대와 선호 장르를 표로 정리했어요', image: 'https://img.example.com/og1.png', icon: '', memo: '리디 독자 = 로판 비중 높음\n카카오 = 남성향 판타지', createdAt: now - 6000, by: null });
    put('items', 'L2', { kind: 'link', zone: Z, x: 24, y: 316, w: 300, h: 120, z: 3, hidden: false, url: 'https://www.joara.com/best', title: '조아라 베스트', desc: '', image: '', icon: '', memo: '성인 비중 높음 — 장르 표에 더하기', createdAt: now - 5000, by: null });
    put('items', 'I1', { kind: 'image', zone: Z, x: 348, y: 24, w: 300, h: 294, z: 4, hidden: false, name: '표지 시안', memo: '배경 톤 더 따뜻하게', blob: 'gcov1', iw: 900, ih: 600, ow: 900, oh: 600, createdAt: now - 3000, by: null });
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render();
}"""
HIDE = '#toast,.toast{display:none!important}.secband .lab{visibility:hidden}.vb-tip{display:none!important}'

def boot(pw, w=1000, h=820):
    b, ctx, page, errs, srv = launch(pw, width=w, height=h, scale=2)
    ctx.route(re.compile(r'https://img\.example\.com/.*'), lambda route: route.fulfill(status=200, content_type='image/png', body=OG))
    ctx.route(re.compile(r'https://[^/]+/favicon\.ico'), lambda route: route.abort())
    page.goto(URL); page.wait_for_timeout(1800)
    import base64
    page.evaluate(SEED, ['data:image/png;base64,' + base64.b64encode(COVER).decode()]); page.wait_for_timeout(1400)
    page.evaluate("([c]) => { const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s); }", [HIDE])
    page.wait_for_timeout(4200)   # 사이트 그림이 안 열리면 첫 글자 표(4초)
    return b, page, errs, srv

def write_memo(page, rows, bold):
    """창의 메모를 비우고 — 목록 rows + 굵게(bold 낱말)"""
    page.click('#vw .vw-memo'); page.wait_for_timeout(250)
    page.keyboard.press('Control+a'); page.keyboard.press('Control+a'); page.keyboard.press('Delete'); page.wait_for_timeout(200)
    for i, (kind, t) in enumerate(rows):
        if kind == 'li' and (i == 0 or rows[i - 1][0] != 'li'): page.click('#vw .vw-bar button[data-tool="bullet"]'); page.wait_for_timeout(150)
        page.keyboard.type(t)
        if i < len(rows) - 1:
            page.keyboard.press('Enter')
            if kind == 'li' and rows[i + 1][0] != 'li': page.keyboard.press('Enter')
    page.wait_for_timeout(250)
    if bold:
        page.evaluate("""(w) => { const root = document.querySelector('#vw .vw-memo'); const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
          while ((n = tw.nextNode())) { const i = n.data.indexOf(w); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + w.length); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } } return false; }""", bold)
        page.wait_for_timeout(150); page.keyboard.press('Control+b'); page.wait_for_timeout(250)
    page.evaluate("""() => { const root = document.querySelector('#vw .vw-memo'); const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n, last = null; while ((n = tw.nextNode())) if (n.data.trim()) last = n; if (last) { const r = document.createRange(); r.setStart(last, last.data.length); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } }""")
    page.wait_for_timeout(1300)

def pic1(pw):
    b, page, errs, srv = boot(pw, 1060, 820)
    page.evaluate("(() => { tx(null, put => ['L2', 'I1'].forEach(k => put('items', k, Object.assign({}, S.items[k], { hidden: true }))), { quiet: true, raw: true }); App.render(); })()"); page.wait_for_timeout(400)
    L1 = rect(page, '.wbw[data-wb="L1"]')
    page.evaluate("Watch.edit('L1')"); page.wait_for_timeout(2200)
    page.evaluate("([x, y]) => { const vw = document.getElementById('vw'); vw.style.left = x + 'px'; vw.style.top = y + 'px'; }", [L1['x'] + L1['w'] + 44, L1['y'] - 6])
    write_memo(page, [('li', '리디 독자 = 로판 비중 높음'), ('li', '카카오 = 남성향 판타지'), ('p', '기획서 ‘독자층’ 칸에 옮기기')], '로판')
    page.mouse.move(5, 5); page.wait_for_timeout(200)
    page.evaluate("(() => { const s = document.createElement('style'); s.textContent = '.wbw[data-wb=\"L1\"] .vb-mwin{opacity:1!important}'; document.head.appendChild(s); })()")   # 마우스를 올린 모습
    page.wait_for_timeout(300)
    vw = rect(page, '#vw'); bar = rect(page, '#vw .vw-bar'); big = rect(page, '#vw [data-big]'); mb = rect(page, '.wbw[data-wb="L1"] .vb-mwin'); card = rect(page, '#vw .vw-card'); sm = rect(page, '#vw .vw-tools small')
    legend = { 'x': L1['x'], 'y': L1['y'] + L1['h'] + 22, 'w': L1['w'] + 10, 'head': '링크 · 그림 · 파일 메모를 창에서',
        'rows': [
            (1, '메모 칸에 마우스 → 오른쪽 위 ‘창으로’'),
            (2, '위 = 그 링크 카드(누르면 새 탭)<br><span class="s">그림은 그 그림 · 파일은 이름 · 크기</span>'),
            (3, '아래 = 영상 메모와 같은 서식 줄 + 메모 — 쓰면 바로 저장'),
            (4, '크게 보기 — 왼쪽 카드 · 오른쪽 메모'),
            ('', '<span class="s">우클릭 ‘창에서 메모 쓰기’로도 열려요(폰 · 아이패드는 이름 줄을 길게)</span>'),
        ]}
    anno(page, [(1, mb['x'] - 18, mb['y'] + mb['h'] / 2), (2, card['x'] + card['w'] - 22, card['y'] + 22), (3, bar['x'] - 15, bar['y'] + bar['h'] / 2), (4, big['x'] - 17, big['y'] + big['h'] / 2)], legend)
    page.wait_for_timeout(300)
    leg = rect(page, '.fx-leg')
    top = min(L1['y'], vw['y']) - 14; bottom = max(leg['y'] + leg['h'], vw['y'] + vw['h']) + 16
    x0 = L1['x'] - 16; clip = { 'x': x0, 'y': top, 'width': vw['x'] + vw['w'] + 16 - x0, 'height': bottom - top }
    shot(page, f'{OUT}/v5.1 그림 1 - 창으로.png', clip); print('pic1', clip, errs[:3])
    b.close(); srv.shutdown()

def pic2(pw):
    b, page, errs, srv = boot(pw, 1000, 820)
    page.evaluate("(() => { tx(null, put => ['I1'].forEach(k => put('items', k, Object.assign({}, S.items[k], { hidden: true }))), { quiet: true, raw: true }); App.render(); })()"); page.wait_for_timeout(400)
    page.evaluate("Watch.edit('L1')"); page.wait_for_timeout(2200)
    write_memo(page, [('li', '리디 독자 = 로판 비중 높음'), ('li', '카카오 = 남성향 판타지')], '로판')
    page.evaluate("Watch.close()"); page.wait_for_timeout(900); page.mouse.move(990, 810); page.wait_for_timeout(400)
    L1 = rect(page, '.wbw[data-wb="L1"]'); L2 = rect(page, '.wbw[data-wb="L2"]'); m1 = rect(page, '.wbw[data-wb="L1"] .vb-memo'); m2 = rect(page, '.wbw[data-wb="L2"] .vb-memo')
    legend = { 'x': L1['x'] + L1['w'] + 58, 'y': L1['y'] + 40, 'w': 330, 'head': '판의 메모 칸',
        'rows': [
            (1, '서식을 넣은 메모 — 서식 그대로 보여요. 누르면 창이 열려 거기서 고쳐요'),
            (2, '서식 없는 메모 — 전처럼 그 자리에서 눌러 고쳐요'),
            ('', '<span class="s">창에서 쓴 글은 판 · 타래의 그 메모 칸에 바로 들어가요(찾기 · 전체 카드에도)</span>'),
        ]}
    anno(page, [(1, L1['x'] + L1['w'] + 22, m1['y'] + m1['h'] / 2), (2, L2['x'] + L2['w'] + 22, m2['y'] + m2['h'] / 2)], legend)   # 위젯 오른쪽 바깥 — 단추 · 글을 가리지 않게
    page.wait_for_timeout(300)
    leg = rect(page, '.fx-leg')
    top = L1['y'] - 16; bottom = max(L2['y'] + L2['h'], leg['y'] + leg['h']) + 18
    x0 = L1['x'] - 16; clip = { 'x': x0, 'y': top, 'width': leg['x'] + leg['w'] + 18 - x0, 'height': bottom - top }
    shot(page, f'{OUT}/v5.1 그림 2 - 판의 서식 메모.png', clip); print('pic2', clip, errs[:3])
    b.close(); srv.shutdown()

def pic3(pw):
    b, page, errs, srv = boot(pw, 1000, 960)
    page.evaluate("Watch.edit('I1')"); page.wait_for_timeout(2200)
    write_memo(page, [('li', '배경 톤 더 따뜻하게'), ('li', '제목 글씨는 달 쪽으로'), ('p', '2안과 비교해서 고르기')], '따뜻하게')
    page.evaluate("Watch.setBig(true)"); page.wait_for_timeout(700); page.mouse.move(990, 950); page.wait_for_timeout(300)
    vw = rect(page, '#vw'); memo = rect(page, '#vw .vw-mbox'); big = rect(page, '#vw [data-big]')
    vis = page.evaluate("""() => { const b = document.querySelector('#vw .vw-img img'); const r = b.getBoundingClientRect(); const ar = b.naturalWidth / b.naturalHeight; let w = r.width, h = r.width / ar; if (h > r.height) { h = r.height; w = h * ar; } return { x: r.x + (r.width - w) / 2, y: r.y + (r.height - h) / 2, w, h }; }""")
    legend = { 'x': vw['x'], 'y': vw['y'] + vw['h'] + 14, 'w': 430, 'head': '그림 메모 — 크게 보기',
        'rows': [
            (1, '왼쪽 = 그 그림 · 누르면 화면 가득 크게'),
            (2, '오른쪽 = 메모(서식 줄 · 쓰면 바로 저장)'),
            (3, '작게 보기 — 판 위 작은 창으로'),
        ]}
    anno(page, [(1, vis['x'] + vis['w'] - 22, vis['y'] + 22), (2, memo['x'] - 16, memo['y'] + 60), (3, big['x'] - 17, big['y'] + big['h'] / 2)], legend)
    page.wait_for_timeout(300)
    leg = rect(page, '.fx-leg')
    clip = { 'x': vw['x'] - 12, 'y': vw['y'] - 12, 'width': vw['w'] + 24, 'height': leg['y'] + leg['h'] + 14 - (vw['y'] - 12) }
    shot(page, f'{OUT}/v5.1 그림 3 - 그림 크게 보기.png', clip); print('pic3', clip, errs[:3])
    b.close(); srv.shutdown()

if __name__ == '__main__':
    which = sys.argv[1:] or ['1', '2', '3']
    with sync_playwright() as pw:
        if '1' in which: pic1(pw)
        if '2' in which: pic2(pw)
        if '3' in which: pic3(pw)
