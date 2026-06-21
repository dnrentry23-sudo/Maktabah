// ============================================
// SISTEM INFORMASI PERPUSTAKAAN PESANTREN
// Service Worker for PWA
// ============================================

const CACHE_NAME = 'perpustakaan-pesantren-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/css/styles.css',
  '/css/responsive.css',
  '/css/dark-mode.css',
  '/js/app.js',
  '/js/auth.js',
  '/js/api.js',
  '/js/utils/helpers.js',
  '/js/utils/validators.js',
  '/js/utils/scanner.js',
  '/js/modules/books.js',
  '/js/modules/students.js',
  '/js/modules/teachers.js',
  '/js/modules/borrowings.js',
  '/js/modules/returns.js',
  '/js/modules/reservations.js',
  '/js/modules/stock-opname.js',
  '/js/modules/reports.js',
  '/js/modules/settings.js',
  '/js/modules/dashboard.js',
  '/manifest.json'
];

// Install event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Clone the request
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest).then((response) => {
          // Check if valid response
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Clone the response
          const responseToCache = response.clone();

          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });

          return response;
        });
      })
  );
});

// Activate event
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Message event
self.addEventListener('message', (event) => {
  if (event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});
