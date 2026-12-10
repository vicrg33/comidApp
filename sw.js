// Cambiar esta versión al publicar una nueva versión del frontend.
// No se guarda el frontend, ni JSON, ni peticiones a GitHub en Cache Storage.
const VERSION = 'v11';
const SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = `nuestro-menu-offline:${SCOPE.pathname}:`;
const CACHE_NAME = `${CACHE_PREFIX}${VERSION}`;
const OFFLINE_URL = new URL('offline.html', SCOPE).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(OFFLINE_URL, {cache:'reload', credentials:'omit'});
    if(!response.ok)throw new Error('No se pudo preparar el aviso sin conexión.');
    const cache = await caches.open(CACHE_NAME);
    await cache.put(OFFLINE_URL, response);
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if(event.data?.type === 'ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  // Toda petición de datos o API pasa directamente a la red sin intervención.
  if(request.method !== 'GET' || url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname) ||
    url.pathname.startsWith(`${SCOPE.pathname}data/`) || request.headers.has('Authorization') || request.mode !== 'navigate')return;
  event.respondWith((async () => {
    try {
      return await fetch(request, {cache:'no-store'});
    } catch {
      const cache = await caches.open(CACHE_NAME);
      const fallback = await cache.match(OFFLINE_URL);
      return fallback || new Response('Sin conexión. Vuelve a abrir Nuestro menú cuando recuperes la conexión.', {status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
  })());
});
