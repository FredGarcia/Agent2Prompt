# Bilan du passage au troisième ordre

> Bilan figé le 2026-12-08, au commit `993c0c2`. Il dit ce que le dépôt prouve à ce commit, et ce qui lui manque. Tout ce qu'il cite du dépôt, ses comptes, ses couplages, ses jalons, ses décisions de trajectoire et les choix contre la recommandation, le vérificateur le vérifie à ce commit (`observatoire`, D13.INV-8), et rien de ce qui vient après ne le change ; ses cellules libres résument, sans rien citer d'autre. La référence vivante reste la section 10.8 d'`EVOLUTION.md`.

## En bref

- **Le passage** : vingt-six jalons, de J0 à J2b, dont L1, hors trajectoire ; chacun une pull request, sa fusion et sa consignation : cinquante-deux pull requests, de la n° 71 à la n° 122. Ouvert par la section 10 d'`EVOLUTION.md`, il a été clos par J6, puis prolongé par les jalons qui comblent ce qui manquait à la section 10.8 (section 10.9). Le préalable de ce bilan, la n° 123, qui a marqué au CHANGELOG les décisions et les choix qu'il cite, ferme le tableau de la section 3.
- **Ce qui est prouvé** : les quatre lignes de la viabilité, les trois couplages du troisième ordre et le dépôt lui-même. Chaque boucle est fermée, et chacun de ses maillons a ses invariants testés, dans les limites que dit sa dernière colonne.
- **Ce qui manque** : des données réelles, à la place des données d'épreuve, aux trois couplages ; un second sujet qui ratifie, aux quatre lignes.
- **Ce qu'a coûté la gouvernance** : 199 points au-delà des plans, tous ratifiés, puis consignés ; six choix contre la recommandation ; la seule fusion malgré un refus de la CI, n° 14, précède le passage.

## 1. Les couplages

Les quatre lignes de la section 10.8, à ce commit : leurs preuves, leur statut et ce qui leur manque y sont repris mot pour mot ; leur boucle, en bref.

| Couplage | En bref | Preuves | Statut | Ce qui manque |
|---|---|---|---|---|
| 1. Entre systèmes | les instances exportent ; l'observatoire relève, confronte entre instances et entre systèmes, propose ; un examen indépendant précède la ratification, et l'effet se suit dans les versions qui la portent | `observatoire:D1.INV-2`, `observatoire:D2.INV-1`, `observatoire:D2.INV-2`, `observatoire:D6.INV-1`, `observatoire:D4.INV-2`, `observatoire:D11.INV-1`, `observatoire:D5.INV-1` | prouvé | des données réelles : avec une seule instance sur le poste, les récurrences attendent la deuxième ; un seul sujet ratifie |
| 2. Entre description et pratique | le catalogue nomme le signal de chaque clause ; les signaux du binôme et les campagnes de mesure de l'orchestrateur sortent de leur instance, proposent au-delà de leur seuil ou sur un verdict sans effet, et la pratique suivante dit l'effet | `observatoire:D7.INV-1`, `observatoire:D10.INV-1`, `observatoire:D10.INV-2`, `observatoire:D5.INV-3`, `orchestrateur-c7e:D9.INV-1`, `orchestrateur-c7e:D9.INV-2`, `orchestrateur-c7e:D9.INV-3`, `orchestrateur-c7e:D12.INV-4`, `observatoire:D14.INV-1`, `observatoire:D5.INV-2` | prouvé | des campagnes réelles, à la place des campagnes d'épreuve ; des signaux réels, à la place des décisions d'épreuve ; un seul sujet ratifie |
| 3. Avec les valeurs | le binôme, l'orchestrateur et les arbres du générateur refusent avant l'action et exportent leurs refus ; une règle trop large remonte ; la révision des formes propres, sous examen indépendant, décide | `observatoire:D7.INV-1`, `observatoire:D8.INV-1`, `observatoire:D8.INV-2`, `observatoire:D11.INV-1`, `observatoire:D9.INV-1`, `observatoire:D12.INV-1`, `orchestrateur-c7e:D13.INV-1`, `orchestrateur-c7e:D13.INV-2`, `orchestrateur-c7e:D13.INV-3`, `orchestrateur-c7e:D13.INV-4`, `generateur-skill-ticket:D10.INV-1`, `generateur-skill-ticket:D10.INV-2`, `generateur-skill-ticket:D10.INV-3`, `generateur-skill-ticket:D10.INV-4` | prouvé | le binôme construit et ses livrables réels, à la place des livrables d'épreuve ; des arbres réels, leurs refus, leurs kits et leurs démos, à la place des arbres d'exemple ; un seul sujet ratifie |
| Le dépôt lui-même | un plan ratifié, une pull request, sa fusion, sa consignation ; les comptes que chaque plan cite, recalculés ; les refus de la CI, exportés ; le contrat d'évolution, révisé par sa propre procédure | `observatoire:D13.INV-1`, `observatoire:D13.INV-2`, `observatoire:D13.INV-3`, `observatoire:D13.INV-4`, `observatoire:D13.INV-5`, `observatoire:D13.INV-6` | prouvé | un seul sujet ratifie |

Chaque preuve est un invariant que sa spécification définit et dont la ligne de recette cite des tests : le vérificateur les contrôle dans la section 10.8, et ce bilan les reprend tels qu'ils y sont à ce commit.

Le premier couplage s'est fermé le premier, avec l'export de l'orchestrateur (J1c), sur l'observatoire local (J2) ; le troisième, avec l'export des refus du binôme (J3c), puis s'est étendu à l'orchestrateur et au générateur (J3f, J3g) ; le deuxième, ouvert par le catalogue des signaux (J4 réduit), s'est prouvé par la boucle des campagnes de mesure (J4b), et les signaux du binôme, qui proposent depuis J4d, y ont ajouté leurs preuves. Le dépôt s'est prouvé lui-même quand les comptes de chaque plan se sont recalculés et que le contrat d'évolution est devenu une forme propre (J6b).

## 2. La gouvernance en chiffres

- Comptes du dépôt (commit `993c0c2`) : 92 pull requests, délai médian 26 min, maximum 41,1 h ; 21 reprises, 30 commits de plus ; 199 points hors plan, médiane 8, lus sur 26 des 29 lignes ; 30 consignations, délai médian 2,1 h, maximum 76,0 h ; en attente : aucune ; 7 commits refusés sur 129 contrôlés, dans 4 des 121 pull requests relevées ; fusion malgré un refus : n° 14

Cette ligne est celle qu'écrit `depot --jusqua 993c0c2 --ligne`, de tout l'historique du dépôt. Le passage y pèse ainsi :

- **Points hors plan** : les 199 sont tous ceux du tableau de la section 3. J0 ne dit pas leur nombre ; les autres lignes en portent de 2 à 12, chacun ratifié par le développeur, puis consigné.
- **Consignations** : une par jalon (section 3).
- **Refus de la CI** : la seule fusion malgré un refus, n° 14, précède le passage, qui commence à la n° 71.

### Les choix contre la recommandation

Chaque plan propose ses options, l'une recommandée. Six décisions, que la ligne de leur plan marque « contre la recommandation » au CHANGELOG, en ont retenu une autre :

| Plan du jalon | Décision | Choix du développeur |
|---|---|---|
| J3f | G3 | un kit dev produit par l'orchestrateur, selon le contrat SA8 |
| J3g | H4 | les captures prises sur l'environnement de démonstration, après l'application du kit démo |
| J3g | H6 | les écarts entre capture et image décrits par l'IA, le développeur tranchant |
| J6d | M1 | la règle « Local » graduée, au degré 2, l'exploration en direct comprise |
| J4d | S3 | les mêmes seuils, dès une instance, sur vingt décisions |
| J2b | N2 | tout ce qui tourne, sans viser |

## 3. Les jalons

Un par ligne, dans l'ordre de leur fusion, jusqu'au préalable de ce bilan : la pull request du jalon et son commit de fusion, sa consignation et le sien, les points hors plan que le CHANGELOG en dit ratifiés, « — » quand il ne dit pas leur nombre, et ce que le jalon a apporté.

| Jalon | Pull request | Fusion | Consignation | Hors plan | Apport |
|---|---|---|---|---|---|
| J0 — cadre et vocabulaire | n° 71 | `4c7df30` | n° 72, `7ca1736` | — | la section 10 d'`EVOLUTION.md`, les ordres cybernétiques |
| J1 — socle d'observation | n° 73 | `e8d6329` | n° 74, `6c9671d` | 2 | `socle-observation` 1.0.0, le format des enveloppes |
| J1b — export du générateur | n° 75 | `6fc6231` | n° 76, `80b7508` | 4 | le générateur exporte ses observations |
| J2 — observatoire local | n° 77 | `26c3319` | n° 78, `b4247f5` | 4 | `observatoire` 1.0.0, le relevé, la confrontation, les propositions et leur suivi |
| J1c — export de l'orchestrateur | n° 79 | `cb68672` | n° 80, `4d26a5f` | 12 | l'orchestrateur exporte ; la confrontation entre systèmes ; le premier couplage fermé |
| J3a — noyau commun de l'acceptable | n° 81 | `81fcad7` | n° 82, `7326a39` | 12 | `socle-acceptable` 1.0.0, douze invariants du noyau |
| J3b — l'acceptable actif dans le binôme | n° 83 | `829ff3a` | n° 84, `e2bd476` | 10 | constitutions épinglées, gardes qui citent leur règle, refus et faux refus |
| J3c — export des refus et observatoire | n° 85 | `055a43b` | n° 86, `79a3faa` | 10 | l'export du binôme, la confrontation de l'acceptable ; le troisième couplage fermé |
| J3d — contrat des kits | n° 87 | `8059346` | n° 88, `a87812e` | 6 | le contrat des kits, sur leur fabrication existante |
| J3e — export des kits | n° 89 | `9e93c67` | n° 90, `9520808` | 5 | les kits sortent de leur instance et se comptent |
| J4 réduit — catalogue des signaux | n° 91 | `66c83a8` | n° 92, `4f01e24` | 7 | la section 10.6, quatorze clauses de second ordre ; le deuxième couplage ouvert |
| J5a — révision des formes propres | n° 93 | `11ceaa2` | n° 94, `353d214` | 5 | la section 10.7 ; l'examen indépendant avant toute ratification |
| J5b — révision dans l'instance | n° 95 | `aedf061` | n° 96, `0283f55` | 8 | la constitution d'une instance, révisée dans l'instance |
| J5c — observateur extérieur dans le générateur | n° 97 | `811e20e` | n° 98, `7afa7ce` | 6 | l'observateur d'ordre 3 du générateur, sur un autre modèle |
| J6 — clôture autotélique | n° 99 | `c5d14a3` | n° 100, `e390b0b` | 9 | le dépôt observé ; les sections 10.8 et 10.9 ; le passage clos |
| J4a — campagne de mesure | n° 101 | `a5fc4f5` | n° 102, `10bfc9c` | 8 | la campagne de l'orchestrateur, préenregistrée, avec un évaluateur indépendant |
| L1 — lectures utiles du générateur, hors trajectoire | n° 103 | `a0e760e` | n° 104, `0f0c778` | 10 | des extraits à la place des lectures entières |
| J4b — boucle du deuxième couplage | n° 105 | `4eb90f8` | n° 106, `9447671` | 6 | les campagnes closes exportées, les propositions « valeur » ; le deuxième couplage prouvé |
| J3f — l'acceptable de l'orchestrateur | n° 107 | `92c833c` | n° 108, `d4b4f91` | 9 | la garde de l'orchestrateur et son kit dev |
| J3g — l'acceptable du générateur | n° 109 | `abfdd58` | n° 110, `bb10425` | 12 | la garde des arbres, leurs kits dev et démo, la démo jouée ; l'acceptable partout |
| J6b — le dépôt lui-même | n° 111 | `2204e4d` | n° 112, `59b2429` | 9 | les comptes de chaque plan, recalculés ; le contrat d'évolution, forme propre ; la ligne du dépôt prouvée |
| J4c — les signaux des experts | n° 113 | `015cac3` | n° 114, `606d011` | 11 | les experts Java et analyse de projet mesurent leurs signaux ; aucun signal du catalogue sans mesure |
| J6c — les refus de la CI | n° 115 | `40a76c5` | n° 116, `1d49990` | 10 | l'export des contrôles de la CI ; la première révision du contrat, EV36 |
| J6d — le relevé automatisé | n° 117 | `4551ec2` | n° 118, `83822ca` | 10 | `releve-ci.mjs`, seul outil au réseau, en lecture seule ; la règle « Local » au degré 2 |
| J4d — les propositions du binôme | n° 119 | `7de0606` | n° 120, `b04071d` | 6 | les signaux du binôme proposent à Agent2Dev, et leur effet se suit |
| J2b — les données réelles | n° 121 | `ffe7a96` | n° 122, `9d1eced` | 6 | `inscrire --essai` et `etat --ligne`, la mise en service d'instances réelles |
| J6e — préalable du bilan | n° 123 | `da51aba` | n° 124, `993c0c2` | 2 | les décisions de trajectoire et les choix contre la recommandation, marqués au CHANGELOG |

## 4. Les décisions de la trajectoire

Les décisions de la trajectoire, R1 à R8, chacune marquée au CHANGELOG dans la ligne qui la consigne, celle d'un plan ou d'une pull request ; leur objet et leur choix, en bref :

| Décision | Objet | Choix ratifié | Consigné |
|---|---|---|---|
| R1 | Définition du troisième ordre | ses trois couplages : entre systèmes, entre description et pratique, avec les valeurs | pull request n° 71 |
| R2 | Vocabulaire | `OC1` à `OC3` pour les ordres cybernétiques, `N1` à `N3` pour les niveaux d'observation | pull request n° 71 |
| R3 | Périmètre pilote | le générateur et l'orchestrateur | plan du jalon J1 |
| R4 | Socle d'observation | une spécification non transmissible | plan du jalon J1 |
| R5 | Canal de retour | observatoire local, propositions par pull request, aucune donnée brute dans un dépôt | plan du jalon J1b |
| R6 | Modèle de l'acceptable | un noyau commun de ce que tous refusent, les constitutions autour | plan du jalon J3a |
| R7 | Révision des formes propres | trois jalons, J5a, J5b et J5c ; le développeur ratifie seul, après l'avis consigné d'un examinateur indépendant | plan du jalon J5 |
| R8 | Articulations | le troisième ordre clos par J6, l'orchestrateur 4.0.0 plus tard, le binôme par ses dossiers d'échange, le méta-projet hors du dépôt | plan du jalon J6 |

## 5. Ce qui reste ouvert

- **Les données réelles.** Les outils sont fusionnés (J2b) : sur le poste, `inscrire --essai`, puis `inscrire`, `relever` et `etat --ligne`, dont la ligne, citée au CHANGELOG, mettra à jour ce qui manque à la section 10.8. La première récurrence attend deux projets où exporte un même système.
- **Un second sujet qui ratifie.** Le développeur ratifie seul, sur l'avis d'un examinateur indépendant, un observateur sur un autre modèle. La ratification par deux sujets humains distincts, référent, pair ou commanditaire, s'ajoutera à l'examen quand d'autres prendront part à la gouvernance (`observatoire`, point d'extension E2).
- **La pratique réelle des systèmes.** Des campagnes de mesure de l'orchestrateur sur de vrais tickets, avec un évaluateur indépendant ; des arbres réels du générateur, leurs refus, leurs kits et leurs démos ; le binôme construit, et ses livrables.
- **Le relevé de la forge.** `releve-ci.mjs relever --complet` refait l'export entier ; rien ne le joue à intervalle régulier.
- **L'orchestrateur 4.0.0**, où le skill de ticket remplacerait la fiche de transformation, reste une option ultérieure (section 10.9).

## 6. Reproduire

```bash
node tools/verifier.mjs                                               # recalcule ce bilan à son commit
node specs/observatoire/outils/observatoire.mjs depot --jusqua 993c0c2 --ligne
git show 993c0c2:EVOLUTION.md                                        # la section 10.8, à ce commit
git log --first-parent --merges --oneline 993c0c2                   # les fusions des jalons
git show 993c0c2:CHANGELOG.md | grep '^- Décisions ratifiées'         # les décisions et les choix, marqués
```
