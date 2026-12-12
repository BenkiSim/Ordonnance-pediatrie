# Ordonnances de pédiatrie générale et d'urgences pédiatriques

Module web d'aide à la rédaction d'ordonnances pédiatriques : traitements calculés au poids, durée réglable ligne par ligne, matériel orthopédique, bilans par cadre diagnostique, certificats courants et fiches conseils. Le texte se copie dans le logiciel de prescription.

Aide à la prescription : le prescripteur reste décisionnaire. Toutes les lignes sont au statut « À valider ».

## Utilisation

1. Saisir le poids (et éventuellement la tranche d'âge) : les doses sont calculées et les formes inadaptées au poids sont masquées.
2. Chercher une pathologie, un bilan, un médicament ou un certificat.
3. Cocher les lignes, ou utiliser « Cocher le traitement de base » ou un pack.
4. Régler la durée de chaque traitement dans « Durée des traitements » (boutons ou saisie libre).
5. Copier chaque bloc : médicaments, matériel, examens, certificats. Le texte reste modifiable avant la copie.

Raccourcis du panneau gauche : bilans par cadre diagnostique (un bouton ajoute tout le bilan), certificats, bibliothèque de fiches conseils.

## Lancer en local

Le module charge ses données en JSON : il faut un petit serveur.

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## Tests

```bash
node tests/run-tests.mjs
```

Scénarios de validation clinique : voir `TESTS-VALIDATION.md`.

## Modifier les données

Les données se modifient à la main dans Notion, page « Ordonnances de pédiatrie générale et urgences » de WikiPédiatrie, qui contient quatre bases :

- **Pathologies (pédiatrie générale)** : nom, synonymes séparés par des points-virgules, conseils détaillés (fiche texte).
- **Médicaments et matériel (pédiatrie générale)** : une ligne d'ordonnance par entrée. L'identifiant ne doit pas changer une fois créé. « Durées proposées » s'écrit `5, 10`. « Lignes liées » relie deux lignes (exemple : Ventoline et chambre d'inhalation).
- **Examens (pédiatrie générale)** : les examens qui partagent le même « Cadre diagnostique » forment un bilan ajouté d'un seul bouton. Les prélèvements sanguins s'écrivent `Prélèvement sanguin : analyse, analyse`.
- **Packs (pédiatrie générale)** : lignes et examens cochés en un clic.

Toute ligne nouvelle ou modifiée garde le statut « À valider » tant qu'un pédiatre ne l'a pas relue.

La synchronisation se fait chaque nuit, ou à la demande (onglet Actions, « Publier », « Run workflow ») : `scripts/export-notion.mjs` réécrit `data/medicaments.json`, les tests s'exécutent, puis la page est publiée. Un export vide, incohérent ou qui fait échouer les tests ne publie rien. Ne pas modifier `data/medicaments.json` à la main : il serait écrasé à la synchronisation suivante.

Mise en place, une seule fois :

1. Créer une intégration interne Notion (notion.so/profile/integrations) et copier son jeton.
2. Partager la page « Ordonnances de pédiatrie générale et urgences » avec cette intégration (menu « ... », « Connexions »).
3. Dans GitHub, Settings, Secrets and variables, Actions : créer le secret `NOTION_TOKEN` avec ce jeton. Le jeton ne doit jamais être écrit dans un fichier.

Certificats : `data/certificats.json`. Fiches PDF : `fiches/pdf/LISEZMOI.md`.

## Sources

- Mémo infectio pédiatrique (recommandations du GPIP).
- Protocoles des urgences pédiatriques de l'hôpital Trousseau (2024, dont le chapitre antibiothérapie).
- Protocoles des urgences pédiatriques de la Timone (version 2025).
