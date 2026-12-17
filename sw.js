/* Guarda la aplicación para usarla sin conexión.
   Al cambiar archivos, aumente VERSION para que los equipos se actualicen. */
var VERSION = 'aula-1';
var ARCHIVOS = [
  './', 'index.html', 'css/estilos.css', 'js/markdown.js', 'js/curso.js', 'js/almacen.js',
  'js/vistas.js', 'js/editor.js', 'js/docente.js', 'js/app.js', 'cursos/seguridad-digital.js', 'cursos/fracciones.js', 'icono.svg', 'manifest.webmanifest'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ARCHIVOS); })
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (claves) {
    return Promise.all(claves.filter(function (k) { return k.indexOf('aula-') === 0 && k !== VERSION; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(VERSION).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request); });
  }));
});
