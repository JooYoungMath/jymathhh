/* 오프라인 수업용 서비스 워커: 한 번 열면 인터넷이 끊겨도 동작 */
const CACHE = 'jm-v21-my0ub2is';
const PRE = ["./","index.html","css/style.css?v=21","js/core.js?v=21","js/data.js?v=21","js/u1.js?v=21","js/u2.js?v=21","js/u3.js?v=21","js/u4.js?v=21","js/u5.js?v=21","js/u6.js?v=21","js/u7.js?v=21","js/extra.js?v=21","assets/vendor/peerjs.min.js","assets/vendor/qrcode.js","js/snow.js?v=21","js/live.js?v=21","js/live-acts.js?v=21","js/tools.js?v=21","js/more.js?v=21","js/g2u1.js?v=21","js/g2u2.js?v=21","js/g2u3.js?v=21","js/g2u4.js?v=21","js/g2u5.js?v=21","js/g2u6.js?v=21","js/g2u7.js?v=21","js/g2u8.js?v=21","js/g2-live.js?v=21","js/g1u1.js?v=21","js/g1u2.js?v=21","js/g1u3.js?v=21","js/g1u4.js?v=21","js/g1u5.js?v=21","js/g1u6.js?v=21","js/g1u7.js?v=21","js/g1u8.js?v=21","js/g1-live.js?v=21","js/learn.js?v=21","js/app.js?v=21","assets/fonts/pretendard.css","assets/fonts/serif.css?v=21","assets/fonts/serif/gowun400-0.woff2","assets/fonts/serif/gowun400-1.woff2","assets/fonts/serif/gowun400-2.woff2","assets/fonts/serif/gowun700-0.woff2","assets/fonts/serif/gowun700-1.woff2","assets/fonts/serif/gowun700-2.woff2","assets/fonts/serif/songmyung-0.woff2","assets/fonts/serif/songmyung-1.woff2","assets/fonts/serif/songmyung-2.woff2","assets/fonts/serif/songmyung-3.woff2","assets/fonts/serif/gowun400-3.woff2","assets/fonts/serif/gowun700-3.woff2","assets/fonts/serif/songmyung-4.woff2","assets/fonts/serif/gowun400-4.woff2","assets/fonts/serif/gowun700-4.woff2","assets/poster.jpg","assets/favicon.svg","assets/icon-192.png","manifest.json","assets/fonts/serif/gowun400-5.woff2","assets/fonts/serif/gowun700-5.woff2","assets/fonts/serif/songmyung-5.woff2"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin || url.pathname.startsWith('/api/')) return; /* 학생 기록은 이 기기에 남기지 않는다 */
  /* 글꼴·그림: 캐시 먼저 */
  if (/\.(woff2?|png|jpg|svg)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); return res; })));
    return;
  }
  /* 페이지·코드: 네트워크 먼저, 끊기면 캐시 */
  e.respondWith(fetch(req).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); return res; })
    .catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined))));
});
