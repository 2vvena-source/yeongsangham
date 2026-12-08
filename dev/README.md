# 영상함 — 개발 README (v3 — 웹판 v1.4 + v2.1~v2.5(뒤로 · 끌어 차례 · Ctrl+V 캔버스 · 새 소분류 창 · 이어보기 · 전체 · 미리보기 칸) + v2.6 스크랩존 + v2.7 파일 올리기 + v2.8 문서 + v2.9 문서 꾸미기 · 집중모드 + v2.10 글 위젯 편집기 · v2.10.1 + v3 그룹 · 구역 끄기 · 켜기 · 글 위젯 창으로 크게 쓰기)

## v3 (12/8 밤 — v2.10 · v2.10.1 검수 통과 + 건의 ‘글 위젯 메뉴에 창으로 크게 쓰기 — 추가해 주세요’ · ‘정하신 것 두 가지 마음에 듭니다’ → 정한 대로 v3 그룹 + 구역 끄기 · 켜기)
- 그룹(js/groups.js 새 파일 — Groups): 작가 앱 작업실 견본 v3 · v3.1 · v3.2 · v7.1 · v7.2의 ‘그룹’(본앱 프레임 frames.js를 작업대에서) 그대로. 상자 = app.css · wb.css의 .frame(.fhead · .fname · .fcnt · .fbtn fold · fall · fmenu · .fbody > .fcanvas · .fmore · .rh) — 새 틀 없음.
  - 만들기: ＋ 위젯 › 그룹 · 판 빈 곳 우클릭 › 여기에 그룹 → 창 ‘그룹 만들기’(이름 · 색 — 색 줄 끝 ‘…’ = 작가 색 고르기 창) → 384×288(누른 자리 · 없으면 빈 곳 — 판 폭 안) · 색은 그룹 수만큼 돌아감(첫 그룹 분홍) · 알림 + 되돌리기.
  - 넣기 · 빼기(canvas.js wire): 위젯 이름 줄을 끌어 손이 상자(펴진 것 — 보이는 안쪽 · 이름 줄) 위에 오면 진한 테(.frame.drop) + ‘이름’에 넣기(.wbin) · 놓을 자리가 상자 밖이면 상자가 미리 커짐(.wb-grow — 놓으면 그 크기, 되돌리기 한 번) · 그룹 안의 위젯은 끄는 동안 판 위로(.wb-lift) · 같은 구역 안에서만 · 기록 ‘그룹에 넣기 · 그룹에서 꺼내기 · 위젯 옮기기’.
  - 상자: 이름 줄 끌기 = 통째로(8px · 위 끝 32) · 모서리 · 가장자리 = 크기(16px · 176×144 아래로 안 줄어듦) · 누르면 고름 + 맨 위 · 접기(› · 이름 줄 두 번 — 이름표만 ‘접힘 · N개’) · 전체보기(제자리에서 크게 — Esc · 바탕 · 위젯을 누르면 닫고 그 위젯) · 메뉴(이름 · 색… · 접기 · 전체보기 · 그룹 풀기 · 닫기 · ‘지우기는 레이어 창에서’ · 안쪽 빈 곳이면 ‘여기에 글 위젯’) · 넘치면 안에서 굴림 + 끝 흐림 + ‘▾ N개 더’ 알약.
  - 색 창: 작가 v3.1 · v3.2 그대로 — 견본 열 가지 + ‘…’(투명도 없이 · 처음 값 = 지금 색) · 고르는 동안 상자 · 레이어 창 색 네모에 바로 · 적용(되돌리기) · 취소 · Esc · 바탕을 칠하지 않음(.backdrop.wbhue) · 판 가운데쯤 상자 · 레이어 창을 가리지 않는 자리(spot · hueAvoid) · 색 고르기 창도 같은 자리 찾기.
  - 풀기 · 지우기(레이어 창 휴지통 — 묻는 창): 상자만 지우고 안의 위젯은 그 자리(판 기준 · 8px) · 겹친 차례는 구역 판의 맨 위로(서로의 차례 그대로). 닫기 = 상자째 눈 끄기(레이어 창 눈 · 닫힌 그룹 안의 줄 눈 = 그룹째 다시 보임).
  - 겹친 차례: 구역 판의 것끼리(위젯 · 그룹) · 그룹 안의 위젯끼리 — 그룹 안의 위젯을 누르면 그룹도 맨 위.
  - 레이어 창(layers.js): 그룹 줄(› 안의 줄 펴고 접기 — 이 기기만 UI.lfold · 눈 · 색 네모 = 색 창 · 이름 · 수 · 휴지통) 아래 안의 위젯 줄(들여씀) · 줄 끌기 laySort(작가 v7.2 — U.wtSort 대신): 유령 줄 · 점선 칸 · 그룹 줄 위 = 넣기(‘이름’에 넣기) · 그룹 밖 = 빼기(‘이름’에서 빼기) · 차례(= 겹침 차례) · 되돌리기 한 번 · Esc. 줄 · 구역 줄 우클릭 = 메뉴.
  - 위젯 메뉴 ‘그룹에서 빼기’(상자 옆 — 판 폭 안) · 상자 위에 붙여넣기 · 끌어 놓기(영상 · 링크 · 글 · 그림 · 파일 · 상자 줄) = 그 그룹 안(상자 안의 것 아래 · 상자 커짐).
  - 전체: 그룹 안의 영상도(판 위 자리로 차례 · 닫은 그룹 안의 것은 빠짐). 미리보기 칸: 상자(rect.f — 작가 그림 칸 그대로) · 안의 위젯은 상자 자리만큼 옮겨 그림(접은 · 닫은 그룹 안의 것은 뺌).
- 구역 끄기 · 켜기(작가 작업실 견본 v7.3 그대로 — 정한 것 ①): zones.off(되돌리기 한 번 · 기기와 상관없이) — 이어보기에서 이름표만(40px — 끄면 옅어지며 줄고 켜면 늘어나며 나타남) · 전체에서 빠짐 · 탭 보기는 그대로(꺼 둔 구역도 보임 — v1의 탭 보기 거르기는 걷음). 눈 = 이어보기 이름표 끝(.zey) · 레이어 창 구역 줄 앞(이어보기 · 전체 — .wbl-ze) · 구역 메뉴 ‘구역 끄기 / 켜기’. 꺼 둔 구역에 새로 놓으면(이어보기 · 전체) 그 구역을 함께 켬(store.js tx → Canvas.wake — 되돌리기 한 번 · 가져오기는 raw). 미리보기 칸도 이어보기에서 접힌 띠.
- 글 위젯 ‘창으로 크게 쓰기’(작가 건의): 위젯 메뉴 → 문서 창(docs.js open — 글 위젯도) · 제목 = 위젯 이름(비우면 ‘글 위젯’) · 꾸미기 · 문서 스타일 없음(판의 글 위젯에 없으므로) · 같은 본문(bodies) — 판의 글 위젯도 바로 따라감 · 창이 열린 동안 판의 그 글 위젯은 안 고침(알림 — 한 글은 한 곳에서) · 있는 곳 줄이 영상함이면 ‘영상함 › …’.
- 자료 모양 — 새 칸만(이사 없음): groups/{id} { zone, x, y, w, h, name, hue('n-…' | 'ink' | '#rrggbb'), folded?, hidden?, z, createdAt } · 위젯 group(그룹 id — 있으면 x · y는 상자 안쪽 기준 · 그룹이 없거나 다른 구역이면 판의 것으로 봄) · DATA_COLLS에 groups(백업 · 가져오기). 구역 · 탭 · 소분류 지우기는 그룹 상자도 셈(비어 있을 때만).
- 그 밖: freeSpot(fit — 그룹 상자는 판 폭 안) · takenOf(그룹 상자 = 찬 자리 · 안의 위젯은 빼고) · Canvas.pick(꺼 둔 구역 · 닫은 · 접은 그룹 안이면 그 자리 + 알림) · 안내 ‘그룹’ · ‘구역 끄기 · 켜기’ 줄 · 글 위젯 줄. vbox.css 맨 아래 v3 묶음.
- 제작자가 정한 것(작가에게 알림): 상자 위에 붙이거나 끌어 놓으면 그 안으로 · 뺀 것은 상자 옆 판 폭 안 · 레이어 창 줄을 눌러도 겹친 차례는 그대로(영상함은 줄 차례 = 겹침 차례라 줄이 뛰지 않게) · 글 위젯 창에는 꾸미기 없음.
- 시험: dev/test/v3.py(83가지).
- 남은 것: v3.1 함께 편집(덮어쓰기 막기) — 정한 것 ②.

## v2.10.1 (12/8 22:30 — 작가 ‘집중모드 조금만 더 어둡게’ · ‘글 위젯은 팝업되는 게 없는데 원래 이런가’ · ‘정하실 것은 당신의 판단대로’)
- 집중모드 바탕 .55 → .7(같은 색). 글 위젯은 작가 앱 작업대 글 위젯처럼 판 위에서 바로 쓰는 방식이 맞음(창은 문서만) — 꾸밈 막대는 글자를 끌어 고르면 뜸(.bubble.float).
- 정한 것(작가 ‘이게 뭔지 모르겠습니다. 당신의 판단대로’): ① 구역 끄기 · 켜기(설계서 요구 — 이어보기 · 전체에서 구역을 잠깐 숨기기, 물음 7-3 보류분) = v3 그룹과 함께 레이어 창의 구역 줄 눈 단추로. ② 함께 편집(요구 ‘링크 있는 사람끼리 함께 편집’) — 같이 보고 고치기는 이미 됨(링크 = 열쇠 · 바로 서로 보임). 남은 것 = 같은 문서 · 글 위젯을 두 곳(PC와 폰 · 두 사람)에서 열고 고칠 때 한쪽 글이 덮이지 않게 → v3.1(다른 곳에서 고치는 중 표시 · 읽기만으로 열기 · 바뀌면 새 글로).

## v2.10 (12/8 밤 — v2.9 검수(1 · 2 · 3 · 5 · 6 · 7 통과 — ‘문서마다 따로도 너무 좋습니다’) 뒤 작가 4 · 5 + ‘영상함 글 위젯도 문서 편집기로 · 그 외에 맞출 게 있으면 맞춰 주세요’)
- 집중모드(검수 4 ‘좀더 까맣게’): 문서 창 바탕 .scrim.vb-dscrim = rgba(28,24,16,.55)(작가 .scrim .22 그대로의 색 — 진하기만).
- 꾸미기 색(검수 5 ‘색상선택 창은 제 앱(스킬트리)의 색상선택창을 따르게’): 내지 선 색의 브라우저 색 칸(input type=color — 작가 settings.js도 이것) → 작가 앱 색 줄의 표준 자리(stylepal · editor swrow)처럼 줄 끝 ‘…’(.swb.more) = Picker.open(작가 picker.js — 색 면 · 색상 띠 · HEX · 스포이트, 투명도 없이 · 처음 값 = 지금 색). 끄는 동안 문서 · 고르기 카드에 바로(onPreview) · 적용 = 이 문서 deco.ink(#rrggbb 소문자 · tx quiet) · 취소 · 바깥 · Esc = 원래대로(Esc는 색 창만 — 꾸미기 · 문서 창은 그대로). 고른 색이 있으면 ‘지금 색’ 동그라미(연필 · 잉크 · 포인트 색을 고르면 걷힘 — 작가 색 줄과 같게). 꾸미기 창이 닫히면 색 창도.
- 글 위젯 = 작가 앱 편집기(작가 ‘영상함 글 위젯도 문서 편집기로’): 작업실 견본 wb.js의 작업대 글 위젯(fillBody · startText · stopEdit) 그대로 — docs.js fillText · paintText · startText · stopText.
  - 읽을 때 = 읽기만 편집기(서식 그대로 · 작가 wb.css .wbw-ed.edoc 13.5px/22px) · 몸을 누르면 그 자리에 커서로 편집기(caretRangeFromPoint · 못 찾으면 끝) · 한 번에 하나 · 바깥(.menu · .pick · .bubble · .bpop · .slash · .dlg · .backdrop · .selbar · .toast · .lightbox · .vb-lb 빼고)을 누르면 flush → 읽기로 · 다른 글 위젯을 누르면 앞 것 저장 뒤 그것 · Esc는 작가 앱처럼 편집기 밖에 초점이 있을 때만. ＋ 위젯 › 글 위젯은 만들자마자 편집기.
  - 본문 = 문서와 같은 bodies 칸(Docs.save — 글 위젯이면 위젯 body(글만, 2만 자) · chars · at도: 예전 판 · 이름표용). 편집기로 한 번도 안 고친 예전 글 위젯(at 없음)은 body 글을 줄마다 문단으로 읽음(저장소에 묻지 않음) — 고치면 그때 본문으로.
  - / 메뉴 · @ 문서 찾기(.slash)는 편집기가 글 칸 안에 띄워 작은 위젯이면 잘림 → 고치는 동안 MutationObserver로 같은 자리 그대로 body로 꺼냄(.slash.vb-lift fixed · 아래가 모자라면 그 줄 위로 · 항목 수가 바뀌면 다시 자리). 꾸밈 막대는 편집기가 스스로 띄움(.bubble.float — 작가 editor.js가 .wbw 안이면).
  - 넘치면 위젯 안에서 굴림 · 더 있는 쪽 끝 흐림(문서 위젯과 같은 .sf-s · .sf-e). 다른 기기가 고친 것: 위젯 at > 이 화면이 본 at이면 본문을 다시 · 위젯이 본문보다 먼저 오면(본문 at < 위젯 at) 1.2초 뒤 한 번 더(bodyAt — 문서 위젯도).
  - 정리 표: 편집기로 고친 글 위젯(at 있음)을 지우면 d:<id>(하루 뒤 bodies에서 지움). 백업: 문서 · 고친 글 위젯 본문 모두 bodies에(가져오기도 글 위젯 받음). 알림 ‘본문 n개(문서 · 글 위젯)’.
  - canvas.js: fillBody · paint의 글 위젯 길을 Docs로(예전 contenteditable 칸 · wireText 글 위젯 몫 걷음 — 영상 메모 · 링크 · 그림 · 파일 메모는 그대로) · addText → Docs.startText. vbox.css 예전 .wbw-ed 글 칸 규칙은 :not(.edoc)(편집기 전 · 빈 글 위젯 ‘누르면 여기에 써요’).
- 맞춘 것(작가 ‘그 외에 맞출게 있다면’): 톱니 메뉴 ‘이 영상함 링크 복사’ 그림이 빈칸이던 것(작가 icons.js에 'link' 없음) → 'copy'. 안내 ‘글 위젯’ 줄 · ‘꾸미기’ 줄에 ‘…’.
- 시험: dev/test/v210.py(25가지) · v29.py ⑤ 꾸미기 창 검사를 ‘…’로.

## v2.9 (12/8 저녁 — v2.7 · v2.8 검수(2 통과 · 말하지 않은 것은 문제없음) 뒤 작가 고칠 것 1 · 3 · 4 + 건의(집중모드 · 문서 꾸미기 내지 · 문서 위젯 투명 스크롤))
- 끌어 놓기(검수 1 ‘파일이 그냥 열려 버림’): 구역 띠 위에서만 놓기를 받던 것 → 판 어디에 놓아도 받음(띠 위면 그 자리, 아니면 지금 구역의 빈 자리 — 끄는 동안 그 띠에 불). 판 밖(위 띠 · 차례 · 상자 · 영상함 판)에 파일을 떨어뜨리면 브라우저가 파일을 열어 앱을 떠나지 않게 document에서 막고 알림(‘파일은 판 위에 놓아 주세요’ · 영상함이면 ‘스크랩존 판에 놓아 주세요’). 받는 곳(판 · 문서 창 편집기)이 먼저 받으면(defaultPrevented) 그대로.
- ↗(검수 3 ‘X 옆 박스 아이콘을 화살표로 — 영상함도 전부’): 작가 icons.js에 'out'이 없어 대신 나오던 상자 그림 → app.js가 Icons.UI.out(↗)을 얹음(icons.js는 그대로). 링크 · 파일 위젯 머리 · 카드 메뉴 · 위젯 메뉴 ‘열기(새 탭)’ · ‘유튜브에서 보기’. 영상 위젯 머리에도 ↗(유튜브에서 보기 — w.url 없으면 watch?v=, 새 탭).
- 문서 창이 안 닫힘(검수 4 — 새로고침 뒤에는 됨): 처음 열 때 편집기 파일을 불러오는 사이 다시 열리면(만들기 → 열기 + 누르기) 창이 두 겹 생겨 위의 것만 닫히던 것 → 여는 중 표(opening — 같은 문서면 같은 약속을 돌려줌) · build가 불러온 뒤 ‘그사이 닫았거나 다른 문서를 열었으면’ 그만둠 · close()가 여는 중도 취소.
- 집중모드(건의): 문서 창 위 단추(달 그림 · aria-pressed). 켜면 작가 앱 .scrim.on(어두운 바탕 — 누르면 닫힘), 끄면 바탕 없이 판을 보면서 씀. UI.dfocus(이 기기만 기억 · 처음은 켬 = 예전 그대로).
- 문서 꾸미기(건의 ‘내지 선택 등’): 문서 창 위 ‘꾸미기’ → 작가 앱 설정 ‘내지와 격자’ · ‘블록 사이 띄우기’와 같은 것을 문서마다 — 내지(무지 · 줄 · 격자 · 오선지 — 그림 카드 .tcs) · 내지 선 색(연필 · 잉크 · 포인트 색 · 직접 고르기) · 진하기(5~100%) · 블록 사이(0~100%) · ‘문서 스타일…’(DocStyle) · ‘기본값으로’(이 문서 deco 지움) · ‘모든 문서 기본값’(Store.saveSettings docbg · docbgInk · docbgOpacity · blockGap → conf/app). 위젯 deco { bg, ink, opa, gap } — 고른 것만 적음, 바꿀 때마다 tx(quiet — Ctrl+Z 됨). 창 = 작가 앱 .pick.spk 짜임(새 틀 없음), Esc · 바깥 누르기로 닫힘. 내지 그림은 작가 app.css .dbody.lined/.gridp/.staff 그대로(--paper-ink · --paper-o · --blkgap 변수만 문서마다), 위젯 몸 · 고르기 카드는 vbox.css에서 같은 결로.
- 문서 위젯 투명 스크롤(건의 ‘핸들로 조절한 크기를 넘어가면 투명 스크롤로’): 몸에 본문 전부(예전 12블록) · 넘치면 위젯 안에서 굴림. 막대는 작가 앱 규칙(*{scrollbar-width:none} — ‘스크롤바는 없애주실거죠’)대로 보이지 않고, 더 있는 쪽 끝만 작가 앱 .sf-s(위) · .sf-e(아래) 흐림(docs.js more — 굴릴 때 · 크기를 바꿀 때 ResizeObserver). 다시 그려도 굴린 자리 그대로. 꾸미기 내지도 위젯 몸에.
- 백업에 문서 본문(v2.8 남은 것): 내보내기에 bodies { id: { blocks, chars } }(Docs.body로 모음) · 가져오기는 위젯이 함께 들어온 문서만 Store.putBody + Docs.forget. 다른 기기에서 고친 문서는 위젯 at이 이 화면이 본 것보다 새면 본문을 다시 읽음(seenAt).
- 안내 ‘파일’ · ‘문서’ 줄 고침 · ‘문서 꾸미기 · 집중모드’ 줄. vbox.css 맨 아래 v2.9 묶음.
- 시험: dev/test/v29.py(27가지 — 끌어 놓기(띠 · 띠 밖 · 판 밖 · 영상함) · ↗(링크 · 파일 · 영상 · 메뉴) · 문서 창 두 번 열기 · 닫힘 · 집중모드 켬/끔 · 기억 · 꾸미기 창(내지 · 선 색 · 진하기 · 블록 사이 · 기본값으로 · 모든 문서 기본값 · Esc) · 되돌리기 · 위젯 굴림 · 흐림 · 백업 본문 · 가져오기).

## v2.8 (12/8 오후 — v2.6 검수 통과 · ‘이어서 진행해주세요’ = 물음 8-4 ② 문서(작가 ‘문서도 서식 기능 작동해야 함’ — 스킬트리 앱 편집기 · 서식 그대로))
- 작가 앱 편집기 그대로: js/ed/ = 작업실 견본(slug 4a58bc85-…)의 editor.js · docstyle.js · bullets.js · blockdrag.js · table.js · hangul.js · fonts.js · picker.js · crop.js · stylepal.js · stylemgr.js를 **한 글자도 고치지 않고** 옮김(작가 앱 index.html 차례). 고칠 일이 생기면 작가 앱 쪽에서 고친 판을 다시 받아 바꾼다.
- 늦게 불러오기: docs.js의 Docs.ready()가 처음 문서를 열거나 문서 위젯을 그릴 때 edshim → hangul → fonts → crop → blockdrag → table → bullets → editor → docstyle → stylepal → stylemgr를 차례로(?v=판 그대로). picker.js만 index.html에서 먼저(util.js 대화상자의 색 칸도 씀 — app.js의 임시 Picker는 뺌).
- js/edshim.js(받침): Store.settings(작가 기본값 글꼴 역할 · 내지 lined … + 함의 conf/app.settings) · saveSettings(patch — 속 객체 합치기 · null 지움) · record · undoTop(영상함 Undo에 fn 줄 — store.js undo가 부름) · onChange(scheduleRender → Store._emit) · Assets(문서 속 그림 → 파일 저장소 docimg/<id>, id = 받는 주소, 20MB) · SBMOCK.blobUrl(fonts.js용).
- js/docs.js: 문서 위젯(kind 'doc' — name · prev(첫머리 글 160자) · chars · styles(문서 스타일 { tpl, over }) · at) — 머리 = 문서 그림 · 이름 · ‘문서’ 표 · X, 몸 = 본문 첫 12블록을 읽기만 편집기로(서식 · 문서 스타일 그대로, 아래는 흐려짐) · 누르면 문서 창. 문서 창 = 작가 앱 stage.js 문서 창 짜임 그대로(#cstage 안 .scrim.on + aside.doc.popup > .dwrap > .dtools(#st-dpath · #st-dsave · 닫기) · .dhead(.dtitle .tile + h1#st-dtitle — wireEditable 결) · .dbody(내지) > .ehost) + Editor.mount({ load: 본문, save: 본문 저장, statusEl, onStyle: DocStyle.open, docs, onGoDoc }).
- 본문 저장: 함의 bodies 칸(문서 하나 = { blocks, chars, at } — Store.getBody · putBody · delBody, 이 기기만 모드면 localStorage vbox.body:<id>). 편집기 save는 기다리지 않고 바로 돌아옴(실패만 알림) · 위젯 prev · chars는 Store.write(되돌리기 칸 X). 문서 스타일 바꾸기는 tx(quiet).
- 닫기: ✕ · 어두운 바탕 · Esc(편집기 · 떠 있는 창이 먼저 — 작가 앱처럼 defaultPrevented · .backdrop · .menu · .pick이면 그쪽). 다른 곳에서 지우면 닫히고 이름을 바꾸면 제목도 따라감(Store.onChange). app.js 키(Ctrl+Z · Alt+←→ · Esc)와 box.js 붙여넣기는 .vb-doc · .edoc · .pick 안에서는 손대지 않음.
- 정리 표(v2.7 gone)에 문서도: 지운 문서 위젯 → d:<id> → 하루 뒤 bodies에서 지움. 문서 속 그림(docimg)은 정리하지 않음(되돌리기 · 같은 주소).
- 그 밖: ＋ 위젯(스크랩존) ‘문서’ · 전체 카드(.vb-dpage — 이름 + 첫머리) · 카드 메뉴 · 위젯 메뉴(문서 창으로 열기 · 이름 바꾸기) · 레이어(문서 그림) · Canvas.freeSpot 내보냄 · DATA_COLLS에 conf(백업에 편집기 설정) · 안내 ‘문서’ 줄 · vbox.css v2.8 묶음.
- 시험: dev/test/v28.py(35가지).
- 남은 것: 백업 파일에 문서 본문(bodies) 넣기 · 영상함 글 위젯 · 메모(v5)도 같은 편집기로 · 문서 링크(@)는 스크랩존 문서끼리만.

## v2.7 (12/8 오후 — 작가가 Blaze 요금제로 바꿈(예산 알림 1개) · ‘더할게있나요?’ = 물음 8-3 ② 파일 직접 올리기)
- 파일 저장소: Firebase Storage 기본 통 gs://vbox-yeongsangham.firebasestorage.app · **US-WEST1**(무료 한도 — 미국 세 지역 중 한국에서 가장 가까움) · Standard. 규칙(콘솔에 게시): `match /boxes/{boxId}/{allPaths=**}` — get: boxId 20자 이상 · create/update: 그리고 request.resource.size < 100MB · delete: boxId 20자 이상 · 목록(list)은 막음.
- fb.js: storage()(firebase-storage 13.4.0을 처음 쓸 때 불러옴) · db.putFile(rel, file, meta, onProg, ctl) → { url(받는 주소 — 토큰 붙음), size } · db.delFile(rel)(없으면 조용히). 길 = boxes/{boxId}/files/{fid}. store.js: Store.putFile · delFile(이 기기만 모드면 code 'local') · delBlob.
- 파일 위젯(kind 'file' — name · size · type · ext · path · url · state 'up'|'ok' · memo): 링크와 같은 모양(위젯에 .k-link도 — 한 줄 · 메모 · 카드 · 이름표 · 크기 끌기). 머리 = 종류 표(PDF · HWP · DOC · XLS · PPT · TXT · EPUB · ZIP · AUD · VID · IMG · ART · 그 밖은 확장자) · 이름 · 크기 · ↗ · X. 카드 = 큰 종류 표 + 종류 이름(그림 파일이면 받는 주소의 그림). 아래 줄 ‘PDF · 12KB’. 메뉴: 열기 · 메모 쓰기 · 이름 바꾸기 · 받는 주소 복사.
- 올리는 길: 끌어 놓기 · 붙여넣기(파일과 함께 온 글은 메모로 안 만듦) · ＋ 위젯 › 파일 올리기…(여럿). 그림(png · jpg · gif · webp · bmp · avif · svg)은 예전처럼 그림 위젯(줄여 저장), 그 밖(heic · psd · tiff …)과 그림으로 못 읽은 것은 파일. 100MB 이상은 알림만(‘드라이브 링크로’). 같은 이름 · 같은 크기가 이미 있으면 건너뛰고 그것을 보여 줌(M.findFile). 끌어 놓은 폴더는 뺌(webkitGetAsEntry).
- 올리기(scrap.js addFiles · next): 위젯을 바로 놓고(tx — 되돌리기 한 번) 차례로 하나씩. 진행은 화면에만(ups — 머리 줄에 차는 막대 --p · ‘42%’ · ‘차례 기다림’). 다 오르면 Store.write로 url · state 'ok'(되돌리기 칸에 안 넣음) · 끝나면 ‘파일 n개를 올렸어요’. 실패 → 위젯 걷고 까닭 알림. 올리는 중에 지우거나 되돌리면 멈춤(ctl.cancel) · 이미 올랐으면 저장소에서도 걷음. 다른 화면에서 보면 ‘올리는 중…’, 30분 넘게 그대로면 ‘끊김’.
- 받는 주소를 열면 PDF · 그림 · 글은 새 탭에서 보이고 나머지는 내려받아짐(올릴 때 contentDisposition inline + 한글 이름 filename*=UTF-8''…).
- 정리 표(더한 것 — 작가에게 알림): 새 칸 gone(COLLS에 더함 · 백업 · 가져오기는 DATA_COLLS라 빠짐). Store.write('items')마다 Scrap.onItemWrite — 다 오른 파일 · 그림(blob)이 지워지면 gone/<위젯 id> { ref: 'f:길' | 'b:그림 id', at }, 되돌려 돌아오면 지움. Scrap.sweep(저장소가 이어진 뒤 8초 · 한 시간마다): 하루 지났고 아무 위젯도 안 쓰면 저장소(파일) · blobs(그림)에서 지우고 표도 지움.
- canvas.js putFiles · pickFiles · placeScrap(파일은 링크 아래로 이어서 · 폴더 알림 · 못 읽은 그림 → 파일) · 전체 카드 · 카드 메뉴 · 위젯 메뉴 · 열기 단추(다 오른 뒤에만). layers.js · preview.js 파일 줄 · 그림. app.js ＋ 위젯 메뉴 ‘파일 올리기…(100MB 미만)’ · afterSync에서 Scrap.startSweep. 안내 ‘파일’ 줄. vbox.css 맨 아래 v2.7 묶음.
- 시험: dev/test/v27.py(40가지) · mockfb.js(가짜 파일 저장소 — window.__fbFiles · __fbFileFail · __fbFileSlow). .gitignore(__pycache__) — 예전에 올라간 harness pyc는 걷음.
- 남은 스크랩존: 문서(v2.8 — 스킬트리 앱 편집기 · 서식 그대로, 작가 ‘서식 기능 작동해야 함’) · 폰의 상자에서 사이트 주소 받기.

## v2.6 (12/8 오후 — v2.5 검수 통과(‘질문은 잘 하셨습니다. 마음에 듭니다’ — 미리보기 칸 끌어서 차례 그대로) 뒤 작가 건의 = 스크랩존 · 물음 8 답(8-1 한 판 좋음 · 링크는 호버하면 풀 사이트명 + 메모 · 8-2 ③ · 8-3 ① 먼저(②는 Blaze 뒤) · 8-4 ② 문서는 다음 판 — ‘문서도 서식 기능 작동해야 함’))
- 분야 둘(위 띠 탭 [영상함 | 스크랩존 | 안내]): UI.space 'video' | 'scrap' · 분야마다 보던 소분류 · 탭 기억(UI.mem) · 대분류 · 소분류에 space(없으면 영상함). M.cats() · M.pages()는 지금 분야의 것만(catsAll · pagesAll이 전부) — 차례 · 새 소분류 창 · 고르기 · 뒤로가 저절로 따름. M.findVid · M.findUrl은 같은 분야 안에서만. 스크랩존을 처음 열면 ‘스크랩 › 열어 둔 창(window) › 기본 › 기본’. 주소 줄 첫 칸 = 분야 이름. 톱니 메뉴 맨 위 ‘스크랩존으로 · 영상함으로’(위 띠 탭이 숨는 폰에서도). body.vb-scrap.
- js/scrap.js 새 파일(Scrap):
  - 링크 위젯(kind 'link' — url · title · desc · image · icon · memo): 높이로 모양 — 64 아래 한 줄(f-row: 머리만 — 사이트 그림 · 제목 · 주소 · ↗ 열기 · X) · 168 아래 메모(f-memo) · 그 위 카드(f-card: 대표 그림 또는 사이트 색 바탕 + 사이트 그림 · 이름). 크기를 끄는 동안에도 모양이 바뀜(reform). 한 줄은 40까지 줄어듦.
  - 사이트 그림 = 담기 단추가 가져온 icon 또는 https://사이트/favicon.ico, 안 열리면 첫 글자 표(사이트마다 색). 구글 문서 · 시트 · 슬라이드 · 설문 · 드라이브 파일 · 폴더 · PDF는 종류 표(DOC · XLS · PPT · FRM · FILE · DIR · PDF)와 이름(구글 문서 …). 제목이 없으면 주소의 마지막 조각 — 사이트(titleOf).
  - 마우스를 올리면 이름표(.vb-tip — 전체 제목 · 설명 · 전체 주소 · 메모 · 손놀림 안내, 0.38초 뒤 · 누르거나 나가면 사라짐). 머리의 title 글은 링크에서는 뺌(겹치지 않게).
  - 메뉴: 열기 · 메모 쓰기(한 줄이면 높이 120으로 열고 커서) · 제목 바꾸기 · 주소 복사. 두 번 누르면 제목.
  - 그림 위젯(kind 'image' — blob · iw · ih · ow · oh · name · memo): 붙여넣기 · 끌어 놓기 · ＋ 위젯 › 그림 올리기. 긴 변 1600px 안 · JPEG(흰 바탕) · 0.9MB 넘으면 품질 → 크기 줄임(shrink). 저장은 함의 ‘blobs’ 칸(문서 하나 = 그림 하나 — Store.putBlob/getBlob, fb.js doc.get). S · 이 브라우저 사본에는 넣지 않고 볼 때 불러옴(메모리 캐시). 저장소가 열린 뒤에 불러옴(Store.ready). 누르면 크게 보기(.vb-lb · Esc).
  - 읽기(read · readText): 그림 파일 · 담기 단추 꾸러미(page — 제목 · 설명 · 대표 그림 · 사이트 그림) · html의 <a>(글자가 제목) · text/uri-list · [제목](주소) · 윗줄이 제목인 주소 · 같은 줄의 글 · 그냥 주소 · 유튜브 주소(→ 영상 항목). 링크가 없는 글 → 메모(글 위젯).
- canvas.js: placeScrap(읽은 것 → 구역 — 한 줄 링크는 손 자리부터 아래로 · 카드는 옆으로 · freeNear로 있는 위젯과 겹치지 않게 · 이미 있는 링크는 건너뛰고 알림 · 영상은 putVideosAt · 그림은 putImages), pasteClip(스크랩존 붙여넣기 — box.js document paste가 먼저 부름), wireDrop(스크랩존 끌어 놓기 — 파일 · 주소 · 링크 · 글), pickImages. 전체 보기: 스크랩존은 링크 · 그림 · 영상 카드(‘카드 n’ · 그림 카드는 크게 보기). 위젯 메뉴 · 이름 바꾸기 · 카드 메뉴가 종류마다.
- layers.js(링크 = 사이트 그림 · 그림 = 작은 그림) · preview.js(카드 모양 링크 · 그림은 그림 자리) · app.js(＋ 위젯 › 링크 넣기… · 글 위젯(메모) · 그림 올리기… · linkDialog) · box.js(영상함에 사이트 꾸러미를 붙이면 ‘스크랩존에서’ 알림).
- 담기 단추(yt.js): 유튜브가 아닌 사이트에서 누르면 그 페이지의 og:title(없으면 제목) · og:description · og:image · 사이트 그림을 꾸러미(v3 · page)로 복사. parsePayload가 page를 돌려줌. % · # 없음(bm.py가 예시 사이트에서도 시험). 작가는 안내에서 단추를 다시 끌어 즐겨찾기를 바꿔야 새 기능이 들어감.
- 안내 ‘스크랩존’ 줄 · 담기 단추 절에 아무 사이트 한 줄. vbox.css 맨 아래 v2.6 묶음. 시험: dev/test/v26.py(37가지) · bm.py(사이트 꾸러미) · mockfb.js(아무 칸 · get).
- v2.6.1(같은 날): 사이트 그림은 주소의 호스트 그대로(www 포함) · 늦게 열리는 그림(lazy) 대신 바로 · 4초 안에 안 오면 첫 글자 표(진짜 사이트에서 뒤 탭의 사이트 그림이 비어 있던 것).
- 남은 스크랩존(그때): 문서 · 파일 직접 올리기(→ v2.7) · 폰의 상자에서 사이트 주소 받기.

## v2.5 (12/8 — v2.4 검수 통과(작가 ‘좋네요. 아주 잘 만드셨습니다. 검수 1~4 전부 완료’) 뒤 ‘진행해주세요’ = 미리보기 칸)
- 미리보기 칸(js/preview.js 새 파일 — Preview.render · mark · toggle): 작업실 견본 ‘라 미리보기 칸’(wb.js pane · thumb · markZone · wireNav)을 그대로 탭에. 설계서 층 표 ‘탭 — 캔버스 위 탭 줄, 왼쪽 미리보기 칸’(작업실 견본에서는 구역이 탭이었고 영상함에서는 탭이 한 층 위).
  - 열고 닫기: 주소 줄 맨 왼쪽 단추(#pvbtn — v1부터 자리만 있던 것. 이름 ‘구역 미리보기 칸’ → ‘탭 미리보기 칸 열기 · 닫기’) → #cstage.wbpv-on(칸은 옆에서 스르륵 · 캔버스 152px 비켜 줌 — wb.css 그대로) · 이 기기만 기억(UI.pv) · 새로고침은 움직이지 않고 그 모양(wbd-still 두 프레임).
  - 그림: 탭마다 .pv svg 124×72 — 구역 띠를 판에서처럼 위아래로(띠 높이 = 위젯 아래 끝 + 36, 적어도 248 — fitBand와 같음 · 띠 사이 line.zb), 위젯 = rect.w + 머리 줄 line.wh, 영상은 머리 아래 16:9 rect.d + 썸네일 image(M.thumbSrc — i.ytimg.com). 닫은 위젯 · 꺼 둔 구역은 빠짐. 이름 · 위젯 수(탭 줄과 같은 M.countTab) · 지금 탭 테(.on) · 맨 아래 ‘＋ 탭’(button.add).
  - 손놀림: 누르면 Canvas.pickTab(탭 보기 = 그 탭 · 이어보기 = 그 자리로 굴러감) · 우클릭 · 길게 누르기 = 탭 메뉴(Canvas.tabMenu 내보냄) · 끌어서 차례(VSort 세로 — 탭 줄과 같은 tx ‘탭 차례를 바꿨어요’ — 더한 것, 작가에게 물음) · 이어보기에서 맨 위 탭이 바뀌면 테만 옮김(adoptTab → Preview.mark · keepSeen).
  - 같은 그림이면 다시 그리지 않음(P._h) · 끄는 동안(.sorting)은 그대로. 전체 보기 = 칸 닫힘 · 단추 잠김(켜 둔 기억은 그대로). 폰(≤760px)은 칸 · 단추를 걷음(v7 모바일).
- App.render: Canvas.render 뒤 Preview.render. store.js UI 처음 값 pv: false. 안내 ‘미리보기 칸’ 줄. vbox.css 맨 아래 v2.5 묶음(line.zb · 끌기 · 폰).
- 시험: dev/test/v25.py(29가지).
- 남은 v2: 끄기 · 켜기(물음 7-3) — 레이어 창에서(언제 넣을지 작가와). 그 밖의 v2는 끝 → 다음 v3 그룹.

## v2.4 (12/7 밤 — v2.3 검수 통과(‘검수 1~4 다 잘됨’) 뒤 작가 건의 ‘대분류 고르기는 흔한 드롭다운 말고 직관적으로’ + ‘다음 작업도 함께’ = 물음 7 답대로 이어보기 · 전체)
- 새 소분류 창(js/newpage.js 새 파일 — NewPage.open({ preset, icons }) → { name, icon, cat, catName, index }): 대분류 칩 · 내림 목록을 없애고 왼쪽에 **미니 차례**(왼쪽 차례 .toc 그대로 — 구분선 · 타일). 새 타일(.vb-new — 적는 이름 · 고른 그림 · ‘새’ 표)이 놓일 자리에 떠 있다.
  - 손을 올리면 그 대분류 묶음이 옅게 밝아지고(.vb-npband) 놓일 자리에 줄(.vb-npline — 끝에 동그라미) → 누르면 FLIP(Web Animations)으로 그 자리로 미끄러짐. 구분선을 가리키면 그 대분류 맨 위, 타일은 위 · 아래 절반으로 위 · 아래. 첫 구분선 위로는 없음.
  - 새 타일 끌기(VSort — 차례 끌기와 같은 결) · 글쇠 ↑ ↓(구분선을 넘으면 옆 대분류). 맨 아래 ‘＋ 새 대분류’(.vb-npadd) = 그 자리에 이름 칸 구분선(.vb-npcat) + 새 타일이 그 아래. 다른 묶음으로 가면 접힘(적던 이름 기억).
  - 처음 자리 = 지금 보는 소분류의 대분류 맨 아래(구분선 메뉴 ‘여기에 소분류 더하기’면 그 대분류) · 그 대분류 이름부터 보이게 굴림 · 대분류가 없으면 새 대분류 칸(‘주제’).
  - 비면 닫지 않고 흔들림: 만들기 단추(capture) + Enter는 document capture keydown 지킴이(어느 칸 · 새 타일에서든, IME 조합 중은 건드리지 않음).
  - app.js addPage: 한 tx로 대분류(새것이면) · 소분류 · 탭 · 구역 + 가운데 자리면 그 대분류 소분류들 order를 (i+1)*1024로 — 되돌리기 한 번에 전부.
  - 폰(≤760px): 앱의 .toc 서랍 규칙(position absolute · translateX(-100%))이 미니 차례에 닿지 않게 되돌림 · ≤600px 한 줄(이름 · 그림 · 미니 차례).
- 보기 셋(canvas.js — UI.view 'tab' | 'stream' | 'all', 이 기기만 · 주소 줄 #viewseg → Canvas.setView):
  - 띠는 syncBands(cb, slots)로 구역 id째 다시 씀(보기를 바꿔도 위젯 그대로). 탭 줄은 굴려도 머리 바로 아래(.carpage.wbdesk > .wbnav.wbn-a top = --vb-headh).
  - 이어보기: 탭마다 section.vb-tsec(머리 줄 .vb-tsh — 이름(누르면 지금 탭 · 두 번 = 이름 · 우클릭 = 탭 메뉴) · 구역 · 위젯 수 · ＋ 구역) 아래 그 탭의 구역 띠들. 지금 탭 = 화면 맨 위(탭 줄 아래 24px)에 닿은 탭(scroll spy · 맨 아래까지 굴리면 마지막 탭) → 탭 줄 · 주소 줄 · 레이어 창 · 머리 줄 왼쪽 포인트 줄이 따라감(adoptTab — 다시 그리지 않음). 탭 누르기 = jump(그 머리 줄이 탭 줄 바로 아래로 · 굴러가는 동안 따라가기 멈춤 V.hold). 다른 탭의 위젯 · 띠를 누르거나 거기에 붙여넣으면 그 탭이 지금 탭(setZone). ＋ 탭 = 새 탭 자리로. 머리의 ＋ 구역은 숨김(탭마다 있음).
  - 전체: .vb-all 격자(auto-fill minmax 216px) — 이 소분류의 영상(닫은 것 · 꺼 둔 구역 · 글 위젯 빼고), 차례 = 탭 › 구역 › 판 위 자리(같은 줄 = y 80px 안은 왼쪽부터). 카드 .vb-card = 썸네일(유튜브 새 탭 · 손 올리면 재생 표시) · 제목 2줄 · 메모 첫 줄(없으면 채널) · 꼬리표 ‘탭 › 구역’. 아래를 누르면 goTo: 전체 전에 보던 보기(UI.view0 — 탭 · 이어보기)의 그 자리 · 그 위젯 고름 · 반짝(.vb-flash) · 위쪽이면 구역 이름표(이어보기 첫 구역이면 탭 머리 줄)부터 보이게. 우클릭 = 작업대의 이 자리로 · 유튜브 · 제목 바꾸기 · 닫기. 탭 줄 · 탭 줄 단추 · ＋탭 · ＋구역 숨김. ＋ 위젯 › 글 위젯은 전 보기로 돌아가서.
  - 고르기 · 구역 더하기의 굴림은 revealEl(머리 · 탭 줄에 가리지 않게). 위젯 끌기 · 크기는 누른 자리부터 셈(처음 7px 늦게 따라오던 것).
- 안내 ‘보기 셋’ · ‘새 소분류’ 줄. 시험: dev/test/v24.py(창 · 이어보기 · 전체 — 61가지). v22.py ⑥ · v23.py ①은 새 창으로(harness.RAIL).
- 남은 v2: v2.5 미리보기 칸(#pvbtn). 끄기 · 켜기(물음 7-3)는 보류 — 레이어 창으로(작가 12/7 22:18). 폰의 보기 셋 단추(지금 좁은 화면에서는 #viewseg 숨김)는 v7 모바일.

## v2.3 (12/7 — v2.2 검수 통과 뒤 작가 건의 둘: ‘대분류 고르는 게 비직관적’ · ‘구역(캔버스)에 대고 붙여넣으면 캔버스에 바로 — 상자는 모바일용’)
- 새 소분류 창(app.js addPage(preset)): 대분류 칩 → 내림 목록(U.dialog type select — 주제 · 둘째 · ‘＋ 새 대분류…’). ‘＋ 새 대분류…’를 고르면 이름 칸(.ft-hidden 토글, 초점). 대분류 구분선 우클릭 메뉴 첫 줄 ‘여기에 소분류 더하기’ → 그 대분류가 골라진 채 열림(preset).
- Ctrl+V(글 칸 · 창이 아닐 때, box.js document paste) → Canvas.pasteAt(text): 마우스(pointermove로 기억, 손가락 제외)가 구역 띠 위면 dropAt의 그 자리에, 아니면 curZone의 빈 자리에 putEntries. 재생목록은 YT.expand로 펼쳐서 같은 구역에. 이미 있는 영상은 채우기만(알림 ‘이미 있는 영상이에요’). 알림 ‘영상 n개를 ‘구역’에 놓았어요’ + 되돌리기, 새 위젯 선택. 구역이 없으면(안내 탭 · 빈 소분류) false → 상자(전처럼). 상자 칸(textarea)에 붙여넣은 것은 그대로 상자. 안내 탭 ‘담기’ 줄 · 상자 안내글 · 옛 재생목록 옮기기 줄 고침.
- 판 도장(dev/stamp.py): index.html의 css · js 주소에 ?v=<VERSION>. 판을 올리면 `python3 dev/stamp.py`(web.py가 어긋나면 FAIL). GitHub Pages CDN이 파일마다 10분 옛것을 내어 새 app.js + 옛 canvas.js가 섞여 실리던 것(12/7 발행 확인에서 겪음) — 주소가 판마다 다르니 섞이지 않는다. 시험 틀의 가짜 fb.js 길도 ?v= 를 받는다.
- 시험: dev/test/v23.py. 문서 붙여넣기가 캔버스로 가므로 web.py · smoke.py · phone.py의 상자 길은 harness.paste_box(상자 칸에 붙여넣기)로 바꿈. v22.py는 내림 목록 선택자로.
- 물음 7 답(12/7 22:18): 구역은 탭 안에 다 뜸(지금처럼) · 이어보기 = 탭들을 이어서 봄 · 전체 = 그림 ③대로(이 소분류 영상 전부, 띠 없이 격자 — ‘지금처럼’으로 답함) · 끄기 · 켜기(7-3)는 보류 — 레이어 창으로. → v2.4 이어보기 · 전체, v2.5 미리보기 칸.
- 작가 말(물음 7에 대해): ‘사진 제대로’ — 그림이 옆 패널에서 읽히지 않았고 글이 많았다. 다음 물음부터: 화면 하나씩 큰 그림(옆 패널 폭 ≈ 600px에서 글자가 읽히게), 번호 설명은 한 줄씩 서넛, 분명한 것은 묻지 않는다.

## v2.2 (12/7 — v2.1 검수 건의 셋 반영: ‘탭 끌기가 매끄럽지 않음’ · ‘차례끼리 순서도 드래그&드랍’ · ‘소분류 추가 창이 직관적이지 않음’)
- 끌어 차례(js/sort.js VSort — 작가 앱 U.wtSort의 결을 가로 · 세로 · 묶음으로): 잡은 것이 들려서(.drag · .lead — paper-2 바탕 + 그림자) 손을 따라오고(transform), 나머지는 미끄러져(transition .16s) 비켜 준다. DOM은 놓을 때 한 번 옮기고(튀지 않음) → onDrop. 굴러가는 칸 끝 36px에서 저절로 굴림. 마우스 · 펜만(손가락은 줄 굴리기). 누른 자리부터 셈(U.drag의 첫 7px이 튀지 않게). 탭 줄(canvas.js) · 대분류 묶음(app.js catDrag) · 소분류 타일(app.js tileDrag)이 함께 쓴다.
- 소분류 타일 끌어 차례: 같은 대분류 안에서 위아래, 다른 대분류의 구분선 아래로 가져가면 그 대분류로(놓은 자리 위의 구분선 = 대분류). 첫 구분선 위로는 못 간다(min). 놓으면 그 대분류의 pages order = (i+1)*1024(+ cat), tx '소분류 차례를 바꿨어요' · ‘○○’을 ‘△△’로 옮겼어요(되돌리기).
- 새 소분류 창(app.js addPage — U.dialog cls vb-addpage): 위에 미리보기 타일(적는 대로 · 고르는 대로 — onChange) · ‘새 대분류’ 칩을 고르면 그 자리에 ‘새 대분류 이름’ 칸(.ft-hidden 토글, 두 번째 창 없음) · 그림은 차례 타일과 같은 40px 네모(:has(#f-icon)) · 한글 이름 tooltip(Icons.name) · 이름(또는 새 대분류 이름)이 비면 닫히지 않고 그 칸이 흔들림(.vb-shake — OK 단추 capture + Enter stopPropagation) · 칩 글 ‘+ + 새 대분류’(+ 둘) 고침.
- 안내 ‘차례 · 탭 · 뒤로’ 줄 · 타일 tooltip에 타일 끌기. 시험: dev/test/v22.py(v21.py도 새 결로 그대로 통과).
- sw.js: 같은 출처 요청은 cache:'no-cache'로 서버에 늘 물어 본다(같으면 304). GitHub Pages의 max-age=600 때문에 브라우저 HTTP 캐시가 10분 동안 옛 js를 내어 진짜 사이트 검수에서 고친 sort.js가 안 실렸던 것. 그래도 옛 모양이면 새로고침 한 번 더(새 SW가 자리 잡는 첫 번).
- 진짜 사이트 검수(12/7 내장 브라우저): v2.2 · 저장됨 · 탭 끌기 → 저장 · 되돌리기 OK. 빠른 손(한 번에 멀리)에서 한가운데 가던 것을 고침(sort.js d0 = 누른 자리).
- 남은 v2(당시): v2.3 이어보기 · 전체(물음 7), v2.4 미리보기 칸 — v2.3 뒤로 밀려 v2.4 · v2.5.

## v2.1 (12/7 — v2 ‘구역 · 탭 · 주제’의 첫 토막)
- 뒤로 · 앞으로(#nav-back · #nav-fwd, Alt+← →): app.js Nav — render()마다 지금 자리(소분류 · 탭 · 안내)를 줄에 적고(같은 자리는 안 적음), 지워진 소분류는 건너뛴다. sessionStorage 'vbox.nav'(이 탭에서만).
- 앞 · 다음 소분류(소분류 머리의 ‹ ›): canvas.js stepPage — M.pagesInToc()(차례에 보이는 차례: 대분류 › 소분류) 기준.
- 탭 끌어 차례: 탭 줄의 탭을 좌우로 끌기(U.drag + U.placeIn, 마우스 · 펜만 — 손가락은 줄 굴리기). 놓으면 order = (i+1)*1024, tx '탭 차례를 바꿨어요'(되돌리기). 끄는 동안 탭 줄은 다시 그리지 않는다(.sorting).
- 대분류 끌어 차례: 차례의 구분선(.tsep[data-cat])을 위아래로 끌면 묶음(구분선 + 타일)이 통째로 따라감(app.js catDrag · groupOf). 놓으면 cats order 저장, tx '대분류 차례를 바꿨어요'. 끄는 동안 차례는 다시 그리지 않는다.
- 시험: dev/test/v21.py.


## 웹판(v1.4)이 아티팩트판(v1.3)과 다른 점
- 주소: https://2vvena-source.github.io/yeongsangham/ (이 저장소의 main 가지를 GitHub Pages가 그대로 냄). 고치기 = main에 push → 1분 안에 같은 주소.
- 저장소: Firebase Firestore(프로젝트 vbox-yeongsangham · 서울). 함(box) 하나 = 주소 끝 `#b=<24자>`. 규칙 `/boxes/{boxId}/{document=**}`: boxId 20자 이상이면 누구나 읽고 쓴다(로그인 없음). js/fb.js가 store.js가 쓰던 모양(collection.onSnapshot · doc.set · delete)으로 감싼다. SDK는 gstatic CDN 13.4.0(동적 import), 오프라인 사본(persistentLocalCache) 켬.
- 유튜브: js/ytapi.js — YouTube Data API v3(키 '영상함 유튜브 키', 유튜브 읽기 전용 · github.io 주소 제한). 링크만 넣으면 제목 · 채널 · 길이가 채워지고(YTAPI.fillSoon — items · box 중 title 없음 · tguess · channel · dur 없음), 재생목록 링크는 YT.expand로 영상 목록으로 펼친다(box.js ingest · app.js pasteDialog). 비공개 · 지워진 영상은 ytfail:true로 표시해 다시 묻지 않는다.
- 썸네일: 저장하지 않는다. M.thumbSrc가 vid로 https://i.ytimg.com/vi/<vid>/mqdefault.jpg 를 만든다(thumb:{k:'url'}만 예외). 옛 data · asset 썸네일은 가져오기 때 버린다.
- 앱 설치: manifest.webmanifest + sw.js(네트워크 먼저, 끊기면 사본) + icon-192/512.png · icon.svg. 톱니 메뉴 'PC 앱으로 설치'는 beforeinstallprompt가 왔을 때만.
- 톱니 메뉴: 링크 복사(FB.link) · 내보내기(App.exportData → JSON 내려받기) · 가져오기(App.importData — 같은 id는 덮어쓰고 없는 것은 더함, 지우지 않음).
- 사라진 것: claude.use(db · user · assets · desktop) · IS_ART · thumbToAsset · migrateLegacy(v0.1 찌꺼기 — 가져오기에서 거름). 브라우저 사본 열쇠는 함마다 'vbox.v1:<boxId>' · 'vbox.synced:<boxId>'.


## 파일(역할별 — 고칠 때는 그 파일만)
- index.html — 틀(위 띠 · 주소 줄 · 차례 · 캔버스 · 레이어 창 · 상자 · 안내). `{ui:이름}` `{sv:이름}`은 app.js boot가 Icons로 바꿈.
- css/tokens.css · css/app.css · css/wb.css — 작가 앱(작업실 견본)의 것 그대로. 고치지 않는다.
- css/vbox.css — 영상함만의 모양(vb- · vbx 이름만). 색 · 글꼴은 토큰만.
- js/util.js · js/icons.js — 작가 앱의 것 그대로(U.drag · U.menu · U.dialog · U.toast · U.wtSort · U.longPress · Icons.ui · Icons.svg).
- js/sort.js — v2.2 끌어 차례(VSort.attach — 탭 줄 · 차례 타일 · 대분류 묶음이 함께 씀).
- js/newpage.js — v2.4 새 소분류 창(미니 차례에서 놓일 자리 짚기 · NewPage.open).
- js/preview.js — v2.5 미리보기 칸(왼쪽 기둥 · 탭마다 작은 그림 — Preview.render · mark · toggle).
- js/scrap.js — v2.6 스크랩존의 링크 · 그림 위젯 · 이름표 · 크게 보기 · 붙여넣기 읽기(Scrap).
- js/yt.js — 유튜브 링크 읽기 · 꾸러미(YTBOX1) · 재생목록 펼치기(expand) · 담기 단추(북마클릿) 코드.
- js/ytapi.js — YouTube Data API(videos · playlist · fillSoon).
- js/fb.js — Firebase Firestore 감싸기(resolve · open · link · switchTo).
- js/store.js — 자료(S) · 공유 저장소(db) + 브라우저 사본 · 쓰기 줄 · 되돌리기(tx · undo) · 읽기 도우미(M) · UI 상태(UI, localStorage 'vbox.ui').
- js/canvas.js — 작업대(소분류 머리 · 탭 줄 · 구역 띠 · 위젯 끌기 · 크기 · 겹침 · X · 메뉴 · 글 칸).
- js/box.js — 상자 서랍(붙여넣기 · 줄 · 끌어 놓기 · 전부 여기에 · 비우기).
- js/layers.js — 레이어 창(구역 줄(v3 눈) · 위젯 줄 · 그룹 줄(v3) · 눈 · 휴지통 · 줄 끌기 laySort = 겹침 차례 · 그룹에 넣고 빼기).
- js/groups.js — v3 그룹 상자(만들기 · 옮기기 · 크기 · 접기 · 전체보기 · 색 창 · 이름 · 풀기 · 닫기 · 지우기 · 넣고 빼기 자리 — Groups).
- js/guide.js — 안내(쓰는 법 · 담기 단추).
- js/app.js — 틀 묶기 · 차례 · 주소 줄 · 설정 메뉴 · 기본 자료 만들기.

## 자료 모양 v1 (공유 저장소 문서)
- cats/{id}: { name, order, createdAt } — 대분류(차례 구분선)
- pages/{id}: { cat, name, icon(SET 아이콘 이름), order, createdAt } — 소분류(차례 타일)
- tabs/{id}: { page, name, order, createdAt } — 탭
- zones/{id}: { tab, name, order, off?, createdAt } — 구역(띠) · off = v3 구역 끄기(이어보기 · 전체에서 접힘 · 탭 보기는 그대로)
- groups/{id}: { zone, x, y, w, h, name, hue, folded?, hidden?, z, createdAt } — v3 그룹 상자. 위젯의 group(있으면 x · y는 상자 안쪽 기준)
- items/{id}: { kind:'video'|'text', zone, x, y, w, h, z, hidden?, trashed?, createdAt, by,
    video: vid, kind2('video'|'short'|'playlist'|'live'), url, title, channel, dur, thumb({k:'data',src}|{k:'asset',id}|null), memo(글)
    text: name, body(글) }
- box/{id}: { vid, kind, url, title, channel, dur, thumb, at, by } — 상자 줄
- 첫 판(v0.1)의 items(zone 없이 vid만)는 처음 열 때 상자 줄로 옮기고 지운다(store.js migrateLegacy).

## 규칙
- 8px 눈금은 놓을 때 · 누른 것이 맨 위(z) · X = hidden:true(레이어 창 눈으로 켬) · 지우기는 레이어 창 휴지통만(되돌리기 toast) · Ctrl+Z = undo(최근 60).
- 붙여넣기: 글 칸(contenteditable · textarea · input)이 아니면 document paste → Box.ingest → 상자. 이미 있는 영상(items · box)은 새로 담지 않고 제목 · 썸네일 · 채널 · 길이만 채움(store.js needFill · mergeIn).
- 글에서 링크를 집을 때 같은 줄 · 바로 윗줄의 글을 임시 제목(tguess:true)으로 둔다(폰 공유 글 · 메모 · 카톡 묶음). 담기 단추의 진짜 제목이 오면 바꿔 쓴다. 폰(좁은 화면)은 열 때마다 상자부터 연다(sessionStorage 'vbox.opened').
- 썸네일은 저장하지 않고 i.ytimg.com에서 바로(M.thumbSrc). 꾸러미의 th는 무시.
- 새 창 열기: <a target=_blank>(썸네일이 앵커).
- 담기 단추(북마클릿) 코드에는 % · # 를 쓰지 않는다 — 즐겨찾기 주소는 %XX를 글자로 풀어 버려(s%3600 → s600) 문법이 깨진다(v1.2에서 작가가 붙여 준 코드로 확인). dev/test/bm.py가 검사하고, 진짜 javascript: 주소(앵커 클릭)로도 돌려 본다.
- PC · 폰 앱 설치: PWA(beforeinstallprompt). 주소창의 설치 아이콘으로도 된다.

## 시험(발행 전 전부 — `cd dev/test && python3 web.py && python3 smoke.py && python3 phone.py && python3 guide.py && python3 bm.py && python3 v21.py && python3 v22.py && python3 v23.py && python3 v24.py && python3 v25.py && python3 v26.py && python3 v27.py && python3 v28.py && python3 v29.py && python3 v210.py && python3 v3.py`)
- dev/test/harness.py — 저장소 폴더를 127.0.0.1:8765로 내고, js/fb.js를 mockfb.js(메모리 + localStorage '__mockfb')로, googleapis.com/youtube/v3를 가짜 응답(VIDEOS · PLAYLISTS)으로, i.ytimg.com을 작은 PNG로 바꾼다. 진짜 Firestore · 유튜브는 이 환경에서 닿지 않으므로 발행 뒤 작가 크롬에서 확인한다.
- dev/test/v3.py — v3: 그룹(만들기 · 빈 곳 메뉴 · 끌어 넣기(테 · ‘이름’에 넣기 · 미리 커짐) · 그룹 안에서 옮기기 · 꺼내기 · 상자 옮기기 · 크기 · 맨 위 · 접기 · 두 번 누르기 · 전체보기(Esc · 위젯) · 메뉴 · 이름 · 색(견본 · 바탕 없음 · 가리지 않는 자리 · Esc · 색 네모 · ‘…’ · 적용 · 되돌리기) · 레이어 창(그룹 줄 · › · 줄 끌어 넣기 · 빼기 · 차례 · ‘그룹에서 빼기’ · 닫기 · 그룹째 켜기 · 휴지통 · 풀기) · 상자 위 붙여넣기(영상 · 스크랩존 링크) · 전체 · 미리보기 칸 · 새로고침) · 구역 끄기 · 켜기(탭 보기 눈 없음 · 이어보기 눈 · 접힌 띠 · 전체에서 빠짐 · 탭 보기 그대로 · 이름표 눈 · 메뉴 · 꺼 둔 구역에 붙이면 켬 · 되돌리기 한 번) · 글 위젯 창으로 크게 쓰기(메뉴 · 창 · 저장 · 판 따라감 · 판에서는 안 고침 · 새로고침) · 지우기는 비어 있을 때만.
- dev/test/v210.py — v2.10: 집중모드 진하기 · 꾸미기 ‘…’ = 작가 색 고르기 창(끄는 동안 · 적용 · Esc · 지금 색) · 글 위젯 편집기(예전 글 · 바로 편집기 · 마크다운 · / 메뉴 꺼냄 · 인용 · Ctrl+Z · 붙여넣기 · Delete · 바깥 저장 · 다시 누름 · 다른 위젯 · 새로고침 · 다른 기기 · 백업 · 정리 표 · 스크랩존 메모).
- dev/test/v29.py — v2.9: 끌어 놓기(판 어디든 · 판 밖은 막고 알림) · ↗(링크 · 파일 · 영상 · 메뉴) · 문서 창 두 번 열기 · 닫힘 · 집중모드 · 꾸미기(내지 · 선 색 · 진하기 · 블록 사이 · 기본값) · 되돌리기 · 위젯 투명 스크롤 · 흐림 · 백업 본문.
- dev/test/v28.py — v2.8: 문서(＋ 위젯 › 문서 · 늦게 불러오기 · 문서 창 짜임 · 제목 · 마크다운 단축 · 굵게 · 기울임 · 꾸밈 막대 · 색 · / 메뉴 · 인용 · 저절로 저장 · 편집기 안 Ctrl+Z · 붙여넣기 · 손잡이 메뉴 문서 스타일 → 템플릿 · 바탕으로 닫기 · 위젯 첫머리 서식 · 다시 열기 · 제목 Esc · Esc 닫기 · 전체 카드 · 레이어 · 설정 conf · 정리 표(본문) · 새 문서 되돌리기 · picker · 새로고침 · 영상함 그대로).
- dev/test/v27.py — v2.7: 파일(＋ 위젯 › 파일 올리기 — 그림은 그림 위젯 · 끌어 놓기 · 붙여넣기 · 올리는 중 막대 · % · 차례 기다림 · 받는 주소 · 크기 · 종류 표 · 저장소에 이름 · 이름표 · 열기 · 같은 파일 · 겹치지 않게 · 실패 · 올리는 중 되돌리기 · 100MB · heic · 메모/카드 · 그림 파일 카드 · 메뉴 · 전체 · 레이어 · 미리보기 · 정리 표(파일 · 그림 — 하루 뒤) · 끊김 · 폴더 · 이 기기만 · 백업 칸 · 새로고침).
- dev/test/v26.py — v2.6: 스크랩존(분야 바꾸기 · 기억 · 기본 소분류 · 새 소분류 창 · 붙여넣기 여러 가지 · 겹치지 않게 · 한 줄/메모/카드 · 이름표 · 열기 · 종류 표 · 그림 저장/크게 보기/새로고침 · 꾸러미 카드 · 끌어 놓기 · 전체 · 레이어 · 미리보기 칸 · 되돌리기 · 영상함은 그대로 · 톱니 메뉴).
- dev/test/v25.py — v2.5: 미리보기 칸(단추로 열고 닫기 · 캔버스 비켜 줌 · 기억 · 그림 — 띠 · 상자 · 썸네일 · 수 · 테 · 누르기 · 이어보기 굴림 · 따라감 · 우클릭 메뉴 · 전체에서 닫힘 · 끌어서 차례 · 되돌리기 · 위젯을 옮기면 그림도 · ＋ 탭 · 새로고침 · 다른 소분류 · 폰).
- dev/test/v24.py — v2.4: 새 소분류 창(미니 차례 · 손 올림 줄 · 누르기 · 끌기 · ↑↓ · 새 대분류 · 가운데 자리 저장 · 되돌리기 한 번 · 구분선 메뉴) · 이어보기(탭마다 · sticky 탭 줄 · 탭 누르면 굴러감 · 맨 위 탭 따라감 · 다른 탭 위젯 · 끌기 · 붙여넣기 · ＋구역 · ＋탭 · 탭 보기로) · 전체(차례 · 빠지는 것 · 카드 · 메뉴 · 붙여넣기 · 그 자리로(탭 · 이어보기) · 글 위젯 · 새로고침 기억 · 다른 소분류).
- dev/test/v23.py — v2.3: 대분류 내림 목록(새 대분류… → 이름 칸) · 구분선 메뉴 ‘여기에 소분류 더하기’ · Ctrl+V → 마우스 아래 구역 · 지금 구역 · 이미 있는 영상 · 재생목록 · 되돌리기 · 상자 칸은 상자 · 글 칸은 글 · 안내 탭에서는 상자.
- dev/test/v22.py — v2.2: 끄는 동안 transform · DOM 그대로 · 놓으면 저장 · 제자리 · 타일 끌어 차례(같은 대분류 · 다른 대분류 · 첫 구분선 위 금지) · 묶음 · 새 소분류 창(미리보기 · 새 대분류 칸 · 빈 이름 · Enter · Esc).
- dev/test/v21.py — v2.1: 뒤로 · 앞으로 · Alt+← → · 안내도 줄에 · 앞 · 다음 소분류 · 탭 끌어 차례(저장 · 되돌리기 · 클릭 삼킴) · 대분류 끌어 차례(저장 · 앞 · 다음도 새 차례) · 새로고침 뒤 뒤로 줄.
- dev/test/web.py — 웹판: 함 열쇠 · 저장 상태 · 붙여넣기 → 유튜브에 물어 채움(한 번에) · 재생목록 펼치기(됨 · 안 됨) · 끌어 놓기 · 구역에 재생목록 · 톱니 메뉴 · 내보내기 · 가져오기 · 새로고침 복원 · 쓰기 거부 → 읽기만 · 폰 너비.
- dev/test/smoke.py — 붙여넣기 · 끌어 놓기 · 전부 여기에 · 옮기기 · 크기 · 메모 · 글 위젯 · 레이어 창 눈 · 휴지통 · 되돌리기 · 새로고침.
- dev/test/phone.py — 꾸러미(썸네일) 붙여넣기 · 같은 영상 다시 · 폰 너비.
- dev/test/bm.py — 담기 단추(북마클릿)를 가짜 유튜브(요청 가로채기)에서: 영상 페이지 · 재생목록 페이지 · 유튜브 아닌 곳 → 창 · 꾸러미 · 복사. (진짜 유튜브에서는 작가 PC로만 확인)
- dev/test/guide.py — 안내 탭 · 단추 코드 창(골라 둠 · 복사).
- dev/test/emu.py · emu2.py — 아티팩트판(v1.3)용. 웹판에서는 쓰지 않는다(보관).
- 발행: `git push origin main` → GitHub Pages(Settings › Pages: Deploy from a branch · main · /). 아티팩트판(slug 2a752c5a-dffc-4421-9d1e-e6f8c4e32a2c, v1.3)은 보관본으로 두고 더 고치지 않는다.
- 발행 뒤 작가 크롬에서: 콘솔 오류 없음 · 위 띠 점 '저장됨' · 붙여넣은 링크의 제목이 채워짐 · 다른 브라우저(시크릿)에서 같은 링크로 같은 자료.
