// Les adresses publiques de Cloudflare peuvent être sans extension.
const CACHE = 'hakvision-v10';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    for (const key of await caches.keys()) {
      if (/^hakvision-v\d+$/.test(key) && key !== CACHE) await caches.delete(key);
    }
  })());
});

// Toujours consulter le serveur avant d'utiliser la copie hors connexion.
// Laisser le navigateur gérer les redirections des anciennes URL .html.
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      request.headers.has('range') || url.pathname.endsWith('.html')) return;
  if (!['document','image','style','script','font'].includes(request.destination)) return;
  const network = fetch(request, {cache:'no-cache'});
  event.waitUntil(network.then(response => {
    if (!response.ok || response.redirected || response.status !== 200 ||
        /no-store|private/i.test(response.headers.get('Cache-Control') || '')) return;
    const copy = response.clone();
    return caches.open(CACHE).then(cache => cache.put(request, copy));
  }).catch(() => {}));
  event.respondWith(network.catch(async error => {
    const saved = await caches.match(request, {cacheName:CACHE});
    if (saved) return saved;
    if (request.mode !== 'navigate') throw error;
    return new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hakvision Éditions</title><h1>Connexion interrompue</h1><p>Vérifiez votre connexion, puis actualisez cette page.</p><a href="/">Accueil de la maison</a></html>', {status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
  }));
});
