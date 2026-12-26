// Serves the saved copy first, so the game opens with no network. The build fills in the two constants.
const SHELL = 'shell-__VERSION__'
const FILES = __FILES__
const MODELS = 'models-v1'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith('shell-') && n !== SHELL).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  event.respondWith(caches.match(request, { ignoreSearch: true, ignoreVary: true }).then((saved) => saved ?? fetch(request)))
})
