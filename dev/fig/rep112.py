# 영상함 그림 도구(dev/fig) — 검수 11~15(12/30 — 전에 올렸는데 아직 답을 못 들은 것과 고를 것 하나를 지금 판으로 다시 찍음). 새로 짠 그림은 없고 rep100 · rep102의 것을 번호만 이어 붙임.
# 쓰는 법(cd dev/fig): FONTS=… python3 rep112.py [번호 …] → /tmp/vbox-fig/out/검수 NN - ….png
#   11 글을 긁으면 막대가   12 우클릭하면 그 자리에   13 여럿을 한 번에   14 새 책 고르기   15 색인 안(★ — 아직 만들지 않은 것)     (1~6 = rep110 · 7~10 = rep111)
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
NO = [a for a in sys.argv[1:]] or ['11', '12', '13', '14', '15']
def sub(s, *P):
    for a, b in P: assert a in s, a; s = s.replace(a, b)
    return s
def run(src, nums): sys.argv = ['x', *nums]; exec(compile(src, 'rep112', 'exec'), {'__file__': os.path.join(HERE, 'rep112.py'), '__name__': '__main__'})
FT = "import glob, re\nFONTS = os.environ.get('FONTS')\n" + rd('rep101.py').split('\ndef fonts(ctx):')[1].join(['def fonts(ctx):', '']).split('\ndef step(')[0] + '\n'
A = sub(rd('rep100.py'), ('v10 그림 {name}', '검수 {name}'), ("'06 - 우클릭하면 그 자리에', 1,", "'12 - 우클릭하면 그 자리에', 12,"), ("'07 - 여럿을 한 번에', 2,", "'13 - 여럿을 한 번에', 13,"), ("'08 - 새 책 고르기', 3,", "'14 - 새 책 고르기', 14,"),
        ('install_routes(ctx); page = ctx.new_page()', 'install_routes(ctx); fonts(ctx); page = ctx.new_page()'), ('page.evaluate(STYLE); ', 'FONTS or page.evaluate(STYLE); '), ('\nwith sync_playwright() as pw:', '\n' + FT + 'with sync_playwright() as pw:'))
B = sub(rd('rep102.py'), ('"v10.2 그림 {name}"', '"검수 {name}"'), ("'06 - 색인 안', 6,", "'15 - 색인 안', 15,"), ("'04 - 글을 긁으면 막대가', 4,", "'11 - 글을 긁으면 막대가', 11,"))
a, b = [{'12': '6', '13': '7', '14': '8'}[n] for n in NO if n in ('12', '13', '14')], [{'11': '4', '15': '6'}[n] for n in NO if n in ('11', '15')]
if a and b: import subprocess; [subprocess.run([sys.executable, __file__, *g], check=True) for g in ([n for n in NO if n in ('12', '13', '14')], [n for n in NO if n in ('11', '15')])]   # 한 포트를 이어 쓰므로 따로 돌림
elif a: run(A, a)
elif b: run(B, b)
