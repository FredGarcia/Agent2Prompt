---
name: depot-tickets
description: Dimension D11, le dépôt de tickets (depuis 1.2.0) : l'expert n'écrit dans un dépôt de l'application que le livrable du ticket, la configuration de l'analyse et de la CI quand le ticket la demande, et les corrections ; ses fichiers de travail vont au dépôt de tickets, sous docs/demandes/<CLÉ>/sonar/, la gouvernance et les correspondances sous docs/sonar/, versionnés ; il vérifie ce dépôt avant d'écrire ; le pilote reçoit son dossier de travail par --travail.
dimensions: [D11]
status: active
---

# Module `depot-tickets` (D11)

Ce module reprend, pour l'expert SonarQube, la règle que tient l'orchestrateur C7E (`orchestrateur-c7e:D14`) : « Il ne doit pas y avoir d'ajout au dépôt du client », le dépôt du client étant celui qui fait l'objet de tickets. L'application a un dépôt de tickets, local, sans dépôt distant, à côté de ses dépôts, le back et le front, qu'il nomme dans `docs/c7e/depots.json`. L'IA locale se lance dans le dépôt de tickets, et le skill s'y installe.

## 1. Vérification (D11.INV-2)

Avant d'écrire, l'expert vérifie le dépôt de tickets, avec les contrôles de l'orchestrateur (`orchestrateur-c7e:D14.INV-3`) : un dépôt Git du poste, sans dépôt distant, `docs/c7e/depots.json` bien formé, les dépôts de l'application côte à côte, aucun ne suivant ni ne portant un fichier de `docs/c7e/`, `docs/demandes/` ou `docs/sonar/`. Sur un écart, il s'arrête sans rien écrire et dit l'écart au développeur.

## 2. Ce qui va où (D11.INV-1)

| Fichier | Où |
|---|---|
| la configuration de l'analyse et de la CI, `sonar-project.properties`, `pom.xml`, `.gitlab-ci.yml`, quand le ticket la demande ; les corrections | la branche du ticket, dans le dépôt de l'application qu'elles touchent : c'est le livrable |
| le périmètre et son diff, le cache des règles, les dossiers de relecture, les exports CSV des règles | `docs/demandes/<CLÉ>/sonar/` du dépôt de tickets, versionnés |
| la gouvernance, `docs/sonar/gouvernance.md`, et les correspondances, `docs/sonar/correspondances.md` | `docs/sonar/` du dépôt de tickets, versionnés |

L'expert n'ajoute rien au `.gitignore` d'un dépôt de l'application : plus rien n'y crée `.sonar-local/`.

## 3. Le pilote (D11.INV-3)

Le pilote se lance depuis le dépôt de tickets, `--racine` vers le dépôt de l'application examiné et `--travail` vers `docs/demandes/<CLÉ>/sonar` :

```bash
node .skills/sonarqube/outils/pilote-sonar.mjs --racine ../application-back --travail docs/demandes/ECR-77/sonar --port 8765
```

Il écrit alors ses fichiers de travail dans ce dossier, et rien sous sa racine : `git status` du dépôt de l'application reste celui d'avant (scénario P27 du module `pilotage`). Sans `--travail`, il garde `.sonar-local/` sous sa racine, pour un usage hors de cette règle seulement.
