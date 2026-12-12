# 물음 그림 v5-3 — 남은 메모 칸(링크 · 그림 · 파일): 가 ★ 창에서
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from pic1 import V, MOCK
from playwright.sync_api import sync_playwright

EXTRA = r"""
#vw .vw-pl.mk-lc{background:var(--paper);aspect-ratio:auto;display:flex;flex-direction:column;border-bottom:1px solid var(--line)}
#vw .vw-pl.mk-lc .ban{height:118px;position:relative;overflow:hidden}
#vw .vw-pl.mk-lc .ban > *{position:absolute;inset:0;width:100%;height:100%}
#vw .vw-pl.mk-lc .tx{padding:10px 14px 12px;display:flex;flex-direction:column;gap:3px}
#vw .vw-pl.mk-lc .tx b{font:700 14px/1.4 var(--font-gm);color:var(--ink)}
#vw .vw-pl.mk-lc .tx p{margin:0;font-size:12.5px;line-height:1.5;color:var(--ink-2)}
#vw .vw-pl.mk-lc .tx span{font-size:11.5px;color:var(--acc-a)}
.mk-rich{white-space:normal!important;display:block!important;-webkit-line-clamp:unset!important}
.mk-rich ul{margin:0;padding-left:17px}
.mk-rich li{margin:0}
.mk-rich li::marker{color:var(--ink-3)}
.mk-big{position:absolute;right:6px;top:4px;width:24px;height:24px;border-radius:7px;border:1px solid var(--line-2);background:var(--paper);display:flex;align-items:center;justify-content:center;color:var(--ink-2);box-shadow:var(--shadow)}
.mk-big svg{width:14px;height:14px}
.wbw[data-wb="L1"] .vb-note{position:relative}
.vb-tip{display:none!important}
.secband .lab,.wbw-zlab,.vb-zlab{visibility:hidden}
"""

if __name__ == '__main__':
    thumbs = { v[0]: make_thumb(v[0], PALETTES[v[5]]) for v in V }
    with sync_playwright() as pw:
        b, ctx, page, errs, srv = launch(pw, width=1000, height=920, scale=2)
        install(ctx, thumbs)
        page.goto(URL); page.wait_for_timeout(1800)
        ZV = page.evaluate("Canvas.curZone().id")
        page.evaluate(f"""tx(null, put => {{ put('items', 'wv', {{ kind: 'video', zone: '{ZV}', x: 24, y: 24, w: 300, h: 268, z: 1, hidden: false, vid: '{V[0][0]}', kind2: 'video', url: 'https://www.youtube.com/watch?v={V[0][0]}', title: '웹소설 플랫폼별 독자층 한눈에 보기', tguess: false, channel: '', dur: '1:00', thumb: null, memo: '', createdAt: Date.now() - 9000, by: null }}); }}, {{ quiet: true, raw: true }}); App.render();""")
        page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(900)
        ZS = page.evaluate("Canvas.curZone().id")
        page.evaluate(f"""tx(null, put => {{
          put('items', 'L1', {{ kind: 'link', zone: '{ZS}', x: 24, y: 24, w: 300, h: 236, z: 2, hidden: false, url: 'https://brunch.co.kr/@novelist/128', title: '웹소설 플랫폼별 독자층 한눈에 보기', desc: '카카오페이지 · 네이버 시리즈 · 리디 — 연령대와 선호 장르를 표로 정리', image: '', icon: '', memo: '리디 독자 = 로판 비중 높음\\n카카오 = 남성향 판타지', createdAt: Date.now() - 5000, by: null }});
          put('items', 'L2', {{ kind: 'link', zone: '{ZS}', x: 24, y: 284, w: 300, h: 40, z: 3, hidden: false, url: 'https://www.joara.com/best', title: '조아라 베스트', desc: '', image: '', icon: '', memo: '', createdAt: Date.now() - 3000, by: null }});
        }}, {{ quiet: true, raw: true }}); Undo.stack.length = 0; App.render();""")
        page.wait_for_timeout(1200)
        page.evaluate("([css]) => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }", [MOCK + EXTRA])
        # 보기 창을 열고(영상 메모 편집기 그대로) 링크용 모양으로 바꿈
        page.evaluate("Watch.edit('wv')"); page.wait_for_timeout(2500)
        L1 = rect(page, '.wbw[data-wb="L1"]')
        page.evaluate("""([x, y]) => {
          const vw = document.getElementById('vw'); const w = S.items.L1;
          vw.style.left = x + 'px'; vw.style.top = y + 'px';
          vw.querySelector('.wbl-h b').textContent = w.title;
          const fav = s => s.replace(/<img[^>]*>/, '').replace('class="vb-fav"', 'class="vb-fav none"');
          vw.querySelector('.wbl-ic').innerHTML = fav(Scrap.iconHtml(w));
          vw.querySelector('[data-out]').title = '링크 열기(새 탭)';
          const pl = vw.querySelector('.vw-pl'); pl.className = 'vw-pl mk-lc';
          pl.innerHTML = `<div class="ban">${fav(Scrap.lthHtml(w))}</div><div class="tx"><b>${w.title}</b><p>${w.desc}</p><span>brunch.co.kr/@novelist/128</span></div>`;
          const tools = vw.querySelector('.vw-tools'); tools.querySelector('.vw-now').style.display = 'none'; tools.querySelector('small').textContent = '링크를 보면서 메모';
        }""", [L1['x'] + L1['w'] + 36, L1['y'] - 8])
        page.wait_for_timeout(400)
        # 메모 쓰기 — 목록 둘 + 한 줄, ‘로판’ 굵게
        page.click('#vw .vw-memo'); page.wait_for_timeout(300)
        page.keyboard.press('Control+a'); page.keyboard.press('Delete')
        page.click('#vw .vw-bar button[title="불릿 목록"]'); page.wait_for_timeout(200)
        page.keyboard.type('리디 독자 = 로판 비중 높음'); page.keyboard.press('Enter')
        page.keyboard.type('카카오 = 남성향 판타지'); page.keyboard.press('Enter'); page.keyboard.press('Enter')
        page.keyboard.type('기획서 ‘독자층’ 칸에 옮기기')
        page.wait_for_timeout(300)
        page.evaluate("""() => { const root = document.querySelector('#vw .vw-memo'); const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
          while ((n = tw.nextNode())) { const i = n.data.indexOf('로판'); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 2); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } } return false; }""")
        page.wait_for_timeout(200)
        page.keyboard.press('Control+b'); page.wait_for_timeout(300)
        page.evaluate("""() => { const root = document.querySelector('#vw .vw-memo'); const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n, last = null;
          while ((n = tw.nextNode())) { if (n.data.includes('옮기기')) last = n; } if (last) { const r = document.createRange(); r.setStart(last, last.data.length); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } }""")
        page.wait_for_timeout(300)
        # 판의 메모 칸 — 서식 그대로(읽기만) + 마우스를 올리면 ‘창으로’ 단추
        page.mouse.move(5, 5); page.wait_for_timeout(200)
        page.evaluate(r'''() => { const vw = document.getElementById('vw'); const w = S.items.L1; vw.querySelector('.wbl-h b').textContent = w.title; vw.querySelector('.wbl-ic').innerHTML = Scrap.iconHtml(w).replace(/<img[^>]*>/, '').replace('class="vb-fav"', 'class="vb-fav none"'); }''')
        page.evaluate("""() => { const m = document.querySelector('.wbw[data-wb="L1"] .vb-memo'); m.classList.add('mk-rich'); m.innerHTML = '<ul><li>리디 독자 = <b>로판</b> 비중 높음</li><li>카카오 = 남성향 판타지</li></ul>';
          m.parentElement.insertAdjacentHTML('beforeend', `<span class="mk-big" id="mk-big" title="창으로 쓰기">${Icons.ui('full')}</span>`); }""")
        page.wait_for_timeout(300)
        vw = rect(page, '#vw'); bar = rect(page, '#vw .vw-bar'); big = rect(page, '#vw [data-big]'); mb = rect(page, '#mk-big'); memo = rect(page, '.wbw[data-wb="L1"] .vb-memo'); pl = rect(page, '#vw .vw-pl')
        L2 = rect(page, '.wbw[data-wb="L2"]')
        legend = {
            'x': L1['x'], 'y': L2['y'] + L2['h'] + 22, 'w': L1['w'] + 20,
            'head': '메모 칸 — 가 ★ 창에서',
            'rows': [
                (1, '링크 · 그림 · 파일 메모에 마우스 → 오른쪽 위 ‘창으로’ → ②'),
                (2, '영상 ‘보면서 메모’와 같은 창 — 위는 그 링크 · 그림 · 파일, 아래는 메모'),
                (3, '서식 줄(영상 메모와 같은 도구 열셋) · / 메뉴'),
                (4, '크게 보기'),
                ('', '<span class="s">판의 메모 칸 = 서식 그대로(누르면 이 창)</span>'),
                ('', '<b>나</b> 그 자리에서 — 판의 메모 칸이 바로 편집기(글 위젯처럼)'),
                ('', '<b>다</b> 지금 그대로 — 글만'),
            ]}
        anno(page, [
            (1, mb['x'] - 18, mb['y'] + mb['h'] / 2),
            (2, pl['x'] + pl['w'] - 22, pl['y'] + 22),
            (3, bar['x'] - 14, bar['y'] + bar['h'] / 2),
            (4, big['x'] - 18, big['y'] + big['h'] / 2),
        ], legend)
        page.wait_for_timeout(300)
        leg = rect(page, '.fx-leg')
        bottom = max(leg['y'] + leg['h'], vw['y'] + vw['h']) + 18
        x0 = L1['x'] - 18; right = vw['x'] + vw['w'] + 18
        top = min(L1['y'], vw['y']) - 16
        clip = { 'x': x0, 'y': top, 'width': right - x0, 'height': bottom - top }
        print('clip', clip)
        shot(page, '/tmp/vbox-fig/v5-3.png', clip)
        print(errs[:5])
        b.close(); srv.shutdown()
