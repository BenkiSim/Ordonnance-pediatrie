# Source des données du module : lignes de traitement, matériel, conseils, pathologies, examens et packs.
# Modifier ce fichier, puis lancer : python3 scripts/generer-donnees.py (réécrit data/medicaments.json).
# Penser à mettre à jour "misAJour". Les tests vérifient que data/medicaments.json correspond à ce script.

import json

AV = "À valider"
F1, F2, F3, F4, F5, F6, F7, F8 = ("1. Anti-infectieux", "2. Antalgiques et antipyrétiques", "3. Respiratoire et anti-allergiques",
                                  "4. Corticoïdes", "5. Digestif", "6. Soins locaux", "7. Matériel et dispositifs", "8. Conseils")
BASE, ALT, SEV = "Traitement de base", "Alternative", "Forme sévère ou échec"
NRS, ENF, ADO, NN = "Nourrisson", "Enfant", "Adolescent", "Nouveau-né"
GPIP = "Mémo infectio pédiatrique (GPIP)"
TRS = "Protocoles des urgences pédiatriques de Trousseau"
TRS_ATB = "Trousseau, antibiothérapie"
TIM = "Protocoles des urgences pédiatriques de la Timone"

lignes = []


def L(id, nom, molecule, famille, situation, pathologies, ligne, **k):
    d = dict(id=id, nom=nom, molecule=molecule, famille=famille, situation=situation, pathologies=pathologies, ligne=ligne)
    d.update(k)
    d.setdefault("statut", AV)
    lignes.append(d)


# ---------- 2. Antalgiques et antipyrétiques ----------
DOULEUR_FIEVRE = ["Fièvre", "Douleur aiguë", "Angine", "Otite moyenne aiguë purulente", "Sinusite aiguë", "Rhinopharyngite",
                  "Laryngite aiguë", "Pneumonie", "Pneumonie atypique", "Bronchiolite", "Pyélonéphrite aiguë", "Varicelle",
                  "Gastro-entérite aiguë", "Dermohypodermite", "Morsure", "Coqueluche", "Entorse de cheville", "Traumatisme du genou",
                  "Traumatisme du poignet", "Traumatisme du coude ou de l'épaule", "Fracture de la clavicule", "Torticolis",
                  "Traumatisme des doigts", "Traumatisme crânien léger"]
IBU = ["Fièvre", "Douleur aiguë", "Angine", "Otite moyenne aiguë purulente", "Sinusite aiguë"]
TRAUMA = ["Entorse de cheville", "Traumatisme du genou", "Traumatisme du poignet", "Traumatisme du coude ou de l'épaule",
          "Fracture de la clavicule", "Torticolis", "Traumatisme des doigts"]

L("para-susp", "Paracétamol suspension, dose-poids", "paracétamol", F2, BASE, DOULEUR_FIEVRE,
  "Doliprane 2,4 % (paracétamol) suspension buvable : 1 dose-poids (pipette graduée au poids de l'enfant, 15 mg/kg) toutes les 6 heures si fièvre ou douleur, sans dépasser 4 prises par 24 heures",
  poidsMin=3, poidsMax=26, ages=[NRS, ENF], statutAMM="AMM", ageAMM="de 3 à 26 kg", remboursement="Remboursé", source=TIM)
L("para-500", "Paracétamol 500 mg (27 à 50 kg)", "paracétamol", F2, BASE, DOULEUR_FIEVRE,
  "Doliprane 500 mg (paracétamol) comprimé : 1 comprimé toutes les 6 heures si fièvre ou douleur, sans dépasser 4 comprimés par 24 heures",
  poidsMin=27, poidsMax=50, ages=[ENF, ADO], statutAMM="AMM", ageAMM="à partir de 27 kg", remboursement="Remboursé", source=TIM)
L("para-1000", "Paracétamol 1 g (50 kg et plus)", "paracétamol", F2, BASE, DOULEUR_FIEVRE,
  "Doliprane 1000 mg (paracétamol) comprimé : 1 comprimé toutes les 6 heures si fièvre ou douleur, sans dépasser 4 comprimés par 24 heures",
  poidsMin=50, ages=[ADO], statutAMM="AMM", ageAMM="à partir de 50 kg", remboursement="Remboursé", source=TIM)
CONSIGNE_AINS = "Ne pas donner en cas de varicelle, de déshydratation ou d'infection de la peau ; à prendre au cours d'un repas."
AVERIF_IBU = "nombre maximal de prises : 4 par jour (Advil, Timone) ou 3 à 4 prises (Trousseau, 20 à 30 mg/kg/j, max 1200 mg/j)."
L("ibu-susp", "Ibuprofène suspension, dose-poids", "ibuprofène", F2, ALT, IBU,
  "Advil 20 mg/mL (ibuprofène) suspension buvable : 1 dose-poids (pipette graduée au poids de l'enfant, 7,5 mg/kg) toutes les 6 à 8 heures si fièvre mal tolérée ou douleur, sans dépasser 4 prises par 24 heures",
  ages=[NRS, ENF], statutAMM="AMM", ageAMM="dès 3 mois", remboursement="Remboursé", consignes=CONSIGNE_AINS, source=TIM, aVerifier=AVERIF_IBU)
L("ibu-susp-trauma", "Ibuprofène suspension, traumatologie", "ibuprofène", F2, BASE, TRAUMA,
  "Advil 20 mg/mL (ibuprofène) suspension buvable : 1 dose-poids (pipette graduée au poids de l'enfant, 7,5 mg/kg) toutes les 6 à 8 heures, sans dépasser 4 prises par 24 heures, pendant {jours} jours",
  duree=3, durees=[2, 3, 5, 7], ages=[NRS, ENF], statutAMM="AMM", ageAMM="dès 3 mois", remboursement="Remboursé",
  consignes=CONSIGNE_AINS, source=TIM, aVerifier=AVERIF_IBU)
L("ibu-200", "Ibuprofène 200 mg (12 ans et plus)", "ibuprofène", F2, ALT, IBU + TRAUMA,
  "Ibuprofène 200 mg comprimé : 2 comprimés (400 mg) toutes les 8 heures si besoin, sans dépasser 6 comprimés (1200 mg) par 24 heures, pendant {jours} jours au plus",
  duree=3, durees=[2, 3, 5, 7], ages=[ADO], statutAMM="AMM", ageAMM="dès 12 ans", remboursement="Remboursé", consignes=CONSIGNE_AINS, source=TIM)

# ---------- 1. Anti-infectieux ----------
AMOX = dict(molecule="amoxicilline", famille=F1, concentration=100, arrondi=0.5, statutAMM="AMM", remboursement="Remboursé")
CLAMOXYL = "Clamoxyl 500 mg/5 mL (amoxicilline) poudre pour suspension buvable : "
L("amox-angine", "Amoxicilline, angine", situation=BASE, pathologies=["Angine"],
  ligne=CLAMOXYL + "{mL} mL matin et soir pendant {jours} jours", doseMgKg=50, prises=2, doseMax=2000,
  duree=6, durees=[6], aideDuree="6 jours (GPIP)", ages=[ENF, ADO], source=GPIP + " ; " + TRS_ATB, **AMOX)
L("amox-angine-cp", "Amoxicilline 1 g, angine (40 kg et plus)", situation=BASE, pathologies=["Angine"],
  ligne="Amoxicilline 1 g comprimé dispersible : 1 comprimé matin et soir pendant {jours} jours",
  duree=6, durees=[6], aideDuree="6 jours (GPIP) ; 50 mg/kg/j, max 2 g/j", poidsMin=40, ages=[ADO], source=GPIP,
  **{k: v for k, v in AMOX.items() if k not in ("concentration", "arrondi")})
L("amox-oma", "Amoxicilline, OMA", situation=BASE, pathologies=["Otite moyenne aiguë purulente"],
  ligne=CLAMOXYL + "{mL} mL matin et soir pendant {jours} jours", doseMgKg=80, prises=2, doseMax=3000,
  durees=[5, 10], aideDuree="10 jours avant 2 ans ; 5 jours à partir de 2 ans (GPIP)", ages=[NRS, ENF, ADO], source=GPIP, **AMOX)
L("amox-sinusite", "Amoxicilline, sinusite", situation=BASE, pathologies=["Sinusite aiguë"],
  ligne=CLAMOXYL + "{mL} mL matin et soir pendant {jours} jours", doseMgKg=80, prises=2, doseMax=3000,
  duree=10, durees=[7, 10], aideDuree="10 jours (GPIP)", ages=[ENF, ADO], source=GPIP, **AMOX)
L("amox-pneumonie", "Amoxicilline, pneumonie", situation=BASE, pathologies=["Pneumonie"],
  ligne=CLAMOXYL + "{mL} mL 3 fois par jour pendant {jours} jours", doseMgKg=80, prises=3, doseMax=3000,
  duree=5, durees=[5, 7, 10], aideDuree="5 jours (GPIP) ; 80 à 100 mg/kg/j, max 3 g/j", ages=[NRS, ENF, ADO], source=GPIP,
  aVerifier="nombre de prises (2 ou 3 par jour) à confirmer dans le mémo GPIP.", **AMOX)
L("amox-lyme", "Amoxicilline, érythème migrant", situation=BASE, pathologies=["Érythème migrant"],
  ligne=CLAMOXYL + "{mL} mL 3 fois par jour pendant {jours} jours", doseMgKg=50, prises=3, doseMax=3000,
  duree=14, durees=[14, 21], aideDuree="14 jours (GPIP)", ages=[NRS, ENF, ADO], source=GPIP, **AMOX)

AUG = dict(molecule="amoxicilline et acide clavulanique", famille=F1, concentration=100, arrondi=0.5, doseMgKg=80, prises=3,
           doseMax=3000, statutAMM="AMM", remboursement="Remboursé", ages=[NRS, ENF, ADO], source=TRS_ATB + " ; " + GPIP,
           consignes="À prendre en début de repas.")
AUGMENTIN = "Augmentin 100 mg/12,5 mg par mL (amoxicilline et acide clavulanique) poudre pour suspension buvable : {mL} mL 3 fois par jour pendant {jours} jours"
L("aug-morsure", "Amoxicilline-acide clavulanique, morsure", situation=BASE, pathologies=["Morsure"], ligne=AUGMENTIN,
  duree=5, durees=[3, 5, 7], aideDuree="3 à 7 jours selon la plaie (GPIP)", **AUG)
L("aug-impetigo", "Amoxicilline-acide clavulanique, impétigo étendu", situation=BASE, pathologies=["Impétigo étendu"], ligne=AUGMENTIN,
  duree=7, durees=[7], aideDuree="7 jours (GPIP)", **AUG)
L("aug-dhd", "Amoxicilline-acide clavulanique, dermohypodermite", situation=BASE, pathologies=["Dermohypodermite"], ligne=AUGMENTIN,
  duree=7, durees=[7, 10], aideDuree="7 jours (GPIP)", **AUG)
L("aug-oma", "Amoxicilline-acide clavulanique, échec d'OMA", situation=SEV, pathologies=["Otite moyenne aiguë purulente"], ligne=AUGMENTIN,
  durees=[5, 10], aideDuree="10 jours avant 2 ans ; 5 jours à partir de 2 ans", **AUG)

CPD = dict(molecule="cefpodoxime", famille=F1, concentration=8, arrondi=0.5, doseMgKg=8, prises=2, doseMax=400, statutAMM="AMM",
           remboursement="Remboursé", ages=[NRS, ENF, ADO], source=TRS_ATB + " ; " + GPIP,
           consignes="Contre-indiqué en cas d'allergie vraie aux céphalosporines.")
ORELOX = "Orelox 40 mg/5 mL (cefpodoxime) poudre pour suspension buvable : {mL} mL matin et soir pendant {jours} jours"
L("cpd-oma", "Cefpodoxime, OMA (allergie à la pénicilline)", situation=ALT, pathologies=["Otite moyenne aiguë purulente"], ligne=ORELOX,
  durees=[5, 10], aideDuree="10 jours avant 2 ans ; 5 jours à partir de 2 ans (GPIP)", **CPD)
L("cpd-angine", "Cefpodoxime, angine (allergie à la pénicilline)", situation=ALT, pathologies=["Angine"], ligne=ORELOX,
  duree=5, durees=[5], aideDuree="5 jours (GPIP)", **CPD)
L("cpd-sinusite", "Cefpodoxime, sinusite (allergie à la pénicilline)", situation=ALT, pathologies=["Sinusite aiguë"], ligne=ORELOX,
  duree=10, durees=[7, 10], aideDuree="10 jours", **CPD)

L("cfx-pna", "Céfixime, relais de pyélonéphrite", "céfixime", F1, ALT, ["Pyélonéphrite aiguë"],
  "Oroken 100 mg/5 mL (céfixime) poudre pour suspension buvable : {mL} mL matin et soir pendant {jours} jours",
  doseMgKg=8, prises=2, concentration=20, arrondi=0.5, doseMax=400, durees=[5, 7, 8, 10],
  aideDuree="10 jours au total en comptant le traitement initial ; relais selon l'antibiogramme (GPIP)",
  ages=[NRS, ENF, ADO], statutAMM="AMM", ageAMM="dès 6 mois", remboursement="Remboursé", source=TRS_ATB + " ; " + GPIP)

BACTRIM = "Bactrim (sulfaméthoxazole et triméthoprime) suspension buvable 200 mg/40 mg pour 5 mL : {mL} mL matin et soir pendant {jours} jours"
BAC = dict(molecule="sulfaméthoxazole et triméthoprime", famille=F1, doseMgKg=30, prises=2, concentration=40, arrondi=0.5, doseMax=1600,
           ages=[NRS, ENF, ADO], statutAMM="AMM", ageAMM="dès 1 mois", remboursement="Remboursé", source=TRS_ATB + " ; " + GPIP,
           consignes="Boire abondamment pendant le traitement.")
L("bac-pna", "Cotrimoxazole, relais de pyélonéphrite", situation=BASE, pathologies=["Pyélonéphrite aiguë"], ligne=BACTRIM,
  durees=[5, 7, 8, 10], aideDuree="10 jours au total en comptant le traitement initial ; relais selon l'antibiogramme (GPIP)", **BAC)
L("bac-cystite", "Cotrimoxazole, cystite", situation=BASE, pathologies=["Cystite"], ligne=BACTRIM,
  duree=5, durees=[5], aideDuree="5 jours (GPIP)", **BAC)
L("fosfo-cystite", "Fosfomycine, cystite de l'adolescente", "fosfomycine trométamol", F1, ALT, ["Cystite"],
  "Monuril 3 g (fosfomycine trométamol) granulés pour solution buvable en sachet : 1 sachet en prise unique, à distance des repas, de préférence le soir au coucher après avoir uriné",
  ages=[ADO], statutAMM="AMM", ageAMM="dès 12 ans (adolescente)", remboursement="Remboursé", source=GPIP,
  aVerifier="âge minimal de l'AMM et place chez l'adolescente selon le GPIP.")

AZI = dict(molecule="azithromycine", famille=F1, doseMgKg=20, prises=1, concentration=40, arrondi=0.25, doseMax=500,
           duree=3, durees=[3], aideDuree="3 jours", ages=[NRS, ENF, ADO], statutAMM="À vérifier", remboursement="Remboursé",
           consignes="À prendre en une prise par jour, en dehors des repas.")
ZITHROMAX = "Zithromax 40 mg/mL (azithromycine) poudre pour suspension buvable : {mL} mL en une prise par jour pendant {jours} jours"
L("azi-pneumo", "Azithromycine, pneumonie atypique", situation=BASE, pathologies=["Pneumonie atypique"], ligne=ZITHROMAX, source=GPIP, **AZI)
L("azi-coqueluche", "Azithromycine, coqueluche", situation=BASE, pathologies=["Coqueluche"], ligne=ZITHROMAX, source=GPIP,
  aVerifier="posologie différente chez le nouveau-né de moins de 1 mois, non couverte par cette ligne.", **AZI)
L("azi-angine", "Azithromycine, angine (allergie aux bêtalactamines)", situation=ALT, pathologies=["Angine"], ligne=ZITHROMAX, source=GPIP, **AZI)
L("clari-angine", "Clarithromycine, angine (allergie aux bêtalactamines)", "clarithromycine", F1, ALT, ["Angine"],
  "Zeclar 25 mg/mL (clarithromycine) granulés pour suspension buvable : {mL} mL matin et soir pendant {jours} jours",
  doseMgKg=15, prises=2, concentration=25, arrondi=0.5, doseMax=500, duree=5, durees=[5], aideDuree="5 jours (GPIP)",
  ages=[ENF, ADO], statutAMM="AMM", remboursement="Remboursé", source=TRS_ATB + " ; " + GPIP,
  aVerifier="dose maximale : 500 mg/j dans l'angine selon Trousseau, 1 g/j dans d'autres sources ; le mémo GPIP cite 15 ou 30 mg/kg/j selon les passages.")
L("mupi-impetigo", "Mupirocine, impétigo localisé", "mupirocine", F1, BASE, ["Impétigo localisé"],
  "Mupiderm 2 % (mupirocine) pommade : 2 à 3 applications par jour sur les lésions après lavage à l'eau et au savon, pendant {jours} jours",
  duree=5, durees=[5, 7], aideDuree="5 jours (GPIP)", ages=[NRS, ENF, ADO], statutAMM="AMM", remboursement="Remboursé", source=GPIP)
L("doxy-lyme", "Doxycycline, érythème migrant (8 ans et plus)", "doxycycline", F1, ALT, ["Érythème migrant"],
  "Doxy 100 mg (doxycycline) comprimé sécable : {unités} comprimé par jour en une prise, au milieu d'un repas avec un grand verre d'eau, pendant {jours} jours",
  doseMgKg=4, prises=1, dosageUnitaire=100, arrondi=0.5, doseMax=200, duree=14, durees=[10, 14, 21], aideDuree="14 jours (GPIP)",
  ages=[ENF, ADO], statutAMM="AMM", ageAMM="dès 8 ans", remboursement="Remboursé", source=GPIP,
  consignes="Éviter l'exposition au soleil ; ne pas s'allonger dans l'heure qui suit la prise.")

# ---------- 3. Respiratoire et anti-allergiques ----------
L("salbu-asthme", "Salbutamol, crise d'asthme", "salbutamol", F3, BASE, ["Crise d'asthme"],
  "Ventoline 100 microgrammes par dose (salbutamol) suspension pour inhalation en flacon pressurisé, avec chambre d'inhalation : {unités} bouffées 4 à 6 fois par jour, à poursuivre {jours} jours après la disparition des signes",
  doseMgKg=0.05, prises=1, dosageUnitaire=0.1, arrondi=1, doseMax=1, libelleMax="10 bouffées par prise",
  duree=4, durees=[4, 5, 7], aideDuree="4 jours après la disparition des signes (Timone)",
  ages=[NRS, ENF, ADO], statutAMM="AMM", remboursement="Remboursé", liees=["chambre"], source=TIM,
  consignes="1 bouffée par 2 kg de poids, au plus 10 bouffées par prise ; consulter si besoin de reprendre la Ventoline moins de 4 heures après.")
L("aerius-1-5", "Desloratadine sirop, 1 à 5 ans", "desloratadine", F3, BASE, ["Urticaire aiguë", "Varicelle"],
  "Aerius 0,5 mg/mL (desloratadine) solution buvable : 2,5 mL une fois par jour pendant {jours} jours",
  durees=[3, 5, 7, 10], ages=[NRS, ENF], statutAMM="AMM selon l indication", indicationsAMM=["Urticaire aiguë"], ageAMM="dès 1 an",
  remboursement="À vérifier", source=TIM + " ; " + TRS)
L("aerius-6-11", "Desloratadine sirop, 6 à 11 ans", "desloratadine", F3, BASE, ["Urticaire aiguë", "Varicelle"],
  "Aerius 0,5 mg/mL (desloratadine) solution buvable : 5 mL une fois par jour pendant {jours} jours",
  durees=[3, 5, 7, 10], ages=[ENF], statutAMM="AMM selon l indication", indicationsAMM=["Urticaire aiguë"], ageAMM="dès 1 an",
  remboursement="À vérifier", source=TIM)
L("aerius-cp", "Desloratadine 5 mg, 12 ans et plus", "desloratadine", F3, BASE, ["Urticaire aiguë", "Varicelle"],
  "Aerius 5 mg (desloratadine) comprimé : 1 comprimé une fois par jour pendant {jours} jours",
  durees=[3, 5, 7, 10], ages=[ADO], statutAMM="AMM selon l indication", indicationsAMM=["Urticaire aiguë"], ageAMM="dès 12 ans",
  remboursement="À vérifier", source=TIM)

# ---------- 4. Corticoïdes ----------
AVERIF_CORT = "dose maximale de 40 mg/j absente du protocole Timone (qui indique 1 mg/kg/j en une prise) ; à confirmer."
L("pred-5", "Prednisolone 5 mg, crise d'asthme", "prednisolone", F4, BASE, ["Crise d'asthme"],
  "Solupred 5 mg (prednisolone) comprimé orodispersible : {unités} comprimés le matin en une prise, à dissoudre dans un peu d'eau, pendant {jours} jours",
  doseMgKg=1, prises=1, dosageUnitaire=5, arrondi=1, doseMax=40, duree=5, durees=[3, 4, 5, 7],
  aideDuree="4 à 7 jours au domicile (Timone)", ages=[NRS, ENF, ADO], statutAMM="AMM", remboursement="Remboursé", source=TIM,
  aVerifier=AVERIF_CORT)
L("pred-20", "Prednisolone 20 mg, crise d'asthme (30 kg et plus)", "prednisolone", F4, BASE, ["Crise d'asthme"],
  "Solupred 20 mg (prednisolone) comprimé orodispersible : {unités} comprimés le matin en une prise, à dissoudre dans un peu d'eau, pendant {jours} jours",
  doseMgKg=1, prises=1, dosageUnitaire=20, arrondi=1, doseMax=40, duree=5, durees=[3, 4, 5, 7],
  aideDuree="4 à 7 jours au domicile (Timone)", poidsMin=30, ages=[ENF, ADO], statutAMM="AMM", remboursement="Remboursé", source=TIM,
  aVerifier=AVERIF_CORT)

# ---------- 5. Digestif ----------
L("sro", "Soluté de réhydratation orale", "soluté de réhydratation orale", F5, BASE, ["Gastro-entérite aiguë"],
  "Adiaril (soluté de réhydratation orale) poudre pour solution buvable : 1 sachet dans 200 mL d'eau faiblement minéralisée, à proposer à volonté par petites quantités très souvent, tant que la diarrhée dure",
  ages=[NRS, ENF], statutAMM="Sans AMM (dispositif ou produit)", remboursement="Remboursement sous conditions",
  conditionsRemboursement="enfant de moins de 5 ans.", consignes="Solution à conserver au réfrigérateur et à utiliser dans les 24 heures.")
L("macrogol", "Macrogol 4 g, constipation (6 mois à 8 ans)", "macrogol 4000", F5, BASE, ["Constipation"],
  "Forlax 4 g (macrogol 4000) poudre pour solution buvable en sachet : 1 sachet par jour le matin dans un verre d'eau ou de lait, dose à adapter (1 à 4 sachets selon l'âge) pour obtenir des selles molles quotidiennes, pendant {jours} jours",
  durees=[14, 30, 60, 90], aideDuree="au plus 3 mois chez l'enfant (AMM)", ages=[NRS, ENF], statutAMM="AMM", ageAMM="de 6 mois à 8 ans",
  remboursement="À vérifier", aVerifier="posologie par âge (1 sachet de 6 mois à 1 an, 1 à 2 de 1 à 4 ans, 2 à 4 de 4 à 8 ans) à vérifier dans le RCP.")

# ---------- 6. Soins locaux ----------
SERUM = "Sérum physiologique en unidoses (chlorure de sodium 0,9 %) : "
L("serum-nez", "Sérum physiologique, lavage du nez", "chlorure de sodium", F6, BASE, ["Rhinopharyngite", "Bronchiolite", "Laryngite aiguë", "Sinusite aiguë", "Otite moyenne aiguë purulente"],
  SERUM + "lavage du nez plusieurs fois par jour, en particulier avant les repas et le coucher",
  ages=[NN, NRS, ENF, ADO], statutAMM="Sans AMM (dispositif ou produit)", remboursement="À vérifier")
L("serum-yeux", "Sérum physiologique, lavage des yeux", "chlorure de sodium", F6, BASE, ["Conjonctivite"],
  SERUM + "lavage des yeux 4 à 6 fois par jour et à chaque écoulement, une unidose par œil, du coin interne vers le coin externe",
  ages=[NN, NRS, ENF, ADO], statutAMM="Sans AMM (dispositif ou produit)", remboursement="À vérifier")

# ---------- 7. Matériel et dispositifs ----------
MAT = dict(famille=F7, molecule="", ages=[NRS, ENF, ADO], remboursement="À vérifier")
L("chambre", "Chambre d'inhalation", situation=BASE, pathologies=["Crise d'asthme"],
  ligne="Chambre d'inhalation avec masque facial adapté à l'âge (embout buccal à partir de 4 à 6 ans) : 1", liees=["salbu-asthme"], **MAT)
L("orthese-cheville", "Orthèse stabilisatrice de cheville", situation=BASE, pathologies=["Entorse de cheville"],
  ligne="Orthèse stabilisatrice de cheville à coques latérales, taille adaptée, côté [droit ou gauche] : à porter pendant {jours} jours, puis sevrage progressif pendant la rééducation",
  duree=10, durees=[7, 10, 14, 21, 30], aideDuree="au moins 7 à 10 jours, tant que la rééducation n'a pas débuté ; consolidation en 1 mois (Trousseau)",
  source=TRS, **MAT)
L("chevillere", "Chevillère de maintien", situation=ALT, pathologies=["Entorse de cheville"],
  ligne="Chevillère de maintien élastique, taille adaptée, côté [droit ou gauche] : à porter pendant {jours} jours lors des activités",
  durees=[7, 10, 14, 21, 30], **MAT)
L("cannes", "Paire de cannes anglaises", situation=BASE, pathologies=["Entorse de cheville", "Traumatisme du genou"],
  ligne="Paire de cannes anglaises réglables, taille adaptée à l'enfant : appui selon la douleur, pendant {jours} jours",
  durees=[5, 7, 10, 14, 21], **MAT)
L("attelle-poignet", "Attelle de poignet amovible", situation=BASE, pathologies=["Traumatisme du poignet"],
  ligne="Attelle d'immobilisation du poignet amovible, taille adaptée, côté [droit ou gauche] : à porter jour et nuit pendant {jours} jours, retrait par la famille",
  duree=10, durees=[7, 10, 14, 21], aideDuree="fracture en motte de beurre : 10 jours, sans radiographie de contrôle, reprise du sport à la 3e semaine (Trousseau)",
  source=TRS, **MAT)
L("echarpe", "Écharpe coude au corps", situation=BASE, pathologies=["Fracture de la clavicule", "Traumatisme du coude ou de l'épaule"],
  ligne="Écharpe de maintien du membre supérieur (coude au corps), taille adaptée : à porter pendant {jours} jours",
  durees=[7, 10, 14, 21, 30], **MAT)
L("gilet", "Gilet d'immobilisation coude au corps", situation=ALT, pathologies=["Fracture de la clavicule", "Traumatisme du coude ou de l'épaule"],
  ligne="Gilet d'immobilisation coude au corps, taille adaptée : à porter jour et nuit pendant {jours} jours",
  durees=[7, 10, 14, 21, 30], **MAT)
L("attelle-genou", "Attelle de genou en extension", situation=BASE, pathologies=["Traumatisme du genou"],
  ligne="Attelle de genou en extension (type Zimmer), taille adaptée, côté [droit ou gauche] : à porter pendant {jours} jours",
  durees=[7, 10, 14, 21], aideDuree="hémarthrose sans lésion osseuse : attelle et béquillage jusqu'à la consultation de chirurgie à 2 ou 3 semaines (Trousseau)",
  source=TRS, **MAT)
L("collier", "Collier cervical souple", situation=BASE, pathologies=["Torticolis"],
  ligne="Collier cervical souple en mousse, taille adaptée : à porter pendant {jours} jours, à retirer progressivement",
  durees=[3, 5, 7], aVerifier="indication et durée à valider (page torticolis du protocole Trousseau non exploitée).", **MAT)
L("attelle-doigt", "Attelle de doigt", situation=BASE, pathologies=["Traumatisme des doigts"],
  ligne="Attelle de doigt (attelle dorsale ou syndactylie), doigt [à préciser], côté [droit ou gauche] : à porter en permanence pendant {jours} jours",
  durees=[10, 21, 30, 42], aideDuree="Mallet finger : attelle en hyperextension de l'IPD pendant 6 semaines sans la retirer ; fracture du col non déplacée : syndactylie et attelle 1 mois (Trousseau)",
  source=TRS, **MAT)
L("fauteuil", "Location de fauteuil roulant", situation=ALT, pathologies=["Traumatisme du genou"],
  ligne="Location de fauteuil roulant manuel adapté à la taille de l'enfant : pendant {jours} jours",
  durees=[7, 14, 21, 30], **MAT)

# ---------- 8. Conseils ----------
def C(id, pathologies, texte):
    L(id, texte[:60].rstrip(" ,;") + ("…" if len(texte) > 60 else ""), "", F8, BASE, pathologies, texte, ages=[])


C("cs-fievre", ["Fièvre"], "Découvrir l'enfant et lui proposer souvent à boire ; consulter rapidement avant 3 mois, si la fièvre dure plus de 48 à 72 heures ou si l'enfant change de comportement")
C("cs-antibio", ["Angine", "Otite moyenne aiguë purulente", "Sinusite aiguë", "Pneumonie", "Pneumonie atypique", "Pyélonéphrite aiguë", "Cystite",
                 "Impétigo étendu", "Dermohypodermite", "Morsure", "Érythème migrant", "Coqueluche"],
  "Donner l'antibiotique jusqu'au bout du traitement, même si l'enfant va mieux ; reconsulter si la fièvre persiste 48 heures après le début du traitement")
C("cs-asthme", ["Crise d'asthme"], "Consulter en urgence si la Ventoline ne soulage pas, si elle doit être reprise moins de 4 heures après ou si l'enfant a du mal à parler ; consultation de suivi chez le médecin traitant")
C("cs-bronchiolite", ["Bronchiolite"], "Lavages de nez avant les biberons, fractionner les repas ; consulter si l'enfant boit moins de la moitié de ses biberons, respire vite ou fait des pauses respiratoires")
C("cs-gea", ["Gastro-entérite aiguë"], "Proposer le soluté de réhydratation par petites quantités très souvent et reprendre l'alimentation habituelle dès que possible ; consulter en cas de vomissements persistants, de refus de boire ou de somnolence")
C("cs-entorse", ["Entorse de cheville"], "Repos, glace 20 minutes 3 à 4 fois par jour et jambe surélevée les premiers jours ; arrêt du sport pendant 60 jours ; consulter si aucune amélioration à J10")
C("cs-trauma", ["Traumatisme du genou", "Traumatisme du poignet", "Traumatisme du coude ou de l'épaule", "Fracture de la clavicule", "Traumatisme des doigts"],
  "Glace et membre surélevé les premiers jours ; consulter en urgence en cas de douleur croissante, de fourmillements ou de doigts froids, pâles ou bleus")
C("cs-tc", ["Traumatisme crânien léger"], "Surveillance par un adulte pendant 24 heures ; consulter en urgence en cas de vomissements répétés, de somnolence anormale, de maux de tête qui s'aggravent ou de troubles de l'équilibre ou du comportement")
C("cs-laryngite", ["Laryngite aiguë"], "Garder l'enfant au calme et le rassurer ; consulter en urgence si la respiration devient bruyante au repos ou difficile, ou si l'enfant bave ou ne peut plus avaler")
C("cs-varicelle", ["Varicelle"], "Ne jamais donner d'ibuprofène ni d'aspirine ; ongles coupés courts, douche quotidienne à l'eau tiède et au savon doux ; consulter si une lésion devient rouge, chaude et douloureuse ou si la fièvre réapparaît")
C("cs-rhino", ["Rhinopharyngite"], "Lavages de nez plusieurs fois par jour ; le nez qui coule et la toux peuvent durer 7 à 10 jours ; consulter en cas de fièvre de plus de 3 jours, de gêne respiratoire ou de douleur d'oreille")
C("cs-constipation", ["Constipation"], "Boire suffisamment, manger des fruits et des légumes ; passage aux toilettes à heure régulière après les repas, pieds posés sur un marchepied")
C("cs-morsure", ["Morsure"], "Laver la plaie à l'eau et au savon chaque jour ; consulter si la plaie devient rouge, chaude, gonflée ou douloureuse, ou en cas de fièvre")
C("cs-conjonctivite", ["Conjonctivite"], "Se laver les mains avant et après les soins, une compresse par œil ; consulter si l'œil devient douloureux, si la paupière gonfle ou si l'enfant voit moins bien")
C("cs-urticaire", ["Urticaire aiguë"], "Éviter le facteur déclenchant s'il est identifié ; appeler le 15 en cas de gonflement des lèvres ou de la langue, de gêne respiratoire ou de malaise")
C("cs-iu", ["Pyélonéphrite aiguë", "Cystite"], "Boire abondamment et uriner régulièrement, sans se retenir ; consulter si la fièvre persiste après 48 heures de traitement")

# ---------- Pathologies ----------
def P(nom, synonymes=None, conseils=None):
    d = {"nom": nom, "synonymes": synonymes or []}
    if conseils:
        d["conseilsDetailles"] = "\n".join("- " + c for c in conseils)
    return d


pathologies = [
    P("Angine", ["scarlatine", "pharyngite", "streptocoque"]),
    P("Otite moyenne aiguë purulente", ["OMA", "otite"]),
    P("Sinusite aiguë", ["sinusite maxillaire"]),
    P("Rhinopharyngite", ["rhume"]),
    P("Laryngite aiguë", ["laryngite sous-glottique", "toux rauque"], [
        "La laryngite donne une toux rauque, une voix cassée et parfois un bruit à l'inspiration, souvent la nuit.",
        "Garder l'enfant au calme et le rassurer : l'agitation et les pleurs aggravent la gêne.",
        "Donner le traitement prescrit pour la fièvre si besoin.",
        "Appeler le 15 si la respiration devient bruyante au repos ou difficile, si l'enfant bave, ne peut plus avaler ou devient pâle ou bleu.",
        "Les signes s'améliorent en général en 2 à 3 jours."]),
    P("Pneumonie", ["pneumopathie", "infection pulmonaire"]),
    P("Pneumonie atypique", ["mycoplasme", "pneumopathie atypique"]),
    P("Bronchiolite", [], [
        "La bronchiolite est une infection virale fréquente du nourrisson ; la toux peut durer 2 à 4 semaines.",
        "Laver le nez au sérum physiologique avant chaque repas et avant le coucher.",
        "Fractionner les repas : proposer de plus petites quantités plus souvent.",
        "Coucher l'enfant sur le dos, dans une pièce aérée, non surchauffée et sans tabac.",
        "Consulter si l'enfant boit moins de la moitié de ses biberons sur 3 repas consécutifs, respire vite, se creuse en respirant ou fait des pauses respiratoires.",
        "Appeler le 15 si l'enfant devient pâle, bleu, très fatigué ou difficile à réveiller."]),
    P("Crise d'asthme", ["exacerbation d'asthme", "asthme", "bronchospasme"], [
        "Ventoline avec la chambre d'inhalation : 1 bouffée par 2 kg de poids, au plus 10 bouffées par prise, 4 à 6 fois par jour.",
        "Poursuivre la Ventoline encore 4 jours après la disparition de la gêne, puis selon les besoins.",
        "Agiter le flacon avant chaque bouffée et laisser l'enfant respirer 5 à 10 fois dans la chambre après chaque bouffée.",
        "Donner la cortisone le matin, pendant toute la durée prescrite.",
        "Appeler le 15 si la gêne ne cède pas après la Ventoline, si l'enfant a du mal à parler ou si ses lèvres deviennent bleues.",
        "Consulter le médecin traitant pour faire le point sur le traitement de fond."]),
    P("Pyélonéphrite aiguë", ["PNA", "infection urinaire fébrile"]),
    P("Cystite", ["infection urinaire basse"]),
    P("Impétigo localisé", ["impétigo"]),
    P("Impétigo étendu", []),
    P("Dermohypodermite", ["cellulite", "érysipèle"]),
    P("Morsure", ["morsure de chien", "morsure de chat"]),
    P("Érythème migrant", ["maladie de Lyme", "Lyme", "piqûre de tique"]),
    P("Coqueluche", []),
    P("Gastro-entérite aiguë", ["GEA", "diarrhée aiguë", "vomissements"], [
        "Le risque principal est la déshydratation, surtout chez le nourrisson.",
        "Donner le soluté de réhydratation orale (SRO) par petites quantités (une cuillère ou une gorgée) toutes les 5 minutes en cas de vomissements, puis à volonté.",
        "Ne pas remplacer le SRO par de l'eau seule, des sodas ou des jus de fruits.",
        "Poursuivre l'allaitement maternel ; reprendre l'alimentation habituelle dès que les vomissements cessent.",
        "Se laver les mains après chaque change ou passage aux toilettes.",
        "Consulter en urgence si l'enfant refuse de boire, vomit tout, est somnolent, a les yeux creux, urine peu ou a du sang dans les selles."]),
    P("Constipation", []),
    P("Fièvre", ["hyperthermie"], [
        "La fièvre est une réaction normale à une infection ; elle n'est pas dangereuse en elle-même.",
        "Découvrir l'enfant, ne pas trop couvrir, garder la pièce à 19 ou 20 °C.",
        "Lui proposer à boire souvent, par petites quantités.",
        "Le traitement de la fièvre sert surtout au confort : inutile de réveiller l'enfant pour le donner.",
        "Respecter au moins 6 heures entre deux prises de paracétamol et ne pas dépasser 4 prises par 24 heures.",
        "Consulter rapidement si l'enfant a moins de 3 mois, si la fièvre dure plus de 48 à 72 heures, s'il est grognon, somnolent, très pâle, ou en cas de taches sur la peau qui ne s'effacent pas à la pression."]),
    P("Douleur aiguë", ["antalgie"]),
    P("Urticaire aiguë", ["urticaire", "allergie cutanée"]),
    P("Varicelle", [], [
        "La varicelle est contagieuse jusqu'à ce que toutes les lésions soient en croûtes.",
        "Ne jamais donner d'ibuprofène (Advil) ni d'aspirine : risque d'infection grave de la peau.",
        "Couper les ongles courts, douche quotidienne à l'eau tiède avec un savon doux, sécher en tamponnant.",
        "Ne pas appliquer de crème, talc ou pommade sur les lésions sans avis médical.",
        "Consulter si une lésion devient rouge, chaude, gonflée et douloureuse, si la fièvre réapparaît après quelques jours ou si l'enfant tousse ou respire mal."]),
    P("Conjonctivite", ["œil rouge"]),
    P("Traumatisme crânien léger", ["choc à la tête", "TC"], [
        "Surveiller l'enfant pendant les 24 heures qui suivent le choc ; il peut dormir, en vérifiant qu'il se réveille normalement.",
        "Donner du paracétamol si besoin pour la douleur.",
        "Éviter les écrans, le sport et les activités à risque de chute pendant quelques jours.",
        "Revenir aux urgences en cas de vomissements répétés, de somnolence anormale, de maux de tête qui s'aggravent, de troubles de l'équilibre, de la parole ou du comportement, de convulsion ou d'écoulement par le nez ou l'oreille."]),
    P("Entorse de cheville", ["entorse"], [
        "Les premiers jours : repos, glace (20 minutes, 3 à 4 fois par jour, sans contact direct avec la peau) et jambe surélevée.",
        "Porter l'orthèse prescrite au moins 7 à 10 jours, tant que la rééducation n'a pas commencé.",
        "La rééducation (6 séances) peut débuter vers le 5e jour, quand la douleur a diminué.",
        "La consolidation demande environ 1 mois ; pas de sport pendant 60 jours.",
        "Consulter en l'absence d'amélioration à 10 jours ou en cas d'entorses à répétition."]),
    P("Traumatisme du genou", ["entorse du genou", "hémarthrose"]),
    P("Traumatisme du poignet", ["motte de beurre", "fracture en motte de beurre", "entorse du poignet"]),
    P("Traumatisme du coude ou de l'épaule", ["coude", "épaule"]),
    P("Fracture de la clavicule", ["clavicule"]),
    P("Torticolis", []),
    P("Traumatisme des doigts", ["doigt", "mallet finger", "entorse du pouce"]),
]

# ---------- Examens (cadres diagnostiques) ----------
examens = []


def E(id, nom, type, ligne, groupe=None, pathologies=None, ordre=50, **k):
    d = dict(id=id, nom=nom, type=type, ligne=ligne, pathologies=pathologies or ([groupe] if groupe else []), ordre=ordre, statut="À valider")
    if groupe:
        d["groupe"] = groupe
    d.update(k)
    examens.append(d)


S = "Prélèvement sanguin : "
G = "Fièvre du nourrisson de moins de 3 mois"
E("fn3-sang", "Bilan sanguin de la fièvre avant 3 mois", "Biologie", S + "NFS, plaquettes, CRP, procalcitonine, hémoculture", G, ordre=10, source=TRS)
E("fn3-urine", "BU et ECBU par sondage", "Biologie", "Bandelette urinaire et ECBU par sondage urinaire", G, ordre=20, source=TRS)
G = "Sepsis"
E("sepsis-sang", "Bilan sanguin du sepsis", "Biologie", S + "NFS, plaquettes, CRP, procalcitonine, hémoculture, ionogramme sanguin, urée, créatinine, gaz du sang veineux, lactate, glycémie, TP, TCA, fibrinogène, ASAT, ALAT, bilirubine", G, ordre=10, source=TRS)
G = "Infection urinaire fébrile"
E("iu-urine", "BU et ECBU", "Biologie", "Bandelette urinaire et ECBU (par sondage avant l'acquisition de la propreté)", G, ["Pyélonéphrite aiguë"], ordre=20, source=GPIP)
E("iu-sang", "Bilan sanguin de l'infection urinaire fébrile", "Biologie", S + "NFS, CRP, procalcitonine, créatinine, hémoculture (avant 3 mois ou signes de gravité)", G, ["Pyélonéphrite aiguë"], ordre=10, source=GPIP)
E("iu-echo", "Échographie rénale et des voies urinaires", "Imagerie", "Échographie rénale et des voies urinaires", G, ["Pyélonéphrite aiguë"], ordre=60)
E("cystite-ecbu", "ECBU (cystite)", "Biologie", "Bandelette urinaire et ECBU avec antibiogramme", None, ["Cystite"], ordre=20)
G = "Déshydratation"
E("deshy-sang", "Bilan sanguin de la déshydratation", "Biologie", S + "ionogramme sanguin, urée, créatinine, glycémie, gaz du sang veineux", G, ["Déshydratation", "Gastro-entérite aiguë"], ordre=10, source=TRS)
E("copro", "Coproculture", "Biologie", "Coproculture (diarrhée glairo-sanglante, fièvre élevée ou retour de voyage)", None, ["Gastro-entérite aiguë"], ordre=30)
G = "Boiterie fébrile ou infection ostéo-articulaire"
E("ioa-sang", "Bilan sanguin de la boiterie fébrile", "Biologie", S + "NFS, plaquettes, CRP, 2 hémocultures, CPK", G, ordre=10, source=TRS)
E("ioa-radio", "Radiographie du segment douloureux", "Imagerie", "Radiographie du segment douloureux de face et de profil, et du bassin de face", G, ordre=60, source=TRS)
E("ioa-echo", "Échographie de hanche", "Imagerie", "Échographie de hanche (recherche d'épanchement)", G, ordre=61, source=TRS)
G = "Boiterie non fébrile"
E("boit-sang", "Bilan sanguin de la boiterie non fébrile", "Biologie", S + "NFS, plaquettes, CRP", G, ordre=10)
E("boit-radio", "Radiographies du bassin et des hanches", "Imagerie", "Radiographies du bassin de face et des deux hanches de profil", G, ordre=60)
G = "Pneumonie"
E("pneumo-radio", "Radiographie de thorax", "Imagerie", "Radiographie de thorax de face", G, ["Pneumonie", "Pneumonie atypique"], ordre=60, source=GPIP)
G = "Purpura fébrile"
E("purpf-sang", "Bilan sanguin du purpura fébrile", "Biologie", S + "NFS, plaquettes, CRP, procalcitonine, hémoculture, TP, TCA, fibrinogène", G, ordre=10, source=TRS,
  aVerifier="ne jamais retarder l'antibiothérapie en cas de purpura fulminans.")
G = "Purpura non fébrile"
E("purpnf-sang", "Bilan sanguin du purpura non fébrile", "Biologie", S + "NFS, plaquettes, frottis sanguin, TP, TCA, fibrinogène", G, ordre=10)
E("purpnf-bu", "Bandelette urinaire (purpura)", "Biologie", "Bandelette urinaire (hématurie, protéinurie)", G, ordre=20)
G = "Anémie"
E("anemie-sang", "Bilan sanguin de l'anémie", "Biologie", S + "NFS, plaquettes, réticulocytes, frottis sanguin, ferritine, CRP", G, ordre=10)
G = "Hémolyse"
E("hemolyse-sang", "Bilan d'hémolyse", "Biologie", S + "NFS, réticulocytes, LDH, haptoglobine, bilirubine totale et libre, test de Coombs direct, groupe sanguin, rhésus, RAI", G, ordre=10)
G = "Kawasaki"
E("kawa-sang", "Bilan sanguin de Kawasaki", "Biologie", S + "NFS, plaquettes, CRP, VS, albumine, natrémie, ASAT, ALAT, gamma-GT", G, ordre=10)
E("kawa-bu", "Bandelette urinaire (leucocyturie)", "Biologie", "Bandelette urinaire (leucocyturie aseptique)", G, ordre=20)
E("kawa-echo", "Échocardiographie", "Autre examen", "Échocardiographie (coronaires)", G, ordre=70)
G = "Malaise ou première convulsion non fébrile"
E("malaise-sang", "Bilan sanguin du malaise", "Biologie", S + "glycémie, ionogramme sanguin, calcium, magnésium", G, ordre=10, source=TRS)
E("malaise-ecg", "Électrocardiogramme", "Autre examen", "Électrocardiogramme (QT corrigé)", G, ordre=70)
G = "Douleur abdominale aiguë"
E("abdo-sang", "Bilan sanguin de la douleur abdominale", "Biologie", S + "NFS, CRP, lipase, ASAT, ALAT, bêta-HCG (adolescente)", G, ordre=10, source=TRS)
E("abdo-bu", "Bandelette urinaire (douleur abdominale)", "Biologie", "Bandelette urinaire", G, ordre=20)
E("abdo-echo", "Échographie abdominale", "Imagerie", "Échographie abdominale et pelvienne (appendicite, invagination)", G, ordre=60)
G = "Acidocétose diabétique"
E("acido-sang", "Bilan sanguin de l'acidocétose", "Biologie", S + "glycémie, cétonémie, gaz du sang veineux, ionogramme sanguin, urée, créatinine, phosphore, calcium", G, ordre=10)
G = "Ictère du nourrisson"
E("ictere-sang", "Bilan sanguin de l'ictère du nourrisson", "Biologie", S + "bilirubine totale et libre (et conjuguée), NFS, réticulocytes, groupe sanguin, rhésus, test de Coombs direct, ASAT, ALAT, gamma-GT", G, ordre=10)
G = "Intoxication"
E("intox-sang", "Bilan sanguin de l'intoxication", "Biologie", S + "paracétamolémie, alcoolémie, glycémie, ionogramme sanguin, gaz du sang veineux, lactate", G, ordre=10)
E("intox-ecg", "Électrocardiogramme (intoxication)", "Autre examen", "Électrocardiogramme", G, ordre=70)
G = "Mononucléose"
E("mni-sang", "Bilan sanguin de la mononucléose", "Biologie", S + "NFS, plaquettes, frottis sanguin, MNI-test, sérologie EBV, ASAT, ALAT", G, ordre=10)
G = "Coqueluche"
E("coq-pcr", "PCR coqueluche", "Biologie", "PCR Bordetella pertussis sur aspiration ou écouvillonnage nasopharyngé", G, ["Coqueluche"], ordre=30)
# Traumatologie
E("rx-cheville", "Radiographie de cheville", "Imagerie", "Radiographie de la cheville [droite ou gauche] de face et de profil", None, ["Entorse de cheville"], ordre=60,
  aVerifier="indication selon les critères d'Ottawa.")
E("kine-cheville", "Rééducation de la cheville", "Kinésithérapie",
  "Rééducation de la cheville [droite ou gauche] : 6 séances de travail proprioceptif, renforcement des muscles éverseurs et sevrage progressif de l'orthèse, à débuter à partir du 5e jour",
  None, ["Entorse de cheville"], ordre=80, source=TRS)
E("rx-poignet", "Radiographie du poignet", "Imagerie", "Radiographie du poignet [droit ou gauche] de face et de profil", None, ["Traumatisme du poignet"], ordre=60)
E("rx-genou", "Radiographie du genou", "Imagerie", "Radiographie du genou [droit ou gauche] de face et de profil", None, ["Traumatisme du genou"], ordre=60, source=TRS)
E("rx-coude", "Radiographie du coude", "Imagerie", "Radiographie du coude [droit ou gauche] de face et de profil", None, ["Traumatisme du coude ou de l'épaule"], ordre=60)
E("rx-clavicule", "Radiographie de la clavicule", "Imagerie", "Radiographie de la clavicule [droite ou gauche] de face", None, ["Fracture de la clavicule"], ordre=60)
E("rx-doigt", "Radiographie du doigt", "Imagerie", "Radiographie de la main [droite ou gauche] de face et de trois quarts", None, ["Traumatisme des doigts"], ordre=60, source=TRS)
E("ide-plaie", "Soins de plaie à domicile", "Soins infirmiers", "Soins infirmiers à domicile : nettoyage et pansement de la plaie tous les 2 jours jusqu'à cicatrisation", None, ["Morsure"], ordre=90)

packs = [
    dict(id="pk-angine", nom="Angine bactérienne", pathologies=["Angine"], lignes=["amox-angine", "para-susp", "cs-antibio"], statut="À valider"),
    dict(id="pk-oma", nom="OMA purulente", pathologies=["Otite moyenne aiguë purulente"], lignes=["amox-oma", "para-susp", "serum-nez", "cs-antibio"], statut="À valider"),
    dict(id="pk-asthme", nom="Sortie après crise d'asthme", pathologies=["Crise d'asthme"], lignes=["salbu-asthme", "chambre", "pred-5", "cs-asthme"], statut="À valider"),
    dict(id="pk-gea", nom="Gastro-entérite du nourrisson", pathologies=["Gastro-entérite aiguë"], lignes=["sro", "para-susp", "cs-gea"], statut="À valider"),
    dict(id="pk-bronchiolite", nom="Bronchiolite à domicile", pathologies=["Bronchiolite"], lignes=["serum-nez", "para-susp", "cs-bronchiolite"], statut="À valider"),
    dict(id="pk-fievre", nom="Fièvre de l'enfant", pathologies=["Fièvre"], lignes=["para-susp", "cs-fievre"], statut="À valider"),
    dict(id="pk-entorse", nom="Entorse de cheville bénigne", pathologies=["Entorse de cheville"],
         lignes=["orthese-cheville", "cannes", "para-susp", "ibu-susp-trauma", "cs-entorse"], examens=["kine-cheville"], statut="À valider"),
    dict(id="pk-poignet", nom="Motte de beurre du poignet", pathologies=["Traumatisme du poignet"],
         lignes=["attelle-poignet", "para-susp", "ibu-susp-trauma", "cs-trauma"], statut="À valider"),
]

donnees = dict(
    misAJour="2026-12-12",
    avertissement="Version de démonstration : toutes les lignes sont à valider par un pédiatre avant usage clinique. Doses, durées et remboursements à vérifier.",
    pathologies=pathologies, lignes=lignes, examens=examens, packs=packs,
)
import os
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "medicaments.json")
with open(out, "w") as f:
    json.dump(donnees, f, ensure_ascii=False, indent=1)
print(len(lignes), "lignes,", len(examens), "examens,", len(pathologies), "pathologies")
