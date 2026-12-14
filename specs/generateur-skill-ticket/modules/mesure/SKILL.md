---
name: mesure
description: Mesure du contexte chargé par un arbre de skills de ticket (session de chaque nœud, agents de couche, sous-agents de rôle, observateurs, bornes à l'activation et au plus, comparaison au point d'entrée de l'orchestrateur, lectures répétées, ce que charge chaque contexte, rapports versionnés, calibrage par une mesure réelle sur le poste). À lire pour mesurer ou comparer le contexte d'un arbre.
dimensions: [D7]
status: active
---

# Module `mesure` (D7)

Chaque session de nœud et chaque agent a son propre contexte : c'est ce qui borne chaque contexte, et ce qui rend une observation indépendante du travail qu'elle observe (D7.INV-1). `mesurer-contexte.mjs`, outil du générateur que les skills ne portent pas, mesure sans modèle ce que charge chaque contexte d'un arbre et le compare au point d'entrée de l'orchestrateur.

## 1. Ce qui se mesure

Pour chaque nœud : la session de son skill, chaque agent de couche, chaque sous-agent de rôle que sa consigne nomme ; puis les deux observateurs de l'arbre, une fois pour l'arbre. Deux bornes :

| Borne | Ce qu'elle compte |
|---|---|
| à l'activation | ce que Gemini CLI charge de lui-même : noms et descriptions des skills et des agents installés, corps du skill activé ou de l'agent invoqué |
| au plus | en plus, ce que la consigne fait lire pour résoudre le ticket : modules et fichiers cités, copie du projet du fichier d'invariants, documents de la clé, vue du nœud ; depuis 1.7.0, la sortie des commandes de lecture, sections des invariants du projet et scénarios d'un nœud ; jamais ce qu'elle fait écrire, ni le champ, lu par la vue, ni le code d'un script, qui se lance |

Ce qui compte comme lu : les modules et les fichiers que citent les sections 2 à 10 d'une consigne de skill, ou tout le corps d'un agent ; un seul niveau de citations ; une lecture partielle compte le fichier entier ; un chemin qui vaut pour chaque sous-ticket compte chacun, et le mode revue du référentiel de la couche, celui de chaque référentiel de la feuille qui invoque le relecteur. Une commande de lecture compte ce qu'elle écrit : `invariants.mjs sections`, les sections qu'elle tire de la copie du projet, à défaut de celle du skill ; `verifier-documents.mjs scenarios`, les scénarios qu'elle tire du fichier Gherkin du projet. Le point d'entrée de l'orchestrateur se mesure de la même façon, selon l'ordre de lecture qu'écrit son `SKILL.md`, pour le même ticket (D7.INV-2). Tailles en caractères, tokens estimés à un pour quatre caractères.

Le rapport compare chaque feuille à l'orchestrateur, à chaque borne, puis donne le plus grand contexte de l'arbre, la somme de tous ses contextes, et ses lectures répétées : le même fichier chargé dans plusieurs contextes, chacun séparé des autres, ce qui n'est pas une relecture du travail. Depuis la 1.0.1, la copie du fichier d'invariants que porte un skill ne se lit plus, un agent de couche ne relit plus la consigne de son nœud, et le module `champ` entier ne se lit qu'à la racine et par les observateurs : la somme de chaque arbre d'exemple a baissé d'au moins 10 % par rapport au lot 7. Depuis la 1.7.0, chaque contexte charge ce qu'il applique ou ce qu'il juge, et rien d'autre (D7.INV-3, critère P14) : la somme d'ABCDE-3620 passe de 277 845 à 214 054 tokens, 31 % de moins qu'au lot 7, et celle d'ABCDE-3512 de 160 969 à 126 610, 30 % de moins ; la part des lectures répétées, de 48 % à 38 % et de 44 % à 35 %. La baisse de 10 % de la 1.0.1 reste le plancher ; la marge gagnée sert aux versions suivantes. Rapports versionnés : `exemples/contexte/ABCDE-3620.md`, sur le projet d'exemple résolu, et `exemples/contexte/ABCDE-3512.md` ; ceux du lot 7 du prototype, que recopie le bilan, sont figés dans `exemples/contexte/lot-7/`.

Ce que charge chaque contexte, depuis la 1.7.0 :

| Contexte | Ce qu'il applique ou juge, et charge |
|---|---|
| session de la racine | sa consigne et ses modules, les modules `vue` et `champ` entiers, les documents qu'elle présente, sa vue ; des invariants du projet, les transverses, les exclusions et le modèle du registre des écarts |
| session d'un nœud composé | sa consigne et ses modules, les modules `vue-noeud` et `champ-depot` du skill racine, sa vue ; des invariants du projet, les transverses, les exclusions et le modèle du registre |
| session d'une feuille | en plus, les contrats de ses couches dans les invariants du projet, et ses scénarios |
| agent de couche | sa part de la consigne, ses options, le cycle TDD, le module `champ-depot`, les invariants hérités, l'extrait du socle de sa couche et celui de son référentiel ; des invariants du projet, sa couche et les transverses ; les scénarios de sa couche |
| rédacteur | le module `documents`, le parcours, les règles globales et les invariants d'agent-tdd-jira, les étapes de ses modules |
| analyste, relecteur, qualité | l'extrait de ce qu'il applique : règles globales et invariants d'analyse-projet et la cartographie ; la revue du référentiel de la couche relue et l'extrait du référentiel de la feuille ; instance ciblée, règles globales et invariants de sonarqube, et l'examen local |
| observateurs d'ordre 2 et 3 | le champ et la vue entiers, qu'ils jugent, et la méthode |

Aucun ne charge une copie entière quand un extrait suffit : ni le socle, ni un référentiel, ni le point d'entrée ou un module d'un skill de la boîte dont l'extrait existe, ni le fichier d'invariants ou le fichier Gherkin du projet entiers. Une copie du projet qui n'a plus la numérotation du modèle de l'orchestrateur se lit en entier, avec un avertissement.

Depuis la 1.9.2, l'orchestrateur se mesure par les lectures qu'il mesure lui-même avant de résoudre un ticket, son outil `contexte.mjs` (`orchestrateur-c7e`, E8), avec le ticket de la racine de l'arbre et les référentiels des couches que ses feuilles portent, et le rapport le compare à son budget (`EVOLUTION.md`, EV39) : à l'activation, celui de son manifeste ; au plus, le budget du ticket, celui de son manifeste ou celui que le développeur règle, `--budget` pour ce ticket, `C7E_BUDGET_TICKET` sur le poste. Le plus grand contexte de l'arbre se rapporte aussi au budget du ticket : découper un ticket, c'est ramener chaque contexte sous ce budget.

## 2. Commandes

```bash
node <dépôt>/specs/generateur-skill-ticket/outils/mesurer-contexte.mjs mesurer <dossier>/transmissions [--projet <projet>] [--budget <tokens>] [--json] [--sortie <rapport.md>]
node <dépôt>/specs/generateur-skill-ticket/outils/mesurer-contexte.mjs calibrer <base.json> <activation.json> --caracteres <n>
```

Les rapports des exemples changent avec les transmissions attendues, ou avec l'orchestrateur ; la recette le signale, et ils se régénèrent par `mesurer … --sortie`.

## 3. Mesure réelle sur le poste

La mesure statique estime les tokens ; une mesure réelle la recale, sur le poste du développeur, avec Gemini CLI 0.67.0 et sa clé, déjà configurée, jamais demandée ni affichée. Elle se fait sur l'arbre du ticket en cours, installé dans son projet de confiance, et non sur un arbre d'exemple : chaque ticket la recale. Choisis une feuille de l'arbre ; `<skill>` est le nom de son skill, `ticket-` suivi de sa référence en minuscules, les points devenus des tirets. Les fichiers de la mesure s'écrivent dans `<travail>`, le dossier de sortie de la génération, hors du projet :

1. Session de base, qui n'active aucun skill : `gemini --approval-mode plan -p "Réponds seulement : prêt." -o json > <travail>/base.json`. Sans interface, Gemini CLI refuse par défaut l'activation d'un skill.
2. Session d'activation, avec une politique qui n'autorise que l'activation, dans un fichier `<travail>/calibrage.toml` :

   ```toml
   [[rule]]
   toolName = "activate_skill"
   decision = "allow"
   priority = 100
   ```

   puis `gemini --approval-mode plan --policy <travail>/calibrage.toml -p "Active le skill <skill>, puis réponds seulement : activé." -o json > <travail>/activation.json`.
3. `node <dépôt>/specs/generateur-skill-ticket/outils/mesurer-contexte.mjs calibrer <travail>/base.json <travail>/activation.json --caracteres <taille>`, où `<taille>` est la taille du corps du skill activé, que donne la ligne « `<skill>/SKILL.md` : … car., corps du skill, à son activation » du rapport de l'arbre, `mesurer <travail>/transmissions`.

`calibrer` lit les statistiques des deux sorties, attend une requête pour la base et deux pour l'activation, et donne le nombre de caractères par token du skill, à comparer à quatre ; si les requêtes ne sont pas celles attendues, il le relève et ne conclut pas. Un écart notable à quatre se note dans le relevé du ticket, cible `generateur`, la commande pour preuve (module `apprentissage`). Les sorties ne contiennent que la réponse et les statistiques ; aucune clé n'y figure.

## 4. Recette

| Invariant | Preuves |
|---|---|
| D7.INV-1 | `tests/contexte.test.mjs` : « le rapport regénéré est le rapport versionné, octet pour octet » ; « P7 : chaque feuille est comparée au point d'entrée de l'orchestrateur, à chaque borne ; l'arbre entier aussi » ; « calibrage : tokens du skill tirés de deux sorties -o json de Gemini CLI, et caractères par token » ; « 1.0.1 : relectures visées par le bilan disparues ; la somme lue par chaque arbre baisse d'au moins 10 % depuis le lot 7 » ; « P7 : le rapport compare l'orchestrateur à son budget, à l'activation et pour le ticket, et le plus grand contexte de l'arbre au budget du ticket ; --budget et C7E_BUDGET_TICKET le règlent ; un réglage faux, code 2 » |
| D7.INV-2 | `tests/contexte.test.mjs` : « chaque fichier compté existe, a la taille comptée, et la consigne qui le fait lire le cite » ; « P7 : le point d'entrée de l'orchestrateur se mesure selon son propre ordre de lecture » ; « citations : modules, chemins, fichier d'invariants cité sans son chemin, vue d'un nœud ; ni script, ni dossier, ni chemin absolu » ; « sections lues : ni la place dans l'arbre ni la table des fichiers d'une consigne ; tout le corps d'un agent » |
| D7.INV-3 | `tests/contexte.test.mjs` : « aucun contexte ne charge une section qu'il n'applique ni ne juge » ; `tests/bout-en-bout.test.mjs` : « 1.7.0 : chaque feuille et chaque agent de couche lisent leurs scénarios par la commande de leur consigne, sur la résolution, et rien d'autre » ; « 1.7.0 : dans le workspace d'ABCDE-3512, chaque contexte lit de la copie du projet ce qu'il applique, par la commande de sa consigne » ; `tests/generer.test.mjs` : « lot 4 : sous-agents de rôle en lecture seule, sauf le rédacteur ; références lues dans le skill racine installé » ; « 1.0.1 : le module champ-depot pour les nœuds et les agents de couche, le module champ entier pour la racine et les observateurs » ; « P3 : sections de la méthode, socle, référentiels de la pile et invariants du projet » ; « 1.7.0 : chaque extrait, d'une feuille ou de la boîte à outils, porte les sections qu'applique son lecteur, et rien d'autre » ; « 1.7.0 : chaque agent de couche lit les sections et les scénarios de sa couche, sans le registre ; sa session, ceux de toutes ses couches, avec le registre » |
