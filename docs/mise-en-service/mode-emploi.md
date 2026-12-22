# Mode d'emploi : mettre en service l'observation, jusqu'à la ligne « Instances lues »

Ce pas à pas se suit pour chaque application dont vous voulez observer les systèmes. Rien de brut ne quitte le poste. Seule la ligne finale revient au dépôt : elle ne contient que des nombres et des noms de spécification.

Dans les commandes, `<Agent2Prompt>` désigne le chemin de votre clone, et `<tickets>` celui du dépôt de tickets de l'application.

## Avant de commencer

Le dépôt de tickets existe, les fichiers des systèmes y sont repris, et les skills sont à jour. Sinon, suivez d'abord le [mode d'emploi de la mise à jour](../installation/mode-emploi.md) :

- étape 2, pour le clone ; il faut au moins l'observatoire 1.16.0 ;
- étapes 3 et 4, pour le dépôt de tickets et la reprise ;
- étape 8, pour les arbres de skills de ticket et les scénarios restés dans un dépôt de l'application.

Les scénarios de `scenario-playwright` ne bloquent pas l'inscription : `scenario-playwright` n'exporte rien vers l'observatoire.

## 1. Exporter depuis le dépôt de tickets

Lancez l'export de chaque système qui tourne, depuis la branche d'intégration du dépôt de tickets :

```bash
cd <tickets>
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/observation.mjs exporter
node <Agent2Prompt>/specs/generateur-skill-ticket/outils/observation.mjs exporter --projet .
node <Agent2Prompt>/specs/observatoire/outils/export-binome.mjs exporter --projet . <livrable.json> <journal-de-tests.json>
```

La dernière commande exporte pour Agent2Dev et Agent2Test, qui n'ont pas d'outil dans le dépôt : leur livrable et leur journal de tests (mode d'emploi de l'observatoire, section 3).

Versionnez ensuite les journaux `docs/c7e/observations*.jsonl` et leurs têtes, par un commit local dans le dépôt de tickets.

Le premier export tire le sel de l'instance, un seul par dépôt de tickets. Il reste dans le répertoire Git commun : il n'est jamais versionné, affiché ni exporté.

## 2. Inscrire le dépôt de tickets

Depuis le clone :

```bash
cd <Agent2Prompt>
node specs/observatoire/outils/observatoire.mjs inscrire --essai --projet <tickets>
node specs/observatoire/outils/observatoire.mjs inscrire --projet <tickets>
node specs/observatoire/outils/observatoire.mjs relever
```

L'essai n'écrit rien. Il affiche les journaux, leurs enveloppes, les systèmes et leur version. Un dépôt de l'application est refusé.

## 3. Lire l'état

```bash
node specs/observatoire/outils/observatoire.mjs etat
node specs/observatoire/outils/observatoire.mjs confronter
```

## 4. Citer la ligne

```bash
node specs/observatoire/outils/observatoire.mjs etat --ligne
```

La commande écrit la ligne « - Instances lues (magasin du poste, le …) : … ». Citez-la telle quelle au CHANGELOG, par une pull request : le vérificateur en contrôle la forme, pas les nombres, et refuse une ligne retouchée à la main. La consignation qui cite la première ligne met aussi à jour « Ce qui manque » aux lignes de la section 10.8 d'`EVOLUTION.md` qu'elle couvre.

## En cas d'écart

| Message | Cause | Remède |
|---|---|---|
| « dépôt de tickets non conforme » | le projet n'est pas le dépôt de tickets, ou un dépôt de l'application suit encore un fichier des systèmes | mode d'emploi de la mise à jour, étapes 3 et 4 |
| « aucun journal d'enveloppes » | aucun système n'a encore exporté | étape 1 |
| « ses journaux viennent d'instances différentes » | un système a exporté sous un autre sel | reprendre son journal depuis l'historique Git, puis exporter avec le sel du dépôt de tickets |
| « sel de l'instance absent » alors qu'un journal existe | autre clone du dépôt de tickets, ou sel supprimé | recopier, au même emplacement, `<git-common-dir>/agent2prompt/sel` du clone qui a commencé les journaux ; ne jamais le versionner |
| le vérificateur refuse la ligne « Instances lues » | la ligne a été retouchée à la main | la récrire par `etat --ligne`, sans la modifier |
