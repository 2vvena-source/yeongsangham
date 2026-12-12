# 영상함 그림 도구(dev/fig) — v6 물음 그림: 공용 ‘타임라인’ 페이지(요구 16 ‘날마다 어떤 영상을 담았는지’ · 요구 17 ‘목록 말고 캔버스 결’)
# 쓰는 법: cd dev/fig && python3 pic6.py → /tmp/vbox-fig/out/
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figkit import *
from playwright.sync_api import sync_playwright

OUT = '/tmp/vbox-fig/out'
# (id, 제목, 채널, 길이, 메모, 결, 날(12월), 시각, 소분류, 탭)
V = [
    ('craftAAAAA1', '3막 구조를 1시간에 — 작법 강의', '글쓰기 연구소', '1:02:18', '2부 플롯 점검할 때 다시', 'craft', 12, '15:35', '작법 강의', '이번 주'),
    ('rofanCCCCC3', '로판 인기작 첫 화 분석', '웹소설 작가 노트', '24:51', '', 'rofan', 12, '14:10', '로판 분석', '첫 화'),
        ('jazzBBBBBB2', '비 오는 날 재즈 — 집중용 3시간', 'Cafe Music BGM', '3:00:00', '원고 쓸 때 틀어 두기', 'jazz', 12, '09:40', '자료 · 음악', '집중'),
    ('clicheDDDD4', '회귀물 클리셰, 이렇게 비튼다', '장르 문법 연구', '18:07', '', 'cliche', 11, '22:15', '로판 분석', '클리셰'),
    ('rainEEEEEE5', '빗소리 1시간', '잠 오는 소리', '1:00:00', '', 'rain', 11, '21:03', '자료 · 음악', '집중'),
    ('kissGGGGGG7', '고백 장면 — 감정선 쌓는 법', '로맨스 연출 노트', '16:44', '', 'rofan', 9, '23:20', '작법 강의', '장면'),
    ('villHHHHHH8', '악역 영애 서사, 왜 끌릴까', '웹소설 작가 노트', '21:09', '', 'cliche', 9, '20:05', '로판 분석', '클리셰'),
    ('hookFFFFFF6', '첫 문장 후킹 연습', '글쓰기 연구소', '12:30', '', 'hook', 9, '18:30', '작법 강의', '이번 주'),
    ('cafeIIIIII9', '카페 소음 2시간', 'Cafe Music BGM', '2:00:00', '', 'rain', 6, '13:30', '자료 · 음악', '집중'),
]
WD = {12: '토', 11: '금', 10: '목', 9: '수', 8: '화', 7: '월', 6: '일', 5: '토', 4: '금', 3: '목', 2: '수', 1: '화', 13: '일'}

SEED = r"""async ([V]) => {
  const P = UI.page, Z = Canvas.curZone().id, C = S.pages[P].cat, now = Date.now();
  tx(null, put => {
    put('cats', C, Object.assign({}, S.cats[C], { name: '웹소설' }));
    put('pages', P, Object.assign({}, S.pages[P], { name: '작법 강의', icon: 'pen' }));
    put('pages', 'p2', { cat: C, name: '로판 분석', icon: 'book', order: S.pages[P].order + 1024, createdAt: now });
    put('pages', 'p3', { cat: C, name: '자료 · 음악', icon: 'music', order: S.pages[P].order + 2048, createdAt: now });
    V.forEach((v, i) => put('items', 'v' + i, { kind: 'video', zone: Z, x: 24 + (i % 3) * 320, y: 24 + Math.floor(i / 3) * 300, w: 300, h: 268, z: i + 1, hidden: false,
      vid: v[0], url: 'https://www.youtube.com/watch?v=' + v[0], title: v[1], channel: v[2], dur: v[3], memo: v[4], st: i === 0 ? 'ing' : '', createdAt: now - i * 3600e3 }));
  }, { quiet: true, raw: true });
  Undo.stack.length = 0; Undo.redo.length = 0; App.render();
  Canvas.setView('all'); await new Promise(r => setTimeout(r, 900));
}"""

MOCK = r"""
#toast,.toast{display:none!important}.vb-tip{display:none!important}
#st-inner{display:none!important}
#st-canvas{background:var(--desk)}
.mk-page{padding:20px 24px 40px}
.mk-tl{position:relative;width:556px;padding-left:22px}
.mk-tl.a::before{content:'';position:absolute;left:5px;top:130px;bottom:0;width:2px;border-radius:1px;background:var(--line-2)}
.mk-tlh{display:flex;align-items:center;gap:10px;margin:0 0 12px}
.mk-tlh h2{margin:0;font:700 21px/1.2 var(--font-gm);color:var(--ink)}
.mk-tlh .sub{font-size:13px;color:var(--ink-3);padding-top:3px}
.mk-chips{margin-left:auto;display:flex;gap:4px;padding:3px;border:1px solid var(--line-2);border-radius:999px;background:var(--paper)}
.mk-chips span{border-radius:999px;padding:4px 11px;font:600 12px/1.3 var(--font-body);color:var(--ink-2)}
.mk-chips span.on{background:var(--ink);color:var(--paper)}
.mk-strip{display:flex;gap:2px;padding:6px 8px 4px;background:var(--paper);border:1px solid var(--line);border-radius:12px;margin:0 0 20px}
.mk-strip .d{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:3px 0 5px;border-radius:8px;font:500 10.5px/1.2 var(--font-body);color:var(--ink-3)}
.mk-strip .d b{font:700 13px/1.25 var(--font-gm);color:var(--ink-2)}
.mk-strip .d .bar{height:24px;display:flex;align-items:flex-end}
.mk-strip .d .bar i{display:block;width:7px;border-radius:3px;background:color-mix(in srgb,var(--acc-a) 70%,var(--paper))}
.mk-strip .d.none b{color:var(--ink-3);font-weight:500}
.mk-strip .d.none .bar i{height:3px!important;background:var(--line-2)}
.mk-strip .d.today{background:color-mix(in srgb,var(--acc-a) 11%,var(--paper))}
.mk-strip .d.today b,.mk-strip .d.today small{color:var(--acc-a)}
.mk-strip .d.today .bar i{background:var(--acc-a)}
.mk-day{position:relative;margin:0 0 20px}
.mk-dh{position:relative;display:flex;align-items:baseline;gap:8px;margin:0 0 10px;font-size:12.5px;color:var(--ink-3)}
.mk-tl.a .mk-dh::before{content:'';position:absolute;left:-22px;top:4px;width:8px;height:8px;border-radius:50%;background:var(--paper);border:2.5px solid var(--ink-2)}
.mk-tl.a .mk-day.today .mk-dh::before{border-color:var(--acc-a);background:var(--acc-a)}
.mk-dh b{font:700 15px/1.3 var(--font-gm);color:var(--ink)}
.mk-dh .t{color:var(--acc-a);font-weight:700}
.mk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.mk-grid .vb-card{border-radius:11px}
.mk-grid .vb-ct{font-size:12.5px}
.mk-row{display:flex;align-items:center;gap:6px;margin-top:4px;min-width:0}
.mk-row .vb-cw{margin-top:0;min-width:0}
.mk-day[data-day="9"] .mk-grid{display:none}
.mk-day[data-day="9"]{margin-bottom:6px}
.mk-at{flex:none;font:600 11px/1 var(--font-body);color:var(--ink-3);font-variant-numeric:tabular-nums}
/* 나 — 달력 */
.mk-tl.b{padding-left:0}
.mk-cal{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:10px 10px 10px;margin:0 0 18px}
.mk-cal .h{display:flex;align-items:center;justify-content:space-between;margin:0 4px 6px;font:700 14px/1.3 var(--font-gm);color:var(--ink)}
.mk-cal .h span{color:var(--ink-3);font-weight:500;font-size:13px;letter-spacing:6px}
.mk-cal .g{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}
.mk-cal .wd{text-align:center;font-size:11px;color:var(--ink-3);padding:1px 0 3px}
.mk-cal .c{position:relative;height:58px;border-radius:8px;background:var(--paper-2);padding:4px 0 0 6px;box-sizing:border-box;font:600 11.5px/1.2 var(--font-body);color:var(--ink-2);overflow:hidden}
.mk-cal .c.o{background:transparent;color:var(--line-2)}
.mk-cal .c.f{background:transparent;box-shadow:inset 0 0 0 1px var(--line);color:var(--ink-3);font-weight:500}
.mk-cal .c.f{height:40px}
.mk-cal .c.t{box-shadow:inset 0 0 0 2px var(--acc-a);color:var(--acc-a);background:color-mix(in srgb,var(--acc-a) 7%,var(--paper))}
.mk-cal .c img{position:absolute;left:8px;bottom:6px;width:40px;height:23px;object-fit:cover;border-radius:4px;box-shadow:0 0 0 1.5px var(--paper)}
.mk-cal .c img + img{left:15px;bottom:10px}
.mk-cal .c img + img + img{left:22px;bottom:14px}
.mk-cal .c em{position:absolute;right:6px;top:4px;font-style:normal;font-size:10.5px;font-weight:700;color:var(--acc-a)}
.mk-cap{position:fixed;z-index:9990;font:700 14px/1 var(--font-gm);color:var(--ink-2);background:var(--paper);border:1px solid var(--line-2);border-radius:999px;padding:6px 12px;box-shadow:var(--shadow)}
.mk-cap.b{color:var(--acc-a);border-color:color-mix(in srgb,var(--acc-a) 45%,var(--line-2))}
"""

DRESS = r"""([V, WD]) => {
  // 진짜 ‘전체’ 카드를 베껴 둠(썸네일 · 길이 · 상태 알약 그대로)
  const cards = {}; document.querySelectorAll('.vb-all > .vb-card').forEach(c => { cards[c.dataset.card] = c.cloneNode(true); });
  window.__cards = cards;
  // ① 차례 — 공용 아래 ‘타임라인’ 타일(차례는 그대로 두고 오른쪽 판 자리에 타임라인)
  const toc = document.getElementById('toc');
  toc.querySelectorAll('.tb.on').forEach(b => b.classList.remove('on'));
  toc.querySelector('[data-guide]').insertAdjacentHTML('afterend', `<button type="button" class="tb on" id="mk-tile" title="타임라인"><span class="tile">${Icons.svg('clock', 'ic')}</span><span class="nm">타임라인</span></button>`);
  document.getElementById('psegs').innerHTML = `<button type="button" class="pseg early">영상함</button><i>›</i><button type="button" class="pseg cur">타임라인</button>`;
  document.getElementById('libbar').classList.add('vb-dim');
  const host = document.createElement('div'); host.className = 'mk-page'; host.id = 'mk-page'; document.getElementById('st-canvas').appendChild(host);
}"""

PAGE_A = r"""([V, WD]) => {
  const cards = window.__cards, host = document.getElementById('mk-page');
  const count = {}; V.forEach(v => { count[v[6]] = (count[v[6]] || 0) + 1; });
  let strip = ''; for (let d = 29; d <= 42; d++) { const day = d > 30 ? d - 30 : d; const real = d > 30; const n = real ? (count[day] || 0) : 0;
    const wd = real ? WD[day] : (d === 29 ? '일' : '월');
    strip += `<span class="d ${n ? '' : 'none'} ${real && day === 12 ? 'today' : ''}"><small>${wd}</small><b>${day}</b><span class="bar"><i style="height:${n ? 6 + n * 5 : 3}px"></i></span></span>`; }
  const days = [12, 11, 9]; const label = { 12: '오늘', 11: '어제' };
  let html = `<div class="mk-tl a"><div class="mk-tlh"><h2>타임라인</h2><span class="sub">날마다 담은 것</span><span class="mk-chips" id="mk-chips"><span class="on">영상함</span><span>스크랩존</span></span></div>
    <div class="mk-strip" id="mk-strip">${strip}</div>`;
  days.forEach(day => { const n = V.filter(v => v[6] === day).length;
    html += `<section class="mk-day ${day === 12 ? 'today' : ''}" data-day="${day}"><div class="mk-dh"><b>12월 ${day}일 ${WD[day]}</b>${label[day] ? `<span class="t">${label[day]}</span>` : ''}<span>· 영상 ${n}</span></div><div class="mk-grid"></div></section>`; });
  host.innerHTML = html + `</div>`;
  days.forEach(day => { const grid = host.querySelector(`.mk-day[data-day="${day}"] .mk-grid`);
    V.forEach((v, i) => { if (v[6] !== day) return; const c = cards['v' + i].cloneNode(true);
      const cw = c.querySelector('.vb-cw'); cw.querySelector('span').textContent = v[8]; cw.title = `${v[8]} › ${v[9]} — 누르면 판의 그 자리로`;
      const row = document.createElement('span'); row.className = 'mk-row'; row.innerHTML = `<span class="mk-at">${v[7]}</span>`; cw.before(row); row.appendChild(cw);
      grid.appendChild(c); }); });
}"""

PAGE_B = r"""([V, WD]) => {
  const cards = window.__cards, host = document.getElementById('mk-page');
  const thumb = id => `<img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="">`;
  const by = {}; V.forEach(v => { (by[v[6]] = by[v[6]] || []).push(v[0]); });
  let cal = ['일', '월', '화', '수', '목', '금', '토'].map(d => `<span class="wd">${d}</span>`).join('');
  [29, 30].forEach(d => { cal += `<span class="c o">${d}</span>`; });
  for (let d = 1; d <= 19; d++) { const ids = by[d] || [];
    cal += `<span class="c ${d === 12 ? 't' : ''} ${d > 12 ? 'f' : ''}" ${d === 12 ? 'id="mk-c12"' : ''}>${d}${ids.slice(0, 3).map(thumb).join('')}${ids.length > 1 ? `<em>${ids.length}</em>` : ''}</span>`; }
  const n = V.filter(v => v[6] === 12).length;
  host.innerHTML = `<div class="mk-tl b"><div class="mk-tlh"><h2>타임라인</h2><span class="sub">날마다 담은 것</span><span class="mk-chips"><span class="on">영상함</span><span>스크랩존</span></span></div>
    <div class="mk-cal" id="mk-cal"><div class="h"><b>2026년 12월</b><span>‹ ›</span></div><div class="g">${cal}</div></div>
    <section class="mk-day today" data-day="12"><div class="mk-dh"><b>12월 12일 토</b><span class="t">오늘</span><span>· 영상 ${n}</span></div><div class="mk-grid" id="mk-g12"></div></section></div>`;
  const grid = document.getElementById('mk-g12');
  V.forEach((v, i) => { if (v[6] !== 12) return; const c = cards['v' + i].cloneNode(true);
    const cw = c.querySelector('.vb-cw'); cw.querySelector('span').textContent = v[8];
    const row = document.createElement('span'); row.className = 'mk-row'; row.innerHTML = `<span class="mk-at">${v[7]}</span>`; cw.before(row); row.appendChild(cw);
    grid.appendChild(c); });
}"""

CAP = """([t, x, y, c]) => { const e = document.createElement('div'); e.className = 'mk-cap' + (c ? ' ' + c : ''); e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); }"""

def pic(pw):
    thumbs = {v[0]: make_thumb(v[0], PALETTES[v[5]]) for v in V}
    b, ctx, page, errs, srv = launch(pw, width=1100, height=1020, scale=2)
    install(ctx, thumbs)
    page.goto(URL); page.wait_for_timeout(1800)
    page.evaluate(SEED, [V]); page.wait_for_timeout(1200)
    page.evaluate("([c]) => { const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s); }", [MOCK])
    wd = {str(k): v for k, v in WD.items()}
    page.evaluate(DRESS, [V, wd])
    # ── 가 ★ 날 매듭 + 카드
    page.evaluate(PAGE_A, [V, wd]); page.wait_for_timeout(1200)
    page.mouse.move(1090, 1010); page.wait_for_timeout(300)
    toc = rect(page, '#toc'); tile = rect(page, '#mk-tile'); tl = rect(page, '.mk-tl'); strip = rect(page, '#mk-strip'); chips = rect(page, '#mk-chips')
    dh = rect(page, '.mk-day.today .mk-dh > span:last-child'); row = rect(page, '.mk-day.today .vb-card .mk-row'); d11 = rect(page, '.mk-day[data-day="9"]')
    bar = rect(page, '#libbar')
    legend = {'x': tl['x'] + 22, 'y': d11['y'] + d11['h'] + 2, 'w': 556, 'head': '공용 ‘타임라인’ 페이지 — 가 ★',
        'rows': [
            (1, '차례 공용 아래 ‘타임라인’ 타일 — 누르면 차례는 그대로, 오른쪽에 타임라인'),
            (2, '날짜 띠 — 최근 2주 · 막대는 그날 담은 수 · 누르면 그날로'),
            (3, '날마다 매듭 하나 + 그날 담은 영상 카드(전체 보기 카드 그대로 · 새것이 위)'),
            (4, '담은 시각 · 소분류 — 누르면 판의 그 자리로'),
            (5, '<b>더한 것</b> 스크랩존 칩 — 링크 · 그림 · 파일도 날마다'),
        ]}
    anno(page, [
        (1, tile['x'] + tile['w'] - 6, tile['y'] + 2),
        (2, strip['x'] - 2, strip['y'] + strip['h'] / 2),
        (3, dh['x'] + dh['w'] + 20, dh['y'] + dh['h'] / 2),
        (4, row['x'] + row['w'] + 14, row['y'] + row['h'] / 2),
        (5, chips['x'] - 18, chips['y'] + chips['h'] / 2),
    ], legend)
    page.wait_for_timeout(300)
    leg = rect(page, '.fx-leg')
    top = bar['y']; bottom = leg['y'] + leg['h'] + 16
    clip = {'x': toc['x'], 'y': top, 'width': tl['x'] + tl['w'] + 40 - toc['x'], 'height': bottom - top}
    shot(page, f'{OUT}/v6 물음 1 - 타임라인 가.png', clip); print('A', clip, errs[:3])
    # ── 나 달력
    page.evaluate("() => document.querySelectorAll('.fx-n, .fx-leg, .fx-ring, .mk-cap').forEach(e => e.remove())")
    page.evaluate(PAGE_B, [V, wd]); page.wait_for_timeout(1200)
    tl = rect(page, '.mk-tl'); calr = rect(page, '#mk-cal'); c12 = rect(page, '#mk-c12'); g12 = rect(page, '#mk-g12'); day = rect(page, '.mk-day')
    legend = {'x': tl['x'], 'y': day['y'] + day['h'] + 4, 'w': 556, 'head': '나 — 달력',
        'rows': [
            (1, '날 칸마다 그날 담은 썸네일이 겹쳐 쌓이고 수'),
            (2, '날을 누르면 아래에 그날 담은 카드(다른 날은 안 보임)'),
        ]}
    anno(page, [(1, calr['x'] + calr['w'] + 16, c12['y'] + c12['h'] / 2), (2, g12['x'] - 14, g12['y'] - 18)], legend)
    page.wait_for_timeout(300)
    leg = rect(page, '.fx-leg')
    clip = {'x': toc['x'], 'y': top, 'width': tl['x'] + tl['w'] + 40 - toc['x'], 'height': leg['y'] + leg['h'] + 16 - top}
    shot(page, f'{OUT}/v6 물음 2 - 타임라인 나.png', clip); print('B', clip, errs[:3])
    b.close(); srv.shutdown()

if __name__ == '__main__':
    with sync_playwright() as pw: pic(pw)
