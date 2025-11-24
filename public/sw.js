const CACHE_NAME = "wenzebdd-cache-v1";
const STATIC_ASSETS = [
    "/logo/logo_paner_orange.png",
    "/logo/logo_avec_nom.png",
    "/logo/logo_panier_blanc.png",
    "/manifest.webmanifest",
    "/favicon.ico",
];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(STATIC_ASSETS);
        })
    );
    self.skipWaiting();
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== CACHE_NAME) {
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener("fetch", (event) => {
    const url = new URL(event.request.url);

    // Cache-first for static assets and logos
    if (
        STATIC_ASSETS.includes(url.pathname) ||
        url.pathname.startsWith("/logo/") ||
        url.pathname.startsWith("/_next/static/")
    ) {
        event.respondWith(
            caches.match(event.request).then((response) => {
                return (
                    response ||
                    fetch(event.request).then((fetchResponse) => {
                        return caches.open(CACHE_NAME).then((cache) => {
                            cache.put(event.request, fetchResponse.clone());
                            return fetchResponse;
                        });
                    })
                );
            })
        );
        return;
    }

    // Network-first for other requests (API, pages)
    // Note: For a full offline experience, we would need a more complex strategy
    // but this covers the requirement to cache assets for speed.
    event.respondWith(fetch(event.request));
});
