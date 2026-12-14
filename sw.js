const CACHE_NAME = "zikirler-v1";

const DOSYALAR = [
    "./",
    "./index.html",
    "./icon.png",
    "./manifest.json"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(DOSYALAR);
        })
    );
    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.filter(key =>
                    key.startsWith("zikirler-") &&
                    key !== CACHE_NAME
                ).map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;
    if (new URL(event.request.url).origin !== self.location.origin) return;

    event.respondWith(
        fetch(event.request).catch(async () => {
            const cached = await caches.match(event.request);
            if (cached) return cached;

            if (event.request.mode === "navigate") {
                return caches.match("./index.html");
            }

            return Response.error();
        })
    );
});