# v4.3 시험 — 스크랩존 타래(작가 12/9 16:14 ‘스크랩존에는 타래 추가하실 계획?’ · 21:27 ‘스크랩존 타래도 확장해주세요’ — 물음 그림 v43-question ★가)
#   ① 링크 위젯 우클릭 맨 위 알약 ‘타래로 이어 붙이기’(그 링크가 1장 · 창 · 판의 표지 = 사이트 띠) · 되돌리기 · 글 위젯에는 없음
#   ② 그림 위젯을 타래 위에 끌어 놓기 → 2장 · ③ 문서 · 파일도(문서 미리보기 글은 dprev · prev = 앞 장)
#   ④ 창: 매듭 번호 · ‘n장’ · 종류마다 그림 칸 · 작은 줄 · 문서 장은 메모 칸 없음 · ⑤ 그림 칸 — 그림 = 크게 보기(Esc는 그것만) · 문서 = 문서 창(닫으면 타래 창의 그 장)
#   ⑥ 문서 장을 고쳐도 차례가 그대로(dprev에 씀) · ⑦ 링크 칸: 아무 링크 + 유튜브 한 번에(되돌리기 한 번) · 링크 아닌 글 알림
#   ⑧ 창에 그림 · 파일 붙여넣기 · ⑨ ‘그림 · 파일’ 단추 · ⑩ ‘새 문서’(제목부터 · 닫으면 타래 창) · ⑪ 메모는 번호 없음 · 장 메뉴(종류마다)
#   ⑫ 이름 바꾸기 · ⑬ 판으로 꺼내기(링크 한 줄 크기 · 문서 prev 되돌림) · ⑭ 그림 장 지우기(정리 표) · 되돌리기
#   ⑮ 복사(문서 본문 새로 · 그림은 같은 그림) · ⑯ 레이어 창 · 전체 카드 · ⑰ 영상함 타래는 그대로(유튜브만 · 단추 없음) · ⑱ 새로고침 뒤 그대로 · 오류 없음
import os, sys, json, base64, struct, zlib
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
def png(w, h, rgb):
    raw = b''.join(b'\x00' + bytes(rgb) * w for _ in range(h))
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw)) + chunk(b'IEND', b'')
PNG = png(320, 200, (200, 120, 160)); PNG64 = base64.b64encode(PNG).decode()
MK = "const bin = atob(b64); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);"
PASTE_FILES = "([b64, text]) => { " + MK + " const dt = new DataTransfer(); dt.items.add(new File([a], '노을.png', { type: 'image/png' })); dt.items.add(new File([new Uint8Array(2048)], '요강.pdf', { type: 'application/pdf' })); if (text) dt.setData('text/plain', text); document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"
DATA = 'data:image/png;base64,' + PNG64

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=1000, scale=1)
    W = page.evaluate
    def rect(sel): return W(f"(() => {{ const e = document.querySelector({json.dumps(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }})()")
    WB = lambda wid: f'#st-inner .wbw[data-wb="{wid}"]'
    PG = lambda pid: f'.trl-dlg .trl-pg[data-pg="{pid}"]'
    toast = lambda: W("(document.querySelector('#toast') || {}).textContent || ''")
    win = lambda: W("!!document.querySelector('.trl-dlg')")
    kinds = lambda tid: W(f"Tarae.line('{tid}').map(p => p.kind)")
    mitems = lambda: W("[...document.querySelectorAll('body > .menu button[role=\"menuitem\"]')].map(b => (b.querySelector('span') || b).textContent.trim())")
    def menu(label): page.click(f'body > .menu button:has-text("{label}")'); page.wait_for_timeout(500)
    def closewin():
        if win(): page.click('.trl-dlg .dlg-x'); page.wait_for_timeout(400)
    def nomenu():
        if W("!!document.querySelector('body > .menu')"): page.keyboard.press('Escape'); page.wait_for_timeout(200)
    page.goto(URL); page.wait_for_timeout(1500)
    W("App.setSpace('scrap')"); page.wait_for_timeout(900)
    Z = W("Canvas.curZone().id")
    W(f"""(async () => {{ const z = {json.dumps(Z)};
      await Store.putBlob('gpic1', {{ data: {json.dumps(DATA)}, w: 320, h: 200, type: 'image/png', name: 'pic', at: 1 }});
      tx(null, put => {{
        put('items', 'lk1', {{ kind: 'link', zone: z, x: 24, y: 40, w: 300, h: 40, z: 1, hidden: false, url: 'https://brunch.co.kr/@writer/123', title: '연재 첫 화 후킹', desc: '', image: '', icon: '', memo: '첫 문장은 질문으로', createdAt: 1 }});
        put('items', 'im1', {{ kind: 'image', zone: z, x: 520, y: 40, w: 300, h: 300, z: 2, hidden: false, name: '남주 인상', memo: '귀가 빨개지는 쪽', blob: 'gpic1', iw: 320, ih: 200, ow: 1280, oh: 800, createdAt: 1 }});
        put('items', 'dc1', {{ kind: 'doc', zone: z, x: 24, y: 420, w: 320, h: 260, z: 3, hidden: false, name: '1화 플롯', prev: '처형대에서 눈을 뜬 황녀', chars: 11, at: 5, createdAt: 1 }});
        put('items', 'fl1', {{ kind: 'file', zone: z, x: 520, y: 420, w: 300, h: 40, z: 4, hidden: false, name: '공모전 요강.pdf', size: 1258291, type: 'application/pdf', ext: 'pdf', path: 'files/f1', url: 'https://example.com/f1.pdf', state: 'ok', memo: '', createdAt: 1 }});
        put('items', 'tx1', {{ kind: 'text', zone: z, x: 880, y: 420, w: 300, h: 180, z: 5, hidden: false, name: '', body: '메모 위젯', createdAt: 1 }});
      }}, {{ quiet: true }});
      await Store.putBody('dc1', {{ blocks: [{{ id: 'd1', type: 'p', runs: [{{ t: '처형대에서 눈을 뜬 황녀' }}] }}], chars: 11, at: 5 }});
      App.render(); }})()""")
    page.wait_for_timeout(900)

    # ① 링크 위젯 우클릭 — 맨 위 알약
    page.click(WB('lk1') + ' .wbw-h', button='right', position={'x': 40, 'y': 12}); page.wait_for_timeout(300)
    tm = W("(() => { const b = document.querySelector('body > .menu button[role=\"menuitem\"]'); return b ? [b.querySelector('span').textContent.trim(), b.classList.contains('vb-mpill')] : null; })()")
    check('링크 위젯 우클릭 맨 위 알약 ‘타래로 이어 붙이기’', tm == ['타래로 이어 붙이기', True], tm)
    menu('타래로 이어 붙이기'); page.wait_for_timeout(500)
    tid = W("(Object.values(S.items).find(i => i.kind === 'tarae') || {}).id")
    lk = W("S.items['lk1']")
    check('타래 위젯이 그 자리에 · 링크가 1장(zone 없음 · 메모 그대로)', bool(tid) and lk.get('tarae') == tid and not lk.get('zone') and lk.get('memo') == '첫 문장은 질문으로' and W(f"S.items['{tid}'].x") == 24, [tid, lk.get('zone')])
    check('알림 — ‘이 링크가 1장’', '이 링크가 1장' in toast(), toast())
    check('창이 열리고 링크 장 — 사이트 띠 · 작은 줄 = 사이트', win() and W(f"!!document.querySelector('{PG('lk1')} .trl-cover .vb-lban')") and W(f"document.querySelector('{PG('lk1')} .vb-ch').textContent") == 'brunch.co.kr', W(f"document.querySelector('{PG('lk1')} .vb-ch') && document.querySelector('{PG('lk1')} .vb-ch').textContent"))
    check('그림 칸 = 그 링크(새 탭)', W(f"document.querySelector('{PG('lk1')} .trl-cover').getAttribute('href')") == 'https://brunch.co.kr/@writer/123')
    check('창 이름 = 링크 제목 · 머리 ‘1장’', W("document.querySelector('.trl-dlg .vb-trn').textContent") == '연재 첫 화 후킹' and W("document.querySelector('.trl-dlg .trl-cnt').textContent") == '1장', W("document.querySelector('.trl-dlg .trl-cnt').textContent"))
    check('스크랩존 창 맨 아래 — ‘다음 장’ · 그림 · 파일 · 새 문서 · 메모 이어 쓰기', W("[...document.querySelectorAll('.trl-dlg .trl-add > .trl-addb')].map(b => b.dataset.a)") == ['add', 'up', 'doc', 'memo'], W("[...document.querySelectorAll('.trl-dlg .trl-add > .trl-addb')].map(b => b.dataset.a)"))
    closewin()
    check('판의 표지 = 사이트 띠 · ‘타래 · 1장’', W(f"!!document.querySelector('{WB(tid)} .vb-th .vb-lban')") and '타래 · 1장' in W(f"document.querySelector('{WB(tid)} .vb-trh').textContent"))
    W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 한 번 — 링크 위젯으로 · 타래 없음', W("S.items['lk1'].zone") == Z and not W(f"!!S.items['{tid}']"))
    W("redo()"); page.wait_for_timeout(500)
    check('다시 하기 — 타래 그대로', W(f"!!S.items['{tid}'] && S.items['lk1'].tarae === '{tid}'"))
    closewin()
    page.click(WB('tx1') + ' .wbw-h', button='right', position={'x': 40, 'y': 12}); page.wait_for_timeout(300)
    check('글 위젯 메뉴에는 ‘타래로 이어 붙이기’ 없음', '타래로 이어 붙이기' not in mitems(), mitems())
    nomenu()

    # ② 그림 위젯을 타래 위에 끌어 놓기
    W("Canvas.select(null)"); page.wait_for_timeout(100)
    h = rect(WB('im1') + ' .wbw-h'); t = rect(WB(tid))
    page.mouse.move(h[0] + 60, h[1] + 14); page.mouse.down(); page.mouse.move(h[0] + 80, h[1] + 40, steps=4)
    page.mouse.move(t[0] + t[2] / 2, t[1] + t[3] / 2, steps=10); page.wait_for_timeout(150)
    check('그림 위젯도 타래 위에서 진한 테 · 알약', W(f"document.querySelector('{WB(tid)}').classList.contains('drop')"))
    page.mouse.up(); page.wait_for_timeout(600)
    check('놓으면 2장(그림 장)', kinds(tid) == ['link', 'image'] and not W("S.items['im1'].zone"), kinds(tid))
    check('알림 ‘2장째’', '2장째' in toast(), toast())
    # ③ 문서 · 파일
    W(f"Tarae.absorb('dc1', '{tid}')"); W(f"Tarae.absorb('fl1', '{tid}')"); page.wait_for_timeout(400)
    d = W("S.items['dc1']")
    check('문서 장 — prev = 앞 장(그림) · 미리보기 글은 dprev', kinds(tid) == ['link', 'image', 'doc', 'file'] and d.get('prev') == 'im1' and d.get('dprev') == '처형대에서 눈을 뜬 황녀', [d.get('prev'), d.get('dprev')])
    check('글 위젯은 타래에 안 들어감', W(f"Tarae.absorb('tx1', '{tid}')") is False and W("S.items['tx1'].zone") == Z)

    # ④ 창
    W(f"Tarae.open('{tid}')"); page.wait_for_timeout(800)
    knots = W("[...document.querySelectorAll('.trl-dlg .trl-pg > .trl-knot')].map(k => k.textContent.trim())")
    check('매듭 번호 1–4 · 머리 ‘4장’', knots == ['1', '2', '3', '4'] and W("document.querySelector('.trl-dlg .trl-cnt').textContent") == '4장', knots)
    lay = W(f"(() => {{ const sh = document.querySelector('{PG('im1')} .trl-sheet').getBoundingClientRect(), cv = document.querySelector('{PG('im1')} .trl-cover').getBoundingClientRect(), tt = document.querySelector('{PG('im1')} .trl-title').getBoundingClientRect(); return [Math.round(sh.width), Math.round(cv.width), Math.round(cv.height), cv.top < tt.top]; }})()")
    check('나(작가 22:47) — 그림 장은 그림이 종이 폭 가득 맨 위 · 그 그림 비율(320 × 200)', lay[1] >= lay[0] - 2 and lay[3] and abs(lay[1] / lay[2] - 1.6) < 0.05, lay)
    lay2 = W(f"(() => {{ const cv = document.querySelector('{PG('lk1')} .trl-cover').getBoundingClientRect(), sh = document.querySelector('{PG('lk1')} .trl-sheet').getBoundingClientRect(); return [Math.round(sh.width), Math.round(cv.width)]; }})()")
    check('다른 장(링크)은 그대로 — 왼쪽 작은 그림 칸', lay2[1] < lay2[0] / 2, lay2)
    check('그림 장 — 그림 · ‘그림 · 1280×800’ · 메모', W(f"!!document.querySelector('{PG('im1')} .trl-cover img')") and W(f"document.querySelector('{PG('im1')} .vb-ch').textContent") == '그림 · 1280×800' and W(f"document.querySelector('{PG('im1')} .vb-tmemo').textContent") == '귀가 빨개지는 쪽')
    check('문서 장 — 첫 줄 그림 칸 · 메모 칸 없음 · ‘문서 · 11자’', W(f"document.querySelector('{PG('dc1')} .trl-cover .vb-dpage span').textContent") == '처형대에서 눈을 뜬 황녀' and not W(f"!!document.querySelector('{PG('dc1')} .vb-tmemo')") and W(f"document.querySelector('{PG('dc1')} .vb-ch').textContent") == '문서 · 11자')
    check('파일 장 — 종류 띠 · ‘PDF · 1.2MB’ · 새 탭', W(f"!!document.querySelector('{PG('fl1')} .trl-cover .vb-lban')") and W(f"document.querySelector('{PG('fl1')} .vb-ch').textContent") == 'PDF · 1.2MB' and W(f"document.querySelector('{PG('fl1')} .trl-cover').getAttribute('href')") == 'https://example.com/f1.pdf', W(f"document.querySelector('{PG('fl1')} .vb-ch').textContent"))
    # 링크 메모를 창에서 고침
    page.click(PG('lk1') + ' .vb-tmemo'); page.keyboard.press('End'); page.keyboard.type(' · 1화'); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('링크 장 메모 — 창에서 고침(Esc는 메모만)', W("S.items['lk1'].memo") == '첫 문장은 질문으로 · 1화' and win())
    # ⑤ 그림 칸 — 크게 보기
    page.click(PG('im1') + ' .trl-cover'); page.wait_for_timeout(400)
    check('그림 칸을 누르면 크게 보기', W("!!document.querySelector('.vb-lb')"))
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('Esc는 크게 보기만 닫음(타래 창 그대로)', not W("!!document.querySelector('.vb-lb')") and win())
    # 문서 칸 — 문서 창 · 닫으면 타래 창
    page.click(PG('dc1') + ' .trl-cover'); page.wait_for_timeout(1800)
    check('문서 칸 → 타래 창 닫히고 문서 창', not win() and W("Docs.current") == 'dc1' and W("!!document.querySelector('#cstage > .doc.vb-doc')"))
    check('문서 창 길 — ‘› 타래 ‘이름’’', '타래 ‘연재 첫 화 후킹’' in W("document.querySelector('#st-dpath').textContent"), W("document.querySelector('#st-dpath').textContent"))
    # ⑥ 문서 장을 고침 — 차례 그대로
    page.click('#st-dbody .bt'); page.keyboard.press('End'); page.keyboard.type(' — 열여섯의 봄'); page.wait_for_timeout(1800)
    W("Docs.editor && Docs.editor.flush && Docs.editor.flush()"); page.wait_for_timeout(600)
    d = W("S.items['dc1']")
    check('문서 장을 고쳐도 prev = 앞 장 · dprev에 새 글', d.get('prev') == 'im1' and '열여섯의 봄' in (d.get('dprev') or ''), [d.get('prev'), d.get('dprev')])
    check('차례 그대로', kinds(tid) == ['link', 'image', 'doc', 'file'])
    page.click('#cstage > .doc.vb-doc [data-a="close"]'); page.wait_for_timeout(900)
    check('문서 창을 닫으면 타래 창(그 장)', win() and W("Docs.current") is None and W(f"!!document.querySelector('{PG('dc1')}')"))
    check('문서 장 그림 칸도 새 글', '열여섯의 봄' in W(f"document.querySelector('{PG('dc1')} .trl-cover .vb-dpage span').textContent"))

    # ⑦ 링크 칸 — 아무 링크 + 유튜브(한 번에)
    page.click('.trl-dlg .trl-add [data-a="add"]'); page.wait_for_timeout(300)
    check('링크 칸 — ‘링크를 붙여넣으세요 — 유튜브는 영상 장’', '유튜브는 영상 장' in W("document.querySelector('.trl-dlg .vb-trin').placeholder"))
    W("""(() => { const i = document.querySelector('.trl-dlg .vb-trin'); i.focus(); const dt = new DataTransfer(); dt.setData('text/plain', '대사 쓰는 법 https://example.com/guide\\nhttps://youtu.be/dQw4w9WgXcQ'); i.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()""")
    page.wait_for_timeout(600)
    L = W(f"Tarae.line('{tid}').map(p => [p.kind, p.url || '', p.title || ''])")
    check('링크 장 + 영상 장이 끝에(제목은 그 줄 글)', [x[0] for x in L] == ['link', 'image', 'doc', 'file', 'link', 'video'] and L[4][1] == 'https://example.com/guide' and L[4][2] == '대사 쓰는 법', L)
    check('‘6장’ · 새 링크 장 그림 칸 = 사이트 띠', W("document.querySelector('.trl-dlg .trl-cnt').textContent").startswith('6장') and W("!!document.querySelector('.trl-dlg .trl-pg[data-k=\"link\"]:nth-last-of-type(1), .trl-dlg .trl-pg[data-k=\"link\"]')"))
    W("document.activeElement && document.activeElement.blur && document.activeElement.blur()"); W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 한 번에 둘 다 빠짐', kinds(tid) == ['link', 'image', 'doc', 'file'], kinds(tid))
    check('되돌린 뒤에도 링크 칸은 열린 채', W("!document.querySelector('.trl-dlg .vb-tradd').hidden"))
    page.fill('.trl-dlg .vb-trin', '그냥 글'); page.press('.trl-dlg .vb-trin', 'Enter'); page.wait_for_timeout(300)
    check('링크 아닌 글 — 알림(창 그대로)', '링크가 아니에요' in toast() and win(), toast())
    page.fill('.trl-dlg .vb-trin', 'https://example.com/a-b'); page.wait_for_timeout(700)
    check('치는 중에는 아무 링크가 저절로 들어가지 않음', len(kinds(tid)) == 4)
    page.press('.trl-dlg .vb-trin', 'Enter'); page.wait_for_timeout(500)
    check('Enter면 링크 장', kinds(tid)[-1] == 'link' and len(kinds(tid)) == 5, kinds(tid))
    lk2 = W(f"Tarae.line('{tid}')[4].id")
    check('붙여 만든 링크 장 — 꺼낼 크기(300 × 한 줄)', W(f"[S.items['{lk2}'].w, S.items['{lk2}'].h]") == [300, 40])
    page.press('.trl-dlg .vb-trin', 'Escape'); page.wait_for_timeout(200)

    # ⑧ 창에 그림 · 파일 붙여넣기
    W("document.activeElement && document.activeElement.blur && document.activeElement.blur()")
    W(PASTE_FILES, [PNG64, '']); page.wait_for_timeout(2600)
    L = kinds(tid)
    check('창에 붙여넣은 그림 · 파일 → 그림 장 · 파일 장', 'image' in L[5:] and 'file' in L[5:] and len(L) == 7, L)
    fp = W(f"(Tarae.line('{tid}').slice(5).find(p => p.kind === 'file') || {{}}).id")
    page.wait_for_timeout(1200)
    check('파일 장 — 다 오르면 주소 · 상태 ok(장 그대로)', W(f"S.items['{fp}'].state") == 'ok' and bool(W(f"S.items['{fp}'].url")) and W(f"S.items['{fp}'].tarae") == tid, W(f"[S.items['{fp}'].state, S.items['{fp}'].url]"))
    ip = W(f"(Tarae.line('{tid}').slice(5).find(p => p.kind === 'image') || {{}}).id")
    check('그림 장 — 저장소 그림 · 판 자리 없음', bool(W(f"S.items['{ip}'].blob")) and not W(f"S.items['{ip}'].zone") and W(f"!!document.querySelector('{PG(ip)} .trl-cover img')"))

    # ⑨ ‘그림 · 파일’ 단추
    with page.expect_file_chooser() as fc:
        page.click('.trl-dlg .trl-add [data-a="up"]')
    fc.value.set_files([{'name': '장소.png', 'mimeType': 'image/png', 'buffer': PNG}, {'name': '설정.txt', 'mimeType': 'text/plain', 'buffer': '황녀 · 기사단'.encode('utf-8')}])
    page.wait_for_timeout(2600)
    L = W(f"Tarae.line('{tid}').slice(7).map(p => [p.kind, p.name])")
    check('‘그림 · 파일’ 단추 → 그림 장 · 파일 장', sorted(x[0] for x in L) == ['file', 'image'] and any(x[1] == '설정.txt' for x in L), L)

    # ⑩ ‘새 문서’
    page.click('.trl-dlg .trl-add [data-a="doc"]'); page.wait_for_timeout(1800)
    nd = W("Docs.current")
    check('‘새 문서’ → 문서 장 · 문서 창(제목을 골라 둠)', bool(nd) and W(f"S.items['{nd}'].tarae") == tid and W(f"S.items['{nd}'].kind") == 'doc' and not win() and W("document.activeElement && document.activeElement.id") == 'st-dtitle', nd)
    page.keyboard.type('2화 메모'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    page.click('#cstage > .doc.vb-doc [data-a="close"]'); page.wait_for_timeout(900)
    check('새 문서 이름 · 닫으면 타래 창의 그 장', W(f"S.items['{nd}'].name") == '2화 메모' and win() and W(f"Tarae.line('{tid}').slice(-1)[0].id") == nd, W(f"S.items['{nd}'].name"))

    # ⑪ 메모는 번호 없음 · 장 메뉴
    W(f"Tarae.addMemo('{tid}', 'im1')"); page.wait_for_timeout(1500)
    W("Docs.stopText()"); page.wait_for_timeout(400)
    n = len([k for k in kinds(tid) if k != 'text'])
    knots = W("[...document.querySelectorAll('.trl-dlg .trl-pg:not(.vb-tm) > .trl-knot')].map(k => k.textContent.trim())")
    check('메모는 번호 없음 — 장 번호 1..n 그대로 · 머리 ‘n장 · 메모 1’', knots == [str(i + 1) for i in range(n)] and W("document.querySelector('.trl-dlg .trl-cnt').textContent").startswith(f'{n}장 · 메모 1'), [knots, W("document.querySelector('.trl-dlg .trl-cnt').textContent")])
    def pmenu(pid):
        page.click(PG(pid) + ' .trl-more'); page.wait_for_timeout(300); x = mitems(); nomenu(); return x
    m1 = pmenu('lk1'); m2 = pmenu('im1'); m3 = pmenu('dc1'); m4 = pmenu('fl1')
    check('링크 장 메뉴 — 열기 · (v5.1 창에서 메모 쓰기) · 주소 복사 · 제목 바꾸기 · 메모 끼우기 · (v4.4 뒤 장이 있으면 갈래 치기) · 판으로 꺼내기 · 장 지우기', m1 == ['열기(새 탭)', '창에서 메모 쓰기', '주소 복사', '제목 바꾸기', '아래에 메모 끼우기', '여기서 갈래 치기…', '판으로 꺼내기', '장 지우기'], m1)
    check('그림 장 메뉴 — 크게 보기 · (v5.1 창에서 메모 쓰기) · 이름 바꾸기', m2[:3] == ['크게 보기', '창에서 메모 쓰기', '이름 바꾸기'], m2)
    check('문서 장 메뉴 — 문서 창으로 열기', m3[:2] == ['문서 창으로 열기', '이름 바꾸기'], m3)
    check('파일 장 메뉴 — 열기 · (v5.1 창에서 메모 쓰기) · 받는 주소 복사', m4[:4] == ['열기(새 탭)', '창에서 메모 쓰기', '받는 주소 복사', '이름 바꾸기'], m4)

    # ⑫ 이름 바꾸기(두 번 누르기)
    page.dblclick(PG('im1') + ' .trl-title'); page.wait_for_timeout(400)
    page.locator('.dlg input:visible').last.fill('남주 — 은발'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    check('그림 장 이름 바꾸기', W("S.items['im1'].name") == '남주 — 은발' and W(f"document.querySelector('{PG('im1')} .trl-title').textContent") == '남주 — 은발', W("S.items['im1'].name"))

    # ⑬ 판으로 꺼내기 — 링크(한 줄) · 문서(prev 되돌림)
    W("Tarae.takeOut('lk1')"); page.wait_for_timeout(500)
    l1 = W("S.items['lk1']")
    check('링크 장 → 링크 위젯(한 줄 300 × 40 · 메모 그대로 · 타래 옆)', l1.get('kind') == 'link' and l1.get('zone') == Z and [l1.get('w'), l1.get('h')] == [300, 40] and not l1.get('tarae') and '1화' in (l1.get('memo') or ''), [l1.get('w'), l1.get('h'), l1.get('zone')])
    W("Tarae.takeOut('dc1')"); page.wait_for_timeout(500)
    d1 = W("S.items['dc1']")
    check('문서 장 → 문서 위젯(prev = 미리보기 글 · dprev 없음)', d1.get('zone') == Z and '열여섯의 봄' in (d1.get('prev') or '') and 'dprev' not in d1, [d1.get('prev'), 'dprev' in d1])
    check('남은 장 차례 이어짐', W(f"Tarae.line('{tid}')[0].id") == 'im1' and W(f"Tarae.line('{tid}').every((p, i, a) => (p.prev || null) === (i ? a[i - 1].id : null))"))
    W("undo()"); W("undo()"); page.wait_for_timeout(500)
    check('되돌리기 두 번 — 다시 장(문서 dprev 그대로)', W("S.items['lk1'].tarae") == tid and W("S.items['dc1'].tarae") == tid and '열여섯의 봄' in (W("S.items['dc1'].dprev") or ''))

    # ⑭ 그림 장 지우기 — 정리 표
    W("Tarae.removePage('im1')"); page.wait_for_timeout(500)
    check('그림 장 지우기 — 정리 표에 그 그림', not W("!!S.items['im1']") and W("Object.values(S.gone || {}).some(g => g.ref === 'b:gpic1')"))
    W("undo()"); page.wait_for_timeout(500)
    check('되돌리면 장 · 표에서 빠짐', W("!!S.items['im1']") and not W("Object.values(S.gone || {}).some(g => g.ref === 'b:gpic1')"))
    closewin()

    # ⑮ 복사 — 문서 본문 새로 · 그림 같은 그림
    W(f"Clip.take('copy', 'w', '{tid}')"); page.wait_for_timeout(200)
    sig = W("Clip.get().sig")
    check('복사 글 — 이름 + 링크 · 영상 · 파일 주소', sig.split('\n')[0] == '연재 첫 화 후킹' and 'https://brunch.co.kr/@writer/123' in sig and 'https://example.com/f1.pdf' in sig, sig[:200])
    W("Clip.pasteHere(null)"); page.wait_for_timeout(1200)
    t2 = W(f"Object.values(S.items).filter(i => i.kind === 'tarae' && i.id !== '{tid}').map(i => i.id)[0]")
    k2 = kinds(t2) if t2 else []
    check('붙인 타래 — 같은 장 차례', k2 == kinds(tid), [k2, kinds(tid)])
    dcopy = W(f"(Tarae.line('{t2}').find(p => p.kind === 'doc' && p.name === '1화 플롯') || {{}}).id")
    body2 = W(f"Docs.body('{dcopy}').then(b => b && b.blocks && b.blocks[0] && b.blocks[0].runs.map(r => r.t).join(''))") if dcopy else None
    check('복사한 문서 장 — 새 id · 본문도 새로', bool(dcopy) and dcopy != 'dc1' and '열여섯의 봄' in (body2 or ''), [dcopy, body2])
    check('복사한 그림 장 — 같은 그림(정리 표 걱정 없음)', W(f"Tarae.line('{t2}').some(p => p.kind === 'image' && p.blob === 'gpic1')"))
    W("Clip.cancel(true)")

    # ⑯ 레이어 창 · 전체
    W(f"(() => {{ UI.lopen = Object.assign({{}}, UI.lopen || {{}}, {{ '{tid}': true }}); Layers.open(true); App.render(); }})()"); page.wait_for_timeout(600)
    rows = W(f"[...document.querySelectorAll('.wbl-pgs[data-t=\"{tid}\"] .wbl-pg')].map(r => [r.querySelector('i').textContent, !!r.querySelector('.vb-kfav'), !!r.querySelector('.vb-kth'), r.classList.contains('vb-lm')])")
    check('레이어 창 장 줄 — 번호 · 링크 · 파일 그림(사이트 · 종류) · 메모는 번호 없음', bool(rows) and rows[0][0] == '1' and rows[0][1] and any(r[3] for r in rows), rows[:4])
    W("Layers.open(false)")
    W("Canvas.setView('all')"); page.wait_for_timeout(800)
    chips = W("[...document.querySelectorAll('.vb-card .vb-ctr span')].map(s => s.textContent)")
    check('전체 — 링크 · 그림 · 문서 · 파일 장도 카드(타래 표의 번호 = 창 번호)', any(c.endswith('· 1장') for c in chips) and any(c.endswith('· 3장') for c in chips) and len(chips) >= 8, chips[:6])
    W("Canvas.setView('tab')"); page.wait_for_timeout(500)

    # ⑰ 영상함 타래는 그대로
    W("App.setSpace('video')"); page.wait_for_timeout(800)
    VZ = W("Canvas.curZone().id")
    W(f"""tx(null, put => put('items', 'vv1', {{ kind: 'video', zone: '{VZ}', x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'kJQP7kiw5Fk', kind2: 'video', url: 'https://youtu.be/kJQP7kiw5Fk', title: '영상', channel: '', dur: '', memo: '', createdAt: 1 }}), {{ quiet: true }})"""); page.wait_for_timeout(400)
    vt = W("Tarae.fromWidget('vv1')"); page.wait_for_timeout(600)
    check('영상함 타래 창 — ‘다음 영상 이어 붙이기’ · 그림 · 파일 · 새 문서 단추 없음', W("[...document.querySelectorAll('.trl-dlg .trl-add > .trl-addb')].map(b => b.dataset.a)") == ['add', 'memo'] and '다음 영상 이어 붙이기' in W("document.querySelector('.trl-dlg .trl-add [data-a=\"add\"]').textContent"))
    page.fill('.trl-dlg .vb-trin', 'https://example.com/x'); page.press('.trl-dlg .vb-trin', 'Enter'); page.wait_for_timeout(300)
    check('영상함 타래 링크 칸 — 유튜브만(알림)', '유튜브 링크가 아니에요' in toast() and kinds(vt) == ['video'], toast())
    closewin()
    W("App.setSpace('scrap')"); page.wait_for_timeout(800)

    # ⑱ 새로고침 뒤 그대로
    before = kinds(tid)
    page.wait_for_timeout(1200)
    page.reload(); page.wait_for_timeout(2600)
    W("App.setSpace('scrap')"); page.wait_for_timeout(900)
    check('새로고침 뒤 스크랩존 타래 그대로(장 차례 · 문서 dprev)', kinds(tid) == before and '열여섯의 봄' in (W("S.items['dc1'].dprev") or ''), [kinds(tid), before])
    check('판의 타래 위젯 — 표지 사이트 띠 · ‘n장’', W(f"!!document.querySelector('{WB(tid)} .vb-th .vb-lban')") and f"타래 · {len([k for k in before if k != 'text'])}장" in W(f"document.querySelector('{WB(tid)} .vb-trh').textContent"))
    bad = [e for e in errs if 'favicon' not in e and 'i.ytimg.com' not in e and 'ERR_' not in e]
    check('오류 없음', not bad, bad[:5])
    b.close(); srv.shutdown()
print('ALL PASS' if ok else 'SOME FAIL')
sys.exit(0 if ok else 1)
