// VIERNES · service worker mínimo.
// Chrome exige un service worker con manejador de fetch para ofrecer
// "Instalar aplicación". Este worker no guarda caché: todo va a la red,
// así nunca sirve una versión vieja de la app.
self.addEventListener("install", function () { self.skipWaiting(); });

self.addEventListener("activate", function (event) {
  event.waitUntil((async function () {
    try {
      var keys = await caches.keys();
      await Promise.all(
        keys.filter(function (k) { return /^viernes/i.test(k); })
          .map(function (k) { return caches.delete(k); })
      );
    } catch (e) {}
    try { await self.clients.claim(); } catch (e) {}
  })());
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var opciones = event.request.mode === "navigate" ? { cache: "no-store" } : undefined;
  event.respondWith(
    fetch(event.request, opciones).catch(function () {
      return new Response("Sin conexión. Abre VIERNES de nuevo cuando tengas internet.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    })
  );
});
