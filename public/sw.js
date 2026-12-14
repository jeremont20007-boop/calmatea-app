const CACHE = 'calmatea-v2'
const OFFLINE_URLS = [
  '/',
  '/dashboard',
  '/sounds',
  '/emergency',
  '/routines',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
]

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(OFFLINE_URLS))
  )
  self.skipWaiting()
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)

  // Supabase y otros orígenes: siempre red
  if (url.origin !== self.location.origin) return

  const esPagina = event.request.mode === 'navigate'

  event.respondWith((async () => {
    // Páginas: primero la red, con respaldo a la caché (así no queda una versión vieja pegada).
    // Resto (js, css, audio, íconos): primero caché.
    if (!esPagina) {
      const cached = await caches.match(event.request)
      if (cached) return cached
    }
    try {
      const res = await fetch(event.request)
      if (res.ok) {
        const clone = res.clone()
        caches.open(CACHE).then(c => c.put(event.request, clone))
      }
      return res
    } catch {
      const cached = await caches.match(event.request)
      if (cached) return cached
      if (esPagina) {
        const inicio = await caches.match('/')
        if (inicio) return inicio
      }
      return new Response('Sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
    }
  })())
})
