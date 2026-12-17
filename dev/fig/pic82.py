# 영상함 그림 도구(dev/fig) — 견본: 원고 본문 + 곁 위젯(작가 12/17 12:24 건의 — 조각글은 원고의 단위가 아니라 메모 ·
#   원고는 원고대로(메인 편집 공간) · [원고]에서 조각글은 옆에 보조로 · 종이 바깥(곁)에 위젯 셋: 조각글 · 무드보드 · 복붙 메모 보드 · 작업대 모양도 · 견본 먼저).
#   아직 없는 화면 — 진짜 앱(v8.1 · 가짜 저장소)을 띄워 이야기존 원고 · 작업대 · 화 보드 위에 새 모습을 얹어 찍는다(그림만 — 앱 코드는 그대로).
#   그림 1 원고 가(오른쪽 곁 칸) · 2 원고 나(양쪽 바깥) · 3 조각글 · 4 무드보드 · 5 메모 보드 · 6 작업대 · 7 화 보드
# 쓰는 법(cd dev/fig): python3 pic82.py cap → python3 pic82.py compose → /tmp/vbox-fig/out/견본 그림 1~7 - ….png
import os, sys, json, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from rep71 import page_for, put, finish, STYLE, d64, CAPCSS
from rep80 import SEED, LEN, padded, NOANIM2, OUT, TMP
from rep81 import CH2
from pic80 import PIECES, SEEDS, HWA, MS, THUMBS, HB
from playwright.sync_api import sync_playwright

def svg_uri(s): return 'data:image/svg+xml;utf8,' + urllib.parse.quote(' '.join(s.split()))
X = 'xmlns="http://www.w3.org/2000/svg"'
# ---------- 무드보드 그림 칸(직접 그린 그림 — 남의 그림 없음) ----------
CASTLE = f'''<svg {X} viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice"><defs>
<linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1530"/><stop offset=".7" stop-color="#2E3D68"/><stop offset="1" stop-color="#4A5C8C"/></linearGradient>
<radialGradient id="m"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".55"/><stop offset="1" stop-color="#FFF6DC" stop-opacity="0"/></radialGradient></defs>
<rect width="200" height="140" fill="url(#a)"/><circle cx="152" cy="34" r="28" fill="url(#m)"/><circle cx="152" cy="34" r="11" fill="#F6EFD9"/>
<g fill="#fff" opacity=".8"><circle cx="20" cy="18" r=".9"/><circle cx="48" cy="30" r=".7"/><circle cx="90" cy="14" r="1"/><circle cx="118" cy="40" r=".6"/><circle cx="182" cy="74" r=".7"/><circle cx="66" cy="52" r=".6"/><circle cx="12" cy="60" r=".7"/></g>
<path d="M0 104 L28 84 L52 96 L84 74 L118 100 L150 82 L200 104 V140 H0Z" fill="#B9C6DA"/><path d="M0 118 L40 104 L80 116 L130 102 L200 118 V140 H0Z" fill="#E4EAF3"/>
<path d="M78 106 V70 h7 v-7 h5 v7 h6 V52 l6 -10 6 10 V70 h6 v-7 h5 v7 h7 v36 Z" fill="#141A30"/>
<g fill="#F2C46B"><rect x="99" y="60" width="3" height="5" rx="1"/><rect x="87" y="82" width="3" height="4" rx="1"/><rect x="112" y="84" width="3" height="4" rx="1"/></g>
<g fill="#1A2440"><path d="M30 114 l8 -24 8 24z"/><path d="M146 116 l7 -22 7 22z"/><path d="M160 118 l6 -17 6 17z"/></g></svg>'''
CANDLE = f'''<svg {X} viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g" cx=".5" cy=".42" r=".58"><stop offset="0" stop-color="#F6C46A" stop-opacity=".95"/><stop offset=".38" stop-color="#B8642A" stop-opacity=".45"/><stop offset="1" stop-color="#1C120D" stop-opacity="0"/></radialGradient></defs>
<rect width="120" height="120" fill="#1C120D"/><rect width="120" height="120" fill="url(#g)"/><rect x="50" y="62" width="20" height="46" rx="3" fill="#EFE2C6"/>
<path d="M60 60 c-7 -9 -4 -17 0 -26 c4 9 7 17 0 26z" fill="#FFE7A3"/><path d="M60 58 c-3 -5 -2 -9 0 -14 c2 5 3 9 0 14z" fill="#fff"/><rect x="42" y="106" width="36" height="5" rx="2" fill="#8C6A3E"/></svg>'''
FROST = f'''<svg {X} viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E4EDF4"/><stop offset="1" stop-color="#8FA8C2"/></linearGradient></defs>
<rect width="120" height="120" fill="url(#f)"/><g stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".9" fill="none">
<path d="M8 112 L40 70 M24 92 L16 82 M31 82 L43 86 M40 70 L35 57 M40 70 L53 66"/><path d="M112 18 L80 50 M96 34 L104 46 M88 42 L77 38 M80 50 L84 63 M80 50 L67 54"/></g>
<g fill="#fff" opacity=".65"><circle cx="70" cy="92" r="1.6"/><circle cx="20" cy="30" r="1.2"/><circle cx="98" cy="98" r="1"/><circle cx="56" cy="20" r="1.1"/></g>
<path d="M60 0 V120 M0 60 H120" stroke="#5C6E83" stroke-width="6" opacity=".5"/></svg>'''
DRESS = f'''<svg {X} viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="d" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4E0F1A"/><stop offset=".28" stop-color="#8E2234"/><stop offset=".5" stop-color="#58121F"/><stop offset=".74" stop-color="#9C2C3F"/><stop offset="1" stop-color="#4A0D18"/></linearGradient></defs>
<rect width="120" height="120" fill="url(#d)"/><g fill="none" stroke="#D0687B" stroke-opacity=".32" stroke-width="3"><path d="M20 0 C30 50 10 84 24 120"/><path d="M62 0 C56 42 74 90 60 120"/><path d="M96 0 C104 50 88 92 100 120"/></g>
<path d="M0 22 Q15 30 30 22 T60 22 T90 22 T120 22" fill="none" stroke="#F3D9C0" stroke-width="1.6" stroke-dasharray="1.5 3.5" stroke-linecap="round" opacity=".85"/></svg>'''
LETTER = f'''<svg {X} viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice"><rect width="120" height="120" fill="#2E2621"/>
<g transform="rotate(-8 60 60)"><rect x="16" y="31" width="88" height="58" rx="3" fill="#EBDDBF"/><path d="M16 31 L60 66 L104 31" fill="none" stroke="#C9B48E" stroke-width="2"/></g>
<circle cx="62" cy="66" r="11" fill="#8C1F2B"/><circle cx="62" cy="66" r="6.5" fill="none" stroke="#B8424F" stroke-width="1.5"/><path d="M58 66 h8 M62 62 v8" stroke="#B8424F" stroke-width="1.2"/></svg>'''
IMG = {'castle': svg_uri(CASTLE), 'candle': svg_uri(CANDLE), 'frost': svg_uri(FROST), 'dress': svg_uri(DRESS), 'letter': svg_uri(LETTER)}
TARTAN = 'background-color:#22304F;background-image:repeating-linear-gradient(0deg,rgba(140,31,43,.62) 0 3px,transparent 3px 13px,rgba(52,98,74,.55) 13px 19px,transparent 19px 26px),repeating-linear-gradient(90deg,rgba(140,31,43,.62) 0 3px,transparent 3px 13px,rgba(52,98,74,.55) 13px 19px,transparent 19px 26px)'
LACE = 'background-color:#7A1F2B;background-image:radial-gradient(#F1DCC0 1.7px,transparent 2.1px),radial-gradient(#F1DCC0 1px,transparent 1.4px);background-size:11px 11px,11px 11px;background-position:0 0,5.5px 5.5px'
SILVER = 'background-color:#C9D3DD;background-image:repeating-linear-gradient(45deg,rgba(255,255,255,.8) 0 1.5px,transparent 1.5px 8px)'
WAVE = 'background-color:#DCE6EE;background-image:radial-gradient(circle at 50% 0,transparent 5px,#9FB4C7 5.5px,#9FB4C7 6.5px,transparent 7px);background-size:14px 8px'
STRIPE = 'background-color:#F3E6D2;background-image:repeating-linear-gradient(90deg,#C9A56A 0 3px,transparent 3px 10px)'
DOTS = 'background-color:#EFE3D2;background-image:radial-gradient(#8C1F2B 2px,transparent 2.4px);background-size:12px 12px'
CHECK = 'background-color:#F4EFE6;background-image:conic-gradient(#C8BBA6 25%,transparent 0 50%,#C8BBA6 0 75%,transparent 0);background-size:14px 14px'
GRIDP = 'background-color:#EEF2F5;background-image:linear-gradient(#B8C6D3 1px,transparent 1px),linear-gradient(90deg,#B8C6D3 1px,transparent 1px);background-size:11px 11px'
# 칸: (종류, 값, 이름, 밝은 칸이면 1)
TILES = {
    'castle': ('그림', 'castle', '대공저의 밤', 0), 'candle': ('그림', 'candle', '촛불 하나', 0), 'frost': ('그림', 'frost', '서리 낀 창', 1),
    'dress': ('그림', 'dress', '와인빛 드레스', 0), 'letter': ('그림', 'letter', '봉랍 편지', 0),
    'c_night': ('색', '#1F2A44', '밤하늘', 0), 'c_frost': ('색', '#C9D6DF', '서리', 1), 'c_wine': ('색', '#7A1F2B', '와인', 0),
    'c_candle': ('색', '#E9C987', '촛불', 1), 'c_eye': ('색', '#8E99A6', '카일의 눈', 0),
    'g_dusk': ('그라데이션', 'linear-gradient(135deg,#2B3A67 0%,#9A6A8E 55%,#F0B999 100%)', '해 질 녘', 0),
    'g_dawn': ('그라데이션', 'linear-gradient(160deg,#F5F8FA 0%,#B5C7D8 100%)', '새벽 서리', 1),
    'p_tartan': ('무늬', TARTAN, '북부 타탄', 0), 'p_lace': ('무늬', LACE, '레이스 점', 0), 'p_silver': ('무늬', SILVER, '은사 줄', 1),
}
PAL = ['#1F2A44', '#C9D6DF', '#7A1F2B', '#E9C987', '#8E99A6']

# ---------- 글 ----------
MEMO = {   # 조각글(메모) — (이름, 글, 글자 수)
    'm1': ('테라스 첫마디 — 후보', '① “울지 않더군.”\n② “연회장 사람 전부가 들었소.”\n③ “1년이면 됩니다.”\n→ ①로 열고 ③으로 닫기'),
    'm2': ('레온에게 돌려받을 것', '은 펜 · 겨울 망토 · 진주 핀\n— 망토는 3화 정원에서 카일이 다시 덮어 줌(복선)'),
    'm3': ('파혼 첫 대사', '“세레나 블랑. 오늘부로 이 약혼을 없던 일로 하겠소.”'),
    'm4': ('왈츠 세 걸음', '하나, 그의 손이 허리에 닿았다.\n둘, 음악이 바뀌었다.\n셋, 발을 밟았다. 일부러.'),
    'm5': ('우산 각도', '우산이 한쪽으로만 기울어 있다 — 젖은 건 그의 어깨뿐'),
    'm6': ('서재 불빛 — 몇 시?', '새벽 두 시 · 촛불 하나 · 장부를 덮는 손'),
    'm7': ('레온 묘사', '금발 · 웃을 때 왼쪽 입꼬리만\n→ 2화 회상에서 한 번 더'),
}
def cnt(s): return len(s.replace('\n', ''))
BOARDS = {   # 복붙 메모 보드 — (이름, [(글, 곁말)])
    'names': ('이름과 호칭', [('카일 에버하르트', '남주'), ('세레나 블랑', '여주'), ('레온 아스틴', '전 약혼자'), ('북부 대공 전하', ''), ('블랑 영애', ''), ('에버하르트 대공비', '1년 계약')]),
    'words': ('자주 쓰는 말', [('“…그렇소.”', '카일 말투'), ('은회색 눈동자', ''), ('달빛이 어깨에 내려앉았다', '')]),
    'marks': ('기호 · 장면 전환', [('＊　＊　＊', '장면 전환'), ('「 」', ''), ('……', ''), ('─', ''), ('◇', '')]),
}
HN = {'H1': 3820, 'H2': 4590, 'H3': 5120, 'H4': 880, 'ZC1': 1240}   # 원고 본문 글자 수(견본 숫자)
TOT = sum(HN[k] for k in ('H1', 'H2', 'H3', 'H4'))
def n(v): return f'{v:,}'
def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

# 아이콘(앱에 없는 것만 여기서 — 앱 아이콘 꼴: 24 칸 · 선)
PALETTE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6a8.4 8.4 0 1 0 0 16.8c1.2 0 1.9-.8 1.9-1.7 0-1.1-.9-1.5-.9-2.5 0-.9.7-1.6 1.6-1.6h2.2a3.8 3.8 0 0 0 3.8-3.8C20.6 6.9 16.8 3.6 12 3.6z"/><circle cx="7.6" cy="11.2" r="1.15"/><circle cx="9.9" cy="7.5" r="1.15"/><circle cx="14.3" cy="7.4" r="1.15"/></svg>'
BOARD = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="4.8" width="13" height="15.7" rx="2"/><path d="M9.2 4.8V3.4h5.6v1.4"/><path d="M8.6 10h6.8M8.6 13.4h6.8M8.6 16.8h4"/></svg>'
INSERT = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 6.5h9M4.5 10.5h6"/><path d="M18.5 5v8.2a2.8 2.8 0 0 1-2.8 2.8H9"/><path d="M11.8 13.2 9 16l2.8 2.8"/></svg>'

K2CSS = r"""
*{transition:none!important;animation:none!important}.vb-tip{display:none!important}
/* 위젯 공통(곁 · 작업대 같은 꼴) */
.k2-w{position:relative;box-sizing:border-box;background:var(--sheet);border:1px solid color-mix(in srgb,var(--ink) 15%,var(--line));border-radius:13px;box-shadow:0 3px 14px rgba(40,34,20,.07);overflow:hidden;font:500 13px/1.6 var(--font-body);color:var(--ink);text-align:left}
.k2-h{display:flex;align-items:center;gap:6px;height:33px;padding:0 4px 0 9px;background:color-mix(in srgb,var(--paper-3) 55%,var(--sheet));border-bottom:1px solid var(--line)}
.k2-h > .ic{width:16px;height:16px;color:var(--ink-2)}
.k2-h b{flex:1;min-width:0;font:15px/1.15 'Cafe24 Danjunghae',var(--font-gm);color:color-mix(in srgb,var(--ink) 78%,transparent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-top:2px}
.k2-h .cnt{flex:none;font:600 11px/1 var(--font-body);color:var(--ink-3);font-variant-numeric:tabular-nums}
.k2-h .pn,.k2-h .dt,.k2-h .fo{flex:none;display:inline-flex;align-items:center;justify-content:center;width:23px;height:23px;border-radius:6px;color:var(--ink-3)}
.k2-h .pn .ic,.k2-h .dt .ic,.k2-h .fo .ic{width:14px;height:14px;color:inherit}
.k2-h .pn.on{color:var(--acc-a);background:color-mix(in srgb,var(--acc-a) 11%,transparent)}
.k2-h .fo.open .ic{transform:rotate(90deg)}
.k2-msc .st-chip,.k2-mst .st-chip{cursor:default}
.wbw.k2-host{background:transparent!important;border-color:transparent!important;box-shadow:none!important;overflow:visible!important}
.wbw.k2-host > :not(.k2-w):not(.wbw-rz){visibility:hidden!important}
.wbw.k2-host > .k2-w{position:absolute;inset:0}
.wbw.k2-host.sel > .k2-w{box-shadow:0 0 0 2px var(--acc-a),0 10px 28px rgba(40,34,20,.14)}
.wbw.k2-host .wbw-rz{z-index:3}
.k2-f{display:flex;align-items:center;gap:7px;padding:0 10px 9px}
.k2-f .hint{font:500 10.5px/1.3 var(--font-body);color:var(--ink-3)}
/* 조각글 = 메모(크림빛) */
.k2-pc{background:#FBF6E8;border-color:color-mix(in srgb,#C9A24A 34%,var(--line))}
.k2-pc .k2-h{background:#F4EAD0;border-bottom-color:color-mix(in srgb,#C9A24A 26%,var(--line))}
.k2-pc .k2-h > .ic{color:#A7781E}
.k2-pc .k2-b{padding:8px 12px 9px;font:500 12.5px/1.7 var(--font-body);color:#3A342B;white-space:pre-line;word-break:keep-all}
.k2-put{display:inline-flex;align-items:center;gap:5px;height:25px;padding:0 10px 0 7px;border-radius:7px;border:1px solid color-mix(in srgb,#C9A24A 48%,var(--line));background:#FFFBF0;color:#8A6418;font:600 11.5px/1 var(--font-body);white-space:nowrap}
.k2-put .ic{width:14px;height:14px}
.k2-pc.used{background:color-mix(in srgb,#FBF6E8 55%,var(--desk))}
.k2-pc.used .k2-b{color:color-mix(in srgb,#3A342B 50%,transparent)}
.k2-used{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px 0 6px;border-radius:999px;background:color-mix(in srgb,var(--n-green) 13%,var(--sheet));color:#2F6B4A;border:1px solid color-mix(in srgb,var(--n-green) 35%,var(--line));font:600 11px/1 var(--font-body);white-space:nowrap}
.k2-used .ic{width:12px;height:12px;stroke-width:2.2}
.k2-pc.lift{transform:rotate(-2.4deg);box-shadow:0 16px 34px rgba(0,0,0,.2),0 2px 6px rgba(0,0,0,.08);border-color:var(--acc-a)}
/* 무드보드 */
.k2-mb .k2-h > .ic{color:#9A4E6A}
.k2-grid{display:grid;grid-template-columns:repeat(var(--cols,3),1fr);grid-auto-rows:var(--row,66px);gap:5px;padding:8px}
.k2-t{position:relative;border-radius:7px;overflow:hidden;background:#ddd;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
.k2-t.w2{grid-column:span 2}.k2-t.h2{grid-row:span 2}
.k2-t img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.k2-t.im:not(.lt)::after{content:'';position:absolute;left:0;right:0;bottom:0;height:48%;background:linear-gradient(transparent,rgba(10,12,22,.55))}
.k2-t em{z-index:1}.k2-t .kd{z-index:1}
.k2-t em{position:absolute;left:6px;bottom:4px;right:5px;font:600 9.5px/1.25 var(--font-body);font-style:normal;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.k2-t.lt em{color:#3A3631;text-shadow:none}
.k2-t em small{display:block;font:600 9px/1.2 ui-monospace,'SF Mono',Menlo,monospace;opacity:.85;margin-top:1px}
.k2-t .kd{position:absolute;right:4px;top:4px;padding:2px 5px;border-radius:4px;background:rgba(255,255,255,.86);color:#5A554C;font:600 9px/1.25 var(--font-body)}
.k2-t.sel{box-shadow:0 0 0 2px var(--acc-a)}
.k2-pal{display:flex;align-items:center;gap:5px;padding:0 9px 9px}
.k2-pal i{width:15px;height:15px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)}
.k2-pal span{margin-left:auto;font:500 10.5px/1 var(--font-body);color:var(--ink-3)}
.k2-pal .ad{margin-left:6px;display:inline-flex;align-items:center;gap:3px;height:22px;padding:0 8px 0 5px;border-radius:6px;border:1px dashed var(--line-2);color:var(--ink-2);font:600 11px/1 var(--font-body)}
.k2-pal .ad .ic{width:13px;height:13px}
.k2-sw{display:inline-block;width:15px;height:15px;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14);vertical-align:-3px}
/* 복붙 메모 보드 */
.k2-cb .k2-h > .ic{color:var(--acc-a)}
.k2-rows{list-style:none;margin:0;padding:3px 0}
.k2-rows li{position:relative;display:flex;align-items:center;gap:7px;min-height:30px;padding:0 5px 0 11px;border-bottom:1px dashed color-mix(in srgb,var(--line) 90%,transparent)}
.k2-rows li:last-child{border-bottom:0}
.k2-rows .tx{flex:1;min-width:0;font:500 12.5px/1.4 var(--font-body);color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.k2-rows .nt{flex:none;font:500 10.5px/1 var(--font-body);color:var(--ink-3);white-space:nowrap}
.k2-rows .cp{flex:none;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border-radius:6px;color:var(--ink-3)}
.k2-rows .cp .ic{width:14px;height:14px}
.k2-rows li.hov{background:color-mix(in srgb,var(--acc-a) 7%,var(--sheet))}
.k2-rows li.hov .cp{color:var(--ink-2);background:var(--sheet);box-shadow:inset 0 0 0 1px var(--line-2)}
.k2-rows .ins{flex:none;display:inline-flex;align-items:center;gap:3px;height:24px;padding:0 7px 0 5px;border-radius:6px;border:1px solid color-mix(in srgb,var(--acc-a) 40%,var(--line));background:var(--sheet);color:var(--acc-a);font:600 11px/1 var(--font-body);white-space:nowrap}
.k2-rows .ins .ic{width:13px;height:13px}
.k2-rows li.ok{background:color-mix(in srgb,var(--n-green) 9%,var(--sheet))}
.k2-rows .okm{flex:none;display:inline-flex;align-items:center;gap:3px;color:#2F6B4A;font:600 11px/1 var(--font-body);white-space:nowrap;padding-right:4px}
.k2-rows .okm .ic{width:12px;height:12px;stroke-width:2.2}
.k2-cb .k2-f{padding:7px 10px 8px;border-top:1px solid var(--line);gap:6px}
.k2-cb .k2-f .ad{display:inline-flex;align-items:center;gap:3px;height:22px;padding:0 8px 0 5px;border-radius:6px;border:1px dashed var(--line-2);color:var(--ink-2);font:600 11px/1 var(--font-body);white-space:nowrap}
.k2-cb .k2-f .ad .ic{width:13px;height:13px}
.k2-cb.fold .k2-h{border-bottom:0}
/* 원고 카드(작업대 · 화 보드) */
.k2-msc{background:#FFFEFB}
.k2-msc .k2-h{background:color-mix(in srgb,var(--acc-a) 8%,var(--sheet))}
.k2-msc .k2-h > .ic{color:var(--acc-a)}
.k2-mst{display:flex;align-items:center;gap:8px;padding:10px 13px 4px;font:500 11.5px/1 var(--font-body);color:var(--ink-3);white-space:nowrap}
.k2-mst b{font:700 13.5px/1 var(--font-body);color:var(--ink);font-variant-numeric:tabular-nums}
.k2-mst .mk-bar{flex:1;min-width:40px}
.k2-msx{padding:8px 15px 0;margin-bottom:6px;font:500 12.5px/1.9 'Noto Serif KR','Noto Serif CJK KR',serif;color:#2A2724;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--lines,6);overflow:hidden}
.k2-open{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px 0 8px;border-radius:7px;border:1px solid color-mix(in srgb,var(--acc-a) 38%,var(--line));background:var(--sheet);color:var(--acc-a);font:600 11.5px/1 var(--font-body);white-space:nowrap}
.k2-open .ic{width:14px;height:14px}
.mk-st{flex:none}
/* 곁 칸 */
.k2-side{flex:none;width:300px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;position:sticky;top:68px;align-self:flex-start;padding:2px 0 40px}
.k2-sh{display:flex;align-items:center;gap:7px;height:32px}
.k2-sh b{font:700 14.5px/1 var(--font-gm);color:var(--ink)}
.k2-sh span{font:500 12px/1 var(--font-body);color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.k2-sh .add{margin-left:auto;flex:none;display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 10px 0 7px;border-radius:8px;border:1px solid var(--line-2);background:var(--sheet);color:var(--ink);font:600 12px/1 var(--font-body);white-space:nowrap}
.k2-sh .add .ic{width:14px;height:14px}
.k2-sh .fold{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;color:var(--ink-2)}
.k2-sh .fold .ic{width:16px;height:16px}
.k2-sec{display:flex;align-items:center;gap:5px;margin:4px 1px -1px;font:600 11.5px/1 var(--font-body);color:var(--ink-2);white-space:nowrap}
.k2-sec .ic{width:13px;height:13px;color:var(--acc-a)}
.k2-sec i{font-style:normal;color:var(--ink-3);font-weight:500}
.k2-sec::after{content:'';flex:1;border-top:1px solid var(--line);margin-left:4px}
/* 원고 막대의 곁 단추 · 글 쓰는 자리 */
.k2-sbtn{flex:none;display:inline-flex;align-items:center;gap:5px;height:28px;margin-left:6px;padding:0 10px 0 8px;border-radius:8px;border:1px solid var(--line-2);background:var(--sheet);color:var(--ink);font:600 12px/1 var(--font-body);white-space:nowrap}
.k2-sbtn.on{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.k2-sbtn .ic{width:15px;height:15px}
.k2-caret{display:inline-block;width:2px;height:1.12em;margin:0 0 0 1px;background:#242321;vertical-align:-.2em;border-radius:1px}
.k2-ins{position:relative;height:0;margin:5px 0 9px;border-top:3px solid var(--acc-a);border-radius:2px}
.k2-ins::before{content:'';position:absolute;left:-7px;top:-6.5px;width:10px;height:10px;border-radius:50%;background:var(--acc-a)}
.k2-ins span{position:absolute;right:0;top:-24px;padding:3px 8px;border-radius:6px;background:var(--acc-a);color:#fff;font:600 11px/1.2 var(--font-body);white-space:nowrap}
/* 나 — 바깥 자유 자리 */
.k2-free{position:absolute;z-index:2}
.k2-tie{position:absolute;z-index:1;height:0;border-top:1.5px dashed color-mix(in srgb,var(--ink) 30%,transparent)}
.k2-tie::after{content:'';position:absolute;top:-4.5px;width:7px;height:7px;border-radius:50%;background:color-mix(in srgb,var(--ink) 35%,transparent)}
.k2-tie.l::after{right:-4px}.k2-tie.r::after{left:-4px}
"""

# ---------- 위젯 HTML ----------
IC = {}   # 앱 아이콘(cap에서 채움)
def head(icon, title, count='', pin=None, fold=None, dots=True):
    pn = '' if pin is None else f'<span class="pn{" on" if pin else ""}" title="작품 내내">{IC["pin"]}</span>'
    fo = '' if fold is None else f'<span class="fo{"" if fold else " open"}">{IC["chev"]}</span>'
    return f'<div class="k2-h">{icon}<b>{esc(title)}</b>{f"<span class=cnt>{count}</span>" if count != "" else ""}{pn}{fo}{IC["dots"] if dots else ""}</div>'

def piece(key, foot=False, used=None, pin=None, cls='', style='', idattr=''):   # pin None = 핀 칸 없음(작업대 · 화 보드) · False = 빈 핀(곁에서 누르면 작품 내내)
    t, body = MEMO[key]
    f = ''
    if used: f = f'<div class="k2-f"><span class="k2-used">{IC["check"]}원고에 넣음 · {used}</span></div>'
    elif foot: f = f'<div class="k2-f"><span class="k2-put">{INSERT}원고에 넣기</span><span class="hint">끌어서 종이에 놓아도</span></div>'
    return f'<div class="k2-w k2-pc{" used" if used else ""}{cls}" data-k="{key}" style="{style}"{idattr}>{head(IC["pen"], t, f"{cnt(body)}자", pin)}<div class="k2-b">{esc(body)}</div>{f}</div>'

def tile(key, cls='', tag=False):
    kind, v, cap, lt = TILES[key]
    if kind == '그림': inner, style = f'<img src="{IMG[v]}" alt="">', ''
    elif kind == '무늬': inner, style = '', v
    else: inner, style = '', f'background:{v}'
    kd = f'<span class="kd">{kind}</span>' if tag else ''
    hx = f'<small>{v}</small>' if (tag and kind == '색') else ''
    return f'<div class="k2-t{cls}{" lt" if lt else ""}{" im" if kind == "그림" else ""}" data-t="{key}" style="{style}">{inner}{kd}<em>{esc(cap)}{hx}</em></div>'

def moodboard(tiles, cols=3, row=66, pin=True, tag=False, add=True, cls='', style='', title='무드 · 북부의 겨울'):
    pal = ''.join(f'<i style="background:{c}"></i>' for c in PAL)
    ad = f'<span class="ad">{IC["plus"]}칸</span>' if add else ''
    return f'''<div class="k2-w k2-mb{cls}" style="{style}">{head(PALETTE, title, len(tiles), pin)}
      <div class="k2-grid" style="--cols:{cols};--row:{row}px">{"".join(tile(k, c, tag) for k, c in tiles)}</div>
      <div class="k2-pal">{pal}<span>팔레트 {len(PAL)}</span>{ad}</div></div>'''

def clipboard(key, show=None, pin=True, fold=False, hov=None, ok=None, foot=True, cls='', style='', ins=True):
    t, rows = BOARDS[key]
    if fold: return f'<div class="k2-w k2-cb fold{cls}" style="{style}">{head(BOARD, t, len(rows), pin, fold=True)}</div>'
    li = []
    for i, (tx, nt) in enumerate(rows[:show] if show else rows):
        c = ' hov' if i == hov else ' ok' if i == ok else ''
        if i == ok: right = f'<span class="okm">{IC["check"]}복사함</span>'
        elif i == hov: right = (f'<span class="ins">{INSERT}넣기</span>' if ins else '') + f'<span class="cp">{IC["copy"]}</span>'
        else: right = (f'<span class="nt">{esc(nt)}</span>' if nt else '') + f'<span class="cp">{IC["copy"]}</span>'
        if i == hov and nt: right = f'<span class="nt">{esc(nt)}</span>' + right
        li.append(f'<li{f" class={c.strip()}" if c else ""} data-i="{i}"><span class="tx">{esc(tx)}</span>{right}</li>')
    more = f'<span class="hint">… {len(rows) - show}줄 더</span>' if show and show < len(rows) else ''
    f = f'<div class="k2-f"><span class="ad">{IC["plus"]}한 줄</span>{more or "<span class=hint>붙여넣으면 줄로 쌓여요</span>"}</div>' if foot else ''
    return f'<div class="k2-w k2-cb{cls}" style="{style}">{head(BOARD, t, len(rows), pin, fold=False)}<ul class="k2-rows">{"".join(li)}</ul>{f}</div>'

def bar_html(total, goal=5000):
    k = total / goal; w = min(k, 1.25) / 1.25 * 100; cut = (1 / k * 100) if k > 1 else 100
    cls = 'over' if k > 1.1 else 'near' if k >= 0.9 else ''
    return f'<div class="mk-bar"><i class="{cls}" style="width:{w:.1f}%;--cut:{cut:.1f}%"></i><em style="left:80%"></em></div>'

def ms_card(hz, no, sub, st, text, lines=6, cls='', style=''):
    stn = {'draft': '초안', 'edit': '다듬는 중', 'done': '완성'}[st]
    return f'''<div class="k2-w k2-msc{cls}" style="{style}">{head(IC["book"], f"{no} 원고", "", None)}
      <div class="k2-mst"><span class="st-chip {st}">{stn}</span><b>{n(HN[hz])}</b>/ 5,000자{bar_html(HN[hz])}</div>
      <div class="k2-msx" style="--lines:{lines}">{esc(text)}</div>
      <div class="k2-f" style="padding-top:6px"><span class="k2-open">{IC["book"]}원고에서 쓰기</span><span class="hint">두 번 눌러도</span></div></div>'''

def side(hz_label, this, pinned, nthis, npin):
    return f'''<aside class="k2-side" id="k2-side"><div class="k2-sh"><b>곁</b><span>{hz_label}</span><span class="add" id="k2-add">{IC["plus"]}붙이기</span><span class="fold" id="k2-fold">{IC["side"]}</span></div>
      <div class="k2-sec" id="k2-sec1">이 화 <i>{nthis}</i></div>{this}
      <div class="k2-sec" id="k2-sec2">{IC["pin"]}작품 내내 <i>{npin}</i></div>{pinned}</aside>'''

SEC_TILES = [('castle', ' w2'), ('c_night', ''), ('g_dusk', ''), ('p_tartan', ''), ('candle', ''), ('c_wine', ''), ('c_eye', ''), ('p_lace', '')]

# ---------- 원고 화면 고치기(진짜 원고 DOM 위에) ----------
FIXMS = r"""([chips, cstat, chm, sbtn, st, meta1]) => {
  const box = document.querySelector('#st-inner .hwms'); if (!box) return 'no hwms';
  box.querySelectorAll('.hwms-div, .hwms-add, .hwms-more').forEach(e => e.remove());
  box.querySelectorAll('.hwms-chip').forEach(c => { const k = c.dataset.hz; if (chips[k] != null) c.querySelector('small').textContent = chips[k]; });
  const cs = document.querySelector('#st-inner .carhead .cstat'); if (cs) cs.textContent = cstat;
  box.querySelectorAll('.hwms-ch .m').forEach(m => { const t = m.closest('.hwms-ch').dataset.tab; if (chm[t]) m.textContent = chm[t]; });
  const cpm = box.querySelector('.hwms-cpm'); if (cpm && !box.querySelector('.k2-sbtn')) cpm.insertAdjacentHTML('afterend', sbtn);
  box.querySelectorAll('.hwms-hwa').forEach(h => { const z = h.dataset.hz, m = h.querySelector('.meta'); if (!m || !meta1[z]) return; const keep = m.querySelector('.hw-bar, .mk-bar, [class*=bar]');
    m.innerHTML = `<span class="st-chip ${st[z] || 'draft'}">${{draft:'초안',edit:'다듬는 중',done:'완성'}[st[z] || 'draft']}</span> ` + meta1[z]; m.style.display = 'flex'; m.style.alignItems = 'center'; m.style.gap = '8px'; if (keep) m.appendChild(keep); });
  return 'ok'; }"""

def cap(pw, which):
    M = json.load(open(f'{TMP}/pic82.json')) if os.path.exists(f'{TMP}/pic82.json') else {}
    b, ctx, page, errs, srv = launch(pw, width=1140, height=1060, scale=2)
    thumbs = {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS}
    install(ctx, thumbs)
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s)
    W(STYLE, ['k2-css', NOANIM2 + K2CSS + HB.replace('#st-inner .secband{display:none!important}', '')])   # pic80 화 보드 그림의 ‘띠 숨김’은 빼고
    for k, (f, key) in {'pen': ('svg', 'pen'), 'book': ('svg', 'book'), 'pin': ('svg', 'pin'), 'dots': ('ui', 'dots'), 'plus': ('ui', 'plus'), 'copy': ('ui', 'copy'),
                         'check': ('ui', 'check'), 'side': ('ui', 'side'), 'down': ('ui', 'down'), 'chev': ('ui', 'chevron'), 'image': ('ui', 'image'), 'grip': ('ui', 'grip')}.items():
        IC[k] = W(f"Icons.{f}('{key}', 'ic')")
    IC['dots'] = f'<span class="dt">{IC["dots"]}</span>'
    def grab(name, x0, y0, x1, y1, extra):
        clip = {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}
        shot(page, f'{TMP}/{name}.png', clip)
        rel = lambda r: None if not r else {'x': r['x'] - x0, 'y': r['y'] - y0, 'w': r['w'], 'h': r['h']}
        M[name] = {'w': clip['width'], 'h': clip['height'], **{k: rel(v) for k, v in extra.items()}}
    lens = {p[0]: padded(p[3], LEN[p[0]]) for h in HWA for p in h[2] if p[0] in LEN}
    W(SEED, [PIECES, SEEDS, HWA, MS, lens]); page.wait_for_timeout(1000)
    W(CH2); page.wait_for_timeout(600)
    W("document.getElementById('toast').classList.remove('on')")

    chips = {k: n(v) for k, v in HN.items()}
    chm = {'TB': f'1~4화 · {n(TOT)}자', 'TC': f'5화 · {n(HN["ZC1"])}자'}
    sbtn = f'<button type="button" class="k2-sbtn on" id="k2-sbtn">{IC["side"]}<span>곁</span></button>'
    st = {'H1': 'done', 'H2': 'edit', 'H3': 'draft', 'H4': 'draft', 'ZC1': 'draft'}
    meta1 = {k: f'<span><b style="color:var(--ink);font-weight:700">{n(v)}</b> / 5,000자(공백 포함)</span>' for k, v in HN.items()}
    CLEAN = "document.querySelectorAll('#st-inner .hwms, #k2-lift').forEach(e => e.remove())"   # 고쳐 둔 원고 DOM은 버리고 다시 그리게(앱이 그 위에 칠하다 막히지 않게)
    def to_ms():
        W(CLEAN)
        W("(() => { UI.tab = 'TB'; UI.msOne = false; saveUI(); App.render(); })()"); page.wait_for_timeout(400)
        W("Story.setView('ms')"); page.wait_for_timeout(1400); W("Canvas.select(null)")
        W("document.querySelector('#st-canvas').scrollTop = 0"); page.wait_for_timeout(500)
        r = W(FIXMS, [chips, f'원고 · 화 4 · {n(TOT)}자', chm, sbtn, st, meta1]); page.wait_for_timeout(300)
        return r
    def caret_after(txt):
        W("""(t) => { const b = [...document.querySelectorAll('#st-inner .hwms .bt')].find(x => x.textContent.includes(t)); if (b && !b.querySelector('.k2-caret')) b.insertAdjacentHTML('beforeend', '<span class="k2-caret"></span>'); }""", txt)

    # ---------- 그림 1 — 원고 가(오른쪽 곁 칸) ----------
    if 1 in which or 3 in which or 5 in which:
        print('ms', to_ms())
        this = piece('m1', foot=True, pin=False) + piece('m2', pin=False)
        pinned = moodboard(SEC_TILES, cols=3, row=56) + clipboard('names', show=4) + clipboard('marks', fold=True)
        W("""(h) => { const s = document.querySelector('#st-inner .hwms-sheets'); s.style.display = 'flex'; s.style.justifyContent = 'center'; s.style.alignItems = 'flex-start'; s.style.gap = '26px'; s.querySelectorAll('.k2-side').forEach(x => x.remove()); s.insertAdjacentHTML('beforeend', h); }""",
          side('1화 · 파혼과 제안', this, pinned, 2, 3))
        page.wait_for_timeout(400)
        caret_after('손이 떨리지 않아서 다행이었다.')
        page.mouse.move(1130, 1050); page.wait_for_timeout(300)
    if 1 in which:
        grab('k2-ms', 120, 60, 1140, 1060, {'stv': R('#stview'), 'sbtn': R('#k2-sbtn'), 'side': R('#k2-side'), 'sh': R('#k2-side .k2-sh'), 'add': R('#k2-add'), 'fold': R('#k2-fold'),
                                           'sec1': R('#k2-sec1'), 'sec2': R('#k2-sec2'), 'h1': R('.hwms-hwa[data-hz="H1"] .hwms-h'), 'meta': R('.hwms-hwa[data-hz="H1"] .meta'), 'chip': R('.hwms-hwa[data-hz="H1"] .meta .st-chip'),
                                           'caret': R('.k2-caret'), 'paper': R('.hwms-paper'), 'm1': R('#k2-side .k2-pc[data-k="m1"]'), 'mb': R('#k2-side .k2-mb'), 'cb': R('#k2-side .k2-cb'), 'put': R('#k2-side .k2-put'),
                                           'chips': R('.hwms-chips')})

    # ---------- 그림 3 · 4 · 5의 곁(원고) 쪽 ----------
    if 3 in which:   # 조각글 — 끌어서 넣기(파란 줄 · 들린 카드) · 넣음 표시
        this = piece('m1', foot=True, pin=False) + '<div class="mk-ghost" id="k2-ghost" style="height:96px;margin:0;border-radius:13px"></div>' + piece('m3', used='1화', pin=False)
        W("""(h) => { const s = document.querySelector('#st-inner .hwms-sheets'); s.querySelectorAll('.k2-side').forEach(x => x.remove()); s.insertAdjacentHTML('beforeend', h); }""",
          side('1화 · 파혼과 제안', this, moodboard(SEC_TILES[:5], cols=3, row=56), 3, 3))
        W("""() => { const b = [...document.querySelectorAll('#st-inner .hwms .bt')].find(x => x.textContent.trim() === '“그러시죠.”'); const blk = b && b.closest('.blk'); if (blk && !document.getElementById('k2-ins')) blk.insertAdjacentHTML('afterend', '<div class="k2-ins" id="k2-ins"><span>여기에 들어가요</span></div>'); }""")
        page.wait_for_timeout(300)
        ins = R('#k2-ins'); pap = R('.hwms-paper')
        W("""([h, x, y]) => { document.querySelectorAll('#k2-lift').forEach(e => e.remove()); const d = document.createElement('div'); d.id = 'k2-lift'; d.style.cssText = `position:fixed;z-index:50;left:${x}px;top:${y}px;width:250px`; d.innerHTML = h; document.body.appendChild(d); }""",
          [piece('m2', cls=' lift', pin=False), pap['x'] + 330, ins['y'] + 18])
        page.wait_for_timeout(300); page.mouse.move(1130, 1050)
        pap = R('.hwms-paper'); sd = R('#k2-side')
        grab('k2-pcA', pap['x'] + 250, sd['y'] - 6, sd['x'] + sd['w'] + 14, ins['y'] + 230,
             {'m1': R('#k2-side .k2-pc[data-k="m1"]'), 'put': R('#k2-side .k2-put'), 'ins': ins, 'lift': R('#k2-lift .k2-pc'), 'used': R('#k2-side .k2-used'), 'ghost': R('#k2-ghost'), 'side': sd})
        W("document.querySelectorAll('#k2-lift, #k2-ins').forEach(e => e.remove())")
    if 5 in which:   # 메모 보드 — 여럿 · 줄에 올린 모습(넣기 · 복사) · 복사함 · 알림
        pinned = clipboard('names', hov=0, ok=1) + clipboard('words', foot=False) + clipboard('marks', fold=True)
        W("""(h) => { const s = document.querySelector('#st-inner .hwms-sheets'); s.querySelectorAll('.k2-side').forEach(x => x.remove()); s.insertAdjacentHTML('beforeend', h); }""",
          side('1화 · 파혼과 제안', '', pinned, 2, 3).replace('이 화 <i>2</i>', '이 화 <i>2 · 접힘</i>'))
        page.wait_for_timeout(300)
        W("""() => U.toast('‘세레나 블랑’을 복사했어요', 600000)"""); page.wait_for_timeout(400)
        sd = R('#k2-side'); cbs = W("[...document.querySelectorAll('#k2-side .k2-cb')].map(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })")
        last = cbs[-1]
        W("""([x, y]) => { const t = document.getElementById('toast'); t.style.left = x + 'px'; t.style.top = y + 'px'; t.style.bottom = 'auto'; t.style.right = 'auto'; t.style.transform = 'none'; }""", [sd['x'], last['y'] + last['h'] + 16])
        page.wait_for_timeout(300); page.mouse.move(1130, 1050)
        pap = R('.hwms-paper'); tr = R('#toast')
        grab('k2-cbA', pap['x'] + 360, sd['y'] - 6, sd['x'] + sd['w'] + 40, max(last['y'] + last['h'], tr['y'] + tr['h']) + 16,
             {'hov': R('#k2-side .k2-cb li.hov'), 'ins': R('#k2-side .k2-cb li.hov .ins'), 'ok': R('#k2-side .k2-cb li.ok'), 'fold': R('#k2-side .k2-cb.fold'), 'ad': R('#k2-side .k2-cb .k2-f .ad'), 'toast': tr, 'caret': R('.k2-caret'),
              'cb0': cbs[0], 'cb1': cbs[1] if len(cbs) > 1 else None})
        W("(() => { const t = document.getElementById('toast'); t.classList.remove('on'); t.removeAttribute('style'); })()")

    # ---------- 그림 2 — 원고 나(종이 양쪽 바깥에 자유롭게 — 넓은 창) ----------
    if 2 in which:
        W(CLEAN); page.set_viewport_size({'width': 1400, 'height': 900}); page.wait_for_timeout(500)
        print('ms2', to_ms())
        caret_after('손이 떨리지 않아서 다행이었다.')
        W("""() => { const s = document.querySelector('#st-inner .hwms-sheets'); s.querySelectorAll('.k2-side').forEach(x => x.remove()); s.style.display = 'block'; s.style.position = 'relative'; }""")
        page.wait_for_timeout(300)
        FREE = r"""([items]) => { const s = document.querySelector('#st-inner .hwms-sheets'), sr = s.getBoundingClientRect(), pap = s.querySelector('.hwms-paper').getBoundingClientRect();
          s.querySelectorAll('.k2-free, .k2-tie').forEach(x => x.remove());
          for (const it of items) { let y = it.y; if (it.below) { const p = document.getElementById(it.below); y = p.offsetTop + p.offsetHeight + 16; } if (it.at) { const b = [...s.querySelectorAll('.bt')].find(x => x.textContent.includes(it.at)); if (b) y = b.getBoundingClientRect().top - sr.top + (it.dy || 0); }
            const d = document.createElement('div'); d.className = 'k2-free'; d.id = it.id; d.style.top = y + 'px'; d.style.width = it.w + 'px';
            if (it.side === 'l') d.style.left = (pap.left - sr.left - 28 - it.w) + 'px'; else d.style.left = (pap.right - sr.left + 28) + 'px';
            d.innerHTML = it.html; s.appendChild(d);
            if (it.at) { const t = document.createElement('div'); t.className = 'k2-tie ' + it.side; t.style.top = (y + 16) + 'px';
              if (it.side === 'l') { t.style.left = (pap.left - sr.left - 28) + 'px'; t.style.width = '40px'; } else { t.style.left = (pap.right - sr.left - 12) + 'px'; t.style.width = '40px'; } s.appendChild(t); } }
          return 'ok'; }"""
        items = [{'id': 'k2-fm7', 'side': 'l', 'w': 262, 'at': '수백 개의 눈이', 'dy': -4, 'html': piece('m7', pin=False)},
                 {'id': 'k2-fm2', 'side': 'l', 'w': 262, 'at': '“더 할 말이 있으세요?', 'dy': -4, 'html': piece('m2', pin=False)},
                 {'id': 'k2-fm1', 'side': 'l', 'w': 262, 'at': '테라스로 나오자', 'dy': -4, 'html': piece('m1', pin=False)},
                 {'id': 'k2-fmb', 'side': 'r', 'w': 262, 'y': 24, 'html': moodboard(SEC_TILES[:5], cols=3, row=54)},
                 {'id': 'k2-fcb', 'side': 'r', 'w': 262, 'below': 'k2-fmb', 'html': clipboard('names', show=4)}]
        print(W(FREE, [items])); page.wait_for_timeout(400); page.mouse.move(1390, 890)
        grab('k2-free', 120, 60, 1400, 900, {'m7': R('#k2-fm7'), 'm2': R('#k2-fm2'), 'm1': R('#k2-fm1'), 'mb': R('#k2-fmb'), 'cb': R('#k2-fcb'), 'tie': R('.k2-tie.l'), 'paper': R('.hwms-paper'), 'stv': R('#stview')})
        W(CLEAN); page.set_viewport_size({'width': 1140, 'height': 1060}); page.wait_for_timeout(400)

    # ---------- 작업대(1권 · 1화 구역) — 그림 6 · 그림 3 · 4 · 5의 작업대 쪽 ----------
    INJ = r"""(map) => { for (const [id, h] of Object.entries(map)) { const e = document.querySelector(`#st-inner .wbw[data-wb="${id}"]`); if (!e) continue; e.classList.add('k2-host'); e.querySelectorAll(':scope > .k2-w').forEach(x => x.remove()); e.insertAdjacentHTML('beforeend', h); } return Object.keys(map).filter(id => !document.querySelector(`#st-inner .wbw[data-wb="${id}"]`)); }"""
    def place(pos):   # 자리 · 크기(없는 것은 새 글 위젯으로)
        W("""(pos) => { tx(null, put => { for (const [id, p] of Object.entries(pos)) { const cur = S.items[id] || { kind: 'text', hidden: false, name: '', body: '', createdAt: Date.now() }; put('items', id, Object.assign({}, cur, p, { hidden: !!p.hidden })); } }, { quiet: true, raw: true }); App.render(); }""", pos)
        page.wait_for_timeout(1000)
    if 4 in which or 6 in which:
        W(CLEAN); page.set_viewport_size({'width': 1240, 'height': 880}); page.wait_for_timeout(400)
        W("Story.setView('desk')"); page.wait_for_timeout(600)
        W("(() => { UI.tab = 'TB'; UI.zone.TB = 'H1'; UI.view = 'tab'; saveUI(); App.render(); })()"); page.wait_for_timeout(800)
        W("document.querySelector('#st-canvas').scrollTop = 0"); page.wait_for_timeout(300)
        base = {'W0': {'zone': 'H1', 'x': 24, 'y': 44, 'w': 250, 'h': 308}, 'W1': {'zone': 'H1', 'x': 292, 'y': 44, 'w': 226, 'h': 150}, 'W2': {'zone': 'H1', 'x': 292, 'y': 212, 'w': 226, 'h': 136},
                'MB1': {'zone': 'H1', 'x': 536, 'y': 44, 'w': 272, 'h': 330, 'z': 5}, 'CB1': {'zone': 'H1', 'x': 826, 'y': 44, 'w': 222, 'h': 226, 'z': 6}, 'IT': {'zone': 'H1', 'x': 826, 'y': 288, 'w': 222, 'h': 86, 'z': 7},
                'W3': {'zone': 'H2', 'x': 24, 'y': 44, 'w': 250, 'h': 308}, 'W4': {'zone': 'H2', 'x': 292, 'y': 44, 'w': 226, 'h': 104}}
        place(base)
        t1 = ' '.join(MS[0][3][:3]); t2 = '대공저의 첫날 밤은 생각보다 조용했다. 문 너머에서 발소리가 멈췄다가, 다시 멀어졌다. 나는 계약서의 다섯째 줄을 다시 읽었다.'
        inj = {'W0': ms_card('H1', '1화', '파혼과 제안', 'done', t1, lines=8), 'W1': piece('m1'), 'W2': piece('m2'),
               'MB1': moodboard(SEC_TILES, cols=3, row=76, add=False), 'CB1': clipboard('names', foot=False),
               'W3': ms_card('H2', '2화', '대공저의 밤', 'edit', t2, lines=8), 'W4': piece('m6')}
        print('inj', W(INJ, inj)); page.wait_for_timeout(300); W("Canvas.select(null)"); page.mouse.move(1235, 875); page.wait_for_timeout(300)
        if 6 in which:
            labs = W("[...document.querySelectorAll('#st-inner .secband > .lab')].slice(0, 2).map(l => { const r = l.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })")
            grab('k2-desk', 120, 60, 1240, 880, {'W0': R('.wbw[data-wb="W0"]'), 'W1': R('.wbw[data-wb="W1"]'), 'MB1': R('.wbw[data-wb="MB1"]'), 'CB1': R('.wbw[data-wb="CB1"]'), 'IT': R('.wbw[data-wb="IT"]'), 'W3': R('.wbw[data-wb="W3"]'),
                                                 'pin1': R('.wbw[data-wb="MB1"] .pn.on'), 'pin2': R('.wbw[data-wb="CB1"] .pn.on'), 'open': R('.wbw[data-wb="W0"] .k2-open'), 'l1': labs[0] if labs else None, 'l2': labs[1] if len(labs) > 1 else None, 'stv': R('#stview')})
        if 4 in which:   # 작업대의 무드보드(넓게 — 칸 종류 · #코드) + ‘＋ 칸’ 메뉴 · 무늬 갈래
            place({'MB1': {'zone': 'H1', 'x': 24, 'y': 44, 'w': 470, 'h': 382, 'z': 9}, 'W0': {'hidden': True}, 'W1': {'hidden': True}, 'W2': {'hidden': True}, 'CB1': {'hidden': True}, 'IT': {'hidden': True}})
            big = [('castle', ' w2 h2'), ('candle', ''), ('frost', ''), ('c_night', ''), ('c_wine', ''), ('g_dusk', ' w2'), ('p_tartan', ''), ('p_lace', ''), ('c_eye', ''), ('c_candle', ''), ('dress', ''), ('p_silver', '')]
            W(INJ, {'MB1': moodboard(big, cols=4, row=70, tag=True, add=True)})
            page.wait_for_timeout(300); W("Canvas.select(null)"); page.mouse.move(1235, 875); page.wait_for_timeout(300)
            r = R('.wbw[data-wb="MB1"]'); ad = R('.wbw[data-wb="MB1"] .k2-pal .ad')
            sw = lambda st: f'<span class="k2-sw" style="{st}"></span>'
            pats = [('줄무늬', STRIPE), ('물방울', DOTS), ('체크', CHECK), ('타탄', TARTAN), ('격자', GRIDP), ('물결', WAVE), ('레이스 점', LACE)]
            items = [{'header': '무드보드에 더하기'},
                     {'id': 'img', 'label': '그림', 'icon': 'image', 'hint': '붙여넣기 · 파일 · 끌어 놓기'},
                     {'id': 'col', 'label': '색', 'ihtml': sw('background:#7A1F2B'), 'hint': '고르기 · #코드'},
                     {'id': 'grad', 'label': '그라데이션', 'ihtml': sw('background:linear-gradient(135deg,#2B3A67,#9A6A8E 55%,#F0B999)'), 'hint': '두세 색 · 방향'},
                     {'id': 'pat', 'label': '무늬', 'ihtml': sw(TARTAN), 'kids': [{'id': 'p' + str(i), 'label': nm, 'ihtml': sw(st)} for i, (nm, st) in enumerate(pats)]}]
            W("""([items, x, y]) => { U.menu(items, x, y); }""", [items, ad['x'] + ad['w'] + 14, r['y'] + 120])
            page.wait_for_timeout(500)
            pm = W("""() => { const b = [...document.querySelectorAll('.menu button[role=menuitem]')].find(x => x.textContent.includes('무늬')); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }""")
            if pm: page.mouse.move(pm['x'] + 30, pm['y'] + pm['h'] / 2); page.wait_for_timeout(700)
            menus = W("[...document.querySelectorAll('.menu')].map(m => { const q = m.getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height }; }).filter(q => q.w > 0)")
            x1 = max([r['x'] + r['w'] + 16] + [q['x'] + q['w'] + 40 for q in menus]); y1 = max([r['y'] + r['h'] + 16] + [q['y'] + q['h'] + 16 for q in menus])
            grab('k2-mbB', r['x'] - 40, r['y'] - 18, min(1240, x1), min(880, y1), {'mb': r, 'castle': R('.wbw[data-wb="MB1"] .k2-t[data-t="castle"]'), 'col': R('.wbw[data-wb="MB1"] .k2-t[data-t="c_night"]'), 'grad': R('.wbw[data-wb="MB1"] .k2-t[data-t="g_dusk"]'),
                                                                                         'pat': R('.wbw[data-wb="MB1"] .k2-t[data-t="p_tartan"]'), 'pal': R('.wbw[data-wb="MB1"] .k2-pal'), 'ad': ad,
                                                                                         'm0': menus[0] if menus else None, 'm1': menus[1] if len(menus) > 1 else None, 'pm': pm})
            page.keyboard.press('Escape'); page.wait_for_timeout(200); page.keyboard.press('Escape'); page.wait_for_timeout(300)
    # ---------- 그림 7 — 화 보드(화마다 원고 카드 + 붙은 위젯) ----------
    if 7 in which:
        W(CLEAN); page.set_viewport_size({'width': 1140, 'height': 820}); page.wait_for_timeout(400)
        W("(() => { UI.tab = 'TB'; saveUI(); App.render(); })()"); page.wait_for_timeout(300)
        W("Story.setView('hwa')"); page.wait_for_timeout(1000); W("document.querySelector('#st-canvas').scrollTop = 0"); page.wait_for_timeout(300)
        firsts = {'H1': '연회장의 음악이 멎었다. “세레나 블랑. 오늘부로 이 약혼을 없던 일로 하겠소.”', 'H2': '대공저의 첫날 밤은 생각보다 조용했다. 문 너머에서 발소리가 멈췄다가, 다시 멀어졌다.',
                  'H3': '비가 쏟아지기 시작한 건 정원 한가운데서였다. 머리 위로 그림자가 졌다.', 'H4': '은빛 봉투에는 황실의 문장이 찍혀 있었다.'}
        att = {'H1': [piece('m1'), '<div class="mk-ghost" id="k2-hghost" style="height:84px"></div>'], 'H2': ['<div class="mk-gap" id="k2-hgap"></div>', piece('m6')],
               'H3': [piece('m5'), moodboard([('frost', ''), ('c_frost', ''), ('g_dawn', ''), ('p_silver', '')], cols=2, row=40, pin=None, add=False, title='무드 · 비 오는 정원')], 'H4': [piece('m4')]}
        stt = {'H1': 'done', 'H2': 'edit', 'H3': 'draft', 'H4': 'draft'}
        stn = {'draft': '초안', 'edit': '다듬는 중', 'done': '완성'}
        cols = []
        for k, hz in enumerate(['H1', 'H2', 'H3', 'H4']):
            hn, sub = f'{k + 1}화', HWA[k][1]
            nat = len([x for x in att[hz] if 'k2-w' in x])
            card = (f'<div class="k2-w k2-msc k2-hmc" data-h="{hz}"><div class="k2-mst" style="padding-top:9px"><span class="st-chip {stt[hz]}">{stn[stt[hz]]}</span><b>{n(HN[hz])}</b>/ 5,000자</div>'
                    f'<div style="padding:2px 12px 0">{bar_html(HN[hz])}</div><div class="k2-msx" style="--lines:2;padding:6px 12px 0;margin-bottom:9px;font-size:11.5px">{esc(firsts[hz])}</div></div>')
            cols.append(f'<section class="mk-col" data-h="{hz}" style="width:236px"><div class="mk-ch"><div class="t"><b>{hn}</b><span>{esc(sub)}</span><span class="ms">{IC["book"]}원고</span></div></div>'
                        f'{card}<div class="k2-hsec">곁 {nat}</div><div class="k2-hl">{"".join(att[hz])}</div><div class="mk-add">{IC["plus"]}붙이기</div></section>')
        top = (f'<div class="mk-hbh"><span class="k">{IC["book"]}화 보드</span><span class="sum">화 4 · 원고 <b>{n(TOT)}</b>자</span>'
               f'<span class="k2-pinrow">{IC["pin"]}작품 내내 <span class="k2-pchip">{PALETTE}북부의 겨울</span><span class="k2-pchip">{BOARD}이름과 호칭</span><span class="k2-pchip">{BOARD}기호</span></span>'
               f'<span class="goal">목표 선 — 화마다 <b>5,000자</b></span></div>')
        lift = piece('m2', cls=' lift')
        HBCSS = (".k2-hsec{display:flex;align-items:center;gap:6px;margin:10px 2px 7px;font:600 11px/1 var(--font-body);color:var(--ink-3)}.k2-hsec::after{content:'';flex:1;border-top:1px solid var(--line)}"
                 ".k2-hl{display:flex;flex-direction:column;gap:8px;margin-bottom:8px}.k2-hl .k2-pc .k2-b{font-size:11.5px;line-height:1.6;padding:6px 10px 8px}.k2-hl .k2-h b,.k2-hmc .k2-h b{font-size:14px}"
                 ".k2-hmc{box-shadow:0 1px 2px rgba(0,0,0,.05)}.k2-hmc .k2-mst{padding-left:12px}"
                 ".k2-pinrow{display:inline-flex;align-items:center;gap:6px;font:600 12px/1 var(--font-body);color:var(--ink-2)}.k2-pinrow > .ic{width:14px;height:14px;color:var(--acc-a)}"
                 ".k2-pinrow .k2-pchip{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 9px 0 6px;border-radius:999px;background:var(--sheet);border:1px solid var(--line);font:600 11.5px/1 var(--font-body);color:var(--ink)}"
                 ".k2-pinrow .k2-pchip .ic{width:13px;height:13px;color:var(--ink-2)}.k2-hl .mk-gap{margin:0 2px 2px}")
        W("""([h, css]) => { let st = document.getElementById('k2-hbcss'); if (!st) { st = document.createElement('style'); st.id = 'k2-hbcss'; document.head.appendChild(st); } st.textContent = css;
             const cb = document.querySelector('#st-inner > .carband'); cb.querySelectorAll(':scope > .hw').forEach(x => x.style.display = 'none'); cb.querySelectorAll('.mk-hb').forEach(x => x.remove()); cb.querySelector(':scope > .wbnav.wbn-a').insertAdjacentHTML('afterend', h); }""",
          [f'<div class="mk-hb" id="k2-hb">{top}<div class="mk-cols">{"".join(cols)}</div><div id="k2-hlift" style="position:absolute;width:224px">{lift}</div></div>', HBCSS])
        page.wait_for_timeout(400)
        g = R('#k2-hgap'); c2 = R('.mk-col[data-h="H2"]')
        W("""([x, y]) => { const L = document.getElementById('k2-hlift'), H = document.getElementById('k2-hb').getBoundingClientRect(); L.style.left = (x - H.x) + 'px'; L.style.top = (y - H.y) + 'px'; }""", [c2['x'] + 26, g['y'] + 12])
        W("(t) => { const c = document.querySelector('#st-inner .carhead .cstat'); if (c) c.textContent = t; }", f'화 보드 · 화 4 · 원고 {n(TOT)}자')
        page.wait_for_timeout(300); page.mouse.move(1135, 815); page.wait_for_timeout(200)
        grab('k2-hb', 120, 110, 1140, 820, {'c1': R('.mk-col[data-h="H1"] .k2-hmc'), 'p1': R('.mk-col[data-h="H1"] .k2-hl .k2-pc'), 'lift': R('#k2-hlift .k2-pc'), 'gap': g, 'pin': R('.k2-pinrow'), 'mb3': R('.mk-col[data-h="H3"] .k2-mb'), 'ms1': R('.mk-col[data-h="H1"] .ms'),
                                             'c3': R('.mk-col[data-h="H3"] .k2-hmc'), 'add4': R('.mk-col[data-h="H4"] .mk-add')})

    M['errs'] = errs[:4]
    b.close(); srv.shutdown(); srv.server_close()
    json.dump(M, open(f'{TMP}/pic82.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['errs'], {k: (round(v['w']), round(v['h'])) for k, v in M.items() if isinstance(v, dict)})
    print({k: [x for x, v in M[k].items() if v is None] for k in M if isinstance(M[k], dict)})

def compose(pw, which):
    M = json.load(open(f'{TMP}/pic82.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)
    os.makedirs(OUT, exist_ok=True)
    P = 18; L = 22; WI = 800 - (P + L) - (P + 6)
    FADE = '-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 64px);mask-image:linear-gradient(90deg,transparent 0,#000 64px);'
    def frame(key, cap_, wi=WI, fade=False):
        m = M[key]; wi = min(wi, m['w'] * 1.05)
        put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 6}px {P}px {P + L}px;width:800px;box-sizing:border-box">
          <div style="{CAPCSS};margin:0 0 6px">{cap_}</div><img id="mk-a" src="{d64(f'{TMP}/{key}.png')}" style="display:block;width:{wi}px;border:1px solid #DDD8CE;border-radius:10px;{FADE if fade else ''}"></div>""")
        A = R('#mk-a'); k = wi / m['w']
        return m, (lambda v: A['x'] + 1 + v * k), (lambda v: A['y'] + 1 + v * k), A, k
    above = lambda X, Y, r, d=16: (X(r['x'] + r['w'] / 2), Y(r['y']) - d)
    below = lambda X, Y, r, d=16: (X(r['x'] + r['w'] / 2), Y(r['y'] + r['h']) + d)
    left = lambda X, Y, r, d=16: (X(r['x']) - d, Y(r['y'] + r['h'] / 2))
    right = lambda X, Y, r, d=16: (X(r['x'] + r['w']) + d, Y(r['y'] + r['h'] / 2))
    under = lambda A: {'x': P + L, 'y': A['y'] + A['h'] + 14, 'w': WI}
    S_ = lambda t: f'<span class="s">{t}</span>'

    if 1 in which:
        m, X, Y, A, k = frame('k2-ms', '견본(아직 없는 화면) · 가 ★ 오른쪽 곁 칸 — 1권 원고 · [전부]')
        c = m['caret']; pa = m['paper']; ch = m['chip']
        nums = [(1, X(pa['x'] + 21), Y(c['y'] + c['h'] / 2)), (2, X(pa['x'] + 21), Y(ch['y'] + ch['h'] / 2)), (3,) + left(X, Y, dict(m['sh'], y=m['sh']['y'] - 6), 19), (4,) + left(X, Y, dict(m['sec1'], y=m['sec1']['y'] + 6), 19), (5,) + left(X, Y, m['sec2'], 19), (6,) + above(X, Y, m['sbtn'], 14)]
        legend = {**under(A), 'head': '원고 = 화마다 한 장의 본문 · 곁 = 종이 옆 보조 칸',
                  'rows': [(1, '<b>원고 본문</b> — 조각글 줄도 ‘＋ 조각글’도 없이 그냥 이어 써요. 누른 자리에서 바로(지금 편집기 그대로)'),
                           (2, '<b>화 머리</b> — 상태 칩(조각글에서 화로 옮김) · 글자 수 / 목표는 본문만 세요'),
                           (3, '<b>곁</b> — 지금 화(1화)의 곁. ‘＋ 붙이기’ = 조각글 · 무드보드 · 메모 보드 · 오른쪽 끝 = 곁 접기'),
                           (4, '<b>이 화</b> — 이 화에만 붙은 위젯. 2화로 가면 2화의 것으로 바뀌어요'),
                           (5, '<b>작품 내내</b>(핀) — 어느 화를 쓰든 늘 곁에. 메모 보드 · 무드보드는 처음부터 여기'),
                           (6, '<b>곁 단추</b> — 곁 칸 켜고 끄기(글만 보고 싶을 때)'),
                           ('', S_('곁은 굴려도 그 자리에 붙어 있고, 길면 곁만 따로 굴러요. 창이 좁으면(아이패드 세로 · 폰) 서랍처럼 열고 닫아요.'))]}
        anno(page, nums, legend); page.wait_for_timeout(300)
        finish(page, '견본 그림 1 - 원고 가 오른쪽 곁 칸.png')

    if 2 in which:
        m, X, Y, A, k = frame('k2-free', '견본 · 나 종이 양쪽 바깥에 자유롭게 — 넓은 창(1400 폭)')
        nums = [(1,) + above(X, Y, m['m7'], 15), (2,) + above(X, Y, m['mb'], 15), (3,) + left(X, Y, dict(m['cb'], h=40), 15)]
        legend = {**under(A), 'head': '나 — 종이 바깥을 판처럼 쓰기',
                  'rows': [(1, '<b>글 옆에 붙이기</b> — 조각글을 그 문단 옆에 두면 점선으로 이어지고, 글과 함께 굴러가요'),
                           (2, '<b>작품 내내</b>(핀) — 무드보드 · 메모 보드는 화면에 붙어 있어요(글이 굴러도 그대로)'),
                           (3, '<b>자리는 마음대로</b> — 끌어서 왼쪽 · 오른쪽 어디든'),
                           ('', S_('가 ★(그림 1)는 창이 좁아도 같은 모양이라 찾기 쉬워요. 나는 판처럼 자유롭지만 바깥이 넓은 창에서만 넉넉하고, 아이패드 세로 · 폰에서는 결국 서랍으로 바뀌어요.'))]}
        anno(page, nums, legend); page.wait_for_timeout(300)
        finish(page, '견본 그림 2 - 원고 나 양쪽 바깥.png')

    if 3 in which:
        m, X, Y, A, k = frame('k2-pcA', '견본 · 조각글 = 메모 — 곁에서 원고로 넣기', fade=True)
        ins = m['ins']
        nums = [(1,) + left(X, Y, dict(m['m1'], h=34), 14), (2,) + below(X, Y, m['put'], 15), (3, X(ins['x'] + ins['w'] - 160), Y(ins['y']) - 15), (4,) + right(X, Y, m['used'], 16)]
        legend = {**under(A), 'head': '조각글 — 원고의 조각이 아니라 곁에 두는 메모',
                  'rows': [(1, '<b>조각글</b> — 이름 · 글 · 글자 수(작게) · 크림빛. 누르면 그 자리에서 고쳐요(지금 편집기)'),
                           (2, '<b>원고에 넣기</b> — 원고 커서 자리에 그 글이 들어가요'),
                           (3, '<b>끌어서 넣기</b> — 종이 위로 끌면 파란 줄이 들어갈 자리. 놓으면 그 문단 사이에'),
                           (4, '<b>더한 것 · 넣음 표시</b> — 넣은 조각글은 옅어지고 ‘원고에 넣음 · 1화’. 지우거나 그대로 두거나'),
                           ('', S_('곁의 점선 칸 = 끌고 있는 조각글이 있던 자리. 작업대에서는 같은 조각글이 크림빛 카드(그림 6). 상태 칩은 조각글에서 빠지고 화 머리로 가요(그림 1의 ②).'))]}
        anno(page, nums, legend); page.wait_for_timeout(300)
        finish(page, '견본 그림 3 - 조각글 메모.png')

    if 4 in which:
        m, X, Y, A, k = frame('k2-mbB', '견본 · 무드보드 — 작업대에서 넓게 · ‘＋ 칸’ 메뉴')
        mb = m['mb']; pal = m['pal']; m0 = m['m0']; m1 = m['m1']
        nums = [(1,) + left(X, Y, dict(m['castle'], h=40), 18), (2,) + left(X, Y, m['grad'], 18), (3,) + left(X, Y, pal, 18)]
        if m0: nums.append((4,) + above(X, Y, m0, 15))
        if m1: nums.append((5,) + right(X, Y, dict(m1, h=40), 16))
        legend = {**under(A), 'head': '무드보드 — 작품의 분위기를 한 판에',
                  'rows': [(1, '<b>칸 넷</b> — 그림(붙여넣기 · 파일 · 끌어 놓기 — 상자 · 스크랩존에서도) · 색(#코드) · 그라데이션 · 무늬. 칸마다 이름'),
                           (2, '<b>칸 크기</b> — 1칸 · 넓게 · 크게(모서리를 끌어) · 끌어서 차례 · 두 번 = 크게 보기'),
                           (3, '<b>더한 것 · 팔레트 줄</b> — 색 칸의 색이 모여요. 누르면 #코드 복사'),
                           (4, '<b>‘＋ 칸’</b> — 그림 · 색 · 그라데이션(두세 색 · 방향) · 무늬'),
                           (5, '<b>무늬</b> — 줄무늬 · 물방울 · 체크 · 타탄 · 격자 · 물결 · 레이스 점(색은 바꿔요)'),
                           ('', S_('곁에서는 같은 무드보드가 작게 석 줄(그림 1). 이야기존 판 어디에 둬도 되고, 핀을 켜면 작품 내내 곁에.'))]}
        anno(page, nums, legend); page.wait_for_timeout(300)
        finish(page, '견본 그림 4 - 무드보드.png')

    if 5 in which:
        m, X, Y, A, k = frame('k2-cbA', '견본 · 복붙 메모 보드 — 곁에서(1화를 쓰는 중)', fade=True)
        cb = m['cb0']
        nums = [(1,) + left(X, Y, m['hov'], 14), (2, X(cb['x'] + cb['w']) + 16, Y(m['ins']['y'] + m['ins']['h'] / 2)), (3,) + right(X, Y, m['toast'], 16),
                (4,) + left(X, Y, m['fold'], 14), (5,) + left(X, Y, dict(m['ad'], x=cb['x']), 14)]
        legend = {**under(A), 'head': '메모 보드 — 붙여 쓸 글을 줄로(여러 개)',
                  'rows': [(1, '<b>한 줄</b> — 누르면 복사(곁말 ‘남주’ 같은 것은 빼고 글만). 두 번 = 고치기 · 끌어서 차례'),
                           (2, '<b>줄에 올리면 단추 둘</b> — 복사 · <b>넣기</b>(더한 것 — 원고를 쓰는 중이면 커서 자리에 바로, 복사 · 붙여넣기를 한 번에)'),
                           (3, '<b>복사함</b> — 그 줄에 ✓ + 알림'),
                           (4, '<b>여러 개</b> — 보드마다 이름(이름과 호칭 · 자주 쓰는 말 · 기호) · 접어 두기'),
                           (5, '<b>＋ 한 줄</b> — 또는 보드를 고르고 Ctrl+V = 줄로 쌓임(여러 줄 글은 줄마다)'),
                           ('', S_('작업대에서는 같은 보드가 카드로(그림 6).'))]}
        anno(page, nums, legend); page.wait_for_timeout(300)
        finish(page, '견본 그림 5 - 복붙 메모 보드.png')

    if 6 in which:
        m, X, Y, A, k = frame('k2-desk', '견본 · 작업대(1권 › 1화 구역) — 같은 위젯이 판에서는')
        nums = [(1,) + left(X, Y, dict(m['W0'], h=40), 15), (2,) + above(X, Y, m['W1'], 15), (3,) + above(X, Y, m['MB1'], 15), (4,) + above(X, Y, m['CB1'], 15), (5,) + right(X, Y, m['IT'], 16)]
        legend = {**under(A), 'head': '작업대 — 곁에 뜨는 위젯이 놓인 판(구역 = 화)',
                  'rows': [(1, '<b>원고 카드</b> — 화마다 한 장(상태 · 글자 수 · 첫 줄). ‘원고에서 쓰기’ 또는 두 번 누르면 원고로'),
                           (2, '<b>조각글</b> — 크림빛 메모. 1화 구역에 있으면 1화의 곁에 떠요'),
                           (3, '<b>무드보드</b> — 파란 핀 = 작품 내내(어느 화의 곁에도)'),
                           (4, '<b>메모 보드</b> — 핀을 끄면 이 화의 곁에만'),
                           (5, '<b>영감 카드 · 영상 · 그림 · 링크</b>는 판에 그대로 — 곁에는 셋만'),
                           ('', S_('위젯을 다른 화 구역으로 끌면 그 화의 곁으로 옮겨 가요.'))]}
        anno(page, nums, legend); page.wait_for_timeout(300)
        finish(page, '견본 그림 6 - 작업대.png')

    if 7 in which:
        m, X, Y, A, k = frame('k2-hb', '견본 · 화 보드 — 화마다 원고 카드 + 곁')
        g = m['gap']
        nums = [(1,) + left(X, Y, dict(m['c1'], h=40), 14), (2,) + left(X, Y, dict(m['p1'], h=34), 14), (3, X(g['x']) - 14, Y(g['y'] + g['h'] / 2)), (4,) + right(X, Y, m['pin'], 16), (5,) + left(X, Y, dict(m['mb3'], y=m['mb3']['y'] + 50, h=40), 15)]
        legend = {**under(A), 'head': '화 보드 — 화마다 진도와 곁의 메모(구성 보기)',
                  'rows': [(1, '<b>원고 카드</b> — 상태 · 글자 수 / 목표 · 첫 줄. ‘원고’를 누르면 그 화 원고로'),
                           (2, '<b>곁</b> — 그 화에 붙은 조각글 · 메모 보드 · 무드보드'),
                           (3, '<b>끌어 옮기기</b> — 조각글을 다른 화 칸에 놓으면 그 화의 곁으로(1화 → 2화)'),
                           (4, '<b>작품 내내</b> — 어느 화에나 뜨는 것은 맨 위 한 줄에'),
                           (5, '<b>화마다 무드보드</b>도 — 3화만의 ‘비 오는 정원’'),
                           ('', S_('합계 · 막대는 원고 본문만 세요(조각글은 안 셈).'))]}
        anno(page, nums, legend); page.wait_for_timeout(300)
        finish(page, '견본 그림 7 - 화 보드.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    which = {int(x) for x in sys.argv[2:]} or {1, 2, 3, 4, 5, 6, 7}
    with sync_playwright() as pw:
        (cap if sys.argv[1] == 'cap' else compose)(pw, which)
