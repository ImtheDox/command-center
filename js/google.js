/* =====================================================================
   GOOGLE : le vrai agenda et les vraies listes, par le relais Cloudflare.

   Tant que l'appareil n'est pas connecté, l'écran garde les données de
   démonstration. Une fois connecté, on remplace ces données par les vraies,
   et on les relit toutes les 2 minutes.

   Ce fichier utilise les données et les fonctions de js/app.js
   (EVENEMENTS, TACHES, EPICERIE, COMMISSIONS, tout(), ECOUTEURS...).
   ===================================================================== */
const RELAIS = 'https://relais.mikaeldostie.workers.dev';
const CLIENT_ID = '745343769678-2r13i8sepndlf4hpgc1ihj52nj26qem3.apps.googleusercontent.com';
const PERMISSIONS = 'openid email https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/tasks';

// Les noms dans l'appli (mik, con, hugo) et les noms dans le relais (mik, caro, hugo).
const DANS_RELAIS = {mik: 'mik', con: 'caro', hugo: 'hugo'};
// Où vivent les listes partagées.
const EPICERIE_CHEZ = 'mik';                               // liste « Épicerie » de Mik
const COMMISSIONS_CHEZ = 'con';                            // listes « Commission - … » de Caro
const NOM_EPICERIE = /^épicerie$/i;
const NOM_COMMISSION = /^commissions?\s*[-·:]\s*(.+)$/i;   // « Commission - Pharmacie » → Pharmacie

const RAFRAICHIR_MS = 2 * 60 * 1000;
let enCours = 0;            // nombre de changements en route vers Google (on ne relit pas pendant ce temps)
let changements = 0;        // combien de changements depuis l'ouverture (pour repérer une lecture dépassée)

/* ---------- Parler au relais ---------- */
const session = () => localStorage.getItem('cc-session');
async function relais(chemin, options = {}){
  const rep = await fetch(RELAIS + chemin, {
    ...options,
    headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + session()}
  });
  if (rep.status === 401){ localStorage.removeItem('cc-session'); afficherEtat(); throw new Error('Pas connecté'); }
  const texte = await rep.text();
  const donnees = texte ? JSON.parse(texte) : {};
  if (!rep.ok) throw new Error(donnees.erreur || (donnees.error && donnees.error.message) || rep.status);
  return donnees;
}
/* Combien a coûté un appel à Gemini? Prix en $ US par million de jetons (entrée / sortie, la réflexion compte comme sortie).
   Les prix marqués « ~ » sont des estimations (pas trouvés sur la page de prix de Google). */
const PRIX_GEMINI = {'gemini-4-hydrogen': [1.5, 7.5], 'gemini-3.5-flash': [1.5, 9], 'gemini-3.1-flash-lite': [0.25, 1.5],
                     'gemini-3.5-flash-lite': [0.25, 1.5, '~'], 'gemini-3.6-flash': [1.5, 9, '~'], 'gemini-3.8-flash': [1.5, 9, '~']};
function coutGemini(rep){
  const u = rep && rep.usageMetadata;
  if (!u) return '';
  const modele = String(rep.modelVersion || rep.modele || '').replace(/^models\//, '');
  const cle = Object.keys(PRIX_GEMINI).sort((a, b) => b.length - a.length).find(k => modele.startsWith(k));
  const entree = u.promptTokenCount || 0, reflexion = u.thoughtsTokenCount || 0, sortie = (u.candidatesTokenCount || 0) + reflexion;
  const n = x => x.toLocaleString('fr-CA');
  let txt = `${n(entree)} jetons en entrée, ${n(sortie)} en sortie${reflexion ? ` (dont ${n(reflexion)} de réflexion)` : ''} · ${modele || 'modèle ?'}`;
  if (cle){
    const [pe, ps, estime] = PRIX_GEMINI[cle], cents = (entree * pe + sortie * ps) / 1e6 * 100;
    txt += ` · ${estime ? '~' : '≈'} ${cents.toLocaleString('fr-CA', {maximumFractionDigits: 2})} ¢ US`;
  }
  return txt;
}
// Raccourcis : l'agenda et les tâches d'une personne de l'appli (mik, con ou hugo).
const agendaDe = (p, chemin) => relais(`/api/${DANS_RELAIS[p]}/calendar/v3/${chemin}`);
const tasksDe  = (p, chemin, options) => relais(`/api/${DANS_RELAIS[p]}/tasks/v1/${chemin}`, options);

/* ---------- Se connecter (une fois par appareil) ---------- */
function chargerGoogle(){
  return new Promise((ok, pasOk) => {
    if (window.google && google.accounts) return ok();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.onload = ok; s.onerror = () => pasOk(new Error('Google ne répond pas'));
    document.head.append(s);
  });
}
async function seConnecter(){
  await chargerGoogle();
  google.accounts.oauth2.initCodeClient({
    client_id: CLIENT_ID, scope: PERMISSIONS, ux_mode: 'popup',
    callback: async r => {
      if (!r.code) return;
      try {
        const rep = await fetch(RELAIS + '/connecter', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({code: r.code})});
        const donnees = await rep.json();
        if (!rep.ok) throw new Error(donnees.erreur || rep.status);
        localStorage.setItem('cc-session', donnees.session);
        afficherEtat(); toutCharger();
      } catch (e) { afficherEtat('Erreur : ' + e.message); }
    }
  }).requestCode();
}

/* ---------- La barre « connecté / pas connecté » ---------- */
function afficherEtat(message){
  let barre = document.getElementById('connexion');
  if (!barre){
    barre = document.createElement('div');
    barre.id = 'connexion'; barre.className = 'connexion';
    document.querySelector('header').after(barre);
  }
  if (session() && !message){ barre.hidden = true; return; }
  barre.hidden = false;
  barre.innerHTML = `<span>${esc(message || 'Données de démonstration : connecte-toi pour voir les vraies.')}</span>
    <button class="edit" id="btnGoogle">${icone('maison')}Se connecter avec Google</button>`;
  document.getElementById('btnGoogle').onclick = seConnecter;
}
function noterMiseAJour(problemes){
  const note = document.querySelector('footer span');
  const h = new Date().toLocaleTimeString('fr-CA', {hour: '2-digit', minute: '2-digit'});
  note.textContent = `À jour à ${h}` + (problemes.length ? ` · Pas pu lire : ${problemes.join(', ')}` : '');
  note.classList.toggle('souci', problemes.length > 0);   // le pied de page reste invisible, sauf s'il y a un problème
}
// Remplace le contenu d'une liste sans changer la liste elle-même (elle est « const » dans app.js).
function remplacer(liste, nouveaux){ liste.length = 0; liste.push(...nouveaux); }

/* ---------- L'agenda : aujourd'hui et demain, pour chacun ---------- */
async function chargerAgenda(problemes){
  const debut = new Date(); debut.setHours(0, 0, 0, 0);
  const fin = new Date(debut); fin.setDate(fin.getDate() + 2);
  const hm = d => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  const tous = [];
  await Promise.all(Object.keys(PERSONNES).map(async p => {   // les 3 agendas en même temps
    try {
      const rep = await agendaDe(p, `calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=50` +
        `&timeMin=${encodeURIComponent(debut.toISOString())}&timeMax=${encodeURIComponent(fin.toISOString())}`);
      for (const e of rep.items || []){
        if (e.status === 'cancelled') continue;
        const journee = !e.start.dateTime;                   // événement « toute la journée »
        const d = journee ? new Date(e.start.date + 'T00:00') : new Date(e.start.dateTime);
        const f = journee ? null : new Date(e.end.dateTime);
        const jour = Math.max(0, Math.floor((d - debut) / 86400000));
        if (jour > 1) continue;
        tous.push({jour, h: journee ? 'Journée' : hm(d), fin: journee ? '23:59' : hm(f),
                   tri: journee ? -1 : d.getHours() * 60 + d.getMinutes(),
                   titre: e.summary || '(sans titre)', cal: p, lieu: e.location});
      }
    } catch (e) { problemes.push('agenda de ' + PERSONNES[p].nom); }
  }));
  tous.sort((a, b) => a.jour - b.jour || a.tri - b.tri);
  remplacer(EVENEMENTS, tous);
}

/* ---------- Les tâches ---------- */
// Une tâche Google devient une ligne de l'appli.
function versLigne(t, p, listeId, extra = {}){
  const x = {t: t.title, fait: t.status === 'completed', faitLe: t.completed || null, id: t.id, liste: listeId, qui: p, pos: t.position, notes: t.notes || '', ...extra};
  // Épicerie : un rayon choisi à la main est gardé dans la note (« Rayon : Boulangerie »).
  const r = /Rayon\s*:\s*(.+)/i.exec(x.notes);
  if (r && ORDRE_RAYONS.includes(r[1].trim())) x.rayon = r[1].trim();
  return x;
}
// cachees = true : on lit aussi les tâches faites « effacées » dans Google Tasks (pour l'archive et les étoiles).
async function lireListe(p, listeId, extra, cachees = false){
  const items = [];
  let page = '';
  do {   // Google donne 100 tâches à la fois : on tourne les pages
    const rep = await tasksDe(p, `lists/${listeId}/tasks?showCompleted=true&showHidden=${cachees}&maxResults=100` + (page ? '&pageToken=' + page : ''));
    items.push(...(rep.items || []));
    page = rep.nextPageToken;
  } while (page);
  return items.filter(t => t.title && t.title.trim())
    .sort((a, b) => (a.position || '').localeCompare(b.position || ''))
    .map(t => versLigne(t, p, listeId, typeof extra === 'function' ? extra(t) : extra));
}
// Hugo : combien d'étoiles vaut une tâche? On l'écrit dans la note de la tâche, ex. « 2 étoiles ». Sinon : 1.
const etoilesDe = t => { const m = /(\d+)\s*(?:étoiles?|⭐)/i.exec(t.notes || ''); return {etoiles: m ? +m[1] : 1}; };

async function chargerTaches(problemes){
  // Tout part en même temps : les 3 listes de tâches, l'épicerie et les commissions.
  await Promise.all([
    ...Object.keys(PERSONNES).map(async p => {
      try { remplacer(TACHES[p], await lireListe(p, '@default', p === 'hugo' ? etoilesDe : {}, true)); }
      catch (e) { problemes.push('tâches de ' + PERSONNES[p].nom); }
    }),
    chargerEpicerie(problemes),
    chargerCommissions(problemes)
  ]);
}
let idEpicerie = null;
async function chargerEpicerie(problemes){
  try {
    const listes = (await tasksDe(EPICERIE_CHEZ, 'users/@me/lists?maxResults=100')).items || [];
    const epi = listes.find(l => NOM_EPICERIE.test(l.title.trim()));
    idEpicerie = epi && epi.id;   // gardé à part : utile même quand la liste est vide
    remplacer(EPICERIE, epi ? await lireListe(EPICERIE_CHEZ, epi.id) : []);
  } catch (e) { problemes.push('épicerie'); }
}
// Les catégories = les listes « Commission - … » de Caro.
async function lireMagasins(){
  const listes = (await tasksDe(COMMISSIONS_CHEZ, 'users/@me/lists?maxResults=100')).items || [];
  return listes.map(l => ({id: l.id, m: NOM_COMMISSION.exec(l.title.trim())}))
               .filter(l => l.m).map(l => ({id: l.id, nom: l.m[1]}));
}
/* L'id de la liste Google d'une catégorie. Si elle n'existe pas encore, on la crée
   (après avoir vérifié que l'autre téléphone ne vient pas de le faire). */
function idMagasin(nom){
  let mag = trouverMagasin(nom);
  if (!mag) magasins.push(mag = {nom});
  if (mag.id) return Promise.resolve(mag.id);
  if (!mag.creation) mag.creation = (async () => {
    try {
      const existe = (await lireMagasins()).find(m => memeNom(m.nom, nom));
      const l = existe || await tasksDe(COMMISSIONS_CHEZ, 'users/@me/lists', {method: 'POST', body: JSON.stringify({title: 'Commission - ' + nom})});
      return mag.id = l.id;
    } finally { delete mag.creation; }
  })();
  return mag.creation;
}
async function chargerCommissions(problemes){
  const avant = changements;
  try {
    const lus = await lireMagasins();
    const parMagasin = await Promise.all(lus.map(mag => lireListe(COMMISSIONS_CHEZ, mag.id, {ou: mag.nom})));
    if (changements !== avant) return;   // on a touché à quelque chose pendant la lecture : elle est dépassée
    magasins = lus;
    remplacer(COMMISSIONS, parMagasin.flat());
  } catch (e) { problemes.push('commissions'); }
}

/* ---------- Tout relire ---------- */
/* ---------- La banque d'étoiles d'Hugo (gardée dans le coffre du relais) ---------- */
function appliquerBanque(b){
  if ((b.rev || 0) < BANQUE_INFO.rev) return;   // une réponse plus vieille que ce qu'on sait déjà : on l'ignore
  Object.assign(BANQUE_INFO, {depart: b.depart != null ? b.depart : -35, depuis: b.depuis || null, acquis: b.acquis || 0, rev: b.rev || 0});
  if (Array.isArray(b.prix)) remplacer(PRIX, b.prix);
  remplacer(ECHANGES, (b.echanges || []).map(x => ({t: x.t, cout: x.cout,
    date: new Date(x.date).toLocaleDateString('fr-CA', {day: 'numeric', month: 'long'})})));
}
async function chargerBanque(problemes){
  try { appliquerBanque(await relais('/banque')); }
  catch (e) { problemes.push('étoiles'); }
}

async function toutCharger(){
  if (!session() || enCours || enEdition) return;   // on n'efface pas une ligne en cours de modification
  const problemes = [];
  await Promise.all([chargerAgenda(problemes), chargerTaches(problemes), chargerBanque(problemes)]);
  if (enCours) return;            // un changement est parti pendant la lecture : on attend le prochain tour
  tout(); noterMiseAJour(problemes); garderCopie();
}

/* ---------- Au démarrage : jamais de données inventées quand on est connecté ----------
   On montre la dernière copie gardée dans l'appareil (si elle date d'aujourd'hui),
   sinon des listes vides avec « Chargement… », le temps que Google réponde. */
const COPIE = 'cc-copie';
const aujourdhui = () => new Date().toDateString();
function garderCopie(){
  try {
    localStorage.setItem(COPIE, JSON.stringify({jour: aujourdhui(), EVENEMENTS, TACHES, EPICERIE, COMMISSIONS, magasins, BANQUE_INFO, PRIX, ECHANGES}));
  } catch (e) {}
}
function demarrerSansDemo(){
  let c = null;
  try { c = JSON.parse(localStorage.getItem(COPIE)); } catch (e) {}
  const fraiche = c && c.jour === aujourdhui();
  remplacer(EVENEMENTS, fraiche ? c.EVENEMENTS : []);
  for (const p of Object.keys(TACHES)) remplacer(TACHES[p], c ? c.TACHES[p] || [] : []);
  remplacer(EPICERIE, c ? c.EPICERIE : []);
  remplacer(COMMISSIONS, c ? c.COMMISSIONS : []);
  magasins = c && c.magasins || [];
  if (c && c.BANQUE_INFO) Object.assign(BANQUE_INFO, c.BANQUE_INFO);
  if (c && c.PRIX) remplacer(PRIX, c.PRIX);
  remplacer(ECHANGES, c && c.ECHANGES || []);
  tout();
  if (!c){
    const attente = '<div class="day">Chargement…</div>';
    ['agenda', 'listeTaches', 'listeEpicerie', 'listeCommissions'].forEach(id => $(id).innerHTML = attente);
  }
  document.querySelector('footer span').textContent = 'Chargement des données…';
}

/* ---------- Envoyer les changements à Google ---------- */
// À qui appartient une liste de l'appli, et dans quelle liste Google va une nouvelle ligne?
function destination(liste, x){
  if (liste === 'taches') return {p: x.pour || ongletTaches, listeId: '@default'};
  if (liste === 'epicerie') return {p: EPICERIE_CHEZ, listeId: idEpicerie || (EPICERIE.find(e => e.liste) || {}).liste};
  if (liste === 'commissions'){
    x.ou = categorieDe(x);          // catégorie inconnue : « Autres »
    return {p: COMMISSIONS_CHEZ, listeId: (trouverMagasin(x.ou) || {}).id};
  }
}
async function envoyer(travail){
  enCours++; changements++;
  try { await travail(); }
  catch (e) { afficherEtat('Pas pu envoyer à Google : ' + e.message); }
  finally { enCours--; }
}
// Retient qu'une ligne est en route vers Google : les gestes suivants sur elle attendent leur tour.
function enRoute(x, promesse){
  x.attente = promesse;
  promesse.then(() => { if (x.attente === promesse) delete x.attente; });
}
// Change une commission de liste Google (nouvelle catégorie), sous la ligne qui la précède à l'écran.
async function changerDeListe(x){
  const vers = await idMagasin(x.ou), i = COMMISSIONS.indexOf(x);
  const precedent = COMMISSIONS.slice(0, Math.max(0, i)).reverse().find(y => y.liste === vers && y.id && !y.attente);
  const t = await tasksDe(x.qui, `lists/${x.liste}/tasks/${x.id}/move?destinationTasklist=${encodeURIComponent(vers)}`
    + (precedent ? '&previous=' + precedent.id : ''), {method: 'POST'});
  x.liste = vers; if (t.id) x.id = t.id;
}
function ecouteurGoogle(quoi, liste, x){
  if (!session()) return;           // mode démonstration : rien à envoyer
  if (quoi === 'categorie'){ envoyer(() => idMagasin(x.nom)); return; }
  // Une ligne qu'on vient d'ajouter (pas encore de numéro Google) ou de changer de liste : on attend qu'elle soit arrivée.
  if (x && x.attente && quoi !== 'ajout' && quoi !== 'banque'){
    x.attente.then(() => { if (x.id) ecouteurGoogle(quoi, liste, x); });
    return;
  }
  if (quoi === 'banque'){           // liste = 'etoiles', 'echange' ou 'prix' ; x = la valeur
    envoyer(async () => { appliquerBanque(await relais('/banque', {method: 'POST', body: JSON.stringify({[liste]: x})})); tout(); });
    return;
  }
  if (quoi === 'coche' && x.id){
    envoyer(() => tasksDe(x.qui, `lists/${x.liste}/tasks/${x.id}`, {
      method: 'PATCH',
      body: JSON.stringify(x.fait ? {status: 'completed'} : {status: 'needsAction', completed: null})
    }));
  }
  if (quoi === 'deplacement' && x.id && x.categorieChange){
    delete x.categorieChange;
    enRoute(x, envoyer(() => changerDeListe(x)));
    return;
  }
  if (quoi === 'deplacement' && x.id){
    const l = LISTES[liste](), i = l.indexOf(x);
    // La ligne juste au-dessus, dans la même liste Google (sinon : tout en haut).
    const precedent = l.slice(0, i).reverse().find(y => y.liste === x.liste && y.id);
    envoyer(async () => {
      if (x.rayonChange){
        delete x.rayonChange;
        x.notes = (x.notes.replace(/Rayon\s*:.*$/im, '').trim() + '\nRayon : ' + x.rayon).trim();
        await tasksDe(x.qui, `lists/${x.liste}/tasks/${x.id}`, {method: 'PATCH', body: JSON.stringify({notes: x.notes})});
      }
      await tasksDe(x.qui, `lists/${x.liste}/tasks/${x.id}/move` + (precedent ? '?previous=' + precedent.id : ''), {method: 'POST'});
    });
  }
  if (quoi === 'modif' && x.id){
    // Le nombre d'étoiles est gardé dans la note de la tâche (« 2 étoiles »).
    let notes = x.notes || '';
    if (x.etoiles != null){
      notes = /\d+\s*(?:étoiles?|⭐)/i.test(notes) ? notes.replace(/\d+\s*(?:étoiles?|⭐)/i, `${x.etoiles} étoiles`)
                                                  : (notes + `\n${x.etoiles} étoiles`).trim();
    }
    x.notes = notes;
    const change = x.categorieChange; delete x.categorieChange;
    enRoute(x, envoyer(async () => {
      await tasksDe(x.qui, `lists/${x.liste}/tasks/${x.id}`, {method: 'PATCH', body: JSON.stringify({title: x.t, notes})});
      if (change) await changerDeListe(x);
    }));
  }
  if (quoi === 'retrait' && x.id){
    envoyer(() => tasksDe(x.qui, `lists/${x.liste}/tasks/${x.id}`, {method: 'DELETE'}));
  }
  if (quoi === 'ajout'){
    const {p, listeId} = destination(liste, x) || {};
    if (!listeId && liste !== 'commissions'){ afficherEtat('Liste introuvable dans Google Tasks (Épicerie).'); return; }
    Object.assign(x, {qui: p, liste: listeId});
    enRoute(x, envoyer(async () => {
      if (!x.liste) x.liste = await idMagasin(x.ou);   // une catégorie toute neuve : on crée sa liste d'abord
      const corps = {title: x.t};
      if (x.etoiles) corps.notes = `${x.etoiles} étoiles`;   // pour les tâches d'Hugo
      if (liste === 'epicerie' && x.rayon) corps.notes = x.notes = `Rayon : ${x.rayon}`;   // ex. ingrédients d'une recette
      const t = await tasksDe(p, `lists/${x.liste}/tasks`, {method: 'POST', body: JSON.stringify(corps)});
      x.id = t.id;
    }));
  }
}
ECOUTEURS.push(ecouteurGoogle);

/* ---------- Démarrage ---------- */
afficherEtat();
if (session()) demarrerSansDemo();
toutCharger();
setInterval(toutCharger, RAFRAICHIR_MS);
// Quand on revient sur l'appli (cell sorti de la poche), on relit tout de suite.
document.addEventListener('visibilitychange', () => { if (!document.hidden) toutCharger(); });
