---
name: depot-tickets
description: Dimension D11, le dépôt de tickets (depuis 1.4.0) : l'agent n'écrit dans un dépôt de l'application que le livrable de la demande, son code et ses tests ; le plan, le suivi et ses fichiers de travail vont au dépôt de tickets, sous docs/demandes/<CLÉ>/, versionnés ; il vérifie ce dépôt avant d'écrire ; sa remise à Agent2Test nomme chaque dépôt à son commit.
dimensions: [D11]
status: active
---

# Module `depot-tickets` (D11)

Ce module reprend, pour l'agent, la règle que tient l'orchestrateur C7E (`orchestrateur-c7e:D14`) : « Il ne doit pas y avoir d'ajout au dépôt du client », le dépôt du client étant celui qui fait l'objet de tickets. L'application a un dépôt de tickets, local, sans dépôt distant, à côté de ses dépôts, le back et le front, qu'il nomme dans `docs/c7e/depots.json`. L'IA locale se lance dans le dépôt de tickets, les dépôts de l'application dans son espace de travail.

## 1. Vérification (D11.INV-2)

Avant sa première écriture d'une demande, l'agent vérifie le dépôt de tickets, avec les contrôles de l'orchestrateur (`orchestrateur-c7e:D14.INV-3`) : un dépôt Git du poste, sans dépôt distant, `docs/c7e/depots.json` bien formé, les dépôts de l'application côte à côte, aucun ne suivant ni ne portant un fichier de `docs/c7e/`, `docs/demandes/` ou `docs/sonar/`. Quand l'orchestrateur est installé, `node <dépôt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs verifier` le dit. Sur un écart, l'agent s'arrête sans rien écrire et dit l'écart au développeur.

## 2. Ce qui va où (D11.INV-1)

| Fichier | Où |
|---|---|
| le code et les tests de la demande, son livrable | la branche de la demande, dans chaque dépôt de l'application qu'elle touche ; en mode parallèle, le worktree de la demande |
| `us.md`, le fichier Gherkin, `suivi.md` | `docs/demandes/<CLÉ>/` du dépôt de tickets, versionnés |
| la demande enregistrée, `demande.json`, les images, les scripts, `impact.txt`, les journaux de tests déposés, le rapport | `docs/demandes/<CLÉ>/travail/` du dépôt de tickets, versionnés |

Les commits du plan et du suivi vont au dépôt de tickets, au format des commits de la demande ; ceux du code, à la branche de la demande de chaque dépôt de l'application. Le dépôt de tickets ne se pousse jamais. Les scripts se lancent depuis la racine du dépôt de tickets, sauf `lire-acceptation.mjs`, qui se lance depuis le dépôt de l'application dont le journal de tests porte l'état git (module `binome-agent2test`, section 6).

## 3. Remise à Agent2Test (D11.INV-3)

La remise que l'agent rédige pour le développeur nomme le dépôt de tickets, où le plan est commité, et chaque dépôt de l'application à son commit, avec la plage de changements de ceux que la demande touche : celle que porte `agent2test.remise/2` (agent2test, module `echange`, section 3.1 ; module `binome-agent2test`, section 4).

## 4. Critères

- Le dépôt de tickets est vérifié avant la première écriture ; un écart arrête l'agent.
- Après la demande, `git status` de chaque dépôt de l'application ne montre que le livrable, et aucun fichier de `docs/demandes/` ni de `travail/`.
- Le plan, le suivi et les fichiers de travail sont commités dans le dépôt de tickets.
