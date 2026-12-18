# 영상함 그림 도구(dev/fig) — 견본: 인풋존(작가 12/18 01:32 ‘다른 이야기 · 만화 · 드라마 · 영화를 인풋하고 정리할 존 — 이 장면 · 전개 · 소재 · 메시지 · 캐릭터가 왜 좋은지
#   구체적으로 적고 주기적으로 영감을 얻기 · 자세히 분석도 · 잡지를 빠르게 훑어보는 듯한 기능도 · 들어갈 기능과 메인 기능을 추천해 달라’).
#   아직 없는 화면 — 진짜 앱(가짜 저장소)을 띄워 글꼴 · 색 · 단추는 앱 것 그대로 쓰고, 그 위에 견본을 얹어 찍는다(그림만 — 앱 코드는 그대로).
#   그림 1 포인트 카드(‘왜 좋았나’ 한 장)   그림 2 훑어보기(잡지처럼 한 장씩 넘기기)   · 작품 이름 · 내용은 지어낸 것 · 그림은 화면 안에서 직접 그린 것
# 쓰는 법(cd dev/fig): python3 pic90.py → /tmp/vbox-fig/out/인풋존 견본 N - ….png
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep85.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # 틀(OV · R …)은 rep85.py 것 그대로
def shot(page, W, name, region, marks, legend):
    h = W(OV, [marks, legend, region]); page.wait_for_timeout(150)
    x0, y0, x1, y1 = region
    page.screenshot(path=os.path.join(OUT, f'인풋존 견본 {name}.png'), clip={'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0 + h})
    W("document.getElementById('fig-ov') && document.getElementById('fig-ov').remove()"); print('saved', name)

CSS = r"""
#mock{position:fixed;inset:0;z-index:9000;background:var(--paper);overflow:hidden;font-family:var(--font-body);color:var(--ink)}
#mock *{box-sizing:border-box}
#mock .sp{flex:1}
#mock .ic{width:15px;height:15px;flex:none}
/* 갈래 칩 · 꼬리표 */
#mock .kd{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 10px 0 8px;border-radius:999px;background:var(--ink);color:var(--paper);font:600 11.5px/1 var(--font-body);white-space:nowrap}
#mock .kd .ic{width:12px;height:12px}
#mock .kd.o{background:transparent;color:var(--ink-2);border:1px solid var(--line-2)}
#mock .tg{display:inline-flex;height:22px;align-items:center;padding:0 9px;border-radius:6px;background:var(--paper-2);font:500 11px/1 var(--font-body);color:var(--ink-2);white-space:nowrap}
#mock .cap{display:flex;align-items:center;gap:7px;margin:0 0 7px;font:400 14.5px/1 var(--font-title);color:var(--ink)}
#mock .cap .ic{width:13px;height:13px;color:var(--ink-3)}
#mock .cap::after{content:'';flex:1;height:1px;margin-left:4px;background:var(--line)}
#mock p{margin:0;word-break:keep-all;overflow-wrap:anywhere}
#mock mark{background:color-mix(in srgb,#F2D36B 46%,transparent);color:inherit;padding:0 2px;border-radius:3px}
#mock .use{padding:2px 0 2px 12px;border-left:2px solid var(--accent)}
#mock .use h5{margin:0 0 4px;font:600 11px/1 var(--font-body);color:var(--accent);letter-spacing:.01em}
/* 그림 1 — 포인트 카드 */
#pc{position:absolute;left:120px;top:60px;width:404px;background:var(--sheet);border:1px solid var(--line-2);border-radius:14px;box-shadow:var(--shadow);overflow:hidden}
#pc .h{display:flex;align-items:center;gap:8px;height:40px;padding:0 10px 0 13px;border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--ink) 3%,var(--sheet))}
#pc .h b{font:400 15px/1 var(--font-title)}#pc .h > .ic{color:var(--ink-2)}
#pc .h .src{min-width:0;font:500 11.5px/1 var(--font-body);color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pc .h .st{color:var(--accent)}#pc .h .st .ic{fill:currentColor}
#pc .h .mo{color:var(--ink-3)}
#pc .pic{position:relative;height:168px;background:var(--paper-3)}
#pc .pic img{display:block;width:100%;height:100%;object-fit:cover}
#pc .pic .at{position:absolute;left:10px;bottom:10px;display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 10px 0 7px;border-radius:999px;background:color-mix(in srgb,var(--paper) 92%,transparent);font:600 11.5px/1 var(--font-body);color:var(--ink);box-shadow:0 1px 4px rgba(28,24,16,.2)}
#pc .b{padding:14px 16px 12px}
#pc .row1{display:flex;align-items:center;gap:8px;margin-bottom:9px}
#pc .row1 .wh{font:500 11.5px/1 var(--font-body);color:var(--ink-3)}
#pc h3{margin:0 0 14px;font:400 20px/1.35 var(--font-title);word-break:keep-all}
#pc .why p{font:500 13.5px/1.7 var(--font-body)}
#pc .use{margin-top:14px}#pc .use p{font:500 13px/1.65 var(--font-body);color:var(--ink)}
#pc .tgs{display:flex;flex-wrap:wrap;gap:5px;margin-top:14px}
#pc .f{display:flex;align-items:center;gap:8px;margin-top:13px;padding-top:10px;border-top:1px dashed var(--line-2);font:500 11px/1 var(--font-body);color:var(--ink-3)}
#pc .f .ibtn,#mg .ft .ibtn{height:30px;padding:0 12px 0 9px;border:1px solid var(--line-2);border-radius:9px;background:var(--paper);font-size:12.5px;color:var(--ink)}
/* 그림 2 — 훑어보기 */
#mg{position:absolute;left:60px;top:60px;width:1120px;background:var(--sheet);border:1px solid var(--line-2);border-radius:16px;box-shadow:var(--shadow);overflow:hidden}
#mg .top{display:flex;align-items:center;gap:7px;height:52px;padding:0 16px 0 20px;border-bottom:1px solid var(--line)}
#mg .top b{margin-right:10px;font:400 19px/1 var(--font-title)}
#mg .top .kd{height:26px}
#mg .top .tx{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 10px;border-radius:8px;font:600 12px/1 var(--font-body);color:var(--ink-2)}
#mg .top .tx.on{color:var(--accent)}#mg .top .tx.on .ic{fill:currentColor}
#mg .sprd{display:grid;grid-template-columns:540px 1fr;gap:36px;padding:30px 40px 24px 30px;align-items:center}
#mg .big{height:384px;border-radius:12px;overflow:hidden;background:var(--paper-3);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 8%,transparent)}
#mg .big img{display:block;width:100%;height:100%;object-fit:cover}
#mg .tx1{display:flex;align-items:center;gap:9px;font:500 12.5px/1 var(--font-body);color:var(--ink-3)}
#mg h2{margin:14px 0 22px;font:400 34px/1.28 var(--font-title);letter-spacing:-.01em;word-break:keep-all}
#mg .why p{font:500 15px/1.8 var(--font-body)}
#mg .use{margin-top:18px}#mg .use p{font:500 14px/1.7 var(--font-body)}
#mg .tgs{display:flex;flex-wrap:wrap;gap:6px;margin-top:18px}
#mg .ft{display:flex;align-items:center;gap:12px;padding:0 24px 16px 30px}
#mg .pg{display:inline-flex;align-items:center;gap:4px;font:600 13px/1 var(--font-body);color:var(--ink-2);font-variant-numeric:tabular-nums}
#mg .pg button{display:grid;place-items:center;width:34px;height:34px;border:1px solid var(--line-2);border-radius:50%;background:var(--paper);color:var(--ink)}
#mg .pg i{font-style:normal;margin:0 8px}
#mg .ft .key{font:500 11.5px/1 var(--font-body);color:var(--ink-3)}
#mg .strip{display:flex;gap:8px;padding:12px 30px 16px;border-top:1px solid var(--line);background:color-mix(in srgb,var(--ink) 2.5%,var(--sheet));overflow:hidden}
#mg .th{flex:none;width:124px}
#mg .th .im{height:70px;border-radius:8px;overflow:hidden;background:var(--paper-3);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 8%,transparent)}
#mg .th .im img{display:block;width:100%;height:100%;object-fit:cover}
#mg .th.tx0 .im{display:flex;align-items:center;padding:8px 10px;background:var(--paper);font:400 13px/1.4 var(--font-title);color:var(--ink-2)}
#mg .th span{display:block;margin-top:6px;font:500 11px/1.35 var(--font-body);color:var(--ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mg .th em{font-style:normal;color:var(--ink-3)}
#mg .th.on .im{outline:2px solid var(--ink);outline-offset:2px}
#mg .th.on span{color:var(--ink);font-weight:700}
"""
BUILD = r"""(css) => {
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const ic = (k) => { try { return Icons.ui(k, 'ic') || ''; } catch (e) { return ''; } };
  // 그림 — 화면 안에서 직접 그림(남의 그림 없음)
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const paint = (kind, W = 1080, H = 760) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); s = kind.length * 131 + 7;
    const grad = (a, b, d) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, a); q.addColorStop(.62, b); q.addColorStop(1, d); g.fillStyle = q; g.fillRect(0, 0, W, H); };
    const glow = (x, y, col, rs) => rs.forEach(([r, a]) => { g.fillStyle = `rgba(${col},${a})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    const person = (x, y, h, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y - h * .86, h * .1, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - h * .13, y - h * .72); g.quadraticCurveTo(x, y - h * .8, x + h * .13, y - h * .72); g.lineTo(x + h * .17, y); g.lineTo(x - h * .17, y); g.fill(); };
    if (kind === 'rain') { grad('#1C2742', '#46587C', '#8891A6');
      [[W * .16, H * .26], [W * .86, H * .2]].forEach(([x, y]) => { g.fillStyle = '#121828'; g.fillRect(x - 4, y, 8, H); glow(x, y, '255,222,150', [[250, .07], [150, .12], [70, .26], [16, .95]]); });
      g.fillStyle = '#262E44'; g.fillRect(0, H * .8, W, H * .2); g.fillStyle = 'rgba(255,222,150,.16)'; g.fillRect(W * .1, H * .82, W * .12, H * .18); g.fillRect(W * .8, H * .82, W * .12, H * .18);
      person(W * .44, H * .86, H * .42, '#10141F'); g.fillStyle = '#7A1F2B'; g.beginPath(); g.arc(W * .44, H * .44, H * .2, Math.PI, 0); g.fill(); g.strokeStyle = '#10141F'; g.lineWidth = 5; g.beginPath(); g.moveTo(W * .44, H * .44); g.lineTo(W * .44, H * .6); g.stroke();
      person(W * .7, H * .84, H * .3, '#0C1019');
      g.strokeStyle = 'rgba(222,232,246,.3)'; g.lineWidth = 1.8; for (let i = 0; i < 260; i++) { const x = rnd() * W, y = rnd() * H, l = 18 + rnd() * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * .24, y + l); g.stroke(); } }
    else if (kind === 'green') { grad('#DCE9E4', '#B9D2C6', '#EEF3EC'); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; for (let x = 0; x <= W; x += W / 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.beginPath(); g.moveTo(0, H * .34); g.lineTo(W, H * .34); g.stroke();
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${60 + rnd() * 50},${110 + rnd() * 60},${80 + rnd() * 40},.9)`; const x = rnd() * W, y = H * .62 + rnd() * H * .36, r = 30 + rnd() * 60; g.beginPath(); g.ellipse(x, y, r, r * .62, rnd() * 3, 0, 7); g.fill(); }
      for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(rnd() * W, rnd() * H * .6, 1.5 + rnd() * 2.5, 0, 7); g.fill(); } }
    else if (kind === 'letter') { grad('#2B2420', '#3A302A', '#241E1A'); glow(W * .7, H * .3, '246,196,106', [[320, .1], [180, .18], [80, .3]]); g.save(); g.translate(W * .46, H * .56); g.rotate(-.12); g.fillStyle = '#EADCBE'; g.fillRect(-250, -150, 500, 300); g.strokeStyle = '#C7B48E'; g.lineWidth = 4; g.beginPath(); g.moveTo(-250, -150); g.lineTo(0, 30); g.lineTo(250, -150); g.stroke(); g.fillStyle = '#8C1F2B'; g.beginPath(); g.arc(0, 36, 40, 0, 7); g.fill(); g.restore(); }
    else if (kind === 'sea') { grad('#F3C9A8', '#E79C86', '#5C6F9C'); glow(W * .5, H * .5, '255,240,210', [[150, .25], [70, .9]]); g.fillStyle = '#3B4C7A'; g.fillRect(0, H * .56, W, H * .44); g.fillStyle = 'rgba(255,236,200,.5)'; for (let i = 0; i < 40; i++) g.fillRect(W * .5 - 200 + rnd() * 400, H * .58 + rnd() * H * .4, 30 + rnd() * 90, 3); }
    else { grad('#2A2238', '#5A4A70', '#B48CA0'); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,246,230,${.3 + rnd() * .5})`; g.beginPath(); g.arc(rnd() * W, rnd() * H * .7, 1 + rnd() * 1.6, 0, 7); g.fill(); } g.fillStyle = '#1B1626'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * .7); g.lineTo(W * .2, H * .56); g.lineTo(W * .28, H * .7); g.lineTo(W * .4, H * .5); g.lineTo(W * .46, H * .4); g.lineTo(W * .52, H * .5); g.lineTo(W * .7, H * .72); g.lineTo(W, H * .6); g.lineTo(W, H); g.fill(); }
    return c.toDataURL('image/jpeg', .9); };
  const P = { rain: paint('rain'), green: paint('green', 480, 280), letter: paint('letter', 480, 280), sea: paint('sea', 480, 280), night: paint('night', 480, 280) };
  const SPK = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4l1.8 4.9 4.9 1.8-4.9 1.8L11 17.4l-1.8-4.9L4.3 10.7l4.9-1.8z"/><path d="M18.3 15.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>';
  const kd = (n, o) => `<span class="kd${o ? ' o' : ''}">${n}</span>`;
  const why = '말로 고백하지 않고 <b>행동으로만</b> 보여 준다. 여주는 모르고 <mark>독자만 아는 호의</mark>라서, 들키는 순간을 기다리게 된다. 우산이 기울어진 각도 한 컷이면 충분했다.';
  const use = '카일이 장갑을 벗어 주고 말없이 돌아서는 장면 — 세린은 다음 화에야 안다.';
  const tags = ['서브텍스트', '독자만 아는 호의', '지연된 보상'].map(t => `<span class="tg">#${t}</span>`).join('');
  const m = document.createElement('div'); m.id = 'mock';
  m.innerHTML = `
  <div id="pc">
    <div class="h">${SPK}<b>포인트</b><span class="src" id="pc-src">드라마 「겨울 온실」 · 2화</span><span class="sp"></span><span class="st">${ic('star')}</span><span class="mo">${ic('more')}</span></div>
    <div class="pic"><img src="${P.rain}" alt=""><span class="at" id="pc-at">${ic('play')}41:20</span></div>
    <div class="b">
      <div class="row1" id="pc-kd">${kd('장면')}<span class="wh">전개 · 소재 · 메시지 · 캐릭터 중에서 고름</span></div>
      <h3>우산을 씌워 주고 먼저 가 버린다</h3>
      <div class="why" id="pc-why"><h4 class="cap">${ic('lines')}<span>왜 좋았나</span></h4><p>${why}</p></div>
      <div class="use" id="pc-use"><h5>내 글에 쓴다면</h5><p>${use}</p></div>
      <div class="tgs" id="pc-tg">${tags}</div>
      <div class="f"><span>12/18 담음 · 다시 본 날 12/24</span><span class="sp"></span><button type="button" class="ibtn" id="pc-go">${ic('insert') || ic('plus')}<span>내 작품으로</span></button></div>
    </div>
  </div>
  <div id="mg" hidden>
    <div class="top"><b>훑어보기</b><span id="mg-flt" style="display:inline-flex;gap:6px">${kd('전부')}${kd('장면', 1)}${kd('전개', 1)}${kd('소재', 1)}${kd('메시지', 1)}${kd('캐릭터', 1)}</span><span class="sp"></span><span class="tx">${ic('frame')}작품 전부</span><span class="tx on">${ic('star')}★만</span><span class="tx" id="mg-mix">${ic('redo')}섞기</span></div>
    <div class="sprd" id="mg-sp">
      <div class="big"><img src="${P.rain}" alt=""></div>
      <div>
        <div class="tx1">${kd('장면')}<span>드라마 「겨울 온실」 · 2화 · ▶ 41:20</span></div>
        <h2>우산을 씌워 주고<br>먼저 가 버린다</h2>
        <div class="why"><h4 class="cap">${ic('lines')}<span>왜 좋았나</span></h4><p>${why}</p></div>
        <div class="use"><h5>내 글에 쓴다면</h5><p>${use}</p></div>
        <div class="tgs">${tags}</div>
      </div>
    </div>
    <div class="ft"><span class="pg" id="mg-pg"><button type="button">${ic('chevron')}</button><i>3 / 42</i><button type="button">${ic('chevron')}</button></span><span class="key">← → · 스페이스 · 휠로 넘겨요</span><span class="sp"></span><button type="button" class="ibtn" id="mg-go">${ic('insert') || ic('plus')}<span>내 작품으로</span></button></div>
    <div class="strip" id="mg-st">
      <div class="th"><div class="im"><img src="${P.green}"></div><span><em>소재</em> · 한겨울의 온실</span></div>
      <div class="th tx0"><div class="im">“이름을 불러 줘.”</div><span><em>메시지</em> · 불리는 순간 존재가 된다</span></div>
      <div class="th on"><div class="im"><img src="${P.rain}"></div><span><em>장면</em> · 우산을 씌워 주고…</span></div>
      <div class="th"><div class="im"><img src="${P.letter}"></div><span><em>전개</em> · 편지가 한 화 늦게 온다</span></div>
      <div class="th"><div class="im"><img src="${P.night}"></div><span><em>캐릭터</em> · 약속만은 지키는 악역</span></div>
      <div class="th"><div class="im"><img src="${P.sea}"></div><span><em>장면</em> · 바다 앞에서 말을 삼킨다</span></div>
      <div class="th tx0"><div class="im">계약은 핑계였다</div><span><em>전개</em> · 가짜가 진짜가 되는 때</span></div>
      <div class="th"><div class="im"><img src="${P.green}"></div><span><em>소재</em> · 유리 너머의 봄</span></div>
    </div>
  </div>`;
  document.body.appendChild(m);
  const pg = m.querySelectorAll('#mg-pg button .ic'); if (pg[0]) pg[0].style.transform = 'rotate(180deg)';   // chevron은 오른쪽을 봄
}"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1300}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(8000)
    page.goto(URL); page.wait_for_timeout(1800)
    W("() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important}'; document.head.appendChild(s); }")
    W(BUILD, CSS); page.wait_for_timeout(900)
    mid = lambda r: ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)

    # 1 포인트 카드
    c = R(W, '#pc'); src = R(W, '#pc-src'); at = R(W, '#pc-at'); kd = R(W, '#pc-kd'); why = R(W, '#pc-why'); use = R(W, '#pc-use'); tg = R(W, '#pc-tg'); go = R(W, '#pc-go')
    L, Rr = c[0] - 22, c[2] + 22
    shot(page, W, '1 - 포인트 카드', [c[0] - 46, c[1] - 16, c[2] + 46, c[3] + 16],
         [(1, Rr, mid(at)[1]), (2, L, mid(kd)[1]), (3, L, mid(why)[1]), (4, L, mid(use)[1]), (5, L, mid(tg)[1]), (6, Rr, mid(go)[1])],
         ['<b>어디서</b> — 작품 · 회차 · 영상이면 ▶ 시각(누르면 그 장면) · 캡처 그림도',
          '<b>갈래</b> — 장면 · 전개 · 소재 · 메시지 · 캐릭터 중 하나',
          '<b>왜 좋았나</b> — 이 카드의 본문(무엇이 마음을 움직였는지 구체적으로)',
          '<b>내 글에 쓴다면</b> — 내 작품으로 옮길 생각 한두 줄',
          '<b>꼬리표</b> — 나중에 훑어보기 · 찾기에서 같은 것끼리 모아 봄',
          '<b>[내 작품으로]</b> — 이야기존의 영감 카드로 보냄(어디에 썼는지 표시)'])

    # 2 훑어보기
    W("() => { document.getElementById('pc').hidden = true; document.getElementById('pc').style.display = 'none'; document.getElementById('mg').hidden = false; }"); page.wait_for_timeout(500)
    g = R(W, '#mg'); sp = R(W, '#mg-sp'); pgr = R(W, '#mg-pg'); fl = R(W, '#mg-flt'); stp = R(W, '#mg-st'); go = R(W, '#mg-go'); mix = R(W, '#mg-mix')
    shot(page, W, '2 - 훑어보기', [g[0] - 46, g[1] - 30, g[2] + 46, g[3] + 16],
         [(1, g[0] - 22, mid(sp)[1]), (2, mid(pgr)[0], pgr[1] - 16), (3, mid(fl)[0], fl[1] - 18), (4, g[0] - 22, mid(stp)[1]), (5, g[2] + 22, mid(go)[1])],
         ['한 장에 포인트 하나 — 큰 그림 · 한 줄 · 왜 좋았나 · 내 글에 쓴다면(잡지의 한 쪽처럼)',
          '← → · 스페이스 · 휠로 휙휙 넘겨요',
          '위에서 갈래 · 작품을 고르거나 ★만 · 섞기(아무 장이나)',
          '아래 작은 목차 — 눌러서 건너뛰기',
          '쓰고 싶은 것을 만나면 [내 작품으로]'])
    b.close()
