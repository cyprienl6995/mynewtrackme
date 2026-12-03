// Service Worker pour TrackMe - PWA
// Le service worker ne met PAS en cache les réponses Supabase,
// les données utilisateur ni les informations d'authentification
// (l'application ne fonctionne pas hors ligne).

const CACHE_NAME = 'trackme-static-v4';
const STATIC_ASSETS = [
  '/favicon.svg',
  '/logo.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/manifest.json',
];

// Installation : mise en cache des ressources statiques uniquement
self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
});

// Activation : nettoyage des anciens caches
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await self.clients.claim()
  })())
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
});

// Fetch : stratégie "cache-first" pour les ressources statiques,
// "network-first" pour tout le reste (notamment Supabase).
// Les réponses Supabase ne sont jamais mises en cache.
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Ne jamais mettre en cache les requêtes Supabase
  if (url.hostname.includes('supabase.co') || url.pathname.startsWith('/supabase')) {
    return;
  }

  // Pour les ressources statiques connues : cache-first
  if (STATIC_ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) {
          return cached;
        }
        return fetch(event.request).then((resp) => {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return resp;
        });
      })
    );
    return;
  }

  // Pour les documents HTML (navigation) : network-first
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).then((resp) => {
        const copy = resp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return resp;
      }).catch(() => caches.match(event.request))
    );
    return;
  }

  // Pour tout le reste (API, pages, etc.) : network-first, pas de cache
  event.respondWith(fetch(event.request));
});
