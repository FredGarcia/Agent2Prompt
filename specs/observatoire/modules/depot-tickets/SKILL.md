---
name: depot-tickets
description: Dépôt de tickets de l'observatoire, dimension D15 (depuis 1.16.0, seul le dépôt de tickets d'une application, que tient l'orchestrateur C7E, sa dimension D14, s'inscrit à l'observatoire, et l'export du binôme n'écrit que dans lui, après la garde de l'orchestrateur, outils/depots.mjs ; un dépôt de l'application ne reçoit que le livrable de chaque ticket). À lire pour inscrire une instance, exporter les refus du binôme, et quand la garde du dépôt de tickets arrête l'un ou l'autre.
dimensions: [D15]
status: active
---

# Module `depot-tickets` (D15)

La règle du développeur, « Il ne doit pas y avoir d'ajout au dépôt du client », le dépôt du client étant celui qui fait l'objet de tickets, est tenue par l'orchestrateur C7E, sa dimension D14 : chaque application a un dépôt de tickets, un dépôt Git du poste, sans dépôt distant, à côté de ses dépôts, le back et le front, qu'il nomme dans `docs/c7e/depots.json`. Tout ce qu'écrivent les systèmes y va ; les dépôts de l'application ne reçoivent que le livrable. J2c l'a fait reprendre par chaque skill qui écrit ; l'observatoire la reprend pour ses deux outils qui touchent aux projets.

## 1. L'export du binôme (D15.INV-1)

`export-binome.mjs exporter` écrit les journaux d'Agent2Dev et d'Agent2Test, `docs/c7e/observations-agent2dev.jsonl` et `docs/c7e/observations-agent2test.jsonl`, et tire au besoin le sel de l'instance, dans le répertoire Git commun du projet (module `export-binome`). Depuis 1.16.0, le projet est le dépôt de tickets : l'export le vérifie d'abord, par la garde de l'orchestrateur, `outils/depots.mjs`, et sa fonction `verifierDepotDeTickets`, que l'observatoire importe du clone, d'où il se lance toujours. Sur un écart, il s'arrête sans rien écrire, ni journal, ni sel :

- hors de Git ;
- un dépôt distant ;
- `docs/c7e/depots.json` absent ou mal formé : c'est le cas d'un dépôt de l'application ;
- un dépôt de l'application introuvable, hors de Git, ou qui suit ou porte un fichier des systèmes.

Il dit chaque écart, « dépôt de tickets non conforme : <écart> », puis « rien n'est exporté (observatoire:D15.INV-1) ». `verifier` et `etat`, qui ne font que lire, ne passent pas la garde.

## 2. L'inscription (D15.INV-2)

`inscrire --projet <dossier>` et son essai, `--essai`, n'acceptent que le dépôt de tickets conforme d'une application, vérifié par la même garde, avant ses journaux. Un dépôt de l'application est refusé, même s'il porte encore les journaux d'une installation d'avant le dépôt de tickets : la reprise de l'orchestrateur, `depot-tickets.mjs reprendre`, les recopie au dépôt de tickets, qu'on inscrit à sa place. Rien n'est écrit, pas même le magasin.

## 3. Limites

- Un projet inscrit avant 1.16.0 reste inscrit : le relevé ne fait que lire ses journaux. S'il n'est pas un dépôt de tickets, le développeur reprend son installation et inscrit le dépôt de tickets, une nouvelle instance si son sel change.
- L'observatoire ne lit des dépôts de l'application que ce que la garde de l'orchestrateur en vérifie : jamais leur contenu.

## 4. Recette

| Invariant | Tests |
|---|---|
| D15.INV-1 | `tests/export-binome.test.mjs` : « D15.INV-1 : hors d'un dépôt de tickets conforme, l'export du binôme s'arrête sans rien écrire, ni journal ni sel » ; « D7 : l'export écrit un journal par système, en ajout seul et chaîné, sous le sel de l'instance » |
| D15.INV-2 | `tests/observatoire.test.mjs` : « D15.INV-2 : l'observatoire n'inscrit que le dépôt de tickets d'une application : inscrire et son essai refusent un dépôt de l'application, même porteur de journaux, et un dépôt de tickets non conforme, sans rien écrire au magasin » ; « D1 : inscrire --essai dit ce que l'observatoire lirait d'un projet, ses journaux, leurs enveloppes et leurs systèmes, et si l'instance est inscrite, sans rien écrire » |

Critère P21 : les deux tests D15 ci-dessus.
