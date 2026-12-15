# 영상함 그림 도구(dev/fig) — 2차 이야기존 물음 그림(작가 12/15 21:37 고른 셋: 영상 장면 → 영감 카드 · 조각글 + 글자 수 · 화 보드)
#   아직 없는 화면 — 진짜 앱(가짜 저장소 · 가짜 유튜브)을 띄워 스크랩존 판 위에 이야기존 모습을 얹어 찍는다(그림만).
#   그림 1 조각글 · 그림 2 영감 단추(보기 창) · 그림 3 영감 카드 · 그림 4 화 보드 가(세로 칸) · 그림 5 화 보드 나(가로 띠) · 그림 6 원고 이어보기
# 쓰는 법(cd dev/fig): python3 pic80.py cap → python3 pic80.py compose → /tmp/vbox-fig/out/이야기존 그림 1~6 - ….png
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from rep71 import page_for, put, finish, STYLE, d64, CAPCSS
from playwright.sync_api import sync_playwright

OUT = '/tmp/vbox-fig/out'; TMP = '/tmp/vbox-fig'
THUMBS = [('rofanCCCCC3', 'rofan'), ('craftAAAAA1', 'craft'), ('jazzBBBBBB2', 'jazz'), ('rainEEEEEE5', 'rain')]

# 조각글 탭 ‘쓰는 중’ — 진짜 글 위젯(본문 = 이 글) · 머리에 상태 칩 · 글자 수(공백 포함)를 얹음
PIECES = [
    ('PA', '가면 너머의 눈', 'edit', '샹들리에 불빛이 가면의 은박에 부서졌다.\n수백 명이 같은 얼굴을 숨기고 있었지만, 나는 단번에 그를 알아보았다. 저렇게 꼿꼿하게, 아무도 보지 않는 척 나만 보는 사람은 하나뿐이니까.\n“춤을 청해도 되겠습니까, 모르는 숙녀분.”\n“모르는 사이라면서 제 손목의 점은 어떻게 아세요?”\n가면 아래로 그가 웃었다. 처음 보는 웃음이었다.'),
    ('PB', '왈츠 세 걸음', 'draft', '하나, 그의 손이 허리에 닿았다.\n둘, 숨을 고르는 사이 음악이 바뀌었다.\n셋, 발을 밟았다. 일부러.\n“계약서에 춤 실력은 없었잖아요.”\n“지금 넣지.” 그가 귓가에 속삭였다. “평생 연습 상대가 되어 주는 조항으로.”'),
    ('PC', '발코니의 고백', 'draft', '“레온이 보고 있어요.”\n“알고 있소.”\n“그런데 왜 손을 안 놓으세요?”\n카일이 대답 대신 가면을 벗었다. 달빛이 그의 눈가를 쓸고 지나갔다.\n“이제 아무도 모르는 사이가 아니니까.”'),
]
ST = {'draft': '초안', 'edit': '다듬는 중', 'done': '완성'}
# 영감 카드(씨앗 탭) — 진짜 영상 위젯을 영감 카드 모습으로(머리 반짝 · ‘영감’ 칩 · 썸네일 왼쪽 아래 ▶ 시각)
SEEDS = [
    ('I1', 'rofanCCCCC3', '비 오는 날 재회 장면 모음', '로판 연구소', '24:10', '12:40', '우산이 한쪽으로만 기울어 있다 — 3화 정원 장면에'),
    ('I2', 'craftAAAAA1', '대사 없이 설레게 하는 연출', '드라마 연출 노트', '18:42', '3:05', '말보다 손끝이 먼저 — 4화 무도회'),
    ('I3', 'jazzBBBBBB2', '왈츠 첫 세 걸음 배우기', '댄스 클래스', '9:51', '0:48', '발을 밟는 장면 — 일부러 틀리게'),
]
# 화 보드(1권) — 화 = 구역. (제목, 상태, 글자 수, 첫머리)
HWA = [
    ('1화', '파혼과 제안', [('파혼 선언', 'done', 1820, '연회장의 음악이 멎었다. “세레나 블랑. 오늘부로 이 약혼을 없던 일로 하겠소.”'),
                          ('달빛 아래 제안', 'done', 1650, '테라스로 나오자 차가운 달빛이 어깨에 내려앉았다. “울지 않더군.”'),
                          ('계약서의 마지막 줄', 'edit', 1350, '조항은 열두 개였다. 침실은 따로. 사교계에는 함께. 1년 뒤 조용히 이혼.')]),
    ('2화', '대공저의 밤', [('첫날 밤의 규칙', 'edit', 1940, '대공저의 첫날 밤은 생각보다 조용했다. 문 너머에서 발소리가 멈췄다가, 다시 멀어졌다.'),
                         ('서재의 불빛', 'draft', 1210, '새벽 두 시, 서재에는 아직 불이 켜져 있었다. “잠이 안 오십니까.”')]),
    ('3화', '젖은 어깨', [('비 오는 정원', 'draft', 2380, '비가 쏟아지기 시작한 건 정원 한가운데서였다. 머리 위로 그림자가 졌다.'),
                        ('손끝이 먼저', 'draft', 1790, '그가 내 젖은 머리카락을 귀 뒤로 넘겼다. 말보다 손끝이 먼저였다.'),
                        ('가면무도회 초대장', 'draft', 1450, '은빛 봉투에는 황실의 문장이 찍혀 있었다. 레온의 이름도 명단에 있었다.')]),
    ('4화', '가면무도회', []),
]
GOAL = 5000
# 원고 이어보기(1화) — 조각글 둘의 본문
MS = [
    ('파혼 선언', 'done', 1820, ['연회장의 음악이 멎었다.', '“세레나 블랑. 오늘부로 이 약혼을 없던 일로 하겠소.”',
        '수백 개의 눈이 한꺼번에 나를 향했다. 샹들리에 불빛 아래서 레온의 금발이 유난히 반짝였다. 그 옆에 선 분홍 드레스의 영애가 고개를 숙였지만, 입꼬리까지 숨기지는 못했다.',
        '나는 들고 있던 잔을 천천히 내려놓았다. 손이 떨리지 않아서 다행이었다.', '“그러시죠.”',
        '너무 쉽게 대답했나. 레온의 얼굴이 굳었다. 울며 매달릴 줄 알았겠지. 지난 삼 년 동안 내가 그래 왔으니까.',
        '“…그게 다요?”', '“더 할 말이 있으세요? 아, 선물로 드린 말은 돌려받을게요. 제 돈으로 산 거라서.”',
        '누군가 웃음을 참지 못하고 기침했다. 나는 드레스 자락을 쥐고 돌아섰다. 테라스로 향하는 문이 유난히 멀게 느껴졌다.']),
    ('달빛 아래 제안', 'done', 1650, ['테라스로 나오자 차가운 달빛이 어깨에 내려앉았다.', '“울지 않더군.”',
        '어둠 속에서 낮은 목소리가 들렸다. 난간에 기대 선 남자가 천천히 고개를 돌렸다. 은회색 눈동자. 북부의 대공, 카일 에버하르트였다.',
        '“엿들으셨어요?”', '“연회장 사람 전부가 들었소. 나는 그중 하나였을 뿐이고.”', '그가 몸을 일으켰다. 생각보다 키가 컸다.',
        '“1년이면 됩니다. 내 아내가 되어 주시오, 블랑 영애.”']),
]

SEED = r"""([PIECES, SEEDS]) => { const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone(), C = S.cats[P.cat], now = Date.now();
  tx(null, put => {
    put('cats', C.id, Object.assign({}, C, { name: '연재작' }));
    put('pages', P.id, Object.assign({}, P, { name: '달빛 계약 결혼', icon: 'heart' }));
    put('tabs', T.id, Object.assign({}, T, { name: '씨앗' })); put('zones', Z.id, Object.assign({}, Z, { name: '영상에서 온 것' }));
    put('tabs', 'TP', { page: P.id, name: '조각글', order: (T.order || 0) + 1024, createdAt: now }); put('zones', 'ZP', { tab: 'TP', name: '쓰는 중 — 4화', order: 1024, createdAt: now });
    put('tabs', 'TB', { page: P.id, name: '1권', order: (T.order || 0) + 2048, createdAt: now });
    ['1화', '2화', '3화', '4화'].forEach((n, i) => put('zones', 'H' + (i + 1), { tab: 'TB', name: n, order: 1024 * (i + 1), createdAt: now }));
    put('pages', 'P2', { cat: C.id, space: 'scrap', name: '북부의 겨울', icon: 'book', order: (P.order || 0) + 1024, createdAt: now });
    put('tabs', 'T21', { page: 'P2', name: '씨앗', order: 1024, createdAt: now }); put('zones', 'Z21', { tab: 'T21', name: '기본', order: 1024, createdAt: now });
    put('cats', 'C2', { name: '구상 중', space: 'scrap', order: (C.order || 0) + 1024, createdAt: now });
    put('pages', 'P3', { cat: 'C2', space: 'scrap', name: '악녀의 정원', icon: 'seeds', order: 1024, createdAt: now });
    put('tabs', 'T31', { page: 'P3', name: '씨앗', order: 1024, createdAt: now }); put('zones', 'Z31', { tab: 'T31', name: '기본', order: 1024, createdAt: now });
    PIECES.forEach((p, i) => put('items', p[0], { kind: 'text', zone: 'ZP', x: 24 + i * 300, y: 40, w: 280, h: 300, z: i + 1, hidden: false, name: p[1], body: p[3], createdAt: now - i * 60e3 }));
    SEEDS.forEach((s, i) => put('items', s[0], { kind: 'video', zone: Z.id, x: 24 + i * 300, y: 40, w: 280, h: 262, z: i + 1, hidden: false, vid: s[1], kind2: 'video', url: 'https://www.youtube.com/watch?v=' + s[1], title: s[2], channel: s[3], dur: s[4], memo: s[6], createdAt: now - i * 60e3 }));
  }, { quiet: true, raw: true });
  UI.pv = false; UI.view = 'tab'; UI.box = false; saveUI(); Undo.stack.length = 0; Undo.redo.length = 0; App.render(); return { P: P.id, T: T.id, Z: Z.id }; }"""

# 위 띠 탭에 ‘이야기존’ · 주소 줄 첫 칸 — 앱이 다시 그려도 늘 얹히게(지켜보기)
STORY = r"""(on) => { const fix = () => { const sc = document.querySelector('#tabsx .tscr'); if (!sc) return;
    let st = sc.querySelector('[data-t="story"]');
    if (!st) { st = document.createElement('button'); st.type = 'button'; st.className = 'ttab'; st.dataset.t = 'story'; st.innerHTML = Icons.svg('book', 'ic') + '<span class="t"><b>이야기존</b></span>'; const g = sc.querySelector('[data-t="guide"]'); if (g) g.before(st); else sc.appendChild(st); }
    if (on) { sc.querySelectorAll('.ttab').forEach(b => b.classList.toggle('on', b === st)); const h = document.querySelector('#psegs [data-home]'); if (h && h.textContent !== '이야기존') h.textContent = '이야기존'; } };
  fix(); if (window.__mkObs) window.__mkObs.disconnect(); window.__mkObs = new MutationObserver(() => fix());
  ['#tabsx', '#psegs'].forEach(s => { const e = document.querySelector(s); if (e) window.__mkObs.observe(e, { childList: true, subtree: true, characterData: true }); }); }"""

MOCK = r"""
#toast{transition:none!important}.vb-tip{display:none!important}
.mk-st{flex:none;display:inline-flex;align-items:center;gap:5px;height:21px;padding:0 8px 0 7px;border-radius:999px;font:600 11px/1 var(--font-body);white-space:nowrap;border:1px solid transparent}
.mk-st::before{content:'';width:7px;height:7px;border-radius:50%;background:currentColor}
.mk-st.draft{color:var(--ink-3);background:var(--paper-3,#EEEAE2);border-color:var(--line)}
.mk-st.edit{color:#9A6410;background:color-mix(in srgb,var(--n-yellow) 18%,var(--paper));border-color:color-mix(in srgb,var(--n-yellow) 45%,var(--line))}
.mk-st.done{color:#2F6B4A;background:color-mix(in srgb,var(--n-green) 16%,var(--paper));border-color:color-mix(in srgb,var(--n-green) 42%,var(--line))}
.mk-dot{flex:none;width:10px;height:10px;border-radius:50%;margin:0 2px 0 3px}.mk-dot.draft{background:var(--ink-3)}.mk-dot.edit{background:var(--n-yellow)}.mk-dot.done{background:var(--n-green)}
.mk-cnt{flex:none;margin-left:6px;font:600 12px/1 var(--font-body);color:var(--ink-2);font-variant-numeric:tabular-nums;white-space:nowrap}
.mk-cnt small{font-weight:500;color:var(--ink-3);font-size:10.5px;margin-left:1px}
.mk-pf{flex:none;display:flex;align-items:center;gap:8px;height:38px;padding:0 12px 0 10px;border-top:1px solid var(--line);background:color-mix(in srgb,var(--sheet,#fff) 60%,var(--desk,#F3F1EC))}
.mk-pf .mk-cnt{margin-left:auto;font-size:13px}.mk-pf .mk-cnt small{font-size:11px}
.mk-pf .g{font:500 11px/1 var(--font-body);color:var(--ink-3)}
.wbw.mk-seed .wbw-ic svg{color:#B0812A}
.mk-tchip{position:absolute;left:8px;bottom:8px;display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px 0 7px;border-radius:7px;background:rgba(20,18,16,.78);color:#fff;font:700 12.5px/1 var(--font-body);font-variant-numeric:tabular-nums}
.mk-tchip svg{width:12px;height:12px}
.mk-ichip{flex:none;margin-left:6px;padding:0 8px;border-radius:999px;background:color-mix(in srgb,#C99A3A 18%,var(--paper));color:#8A6418;font:600 11px/20px var(--font-body);border:1px solid color-mix(in srgb,#C99A3A 40%,var(--line))}
/* 보기 창 — 영감 단추 · 멈춘 영상 칸 */
#vw .mk-insp{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px 0 10px;border-radius:999px;border:1.5px solid color-mix(in srgb,#C99A3A 55%,var(--line));background:color-mix(in srgb,#C99A3A 14%,var(--paper));color:#8A6418;font:700 13px/1 var(--font-body);white-space:nowrap}
#vw .mk-insp svg{width:16px;height:16px}
#vw .mk-insp em{font-style:normal;font-weight:600;font-size:11.5px;color:#8A6418;opacity:.8}
#vw .vw-now b{font-size:0!important}#vw .vw-now b::after{content:'12:40';font-size:13.5px}
#vw .vw-pl.mk-paused{position:relative;background:#141210}
#vw .vw-pl.mk-paused > *{visibility:hidden}
#vw .vw-pl.mk-paused > .mk-ytf{visibility:visible;position:absolute;inset:0}
.mk-ytf img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mk-ytf .bar{position:absolute;left:12px;right:12px;bottom:34px;height:4px;border-radius:2px;background:rgba(255,255,255,.35)}
.mk-ytf .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:#E5322D}
.mk-ytf .bar b{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#E5322D}
.mk-ytf .tm{position:absolute;left:14px;bottom:9px;color:#fff;font:600 12.5px/1 var(--font-body);text-shadow:0 1px 3px rgba(0,0,0,.6)}
.mk-ytf .pp{position:absolute;left:50%;top:44%;width:58px;height:40px;margin:-20px 0 0 -29px;border-radius:12px;background:rgba(20,18,16,.72)}
.mk-ytf .pp::before,.mk-ytf .pp::after{content:'';position:absolute;top:12px;width:5px;height:16px;border-radius:1px;background:#fff}
.mk-ytf .pp::before{left:22px}.mk-ytf .pp::after{left:31px}
"""

# 화 보드 · 원고 — 판 자리에 얹는 모습(진짜 띠는 숨김)
HB = r"""
#st-inner .secband{display:none!important}
.mk-hb{position:relative;padding:14px 20px 28px 22px}
.mk-hbh{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 14px;font:500 12.5px/1.4 var(--font-body);color:var(--ink-3)}
.mk-hbh .k{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:8px;background:color-mix(in srgb,var(--acc-a) 10%,var(--paper));color:var(--acc-a);font:700 12.5px/1 var(--font-body);border:1px solid color-mix(in srgb,var(--acc-a) 30%,var(--line))}
.mk-hbh .k svg{width:15px;height:15px}
.mk-hbh .sum b{color:var(--ink);font-weight:700;font-variant-numeric:tabular-nums}
.mk-hbh .goal{margin-left:auto;display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:8px;border:1px dashed var(--line-2);color:var(--ink-2);background:var(--paper)}
.mk-hbh .goal b{font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums}
.mk-hbh .goal svg{width:13px;height:13px;color:var(--ink-3)}
.mk-cols{display:flex;gap:14px;align-items:flex-start}
.mk-col{flex:none;width:232px;border-radius:14px;background:color-mix(in srgb,var(--ink) 4%,transparent);padding:0 8px 10px;box-sizing:border-box}
.mk-ch{padding:10px 4px 10px}
.mk-ch .t{display:flex;align-items:center;gap:7px}
.mk-ch .t b{font:700 15px/1.2 var(--font-gm);color:var(--ink)}
.mk-ch .t span{font:500 12px/1.2 var(--font-body);color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.mk-ch .t .ms{margin-left:auto;flex:none;display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:7px;border:1px solid var(--line-2);background:var(--paper);color:var(--ink-2);font:600 11.5px/1 var(--font-body)}
.mk-ch .t .ms svg{width:13px;height:13px}
.mk-ch .n{margin:7px 0 5px;font:500 12px/1 var(--font-body);color:var(--ink-3);font-variant-numeric:tabular-nums}
.mk-ch .n b{font:700 14px/1 var(--font-body);color:var(--ink)}
.mk-ch .n.over b{color:#B4581A}.mk-ch .n.near b{color:#2F6B4A}
.mk-bar{position:relative;height:7px;border-radius:4px;background:color-mix(in srgb,var(--ink) 9%,transparent)}
.mk-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:color-mix(in srgb,var(--ink) 32%,transparent)}
.mk-bar i.near{background:var(--n-green)}
.mk-bar i.over{background:linear-gradient(90deg,var(--n-green) 0 var(--cut),#D9822B var(--cut) 100%)}
.mk-bar em{position:absolute;top:-4px;bottom:-4px;width:2px;margin-left:-1px;background:var(--ink);border-radius:1px}
.mk-pc{position:relative;margin:0 0 8px;padding:9px 10px 10px;border-radius:11px;background:var(--paper);border:1px solid var(--line);box-shadow:0 1px 2px rgba(0,0,0,.05)}
.mk-pc .h{display:flex;align-items:center;gap:6px;margin:0 0 6px}
.mk-pc .h b{font:600 13px/1.3 var(--font-body);color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}
.mk-pc .h .c{flex:none;font:600 11.5px/1 var(--font-body);color:var(--ink-2);font-variant-numeric:tabular-nums}
.mk-pc p{margin:0;font:400 12px/1.6 var(--font-body);color:var(--ink-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.mk-pc .mk-st{height:19px;font-size:10.5px;padding:0 7px 0 6px}
.mk-pc.lift{transform:rotate(-2.2deg);box-shadow:0 14px 30px rgba(0,0,0,.18),0 2px 6px rgba(0,0,0,.08);border-color:var(--acc-a);z-index:5}
.mk-gap{height:4px;margin:2px 4px 10px;border-radius:2px;background:var(--acc-a)}
.mk-ghost{margin:0 0 8px;height:74px;border-radius:11px;border:1.5px dashed var(--line-2);background:transparent}
.mk-add{display:flex;align-items:center;justify-content:center;gap:5px;height:32px;border-radius:9px;border:1px dashed var(--line-2);color:var(--ink-3);font:500 12px/1 var(--font-body)}
.mk-add svg{width:14px;height:14px}
.mk-sd{margin:0 0 8px;border-radius:11px;background:var(--paper);border:1px dashed color-mix(in srgb,#C99A3A 55%,var(--line));padding:8px;display:flex;gap:9px;align-items:center}
.mk-sd .th{position:relative;flex:none;width:76px;height:44px;border-radius:7px;overflow:hidden}
.mk-sd .th img{width:100%;height:100%;object-fit:cover}
.mk-sd .th span{position:absolute;left:3px;bottom:3px;padding:2px 5px;border-radius:4px;background:rgba(20,18,16,.78);color:#fff;font:700 10px/1 var(--font-body)}
.mk-sd .tx{min-width:0;font:500 11.5px/1.45 var(--font-body);color:var(--ink-2)}
.mk-sd .tx b{display:block;font:600 11px/1.3 var(--font-body);color:#8A6418;margin-bottom:2px}
.mk-sd .tx em{font-style:normal;color:var(--ink-3);font-size:10.5px}
/* 나 — 가로 띠 */
.mk-bands{display:flex;flex-direction:column;gap:16px}
.mk-band{position:relative;border-radius:14px;border:1px solid var(--line);background:color-mix(in srgb,var(--paper) 55%,transparent);padding:44px 16px 14px}
.mk-band .lb{position:absolute;left:14px;top:0;display:flex;align-items:center;gap:10px;height:34px}
.mk-band .lb b{font:700 15px/1 var(--font-gm);color:var(--ink)}
.mk-band .lb span.s{font:500 12px/1 var(--font-body);color:var(--ink-3)}
.mk-band .lb .n{font:500 12px/1 var(--font-body);color:var(--ink-3);font-variant-numeric:tabular-nums}
.mk-band .lb .n b{font-size:13.5px}
.mk-band .lb .mk-bar{width:150px}
.mk-band .lb .ms{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:7px;border:1px solid var(--line-2);background:var(--paper);color:var(--ink-2);font:600 11.5px/1 var(--font-body)}
.mk-band .lb .ms svg{width:13px;height:13px}
.mk-row{display:flex;align-items:stretch;gap:0}
.mk-row .mk-pc{width:206px;flex:none;margin:0}
.mk-row .ar{flex:none;width:26px;display:flex;align-items:center;justify-content:center;color:var(--ink-3);font:600 14px/1 var(--font-body)}
.mk-row .mk-add{width:120px;height:auto;margin-left:14px}
.mk-pc .no{position:absolute;left:-8px;top:-8px;width:19px;height:19px;border-radius:50%;background:var(--ink);color:var(--paper);font:700 10.5px/19px var(--font-body);text-align:center}
/* 원고 이어보기 */
.mk-ms{padding:0 0 40px}
.mk-msb{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:8px;padding:10px 20px 10px 22px;background:color-mix(in srgb,var(--desk,#F3F1EC) 92%,transparent);border-bottom:1px solid var(--line)}
.mk-msb .bk{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 10px 0 7px;border-radius:8px;border:1px solid var(--line-2);background:var(--paper);color:var(--ink-2);font:600 12px/1 var(--font-body)}
.mk-msb .bk svg{width:14px;height:14px}
.mk-msb .tt{font:700 14px/1 var(--font-gm);color:var(--ink);margin:0 6px 0 4px}
.mk-msb .hw{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 9px;border-radius:999px;border:1px solid var(--line);background:var(--paper);color:var(--ink-2);font:600 11.5px/1 var(--font-body);font-variant-numeric:tabular-nums}
.mk-msb .hw.on{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.mk-msb .hw small{font-weight:500;opacity:.75;font-size:10.5px}
.mk-msb .cp{margin-left:auto;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px 0 9px;border-radius:8px;border:1.5px dashed #C8372D;background:var(--paper);color:var(--ink);font:600 12px/1 var(--font-body)}
.mk-msb .cp svg{width:14px;height:14px}
.mk-paper{width:620px;margin:18px auto 0;padding:28px 46px 40px;background:var(--paper);border:1px solid var(--line);border-radius:6px;box-shadow:0 1px 3px rgba(0,0,0,.06);font-family:'Noto Serif KR','Noto Serif CJK KR',serif;color:#2A2724}
.mk-paper h2{margin:0 0 4px;font:700 22px/1.3 'Noto Serif KR','Noto Serif CJK KR',serif;color:#1F1D1A}
.mk-paper .meta{margin:0 0 22px;font:500 12px/1.4 var(--font-body);color:var(--ink-3)}
.mk-paper p{margin:0 0 9px;font-size:14.5px;line-height:1.85;letter-spacing:-.1px;word-break:keep-all}
.mk-div{position:relative;display:flex;align-items:center;gap:10px;margin:20px -18px 16px;font:500 11.5px/1 var(--font-body);color:var(--ink-3)}
.mk-div::before,.mk-div::after{content:'';flex:1;border-top:1px dashed var(--line-2)}
.mk-div .mk-st{height:18px;font-size:10.5px}
.mk-div b{font-weight:600;color:var(--ink-2)}
"""

def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
def n(v): return f'{v:,}'
def bar_html(total):
    k = total / GOAL; w = min(k, 1.25) / 1.25 * 100; cut = (1 / k * 100) if k > 1 else 100
    cls = 'over' if k > 1.1 else 'near' if k >= 0.9 else ''
    return f'<div class="mk-bar"><i class="{cls}" style="width:{w:.1f}%;--cut:{cut:.1f}%"></i><em style="left:80%"></em></div>', cls

def piece_card(t, st, c, p, extra='', no=None):
    return f'<div class="mk-pc{extra}">{f"<span class=no>{no}</span>" if no else ""}<div class="h"><span class="mk-st {st}">{ST[st]}</span><b>{esc(t)}</b><span class="c">{n(c)}자</span></div><p>{esc(p)}</p></div>'

def cap(pw):
    M = {}
    b, ctx, page, errs, srv = launch(pw, width=1060, height=720, scale=2)
    thumbs = {k: make_thumb(k, PALETTES[p]) for k, p in THUMBS}
    install(ctx, thumbs)
    page.goto(URL); page.wait_for_timeout(1800)
    W = page.evaluate; R = lambda s: rect(page, s)
    W(STYLE, ['mk-80', MOCK])

    def grab(name, x0, y0, x1, y1, extra):
        clip = {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}
        shot(page, f'{TMP}/{name}.png', clip)
        rel = lambda r: None if not r else {'x': r['x'] - x0, 'y': r['y'] - y0, 'w': r['w'], 'h': r['h']}
        M[name] = {'w': clip['width'], 'h': clip['height'], **{k: ([rel(x) | {'t': x.get('t', '')} for x in v] if isinstance(v, list) else rel(v)) for k, v in extra.items()}}

    # ---------- 그림 2 먼저 — 영상함에서 보기 창(영감 단추) ----------
    Z0 = W("Canvas.curZone().id")
    W(f"""tx(null, put => {{ const P = Canvas.curPage(), T = Canvas.curTab(P), Z = Canvas.curZone();
        put('pages', P.id, Object.assign({{}}, P, {{ name: '연출 공부' }})); put('tabs', T.id, Object.assign({{}}, T, {{ name: '비 오는 장면' }})); put('zones', Z.id, Object.assign({{}}, Z, {{ name: '재회' }}));
        put('items', 'wv', {{ kind: 'video', zone: Z.id, x: 24, y: 40, w: 300, h: 268, z: 1, hidden: false, vid: 'rofanCCCCC3', kind2: 'video', url: 'https://www.youtube.com/watch?v=rofanCCCCC3', title: '비 오는 날 재회 장면 모음', channel: '로판 연구소', dur: '24:10', memo: '', createdAt: Date.now() }}); }}, {{ quiet: true, raw: true }}); Undo.stack.length = 0; App.render();""")
    page.wait_for_timeout(500)
    W(STORY, False)
    W("Watch.open('wv')"); page.wait_for_timeout(1600)
    th = d64(thumbs['rofanCCCCC3'])
    W("""(th) => { const pl = document.querySelector('#vw .vw-pl'); pl.classList.add('mk-paused');
        const f = document.createElement('div'); f.className = 'mk-ytf'; f.innerHTML = `<img src="${th}" alt=""><span class="pp"></span><div class="bar"><i style="width:52.4%"></i><b style="left:52.4%"></b></div><span class="tm">12:40 / 24:10</span>`; pl.appendChild(f);
        const now = document.querySelector('#vw .vw-now'); now.querySelector('b').textContent = '12:40';
        const ins = document.createElement('button'); ins.type = 'button'; ins.className = 'mk-insp'; ins.innerHTML = Icons.svg('three', 'ic') + '<span>영감</span>'; now.after(ins);
        const sm = document.querySelector('#vw .vw-tools small'); if (sm) sm.textContent = '이 장면을 이야기존에'; }""", th)
    page.wait_for_timeout(300)
    W("""() => U.toast('영감 카드를 ‘달빛 계약 결혼 › 씨앗’에 놓았어요 · ▶ 12:40', 600000, [{ label: '가서 보기', fn: () => {} }, { label: '되돌리기', fn: () => {} }])""")
    page.wait_for_timeout(500); page.mouse.move(5, 715)
    vw = R('#vw')
    acts = W("[...document.querySelectorAll('#toast.on .tact')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent, x: r.x, y: r.y, w: r.width, h: r.height }; })")
    grab('p80-watch', 0, 0, 1060, 720, {'vw': vw, 'now': R('#vw .vw-now'), 'insp': R('#vw .mk-insp'), 'tm': R('#vw .mk-ytf .tm'), 'toast': R('#toast'), 'msg': R('#toast > span'), 'acts': acts, 'stab': R('#tabsx [data-t="story"]')})
    W("Watch.close()"); W("document.getElementById('toast').classList.remove('on')"); page.wait_for_timeout(600)

    # ---------- 이야기존 씨앗 · 조각글 ----------
    W("App.setSpace('scrap')"); page.wait_for_timeout(900)
    ids = W(SEED, [PIECES, SEEDS]); page.wait_for_timeout(900)
    W(STORY, True); page.wait_for_timeout(200)

    # 그림 3 — 영감 카드(씨앗 탭)
    W("""(SEEDS) => { SEEDS.forEach(s => { const e = document.querySelector(`.wbw[data-wb="${s[0]}"]`); if (!e) return; e.classList.add('mk-seed');
        e.querySelector('.wbw-ic').innerHTML = Icons.svg('three', 'ic');
        const t = e.querySelector('.wbw-t'); if (!e.querySelector('.mk-ichip')) t.insertAdjacentHTML('afterend', '<span class="mk-ichip">영감</span>');
        const th = e.querySelector('.vb-th'); if (th && !th.querySelector('.mk-tchip')) th.insertAdjacentHTML('beforeend', `<span class="mk-tchip">▶ ${s[5]}</span>`); }); }""", SEEDS)
    page.wait_for_timeout(400); W("Canvas.select(null)"); page.mouse.move(5, 715); page.wait_for_timeout(300)
    cards = W("[...document.querySelectorAll('.wbw.mk-seed')].map(e => { const r = e.getBoundingClientRect(); return { t: e.dataset.wb, x: r.x, y: r.y, w: r.width, h: r.height }; })")
    grab('p80-seed', 0, 0, 1060, 530, {'cards': cards, 'chip': R('.wbw[data-wb="I1"] .mk-tchip'), 'ich': R('.wbw[data-wb="I1"] .mk-ichip'), 'memo': R('.wbw[data-wb="I1"] .vb-memo'), 'stab': R('#tabsx [data-t="story"]'), 'tab': R('#st-inner .wbnav.wbn-a [data-tab].on')})

    # 그림 1 — 조각글 탭
    W("Canvas.goTo ? 0 : 0"); W("(() => { UI.tab = 'TP'; saveUI(); App.render(); })()"); page.wait_for_timeout(1500)
    W("""([PIECES, ST]) => { PIECES.forEach(p => { const e = document.querySelector(`.wbw[data-wb="${p[0]}"]`); if (!e) return; e.classList.add('mk-piece');
        e.querySelector('.wbw-ic').innerHTML = Icons.svg('pen', 'ic');
        const n = p[3].replace(/\\n/g, '').length;
        if (!e.querySelector('.mk-pf')) e.querySelector('.wbw-b').insertAdjacentHTML('afterend', `<div class="mk-pf"><span class="mk-st ${p[2]}">${ST[p[2]]}</span><span class="mk-cnt">${n.toLocaleString('ko-KR')}<small>자</small></span><span class="g">공백 포함</span></div>`); }); }""", [PIECES, ST])
    page.wait_for_timeout(500); W("Canvas.select(null)")
    c2 = R('.wbw[data-wb="PB"] .mk-st')
    W("""([x, y]) => { U.menu([{ header: '상태' }, { id: 'draft', label: '초안', ihtml: '<span class="mk-dot draft"></span>', on: true }, { id: 'edit', label: '다듬는 중', ihtml: '<span class="mk-dot edit"></span>' }, { id: 'done', label: '완성', ihtml: '<span class="mk-dot done"></span>' }], x, y); }""", [c2['x'], c2['y'] + c2['h'] + 6])
    page.wait_for_timeout(500); page.mouse.move(5, 715); page.wait_for_timeout(200)
    pcs = W("[...document.querySelectorAll('.wbw.mk-piece')].map(e => { const r = e.getBoundingClientRect(); return { t: e.dataset.wb, x: r.x, y: r.y, w: r.width, h: r.height }; })")
    grab('p80-piece', 0, 0, 1060, 720, {'cards': pcs, 'st': R('.wbw[data-wb="PA"] .mk-st'), 'cnt': R('.wbw[data-wb="PA"] .mk-cnt'), 'menu': R('.menu'), 'stB': c2, 'stab': R('#tabsx [data-t="story"]'), 'body': R('.wbw[data-wb="PA"] .wbw-b'),
                                 'cntC': R('.wbw[data-wb="PC"] .mk-pf .g'), 'stC': R('.wbw[data-wb="PC"] .mk-st'), 'headA': R('.wbw[data-wb="PA"] .wbw-h')})
    W("U.closeMenu && U.closeMenu()"); page.keyboard.press('Escape'); page.wait_for_timeout(300)

    # ---------- 화 보드(1권 탭) ----------
    W("(() => { UI.tab = 'TB'; saveUI(); App.render(); })()"); page.wait_for_timeout(1200)
    W(STYLE, ['mk-hb', HB]); page.set_viewport_size({'width': 1140, 'height': 760}); page.wait_for_timeout(700)
    W("(() => { const b = document.querySelector('.wbnav.wbn-a [data-tab=\"TB\"] .n'); if (b) b.textContent = '9'; const h = [...document.querySelectorAll('#st-inner .carhead *')].find(x => !x.children.length && /위젯 0/.test(x.textContent)); if (h) h.textContent = h.textContent.replace('위젯 0', '위젯 9'); })()")
    ic = {k: W(f"Icons.svg('{k}', 'ic')") for k in ('book', 'pen', 'plus')}
    ic['plus'] = W("Icons.ui('plus', 'ic')"); ic['edit'] = W("Icons.ui('edit', 'ic')"); ic['copy'] = W("Icons.ui('copy', 'ic')"); ic['back'] = W("Icons.ui('back', 'ic')")
    tot = sum(c for _, _, ps in HWA for _, _, c, _ in ps); npc = sum(len(ps) for _, _, ps in HWA)
    head = f'''<div class="mk-hbh"><span class="k">{ic['book']}화 보드</span><span class="sum">화 {len(HWA)} · 조각글 {npc} · 합계 <b>{n(tot)}</b>자</span><span class="goal">목표 선 — 화마다 <b>{n(GOAL)}자</b> (공백 포함){ic['edit']}</span></div>'''
    sth = thumbs['rofanCCCCC3']
    # 가 — 세로 칸
    cols = []
    for i, (hn, sub, ps) in enumerate(HWA):
        total = sum(c for _, _, c, _ in ps); bh, cls = bar_html(total)
        cards = []
        for j, (t, st, c, p) in enumerate(ps):
            if hn == '2화' and j == 1: cards.append('<div class="mk-gap" id="mk-gap"></div>')
            if hn == '3화' and t == '손끝이 먼저': cards.append('<div class="mk-ghost" id="mk-ghost"></div>'); continue
            cards.append(piece_card(t, st, c, p))
        if hn == '4화': cards.append(f'<div class="mk-sd" id="mk-sd"><div class="th"><img src="{d64(sth)}"><span>▶ 12:40</span></div><div class="tx"><b>영감 · 세지 않음</b>우산이 한쪽으로만 기울어 있다<br><em>비 오는 날 재회 장면 모음</em></div></div>')
        cols.append(f'''<section class="mk-col" data-h="{hn}"><div class="mk-ch"><div class="t"><b>{hn}</b><span>{esc(sub)}</span><span class="ms">{ic['book']}원고</span></div><div class="n {cls}"><b>{n(total)}</b> / {n(GOAL)}자</div>{bh}</div>{''.join(cards)}<div class="mk-add">{ic['plus']}조각글</div></section>''')
    lift = piece_card('손끝이 먼저', 'draft', 1790, '그가 내 젖은 머리카락을 귀 뒤로 넘겼다. 말보다 손끝이 먼저였다.', ' lift')
    W("""(h) => { const cb = document.querySelector('#st-inner > .carband'); cb.querySelectorAll('.mk-hb,.mk-ms').forEach(x => x.remove()); const nav = cb.querySelector(':scope > .wbnav.wbn-a'); nav.insertAdjacentHTML('afterend', h); }""",
      f'<div class="mk-hb" id="mk-hba">{head}<div class="mk-cols">{"".join(cols)}</div><div id="mk-lift" style="position:absolute;width:216px">{lift}</div></div>')
    page.wait_for_timeout(300)
    g = R('#mk-gap'); c2r = R('.mk-col[data-h="2화"]')
    W("""([x, y]) => { const L = document.getElementById('mk-lift'), H = document.getElementById('mk-hba').getBoundingClientRect(); L.style.left = (x - H.x) + 'px'; L.style.top = (y - H.y) + 'px'; }""", [c2r['x'] + 150, g['y'] + 12])
    page.wait_for_timeout(300); W("Canvas.select(null)"); page.mouse.move(5, 755); page.wait_for_timeout(200)
    colr = W("[...document.querySelectorAll('.mk-col')].map(e => { const r = e.getBoundingClientRect(), h = e.querySelector('.mk-ch').getBoundingClientRect(); return { t: e.dataset.h, x: r.x, y: r.y, w: r.width, h: r.height, hb: h.bottom }; })")
    grab('p80-hba', 0, 0, 1140, 760, {'cols': colr, 'tab': R('#st-inner .wbnav.wbn-a [data-tab].on'), 'goal': R('.mk-hbh .goal'), 'ms': R('.mk-col[data-h="1화"] .ms'), 'bar1': R('.mk-col[data-h="1화"] .mk-bar'), 'bar3': R('.mk-col[data-h="3화"] .mk-bar'), 'n3': R('.mk-col[data-h="3화"] .n'),
                               'lift': R('#mk-lift .mk-pc'), 'gap': R('#mk-gap'), 'ghost': R('#mk-ghost'), 'sd': R('#mk-sd'), 'add': R('.mk-col[data-h="1화"] .mk-add'), 'st': R('.mk-col[data-h="1화"] .mk-pc .mk-st'), 'cnt': R('.mk-col[data-h="1화"] .mk-pc .c'), 'stab': R('#tabsx [data-t="story"]')})

    # 나 — 가로 띠
    bands = []
    for hn, sub, ps in HWA[:3]:
        total = sum(c for _, _, c, _ in ps); bh, cls = bar_html(total)
        row = []
        for j, (t, st, c, p) in enumerate(ps):
            if j: row.append('<span class="ar">→</span>')
            row.append(piece_card(t, st, c, p, no=j + 1))
        row.append(f'<div class="mk-add">{ic["plus"]}조각글</div>')
        bands.append(f'''<div class="mk-band" data-h="{hn}"><div class="lb"><b>{hn}</b><span class="s">{esc(sub)}</span>{bh}<span class="n {cls}"><b>{n(total)}</b> / {n(GOAL)}자</span><span class="ms">{ic['book']}원고</span></div><div class="mk-row">{''.join(row)}</div></div>''')
    W("""(h) => { const cb = document.querySelector('#st-inner > .carband'); cb.querySelectorAll('.mk-hb,.mk-ms').forEach(x => x.remove()); cb.querySelector(':scope > .wbnav.wbn-a').insertAdjacentHTML('afterend', h); }""",
      f'<div class="mk-hb" id="mk-hbb">{head}<div class="mk-bands">{"".join(bands)}</div></div>')
    page.wait_for_timeout(400); page.mouse.move(5, 755)
    bnd = W("[...document.querySelectorAll('.mk-band')].map(e => { const r = e.getBoundingClientRect(); return { t: e.dataset.h, x: r.x, y: r.y, w: r.width, h: r.height }; })")
    grab('p80-hbb', 0, 0, 1140, 760, {'bands': bnd, 'lab1': R('.mk-band[data-h="1화"] .lb'), 'bar1': R('.mk-band[data-h="1화"] .lb .mk-bar'), 'no': R('.mk-band[data-h="1화"] .mk-pc .no'), 'ar': R('.mk-band[data-h="1화"] .ar'), 'ms': R('.mk-band[data-h="1화"] .ms'), 'n3': R('.mk-band[data-h="3화"] .lb .n')})

    # ---------- 원고 이어보기 ----------
    chips = ''.join(f'<span class="hw{" on" if i == 0 else ""}">{hn} <small>{n(sum(c for _, _, c, _ in ps))}</small></span>' for i, (hn, _, ps) in enumerate(HWA))
    body = []
    for k, (t, st, c, paras) in enumerate(MS):
        if k: body.append(f'<div class="mk-div" id="mk-div{k}"><span class="mk-st {st}">{ST[st]}</span><b>{esc(t)}</b><span>{n(c)}자</span></div>')
        keep = [0, 1, 2, 3, 4, 8] if k == 0 else [0, 1, 2, 3]
        body += [f'<p{" id=mk-p0" if (k == 0 and i == 0) else ""}>{esc(x)}</p>' for i, x in enumerate(paras) if i in keep]
    h1 = HWA[0]; t1 = sum(c for _, _, c, _ in h1[2])
    ms = f'''<div class="mk-ms" id="mk-ms"><div class="mk-msb"><span class="bk">{ic['back']}화 보드로</span><span class="tt">1권 원고</span>{chips}<span class="cp" id="mk-cp">{ic['copy']}원고 복사</span></div>
      <div class="mk-paper"><h2>1화 · 파혼과 제안</h2><div class="meta">{n(t1)} / {n(GOAL)}자(공백 포함) · 조각글 {len(h1[2])}</div>{''.join(body)}</div></div>'''
    W("""(h) => { const cb = document.querySelector('#st-inner > .carband'); cb.querySelectorAll('.mk-hb,.mk-ms').forEach(x => x.remove()); cb.querySelector(':scope > .wbnav.wbn-a').insertAdjacentHTML('afterend', h); }""", ms)
    page.wait_for_timeout(500); page.mouse.move(5, 755)
    grab('p80-ms', 0, 0, 1140, 760, {'bk': R('#mk-ms .bk'), 'chip1': R('#mk-ms .hw.on'), 'chips': R('#mk-ms .hw:last-of-type'), 'cp': R('#mk-cp'), 'h2': R('.mk-paper h2'), 'meta': R('.mk-paper .meta'), 'div': R('#mk-div1'), 'p0': R('#mk-p0'), 'paper': R('.mk-paper')})

    M['errs'] = errs[:4]; M['ver'] = W("document.getElementById('ver').textContent")
    b.close(); srv.shutdown(); srv.server_close()
    json.dump(M, open(f'{TMP}/pic80.json', 'w'), ensure_ascii=False, indent=1)
    print('cap', M['ver'], M['errs'], {k: (round(v['w']), round(v['h'])) for k, v in M.items() if isinstance(v, dict)})

def compose(pw):
    M = json.load(open(f'{TMP}/pic80.json'))
    b, page, errs, srv = page_for(pw)
    R = lambda s: rect(page, s)
    os.makedirs(OUT, exist_ok=True)
    P = 18; L = 22; WI = 800 - (P + L) - (P + 6)

    def frame(key, cap_, wi=WI):
        m = M[key]
        put(page, f"""<div id="mk-comp" style="position:fixed;left:0;top:0;z-index:9000;background:#F6F4EF;padding:{P}px {P + 6}px {P}px {P + L}px;width:800px;box-sizing:border-box">
          <div style="{CAPCSS};margin:0 0 6px">{cap_}</div><img id="mk-a" src="{d64(f'{TMP}/{key}.png')}" style="display:block;width:{wi}px;border:1px solid #DDD8CE;border-radius:10px"></div>""")
        A = R('#mk-a'); k = wi / m['w']
        return m, (lambda v: A['x'] + 1 + v * k), (lambda v: A['y'] + 1 + v * k), A, k
    above = lambda X, Y, r: (X(r['x'] + r['w'] / 2), Y(r['y']) - 16)
    left = lambda X, Y, r: (X(r['x']) - 16, Y(r['y'] + r['h'] / 2))
    right = lambda X, Y, r: (X(r['x'] + r['w']) + 16, Y(r['y'] + r['h'] / 2))
    below = lambda X, Y, r: (X(r['x'] + r['w'] / 2), Y(r['y'] + r['h']) + 16)
    under = lambda A: {'x': P + L, 'y': A['y'] + A['h'] + 14, 'w': WI}
    S_ = lambda t: f'<span class="s">{t}</span>'

    # 그림 1 — 조각글
    m, X, Y, A, k = frame('p80-piece', '그림만(아직 없는 화면) · 이야기존 › 작품 ‘달빛 계약 결혼’ › 조각글 탭')
    hA = m['headA']
    nums = [(1,) + left(X, Y, m['stab']), (2, X(hA['x']) - 16, Y(hA['y'] + hA['h'] / 2)), (3,) + left(X, Y, m['menu']), (4,) + right(X, Y, m['cntC'])]
    legend = {**under(A), 'head': '조각글 — 장면 하나짜리 짧은 글',
              'rows': [(1, '<b>이야기존</b> — 위 띠의 세 번째 탭. 대분류 › 소분류(= 작품) › 탭 › 구역은 영상함 · 스크랩존과 같아요'),
                       (2, '<b>조각글</b> — 글 위젯처럼 판에서 바로 써요(누르면 그 자리 · ‘크게 쓰기’ 창도 · 서식 그대로)'),
                       (3, '<b>상태</b> — 초안 · 다듬는 중 · 완성. 바닥 줄의 칩을 누르면 골라요'),
                       (4, '<b>글자 수</b> — 공백 포함. 쓰는 동안 바로 바뀌어요'),
                       ('', S_('만드는 길: ‘＋ 위젯 › 조각글’ · 빈 곳 우클릭 · 상자의 글 줄을 이야기존 판에 놓으면 조각글로.'))]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, '이야기존 그림 1 - 조각글.png')

    # 그림 2 — 영감 단추
    m, X, Y, A, k = frame('p80-watch', '그림만 · 영상함에서 영상을 보다가(보기 창)')
    ac = {a['t']: a for a in m['acts']}; msg = m['msg']
    nums = [(1,) + above(X, Y, m['insp']), (2, X(msg['x'] + 14), Y(msg['y']) - 16), (3,) + left(X, Y, m['stab'])]
    legend = {**under(A), 'head': '영상 장면 → 영감 카드 — 영상함과 이야기존을 잇는 다리',
              'rows': [(1, '<b>영감</b> — ‘@ 지금 시각’ 옆. 한 번 누르면 이 장면(▶ 12:40)의 시각 링크가 담긴 영감 카드가 생겨요. 영상은 그대로 흘러요'),
                       (2, '<b>알림</b> — 어디에 놓였는지 + 가서 보기 · 되돌리기'),
                       (3, '<b>이야기존</b> — 카드는 이쪽으로(그림 3)'),
                       ('', '<b>물음 1 · 카드가 가는 곳</b> — <b>가 ★</b> 정해 둔 이야기존 구역에 바로(이 그림 · 처음 한 번만 v7.3 그 창으로 고름) / <b>나</b> 상자로(이야기존 판에 끌어다 놓기)')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, '이야기존 그림 2 - 영감 단추.png')

    # 그림 3 — 영감 카드
    m, X, Y, A, k = frame('p80-seed', '그림만 · 이야기존 › 달빛 계약 결혼 › 씨앗 탭')
    nums = [(1,) + above(X, Y, m['chip']), (2,) + above(X, Y, m['ich']), (3, X(m['memo']['x']) - 16, Y(m['memo']['y'] + m['memo']['h'] / 2))]
    legend = {**under(A), 'head': '영감 카드 — 이야기존 판의 씨앗',
              'rows': [(1, '<b>▶ 12:40</b> — 누르면 보기 창이 그 장면부터'),
                       (2, '<b>영감 표</b> — 반짝 아이콘 · ‘영감’ 칩(영상 위젯과 구별)'),
                       (3, '<b>메모 칸</b> — 떠오른 것을 적어 둬요(영상 메모와 같은 편집기)'),
                       ('', S_('판 어디로든 끌어 옮겨요. 화 보드의 화에 두면 글자 수에는 안 세는 메모 카드(그림 4의 4화).'))]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, '이야기존 그림 3 - 영감 카드.png')

    # 그림 4 — 화 보드 가
    m, X, Y, A, k = frame('p80-hba', '물음 2 · 가 ★ 세로 칸 — 1권 탭(그림만)')
    c1 = m['cols'][0]; c4 = m['cols'][3]; ms4 = dict(m['ms'], x=m['ms']['x'] + c4['x'] - c1['x'])   # ⑤는 4화의 ‘원고’ 오른쪽(1화 쪽은 막대 · 2화 머리를 가림)
    nums = [(1, X(c1['x']) - 14, Y(c1['y'] + 20)), (2,) + left(X, Y, m['bar3']), (3,) + right(X, Y, m['lift']), (4,) + right(X, Y, m['sd']), (5,) + right(X, Y, ms4), (6,) + left(X, Y, m['goal'])]   # 동그라미는 글 · 단추를 가리지 않는 빈자리에
    legend = {**under(A), 'head': '화 보드 — 구역 하나 = 한 화(1화 · 2화…)',
              'rows': [(1, '<b>화 머리</b> — 구역 차례대로 번호 · 구역 이름은 부제'),
                       (2, '<b>합계 / 목표 선</b> — 그 화 조각글의 공백 포함 합. 막대의 검은 금이 목표(5,000자) — 가까우면 초록, 넘치면 주황'),
                       (3, '<b>끌어 차례</b> — 파란 줄 = 놓일 자리 · 점선 = 떠난 자리. 다른 화로도'),
                       (4, '<b>영감 카드</b>도 놓여요 — 글자 수에는 안 셈'),
                       (5, '<b>원고</b> — 그 화부터 원고처럼 이어 읽기(그림 6)'),
                       (6, '<b>목표 바꾸기</b> — 작품마다 하나 · 화마다 따로도')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, '이야기존 그림 4 - 화 보드 가 세로 칸.png')

    # 그림 5 — 화 보드 나
    m, X, Y, A, k = frame('p80-hbb', '물음 2 · 나 가로 띠 — 같은 1권(그림만)')
    bd = m['bands']; no2 = dict(m['no'], y=m['no']['y'] + bd[1]['y'] - bd[0]['y'])   # ②는 2화 첫 카드 번호 왼쪽(1화 쪽은 ①과 겹침)
    nums = [(1,) + left(X, Y, m['lab1']), (2,) + left(X, Y, no2), (3,) + above(X, Y, m['ms'])]
    legend = {**under(A), 'head': '지금 구역 띠 그대로 — 화마다 한 줄',
              'rows': [(1, '<b>띠 머리</b> — 화 · 막대(목표 선) · 합계'),
                       (2, '<b>차례</b> — 왼쪽에서 오른쪽으로 읽음(번호)'),
                       (3, '<b>원고</b> — 그림 6과 같음'),
                       ('', S_('가 ★: 화끼리 나란히 서서 길이를 한눈에 견주고, 위 → 아래 읽는 차례가 원고와 같아요. 나: 지금 보드와 닮아 익숙하지만 화가 늘수록 아래로 길어져요.'))]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, '이야기존 그림 5 - 화 보드 나 가로 띠.png')

    # 그림 6 — 원고 이어보기
    m, X, Y, A, k = frame('p80-ms', '그림만 · 화 머리의 ‘원고’를 누르면')
    c1_ = m['chip1']
    nums = [(1, X(c1_['x'] + c1_['w'] / 2), Y(c1_['y'] + c1_['h']) + 16), (2,) + left(X, Y, m['h2']), (3,) + left(X, Y, m['div']), (4,) + below(X, Y, m['bk']), (5,) + above(X, Y, m['cp'])]
    legend = {**under(A), 'head': '원고 이어보기 — 한 화를 원고처럼',
              'rows': [(1, '<b>화 고르기</b> — 끝까지 내리면 다음 화로 이어져요'),
                       (2, '<b>화 머리</b> — 합계 / 목표 · 조각글 수'),
                       (3, '<b>조각글 사이 금</b> — 상태 · 제목 · 글자 수(희미하게). 글을 누르면 그 조각글을 크게 쓰기 창으로'),
                       (4, '<b>화 보드로</b> — 돌아가기'),
                       (5, '<b>더한 것 · 원고 복사</b> — 그 화의 글 전부를 클립보드로(연재처에 붙여넣기). <b>물음 3</b>: ★넣기 / 빼기')]}
    anno(page, nums, legend); page.wait_for_timeout(300)
    finish(page, '이야기존 그림 6 - 원고 이어보기.png')
    b.close(); srv.shutdown(); srv.server_close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        (cap if sys.argv[1:] == ['cap'] else compose)(pw)
