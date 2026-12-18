# 영상함 그림 도구(dev/fig) — 견본: 인풋존 묶음의 덧붙임 셋(작가 12/18 22:29 ‘이어진 장면 묶기가 무슨 뜻인지 사진으로 · 라벨은 직접 더하고 상단에 늘어지지 않게 · 컷 표시는 네모 대신 아이콘’).
#   pic91.py의 장면첩 견본(#rd)을 그대로 띄우고 조금씩 바꿔 찍는다(그림만 — 앱 코드는 그대로).
#   그림 5 이어진 장면 묶기   그림 6 라벨(접어 둔 모양 + 고르는 창)   그림 7 핀 메모(아이콘)
# 쓰는 법(cd dev/fig): python3 pic92.py → /tmp/vbox-fig/out/인풋존 견본 N - ….png
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'pic91.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0])   # CSS · BUILD · shot …
CSS2 = r"""
#rd .strip{padding-top:34px}
#rd .th.run::before{content:'';position:absolute;left:-5px;right:-5px;top:-11px;height:3px;background:var(--ink)}
#rd .th.run-a::before{left:0;border-radius:2px 0 0 2px}#rd .th.run-z::before{right:0;border-radius:0 2px 2px 0}
#rd .th.run img{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 26%,transparent),0 1px 2px rgba(0,0,0,.08)}
#rd .runlb{position:absolute;left:0;top:-31px;display:inline-flex;align-items:center;gap:5px;height:18px;padding:0 8px;border-radius:5px;background:var(--ink);color:var(--paper);font:600 10.5px/1 var(--font-body);white-space:nowrap}
#rd .seqpill{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 11px;border-radius:999px;background:var(--ink);color:var(--paper);font:600 11.5px/1 var(--font-body);white-space:nowrap}
#rd .seqpill em{font-style:normal;opacity:.7;font-weight:500}
#rd .sqm{display:flex;gap:5px;margin:0 0 16px}
#rd .sqm img{display:block;width:34px;height:48px;border-radius:2px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 12%,transparent)}
#rd .sqm img.on{outline:2px solid var(--ink);outline-offset:1px}
#rd .note{font:500 11px/1.5 var(--font-body);color:var(--ink-3)}
#rd .lbadd{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;border:1px dashed var(--line-2);color:var(--ink-2)}
#rd .lbadd .ic{width:12px;height:12px}
#rd .lbp{position:absolute;z-index:5;width:268px;padding:8px;background:var(--sheet);border:1px solid var(--line-2);border-radius:12px;box-shadow:0 14px 36px rgba(40,34,20,.2),0 2px 6px rgba(40,34,20,.08)}
#rd .lbp .q{display:flex;align-items:center;gap:7px;height:34px;padding:0 10px;margin-bottom:6px;border:1px solid var(--line-2);border-radius:8px;background:var(--paper);font:500 12.5px/1 var(--font-body);color:var(--ink-3)}
#rd .lbp .q .ic{width:14px;height:14px}
#rd .lbp h6{margin:8px 8px 3px;font:600 10.5px/1 var(--font-body);color:var(--ink-3);letter-spacing:.02em}
#rd .lbp .r{display:flex;align-items:center;gap:8px;height:30px;padding:0 8px;border-radius:7px;font:600 12.5px/1 var(--font-body);color:var(--ink)}
#rd .lbp .r i{margin-left:auto;font-style:normal;font:500 11px/1 var(--font-body);color:var(--ink-3);font-variant-numeric:tabular-nums}
#rd .lbp .r .ck{display:grid;place-items:center;width:16px;height:16px;color:transparent}#rd .lbp .r.on .ck{color:var(--accent)}
#rd .lbp .r .ck .ic{width:13px;height:13px}
#rd .lbp .r.on{background:color-mix(in srgb,var(--accent) 7%,transparent)}
#rd .lbp .new{margin-top:6px;padding-top:6px;border-top:1px dashed var(--line-2)}#rd .lbp .new .r{color:var(--ink-2)}#rd .lbp .new .ic{width:13px;height:13px}
#rd .pin{position:absolute;display:grid;place-items:center;width:26px;height:26px;margin:-26px 0 0 -13px;color:#fff;font:700 11.5px/1 var(--font-body)}
#rd .pin svg{position:absolute;inset:0;width:26px;height:26px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
#rd .pin b{position:relative;top:-3px}
#rd .pins{margin-top:16px}
#rd .pins .p{display:flex;align-items:flex-start;gap:9px;padding:7px 0;border-top:1px solid var(--line)}
#rd .pins .p:first-of-type{border-top:0}
#rd .pins .p > span{flex:none;display:grid;place-items:center;width:18px;height:18px;margin-top:1px;border-radius:50% 50% 50% 2px;transform:rotate(-45deg);background:var(--accent);color:#fff;font:700 10px/1 var(--font-body)}
#rd .pins .p > span b{transform:rotate(45deg)}
#rd .pins .p p{font:500 12.5px/1.6 var(--font-body)}
"""
PIN = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 25C8 18.4 4.6 14.6 4.6 10.4a8.4 8.4 0 0 1 16.8 0C21.4 14.6 18 18.4 13 25z" fill="#2F55A4" stroke="#fff" stroke-width="1.6"/></svg>'
SEQ = r"""(css) => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const ic = (k) => { try { return Icons.ui(k, 'ic') || ''; } catch (e) { return ''; } };
  const rd = document.getElementById('rd'), ths = [...rd.querySelectorAll('.strip .th')];
  ths.forEach(t => { const n = +t.querySelector('span').textContent; t.classList.toggle('run', n >= 34 && n <= 41); if (n === 34) { t.classList.add('run-a'); const lb = document.createElement('b'); lb.className = 'runlb'; lb.id = 'rd-run'; lb.textContent = '이어진 장면 · 34–41쪽'; t.appendChild(lb); } if (n === 41) t.classList.add('run-z'); });
  const stage = document.getElementById('rd-stage'); const pill = document.createElement('span'); pill.className = 'seqpill'; pill.id = 'rd-pill'; pill.innerHTML = '이어진 장면 <em>4 / 8</em>'; stage.appendChild(pill);
  const mini = ths.filter(t => t.classList.contains('run')).map(t => `<img src="${t.querySelector('img').src}" class="${t.classList.contains('on') ? 'on' : ''}" alt="">`).join('');
  const lb = n => `<span class="lb">#${n}</span>`;
  document.getElementById('rd-memo').innerHTML = `
    <div class="h"><b>이어진 장면의 메모</b><span>34–41쪽 · 8장</span><span class="sp"></span></div>
    <div class="sqm" id="rd-mini">${mini}</div>
    <div class="lbs">${lb('전개')}${lb('관계성')}</div>
    <div class="why" id="rd-why"><h4 class="cap">${ic('lines')}<span>이 흐름이 왜 좋았나</span></h4><p>오해(34) → 엇갈림(36) → 장갑(37) → 뒤늦게 앎(41). <b>여덟 쪽 동안 둘이 한 칸에 같이 나오지 않는다.</b> <mark>41쪽에서 처음 같은 칸</mark>에 서니까, 대사 없이도 풀렸다는 걸 안다.</p></div>
    <div class="use" id="rd-use"><h5>내 글에 쓴다면</h5><p>3~4화: 카일과 세린을 같은 장면에 두지 않다가, 4화 끝에서 처음 같은 방에. 한 화 반을 끈다.</p></div>
    <div class="f"><span class="note" id="rd-note">쪽마다의 메모는 그대로 따로 있어요</span><span class="sp"></span><span class="bt">${ic('insert') || ic('plus')}글에 넣기</span></div>`;
}"""
LBL = r"""() => { const ic = (k) => { try { return Icons.ui(k, 'ic') || ''; } catch (e) { return ''; } };
  const rd = document.getElementById('rd'); const no = document.getElementById('rd-no');
  const f = document.createElement('span'); f.className = 'bt'; f.id = 'rd-flt'; f.innerHTML = `${ic('tag')}라벨<span style="color:var(--ink-3);font-weight:500">전부</span>`; no.before(f);
  const row = document.getElementById('rd-lb'); row.querySelector('.lb.add').outerHTML = `<span class="lbadd" id="rd-plus">${ic('plus')}</span>`;
  const r = (n, c, on) => `<div class="r${on ? ' on' : ''}"><span class="ck">${ic('check')}</span>#${n}<i>${c}</i></div>`;
  const p = document.createElement('div'); p.className = 'lbp'; p.id = 'rd-lbp';
  p.innerHTML = `<div class="q">${ic('search')}라벨 찾기 · 새로 만들기</div><h6>자주 쓰는 것</h6>${r('장면', 31, 1)}${r('관계성', 14, 1)}${r('전개', 9)}${r('캐릭터성', 8)}<h6>그 밖</h6>${r('소재', 6)}${r('차별적인 능력', 3)}${r('사회현상', 2)}<div class="new"><div class="r">${ic('plus')}새 라벨 만들기</div></div>`;
  rd.appendChild(p); const a = document.getElementById('rd-plus').getBoundingClientRect(), q = rd.getBoundingClientRect(); p.style.left = (q.width - 268 - 18) + 'px'; p.style.top = (a.bottom - q.top + 8) + 'px';
}"""
PINS = r"""(PIN) => { const ic = (k) => { try { return Icons.ui(k, 'ic') || ''; } catch (e) { return ''; } };
  const pg = document.getElementById('rd-pg'); pg.style.position = 'relative';
  [[1, 62, 50], [2, 80, 37]].forEach(([n, x, y]) => { const s = document.createElement('span'); s.className = 'pin'; s.id = 'rd-pin' + n; s.style.left = x + '%'; s.style.top = y + '%'; s.innerHTML = PIN + `<b>${n}</b>`; pg.appendChild(s); });
  const use = document.getElementById('rd-use'); const d = document.createElement('div'); d.className = 'pins'; d.id = 'rd-pins';
  d.innerHTML = `<h4 class="cap"><span>핀 메모 2</span></h4><div class="p"><span><b>1</b></span><p>장갑 — 얼굴 대신 손만 크게. 온기를 물건에 실었다.</p></div><div class="p"><span><b>2</b></span><p>‘슥’ — 효과음 한 글자가 대사 노릇을 한다.</p></div>`;
  use.after(d);
}"""

with sync_playwright() as pw:
    _serve(); b = pw.chromium.launch()
    def fresh():
        ctx = b.new_context(viewport={'width': 1400, 'height': 1300}, device_scale_factor=2); install_routes(ctx); page = ctx.new_page(); W = page.evaluate; page.set_default_timeout(8000)
        page.goto(URL); page.wait_for_timeout(1800)
        W("() => { const s = document.createElement('style'); s.textContent = '*{animation-duration:0s!important;transition-duration:0s!important} #toast{display:none!important}'; document.head.appendChild(s); }")
        W(BUILD, [CSS + CSS2, PAINT]); page.wait_for_timeout(1100); return ctx, page, W
    mid = lambda r: ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)

    # 5 이어진 장면 묶기
    ctx, page, W = fresh(); W(SEQ, ''); page.wait_for_timeout(500)
    g = R(W, '#rd'); run = R(W, '#rd-run'); pill = R(W, '#rd-pill'); why = R(W, '#rd-why'); mini = R(W, '#rd-mini'); note = R(W, '#rd-note'); stp = R(W, '#rd-st')
    shot(page, W, '5 - 이어진 장면 묶기(여러 쪽을 한 흐름으로)', [g[0] - 46, g[1] - 16, g[2] + 46, g[3] + 16],
         [(1, run[2] + 16, mid(run)[1] - 2), (2, g[0] - 22, mid(stp)[1] + 8), (3, g[2] + 22, mid(why)[1]), (4, pill[2] + 18, mid(pill)[1]), (5, g[2] + 22, mid(note)[1])],
         ['<b>이어진 장면</b> — 한 쪽이 아니라 34쪽부터 41쪽까지, 이어지는 여러 쪽을 하나의 흐름으로 묶은 것',
          '<b>묶는 법</b> — 아래 띠에서 첫 쪽을 누르고 끝 쪽을 Shift+누르기 → ‘이어진 장면으로’. 묶인 쪽은 띠에 한 줄로 이어져 보여요',
          '<b>흐름 전체에 메모 하나</b> — 한 쪽으로는 안 보이는 것(몇 쪽을 끌었나 · 어디서 풀었나)을 적어요',
          '<b>넘겨 볼 때</b> — 지금이 흐름의 몇 번째인지(4 / 8) 보여요',
          '<b>쪽마다의 메모</b>는 그대로 따로 — 흐름 메모와 겹치지 않아요'])
    ctx.close()

    # 6 라벨 — 접어 둔 모양 + 고르는 창
    ctx, page, W = fresh(); W(LBL); page.wait_for_timeout(500)
    g = R(W, '#rd'); lbr = R(W, '#rd-lb'); pop = R(W, '#rd-lbp'); flt = R(W, '#rd-flt'); plus = R(W, '#rd-plus')
    shot(page, W, '6 - 라벨(접어 두고, 찾을 때만 펼침)', [g[0] - 46, g[1] - 34, g[2] + 46, g[3] + 16],
         [(1, lbr[0] - 20, mid(lbr)[1]), (2, g[2] + 22, pop[1] + 26), (3, g[2] + 22, pop[3] - 22), (4, mid(flt)[0], flt[1] - 20)],
         ['<b>장에는 그 장의 라벨만</b> — 전부를 늘어놓지 않아요. ＋를 누르면 고르는 창',
          '<b>고르는 창</b> — 글자를 치면 찾아 주고, 자주 쓰는 것이 위에. 누르면 붙고 다시 누르면 떨어져요',
          '<b>직접 더하기</b> — 없는 이름을 치고 Enter, 또는 ‘새 라벨 만들기’. 만든 라벨은 차례 · 탭을 넘어 어디서나 같이 써요',
          '<b>[라벨] 단추 하나</b> — 눌러서 라벨을 고르면 그 라벨의 장만 보여요(평소에는 접혀 있음)'])
    ctx.close()

    # 7 핀 메모(아이콘)
    ctx, page, W = fresh(); W(PINS, PIN); page.wait_for_timeout(500)
    g = R(W, '#rd'); p1 = R(W, '#rd-pin1'); pins = R(W, '#rd-pins'); why = R(W, '#rd-why')
    shot(page, W, '7 - 핀 메모(쪽 위에 아이콘을 꽂고 한 줄)', [g[0] - 46, g[1] - 16, g[2] + 46, g[3] + 16],
         [(1, p1[0] - 30, mid(p1)[1] - 6), (2, g[2] + 22, mid(pins)[1]), (3, g[2] + 22, mid(why)[1])],
         ['<b>핀</b> — 쪽 위에서 짚고 싶은 자리(한 칸 · 표정 · 대사)를 누르면 작은 아이콘이 꽂혀요. 네모를 그리지 않아요',
          '<b>핀마다 한 줄</b> — 그 자리가 왜 좋은지. 줄을 누르면 그 핀이 반짝해요',
          '<b>쪽 전체의 메모</b>는 위에 그대로'])
    ctx.close(); b.close()
