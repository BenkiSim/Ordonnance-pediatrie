# Module d'ordonnances de pédiatrie générale et d'urgences pédiatriques

Module d'aide à la prescription inspiré du module d'ordonnance de dermatologie pédiatrique (dépôt `BenkiSim/module-ordonnance`), dont il reprend les règles.

## Règles impératives

- Le dépôt et la page sont publics : aucune donnée patient, aucun jeton, aucune clé API, aucune information personnelle du clinicien dans le dépôt.
- Les certificats laissent l'identité de l'enfant et du médecin en espaces réservés (`[nom et prénom de l'enfant]`, `[nom du médecin]`) : aucune saisie d'identité n'est stockée ni publiée.
- Signaler toute erreur ou incohérence médicale repérée (posologie, dose maximale, forme, concentration, durée), sans la corriger silencieusement. Ne rien inventer : une donnée incertaine va dans le champ `aVerifier`.
- Toute ligne nouvelle ou modifiée est au statut « À valider » tant qu'un pédiatre ne l'a pas relue.
- Jamais de tiret long dans le code, les textes, les données ni les messages de commit (vérifié par les tests).
- Tout changement passe les tests : `node tests/run-tests.mjs`. Un test en échec bloque la publication.

## Architecture

- `index.html` : tout le module (HTML, CSS, JS), sans dépendance ni CDN. Compatible iframe Notion : boutons d'au moins 42 px, pas d'`alert()`, copie avec repli sur `execCommand`.
- Logique pure entre `// === LOGIQUE DEBUT ===` et `// === LOGIQUE FIN ===`, sans accès au DOM : c'est elle que testent les tests (`node:vm`).
- Source des données : les bases Notion de la page « Ordonnances de pédiatrie générale et urgences » (WikiPédiatrie) : Pathologies, Médicaments et matériel, Examens, Packs. `scripts/export-notion.mjs` les exporte vers `data/medicaments.json` (workflow `publier.yml`, chaque nuit et à la demande) ; ne pas modifier le JSON à la main. Pour changer une donnée, la modifier dans Notion.
- Le jeton Notion n'existe que dans le secret GitHub `NOTION_TOKEN`. Ne jamais le demander, l'afficher ni l'écrire dans un fichier.
- `data/certificats.json` : certificats (texte avec champs `{cle}`, champs `date`, `jours`, `choix`, `texte` ; `{fin}` et `{date}` calculés).
- `fiches/fiches.json` et `fiches/pdf/` : fiches conseils en PDF (voir `fiches/pdf/LISEZMOI.md`). Les fiches texte viennent du champ `conseilsDetailles` des pathologies.

## Données d'une ligne

`id`, `nom`, `molecule`, `famille` (1 à 8), `situation` (Traitement de base, Alternative, Forme sévère ou échec), `pathologies`, `ligne`, puis selon le cas :

- Calcul au poids : marqueurs `{mL}` (avec `concentration` en mg/mL), `{unités}` (avec `dosageUnitaire` en mg), `{mg}` ; `doseMgKg` (par jour), `prises`, `doseMax` (par jour), `arrondi` (pas de mesure), `libelleMax` (libellé de la dose maximale si elle n'est pas journalière). Arrondi au pas, vers le bas en cas d'égalité, jamais au-dessus de la dose maximale. Alertes d'écart à 10 % et 25 %.
- Durée : marqueur `{jours} jours`, `duree` (défaut, facultatif : sans défaut le prescripteur doit choisir), `durees` (boutons proposés), `aideDuree` (rappel affiché, avec la source).
- Bornes : `ages` (tranches), `poidsMin`, `poidsMax` (en kg ; lignes masquées hors bornes quand un poids est saisi).
- Cadre : `statutAMM`, `indicationsAMM`, `ageAMM`, `remboursement`, `conditionsRemboursement`, `conditions`, `mention`, `consignes`, `bilan`, `liees`, `source`, `statut`, `aVerifier`.

Familles : 1 Anti-infectieux, 2 Antalgiques et antipyrétiques, 3 Respiratoire et anti-allergiques, 4 Corticoïdes, 5 Digestif, 6 Soins locaux, 7 Matériel et dispositifs (ordonnance de matériel séparée par défaut), 8 Conseils (en fin d'ordonnance sous « Conseils : »).

## Comportement de l'interface

- Quatre onglets : Médicaments (défaut), Bilans, Certificats, Fiches conseils. Poids, âge et « Tout nettoyer » sont communs.
- Recherche et liste des médicaments : une entrée par molécule. S'il y a plusieurs lignes, la colonne de droite liste les indications, le texte, la durée, l'aide et la source, et le prescripteur choisit.
- Colonne de droite : texte de l'ordonnance d'abord, alertes ensuite, puis durées et mesures (molécule, durées, rappel d'une ligne) et posologie usuelle en évidence avec le calcul au poids. À la demande du prescripteur, les textes `aVerifier`, l'AMM à vérifier et les précautions de prise non écrites n'y sont pas affichés.
- Bilans : les analyses se cochent une à une ; ni le motif ni le nom du groupe n'apparaissent sur l'ordonnance. Une analyse conditionnelle (« (avant 3 mois ...) », « (adolescente) ») n'est jamais ajoutée d'office. Les cadres diagnostiques restent un ajout rapide replié. Le texte d'un examen ne mentionne pas son indication.
- Fiches conseils : textes des pathologies et PDF, rangés par rubrique, avec recherche. Dans `fiches/fiches.json` : nom simple, `categorie` et `source` obligatoires ; `remplace` liste les pathologies dont la fiche texte est masquée (les fiches Trousseau priment sur les fiches du module).
- Onglet Bilans : prise de sang, puis rubriques repliées (urines et prélèvements ; imagerie par type puis localisation et côté ; ECG, ETT avec indication ; soins infirmiers composés avec BSI ; kinésithérapie). Le catalogue est dans `data/examens-courants.json` (modifiable à la main, à faire relire) ; chaque analyse d'un cadre Notion doit y figurer (vérifié par les tests).
- « Parcourir les pathologies » est replié par défaut.
- Matériel coché : localisation par liste déroulante ou texte libre (colonne de droite) ; oubliée quand la ligne est décochée.
- Remboursement des examens : `remboursement` dans `data/examens-courants.json` (`type` « nr » ou « conditions », `resume`, `mentions` ou `precision`, `source`). Repère visible sur la puce, encadré en tête de l'onglet, mention ajoutée à l'ordonnance de biologie. Ne pas ajouter de règle sans source.
- Âge saisi (jours, mois, ans) : les lignes hors AMM (texte `ageAMM`) ou hors tranche (`ages`) restent prescriptibles mais grisées ; les actions groupées (packs, traitement de base) les sautent.
- `ajoutAuto` (Notion : « Ajout automatique avec les lignes liées ») : seule une ligne liée ainsi marquée est cochée automatiquement (SRO, macrogol, chambre).
- `cuillereMl`, `cuillereGraduationMl` : prescription possible en cuillères-mesure ; par défaut si l'arrondi reste à 10 % au plus.
- Prise buvable écrite en mL : une seringue graduée de taille adaptée est ajoutée à l'ordonnance (réglage).
- Interrupteur « Conseils » (désactivé par défaut) : précautions de prise et conseils des pathologies choisies.
- Avant copie, les durées non choisies, « ? » et espaces `[...]` sont signalés.

## Examens

`id`, `nom`, `type` (Biologie, Imagerie, Kinésithérapie, Soins infirmiers, Autre examen), `ligne`, `groupe` (cadre diagnostique : un bouton ajoute tout le cadre), `pathologies`, `ordre`. Les prélèvements sanguins s'écrivent `Prélèvement sanguin : analyse, analyse` : ils sont fusionnés, une ligne par groupe biologique (`GROUPES_BIOLOGIE`, qui fixe l'ordre sans être écrit). Chaque analyse doit être reconnue par un groupe (vérifié par les tests).

## Publication

- `.github/workflows/tests.yml` : tests sur chaque push de toutes les branches.
- `.github/workflows/publier.yml` : export Notion, tests, enregistrement des données puis GitHub Pages (push sur `main`, chaque nuit, à la demande).
- Commits en français.
