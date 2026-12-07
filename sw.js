/* SERVICE WORKER : un petit assistant qui tourne en arrière-plan.
   Son travail : garder une copie de l'appli dans la tablette.
   Stratégie « réseau d'abord » : s'il y a Internet, on prend toujours la version
   la plus récente (tes changements apparaissent tout de suite) et on la recopie.
   Sans Internet, on sert la dernière copie gardée.
   Astuce : change le numéro de VERSION pour repartir avec une copie propre. */
const VERSION = 'cc-v1';
const FICHIERS = ['./', 'index.html', 'css/style.css', 'js/app.js', 'manifest.webmanifest', 'icones/icone-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  // On efface les vieilles copies (autres numéros de version).
  e.waitUntil(caches.keys().then(cles => Promise.all(cles.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(rep => {
        const copie = rep.clone();
        caches.open(VERSION).then(c => c.put(e.request, copie));
        return rep;
      })
      .catch(() => caches.match(e.request))
  );
});
