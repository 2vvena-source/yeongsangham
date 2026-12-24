/* ============================================================
   usage.js · 보관 용량(v9.3 — 설계 1절 ‘함 전체 용량 보기(위젯 sz 합)’ · 작가 12/18 23:34 ‘500GB — 사이트에서 볼 땐 원본’)
     파일 저장소에 원본으로 있는 것 = 장면 묶음(w.sz — 그림 · PDF 원본 바이트) + 파일 위젯(w.size).
     휴지통의 것도 30일은 남아 있어 따로 셈 · 그림 위젯 · 문서 · 메모는 함(데이터베이스) 안에 작게 — 수만.
     톱니 › ‘보관 용량’(메뉴의 작은 글 = 합계).
   v9.4(작가 12/19 17:39 ‘거의 다 찼는데 앞으로 어떻게 될까요’ — v9.3 막대는 ‘무엇이 얼마나’ 나눈 것이라 늘 가득 차 보였음)
     · 막대 = 무료 5GB 눈금(넘으면 넘은 만큼 다른 무늬) · 멈추는 끝은 없음(Blaze — 쓴 만큼) · 한 달 요금 어림 · 앞으로(10 · 50 · 100 · 500GB)
     · 값은 12/19에 알아본 것: 5GB까지 무료 · 넘으면 1GB에 한 달 약 0.02달러(us-west1 Standard) · 내려받기 한 달 100GB 무료 · 넘으면 한국으로 1GB에 약 0.12달러.
   ============================================================ */
const Usage = (() => {
  const { esc } = U;
  const sizeText = b => (b >= 1073741824 ? (b / 1073741824).toFixed(b >= 10737418240 ? 0 : 1) + 'GB' : b >= 1048576 ? (b / 1048576).toFixed(b >= 10485760 ? 0 : 1) + 'MB' : Math.max(b ? 1 : 0, Math.round((b || 0) / 1024)) + 'KB');
  const of = w => (!w ? 0 : w.kind === 'shots' ? (w.sz || 0) : w.kind === 'file' ? (w.size || 0) : 0);
  const sum = a => a.reduce((n, w) => n + of(w), 0);
  function whereOf(w) {
    const z = S.zones[w.zone], t = z && S.tabs[z.tab], p = t && S.pages[t.page]; if (!p) return '';
    return `${M.SPN[M.pageSpace(p)] || ''} › ${p.name || '이름 없음'}`;
  }
  function scan() {
    const live = Object.values(S.items).filter(w => w && w.kind), tr = typeof Trash !== 'undefined' && Trash.list ? Trash.list().map(e => e.w).filter(Boolean) : [];
    const shots = live.filter(w => w.kind === 'shots'), files = live.filter(w => w.kind === 'file'), trs = tr.filter(w => of(w) > 0);
    return { shots: [shots.length, sum(shots)], files: [files.length, sum(files)], imgs: live.filter(w => w.kind === 'image').length, trash: [trs.length, sum(trs)],
      total: sum(shots) + sum(files) + sum(trs), top: live.filter(w => of(w) > 0 && M.seen(w)).sort((a, b) => of(b) - of(a)).slice(0, 6) };
  }
  const total = () => scan().total;
  const GB = 1073741824, FREE = 5 * GB, RATE = 0.02, DL_FREE = 100, DL_RATE = 0.12;   // 12/19에 알아본 값(설계서 · 보고에 출처)
  const usd = v => (v < 0.005 ? '0달러' : v < 10 ? v.toFixed(2) + '달러' : Math.round(v).toLocaleString('ko-KR') + '달러');
  const monthly = b => Math.max(0, b - FREE) / GB * RATE;
  const NICE = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
  function open() {
    const u = scan(), T = u.total, big = sizeText(T).match(/^([\d.]+)(\D+)$/) || ['', '0', 'KB'];
    const maxG = NICE.find(g => g * GB >= T * 1.15) || Math.ceil(T / GB / 1000) * 1000, MAX = maxG * GB;
    const pc = b => Math.min(100, b / MAX * 100).toFixed(2) + '%';
    const tick = NICE.includes(maxG) && maxG <= 10 ? 1 : maxG / 5, ticks = [];
    for (let g = 0; g <= maxG + 1e-9; g += tick) ticks.push(g);
    const lab = g => (g >= 1000 ? (g / 1000) + 'TB' : g + 'GB');
    const over = T > FREE, m = monthly(T);
    const meter = `<div class="us-meter" role="img" aria-label="무료 5GB 가운데 ${sizeText(T)}${over ? ` — ${sizeText(T - FREE)} 넘음` : ''}"><div class="us-track"><b style="width:${pc(Math.min(T, FREE))}"></b>${over ? `<s style="left:${pc(FREE)};width:calc(${pc(T)} - ${pc(FREE)})"></s>` : ''}</div>`
      + `<div class="us-ticks">${ticks.map(g => `<i style="left:${pc(g * GB)}"></i>`).join('')}${ticks.filter((g, k) => k === 0 || k === ticks.length - 1 || (maxG <= 10 ? false : true)).map(g => `<span style="left:${pc(g * GB)}">${g ? lab(g) : '0'}</span>`).join('')}</div>`
      + (maxG > 5 ? `<span class="us-free" style="left:${pc(FREE)}"><em>무료 5GB</em></span>` : '') + `</div>`;
    const say = over
      ? `무료 5GB를 <b>${sizeText(T - FREE)}</b> 넘었어요. 멈추거나 지워지는 일은 없고, 넘은 만큼 한 달 <b>약 ${usd(m)}</b>가 나와요(내려받기는 따로 — 아래).`
      : `<b>꽉 차서 멈추는 끝은 없어요.</b> 5GB까지는 무료이고, 넘으면 넘은 만큼만 1GB에 한 달 약 0.02달러씩 붙어요. 지금은 <b>0달러</b>${T ? ` — 무료 칸이 ${sizeText(FREE - T)} 남았어요` : ''}.`;
    const fut = [10, 50, 100, 500], near = fut.reduce((a, g) => (Math.abs(g * GB - T) < Math.abs(a * GB - T) ? g : a), fut[0]);
    const table = `<table class="us-fut"><caption>앞으로 — 쌓이면 한 달에(보관만)</caption><tbody>${fut.map(g => `<tr${T > FREE && g === near ? ' class="now"' : ''}><th>${g}GB</th><td>${usd(monthly(g * GB))}</td></tr>`).join('')}</tbody></table>`;
    const row = (name, cnt, bytes, tail) => `<div><dt>${name}</dt><dd><b>${bytes != null ? sizeText(bytes) : ''}</b>${cnt}개${tail ? ` · ${tail}` : ''}</dd></div>`;
    const body = `<div class="us"><div class="us-big"><b>${big[1]}</b><span>${big[2]}</span><em>${over ? `무료 5GB를 넘음` : `무료 5GB 가운데`}</em></div>${meter}`
      + `<p class="us-say">${say}</p>${table}`
      + `<dl class="us-k">${row('장면 묶음', u.shots[0], u.shots[1])}${row('파일', u.files[0], u.files[1])}${u.trash[0] ? row('휴지통', u.trash[0], u.trash[1], '30일 뒤 저절로 지워져요') : ''}<div class="us-dim"><dt>그림 위젯</dt><dd>${u.imgs}개 · 함 안에 작게(셈에 안 들어감)</dd></div></dl>`
      + (u.top.length ? `<h5>큰 것부터</h5><ol class="us-top">${u.top.map(w => `<li><b>${esc(w.name || (w.kind === 'shots' ? '장면 묶음' : '파일'))}</b><span>${esc(whereOf(w))}</span><em>${sizeText(of(w))}</em></li>`).join('')}</ol>` : '')
      + `<p class="us-note"><b>볼 때(내려받기)</b> — 원본을 처음 열 때 내려받아요. 한 달 ${DL_FREE}GB까지 무료, 넘으면 1GB에 약 ${DL_RATE}달러. 한 번 본 장면은 이 기기가 기억해서 다시 볼 때는 거의 내려받지 않아요(v9.4부터 파일 위젯도).<br><b>올릴 때</b> — 들어오는 양은 무료. 올리는 횟수는 한 달 5천 번까지 무료(그림 한 장 = 원본 + 작은 그림), 넘어도 1천 번에 약 0.005달러.<br>값은 12/19에 알아본 것이고 바뀔 수 있어요 · 정확한 쓴 양은 아래 콘솔에서.</p>`
      + `<div class="us-links"><a href="https://console.firebase.google.com/project/vbox-yeongsangham/usage" target="_blank" rel="noopener noreferrer">${Icons.ui('out', 'ic')}<span>실제로 쓴 양 · 요금 보기</span></a><a href="https://console.firebase.google.com/project/vbox-yeongsangham/usage/details" target="_blank" rel="noopener noreferrer">${Icons.ui('out', 'ic')}<span>예산 알림 걸기</span></a></div></div>`;
    return U.dialog({ title: '보관 용량', text: '사이트에서 원본 그대로 보는 것들이 파일 저장소에 차지하는 크기예요.', body, ok: '닫기', cancel: false, wide: true, cls: 'usdlg' });
  }
  return { open, scan, total, sizeText, monthly };
})();
