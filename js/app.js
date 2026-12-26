/* =====================================================================
   1. LES ICÔNES
   Des icônes simples en traits (format SVG 24 x 24). Chaque icône est
   une liste de formes : on peut en ajouter facilement.
   ===================================================================== */
const ICONES = {
  puce:     '<circle class="f" cx="12" cy="12" r="3"/>',   // icône neutre quand aucun mot-clé ne trouve d\'icône (pas une coche : ça mêlait avec la case)
  soleil:   '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  nuage:    '<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 11 3.5 3.5 0 0 0 7 18z"/>',
  pluie:    '<path d="M7 14h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 7 3.5 3.5 0 0 0 7 14z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  neige:    '<path d="M7 14h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 7 3.5 3.5 0 0 0 7 14z"/><circle class="f" cx="8" cy="18" r="1"/><circle class="f" cx="12" cy="20.5" r="1"/><circle class="f" cx="16" cy="18" r="1"/>',
  lune:     '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  auto:     '<path d="M5 16v-4l2-5h10l2 5v4zM3 16h18"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
  agenda:   '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  coche:    '<path d="M5 12.5l4.5 4.5L19 7"/>',
  panier:   '<path d="M4 10h16l-1.6 9.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8zM8 10l3-6M16 10l-3-6"/>',
  poubelle: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  micro:    '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  piece:    '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>',
  crayon:   '<path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>',
  plus:     '<path d="M12 5v14M5 12h14"/>',
  deplacer: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  minuterie:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>',
  x:        '<path d="M6 6l12 12M18 6L6 18"/>',
  rafraichir:'<path d="M20 12a8 8 0 1 1-2.4-5.7L20 8.5M20 3.5v5h-5"/>',
  retour:   '<path d="M15 5l-7 7 7 7"/>',
  cell:     '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
  telephone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  facture:  '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  dent:     '<path d="M7 3C4.5 3 3 5 3 7.5c0 3 1.5 4 2 7 .4 3 1 6.5 2.5 6.5S9.5 16 12 16s3 5 4.5 5 2.1-3.5 2.5-6.5c.5-3 2-4 2-7C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>',
  nage:     '<circle cx="15" cy="5.5" r="2"/><path d="M2 13c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M2 18c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/>',
  sapin:    '<path d="M12 2l5 7h-3l4 6h-4l3 5H7l3-5H6l4-6H7zM12 20v2"/>',
  musique:  '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  ampoule:  '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  cadeau:   '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13M12 8C10.5 4 6.5 3.5 6.5 6S10 8 12 8c2 0 5.5-.5 5.5-2S13.5 4 12 8z"/>',
  etoile:   '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  // Tâches ménagères : des dessins très simples, faciles à reconnaître pour Hugo
  bol:      '<path d="M3 11h18a9 7 0 0 1-18 0z"/><circle class="f" cx="9" cy="8" r="1.2"/><circle class="f" cx="13" cy="7" r="1.2"/><circle class="f" cx="15.5" cy="9" r="1.2"/>',
  lit:      '<path d="M3 19V6M3 14h18v5M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="2"/>',
  livre:    '<path d="M12 6.5C10 5 7 4.5 4 5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5V20.5"/>',
  sac:      '<path d="M6 10a6 6 0 0 1 12 0v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM9.5 4.5V3h5v1.5M9 14h6v4H9z"/>',
  assiette: '<path d="M6 3v7a2 2 0 0 0 4 0V3M8 12v9M17 3c-2.5 2-2.5 7 0 9v9"/>',
  douche:   '<path d="M4 21V8a4 4 0 0 1 8 0M8.5 8h7"/><path d="M10 12v.5M14 12v.5M12 15v.5M16 15v.5M10 18v.5M14 18v.5"/>',
  linge:    '<path d="M8 3L3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
  balai:    '<path d="M15 3l-3 9M7 12h8l2 9H5zM9.5 16v5M13 16v5"/>',
  maison:   '<path d="M3 11l9-7 9 7M5 10v10h14V10"/>',
  manette:  '<path d="M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6L14 14h-4l-1 1.6A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4zM7 10.5v3M5.5 12h3"/><circle class="f" cx="16" cy="11" r="1"/><circle class="f" cx="18" cy="13" r="1"/>',
  bonbon:   '<path d="M8.5 8.5l7 7M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M7.5 7.5L4 6l1-3 3.5 2.5M16.5 16.5L20 18l-1 3-3.5-2.5"/>',
  poignee:  '<circle class="f" cx="9" cy="6" r="1.5"/><circle class="f" cx="15" cy="6" r="1.5"/><circle class="f" cx="9" cy="12" r="1.5"/><circle class="f" cx="15" cy="12" r="1.5"/><circle class="f" cx="9" cy="18" r="1.5"/><circle class="f" cx="15" cy="18" r="1.5"/>'
};
// Fabrique le SVG d'une icône à partir de son nom.
const icone = nom => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONES[nom]}</svg>`;

/* CHAQUE tâche a une icône. Si on n'en choisit pas (ex. une tâche ajoutée par Gemini),
   on la devine avec des mots-clés. On peut en ajouter autant qu'on veut ici. */
const MOTS_CLES = [
  [/appel|téléphon/i, 'telephone'], [/payer|compte|facture/i, 'facture'], [/dentiste|dent/i, 'dent'],
  [/natation|piscine|nag/i, 'nage'], [/sapin|noël/i, 'sapin'], [/piano|musique|guitare/i, 'musique'],
  [/lire|lecture|livre|devoir/i, 'livre'], [/\blit\b/i, 'lit'], [/table|vaisselle|souper/i, 'assiette'],
  [/linge|lavage/i, 'linge'], [/balai|aspirateur|ménage/i, 'balai'], [/douche|bain/i, 'douche'],
  [/chat|chien|nourrir/i, 'bol'], [/sac|école/i, 'sac'], [/ampoule|lumière/i, 'ampoule'],
  [/poubelle|bac|recycl/i, 'poubelle'], [/gouttière|maison|réparer/i, 'maison'],
  [/garage|auto|pneu/i, 'auto'], [/épicerie|acheter/i, 'panier'], [/pyjama|dodo|coucher/i, 'lune']
];
const iconePour = tache => tache.ico || (MOTS_CLES.find(([re]) => re.test(tache.t)) || [, 'puce'])[1];

/* L'ÉPICERIE PAR RAYONS.
   ORDRE_RAYONS : l'ordre dans lequel on marche dans le magasin (change-le pour ton épicerie!).
   MOTS_RAYONS : quels mots vont dans quel rayon. Le premier qui correspond gagne,
   alors les expressions précises (« beurre d'arachide ») passent avant les mots courts (« beurre »).
   On écrit les mots SANS accents : l'appli les enlève avant de comparer. */
const ORDRE_RAYONS = ['Fruits et légumes', 'Boulangerie', 'Viandes et protéines', 'Section bio',
                      'Papeterie et entretien', 'Épicerie sèche et conserves', 'Collations',
                      'Produits laitiers et œufs', 'Surgelés', 'Autres'];
const MOTS_RAYONS = [
  [/\bbio\b|biologique/, 'Section bio'],
  [/congel|surgel|creme glacee|\bglace\b|frites|pizza|popsicle/, 'Surgelés'],
  [/chips|chocolat|biscuit|bonbon|jujube|friandise|liqueur|boisson gazeuse|pepsi|coke|popcorn|mais souffle|croustille|collation|barre|gomme|cochonnerie|craquelin/, 'Collations'],
  [/beurre d.arachide|lait de coco|thon|conserve|pates?\b|spaghetti|macaroni|coquilles? geantes?|lasagne|nouille|penne|fusilli|riz|farine|sucre|cereale|gruau|soupe|sauce|ketchup|moutarde|mayo|huile|vinaigre|epice|\bsel\b|poivre\b|cafe|\bthe\b|noix|confiture|miel|sirop|haricot|lentille|pois chiche|bouillon|\beau\b/, 'Épicerie sèche et conserves'],
  [/\bjus\b/, 'Produits laitiers et œufs'],   // avant les fruits : « jus d'orange » n'est pas une orange
  [/pomme|banane|orange|raisin|fraise|bleuet|framboise|citron|lime|poire|peche|melon|ananas|mangue|kiwi|avocat|tomate|concombre|laitue|salade|epinard|carotte|celeri|oignon|\bail\b|patate|brocoli|chou|poivron|champignon|courgette|zucchini|\bmais\b|fruit|legume|persil|coriandre|basilic/, 'Fruits et légumes'],
  [/pain|baguette|bagel|croissant|muffin|tortilla|pita|brioche|gateau/, 'Boulangerie'],
  [/poulet|boeuf|porc|jambon|bacon|saucisse|steak|viande|hache|dinde|saumon|poisson|crevette|cretons|pepperoni|tofu|proteine|charcuterie/, 'Viandes et protéines'],
  [/\blait\b|creme|beurre|fromage|yogourt|yaourt|\boeufs?\b|margarine|cottage|lait d.amande|mozzarella|ricotta|parmesan|cheddar|feta|\bjus\b/, 'Produits laitiers et œufs'],
  [/papier|essuie|savon|shampo|dentifrice|brosse|deodorant|detergent|lessive|\bsacs?\b|poubelle|couche|mouchoir|pile|ampoule|nettoyant|eponge|vaisselle|papeterie|crayon|cahier/, 'Papeterie et entretien']
];
const sansAccents = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe');
const rayonDe = x => x.rayon || (MOTS_RAYONS.find(([re]) => re.test(sansAccents(x.t))) || [, 'Autres'])[1];

/* =====================================================================
   2. LES DONNÉES (fictives). Plus tard, elles viendront des API Google
   et d'Open-Meteo. Seulement cette section changera.
   ===================================================================== */
const PERSONNES = {
  mik:  {nom:'Mik',      couleur:'var(--mik)'},   // noms courts : plus lisibles sur cellulaire
  con:  {nom:'Caro',     couleur:'var(--con)'},
  hugo: {nom:'Hugo',     couleur:'var(--hugo)'}
};
/* La « banque » d'Hugo. Le nom de la monnaie est ici : change-le et tout l'écran suit. */
const MONNAIE = {nom:'étoiles', ico:'etoile'};
/* Le solde d'Hugo n'est pas un compteur : il se CALCULE à partir des tâches cochées dans Google.
   solde = départ (-35, sa dette pour un jouet) + étoiles déjà archivées + étoiles des tâches cochées
           (depuis la date de départ) − ce qu'il a échangé. Comme ça, deux appareils ne peuvent pas se contredire. */
const BANQUE_INFO = {depart: -35, depuis: null, acquis: 0, rev: 0};
let banque = -35;
const compteDansBanque = x => x.fait && x.etoiles && (!BANQUE_INFO.depuis || !x.faitLe || x.faitLe >= BANQUE_INFO.depuis);
function calculerBanque(){
  const gagne = TACHES.hugo.filter(compteDansBanque).reduce((s, x) => s + x.etoiles, 0);
  const depense = ECHANGES.reduce((s, x) => s + (x.cout || 0), 0);
  return BANQUE_INFO.depart + BANQUE_INFO.acquis + gagne - depense;
}
/* Les PRIX qu'Hugo peut échanger. Le coût est en DOLLARS, toujours converti à 3 étoiles par 1 $ :
   un jouet de 10 $ coûte 30 étoiles. Sans montant fixe (dollars: null), on écrit le montant au moment d'échanger. */
const ETOILES_PAR_DOLLAR = 3;
const PRIX = [
  {t:'Un jouet', ico:'cadeau'}, {t:'Un repas spécial', ico:'assiette'}, {t:'Une sortie ou une activité', ico:'auto'},
  {t:'Un jeu vidéo', ico:'manette'}, {t:'Friandises ou collation', ico:'bonbon'}, {t:'Un achat spécial', ico:'etoile'}
];
const coutDe = p => p.dollars ? Math.round(p.dollars * ETOILES_PAR_DOLLAR) : null;
const ECHANGES = [];   // l'historique : ce qu'Hugo a déjà échangé

// Seulement les agendas personnels : l'agenda pro de Mikaël reste à part.
const CALENDRIERS = {mik:PERSONNES.mik, con:PERSONNES.con, hugo:PERSONNES.hugo};
const EVENEMENTS = [
  {jour:0, h:'9:30',  fin:'10:30', titre:'Hockey',                       cal:'hugo', lieu:'Aréna de Montmagny'},
  {jour:0, h:'12:00', fin:'14:00', titre:'Dîner chez grand-maman',       cal:'con'},
  {jour:0, h:'15:30', fin:'16:30', titre:'Épicerie de la semaine',       cal:'con'},
  {jour:0, h:'19:00', fin:'19:30', titre:'Bain et lecture',              cal:'hugo'},
  {jour:1, h:'7:45',  fin:'8:00',  titre:'Autobus d’école',         cal:'hugo'},
  {jour:1, h:'16:00', fin:'17:00', titre:'Rendez-vous chez le dentiste', cal:'con'},
  {jour:1, h:'17:30', fin:'18:30', titre:'Yoga',                         cal:'con'},
  {jour:1, h:'19:00', fin:'20:00', titre:'Garage : changer les pneus',   cal:'mik'}
];
/* Toutes les tâches, une liste par personne.
   Chaque tâche a une icône (ico) ; sans ico, elle est devinée (voir MOTS_CLES).
   Seules les tâches d'Hugo donnent des étoiles (etoiles: combien). */
const TACHES = {
  mik:  [{t:'Appeler le garage', ico:'telephone'}, {t:'Payer le compte d’Hydro', ico:'facture', fait:true},
         {t:'Laver la douche', ico:'douche'}, {t:'Plier le linge', ico:'linge'},
         {t:'Nettoyer les gouttières', ico:'maison'}],
  con:  [{t:'Prendre rendez-vous chez le dentiste', ico:'dent'}, {t:'Inscrire Hugo à la natation', ico:'nage'},
         {t:'Passer le balai', ico:'balai'}, {t:'Choisir le sapin de Noël', ico:'sapin'}],
  hugo: [{t:'Nourrir le chat', ico:'bol', etoiles:2}, {t:'Faire mon lit', ico:'lit', etoiles:1},
         {t:'Lire 15 minutes', ico:'livre', etoiles:2}, {t:'Faire mon sac d’école', ico:'sac', etoiles:1},
         {t:'Mettre la table', ico:'assiette', etoiles:2}, {t:'Mettre mon pyjama', ico:'lune', etoiles:1, fait:true}]
};
const EPICERIE = [{t:'Pommes'}, {t:'Pain tranché'}, {t:'Fromage en grains'}, {t:'Céréales', fait:true}, {t:'Bananes'}];
const COMMISSIONS = [
  {t:'Ramasser la prescription', ou:'Pharmacie'},
  {t:'Nourriture à poules', ou:'Animaux'},
  {t:'Papier d’emballage', ou:'Dollarama', fait:true},
  {t:'Retourner le colis', ou:'Autres'}
];
/* LES COMMISSIONS PAR CATÉGORIE.
   Chaque catégorie est une liste Google Tasks (« Commission - Pharmacie ») : {id, nom}.
   « Autres » est toujours affichée, à la fin. Sa liste Google se crée toute seule la première fois qu'on s'en sert. */
const AUTRES = 'Autres';
let magasins = [{nom:'Animaux'}, {nom:'Pharmacie'}, {nom:'Dollarama'}];
const memeNom = (a, b) => sansAccents(String(a || '').trim()) === sansAccents(String(b || '').trim());
const trouverMagasin = nom => magasins.find(m => memeNom(m.nom, nom));
function categories(){
  const autres = trouverMagasin(AUTRES);
  return [...magasins.filter(m => m !== autres).map(m => m.nom), autres ? autres.nom : AUTRES];
}
const categorieDe = x => categories().find(c => memeNom(c, x.ou)) || categories().at(-1);
// Météo fictive par thème (la vraie viendra d'Open-Meteo pour Montmagny).
// Avant que la vraie météo arrive, on n'affiche rien d'inventé.
const METEO = {t:'--', txt:'Chargement', icone:'nuage'};
const PREVISIONS = [];
// Ce que « l'assistant » comprend quand on parle (simulé).
const PHRASES = [
  // Une minuterie : elle apparaît en bas de l'écran et sonne à la fin.
  {dit:'Mets une minuterie de 10 minutes pour les pâtes', minuterie:{min:10, nom:'Pâtes'}, ok:'Minuterie de 10 minutes lancée.'},
  // Une simple question : Gemini répond, sans rien changer aux listes.
  {dit:'Combien de tasses dans un litre?', reponse:'Un litre, c\u2019est environ 4 tasses.'},
  {dit:'Ajoute du lait à l’épicerie', liste:EPICERIE, item:{t:'Lait'}, ok:'Lait ajouté à l’épicerie.'},
  {dit:'Rappelle-moi d’aller chez le nettoyeur', liste:COMMISSIONS, item:{t:'Chercher les vestons', ou:'Autres'}, ok:'Ajouté aux commissions.'},
  {dit:'Ajoute « pratiquer le piano » pour Hugo', liste:TACHES.hugo, item:{t:'Pratiquer le piano', ico:'musique', etoiles:2}, ok:'Ajouté aux tâches d’Hugo.', onglet:'hugo'},
  // Changer une tâche de personne : pas de bouton, on le demande à Gemini.
  {dit:'Cette semaine, c’est Hugo qui passe le balai', deplacer:{t:'Passer le balai', de:'con', vers:'hugo', etoiles:3}, ok:'« Passer le balai » est maintenant dans les tâches d’Hugo.', onglet:'hugo'}
];
/* Dans la vraie version, Gemini recevra une liste d'« outils » (function calling)
   qu'il peut appeler selon ce qu'on dit :
     ajouterTache(personne, texte, etoiles?)   ajouterEpicerie(texte)
     ajouterCommission(texte, lieu?)          deplacerTache(texte, dePersonne, versPersonne)
     demarrerMinuterie(minutes, nom?)         chronometre(), etc. : tout ce qu'on code!
   Pour une simple question (« combien de tasses dans un litre? »), Gemini répond
   directement, sans outil.
   C'est notre code qui fait ensuite l'appel à Google Tasks. */

/* Pour la vraie version : Open-Meteo donne un « weather_code » (codes WMO)
   et « is_day ». Cette fonction choisit l'icône à afficher. */
function iconeDepuisMeteo(code, estJour){
  if (code <= 1) return estJour ? 'soleil' : 'lune';
  if ([71,73,75,77,85,86].includes(code)) return 'neige';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return 'pluie';
  return 'nuage';
}

/* =====================================================================
   3. AFFICHAGE DE CHAQUE SECTION
   ===================================================================== */
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let ongletTaches = 'hugo', ongletAgenda = 'tous';

function horloge(){
  const d = new Date();
  $('heure').textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;
  const txt = d.toLocaleDateString('fr-CA', {weekday:'long', day:'numeric', month:'long'});
  $('date').textContent = txt.charAt(0).toUpperCase() + txt.slice(1);
}
function meteo(){
  $('nowIcon').innerHTML = icone(METEO.icone);
  $('nowT').textContent = METEO.t + '°';
  $('nowTxt').textContent = METEO.txt + ' · Montmagny';
}
function previsions(){
  const d = new Date();
  $('previsions').innerHTML = PREVISIONS.map((p,i) => {
    const j = new Date(d.getFullYear(), d.getMonth(), d.getDate()+i+1);
    return `<div>${j.toLocaleDateString('fr-CA',{weekday:'short'}).replace('.','')}${icone(p.i)}<b>${p.max}°</b>${p.min}°</div>`;
  }).join('');
}
function agenda(){
  const now = new Date(), min = now.getHours()*60 + now.getMinutes();
  const enMin = h => { const [a,b] = h.split(':'); return +a*60 + +b; };
  // Onglets : « Tous », puis un par personne (comme pour les tâches)
  const onglets = [['tous', {nom:'Tous', couleur:'var(--muted)'}], ...Object.entries(PERSONNES)];
  $('tabsAgenda').innerHTML = onglets.map(([id,p]) =>
    `<button role="tab" data-agenda="${id}" aria-selected="${id===ongletAgenda}" style="--c:${p.couleur}">${id==='tous'?'':'<i></i>'}${p.nom}</button>`).join('');
  const visibles = EVENEMENTS.filter(e => ongletAgenda === 'tous' || e.cal === ongletAgenda);
  const prochain = visibles.find(e => e.jour > 0 || enMin(e.fin) >= min);
  $('agenda').innerHTML = ['Aujourd’hui', 'Demain'].map((nom, j) => {
    const duJour = visibles.filter(e => e.jour === j);
    return `<div class="day">${nom}</div>` + (duJour.length ? '' : '<div class="ev" style="--c:var(--line)"><span></span><span class="su">Rien de prévu</span></div>') +
    duJour.map(e => {
      const passe = j === 0 && enMin(e.fin) < min, cal = CALENDRIERS[e.cal];
      const proch = e === prochain;          // l'événement qui s'en vient : bien visible
      return `<div class="ev ${passe?'past':''} ${proch?'proch':''}" style="--c:${cal.couleur}"><b>${e.h}</b><div>
        ${proch?'<span class="tag">Prochain</span>':''}<div class="ti">${esc(e.titre)}</div><div class="su">${cal.nom}${e.lieu?' · '+esc(e.lieu):''}</div></div></div>`;
    }).join('');
  }).join('');
}
// Une ligne cochable, réutilisée par les tâches, l'épicerie et les commissions.
let enEdition = null;   // la ligne qu'on est en train de modifier (crayon)
const optionsCategories = choisie => categories().map(c => `<option${c === choisie ? ' selected' : ''}>${esc(c)}</option>`).join('');
function ligne(x, i, liste, couleur){
  if (x === enEdition) return `<li><form class="edition-ligne" data-i="${i}" data-l="${liste}">
    <input name="t" value="${esc(x.t)}" aria-label="Texte">
    ${x.etoiles != null ? `<label class="nb-etoiles"><input name="etoiles" type="number" min="0" max="20" inputmode="numeric" value="${x.etoiles}" aria-label="Étoiles">${icone(MONNAIE.ico)}</label>` : ''}
    ${liste === 'commissions' ? `<select name="categorie" aria-label="Catégorie">${optionsCategories(categorieDe(x))}</select>` : ''}
    <button class="ok">Enregistrer</button><button type="button" class="annuler" data-annuler>Annuler</button>
    <button type="button" class="supprimer" data-supprimer aria-label="Supprimer">${icone('poubelle')}</button></form></li>`;
  return `<li><button class="item ${x.fait?'done':''}" data-i="${i}" data-l="${liste}">
    <span class="cb">${icone('coche')}</span>
    ${liste === 'taches' ? `<span class="tuile" style="--c:${couleur}">${icone(iconePour(x))}</span>` : ''}
    <span><span class="lbl">${esc(x.t)}</span></span>
    ${x.etoiles ? `<span class="gain">+${x.etoiles}${icone(MONNAIE.ico)}</span>` : ''}
    <span class="crayon-item" data-modifier title="Modifier">${icone('crayon')}</span>
    <span class="poignee-item" data-poignee title="Glisser pour déplacer">${icone('poignee')}</span></button></li>`;
}
// Le crayon : modifier le texte (et les étoiles d'Hugo), ou supprimer.
document.addEventListener('click', e => {
  if (e.target.closest('[data-modifier]')){
    const it = e.target.closest('.item');
    enEdition = LISTES[it.dataset.l]()[it.dataset.i]; tout();
    const champ = document.querySelector('.edition-ligne input'); if (champ){ champ.focus(); champ.select(); }
    return;
  }
  if (e.target.closest('[data-annuler]')){ enEdition = null; tout(); return; }
  const sup = e.target.closest('[data-supprimer]');
  if (sup){
    const f = sup.closest('form'), l = LISTES[f.dataset.l](), x = l[f.dataset.i];
    if (!sup.classList.contains('conf')){ sup.classList.add('conf'); sup.textContent = 'Supprimer?'; return; }   // 2 touchers
    l.splice(l.indexOf(x), 1); enEdition = null;
    signaler('retrait', f.dataset.l, x); tout();
  }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('.edition-ligne');
  if (!f) return;
  e.preventDefault();
  const x = LISTES[f.dataset.l]()[f.dataset.i], t = f.elements.t.value.trim();
  if (!t) return;
  x.t = t;
  if (f.elements.etoiles){
    const n = Math.max(0, parseInt(f.elements.etoiles.value, 10) || 0);
    x.etoiles = n;
  }
  if (f.elements.categorie) changerCategorie(x, f.elements.categorie.value);
  enEdition = null;
  signaler('modif', f.dataset.l, x);   // prévient Google (voir js/google.js)
  tout();
});
function taches(){
  $('tabsTaches').innerHTML = Object.entries(PERSONNES).map(([id,p]) =>
    `<button role="tab" data-id="${id}" aria-selected="${id===ongletTaches}" style="--c:${p.couleur}"><i></i>${p.nom}<span>${TACHES[id].filter(x => !x.fait).length}</span></button>`).join('');
  // La banque d'Hugo, visible dans son onglet
  $('total').innerHTML = ongletTaches === 'hugo' ? `${icone(MONNAIE.ico)}${banque} ${MONNAIE.nom}` : '';
  $('listeTaches').className = ongletTaches === 'hugo' ? 'gros' : '';   // plus gros pour Hugo
  document.querySelector('form[data-form="taches"]').classList.toggle('pour-hugo', ongletTaches === 'hugo');
  const couleur = PERSONNES[ongletTaches].couleur, avecIndex = TACHES[ongletTaches].map((x, i) => [x, i]);
  // Les tâches à faire en haut ; les tâches faites vont dans l'ARCHIVE, avec leur date.
  $('listeTaches').innerHTML = avecIndex.filter(([x]) => !x.fait).map(([x, i]) => ligne(x, i, 'taches', couleur)).join('');
  const faites = avecIndex.filter(([x]) => x.fait).sort(([a], [b]) => (b.faitLe || '').localeCompare(a.faitLe || ''));
  $('archive').innerHTML = !faites.length ? '' :
    `<button class="archive-titre" data-archive-ouvrir aria-expanded="${archiveOuverte}">${icone('coche')} Archive · ${faites.length} tâche${faites.length > 1 ? 's' : ''} faite${faites.length > 1 ? 's' : ''}</button>
     ${archiveOuverte ? `<ul class="liste-archive">${faites.map(([x, i]) =>
        ligne(x, i, 'taches', couleur).replace('</button></li>', `<span class="date-faite">${dateCourte(x.faitLe)}</span></button></li>`)).join('')}</ul>
       <button class="vider ${viderArchive ? 'confirmer' : ''}" data-vider-archive>${viderArchive ? 'Confirmer?' : 'Vider l’archive'}</button>` : ''}`;
}
let archiveOuverte = false, viderArchive = false;
// Dans l'archive : « auj. 14 h 05 » pour aujourd'hui (pour retrouver ce qu'on vient de cocher), sinon « 7 déc. »
const dateCourte = iso => {
  if (!iso) return '';
  const d = new Date(iso);
  if (d.toDateString() === new Date().toDateString()) return 'auj. ' + d.toLocaleTimeString('fr-CA', {hour: '2-digit', minute: '2-digit'});
  return d.toLocaleDateString('fr-CA', {day: 'numeric', month: 'short'});
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-archive-ouvrir]')){ archiveOuverte = !archiveOuverte; viderArchive = false; taches(); return; }
  if (!e.target.closest('[data-vider-archive]')) return;
  if (!viderArchive){ viderArchive = true; taches(); setTimeout(() => { if (viderArchive){ viderArchive = false; taches(); } }, 4000); return; }
  viderArchive = false;
  const l = TACHES[ongletTaches], faites = l.filter(x => x.fait);
  // Hugo : les étoiles de ces tâches restent à lui. On les met de côté dans le coffre avant d'effacer.
  if (ongletTaches === 'hugo'){
    const n = faites.filter(compteDansBanque).reduce((s, x) => s + x.etoiles, 0);
    if (n){ BANQUE_INFO.acquis += n; signaler('banque', 'acquis', n); }
  }
  faites.forEach(x => { l.splice(l.indexOf(x), 1); signaler('retrait', 'taches', x); });
  tout();
});
// Les prix : la banque d'Hugo en gros, puis chaque prix avec son coût.
let aConfirmer = null;   // on touche « Échanger » une fois, puis « Confirmer »
const montants = {};   // le montant en $ écrit à côté de chaque prix (avant d'échanger)
function prix(){
  const dette = banque < 0;
  $('banque').innerHTML = `<div class="solde">${icone(MONNAIE.ico)}<b>${banque}</b><span>${MONNAIE.nom} dans la banque d'Hugo</span></div>
    ${dette ? `<div class="bar"><i style="width:${Math.max(4, 100 - (-banque) / 35 * 100)}%"></i></div>
    <p class="note">Hugo rembourse sa dette : encore ${-banque} ${MONNAIE.nom} avant de revenir à 0.</p>`
            : `<p class="note">${ETOILES_PAR_DOLLAR} ${MONNAIE.nom} = 1 $</p>`}`;
  $('listePrix').innerHTML = PRIX.map((p, i) => {
    const fixe = coutDe(p), dollars = p.dollars || montants[i] || '', cout = Math.round((+dollars || 0) * ETOILES_PAR_DOLLAR);
    const ok = cout > 0 && banque >= cout, conf = aConfirmer === i;
    return `<li class="prix ${ok?'':'loin'}"><span class="tuile" style="--c:var(--s-prix)">${icone(p.ico || 'cadeau')}</span>
      <span class="lbl">${esc(p.t)}</span>
      ${fixe ? `<span class="gain">${fixe}${icone(MONNAIE.ico)}</span>`
             : `<label class="montant"><input type="number" min="1" step="0.01" inputmode="decimal" data-montant="${i}" value="${montants[i] || ''}" placeholder="0" aria-label="Montant en dollars">$</label>
                <span class="gain">${cout || '–'}${icone(MONNAIE.ico)}</span>`}
      <button class="echanger ${conf?'conf':''}" data-prix="${i}" ${ok?'':'disabled'}>${conf ? 'Confirmer' : 'Échanger'}</button></li>`;
  }).join('');
  $('historique').innerHTML = ECHANGES.length ? '<div class="day">Déjà échangé</div>' +
    ECHANGES.slice(-5).reverse().map(x => `<div class="hist">${esc(x.t)} <span>${x.cout ? x.cout + ' ' + MONNAIE.nom + ' · ' : ''}${x.date}</span></div>`).join('') : '';
}
// Écrire un montant : le coût en étoiles se calcule tout de suite (sans redessiner le champ).
document.addEventListener('input', e => {
  const c = e.target.closest('[data-montant]');
  if (!c) return;
  const i = +c.dataset.montant; montants[i] = c.value;
  const li = c.closest('li'), cout = Math.round((+c.value || 0) * ETOILES_PAR_DOLLAR), ok = cout > 0 && banque >= cout;
  li.querySelector('.gain').innerHTML = (cout || '–') + icone(MONNAIE.ico);
  li.classList.toggle('loin', !ok); li.querySelector('.echanger').disabled = !ok;
});
// L'épicerie, regroupée par rayon, dans l'ordre du magasin.
function epicerie(){
  $('listeEpicerie').innerHTML = ORDRE_RAYONS.map(r => {
    const duRayon = EPICERIE.map((x, i) => [x, i]).filter(([x]) => rayonDe(x) === r);
    // Tous les rayons sont toujours affichés, même vides (on peut y glisser un aliment).
    const achetes = duRayon.filter(([x]) => x.fait).length;
    return `<li class="day${duRayon.length ? '' : ' vide'}" data-rayon="${r}"><span>${r}</span>`
         + (achetes ? boutonVider('epicerie', r, `Retirer ${achetes}`) : '') + `</li>`
         + duRayon.map(([x, i]) => ligne(x, i, 'epicerie')).join('');
  }).join('');
  // En bas : retirer tout ce qui est barré, d'un coup.
  const total = EPICERIE.filter(x => x.fait).length;
  if (total) $('listeEpicerie').insertAdjacentHTML('beforeend',
    `<li class="vider-tout">${boutonVider('epicerie', '*', total > 1 ? `Retirer les ${total} aliments barrés` : `Retirer l’aliment barré`)}</li>`);
}
/* Retirer ce qui est barré (épicerie et commissions) : 1er toucher = « Confirmer? », 2e toucher = on l'enlève (aussi dans Google).
   Un « groupe » = un rayon d'épicerie ou une catégorie de commissions ; « * » = tous. */
const groupeDe = (liste, x) => liste === 'epicerie' ? rayonDe(x) : categorieDe(x);
let viderConfirme = null;   // ex. « commissions:Pharmacie »
const boutonVider = (liste, groupe, texte) => {
  const confirme = viderConfirme === liste + ':' + groupe;
  return `<button class="vider${confirme ? ' confirmer' : ''}" data-vider="${esc(groupe)}" data-vider-liste="${liste}">${confirme ? 'Confirmer?' : texte}</button>`;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-vider]');
  if (!b) return;
  const liste = b.dataset.viderListe, groupe = b.dataset.vider, cle = liste + ':' + groupe;
  const redessiner = liste === 'epicerie' ? epicerie : commissions;
  if (viderConfirme !== cle){
    viderConfirme = cle; redessiner();
    setTimeout(() => { if (viderConfirme === cle){ viderConfirme = null; redessiner(); } }, 4000);
    return;
  }
  viderConfirme = null;
  const source = LISTES[liste]();
  const partis = source.filter(x => x.fait && (groupe === '*' || groupeDe(liste, x) === groupe));
  partis.forEach(x => { source.splice(source.indexOf(x), 1); signaler('retrait', liste, x); });
  tout();
});
// Les commissions, une liste par catégorie. Le « + » d'une catégorie prépare l'ajout au bon endroit.
function commissions(){
  $('listeCommissions').innerHTML = categories().map(c => {
    const dedans = COMMISSIONS.map((x, i) => [x, i]).filter(([x]) => categorieDe(x) === c);
    const faites = dedans.filter(([x]) => x.fait).length;
    return `<li class="day${dedans.length ? '' : ' vide'}" data-rayon="${esc(c)}"><span>${esc(c)}</span>`
         + (faites ? boutonVider('commissions', c, `Retirer ${faites}`) : '')
         + `<button class="plus-categorie" data-ajouter-dans="${esc(c)}" aria-label="Ajouter dans ${esc(c)}">${icone('plus')}</button></li>`
         + dedans.map(([x, i]) => ligne(x, i, 'commissions')).join('');
  }).join('');
  const total = COMMISSIONS.filter(x => x.fait).length;
  if (total) $('listeCommissions').insertAdjacentHTML('beforeend',
    `<li class="vider-tout">${boutonVider('commissions', '*', total > 1 ? `Retirer les ${total} commissions faites` : 'Retirer la commission faite')}</li>`);
  // Le menu du formulaire : on le refait seulement si les catégories ont changé (sinon il se fermerait tout seul).
  const choix = $('magasin'), garde = choix.value || AUTRES, options = optionsCategories(categories().find(c => memeNom(c, garde)) || AUTRES);
  if (choix.dataset.pour !== categories().join('|')){ choix.innerHTML = options; choix.dataset.pour = categories().join('|'); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ajouter-dans]');
  if (!b) return;
  $('magasin').value = b.dataset.ajouterDans;
  document.querySelector('form[data-form="commissions"] input').focus();
});
// « Nouvelle catégorie » : le bouton ouvre un petit formulaire.
$('btnCategorie').addEventListener('click', () => montrerCategorie($('ajoutCategorie').hidden));
function montrerCategorie(ouvert){
  $('ajoutCategorie').hidden = !ouvert; $('btnCategorie').setAttribute('aria-expanded', ouvert);
  if (ouvert) $('nomCategorie').focus();
}
$('ajoutCategorie').addEventListener('submit', e => {
  e.preventDefault();
  const nom = $('nomCategorie').value.trim();
  if (!nom) return;
  if (!categories().some(c => memeNom(c, nom))){
    const m = {nom};
    magasins.push(m); signaler('categorie', 'commissions', m);   // crée la liste dans Google
  }
  commissions();
  $('magasin').value = categories().find(c => memeNom(c, nom));   // prêt à y ajouter une commission
  $('nomCategorie').value = ''; montrerCategorie(false);
});
function tout(){ banque = calculerBanque(); agenda(); taches(); epicerie(); commissions(); prix(); barre(); }

/* =====================================================================
   4. INTERACTIONS (toucher l'écran)
   ===================================================================== */
/* Quand on coche ou ajoute quelque chose, on « signale » le changement.
   D'autres fichiers (comme js/google.js) peuvent écouter et l'envoyer à Google. */
const ECOUTEURS = [];
function signaler(quoi, liste, x){ ECOUTEURS.forEach(f => f(quoi, liste, x)); }
const LISTES = {taches: () => TACHES[ongletTaches], epicerie: () => EPICERIE, commissions: () => COMMISSIONS};
document.addEventListener('click', e => {
  const ta = e.target.closest('[data-agenda]');
  if (ta){ ongletAgenda = ta.dataset.agenda; agenda(); return; }
  const tab = e.target.closest('#tabsTaches button');
  if (tab){ ongletTaches = tab.dataset.id; taches(); return; }
  const it = e.target.closest('.item');
  if (it && (vientDeGlisser || e.target.closest('[data-poignee], [data-modifier]'))) return;   // on glissait : pas un « coche »
  if (it){
    const x = LISTES[it.dataset.l]()[it.dataset.i]; x.fait = !x.fait;
    x.faitLe = x.fait ? new Date().toISOString() : null;   // la date, pour l'archive
    signaler('coche', it.dataset.l, x);   // prévient Google (voir js/google.js)
    // Une tâche d'Hugo donne ses étoiles (le solde se recalcule dans tout()).
    if (x.etoiles && x.fait) bulleDePieces(it, x.etoiles);
    tout();
  }
});
/* Glisser une ligne (avec la poignée ⋮⋮) pour changer l'ordre.
   Dans l'épicerie, la glisser sous un autre rayon la change de rayon ;
   dans les commissions, sous une autre catégorie, elle change de catégorie. */
let vientDeGlisser = false;
document.addEventListener('pointerdown', e => {
  const poignee = e.target.closest('[data-poignee]');
  if (!poignee) return;
  e.preventDefault();
  glisserLigne(e, poignee.closest('li'));
});
function glisserLigne(e, li){
  const ul = li.parentElement, r = li.getBoundingClientRect(), dy = e.clientY - r.top;
  const place = document.createElement('li');            // l'endroit où la ligne va atterrir
  place.className = 'place-ligne'; place.style.height = r.height + 'px';
  li.before(place);
  li.classList.add('vole'); Object.assign(li.style, {width: r.width + 'px', left: r.left + 'px', top: r.top + 'px'});
  const bouger = ev => {
    li.style.top = (ev.clientY - dy) + 'px';
    const autres = [...ul.children].filter(c => c !== li && c !== place);
    const avant = autres.find(c => { const b = c.getBoundingClientRect(); return ev.clientY < b.top + b.height / 2; });
    avant ? avant.before(place) : ul.append(place);
  };
  const lacher = () => {
    removeEventListener('pointermove', bouger); removeEventListener('pointerup', lacher);
    place.replaceWith(li); li.classList.remove('vole'); li.removeAttribute('style');
    vientDeGlisser = true; setTimeout(() => vientDeGlisser = false, 50);
    finirDeplacement(ul, li);
  };
  addEventListener('pointermove', bouger); addEventListener('pointerup', lacher);
}
function changerCategorie(x, categorie){
  if (categorie === categorieDe(x)) return;
  x.ou = categorie; x.categorieChange = true;   // js/google.js la changera de liste
}
// On relit l'ordre à l'écran et on l'applique à la liste.
function finirDeplacement(ul, li){
  const bouton = li.querySelector('.item'), liste = bouton.dataset.l, source = LISTES[liste]();
  const deplace = source[bouton.dataset.i];
  let rayon = null; const nouvelOrdre = [];
  for (const el of ul.children){
    if (el.classList.contains('day')){ rayon = el.dataset.rayon; continue; }
    const b = el.querySelector('.item');
    if (!b) continue;
    const x = source[b.dataset.i];
    if (x === deplace && liste === 'epicerie'){
      const nouveau = rayon || (ul.querySelector('.day') || {}).dataset.rayon;
      if (nouveau && nouveau !== rayonDe(x)){ x.rayon = nouveau; x.rayonChange = true; }
    }
    if (x === deplace && liste === 'commissions') changerCategorie(x, rayon || categories()[0]);
    nouvelOrdre.push(x);
  }
  for (const x of source) if (!nouvelOrdre.includes(x)) nouvelOrdre.push(x);   // les tâches archivées restent
  const affiche = liste === 'epicerie' ? ORDRE_RAYONS.flatMap(r => source.filter(x => rayonDe(x) === r))
                : liste === 'commissions' ? categories().flatMap(c => source.filter(x => categorieDe(x) === c))
                : liste === 'taches' ? [...source.filter(x => !x.fait), ...source.filter(x => x.fait)] : source;
  const pareil = nouvelOrdre.every((x, i) => x === affiche[i]) && !deplace.rayonChange && !deplace.categorieChange;
  if (pareil) return tout();                  // rien n'a bougé : on ne dérange pas Google
  source.length = 0; source.push(...nouvelOrdre);
  signaler('deplacement', liste, deplace);   // prévient Google (voir js/google.js)
  tout();
}

// Échanger un prix : 1er toucher = « Confirmer », 2e toucher = on retire les étoiles.
document.addEventListener('click', e => {
  const b = e.target.closest('[data-prix]');
  if (!b) return;
  const i = +b.dataset.prix, p = PRIX[i];
  const dollars = p.dollars || +montants[i] || 0, cout = Math.round(dollars * ETOILES_PAR_DOLLAR);
  if (aConfirmer !== i){ aConfirmer = i; prix(); return; }
  aConfirmer = null;
  if (cout > 0 && banque >= cout){
    delete montants[i];   // le solde se recalcule avec l'historique
    const t = p.dollars ? p.t : `${p.t} (${dollars} $)`;
    ECHANGES.push({t, cout, date:new Date().toLocaleDateString('fr-CA', {day:'numeric', month:'long'})});
    signaler('banque', 'echange', {t, cout});   // gardé dans le coffre (js/google.js)
  }
  tout();
});
// Petit « +2 » qui monte quand Hugo gagne des étoiles.
function bulleDePieces(el, n){
  const r = el.getBoundingClientRect(), pop = document.createElement('div');
  pop.className = 'pop'; pop.textContent = '+' + n;
  pop.style.left = (r.right - 50) + 'px'; pop.style.top = r.top + 'px';
  document.body.append(pop); setTimeout(() => pop.remove(), 1000);
}
// Déplace une tâche de la liste d'une personne à celle d'une autre.
function deplacerTache({t, de, vers}){
  const i = TACHES[de].findIndex(x => x.t === t && !x.fait);
  if (i < 0) return;
  const [tache] = TACHES[de].splice(i, 1);
  if (vers === 'hugo' && arguments[0].etoiles) tache.etoiles = arguments[0].etoiles;   // pour Hugo, elle rapporte des étoiles
  TACHES[vers].push(tache);
}
$('ajoutPrix').addEventListener('submit', e => {
  e.preventDefault();
  const nom = $('prixNom').value.trim(), dollars = parseFloat($('prixCout').value);
  if (!nom) return;
  PRIX.push(dollars > 0 ? {t:nom, dollars, ico:'cadeau'} : {t:nom, ico:'cadeau'});
  signaler('banque', 'prix', PRIX.slice());
  $('prixNom').value = ''; $('prixCout').value = ''; tout();
});
document.querySelectorAll('form.add[data-form]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const champ = f.querySelector('input'), t = champ.value.trim();
  if (!t) return;
  const x = {t};
  // Une tâche d'Hugo : le nombre d'étoiles choisi dans le petit champ (1 par défaut).
  if (f.dataset.form === 'taches' && ongletTaches === 'hugo') x.etoiles = Math.max(0, parseInt(f.querySelector('[name=etoiles]').value, 10) || 1);
  if (f.dataset.form === 'commissions') x.ou = $('magasin').value;
  LISTES[f.dataset.form]().push(x); champ.value = '';
  if (f.elements.etoiles) f.elements.etoiles.value = 1;
  signaler('ajout', f.dataset.form, x);   // prévient Google (voir js/google.js)
  tout();
}));

/* Cellulaire : la barre du bas choisit la section affichée. */
const SECTIONS = [
  {id:'agenda', nom:'Agenda', ico:'agenda', compte: () => EVENEMENTS.filter(e => e.jour === 0).length},
  {id:'taches', nom:'Tâches', ico:'coche', compte: () => TACHES[ongletTaches].filter(x => !x.fait).length},
  {id:'epicerie', nom:'Épicerie', ico:'panier', compte: () => EPICERIE.filter(x => !x.fait).length},
  {id:'commissions', nom:'Commissions', ico:'auto', compte: () => COMMISSIONS.filter(x => !x.fait).length},
  {id:'prix', nom:'Prix', ico:'cadeau', compte: () => banque},
  {id:'recettes', nom:'Recettes', ico:'assiette', compte: () => typeof RECETTES === 'undefined' ? 0 : RECETTES.filter(r => r.planifiee).length}
];
/* Sur le cell, la barre a 5 places : les sections moins visitées vont dans « Plus ». */
const DANS_PLUS = ['recettes', 'prix'];
let vue = 'agenda', plusOuvert = false;
function barre(){
  const icones = SECTIONS.filter(x => !DANS_PLUS.includes(x.id)).map(x => `<button data-vue="${x.id}" style="--s:var(--s-${x.id})" aria-current="${x.id===vue}">
    ${icone(x.ico)}${x.nom}<b>${x.compte()}</b></button>`).join('');
  const dansPlus = SECTIONS.filter(x => DANS_PLUS.includes(x.id));
  $('barre').innerHTML = icones + `<button data-plus style="--s:var(--s-${DANS_PLUS.includes(vue) ? vue : 'prix'})" aria-current="${DANS_PLUS.includes(vue)}" aria-expanded="${plusOuvert}">
    ${icone('plus')}Plus</button>` + (plusOuvert ? `<div class="menu-plus">${dansPlus.map(x =>
      `<button data-vue="${x.id}" style="--s:var(--s-${x.id})">${icone(x.ico)}${x.nom}<b>${x.compte()}</b></button>`).join('')}</div>` : '');
  document.querySelectorAll('[data-carte]').forEach(c => c.classList.toggle('vue', c.dataset.carte === vue));
  // Le nombre affiché sur les tuiles (ex. « 5 articles »)
  const mots = {agenda:'aujourd\u2019hui', taches:'à faire', epicerie:'articles', commissions:'à faire', prix: MONNAIE.nom + ' pour Hugo', recettes:'cette semaine'};
  SECTIONS.forEach(x => document.querySelectorAll(`[data-nb="${x.id}"]`).forEach(el => el.textContent = `${x.compte()} ${mots[x.id]}`));
}
$('barre').addEventListener('click', e => {
  if (e.target.closest('[data-plus]')){ plusOuvert = !plusOuvert; barre(); return; }
  const b = e.target.closest('[data-vue]'); if (b){ vue = b.dataset.vue; plusOuvert = false; barre(); scrollTo(0, 0); }
});


/* Plein écran : toucher le titre d'une section l'agrandit ; « Retour » la remet à sa place. */
let pleinEcran = null;
function ouvrir(carte){ if (document.body.classList.contains('edition')) return; fermer(); carte.classList.add('plein'); pleinEcran = carte; }
function fermer(){ if (pleinEcran) pleinEcran.classList.remove('plein'); pleinEcran = null; }
document.querySelectorAll('[data-carte] > h2').forEach(h2 => {
  h2.setAttribute('role', 'button'); h2.tabIndex = 0;
  h2.insertAdjacentHTML('beforeend', `<span class="nb" data-nb="${h2.parentElement.dataset.carte}"></span>`);
  h2.insertAdjacentHTML('beforeend', `<button class="retour" aria-label="Retour">${icone('retour')}Retour</button>`);
  h2.addEventListener('click', e => {
    e.stopPropagation();
    if (e.target.closest('.retour')) fermer(); else ouvrir(h2.parentElement);
  });
  h2.addEventListener('keydown', e => { if (e.key === 'Enter') ouvrir(h2.parentElement); });
});
document.querySelector('main').addEventListener('click', e => {
  const carte = e.target.closest('.tuiles > .card:not(.plein)');
  if (carte && !e.target.closest('.poignee') && innerWidth > 700) ouvrir(carte);
});
addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });

/* Déplacer les sections : on active le mode, puis on glisse une carte
   avec le doigt vers une autre place ou une autre colonne.
   L'ordre est gardé dans la tablette (localStorage). */
const CLE = 'cc-disposition-2';
function sauverDisposition(){
  const cols = [...document.querySelectorAll('main .col')].map(c => [...c.querySelectorAll('[data-carte]')].map(x => x.dataset.carte));
  try { localStorage.setItem(CLE, JSON.stringify(cols)); } catch (e) {}
}
function chargerDisposition(){
  let cols; try { cols = JSON.parse(localStorage.getItem(CLE)); } catch (e) {}
  if (!Array.isArray(cols)) return;
  const colonnes = document.querySelectorAll('main .col');
  cols.forEach((ids, i) => ids.forEach(id => { const c = document.querySelector(`[data-carte="${id}"]`); if (c && colonnes[i]) colonnes[i].append(c); }));
}
document.querySelectorAll('[data-carte]').forEach(carte => {
  const p = document.createElement('div');
  p.className = 'poignee'; p.innerHTML = `<div>${icone('deplacer')}Glisser</div>`;
  carte.append(p);
  p.addEventListener('pointerdown', e => glisser(e, carte));
});
$('disposition').addEventListener('click', e => {
  const actif = document.body.classList.toggle('edition');
  e.currentTarget.setAttribute('aria-pressed', actif);
  e.currentTarget.lastChild.textContent = actif ? 'Terminé' : 'Déplacer les sections';
});
function glisser(e, carte){
  e.preventDefault();
  const r = carte.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
  const place = document.createElement('div');            // l'endroit où la carte va atterrir
  place.className = 'place'; place.style.height = r.height + 'px'; place.style.minWidth = '120px';
  carte.before(place);
  carte.classList.add('vole'); Object.assign(carte.style, {width: r.width + 'px', height: r.height + 'px'});
  const bouger = ev => {
    carte.style.left = (ev.clientX - dx) + 'px'; carte.style.top = (ev.clientY - dy) + 'px';
    // Quelle colonne est sous le doigt ? Puis, avant quelle carte ?
    const col = [...document.querySelectorAll('main .col')].find(c => { const b = c.getBoundingClientRect();
      return ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom; });
    if (!col) return;
    // Une colonne peut être verticale (paysage) ou horizontale (le bas de l'écran en portrait).
    const enLigne = getComputedStyle(col).flexDirection === 'row';
    const avant = [...col.querySelectorAll('[data-carte]:not(.vole)')].find(c => { const b = c.getBoundingClientRect();
      return enLigne ? ev.clientX < b.left + b.width / 2 : ev.clientY < b.top + b.height / 2; });
    avant ? avant.before(place) : col.append(place);
  };
  const lacher = () => {
    removeEventListener('pointermove', bouger); removeEventListener('pointerup', lacher);
    place.replaceWith(carte); carte.classList.remove('vole'); carte.removeAttribute('style');
    sauverDisposition();
  };
  bouger(e);
  addEventListener('pointermove', bouger); addEventListener('pointerup', lacher);
}
chargerDisposition();

/* Minuteries : on peut en avoir plusieurs en même temps (pâtes, devoirs…). */
const MINUTERIES = [];
function demarrerMinuterie(minutes, nom){
  MINUTERIES.push({nom, fin: Date.now() + minutes * 60000});
  minuteries_();
}
function minuteries_(){
  const maintenant = Date.now();
  $('minuteries').innerHTML = MINUTERIES.map((m, i) => {
    const reste = Math.max(0, Math.round((m.fin - maintenant) / 1000));
    const txt = reste ? `${Math.floor(reste / 60)}:${String(reste % 60).padStart(2, '0')}` : 'Terminé!';
    return `<div class="timer ${reste ? '' : 'fini'}">${icone('minuterie')}<div><b>${txt}</b><small>${esc(m.nom || 'Minuterie')}</small></div>
      <button data-arret="${i}" aria-label="Arrêter la minuterie">${icone('x')}</button></div>`;
  }).join('');
}
setInterval(minuteries_, 1000);   
$('minuteries').addEventListener('click', e => { const b = e.target.closest('[data-arret]'); if (b){ MINUTERIES.splice(b.dataset.arret, 1); minuteries_(); } });

/* Bouton « Rafraîchir » (tablette) : recharge toute la page, donc aussi la dernière version de l'appli.
   Avant de partir, on laisse les changements en route se rendre à Google (10 secondes au maximum),
   et on note les minuteries pour les repartir au même point après. */
const CLE_MINUTERIES = 'cc-minuteries';
$('rafraichir').addEventListener('click', async e => {
  const bouton = e.currentTarget;
  bouton.disabled = true; bouton.classList.add('tourne');
  const limite = Date.now() + 10000;
  while (enCours && Date.now() < limite) await new Promise(ok => setTimeout(ok, 100));   // enCours : voir js/google.js
  try { sessionStorage.setItem(CLE_MINUTERIES, JSON.stringify(MINUTERIES)); } catch (err) {}
  location.reload();
});
try {
  MINUTERIES.push(...JSON.parse(sessionStorage.getItem(CLE_MINUTERIES) || '[]'));
  sessionStorage.removeItem(CLE_MINUTERIES);
  minuteries_();
} catch (e) {}

/* Micro : on appuie une fois et on parle. L'assistant détecte tout seul la fin
   de la phrase (un petit silence). On peut aussi réappuyer pour arrêter.
   Ici c'est simulé. Dans la vraie version : l'API Web Speech de Chrome
   (ou Gemini Live) fait cette détection de silence pour nous. */
const SILENCE_MS = 1500;          // durée du silence qui veut dire « j'ai fini »
let etat = 'repos', n = 0, phrase = null, mots = 0, minuteries = [];
const annuler = () => { minuteries.forEach(clearTimeout); minuteries = []; };
const plusTard = (f, ms) => minuteries.push(setTimeout(f, ms));
const afficher = (texte, note) => $('bulle').innerHTML = (texte ? `« ${esc(texte)} »` : 'J’écoute…') + `<small>${note}</small>`;
function commencer(){
  annuler(); etat = 'ecoute'; mots = 0;
  phrase = PHRASES[n++ % PHRASES.length];
  $('micro').classList.add('on'); $('micro').setAttribute('aria-pressed', 'true');
  $('bulle').classList.add('show');
  afficher('', 'Parle, puis arrête : je devine quand tu as fini.');
  const liste = phrase.dit.split(' ');
  liste.forEach((_, i) => plusTard(() => { mots = i + 1; afficher(liste.slice(0, mots).join(' ') + '…', 'Réappuie pour arrêter.'); }, 700 + i * 350));
  plusTard(() => afficher(phrase.dit, 'Silence détecté…'), 700 + liste.length * 350);
  plusTard(terminer, 700 + liste.length * 350 + SILENCE_MS);
}
function terminer(){
  annuler(); etat = 'repos';
  $('micro').classList.remove('on'); $('micro').setAttribute('aria-pressed', 'false');
  if (mots === 0) $('bulle').innerHTML = 'Je n’ai rien entendu. Réessaie!';
  else {
    if (phrase.deplacer) deplacerTache(phrase.deplacer);
    else if (phrase.minuterie) demarrerMinuterie(phrase.minuterie.min, phrase.minuterie.nom);
    else if (phrase.liste) phrase.liste.push({...phrase.item});
    if (phrase.onglet) ongletTaches = phrase.onglet;
    tout();
    $('bulle').innerHTML = `« ${esc(phrase.dit)} »<small>${esc(phrase.ok || '')}</small>` +
      (phrase.reponse ? `<div style="margin-top:8px;font-weight:600">${esc(phrase.reponse)}</div>` : '');
  }
  plusTard(() => $('bulle').classList.remove('show'), 4500);
}
$('micro').addEventListener('click', () => etat === 'ecoute' ? terminer() : commencer());

/* Traduit le numéro d'Open-Meteo en mots. */
function texteDepuisMeteo(code){
  if (code === 0) return 'Ciel dégagé';
  if (code <= 2) return 'Partiellement nuageux';
  if (code === 3) return 'Nuageux';
  if (code === 45 || code === 48) return 'Brouillard';
  if (code >= 51 && code <= 57) return 'Bruine';
  if (code === 66 || code === 67) return 'Pluie verglaçante';
  if (code >= 61 && code <= 65) return 'Pluie';
  if (code === 71) return 'Neige légère';
  if (code === 73) return 'Neige';
  if (code === 75) return 'Forte neige';
  if (code === 77) return 'Grésil';
  if (code >= 80 && code <= 82) return 'Averses';
  if (code === 85 || code === 86) return 'Averses de neige';
  return 'Orages';
}   
   
/* Vraie météo : on demande à Open-Meteo la météo de Montmagny. */
async function chargerMeteo(){
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=46.98&longitude=-70.55&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=6&timezone=America/Toronto';
  const reponse = await fetch(url);        // on pose la question à Internet
  const donnees = await reponse.json();    // on lit la réponse (le JSON)
  METEO.t = Math.round(donnees.current.temperature_2m);
  METEO.icone = iconeDepuisMeteo(donnees.current.weather_code, donnees.current.is_day === 1);
  METEO.txt = texteDepuisMeteo(donnees.current.weather_code); 
    // Prévisions : la case 0 de chaque liste, c'est aujourd'hui, alors on commence à 1
  const jours = donnees.daily;
  PREVISIONS.length = 0;                 // on vide la liste fictive
  for (let i = 1; i <= 5; i++){          // on répète pour i = 1, 2, 3, 4, 5
    PREVISIONS.push({                    // on ajoute une journée à la liste
      i: iconeDepuisMeteo(jours.weather_code[i], true),
      max: Math.round(jours.temperature_2m_max[i]),
      min: Math.round(jours.temperature_2m_min[i])
    });
  }
  previsions();                          // on redessine les 5 jours   
  meteo();                                 // on redessine le haut de l'écran
}
/* =====================================================================
   5. DÉMARRAGE
   ===================================================================== */
document.querySelectorAll('[data-ico]').forEach(el => el.outerHTML = icone(el.dataset.ico));
meteo(); previsions(); horloge(); tout(); chargerMeteo();
setInterval(horloge, 30000);
setInterval(chargerMeteo, 900000);

// Cellulaire : toucher la météo montre ou cache les prévisions des 5 prochains jours (pour garder l'en-tête mince)
document.querySelector('.meteo').addEventListener('click', () => document.querySelector('header').classList.toggle('fc-ouvert'));
