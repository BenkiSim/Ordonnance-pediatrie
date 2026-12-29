// Export des bases Notion du module (Pathologies, Médicaments et matériel, Examens, Packs)
// vers data/medicaments.json. Lancé par l'automatisation GitHub (.github/workflows/publier.yml).
// Le jeton est lu dans la variable d'environnement NOTION_TOKEN (secret du dépôt) :
// il ne doit jamais être écrit dans un fichier du dépôt.
//
// Usage local (facultatif) : NOTION_TOKEN=xxx node scripts/export-notion.mjs

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// Sources de données Notion (page "Ordonnances de pédiatrie générale et urgences" dans WikiPédiatrie).
const ID_PATHOLOGIES = process.env.NOTION_PATHOLOGIES_ID || "43419207-651b-8107-a401-000beb471ac0";
const ID_MEDICAMENTS = process.env.NOTION_MEDICAMENTS_ID || "43419207-651b-8117-ab6b-000b11c7861f";
const ID_EXAMENS = process.env.NOTION_EXAMENS_ID || "43419207-651b-8197-b35b-000bda2afb53";
const ID_PACKS = process.env.NOTION_PACKS_ID || "43419207-651b-814c-a02d-000ba43ef4df";
const VERSION_API = "2025-09-03";
const SORTIE = fileURLToPath(new URL("../data/medicaments.json", import.meta.url));
const AVERTISSEMENT = "Version de démonstration : toutes les lignes sont à valider par un pédiatre avant usage clinique. Doses, durées et remboursements à vérifier.";

// Correspondance entre les clés du JSON et les colonnes de la base Médicaments et matériel.
// Les colonnes de relation (Pathologies, Indications AMM, Lignes liées) sont traitées à part.
export const COLONNES_LIGNE = {
  nom: "Nom",
  molecule: "Molécule",
  famille: "Famille",
  situation: "Situation",
  ligne: "Ligne d'ordonnance",
  doseMgKg: "Dose mg/kg/jour",
  prises: "Prises par jour",
  concentration: "Concentration mg/mL",
  dosageUnitaire: "Dosage unitaire mg",
  arrondi: "Arrondi",
  mgParGraduation: "mg par graduation kg",
  pasGraduation: "Pas de graduation kg",
  graduationMin: "Graduation min kg",
  graduationMax: "Graduation max kg",
  avecMedicaments: "Sur l'ordonnance des médicaments",
  ajoutAuto: "Ajout automatique avec les lignes liées",
  cuillereMl: "Cuillère-mesure mL",
  cuillereGraduationMl: "Graduation cuillère mL",
  doseMax: "Dose max mg/jour",
  libelleMax: "Libellé dose max",
  duree: "Durée par défaut (jours)",
  durees: "Durées proposées",
  aideDuree: "Aide durée",
  poidsMin: "Poids min kg",
  poidsMax: "Poids max kg",
  ages: "Tranche d'âge",
  statutAMM: "Statut AMM",
  ageAMM: "Âge AMM",
  remboursement: "Remboursement",
  conditionsRemboursement: "Conditions de remboursement",
  conditions: "Conditions de prescription",
  mention: "Mention obligatoire",
  consignes: "Consignes de prise",
  bilan: "Bilan et suivi",
  source: "Source",
  statut: "Statut",
  aVerifier: "À vérifier",
};

const sansTirets = (id) => String(id).replace(/-/g, "");

// Valeur brute d'une propriété Notion (texte, nombre, sélection, liste ou identifiants de relation).
export function valeur(prop) {
  if (!prop) return null;
  switch (prop.type) {
    case "title":
    case "rich_text": {
      const t = (prop[prop.type] || []).map((r) => r.plain_text).join("").trim();
      return t || null;
    }
    case "select":
      return prop.select ? prop.select.name : null;
    case "multi_select":
      return (prop.multi_select || []).map((o) => o.name);
    case "number":
      return typeof prop.number === "number" ? prop.number : null;
    case "checkbox":
      return Boolean(prop.checkbox);
    case "relation":
      return (prop.relation || []).map((r) => sansTirets(r.id));
    default:
      return null;
  }
}

// "5, 10" ou "5 ; 10" -> [5, 10] (nombres positifs, sans doublon, triés).
export function lireDurees(texte) {
  if (Array.isArray(texte)) return texte;
  const n = String(texte || "").split(/[,;\s]+/).map((x) => Number(x.replace(",", "."))).filter((x) => x > 0);
  return [...new Set(n)].sort((a, b) => a - b);
}

// Texte sur plusieurs lignes : retours à la ligne normalisés, lignes vides retirées.
export function texteMultiligne(t) {
  if (!t) return null;
  const lignes = String(t).replace(/<br\s*\/?>/gi, "\n").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  return lignes.length ? lignes.join("\n") : null;
}

const vide = (v) => v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
// Retire les clés vides, comme dans le JSON écrit à la main.
function nettoyer(objet) {
  for (const k of Object.keys(objet)) if (vide(objet[k])) delete objet[k];
  return objet;
}
// Relation -> liste de noms ou d'identifiants, grâce à une table id de page -> valeur.
const traduire = (ids, table) => (ids || []).map((id) => table.get(sansTirets(id))).filter(Boolean);

// Page de la base Pathologies. Synonymes séparés par des points-virgules.
export function convertirPathologie(page) {
  const p = page.properties || {};
  const nom = valeur(p["Nom"]);
  if (!nom) return null;
  const synonymes = (valeur(p["Synonymes"]) || "").split(/[;\n]/).map((x) => x.trim()).filter(Boolean);
  const res = { nom, synonymes };
  const categories = valeur(p["Catégories"]);
  if (Array.isArray(categories) && categories.length) res.categories = categories;
  const conseils = texteMultiligne(valeur(p["Conseils détaillés"]));
  if (conseils) res.conseilsDetailles = conseils;
  return res;
}

// Page de la base Médicaments et matériel. t.pathologies : id -> nom ; t.lignes : id -> Identifiant.
// Lignes liées : réunion de la relation et de sa relation retour.
export function convertirLigne(page, t) {
  const p = page.properties || {};
  const l = { id: valeur(p["Identifiant"]) || sansTirets(page.id) };
  for (const [cle, colonne] of Object.entries(COLONNES_LIGNE)) l[cle] = valeur(p[colonne]);
  if (l.durees !== null) l.durees = lireDurees(l.durees);
  l.pathologies = traduire(valeur(p["Pathologies"]), t.pathologies);
  l.indicationsAMM = traduire(valeur(p["Indications AMM"]), t.pathologies);
  const liees = [...(valeur(p["Lignes liées"]) || []), ...(valeur(p["Lignes liées (retour)"]) || [])];
  l.liees = [...new Set(traduire(liees, t.lignes))].filter((id) => id !== l.id);
  if (!l.nom || !l.ligne) return null;
  if (l.avecMedicaments !== true) delete l.avecMedicaments;
  if (l.ajoutAuto !== true) delete l.ajoutAuto;
  nettoyer(l);
  // Champs toujours présents, attendus par le module.
  for (const [cle, defaut] of [["molecule", ""], ["ages", []], ["pathologies", []]]) if (!(cle in l)) l[cle] = defaut;
  return l;
}

// Page de la base Examens. Le nom du cadre diagnostique est ajouté en tête des pathologies.
export function convertirExamen(page, t) {
  const p = page.properties || {};
  const e = {
    id: valeur(p["Identifiant"]) || sansTirets(page.id),
    nom: valeur(p["Nom"]),
    type: valeur(p["Type"]) || "Autre examen",
    ligne: valeur(p["Ligne d'ordonnance"]),
    pathologies: traduire(valeur(p["Pathologies"]), t.pathologies),
    medicaments: traduire(valeur(p["Médicaments liés"]), t.lignes),
    ordre: valeur(p["Ordre"]),
    statut: valeur(p["Statut"]),
    groupe: valeur(p["Cadre diagnostique"]),
    situation: valeur(p["Situation"]),
    source: valeur(p["Source"]),
    aVerifier: valeur(p["À vérifier"]),
  };
  if (!e.nom || !e.ligne) return null;
  if (e.groupe && !e.pathologies.includes(e.groupe)) e.pathologies.unshift(e.groupe);
  return nettoyer(e);
}

// Page de la base Packs. t.examens : id -> Identifiant.
export function convertirPack(page, t) {
  const p = page.properties || {};
  const pack = {
    id: valeur(p["Identifiant"]) || sansTirets(page.id),
    nom: valeur(p["Nom"]),
    pathologies: traduire(valeur(p["Pathologie"]), t.pathologies),
    lignes: traduire(valeur(p["Lignes"]), t.lignes),
    examens: traduire(valeur(p["Examens"]), t.examens),
    ordre: valeur(p["Ordre"]),
    statut: valeur(p["Statut"]),
    notes: valeur(p["Notes"]),
  };
  if (!pack.nom || !(pack.lignes.length || pack.examens.length)) return null;
  return nettoyer(pack);
}

// Contrôles bloquants : un export incohérent n'écrase jamais les données publiées.
export function erreursExport(donnees) {
  const err = [];
  const doublons = (liste, quoi) => {
    const vus = new Set();
    for (const x of liste) {
      if (vus.has(x.id)) err.push(`${quoi} : identifiant en double "${x.id}"`);
      vus.add(x.id);
    }
  };
  if (!donnees.lignes.length) err.push("aucune ligne reçue de la base Médicaments et matériel");
  if (!donnees.pathologies.length) err.push("aucune pathologie reçue");
  if (donnees.lignes.length && !donnees.lignes.some((l) => (l.pathologies || []).length)) {
    err.push("aucune ligne n'est reliée à une pathologie (relation vide ou accès manquant)");
  }
  doublons(donnees.lignes, "Médicaments");
  doublons(donnees.examens, "Examens");
  doublons(donnees.packs, "Packs");
  return err;
}

const entetes = (jeton) => ({
  Authorization: `Bearer ${jeton}`,
  "Notion-Version": VERSION_API,
  "Content-Type": "application/json",
});

async function interroger(jeton, idSource) {
  const pages = [];
  let curseur;
  do {
    const rep = await fetch(`https://api.notion.com/v1/data_sources/${idSource}/query`, {
      method: "POST",
      headers: entetes(jeton),
      body: JSON.stringify(curseur ? { page_size: 100, start_cursor: curseur } : { page_size: 100 }),
    });
    if (!rep.ok) throw new Error(`Notion a répondu ${rep.status} : ${(await rep.text()).slice(0, 500)}`);
    const json = await rep.json();
    pages.push(...json.results);
    curseur = json.has_more ? json.next_cursor : undefined;
  } while (curseur);
  return pages.filter((pg) => !pg.in_trash && !pg.archived);
}

// Relation tronquée par l'API (plus de 25 éléments) : lecture complète, page par page.
async function relationComplete(jeton, idPage, idPropriete) {
  const ids = [];
  let curseur;
  do {
    const url = `https://api.notion.com/v1/pages/${idPage}/properties/${encodeURIComponent(idPropriete)}`
      + (curseur ? `?start_cursor=${encodeURIComponent(curseur)}` : "");
    const rep = await fetch(url, { headers: entetes(jeton) });
    if (!rep.ok) throw new Error(`Notion a répondu ${rep.status} sur une relation : ${(await rep.text()).slice(0, 300)}`);
    const json = await rep.json();
    for (const r of json.results || []) if (r.relation) ids.push({ id: r.relation.id });
    curseur = json.has_more ? json.next_cursor : undefined;
  } while (curseur);
  return ids;
}

async function completerRelations(jeton, pages) {
  for (const pg of pages) {
    for (const prop of Object.values(pg.properties || {})) {
      if (prop.type === "relation" && prop.has_more) {
        prop.relation = await relationComplete(jeton, pg.id, prop.id);
        prop.has_more = false;
      }
    }
  }
  return pages;
}

const parOrdre = (a, b) => (a.ordre ?? 999) - (b.ordre ?? 999) || a.nom.localeCompare(b.nom, "fr");

async function principal() {
  const jeton = process.env.NOTION_TOKEN;
  if (!jeton) {
    console.error("NOTION_TOKEN absent : export impossible.");
    process.exit(1);
  }
  const lire = async (id) => completerRelations(jeton, await interroger(jeton, id));
  const [pgPatho, pgLignes, pgExamens, pgPacks] = [await lire(ID_PATHOLOGIES), await lire(ID_MEDICAMENTS), await lire(ID_EXAMENS), await lire(ID_PACKS)];

  const identifiant = (pg) => valeur(pg.properties["Identifiant"]) || sansTirets(pg.id);
  const t = {
    pathologies: new Map(pgPatho.map((pg) => [sansTirets(pg.id), valeur(pg.properties["Nom"])]).filter(([, n]) => n)),
    lignes: new Map(pgLignes.map((pg) => [sansTirets(pg.id), identifiant(pg)])),
    examens: new Map(pgExamens.map((pg) => [sansTirets(pg.id), identifiant(pg)])),
  };
  const donnees = {
    pathologies: pgPatho.map(convertirPathologie).filter(Boolean).sort((a, b) => a.nom.localeCompare(b.nom, "fr")),
    lignes: pgLignes.map((pg) => convertirLigne(pg, t)).filter(Boolean)
      .sort((a, b) => String(a.famille).localeCompare(String(b.famille), "fr") || a.nom.localeCompare(b.nom, "fr")),
    examens: pgExamens.map((pg) => convertirExamen(pg, t)).filter(Boolean)
      .sort((a, b) => String(a.groupe || "~").localeCompare(String(b.groupe || "~"), "fr") || parOrdre(a, b)),
    packs: pgPacks.map((pg) => convertirPack(pg, t)).filter(Boolean).sort(parOrdre),
  };

  const erreurs = erreursExport(donnees);
  if (erreurs.length) {
    for (const e of erreurs) console.error("Erreur :", e);
    console.error("Fichier non modifié.");
    process.exit(1);
  }

  let ancien = null;
  try {
    ancien = JSON.parse(await readFile(SORTIE, "utf8"));
  } catch {
    /* premier export */
  }
  const inchange = ancien && ["pathologies", "lignes", "examens", "packs"]
    .every((k) => JSON.stringify(ancien[k] || []) === JSON.stringify(donnees[k]));
  if (inchange) {
    console.log(`Aucun changement (${donnees.lignes.length} lignes).`);
    return;
  }
  const sortie = {
    misAJour: new Date().toISOString().slice(0, 10),
    avertissement: (ancien && ancien.avertissement) || AVERTISSEMENT,
    source: "Notion, WikiPédiatrie : Ordonnances de pédiatrie générale et urgences",
    ...donnees,
  };
  await writeFile(SORTIE, JSON.stringify(sortie, null, 2) + "\n", "utf8");
  console.log(`${donnees.lignes.length} lignes, ${donnees.pathologies.length} pathologies, ${donnees.examens.length} examens et ${donnees.packs.length} packs exportés vers data/medicaments.json.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  principal().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
