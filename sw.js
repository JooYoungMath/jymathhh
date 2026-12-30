/* 오프라인 수업용 서비스 워커: 한 번 열면 인터넷이 끊겨도 동작 */
const CACHE = 'jm-v26-a';
const PRE = ["./","index.html","assets/fonts/pretendard.css","assets/fonts/round.css?v=26","css/style.css?v=26","js/core.js?v=26","js/art.js?v=26","js/look.js?v=26","js/data.js?v=26","js/u1.js?v=26","js/u2.js?v=26","js/u3.js?v=26","js/u4.js?v=26","js/u5.js?v=26","js/u6.js?v=26","js/u7.js?v=26","js/extra.js?v=26","assets/vendor/peerjs.min.js","assets/vendor/qrcode.js","js/snow.js?v=26","js/live.js?v=26","js/live-acts.js?v=26","js/tools.js?v=26","js/board.js?v=26","js/more.js?v=26","js/g2u1.js?v=26","js/g2u2.js?v=26","js/g2u3.js?v=26","js/g2u4.js?v=26","js/g2u5.js?v=26","js/g2u6.js?v=26","js/g2u7.js?v=26","js/g2u8.js?v=26","js/g2-live.js?v=26","js/g1u1.js?v=26","js/g1u2.js?v=26","js/g1u3.js?v=26","js/g1u4.js?v=26","js/g1u5.js?v=26","js/g1u6.js?v=26","js/g1u7.js?v=26","js/g1u8.js?v=26","js/g1-live.js?v=26","js/u6x.js?v=26","js/g1x.js?v=26","js/dict.js?v=26","js/story.js?v=26","js/thumbs.js?v=26","js/concept.js?v=26","js/solid.js?v=26","js/lab1.js?v=26","js/lab2.js?v=26","js/odd.js?v=26","js/craft.js?v=26","js/lab.js?v=26","js/learn.js?v=26","js/app.js?v=26","assets/poster.jpg","assets/favicon.svg","assets/icon-192.png","manifest.json","assets/fonts/round/nsr400.woff2","assets/fonts/round/nsr700.woff2","assets/fonts/round/nsr800.woff2","assets/fonts/round/jua-0.woff2","assets/fonts/round/jua-1.woff2","assets/fonts/round/jua-2.woff2","assets/bg/sky.webp","assets/bg/sky-soft.webp","assets/bg/cloud.webp","assets/bg/torn.svg","assets/bg/plane.svg","assets/bg/plane-blue.svg","assets/bg/clip.svg","assets/bg/poster-mask.svg"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin || url.pathname.startsWith('/api/')) return; /* 학생 기록은 이 기기에 남기지 않는다 */
  /* 글꼴·그림: 캐시 먼저 */
  if (/\.(woff2?|png|jpg|svg|webp)$|three\.module/.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); return res; })));
    return;
  }
  /* 페이지·코드: 네트워크 먼저, 끊기면 캐시 */
  e.respondWith(fetch(req).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); return res; })
    .catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined))));
});
