/* =====================================================================
   RECETTES : le catalogue de la famille.
   - Les recettes sont gardées dans le coffre du relais (Cloudflare KV), pas dans GitHub
     (le dépôt est public, et les recettes des livres ne doivent pas s'y retrouver).
   - Pour en ajouter : une photo, un fichier (PDF ou image, plusieurs d'un coup) ou du texte collé.
     Gemini lit et renvoie la recette « en morceaux » (ingrédients séparés, étapes, étiquettes).
   - La recherche « frigo » fouille dans les INGRÉDIENTS : « œuf » trouve tout ce qui en contient.
   Ce fichier utilise des outils de app.js ($, esc, icone, sansAccents…) et de google.js (relais, session).
   ===================================================================== */
const RECETTES = [];
let ongletRecettes = 'catalogue';       // 'catalogue' ou 'semaine'
let recetteOuverte = null;              // l'id de la recette affichée en détail
let rechercheRecette = '', etiquetteChoisie = '';
let ajoutOuvert = false, journalAjout = [], supprimerRecette = null, enModification = false;

/* Les étiquettes : surtout l'ingrédient principal (c'est ce qu'on cherche en ouvrant le frigo). */
const ETIQUETTES = ['poulet', 'bœuf', 'porc', 'poisson', 'fruits de mer', 'végé', 'œufs', 'pâtes', 'soupe', 'salade', 'déjeuner', 'dessert', 'collation'];

/* Titres uniformes : seulement une majuscule au début (« CHOP SUEY VÉGÉTARIEN » → « Chop suey végétarien »). */
const titreUniforme = t => { const m = String(t || '').trim().toLocaleLowerCase('fr-CA'); return m.charAt(0).toLocaleUpperCase('fr-CA') + m.slice(1); };

/* ---------- Lire et sauvegarder (par le relais) ---------- */
async function chargerRecettes(){
  if (!session() || enModification || ingredientsOuverts) return;   // on ne redessine pas pendant qu'on modifie ou qu'on coche
  try { remplacerRecettes(await relais('/recettes')); } catch (e) { return; /* on garde ce qu'on a */ }
  // Une seule fois : on uniformise les titres des recettes déjà au catalogue.
  if (!localStorage.getItem('cc-titres-uniformes')){
    try {
      for (const r of RECETTES.filter(r => r.titre !== titreUniforme(r.titre))) await sauverRecette({modif: {...r, titre: titreUniforme(r.titre)}});
      localStorage.setItem('cc-titres-uniformes', '1');
    } catch (e) {}
  }
}
function remplacerRecettes(liste){ RECETTES.length = 0; RECETTES.push(...liste); recettes(); barre(); }
async function sauverRecette(op){ remplacerRecettes(await relais('/recettes', {method: 'POST', body: JSON.stringify(op)})); }

/* ---------- Chercher : par titre, étiquette ou ingrédient ---------- */
// « Oeufs », « œuf », « OEUF » : tout devient « oeuf ».
const normal = t => sansAccents(String(t || '')).replace(/\b(\w{3,}?)[sx]\b/g, '$1').trim();
const FRACTIONS = {'½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3};
function quantiteDe(ing){   // « 6 œufs » → 6 ; « 1 ½ tasse » → 1.5 (sert à trier « qui en utilise le plus »)
  const t = (ing.quantite || ing.texte || '').replace(/[½¼¾⅓⅔]/g, f => ' ' + FRACTIONS[f]);
  const n = t.match(/\d+(?:[.,]\d+)?/g);
  return n ? n.map(x => parseFloat(x.replace(',', '.'))).reduce((a, b) => a + b, 0) : 0;
}
const ingredientsDe = r => (r.groupes || []).flatMap(g => g.ingredients || []);
function trouverRecettes(){
  const termes = rechercheRecette.split(/,|\bet\b/).map(normal).filter(Boolean);
  return RECETTES.map(r => {
    if (etiquetteChoisie && !(r.etiquettes || []).includes(etiquetteChoisie)) return null;
    let score = 0;
    for (const terme of termes){
      const ings = ingredientsDe(r).filter(i => normal((i.aliment || '') + ' ' + (i.texte || '')).includes(terme));
      const ailleurs = normal(r.titre + ' ' + (r.etiquettes || []).join(' ')).includes(terme);
      if (!ings.length && !ailleurs) return null;          // il faut TOUS les mots cherchés
      score += ings.reduce((s, i) => s + (quantiteDe(i) || 1), 0) + (ailleurs ? .5 : 0);
    }
    return {r, score};
  }).filter(Boolean)
    .sort((a, b) => termes.length ? b.score - a.score : a.r.titre.localeCompare(b.r.titre, 'fr'))
    .map(x => x.r);
}

/* ---------- Afficher ---------- */
function recettes(){
  const zone = $('zoneRecettes');
  if (!zone) return;
  const r = recetteOuverte && RECETTES.find(x => x.id === recetteOuverte);
  if (r) { zone.innerHTML = ficheRecette(r); return; }
  const onglets = `<div class="tabs" role="tablist">
      <button role="tab" data-onglet-recettes="catalogue" aria-selected="${ongletRecettes === 'catalogue'}">Catalogue <span>${RECETTES.length}</span></button>
      <button role="tab" data-onglet-recettes="semaine" aria-selected="${ongletRecettes === 'semaine'}">Cette semaine <span>${RECETTES.filter(x => x.planifiee).length}</span></button></div>`;
  if (ongletRecettes === 'semaine'){ zone.innerHTML = onglets + vueSemaine(); return; }
  const trouvees = trouverRecettes();
  const utilisees = ETIQUETTES.filter(e => RECETTES.some(x => (x.etiquettes || []).includes(e)));
  zone.innerHTML = onglets + `
    <div class="outils-recettes">
      <input type="search" id="chercheRecette" value="${esc(rechercheRecette)}" placeholder="Dans le frigo? ex. œufs, épinards" aria-label="Chercher une recette ou un ingrédient">
      <button class="ajouter-recette" data-ajout-recette aria-expanded="${ajoutOuvert}">${icone('plus')}Ajouter</button>
    </div>
    ${ajoutOuvert ? panneauAjout() : ''}
    ${utilisees.length ? `<div class="etiquettes">${utilisees.map(e =>
      `<button data-etiquette="${esc(e)}" aria-pressed="${etiquetteChoisie === e}">${esc(e)}</button>`).join('')}</div>` : ''}
    <ul class="liste-recettes">${trouvees.map(x => `<li><button data-recette="${esc(x.id)}">
      <span class="lbl">${esc(x.titre)}</span>
      <span class="where">${[x.temps, ...(x.etiquettes || [])].filter(Boolean).map(esc).join(' · ')}${x.faiteLe ? ' · faite le ' + dateCourte(x.faiteLe) : ''}</span>
      </button></li>`).join('') || `<li class="note vide-recettes">${RECETTES.length ? 'Aucune recette trouvée.' : 'Le catalogue est vide. Touche « Ajouter » pour ta première recette!'}</li>`}</ul>`;
}
function panneauAjout(){
  return `<div class="panneau-ajout">
    <div class="choix-ajout">
      <label class="bouton-ajout" for="fichierPhoto">${icone('cell')}Photo</label>
      <label class="bouton-ajout" for="fichiersRecette">${icone('livre')}Fichiers (PDF)</label>
    </div>
    <form class="coller-recette"><textarea name="texte" rows="5" placeholder="Ou colle le texte d’une recette ici…" aria-label="Texte de la recette"></textarea>
      <button>Convertir le texte</button></form>
    ${journalAjout.length ? `<ul class="journal-ajout">${journalAjout.map(j => `<li class="${j.etat}">${esc(j.txt)}</li>`).join('')}</ul>` : ''}
  </div>`;
}
function ficheRecette(r){
  if (enModification) return formulaireRecette(r);
  const conf = supprimerRecette === r.id;
  return `<div class="fiche-recette">
    <div class="barre-fiche">
      <button class="retour-catalogue" data-fermer-recette>${icone('retour')}Catalogue</button>
      <button data-modifier-recette>${icone('crayon')}Modifier</button>
      <button data-imprimer>Imprimer / PDF</button>
      <button class="supprimer ${conf ? 'conf' : ''}" data-supprimer-recette="${esc(r.id)}">${conf ? 'Supprimer?' : icone('poubelle')}</button>
    </div>
    ${r.planifiee
      ? `<p class="deja-semaine">${icone('agenda')}Dans les recettes de la semaine. <button data-onglet-recettes="semaine">Voir la semaine</button></p>`
      : `<button class="planifier" data-planifier="${esc(r.id)}">${icone('agenda')}Je la fais cette semaine</button>`}
    ${contenuRecette(r)}
    <form class="etiquettes-recette" data-etiquettes-de="${esc(r.id)}">
      <input name="etiquettes" value="${esc((r.etiquettes || []).join(', '))}" aria-label="Étiquettes (séparées par des virgules)" placeholder="Étiquettes : poulet, végé…">
      <button>Enregistrer</button></form>
  </div>`;
}
/* ---------- Cette semaine ----------
   Une recette choisie porte « planifiee : {le: date du choix, envoye} ». Pas de jour fixe : on prend celle qu'on veut.
   Quand elle est faite, on la coche : elle quitte la semaine et garde la date (« faite le … ») au catalogue. */
let ingredientsOuverts = null;          // l'id de la recette dont on choisit les ingrédients
const coches = {};                      // id de recette → ensemble des ingrédients décochés (« je l'ai déjà »)
function vueSemaine(){
  const prevues = RECETTES.filter(r => r.planifiee).sort((a, b) => (a.planifiee.le || '').localeCompare(b.planifiee.le || ''));
  if (!prevues.length) return `<p class="note vide-recettes">Rien de prévu. Ouvre une recette du catalogue et choisis « Je la fais cette semaine ».</p>`;
  return `<ul class="semaine">${prevues.map(r => `<li class="carte-semaine">
      <div class="entete-semaine">
        <button class="titre-semaine" data-recette="${esc(r.id)}"><span class="lbl">${esc(r.titre)}</span>
          <span class="where">${[r.temps, ...(r.etiquettes || [])].filter(Boolean).map(esc).join(' · ')}</span></button>
      </div>
      <div class="actions-semaine">
        <button data-ingredients="${esc(r.id)}" aria-expanded="${ingredientsOuverts === r.id}">${icone('panier')}Ingrédients → épicerie${r.planifiee.envoye ? ' ✓' : ''}</button>
        <button data-faite="${esc(r.id)}">${icone('coche')}Faite!</button>
        <button class="retirer-semaine" data-retirer-semaine="${esc(r.id)}" aria-label="Retirer de la semaine">${icone('x')}</button>
      </div>
      ${ingredientsOuverts === r.id ? choixIngredients(r) : ''}
    </li>`).join('')}</ul>`;
}
// Un aliment déjà dans l'épicerie (pas encore acheté) : on le signale, mais il reste coché.
const dejaEpicerie = ing => EPICERIE.some(x => !x.fait && normal(x.t).includes(normal(ing.aliment || ing.texte)));
function choixIngredients(r){
  // Tout est DÉCOCHÉ au départ : on coche ce dont on a besoin (ou « Tout ajouter »).
  const non = coches[r.id] || (coches[r.id] = new Set(ingredientsDe(r).map((_, n) => n)));
  let n = -1;
  const lignes = (r.groupes || []).map(g => `${g.nom ? `<li class="groupe-ing">${esc(g.nom)}</li>` : ''}${g.ingredients.map(i => { n++;
    return `<li><label class="ing-choix"><input type="checkbox" data-ing="${n}" data-de="${esc(r.id)}" ${non.has(n) ? '' : 'checked'}>
      <span>${esc(i.texte)}</span>${dejaEpicerie(i) ? '<small>déjà dans l’épicerie</small>' : ''}</label></li>`; }).join('')}`).join('');
  const total = ingredientsDe(r).length - non.size;
  return `<div class="choix-ingredients"><div class="tete-ingredients"><p class="note">Coche ce dont tu as besoin.</p>
    <button type="button" data-tout-cocher="${esc(r.id)}">${non.size ? 'Tout cocher' : 'Tout décocher'}</button></div><ul>${lignes}</ul>
    <div class="envoi-ingredients">
      <button class="ok" data-envoyer-epicerie="${esc(r.id)}" ${total ? '' : 'disabled'}>Ajouter ${total} à l’épicerie</button>
      <button data-envoyer-epicerie="${esc(r.id)}" data-tout-ajouter>Tout ajouter (${ingredientsDe(r).length})</button></div></div>`;
}
// « 1 contenant (475 g) de ricotta » → « Ricotta (475 g) ». Les doublons s'additionnent : « Mozzarella râpée (1 tasse + 1 tasse) ».
function versEpicerie(r){
  const non = coches[r.id] || new Set(), parAliment = new Map();
  ingredientsDe(r).forEach((i, n) => {
    if (non.has(n)) return;
    const nom = titreUniforme(i.aliment || i.texte), cle = normal(nom);
    const e = parAliment.get(cle) || {nom, quantites: [], rayon: i.rayon};
    if (i.quantite) e.quantites.push(i.quantite);
    parAliment.set(cle, e);
  });
  let ajoutes = 0;
  for (const e of parAliment.values()){
    const x = {t: e.nom + (e.quantites.length ? ` (${e.quantites.join(' + ')})` : ''), rayon: ORDRE_RAYONS.includes(e.rayon) ? e.rayon : undefined};
    EPICERIE.push(x); signaler('ajout', 'epicerie', x); ajoutes++;
  }
  return ajoutes;
}

/* Modifier une recette : tout est en texte simple.
   Ingrédients : une ligne par ingrédient ; une ligne qui commence par « ## » commence un groupe (ex. « ## Sauce »).
   Étapes : une ligne par étape. */
function formulaireRecette(r){
  const ings = (r.groupes || []).map(g => (g.nom ? `## ${g.nom}\n` : '') + (g.ingredients || []).map(i => i.texte).join('\n')).join('\n');
  const champ = (nom, etiquette, valeur) => `<label><span>${etiquette}</span><input name="${nom}" value="${esc(valeur || '')}"></label>`;
  return `<form class="modif-recette" data-modif-recette="${esc(r.id)}">
    <div class="barre-fiche"><button type="button" class="retour-catalogue" data-annuler-recette>${icone('retour')}Annuler</button>
      <button class="ok">Enregistrer</button></div>
    ${champ('titre', 'Titre', r.titre)}
    <div class="champs-infos">${champ('temps', 'Temps', r.temps)}${champ('portions', 'Portions', r.portions)}
      ${champ('cuisson', 'Cuisson', r.cuisson)}${champ('ustensiles', 'Ustensiles', r.ustensiles)}</div>
    ${champ('etiquettes', 'Étiquettes (séparées par des virgules)', (r.etiquettes || []).join(', '))}
    <label><span>Ingrédients : une ligne par ingrédient. « ## Sauce » commence un groupe.</span>
      <textarea name="ingredients" rows="${Math.min(18, ings.split('\n').length + 2)}">${esc(ings)}</textarea></label>
    <label><span>Étapes : une ligne par étape</span>
      <textarea name="etapes" rows="${Math.min(14, (r.etapes || []).length * 2 + 2)}">${esc((r.etapes || []).join('\n'))}</textarea></label>
    <label><span>Notes</span><textarea name="notes" rows="2">${esc(r.notes || '')}</textarea></label>
  </form>`;
}
// « 1 ½ tasse de lait » → quantité « 1 ½ tasse », aliment « lait » (assez bon pour chercher et classer).
const UNITES = /^(?:[\d\s.,½¼¾⅓⅔\/-]+)?\s*(?:\([^)]*\)\s*)?(?:(?:c\. à (?:thé|soupe|table)|tasses?|ml|l|g|kg|lb|oz|gousses?|pincées?|boîtes?|pots?|sacs?|contenants?|paquets?|tranches?|bottes?)(?![a-zà-ÿ]))?\.?\s*(?:\([^)]*\)\s*)?(?:de |d['’])?/i;
function lireIngredients(texte, anciens){
  const groupes = [];
  let g = {nom: '', ingredients: []};
  for (const brut of texte.split('\n')){
    const t = brut.replace(/^\s*[-•*]\s*/, '').trim();
    if (!t) continue;
    if (t.startsWith('##')){ if (g.ingredients.length || g.nom) groupes.push(g); g = {nom: t.replace(/^#+\s*/, ''), ingredients: []}; continue; }
    const ancien = anciens.find(i => i.texte === t);      // pas changé : on garde ce que Gemini avait trouvé
    if (ancien){ g.ingredients.push(ancien); continue; }
    const quantite = (t.match(UNITES) || [''])[0].replace(/\s*(?:de|d['’])\s*$/i, '').trim(), aliment = t.slice((t.match(UNITES) || [''])[0].length).trim() || t;
    g.ingredients.push({texte: t, aliment, quantite, rayon: rayonDe({t: aliment})});
  }
  if (g.ingredients.length || g.nom) groupes.push(g);
  return groupes;
}

// Le contenu d'une recette (sert à l'écran ET à l'impression).
function contenuRecette(r){
  const infos = [['Temps', r.temps], ['Portions', r.portions], ['Cuisson', r.cuisson], ['Ustensiles', r.ustensiles]].filter(([, v]) => v);
  return `<h3 class="titre-recette">${esc(r.titre)}</h3>
    ${infos.length ? `<dl class="infos-recette">${infos.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    <div class="corps-recette">
      <section><h4>Ingrédients</h4>${(r.groupes || []).map(g => `${g.nom ? `<h5>${esc(g.nom)}</h5>` : ''}
        <ul class="ingredients">${(g.ingredients || []).map(i => `<li>${esc(i.texte)}</li>`).join('')}</ul>`).join('')}</section>
      <section><h4>Étapes</h4><ol class="etapes">${(r.etapes || []).map(e => `<li>${esc(e)}</li>`).join('')}</ol>
      ${r.notes ? `<p class="note">${esc(r.notes)}</p>` : ''}</section>
    </div>`;
}

/* ---------- Toucher l'écran ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const ong = t.closest('[data-onglet-recettes]');
  if (ong){ ongletRecettes = ong.dataset.ongletRecettes; recettes(); return; }
  if (t.closest('[data-ajout-recette]')){ ajoutOuvert = !ajoutOuvert; recettes(); return; }
  const et = t.closest('[data-etiquette]');
  if (et){ etiquetteChoisie = etiquetteChoisie === et.dataset.etiquette ? '' : et.dataset.etiquette; recettes(); return; }
  const rec = t.closest('[data-recette]');
  if (rec){ recetteOuverte = rec.dataset.recette; supprimerRecette = null; enModification = false; recettes(); $('zoneRecettes').scrollIntoView({block: 'nearest'}); return; }
  if (t.closest('[data-fermer-recette]')){ recetteOuverte = null; enModification = false; recettes(); return; }
  if (t.closest('[data-modifier-recette]')){ enModification = true; recettes(); return; }
  if (t.closest('[data-annuler-recette]')){ enModification = false; recettes(); return; }
  if (t.closest('[data-imprimer]')){ imprimerRecette(); return; }
  const plan = t.closest('[data-planifier]');
  if (plan){
    const r = RECETTES.find(x => x.id === plan.dataset.planifier);
    r.planifiee = {le: new Date().toISOString()};
    ongletRecettes = 'semaine'; recetteOuverte = null; ingredientsOuverts = r.id;   // on ouvre tout de suite ses ingrédients
    sauverRecette({modif: r}).catch(err => alerteRecette(err));
    return;
  }
  const tout_ = t.closest('[data-tout-cocher]');
  if (tout_){
    const r = RECETTES.find(x => x.id === tout_.dataset.toutCocher), non = coches[r.id];
    if (non.size) non.clear(); else ingredientsDe(r).forEach((_, n) => non.add(n));   // tout cocher, ou tout décocher
    recettes(); return;
  }
  const ing = t.closest('[data-ingredients]');
  if (ing){ ingredientsOuverts = ingredientsOuverts === ing.dataset.ingredients ? null : ing.dataset.ingredients; recettes(); return; }
  const env = t.closest('[data-envoyer-epicerie]');
  if (env){
    const r = RECETTES.find(x => x.id === env.dataset.envoyerEpicerie);
    if (env.hasAttribute('data-tout-ajouter')) coches[r.id] = new Set();   // tout, sans exception
    const n = versEpicerie(r);
    ingredientsOuverts = null; delete coches[r.id];
    r.planifiee = {...r.planifiee, envoye: true};
    journalSemaine(`${n} ingrédient${n > 1 ? 's' : ''} de « ${r.titre} » ajouté${n > 1 ? 's' : ''} à l’épicerie.`);
    tout(); sauverRecette({modif: r}).catch(err => alerteRecette(err));
    return;
  }
  const faite = t.closest('[data-faite]');
  if (faite){
    const r = RECETTES.find(x => x.id === faite.dataset.faite);
    r.planifiee = null; r.faiteLe = new Date().toISOString();
    sauverRecette({modif: r}).catch(err => alerteRecette(err));
    return;
  }
  const ret = t.closest('[data-retirer-semaine]');
  if (ret){
    const r = RECETTES.find(x => x.id === ret.dataset.retirerSemaine);
    r.planifiee = null; sauverRecette({modif: r}).catch(err => alerteRecette(err));
    return;
  }
  const sup = t.closest('[data-supprimer-recette]');
  if (sup){
    const id = sup.dataset.supprimerRecette;
    if (supprimerRecette !== id){ supprimerRecette = id; recettes(); return; }   // 2 touchers
    supprimerRecette = null; recetteOuverte = null;
    sauverRecette({retrait: id}).catch(err => alerteRecette(err));
  }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'chercheRecette') return;
  rechercheRecette = e.target.value;
  const pos = e.target.selectionStart;
  recettes();                                     // on redessine, puis on remet le curseur où il était
  const champ = $('chercheRecette'); champ.focus(); champ.setSelectionRange(pos, pos);
});
document.addEventListener('submit', e => {
  const f = e.target;
  if (f.matches('.coller-recette')){
    e.preventDefault();
    const texte = f.elements.texte.value.trim();
    if (texte) ajouterDepuis([{nom: 'Texte collé', texte}]);
  }
  if (f.matches('[data-modif-recette]')){
    e.preventDefault();
    const r = RECETTES.find(x => x.id === f.dataset.modifRecette), v = n => f.elements[n].value.trim();
    if (!v('titre')) return;
    Object.assign(r, {titre: v('titre'), temps: v('temps'), portions: v('portions'), cuisson: v('cuisson'), ustensiles: v('ustensiles'), notes: v('notes'),
      etiquettes: v('etiquettes').split(',').map(x => x.trim().toLowerCase()).filter(Boolean),
      groupes: lireIngredients(f.elements.ingredients.value, ingredientsDe(r)),
      etapes: f.elements.etapes.value.split('\n').map(x => x.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean)});
    enModification = false;
    sauverRecette({modif: r}).catch(err => alerteRecette(err));
  }
  if (f.matches('[data-etiquettes-de]')){
    e.preventDefault();
    const r = RECETTES.find(x => x.id === f.dataset.etiquettesDe);
    r.etiquettes = f.elements.etiquettes.value.split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
    sauverRecette({modif: r}).catch(err => alerteRecette(err));
  }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.matches('[data-ing]')){
    const non = coches[el.dataset.de];
    el.checked ? non.delete(+el.dataset.ing) : non.add(+el.dataset.ing);
    const b = el.closest('.choix-ingredients').querySelector('.ok[data-envoyer-epicerie]'), total = el.closest('ul').querySelectorAll('[data-ing]:checked').length;
    b.textContent = `Ajouter ${total} à l’épicerie`; b.disabled = !total;
    el.closest('.choix-ingredients').querySelector('[data-tout-cocher]').textContent = non.size ? 'Tout cocher' : 'Tout décocher';
    return;
  }
  if (!e.target.matches('[data-fichiers]')) return;
  const fichiers = [...e.target.files];
  e.target.value = '';
  if (fichiers.length) ajouterDepuis(fichiers.map(f => ({nom: f.name, fichier: f})));
});
function journalSemaine(txt){
  const zone = $('zoneRecettes'); recettes();
  zone.insertAdjacentHTML('afterbegin', `<p class="bandeau-ok">${icone('coche')}${esc(txt)}</p>`);
  setTimeout(() => zone.querySelector('.bandeau-ok')?.remove(), 5000);
}
function alerteRecette(err){ journalAjout.push({etat: 'erreur', txt: 'Oups : ' + err.message}); ajoutOuvert = true; recettes(); }

/* ---------- Ajouter : Gemini lit la photo, le PDF ou le texte ---------- */
const SCHEMA_RECETTE = {
  type: 'OBJECT',
  properties: {recettes: {type: 'ARRAY', items: {type: 'OBJECT', required: ['titre', 'groupes', 'etapes'], properties: {
    titre: {type: 'STRING'}, portions: {type: 'STRING'}, temps: {type: 'STRING'},
    cuisson: {type: 'STRING'}, ustensiles: {type: 'STRING'}, notes: {type: 'STRING'},
    etiquettes: {type: 'ARRAY', items: {type: 'STRING'}},
    groupes: {type: 'ARRAY', items: {type: 'OBJECT', properties: {
      nom: {type: 'STRING'},
      ingredients: {type: 'ARRAY', items: {type: 'OBJECT', required: ['texte', 'aliment'], properties: {
        texte: {type: 'STRING'}, aliment: {type: 'STRING'}, quantite: {type: 'STRING'},
        rayon: {type: 'STRING', enum: ORDRE_RAYONS}}}}}}},
    etapes: {type: 'ARRAY', items: {type: 'STRING'}}}}}}
};
const CONSIGNES_RECETTE = `Tu transcris des recettes pour le catalogue d'une famille québécoise.
Recopie FIDÈLEMENT la ou les recettes présentes (photo, PDF ou texte) en français. N'invente rien, ne change pas les quantités.
S'il y a plusieurs recettes, renvoie-les toutes. S'il n'y a aucune recette, renvoie une liste vide.
- groupes : les sections d'ingrédients telles qu'écrites (ex. « Farce », « Sauce »). Sans section : un seul groupe avec nom "".
- texte : la ligne d'ingrédient complète (ex. « 1 contenant (475 g) de ricotta »).
- aliment : l'aliment seul, au singulier, sans quantité (ex. « ricotta », « œuf », « épinard »).
- quantite : la quantité seule (ex. « 475 g », « 2 », « ½ tasse »).
- rayon : le rayon d'épicerie le plus probable parmi la liste.
- etapes : une étape par élément, sans numéro au début. Ignore les lignes qui ne font pas partie de la recette.
- etiquettes : 1 à 3 parmi ${ETIQUETTES.join(', ')} selon l'ingrédient PRINCIPAL. N'utilise jamais « santé » ni « rapide ».
Réponds UNIQUEMENT avec du JSON de cette forme exacte (mêmes noms de champs) :
{"recettes":[{"titre":"...","portions":"6","temps":"50 min","cuisson":"four 375 °F","ustensiles":"...","etiquettes":["pâtes"],
"groupes":[{"nom":"Farce","ingredients":[{"texte":"1 contenant (475 g) de ricotta","aliment":"ricotta","quantite":"475 g","rayon":"Produits laitiers et œufs"}]}],
"etapes":["Préchauffer le four à 375 °F.","..."],"notes":""}]}`;

/* Gemini ne renvoie pas toujours exactement la même forme : on la remet d'aplomb.
   (ingrédients en simple texte, groupes absents, étapes en objets, etc.) */
const enTexte = x => typeof x === 'string' ? x : !x ? '' :
  x.texte || x.text || x.ligne || x.description || x.etape || x.instruction ||
  [x.quantite || x.quantity || x.qte || x.amount, x.unite || x.unit, x.aliment || x.nom || x.name || x.item || x.ingredient].filter(Boolean).join(' ');
// Le premier champ qui existe parmi plusieurs noms possibles (français, anglais, avec ou sans accents).
const premier = (o, ...noms) => { for (const n of noms) if (o && o[n] != null && o[n] !== '') return o[n]; };
const LISTE_INGS = ['ingredients', 'ingrédients', 'items', 'liste', 'elements'];
function nettoyerRecette(r){
  r = r || {};
  let groupes = premier(r, 'groupes', 'groupes_ingredients', 'groupesIngredients', 'sections', 'ingredient_groups', 'ingredientGroups');
  const ingsDirects = premier(r, ...LISTE_INGS);
  if (!Array.isArray(groupes)){
    // Les ingrédients peuvent aussi être un objet {"Farce": [...], "Sauce": [...]} ou une liste simple.
    if (ingsDirects && !Array.isArray(ingsDirects) && typeof ingsDirects === 'object')
      groupes = Object.entries(ingsDirects).map(([nom, ingredients]) => ({nom, ingredients}));
    else groupes = [{nom: '', ingredients: ingsDirects || []}];
  }
  groupes = groupes.map(g => {
    const liste = typeof g === 'object' && premier(g, ...LISTE_INGS);
    if (!Array.isArray(liste)) return null;
    const ingredients = liste.map(i => typeof i === 'string' ? {texte: i} : i).filter(i => enTexte(i)).map(i => {
      const texte = enTexte(i).trim(), devine = lireIngredients(texte, [])[0]?.ingredients[0] || {};
      const aliment = premier(i, 'aliment', 'name', 'nom', 'item', 'ingredient') || devine.aliment || texte;
      return {texte, aliment, quantite: String(premier(i, 'quantite', 'quantity', 'qte') || devine.quantite || ''),
              rayon: ORDRE_RAYONS.includes(i.rayon) ? i.rayon : rayonDe({t: aliment})};
    });
    return {nom: enTexte(premier(g, 'nom', 'titre', 'name', 'title') || ''), ingredients};
  }).filter(g => g && g.ingredients.length);
  const brutes = premier(r, 'etapes', 'étapes', 'instructions', 'steps', 'directions', 'preparation', 'préparation');
  const etapes = (Array.isArray(brutes) ? brutes : String(brutes || '').split('\n'))
    .map(e => enTexte(e).replace(/^\s*(?:étape\s*)?\d+\s*[.):-]\s*/i, '').trim()).filter(Boolean);
  const champ = (...noms) => { const v = premier(r, ...noms); return Array.isArray(v) ? v.join(', ') : v != null ? String(v) : ''; };
  const tags = premier(r, 'etiquettes', 'étiquettes', 'tags');
  return {titre: champ('titre', 'title', 'nom', 'name'), portions: champ('portions', 'servings', 'rendement'),
          temps: champ('temps', 'temps_total', 'tempsTotal', 'total_time', 'time'), cuisson: champ('cuisson', 'temperature', 'température'),
          ustensiles: champ('ustensiles', 'equipment', 'materiel', 'matériel'), notes: champ('notes', 'note'),
          etiquettes: (Array.isArray(tags) ? tags : []).map(x => String(x).toLowerCase()), groupes, etapes};
}

let dernierCout = '';   // le nombre de jetons et le coût du dernier appel (affichés sous le résultat)
async function lireAvecGemini(partie, avecSchema = true){
  const minuteur = new AbortController(), chrono = setTimeout(() => minuteur.abort(), 300000);   // le relais essaie jusqu'à 3 modèles
  try {
    const rep = await relais('/gemini?long=1', {method: 'POST', signal: minuteur.signal, body: JSON.stringify({
      systemInstruction: {parts: [{text: CONSIGNES_RECETTE}]},
      contents: [{role: 'user', parts: [partie, {text: 'Transcris la ou les recettes.'}]}],
      generationConfig: avecSchema ? {responseMimeType: 'application/json', responseSchema: SCHEMA_RECETTE} : {responseMimeType: 'application/json'}
    })});
    const texte = (rep.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('')
      .replace(/^\s*```(?:json)?|```\s*$/g, '');
    dernierCout = coutGemini(rep);
    const lu = JSON.parse(texte);
    const liste = Array.isArray(lu) ? lu : premier(lu, 'recettes', 'recipes') || (premier(lu, 'titre', 'title') ? [lu] : []);
    const propres = liste.map(nettoyerRecette).filter(r => r.titre);
    // Une recette sans ingrédients NI étapes : la lecture a raté. On montre le début de la réponse pour comprendre.
    if (propres.length && propres.every(r => !r.groupes.length && !r.etapes.length))
      throw new Error('réponse incomplète de Gemini : ' + texte.slice(0, 200));
    return propres;
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Gemini a mis trop de temps.');
    throw err;
  } finally { clearTimeout(chrono); }
}
// Une photo de cell est grosse : on la réduit (1600 px) avant de l'envoyer. Un PDF part tel quel.
async function versPartie(source){
  if (source.texte) return {text: source.texte};
  const f = source.fichier;
  if (f.size > 15e6) throw new Error('fichier trop gros (15 Mo maximum)');
  if (f.type === 'application/pdf') return {inlineData: {mimeType: 'application/pdf', data: await enBase64(f)}};
  const img = await createImageBitmap(f), echelle = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = img.width * echelle; c.height = img.height * echelle;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return {inlineData: {mimeType: 'image/jpeg', data: c.toDataURL('image/jpeg', .85).split(',')[1]}};
}
const enBase64 = f => new Promise((ok, non) => {
  const l = new FileReader(); l.onload = () => ok(String(l.result).split(',')[1]); l.onerror = non; l.readAsDataURL(f);
});
async function ajouterDepuis(sources){
  ajoutOuvert = true; journalAjout = [];
  for (let n = 0; n < sources.length; n++){
    const s = sources[n], debut = Date.now(), base = `Gemini lit ${n + 1} / ${sources.length} : ${s.nom}`;
    const ligne = {etat: 'encours', txt: base + '…'};
    journalAjout.push(ligne); recettes();
    // Un compteur de secondes : on voit que ça travaille (une photo peut prendre 10 à 60 secondes).
    const compteur = setInterval(() => {
      ligne.txt = `${base}… ${Math.round((Date.now() - debut) / 1000)} s`;
      const el = document.querySelector('.journal-ajout .encours'); if (el) el.textContent = ligne.txt;
    }, 1000);
    try {
      const partie = await versPartie(s);
      let trouvees;
      // Si la 1re lecture revient incomplète, on réessaie une fois sans le « moule » (le schéma).
      // 1er essai : réponse JSON libre (plus rapide). Si incomplète, 2e essai avec le « moule » (le schéma).
      try { trouvees = await lireAvecGemini(partie, false); }
      catch (err) { if (!/incomplète/.test(err.message)) throw err; trouvees = await lireAvecGemini(partie, true); }
      if (!trouvees.length){ Object.assign(ligne, {etat: 'erreur', txt: `${s.nom} : aucune recette trouvée.`}); continue; }
      const faits = [];
      for (const r of trouvees){
        if (RECETTES.some(x => normal(x.titre) === normal(r.titre))){ faits.push(`« ${r.titre} » est déjà dans le catalogue`); continue; }
        r.titre = titreUniforme(r.titre);
        Object.assign(r, {id: crypto.randomUUID(), source: s.texte ? 'texte' : s.fichier.type === 'application/pdf' ? 'pdf' : 'photo', ajouteLe: new Date().toISOString()});
        await sauverRecette({ajout: r});
        faits.push(`« ${r.titre} » ajoutée`);
      }
      Object.assign(ligne, {etat: 'ok', txt: faits.join(' · ') + (dernierCout ? `\n${dernierCout}` : '')});
    } catch (err) {
      Object.assign(ligne, {etat: 'erreur', txt: `${s.nom} : ${err.message}`});
    } finally { clearInterval(compteur); }
    recettes();
  }
  const coller = document.querySelector('.coller-recette textarea');
  if (coller && journalAjout.every(j => j.etat === 'ok')) coller.value = '';
}

/* ---------- Imprimer (ou « Enregistrer en PDF » dans Chrome) ---------- */
function imprimerRecette(){
  const r = RECETTES.find(x => x.id === recetteOuverte);
  if (!r) return;
  let zone = $('impression');
  if (!zone){ zone = document.createElement('div'); zone.id = 'impression'; document.body.append(zone); }
  zone.innerHTML = contenuRecette(r);
  document.body.classList.add('imprime');
  setTimeout(() => { print(); document.body.classList.remove('imprime'); }, 50);
}

/* ---------- Au démarrage ---------- */
/* Les champs « fichier » restent HORS de la zone qu'on redessine : pendant que l'appareil photo
   est ouvert, l'appli peut se rafraîchir. Si le champ avait été remplacé, la photo serait perdue. */
document.body.insertAdjacentHTML('beforeend',
  `<input type="file" id="fichierPhoto" accept="image/*" capture="environment" data-fichiers hidden>
   <input type="file" id="fichiersRecette" accept="application/pdf,image/*" multiple data-fichiers hidden>`);
recettes();
chargerRecettes();
setInterval(chargerRecettes, 5 * 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) chargerRecettes(); });
