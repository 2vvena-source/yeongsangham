# 영상함 그림 도구(dev/fig) — v9.13 보고 그림(책 다듬기 2단계: 편집 화면 정돈 + 도장 칸의 테두리). 한 그림에 한 가지 · 번호 동그라미 · 범례는 그림 안(아래 띠).
# 쓰는 법(cd dev/fig): python3 rep913.py [번호 …] → /tmp/vbox-fig/out/v9.13 그림 NN - ….png   (책 속 글은 전부 지어낸 예시)
#   1 도장 칸의 테두리 — 켜고 끄기   2 편집 띠(단추만) · [완료]   3 쪽 꾸미기 — 종이 색 직접 고르기
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep911.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # rep911의 도구(shot · box · selz · add …)
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'v9.13 그림 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)
ZR_ = lambda W, zid: RJ(W, "(id) => [...document.querySelectorAll('.dx-pg.l .zb')].find(x => x.dataset.zid === id)", zid)
N = "(id, html, half) => Object.assign({ id, t: 'note', html, tone: 'y', tape: 1, tilt: 'l' }, half ? { w: 'half' } : {})"
ST = "(id, o) => Object.assign({ id, t: 'fill', k: 'none', h: 'm', w: 'half', st: [{ id: id + 's', s: 'b:s-done', x: .5, y: .5, z: 84, r: -8, c: '#B4523F' }] }, o || {})"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1180}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(15000)
    page.goto(URL); page.wait_for_timeout(1800); W(STYLE)
    W("App.setSpace('input')"); page.wait_for_timeout(900)
    z = W("Canvas.curZone().id"); w = W("(z) => Book.create(z, 'mag', { open: false, name: '손끝 수첩' })", z); page.wait_for_timeout(500)
    W("(w) => Book.open(w)", w); page.wait_for_timeout(800); page.click('.bk-fillsmp'); page.wait_for_timeout(900)
    page.click('.bk-zed'); page.wait_for_timeout(500); selz(page, 'l', 'f:say'); add(page, 'gap'); page.wait_for_timeout(300); W("(w) => Book.flush(w)", w); page.wait_for_timeout(300)   # 한 번 손대어 쪽을 조각으로 굳힘
    def lay(js, lead=True, edit=True):   # 왼쪽 쪽의 조각 줄을 갈아 끼움(이름 줄 · 리드만 남기고 예시 조각을)
        W("""async ([w, js, lead]) => { const b = await Book.load(w), e = b.ents[0], keep = e.z.filter(x => x.id === '@top' || (lead && x.id === 'f:mean')); const N = """ + N + """, ST = """ + ST + """; e.z = keep.concat((new Function('N', 'ST', 'return ' + js))(N, ST)); e.zx = ['f:body2', 'f:say'].concat(lead ? [] : ['f:mean']); delete b.pp; Book.close(); await Book.flush(w); Book.open(w); }""", [w, js, lead]); page.wait_for_timeout(1000)
        if edit: page.click('.bk-zed'); page.wait_for_timeout(500)
    def pgl(last, pad=10):   # 왼쪽 쪽 — 마지막 조각 아래까지만(빈 종이는 잘라 냄)
        r = R(W, '.dx-pg.l'); return [r[0] - pad, r[1] - pad, r[2] + pad, min(r[3] + pad, ZR_(W, last)[3] + 64)]

    # ---- 1 도장 칸의 테두리 — 켜고 끄기
    if want(1):
        lay("[{ id: 'h0', t: 'h2', html: '도장 칸의 테두리' }, N('a1', '말 대신 건네는 물건', 1), ST('f1'), { id: 'p1', t: 'p', html: '도장만 놓은 빈 칸은 테두리를 켜거나 끌 수 있다. 완료를 눌러도 편집에서 보던 그대로다.' }, N('a2', '눈을 피하는 쪽이 진다', 1), ST('f2', { bd: 0 })]", False)
        selz(page, 'l', 'f1'); page.wait_for_timeout(250); W("document.querySelector('.dx-pg.l').scrollTop = 0"); page.wait_for_timeout(200)
        T = lambda a: R(W, f'.zb.sel .zb-tools [data-zo="{a}"]'); bd, ft = T('fbd'), T('ftone'); f1, f2 = ZR_(W, 'f1'), ZR_(W, 'f2')
        shot(page, W, '01 - 도장 칸의 테두리', pgl('f2'),
             [(1, mid(bd)[0], bd[1] - 16), (2, f1[2] - 34, f1[3] - 30), (3, f2[2] - 34, mid(f2)[1]), (4, mid(ft)[0] - 8, ft[1] - 16)],
             ['<b>[테두리]</b> — 누를 때마다 켜지고 꺼져요(검게 눌린 모양 = 켜짐). 무늬가 ‘비움’인 칸에만 있어요',
              '<b>켠 모습</b> — 편집에서 보이는 그대로 평소 화면에도 보여요(전에는 편집에서만 보이고 완료하면 사라졌어요)',
              '<b>끈 모습</b> — 도장만 남아요',
              '<b>테두리 색</b> — 켜져 있을 때만: 먹색 · 포인트 · 옅게 · 직접 고르기'])

    # ---- 2 편집 띠(단추만) · [완료]
    if want(2):
        lay("[{ id: 'q1', t: 'quest', title: '3화 다시 쓰기', state: 'done', who: '나', due: '금요일', lv: '★★', reward: '고백 장면 완성', fail: '연재 한 주 밀림' }]", True, False)
        page.set_viewport_size({'width': 1060, 'height': 1180}); page.wait_for_timeout(500); page.click('.bk-zed'); page.wait_for_timeout(500)
        W("Zine.clear(); document.querySelector('.dx-pg.l').scrollTop = 0"); page.mouse.move(4, 4); page.wait_for_timeout(250)
        bar = R(W, '.bk-zbar'); en = R(W, '.bk-zend'); ad = R(W, '.bk-zadd'); un = R(W, '.bk-zundo'); q = ZR_(W, 'q1'); stc = RJ(W, "() => document.querySelector('.dx-pg.l .zq-st')"); d = R(W, '.dx.bk')
        shot(page, W, '02 - 편집 띠와 완료', [d[0] - 14, max(0, d[1] - 14), d[2] + 14, q[3] + 40],
             [(1, (ad[0] + un[2]) / 2, bar[3] + 16), (2, en[0] - 22, mid(en)[1]), (3, stc[0] - 22, mid(stc)[1])],
             ['<b>편집 띠</b> — 단추만 남겼어요(긴 설명은 지움). 단추에 마우스를 올리면 한 줄 설명이 떠요',
              '<b>[완료]</b> — 전에는 [끝]. 구분선 창 · 쪽 꾸미기 창 · 여러 개 고르기 · 상자 · 휴지통 · 사진 맞추기 · 틀 손보기의 단추도 같이 바꿨어요',
              '<b>상태 이름</b> — 의뢰 카드와 퀘스트 수첩의 ‘끝냄’도 ‘완료’로'])
        page.set_viewport_size({'width': 1400, 'height': 1180}); page.wait_for_timeout(500)

    # ---- 3 쪽 꾸미기 — 종이 색 직접 고르기
    if want(3):
        lay("[{ id: 'p1', t: 'p', html: '손이 먼저 나가고, 얼굴은 화면 밖에 있다. 독자는 표정을 보지 못한 채 그 손의 뜻을 스스로 정한다. 스스로 정한 뜻은 작가가 써 준 뜻보다 오래 남는다.', cols: 2 }, { id: 'q0', t: 'quote', html: '닿는 칸은 없다. 닿기 직전에서 끊고, 다음 쪽은 이미 빈 손이다.' }]")
        W("Zine.clear()"); page.click('.bk-zpaper'); page.wait_for_timeout(500); page.click('.zl-papers [data-p="~"]'); page.wait_for_timeout(450)
        page.fill('.pick .pk-hex', '#9C8FC4'); page.wait_for_timeout(150); page.fill('.pick .pk-pct', '32'); page.keyboard.press('Tab'); page.wait_for_timeout(350); page.mouse.move(4, 4)
        dg = RJ(W, "() => " + LAST); pk = R(W, '.pick'); own = R(W, '.zl-papers [data-p="~"]'); cr = R(W, '.zl-papers [data-p="cream"]'); al = R(W, '.pick .pk-al'); okb = R(W, '.pick .pk-ok'); pl = R(W, '.zl-papers')
        shot(page, W, '03 - 쪽 꾸미기 종이 색', [dg[0] - 60, min(dg[1], pk[1]) - 250, pk[2] + 40, max(dg[3], pk[3]) + 24],
             [(1, cr[0] - 6, cr[1] - 6), (2, own[2] - 2, own[1] - 6), (3, al[2] + 4, mid(al)[1]), (4, okb[2] + 12, okb[1] - 4), (5, pl[0] + 70, dg[3] - 38)],
             ['<b>기본 색 넷</b> — 기본 · 크림 · 안개 · 연분홍. 누르면 바로 바뀌어요',
              '<b>직접 고르기</b> — 사이트의 색상 선택기가 옆에 열려요',
              '<b>투명도</b> — 낮출수록 기본 종이가 비쳐 옅어져요',
              '<b>적용</b> — 고르는 동안에는 쪽에 비춰만 보이고, [적용]을 눌러야 정해져요(취소하면 그대로)',
              '<b>테두리</b>(가는 테 · 모서리 장식)는 없앴어요 — 테를 줬던 책은 테만 사라져요'])
        page.click('.pick .pk-cancel'); page.wait_for_timeout(300)
    b.close()
print('done')
