/* SERVICE WORKER : un petit assistant qui tourne en arrière-plan.
   Son travail : garder une copie de l'appli dans la tablette.
   Stratégie « réseau d'abord » : s'il y a Internet, on prend toujours la version
   la plus récente (tes changements apparaissent tout de suite) et on la recopie.
   Sans Internet, on sert la dernière copie gardée.
   Astuce : change le numéro de VERSION pour repartir avec une copie propre.
   Change aussi le ?v= des fichiers dans index.html : le téléphone sait alors que ce sont des nouveaux fichiers. */
const VERSION = 'cc-v26';
const FICHIERS = ['./', 'index.html', 'css/style.css', 'js/app.js', 'js/google.js', 'js/assistant.js', 'js/recettes.js', 'manifest.webmanifest', 'icones/icone-192.png'];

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
  // On ne garde une copie que de l'appli elle-même et des polices.
  // Jamais les réponses du relais (vos agendas et vos listes) : elles restent privées.
  const hote = new URL(e.request.url).hostname;
  if (hote !== location.hostname && !hote.endsWith('fonts.googleapis.com') && !hote.endsWith('fonts.gstatic.com')) return;
  e.respondWith(
    fetch(e.request, {cache: 'no-cache'})   // demande toujours au serveur s'il y a du nouveau
      .then(rep => {
        const copie = rep.clone();
        caches.open(VERSION).then(c => c.put(e.request, copie));
        return rep;
      })
      .catch(() => caches.match(e.request))
  );
});
