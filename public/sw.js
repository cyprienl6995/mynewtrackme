// Service Worker pour TrackMe - PWA
// Le service worker ne met PAS en cache les réponses Supabase,
// les données utilisateur ni les informations d'authentification
// (l'application ne fonctionne pas hors ligne).

const CACHE_NAME = 'trackme-static-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/icons.svg',
];

// Installation : mise en cache des ressources statiques uniquement
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
});

// Activation : nettoyage des anciens caches
self.addEventListener('activate', (event) => {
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

  // Pour les ressources statiques : cache-first
  if (STATIC_ASSETS.includes(url.pathname) || url.pathname.startsWith('/_vite')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) {
          return cached;
        }
        return fetch(event.request);
      })
    );
    return;
  }

  // Pour tout le reste (API, pages, etc.) : network-first, pas de cache
  event.respondWith(fetch(event.request));
});
