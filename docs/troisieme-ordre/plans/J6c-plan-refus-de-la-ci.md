# J6c — Les refus de la CI : plan

> **Statut** : ratifié le 2026-12-06, F1 à F4, (a) chacun. Jalon choisi par le développeur après J4c : « Refus de la CI mesurés ».

## 1. Objet

La ligne du dépôt, en section 10.8 d'`EVOLUTION.md`, est prouvée ; il lui manque « les refus de la CI, non mesurés ; un seul sujet ratifie ». Le premier manque est le seul mesurable sans un second sujet. D13.INV-3 le déclare : l'historique Git ne garde pas les refus de la CI, ils restent donc non mesurés.

Le jalon les mesure sans rompre la règle locale de l'observatoire : « aucun outil ne se connecte au réseau » (D13.INV-1 : `depot` ne lit que l'historique et le CHANGELOG, hors ligne, sans jeton). Les refus entrent donc dans le dépôt lui-même, par un export versionné, que `depot` lit comme le reste de l'historique.

## 2. Ce qui existe

| Élément | État |
|---|---|
| `observatoire` 1.10.0, D13 | délais, reprises, points hors plan et consignations lus dans l'historique et le CHANGELOG ; D13.INV-3 : les refus de la CI « se déclarent non mesurés » ; D13.INV-4 : chaque plan cite ses comptes, recalculés par le vérificateur ; D13.INV-5 : le contrat d'évolution, forme propre, jamais encore révisé |
| La CI | 11 workflows : `verifier.mjs` sur chaque pull request, et une recette par spécification outillée, sous Linux et sous Windows, sur plusieurs versions de Node |
| La forge | l'API REST rend, pour chaque pull request, ses commits, et pour chaque commit, ses contrôles et leur conclusion ; l'API GraphQL n'est pas ouverte à la session de l'IA |
| Relevé d'essai, le 2026-12-06 | 114 pull requests fusionnées pour la forge ; `depot` en lit 112, 87 et 25 consignations, les n° 1 et 2 ayant été fusionnées sans merge commit ; 149 commits, dont 29 sans contrôle (les n° 1 à 3, d'avant la CI, et des commits poussés au milieu d'un lot, la CI ne jouant que la tête d'une poussée) ; 1 322 conclusions : 1 301 succès, 14 échecs, 6 ignorés, 1 annulé ; **7 commits refusés, dans 4 pull requests, les n° 14, 16, 67 et 68** ; **une fusion malgré un refus en tête, la n° 14** (recette sous Ubuntu, Node 20) |
| Comptes lus avant ce plan | au commit `606d011` : 87 pull requests, délai médian 27 min, maximum 41,1 h ; 21 reprises, 30 commits de plus ; 165 points hors plan, médiane 8, lus sur 21 des 24 lignes ; 25 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : aucune |

## 3. Proposition

### 3.1 L'export versionné (F1)

- Un fichier du dépôt, `observatoire/ci/controles.json`, au format fermé `observatoire.ci/1` : pour chaque pull request fusionnée, son numéro, sa branche, son merge commit ; pour chacun de ses commits, le nombre de ses contrôles conclus et le nom de ceux qui refusent. Trié, déterministe, sans date d'export.
- Le relevé se tire de l'API REST de la forge par `gh api`, hors de l'outil, selon les commandes du module `depot` : l'IA du dépôt le fait à chaque consignation, et le développeur peut le refaire. `observatoire.mjs ci importer` traduit les réponses brutes en export, hors ligne ; l'observatoire ne se connecte toujours à rien.
- Le vérificateur contrôle sa forme, et sa cohérence avec l'historique : chaque merge commit cité est une fusion de la branche principale ; chaque commit cité appartient à sa pull request.
- Le premier export, livré par ce jalon, couvre les 114 pull requests fusionnées avant lui.

### 3.2 La mesure (F2)

- Un **refus** : un commit dont au moins un contrôle conclut `failure`, `timed_out` ou `startup_failure`. Un contrôle ignoré, neutre ou annulé n'en est pas un, et un commit sans contrôle n'est ni refusé ni accepté : il est dit tel.
- Par pull request : ses commits contrôlés, ses commits refusés, les contrôles qui refusent, et une **fusion malgré un refus** quand le dernier commit, sa tête à la fusion, est refusé.
- Au résumé de `depot` : commits contrôlés et refusés, pull requests refusées au moins une fois, fusions malgré un refus, contrôles qui refusent le plus.

### 3.3 Les comptes cités (F3)

- La ligne qu'écrit `depot --ligne`, et que chaque plan cite (D13.INV-4), gagne un segment quand l'export existe au commit lu, par exemple « ; 7 commits refusés sur 120 contrôlés, dans 4 pull requests ; fusion malgré un refus : n° 14 ».
- Sans export au commit lu, la ligne ne change pas : les deux lignes déjà citées, aux commits `abfdd58` et `2204e4d`, se recalculent toujours à l'identique ; sans effet rétroactif.
- Le vérificateur recalcule le segment de l'export au commit cité, comme le reste.

### 3.4 Le contrat (F4)

- Une règle nouvelle, `EV36` : chaque consignation dépose l'export à jour, et le vérificateur contrôle qu'il couvre chaque pull request fusionnée avant le commit qui l'écrit.
- `EVOLUTION.md` passe en 1.1.0, la première révision du contrat par sa propre procédure (D13.INV-5) : une règle ajoutée, c'est un renforcement, qui cite sa migration ; l'archive `archives/EVOLUTION-v1.0.0.md` ; l'entrée 1.1.0 du journal du contrat, ses règles comptées et empreintes.
- Section 10.8 : la ligne du dépôt ne garde qu'« un seul sujet ratifie » dans ce qui lui manque ; ses preuves gagnent `observatoire:D13.INV-6`.

### 3.5 Versions et livraison

- `observatoire` 1.11.0 : D13.INV-6, l'export et sa lecture ; D13.INV-1 et D13.INV-3 étendues ; commande `ci importer` ; recette sur des exports d'épreuve.
- `EVOLUTION.md` 1.1.0 ; `tools/verifier.mjs` : la couverture de l'export et le segment recalculé.
- Une seule pull request ; README, CHANGELOG avec la ligne des comptes de la section 2 (`606d011`), glossaire, mode d'emploi de l'observatoire, transmission.

## 4. Limites

- L'export se lit tel que déposé : le vérificateur contrôle sa forme et sa cohérence avec l'historique, pas sa fidélité à la forge ; le développeur peut refaire le relevé et comparer.
- Une poussée forcée efface de la pull request les commits qu'elle remplace, et leurs refus avec eux.
- Un refus ne dit pas sa cause : une recette fragile, ou un poste de la CI défaillant, compte comme un défaut du code.
- Un seul sujet ratifie.

## 5. Décisions ratifiées

| ID | Objet | Options | Recommandation | Ratifié |
|---|---|---|---|---|
| F1 | Source des refus | (a) export versionné `observatoire/ci/controles.json`, relevé par `gh api` hors de l'outil, importé hors ligne, déposé à chaque consignation ; (b) un fichier donné à `depot --ci`, non versionné, hors des comptes cités ; (c) laisser les refus non mesurés | (a) | (a) |
| F2 | Ce qui se mesure | (a) par pull request, ses commits refusés, les contrôles qui refusent, et la fusion malgré un refus en tête ; (b) l'état de la tête à la fusion seulement | (a) | (a) |
| F3 | Comptes cités | (a) un segment de plus dans la ligne quand l'export existe au commit lu, recalculé par le vérificateur, sans effet rétroactif ; (b) la ligne inchangée, la CI au rapport de `depot` seulement | (a) | (a) |
| F4 | Contrat | (a) règle nouvelle `EV36`, `EVOLUTION.md` 1.1.0, première révision du contrat par sa procédure, avec sa migration ; (b) une pratique du module `depot`, sans règle | (a) | (a) |

## 6. Réalisation

- **PR n° 115**, ouverte le 2026-12-06 à 13 h 11, un commit (`4155125`), sur `606d011` ; CI au vert, 14 contrôles (vérificateur, recettes de l'observatoire et de l'installateur, sous Linux et sous Windows) ; à fusionner.
- **`EVOLUTION.md` 1.1.0** : `EV36` en section 5, après `EV15` ; 10.7 « `EV1` à `EV36` » ; 10.8, la ligne du dépôt prouvée par D13.INV-1 à D13.INV-6, ne manque que d'un second sujet ; 10.9 à jour ; entrée 1.1.0 du journal, 36 règles, dont 13 de sûreté, empreinte `77cd906a…`, avec sa migration ; archive `archives/EVOLUTION-v1.0.0.md`. Le vérificateur classe la révision : une règle ajoutée, aucun relâchement.
- **`observatoire` 1.11.0** : D13.INV-6 ; `ci importer <relevé> [--sortie <fichier>]` ; `controlerExportCi` ; module `depot`, section 6 (l'export, le relevé et l'import, ce qui se compte, ce que le vérificateur contrôle), recette en section 7 ; P16 ; 29 invariants ; 3 tests D13 de plus.
- **Premier export** : relevé réel par `gh api`, 2 min 34 s ; 114 pull requests, 149 commits, 120 contrôlés, 7 refusés (n° 14, 16, 67, 68), une fusion malgré un refus (n° 14) ; 22 commits sans contrôle dans la vue de `depot`.
- **CHANGELOG** : section J6c, la ligne « Comptes lus avant le plan (commit `606d011`) », la troisième du dépôt, sans segment de la CI, recalculée à l'identique.
- **Recettes** : outils 51, observatoire 48, orchestrateur 32, analyse-projet 6, générateur 396 (1 ignoré) ; copie CRLF au vert, vérificateur et observatoire.
- **Hors plan, à ratifier** (dix points, listés dans la pull request) : le relevé brut et `--sortie` ; ce que compte `controles` ; les refus de l'import ; les n° 1 et 2 gardées, confrontées par leur seul commit de fusion ; la couverture au dernier commit qui écrit l'export, comparé en LF, et les pull requests consignées ; le libellé du segment ; les pull requests non relevées ; un export hors format refusé par `depot` ; la recette du vérificateur qui suit la version du contrat ; la section 10.9.
- **Écarts au plan** : la section 3.3 donnait « dans 4 pull requests » ; le segment dit « dans 4 des 112 pull requests relevées ». La section 3.4 ne citait que les fusions d'avant le commit qui écrit l'export ; `EV36` y ajoute les pull requests consignées.

