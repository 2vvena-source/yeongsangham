# v10 ‘책 짜임을 새로’ 설계 그림의 재료(12/27 16:00에 작가에게 보낸 그림 다섯 = plan1~5.jpg). 앱이 아니라 그림 — 진짜 책 화면(v9.16.2 무렵)을 띄워 그 위에 새 모습을 얹어 찍은 것. 차례: thumbs.py → thumbs2.py → final.py(A~E)
import sys, os, base64
os.environ['HD'] = '1'
H = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(H, 'mock.py'), encoding='utf-8').read().replace('height:838px', 'height:712px').split("\nwith sync_playwright() as pw:")[0]
exec(src)
SEND = '/tmp/v10'
P = {
 'A': ('01 - 새 쪽은 백지에서', [79, 16, 1378, 884], ['<b>쪽을 더하면 백지예요.</b> 이름 칸에 커서가 있고, 그냥 바로 써도 돼요', '<b>앞 쪽 복제</b> — 모양만, 또는 글까지. 복제한 뒤에는 서로 상관없는 쪽이에요', '<b>요즘 쓴 프리셋</b> — 누르면 그 모양으로 시작해요', '<b>프리셋 보관함</b> — 저장해 둔 것 전부', '무엇이든 하나 쓰거나 놓으면 이 안내는 사라져요']),
 'B': ('02 - 프리셋 보관함', [189, 50, 1268, 851], ['<b>탭</b> — 더하기 · 이름 바꾸기 · 지우기 · 끌어서 차례 바꾸기', '<b>그룹</b> — 탭 안에서 한 번 더 나누는 묶음. 탭과 똑같이 더하고 지우고 옮겨요', '<b>프리셋</b> — 실제 쪽 그대로의 작은 그림. 누르면 지금 쪽에 들어오고, 끌면 차례와 그룹이 바뀌어요', '<b>지금 보고 있는 쪽</b>을 그대로 프리셋으로 저장', '<b>우클릭</b> — 이름 바꾸기 · 모양 고치기 · 하나 더 · 다른 그룹으로 · 지우기']),
 'C': ('03 - 우클릭하면 그 자리에', [79, 60, 1378, 884], ['<b>누른 자리에 파란 선</b> — 바로 여기에 들어가요', '<b>넣을 것을 고르면</b> 그 자리에 생겨요. 편집을 켜지 않아도 돼요', '<b>프리셋에서 가져오기 · 이 쪽 복제 · 프리셋으로 저장</b>도 여기서']),
 'D': ('04 - 편집에서 여러 개를 한 번에', [79, 16, 1378, 700], ['<b>빈 곳에서 끌면</b> 네모 안의 것이 모두 골라져요(Shift+클릭으로 하나씩 더 · Ctrl+A로 전부)', '<b>고른 것을 한 번에</b> — 끌면 같이 움직이고, Delete로 같이 지워요', '마음에 든 쪽은 여기서 바로 <b>프리셋으로 저장</b>']),
 'E': ('05 - 새 책 고르기', [139, 94, 1318, 806], ['<b>실제 쪽 그대로의 그림</b>이라 무엇이 되는지 보고 골라요. 여기서 정하는 것은 목록의 모양과 첫 쪽의 프리셋뿐이고, 그다음 쪽부터는 전부 따로예요'])}
STAGE = """async ([img, w, legend]) => { document.querySelectorAll('#m-stage').forEach(x => x.remove()); const s = document.createElement('div'); s.id = 'm-stage'; s.style.cssText = `position:fixed;left:0;top:0;z-index:99999;width:${w}px;background:#ECEAE3;padding:0 0 22px;box-sizing:border-box;color:#23211d;font-family:var(--font-body)`; s.innerHTML = `<img src="${img}" style="display:block;width:${w}px"><div style="padding:18px 30px 0;display:grid;gap:10px">${legend.map((t, i) => `<div style="display:flex;gap:11px;align-items:flex-start;font:500 16px/1.5 var(--font-body);word-break:keep-all">${legend.length > 1 ? `<i style="flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#C4473A;color:#fff;font:700 13.5px/1 var(--font-body);font-style:normal">${i + 1}</i>` : ''}<span>${t}</span></div>`).join('')}</div>`; document.body.appendChild(s); await s.querySelector('img').decode(); await new Promise(r => setTimeout(r, 60)); return s.getBoundingClientRect().height; }"""
with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1456, 'height': 900}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page(); W = page.evaluate
    page.goto(URL); page.wait_for_timeout(1800); W("App.setSpace('scrap')"); page.wait_for_timeout(900); z = W("Canvas.curZone().id"); W(PIC); page.wait_for_timeout(500); W("t => { window.__th = t; }", TH); W("c => { const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s); }", CSS)
    for k in (sys.argv[1:] or 'ABCDE'):
        kk = 'plan' if k == 'D' else 'intro'; name, r, leg = P[k]
        w = W(f"([z, k]) => {{ const [t, e] = (({PAGES})())[k]; return Book.create(z, t, {{ open: false, name: '겨울 온실 사람들', ents: [e] }}); }}", [z, kk]); page.wait_for_timeout(350); W("(w) => { Book.open(w, { view: 'page' }); }", w); page.wait_for_timeout(900)
        if k == 'D': W("Book.zMode(true)"); page.wait_for_timeout(500)
        page.mouse.move(5, 5); page.wait_for_timeout(200); W(SCR[k]); page.wait_for_timeout(500)
        shot = page.screenshot(clip={'x': r[0], 'y': r[1], 'width': r[2] - r[0], 'height': r[3] - r[1]}); W("document.querySelectorAll('body > [class^=\"m-\"], body > svg.m-cur').forEach(x => x.remove()); Book.close();"); page.wait_for_timeout(250)
        wpx = r[2] - r[0]; h = W(STAGE, ['data:image/png;base64,' + base64.b64encode(shot).decode(), wpx, leg]); page.set_viewport_size({'width': 1456, 'height': int(h) + 40}); page.wait_for_timeout(400)
        page.screenshot(path=f'{SEND}/v10 설계 그림 {name}.png', clip={'x': 0, 'y': 0, 'width': wpx, 'height': h}); W("document.getElementById('m-stage').remove()"); page.set_viewport_size({'width': 1456, 'height': 900}); page.wait_for_timeout(300); print('saved', name)
    b.close()
