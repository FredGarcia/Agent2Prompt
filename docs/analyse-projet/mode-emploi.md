# Mode d'emploi : l'analyse de projet

Ce mode d'emploi fait travailler l'IA du développeur comme l'analyste [`analyse-projet`](../../specs/analyse-projet/SKILL.md) 1.1.0 : comprendre, auditer ou préparer l'évolution d'un projet Java Spring Boot, PostgreSQL et Angular, **en lecture seule**. Vous choisissez le livrable ; l'analyste ne le choisit jamais à votre place.

| Livrable | Contient | Ne contient pas | Usage typique |
|---|---|---|---|
| `cartographie` | composants, dépendances, endpoints, flux back-front, données, infrastructure | aucun jugement | prise en main, documentation |
| `rapport` | la cartographie, des constats prouvés par axe, des recommandations, une feuille de route priorisée, une annexe `analyse.json` | aucun plan d'exécution | audit, arbitrage, décision d'investissement |
| `plans` | le rapport, plus des plans d'action prêts pour les experts Java et Angular | aucune exécution | préparation d'un chantier |

```mermaid
flowchart LR
  C["Cadrage<br/>livrable, périmètre,<br/>axes, profondeur"] --> F["Fiche confirmée"]
  F --> CAR["Cartographie"]
  CAR --> EVA["Évaluation<br/>dix axes"] --> RAP["Rapport et<br/>feuille de route"]
  RAP --> PLA["Plans d'action<br/>pour java et angular"]
  RAP -.->|"analyse suivante"| DEL["Delta<br/>résolus, nouveaux, persistants ;<br/>recommandations retenues ou écartées"]
```

## 1. Prérequis

- Une IA qui lit les sources : Gemini CLI ou équivalent.
- Les dépôts du back et du front, en lecture.
- Pour l'installation automatique : un clone d'Agent2Prompt et Node 20 ou plus récent. À défaut, la transmission seule : [`transmissions/analyse-projet-1.1.0.md`](../../transmissions/analyse-projet-1.1.0.md).

## 2. Installer

La consigne interdit d'écrire dans le projet analysé : le skill s'installe donc **au niveau utilisateur**, hors du dépôt.

```bash
node <Agent2Prompt>/tools/installer.mjs analyse-projet --utilisateur   # ~/.gemini/skills/analyse-projet/
```

L'installateur refuse l'installation dans le workspace. Puis, dans Gemini CLI : `/skills reload`, et « Active le skill analyse-projet. L'étape 0 de sa consigne est faite. Lis `CONSIGNE.md` dans son dossier et suis-la à partir de l'étape 1. »

**Dans une autre IA**, coller la transmission ; l'IA garde le skill en mémoire de travail ou l'écrit hors du projet analysé.

## 3. Le cadrage

L'analyste pose ses questions en une seule fois, puis reformule les réponses dans une fiche que vous confirmez avant toute lecture du projet.

| Question | Valeurs | Défaut si vous ne tranchez pas |
|---|---|---|
| Livrable | `cartographie`, `rapport`, `plans` | aucun : à vous de choisir |
| Périmètre | projet entier, back seul, front seul, une fonctionnalité de bout en bout | projet entier |
| Axes (rapport, plans) | tous, ou une sélection parmi les dix | tous |
| Profondeur | `survol` (échantillonnage déclaré) ou `complète` | `complète` pour une fonctionnalité, `survol` sinon |
| Destinataires | développeurs, responsable technique, direction | développeurs |
| Contraintes | échéance, budget, gel de version, RGAA | aucune |
| Analyse précédente (rapport, plans) | son annexe `analyse.json`, et votre décision sur chacune de ses recommandations : retenue, écartée ou reportée, avec votre raison pour les deux dernières | aucune : première analyse |

Si un build ou une installation de dépendances est nécessaire, l'analyste demande votre accord explicite et le fait dans une copie des dépôts.

Les dix axes de l'évaluation couvrent : le socle back-front, les architectures du back et du front, la qualité du code, les tests, la sécurité, la performance, l'accessibilité, les versions et la dette, l'exploitation.

## 4. Ce que vous recevez

- **Cartographie** : la carte du projet, sans jugement.
- **Rapport** : une synthèse, des constats chacun avec sa preuve (fichier, ligne, extrait ou commande), des recommandations, une feuille de route par phases, les limites de l'analyse, et l'annexe `analyse.json`, lisible par programme, aux identifiants stables d'une analyse à l'autre.
- **Plans** : un plan par chantier (`PLAN-01`, `PLAN-02`…), destiné à l'expert Java ou Angular, avec ses invariants visés, ses étapes, ses critères d'acceptation, ses risques et son retour arrière ; un changement de contrat produit des plans liés, dans un ordre de livraison compatible. Pour l'exécuter, confiez-le à l'expert concerné ([Java](../java/mode-emploi.md), [Angular](../angular/mode-emploi.md)).

### Le delta de deux analyses

Quand une analyse en suit une autre, l'annexe de la nouvelle porte vos décisions dans son bloc `suite` (schéma 2), et le delta compare les deux annexes. L'outil est dans le clone d'Agent2Prompt ; l'analyste applique les mêmes règles à la main, ou vous donne la commande :

```bash
node <Agent2Prompt>/specs/analyse-projet/outils/delta.mjs analyses/2026-10-20/analyse.json analyses/2026-12-01/analyse.json
```

Il écrit `delta.json` et `delta.md`, le rapport d'évolution, à côté de la nouvelle annexe, jamais dans le projet ; `--sortie <dossier>` les écrit ailleurs, `--json` sur la sortie standard.

- **Constats** : résolus, nouveaux, persistants, par identifiant stable ; un constat dont le skill a changé de version entre les deux analyses (l'analyste, le socle, `java`, `angular`) et qui a disparu est dit **de règle changée**, pas résolu ; un constat déplacé, même règle, autre fichier, est signalé sans être rapproché.
- **Axes** : l'état de chacun avant et après.
- **Recommandations précédentes** : votre décision et le sort de leurs constats, suivie, en cours, écartée, reportée, ou sans décision si vous ne l'avez pas donnée. L'outil ne décide jamais à votre place.

## 5. Ce qui ne se négocie pas

- **Lecture seule** : rien ne change dans le code, la configuration, l'historique Git ni aucun système externe.
- **Un constat a une preuve** ; sans preuve, c'est une hypothèse étiquetée, ou une question.
- **Ce qui n'a pas été lu est déclaré** dans les limites, jamais comblé par une supposition.
- Les versions et états de support sont vérifiés au moment de l'analyse, et sourcés.
- Aucun secret recopié dans le rapport ni dans l'annexe.
- L'analyste n'exécute aucun plan.

## 6. Mettre à jour, retirer

- **Mettre à jour** : `git pull` dans Agent2Prompt, puis `node <Agent2Prompt>/tools/installer.mjs analyse-projet --utilisateur`. Depuis une installation de second ordre, d'avant le 24 novembre 2026 : [mode d'emploi de la mise à jour](../installation/mode-emploi.md).
- **Retirer** : `node <Agent2Prompt>/tools/installer.mjs --retirer analyse-projet --utilisateur`.

## 7. Dépannage

| Symptôme | Cause probable | Remède |
|---|---|---|
| L'installateur refuse | installation demandée dans le workspace | ajouter `--utilisateur` |
| Le rapport annonce beaucoup de limites | profondeur `survol`, ou sources inaccessibles | passer en `complète` sur un périmètre réduit, ou donner l'accès manquant |
| Des constats restent « hypothèse » | preuve impossible sans exécuter | autoriser un build dans une copie, ou accepter l'hypothèse |
| Deux analyses ne se comparent pas | périmètre ou axes différents | reprendre la même fiche de cadrage ; les identifiants de l'annexe sont stables à cadrage égal |
| Le delta refuse « deux analyses de projets différents » | aucun dépôt de même nom dans les deux annexes | comparer deux analyses du même projet |
| Toutes les recommandations sont « sans décision » | l'annexe courante n'a pas de bloc `suite` | donner vos décisions au cadrage de l'analyse suivante |
