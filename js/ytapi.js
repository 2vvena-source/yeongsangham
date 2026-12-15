/* ============================================================
   ytapi.js · 유튜브에 직접 묻기 — YouTube Data API v3(키는 '영상함 유튜브 키', 유튜브 읽기에만 · 이 사이트 주소에서만)
     링크만 넣어도 제목 · 채널 · 길이가 저절로(썸네일은 i.ytimg.com에서 바로). 재생목록 링크는 통째로 영상 목록으로.
     공개 · 일부 공개 영상만 보인다(비공개 · 지워진 영상은 ytfail 표시 — 담기 단추로 채우는 수밖에).
   ============================================================ */
const YTAPI = (() => {
  const KEY = 'AIzaSyDwDT6-5fsRWl8l8vsfVPPW6LtTdZCjCrM';
  const BASE = 'https://www.googleapis.com/youtube/v3/';
  const fmtDur = iso => { const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso || ''); if (!m) return ''; const h = (+m[1] || 0) * 24 + (+m[2] || 0), mi = +m[3] || 0, s = +m[4] || 0; if (!h && !mi && !s) return ''; return (h ? h + ':' + String(mi).padStart(2, '0') : String(mi)) + ':' + String(s).padStart(2, '0'); };
  async function get(path, params) {
    const u = new URL(BASE + path); Object.keys(params).forEach(k => { if (params[k] !== '' && params[k] != null) u.searchParams.set(k, params[k]); }); u.searchParams.set('key', KEY);
    const r = await fetch(u.toString()); const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || ('HTTP ' + r.status)); e.status = r.status; e.reason = j.error && j.error.errors && j.error.errors[0] && j.error.errors[0].reason; throw e; }
    return j;
  }
  // 영상 id들 → { vid: { title, channel, dur, kind } } (한 번에 50개)
  async function videos(ids) {
    const out = {}; const list = [...new Set(ids.filter(Boolean))];
    for (let i = 0; i < list.length; i += 50) {
      const j = await get('videos', { part: 'snippet,contentDetails', id: list.slice(i, i + 50).join(','), maxResults: 50 });
      (j.items || []).forEach(it => { const sn = it.snippet || {}; out[it.id] = { title: sn.title || '', channel: sn.channelTitle || '', dur: fmtDur(it.contentDetails && it.contentDetails.duration), live: sn.liveBroadcastContent === 'live' }; });
    }
    return out;
  }
  // 재생목록 → { title, items:[{vid, title, channel}] } (최대 500개, 비공개 · 지워진 영상은 뺌)
  async function playlist(listId) {
    let token = '', items = [], title = '';
    try { const p = await get('playlists', { part: 'snippet', id: listId }); title = p.items && p.items[0] ? (p.items[0].snippet.title || '') : ''; } catch (e) { /* 제목은 없어도 됨 */ }
    do {
      const j = await get('playlistItems', { part: 'snippet', playlistId: listId, maxResults: 50, pageToken: token });
      (j.items || []).forEach(it => { const sn = it.snippet || {}; const v = sn.resourceId && sn.resourceId.videoId; if (v && sn.title !== 'Private video' && sn.title !== 'Deleted video') items.push({ vid: v, title: sn.title || '', channel: sn.videoOwnerChannelTitle || '' }); });
      token = j.nextPageToken || '';
    } while (token && items.length < 500);
    return { title, items };
  }
  // 채워야 할 문서(제목 없음 · 임시 제목 · 채널 · 길이 없음)를 모아 한 번에 묻고 적는다. 되돌리기 줄에는 넣지 않는다(채우기는 실수가 아니므로).
  let timer = null, busy = false, lastErr = 0;
  function fillSoon(ms = 500) { if (!KEY) return; clearTimeout(timer); timer = setTimeout(fill, ms); }
  const needs = d => d && d.vid && (d.kind2 || d.kind) !== 'playlist' && !d.ytfail && (!d.title || d.tguess || !d.channel || !d.dur);
  async function fill() {
    if (busy) { fillSoon(800); return; }
    if (Date.now() - lastErr < 60000) return;   // 방금 실패했으면 1분 쉬었다가
    busy = true;
    try {
      const need = [];
      ['items', 'box'].forEach(c => Object.values(S[c]).forEach(d => { if ((c === 'box' ? !!d.vid : d.kind === 'video') && needs(d)) need.push([c, d.id, d.vid]); }));   // v7.2 상자의 링크 · 글 · 그림 줄은 빼고
      if (!need.length) return;
      const info = await videos(need.map(n => n[2]).slice(0, 300));
      let n = 0;
      need.forEach(([c, id, vid]) => {
        const cur = S[c][id]; if (!cur || !needs(cur)) return; const i = info[vid];
        if (!i) { Store.write(c, id, Object.assign({}, cur, { ytfail: true })); return; }   // 비공개 · 지워진 영상 — 다시 묻지 않는다
        Store.write(c, id, Object.assign({}, cur, { title: i.title || cur.title || '', tguess: false, channel: i.channel || cur.channel || '', dur: i.dur || cur.dur || '', kind2: cur.kind2 === 'live' && !i.live ? 'video' : cur.kind2 })); n++;
      });
      if (n) scheduleRender();
    } catch (e) { lastErr = Date.now(); console.warn('유튜브 정보를 못 받았어요', e && e.message); }
    finally { busy = false; }
  }
  return { videos, playlist, fillSoon, fmtDur, ok: () => !!KEY };
})();
