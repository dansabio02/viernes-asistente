// Service worker de autolimpieza.
// Las versiones anteriores podían servir una página vieja desde caché.
// Este worker borra todas las cachés y se desregistra a sí mismo; la app
// vuelve a cargar siempre desde la red (GitHub Pages).
self.addEventListener("install", function () { self.skipWaiting(); });

self.addEventListener("activate", function (event) {
  event.waitUntil((async function () {
    try {
      var keys = await caches.keys();
      await Promise.all(keys.map(function (k) { return caches.delete(k); }));
    } catch (e) {}
    try { await self.registration.unregister(); } catch (e) {}
  })());
});
