# Mode d'emploi : l'observatoire

Ce mode d'emploi met en place l'observatoire de l'écosystème, [`observatoire`](../../specs/observatoire/SKILL.md) 1.18.1, sur le poste du développeur. L'observatoire relève les journaux d'enveloppes que les systèmes exportent dans ses projets, dont ceux qu'il écrit pour le binôme Agent2Dev et Agent2Test à partir de leurs refus, de leurs kits, de leurs décisions aux points de validation et des révisions de leurs constitutions, les confronte d'une instance à l'autre, d'un système à l'autre par les invariants du dépôt que citent leurs écarts, et par règle de l'acceptable que citent les refus, compte les kits, les signaux et les révisions, confronte les campagnes de mesure closes de l'orchestrateur, observe l'état de l'écosystème, écrit des propositions minimisées que le développeur apporte au dépôt par pull request, contrôle l'examen indépendant qui précède chaque ratification, et suit l'effet de celles que la ratification fait entrer dans une version. Il compte aussi la gouvernance du dépôt lui-même, dans son historique Git et son CHANGELOG, et ses refus de la CI, dans l'export que dépose chaque consignation, avant chaque plan de jalon, qui cite ces comptes ; le vérificateur du dépôt les recalcule, comme le bilan du passage au troisième ordre, au commit où il se fige, et garde le contrat d'évolution, forme propre. Il propose et n'applique jamais ; ce qu'il relève reste sur le poste.

```mermaid
flowchart LR
  B["exporter les refus, les kits, les points et les révisions du binôme<br/>export-binome.mjs"] --> I
  E["exporter<br/>dans chaque projet"] --> I["inscrire<br/>chaque projet"]
  I --> R["relever<br/>miroirs vérifiés"]
  R --> T["etat<br/>versions en usage"]
  R --> C["confronter<br/>retours, récurrences, invariants, règles de l'acceptable,<br/>kits, signaux, révisions, campagnes"]
  C --> P["proposer<br/>observatoire/propositions/"]
  P --> X["examen indépendant<br/>observatoire/examens/"]
  X --> PR["pull request<br/>ratification"]
  PR --> S["suivre<br/>effet après la version"]
  PR --> G["depot<br/>gouvernance du dépôt, avant chaque plan"]
  CI["relevé de la forge, releve-ci.mjs<br/>à chaque consignation"] --> G
```

## 1. Prérequis

- Un clone d'Agent2Prompt, `<dépôt>`, qui est un dépôt Git, et Node 20 ou plus récent ; Node 22 ou plus récent pour la recette.
- Des projets dont les systèmes exportent leurs observations, chacun dans son journal, sous le même sel d'instance : pour le générateur de skills de ticket, son `observation.mjs exporter` ([mode d'emploi du générateur](../generateur-skill-ticket/mode-emploi.md), section 7), qui écrit `docs/c7e/observations.jsonl`, depuis sa version 1.8.0 les refus de la garde de ses arbres, leurs réponses et les étapes de leurs kits dev et démo compris ; pour l'orchestrateur C7E, le sien (module `observation` de [`orchestrateur-c7e`](../../specs/orchestrateur-c7e/modules/observation/SKILL.md)), qui écrit `docs/c7e/observations-orchestrateur-c7e.jsonl` ; pour le binôme, l'outil d'export de l'observatoire (section 3), qui écrit `docs/c7e/observations-agent2dev.jsonl` et `docs/c7e/observations-agent2test.jsonl`.

## 2. Installer l'observatoire

```bash
node <dépôt>/tools/installer.mjs observatoire --utilisateur
```

Le skill s'installe au niveau utilisateur seulement, dans `~/.gemini/skills/observatoire/` : il observe plusieurs projets depuis le clone, sans écrire dans aucun. Il sert à l'IA qui t'aide à lire ce que l'observatoire tire et à rédiger les propositions. Sa transmission porte sa consigne, ses modules et le socle d'observation ; ses outils restent dans le clone : [`transmissions/observatoire-1.18.0.md`](../../transmissions/observatoire-1.18.0.md). L'outil se lance aussi sans IA, depuis le clone.

## 3. Exporter les refus, les kits, les points et les révisions du binôme, inscrire et relever

Agent2Dev et Agent2Test n'ont pas d'outil dans le dépôt : l'observatoire exporte leurs refus, leurs kits, les décisions d'Agent2Dev aux points de validation et les révisions de leurs constitutions pour eux, dans le dépôt de tickets de l'application, sous le sel de son instance. Depuis 1.16.0, l'export vérifie d'abord ce dépôt de tickets, et s'arrête sans rien écrire hors de lui : un dépôt de l'application ne reçoit rien.

```bash
node specs/observatoire/outils/export-binome.mjs exporter --projet <tickets> <sortie>/<CLÉ>/livrable.json <projet-agent2test>/rapports/<campagne>/journal-de-tests.json
```

Depuis le clone. Chaque refus de la rubrique `acceptable` d'un livrable ou d'un journal de tests, et chaque réponse, dérogation ou faux refus, devient une enveloppe datée par la rubrique, dans le journal de son système ; de même chaque étape d'un kit de la rubrique `kits`, remise, validation, application ou échec, retour arrière, et, pour Agent2Dev, chaque présentation d'un point de validation de la rubrique `points` et sa décision, avec le délai de décision, calculé à la source ; et chaque examen et chaque publication de la constitution de la rubrique `revisions`, l'avis de l'un, le sens et les relâchements comptés de l'autre, une seule fois, même quand plusieurs livrables ou journaux de tests portent la même entrée du grand livre. Rien d'autre ne sort : ni l'objet refusé, ni le motif d'une réponse, ni le commentaire d'un échec ou d'une décision, ni son canal, ni la clé de la demande, ni le scénario, ni l'empreinte d'un patch, ni la version, le contenu ou l'examen d'une constitution, ni un nom. Versionne les journaux et leurs têtes avec le projet. Relancé, l'outil n'ajoute que ce qui est nouveau, comme la réponse donnée après l'export de son refus ; une rubrique qui change ce qu'elle a déjà rendu est refusée. `verifier --projet <tickets>` contrôle les deux journaux, `etat --projet <tickets>` les compte.

```bash
node specs/observatoire/outils/observatoire.mjs inscrire --projet <dossier>
node specs/observatoire/outils/observatoire.mjs relever
```

Depuis le clone. Depuis 1.16.0, seul le dépôt de tickets d'une application s'inscrit, jamais un dépôt de l'application. `inscrire` enregistre le projet et son instance, l'empreinte que portent ses enveloppes, la même dans les journaux de tous ses systèmes ; un projet copié, ou un worktree, reste la même instance. `relever` vérifie chaque journal du projet selon le socle et le recopie dans le magasin, chacun dans son miroir, en ajout seul. Le magasin est dans le répertoire Git commun du clone, `<git-common-dir>/agent2prompt/observatoire/` : jamais versionné, partagé par les worktrees du clone ; un nouveau clone n'a qu'à réinscrire ses projets. `etat`, `confronter`, `proposer` et `suivre` relèvent d'abord.

### 3.1 Mettre en service des instances réelles

Les recettes jouent sur des instances d'épreuve. Une instance réelle est un projet de ton poste où un système exporte déjà : un projet de la mission où tournent l'orchestrateur ou le générateur, ou l'application du binôme. Inscris tout ce qui tourne, sans viser : les récurrences viendront quand deux projets porteront un même système. Rien de brut ne quitte le poste. Depuis l'orchestrateur 3.12.0 et le générateur de skills de ticket 1.9.0, le projet où ils exportent est le dépôt de tickets de l'application, local et sans dépôt distant : c'est lui qu'on inscrit, jamais un dépôt de l'application (module `depot-tickets` de l'un et de l'autre).

Le pas à pas, depuis le dépôt de tickets jusqu'à la ligne « Instances lues » : [mode d'emploi de la mise en service](../mise-en-service/mode-emploi.md).

Pour chaque projet :

1. Le système exporte dans le projet, sous le sel de son instance, gardé dans le répertoire Git commun du projet : un sel par projet, jamais versionné, affiché ni exporté.
2. Essaie l'inscription ; rien n'est écrit :

   ```bash
   node specs/observatoire/outils/observatoire.mjs inscrire --essai --projet <dossier>
   ```

   L'essai dit chaque journal présent, ses enveloppes, les systèmes qui y exportent et leur version, l'instance, et si elle est déjà inscrite.
3. Inscris, puis relève : `inscrire --projet <dossier>`, puis `relever`.
4. Lis : `etat`, puis `confronter`.
5. Avant d'apporter une proposition, relis-la : « Ce qui change » ne contient aucune donnée d'un projet, ni nom, ni clé de ticket, ni chemin.
6. Pour que le dépôt garde trace des données réelles, écris la ligne à citer, puis cite-la au CHANGELOG par une pull request :

   ```bash
   node specs/observatoire/outils/observatoire.mjs etat --ligne
   ```

   Elle ne contient que des nombres et des noms de spécification. Le vérificateur en contrôle la forme, pas les nombres. La consignation qui cite la première ligne met à jour ce qui manque aux lignes de la section 10.8 d'`EVOLUTION.md` qu'elle couvre.

## 4. Lire l'état, confronter, proposer

```bash
node specs/observatoire/outils/observatoire.mjs etat
node specs/observatoire/outils/observatoire.mjs confronter
node specs/observatoire/outils/observatoire.mjs proposer
```

`etat` dit, pour chaque instance, la version de chaque système qui exporte, à jour, en retard ou inconnue du dépôt. `confronter` liste les candidats : un retour, une proposition qu'une instance a retenue pour une spécification, dès une instance ; une récurrence, un même motif à la même profondeur dans au moins deux instances ; un invariant, un même invariant du dépôt cité par des écarts distincts de deux systèmes, ou dans deux instances, proposé à la spécification qui le définit ; un faux refus, une règle de l'acceptable déclarée infondée par des faux refus dans au moins deux instances, proposée, trop large, à la spécification qui la définit ; une valeur, un indicateur de la campagne de mesure de l'orchestrateur, Q ou R, dont le verdict d'une campagne close est non observé ou contraire, dès une instance, proposé à l'orchestrateur ; un signal, au point V2 la moitié au moins des décisions amendées ou refusées, ou un délai médian de décision d'au moins 24 heures, sur vingt décisions d'une instance, dès une instance, proposé à Agent2Dev. Il compte aussi, par règle, les refus, les dérogations et les faux refus du binôme et de l'orchestrateur, qui exporte lui-même ceux de sa garde : un refus seul ne fait que se compter ; et, par système et par environnement, leurs kits : remis, validés, appliqués, en échec, défaits, en attente d'application, kits test et démo sans nettoyage déclaré, sans candidat ; et, par système et par point de validation, les décisions d'Agent2Dev, retenues, amendées ou refusées, celles qui attendent, et les délais médian et maximal : deux signaux du deuxième couplage, au catalogue d'`EVOLUTION.md`, section 10.6, qui ne font un candidat qu'au-delà de leur seuil ; et, par système, les révisions des constitutions du binôme : publications par sens, entrées relâchées, examens par avis, sans candidat ; et, par instance, les campagnes closes que l'orchestrateur a exportées : la version de la méthode évaluée, les tickets évalués, le verdict de Q et de R et leurs paires évaluées. Le désaccord entre nœuds que le générateur constate et que tu décides au registre des écarts de l'orchestrateur est un seul écart : il ne compte qu'une fois. `proposer` écrit une proposition par candidat nouveau dans `observatoire/propositions/`, à la racine du clone : relis-la, rédige sous « Ce qui change » la règle à changer et pourquoi, sans aucune donnée d'un projet, puis commite-la et ouvre la pull request. L'outil ne commite rien. `--json` donne `etat`, `confronter` et `suivre` en JSON.

## 5. Faire examiner, ratifier et suivre

Avant de ratifier une proposition, faites-la examiner par un observateur sur un autre modèle que celui qui l'a préparée : dans Gemini CLI, par exemple, un sous-agent qui déclare un autre modèle (champ `model` de sa définition), sans autre outil d'écriture que son examen. Il lit la proposition et la spécification qu'elle vise, puis écrit son avis dans `observatoire/examens/`, sous le nom de la proposition, au format `observatoire.examen/1` : `favorable`, `reserve` ou `defavorable`, et ses points sous `## Avis` (module [`examens`](../../specs/observatoire/modules/examens/SKILL.md)). Vous décidez seul : contre un avis défavorable, répondez-lui sous `## Réponse à l'examen` dans le corps de la proposition. Refuser ne demande pas d'examen.

La pull request de ratification apporte l'examen et inscrit le statut dans l'en-tête de la proposition : `statut: ratifiee`, avec `version`, la version du système qui la porte, et `pr`, son numéro ; ou `statut: refusee`, avec `pr`. Une proposition ouverte ou ratifiée ne se répète pas ; une refusée ne revient qu'avec une instance nouvelle, une proposition par valeur, qu'avec une campagne nouvelle. Une version qui relâche une forme propre du dépôt, une constitution d'exemple, demande de même son examen, `observatoire/examens/<spécification>-<version>.md`, que son journal cite avec ses preuves et sa migration (`EVOLUTION.md`, section 10.7) ; une version du contrat d'évolution qui retire ou reformule une règle, le sien, `observatoire/examens/evolution-<version>.md`, d'objet `evolution` (section 6). Dans une instance du binôme, l'examen qui précède le relâchement de sa constitution vit dans le projet d'Agent2Dev ou d'Agent2Test, `constitution/examens/<version>.md`, au même format, d'objet `constitution` : jamais dans `observatoire/examens/`, où `verifier` le refuse.

```bash
node specs/observatoire/outils/observatoire.mjs suivre
```

Pour chaque proposition ratifiée, `suivre` compare la part de son motif dans les enveloppes du système avant et après la version qui la porte : effet observé, non observé, ou indécidable tant qu'il n'y a pas vingt enveloppes de chaque côté. Pour une proposition par invariant, le motif est celui des écarts qui citent l'invariant, dans les enveloppes de la spécification qui le définit, quand elle exporte ; pour une proposition par faux refus, celui des faux refus qui citent la règle. Pour une proposition par valeur, l'effet est le premier verdict décisif de son indicateur, au moins dix paires évaluées, d'une campagne close sur une version de la méthode qui la porte : observé, ou non observé s'il est non observé ou contraire ; indécidable avant. Pour une proposition par signal, l'effet est son signal, recalculé sur les décisions d'Agent2Dev avant et après la version qui la porte : observé s'il repasse sous son seuil, non observé sinon, indécidable tant qu'il n'y a pas vingt décisions de chaque côté. Le socle de l'acceptable n'exporte pas : l'effet d'une proposition sur une règle du noyau reste indécidable.

## 6. Compter la gouvernance du dépôt

```bash
node specs/observatoire/outils/observatoire.mjs depot
node specs/observatoire/outils/observatoire.mjs depot --depuis 2026-11-24 --json
node specs/observatoire/outils/observatoire.mjs depot --jusqua <commit> --ligne
```

Depuis le clone, avant chaque plan de jalon. `depot` lit l'historique Git de la branche courante, en premier parent, et le `CHANGELOG.md` du clone, hors ligne, sans jeton, et n'écrit rien. Pour chaque pull request fusionnée par merge commit, il compte le délai de son plus ancien commit à sa fusion, ses reprises, les commits au-delà du premier, les points hors plan que sa ligne « Décisions ratifiées » dit ratifiés, et sa consignation, la pull request de branche `docs/ratification-<n>`, avec son délai, de la fusion consignée à la sienne. Il rend la médiane et le maximum de ces délais, les pull requests reprises, les points hors plan, et les consignations en attente : une pull request fusionnée après la dernière consignée, sans consignation, attend la sienne. Une ligne « Décisions ratifiées » qui ne dit pas son nombre de points reste hors des comptes ; les refus de la CI, que l'historique ne garde pas, se lisent dans l'export que dépose chaque consignation, et sans lui restent non mesurés. `--depuis` ne garde que les pull requests fusionnées ce jour-là ou après, `--json` rend chaque pull request et le résumé (module [`depot`](../../specs/observatoire/modules/depot/SKILL.md)).

Le plan cite ces comptes. Avant de le rédiger, lancez `depot --jusqua <commit> --ligne` au commit sur lequel il s'appuie, d'ordinaire la tête de la branche principale : la ligne « - Comptes lus avant le plan (commit `…`) : … » se recopie telle quelle dans la section du CHANGELOG qui consigne sa ratification, sous la ligne « Décisions ratifiées avant la rédaction (plan du jalon … ». `tools/verifier.mjs` la recalcule, de l'historique et du CHANGELOG de ce commit, et refuse une ligne qui diffère, un commit qui n'est pas un ancêtre de la ligne, ou un plan sans sa ligne ; il lui faut l'historique entier.

Le contrat d'évolution, `EVOLUTION.md`, est une forme propre du dépôt : ses règles, `**EVn** :`, ne changent qu'avec une version nouvelle, que son titre porte, et son entrée au journal du contrat, qui compte les règles et les empreinte ; la version précédente s'archive alors dans `archives/EVOLUTION-vX.Y.Z.md`, à la racine du dépôt. Une règle ajoutée ne demande que sa migration ; une règle retirée ou reformulée demande aussi ses preuves et son examen ; une règle de sûreté ne se retire ni ne se reformule. L'empreinte à inscrire se calcule avec `lireContrat` de l'outil, sur le texte de la version nouvelle.

Depuis 1.17.0, le débit des jalons se règle (`EVOLUTION.md`, EV37) : la section du CHANGELOG d'une pull request de jalon déclare, sous son plan, ses points hors plan, « - Points hors plan : sept, à ratifier par la fusion. », et sa consignation en ratifie le même nombre. Elle porte au plus dix points hors plan et deux mille lignes relisibles, celles de son diff hors de `transmissions/`, des `archives/`, de `glossaire.md` et de l'export de la CI ; au-delà, elle se scinde, ou son plan se révise et se ratifie avant la fusion, « - Plan révisé avant la fusion : … ». La CI la contrôle contre sa base ; sur le poste, une fois commitée : `node tools/verifier.mjs --base origin/main`. Dès qu'une section déclare, `depot` et la ligne qu'un plan cite nomment les pull requests au-delà du plafond (module `depot`, section 8).

Depuis 1.18.0, une version qui ne fait que suivre ses références, et ses fichiers partagés, se dit et se prouve (`EVOLUTION.md`, EV38) : son entrée de journal commence par « correctif de références », et la section du CHANGELOG de sa pull request la nomme, « - Cascade : generateur-skill-ticket 1.9.1, scenario-playwright 1.8.1. ». La CI la certifie contre sa base : ses fichiers ne changent que par sa version, par celles qu'elle monte et par des empreintes ; sur le poste, une fois commitée : `node tools/verifier.mjs --base origin/main`. Une version certifiée n'a pas à se relire ligne à ligne : la ligne du vérificateur suffit. Dès qu'une section en nomme, `depot` et la ligne qu'un plan cite les comptent (module `depot`, section 9).

Depuis 1.18.1, le journal de révision d'un skill peut vivre à part, dans `JOURNAL.md`, transmis avec lui et lu sur demande ; son point d'entrée n'en garde que l'entrée de sa version (`EVOLUTION.md`, section 7), et l'IA ne charge plus son histoire à l'activation. L'observatoire est le premier à l'avoir fait ; chaque skill fait de même à sa prochaine version qui change son contenu, jamais par un correctif de références. La certification et le contrôle des lignes « Cascade » lisent le journal là où il vit.

### 6.1 Relever la forge à chaque consignation

À chaque consignation, après la fusion de la pull request consignée, une commande relève la forge, depuis le clone, avec `gh` installé et connecté :

```bash
node specs/observatoire/outils/releve-ci.mjs relever
```

L'outil du relevé est le seul de l'observatoire qui se connecte au réseau, au degré 2 de la règle « Local » : il lit l'API REST de la forge par `gh api`, en lecture seule, n'ouvre ni le magasin ni les projets, et ne garde de chaque réponse que ce que l'import lit. Par défaut, il ne relève que les pull requests fusionnées que l'export ne couvre pas, une dizaine d'appels, et les y ajoute par `ci importer --ajout` ; `--complet` refait l'export entier, à l'octet près si la forge n'a pas changé. L'export se commite avec la ligne « Décisions ratifiées » de la consignation (`EVOLUTION.md`, EV36).

Sur la pull request de consignation, le workflow de fidélité refait, avec le jeton de la CI en lecture seule, le relevé des entrées que l'export ajoute ou change, et nomme chaque écart ; `tools/verifier.mjs` refuse un export absent, hors format, qui oublie une pull request consignée ou fusionnée avant le commit qui l'écrit, ou qui cite un commit hors de sa pull request. `depot` compte les commits refusés, par pull request et au résumé, et les fusions malgré un refus ; la ligne qu'un plan cite les porte, quand l'export existe au commit lu (module [`depot`](../../specs/observatoire/modules/depot/SKILL.md), section 6).

### 6.2 L'état présent de la forge

```bash
node specs/observatoire/outils/observatoire.mjs depot --direct
```

Après ses comptes, `depot --direct` montre l'état présent de la forge, par l'outil du relevé, dans un processus à part : les pull requests ouvertes, leurs contrôles en cours et leurs refus, et les fusionnées que l'export ne couvre pas encore, une consignation en attente de son relevé. Ces chiffres sont marqués « en direct » : ils ne se citent, ne se versionnent ni ne se comptent, et `--direct` se refuse avec `--ligne` et `--jusqua`.

### 6.3 Le bilan de la trajectoire

Le bilan du passage au troisième ordre, [`docs/troisieme-ordre/bilan.md`](../troisieme-ordre/bilan.md), se fige à un commit, que son en-tête nomme avec sa date : « > Bilan figé le AAAA-MM-JJ, au commit `<commit>` ». Pour en figer un nouveau, à la tête de la branche principale :

1. Recopiez sa ligne de comptes de `depot --jusqua <commit> --ligne`, en remplaçant « Comptes lus avant le plan » par « Comptes du dépôt ».
2. Reprenez mot pour mot, de la section 10.8 d'`EVOLUTION.md` à ce commit, les preuves, le statut et ce qui manque de chaque couplage.
3. Ajoutez chaque jalon fusionné depuis : sa pull request et sa consignation, avec leurs commits de fusion, que donne `git log --first-parent --merges --oneline <commit>`, et ses points hors plan, que `depot --jusqua <commit> --json` donne par pull request.
4. Reprenez les décisions de trajectoire, `Rn`, et les choix contre la recommandation que marquent les lignes « Décisions ratifiées » du CHANGELOG à ce commit, chacun avec le lieu qui le consigne ; une décision que le CHANGELOG ne marque pas se consigne d'abord, par une pull request, et le bilan se fige après elle.

`tools/verifier.mjs` vérifie le tout à ce commit, et rien de ce qui vient après ne le change (module [`depot`](../../specs/observatoire/modules/depot/SKILL.md), section 7).

## 7. Recette et essais sur le poste

```bash
node --test "specs/observatoire/tests/*.test.mjs"
node specs/observatoire/outils/observatoire.mjs verifier
```

La recette, depuis la racine du clone, produit ses instances d'épreuve par l'export du générateur, par celui de l'orchestrateur et par celui du binôme, depuis des livrables d'épreuve, un historique d'épreuve de pull requests, de consignations et de plans qui citent leurs comptes, des contrats d'évolution d'épreuve, et une forge d'épreuve pour l'outil du relevé, dans des dossiers temporaires, avec un magasin et un dépôt temporaires : elle ne se connecte à rien, et n'écrit ni dans le magasin du clone, ni dans ses propositions. `verifier` contrôle le magasin, les propositions et les examens du dépôt, et qu'une proposition ratifiée a son examen.

## 8. Dépannage

| Symptôme | Cause | Remède |
|---|---|---|
| « le clone d'Agent2Prompt n'est pas un dépôt Git » | le clone a été copié sans son répertoire `.git` | lancer l'outil depuis un vrai clone |
| `inscrire` ou `export-binome.mjs` dit « dépôt de tickets non conforme » | le projet n'est pas le dépôt de tickets de l'application : un dépôt de l'application, un dépôt distant, `docs/c7e/depots.json` absent, ou un dépôt de l'application qui suit un fichier des systèmes | inscrire, ou exporter dans, le dépôt de tickets ; le créer, ou y reprendre une installation antérieure, avec l'orchestrateur, `depot-tickets.mjs creer` ou `reprendre` |
| `inscrire` dit qu'il n'y a aucun journal | le projet n'exporte pas encore | exporter d'abord, avec l'outil de son système |
| `relever` dit un journal altéré | le journal ou sa tête a été modifié à la main | reprendre le journal et sa tête depuis l'historique Git du projet ; le miroir reste tel quel jusque-là |
| `relever` dit un journal réécrit depuis le dernier relevé | le journal a été refait, même avec une chaîne cohérente | reprendre le journal versionné qui prolonge le miroir ; un journal refait de bout en bout ne se relève plus |
| `relever` dit le magasin altéré | un fichier du magasin a été modifié | supprimer `<git-common-dir>/agent2prompt/observatoire/`, réinscrire les projets et relever : le magasin se reconstruit depuis les journaux |
| `etat` compte des enveloppes écartées | une instance exporte une version qu'aucune version publiée du dépôt ne connaît | mettre le clone à jour, ou le système de l'instance à une version publiée |
| `inscrire --essai` dit qu'aucun journal d'enveloppes n'existe | le système n'exporte pas encore dans ce projet | lancer d'abord son export, sous le sel du projet |
| le vérificateur refuse une ligne « Instances lues » | la ligne a été retouchée à la main | la récrire par `etat --ligne`, sans la modifier |
| le vérificateur refuse le bilan de la trajectoire | une ligne de comptes, une cellule de couplage ou un jalon ne sont plus ceux du commit où il se fige | les reprendre à ce commit, ou figer le bilan à un commit nouveau (section 6.3) |
| `confronter` ne trouve aucune récurrence | une seule instance inscrite | inscrire une deuxième instance ; les retours, les invariants relevés par deux systèmes, les valeurs sans effet observé et les signaux au-delà de leur seuil remontent sans elle |
| `inscrire` dit que les journaux viennent d'instances différentes | un système du projet a exporté sous un autre sel | reprendre le journal de ce système depuis l'historique Git du projet, et exporter avec le sel du répertoire Git commun du projet |
| `depot` dit un clone superficiel | le clone a été fait avec `--depth` | compléter l'historique, `git fetch --unshallow`, puis relancer |
| `depot` ne compte pas une pull request | elle a été fusionnée par squash ou par rebase, sans merge commit | rien à faire : seules les fusions par merge commit se lisent |
| le vérificateur dit une pull request de jalon au-delà du plafond | plus de dix points hors plan, ou plus de deux mille lignes relisibles | la scinder, ou faire réviser et ratifier son plan avant la fusion, et l'écrire dans sa section, « - Plan révisé avant la fusion : … » |
| le vérificateur dit qu'une version ne fait que suivre ses références | elle ne change que des versions et des empreintes, sans le dire | commencer son entrée de journal par « correctif de références », et la nommer dans la section, « - Cascade : skill X.Y.Z » |
| le vérificateur dit qu'une version se dit correctif de références, mais change autre chose | une ligne, un fichier ou une version de plus que ses références | retirer le changement, ou publier une version ordinaire, sans la marque ni la ligne « Cascade » |
| le vérificateur dit qu'une pull request de jalon déclare ses points hors plan | la ligne manque sous le plan, ou son nombre ne se lit pas | ajouter « - Points hors plan : N », N en lettres ou en chiffres |
| le vérificateur dit des comptes cités qui diffèrent de ceux de l'historique | la ligne a été recopiée à la main, ou d'un autre commit | relancer `depot --jusqua <commit> --ligne` au commit cité, et recopier la ligne qu'il écrit |
| `releve-ci.mjs` dit « REFUS  forge : … » | `gh` est absent, non connecté, ou a dépassé sa limite d'appels | installer `gh`, `gh auth login`, ou attendre l'heure suivante, puis relancer |
| `ci importer` dit un relevé incomplet | un appel à la forge a échoué, ou une pull request a été fusionnée pendant le relevé | relancer `releve-ci.mjs relever` |
| `ci importer` dit un contrôle en cours | la CI de la dernière pull request n'est pas finie | attendre la fin de la CI, puis relancer `releve-ci.mjs relever` |
| le vérificateur dit une pull request consignée absente de l'export | la consignation n'a pas déposé l'export à jour | lancer `releve-ci.mjs relever` après la fusion consignée, et ajouter l'export à la pull request de consignation |
| le workflow de fidélité dit un écart | l'export a été retouché, ou un contrôle relancé depuis le relevé | relancer `releve-ci.mjs relever --complet`, puis commiter l'export |
| le vérificateur dit un commit hors de sa pull request | l'export a été édité à la main, ou vient d'un autre dépôt | relancer `releve-ci.mjs relever --complet` : l'export ne s'écrit qu'ainsi |
| le vérificateur dit des règles changées sans version nouvelle | une règle `EVn` d'`EVOLUTION.md` a changé sans entrée nouvelle au journal du contrat | archiver la version courante, monter la version dans le titre, et écrire son entrée, avec les règles comptées, l'empreinte, et ce que le changement demande |
| `verifier` dit une proposition ratifiée sans examen | la pull request de ratification n'apporte pas l'avis de l'examinateur | faire écrire l'examen, du même nom, dans `observatoire/examens/`, et l'ajouter à la pull request |
| `export-binome.mjs` dit qu'une révision du grand livre ne se dit pas comme dans une autre source | deux livrables ou journaux de tests portent la même entrée du grand livre, différemment | reprendre les sources telles que le binôme les a projetées : une entrée du grand livre ne change pas |
| `export-binome.mjs` dit un relâchement sans l'examen de la même constitution | la rubrique `revisions` est incomplète ou réordonnée | reprendre le livrable tel que le binôme l'a projeté : son grand livre inscrit l'examen avec la publication qu'il permet |
| `export-binome.mjs` dit une rubrique réécrite | le livrable ou le journal de tests a changé un refus déjà exporté, ou l'a retiré | redonner la source telle qu'elle a été exportée : une source ne change pas ce qu'elle a déjà rendu |
| `export-binome.mjs` dit le sel absent alors qu'un journal existe | le clone du projet n'a pas le sel de l'instance | recopier le sel du clone qui a commencé les journaux dans `<git-common-dir>/agent2prompt/sel` |
