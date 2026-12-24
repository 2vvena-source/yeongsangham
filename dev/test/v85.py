# v8.5 시험 — 작가 12/18 17:11 · 17:13 건의
#   ① 펼친 퀘스트 — ‘보상’ 글자 = 옅은 초록 · ‘실패 시’ 글자 = 옅은 빨강 · 적은 글은 기본색
#   ② 퀘스트 창 = ‘퀘스트 한 장’ — ‘라벨 + 같은 네모’가 아니라 칸마다 제 생김새(제목 = 단정해 큰 글 + 밑줄 · 속성 줄 알약 셋 · 개요 = 왼쪽 줄 선 · 할 일 = 번호 줄 · 메모 = 크림빛 · 보상 초록 칸 · 실패 시 빨강 칸)
#   ③ 종류 알약 → 제목 앞 아이콘 · 제목 없이는 닫히지 않음 · 고칠 때 제목은 끝에 커서
#   ④ 개요(전의 내용 — 같은 칸) · 할 일(번호 줄 — Enter · 나누기 · ← 지우기 · × · 여러 줄 붙여넣기) · 메모 따로 — 저장 · 펼친 퀘스트에 개요 · 메모(v8.6부터 할 일 · 배너는 상세 내용 창에서만) · 복사 · 찾기
#   ⑤ 배너 그림 — 눌러서 고르기 · 붙여넣기 · 끌어 놓기 · 취소하면 저장소에 남는 것 없음 · [저장]에서 저장 · 펼친 퀘스트에 보임 · 끌어서 보이는 자리 · 바꾸기 · 빼기 · 정리 표(refsOf · gone)
#   ⑥ 폰 폭 — 한 줄로 쌓임 · 가로로 넘치지 않음 · 콘솔 오류 없음
import os, sys, zlib, struct, tempfile
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__), 'v82.py'), encoding='utf-8').read().split("with sync_playwright() as pw:")[0])

DAY = "(d) => { const t = new Date(); const x = new Date(t.getFullYear(), t.getMonth(), t.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`; }"
def mkpng(path, w, h, top=(40, 60, 110), bot=(240, 200, 150)):
    """PIL 없이 그림 하나(위 → 아래로 색이 바뀜)."""
    rows = b''
    for y in range(h):
        t = y / max(1, h - 1); c = bytes(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)); rows += b'\x00' + c * w
    def chunk(k, d): return struct.pack('>I', len(d)) + k + d + struct.pack('>I', zlib.crc32(k + d) & 0xffffffff)
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(rows, 6)) + chunk(b'IEND', b''))
TMP = tempfile.mkdtemp(prefix='vb85-')
WIDE, TALL = os.path.join(TMP, '테라스 저녁.png'), os.path.join(TMP, '세로 그림.png')
mkpng(WIDE, 640, 200); mkpng(TALL, 300, 900, (200, 60, 60), (60, 60, 200))
NBLOB = "Object.keys((window.__fbStore && window.__fbStore.blobs) || {}).length"
FILEJS = """async (o) => { const c = document.createElement('canvas'); c.width = o.w; c.height = o.h; const g = c.getContext('2d'); g.fillStyle = o.c; g.fillRect(0, 0, o.w, o.h); const bb = await new Promise(r => c.toBlob(r, 'image/png')); const f = new File([bb], o.n, { type: 'image/png' }); const dt = new DataTransfer(); dt.items.add(f);
  if (o.how === 'paste') { const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); (document.activeElement || document.body).dispatchEvent(ev); return ev.defaultPrevented; }
  const t = document.querySelector(o.sel); const ev = new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }); t.dispatchEvent(ev); return ev.defaultPrevented; }"""
RGB = "(s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s) || /color\\(srgb ([^)]+)\\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,/]+/).map(Number); return /^color/.test(s) ? p.slice(0, 3).map(v => Math.round(v * 255)) : p.slice(0, 3); }"

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1400, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    check('판 표시 = 지금 판(v8.5 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [int(x) for x in 'v8.5'[1:].split('.')])
    PS = W(SEED); page.wait_for_timeout(800); W(HIDE)
    page.click('#stview [data-sv="desk"]'); page.wait_for_timeout(700)
    QS = W("() => Story.attach('quest', Canvas.curZone().id)"); page.wait_for_timeout(600)
    Q = f'#st-inner .wbw[data-wb="{QS}"]'
    W(f"() => {{ const w = S.items[{QS!r}], nw = jcopy(w); nw.h = 640; tx(null, put => put('items', {QS!r}, nw), {{ quiet: true }}); }}"); page.wait_for_timeout(300)
    qs = lambda: W(f"S.items[{QS!r}].pages[0].qs")

    # ② 퀘스트 창 = 한 장
    page.click(Q + ' .qs-add'); page.wait_for_timeout(400)
    ids = W("['f-t','f-m','f-lv','f-due','f-b','f-td','f-n','f-r','f-p'].map(id => !!document.querySelector('.dlg.qs-dlg #' + id))")
    check('② 창 — 제목 · 종류 · Lv · 기한 · 개요 · 할 일 · 메모 · 보상 · 실패 시', all(ids), ids)
    check('② ‘라벨 + 같은 네모’ 칸 줄이 아님(작가 앱 칸 묶음 .dlg-f 없음)', W("document.querySelectorAll('.dlg.qs-dlg .dlg-f, .dlg.qs-dlg .field').length") == 0)
    look = W("""(() => { const d = document.querySelector('.dlg.qs-dlg'), cs = s => getComputedStyle(d.querySelector(s));
      return { t: [cs('#f-t').fontFamily.includes('Danjunghae'), parseFloat(cs('#f-t').fontSize), cs('#f-t').borderTopWidth, cs('.qs-hd').borderBottomWidth],
        b: [cs('#f-b').borderLeftWidth, cs('#f-b').borderTopWidth, cs('#f-b').backgroundColor], n: [cs('#f-n').backgroundColor, cs('#f-n').borderTopWidth],
        r: cs('.qs-oc.rw').backgroundColor, p: cs('.qs-oc.pn').backgroundColor, paper: getComputedStyle(d).backgroundColor,
        cap: [...d.querySelectorAll('.qs-sec > .qs-cap, .qs-oc .qs-cap')].map(c => [c.textContent.trim(), getComputedStyle(c).fontFamily.includes('Danjunghae')]),
        pills: ['.qs-kind', '.qs-lvf', '.qs-duef'].map(s => cs(s).borderTopLeftRadius), kind: [...d.querySelectorAll('.qs-kind button')].map(x => [x.textContent.trim(), x.classList.contains('on')]),
        bn: [d.querySelector('.qs-bnadd').textContent.includes('배너 그림'), cs('.qs-bnadd').borderTopStyle, d.querySelector('.qs-bnp').hidden],
        td: [d.querySelectorAll('.qs-tdr').length, d.querySelector('.qs-tdr.new textarea').placeholder], native: d.querySelectorAll('input[type=date], input[type=number], select, input[type=file]').length }; })()""")
    check('② 제목 = 단정해 큰 글(21px) · 네모 없이 먹 밑줄', look['t'][0] and look['t'][1] >= 20 and look['t'][2] == '0px' and look['t'][3] in ('1px', '1.5px'), look['t'])   # 1.5px — 보통 화면에서는 1px로 그려짐
    check('② 개요 = 왼쪽 줄 선(네모 아님)', look['b'][0] == '2px' and look['b'][1] == '0px' and look['b'][2] in ('rgba(0, 0, 0, 0)', 'transparent'), look['b'])
    check('② 메모 = 크림빛 쪽지(조각글 메모 색 #FBF6E8)', look['n'][0] == 'rgb(251, 246, 232)' and look['n'][1] == '1px', look['n'])
    rr, pp_, pa = W(RGB, look['r']), W(RGB, look['p']), W(RGB, look['paper'])
    check('② 보상 칸 = 옅은 초록 · 실패 시 칸 = 옅은 빨강(서로 · 종이와 다름)', rr and pp_ and rr[1] > rr[0] and pp_[0] > pp_[1] and rr != pa and pp_ != pa, [look['r'], look['p'], look['paper']])
    check('② 칸 이름 — 개요 · 할 일 · 메모 · 보상 · 실패 시(단정해)', look['cap'] == [['개요', True], ['할 일', True], ['메모', True], ['보상', True], ['실패 시', True]], look['cap'])
    check('② 속성 줄 = 알약 셋(종류 · Lv · 기한) · 첫 퀘스트는 메인', all(str(x).startswith('999') for x in look['pills']) and look['kind'] == [['메인', True], ['서브', False]], [look['pills'], look['kind']])
    check('② 배너 = 점선 자리(그림 없을 때) · 할 일 = 새 줄 칸 하나 · 브라우저 칸 없음', look['bn'] == [True, 'dashed', True] and look['td'][0] == 1 and '할 일 추가' in look['td'][1] and look['native'] == 0, [look['bn'], look['td'], look['native']])
    check('② 창을 열면 제목 칸에 커서', W("document.activeElement === document.getElementById('f-t')"))

    # ③ 종류 · 제목 없이는 닫히지 않음
    ic0 = W("document.querySelector('.qs-kic').innerHTML")
    page.click('.qs-kind [data-v="0"]'); page.wait_for_timeout(120)
    ic1 = W("[document.querySelector('.qs-kic').innerHTML, document.getElementById('f-m').value, document.querySelector('.qs-kic').classList.contains('m')]")
    check('③ 서브를 누르면 제목 앞 아이콘이 서브 것으로(옅게)', ic1[0] != ic0 and ic1[1] == '0' and ic1[2] is False, ic1[1:])
    page.click('.qs-kind [data-v="1"]'); page.wait_for_timeout(120)
    page.fill('#f-r', '케이크'); page.click('.dlg .ibtn.primary'); page.wait_for_timeout(350)
    check('③ 제목 없이 [더하기] = 창이 닫히지 않고 제목 칸으로(적은 것 그대로) · 알림', W("!!document.querySelector('.dlg.qs-dlg')") and W("document.activeElement === document.getElementById('f-t')") and W("document.getElementById('f-r').value") == '케이크' and W("document.querySelector('.qs-hd').classList.contains('need')") and '제목' in (W(TOAST) or ''), W(TOAST))
    page.focus('#f-r'); page.keyboard.press('Enter'); page.wait_for_timeout(300)
    check('③ 제목 없이 Enter도 닫히지 않음', W("!!document.querySelector('.dlg.qs-dlg')") and len(qs()) == 0)
    page.fill('#f-t', '3화까지 고백 장면 쓰기'); page.wait_for_timeout(100)
    check('③ 제목을 쓰면 붉은 줄이 풀림', not W("document.querySelector('.qs-hd').classList.contains('need')"))

    # ④ 개요 · 할 일 · 메모
    page.fill('#f-b', '테라스에서 카일이 처음으로 이름을 부르는 장면.\n감정선은 절제.'); page.wait_for_timeout(100)
    hb = W("(() => { const t = document.getElementById('f-b'); return [t.clientHeight, t.scrollHeight]; })()")
    check('④ 개요 — 쓰는 만큼 자람(두 줄)', hb[0] >= hb[1] - 1 and hb[0] > 40, hb)
    rows = lambda: W("[...document.querySelectorAll('#f-td .qs-tdr')].map(r => [r.querySelector('.n').textContent.trim(), r.querySelector('textarea').value, r.classList.contains('new')])")
    page.click('#f-td .qs-tdr.new textarea'); page.keyboard.type('테라스 장면 초고'); page.wait_for_timeout(120)
    check('④ 새 줄 칸에 쓰면 번호 줄이 되고 아래에 새 칸', rows() == [['1', '테라스 장면 초고', False], ['', '', True]], rows())
    page.keyboard.press('Enter'); page.wait_for_timeout(120)
    check('④ Enter = 아래 새 줄 칸으로', W("document.activeElement === document.querySelector('#f-td .qs-tdr.new textarea')") and W("!!document.querySelector('.dlg.qs-dlg')"))
    page.keyboard.type('대사 다듬기퇴고'); page.wait_for_timeout(100)
    for _ in range(2): page.keyboard.press('ArrowLeft')
    page.keyboard.press('Enter'); page.wait_for_timeout(150)
    check('④ 글 가운데에서 Enter = 줄을 나눔', [r[:2] for r in rows()] == [['1', '테라스 장면 초고'], ['2', '대사 다듬기'], ['3', '퇴고'], ['', '']], rows())
    page.click('#f-td .qs-tdr:nth-child(3) textarea'); page.keyboard.press('Control+A'); page.keyboard.press('Backspace'); page.keyboard.press('Backspace'); page.wait_for_timeout(200)
    check('④ 빈 줄에서 ← 지우기 = 그 줄을 지우고 윗줄 끝으로', [r[:2] for r in rows()] == [['1', '테라스 장면 초고'], ['2', '대사 다듬기'], ['', '']] and W("document.activeElement === document.querySelector('#f-td .qs-tdr:nth-child(2) textarea')"), rows())
    page.click('#f-td .qs-tdr.new textarea')
    W("""() => { const dt = new DataTransfer(); dt.setData('text/plain', '- 3화 엔딩 훅과 잇기\\n2) 소리 내어 읽기\\n\\n☐ 지울 줄'); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }"""); page.wait_for_timeout(200)
    check('④ 여러 줄 붙여넣기 = 줄마다(앞의 - · 2) · ☐ 는 뗌)', [r[1] for r in rows()] == ['테라스 장면 초고', '대사 다듬기', '3화 엔딩 훅과 잇기', '소리 내어 읽기', '지울 줄', ''], rows())
    page.hover('#f-td .qs-tdr:nth-child(5)'); page.click('#f-td .qs-tdr:nth-child(5) .qs-tdx'); page.wait_for_timeout(150)
    check('④ 줄의 × = 그 줄 지움 · 번호 다시', [r[:2] for r in rows()] == [['1', '테라스 장면 초고'], ['2', '대사 다듬기'], ['3', '3화 엔딩 훅과 잇기'], ['4', '소리 내어 읽기'], ['', '']], rows())
    tdl = W("""(() => { const r = document.querySelector('#f-td .qs-tdr'), c = getComputedStyle(r.querySelector('textarea')); return [c.borderTopWidth, c.backgroundColor, getComputedStyle(r).boxShadow !== 'none', getComputedStyle(document.querySelector('#f-td .qs-tdr.new')).boxShadow]; })()""")
    check('④ 할 일 줄 = 네모 없이 가는 줄 내지(새 줄 칸은 줄 없음)', tdl[0] == '0px' and tdl[1] in ('rgba(0, 0, 0, 0)', 'transparent') and tdl[2] and tdl[3] == 'none', tdl)
    page.fill('#f-n', '장갑 묘사를 꼭 넣을 것 — 2화 복선.'); page.fill('#f-p', '주말 하루 반납')
    n0 = W(NBLOB)
    page.click('.dlg .ibtn.primary'); page.wait_for_timeout(500)
    q = qs()[0]
    check('④ 저장 — 개요(b) · 할 일(td 줄바꿈) · 메모(n) · 보상 · 실패 시 따로', q['t'] == '3화까지 고백 장면 쓰기' and q.get('m') == 1 and q.get('b', '').startswith('테라스에서') and q.get('td') == '테라스 장면 초고\n대사 다듬기\n3화 엔딩 훅과 잇기\n소리 내어 읽기' and q.get('n', '').startswith('장갑') and q.get('r') == '케이크' and q.get('p') == '주말 하루 반납' and 'img' not in q, q)
    QID = q['id']; QE = f'{Q} .qs-q[data-q="{QID}"]'
    page.click(QE + ' .qs-t'); page.wait_for_timeout(400); page.mouse.move(700, 880)
    det = W(f"""(() => {{ const e = document.querySelector({QE!r}); const t = s => {{ const x = e.querySelector(s); return x ? x.textContent : null; }};
      return [t('.qs-body'), !!e.querySelector('.qs-td'), t('.qs-memo'), getComputedStyle(e.querySelector('.qs-memo')).backgroundColor, !!e.querySelector('.qs-bn'), [...e.querySelectorAll('.qs-act button')].map(x => x.textContent.trim())]; }})()""")
    check('④ 펼친 퀘스트 — 개요 · 메모(크림빛 쪽지) · [완료] [상세 내용] · 할 일 · 배너는 여기 없음(v8.6 — 상세 내용 창에서만)', det[0].startswith('테라스에서') and det[1] is False and det[2].startswith('장갑') and det[3] == 'rgb(251, 246, 232)' and det[4] is False and det[5] == ['완료', '상세 내용'], det)

    # ① 보상 · 실패 시 글자 색
    col = W(f"""(() => {{ const e = document.querySelector({QE!r}), c = s => getComputedStyle(e.querySelector(s)).color; return [c('.qs-rw i'), c('.qs-pn i'), c('.qs-rw span'), c('.qs-pn span'), getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(), c('.qs-rw i .ic')]; }})()""")
    g, r_, tx1, tx2 = W(RGB, col[0]), W(RGB, col[1]), W(RGB, col[2]), W(RGB, col[3])
    check('① ‘보상’ 글자 = 초록(옅게) · ‘실패 시’ 글자 = 빨강(옅게) · 그림도 같은 색', g and r_ and g[1] > g[0] + 25 and g[1] > g[2] and r_[0] > r_[1] + 60 and r_[0] > r_[2] + 60 and col[5] == col[0], col)
    check('① 적은 글(케이크 · 주말 하루 반납)은 기본색', tx1 == [36, 35, 33] and tx2 == [36, 35, 33], [col[2], col[3]])
    page.click(QE + ' .qs-row', button='right'); page.wait_for_timeout(300)
    page.click('body > .menu button:has-text("복사")'); page.wait_for_timeout(300)
    clip = W("navigator.clipboard.readText()")
    check('④ 복사 — 개요 · 할 일(1. 2. …) · 메모 · 보상 · 실패 시', '1. 테라스 장면 초고' in clip and '4. 소리 내어 읽기' in clip and '메모: 장갑' in clip and '보상: 케이크' in clip and '실패 시: 주말 하루 반납' in clip, clip)
    al = W(f"Find.namesOf({{ i: S.items[{QS!r}] }}).aliases")
    check('④ 찾기 — 할 일 · 메모의 글로도', any('소리 내어 읽기' in x and '장갑 묘사' in x for x in al), al)

    # ④ 전에 ‘내용’으로 적은 것 = 개요 칸에 그대로 · 고칠 때 제목은 끝에 커서
    W(f"(id) => {{ const w = S.items[id], nw = jcopy(w); nw.pages[0].qs.push({{ id: 'old1', t: '1화 퇴고', lv: 2, b: '전에 내용으로 적은 글', due: ({DAY})(-1) }}); tx(null, put => put('items', id, nw), {{ quiet: true }}); }}", QS); page.wait_for_timeout(400); W(HIDE)
    W(f"() => {{ Quest.editQuest({QS!r}, 'old1'); }}"); page.wait_for_timeout(450)
    ed = W("(() => { const t = document.getElementById('f-t'), d = document.querySelector('.dlg.qs-dlg'); return [document.querySelector('.dlg h3').textContent, document.getElementById('f-b').value, document.querySelector('.qs-kind button.on').textContent.trim(), document.activeElement === d, document.querySelectorAll('#f-td .qs-tdr').length]; })()")
    check('④ 전의 ‘내용’ = 개요 칸에 그대로 · 서브 · 창 이름 ‘상세 내용’ · 칸에 커서를 두지 않음(v8.6 — 보는 것이 먼저)', ed == ['상세 내용', '전에 내용으로 적은 글', '서브', True, 1], ed)

    # ⑤ 배너 그림 — 눌러서 고르기 → 취소 = 남는 것 없음
    with page.expect_file_chooser() as fc: page.click('.qs-bnadd')
    fc.value.set_files(WIDE); page.wait_for_timeout(900)
    bn = W("(() => { const f = document.querySelector('.qs-bnf'), p = f.querySelector('.qs-bnp'), im = p.querySelector('img'); return [f.dataset.s, p.hidden, f.querySelector('.qs-bnadd').hidden, (im.getAttribute('src') || '').slice(0, 15), im.naturalWidth > 0, getComputedStyle(im).objectFit, Math.round(p.getBoundingClientRect().height), p.classList.contains('mv')]; })()")
    check('⑤ 눌러서 고르면 점선 자리 대신 그림 배너(128 높이 · 꽉 차게)', bn[:6] == ['pic', False, True, 'data:image/jpeg', True, 'cover'] and bn[6] == 128, bn)
    check('⑤ 가로로 긴 그림은 위아래로 남는 것이 있을 때만 끌기(640×200 → 남음)', bn[7] is True, bn)
    check('⑤ 고르기만 해서는 저장소에 올라가지 않음', W(NBLOB) == n0, [n0, W(NBLOB)])
    page.keyboard.press('Escape'); page.wait_for_timeout(350)
    check('⑤ 취소 = 그림 · 퀘스트 그대로(저장소에 남는 것 없음)', W(NBLOB) == n0 and 'img' not in qs()[1] and not W("!!document.querySelector('.dlg')"), [W(NBLOB), qs()[1]])
    # 붙여넣기 → 저장
    W(f"() => {{ Quest.editQuest({QS!r}, {QID!r}); }}"); page.wait_for_timeout(450)
    page.focus('#f-b')
    pv = W(FILEJS, {'w': 600, 'h': 180, 'c': '#7A1F2B', 'n': '붙인 그림.png', 'how': 'paste'}); page.wait_for_timeout(900)
    check('⑤ 창에서 그림 붙여넣기(글 칸에 커서가 있어도) = 배너로', pv is True and W("document.querySelector('.qs-bnf').dataset.s") == 'pic' and W("document.getElementById('f-b').value").startswith('테라스에서'))
    page.click('.dlg .ibtn.primary'); page.wait_for_timeout(900)
    q = qs()[0]; B1 = q.get('img')
    check('⑤ [저장]에서 저장소에 · 퀘스트에 그림(img) · 다른 칸은 그대로', bool(B1) and W(NBLOB) == n0 + 1 and W(f"!!window.__fbStore.blobs[{B1!r}]") and q.get('td', '').count('\n') == 3 and q.get('n', '').startswith('장갑') and 'iy' not in q, q)
    check('⑤ 정리 표가 셈(refsOf — 지우지 않게)', W(f"Scrap.refsOf(S.items[{QS!r}]).includes('b:{B1}')"))
    wb = W(f"[!!document.querySelector({QE!r} + '.open'), !!document.querySelector({QE!r} + ' .qs-bn'), !!document.querySelector({Q!r} + ' .qs-bn')]")
    check('⑤ 그림이 있어도 위젯의 펼친 줄에는 배너 없음(v8.6 — 상세 내용 창에서만)', wb == [True, False, False], wb)
    # 세로 그림으로 바꾸기 → 끌어서 보이는 자리
    W(f"() => {{ Quest.editQuest({QS!r}, {QID!r}); }}"); page.wait_for_timeout(500)
    check('⑤ 상세 내용 창 — 있던 그림이 배너에', W("(() => { const f = document.querySelector('.qs-bnf'); return f.dataset.s === 'pic' && f.querySelector('img').naturalWidth > 0; })()"))
    page.hover('.qs-bnp'); page.wait_for_timeout(250)
    hov = W("[getComputedStyle(document.querySelector('.qs-bnb')).opacity, [...document.querySelectorAll('.qs-bnb button')].map(b => b.textContent.trim())]")
    check('⑤ 그림에 손을 올리면 [바꾸기] [빼기]', hov == ['1', ['바꾸기', '빼기']], hov)
    with page.expect_file_chooser() as fc: page.click('.qs-bnch')
    fc.value.set_files(TALL); page.wait_for_timeout(900)
    r = W("(() => { const q = document.querySelector('.qs-bnp').getBoundingClientRect(); return [q.left, q.top, q.width, q.height]; })()")
    cx, cy = r[0] + r[2] / 2, r[1] + r[3] / 2
    op0 = W("document.querySelector('.qs-bnp img').style.objectPosition")
    page.mouse.move(cx, cy); page.mouse.down(); page.mouse.move(cx, cy + 40, steps=5); page.mouse.move(cx, cy + 5000, steps=3); page.mouse.up(); page.wait_for_timeout(200)
    op1 = W("document.querySelector('.qs-bnp img').style.objectPosition")
    check('⑤ 세로 그림 — 아래로 끌면 그림의 위쪽이 보임(끝에서 멈춤 0%)', op0 == '50% 50%' and op1 == '50% 0%', [op0, op1])
    page.mouse.move(cx, cy); page.mouse.down(); page.mouse.move(cx, cy - 30, steps=5); page.mouse.up(); page.wait_for_timeout(200)
    op2 = W("parseFloat(document.querySelector('.qs-bnp img').style.objectPosition.split(' ')[1])")
    check('⑤ 위로 끌면 아래쪽으로(0 → 조금)', 0 < op2 < 30, op2)
    check('⑤ 바꾸기만 해서는 저장소 그대로', W(NBLOB) == n0 + 1)
    page.click('.dlg .ibtn.primary'); page.wait_for_timeout(900)
    q = qs()[0]; B2 = q.get('img')
    check('⑤ 저장 — 새 그림 · 보이는 자리(iy) · 전 그림은 정리 표에(하루 뒤 지움 — 되돌리기 여유)', B2 and B2 != B1 and abs(q.get('iy', 50) - op2) <= 1 and W(NBLOB) == n0 + 2 and W(f"Object.values(S.gone || {{}}).some(g => g.ref === 'b:{B1}')") and not W(f"Object.values(S.gone || {{}}).some(g => g.ref === 'b:{B2}')"), [q.get('img'), q.get('iy'), W("Object.values(S.gone || {}).map(g => g.ref)")])
    W(f"() => {{ Quest.editQuest({QS!r}, {QID!r}); }}"); page.wait_for_timeout(500)
    wp = W("document.querySelector('.qs-bnp img').style.objectPosition"); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('⑤ 상세 내용 창을 다시 열면 배너가 맞춘 자리 그대로', wp == f"50% {q.get('iy')}%", wp)
    # 끌어 놓기 · 빼기
    W(f"() => {{ Quest.editQuest({QS!r}, 'old1'); }}"); page.wait_for_timeout(450)
    dv = W(FILEJS, {'w': 500, 'h': 500, 'c': '#3C6E57', 'n': '놓은 그림.png', 'how': 'drop', 'sel': '.dlg.qs-dlg #f-n'}); page.wait_for_timeout(900)
    check('⑤ 창 어디에나 그림을 끌어 놓으면 배너로(판에는 안 놓임)', dv is True and W("document.querySelector('.qs-bnf').dataset.s") == 'pic' and W(f"Object.values(S.items).filter(w => w.kind === 'image').length") == 0)
    page.click('.dlg .ibtn.primary'); page.wait_for_timeout(900)
    B3 = qs()[1].get('img')
    check('⑤ 다른 퀘스트에도 그림 — 위젯 하나에 그림 여럿을 정리 표가 따로 셈', bool(B3) and W(f"['b:{B2}', 'b:{B3}'].every(r => Scrap.refsOf(S.items[{QS!r}]).includes(r))"))
    W(f"() => {{ Quest.editQuest({QS!r}, 'old1'); }}"); page.wait_for_timeout(450)
    page.hover('.qs-bnp'); page.click('.qs-bnrm'); page.wait_for_timeout(200)
    check('⑤ [빼기] = 다시 점선 자리', W("(() => { const f = document.querySelector('.qs-bnf'); return [f.dataset.s, f.querySelector('.qs-bnp').hidden, f.querySelector('.qs-bnadd').hidden]; })()") == ['none', True, False])
    page.click('.dlg .ibtn.primary'); page.wait_for_timeout(600)
    check('⑤ 저장 — 그림 뺌 · 정리 표에', 'img' not in qs()[1] and W(f"Object.values(S.gone || {{}}).some(g => g.ref === 'b:{B3}')") and not W(f"Scrap.refsOf(S.items[{QS!r}]).includes('b:{B3}')"))
    W("undo()"); page.wait_for_timeout(600)
    check('⑤ 되돌리기 — 그림이 돌아오고 정리 표에서 빠짐', qs()[1].get('img') == B3 and not W(f"Object.values(S.gone || {{}}).some(g => g.ref === 'b:{B3}')"), qs()[1])
    # 그림 아닌 파일
    W(f"() => {{ Quest.editQuest({QS!r}, 'old1'); }}"); page.wait_for_timeout(450)
    W("""() => { const dt = new DataTransfer(); dt.items.add(new File(['글'], '메모.txt', { type: 'text/plain' })); document.querySelector('.dlg.qs-dlg').dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true })); }"""); page.wait_for_timeout(300)
    check('⑤ 그림이 아닌 파일 = 알림만(그림 그대로)', '그림 파일만' in (W(TOAST) or '') and W("document.querySelector('.qs-bnf').dataset.s") == 'pic', W(TOAST))
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    # 퀘스트를 지우면 그림도 정리 표에
    page.click(f'{Q} .qs-q[data-q="old1"] .qs-row', button='right'); page.wait_for_timeout(300)
    page.click('body > .menu button:has-text("퀘스트 지우기")'); page.wait_for_timeout(500)
    check('⑤ 퀘스트를 지우면 그 그림도 정리 표에', len(qs()) == 1 and W(f"Object.values(S.gone || {{}}).some(g => g.ref === 'b:{B3}')"))
    W(HIDE)

    # ⑥ 폰 폭
    pc = b.new_context(viewport={'width': 390, 'height': 800}, device_scale_factor=2, has_touch=True, is_mobile=True); install_routes(pc); pp = pc.new_page()
    pp.on('pageerror', lambda e: errs.append('phone: ' + str(e))); pp.on('console', lambda m: m.type == 'error' and errs.append('phone: ' + m.text))
    P = pp.evaluate; pp.set_default_timeout(8000)
    pp.goto(URL); pp.wait_for_timeout(1800)
    P(SEED); pp.wait_for_timeout(700)
    P("() => { Story.setView && Story.setView('desk'); }"); pp.wait_for_timeout(500)
    PQ = P("() => Story.attach('quest', Canvas.curZone().id, { quiet: true })"); pp.wait_for_timeout(600)
    P(f"(id) => {{ const w = S.items[id], nw = jcopy(w); nw.pages = [{{ id: 'p1', name: '', groups: [], qs: [{{ id: 'pq', t: '폰에서 고치기', m: 1, lv: 3, b: '개요', td: '하나\\n둘', n: '메모', r: '보상', p: '벌' }}] }}]; tx(null, put => put('items', id, nw), {{ quiet: true }}); }}", PQ); pp.wait_for_timeout(400)
    P(f"() => {{ Quest.editQuest({PQ!r}, 'pq'); }}"); pp.wait_for_timeout(600)
    ph = P("""(() => { const d = document.querySelector('.dlg.qs-dlg'), b = d.querySelector('.dlg-b'), o = d.querySelector('.qs-out'), r = d.getBoundingClientRect();
      const a = o.children[0].getBoundingClientRect(), c = o.children[1].getBoundingClientRect();
      return [r.left >= 0 && r.right <= innerWidth + 0.5, b.scrollWidth <= b.clientWidth + 1, c.top >= a.bottom - 1, document.activeElement && document.activeElement.id, [...d.querySelectorAll('#f-td .qs-tdr')].length]; })()""")
    check('⑥ 폰 — 창이 화면 안 · 가로로 넘치지 않음 · 보상 아래에 실패 시(한 줄로 쌓임) · 할 일 둘 + 새 줄 칸', ph[0] and ph[1] and ph[2] and ph[4] == 3, ph)
    check('⑥ 폰에서 고칠 때는 자판이 바로 뜨지 않음(제목에 커서를 두지 않음)', ph[3] != 'f-t', ph[3])
    pp.keyboard.press('Escape'); pp.wait_for_timeout(200)
    pc.close()

    errs2 = [e for e in errs if 'favicon' not in e]
    check('콘솔 오류 없음', not errs2, errs2[:4])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL')
