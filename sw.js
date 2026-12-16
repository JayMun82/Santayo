const CACHE_NAME = 'santayo-pwa-v12';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1) 공용 DB(Firebase Realtime Database)와 Firebase SDK 요청은 절대 캐시하지 않는다.
  //    실시간 데이터가 캐시되면 기기마다 다른 내용이 보인다.
  const isCloudRequest =
    url.hostname.endsWith('firebasedatabase.app') ||
    url.hostname.endsWith('firebaseio.com') ||
    url.hostname.endsWith('googleapis.com') ||
    url.hostname.endsWith('gstatic.com');
  if (isCloudRequest) {
    return; // respondWith 를 걸지 않아 브라우저가 네트워크로 직접 처리한다.
  }

  // 2) GET 이외(POST 등)는 캐시 대상이 아니다.
  if (event.request.method !== 'GET') {
    return;
  }

  const isPage = event.request.mode === 'navigate' || url.pathname.endsWith('.html');
  if (isPage) {
    // HTML은 네트워크 우선: 업데이트가 바로 반영되고, 오프라인일 때만 캐시 사용
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }
  // 아이콘 등 정적 자산은 캐시 우선
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
