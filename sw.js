// Basic service worker: precache assets and use cache-first for static resources
const CACHE_NAME = 'kd-academy-v1';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/style.css',
  '/script.js',
  '/profile.js',
  '/pngtree-online-education-in-quarantine-a-3d-rendered-learning-concept-image_3603756.jpg',
  '/web-development-courses.jpg',
  '/data science.jpeg',
  '/graphic design.jpeg',
  '/digital marketing.jpeg',
  '/Deep-Learning-vs-Machine-Learning.avif',
  '/pros-and-cons-scaled-2560x1280.jpeg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(key => { if (key !== CACHE_NAME) return caches.delete(key); })
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  // For navigation requests, try network first, fallback to cache
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/index.html'))
    );
    return;
  }

  // For other requests, use cache-first strategy
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        // Put a clone in cache for future
        return caches.open(CACHE_NAME).then(cache => {
          // Don't cache opaque responses like cross-origin fonts by default
          try { cache.put(request, response.clone()); } catch (e) { /* ignore */ }
          return response;
        });
      }).catch(() => {
        // Optional: return a fallback image for image requests
        if (request.destination === 'image') {
          return caches.match('/pngtree-online-education-in-quarantine-a-3d-rendered-learning-concept-image_3603756.jpg');
        }
      });
    })
  );
});
