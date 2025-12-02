const CACHE_NAME = "plantpal-cache-v1";
const ASSETS=[
    "/",
    "/index.html",
    "/manifest.json",
];
self.addEventListener("install", (event) => {
    // Pre-cache app shell
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS);
        })
    );
    // Activate worker immediately
    self.skipWaiting();
});
self.addEventListener("fetch", (event) => {

    // Try cache first, then network; if both fail, reject
    event.respondWith((async () => {
        try {
            const cached = await caches.match(event.request);
            if (cached) return cached;
            return await fetch(event.request);
        } catch (err) {
            // Optionally return a fallback resource here
            return Promise.reject(err);
        }
    })());

});
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {     
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    // Take control of uncontrolled clients as soon as the worker becomes active
    self.clients.claim();
});