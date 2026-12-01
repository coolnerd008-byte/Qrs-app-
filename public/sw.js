const CACHE_NAME = 'qrs-spectra-cache-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(() => {});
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
  const url = new URL(event.request.url);

  // Handle PWA Share Target POST
  if (url.pathname === '/share-target' && event.request.method === 'POST') {
    event.respondWith((async () => {
      try {
        const formData = await event.request.formData();
        const title = formData.get('title') || '';
        const text = formData.get('text') || '';
        const sharedUrl = formData.get('url') || '';
        const mediaFile = formData.get('media'); // This is a file/blob

        const cache = await caches.open('qrs-spectra-shared');
        const shareData = {
          title: typeof title === 'string' ? title : '',
          text: typeof text === 'string' ? text : '',
          url: typeof sharedUrl === 'string' ? sharedUrl : '',
          hasFile: !!mediaFile,
          timestamp: Date.now()
        };

        await cache.put('/shared-data.json', new Response(JSON.stringify(shareData)));

        if (mediaFile) {
          await cache.put('/shared-media', new Response(mediaFile));
        }

        // Redirect client to homepage with query param
        return Response.redirect('/?incoming_share=true', 303);
      } catch (err) {
        console.error('Service Worker Share Target failed:', err);
        return Response.redirect('/?share_error=true', 303);
      }
    })());
    return;
  }

  // We only cache GET requests
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Fetch in background to update cache for next time
        fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, networkResponse);
            });
          }
        }).catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });
        return networkResponse;
      }).catch(() => {
        // Fallback to offline index for navigation requests
        if (event.request.mode === 'navigate') {
          return caches.match('/');
        }
      });
    })
  );
});
