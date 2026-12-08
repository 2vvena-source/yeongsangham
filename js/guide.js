/* ============================================================
   guide.js · 안내 — 쓰는 법 다섯 줄 + 담기 단추(북마클릿) 만들기 · 시험
     v1.1(작가 12/7 13:47 ‘영상함에 담기 — 눌러도 변화가 없음 · 복사도 안 됨’): 단추 만들기를 ‘코드 보기 · 복사’ 창(글 칸을 골라 둠 + 복사 단추)으로 바꾸고,
     즐겨찾기에 붙여넣는 길을 그림(즐겨찾기 추가 창 모양)으로. 단추를 눌렀을 때 보여야 하는 것(검은 창)과 안 보일 때 볼 곳을 적음.
   ============================================================ */
const Guide = (() => {
  const { $, $$, el, esc } = U;
  const ic = (k, c = 'ic') => Icons.ui(k, c);
  let built = false;
  function build() {
    const g = $('#guide'); if (!g || built) return; built = true;
    g.innerHTML = `<div class="vb-gd">
      <h2>영상함 쓰는 법</h2>
      <ol class="vb-gl">
        <li><b>담기</b> — 유튜브 링크를 복사해 캔버스 위에서 <kbd>Ctrl</kbd>+<kbd>V</kbd>. 마우스가 있는 구역(없으면 지금 구역)에 영상 위젯으로 바로 서요. 오른쪽 <b>상자</b>는 모아 두었다 나중에 놓는 곳(폰 · iPad는 상자를 열고 붙여넣기 칸에).</li>
        <li><b>놓기</b> — 상자의 줄을 끌어 구역에 놓으면 영상 위젯. ‘전부 ○○에’는 한 번에.</li>
        <li><b>작업대</b> — 머리줄을 끌면 옮기고, 오른쪽 아래 모서리를 끌면 크기. 누른 것이 맨 위. 썸네일을 누르면 유튜브(새 탭). 메모는 위젯 아래 칸에 바로.</li>
        <li><b>차례 · 탭 · 뒤로</b> — 차례의 <b>소분류 타일</b>을 잡아 위아래로 끌면 차례가 바뀌고(다른 대분류 아래로 가져가면 그리로 옮겨져요), <b>대분류 구분선</b>을 끌면 묶음째, <b>탭</b>을 좌우로 끌면 탭 차례가 바뀌어요. 주소 줄 왼쪽의 <b>‹ ›</b>는 조금 전에 보던 곳으로(<kbd>Alt</kbd>+<kbd>←</kbd> <kbd>→</kbd>), 소분류 머리의 <b>‹ ›</b>는 앞 · 다음 소분류로.</li>
        <li><b>보기 셋</b> — 주소 줄의 <b>[탭 | 이어보기 | 전체]</b>. 탭 = 탭 하나씩 · <b>이어보기</b> = 이 소분류의 탭을 위아래로 이어서 한 판(굴리면 탭 줄이 맨 위 탭을 따라가고, 탭을 누르면 그 자리로 굴러가요) · <b>전체</b> = 이 소분류의 영상 전부를 썸네일로 — 썸네일은 유튜브, 아래 글은 작업대의 그 자리로.</li>
        <li><b>미리보기 칸</b> — 주소 줄 맨 왼쪽 단추. 캔버스 왼쪽에 <b>탭마다 작은 그림</b>(그 탭의 구역 · 위젯 · 썸네일)이 세로로 서요. 누르면 그 탭(이어보기는 그 자리로 굴러가요) · 우클릭 = 탭 메뉴 · 끌어서 차례 · 맨 아래 ‘＋ 탭’. 다시 누르면 접혀요(이 기기만 기억).</li>
        <li><b>스크랩존</b> — 위 띠의 둘째 탭. 차례 · 탭 · 구역은 영상함과 같고 따로 써요. 주소를 복사해 판에 붙여넣으면(Ctrl+V) <b>링크</b> — 여러 줄도 한 번에, 윗줄에 적은 글은 제목으로. 링크는 작게 두면 한 줄 · 키우면 메모 · 더 키우면 카드, 마우스를 올리면 전체 제목과 주소가 보여요. <b>그림</b>은 붙여넣거나 끌어 놓으면 줄여서 저장(누르면 크게) · 글만 붙여넣으면 <b>메모</b> · 유튜브 주소는 영상 위젯. 구글 드라이브 파일은 ‘공유 › 링크 복사’ 해서 붙여넣으면 종류 표가 붙어요.</li>
        <li><b>파일</b>(v2.7) — 한글 · PDF · 워드 · 압축 같은 파일은 판에 끌어 놓거나, 복사해 붙여넣거나, ‘＋ 위젯 › 파일 올리기…’로. <b>원본 그대로</b> 함에 올라가요(한 파일 100MB 미만). 모양은 링크처럼 한 줄 · 메모 · 카드, 올리는 동안 머리 줄에 막대가 차요. ↗(열기)를 누르면 PDF · 그림은 새 탭에서 보이고, 나머지는 내려받아져요. 지운 파일은 하루 뒤 저장소에서도 지워져요(그 사이 되돌리기 가능).</li>
        <li><b>새 소분류</b> — 차례 맨 아래 ‘더하기’(또는 대분류 구분선 우클릭 › ‘여기에 소분류 더하기’). 창 왼쪽의 작은 차례에서 <b>놓일 자리를 누르면</b> 새 타일이 그리로 가요(끌어도 · ↑ ↓ 로도). 맨 아래 ‘＋ 새 대분류’는 그 자리에서 이름을 적어요.</li>
        <li><b>X · 레이어 창 · 되돌리기</b> — X는 닫기만(보이지 않게). 다시 켜기 · 지우기 · 겹침 차례는 <b>레이어</b> 창에서. 실수는 <kbd>Ctrl</kbd>+<kbd>Z</kbd> 또는 알림의 ‘되돌리기’.</li>
        <li><b>저장 · 링크</b> — 공유 저장소에 바로 저장돼요(위 띠의 점이 ‘저장됨’이면 됐어요). <b>주소 끝의 <code>#b=…</code>가 이 영상함의 열쇠</b>: 톱니 › <b>링크 복사</b>로 폰 · 다른 PC · 다른 사람에게 주면 로그인 없이 같은 자료를 보고 고쳐요. 링크를 잃으면 찾을 길이 없으니 한 번은 메모해 두세요.</li>
        <li><b>제목 · 채널 · 길이 · 썸네일</b> — 링크만 넣어도 저절로 채워져요(유튜브에 직접 물어봄). <b>재생목록 링크</b>를 붙여넣으면 그 안의 영상이 통째로 들어와요(공개 · 일부 공개 목록).</li>
      </ol>

      <h2>담기 단추 — 링크가 없는 목록을 한 번에 집을 때 · 아무 사이트를 제목째 담을 때</h2>
      <p>보통은 링크만 붙여넣으면 돼요. 담기 단추는 유튜브의 <b>‘나중에 볼 동영상’ · 구독 · 비공개 재생목록</b>처럼 링크로는 못 읽는 페이지에서 보이는 영상을 한 번에 집어 올 때 씁니다(선택). PC 크롬 · 엣지 기준이에요.</p>
      <p>v2.6부터 유튜브가 아닌 사이트에서 누르면 그 페이지의 <b>제목 · 설명 · 대표 그림</b>을 복사해요 — 스크랩존에 붙여넣으면 카드 링크가 돼요. 예전에 넣은 단추는 아래에서 다시 끌어 즐겨찾기를 바꿔 주세요.</p>
      <ol class="vb-gl">
        <li><b>코드 복사</b> — <button type="button" class="ibtn primary" data-code>${ic('copy')}<span>단추 코드 보기 · 복사</span></button></li>
        <li><b>즐겨찾기 만들기</b> — 즐겨찾기 막대(<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>로 보이게)의 빈 곳을 <b>우클릭 → ‘페이지 추가…’</b>. 이름은 <b>영상함에 담기</b>, URL 칸에 복사한 코드를 <b>붙여넣기</b> → 저장.
          <div class="vb-bmdlg" aria-hidden="true"><div class="vb-bmdlg-t">북마크 추가</div><label><span>이름</span><i>영상함에 담기</i></label><label><span>URL</span><i>javascript:(async()=>{var T='YTBOX1'…</i></label><label><span>폴더</span><i>북마크바</i></label><div class="vb-bmdlg-b"><b>저장</b><em>취소</em></div></div>
          <span class="vb-gnote">또는 이 단추를 즐겨찾기 막대로 끌어다 놓아도 돼요: <span class="vb-bm-wrap"><a class="vb-bm" draggable="true" title="즐겨찾기 막대로 끌어다 놓으세요">${ic('bookmark')}<span>영상함에 담기</span></a></span></span></li>
        <li><b>시험</b> — 유튜브에서 <b>영상 페이지</b>를 열고 즐겨찾기의 ‘영상함에 담기’를 누르면, 화면 위에 <b>검은 창 ‘영상함에 담는 중…’</b>이 떴다가 ‘영상 1개를 복사했어요’로 바뀌어요. 영상함으로 돌아와 <kbd>Ctrl</kbd>+<kbd>V</kbd> → 상자에 제목 · 썸네일과 함께.</li>
        <li><b>검은 창이 안 뜨면</b> — 즐겨찾기를 우클릭 → ‘수정’ → URL이 <b>javascript:(async</b> 로 시작하는지 보세요. 다른 글이 들어 있으면 1 · 2를 다시. 창은 뜨는데 다른 말이 적혀 있으면 그 말을 그대로 알려 주세요.</li>
      </ol>
      <p class="vb-gnote">옛 재생목록을 옮길 때: 유튜브에서 재생목록의 <b>공유 › 링크 복사</b> → 캔버스의 구역 위에서 붙여넣기 → 그 구역에 통째로 서요(폰에서는 상자에 붙여넣고 ‘전부 ○○에’). 목록이 ‘비공개’면 먼저 <b>일부 공개</b>로 바꾸거나(링크 아는 사람만 봄), 그 페이지에서 담기 단추를 쓰세요. 이미 담긴 영상은 새로 담지 않고 제목 · 채널 · 길이만 채워요.</p>

      <h2>폰에서 모으기 — 하나씩 붙여넣지 않아도</h2>
      <ol class="vb-gl">
        <li><b>유튜브 ‘저장’으로 모으기(가장 편함)</b> — 폰 유튜브 앱에서 영상 아래 <b>저장</b> → 재생목록 하나(예: ‘영상함 대기’, 공개 설정은 <b>일부 공개</b>)에 넣기만 하세요. 그 재생목록의 <b>링크를 한 번</b> 영상함에 붙여넣으면 안의 영상이 전부 들어와요(제목 · 채널 · 길이 · 썸네일까지). 이미 담긴 영상은 저절로 건너뛰니 같은 링크를 다시 붙여넣어도 돼요 — 목록을 비울 필요 없음.</li>
        <li><b>폰만으로</b> — 유튜브 공유 → <b>메모</b>(또는 카톡 ‘나와의 채팅’)에 링크를 쌓아 두세요. 나중에 메모를 통째로 복사해 영상함 상자에 <b>붙여넣기 한 번</b> → 링크를 전부 알아보고 제목까지 저절로 채워요.</li>
        <li><b>폰 영상함</b> — 열면 상자가 먼저 열려요. 붙여넣기 칸을 누르고 ‘붙여넣기’. 놓는 건 ‘전부 ○○에’로 한 번에, 캔버스 정리는 PC에서.</li>
      </ol>

      <h2>폰 · PC 앱으로 쓰기</h2>
      <ol class="vb-gl">
        <li><b>폰 · iPad</b> — 톱니 › 링크 복사로 받은 주소를 폰 브라우저에서 한 번 열면 그 뒤로는 기억해요(자료도 같음). 아이폰 Safari는 공유 › <b>홈 화면에 추가</b>, 안드로이드 크롬은 ⋮ › <b>홈 화면에 추가</b> — 아이콘이 생겨 앱처럼 열려요.</li>
        <li><b>PC 앱</b> — 크롬 · 엣지에서 주소창 오른쪽 끝의 <b>설치 아이콘</b>(모니터에 화살표) 또는 톱니 메뉴의 <b>‘PC 앱으로 설치’</b>. 제 창과 아이콘이 생겨요(브라우저 탭 없이).</li>
        <li><b>백업</b> — 톱니 › <b>내보내기</b>로 파일 하나(.json)를 받아 두면, 새 영상함에 <b>가져오기</b>로 그대로 돌아와요.</li>
      </ol>
    </div>`;
    const a = $('.vb-bm', g); a.href = YT.BOOKMARKLET;
    a.addEventListener('click', ev => { ev.preventDefault(); U.toast('누르지 말고 즐겨찾기 막대로 끌어다 놓으세요 — 또는 위의 ‘단추 코드 보기 · 복사’', 3500); });
    $('[data-code]', g).addEventListener('click', () => codeDialog());
  }
  // 단추 코드 창: 글 칸에 코드를 골라 두고, ‘복사’ 단추(눌러서 복사 — 막히면 Ctrl+C로)
  function codeDialog() {
    U.dialog({ title: '담기 단추 코드', text: '‘복사’를 누르거나, 칸의 글이 전부 골라져 있으니 Ctrl+C. 즐겨찾기 추가 창의 URL 칸에 붙여넣으세요.', wide: true, cls: 'vb-codedlg',
      body: `<div class="vb-code"><textarea readonly spellcheck="false" aria-label="담기 단추 코드"></textarea><div class="vb-code-b"><button type="button" class="ibtn primary" data-copy>${ic('copy')}<span>복사</span></button><span class="vb-code-s" aria-live="polite"></span></div></div>`,
      cancel: false, ok: '닫기',
      onMount: d => {
        const ta = $('textarea', d), st = $('.vb-code-s', d); ta.value = YT.BOOKMARKLET;
        const sel = () => { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); ta.scrollTop = 0; };
        setTimeout(sel, 30);
        $('[data-copy]', d).addEventListener('click', async () => {
          sel(); let ok = false;
          try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
          try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(YT.BOOKMARKLET); ok = true; } } catch (e) { /* 막힘 */ }
          st.textContent = ok ? '복사했어요 — 즐겨찾기 추가 창의 URL 칸에 붙여넣기' : '복사가 막혔어요 — 칸의 글이 골라져 있으니 Ctrl+C로 복사하세요';
        });
        ta.addEventListener('click', sel);
      } });
  }
  function open(on) {
    build(); if (on == null) on = !UI.guide; if (!!UI.guide === !!on) { if (on) $('#guide').hidden = false; return; }
    UI.guide = !!on; saveUI(); $('#guide').hidden = !UI.guide; App.renderPath(); if (typeof App !== 'undefined') App.render();
  }
  return { build, open, codeDialog };
})();
