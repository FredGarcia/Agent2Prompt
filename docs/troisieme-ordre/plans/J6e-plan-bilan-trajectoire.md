# J6e — Le bilan de la trajectoire : plan

> **Statut** : ratifié le 2026-12-08 : B1, B3 et B4 (a), tels que recommandés ; B2 révisé. Réalisé : pull requests n° 123 à 126. Choisi par le développeur après J2b, avec sa ligne réelle d'abord : « 1 et 4 ».

## 1. Objet

Le passage au troisième ordre est clos (`EVOLUTION.md`, section 10.9), puis prolongé par les jalons qui comblent la section 10.8 : vingt-six jalons en tout, de J0 à J2b. Les quatre lignes de la viabilité sont prouvées, sur des données d'épreuve.

Ce qui l'atteste est dispersé : les sections 10.6 à 10.9 du contrat, les entrées du CHANGELOG et leurs lignes de comptes, l'historique Git, et, hors du dépôt, le journal des ratifications et les plans. Le jalon rassemble en un bilan ce qui est prouvé, par quelles preuves, ce qui manque, et ce qu'a coûté la gouvernance.

## 2. Ce qui existe

| Élément | État |
|---|---|
| Le passage | ouvert par J0, clos par J6 (section 10.9) ; prolongé par J4a, J4b, J3f, J3g, J6b, J4c, J6c, J6d, J4d et J2b ; L1, les lectures utiles du générateur, hors trajectoire |
| Viabilité (section 10.8) | quatre lignes prouvées, 37 preuves testées ; ce qui manque : des données réelles, instances, campagnes, signaux, livrables du binôme et arbres ; un second sujet qui ratifie |
| Contrat | `EVOLUTION.md` 1.1.0 : 36 règles, dont 13 de sûreté ; une révision, par sa propre procédure (J6c) |
| Gouvernance | une ligne de comptes par plan, au CHANGELOG, recalculée par le vérificateur ; l'export des contrôles de la CI, que dépose chaque consignation |
| Précédent | `specs/generateur-skill-ticket/BILAN.md`, le bilan figé du prototype du générateur : en bref, critères, mesures, limites, écarts, suite |
| Hors du dépôt | le journal des ratifications : les décisions de trajectoire R1 à R8, chaque plan et ses choix, chaque pull request, le tableau des jalons ; l'analyse préparatoire ; les plans conservés ici, de J5b à J2b |
| Données réelles | les outils sont fusionnés (J2b) ; la première ligne « Instances lues » attend la mise en service sur le poste |
| Comptes lus avant ce plan | au commit `9d1eced`, la tête de la branche principale, aucune consignation en attente : 91 pull requests, délai médian 26 min, maximum 41,1 h ; 21 reprises, 30 commits de plus ; 197 points hors plan, médiane 8, lus sur 25 des 28 lignes ; 29 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : aucune ; 7 commits refusés sur 127 contrôlés, dans 4 des 119 pull requests relevées ; fusion malgré un refus : n° 14 |

## 3. Proposition

### 3.1 Le lieu (B1)

- Recommandé : **dans le dépôt, un bilan figé et daté**, `docs/troisieme-ordre/bilan.md`, sur le modèle du bilan du générateur. Le README le cite ; `EVOLUTION.md` reste inchangé.
- Autre voie : **une section 10.10 d'`EVOLUTION.md`**. Le contrat porterait son bilan ; mais il est une forme propre, qui ne change que par une révision (1.2.0, journal du contrat), et un bilan daté y vieillirait dans un texte qui doit rester vrai.
- Autre voie : **hors du dépôt**, un document remis ici, comme les plans. Rien à vérifier, rien que l'historique garde.

### 3.2 Le journal des ratifications (B2)

- Recommandé : **il reste hors du dépôt**. Le bilan en reprend ce qui dure : les décisions de trajectoire R1 à R8 et le tableau des jalons, chacun avec sa pull request, sa consignation et ce qu'il a apporté. Le reste se relit dans le CHANGELOG et l'historique Git, d'où le dépôt tire déjà ses comptes.
- Autre voie : **il entre au dépôt avec le bilan**, arrêté à sa date, `docs/troisieme-ordre/journal.md` : la trace complète de chaque décision, heures et contrôles compris ; une copie figée, qui ne suivra plus le journal tenu ici.
- Autre voie : **il entre au dépôt avec les plans conservés**, de J5b à J2b ; les plans de J1 à J5a ne sont plus ici.

### 3.3 Le contenu (B3)

- Recommandé : **par couplage, puis par jalon**. « En bref » ; les quatre lignes de la section 10.8, leur boucle résumée, leurs preuves, ce qui leur manque ; la gouvernance en chiffres : la ligne des comptes à la date du bilan, les points hors plan, les consignations, les refus de la CI, et les choix du développeur contre la recommandation ; les jalons, une ligne chacun ; ce qui reste ouvert, et les suites possibles.
- Autre voie : **par jalon seulement**, de J0 à J2b, dans l'ordre de leur fusion.
- Autre voie : **une page**, « En bref » : prouvé, manque, suites.

### 3.4 La vérification (B4)

- Recommandé : **vérifié, comme le reste**. `tools/verifier.mjs` contrôle que chaque jalon du tableau nomme une pull request fusionnée et son commit de fusion dans l'historique, que chaque preuve citée est un invariant défini et testé, et que la ligne des comptes citée se recalcule à son commit, comme celles des plans. L'observatoire en porte la règle, D13.INV-8, version 1.15.0.
- Autre voie : **figé, non vérifié**, comme le bilan du générateur : un état daté, que rien ne recalcule.

### 3.5 Moment et livraison

- **Ordre** : la ligne réelle d'abord, comme choisi ; le bilan la reprend, avec la section 10.8 que sa consignation aura mise à jour. Si elle tarde, le bilan s'ouvre sans elle et le dit dans ce qui manque.
- **Livraison**, B1 à B4 recommandés : une pull request, un commit, `spec(observatoire): version 1.15.0, le bilan de la trajectoire` : le bilan, D13.INV-8 et ses tests, l'appel du vérificateur et son test, README, glossaire, transmission ; au CHANGELOG, les décisions ratifiées de ce plan et ses comptes, lus au commit `9d1eced`.

## 4. Limites

- Le bilan dit ce que le dépôt prouve ; il ne prouve rien de plus, et ses preuves restent d'épreuve tant que les lignes réelles manquent.
- Daté, il vieillit : la section 10.8 reste la référence vivante, le bilan un état à sa date.
- Un seul sujet ratifie : le bilan le nomme, il ne le change pas.

## 5. Décisions ratifiées

- **B1 (a)** : dans le dépôt, un bilan figé et daté, `docs/troisieme-ordre/bilan.md`, cité par le README ; `EVOLUTION.md` inchangé.
- **B2 (a)** : le journal des ratifications reste hors du dépôt ; le bilan en reprend les décisions R1 à R8 et le tableau des jalons.
- **B3 (a)** : par couplage, puis par jalon : en bref, les quatre lignes de la section 10.8, la gouvernance en chiffres, les jalons, ce qui reste ouvert.
- **B4 (a)** : vérifié ; l'observatoire en porte la règle, D13.INV-8, version 1.15.0.
- **B2, révisé** le 2026-12-08 : « les choix contre la recommandation (six) et R1 à R8 viennent du journal, hors du dépôt doivent être à reconsidérer » ; retenu, les ancrer au dépôt, vérifiés : les lignes de plan du CHANGELOG complétées d'abord (pull request n° 123), puis chaque décision et chaque choix cités au bilan vérifiés au commit figé, tous ceux que le CHANGELOG marque.

## 6. Réalisation

- **Pull request n° 123**, préalable, ouverte le 2026-12-08 à 16 h 25 (`974561b`), CI au vert : six lignes du CHANGELOG complétées, R1 et R2 dans celle de la n° 71, R7 dans le plan de J5, R8 dans celui de J6, « contre la recommandation » pour M1, S3 et N2 ; deux points hors plan, à ratifier.
- **Pull request n° 123** fusionnée à 17 h 13 (`da51aba`) ; **consignation, pull request n° 124**, ouverte à 18 h 29 (`8f4a77b`), CI au vert, sans la ligne « Instances lues », pas encore donnée.
- **Consignation n° 124** fusionnée à 18 h 56 (`993c0c2`).
- **Pull request n° 125**, ouverte le 2026-12-08 à 19 h 01, un commit (`2ccc31a`) rebasé sur `993c0c2`, le bilan figé sur cette fusion ; CI au vert, 14 contrôles, le bilan vérifié par la CI sur l'historique entier ; fusionnée à 22 h 01 (`cb085fa`), vérifiée par l'API ; consignation, pull request n° 126 (`772d4bf`), CI au vert, export complété des n° 124 et 125, fusionnée le 2026-12-09 à 10 h 19 (`b3d1c23`).
- **observatoire 1.15.0** : D13.INV-8, `controlerBilan` ; module `depot`, section 7 ; P20 ; 35 invariants.
- **Le bilan** : 4 couplages, 26 jalons, 8 décisions, R1 à R8, et 6 choix contre la recommandation, chacun avec la ligne du CHANGELOG qui le marque, et ses comptes, tout vérifié au commit figé ; plus rien du journal ; la prose réduite à ce qui se vérifie.
- **Vérificateur** : vérifie le bilan ; sans historique Git, sa forme seule, et il le dit.
- **Mode d'emploi** : section 6.3, figer un bilan, en quatre pas ; une ligne de dépannage.
- **Recettes** : observatoire 61 (2 nouvelles), outils 53 (1 nouvelle), orchestrateur 32, analyse-projet 6, générateur 396 (1 ignoré) ; vérificateur au vert ; copie CRLF au vert.
- **Hors plan, ratifiés à la fusion** (dix points, listés dans la pull request) : la colonne « Hors plan » des jalons, vérifiée contre le CHANGELOG du commit figé ; la forme de l'en-tête et de la ligne « Comptes du dépôt », distincte de celle des plans ; la consignation reconnue à sa branche `docs/ratification-<n>` ; la date, au plus tôt du jour du commit figé ; un bilan nouveau qui se fige plus tard et remplace le précédent ; les lignes du vérificateur, sans bilan et sans historique Git ; la section 6.3 du mode d'emploi et sa ligne de dépannage ; les marqueurs reconnus, « (Rn) » ou « (…, Rn) », et « contre la recommandation » dans la parenthèse de la décision, avec la complétude dans les deux sens ; la prose réduite à ce qui se vérifie, sans les reprises, les refus nommés ni les dates ; le préalable n° 123, dernière ligne du tableau des jalons, et le total des points hors plan repris de la ligne des comptes.
