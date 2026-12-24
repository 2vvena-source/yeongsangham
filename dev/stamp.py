# 판 도장 — index.html의 css · js 주소에 ?v=<판>(js/app.js의 VERSION)을 찍는다. 판을 올릴 때마다 돌린다(web.py가 어긋나면 FAIL).
# 왜: GitHub Pages의 CDN이 파일마다 10분(max-age=600) 옛것을 내기도 해서, 새 app.js와 옛 canvas.js가 섞여 실릴 수 있다(12/7 v2.3 발행 확인에서 겪음).
#     주소가 판마다 달라지면 CDN도 새 파일을 새로 가져오고, 한 index.html 안의 파일은 늘 같은 판이다.
import re, sys, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def version():
    s = open(os.path.join(ROOT, 'js', 'app.js'), encoding='utf-8').read()
    m = re.search(r"const VERSION = '([^']+)'", s); return m.group(1)
def stamp(write=True):
    v = version(); p = os.path.join(ROOT, 'index.html'); s = open(p, encoding='utf-8').read()
    pat = re.compile(r'((?:href|src)=")((?:css|js)/[\w./-]+\.(?:css|js))(\?v=[^"]*)?(")')   # v2.9 js/ed/picker.js처럼 속 폴더도
    out, n = pat.subn(lambda m: f'{m.group(1)}{m.group(2)}?v={v}{m.group(4)}', s)
    if write and out != s: open(p, 'w', encoding='utf-8').write(out)
    return v, n, out
def stamp_lab(write=True):   # v9.10 견본 쪽(lab/*.html)도 같은 판으로 — ../css · ../js 와 제 폴더의 css · js(바깥 주소는 건드리지 않음)
    v = version(); n = 0; d = os.path.join(ROOT, 'lab')
    if not os.path.isdir(d): return v, 0
    pat = re.compile(r'((?:href|src)=")((?:\.\./(?:css|js)/)?[\w./-]+\.(?:css|js))(\?v=[^"]*)?(")')
    for f in sorted(os.listdir(d)):
        if not f.endswith('.html'): continue
        p = os.path.join(d, f); s = open(p, encoding='utf-8').read()
        out, k = pat.subn(lambda m: f'{m.group(1)}{m.group(2)}?v={v}{m.group(4)}', s); n += k
        if write and out != s: open(p, 'w', encoding='utf-8').write(out)
    return v, n
def check():
    v = version(); s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    tags = re.findall(r'(?:href|src)="((?:css|js)/[\w./-]+\.(?:css|js))(\?v=[^"]*)?"', s)
    bad = [t for t, q in tags if q != f'?v={v}']
    return v, len(tags), bad
if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'check':
        v, n, bad = check(); print(f'{v} · 태그 {n} · 어긋남 {bad}'); sys.exit(1 if bad else 0)
    v, n, _ = stamp(); print(f'index.html에 ?v={v} 찍음 — 태그 {n}개')
    v, k = stamp_lab(); print(f'lab/*.html에 ?v={v} 찍음 — 태그 {k}개')
