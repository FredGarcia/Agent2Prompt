---
name: depot
description: Le dépôt observé (D13) : la gouvernance du dépôt Agent2Prompt lue dans son historique Git et son CHANGELOG, hors ligne, sans jeton ; par pull request fusionnée, le délai de son premier commit à sa fusion, ses reprises, les points hors plan que sa consignation dit ratifiés et le délai de cette consignation ; des comptes, médiane et maximum, recalculés à chaque appel, lus avant chaque plan de jalon et cités au CHANGELOG, que le vérificateur recalcule ; le contrat d'évolution, forme propre, comparé à sa version archivée ; rien n'est écrit ni proposé. À lire pour lancer et lire la commande depot, citer ses comptes dans un plan, ou réviser EVOLUTION.md.
dimensions: [D13]
status: active
---

# Module `depot` (D13)

Le dépôt donne le troisième ordre à ses systèmes ; il se l'applique ici à lui-même (`EVOLUTION.md`, section 10.8). Sa gouvernance a une forme fixe : un plan, sa ratification par le développeur, une pull request par jalon, sa fusion, puis sa consignation, une pull request qui inscrit au CHANGELOG les points au-delà du plan que le développeur a ratifiés, sur une ligne « Décisions ratifiées (pull request n° N) ». Le développeur ratifie seul : sa charge, que l'analyse du passage au troisième ordre nommait déjà comme le goulet, devient observable. Ce module dit ce que l'observatoire en lit, et ce qu'il n'en lit pas ; depuis la version 1.10.0, comment chaque plan cite les comptes lus avant lui, et comment le contrat d'évolution, `EVOLUTION.md`, se garde comme une forme propre.

## 1. Ce que la commande lit

```
node specs/observatoire/outils/observatoire.mjs depot [--depuis AAAA-MM-JJ] [--jusqua <commit>] [--json | --ligne]
```

- L'historique Git de la branche courante du clone, en premier parent : les fusions de pull request par merge commit, de sujet « Merge pull request #N from <propriétaire>/<branche> ». Une autre fusion, un commit direct, ou une fusion sans commit propre ne se comptent pas.
- Pour chaque fusion, les commits de la pull request, du premier parent de la fusion à son second, avec leur date de commit.
- Le `CHANGELOG.md` du clone : ses lignes « - Décisions ratifiées (pull request n° N) : … » ; la première d'une pull request compte, le journal allant du plus récent au plus ancien.

Rien d'autre : ni l'API de la forge, ni jeton, ni réseau, ni le magasin ; la commande n'écrit rien, ni journal, ni enveloppe, ni proposition, et se recalcule à chaque appel (D13.INV-1). `--depuis` ne garde que les pull requests fusionnées ce jour-là ou après. `--jusqua <commit>` lit l'historique jusqu'à ce commit, et le CHANGELOG tel qu'il était à ce commit : les comptes tels qu'ils se lisaient alors, à l'identique. `--ligne` les écrit en une seule ligne, celle qu'un plan cite (section 4) ; elle ne se combine ni avec `--json`, ni avec `--depuis`, et refuse un clone superficiel. Un clone superficiel tronque l'historique : la commande le signale, et compte ce qu'il garde.

## 2. Comptes

Une pull request de branche `docs/ratification-<n>` est la consignation de la n° n : elle compte pour elle, jamais comme une de plus (D13.INV-2). Pour chaque autre pull request, `--json` rend, dans `pullRequests`, dans l'ordre des fusions :

| Champ | Ce qu'il dit |
|---|---|
| `pr`, `branche`, `fusion` | son numéro, sa branche, la date de sa fusion |
| `commits`, `reprises` | ses commits ; ses reprises, les commits au-delà du premier |
| `delai` | en secondes, de la date du plus ancien de ses commits à celle de sa fusion |
| `consignation` | la pull request qui la consigne, sa fusion et son délai, de la fusion consignée à la sienne ; `null` sans consignation |
| `horsPlan` | le nombre de points hors plan que sa ligne « Décisions ratifiées » dit ratifiés ; `null` si elle n'en a pas, ou ne dit pas leur nombre |
| `ratifiee` | si le CHANGELOG a sa ligne « Décisions ratifiées » |

Et, dans `resume` : le nombre de pull requests ; leur délai médian et maximal ; les pull requests reprises et les commits de plus ; les points hors plan, leur médiane, les lignes lisibles et les lignes en tout ; les consignations, leur délai médian et maximal, et celles qui sont en attente, fusionnées après la dernière pull request consignée, sans consignation ; enfin `refusCi`, toujours `non mesurés` (D13.INV-3). La ligne de commande écrit ces comptes en six lignes, les durées en secondes, minutes ou heures.

Les points hors plan se lisent dans la ligne, en lettres ou en chiffres : « les huit points au-delà du plan », « les quatre précisions apparues à la réalisation », « le point … », « aucun point … ». Une ligne qui ne dit pas son nombre, comme « la rédaction de la section 10 », reste hors des comptes : un nombre ne se devine pas.

## 3. Lecture et limites

- Les comptes se lisent avant chaque plan de jalon, ensemble, et le plan les cite (section 4) : un délai médian qui monte dit un développeur seul qui ne suit plus ; des reprises, des pull requests rendues avant d'être prêtes ; des points hors plan nombreux, des plans sous-spécifiés ; une consignation en attente, une boucle de gouvernance qui ne s'est pas refermée.
- Le délai part du plus ancien commit d'une pull request, pas de son ouverture, que l'historique ne garde pas : un proxy, qui compte aussi le temps de la rédaction.
- Les refus de la CI, ses relances et les poussées forcées ne laissent pas de trace dans l'historique : ils se déclarent non mesurés, et non nuls.
- Seules les fusions par merge commit se lisent : une pull request fusionnée par squash ou par rebase reste hors de vue.
- La ligne qu'un plan cite prouve que ses comptes se tirent de l'historique d'avant lui, pas que le développeur les a lus avant de décider : un indice, déclaré comme tel.
- L'empreinte d'une version du contrat garde ses règles d'une retouche qui ne passe pas par son entrée ; une retouche de l'entrée elle-même ne se voit qu'au diff de la pull request, que le développeur ratifie.
- Un seul sujet ratifie : ces comptes sont ceux d'une gouvernance à un sujet, et ne classent personne.
- Aucune proposition, aucun journal versionné, aucune enveloppe : la gouvernance du dépôt n'est pas un système qui exporte, et l'observatoire ne propose rien sur elle.

## 4. Comptes cités avant le plan

Chaque plan de jalon ratifié cite les comptes lus avant lui (D13.INV-4). La section du CHANGELOG qui consigne sa ratification, sous sa ligne « - Décisions ratifiées avant la rédaction (plan du jalon … », porte une ligne, une seule :

```
- Comptes lus avant le plan (commit `abfdd58`) : 85 pull requests, délai médian 27 min, maximum 16,7 h ; 21 reprises, 30 commits de plus ; 133 points hors plan, médiane 8, lus sur 18 des 21 lignes ; 22 consignations, délai médian 2,1 h, maximum 51,5 h ; en attente : n° 109
```

- Le développeur la tire, avant de rédiger le plan, de `depot --jusqua <commit> --ligne`, au commit sur lequel le plan s'appuie, d'ordinaire la tête de la branche principale.
- `tools/verifier.mjs` la recalcule, par `controlerComptesDesPlans` : le commit est un ancêtre de celui qui écrit la ligne, ou de la branche courante tant qu'elle n'est pas commitée ; les comptes de l'historique et du CHANGELOG de ce commit donnent la même ligne, au caractère près.
- L'obligation part de la plus ancienne section qui cite ses comptes, celle du jalon J6b, sans effet rétroactif : chaque section de plan plus récente a la sienne ; une ligne de comptes sans plan dans sa section, ou deux dans la même, sont refusées.
- Sans historique Git, comme dans une copie du dépôt, rien ne se recalcule, et le vérificateur le signale sans échouer ; un clone superficiel, qui tronque l'historique, est refusé. La CI du vérificateur extrait l'historique entier.

## 5. Le contrat d'évolution, forme propre

`EVOLUTION.md` est la troisième forme propre du dépôt, depuis J6b (`EVOLUTION.md`, section 10.7 ; D13.INV-5).

- **Règles** : chaque règle normative est marquée en tête de sa ligne, `**EVn** :`, ou `**EVn** (sûreté) :` pour une règle de sûreté ; hors des blocs de code. La prose autour d'elles change librement, par une pull request que le développeur ratifie.
- **Version** : dans le titre, « # Principe d'évolution des structures, version X.Y.Z ». Son entrée, dans la section « Journal du contrat », dit « Règles : N, dont K de sûreté, empreinte `…` », l'empreinte SHA-256 des règles, de leur numéro, de leur marque et de leur texte : une règle ne change donc qu'avec une version nouvelle et son entrée.
- **Archives** : `archives/EVOLUTION-vX.Y.Z.md`, à la racine du dépôt, garde le texte de chaque version précédente, jamais édité ; une par version du journal.
- **Classement**, contre la dernière archive :

| Changement | Sens | L'entrée de la version cite |
|---|---|---|
| une règle ajoutée, sous un numéro neuf | renforcement | « Migration : » |
| une règle qui devient de sûreté, son texte inchangé | renforcement | « Migration : » |
| une règle retirée ou reformulée | relâchement | « Migration : », « Preuves : », son examen, `observatoire/examens/evolution-<version>.md`, et « Réponse à l'examen » si l'avis est défavorable |
| une règle de sûreté retirée, reformulée ou qui perd sa marque | refusé | — |
| un numéro déjà pris par une version antérieure | refusé | — |

Une règle reformulée compte comme un relâchement, même si elle renforce : c'est le sens prudent. Pour renforcer sans examen, on ajoute la règle plus forte sous un numéro neuf ; retirer l'ancienne reste un relâchement. L'examen suit le format `observatoire.examen/1`, d'objet `evolution`, avec la seule version du contrat (module `examens`).

`lireContrat` et `controlerContrat`, de l'outil, font ce contrôle ; `tools/verifier.mjs` les appelle et écrit le bilan : la version, les règles, celles de sûreté, et ce qui a changé depuis la version précédente.

## 6. Recette

| Invariant | Tests |
|---|---|
| D13.INV-1 | `tests/observatoire.test.mjs` : « D13 : le dépôt s'observe dans son historique Git et son CHANGELOG, hors ligne : délais, reprises, consignations et points hors plan par pull request, sans rien écrire » ; « D13 : la commande depot rend ses comptes en six lignes, ou en JSON, sur l'historique seul ; une date mal formée est refusée, un clone superficiel signalé » |
| D13.INV-2 | `tests/observatoire.test.mjs` : « D13 : le dépôt s'observe dans son historique Git et son CHANGELOG, hors ligne : délais, reprises, consignations et points hors plan par pull request, sans rien écrire » ; « D13 : depuis une date, seules comptent les pull requests fusionnées ce jour-là ou après ; une consignation compte pour celle qu'elle consigne, et la dernière sans consignation est en attente » |
| D13.INV-3 | `tests/observatoire.test.mjs` : « D13 : un nombre de points hors plan que sa ligne ne dit pas reste inconnu, hors des comptes ; les refus de la CI sont non mesurés » ; « D13 : le dépôt s'observe dans son historique Git et son CHANGELOG, hors ligne : délais, reprises, consignations et points hors plan par pull request, sans rien écrire » |
| D13.INV-4 | `tests/observatoire.test.mjs` : « D13 : jusqu'à un commit, les comptes sont ceux de son historique et de son CHANGELOG, et --ligne les écrit en une ligne, celle qu'un plan cite » ; « D13 : chaque plan cite les comptes lus avant lui, recalculés à l'identique au commit cité, un ancêtre de la ligne ; sans effet rétroactif ; sans historique, rien ne se recalcule » |
| D13.INV-5 | `tests/observatoire.test.mjs` : « D13 : le contrat d'évolution se lit dans son texte, version, règles et journal, et ses règles ne changent qu'avec une version nouvelle » ; « D13 : contre son archive, une règle ajoutée renforce le contrat, une règle retirée ou reformulée le relâche, avec son examen d'objet evolution ; une règle de sûreté ne s'affaiblit jamais, un numéro ne se reprend pas » |
