/* 오프라인 수업용 서비스 워커: 한 번 열면 인터넷이 끊겨도 동작 */
const CACHE = 'jm-v31-a';
const PRE = ["./","index.html","assets/fonts/pretendard.css","assets/fonts/round.css?v=29","css/style.css?v=29","js/core.js?v=29","js/art.js?v=31","js/icons.js?v=29","js/look.js?v=29","js/data.js?v=29","js/u1.js?v=31","js/u2.js?v=29","js/u3.js?v=29","js/u4.js?v=29","js/u5.js?v=31","js/u6.js?v=29","js/u7.js?v=31","js/extra.js?v=31","assets/vendor/peerjs.min.js","assets/vendor/qrcode.js","js/snow.js?v=29","js/live.js?v=29","js/live-acts.js?v=29","js/tools.js?v=30","js/board.js?v=30","js/more.js?v=29","js/g2u1.js?v=29","js/g2u2.js?v=29","js/g2u3.js?v=29","js/g2u4.js?v=29","js/g2u5.js?v=29","js/g2u6.js?v=29","js/g2u7.js?v=29","js/g2u8.js?v=29","js/g2-live.js?v=29","js/g1u1.js?v=29","js/g1u2.js?v=29","js/g1u3.js?v=29","js/g1u4.js?v=29","js/g1u5.js?v=29","js/g1u6.js?v=29","js/g1u7.js?v=29","js/g1u8.js?v=29","js/g1-live.js?v=29","js/u6x.js?v=29","js/g1x.js?v=29","js/real.js?v=31","js/dict.js?v=29","js/story.js?v=29","js/thumbs.js?v=29","js/concept.js?v=29","js/solid.js?v=31","js/lab1.js?v=29","js/lab2.js?v=29","js/odd.js?v=29","js/craft.js?v=29","js/lab.js?v=29","js/sheet.js?v=31","js/learn.js?v=29","js/app.js?v=29","js/visit.js?v=29","assets/poster.jpg","assets/favicon.svg","assets/icon-192.png","manifest.json","assets/fonts/round/nsr400.woff2","assets/fonts/round/nsr700.woff2","assets/fonts/round/nsr800.woff2","assets/fonts/round/jua-0.woff2","assets/fonts/round/jua-1.woff2","assets/fonts/round/jua-2.woff2","assets/fonts/round/jua-3.woff2","assets/bg/desk.svg","assets/home/lab.svg?v=1","assets/home/concept.svg?v=1","assets/home/words.svg?v=1","assets/home/map.svg?v=1","assets/home/story.svg?v=1","assets/home/board.svg?v=1","assets/bg/sky.webp","assets/bg/sky-soft.webp","assets/bg/cloud.webp","assets/bg/torn.svg","assets/bg/plane.svg","assets/bg/plane-blue.svg","assets/bg/clip.svg","assets/bg/poster-mask.svg"];
/* 실생활 활동은 단원마다 파일이 따로 있다. 첫 화면을 늦추지 않게 설치가 끝난 뒤 하나씩 담는다 */
const LATER = ["js/ws.js?v=31","assets/tex/asphalt.webp","assets/tex/brick.webp","assets/tex/brush.webp","assets/tex/bush.webp","assets/tex/cherry.webp","assets/tex/cloud.webp","assets/tex/cloud2.webp","assets/tex/concrete.webp","assets/tex/fabric.webp","assets/tex/grass.webp","assets/tex/leather.webp","assets/tex/maple.webp","assets/tex/paper.webp","assets/tex/pine.webp","assets/tex/plank.webp","assets/tex/ripple.webp","assets/tex/sand.webp","assets/tex/soil.webp","assets/tex/stone.webp","assets/tex/tree1.webp","assets/tex/tree2.webp","assets/tex/wood.webp","js/n/u1.js?v=31","js/n/u2.js?v=31","js/n/u3.js?v=31","js/n/u4.js?v=31","js/n/u5.js?v=31","js/n/u6.js?v=31","js/n/u7.js?v=31","js/n/g2u1.js?v=31","js/n/g2u2.js?v=31","js/n/g2u3.js?v=31","js/n/g2u4.js?v=31","js/n/g2u5.js?v=31","js/n/g2u6.js?v=31","js/n/g2u7.js?v=31","js/n/g2u8.js?v=31","js/n/g1u1.js?v=31","js/n/g1u2.js?v=31","js/n/g1u3.js?v=31","js/n/g1u4.js?v=31","js/n/g1u5.js?v=31","js/n/g1u6.js?v=31","js/n/g1u7.js?v=31","js/n/g1u8.js?v=31"];
self.addEventListener('install', (e) => {
  const base = caches.open(CACHE).then((c) => c.addAll(PRE)).then(() => self.skipWaiting()); e.waitUntil(base);
  base.then(async () => { const c = await caches.open(CACHE); for (const u of LATER) { try { await c.add(u); } catch (x) { /* 처음 열 때 다시 담긴다 */ } } }).catch(() => {});
});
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
