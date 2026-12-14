---
name: depot
description: Le dépôt observé (D13) : la gouvernance du dépôt Agent2Prompt lue dans son historique Git et son CHANGELOG, hors ligne, sans jeton ; par pull request fusionnée, le délai de son premier commit à sa fusion, ses reprises, les points hors plan que sa consignation dit ratifiés et le délai de cette consignation ; des comptes, médiane et maximum, recalculés à chaque appel, lus avant chaque plan de jalon et cités au CHANGELOG, que le vérificateur recalcule ; le contrat d'évolution, forme propre, comparé à sa version archivée ; les refus de la CI, dans un export versionné que chaque consignation complète d'un relevé de la forge, par le seul outil au réseau, en lecture seule, et dont la CI contrôle la fidélité ; l'état présent de la forge, en direct, jamais cité ; le bilan de la trajectoire, figé à un commit et recalculé à ce commit ; le débit des jalons, plafonné par pull request de jalon, contrôlé contre sa base dans la CI, et nommé dans les comptes au-delà du plafond ; les correctifs de références, certifiés contre la base dans la CI, nommés au CHANGELOG et comptés ; rien n'est écrit ni proposé. À lire pour lancer et lire la commande depot, citer ses comptes dans un plan, réviser EVOLUTION.md, relever la forge à une consignation, ou figer un bilan.
dimensions: [D13]
status: active
---

# Module `depot` (D13)

Le dépôt donne le troisième ordre à ses systèmes ; il se l'applique ici à lui-même (`EVOLUTION.md`, section 10.8). Sa gouvernance a une forme fixe : un plan, sa ratification par le développeur, une pull request par jalon, sa fusion, puis sa consignation, une pull request qui inscrit au CHANGELOG les points au-delà du plan que le développeur a ratifiés, sur une ligne « Décisions ratifiées (pull request n° N) ». Le développeur ratifie seul : sa charge, que l'analyse du passage au troisième ordre nommait déjà comme le goulet, devient observable. Ce module dit ce que l'observatoire en lit, et ce qu'il n'en lit pas ; depuis la version 1.10.0, comment chaque plan cite les comptes lus avant lui, et comment le contrat d'évolution, `EVOLUTION.md`, se garde comme une forme propre ; depuis la version 1.11.0, comment les refus de la CI entrent dans le dépôt, et se comptent ; depuis la version 1.12.0, comment le relevé s'outille, et ce que le réseau peut toucher ; depuis la version 1.15.0, comment le bilan de la trajectoire se fige, et ce qui s'y vérifie ; depuis la version 1.17.0, comment son débit se règle, par un plafond que la CI tient sur chaque pull request de jalon ; depuis la version 1.18.0, comment une version qui ne fait que suivre ses références se dit, se certifie et se compte.

## 1. Ce que la commande lit

```
node specs/observatoire/outils/observatoire.mjs depot [--depuis AAAA-MM-JJ] [--jusqua <commit>] [--json | --ligne] [--direct]
```

- L'historique Git de la branche courante du clone, en premier parent : les fusions de pull request par merge commit, de sujet « Merge pull request #N from <propriétaire>/<branche> ». Une autre fusion, un commit direct, ou une fusion sans commit propre ne se comptent pas.
- Pour chaque fusion, les commits de la pull request, du premier parent de la fusion à son second, avec leur date de commit.
- Le `CHANGELOG.md` du clone : ses lignes « - Décisions ratifiées (pull request n° N) : … » ; la première d'une pull request compte, le journal allant du plus récent au plus ancien.
- S'il existe, l'export des contrôles de la CI, `observatoire/ci/controles.json` (section 6).

Rien d'autre : ni l'API de la forge, ni jeton, ni réseau, ni le magasin, sauf `--direct`, qui montre en plus l'état présent de la forge (section 6.5) ; la commande n'écrit rien, ni journal, ni enveloppe, ni proposition, et se recalcule à chaque appel (D13.INV-1). `--depuis` ne garde que les pull requests fusionnées ce jour-là ou après. `--jusqua <commit>` lit l'historique jusqu'à ce commit, et le CHANGELOG et l'export tels qu'ils étaient à ce commit : les comptes tels qu'ils se lisaient alors, à l'identique. `--ligne` les écrit en une seule ligne, celle qu'un plan cite (section 4) ; elle ne se combine ni avec `--json`, ni avec `--depuis`, et refuse un clone superficiel. Un clone superficiel tronque l'historique : la commande le signale, et compte ce qu'il garde.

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

Et, dans `resume` : le nombre de pull requests ; leur délai médian et maximal ; les pull requests reprises et les commits de plus ; les points hors plan, leur médiane, les lignes lisibles et les lignes en tout ; les consignations, leur délai médian et maximal, et celles qui sont en attente, fusionnées après la dernière pull request consignée, sans consignation ; enfin `refusCi`, les refus de la CI tels que l'export les donne au commit lu, ou `non mesurés` sans export (D13.INV-3, section 6). La ligne de commande écrit ces comptes en six lignes, et une de plus pour les contrôles qui refusent, les durées en secondes, minutes ou heures.

Les points hors plan se lisent dans la ligne, en lettres ou en chiffres : « les huit points au-delà du plan », « les quatre précisions apparues à la réalisation », « le point … », « aucun point … ». Une ligne qui ne dit pas son nombre, comme « la rédaction de la section 10 », reste hors des comptes : un nombre ne se devine pas.

## 3. Lecture et limites

- Les comptes se lisent avant chaque plan de jalon, ensemble, et le plan les cite (section 4) : un délai médian qui monte dit un développeur seul qui ne suit plus ; des reprises, des pull requests rendues avant d'être prêtes ; des points hors plan nombreux, des plans sous-spécifiés ; une consignation en attente, une boucle de gouvernance qui ne s'est pas refermée.
- Le délai part du plus ancien commit d'une pull request, pas de son ouverture, que l'historique ne garde pas : un proxy, qui compte aussi le temps de la rédaction.
- Les refus de la CI ne laissent pas de trace dans l'historique : ils se lisent dans l'export que dépose chaque consignation (section 6), et, sans lui, se déclarent non mesurés, et non nuls. Sur le poste, le jeton de `gh` peut écrire : la lecture seule du relevé tient au code de son outil, que la recette contrôle ; dans la CI, au jeton lui-même. Une poussée forcée efface de la pull request les commits qu'elle remplace, et leurs refus ; une relance remplace la conclusion d'un contrôle par la dernière.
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

## 6. Les refus de la CI

L'historique Git ne garde pas les refus de la CI, et l'observatoire ne se connecte à rien. Les refus entrent donc dans le dépôt lui-même : un export versionné, que chaque consignation dépose à jour (`EVOLUTION.md`, EV36 ; D13.INV-6).

### 6.1 L'export

`observatoire/ci/controles.json`, au format fermé `observatoire.ci/1` :

```json
{
  "format": "observatoire.ci/1",
  "depot": "FredGarcia/Agent2Prompt",
  "pullRequests": [
    { "pr": 14, "branche": "spec/exemple", "fusion": "<empreinte de son commit de fusion>", "commits": [
      { "sha": "<empreinte>", "controles": 12, "refus": ["recette (ubuntu-latest, Node 20)"] }
    ] }
  ]
}
```

- Une pull request par fusion, par numéro croissant ; ses commits dans l'ordre de la forge, le dernier étant sa tête à la fusion.
- `controles` : les contrôles conclus du commit, ignorés compris ; `refus` : les noms, triés, de ceux qui concluent `failure`, `startup_failure` ou `timed_out`. Ignoré, neutre ou annulé ne refusent pas.
- Une ligne par pull request, une par commit, sans date d'export : à relevé identique, l'export est identique, à l'octet près.

### 6.2 Le relevé et l'import

Le relevé se fait par l'outil du relevé, le seul de l'observatoire qui se connecte au réseau, au degré 2 de la règle « Local » (SKILL.md, section 8), depuis le clone, sous Linux, macOS ou Windows, avec `gh` installé et connecté :

```
node specs/observatoire/outils/releve-ci.mjs relever [--complet] [--depot <propriétaire/nom>]
```

- Il liste les pull requests fermées, puis, pour chaque fusionnée à relever, ses commits et les contrôles de chacun, par l'API REST de la forge, en lecture seule : `gh api`, une adresse relative au dépôt, sans champ, méthode ni corps. Il ne garde de chaque réponse que les champs que l'import lit, et n'ouvre ni le magasin, ni les projets.
- Par défaut, il ne relève que les pull requests fusionnées que l'export ne couvre pas, et les y ajoute par `ci importer --ajout`, sans toucher aux autres : une consignation coûte une dizaine d'appels. `--complet` relève tout et refait l'export, le même à l'octet près si la forge n'a pas changé ; il le faut après une relance d'un contrôle déjà relevé, et pour un premier export.
- Il écrit le relevé dans un dossier temporaire, lance `observatoire.mjs ci importer` dans un processus à part, puis efface le dossier. Le dépôt de la forge se lit dans l'export, ou se donne par `--depot`.
- `ci importer <relevé> [--ajout] [--sortie <fichier>]` lit le relevé, hors ligne, et écrit l'export à sa place dans le clone, ou dans le fichier de `--sortie`. Il refuse un relevé incomplet, un contrôle encore en cours, des pull requests de deux dépôts ; avec `--ajout`, un export d'un autre dépôt, ou une pull request qu'il couvre déjà ; dans tous ces cas, sans rien écrire.
- À chaque consignation, l'IA du dépôt lance `relever` après la fusion de la pull request qu'elle consigne, et commite l'export avec la ligne « Décisions ratifiées » ; la CI confronte les entrées ajoutées à la forge (section 6.4).

### 6.3 Ce qui se compte

`depot` lit l'export au commit lu, et compte, sur les pull requests que l'historique lu a fusionnées et que l'export couvre, consignations comprises :

- les commits contrôlés, refusés, et sans contrôle, poussés au milieu d'un lot ou d'avant la CI, ni refusés ni acceptés ;
- les pull requests refusées au moins une fois, et les fusions malgré un refus, celles dont la tête était refusée ;
- celles que l'export ne couvre pas encore, la consignation la plus récente toujours, et la pull request fusionnée depuis ;
- les contrôles qui refusent, du plus fréquent au plus rare.

La ligne qu'un plan cite (section 4) porte un segment de plus quand l'export existe au commit lu : « 7 commits refusés sur 120 contrôlés, dans 4 des 112 pull requests relevées ; fusion malgré un refus : n° 14 ». Sans export à ce commit, elle ne change pas : les lignes citées avant J6c se recalculent toujours à l'identique.

### 6.4 Ce que le vérificateur contrôle

`controlerExportCi`, que `tools/verifier.mjs` appelle :

- l'export existe, au format ;
- il couvre toute pull request dont le CHANGELOG consigne les décisions : une consignation qui oublie l'export échoue ;
- avec l'historique Git, il couvre chaque pull request fusionnée avant le commit qui l'écrit, ou avant la branche courante tant qu'il n'est pas commité ; chaque commit de fusion cité est dans l'historique de la branche courante, et chaque commit cité dans sa pull request, quand elle est fusionnée par un merge commit ;
- sans historique Git, la forme et les consignations seules ; un clone superficiel est refusé.

La fidélité à la forge, la CI la contrôle à part : sur chaque pull request qui change l'export, le workflow `fidelite-ci.yml`, avec le jeton de la CI en lecture seule (`contents`, `pull-requests`, `checks`), lance

```
node specs/observatoire/outils/releve-ci.mjs verifier --base <révision> [--depot <propriétaire/nom>]
```

qui refait le relevé des seules pull requests que l'export ajoute ou change depuis la branche de base, et nomme chaque écart : une pull request que la forge ne donne pas fusionnée, une branche, un commit de fusion, des commits, des contrôles ou des refus qui diffèrent. Il ne commite rien. Une entrée déjà déposée n'est plus relue ; un refus ne dit pas sa cause : une recette fragile ou un poste de la CI défaillant comptent comme un défaut du code.

### 6.5 L'état présent, en direct

Au degré 2 de la règle « Local », `depot --direct` montre aussi l'état présent de la forge, après ses comptes :

```
node specs/observatoire/outils/releve-ci.mjs direct [--depot <propriétaire/nom>] [--json]
```

- `depot --direct` lance cette commande dans un processus à part, et n'ouvre pas le magasin ; en JSON, l'état s'ajoute sous `direct`.
- L'état : les pull requests ouvertes, la tête de chacune, ses contrôles, ceux en cours et ceux qui la refusent ; les pull requests fusionnées que l'export ne couvre pas. Il est daté, marqué « en direct », et rien ne s'écrit.
- Ces chiffres ne se citent, ne se versionnent ni ne se comptent : `--direct` se refuse avec `--ligne` et avec `--jusqua`. La forge injoignable laisse les comptes, et la commande dit pourquoi.

## 7. Le bilan de la trajectoire

Le bilan du passage au troisième ordre, `docs/troisieme-ordre/bilan.md`, rassemble ce qui est prouvé, par quelles preuves, ce qui manque, et ce qu'a coûté la gouvernance (D13.INV-8). Il est figé : son en-tête nomme le jour et le commit où il se fige,

```
> Bilan figé le 2026-12-08, au commit `9d1eced`. …
```

et tout ce qu'il cite du dépôt se vérifie à ce commit, par `controlerBilan`, que `tools/verifier.mjs` appelle :

- **ses comptes** : une ligne, une seule, « - Comptes du dépôt (commit `<commit>`) : … », celle qu'écrit `depot --jusqua <commit> --ligne`, au même commit que l'en-tête ;
- **ses couplages** : le tableau `| Couplage | En bref | Preuves | Statut | Ce qui manque |`, une ligne par ligne du tableau de la section 10.8 d'`EVOLUTION.md` à ce commit, dans l'ordre ; les preuves, le statut et ce qui manque y sont repris mot pour mot, la boucle en bref, librement ;
- **ses jalons** : le tableau `| Jalon | Pull request | Fusion | Consignation | Hors plan | Apport |`, dans l'ordre de leur fusion ; chaque ligne nomme sa pull request, « n° N », et son commit de fusion, de sujet « Merge pull request #N from … », sa consignation et le sien, « n° M, `<commit>` », de branche `docs/ratification-N`, tous deux dans l'historique du commit figé, en premier parent ; ses points hors plan sont ceux que le CHANGELOG de ce commit dit ratifiés, « — » s'il ne dit pas leur nombre ; l'apport se rédige librement ;
- **ses décisions de trajectoire** : le tableau `| Décision | Objet | Choix ratifié | Consigné |` ; chaque ligne nomme une décision, `Rn`, et le lieu qui la consigne, « plan du jalon X » ou « pull request n° N », dont la ligne « Décisions ratifiées » du CHANGELOG, au commit figé, la marque, « (Rn) » ou « (…, Rn) » ; chaque décision que ces lignes marquent y figure ; l'objet et le choix se rédigent librement ;
- **ses choix contre la recommandation** : le tableau `| Plan du jalon | Décision | Choix du développeur |` ; chaque ligne nomme une décision d'un plan que la ligne de ce plan, au commit figé, marque « contre la recommandation » dans sa parenthèse, et chaque décision ainsi marquée y figure ; le choix se rédige librement.

Le commit figé est un ancêtre du commit qui écrit l'en-tête, ou de la branche courante tant qu'il n'est pas commité, et le bilan est daté au plus tôt du jour de ce commit. Rien de ce qui vient après ne change le bilan : un bilan nouveau se fige à un commit plus récent, et remplace le précédent, que l'historique garde. Le bilan ne cite rien d'un journal tenu hors du dépôt : une décision ou un choix que le CHANGELOG ne marque pas se consigne d'abord, par une pull request, avant d'entrer au bilan qui se fige après elle ; ses cellules libres résument sans rien citer d'autre. Sans historique Git, sa forme seule se vérifie, et le vérificateur le signale sans échouer ; un clone superficiel est refusé.

## 8. Le débit des jalons

Depuis la version 1.17.0, le débit de la ratification se règle (D13.INV-9 ; `EVOLUTION.md`, EV37). Une pull request de jalon, celle dont les lignes ajoutées au CHANGELOG portent un plan ratifié, déclare dans sa section ses points hors plan, sous son plan :

```
- Points hors plan : sept, à ratifier par la fusion.
```

Elle porte au plus :

| Plafond | Ce qu'il compte |
|---|---|
| 10 points hors plan | le nombre que la section déclare, en lettres ou en chiffres ; sa consignation en ratifie le même, qu'elle dit |
| 2 000 lignes relisibles | les lignes ajoutées et retirées de son diff, du point où elle quitte sa base à sa tête, hors des fichiers dont un chemin passe par `transmissions/` ou `archives/`, de `glossaire.md`, de l'export de la CI et des fichiers binaires |

Au-delà, elle se scinde, ou son plan se révise et se ratifie avant la fusion, et sa section le dit, « - Plan révisé avant la fusion : … ».

- `tools/verifier.mjs --base <révision>`, que la CI de chaque pull request lance avec sa base, appelle `controlerPullRequest` : une pull request de jalon sans déclaration, ou au-delà sans plan révisé, est refusée avant la fusion ; une fusion malgré ce refus se lit dans l'export de la CI (section 6). Sans `--base`, rien n'est contrôlé ; seuls les commits comptent, pas l'arbre de travail.
- `controlerPlafonds`, à chaque vérification : une section qui déclare consigne un plan ratifié et déclare une fois ; sa consignation, dès qu'elle existe, ratifie le même nombre.
- Une pull request sans plan dans ses lignes, consignation, correctif ou documentation, n'a pas de plafond.
- Dès qu'une section déclare, la commande `depot` et la ligne qu'un plan cite nomment les pull requests de jalon déclarées et consignées au-delà du plafond, par leurs points ratifiés ou les lignes relisibles de leur fusion, plan révisé ou non : « au-delà du plafond : n° 140 (plan révisé) », ou « aucune ». Avant toute déclaration, elles ne changent pas, et les plans d'avant se recalculent à l'identique.
- Le plafond ne mesure ni la difficulté d'un jalon ni la qualité de sa relecture : il borne ce que le développeur ratifie d'un coup, seul sujet qui ratifie.

## 9. Les correctifs de références

Depuis la version 1.18.0, une version qui ne fait que suivre ce qu'elle cite se dit et se prouve (D13.INV-10 ; `EVOLUTION.md`, EV38). Quand un skill référencé change de version, ceux qui le citent montent leur référence, et se republient (EV21) : c'est la cascade. Du 23 novembre au 13 décembre 2026, 26 des 118 versions publiées n'ont rien changé d'autre ; le relecteur les relisait pourtant comme les autres.

Une telle version commence son entrée de journal par « correctif de références », et la section du CHANGELOG de sa pull request la nomme :

```
- Cascade : generateur-skill-ticket 1.9.1, scenario-playwright 1.8.1.
```

| Ce qui peut changer | Ce qui ne le peut pas |
|---|---|
| sa version, partout où elle se lit ; les versions qu'elle monte, de ses références et de ses fichiers partagés ; les empreintes sha256 ; son entrée de journal, et, quand son journal vit à part, celle de la version précédente, que son point d'entrée ne garde plus ; l'archive de sa version précédente et sa ligne aux `previousVersions` | toute autre ligne, ajoutée, retirée ou changée ; une autre version ; un fichier ajouté, retiré ou binaire changé, dont un journal qui passe à part |

- `tools/verifier.mjs --base <révision>`, dans la CI de chaque pull request, appelle `certifierCascades` : chaque version que la pull request publie, dont le manifeste change de version, se compare, fichier par fichier de sa spécification, outils et exemples compris, à son état au point où la pull request quitte sa base. Une version certifiée se dit correctif de références, une version qui s'en dit est certifiée, et les lignes « Cascade » de la pull request les nomment toutes, et elles seules ; sinon, refus. Le relecteur peut alors s'en tenir à la ligne du vérificateur.
- `controlerCascades`, à chaque vérification : une section nomme ses correctifs en une ligne, « skill X.Y.Z » séparés par des virgules, et chacun a son entrée au journal de son skill, ainsi marquée. Depuis 1.18.1, le journal se lit là où il vit : dans le fichier que déclare le manifeste, `journal`, quand le skill l'a passé à part, son point d'entrée n'en gardant que l'entrée de sa version (`EVOLUTION.md`, section 7) ; sinon dans le point d'entrée.
- Dès qu'une section en nomme, la commande `depot` et la ligne qu'un plan cite comptent les correctifs de références nommés : « correctifs de références : 2 ». Avant, elles ne changent pas, et les plans d'avant se recalculent à l'identique.
- Une version qui change autre chose, même peu, reste une version ordinaire, relue comme telle : le générateur de skills de ticket, dont les rapports de contexte d'exemple mesurent l'orchestrateur, ne se certifie pas quand celui-ci grandit.
- La certification n'évite aucune cascade : elle la rend visible et sûre. Publier une fois par série de jalons un skill très référencé reste une pratique, que le développeur décide au plan ; la ligne des comptes en montre le coût.

## 10. Recette

| Invariant | Tests |
|---|---|
| D13.INV-1 | `tests/observatoire.test.mjs` : « D13 : le dépôt s'observe dans son historique Git et son CHANGELOG, hors ligne : délais, reprises, consignations et points hors plan par pull request, sans rien écrire » ; « D13 : la commande depot rend ses comptes en six lignes, ou en JSON, sur l'historique seul ; une date mal formée est refusée, un clone superficiel signalé » |
| D13.INV-2 | `tests/observatoire.test.mjs` : « D13 : le dépôt s'observe dans son historique Git et son CHANGELOG, hors ligne : délais, reprises, consignations et points hors plan par pull request, sans rien écrire » ; « D13 : depuis une date, seules comptent les pull requests fusionnées ce jour-là ou après ; une consignation compte pour celle qu'elle consigne, et la dernière sans consignation est en attente » |
| D13.INV-3 | `tests/observatoire.test.mjs` : « D13 : un nombre de points hors plan que sa ligne ne dit pas reste inconnu, hors des comptes ; les refus de la CI sont non mesurés » ; « D13 : le dépôt s'observe dans son historique Git et son CHANGELOG, hors ligne : délais, reprises, consignations et points hors plan par pull request, sans rien écrire » |
| D13.INV-4 | `tests/observatoire.test.mjs` : « D13 : jusqu'à un commit, les comptes sont ceux de son historique et de son CHANGELOG, et --ligne les écrit en une ligne, celle qu'un plan cite » ; « D13 : chaque plan cite les comptes lus avant lui, recalculés à l'identique au commit cité, un ancêtre de la ligne ; sans effet rétroactif ; sans historique, rien ne se recalcule » |
| D13.INV-5 | `tests/observatoire.test.mjs` : « D13 : le contrat d'évolution se lit dans son texte, version, règles et journal, et ses règles ne changent qu'avec une version nouvelle » ; « D13 : contre son archive, une règle ajoutée renforce le contrat, une règle retirée ou reformulée le relâche, avec son examen d'objet evolution ; une règle de sûreté ne s'affaiblit jamais, un numéro ne se reprend pas » |
| D13.INV-6 | `tests/observatoire.test.mjs` : « D13 : un relevé de la forge se traduit hors ligne en export observatoire.ci/1, déterministe ; un relevé incomplet, un contrôle en cours ou deux dépôts sont refusés » ; « D13 : l'export au commit lu donne les refus de la CI, par pull request et au résumé, et un segment de la ligne ; sans export, non mesurés, la ligne inchangée » ; « D13 : l'export couvre chaque pull request consignée et chaque fusion d'avant le commit qui l'écrit, ses commits dans l'historique (EV36) » |
| D13.INV-7 | `tests/releve-ci.test.mjs` : « D13 : le relevé de la forge refait l'export en entier, puis n'ajoute que les pull requests fusionnées qu'il ne couvre pas ; le même export, à l'octet près » ; « D13 : le client de la forge n'appelle que gh api, une adresse relative au dépôt, sans champ, méthode ni corps » ; « D13 : verifier refait le relevé des pull requests que l'export ajoute ou change depuis une révision, et les compare, entrée par entrée ; un écart est nommé » ; « D13 : l'état présent de la forge, ses pull requests ouvertes et leurs contrôles, et les fusionnées que l'export ne couvre pas, ne s'écrit nulle part » ; `tests/observatoire.test.mjs` : « D13 : ci importer --ajout complète l'export des pull requests d'un relevé, sans toucher aux autres ; un autre dépôt ou une pull request déjà présente sont refusés » ; « D13 : depot --direct montre l'état présent de la forge, par releve-ci.mjs dans un processus à part, marqué en direct, ni cité ni lu à un commit passé » ; `tests/specification.test.mjs` : « spécification : la règle « Local », au degré 2 : un seul outil au réseau, releve-ci.mjs, en lecture seule, sans le magasin ; observatoire.mjs ne le lance que pour depot --direct » |
| D13.INV-8 | `tests/observatoire.test.mjs` : « D13 : le bilan de la trajectoire, figé à un commit, s'y vérifie : ses comptes, les couplages de la section 10.8, les fusions de ses jalons et de leurs consignations, dans l'ordre, avec leurs points hors plan, ses décisions et ses choix contre la recommandation, tous ceux que le CHANGELOG marque ; altéré, il est refusé » ; « D13 : sans bilan, rien n'est exigé ; sans historique Git, sa forme seule se vérifie ; un commit qui n'est pas un ancêtre de celui qui l'écrit, et un clone superficiel, sont refusés » |
| D13.INV-9 | `tests/observatoire.test.mjs` : « D13 : une pull request de jalon se contrôle contre sa base : ses points hors plan déclarés, ses lignes relisibles hors des fichiers générés et archivés ; au-delà du plafond, un plan révisé avant la fusion ; sans déclaration, refusée » ; « D13 : la consignation d'une section qui déclare ses points hors plan en ratifie le même nombre ; la ligne des comptes nomme alors les pull requests de jalon au-delà du plafond, sinon elle ne change pas » |
| D13.INV-10 | `tests/observatoire.test.mjs` : « D13 : un correctif de références se certifie contre la base de sa pull request : ses fichiers ne changent que par sa version, par celles qu'il monte et par des empreintes ; son journal le dit et sa section le nomme ; sinon, refusé » ; « D13 : le CHANGELOG nomme les correctifs de références en une ligne par section, chacun marqué au journal de son skill ; la ligne des comptes les compte dès qu'une section en nomme, sinon elle ne change pas » ; « D13 : le journal d'un skill vit à part, son point d'entrée n'en gardant que l'entrée de sa version : un correctif de références s'y certifie, ses versions nommées s'y lisent ; y passer par un correctif de références est refusé » |
