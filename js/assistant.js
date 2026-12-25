/* =====================================================================
   L'ASSISTANT VOCAL (Gemini)

   1. On touche le micro : Chrome écoute et transforme la voix en texte.
      Il détecte tout seul la fin de la phrase (un petit silence).
   2. On envoie le texte à Gemini (par le relais), avec la liste des OUTILS
      qu'il a le droit d'utiliser.
   3. Gemini répond : soit des mots (une question simple), soit « utilise tel
      outil avec telles infos ». Le command center fait alors l'action.

   Sans connexion Google, le micro garde la démonstration de js/app.js.
   ===================================================================== */
const Ecoute = window.SpeechRecognition || window.webkitSpeechRecognition;
const NOMS_GEMINI = {mik: 'mik', caro: 'con', hugo: 'hugo'};   // Gemini dit « caro », l'appli dit « con »
let ecoute = null;
const dePersonne = p => /^[aeiouh]/i.test(PERSONNES[p].nom) ? `d’${PERSONNES[p].nom}` : `de ${PERSONNES[p].nom}`;   // « d’Hugo », « de Mik »

/* ---------- Les OUTILS que Gemini peut utiliser ----------
   Pour en ajouter un : le décrire ici, puis écrire ce qu'il fait dans FAIRE plus bas. */
function outils(){
  const personne = {type: 'string', enum: ['mik', 'caro', 'hugo'], description: 'mik = Mikaël (papa), caro = Caroline (maman), hugo = Hugo (7 ans)'};
  return [{functionDeclarations: [
    {name: 'ajouter_tache', description: 'Ajoute une tâche dans la liste d’une personne.',
     parameters: {type: 'object', required: ['personne', 'texte'], properties: {
       personne, texte: {type: 'string', description: 'La tâche, courte, avec une majuscule.'},
       etoiles: {type: 'integer', description: 'Pour Hugo seulement : combien d’étoiles elle rapporte (1 à 5).'}}}},
    {name: 'ajouter_epicerie', description: 'Ajoute un ou plusieurs articles à la liste d’épicerie.',
     parameters: {type: 'object', required: ['articles'], properties: {
       articles: {type: 'array', items: {type: 'string'}, description: 'Chaque article, court, avec une majuscule.'}}}},
    {name: 'ajouter_commission', description: 'Ajoute une commission à faire (hors épicerie), dans la bonne catégorie.',
     parameters: {type: 'object', required: ['texte'], properties: {
       texte: {type: 'string'},
       magasin: {type: 'string', enum: categories(), description: 'La catégorie la plus logique ; « Autres » si aucune ne convient.'}}}},
    {name: 'cocher', description: 'Marque comme fait un élément existant d’une liste.',
     parameters: {type: 'object', required: ['liste', 'texte'], properties: {
       liste: {type: 'string', enum: ['taches', 'epicerie', 'commissions']},
       texte: {type: 'string', description: 'Le texte de l’élément, tel qu’il est dans la liste.'}, personne}}},
    {name: 'deplacer_tache', description: 'Donne une tâche existante à une autre personne.',
     parameters: {type: 'object', required: ['texte', 'de', 'vers'], properties: {
       texte: {type: 'string', description: 'Le texte exact de la tâche existante.'},
       de: personne, vers: personne, etoiles: {type: 'integer', description: 'Si elle va à Hugo : combien d’étoiles.'}}}},
    {name: 'minuterie', description: 'Part une minuterie à l’écran.',
     parameters: {type: 'object', required: ['minutes'], properties: {
       minutes: {type: 'number'}, nom: {type: 'string', description: 'Pour quoi (ex. Pâtes).'}}}}
  ]}];
}

/* Ce que Gemini doit savoir : qui on est, la date, et ce qu'il y a dans les listes. */
function consignes(){
  const enCours = l => l.filter(x => !x.fait).map(x => x.t + (x.ou ? ` (${x.ou})` : '')).join(' ; ') || 'vide';
  const date = new Date().toLocaleString('fr-CA', {weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'});
  return `Tu es l'assistant du command center d'une famille de Montmagny (Québec) : Mik (Mikaël), Caro (Caroline) et Hugo (7 ans).
On est ${date}. Réponds toujours en français du Québec, en une ou deux phrases courtes et simples (Hugo peut t'entendre).
Quand la demande touche les listes ou une minuterie, utilise les outils. Pour une simple question, réponds directement.
Tâches de Mik : ${enCours(TACHES.mik)}
Tâches de Caro : ${enCours(TACHES.con)}
Tâches d'Hugo : ${enCours(TACHES.hugo)}
Épicerie : ${enCours(EPICERIE)}
Commissions : ${enCours(COMMISSIONS)}
Catégories des commissions : ${categories().join(', ')}`;
}

/* ---------- Ce que fait chaque outil ---------- */
// Trouve un élément d'une liste à partir de quelques mots (« le lait » trouve « Lait 2 % »).
function trouver(liste, texte){
  const t = texte.toLowerCase();
  return liste.find(x => !x.fait && x.t.toLowerCase() === t)
      || liste.find(x => !x.fait && (x.t.toLowerCase().includes(t) || t.includes(x.t.toLowerCase())));
}
const FAIRE = {
  ajouter_tache({personne, texte, etoiles}){
    const p = NOMS_GEMINI[personne], x = {t: texte, pour: p};
    if (p === 'hugo') x.etoiles = etoiles || 1;
    TACHES[p].push(x); signaler('ajout', 'taches', x); ongletTaches = p;
    return `« ${texte} » ajouté aux tâches ${dePersonne(p)}.`;
  },
  ajouter_epicerie({articles}){
    articles.forEach(t => { const x = {t}; EPICERIE.push(x); signaler('ajout', 'epicerie', x); });
    return `${articles.join(', ')} : ajouté à l’épicerie.`;
  },
  ajouter_commission({texte, magasin}){
    const x = {t: texte}; x.ou = categorieDe({ou: magasin}); COMMISSIONS.push(x); signaler('ajout', 'commissions', x);
    return `« ${texte} » ajouté aux commissions${' (' + x.ou + ')'}.`;
  },
  cocher({liste, texte, personne}){
    const l = liste === 'taches' ? TACHES[NOMS_GEMINI[personne] || ongletTaches] : liste === 'epicerie' ? EPICERIE : COMMISSIONS;
    const x = trouver(l, texte);
    if (!x) return `Je n’ai pas trouvé « ${texte} ».`;
    x.fait = true; x.faitLe = new Date().toISOString(); signaler('coche', liste, x);
    return `« ${x.t} » est coché.`;
  },
  deplacer_tache({texte, de, vers, etoiles}){
    const a = NOMS_GEMINI[de], b = NOMS_GEMINI[vers], x = trouver(TACHES[a], texte);
    if (!x) return `Je n’ai pas trouvé « ${texte} » chez ${PERSONNES[a].nom}.`;
    TACHES[a].splice(TACHES[a].indexOf(x), 1); signaler('retrait', 'taches', x);
    const y = {t: x.t, pour: b};
    if (b === 'hugo') y.etoiles = etoiles || 1;
    TACHES[b].push(y); signaler('ajout', 'taches', y); ongletTaches = b;
    return `« ${x.t} » est maintenant dans les tâches ${dePersonne(b)}.`;
  },
  minuterie({minutes, nom}){
    demarrerMinuterie(minutes, nom);
    return `Minuterie de ${minutes} minute${minutes > 1 ? 's' : ''} lancée.`;
  }
};

/* ---------- Demander à Gemini ---------- */
let dernierCoutVoix = '';
const ATTENTE_MAX = 45000;   // 45 secondes : après ça, on arrête d'attendre et on le dit
async function demanderGemini(phrase){
  const minuteur = new AbortController();
  const chrono = setTimeout(() => minuteur.abort(), ATTENTE_MAX);
  let rep;
  try {
    rep = await relais('/gemini', {method: 'POST', signal: minuteur.signal, body: JSON.stringify({
    systemInstruction: {parts: [{text: consignes()}]},
    contents: [{role: 'user', parts: [{text: phrase}]}],
    tools: outils()
  })});
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Gemini n’a pas répondu après 45 secondes. Réessaie dans un moment.');
    throw err;
  } finally { clearTimeout(chrono); }
  dernierCoutVoix = coutGemini(rep);
  const morceaux = (rep.candidates && rep.candidates[0].content && rep.candidates[0].content.parts) || [];
  const reponses = [];
  for (const m of morceaux){
    if (m.functionCall && FAIRE[m.functionCall.name]) reponses.push(FAIRE[m.functionCall.name](m.functionCall.args || {}));
    else if (m.text) reponses.push(m.text.trim());
  }
  tout();
  return reponses.join(' ') || 'Je n’ai pas compris. Peux-tu répéter?';
}

/* ---------- Le micro ---------- */
function bulle(html){ $('bulle').innerHTML = html; $('bulle').classList.add('show'); }
function micro(actif){ $('micro').classList.toggle('on', actif); $('micro').setAttribute('aria-pressed', actif); }
let fermerBulle = null;

function ecouter(){
  clearTimeout(fermerBulle);
  ecoute = new Ecoute();
  ecoute.lang = 'fr-CA';
  ecoute.interimResults = true;      // on voit les mots apparaître pendant qu'on parle
  ecoute.continuous = false;         // Chrome arrête tout seul après un petit silence
  let phrase = '';
  micro(true); bulle('J’écoute…<small>Parle, je devine quand tu as fini.</small>');
  ecoute.onresult = e => {
    phrase = [...e.results].map(r => r[0].transcript).join('');
    bulle(`« ${esc(phrase)} »<small>J’écoute…</small>`);
  };
  ecoute.onerror = e => { if (e.error === 'not-allowed') bulle('Il faut permettre le micro dans Chrome.'); };
  ecoute.onend = async () => {
    micro(false); ecoute = null;
    if (!phrase){ bulle('Je n’ai rien entendu. Réessaie!'); fermerBulle = setTimeout(() => $('bulle').classList.remove('show'), 3000); return; }
    bulle(`« ${esc(phrase)} »<small>Je réfléchis…</small>`);
    try {
      const reponse = await demanderGemini(phrase);
      bulle(`« ${esc(phrase)} »<div style="margin-top:8px;font-weight:600">${esc(reponse)}</div>${dernierCoutVoix ? `<small class="cout">${esc(dernierCoutVoix)}</small>` : ''}`);
    } catch (err) {
      bulle(`« ${esc(phrase)} »<small>Oups : ${esc(err.message)}</small>`);
    }
    fermerBulle = setTimeout(() => $('bulle').classList.remove('show'), 6000);
  };
  ecoute.start();
}

// On passe AVANT la démonstration de app.js (« capture ») quand l'appareil est connecté.
document.addEventListener('click', e => {
  if (!e.target.closest('#micro') || !session() || !Ecoute) return;
  e.stopPropagation();
  if (ecoute) ecoute.stop(); else ecouter();
}, true);
