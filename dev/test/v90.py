# v9.0 시험 — 장면 묶음(작가 12/18 21:22 · 22:29 · 23:34 · 23:50)
#   ① 만들기 — ＋ 위젯 ‘장면 묶음’(스크랩존 · 이야기존) · 빈 묶음 창(끌어 놓는 자리 · 장면 넣기 메뉴 셋)
#   ② 넣기 — 그림 여러 장(이름 순 = 숫자는 숫자로 · 그림 아닌 것은 뺌) · 원본 그대로 + 작은 그림 · 본문 칸 · 위젯에는 장 수 · 표지 넉 장
#   ③ 넘겨 보기 — 원본 주소 · 한 장이 다 보이게 · ← → 스페이스 · 휠 · 눌러서 폭에 맞춤 · 긴 그림은 굴림 · 띠
#   ④ 메모 — 한 줄 · 왜 좋았나 · 내 글에 쓴다면 · 출처 · 별표(적는 대로 저장) · 띠의 점 · ‘메모만’ · ‘한눈에’
#   ⑤ zip · cbz — 폴더 안까지 · 이름 순 · 한글 이름(옛 윈도우 것도) · 4GB 넘는 zip의 끝 기록(zip64) · 같은 그림은 다시 넣지 않음
#   ⑥ 장 빼기 → 되돌리기(정리 표) · 이름 바꾸기 · 닫았다 열기 · 새로 고침 뒤에도 그대로
#   ⑦ 올리는 중 — 띠 · 위젯 글 · 멈춤 · 저장소가 안 받으면 알림
#   ⑧ 복사는 안 함(잘라내기로 옮김) · 휴지통 → 되살리기 · 완전히 지우면 하루 뒤 파일 전부 + 본문 지움
#   ⑨ 이야기존 — ＋ 위젯 · 보기 셋을 오가도 오류 없음 ⑩ 좁은 창 · 폰 — 창 안에 다 들어옴 · 콘솔 오류 없음
import os, sys, io, json, struct, zipfile, base64
sys.path.insert(0, os.path.dirname(__file__))
exec(open(os.path.join(os.path.dirname(__file__), 'v82.py'), encoding='utf-8').read().split("with sync_playwright() as pw:")[0])
from PIL import Image

def jpg(w, h, col, fmt='JPEG'):
    b = io.BytesIO(); Image.new('RGB', (w, h), col).save(b, fmt); return b.getvalue()
def make_zip():
    z = io.BytesIO()
    with zipfile.ZipFile(z, 'w') as f:
        f.writestr(zipfile.ZipInfo('겨울 온실 2권/10.jpg'), jpg(300, 420, (200, 180, 160)), zipfile.ZIP_DEFLATED)
        f.writestr(zipfile.ZipInfo('겨울 온실 2권/2.jpg'), jpg(300, 420, (160, 190, 200)), zipfile.ZIP_STORED)
        f.writestr(zipfile.ZipInfo('겨울 온실 2권/1.png'), jpg(320, 440, (210, 200, 170), 'PNG'), zipfile.ZIP_DEFLATED)
        f.writestr(zipfile.ZipInfo('겨울 온실 2권/읽어 보세요.txt'), '그림이 아님'.encode('utf-8'), zipfile.ZIP_DEFLATED)
        f.writestr(zipfile.ZipInfo('__MACOSX/겨울 온실 2권/._1.png'), b'junk', zipfile.ZIP_STORED)
        f.writestr(zipfile.ZipInfo('AAAA.jpg'), jpg(280, 400, (180, 200, 180)), zipfile.ZIP_DEFLATED)
    return z.getvalue()
def to_zip64(z):   # 끝 기록을 ‘큰 수는 다른 곳에’ 꼴로 바꾸고, 첫 줄의 자리 값도 덧칸(0x0001)으로 옮김 — 4GB 넘는 zip이 쓰는 모양
    e = z.rfind(b'PK\x05\x06'); cnt, csz, cof = struct.unpack('<HII', z[e + 10:e + 20]); cd = z[cof:cof + csz]
    nl, xl, cl = struct.unpack('<HHH', cd[28:34]); lo = struct.unpack('<I', cd[42:46])[0]; n = 46 + nl + xl + cl
    first = cd[:30] + struct.pack('<H', xl + 12) + cd[32:42] + struct.pack('<I', 0xFFFFFFFF) + cd[46:46 + nl + xl] + struct.pack('<HHQ', 1, 8, lo) + cd[46 + nl + xl:n]
    cd2 = first + cd[n:]
    z64 = struct.pack('<IQHHIIQQQQ', 0x06064b50, 44, 45, 45, 0, 0, cnt, cnt, len(cd2), cof)
    loc = struct.pack('<IIQI', 0x07064b50, 0, cof + len(cd2), 1)
    return z[:cof] + cd2 + z64 + loc + struct.pack('<IHHHHIIH', 0x06054b50, 0, 0, 0xFFFF, 0xFFFF, 0xFFFFFFFF, 0xFFFFFFFF, 0)
ZIP = make_zip(); ZIPKR = ZIP.replace(b'AAAA.jpg', '온실'.encode('euc-kr') + b'.jpg'); ZIP64 = to_zip64(ZIP)

HELP = r"""() => {
  window.__mk = async (name, w = 400, h = 560, hue = 30) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = `hsl(${hue} 42% 84%)`; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; g.font = '600 44px sans-serif'; g.fillText(name, 18, 70);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)); return new File([b], name, { type: 'image/jpeg' }); };
  window.__b64 = (s, name, type) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new File([u], name, { type: type || '' }); };
  window.__body = wid => (window.__fbStore.bodies || {})[wid];
  window.__sf = wid => Object.keys(window.__fbFiles).filter(k => k.startsWith('shots/' + wid + '/'));
}"""
def wait_up(page, W, ms=12000):
    for _ in range(int(ms / 150)):
        page.wait_for_timeout(150)
        if not W("Shots.uploading"): break
    page.wait_for_timeout(500)
B64 = lambda b: base64.b64encode(b).decode()

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch(); errs = []
    ctx = b.new_context(viewport={'width': 1400, 'height': 900}, device_scale_factor=1); install_routes(ctx); page = ctx.new_page()
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    page.on('pageerror', lambda e: errs.append('pc: ' + str(e))); page.on('console', lambda m: m.type == 'error' and errs.append('pc: ' + m.text))
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800); W(HELP)
    W("App.setSpace('scrap')"); page.wait_for_timeout(600); W(HIDE)
    check('판 표시 = 지금 판(v9.0 이상)', W("document.getElementById('ver').textContent") == W("VERSION") and [int(x) for x in W("VERSION")[1:].split('.')] >= [int(x) for x in 'v9.0'[1:].split('.')], W("VERSION"))

    # ① 만들기
    page.click('#wbadd'); page.wait_for_timeout(300)
    wa = W(MENU); check('① 스크랩존 ＋ 위젯 메뉴에 ‘장면 묶음’', any(x.startswith('장면 묶음') for x in wa), wa)
    menu_pick(page, '장면 묶음'); page.wait_for_timeout(700)
    wid = W("(Object.values(S.items).find(w => w.kind === 'shots') || {}).id")
    check('① 위젯이 생기고 묶음 창이 열림(빈 묶음)', bool(wid) and W("!!document.querySelector('.sx-bd.sx-none .sx')"), wid)
    check('① 빈 묶음 — 끌어 놓는 자리 + ‘장면 넣기’ · 메모 칸 · 띠는 숨음', W("!!document.querySelector('.sx-stage .sx-drop .sx-add2') && getComputedStyle(document.querySelector('.sx-memo')).display === 'none' && document.querySelector('.sx-strip').hidden"))
    page.click('.sx-top .sx-add'); page.wait_for_timeout(300); am = W(MENU)
    check('① 장면 넣기 메뉴 — 그림 고르기 · PDF(v9.1) · 폴더째 · zip · cbz(+ v9.2 PDF 설정 안내)', len(am) == 5 and am[4].startswith('PDF 설정 안내') and am[0].startswith('그림 고르기') and am[1].startswith('PDF') and am[2].startswith('폴더째') and am[3].startswith('zip'), am)
    page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('① 메뉴만 닫히고 창은 그대로', W("!!document.querySelector('.sx-bd') && !document.querySelector('body > .menu')"))
    check('① 판의 위젯 — 빈 묶음 글 · 이름 ‘장면 묶음’', W(f"(() => {{ const e = document.querySelector('.wbw[data-wb=\"{wid}\"]'); return !!e.querySelector('.sx-empty') && e.querySelector('.wbw-t').textContent === '장면 묶음'; }})()"))

    # ② 넣기 — 그림 여러 장(이름이 뒤섞여 와도 이름 순 · 그림 아닌 것은 뺌)
    W("""async (wid) => { const names = ['p10.jpg', 'p2.jpg', 'p1.jpg', 'p12.jpg', 'p3.jpg', 'p11.jpg', 'p4.jpg', 'p5.jpg', 'p6.jpg', 'p7.jpg', 'p8.jpg', 'p9.jpg']; const fs = [];
      for (const n of names) fs.push(await window.__mk(n, 400, 560, parseInt(n.slice(1)) * 27)); fs.push(new File(['x'], '메모.txt', { type: 'text/plain' })); Shots.addFiles(wid, fs); }""", wid)
    wait_up(page, W)
    bd = W("(wid) => window.__body(wid).pages.map(p => p.nm)", wid)
    check('② 12장 — 이름 순(p1 · p2 · … · p10 · p11 · p12)', bd == [f'p{i}.jpg' for i in range(1, 13)], bd)
    t2 = W(TOAST); check('② 알림 — 12장을 넣었어요 · 1개는 뺌', '12장을 넣었어요' in t2 and '1개는 뺌' in t2, t2); W(HIDE)
    fl = W("(wid) => { const b = window.__body(wid).pages, f = window.__fbFiles; return [window.__sf(wid).length, b.every(p => f[`shots/${wid}/${p.id}.${p.e}`] && f[`shots/${wid}/${p.id}.t.jpg`]), b.every(p => p.k === 't' && p.tk === 't' && p.w === 400 && p.h === 560 && p.e === 'jpg' && p.b > 0), f[`shots/${wid}/${b[0].id}.jpg`].type, f[`shots/${wid}/${b[0].id}.jpg`].size === b[0].b, f[`shots/${wid}/${b[0].id}.jpg`].meta.customMetadata.item === wid]; }", wid)
    check('② 저장소 — 장마다 원본 + 작은 그림(24개) · 크기 · 주소 토큰 · 원본 그대로(바이트 같음)', fl[0] == 24 and fl[1] and fl[2] and fl[3] == 'image/jpeg' and fl[4] and fl[5], fl)
    it = W("(wid) => { const w = S.items[wid]; return [w.n, w.m, (w.cv || []).length, w.cv[0].id === window.__body(wid).pages[0].id, JSON.stringify(w).length]; }", wid)
    check('② 위젯에는 장 수 · 표지 넉 장만(판 자료가 가벼움)', it[:4] == [12, 0, 4, True] and it[4] < 600, it)
    cd = W(f"(() => {{ const e = document.querySelector('.wbw[data-wb=\"{wid}\"]'); return [e.querySelectorAll('.sx-cov > span img').length, e.querySelector('.sx-cm').textContent]; }})()")
    check('② 판의 위젯 — 넉 장이 겹쳐 보이고 ‘12장’', cd == [4, '12장'], cd)

    # ③ 넘겨 보기
    st = W("""(wid) => { const im = document.querySelector('.sx-im'), pg = document.querySelector('.sx-pg'), b = window.__body(wid).pages, r = im.getBoundingClientRect(), q = pg.getBoundingClientRect();
      return [im.src === Store.fileUrl(`shots/${wid}/${b[0].id}.jpg`, b[0].k), im.src.startsWith('blob:'), r.top >= q.top && r.bottom <= q.bottom && r.left >= q.left && r.right <= q.right, Math.abs(r.width / r.height - 400 / 560) < 0.01, document.querySelector('.sx-no').textContent.replace(/\\s+/g, ' ').trim(), pg.scrollHeight <= pg.clientHeight + 1]; }""", wid)
    check('③ 큰 그림 = 원본 주소 · 한 장이 다 보이게(비율 그대로 · 굴릴 것 없음) · ‘1 / 12’', st[0] and st[1] and st[2] and st[3] and st[4] == '1 / 12' and st[5], st)
    check('③ 첫 장 — 앞 단추는 흐림 · 띠에 12장 · 첫 장에 표시', W("document.querySelector('.sx-nv.prev').disabled && !document.querySelector('.sx-nv.next').disabled && document.querySelectorAll('.sx-th').length === 12 && document.querySelector('.sx-th.on span').textContent === '1'"))
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(200); page.keyboard.press(' '); page.wait_for_timeout(200)
    check('③ → · 스페이스 → 3번째 장', W("document.querySelector('.sx-th.on span').textContent") == '3' and W("document.querySelector('.sx-mi').textContent") == '3번째 장')
    page.keyboard.press('ArrowLeft'); page.wait_for_timeout(200)
    check('③ ← → 2번째 장', W("document.querySelector('.sx-th.on span').textContent") == '2')
    page.click('.sx-nv.next'); page.wait_for_timeout(200); check('③ 다음 단추 → 3번째 장', W("document.querySelector('.sx-th.on span').textContent") == '3')
    r = W("(() => { const r = document.querySelector('.sx-stage').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()")
    page.mouse.move(r[0], r[1]); page.mouse.wheel(0, 120); page.wait_for_timeout(350)
    check('③ 휠 아래 → 4번째 장', W("document.querySelector('.sx-th.on span').textContent") == '4')
    page.mouse.wheel(0, -120); page.wait_for_timeout(350)
    check('③ 휠 위 → 3번째 장', W("document.querySelector('.sx-th.on span').textContent") == '3')
    page.keyboard.press('End'); page.wait_for_timeout(200); check('③ End → 마지막 장 · 다음 단추 흐림', W("document.querySelector('.sx-th.on span').textContent") == '12' and W("document.querySelector('.sx-nv.next').disabled"))
    page.keyboard.press('Home'); page.wait_for_timeout(200)
    page.click('.sx-im'); page.wait_for_timeout(300)
    bg = W("(() => { const s = document.querySelector('.sx'), r = s.getBoundingClientRect(); return [s.classList.contains('big'), Math.round(r.width) === innerWidth && Math.round(r.height) === innerHeight, getComputedStyle(document.querySelector('.sx-zbar')).display !== 'none']; })()")
    check('③ 그림을 누르면 크게 보기(화면 가득 · 크기 막대) — v9.0.1', bg == [True, True, True], bg)
    page.click('.sx-zx'); page.wait_for_timeout(250); check('③ 닫기 단추 → 묶음 창으로', W("!document.querySelector('.sx').classList.contains('big')") and W("!!document.querySelector('.sx-bd')"))
    page.click('.sx-th:nth-child(5)'); page.wait_for_timeout(250); check('③ 띠의 5번을 누르면 5번째 장', W("document.querySelector('.sx-mi').textContent") == '5번째 장' and W("document.querySelector('.sx-no').textContent.replace(/\\s+/g, ' ').trim()") == '5 / 12')

    # ④ 메모
    page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(250)
    page.fill('.sx-t', '장갑을 벗어 주는 손'); page.fill('.sx-y', '말과 손이 어긋나는 순간.\n칸이 좁아졌다 넓어지는 호흡.'); page.fill('.sx-u', '3화 온실 장면에'); page.fill('.sx-s', '겨울 온실 2권 34쪽')
    page.wait_for_timeout(1900)
    m3 = W("(wid) => { const p = window.__body(wid).pages[2]; return [p.t, p.y, p.u, p.s, !!p.at]; }", wid)
    check('④ 적는 대로 저장 — 한 줄 · 왜 좋았나 · 내 글에 쓴다면 · 출처', m3 == ['장갑을 벗어 주는 손', '말과 손이 어긋나는 순간.\n칸이 좁아졌다 넓어지는 호흡.', '3화 온실 장면에', '겨울 온실 2권 34쪽', True], m3)
    check('④ 띠의 3번에 점 · 아래 ‘메모한 장 1’ · 위젯 m = 1', W("document.querySelector('.sx-th:nth-child(3)').classList.contains('m') && document.querySelector('.sx-cnt b').textContent === '메모한 장 1'") and W(f"S.items['{wid}'].m") == 1)
    page.click('.sx-st'); page.wait_for_timeout(900)
    check('④ 별표 — 눌린 모양 · 저장', W("document.querySelector('.sx-st').getAttribute('aria-pressed')") == 'true' and W("(wid) => window.__body(wid).pages[2].st", wid) == 1)
    page.click('.sx-th:nth-child(7)'); page.wait_for_timeout(250)
    check('④ 다른 장으로 가면 칸이 비어 있음', W("[document.querySelector('.sx-t').value, document.querySelector('.sx-y').value, document.querySelector('.sx-s').value].join('|')") == '||')
    page.fill('.sx-t', '돌아서는 뒷모습'); page.keyboard.press('Escape'); page.wait_for_timeout(200)
    check('④ 쓰는 중의 Esc = 칸에서 나오기(창은 그대로)', W("!!document.querySelector('.sx-bd')") and W("document.activeElement.classList.contains('sx')"))
    page.keyboard.press('ArrowLeft'); page.wait_for_timeout(900)
    check('④ 장을 넘기면 바로 저장(7번째 장의 한 줄)', W("(wid) => window.__body(wid).pages[6].t", wid) == '돌아서는 뒷모습' and W("document.querySelector('.sx-mi').textContent") == '6번째 장')
    page.click('.sx-view [data-v="memo"]'); page.wait_for_timeout(300)
    mo = W("[document.querySelectorAll('.sx-th').length, [...document.querySelectorAll('.sx-th span')].map(s => s.textContent).join(','), document.querySelector('.sx-no').textContent.replace(/\\s+/g, ' ').trim(), document.querySelector('.sx-t').value]")
    check('④ ‘메모만’ — 메모한 두 장만(3 · 7) · ‘1 / 2’ · 첫 메모가 보임', mo == [2, '3,7', '1 / 2', '장갑을 벗어 주는 손'], mo)
    page.keyboard.press('ArrowRight'); page.wait_for_timeout(250); check('④ ‘메모만’에서 → = 다음 메모(7번째 장)', W("document.querySelector('.sx-mi').textContent") == '7번째 장' and W("document.querySelector('.sx-nv.next').disabled"))
    page.click('.sx-view [data-v="grid"]'); page.wait_for_timeout(300)
    gr = W("[document.querySelectorAll('.sx-grid .sx-gc').length, document.querySelectorAll('.sx-grid .sx-gc.m').length, document.querySelector('.sx-grid .sx-gc:nth-child(3) .t').textContent, document.querySelector('.sx-mid').hidden, document.querySelector('.sx-strip').hidden, getComputedStyle(document.querySelector('.sx-grid')).scrollbarWidth]")
    check('④ ‘한눈에’ — 12장 전부 · 메모한 두 장에 점 · 한 줄이 아래에 · 막대 없음', gr == [12, 2, '장갑을 벗어 주는 손', True, True, 'none'], gr)
    page.click('.sx-grid .sx-gc:nth-child(9)'); page.wait_for_timeout(300)
    check('④ ‘한눈에’에서 누르면 그 장을 넘겨 보기로', W("document.querySelector('.sx-view .on').dataset.v") == 'flip' and W("document.querySelector('.sx-mi').textContent") == '9번째 장')

    # ⑤ zip · cbz
    zr = W("""async (a) => { const [z, zk, z64] = a; const out = {};
      const ens = await Shots.Zip.read(window.__b64(z, '겨울 온실 2권.zip', 'application/zip')); out.names = ens.map(e => e.name);
      const one = ens.find(e => e.name.endsWith('/2.jpg')), bm = await createImageBitmap(await one.blob('image/jpeg')); out.stored = [one.method, bm.width, bm.height];
      const two = ens.find(e => e.name.endsWith('/1.png')), bm2 = await createImageBitmap(await two.blob('image/png')); out.defl = [two.method, bm2.width, bm2.height];
      out.kr = (await Shots.Zip.read(window.__b64(zk, 'k.zip'))).map(e => e.name).pop();
      const e64 = await Shots.Zip.read(window.__b64(z64, 'big.zip')); out.n64 = e64.length; const f = e64[0], bm3 = await createImageBitmap(await f.blob('image/jpeg')); out.first64 = [f.name, bm3.width, bm3.height];
      return out; }""", [B64(ZIP), B64(ZIPKR), B64(ZIP64)])
    check('⑤ zip 목차 — 폴더 안까지 여섯 줄 · 한글 이름', len(zr['names']) == 6 and '겨울 온실 2권/10.jpg' in zr['names'], zr['names'])
    check('⑤ 그대로 든 것(저장) · 눌러 든 것(deflate) 둘 다 원본 그림으로 풀림', zr['stored'] == [0, 300, 420] and zr['defl'] == [8, 320, 440], [zr['stored'], zr['defl']])
    check('⑤ 옛 윈도우 zip의 한글 이름(EUC-KR)도 읽음', zr['kr'] == '온실.jpg', zr['kr'])
    check('⑤ 4GB 넘는 zip의 끝 기록(zip64) — 줄 수 · 첫 줄의 자리(덧칸)로 그림이 풀림', zr['n64'] == 6 and zr['first64'] == ['겨울 온실 2권/10.jpg', 300, 420], [zr['n64'], zr['first64']])
    W("(a) => Shots.addFiles(a[0], [window.__b64(a[1], '겨울 온실 2권.zip', 'application/zip')])", [wid, B64(ZIP)]); wait_up(page, W)
    zb = W("(wid) => window.__body(wid).pages.slice(12).map(p => [p.nm, p.e, p.w, p.h].join(' '))", wid)
    check('⑤ zip을 넣으면 쪽마다 한 장 — 이름 순(폴더 안 1 · 2 · 10 → AAAA) · 그림 아닌 것 · 잡것은 뺌', zb == ['1.png png 320 440', '2.jpg jpg 300 420', '10.jpg jpg 300 420', 'AAAA.jpg jpg 280 400'], zb)
    tz = W(TOAST); check('⑤ 알림 — 4장을 넣었어요 · 1개는 뺌', '4장을 넣었어요' in tz and '1개는 뺌' in tz, tz); W(HIDE)
    zf = W("(wid) => { const p = window.__body(wid).pages[12], f = window.__fbFiles[`shots/${wid}/${p.id}.png`]; return [f && f.type, f && f.size === p.b, window.__sf(wid).length, S.items[wid].n]; }", wid)
    check('⑤ zip 안의 png도 원본 그대로(종류 · 바이트) · 모두 16장', zf == ['image/png', True, 32, 16], zf)
    W("(a) => Shots.addFiles(a[0], [window.__b64(a[1], '겨울 온실 2권.zip', 'application/zip')])", [wid, B64(ZIP)]); wait_up(page, W, 3000)
    td = W(TOAST); check('⑤ 같은 zip을 다시 넣으면 — 이미 들어 있는 그림(다시 넣지 않음)', '이미 들어 있는 그림' in td and W(f"S.items['{wid}'].n") == 16 and W("(wid) => window.__sf(wid).length", wid) == 32, td); W(HIDE)

    # ⑥ 장 빼기 → 되돌리기 · 이름 · 닫았다 열기 · 새로 고침
    page.keyboard.press('Home'); page.wait_for_timeout(200); page.keyboard.press('ArrowRight'); page.wait_for_timeout(200)
    pid2 = W("(wid) => window.__body(wid).pages[1].id", wid)
    page.click('.sx-del'); page.wait_for_timeout(700)
    dl = W("(a) => { const [wid, pid] = a; const g = Object.values(S.gone || {}).filter(x => x && x.item === wid).map(x => x.ref).sort(); return [window.__body(wid).pages.length, window.__body(wid).pages.some(p => p.id === pid), g, S.items[wid].n, document.querySelector('.sx-mi').textContent]; }", [wid, pid2])
    check('⑥ 장 빼기 — 15장 · 그 장의 원본 · 작은 그림이 정리 표에(하루 뒤 지움) · 다음 장이 보임', dl[0] == 15 and not dl[1] and dl[2] == [f'f:shots/{wid}/{pid2}.jpg', f'f:shots/{wid}/{pid2}.t.jpg'] and dl[3] == 15 and dl[4] == '2번째 장', dl)
    check('⑥ 알림에 ‘되돌리기’', '2번째 장을 뺐어요' in W(TOAST) and W("!!document.querySelector('#toast button')"))
    page.click('#toast button'); page.wait_for_timeout(700)
    ud = W("(a) => { const [wid, pid] = a; return [window.__body(wid).pages.length, window.__body(wid).pages[1].id === pid, Object.values(S.gone || {}).filter(x => x && x.item === wid).length, S.items[wid].n, window.__sf(wid).length]; }", [wid, pid2])
    check('⑥ 되돌리기 — 제자리(2번째)로 · 정리 표에서 빠짐 · 파일 그대로', ud == [16, True, 0, 16, 32], ud); W(HIDE)
    page.dblclick('.sx-name'); page.wait_for_timeout(400)
    page.fill('.backdrop:not(.sx-bd) input', '겨울 온실 — 손이 먼저 나가는 장면'); page.keyboard.press('Enter'); page.wait_for_timeout(500)
    check('⑥ 이름 바꾸기(창의 이름을 두 번 누름) — 창 · 위젯 둘 다', W("document.querySelector('.sx-name').textContent") == '겨울 온실 — 손이 먼저 나가는 장면' and W(f"document.querySelector('.wbw[data-wb=\"{wid}\"] .wbw-t').textContent") == '겨울 온실 — 손이 먼저 나가는 장면')
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    check('⑥ (v9.4) 한눈에서 카드를 눌러 들어온 창 — Esc는 한 겹씩: 먼저 한눈에로', W("!!document.querySelector('.sx-bd') && !document.querySelector('.sx-grid').hidden"))
    page.keyboard.press('Escape'); page.wait_for_timeout(400)
    check('⑥ Esc → 창 닫힘 · 위젯에 ‘16장 · 메모 2’', W("!document.querySelector('.sx-bd')") and W(f"document.querySelector('.wbw[data-wb=\"{wid}\"] .sx-cm').textContent") == '16장 · 메모 2')
    page.click(f'.wbw[data-wb="{wid}"] .sx-cov'); page.wait_for_timeout(600)
    check('⑥ 위젯을 누르면 다시 열림(첫 장부터)', W("!!document.querySelector('.sx-bd')") and W("document.querySelector('.sx-mi').textContent") == '1번째 장')
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    page.reload(); page.wait_for_timeout(2000); W(HELP); W("App.setSpace('scrap')"); page.wait_for_timeout(600); W(HIDE)
    rl = W(f"(() => {{ const e = document.querySelector('.wbw[data-wb=\"{wid}\"]'), im = e.querySelector('.sx-cov img'); return [e.querySelectorAll('.sx-cov img').length, im.src.includes('/shots/{wid}/') && im.src.includes('.t.jpg') && im.src.includes('token=t'), e.querySelector('.sx-cm').textContent]; }})()")
    check('⑥ 새로 고침 뒤 — 위젯의 표지(작은 그림 주소 + 토큰) · 장 수 그대로', rl == [4, True, '16장 · 메모 2'], rl)
    page.click(f'.wbw[data-wb="{wid}"] .sx-cov'); page.wait_for_timeout(900); page.click('.sx-th:nth-child(3)'); page.wait_for_timeout(300)
    ro = W(f"[document.querySelectorAll('.sx-th').length, document.querySelector('.sx-t').value, document.querySelector('.sx-s').value, document.querySelector('.sx-st').classList.contains('on'), document.querySelector('.sx-im').src.includes('/shots/{wid}/') && !document.querySelector('.sx-im').src.includes('.t.jpg')]")
    check('⑥ 새로 고침 뒤 — 16장 · 메모 · 별표 · 원본 주소 그대로', ro == [16, '장갑을 벗어 주는 손', '겨울 온실 2권 34쪽', True, True], ro)

    # ⑦ 올리는 중 — 띠 · 멈춤 · 실패
    W("window.__fbFileSlow = 120"); W("async (wid) => { const fs = []; for (let i = 1; i <= 12; i++) fs.push(await window.__mk(`q${i}.jpg`, 240, 336, i * 20)); Shots.addFiles(wid, fs); }", wid)
    page.wait_for_timeout(900)
    upb = W(f"[!document.querySelector('.sx-up').hidden, document.querySelector('.sx-up span').textContent, document.querySelector('.wbw[data-wb=\"{wid}\"] .sx-cm').textContent, Shots.uploading]")
    check('⑦ 올리는 중 — 창 위 띠(n / 12) · 위젯에도 ‘올리는 중’', upb[0] and upb[1].startswith('올리는 중') and upb[1].endswith('/ 12') and upb[2].startswith('올리는 중') and upb[3] == 1, upb)
    page.click('.sx-stop'); wait_up(page, W, 6000); W("window.__fbFileSlow = 0")
    stp = W("(wid) => [window.__body(wid).pages.length, document.querySelector('.sx-up').hidden, window.__sf(wid).length]", wid)
    tt = W(TOAST); check('⑦ 멈춤 — 올라간 장만 남고(전부는 아님) · 띠가 사라짐 · 파일 수 = 장 수 × 2', 16 < stp[0] < 28 and stp[1] and stp[2] == stp[0] * 2 and '멈춤' in tt, [stp, tt]); W(HIDE)
    n7 = stp[0]
    W("window.__fbFileFail = 'unauthorized'"); W("async (wid) => { Shots.addFiles(wid, [await window.__mk('z1.jpg', 200, 280, 5), await window.__mk('z2.jpg', 200, 280, 9)]); }", wid); wait_up(page, W, 5000); W("window.__fbFileFail = ''")
    tf = W(TOAST); check('⑦ 저장소가 받지 않으면 — 알림 · 장은 그대로', '넣지 못했어요' in tf and '받아 주지 않았어요' in tf and W("(wid) => window.__body(wid).pages.length", wid) == n7, tf); W(HIDE)
    page.keyboard.press('Escape'); page.wait_for_timeout(400)

    # ⑧ 복사는 안 함 · 휴지통 · 완전히 지우기
    W(f"Canvas.select('{wid}', false)"); page.keyboard.press('Control+c'); page.wait_for_timeout(300); page.mouse.move(900, 600); page.keyboard.press('Control+v'); page.wait_for_timeout(900)
    tc = W(TOAST); check('⑧ 복사 · 붙여넣기 — 복사하지 않음(알림) · 묶음은 하나', '복사하지 않아요' in tc and W("Object.values(S.items).filter(w => w.kind === 'shots').length") == 1, tc); W(HIDE)
    W(f"Canvas.select('{wid}', false)"); page.keyboard.press('Delete'); page.wait_for_timeout(700)
    tr = W(f"[!S.items['{wid}'], !!(S.trash || {{}})['{wid}'], Trash.refs().includes('s:{wid}'), Object.values(S.gone || {{}}).filter(x => x && x.ref === 's:{wid}').length]")
    check('⑧ Delete → 휴지통(파일 · 본문은 그대로 — 정리 표에 안 올림)', tr == [True, True, True, 0], tr); W(HIDE)
    W(f"Trash.restore(['{wid}'])"); page.wait_for_timeout(700)
    check('⑧ 되살리기 — 위젯 · 장 수 그대로', W(f"!!S.items['{wid}'] && S.items['{wid}'].n") == n7 and W(f"document.querySelector('.wbw[data-wb=\"{wid}\"] .sx-cm').textContent").startswith(f'{n7}장'))
    W(f"Canvas.select('{wid}', false)"); page.keyboard.press('Delete'); page.wait_for_timeout(600); W(f"Trash.purge(['{wid}'])"); page.wait_for_timeout(600)
    g1 = W(f"[Object.values(S.gone || {{}}).filter(x => x && x.ref === 's:{wid}').length, window.__sf('{wid}').length, !!window.__body('{wid}')]")
    check('⑧ 완전히 지우기 → 정리 표에 묶음 한 줄(파일은 아직 — 하루 뒤)', g1 == [1, n7 * 2, True], g1)
    W("async () => { await Scrap.sweep(); }"); page.wait_for_timeout(600)
    check('⑧ 하루가 안 지났으면 그대로', W(f"window.__sf('{wid}').length") == n7 * 2)
    W(f"(() => {{ const g = Object.values(S.gone).find(x => x && x.ref === 's:{wid}'); Store.write('gone', g.id, Object.assign({{}}, g, {{ at: Date.now() - 2 * 86400000 }})); }})()"); page.wait_for_timeout(500)
    W("async () => { await Scrap.sweep(); }"); page.wait_for_timeout(1500)
    g2 = W(f"[window.__sf('{wid}').length, !!window.__body('{wid}'), Object.values(S.gone || {{}}).filter(x => x && x.ref === 's:{wid}').length]")
    check('⑧ 하루 뒤 정리 — 그 묶음의 파일 전부 · 본문이 저장소에서 지워짐 · 표에서도 빠짐', g2 == [0, False, 0], g2)

    # ⑧-2 폴더째 — 판에 끌어 놓은 폴더 = 폴더마다 묶음 하나(이름 = 폴더 이름 · 안쪽 폴더까지 · 이름 순 · 출처의 실마리 = 바로 위 폴더)
    W("App.setSpace('scrap')"); page.wait_for_timeout(500)
    dz = W("""async () => { const f = async (n, hue) => { const x = await window.__mk(n, 300, 420, hue); return { isFile: true, name: n, file: res => res(x) }; };
      const dir = (name, kids) => ({ isDirectory: true, name, createReader() { let k = 0; return { readEntries(res) { res(k++ ? [] : kids); } }; } });
      const vol = dir('겨울 온실 3권', [await f('003.jpg', 10), await f('001.jpg', 40), dir('부록', [await f('b2.jpg', 80), await f('b1.jpg', 120)]), { isFile: true, name: '메모.txt', file: res => res(new File(['x'], '메모.txt', { type: 'text/plain' })) }, await f('002.jpg', 160)]);
      const empty = dir('빈 폴더', [{ isFile: true, name: 'a.txt', file: res => res(new File(['x'], 'a.txt')) }]);
      const ids = await Shots.addDirs([vol, empty], Canvas.curZone().id, null); return ids; }""")
    page.wait_for_timeout(600)
    dd = W("(id) => { const w = S.items[id], b = window.__body(id); return [w.name, w.n, b.pages.map(p => p.nm).join(','), b.pages.map(p => p.d).join(','), !!document.querySelector('.sx-bd')]; }", dz[0]) if dz else None
    check('⑧ 끌어 놓은 폴더 → 묶음 하나(이름 = 폴더 이름) · 안쪽 폴더까지 · 이름 순 · 창이 열려 보임', len(dz) == 1 and dd == ['겨울 온실 3권', 5, '001.jpg,002.jpg,003.jpg,b1.jpg,b2.jpg', '겨울 온실 3권,겨울 온실 3권,겨울 온실 3권,부록,부록', True], [dz, dd])
    check('⑧ 출처 칸의 흐린 글에 폴더 이름(실마리)', W("document.querySelector('.sx-s').placeholder").startswith('겨울 온실 3권'))
    W(HIDE); page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ⑨ 이야기존
    W("App.setSpace('story')"); page.wait_for_timeout(700); W(HIDE)
    page.click('#wbadd'); page.wait_for_timeout(300); ws = W(MENU)
    check('⑨ 이야기존 ＋ 위젯 메뉴에도 ‘장면 묶음’', any(x.startswith('장면 묶음') for x in ws), ws)
    menu_pick(page, '장면 묶음'); page.wait_for_timeout(700)
    sid = W("(Object.values(S.items).find(w => w.kind === 'shots' && M.itemSpace(w) === 'story') || {}).id")
    W("async (wid) => { const fs = []; for (let i = 1; i <= 3; i++) fs.push(await window.__mk(`s${i}.jpg`, 300, 420, i * 50)); Shots.addFiles(wid, fs); }", sid); wait_up(page, W)
    check('⑨ 이야기존에서도 만들고 넣기', bool(sid) and W(f"S.items['{sid}'].n") == 3 and W("document.querySelectorAll('.sx-th').length") == 3); W(HIDE)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('⑨ 작업대에서 만들었으면 닫을 때 알림 없음', W(TOAST) == '', W(TOAST))
    if W("!!document.querySelector('#stview [data-sv=\"ms\"]')"):
        page.click('#stview [data-sv="ms"]'); page.wait_for_timeout(700); page.click('#wbadd'); page.wait_for_timeout(300); menu_pick(page, '장면 묶음'); page.wait_for_timeout(700)
        page.keyboard.press('Escape'); page.wait_for_timeout(400)
        check('⑨ 원고에서 만들고 닫으면 — 곁에 장면 묶음 카드(알림 없음) — v9.0.1', W("!!document.querySelector('#st-inner .sd-w.k-shots')") and '작업대에 놓였어요' not in W(TOAST), W(TOAST)); W(HIDE)
    for v in ['hwa', 'ms', 'desk']:
        if W(f"!!document.querySelector('#stview [data-sv=\"{v}\"]')"): page.click(f'#stview [data-sv="{v}"]'); page.wait_for_timeout(600)
    check('⑨ 화 보드 · 원고 · 작업대를 오가도 위젯 그대로', W(f"!!document.querySelector('.wbw[data-wb=\"{sid}\"] .sx-cov img')"))
    W("Layers && Layers.open && Layers.open()"); page.wait_for_timeout(400); W("Find.open()"); page.wait_for_timeout(300); page.keyboard.type('장면 묶음'); page.wait_for_timeout(700)
    fr = W("[...document.querySelectorAll('.vb-find .vb-frow')].map(r => r.textContent)")
    check('⑨ 찾기 — 묶음 이름으로 나옴', any('장면 묶음' in x for x in fr), fr[:3]); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    check('PC 콘솔 오류 없음', not errs, errs[:5])

    # ⑩ 좁은 창 · 폰
    page.set_viewport_size({'width': 760, 'height': 900}); page.wait_for_timeout(400)
    page.click(f'.wbw[data-wb="{sid}"] .sx-cov'); page.wait_for_timeout(700)
    nr = W("(() => { const s = document.querySelector('.sx').getBoundingClientRect(), a = document.querySelector('.sx-stage').getBoundingClientRect(), m = document.querySelector('.sx-memo').getBoundingClientRect(), im = document.querySelector('.sx-im').getBoundingClientRect(); return [s.left >= 0 && s.right <= innerWidth && s.bottom <= innerHeight, m.top >= a.bottom - 1, im.left >= a.left && im.right <= a.right && im.top >= a.top && im.bottom <= a.bottom, document.documentElement.scrollWidth <= innerWidth]; })()")
    check('⑩ 좁은 창(760) — 창이 화면 안 · 메모는 그림 아래 · 그림이 무대 안 · 옆으로 넘치지 않음', nr == [True, True, True, True], nr)
    page.keyboard.press('Escape'); page.wait_for_timeout(300)
    pctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True); install_routes(pctx); pp = pctx.new_page(); perrs = []
    pp.on('pageerror', lambda e: perrs.append('ph: ' + str(e))); pp.on('console', lambda m: m.type == 'error' and perrs.append('ph: ' + m.text))
    pp.goto(URL); pp.wait_for_timeout(1800); P = pp.evaluate; P(HELP); P("App.setSpace('scrap')"); pp.wait_for_timeout(600)
    pid = P("Shots.create(Canvas.curZone().id)"); pp.wait_for_timeout(600)
    P("async (wid) => { const fs = []; for (let i = 1; i <= 5; i++) fs.push(await window.__mk(`m${i}.jpg`, 360, 504, i * 40)); Shots.addFiles(wid, fs); }", pid)
    for _ in range(60):
        pp.wait_for_timeout(150)
        if not P("Shots.uploading"): break
    pp.wait_for_timeout(500)
    ph = P("(() => { const s = document.querySelector('.sx').getBoundingClientRect(), a = document.querySelector('.sx-stage').getBoundingClientRect(), im = document.querySelector('.sx-im').getBoundingClientRect(), n = document.querySelector('.sx-nv.next').getBoundingClientRect(); return [Math.round(s.width) === innerWidth && Math.round(s.height) === innerHeight, im.width > 120 && im.left >= a.left && im.right <= a.right, n.width >= 32, document.querySelectorAll('.sx-th').length, document.documentElement.scrollWidth <= innerWidth]; })()")
    check('⑩ 폰 — 창이 화면 가득 · 그림이 무대 안 · 넘김 단추 · 띠 5장 · 옆으로 넘치지 않음', ph == [True, True, True, 5, True], ph)
    pp.tap('.sx-nv.next'); pp.wait_for_timeout(300); check('⑩ 폰 — 넘김 단추로 2번째 장', P("document.querySelector('.sx-mi').textContent") == '2번째 장')
    check('폰 콘솔 오류 없음', not perrs, perrs[:5])
    b.close()
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
