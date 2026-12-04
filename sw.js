// Giúp app mở được khi không có mạng.
// Có mạng: luôn lấy bản mới nhất (rồi lưu lại). Mất mạng hoặc mạng quá chậm: dùng bản đã lưu.
const CACHE = 'so-diem-phom-v1';
const FILES = ['./', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
const TIMEOUT = 4000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate';
  const key = isPage ? './' : req;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(key, {ignoreSearch: true});
    const net = fetch(req, {cache: 'no-cache'}).then(res => {
      if (res.ok) cache.put(key, res.clone());
      return res;
    });
    if (!cached) return net;
    // Có bản lưu: chờ mạng tối đa vài giây, quá thì dùng bản lưu (mạng vẫn cập nhật ngầm).
    const timer = new Promise(r => setTimeout(() => r(cached), TIMEOUT));
    e.waitUntil(net.catch(() => {}));
    return Promise.race([net.catch(() => cached), timer]);
  })());
});
