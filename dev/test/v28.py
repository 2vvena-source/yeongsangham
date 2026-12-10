# v2.8 시험 — 스크랩존 문서(작가 물음 8-4 ②): ＋ 위젯 › 문서 · 문서 창(작가 앱 .doc.popup · 어두운 바탕 · 제목) · 작가 앱 편집기(js/ed — 늦게 불러옴) ·
#   서식이 실제로 됨(마크다운 단축 # · + · 1. · [] · Ctrl+B · Ctrl+I · 꾸밈 막대 · / 메뉴 · 손잡이 메뉴 ‘문서 스타일…’ → 템플릿) · 저절로 저장(bodies 칸 · 첫머리 · 글자 수) ·
#   문서 위젯 첫머리(서식 그대로) · 다시 열기 · 전체 카드 · 레이어 · 닫기(✕ · 바탕 · Esc) · 편집기 안 Ctrl+Z는 앱 되돌리기가 아님 · 편집기 안 붙여넣기는 판으로 안 감 ·
#   되돌리기(만든 것) · 정리 표(본문 — 하루 뒤) · 설정(conf — 합치기 · null 지움 · Store.record 되돌리기) · 색 고르기 창(작가 picker) · 새로고침 · 영상함은 그대로
import os, sys, re, json
sys.path.insert(0, os.path.dirname(__file__))
from harness import launch, URL
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=''):
    global ok
    print(('PASS ' if cond else 'FAIL ') + name + (' — ' + str(extra) if extra != '' else ''))
    if not cond: ok = False
DOC = "S.items[Docs.current]"
BLK = "Docs.editor.blocks.map(b => b.type + ':' + (b.runs || []).map(r => (r.b ? '*' : '') + (r.i ? '/' : '') + r.t).join('|'))"

with sync_playwright() as pw:
    b, ctx, page, errs, srv = launch(pw, width=1360, height=900, scale=1)
    page.goto(URL); page.wait_for_timeout(1400)
    page.evaluate("App.setSpace('scrap')"); page.wait_for_timeout(500)
    page.evaluate("Undo.stack.length = 0")
    check('처음에는 편집기를 안 불러옴(늦게)', page.evaluate("typeof Editor === 'undefined' && typeof Picker === 'object'"))

    # ① ＋ 위젯 › 문서
    page.click('#wbadd'); page.wait_for_timeout(300)
    items = page.evaluate("[...document.querySelectorAll('.menu button[role=menuitem]')].map(b => b.textContent.trim())")
    check('＋ 위젯 메뉴에 ‘문서’', any(t.startswith('문서') for t in items), items)
    page.click('.menu button:has-text("문서")'); page.wait_for_timeout(2600)
    st = page.evaluate("(() => { const p = document.querySelector('#cstage > .doc.popup.vb-doc'); return p ? [!!document.querySelector('#cstage > .scrim.on.vb-dscrim'), !!p.querySelector('.dwrap .dtools #st-dsave'), !!p.querySelector('.dhead .dtitle .tile svg'), p.querySelector('#st-dtitle').textContent, document.activeElement && document.activeElement.id, getSelection().toString(), !!p.querySelector('.dbody .ehost.edoc'), typeof Editor] : null; })()")
    check('문서 창(작가 앱 .doc.popup) · 어두운 바탕 · 저장 표시 · 문서 그림 · 제목 ‘새 문서’ 골라 둠 · 편집기 앉음', st == [True, True, True, '새 문서', 'st-dtitle', '새 문서', True, 'object'], st)
    check('판에 문서 위젯', page.evaluate(f"(() => {{ const w = {DOC}; const e = document.querySelector(`#st-inner .wbw[data-wb=\"${{w.id}}\"]`); return w.kind === 'doc' && !!e && e.classList.contains('k-doc') && !!e.querySelector('.vb-dchip'); }})()"))
    page.keyboard.type('인물 설정 — 서윤'); page.keyboard.press('Enter'); page.wait_for_timeout(300)
    check('제목 쓰고 Enter → 이름', page.evaluate(f"{DOC}.name") == '인물 설정 — 서윤')

    # ② 서식 — 마크다운 단축 · Ctrl+B · Ctrl+I
    page.locator('.vb-doc .ehost .bt').first.click(); page.wait_for_timeout(150)
    page.keyboard.type('# 서윤'); page.keyboard.press('Enter')
    page.keyboard.type('서윤(27) · 출판사 편집자'); page.keyboard.press('Shift+Home'); page.keyboard.press('Control+b'); page.keyboard.press('End')
    page.keyboard.press('Enter'); page.keyboard.type('## 숨긴 것'); page.keyboard.press('Enter')
    page.keyboard.type('+ 작가 하람의 첫 독자'); page.keyboard.press('Enter')
    page.keyboard.type('칭찬에 서툴다'); page.keyboard.press('Shift+Home'); page.keyboard.press('Control+i'); page.keyboard.press('End')
    page.keyboard.press('Enter'); page.keyboard.press('Enter')   # 목록에서 빠져나옴
    page.keyboard.type('1. 첫 만남'); page.keyboard.press('Enter'); page.keyboard.press('Enter')
    page.keyboard.type('[] 원고 돌려주기'); page.wait_for_timeout(400)
    bl = page.evaluate(BLK)
    check('마크다운 단축 · 굵게 · 기울임이 블록 · 꾸밈으로', bl[:7] == ['h1:서윤', 'p:*서윤(27) · 출판사 편집자', 'h2:숨긴 것', 'bullet:작가 하람의 첫 독자', 'bullet:/칭찬에 서툴다', 'number:첫 만남', 'check:원고 돌려주기'], bl)
    st = page.evaluate("[...document.querySelectorAll('.vb-doc .ehost .blk')].slice(0, 2).map(d => [d.className.match(/k-\\w+/) ? d.className.match(/k-\\w+/)[0] : '', parseFloat(getComputedStyle(d.querySelector('.bt')).fontSize), d.querySelector('.bt b, .bt strong, .bt .r.b, .bt [class*=\"b\"]') ? 1 : 0])")
    check('화면에서도 — 제목 1은 크게 · 굵은 글자', st[0][0] == 'k-h1' and st[0][1] > st[1][1], st)
    # 꾸밈 막대(글자를 고르면) · 글자색 → 작가 색 고르기 창
    page.keyboard.press('Shift+Home'); page.wait_for_timeout(400)
    bub = page.evaluate("(() => { const b = document.querySelector('.vb-doc .bubble'); return b ? [!b.hidden && getComputedStyle(b).display !== 'none', [...b.querySelectorAll('button[data-a]')].map(x => x.dataset.a).slice(0, 14)] : null; })()")
    check('글자를 고르면 꾸밈 막대(종류 · 굵게 · 제목 글자 · 글꼴 · 크기 · 색 · 형광 …)', bub and bub[0] and all(k in bub[1] for k in ['type', 'bius', 'font', 'color', 'hl']), bub)
    page.evaluate("document.querySelector('.vb-doc .bubble button[data-a=\"color\"]').click()"); page.wait_for_timeout(400)
    pk = page.evaluate("(() => { const m = document.querySelector('.vb-doc .bubble .bpop, .bpop, body > .menu, .vb-doc .pop'); return m ? m.textContent.slice(0, 40) : (document.querySelector('.pick') ? 'pick' : null); })()")
    check('글자색 단추 → 색 고르기(작가 색 줄)', pk is not None, pk)
    page.keyboard.press('Escape'); page.wait_for_timeout(200); page.keyboard.press('End'); page.wait_for_timeout(100)
    # / 메뉴
    page.keyboard.press('Enter'); page.keyboard.type('/'); page.wait_for_timeout(300)
    sl = page.evaluate("(() => { const m = document.querySelector('.vb-doc .slash'); return m ? m.innerText.split('\\n').filter(Boolean).slice(0, 6) : null; })()")
    check('빈 줄에서 / → 블록 메뉴', sl and len(sl) >= 3, sl)
    page.keyboard.type('인용'); page.wait_for_timeout(250); page.keyboard.press('Enter'); page.wait_for_timeout(250)
    page.keyboard.type('이 문장, 버리기엔 아까워요.'); page.wait_for_timeout(1600)
    check('/인용 → 인용 블록', page.evaluate(BLK)[-1] == 'quote:이 문장, 버리기엔 아까워요.', page.evaluate(BLK)[-3:])

    # ③ 저절로 저장 — bodies 칸 · 첫머리 · 글자 수 · 저장 표시
    st = page.evaluate(f"(() => {{ const w = {DOC}; const bd = (window.__fbStore.bodies || {{}})[w.id]; return [!!bd && bd.blocks.length, bd && bd.blocks[1].runs[0].b, w.prev.slice(0, 20), w.chars > 20, document.getElementById('st-dsave').textContent.startsWith('저장됨')]; }})()")
    check('저절로 저장 — 함의 bodies 칸 · 위젯 첫머리 · 글자 수 · ‘저장됨’', st[0] >= 8 and st[1] is True and st[2].startswith('서윤 서윤(27) · 출판사 편집') and st[3] and st[4], st)
    check('편집기 안 되돌리기는 앱 되돌리기 칸을 안 건드림', page.evaluate("(() => { const n = Undo.stack.length; const ev = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true }); document.querySelector('.vb-doc .ehost .bt').dispatchEvent(ev); return Undo.stack.length === n; })()"))
    n0 = page.evaluate("Object.keys(S.items).length")
    page.evaluate("(() => { const bt = [...document.querySelectorAll('.vb-doc .ehost .bt')].pop(); bt.focus(); const dt = new DataTransfer(); dt.setData('text/plain', 'https://example.com/ref'); bt.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()"); page.wait_for_timeout(400)
    check('편집기 안 붙여넣기는 판으로 안 감(링크 위젯 안 생김)', page.evaluate("Object.keys(S.items).length") == n0)

    # ④ 손잡이 메뉴 ‘문서 스타일…’ → 템플릿
    page.hover('.vb-doc .ehost .blk >> nth=1'); page.wait_for_timeout(200)
    page.evaluate("document.querySelectorAll('.vb-doc .ehost .blk')[1].querySelector('.bh').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 400, clientY: 300 }))"); page.wait_for_timeout(500)
    has_style = page.evaluate("!!document.querySelector('button[data-act=\"style\"]')")
    check('손잡이 메뉴에 ‘문서 스타일…’', has_style)
    if has_style:
        page.evaluate("document.querySelector('button[data-act=\"style\"]').click()"); page.wait_for_timeout(500)
        check('문서 스타일 창(작가 docstyle)', page.evaluate("!!document.querySelector('.pick.spk')"))
        page.evaluate("document.querySelector('.pick.spk button.tcs[data-v=\"novel\"]').click()"); page.wait_for_timeout(500)
        st = page.evaluate(f"[({DOC}.styles || {{}}).tpl, document.getElementById('st-dbody').dataset.tpl, getComputedStyle(document.getElementById('st-dbody')).getPropertyValue('--p-ind').trim()]")
        check('템플릿 ‘소설용’ → 위젯 머리 styles · 본문 상자에 바로(첫 줄 들여쓰기)', st[0] == 'novel' and st[1] == 'novel' and st[2] == '1em', st)
        page.keyboard.press('Escape'); page.wait_for_timeout(300)
        page.evaluate("if (DocStyle.isOpen()) DocStyle.close()")

    # ⑤ 닫기(바탕) → 위젯 첫머리 · 다시 열기
    page.evaluate("document.querySelector('#cstage > .scrim.vb-dscrim').click()"); page.wait_for_timeout(1200)
    check('어두운 바탕 누르기 → 문서 창 닫힘', page.evaluate("!document.querySelector('.vb-doc') && !document.querySelector('.vb-dscrim')"))
    st = page.evaluate("(() => { const e = document.querySelector('#st-inner .wbw.k-doc'); const pv = e && e.querySelector('.vb-dpv'); return pv ? [e.querySelector('.wbw-t').textContent, pv.querySelectorAll('.blk').length, !!pv.querySelector('.blk.k-h1'), pv.dataset.tpl] : null; })()")
    check('문서 위젯 — 첫머리를 서식 그대로(제목 1 · 문서 스타일)', st and st[0] == '인물 설정 — 서윤' and st[1] >= 6 and st[2] and st[3] == 'novel', st)
    page.click('#st-inner .wbw.k-doc .wbw-b'); page.wait_for_timeout(1500)
    check('위젯 몸을 누르면 문서 창이 다시 · 같은 글', page.evaluate("!!document.querySelector('.vb-doc') && Docs.editor && Docs.editor.blocks.length >= 8 && Docs.editor.blocks[0].type === 'h1'"))
    page.locator('.vb-doc #st-dtitle').click(); page.wait_for_timeout(100); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('제목에서 Esc는 제목만 처음대로(창은 그대로)', page.evaluate("!!document.querySelector('.vb-doc')"))
    page.evaluate("document.activeElement && document.activeElement.blur()"); page.keyboard.press('Escape'); page.wait_for_timeout(500)
    check('편집기 밖에서 Esc → 닫힘', page.evaluate("!document.querySelector('.vb-doc')"))

    # ⑥ 전체 · 레이어
    page.click('#viewseg [data-view="all"]'); page.wait_for_timeout(700)
    st = page.evaluate("(() => { const c = document.querySelector('.vb-card.k-doc'); return c ? [c.querySelector('.vb-dpage b').textContent, c.querySelector('.vb-dpage span').textContent.slice(0, 10), c.querySelector('.vb-cm').textContent] : null; })()")
    check('전체 — 문서 카드(이름 · 첫머리 · 문서 · n자)', st and st[0] == '인물 설정 — 서윤' and st[1].startswith('서윤 서윤(27)') and re.match(r'문서 · \d+자', st[2]), st)
    page.click('.vb-card.k-doc .vb-th'); page.wait_for_timeout(1300)
    check('전체의 문서 카드 → 문서 창', page.evaluate("!!document.querySelector('.vb-doc')"))
    page.evaluate("Docs.close()"); page.click('#viewseg [data-view="tab"]'); page.wait_for_timeout(500)
    page.evaluate("Layers.open(true)"); page.wait_for_timeout(300)
    check('레이어 창 — 문서 줄(문서 그림 · 이름)', page.evaluate("[...document.querySelectorAll('.wbl-r')].some(r => r.querySelector('.kd svg') && r.querySelector('.nm').textContent === '인물 설정 — 서윤')"))
    page.evaluate("Layers.open(false)")

    # ⑦ 설정(conf) — 합치기 · null 지움 · Store.record 되돌리기
    st = page.evaluate("(async () => { await Store.saveSettings({ styleTpls: { t1: { id: 't1', name: '내 것', styles: {} } }, x: 1 }); const a = !!Store.settings().styleTpls.t1 && Store.settings().fontBody === 'gm'; await Store.saveSettings({ styleTpls: { t1: null } }); const b2 = !Store.settings().styleTpls.t1 && Store.settings().x === 1; Store.record('설정 시험', () => Store.saveSettings({ x: null })); undo(); await new Promise(r => setTimeout(r, 100)); return [a, b2, Store.settings().x === undefined, !!S.conf.app]; })()")
    check('편집기 설정 — conf/app에 합쳐 저장 · null은 지움 · Store.record는 Ctrl+Z로', st == [True, True, True, True], st)

    # ⑧ 되돌리기 · 정리 표(본문)
    did = page.evaluate("Object.values(S.items).find(i => i.kind === 'doc').id")
    page.evaluate(f"Canvas.removeWidget('{did}')"); page.wait_for_timeout(300)
    check('문서 위젯 지우기 → 휴지통에 · 정리 표에는 아직 없음(v4.9)', page.evaluate(f"[!!S.trash['{did}'], !!S.gone['{did}']]") == [True, False])
    page.evaluate(f"Trash.purge(['{did}'])"); page.wait_for_timeout(300)
    check('휴지통에서 완전히 지우기 → 정리 표에(d:id)', page.evaluate(f"(S.gone['{did}'] || {{}}).ref") == 'd:' + did)
    page.evaluate("undo()"); page.wait_for_timeout(500)
    check('되돌리기 → 돌아오고 표에서 빠짐', page.evaluate(f"[!!S.items['{did}'], !!S.gone['{did}']]") == [True, False])
    page.evaluate(f"Canvas.removeWidget('{did}'); Trash.purge(['{did}'])"); page.wait_for_timeout(300)
    page.evaluate(f"Store.write('gone', '{did}', Object.assign({{}}, S.gone['{did}'], {{ at: Date.now() - 25 * 3600 * 1000 }}))")
    page.evaluate("Scrap.sweep()"); page.wait_for_timeout(500)
    check('하루 지나면 본문(bodies)도 정리', page.evaluate(f"[!!S.gone['{did}'], !!((window.__fbStore.bodies || {{}})['{did}'])]") == [False, False])
    page.evaluate("undo()"); page.wait_for_timeout(300)   # 위젯은 돌아오지만 본문은 없음 — 빈 문서로 보임
    # 새 문서 하나 더 → 되돌리기(만든 것) → 창도 닫힘
    page.evaluate("Undo.stack.length = 0; Docs.create(Canvas.curZone().id)"); page.wait_for_timeout(1500)
    nid = page.evaluate("Docs.current")
    page.evaluate("document.activeElement && document.activeElement.blur(); undo()"); page.wait_for_timeout(600)
    check('새 문서 되돌리기 → 위젯이 사라지고 문서 창도 닫힘', page.evaluate(f"[!!S.items['{nid}'], !!document.querySelector('.vb-doc')]") == [False, False])

    # ⑨ 색 고르기 창(작가 picker — util 대화상자도 씀) · 새로고침 · 영상함은 그대로
    check('색 고르기 창 Picker = 작가 picker.js(isOpen · open · close)', page.evaluate("typeof Picker.isOpen === 'function' && typeof Picker.open === 'function'"))
    page.reload(); page.wait_for_timeout(2600)
    st = page.evaluate("(() => { const e = document.querySelector('#st-inner .wbw.k-doc'); return [UI.space, !!e, typeof Editor]; })()")
    check('새로고침 → 스크랩존 · 문서 위젯(편집기는 위젯을 그릴 때 불러옴)', st == ['scrap', True, 'object'], st)
    page.evaluate("App.setSpace('video')"); page.wait_for_timeout(500)
    check('영상함으로 — 문서 창 없음 · ＋ 위젯 메뉴에 문서 없음', page.evaluate("!document.querySelector('.vb-doc')"))
    page.click('#wbadd'); page.wait_for_timeout(300)
    items = page.evaluate("[...document.querySelectorAll('.menu button[role=menuitem]')].map(b => b.textContent.trim())")
    check('영상함 ＋ 위젯 메뉴는 그대로', not any(t.startswith('문서') for t in items), items)
    page.keyboard.press('Escape')
    check('콘솔 오류 없음', not errs, errs)
    b.close(); srv.shutdown()
print('ALL OK' if ok else 'SOME FAILED')
sys.exit(0 if ok else 1)
