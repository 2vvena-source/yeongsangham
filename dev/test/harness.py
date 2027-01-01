# 시험 틀 — 저장소 폴더를 로컬 http로 내고(file://는 SW · fetch가 다름), js/fb.js를 가짜(mockfb.js)로, 유튜브 API를 가짜 응답으로, 유튜브 영상 칸(youtube.com/embed/…)을 가짜 쪽(mockyt.html)으로 바꾼다.
import os, sys, json, threading, http.server, socketserver, functools, re
os.environ.pop("NODE_OPTIONS", None)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PORT = int(os.environ.get('VBOX_PORT', '8765'))
URL = f'http://127.0.0.1:{PORT}/index.html'

# 가짜 유튜브: id → 제목 · 채널 · 길이. 재생목록 PLtest → 세 영상.
VIDEOS = {
    'dQw4w9WgXcQ': ('Rick Astley - Never Gonna Give You Up', 'Rick Astley', 'PT3M33S'),
    'kJQP7kiw5Fk': ('Luis Fonsi - Despacito ft. Daddy Yankee', 'Luis Fonsi', 'PT4M42S'),
    'aBcDeFgHiJk': ('짧은 영상', '채널 가', 'PT45S'),
    'pl000000001': ('재생목록 첫 영상', '채널 나', 'PT10M1S'),
    'pl000000002': ('재생목록 둘째 영상', '채널 나', 'PT1H2M3S'),
    'pl000000003': ('재생목록 셋째 영상', '채널 다', 'PT7S'),
}
PLAYLISTS = { 'PLtest00000000000000000000000000': ('시험 재생목록', ['pl000000001', 'pl000000002', 'pl000000003']) }

def _serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    class Q(socketserver.TCPServer): allow_reuse_address = True
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def end_headers(self):   # v9.1 GitHub Pages처럼 — 숨은 PDF 창(이름 없는 출처)이 pdf/lib를 읽음
            self.send_header('Access-Control-Allow-Origin', '*'); super().end_headers()
    handler = functools.partial(H, directory=ROOT)
    srv = Q(('127.0.0.1', PORT), handler); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv

PDF_TEST = {'bytes': None, 'cors': True, 'hits': 0}
def files_test(route):
    u = route.request.url.split('?')[0]
    if u.endswith('.pdf') and PDF_TEST['bytes'] is not None:
        PDF_TEST['hits'] += 1
        if not PDF_TEST['cors'] and route.request.headers.get('origin'):   # 설정(CORS)이 없는 저장소 — 읽으려는(cors) 요청은 막힘 · 닿기만 하는(no-cors) 요청은 됨(시험 브라우저는 채운 답에 CORS를 따지지 않아 막음으로 흉내)
            route.abort('failed'); return
        route.fulfill(status=200, content_type='application/pdf', headers={'Access-Control-Allow-Origin': '*'}, body=PDF_TEST['bytes'])
    else: route.fulfill(status=200, content_type='image/png', body=PNG)

# 책을 펴는 법이 판마다 바뀌었음 — v9.15 ~ v9.16 퀘스트는 [목록]부터 · v9.17 어느 틀이든 첫 쪽부터(표지를 Shift+누르면 [목록]부터 — 작가 12/27 15:51). 그전 시험(v99 ~ v916)은 ‘퀘스트는 목록부터 · 견본을 채우면 첫 쪽’을 전제로 쓰였으므로
# 이것을 끼우면 코드로 여는 길(Book.open)만 전처럼 됨(앱 코드와 표지를 눌러 여는 길은 그대로). 새로 바뀐 것은 v917이 봄
# v12 — 책 아래 줄이 쪽 번호로 바뀜: 펼쳐 둔 곳을 예전 꼴의 글(‘손끝 ② / ②’)로 읽음(모아 보는 쪽에서는 그 줄의 글 그대로)
BPOS = "(() => { const V = typeof Book !== 'undefined' && Book.view; if (!V || !V.body || V.vw) return (document.querySelector('.dx-pos') || {}).textContent || ''; const e = V.body.ents.find(x => x.id === V.eid), C = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳', n = e ? e.its.length : 0, i = e ? e.its.findIndex(x => x.id === V.iid) : -1; return e ? String(e.h || '').trim() + (n ? ` ${C[i]} / ${C[n - 1]}` : '') : ''; })()"
OLD_OPEN = """addEventListener('DOMContentLoaded', () => { if (typeof Book === 'undefined') return; Book.cfg.tg = 'pg'; const o0 = Book.open, page = () => { const v = Book.view; if (v && v.body && v.vw === 'list' && v.body.tpl !== 'quest') { v.vw = ''; v.eid = null; Book.zMode(false); } };
  Book.open = (w, o) => o0(w, o || (S.items[w] && S.items[w].tpl === 'quest' ? { view: 'list' } : {})); document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('.bk-fillsmp')) setTimeout(page, 0); }); });"""
def install_routes(context, api_log=None):
    mock = open(os.path.join(ROOT, 'dev', 'test', 'mockfb.js'), encoding='utf-8').read()
    context.route(re.compile(r'.*/js/fb\.js(\?.*)?$'), lambda route: route.fulfill(status=200, content_type='application/javascript; charset=utf-8', body=mock))
    def yt(route):
        u = route.request.url; q = dict(p.split('=', 1) for p in u.split('?', 1)[1].split('&')) if '?' in u else {}
        from urllib.parse import unquote
        q = {k: unquote(v) for k, v in q.items()}
        if api_log is not None: api_log.append(u)
        if '/videos' in u:
            items = [{ 'id': i, 'snippet': { 'title': VIDEOS[i][0], 'channelTitle': VIDEOS[i][1], 'liveBroadcastContent': 'none' }, 'contentDetails': { 'duration': VIDEOS[i][2] } } for i in q.get('id', '').split(',') if i in VIDEOS]
            body = { 'items': items }
        elif '/playlistItems' in u:
            pl = PLAYLISTS.get(q.get('playlistId', ''))
            body = { 'items': [{ 'snippet': { 'title': VIDEOS[v][0], 'videoOwnerChannelTitle': VIDEOS[v][1], 'resourceId': { 'videoId': v } } } for v in (pl[1] if pl else [])] }
            if not pl: route.fulfill(status=404, content_type='application/json', body=json.dumps({ 'error': { 'message': 'playlist not found', 'errors': [{ 'reason': 'playlistNotFound' }] } })); return
        elif '/playlists' in u:
            pl = PLAYLISTS.get(q.get('id', '')); body = { 'items': [{ 'snippet': { 'title': pl[0] } }] if pl else [] }
        else:
            body = { 'items': [] }
        route.fulfill(status=200, content_type='application/json', body=json.dumps(body))
    context.route(re.compile(r'https://www\.googleapis\.com/youtube/v3/.*'), yt)
    context.route(re.compile(r'https://i\.ytimg\.com/.*'), lambda route: route.fulfill(status=200, content_type='image/png', body=PNG))
    context.route(re.compile(r'https://fonts\.googleapis\.com/.*'), lambda route: route.fulfill(status=200, content_type='text/css', body=''))
    context.route(re.compile(r'https://files\.test/.*'), files_test)   # v9.0 장면 묶음 — 다시 연 화면의 그림 주소 · v9.1 PDF(PDF_TEST — cors False면 ‘저장소 설정 없음’)
    # v4.10 보면서 메모 — 유튜브 영상 칸(iframe youtube.com/embed/영상id?…) 자리에 가짜 쪽(mockyt.html — 진짜 영상 칸이 부모와 주고받는 말만 흉내 · 출처가 다른 진짜 iframe).
    #   v4.10.4부터 앱은 유튜브 재생기 script(iframe_api)를 받지 않는다 — youtube.com으로 가는 다른 청은 막고 YT['other']에 적는다(시험이 ‘없음’을 본다).
    #   앱이 연 영상 칸 주소는 YT['embeds']에(시험이 ‘영상함 열쇠가 실린 주소가 없음’을 본다). 가짜 쪽의 기록(new · seek · play · pause · drop)은 YT['log']에.
    page_html = open(os.path.join(ROOT, 'dev', 'test', 'mockyt.html'), encoding='utf-8').read()
    def ytr(route):
        u = route.request.url
        if '/embed/' not in u: YT['other'].append(u); route.abort(); return
        YT['embeds'].append(u)
        vid = u.split('/embed/', 1)[1].split('?', 1)[0]
        cfg = { 'bad': YT['bad'].get(vid, 0), 'dur': YT['dur'].get(vid, 600), 'mute': bool(YT['mute']), 'noready': bool(YT['noready']), 'face': YT['face'](vid) if callable(YT['face']) else None }
        route.fulfill(status=200, content_type='text/html; charset=utf-8', body=page_html.replace('/*CFG*/{}', json.dumps(cfg, ensure_ascii=False)))
    context.route(re.compile(r'https://www\.youtube\.com/.*'), ytr)
    context.expose_function('__ytlog', lambda a: YT['log'].append(a))

# 가짜 유튜브 영상 칸의 설정 · 기록(시험이 고치고 읽는다): bad = { 영상 id: 오류 번호 } · mute = 아무 말도 안 함(이어지지 않음) · noready = onReady를 안 보냄 · face = 영상 id → 얼굴 html(보고 그림)
YT = { 'bad': {}, 'dur': {}, 'mute': False, 'noready': False, 'face': None, 'log': [], 'embeds': [], 'other': [] }
def yt_frame(page):
    for f in page.frames:
        if f.url.startswith('https://www.youtube.com/embed/'): return f
    return None
# 가짜 영상 칸의 시각 · 상태를 바꾼다 — yt_set(page, t=207) · yt_set(page, t=100, state=1, rate=1, freeze=True)
def yt_set(page, **kw):
    f = yt_frame(page)
    if not f: raise RuntimeError('영상 칸(iframe)이 없음')
    return f.evaluate('o => window.__set(o)', kw)

PNG = bytes.fromhex('89504e470d0a1a0a0000000d4948445200000010000000090802000000b4483b650000001a49444154785e63ac689ac6400a60224531088c6a2006901c4a00bf2a01a27e0246290000000049454e44ae426082')

def launch(pw, width=1456, height=900, scale=1.2, api_log=None):
    srv = _serve()
    b = pw.chromium.launch(); ctx = b.new_context(viewport={'width': width, 'height': height}, device_scale_factor=scale)
    install_routes(ctx, api_log)
    page = ctx.new_page(); errs = []
    page.on('console', lambda m: errs.append(m.type + ': ' + m.text + ' @' + str((m.location or {}).get('url', ''))) if m.type in ('error', 'warning') else None)
    page.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    return b, ctx, page, errs, srv

def paste(page, text):
    page.evaluate("""(t) => { const dt = new DataTransfer(); dt.setData('text/plain', t); const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); document.body.dispatchEvent(ev); }""", text)

# v2.3: 문서 붙여넣기(paste)는 캔버스에 바로 — 상자 길을 보려면 상자 칸에 붙여넣는다
def paste_box(page, text):
    page.evaluate("""(t) => { Box.build(); const ta = document.querySelector('#vbx textarea'); const dt = new DataTransfer(); dt.setData('text/plain', t); const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }); ta.dispatchEvent(ev); }""", text)

# v2.4 새 소분류 창의 미니 차례 — 구분선 · 타일 이름, 새 타일은 ★, 새 대분류 칸은 [이름]
RAIL = "[...document.querySelectorAll('.vb-npr > .tsep, .vb-npr > .tb')].map(e => e.classList.contains('vb-new') ? '★' : (e.querySelector('input') ? '[' + e.querySelector('input').value + ']' : e.textContent.trim()))"
