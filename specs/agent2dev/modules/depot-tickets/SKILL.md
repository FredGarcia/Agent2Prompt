---
name: depot-tickets
description: Dimension D29, le dépôt de tickets (depuis 1.6.0) : Agent2Dev n'écrit dans un dépôt de l'application que le livrable de la demande, ses fichiers de travail allant au dépôt de tickets, docs/demandes/<CLÉ>/travail/, versionnés ; il vérifie ce dépôt avant sa première écriture, comme l'orchestrateur C7E, et publie la remise multi-dépôts, agent2test.remise/2.
dimensions: [D29]
status: active
---

# Module `depot-tickets` (D29)

Ce module reprend, pour Agent2Dev, la règle que tient l'orchestrateur C7E (`orchestrateur-c7e:D14`) : « Il ne doit pas y avoir d'ajout au dépôt du client », le dépôt du client étant celui qui fait l'objet de tickets. L'application a un dépôt de tickets, local, sans dépôt distant, à côté de ses dépôts, le back et le front, qu'il nomme dans `docs/c7e/depots.json`.

## 1. Configuration

La configuration humaine nomme le dépôt de tickets : `"depotDeTickets": "<chemin>"` (module `exploitation`, section 4). Sans lui, Agent2Dev ne démarre pas.

## 2. Vérification (D29.INV-2)

Avant sa première écriture d'une demande, le `depot` vérifie le dépôt de tickets, avec les contrôles de l'orchestrateur (`orchestrateur-c7e:D14.INV-3`) :

- c'est un dépôt Git du poste, sans dépôt distant ;
- `docs/c7e/depots.json` est bien formé, au format `orchestrateur-c7e.depots/1` ;
- chaque dépôt de l'application qu'il nomme est un dépôt Git à côté de lui, aucun dans l'arbre de l'autre ;
- aucun ne suit ni ne porte un fichier de `docs/c7e/`, `docs/demandes/` ou `docs/sonar/`.

Sur un écart, Agent2Dev s'arrête sans rien écrire, et le tableau de bord montre l'écart. L'arbre de la demande, ou le worktree en mode parallèle, est l'un des dépôts de l'application nommés.

## 3. Ce qui va où (D29.INV-1)

| Fichier | Où |
|---|---|
| le livrable de la demande, son code et ses tests | l'arbre de travail : la copie de travail, ou l'arbre de la demande quand l'écriture du code est autorisée (module `depot`) |
| la demande enregistrée, `demande.json`, les images, les scripts du skill, `impact.txt`, les patchs, les journaux de tests relevés, le rapport | `docs/demandes/<CLÉ>/travail/` du dépôt de tickets, versionné, dans les deux modes |
| le plan, `us.md` et le fichier Gherkin, et le suivi | `docs/demandes/<CLÉ>/` du dépôt de tickets (agent-tdd-jira, D11) |

Plus rien ne s'écrit dans `travail/` d'un worktree, ni dans `<sortie>/<CLÉ>/` pour une demande. Le `depot` commite les fichiers de travail dans le dépôt de tickets, d'un commit à la clé de la demande ; le développeur relit ce dépôt, qui ne se pousse jamais.

## 4. Remise (D29.INV-3)

La remise qu'Agent2Dev publie, au tableau de bord ou dans sa boîte d'échange, est au format `agent2test.remise/2` (agent2test, module `echange`, section 3.1) :

- `tickets` : le dépôt de tickets et le commit de sa tête, où le plan est commité ;
- `plan` : le dossier `docs/demandes/<CLÉ>` et ses sources, dans le dépôt de tickets ;
- `depots` : tous les dépôts de l'application nommés, chacun avec le commit de sa tête, et la plage de changements de ceux que la demande touche.

## 5. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| DT1 | D29.INV-2 | sans `depotDeTickets`, ou avec un dépôt de tickets qui a un dépôt distant, sans `depots.json`, ou dont un dépôt de l'application suit `docs/demandes/`, Agent2Dev ne démarre pas la demande et n'écrit rien |
| DT2 | D29.INV-1 | en mode parallèle comme hors de lui, `demande.json`, `impact.txt`, les patchs et le rapport vont dans `docs/demandes/ECR-77/travail/` du dépôt de tickets ; le worktree n'a aucun fichier nouveau, `git status` vide hors du livrable |
| DT3 | D29.INV-3 | la remise publiée est une `agent2test.remise/2` : le dépôt de tickets à son commit, le back et le front à leurs commits, la plage de changements du seul dépôt touché ; Agent2Test l'ouvre |
