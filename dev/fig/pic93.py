# 영상함 그림 도구(dev/fig) — 견본: 훑어보기를 사전처럼(작가 12/18 22:32 ‘모아보기 창 너무 허접 — 뭘 위한 창인지 모르겠다’ · 22:35 ‘훑어보기를 위한 창이라면 다시 —
#   아예 잡지나 사전처럼 · 스타일리시하게 · 기능 구현했으니 됐지 싶은 디자인 말고’). 생각: ‘도판이 있는 사전’ 한 권 —
#   표제어 = 라벨 · 뜻 = 내가 적은 한 줄 · 풀이 = 그 라벨을 붙인 장면들의 한 줄(¶ 출처) · 도판 = 고른 장면의 그림과 메모 · 색인 = ㄱㄴㄷ. 견본 4의 ‘모아 보기’ 창은 버림.
#   그림만 — 앱 코드는 그대로. 쓰는 법(cd dev/fig): python3 pic93.py → /tmp/vbox-fig/out/인풋존 견본 8 - ….png
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'pic91.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # PAINT · BUILD(그림 그리기) · shot …
CSS3 = r"""
#dx{position:absolute;left:60px;top:60px;width:1196px;font-family:var(--font-body);color:var(--ink)}
#dx *{box-sizing:border-box}
#dx .xbar{display:flex;align-items:baseline;gap:12px;padding:0 6px 14px}
#dx .xbar b{font:400 21px/1 var(--font-title)}
#dx .xbar > span{font:500 12.5px/1 var(--font-body);color:var(--ink-3)}
#dx .xbar .sp{flex:1}
#dx .xbar a{font:600 12.5px/1 var(--font-body);color:var(--ink-2);margin-left:18px;white-space:nowrap}
#dx .xbook{position:relative;display:grid;grid-template-columns:1fr 1fr;width:1160px;height:716px;background:var(--sheet);border:1px solid color-mix(in srgb,var(--ink) 16%,var(--line));box-shadow:0 1px 0 color-mix(in srgb,var(--ink) 10%,transparent),0 18px 40px rgba(40,34,20,.13)}
#dx .xbook::before{content:'';position:absolute;left:50%;top:0;bottom:0;width:1px;background:color-mix(in srgb,var(--ink) 13%,var(--line))}
#dx .xpg{position:relative;padding:30px 44px 44px;overflow:hidden}
#dx .xrh{display:flex;align-items:baseline;justify-content:space-between;padding-bottom:9px;border-bottom:1.5px solid var(--ink);font:400 15px/1 var(--font-title)}
#dx .xrh i{font-style:normal;font:500 11px/1 var(--font-body);color:var(--ink-3)}
#dx .xfo{position:absolute;bottom:17px;font:500 11.5px/1 'Noto Serif KR','Noto Serif CJK KR',serif;color:var(--ink-2);font-variant-numeric:tabular-nums}
#dx .xpg.l .xfo{left:44px}#dx .xpg.r .xfo{right:44px}
/* 표제어 */
#dx .xhw{display:flex;align-items:baseline;gap:14px;margin:30px 0 0}
#dx .xhw h1{margin:0;font:400 66px/1 var(--font-title);letter-spacing:-.01em}
#dx .xhw span{font:500 14px/1 'Noto Serif KR','Noto Serif CJK KR',serif;color:var(--ink-2)}
#dx .xhw em{margin-left:auto;font:500 11.5px/1 var(--font-body);font-style:normal;color:var(--ink-3)}
#dx .xdf{margin:18px 0 0;font:500 16.5px/1.8 'Noto Serif KR','Noto Serif CJK KR',serif;word-break:keep-all}
#dx ol{list-style:none;margin:22px 0 0;padding:16px 0 0;border-top:1px solid var(--line-2);column-count:2;column-gap:30px;column-rule:1px solid var(--line)}
#dx li{break-inside:avoid;margin:0 0 11px;padding-left:24px;text-indent:-24px;font:500 13.5px/1.75 'Noto Serif KR','Noto Serif CJK KR',serif;word-break:keep-all}
#dx li b{display:inline-block;width:24px;text-indent:0;font:700 14px/1 'Noto Serif KR','Noto Serif CJK KR',serif}
#dx li cite{font:500 11px/1.6 var(--font-body);font-style:normal;color:var(--ink-3)}
#dx li.on{font-weight:700}#dx li.on b{color:var(--accent)}#dx li.on cite{font-weight:500}
#dx .xsee{position:absolute;left:44px;right:44px;bottom:46px;padding-top:10px;border-top:1px solid var(--line-2);font:500 12.5px/1.6 'Noto Serif KR','Noto Serif CJK KR',serif;color:var(--ink-2)}
#dx .xsee u{text-decoration:none;border-bottom:1px solid color-mix(in srgb,var(--ink) 40%,transparent);color:var(--ink)}
/* 도판 */
#dx .xplate{margin:22px 0 0;height:326px;background:var(--paper-3);overflow:hidden;border:1px solid color-mix(in srgb,var(--ink) 14%,var(--line))}
#dx .xplate img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 26%}
#dx .xcap{display:flex;gap:10px;margin:8px 0 0;font:500 11.5px/1.5 var(--font-body);color:var(--ink-3)}
#dx .xcap b{font:700 11.5px/1.5 'Noto Serif KR','Noto Serif CJK KR',serif;color:var(--ink)}
#dx .xpg.r h2{margin:20px 0 0;font:400 29px/1.36 var(--font-title);letter-spacing:-.01em;word-break:keep-all}
#dx .xcols{display:grid;grid-template-columns:1fr 172px;gap:26px;margin:14px 0 0}
#dx .xcols p{margin:0;font:500 14.5px/1.95 'Noto Serif KR','Noto Serif CJK KR',serif;word-break:keep-all}
#dx .xcols aside{padding:2px 0 2px 13px;border-left:1.5px solid var(--ink);font:500 12.5px/1.75 var(--font-body);color:var(--ink);word-break:keep-all}
#dx .xcols aside h6{margin:0 0 5px;font:700 12px/1 'Noto Serif KR','Noto Serif CJK KR',serif}
/* 색인 */
#dx .xtabs{position:absolute;right:-27px;top:78px;display:flex;flex-direction:column;gap:5px}
#dx .xtabs span{display:grid;place-items:center;width:27px;height:38px;border:1px solid color-mix(in srgb,var(--ink) 16%,var(--line));border-left:0;border-radius:0 6px 6px 0;background:var(--paper);font:500 15px/1 'Noto Serif KR','Noto Serif CJK KR',serif;color:var(--ink-2)}
#dx .xtabs span.on{background:var(--ink);border-color:var(--ink);color:var(--paper);font-weight:700}
#dx .xtabs span.no{color:color-mix(in srgb,var(--ink) 22%,transparent)}
#dx .xturn{display:flex;align-items:center;justify-content:center;gap:16px;width:1160px;margin-top:16px;font:500 12.5px/1 var(--font-body);color:var(--ink-2)}
#dx .xturn button{display:grid;place-items:center;width:34px;height:34px;padding:0;border:1px solid var(--line-2);border-radius:50%;background:var(--sheet);color:var(--ink)}
#dx .xturn i{font-style:normal;font:500 13px/1 'Noto Serif KR','Noto Serif CJK KR',serif;color:var(--ink)}
#dx .xturn em{font-style:normal;color:var(--ink-3)}
"""
DICT = r"""(css) => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const ic = (k) => { try { return Icons.ui(k, 'ic') || ''; } catch (e) { return ''; } };
  const big = document.querySelector('#rd-pg img').src; document.getElementById('rd').style.display = 'none';
  const L = [['얼굴을 숨기니 ‘슥’ 한 글자가 고백처럼 읽힌다.', '「유리 온실의 계절」 1권 37쪽'], ['우산을 씌워 주고 먼저 가 버린다. 당사자는 모르고 독자만 안다.', '「겨울 온실」 2화 41:20'], ['같은 벤치에 한 칸을 비우고 앉는다.', '「유리 온실의 계절」 2권 52쪽'], ['말을 삼키고 겉옷만 걸쳐 준다.', '「바다 앞에서」 1:12:05'],
    ['직함으로만 부르다가, 화가 났을 때 처음 이름이 나온다.', '「편지는 한 화 늦게」 12화'], ['싸운 다음 날에도 도시락은 두 개다.', '「겨울 온실」 5화 17:02'], ['먼저 와 있었다는 것을 영수증의 시각이 말해 준다.', '「편지는 한 화 늦게」 20화'], ['둘만 아는 손짓이 생기고, 남들 앞에서 딱 한 번 쓴다.', '「유리 온실의 계절」 3권 11쪽'],
    ['떠난 뒤에야 방에 남은 물건을 센다.', '「바다 앞에서」 1:31:40'], ['악역이 약속만은 지킨다. 미워할 수 없게 되는 때.', '「겨울 온실」 7화 08:44']];
  const N = '①②③④⑤⑥⑦⑧⑨⑩';
  const d = document.createElement('div'); d.id = 'dx';
  d.innerHTML = `
  <div class="xbar"><b>훑어보기</b><span>내가 모은 장면으로 엮은 사전</span><span class="sp"></span><a id="dx-find">표제어 찾기</a><a>아무 데나 펴기</a><a>별표한 것만</a><a>닫기</a></div>
  <div class="xbook" id="dx-book">
    <div class="xpg l">
      <div class="xrh"><span>관계성</span><i>ㄱ</i></div>
      <div class="xhw" id="dx-hw"><h1>관계성</h1><span>「라벨」</span><em>장면 열, 작품 넷에서</em></div>
      <p class="xdf" id="dx-df">두 사람 사이의 거리가 바뀌는 순간. 말보다 행동이 먼저 가고, 당사자보다 독자가 먼저 안다.</p>
      <ol id="dx-ol">${L.map((x, i) => `<li class="${i ? '' : 'on'}"><b>${N[i]}</b>${x[0]} <cite>¶ ${x[1]}</cite></li>`).join('')}</ol>
      <div class="xsee" id="dx-see">☞ 함께 붙인 라벨 <u>전개</u>, <u>장면</u>, <u>캐릭터성</u></div>
      <span class="xfo">38</span>
    </div>
    <div class="xpg r">
      <div class="xrh"><i>도판과 풀이</i><span>관계성 ①</span></div>
      <div class="xplate" id="dx-pl"><img src="${big}" alt=""></div>
      <div class="xcap"><b>도판 ①</b><span>만화 「유리 온실의 계절」 1권 37쪽</span></div>
      <h2 id="dx-h2">얼굴을 숨기니 ‘슥’ 한 글자가 고백처럼 읽힌다</h2>
      <div class="xcols"><p id="dx-p">장갑을 건네는 손만 크게 잡고 얼굴은 보여 주지 않는다. 표정이 없으니 독자가 표정을 채운다. 다음 칸에서 바로 돌아서는 것까지가 한 호흡이라, 받는 사람이 뜻을 알기도 전에 장면이 끝난다.</p>
        <aside id="dx-as"><h6>내 글에 쓴다면</h6>카일이 장갑을 벗어 주는 장면. 얼굴 묘사를 빼고 손과 온기만. 대사는 “먼저 가지.” 한 줄.</aside></div>
      <span class="xfo">39</span>

    </div>
    <div class="xtabs" id="dx-tabs"><span class="on">ㄱ</span><span class="no">ㄴ</span><span>ㄷ</span><span class="no">ㅁ</span><span>ㅅ</span><span>ㅈ</span><span>ㅊ</span><span>ㅋ</span></div>
  </div>
  <div class="xturn" id="dx-turn"><button type="button">${ic('chevron')}</button><i>관계성 ① / ⑩</i><button type="button">${ic('chevron')}</button><em>← →로 넘기고, 다 넘기면 다음 표제어 ‘대사’로</em></div>`;
  document.getElementById('mock').appendChild(d);
  const pv = d.querySelector('.xturn button .ic'); if (pv) pv.style.transform = 'rotate(180deg)';
}"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1300}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page(); W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    W("() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important}'; document.head.appendChild(s); }")
    W(BUILD, [CSS, PAINT]); page.wait_for_timeout(1000); W(DICT, CSS3); page.wait_for_timeout(700)
    mid = lambda r: ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
    g = R(W, '#dx'); bk = R(W, '#dx-book'); hw = R(W, '#dx-hw'); df = R(W, '#dx-df'); ol = R(W, '#dx-ol'); pl = R(W, '#dx-pl'); tabs = R(W, '#dx-tabs'); see = R(W, '#dx-see'); turn = R(W, '#dx-turn'); asd = R(W, '#dx-as')
    shot(page, W, '8 - 훑어보기(도판이 있는 사전처럼)', [bk[0] - 50, g[1] - 16, tabs[2] + 56, turn[3] + 18],
         [(1, bk[0] - 24, mid(hw)[1] + 6), (2, bk[0] - 24, mid(df)[1]), (3, bk[0] - 24, mid(ol)[1]), (4, pl[0] + 26, pl[1] + 26), (5, tabs[2] + 22, mid(tabs)[1]), (6, bk[0] - 24, mid(see)[1]), (7, turn[0] + 318, mid(turn)[1])],
         ['<b>표제어 = 라벨</b> — 사전의 낱말처럼 한 라벨이 한 항목',
          '<b>뜻</b> — 그 라벨이 나에게 무엇인지 한 줄(직접 적음 · 비워 둬도 됨)',
          '<b>풀이</b> — 그 라벨을 붙인 장면들의 한 줄. ¶ 뒤는 출처. 누르면 오른쪽에 펼쳐져요',
          '<b>도판과 풀이</b> — 고른 장면의 그림, 왜 좋았나, 내 글에 쓴다면',
          '<b>색인</b> — ㄱㄴㄷ으로 표제어를 건너뛰어요(라벨이 없는 글자는 흐림)',
          '<b>함께 붙인 라벨</b> — 눌러서 그 표제어로',
          '<b>넘기기</b> — 한 장면씩, 다 넘기면 다음 표제어로'])
    b.close()
