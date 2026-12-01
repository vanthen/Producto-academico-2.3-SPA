// 1. Nombre de la caché (cambia la versión si actualizas los archivos en el futuro)
const CACHE_NAME = 'profilecard-pwa-v1';

// 2. Lista de archivos que queremos guardar para que funcionen sin internet
const ARCHIVOS_A_CACHEAR = [
  './',
  './index.html',
  './CSS/estilos.css'
];

// Evento INSTALL: Se ejecuta una sola vez cuando se instala el Service Worker
self.addEventListener('install', (evento) => {
  console.log('[Service Worker] Instalando...');

  evento.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Guardando archivos en caché');
        return cache.addAll(ARCHIVOS_A_CACHEAR);
      })
  );
});

// Evento ACTIVATE: Limpia cachés antiguas si cambias CACHE_NAME
self.addEventListener('activate', (evento) => {
  console.log('[Service Worker] Activado y listo');

  evento.waitUntil(
    caches.keys().then((nombresDeCache) => {
      return Promise.all(
        nombresDeCache.map((nombre) => {
          if (nombre !== CACHE_NAME) {
            console.log('[Service Worker] Borrando caché antigua:', nombre);
            return caches.delete(nombre);
          }
        })
      );
    })
  );
});

// Evento FETCH: Intercepta cada petición que hace la página
self.addEventListener('fetch', (evento) => {
  // No cachear peticiones de API ni métodos distintos a GET
  if (evento.request.method !== 'GET' || evento.request.url.includes('/api/')) {
    return;
  }

  evento.respondWith(
    // Busca primero en la caché; si no está ahí, lo pide a internet
    caches.match(evento.request)
      .then((respuestaEnCache) => {
        if (respuestaEnCache) {
          return respuestaEnCache;
        }
        return fetch(evento.request);
      })
  );
});
