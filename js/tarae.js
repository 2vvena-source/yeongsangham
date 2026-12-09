/* ============================================================
   tarae.js · 타래(v4 — 작가 12/9 13:00 ‘장 판으로 꺼내기 필요합니다 · 정말 필요한 기능이었어요’ · ‘나머지 이어서 진행해 주세요’)
     영상 여럿을 차례대로 이어 둔 한 줄. 작가 앱 메모판의 타래(tarae.js — 장 · 매듭 · 이어 쓰기 · 장 옮기기)를 영상함에 옮김 — 장 = 영상 하나.
     갈래(한 장에서 두 길)는 다음 판(v4.1) · 장 상태 칩은 v5.
   자료(items 그대로 — 새 칸 없음):
     타래 위젯 = { kind: 'tarae', zone, x, y, w, h, z, hidden, group?, name } — 판의 위젯과 같게 끌고 · 겹치고 · 그룹에 넣고 · 잘라 붙임.
     장 = { kind: 'video', tarae: 타래 id, prev: 앞 장 id | null, o, vid · url · title · channel · dur · thumb · memo … } — zone이 없어 판(구역)에는 서지 않음
       (M.itemsOf · 구역 · 탭 수 · 같은 영상 찾기가 건너뜀 · 제목 채우기는 그대로 — ytapi.js). 판으로 꺼내면 같은 문서가 다시 영상 위젯(메모 그대로).
     장 차례(line): 첫 장(prev 없음)부터 prev를 따라감. 같은 앞 장을 가진 장이 둘이면(두 기기에서 동시에 이어 붙임) o 차례로 뒤에 붙여 보임 — 어느 장도 잃지 않음.
       장을 더하고 · 옮기고 · 빼고 · 지울 때마다 보이는 차례대로 prev를 다시 적음(relink) — 엉킨 것도 그때 풀림.
   만들기: 영상 위젯 메뉴 ‘타래로 이어 붙이기’(그 영상이 그 자리에서 1장 — 타래 위젯이 그 자리에) · 영상 위젯을 타래 위젯 위에 끌어 놓으면 마지막 장(canvas.js).
   타래 창(U.dialog — 작가 앱 타래 창 .trl-* 그대로, 물음 그림 v4-question): 머리 = 이름(그 자리에서 고침) · n장 · 길이 합 · 사는 곳.
     장 = 썸네일(왼쪽 작게 — 누르면 유튜브) · 제목(두 번 누르면 바꾸기) · 메모(그 자리에서 씀 — 영상 위젯 메모와 같은 칸) · 채널 · 매듭(끌어서 차례) · ⋯(유튜브 · 제목 · 판으로 꺼내기 · 장 지우기).
     맨 아래 ‘다음 영상 이어 붙이기’ — 창 어디서나 Ctrl+V · 누르면 링크 칸 + ‘상자에서 고르기’(누른 차례대로 · 고른 것은 상자에서 빠짐). 손놀림마다 되돌리기 한 번.
   v4.1 장 사이 메모(작가 12/9 14:32 ‘타래 사이에 메모 가능하게 · 매듭 달린 문서 느낌 · 메모용으로’):
     메모 장 = { kind: 'text', tarae, prev, o, name: '', body: '', at? … } — 판의 글 위젯과 같은 문서(본문은 bodies 칸 · 편집기 = 작가 편집기, docs.js startText 그대로).
     창에서 = 작은 매듭(메모 그림 — 번호 없음) + 종이 한 장. 누르면 그 자리에서 씀 · 창의 다른 곳을 누르거나 Esc면 저장하고 읽기로(창은 그대로).
     끼우기 = 장 사이 실 위의 ＋(손을 올리면) · 장 ⋯ ‘아래에 메모 끼우기’ · 맨 아래 ‘메모 이어 쓰기’. 메모 ⋯ = 판으로 꺼내기(글 위젯) · 메모 지우기. 매듭을 끌면 차례.
     ‘n장’ · 장 번호 · 길이 합 · 전체 카드 · 같은 영상 알림은 영상 장만 셈(메모는 ‘메모 m’).
   v4.3 스크랩존 타래(작가 12/9 16:14 ‘스크랩존에는 타래 추가하실 계획?’ · 21:27 ‘스크랩존 타래도 확장해주세요’):
     링크 · 그림 · 문서 · 파일 위젯도 장(영상 장과 같은 종이 — 왼쪽 그림 칸 = 판의 그 위젯 얼굴: 링크 대표 그림 · 사이트 띠, 그림, 문서 첫 줄, 파일 종류 띠).
     번호 · ‘n장’ = 메모가 아닌 장 전부(영상 · 링크 · 그림 · 문서 · 파일) · 길이 합은 영상 장만 · 같은 영상 알림도 영상 장만.
     만들기 = 그 위젯 우클릭 맨 위 알약 ‘타래로 이어 붙이기’ · 타래 위젯 위로 끌어 놓기 · 스크랩존 타래 창 맨 아래(아무 링크 — 유튜브는 영상 장 · ‘그림 · 파일’ · ‘새 문서’ · 창 어디서나 Ctrl+V).
     문서 장의 미리보기 글은 dprev(문서 위젯의 prev는 타래에서 ‘앞 장’이라 — 장이 될 때 옮기고 꺼낼 때 돌려놓음, docs.js도 장이면 dprev에 씀).
     그림 장은 누르면 크게 보기 · 문서 장은 타래 창을 닫고 문서 창 — 문서 창을 닫으면 타래 창의 그 장으로 돌아옴.
   ============================================================ */
const Tarae = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const sv = (c = 'ic') => Icons.svg('tarae', c);
  const short = (s, n = 24) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const touch = () => { try { return matchMedia('(hover: none) and (pointer: coarse)').matches; } catch (e) { return false; } };
  const SIZE = { w: 300, h: 256 };   // 새 타래 위젯(표지 16:7 · 줄 표 · 제목 두 줄)
  const isTr = w => !!w && w.kind === 'tarae' && !w.trashed;
  const isPage = p => !!p && !!p.tarae && !p.zone && !p.trashed;
  const nameOf = w => (w && String(w.name || '').trim()) || '이름 없는 타래';
  const ptitle = p => !p ? '' : (p.kind || 'video') === 'video' ? (p.title || `제목 없음 · ${p.vid || ''}`) : Canvas.title(p);   // v4.3 링크 · 그림 · 문서 · 파일 장은 판의 위젯 이름 그대로
  const hue = s => { let h = 0; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const byO = (a, b) => (a.o || 0) - (b.o || 0) || (a.createdAt || 0) - (b.createdAt || 0) || String(a.id).localeCompare(String(b.id));
  // v4.1 메모 장 — 이름 대신 첫 줄(비었으면 ‘빈 메모’)
  const isMemo = p => !!p && p.kind === 'text';
  const isVid = p => !!p && p.kind === 'video';
  const memoFirst = p => String((p && p.body) || '').split('\n').map(s => s.trim()).find(Boolean) || '';
  const memoName = p => memoFirst(p) || '빈 메모';
  const memoSaid = p => { const f = memoFirst(p); if (!f) return '빈 메모를'; const s = short(f); return `메모 ‘${s}’${eulOf(s)}`; };   // 알림 — ‘메모 ‘…’를’ · ‘빈 메모를’
  const pname = p => isMemo(p) ? memoName(p) : ptitle(p);
  // v4.3 번호 붙는 장 = 메모가 아닌 장(영상 · 링크 · 그림 · 문서 · 파일). 판의 그 위젯들이 타래에 들어올 수 있음(canJoin)
  const NUM_K = ['video', 'link', 'image', 'doc', 'file'];
  const isNum = p => !!p && NUM_K.includes(p.kind);
  const canJoin = w => !!w && isNum(w) && !!w.zone && !w.trashed && !w.tarae;
  const kGa = k => ({ video: '이 영상이', link: '이 링크가', image: '이 그림이', doc: '이 문서가', file: '이 파일이' })[k] || '이 장이';
  const numOf = (L, pid) => { let n = 0; for (const q of L) { if (isNum(q)) n++; if (q.id === pid) return isNum(q) ? n : 0; } return 0; };   // 장 번호(1부터 · 메모는 0)
  const countText = L => { const n = L.filter(isNum).length, m = L.filter(isMemo).length; return [n ? `${n}장` : '', m ? `메모 ${m}` : ''].filter(Boolean).join(' · '); };
  // v4.3 장 얼굴 — 작은 줄(채널 · 사이트 · 그림 크기 · 파일 종류와 크기 · 문서 글자 수)과 표지 그림(판의 미리보기 칸)
  const metaOf = p => !p ? '' : isVid(p) ? (p.channel || '') : p.kind === 'link' ? Scrap.hostOf(p.url || '') : p.kind === 'image' ? `그림${p.ow ? ` · ${p.ow}×${p.oh}` : ''}` : p.kind === 'file' ? Scrap.metaText(p, Scrap.fileState(p)) : p.kind === 'doc' ? `문서 · ${(p.chars || 0).toLocaleString('ko-KR')}자` : '';
  const srcOf = p => !p ? null : isVid(p) ? M.thumbSrc(p) : p.kind === 'image' ? Scrap.cached(p.blob) : p.kind === 'link' ? (p.image && Scrap.okUrl(p.image) ? p.image : null) : p.kind === 'file' ? (/^image\//.test(p.type || '') && p.url && p.state !== 'up' ? p.url : null) : null;
  const sigOf = p => isVid(p) ? [p.vid, p.dur, p.kind2, M.thumbSrc(p)] : p.kind === 'image' ? [p.blob, !!Scrap.cached(p.blob), p.ow, p.iw, p.ih] : p.kind === 'link' ? [p.url, p.image, p.icon] : p.kind === 'file' ? [p.url, Scrap.fileState(p), p.ext, p.type, p.size] : p.kind === 'doc' ? [p.dprev, p.chars] : [];
  const docPage = p => `<span class="vb-dpage"><b>${esc((p && p.name) || '문서')}</b><span>${esc((p && p.dprev) || '비어 있어요')}</span></span>`;

  /* ---------- 장 차례 ---------- */
  function raw(tid) { return Object.values(S.items).filter(i => i.tarae === tid && isPage(i)); }
  function line(tid) {
    const L = raw(tid); if (!L.length) return [];
    const ids = new Set(L.map(p => p.id)), by = new Map();
    L.forEach(p => { const k = p.prev && p.prev !== p.id && ids.has(p.prev) ? p.prev : ''; if (!by.has(k)) by.set(k, []); by.get(k).push(p); });   // 앞 장이 없는(지워진 · 다른 타래) 장은 첫 장 자리로
    by.forEach(a => a.sort(byO));
    const out = [], seen = new Set();
    const walk = s => { let c = s; while (c && !seen.has(c.id)) { seen.add(c.id); out.push(c); c = (by.get(c.id) || []).find(k => !seen.has(k.id)) || null; } };
    walk((by.get('') || [])[0]);
    while (out.length < L.length) {   // 남은 장(같은 앞 장의 둘째 · 고리) — 앞 장을 이미 본 장부터 o 차례로 이어서
      const rest = L.filter(p => !seen.has(p.id)), heads = rest.filter(p => !p.prev || !ids.has(p.prev) || seen.has(p.prev));
      walk((heads.length ? heads : rest).sort(byO)[0]);
    }
    return out;
  }
  // 보이는 차례(ids)대로 prev를 다시 적음 — 바뀐 장만
  function relink(put, ids) { ids.forEach((id, i) => { const cur = S.items[id]; if (!cur) return; const want = i ? ids[i - 1] : null; if ((cur.prev || null) !== want) put('items', id, Object.assign({}, cur, { prev: want })); }); }
  const vids = tid => line(tid).filter(isVid);   // v4.1 영상 장만(메모 빼고)
  const pages = tid => line(tid).filter(isNum);   // v4.3 번호 붙는 장(메모 빼고 — 영상 · 링크 · 그림 · 문서 · 파일)
  const coverOf = tid => { const P = pages(tid); return P.length ? srcOf(P[0]) : null; };   // v4.3 첫 장의 그림(판의 미리보기 칸) — 없으면(사이트 띠 · 문서 · 파일) 빈 면
  // 길이 합(‘1:02:18’ · ‘41:20’) — 한 장이라도 길이를 모르면 빈 글
  const secs = d => { const m = /^(?:(\d+):)?(\d+):(\d\d)$/.exec(String(d || '').trim()); return m ? (+m[1] || 0) * 3600 + (+m[2]) * 60 + (+m[3]) : null; };
  const hms = s => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}` : `${m}:${String(x).padStart(2, '0')}`; };
  function total(L) { const V = L.filter(isVid); if (!V.length) return ''; let t = 0; for (const p of V) { const s = secs(p.dur); if (s == null) return ''; t += s; } return hms(t); }   // v4.1 메모 장은 건너뜀
  function whereOf(tw) { const z = S.zones[tw.zone], t = z && S.tabs[z.tab], g = M.liveGroup(tw); return t ? `${t.name} › ${z.name}${g ? ` · ${g.name || '그룹'}` : ''}` : ''; }

  /* ---------- 문서 모양 바꾸기 ---------- */
  const PAGE_DROP = ['zone', 'x', 'y', 'z', 'hidden', 'group'];   // 위젯 → 장: 판 자리를 뺌(크기 w · h는 둠 — 꺼낼 때 그 크기로)
  // v4.3 문서의 미리보기 글(prev)은 장인 동안 dprev에(타래의 prev = 앞 장) — 꺼내면 돌려놓음
  function asPage(w, tid, prev) { const p = Object.assign({}, w); PAGE_DROP.forEach(k => delete p[k]); delete p.id; if (p.kind === 'doc') p.dprev = typeof w.prev === 'string' ? w.prev : (p.dprev || ''); p.tarae = tid; p.prev = prev; p.o = Date.now(); return p; }
  function asWidget(p, at) { const w = Object.assign({}, p); delete w.id; delete w.tarae; delete w.prev; delete w.o; if (w.kind === 'doc') { w.prev = w.dprev || ''; delete w.dprev; } Object.assign(w, { zone: at.zone, x: at.x, y: at.y, w: p.w || at.w || 300, h: p.h || at.h || 268, z: at.z, hidden: false }); if (at.group) w.group = at.group; else delete w.group; return w; }
  function pageOf(e, tid, prev, k) {   // 붙여넣은 링크 · 상자 줄 → 장
    const kind2 = e.kind || 'video';
    return { kind: 'video', tarae: tid, prev, o: Date.now() + (k || 0), vid: e.vid, kind2, url: e.url || YT.url({ vid: e.vid, kind: kind2, t: e.t || '' }), title: e.title || '', tguess: !!(e.tguess && e.title), channel: e.channel || '', dur: e.dur || '', thumb: e.thumb && e.thumb.k === 'url' ? e.thumb : null, memo: '', createdAt: Date.now(), by: Store.uid || null };
  }
  function linkPage(l, tid, prev, k) {   // v4.3 붙여넣은 링크(유튜브 아닌 것) → 링크 장(판의 링크 위젯과 같은 문서 — 꺼내면 한 줄 · 카드 크기 그대로)
    const big = !!(l.image && Scrap.okUrl(l.image));
    return { kind: 'link', tarae: tid, prev, o: Date.now() + (k || 0), w: 300, h: big ? 268 : Scrap.ROW_H, url: l.url, title: (l.title || '').slice(0, 300), desc: (l.desc || '').slice(0, 500), image: big ? l.image : '', icon: l.icon && Scrap.okUrl(l.icon) ? l.icon : '', memo: '', createdAt: Date.now(), by: Store.uid || null };
  }
  const isScrap = tid => { const tw = S.items[tid]; return !!tw && M.itemSpace(tw) === 'scrap'; };   // v4.3 스크랩존의 타래 — 창 맨 아래가 아무 링크 · 그림 · 파일 · 문서도 받음
  // 잘라내기 · 복사(clip.js) — 타래를 복사해 붙이면 장도 새로(새 id · 같은 차례). v4.1 메모 장은 본문도 새 칸에(clip.js cloneW와 같게 — 기다리지 않음, 이 화면에는 Docs.seed로 바로)
  async function clonePages(oldTid, newTid) {
    const out = []; let prev = null; const t0 = Date.now(), L = line(oldTid);
    for (let k = 0; k < L.length; k++) {
      const p = L[k], id = uid('w'), doc = Object.assign({}, p); delete doc.id;
      if (p.kind === 'file' && p.state === 'up') continue;   // v4.3 올리는 중인 파일 장은 빼고(판의 복사와 같게)
      Object.assign(doc, { tarae: newTid, prev, o: t0 + k, createdAt: t0, by: Store.uid || null });
      if (((isMemo(p) && p.at) || p.kind === 'doc') && typeof Docs !== 'undefined') {   // v4.3 문서 장도 본문을 새 칸에(clip.js cloneW와 같게)
        let b = null; try { b = await Docs.body(p.id); } catch (e) { b = null; }
        if (b && Array.isArray(b.blocks)) { const at = Date.now(), v = { blocks: JSON.parse(JSON.stringify(b.blocks)), chars: b.chars || 0, at }; Docs.seed(id, v); Store.putBody(id, v).catch(() => U.toast(`${isMemo(p) ? '메모' : '문서'} 본문을 저장소에 쓰지 못했어요 — 이 화면에는 남아 있어요`, 4000)); doc.at = at; }
        else if (p.kind === 'doc') { doc.at = Date.now(); doc.dprev = doc.dprev || ''; }
        else delete doc.at;   // 본문을 못 읽으면 글(body)만 — 글 위젯처럼 줄마다 문단으로
      }
      out.push({ id, doc }); prev = id;
    }
    return out;
  }

  /* ---------- 판의 타래 위젯(겹친 종이 — vbox.css .wbw.k-tarae): 표지(첫 장 썸네일 16:7) · ‘타래 · n장 · 길이 합’ + 매듭 · 장 제목을 → 로 이어 두 줄 ---------- */
  function fillWidget(e, w) {
    const b = $('.wbw-b', e); b.innerHTML = ''; b.title = '누르면 타래 창';
    b.addEventListener('click', ev => { if (ev.button || Canvas.V.drag) return; open(e.dataset.wb); });
    e.dataset.sig = ''; paintWidget(e, w);
  }
  // v4.3 표지 = 첫 장의 얼굴(영상 썸네일 · 그림 · 링크 대표 그림이나 사이트 띠 · 파일 종류 띠 · 문서 첫 줄) — 판의 그 위젯 그림 칸과 같은 부품
  function faceOf(p) {
    if (!p) return '';
    if (isVid(p)) { const s = M.thumbSrc(p); return s ? `<img src="${esc(s)}" alt="" decoding="async">` : ''; }
    if (p.kind === 'image') { const d = Scrap.cached(p.blob); return d ? `<img src="${d}" alt="" decoding="async" draggable="false">` : `<span class="vb-iload">${ic('image')}</span>`; }
    if (p.kind === 'link') return Scrap.lthHtml(p);
    if (p.kind === 'file') return Scrap.fileBan(p);
    if (p.kind === 'doc') return docPage(p);
    return '';
  }
  function paintWidget(e, w) {
    const L = line(w.id), N = L.filter(isNum), first = N[0] || null;
    const sig = JSON.stringify([L.map(p => isNum(p) ? [p.id, p.kind, ptitle(p), sigOf(p)] : [p.id, 'm', L.length && !N.length ? memoName(p) : '']), M.itemSpace(w)]); if (e.dataset.sig === sig) return; e.dataset.sig = sig;
    const n = N.length, m = L.length - n, tt = total(L), b = $('.wbw-b', e), face = faceOf(first);
    const knots = L.slice(0, 9).map(p => isNum(p) ? '<i class="on"></i>' : '<i class="m"></i>').join('') + (L.length > 9 ? '<em>…</em>' : '');   // v4.1 메모는 작은 네모 매듭
    b.innerHTML = `<div class="vb-th${face ? '' : ' vb-trnone'}${first && !isVid(first) ? ` vb-tk-${first.kind}` : ''}">${face || sv('ic')}</div>`
      + `<div class="vb-trh">${sv('ic')}<span>${n ? `타래 · ${n}장${tt ? ` · ${tt}` : ''}` : m ? `타래 · 메모 ${m}` : '빈 타래'}</span>${L.length ? `<span class="vb-knots" aria-hidden="true">${knots}</span>` : ''}</div>`
      + `<div class="vb-trb">${n ? N.map((p, i) => `${i + 1}장 ${esc(isVid(p) ? (p.title || p.vid || '') : ptitle(p))}`).join(' → ') : m ? esc(memoName(L[0])) : M.itemSpace(w) === 'scrap' ? '위젯을 여기에 끌어다 놓거나, 눌러서 링크 · 그림 · 문서를 이어 붙여요' : '영상 위젯을 여기에 끌어다 놓거나, 눌러서 링크를 이어 붙여요'}</div>`;
    const th = $('.vb-th', b);
    if (first && isVid(first)) th.style.setProperty('--vh', String(hue(first.vid)));
    else if (first && first.kind === 'link') Scrap.wireLth(th, first);   // 대표 그림이 안 오면 사이트 띠로
    else if (first && first.kind === 'image' && !Scrap.cached(first.blob)) Scrap.blob(first.blob).then(d => { if (!d || !e.isConnected) return; const cw = S.items[w.id]; if (cw) { e.dataset.sig = ''; paintWidget(e, cw); } });
  }

  /* ---------- 끌어 놓기 — 영상 위젯을 타래 위젯 위에(canvas.js 끌기가 부름) ---------- */
  function dropAt(cx, cy, self) { const hit = document.elementsFromPoint(cx, cy).map(x => x.closest && x.closest('#st-inner .wbw.k-tarae')).find(x => x && x !== self); return hit && isTr(S.items[hit.dataset.wb]) ? hit : null; }
  function markDrop(te) {   // 진한 테 + 머리 위 알약 ‘‘이름’에 이어 붙이기’(그룹에 넣기 알약 .wbin과 같은 결)
    $$('#st-inner .wbw.k-tarae.drop').forEach(x => { if (x !== te) x.classList.remove('drop'); });
    let pl = $('#st-inner .vb-trpill');
    if (!te) { if (pl) pl.remove(); return; }
    te.classList.add('drop');
    const band = te.closest('.secband'); if (!band) return;
    if (!pl || pl.parentElement !== band) { if (pl) pl.remove(); pl = el('<span class="wbin vb-trpill" aria-hidden="true"></span>'); band.appendChild(pl); }
    pl.textContent = `‘${short(nameOf(S.items[te.dataset.wb]), 16)}’에 이어 붙이기`;
    const r = te.getBoundingClientRect(), q = band.getBoundingClientRect();
    pl.style.left = (r.left + r.width / 2 - q.left - band.clientLeft) + 'px'; pl.style.top = (r.top - q.top - band.clientTop) + 'px';
  }
  // 영상 위젯 → 그 타래의 마지막 장(되돌리기 한 번). 이미 그 타래에 있는 영상이면 제자리 + 알림의 ‘그래도 넣기’(false)
  function absorb(wid, tid, force) {   // v4.3 링크 · 그림 · 문서 · 파일 위젯도(같은 영상 알림은 영상만)
    const w = S.items[wid], tw = S.items[tid]; if (!canJoin(w) || !isTr(tw)) return false;
    const L = line(tid), N = L.filter(isNum), dup = isVid(w) ? L.find(p => isVid(p) && p.vid === w.vid) : null;
    if (dup && !force) { U.toast(`이미 이 타래의 ${numOf(L, dup.id)}장이에요`, 6000, { label: '그래도 넣기', fn: () => absorb(wid, tid, true) }); return false; }
    if (typeof Docs !== 'undefined' && Docs.textLive === wid) Docs.stopText();
    const ids = L.map(p => p.id).concat(wid);
    tx('타래에 이어 붙이기', put => { put('items', wid, asPage(w, tid, L.length ? L[L.length - 1].id : null)); relink(put, ids); }, { quiet: true });
    if (Canvas.V.sel === wid) Canvas.select(null);
    const nm = short(Canvas.title(w));
    U.toast(`‘${nm}’ → ‘${short(nameOf(tw), 14)}’ ${N.length + 1}장째`, 6000, [{ label: '타래 열기', fn: () => open(tid, wid) }, { label: '되돌리기', fn: undo }]);
    requestAnimationFrame(() => { const te = Canvas.elOf(tid); if (te) Canvas.flash(te); });
    return true;
  }
  // 위젯 메뉴 ‘타래로 이어 붙이기’ — 그 위젯이 그 자리에서 1장 · 이름 = 그 위젯 제목 · 창이 열리고 이어 붙이기 칸(v4.3 링크 · 그림 · 문서 · 파일도)
  function fromWidget(wid) {
    const w = S.items[wid]; if (!canJoin(w)) return null;
    const tid = uid('w');
    const T = { kind: 'tarae', zone: w.zone, x: w.x || 0, y: w.y || 0, w: Math.max(240, w.w || SIZE.w), h: SIZE.h, z: w.z || 0, hidden: !!w.hidden, name: String(isVid(w) ? (w.title || '') : ptitle(w)).slice(0, 200), createdAt: Date.now(), by: Store.uid || null };
    if (w.group) T.group = w.group;
    tx('타래 만들기', put => { put('items', tid, T); put('items', wid, asPage(w, tid, null)); }, { quiet: true });
    if (Canvas.V.sel === wid) Canvas.V.sel = null;
    requestAnimationFrame(() => Canvas.select(tid, false));
    U.toast(isVid(w) ? '타래를 만들었어요 — 이 영상이 1장 · 다음 영상은 창 아래에서 이어 붙여요' : `타래를 만들었어요 — ${kGa(w.kind)} 1장 · 다음 장은 창 아래에서 이어 붙여요`, 4200, { label: '되돌리기', fn: undo });
    open(tid, null, { add: true });
    return tid;
  }

  /* ---------- 장 손놀림(되돌리기 한 번씩) ---------- */
  // 같은 영상이 이미 이 타래에 있으면 알려 주고 건너뜀 — 알림의 ‘그래도 넣기’로 넣을 수는 있음(작가 12/9 13:51 ‘같은 영상이 이미 있으면 알려 주세요 · 확인 버튼 누르면 넣는 게 가능은 하게’)
  function addPages(tid, entries, o = {}) {
    const tw = S.items[tid]; if (!isTr(tw)) return null;
    const L = line(tid), at = new Map(L.filter(isVid).map(p => [p.vid, numOf(L, p.id)])), ids = L.map(p => p.id), added = [], dupE = [], fresh = [], seen = new Set();   // 같은 영상은 영상 장끼리(v4.3 번호는 메모가 아닌 장 전부)
    entries.forEach(e => { if (!e) return; if (e.lk) { if (e.url) fresh.push(e); return; } if (!e.vid) return; if (!o.force && (at.has(e.vid) || seen.has(e.vid))) { dupE.push(e); return; } seen.add(e.vid); fresh.push(e); });   // v4.3 e.lk = 유튜브가 아닌 링크(스크랩존 타래)
    const boxIds = (o.boxIds || []).filter(b => S.box[b]);
    const again = dupE.length ? { label: '그래도 넣기', fn: () => addPages(tid, dupE, { force: true }) } : null;
    const dupMsg = dupE.length === 1 ? (at.has(dupE[0].vid) ? `이미 이 타래의 ${at.get(dupE[0].vid)}장이에요` : '같은 영상이 두 번 들어 있어요') : `이미 이 타래에 있는 영상 ${dupE.length}개`;
    if (!fresh.length && !boxIds.length) { if (again) U.toast(dupMsg, 6000, again); return null; }
    tx('타래에 이어 붙이기', (put, del) => {
      fresh.forEach((e, k) => { const id = uid('w'), pv = ids.length ? ids[ids.length - 1] : null; put('items', id, e.lk ? linkPage(e, tid, pv, k) : pageOf(e, tid, pv, k)); ids.push(id); added.push(id); });
      relink(put, ids);
      boxIds.forEach(b => del('box', b));   // 상자에서 고른 것은 상자에서 빠짐(같은 되돌리기)
    }, { quiet: true });
    const parts = []; if (added.length) parts.push(`${added.length}장을 이어 붙였어요 — ‘${short(nameOf(tw), 14)}’`); if (again) parts.push(added.length ? `이미 있는 ${dupE.length}개는 건너뜀` : dupMsg);
    const acts = [again, { label: '되돌리기', fn: undo }].filter(Boolean);
    U.toast(parts.join(' · ') || '상자에서 뺐어요', acts.length > 1 ? 8000 : 3200, acts.length > 1 ? acts : acts[0]);
    if (typeof YTAPI !== 'undefined' && added.length) YTAPI.fillSoon();
    if (typeof Box !== 'undefined' && boxIds.length) Box.render();
    if (cur && !cur.closed && cur.tid === tid && added.length) { const W = cur; requestAnimationFrame(() => requestAnimationFrame(() => { if (!W.closed && W.body) W.body.scrollTop = W.body.scrollHeight; })); }
    return { added, dup: dupE.map(e => e.vid) };
  }
  // 링크들(재생목록은 유튜브에 물어 펼침) → 장
  function addEntries(tid, entries, o = {}) {
    const lists = entries.filter(e => e.kind === 'playlist' && typeof YTAPI !== 'undefined' && YTAPI.ok());
    const now = entries.filter(e => !lists.includes(e));
    if (now.length || (o.boxIds && o.boxIds.length)) addPages(tid, now, o);
    if (lists.length) {
      U.toast(lists.length === 1 ? '재생목록을 읽는 중…' : `재생목록 ${lists.length}개를 읽는 중…`, 2500);
      YT.expand(lists).then(x => { if (x.entries.length) addPages(tid, x.entries); x.lists.filter(l => l.failed).forEach(() => U.toast('재생목록을 읽지 못했어요 — 비공개 목록이면 ‘일부 공개’로 바꾸거나 담기 단추로', 4500)); });
    }
  }
  function movePage(tid, pid, anchor) {   // anchor = 이 장 뒤에(null = 맨 앞)
    const L = line(tid), ids = L.map(p => p.id).filter(id => id !== pid); const at = anchor ? ids.indexOf(anchor) + 1 : 0; if (anchor && at === 0) return;
    ids.splice(at, 0, pid); if (ids.join() === L.map(p => p.id).join()) return;
    const memo = isMemo(S.items[pid]);
    tx(memo ? '메모 옮기기' : '장 옮기기', put => relink(put, ids), { quiet: true });
    const n = ids.slice(0, at + 1).filter(id => isNum(S.items[id])).length;   // v4.1 메모는 번호 없음(v4.3 링크 · 그림 · 문서 · 파일 장은 셈)
    U.toast(memo ? '메모를 옮겼어요' : `장을 옮겼어요 — 이제 ${n}장`, 3200, { label: '되돌리기', fn: undo });
  }
  async function removePage(pid) {
    const p0 = S.items[pid]; if (!isPage(p0)) return;
    if (typeof Docs !== 'undefined' && Docs.textLive === pid) await Docs.stopText();   // v4.1 쓰던 메모는 저장한 뒤에
    const p = S.items[pid]; if (!isPage(p)) return; const L = line(p.tarae), ids = L.map(q => q.id).filter(id => id !== pid);
    tx(isMemo(p) ? '메모 지우기' : '장 지우기', (put, del) => { del('items', pid); relink(put, ids); }, { quiet: true });
    const nm = short(pname(p)); U.toast(isMemo(p) ? `${memoSaid(p)} 지웠어요` : `${numOf(L, pid)}장 ‘${nm}’${eulOf(nm)} 지웠어요`, 3600, { label: '되돌리기', fn: undo });
  }
  const RN = { video: ['영상 제목', '제목', 'title'], link: ['링크 제목', '제목', 'title'], image: ['그림 이름', '이름', 'name'], file: ['파일 이름', '이름', 'name'], doc: ['문서 이름', '이름', 'name'] };   // v4.3 판의 이름 바꾸기와 같은 칸
  async function renamePage(pid) {
    const p = S.items[pid]; if (!isPage(p) || !isNum(p)) return; const K = RN[p.kind];
    const v = await U.prompt(K[0], K[1], p.kind === 'link' ? Scrap.title(p) : (p[K[2]] || '')); if (v == null) return;
    const c = S.items[pid]; if (!isPage(c) || v === (c[K[2]] || '')) return;
    tx(isVid(c) ? '장 제목 바꾸기' : `장 ${K[1]} 바꾸기`, put => put('items', pid, Object.assign({}, c, isVid(c) ? { title: v, tguess: false } : { [K[2]]: v })), { quiet: true });   // 영상은 비우면 유튜브 제목이 다시 채워짐
  }
  // 판으로 꺼내기 — 다시 영상 위젯(같은 문서 · 메모 그대로)으로 타래 위젯 옆에. 타래가 그룹 안이면 그 그룹 안 타래 옆(상자는 다 보이게 커짐)
  async function takeOut(pid) {
    const p0 = S.items[pid]; if (!isPage(p0)) return;
    if (typeof Docs !== 'undefined' && Docs.textLive === pid) await Docs.stopText();   // v4.1 쓰던 메모는 저장한 뒤에
    const p = S.items[pid]; if (!isPage(p)) return; const tw = S.items[p.tarae]; if (!isTr(tw) || !S.zones[tw.zone]) return;
    const memo = isMemo(p);   // v4.1 메모 장 → 글 위젯(300 × 180 — ‘＋ 위젯 › 글 위젯’ 크기)
    const L = line(p.tarae), ids = L.map(q => q.id).filter(id => id !== pid), ww = p.w || 300, wh = p.h || (memo ? 180 : 268), g = M.liveGroup(tw);
    let at, gp = null;
    if (g) { const sp = spotInGroup(g, tw, ww, wh); at = { zone: tw.zone, x: sp.x, y: sp.y, z: M.topZin(g.id) + 1, group: g.id }; if (sp.w !== (g.w || 0) || sp.h !== (g.h || 0)) gp = Object.assign({}, g, { w: sp.w, h: sp.h }); }
    else { const sp = nextTo(tw, ww, wh); at = { zone: tw.zone, x: sp.x, y: sp.y, z: M.topZ(tw.zone) + 1 }; }
    at.w = ww; at.h = wh;
    tx('판으로 꺼내기', put => { put('items', pid, asWidget(p, at)); relink(put, ids); if (gp) put('groups', g.id, gp); }, { quiet: true });
    const nm = short(ptitle(p));
    U.toast(memo ? `${memoSaid(p)} 글 위젯으로 꺼냈어요 — ‘${short(nameOf(tw), 14)}’ 옆` : `‘${nm}’${eulOf(nm)} 판으로 꺼냈어요 — ‘${short(nameOf(tw), 14)}’ 옆`, 8000, [{ label: '가서 보기', fn: () => { if (cur && !cur.closed) cur.done(null); Canvas.goTo(pid); } }, { label: '되돌리기', fn: undo }]);
  }
  const s8 = v => Math.round(v / 8) * 8;
  function nextTo(tw, ww, wh) {   // 타래 오른쪽(같은 높이) → 아래 → 왼쪽 → 가까운 빈 곳(겹친 종이 10px도 비킴 · 판 폭 안)
    const cv = $('#st-canvas'), right = Math.max(ww + 40, (cv ? cv.clientWidth : 1240) - 40);
    const rects = Canvas.takenOf(tw.zone, null), B = { x: tw.x || 0, y: tw.y || 0, w: (tw.w || SIZE.w) + 10, h: (tw.h || SIZE.h) + 10 };
    const room = (x, y) => x + ww <= right && !rects.some(r => x < r.x + r.w + 16 && x + ww + 16 > r.x && y < r.y + r.h + 16 && y + wh + 16 > r.y);
    const cands = [{ x: B.x + B.w + 16, y: B.y }, { x: B.x, y: B.y + B.h + 16 }, ...(B.x - ww - 24 >= 0 ? [{ x: B.x - ww - 24, y: B.y }] : [])];
    for (const c of cands) { const x = s8(c.x), y = Math.max(8, s8(c.y)); if (room(x, y)) return { x, y }; }
    return Canvas.freeNear(tw.zone, ww, wh, { x: B.x, y: B.y + B.h + 16 });
  }
  function spotInGroup(g, tw, ww, wh) {   // 그룹 안 — 타래 오른쪽이 비었으면 거기(상자를 넓힘), 아니면 상자 안의 것 아래(Groups.groupSpot)
    const kids = M.membersOf(g.id).filter(w => !w.hidden).map(w => ({ x: w.x || 0, y: w.y || 0, w: (w.w || 300) + (w.kind === 'tarae' ? 10 : 0), h: (w.h || 180) + (w.kind === 'tarae' ? 10 : 0) }));
    const x = s8((tw.x || 0) + (tw.w || SIZE.w) + 26), y = s8(tw.y || 0);
    if (!kids.some(r => x < r.x + r.w + 16 && x + ww + 16 > r.x && y < r.y + r.h + 16 && y + wh + 16 > r.y)) return Object.assign({ x, y }, Groups.fitGroup(g, x, y, ww, wh));
    return Groups.groupSpot(g, ww, wh);
  }

  /* ---------- 장 메뉴(창 ⋯ · 창 우클릭 · 레이어 창 장 줄 · 전체 카드) ---------- */
  async function pageMenu(pid, x, y, from) {
    const p = S.items[pid]; if (!isPage(p)) return; if (isMemo(p)) return memoMenu(pid, x, y, from);
    const tid = p.tarae, L = line(tid);
    const items = [{ header: `${numOf(L, pid)}장 · ${short(ptitle(p), 22)}` }];
    if (from !== 'win') items.push({ id: 'open', label: '타래 창에서 보기', svg: 'tarae' });
    if (from === 'card') items.push({ id: 'go', label: '작업대의 타래 자리로', icon: 'move' });
    const K = p.kind, fok = K !== 'file' || Scrap.fileState(p) === 'ok';   // v4.3 장마다 판의 그 위젯 메뉴와 같은 열기
    if (K === 'video') items.push({ id: 'yt', label: '유튜브에서 보기', icon: 'out' });
    else if (K === 'link') items.push({ id: 'url', label: '열기(새 탭)', icon: 'out' }, { id: 'copy', label: '주소 복사', icon: 'copy' });
    else if (K === 'image') items.push({ id: 'view', label: '크게 보기', icon: 'full' });
    else if (K === 'file') items.push({ id: 'url', label: '열기(새 탭)', icon: 'out', dim: !fok }, { id: 'copy', label: '받는 주소 복사', icon: 'copy', dim: !fok });
    else if (K === 'doc') items.push({ id: 'doc', label: '문서 창으로 열기', icon: 'full' });
    items.push({ id: 'rename', label: `${(RN[K] || RN.video)[1]} 바꾸기`, icon: 'edit' }, { id: 'memo', label: '아래에 메모 끼우기', svg: 'memo' }, { id: 'out', label: '판으로 꺼내기', icon: 'ungroup', hint: '타래 위젯 옆에' }, 'sep', { id: 'del', label: '장 지우기', icon: 'trash', danger: true });
    const r = await U.menu(items, x, y);
    if (r === 'open') open(tid, pid);
    else if (r === 'go') Canvas.goTo(tid);
    else if (r === 'yt') { const c = S.items[pid]; if (c) window.open(c.url || `https://www.youtube.com/watch?v=${c.vid}`, '_blank', 'noopener'); }
    else if (r === 'url') { const c = S.items[pid]; if (c && c.url && (c.kind !== 'file' || Scrap.fileState(c) === 'ok')) window.open(c.url, '_blank', 'noopener'); }
    else if (r === 'copy') { const c = S.items[pid]; if (!c || !c.url || (c.kind === 'file' && Scrap.fileState(c) !== 'ok')) return; try { await navigator.clipboard.writeText(c.url); U.toast('주소를 복사했어요'); } catch (e) { U.prompt('주소', '주소', c.url); } }
    else if (r === 'view') Scrap.view(pid);
    else if (r === 'doc') openDoc(pid);
    else if (r === 'rename') renamePage(pid);
    else if (r === 'memo') addMemo(tid, pid);
    else if (r === 'out') takeOut(pid);
    else if (r === 'del') removePage(pid);
  }
  // v4.1 메모 장 메뉴(창 ⋯ · 창 우클릭 · 레이어 창 줄) — 판으로 꺼내기(글 위젯) · 메모 지우기
  async function memoMenu(pid, x, y, from) {
    const p = S.items[pid]; if (!isPage(p) || !isMemo(p)) return; const tid = p.tarae;
    const items = [{ header: `메모 · ${short(memoName(p), 22)}` }];
    if (from !== 'win') items.push({ id: 'open', label: '타래 창에서 보기', svg: 'tarae' });
    items.push({ id: 'out', label: '판으로 꺼내기', icon: 'ungroup', hint: '글 위젯으로' }, 'sep', { id: 'del', label: '메모 지우기', icon: 'trash', danger: true });
    const r = await U.menu(items, x, y);
    if (r === 'open') open(tid, pid);
    else if (r === 'out') takeOut(pid);
    else if (r === 'del') removePage(pid);
  }
  // v4.1 메모 끼우기 — after = 이 장 뒤에(없으면 맨 끝). 되돌리기 한 번 · 창(없으면 열고)에서 바로 씀(판의 ‘글 위젯 더하기’처럼 알림 없음)
  function addMemo(tid, after) {
    const tw = S.items[tid]; if (!isTr(tw)) return null;
    const L = line(tid), ids = L.map(p => p.id); let at = after ? ids.indexOf(after) + 1 : ids.length; if (at <= 0) at = ids.length;
    const id = uid('w'), t0 = Date.now();
    const doc = { kind: 'text', tarae: tid, prev: at ? ids[at - 1] : null, o: t0, name: '', body: '', createdAt: t0, by: Store.uid || null };
    ids.splice(at, 0, id);
    tx('메모 끼우기', put => { put('items', id, doc); relink(put, ids); }, { quiet: true });
    if (!cur || cur.closed || cur.tid !== tid) open(tid);
    const W = cur; if (W && !W.closed) draw(W);
    requestAnimationFrame(() => { if (!W || W.closed) return; focusPage(W, id, true); if (typeof Docs !== 'undefined') Docs.startText(id); });
    return id;
  }
  // v4.3 문서 장 — 타래 창을 닫고 문서 창(판 위 — 창이 겹치면 문서 창이 막 밑에 깔림) · 문서 창을 닫으면 타래 창의 그 장으로 돌아옴
  function openDoc(pid, fresh) {
    const p = S.items[pid]; if (!isPage(p) || p.kind !== 'doc' || typeof Docs === 'undefined') return;
    const tid = p.tarae; close();
    Docs.open(pid, { title: !!fresh, onClose: () => { if (isTr(S.items[tid]) && !isOpen() && !Docs.isOpen()) open(tid, S.items[pid] && S.items[pid].tarae === tid ? pid : null); } });
  }
  // v4.3 ‘새 문서’(스크랩존 타래 창 맨 아래) — 맨 끝에 문서 장 하나 · 문서 창을 열어 제목부터(＋ 위젯 › 문서와 같게)
  function addDoc(tid) {
    const tw = S.items[tid]; if (!isTr(tw) || typeof Docs === 'undefined') return null;
    const L = line(tid), ids = L.map(p => p.id), id = uid('w'), t0 = Date.now();
    const doc = { kind: 'doc', tarae: tid, prev: ids.length ? ids[ids.length - 1] : null, o: t0, w: Docs.W, h: Docs.H, name: '새 문서', dprev: '', chars: 0, styles: null, at: t0, createdAt: t0, by: Store.uid || null };
    ids.push(id);
    tx('문서 장 더하기', put => { put('items', id, doc); relink(put, ids); }, { quiet: true });
    Docs.seed(id, { blocks: [], chars: 0, at: t0 });
    openDoc(id, true);
    return id;
  }
  // v4.3 ‘그림 · 파일’ · 창에 붙여넣은 그림 · 파일 — 그림은 줄여서 그림 장, 그 밖의 것은 파일 장(올리는 중 막대 — 판의 파일 위젯과 같은 길) · 맨 끝에 차례대로
  function addFiles(tid, files) {
    const tw = S.items[tid]; if (!isTr(tw)) return; const list = [...(files || [])].filter(Boolean); if (!list.length) return;
    const zone = tw.zone, imgs = list.filter(f => Scrap.isImg(f)), rest = list.filter(f => !Scrap.isImg(f));
    const land = (docs, label, what) => {   // docs: 위젯 문서(판 자리 0,0) → 장(되돌리기 한 번)
      const t2 = S.items[tid]; if (!isTr(t2) || !docs.length) return [];
      const L = line(tid), ids = L.map(p => p.id), added = [], t0 = Date.now();
      tx(label, put => { docs.forEach((d, k) => { const id = d.id || uid('w'), pg = asPage(d.doc || d, tid, ids.length ? ids[ids.length - 1] : null); pg.o = t0 + k; put('items', id, pg); ids.push(id); added.push(id); }); relink(put, ids); }, { quiet: true });
      U.toast(`${what} ${added.length}장을 이어 붙였어요 — ‘${short(nameOf(t2), 14)}’`, 3600, { label: '되돌리기', fn: undo });
      if (cur && !cur.closed && cur.tid === tid) { const W = cur; requestAnimationFrame(() => requestAnimationFrame(() => { if (!W.closed && W.body) W.body.scrollTop = W.body.scrollHeight; })); }
      return added;
    };
    const up = fs => Scrap.addFiles(fs, zone, () => ({ x: 0, y: 0 }), (out, dup) => { if (out.length) land(out, '타래에 파일 더하기', '파일'); if (dup.length) U.toast(dup.length === 1 ? '이미 스크랩존에 있는 파일이에요 — 건너뜀' : `이미 있는 파일 ${dup.length}개는 건너뜀`, 3600); });
    if (rest.length) up(rest);
    if (imgs.length) Scrap.addImages(imgs, zone, { x: 0, y: 0 }, null, out => land(out, '타래에 그림 더하기', '그림'), bad => up(bad));   // 그림으로 못 읽은 것(heic 등)은 파일로
  }

  /* ---------- 타래 창 ---------- */
  let cur = null;   // 열린 창 { tid, d, done, root, body, line, closed, onPaste }
  function open(tid, focusPid, o = {}) {
    const tw = S.items[tid]; if (!isTr(tw)) return;
    if (cur && !cur.closed) { if (cur.tid === tid) { if (focusPid) focusPage(cur, focusPid); if (o.add) openAdd(cur, true); return; } cur.done(null); }
    const W = { tid, d: null, done: null, root: null, body: null, line: null, closed: false, onPaste: null, onKey: null };
    cur = W;
    const body = `<div class="trl vb-trl" data-id="${esc(tid)}"><div class="trl-head"><span class="trl-badge">${sv('')}</span><div class="trl-ht"><div class="trl-name vb-trn" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="타래 이름" data-ph="이름 없는 타래"></div><div class="trl-meta"><span class="trl-cnt"></span><span class="trl-where"></span></div></div></div><div class="trl-body"><ol class="trl-line"></ol></div></div>`;
    const shut = () => { if (W.closed) return; W.closed = true; if (W.onPaste) { document.removeEventListener('paste', W.onPaste, true); W.onPaste = null; } if (W.onKey) { document.removeEventListener('keydown', W.onKey); W.onKey = null; } if (cur === W) cur = null;
      const lid = typeof Docs !== 'undefined' ? Docs.textLive : null, lp = lid && S.items[lid]; if (lp && isMemo(lp) && lp.tarae === W.tid) Docs.stopText(); };   // v4.1 쓰던 메모는 저장하고 닫음
    U.dialog({ title: '타래', cls: 'modlg trl-dlg vb', body, cancel: false, ok: '닫기', focus: false, onMount: (d, done) => {
      W.d = d; W.done = v => { if (W.closed) return; shut(); done(v); }; W.root = $('.trl', d); W.body = $('.trl-body', d); W.line = $('.trl-line', d);
      wireWin(W); draw(W);
      if (focusPid) requestAnimationFrame(() => focusPage(W, focusPid));
      if (o.add) openAdd(W, true);
    } }).then(shut);   // 창의 X · 닫기 · Esc · 바깥 누르기
  }
  function sync() { if (cur && !cur.closed) draw(cur); }   // Canvas.render 끝에서(되돌리기 · 다른 기기 · 제목 채우기)
  function draw(W) {
    if (!W || W.closed || !W.line) return;
    const tw = S.items[W.tid]; if (!isTr(tw)) { W.done(null); return; }   // 타래가 없어졌으면(지움 · 만들기를 되돌림) 창도 닫음
    const nm = $('.vb-trn', W.root); if (document.activeElement !== nm && nm.textContent !== (tw.name || '')) nm.textContent = tw.name || '';
    const L = line(W.tid), tt = total(L);
    const nV = L.filter(isNum).length, nM = L.length - nV;   // v4.1 ‘n장 · 메모 m · 길이’(v4.3 n = 메모가 아닌 장 전부 · 길이는 영상 장만)
    $('.trl-cnt', W.root).innerHTML = L.length ? `<b>${nV ? `${nV}장` : `메모 ${nM}`}</b>${nV && nM ? ` · 메모 ${nM}` : ''}${tt ? ` · ${esc(tt)}` : ''}` : '<b>빈 타래</b>';
    $('.trl-where', W.root).textContent = whereOf(tw);
    const keep = new Map(); $$(':scope > .trl-pg', W.line).forEach(li => keep.set(li.dataset.pg, li));
    let add = $(':scope > .trl-add', W.line); if (!add) { add = addRow(W); W.line.appendChild(add); }
    let prev = null, vi = 0;   // vi = 장 번호(메모는 번호 없음)
    L.forEach(p => {
      let li = keep.get(p.id); keep.delete(p.id); if (li && (li.classList.contains('vb-tm') !== isMemo(p) || (!isMemo(p) && li.dataset.k !== p.kind))) { li.remove(); li = null; } if (!li) li = isMemo(p) ? memoEl(p.id) : pageEl(p.id, p.kind);
      const want = prev ? prev.nextElementSibling : W.line.firstElementChild; if (want !== li) W.line.insertBefore(li, want);
      if (isMemo(p)) paintMemo(li, p); else paintPage(li, p, vi++); prev = li;
    });
    keep.forEach(li => { if (typeof Docs !== 'undefined' && Docs.textLive === li.dataset.pg) Docs.stopText(); li.remove(); });   // v4.1 쓰던 메모가 빠지면(꺼냄 · 지움 · 되돌리기) 저장부터
    if (add.nextElementSibling) W.line.appendChild(add);
    paintAdd(W);
  }
  // 장 = 매듭(번호) + 종이(왼쪽 그림 칸 · 제목 · 메모 · 작은 줄). v4.3 링크 · 그림 · 문서 · 파일도 같은 종이 — 그림 칸만 그 위젯 얼굴(문서는 메모 칸 대신 첫 줄들이 그림 칸에)
  function pageEl(pid, kind = 'video') {
    const nm = (RN[kind] || RN.video)[1], memo = kind !== 'doc';
    const li = el(`<li class="trl-pg" data-pg="${esc(pid)}" data-k="${esc(kind)}"><span class="trl-knot" title="끌어서 차례 바꾸기"></span><article class="trl-sheet vb-k-${esc(kind)}"><a class="trl-cover vb-th" target="_blank" rel="noopener" draggable="false"></a><div class="trl-sh"><div class="trl-title trl-tpv" title="두 번 누르면 ${nm} 바꾸기"></div><button type="button" class="trl-more" aria-haspopup="menu">${ic('dots')}</button></div>${memo ? '<div class="trl-ed trl-pv vb-tmemo" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="메모"></div>' : ''}<div class="vb-meta"><span class="vb-ch"></span></div></article></li>`);
    const m = $('.vb-tmemo', li); let t = 0;   // 메모 — 판의 그 위젯 메모와 같은 칸(멈추면 · 나가면 저장 · 되돌리기 칸 없음)
    if (m) {
      const save = () => { clearTimeout(t); t = 0; const p = S.items[pid]; if (!isPage(p)) return; const v = m.textContent; if ((p.memo || '') === v) return; Store.write('items', pid, Object.assign({}, p, { memo: v })); };
      m.addEventListener('input', () => { clearTimeout(t); t = setTimeout(save, 600); });
      m.addEventListener('blur', save);
      m.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.preventDefault(); m.blur(); } ev.stopPropagation(); });   // Esc = 메모에서 나옴(창은 그대로) · Ctrl+Z는 글 칸 것
      m.addEventListener('paste', ev => ev.stopPropagation());
    }
    $('.trl-cover', li).addEventListener('dragstart', ev => ev.preventDefault());
    li.appendChild(insBtn());
    return li;
  }
  // v4.1 장 사이 실 위의 ＋(그 장에 손을 올리면 보임) — 누르면 바로 아래에 메모
  const insBtn = () => el(`<button type="button" class="vb-ins" data-a="ins" tabindex="-1" title="여기에 메모 끼우기" aria-label="여기에 메모 끼우기">${ic('plus')}</button>`);
  // v4.1 메모 장 — 작은 매듭(메모 그림) + 종이 한 장(판의 글 위젯과 같은 편집기 — docs.js fillText · paintText · startText). 종이 = data-wb(편집기가 이 id를 고침)
  function memoEl(pid) {
    const li = el(`<li class="trl-pg vb-tm" data-pg="${esc(pid)}"><span class="trl-knot vb-mk" title="끌어서 차례 바꾸기">${Icons.svg('memo', '')}</span><article class="trl-sheet vb-msheet" data-wb="${esc(pid)}"><button type="button" class="trl-more vb-mmore" aria-haspopup="menu" aria-label="메모 메뉴" title="메모 메뉴">${ic('dots')}</button><div class="wbw-b vb-mb"></div></article></li>`);
    li.appendChild(insBtn());
    const p = S.items[pid]; if (p && typeof Docs !== 'undefined') Docs.fillText($('.vb-msheet', li), p);
    return li;
  }
  function paintMemo(li, p) {
    const sh = $('.vb-msheet', li); if (sh && typeof Docs !== 'undefined') Docs.paintText(sh, p);
    const kn = $('.trl-knot', li), t = `메모 · ${short(memoName(p), 30)} — 끌어서 차례 바꾸기`; if (kn.title !== t) kn.title = t;
  }
  const elOf = id => (cur && !cur.closed && cur.line ? cur.line.querySelector(`.vb-msheet[data-wb="${CSS.escape(id)}"]`) : null);   // docs.js startText — 판에 없는 글(메모 장)의 종이
  function paintPage(li, p, i) {
    const K = p.kind || 'video', sig = JSON.stringify([i, K, ptitle(p), p.url, p.channel, p.name, sigOf(p), metaOf(p)]);
    if (li.dataset.sig !== sig) {
      li.dataset.sig = sig;
      $('.trl-knot', li).textContent = String(i + 1);
      const cv = $('.trl-cover', li);
      if (K === 'video') {
        const src = M.thumbSrc(p); cv.href = p.url || `https://www.youtube.com/watch?v=${p.vid}`; cv.title = '유튜브에서 보기(새 탭)';
        cv.innerHTML = (src ? `<img src="${esc(src)}" alt="" decoding="async" loading="lazy">` : `${Canvas.PLAY}<small>${esc(p.vid || '')}</small>`) + (p.dur ? `<span class="vb-dur">${esc(p.dur)}</span>` : '') + (p.kind2 && p.kind2 !== 'video' ? `<span class="vb-kind">${esc(YT.kindLabel(p.kind2))}</span>` : '');
        cv.classList.toggle('none', !src); cv.style.setProperty('--vh', String(hue(p.vid)));
      } else {   // v4.3 판의 그 위젯 그림 칸 그대로 — 링크 · 파일 = 새 탭(파일은 다 오른 뒤에) · 그림 = 크게 보기 · 문서 = 문서 창(wireWin)
        const fok = K === 'file' && Scrap.fileState(p) === 'ok' && p.url;
        if (K === 'link' && p.url) cv.href = p.url; else if (fok) cv.href = p.url; else cv.removeAttribute('href');
        cv.title = K === 'link' ? '열기(새 탭)' : K === 'file' ? (fok ? '열기(새 탭)' : '올리는 중이에요') : K === 'image' ? '크게 보기' : '문서 창으로 열기';
        cv.classList.remove('none'); cv.innerHTML = faceOf(p);
        if (K === 'image') { const ar = p.iw && p.ih ? p.iw / p.ih : p.ow && p.oh ? p.ow / p.oh : 16 / 9; cv.style.setProperty('--ar', String(Math.round(ar * 1000) / 1000)); }   // v4.3 나 — 그림 장은 종이 폭 가득 · 그 그림 비율대로(vbox.css)
        if (K === 'link') Scrap.wireLth(cv, p);
        else if (K === 'image' && !Scrap.cached(p.blob)) Scrap.blob(p.blob).then(d => { if (!li.isConnected) return; const c = S.items[p.id]; if (d && c) { li.dataset.sig = ''; paintPage(li, c, i); } else if (!d) cv.innerHTML = `<span class="vb-iload bad">${ic('image')}<small>그림을 불러오지 못했어요</small></span>`; });
      }
      $('.trl-title', li).textContent = ptitle(p);
      $('.trl-more', li).setAttribute('aria-label', `${i + 1}장 메뉴`);
      const meta = metaOf(p); $('.vb-ch', li).textContent = meta; $('.vb-meta', li).hidden = !meta;
    }
    const m = $('.vb-tmemo', li); if (m && document.activeElement !== m && m.textContent !== (p.memo || '')) m.textContent = p.memo || '';
  }
  // 맨 아래 ‘다음 영상 이어 붙이기’ — 누르면 링크 칸 + 상자에서 고르기
  // v4.3 붙여넣은 글 → 장 거리. 스크랩존 타래 = 아무 링크(유튜브는 영상 장 · 그 밖은 링크 장) · 영상함 타래 = 유튜브 링크만(전과 같음)
  const mixEnts = r => [...r.yt, ...r.links.map(l => Object.assign({ lk: true }, l))].map((e, k) => [e, k]).sort((a, b) => (a[0].i ?? 1e9 + a[1]) - (b[0].i ?? 1e9 + b[1])).map(x => x[0]);   // 글에 나온 차례대로(유튜브 · 링크 섞여도)
  const readEnts = (tid, text) => { if (!isScrap(tid)) return YT.read(text); return mixEnts(Scrap.readText(text, '', '', null)); };
  function addRow(W) {
    const sc = isScrap(W.tid);   // v4.3 스크랩존 타래 — ‘다음 장’ · 아무 링크 · ‘그림 · 파일’ · ‘새 문서’
    const li = el(`<li class="trl-add${sc ? ' vb-sc' : ''}"><span class="trl-knot add">${ic('plus')}</span><button type="button" class="trl-addb" data-a="add"${sc ? ' title="링크 칸 열기 — 창 어디서나 Ctrl+V로 붙여넣어도 돼요(유튜브는 영상 장)"' : ''}>${ic('plus')}<span>${sc ? '다음 장 — 링크 붙여넣기' : '다음 영상 이어 붙이기 — 링크 붙여넣기(Ctrl+V) · 상자에서 고르기'}</span></button><div class="vb-tradd" hidden><input class="vb-trin" type="text" inputmode="url" autocomplete="off" spellcheck="false" placeholder="${sc ? '링크를 붙여넣으세요 — 유튜브는 영상 장 · 여러 개도 한 번에' : '유튜브 링크를 붙여넣으세요 — 여러 개도 한 번에'}" aria-label="${sc ? '이어 붙일 링크' : '이어 붙일 유튜브 링크'}"><button type="button" class="ibtn" data-a="box">${Icons.svg('drawer', 'ic')}<span>상자에서 고르기</span><em class="n"></em></button></div>${sc ? `<button type="button" class="trl-addb vb-addx" data-a="up" title="그림은 그림 장 · 그 밖의 파일은 파일 장으로 맨 끝에 — 창에 바로 붙여넣어도(Ctrl+V)">${ic('image')}<span>그림 · 파일</span></button><button type="button" class="trl-addb vb-addx" data-a="doc" title="맨 끝에 새 문서 한 장 — 문서 창이 열려요">${Icons.svg('doc', 'ic')}<span>새 문서</span></button><input type="file" class="vb-trup" multiple hidden tabindex="-1" aria-hidden="true">` : ''}<button type="button" class="trl-addb vb-addm" data-a="memo" title="맨 아래에 메모 한 장">${Icons.svg('memo', 'ic')}<span>메모 이어 쓰기</span></button></li>`);   // v4.1 ‘메모 이어 쓰기’는 늘 맨 오른쪽(링크 칸을 열어도)
    const inp = $('.vb-trin', li);
    const take = text => { const ents = readEnts(W.tid, text); if (!ents.length) return false; addEntries(W.tid, ents); inp.value = ''; return true; };
    inp.addEventListener('paste', ev => { ev.stopPropagation(); const t = (ev.clipboardData || window.clipboardData).getData('text'); if (take(t)) ev.preventDefault(); });
    let it = 0; inp.addEventListener('input', () => { clearTimeout(it); it = setTimeout(() => { if (inp.value && YT.read(inp.value).length) take(inp.value); }, 400); });   // 치는 중에는 유튜브 링크만 저절로(아무 링크는 Enter · 붙여넣기 — 다 치기 전에 들어가지 않게)
    inp.addEventListener('keydown', ev => {
      ev.stopPropagation();   // Enter가 창을 닫지 않게 · Esc는 칸만 닫음
      if (ev.key === 'Enter') { ev.preventDefault(); const v = inp.value; if (!take(v) && v.trim()) U.toast(sc ? '링크가 아니에요 — https:// 로 시작하는 주소를 넣어 주세요' : '유튜브 링크가 아니에요 — youtube.com · youtu.be 주소를 넣어 주세요', 2800); }
      else if (ev.key === 'Escape') { ev.preventDefault(); openAdd(W, false); }
    });
    const fi = $('.vb-trup', li); if (fi) fi.addEventListener('change', () => { const fs = [...(fi.files || [])]; fi.value = ''; if (fs.length) addFiles(W.tid, fs); });
    return li;
  }
  function openAdd(W, on) {
    const li = W.line && $(':scope > .trl-add', W.line); if (!li) return;
    $('.trl-addb', li).hidden = !!on; $('.vb-tradd', li).hidden = !on;
    if (on) { paintAdd(W); if (!touch()) setTimeout(() => { const i = $('.vb-trin', li); if (i && !W.closed) i.focus({ preventScroll: false }); }, 60); }
    else { const b = $('.trl-addb', li); if (b) b.focus({ preventScroll: true }); }
  }
  function paintAdd(W) {
    const li = W.line && $(':scope > .trl-add', W.line); if (!li) return; const n = M.boxRows().length, b = $('[data-a="box"]', li);
    $('.n', b).textContent = n ? String(n) : ''; b.disabled = !n; b.title = n ? `상자의 영상 ${n}개에서 골라 이어 붙여요` : '상자가 비었어요';
  }
  async function pickFromBox(tid) {
    const rows = M.boxRows(); if (!rows.length) { U.toast('상자가 비었어요 — 유튜브 링크를 상자에 붙여넣으면 여기서 고를 수 있어요', 3200); return; }
    const sel = [];
    const body = `<div class="vb-bxp" role="list">${rows.map(r => { const src = M.thumbSrc(r); return `<button type="button" class="vb-bxr" data-id="${esc(r.id)}" aria-pressed="false" role="listitem"><span class="vb-th${src ? '' : ' none'}" style="--vh:${hue(r.vid)}">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : Canvas.PLAY}${r.dur ? `<span class="vb-dur">${esc(r.dur)}</span>` : ''}</span><span class="vb-bxt"><b>${esc(r.title || `제목 없음 · ${r.vid}`)}</b><span>${esc(r.channel || '')}</span></span><i class="vb-bxn" aria-hidden="true"></i></button>`; }).join('')}</div>`;
    const ok = await U.dialog({ title: '상자에서 고르기', text: '누른 차례대로 이어 붙여요 — 고른 것은 상자에서 빠져요', cls: 'vb-bxdlg', body, ok: '이어 붙이기', focus: false, onMount: d => {
      const okb = $('.dlg-ft .primary', d);
      const paint = () => { $$('.vb-bxr', d).forEach(b => { const k = sel.indexOf(b.dataset.id); b.setAttribute('aria-pressed', String(k >= 0)); b.classList.toggle('on', k >= 0); $('.vb-bxn', b).textContent = k >= 0 ? String(k + 1) : ''; }); okb.disabled = !sel.length; okb.textContent = sel.length ? `${sel.length}개 이어 붙이기` : '이어 붙이기'; };
      $('.vb-bxp', d).addEventListener('click', ev => { const b = ev.target.closest('.vb-bxr'); if (!b) return; const id = b.dataset.id, k = sel.indexOf(id); if (k >= 0) sel.splice(k, 1); else sel.push(id); paint(); });
      paint();
    } });
    if (!ok || !sel.length || !isTr(S.items[tid])) return;
    const ents = sel.map(id => S.box[id]).filter(Boolean).map(b => ({ vid: b.vid, kind: b.kind || 'video', url: b.url, title: b.title || '', tguess: !!b.tguess, channel: b.channel || '', dur: b.dur || '', thumb: b.thumb || null }));
    addEntries(tid, ents, { boxIds: sel });
  }
  function focusPage(W, pid, soft) {   // soft(v4.1 막 끼운 메모) — 다 보이면 그대로, 가려졌으면 보이는 만큼만 굴림 · 반짝임 없음
    const li = W.line && W.line.querySelector(`.trl-pg[data-pg="${CSS.escape(pid)}"]`); if (!li) return;
    const br = W.body.getBoundingClientRect(), r = li.getBoundingClientRect();
    if (soft) { if (r.top < br.top + 8) W.body.scrollTop += r.top - br.top - 12; else if (r.bottom > br.bottom - 8) W.body.scrollTop += Math.min(r.bottom - br.bottom + 24, r.top - br.top - 12); return; }
    W.body.scrollTop += r.top - br.top - 12;
    li.classList.remove('vb-flash'); void li.offsetWidth; li.classList.add('vb-flash'); setTimeout(() => li.classList.remove('vb-flash'), 1700);
  }
  function wireWin(W) {
    W.line.addEventListener('click', ev => {
      const a = ev.target.closest('[data-a]');
      if (a && W.line.contains(a) && /^(add|box|memo|ins|up|doc)$/.test(a.dataset.a || '')) {
        const k = a.dataset.a; if (k === 'add') openAdd(W, true); else if (k === 'box') pickFromBox(W.tid); else if (k === 'memo') addMemo(W.tid);
        else if (k === 'up') { const fi = $('.vb-trup', W.line); if (fi) fi.click(); }   // v4.3 그림 · 파일
        else if (k === 'doc') addDoc(W.tid);   // v4.3 새 문서
        else { const li = a.closest('.trl-pg'); if (li) addMemo(W.tid, li.dataset.pg); }   // v4.1 장 사이 ＋ = 그 장 바로 아래에 메모
        return;
      }
      const cv = ev.target.closest('.trl-cover'); if (cv && W.line.contains(cv)) {   // v4.3 그림 칸 — 그림은 크게 보기 · 문서는 문서 창 · 다 오르지 않은 파일은 그대로(영상 · 링크 · 파일은 새 탭 — a href)
        const li = cv.closest('.trl-pg'), p = li && S.items[li.dataset.pg]; if (!p) return;
        if (p.kind === 'image') { ev.preventDefault(); Scrap.view(p.id); }
        else if (p.kind === 'doc') { ev.preventDefault(); openDoc(p.id); }
        else if (p.kind === 'file' && Scrap.fileState(p) !== 'ok') ev.preventDefault();
        return;
      }
      const more = ev.target.closest('.trl-more'); if (more) { const li = more.closest('.trl-pg'), r = more.getBoundingClientRect(); pageMenu(li.dataset.pg, Math.max(8, r.right - 230), r.bottom + 4, 'win'); }
    });
    W.line.addEventListener('dblclick', ev => { const t = ev.target.closest('.trl-title'); const li = t && t.closest('.trl-pg'); if (li) renamePage(li.dataset.pg); });
    W.line.addEventListener('contextmenu', ev => { const li = ev.target.closest('.trl-pg'); if (!li || ev.target.closest('.vb-tmemo')) return; if (typeof Docs !== 'undefined' && Docs.textLive === li.dataset.pg && ev.target.closest('.wbw-b')) return; ev.preventDefault(); pageMenu(li.dataset.pg, ev.clientX, ev.clientY, 'win'); });   // v4.1 쓰는 중인 메모 글 위는 브라우저 메뉴(맞춤법 등)
    wireMove(W);
    // 창 어디서나 Ctrl+V = 이어 붙이기(글 칸 · 링크 칸은 제 것) — 창이 맨 위일 때만(그 위에 다른 창이 떠 있으면 그 창 것)
    W.onPaste = ev => {
      if (W.closed) return; const bds = $$('.backdrop').filter(x => !x.hidden); if (bds[bds.length - 1] !== W.d.parentElement) return;
      const t = ev.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''))) return;
      ev.preventDefault(); ev.stopPropagation();
      const dt = ev.clipboardData || window.clipboardData;
      if (isScrap(W.tid)) {   // v4.3 스크랩존 타래 — 아무 링크 · 그림 · 파일(판에 붙여넣을 때와 같은 읽기 — Scrap.read)
        const r = Scrap.read(dt), fs = [...r.files, ...(r.uploads || [])], ents = mixEnts(r);
        if (!fs.length && !ents.length) { U.toast(r.text ? '링크 · 그림 · 파일을 붙여넣어 주세요 — 글은 ‘메모 이어 쓰기’로' : '붙여넣을 것이 없어요', 2800); return; }
        if (ents.length) addEntries(W.tid, ents);
        if (fs.length) addFiles(W.tid, fs);
        return;
      }
      const text = dt.getData('text'), ents = YT.read(text);
      if (!ents.length) { U.toast(text.trim() ? '유튜브 링크가 아니에요 — 유튜브 영상 주소를 붙여넣어 주세요' : '붙여넣을 링크가 없어요', 2800); return; }
      addEntries(W.tid, ents);
    };
    document.addEventListener('paste', W.onPaste, true);
    // v4.1 메모를 쓰는 중의 Esc — 편집기가 쓰지 않은 Esc(블록 고르기 · 꾸밈 막대 · / 메뉴를 다 닫은 뒤)는 쓰기만 마침, 창은 그대로(창의 Esc보다 먼저 — 창을 연 박자에 달아 둠)
    W.onKey = ev => {
      if (ev.key !== 'Escape' || ev.defaultPrevented || ev.isComposing || W.closed) return;
      const lid = typeof Docs !== 'undefined' ? Docs.textLive : null; if (!lid || !elOf(lid)) return;
      if (document.querySelector('.pick, body > .menu')) return; const bds = $$('.backdrop').filter(x => !x.hidden); if (bds[bds.length - 1] !== W.d.parentElement) return;
      ev.preventDefault(); ev.stopImmediatePropagation(); Docs.stopText();
    };
    document.addEventListener('keydown', W.onKey);
    // 이름 — 그 자리에서(Enter · 나가면 저장 — 되돌리기 한 번 · Esc = 그만두기)
    const nm = $('.vb-trn', W.root);
    nm.addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); nm.blur(); } else if (ev.key === 'Escape') { ev.preventDefault(); const tw = S.items[W.tid]; nm.textContent = tw ? tw.name || '' : ''; nm.blur(); } });
    nm.addEventListener('paste', ev => ev.stopPropagation());
    nm.addEventListener('blur', () => { const tw = S.items[W.tid]; if (!isTr(tw)) return; const v = nm.textContent.replace(/\s+/g, ' ').trim().slice(0, 200); if (v === (tw.name || '')) { if (nm.textContent !== v) nm.textContent = v; return; } tx('타래 이름', put => put('items', W.tid, Object.assign({}, tw, { name: v })), { quiet: true }); });
  }
  // 매듭(번호 동그라미)을 7px 넘게 끌면 장 옮기기 — 이름표가 손을 따라오고 놓을 자리에 선 · 창 위아래 끝에서 저절로 굴림 · Esc = 그만두기(작가 tarae.js wireMove 그대로)
  function wireMove(W) {
    W.line.addEventListener('pointerdown', ev => {
      const kn = ev.target.closest('.trl-knot'), li = kn && kn.closest('.trl-pg'); if (!li || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
      const L = line(W.tid); if (L.length < 2) return;
      const pid = li.dataset.pg, i0 = L.findIndex(q => q.id === pid); if (i0 < 0) return;
      ev.preventDefault();
      const Q = L.filter(q => q.id !== pid), sx = ev.clientX, sy = ev.clientY, pointer = ev.pointerId;
      const pgEl = id => W.line.querySelector(`.trl-pg[data-pg="${CSS.escape(id)}"]`);
      let on = false, ghost = null, dl = null, tgt = null, raf = 0, pt = { x: sx, y: sy };
      const find = () => {   // 놓을 자리 — 0 = 맨 앞, k = Q[k-1] 뒤. 제자리 · 창 밖은 없음
        const br = W.body.getBoundingClientRect(); if (pt.x < br.left - 40 || pt.x > br.right + 40 || pt.y < br.top - 40 || pt.y > br.bottom + 40) return null;
        let g = Q.length; for (let k = 0; k < Q.length; k++) { const e = pgEl(Q[k].id); if (!e) continue; const r = e.getBoundingClientRect(); if (pt.y < r.top + Math.min(r.height / 2, 60)) { g = k; break; } }
        return g === i0 ? null : g;
      };
      const paint = () => {
        if (!dl) return; if (tgt == null || !Q.length) { dl.hidden = true; return; }
        const lr = W.line.getBoundingClientRect(), e = pgEl(Q[Math.min(tgt, Q.length - 1)].id); if (!e) { dl.hidden = true; return; }
        const r = e.getBoundingClientRect(), y = tgt < Q.length ? r.top - lr.top - 10 : r.bottom - lr.top - 10, sr = ($('.trl-sheet', li) || li).getBoundingClientRect();
        dl.hidden = false; dl.style.left = Math.round(sr.left - lr.left) + 'px'; dl.style.width = Math.round(sr.width) + 'px'; dl.style.top = Math.round(y) + 'px'; dl.style.height = '3px';
      };
      const placeGhost = () => { if (ghost) { ghost.style.left = pt.x + 'px'; ghost.style.top = pt.y + 'px'; } };
      const tick = () => { raf = requestAnimationFrame(() => { if (!on) return; const br = W.body.getBoundingClientRect(); let v = 0; if (pt.y < br.top + 48) v = -Math.ceil((br.top + 48 - pt.y) / 4); else if (pt.y > br.bottom - 48) v = Math.ceil((pt.y - (br.bottom - 48)) / 4); if (v) { const was = W.body.scrollTop; W.body.scrollTop += Math.max(-24, Math.min(24, v)); if (W.body.scrollTop !== was) { tgt = find(); paint(); } } tick(); }); };
      const start = () => {
        on = true; li.classList.add('trl-mv'); document.documentElement.classList.add('tdragging');
        const p = L[i0]; ghost = el(`<div class="drag-ghost over-pick vb-trghost" aria-hidden="true">${isMemo(p) ? Icons.svg('memo', 'ic') : sv('ic')}<span>${esc(isMemo(p) ? `메모 — ${short(memoName(p), 18)}` : `${numOf(L, pid)}장 — ${short(ptitle(p), 18)}`)}</span></div>`); document.body.appendChild(ghost); placeGhost();   // v4.0.2 over-pick = 창(어두운 막) 위에 — 전엔 막 밑에 그려져 창 너머 캔버스에서 움직이는 것처럼 보임(작가 12/9 14:32 검수 3)
        dl = el('<div class="dropline trl-dl" aria-hidden="true" hidden></div>'); W.line.appendChild(dl); tick();
      };
      const cleanup = () => { on = false; cancelAnimationFrame(raf); if (ghost) ghost.remove(); if (dl) dl.remove(); ghost = dl = null; li.classList.remove('trl-mv'); document.documentElement.classList.remove('tdragging'); };
      const stop = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); document.removeEventListener('keydown', key, true); };
      const move = e => { if (e.pointerId !== pointer) return; pt = { x: e.clientX, y: e.clientY }; if (!on) { if (Math.hypot(pt.x - sx, pt.y - sy) < 7) return; start(); } e.preventDefault(); placeGhost(); tgt = find(); paint(); };
      const end = e => { if (e.pointerId !== pointer) return; stop(); if (!on) return; const g = e.type === 'pointerup' ? tgt : null; cleanup(); if (U.dragEnded) U.dragEnded(); if (g == null || W.closed) return; movePage(W.tid, pid, g === 0 ? null : Q[g - 1].id); };
      const key = e => { if (e.key !== 'Escape' || !on) return; e.preventDefault(); e.stopPropagation(); stop(); cleanup(); };
      document.addEventListener('pointermove', move, { passive: false }); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end); document.addEventListener('keydown', key, true);
    });
  }
  const isOpen = tid => !!(cur && !cur.closed && (!tid || cur.tid === tid));
  const close = () => { if (cur && !cur.closed) cur.done(null); };
  const fromVideo = fromWidget;   // v4 이름(예전 부름)
  return { SIZE, isTr, isPage, isMemo, isNum, canJoin, memoName, countText, vids, pages, ptitle, nameOf, line, raw, total, coverOf, clonePages, addMemo, memoMenu, elOf, close, fillWidget, paintWidget, dropAt, markDrop, absorb, fromWidget, fromVideo, addPages, addEntries, addDoc, addFiles, openDoc, movePage, removePage, renamePage, takeOut, pageMenu, open, sync, isOpen, pickFromBox };
})();
