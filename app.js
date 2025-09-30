 
const STATIC_CACHE = 'static-cache-v1';
const DYNAMIC_CACHE = 'dynamic-cache-v1';

 
const filesToCache = [
    './',
    './Pages/index.html',
    './CSS/style.css',
    './JS/main.js',
    './Pages/first.html',
    './Pages/second.html',
    './Pages/offline.html',
    './Pages/error.html',
    './icons/manifest.json',
    './icons/a.png'
    
];

 
self.addEventListener('install', event => {
    console.log('Service worker installing...', event);
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('Caching static files');
                return cache.addAll(filesToCache);
            })
            .catch(err => {
                console.error('Error caching static files:', err);
            })
    );
});
 
self.addEventListener('activate', event => {
    console.log('Service worker activating...');
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                     
                    if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                        console.log('Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

 
self.addEventListener('fetch', event => {
    console.log('Fetching request...', event.request.url);
    event.respondWith(
        caches.match(event.request)
            .then(cachedResponse => {
                if (cachedResponse) {
                    console.log('Found request in cache:', event.request.url);
                    return cachedResponse;
                }
                console.log('Making network request:', event.request.url);
                return fetch(event.request)
                    .then(response => {
                        
                        if (!response || response.status !== 200 || response.type !== 'basic') {
                         
                            if (response && response.status === 404) {
                                return caches.match('./Pages/error.html');
                            }
                            return response;
                        }
                        const responseToCache = response.clone();
                        caches.open(DYNAMIC_CACHE)
                            .then(cache => {
                                console.log('Adding to dynamic cache:', event.request.url);
                                cache.put(event.request, responseToCache);
                            });
                        
                        return response;
                    })
                    .catch(err => {
                        console.error('Network request failed:', err);
                  
                        return caches.match('./Pages/offline.html');
                    });
            })
    );
});
 
 
 
function cleanupDynamicCache() {
    caches.open(DYNAMIC_CACHE)
        .then(cache => {
            return cache.keys().then(keys => { 
                if (keys.length > 50) {
                    const keysToDelete = keys.slice(0, keys.length - 50);
                    return Promise.all(
                        keysToDelete.map(key => {
                            console.log('Cleaning up old cache entry:', key.url);
                            return cache.delete(key);
                        })
                    );
                }
            });
        });
}