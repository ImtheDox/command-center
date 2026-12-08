/* =====================================================================
   RELAIS DU COMMAND CENTER (Cloudflare Worker)

   Son rôle : garder les « badges » Google de chaque membre de la famille
   dans un coffre (KV), et aller chercher l'agenda et les tâches à leur
   place quand l'appli le demande. Les badges ne sortent JAMAIS d'ici.

   Ce fichier ne contient AUCUN secret : il peut être public sur GitHub.
   Les secrets sont rangés dans Cloudflare (Settings > Variables and Secrets) :
     GOOGLE_CLIENT_ID      l'ID client (texte)
     GOOGLE_CLIENT_SECRET  le code secret (type « Secret »)
     FAMILLE               qui a le droit d'entrer, ex. {"mik":"a@gmail.com","caro":"b@gmail.com","hugo":"c@gmail.com"}
   Et le coffre : un espace KV relié sous le nom BADGES.

   Les portes du relais :
     POST /connecter                 une personne se connecte une fois avec Google
     GET  /moi                       qui suis-je, et qui est déjà connecté?
     ...  /api/<personne>/<chemin>   l'appli parle à Google au nom de <personne>
     POST /gemini                    l'assistant vocal : on transmet la demande à Gemini
   Et pour Gemini : GEMINI_API_KEY (type « Secret »).
   ===================================================================== */

// Les seuls endroits chez Google où le relais accepte d'aller.
const GOOGLE = {
  'calendar/v3/': 'https://www.googleapis.com/calendar/v3/',
  'tasks/v1/':    'https://tasks.googleapis.com/tasks/v1/'
};
// Le seul site qui a le droit de parler au relais : ton appli.
const ORIGINE = 'https://imthedox.github.io';
const UN_AN = 365 * 24 * 3600;
// Les modèles Gemini essayés, dans l'ordre : si le premier est débordé, on passe au suivant.
const MODELES_GEMINI = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];

export default {
  async fetch(req, env){
    if (req.method === 'OPTIONS') return cors(new Response(null, {status: 204}));
    const url = new URL(req.url);
    try {
      if (url.pathname === '/') return cors(json({ok: true, message: 'Relais du command center'}));
      if (url.pathname === '/connecter' && req.method === 'POST') return cors(await connecter(req, env));

      // Toutes les autres portes demandent d'être déjà connecté.
      const moi = await verifierSession(req, env);
      if (!moi) return cors(json({erreur: 'Pas connecté'}, 401));

      // ?long=1 : lire une photo ou un PDF de recette prend plus de temps qu'une phrase.
      if (url.pathname === '/gemini' && req.method === 'POST') return cors(await gemini(req, env, url.searchParams.has('long') ? 45000 : 9000));
      if (url.pathname === '/recettes') return cors(await recettes(req, env));
      if (url.pathname === '/banque') return cors(await banque(req, env));
      if (url.pathname === '/moi') return cors(json({personne: moi, connectes: await connectes(env)}));
      const m = url.pathname.match(/^\/api\/(\w+)\/(.*)$/);
      if (m) return cors(await relayer(req, env, m[1], m[2] + url.search));
      return cors(json({erreur: 'Introuvable'}, 404));
    } catch (e) {
      return cors(json({erreur: e.message}, e.statut || 500));
    }
  }
};

/* ---------- La famille ---------- */
function famille(env){ return JSON.parse(env.FAMILLE); }            // {mik: 'courriel', ...}
function personneDe(env, courriel){
  const f = famille(env);
  return Object.keys(f).find(p => f[p].toLowerCase() === String(courriel).toLowerCase());
}
async function connectes(env){
  const f = famille(env), liste = [];
  for (const p of Object.keys(f)) if (await env.BADGES.get('badge:' + p)) liste.push(p);
  return liste;
}

/* ---------- Se connecter (une seule fois par personne) ----------
   L'appli reçoit un « code » de Google et nous l'envoie. On l'échange
   contre le badge permanent (refresh token), qu'on range dans le coffre.
   On redonne à l'appareil une « clé de session » à lui. */
async function connecter(req, env){
  const {code} = await req.json();
  const rep = await demanderJeton(env, {code, grant_type: 'authorization_code', redirect_uri: 'postmessage'});
  const courriel = lireIdToken(rep.id_token).email;
  const personne = personneDe(env, courriel);
  if (!personne) throw erreur(`Le compte ${courriel} ne fait pas partie de la famille.`, 403);

  if (rep.refresh_token) await env.BADGES.put('badge:' + personne, rep.refresh_token);
  else if (!(await env.BADGES.get('badge:' + personne)))
    throw erreur('Google n’a pas donné de badge permanent. Retire l’accès sur myaccount.google.com/permissions et reconnecte-toi.', 400);
  await garderAcces(env, personne, rep);

  const session = crypto.randomUUID() + crypto.randomUUID();
  await env.BADGES.put('session:' + session, personne, {expirationTtl: UN_AN});
  return json({session, personne});
}

async function verifierSession(req, env){
  const cle = (req.headers.get('Authorization') || '').replace('Bearer ', '');
  return cle ? env.BADGES.get('session:' + cle) : null;
}

/* ---------- Les badges d'accès ----------
   Un badge d'accès dure 1 heure. Quand il est expiré, on en redemande
   un nouveau à Google avec le badge permanent. */
async function acces(env, personne){
  const enMemoire = await env.BADGES.get('acces:' + personne);
  if (enMemoire) return enMemoire;
  const permanent = await env.BADGES.get('badge:' + personne);
  if (!permanent) throw erreur(`${personne} n’est pas encore connecté.`, 409);
  try {
    const rep = await demanderJeton(env, {refresh_token: permanent, grant_type: 'refresh_token'});
    return garderAcces(env, personne, rep);
  } catch (e) {
    if (/invalid_grant/.test(e.message)) await env.BADGES.delete('badge:' + personne);   // accès retiré
    throw e;
  }
}
async function garderAcces(env, personne, rep){
  await env.BADGES.put('acces:' + personne, rep.access_token, {expirationTtl: Math.max(60, rep.expires_in - 120)});
  return rep.access_token;
}
async function demanderJeton(env, champs){
  const rep = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, ...champs})
  });
  const donnees = await rep.json();
  if (!rep.ok) throw erreur('Google : ' + (donnees.error || rep.status), 502);
  return donnees;
}
// L'id_token arrive directement de Google (connexion chiffrée) : on lit juste le courriel dedans.
function lireIdToken(idToken){
  const morceau = idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(morceau));
}

/* ---------- Relayer une demande vers Google ---------- */
async function relayer(req, env, personne, chemin){
  if (!famille(env)[personne]) throw erreur('Personne inconnue', 404);
  const base = Object.keys(GOOGLE).find(k => chemin.startsWith(k));
  if (!base) throw erreur('Chemin non permis', 403);
  const rep = await fetch(GOOGLE[base] + chemin.slice(base.length), {
    method: req.method,
    headers: {Authorization: 'Bearer ' + await acces(env, personne), 'Content-Type': 'application/json'},
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : await req.text()
  });
  return new Response(rep.body, {status: rep.status, headers: {'Content-Type': rep.headers.get('Content-Type') || 'application/json'}});
}

/* ---------- L'assistant : transmettre la demande à Gemini ----------
   La clé Gemini reste ici, dans le coffre. L'appli envoie la phrase et la
   liste des « outils » ; Gemini répond quel outil utiliser. */
async function gemini(req, env, delai = 9000){
  if (!env.GEMINI_API_KEY) throw erreur('La clé GEMINI_API_KEY manque dans Cloudflare.', 500);
  const corps = await req.text();
  const essais = [];   // ce qui s'est passé avec chaque modèle (pour comprendre une panne)
  for (const modele of MODELES_GEMINI){
    const debut = Date.now();
    try {
      const rep = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modele}:generateContent`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY},
        body: corps,
        signal: AbortSignal.timeout(delai)   // 9 secondes maximum par modèle (45 pour une recette)
      });
      const texte = await rep.text();
      const duree = ((Date.now() - debut) / 1000).toFixed(1) + ' s';
      console.log('gemini', modele, rep.status, duree);
      if (rep.ok) return new Response(texte, {status: 200, headers: {'Content-Type': 'application/json'}});
      let detail = rep.status;
      try { detail = rep.status + ' ' + JSON.parse(texte).error.message.slice(0, 120); } catch (e) {}
      essais.push(`${modele} : ${detail} (${duree})`);
      // Une erreur qui ne vient pas du modèle (clé, demande mal formée) : inutile d'essayer les autres.
      if (![503, 429, 404, 500].includes(rep.status)) break;
    } catch (e) {
      console.log('gemini', modele, 'délai dépassé ou réseau', e.name);
      essais.push(`${modele} : pas de réponse après ${delai / 1000} s`);
    }
  }
  return json({erreur: 'Gemini : ' + essais.join(' · ')}, 502);
}

/* ---------- La banque d'étoiles d'Hugo ----------
   Le solde n'est PAS gardé ici : l'appli le calcule avec les tâches cochées dans Google
   (deux appareils ne peuvent donc pas se contredire). Le coffre (clé « banque ») garde seulement :
   {depart: -35, depuis: date, acquis: étoiles des tâches archivées puis effacées,
    prix: [{t, ico, dollars}], echanges: [{t, cout, date}], rev: numéro de version}
   GET /banque : lire.  POST /banque, un changement à la fois :
     {acquis: 5}            mettre de côté les étoiles de tâches qu'on efface de l'archive
     {echange: {t, cout}}   échanger un prix
     {prix: [...]}          la nouvelle liste de prix */
const DEPART = {depart: -35, depuis: '2026-12-08T05:00:00Z'};   // Hugo commence le 8 décembre avec une dette de 35
async function banque(req, env){
  const vieux = JSON.parse(await env.BADGES.get('banque') || 'null') || {};
  const b = {...DEPART, acquis: 0, prix: null, echanges: [], rev: 0, ...vieux};
  delete b.etoiles;   // l'ancien compteur (il se trompait quand deux changements arrivaient en même temps)
  if (req.method !== 'POST') return json(b);
  const op = await req.json();
  if (Number.isInteger(op.acquis) && Math.abs(op.acquis) <= 10000){
    b.acquis += op.acquis;
  } else if (op.echange){
    const t = String(op.echange.t || '').slice(0, 80), cout = Math.round(+op.echange.cout);
    if (!t || !(cout > 0)) throw erreur('Prix invalide', 400);
    b.echanges.push({t, cout, date: new Date().toISOString()});
    b.echanges = b.echanges.slice(-200);
  } else if (Array.isArray(op.prix)){
    b.prix = op.prix.slice(0, 50)
      .map(x => ({t: String(x.t || '').slice(0, 80), ico: String(x.ico || 'cadeau').slice(0, 20),
                  dollars: +x.dollars > 0 ? Math.round(+x.dollars * 100) / 100 : null}))
      .filter(x => x.t);
  } else throw erreur('Changement inconnu', 400);
  b.rev += 1;
  await env.BADGES.put('banque', JSON.stringify(b));
  return json(b);
}

/* ---------- Le catalogue de recettes ----------
   Gardé dans le coffre (clé « recettes ») : une liste de recettes.
   GET /recettes : lire tout.  POST /recettes, un changement à la fois :
     {ajout: recette}   {modif: recette}   {retrait: id} */
async function recettes(req, env){
  const liste = JSON.parse(await env.BADGES.get('recettes') || '[]');
  if (req.method !== 'POST') return json(liste);
  const op = await req.json();
  const propre = r => {
    const r2 = JSON.parse(JSON.stringify(r || {}));
    if (!r2.titre || typeof r2.titre !== 'string') throw erreur('Recette sans titre', 400);
    r2.id = String(r2.id || crypto.randomUUID()).slice(0, 60);
    if (JSON.stringify(r2).length > 60000) throw erreur('Recette trop longue', 400);
    return r2;
  };
  if (op.ajout){ const r = propre(op.ajout); liste.push(r); }
  else if (op.modif){ const r = propre(op.modif), i = liste.findIndex(x => x.id === r.id); if (i < 0) throw erreur('Recette introuvable', 404); liste[i] = r; }
  else if (op.retrait){ const i = liste.findIndex(x => x.id === op.retrait); if (i >= 0) liste.splice(i, 1); }
  else throw erreur('Changement inconnu', 400);
  await env.BADGES.put('recettes', JSON.stringify(liste));
  return json(liste);
}

/* ---------- Petits outils ---------- */
function json(objet, statut = 200){
  return new Response(JSON.stringify(objet), {status: statut, headers: {'Content-Type': 'application/json; charset=utf-8'}});
}
function cors(rep){
  rep.headers.set('Access-Control-Allow-Origin', ORIGINE);
  rep.headers.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  rep.headers.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  rep.headers.set('Vary', 'Origin');
  return rep;
}
function erreur(message, statut){ const e = new Error(message); e.statut = statut; return e; }
