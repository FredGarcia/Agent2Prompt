# Mode d'emploi : construire et utiliser Agent2Dev

[`agent2dev`](../../specs/agent2dev/SKILL.md) 1.6.0 est la **spécification d'un système à construire**, pas un skill qu'on installe. Une IA la reçoit dans le dépôt d'Agent2Dev et l'implémente par lots, sous votre validation.

Agent2Dev applique le skill [`agent-tdd-jira`](../agent-tdd-jira/mode-emploi.md) **comme méthode** : d'une demande Jira exportée en MHTML, il tire les US, les critères d'acceptation, les scénarios Gherkin et les variantes, puis réalise chaque scénario en cycle TDD, jusqu'à la traçabilité, en binôme avec [Agent2Test](../agent2test/mode-emploi.md). Le moteur rédige ; des agents déterministes écrivent et exécutent ; vous validez à chaque point.

```mermaid
flowchart LR
  V0["V0<br/>profil du projet"] --> V1["V1<br/>extraction"] --> V2["V2<br/>US, critères,<br/>scénarios"]
  V2 --> V3["V3<br/>variantes"] --> V4["V4<br/>un scénario,<br/>patch remis"]
  V4 -->|"suivant"| V4
  V4 --> B["Binôme<br/>Agent2Test"] --> V5["V5<br/>rapport"]
  O["Observation<br/>et apprentissage"] -.-> CP4["CP-4<br/>gouvernance"]
```

## 1. Prérequis

- Une IA locale qui écrit et exécute du code : Gemini CLI ou équivalent.
- Node 22.13 ou plus récent (26.13.0 recommandé), git 2.30 ou plus récent ; les données tiennent dans un fichier SQLite, par `node:sqlite`.
- Le projet à faire évoluer (back Java, front Angular), avec ses outils de build et de test.
- La transmission : [`transmissions/agent2dev-1.6.0.md`](../../transmissions/agent2dev-1.6.0.md), et celle de la méthode : [`transmissions/agent-tdd-jira-1.4.0.md`](../../transmissions/agent-tdd-jira-1.4.0.md).

L'installateur d'Agent2Prompt refuse cette spécification : elle se matérialise dans `spec/` de son propre projet.

## 2. Construire

1. Ouvrir l'IA à la racine du dépôt d'Agent2Dev et coller la transmission.
2. **Étape 0** : l'IA crée `agent2dev/spec/` et vérifie chaque fichier. Elle vous demande ensuite **la transmission d'agent-tdd-jira 1.4.0**, qu'elle place telle quelle dans `test/fixtures/methode/` : c'est la méthode qu'Agent2Dev charge, vérifiée par ses empreintes, et jamais recopiée dans son code.
3. **Étape 1** : lecture, sans code.
4. **Étape 2** : plan soumis à votre validation. Rien ne s'écrit avant.
5. **Étape 3** : implémentation en neuf lots, chacun testé en simulation et sans réseau, chacun clos par votre validation :

| Lot | Contenu |
|---|---|
| 1 | noyau et bus |
| 2 | données (agent médiateur du fichier SQLite), journal, référentiel, révision de la constitution, méthode |
| 3 | substrat : profil du projet, dépôt, exécutant, kit dev |
| 4 | cadrage et orchestration |
| 5 | conception et réalisation |
| 6 | binôme, échange par dossiers, traçabilité |
| 7 | observateur, apprenant, réflexif : premier et second ordre |
| 8 | interfaces : serveur MCP, tableau de bord |
| 9 | exploitation et guide de démarrage |

6. **Étape 4** : recette contre les critères d'acceptation globaux, et compte rendu.

## 3. Utiliser : une demande, sept points

| Point | Vous décidez |
|---|---|
| **V0** Profil | les commandes de build et de test du projet, au premier usage et après une modification du fichier de construction |
| **V1** Extraction | la demande extraite du MHTML est complète et fidèle |
| **V2** US, critères, scénarios | valider, répondre aux questions, corriger, ou rejeter la demande |
| **V3** Variantes | une variante back et une variante front par scénario |
| **V4** Scénario | accepter : un **patch** vous est remis, ou un commit si l'écriture est autorisée ; ou ajuster |
| **V5** Rapport | accepter, corriger, ou recalculer après un patch appliqué |
| **CP-4** Gouvernance | ratifier, amender ou refuser une leçon proposée par le système, depuis le tableau de bord ; effet à la demande suivante |
| **Refus** | Agent2Dev refuse une action en citant sa règle ; vous répondez « faux refus » si la règle ne visait pas cette action, avec votre motif : l'action reste refusée. « Déroger » n'est proposé que pour une règle propre à Agent2Dev déclarée dérogeable, jamais pour une règle du socle de l'acceptable |

**Par défaut, Agent2Dev n'écrit pas dans votre arbre** : il travaille dans une copie de travail et remet un patch par scénario accepté, que vous appliquez vous-même. L'écriture directe est une autorisation à donner explicitement.

**Le binôme** : entre V4 et V5, vous ouvrez la campagne d'Agent2Test, puis donnez à Agent2Dev le chemin du journal de tests, ou déclarez la demande sans binôme. En mode `dossiers`, facultatif, l'échange porte la remise et relève le journal ; le mode `manuel` est le défaut.

**Le kit dev** : le patch de chaque scénario, confronté au noyau du socle de l'acceptable, vous est présenté en V4 avec son manifeste ; « accepter » le valide à son empreinte. La fabrication de kits de votre hôte l'applique sur l'environnement dev, et sait le défaire ; vous déclarez son application, ou son retour arrière, depuis le tableau de bord. Agent2Dev n'applique aucun kit, et refuse la déclaration d'un patch retouché depuis V4.

**Les refus vers l'observatoire** : la rubrique `acceptable` du livrable date chaque refus et chaque réponse. L'outil d'export du binôme, que porte l'observatoire d'Agent2Prompt, les traduit en enveloppes minimisées dans le projet de l'application, sous le sel de son instance ([mode d'emploi de l'observatoire](../observatoire/mode-emploi.md)).

## 4. Ce qui ne se négocie pas

- La méthode est agent-tdd-jira 1.4.0, lue depuis sa transmission vérifiée : rien n'en est réécrit.
- Depuis 1.6.0, Agent2Dev travaille avec le dépôt de tickets de l'application, que nomme `depotDeTickets` de sa configuration humaine : il n'écrit dans un dépôt de l'application que le livrable, ses fichiers de travail vont dans `docs/demandes/<CLÉ>/travail/` du dépôt de tickets, versionnés, et sa remise à Agent2Test est la `agent2test.remise/2`, multi-dépôts (module `depot-tickets`).
- Seul l'agent `depot` écrit dans un arbre du projet ; il ne pousse jamais, et dans votre arbre ne fusionne pas, ne rebase pas, ne change pas de branche.
- Seules s'exécutent les commandes du profil ratifié et les scripts du skill, sans shell ; l'application n'est ni démarrée, ni arrêtée, ni déployée ; aucun batch.
- Aucun code de production avant un test étiqueté qui échoue pour la bonne raison.
- Aucun point de validation sauté ou décidé par le système ; journal et grand livre en ajout seul.
- La constitution reprend le noyau du socle de l'acceptable, à la version épinglée : chaque refus cite sa règle, et aucune règle du noyau ne se déroge.
- La constitution ne change que par sa publication, `npm run constitution:publier`, que vous lancez : un renforcement se publie seul ; un relâchement exige l'examen de sa version par un observateur sur un autre modèle et ses preuves ; aucune entrée du noyau ne se relâche.
- Tout tourne en local ; les interfaces n'écoutent que sur `127.0.0.1`.

## 5. Faire évoluer

Une nouvelle version arrive par une nouvelle transmission : remplacez `spec/` à l'identique, et la transmission de la méthode si son épinglage change. Demandez ensuite à l'IA un plan pour l'écart, d'après le journal de révision de `spec/SKILL.md`. Les écarts relevés sur la spécification se ratifient dans Agent2Prompt (`EVOLUTION.md`, § 5). Depuis une version de second ordre, d'avant le 24 novembre 2026 : [mode d'emploi de la mise à jour](../installation/mode-emploi.md), section 11.

Pour changer la constitution de votre instance, montez sa version, puis publiez-la : `npm run constitution:publier` la compare à la dernière publiée et la classe. Ce qui la renforce, ou ne change rien de ce qu'elle refuse, se publie seul. Pour la relâcher, retirer une entrée propre, élargir des bornes, faites d'abord examiner la version par un observateur sur un autre modèle que celui qui l'a préparée : il écrit son avis dans `constitution/examens/<version>.md`, au format `observatoire.examen/1`, et rien d'autre. Publiez ensuite avec vos preuves, `--preuves` et les numéros de deux faux refus de chaque entrée relâchée, ou `--incident` et sa description, et `--reponse` si l'avis est défavorable. À la montée en 1.5.0, republiez d'abord la constitution en vigueur, telle quelle : le grand livre la garde entière, référence des publications suivantes (module [`revision`](../../specs/agent2dev/modules/revision/SKILL.md)).

## 6. Dépannage

| Symptôme | Cause probable | Remède |
|---|---|---|
| Aucune commande ne s'exécute | profil V0 non ratifié, ou fichier de construction modifié | ratifier le profil en V0 |
| Méthode refusée au chargement | transmission d'agent-tdd-jira absente ou altérée | replacer la transmission 1.4.0 telle quelle dans `test/fixtures/methode/` |
| Rien n'apparaît dans votre arbre | écriture non autorisée, comportement par défaut | appliquer le patch remis en V4, ou autoriser l'écriture |
| V5 attend | journal de tests d'Agent2Test non fourni | donner son chemin, ou déclarer la demande sans binôme |
| Publication refusée, « republier d'abord la constitution en vigueur » | première publication en 1.5.0, avec une constitution déjà changée | republier la constitution en vigueur telle quelle, puis la nouvelle version |
| Démarrage refusé, « méthode non prise en charge », après la montée en 1.5.1 | constitution ou configuration encore épinglée sur agent-tdd-jira 1.3.11 | monter la version de la constitution, y épingler la méthode 1.3.12, la republier, et placer la transmission 1.3.12 dans `test/fixtures/methode/` |
| Démarrage refusé, « dépôt de tickets » | `depotDeTickets` absent de la configuration humaine, ou dépôt de tickets non conforme : dépôt distant, `docs/c7e/depots.json` absent, dépôt de l'application qui suit `docs/demandes/` | créer ou reprendre le dépôt de tickets avec l'orchestrateur C7E (`depot-tickets.mjs creer`, `reprendre`), puis le nommer dans la configuration humaine |
| Publication d'un relâchement refusée | examen absent, d'une autre version ou mal formé, réponse manquante à un avis défavorable, ou preuves insuffisantes | faire écrire l'examen de la version candidate ; citer deux faux refus de chaque entrée relâchée, ou déclarer un incident |
| Démarrage refusé « acceptable non conforme » | constitution qui ne reprend pas le noyau épinglé, ou empreinte du socle fausse | republier la constitution de la version, sans retirer d'entrée du noyau |

La mémoire longue et l'autonomie accrue sont des dimensions réservées, non appliquées en 1.1.
