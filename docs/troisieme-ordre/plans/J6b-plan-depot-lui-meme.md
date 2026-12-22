# J6b — Le dépôt lui-même : plan

> **Statut** : ratifié le 2026-11-30, K1 à K4, (a) chacun, selon les recommandations. Jalon choisi par le développeur après J3g : « Le dépôt lui-même ».

## 1. Objet

Dans la section 10.8 d'`EVOLUTION.md`, la ligne « Le dépôt lui-même » est la seule partielle. Elle compte quatre manques ; J6b en traite deux, à portée du dépôt :

- la lecture des comptes avant chaque plan, aujourd'hui une pratique sans preuve ;
- `EVOLUTION.md`, hors des formes propres de la section 10.7.

Les refus de la CI, que l'historique Git ne garde pas, et le sujet unique qui ratifie restent déclarés.

## 2. Ce qui existe

| Élément | État |
|---|---|
| Comptes du dépôt | `observatoire.mjs depot` (D13) lit l'historique Git en premier parent et le CHANGELOG ; il recalcule ses comptes à chaque appel, sans journal ; D13.INV-1 à D13.INV-3 |
| Lecture avant le plan | les comptes se lisent avant chaque plan, et se notent au journal local des ratifications, hors du dépôt ; rien ne prouve qu'ils ont été lus, ni lesquels |
| `EVOLUTION.md` | le contrat d'évolution, sans version, archive ni journal ; il change par une pull request que le développeur ratifie seul, sans examen ; la section 10.7 le dit hors des formes propres |
| Formes propres | le noyau de l'acceptable, et les constitutions d'exemple d'Agent2Dev et d'Agent2Test : chacune a une version et une archive ; `tools/verifier.mjs` la compare à la précédente et classe chaque changement ; un relâchement exige « Preuves : » et un examen indépendant au format `observatoire.examen/1`, objets `proposition`, `specification` ou `constitution` |
| Comptes lus avant ce plan | au commit `abfdd58` : 85 pull requests, délai médian 27 min, maximum 16,7 h ; 21 reprises, 30 commits de plus ; 133 points hors plan, médiane 8, lus sur 18 des 21 lignes ; 22 consignations, délai médian 2,1 h, maximum 51,5 h ; en attente : la n° 109 |

## 3. Proposition

### 3.1 Les comptes lus avant le plan, prouvés (K1)

- Toute section du CHANGELOG qui consigne un plan ratifié (« Décisions ratifiées avant la rédaction ») gagne une ligne « Comptes lus avant le plan (commit `…`) : … », recopiée de `observatoire.mjs depot` au commit sur lequel le plan s'appuie.
- `depot` gagne `--jusqua <commit>` : les comptes tels que l'historique et le CHANGELOG de ce commit les donnaient, à l'identique.
- `tools/verifier.mjs` recalcule chaque ligne, et refuse :
  - un compte qui diffère ;
  - un commit qui n'est pas un ancêtre de la section ;
  - une section de plan sans sa ligne, à partir de J6b, sans effet rétroactif.
- La CI du vérificateur extrait l'historique entier.
- Nouvel invariant `observatoire:D13.INV-4`, preuve de la ligne du dépôt.

### 3.2 `EVOLUTION.md`, forme propre (K2)

- Ses règles normatives deviennent une liste fermée de règles numérotées, `EV1` à `EVn`. Une vingtaine environ, reprises telles quelles des sections 1, 3, 4, 7, 8, 10.5 et 10.7, sans en changer le sens.
- Le document gagne une version (1.0.0), une archive de chaque version précédente et un journal.
- `tools/verifier.mjs` compare la liste à celle de l'archive précédente :
  - une règle ajoutée renforce le contrat ;
  - une règle retirée ou reformulée le relâche, et exige « Migration : », « Preuves : » (une proposition de l'observatoire tirée d'au moins deux instances, ou un incident) et un examen indépendant ;
  - une règle marquée de sûreté ne s'affaiblit jamais (règle 5 de la section 10.7).
- La prose autour des règles reste libre, et change par pull request comme aujourd'hui.

### 3.3 L'examen d'une révision du contrat (K3)

- Le format `observatoire.examen/1` gagne l'objet `evolution`, avec sa seule version.
- Le fichier : `observatoire/examens/evolution-<version>.md`.
- L'observatoire et le vérificateur le contrôlent comme celui d'une spécification : format, avis, réponse à un avis défavorable.

### 3.4 La viabilité (K4)

- La ligne du dépôt passe à « prouvé », avec les preuves `observatoire:D13.INV-1` à `D13.INV-4`, et des preuves tirées du vérificateur pour le contrat.
- Ce qui manque encore : les refus de la CI, non mesurés ; un seul sujet ratifie.
- La section 10.7 compte trois formes propres ; la section 10.9 le dit.

### 3.5 Versions

- `observatoire` 1.10.0 : D13.INV-4, `depot --jusqua`, examens d'objet `evolution`.
- `EVOLUTION.md` 1.0.0.
- `tools/verifier.mjs`, et sa CI.
- README, CHANGELOG, glossaire.

## 4. Limites

- La preuve montre que les comptes cités se tirent de l'historique d'avant le plan, pas que le développeur les a lus avant de décider : un indice, déclaré.
- Une règle reformulée compte comme un relâchement, même si elle renforce : c'est le sens prudent. Pour renforcer sans examen, on ajoute la règle plus forte ; retirer l'ancienne reste un relâchement.
- Les refus de la CI et les poussées forcées restent hors de vue ; un seul sujet ratifie.

## 5. Décisions à ratifier

| ID | Objet | Options | Recommandation | Ratifié |
|---|---|---|---|---|
| K1 | Preuve des comptes | (a) une ligne au CHANGELOG par plan, `depot --jusqua`, recalcul par le vérificateur ; (b) les plans eux-mêmes versionnés dans le dépôt ; (c) une pratique déclarée, sans preuve | (a) | (a) |
| K2 | `EVOLUTION.md`, forme propre | (a) règles numérotées, version, archives, journal, classement par le vérificateur ; (b) empreinte des sections normatives, tout changement examiné ; (c) une déclaration, sans outil | (a) | (a) |
| K3 | Examen du contrat | (a) objet `evolution` du format d'examen ; (b) objet `specification`, système `evolution` ; (c) sans examen, le développeur seul | (a) | (a) |
| K4 | Statut de la ligne du dépôt | (a) prouvé, avec ce qui manque : refus de la CI, sujet unique ; (b) partiel tant que les refus de la CI ne sont pas mesurés | (a) | (a) |

## 6. Réalisation

- **PR n° 111**, ouverte le 2026-12-02, un commit (`5591b14`), rebasé sur `bb10425` (fusion de la consignation n° 110) ; CI au vert, 14 contrôles ; le vérificateur de la CI, sur l'historique entier, recalcule la ligne des comptes à l'identique. Fusionnée le 2026-12-02 à 13 h 27 (`2204e4d`) ; les neuf points hors plan ratifiés, consignés par la PR n° 112.
- **`EVOLUTION.md` 1.0.0** : titre versionné ; `EV1` à `EV35`, marquées en place dans les sections 1 à 5, 7, 8, 10.5 et 10.7, treize de sûreté ; `EV15` nouvelle ; section 11, journal du contrat, entrée 1.0.0 avec le compte et l'empreinte des règles ; section 10.7, trois formes propres ; section 10.8, la ligne du dépôt prouvée, `D13.INV-1` à `D13.INV-5` ; sections 10.5, 10.9 et lecture 7E à jour.
- **observatoire 1.10.0** : D13.INV-4 et D13.INV-5 ; `depot --jusqua <commit> --ligne` ; `controlerComptesDesPlans`, `lireContrat`, `controlerContrat`, que `tools/verifier.mjs` appelle ; examen d'objet `evolution` ; modules `depot` (sections 4 et 5) et `examens` ; P15 ; 28 invariants ; archive 1.9.0 ; transmission.
- **CHANGELOG** : section J6b, avec la première ligne « Comptes lus avant le plan (commit `abfdd58`) : … », celle de la section 2 de ce plan.
- **Recettes** : observatoire 45 tests (4 nouveaux, 7 cas sous D11) ; outils 50 (2 nouveaux) ; orchestrateur 32 ; générateur 397 (1 ignoré) ; copie CRLF au vert.
- **Hors plan, à ratifier** (neuf points, listés dans la pull request) : D13.INV-5 et les deux contrôles dans l'outil de l'observatoire ; trente-cinq règles, dont les sections 2 et 5, et le choix des treize de sûreté ; `EV15` ; l'empreinte des règles dans l'entrée du journal et les contrôles des archives ; le classement complété (marque de sûreté gagnée ou perdue, numéro jamais repris, migration pour tout changement) ; `depot --ligne` et le refus d'un clone superficiel ; le point de départ lu du CHANGELOG, l'ancêtre du commit qui écrit la ligne ; le vérificateur sans historique Git ; la limite de l'empreinte, déclarée.
- **Écart au plan** : les preuves du contrat ne viennent pas « du vérificateur » mais de `observatoire:D13.INV-5`, seul citable au tableau de viabilité.
