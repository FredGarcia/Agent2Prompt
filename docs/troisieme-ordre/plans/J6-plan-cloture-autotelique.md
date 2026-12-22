# J6 — La clôture autotélique : plan

> **Décisions d'entrée** : J5c fusionné (PR n° 97, `811e20e`) ; consignation de J5b fusionnée (PR n° 96) ; consignation de J5c ouverte (PR n° 98). Trajectoire : J6 clôt le passage au troisième ordre ; il tranche R8, les articulations.
> **Base** : `main` à `811e20e`.
> **Statut** : ratifié le 2026-11-28, Z1 à Z4, (a) chacun, selon les recommandations. Réalisé dans la PR n° 99, fusionnée (`c5d14a3`) ; ses neuf points au-delà du plan, ratifiés par la fusion, consignés par la PR n° 100.

## 1. Objet

Le dépôt s'applique à lui-même le troisième ordre qu'il a donné à ses systèmes. Trois choses : il observe sa propre gouvernance (refus, reprises, délais de ratification) ; il lit l'Axiome 7E au troisième niveau ; il dit, pour chaque couplage, ce qui est prouvé et ce qui ne l'est pas, sans revendiquer plus que ses preuves (règle 3 de la section 10.5).

## 2. Ce qui existe

| Élément | État |
|---|---|
| Gouvernance du dépôt | plan, ratification, une PR par jalon, fusion, consignation au CHANGELOG des points hors plan ratifiés ; le développeur ratifie seul, sur l'avis d'un examinateur indépendant pour un relâchement |
| Traces | l'historique Git (fusions de PR, commits, dates), le CHANGELOG (« Décisions ratifiées (pull request n° N) »), `observatoire/propositions/` et `observatoire/examens/` |
| Ce que personne ne lit | délais entre une PR et sa fusion, reprises d'une PR, nombre de points hors plan, délai de consignation : rien ne les compte |
| Lecture 7E | section 6 : un niveau au-dessus de chaque spécification, pas au troisième ordre |
| Couplages | 1 et 3 actifs dans l'observatoire, avec limites déclarées ; 2 : catalogue des signaux, deux signaux exportés, la campagne de mesure D9 de l'orchestrateur réservée (J4 complet non mené) |
| R8 | ouvert : orchestrateur 4.0.0 (voie (a) du bilan du générateur, la voie (b) étant en vigueur), binôme par dossiers ou par n8n, méta-projet 12 facteurs × 7E |

## 3. Proposition

### 3.1 Le dépôt s'observe (Z1)

Une commande de l'observatoire, `depot`, lit l'historique Git et le CHANGELOG, hors ligne, sans jeton : pour chaque pull request fusionnée, le délai de son premier commit à sa fusion, ses reprises (commits au-delà du premier), ses points hors plan ratifiés, et le délai de sa consignation. Les refus de la CI ne laissent pas de trace dans l'historique : déclarés non mesurés.

### 3.2 Ce qu'on en fait (Z2)

Des comptes, médiane et maximum, recalculés à chaque appel, sans journal versionné ni enveloppe : lus avant chaque plan de jalon, ils disent la charge du développeur seul, que l'analyse nommait déjà comme goulet. Aucune proposition.

### 3.3 La viabilité (Z3)

Une section 10.8 d'`EVOLUTION.md` : un tableau par couplage, et pour le dépôt lui-même, avec sa boucle, ses preuves (invariants testés), son statut, prouvé, partiel ou non couvert, et ce qui manque. `tools/verifier.mjs` contrôle que chaque preuve citée existe et a ses tests. La lecture 7E de la section 6 gagne une colonne « Au troisième ordre ».

### 3.4 R8, les articulations (Z4)

Consignées en section 10.9 : OC3 clos par J6 ; l'orchestrateur 4.0.0 reste une option ultérieure, la voie (b) en vigueur ; le binôme se couple par ses dossiers d'échange, n8n en transport facultatif seulement ; le méta-projet 12 facteurs × 7E reste hors du dépôt, relié par le socle d'observation s'il exporte un jour.

### 3.5 Versions

observatoire 1.7.0, une dimension nouvelle ; `EVOLUTION.md` § 6 et § 10 ; `tools/verifier.mjs`.

## 4. Limites

- Le délai part du premier commit de la PR, pas de son ouverture : un proxy, l'historique ne gardant pas l'ouverture.
- Les refus de la CI et les poussées forcées restent hors de vue.
- Un seul sujet ratifie : la pluralité des sujets humains reste déclarée, non couverte.

## 5. Décisions à ratifier

| Id | Question | Options | Recommandé | Ratifié |
|---|---|---|---|---|
| Z1 | Source | (a) l'historique Git et le CHANGELOG, hors ligne ; (b) en plus, l'API GitHub, à la main, avec un jeton ; (c) un journal tenu à la main | (a) | (a) |
| Z2 | Forme | (a) des comptes recalculés, lus avant chaque plan ; (b) des enveloppes dans un journal versionné ; (c) un rapport par jalon | (a) | (a) |
| Z3 | Viabilité | (a) tableau en section 10.8, preuves vérifiées, colonne 7E ; (b) tableau sans contrôle ; (c) prose seulement | (a) | (a) |
| Z4 | R8 | (a) OC3 clos, 4.0.0 plus tard, binôme par dossiers, méta-projet hors du dépôt ; (b) ouvrir l'orchestrateur 4.0.0 comme jalon suivant ; (c) laisser R8 ouvert | (a) | (a) |

## 6. Réalisation

PR n° 99 : `observatoire` 1.7.0 (D13, commande `depot`), `EVOLUTION.md` § 5, § 6, § 10.5 (règle 8), § 10.7, § 10.8 et § 10.9, `tools/verifier.mjs`. Premiers comptes du dépôt : 79 pull requests, délai médian 27 min, maximum 16,7 h ; 21 reprises, 30 commits de plus ; 85 points hors plan ratifiés, médiane 7, sur 12 des 15 lignes « Décisions ratifiées » ; 16 consignations, délai médian 1,3 h, maximum 51,5 h ; en attente : n° 97. Viabilité : couplages 1 et 3 prouvés, couplage 2 et le dépôt partiels.
