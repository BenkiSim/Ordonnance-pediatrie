# Fiches conseils en PDF

Déposer ici les fiches à remettre aux familles (format PDF), puis les déclarer dans `fiches/fiches.json` :

```json
{
  "fiches": [
    { "titre": "Bronchiolite", "fichier": "bronchiolite.pdf", "categorie": "Pneumologie", "source": "Trousseau", "pathologies": ["Bronchiolite"], "remplace": ["Bronchiolite"] }
  ]
}
```

- `titre` : nom court. `categorie` : rubrique. `source` : origine de la fiche. `remplace` (facultatif) : pathologies dont la fiche texte du module est alors masquée.
- `fichier` : nom du fichier dans ce dossier, sans sous-dossier, extension `.pdf`.
- `pathologies` : noms exacts des pathologies de `data/medicaments.json` ; la fiche est alors proposée sous l'ordonnance quand la pathologie est choisie. Elle apparaît dans tous les cas dans le panneau « Fiches conseils ».
- Le dépôt et la page sont publics : uniquement des fiches dont la diffusion est autorisée (fiches du service, fiches libres de droits). Aucune donnée patient.
- Les tests vérifient que chaque fichier déclaré existe.

Les fiches texte (conseils détaillés des pathologies) sont imprimées directement par le module, sans PDF.
