/* ============================================================
   usage.js · 보관 용량(v9.3 — 설계 1절 ‘함 전체 용량 보기(위젯 sz 합)’ · 작가 12/18 23:34 ‘500GB — 사이트에서 볼 땐 원본’)
     파일 저장소에 원본으로 있는 것 = 장면 묶음(w.sz — 그림 · PDF 원본 바이트) + 파일 위젯(w.size).
     휴지통의 것도 30일은 남아 있어 따로 셈 · 그림 위젯 · 문서 · 메모는 함(데이터베이스) 안에 작게 — 수만.
     톱니 › ‘보관 용량’(메뉴의 작은 글 = 합계).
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
      total: sum(shots) + sum(files) + sum(trs), top: live.filter(w => of(w) > 0).sort((a, b) => of(b) - of(a)).slice(0, 6) };
  }
  const total = () => scan().total;
  function open() {
    const u = scan(), T = u.total, big = sizeText(T).match(/^([\d.]+)(\D+)$/) || ['', '0', 'KB'];
    const part = (k, n) => (T && n ? `<i class="${k}" style="flex:${Math.max(n / T, 0.012).toFixed(4)}"></i>` : '');
    const row = (k, name, cnt, bytes, tail) => `<div><dt><i class="${k}"></i>${name}</dt><dd><b>${bytes != null ? sizeText(bytes) : ''}</b>${cnt}개${tail ? ` · ${tail}` : ''}</dd></div>`;
    const body = `<div class="us"><div class="us-big"><b>${big[1]}</b><span>${big[2]}</span><em>원본 그대로 · 파일 저장소</em></div>`
      + `<div class="us-bar" aria-hidden="true">${part('s', u.shots[1])}${part('f', u.files[1])}${part('t', u.trash[1])}</div>`
      + `<dl class="us-k">${row('s', '장면 묶음', u.shots[0], u.shots[1])}${row('f', '파일', u.files[0], u.files[1])}${u.trash[0] ? row('t', '휴지통', u.trash[0], u.trash[1], '30일 뒤 저절로 지워져요') : ''}<div class="us-dim"><dt><i class="g"></i>그림 위젯</dt><dd>${u.imgs}개 · 함 안에 작게(셈에 안 들어감)</dd></div></dl>`
      + (u.top.length ? `<h5>큰 것부터</h5><ol class="us-top">${u.top.map(w => `<li><b>${esc(w.name || (w.kind === 'shots' ? '장면 묶음' : '파일'))}</b><span>${esc(whereOf(w))}</span><em>${sizeText(of(w))}</em></li>`).join('')}</ol>` : '')
      + `<p class="us-note">요금은 파일 저장소 1GB에 한 달 약 0.02달러예요(5GB까지 무료 · 500GB면 한 달 10달러쯤 — 12/18에 알아본 값). 올리기는 무료, 내려받기는 한 달 100GB까지 무료.</p></div>`;
    return U.dialog({ title: '보관 용량', text: '사이트에서 원본 그대로 보는 것들이 파일 저장소에 차지하는 크기예요.', body, ok: '닫기', cancel: false, wide: true, cls: 'usdlg' });
  }
  return { open, scan, total, sizeText };
})();
