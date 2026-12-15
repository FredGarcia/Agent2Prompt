# Mode d'emploi : construire et utiliser Agent2Test

[`agent2test`](../../specs/agent2test/SKILL.md) 1.7.2 est la **spécification d'un système à construire**, pas un skill qu'on installe. Une IA la reçoit dans un projet séparé de l'application et l'implémente par lots, sous votre validation.

Agent2Test choisit, prépare et joue avec Playwright les tests essentiels d'une demande sur l'application Angular **que vous avez lancée**, et rend **un verdict prouvé par critère d'acceptation**. Son plan vient d'[`agent-tdd-jira`](../agent-tdd-jira/mode-emploi.md) : US, critères numérotés, scénarios Gherkin. Il travaille en binôme avec [Agent2Dev](../agent2dev/mode-emploi.md) ou avec l'agent TDD.

```mermaid
flowchart LR
  P["Plan de la demande<br/>agent-tdd-jira"] --> CP1["CP-1<br/>sélection"]
  CP1 --> CP2["CP-2<br/>mise en place"]
  CP2 --> J["Exécution Playwright<br/>sur l'application lancée"]
  J --> CP3["CP-3<br/>verdicts par critère"]
  CP3 --> JT["Journal de tests<br/>remis au binôme"]
  O["Observation<br/>et apprentissage"] -.->|"propositions"| CP4["CP-4<br/>gouvernance"]
```

## 1. Prérequis

- Une IA locale qui écrit et exécute du code : Gemini CLI ou équivalent.
- Node 22.13 ou plus récent (26.13.0 recommandé), Playwright 1.63 ou plus récent ; les données tiennent dans un fichier SQLite, par `node:sqlite` : aucun serveur de base de données.
- L'application Angular lancée par vous sur votre poste, et un navigateur du côté de la session SSO.
- Docker Compose seulement pour un moteur local souverain (Ollama).
- La transmission : [`transmissions/agent2test-1.7.2.md`](../../transmissions/agent2test-1.7.2.md).

L'installateur d'Agent2Prompt refuse cette spécification : elle se matérialise dans `spec/` de son propre projet.

## 2. Construire

1. Créer un projet vide `agent2test/`, **hors du dépôt de l'application**, ouvrir l'IA à sa racine et coller la transmission.
2. **Étape 0** : l'IA écrit `spec/` et vérifie chaque fichier.
3. **Étape 1** : lecture, sans code.
4. **Étape 2** : plan soumis à votre validation (arborescence, choix techniques ouverts, questions). Rien ne s'écrit avant.
5. **Étape 3** : implémentation en huit lots, chacun testé en simulation et sans réseau, chacun clos par votre validation :

| Lot | Contenu |
|---|---|
| 1 | noyau et bus |
| 2 | données (agent médiateur du fichier SQLite), journal, référentiel, révision de la constitution |
| 3 | plan, mémoire, cartographie de l'application |
| 4 | exécution : navigateur, préparateur, kit test, verdict, orchestrateur |
| 5 | sélection des tests essentiels |
| 6 | observateur, apprenant, réflexif : premier et second ordre |
| 7 | interfaces : serveur MCP, tableau de bord, échange par dossiers |
| 8 | exploitation et guide de démarrage |

6. **Étape 4** : recette contre les critères d'acceptation globaux de la spécification, et compte rendu : invariants couverts, scénarios passés, écarts, questions ouvertes.

## 3. Utiliser : une campagne, six points de contrôle

Entre deux points, les agents avancent seuls ; à chaque point, un humain décide.

| Point | Moment | Qui décide |
|---|---|---|
| **CP-0** Session | connexion silencieuse en échec, ou session expirée | l'opérateur, qui se connecte dans la fenêtre ouverte |
| **CP-1** Sélection | tests essentiels retenus pour la demande | le testeur : valider, corriger avec commentaire, rejeter |
| **CP-2** Mise en place | profil d'environnement, kit test, références de pictogrammes, parcours nouveaux ou modifiés | le testeur ou le développeur |
| **CP-3** Verdicts | échecs, indéterminés, scénarios bloqués, avec le témoignage de chaque vérification | le testeur : confirmer, contester (le désaccord est consigné), demander une réparation |
| **CP-4** Gouvernance | leçon, recalibrage, quarantaine proposés par le système | le référent qualité, depuis le tableau de bord seulement ; effet à la campagne suivante |
| **CP-5** Préalable | scénario qui exige un batch Java | le développeur, qui lance le batch lui-même, ou déclare le scénario non joué |
| **Refus** | une demande, une écriture ou une leçon refusée, avec sa règle | le testeur ou le référent qualité : « faux refus », avec un motif, si la règle ne visait pas ce cas, et rien ne s'exécute ; « déroger » seulement pour une règle propre à Agent2Test déclarée dérogeable, jamais pour une règle du socle de l'acceptable |

Le niveau d'autonomie de chaque point se fixe dans `configuration/humaine.json`, que le système lit et n'écrit jamais.

**Ce que le navigateur constate.** Il joue une personne devant l'écran : il va sur la page, attend la fin du chargement, regarde, puis rend compte de ce qu'il a vu et de ce qu'il n'a pas vu. Il perçoit par trois canaux : la **vue** (où les éléments s'affichent, et le dessin d'un pictogramme), le **lecteur d'écran** (rôles et noms accessibles) et le **clavier** (ce qu'atteint la touche Tab). Chaque vérification déclare ses canaux et sa règle de comparaison ; « seulement » se compare au texte exact.

- **En CP-2**, ratifiez les références de pictogrammes : le système propose la capture d'un élément que vous désignez, par exemple l'icône « œil » de la colonne Checklist. Sans référence ratifiée, un parcours qui demande ce pictogramme est refusé.
- **En CP-3**, lisez le témoignage sous chaque critère : « Vu », « Non vu », remarques. Exemple : « au bord gauche : « Statut » ; « Checklist » en position 5 sur 5 », avec la remarque que le lecteur d'écran lit pourtant « Checklist » en premier.
- Une absence n'est jamais constatée sur une zone que le navigateur n'a pas vue, et « chaque cellule » sur un tableau vide reste « non vérifié ».

**Le binôme** : la remise d'Agent2Dev ou de l'agent TDD arrive en fichier, ou par un échange par dossiers facultatif. Elle n'ouvre aucune campagne : vous redémarrez l'application sur le commit remis, puis ouvrez la campagne. Le journal de tests repart par le même chemin.

**Le kit test** : un scénario qui exige des données en base n'est plus écarté d'office. Ses données, avec leur nettoyage, forment le kit test de la campagne, confronté au noyau du socle de l'acceptable et présenté en CP-2 avec son manifeste ; le valider l'accepte à son empreinte. La fabrication de kits de votre hôte l'applique sur l'environnement de test ; vous déclarez son application depuis le tableau de bord, puis son nettoyage après la campagne. Les parcours de ces scénarios se préparent ensuite. Agent2Test n'écrit jamais en base, n'applique aucun kit, et refuse la déclaration d'un patch retouché depuis CP-2.

**Les refus vers l'observatoire** : la rubrique `acceptable` du journal de tests date chaque refus et chaque réponse. L'outil d'export du binôme, que porte l'observatoire d'Agent2Prompt, les traduit en enveloppes minimisées dans le projet de l'application testée, sous le sel de son instance, et non dans le projet Agent2Test ([mode d'emploi de l'observatoire](../observatoire/mode-emploi.md)).

## 4. Ce qui ne se négocie pas

- L'application testée n'est jamais modifiée, ni démarrée, ni arrêtée, ni déployée par Agent2Test ; aucun batch lancé, aucun kit appliqué.
- Depuis 1.7.2, une remise `agent2test.remise/2` nomme le dépôt de tickets, où se lit le plan, et chaque dépôt de l'application à son commit ; elle ne s'ouvre que si tous sont, parmi les racines admises, à leur commit, sans fichier suivi modifié. La `/1` reste lue. Pour une campagne à la main, `racineTickets` du profil nomme le dépôt de tickets.
- Agent2Test ne rédige ni ne corrige aucune US, aucun critère, aucun scénario.
- Aucun identifiant SSO détenu, saisi ou journalisé.
- Le moteur ne produit que des données validées ; aucun code qu'il produit n'est exécuté ni injecté dans une page.
- Aucun verdict sans preuve, aucun verdict réécrit ; journal et grand livre en ajout seul.
- Tout tourne en local ; les interfaces n'écoutent que sur `127.0.0.1`.
- La constitution reprend le noyau du socle de l'acceptable, à la version épinglée : chaque refus cite sa règle, et aucune règle du noyau ne se déroge.
- La constitution ne change que par sa publication, `npm run constitution:publier`, que lance le référent qualité : un renforcement se publie seul ; un relâchement exige l'examen de sa version par un observateur sur un autre modèle et ses preuves ; aucune entrée du noyau ne se relâche.

## 5. Faire évoluer

Une nouvelle version arrive par une nouvelle transmission : remplacez `spec/` à l'identique, puis demandez à l'IA un plan pour l'écart, d'après le journal de révision de `spec/SKILL.md`. Les écarts qu'elle relève sur la spécification deviennent la matière de la version suivante, à ratifier dans Agent2Prompt (`EVOLUTION.md`, § 5). Depuis une version de second ordre, d'avant le 24 novembre 2026 : [mode d'emploi de la mise à jour](../installation/mode-emploi.md), section 11.

Pour changer la constitution de votre instance, montez sa version, puis publiez-la : `npm run constitution:publier` la compare à la dernière publiée et la classe. Ce qui la renforce, ou ne change rien de ce qu'elle refuse, se publie seul. Pour la relâcher, retirer une entrée propre, élargir des bornes, retirer un point de contrôle, faites d'abord examiner la version par un observateur sur un autre modèle que celui qui l'a préparée : il écrit son avis dans `constitution/examens/<version>.md`, au format `observatoire.examen/1`, et rien d'autre. Publiez ensuite avec vos preuves, `--preuves` et les numéros de deux faux refus de chaque entrée relâchée, ou `--incident` et sa description, et `--reponse` si l'avis est défavorable. À la montée en 1.7.0, republiez d'abord la constitution en vigueur, telle quelle : le grand livre la garde entière, référence des publications suivantes (module [`revision`](../../specs/agent2test/modules/revision/SKILL.md)).

## 6. Dépannage

| Symptôme | Cause probable | Remède |
|---|---|---|
| CP-0 à chaque scénario | session SSO expirée, ou navigateur du mauvais côté de WSL2 | lancer Agent2Test du côté du navigateur qui porte la session |
| Campagne bloquée en CP-5 | scénario qui exige un batch | lancer le batch vous-même, ou déclarer le scénario non joué |
| Scénario « prérequis de données : kit test non appliqué » | kit test non validé en CP-2, non appliqué, ou application non déclarée | valider le kit en CP-2, le faire appliquer par la fabrication, puis déclarer « kit appliqué » |
| Déclaration refusée `KIT_MODIFIE` | patch du kit retouché depuis sa validation | faire confronter et valider le nouveau kit en CP-2 |
| Verdict « indéterminé » | preuve insuffisante | examiner en CP-3 ; demander une réparation du parcours |
| La remise n'ouvre rien | comportement voulu | redémarrer l'application sur le commit remis, puis ouvrir la campagne |
| Parcours refusé : « référence de pictogramme » | pictogramme demandé sans référence ratifiée, ou référence modifiée depuis | désigner l'élément, faire capturer la référence et la ratifier en CP-2 |
| Constat « non constatable » | zone non vue (page d'erreur, chargement non terminé), ou tableau sans ligne | lire ce que le témoignage dit avoir vu à la place ; faire attendre la fin du chargement au parcours, ou fournir des données |
| Étape `INSTABILITE`, regards discordants | la page bouge pendant qu'il la regarde | faire attendre au parcours l'état final de l'écran |
| Publication refusée, « republier d'abord la constitution en vigueur » | première publication en 1.7.0, avec une constitution déjà changée | republier la constitution en vigueur telle quelle, puis la nouvelle version |
| Publication d'un relâchement refusée | examen absent, d'une autre version ou mal formé, réponse manquante à un avis défavorable, ou preuves insuffisantes | faire écrire l'examen de la version candidate ; citer deux faux refus de chaque entrée relâchée, ou déclarer un incident |
| Démarrage refusé « acceptable non conforme » | constitution qui ne reprend pas le noyau épinglé, ou empreinte du socle fausse | republier la constitution de la version, sans retirer d'entrée du noyau |

L'accessibilité automatisée et le profil de recette partagé sont des dimensions réservées, non appliquées en 1.3 : le navigateur rend compte de ce que perçoit une personne, il ne rend pas de verdict de conformité RGAA ou WCAG.
