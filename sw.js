const CACHE = 'vencimientos-v1';
const FILES = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).catch(() => cached))
  );
});

// Permite que la página le pida al service worker que muestre una notificación del sistema
self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SHOW_NOTIFICATION') {
    self.registration.showNotification(e.data.title, e.data.options);
  }
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(clients => {
      if (clients.length > 0) return clients[0].focus();
      return self.clients.openWindow('./index.html');
    })
  );
});

// Intento de aviso periódico en segundo plano (solo funciona en Chrome/Android,
// y solo si el usuario instaló la app y el navegador decide activarlo).
self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'chequeo-vencimientos') {
    e.waitUntil(
      self.registration.showNotification('Revisa tus vencimientos', {
        body: 'Abre la app para ver qué productos están por vencer.',
        icon: 'icon-192.png',
        badge: 'icon-192.png'
      })
    );
  }
});
