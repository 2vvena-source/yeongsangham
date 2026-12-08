/* ============================================================
   fonts.js · 올린 글꼴 (3-3e ②). 설정 › 글꼴에서 ttf·otf·woff·woff2를 올리면 앱 어디서나 고른다.
   데이터: 설정 fonts: [{ k: 'u' + 6자, name, asset(자산 id), fmt: 'woff2'|'woff'|'ttf'|'otf', size }] (올린 순, 배열째 저장)
   글자 run의 f · 문서 fmt의 f/ft/fn · 설정 fontBody/fontTitle/fontNote에 k를 그대로 쓴다(기본 글꼴 gm·sans…과 같은 자리).
   모두 var(--font-{k})로 그려지므로 그리는 쪽은 바뀌지 않는다. 이 파일은 <style id="ufonts">에
   @font-face와 --font-{k}를 써 둘 뿐 — 글꼴 파일은 그 글꼴이 화면에 처음 쓰일 때 받는다.
   한 파일 = 보통 굵기 하나(굵게·기울임은 브라우저가 흉내). 굵기별 묶기·즐겨찾기·순서는 7단계 뒤 '폰트 선택창'에서.
   ============================================================ */
const Fonts = (() => {
  const TYPE = { woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' };
  const FMT = { woff2: 'woff2', woff: 'woff', ttf: 'truetype', otf: 'opentype' };
  const FALLBACK = "'Gmarket Sans','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif";
  const ACCEPT = '.ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2';
  const SAMPLE = '그 밤, 우리는 Aa 123';
  const okK = k => /^u[a-z0-9]{4,12}$/.test(k || '');
  const okA = a => /^[A-Za-z0-9_-]{8,64}$/.test(a || '');
  const valid = f => !!(f && okK(f.k) && okA(f.asset) && FMT[f.fmt]);
  const list = (s = Store.settings()) => (Array.isArray(s && s.fonts) ? s.fonts : []).filter(valid);
  const nm = f => (f && f.name) || '이름 없는 글꼴';
  const pairs = s => list(s).map(f => [f.k, nm(f)]);
  const byK = (k, s) => (okK(k) && list(s).find(f => f.k === k)) || null;
  const nameOf = (k, s) => { const f = byK(k, s); return f ? nm(f) : ''; };
  const isU = k => okK(k);
  const extOf = name => { const m = /\.([a-z0-9]+)$/i.exec(name || ''); return m ? m[1].toLowerCase() : ''; };
  const baseName = name => ((name || '').replace(/\.[a-z0-9]+$/i, '').replace(/_+/g, ' ').trim() || '이름 없는 글꼴').slice(0, 40);
  const sizeText = b => !b ? '' : b >= 1048576 ? (b / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(b / 1024)) + 'KB';
  const newK = used => { let k; do { k = 'u' + Math.random().toString(36).slice(2, 8).padEnd(6, '0'); } while (used.has(k)); return k; };

  // 설정의 글꼴 목록 → <style id="ufonts">. 같은 내용이면 손대지 않는다
  let sig = null;
  function apply(fonts) {
    const L = (Array.isArray(fonts) ? fonts : []).filter(valid);
    const css = L.map(f => `@font-face{font-family:'SBF ${f.k}';src:url(${SBMOCK.blobUrl(f.asset)}) format('${FMT[f.fmt]}');font-display:swap}`).join('\n')
      + (L.length ? `\n:root{${L.map(f => `--font-${f.k}:'SBF ${f.k}',${FALLBACK}`).join(';')}}` : '');
    if (css === sig) return; sig = css;
    let st = document.getElementById('ufonts');
    if (!st) { st = document.createElement('style'); st.id = 'ufonts'; document.head.appendChild(st); }
    st.textContent = css;
  }

  // 올리기: 파일 고르기 → 하나씩 올리고 그때마다 save(새 목록). 저장소가 돌려주기 전에 다음 파일이 와도 잃지 않게 목록은 여기서 쌓는다
  async function upload(save) {
    if (!(await Assets.available())) { U.toast('이 화면에서는 글꼴을 올릴 수 없습니다(이 화면을 고칠 수 있는 사람만 올립니다).', 3600); return 0; }
    // iPad·폰은 파일 종류 거르기 없이 연다(woff2처럼 기기가 모르는 종류가 흐리게 나와 못 고르는 일이 없게) — 아래에서 확장자로 거른다
    const coarse = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
    const files = await Assets.pick({ accept: coarse ? '' : ACCEPT, multiple: true });
    if (!files || !files.length) return 0;
    let cur = list(); const used = new Set(cur.map(f => f.k)); const added = [];
    for (const file of files) {
      const ext = extOf(file.name);
      if (!TYPE[ext]) { U.toast(`'${file.name}'은(는) 글꼴 파일이 아닙니다 (ttf · otf · woff · woff2).`, 3600); continue; }
      const r = await Assets.upload(file, { type: TYPE[ext] }); if (!r) continue;
      const f = { k: newK(used), name: baseName(file.name), asset: r.id, fmt: ext, size: r.size || file.size || 0 };
      used.add(f.k); cur = [...cur, f]; added.push(f); save(cur);
    }
    if (added.length) U.toast(added.length > 1 ? `글꼴 ${added.length}개를 올렸습니다. 역할·문서 글꼴 창·꾸밈 막대에서 고르세요.` : `'${nm(added[0])}' 글꼴을 올렸습니다. 역할·문서 글꼴 창·꾸밈 막대에서 고르세요.`, 3200);
    return added.length;
  }

  return { list, pairs, byK, nameOf, isU, apply, upload, sizeText, nm, SAMPLE, TYPE };
})();
