/* sw.js · 앱 설치용 서비스 워커 — 늘 네트워크 먼저(새 판이 올라오면 바로 그것), 끊겼을 때만 마지막 사본. 자료는 Firestore가 따로 간직한다.
   v2.2: 서버에 늘 물어 본다(cache:'no-cache' — 같으면 304로 가볍게). GitHub Pages가 파일마다 max-age=600을 붙여 브라우저 HTTP 캐시가 10분 동안 옛 js를 내던 것(12/7 진짜 사이트 검수에서 고친 sort.js가 안 실림). */
const CACHE = 'vbox-shell-v2';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;   // 유튜브 그림 · Firestore · SDK는 그대로
  e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { if (res && res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)).catch(() => {}); } return res; }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
