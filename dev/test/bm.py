# 담기 단추(북마클릿)를 가짜 유튜브 페이지에서 돌려 본다(요청을 가로채 흉내) — 문법 · 창 · 꾸러미 · 복사
import os, json, io, base64
os.environ.pop("NODE_OPTIONS", None)
from playwright.sync_api import sync_playwright
from PIL import Image
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js', 'yt.js'), encoding='utf-8').read()
def jpg():
    im = Image.new('RGB', (320, 180), (90, 140, 200)); b = io.BytesIO(); im.save(b, 'JPEG', quality=70); return b.getvalue()
WATCH = """<!DOCTYPE html><html><head><title>가짜 영상 제목 - YouTube</title></head><body>
<h1 class="ytd-watch-metadata"><yt-formatted-string>가짜 영상 제목</yt-formatted-string></h1>
<div id="owner"><div id="channel-name"><a href="/@test">가짜 채널</a></div></div>
<video src="" ></video><span class="ytp-time-duration">12:34</span></body></html>"""
LIST = """<!DOCTYPE html><html><head><title>재생목록 - YouTube</title></head><body>
<ytd-playlist-video-renderer><a id="video-title" href="/watch?v=aaaaaaaaaaa&list=PL1" title="첫 영상">첫 영상</a><ytd-channel-name><a>채널 A</a></ytd-channel-name><ytd-thumbnail-overlay-time-status-renderer><span>3:21</span></ytd-thumbnail-overlay-time-status-renderer></ytd-playlist-video-renderer>
<ytd-playlist-video-renderer><a id="video-title" href="/watch?v=bbbbbbbbbbb&list=PL1" title="둘째 영상">둘째 영상</a><ytd-channel-name><a>채널 B</a></ytd-channel-name></ytd-playlist-video-renderer>
<ytd-playlist-video-renderer><a id="video-title" href="/shorts/ccccccccccc" title="쇼츠">쇼츠</a></ytd-playlist-video-renderer>
</body></html>"""
with sync_playwright() as pw:
    b = pw.chromium.launch(); ctx = b.new_context(); ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin='https://www.youtube.com')
    page = ctx.new_page(); errs = []
    page.on('pageerror', lambda e: errs.append(str(e))); page.on('console', lambda m: errs.append('console ' + m.type + ': ' + m.text) if m.type == 'error' else None)
    def route(r):
        u = r.request.url
        if u.startswith('https://www.youtube.com/watch'): r.fulfill(status=200, content_type='text/html; charset=utf-8', body=WATCH)
        elif u.startswith('https://www.youtube.com/playlist'): r.fulfill(status=200, content_type='text/html; charset=utf-8', body=LIST)
        elif u.startswith('https://www.youtube.com/oembed'): r.fulfill(status=200, content_type='application/json', body=json.dumps({'title': 'oEmbed 제목', 'author_name': 'oEmbed 채널'}))
        elif u.startswith('https://i.ytimg.com/'): r.fulfill(status=200, content_type='image/jpeg', body=jpg(), headers={'Access-Control-Allow-Origin': '*'})
        elif u.startswith('https://example.org/x'): r.fulfill(status=200, content_type='text/html; charset=utf-8', body='<!DOCTYPE html><html><head><title>예시 사이트</title><meta property="og:title" content="연재 공지 — 예시"><meta property="og:description" content="설명 한 줄"><meta property="og:image" content="/img/og.jpg"><link rel="icon" href="/fav.png"></head><body>본문</body></html>')
        else: r.fulfill(status=404, body='')
    ctx.route('**/*', route)
    # 북마클릿 코드 얻기
    page.goto('https://www.youtube.com/watch?v=dQw4w9WgXcQ'); page.wait_for_timeout(300)
    page.add_script_tag(content=src); bm = page.evaluate("YTL.BOOKMARKLET"); code = bm[len('javascript:'):]
    print('len', len(bm), 'starts', bm[:30])
    import re, urllib.parse
    assert not re.search(r'[%#]', bm), '담기 단추 코드에 % 또는 # — 즐겨찾기 주소에서 깨진다'
    decoded = urllib.parse.unquote(bm[len('javascript:'):]); assert decoded == code, '주소 풀림(%XX)으로 코드가 달라진다'
    code = decoded   # 즐겨찾기가 실제로 돌리는 글(풀린 뒤)로 시험
    print('no % or #: ok · decoded same: ok')
    page.evaluate(code); page.wait_for_timeout(1500)
    print('panel:', page.evaluate("document.getElementById('ytbox-say') && document.getElementById('ytbox-say').textContent"))
    clip = page.evaluate("navigator.clipboard.readText()"); print('clipboard starts', clip[:60], 'len', len(clip))
    items = page.evaluate("(t) => YTL.parsePayload(t)", clip); print('parsed', [(i['vid'], i['title'], i['channel'], i['dur'], bool(i['th'])) for i in items['items']])
    # 진짜 javascript: 주소로 돌리기(앵커 클릭 — 브라우저가 주소를 푼 뒤 실행하는 길)
    page.goto('https://www.youtube.com/watch?v=dQw4w9WgXcQ'); page.wait_for_timeout(300)
    page.evaluate("(h) => { const a = document.createElement('a'); a.id = 'bmlink'; a.href = h; a.textContent = 'bm'; document.body.appendChild(a); }", bm)
    page.click('#bmlink'); page.wait_for_timeout(1500)
    print('via javascript: url →', page.evaluate("document.getElementById('ytbox-say') && document.getElementById('ytbox-say').textContent"))
    # 재생목록 페이지
    page.goto('https://www.youtube.com/playlist?list=PL1'); page.wait_for_timeout(300); page.add_script_tag(content=src)
    page.evaluate(code); page.wait_for_timeout(2500)
    print('panel:', page.evaluate("document.getElementById('ytbox-say') && document.getElementById('ytbox-say').textContent"))
    clip = page.evaluate("navigator.clipboard.readText()"); items = page.evaluate("(t) => YTL.parsePayload(t)", clip); print('parsed', [(i['vid'], i['title'], i['channel'], i['dur'], i['kind'], bool(i['th'])) for i in items['items']])
    # 유튜브가 아닌 곳 — v2.6 그 페이지의 제목 · 설명 · 대표 그림 · 사이트 그림을 꾸러미로(스크랩존)
    ctx.grant_permissions(['clipboard-read', 'clipboard-write'], origin='https://example.org')
    page.goto('https://example.org/x'); page.wait_for_timeout(200); page.add_script_tag(content=src); page.evaluate(code); page.wait_for_timeout(500)
    print('elsewhere panel:', page.evaluate("document.getElementById('ytbox-say') && document.getElementById('ytbox-say').textContent"))
    clip = page.evaluate("navigator.clipboard.readText()"); pg = page.evaluate("(t) => YTL.parsePayload(t)", clip)
    print('page payload', pg and pg['page'])
    assert pg and pg['page'] and pg['page']['title'] == '연재 공지 — 예시' and pg['page']['desc'] == '설명 한 줄' and pg['page']['image'] == 'https://example.org/img/og.jpg' and pg['page']['icon'] == 'https://example.org/fav.png' and pg['items'] == [], pg
    print('page package: ok')
    print('errors', errs)
    b.close()
