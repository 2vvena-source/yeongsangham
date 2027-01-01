/* ============================================================
   app.js · 영상함 틀 — 위 띠(탭 · 저장 점 · 설정) · 주소 줄 · 차례(대분류 구분선 › 소분류 타일 · 공용: 타임라인 · 사전 · 돌아보기 · 휴지통) · 작업대 · 상자 · 레이어 창 · 안내
     v12.0(책 — 원문은 설계서): 오른쪽 탭은 그룹 · 쪽은 책 아래 번호로(leaf.js — 새 파일) · 목차의 아래 탭은 책갈피(toc.js) · 그림과 쪽지의 꾸밈은 우클릭에서(zine.js) · 적은 시각은 1분 뒤부터 AM/PM(thread.js) · 적어 둠의 상세에서도 뒤에 붙인 쪽까지(book.js)
     v11.0(책 — 원문은 설계서): 상세 = 그 아이디어(퀘스트 …)의 첫 쪽(book.js · bview.js — 한 줄 요약 · 할 것들 · 막메모) · 타래를 쪽에 넣는 조각으로(thread.js — 새 파일. 모양 다섯 · 토막 사이에 그림 · 표) · 어느 책의 어느 목록에서나 [목차 | 상세](toc.js — 새 파일. 한 장이 한 탭 · 그룹 · 끌기) · 책의 글 어디서나 노션처럼 치기(fmt.js — 구분선 · 목록 · 번호 · 할 일 · 접은글 · 인용 · / · 굵게 …) · 구상 노트의 셋째 단계는 ‘보관’ · 상세 종이와 [어디에 둘까](place.js)는 걷음
     v10.2(v10 · v10.1 검수에서 나온 것 — 작가 12/27 22:59): ‘쪽 삭제도 가능하게 · 반쪽씩 · 우측의 목록에서 우클릭으로’ → 왼쪽만(백지로) · 오른쪽만 · 두 쪽 다(book.js tear · tabMenu — 쪽 우클릭 · ⋯ · 편집 띠 · 색인 우클릭) · ‘파란 선을 좀 더 예쁘게’ → 가는 선 하나 + 작은 마름모(vbox.css · zine.js) · ‘[어디에 둘까]가 어디인지? 상세 하단의 [키우기] 버튼 다른데로도’ → 어느 씨앗의 [상세]에도 네 단계와 [어디에 둘까](bview.js) · ‘알림이 안뜸’ → 단계가 바뀔 때마다 알림 · 알림은 넘기는 줄 오른쪽 빈 곳에 · ‘누가 또 사이트 들어올 가능성은? 확인할 수 있는 방법’ → 톱니 › 이 영상함을 연 기기(seen.js — 새 파일)
     v10.1(책 다듬기 6단계 — 작가 ‘편집, 서식 등은 우리 사이트에 있는 편집 기능 넣어 주시기 바랍니다(글자 색, 폰트 꾸미기 등등)’): 책의 글을 긁으면 문서 창과 같은 꾸밈 막대 — 글자 모양 · 제목 크기 · 글꼴 · 가+ 가− · 글자색 · 형광(색상 선택기) · 링크 · 지우기 · 단축키(fmt.js — 새 파일). 틀의 글 칸에도 바로([서식 쓰기]는 없앰 · book.js의 fh) · 칸에도 글자 크기 · 줄 맞춤 · 두 단 · 첫 글자 크게 · 큰 제목을 ‘크게’로 하면 오히려 작아지던 것
     v10.0(책 짜임을 새로 — 작가 12/27 15:51 ‘기본적으로 백지에서 시작 · 장마다 새로 모양 짜야 함 · 대신 저장해 둔 프리셋 같은 걸로 쉽게 시작 · 프리셋을 탭 / 그룹으로 추가 · 편집 · 삭제 · 순서 바꾸기 · 우클릭하면 클릭 위치 인식해서 요소 추가 · 한 번에 자리 옮기거나 삭제 · 페이지 추가할 때 이전 페이지 복제’ · 18:35 설계 그림 다섯 통과): 쪽마다 제 짜임 · 백지 · 앞 쪽 복제(book.js) · 프리셋 보관함(preset.js — 새 파일) · 누른 자리에 넣기 · 여럿 고르기(zine.js) · 새 책 고르기를 실제 펼침으로
          + 작가 12/27 19:50 ‘[어디에 둘까] 위치할 페이지 미리보기가 크게 · 배치를 직관적으로’ → 진짜 쪽에서 글이 놓인 모습을 보며(place.js — 새 파일) · ‘적어둠으로 바꾸려하면 아예 글이 사라지는 것 같음’ → 적어 둔 씨앗의 줄과 오른쪽에 그 글이 보임(bview.js)
     v9.17.2: 마구 적는 곳의 [길게]를 [상세]로(작가 12/27 18:35 ‘[길게] 대신 [상세] 로 바꿔주세요’) — 단추 · 오른쪽 종이의 이름 · 메뉴(bview.js)
     v9.17.1: 투명 스크롤은 처음 누를 때 지금 글이 굴러가는 높이부터 · 다 들어오는 글이면 한 줄 알림(zine.js) · 알림 속 긴 이름 끝에 줄임표(book.js)
     v9.17(책 다듬기 5단계 — 작가 12/25 ‘위에 적은 목록 느낌은 구상 같은 다른 견본에도 있었으면 합니다’): 책의 틀 여섯 모두에 [목록](틀마다 제 얼굴 — 씨앗 · 얼굴 카드 · 잡지의 차례 · 가나다 · 번호) · 구상 노트의 [적어 둔 씨앗] · ‘무엇이 끌리나’ · 단계(적어 둠 · 키우는 중 · 쓰기로 함 · 묵힘) + 작가 12/27 15:51: 표지를 누르면 첫 쪽부터 · Shift+누르면 목록부터(pick.js · canvas.js) · 태그 우클릭(이름 바꾸기 · 지우기) · 줄 사이 빈칸 · 길게 쓰고 나서 [어디에 둘까] · 투명 스크롤(zine.js). (bview.js · book.js · vbox.css). 틀(app.js)은 판 번호만
     v9.16.2: 책에서 뺀 칸도 ‘이 쪽만’에서 다시(book.js)
     v9.16.1: [책 전체에] · 틀 바꾸기 뒤에도 ‘바로 앞의 짜임으로’ 한 번에(알림이 사라진 뒤에도) · 떠나온 틀을 다시 고르면 손본 그대로(book.js)
     v9.16(v9.15 검수에서 나온 것 — 작가 12/27 12:37 ‘#원고 금요일까지 라고 치면 안됨’ · ‘[이쪽만] 전체적으로 적용되는 것도 · 이쪽만 아예 새로 만드는 느낌도’ · ‘그림이 들어가는 모든 곳 다’): 태그와 날짜 알아듣기(bview.js) · 쪽 새로 짜기 · 책 전체에(book.js) · 온 사이트의 그림을 테두리와 띠 없이(vbox.css · dict.js). 틀(app.js)은 판 번호만
     v9.15.1: 쓰던 줄이 있을 때 다른 곳을 눌러도 커서가 새 줄로 · 긴 목록이 가볍게 · 줄에 별표 · 넣은 조각 수(bview.js · vbox.css)
     v9.15(책 다듬기 4단계 퀘스트 — 작가 12/25 ‘진행 중 앞에 예정 · 정신없이 적어 두고 기한 / 우선도 / 중요도 / 태그 · 퀘스트 목록 쪽도’ + 12/27 ‘그냥 이미지만 보이는 느낌으로 · 이쪽만은 알림에서만 가능한가요?’): 퀘스트 수첩의 [예정] · [목록](bview.js — 새 파일 · book.js) · 표지에서 바로 적기 · 책 속 그림은 그림만 · [이 쪽만]은 어느 화면에서나. 틀(app.js)은 판 번호만
     v9.14.1: 책을 펴 둔 동안의 알림은 쪽 넘기는 줄 위로 · 쪽 꾸미기 창은 뒤를 어둡게 하지 않음 · 책 이름을 아직 짓지 않았으면 틀 이름과 함께(book.js · vbox.css). 틀(app.js)은 판 번호만
     v9.14(책 다듬기 3단계 구역 제목 바꾸기 — 작가 12/25 ‘프로필로 고정하지 마시고 이름 바꿀 수 있게 — 제품 소개 등에도 · 뽑은 문장 · 리드 · 본문 등의 구역 제목도’ + 12/26 17:31 ‘색상 설정하고 나면 이미지 등의 빈 색 같은 것도 · 흐린 글자 / 검은 글자 색깔 선택’): 구역 제목은 눌러서 바로(책 전체 · 이 쪽만) · 부르는 이름(book.js) · 종이 색을 따라가는 바탕과 선 · 글자 색(zine.js). 틀(app.js)은 판 번호와 백업에 책의 색 · 이름
     v9.13(책 다듬기 2단계 편집 화면 정돈 — 작가 12/25 ‘길게 설명 있는 것은 지워 주십시오 · 끝 대신 완료로 · 종이 색만 사용자 설정(색상 선택기 · 투명도) · 테두리 기능은 없애 주십시오’ + 12/26 ‘도장 비움 > 테두리는 off 가능하게’): 편집 띠는 단추만 · ‘끝’ → ‘완료’(여러 파일) · 쪽 꾸미기 = 종이 색(직접 고르기) · 비움 칸 [테두리]. 틀(app.js)은 판 번호만
     v9.12(책 다듬기 1단계 — 작가 12/25 ‘갖다 둘 때의 미리보기가 렉 걸린 것처럼 무수히 이동 · 반쪽 폭의 남은 공간을 꾸미는 방법’): 책 편집의 끌어 놓기 표시를 겹쳐 그림 · 남은 자리 채우기 · 무늬 칸(zine.js). 틀(app.js)은 판 번호만
     v9.11(작가 12/24 ‘아예 편집 프로그램처럼’ · 12/25 ‘구분선은 png · svg로 첨부 + 제작 — 스티커 제작’): 책 창의 [편집](zine.js — 쪽을 조각으로) · 스티커 서랍 · 스티커 제작(sticker.js). 틀(app.js)은 판 번호만
     v9.10(작가 12/24 12:18 ‘새 존 — AI로 작업하는 것 목록 · 다른 탭처럼 기능 다 · 기본 화면 외에는 비밀번호’): 위 띠 다섯째 탭 ‘작업존’(M.SPS · 스크랩존 틀) + 차례의 [잠금] 타일(lock.js)
     v9.9(작가 12/24 00:52 ‘전체적으로 안내는 톱니바퀴로 — 차례가 지금 너무 지저분’): 안내는 톱니 메뉴 맨 위 한 곳에서만(차례 ‘공용’의 타일 · 위 띠의 탭은 뺌)
   ============================================================ */
const VERSION = 'v12.0.2';
// v2.8 색 고르기 창(Picker)은 작가 앱 picker.js 그대로(js/ed/picker.js — index.html에서 먼저) — util.js 대화상자 · 편집기가 함께 씀
// v2.9 ↗(새 탭으로 열기) — 작가 12/8 ‘X 옆 박스 아이콘을 써 주신 화살표로(영상함도 전부)’. icons.js는 그대로 두고 영상함이 그림 하나를 더 얹는다
Icons.UI.out = '<path d="M7 17 17 7"/><path d="M9.5 7H17v7.5"/>';
Icons.UI.paste = '<rect x="6" y="5" width="12" height="15.5" rx="2"/><path d="M9.5 5V4a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1"/><path d="M12 9.5v6.5M9.3 13.4 12 16l2.7-2.6"/>';   // v3.2 붙여넣기(작가 icons.js에 없는 이름 — 같은 선 굵기 · 둥근 끝)
Icons.UI.redo = '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5"/>';
Icons.UI.ttext = '<path d="M8.5 9V8h7v1M12 8v8M10.5 16h3"/><path d="M3.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2M17 3.5h2A1.5 1.5 0 0 1 20.5 5v2M20.5 17v2a1.5 1.5 0 0 1-1.5 1.5h-2M7 20.5H5A1.5 1.5 0 0 1 3.5 19v-2"/>';   // v4.2 텍스트(테 없이 글자만) — T + 네 귀퉁이(글 상자 고르기 표시)   // v3.4 다시 하기(작가 icons.js restore를 거울로 — 같은 선 굵기 · 둥근 끝)
const App = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  const ICONS = ['guide', 'flame', 'pen', 'book', 'box', 'clock', 'star', 'heart', 'cup', 'world', 'list', 'memo', 'folder', 'tag', 'route', 'leaf', 'people', 'talk', 'tree', 'window'];
  // v2.1 뒤로 · 앞으로 — 다녀간 자리(소분류 · 탭 · 안내)의 줄. render()마다 지금 자리를 적고, 단추 · Alt+← →로 오간다. 이 탭(브라우저)에서만 기억.
  const Nav = { list: [], i: -1, lock: false,
    load() { try { const j = JSON.parse(sessionStorage.getItem('vbox.nav') || 'null'); if (j && Array.isArray(j.list)) { this.list = j.list.slice(-100); this.i = Math.min(j.i, this.list.length - 1); } } catch (e) { /* */ } },
    save() { try { sessionStorage.setItem('vbox.nav', JSON.stringify({ list: this.list, i: this.i })); } catch (e) { /* */ } },
    here() { return UI.guide ? { guide: true } : UI.tl ? { tl: true, sp: M.space() } : { page: UI.page || null, tab: UI.tab || null }; },   // v6.0 타임라인도 다녀간 자리
    same: (a, b) => !!a && !!b && !!a.guide === !!b.guide && !!a.tl === !!b.tl && (a.guide || (a.tl ? a.sp === b.sp : (a.page === b.page && a.tab === b.tab))),
    note() { if (this.lock) return; const h = this.here(); if (!h.guide && !h.tl && !h.page) return; if (this.same(this.list[this.i], h)) return; this.list = this.list.slice(0, this.i + 1); this.list.push(h); if (this.list.length > 100) this.list.shift(); this.i = this.list.length - 1; this.save(); this.paint(); },
    // v6.0.1 타임라인끼리(영상함 ↔ 스크랩존) 뒤로 · 앞으로 오가면 차례 · 주소 · 타임라인을 다 다시 그림(전에는 타임라인만 오늘로 — 옛 공간이 남았음)
    go(d) { let j = this.i + d; while (this.list[j] && !this.list[j].guide && !this.list[j].tl && !S.pages[this.list[j].page]) j += d;   // 지워진 소분류는 건너뜀
      const e = this.list[j]; if (!e) { this.paint(); return; } this.i = j; this.lock = true;
      try { if (e.guide) Guide.open(true); else if (e.tl) { if (e.sp && e.sp !== M.space()) { UI.mem[M.space()] = { page: UI.page, tab: UI.tab }; UI.space = e.sp; saveUI(); } if (UI.tl && !UI.guide) { Canvas.select(null); render(); } else Timeline.open(true); } else { if (UI.guide) { UI.guide = false; $('#guide').hidden = true; } UI.tl = false; const ep = S.pages[e.page]; if (ep && M.pageSpace(ep) !== M.space()) { UI.mem[M.space()] = { page: UI.page, tab: UI.tab }; UI.space = M.pageSpace(ep); } UI.page = e.page; const t = S.tabs[e.tab]; UI.tab = t && t.page === e.page ? e.tab : ((M.tabsOf(e.page)[0] || {}).id || null); saveUI(); Canvas.select(null); render(); } }
      finally { this.lock = false; this.save(); this.paint(); } },
    paint() { const b = $('#nav-back'), f = $('#nav-fwd'); if (!b) return; const back = this.list.slice(0, this.i).some(e => e.guide || e.tl || S.pages[e.page]), fwd = this.list.slice(this.i + 1).some(e => e.guide || e.tl || S.pages[e.page]); b.disabled = !back; f.disabled = !fwd; b.title = back ? '뒤로 — 조금 전에 보던 곳 (Alt+←)' : '뒤로 갈 곳 없음'; f.title = fwd ? '앞으로 (Alt+→)' : '앞으로 갈 곳 없음'; }
  };
  const desk = { prompt: null, standalone: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true };   // PC · 폰 앱 설치(PWA — 브라우저가 beforeinstallprompt를 주면 톱니 메뉴에 항목)

  function boot() {
    const app = $('#app'); app.innerHTML = app.innerHTML.replace(/\{(ui|sv):([a-z0-9]+)\}/g, (m, k, n) => k === 'ui' ? Icons.ui(n) : Icons.svg(n, 'ic'));
    $('#ver').textContent = VERSION;
    applyTheme();
    wireShell();
    Store.onStatus = paintStatus; paintStatus(Store.status);
    if (typeof Share !== 'undefined') Share.take();   // v4.7 폰에서 공유한 것(?st · sx · su · #…&add=) · 이어 놓는 법 표(#…&setup=1 — QR)를 꺼내 두고 주소는 지움 — 함을 정하기 전에
    Store.init().then(() => { if (Store.mode !== 'db') { ensureDefaults(); render(); if (typeof Share !== 'undefined') Share.arrive(); } });
    window.addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); desk.prompt = ev; window.dispatchEvent(new Event('vb-installable')); });   // v4.7 ‘폰에서 바로 담기’의 설치 단추가 이때 생김
    window.addEventListener('appinstalled', () => { desk.prompt = null; U.toast('앱으로 설치했어요 — 바탕화면 · 홈 화면에서 열어요'); });
    window.addEventListener('hashchange', () => {
      const sh = typeof Share !== 'undefined' && Share.take();   // v4.7 이미 열린 창에 단축어가 #b=…&add=… 를 열면 — 같은 함이면 바로 담고, 다른 함이면 옮겨 가서(새로고침 뒤) 담는다
      if (typeof FB !== 'undefined') { const m = /[#&?]b=([A-Za-z0-9_-]{20,64})/.exec(location.hash || ''); if (m && m[1] !== FB.boxId) { FB.switchTo(m[1]); return; } }
      if (sh) Share.arrive();
    });
    render();
    // 폰에서는 열 때마다 상자부터(붙여넣기가 폰의 주된 일) — 한 번 닫으면 그 열기 동안은 닫힌 채
    let fresh = false; try { fresh = !sessionStorage.getItem('vbox.opened'); sessionStorage.setItem('vbox.opened', '1'); } catch (e) { fresh = true; }
    if (UI.box || (fresh && narrow())) Box.open(true);
    if (UI.layers) Layers.open(true);
    if (UI.guide) Guide.open(true);
  }
  function applyTheme() { const r = document.documentElement; if (UI.theme === 'dark' || UI.theme === 'light') r.dataset.theme = UI.theme; else delete r.dataset.theme;
    r.classList.toggle('vb-tagh', UI.tags === 'hover');   // v9.7 위젯의 라벨 꼬리표 · 장 수 — 마우스를 올릴 때만(이 기기)
    // v6.2 포인트 색(작가 12/13 12:02 ‘본앱처럼 드래그 색은 포인트 색상으로’ — 본앱 설정 › 포인트 색 A · B · C 그대로: app.js r.setProperty('--accent', var(--acc-?))) · 이 기기만
    if (UI.acc === 'b' || UI.acc === 'c') r.style.setProperty('--accent', `var(--acc-${UI.acc})`); else r.style.removeProperty('--accent'); }
  const ACC = [['a', 'A 잉크 남색'], ['b', 'B 테라코타'], ['c', 'C 깊은 초록']];
  const accNow = () => (UI.acc === 'b' || UI.acc === 'c' ? UI.acc : 'a');
  const accSw = k => `<span class="vb-accsw" style="background:var(--acc-${k})" aria-hidden="true"></span>`;
  function paintStatus(s) {
    const e = $('#sync'); if (!e) return;
    const T = { local: ['이 기기에만', '공유 저장소에 닿지 못해 이 브라우저에만 저장돼요'], wait: ['불러오는 중', '공유 저장소를 여는 중'], ok: ['저장됨', '공유 저장소 — 컴퓨터를 바꿔도 같은 자료'], ro: ['읽기만', '이 링크로는 읽기만 — 고친 것은 이 기기에만 남아요'], slow: ['저장소 느림', '저장소가 느리거나 끊겼어요 — 이 기기에는 남고, 이어지면 보내요'] };
    e.className = 'vb-sync ' + s; $('.vb-synct', e).textContent = (T[s] || T.local)[0]; e.title = (T[s] || T.local)[1];
  }
  function ensureDefaults() {
    if (M.pagesRawIn(M.space()).length || !Store.canWrite) return;   // v9.10 가려진(잠긴) 소분류도 셈 — 잠겨 보이지 않는다고 기본 소분류를 또 만들지 않게
    const c = uid('c'), p = uid('p'), t = uid('t'), z = uid('z'), sp = M.space(), sc = sp === 'scrap', so = sp === 'story', si = sp === 'input', sw = sp === 'work';   // v2.6 스크랩존을 처음 열면 ‘스크랩 › 열어 둔 창’ · v8.0 이야기존은 ‘작품 › 첫 작품’
    tx(null, put => {
      put('cats', c, sw ? { name: '작업', space: 'work', order: 1024, createdAt: Date.now() } : si ? { name: '인풋', space: 'input', order: 1024, createdAt: Date.now() } : so ? { name: '작품', space: 'story', order: 1024, createdAt: Date.now() } : sc ? { name: '스크랩', space: 'scrap', order: 1024, createdAt: Date.now() } : { name: '주제', order: 1024, createdAt: Date.now() });
      put('pages', p, sw ? { cat: c, space: 'work', name: '첫 화면', icon: 'window', pub: true, order: 1024, createdAt: Date.now() } : si ? { cat: c, space: 'input', name: '첫 인풋', icon: 'seeds', order: 1024, createdAt: Date.now() } : so ? { cat: c, space: 'story', name: '첫 작품', icon: 'book', order: 1024, createdAt: Date.now() } : sc ? { cat: c, space: 'scrap', name: '열어 둔 창', icon: 'window', order: 1024, createdAt: Date.now() } : { cat: c, name: '지금 볼 것', icon: 'flame', order: 1024, createdAt: Date.now() });
      put('tabs', t, Object.assign({ page: p, name: '기본', order: 1024, createdAt: Date.now() }, sw ? { pub: true } : {}));   // v9.10 작업존 ‘첫 화면 › 기본’만 누구나 보는 화면(lock.js)
      put('zones', z, { tab: t, name: '기본', order: 1024, createdAt: Date.now() });
    }, { quiet: true });
    Undo.stack.length = 0; Undo.redo.length = 0; UI.page = p; UI.tab = t; saveUI();
  }
  let sampled = false;
  function afterSync() { ensureDefaults(); render(); if (typeof Lock !== 'undefined') Lock.nudge(); if (!sampled && typeof Sample !== 'undefined') { sampled = true; Sample.fromUrl(); }   // v9.8.1 주소 끝 ?sample=win = 창 크기 견본
    if (typeof Scrap !== 'undefined' && Scrap.startSweep) Scrap.startSweep(); if (typeof Trash !== 'undefined') Trash.start(); if (typeof Seen !== 'undefined') Seen.start(); const sh = typeof Share !== 'undefined' && (Share.has() || Share.wantsSetup); if (Store.fresh && !sh) U.toast('새 영상함을 열었어요 — 톱니 › ‘링크 복사’로 주소를 간직하세요. 그 주소가 열쇠예요', 6000); if (sh) Share.arrive(); }   // v4.7 공유받은 것은 다 읽은 뒤 상자에(새 함이면 어느 함에 담을지 먼저 물음) · QR로 왔으면 이어 놓는 법

  /* ---------- 틀 ---------- */
  function wireShell() {
    $('#tocbtn').addEventListener('click', () => { if (narrow()) { $('#toc').classList.toggle('open'); return; } UI.toc = !UI.toc; saveUI(); paintToc(); });
    document.addEventListener('pointerdown', ev => { if (!narrow()) return; const t = $('#toc'); if (t.classList.contains('open') && !t.contains(ev.target) && !ev.target.closest('#tocbtn')) t.classList.remove('open'); }, true);
    $('#brand').addEventListener('click', () => { Guide.open(false); const p = M.pages()[0]; if (p) goPage(p.id); });
    $('#gear').addEventListener('click', async ev => {
      const r = ev.currentTarget.getBoundingClientRect();
      const items = [{ id: 'guide', label: '안내 — 쓰는 법 · 링크 · 폰 · 앱', icon: 'help', on: !!UI.guide }, 'sep', { id: 'link', label: '이 영상함 링크 복사 — 다른 기기 · 다른 사람', icon: 'copy', dim: typeof FB === 'undefined' }, { id: 'share', label: '폰에서 바로 담기 — 유튜브 공유', icon: 'phone', dim: typeof Share === 'undefined' }, { id: 'seen', label: '이 영상함을 연 기기', icon: 'devpc', hint: typeof Seen !== 'undefined' ? Seen.hint() : '', dim: typeof Seen === 'undefined' || Store.mode !== 'db' }, { id: 'theme', label: '테마', icon: 'palette', hint: { light: '밝게', dark: '어둡게' }[UI.theme] || '자동', kids: [{ id: 'theme-auto', label: '자동', on: UI.theme !== 'light' && UI.theme !== 'dark' }, { id: 'theme-light', label: '밝게', on: UI.theme === 'light' }, { id: 'theme-dark', label: '어둡게', on: UI.theme === 'dark' }] }, { id: 'acc', label: '포인트 색', ihtml: accSw(accNow()), hint: ACC.find(a => a[0] === accNow())[1].slice(2), kids: ACC.map(([k, nm]) => ({ id: 'acc-' + k, label: nm, ihtml: accSw(k), on: accNow() === k })) }, { id: 'tags', label: '라벨 · 페이지 표시', svg: 'tag', hint: UI.tags === 'hover' ? '올릴 때만' : '늘 보임', kids: [{ header: '위젯의 라벨 · 페이지' }, { id: 'tags-on', label: '늘 보이기', on: UI.tags !== 'hover' }, { id: 'tags-hover', label: '마우스를 올릴 때만', on: UI.tags === 'hover' }, 'sep', { header: '책의 목차 — 책갈피 이름' }, { id: 'toct-on', label: '늘 보이기', on: UI.toct === 'name' }, { id: 'toct-hover', label: '마우스를 올릴 때만', on: UI.toct !== 'name' }] }];   // v9.9 안내는 맨 위로(여기 한 곳에서만 엶)
      if (desk.prompt) items.push({ id: 'install', label: narrow() ? '홈 화면에 앱으로 설치' : 'PC 앱으로 설치 — 제 창 · 아이콘', icon: 'download' });
      items.unshift(...M.SPS.filter(k => k !== M.space()).map(k => ({ id: 'sp:' + k, label: `${M.SPN[k]}으로`, ...(k === 'video' ? { svg: 'drawer' } : k === 'story' ? { svg: 'book' } : k === 'input' ? { svg: 'seeds' } : k === 'work' ? { icon: 'tools' } : { icon: 'bookmark' }), hint: '위 띠 탭' })), 'sep');   // v2.6 폰(위 띠 탭이 숨는 폭)에서도 분야를 바꿀 수 있게 · v8.0 셋
      items.push('sep', { id: 'export', label: '내보내기(백업 파일)', icon: 'download' }, { id: 'import', label: '가져오기(백업 파일)', icon: 'upload' }, { id: 'trash', label: '휴지통', icon: 'trash', hint: typeof Trash !== 'undefined' && Trash.count() ? `${Trash.count()}개` : '', dim: typeof Trash === 'undefined' }, { id: 'usage', label: '보관 용량', icon: 'layers', hint: typeof Usage !== 'undefined' ? Usage.sizeText(Usage.total()) : '', dim: typeof Usage === 'undefined' }, 'sep', { id: 'undo', label: '되돌리기', icon: 'restore', hint: 'Ctrl+Z', dim: !Undo.stack.length }, { id: 'redo', label: '다시 하기', icon: 'redo', hint: 'Ctrl+Shift+Z', dim: !Undo.redo.length });   // v3.4
      const pick = await U.menu(items, r.right - 220, r.bottom + 6);
      if (pick && pick.startsWith('theme-')) { UI.theme = pick.slice(6); saveUI(); applyTheme(); }
      else if (pick && pick.startsWith('acc-')) { UI.acc = pick.slice(4); saveUI(); applyTheme(); }   // v6.2 포인트 색
      else if (pick && pick.startsWith('tags-')) { UI.tags = pick.slice(5); saveUI(); applyTheme(); U.toast(UI.tags === 'hover' ? '위젯의 라벨 · 페이지 띠 · 장 수는 이제 마우스를 올릴 때만 보여요(이 기기)' : '위젯의 라벨 · 페이지 띠 · 장 수를 늘 보여요', 3200); }   // v9.7.1 페이지 띠(무드보드 · 메모 보드 · 키워드 · 체크리스트 · 퀘스트 아래 줄)도 — 작가 12/23 15:43 ‘페이지류는 무드보드 같은 것의 페이지’   // v9.7 작가 12/23 ‘라벨, 페이지류는 설정으로 on/off — 마우스 올려야 보이게’
      else if (pick && pick.startsWith('toct-')) Toc.setHov(pick === 'toct-hover');   // v11 책의 목차 — 아래 탭
      else if (pick && pick.startsWith('sp:')) setSpace(pick.slice(3));
      else if (pick === 'guide') Guide.open(true);
      else if (pick === 'undo') undo();
      else if (pick === 'redo') redo();
      else if (pick === 'link') copyLink();
      else if (pick === 'share' && typeof Share !== 'undefined') Share.setup();   // v4.7
      else if (pick === 'export') exportData();
      else if (pick === 'import') importDialog();
      else if (pick === 'trash' && typeof Trash !== 'undefined') Trash.open();   // v4.9
      else if (pick === 'usage' && typeof Usage !== 'undefined') Usage.open();   // v9.3 보관 용량
      else if (pick === 'seen' && typeof Seen !== 'undefined') Seen.open();   // v10.2 누가 들어왔나
      else if (pick === 'install' && desk.prompt) { if ((await install()) === null) U.toast('설치 창을 열지 못했어요 — 주소창 오른쪽의 설치 아이콘을 눌러 보세요'); }
    });
    $('#sync').addEventListener('click', () => U.toast($('#sync').title, 3200));
    const tabRow = () => { UI.tabrow = !UI.tabrow; saveUI(); $('#tabrowbtn').classList.toggle('on', UI.tabrow); render(); };
    $('#tabrowbtn').addEventListener('click', tabRow);
    $('#tabrowbtn').classList.toggle('on', UI.tabrow !== false);
    $('#pvbtn').addEventListener('click', () => Preview.toggle());   // v2.5 미리보기 칸 열고 닫기(이 기기만 — UI.pv)
    $$('#viewseg button').forEach(b => b.addEventListener('click', () => Canvas.setView(b.dataset.view)));   // v2.4 탭 · 이어보기 · 전체
    $('#formbtn').addEventListener('click', () => Board.toggle());
    $$('#stview button[data-sv]').forEach(b => b.addEventListener('click', () => Story.setView(b.dataset.sv)));   // v8.1 이야기존 [작업대 | 화 보드 | 원고](소분류마다 · 이 기기만 — story.js)   // v6.1 [작업대]를 끄면 보드 · 다시 누르면 작업대(소분류마다 · 이 기기만 — board.js)
    // v7.0 폰(760 이하) — 주소 줄의 [작업대] · [탭 | 이어보기 | 전체] · 맨 왼쪽 단추 둘(미리보기 칸 · 탭 줄)이 숨는 너비에서는 ‘보기 ▾’ 한 단추의 메뉴로(작업실 견본 #st-wbvdd 그대로 — 머리 ‘구역 보기’ · 고른 것 ✓ · ‘전체’에서는 칸 · 탭 줄 뺌)
    $('#viewdd').addEventListener('click', async ev => {
      if (!Canvas.curPage()) return;
      const r = ev.currentTarget.getBoundingClientRect(), cur = Canvas.view(), bd = Board.form() === 'board', ck = o => o ? ' ✓' : '', sv = typeof Story !== 'undefined' ? Story.curView() : null;
      const more = cur === 'all' ? [] : ['sep', { id: 'pv', label: '미리보기 칸' + ck(UI.pv === true) }, { id: 'tabs', label: '탭 줄' + ck(UI.tabrow !== false) }];
      const v = await U.menu([{ header: '구역 보기' }, { id: 'tab', label: '탭' + ck(cur === 'tab') }, { id: 'stream', label: '이어보기' + ck(cur === 'stream') }, { id: 'all', label: '전체' + ck(cur === 'all') }, ...more,
        'sep', ...(sv != null ? [{ id: 's:desk', label: '작업대' + ck(sv === 'desk'), icon: 'tools' }, { id: 's:hwa', label: '화 보드' + ck(sv === 'hwa'), icon: 'cols' }, { id: 's:ms', label: `${M.ms()}` + ck(sv === 'ms'), icon: 'paper' }] : [{ id: 'f:desk', label: '작업대' + ck(!bd), icon: 'tools' }, { id: 'f:board', label: '보드' + ck(bd), icon: 'cols' }])], r.left, r.bottom + 4);
      if (v === 'f:desk' || v === 'f:board') { if ((v === 'f:board') !== bd) Board.setForm(v === 'f:board'); }
      else if (v && v.startsWith('s:')) Story.setView(v.slice(2));   // v8.1 이야기존
      else if (v === 'pv') Preview.toggle(); else if (v === 'tabs') tabRow(); else if (v && v !== cur) Canvas.setView(v);
    });
    $('#layersbtn').addEventListener('click', () => Layers.open());
    $('#boxbtn').addEventListener('click', () => Box.open());
    Nav.load();
    $('#nav-back').addEventListener('click', () => Nav.go(-1));
    $('#nav-fwd').addEventListener('click', () => Nav.go(1));
    $('#nav-up').addEventListener('click', () => { const p = Canvas.curPage(); if (!p) return; const t = M.tabsOf(p.id)[0]; if (t) Canvas.pickTab(t.id); });
    $('#goto').addEventListener('click', async ev => {
      const r = ev.currentTarget.getBoundingClientRect(); const pages = M.pages();
      const pick = await U.menu(pages.length ? pages.map(p => ({ id: 'p:' + p.id, label: p.name, svg: p.icon || 'guide', on: p.id === UI.page, hint: String(M.countPage(p.id) || '') })) : [{ header: '소분류가 없어요' }], r.right - 220, r.bottom + 6);
      if (pick && pick.startsWith('p:')) goPage(pick.slice(2));
    });
    $('#wbadd').addEventListener('click', async ev => {
      const r = ev.currentTarget.getBoundingClientRect(); const z = Canvas.curZone();
      if (M.storyLike()) {   // v9.5 인풋존도   // v8.0 이야기존: 조각글 · 영감 카드가 앞 — 그 밖은 스크랩존과 같음
        const pz = Story.pieceZone(), tz = pz || z;   // v8.1 화 보드 · 원고로 보는 중이면 지금 원고 화에
        const wm = [{ header: tz ? `‘${Story.zName(tz.id)}’ 구역에` : '구역이 없어요' }, { id: 'text', label: '조각글', svg: 'pen', dim: !z, hint: `메모 · ${M.ms()}에 넣기` }, { id: 'seed', label: '영감 카드', svg: 'three', dim: !z, hint: '떠오른 것 한 줄' }, { id: 'mood', label: '무드보드', icon: 'palette', dim: !z, hint: '그림 · 색 · 무늬' }, { id: 'kw', label: '키워드 보관함', icon: 'tag', dim: !z, hint: '분위기 · 써야 할 것' }, { id: 'chk', label: '체크리스트', icon: 'checks', dim: !z, hint: '할 일 · 순서 바꾸기' }, { id: 'quest', label: '퀘스트', icon: 'quest', dim: !z, hint: '기한 · 보상 · Lv' }, { id: 'snip', label: '메모 보드', icon: 'board', dim: !z, hint: '복붙 줄' }, 'sep', { id: 'link', label: '링크 넣기…', icon: 'clip', dim: !z, hint: 'Ctrl+V' }, { id: 'btext', label: '텍스트', icon: 'ttext', dim: !z, hint: '테 없이 글자만' }, { id: 'image', label: '그림 올리기…', icon: 'image', dim: !z }, { id: 'file', label: '파일 올리기…', icon: 'upload', dim: !z, hint: '100MB 미만' }, { id: 'shots', label: '장면 묶음', icon: 'shots', dim: !z, hint: '여러 장 · PDF · 폴더 · zip' }, { id: 'doc', label: '문서', svg: 'doc', dim: !z, hint: '서식 · 문서 창' }, { id: 'book', label: '책', icon: 'bookw', dim: !z, hint: '사전 · 잡지 · 도감처럼 펼쳐 보기' }, 'sep', { id: 'group', label: '그룹', icon: 'frame', dim: !z, hint: '위젯을 묶는 상자' }];   // v9.9 책
        if (M.space() === 'input') { const k = wm.findIndex(x => x && x.id === 'shots'); if (k > 1) wm.splice(1, 0, Object.assign({}, wm.splice(k, 1)[0], { hint: '만화 · 장면 캡처 · PDF — 장마다 메모 · 라벨' })); }   // v9.5 인풋존은 장면 묶음이 맨 위(인풋의 첫 도구)
        const pk = await U.menu(wm, r.left, r.bottom + 6);
        if (pk === 'text' && tz) { if (pz) Story.addPiece(pz.id); else Canvas.addText(z.id); }   // 화 보드 · 원고면 그 화 맨 끝에 · v8.1 원고에서 바로 씀
        else if ((pk === 'mood' || pk === 'snip' || pk === 'kw' || pk === 'chk' || pk === 'quest') && tz) Story.attach(pk, tz.id);   // v8.3 키워드 보관함 · 체크리스트   // v8.2 무드보드 · 메모 보드(원고면 지금 화의 곁에)
        else if (pk === 'seed' && z) Story.addSeedText(z.id); else if (pk === 'link' && z) linkDialog(z.id); else if (pk === 'btext' && z) Canvas.addText(z.id, null, null, { bare: true }); else if (pk === 'image' && z) Canvas.pickImages(z.id); else if (pk === 'file' && z) Canvas.pickFiles(z.id); else if (pk === 'shots' && tz) Shots.create(tz.id); else if (pk === 'doc' && z) Docs.create(z.id); else if (pk === 'group' && z) Groups.create(z.id);
        else if (pk === 'book' && tz) Book.add(tz.id);   // v9.9
        return;
      }
      if (M.scrapLike()) {   // v2.6 스크랩존: 링크 · 글 · 그림 · v2.7 파일 · v9.10 작업존도 같은 메뉴
        const pk = await U.menu([{ header: z ? `‘${z.name}’ 구역에` : '구역이 없어요' }, { id: 'link', label: '링크 넣기…', icon: 'clip', dim: !z, hint: 'Ctrl+V' }, { id: 'btext', label: '텍스트', icon: 'ttext', dim: !z, hint: '테 없이 글자만' }, { id: 'text', label: '글 위젯(메모)', icon: 'type', dim: !z }, { id: 'seed', label: '영감 카드', svg: 'three', dim: !z, hint: '떠오른 것 한 줄' }, { id: 'image', label: '그림 올리기…', icon: 'image', dim: !z }, { id: 'file', label: '파일 올리기…', icon: 'upload', dim: !z, hint: '100MB 미만' }, { id: 'shots', label: '장면 묶음', icon: 'shots', dim: !z, hint: '여러 장 · PDF · 폴더 · zip' }, { id: 'doc', label: '문서', svg: 'doc', dim: !z, hint: '서식 · 문서 창' }, { id: 'book', label: '책', icon: 'bookw', dim: !z, hint: '사전 · 잡지 · 도감처럼 펼쳐 보기' }, 'sep', { id: 'chk', label: '체크리스트', icon: 'checks', dim: !z, hint: '할 일 · 순서 바꾸기' }, { id: 'quest', label: '퀘스트', icon: 'quest', dim: !z, hint: '기한 · 보상 · Lv' }, 'sep', { id: 'group', label: '그룹', icon: 'frame', dim: !z, hint: '위젯을 묶는 상자' }], r.left, r.bottom + 6);   // v3 그룹 · v9.9 책
        if (pk === 'link' && z) linkDialog(z.id); else if (pk === 'text' && z) Canvas.addText(z.id); else if (pk === 'btext' && z) Canvas.addText(z.id, null, null, { bare: true }); else if (pk === 'image' && z) Canvas.pickImages(z.id); else if (pk === 'file' && z) Canvas.pickFiles(z.id); else if (pk === 'shots' && z) Shots.create(z.id); else if (pk === 'doc' && z) Docs.create(z.id); else if (pk === 'group' && z) Groups.create(z.id); else if ((pk === 'chk' || pk === 'quest') && z) Story.attach(pk, z.id);   // v8.3 체크리스트 · 퀘스트 — 모든 존
        else if (pk === 'seed' && z) Story.addSeedText(z.id);   // v9.7 영감 카드 — 모든 존(작가 12/23)
        else if (pk === 'book' && z) Book.add(z.id);   // v9.9
        return;
      }
      const pick = await U.menu([{ header: z ? `‘${z.name}’ 구역에` : '구역이 없어요' }, { id: 'btext', label: '텍스트', icon: 'ttext', dim: !z, hint: '테 없이 글자만' }, { id: 'text', label: '글 위젯', icon: 'type', dim: !z }, { id: 'seed', label: '영감 카드', svg: 'three', dim: !z, hint: '떠오른 것 한 줄' }, { id: 'paste', label: '영상 링크 붙여넣기…', icon: 'clip', dim: !z }, 'sep', { id: 'chk', label: '체크리스트', icon: 'checks', dim: !z, hint: '할 일 · 순서 바꾸기' }, { id: 'quest', label: '퀘스트', icon: 'quest', dim: !z, hint: '기한 · 보상 · Lv' }, { id: 'book', label: '책', icon: 'bookw', dim: !z, hint: '사전 · 잡지 · 도감처럼 펼쳐 보기' }, 'sep', { id: 'group', label: '그룹', icon: 'frame', dim: !z, hint: '위젯을 묶는 상자' }, 'sep', { id: 'box', label: '상자 열기', svg: 'drawer', hint: String(M.boxRows().length || '') }], r.left, r.bottom + 6);   // v3 그룹 · v9.9 책
      if (pick === 'text' && z) Canvas.addText(z.id);
      else if (pick === 'seed' && z) Story.addSeedText(z.id);   // v9.7 영감 카드 — 영상함에도
      else if ((pick === 'chk' || pick === 'quest') && z) Story.attach(pick, z.id);   // v8.3 체크리스트 · 퀘스트
      else if (pick === 'btext' && z) Canvas.addText(z.id, null, null, { bare: true });   // v4.2 텍스트
      else if (pick === 'group' && z) Groups.create(z.id);
      else if (pick === 'paste' && z) pasteDialog(z.id);
      else if (pick === 'box') Box.open(true);
      else if (pick === 'book' && z) Book.add(z.id);   // v9.9 책 — 네 존 공통
    });
    document.addEventListener('keydown', ev => {
      if (ev.defaultPrevented) return;
      const t = ev.target; if (t && t.closest && t.closest('.vb-doc, .edoc, .pick')) return;   // v2.8 문서 창 · 편집기 · 색 창은 제 키를 쓴다(되돌리기도 편집기 것)
      const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && ev.key.toLowerCase() === 'z' && !typing) { ev.preventDefault(); undo(); }
      else if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !typing && ((ev.shiftKey && ev.key.toLowerCase() === 'z') || (!ev.shiftKey && ev.key.toLowerCase() === 'y'))) { ev.preventDefault(); redo(); }   // v3.4 다시 하기
      else if (ev.altKey && !typing && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) { ev.preventDefault(); Nav.go(ev.key === 'ArrowLeft' ? -1 : 1); }
      else if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && ev.key.toLowerCase() === 'f' && !typing && !document.querySelector('.backdrop, body > .menu')) { ev.preventDefault(); Find.open(); }   // v4.5 판에서 Ctrl+F = 찾기(문서 창 · 편집기 · 글 칸 · 다른 창에서는 브라우저 찾기 그대로)
      else if (ev.key === 'Escape' && !typing && !document.querySelector('.backdrop, body > .menu')) { Canvas.select(null); }
      else if ((ev.key === 'Delete' || ev.key === 'Backspace') && !typing && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !UI.guide && !UI.tl && !document.querySelector('.backdrop, body > .menu, .vb-cropx') && !(t && t.closest && t.closest('#vw, #vbx'))) {
        // v5.2.1 판에서 누른 위젯 · 그룹 + Delete(맥 키보드의 delete = Backspace) = 지우기 — 휴지통으로 30일 · 알림의 되돌리기(작가 12/12 20:00 ‘클릭하고 delete면 아예 삭제 · 레이어 끄는 것 X’)
        //   여러 개 고르는 중(pick.js)은 제 Delete가 먼저 · 글을 쓰는 중 · 창(타래 창 · 휴지통 …) · 메뉴 · 보기 창 · 상자 · 사진 맞추기에서는 그대로. 그룹은 상자만(작가 앱 그대로 묻고 — 안의 것은 그 자리에)
        const id = Canvas.V.sel, w = id && S.items[id];
        if (w && w.kind && !w.trashed) { ev.preventDefault(); Canvas.removeWidget(id); }
        else if (id && S.groups && S.groups[id] && typeof Groups !== 'undefined') { ev.preventDefault(); Groups.remove(id); }
      }
    });
    window.addEventListener('resize', U.debounce(() => paintToc(), 150));
  }
  const narrow = () => matchMedia('(max-width:760px)').matches;
  // 앱 설치 창 띄우기(톱니 메뉴 · v4.7 ‘폰에서 바로 담기’의 설치 단추) → 'accepted' | 'dismissed' | null(띄우지 못함)
  async function install() { if (!desk.prompt) return null; try { desk.prompt.prompt(); const c = await desk.prompt.userChoice; if (c && c.outcome === 'accepted') { desk.prompt = null; return 'accepted'; } return 'dismissed'; } catch (e) { return null; } }
  function paintToc() { $('#stage').classList.toggle('vb-notoc', UI.toc === false && !narrow()); }

  /* ---------- 차례 ---------- */
  function renderToc() {
    const toc = $('#toc'); if (toc.classList.contains('sorting')) return;   // 끌어 차례 중에는 다시 그리지 않는다
    const cats = M.cats(); const pages = M.pages();
    const lk = typeof Lock !== 'undefined' && M.space() === Lock.SP, fz = lk && Lock.frozen();   // v9.10 작업존 — 잠긴 채면 보이는 타일만 · 틀은 못 고침
    const byCat = {}; pages.forEach(p => { (byCat[p.cat] = byCat[p.cat] || []).push(p); });
    let html = '';
    const tile = p => `<button type="button" class="tb ${p.id === UI.page && !UI.guide && !UI.tl ? 'on' : ''}" data-page="${esc(p.id)}" title="${esc(p.name)}${lk && p.pub ? ' — 누구나 보는 화면' : ''} — 두 번 누르면 이름 · 우클릭 메뉴 · 끌어서 차례"><span class="tile">${Icons.svg(p.icon || 'guide', 'ic')}${lk && !fz && Lock.pubPage(p) ? `<i class="vb-pubm" aria-hidden="true">${ic('eye')}</i>` : ''}</span><span class="nm">${esc(p.name)}</span></button>`;
    cats.forEach(c => { html += `<div class="tsep" role="separator" data-cat="${esc(c.id)}" title="대분류 — 두 번 누르면 이름 · 우클릭 메뉴 · 끌어서 차례"><span>${esc(c.name)}</span></div>`; (byCat[c.id] || []).forEach(p => { html += tile(p); }); delete byCat[c.id]; });
    Object.keys(byCat).forEach(k => byCat[k].forEach(p => { html += tile(p); }));
    if (!fz) html += `<button type="button" class="tb add" data-add title="소분류 더하기"><span class="tile">${ic('plus')}</span><span class="nm">더하기</span></button>`;
    if (lk) html += `<button type="button" class="tb vb-lkt ${fz ? 'lk' : Lock.has() ? '' : 'unset'}" data-lock title="${fz ? '다른 차례 · 탭은 잠겨 있어요 — 누르면 비밀번호로 열기' : Lock.has() ? '작업존 잠금 — 지금 잠그기 · 비밀번호 바꾸기' : '비밀번호를 정하면 ‘첫 화면’ 말고는 번호를 넣어야 보여요'}"><span class="tile">${ic('lock')}</span><span class="nm">${fz ? '잠긴 것 열기' : Lock.has() ? '잠금' : '잠금 정하기'}</span></button>`;   // v9.10 lock.js
    html += `<div class="tsep" role="separator"><span>공용</span></div>`;   // v9.9 안내 타일은 뺌 — 톱니 › 안내(작가 12/24 ‘안내는 톱니바퀴로 · 차례가 지저분’)
    html += `<button type="button" class="tb ${UI.tl && !UI.guide ? 'on' : ''}" data-tl title="타임라인 — 날마다 담은 것"><span class="tile">${Icons.svg('clock', 'ic')}</span><span class="nm">타임라인</span></button>`;   // v6.0 공용 타임라인(timeline.js)
    if (typeof Dict !== 'undefined') html += `<button type="button" class="tb" data-dict="dict" title="사전 — 훑어보기: 라벨을 낱말 삼아, 내가 모은 장면으로 엮은 사전(모든 존)"><span class="tile">${Icons.ui('dict', 'ic')}</span><span class="nm">사전</span></button><button type="button" class="tb" data-dict="again" title="돌아보기 — 예전에 메모해 둔 장면을 오래 안 본 것부터 한 장씩 다시(모든 존)"><span class="tile">${Icons.ui('again', 'ic')}</span><span class="nm">돌아보기</span></button>`;   // v9.8 공용 — 훑어보기(사전) · 돌아보기(dict.js)
    { const tn = typeof Trash !== 'undefined' ? Trash.count() : 0; html += `<button type="button" class="tb" data-trash title="휴지통 — 판에서 지운 위젯이 30일 머물러요${tn ? ` · 지금 ${tn}개` : ''}"><span class="tile">${ic('trash')}</span><span class="nm">휴지통</span></button>`; }   // v4.9 휴지통(작가 12/10 19:46 ‘여는 곳: 가’ — 공용의 타일 + 톱니 메뉴)
    toc.innerHTML = html;
    $$('[data-page]', toc).forEach(b => { b.addEventListener('click', ev => { const id = b.dataset.page, again = !!TP && TP.page === id; goPage(id); if (again) tabPopClose(); else if (!narrow()) requestAnimationFrame(() => tabPop(id, ev.detail === 0)); }); b.addEventListener('dblclick', () => { tabPopClose(); renamePage(b.dataset.page); }); b.addEventListener('contextmenu', ev => { ev.preventDefault(); pageMenu(b.dataset.page, ev.clientX, ev.clientY); }); U.longPress(b, ev => pageMenu(b.dataset.page, ev.clientX, ev.clientY)); if (!fz) tileDrag(b, toc); });
    $$('[data-cat]', toc).forEach(s => { s.addEventListener('dblclick', () => renameCat(s.dataset.cat)); s.addEventListener('contextmenu', ev => { ev.preventDefault(); catMenu(s.dataset.cat, ev.clientX, ev.clientY); }); U.longPress(s, ev => catMenu(s.dataset.cat, ev.clientX, ev.clientY)); if (!fz) catDrag(s, toc); });
    { const ad = $('[data-add]', toc); if (ad) ad.addEventListener('click', () => addPage()); }
    { const lb = $('[data-lock]', toc); if (lb) lb.addEventListener('click', () => { const r = lb.getBoundingClientRect(); Lock.menu(r.right + 6, r.top); }); }
    { const tl = $('[data-tl]', toc); if (tl) tl.addEventListener('click', () => { toc.classList.remove('open'); Timeline.open(true); }); }
    { const tb = $('[data-trash]', toc); if (tb) tb.addEventListener('click', () => { toc.classList.remove('open'); if (typeof Trash !== 'undefined') Trash.open(); }); }
    $$('[data-dict]', toc).forEach(b => b.addEventListener('click', () => { toc.classList.remove('open'); if (typeof Dict !== 'undefined') Dict.open({ mode: b.dataset.dict }); }));
    paintToc();
  }
  // v8.4 차례 탭 팝업(작가 12/18 ‘차례의 버튼 누르면 그 안에 속한 탭들이 간략하게 보였으면 — 탭 미리보기 칸이 열리는 게 아니라 팝업 같은 것’):
  //   소분류 타일을 누르면(그 소분류로 가면서) 타일 오른쪽에 작은 창 — 머리(소분류 이름 · 탭 n) + 탭마다 줄(작은 그림 = 미리보기 칸 그림 그대로 · 이름 · 위젯 수 · 원고 탭은 책 표).
  //   줄을 누르면 그 탭(이어보기는 그 자리로 굴러감 — Canvas.pickTab) · 같은 타일을 다시 · 바깥 · Esc · 차례 굴리기 · 창 크기 바꾸기 = 닫힘. 폰(서랍 차례)은 그대로(누르면 그 소분류로 · 서랍 닫힘).
  let TP = null;   // { el, page, off }
  function tabPopClose() { if (!TP) return; const t = TP; TP = null; t.off(); t.el.remove(); }
  function tabPop(pid, kb) {
    tabPopClose();
    const p = S.pages[pid], tile = $(`#toc [data-page="${CSS.escape(pid)}"]`); if (!p || !tile || UI.page !== pid) return;
    const tabs = M.tabsOf(pid), cur = UI.tab;
    const rows = tabs.map(t => `<button type="button" class="tp-r${t.id === cur ? ' on' : ''}" role="menuitem" data-pt="${esc(t.id)}"><span class="pv">${typeof Preview !== 'undefined' ? Preview.thumb(t) : ''}</span><span class="t"><b>${t.hwa ? Icons.svg('book', 'ic') : ''}${esc(t.name)}</b><i>위젯 ${M.countTab(t.id)}</i></span></button>`).join('');
    const el = U.el(`<div class="vb-tocpop" role="menu" aria-label="‘${esc(p.name)}’의 탭"><div class="tp-h"><b>${esc(p.name)}</b><span>탭 ${tabs.length}</span></div><div class="tp-l">${rows || '<p class="tp-0">탭이 없어요</p>'}</div></div>`);
    document.body.appendChild(el);
    const r = tile.getBoundingClientRect(), W = el.offsetWidth, H = el.offsetHeight;
    el.style.left = Math.round(Math.min(innerWidth - W - 8, r.right + 10)) + 'px'; el.style.top = Math.round(Math.max(8, Math.min(innerHeight - H - 8, r.top - 6))) + 'px';
    el.addEventListener('click', ev => { const b = ev.target.closest('[data-pt]'); if (!b) return; ev.stopPropagation(); tabPopClose(); Canvas.pickTab(b.dataset.pt); });
    el.addEventListener('pointerdown', ev => ev.stopPropagation());
    const onDown = ev => { if (!TP || TP.el.contains(ev.target)) return; const t = ev.target.closest && ev.target.closest('#toc [data-page]'); if (t && t.dataset.page === pid) return; tabPopClose(); };   // 같은 타일 = 그 타일의 누르기가 닫음
    const onKey = ev => { if (!TP) return; if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); tabPopClose(); const t = $(`#toc [data-page="${CSS.escape(pid)}"]`); if (t) t.focus({ preventScroll: true }); return; }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { const bs = $$('.tp-r', TP.el); if (!bs.length) return; ev.preventDefault(); const i = bs.indexOf(document.activeElement); bs[(i < 0 ? (ev.key === 'ArrowDown' ? 0 : bs.length - 1) : (i + (ev.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length)].focus(); } };
    const onScroll = ev => { if (TP && !TP.el.contains(ev.target)) tabPopClose(); };
    // 마우스가 타일 · 팝업을 떠나 잠깐(0.7초) 지나면 저절로 닫힘 — 판을 가린 채 남지 않게(작가 ‘간략하게 · 팝업 같은 것’)
    let tmr = 0; const inR = (r, x, y, l, rt) => x >= r.left - l && x <= r.right + rt && y >= r.top - 6 && y <= r.bottom + 6;
    const onMove = ev => { if (!TP || ev.pointerType !== 'mouse') return; const t = $(`#toc [data-page="${CSS.escape(pid)}"]`), x = ev.clientX, y = ev.clientY;
      const inside = inR(TP.el.getBoundingClientRect(), x, y, 14, 6) || (t && inR(t.getBoundingClientRect(), x, y, 6, 16));
      if (inside) { clearTimeout(tmr); tmr = 0; } else if (!tmr) tmr = setTimeout(tabPopClose, 700); };
    document.addEventListener('pointerdown', onDown, true); document.addEventListener('keydown', onKey, true); document.addEventListener('pointermove', onMove, true); window.addEventListener('resize', tabPopClose); $('#toc').addEventListener('scroll', onScroll, true);
    TP = { el, page: pid, off: () => { clearTimeout(tmr); document.removeEventListener('pointerdown', onDown, true); document.removeEventListener('keydown', onKey, true); document.removeEventListener('pointermove', onMove, true); window.removeEventListener('resize', tabPopClose); const tc = $('#toc'); if (tc) tc.removeEventListener('scroll', onScroll, true); } };
    if (kb) { const f = $('.tp-r.on', el) || $('.tp-r', el); if (f) f.focus(); }
  }
  // v2.1 대분류 끌어 차례 — 구분선을 잡아 위아래로 끌면 그 묶음(구분선 + 타일)이 통째로 따라가고, 놓으면 차례가 저장된다(마우스 · 펜)
  // v2.2 소분류 타일도 끌어 차례(작가 건의 ‘차례끼리 순서도 드래그&드랍으로’) — 같은 대분류 안에서 위아래로, 다른 대분류의 구분선 아래로 가져가면 그 대분류로 옮겨진다.
  //      잡은 것이 손을 따라오고 나머지가 미끄러져 비켜 준다(sort.js VSort). 첫 구분선 위로는 못 간다(모든 타일은 어느 대분류 아래).
  function groupOf(sep) { const g = [sep]; let e = sep.nextElementSibling; while (e && !e.matches('.tsep, [data-add]')) { g.push(e); e = e.nextElementSibling; } return g; }
  function catDrag(sep, toc) {
    VSort.attach(sep, { axis: 'y', box: toc, scroller: () => toc, units: () => $$(':scope > .tsep[data-cat]', toc).map(s => groupOf(s)), onDrop: () => {
      const ids = $$('.tsep[data-cat]', toc).map(x => x.dataset.cat); const cur = M.cats().map(c => c.id);
      if (ids.join() !== cur.join()) tx('대분류 차례를 바꿨어요', put => ids.forEach((id, i) => put('cats', id, Object.assign({}, S.cats[id], { order: (i + 1) * 1024 }))));
    } });
  }
  function tileDrag(b, toc) {
    VSort.attach(b, { axis: 'y', box: toc, scroller: () => toc, units: () => $$(':scope > .tsep[data-cat], :scope > .tb[data-page]', toc).map(e => [e]), min: units => (units.length && units[0][0].matches('.tsep') ? 1 : 0), onDrop: () => {
      const id = b.dataset.page, p = S.pages[id]; if (!p) return;
      let sep = b.previousElementSibling; while (sep && !sep.matches('.tsep[data-cat]')) sep = sep.previousElementSibling;   // 놓은 자리 위의 구분선 = 대분류
      const cat = sep ? sep.dataset.cat : p.cat;
      const ids = []; let e = sep ? sep.nextElementSibling : toc.firstElementChild; while (e && !e.matches('.tsep, [data-add]')) { if (e.dataset.page) ids.push(e.dataset.page); e = e.nextElementSibling; }
      if (cat === p.cat && ids.join() === M.pagesOf(cat).map(x => x.id).join()) return;
      const c = S.cats[cat]; const label = cat !== p.cat ? `‘${p.name}’${eulOf(p.name)} ‘${c ? c.name : ''}’로 옮겼어요` : '소분류 차례를 바꿨어요';
      tx(label, put => ids.forEach((pid, i) => put('pages', pid, Object.assign({}, S.pages[pid], { cat, order: (i + 1) * 1024 }))));
    } });
  }
  const fzStop = () => { if (typeof Lock !== 'undefined' && Lock.frozen()) { Lock.ask(); return true; } return false; };   // v9.10 잠긴 채 작업존의 틀을 고치려 하면 — 번호부터
  function goPage(id) { const p = S.pages[id]; if (!p) return; if (M.hid('page', p)) { Lock.ask().then(ok => { if (ok) goPage(id); }); return; } $('#toc').classList.remove('open'); UI.tl = false; Guide.open(false); if (M.pageSpace(p) !== M.space()) { UI.mem[M.space()] = { page: UI.page, tab: UI.tab }; UI.space = M.pageSpace(p); } UI.page = id; const t = M.tabsOf(id); UI.tab = (t.find(x => x.id === UI.tab) || t[0] || {}).id || null; saveUI(); Canvas.select(null); render(); }
  // v2.4 새 소분류 창(js/newpage.js — 작가 건의 12/7 23:05 ‘드롭다운 말고 직관적으로’): 미니 차례에서 새 타일이 놓일 자리를 바로 짚는다.
  //      대분류 · 자리(그 대분류 안 몇 번째)까지 한 번에. 새 대분류는 그 자리에서 이름. 한 번의 되돌리기로 대분류 · 소분류 · 차례가 함께 돌아감.
  //      preset = 구분선 메뉴 ‘여기에 소분류 더하기’로 온 대분류(그 묶음 맨 아래에서 시작)
  async function addPage(preset) {
    if (fzStop()) return;
    const r = await NewPage.open({ preset, icons: ICONS }); if (!r) return;
    const p = uid('p'), t = uid('t'), z = uid('z'), now = Date.now();
    let cat = r.cat && S.cats[r.cat] ? r.cat : null;
    tx(`‘${r.name}’ 소분류를 만들었어요`, put => {
      if (!cat) { cat = uid('c'); put('cats', cat, { name: r.catName || '주제', space: M.space(), order: M.nextOrder(M.cats()), createdAt: now }); }
      const sibs = M.pagesOf(cat).map(x => x.id); const i = Math.max(0, Math.min(r.index || 0, sibs.length));
      const doc = { cat, space: M.space(), name: r.name, icon: r.icon || 'guide', createdAt: now };
      if (i >= sibs.length) put('pages', p, Object.assign(doc, { order: M.nextOrder(M.pagesOf(cat)) }));
      else { const ids = sibs.slice(); ids.splice(i, 0, p); ids.forEach((id, k) => put('pages', id, id === p ? Object.assign(doc, { order: (k + 1) * 1024 }) : Object.assign({}, S.pages[id], { order: (k + 1) * 1024 }))); }
      put('tabs', t, { page: p, name: '기본', order: 1024, createdAt: now }); put('zones', z, { tab: t, name: '기본', order: 1024, createdAt: now });
    }, { quiet: true });
    goPage(p);
  }
  // v2.6 분야(위 띠 탭) 바꾸기 — 분야마다 보던 소분류 · 탭을 기억(UI.mem). 스크랩존을 처음 열면 기본 소분류를 하나 만든다
  function setSpace(sp) {
    sp = M.spOk(sp);
    if (sp === M.space()) { Guide.open(false); render(); return; }
    UI.mem[M.space()] = { page: UI.page, tab: UI.tab };
    UI.space = sp; const m = UI.mem[sp] || {};
    const p = S.pages[m.page]; UI.page = p && M.pageSpace(p) === sp ? p.id : null;
    const t = S.tabs[m.tab]; UI.tab = UI.page && t && t.page === UI.page ? t.id : null;
    if (!UI.page) { ensureDefaults(); const f = M.pages()[0]; UI.page = f ? f.id : null; UI.tab = f ? ((M.tabsOf(f.id)[0] || {}).id || null) : null; }
    saveUI(); Guide.open(false); Canvas.select(null); Canvas.V.lastPage = null; render();
    if (typeof Lock !== 'undefined') Lock.nudge();   // v9.10 작업존에 처음 왔는데 비밀번호가 없으면 한 번 묻는다
  }
  async function renamePage(id) { const p = S.pages[id]; if (!p || fzStop()) return; const v = await U.prompt('소분류 이름', '이름', p.name); if (!v) return; tx('소분류 이름', put => put('pages', id, Object.assign({}, S.pages[id], { name: v })), { quiet: true }); }
  async function pageMenu(id, x, y) {
    const p = S.pages[id]; if (!p || fzStop()) return; const pr = typeof Lock !== 'undefined' ? Lock.pubRow('pages', p) : null; const n = M.countPage(id) + M.tabsOf(id).reduce((k, t) => k + M.zonesOf(t.id).reduce((q, z) => q + M.groupsOf(z.id).length, 0), 0); const cats = M.cats();   // v3 그룹 상자도 셈
    const cp = typeof Clip !== 'undefined' && M.tabsOf(id).some(t => M.zonesOf(t.id).length) ? Clip.menuRow('이 소분류에 붙여넣기') : null;   // v3.2 — 그 소분류의 지금 탭(없으면 첫 탭)의 구역
    const r = await U.menu([{ header: p.name }, ...(cp ? [cp, 'sep'] : []), { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, { id: 'icon', label: '그림 바꾸기', icon: 'icon', kids: ICONS.map(k => ({ id: 'icon:' + k, label: k, svg: k, on: (p.icon || 'guide') === k })) }, { id: 'cat', label: '대분류 옮기기', icon: 'move', kids: cats.map(c => ({ id: 'cat:' + c.id, label: c.name, on: c.id === p.cat })) }, ...(pr ? [pr] : []), 'sep', { id: 'del', label: n ? '지우기 — 비어 있을 때만' : '지우기', icon: 'trash', danger: !n, dim: !!n }], x, y);
    if (!r) return;
    if (r === 'cpaste') Clip.pasteHere({ page: id });
    else if (r === 'pub') Lock.togglePub('pages', id);   // v9.10
    else if (r === 'rename') renamePage(id);
    else if (r.startsWith('icon:')) tx('그림', put => put('pages', id, Object.assign({}, S.pages[id], { icon: r.slice(5) })), { quiet: true });
    else if (r.startsWith('cat:')) tx('대분류 옮기기', put => put('pages', id, Object.assign({}, S.pages[id], { cat: r.slice(4), order: M.nextOrder(M.pagesOf(r.slice(4))) })), { quiet: true });
    else if (r === 'del' && !n) { const tabs = M.tabsOf(id); tx(`‘${p.name}’${eulOf(p.name)} 지웠어요`, (put, del) => { tabs.forEach(t => { M.zonesOf(t.id).forEach(z => del('zones', z.id)); del('tabs', t.id); }); del('pages', id); }); if (UI.page === id) { UI.page = null; UI.tab = null; } render(); }
  }
  async function renameCat(id) { const c = S.cats[id]; if (!c || fzStop()) return; const v = await U.prompt('대분류 이름', '이름', c.name); if (!v) return; tx('대분류 이름', put => put('cats', id, Object.assign({}, S.cats[id], { name: v })), { quiet: true }); }
  async function catMenu(id, x, y) {
    const c = S.cats[id]; if (!c || fzStop()) return; const cats = M.cats(), i = cats.findIndex(q => q.id === id); const n = M.pagesOf(id).length;
    const r = await U.menu([{ header: `대분류 — ${c.name}` }, { id: 'add', label: '여기에 소분류 더하기', icon: 'plus' }, { id: 'rename', label: '이름 바꾸기', icon: 'edit' }, { id: 'up', label: '위로', icon: 'up', dim: i <= 0 }, { id: 'down', label: '아래로', icon: 'down', dim: i >= cats.length - 1 }, 'sep', { id: 'del', label: n ? '지우기 — 비어 있을 때만' : '지우기', icon: 'trash', danger: !n, dim: !!n }], x, y);
    if (r === 'add') addPage(id);
    else if (r === 'rename') renameCat(id);
    else if ((r === 'up' && i > 0) || (r === 'down' && i < cats.length - 1)) { const j = r === 'up' ? i - 1 : i + 1; const a = cats[i], b = cats[j]; tx('대분류 차례', put => { put('cats', a.id, Object.assign({}, a, { order: b.order || 0 })); put('cats', b.id, Object.assign({}, b, { order: a.order || 0 })); }, { quiet: true }); }
    else if (r === 'del' && !n) tx(`‘${c.name}’ 대분류를 지웠어요`, (put, del) => del('cats', id));
  }

  /* ---------- 주소 줄 · 위 띠 탭 ---------- */
  function renderPath() {
    const page = Canvas.curPage(), tab = Canvas.curTab(page);
    const segs = [`<button type="button" class="pseg early" data-home>${M.SPN[M.space()]}</button>`];
    if (UI.guide) segs.push(`<i>›</i><button type="button" class="pseg cur">안내</button>`);
    else if (UI.tl) segs.push(`<i>›</i><button type="button" class="pseg cur">타임라인</button>`);   // v6.0
    else if (page) { segs.push(`<i>›</i><button type="button" class="pseg ${tab ? '' : 'cur'}" data-page="${esc(page.id)}">${esc(page.name)}</button>`); if (tab) segs.push(`<i>›</i><button type="button" class="pseg cur">${esc(tab.name)}</button>`); }
    const ps = $('#psegs'); ps.innerHTML = segs.join('');
    const home = $('[data-home]', ps); if (home) home.addEventListener('click', () => { Guide.open(false); const p = M.pages()[0]; if (p) goPage(p.id); });
    const pb = $('[data-page]', ps); if (pb) pb.addEventListener('click', () => goPage(pb.dataset.page));
    const sp = M.space();
    const tx2 = $('#tabsx'); tx2.innerHTML = `<div class="tscr"><button type="button" class="ttab ${!UI.guide && sp === 'video' ? 'on' : ''}" data-t="main">${Icons.svg('drawer', 'ic')}<span class="t"><b>영상함</b></span></button><button type="button" class="ttab ${!UI.guide && sp === 'scrap' ? 'on' : ''}" data-t="scrap" title="스크랩존 — 인터넷 링크 · 메모 · 유튜브 · 그림">${ic('bookmark')}<span class="t"><b>스크랩존</b></span></button><button type="button" class="ttab ${!UI.guide && sp === 'story' ? 'on' : ''}" data-t="story" title="이야기존 — 조각글 · 영감 카드 · 화 보드 · 원고">${Icons.svg('book', 'ic')}<span class="t"><b>이야기존</b></span></button><button type="button" class="ttab ${!UI.guide && sp === 'input' ? 'on' : ''}" data-t="input" title="인풋존 — 만화 · 드라마 · 소설 장면 · 영상 · 링크를 모아 왜 좋은지 적고 다시 보기(이야기존 틀 · 원고 자리는 문서)">${Icons.svg('seeds', 'ic')}<span class="t"><b>인풋존</b></span></button><button type="button" class="ttab ${!UI.guide && sp === 'work' ? 'on' : ''}" data-t="work" title="작업존 — AI로 만드는 것 · 만든 것의 링크 · 메모 · 문서를 모아 두는 곳(‘첫 화면’ 말고는 비밀번호로)">${ic('tools')}<span class="t"><b>작업존</b></span></button></div>`;   // v9.9 안내 탭은 뺌 — 톱니 › 안내
    $$('.ttab', tx2).forEach(b => b.addEventListener('click', () => { if (b.dataset.t === 'guide') Guide.open(true); else setSpace(b.dataset.t === 'main' ? 'video' : b.dataset.t); }));
    document.body.classList.toggle('vb-scrap', sp === 'scrap'); document.body.classList.toggle('vb-story', M.storyLike(sp)); document.body.classList.toggle('vb-input', sp === 'input'); document.body.classList.toggle('vb-work', sp === 'work');   // v9.5 인풋존 = 이야기존 틀(같은 모양)
    $('#stage').hidden = !!UI.guide; $('#libbar').classList.toggle('vb-dim', !!UI.guide); $('#libbar').classList.toggle('vb-tldim', !UI.guide && !!UI.tl);   // v6.0 타임라인에서는 판 단추가 쉬고 상자 단추만 그대로
  }
  // v2.6 스크랩존 ＋ 위젯 › 링크 넣기 — 주소(여러 줄 · [제목](주소) · 윗줄이 제목)를 붙여넣으면 링크 위젯(유튜브 주소는 영상 위젯)
  async function linkDialog(zoneId) {
    const z = S.zones[zoneId]; if (!z) return;
    const v = await U.dialog({ title: `‘${z.name}’에 링크 넣기`, text: '주소를 붙여넣으세요 — 여러 줄도 한 번에. 윗줄에 적은 글은 그 링크의 제목이 돼요.', fields: [{ id: 't', label: '주소', type: 'textarea', rows: 6, placeholder: 'https://…' }], ok: '넣기' });
    if (!v || !v.t.trim()) return;
    const r = Scrap.readText(v.t, '', ''); if (!r.links.length && !r.yt.length) { U.toast('주소가 없어요 — https:// 로 시작하는 주소를 넣어 주세요'); return; }
    Canvas.placeScrap(r, zoneId, null);
  }
  async function pasteDialog(zoneId) {
    const z = S.zones[zoneId]; if (!z) return;
    const v = await U.dialog({ title: `‘${z.name}’에 영상 담기`, text: '유튜브 링크를 붙여넣으세요 — 여러 개도 한 번에. 담기 단추의 꾸러미도 돼요.', fields: [{ id: 't', label: '링크', type: 'textarea', rows: 5, placeholder: 'https://youtu.be/…' }], ok: '담기' });
    if (!v || !v.t.trim()) return;
    let entries = YTL.read(v.t); if (!entries.length) { U.toast('유튜브 링크가 없어요'); return; }
    if (entries.some(e => e.kind === 'playlist')) { U.toast('재생목록을 읽는 중…', 2000); const x = await YTL.expand(entries); entries = x.entries; x.lists.filter(l => l.failed).forEach(() => U.toast('재생목록을 읽지 못했어요 — 비공개 목록이면 ‘일부 공개’로 바꾸거나 담기 단추로', 4500)); }
    const r = Canvas.putEntries(entries, zoneId, null, null);
    Canvas.sayPut(r, z, null, null);   // v4.12 같은 영상 알림 · v4.12.1 이미 있으면 넣지 않고 그 자리 + 가서 보기 · 그래도 넣기
  }

  /* ---------- 링크 · 백업 ---------- */
  async function copyLink() {
    if (typeof FB === 'undefined') { U.toast('공유 저장소가 없어요'); return; }
    const link = FB.link(); let ok = false;
    try { await navigator.clipboard.writeText(link); ok = true; } catch (e) { ok = false; }
    if (ok) { U.toast('링크를 복사했어요 — 폰 · 다른 PC · 다른 사람에게 붙여넣으면 같은 영상함', 4000); return; }
    U.dialog({ title: '이 영상함 링크', text: '이 링크를 아는 사람은 누구나 같은 자료를 보고 고쳐요. 복사해 두세요.', body: `<div class="vb-code"><textarea readonly spellcheck="false" aria-label="링크">${esc(link)}</textarea></div>`, cancel: false, ok: '닫기', onMount: d => { const ta = $('textarea', d); setTimeout(() => { ta.focus(); ta.select(); }, 30); } });
  }
  async function exportData() {
    if (typeof Lock !== 'undefined' && Lock.locked() && !(await Lock.ask())) return;   // v9.10 잠긴 채로는 내보내지 않음(백업 파일에는 전부 들어가므로)
    const data = {}; DATA_COLLS.forEach(c => { data[c] = S[c]; });
    const o = { app: '영상함', v: 1, at: new Date().toISOString(), box: Store.boxId || null, data };
    // v2.9 문서 본문(bodies)도 — 위젯만 있고 본문이 빠지지 않게(그림 · 파일 원본은 받는 주소만)
    const rich = i => typeof Memo !== 'undefined' && Memo.rich(i);   // v4.11 서식 있는 영상 메모(본문은 같은 bodies 칸)
    const docs = Object.values(S.items).filter(i => i.kind === 'doc' || (i.kind === 'text' && i.at) || rich(i)); if (docs.length) { U.toast(`문서 · 글 · 서식 메모 ${docs.length}개의 본문을 모으는 중…`, 8000); o.bodies = {}; for (const d of docs) { try { const b = rich(d) ? await Memo.bodyOf(d) : await Docs.body(d.id); if (b) o.bodies[d.id] = { blocks: b.blocks, chars: b.chars || 0 }; } catch (e) { /* 그 문서만 빠짐 */ } } }
    // v9.9 책 본문(틀의 칸 · 표제 · 장 — 그림은 저장소의 것을 가리키는 이름표만)
    if (typeof Book !== 'undefined') { const bks = Book.books(); if (bks.length) { o.books = {}; for (const w of bks) { try { const b = await Book.load(w.id); if (b) o.books[w.id] = Book.pack(b); } catch (e) { /* 그 책만 빠짐 */ } } } }
    const blob = new Blob([JSON.stringify(o)], { type: 'application/json' }); const a = document.createElement('a');
    const d = new Date(), pad = n => String(n).padStart(2, '0'); a.download = `영상함 백업 ${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}${pad(d.getMinutes())}.json`;
    a.href = URL.createObjectURL(blob); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    const n = DATA_COLLS.reduce((k, c) => k + Object.keys(S[c]).length, 0); U.toast(`백업 파일로 내보냈어요 — 문서 ${n}개${o.bodies ? ` · 본문 ${Object.keys(o.bodies).length}개(문서 · 글 위젯 · 서식 메모)` : ''}`, 3000);
  }
  function importDialog() {
    if (typeof Lock !== 'undefined' && Lock.locked()) { Lock.ask().then(ok => { if (ok) importDialog(); }); return; }   // v9.10
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.addEventListener('change', async () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      let j = null; try { j = JSON.parse(await f.text()); } catch (e) { U.toast('백업 파일이 아니에요'); return; }
      const r = importData(j); if (r) U.toast(`가져왔어요 — 문서 ${r.n}개(새로 ${r.added} · 덮어씀 ${r.over})`, 4000, { label: '되돌리기', fn: undo });
    });
    inp.click();
  }
  // 백업 JSON → 공유 저장소(같은 id는 덮어쓰고, 없는 것은 더한다 · 지우지 않는다). 옛 썸네일(data · asset)은 버린다 — 웹판은 유튜브 그림을 바로 쓴다.
  function importData(j) {
    const data = j && (j.data || j); if (!data || typeof data !== 'object' || !DATA_COLLS.some(c => data[c] && typeof data[c] === 'object')) { U.toast('영상함 백업 파일이 아니에요'); return null; }
    let n = 0, added = 0, over = 0;
    tx(null, put => {
      DATA_COLLS.forEach(c => Object.entries(data[c] || {}).forEach(([id, doc]) => {
        if (!doc || typeof doc !== 'object' || !/^[\w-]{1,64}$/.test(id)) return;
        const body = Object.assign({}, doc); delete body.id;
        if (body.thumb && body.thumb.k !== 'url') body.thumb = null;
        if (c === 'items' && body.vid && !body.zone && !body.tarae) return;   // 첫 판의 찌꺼기(v4 타래의 장은 zone 없이 tarae — 들임)
        if (c === 'items' && body.mat && !(j.bodies && j.bodies[id] && Array.isArray(j.bodies[id].blocks)) && !(S.items[id] && S.items[id].mat === body.mat)) delete body.mat;   // v4.11 서식 메모의 본문이 파일에 없으면 글만(이 함에 같은 본문이 그대로 있으면 둠)
        if (S[c][id]) over++; else added++; n++;
        put(c, id, body);
      }));
    }, { quiet: true, raw: true });   // v3 가져오기는 꺼 둔 구역을 켜지 않음(백업 그대로)
    if (typeof YTAPI !== 'undefined') YTAPI.fillSoon();
    // v2.9 문서 본문(백업 파일의 bodies) — 위젯이 함께 들어온 것만
    if (j.bodies && typeof j.bodies === 'object') Object.entries(j.bodies).forEach(([id, bd]) => { if (!bd || !Array.isArray(bd.blocks) || !/^[\w-]{1,64}$/.test(id) || !S.items[id] || (S.items[id].kind !== 'doc' && S.items[id].kind !== 'text' && !(typeof Memo !== 'undefined' && Memo.rich(S.items[id])))) return; Store.putBody(id, { blocks: bd.blocks, chars: bd.chars || 0, at: Math.max(Date.now(), (S.items[id].mat || 0) + 1) }).catch(() => {}); if (typeof Docs !== 'undefined') Docs.forget(id, bd); });
    if (j.books && typeof j.books === 'object' && typeof Book !== 'undefined') Object.entries(j.books).forEach(([id, bd]) => { if (!bd || !Array.isArray(bd.ents) || !/^[\w-]{1,64}$/.test(id) || !S.items[id] || S.items[id].kind !== 'book') return; Book.forget(id); Store.putBody(id, Object.assign(Book.pack(bd), { at: Date.now() })).catch(() => {}); });   // v9.9 책 본문
    render();
    return { n, added, over };
  }

  // v6.0.1 한 칸이 그리다 막혀도 나머지(특히 타임라인)는 그림 — 막힌 칸은 콘솔에 이름을 남김
  function render() {
    const run = (n, f) => { try { f(); } catch (e) { console.error(`[영상함] 그리다 막힘 — ${n}`, e); } };
    run('차례', renderToc); run('주소', renderPath);
    { const cs = $('#cstage'); if (cs) cs.classList.toggle('vb-tlon', !!UI.tl); }   // v6.0.3 판을 그리기 전에 보이게 — 숨은 판을 재면 구역 띠가 가장 작은 높이(248)로 남아 위젯이 잘려 보임(작가 12/12 23:32 타임라인 카드 → 판)
    run('판', () => Canvas.render()); run('미리보기 칸', () => Preview.render()); run('상자', () => Box.render()); run('레이어 창', () => Layers.render());
    if (typeof Trash !== 'undefined') run('휴지통', () => Trash.render());
    if (typeof Side !== 'undefined' && Side.floats) run('띄운 창', () => Side.floats());   // v8.3 무드보드 · 키워드 보관함 등을 창으로
    if (typeof Watch !== 'undefined') run('보기 창', () => Watch.render());
    if (typeof Timeline !== 'undefined') run('타임라인', () => Timeline.render());
    run('뒤로 · 앞으로', () => { Nav.note(); Nav.paint(); });
    if (typeof Sample !== 'undefined') run('창 크기 견본 띠', () => Sample.sync());   // v9.8.1
    if (typeof Book !== 'undefined') run('책 틀 견본 띠', () => Book.sampleSync());   // v9.9
  }
  return { boot, render, afterSync, addPage, goPage, setSpace, pasteDialog, linkDialog, renderPath, applyTheme, copyLink, exportData, importData, Nav, install, get canInstall() { return !!desk.prompt; }, get standalone() { return desk.standalone; } };
})();
document.addEventListener('DOMContentLoaded', () => App.boot());
