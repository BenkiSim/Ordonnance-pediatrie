# Scénarios de validation clinique

Chaque scénario se joue dans le module (serveur local ou page publiée). Cocher la case si le résultat obtenu est conforme ; sinon noter l'écart. Les tests automatiques (`node tests/run-tests.mjs`) vérifient déjà la mécanique ; ces scénarios servent à valider le contenu médical.

## 1. Calcul au poids et durée

| Cas | Saisie | Résultat attendu | OK |
|---|---|---|---|
| 1.1 | OMA, 12 kg, Amoxicilline OMA, durée 10 j | Clamoxyl 500 mg/5 mL : 5 mL matin et soir pendant 10 jours (80 mg/kg/j) | [ ] |
| 1.2 | OMA, 20 kg (plus de 2 ans), durée 5 j | 8 mL matin et soir pendant 5 jours | [ ] |
| 1.3 | OMA, 12 kg, sans choisir de durée | « pendant ? jours » et alerte rouge « Durée de traitement à choisir » | [ ] |
| 1.4 | Angine, 25 kg | 6 mL matin et soir pendant 6 jours (durée par défaut) | [ ] |
| 1.5 | Angine, 45 kg | Clamoxyl plafonné à 10 mL x 2 (2 g/j) avec alerte ; forme comprimé 1 g proposée (40 kg et plus) | [ ] |
| 1.6 | Morsure, 15 kg | Augmentin 100/12,5 : 4 mL 3 fois par jour pendant 5 jours ; boutons 3, 5, 7 j | [ ] |
| 1.7 | Allergie, OMA, 9 kg, cefpodoxime 10 j | Orelox : 4,5 mL matin et soir pendant 10 jours | [ ] |
| 1.8 | Cystite, 18 kg | Bactrim : 6,5 mL matin et soir pendant 5 jours | [ ] |
| 1.9 | Coqueluche, 6 kg | Zithromax : 3 mL en une prise par jour pendant 3 jours, alerte nouveau-né | [ ] |
| 1.10 | PNA, 11 kg, céfixime 7 j | Oroken : 2 mL matin et soir pendant 7 jours, rappel « 10 jours au total » | [ ] |
| 1.11 | Érythème migrant, 30 kg, doxycycline | 1 comprimé par jour pendant 14 jours, alerte d'arrondi (17 %) | [ ] |
| 1.12 | Durée libre | Saisir 8 dans « autre » pour une ligne : texte « pendant 8 jours », alerte info « durée différente des durées proposées » | [ ] |

## 2. Asthme

| Cas | Saisie | Résultat attendu | OK |
|---|---|---|---|
| 2.1 | Crise d'asthme, 14 kg, pack « Sortie après crise d'asthme » | Ventoline 7 bouffées 4 à 6 fois par jour, à poursuivre 4 jours après la disparition des signes ; Solupred 5 mg : 3 comprimés pendant 5 jours ; chambre d'inhalation dans l'ordonnance de matériel ; conseil | [ ] |
| 2.2 | 35 kg | Ventoline plafonnée à 10 bouffées (alerte « 10 bouffées par prise ») ; Solupred 20 mg proposé : 2 comprimés, alerte d'arrondi 14 % | [ ] |
| 2.3 | Décocher la chambre seule | Alerte « à prescrire avec Chambre d'inhalation » | [ ] |

## 3. Poids et forme

| Cas | Saisie | Résultat attendu | OK |
|---|---|---|---|
| 3.1 | Fièvre, 12 kg | Seul le Doliprane 2,4 % est affiché ; mention « 2 ligne(s) masquée(s) » | [ ] |
| 3.2 | Fièvre, 35 kg | Seul le Doliprane 500 mg est affiché | [ ] |
| 3.3 | Fièvre, sans poids | Les trois formes affichées | [ ] |
| 3.4 | Varicelle | Pas d'ibuprofène proposé ; Aerius signalé « Hors AMM dans cette indication » | [ ] |

## 4. Traumatologie et matériel

| Cas | Saisie | Résultat attendu | OK |
|---|---|---|---|
| 4.1 | Entorse de cheville, 30 kg, pack | Ordonnance de médicaments (antalgiques) ; ordonnance de matériel : orthèse 10 jours, cannes (durée à choisir) ; ordonnance de kinésithérapie : 6 séances | [ ] |
| 4.2 | Réglages, désactiver « Matériel dans une ordonnance à part » | Le matériel rejoint l'ordonnance de médicaments | [ ] |
| 4.3 | Traumatisme du poignet, pack motte de beurre | Attelle de poignet 10 jours, retrait par la famille | [ ] |
| 4.4 | Recherche « attelle » | Les attelles apparaissent dans les suggestions (ajout individuel) | [ ] |

## 5. Bilans par cadre diagnostique

| Cas | Saisie | Résultat attendu | OK |
|---|---|---|---|
| 5.1 | Bouton « Boiterie fébrile ou infection ostéo-articulaire » | Biologie : NFS, plaquettes / CRP / CPK / 2 hémocultures, rangés par groupe ; imagerie : radiographies et échographie de hanche | [ ] |
| 5.2 | Ajouter « Sepsis » en plus | Un seul « Prélèvement sanguin », analyses fusionnées sans doublon | [ ] |
| 5.3 | Recliquer sur un cadre actif | Le cadre entier est retiré | [ ] |
| 5.4 | Relire chaque cadre | Contenu conforme aux protocoles du service | [ ] |

## 6. Certificats et fiches

| Cas | Saisie | Résultat attendu | OK |
|---|---|---|---|
| 6.1 | Certificat « Enfant malade », 3 j à partir d'aujourd'hui | Dates du jour au surlendemain inclus ; identité laissée entre crochets | [ ] |
| 6.2 | Inaptitude à l'EPS partielle, 30 j, précisions | Texte du décret 88-977 avec les précisions | [ ] |
| 6.3 | Bronchiolite choisie | Bouton « Imprimer : Bronchiolite » sous l'ordonnance ; impression A4 lisible | [ ] |
| 6.4 | Panneau « Fiches conseils » | Les 8 fiches texte disponibles sans choisir de pathologie | [ ] |

## Points à trancher par le pédiatre

- Clarithromycine (angine) : dose maximale 500 mg/j (Trousseau) ou 1 g/j ; le mémo GPIP cite 15 ou 30 mg/kg/j selon les passages.
- Prednisolone : dose maximale de 40 mg/j retenue, absente du protocole Timone.
- Ibuprofène : 4 prises par jour au plus (Timone) ou 3 à 4 (Trousseau).
- Amoxicilline dans la pneumonie : 2 ou 3 prises par jour.
- Monuril : âge minimal de l'AMM chez l'adolescente.
- Forlax : posologie par âge à confirmer dans le RCP.
- Collier cervical dans le torticolis : indication et durée.
- Remboursement du matériel, du sérum physiologique, d'Aerius et de Forlax.
- Âge minimal d'AMM manquant (badge « Âge AMM ? ») pour plusieurs antibiotiques.
