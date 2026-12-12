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

Les données se modifient dans `scripts/generer-donnees.py`, puis :

```bash
python3 scripts/generer-donnees.py
```

Certificats : `data/certificats.json`. Fiches PDF : `fiches/pdf/LISEZMOI.md`.

## Sources

- Mémo infectio pédiatrique (recommandations du GPIP).
- Protocoles des urgences pédiatriques de l'hôpital Trousseau (2024, dont le chapitre antibiothérapie).
- Protocoles des urgences pédiatriques de la Timone (version 2025).
