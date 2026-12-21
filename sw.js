/**
 * Service Worker - TF Life PWA
 * Gerencia cache do shell, modo offline e atualização de conteúdo
 */
const CACHE_NAME = 'tflife-pwa-v6';

const STATIC_ASSETS = [
  './',
  './index.html',
  './config.js',
  './manifest.webmanifest',
  './img/favicon.png',
  './img/apple-touch-icon.png',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/icon-maskable-192.png',
  './img/icon-maskable-512.png',
  './img/logo.png',
  './img/logo-branca.png',
  './img/logo-branca.svg',
  './img/hero-leaf.png',
  './img/og-image.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[SW] Falha ao pré-carregar alguns assets estáticos:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Não intercepta chamadas à API do Google Apps Script ou serviços externos
  if (url.origin !== self.location.origin) {
    return;
  }

  // Não intercepta ou faz fallback de admin.html para index.html
  if (url.pathname.endsWith('/admin.html') || url.pathname === '/admin.html') {
    return;
  }

  // config.js: Network First para que trocas de URL /exec entrem no ar na hora
  if (url.pathname.endsWith('/config.js') || url.pathname === '/config.js') {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const resClone = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return networkRes;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Requisições de navegação (HTML): Network First com fallback para cache offline
  if (req.mode === 'navigate' || (req.method === 'GET' && req.headers.get('accept') && req.headers.get('accept').includes('text/html'))) {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const resClone = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return networkRes;
        })
        .catch(() => {
          return caches.match(req).then((cached) => cached || caches.match('./index.html'));
        })
    );
    return;
  }

  // Recursos estáticos do próprio domínio: Cache First com revalidação
  event.respondWith(
    caches.match(req).then((cachedRes) => {
      if (cachedRes) {
        // Atualiza cache em background se estiver online
        fetch(req).then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            caches.open(CACHE_NAME).then((cache) => cache.put(req, networkRes));
          }
        }).catch(() => {});
        return cachedRes;
      }

      return fetch(req).then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const resClone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
        }
        return networkRes;
      }).catch(() => caches.match(req));
    })
  );
});
