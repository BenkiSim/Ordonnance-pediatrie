// Tests du module : calcul au poids, durée des traitements, ordre et format des lignes, mentions,
// matériel, examens par cadre diagnostique, certificats, fiches, et contrôle des données publiées.
// Lancer : node tests/run-tests.mjs
// Exécutés automatiquement sur chaque push et avant chaque publication : un test en échec bloque la mise en ligne.

import { readFile, access } from "node:fs/promises";
import vm from "node:vm";
import assert from "node:assert/strict";

const racine = new URL("..", import.meta.url);
const lire = (chemin) => readFile(new URL(chemin, racine), "utf8");
const html = await lire("index.html");
const debut = html.indexOf("// === LOGIQUE DEBUT ===");
const fin = html.indexOf("// === LOGIQUE FIN ===");
assert.ok(debut > 0 && fin > debut, "Marqueurs LOGIQUE DEBUT / FIN introuvables dans index.html");
const ctx = {};
vm.createContext(ctx);
const NOMS = ["arrondirAuPas", "calculerDose", "genererTexteLigne", "construireOrdonnance", "comparerLignes", "formatMg", "lirePoids",
  "descriptionCalcul", "filtrerAge", "ammDansContexte", "indexPathologies", "rechercherPathologies", "memeNom", "indexLiees",
  "cleProduit", "groupesAnalyses", "lignesDuPack", "regleRemboursement", "localisationsPossibles", "localiser", "mentionsRemboursement", "ligneCatalogue", "texteSoins", "posologieUsuelle", "rappelDuree", "analysesExamen", "listeAnalyses", "libelleExamen", "groupesProduits", "classerFiches", "construireExamens", "formaterBilan", "examensProposes", "cadresBilans", "fichesConseils", "fichesPdfValides",
  "fichesPdfChoisies", "htmlFiche", "fusionnerEdition", "nomAffiche", "surfaceCorporelle", "aDuree", "optionsDuree", "dureeChoisie",
  "remplacerJours", "dureeLigneJours", "texteDuree", "genererCertificat", "ajouterJours", "formatDate", "lireDateISO", "estMateriel", "aBesoinDuPoids", "filtrerPoids",
  "lignesARetirer", "pathologiesParCategorie", "rechercherLignes", "lignesParFamille", "aGraduationKg", "dosePoids",
  "mesureChoisie", "texteCuillere", "volumeSeringue", "ageEnMois", "trancheAge", "bornesAgeAMM", "statutAge",
  "lignesAjouteesAuto", "lignesARetirerAvec", "pointsDuTexte", "TITRE_CONSEILS", "MENTION_HORS_AMM", "PREFIXE_CONSIGNES", "NOMS_UNITES", "GROUPES_BIOLOGIE", "TYPES_EXAMENS"];
vm.runInContext(html.slice(debut, fin) + "\n;globalThis.__ = { " + NOMS.join(", ") + " };", ctx);
const M = ctx.__;

let n = 0;
const echecs = [];
function test(nom, fn) {
  n++;
  try { fn(); } catch (e) { echecs.push(nom + "\n   " + e.message); }
}

// ---------- Lignes de test (indépendantes des données publiées) ----------
const F = {
  amox: { id: "amox", nom: "Amoxicilline, OMA", molecule: "amoxicilline", famille: "1. Anti-infectieux", situation: "Traitement de base",
    ligne: "Clamoxyl 500 mg/5 mL (amoxicilline) poudre pour suspension buvable : {mL} mL matin et soir pendant {jours} jours",
    doseMgKg: 80, prises: 2, concentration: 100, arrondi: 0.5, doseMax: 3000, durees: [5, 10], statutAMM: "AMM", statut: "Validée" },
  amox6: { id: "amox6", nom: "Amoxicilline, angine", molecule: "amoxicilline", famille: "1. Anti-infectieux", situation: "Traitement de base",
    ligne: "Clamoxyl 500 mg/5 mL (amoxicilline) poudre pour suspension buvable : {mL} mL matin et soir pendant {jours} jours",
    doseMgKg: 50, prises: 2, concentration: 100, arrondi: 0.5, doseMax: 2000, duree: 6, durees: [6], statutAMM: "AMM", statut: "Validée" },
  para: { id: "para", nom: "Paracétamol", molecule: "paracétamol", famille: "2. Antalgiques et antipyrétiques", situation: "Traitement de base",
    ligne: "Doliprane 2,4 % (paracétamol) suspension buvable : 1 dose-poids toutes les 6 heures si fièvre", statutAMM: "AMM", statut: "Validée" },
  ventoline: { id: "vento", nom: "Salbutamol", molecule: "salbutamol", famille: "3. Respiratoire et anti-allergiques", situation: "Traitement de base",
    ligne: "Ventoline 100 microgrammes par dose (salbutamol) : {unités} bouffées 4 à 6 fois par jour, à poursuivre {jours} jours après la disparition des signes",
    doseMgKg: 0.05, prises: 1, dosageUnitaire: 0.1, arrondi: 1, doseMax: 1, libelleMax: "10 bouffées par prise", duree: 4, statutAMM: "AMM", statut: "Validée" },
  orthese: { id: "orth", nom: "Orthèse de cheville", molecule: "", famille: "7. Matériel et dispositifs", situation: "Traitement de base",
    ligne: "Orthèse stabilisatrice de cheville, côté [droit ou gauche] : à porter pendant {jours} jours", duree: 10, durees: [7, 10, 14], statut: "Validée" },
  conseil: { id: "cs", nom: "Conseil", molecule: "", famille: "8. Conseils", situation: "Traitement de base", ligne: "Boire souvent", statut: "Validée" },
  aerius: { id: "aer", nom: "Desloratadine", molecule: "desloratadine", famille: "3. Respiratoire et anti-allergiques", situation: "Traitement de base",
    ligne: "Aerius 0,5 mg/mL (desloratadine) solution buvable : 2,5 mL une fois par jour pendant {jours} jours", durees: [3, 5],
    statutAMM: "AMM selon l indication", indicationsAMM: ["Urticaire aiguë"], statut: "Validée" },
};
const ord = (sel, poids, options) => M.construireOrdonnance(sel, poids, options);

// ---------- Calcul au poids ----------
test("Calcul au poids : amoxicilline 80 mg/kg/j en 2 prises, 10 kg = 4 mL", () => {
  const c = M.calculerDose(F.amox, 10);
  assert.equal(c.ok, true);
  assert.equal(c.quantite, 4);
  assert.equal(c.mgFinal, 400);
  assert.equal(c.plafonne, false);
});
test("Calcul au poids : plafond respecté (amoxicilline 80 mg/kg/j, 50 kg : 1500 mg par prise = 15 mL)", () => {
  const c = M.calculerDose(F.amox, 50);
  assert.equal(c.plafonne, true);
  assert.equal(c.quantite, 15);
  assert.ok(c.mgFinal <= 1500);
});
test("Calcul au poids : arrondi au pas, égalité vers le bas, jamais au-dessus de la dose maximale", () => {
  assert.equal(M.arrondirAuPas(2.25, 0.5), 2);
  assert.equal(M.arrondirAuPas(2.26, 0.5), 2.5);
  assert.equal(M.arrondirAuPas(7.5, 1), 7);
  const c = M.calculerDose(F.amox6, 41);
  assert.ok(c.mgFinal <= 1000 + 1e-9, "dose par prise au-dessus du plafond");
});
test("Calcul au poids : poids absent, hors bornes ou illisible", () => {
  assert.equal(M.calculerDose(F.amox, null).ok, false);
  assert.equal(M.calculerDose(F.amox, 0.2).ok, false);
  assert.equal(M.calculerDose(F.amox, 200).ok, false);
  assert.ok(Number.isNaN(M.lirePoids("abc")));
  assert.equal(M.lirePoids("12,5"), 12.5);
  assert.equal(M.lirePoids(""), null);
  assert.equal(M.calculerDose(F.para, 10), null, "ligne sans marqueur : pas de calcul");
});
test("Ventoline : 1 bouffée par 2 kg, au plus 10 bouffées, accord du nom", () => {
  assert.equal(M.genererTexteLigne(F.ventoline, M.calculerDose(F.ventoline, 12)).split(" : ")[1].split(" 4 à 6")[0], "6 bouffées");
  const c30 = M.calculerDose(F.ventoline, 30);
  assert.equal(c30.quantite, 10);
  assert.equal(c30.plafonne, true);
  assert.ok(/10 bouffées 4 à 6/.test(M.genererTexteLigne(F.ventoline, c30)));
  const c3 = M.calculerDose(F.ventoline, 3);
  assert.ok(/: 1 bouffée 4 à 6/.test(M.genererTexteLigne(F.ventoline, c3)), "singulier attendu");
  const r = ord([F.ventoline], 30);
  assert.ok(r.alertes.some((a) => /10 bouffées par prise/.test(a.texte)), "libellé de dose maximale attendu");
  assert.ok(!r.alertes.some((a) => /mg par jour/.test(a.texte)));
});
test("Accord au pluriel d'un nom accentué : 2 comprimés, 1 comprimé", () => {
  const l = { ligne: "{unités} comprimé 3 fois par jour" };
  assert.equal(M.genererTexteLigne(l, { ok: true, quantite: 2 }), "2 comprimés 3 fois par jour");
  assert.equal(M.genererTexteLigne(l, { ok: true, quantite: 1 }), "1 comprimé 3 fois par jour");
});

test("Alertes d'écart d'arrondi (10 % et 25 %)", () => {
  const vento = ord([F.ventoline], 2.5).alertes; // 1,25 bouffée -> 1 : écart 20 %
  assert.ok(vento.some((a) => a.niveau === "attention" && /s'écarte de 20 %/.test(a.texte)));
  const fort = ord([F.ventoline], 1).alertes; // 0,5 -> minimum 1 : écart 100 %
  assert.ok(fort.some((a) => a.niveau === "erreur" && /s'écarte/.test(a.texte)));
});
test("Poids requis : doses remplacées par ? et alerte", () => {
  const r = ord([F.amox], null, { durees: { amox: 5 } });
  assert.ok(/ \? mL matin et soir/.test(r.texte));
  assert.ok(r.alertes.some((a) => a.niveau === "erreur" && /Poids requis/.test(a.texte)));
});
test("Surface corporelle (Costeff)", () => {
  assert.equal(Number(M.surfaceCorporelle(10).toFixed(3)), 0.47);
  assert.equal(M.surfaceCorporelle(0), null);
});

// ---------- Durée des traitements ----------
test("Durée : remplacement de {jours} avec accord", () => {
  assert.equal(M.remplacerJours("pendant {jours} jours", 1), "pendant 1 jour");
  assert.equal(M.remplacerJours("pendant {jours} jours", 10), "pendant 10 jours");
  assert.equal(M.remplacerJours("pendant {jours} jours", null), "pendant ? jours");
  assert.equal(M.remplacerJours("à poursuivre {jours} jours après", 4), "à poursuivre 4 jours après");
});
test("Durée : valeur par défaut de la ligne, puis choix du prescripteur", () => {
  assert.equal(M.dureeChoisie(F.amox6, {}), 6);
  assert.equal(M.dureeChoisie(F.amox6, { amox6: 3 }), 3);
  assert.equal(M.dureeChoisie(F.amox, {}), null);
  assert.ok(/pendant 6 jours$/.test(ord([F.amox6], 20).texte));
  assert.ok(/pendant 10 jours$/.test(ord([F.amox], 20, { durees: { amox: 10 } }).texte));
});
test("Durée : options proposées, triées, sans doublon, avec la durée par défaut", () => {
  assert.deepEqual(Array.from(M.optionsDuree(F.amox)), [5, 10]);
  assert.deepEqual(Array.from(M.optionsDuree({ duree: 4 })), [3, 4, 5, 7, 10, 14]);
  assert.deepEqual(Array.from(M.optionsDuree({ durees: [10, 5], duree: 7 })), [5, 7, 10]);
});
test("Durée : absente = erreur bloquante, hors propositions = information", () => {
  const r = ord([F.amox], 10);
  assert.ok(/pendant \? jours/.test(r.texte));
  assert.ok(r.alertes.some((a) => a.niveau === "erreur" && /Durée de traitement à choisir : Amoxicilline, OMA/.test(a.texte)));
  const r2 = ord([F.amox], 10, { durees: { amox: 7 } });
  assert.ok(!r2.alertes.some((a) => /Durée de traitement à choisir/.test(a.texte)));
  assert.ok(r2.alertes.some((a) => a.niveau === "info" && /Durée différente des durées proposées/.test(a.texte)));
});
test("Durée : comparaison avec la durée globale (QSP)", () => {
  assert.equal(M.dureeLigneJours({ ligne: "pendant 10 jours" }), 10);
  assert.equal(M.texteDuree(3), "QSP 3 mois");
  const long = Object.assign({}, F.amox6, { id: "long", duree: 45 });
  const r = ord([long], 20, { duree: 1 });
  assert.ok(r.alertes.some((a) => /supérieure à la durée de l'ordonnance/.test(a.texte)));
  assert.ok(/QSP 1 mois$/.test(r.texte));
});

// ---------- Format et ordre ----------
test("Ordre par famille, conseils en fin d'ordonnance", () => {
  const r = ord([F.conseil, F.para, F.amox6], 20);
  const lignes = r.texte.split("\n");
  assert.ok(lignes[0].startsWith("- Clamoxyl"));
  assert.equal(lignes[1], "", "ligne vide entre deux médicaments");
  assert.ok(lignes[2].startsWith("- Doliprane"));
  assert.equal(lignes[4], M.TITRE_CONSEILS);
  assert.equal(lignes[5], "- Boire souvent");
  const serre = ord([F.para, F.amox6], 20, { espacer: false }).texte.split("\n");
  assert.ok(serre[1].startsWith("- Doliprane"));
});
test("Ordre logique : cause (anti-infectieux, respiratoire, corticoïdes) avant antalgiques, base avant alternative", () => {
  const cortico = { id: "pred", nom: "Prednisolone", molecule: "prednisolone", famille: "4. Corticoïdes", situation: "Traitement de base", ligne: "Solupred", statut: "Validée" };
  const r = ord([F.para, cortico, F.ventoline, F.amox6], 20, { espacer: false });
  const debut = r.texte.split("\n").map((x) => x.slice(2, 8));
  assert.deepEqual(debut.slice(0, 4), ["Clamox", "Ventol", "Solupr", "Dolipr"]);
  const alt = Object.assign({}, F.amox, { id: "alt", nom: "A alternative", situation: "Alternative", ligne: "Alternative" });
  assert.ok(M.comparerLignes(F.amox6, alt) < 0);
});
test("Seringue graduée en kg : dose-poids sans poids requis, remplissages, plafond, mL sous la plage", () => {
  const doli = { id: "doli", nom: "Paracétamol", famille: "2. Antalgiques et antipyrétiques", ligne: "Doliprane 2,4 % : {mL} mL toutes les 6 heures",
    doseMgKg: 60, prises: 4, concentration: 24, mgParGraduation: 15, pasGraduation: 0.5, graduationMax: 13 };
  assert.equal(M.dosePoids(doli), 1);
  assert.equal(M.genererTexteLigne(doli, M.calculerDose(doli, 8.3)), "Doliprane 2,4 % : 1 dose-poids toutes les 6 heures");
  const sans = ord([doli], null);
  assert.ok(sans.texte.includes("1 dose-poids toutes les 6 heures"));
  assert.ok(!sans.alertes.some((a) => /Poids requis/.test(a.texte)), "pas de poids requis pour une dose-poids");
  const c2 = M.calculerDose(doli, 15);
  assert.deepEqual(Array.from(c2.remplissages), [13, 2]);
  assert.equal(M.genererTexteLigne(doli, c2), "Doliprane 2,4 % : 1 dose-poids (seringue remplie jusqu'à 13 kg, puis jusqu'à 2 kg) toutes les 6 heures");
  const aug = { id: "aug", nom: "Augmentin", famille: "1. Anti-infectieux", ligne: "Augmentin : {mL} mL matin et soir", doseMgKg: 80, prises: 2, doseMax: 3000,
    concentration: 100, mgParGraduation: 26.7, graduationMax: 30 };
  assert.equal(M.genererTexteLigne(aug, null), "Augmentin : 1,5 dose-poids matin et soir");
  const orelox = { id: "o", nom: "Cefpodoxime", famille: "1. Anti-infectieux", ligne: "Orelox : {mL} mL matin et soir", doseMgKg: 8, prises: 2,
    concentration: 8, mgParGraduation: 4, graduationMin: 5, graduationMax: 25 };
  const c3 = M.calculerDose(orelox, 4);
  assert.equal(c3.unite, "mL", "sous la plage de la seringue : retour aux mL");
  assert.equal(M.genererTexteLigne(orelox, c3), "Orelox : 2 mL matin et soir");
  const azi = { id: "a", nom: "Azithromycine", famille: "1. Anti-infectieux", ligne: "Zithromax : {mL} mL", doseMgKg: 20, prises: 1, doseMax: 500,
    concentration: 40, mgParGraduation: 20, pasGraduation: 0.5, graduationMax: 25 };
  const c4 = M.calculerDose(azi, 40);
  assert.equal(c4.quantite, 25, "plafond de 500 mg = graduation 25 kg");
  assert.equal(M.genererTexteLigne(azi, c4), "Zithromax : la dose « 25 kg » de la seringue graduée en kg (dose maximale)");
  assert.equal(M.dosePoids({ doseMgKg: 50, prises: 2, concentration: 100, mgParGraduation: 26.7 }), null, "pas de dose-poids si le rapport n'est pas simple");
});
test("Volumes : arrondi au mL entier au-delà de 10 mL", () => {
  const c = M.calculerDose(F.amox, 34);
  assert.equal(c.pas, 1);
  assert.equal(c.quantite % 1, 0);
  assert.equal(M.calculerDose(F.amox, 10).pas, 0.5);
});
test("Matériel marqué « sur l'ordonnance des médicaments » : pas de bloc séparé", () => {
  const ch = Object.assign({}, F.orthese, { id: "ch", nom: "Chambre", ligne: "Chambre d'inhalation avec masque", avecMedicaments: true });
  const r = ord([ch, F.ventoline], 20);
  assert.equal(r.texteMateriel, "");
  assert.ok(r.texte.includes("Chambre d'inhalation"));
});
test("Recherche de médicament par nom commercial et rangement par famille", () => {
  const r = M.rechercherLignes([F.para, F.amox6, F.ventoline], "doliprane");
  assert.equal(r.length, 1);
  assert.equal(r[0].id, "para");
  assert.deepEqual(Array.from(M.lignesParFamille([F.para, F.amox6]), (g) => g.famille), ["1. Anti-infectieux", "2. Antalgiques et antipyrétiques"]);
});
test("Regroupement d'un même produit en une ligne", () => {
  const r = ord([F.amox6, F.amox], 20, { durees: { amox: 10 } });
  assert.equal(r.texte.split("\n").filter((l) => l.startsWith("- Clamoxyl")).length, 1);
  assert.ok(r.alertes.some((a) => /regroupée en une seule ligne/.test(a.texte)));
});
test("Matériel : bloc séparé par défaut, réintégré si l'option est désactivée", () => {
  const r = ord([F.orthese, F.para], 20);
  assert.ok(!/Orthèse/.test(r.texte));
  assert.ok(/^- Orthèse stabilisatrice de cheville, côté \[droit ou gauche\] : à porter pendant 10 jours$/.test(r.texteMateriel));
  const r2 = ord([F.orthese, F.para], 20, { separerMateriel: false });
  assert.equal(r2.texteMateriel, "");
  assert.ok(/Orthèse/.test(r2.texte));
  const r3 = ord([F.orthese], 20, { duree: 3 });
  assert.ok(!/QSP/.test(r3.texteMateriel), "pas de QSP sur le matériel");
  assert.equal(M.estMateriel(F.orthese), true);
});
test("Précautions : jamais répétées pour un même médicament", () => {
  const compte = (t, x) => t.toLowerCase().split(x.toLowerCase()).length - 1;
  const v = (id, consignes, extra) => Object.assign({}, F.ventoline, { id, consignes }, extra);
  const a = v("va", "Au plus 10 bouffées par prise ; consulter si reprise avant 4 heures.");
  const b = v("vb", "Toujours avec la chambre ; consulter si reprise avant 4 heures.");
  // Même produit, deux indications : une seule ligne de précautions, sans phrase répétée.
  assert.ok(ord([a, b], 20).texte.includes("\n" + M.PREFIXE_CONSIGNES
    + "Au plus 10 bouffées par prise ; consulter si reprise avant 4 heures. Toujours avec la chambre."));
  assert.equal(compte(ord([a, b], 20).texte, M.PREFIXE_CONSIGNES), 1);
  // Même molécule, présentation différente : la seconde ligne ne garde que ce qui est nouveau.
  const autre = { ligne: "Ventoline avec chambre (salbutamol) : 2 bouffées si gêne" };
  const t = ord([a, Object.assign({}, b, autre)], 20).texte;
  assert.equal(compte(t, "consulter si reprise avant 4 heures"), 1);
  assert.equal(compte(t, "Toujours avec la chambre."), 1);
  assert.equal(compte(ord([a, v("vc", a.consignes, autre)], 20).texte, M.PREFIXE_CONSIGNES), 1);
  // Molécules différentes : chaque médicament garde sa précaution.
  const p = Object.assign({}, F.para, { consignes: a.consignes });
  assert.equal(compte(ord([a, p], 20).texte, M.PREFIXE_CONSIGNES + a.consignes), 2);
});
test("Précautions préfixées sous la ligne, désactivables", () => {
  const l = Object.assign({}, F.para, { consignes: "À prendre au cours d'un repas." });
  assert.ok(ord([l], 20).texte.includes("\n" + M.PREFIXE_CONSIGNES + "À prendre au cours d'un repas."));
  assert.ok(!ord([l], 20, { consignes: false }).texte.includes(M.PREFIXE_CONSIGNES));
});
test("AMM selon l'indication : hors AMM dans la varicelle, mention non écrite par défaut", () => {
  const varicelle = Object.assign({}, F.aerius, { contexte: "Varicelle" });
  assert.equal(M.ammDansContexte(varicelle).horsIndication, true);
  assert.equal(M.ammDansContexte(Object.assign({}, F.aerius, { contexte: "Urticaire aiguë" })).statut, "AMM");
  const r = ord([varicelle], 15, { durees: { aer: 3 } });
  assert.ok(!r.texte.includes(M.MENTION_HORS_AMM));
  assert.ok(r.alertes.some((a) => /non écrite sur l'ordonnance/.test(a.texte)));
  const r2 = ord([varicelle], 15, { durees: { aer: 3 }, mentionHorsAMM: true });
  assert.ok(r2.texte.includes("\n" + M.MENTION_HORS_AMM));
});
test("Lignes liées : alerte si l'une manque", () => {
  const v = Object.assign({}, F.ventoline, { liees: ["chambre"] });
  const r = ord([v], 20, { nomsParId: new Map([["chambre", "Chambre d'inhalation"]]) });
  assert.ok(r.alertes.some((a) => /à prescrire avec Chambre d'inhalation/.test(a.texte)));
  const liees = M.indexLiees([{ id: "a", liees: ["b"] }, { id: "b" }]);
  assert.ok(liees.get("b").has("a"));
});
test("Même molécule dans deux produits différents : alerte", () => {
  const cp = { id: "cp", nom: "Amoxicilline 1 g", molecule: "amoxicilline", famille: "1. Anti-infectieux", ligne: "Amoxicilline 1 g comprimé : 1 comprimé matin et soir", statut: "Validée" };
  assert.ok(ord([cp, F.amox6], 20).alertes.some((a) => /Même molécule \(amoxicilline\)/.test(a.texte)));
});
test("Nom affiché : DCI puis nom commercial", () => {
  assert.equal(M.nomAffiche({ nom: "Amoxicilline, OMA", ligne: F.amox.ligne, famille: "1. Anti-infectieux" }), "Amoxicilline (Clamoxyl 500 mg/5 mL), OMA");
  assert.equal(M.nomAffiche(F.orthese), "Orthèse de cheville");
});
test("Texte modifié à la main : report d'une ligne ajoutée ou retirée", () => {
  assert.equal(M.fusionnerEdition("a\nb", "a\nb\nc", "a modifié\nb"), "a modifié\nb\nc");
  assert.equal(M.fusionnerEdition("a\nb\nc", "a\nc", "a\nb\nc ajout"), "a\nc ajout");
});

// ---------- Recherche ----------
test("Recherche par nom et par synonyme", () => {
  const index = M.indexPathologies([{ pathologies: ["Angine"] }], [{ nom: "Angine", synonymes: ["scarlatine"] }, { nom: "Otite moyenne aiguë purulente", synonymes: ["OMA"] }], []);
  assert.equal(M.rechercherPathologies(index, "scarl")[0].nom, "Angine");
  assert.equal(M.rechercherPathologies(index, "oma")[0].nom, "Otite moyenne aiguë purulente");
  assert.equal(M.rechercherPathologies(index, "angine", ["Angine"]).length, 0);
});
test("Filtre par tranche d'âge", () => {
  assert.equal(M.filtrerAge({ ages: ["Adolescent"] }, "Nourrisson"), false);
  assert.equal(M.filtrerAge({ ages: [] }, "Nourrisson"), true);
  assert.equal(M.filtrerAge({ ages: ["Nourrisson"] }, ""), true);
});

test("Filtre par poids : bornes inclusives, sans effet sans poids valide", () => {
  const l = { poidsMin: 3, poidsMax: 26 };
  assert.equal(M.filtrerPoids(l, 12), true);
  assert.equal(M.filtrerPoids(l, 26), true);
  assert.equal(M.filtrerPoids(l, 30), false);
  assert.equal(M.filtrerPoids(l, 2), false);
  assert.equal(M.filtrerPoids(l, null), true);
  assert.equal(M.filtrerPoids(l, NaN), true);
  assert.equal(M.filtrerPoids({}, 80), true);
});

// ---------- Examens ----------
test("Bilan sanguin : une ligne par groupe, dans l'ordre médical", () => {
  const l = M.formaterBilan("Prélèvement sanguin : CRP, NFS, LDH, test de Coombs direct, 2 hémocultures, CPK, bêta-HCG (adolescente)");
  assert.deepEqual(Array.from(l), ["Prélèvement sanguin :", "- NFS", "- test de Coombs direct",
    "- CRP", "- LDH", "- CPK", "- 2 hémocultures", "- bêta-HCG (adolescente)"]);
});
test("Examens : un bloc par type, prélèvements sanguins fusionnés", () => {
  const e = [
    { id: "1", type: "Biologie", ligne: "Prélèvement sanguin : NFS, CRP", ordre: 10 },
    { id: "2", type: "Biologie", ligne: "Prélèvement sanguin : CRP, ionogramme sanguin", ordre: 11 },
    { id: "3", type: "Biologie", ligne: "Bandelette urinaire et ECBU", ordre: 20 },
    { id: "4", type: "Imagerie", ligne: "Radiographie de thorax de face", ordre: 60 },
    { id: "5", type: "Kinésithérapie", ligne: "Rééducation de la cheville", ordre: 80 },
  ];
  const b = M.construireExamens(e);
  assert.deepEqual(Array.from(b, (x) => x.type), ["Biologie", "Imagerie", "Kinésithérapie"]);
  assert.equal(b[0].texte, "Prélèvement sanguin :\n- NFS\n- CRP\n- ionogramme sanguin\n- Bandelette urinaire et ECBU");
  assert.equal(b[1].texte, "- Radiographie de thorax de face");
});
test("Analyses : sans motif, les conditionnelles ne sont pas ajoutées d'office", () => {
  const e = { type: "Biologie", ligne: "Prélèvement sanguin : NFS, hémoculture (avant 3 mois ou signes de gravité), bilirubine totale et libre (et conjuguée)" };
  const a = M.analysesExamen(e);
  assert.deepEqual(Array.from(a.directes), ["NFS", "bilirubine totale et libre (et conjuguée)"]);
  assert.equal(a.conditionnelles[0].nom, "hémoculture");
  assert.equal(M.libelleExamen(e), "NFS, bilirubine totale et libre (et conjuguée)");
  assert.equal(M.libelleExamen({ type: "Imagerie", ligne: "Échographie de hanche" }), "Échographie de hanche");
});
test("Recherche : une seule entrée par molécule", () => {
  const l = [{ id: "a", molecule: "amoxicilline", nom: "A", ligne: "Clamoxyl 500 mg (amoxicilline) : x" },
    { id: "b", molecule: "amoxicilline", nom: "B", ligne: "Amoxicilline 1 g comprimé : x" },
    { id: "c", molecule: "salbutamol", nom: "Ventoline", ligne: "Ventoline : x" }];
  const g = M.groupesProduits(l);
  assert.deepEqual(Array.from(g, (x) => x.lignes.length), [2, 1]);
  assert.equal(g[0].nom, "Amoxicilline (Clamoxyl)");
});
test("Fiches : rangées par rubrique et filtrables", () => {
  const index = [{ nom: "Balanite", categories: ["Néphrologie et urologie"], synonymes: ["gland"], conseilsDetailles: "- Un conseil." }];
  const pdf = [{ titre: "Plâtre", fichier: "p.pdf", categorie: "Traumatologie et plaies" }];
  assert.deepEqual(Array.from(M.classerFiches(index, pdf, ""), (g) => g.categorie), ["Néphrologie et urologie", "Traumatologie et plaies"]);
  assert.deepEqual(Array.from(M.classerFiches(index, pdf, "gland"), (g) => g.fiches[0].titre), ["Balanite"]);
  const remplace = [{ titre: "Bains", fichier: "b.pdf", categorie: "Autres", source: "Trousseau", remplace: ["Balanite"] }];
  assert.deepEqual(Array.from(M.classerFiches(index, remplace, ""), (g) => g.fiches[0].titre), ["Bains"]);
  assert.equal(M.fichesConseils(["Balanite"], index, remplace).length, 0);
});
test("Imagerie : côté accordé, ou à compléter", () => {
  const f = { ligne: "Radiographie de la cheville {cote}", cote: "f" }, m = { ligne: "Radiographie du genou {cote}", cote: "m" };
  assert.equal(M.ligneCatalogue(f, "droite"), "Radiographie de la cheville droite");
  assert.equal(M.ligneCatalogue(m, "droite"), "Radiographie du genou droit");
  assert.equal(M.ligneCatalogue(m, "gauche"), "Radiographie du genou gauche");
  assert.equal(M.ligneCatalogue(m), "Radiographie du genou [droit ou gauche]");
});
test("Posologie usuelle et rappel de durée courts", () => {
  assert.equal(M.posologieUsuelle({ doseMgKg: 60, prises: 4, doseMax: 4000 }).startsWith("60 mg/kg/jour en 4 prises, soit 15 mg/kg par prise ; maximum "), true);
  assert.equal(M.posologieUsuelle({}), "");
  assert.equal(M.rappelDuree({ contexte: "Cystite", aideDuree: "5 jours (Trousseau nov. 2026)", source: "Protocoles des urgences pédiatriques de Trousseau (nov. 2026)" }),
    "Cystite · 5 jours · Trousseau");
});
test("Cadres diagnostiques : regroupement par groupe", () => {
  const c = M.cadresBilans([{ id: "a", groupe: "Sepsis" }, { id: "b", groupe: "Anémie" }, { id: "c", groupe: "Sepsis" }, { id: "d" }]);
  assert.deepEqual(Array.from(c, (x) => x.nom), ["Anémie", "Sepsis"]);
  assert.equal(c[1].examens.length, 2);
});
test("Examens proposés avec les traitements cochés", () => {
  const p = M.examensProposes([{ id: "e1", medicaments: ["m1"] }, { id: "e2", medicaments: ["m2"] }], new Set(["m1"]), new Set());
  assert.deepEqual(p.map((x) => x.id), ["e1"]);
});

// ---------- Certificats ----------
const cert = { id: "c", texte: "Enfant [nom], {jours}, du {debut} au {fin}, en {collectivite}. Fait le {date}.",
  champs: [{ cle: "debut", libelle: "Du", type: "date", defaut: "aujourd'hui" }, { cle: "jours", libelle: "Durée", type: "jours" },
    { cle: "collectivite", libelle: "Collectivité", type: "choix", defaut: "école" }] };
test("Certificats : dates, durée accordée, dernier jour inclus", () => {
  assert.equal(M.genererCertificat(cert, { jours: 3 }, "2026-12-30"), "Enfant [nom], 3 jours, du 30/12/2026 au 01/01/2027, en école. Fait le 30/12/2026.");
  assert.equal(M.genererCertificat(cert, { jours: 1, debut: "2026-02-28" }, "2026-02-27"), "Enfant [nom], 1 jour, du 28/02/2026 au 28/02/2026, en école. Fait le 27/02/2026.");
  assert.equal(M.genererCertificat(cert, { collectivite: "crèche" }, "2026-01-05"), "Enfant [nom], [Durée], du 05/01/2026 au [date de fin], en crèche. Fait le 05/01/2026.");
  assert.equal(M.formatDate(M.ajouterJours("2024-02-28", 1)), "29/02/2024");
  assert.equal(M.lireDateISO("2026-02-30"), null);
});

// ---------- Fiches ----------
test("Fiches : texte et PDF, noms de fichiers sûrs", () => {
  const index = M.indexPathologies([], [{ nom: "Fièvre", conseilsDetailles: "- Boire\n- Découvrir" }], []);
  const f = M.fichesConseils(["Fièvre", "Inconnue"], index);
  assert.equal(f.length, 1);
  assert.deepEqual(Array.from(f[0].consignes), ["Boire", "Découvrir"]);
  assert.ok(M.htmlFiche({ nom: "A<b>", consignes: ["x & y"] }).includes("A&lt;b&gt;") );
  const pdf = M.fichesPdfValides([{ titre: "A", fichier: "a.pdf" }, { titre: "B", fichier: "../b.pdf" }, { titre: "C", fichier: "c.doc" }, { fichier: "d.pdf" }]);
  assert.deepEqual(pdf.map((x) => x.titre), ["A"]);
  assert.deepEqual(M.fichesPdfChoisies(["fievre"], [{ titre: "F", fichier: "f.pdf", pathologies: ["Fièvre"] }]).map((x) => x.titre), ["F"]);
});

// ---------- Âge, cuillère-mesure, seringues, ajouts automatiques ----------
const amox = { id: "amox", nom: "Amoxicilline", molecule: "amoxicilline", famille: "1. Anti-infectieux",
  ligne: "Clamoxyl 500 mg/5 mL (amoxicilline) poudre pour suspension buvable : {mL} mL matin et soir pendant {jours} jours",
  doseMgKg: 80, prises: 2, concentration: 100, arrondi: 0.5, doseMax: 3000, duree: 5, cuillereMl: 5, cuillereGraduationMl: 2.5, statut: "Validée" };

test("Cuillère-mesure : dose arrondie à la demi-cuillère et texte", () => {
  const c = M.calculerDose(amox, 12.5, "cuillere");
  assert.equal(c.quantite, 1);
  assert.equal(c.mgFinal, 500);
  assert.ok(M.genererTexteLigne(amox, c, 5).includes(" : 1 cuillère-mesure (5 mL) matin et soir pendant 5 jours"));
  assert.equal(M.texteCuillere(1.5, 5), "1 cuillère-mesure et demie (7,5 mL)");
  assert.equal(M.texteCuillere(0.5, 5), "1/2 cuillère-mesure (2,5 mL)");
  assert.equal(M.texteCuillere(2, 5), "2 cuillères-mesure (10 mL)");
});

test("Cuillère-mesure : proposée si l'arrondi reste à 10 % au plus, sinon mL ; le choix l'emporte", () => {
  assert.equal(M.mesureChoisie(amox, 12.5, {}), "cuillere");
  assert.equal(M.mesureChoisie(amox, 9, {}), "mL");
  assert.equal(M.mesureChoisie(amox, 9, { amox: "cuillere" }), "cuillere");
  assert.equal(M.mesureChoisie(F.para, 12, {}), null);
});

test("Seringue graduée ajoutée pour les prises en mL, pas pour la cuillère", () => {
  const enMl = ord([amox], 9, { seringues: true, mesures: { amox: "mL" } }).texte;
  assert.ok(enMl.includes("Seringue pour administration orale (pipette) graduée de 5 mL : 1"), enMl);
  assert.ok(ord([amox], 20, { seringues: true, mesures: { amox: "mL" } }).texte.includes("graduée de 10 mL"));
  assert.ok(!ord([amox], 12.5, { seringues: true }).texte.includes("Seringue"));
});

test("Cuillère-mesure : la précaution sur la seringue est retirée", () => {
  const l = Object.assign({}, amox, { consignes: "Bien agiter. Mesurer la dose avec une seringue graduée en mL." });
  const t = ord([l], 12.5).texte;
  assert.ok(t.includes("Bien agiter.") && !/seringue graduée en mL/.test(t), t);
});

test("Âge : tranche, bornes de l'AMM et statut de la ligne", () => {
  assert.equal(M.trancheAge(M.ageEnMois("10", "jours")), "Nouveau-né");
  assert.equal(M.trancheAge(M.ageEnMois("18", "mois")), "Nourrisson");
  assert.equal(M.trancheAge(M.ageEnMois("3", "ans")), "Enfant");
  assert.equal(M.trancheAge(M.ageEnMois("12", "ans")), "Adolescent");
  assert.equal(M.ageEnMois("", "ans"), null);
  const b = (t) => { const r = M.bornesAgeAMM(t); return r && [r.min, r.max]; };
  assert.deepEqual(Array.from(b("dès 12 ans")), [144, null]);
  assert.deepEqual(Array.from(b("plus de 30 mois")), [30, null]);
  assert.deepEqual(Array.from(b("de 6 mois à 8 ans")), [6, 108]);
  assert.deepEqual(Array.from(b("moins de 3 ans (à vérifier)")), [0, 36]);
  assert.deepEqual(Array.from(b("dès le nouveau-né à terme")), [0, null]);
  assert.equal(b("à partir de 27 kg"), null);
  assert.equal(b("de 3 à 26 kg"), null);
  const l = { ageAMM: "dès 6 ans", ages: ["Enfant", "Adolescent"] };
  assert.equal(M.statutAge(l, 48).amm, true);
  assert.equal(M.statutAge(l, 96), null);
  assert.equal(M.statutAge({ ages: ["Adolescent"] }, 48).amm, false);
  assert.equal(M.statutAge(l, null), null);
});

test("Âge hors AMM : ligne prescrite avec une alerte", () => {
  const l = Object.assign({}, F.para, { ageAMM: "dès 6 ans" });
  assert.ok(ord([l], 14, { ageMois: 36 }).alertes.some((a) => /hors AMM à cet âge/.test(a.texte)));
});

test("Ajouts automatiques : le SRO ne coche pas le racécadotril, l'inverse oui", () => {
  const parId = new Map([["sro", { id: "sro", ajoutAuto: true }], ["rac", { id: "rac" }]]);
  const liees = M.indexLiees([{ id: "rac", liees: ["sro"] }, { id: "sro" }]);
  assert.deepEqual(Array.from(M.lignesAjouteesAuto("sro", parId, liees)), []);
  assert.deepEqual(Array.from(M.lignesAjouteesAuto("rac", parId, liees)), ["sro"]);
  const sel = new Map([["sro", null], ["rac", null]]);
  assert.deepEqual(Array.from(M.lignesARetirerAvec("rac", sel, parId, liees)), ["rac", "sro"]);
  assert.deepEqual(Array.from(M.lignesARetirerAvec("sro", sel, parId, liees)), ["sro"]);
});

test("Points à compléter : valeurs manquantes et espaces réservés, hors identité", () => {
  assert.equal(M.pointsDuTexte("- Amoxicilline : ? mL pendant ? jours").length, 1);
  assert.deepEqual(Array.from(M.pointsDuTexte("Attelle, côté [droit ou gauche]")), ["À préciser dans le texte : [droit ou gauche]"]);
  assert.equal(M.pointsDuTexte("Je soussigné [nom du médecin], [nom et prénom de l'enfant], [date de naissance]").length, 0);
  assert.ok(ord([Object.assign({}, amox, { duree: undefined })], 10).aCompleter.some((x) => x.startsWith("Durée à choisir")));
});

// ---------- Données publiées ----------
const donnees = JSON.parse(await lire("data/medicaments.json"));
const certificats = JSON.parse(await lire("data/certificats.json")).certificats;
const fiches = JSON.parse(await lire("fiches/fiches.json")).fiches;
const catalogue = JSON.parse(await lire("data/examens-courants.json"));
const ids = new Set(donnees.lignes.map((l) => l.id));
const nomsPathologies = new Set(donnees.pathologies.map((p) => p.nom));
const groupes = new Set(donnees.examens.map((e) => e.groupe).filter(Boolean));

test("Données : identifiants uniques et champs obligatoires", () => {
  assert.equal(ids.size, donnees.lignes.length, "identifiant de ligne en double");
  assert.equal(new Set(donnees.examens.map((e) => e.id)).size, donnees.examens.length, "identifiant d'examen en double");
  for (const l of donnees.lignes) {
    assert.ok(l.id && l.nom && l.ligne && l.famille && Array.isArray(l.pathologies), "ligne incomplète : " + (l.id || l.nom));
    assert.ok(/^[1-8]\. /.test(l.famille), "famille inconnue : " + l.id);
  }
});
test("Données : paramètres de calcul et de durée cohérents avec les marqueurs", () => {
  for (const l of donnees.lignes) {
    const t = l.ligne;
    if (/\{mL\}/.test(t)) assert.ok(l.concentration > 0, "{mL} sans concentration : " + l.id);
    if (l.mgParGraduation !== undefined) assert.ok(l.mgParGraduation > 0 && l.concentration > 0 && /\{mL\}/.test(t), "graduation en kg sans concentration ni {mL} : " + l.id);
    if (/\{unités\}/.test(t)) assert.ok(l.dosageUnitaire > 0, "{unités} sans dosage unitaire : " + l.id);
    if (M.aBesoinDuPoids(l)) assert.ok(l.doseMgKg > 0 && l.prises > 0, "calcul incomplet : " + l.id);
    if (/\{jours\}/.test(t)) {
      assert.ok(l.duree > 0 || (Array.isArray(l.durees) && l.durees.length), "{jours} sans durée ni options : " + l.id);
      assert.ok(/\{jours\} jours/.test(t), "{jours} doit être suivi de « jours » : " + l.id);
    }
    if (l.duree) assert.ok(!l.durees || l.durees.includes(l.duree), "durée par défaut absente des options : " + l.id);
    assert.ok(!/\{(?!mL\}|mg\}|unités\}|jours\})[^}]*\}/.test(t), "marqueur inconnu : " + l.id);
    if (/\{(mL|mg|unités)\}/.test(t)) {
      for (const p of [3, 10, 25, 50]) {
        const c = M.calculerDose(l, p);
        assert.ok(c.ok, "calcul impossible pour " + l.id + " à " + p + " kg");
        if (l.doseMax > 0) assert.ok(c.mgFinal * l.prises <= l.doseMax * 1.0001, "dose maximale dépassée : " + l.id + " à " + p + " kg");
      }
    }
  }
});
test("Données : bornes de poids cohérentes", () => {
  for (const l of donnees.lignes) {
    if (l.poidsMin && l.poidsMax) assert.ok(l.poidsMin < l.poidsMax, "bornes de poids inversées : " + l.id);
  }
});
test("Données : pas de marqueur résiduel une fois la ligne générée", () => {
  for (const l of donnees.lignes) {
    const t = M.genererTexteLigne(l, M.calculerDose(l, 20), M.dureeChoisie(l, {}) || 5);
    assert.ok(!/[{}]/.test(t), "marqueur résiduel : " + l.id + " : " + t);
  }
});
test("Données : pathologies, liens, packs et examens renvoient à des éléments existants", () => {
  const connues = new Set([...nomsPathologies, ...groupes]);
  for (const l of donnees.lignes) {
    for (const p of l.pathologies) assert.ok(nomsPathologies.has(p), "pathologie inconnue « " + p + " » dans " + l.id);
    for (const id of l.liees || []) assert.ok(ids.has(id), "ligne liée inconnue " + id + " dans " + l.id);
    if (l.indicationsAMM) for (const p of l.indicationsAMM) assert.ok(nomsPathologies.has(p), "indication AMM inconnue : " + p);
  }
  for (const k of donnees.packs) {
    for (const id of k.lignes) assert.ok(ids.has(id), "pack " + k.id + " : ligne inconnue " + id);
    for (const p of k.pathologies) assert.ok(nomsPathologies.has(p), "pack " + k.id + " : pathologie inconnue " + p);
    for (const id of k.examens || []) assert.ok(donnees.examens.some((e) => e.id === id), "pack " + k.id + " : examen inconnu " + id);
  }
  for (const e of donnees.examens) {
    assert.ok(M.TYPES_EXAMENS.some(([t]) => t === e.type), "type d'examen inconnu : " + e.id);
    for (const p of e.pathologies) assert.ok(connues.has(p), "examen " + e.id + " : pathologie inconnue " + p);
  }
});
test("Données : chaque analyse d'un prélèvement sanguin est rangée dans un groupe", () => {
  for (const e of donnees.examens.filter((x) => /^Prélèvement sanguin : /.test(x.ligne))) {
    for (const a of M.listeAnalyses([e])) assert.ok(M.GROUPES_BIOLOGIE.some(([, re]) => re.test(a)), "analyse non rangée dans " + e.id + " : " + a);
  }
});
test("Données : au moins 10 cadres de bilan", () => {
  assert.ok(M.cadresBilans(donnees.examens).length >= 10);
});
test("Données : catalogue des examens et des soins", () => {
  for (const g of catalogue.biologie) for (const a of g.analyses) assert.ok(M.GROUPES_BIOLOGIE.some(([, re]) => re.test(a)), "analyse non rangée : " + a);
  const toutes = catalogue.biologie.flatMap((g) => g.analyses);
  assert.equal(new Set(toutes.map((a) => a.toLowerCase())).size, toutes.length, "analyse en double");
  assert.equal(M.groupesAnalyses(catalogue, donnees.examens).filter((g) => g.groupe === "Autres analyses").length, 0,
    "analyse d'un cadre absente du catalogue : " + JSON.stringify(M.groupesAnalyses(catalogue, donnees.examens).at(-1).analyses));
  assert.deepEqual(catalogue.imagerie.map((m) => m.modalite), ["Radiographie", "Échographie", "TDM", "IRM"]);
  const soins = M.texteSoins(catalogue.soins, { bsi: true, actes: ["Détersion de fibrine"], pansements: ["hydrogel"], duree: "pendant 10 jours", ferie: true });
  assert.equal(soins.length, 2);
  assert.ok(soins[1].includes("détersion de la fibrine") && soins[1].includes("[fréquence à préciser]") && soins[1].includes("hydrogel"));
});
test("Remboursement : repères, mentions et sources", () => {
  const noms = new Set(catalogue.biologie.flatMap((g) => g.analyses).concat(catalogue.prelevements));
  for (const r of catalogue.remboursement) {
    assert.ok(noms.has(r.examen), "examen absent du catalogue : " + r.examen);
    assert.ok(["nr", "conditions"].includes(r.type) && r.resume && r.source, "règle incomplète : " + r.examen);
  }
  const lignes = M.mentionsRemboursement(catalogue, ["test IGRA (QuantiFERON)", "25-OH vitamine D", "NFS", "PCR virus respiratoires sur prélèvement nasopharyngé"],
    { "test IGRA (QuantiFERON)": "Avant anti-TNF ou anti-JAK", "25-OH vitamine D": "nr" });
  assert.equal(lignes.length, 3);
  assert.ok(lignes[0].includes("anti-TNF") && lignes[1].endsWith("non remboursé") && lignes[2].endsWith("non remboursé"));
  assert.equal(M.mentionsRemboursement(catalogue, ["test IGRA (QuantiFERON)"], {}).length, 0);
  assert.equal(M.formaterBilan(lignes[0]).length, 1);
});
test("Matériel : localisation par liste ou texte libre", () => {
  const de = (id) => donnees.lignes.find((l) => l.id === id);
  const doigt = de("attelle-doigt"), genou = de("attelle-genou"), echarpe = de("echarpe");
  assert.equal(M.localisationsPossibles(doigt).length, 10);
  assert.ok(M.localiser(doigt.ligne, "index droit").includes("), index droit : à porter"));
  assert.ok(M.localiser(genou.ligne, "côté gauche").includes(", côté gauche : "));
  assert.ok(M.localiser(echarpe.ligne, "bras gauche").includes("adaptée, localisation : bras gauche ; à porter"));
  assert.equal(M.localiser(genou.ligne, "  "), genou.ligne);
  assert.equal(M.localisationsPossibles(de("cannes")).length, 0);
  assert.equal(M.localisationsPossibles(de("chambre")).length, 0);
});
test("Données : chaque fiche PDF a une source", () => {
  for (const f of fiches) assert.ok(f.source, "source absente : " + f.fichier);
});
test("Pack : une seule présentation par molécule, selon le poids et l'âge", () => {
  const parId = new Map([["s", { id: "s", molecule: "paracétamol", poidsMax: 26 }], ["c", { id: "c", molecule: "paracétamol", poidsMin: 27 }], ["x", { id: "x" }], ["y", { id: "y" }]]);
  const pack = { lignes: ["x", "s", "c", "y"] };
  const ids = (poids, horsAge) => Array.from(M.lignesDuPack(pack, parId, poids, horsAge), (l) => l.id);
  assert.deepEqual(ids(NaN), ["x", "s", "y"]);
  assert.deepEqual(ids(40), ["x", "c", "y"]);
  assert.deepEqual(ids(NaN, (l) => l.id === "s"), ["x", "c", "y"]);
});
test("Données : certificats complets", () => {
  assert.ok(certificats.length >= 4);
  for (const c of certificats) {
    assert.ok(c.id && c.nom && c.texte, "certificat incomplet");
    const cles = new Set((c.champs || []).map((x) => x.cle).concat(["date", "fin"]));
    for (const [, cle] of c.texte.matchAll(/\{([^}]+)\}/g)) assert.ok(cles.has(cle), "champ {" + cle + "} non déclaré dans " + c.id);
    const t = M.genererCertificat(c, { jours: 3 }, "2026-12-12");
    assert.ok(!/[{}]/.test(t), "marqueur résiduel dans le certificat " + c.id);
    assert.ok(t.includes("[nom et prénom de l'enfant]"), "identité de l'enfant à compléter à la main : " + c.id);
  }
});
test("Données : fiches PDF déclarées présentes dans fiches/pdf/", () => {
  assert.equal(M.fichesPdfValides(fiches).length, fiches.length, "fiche mal déclarée dans fiches/fiches.json");
});
test("Données : chaque fiche PDF a une rubrique", () => {
  for (const f of fiches) assert.ok(f.categorie, "rubrique absente dans fiches/fiches.json : " + f.fichier);
});
test("Données : pathologies des fiches PDF présentes dans la base", () => {
  const noms = new Set(donnees.pathologies.map((p) => p.nom));
  for (const f of fiches) for (const p of f.pathologies || []) assert.ok(noms.has(p), "pathologie inconnue dans fiches/fiches.json : " + p + " (" + f.fichier + ")");
});
for (const f of fiches) {
  try { await access(new URL("fiches/pdf/" + f.fichier, racine)); } catch (e) { echecs.push("Fiche PDF absente : fiches/pdf/" + f.fichier); }
  n++;
}
// ---------- Export de la base Notion (scripts/export-notion.mjs), sans appel réseau ----------
const X = await import(new URL("scripts/export-notion.mjs", racine));
const scriptExport = await lire("scripts/export-notion.mjs");
const txt = (s) => ({ type: "rich_text", rich_text: s == null ? [] : [{ plain_text: String(s) }] });
const rel = (ids) => ({ type: "relation", relation: ids.map((id) => ({ id })) });
const tables = { pathologies: new Map([["p1", "Crise d'asthme"], ["p2", "Infection urinaire"]]),
  lignes: new Map([["a1", "salbu"], ["a2", "chambre"]]), examens: new Map([["e1", "kine"]]) };
test("Export Notion : durées proposées lues dans le texte", () => {
  assert.deepEqual(Array.from(X.lireDurees("5, 10")), [5, 10]);
  assert.deepEqual(Array.from(X.lireDurees("10 ; 5 ; 5")), [5, 10]);
  assert.deepEqual(Array.from(X.lireDurees("")), []);
});
test("Export Notion : ligne convertie (identifiant, relations, liens dans les deux sens, champs vides retirés)", () => {
  const page = { id: "a2", properties: { Nom: { type: "title", title: [{ plain_text: "Chambre d'inhalation" }] }, Identifiant: txt("chambre"),
    "Ligne d'ordonnance": txt("Chambre d'inhalation : 1"), Famille: { type: "select", select: { name: "7. Matériel et dispositifs" } },
    "Durées proposées": txt(""), "Durée par défaut (jours)": { type: "number", number: null }, Pathologies: rel(["p1"]),
    "Lignes liées": rel([]), "Lignes liées (retour)": rel(["a1"]) } };
  const l = X.convertirLigne(page, tables);
  assert.equal(l.id, "chambre");
  assert.deepEqual(Array.from(l.pathologies), ["Crise d'asthme"]);
  assert.deepEqual(Array.from(l.liees), ["salbu"]);
  assert.equal(l.molecule, "");
  assert.ok(!("durees" in l) && !("duree" in l));
  assert.equal(X.convertirLigne({ id: "z", properties: { Identifiant: txt("vide") } }, tables), null);
});
test("Export Notion : examen rattaché à son cadre, pack traduit en identifiants", () => {
  const e = X.convertirExamen({ id: "e1", properties: { Nom: { type: "title", title: [{ plain_text: "ECBU" }] }, Identifiant: txt("iu-urine"),
    "Ligne d'ordonnance": txt("ECBU"), "Cadre diagnostique": txt("Infection urinaire fébrile"), Pathologies: rel(["p2"]) } }, tables);
  assert.deepEqual(Array.from(e.pathologies), ["Infection urinaire fébrile", "Infection urinaire"]);
  assert.equal(e.type, "Autre examen");
  const k = X.convertirPack({ id: "k", properties: { Nom: { type: "title", title: [{ plain_text: "Entorse" }] }, Identifiant: txt("pk"),
    Lignes: rel(["a1", "a2"]), Examens: rel(["e1"]), Pathologie: rel(["p1"]) } }, tables);
  assert.deepEqual(Array.from(k.lignes), ["salbu", "chambre"]);
  assert.deepEqual(Array.from(k.examens), ["kine"]);
});
test("Export Notion : un export vide ou incohérent est refusé", () => {
  assert.ok(X.erreursExport({ pathologies: [], lignes: [], examens: [], packs: [] }).length >= 2);
  const l = { id: "x", pathologies: ["A"] };
  assert.ok(X.erreursExport({ pathologies: [{ nom: "A" }], lignes: [l, l], examens: [], packs: [] }).some((m) => m.includes("double")));
  assert.deepEqual(X.erreursExport({ pathologies: donnees.pathologies, lignes: donnees.lignes, examens: donnees.examens, packs: donnees.packs }), []);
});
test("Retrait d'une pathologie : seules ses lignes quittent l'ordonnance", () => {
  const sel = new Map([["a", "Angine"], ["b", "Fièvre"], ["c", null], ["d", "angine"]]);
  assert.deepEqual(Array.from(M.lignesARetirer(sel, "Angine")), ["a", "d"]);
  assert.deepEqual(Array.from(M.lignesARetirer(sel, "Otite")), []);
});
test("Pathologies rangées par catégorie, Autres en dernier", () => {
  const g = M.pathologiesParCategorie([{ nom: "Otite", categories: ["ORL", "Infectiologie"] }, { nom: "Angine", categories: ["ORL"] }, { nom: "Morsure" }]);
  assert.deepEqual(Array.from(g, (x) => x.categorie), ["Infectiologie", "ORL", "Autres"]);
  assert.deepEqual(Array.from(g[1].pathologies), ["Angine", "Otite"]);
  assert.deepEqual(Array.from(g[2].pathologies), ["Morsure"]);
});
test("Export Notion : catégories des pathologies exportées", () => {
  const r = X.convertirPathologie({ properties: { Nom: { type: "title", title: [{ plain_text: "Angine" }] },
    "Catégories": { type: "multi_select", multi_select: [{ name: "ORL" }] } } });
  assert.deepEqual(Array.from(r.categories), ["ORL"]);
});
test("Aucun tiret long dans le module ni dans les données", () => {
  for (const [nom, texte] of [["index.html", html], ["scripts/export-notion.mjs", scriptExport], ["data/medicaments.json", JSON.stringify(donnees)], ["data/certificats.json", JSON.stringify(certificats)], ["data/examens-courants.json", JSON.stringify(catalogue)], ["fiches/fiches.json", JSON.stringify(fiches)]]) {
    assert.ok(!texte.includes("\u2014"), "tiret long dans " + nom);
  }
});

if (echecs.length) {
  console.error(`${echecs.length} test(s) en échec sur ${n} :\n- ` + echecs.join("\n- "));
  process.exit(1);
}
console.log(`${n} tests réussis.`);
