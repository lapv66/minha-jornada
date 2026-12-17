const CACHE_NAME = 'jornada-cache-v3';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png'
];

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(names){
      return Promise.all(
        names.filter(function(name){ return name !== CACHE_NAME; })
             .map(function(name){ return caches.delete(name); })
      );
    })
  );
  self.clients.claim();
});

// Busca primeiro na internet (para sempre pegar a versão mais nova do app);
// se estiver sem sinal, usa a cópia guardada no aparelho.
self.addEventListener('fetch', function(event){
  if(event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).then(function(resp){
      if(resp && resp.ok && new URL(event.request.url).origin === self.location.origin){
        var copia = resp.clone();
        caches.open(CACHE_NAME).then(function(cache){ cache.put(event.request, copia); });
      }
      return resp;
    }).catch(function(){
      return caches.match(event.request).then(function(r){
        return r || caches.match('./index.html');
      });
    })
  );
});
