const CACHE_NAME = 'hoshcha-taxi-v165';
self.addEventListener('install', (e) => {
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
self.addEventListener('push', (e) => {
  let data = { title: 'Таксі Гоща', body: 'Оновлення поїздки', url: '/', tag: 'hoshcha-taxi-order', ts: Date.now() };
  try {
    if (e.data) data = { ...data, ...e.data.json() };
  } catch (err) {
    try { if (e.data) data.body = e.data.text(); } catch (e2) {}
  }
  e.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      vibrate: [400, 150, 400, 150, 600],
      tag: data.tag || 'hoshcha-taxi-order',
      renotify: true,
      requireInteraction: true,
      silent: false,
      timestamp: data.ts || Date.now(),
      data: { url: data.url || '/' }
    })
  );
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const targetUrl = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const c of clients) {
        if ('focus' in c) return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});
