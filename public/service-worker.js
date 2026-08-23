const CACHE_NAME = "travel-dashboard-shell-v1"
const APP_BASE_PATH = new URL(self.registration.scope).pathname
const appUrl = (path = "") => new URL(path, self.registration.scope).toString()
const APP_SHELL = [
  appUrl(),
  appUrl("index.html"),
  appUrl("manifest.webmanifest"),
  appUrl("icons/pwa/travel-dashboard-192.png"),
  appUrl("icons/pwa/travel-dashboard-512.png"),
]

const isCacheableStaticAsset = (url) => url.pathname.startsWith(`${APP_BASE_PATH}assets/`) || url.pathname.startsWith(`${APP_BASE_PATH}icons/pwa/`)
const isAttachment = (url) => url.pathname.startsWith(`${APP_BASE_PATH}trips/`)

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)))
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith("travel-dashboard-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Google Maps, Google Routes, external links, and static travel documents
  // must remain outside this cache policy.
  if (request.method !== "GET" || url.origin !== self.location.origin || isAttachment(url)) {
    return
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          void caches.open(CACHE_NAME).then((cache) => cache.put(appUrl("index.html"), copy))
          return response
        })
        .catch(() => caches.match(appUrl("index.html"))),
    )
    return
  }

  if (!isCacheableStaticAsset(url)) {
    return
  }

  event.respondWith(
    caches.match(request).then((cached) => cached ?? fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone()
        void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
      }
      return response
    })),
  )
})
