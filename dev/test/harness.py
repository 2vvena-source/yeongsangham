# 시험 틀 — 저장소 폴더를 로컬 http로 내고(file://는 SW · fetch가 다름), js/fb.js를 가짜(mockfb.js)로, 유튜브 API를 가짜 응답으로, 유튜브 재생기를 가짜(mockyt.js)로 바꾼다.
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
    handler = functools.partial(H, directory=ROOT)
    srv = Q(('127.0.0.1', PORT), handler); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv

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
    # v4.10 보면서 메모 — 유튜브 재생기(IFrame Player) 자리에 가짜(mockyt.js: 빈 iframe + 시각 · 부른 일의 기록 window.__yt). 다른 youtube.com 주소는 막음
    fake = open(os.path.join(ROOT, 'dev', 'test', 'mockyt.js'), encoding='utf-8').read()
    #   v4.10.3 영상 칸(iframe)은 앱이 직접 만든다(youtube.com/embed/…) — 그 주소에는 빈 어두운 쪽을 낸다. 앱이 연 주소는 EMBEDS에 적어 둔다(시험이 ‘영상함 열쇠가 실린 주소가 없음’을 봄)
    def ytr(route):
        u = route.request.url
        if '/iframe_api' in u: route.fulfill(status=200, content_type='application/javascript; charset=utf-8', body=fake)
        elif '/embed/' in u: EMBEDS.append(u); route.fulfill(status=200, content_type='text/html; charset=utf-8', body='<!doctype html><body style="margin:0;background:#16130f"></body>')
        else: route.abort()
    context.route(re.compile(r'https://www\.youtube\.com/.*'), ytr)

EMBEDS = []   # 앱이 연 유튜브 영상 칸 주소(전부 · 브라우저가 실제로 청한 것)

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
