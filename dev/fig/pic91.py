# 영상함 그림 도구(dev/fig) — 견본: 인풋존의 뼈대를 다시(작가 12/18 21:22 ‘만화 · 드라마의 여러 장면을 이미지 슬라이드처럼 배치하고, 각각의 이미지마다 메모 —
#   같은 만화나 이야기에 대해서 여러 위젯으로 다루고 싶지 않아서 · 보관 겸 보는 뷰어 + 메모 · 일부 페이지만 모아서 따로 연구 / 문서 작성 · 라벨(#장면 #전개 #소재 #캐릭터성 #관계성 …)로 모아 보기’).
#   아직 없는 화면 — 진짜 앱(가짜 저장소)을 띄워 글꼴 · 색은 앱 것 그대로 쓰고, 그 위에 견본을 얹어 찍는다(그림만 — 앱 코드는 그대로).
#   그림 3 장면첩(한 작품 = 한 묶음 · 넘겨 보며 장마다 메모)   그림 4 골라 모아 글로(라벨로 추림 → 고름 → 글에 넣기)   · 작품 이름 · 내용은 지어낸 것 · 그림은 화면 안에서 직접 그린 것
# 쓰는 법(cd dev/fig): python3 pic91.py → /tmp/vbox-fig/out/인풋존 견본 N - ….png
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'rep85.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # 틀(OV · R …)은 rep85.py 것 그대로
P90 = open(os.path.join(HERE, 'pic90.py'), encoding='utf-8').read()
PAINT = 'const paint = (kind' + P90.split('const paint = (kind', 1)[1].split("return c.toDataURL('image/jpeg', .9); };", 1)[0] + "return c.toDataURL('image/jpeg', .9); };"   # 드라마 캡처 그림은 pic90.py 것 그대로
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
#mock p{margin:0;word-break:keep-all;overflow-wrap:anywhere}
#mock mark{background:color-mix(in srgb,#F2D36B 46%,transparent);color:inherit;padding:0 2px;border-radius:3px}
#mock .lb{display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:999px;background:var(--ink);color:var(--paper);font:600 11.5px/1 var(--font-body);white-space:nowrap}
#mock .lb.o{background:transparent;color:var(--ink-2);border:1px solid var(--line-2)}
#mock .lb.o i{margin-left:5px;font-style:normal;font-weight:500;color:var(--ink-3)}
#mock .lb i{margin-left:5px;font-style:normal;font-weight:500;opacity:.7}
#mock .lb.add{background:transparent;color:var(--ink-3);border:1px dashed var(--line-2)}
#mock .cap{display:flex;align-items:center;gap:7px;margin:0 0 7px;font:400 14.5px/1 var(--font-title);color:var(--ink)}
#mock .cap .ic{width:13px;height:13px;color:var(--ink-3)}
#mock .cap::after{content:'';flex:1;height:1px;margin-left:4px;background:var(--line)}
#mock .use{padding:2px 0 2px 12px;border-left:2px solid var(--accent)}
#mock .use h5{margin:0 0 4px;font:600 11px/1 var(--font-body);color:var(--accent);letter-spacing:.01em}
#mock .bt{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px 0 9px;border:1px solid var(--line-2);border-radius:9px;background:var(--paper);font:600 12.5px/1 var(--font-body);color:var(--ink);white-space:nowrap}
#mock .bt.pri{background:var(--ink);border-color:var(--ink);color:var(--paper)}
#mock .sg{display:inline-flex;gap:2px;padding:3px;border:1px solid var(--line-2);border-radius:999px;background:var(--paper)}
#mock .sg span{display:inline-flex;align-items:center;height:26px;padding:0 12px;border-radius:999px;font:600 12px/1 var(--font-body);color:var(--ink-2);white-space:nowrap}
#mock .sg span.on{background:var(--ink);color:var(--paper)}
/* 그림 3 — 장면첩 */
#rd{position:absolute;left:60px;top:60px;width:1180px;background:var(--sheet);border:1px solid var(--line-2);border-radius:16px;box-shadow:var(--shadow);overflow:hidden}
#rd .top{display:flex;align-items:center;gap:10px;height:54px;padding:0 14px 0 18px;border-bottom:1px solid var(--line)}
#rd .top > .ic{width:17px;height:17px;color:var(--ink-2)}
#rd .top b{font:400 19px/1 var(--font-title)}
#rd .top .sub{font:500 12px/1 var(--font-body);color:var(--ink-3)}
#rd .top .no{font:600 13px/1 var(--font-body);color:var(--ink-2);font-variant-numeric:tabular-nums}
#rd .top .no em{font-style:normal;color:var(--ink-3);font-weight:500}
#rd .top .mo{display:grid;place-items:center;width:30px;height:30px;color:var(--ink-3)}
#rd .mid{display:grid;grid-template-columns:1fr 376px}
#rd .stage{position:relative;display:flex;align-items:center;justify-content:center;gap:26px;height:604px;background:color-mix(in srgb,var(--ink) 4.5%,var(--paper))}
#rd .stage .pg{height:556px;border-radius:3px;box-shadow:0 1px 2px rgba(0,0,0,.1),0 10px 28px rgba(40,34,20,.16)}
#rd .stage .pg img{display:block;height:100%;border-radius:3px}
#rd .stage .nv{display:grid;place-items:center;width:38px;height:38px;border:1px solid var(--line-2);border-radius:50%;background:var(--sheet);color:var(--ink)}
#rd .stage .hint{position:absolute;left:0;right:0;bottom:9px;text-align:center;font:500 11px/1 var(--font-body);color:var(--ink-3)}
#rd .memo{display:flex;flex-direction:column;padding:16px 18px 14px;border-left:1px solid var(--line)}
#rd .memo .h{display:flex;align-items:center;gap:8px;margin-bottom:12px}
#rd .memo .h b{font:400 16px/1 var(--font-title)}
#rd .memo .h span{font:500 12px/1 var(--font-body);color:var(--ink-3)}
#rd .memo .h .st{color:var(--accent);display:grid;place-items:center}#rd .memo .h .st .ic{fill:currentColor;width:16px;height:16px}
#rd .memo .lbs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px}
#rd .memo .why p{font:500 13.5px/1.75 var(--font-body)}
#rd .memo .use{margin-top:16px}#rd .memo .use p{font:500 13px/1.7 var(--font-body)}
#rd .memo .f{display:flex;align-items:center;gap:8px;margin-top:auto;padding-top:11px;border-top:1px dashed var(--line-2);font:500 11px/1 var(--font-body);color:var(--ink-3)}
#rd .strip{display:flex;align-items:flex-end;gap:9px;padding:11px 18px 12px;border-top:1px solid var(--line);background:color-mix(in srgb,var(--ink) 2.5%,var(--sheet));overflow:hidden}
#rd .strip .cnt{flex:none;align-self:center;margin-right:6px;font:500 11.5px/1.5 var(--font-body);color:var(--ink-3)}
#rd .strip .cnt b{display:block;font:600 12.5px/1.4 var(--font-body);color:var(--ink-2)}
#rd .th{position:relative;flex:none;width:50px;text-align:center}
#rd .th img{display:block;width:50px;height:71px;border-radius:3px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 10%,transparent),0 1px 2px rgba(0,0,0,.08)}
#rd .th span{display:block;margin-top:5px;font:500 10.5px/1 var(--font-body);color:var(--ink-3);font-variant-numeric:tabular-nums}
#rd .th.m::after{content:'';position:absolute;right:-3px;top:-3px;width:9px;height:9px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 2px var(--sheet)}
#rd .th.on img{outline:2px solid var(--ink);outline-offset:2px}
#rd .th.on span{color:var(--ink);font-weight:700}
/* 그림 4 — 골라 모아 글로 */
#gt{position:absolute;left:60px;top:60px;width:1180px;display:grid;grid-template-columns:560px 1fr;background:var(--sheet);border:1px solid var(--line-2);border-radius:16px;box-shadow:var(--shadow);overflow:hidden}
#gt .l{display:flex;flex-direction:column;padding:16px 18px 14px;border-right:1px solid var(--line)}
#gt .l .h{display:flex;align-items:baseline;gap:9px;margin-bottom:12px}
#gt .l .h b{font:400 19px/1 var(--font-title)}#gt .l .h span{font:500 12px/1 var(--font-body);color:var(--ink-3)}
#gt .lbs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
#gt .gg{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
#gt .cd{position:relative;border:1px solid var(--line);border-radius:10px;background:var(--paper);overflow:hidden}
#gt .cd .im{height:104px;background:var(--paper-3);overflow:hidden}
#gt .cd .im img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 30%}
#gt .cd .t{padding:8px 10px 9px}
#gt .cd .t em{display:block;font:500 10.5px/1.3 var(--font-body);font-style:normal;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gt .cd .t p{margin-top:4px;font:500 12px/1.5 var(--font-body);color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#gt .cd.on{border-color:var(--ink);box-shadow:0 0 0 1px var(--ink)}
#gt .cd .ck{position:absolute;left:8px;top:8px;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:color-mix(in srgb,var(--paper) 88%,transparent);border:1.5px solid color-mix(in srgb,var(--ink) 35%,transparent);color:transparent}
#gt .cd.on .ck{background:var(--ink);border-color:var(--ink);color:var(--paper)}
#gt .cd .ck .ic{width:12px;height:12px}
#gt .l .f{display:flex;align-items:center;gap:10px;margin-top:14px;padding-top:12px;border-top:1px dashed var(--line-2);font:600 12.5px/1 var(--font-body);color:var(--ink-2)}
#gt .r{padding:18px 26px 22px;background:color-mix(in srgb,var(--ink) 4.5%,var(--paper))}
#gt .r .bar{display:flex;align-items:center;gap:8px;margin-bottom:12px;font:500 12px/1 var(--font-body);color:var(--ink-3)}
#gt .r .bar b{font:600 12.5px/1 var(--font-body);color:var(--ink-2)}
#gt .pp{height:548px;padding:26px 34px 0;background:var(--sheet);border:1px solid var(--line);border-radius:6px;box-shadow:0 1px 3px rgba(0,0,0,.06);font-family:'Noto Serif KR','Noto Serif CJK KR',serif;overflow:hidden}
#gt .pp h1{margin:0 0 4px;font:600 23px/1.35 'Noto Serif KR','Noto Serif CJK KR',serif}
#gt .pp .by{margin-bottom:16px;font:500 11.5px/1 var(--font-body);color:var(--ink-3)}
#gt .pp > p{font-size:14.5px;line-height:1.9;color:var(--ink)}
#gt .sc{display:grid;grid-template-columns:168px 1fr;gap:14px;margin:14px 0;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--paper);font-family:var(--font-body)}
#gt .sc .im{height:112px;border-radius:6px;overflow:hidden;background:var(--paper-3)}
#gt .sc .im img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 30%}
#gt .sc em{display:flex;align-items:center;gap:6px;font:600 11.5px/1 var(--font-body);font-style:normal;color:var(--ink-2)}
#gt .sc em .ic{width:12px;height:12px;color:var(--ink-3)}
#gt .sc p{margin-top:7px;font:500 12.5px/1.65 var(--font-body);color:var(--ink)}
#gt .sc .lbs{margin:8px 0 0;gap:5px}#gt .sc .lb{height:20px;padding:0 8px;font-size:10.5px}
"""
BUILD = r"""(a) => { const [css, PAINT] = a;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const ic = (k) => { try { return Icons.ui(k, 'ic') || ''; } catch (e) { return ''; } };
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const paint = new Function('rnd', 'setSeed', PAINT.replace('s = kind.length * 131 + 7;', 'setSeed(kind.length * 131 + 7);') + ' return paint;')(rnd, v => { s = v; });
  // 만화 한 쪽 — 화면 안에서 직접 그림(칸 · 사람 그림자 · 말풍선 · 지어낸 대사)
  const page = (seed, big) => { const W = 784, H = 1112, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); s = seed * 977 + 13;
    g.fillStyle = '#FBFAF6'; g.fillRect(0, 0, W, H);
    const tone = (x, y, w, h, a, step = 9) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = `rgba(30,30,34,${a})`; for (let yy = y; yy < y + h; yy += step) for (let xx = x + ((yy / step) % 2 ? step / 2 : 0); xx < x + w; xx += step) { g.beginPath(); g.arc(xx, yy, step * .22, 0, 7); g.fill(); } g.restore(); };
    const frame = (x, y, w, h) => { g.strokeStyle = '#1B1B1F'; g.lineWidth = 5; g.strokeRect(x, y, w, h); };
    const person = (x, y, h, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y - h * .84, h * .13, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - h * .17, y - h * .68); g.quadraticCurveTo(x, y - h * .8, x + h * .17, y - h * .68); g.lineTo(x + h * .24, y); g.lineTo(x - h * .24, y); g.fill(); };
    const bubble = (x, y, w, h, t, fs = 27) => { g.fillStyle = '#fff'; g.strokeStyle = '#1B1B1F'; g.lineWidth = 3.5; g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1B1B1F'; g.font = `600 ${fs}px "Noto Serif KR","Noto Serif CJK KR",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; t.split('\n').forEach((ln, i, a) => g.fillText(ln, x, y + (i - (a.length - 1) / 2) * fs * 1.3)); };
    const box = (x, y, w, h, t, fs = 24) => { g.fillStyle = '#fff'; g.strokeStyle = '#1B1B1F'; g.lineWidth = 3; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); g.fillStyle = '#1B1B1F'; g.font = `500 ${fs}px "Noto Serif KR","Noto Serif CJK KR",serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; t.split('\n').forEach((ln, i, a) => g.fillText(ln, x + 16, y + h / 2 + (i - (a.length - 1) / 2) * fs * 1.35)); };
    const M = 34, G = 16;
    if (big) {
      // ① 온실(넓은 칸)
      let x = M, y = M, w = W - M * 2, h = 330; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#E9E8E3'; g.fillRect(x, y, w, h); tone(x, y, w, h * .44, .16, 11);
      g.strokeStyle = '#1B1B1F'; g.lineWidth = 3; for (let i = 0; i <= 7; i++) { const xx = x + w * .1 + (w * .8) * i / 7; g.beginPath(); g.moveTo(xx, y + h * .3); g.lineTo(xx, y + h); g.stroke(); }
      g.beginPath(); g.moveTo(x + w * .1, y + h * .3); g.lineTo(x + w * .5, y + h * .06); g.lineTo(x + w * .9, y + h * .3); g.closePath(); g.fillStyle = '#F7F6F1'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + w * .1, y + h * .62); g.lineTo(x + w * .9, y + h * .62); g.stroke();
      for (let i = 0; i < 70; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + rnd() * w, y + rnd() * h, 2 + rnd() * 3, 0, 7); g.fill(); }
      g.restore(); frame(x, y, w, h); box(x + 18, y + 18, 392, 58, '그해 겨울, 온실만은 따뜻했다.');
      // ② 얼굴(왼쪽) ③ 장갑(오른쪽)
      y += h + G; h = 318; const w1 = (w - G) * .46, w2 = w - G - w1;
      g.save(); g.beginPath(); g.rect(x, y, w1, h); g.clip(); g.fillStyle = '#F2F1EC'; g.fillRect(x, y, w1, h); tone(x, y + h * .55, w1, h * .45, .2, 8); person(x + w1 * .46, y + h * 1.34, h * 1.2, '#26262B'); g.restore(); frame(x, y, w1, h); bubble(x + w1 * .7, y + 70, 190, 96, '……춥지\n않아요.', 25);
      const x2 = x + w1 + G; g.save(); g.beginPath(); g.rect(x2, y, w2, h); g.clip(); g.fillStyle = '#fff'; g.fillRect(x2, y, w2, h);
      g.strokeStyle = 'rgba(27,27,31,.5)'; g.lineWidth = 2; for (let i = 0; i < 34; i++) { const a = -0.5 + i * .045; g.beginPath(); g.moveTo(x2 + w2 * .5 + Math.cos(a) * 60, y + h * .52 + Math.sin(a) * 60); g.lineTo(x2 + w2 * .5 + Math.cos(a) * 420, y + h * .52 + Math.sin(a) * 420); g.stroke(); }
      g.fillStyle = '#2B2B30'; g.beginPath(); g.moveTo(x2 - 10, y + h * .5); g.lineTo(x2 + w2 * .34, y + h * .44); g.lineTo(x2 + w2 * .34, y + h * .68); g.lineTo(x2 - 10, y + h * .8); g.fill();
      g.fillStyle = '#8C8B86'; g.strokeStyle = '#1B1B1F'; g.lineWidth = 3.5; g.beginPath(); g.roundRect(x2 + w2 * .3, y + h * .36, w2 * .36, h * .36, 26); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x2 + w2 * .58, y + h * .3, w2 * .12, h * .2, 14); g.fill(); g.stroke();
      g.restore(); frame(x2, y, w2, h); g.fillStyle = '#1B1B1F'; g.font = '700 40px "Noto Serif KR","Noto Serif CJK KR",serif'; g.textAlign = 'left'; g.fillText('슥', x2 + w2 * .78, y + h * .2);
      // ④ 돌아서는 뒷모습(넓은 칸)
      y += h + G; h = H - M - y; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#E4E3DE'; g.fillRect(x, y, w, h); tone(x, y, w, h, .12, 10); g.fillStyle = '#F7F6F1'; g.fillRect(x, y + h * .78, w, h * .22);
      person(x + w * .3, y + h * 1.02, h * .84, '#1E1E22'); person(x + w * .74, y + h * .98, h * .58, '#3A3A40');
      for (let i = 0; i < 60; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + rnd() * w, y + rnd() * h, 2 + rnd() * 3, 0, 7); g.fill(); }
      g.restore(); frame(x, y, w, h); bubble(x + w * .52, y + 74, 210, 92, '먼저 갈게.', 27); box(x + w - 18 - 316, y + h - 18 - 58, 316, 58, '장갑은, 아직 따뜻했다.');
    } else {
      const rows = 2 + Math.floor(rnd() * 2); let y = M; const hs = Array.from({ length: rows }, () => .6 + rnd()); const tot = hs.reduce((p, q) => p + q, 0), avail = H - M * 2 - G * (rows - 1);
      hs.forEach(hh => { const h = avail * hh / tot; const two = rnd() > .45, cut = .35 + rnd() * .3; const cells = two ? [[M, (W - M * 2 - G) * cut], [M + (W - M * 2 - G) * cut + G, (W - M * 2 - G) * (1 - cut)]] : [[M, W - M * 2]];
        cells.forEach(([x, w]) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = ['#EFEEE9', '#fff', '#E2E1DC', '#F6F5F0'][Math.floor(rnd() * 4)]; g.fillRect(x, y, w, h); if (rnd() > .4) tone(x, y + h * rnd() * .5, w, h, .1 + rnd() * .14, 14); if (rnd() > .3) person(x + w * (.3 + rnd() * .4), y + h * (1 + rnd() * .3), h * (.7 + rnd() * .5), rnd() > .5 ? '#222226' : '#55555B'); if (rnd() > .5) { g.fillStyle = '#fff'; g.strokeStyle = '#1B1B1F'; g.lineWidth = 6; g.beginPath(); g.ellipse(x + w * (.25 + rnd() * .5), y + h * .22, Math.min(w * .22, 110), Math.min(h * .14, 60), 0, 0, 7); g.fill(); g.stroke(); } g.restore(); g.strokeStyle = '#1B1B1F'; g.lineWidth = 8; g.strokeRect(x, y, w, h); });
        y += h + G; });
    }
    return c.toDataURL('image/jpeg', .9); };
  const BIG = page(37, true), TH = n => page(n, false);
  const P = { rain: paint('rain'), green: paint('green', 480, 280), letter: paint('letter', 480, 280), sea: paint('sea', 480, 280), night: paint('night', 480, 280) };
  const BOOK = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h10.5A2.5 2.5 0 0 1 18 7v12.5H7.2A2.2 2.2 0 0 1 5 17.3z"/><path d="M5 17.3A2.2 2.2 0 0 1 7.2 15H18"/><path d="M8.6 8.4h5.6"/></svg>';
  const lb = (n, cnt, o) => `<span class="lb${o ? ' o' : ''}">#${n}${cnt ? `<i>${cnt}</i>` : ''}</span>`;
  const why = '장갑을 건네는 손만 크게 잡고, <b>얼굴은 보여 주지 않는다.</b> 표정을 숨기니까 <mark>‘슥’ 한 글자가 고백처럼</mark> 읽힌다. 다음 칸에서 바로 돌아서는 것까지가 한 호흡.';
  const use = '카일이 장갑을 벗어 주는 장면 — 얼굴 묘사를 빼고 손과 온기만 쓴다. 대사는 “먼저 가지.” 한 줄.';
  const strip = [31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47].map(n => `<div class="th${n === 37 ? ' on m' : [33, 34, 41, 46].includes(n) ? ' m' : ''}"><img src="${n === 37 ? BIG : TH(n)}" alt=""><span>${n}</span></div>`).join('');
  const m = document.createElement('div'); m.id = 'mock';
  m.innerHTML = `
  <div id="rd">
    <div class="top">${BOOK}<b id="rd-t">유리 온실의 계절</b><span class="sub">만화 · 1권</span><span class="sp"></span><span class="sg" id="rd-vw"><span class="on">넘겨 보기</span><span>한눈에</span><span>메모만</span></span><span class="sp"></span><span class="no" id="rd-no">37 <em>/ 186쪽</em></span><span class="bt" id="rd-add">${ic('plus')}장면 넣기</span><span class="mo">${ic('more')}</span></div>
    <div class="mid">
      <div class="stage" id="rd-stage"><span class="nv" id="rd-pv">${ic('chevron')}</span><div class="pg" id="rd-pg"><img src="${BIG}" alt=""></div><span class="nv" id="rd-nx">${ic('chevron')}</span><span class="hint">← → · 스페이스 · 휠로 넘겨요</span></div>
      <div class="memo" id="rd-memo">
        <div class="h"><b>이 장의 메모</b><span>37쪽</span><span class="sp"></span><span class="st">${ic('star')}</span></div>
        <div class="lbs" id="rd-lb">${lb('장면')}${lb('관계성')}<span class="lb add">＋ 라벨</span></div>
        <div class="why" id="rd-why"><h4 class="cap">${ic('lines')}<span>왜 좋았나</span></h4><p>${why}</p></div>
        <div class="use" id="rd-use"><h5>내 글에 쓴다면</h5><p>${use}</p></div>
        <div class="f"><span>12/18 적음</span><span class="sp"></span><span class="bt" id="rd-go">${ic('insert') || ic('plus')}글에 넣기</span></div>
      </div>
    </div>
    <div class="strip" id="rd-st"><div class="cnt"><b>메모한 쪽 12</b>모두 186쪽</div>${strip}</div>
  </div>
  <div id="gt" hidden>
    <div class="l">
      <div class="h"><b>모아 보기</b><span>작품 넷에서 14장</span></div>
      <div class="lbs" id="gt-lb">${lb('관계성', 14)}${lb('장면', 31, 1)}${lb('전개', 9, 1)}${lb('소재', 6, 1)}${lb('캐릭터성', 8, 1)}${lb('차별적인 능력', 3, 1)}${lb('사회현상', 2, 1)}</div>
      <div class="gg" id="gt-gr">
        <div class="cd on"><span class="ck">${ic('check')}</span><div class="im"><img src="${BIG}" style="object-position:50% 42%" alt=""></div><div class="t"><em>유리 온실의 계절 1권 · 37쪽</em><p>얼굴을 숨기니 ‘슥’ 한 글자가 고백처럼 읽힌다</p></div></div>
        <div class="cd on"><span class="ck">${ic('check')}</span><div class="im"><img src="${P.rain}" alt=""></div><div class="t"><em>겨울 온실 2화 · ▶ 41:20</em><p>우산을 씌워 주고 먼저 가 버린다 — 독자만 아는 호의</p></div></div>
        <div class="cd"><span class="ck">${ic('check')}</span><div class="im"><img src="${P.letter}" alt=""></div><div class="t"><em>편지는 한 화 늦게 12화 · 글</em><p>답장이 늦게 닿아서, 오해가 한 화 동안 자란다</p></div></div>
        <div class="cd"><span class="ck">${ic('check')}</span><div class="im"><img src="${TH(39)}" style="object-position:50% 12%" alt=""></div><div class="t"><em>유리 온실의 계절 2권 · 52쪽</em><p>같은 벤치, 한 칸 떨어져 앉는 거리</p></div></div>
        <div class="cd on"><span class="ck">${ic('check')}</span><div class="im"><img src="${P.sea}" alt=""></div><div class="t"><em>바다 앞에서 · ▶ 1:12:05</em><p>말을 삼키고 겉옷만 걸쳐 준다</p></div></div>
        <div class="cd"><span class="ck">${ic('check')}</span><div class="im"><img src="${P.night}" alt=""></div><div class="t"><em>겨울 온실 7화 · ▶ 08:44</em><p>악역이 약속만은 지킨다 — 미워할 수 없게 되는 때</p></div></div>
      </div>
      <div class="f"><span id="gt-n">3장 고름</span><span class="sp"></span><span class="bt pri" id="gt-go">${ic('insert') || ic('plus')}글에 넣기</span></div>
    </div>
    <div class="r">
      <div class="bar"><b>글</b><span>인풋존 › 연구 › 관계성</span></div>
      <div class="pp" id="gt-pp">
        <h1>말보다 먼저 닿는 호의</h1><div class="by">관계성 · 장면 셋으로 본 것</div>
        <p id="gt-p1">세 장면 모두 고백을 하지 않는다. 대신 <b>물건 하나가 건너간다</b> — 장갑, 우산, 겉옷. 받는 사람은 그 뜻을 한 박자 늦게 알고, 독자는 먼저 안다. 설렘은 그 시차에서 나온다.</p>
        <div class="sc" id="gt-sc"><div class="im"><img src="${BIG}" style="object-position:50% 42%" alt=""></div><div><em>${BOOK}「유리 온실의 계절」 1권 · 37쪽</em><p>장갑을 건네는 손만 크게 잡고 얼굴은 보여 주지 않는다. ‘슥’ 한 글자가 고백처럼 읽힌다.</p><div class="lbs">${lb('장면')}${lb('관계성')}</div></div></div>
        <p id="gt-p2">얼굴을 지우면 독자가 표정을 채운다. 내 3화의 테라스 장면도 카일의 얼굴 묘사를 덜고, 장갑의 온기와 돌아서는 등만 남겨 볼 것.</p>
        <div class="sc"><div class="im"><img src="${P.rain}" alt=""></div><div><em>${ic('play')}「겨울 온실」 2화 · ▶ 41:20</em><p>우산을 씌워 주고 먼저 가 버린다. 여주는 모르고 독자만 아는 호의.</p><div class="lbs">${lb('장면')}${lb('관계성')}</div></div></div>
      </div>
    </div>
  </div>`;
  document.body.appendChild(m);
  const pv = m.querySelector('#rd-pv .ic'); if (pv) pv.style.transform = 'rotate(180deg)';   // chevron은 오른쪽을 봄
}"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1400, 'height': 1300}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page()
    W = page.evaluate; page.set_default_timeout(8000)
    errs = []; page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL); page.wait_for_timeout(1800)
    W("() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important}'; document.head.appendChild(s); }")
    W(BUILD, [CSS, PAINT]); page.wait_for_timeout(1200)
    if errs: print('errs', errs[:3])
    mid = lambda r: ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)

    # 3 장면첩
    g = R(W, '#rd'); t = R(W, '#rd-t'); vw = R(W, '#rd-vw'); add = R(W, '#rd-add'); pg = R(W, '#rd-pg'); nx = R(W, '#rd-nx'); lbr = R(W, '#rd-lb'); why = R(W, '#rd-why'); use = R(W, '#rd-use'); stp = R(W, '#rd-st'); go = R(W, '#rd-go')
    shot(page, W, '3 - 장면첩(한 작품의 장면을 넘겨 보며 장마다 메모)', [g[0] - 46, g[1] - 34, g[2] + 46, g[3] + 16],
         [(1, mid(t)[0], t[1] - 20), (2, nx[2] + 20, mid(nx)[1]), (3, g[2] + 22, mid(why)[1]), (4, g[2] + 22, mid(lbr)[1]), (5, g[0] - 22, mid(stp)[1]), (6, mid(add)[0], add[1] - 20), (7, mid(vw)[0], vw[1] - 20), (8, g[2] + 22, mid(go)[1])],
         ['<b>작품 하나 = 한 묶음</b> — 한 권(한 시즌)의 장면이 전부 이 안에. 위젯을 여러 개 만들지 않아요',
          '<b>슬라이드처럼 넘김</b> — ← → · 스페이스 · 휠',
          '<b>장마다 제 메모</b> — 왜 좋았나 · 내 글에 쓴다면(넘기면 그 장의 메모로 바뀜)',
          '<b>라벨</b> — #장면 #전개 #소재 #캐릭터성 #관계성 … 장마다 붙이고, 나중에 라벨로 모아 봄',
          '<b>아래 띠</b> — 쪽 전부 · 메모한 쪽에 점 · 눌러서 건너뜀',
          '<b>＋ 장면 넣기</b> — 그림 여러 장 · 폴더 · zip 통째 · 긴 웹툰 그림(알아서 나눔) · 영상의 장면 · 링크',
          '<b>보기 셋</b> — 넘겨 보기 · 한눈에(쪽 전부를 작게) · 메모만(메모한 쪽만 훑기)',
          '<b>[글에 넣기]</b> — 이 장면을 연구 글로 보냄(견본 4)'])

    # 4 골라 모아 글로
    W("() => { const a = document.getElementById('rd'); a.hidden = true; a.style.display = 'none'; document.getElementById('gt').hidden = false; }"); page.wait_for_timeout(600)
    g = R(W, '#gt'); lbs = R(W, '#gt-lb'); gr = R(W, '#gt-gr'); go = R(W, '#gt-go'); sc = R(W, '#gt-sc'); p2 = R(W, '#gt-p2'); n = R(W, '#gt-n')
    shot(page, W, '4 - 골라 모아 글로(라벨로 추림 - 고름 - 글에 넣기)', [g[0] - 46, g[1] - 34, g[2] + 46, g[3] + 16],
         [(1, mid(lbs)[0], lbs[1] - 20), (2, g[0] - 22, mid(gr)[1]), (3, mid(go)[0] - 70, go[1] - 4), (4, g[2] + 22, mid(sc)[1]), (5, g[2] + 22, mid(p2)[1])],
         ['<b>라벨로 추림</b> — 라벨을 누르면 그 라벨의 장면만. 작품 · 차례 · 탭을 넘어 전부에서 모음',
          '<b>쓸 것만 고름</b> — 만화 쪽 · 드라마 · 영화 장면 · 소설 구절이 한자리에',
          '<b>[글에 넣기]</b> — 고른 장면을 지금 쓰는 글로',
          '<b>글 사이에 장면이 들어감</b> — 그림 + 메모 + 라벨. 누르면 원래 쪽으로(복사본이 아니라 같은 장면)',
          '<b>그 사이에 길게 씀</b> — 이야기존의 원고처럼. 곁에는 키워드 · 무드보드 · 체크리스트 · 퀘스트'])
    b.close()
