# Command center familial

L'écran de la maison : l'heure, la météo, l'agenda, les tâches de chacun,
l'épicerie, les commissions et les prix d'Hugo. Une appli web installable (PWA)
qui marche sur la tablette de la cuisine et sur les cellulaires.

## Les fichiers, et à quoi ils servent

| Fichier | Rôle |
|---|---|
| `index.html` | Le **squelette** : les boîtes de l'écran (en-tête, agenda, tâches…). |
| `css/style.css` | Le **look** : couleurs, polices, tailles, mise en page tablette et cellulaire. Les couleurs sont toutes en haut. |
| `js/app.js` | Le **cerveau** : l'horloge, les listes, le micro, les déplacements de sections. |
| `manifest.webmanifest` | La **fiche d'identité** de l'appli : son nom, son icône, ses couleurs. C'est ce qui permet de l'« installer ». |
| `sw.js` | Le **service worker** : garde une copie de l'appli pour qu'elle ouvre même sans Internet. |
| `icones/` | Les icônes de l'appli (écran d'accueil, onglet du navigateur). |

## Comment une modification se rend sur la tablette

1. On modifie un fichier (directement sur GitHub, avec le crayon ✏️, ou sur l'ordi).
2. On « commit » (on enregistre le changement avec une petite phrase qui l'explique).
3. GitHub Pages republie le site tout seul, en 1 ou 2 minutes.
4. On rafraîchit l'appli : c'est à jour.

## La suite

1. ✅ Mettre l'appli en ligne et installable
2. Vraie météo de Montmagny (Open-Meteo)
3. Connexion Google : agenda, listes de tâches, épicerie, commissions
4. Assistant vocal (Gemini)
5. Les étoiles et les prix d'Hugo, gardés pour vrai
6. Tablette de cuisine en mode kiosque
