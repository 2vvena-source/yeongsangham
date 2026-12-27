/* ============================================================
   icons.js · 손그림 선 아이콘(24칸 격자, 선 1.6, 둥근 끝) + 화면용 아이콘
   SET: 스킬·폴더·작품에 고르는 아이콘. UI: 버튼용.
   ============================================================ */
const Icons = (() => {
  const SET = {
    leaf:   { n: '잎(소재)',     d: '<path d="M5.5 18.5c.8-7.2 5.6-12 13.2-12.8-.9 7.8-5.7 12.6-13.2 12.8z"/><path d="M6.5 17.5c2.6-3.6 5.6-6.6 9.4-9.4"/>' },
    seeds:  { n: '씨앗',         d: '<circle cx="7" cy="7" r="1.3"/><circle cx="12" cy="6.6" r="1.3"/><circle cx="17" cy="7.2" r="1.3"/><circle cx="6.6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="17.4" cy="12" r="1.3"/><circle cx="7" cy="17" r="1.3"/><circle cx="12" cy="17.4" r="1.3"/><circle cx="17" cy="17" r="1.3"/>' },
    world:  { n: '세계',         d: '<circle cx="12" cy="12" r="8"/><path d="M4.5 12h15"/><path d="M12 4.2c-2.2 2.6-2.2 5.2 0 7.8s2.2 5.2 0 7.8"/>' },
    three:  { n: '반짝 셋',      d: '<path d="M7 3.5l1.1 2.6L10.7 7 8.1 8.1 7 10.7 5.9 8.1 3.3 7l2.6-.9z"/><path d="M17 6.2l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/><path d="M12.2 13.5l1.3 3 3 1.3-3 1.3-1.3 3-1.3-3-3-1.3 3-1.3z"/>' },
    heart:  { n: '마음',         d: '<path d="M12 20.3S4.6 15.4 4.6 10.2C4.6 7.6 6.4 6 8.4 6c1.6 0 2.8.9 3.6 2.2.8-1.3 2-2.2 3.6-2.2 2 0 3.8 1.6 3.8 4.2 0 5.2-7.4 10.1-7.4 10.1z"/><path d="M8.6 12.4h6.8"/>' },
    hook:   { n: '낚싯바늘',     d: '<path d="M15.6 5.2v7.3a4.6 4.6 0 0 1-9.2 0v-1.3"/><path d="M6.4 11.2L4.8 9.7"/><circle cx="15.6" cy="3.6" r="1.2"/>' },
    safe:   { n: '금고',         d: '<rect x="4.5" y="4.5" width="15" height="14.5" rx="2"/><circle cx="12" cy="11.8" r="3"/><path d="M12 8.8v1.3M15 11.8h-1.3"/><path d="M7.5 19v1.8M16.5 19v1.8"/>' },
    dial:   { n: '다이얼',       d: '<circle cx="12" cy="12.4" r="7.4"/><path d="M12 12.4l3.4-3.6"/><path d="M12 5.2v1.4M5.2 12.4h1.4M18.8 12.4h-1.4M7.4 7.8l1 1M16.6 7.8l-1 1"/>' },
    tag:    { n: '꼬리표',       d: '<path d="M3.6 12.6l9-9h7.8v7.8l-9 9z"/><circle cx="16.1" cy="7.9" r="1.3"/>' },
    shop:   { n: '가게',         d: '<path d="M4.2 9.6l1.4-5h12.8l1.4 5"/><path d="M4.2 9.6c0 1.5.9 2.5 2 2.5s2-1 2-2.5c0 1.5.9 2.5 2 2.5s2-1 2-2.5c0 1.5.9 2.5 2 2.5s2-1 2-2.5c0 1.5.9 2.5 2 2.5s1.6-1 1.6-2.5"/><path d="M6.2 12v8h11.6v-8"/><path d="M10.2 20v-4.4h3.6V20"/>' },
    person: { n: '사람',         d: '<circle cx="12" cy="8" r="3.6"/><path d="M5.2 20c.6-4 3.4-6.2 6.8-6.2s6.2 2.2 6.8 6.2"/>' },
    people: { n: '두 사람',      d: '<circle cx="9" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M3.8 19.5c.4-3.6 2.6-5.6 5.2-5.6s4.8 2 5.2 5.6"/><path d="M15 14.2c2.4.1 4.2 1.7 4.8 4.6"/>' },
    route:  { n: '길',           d: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M7.5 16.5c2-3 4-3 6.5-5.5S16 9 16.5 7.5"/>' },
    flame:  { n: '불꽃(씬)',     d: '<path d="M12 20.5c-3.6 0-6-2.4-6-5.6 0-3.4 2.6-5.2 3.4-8.2 1.2 1.2 1.8 2.6 1.8 4.2 1-1 1.6-2.8 1.4-5.4 3.2 2 5.4 5.2 5.4 9.2 0 3.3-2.4 5.8-6 5.8z"/>' },
    list:   { n: '목록',         d: '<path d="M8 7h11M8 12h11M8 17h11"/><circle cx="4.6" cy="7" r="1"/><circle cx="4.6" cy="12" r="1"/><circle cx="4.6" cy="17" r="1"/>' },
    split:  { n: '가르기',       d: '<path d="M12 4v16"/><path d="M5 9l3.5 3L5 15M19 9l-3.5 3 3.5 3"/>' },
    check:  { n: '점검',         d: '<path d="M5 12.5l4.5 4.5L19 7.5"/>' },
    mail:   { n: '편지',         d: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M4 7.5l8 6 8-6"/>' },
    pen:    { n: '펜',           d: '<path d="M4.5 19.5l1-4.2L16.3 4.5a1.8 1.8 0 0 1 2.6 0l.6.6a1.8 1.8 0 0 1 0 2.6L8.7 18.5z"/><path d="M14.5 6.3l3.2 3.2"/>' },
    book:   { n: '책',           d: '<path d="M5 4.5h11.5a2 2 0 0 1 2 2v13H6.5a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M5 18a1.5 1.5 0 0 1 1.5-1.5H18.5"/><path d="M8.5 8h7"/>' },
    folder: { n: '폴더',         d: '<path d="M3.5 7.5v10a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5V9.5A1.5 1.5 0 0 0 19 8h-7l-2-2.5H5a1.5 1.5 0 0 0-1.5 1.5z"/>' },
    box:    { n: '상자',         d: '<path d="M4 8l8-4 8 4-8 4z"/><path d="M4 8v8l8 4 8-4V8"/><path d="M12 12v8"/>' },
    clock:  { n: '시계',         d: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>' },
    calendar:{ n: '달력',        d: '<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5"/>' },
    pin:    { n: '핀',           d: '<path d="M9.5 3.5h5l-.8 5.5 3 2.5v1.5H7.3v-1.5l3-2.5z"/><path d="M12 13v7"/>' },
    star:   { n: '별',           d: '<path d="M12 3.8l2.4 5 5.4.7-3.9 3.8.9 5.4L12 16.1l-4.8 2.6.9-5.4L4.2 9.5l5.4-.7z"/>' },
    question:{ n: '물음표',      d: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 1-1 1.7M12 17v.3"/>' },
    alert:  { n: '느낌표',       d: '<path d="M12 4l8.5 15h-17z"/><path d="M12 10v4M12 16.5v.3"/>' },
    home:   { n: '집',           d: '<path d="M4.5 11.5L12 5l7.5 6.5"/><path d="M6.5 10.5V19h11v-8.5"/><path d="M10 19v-5h4v5"/>' },
    castle: { n: '성',           d: '<path d="M5 20V9h3V6.5h2.5V9h3V6.5H16V9h3v11z"/><path d="M10.5 20v-4.5h3V20"/>' },
    moon:   { n: '달',           d: '<path d="M18.5 14.5A7 7 0 0 1 9.5 5.5a7 7 0 1 0 9 9z"/>' },
    key:    { n: '열쇠',         d: '<circle cx="8" cy="14" r="4"/><path d="M11 11l8.5-8.5M16.5 5.5l2 2M14 8l2 2"/>' },
    scissors:{ n: '가위',        d: '<circle cx="6.5" cy="6.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><path d="M8.5 8.2L19.5 17M8.5 15.8L19.5 7"/>' },
    lock:   { n: '자물쇠',       d: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>' },
    cloud:  { n: '구름',         d: '<path d="M7 18.5a3.5 3.5 0 0 1-.4-7A5 5 0 0 1 16.3 10a3.8 3.8 0 0 1 .7 8.5z"/>' },
    cup:    { n: '찻잔',         d: '<path d="M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 10h1.5a2 2 0 0 1 0 4H16M4 20h14"/>' },
    window: { n: '창',           d: '<rect x="4.5" y="4" width="15" height="16" rx="1.5"/><path d="M12 4v16M4.5 12h15"/>' },
    talk:   { n: '말풍선',       d: '<path d="M4.5 6.5h15v9h-8l-4 3.5v-3.5h-3z"/>' },
    memo:   { n: '메모',         d: '<path d="M6 4.5h9l3.5 3.5v11.5H6z"/><path d="M15 4.5V8h3.5M9 12h6M9 15.5h4"/>' },
    tree:   { n: '스킬트리',     d: '<circle cx="12" cy="5" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M12 7v4M12 11l-5 5M12 11l5 5"/>' },
    table:  { n: '트래커',       d: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="1.7" fill="currentColor"/><circle cx="14" cy="12" r="1.7"/><circle cx="10" cy="17" r="1.7"/>' },
    wall:   { n: '메모판',       d: '<rect x="4" y="4" width="7" height="9" rx="1.5"/><rect x="13" y="4" width="7" height="5" rx="1.5"/><rect x="13" y="11" width="7" height="9" rx="1.5"/><rect x="4" y="15" width="7" height="5" rx="1.5"/>' },
    doc:    { n: '문서',         d: '<path d="M6.5 3.5h8l3.5 3.5v13.5h-11.5z"/><path d="M14 3.5V7.5h4M9 11h6M9 14.5h6M9 18h3"/>' },
    cart:   { n: '카트',         d: '<path d="M3 5h2.5l2 10h10l2-7H7"/><circle cx="9" cy="19" r="1.4"/><circle cx="16" cy="19" r="1.4"/>' },
    parcel: { n: '소포',         d: '<path d="M4.5 9.5h15v10h-15z"/><path d="M4.5 9.5l2-3.5h11l2 3.5M12 6v13.5M4.5 13h15"/>' },
    // v0.31(작가 10/17 17:10): 사용법 문서 · 작업실 게시판
    guide:  { n: '사용법',       d: '<path d="M12 3.5v17M9 20.5h6"/><path d="M5.2 5.5h11.3l2.6 2.4-2.6 2.4H5.2z"/><path d="M18.8 12.4H8.4l-2.6 2.4 2.6 2.4h10.4z"/>' },
    drawer: { n: '서랍',         d: '<rect x="4" y="4.5" width="16" height="15" rx="2"/><path d="M4 12h16M10 8.3h4M10 15.8h4"/>' },
    // v0.78(이식 3단계 3-5a): 타래 — 견본 icons.js tarae 그대로(실타래에서 실이 풀려 나가는 모양)
    tarae:  { n: '타래',          d: '<circle cx="10" cy="10" r="6.2"/><path d="M4.4 8.6c2.8-.6 6.2.6 8.8 3.2M5.2 13.2c2.4-.9 5.6-.5 8 1.2M7.8 4.4c1.9 1.7 3 4.3 3.1 7.2"/><path d="M14.8 14.6c1 2 2.6 3.6 4.4 3.6 1.1 0 1.6-.7 2.3-1.5"/>' }
  };
  const UI = {
    back: '<path d="M15 5l-7 7 7 7"/>', fwd: '<path d="M9 5l7 7-7 7"/>', up: '<path d="M12 19V5M5 12l7-7 7 7"/>', left: '<path d="M19 12H5M12 5l-7 7 7 7"/>', right: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    star: '<path d="M12 3.8l2.4 5 5.4.7-3.9 3.8.9 5.4L12 16.1l-4.8 2.6.9-5.4L4.2 9.5l5.4-.7z"/>',
    trash: '<path d="M5 7h14M9 7V4.5h6V7M7 7l.8 12.5h8.4L17 7"/><path d="M10 10.5v6M14 10.5v6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>',
    dots: '<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>', unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 7.6-1.6"/>',
    menu: '<path d="M5 7h14M5 12h10M5 17h12"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    edit: '<path d="M4.5 19.5l1-4.2L16.3 4.5a1.8 1.8 0 0 1 2.6 0l.6.6a1.8 1.8 0 0 1 0 2.6L8.7 18.5z"/><path d="M14.5 6.3l3.2 3.2"/>',
    move: '<path d="M5 12h14M12 5v14M8.5 8.5L12 5l3.5 3.5M8.5 15.5L12 19l3.5-3.5"/>', copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6.5A1.5 1.5 0 0 1 6.5 5H15"/>',
    folder: SET.folder.d, book: SET.book.d, open: '<path d="M4 12l8-8 8 8M6 10v9h12v-9"/>', restore: '<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4.5h4.5"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>', upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19h14"/>',
    side: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M13 5v14"/>', popup: '<rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke-dasharray="2 2.5"/><rect x="7" y="8" width="10" height="9" rx="1.5"/>',
    full: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>', lines: '<path d="M5 7h14M5 12h14M5 17h14"/>', palette: SET.tag.d,
    chevron: '<path d="M9 6l6 6-6 6"/>', icon: '<circle cx="12" cy="12" r="8"/><path d="M8.5 13.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2M9.5 9.5v.3M14.5 9.5v.3"/>',
    // 편집기(3-2b): 블록 손잡이·정렬·위아래·글꼴
    grip: '<circle cx="9" cy="6.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="6.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="9" cy="17.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="15" cy="17.5" r="1.4" fill="currentColor" stroke="none"/>',
    alignL: '<path d="M5 7h14M5 12h9M5 17h12"/>', alignC: '<path d="M5 7h14M8 12h8M6.5 17h11"/>', alignR: '<path d="M5 7h14M10 12h9M7 17h12"/>',
    down: '<path d="M12 5v14M5 12l7 7 7-7"/>', type: '<path d="M6 7V5h12v2M12 5v14M9.5 19h5"/>',
    clip: '<path d="M20.5 11.5l-8.3 8.3a5.2 5.2 0 0 1-7.4-7.4l9-9a3.5 3.5 0 0 1 4.9 4.9l-9 9a1.8 1.8 0 0 1-2.5-2.5l8.3-8.3"/>',
    image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 17.5l5-5 3.5 3.5 2.5-2.5 4.5 4.5"/>', doc: SET.doc.d,
    help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.8a2.4 2.4 0 1 1 3.6 2.1c-.8.5-1.2 1-1.2 1.8"/><path d="M12 16.6v.2"/>',
    pick: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><path d="M14 17h6M17 14v6"/>',
    // 3-3c: @ (문서 링크), 핀 (문서 머리 고정)
    at: '<circle cx="12" cy="12" r="3.6"/><path d="M15.6 8.4v4.8a2.5 2.5 0 0 0 5 0V12a8.6 8.6 0 1 0-3.4 6.9"/>',
    pin: SET.pin.d,
    crop: '<path d="M7 3.5V17h13.5"/><path d="M3.5 7H17v13.5"/>',
    // 3-3d: 표
    table: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 9.7h17M3.5 14.3h17M9.5 5v14"/>',
    // 3-5: 카트·소포(꾸러미)
    cart: SET.cart.d, parcel: SET.parcel.d,
    // v0.30: 프레임(이름 붙은 상자) · 프레임 풀기
    frame: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M3.5 9.5V6.3a1.3 1.3 0 0 1 1.3-1.3h4.4a1.3 1.3 0 0 1 1.2.8l.8 1.7"/>',
    ungroup: '<rect x="3.5" y="7.5" width="17" height="12" rx="2" stroke-dasharray="2.2 2.4"/><path d="M8 13.5h8"/>',
    // 이식 1단계: 새 탭(폴더 탭 + 더하기 — 견본 icons.js 그대로)
    tabnew: '<path d="M3.5 18.5V7.6a2 2 0 0 1 2-2h4l2 2.4h7a2 2 0 0 1 2 2v8.5"/><path d="M2.5 18.5h19"/><path d="M15 11.5v4.5M12.8 13.75h4.4"/>',
    // 이식 1단계 ②(v0.36): 들춰 보기(눈) · 자리 바꾸기 · 접기(») · 한 장씩 · 나란히 · 책갈피 — 견본 icons.js 그대로
    peek: '<path d="M2.8 12s3.4-6.3 9.2-6.3 9.2 6.3 9.2 6.3-3.4 6.3-9.2 6.3S2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.7"/>',
    swap: '<path d="M6.5 8h12M15.5 4.8 18.7 8l-3.2 3.2M17.5 16h-12M8.5 12.8 5.3 16l3.2 3.2"/>',
    fold: '<path d="M13 6l6 6-6 6M5 6l6 6-6 6"/>',
    flip: '<rect x="7" y="4.5" width="10" height="15" rx="1.6"/><path d="M3.8 8v8M20.2 8v8"/>',
    cols: '<rect x="3.5" y="5" width="7.6" height="14" rx="1.6"/><rect x="12.9" y="5" width="7.6" height="14" rx="1.6"/>',
    bookmark: '<path d="M7 3.8h10v16.4l-5-3.7-5 3.7z"/>',
    // v0.56 낱개 스타일 모음(겹친 견본 카드 — 모아 둔 모양)
    pal: '<rect x="4" y="8" width="12" height="12" rx="2"/><path d="M8 8V6.3A2.3 2.3 0 0 1 10.3 4h7.4A2.3 2.3 0 0 1 20 6.3v7.4a2.3 2.3 0 0 1-2.3 2.3H16"/><path d="M7.3 12.4h5.4M7.3 15.6h3.4"/>',
    // 이식 2-2(v0.46) 원고 상세: 사이드바 · 용지(보기) · 도구 — 견본 icons.js 그대로
    panel: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M9.5 5v14"/>',
    paper: '<path d="M6 3.5h12v17H6z"/><path d="M9 8h6M9 11.5h6M9 15h4"/>',
    paste: '<rect x="5.5" y="5" width="13" height="15.5" rx="2"/><path d="M9.2 5.6V4.4A1 1 0 0 1 10.200 3.400h3.600A1 1 0 0 1 14.800 4.400v1.200M12 10v6M9.600 13.700l2.400 2.400 2.400-2.400"/>',
    tools: '<path d="M4 7h8.5M16.5 7H20M4 17h3.5M11.5 17H20"/><circle cx="14.5" cy="7" r="2"/><circle cx="9.5" cy="17" r="2"/>',
    // v1.01 무늬 회전 막대의 양 끝(왼쪽 = 시계 반대 · 오른쪽 = 시계 방향 — 되살리기 화살과 같은 결)
    rotL: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.2v4.3h4.3"/>', rotR: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.2v4.3h-4.3"/>',
    // 작업실 견본 v1(작업대 — wb.js): 레이어 창의 눈(보임 · 닫힘) · 레이어(겹친 판). 들춰 보기(peek)와 섞이지 않게 따로 — 같은 24칸 선 결
    eye: '<path d="M2.5 12s3.4-6.2 9.5-6.2 9.5 6.2 9.5 6.2-3.4 6.2-9.5 6.2S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
    eyeoff: '<path d="M2.5 12s3.4-6.2 9.5-6.2c1.6 0 3 .4 4.2 1M21.5 12s-3.4 6.2-9.5 6.2c-1.6 0-3-.4-4.2-1"/><path d="M4.5 19.5l15-15"/>',
    layers: '<path d="M12 3.8l8.4 4.4L12 12.6 3.6 8.2z"/><path d="M3.6 12.2l8.4 4.4 8.4-4.4"/><path d="M3.6 16.2l8.4 4.4 8.4-4.4"/>',
    // 작업실 견본 v2: 위 탭(판 위쪽에 칸 나뉜 탭 줄 — 왼쪽 기둥의 panel과 짝)
    tabrow: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 9.5h17M9 5v4.5M14.5 5v4.5"/>'
  };
  const svg = (key, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${(SET[key] || SET.doc).d}</svg>`;
  const ui = (key, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${UI[key] || ''}</svg>`;
  const keys = () => Object.keys(SET);
  const name = key => (SET[key] || SET.doc).n;
  return { SET, UI, svg, ui, keys, name };
})();
