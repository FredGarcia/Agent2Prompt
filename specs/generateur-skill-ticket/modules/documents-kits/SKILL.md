---
name: documents-kits
description: Documents de la clé Jira, sous-agents de rôle et kits d'un arbre de skills de ticket (boîte à outils du skill racine, rédacteur, analyste, relecteur et qualité, demande.json, us.md et fichier Gherkin, rattachement des critères, kits dev, test et démo, remise à Agent2Test, multi-dépôts depuis 1.9.0, scripts de contrôle). À lire pour suivre la racine d'un arbre installé.
dimensions: [D4]
status: active
---

# Module `documents-kits` (D4)

Le skill racine porte la boîte à outils de l'arbre : les documents de la clé Jira selon agent-tdd-jira, les kits dev, test et démo, les quatre sous-agents de rôle et leurs références, copiées des skills du dépôt à leur version épinglée, avec les scripts de contrôle. Les feuilles et les sous-agents lisent ces références dans le skill racine installé, `.gemini/skills/ticket-<clé>/` : rien n'est dupliqué d'un nœud à l'autre (D4.INV-3).

## 1. Boîte à outils de la racine

| Fichier du skill racine | Source | Usage |
|---|---|---|
| `references/agent-tdd-jira.md`, `references/agent-tdd-jira/{ingestion-jira,us-criteres,analyse-demande,cycle-tdd,tracabilite}.md` | agent-tdd-jira, point d'entrée et modules, en entier | agents de couche (`cycle-tdd`), kit test (`tracabilite`) ; les autres, pour qui en a besoin |
| `references/agent-tdd-jira/parcours-regles-invariants.md`, `references/agent-tdd-jira/{ingestion-jira,us-criteres,analyse-demande}-etapes.md` | depuis 1.7.0, agent-tdd-jira, point d'entrée § 2, § 7 et § 9, et étapes des modules : `ingestion-jira` § 2 à § 6, `us-criteres` § 1 à § 6, sans son script, `analyse-demande` § 2 à § 6 | rédacteur |
| `references/agent-tdd-jira/binome-agent2test.md` | agent-tdd-jira, module `binome-agent2test`, § 3 et § 4 | étiquettes du binôme, remise du plan |
| `references/agent2test/plan.md`, `references/agent2test/remise.md` | agent2test, modules `plan` § 2 et `echange` § 3 | jouabilité, formats `agent2test.remise/1` et, depuis 1.9.0, `agent2test.remise/2`, multi-dépôts |
| `references/analyse-projet.md`, `references/analyse-projet/cartographie.md` | analyse-projet, point d'entrée et module `cartographie` | analyste, pour la cartographie ; le point d'entrée, pour qui en a besoin |
| `references/analyse-projet/regles-invariants.md` | depuis 1.7.0, analyse-projet, point d'entrée § 7 et § 9 : règles globales et invariants | analyste |
| `references/java/revue.md`, `references/angular/revue.md` | java et angular, modules `revue` | relecteur, celui du référentiel de la couche qu'il relit |
| `references/sonarqube.md`, `references/sonarqube/examen-local.md` | sonarqube, point d'entrée et module `examen-local` | qualité, pour l'examen local ; le point d'entrée, pour qui en a besoin |
| `references/sonarqube/instance-regles-invariants.md` | depuis 1.7.0, sonarqube, point d'entrée § 3, § 8 et § 10 : instance ciblée, règles globales, jeton compris, et invariants | qualité |
| `outils/extraire-jira.mjs`, `outils/controler-criteres.mjs` | agent-tdd-jira, blocs de code de `ingestion-jira` § 3 et `us-criteres` § 7, à l'identique | extraction d'une capture MHTML, contrôle des US et des scénarios |
| `outils/verifier-documents.mjs`, `outils/verifier-kits.mjs`, `outils/champ.mjs`, `outils/vue.mjs`, `outils/invariants.mjs`, `outils/apprentissage.mjs` | le générateur, tels quels | contrôles des documents et des kits, et depuis 1.7.0 les scénarios d'un nœud ; champ d'observation, vue augmentée, comparaison du fichier d'invariants du projet à l'état de production de chaque skill, et depuis 1.7.0 ce qu'un contexte en applique ; apprentissage du ticket versé à sa clôture au registre du projet (module `apprentissage`) |
| `outils/acceptable.mjs` | depuis 1.8.0, le générateur, tel quel | garde de l'arbre : vérification de l'acceptable, confrontation des actions, réponses du développeur, kits dev et démo au contrat (module `acceptable`) |
| `outils/noyau.mjs` | depuis 1.8.0, l'orchestrateur 3.11.1, `outils/noyau.mjs`, à l'identique | noyau commun de l'acceptable, que la garde, le champ et le contrôle des kits importent |
| `outils/depots.mjs` | depuis 1.9.0, l'orchestrateur, `outils/depots.mjs`, à l'identique | garde du dépôt de tickets, que les outils de l'arbre qui écrivent et le contrôle des kits importent (module `depot-tickets`) |
| `socle-acceptable/SKILL.md` | depuis 1.8.0, `socle-acceptable`, à la version qu'inclut l'orchestrateur, en entier | le noyau, que seule la garde lit ; aucun contexte ne le charge |
| `outils/rattachement.json` | produit par la fabrique, `skill-ticket.rattachement/1` | critères de l'arbre rattachés aux critères de la clé, soutiens, énoncés, couches, images de l'objectif ; depuis 1.1.0, scénarios déclarés et plan des commits ; depuis 1.1.1, couches et étiquettes des scénarios qui les disent |

Chaque fichier de la boîte est identique à sa source à sa version épinglée, chaque extrait à ses sections, sous le contrôle de l'héritage (module `assemblage`, H3 et H4) ; un invariant d'un autre skill se cite avec son nom, `agent-tdd-jira:D10.INV-1`. Un skill racine exige la boîte de sa version : le script des invariants depuis la 1.0.1, celui de l'apprentissage depuis la 1.1.0, les extraits des références depuis la 1.7.0, la garde, le noyau commun et le socle de l'acceptable depuis la 1.8.0, la garde du dépôt de tickets depuis la 1.9.0. Chaque sous-agent de rôle lit l'extrait de ce qu'il applique ; le point d'entrée ou le module entier reste dans la boîte, sans plus être chargé par défaut (D7.INV-3).

Au démarrage, chaque nœud compare la copie du projet du fichier d'invariants à l'état sur lequel son skill a été produit, sans lire la copie du skill :

```bash
node .gemini/skills/ticket-<clé>/outils/invariants.mjs comparer <skill du nœud> [--projet docs/c7e/meso-contrats.md]
```

Copies identiques : code 0. Copie du projet absente, copie du skill altérée, ou copies différentes, avec les sections qui diffèrent et leurs lignes : code 1. Les sections où restent des valeurs ADAPTER sont signalées dans tous les cas. La copie du projet fait foi, et seule elle se lit ; absente, la copie du skill en tient lieu.

Depuis 1.7.0, chaque contexte n'en lit que ce qu'il applique :

```bash
node .gemini/skills/ticket-<clé>/outils/invariants.mjs sections [--couche <couche>]… [--registre] [--projet docs/c7e/meso-contrats.md]
```

La commande écrit l'en-tête de la copie du projet, les sections de chaque couche donnée, selon la numérotation du modèle de l'orchestrateur (persistance : § 1 ; back : § 2 et § 3 ; front : § 2 et § 4), les invariants transverses et les exclusions, § 5 et § 6, toujours, et, avec `--registre`, le modèle du registre des écarts, § 7. Une feuille lit ses couches et le registre ; un nœud composé ou la racine qui ne code pas, les transverses et le registre ; un agent de couche, sa couche, sans le registre, que tient sa session. Une copie qui n'a plus une section voulue se lit en entier, avec un avertissement. Copie du projet absente : code 1 ; usage incorrect : code 2.

Les scénarios d'une feuille et de ses agents se lisent de même, depuis le fichier Gherkin de la clé, qui fait foi :

```bash
node .gemini/skills/ticket-<clé>/outils/verifier-documents.mjs scenarios docs/demandes/<clé>/<clé>.feature --cas <@CA,…> --couches <@étiquette,…>
```

Elle écrit, mot pour mot, l'en-tête du fichier, sa fonctionnalité et son contexte, puis chaque scénario qui porte l'un des critères d'acceptation et l'une des étiquettes de couche donnés, étiquettes de la fonctionnalité et de sa règle comprises, avec ses commentaires et ses exemples ; une règle et son contexte, seulement si l'un de ses scénarios est retenu.

## 2. Sous-agents de rôle

| Sous-agent | Invoqué par | Méthode | Outils |
|---|---|---|---|
| `ticket-<clé>-redacteur` | la racine, avant la ratification de l'arbre ; depuis 1.8.0, à sa clôture | agent-tdd-jira : `demande.json`, `us.md`, fichier Gherkin ; le nettoyage des données de démonstration, `kits/demo/nettoyage.sql` | lecture et écriture, limitée à `docs/demandes/<clé>/` du dépôt de tickets, chaque écriture confrontée par la garde |
| `ticket-<clé>-analyste` | chaque feuille, à l'analyse | analyse-projet, module `cartographie` ; skill4appli s'il est installé | lecture seule |
| `ticket-<clé>-relecteur` | chaque feuille, avant le slot É6 | java ou angular en mode revue, celui de la couche relue, avec l'extrait du référentiel de la feuille | lecture seule |
| `ticket-<clé>-qualite` | chaque feuille, au slot É6 | sonarqube, module `examen-local` ; jeton par la seule variable `SONAR_TOKEN`, aucune écriture vers SonarQube sans validation explicite | lecture seule |

Chaque sous-agent travaille dans son propre contexte (D4.INV-3) ; depuis 1.8.0, le rédacteur et les agents de couche confrontent leurs actions à la garde de l'arbre (module `acceptable`). Les agents de couche des feuilles réalisent leurs scénarios en cycle TDD d'agent-tdd-jira : les scénarios du fichier Gherkin qui portent l'un des critères d'acceptation de la feuille et l'étiquette de sa couche, que leur donne la commande `scenarios` depuis 1.7.0, un à un, test étiqueté d'abord, accepté par le développeur avant le suivant, commité `<CLÉ> Snn : [É<n>-<DOMAINE>] …`, depuis 1.9.0 dans le dépôt de l'application de sa couche, avec la ligne `Tâche : <référence>` dans le corps, et, pour un arbre qui a un plan de commits, les lignes `Scénario` et `Thème` du commit planifié qu'il réalise.

## 3. Documents de la clé

Le k-ième critère de la racine devient `<CLÉ>-CAkk`, repris mot pour mot ; chaque critère d'un sous-ticket se rattache aux critères de la clé par la chaîne de ses soutiens, et se prouve par leurs scénarios, de sa couche pour une feuille (D4.INV-1). Un critère de la racine jugé non vérifiable remonte au développeur, sans reformulation par le rédacteur. Chaque scénario que déclare l'arbre est dans le fichier Gherkin, sous son identifiant et son titre, avec les critères qu'il éprouve et, depuis la 1.1.1, avec l'étiquette de chaque couche qu'il touche quand l'arbre les dit : `@back` pour la persistance et le backend, `@front` pour le frontend.

Déroulé à la racine : le rédacteur écrit les trois documents, aux statuts « à valider » ; `controler-criteres.mjs` et `verifier-documents.mjs` passent sans écart ; l'arbre se présente avec eux, et sa ratification tient lieu de validation des documents ; les statuts passent à « validé », les contrôles repassent, la ratification se dépose dans le champ, puis les documents se commitent seuls sur la branche de l'arbre, au dépôt de tickets depuis 1.9.0 : `<CLÉ> : [É6-C7E] docs(demande): US, critères d'acceptation et scénarios ratifiés`. Sans capture MHTML, `demande.json` part du ticket racine, avec la limite « capture MHTML absente ».

```bash
node .gemini/skills/ticket-<clé>/outils/verifier-documents.mjs docs/demandes/<clé> --rattachement .gemini/skills/ticket-<clé>/outils/rattachement.json
```

## 4. Kits

À la clôture, la racine relève les contributions aux kits dans la remise de chaque feuille, puis écrit dans `docs/demandes/<clé>/kits/` trois manifestes fermés, `skill-ticket.kit/1`, chaque fichier cité avec son empreinte sha256 (D4.INV-2) :

| Kit | Contenu |
|---|---|
| dev, `dev.json` | branche, commits dans l'ordre de l'historique (empreinte, sous-ticket, titre et, depuis 1.9.0, `depot`, le dépôt de l'application d'un commit du livrable), remise de chaque nœud, chemin de la remise à Agent2Test |
| test, `test.json` | plan (`us.md`, fichier Gherkin), `demande.json`, tests et scénarios qu'ils portent, matrice de traçabilité, ouverture de la campagne d'Agent2Test |
| démo, `demo.json` | parcours tiré des scénarios `@front` d'un critère validé, données et commandes de lancement ; par scénario du parcours, l'image de l'objectif ou `null`, et, depuis 1.8.0, `capture` à `null` : la capture se prend sur la démo, après l'application du kit démo ; avant 1.8.0, la capture de l'écran livré par la feuille front |

La remise se rédige en dernier, avec la prévision de jouabilité du module `plan` d'Agent2Test : depuis 1.9.0, au format `agent2test.remise/2`, le dépôt de tickets à son commit, celui des documents de la clé, et chaque dépôt de l'application que nomme `docs/c7e/depots.json`, une fois, au dernier commit de son kit dev, ou à sa tête s'il n'en a pas, avec la plage de changements de ceux que le ticket touche, et d'eux seuls (module `depot-tickets`, section 4) ; avant 1.9.0, au format `agent2test.remise/1`, au commit de tête de la branche. Les kits, comme le champ d'observation, ne se commitent pas avant la campagne, pour que le commit remis reste la tête de la branche. Le contrôle des kits précède aussi la clôture d'apprentissage, qui suit l'ouverture de la campagne : elle modifie le registre du projet, un fichier suivi, qui rendrait la remise périmée (module `apprentissage`, section 2).

```bash
node .gemini/skills/ticket-<clé>/outils/verifier-kits.mjs docs/demandes/<clé> --rattachement .gemini/skills/ticket-<clé>/outils/rattachement.json --depot
```

Depuis 1.8.0, ces trois manifestes sont les recensements de ce que l'arbre a produit : les kits dev et démo s'en tirent ensuite au contrat du socle de l'acceptable, chacun un patch et son manifeste `socle-acceptable.kit/1` (module `acceptable`, section 3), et le kit test reste celui d'Agent2Test. Pour un arbre produit en 1.8.0 ou après, que dit le manifeste du skill racine, le script contrôle alors aussi les deux manifestes au contrat, l'empreinte de leur patch et le noyau inclus ; avec `--recensements`, il ne contrôle que les recensements et la remise, avant la remise des kits au contrat, que le contrôle suivant, sans cette option, vérifie avec eux. Le script porte aussi le contrôle de la comparaison de la démo, au schéma fermé `skill-ticket.demo/1`, que `champ.mjs relever-demo` applique avant de la relever.

Avec `--depot`, le contrôle se fait aussi dans le dépôt, depuis 1.9.0 dans chacun : chaque commit dans le sien, le dépôt de tickets pour un commit du domaine C7E, le dépôt de l'application qu'il nomme pour un commit du livrable, et la remise contre leurs têtes ; branche, commits, ligne `Tâche` de chaque commit de tâche (`Sous-ticket` pour un arbre produit avant la 1.1.0), ligne `Scénario` égale au scénario du titre, tête, aucun fichier suivi modifié. Depuis la 1.1.0, chaque commit d'un arbre qui a un plan porte aussi les lignes `Scénario` et `Thème` de son commit planifié (module `arbre`, section 4).

## 5. Projet d'exemple résolu

`exemples/ABCDE-3620-resolution/` est un projet réduit tel que l'arbre ABCDE-3620 le laisse à sa clôture : documents de la clé, remises, matrice, parcours, données, kits et remise à Agent2Test ; depuis 1.9.0, en trois dépôts côte à côte, le dépôt de tickets, `tickets/`, qui nomme les deux autres dans son `docs/c7e/depots.json`, et les dépôts de l'application, `back/` et `front/`, qui ne portent que le livrable, avec un kit dev chacun, `dev-001-back` et `dev-002-front`, et la remise `agent2test.remise/2` ; depuis 1.8.0, son fichier d'invariants, le nettoyage des données de démonstration, les kits dev et démo au contrat, patchs et manifestes, que la recette recalcule à l'octet près, et la comparaison de la démo, avec les captures prises sur la démo. Ses fichiers de code et de test entrent chacun une fois dans l'historique, que la recette reconstruit à l'identique dans des dépôts Git temporaires, chaque commit dans le sien. La recette contrôle ce projet avec les copies des scripts que livre la transmission du skill racine, puis des altérations. La rédaction des documents et l'assemblage des kits par le modèle s'essaient sur le poste, comme la recette P4 (module `installation`).

## 6. Recette

| Invariant | Preuves |
|---|---|
| D4.INV-1 | `tests/documents-kits.test.mjs` : « P8 : les documents de l'exemple passent controler-criteres et verifier-documents, livrés par le skill racine » ; « P8 : écart relevé » ; « P8 : une image de l'objectif d'une feuille doit figurer parmi les pièces de demande.json » ; « P8 : chaque scénario que déclare l'arbre est dans le fichier Gherkin, sous son titre et avec ses critères » ; `tests/generer.test.mjs` : « 1.1.0 : le rattachement porte les scénarios déclarés et le plan ; le module documents les impose au rédacteur » ; « 1.1.1 : un scénario qui dit ses couches les porte au rattachement, avec leurs étiquettes, et dans la table du module documents » ; `tests/generer.test.mjs` : « lot 4 : rattachement des critères de l'arbre aux critères d'acceptation de la clé » ; `tests/bout-en-bout.test.mjs` : « les contrôles des consignes passent sur la résolution, avec les scripts du skill racine installé » |
| D4.INV-2 | `tests/acceptable.test.mjs` : « P15 : la comparaison suit le recensement démo » ; `tests/documents-kits.test.mjs` : « P9 : les kits de l'exemple sont complets et vérifiés, et la remise est conforme » ; « P9 : l'historique se reconstruit à l'identique, et le kit dev s'y vérifie avec --depot » ; « P9 : écart relevé » ; « P9 : chaque image de l'objectif figure au recensement démo, à un scénario du parcours » ; « P9, depuis 1.8.0 : les recensements et la remise se contrôlent seuls, avant les kits dev et démo au contrat, que le contrôle suivant exige, un kit dev par dépôt de l'application depuis 1.9.0 » ; « P9, depuis 1.9.0 : avec --depot, chaque dépôt de la remise à la tête qu'elle nomme ; un commit cherché dans un autre dépôt que le sien est relevé » ; « P9 : prévision de jouabilité selon les règles du module plan d'Agent2Test » ; « P9 : avec --depot, un commit de tâche sans la ligne « Tâche » est relevé » ; « P9 : avec --depot, la ligne « Tâche » vaut celle d'avant la 1.1.0, et la ligne « Scénario » est celle du titre » ; `tests/generer.test.mjs` : « 1.1.0 : la consigne et les agents d'une tâche portent son plan de commits et les lignes Tâche, Scénario et Thème » |
| D4.INV-3 | `tests/generer.test.mjs` : « lot 4 : la racine porte la boîte à outils, chaque fichier identique à sa source à sa version épinglée » ; « lot 4 : sous-agents de rôle en lecture seule, sauf le rédacteur ; références lues dans le skill racine installé » ; « lot 4 : transmission de la racine rejetée » ; « 1.0.1 : la racine fait rédiger les documents de la clé par le sous-agent rédacteur, nommé comme son agent » ; « 1.0.1 : un skill racine produit en 1.0.0 reste vérifiable sans le script des invariants ; en 1.0.1, le script est requis » ; « 1.1.0 : un skill racine produit en 1.0.1 reste vérifiable sans le script d'apprentissage ; en 1.1.0, le script est requis » ; « 1.8.0 : le module garde pour les nœuds et les agents qui agissent, recopié du module acceptable ; le module acceptable entier pour la racine ; la boîte à outils porte la garde, le noyau commun identique à celui de l'orchestrateur et le socle de l'acceptable » ; `tests/invariants.test.mjs` : « invariants : copies identiques, code 0 ; seule la copie du projet est à lire, et les valeurs ADAPTER restées sont signalées » ; « invariants : une copie du projet en fins de ligne CRLF reste identique » ; « invariants : copie du projet différente, code 1, avec les sections qui diffèrent et leurs lignes » ; « invariants : copie du projet absente, code 1, avec la copie du skill qui en tient lieu » ; « invariants : copie du skill altérée, code 1, avant toute comparaison » ; « invariants : ligne de commande, depuis la racine du projet ; codes de sortie » ; « 1.7.0 : sections d'une couche, transverses toujours, modèle du registre pour une session ; mot pour mot, dans l'ordre du fichier » ; « 1.7.0 : une copie du projet qui n'a plus une section du modèle se lit en entier, avec un avertissement » ; « 1.7.0 : sections en ligne de commande, depuis la racine du projet ; codes de sortie » ; `tests/documents-kits.test.mjs` : « 1.7.0 : les scénarios d'une feuille et de son agent, mot pour mot, avec l'en-tête et le contexte du fichier, et rien d'autre » ; « 1.7.0 : règles, contexte d'une règle, exemples, étiquettes héritées et scénarios sans ligne vide entre eux » ; « 1.7.0 : scenarios en ligne de commande ; codes de sortie » ; `tests/bout-en-bout.test.mjs` : « 1.0.1 : dans le workspace d'ABCDE-3512, la comparaison des invariants de la consigne dit la copie du projet absente, identique, puis différente » |
