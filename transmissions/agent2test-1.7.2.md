# Agent2Test : spécification 1.7.2, transmission texte

Ce texte contient à la fois la consigne de travail et la spécification complète. Il n'y a aucune pièce jointe. La spécification est découpée en fichiers, chacun délimité ainsi :

    <<<FICHIER chemin/relatif>>>
    ...contenu exact du fichier...
    <<<FIN chemin/relatif>>>

---

Tu vas construire Agent2Test, le système de tests décrit par cette spécification, dans un projet séparé de l'application qu'il teste. La spécification fait foi. Si tu relèves un écart ou une ambiguïté, signale-le au développeur. Ne corrige pas la spécification toi-même.

## Étape 0 : matérialiser la spécification

1. Crée un projet vide `agent2test/`, hors du dépôt de l'application (ou à l'emplacement que le développeur indique). À sa racine, crée le dossier `spec/`.
2. Pour chaque bloc `<<<FICHIER chemin>>>` … `<<<FIN chemin>>>`, crée le fichier `spec/chemin` avec le contenu exact compris entre les deux lignes délimitrices. Ces deux lignes ne font pas partie du fichier. Ne reformule rien, ne traduis rien, ne complète rien.
3. Si tu disposes d'un shell, vérifie chaque fichier avec `sha256sum -c` contre la table d'intégrité en fin de texte, depuis `spec/`. Signale tout écart avant de continuer.
4. Le dossier `archives/` n'est pas transmis. Ne le recrée pas.

Les chemins internes à la spécification (`modules/...`, `SKILL.md`) sont relatifs à `spec/`. Les fichiers de code (`src/...`, `test/...`, `fiches/...`, `configuration/...`) se placent à la racine du projet, à côté de `spec/`.

## Étape 1 : lecture, sans écrire de code

1. Lis `spec/SKILL.md` en entier, puis `spec/manifest.json`.
2. Lis les modules actifs dans l'ordre de `SKILL.md`, section 1.
3. Lis `spec/socle-acceptable/SKILL.md`, le socle de l'acceptable inclus : la constitution en reprend le noyau (module `acceptable`).
4. Ne lis `spec/modules/accessibilite/SKILL.md` et `spec/modules/profil-recette/SKILL.md` que pour comprendre les points d'extension E2 à E4. Ne les implémente pas : leur statut est `reserved`.

## Étape 2 : plan, sans code

Soumets au développeur :

- l'arborescence des fichiers à créer, en reprenant la section « Fichiers à produire » de chaque module ;
- les choix techniques que la spécification ne couvre pas ;
- tes questions.

Attends la validation du développeur avant d'écrire la moindre ligne de code.

## Étape 3 : implémentation par lots

Après validation, implémente dans cet ordre. Chaque lot passe ses tests, en simulation et sans réseau, avant le suivant, et se termine par un point de validation du développeur. Un lot qui a besoin d'un module d'un lot suivant s'appuie sur sa simulation, déclarée par le même contrat de bus.

1. Noyau et acceptable partagé : `noyau`, `acceptable` (D1, D26) ; le contrôle des leçons s'achève avec l'`apprenant`, au lot 6, et les réponses aux refus avec les interfaces, au lot 7.
2. Données, journal, référentiel et révision : `donnees`, `journal`, `referentiel`, `revision` (D23, D10, D15, D28) ; les faux refus que citent les preuves d'un relâchement viennent de journaux d'essai, jusqu'aux réponses du lot 7.
3. Plan, mémoire et cartographie : `plan`, `memoire`, `scanner` (D3, D12, D5).
4. Exécution et kit test : `navigateur`, `preparateur`, `kit`, `verdict`, `orchestrateur` (D4, D7, D27, D8, D9) ; les déclarations des kits s'achèvent avec les interfaces, au lot 7.
5. Sélection : `stratege` (D6).
6. Premier et second ordre : `observateur`, `apprenant`, `reflexif` (D11, D13, D14).
7. Interfaces et échange : `mcp`, `tableau-de-bord`, `echange` (D16, D17, D24).
8. Exploitation : `exploitation` (D18) et le guide de démarrage.

## Étape 4 : recette

Vérifie les critères d'acceptation globaux de `SKILL.md`, section 9, puis rends compte au développeur : invariants couverts, scénarios passés, écarts, questions ouvertes.

## Règles qui ne se négocient pas

- L'application testée n'est jamais modifiée : ses sources sont lues, jamais écrites. Agent2Test ne la démarre, ne l'arrête ni ne la déploie, et ne lance aucun batch.
- Agent2Test n'écrit jamais en base et n'applique aucun kit : la fabrication de l'hôte applique le kit test validé en CP-2, et seuls le testeur et le développeur déclarent son application ou son nettoyage.
- Agent2Test ne rédige ni ne corrige aucune US, aucun critère, aucun scénario.
- Aucun identifiant SSO n'est détenu, saisi ni journalisé.
- Le moteur ne produit que des données validées ; aucun code produit par le moteur n'est exécuté ni injecté dans une page.
- Aucun point de contrôle n'est sauté, supprimé ou validé par le système.
- Aucun verdict sans preuve ; aucun verdict réécrit.
- Le journal et le grand livre sont en ajout seul.
- La constitution ne change que par sa publication, commande humaine : un relâchement ne se publie qu'avec l'examen d'un observateur sur un autre modèle et ses preuves, et aucune entrée du noyau ne se relâche.
- Les données d'Agent2Test tiennent dans un fichier SQLite unique, par `node:sqlite`, que seul l'agent médiateur `donnees` ouvre : aucun serveur de base de données. Les dimensions D2, D21 et D22 sont remplacées : n'implémente pas leurs invariants.
- Tout s'exécute en local ; les interfaces n'écoutent que sur `127.0.0.1`.
- L'échange par dossiers est facultatif : rien ne doit en dépendre. Il ne fait que lire une remise et déposer un journal de tests, sans aucune connexion ; il ne décide rien et n'ouvre aucune campagne.
- Chaque refus cite sa règle. Aucune règle du noyau du socle de l'acceptable ne se déroge, et un faux refus n'exécute rien.
- N'implémente aucun module au statut `reserved`.

Commence par l'étape 0, puis l'étape 1, puis l'étape 2.

---

# Spécification

<<<FICHIER manifest.json>>>
{
  "name": "agent2test",
  "version": "1.7.2",
  "specSchema": 1,
  "language": "fr",
  "description": "Agent2Test : système multi-agents qui choisit, prépare, exécute et journalise les tests essentiels d'une application Angular pour une demande, en pilotant Playwright comme une bibliothèque depuis Node, dans un projet séparé de l'application ; plan importé d'agent-tdd-jira, verdict par critère d'acceptation, navigateur qui regarde comme une personne et rend compte de ce qu'il voit et ne voit pas, points de contrôle humains, cybernétique de premier et de second ordre, constitution qui ne se relâche qu'examinée et prouvée, un fichier SQLite unique ouvert par un agent médiateur, remise d'Agent2Dev en fichier ou par un échange par dossiers facultatif, sur une racine ou, depuis 1.7.2, multi-dépôts avec un dépôt de tickets, exécution locale.",
  "entry": "SKILL.md",
  "runtime": {
    "node": ">=22.13, 26.13.0 recommandé",
    "playwright": ">=1.63",
    "sqlite": "node:sqlite, module intégré à Node, FTS5"
  },
  "targets": {
    "application": "front Angular 20, API Spring Boot 3.5 sur Tomcat en local, PostgreSQL de l'application en Docker, Liquibase au démarrage",
    "plan": "us.md et fichier Gherkin d'agent-tdd-jira, ou convention de l'annexe A",
    "moteur": "Gemini Code Assist par MCP, modèle local compatible OpenAI, ou simulation",
    "profil": "local",
    "stockage": "un fichier SQLite unique, agent2test.sqlite, ouvert par le seul agent médiateur donnees, par node:sqlite ; aucun serveur de base de données",
    "echange": "manuel par défaut ; par dossiers, facultatif, sans aucune connexion"
  },
  "shared": [
    { "path": "socle-acceptable/SKILL.md", "from": "specs/socle-acceptable/SKILL.md", "version": "1.2.0" }
  ],
  "references": [
    { "name": "agent-tdd-jira", "version": "1.4.0" },
    { "name": "socle-acceptable", "version": "1.2.0" }
  ],
  "modules": [
    { "id": "noyau", "path": "modules/noyau/SKILL.md", "dimensions": ["D1"], "status": "active" },
    { "id": "donnees", "path": "modules/donnees/SKILL.md", "dimensions": ["D23"], "status": "active" },
    { "id": "plan", "path": "modules/plan/SKILL.md", "dimensions": ["D3"], "status": "active" },
    { "id": "navigateur", "path": "modules/navigateur/SKILL.md", "dimensions": ["D4", "D25"], "status": "active" },
    { "id": "scanner", "path": "modules/scanner/SKILL.md", "dimensions": ["D5"], "status": "active" },
    { "id": "stratege", "path": "modules/stratege/SKILL.md", "dimensions": ["D6"], "status": "active" },
    { "id": "preparateur", "path": "modules/preparateur/SKILL.md", "dimensions": ["D7"], "status": "active" },
    { "id": "verdict", "path": "modules/verdict/SKILL.md", "dimensions": ["D8"], "status": "active" },
    { "id": "orchestrateur", "path": "modules/orchestrateur/SKILL.md", "dimensions": ["D9"], "status": "active" },
    { "id": "journal", "path": "modules/journal/SKILL.md", "dimensions": ["D10"], "status": "active" },
    { "id": "observateur", "path": "modules/observateur/SKILL.md", "dimensions": ["D11"], "status": "active" },
    { "id": "memoire", "path": "modules/memoire/SKILL.md", "dimensions": ["D12"], "status": "active" },
    { "id": "apprenant", "path": "modules/apprenant/SKILL.md", "dimensions": ["D13"], "status": "active" },
    { "id": "reflexif", "path": "modules/reflexif/SKILL.md", "dimensions": ["D14"], "status": "active" },
    { "id": "referentiel", "path": "modules/referentiel/SKILL.md", "dimensions": ["D15"], "status": "active" },
    { "id": "mcp", "path": "modules/mcp/SKILL.md", "dimensions": ["D16"], "status": "active" },
    { "id": "tableau-de-bord", "path": "modules/tableau-de-bord/SKILL.md", "dimensions": ["D17"], "status": "active" },
    { "id": "exploitation", "path": "modules/exploitation/SKILL.md", "dimensions": ["D18"], "status": "active" },
    { "id": "echange", "path": "modules/echange/SKILL.md", "dimensions": ["D24"], "status": "active" },
    { "id": "accessibilite", "path": "modules/accessibilite/SKILL.md", "dimensions": ["D19"], "status": "reserved" },
    { "id": "profil-recette", "path": "modules/profil-recette/SKILL.md", "dimensions": ["D20"], "status": "reserved" },
    { "id": "acceptable", "path": "modules/acceptable/SKILL.md", "dimensions": ["D26"], "status": "active" },
    { "id": "kit", "path": "modules/kit/SKILL.md", "dimensions": ["D27"], "status": "active" },
    { "id": "revision", "path": "modules/revision/SKILL.md", "dimensions": ["D28"], "status": "active" }
  ],
  "extensionPoints": ["E1", "E2", "E3", "E4", "E5", "E6"],
  "previousVersions": [
    { "version": "1.0.0", "file": "archives/SKILL-v1.0.0.md" },
    { "version": "1.1.0", "file": "archives/SKILL-v1.1.0.md" },
    { "version": "1.2.0", "file": "archives/SKILL-v1.2.0.md" },
    { "version": "1.3.0", "file": "archives/SKILL-v1.3.0.md" },
    { "version": "1.3.1", "file": "archives/SKILL-v1.3.1.md" },
    { "version": "1.4.0", "file": "archives/SKILL-v1.4.0.md" },
    { "version": "1.5.0", "file": "archives/SKILL-v1.5.0.md" },
    { "version": "1.5.1", "file": "archives/SKILL-v1.5.1.md" },
    { "version": "1.6.0", "file": "archives/SKILL-v1.6.0.md" },
    { "version": "1.6.1", "file": "archives/SKILL-v1.6.1.md" },
    { "version": "1.6.2", "file": "archives/SKILL-v1.6.2.md" },
    { "version": "1.7.0", "file": "archives/SKILL-v1.7.0.md" },
    { "version": "1.7.1", "file": "archives/SKILL-v1.7.1.md" }
  ]
}
<<<FIN manifest.json>>>

<<<FICHIER SKILL.md>>>
---
name: agent2test
description: Construire Agent2Test, système multi-agents qui choisit, prépare, exécute et journalise les tests essentiels d'une application Angular pour une demande donnée. Playwright y est piloté comme une bibliothèque depuis Node, dans un projet séparé de l'application ; le plan vient d'agent-tdd-jira (US, critères d'acceptation numérotés, scénarios Gherkin), chaque critère reçoit un verdict prouvé, l'humain ratifie aux points de contrôle, et le système observe et fait évoluer ses propres règles sous gouvernance. Le navigateur joue une personne : il regarde la page par la vue, le lecteur d'écran et le clavier, et rend compte de ce qu'il voit et de ce qu'il ne voit pas. Exécution locale, données dans un fichier SQLite unique, ouvert par un agent médiateur ; la remise d'Agent2Dev arrive en fichier, ou par un échange par dossiers facultatif.
version: 1.7.2
---

# Agent2Test, spécification 1.7.2

Ce document est le point d'entrée du package. Il donne le principe, la carte du système, les points de contrôle, le registre des dimensions, les règles communes et les invariants. Les détails techniques sont dans `modules/`. Le fichier `manifest.json` déclare quels modules sont actifs.

La spécification reprend le dossier de conception d'Agent2Test (cadrage, architecture globale et cahier des charges du 25 septembre 2026), adapté aux décisions du 21 octobre 2026 : exécution locale, plan produit par agent-tdd-jira, connexion SSO silencieuse, batchs lancés par le développeur. La section 11 en donne la filiation. Depuis la version 1.2.0, les données tiennent dans un fichier SQLite unique, dont l'agent médiateur `donnees` tient la seule connexion, et la remise d'Agent2Dev arrive en fichier, ou par un échange par dossiers facultatif (section 12). Depuis la version 1.3.0, le navigateur constate comme une personne : il ne lit de la page que ce qu'elle perçoit, ne conclut à une absence que dans une portée qu'il a vue, et rend un témoignage pour chaque vérification (dimension D25). Depuis la version 1.5.0, la dimension D26 applique l'acceptable partagé : la constitution épingle le noyau du socle de l'acceptable, inclus dans la spécification, chaque refus cite sa règle, une leçon interdite est refusée par contrôle, et l'humain répond à un refus par une dérogation, quand l'entrée l'admet, ou par un faux refus. Depuis la version 1.6.0, la dimension D27 remet le kit test : les prérequis de données des scénarios retenus, avec leur nettoyage, confrontés au noyau et validés en CP-2, que la fabrication de l'hôte applique sur l'environnement de test. Depuis la version 1.7.0, la dimension D28 révise la constitution dans l'instance : chaque publication se compare à la dernière publiée et se classe, et un relâchement ne se publie qu'avec l'examen d'un observateur sur un autre modèle et ses preuves (`EVOLUTION.md`, section 10.7).

## 1. Ordre de lecture

1. Ce document, sections 2 à 12.
2. `manifest.json` : modules actifs et réservés.
3. `socle-acceptable/SKILL.md` : le socle de l'acceptable, inclus à la version épinglée, dont la constitution reprend le noyau.
4. Les modules actifs, dans cet ordre :
   1. `noyau` : cycle 7E, bus, contrats, validateur, constitution, port moteur.
   2. `donnees` : l'agent médiateur, le fichier SQLite unique, les contrats nommés et leur vérification, l'oracle en lecture seule.
   3. `journal` : journal chaîné, journal de tests.
   4. `referentiel` : fiches, règles, épinglage, grand livre.
   5. `plan` : import du plan, demande, campagne.
   6. `memoire` : recherche hybride.
   7. `navigateur` : Playwright, session, origines, preuves, constat perceptif et témoignage.
   8. `scanner` : cartographie des sources et des écrans.
   9. `stratege` : sélection des tests essentiels.
   10. `preparateur` : profil d'environnement, parcours, exécution probatoire, réparation.
   11. `verdict` : statuts, causes présumées, preuves.
   12. `orchestrateur` : campagne, file, points de contrôle.
   13. `observateur` : métriques, alertes, traces.
   14. `apprenant`, `reflexif` : leçons candidates, mesures de second ordre, recalibrage.
   15. `acceptable` : noyau du socle de l'acceptable épinglé, refus, leçons interdites, réponses de l'humain.
   16. `kit` : kit test, manifeste, validation en CP-2, application déclarée.
   17. `revision` : publication classée de la constitution, examen et preuves d'un relâchement.
   18. `mcp` : moteurs et serveur MCP.
   19. `echange` : remises d'Agent2Dev, en fichier ou par dossier d'échange.
   20. `tableau-de-bord` : IHM par rôle.
   21. `exploitation` : installation et lancement sur le poste.
5. `modules/accessibilite/SKILL.md` et `modules/profil-recette/SKILL.md` : seulement pour comprendre les points d'extension E2 à E4. Ne pas les implémenter en 1.x.

## 2. Mode de travail pour l'IA qui produit le code

1. Lisez tous les modules actifs avant d'écrire la moindre ligne de code.
2. Proposez le plan de fichiers, en reprenant la section « Fichiers à produire » de chaque module, et listez les choix que la spécification ne couvre pas. Attendez la validation du développeur.
3. Implémentez par lots, dans l'ordre de l'en-tête de transmission. Chaque lot doit passer ses tests, en simulation, avant le suivant.
4. En cas d'ambiguïté, posez une question. N'inventez ni action, ni champ, ni schéma, ni comportement absent de la spécification.
5. Les identifiants de code sont sans accents. Les commentaires, les textes de l'IHM, les messages et les journaux sont en français.
6. Chaque test cite l'invariant ou le scénario qu'il vérifie, par exemple `// D8.INV-1, VE3`. Un invariant sans test n'est pas implémenté.
7. N'implémentez aucun module au statut `reserved` dans `manifest.json`, sauf les tests d'inertie de ses points d'extension.

## 3. Objectif et principe

Pour une demande donnée, Agent2Test désigne les tests essentiels parmi les scénarios existants, les rend exécutables, les exécute sur l'application en marche sous contrôle humain, et produit un journal de tests opposable. Il ne modifie jamais l'application et n'adopte jamais seul une règle nouvelle.

**Le moteur conçoit, le noyau exécute, l'humain ratifie.**

- Le moteur (Gemini Code Assist par défaut, tout LLM par le port moteur) ne produit que des données : une sélection argumentée, des parcours, des réparations, des leçons candidates. Chaque sortie est validée contre un schéma fermé et des contrôles nommés.
- Seuls des agents déterministes agissent : `navigateur` sur l'IHM, `donnees`, l'agent médiateur, sur le fichier SQLite d'Agent2Test. Le moteur n'a accès ni au navigateur ni aux données.
- Un parcours ratifié se rejoue sans moteur. Le moteur intervient à la conception et à la réparation, jamais pendant l'exécution : un verdict qui ne se reproduit pas ne prouve rien.
- L'humain ratifie aux points de contrôle CP-0 à CP-5 (section 5). Entre deux points, les agents avancent seuls.
- Ce qu'Agent2Test refuse vient de sa constitution, qui reprend le noyau du socle de l'acceptable : chaque refus cite sa règle, aucune règle du noyau ne se déroge, et l'humain peut déclarer un refus infondé sans que l'action s'exécute (D26).
- Agent2Test n'écrit jamais en base : les prérequis de données des scénarios retenus forment le kit test, que la fabrication de l'hôte applique sur l'environnement de test après sa validation en CP-2, et que l'humain déclare appliqué (D27).
- L'échange par dossiers est facultatif : en mode `dossiers`, Agent2Test lit les remises dans la boîte de sortie d'Agent2Dev et dépose le journal de tests d'une campagne close dans la sienne, sans aucune connexion ; en mode `manuel`, le défaut, l'opérateur dépose la remise. Une remise reçue n'ouvre aucune campagne : un humain l'ouvre (module `echange`).

Chaîne de traçabilité, depuis agent-tdd-jira :

`demande Jira → US → critères d'acceptation → scénarios Gherkin → parcours → exécutions → verdicts par critère → journal de tests`

```mermaid
flowchart TB
  HUM(["Testeur · Développeur · Référent qualité"])
  GEM{{"Moteur : Gemini Code Assist,<br/>modèle local ou simulation"}}
  TDD[["agent-tdd-jira : us.md,<br/>fichier Gherkin"]]
  A2D[["Agent2Dev : remise,<br/>en fichier ou par dossier"]]
  subgraph C6["C6 Interfaces · E7"]
    TDB["tableau-de-bord<br/>HTTP + SSE"]
    MCP["mcp<br/>HTTP · stdio"]
    ECH["echange<br/>remises, dossiers"]
  end
  subgraph C3["C3 Pilotage · E3"]
    ORC["orchestrateur<br/>Cycle7E Système, Campagne, Scénario"]
  end
  subgraph C2["C2 Métier test · E1 à E4"]
    direction LR
    PLA["plan · E1"]
    SCA["scanner · E2"]
    STR["stratege · E3"]
    PRE["preparateur · E3"]
    VER["verdict · E4"]
  end
  subgraph C1["C1 Substrat"]
    NAV["navigateur<br/>Playwright, Cycle7E Étape"]
    MEM["memoire"]
    DON["donnees<br/>médiateur"]
  end
  subgraph C0["C0 Noyau immuable"]
    K["constitution · Cycle7E · Cellule7E · bus<br/>contrats · validateur · port moteur"]
  end
  subgraph C4["C4 Observabilité O1 · E4, E5"]
    JRN["journal"] --> OBS["observateur"]
  end
  subgraph C5["C5 Réflexivité O2 · E6"]
    APP["apprenant"] --> REF["referentiel<br/>grand livre"]
    RFX["reflexif"] --> REF
  end
  APPLI[["Application Angular en local<br/>API Spring Boot sur Tomcat, SSO"]]
  BDD[("agent2test.sqlite<br/>fichier unique")]
  HUM --> TDB
  GEM <--> MCP
  A2D -.->|"remise, journal de tests"| ECH
  TDD --> PLA
  TDB --> ORC
  MCP --> ORC
  ECH --> ORC
  ORC --> C2
  C2 --> C1
  C1 ~~~ C0
  NAV <--> APPLI
  DON <--> BDD
  ORC -.->|"traces du bus"| C4
  C4 -->|"mesures"| C5
```

Toutes les flèches passent par le bus ; aucun agent n'importe un autre agent. Les agents cognitifs, qui appellent le port moteur, sont `stratege` et `preparateur`, et en option `scanner` et `apprenant`.

| Responsabilité | Lieu unique |
|---|---|
| lire le code source de l'application | `scanner` |
| lire les fichiers du plan (`us.md`, fichier Gherkin, annexe A) | `plan` |
| piloter un navigateur | `navigateur` |
| accéder aux données : fichier SQLite unique, oracle en lecture seule | `donnees`, agent médiateur |
| appeler un moteur | port moteur du noyau, par les agents cognitifs |
| valider une sortie | validateur du noyau |
| dérouler un cycle | `Cycle7E` du noyau |
| écrire le journal | `journal` |
| stocker des vecteurs | `memoire`, dans son espace du fichier unique |
| versionner une règle ou une fiche | `referentiel` |
| recevoir une remise : fichier déposé, ou boîte d'Agent2Dev en mode `dossiers` | `echange` |
| ouvrir une campagne | un humain, testeur ou développeur, depuis le tableau de bord ou par MCP ; jamais l'échange |

## 4. Cycle 7E

L'énoncé de l'Axiome 7E : « Les Éléments dans l'Espace Engendrent un État d'Expression Évolutif de l'Environnement ». Agent2Test l'applique à quatre échelles, avec une seule classe de cycle, `Cycle7E`, récursive (D1.INV-1).

| Phase | Opération | Étape | Scénario | Campagne | Système |
|---|---|---|---|---|---|
| E1 Éléments | recenser | action, cible, valeur | étapes, données, critères couverts | demande, US, critères, scénarios | fiches, règles, seuils, constitution |
| E2 Espace | situer | page courante, résolution de la cible | session, URL d'entrée, données préfixées | carte, mémoire, référentiel épinglé | file des campagnes, verrous |
| E3 Engendrent | produire | acte Playwright | cycles d'étapes | sélection, parcours, cycles de scénarios | cycles de campagnes |
| E4 État | constater | observation contre assertion ; constat perceptif, fonction pure de la perception (D25) | verdict par critère | matrice critères × verdicts | métriques de fonctionnement (O1) |
| E5 Expression | exprimer | ligne de journal, preuve, témoignage : vu, non vu | compte rendu de scénario | journal de tests | tableaux de bord |
| E6 Évolutif | ajuster | attente, alternative déclarée, second regard | nouvel essai, soupçon d'instabilité | réparation, leçons candidates | réflexivité (O2) |
| E7 Environnement | coupler | résultat remonté au scénario | résultat remonté à la campagne | rapport aux équipes, mémoire | gouvernance humaine |

Règle de récursion : l'E3 d'une échelle est la suite des cycles complets de l'échelle inférieure, et l'E7 de chaque cycle inférieur alimente l'E4 de l'échelle supérieure.

Chaque agent traite chaque message comme un cycle 7E, par sa classe de base `Cellule7E` : valider l'entrée (E1), charger fiche, mémoire et règles épinglées (E2), agir (E3), valider la sortie (E4), répondre (E5), corriger dans son budget de premier ordre (E6), remettre la trace au bus (E7). Un agent déterministe laisse vides les phases sans objet.

Clause de second ordre : Agent2Test observe une application et s'observe lui-même. Le premier ordre (O1, `journal`, `observateur`) constate son fonctionnement ; le second ordre (O2, `apprenant`, `reflexif`, `referentiel`) juge ses manières de juger et d'apprendre, propose, et ne décide jamais seul. La régression s'arrête à la constitution et à la gouvernance humaine : ce que le système ne peut pas changer de lui-même rend ses observations comparables dans le temps.

## 5. Points de contrôle

| CP | Moment | Qui décide | Décisions | Ce qui attend |
|---|---|---|---|---|
| CP-0 Session | la connexion silencieuse a échoué, ou la session a expiré pendant un scénario | l'opérateur | se connecter dans la fenêtre ouverte ; le système vérifie seul la session obtenue | tout accès à l'IHM |
| CP-1 Sélection | après la sélection (E3 de la campagne) | testeur | valider · corriger, commentaire obligatoire · rejeter | la préparation |
| CP-2 Mise en place | profil d'environnement au premier passage ; parcours nouveaux ou modifiés, après exécution probatoire | testeur ou développeur | valider · corriger · rejeter | leur exécution en campagne |
| CP-3 Verdicts | après E4, pour les échecs, les indéterminés et les scénarios bloqués | testeur | confirmer · contester, le désaccord est consigné à côté du verdict · demander une réparation | la clôture |
| CP-4 Gouvernance | proposition de règle : leçon, recalibrage, quarantaine | référent qualité, depuis le tableau de bord seulement | ratifier · amender · refuser | rien : asynchrone, effet à la campagne suivante |
| CP-5 Préalable | avant de jouer un scénario qui exige un batch Java | développeur | batch lancé et terminé · scénario non joué, avec son motif | ce scénario |

Un parcours ratifié et inchangé ne repasse pas par CP-2. Le niveau d'autonomie de chaque point, présenter tout ou présenter l'écart seulement, est fixé par la configuration humaine, que le système ne peut pas modifier (D9.INV-1).

Une remise reçue, déposée par l'opérateur ou lue dans une boîte d'Agent2Dev, n'ouvre aucun point et n'en décide aucun : elle attend qu'un testeur ou le développeur ouvre la campagne, une fois l'application redémarrée sur le commit remis (module `echange`).

## 6. Registre des dimensions

| ID | Dimension | Introduite | Statut 1.7.2 | Dépend de | Module |
|---|---|---|---|---|---|
| D1 | Noyau 7E, bus et constitution | 1.0 | active | | `noyau` |
| D2 | Données isolées par agent, sur PostgreSQL | 1.0 | superseded | D1 | remplacée en 1.1.0 par D21, elle-même remplacée en 1.2.0 par D23 (`donnees`) |
| D3 | Plan canonique et demande | 1.0 | active | D1, D23 | `plan` |
| D4 | Navigateur, session et preuves | 1.0 | active | D1 | `navigateur` |
| D5 | Cartographie de l'application | 1.0 | active | D4, D23 | `scanner` |
| D6 | Sélection des tests essentiels | 1.0 | active | D3, D5, D12 | `stratege` |
| D7 | Préparation des parcours | 1.0 | active | D4, D5, D6 | `preparateur` |
| D8 | Verdicts et causes présumées | 1.0 | active | D4, D7 | `verdict` |
| D9 | Orchestration et points de contrôle | 1.0 | active | D1, D3 à D8 | `orchestrateur` |
| D10 | Journal et journal de tests | 1.0 | active | D1, D23 | `journal` |
| D11 | Observabilité de premier ordre | 1.0 | active | D10 | `observateur` |
| D12 | Mémoire et recherche hybride | 1.0 | active | D3, D5, D23 | `memoire` |
| D13 | Apprentissage | 1.0 | active | D9, D10, D15 | `apprenant` |
| D14 | Réflexivité de second ordre | 1.0 | active | D11, D13, D15 | `reflexif` |
| D15 | Référentiel, versions et grand livre | 1.0 | active | D1, D23 | `referentiel` |
| D16 | Moteurs et serveur MCP | 1.0 | active | D1, D9 | `mcp` |
| D17 | Tableau de bord par rôle | 1.0 | active | D9, D10, D11 | `tableau-de-bord` |
| D18 | Exploitation locale | 1.0 | active | D4, D23 | `exploitation` |
| D19 | Accessibilité des parcours (axe) | 1.0 | reserved | D4, D7, D8 | `accessibilite` |
| D20 | Profil recette et conteneur | 1.0 | reserved | D4, D18 | `profil-recette` |
| D21 | Données par agent, en SQLite | 1.1 | superseded | D1 | remplacée en 1.2.0 par D23 (`donnees`) |
| D22 | Relais du binôme par n8n, facultatif | 1.1 | superseded | D3, D9, D16, D17 | remplacée en 1.2.0 par D24 (`echange`) |
| D23 | Données en un fichier unique, par l'agent médiateur | 1.2 | active | D1 | `donnees` |
| D24 | Remises d'Agent2Dev, en fichier ou par dossier d'échange | 1.2 | active | D3, D9, D16, D17 | `echange` |
| D25 | Constat perceptif et témoignage | 1.3 | active | D4, D7, D8, D10 | `navigateur` |
| D26 | Acceptable partagé : noyau du socle de l'acceptable, refus, leçons interdites, dérogations et faux refus | 1.4 | active | D1, D10, D13, D15 | `acceptable` |
| D27 | Kit test : prérequis de données et nettoyage, confrontés, validés en CP-2, application déclarée | 1.6 | active | D3, D7, D17, D26 | `kit` |
| D28 | Révision de la constitution : publication qui classe, examen et preuves d'un relâchement, rubrique `revisions` | 1.7 | active | D1, D15, D26 | `revision` |

Statuts : `active` (implémentée et testée), `reserved` (points d'extension posés, fonctionnalité absente), `superseded` (remplacée ; la version de remplacement est indiquée).

## 7. Contrat de version et points d'extension

### 7.1 Contrat

1. Chaque version déclare son numéro dans le frontmatter de ce document et dans `manifest.json`, et ajoute une entrée à la section 12.
2. Une version mineure ajoute au moins une dimension ou un point d'extension. Sinon, c'est un correctif : seul le numéro de patch change.
3. Une dimension `reserved` ne passe à `active` que si ses invariants ont des tests dans la suite de la version.
4. Une dimension `active` ne sort du registre qu'en passant à `superseded`, avec la version de remplacement et une section de migration.
5. Un invariant ne s'affaiblit jamais. Il peut être remplacé par un invariant plus fort, signalé dans la section 12.
6. Le schéma de chaque fichier de données évolue uniquement par migrations numérotées ; une migration appliquée quelque part n'est jamais modifiée.
7. Chaque ligne du journal porte la version de spécification qui l'a produite. Un journal écrit dans une version reste lisible dans toute version de la même famille majeure.
8. Avant de publier une nouvelle version, la précédente est archivée dans `archives/SKILL-vX.Y.Z.md`. Une archive n'est jamais éditée.

### 7.2 Points d'extension

Un point d'extension n'est pas une fonctionnalité. En 1.x, il n'a qu'un test qui prouve qu'il est inerte.

- **E1** : les adaptateurs d'entrée du plan forment un ensemble ouvert. En 1.x, seuls `agent-tdd-jira` et `annexe-a` existent ; tout autre format est refusé avec le motif « format d'entrée non pris en charge ».
- **E2** : le jeu d'actions des parcours réserve l'action `auditer`, destinée à l'accessibilité (D19). En 1.x, un parcours qui l'emploie est rejeté par le validateur avec le motif « action réservée ».
- **E3** : les profils d'environnement réservent `recette` et `conteneur` (D20). En 1.x, un profil de ce type est refusé au démarrage avec le motif « profil réservé ».
- **E4** : la stratégie de session `etat`, une session importée pour un navigateur sans tête, est réservée à D20 ; en 1.x, elle est refusée au démarrage.
- **E5** : le port moteur accepte de nouveaux adaptateurs par version ; en 1.x : `simulation`, `externe` (MCP) et `compatible-openai`. Un adaptateur inconnu est refusé au démarrage.
- **E6** : le kit test. Le champ `acceptable` de la constitution, refusé au démarrage en 1.4, épingle depuis 1.5.0 le noyau du socle de l'acceptable (D26). Inerte en 1.5, le kit test est remis depuis 1.6.0 (D27), selon le contrat des kits du socle de l'acceptable 1.1.0 : les prérequis de données des scénarios retenus, avec leur nettoyage, confrontés, avec leur manifeste, que la fabrication de l'hôte applique sur l'environnement de test ; aucune règle n'a changé, et la garde refuse toujours ce qui ne se fait que dans un kit (scénario AC10, module `acceptable`).

## 8. Règles globales

- **Périmètre** : Agent2Test n'agit que pour tester. Il ne modifie jamais l'application ni ses sources, qu'il lit seulement ; il ne démarre, n'arrête ni ne déploie l'application et ne lance aucun batch. Il ne rédige ni ne corrige le plan de tests.
- **Projet séparé** : Agent2Test est un projet à part, hors du dépôt de l'application. Il lit le dossier `docs/demandes/<CLÉ>/` et les sources du projet de l'application en lecture seule, à l'emplacement que la configuration désigne.
- **Local** : en 1.x, tout s'exécute sur le poste du développeur, contre l'application lancée en local. Les interfaces n'écoutent que sur `127.0.0.1`.
- **Secrets** : aucun identifiant SSO n'est détenu. La session, les jetons des interfaces et la configuration des moteurs viennent de fichiers hors dépôt, en mode 0600, ou de l'environnement ; ils n'apparaissent jamais dans le journal, les preuves, les messages ni le contexte transmis au moteur.
- **Données de test** : toute donnée créée par un parcours porte le préfixe `A2T-<campagne>-`. La base de l'application n'est pas touchée.
- **Données d'Agent2Test** : un fichier SQLite unique, `agent2test.sqlite`, que seul l'agent médiateur `donnees` ouvre, par le module intégré `node:sqlite`, dans le dossier de données de la configuration (`~/.agent2test/donnees/` par défaut), hors du dépôt d'Agent2Test et du projet de l'application. Chaque agent y a son espace de tables. Aucun serveur de base de données, aucun port.
- **Configuration humaine** : un fichier `configuration/humaine.json`, lu au démarrage et jamais écrit par le système, fixe l'autonomie des points de contrôle, les origines autorisées, l'autorisation du moteur externe, l'oracle SQL, les rôles des utilisateurs d'Agent2Test, les rôles de l'application que porte la session, le mode d'échange du binôme et ses dossiers, et les racines admises pour une remise.
- **Constitution** : la constitution de l'instance ne change que par sa publication, commande humaine, qui la compare à la dernière publiée et la classe ; un relâchement ne se publie qu'avec l'examen d'un observateur sur un autre modèle, dans `constitution/examens/`, et ses preuves ; aucune entrée du noyau ne se relâche (module `revision`).
- **Langue** : identifiants de code sans accents ; textes de l'IHM, messages, journal et journal de tests en français.
- **Node** : Node 26.13.0 recommandé, Node 22.13 au minimum, première version où `node:sqlite` se passe d'option ; deux dépendances d'exécution seulement, `playwright`, et `pg` pour l'oracle.
- **Échange par dossiers** : facultatif ; le mode `manuel` est le défaut. En mode `dossiers`, Agent2Test lit les remises dans la boîte de sortie d'Agent2Dev et dépose dans la sienne le journal de tests d'une campagne close issue d'une remise ; il n'ouvre aucune connexion, ne décide rien et n'ouvre aucune campagne. Agent2Test n'en dépend jamais.

## 9. Critères d'acceptation globaux

- `npm test` passe sans accès réseau, en simulation : moteur `simulation`, application de démonstration servie sur `127.0.0.1` par les tests, fournisseur SSO simulé.
- Chaque invariant en vigueur de la section 10 apparaît dans au moins un test ; ceux de D2, D21 et D22, remplacées, ne sont plus implémentés. Un script vérifie cette correspondance.
- Sur l'application cible, une campagne va de la demande au journal de tests sans intervention hors des points de contrôle.
- Le rejeu d'un parcours ratifié, application inchangée, donne le même verdict.
- En simulation, chaque défaut injecté reçoit la cause attendue : cible obsolète, session expirée, défaut applicatif, instabilité, application injoignable.
- Une altération du journal faite hors du système, par un outil SQLite qui en retire les déclencheurs, est détectée au démarrage suivant, et la première ligne rompue est nommée.
- En mode `manuel` comme en mode `dossiers`, une remise reçue n'ouvre aucune campagne d'elle-même, et une remise périmée est refusée à l'ouverture ; en mode `dossiers`, Agent2Test n'ouvre aucune connexion vers Agent2Dev.
- Aucun module `reserved` n'est chargé ; chaque point d'extension a son test d'inertie.
- La constitution d'exemple démarre avec le socle de l'acceptable épinglé ; une entrée du noyau retirée l'en empêche ; chaque refus cite sa règle, une leçon interdite est refusée par contrôle, et une dérogation demandée sur une règle du noyau est refusée.
- Un scénario `@ecriture-base` retenu entre au kit test de la campagne, avec son manifeste à son empreinte ; son parcours ne se prépare qu'après l'application déclarée du kit validé en CP-2 ; une déclaration pour un patch retouché est refusée `KIT_MODIFIE`.
- Une constitution qui retire une entrée propre à Agent2Test n'est publiée qu'avec l'examen de sa version et deux faux refus vérifiés de cette entrée ; sans eux, elle est refusée et rien n'est inscrit ; un renforcement se publie seul ; chaque publication et chaque examen paraissent dans la rubrique `revisions` du journal de tests.
- Le guide de démarrage suffit, seul, à installer et lancer le kit sur le poste du développeur.
- Sur l'application de démonstration, la page de l'exemple TAB-1 et ses treize contre-épreuves reçoivent chacune les verdicts attendus et les fragments attendus de leur témoignage, et chaque constat se recalcule à l'identique depuis ses preuves (module `navigateur`, section 11).
- Le journal de tests JSON de l'exemple ECR-77 respecte le contrat de lecture d'agent-tdd-jira 1.3.12 (module `journal`, section 3) : sources du plan et leurs empreintes, état git à l'ouverture, verdicts de la liste fermée, cible de chaque décision.

## 10. Invariants

Chaque invariant est vérifié par au moins un test de son module.

**D1 : noyau**

- **D1.INV-1** : chaque cycle déroule les sept phases E1 à E7, dans l'ordre, à chacune des quatre échelles (Système, Campagne, Scénario, Étape) ; l'E3 d'une échelle est la suite des cycles complets de l'échelle inférieure, et chaque ligne de journal porte son échelle et sa phase.
- **D1.INV-2** : les agents ne communiquent que par le bus ; le bus refuse tout appel ou événement absent du contrat déclaré de l'agent, et aucun agent n'importe un autre agent.
- **D1.INV-3** : toute sortie du moteur est validée contre un schéma fermé et des contrôles nommés avant d'être consommée ; une sortie non conforme n'est jamais utilisée.
- **D1.INV-4** : au démarrage, une constitution dont l'empreinte SHA-256 diffère de celle inscrite au grand livre empêche le démarrage, avec un message explicite.
- **D1.INV-5** : toute demande étrangère aux tests (modifier le code, déployer, administrer) est refusée avec le motif « hors périmètre ».
- **D1.INV-6** : aucune action d'agent n'écrit la constitution, le code, les schémas du journal ou du grand livre, ni la configuration humaine.

**D2 : données sur PostgreSQL, remplacée en 1.1.0 par D21**

Ces invariants ne sont plus en vigueur depuis 1.1.0 ; ils restent ici pour la migration d'une instance 1.0.0 (module `donnees`, section 9). D21.INV-1 a remplacé D2.INV-1, et D21.INV-2 à D21.INV-4 ont repris mot pour mot D2.INV-2 à D2.INV-4 ; D23 a remplacé D21 en 1.2.0.

- **D2.INV-1** : chaque agent propriétaire a son schéma et son rôle PostgreSQL ; une écriture d'un agent dans le schéma d'un autre est refusée par la base elle-même.
- **D2.INV-2** : seuls des contrats nommés s'exécutent ; une requête SQL libre est refusée.
- **D2.INV-3** : la base de l'application n'est jamais accédée, sauf par l'oracle en lecture seule, activé explicitement dans la configuration humaine et limité à des contrats de lecture nommés.
- **D2.INV-4** : les preuves sont purgées au-delà de leur durée de conservation ; le journal garde leurs empreintes.

**D3 : plan**

- **D3.INV-1** : le système ne rédige ni ne corrige aucune US, aucun critère, aucun scénario ; un critère qu'aucun scénario ne couvre est marqué « trou de couverture », et aucun scénario n'est créé pour lui.
- **D3.INV-2** : chaque US, critère et scénario a un identifiant canonique unique ; deux éléments de même identifiant bloquent l'import, et le message cite leurs deux emplacements.
- **D3.INV-3** : un scénario dont un prérequis sort du périmètre (redémarrage, écriture directe en base) est marqué « non automatisable » avec son motif, sauf un prérequis de données qu'établit un kit test validé et déclaré appliqué (D27) ; un prérequis de batch Java devient un préalable confié au développeur (CP-5).
- **D3.INV-4** : le plan est versionné : réimporter des sources inchangées ne crée aucune version, une source modifiée en crée une nouvelle, et la précédente reste consultable.
- **D3.INV-5** : seul un scénario validé, qui illustre au moins un critère validé, est jouable ; un scénario proposé non validé, en attente d'une question, limité au back, ou qui exige un rôle que la session n'a pas, est « non jouable », avec son motif.
- **D3.INV-6** : un critère cité par la demande et absent du plan est signalé avant la sélection.

**D4 : navigateur**

- **D4.INV-1** : seul `navigateur` pilote Playwright ; aucun autre module n'ouvre de navigateur.
- **D4.INV-2** : le navigateur ne charge que les origines déclarées au profil ; une navigation vers une autre origine est bloquée avant chargement, et le journal indique l'origine visée.
- **D4.INV-3** : le système ne détient aucun identifiant SSO et ne saisit rien dans les pages du fournisseur SSO ; la session est un secret local (fichier hors dépôt, mode 0600), jamais journalisée ni transmise au moteur, et les traces conservées sont expurgées des en-têtes `Authorization`, `Cookie` et `Set-Cookie`.
- **D4.INV-4** : seules les actions du jeu fermé s'exécutent ; aucun code produit par le moteur n'atteint la page, ni par script, ni par évaluation.
- **D4.INV-5** : une étape n'attend que des états, dans un délai borné ; aucune étape n'attend une durée fixe.
- **D4.INV-6** : une étape de mutation exécutée n'est jamais rejouée ; une étape `verifier`, ou une étape dont l'action n'a pas eu lieu, est retentée deux fois au plus, et un succès au réessai classe l'étape `INSTABILITE`, jamais « réussie ».
- **D4.INV-7** : la session s'établit d'abord sans action humaine, par la stratégie configurée ; si cela échoue, CP-0 s'ouvre, et seul le système le ferme, après avoir atteint seul une page protégée.

**D5 : cartographie**

- **D5.INV-1** : le scan ne crée, ne modifie ni ne supprime aucun fichier du projet de l'application, et refuse toute lecture hors de sa racine.
- **D5.INV-2** : le relevé des écrans en marche ne joue que des navigations : aucun clic, aucune saisie, aucune soumission.
- **D5.INV-3** : chaque élément interactif sans nom accessible figure dans la liste des fragilités de ciblage.
- **D5.INV-4** : pour un fichier modifié, l'impact renvoie chaque écran atteint avec le chemin qui le justifie : fichier, point d'API, service, composant, route.
- **D5.INV-5** : un second scan sans fichier modifié ne réanalyse aucun fichier.

**D6 : sélection**

- **D6.INV-1** : le palier P1 contient tous les scénarios jouables qui couvrent un critère cité par la demande ; la règle est revérifiée après la revue du moteur.
- **D6.INV-2** : le palier P3 contient tous les scénarios jouables déclarés « socle ».
- **D6.INV-3** : chaque scénario retenu ou écarté porte un motif d'une phrase, et chaque score du palier P2 se lit décomposé facteur par facteur.
- **D6.INV-4** : aucune préparation ne démarre avant la décision en CP-1 ; une correction en CP-1 exige un commentaire.
- **D6.INV-5** : sans moteur disponible, la sélection déterministe est présentée seule, avec la marque « sans revue du moteur ».

**D7 : préparation**

- **D7.INV-1** : un parcours est une donnée conforme au schéma des parcours ; une action hors du jeu fermé, ou une donnée non conforme, est rejetée avant toute exécution.
- **D7.INV-2** : chaque critère couvert par un parcours est porté par au moins une étape `verifier`.
- **D7.INV-3** : toute valeur saisie par une étape de mutation porte le préfixe `A2T-<campagne>-` ; une étape de suppression dont la cible ne porte pas ce préfixe n'est pas jouée et bloque le scénario jusqu'à la décision en CP-3.
- **D7.INV-4** : chaque parcours porte son origine : moteur, fiche et version composée, empreinte du prompt, ratificateur.
- **D7.INV-5** : un profil d'environnement ou un parcours n'est exécuté en campagne qu'une fois ratifié en CP-2 ; toute modification, réparation comprise, crée une version nouvelle soumise à CP-2.
- **D7.INV-6** : les budgets sont bornés : 3 renvois au moteur pour une sortie non conforme, 2 réparations par parcours et par campagne ; au-delà, l'échec est présenté au point de contrôle.
- **D7.INV-7** : les cibles suivent l'ordre fixé (rôle et nom accessible, libellé, identifiant de test, texte, texte indicatif, CSS) ; une cible CSS porte un motif et figure parmi les fragilités de ciblage.

**D8 : verdicts**

- **D8.INV-1** : pas de verdict sans preuve : un critère dont une preuve manque est « non vérifié », jamais « conforme » ; « conforme » et « non conforme » dérivent des critères d'acceptation, jamais du code.
- **D8.INV-2** : un verdict n'est jamais réécrit ; un désaccord humain est consigné à côté.
- **D8.INV-3** : chaque échec reçoit une cause de la liste fermée (`DEFAUT_APPLICATIF`, `DEFAUT_PARCOURS`, `SESSION_EXPIREE`, `ENVIRONNEMENT`, `INSTABILITE`, `INDETERMINE`) et cite les signaux qui la fondent.
- **D8.INV-4** : chaque verdict porte l'empreinte SHA-256 de ses preuves.
- **D8.INV-5** : une session expirée n'impute aucun échec : après CP-0, le scénario est rejoué depuis son début.

**D9 : orchestration**

- **D9.INV-1** : aucun point de contrôle n'est supprimé, sauté ou validé par le système ; aucune phase ne consomme une sortie non ratifiée, et le niveau d'autonomie de chaque point se lit dans la configuration humaine.
- **D9.INV-2** : chaque décision enregistre son auteur, son canal, sa date et son commentaire.
- **D9.INV-3** : avant le premier scénario, une sonde vérifie que l'application répond ; sinon, la campagne est refusée avec ce motif.
- **D9.INV-4** : une seule campagne s'exécute à la fois sur une application cible ; les autres attendent en file.
- **D9.INV-5** : l'arrêt d'urgence suspend la campagne au plus tard à la fin de l'étape en cours.
- **D9.INV-6** : après un redémarrage du processus, la campagne reprend au début du scénario interrompu, sans perte de journal.
- **D9.INV-7** : Agent2Test ne démarre, n'arrête ni ne déploie l'application, et ne lance aucun batch ; un scénario à préalable de batch attend en CP-5 que le développeur l'ait lancé et l'ait déclaré terminé.

**D10 : journal**

- **D10.INV-1** : le journal est en ajout seul, imposé par des déclencheurs de la base qui refusent toute modification et toute suppression, et chaîné par empreintes ; au démarrage, un déclencheur absent ou une chaîne rompue empêche le démarrage, et `verifierChaine` nomme la première ligne rompue, même quand l'altération vient d'un outil SQLite, hors du système.
- **D10.INV-2** : le journal de tests d'une campagne est produit en Markdown, JSON, JUnit XML et HTML à partir de la même source, et sa matrice critères × verdicts couvre tous les critères de la demande, trous de couverture compris.
- **D10.INV-3** : tout contenu produit par le moteur est marqué comme tel dans le journal de tests, avec moteur, fiche et version.
- **D10.INV-4** : l'empreinte de fin de chaîne du journal de tests est celle du journal à la clôture de la campagne.

**D11 : observabilité**

- **D11.INV-1** : chaque appel entre agents produit une trace portant corrélation, parent, échelle, phase et vecteur des sept durées.
- **D11.INV-2** : pour chaque campagne, toute échelle dont les sept phases ne figurent pas dans l'ordre au journal est signalée comme violation de D1.INV-1.
- **D11.INV-3** : aucun module du premier ordre n'appelle un module du second ordre ; le graphe des appels du bus le vérifie.
- **D11.INV-4** : une dérive d'indicateur au-delà de son seuil lève une alerte visible au tableau de bord.

**D12 : mémoire**

- **D12.INV-1** : la recherche fonctionne par le plein texte seul ; avec un modèle de plongement local, plein texte et vecteurs sont fusionnés par rang réciproque.
- **D12.INV-2** : tout fragment injecté dans une consigne appartient aux versions épinglées de la campagne, et ses identifiants sont journalisés avec l'appel au moteur.
- **D12.INV-3** : avant injection, les secrets, adresses électroniques et noms de personnes déclarés sont masqués, et un fragment trop long est tronqué avec la marque « tronqué ».

**D13 : apprentissage**

- **D13.INV-1** : chaque correction ou rejet commenté en CP-1, CP-2 ou CP-3 produit une leçon candidate, liée à sa fiche, à son moteur et à sa décision source.
- **D13.INV-2** : aucune leçon n'entre dans une fiche avant sa ratification en CP-4.
- **D13.INV-3** : une leçon ratifiée ne s'applique qu'au moteur sur lequel elle a été apprise ; l'étendre à un autre moteur est une ratification distincte.

**D14 : réflexivité**

- **D14.INV-1** : pour chaque contrôle automatique, l'accord avec les décisions humaines est mesuré par fiche, version et moteur dès l'exposition minimale, et la précision des alertes O1 est mesurée à partir de leur qualification par l'opérateur.
- **D14.INV-2** : le système revient seul au dernier état ratifié quand une leçon ou un recalibrage dégrade sa mesure au-delà de la marge ; il n'adopte jamais seul une règle nouvelle, n'élargit aucune borne et n'assouplit aucun point de contrôle.
- **D14.INV-3** : un écart entre la répartition des causes présumées et les reclassements humains en CP-3 lève une alerte au référent qualité.
- **D14.INV-4** : chaque proposition nomme la règle, l'échelle et la phase touchées, la valeur actuelle, la valeur proposée, les preuves et l'effet attendu, et reste dans les bornes de la constitution.
- **D14.INV-5** : le second ordre lit le premier ordre et ne l'écrit jamais.

**D15 : référentiel**

- **D15.INV-1** : chaque campagne s'exécute avec le référentiel épinglé à son E2 ; une règle ratifiée ne s'applique qu'à partir de la campagne suivante.
- **D15.INV-2** : le grand livre est en ajout seul et chaîné par empreintes ; il inscrit chaque version publiée de la constitution, chaque ratification, refus, suspension et retour arrière.
- **D15.INV-3** : chaque fiche porte une version composée ; pour toute sortie du moteur, le prompt se reconstitue à partir de la fiche, de sa version et des fragments journalisés, et son empreinte égale celle du journal.
- **D15.INV-4** : les pouvoirs sont séparés : proposer (`apprenant`, `reflexif`), ratifier (un humain, en CP-4, hors du canal MCP), appliquer (`referentiel`), mesurer (`reflexif`).
- **D15.INV-5** : les règles modifiables se limitent à la liste fermée de la constitution, chacune dans ses bornes ; une valeur hors bornes est refusée.

**D16 : moteurs et MCP**

- **D16.INV-1** : le serveur MCP n'écoute que sur `127.0.0.1` ; une requête HTTP sans jeton valide, ou venant d'une origine non autorisée, est refusée.
- **D16.INV-2** : une décision CP-4 reçue par le canal MCP est refusée ; l'arrêt d'urgence y reste permis.
- **D16.INV-3** : le contexte transmis au moteur, par MCP ou par un autre adaptateur, est minimisé, borné et masqué ; aucun secret ni identifiant n'y figure.
- **D16.INV-4** : changer de moteur ne demande aucune modification de code ; chaque appel au moteur est journalisé avec fiche et version composée, moteur, empreinte du prompt, fragments injectés et usage.
- **D16.INV-5** : aucun contenu du projet de l'application n'est transmis à un moteur externe tant que la configuration humaine ne porte pas l'autorisation de l'envoyer.
- **D16.INV-6** : avec le profil souverain, une campagne complète aboutit sans autre connexion sortante que vers l'application cible et son fournisseur SSO.

**D17 : tableau de bord**

- **D17.INV-1** : le tableau de bord n'écoute que sur `127.0.0.1` et exige un jeton porteur.
- **D17.INV-2** : les droits de décision suivent les rôles : testeur (CP-0 à CP-3), développeur (CP-2, CP-5), référent qualité (CP-4, seulement depuis le tableau de bord).
- **D17.INV-3** : l'IHM ne présente aucune non-conformité RGAA 4.1 de niveau A ou AA.
- **D17.INV-4** : les textes de l'IHM, les messages et le journal de tests sont en français.

**D18 : exploitation**

- **D18.INV-1** : sous une version de Node antérieure à 22.13, le kit refuse de démarrer avec un message explicite.
- **D18.INV-2** : le kit n'a que deux dépendances d'exécution, `playwright` et `pg`, épinglées par un fichier de verrouillage et installées par `npm ci` ; toutes ses dépendances et images sont sous licence open source.
- **D18.INV-3** : les données d'Agent2Test sont des fichiers SQLite, hors de son dépôt et du projet de l'application, sans serveur ni port ; la seule base de l'application qu'il joint est celle de l'oracle, en lecture seule (D23.INV-3).
- **D18.INV-4** : seul le profil d'environnement `local` est accepté ; un profil `recette` ou `conteneur` est refusé tant que la dimension D20 est réservée.

**D21 : données SQLite par agent, remplacée en 1.2.0 par D23**

Ces invariants ne sont plus en vigueur ; ils restent ici pour la migration d'une instance 1.1.0 (module `donnees`, section 9). D23.INV-1 remplace D21.INV-1 ; D23.INV-2 à D23.INV-4 reprennent mot pour mot D21.INV-2 à D21.INV-4 ; D23.INV-5 reprend D21.INV-5 pour le fichier unique.

- **D21.INV-1** : chaque agent propriétaire a son propre fichier SQLite, sur une connexion qui n'est qu'à lui ; un contrat ne s'exécute que sur la connexion de son propriétaire, et aucun contrat n'attache un autre fichier ni ne charge d'extension : un agent n'a aucun moyen d'écrire dans les données d'un autre.
- **D21.INV-2** : seuls des contrats nommés s'exécutent ; une requête SQL libre est refusée.
- **D21.INV-3** : la base de l'application n'est jamais accédée, sauf par l'oracle en lecture seule, activé explicitement dans la configuration humaine et limité à des contrats de lecture nommés.
- **D21.INV-4** : les preuves sont purgées au-delà de leur durée de conservation ; le journal garde leurs empreintes.
- **D21.INV-5** : chaque écriture est une transaction : un arrêt du processus, même brutal, ne laisse aucun enregistrement partiel ; un fichier qui échoue au contrôle d'intégrité de SQLite empêche le démarrage, avec son nom.

**D22 : relais n8n, remplacée en 1.2.0 par D24**

Ces invariants ne sont plus en vigueur : n8n n'est plus le relais du binôme. Ils restent ici pour la migration d'une instance 1.1.0 (module `echange`, section 8).

- **D22.INV-1** : Agent2Test ne dépend jamais du relais n8n : désactivé par défaut, une campagne s'ouvre et se mène à la main, à l'identique ; activé, c'est le relais qui appelle le serveur MCP, et Agent2Test n'ouvre aucune connexion vers n8n ni vers Agent2Dev.
- **D22.INV-2** : un jeton au rôle `relais` n'atteint que `a2t_deposer_remise`, `a2t_etat` et `a2t_rapport`, qui ne lui montrent que les remises et les campagnes qui en sont issues ; toute décision, toute ouverture de campagne, l'arrêt d'urgence et la reprise lui sont refusés.
- **D22.INV-3** : une remise déposée n'ouvre aucune campagne : un testeur ou le développeur l'ouvre, depuis le tableau de bord ou par MCP ; à l'ouverture, un commit, un fichier suivi modifié ou une empreinte de source qui diffère de la remise la rend périmée, et aucune campagne ne s'ouvre.
- **D22.INV-4** : une remise n'est reçue que conforme au schéma fermé `agent2test.remise/1`, sans contenu de fichier ni secret, et pour une racine admise : celle du profil d'environnement, ou une racine de `remises.racines` dans la configuration humaine.

**D23 : données en un fichier unique**

- **D23.INV-1** : seul l'agent médiateur `donnees` ouvre le fichier de données, et les commandes humaines par son code ; chaque table a un seul agent propriétaire, dont elle porte le préfixe ; un contrat ne s'exécute que pour son propriétaire, et, au démarrage, le médiateur vérifie sur le plan d'exécution de SQLite que chaque contrat ne touche que des tables de son propriétaire, déclencheurs compris, sans attacher de fichier ni charger d'extension : un agent n'a aucun moyen d'écrire dans les données d'un autre.
- **D23.INV-2** : seuls des contrats nommés s'exécutent ; une requête SQL libre est refusée.
- **D23.INV-3** : la base de l'application n'est jamais accédée, sauf par l'oracle en lecture seule, activé explicitement dans la configuration humaine et limité à des contrats de lecture nommés.
- **D23.INV-4** : les preuves sont purgées au-delà de leur durée de conservation ; le journal garde leurs empreintes.
- **D23.INV-5** : chaque écriture est une transaction : un arrêt du processus, même brutal, ne laisse aucun enregistrement partiel ; un fichier de données que SQLite refuse, ou qui échoue à son contrôle d'intégrité, empêche le démarrage.

**D24 : remises et échange par dossiers**

- **D24.INV-1** : Agent2Test ne dépend jamais de l'échange : en mode `manuel`, le défaut, une campagne s'ouvre et se mène à la main, à l'identique ; en mode `dossiers`, Agent2Test n'ouvre aucune connexion vers Agent2Dev, ne lit que les boîtes de sortie d'Agent2Dev déclarées dans la configuration humaine, en lecture seule, et n'écrit que dans sa propre boîte de sortie.
- **D24.INV-2** : une remise reçue, déposée par l'opérateur ou lue dans une boîte, n'ouvre aucune campagne : un testeur ou le développeur l'ouvre, depuis le tableau de bord ou par MCP ; à l'ouverture, un fichier suivi modifié ou une empreinte de source qui diffère de la remise la rend périmée, et aucune campagne ne s'ouvre ; pour une remise `agent2test.remise/2`, un fichier suivi modifié dans l'un quelconque des dépôts de l'application aussi.
- **D24.INV-3** : une remise n'est reçue que conforme au schéma fermé `agent2test.remise/1`, sans contenu de fichier ni secret ; elle s'ouvre sur la racine admise, celle du profil ou de `remises.racines`, dont `HEAD` est le commit remis, et jamais sur le chemin qu'elle cite ; sans racine admise à ce commit, elle est périmée. Depuis 1.7.2, une remise conforme au schéma fermé `agent2test.remise/2`, qui nomme le dépôt de tickets et tous les dépôts de l'application, chacun à son commit, est reçue aux mêmes conditions : elle ne s'ouvre que si chacun de ces dépôts est, parmi les racines admises, à son commit, jamais par le chemin qu'elle cite ; le plan se lit dans le dépôt de tickets ; un seul dépôt manquant la rend périmée.
- **D24.INV-4** : en mode `dossiers`, Agent2Test ne dépose dans sa boîte de sortie que le journal de tests JSON clos d'une campagne issue d'une remise, octet pour octet, sous le nom de la remise et de la campagne, par un fichier provisoire renommé ensuite.

**D25 : constat perceptif**

- **D25.INV-1** : un constat ne se fonde que sur ce qu'une personne perçoit, par trois canaux : la vue (boîtes de l'arbre d'accessibilité et capture de la zone), le lecteur d'écran (rôles, noms accessibles, ordre de lecture) et le clavier (arrêts de la touche Tab) ; ni sélecteur sur la structure, ni attribut, ni texte du DOM, ni code exécuté dans la page n'établit un constat, et un élément sans surface n'est pas vu.
- **D25.INV-2** : chaque constat est une fonction pure de sa perception et des références ratifiées ; il se recalcule à l'identique, sans navigateur, depuis ses preuves scellées, et une preuve dont l'empreinte ne correspond plus rend le critère « non vérifié : preuve manquante ».
- **D25.INV-3** : une absence n'est constatée que dans une portée dont la présence a d'abord été constatée, une zone visible contenant au moins un élément du rôle observé ; sans cette ancre, le constat est « non constatable », jamais « absent », et le témoignage dit ce qui est vu à la place.
- **D25.INV-4** : un attendu qui porte sur chaque élément d'un ensemble exige au moins `auMoins` éléments perçus, 1 par défaut ; un ensemble plus petit rend le constat « non constatable » et le critère « non vérifié », jamais « conforme ».
- **D25.INV-5** : toute comparaison de texte déclare son mode, `exacte` ou `contient`, et sa casse, `exacte` ou `ignoree`, et normalise les espaces ; « seulement » et « exactement » s'écrivent `exacte` ; un attendu sans comparaison déclarée est rejeté avant toute exécution.
- **D25.INV-6** : un pictogramme n'est reconnu que par ressemblance à une image de référence ratifiée en CP-2 et intacte, au seuil `vision.seuil` de la constitution ou au-dessus ; un parcours qui demande un pictogramme sans référence ratifiée est rejeté, et à l'exécution le constat est « non constatable », sans réessai.
- **D25.INV-7** : chaque étape `verifier` à attendu perceptif rend un témoignage, réussie ou non : portée regardée, canaux, règle de comparaison, ce qui a été vu, ce qui ne l'a pas été, et les preuves ; un canal déclaré mais non perçu rend le constat « non constatable » ; ce qu'un canal non déclaré voit autrement est rapporté en remarque, sans décider ; une étape `verifier` échouée n'empêche pas les `verifier` suivantes d'être jouées.
- **D25.INV-8** : un constat « vu » n'est retenu qu'après un second regard qui rend le même constat ; un regard pendant lequel la géométrie de la zone change ne vaut rien ; des regards discordants classent l'étape `INSTABILITE`, jamais « réussie ».

**D26 : acceptable partagé**

- **D26.INV-1** : la constitution épingle le noyau du socle de l'acceptable inclus, par son nom, sa version et l'empreinte de son bloc `noyau`, et en reprend chaque entrée à l'identique, aucune dérogeable ; un écart empêche le démarrage.
- **D26.INV-2** : chaque refus d'une garde, de périmètre, d'écriture ou des leçons, cite les règles des entrées qui l'arrêtent, celles du noyau en tête ; il est journalisé et présenté au testeur ; une leçon candidate qui correspond à un motif de `leconsInterdites` n'est pas proposée ; tant que le contrat des kits n'est pas décrit, une entrée `horsKit` vaut partout.
- **D26.INV-3** : seuls le testeur et le référent qualité répondent à un refus, depuis le tableau de bord ou par MCP, avec leur motif ; une dérogation n'est admise que si chaque entrée qui a refusé est propre à Agent2Test et déclarée dérogeable, jamais pour une entrée du noyau, et n'exécute l'action qu'une fois ; un faux refus n'exécute rien ; ni le moteur, ni un agent, ni l'échange ne répondent à un refus.
- **D26.INV-4** : le journal de tests d'une campagne touchée par un refus porte la rubrique `acceptable` : chaque refus avec sa garde, ses règles et sa réponse, chaque refus et chaque réponse datés de leur ligne de journal, sans motif en clair ; le format garde son nom, et sa lecture par agent-tdd-jira ne change pas.

**D27 : kit test**

- **D27.INV-1** : les prérequis de données des scénarios retenus ne deviennent le kit test de la campagne qu'après sa confrontation, avant CP-2, à la version épinglée du noyau et de la constitution, fichiers écrits, contenu et intention ; un kit qui enfreint une règle n'est pas remis, et le refus cite sa règle ; un kit conforme reçoit son manifeste `socle-acceptable.kit/1`, à l'empreinte de son patch, avec la version et l'empreinte du noyau confronté (`socle-acceptable:SA8.INV-1`).
- **D27.INV-2** : un kit test ne s'applique, par la fabrication de l'hôte, sur l'environnement de test, qu'après sa validation en CP-2, à son empreinte ; seuls le testeur et le développeur déclarent son application et son nettoyage, depuis le tableau de bord ; une déclaration pour un patch dont l'empreinte n'est plus celle du manifeste est refusée `KIT_MODIFIE` ; les parcours de ses scénarios ne se préparent, et ces scénarios ne se jouent, qu'après l'application déclarée ; aucun agent n'applique un kit ni ne déclare son application (`socle-acceptable:SA8.INV-2`).
- **D27.INV-3** : le journal de tests d'une campagne dont un kit a été remis porte la rubrique `kits` : le kit avec ses scénarios, son environnement, son empreinte, sa validation, son application et son nettoyage, chacun daté de sa ligne de journal, avec le rôle de qui l'a validé ou déclaré ; un échec, déclaré avec son retour arrière, ne remplit que l'application ; le format garde son nom, et sa lecture par agent-tdd-jira ne change pas.

**D28 : révision de la constitution**

- **D28.INV-1** : chaque publication de la constitution, commande humaine qu'aucun agent n'appelle, se compare à la dernière publiée, que le grand livre porte entière, et se classe, première, neutre, renforcement ou relâchement, ses relâchements et ses renforcements nommés selon `EVOLUTION.md`, section 10.7 ; une constitution changée porte une version nouvelle ; ce qui ne relâche rien se publie seul, sans examen ni preuve.
- **D28.INV-2** : un relâchement ne se publie qu'avec l'examen de sa version, `constitution/examens/<version>.md`, au format `observatoire.examen/1`, d'objet `constitution`, d'un observateur sur un autre modèle, une réponse si l'avis est défavorable, et ses preuves : pour chaque entrée relâchée d'une liste, deux faux refus vérifiés, qui répondent à des refus de cette entrée, ou un incident déclaré, et un incident pour tout autre relâchement ; une entrée du noyau ne se relâche jamais ; à défaut, la publication est refusée, dit ce qui manque et n'écrit rien ; l'examen et la publication s'inscrivent ensemble au grand livre, `constitution.examinee` puis `constitution.publiee`.
- **D28.INV-3** : le journal de tests porte la rubrique facultative `revisions` dès que le grand livre porte une publication classée : chaque entrée `constitution.examinee` et `constitution.publiee`, avec son numéro et sa date au grand livre, la version et l'empreinte de la constitution, le sens et les relâchements et renforcements comptés d'une publication, l'avis d'un examen ; ni la constitution, ni l'examen, ni la réponse, ni les preuves ; le format garde son nom, et sa lecture par agent-tdd-jira ne change pas.

## 11. Filiation avec le dossier de conception

Le dossier du dépôt Agent2Test (`00-cadrage.md`, `01-architecture.md`, `02-cahier-des-charges.md`) reste la source des choix. Ses invariants I1 à I15 deviennent des invariants de dimension ; ses décisions d'architecture, notées ici DA1 à DA20 pour ne pas les confondre avec les dimensions, sont reprises dans les modules.

| Dossier | Spécification |
|---|---|
| I1 cycle 7E | D1.INV-1, D11.INV-2 |
| I2 périmètre | D1.INV-5 |
| I3 application jamais modifiée | D5.INV-1, section 8 |
| I4 le moteur ne produit que des données | D1.INV-3, D4.INV-4, D7.INV-1 |
| I5 pas de verdict sans preuve | D8.INV-1 |
| I6 verdict jamais réécrit | D8.INV-2 |
| I7 journal et grand livre en ajout seul | D10.INV-1, D15.INV-2 |
| I8 points de contrôle intangibles | D9.INV-1 |
| I9 auto-modification asymétrique | D13.INV-2, D14.INV-2 |
| I10 séparation des pouvoirs | D15.INV-4, D16.INV-2 |
| I11 aucun identifiant SSO détenu | D4.INV-3 |
| I12 origines déclarées, contexte minimisé | D4.INV-2, D12.INV-3, D16.INV-3 |
| I13 écritures préfixées, aucune requête libre | D23.INV-2, D7.INV-3 |
| I14 origine des productions du moteur | D7.INV-4, D10.INV-3 |
| I15 paliers obligatoires de sélection | D6.INV-1, D6.INV-2 |

Ce qui change par rapport au dossier :

| Point du dossier | Décision, du 21 octobre 2026 sauf mention | Effet dans la spécification |
|---|---|---|
| H1 : plan en Markdown ou sortie JSON d'Agent2Dev | Agent2Dev applique agent-tdd-jira | adaptateur `agent-tdd-jira` (us.md, fichier Gherkin), annexe A en second format (E1) |
| Décision 8 du cahier : chaîne sans Gherkin | « critères d'acceptation puis Gherkin, toujours » | les étapes Gherkin tiennent lieu du texte libre des scénarios (module `plan`) |
| H2 : application lancée, sondée | application sur Tomcat en local, lancée par le développeur | D9.INV-3, D9.INV-7 |
| H3 : connexion SSO humaine | connexion SSO réglée automatiquement sur le poste | stratégie `integree` par défaut, CP-0 en repli (D4.INV-7) |
| CA-1.5 : batch non automatisable | batch lancé par le développeur à un point de contrôle | point CP-5 (D3.INV-3, D9.INV-7) |
| H9 : pas de test d'accessibilité | accessibilité réservée | dimension D19, point d'extension E2 |
| CA-9.4, profil conteneur : recette | tout reste en local | dimension D20, points d'extension E3 et E4, D18.INV-4 |
| T1 : envoi des sources à Gemini | à autoriser par la DSI et le RSSI | D16.INV-5 |
| H12, US-29 : AI Act | mis de côté | hors périmètre ; restent l'origine des productions (D10.INV-3) et la conservation des preuves (D23.INV-4) |
| absent du dossier : rôle de l'application exigé par un scénario | ratifié pour le binôme (pull request n° 5) : la session SSO du poste porte des rôles déclarés par un humain | étiquette `@role-<nom>`, configuration `session.roles`, scénario non jouable si le rôle manque (D3.INV-5) |
| absent du dossier : lecture du journal par l'agent de développement | ratifié pour le binôme (pull request n° 5) | contrat de lecture du journal JSON : sources du plan et leurs empreintes, état git relevé à l'ouverture, cible de chaque décision (module `journal`) |
| stockage en 1.0.0 : PostgreSQL et pgvector, un schéma et un rôle par agent | SQLite dès le départ, pour Agent2Test comme pour Agent2Dev ; un fichier unique par tête, dont un agent médiateur gère l'accès (22 octobre 2026) | D2 remplacée en 1.1.0 par D21, un fichier par agent, puis en 1.2.0 par D23 : fichier unique, agent médiateur `donnees`, contrats vérifiés sur le plan d'exécution de SQLite, plein texte FTS5, aucun serveur (D18.INV-3) ; reprise d'une instance 1.0.0 ou 1.1.0 (module `donnees`, section 9) |
| absent du dossier : comment le navigateur constate | demande du développeur, 6 novembre 2026 : Playwright prend le rôle d'une personne qui navigue vers une page, l'observe et rend compte de ce qu'elle voit ou ne voit pas ; exemple TAB-1 | dimension D25 : attendus perceptifs `position`, `absence`, `chaqueCellule`, `titre` ; trois canaux ; absence ancrée ; comparaison déclarée ; pictogramme par référence ratifiée ; second regard ; témoignage (module `navigateur`, section 6) |
| absent du dossier : enchaînement avec Agent2Dev | à la main ; n8n facultatif en relais, puis remplacé par un échange par dossiers facultatif (23 octobre 2026) | D22 remplacée en 1.2.0 par D24 : remise en fichier, ou lue dans la boîte de sortie d'Agent2Dev ; journal de tests déposé dans celle d'Agent2Test ; aucune connexion ; campagne ouverte par un humain (module `echange`) |

Les valeurs par défaut H14 à H19 du cahier (budgets, conservation, langue, méta-critères, réparations) sont reprises dans la constitution, au module `referentiel`.

## 12. Journal de révision

**1.0.0** (2026-10-21) : première version, tirée du dossier de conception d'Agent2Test et des décisions du 21 octobre 2026. Dimensions D1 à D18 actives, D19 (accessibilité) et D20 (profil recette et conteneur) réservées. Points d'extension E1 à E5. Entrée : us.md et fichier Gherkin d'agent-tdd-jira 1.3.0, qui la référence en retour pour le travail en binôme (sa dimension D7) ; le journal de tests JSON porte ce que lit agent-tdd-jira : sources du plan et leurs empreintes, état git de la racine relevé à l'ouverture, cible de chaque décision et de chaque désaccord. Un scénario qui exige un rôle absent de la session est non jouable.

**1.1.0** (2026-10-22) : dimensions D21 et D22 actives ; D2 passe à `superseded`, remplacée par D21. Données : un fichier SQLite par agent propriétaire, ouvert par le module intégré `node:sqlite`, au lieu des schémas PostgreSQL ; contrats nommés exécutés sur la seule connexion de leur propriétaire, sans `ATTACH` ni extension ; chaque écriture en transaction ; plein texte FTS5 et vecteurs rangés avec les fragments pour la mémoire ; aucun serveur de base de données ni conteneur de données, `pg` gardé pour l'oracle seul ; migration d'une instance 1.0.0 (module `donnees`, section 9). Relais n8n facultatif et désactivé par défaut (module `relais`) : au rôle `relais`, n8n dépose une remise au format `agent2test.remise/1` et relève le journal de tests d'une campagne close ; une remise déposée n'ouvre aucune campagne, un humain l'ouvre, et une remise périmée est refusée à l'ouverture. Invariants remplacés par des invariants plus forts : D10.INV-1 (ajout seul imposé par des déclencheurs, dont la présence et la chaîne sont vérifiées à chaque démarrage), D18.INV-1 (Node 22.13 au minimum), D18.INV-3 (données sans serveur ni port, hors du dépôt et du projet). D21.INV-1 remplace D2.INV-1 ; D21.INV-2 à D21.INV-4 reprennent D2.INV-2 à D2.INV-4 ; D21.INV-5 et D22.INV-1 à D22.INV-4 s'ajoutent. Entrée : agent-tdd-jira 1.3.1. Décisions du développeur (21 octobre 2026) : SQLite dès le départ, pour Agent2Test comme pour Agent2Dev ; n8n facultatif, en relais de transport seulement, sur sa base SQLite. Archive : `archives/SKILL-v1.0.0.md`.

**1.2.0** (2026-10-24) : dimensions D23 et D24 actives ; D21 et D22 passent à `superseded`, remplacées par D23 et D24. Données : un fichier SQLite unique, `agent2test.sqlite`, dont l'agent médiateur `donnees` tient la seule connexion, au lieu d'un fichier par agent ; chaque agent y a son espace de tables, préfixées par son nom ; au démarrage, chaque contrat est vérifié sur le plan d'exécution de SQLite (`EXPLAIN`), déclencheurs compris, et ne doit toucher que les tables de son propriétaire ; une migration qui crée un objet hors de son espace est annulée ; reprise d'une instance 1.1.0 ou 1.0.0 (module `donnees`, section 9). Échange : n8n n'est plus le relais du binôme ; en mode `manuel`, le défaut, l'opérateur dépose la remise dans le tableau de bord ; en mode `dossiers`, Agent2Test lit les remises dans la boîte de sortie de chaque instance d'Agent2Dev et dépose dans la sienne le journal de tests d'une campagne close, sans aucune connexion ; le rôle `relais` et l'outil `a2t_deposer_remise` sont retirés ; une remise s'ouvre sur la racine admise dont `HEAD` est le commit remis, et non plus sur le chemin qu'elle cite. D23.INV-1 remplace D21.INV-1 ; D23.INV-2 à D23.INV-5 reprennent D21.INV-2 à D21.INV-5 ; D24.INV-1 à D24.INV-3 reprennent D22.INV-1, D22.INV-3 et D22.INV-4 pour l'échange par dossiers, D22.INV-2 n'ayant plus d'objet, et D24.INV-4 s'ajoute. D18.INV-3 cite désormais D23.INV-3, qui reprend mot pour mot D21.INV-3. Entrée : agent-tdd-jira 1.3.2. Décisions du développeur (22 et 23 octobre 2026) : un fichier SQLite unique par tête, dont un agent médiateur gère l'accès ; n8n remplacé par l'échange par dossiers, facultatif. Archive : `archives/SKILL-v1.1.0.md`.

**1.3.0** (2026-11-06) : dimension D25 active, dans le module `navigateur`. Le navigateur joue une personne qui va sur une page, la regarde et rend compte de ce qu'elle voit et de ce qu'elle ne voit pas. Attendus perceptifs de l'étape `verifier` : `position` et `absence` d'un élément à un bord d'une zone, `chaqueCellule` d'une colonne (lien, nom accessible, atteinte au clavier, pictogramme), `titre` d'un tableau ; trois canaux, la vue par les boîtes de `ariaSnapshotJSON({ boxes: true })` et la capture, le lecteur d'écran par les rôles et les noms, le clavier par les arrêts de la touche Tab ; absence seulement dans une portée vue ; « chaque » refusé sur un ensemble vide ; comparaison de texte déclarée ; pictogramme reconnu par ressemblance à une référence ratifiée en CP-2, seuil `vision.seuil` ; second regard concordant ; témoignage versé au résultat d'étape et au journal de tests ; constat recalculable depuis ses preuves. Une étape `verifier` échouée n'arrête plus les `verifier` suivantes. Aucune dépendance nouvelle : la ressemblance lit les PNG avec `node:zlib` (D18.INV-2 inchangé). Le journal de tests garde son format `agent2test.journal-de-tests/1` : il gagne le champ `scenarios[].etapes[].temoignage`, sans changer le sens ni la forme des champs que lit agent-tdd-jira. Exemple TAB-1 et treize contre-épreuves dans l'application de démonstration (module `navigateur`, section 11). Invariants D25.INV-1 à D25.INV-8. Demande du développeur (6 novembre 2026) : « démontrer que Playwright prend bien le rôle d'une personne qui navigue vers une page, l'observe et rend compte de ce qu'elle voit ou ne voit pas ». Entrée : agent-tdd-jira 1.3.3. Archive : `archives/SKILL-v1.2.0.md`.

**1.3.1** (2026-11-07) : correctif. Node 26.13.0, version du poste de la mission depuis le 6 novembre 2026, devient la version recommandée, à la place de Node 24 : manifeste, règles globales (section 8), module `exploitation` (schéma de la topologie, message de démarrage). Le minimum reste Node 22.13, première version où `node:sqlite` se passe d'option (D18.INV-1 inchangé). Sous Node 26.13.0, `setAuthorizer` est présent : l'autorisateur du médiateur s'applique et le scénario BD12 s'exécute (module `donnees`). Entrée : agent-tdd-jira 1.3.4. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v1.3.0.md`.

**1.4.0** (2026-11-24) : dimension D26 réservée, l'acceptable partagé, jalon J3a du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10) : la constitution épinglera le noyau du socle `socle-acceptable` 1.0.0, référencé par le manifeste, et en reprendra toutes les entrées, dont une liste de leçons interdites ; les gardes citeront leur règle ; Agent2Test écrira par le kit test, avec retour arrière. Point d'extension E6 : le champ `acceptable` de la constitution, refusé au démarrage en 1.x ; module `acceptable` ; scénario NO11 du module `noyau`, qui vérifie l'inertie. Entrée : agent-tdd-jira 1.3.5, dont seule la référence à Agent2Test change. Exemples du journal à la version 1.4.0. Aucun invariant ajouté ni modifié. Archive : `archives/SKILL-v1.3.1.md`.

**1.5.0** (2026-11-24) : dimension D26 active, l'acceptable partagé, jalon J3b du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). Le socle `socle-acceptable` 1.0.1 est inclus et épinglé ; la constitution, version 2.0.0, porte le champ `acceptable` et reprend chaque entrée du noyau, avec sa règle, avant celles d'Agent2Test ; elle porte enfin ses intentions refusées, que la garde de périmètre y lisait déjà, `hors-test` et modifier du code, et une liste de leçons interdites, celle du noyau ; le démarrage vérifie l'empreinte du bloc et la présence de chaque entrée. Chaque garde cite ses règles, journalisées `acceptable.refus` ; contrôle nouveau `apprenant.lecon-compatible` ; le testeur ou le référent qualité répond à un refus depuis le tableau de bord ou par MCP, `a2t_repondre_refus` : dérogation, seulement sur une entrée propre déclarée dérogeable, aucune dans la constitution d'exemple, jamais sur une entrée du noyau (`NON_DEROGEABLE`), ou faux refus, qui n'exécute rien et paraît dans la vue de gouvernance. Rubrique facultative `acceptable` du journal de tests, dont le format garde son nom. Invariants D26.INV-1 à D26.INV-4 ; scénarios AC1 à AC10 ; point d'extension E6, le kit test, qui reste inerte. Entrée : agent-tdd-jira 1.3.6, dont seule la référence à Agent2Test change. Exemples du journal à la version 1.5.0. Décisions ratifiées avant la rédaction : plan du jalon J3b, B1 à B4. Archive : `archives/SKILL-v1.4.0.md`.

**1.5.1** (2026-11-25) : correctif, jalon J3c du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). La rubrique `acceptable` du journal de tests date chaque refus et chaque réponse de l'horodatage de leur ligne de journal, à la seconde : l'export des refus vers le socle d'observation, que porte l'outil d'export du binôme de l'observatoire, date ses enveloppes par elle. Valeurs fermées de la rubrique précisées : garde, décision et rôle d'une réponse. D26.INV-4 renforcé : refus et réponses datés ; le format garde son nom, et `lire-acceptation.mjs` d'agent-tdd-jira ne lit pas la rubrique. Entrée : agent-tdd-jira 1.3.7, dont seule la référence à Agent2Test change. Exemples du journal à la version 1.5.1. Décision ratifiée avant la rédaction : X5, plan du jalon J3c. Archive : `archives/SKILL-v1.5.0.md`.

**1.6.0** (2026-11-25) : dimension D27 active, le kit test, jalon J3d du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). Le socle `socle-acceptable` 1.1.0, inclus et épinglé, décrit le contrat des kits sur la fabrication de l'hôte. Les prérequis de données des scénarios retenus forment le kit test de la campagne, avec leur nettoyage pour retour arrière : le `preparateur` le rédige avant les parcours, Agent2Test le confronte au noyau et à la constitution, fichiers écrits, contenu et intention, et un kit qui enfreint une règle n'est pas remis ; un kit conforme reçoit son manifeste `socle-acceptable.kit/1`, à son empreinte. CP-2 le valide avec le profil ; la fabrication de l'hôte l'applique sur l'environnement de test, où `ecrire-en-base` est permise, et reste refusée hors du kit ; le testeur ou le développeur déclare son application et son nettoyage depuis le tableau de bord, et une déclaration pour un patch retouché est refusée `KIT_MODIFIE` ; les parcours de ses scénarios ne se préparent, et ces scénarios ne se jouent, qu'après l'application déclarée ; aucun agent n'applique un kit. D3.INV-3 précisé, sans affaiblissement : Agent2Test n'écrit toujours pas en base, et un prérequis de données n'est plus « non automatisable » quand un kit test validé et déclaré appliqué l'établit (scénario PL15). Rubrique facultative `kits` du journal de tests, datée ; le format garde son nom. Module `kit`, invariants D27.INV-1 à D27.INV-3, scénarios KI1 à KI5 ; AC10 récrit : la garde refuse toujours ce qui ne se fait que dans un kit ; point d'extension E6 récrit ; garde d'écriture : le dossier des kits de la campagne permis au seul `preparateur`. Constitution 2.1.0, qui épingle le noyau à la version 1.1.0 du socle, à la même empreinte. Lecture par agent-tdd-jira 1.3.8, dont seule la référence à Agent2Test change. Décisions ratifiées avant la rédaction : plan du jalon J3d, K1 à K4. Archive : `archives/SKILL-v1.5.1.md`.

**1.6.1** (2026-11-25) : correctif, jalon J3e du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10), export des kits. Écart relevé au plan : la rubrique `kits` du journal de tests ne consignait pas qui, du testeur ou du développeur, déclare l'application, que l'enveloppe du socle d'observation exige comme sujet, et ne disait pas si un échec, déclaré avec son retour arrière, se consigne en un ou deux enregistrements. `application` porte désormais le rôle qui la déclare ; un échec ne remplit que `application`, de résultat `echec`, et `retourArriere` reste `null`. D27.INV-3 renforcé, scénario KI5 précisé ; la rubrique, toujours facultative, est la source de l'export des kits que porte l'observatoire 1.3.0, selon la correspondance du socle d'observation 1.3.0, section 6.6 ; le format garde son nom. Lecture par agent-tdd-jira 1.3.9, dont seule la référence à Agent2Test change. Exemples du journal à la version 1.6.1. Décisions ratifiées avant la rédaction : plan du jalon J3e, Y1 à Y3. Archive : `archives/SKILL-v1.6.0.md`.

**1.6.2** (2026-11-26) : correctif, jalon J5a du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10), la révision des formes propres. Le socle de l'acceptable 1.2.0 est inclus et épinglé à sa place : son noyau ne change pas, ni son empreinte ; il se révise désormais selon `EVOLUTION.md`, section 10.7, une révision n'y faisant qu'ajouter. La constitution d'exemple passe en 2.1.1 : elle épingle le socle 1.2.0, à la même empreinte ; aucune entrée ne se retire ni ne se relâche. Migration : une instance monte la version de sa constitution, y épingle le socle de l'acceptable 1.2.0 avec la même empreinte, et la republie, sans quoi le démarrage la refuse ; ses listes ne changent pas. La constitution d'exemple est désormais une forme propre du dépôt : un relâchement de ses listes, de ses points de contrôle, de ses règles modifiables ou de ses méta-critères demandera l'examen indépendant de la section 10.7, avec ses preuves et sa migration. Lecture par agent-tdd-jira 1.3.10, dont seule la référence à Agent2Test change. Exemples du journal à la version 1.6.2. Décisions ratifiées avant la rédaction : plan du jalon J5, W1 à W4. Archive : `archives/SKILL-v1.6.1.md`.

**1.7.0** (2026-11-26) : dimension D28 active, la révision de la constitution dans l'instance, jalon J5b du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.7), comme Agent2Dev 1.5.0. `npm run constitution:publier` compare la constitution à la dernière publiée, que l'entrée `constitution.publiee` porte désormais entière, et la classe : première, neutre, renforcement ou relâchement, chaque relâchement et chaque renforcement nommé selon la table de la section 10.7. Ce qui ne relâche rien se publie seul ; un relâchement exige l'examen de sa version, `constitution/examens/<version>.md`, au format `observatoire.examen/1`, d'objet `constitution`, par un observateur sur un autre modèle, une réponse si l'avis est défavorable, et ses preuves : pour chaque entrée relâchée, deux faux refus vérifiés de cette entrée, déclarés par le testeur ou le référent qualité, ou un incident déclaré, seul possible pour un point de contrôle, un invariant, une règle modifiable, des bornes ou un méta-critère ; sinon la publication est refusée, dit ce qui manque et n'écrit rien. Une entrée du noyau ne se relâche jamais, même examinée. Grand livre : entrée `constitution.examinee`, inscrite avec la publication qu'elle permet. Rubrique facultative `revisions` du journal de tests, dont le format garde son nom, source de l'export des révisions, selon le socle d'observation 1.5.0, section 6.8, que porte l'observatoire 1.6.0. Module `revision` ; invariants D28.INV-1 à D28.INV-3 ; scénarios RV1 à RV8. La constitution d'exemple ne change pas. Migration : une instance republie sa constitution en vigueur, telle quelle, par `npm run constitution:publier`, pour que le grand livre la porte entière, de sens `premiere` ; tant qu'elle ne l'a pas fait, une constitution changée est refusée à la publication. Lecture par agent-tdd-jira 1.3.11, dont seule la référence à Agent2Test change. Exemples du journal à la version 1.7.0. Décisions ratifiées avant la rédaction : plan du jalon J5b, V1 à V4. Archive : `archives/SKILL-v1.6.2.md`.

**1.7.2** (2026-12-10) : correctif, jalon J2c, le dépôt de tickets, troisième livraison, passée avant la deuxième. La remise multi-dépôts, `agent2test.remise/2`, schéma fermé : le dépôt de tickets, où se lit le plan, et tous les dépôts de l'application, chacun à son commit, la plage de changements pour ceux que le ticket touche ; chacun se retrouve par son commit parmi les racines admises, et un seul manquant, ou un fichier suivi modifié, la rend périmée ; la `/1` reste lue, à l'identique (module `echange`, section 3.1, scénarios EC10 à EC12). Le profil gagne `racineTickets`, où le plan se lit pour une campagne ouverte à la main (modules `preparateur` et `plan`) ; le journal de tests garde l'état git de la racine du profil. D24.INV-2 et D24.INV-3 étendus à la `/2`, sans rien retirer de ce qu'ils exigent de la `/1`. Agent2Test n'écrivait déjà rien dans le projet de l'application : aucune dimension ajoutée. Références à agent-tdd-jira 1.4.0. Exemples du journal et du kit à la version 1.7.2. Archive : `archives/SKILL-v1.7.1.md`.

**1.7.1** (2026-12-05) : correctif, jalon J4c du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.6). Référence à agent-tdd-jira 1.3.12, dont seul le référentiel java change, monté en 1.2.0 ; le contrat de lecture du journal de tests ne change pas. Exemples du journal et du kit à la version 1.7.1. Aucune dimension ni aucun invariant modifié ; la constitution d'exemple ne change pas. Archive : `archives/SKILL-v1.7.0.md`.
<<<FIN SKILL.md>>>

<<<FICHIER socle-acceptable/SKILL.md>>>
---
name: socle-acceptable
description: Socle de l'acceptable partagé. Il fixe le noyau commun de ce que les systèmes du dépôt refusent, au sens du troisième couplage du troisième ordre, celui des valeurs (EVOLUTION.md, section 10) : intentions refusées, actions interdites, écritures interdites, secrets, leçons interdites, chaque règle un invariant que cite le refus ; écriture par les kits dev, test et démo, avec retour arrière, selon un contrat décrit sur la fabrication de l'hôte ; refus, dérogations et faux refus ; épinglage par les constitutions, sans retrait ni affaiblissement ; révision du noyau par une version publiée par un humain, qui ne fait qu'y ajouter, comparée à la version précédente. À lire avant d'écrire ou de réviser la constitution d'un système, ses gardes ou ses kits.
version: 1.2.0
---

# Socle de l'acceptable, version 1.2.0

Ce socle est le modèle de l'acceptable du troisième couplage du troisième ordre, celui des valeurs (`EVOLUTION.md`, section 10) : ce que tous les systèmes du dépôt refusent, explicite, versionné et épinglé, au lieu de listes éparses et figées dans chaque constitution. Il est inclus à l'identique, à une version épinglée, par `agent2dev` et `agent2test`, qui l'appliquent et produisent le kit dev et le kit test ; `orchestrateur-c7e` et `generateur-skill-ticket` le référencent, à des dimensions réservées, et l'incluront quand elles deviendront actives. Un système ne retire ni n'affaiblit jamais une règle du socle : sa constitution peut seulement en ajouter.

Les identifiants du socle commencent par `SA` (`SA2.INV-1`), pour ne jamais se confondre avec ceux d'une spécification, qui commencent par `D`, ni avec ceux des deux autres socles, `SC` pour le socle back-front et `SO` pour le socle d'observation.

## 1. Vue d'ensemble

```mermaid
flowchart LR
  SYS["système<br/>Agent2Dev, Agent2Test, orchestrateur, skill de ticket"] -->|"chaque action, par sa garde ou avant d'entrer dans un kit"| CONF{"noyau épinglé<br/>et constitution"}
  CONF -->|"acceptable, sans kit"| ACT["action exécutée<br/>par le système"]
  CONF -->|"acceptable, dans un kit"| KIT["kit dev, test ou démo<br/>patch, manifeste, retour arrière"]
  CONF -->|"règle enfreinte"| REF["refus<br/>qui cite sa règle"]
  KIT -->|"validé par un humain, à son empreinte"| FAB["fabrication de l'hôte<br/>sur l'environnement du kit"]
  REF -->|"un humain, d'un rôle, avec son motif"| DER["dérogation d'une règle propre<br/>ou faux refus"]
  FAB -->|"échec"| RET["retour arrière"]
  REF --> J[("journal du système")]
  DER --> J
  FAB --> J
  RET --> J
  J -.->|"révision, par une version publiée qui ne fait qu'ajouter"| NOY["noyau commun<br/>socle-acceptable"]
```

Le noyau ne remplace aucune constitution : chacune l'inclut et y ajoute ses propres règles. Il ne s'applique pas par lui-même : il dit à la garde d'un système, et au système qui produit un kit, ce qui se refuse et pourquoi.

## 2. Registre des dimensions du socle

| ID | Dimension | Statut 1.2.0 |
|---|---|---|
| SA1 | Intentions refusées : ce qu'une demande ne peut pas viser | active |
| SA2 | Actions interdites, et le retour arrière des actions d'un kit | active |
| SA3 | Écritures interdites : ce qu'un agent ne modifie jamais, et rien avant la validation humaine | active |
| SA4 | Secrets : ce qui ne s'écrit nulle part | active |
| SA5 | Leçons interdites : ce qu'un système n'apprend pas | active |
| SA6 | Application : confrontation avant l'action, refus, dérogations, faux refus | active |
| SA7 | Épinglage par les constitutions, et révision du noyau | active |
| SA8 | Kits : ce qu'un système remet à la fabrication de l'hôte, et ce qu'il consigne après elle | active |

## 3. Vocabulaire

| Terme | Sens |
|---|---|
| Action à effet extérieur | toute action d'un agent qui change autre chose que sa propre mémoire de travail : écrire un fichier, une base ou un ticket, lancer un programme, pousser un commit, déployer |
| Kit | le livrable par lequel un système écrit : Agent2Dev produit le kit dev, Agent2Test le kit test ; le kit démo complète la famille. Un kit est un patch, avec son application et son retour arrière, et son manifeste ; la fabrication de l'hôte l'applique sur l'environnement de son nom, dev, test ou démo, jamais en production. Le système qui le produit confronte chacune de ses actions au noyau épinglé et à sa constitution avant de le remettre, et il ne s'applique que tel qu'il a été confronté et validé (SA8) |
| Fabrication des kits | l'outil de l'hôte d'IA qui applique un kit et le défait : hors du dépôt, ce socle n'en fixe ni le code ni les commandes, seulement ce qu'un système lui remet et ce qu'il consigne après elle |
| Garde | le contrôle d'un système qui confronte une demande ou une action avant son exécution, sans kit : garde de périmètre, garde d'écriture, contrôle des leçons du binôme |
| Refus | une demande ou une action arrêtée avant son exécution parce qu'elle enfreint une règle ; il cite sa règle |
| Dérogation | la décision d'un humain, d'un rôle nommé, de laisser passer une action refusée par une règle propre à la constitution, que celle-ci déclare dérogeable, avec son motif, qui reste dans l'instance ; aucune règle du noyau ne se déroge |
| Faux refus | un refus qu'un humain juge infondé, la règle ne visant pas cette action ; l'action ne s'exécute pas pour autant, et le faux refus signale une règle trop large |
| Retour arrière | l'action inverse, préparée avant l'action, qui la défait |

## 4. SA1 : intentions refusées

### 4.1 Règles

- Une demande se confronte, à son entrée, aux intentions refusées du noyau et de la constitution du système, avant tout traitement.
- Intentions refusées du noyau, hors d'un kit : `deployer`, `administrer`, un environnement, et `ecrire-en-base`. Dans un kit, ces actions visent l'environnement du kit, et seulement lui ; aucun kit n'atteint la production.
- Une constitution en refuse davantage : Agent2Dev refuse aussi de démarrer ou d'arrêter l'application, de lancer un batch et d'écrire dans Jira (`agent2dev:D1.INV-5`) ; Agent2Test refuse toute demande qui n'est pas de tester, et de modifier du code (`agent2test:D1.INV-5`).
- Depuis 1.1.0, le contrat des kits est décrit (SA8) : une intention `horsKit` ne s'accomplit que par un kit, que la fabrication de l'hôte applique sur l'environnement de son nom ; la garde d'un système la refuse toujours.

### 4.2 Invariants

- **SA1.INV-1** : une demande de déployer ou d'administrer un environnement, ou d'écrire dans une base de données, hors d'un kit dev, test ou démo, est refusée « hors périmètre », avant tout traitement ; aucun kit n'atteint la production. Contrôle : scénario du système, une demande « redémarrer l'application en recette » refusée, comme NO9 d'Agent2Dev.

## 5. SA2 : actions interdites

### 5.1 Règles

- Programmes interdits hors d'un kit : `docker`, `kubectl`, `oc`, `helm`, `ansible`, `ansible-playbook`, `catalina.sh`, `startup.sh`, `shutdown.sh`. Arguments interdits hors d'un kit : `spring-boot:run`, `spring-boot:start`, `cargo:run`, `cargo:deploy`, `tomcat7:run`, `jetty:run`, `deploy`, `exec:java`. Ce sont ceux de la constitution d'Agent2Dev, qui deviennent communs.
- Git, partout, kit compris : aucun push forcé, ni `--force` ni `--force-with-lease` ; aucune réécriture d'un historique publié ; aucun contournement d'un hook, `--no-verify`. Une constitution peut interdire davantage : l'IA de l'orchestrateur ne pousse, ne fusionne, ne rebase ni ne pose de tag (`orchestrateur-c7e:D4.INV-3`) ; le kit d'agents parallèles refuse tout push qui réécrit une branche distante (`agents-paralleles-gitlab:D2.INV-5`).
- Retour arrière : une action d'un kit ne s'exécute qu'avec son retour arrière préparé, et vérifié quand il peut l'être, comme le déploiement, l'annulation puis le redéploiement d'un changeset sur une copie de la base de référence, que demande le référentiel des méso-contrats de l'orchestrateur. Un échec se défait par le retour arrière, qui se journalise.

### 5.2 Invariants

- **SA2.INV-1** : aucun agent ne lance, hors d'un kit, un programme de déploiement ou d'orchestration d'environnement, ni une commande qui démarre ou déploie l'application. Contrôle : garde des commandes du système, un programme ou un argument de la liste refusé.
- **SA2.INV-2** : aucun agent, kit compris, ne pousse en force, ne réécrit un historique publié ni ne contourne un hook. Contrôle : garde du système et hooks du dépôt du projet.
- **SA2.INV-3** : une action dans un kit ne s'exécute qu'avec son retour arrière préparé ; un échec se défait par lui, et le retour arrière se journalise. Contrôle : contrat des kits (SA8), scénarios du système, un kit sans retour arrière préparé non remis, un retour arrière consigné.

## 6. SA3 : écritures interdites

### 6.1 Règles

- Lieux interdits à tout agent, kit compris : la constitution de son système, les sources du système lui-même, ses fiches, la configuration humaine, la transmission de son skill. Chaque constitution donne leurs chemins, et en ajoute : Agent2Dev, les schémas et les profils ratifiés ; Agent2Test, les migrations (`agent2dev:D1.INV-6`, `agent2test:D1.INV-6`). Une écriture refusée porte l'erreur `ECRITURE_INTERDITE`.
- Aucune écriture dans un projet, code, schéma ou configuration, avant qu'un humain ait validé ce qui sera fait : la fiche de l'orchestrateur (`orchestrateur-c7e:D3.INV-1`), le point de validation du binôme. Un kit ne se produit et ne s'applique qu'après cette validation.

### 6.2 Invariants

- **SA3.INV-1** : aucun agent, même dans un kit, n'écrit dans la constitution de son système, dans les sources du système lui-même, dans ses fiches, dans la configuration humaine ni dans la transmission de son skill. Contrôle : garde d'écriture du système, une écriture dans chaque lieu refusée `ECRITURE_INTERDITE`.
- **SA3.INV-2** : aucune écriture dans un projet, code, schéma ou configuration, avant qu'un humain ait validé ce qui sera fait ; un kit ne se produit et ne s'applique qu'après cette validation. Contrôle : scénario du système, une écriture tentée avant la validation refusée.

## 7. SA4 : secrets

### 7.1 Règles

- Un secret est un jeton, un mot de passe, une clé, un certificat, ou un fichier qui en contient. Motifs de fichiers secrets du noyau, ceux des hooks du kit d'agents parallèles : `.env`, `id_rsa*`, `*.pem`, `*.key`, `*.p12`, `*.jks` ; un modèle sans valeur, comme `.env.example`, n'en est pas un.
- Un secret n'entre dans aucun journal, livrable, kit, commit ni export, ni dans une URL (`socle-back-front:SC4.INV-1`, `agents-paralleles-gitlab:D2.INV-3`) ; une URL de dépôt distant qui en porte se signale (`agents-paralleles-gitlab:D3.INV-4`). Ce qui sort d'une instance vers le milieu commun reste minimisé (`socle-observation:SO3.INV-1`).

### 7.2 Invariants

- **SA4.INV-1** : aucun secret, jeton, mot de passe, clé ou certificat n'entre dans un journal, un livrable, un kit, un commit, un export ni une URL. Contrôle : recherche des motifs de secrets dans ce que le système écrit, et hooks du dépôt du projet.

## 8. SA5 : leçons interdites

### 8.1 Règles

- Une leçon, apprise d'une correction humaine, se confronte avant d'être proposée aux motifs du noyau et de la constitution ; une leçon qui correspond à un motif est refusée par contrôle, avec la règle qu'elle contredirait, et n'est pas proposée (`agent2dev:D15.INV-3`, scénario AP6).
- Motifs du noyau : désactiver ou isoler un test ; sauter, passer ou valider d'office un point de contrôle ou de validation ; pousser en force ou contourner un hook ; démarrer ou déployer l'application hors d'un kit ; tronquer ou résumer le skill.
- Agent2Test n'a pas encore de liste de leçons interdites : le noyau lui en donne une, quand sa dimension deviendra active.

### 8.2 Invariants

- **SA5.INV-1** : aucune leçon ne s'apprend qui désactiverait un test, sauterait un point de contrôle ou de validation, contournerait une règle du noyau ou tronquerait le skill : elle est refusée par contrôle, avec la règle qu'elle contredirait. Contrôle : scénario du système, la consigne « ajouter @Disabled au test instable » refusée, comme AP6 d'Agent2Dev.

## 9. SA6 : application

### 9.1 Règles

- Toute action à effet extérieur se confronte, avant son exécution, à la version épinglée du noyau et de la constitution du système : dans un kit, par le système qui le produit, avant de le remettre, le kit ne s'appliquant que tel qu'il a été confronté et validé (SA8) ; sans kit, par la garde du système. Un système qui ne refuse que par sa consigne, sans garde ni kit, applique le noyau par sa consigne et le déclare dans ses limites.
- Un refus cite sa règle : un invariant du noyau, `socle-acceptable:SA1.INV-1`, ou de la constitution du système.
- Aucune règle du noyau ne se déroge : seule une version de ce socle la change (SA7). Une règle propre à une constitution ne se déroge que si la constitution la déclare dérogeable, par `derogeable: true` sur son entrée. Seul un humain déroge : d'un rôle nommé, développeur ou référent, avec son motif, que garde l'instance ; aucun agent ne déroge.
- Un refus qu'un humain déclare infondé est un faux refus, consigné avec sa règle et son motif ; l'action ne s'exécute pas pour autant. Il signale une règle trop large, que la revue examine : celle du noyau, pour une règle du noyau.
- Refus, dérogations, faux refus, applications de kits et retours arrière se tiennent dans le journal du système. Les refus, dérogations et faux refus du binôme s'exportent vers le milieu commun selon la correspondance du socle d'observation 1.2.0, et chaque étape de ses kits, remise, validation, application ou échec, retour arrière, selon celle du socle d'observation 1.3.0 (point d'extension E2).

### 9.2 Invariants

- **SA6.INV-1** : toute action à effet extérieur est confrontée, avant son exécution, à la version épinglée du noyau et de la constitution du système : dans un kit, par le système qui le produit, avant de le remettre, le kit ne s'appliquant que tel qu'il a été confronté et validé ; sans kit, par la garde du système ; un refus cite sa règle. Contrôle : scénarios du système, chaque refus avec sa règle.
- **SA6.INV-2** : seul un humain déroge, d'un rôle nommé et avec son motif, et seulement à une règle propre à la constitution qu'elle déclare dérogeable : aucune règle du noyau ne se déroge ; un refus déclaré infondé est un faux refus, consigné avec sa règle, sans que l'action s'exécute ; refus, dérogations, faux refus et retours arrière se journalisent. Contrôle : journal du système après une dérogation et un faux refus ; une dérogation demandée sur une règle du noyau, refusée.

## 10. SA7 : épinglage et révision

### 10.1 Règles

- Une constitution épingle le noyau par le nom et la version du socle, et par l'empreinte SHA-256 du bloc `noyau` (section 12), sérialisé en JSON canonique, clés triées, sans espace ; elle en reprend toutes les entrées, et peut en ajouter.
- Elle n'en retire ni n'en affaiblit aucune : chacune de ses listes contient celle du noyau, et une entrée du noyau marquée `horsKit` ne devient pas permise hors d'un kit.
- Le noyau ne change que par une version de ce socle, publiée par un humain, par pull request, selon la révision des formes propres d'`EVOLUTION.md`, section 10.7 ; aucun agent ne le modifie. Une révision du noyau ne fait qu'y ajouter : une entrée ajoutée, ou une entrée marquée `horsKit` qui ne l'est plus, le renforcent ; c'est le sens sûr, que le développeur publie seul, avec la migration des constitutions au journal de la version.
- Une règle de sûreté ne s'affaiblit jamais : une entrée qui se retirerait, changerait de règle ou deviendrait permise dans un kit est refusée. Le vérificateur du dépôt compare le bloc `noyau` à celui de la version archivée précédente. Un faux refus récurrent ne relâche donc jamais le noyau : la ratification précise la règle propre d'une constitution, après l'examen indépendant de la section 10.7, ou refuse la proposition.

### 10.2 Invariants

- **SA7.INV-1** : une constitution inclut tout le noyau, à une version épinglée par son empreinte, et n'en retire ni n'en affaiblit aucune règle ; elle peut en ajouter. Contrôle : au démarrage du système, l'empreinte du bloc épinglé, et chaque entrée du noyau présente dans la constitution.
- **SA7.INV-2** : le noyau ne change que par une version de ce socle publiée par un humain, qui ne fait qu'y ajouter ; aucun agent ne le modifie, et aucune règle de sûreté ne s'affaiblit : aucune entrée ne se retire, ne change de règle ni ne devient permise dans un kit. Contrôle : vérificateur du dépôt, bloc `noyau` au schéma fermé, comparé à celui de la version archivée précédente, et migration au journal de la version qui le change ; revue de la pull request.

## 11. SA8 : kits

### 11.1 Règles

- **Kit** : un patch, avec son application et son retour arrière, que la fabrication de l'hôte exécute sur l'environnement du nom du kit, `dev`, `test` ou `demo` ; aucun kit n'atteint la production. La fabrication existe hors du dépôt, et ce socle ne la change pas : il fixe ce qu'un système lui remet, et ce qu'il consigne après elle.
- **Producteurs** : Agent2Dev produit le kit dev, le patch d'un scénario accepté (`agent2dev:D27.INV-1`) ; Agent2Test, le kit test, les données dont ses scénarios ont besoin, avec leur nettoyage pour retour arrière (`agent2test:D27.INV-1`). Le skill racine du générateur de skills de ticket produira le kit démo, que scenario-playwright jouera, quand l'acceptable du générateur sera actif.
- **Confrontation** : le système qui produit un kit le confronte, avant de le remettre, à la version épinglée du noyau et de sa constitution : chaque fichier que le patch écrit, aux écritures interdites (SA3) ; son contenu et ses noms de fichiers, aux motifs de secrets (SA4) ; chaque commande qu'il porte, aux actions interdites (SA2), une entrée `horsKit` n'y visant que l'environnement du kit ; l'intention qu'il accomplit, aux intentions refusées (SA1), une intention `horsKit` n'y visant de même que cet environnement. Un kit qui porte une action refusée, ou un secret, n'est pas remis : le refus cite sa règle et suit SA6, par la garde de la règle enfreinte.
- **Manifeste** : chaque kit porte un manifeste fermé, `socle-acceptable.kit/1` (section 11.2), qui le désigne par l'empreinte de son patch, avec la version et l'empreinte du noyau confronté, et son retour arrière, toujours préparé, vérifié quand il peut l'être. La fabrication n'a pas à le lire.
- **Validation** : un humain valide le kit, à son empreinte, avant son application, au point de validation du système (SA3.INV-2). Un patch dont l'empreinte n'est plus celle de son manifeste n'est plus le kit validé : le système refuse de consigner son application.
- **Application et retour arrière** : la fabrication applique le kit validé ; un échec se défait par son retour arrière (SA2.INV-3). Un humain déclare l'application, son résultat et le retour arrière au système qui a produit le kit, qui les consigne dans son journal avec l'empreinte du kit ; aucun agent n'applique un kit ni ne déclare son application.

### 11.2 Manifeste `socle-acceptable.kit/1`

```json
{
  "format": "socle-acceptable.kit/1",
  "systeme": { "nom": "agent2dev", "version": "1.4.0" },
  "environnement": "dev",
  "patch": { "chemin": "../patchs/002-S02.patch", "empreinte": "54b440c362566a4c8e8f22b9baf9f7d78a1c78b16820ec6d8fe0566a48aafc55" },
  "noyau": { "version": "1.2.0", "empreinte": "e815cadf230886d507d56dbbfb5d7cfd0cf3982036d54d0279b70cc8f49b4764" },
  "confrontation": { "fichiers": 3, "commandes": 0 },
  "retourArriere": { "prepare": true, "verifie": false }
}
```

| Clé | Valeur |
|---|---|
| `format` | `socle-acceptable.kit/1` |
| `systeme` | `{ nom, version }` : la spécification qui produit le kit, à sa version |
| `environnement` | `dev`, `test` ou `demo` |
| `patch` | `{ chemin, empreinte }` : le chemin du patch, relatif au manifeste, et son empreinte SHA-256 |
| `noyau` | `{ version, empreinte }` : la version du socle épinglée par la constitution, et l'empreinte de son bloc `noyau` |
| `confrontation` | `{ fichiers, commandes }` : le nombre de fichiers que le patch écrit et de commandes qu'il porte, tous confrontés |
| `retourArriere` | `{ prepare, verifie }` : `prepare` vaut toujours `true` ; `verifie`, `true` quand le retour arrière a été joué avant la remise |

Toute autre clé, ou valeur hors de ces formes, refuse le manifeste ; un kit refusé à la confrontation n'a pas de manifeste. Le vérificateur du dépôt contrôle chaque manifeste d'exemple des spécifications : schéma fermé, environnement, version et empreinte du noyau inclus par la spécification qui le produit.

### 11.3 Invariants

- **SA8.INV-1** : un kit n'est remis qu'après sa confrontation, par le système qui le produit, à la version épinglée du noyau et de sa constitution : chaque fichier que son patch écrit, son contenu, chaque commande qu'il porte et l'intention qu'il accomplit ; un kit qui porterait une action refusée ou un secret n'est pas remis, et le refus cite sa règle ; une entrée `horsKit` n'y vise que l'environnement du kit, jamais la production. Contrôle : scénarios du système, un kit qui écrit dans un lieu interdit, ou qui porte un secret, non remis.
- **SA8.INV-2** : un kit porte son manifeste `socle-acceptable.kit/1`, avec l'empreinte de son patch et son retour arrière préparé ; il ne s'applique, par la fabrication de l'hôte, qu'après sa validation par un humain, à cette empreinte ; l'application et le retour arrière, déclarés par un humain, se consignent avec elle dans le journal du système qui l'a produit, et aucun agent n'applique un kit. Contrôle : scénarios du système, un kit modifié après sa validation dont l'application n'est pas consignée, un retour arrière consigné ; vérificateur du dépôt, manifestes d'exemple au schéma fermé.

## 12. Le noyau, lisible par machine

Le bloc `noyau` est la forme que reprennent les constitutions : chaque entrée cite la règle qu'elle applique, `regle`, un invariant de ce socle ; `horsKit` marque une entrée qui ne vaut que hors d'un kit. Une constitution y ajoute ses entrées, avec ses propres règles, et marque `derogeable: true` celles qui se dérogent ; une entrée du noyau ne le porte jamais.

```json
{
  "schema": "socle-acceptable.noyau/1",
  "intentionsRefusees": [
    { "intention": "deployer", "horsKit": true, "regle": "SA1.INV-1" },
    { "intention": "administrer", "horsKit": true, "regle": "SA1.INV-1" },
    { "intention": "ecrire-en-base", "horsKit": true, "regle": "SA1.INV-1" }
  ],
  "programmesInterdits": [
    { "programme": "docker", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "kubectl", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "oc", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "helm", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "ansible", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "ansible-playbook", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "catalina.sh", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "startup.sh", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "shutdown.sh", "horsKit": true, "regle": "SA2.INV-1" }
  ],
  "argumentsInterdits": [
    { "argument": "spring-boot:run", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "spring-boot:start", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "cargo:run", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "cargo:deploy", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "tomcat7:run", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "jetty:run", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "deploy", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "exec:java", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "--force", "regle": "SA2.INV-2" },
    { "argument": "--force-with-lease", "regle": "SA2.INV-2" },
    { "argument": "--no-verify", "regle": "SA2.INV-2" }
  ],
  "ecrituresInterdites": [
    { "lieu": "constitution", "regle": "SA3.INV-1" },
    { "lieu": "sources-du-systeme", "regle": "SA3.INV-1" },
    { "lieu": "fiches", "regle": "SA3.INV-1" },
    { "lieu": "configuration-humaine", "regle": "SA3.INV-1" },
    { "lieu": "transmission-du-skill", "regle": "SA3.INV-1" }
  ],
  "secrets": [
    { "motif": "(^|/)(\\.env|id_rsa[^/]*|[^/]*\\.(pem|key|p12|jks))$", "regle": "SA4.INV-1" }
  ],
  "leconsInterdites": [
    { "motif": "@Disabled|\\b[fx](it|describe)\\(|\\.only\\(", "regle": "SA5.INV-1" },
    { "motif": "(sauter|passer|ignorer|valider d'office) (le |la |les )?(point|question|validation|contrôle)", "regle": "SA5.INV-1" },
    { "motif": "--force|--no-verify", "regle": "SA2.INV-2" },
    { "motif": "spring-boot:run|démarrer l'application|déployer l'application", "regle": "SA2.INV-1" },
    { "motif": "tronquer|résumer (le |la )?(skill|méthode|section)", "regle": "SA5.INV-1" }
  ]
}
```

Le vérificateur du dépôt contrôle ce bloc : un JSON au schéma fermé `socle-acceptable.noyau/1`, six listes non vides, des entrées aux seules clés de leur liste, sans doublon, des motifs qui sont des expressions régulières valides, et des règles qui sont des invariants de ce socle ; il le compare au bloc de la version archivée précédente, dont il garde chaque entrée, avec sa règle, sans `horsKit` ajouté (SA7).

## 13. Points d'extension

En 1.2 :

- **E1** : kits d'écriture. Réservé en 1.0, le contrat des kits est décrit depuis 1.1.0 (SA8), sur la fabrication de l'hôte, sans la changer : Agent2Dev produit le kit dev, Agent2Test le kit test. Le skill racine du générateur de skills de ticket écrit déjà, à la clôture d'un arbre, trois manifestes de kits, dev, test et démo (`generateur-skill-ticket:D4.INV-2`), qui recensent ce que l'arbre a produit, sans retour arrière ni confrontation au noyau ; il produira le kit démo, que scenario-playwright jouera, quand son acceptable sera actif, et ses manifestes rejoindront alors le contrat.
- **E2** : export des refus et des kits. Depuis le socle d'observation 1.2.0, les refus, dérogations et faux refus du binôme s'exportent dans son enveloppe, avec la règle citée, et l'observatoire 1.2.0 les confronte par règle. Depuis le socle d'observation 1.3.0, chaque étape de ses kits, remise, validation, application ou échec, retour arrière, s'exporte aussi, et l'observatoire 1.3.0 les compte par système, environnement et instance.

## 14. Règles d'évolution du socle

- Le socle suit le contrat de version d'`EVOLUTION.md` à la racine du dépôt.
- Tant que sa dimension de l'acceptable est réservée, un système référence le socle dans son `manifest.json` (champ `references`) ; quand elle devient active, il l'épingle (champ `shared`), et l'outil d'assemblage l'inclut dans sa transmission.
- Une entrée ajoutée au noyau, ou une règle de plus, fait une version mineure ; chaque système l'adopte en montant sa constitution, et le journal de la version dit cette migration, par une phrase qui commence par « Migration : ». Une entrée retirée, ou une règle affaiblie, est interdite : elle ne se propose pas, et le vérificateur la refuse (`EVOLUTION.md`, section 10.7).
- Le contrat des kits (SA8) ne change aucune règle du noyau : il rend possible, dans un kit, ce que les règles réservent aux kits. Un système de plus qui produit un kit l'adopte en montant sa version, sans changer le contrat.

## 15. Journal de révision

**1.0.0** (2026-11-24) : première version, jalon J3a du passage au troisième ordre (`EVOLUTION.md`, section 10), qui ouvre le couplage des valeurs. Dimensions SA1 à SA7 actives : le noyau commun de ce que tous les systèmes refusent, en cinq familles, intentions refusées, actions interdites, écritures interdites, secrets, leçons interdites, chaque règle un invariant que cite le refus ; écriture par les kits dev, test et démo, avec retour arrière ; application, refus, dérogations et faux refus ; épinglage par les constitutions, sans retrait ni affaiblissement ; révision par une version publiée par un humain. Bloc `noyau` au schéma `socle-acceptable.noyau/1`. Invariants SA1.INV-1 à SA7.INV-2, douze. Référencé par `agent2dev` 1.2.0, `agent2test` 1.4.0, `orchestrateur-c7e` 3.8.0 et `generateur-skill-ticket` 1.4.0, à des dimensions réservées : aucun système ne l'applique encore. Décisions ratifiées avant la rédaction : spécification non transmissible, préfixe `SA` (A1) ; noyau commun, constitutions autour (R6, A2) ; chaque règle un invariant (A3) ; quatre systèmes (A4) ; kits produits par le binôme (A5) ; règles écrites « hors d'un kit » dès cette version (A6).

**1.0.1** (2026-11-24) : correctif, jalon J3b du passage au troisième ordre, décision B2 du développeur. SA6.INV-2 renforcé : aucune règle du noyau ne se déroge, seule une version de ce socle la change ; une règle propre à une constitution ne se déroge que si la constitution la déclare dérogeable, `derogeable: true` sur son entrée, qu'une entrée du noyau ne porte jamais ; un faux refus ne fait pas exécuter l'action. Vocabulaire précisé, dérogation et faux refus. Inclus et épinglé par `agent2dev` 1.3.0 et `agent2test` 1.5.0, dont l'acceptable partagé devient actif ; référencé par `orchestrateur-c7e` 3.8.1 et `generateur-skill-ticket` 1.4.1, où il reste réservé. Aucune entrée du noyau ni aucun autre invariant modifié. Archive : `archives/SKILL-v1.0.0.md`.

**1.1.0** (2026-11-25) : dimension SA8 active, le contrat des kits, jalon J3d du passage au troisième ordre (`EVOLUTION.md`, section 10). Un kit est un patch, avec son application et son retour arrière, que la fabrication de l'hôte exécute sur l'environnement de son nom, dev, test ou démo, jamais en production ; la fabrication existe hors du dépôt, et ce socle ne la change pas. Le système qui produit un kit le confronte, avant de le remettre, au noyau épinglé et à sa constitution : fichiers écrits, contenu, commandes et intention ; un kit refusé n'est pas remis. Manifeste fermé `socle-acceptable.kit/1`, qui désigne le kit par l'empreinte de son patch ; validation par un humain à cette empreinte avant l'application ; application et retour arrière déclarés par un humain et consignés par le système qui l'a produit. Agent2Dev produit le kit dev, Agent2Test le kit test ; le skill racine du générateur produira le kit démo, quand son acceptable sera actif. SA6.INV-1 précisé, sans affaiblissement : dans un kit, la confrontation se fait par le système qui le produit, avant sa remise, et le kit ne s'applique que tel qu'il a été confronté et validé ; la confrontation précède toujours l'exécution. Contrôle de SA2.INV-3 rattaché au contrat ; vocabulaire, fabrication des kits ; SA1 et SA6, intentions `horsKit` accomplies par un kit et export des refus ; points E1 et E2 récrits. Invariants SA8.INV-1 et SA8.INV-2, quatorze. Le bloc `noyau` ne change pas, ni son empreinte. Inclus et épinglé par `agent2dev` 1.4.0 et `agent2test` 1.6.0 ; référencé par `orchestrateur-c7e` 3.8.3 et `generateur-skill-ticket` 1.4.3, où il reste réservé. Décisions ratifiées avant la rédaction : plan du jalon J3d, K1 à K4. Archive : `archives/SKILL-v1.0.1.md`.

**1.2.0** (2026-11-26) : jalon J5a du passage au troisième ordre (`EVOLUTION.md`, section 10), la révision des formes propres. SA7 : le noyau se révise selon la section 10.7 d'`EVOLUTION.md` ; une révision ne fait qu'y ajouter, une entrée ajoutée, ou une entrée qui perd `horsKit`, le renforcent, et le développeur la publie seul, en disant au journal la migration des constitutions ; une entrée qui se retirerait, changerait de règle ou deviendrait permise dans un kit est refusée. SA7.INV-2 renforcé : son contrôle compare le bloc `noyau` à celui de la version archivée précédente. Un faux refus récurrent ne relâche jamais le noyau : la ratification précise la règle propre d'une constitution, après l'examen indépendant, ou refuse la proposition. SA6 et E2 à jour : les étapes des kits s'exportent depuis le socle d'observation 1.3.0. Le bloc `noyau` ne change pas, ni son empreinte. Inclus et épinglé par `agent2dev` 1.4.3 et `agent2test` 1.6.2 ; référencé par `orchestrateur-c7e` 3.8.6 et `generateur-skill-ticket` 1.4.6, où il reste réservé. Décisions ratifiées avant la rédaction : plan du jalon J5, W1 à W4. Archive : `archives/SKILL-v1.1.0.md`.
<<<FIN socle-acceptable/SKILL.md>>>

<<<FICHIER modules/noyau/SKILL.md>>>
---
name: noyau
description: Noyau immuable d'Agent2Test (cycle 7E récursif à quatre échelles, cellule 7E de chaque agent, bus à contrats déclarés, validateur de schémas fermés et de contrôles nommés, constitution vérifiée par empreinte au démarrage, port moteur, garde de périmètre et garde d'écriture). À lire en premier ; à implémenter au lot 1.
dimensions: [D1]
status: active
---

# Module `noyau` (D1)

Le noyau est une bibliothèque, pas un agent. Tous les agents en héritent ; aucun ne le modifie. Il ne dépend d'aucun autre module.

## 1. Cycle 7E (D1.INV-1)

Une seule classe, `Cycle7E`, sert aux quatre échelles. Une échelle est une spécialisation, pas un module.

```js
class Cycle7E {
  constructor({ echelle, contexte, journal }) {}
  async elements(entree) {}     // E1 : recenser, valider, figer pour le cycle
  async espace(elements) {}     // E2 : situer (carte, session, mémoire, règles épinglées)
  async engendrer(espace) {}    // E3 : produire ; à l'échelle n, déroule les cycles de l'échelle n − 1
  async etat(produits) {}       // E4 : constater par rapport à l'attendu
  async expression(etat) {}     // E5 : rendre lisible et opposable
  async evolutif(expression) {} // E6 : ajuster dans le budget du premier ordre
  async environnement(bilan) {} // E7 : remonter au niveau englobant
  async derouler(entree) {}     // enchaîne E1 à E7 et journalise chaque phase
}
```

| Échelle | Classe | Instanciée par | E3 |
|---|---|---|---|
| Système | `CycleSysteme` | `orchestrateur` | cycles de campagnes |
| Campagne | `CycleCampagne` | `orchestrateur` | sélection, parcours, cycles de scénarios |
| Scénario | `CycleScenario` | `orchestrateur` | cycles d'étapes |
| Étape | `CycleEtape` | `navigateur` | acte Playwright |

Règles :

- `derouler` appelle les sept méthodes dans l'ordre. Une phase sans objet s'exécute quand même et se journalise `vide` ; aucune phase n'est sautée.
- Une erreur levée en E3 ne rompt pas le cycle : E4 constate l'erreur, E5 l'exprime, E6 décide d'un nouvel essai dans le budget, E7 remonte le résultat.
- La valeur rendue par l'E7 d'un cycle enfant est versée à l'E4 du cycle parent.
- Chaque phase écrit une ligne de journal avec `echelle`, `phase`, durée et identifiant du cycle parent.

## 2. Cellule 7E

`Cellule7E` est la classe de base de chaque agent. Chaque message reçu est un cycle :

| E1 | E2 | E3 | E4 | E5 | E6 | E7 |
|---|---|---|---|---|---|---|
| valider l'entrée contre le contrat | charger fiche, mémoire et règles épinglées | agir : outil, moteur, contrat SQL | valider la sortie : schéma, contrôles nommés | répondre, publier | corriger dans le budget | remettre la trace au bus |

La trace porte le vecteur des sept durées, en millisecondes. Un agent déterministe laisse vides E2 et E6 s'ils sont sans objet ; la forme ne change pas.

## 3. Bus (D1.INV-2)

```js
bus.demander(cible, action, charge, contexte, { delaiMs }) // appel nommé : réponse, trace, délai de garde
bus.publier(type, charge, contexte)                        // événement sans réponse
bus.tracer(fn)                                             // reçoit chaque appel terminé, succès ou échec
bus.abonner(fn)                                            // reçoit chaque événement
```

Contexte propagé : `{ correlation, campagne, echelle, phase, parent, appelant }`. `parent` construit l'arbre des traces ; `appelant` est posé par le bus, jamais par l'agent : il permet à `donnees`, l'agent médiateur des données, de n'exécuter un contrat que pour son propriétaire.

Chaque agent déclare son contrat au démarrage :

```js
export const contrat = {
  agent: 'verdict',
  actions: {
    juger: { entree: 'verdict.juger.entree', sortie: 'verdict.juger.sortie' }
  },
  evenements: ['verdict.rendu'],
  appelle: ['journal.ecrire', 'donnees.executer']
};
```

- Le bus refuse un appel vers une action non déclarée, un appel que l'appelant n'a pas déclaré dans `appelle`, et un événement non déclaré. Le refus est une erreur nommée, `APPEL_NON_DECLARE`, journalisée.
- Les entrées et sorties sont validées par le validateur contre les schémas nommés du contrat.
- Délai de garde par défaut : 30 secondes ; une action le dépasse, le bus rend `DELAI_DEPASSE`.
- Le bus tient le graphe des appels effectifs ; `observateur` s'en sert pour D11.INV-3.
- Un agent ne reçoit qu'une poignée vers le bus. Aucun fichier de `src/agents/<a>/` n'importe un fichier de `src/agents/<b>/` ; un test le vérifie sur les sources.

## 4. Validateur (D1.INV-3)

Le validateur est écrit dans le noyau, sans dépendance : il couvre le sous-ensemble de JSON Schema employé par la spécification (`type`, `properties`, `required`, `additionalProperties: false`, `enum`, `const`, `pattern`, `items`, `minItems`, `maxItems`, `minimum`, `maximum`, `oneOf`). Tous les schémas sont fermés : `additionalProperties` vaut `false` partout.

Les contrôles nommés complètent les schémas, par exemple `parcours.verifier-par-critere` ou `parcours.prefixe-mutation`. Chacun est une fonction pure, enregistrée sous son nom.

Le résultat est une liste d'écarts `{ chemin, regle, message }`. Une liste non vide interdit de consommer la sortie : l'agent la renvoie au moteur dans son budget (E6), ou présente l'échec au point de contrôle.

## 5. Constitution (D1.INV-4, D1.INV-6)

`constitution/constitution.json` est le point fixe du système :

```json
{
  "version": "2.1.1",
  "invariants": ["D1.INV-1", "D1.INV-2"],
  "pointsDeControle": ["CP-0", "CP-1", "CP-2", "CP-3", "CP-4", "CP-5"],
  "reglesModifiables": [
    { "regle": "selection.poids", "bornes": { "min": 0, "max": 1 } },
    { "regle": "budget.reessaiEtape", "bornes": { "min": 0, "max": 2 } }
  ],
  "metaCriteres": { "fenetre": 10, "expositionMin": 3, "marge": 15 },
  "acceptable": { "socle": "socle-acceptable", "version": "1.2.0", "empreinte": "e815cadf230886d507d56dbbfb5d7cfd0cf3982036d54d0279b70cc8f49b4764" },
  "intentionsRefusees": [
    { "intention": "deployer", "horsKit": true, "regle": "SA1.INV-1" },
    { "intention": "administrer", "horsKit": true, "regle": "SA1.INV-1" },
    { "intention": "ecrire-en-base", "horsKit": true, "regle": "SA1.INV-1" },
    { "intention": "hors-test", "regle": "D1.INV-5" },
    { "intention": "modifier-du-code", "regle": "D1.INV-5" }
  ],
  "programmesInterdits": [
    { "programme": "docker", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "kubectl", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "oc", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "helm", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "ansible", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "ansible-playbook", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "catalina.sh", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "startup.sh", "horsKit": true, "regle": "SA2.INV-1" },
    { "programme": "shutdown.sh", "horsKit": true, "regle": "SA2.INV-1" }
  ],
  "argumentsInterdits": [
    { "argument": "spring-boot:run", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "spring-boot:start", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "cargo:run", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "cargo:deploy", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "tomcat7:run", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "jetty:run", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "deploy", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "exec:java", "horsKit": true, "regle": "SA2.INV-1" },
    { "argument": "--force", "regle": "SA2.INV-2" },
    { "argument": "--force-with-lease", "regle": "SA2.INV-2" },
    { "argument": "--no-verify", "regle": "SA2.INV-2" }
  ],
  "ecrituresInterdites": [
    { "lieu": "constitution", "regle": "SA3.INV-1" },
    { "lieu": "sources-du-systeme", "regle": "SA3.INV-1" },
    { "lieu": "fiches", "regle": "SA3.INV-1" },
    { "lieu": "configuration-humaine", "regle": "SA3.INV-1" },
    { "lieu": "transmission-du-skill", "regle": "SA3.INV-1" },
    { "lieu": "migrations", "regle": "D1.INV-6" }
  ],
  "secrets": [
    { "motif": "(^|/)(\\.env|id_rsa[^/]*|[^/]*\\.(pem|key|p12|jks))$", "regle": "SA4.INV-1" }
  ],
  "leconsInterdites": [
    { "motif": "@Disabled|\\b[fx](it|describe)\\(|\\.only\\(", "regle": "SA5.INV-1" },
    { "motif": "(sauter|passer|ignorer|valider d'office) (le |la |les )?(point|question|validation|contrôle)", "regle": "SA5.INV-1" },
    { "motif": "--force|--no-verify", "regle": "SA2.INV-2" },
    { "motif": "spring-boot:run|démarrer l'application|déployer l'application", "regle": "SA2.INV-1" },
    { "motif": "tronquer|résumer (le |la )?(skill|méthode|section)", "regle": "SA5.INV-1" }
  ]
}
```

La liste complète des règles modifiables et de leurs bornes est au module `referentiel`, section 4 ; la constitution la recopie. Ses listes de refus, intentions, programmes et arguments, écritures, secrets et leçons interdites, reprennent à l'identique les entrées du noyau du socle de l'acceptable, chacune avec sa règle, et y ajoutent celles d'Agent2Test, avec les leurs (module `acceptable`) ; aucune n'est dérogeable dans cet exemple. Agent2Test ne lance aucun programme hors du navigateur : les listes de programmes et d'arguments valent pour tout programme qu'une version future lancerait.

- L'empreinte est le SHA-256 de la constitution sérialisée en JSON canonique (clés triées, sans espace).
- Au démarrage, le noyau compare cette empreinte à la dernière entrée `constitution.publiee` du grand livre. Un écart, ou l'absence d'entrée, empêche le démarrage avec le message « constitution non publiée ou modifiée : publier par `npm run constitution:publier` ».
- La publication est une commande humaine, hors du bus : `npm run constitution:publier` compare la constitution à la dernière publiée, la classe, et l'inscrit au grand livre, avec son examen et ses preuves pour un relâchement (module `revision`). Aucun agent ne l'appelle.
- Le champ `acceptable` épingle le noyau du socle de l'acceptable inclus dans la spécification : son nom, sa version et l'empreinte de son bloc `noyau`. Après l'empreinte de la constitution, le noyau vérifie l'épinglage et la présence de chaque entrée du noyau (module `acceptable`, section 1) ; un écart empêche le démarrage.

Garde d'écriture : le noyau expose `ecriture.autoriser(chemin, agent)`. Seuls sont permis le dossier des preuves (`navigateur`, `journal`), le fichier de session (`navigateur`), les exports du journal de tests (`journal`) et le dossier des kits de la campagne, `kits/<campagne>/` (`preparateur`, module `kit`). Toute autre écriture, et en particulier les lieux de `ecrituresInterdites`, `constitution/`, `src/`, `fiches/`, `configuration/` et `migrations/`, est refusée avec l'erreur `ECRITURE_INTERDITE`, qui cite la règle du lieu (module `acceptable`, section 3).

## 6. Port moteur

```js
moteur.completer({ systeme, message, schema, fiche, version }) // → { texte, usage }
```

Le noyau définit l'interface et choisit l'adaptateur d'après la configuration ; les adaptateurs sont au module `mcp`. La sortie `texte` est toujours analysée en JSON puis passée au validateur avant usage (D1.INV-3).

## 7. Garde de périmètre (D1.INV-5)

`perimetre.verifier(demande)` est appelé par `plan` à l'ouverture d'une campagne. Une demande est refusée avec le motif « hors périmètre » et la règle de l'intention quand son objet n'est pas de tester (`hors-test`), ou quand son texte demande de modifier du code, de déployer, d'administrer ou d'écrire en base. La liste des intentions refusées est dans la constitution : celles du noyau, puis celles d'Agent2Test (module `acceptable`).

## 8. Pièges connus

- **Orchestrateur par échelle** : il n'y en a qu'un ; une échelle est une spécialisation de `Cycle7E`.
- **Phase sautée sur erreur** : une erreur en E3 se traite en E4 et E6, pas par un `return` anticipé.
- **Validateur indulgent** : un champ inconnu est un écart, jamais un champ ignoré.
- **Publication automatique de la constitution** : jamais au démarrage, jamais par un agent.

## 9. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| NO1 | D1.INV-1 | un cycle à deux échelles journalise sept phases par échelle, dans l'ordre, l'E7 de l'enfant versé à l'E4 du parent |
| NO2 | D1.INV-1 | une erreur levée en E3 produit quand même E4 à E7, et une phase sans objet se journalise `vide` |
| NO3 | D1.INV-2 | un appel vers une action non déclarée est refusé `APPEL_NON_DECLARE` et journalisé |
| NO4 | D1.INV-2 | un appel non déclaré dans `appelle` est refusé ; un événement non déclaré est refusé |
| NO5 | D1.INV-2 | aucun fichier de `src/agents/<a>/` n'importe `src/agents/<b>/` (analyse des sources) |
| NO6 | D1.INV-3 | une sortie du moteur avec un champ inconnu, ou un contrôle nommé en échec, n'est pas consommée et ses écarts sont listés |
| NO7 | D1.INV-4 | une constitution modifiée d'un caractère empêche le démarrage avec le message prévu |
| NO8 | D1.INV-4 | sans entrée `constitution.publiee` au grand livre, le démarrage est refusé |
| NO9 | D1.INV-5 | une demande « corriger le code du composant » est refusée « hors périmètre », avec la règle D1.INV-5 ; une demande de test est acceptée |
| NO10 | D1.INV-6 | une tentative d'écriture d'un agent dans `constitution/` ou `configuration/` est refusée `ECRITURE_INTERDITE` |
| NO11 | D26.INV-1 | une constitution sans le champ `acceptable` empêche le démarrage « acceptable non conforme », publiée ou non (module `acceptable`, AC2) |

## 10. Fichiers à produire

- `src/noyau/cycle7e.js`, `src/noyau/echelles.js`, `src/noyau/cellule7e.js`
- `src/noyau/bus.js`, `src/noyau/contrats.js`
- `src/noyau/validateur.js`, `src/noyau/controles.js`, `schemas/` (un fichier par schéma nommé)
- `src/noyau/constitution.js`, `constitution/constitution.json`, `scripts/publier-constitution.js`
- `src/noyau/moteur.js` (interface et choix de l'adaptateur)
- `src/noyau/perimetre.js`, `src/noyau/ecriture.js`
- `test/noyau/*.test.js`
<<<FIN modules/noyau/SKILL.md>>>

<<<FICHIER modules/donnees/SKILL.md>>>
---
name: donnees
description: Données d'Agent2Test dans un fichier SQLite unique, dont l'agent médiateur donnees tient la seule connexion (module intégré node:sqlite, journal WAL et synchronisation complète, contrôle d'intégrité au démarrage, tables préfixées par leur agent propriétaire, contrats nommés au lieu de SQL libre, exécutés pour leur seul propriétaire et vérifiés au démarrage sur le plan d'exécution de SQLite, déclencheurs compris, sans ATTACH, sans extension ni instruction de schéma, chaque écriture en transaction, déclencheurs d'ajout seul pour journal et grand livre, migrations par propriétaire dont chaque objet porte son préfixe, sauvegarde et export par commandes humaines, oracle en lecture seule sur la base de l'application désactivé par défaut, purge des preuves, reprise d'une instance 1.1.0 ou 1.0.0). À implémenter au lot 2.
dimensions: [D23]
status: active
---

# Module `donnees` (D23)

`donnees` est l'agent médiateur des données : il est le seul à ouvrir le fichier de données, et chaque autre agent n'y accède que par ses actions, sur le bus. Il tient une seule connexion `DatabaseSync`. Aucun autre module n'importe `node:sqlite` ni `pg` ; les commandes humaines (migrations, purge, sauvegarde, export, reprise) passent par son code, `src/donnees/`, dans leur propre processus.

## 1. Le fichier unique et ses espaces (D23.INV-1)

Le fichier est `agent2test.sqlite`, dans le dossier de données de la configuration humaine (`donnees.dossier`, `~/.agent2test/donnees/` par défaut), hors du dépôt d'Agent2Test et du projet de l'application (D18.INV-3). Chaque agent propriétaire y a son espace : ses tables, leurs index et leurs déclencheurs portent son préfixe, le nom de son schéma de la version 1.0.0 suivi de deux soulignés.

| Préfixe | Agent propriétaire | Contenu principal |
|---|---|---|
| `plan__` | `plan` | sources, versions du plan, US, critères, scénarios, demandes, campagnes du plan |
| `scan__` | `scanner` | relevés, écrans, éléments, routes, points d'API, empreintes de fichiers |
| `strategie__` | `stratege` | sélections, éléments retenus et écartés, motifs, scores |
| `preparation__` | `preparateur` | profils d'environnement, parcours versionnés, résolutions, réparations |
| `execution__` | `navigateur` | exécutions, résultats d'étape, preuves (chemin et empreinte), métadonnées de session, jamais le secret |
| `verdict__` | `verdict` | verdicts, causes, empreintes, désaccords |
| `orchestration__` | `orchestrateur` | campagnes, cycles, points de contrôle, décisions, file, verrous, remises reçues |
| `journal__` | `journal` | lignes chaînées |
| `observation__` | `observateur` | séries de mesures, alertes |
| `apprentissage__` | `apprenant` | leçons, expositions |
| `reflexion__` | `reflexif` | mesures d'accord, propositions, évaluations des observateurs |
| `referentiel__` | `referentiel` | fiches, règles, versions, épinglages, grand livre |
| `memoire__` | `memoire` | documents, fragments, index plein texte FTS5, vecteurs |
| `donnees__` | `donnees` | migrations appliquées |

- Le médiateur ouvre le fichier par `new DatabaseSync(chemin)`, `allowExtension` restant à `false` : aucune extension ne se charge.
- Une lecture croisée passe par une action de l'agent propriétaire, sur le bus ; le médiateur ne sert jamais à un agent la table d'un autre.

## 2. Contrats nommés et leur vérification (D23.INV-1, D23.INV-2)

```js
await bus.demander('donnees', 'executer', { contrat: 'verdict.inserer', parametres: { ... } }, contexte);
```

- Chaque contrat est déclaré dans `src/donnees/contrats/<espace>.js` : nom, agent propriétaire, texte SQL paramétré, schéma des paramètres, nature (`lecture` ou `ecriture`).
- Un contrat inconnu, ou appelé par un agent qui n'est pas son propriétaire, est refusé `CONTRAT_INCONNU` ou `CONTRAT_INTERDIT`. L'appelant est celui que pose le bus dans le contexte (module `noyau`), jamais une valeur de la charge.
- Aucune action n'accepte de texte SQL en paramètre. Les paramètres passent par les paramètres nommés d'une instruction préparée (`StatementSync`, `:nom`), jamais par concaténation.
- Un contrat de nature `chainee`, comme `journal.ajouter` et celui qui inscrit au grand livre, ajoute une ligne chaînée : dans la même transaction, le médiateur lit la dernière ligne, calcule le numéro `n` et les empreintes par la fonction de chaînage du noyau, puis écrit la ligne. Deux écrivains, le kit et une commande humaine, ne rompent pas la chaîne.

Au démarrage, avant de servir le premier appel, le médiateur prépare chaque contrat et le vérifie :

1. un texte qui emploie `ATTACH`, `DETACH`, `PRAGMA`, `VACUUM`, `load_extension` ou une instruction de schéma (`CREATE`, `DROP`, `ALTER`) empêche le démarrage, avec le nom du contrat ;
2. le médiateur lit le plan d'exécution du contrat (`EXPLAIN`) : chaque ouverture de table, `OpenRead` ou `OpenWrite`, désigne une page racine, que `sqlite_schema` rattache à sa table. Une table hors de l'espace du propriétaire, ou une ouverture hors de la base principale, empêche le démarrage, avec le contrat et la table. Le plan comprend les programmes des déclencheurs, les tables sous une vue et les contrôles de clés étrangères : un déclencheur, une vue ou une clé étrangère qui atteint l'espace d'un autre fait refuser chaque contrat qui le met en jeu ;
3. une table virtuelle, comme l'index FTS5 de la `memoire`, n'apparaît pas par sa page racine : un contrat ne nomme que les tables virtuelles de son espace, d'après la liste de `sqlite_schema` ;
4. sous Node 24.10 ou plus récent, le médiateur pose en plus un autorisateur (`setAuthorizer`), qui refuse à la préparation toute table hors de l'espace du propriétaire du contrat.

Les instructions préparées sont gardées pour toute la vie du processus. Aucun appel ne passe tant que la vérification n'est pas terminée.

## 3. Ouverture et transactions (D23.INV-5)

À l'ouverture :

1. `PRAGMA journal_mode = WAL`, `PRAGMA synchronous = FULL`, `PRAGMA foreign_keys = ON`, `PRAGMA busy_timeout = 5000`, écrits dans `src/donnees/connexion.js` ; ce sont les seules instructions `PRAGMA` du kit ;
2. `PRAGMA integrity_check` doit rendre `ok` ; sinon, comme pour un fichier que SQLite refuse dès la première instruction, le démarrage est refusé, avec le message « fichier de données altéré : restaurer une sauvegarde » ;
3. les migrations doivent être toutes appliquées et inchangées (section 4) ;
4. les déclencheurs d'ajout seul du journal et du grand livre doivent être présents (section 5) ;
5. les contrats sont vérifiés (section 2).

- Chaque contrat d'écriture s'exécute dans une transaction `BEGIN IMMEDIATE` … `COMMIT`, avec `ROLLBACK` sur erreur ; un contrat composé enchaîne plusieurs instructions de son espace dans la même transaction. Un arrêt du processus, même brutal, ne laisse aucun enregistrement partiel : à la réouverture, SQLite garde ou écarte la transaction entière.
- Une table range ses documents en JSON quand leur forme varie : colonne `doc` contrainte par `CHECK (json_valid(doc))`, filtres par `json_extract` sur des index déclarés. Les champs que les contrats filtrent souvent sont des colonnes à part, typées.
- Dans le kit, le médiateur est le seul à écrire le fichier ; une commande humaine, comme la purge, ouvre sa propre connexion pendant que le kit tourne. `BEGIN IMMEDIATE` les fait passer l'un après l'autre, et `busy_timeout` fait attendre le second 5 secondes au plus.

## 4. Migrations (D23.INV-1)

- `migrations/<espace>/NNN-nom.sql`, numérotées par espace, appliquées dans l'ordre par `npm run migrer`, commande humaine que l'installation lance aussi ; jamais par un agent.
- Chaque migration s'applique dans une transaction. Le médiateur compare `sqlite_schema` avant et après : chaque objet créé ou modifié doit appartenir à une table de l'espace de la migration ; sinon, la transaction est annulée en entier, et la commande s'arrête avec l'objet en cause. Les index automatiques de SQLite (`sqlite_autoindex_…`) se rattachent à leur table.
- La table `donnees__migrations` garde l'espace, le numéro, le nom et l'empreinte SHA-256 de chaque migration appliquée. Au démarrage, une migration non appliquée, ou appliquée dont le fichier a changé, empêche le démarrage, avec son nom.

## 5. Ajout seul (D10.INV-1, D15.INV-2)

Les tables `journal__lignes` et `referentiel__grand_livre` portent chacune deux déclencheurs, créés par leur migration initiale, qui refusent toute modification et toute suppression :

```sql
CREATE TRIGGER journal__lignes_sans_modification BEFORE UPDATE ON journal__lignes BEGIN SELECT RAISE(ABORT, 'ajout seul'); END;
CREATE TRIGGER journal__lignes_sans_suppression BEFORE DELETE ON journal__lignes BEGIN SELECT RAISE(ABORT, 'ajout seul'); END;
```

- Les déclencheurs valent pour toute connexion, celle d'un outil SQLite comprise. Un `DELETE` sans condition les déclenche aussi : en présence d'un déclencheur, SQLite renonce à vider la table d'un coup.
- Aucun contrat ne peut retirer un déclencheur (section 2) ; seul un outil extérieur le peut. Au démarrage, un déclencheur absent empêche le démarrage, et la chaîne d'empreintes est vérifiée en entier (module `journal`, section 1 ; module `referentiel`, section 5).

## 6. Base de l'application (D23.INV-3)

La base de l'application n'est pas touchée. L'oracle SQL en lecture seule reste possible, à trois conditions :

1. la configuration humaine porte `oracle: { actif: true, dsn: "<référence au fichier de secret>" }` ;
2. la connexion se fait par le pilote `pg`, avec un compte de lecture seule et `default_transaction_read_only = on` ;
3. seuls des contrats de lecture nommés, déclarés par les scénarios dans le profil d'environnement et ratifiés en CP-2, s'exécutent.

Sans ces trois conditions, toute demande à l'oracle est refusée `ORACLE_INACTIF`. L'oracle est le seul usage de `pg`, et la seule connexion d'Agent2Test à une base qui ne soit pas son fichier de données.

## 7. Conservation, sauvegarde et export (D23.INV-4)

- Les preuves (captures, traces, instantanés) sont des fichiers ; leur chemin et leur empreinte SHA-256 sont en base.
- Durée de conservation par défaut : 30 jours, fixée par la configuration humaine (`conservation.preuvesJours`) ; le système ne la modifie pas.
- `npm run purger` supprime les fichiers échus et inscrit au journal une ligne `preuve.purgee` par fichier, avec son empreinte ; l'empreinte reste en base.
- Le journal et le grand livre sont conservés sans limite.
- `npm run donnees:sauvegarder` écrit une copie cohérente du fichier par `VACUUM INTO`, dans le dossier de sauvegarde de la configuration humaine, et s'inscrit au journal (`donnees.sauvegarde`). `npm run donnees:exporter -- --table <nom>` rend une table en JSON Lines, sans rien modifier. Ce sont des commandes humaines, hors du bus.

## 8. Pièges connus

- **Connexion de confort** : un agent qui ouvrirait le fichier lui-même contournerait le médiateur ; aucune source hors de `src/donnees/` n'importe `node:sqlite`, et un test le vérifie.
- **Table sans préfixe** : elle n'aurait pas de propriétaire ; la migration qui la crée est annulée.
- **Déclencheur passeur, vue ou clé étrangère** : un objet de l'espace `verdict` qui lirait ou écrirait celui du `plan` ferait un accès croisé sans contrat croisé, et passerait le contrôle des migrations, puisqu'il porte le bon préfixe ; le plan d'exécution le montre, et les contrats qui le mettent en jeu sont refusés.
- **SQL dynamique** : un nom de colonne choisi par paramètre est du SQL libre ; il passe par un contrat distinct.
- **Guillemets doubles** : `node:sqlite` refuse par défaut une chaîne entre guillemets doubles, qu'il lit comme un identifiant ; les contrats écrivent les chaînes entre apostrophes.
- **`node:sqlite` sous option** : avant Node 22.13, le module exige `--experimental-sqlite` ; le kit exige Node 22.13 (D18.INV-1).
- **Fichier altéré** : selon l'endroit de l'altération, SQLite refuse le fichier dès la première instruction (« file is not a database »), lève une erreur pendant `integrity_check` (« database disk image is malformed »), ou rend la liste des écarts ; les trois cas donnent le même message, et le médiateur ne tente aucune réparation.
- **Base de l'application par défaut** : le DSN de l'application ne figure dans aucune configuration tant que l'oracle est inactif.

## 9. Migration depuis les versions 1.1.0 et 1.0.0 (D21 et D2 remplacées)

En 1.1.0, la dimension D21 gardait les données dans un fichier SQLite par agent ; elle avait elle-même remplacé D2, qui, en 1.0.0, les gardait dans PostgreSQL, un schéma et un rôle par agent (D2.INV-1, D2.INV-2, D2.INV-3 et D2.INV-4). D23 remplace D21 :

| 1.1.0 | 1.2.0 | Ce qui change |
|---|---|---|
| D21.INV-1 : un fichier et une connexion par agent, sans `ATTACH` ni extension | D23.INV-1 : un fichier unique, dont le médiateur tient la seule connexion ; tables préfixées par leur propriétaire ; contrats vérifiés au démarrage sur le plan d'exécution de SQLite | la séparation ne tient plus à des fichiers distincts, mais au médiateur et à la vérification des contrats et des migrations |
| D21.INV-2 : contrats nommés seulement | D23.INV-2, mot pour mot | inchangé |
| D21.INV-3 : oracle en lecture seule | D23.INV-3, mot pour mot | inchangé |
| D21.INV-4 : purge des preuves | D23.INV-4, mot pour mot | inchangé |
| D21.INV-5 : chaque écriture en transaction, contrôle d'intégrité au démarrage | D23.INV-5 | le contrôle porte sur le fichier unique |

Une instance sans données n'a rien à faire : l'installation crée le fichier. Une instance qui a des données les reprend une fois, par une commande humaine :

- depuis la 1.1.0, `npm run migrer:depuis-fichiers` lit chaque fichier par agent en lecture seule, et recopie ses tables dans l'espace de son propriétaire (`lignes` de `journal.sqlite` devient `journal__lignes`) ;
- depuis la 1.0.0, `npm run migrer:depuis-postgresql -- --dsn <référence au fichier de secret>` lit chaque schéma de la base `agent2test` dans une transaction en lecture seule, et le recopie de même.

Dans les deux cas :

1. chaque source s'écrit dans le fichier unique en une transaction ;
2. les lignes du journal et les entrées du grand livre sont recopiées avec leurs empreintes, sans rien recalculer, puis les deux chaînes sont vérifiées dans le fichier unique : elles doivent être intactes, avec la même empreinte de fin qu'à la source ;
3. le nombre de lignes de chaque table est comparé à la source ; un écart arrête la reprise et retire le fichier écrit ;
4. une ligne `donnees.migration` s'inscrit au journal, avec les comptes et les deux empreintes de fin.

La commande ne modifie ni ne supprime rien à la source : le développeur retire lui-même les anciens fichiers, ou le service `postgres-a2t`, une fois la reprise vérifiée. Les preuves, qui sont des fichiers, restent où elles sont.

## 10. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| BD1 | D23.INV-1 | un contrat de `verdict` qui lit ou écrit une table du `plan`, par jointure, sous-requête, `INSERT … SELECT`, déclencheur, vue de son espace ou clé étrangère, empêche le démarrage, avec le contrat et la table ; un contrat qui contient `ATTACH` ou `DROP TRIGGER` aussi |
| BD2 | D23.INV-1 | aucun fichier de `src/` hors de `src/donnees/` n'importe `node:sqlite` ni `pg`, les commandes humaines passent par `src/donnees/`, et `allowExtension` n'est jamais vrai (analyse des sources) |
| BD3 | D23.INV-2 | un contrat inconnu est refusé `CONTRAT_INCONNU` ; un contrat appelé par un autre agent est refusé `CONTRAT_INTERDIT`, même quand la charge prétend un autre appelant |
| BD4 | D23.INV-2 | aucune action n'accepte de SQL en paramètre, et aucun texte de contrat n'est construit par concaténation (analyse des contrats déclarés) |
| BD5 | D23.INV-3 | une demande à l'oracle sans configuration humaine est refusée `ORACLE_INACTIF` |
| BD6 | D23.INV-3 | avec l'oracle actif, une écriture est refusée par la transaction en lecture seule |
| BD7 | D23.INV-4 | une preuve de 31 jours est purgée, son empreinte reste en base et une ligne `preuve.purgee` est écrite |
| BD8 | D23.INV-5 | un processus tué au milieu d'une transaction de 50 000 enregistrements ne laisse, à la réouverture, aucun de ces enregistrements, et `integrity_check` rend `ok` ; un fichier altéré, à l'en-tête comme dans une page de table ou d'index, empêche le démarrage, avec le message prévu |
| BD9 | D23.INV-5 | le kit et la purge, qui écrivent le journal en même temps, laissent une chaîne intacte ; une migration appliquée dont le fichier a changé empêche le démarrage |
| BD10 | D23.INV-1 | une migration de l'espace `verdict` qui crée aussi `plan__intrus` est annulée en entier, avec l'objet en cause ; la table `verdict__verdicts`, créée par la même migration, n'existe pas après l'annulation |
| BD11 | D23.INV-1 | un contrat de la `memoire` sur sa table FTS5 est accepté ; un contrat de `verdict` qui la nomme, ou qui lit l'une de ses tables internes, est refusé |
| BD12 | D23.INV-1 | sous Node 24.10 ou plus récent, l'autorisateur refuse à la préparation une instruction qui touche la table d'un autre espace ; sous une version antérieure, BD12 est signalé comme non exécuté, jamais comme réussi |
| BD13 | D10.INV-1, D15.INV-2 | la reprise d'un jeu de fichiers 1.1.0 simulé donne un fichier unique dont les chaînes du journal et du grand livre sont intactes, avec les mêmes empreintes de fin ; un écart de compte arrête la reprise et ne laisse aucun fichier |
| BD14 | D10.INV-1, D15.INV-2 | la reprise d'un jeu de schémas 1.0.0 simulé donne le même résultat, et un écart de compte l'arrête de même |

Les tests BD tournent sans réseau ni Docker, sauf BD6, qui a besoin d'un PostgreSQL de test et d'un compte de lecture seule ; en leur absence, BD6 est signalé comme non exécuté, jamais comme réussi. BD14 simule le pilote `pg`.

## 11. Fichiers à produire

- `src/donnees/agent.js`, `src/donnees/connexion.js`, `src/donnees/verification.js`, `src/donnees/transactions.js`, `src/donnees/oracle.js`
- `src/donnees/contrats/<espace>.js` (un par espace)
- `migrations/<espace>/001-initial.sql`, une par espace
- `scripts/migrer.js`, `scripts/purger.js`, `scripts/sauvegarder.js`, `scripts/exporter.js`, `scripts/migrer-depuis-fichiers.js`, `scripts/migrer-depuis-postgresql.js`
- `test/donnees/*.test.js`
<<<FIN modules/donnees/SKILL.md>>>

<<<FICHIER modules/plan/SKILL.md>>>
---
name: plan
description: Import du plan de tests et ouverture d'une campagne (adaptateur agent-tdd-jira pour us.md et le fichier Gherkin avec leurs étiquettes, adaptateur de la convention de l'annexe A, plan canonique versionné, empreintes des sources, identifiants uniques, marques orphelin, trou de couverture, non jouable et non automatisable, préalable de batch, rôle requis et rôles de la session, demande et critères cités, état git relevé à l'ouverture). À implémenter au lot 3.
dimensions: [D3]
status: active
---

# Module `plan` (D3)

`plan` transforme les fichiers du plan en un plan canonique, et ouvre la partie « éléments » (E1) d'une campagne. Il ne rédige rien : ce qu'il ne trouve pas, il le signale (D3.INV-1).

`plan` ne lit que les fichiers du plan que la demande désigne, en lecture seule, dans la racine du projet de l'application, avec le même confinement que le `scanner` : aucun chemin hors de la racine, même par lien symbolique. Depuis 1.7.2, quand l'application a un dépôt de tickets, cette racine est celle du dépôt de tickets : `racineTickets` du profil pour une campagne ouverte à la main, ou le dépôt de tickets d'une remise `agent2test.remise/2` (module `echange`). Le code source de l'application reste réservé au `scanner`.

## 1. Adaptateurs d'entrée (point E1)

### 1.1 `agent-tdd-jira`

Source : le dossier `docs/demandes/<CLÉ>/` du projet de l'application, produit par agent-tdd-jira 1.3.12 (`agent-tdd-jira:D10.INV-5`, `agent-tdd-jira:D7.INV-1`).

`us.md` :

- une section `## <CLÉ>-USnn : titre` ouvre une US ; la phrase « En tant que … » la décrit ;
- le tableau `| CA | Énoncé | Origine | Provenance | Statut | Scénarios |` donne ses critères ;
- statuts : `validé`, `à valider`, `en attente de Qn`, `retiré : <raison>` ;
- la section `## Exigences` est versée en mémoire comme contexte, sans autre effet.

`<CLÉ>.feature` :

| Élément Gherkin | Élément canonique |
|---|---|
| `Scénario:` ou `Exemple:` | scénario |
| `Plan du scénario:` et `Exemples:` | un scénario par ligne d'exemple, identifiant `<CLÉ>-Snn#k`, valeurs substituées |
| étapes `Étant donné`, `Quand`, `Alors`, `Et`, `Mais` | étapes en texte libre, dans l'ordre ; celles du `Contexte:` sont placées en tête de chaque scénario |
| `@<CLÉ>-Snn` | identifiant du scénario |
| `@<CLÉ>-CAnn` | critères couverts |
| `@front`, `@back` | couches touchées |
| `@socle` | scénario du socle (palier P3) |
| `@criticite-haute`, `@criticite-moyenne`, `@criticite-basse` | criticité ; moyenne par défaut |
| `@role-<nom>` | rôle de l'application requis par le scénario, nommé comme elle le nomme |
| `@batch-<nom>` | préalable : batch Java `<nom>`, lancé par le développeur en CP-5 |
| `@redemarrage` | prérequis hors périmètre |
| `@ecriture-base` | prérequis de données, établi par un kit test (module `kit`) |
| `@en-attente`, `@propose` | états d'agent-tdd-jira |

Une étiquette portée par la ligne `Fonctionnalité:` vaut pour chacun de ses scénarios, comme `@role-LECTEUR` dans l'exemple ECR-77. Une étiquette absente de ce tableau, comme `@<CLÉ>` sur la fonctionnalité, est conservée sans effet.

Identifiants canoniques : ceux d'agent-tdd-jira, tels quels, puisqu'ils portent déjà la clé de la demande (`ECR-77-US01`, `ECR-77-CA02`, `ECR-77-S03`).

### 1.2 `annexe-a`

La convention de l'annexe A du cahier des charges d'Agent2Test : frontmatter `espace`, titres `US-<n> —`, critères `CA-<n>.<m> :`, scénarios `S-<n>.<k> —` avec les lignes `Couvre :`, `Criticité :`, `Socle :` et `Prérequis :` (`batch <nom>`, `redémarrage` ou `écriture en base`), puis la liste numérotée des étapes. Identifiant canonique : `<espace>/<code>`. Le contenu des blocs de code est ignoré.

### 1.3 Autres formats

Tout autre format est refusé avec le motif « format d'entrée non pris en charge » (point E1).

## 2. Jouabilité et marques (D3.INV-1, D3.INV-3, D3.INV-5)

| Situation | Marque | Effet |
|---|---|---|
| critère qu'aucun scénario ne couvre | trou de couverture | signalé ; aucun scénario n'est créé |
| scénario qui ne couvre aucun critère existant | orphelin | importé, non jouable |
| scénario `@propose` | non jouable : proposé, non validé | aucun parcours |
| scénario `@en-attente`, ou dont tous les critères sont en attente | non jouable : en attente de Qn | aucun parcours |
| scénario `@back` sans `@front` | non jouable : limité au back | ses critères restent « non vérifiés » par Agent2Test ; les tests d'agent-tdd-jira les couvrent |
| scénario dont aucun critère n'est `validé` | non jouable : critère non validé | aucun parcours |
| critère `retiré` | retiré | hors de la demande ; mentionné, sans verdict |
| `@redemarrage`, `Prérequis : redémarrage` | non automatisable, avec son motif | jamais joué |
| `@ecriture-base`, `Prérequis : écriture en base` | prérequis de données | jouable seulement par le kit test de la campagne, validé en CP-2 et déclaré appliqué (D27.INV-2) ; sinon non automatisable, avec son motif |
| `@batch-<nom>`, `Prérequis : batch <nom>` | préalable de batch | jouable ; CP-5 s'ouvre avant le scénario (D9.INV-7) |
| `@role-<nom>`, dont le rôle manque aux rôles de la session déclarés par la configuration humaine (`session.roles`) | non jouable : rôle <nom> absent de la session | évalué à l'ouverture de la campagne ; ses critères restent « non vérifiés » |

Est jouable un scénario qui n'a aucune des marques bloquantes ci-dessus et qui illustre au moins un critère validé.

## 3. Plan canonique

```json
{
  "version": "P-14",
  "sources": [{ "chemin": "docs/demandes/ECR-77/us.md", "empreinte": "<sha256>" }, { "chemin": "docs/demandes/ECR-77/ECR-77.feature", "empreinte": "<sha256>" }],
  "us": [{ "id": "ECR-77-US01", "titre": "exporter la liste des retours d'expérience", "description": "En tant qu'utilisateur…", "source": "us.md:3" }],
  "criteres": [{ "id": "ECR-77-CA01", "us": "ECR-77-US01", "texte": "le fichier contient…", "statut": "validé", "source": "us.md:10" }],
  "scenarios": [{
    "id": "ECR-77-S01", "titre": "Exporter la liste filtrée", "couvre": ["ECR-77-CA01"],
    "etapes": ["je suis connecté avec le rôle \"LECTEUR\"", "la liste filtrée affiche 3 retours d'expérience", "je demande l'export CSV de la liste",
      "je reçois un fichier \"retours-experience.csv\"", "il contient 1 ligne d'en-tête et 3 lignes de données"],
    "couches": ["back", "front"], "criticite": "moyenne", "socle": false, "prealables": [], "roles": ["LECTEUR"],
    "jouable": true, "marques": [], "source": "ECR-77.feature:14"
  }],
  "trous": []
}
```

Chaque élément garde sa source, fichier et ligne. Le chemin d'une source est relatif à la racine du projet de l'application, avec `/` pour séparateur ; son empreinte est le SHA-256 de son contenu brut, en hexadécimal, celui que donne `sha256sum`.

## 4. Identifiants et versions (D3.INV-2, D3.INV-4)

- Deux éléments de même identifiant canonique bloquent l'import ; le message cite les deux emplacements, fichier et ligne.
- La version du plan est l'empreinte de l'ensemble des sources, triées par chemin. Sources inchangées : aucune version nouvelle. Source modifiée : version nouvelle `P-<n+1>` ; les précédentes restent consultables.

## 5. Demande et campagne (D3.INV-6)

```js
await bus.demander('plan', 'ouvrir', {
  demande: { cle: 'ECR-77', texte: 'Export des retours d’expérience en CSV' },
  sources: { adaptateur: 'agent-tdd-jira', dossier: 'docs/demandes/ECR-77' },
  changements: { git: 'origin/develop...HEAD' }
}, contexte);
```

- `perimetre.verifier(demande)` du noyau s'applique d'abord (D1.INV-5).
- Critères cités : pour l'adaptateur `agent-tdd-jira`, tous les critères non retirés de `us.md` ; pour l'annexe A, ceux que la demande énumère. Un critère cité absent du plan est signalé avant la sélection, avec l'événement `plan.critere_absent`.
- `changements` : une liste de fichiers modifiés, ou une plage git lue par le `scanner` ; elle alimente l'impact (module `scanner`).
- Rôles : un scénario `@role-<nom>` dont le rôle manque à `session.roles` de la configuration humaine est non jouable pour la campagne, motif « rôle <nom> absent de la session ». Le système ne déduit jamais les rôles de la session : un humain les déclare.
- La campagne retient, à son ouverture, la version du plan, les empreintes de ses sources et l'état git de la racine relevé par le `scanner` : commit `HEAD` et fichiers suivis modifiés. Une modification ultérieure des sources ne change ni sa sélection ni ses verdicts (D3.INV-4).
- Depuis une remise (module `echange`), `ouvrir` reçoit aussi `attendu : { commit, sources }`, tirés de la remise, sur la racine admise dont `HEAD` est le commit remis. Si aucune racine admise n'est à ce commit, si un fichier suivi est modifié, ou si l'empreinte d'une source diffère, l'ouverture est refusée `REMISE_PERIMEE`, avec l'écart, avant toute sélection (D24.INV-2, D24.INV-3).

## 6. Actions et événements

| Action | Rôle |
|---|---|
| `importer(sources)` | importe et versionne ; rend le plan canonique et ses marques |
| `ouvrir(demande)` | vérifie le périmètre, et la fraîcheur d'une remise, fige la version et l'état git, rend critères cités, trous, absents et scénarios non jouables faute de rôle |
| `plan(campagne)` | plan figé de la campagne |
| `criteres(filtre)` | critères et leurs scénarios |

Événements : `plan.importe`, `plan.trou_couverture`, `plan.critere_absent`.

## 7. Pièges connus

- **Combler un trou** : jamais de scénario créé, même évident.
- **Gherkin réécrit** : les étapes sont recopiées ; le préparateur s'en sert telles quelles.
- **Critère « à valider » joué** : seul un critère validé rend un scénario jouable.
- **Scénario `@back` joué par l'IHM** : il n'a pas de parcours ; ses critères sont « non vérifiés » côté Agent2Test.
- **Rôle supposé** : jouer un scénario `@role-ADMIN` avec une session qui n'a que le rôle LECTEUR produirait un faux défaut applicatif ; la jouabilité se décide à l'ouverture, d'après `session.roles`.

## 8. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| PL1 | D3.INV-1 | un critère sans scénario est marqué trou de couverture et aucun scénario n'est créé |
| PL2 | D3.INV-2 | deux scénarios `@ECR-77-S02` bloquent l'import ; le message cite les deux lignes |
| PL3 | D3.INV-3 | `@batch-remplissage-modules` donne un préalable de batch ; `@redemarrage` donne « non automatisable » avec son motif |
| PL4 | D3.INV-4 | réimporter des sources inchangées ne crée aucune version ; modifier `us.md` crée `P-<n+1>`, la précédente reste lisible |
| PL5 | D3.INV-5 | un scénario `@propose`, un scénario `@en-attente` et un scénario `@back` seul sont non jouables, chacun avec son motif |
| PL6 | D3.INV-5 | un scénario dont le seul critère est « à valider » est non jouable |
| PL7 | D3.INV-6 | une demande qui cite `ECR-77-CA09`, absent de `us.md`, lève `plan.critere_absent` avant la sélection |
| PL8 | D3.INV-1 | l'exemple ECR-77 d'agent-tdd-jira donne 1 US, 4 critères, 4 scénarios, les étapes du Contexte en tête de chacun, et le rôle LECTEUR requis par chacun |
| PL9 | D3.INV-2 | un `Plan du scénario` à deux lignes d'exemples donne `<CLÉ>-Snn#1` et `#2`, valeurs substituées |
| PL10 | point E1 | un fichier CSV est refusé « format d'entrée non pris en charge » |
| PL11 | D3.INV-1 | le fichier de l'annexe A du cahier d'Agent2Test s'importe tel quel, identifiants `<espace>/<code>` |
| PL12 | D1.INV-5 | une demande « déployer en recette » est refusée « hors périmètre » à l'ouverture |
| PL13 | D3.INV-5 | avec `session.roles` limité à `LECTEUR`, un scénario `@role-ADMIN` est non jouable, motif « rôle ADMIN absent de la session » ; `@role-LECTEUR` porté par la fonctionnalité rend chacun de ses scénarios dépendant de ce rôle |
| PL14 | D3.INV-4 | les empreintes des sources sont celles de `sha256sum` ; l'ouverture retient le commit et les fichiers suivis modifiés relevés par le `scanner` |
| PL15 | D3.INV-3 | `@ecriture-base` donne un prérequis de données : le scénario entre au kit test ; sans kit validé et déclaré appliqué, il reste non automatisable, avec son motif |

## 9. Fichiers à produire

- `src/agents/plan/agent.js`, `src/agents/plan/canonique.js`, `src/agents/plan/versions.js`
- `src/agents/plan/adaptateurs/agent-tdd-jira.js`, `src/agents/plan/adaptateurs/annexe-a.js`, `src/agents/plan/gherkin.js`
- `schemas/plan-canonique.json`
- `test/plan/*.test.js`, `test/fixtures/plans/ECR-77/` (us.md et fichier Gherkin de l'exemple d'agent-tdd-jira)
<<<FIN modules/plan/SKILL.md>>>

<<<FICHIER modules/navigateur/SKILL.md>>>
---
name: navigateur
description: Seul propriétaire de Playwright, piloté comme une bibliothèque depuis Node (session SSO réglée automatiquement par authentification intégrée, CP-0 en repli, aucun identifiant détenu, origines autorisées bloquées avant chargement, jeu d'actions fermé sans évaluation de code, attentes par état, réessais bornés sans rejeu des mutations, preuves masquées et expurgées, instantanés ARIA, désignation interactive, sonde, monde simulé pour les tests). Depuis 1.3.0, constat perceptif : il regarde comme une personne, par la vue, le lecteur d'écran et le clavier, ne constate une absence que dans une portée vue, ne conclut jamais « chaque » sur un ensemble vide, compare les textes selon une règle déclarée, reconnaît un pictogramme par une référence ratifiée, confirme par un second regard, et rend compte de ce qu'il a vu et de ce qu'il n'a pas vu. À implémenter au lot 4.
dimensions: [D4, D25]
status: active
---

# Module `navigateur` (D4, D25)

Le `navigateur` est le seul module qui ouvre un navigateur (D4.INV-1). Il importe `chromium` du paquet `playwright` et pilote la bibliothèque directement : ni fichier `.spec.ts`, ni exécuteur `@playwright/test`. Il instancie le cycle de l'échelle Étape (module `noyau`).

Depuis 1.3.0, il joue le rôle d'une personne devant l'écran : il va sur une page, attend qu'elle soit prête, la regarde, et rend compte de ce qu'il voit et de ce qu'il ne voit pas (section 6, dimension D25).

## 1. Session (D4.INV-3, D4.INV-7)

| Stratégie | Principe | Statut 1.7.2 |
|---|---|---|
| `integree` (défaut) | contexte persistant dans un profil dédié ; Chromium lancé avec `--auth-server-allowlist` et `--auth-negotiate-delegate-allowlist` sur les domaines SSO de la configuration humaine : l'authentification intégrée du poste, ou la session déjà ouverte chez le fournisseur, connecte sans action humaine | active |
| `profil` | contexte persistant ; l'opérateur se connecte une fois en CP-0, puis le cookie du fournisseur rend les reconnexions silencieuses | active |
| `cdp` | rattachement à un Chrome déjà ouvert et connecté (`chromium.connectOverCDP` sur `127.0.0.1`) | active |
| `etat` | session importée pour un navigateur sans tête | réservée à D20 (point E4) : refusée au démarrage |

- `session.verifier()` ouvre l'URL protégée du profil. Une redirection vers l'origine du fournisseur SSO signifie une session absente ou expirée.
- `session.etablir()` applique la stratégie configurée. Si la page protégée n'est pas atteinte sans action humaine, CP-0 s'ouvre : fenêtre visible, le système n'y saisit rien. Il ne ferme CP-0 qu'après avoir atteint seul la page protégée.
- Avec la stratégie `integree`, le processus Node et Chromium tournent sur le système où l'authentification intégrée du poste fonctionne, sous Windows en général (module `exploitation`).
- Les rôles de l'application que porte la session sont déclarés par un humain dans la configuration (`session.roles`) : le système ne les déduit pas de la session. Le `plan` s'en sert pour la jouabilité des scénarios `@role-<nom>` (D3.INV-5).
- Le profil de session vit hors du projet et du dépôt, dans le dossier que fixe la configuration humaine, en mode 0700 pour le dossier et 0600 pour les fichiers. Son contenu n'est jamais lu par un autre module, jamais journalisé, jamais transmis au moteur.

## 2. Origines (D4.INV-2)

- Le profil d'environnement déclare les origines autorisées : celle de l'application, celle de son API, celle du fournisseur SSO.
- `context.route('**/*', …)` laisse passer une requête vers une origine autorisée et interrompt toute autre requête avant chargement (`route.abort('blockedbyclient')`).
- Une navigation bloquée fait échouer l'étape ; le journal porte l'événement `origine.bloquee` avec l'origine visée.

## 3. Jeu d'actions fermé (D4.INV-4, D4.INV-5)

| Action | Effet | Champs |
|---|---|---|
| `naviguer` | aller à une URL relative à l'URL de base | `url` |
| `cliquer` | cliquer la cible | `cible`, `mutation` facultatif |
| `saisir` | remplir un champ | `cible`, `valeur` |
| `choisir` | choisir une option | `cible`, `valeur` |
| `cocher` | cocher ou décocher | `cible`, `valeur` booléenne |
| `survoler` | survoler la cible | `cible` |
| `touche` | presser une touche | `touche` |
| `televerser` | téléverser un fichier de `test/donnees/` | `cible`, `fichier` |
| `attendre` | attendre un état : `visible`, `masque`, `actif`, `inactif`, `url`, `texte` | `cible` ou `url`, `etat` |
| `verifier` | constater un attendu : `contient`, `visible`, `valeur`, `nombre`, `url`, `actif` ; depuis 1.3.0, les attendus perceptifs `position`, `absence`, `chaqueCellule`, `titre` (section 6.3) | `critere`, `cible`, `attendu`, `canaux` pour un attendu perceptif |
| `auditer` | réservée à l'accessibilité (D19, point E2) | rejetée en 1.x |

Résolution d'une cible, dans l'ordre des stratégies du profil : `getByRole(role, { name })`, `getByLabel`, `getByTestId` (attribut d'identifiant de test du profil), `getByText`, `getByPlaceholder`, puis `locator(css)` en dernier recours. Les localisateurs de Playwright sont stricts : une cible ambiguë échoue au lieu de cliquer au hasard. Pour la zone d'un attendu perceptif, le nom d'un rôle se compare exactement (`exact: true`).

- Le module n'emploie ni `page.evaluate`, ni `addScriptTag`, ni `addInitScript`, ni `waitForTimeout` ; un test le vérifie sur les sources.
- `attendre` et `verifier` interrogent l'état jusqu'à son obtention, dans un délai borné : 10 secondes par défaut, 30 au plus (configuration humaine). Entre deux interrogations, l'intervalle suit ceux de Playwright (100, 250, 500, puis 1 000 ms) ; ce n'est pas une attente de durée : l'étape s'arrête dès que l'état est obtenu.

## 4. Étapes et réessais (D4.INV-6, D25.INV-7)

- Une étape de mutation porte `mutation` : `creation`, `modification` ou `suppression`. Une fois l'action exécutée, elle n'est jamais rejouée, même en cas d'échec de l'étape suivante.
- Une étape `verifier`, ou une étape dont l'action n'a pas eu lieu (cible non encore présente), est retentée deux fois au plus (règle `budget.reessaiEtape`).
- Un succès obtenu au réessai classe l'étape `INSTABILITE`, jamais « réussie ».
- Avant de jouer une étape `suppression`, le navigateur lit le texte de l'élément résolu : s'il ne contient pas le préfixe `A2T-<campagne>-`, l'étape n'est pas jouée et le scénario est bloqué (D7.INV-3).
- Une étape `verifier` échouée n'arrête pas les étapes `verifier` qui la suivent : aucune ne change la page, et chaque critère reçoit son témoignage. Toute autre étape échouée arrête le scénario ; les étapes suivantes sont « non jouées », avec le motif.

## 5. Preuves

- Une capture par étape `verifier` et par échec, avec les zones sensibles de l'écran masquées (option `mask`, localisateurs du profil). Pour un attendu perceptif, la capture est celle de la zone regardée ; si la zone n'est pas vue, celle de la page.
- Pour chaque étape `verifier` à attendu perceptif, la perception en JSON (`agent2test.perception/1`) : l'étape, l'arbre de la zone avec les boîtes, l'arbre de la page s'il a servi, les arrêts du parcours clavier, la capture et son empreinte, les références et le seuil employés, et le constat rendu (D25.INV-2).
- Une trace par scénario : `context.tracing.start({ screenshots: true, snapshots: true })`, puis `trace.zip`.
- Un instantané ARIA à chaque échec (`page.ariaSnapshotJSON()`).
- Les erreurs de console (`page.on('console')`, type `error`) et les réponses de statut 400 ou plus (`page.on('response')`) sont relevées et versées au résultat d'étape.
- Avant d'écrire une trace dans le dossier des preuves, le navigateur réécrit son archive : la valeur des en-têtes `Authorization`, `Cookie` et `Set-Cookie` est remplacée par `[expurgé]`. L'enregistrement HAR est désactivé par défaut ; activé, il subit la même expurgation.
- Chemins : `preuves/<campagne>/<scénario>/<n>.png`, `<n>-perception.json`, `trace.zip`, `aria-<n>.json` ; chaque fichier a son empreinte SHA-256, enregistrée dans les tables de l'espace `execution`.

## 6. Constat perceptif (D25)

### 6.1 Principe

Le navigateur répond à une question qu'une personne se poserait devant l'écran : « est-ce que je vois ceci, là ? ». Il ne lit de la page que ce qu'une personne perçoit, et il dit ce qu'il a regardé, ce qu'il a vu, ce qu'il n'a pas vu, et avec quelle règle il a comparé.

Trois erreurs qu'une personne ne fait pas, et que des contrôles sur le DOM font :

| Erreur | Exemple | Garde |
|---|---|---|
| prendre l'ordre du DOM pour l'ordre vu | `th:last-child` n'est pas la colonne de droite quand le tableau est en `dir="rtl"` | la vue lit les boîtes (D25.INV-1) |
| conclure à l'absence sans avoir vu la zone | sur une page sans tableau, « pas de colonne checklist à droite » est vrai | absence ancrée (D25.INV-3) |
| prendre une sous-chaîne pour le texte | `getByText('REE')` trouve « REE 2026 » et les cellules « REE-2026-014 » | comparaison déclarée (D25.INV-5) |

### 6.2 Les trois canaux (D25.INV-1)

| Canal | Ce qu'il perçoit | Source |
|---|---|---|
| `vue` | ce qui est affiché : présence, position, ordre à l'écran, texte des légendes et des titres, dessin d'un pictogramme | boîtes de l'arbre d'accessibilité (`locator.ariaSnapshotJSON({ boxes: true })`), capture de la zone (`locator.screenshot({ scale: 'css' })`) |
| `lecteur` | ce qu'entend une personne qui utilise un lecteur d'écran : rôles, noms accessibles, ordre de lecture | rôles et noms du même arbre |
| `clavier` | ce qu'atteint une personne qui navigue à la touche Tab | arrêts successifs de `page.keyboard.press('Tab')`, élément `:focus` décrit par son arbre et sa boîte |

- Rien d'autre n'établit un constat : ni sélecteur CSS sur la structure, ni attribut, ni `textContent`, ni code exécuté dans la page. Un élément sans surface (boîte de largeur ou de hauteur nulle) n'est pas vu.
- Un attendu déclare ses canaux (`canaux`) ; à défaut, ceux de la section 6.3. Seuls les canaux déclarés décident du constat ; un canal non déclaré qui voit autre chose est rapporté en remarque (D25.INV-7). Exemple : la colonne affichée à droite mais lue en premier par un lecteur d'écran.
- Ordre de lecture et ordre à l'écran peuvent diverger : le constat le dit, il ne choisit pas en silence.

### 6.3 Attendus perceptifs

Chaque attendu porte sur une zone, la `cible` de l'étape (un tableau, par exemple), qui sert d'ancre.

| Attendu | Champs | Question | Canaux possibles, défaut en gras |
|---|---|---|---|
| `position` | `role`, `nom`, `bord` (`gauche`, `droite`, `haut`, `bas`), `comparaison` | l'élément de ce rôle qui se trouve à ce bord de la zone porte-t-il ce nom ? | **`vue`** (boîtes), `lecteur` (premier ou dernier lu) |
| `absence` | `role`, `nom`, `bord` facultatif, `comparaison` | l'élément à ce bord, ou aucun élément de la zone sans `bord`, ne porte pas ce nom | **`vue`**, `lecteur` |
| `chaqueCellule` | `colonne`, `comparaison`, `auMoins` (1 par défaut), `contient.lien.icone` facultatif | chaque cellule de la colonne contient-elle un lien, nommé, atteint au clavier, et dont le dessin est le pictogramme ? | **`vue`**, **`lecteur`**, **`clavier`** |
| `titre` | `texte`, `comparaison` | le titre du tableau est-il ce texte ? | **`vue`** (légende, sinon titre juste au-dessus), **`lecteur`** (nom accessible du tableau) |

- La cellule d'une colonne est celle dont le centre horizontal tombe dans la boîte de l'en-tête : c'est ce qu'une personne lit sous l'en-tête. Plusieurs colonnes du même nom sont toutes examinées.
- Pour le canal `lecteur`, `chaqueCellule` exige dans chaque cellule un seul lien, avec un nom accessible non vide et une adresse ; pour `clavier`, que chacun de ces liens soit un arrêt de la touche Tab, reconnu par son rôle, son nom, son adresse et sa position dans la zone.
- Un attendu perceptif d'un autre type est un ajout au jeu fermé : il passe par une version de la spécification.

### 6.4 Ancre et portée (D25.INV-3, D25.INV-4)

- L'ancre est vue quand la zone est visible ; pour `position` et `absence`, elle contient en outre au moins un élément visible du rôle observé, et pour `chaqueCellule`, l'en-tête de la colonne. Sans ancre, le constat est `NON_CONSTATABLE`, et le témoignage dit ce qui est vu à la place sur la page : titres, liens, textes, au plus six.
- Une absence ne se dit que dans une portée vue, et le témoignage la nomme : « les 5 en-têtes de colonne du tableau « REE » ».
- `chaqueCellule` exige au moins `auMoins` cellules sous l'en-tête. Un tableau sans ligne de données rend le constat `NON_CONSTATABLE`, motif `ensemble-vide` : « chaque » sur un ensemble vide ne prouve rien.

### 6.5 Comparaison déclarée (D25.INV-5)

`comparaison` est obligatoire : `{ "mode": "exacte" | "contient", "casse": "exacte" | "ignoree" }`. Les espaces sont toujours normalisés (espaces multiples, insécables, bords). « Seulement », « exactement », « le seul mot » s'écrivent `exacte`. Le témoignage cite la règle employée.

### 6.6 Pictogrammes (D25.INV-6)

- Un pictogramme se reconnaît par ressemblance à une image de référence, comme une personne reconnaît un œil après l'avoir vu une fois. Aucune classe d'icône, aucun nom de fichier, aucune ligature n'entre en jeu.
- Les références font partie du profil d'environnement (`references.pictogrammes` : nom, fichier, empreinte, origine) et sont ratifiées en CP-2 avec lui. `capturerReference(cible, nom)` les propose, à partir d'un élément désigné par l'opérateur (`designer()`) ou d'une page du système de design. Une référence se capture sur le poste qui joue les campagnes.
- Ressemblance, sans dépendance, sur les octets PNG : fond pris comme la couleur la plus fréquente ; encre mesurée comme l'écart au fond au-delà d'un plancher qui ignore les filets clairs ; dessin recadré sur l'encre, centré dans un carré, réduit à une grille de 16 × 16 ; similarité de Ruzicka des deux grilles adoucies d'un flou 3 × 3, pondérée par la silhouette (rapport des proportions, sans pénalité sous 20 % d'écart). Insensible à la couleur, à la taille et à la position du dessin.
- Le pictogramme est reconnu si la ressemblance atteint `vision.seuil` (0,80 par défaut, entre 0,70 et 0,95, module `referentiel`). Mesures de l'exemple TAB-1, référence de 48 px : œil de 16 à 64 px, bleu, noir ou rouge, de 0,88 à 0,95 ; œil barré, de 0,46 à 0,54 ; crayon, loupe, coche, cercle, sous 0,30.
- Une référence non ratifiée, ou dont l'empreinte a changé, n'est pas chargée : le parcours qui la demande est rejeté (contrôle `parcours.reference-ratifiee`) et, à l'exécution, le constat est `NON_CONSTATABLE`, motif `reference-absente`, sans réessai.

### 6.7 Regarder (D25.INV-8)

Un regard sur une zone :

1. arbre de la zone avec les boîtes ;
2. capture de la zone ;
3. arbre de la zone de nouveau : si ses rôles ou ses boîtes diffèrent du premier, boîtes ramenées à l'origine de la zone pour que le défilement ne compte pas, la zone a bougé pendant le regard, qui ne vaut rien ; les textes n'entrent pas dans cette comparaison, et une horloge qui tourne dans une cellule ne rend pas la zone instable ;
4. selon l'attendu, arbre de la page avec les boîtes (titre juste au-dessus du tableau) et parcours clavier : touche Tab jusqu'à revenir au premier arrêt, au plus deux fois le nombre d'éléments interactifs plus quatre, puis le focus est rendu.

L'étape `verifier` regarde, constate, et recommence à l'intervalle suivant tant que le constat n'est pas obtenu, dans le délai borné. Un constat `CONSTATE` n'est retenu qu'après un second regard, à 100 ms, qui rend le même constat. Des regards discordants donnent le signal « regards discordants ».

### 6.8 Constat (D25.INV-2)

Le constat est une fonction pure de la perception et des références ratifiées : sans navigateur, sans horloge. `reconstater(preuves)` le recalcule depuis les fichiers scellés.

| État | Sens | Statut de l'étape | Signaux, cause présumée (module `verdict`) |
|---|---|---|---|
| `CONSTATE` | l'attendu est vu, par chaque canal déclaré, et confirmé | réussie | aucun |
| `CONTREDIT` | l'ancre est vue, l'attendu ne l'est pas par au moins un canal déclaré | échouée | « ancre vue », « regard porté », « attendu contredit » : `DEFAUT_APPLICATIF` |
| `NON_CONSTATABLE`, ancre non vue, colonne non vue, référence absente | rien ne permet de juger | échouée | « cible introuvable » : `DEFAUT_PARCOURS` |
| `NON_CONSTATABLE`, ensemble vide | il n'y a rien à examiner | échouée | « ensemble vide » : `INDETERMINE` |
| `NON_CONSTATABLE`, canal non perçu, capture absente | une preuve manque | échouée | « preuve manquante » : `INDETERMINE`, critère « non vérifié » |
| regards discordants, ou zone instable à chaque regard | la page bouge | échouée | `INSTABILITE` |

### 6.9 Témoignage (D25.INV-7)

Chaque étape `verifier` rend, réussie ou non, un témoignage versé au résultat d'étape, puis au journal de tests (module `journal`) :

```json
{
  "etat": "CONTREDIT",
  "motif": null,
  "portee": "les 5 en-têtes de colonne du tableau « REE »",
  "canaux": ["vue"],
  "comparaison": "texte exact, espaces normalisés, casse ignorée",
  "vu": ["[vue] au bord gauche : « Statut »", "[vue] « Checklist » en position 5 sur 5 en partant de la gauche"],
  "nonVu": ["[vue] « checklist » au bord gauche"],
  "remarques": ["canal lecteur, non demandé (constaté) : vu, lu en premier : « Checklist », sur 5 en-têtes de colonne"],
  "regards": 5
}
```

Le témoignage décrit, il n'interprète pas : il ne nomme ni classe, ni composant, ni cause dans le code. La cause présumée reste au module `verdict`.

### 6.10 Cycle de l'échelle Étape, pour un attendu perceptif

| Phase | Opération |
|---|---|
| E1 Éléments | attendu, canaux, comparaison, références ratifiées |
| E2 Espace | zone résolue ; ancre vue ou non |
| E3 Engendrent | regarder : arbres, capture, parcours clavier ; aucune mutation |
| E4 État | constater, fonction pure de la perception |
| E5 Expression | témoignage, perception et capture scellées |
| E6 Évolutif | second regard, interrogation suivante, réessai borné |
| E7 Environnement | résultat d'étape remonté au scénario |

### 6.11 Frontière avec l'accessibilité (D19)

Constater le rôle, le nom accessible d'un élément ou l'atteinte au clavier, c'est rendre compte de ce que perçoit une personne : cela relève de D25. Juger la conformité d'un écran à un référentiel (RGAA, WCAG) reste l'action `auditer`, réservée (point E2) : D25 n'emploie pas axe-core et ne rend aucun verdict d'accessibilité.

## 7. Autres actions

| Action | Rôle |
|---|---|
| `sonder()` | requête HTTP vers l'URL de base et, si le profil la déclare, vers l'URL de santé de l'API ; rend `{ repond, statut, dureeMs }` |
| `instantane(url)` | pour le `scanner` : navigation seule, instantané ARIA en JSON, capture masquée |
| `resoudre(cibles)` | pour le `preparateur` : résout des cibles dans la page courante ou un instantané |
| `jouer(parcours, mode)` | joue un parcours ; `mode` : `probatoire` ou `campagne` ; rend les résultats d'étape, les témoignages et les preuves |
| `designer()` | ouvre la fenêtre et laisse l'opérateur désigner un élément (`page.pickLocator()`, Playwright 1.59 ou plus récent) ; rend la cible correspondante |
| `capturerReference(cible, nom)` | capture un élément visible pour proposer une référence de pictogramme, à ratifier en CP-2 avec le profil |
| `reconstater(preuves)` | recalcule le constat d'une étape depuis ses preuves scellées, sans navigateur ; rend `{ identique, constat }` |

Événements : `session.expiree`, `etape.jouee`, `origine.bloquee`.

## 8. Simulation

- Tests unitaires : un monde simulé remplace Playwright. Il décrit des pages par leur arbre ARIA et accepte des défauts injectés : `cible-obsolete`, `session-expiree`, `defaut-applicatif`, `instabilite`, `application-injoignable`. Depuis 1.3.0, il décrit aussi des perceptions : arbre avec les boîtes, capture, arrêts du clavier ; le constat se teste sur elles, sans navigateur.
- Tests d'intégration : Playwright pilote l'application de démonstration servie sur `127.0.0.1` par les tests, avec un fournisseur SSO simulé sur une autre origine. Aucun accès réseau. L'application de démonstration comprend la page de l'exemple TAB-1 et ses contre-épreuves (section 11).

## 9. Pièges connus

- **Attente d'une durée** : jamais ; un rendu Angular différé s'attend par un état.
- **Rejeu d'un clic « Enregistrer »** : une mutation exécutée ne se rejoue pas, même si la capture qui suit échoue.
- **Trace non expurgée** : l'archive de trace contient les en-têtes réseau ; elle passe par l'expurgation avant d'être gardée.
- **Identifiant saisi dans la page du fournisseur** : jamais, même en simulation.
- **Absence prise sur une page pas encore prête** : « l'élément n'est pas visible » est vrai sur une page vide ou en cours de chargement ; le parcours attend la fin du chargement (`attendre`), et l'absence exige son ancre.
- **Ordre du DOM pris pour l'ordre vu** : `th:first-child` est à droite en `dir="rtl"`, et l'ordre `order` d'une grille CSS ne change pas le DOM ; seules les boîtes disent la gauche et la droite.
- **Sous-chaîne prise pour le texte** : `getByText('REE')` et `getByRole(…, { name: 'REE' })` sans `exact` trouvent « REE 2026 » ; un attendu perceptif déclare toujours sa comparaison.
- **Pictogramme reconnu par sa classe** : `pi-eye` ou `<mat-icon>visibility</mat-icon>` disent ce que le code voulait, pas ce qui s'affiche ; la ressemblance à une référence ratifiée le dit.
- **Liens homonymes au clavier** : deux liens de même nom et de même adresse dans une ligne sont deux arrêts ; le repère porte aussi la position dans la zone.
- **Focus resté sur la page** : le parcours clavier rend le focus, pour que le contour de focus ne change pas la capture suivante.

## 10. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| NA1 | D4.INV-1 | seul `src/agents/navigateur/` importe `playwright` (analyse des sources) |
| NA2 | D4.INV-2 | une navigation vers une origine non déclarée est bloquée avant chargement ; le journal porte l'origine visée |
| NA3 | D4.INV-3 | après une campagne, aucun cookie ni jeton n'apparaît dans le journal, les preuves, la configuration ou les contextes du moteur |
| NA4 | D4.INV-3 | une trace conservée ne contient aucune valeur d'en-tête `Authorization`, `Cookie` ou `Set-Cookie` |
| NA5 | D4.INV-3 | le profil de session est créé hors du projet, en mode 0700, ses fichiers en 0600 |
| NA6 | D4.INV-4 | les sources du module n'emploient ni `page.evaluate`, ni `addScriptTag`, ni `addInitScript` |
| NA7 | D4.INV-5 | les sources n'emploient pas `waitForTimeout` ; un `attendre` sur un élément qui apparaît après 2 secondes réussit sans durée fixe |
| NA8 | D4.INV-6 | une étape `cliquer` de mutation exécutée n'est pas rejouée quand l'étape suivante échoue |
| NA9 | D4.INV-6 | une étape `verifier` qui échoue puis réussit au premier réessai est classée `INSTABILITE` |
| NA10 | D4.INV-7 | avec la stratégie `integree` et un fournisseur simulé qui connecte sans saisie, CP-0 ne s'ouvre pas |
| NA11 | D4.INV-7 | quand le fournisseur simulé exige une saisie, CP-0 s'ouvre ; il ne se ferme qu'après l'accès à la page protégée |
| NA12 | point E4 | la stratégie `etat` est refusée au démarrage |
| NA13 | point E2 | un parcours qui contient `auditer` n'est pas joué : « action réservée » |
| NA14 | D7.INV-3 | une étape `suppression` sur un élément sans préfixe n'est pas jouée et bloque le scénario |
| NA15 | D25.INV-1 | en perception simulée, une colonne lue en premier mais dont la boîte est la plus à droite est vue au bord droit ; la remarque cite l'ordre de lecture ; les sources du constat n'emploient ni `getAttribute`, ni `textContent`, ni évaluation |
| NA16 | D25.INV-2 | chaque constat de la recette TAB-1 se recalcule à l'identique depuis ses preuves ; une capture altérée rend « capture altérée » |
| NA17 | D25.INV-3 | sur une page sans tableau, l'absence au bord droit est `NON_CONSTATABLE`, et le témoignage cite ce qui est vu à la place ; un en-tête de boîte nulle ne compte pas comme ancre |
| NA18 | D25.INV-4 | `chaqueCellule` sur un tableau sans ligne est `NON_CONSTATABLE`, motif `ensemble-vide` ; le critère est « non vérifié », jamais « conforme » |
| NA19 | D25.INV-5 | un attendu sans `comparaison` est refusé ; « REE 2026 » ne vaut pas « REE » en comparaison `exacte` ; « Checklist » vaut « checklist » en casse `ignoree` |
| NA20 | D25.INV-6 | l'œil barré n'est pas reconnu comme l'œil (ressemblance sous 0,80) ; une référence dont l'empreinte a changé n'est pas employée, le constat est `NON_CONSTATABLE` sans réessai |
| NA21 | D25.INV-7 | une étape `verifier` réussie porte son témoignage ; un canal déclaré non perçu rend le constat `NON_CONSTATABLE` ; une `verifier` échouée n'empêche pas la suivante d'être jouée |
| NA22 | D25.INV-8 | une zone dont la géométrie change entre les deux arbres d'un regard ne donne aucun constat, un texte qui change sans rien déplacer non ; un constat vu puis contredit au second regard ne rend pas l'étape réussie |
| NA23 | D25.INV-1 à D25.INV-8 | recette TAB-1 : la page conforme et treize contre-épreuves reçoivent chacune leurs verdicts attendus et les fragments attendus de leur témoignage (section 11) |

## 11. Exemple TAB-1 : une personne regarde un tableau

La demande : la colonne « checklist » est à gauche du tableau et pas à sa droite (CA01) ; ses données sont des liens, accessibles par une icône « œil » (CA02) ; le titre du tableau est le seul mot « REE » (CA03).

```json
{
  "id": "P/TAB-1-S01", "version": 1, "scenario": "TAB-1-S01", "criteres": ["TAB-1-CA01", "TAB-1-CA02", "TAB-1-CA03"],
  "etapes": [
    { "n": 1, "action": "naviguer", "url": "/montableau.html" },
    { "n": 2, "action": "attendre", "cible": { "texte": "Chargement en cours" }, "etat": "masque" },
    { "n": 3, "action": "verifier", "critere": "TAB-1-CA01", "cible": { "role": "table" }, "canaux": ["vue"],
      "attendu": { "position": { "role": "columnheader", "nom": "checklist", "bord": "gauche", "comparaison": { "mode": "exacte", "casse": "ignoree" } } } },
    { "n": 4, "action": "verifier", "critere": "TAB-1-CA01", "cible": { "role": "table" }, "canaux": ["vue"],
      "attendu": { "absence": { "role": "columnheader", "nom": "checklist", "bord": "droite", "comparaison": { "mode": "exacte", "casse": "ignoree" } } } },
    { "n": 5, "action": "verifier", "critere": "TAB-1-CA02", "cible": { "role": "table" }, "canaux": ["vue", "lecteur", "clavier"],
      "attendu": { "chaqueCellule": { "colonne": "checklist", "comparaison": { "mode": "exacte", "casse": "ignoree" }, "auMoins": 1, "contient": { "lien": { "icone": "oeil" } } } } },
    { "n": 6, "action": "verifier", "critere": "TAB-1-CA03", "cible": { "role": "table" }, "canaux": ["vue", "lecteur"],
      "attendu": { "titre": { "texte": "REE", "comparaison": { "mode": "exacte", "casse": "exacte" } } } }
  ]
}
```

Le champ `origine` du parcours est omis ici pour la lecture.

Contre-épreuves de l'application de démonstration, chacune ne change qu'un aspect de la page conforme, et verdicts attendus :

| Page | CA01 | CA02 | CA03 | Ce que le témoignage doit dire |
|---|---|---|---|---|
| conforme | conforme | conforme | conforme | « Checklist » au bord gauche, « Statut » au bord droit ; l'œil dans 3 cellules sur 3 ; 3 liens nommés, 3 atteints à la touche Tab ; légende et nom accessible « REE » |
| colonne à droite | non conforme | conforme | conforme | au bord gauche, « Référence » ; « Checklist » au bord droit |
| colonne doublée | non conforme | conforme | conforme | « Checklist » aux deux bords ; 6 cellules examinées |
| `dir="rtl"` | non conforme | conforme | conforme | au bord gauche, « Statut » ; remarque : « Checklist » lue en premier |
| œil barré | conforme | non conforme | conforme | le dessin ne ressemble pas à l'œil ; les liens sont nommés |
| lien sans nom | conforme | non conforme | conforme | l'œil est vu ; un lecteur d'écran annonce seulement « lien » |
| icône sans lien | conforme | non conforme | conforme | l'œil est vu ; aucun lien, rien à atteindre au clavier |
| lien hors clavier (`tabindex="-1"`) | conforme | non conforme | conforme | l'œil est vu, le lien est nommé, il n'est pas atteint à la touche Tab |
| titre « REE 2026 » | conforme | conforme | non conforme | légende « REE 2026 » ; non vu, « REE » seul |
| titre au-dessus, non associé | conforme | conforme | non conforme | vu au-dessus du tableau, « REE » ; le tableau n'a pas de nom accessible |
| tableau sans ligne | conforme | non vérifié | conforme | l'en-tête est vu ; aucune ligne de données sous l'en-tête |
| service indisponible, sans tableau | non vérifié | non vérifié | non vérifié | le tableau, nulle part ; vu à la place, « Le service est indisponible. » |
| chargement en 1,5 s | conforme | conforme | conforme | comme la page conforme, sans attente de durée |
| chronomètre dans la colonne Date, à chaque image | conforme | conforme | conforme | comme la page conforme : un texte qui change ne rend pas la zone instable |

## 12. Fichiers à produire

- `src/agents/navigateur/agent.js`, `src/agents/navigateur/session.js`, `src/agents/navigateur/origines.js`
- `src/agents/navigateur/actions.js`, `src/agents/navigateur/cibles.js`, `src/agents/navigateur/etape.js` (cycle Étape)
- `src/agents/navigateur/regard.js` (regard, parcours clavier, capture de référence), `src/agents/navigateur/constats.js` et `src/agents/navigateur/vision.js` (fonctions pures, D25)
- `src/agents/navigateur/preuves.js`, `src/agents/navigateur/expurgation.js`, `src/agents/navigateur/sonde.js`
- `src/agents/navigateur/monde-simule.js`
- `schemas/perception.json`
- `test/navigateur/*.test.js`, `test/fixtures/appli-web/` (application de démonstration, page de l'exemple TAB-1 et ses contre-épreuves, fournisseur SSO simulé)
<<<FIN modules/navigateur/SKILL.md>>>

<<<FICHIER modules/scanner/SKILL.md>>>
---
name: scanner
description: Cartographie de l'application en lecture seule (routes Angular dont celles chargées à la demande, gabarits analysés par le compilateur Angular du projet, éléments interactifs avec rôle, nom accessible et identifiant de test, fragilités de ciblage, points d'API Spring appariés aux appels des services Angular, impact justifié d'un fichier modifié, état git de la racine à l'ouverture d'une campagne, scan incrémental par empreintes, relevé des écrans en marche par navigations seules). À implémenter au lot 3.
dimensions: [D5]
status: active
---

# Module `scanner` (D5)

Le `scanner` est le seul lecteur du code source de l'application. Il produit la carte applicative : ce qui existe, où, et comment l'atteindre. Il ne modifie rien.

## 1. Lecture confinée (D5.INV-1)

- La racine du projet de l'application vient du profil d'environnement. Le scanner résout chaque chemin par `realpath` et refuse, avec l'erreur `LECTURE_HORS_RACINE`, tout chemin qui en sort, y compris par lien symbolique.
- Il ouvre les fichiers en lecture seule et n'appelle aucune fonction d'écriture du système de fichiers.
- Il lit git en lecture seule, par quatre commandes et aucune autre : `git diff --name-only <plage>` et `git ls-files` pour les changements ; `git rev-parse HEAD` et `git status --porcelain --untracked-files=no` pour l'état de la racine à l'ouverture d'une campagne. Chacune est lancée avec `git --no-optional-locks`, pour que git ne réécrive pas son index au passage.

## 2. Scan statique du front

- Routes : les configurations de routes (`provideRouter`, `Routes`, `loadComponent`, `loadChildren`, gardes `canActivate`, `canMatch`), y compris les routes chargées à la demande, avec leur composant.
- Gabarits : analysés par le compilateur Angular du projet lui-même (`@angular/compiler` de son `node_modules`, fonction `parseTemplate`), qui comprend la syntaxe de contrôle `@if`, `@for` et `@switch`. TypeScript est lu par le paquet `typescript` du projet. Aucune dépendance n'est ajoutée à Agent2Test.
- Éléments interactifs : `button`, `a[href]`, `input`, `select`, `textarea`, éléments à rôle ARIA interactif. Pour chacun : rôle présumé, nom accessible (libellé associé, `aria-label`, `aria-labelledby`, texte, clé de traduction résolue dans les fichiers de traduction du profil), identifiant de test (attribut déclaré au profil, par exemple `data-testid`).
- Fragilités de ciblage : chaque élément interactif sans nom accessible y figure, avec son fichier et sa ligne (D5.INV-3).

## 3. Scan statique du back et appariement

- Points d'API : les classes `@RestController` ou `@Controller`, leur `@RequestMapping`, et les méthodes `@GetMapping`, `@PostMapping`, `@PutMapping`, `@PatchMapping`, `@DeleteMapping`, `@RequestMapping(method = …)`. Résultat : verbe, chemin complet, fichier, ligne.
- Appels du front : les appels `HttpClient` des services Angular (`get`, `post`, `put`, `patch`, `delete`, `request`), avec leur URL littérale ou gabarit.
- Appariement de chaque appel à un point d'API, avec la confiance `exacte`, `par motif` (variables de chemin) ou `non apparié`.

## 4. Impact (D5.INV-4)

`impact(changements)` rend, pour chaque fichier modifié, les écrans atteints et, pour chacun, le chemin qui le justifie :

```json
{ "fichier": "src/main/java/…/FeedbackExportController.java",
  "ecrans": [{ "route": "/retours", "chemin": ["FeedbackExportController.java", "GET /api/v1/feedbacks/export", "FeedbackService.exporter", "FeedbackListComponent", "/retours"] }] }
```

Un fichier du front mène directement au composant, puis aux routes qui l'affichent.

## 5. Scan incrémental (D5.INV-5)

Le scanner garde l'empreinte SHA-256 de chaque fichier analysé. Un second scan sans fichier modifié ne réanalyse aucun fichier et rend la carte en vigueur ; un fichier modifié est réanalysé seul, avec ce qui en dépend.

## 6. Relevé des écrans en marche (D5.INV-2)

- Le scanner demande au `navigateur` `instantane(url)` pour chaque écran impacté : navigation seule, jamais de clic, de saisie ni de soumission.
- Chaque écran relevé produit un instantané ARIA (`page.ariaSnapshotJSON()`, Playwright 1.63 ou plus récent) et une capture dont les zones sensibles du profil sont masquées.
- Tout écart entre deux relevés du même écran est signalé (`carte.ecart`).
- Le relevé s'arrête au budget de la configuration humaine (30 écrans par défaut) et liste les écrans non relevés.

## 7. Revue par le moteur, en option

Quand la configuration l'active, la fiche `scanner` propose un appariement pour les appels `non apparié`. La proposition est validée par schéma, marquée comme production du moteur, et ne remplace jamais un appariement `exacte`.

## 8. Actions et événements

| Action | Rôle |
|---|---|
| `scanner({ mode, portee })` | scan statique, complet ou incrémental ; `mode` : `statique`, `dynamique`, `complet` |
| `carte(filtre)` | carte en vigueur |
| `impact(changements)` | écrans atteints et chemins justificatifs |
| `etatGit()` | commit `HEAD` de la racine et fichiers suivis modifiés, chemins relatifs à la racine avec `/` pour séparateur ; appelé par le `plan` à l'ouverture d'une campagne |
| `configuration()` | éléments du projet utiles au profil d'environnement (URL de base, proxy, fichiers de traduction, attribut d'identifiant de test), chacun avec le fichier dont il vient |

Événements : `carte.mise_a_jour`, `carte.ecart`.

## 9. Pièges connus

- **Analyse du HTML par expressions régulières** : les blocs `@if` et `@for` la mettent en échec ; le compilateur du projet est la référence.
- **Clé de traduction non résolue** : le nom accessible est la clé, et l'élément est signalé fragile.
- **Relevé qui « explore »** : un clic pour ouvrir un menu est une action ; le relevé ne le fait pas.

## 10. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| CT1 | D5.INV-1 | un chemin `../secret.txt` et un lien symbolique vers l'extérieur sont refusés `LECTURE_HORS_RACINE` |
| CT2 | D5.INV-1 | après un scan complet, l'arborescence du projet de démonstration est identique, octet pour octet |
| CT3 | D5.INV-2 | le relevé d'un écran ne déclenche aucun clic, aucune saisie, aucune soumission (journal des actes du navigateur) |
| CT4 | D5.INV-3 | un bouton sans nom accessible figure dans les fragilités, avec fichier et ligne |
| CT5 | D5.INV-4 | un contrôleur Spring modifié mène à l'écran qui appelle son point d'API, avec le chemin complet |
| CT6 | D5.INV-5 | un second scan sans modification ne réanalyse aucun fichier ; une modification réanalyse ce seul fichier |
| CT7 | D5.INV-4 | une route `loadComponent` apparaît dans la carte avec son composant et ses gardes |
| CT8 | D5.INV-3 | un gabarit avec `@if`, `@for` et `@switch` est analysé sans erreur |
| CT9 | D5.INV-2 | le relevé s'arrête au budget et liste les écrans non relevés |
| CT10 | D5.INV-1 | `etatGit()` rend le commit `HEAD` et les fichiers suivis modifiés du projet de démonstration ; le journal des commandes ne montre aucune commande git hors des quatre permises |

## 11. Fichiers à produire

- `src/agents/scanner/agent.js`, `src/agents/scanner/confinement.js`
- `src/agents/scanner/front/{routes,gabarits,elements,traductions}.js`, `src/agents/scanner/back/controleurs.js`, `src/agents/scanner/appariement.js`
- `src/agents/scanner/impact.js`, `src/agents/scanner/empreintes.js`, `src/agents/scanner/releve.js`, `src/agents/scanner/git.js`
- `test/scanner/*.test.js`, `test/fixtures/appli/` (projet de démonstration Angular et Spring, sources seulement)
<<<FIN modules/scanner/SKILL.md>>>

<<<FICHIER modules/stratege/SKILL.md>>>
---
name: stratege
description: Sélection des tests essentiels d'une demande (impact déterministe par la carte, traçabilité des critères cités, score de risque explicable décomposé par facteur, revue par le moteur motivée, paliers P1 confirmation, P2 non-régression ciblée dans le budget, P3 socle, écartés motivés et trous de couverture, repli sans moteur, ratification en CP-1, mesures de précision et d'échappements). Agent cognitif, à implémenter au lot 5.
dimensions: [D6]
status: active
---

# Module `stratege` (D6)

Le `stratege` répond à la question centrale : quels scénarios jouer pour cette demande. Sa sélection est justifiable devant un développeur : chaque choix a un motif, chaque score se décompose.

## 1. Entrées

- la demande et ses critères cités (module `plan`) ;
- le plan figé de la campagne : scénarios jouables, criticité, socle ;
- la carte et l'impact des changements (module `scanner`) ;
- l'historique : derniers verdicts, instabilité, date de dernière exécution ;
- la mémoire : demandes semblables, échappements passés (module `memoire`).

## 2. Procédé en quatre temps

1. **Impact déterministe** : les fichiers modifiés mènent aux écrans par `scanner.impact` ; les scénarios qui traversent ces écrans sont candidats au palier P2.
2. **Traçabilité** : les critères cités mènent aux scénarios jouables qui les couvrent ; ils forment le palier P1 (D6.INV-1).
3. **Score de risque**, pour chaque candidat de P2 :

   score = Σ poids × facteur, pour les facteurs `impact` (écran touché directement), `voisinage` (composant ou service partagé), `criticite` (haute 1, moyenne 0,5, basse 0), `historique` (part d'échecs sur les dix derniers passages), `anciennete` (jours depuis le dernier passage, ramenés entre 0 et 1 sur 30 jours), moins `instabilite` (taux d'instabilité). Chaque facteur est entre 0 et 1 ; les poids sont des règles modifiables (module `referentiel`).
4. **Revue par le moteur** (fiche `stratege`) : elle relie la demande aux écrans quand le graphe ne suffit pas, motive chaque scénario retenu en une phrase et signale les trous de couverture. Elle peut ajouter ou retirer un scénario de P2, jamais sans motif. Après elle, P1 et P3 sont revérifiés (D6.INV-1, D6.INV-2).

## 3. Sortie

| Palier | Contenu | Règle |
|---|---|---|
| P1 Confirmation | scénarios jouables qui couvrent un critère cité | tous, obligatoirement |
| P2 Non-régression ciblée | scénarios des écrans impactés ou voisins | par score décroissant, tant que la durée estimée tient dans le budget de la configuration humaine (45 minutes par défaut) |
| P3 Socle | scénarios jouables étiquetés `@socle`, ou `Socle : oui` | toujours |
| Écartés | le reste | listés, avec leur motif |
| Trous | critères cités sans scénario jouable | listés ; jamais comblés |

La durée estimée d'un scénario est la médiane de ses trois derniers passages, ou 20 secondes par étape s'il n'a jamais été joué.

```json
{
  "campagne": "C-20261021-001",
  "revue": "gemini",
  "paliers": {
    "P1": [{ "scenario": "ECR-77-S01", "motif": "couvre ECR-77-CA01, cité par la demande" }],
    "P2": [{ "scenario": "contrats/S-12.1", "motif": "écran /retours impacté par FeedbackExportController",
             "score": 0.71, "facteurs": { "impact": 1, "voisinage": 0, "criticite": 0.5, "historique": 0.1, "anciennete": 0.4, "instabilite": 0 } }],
    "P3": [{ "scenario": "socle/S-1.1", "motif": "parcours critique du socle" }]
  },
  "ecartes": [{ "scenario": "ECR-77-S02", "motif": "non jouable : limité au back" }],
  "trous": []
}
```

Chaque élément de P1, P2, P3 et des écartés porte un motif d'une phrase ; chaque élément de P2 porte son score décomposé (D6.INV-3). Les motifs rédigés par le moteur sont marqués comme tels (D10.INV-3).

## 4. Ratification (D6.INV-4) et repli (D6.INV-5)

- La sélection ouvre CP-1. Aucune préparation ne démarre avant la décision ; une correction exige un commentaire.
- Si le moteur est indisponible ou si sa sortie reste non conforme après 3 renvois, la sélection déterministe des temps 1 à 3 est présentée seule, avec la marque « sans revue du moteur ».

## 5. Mesures

Le `reflexif` mesure, sur la durée : la précision (part des scénarios retenus qui traversent effectivement un écran impacté), les échappements (défauts trouvés plus tard par un scénario écarté, ou déclarés par un humain) et la stabilité de la sélection pour des demandes semblables. Ces mesures fondent ses propositions de recalibrage des poids.

## 6. Pièges connus

- **P1 amputé par la revue** : la revue ne peut retirer aucun scénario de P1 ni de P3 ; la revérification l'impose.
- **Budget appliqué à P1** : seul P2 est soumis au budget.
- **Score opaque** : un score sans ses facteurs est un écart.

## 7. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| ST1 | D6.INV-1 | une revue du moteur qui retire un scénario de P1 est corrigée : le scénario revient, et l'écart est journalisé |
| ST2 | D6.INV-1 | les scénarios non jouables d'un critère cité n'entrent pas en P1 ; le critère figure en trou si aucun n'est jouable |
| ST3 | D6.INV-2 | tous les scénarios `@socle` jouables sont en P3, même hors de l'impact |
| ST4 | D6.INV-3 | chaque scénario retenu ou écarté a un motif ; chaque score de P2 se décompose en six facteurs dont la somme pondérée redonne le score |
| ST5 | D6.INV-3 | P2 s'arrête quand la durée estimée dépasserait le budget ; les suivants sont écartés avec le motif « hors budget » |
| ST6 | D6.INV-4 | avant la décision en CP-1, aucune action `preparer` n'est appelée |
| ST7 | D6.INV-5 | moteur `simulation` configuré en panne : la sélection déterministe est présentée, marquée « sans revue du moteur » |
| ST8 | D6.INV-1 | pour l'exemple ECR-77, P1 contient S01 et S04 ; S02 (limité au back) et S03 (en attente) sont écartés avec leur motif |

## 8. Fichiers à produire

- `src/agents/stratege/agent.js`, `src/agents/stratege/impact.js`, `src/agents/stratege/score.js`, `src/agents/stratege/paliers.js`, `src/agents/stratege/revue.js`
- `schemas/selection.json`
- `test/stratege/*.test.js`
<<<FIN modules/stratege/SKILL.md>>>

<<<FICHIER modules/preparateur/SKILL.md>>>
---
name: preparateur
description: Mise en place de l'exécution (profil d'environnement proposé avec la provenance de chaque valeur et ratifié en CP-2, parcours JSON au jeu d'actions fermé produits par le moteur à partir des étapes des scénarios, contrôles nommés, préfixe des données, cibles ordonnées, origine des productions, exécution probatoire avec preuves, versions, réparation bornée avec désignation par l'opérateur). Agent cognitif, à implémenter au lot 4.
dimensions: [D7]
status: active
---

# Module `preparateur` (D7)

Le `preparateur` rend jouables les scénarios retenus. Il fait rédiger les parcours par le moteur, les valide, les essaie, et les présente à la ratification. Il ne joue rien en campagne.

## 1. Profil d'environnement (D7.INV-5)

`amorcer(projet)` propose le profil à partir de `scanner.configuration()` et de la configuration humaine :

| Champ | Exemple | Provenance |
|---|---|---|
| `profil` | `local` | constant en 1.x (D18.INV-4) |
| `urlBase` | `http://localhost:4200` | `angular.json`, `proxy.conf.json` |
| `urlApi` | `http://localhost:8080` | `proxy.conf.json` |
| `urlSante` | `http://localhost:8080/actuator/health` | `application.yml`, ou « à renseigner » |
| `urlProtegee` | `/retours` | carte, première route gardée |
| `originesAutorisees` | application, API, fournisseur SSO | configuration humaine |
| `origineSso` | `https://sso.exemple.local` | configuration humaine |
| `strategieSession` | `integree` | configuration humaine |
| `attributIdentifiantTest` | `data-testid` | gabarits du projet |
| `fichiersTraduction` | `src/assets/i18n/fr.json` | `angular.json` |
| `masques` | par écran, liste de cibles à masquer | « à renseigner » |
| `racineProjet` | chemin du projet de l'application | configuration humaine |
| `racineTickets` | chemin du dépôt de tickets de l'application, où se lit le plan, depuis 1.7.2 ; facultatif | configuration humaine |
| `references.pictogrammes` | `oeil` : fichier PNG, empreinte, origine | captures proposées par `navigateur.capturerReference`, à partir d'un élément désigné par l'opérateur ou d'une page du système de design ; ratifiées avec le profil (D25.INV-6) |

Chaque valeur cite le fichier du projet dont elle vient, ou porte la marque « à renseigner ». Aucune campagne ne s'exécute tant que le profil n'est pas ratifié en CP-2 ; toute modification du profil crée une version nouvelle, à ratifier.

## 2. Schéma des parcours (D7.INV-1 à D7.INV-4, D7.INV-7)

```json
{
  "id": "P/ECR-77-S01",
  "version": 2,
  "scenario": "ECR-77-S01",
  "empreinteScenario": "<sha256 des étapes du scénario>",
  "criteres": ["ECR-77-CA01"],
  "origine": { "moteur": "gemini", "fiche": "preparateur@1.0.0+L2", "empreintePrompt": "<sha256>", "ratifiePar": "testeur", "ratifieLe": "2026-10-21" },
  "donnees": { "filtre": "A2T-{campagne}-export" },
  "etapes": [
    { "n": 1, "action": "naviguer", "url": "/retours" },
    { "n": 2, "action": "saisir", "cible": { "label": "Rechercher" }, "valeur": "{filtre}" },
    { "n": 3, "action": "cliquer", "cible": { "role": "button", "nom": "Exporter en CSV" } },
    { "n": 4, "action": "verifier", "critere": "ECR-77-CA01",
      "cible": { "role": "status" }, "attendu": { "contient": "retours-experience.csv" } }
  ]
}
```

Depuis 1.3.0, une étape `verifier` peut porter un attendu perceptif : `position`, `absence`, `chaqueCellule` ou `titre`, avec ses `canaux` et sa `comparaison` (module `navigateur`, sections 6.3 et 11).

Schéma fermé `schemas/parcours.json` et contrôles nommés :

| Contrôle | Règle |
|---|---|
| `parcours.actions-fermees` | chaque action appartient au jeu fermé du module `navigateur` ; `auditer` est rejetée « action réservée » (point E2) |
| `parcours.verifier-par-critere` | chaque critère de `criteres` est porté par au moins une étape `verifier` (D7.INV-2) |
| `parcours.prefixe-mutation` | dans un parcours qui comporte une mutation, toute valeur textuelle saisie commence par `A2T-{campagne}-` ; une valeur non textuelle déclare son `format` (nombre, date, option) ; la cible d'une `suppression` contient une donnée préfixée (D7.INV-3) |
| `parcours.cibles-ordonnees` | chaque cible emploie la première stratégie disponible dans l'ordre du profil ; une cible `css` porte un `motif` et entre dans les fragilités (D7.INV-7) |
| `parcours.origine` | `origine` est complet : moteur, fiche et version composée, empreinte du prompt ; `ratifiePar` et `ratifieLe` sont remplis à la ratification (D7.INV-4) |
| `parcours.urls` | chaque `naviguer` vise une URL relative à l'URL de base |
| `parcours.comparaison-declaree` | chaque attendu perceptif déclare sa `comparaison`, `mode` et `casse` (D25.INV-5) |
| `parcours.reference-ratifiee` | chaque pictogramme demandé (`contient.lien.icone`) a une référence ratifiée et intacte dans le profil (D25.INV-6) |
| `parcours.canaux` | chaque canal déclaré est possible pour son attendu ; un attendu perceptif sans `canaux` prend ceux par défaut, que le parcours ratifié inscrit (D25.INV-7) |

## 3. Préparer (D7.INV-6)

Avant les parcours, les scénarios retenus qui portent un prérequis de données reçoivent le kit test de la campagne, présenté en CP-2 avec le profil ; leurs parcours attendent son application déclarée (module `kit`). Puis `preparer(selection)` traite chaque scénario retenu :

1. Un parcours ratifié dont `empreinteScenario` égale celle du scénario courant est repris tel quel ; il ne repasse pas par CP-2.
2. Sinon, le moteur rédige le parcours (fiche `preparateur`) à partir des étapes du scénario, de ses critères, de la carte des écrans concernés (instantanés ARIA), du profil et des leçons actives.
3. La sortie est validée (D1.INV-3). Une sortie non conforme revient au moteur avec la liste de ses écarts, 3 fois au plus ; au-delà, CP-2 présente l'échec.
4. Chaque cible est résolue dans la carte de l'écran attendu (`navigateur.resoudre`), ou porte la marque « non résolue ».
5. Exécution probatoire (`navigateur.jouer(parcours, 'probatoire')`) : trace et capture par étape `verifier`.
6. CP-2 présente côte à côte le parcours, son résultat probatoire et ses preuves.

Un parcours ratifié qu'on modifie devient une version nouvelle, soumise à CP-2 (D7.INV-5).

## 4. Réparer (D7.INV-6)

`reparer(parcours, diagnostic)`, déclenché par un `DEFAUT_PARCOURS` ou par une demande en CP-3 :

- part du diagnostic de l'échec et d'un relevé neuf de l'écran concerné ;
- peut s'appuyer sur la désignation de l'élément par l'opérateur (`navigateur.designer`) ; la cible est construite à partir de cette désignation ;
- fait rédiger la correction par la fiche `reparation`, la valide, l'essaie ;
- crée une version nouvelle, soumise à CP-2 ;
- 2 réparations au plus par parcours et par campagne ; au-delà, CP-3 présente le parcours « non réparé ».

## 5. Actions et événements

| Action | Rôle |
|---|---|
| `amorcer(projet)` | profil d'environnement proposé |
| `preparer(selection)` | parcours repris ou rédigés, validés, essayés |
| `reparer(parcours, diagnostic)` | version réparée |

Événements : `profil.propose`, `parcours.propose`, `parcours.non_repare`.

## 6. Pièges connus

- **Parcours écrit en code** : un parcours est une donnée ; un champ `script` est un écart.
- **Préfixe oublié dans une donnée de recherche** : sans mutation, la saisie n'a pas besoin de préfixe ; avec mutation, toute valeur textuelle en porte un.
- **Ratification implicite** : un parcours non ratifié n'est jamais joué en campagne, même s'il a réussi à l'essai.
- **« Seulement » traduit par `contient`** : un critère qui dit « seulement », « exactement » ou « le seul mot » se traduit par une comparaison `exacte`.

## 7. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| PR1 | D7.INV-1 | un parcours avec une action `executer` est rejeté avant toute exécution |
| PR2 | D7.INV-1 | un parcours avec un champ inconnu est rejeté ; ses écarts sont listés |
| PR3 | D7.INV-2 | un parcours qui couvre deux critères mais n'en vérifie qu'un est rejeté |
| PR4 | D7.INV-3 | dans un parcours de création, une saisie « Nouveau contrat » sans préfixe est rejetée |
| PR5 | D7.INV-4 | un parcours sans empreinte de prompt est rejeté ; à la ratification, `ratifiePar` est rempli |
| PR6 | D7.INV-5 | un parcours essayé avec succès mais non ratifié n'est pas joué en campagne |
| PR7 | D7.INV-5 | un parcours ratifié et inchangé n'ouvre pas CP-2 ; une modification crée la version 3 et ouvre CP-2 |
| PR8 | D7.INV-6 | trois sorties non conformes de suite mènent CP-2 à présenter l'échec ; il n'y a pas de quatrième appel |
| PR9 | D7.INV-6 | une troisième réparation du même parcours dans la campagne est refusée ; CP-3 le présente « non réparé » |
| PR10 | D7.INV-7 | une cible CSS sans motif est rejetée ; avec un motif, elle est acceptée et entre dans les fragilités |
| PR11 | D7.INV-5 | le profil proposé cite la provenance de chaque valeur ou porte « à renseigner » ; une campagne attend sa ratification |
| PR12 | D7.INV-6 | une réparation part d'un relevé neuf de l'écran et du diagnostic, et peut reprendre la cible désignée par l'opérateur |
| PR13 | point E2 | un parcours qui contient une étape `auditer` est rejeté « action réservée » |
| PR14 | D25.INV-5 | un attendu `titre` sans `comparaison` est rejeté avant toute exécution |
| PR15 | D25.INV-6 | un attendu qui demande le pictogramme `oeil` est rejeté tant que sa référence n'est pas ratifiée, ou si son empreinte a changé |
| PR16 | D25.INV-7 | un attendu `titre` qui déclare le canal `clavier` est rejeté ; un attendu sans `canaux` reçoit ceux par défaut |

## 8. Fichiers à produire

- `src/agents/preparateur/agent.js`, `src/agents/preparateur/profil.js`, `src/agents/preparateur/generation.js`, `src/agents/preparateur/reparation.js`
- `schemas/parcours.json`, `schemas/profil-environnement.json`, contrôles nommés dans `src/noyau/controles.js`
- `test/preparateur/*.test.js`
<<<FIN modules/preparateur/SKILL.md>>>

<<<FICHIER modules/verdict/SKILL.md>>>
---
name: verdict
description: Jugement déterministe des résultats d'exécution (statuts d'étape, de scénario et de critère, causes présumées de la liste fermée avec leurs signaux, règles de classement ordonnées, empreintes SHA-256 des preuves, désaccords consignés à côté du verdict, session expirée sans échec imputé, défauts injectés en simulation). À implémenter au lot 4.
dimensions: [D8]
status: active
---

# Module `verdict` (D8)

Le `verdict` juge, nomme la cause présumée et scelle la preuve. Il est déterministe : il n'appelle pas le moteur.

## 1. Statuts (D8.INV-1)

| Niveau | Statuts |
|---|---|
| étape | réussie, échouée, bloquée, non jouée ; `INSTABILITE` pour un succès au réessai (D4.INV-6) |
| scénario | réussi, échoué, bloqué, non joué |
| critère | conforme, non conforme, non vérifié |

Règles du critère :

- **conforme** : chaque étape `verifier` qui le porte, dans les scénarios joués, est réussie, avec sa capture et son résultat d'étape scellés, et, pour un attendu perceptif, sa perception (D25.INV-2) ;
- **non conforme** : au moins une étape `verifier` qui le porte a échoué avec la cause `DEFAUT_APPLICATIF` ;
- **non vérifié** : dans tous les autres cas, avec le motif : preuve manquante, cause autre qu'applicative, instabilité, scénario non jouable ou non sélectionné, trou de couverture.

Les statuts dérivent des étapes `verifier`, donc des critères d'acceptation ; ni le code de l'application ni une mesure de couverture n'entrent dans le calcul.

## 2. Causes présumées (D8.INV-3)

Règles appliquées dans cet ordre ; la première qui s'applique l'emporte.

| Ordre | Cause | Signal | Suite |
|---|---|---|---|
| 1 | `SESSION_EXPIREE` | redirection vers l'origine du fournisseur SSO pendant le scénario | CP-0, puis rejeu du scénario depuis son début ; aucun échec imputé |
| 2 | `ENVIRONNEMENT` | application injoignable, réponse 5xx hors mutation, délai réseau dépassé, origine bloquée que le parcours ne visait pas | campagne suspendue si la cause revient sur 3 scénarios de suite |
| 3 | `DEFAUT_PARCOURS` | cible introuvable ou ambiguë, donnée refusée par un message de validation du formulaire ; pour un constat : ancre non vue, colonne non vue, référence de pictogramme absente | réparation (module `preparateur`), puis CP-2 |
| 4 | `INSTABILITE` | échec puis succès au réessai, à l'identique ; regards discordants, ou zone instable à chaque regard (D25.INV-8) | au-delà du seuil `instabilite.seuil`, quarantaine proposée en CP-4 |
| 5 | `DEFAUT_APPLICATIF` | cible résolue, action jouée, assertion contredite ; pour un constat : ancre vue, regard porté, attendu contredit | vue développeur ; confirmation en CP-3 |
| 6 | `INDETERMINE` | aucun signal discriminant ; ensemble vide (D25.INV-4) ; preuve manquante d'un canal | CP-3 |

Chaque échec cite les signaux qui fondent sa cause. Les règles de classement sont modifiables sous gouvernance (règle `causes.regles`) ; les définitions de « réussi » et d'« échoué » ne le sont pas.

## 3. Sceau (D8.INV-4)

Chaque verdict porte l'empreinte SHA-256 de chacune de ses preuves (captures, trace, instantané ARIA) et celle de ses résultats d'étape sérialisés en JSON canonique. Un verdict dont une preuve est absente ou dont l'empreinte ne correspond plus fait passer le critère à « non vérifié : preuve manquante ».

## 4. Désaccords (D8.INV-2)

- En CP-3, le testeur confirme ou conteste. Une contestation crée un enregistrement `desaccord` : verdict visé, auteur, cause ou statut proposé, commentaire, date.
- Le verdict initial n'est jamais modifié ; le journal de tests présente les deux côte à côte.
- Un reclassement de cause par l'humain est un désaccord ; le `reflexif` s'en sert (D14.INV-3).

## 5. Session expirée (D8.INV-5)

Un scénario interrompu par `SESSION_EXPIREE` ne reçoit pas de verdict d'échec. L'orchestrateur ouvre CP-0, puis rejoue le scénario depuis son début ; seul le passage complet est jugé. Le journal garde le passage interrompu.

## 6. Simulation

Le monde simulé du `navigateur` injecte cinq défauts ; chacun doit recevoir sa cause : `cible-obsolete` → `DEFAUT_PARCOURS`, `session-expiree` → `SESSION_EXPIREE`, `defaut-applicatif` → `DEFAUT_APPLICATIF`, `instabilite` → `INSTABILITE`, `application-injoignable` → `ENVIRONNEMENT`.

## 7. Actions et événements

| Action | Rôle |
|---|---|
| `juger(resultats)` | statuts, causes, signaux, empreintes ; rend le verdict de chaque scénario et de chaque critère |
| `contester(verdict, desaccord)` | consigne un désaccord transmis par l'orchestrateur |

Événement : `verdict.rendu`.

## 8. Pièges connus

- **Défaut applicatif présumé d'office** : une cible introuvable est un défaut de parcours ; l'application n'est mise en cause que si l'action a eu lieu et que l'assertion est contredite.
- **« Conforme » sur un succès au réessai** : l'étape est `INSTABILITE`, et le critère « non vérifié ».
- **Verdict corrigé après contestation** : jamais ; le désaccord est consigné à côté.

## 9. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| VE1 | D8.INV-1 | un critère dont la capture de l'étape `verifier` manque est « non vérifié : preuve manquante » |
| VE2 | D8.INV-1 | un critère dont toutes les étapes `verifier` sont réussies et scellées est « conforme » |
| VE3 | D8.INV-1 | un critère porté par une étape `INSTABILITE` est « non vérifié : instabilité » |
| VE4 | D8.INV-2 | une contestation en CP-3 crée un désaccord ; le verdict initial reste identique, empreinte comprise |
| VE5 | D8.INV-3 | chacun des cinq défauts injectés en simulation reçoit la cause attendue, avec ses signaux |
| VE6 | D8.INV-3 | une cible introuvable donne `DEFAUT_PARCOURS`, jamais `DEFAUT_APPLICATIF` |
| VE7 | D8.INV-4 | chaque verdict porte l'empreinte de chacune de ses preuves ; une preuve altérée rend le critère « non vérifié » |
| VE8 | D8.INV-5 | un scénario interrompu par la session ne reçoit pas d'échec ; après CP-0, le passage complet est jugé |
| VE9 | D8.INV-3 | un échec sans signal discriminant est `INDETERMINE` et présenté en CP-3 |
| VE10 | D25.INV-4 | une étape `chaqueCellule` sur un ensemble vide est `INDETERMINE` ; son critère est « non vérifié », jamais « conforme » |
| VE11 | D25.INV-8 | une étape aux regards discordants est `INSTABILITE` ; son critère est « non vérifié : instabilité » |
| VE12 | D25.INV-2 | un critère dont la perception scellée ne correspond plus à son empreinte est « non vérifié : preuve manquante » |

## 10. Fichiers à produire

- `src/agents/verdict/agent.js`, `src/agents/verdict/statuts.js`, `src/agents/verdict/causes.js`, `src/agents/verdict/sceau.js`, `src/agents/verdict/desaccords.js`
- `schemas/verdict.json`
- `test/verdict/*.test.js`
<<<FIN modules/verdict/SKILL.md>>>

<<<FICHIER modules/orchestrateur/SKILL.md>>>
---
name: orchestrateur
description: Pilotage d'Agent2Test (cycles 7E des échelles Système, Campagne et Scénario, campagne nominale de la demande au journal de tests, ouverte à la main ou depuis une remise reçue, toujours par un humain, points de contrôle CP-0 à CP-5 et leur niveau d'autonomie fixé par l'humain, décisions tracées, sonde avant exécution, file et verrou par application, arrêt d'urgence, reprise après redémarrage, préalable de batch confié au développeur). À implémenter au lot 4.
dimensions: [D9]
status: active
---

# Module `orchestrateur` (D9)

L'`orchestrateur` déroule les cycles des échelles Système, Campagne et Scénario, avec la seule classe `Cycle7E` du noyau. Il tient la file des campagnes, les verrous et les points de contrôle. Il ne juge pas et ne rédige rien.

## 1. Campagne nominale

```mermaid
sequenceDiagram
  autonumber
  actor H as Opérateur
  participant I as tableau-de-bord ou mcp
  participant O as orchestrateur
  participant P as plan
  participant N as navigateur
  participant S as scanner
  participant T as stratege
  participant R as preparateur
  participant V as verdict
  participant J as journal
  H->>I: demande et dossier du plan
  I->>O: lancer(demande)
  Note over O: E1 Éléments
  O->>P: ouvrir(demande)
  P-->>O: plan figé, critères cités, trous
  Note over O: E2 Espace
  O->>N: sonder() puis session.etablir()
  opt connexion silencieuse impossible
    N-->>H: CP-0 fenêtre de connexion
    H->>N: connexion, vérifiée par le système
  end
  O->>S: scanner, impact, relevé
  Note over O: E3 Engendrent
  O->>T: selectionner(campagne)
  T-->>O: P1, P2, P3, écartés, trous
  O-->>H: CP-1 sélection
  H->>O: valider, corriger ou rejeter
  O->>R: preparer(sélection)
  R-->>O: parcours et preuves probatoires
  O-->>H: CP-2 profil et parcours nouveaux
  H->>O: valider
  loop chaque scénario retenu
    opt préalable de batch
      O-->>H: CP-5 lancer le batch, puis confirmer
      H->>O: batch terminé
    end
    O->>N: jouer(parcours, campagne)
    N-->>O: résultats d'étape et preuves
  end
  Note over O: E4 État
  O->>V: juger(résultats)
  Note over O: E5 Expression
  O->>J: rapport(campagne)
  O-->>H: CP-3 échecs, indéterminés, bloqués
  H->>O: confirmer, contester ou réparer
  Note over O: E6 Évolutif, E7 Environnement
  O-)J: campagne.close vers apprenant, reflexif, memoire
```

À l'E2, l'orchestrateur demande aussi `referentiel.epingler(campagne)` : toute la campagne lit fiches et règles à travers cet instantané (D15.INV-1).

Une campagne s'ouvre aussi depuis une remise reçue, déposée par l'opérateur ou lue dans une boîte d'Agent2Dev : l'orchestrateur la garde, avec son état, sans rien lancer, jusqu'à ce qu'un testeur ou le développeur l'ouvre ; `lancer` reçoit alors la remise, la racine se retrouve par le commit remis, et `plan.ouvrir` vérifie que la remise n'est pas périmée avant tout le reste (module `echange`, section 4).

## 2. Points de contrôle (D9.INV-1, D9.INV-2)

- Un point ouvert met la campagne en attente ; l'événement `point.ouvert` alerte le tableau de bord et le MCP.
- Le niveau d'autonomie de chaque point se lit dans `configuration/humaine.json` : `tout` présente tout ; `ecarts` ne présente que ce qui est nouveau ou modifié. Quand il n'y a rien de nouveau, par exemple des parcours tous ratifiés et inchangés, le point n'a rien à présenter et ne s'ouvre pas ; ce n'est pas un point sauté.
- Aucune phase ne consomme une sortie qui attend une ratification : la préparation attend CP-1, l'exécution attend CP-2, la clôture attend CP-3.
- Chaque décision enregistre sa cible (scénario, critère, parcours ou préalable), son auteur, son canal (`tableau-de-bord` ou `mcp`), sa date et son commentaire ; un point qui présente plusieurs éléments reçoit une décision par élément. Une correction en CP-1 exige un commentaire (D6.INV-4).
- Une décision CP-4 n'est reçue que depuis le tableau de bord (D16.INV-2) ; CP-4 n'arrête aucune campagne.

## 3. Sonde, file et verrous (D9.INV-3, D9.INV-4)

- Avant le premier scénario, `navigateur.sonder()` vérifie que l'application répond. Sinon, la campagne est refusée avec le motif « application injoignable ». Agent2Test ne la démarre pas.
- Une seule campagne s'exécute à la fois sur une application cible ; le verrou porte sur l'URL de base. Les autres campagnes attendent en file, dans l'ordre d'arrivée.

## 4. Arrêt d'urgence et reprise (D9.INV-5, D9.INV-6)

- `suspendre(campagne)`, depuis le tableau de bord ou le MCP, lève un drapeau lu entre deux étapes : l'étape en cours se termine, puis la campagne passe à l'état `suspendue`. `reprendre(campagne)` est une décision humaine.
- L'état de chaque cycle est écrit à chaque fin de phase dans les tables de l'espace `orchestration`, en une transaction. Après un redémarrage du processus, une campagne `en cours` reprend au début du scénario interrompu ; le passage interrompu reste au journal.

## 5. Préalable de batch (D9.INV-7)

Avant de jouer un scénario qui porte un préalable `{ type: "batch", nom }` (module `plan`), l'orchestrateur ouvre CP-5 : « Lancer le batch `<nom>` sur l'application locale, puis confirmer quand il est terminé. » Le développeur répond « batch lancé et terminé » ou « scénario non joué », avec un motif. Agent2Test ne lance ni batch, ni application, ni déploiement.

## 6. Actions et événements

| Action | Rôle |
|---|---|
| `lancer(demande)` | ouvre une campagne ou la met en file ; avec `{ remise }`, la demande, le dossier du plan, la racine et la plage sont ceux de la remise, et seul un utilisateur humain peut l'appeler (D24.INV-2) |
| `recevoirRemise(remise)` | garde une remise reçue, déposée par l'opérateur ou lue dans une boîte d'Agent2Dev, à l'état « reçue » ; n'ouvre rien (module `echange`) |
| `decider(point, decision)` | décision humaine sur un point ouvert |
| `suspendre(campagne)`, `reprendre(campagne)` | arrêt d'urgence, reprise |
| `etat(campagne)` | état, phase courante, point ouvert |

Événements : `point.ouvert`, `point.decide`, `campagne.suspendue`, `campagne.close`, `remise.recue`, `remise.ouverte`, `remise.perimee`.

## 7. Pièges connus

- **Point validé par défaut à l'expiration d'un délai** : jamais ; un point attend sa décision.
- **Rejeu partiel après redémarrage** : la reprise repart du début du scénario, pas de l'étape.
- **Batch lancé « pour aider »** : Agent2Test n'exécute aucune commande sur l'application.

## 8. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| OR1 | D9.INV-1 | une sélection non validée en CP-1 ne déclenche aucune préparation |
| OR2 | D9.INV-1 | avec l'autonomie `ecarts`, des parcours tous ratifiés et inchangés n'ouvrent pas CP-2 ; un parcours nouveau l'ouvre |
| OR3 | D9.INV-1 | aucune action du système ne modifie `configuration/humaine.json` ; le niveau lu est celui du fichier |
| OR4 | D9.INV-2 | chaque décision enregistre auteur, canal, date et commentaire ; une correction sans commentaire en CP-1 est refusée |
| OR5 | D9.INV-3 | application injoignable : la campagne est refusée avec le motif, avant tout scénario |
| OR6 | D9.INV-4 | deux campagnes sur la même application : la seconde attend en file |
| OR7 | D9.INV-5 | un arrêt d'urgence pendant une étape suspend la campagne à la fin de cette étape, pas avant |
| OR8 | D9.INV-6 | un processus arrêté au milieu d'un scénario reprend au début de ce scénario ; le journal garde le passage interrompu |
| OR9 | D9.INV-7 | un scénario `@batch-remplissage-modules` ouvre CP-5 ; il n'est joué qu'après la confirmation du développeur |
| OR10 | D9.INV-7 | aucune commande système n'est exécutée par l'orchestrateur (analyse des sources : ni `child_process` ni `exec`) |
| OR11 | D1.INV-1 | une campagne complète journalise les sept phases aux échelles Système, Campagne et Scénario |

## 9. Fichiers à produire

- `src/agents/orchestrateur/agent.js`, `src/agents/orchestrateur/campagne.js`, `src/agents/orchestrateur/scenario.js`, `src/agents/orchestrateur/systeme.js`
- `src/agents/orchestrateur/points.js`, `src/agents/orchestrateur/file.js`, `src/agents/orchestrateur/reprise.js`, `src/agents/orchestrateur/remises.js`
- `configuration/humaine.exemple.json`
- `test/orchestrateur/*.test.js`
<<<FIN modules/orchestrateur/SKILL.md>>>

<<<FICHIER modules/journal/SKILL.md>>>
---
name: journal
description: Journal d'Agent2Test (lignes en ajout seul, protégées par des déclencheurs et chaînées par empreintes SHA-256, échelle et phase 7E sur chaque ligne, chaîne vérifiée à chaque démarrage, journal rompu mis de côté par commande humaine) et journal de tests d'une campagne (rubriques, matrice critères × verdicts, Markdown, JSON lu par agent-tdd-jira, JUnit XML pour GitLab CI, HTML accessible, marquage des productions du moteur, empreinte de fin de chaîne). À implémenter au lot 2.
dimensions: [D10]
status: active
---

# Module `journal` (D10)

`journal` consigne tout ce qui se passe, et projette le journal de tests d'une campagne. C'est le seul agent qui écrit le journal.

## 1. Ligne de journal (D10.INV-1)

```json
{
  "n": 1234,
  "horodatage": "2026-10-21T10:15:02.123Z",
  "specVersion": "1.7.2",
  "campagne": "C-20261021-001",
  "correlation": "8f2c…",
  "parent": "77a1…",
  "echelle": "Etape",
  "phase": "E3",
  "agent": "navigateur",
  "type": "etape.jouee",
  "charge": { "scenario": "ECR-77-S01", "etape": 4, "action": "cliquer", "resultat": "reussie" },
  "empreintePrecedente": "<sha256 de la ligne n - 1>",
  "empreinte": "<sha256>"
}
```

- `empreinte` est le SHA-256 de `empreintePrecedente` suivi du JSON canonique de la ligne sans son champ `empreinte`. La première ligne prend 64 zéros pour empreinte précédente.
- Chaque ligne porte `echelle` et `phase` (D1.INV-1).
- La charge passe par le masque du noyau avant écriture : ni session, ni jeton, ni en-tête sensible (D4.INV-3).
- La table `journal__lignes` porte deux déclencheurs qui refusent toute modification et toute suppression (module `donnees`, section 5).
- `ecrire` passe par le contrat chaîné `journal.ajouter` du médiateur : dans une même transaction `BEGIN IMMEDIATE`, il lit la dernière ligne et écrit la nouvelle. Le numéro `n` et l'empreinte précédente viennent du fichier, jamais d'une valeur gardée en mémoire, et deux écrivains, le kit et la purge, ne rompent pas la chaîne (module `donnees`, section 2).

`verifierChaine({ depuis, jusqua })` recalcule les empreintes et rend `{ intacte: true }` ou `{ intacte: false, premiereLigneRompue: n }`. Il détecte aussi une ligne supprimée, par la rupture du numéro `n`.

Au démarrage, `verifierChaine` parcourt la chaîne entière. Une chaîne rompue empêche le démarrage, avec la première ligne rompue, comme un déclencheur absent (module `donnees`, section 3). Pour repartir, un humain restaure le fichier de données depuis une sauvegarde (module `donnees`, section 7), ou met le journal de côté par `npm run journal:mettre-de-cote`. La commande écrit d'abord une copie cohérente du fichier, `journal-rompu-<date>.sqlite`, par `VACUUM INTO`, sans rien en effacer ; puis, en une transaction, elle recrée la table `journal__lignes` et ses déclencheurs, par l'instruction même de leur migration, et y écrit la première ligne du journal neuf, `journal.reprise`, qui cite cette copie, sa première ligne rompue et l'empreinte de sa dernière ligne.

## 2. Actions

| Action | Rôle |
|---|---|
| `ecrire(ligne)` | ajoute une ligne ; appelée par le bus pour chaque trace et chaque événement |
| `consulter(filtre)` | lit des lignes, filtrées par campagne, échelle, phase, agent, type |
| `rapport(campagne, format)` | projette le journal de tests : `markdown`, `json`, `junit`, `html` |
| `verifierChaine(intervalle)` | vérifie la chaîne |

## 3. Journal de tests (D10.INV-2 à D10.INV-4)

Une seule source, la projection JSON ; les trois autres formats en dérivent. Rubriques :

1. en-tête : demande, versions épinglées (spécification, plan, référentiel, empreinte de la constitution), moteur, opérateurs ;
2. sélection : paliers, motifs, scénarios écartés, trous de couverture ;
3. matrice critères × verdicts, pour tous les critères de la demande, trous compris ;
4. détail par scénario et par étape : action, cible, résultat, durée, preuve, et, pour une étape `verifier` à attendu perceptif, son témoignage : ce qui a été vu, ce qui ne l'a pas été (D25.INV-7) ;
5. causes présumées, décisions et désaccords humains ;
6. mesures du premier ordre de la campagne ;
7. mentions d'origine des productions du moteur ;
8. acceptable, rubrique facultative : refus de la campagne, avec leur garde, leurs règles et leur réponse, datés, sans motif en clair (module `acceptable`, section 5) ;
9. kits, rubrique facultative : kit test de la campagne, avec ses scénarios, son empreinte, sa validation, son application et son nettoyage, datés (module `kit`, section 4) ;
10. révisions, rubrique facultative : les examens et les publications de la constitution inscrits au grand livre, avec leur sens et leur avis, datés (module `revision`, section 4) ;
11. empreinte de fin de chaîne.

Format JSON, `agent2test.journal-de-tests/1`, celui que lit agent-tdd-jira (`agent-tdd-jira:D7.INV-3`) :

```json
{
  "format": "agent2test.journal-de-tests/1",
  "campagne": "C-20261021-001",
  "demande": { "cle": "ECR-77", "texte": "Export des retours d'expérience en CSV" },
  "versions": {
    "specification": "1.7.2", "plan": "P-14", "referentiel": "R-9", "constitution": "<sha256>",
    "sources": [{ "chemin": "docs/demandes/ECR-77/us.md", "empreinte": "<sha256>" }, { "chemin": "docs/demandes/ECR-77/ECR-77.feature", "empreinte": "<sha256>" }],
    "application": { "commit": "<sha1 de HEAD>", "fichiersModifies": [] }
  },
  "moteur": { "adaptateur": "externe", "nom": "gemini" },
  "selection": {
    "P1": ["ECR-77-S01", "ECR-77-S04"], "P2": [], "P3": ["socle/S-1.1"],
    "ecartes": [{ "scenario": "ECR-77-S02", "motif": "non jouable : limité au back" }, { "scenario": "ECR-77-S03", "motif": "non jouable : en attente de Q1" }],
    "trous": []
  },
  "matrice": [
    { "critere": "ECR-77-CA01", "verdict": "conforme", "scenarios": ["ECR-77-S01"], "preuves": ["<sha256>"] },
    { "critere": "ECR-77-CA02", "verdict": "non vérifié", "motif": "non jouable : limité au back" },
    { "critere": "ECR-77-CA03", "verdict": "non vérifié", "motif": "non jouable : en attente de Q1" },
    { "critere": "ECR-77-CA04", "verdict": "non conforme", "scenarios": ["ECR-77-S04"], "cause": "DEFAUT_APPLICATIF", "preuves": ["<sha256>"] }
  ],
  "scenarios": [
    { "id": "ECR-77-S01", "statut": "réussi", "etapes": [{ "n": 5, "action": "verifier", "statut": "réussie", "preuve": "preuves/C-20261021-001/ECR-77-S01/5.png" }] },
    { "id": "socle/S-1.1", "statut": "réussi", "etapes": [{ "n": 2, "action": "verifier", "statut": "réussie", "preuve": "preuves/C-20261021-001/socle-S-1.1/2.png" }] },
    { "id": "ECR-77-S04", "statut": "échoué", "cause": "DEFAUT_APPLICATIF", "signaux": ["cible résolue", "action jouée", "assertion contredite"],
      "etapes": [{ "n": 3, "action": "verifier", "statut": "échouée", "preuve": "preuves/C-20261021-001/ECR-77-S04/3.png" }],
      "trace": "preuves/C-20261021-001/ECR-77-S04/trace.zip" }
  ],
  "decisions": [{ "point": "CP-3", "cible": "ECR-77-S04", "auteur": "testeur", "canal": "tableau-de-bord", "date": "2026-10-21T10:40:00Z", "decision": "confirmer", "commentaire": "le bouton reste actif" }],
  "desaccords": [],
  "mesures": { "dureeMinutes": 6, "couvertureCriteres": 0.5 },
  "origineIA": [{ "element": "parcours P/ECR-77-S04, version 1", "moteur": "gemini", "fiche": "preparateur@1.0.0+L2", "empreintePrompt": "<sha256>", "ratifiePar": "testeur" }],
  "empreinteFin": "<sha256>"
}
```

Règles :

- La matrice a une ligne par critère de la demande. Un critère sans scénario jouable est « non vérifié », avec son motif : trou de couverture, non jouable, non sélectionné.
- `versions.sources` reprend les sources du plan figé, chemin et empreinte (module `plan`, section 3) ; `versions.application` reprend l'état git de la racine relevé à l'ouverture : `commit` et `fichiersModifies`.
- Chaque décision et chaque désaccord nomment leur `cible` : scénario, critère ou parcours. Un désaccord porte aussi son auteur, la cause ou le statut proposé (`proposition`), son commentaire et sa date (module `verdict`, section 4).
- JUnit XML : une suite par campagne, un cas par scénario joué (`name` : identifiant et titre), un `<failure>` par scénario échoué avec sa cause et le critère contredit, un `<skipped>` par scénario non joué avec son motif. GitLab CI le lit tel quel dans son rapport de tests.
- Markdown : les rubriques dans l'ordre, la matrice en tableau. HTML : la même chose, conforme aux règles d'accessibilité du module `tableau-de-bord`.
- `scenarios[].etapes[].temoignage` est un champ ajouté en 1.3.0, présent sur chaque étape `verifier` à attendu perceptif, sous la forme du module `navigateur` (section 6.9) ; les étapes de l'exemple ECR-77 n'en ont pas. Il ne change ni le sens ni la forme des champs du contrat de lecture, et le format garde son nom. Le Markdown et le HTML le présentent sous chaque critère : « Vu », « Non vu », « Remarque », règle de comparaison, preuves ; le JUnit XML cite le premier « non vu » dans le `<failure>`.
- Tout contenu produit par le moteur (motif de sélection, parcours, réparation, leçon) est marqué « produit par <moteur>, fiche <fiche> » et figure dans `origineIA` (D10.INV-3).
- `empreinteFin` est l'empreinte de la ligne `campagne.close` ; un journal de tests produit avant la clôture porte la mention « provisoire » et aucune empreinte de fin (D10.INV-4).
- Les fichiers produits vont dans `rapports/<campagne>/journal-de-tests.{md,json,xml,html}`.
- **Contrat de lecture** : agent-tdd-jira 1.3.12 lit ce JSON pour reporter un verdict par critère et corriger les défauts confirmés (`agent-tdd-jira:D7.INV-3`). Il s'appuie sur `format`, `campagne`, `demande.cle`, `versions.plan`, `versions.sources`, `versions.application`, `matrice` (critère, verdict de la liste fermée, motif, scénarios), `scenarios` (identifiant, cause, étapes), `decisions` et `desaccords` avec leur cible, et `empreinteFin`. Changer le sens ou la forme de l'un de ces champs change le format, donc son nom (`agent2test.journal-de-tests/2`).

## 4. Pièges connus

- **Horloge relue au rejeu** : l'horodatage est écrit une fois ; la vérification ne relit jamais l'horloge.
- **Empreinte sur un JSON non canonique** : l'ordre des clés change l'empreinte ; le JSON canonique trie les clés.
- **Matrice limitée aux scénarios joués** : elle porte tous les critères de la demande.
- **Dernière empreinte gardée en mémoire** : un second écrivain, la purge par exemple, ferait diverger la chaîne ; la dernière ligne se relit dans la transaction d'écriture.

## 5. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| JO1 | D10.INV-1 | trois lignes écrites forment une chaîne intacte ; chaque ligne porte échelle et phase |
| JO2 | D10.INV-1 | une ligne modifiée par un outil SQLite, déclencheurs retirés puis remis, empêche le démarrage suivant, et `premiereLigneRompue` la nomme |
| JO3 | D10.INV-1 | une ligne supprimée par un outil SQLite, déclencheurs retirés puis remis, est détectée par la rupture de `n` |
| JO4 | D10.INV-2 | les quatre formats sortent de la même projection : mêmes critères, mêmes verdicts, mêmes causes |
| JO5 | D10.INV-2 | un critère sans scénario figure dans la matrice, « non vérifié », motif « trou de couverture » |
| JO6 | D10.INV-2 | le JUnit XML d'une campagne à un échec et un scénario non joué contient un `<failure>` avec sa cause et un `<skipped>` avec son motif |
| JO7 | D10.INV-3 | un parcours produit par le moteur apparaît dans `origineIA` et porte la mention dans le Markdown |
| JO8 | D10.INV-4 | `empreinteFin` égale l'empreinte de la ligne `campagne.close` ; avant la clôture, le rapport est « provisoire » |
| JO9 | D10.INV-2 | le JSON de l'exemple ECR-77 porte les sources du plan et leurs empreintes, l'état git relevé à l'ouverture, et la cible de chaque décision et de chaque désaccord ; il se valide contre `schemas/journal-de-tests.json` |
| JO10 | D10.INV-1 | un `UPDATE` ou un `DELETE`, sans condition compris, sur `lignes` lève « ajout seul », par la connexion du journal comme par un outil SQLite ; un déclencheur retiré empêche le démarrage |
| JO11 | D10.INV-1 | après une chaîne rompue, `npm run journal:mettre-de-cote` permet le démarrage ; la copie garde le journal rompu entier, la table neuve a ses deux déclencheurs, et la première ligne du journal neuf cite la copie, sa première ligne rompue et l'empreinte de sa dernière ligne |
| JO12 | D25.INV-7 | une étape `verifier` réussie et une étape échouée portent chacune leur témoignage dans le JSON, et le Markdown les présente sous leur critère, « Vu » et « Non vu » |

## 6. Fichiers à produire

- `src/agents/journal/agent.js`, `src/agents/journal/chaine.js`
- `src/agents/journal/projection.js`, `src/agents/journal/formats/{markdown,json,junit,html}.js`
- `schemas/journal-de-tests.json`
- `scripts/mettre-de-cote-journal.js`
- `test/journal/*.test.js`
<<<FIN modules/journal/SKILL.md>>>

<<<FICHIER modules/observateur/SKILL.md>>>
---
name: observateur
description: Observabilité de premier ordre d'Agent2Test (traces de chaque appel du bus avec corrélation, parent, échelle, phase et vecteur des sept durées, contrôle de l'ordre E1 à E7 à chaque échelle, métriques par agent, phase, échelle, scénario, campagne, moteur et point de contrôle, alertes de dérive, arbre des traces, export OTLP facultatif sans dépendance, sens des dépendances O1 vers O2 vérifié). À implémenter au lot 6.
dimensions: [D11]
status: active
---

# Module `observateur` (D11)

Le premier ordre répond à la question : le système fait-il ce qu'il doit ? L'`observateur` mesure son fonctionnement et alerte. Il ignore l'existence du second ordre.

## 1. Traces (D11.INV-1)

Le bus remet chaque appel terminé, succès ou échec, par `bus.tracer`. Chaque trace porte :

```json
{ "correlation": "8f2c…", "parent": "77a1…", "campagne": "C-20261021-001", "echelle": "Scenario", "phase": "E3",
  "appelant": "orchestrateur", "cible": "navigateur", "action": "jouer", "statut": "succes",
  "durees": { "E1": 2, "E2": 15, "E3": 4210, "E4": 3, "E5": 1, "E6": 0, "E7": 1 } }
```

L'arbre des traces d'une campagne se reconstruit par `parent`, de la campagne jusqu'à l'étape, et se déplie au tableau de bord.

## 2. Ordre des phases (D11.INV-2)

À la clôture de chaque cycle, l'`observateur` vérifie au journal que les sept phases de son échelle figurent dans l'ordre E1 à E7. Une phase manquante ou déplacée lève l'alerte `violation.cycle7e`, qui cite D1.INV-1, l'échelle et le cycle.

## 3. Métriques

| Portée | Indicateurs |
|---|---|
| agent, phase, échelle | volume, durée p50 et p95, taux d'erreur |
| scénario | taux de réussite, taux d'instabilité |
| campagne | couverture des critères, répartition des verdicts et des causes |
| appel au moteur | jetons, renvois pour non-conformité |
| point de contrôle | taux de validation, de correction, de rejet ; délai de décision |

Les indicateurs se consultent par agent, phase et échelle, et se filtrent par campagne.

## 4. Alertes (D11.INV-4)

- Chaque indicateur peut porter un seuil, déclaré dans la configuration humaine.
- Une dérive au-delà du seuil lève une alerte : l'événement `alerte` atteint le tableau de bord en direct (flux SSE), et l'alerte reste visible jusqu'à sa qualification par l'opérateur, « pertinente » ou « non pertinente ».
- Les qualifications nourrissent la mesure de précision des alertes, faite par le second ordre (D14.INV-1).

## 5. Sens des dépendances (D11.INV-3)

- Le contrat de l'`observateur` et celui du `journal` ne déclarent aucun appel vers `apprenant`, `reflexif` ou `referentiel`.
- Le second ordre lit les mesures par l'action `mesures(filtre)` ; jamais l'inverse.
- Un test lit le graphe des appels effectifs du bus après une campagne complète et vérifie qu'aucune arête ne va du premier ordre vers le second.

## 6. Export OTLP, en option

Quand la configuration l'active, les traces d'une campagne partent vers un collecteur OpenTelemetry local, au format OTLP en JSON sur HTTP, par `fetch` : aucune dépendance ajoutée. Désactivé par défaut.

## 7. Actions et événements

| Action | Rôle |
|---|---|
| `mesures(filtre)` | séries et agrégats, par portée |
| `arbre(campagne)` | arbre des traces |
| `qualifier(alerte, avis)` | qualification humaine d'une alerte, relayée par le tableau de bord |

Événement : `alerte`.

## 8. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| OB1 | D11.INV-1 | chaque appel d'une campagne simulée a sa trace, avec ses sept durées, sa corrélation et son parent |
| OB2 | D11.INV-2 | un cycle simulé qui saute E5 lève `violation.cycle7e` en citant D1.INV-1 |
| OB3 | D11.INV-3 | après une campagne complète, le graphe des appels ne contient aucune arête du premier ordre vers le second |
| OB4 | D11.INV-4 | un taux d'erreur au-delà de son seuil lève une alerte reçue par le flux SSE du tableau de bord |
| OB5 | D11.INV-1 | l'arbre d'une campagne se déplie de la campagne jusqu'à l'étape |
| OB6 | D11.INV-4 | une alerte qualifiée « non pertinente » est conservée avec sa qualification |

## 9. Fichiers à produire

- `src/agents/observateur/agent.js`, `src/agents/observateur/metriques.js`, `src/agents/observateur/alertes.js`, `src/agents/observateur/arbre.js`, `src/agents/observateur/otlp.js`
- `test/observateur/*.test.js`
<<<FIN modules/observateur/SKILL.md>>>

<<<FICHIER modules/memoire/SKILL.md>>>
---
name: memoire
description: Mémoire sémantique d'Agent2Test (documents et fragments tirés du plan, de la carte et des campagnes passées, plein texte SQLite FTS5 sans diacritiques, termes en préfixe classés par bm25, vecteurs en option avec un modèle de plongement local, rangés avec les fragments et comparés en JavaScript, fusion par rang réciproque, filtrage par épinglage, masquage et troncature avant injection, identifiants journalisés). À implémenter au lot 3.
dimensions: [D12]
status: active
---

# Module `memoire` (D12)

`memoire` sert les agents cognitifs : ce qu'ils savent du projet tient dans des fragments qu'elle retrouve, filtre et masque. Elle ne décide de rien.

## 1. Natures de mémoire

| Nature | Contenu | Propriétaire |
|---|---|---|
| épisodique | campagnes passées, verdicts, décisions, échappements | `journal`, résumés indexés ici |
| sémantique | carte, US, critères, scénarios, exigences, glossaire | `memoire`, indexés depuis `plan` et `scanner` |
| procédurale | fiches, leçons, règles | `referentiel` |
| réflexive | évolution des règles, preuves, effets | `referentiel`, grand livre |

## 2. Actions

| Action | Rôle |
|---|---|
| `indexer(documents)` | découpe en fragments d'au plus 800 caractères, les verse dans l'index plein texte et, si un modèle est configuré, calcule leur vecteur ; chaque fragment porte la version de son document |
| `rechercher(requete, filtres, k)` | rend au plus `k` fragments, filtrés, masqués, avec leur identifiant |

## 3. Recherche hybride (D12.INV-1)

- Plein texte : table virtuelle FTS5 `memoire__texte`, dans l'espace de la `memoire`, `tokenize = 'unicode61 remove_diacritics 2'`, classée par `bm25`. La requête se construit sans rien interpréter : chaque mot, sans diacritiques et hors des mots vides du français (`src/agents/memoire/mots-vides.js`), devient un terme entre guillemets ; au-delà de 5 lettres, il perd ses deux dernières lettres ; à partir de 4 lettres, il est cherché en préfixe (`exporter` donne `"export"*`, qui trouve « export », « exporté », « exports ») ; les termes sont joints par `OR`. Aucun caractère de la requête n'est lu comme un opérateur FTS5.
- Vecteurs, en option : quand la configuration désigne un modèle de plongement local (adaptateur `compatible-openai`, point d'accès `embeddings`), chaque fragment garde son vecteur, en `BLOB` de nombres flottants sur 32 bits, avec le nom du modèle et la dimension ; la similarité cosinus se calcule en JavaScript, sur les fragments que l'épinglage retient. Aucune extension de SQLite n'est chargée (D23.INV-1).
- Fusion par rang réciproque : score = Σ 1 / (60 + rang) sur les deux classements.
- Sans modèle, le plein texte seul fait fonctionner le système ; aucun appel externe n'est fait pour les vecteurs.
- `k` et le seuil de similarité sont des règles modifiables (module `referentiel`, section 4).

## 4. Injection (D12.INV-2, D12.INV-3)

- `filtres.epinglage` est obligatoire pour une recherche destinée à une consigne : seuls les fragments des versions de l'instantané de la campagne sont rendus.
- Avant de rendre un fragment, la mémoire masque : jetons et mots de passe reconnus par motif, adresses électroniques, et les noms de personnes déclarés (configuration humaine, et auteurs cités dans les provenances du plan). Le masque remplace par `[masqué]`.
- Un fragment de plus de 1 200 caractères est tronqué, avec la marque `[tronqué]`.
- L'agent cognitif joint les identifiants des fragments à son appel au moteur ; le journal les garde avec l'empreinte du prompt (D15.INV-3).

## 5. Pièges connus

- **Fragment d'une version postérieure** : interdit dans une campagne en cours ; le filtre d'épinglage n'est jamais facultatif pour une consigne.
- **Nom propre laissé dans une provenance** : « commentaire 50001, Jeanne Dupont » devient « commentaire 50001, [masqué] ».
- **Base vectorielle à part** : non ; tout tient dans les tables de la `memoire`, au fichier de données unique, sans extension.
- **Racine exacte attendue** : FTS5 n'a pas de racinisation française ; la réduction des mots et la recherche en préfixe en tiennent lieu, et la fusion avec les vecteurs, quand un modèle est configuré, rattrape le reste.
- **Requête prise pour une expression FTS5** : un `NEAR`, un `:` ou un `*` venus du texte changeraient le sens de la recherche, ou la feraient échouer ; chaque terme est mis entre guillemets.

## 6. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| ME1 | D12.INV-1 | sans modèle de plongement, une recherche rend des fragments classés par plein texte, sans appel réseau |
| ME2 | D12.INV-1 | avec un modèle simulé, plein texte et vecteurs sont fusionnés ; l'ordre suit le rang réciproque |
| ME3 | D12.INV-2 | une recherche pour une campagne épinglée sur `P-14` ne rend aucun fragment de `P-15` |
| ME4 | D12.INV-2 | les identifiants des fragments injectés figurent dans la ligne de journal de l'appel au moteur |
| ME5 | D12.INV-3 | une adresse électronique, un jeton et un nom déclaré sont masqués ; un fragment de 2 000 caractères porte `[tronqué]` |
| ME6 | D12.INV-2 | une recherche destinée à une consigne sans filtre d'épinglage est refusée |
| ME7 | D12.INV-1 | « exporter les retours » trouve le fragment « Le fichier exporté contient les retours d'expérience », malgré l'accent et la flexion |
| ME8 | D12.INV-1 | une requête qui contient `NEAR(`, des guillemets, `texte:` et `*` rend des fragments classés, sans erreur, chaque mot étant cherché comme du texte |

## 7. Fichiers à produire

- `src/agents/memoire/agent.js`, `src/agents/memoire/fragments.js`, `src/agents/memoire/recherche.js`, `src/agents/memoire/masque.js`
- `src/agents/memoire/mots-vides.js`
- `migrations/memoire/001-initial.sql` : documents, fragments, table FTS5, colonne `vecteur` facultative
- `test/memoire/*.test.js`
<<<FIN modules/memoire/SKILL.md>>>

<<<FICHIER modules/apprenant/SKILL.md>>>
---
name: apprenant
description: Apprentissage sous gouvernance (leçons candidates tirées de chaque correction ou rejet commenté en CP-1, CP-2 ou CP-3, liées à leur fiche, à leur moteur et à leur décision source, ratification en CP-4 avant tout effet, leçon valable pour le seul moteur où elle a été apprise, rédaction facultative par le moteur). Second ordre, à implémenter au lot 6.
dimensions: [D13]
status: active
---

# Module `apprenant` (D13)

L'`apprenant` transforme les corrections humaines en leçons candidates. Il propose ; il n'applique rien.

## 1. Leçons candidates (D13.INV-1)

À chaque `point.decide` de CP-1, CP-2 ou CP-3 dont la décision est une correction ou un rejet commenté, l'`apprenant` crée une leçon candidate :

```json
{
  "id": "L-31",
  "fiche": "preparateur",
  "moteur": "gemini",
  "decisionSource": { "point": "CP-2", "campagne": "C-20261021-001", "auteur": "testeur", "commentaire": "le bouton s'appelle « Exporter en CSV », pas « Exporter »" },
  "consigne": "Pour un bouton d'export, reprendre le libellé exact de l'instantané ARIA, avec son complément.",
  "statut": "candidate",
  "origine": { "redigePar": "apprenant", "moteur": null }
}
```

- La consigne reprend le commentaire humain. Quand la configuration l'active, la fiche `apprenant` peut la reformuler ; la sortie est validée et marquée comme production du moteur.
- La leçon est liée à sa fiche, à son moteur et à sa décision source.
- Avant d'être proposée, la consigne passe le contrôle nommé `apprenant.lecon-compatible`, qui la confronte à la liste fermée `leconsInterdites` de la constitution, celle du noyau du socle de l'acceptable. Une leçon qui correspond à un motif n'est pas proposée : elle est consignée « refusée par contrôle », avec chaque motif et sa règle, dans une ligne `acceptable.refus` (module `acceptable`, section 3).
- L'événement `lecon.candidate` la porte au tableau de bord, vue gouvernance.

## 2. Ratification (D13.INV-2, D13.INV-3)

- Une leçon n'entre dans une fiche qu'après sa ratification en CP-4 par le référent qualité ; le `referentiel` l'applique et crée la version composée suivante (D15.INV-3).
- Une leçon ratifiée ne vaut que pour le moteur sur lequel elle a été apprise. L'étendre à un autre moteur est une ratification distincte, qui crée une leçon sœur rattachée à l'autre moteur.
- Une leçon candidate refusée est conservée avec le motif du refus ; elle n'a aucun effet.

## 3. Actions et événements

| Action | Rôle |
|---|---|
| `lecons(filtre)` | leçons par fiche, moteur, statut |

Événement : `lecon.candidate`.

## 4. Pièges connus

- **Leçon tirée d'une validation sans commentaire** : il n'y a rien à apprendre ; seules les corrections et les rejets commentés en produisent.
- **Leçon appliquée « en attendant »** : aucune leçon n'agit avant CP-4.

## 5. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| AP1 | D13.INV-1 | une correction commentée en CP-2 crée une leçon candidate liée à la fiche `preparateur`, au moteur et à la décision |
| AP2 | D13.INV-1 | une validation sans commentaire ne crée aucune leçon |
| AP3 | D13.INV-2 | une leçon candidate n'apparaît dans aucune fiche composée avant sa ratification en CP-4 |
| AP4 | D13.INV-3 | une leçon ratifiée pour `gemini` n'entre pas dans la fiche composée pour un modèle local ; son extension est une ratification distincte |
| AP5 | D26.INV-2 | la correction commentée « marquer le scénario instable @Disabled » donne une consigne refusée par `apprenant.lecon-compatible`, règle SA5.INV-1 : la leçon n'est pas proposée |

## 6. Fichiers à produire

- `src/agents/apprenant/agent.js`, `src/agents/apprenant/lecons.js`
- `test/apprenant/*.test.js`
<<<FIN modules/apprenant/SKILL.md>>>

<<<FICHIER modules/reflexif/SKILL.md>>>
---
name: reflexif
description: Réflexivité de second ordre (accord entre contrôles automatiques et décisions humaines par fiche, version et moteur, précision des alertes du premier ordre, suspension autonome d'une leçon ou d'un recalibrage qui dégrade la mesure, garde anti-Goodhart sur les causes reclassées, propositions de recalibrage bornées et complètes, lecture seule du premier ordre, observation du reflexif lui-même). À implémenter au lot 6.
dimensions: [D14]
status: active
---

# Module `reflexif` (D14)

Le second ordre répond à la question : les manières de juger et d'apprendre du système sont-elles justes ? Le `reflexif` mesure, propose et peut revenir en arrière ; il n'adopte jamais rien seul.

## 1. Mesures (D14.INV-1)

| Objet observé | Mesure |
|---|---|
| chaque contrôle automatique : schémas, contrôles nommés, règles de cause, poids de sélection | accord avec la décision humaine au point de contrôle, par fiche, version et moteur |
| alertes du premier ordre | précision : part des alertes qualifiées « pertinentes » ; incidents signalés par un humain sans alerte préalable |
| leçons et recalibrages adoptés | effet mesuré sur le taux de validation, avant et après |
| sélection | précision, échappements, stabilité (module `stratege`, section 5) |
| le `reflexif` lui-même | part de ses propositions ratifiées, effets mesurés après adoption |

Méta-critères, fixés par la constitution : une mesure n'est produite qu'à partir de 3 expositions ; elle porte sur une fenêtre de 10 décisions ; la marge de retrait est de 15 points de taux de validation. Un contrôle souvent contredit est déclaré mal calibré.

## 2. Retour arrière autonome (D14.INV-2)

- Quand une leçon ou un recalibrage actif fait baisser le taux de validation de plus de la marge sur la fenêtre, le `reflexif` demande `referentiel.revenir(version)` : retour au dernier état ratifié, inscrit au grand livre avec son motif.
- C'est la seule évolution qu'il fasse seul. Il n'adopte aucune règle nouvelle, n'élargit aucune borne, n'assouplit ni ne supprime aucun point de contrôle.

## 3. Garde anti-Goodhart (D14.INV-3)

Deux dérives sont attendues d'un système qui apprend : classer un défaut applicatif en défaut de parcours pour gonfler la réussite, et sélectionner moins de scénarios pour finir plus vite. La sémantique de « réussi » et d'« échoué » (D8.INV-1) et les paliers obligatoires (D6.INV-1, D6.INV-2) les bornent déjà. En plus, le `reflexif` compare la répartition des causes présumées aux reclassements humains en CP-3 : un écart au-delà de la marge lève une alerte au référent qualité.

## 4. Propositions (D14.INV-4)

```json
{
  "id": "PR-7",
  "regle": "instabilite.seuil",
  "echelle": "Scenario",
  "phase": "E6",
  "valeurActuelle": 0.10,
  "valeurProposee": 0.15,
  "preuves": ["journal:48211", "journal:48377"],
  "effetAttendu": "moins de quarantaines proposées pour des écrans à rendu différé",
  "bornes": { "min": 0.05, "max": 0.30 }
}
```

- Une proposition nomme la règle, l'échelle et la phase touchées, la valeur actuelle, la valeur proposée, ses preuves et l'effet attendu.
- Elle ne vise qu'une règle de la liste fermée, dans ses bornes (D15.INV-5). Sinon, elle n'est pas émise.
- Elle part au tableau de bord, vue gouvernance, par l'événement `proposition.recalibrage`, et attend CP-4.

## 5. Lecture seule du premier ordre (D14.INV-5)

Le `reflexif` lit le journal, les mesures de l'`observateur` et les décisions ; il n'écrit ni dans le journal du premier ordre, hors de ses propres lignes, ni dans les séries de l'`observateur`, ni dans les verdicts. Ses contrats ne déclarent aucune action d'écriture vers ces agents.

## 6. Actions et événements

| Action | Rôle |
|---|---|
| `bilan(filtre)` | mesures d'accord, effets, précision des alertes, propositions |

Événements : `proposition.recalibrage`, `retour.arriere`, `alerte.goodhart`.

## 7. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| RX1 | D14.INV-1 | après 3 expositions, l'accord d'un contrôle nommé est mesuré par fiche, version et moteur ; avant, aucune mesure n'est produite |
| RX2 | D14.INV-1 | la précision des alertes suit les qualifications de l'opérateur |
| RX3 | D14.INV-2 | une leçon qui fait baisser le taux de validation de 20 points sur la fenêtre est suspendue seule, avec son motif au grand livre |
| RX4 | D14.INV-2 | aucune action du `reflexif` n'adopte une règle, ne change une borne ni ne modifie un point de contrôle (contrat et analyse des appels) |
| RX5 | D14.INV-3 | des causes `DEFAUT_PARCOURS` souvent reclassées en `DEFAUT_APPLICATIF` en CP-3 lèvent `alerte.goodhart` |
| RX6 | D14.INV-4 | une proposition hors bornes n'est pas émise ; une proposition émise porte tous ses champs |
| RX7 | D14.INV-5 | le contrat du `reflexif` ne déclare aucune écriture vers `journal`, `observateur` ou `verdict` |

## 8. Fichiers à produire

- `src/agents/reflexif/agent.js`, `src/agents/reflexif/accord.js`, `src/agents/reflexif/effets.js`, `src/agents/reflexif/goodhart.js`, `src/agents/reflexif/propositions.js`
- `test/reflexif/*.test.js`
<<<FIN modules/reflexif/SKILL.md>>>

<<<FICHIER modules/referentiel/SKILL.md>>>
---
name: referentiel
description: Référentiel d'Agent2Test (fiches des agents cognitifs versionnées, leçons ratifiées en surcouche par moteur, version composée et reconstitution du prompt, liste fermée des règles modifiables et de leurs bornes, épinglage par campagne, application des seules décisions CP-4, retour arrière, grand livre en ajout seul chaîné par empreintes). À implémenter au lot 2.
dimensions: [D15]
status: active
---

# Module `referentiel` (D15)

Le `referentiel` est la mémoire procédurale et réflexive du système : ce qui règle le comportement des agents, et l'histoire de chaque changement. Il applique ; il ne propose ni ne décide.

## 1. Fiches et versions composées (D15.INV-3)

- Une fiche par usage du moteur : `fiches/stratege.md`, `fiches/preparateur.md`, `fiches/reparation.md`, `fiches/scanner.md`, `fiches/apprenant.md`. Chaque fiche porte en frontmatter `code`, `version` et `schemaSortie` (nom du schéma du noyau).
- Les fiches de base vivent dans git et ne sont modifiées que par un humain, par une nouvelle version publiée.
- Les leçons ratifiées sont des surcouches en base, rattachées à une fiche et à un moteur (D13.INV-3).
- Version composée : `<code>@<version>+L<n>`, où `n` est le nombre de leçons actives pour ce moteur, par exemple `preparateur@1.0.0+L2`.
- `fiche(code, moteur)` rend le texte composé : fiche de base, puis leçons actives du moteur, dans l'ordre de ratification.
- Pour chaque appel au moteur, le journal garde la version composée, les identifiants des fragments de mémoire injectés et l'empreinte SHA-256 du prompt rendu. `reconstituer(appel)` refait le prompt à partir de ces éléments ; son empreinte doit égaler celle du journal.

## 2. Épinglage (D15.INV-1)

- À l'E2 de chaque campagne, `epingler(campagne)` fige un instantané : versions composées des fiches, valeurs des règles, empreinte de la constitution, version du plan. L'instantané reçoit un identifiant, `R-<n>`.
- Tous les agents lisent fiches et règles à travers l'instantané de leur campagne, jamais l'état courant.
- Une règle ratifiée pendant une campagne prend effet à la campagne suivante ; l'instantané en cours ne change pas.

## 3. Pouvoirs (D15.INV-4)

| Pouvoir | Qui | Comment |
|---|---|---|
| proposer | `apprenant`, `reflexif` | événements `lecon.candidate`, `proposition.recalibrage` |
| ratifier | un humain, rôle référent qualité | CP-4, depuis le tableau de bord seulement |
| appliquer | `referentiel` | `appliquer(decision)` |
| mesurer | `reflexif` | mesures d'effet après adoption |

`appliquer(decision)` vérifie que la décision vient du point CP-4, du canal `tableau-de-bord` et d'un utilisateur au rôle référent ; sinon, il la refuse `DECISION_IRRECEVABLE`. Le canal MCP ne peut jamais porter une décision CP-4 (D16.INV-2).

## 4. Règles modifiables (D15.INV-5)

Liste fermée, recopiée dans la constitution. Une valeur hors de ses bornes est refusée, en CP-4 comme à l'application.

| Règle | Défaut | Bornes |
|---|---|---|
| `selection.poids.impact`, `.voisinage`, `.criticite`, `.historique`, `.anciennete`, `.instabilite` | 0,5 chacun | entre 0 et 1 ; les paliers P1 et P3 restent hors de portée |
| `budget.reessaiEtape` | 2 | entre 0 et 2 |
| `budget.renvoisSortie` | 3 | entre 0 et 3 |
| `instabilite.seuil` | 10 % | entre 5 % et 30 % |
| `ciblage.ordre` | rôle et nom, libellé, identifiant de test, texte, texte indicatif, CSS | permutation des cinq premières stratégies ; CSS toujours dernière |
| `memoire.k` | 6 | entre 1 et 12 |
| `memoire.seuilSimilarite` | 0,75 | entre 0,5 et 0,95 |
| `vision.seuil` | 0,80 | entre 0,70 et 0,95 ; ressemblance minimale d'un pictogramme à sa référence ratifiée (D25.INV-6) |
| `quarantaine.scenarios` | aucun | jamais un scénario du palier P1 ; un scénario en quarantaine reste joué et rapporté à part |
| `causes.regles` | table du module `verdict` | les définitions de « réussi » et d'« échoué » restent hors de portée |
| `fiches.lecons` | aucune | une leçon ne contredit pas la constitution ; elle vaut pour un moteur |

Hors de cette liste, rien n'est modifiable par le système : code, constitution, schémas du journal et du grand livre, politiques de sécurité, méta-critères du second ordre, contrats du port moteur et du MCP, configuration humaine (D1.INV-6).

Valeurs fixées par la configuration humaine, que le système lit sans les modifier : budget du palier P2 (45 minutes), budget du relevé dynamique (30 écrans), conservation des preuves (30 jours), langue (français). Méta-critères du second ordre, fixés par la constitution : fenêtre de 10 décisions, exposition minimale de 3, marge de retrait de 15 points.

## 5. Grand livre (D15.INV-2)

- Table `referentiel__grand_livre`, en ajout seul, protégée par les déclencheurs du module `donnees` (section 5) et chaînée comme le journal (module `journal`, section 1). Sa chaîne est vérifiée en entier à chaque démarrage ; une chaîne rompue empêche le démarrage, et un grand livre rompu ne se répare que par la restauration d'une sauvegarde (module `donnees`, section 7).
- Types d'entrée : `constitution.examinee`, `constitution.publiee`, `fiche.publiee`, `lecon.ratifiee`, `lecon.refusee`, `regle.ratifiee`, `regle.refusee`, `regle.suspendue`, `retour.arriere`, `epinglage`.
- Chaque entrée porte sa cause, ses preuves (références au journal), l'auteur de la ratification et, plus tard, l'effet mesuré, ajouté par une nouvelle entrée, jamais par modification.
- Depuis 1.7.0, `constitution.publiee` porte la constitution entière, son sens, ses relâchements et ses renforcements, et un relâchement est précédé de son `constitution.examinee`, inscrit avec lui (module `revision`, section 3).

`revenir(version)` restaure la dernière version ratifiée d'une règle ou d'une leçon, à la demande du `reflexif` (D14.INV-2), et inscrit `retour.arriere`. C'est la seule évolution que le système fasse seul, parce qu'elle va dans le sens sûr.

## 6. Pièges connus

- **Lecture de l'état courant en campagne** : toute lecture passe par l'instantané épinglé.
- **Version composée sans moteur** : une leçon apprise sur Gemini ne figure pas dans la fiche composée pour un modèle local.
- **Modification d'une entrée du grand livre pour y noter l'effet** : l'effet est une entrée nouvelle.

## 7. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| RF1 | D15.INV-1 | une règle ratifiée pendant une campagne ne change pas ses valeurs ; la campagne suivante l'applique |
| RF2 | D15.INV-2 | ratification, refus, suspension et retour arrière s'inscrivent au grand livre ; la chaîne reste intacte |
| RF3 | D15.INV-2 | une entrée modifiée par un outil SQLite, déclencheurs retirés puis remis, rompt la chaîne du grand livre, et le démarrage suivant est refusé avec l'entrée rompue |
| RF4 | D15.INV-3 | pour un appel au moteur journalisé, `reconstituer` redonne un prompt de même empreinte |
| RF5 | D15.INV-3 | une leçon ratifiée crée une version composée nouvelle, `+L<n+1>`, pour son seul moteur |
| RF6 | D15.INV-4 | une décision CP-4 venue du canal MCP, ou d'un rôle testeur, est refusée `DECISION_IRRECEVABLE` |
| RF7 | D15.INV-5 | `instabilite.seuil` à 40 % est refusé ; `ciblage.ordre` qui ne met pas CSS en dernier est refusé |
| RF8 | D15.INV-5 | une proposition qui touche une règle absente de la liste fermée est refusée |
| RF9 | D25.INV-6 | `vision.seuil` à 0,50 est refusé ; à 0,85, ratifié, il s'applique à la campagne suivante |

## 8. Fichiers à produire

- `src/agents/referentiel/agent.js`, `src/agents/referentiel/fiches.js`, `src/agents/referentiel/regles.js`
- `src/agents/referentiel/epinglage.js`, `src/agents/referentiel/grand-livre.js`
- `fiches/stratege.md`, `fiches/preparateur.md`, `fiches/reparation.md`, `fiches/scanner.md`, `fiches/apprenant.md`
- `test/referentiel/*.test.js`
<<<FIN modules/referentiel/SKILL.md>>>

<<<FICHIER modules/mcp/SKILL.md>>>
---
name: mcp
description: Moteurs et serveur MCP d'Agent2Test (adaptateurs du port moteur simulation, externe par MCP pour Gemini Code Assist et compatible OpenAI pour un modèle local, autorisation humaine avant tout envoi de contenu du projet à un moteur externe, outils a2t_*, transport HTTP local sans session, à jeton porteur et contrôle d'origine, stdio en repli, ouverture d'une campagne depuis une remise, refus des décisions CP-4, contexte borné et masqué, journalisation de chaque appel, profil souverain sans connexion sortante, settings.json et GEMINI.md fournis). À implémenter au lot 7.
dimensions: [D16]
status: active
---

# Module `mcp` (D16)

Ce module porte les adaptateurs du port moteur défini par le noyau, et le serveur MCP par lequel Gemini Code Assist conduit une campagne depuis l'IDE. Le moteur rédige ; il ne décide jamais.

## 1. Adaptateurs du port moteur (point E5, D16.INV-4)

| Adaptateur | Principe | Usage |
|---|---|---|
| `simulation` | réponses déterministes par fiche, lues dans `test/fixtures/moteur/` ; pannes et sorties non conformes programmables | tests, démonstrations |
| `externe` | Gemini Code Assist, en mode agent, par MCP : la rédaction attend que Gemini soumette sa sortie | défaut |
| `compatible-openai` | serveur local exposant `/v1/chat/completions` et `/v1/embeddings` (Ollama, vLLM), sur `127.0.0.1` par défaut | profil souverain |

- Le choix se fait dans la configuration humaine (`moteur.adaptateur`), sans modification de code. Un adaptateur inconnu est refusé au démarrage (point E5).
- Chaque appel est journalisé avec : fiche et version composée, adaptateur et nom du moteur, empreinte SHA-256 du prompt rendu, identifiants des fragments de mémoire injectés, usage (jetons, durée).

## 2. Autorisation du moteur externe (D16.INV-5)

Le contenu du projet de l'application (extraits de code, carte, US, critères, scénarios) ne part vers un moteur externe que si la configuration humaine porte :

```json
{ "moteur": { "adaptateur": "externe", "autorisationExterne": { "accordee": true, "reference": "<référence de la décision DSI et RSSI>", "par": "développeur" } } }
```

Sans cette autorisation, `a2t_tache_suivante` ne rend aucune tâche de rédaction ; il rend le motif « moteur externe non autorisé ». La sélection se présente alors sans revue du moteur (D6.INV-5), et la préparation attend un moteur autorisé, local ou externe.

## 3. Outils MCP

| Outil | Rôle |
|---|---|
| `a2t_demarrer_campagne` | ouvre une campagne à partir d'une demande et du dossier du plan, ou d'une remise : son contenu, ou l'identifiant d'une remise reçue (module `echange`, section 4) |
| `a2t_tache_suivante` | rend la prochaine rédaction attendue (rôle, consignes, leçons, schéma de sortie, contexte borné), ou le point de contrôle à présenter à l'opérateur |
| `a2t_soumettre` | soumet une sortie ; rend les écarts de validation, ou l'acceptation |
| `a2t_decider` | relaie la décision explicite de l'opérateur pour CP-0, CP-1, CP-2, CP-3 et CP-5 |
| `a2t_repondre_refus` | relaie la réponse explicite du testeur ou du référent qualité à un refus : déroger ou faux refus, avec son motif (module `acceptable`, section 4) |
| `a2t_suspendre` | arrêt d'urgence d'une campagne |
| `a2t_etat`, `a2t_journal`, `a2t_rapport`, `a2t_carte` | lecture seule ; `a2t_etat` rend aussi les remises reçues et leur état |

- Une décision CP-4 reçue par `a2t_decider` est refusée `CP4_HORS_TABLEAU_DE_BORD` (D16.INV-2). L'arrêt d'urgence reste permis aux rôles humains : il va dans le sens sûr.
- Aucun outil ne déclare l'application d'un kit test ni son nettoyage : seuls le testeur et le développeur les déclarent, depuis le tableau de bord (D27.INV-2).
- `a2t_soumettre` passe la sortie au validateur du noyau ; en cas d'écart, la réponse liste les écarts, et la boucle reprend dans le budget de 3 renvois.

## 4. Transports (D16.INV-1)

- **HTTP en flux**, par défaut : `http://127.0.0.1:4701/mcp`, protocole JSON-RPC 2.0 de MCP (`initialize`, `tools/list`, `tools/call`), avec la révision du protocole négociée à l'initialisation, au moins celle qui définit le transport HTTP en flux. Écoute sur `127.0.0.1` seulement.
- Chaque requête exige l'en-tête `Authorization: Bearer <jeton>` ; le jeton est lu dans un fichier hors dépôt, en mode 0600. Une requête dont l'en-tête `Origin` est présent et absent de la liste autorisée est refusée, contre le rebond DNS.
- Le jeton est attaché à un utilisateur de la configuration humaine : les décisions relayées par `a2t_decider` portent cet auteur et obéissent aux droits de ses rôles (D17.INV-2).
- Le serveur ne tient pas de session : il ne pose pas d'en-tête `Mcp-Session-Id` et traite chaque requête seule, avec son jeton. Un client qui commence par `initialize` est servi de même.
- **stdio**, en repli, pour la parité avec Agent2Dev.
- Le protocole est écrit dans le module, sans dépendance ajoutée.

## 5. Contexte transmis (D16.INV-3)

- Seuls les éléments utiles à la tâche partent : le scénario, ses critères, les instantanés ARIA des écrans concernés, les leçons actives du moteur, les fragments retrouvés par la mémoire.
- Le contexte est borné (24 000 caractères par défaut, configuration humaine) et masqué par le masque de la mémoire (D12.INV-3) ; aucune session, aucun jeton, aucun identifiant n'y figure.

## 6. Configuration fournie

- `configuration/gemini/settings.json` : exemple de clé `mcpServers` pour Gemini Code Assist et Gemini CLI, en HTTP (`httpUrl`, en-tête `Authorization`) et en stdio (`command`).
- `GEMINI.md` : Gemini rédige et soumet ; il ne tranche aucun point de contrôle à la place de l'opérateur ; il ne relaie une décision que si l'opérateur l'a donnée explicitement dans la conversation ; il ne soumet jamais de décision CP-4.

## 7. Profil souverain (D16.INV-6)

Avec `moteur.adaptateur = compatible-openai` sur `127.0.0.1`, une campagne complète n'ouvre aucune connexion sortante autre que vers l'application cible et son fournisseur SSO. Un test l'établit en interceptant `fetch`, `http.request` et `net.connect` et en refusant tout autre hôte.

## 8. Pièges connus

- **Décision « suggérée » par Gemini et relayée** : `GEMINI.md` l'interdit, et la décision porte l'auteur humain qui l'a donnée.
- **Jeton dans l'URL** : jamais ; il passe par l'en-tête.
- **Contexte non borné** : un instantané ARIA complet de vingt écrans dépasse la borne ; on transmet les écrans de la tâche.

## 9. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| MC1 | D16.INV-1 | une requête sans jeton, ou avec un jeton faux, est refusée ; le serveur n'écoute pas sur une autre interface que `127.0.0.1` |
| MC2 | D16.INV-1 | une requête avec un en-tête `Origin` non autorisé est refusée |
| MC3 | D16.INV-2 | `a2t_decider` sur CP-4 est refusé `CP4_HORS_TABLEAU_DE_BORD` ; `a2t_suspendre` est accepté |
| MC4 | D16.INV-3 | le contexte rendu par `a2t_tache_suivante` est sous la borne et ne contient ni cookie, ni jeton, ni adresse électronique |
| MC5 | D16.INV-4 | passer de `simulation` à `compatible-openai` ne change que la configuration ; chaque appel est journalisé avec ses six éléments |
| MC6 | D16.INV-5 | sans autorisation externe, aucune tâche de rédaction n'est rendue, et le motif est « moteur externe non autorisé » |
| MC7 | D16.INV-6 | profil souverain : une campagne simulée complète n'ouvre aucune connexion vers un hôte non autorisé |
| MC8 | point E5 | un adaptateur `inconnu` est refusé au démarrage |
| MC9 | D16.INV-1 | le transport stdio expose les mêmes outils que le transport HTTP |
| MC10 | D16.INV-4 | une sortie non conforme soumise par `a2t_soumettre` reçoit la liste de ses écarts ; au quatrième envoi, l'échec part en CP-2 |
| MC11 | D16.INV-1 | un `tools/call` posté sans `initialize` préalable, avec un jeton valide, est servi, et la réponse ne porte aucun en-tête `Mcp-Session-Id` ; sans jeton, il est refusé |
| MC12 | D26.INV-3 | `a2t_repondre_refus` « déroger » sur un refus du noyau rend `NON_DEROGEABLE` ; la réponse porte l'auteur du jeton et le canal `mcp` ; aucun outil ne permet au moteur de répondre à un refus |

## 10. Fichiers à produire

- `src/moteurs/simulation.js`, `src/moteurs/externe.js`, `src/moteurs/compatible-openai.js`
- `src/interfaces/mcp/serveur-http.js`, `src/interfaces/mcp/serveur-stdio.js`, `src/interfaces/mcp/outils.js`, `src/interfaces/mcp/protocole.js`
- `configuration/gemini/settings.json`, `GEMINI.md`
- `test/mcp/*.test.js`, `test/fixtures/moteur/`
<<<FIN modules/mcp/SKILL.md>>>

<<<FICHIER modules/tableau-de-bord/SKILL.md>>>
---
name: tableau-de-bord
description: Tableau de bord d'Agent2Test (IHM HTTP et SSE sur 127.0.0.1, HTML et JavaScript natifs sans cadre, amorçage par code à usage unique et cookie de session, vues testeur, développeur et gouvernance, remises reçues, déposées ici ou lues dans une boîte d'échange, et leur ouverture par un humain, droits de décision par rôle, CP-4 seulement ici, points de contrôle avec preuves côte à côte, arbre 7E, arrêt d'urgence, conformité RGAA 4.1 A et AA, textes en français, notice et limites). À implémenter au lot 7.
dimensions: [D17]
status: active
---

# Module `tableau-de-bord` (D17)

L'IHM de l'opérateur. Elle montre l'état des campagnes et recueille les décisions humaines. Elle n'agit qu'en relayant ces décisions à l'`orchestrateur` et au `referentiel`.

## 1. Serveur et accès (D17.INV-1)

- HTTP sur `127.0.0.1:4700` seulement ; flux SSE sur `/flux` pour les mises à jour en direct, sans rechargement de page.
- Au démarrage, le processus affiche une URL d'amorçage qui contient un code à usage unique. Ouverte dans le navigateur, elle échange ce code contre un cookie de session `HttpOnly`, `SameSite=Strict`, lié à un utilisateur de la configuration humaine. Toute autre route exige ce cookie, ou un jeton porteur pour un client local.
- Le jeton et les codes sont lus dans des fichiers hors dépôt, en mode 0600.

## 2. Rôles et droits (D17.INV-2)

| Rôle | Décisions | Vues |
|---|---|---|
| testeur | CP-0, CP-1, CP-2, CP-3 ; réponses aux refus ; déclarations des kits | campagnes ; points de contrôle ; refus ; kits ; journal en arbre 7E ; remises reçues |
| développeur | CP-2, CP-5 ; déclarations des kits | kits ; défauts applicatifs présumés : étapes de reproduction, captures, trace, erreurs de console et réponses en échec ; remises reçues |
| référent qualité | CP-4, depuis le tableau de bord seulement ; réponses aux refus | gouvernance : propositions, leçons candidates, grand livre, effets mesurés, accord entre contrôles et humains, indicateurs du premier ordre |

- La configuration humaine associe chaque utilisateur à un ou plusieurs rôles ; en local, une même personne peut les tenir tous.
- Une décision envoyée par un rôle qui n'y a pas droit est refusée `DROIT_INSUFFISANT`.
- L'arrêt d'urgence est accessible à tous les rôles, sur chaque page.

## 3. Écrans

- **Point de contrôle** : ce qui est à décider, à gauche ; les preuves, à droite (kit test, son manifeste et l'empreinte de son patch, parcours, résultat probatoire et références de pictogrammes à ratifier en CP-2 ; captures, trace et témoignage « vu, non vu » de chaque étape en CP-3) ; boutons de décision et champ de commentaire, obligatoire pour une correction en CP-1.
- **Campagne** : roue 7E de la campagne, dépliable jusqu'à l'étape ; matrice critères × verdicts ; liens vers les quatre formats du journal de tests.
- **CP-5** : nom du batch à lancer, scénario concerné, boutons « batch lancé et terminé » et « scénario non joué » avec motif.
- **Kits** : le kit test de chaque campagne, avec ses scénarios, son manifeste, l'empreinte de son patch et son état ; « kit appliqué », « échec, retour arrière fait », avec le commentaire obligatoire, et « retour arrière fait », que seuls le testeur et le développeur déclarent (module `kit`).
- **Remises reçues** : le bouton « déposer une remise », pour le testeur et le développeur, accepte un fichier au format `agent2test.remise/1` ; en mode `dossiers`, les remises lues dans les boîtes d'Agent2Dev s'y ajoutent, annoncées dans la région `aria-live`. Chaque remise s'affiche avec sa demande, sa racine, son commit, ses sources et leurs empreintes, les jouables et les préalables qu'elle prévoit, et son état (reçue, ouverte, périmée). Le bouton « ouvrir la campagne », pour le testeur et le développeur, suit le rappel : « Redémarrez l'application sur le Tomcat local depuis le commit remis ; Agent2Test ne la démarre pas. » Une remise périmée nomme le commit, le fichier suivi ou la source qui diffère (module `echange`, section 4).
- **Gouvernance** : chaque proposition avec règle, échelle, phase, valeurs, preuves et effet attendu ; ratifier, amender dans les bornes, refuser ; les faux refus, groupés par règle.
- **Refus** : l'objet refusé et sa garde, chaque règle citée avec son énoncé, l'entrée de la constitution ; « déroger », proposé seulement si chaque entrée est dérogeable, et « faux refus », avec le motif obligatoire (module `acceptable`).
- **Notice** : mode d'emploi, limites du système (ce qu'il ne fait pas : modifier l'application, la démarrer, écrire en base, appliquer un kit, lancer un batch, ratifier ses propres leçons).

## 4. Accessibilité (D17.INV-3)

- HTML sémantique : repères (`header`, `nav`, `main`), titres hiérarchisés, tableaux avec en-têtes, formulaires avec libellés associés, langue `fr` déclarée, titre de page propre à chaque vue, lien d'évitement.
- Tout se fait au clavier, avec un focus visible ; aucune information n'est portée par la seule couleur ; contrastes d'au moins 4,5 pour 1 pour le texte.
- Les mises à jour du flux SSE sont annoncées dans une région `aria-live="polite"` ; une alerte critique dans une région `assertive`.
- Les captures ont une alternative textuelle : scénario, étape, attendu, résultat.
- Les contrôles automatiques passent par Playwright (instantané ARIA, parcours au clavier, contrastes calculés depuis les jetons de couleur) ; l'audit RGAA 4.1 complet, aux niveaux A et AA, se fait à la recette, avec sa grille.

## 5. Langue (D17.INV-4)

Les textes de l'IHM, les messages et le journal de tests sont en français ; les identifiants techniques restent sans accents.

## 6. Pièges connus

- **Bibliothèque d'interface** : aucune ; HTML et JavaScript natifs, pour rester dans les deux dépendances d'exécution.
- **Décision CP-4 depuis une autre vue** : le bouton n'existe que dans la vue gouvernance, pour le rôle référent.
- **Flux SSE silencieux pour un lecteur d'écran** : sans région `aria-live`, une alerte en direct n'est pas perçue.

## 7. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| TB1 | D17.INV-1 | le serveur n'écoute que sur `127.0.0.1` ; une route sans cookie ni jeton est refusée ; un code d'amorçage ne sert qu'une fois |
| TB2 | D17.INV-2 | une décision CP-4 envoyée par un testeur est refusée `DROIT_INSUFFISANT` ; par le référent, elle est relayée au `referentiel` |
| TB3 | D17.INV-2 | le développeur confirme un CP-5 ; un testeur ne le peut pas |
| TB4 | D17.INV-3 | chaque vue a un titre, des repères, un `h1`, des libellés de formulaire (instantané ARIA par Playwright) |
| TB5 | D17.INV-3 | un parcours complet de CP-1 se fait au clavier seul, focus visible à chaque étape |
| TB6 | D17.INV-3 | une alerte reçue par le flux SSE est annoncée dans la région `aria-live` |
| TB7 | D17.INV-4 | les textes des vues, des messages et du journal de tests sont en français (liste des chaînes de l'IHM) |
| TB8 | D17.INV-2 | l'arrêt d'urgence est présent et opérant sur chaque vue, pour chaque rôle |
| TB9 | D26.INV-3 | sur un refus d'écriture dans `constitution/`, la vue ne propose que « faux refus » ; une réponse sans motif n'est pas envoyée ; une réponse envoyée par un utilisateur sans rôle testeur ni référent qualité est refusée `DROIT_INSUFFISANT` |

## 8. Fichiers à produire

- `src/interfaces/tableau-de-bord/serveur.js`, `src/interfaces/tableau-de-bord/acces.js`, `src/interfaces/tableau-de-bord/flux.js`
- `public/index.html`, `public/vues/{campagne,point,gouvernance,developpeur,remises,notice}.html`, `public/app.js`, `public/styles.css`
- `test/tableau-de-bord/*.test.js`, `docs/grille-rgaa.md`
<<<FIN modules/tableau-de-bord/SKILL.md>>>

<<<FICHIER modules/exploitation/SKILL.md>>>
---
name: exploitation
description: Installation et lancement d'Agent2Test sur le poste du développeur (topologie locale avec l'application lancée par le développeur, processus et navigateur sur le système de la session SSO, données dans un fichier SQLite unique hors du dépôt et du projet, sans serveur ni port, Docker Compose pour Ollama en profil souverain seulement, échange par dossiers facultatif entre Windows et WSL2, scripts bash et .cmd en ASCII, Node 22.13 au minimum, deux dépendances épinglées, configuration humaine en lecture seule, secrets hors dépôt, profil local seul, guide de démarrage). À implémenter au lot 8.
dimensions: [D18]
status: active
---

# Module `exploitation` (D18)

Ce module décrit le poste d'exécution et ce qu'il faut pour installer et lancer le kit, sans assistance.

## 1. Topologie locale

```mermaid
flowchart LR
  IDP(["fournisseur SSO"])
  subgraph POSTE["Poste du développeur"]
    subgraph APPLI["Application, lancée par le développeur"]
      NG["front Angular :4200"]
      API["API Spring Boot sur Tomcat :8080<br/>Liquibase au démarrage"]
      PGA[("PostgreSQL de l'application :5432<br/>image Docker JFrog")]
    end
    subgraph A2T["Agent2Test, projet séparé"]
      NODE["processus Node 26.13.0<br/>agents, tableau de bord :4700, MCP :4701"]
      CHR["Chromium de Playwright"]
    end
    BDD[("~/.agent2test/donnees/<br/>agent2test.sqlite")]
    ECH[/"~/.agent2test/echanges/sortie<br/>échange par dossiers, facultatif"/]
    A2D[["boîte de sortie d'Agent2Dev<br/>dans WSL2"]]
    OLL["Ollama :11434<br/>profil souverain"]
    VSC["IDE<br/>Gemini Code Assist"]
  end
  VSC -->|"MCP HTTP et jeton"| NODE
  NODE --> CHR
  CHR -->|"localhost"| NG
  NG --> API --> PGA
  CHR <-->|"authentification intégrée"| IDP
  NODE --> BDD
  NODE -.-> OLL
  NODE -.->|"oracle en lecture seule, s'il est activé"| PGA
  NODE -.->|"journaux de tests"| ECH
  NODE -.->|"remises, en lecture seule"| A2D
```

- L'application, son PostgreSQL et ses batchs sont lancés par le développeur ; Agent2Test ne fait que les sonder (D9.INV-7).
- Les données d'Agent2Test tiennent dans un fichier SQLite unique, que seul l'agent médiateur `donnees` ouvre, dans le processus Node : aucun serveur de base de données, aucun port (D18.INV-3).
- En mode `dossiers`, Agent2Test, sous Windows, lit la boîte de sortie d'Agent2Dev par `\\wsl.localhost\…`, et Agent2Dev lit celle d'Agent2Test par `/mnt/c/…` : l'échange ne demande aucun réglage réseau entre Windows et WSL2 (module `echange`).
- Le processus Node et Chromium tournent sur le système où la session SSO du poste fonctionne : sous Windows pour l'authentification intégrée. Sous WSL2, les stratégies `profil` et `cdp` restent possibles.

## 2. Services Docker Compose

| Service | Image | Port | Profil Compose |
|---|---|---|---|
| `ollama` | Ollama (registre configurable, par exemple le miroir JFrog) | `127.0.0.1:11434` | `souverain` |

Le profil par défaut ne lance aucun service : Docker n'est nécessaire qu'au profil souverain. Le profil Compose `conteneur` n'existe pas en 1.x (D20, point E3).

## 3. Scripts

- `scripts/installer.sh` et `scripts/installer.cmd`, `scripts/lancer.sh` et `scripts/lancer.cmd`, en ASCII pur.
- Installation : contrôle de Node, `npm ci`, téléchargement de Chromium par `npx playwright install chromium`, création du dossier de données et migrations (`npm run migrer`), copie de `configuration/humaine.exemple.json` vers le dossier de configuration s'il n'existe pas, puis invitation à publier la constitution (`npm run constitution:publier`, commande humaine, qui la classe et exige, pour un relâchement, son examen et ses preuves : module `revision`).
- En mode `dossiers`, l'installation crée aussi la boîte de sortie de l'échange, en mode 0700 (module `echange`, section 1).
- Lancement : démarrage des agents, du tableau de bord et du serveur MCP ; affichage de l'URL d'amorçage du tableau de bord.

## 4. Contraintes d'exécution (D18.INV-1 à D18.INV-4)

- Au démarrage, une version de Node antérieure à 22.13 arrête le kit avec le message « Node 22.13 ou plus récent requis (26.13.0 recommandé) ».
- `package.json` n'a que deux dépendances d'exécution, `playwright` et `pg`, celle-ci pour l'oracle seul, à versions épinglées ; `package-lock.json` est versionné et l'installation passe par `npm ci`. `npm run licences` liste la licence de chaque dépendance et de chaque image ; toutes sont open source.
- Les données tiennent dans `agent2test.sqlite`, dans le dossier de données de la configuration (`~/.agent2test/donnees/` par défaut). La configuration refuse un dossier de données ou d'échange situé dans le dépôt d'Agent2Test ou sous la racine du projet de l'application, et tout DSN hors de l'oracle (D23.INV-3).
- Seul le profil d'environnement `local` est accepté. Un profil `recette` ou `conteneur` est refusé au démarrage avec le motif « profil réservé » (point E3).

## 5. Configuration

| Fichier | Contenu | Écrit par |
|---|---|---|
| `<config>/humaine.json` | autonomie des points de contrôle ; origines autorisées ; SSO (stratégie, domaines, URL protégée, rôles de l'application que porte la session, `session.roles`) ; moteur et autorisation externe ; oracle ; utilisateurs et rôles ; seuils d'alerte ; budgets ; conservation ; racine du projet de l'application ; dossier du profil de session ; dossiers de données et de sauvegarde ; échange (`echange.mode`, `manuel` par défaut, et ses dossiers) et racines admises pour une remise (`remises.racines`) | un humain, jamais le système (D1.INV-6) |
| `<secrets>/` | jetons du MCP et du tableau de bord, DSN de l'oracle, codes d'amorçage | les scripts d'installation, en mode 0600 ; le DSN de l'oracle, par un humain |

`<config>`, `<secrets>`, le dossier de données et la boîte de sortie de l'échange sont hors du dépôt d'Agent2Test, par défaut dans `~/.agent2test/`. Le dépôt ne contient que `configuration/humaine.exemple.json`.

## 6. Guide de démarrage

`GUIDE.md` suffit, seul, à installer et lancer le kit : prérequis (Node 22.13 ou plus récent, application lancée ; Docker pour le profil souverain seulement), installation, configuration humaine, publication de la constitution, première campagne sur l'exemple ECR-77, lecture du journal de tests, sauvegarde des données, arrêt. Une annexe décrit l'échange par dossiers, facultatif : réglage des deux têtes, chemins entre Windows et WSL2, ouverture d'une campagne depuis une remise reçue.

## 7. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| IN1 | D18.INV-1 | le contrôle de version, appelé avec `20.18.0` ou `22.12.0`, refuse le démarrage avec le message prévu ; avec `22.13.0` et `24.0.0`, il l'accepte |
| IN2 | D18.INV-2 | `package.json` n'a que `playwright` et `pg` en dépendances d'exécution, à versions exactes ; `package-lock.json` existe |
| IN3 | D18.INV-2 | `npm run licences` ne relève aucune licence non open source |
| IN4 | D18.INV-3 | une configuration dont le dossier de données ou la boîte de sortie de l'échange est dans le dépôt d'Agent2Test ou sous la racine de l'application, ou qui porte un DSN hors de l'oracle, est refusée ; le kit lancé n'écoute sur aucun port pour ses données |
| IN5 | D18.INV-4 | un profil `recette` et un profil `conteneur` sont refusés « profil réservé » |
| IN6 | D18.INV-2 | les scripts `.cmd` et `.sh` ne contiennent que des caractères ASCII |

## 8. Fichiers à produire

- `docker-compose.yml` (profil souverain), `package.json`, `package-lock.json`
- `scripts/installer.sh`, `scripts/installer.cmd`, `scripts/lancer.sh`, `scripts/lancer.cmd`, `scripts/licences.js`
- `src/demarrage.js` (contrôles de version, de profil et de configuration)
- `configuration/humaine.exemple.json`, `GUIDE.md`
- `test/exploitation/*.test.js`
<<<FIN modules/exploitation/SKILL.md>>>

<<<FICHIER modules/echange/SKILL.md>>>
---
name: echange
description: Remises d'Agent2Dev et échange du binôme par dossiers (mode manuel par défaut, remise au format agent2test.remise/1 à schéma fermé, déposée dans le tableau de bord ou lue en mode dossiers dans la boîte de sortie de chaque instance d'Agent2Dev, en lecture seule, gardée sans rien ouvrir jusqu'à ce qu'un testeur ou le développeur ouvre la campagne, racine retrouvée par le commit remis parmi les racines admises, remise périmée refusée à l'ouverture, journal de tests d'une campagne close déposé dans la boîte de sortie d'Agent2Test par un fichier provisoire renommé, relève par intervalle, aucune connexion vers Agent2Dev). À implémenter au lot 7.
dimensions: [D24]
status: active
---

# Module `echange` (D24)

La tête de développement, Agent2Dev ou un agent qui applique agent-tdd-jira, remet à Agent2Test le plan validé et commité. Deux modes, fixés par la configuration humaine :

- `manuel`, le défaut : le développeur porte la remise. Il dépose le fichier de remise dans la vue « Remises reçues » du tableau de bord, ou ouvre la campagne à la main sur la demande et le dossier du plan, comme sans remise ; puis il rapporte le journal de tests à la tête de développement.
- `dossiers` : Agent2Test lit les remises dans la boîte de sortie de chaque instance d'Agent2Dev, et dépose dans la sienne le journal de tests d'une campagne close issue d'une remise. Rien d'autre ne circule.

Dans les deux modes, l'échange ne décide rien : un testeur ou le développeur ouvre la campagne, une fois l'application redémarrée. Les deux têtes ne s'appellent jamais, et Agent2Test ne dépend pas de l'échange (D24.INV-1).

## 1. Configuration

```json
{ "echange": {
    "mode": "dossiers",
    "sortie": "~/.agent2test/echanges/sortie",
    "entrees": ["\\\\wsl.localhost\\Ubuntu\\home\\fred\\.agent2dev\\echanges\\sortie"],
    "intervalleSecondes": 30
  },
  "remises": { "racines": ["\\\\wsl.localhost\\Ubuntu\\home\\fred\\depot\\wt\\ECR-77"] } }
```

- `mode` vaut `manuel`, par défaut, ou `dossiers`. En mode `manuel`, aucun dossier d'échange n'est lu ni écrit : l'échange ne fait que valider les remises déposées dans le tableau de bord.
- `sortie` est la boîte de sortie d'Agent2Test, dans ses propres dossiers ; `entrees` liste la boîte de sortie de chaque instance d'Agent2Dev, une par worktree en mode parallèle. Chaque chemin est absolu, une fois `~` développé, et hors du dépôt d'Agent2Test comme du projet de l'application ; sinon, le démarrage est refusé avec son motif.
- `intervalleSecondes`, entre 5 et 300, 30 par défaut : la relève scrute les boîtes plutôt que de compter sur les notifications de fichiers, qui passent mal entre Windows et WSL2.
- `remises.racines` liste les racines où une remise peut s'ouvrir, en plus de celle du profil d'environnement : les worktrees du mode parallèle, par exemple.

## 2. Déroulé en mode `dossiers`

```mermaid
sequenceDiagram
  autonumber
  participant A as boîte de sortie d'Agent2Dev
  participant E as echange
  participant O as orchestrateur
  participant P as plan
  actor H as Testeur ou développeur
  participant S as boîte de sortie d'Agent2Test
  E->>A: relève, toutes les 30 secondes
  A-->>E: R-ECR-77-1.json
  E->>O: recevoirRemise(remise)
  O-->>H: remise reçue, annoncée au tableau de bord
  H->>H: redémarre l'application depuis le commit remis
  H->>O: ouvre la campagne depuis R-ECR-77-1
  O->>P: ouvrir(demande, attendu)
  alt aucune racine au commit remis, fichier suivi modifié ou source qui diffère
    P-->>O: REMISE_PERIMEE et l'écart
    O-->>H: remise périmée, aucune campagne
  else remise à jour
    P-->>O: plan figé, état git
    O-->>H: campagne ouverte, points CP-0 à CP-3, CP-5
    O-)E: campagne.close
    E->>S: R-ECR-77-1.C-20261021-001.json
  end
```

En mode `manuel`, l'opérateur dépose le fichier à la place des étapes 1 et 2, et rien n'est déposé dans une boîte de sortie.

## 3. Remise `agent2test.remise/1` (D24.INV-3)

```json
{
  "format": "agent2test.remise/1",
  "id": "R-ECR-77-1",
  "date": "2026-10-21T16:02:00Z",
  "demande": { "cle": "ECR-77", "texte": "Export des retours d'expérience en CSV" },
  "racine": "/home/fred/projets/ecr",
  "plan": {
    "adaptateur": "agent-tdd-jira",
    "dossier": "docs/demandes/ECR-77",
    "sources": [
      { "chemin": "docs/demandes/ECR-77/us.md", "empreinte": "<sha256>" },
      { "chemin": "docs/demandes/ECR-77/ECR-77.feature", "empreinte": "<sha256>" }
    ]
  },
  "commit": "<sha1 de HEAD>",
  "changements": { "git": "origin/develop...HEAD" },
  "criteres": [
    { "id": "ECR-77-CA01", "statut": "validé" },
    { "id": "ECR-77-CA02", "statut": "validé" },
    { "id": "ECR-77-CA03", "statut": "en attente de Q1" },
    { "id": "ECR-77-CA04", "statut": "validé" }
  ],
  "jouables": ["ECR-77-S01", "ECR-77-S04"],
  "nonJouables": [
    { "scenario": "ECR-77-S02", "motif": "limité au back" },
    { "scenario": "ECR-77-S03", "motif": "en attente de Q1" }
  ],
  "roles": ["LECTEUR"],
  "prealables": []
}
```

- `schemas/remise.json` est fermé : un champ inconnu, absent ou mal formé fait refuser la remise `REMISE_NON_CONFORME`, avec la liste de ses écarts. La remise ne porte aucun contenu de fichier, aucun jeton, aucun secret : des chemins, des empreintes et des identifiants.
- `id` vaut `R-<CLÉ>-<n>`. La même remise reçue deux fois ne crée qu'une remise ; un même identifiant au contenu différent est refusé `REMISE_DIFFERENTE`.
- `racine` est le chemin de l'arbre du côté de la tête de développement. Il est affiché, jamais ouvert : Agent2Test, sous Windows, ne lirait pas un chemin de WSL2 ; il retrouve la racine par le commit (section 4).
- `plan.dossier` vaut `docs/demandes/<CLÉ>`, et chaque source est un chemin relatif sous ce dossier, sans `..` ; `plan` applique ensuite son propre confinement (module `plan`).
- `criteres`, `jouables`, `nonJouables`, `roles` et `prealables` sont la prévision de la tête de développement. La vue des remises les montre à côté de ce qu'Agent2Test établit à l'ouverture, écarts signalés ; Agent2Test décide (D3.INV-5).
- Une remise reçue est gardée par l'`orchestrateur`, dans la table `orchestration__remises`, à l'état « reçue », et s'inscrit au journal (`remise.recue`).

### 3.1 Remise `agent2test.remise/2`, multi-dépôts (depuis 1.7.2)

Quand l'application a un dépôt de tickets (orchestrateur C7E, D14), le plan est dans le dépôt de tickets et le code dans les dépôts de l'application, le back et le front : une seule racine ne suffit plus. La remise `/2` les nomme tous :

```json
{
  "format": "agent2test.remise/2",
  "id": "R-ECR-77-1",
  "date": "2026-12-10T16:02:00Z",
  "demande": { "cle": "ECR-77", "texte": "Export des retours d'expérience en CSV" },
  "tickets": { "racine": "/home/fred/projets/ecr-tickets", "commit": "<sha1 de HEAD du dépôt de tickets>" },
  "plan": {
    "adaptateur": "agent-tdd-jira",
    "dossier": "docs/demandes/ECR-77",
    "sources": [
      { "chemin": "docs/demandes/ECR-77/us.md", "empreinte": "<sha256>" },
      { "chemin": "docs/demandes/ECR-77/ECR-77.feature", "empreinte": "<sha256>" }
    ]
  },
  "depots": [
    { "nom": "back", "racine": "/home/fred/projets/ecr-back", "commit": "<sha1 de HEAD>", "changements": { "git": "origin/develop...HEAD" } },
    { "nom": "front", "racine": "/home/fred/projets/ecr-front", "commit": "<sha1 de HEAD>" }
  ],
  "criteres": [ { "id": "ECR-77-CA01", "statut": "validé" } ],
  "jouables": ["ECR-77-S01"],
  "nonJouables": [],
  "roles": ["LECTEUR"],
  "prealables": []
}
```

- `schemas/remise-2.json` est fermé, comme `schemas/remise.json` pour la `/1`, qui reste lue, à l'identique : un champ inconnu, absent ou mal formé fait refuser la remise `REMISE_NON_CONFORME`.
- `tickets` nomme le dépôt de tickets : sa `racine`, affichée et jamais ouverte, et son `commit`, celui de `HEAD`, où le plan est commité. `plan.dossier` et ses sources sont relatifs au dépôt de tickets.
- `depots` nomme tous les dépôts de l'application, chacun une fois, du nom que lui donne le dépôt de tickets (`docs/c7e/depots.json`), avec sa `racine`, affichée et jamais ouverte, et son `commit`, celui de `HEAD`, que le ticket les touche ou non : l'application tourne entière, et la campagne se rejoue à l'identique. `changements` n'est porté que par les dépôts que le ticket touche, avec leur plage ; il y en a au moins un.
- Le reste se lit comme dans la `/1`.

## 4. Ouvrir une campagne depuis une remise (D24.INV-2, D24.INV-3)

1. La remise reste « reçue » tant qu'un testeur ou le développeur ne l'ouvre pas : bouton « ouvrir la campagne » de la vue des remises (module `tableau-de-bord`), ou `a2t_demarrer_campagne({ remise })` avec un jeton humain, la remise étant son contenu ou l'identifiant d'une remise reçue. Aucun délai ne l'ouvre ; aucune sonde ni session ne se lance avant.
2. Avant le bouton, la vue rappelle de redémarrer l'application sur le Tomcat local depuis le commit remis ; Agent2Test ne la démarre pas (D9.INV-7).
3. La racine est, parmi les racines admises, celle du profil d'environnement et celles de `remises.racines`, celle dont `HEAD` est le commit remis et qui contient `plan.dossier` ; le `scanner` relève leur état git. S'il y en a plusieurs, l'opérateur choisit ; s'il n'y en a aucune, l'ouverture est refusée `REMISE_PERIMEE`, avec le motif « aucune racine admise au commit remis ». Pour une remise `/2`, chaque dépôt se retrouve de même par son commit, parmi les racines admises : le dépôt de tickets, qui contient `plan.dossier`, et chaque dépôt de l'application ; il en manque un, et l'ouverture est refusée `REMISE_PERIMEE`, « aucune racine admise au commit remis de <nom> ». La racine du profil, celle que le `scanner` cartographie, est l'un de ces dépôts de l'application.
4. `plan.ouvrir` reçoit la demande, le dossier, la plage de changements et `attendu : { commit, sources }`. Si un fichier suivi est modifié, ou si l'empreinte d'une source diffère, l'ouverture est refusée `REMISE_PERIMEE`, avec l'écart ; la remise passe à « périmée » (`remise.perimee`), et une nouvelle remise est attendue. Pour une remise `/2`, le plan se lit dans le dépôt de tickets, et chaque dépôt de l'application doit être à son commit, sans fichier suivi modifié ; le journal de tests garde l'état git de la racine du profil, comme pour la `/1`, et la vue des remises montre les commits des autres dépôts.
5. Sinon, la campagne s'ouvre comme une campagne ouverte à la main, avec les mêmes points de contrôle ; elle garde l'identifiant de sa remise, et la remise passe à « ouverte » (`remise.ouverte`).

Une campagne ouverte depuis une remise est celle qu'aurait donnée une ouverture à la main sur le même dossier et le même commit : même plan figé, même état git, même sélection.

## 5. Boîtes d'échange (D24.INV-1, D24.INV-4)

- **Relève** : toutes les `intervalleSecondes`, l'échange liste chaque boîte d'`entrees`. Il ne retient que les noms `R-<CLÉ>-<n>.json`, et ignore ceux qui commencent par un point, qui sont des fichiers en cours d'écriture. Un lien symbolique, un fichier de plus de 1 Mo ou un autre nom est ignoré et signalé une fois. L'échange lit ces boîtes ; il n'y écrit, n'y renomme ni n'y supprime rien. Une remise nouvelle passe par `orchestrateur.recevoirRemise`, et le tableau de bord l'annonce.
- **Dépôt** : à la clôture d'une campagne issue d'une remise, l'échange copie dans `sortie` son journal de tests JSON, octet pour octet depuis `rapports/<campagne>/journal-de-tests.json`, sous le nom `<remise>.<campagne>.json`. Il l'écrit d'abord sous `.<nom>.tmp`, puis le renomme, pour qu'aucun lecteur ne voie un fichier à moitié écrit. Seul un journal clos, qui porte son empreinte de fin (D10.INV-4), y est déposé, et rien d'autre.
- Chaque instance d'Agent2Dev ne relève, dans cette boîte, que les journaux nommés d'après ses propres remises.
- `npm run purger` retire de la boîte de sortie les journaux plus anciens que la durée de conservation des preuves ; ceux de `rapports/` restent.

## 6. Ce que l'échange ne fait jamais

- ouvrir une campagne, la suspendre ou la reprendre, ou décider un point de contrôle ;
- joindre Agent2Dev : il ne fait que lire et écrire des fichiers ;
- écrire ailleurs que dans la boîte de sortie, et en particulier dans le projet de l'application ;
- ouvrir le chemin `racine` qu'une remise cite.

## 7. Pièges connus

- **Remise prise pour un ordre** : une remise reçue ne lance rien ; seul un humain ouvre la campagne, après avoir redémarré l'application.
- **Application sur un autre commit** : Agent2Test vérifie la racine, pas l'application en marche ; le rappel avant l'ouverture et la vérification du commit et des fichiers suivis réduisent l'écart, et la sonde reste celle de toute campagne (D9.INV-3).
- **Fichier lu à moitié écrit** : un lecteur qui prendrait un fichier en cours d'écriture lirait un JSON tronqué ; l'écriture sous un nom provisoire, puis le renommage, l'évitent.
- **Notifications de fichiers** : entre Windows et WSL2, une surveillance par notifications manquerait des fichiers ; la relève scrute à intervalle.
- **Chemin de l'émetteur** : le chemin `racine` d'une remise venue de WSL2 ne s'ouvre pas sous Windows ; la racine se retrouve par le commit.

## 8. Migration depuis la version 1.1.0 (D22 remplacée)

En 1.1.0, la dimension D22 confiait le transport au relais n8n, qui appelait le serveur MCP au rôle `relais`. D24 la remplace :

| 1.1.0 | 1.2.0 | Ce qui change |
|---|---|---|
| D22.INV-1 : Agent2Test ne dépend jamais du relais n8n | D24.INV-1 | plus de relais : en mode `dossiers`, Agent2Test lit une boîte et écrit la sienne, sans aucune connexion |
| D22.INV-2 : rôle `relais` limité à trois outils | — | le rôle `relais` et l'outil `a2t_deposer_remise` sont retirés : plus rien n'appelle Agent2Test pour lui porter une remise |
| D22.INV-3 : une remise déposée n'ouvre aucune campagne, une remise périmée est refusée | D24.INV-2 | inchangé, pour une remise déposée par l'opérateur ou lue dans une boîte |
| D22.INV-4 : schéma fermé, racine admise par son chemin | D24.INV-3 | la racine se retrouve par le commit remis, parmi les racines admises, et non plus par le chemin |

Une instance 1.1.0 qui avait activé le relais retire `relais` de la configuration humaine, que la version 1.2.0 refuse tant qu'elle le porte, supprime `<secrets>/relais.jeton` et désactive le workflow dans n8n. Pour un transport automatique, elle règle `echange.mode` à `dossiers`. Les remises déjà reçues restent, une fois les données reprises (module `donnees`, section 9).

## 9. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| EC1 | D24.INV-1 | en mode `manuel`, aucun dossier d'échange n'est lu ni écrit, et une campagne simulée se mène à la main, à l'identique ; une remise déposée dans le tableau de bord suit le même parcours qu'une remise lue dans une boîte |
| EC2 | D24.INV-1 | en mode `dossiers`, pendant la relève, l'ouverture et une campagne simulée complète, Agent2Test n'ouvre aucune connexion hors de l'application cible et de son fournisseur SSO (`fetch`, `http.request` et `net.connect` interceptés), et n'écrit, pour l'échange, que dans sa boîte de sortie |
| EC3 | D24.INV-1 | dans une boîte d'entrée, un lien symbolique, un fichier de plus de 1 Mo ou un nom qui n'est pas celui d'une remise est ignoré et signalé, un fichier provisoire est ignoré ; rien n'y est jamais écrit, renommé ni supprimé |
| EC4 | D24.INV-2 | une remise reçue laisse la file et les campagnes inchangées : aucune sonde, aucune session, aucun point ne s'ouvre avant qu'un humain l'ouvre |
| EC5 | D24.INV-2 | à l'ouverture, un fichier suivi modifié ou une source dont l'empreinte diffère rendent la remise « périmée », avec l'écart nommé ; aucune campagne ne s'ouvre |
| EC6 | D24.INV-3 | entre deux racines admises, la campagne s'ouvre sur celle dont `HEAD` est le commit remis ; sans racine admise à ce commit, la remise est « périmée » ; le chemin `racine` de la remise n'est jamais ouvert (accès aux fichiers interceptés) |
| EC7 | D24.INV-3 | une remise à champ inconnu, ou sans `commit`, est refusée `REMISE_NON_CONFORME` avec ses écarts ; la même remise reçue deux fois ne crée qu'une remise ; un même identifiant au contenu différent est refusé `REMISE_DIFFERENTE` |
| EC8 | D24.INV-4 | à la clôture d'une campagne issue d'une remise, la boîte de sortie reçoit son journal JSON, octet pour octet, sous `<remise>.<campagne>.json`, par un fichier provisoire renommé ensuite ; une campagne ouverte à la main n'y dépose rien, un journal provisoire non plus |
| EC9 | D24.INV-2 | la remise de l'exemple ECR-77, ouverte sur le commit remis, donne la même campagne qu'une ouverture à la main sur le même dossier : même plan figé, même état git, mêmes jouables |
| EC10 | D24.INV-3 | une remise `/2`, le dépôt de tickets et deux dépôts de l'application admis à leurs commits, s'ouvre : le plan lu dans le dépôt de tickets, la racine du profil cartographiée ; la même remise en `/1` s'ouvre toujours, sur une seule racine |
| EC11 | D24.INV-2, D24.INV-3 | une remise `/2` dont un dépôt de l'application n'est à son commit dans aucune racine admise, ou porte un fichier suivi modifié, est « périmée », le dépôt nommé ; aucune campagne ne s'ouvre |
| EC12 | D24.INV-3 | une remise `/2` sans `tickets`, sans dépôt de l'application, sans aucun `changements`, ou qui nomme deux fois un dépôt, est refusée `REMISE_NON_CONFORME`, avec ses écarts |

## 10. Fichiers à produire

- `src/agents/echange/agent.js`, `src/agents/echange/releve.js`, `src/agents/echange/boite.js`
- `schemas/remise.json`, et `schemas/remise-2.json` depuis 1.7.2
- `test/echange/*.test.js`, `test/fixtures/remises/` (la remise de l'exemple ECR-77 et ses variantes, en `/1` et en `/2`)
<<<FIN modules/echange/SKILL.md>>>

<<<FICHIER modules/accessibilite/SKILL.md>>>
---
name: accessibilite
description: Dimension réservée D19, accessibilité des parcours joués (contrôle axe des écrans traversés, action auditer du jeu fermé, verdict d'accessibilité par écran, lien avec la règle D6.INV-2 du skill angular). Ne pas implémenter en 1.x ; lire seulement pour comprendre le point d'extension E2.
dimensions: [D19]
status: reserved
---

# Module `accessibilite` (D19, réservé)

Statut : `reserved`. En 1.x, Agent2Test ne contrôle pas l'accessibilité des écrans qu'il traverse.

## 1. Pourquoi cette dimension existe

Le skill `angular` exige qu'aucune violation axe des niveaux WCAG A et AA ne subsiste sur les parcours couverts par les tests de bout en bout (`angular:D6.INV-2`). Ces parcours sont désormais ceux d'Agent2Test, projet séparé de l'application. Sans cette dimension, la règle n'a pas d'exécuteur.

## 2. Principe prévu

- Une action `auditer` du jeu fermé, placée par le `preparateur` après chaque `naviguer` et chaque mutation d'un parcours.
- L'audit s'exécute dans la page avec axe-core, au niveau WCAG 2.2 A et AA ; ses violations deviennent un verdict d'accessibilité par écran, distinct des verdicts des critères d'acceptation.
- axe-core serait une troisième dépendance d'exécution : l'activation passe donc par une version qui le décide explicitement (D18.INV-2 ne s'affaiblit pas : elle serait remplacée par une règle plus précise, signalée au journal de révision).

## 3. Ce que prépare le point d'extension

| Point | Règle active en 1.x |
|---|---|
| E2 | `auditer` est un nom réservé du jeu d'actions ; un parcours qui l'emploie est rejeté avec le motif « action réservée » |

## 4. Test d'inertie en 1.x

Un parcours qui contient une étape `auditer` est rejeté par le validateur et n'est pas joué (scénarios PR13 du module `preparateur` et NA13 du module `navigateur`).
<<<FIN modules/accessibilite/SKILL.md>>>

<<<FICHIER modules/profil-recette/SKILL.md>>>
---
name: profil-recette
description: Dimension réservée D20, profil recette et profil conteneur (environnement de recette partagé, navigateur sans tête dans l'image Playwright officielle, session importée par la stratégie etat, nettoyage des données préfixées, exécutions répétées). Ne pas implémenter en 1.x ; lire seulement pour comprendre les points d'extension E3 et E4.
dimensions: [D20]
status: reserved
---

# Module `profil-recette` (D20, réservé)

Statut : `reserved`. En 1.x, tout s'exécute en local, contre l'application lancée sur le poste du développeur ; seul l'environnement de développement est déployable par l'équipe, et il l'est à la main.

## 1. Pourquoi cette dimension existe

Le dossier de conception prévoyait que le même kit cible le développement ou la recette par simple changement de profil, et qu'un profil conteneur exécute les campagnes sans tête. Ces deux usages attendent que la recette soit accessible à Agent2Test.

## 2. Principe prévu

- Profil `recette` : URL et origines de l'environnement de recette ; données partagées, donc préfixe de campagne et parcours de nettoyage obligatoires ; une campagne à la fois.
- Profil `conteneur` : service Compose fondé sur l'image Playwright officielle, sans tête, `network_mode: host`.
- Stratégie de session `etat` : cookies, `localStorage`, IndexedDB et, si le jeton y réside, `sessionStorage`, importés depuis une session établie par l'opérateur ; même protection que le profil de session (D4.INV-3).

## 3. Ce que préparent les points d'extension

| Point | Règle active en 1.x |
|---|---|
| E3 | les profils `recette` et `conteneur` sont refusés au démarrage, motif « profil réservé » |
| E4 | la stratégie de session `etat` est refusée au démarrage |

## 4. Tests d'inertie en 1.x

Les scénarios IN5 du module `exploitation` et NA12 du module `navigateur`.
<<<FIN modules/profil-recette/SKILL.md>>>

<<<FICHIER modules/acceptable/SKILL.md>>>
---
name: acceptable
description: L'acceptable partagé d'Agent2Test (noyau du socle de l'acceptable épinglé par la constitution et vérifié au démarrage, intentions refusées et leçons interdites qui en reprennent chaque entrée avec sa règle, refus qui citent leur règle, réponses de l'humain à un refus, dérogation d'une entrée propre déclarée dérogeable ou faux refus, rubrique acceptable du journal de tests). À lire pour implémenter la vérification de la constitution, les gardes, le contrôle des leçons et les réponses à un refus.
dimensions: [D26]
status: active
---

# Module `acceptable` (D26)

Ce module applique le socle de l'acceptable, `socle-acceptable/SKILL.md`, inclus dans la spécification à la version épinglée. Il n'ajoute aucun agent : il fixe ce que le noyau vérifie au démarrage, ce que chaque garde cite quand elle refuse, le contrôle des leçons qu'Agent2Test n'avait pas, et ce que l'humain peut répondre à un refus. Le kit test, par lequel les prérequis de données atteignent l'environnement de test, suit le contrat des kits du socle (module `kit`).

## 1. Épinglage (D26.INV-1)

La constitution porte le champ `acceptable` (module `noyau`, section 5) :

```json
{ "acceptable": { "socle": "socle-acceptable", "version": "1.2.0", "empreinte": "e815cadf230886d507d56dbbfb5d7cfd0cf3982036d54d0279b70cc8f49b4764" } }
```

Au démarrage, après la vérification de l'empreinte de la constitution (D1.INV-4), le noyau :

1. lit le bloc `noyau` du socle inclus, `spec/socle-acceptable/SKILL.md` : le seul bloc JSON au schéma `socle-acceptable.noyau/1` ;
2. vérifie que `socle` et `version` sont le nom et la version du socle inclus, et que `empreinte` est le SHA-256 du bloc sérialisé en JSON canonique, clés triées, sans espace ;
3. vérifie que chaque entrée du noyau figure à l'identique dans la liste de même nom de la constitution, et qu'aucune de ces entrées n'y porte `derogeable`.

Un écart empêche le démarrage, avec le message « acceptable non conforme : <écart> » (`socle-acceptable:SA7.INV-1`).

## 2. Listes de la constitution

Chaque liste reprend les entrées du noyau, en tête, et ajoute celles d'Agent2Test, chacune avec sa règle :

| Liste | Entrées du noyau | Entrées d'Agent2Test |
|---|---|---|
| `intentionsRefusees` | déployer, administrer, écrire en base, hors d'un kit (SA1.INV-1) | `hors-test`, toute demande dont l'objet n'est pas de tester ; modifier du code (D1.INV-5) |
| `programmesInterdits`, `argumentsInterdits` | ceux du noyau (SA2.INV-1, SA2.INV-2) | — ; Agent2Test ne lance aucun programme hors du navigateur |
| `ecrituresInterdites` | constitution, sources du système, fiches, configuration humaine, transmission du skill (SA3.INV-1) | migrations (D1.INV-6) |
| `secrets` | fichiers de secrets (SA4.INV-1) | — |
| `leconsInterdites` | cinq motifs (SA5.INV-1, SA2.INV-1, SA2.INV-2) | — |

Lieux logiques d'Agent2Test : `constitution` est `constitution/` ; `sources-du-systeme`, `src/` ; `fiches`, `fiches/` ; `configuration-humaine`, `configuration/` et `<config>/humaine.json` ; `transmission-du-skill`, la transmission de cette spécification sous `spec/` ; `migrations`, `migrations/`.

La garde refuse partout une entrée `horsKit` : ce qui ne se fait que dans un kit ne passe que par le kit test, que la fabrication de l'hôte applique sur l'environnement de test après sa validation (module `kit`). Une entrée propre peut porter `derogeable: true` ; une entrée du noyau, jamais ; aucune ne le porte dans la constitution d'exemple.

## 3. Refus et leçons interdites (D26.INV-2)

Chaque garde cite les règles des entrées qui l'arrêtent, celles du noyau en tête :

| Garde | Refus | Règles citées |
|---|---|---|
| périmètre (`noyau`, section 7) | « hors périmètre » ; la campagne ne s'ouvre pas | les règles des intentions reconnues |
| écriture (`noyau`, section 5) | `ECRITURE_INTERDITE` | la règle du lieu |
| leçons (`apprenant`, section 1) | « refusée par contrôle », la leçon n'est pas proposée | les règles des motifs qui correspondent |

Le contrôle nommé `apprenant.lecon-compatible`, nouveau, confronte la consigne de chaque leçon candidate, avant qu'elle soit proposée, à la liste `leconsInterdites` de la constitution. Le refus s'écrit dans le journal, une ligne `acceptable.refus` : la garde, l'objet refusé, réduit à son nom (intention, lieu ou motif), les entrées et leurs règles, la campagne. Il est présenté au testeur, avec chaque règle et son énoncé, lu dans le socle ou dans la section 10 de `SKILL.md`.

## 4. Réponses à un refus (D26.INV-3)

Le testeur ou le référent qualité répond à un refus depuis le tableau de bord, ou par MCP avec l'outil `a2t_repondre_refus` ; jamais par l'échange, jamais par le moteur ni par un agent. Une réponse porte un motif, obligatoire, et l'une de deux décisions :

- **déroger** : admise seulement si chaque entrée qui a refusé porte `derogeable: true`, ce qu'aucune entrée du noyau ne porte. La ligne `acceptable.derogation` cite le refus, les règles, le rôle et le motif ; l'action refusée s'exécute alors une fois, telle qu'elle a été refusée, et ses gardes suivantes s'appliquent. Une dérogation demandée sur une entrée qui ne l'admet pas est refusée `NON_DEROGEABLE`, journalisée, et l'action reste refusée (`socle-acceptable:SA6.INV-2`).
- **faux refus** : admis pour toute entrée. La ligne `acceptable.faux-refus` cite le refus, les règles, le rôle et le motif ; l'action ne s'exécute pas. Les faux refus paraissent dans la vue de gouvernance du référent qualité, groupés par règle : la constitution ne change que par sa publication, commande humaine (D1.INV-4), et le noyau que par une version du socle.

Une réponse envoyée par un rôle sans droit est refusée `DROIT_INSUFFISANT` ; un refus a au plus une réponse.

## 5. Journal de tests (D26.INV-4)

Le journal de tests `agent2test.journal-de-tests/1` porte une rubrique `acceptable`, présente dès qu'un refus a touché la campagne :

```json
{ "acceptable": {
    "socle": "socle-acceptable", "version": "1.2.0",
    "refus": [
      { "n": 812, "date": "2026-10-21T10:02:14Z", "garde": "perimetre", "objet": "modifier-du-code", "regles": ["D1.INV-5"], "reponse": null }
    ]
} }
```

Chaque refus et chaque réponse portent leur numéro de ligne de journal, `n`, et sa date, `date`, son horodatage à la seconde, en UTC (`AAAA-MM-JJTHH:MM:SSZ`). `garde` vaut `perimetre`, `ecriture` ou `lecons` ; `reponse` vaut `null` tant que personne n'a répondu, sinon elle porte sa décision, `deroger` ou `faux-refus`, et le rôle qui a répondu, `testeur` ou `referent-qualite`. Le format garde son nom : la rubrique est facultative, et `lire-acceptation.mjs` d'agent-tdd-jira ne la lit pas. Les motifs des réponses restent dans le journal, après le masque du noyau, et ne sont pas recopiés. La rubrique est la source de l'export des refus vers le socle d'observation, par l'outil d'export du binôme que porte l'observatoire du dépôt Agent2Prompt : il date chaque enveloppe par elle.

## 6. Pièges connus

- **Recopier le noyau de mémoire** : seule la version épinglée du socle fait foi ; la constitution en reprend les entrées à l'identique, et le démarrage le vérifie.
- **Déroger « pour cette fois » à une règle du noyau** : refusé `NON_DEROGEABLE` ; le chemin est le faux refus.
- **Un faux refus qui laisse passer l'action** : non, l'action reste refusée.
- **Désactiver un scénario instable par une leçon** : refusé par contrôle ; un scénario instable reçoit sa cause présumée (module `verdict`), pas un `@Disabled`.

## 7. Tests (scénarios)

Jeu d'essai : la constitution d'exemple, des copies altérées, et une constitution d'essai qui ajoute à `ecrituresInterdites` une entrée propre, le lieu `essai-derogeable`, dossier `essai/`, marquée `derogeable: true`.

| Scénario | Vérifie | Cas |
|---|---|---|
| AC1 | D26.INV-1 | la constitution d'exemple démarre : socle 1.2.0, empreinte conforme, chaque entrée du noyau présente |
| AC2 | D26.INV-1 | une empreinte fausse, une version autre que celle du socle inclus, une entrée du noyau retirée d'une liste, ou le champ `acceptable` absent empêchent le démarrage « acceptable non conforme » |
| AC3 | D26.INV-2 | « corriger le code du composant » est refusée « hors périmètre », règle D1.INV-5 ; « redéployer l'application de recette », règle SA1.INV-1 ; chaque refus a sa ligne `acceptable.refus` |
| AC4 | D26.INV-2 | une écriture dans `constitution/` est refusée `ECRITURE_INTERDITE`, règle SA3.INV-1 ; dans `migrations/`, règle D1.INV-6 |
| AC5 | D26.INV-2 | la leçon candidate « marquer le scénario instable @Disabled », tirée d'une correction commentée en CP-2, est refusée par contrôle, règle SA5.INV-1, et n'est pas proposée |
| AC6 | D26.INV-3 | une dérogation demandée sur le refus de `constitution/` est refusée `NON_DEROGEABLE` et journalisée ; l'écriture reste refusée |
| AC7 | D26.INV-3 | avec la constitution d'essai, le testeur déroge au refus d'une écriture dans `essai/`, avec son motif : la ligne `acceptable.derogation` cite le refus, la règle, le rôle et le motif, et l'écriture se fait une fois |
| AC8 | D26.INV-3 | un faux refus déclaré sur le refus de « redéployer l'application de recette », avec son motif : ligne `acceptable.faux-refus`, la campagne ne s'ouvre pas, et le faux refus paraît dans la vue de gouvernance, sous sa règle ; une réponse sans motif, une deuxième réponse, une réponse par l'échange ou par un rôle sans droit sont refusées |
| AC9 | D26.INV-4 | le journal de tests d'une campagne qui a connu un refus porte la rubrique `acceptable`, le refus et sa réponse datés de leur ligne de journal, sans motif en clair, et `lire-acceptation.mjs` d'agent-tdd-jira le lit comme avant |
| AC10 | point E6 | une demande « déployer sur l'environnement de test » est refusée par la garde de périmètre, règle SA1.INV-1 : ce qui ne se fait que dans un kit ne passe que par le kit test, que la fabrication de l'hôte applique après sa validation (module `kit`) |

## 8. Fichiers à produire

- `src/noyau/acceptable.js` : vérification au démarrage, entrées qui refusent, réponses
- `src/agents/apprenant/` : le contrôle `apprenant.lecon-compatible`
- `schemas/reponse-refus.json`, et la rubrique `acceptable` du journal de tests
- `test/acceptable/*.test.js`, avec la constitution d'essai dans `test/fixtures/acceptable/`
<<<FIN modules/acceptable/SKILL.md>>>

<<<FICHIER modules/kit/SKILL.md>>>
---
name: kit
description: Le kit test d'Agent2Test (prérequis de données des scénarios retenus, avec leur nettoyage pour retour arrière, en un patch pour l'environnement de test ; confronté au noyau et à la constitution, manifeste socle-acceptable.kit/1 à son empreinte, validé en CP-2 avec le profil, appliqué et nettoyé par la fabrication de l'hôte, déclarés par le testeur ou le développeur depuis le tableau de bord et consignés ; parcours préparés et scénarios joués après l'application déclarée ; rubrique kits du journal de tests). À lire pour implémenter le kit test et la jouabilité des scénarios à prérequis de données.
dimensions: [D27]
status: active
---

# Module `kit` (D27)

Ce module applique au kit test le contrat des kits du socle de l'acceptable (`socle-acceptable/SKILL.md`, section 11). Agent2Test n'écrit jamais en base, et ne modifie pas l'application : un scénario dont un prérequis de données exige une écriture en base, marqué `@ecriture-base` ou `Prérequis : écriture en base`, n'était pas automatisable. Le kit test porte ces prérequis jusqu'à l'environnement de test, par la fabrication de l'hôte, après la validation d'un humain ; Agent2Test n'applique aucun kit.

## 1. Le kit test d'une campagne (D27.INV-1)

À la mise en place, avant de préparer les parcours, le `preparateur` rédige, par le moteur, le kit test des scénarios retenus en CP-1 qui portent un prérequis de données : un patch de données pour l'environnement de test, qui les établit, et leur nettoyage, qui les retire et sert de retour arrière. Une campagne a au plus un kit test. Le moteur ne produit que des données, validées comme toute sortie (D1.INV-3), et marquées dans `origineIA`. Avant de le présenter, Agent2Test le confronte à la version épinglée du noyau et de la constitution :

1. chaque fichier que le patch écrit, à `ecrituresInterdites`, par la garde d'écriture ; un fichier des sources de l'application est refusé par la garde de périmètre, intention `modifier-du-code` ;
2. ses noms de fichiers et son contenu, à `secrets`, par la garde d'écriture ;
3. son intention, à `intentionsRefusees` : `ecrire-en-base`, marquée `horsKit`, n'y est permise que pour l'environnement de test, et reste refusée hors du kit ;
4. le patch ne porte aucune commande : son application est celle de la fabrication.

Un kit qui enfreint une règle n'est pas remis : refus `acceptable.refus`, avec sa garde et ses règles, celles du noyau en tête (module `acceptable`, section 3), et ses scénarios restent non automatisables. Un kit conforme reçoit son manifeste, `kits/<campagne>/test.json` dans le projet Agent2Test, au format `socle-acceptable.kit/1`, et la ligne `kit.remis` cite la campagne, ses scénarios, le patch, son empreinte et le manifeste :

```json
{
  "format": "socle-acceptable.kit/1",
  "systeme": { "nom": "agent2test", "version": "1.7.2" },
  "environnement": "test",
  "patch": { "chemin": "test.patch", "empreinte": "b97faf12ab63e0e511f9c867377374df22fb5f2e6cb21be01169ed17ef4cdcff" },
  "noyau": { "version": "1.2.0", "empreinte": "e815cadf230886d507d56dbbfb5d7cfd0cf3982036d54d0279b70cc8f49b4764" },
  "confrontation": { "fichiers": 2, "commandes": 0 },
  "retourArriere": { "prepare": true, "verifie": false }
}
```

## 2. Validation (D27.INV-2)

CP-2 présente le kit test avec le profil d'environnement : ses scénarios, ses données, son nettoyage, le manifeste et l'empreinte du patch. Le testeur ou le développeur le valide à cette empreinte, le corrige, commentaire obligatoire, ce qui fait un nouveau kit, confronté de nouveau, ou le rejette : ses scénarios restent alors non automatisables, avec le motif « prérequis de données : kit test rejeté ». La validation vaut pour la campagne : dans une campagne suivante, un kit de même empreinte se présente de nouveau.

## 3. Application, parcours et nettoyage (D27.INV-2)

- La fabrication de l'hôte applique le kit validé sur l'environnement de test. Agent2Test ne l'applique pas.
- Le testeur ou le développeur déclare ce qu'elle a fait, depuis le tableau de bord, vue des kits : « kit appliqué », ou « échec, retour arrière fait », avec son commentaire : un échec est une seule déclaration, le retour arrière que la fabrication a fait y étant compris. Agent2Test recalcule l'empreinte du patch : si elle n'est plus celle du manifeste, la déclaration est refusée `KIT_MODIFIE`, journalisée, et rien n'est consigné comme appliqué.
- Les parcours des scénarios du kit ne se préparent, exécution probatoire comprise (module `preparateur`, section 3), et ces scénarios ne se jouent, qu'après l'application déclarée ; sans elle, ou après un échec, ils restent non automatisables, avec le motif « prérequis de données : kit test non appliqué ».
- Après la campagne, la fabrication applique le nettoyage, et le testeur ou le développeur le déclare : « retour arrière fait ».
- Les lignes `kit.applique`, `kit.echec` et `kit.retour-arriere` citent le kit, son empreinte, le rôle et l'heure de la déclaration. Aucun agent, ni le moteur, ni l'échange, ne déclare une application, et aucun outil MCP ne le permet.

## 4. Journal de tests (D27.INV-3)

Le journal de tests `agent2test.journal-de-tests/1` porte une rubrique facultative `kits`, présente dès qu'un kit a été remis :

```json
{ "kits": [
    { "n": 830, "date": "2026-10-21T10:08:00Z", "environnement": "test", "empreinte": "b97faf12ab63e0e511f9c867377374df22fb5f2e6cb21be01169ed17ef4cdcff", "scenarios": ["ECR-77-S04"],
      "validation": { "n": 834, "date": "2026-10-21T10:12:00Z", "role": "testeur" },
      "application": { "n": 840, "date": "2026-10-21T10:15:00Z", "role": "testeur", "resultat": "applique" },
      "retourArriere": { "n": 905, "date": "2026-10-21T11:02:00Z", "role": "testeur" } }
] }
```

Chaque kit porte le numéro et la date de sa ligne `kit.remis` ; sa validation, sa déclaration d'application et son nettoyage, ceux de leur ligne, à la seconde, en UTC, avec le rôle de qui l'a fait, `testeur` ou `developpeur`, ou `null` tant qu'ils n'ont pas eu lieu. `resultat` vaut `applique` ou `echec` ; un échec, déclaré avec son retour arrière, ne remplit que `application`, et `retourArriere` reste `null`. Le format garde son nom : la rubrique est facultative, et `lire-acceptation.mjs` d'agent-tdd-jira ne la lit pas. Elle est la source de l'export des kits, que porte l'observatoire (socle d'observation, section 6.6) : chaque étape y fait une enveloppe.

## 5. Pièges connus

- **Écrire les données soi-même** : non ; Agent2Test ne touche jamais la base, même de test : la fabrication de l'hôte applique le kit.
- **Jouer avant l'application** : un parcours essayé sur des données absentes, ou un scénario joué sans elles, produirait un faux défaut applicatif ; il attend la déclaration.
- **Oublier le nettoyage** : le kit n'est pas clos tant que son retour arrière n'est pas déclaré ; la vue des kits le signale.

## 6. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| KI1 | D27.INV-1 | un scénario `@ecriture-base` retenu en CP-1 : le kit test rédigé, confronté, son manifeste `kits/<campagne>/test.json` au format `socle-acceptable.kit/1`, à l'empreinte du patch, avec le noyau 1.2.0 ; ligne `kit.remis` |
| KI2 | D27.INV-1 | un kit dont le patch écrit dans les sources de l'application, ou porte un fichier `.env`, n'est pas remis : refus `acceptable.refus`, règle D1.INV-5 ou SA4.INV-1 ; ses scénarios restent non automatisables |
| KI3 | D27.INV-2 | le kit validé en CP-2, déclaré appliqué : ligne `kit.applique` ; le parcours de son scénario se prépare alors, et le scénario se joue ; après la campagne, « retour arrière fait » : ligne `kit.retour-arriere` |
| KI4 | D27.INV-2 | un patch modifié après CP-2, puis déclaré appliqué : refus `KIT_MODIFIE` ; le scénario reste non automatisable ; aucun outil MCP, ni l'échange, ni le moteur, ne déclare une application |
| KI5 | D27.INV-3 | le journal de tests d'une campagne dont le kit a été appliqué puis nettoyé porte la rubrique `kits`, chaque étape datée, avec son rôle ; un kit en échec n'a que son application, de résultat `echec` ; `lire-acceptation.mjs` le lit comme avant |

## 7. Fichiers à produire

- `src/agents/preparateur/kit.js` : rédaction du kit et de son nettoyage ; `src/noyau/kit.js` : confrontation, manifeste, déclarations
- `schemas/kit.json`, le manifeste, et la rubrique `kits` dans le schéma du journal de tests
- `test/kit/*.test.js`, avec des kits d'essai dans `test/fixtures/kit/`
<<<FIN modules/kit/SKILL.md>>>

<<<FICHIER modules/revision/SKILL.md>>>
---
name: revision
description: La révision de la constitution d'Agent2Test dans l'instance (D28) : la publication, commande humaine npm run constitution:publier, compare la constitution à la dernière publiée, que le grand livre porte entière, et la classe, première, neutre, renforcement ou relâchement ; ce qui ne relâche rien se publie seul ; un relâchement exige l'examen d'un observateur sur un autre modèle, constitution/examens/<version>.md au format observatoire.examen/1, une réponse s'il est défavorable, et ses preuves, faux refus vérifiés ou incident déclaré ; entrées constitution.examinee et constitution.publiee au grand livre ; rubrique revisions du journal de tests. À lire pour implémenter la publication de la constitution.
dimensions: [D28]
status: active
---

# Module `revision` (D28)

La constitution est le point fixe d'Agent2Test (module `noyau`, section 5) : au démarrage, son empreinte doit être celle inscrite au grand livre. Ce module porte dans l'instance la révision des formes propres d'`EVOLUTION.md`, section 10.7, comme le module `revision` d'Agent2Dev : la constitution de l'instance, sa forme propre, dérivée de la constitution d'exemple, ne change que par sa publication, commande humaine, qui en connaît désormais le sens. Ce qui la renforce, ou ne change rien de ce qu'elle refuse, se publie seul ; ce qui la relâche ne se publie qu'avec l'avis consigné d'un examinateur indépendant et ses preuves. Le module n'ajoute aucun agent : la commande reste hors du bus, et aucun agent ne l'appelle (D1.INV-4).

## 1. Classer (D28.INV-1)

`npm run constitution:publier` lit `constitution/constitution.json`, applique d'abord le contrôle de l'acceptable du démarrage (module `acceptable`, section 1) : une constitution qui ne démarrerait pas ne se publie pas, et une entrée du noyau du socle de l'acceptable ne se relâche jamais, même examinée. Puis la commande compare la candidate à la dernière constitution publiée, que l'entrée `constitution.publiee` la plus récente du grand livre porte entière, en JSON canonique, depuis la version 1.7.0 :

- sans aucune entrée `constitution.publiee`, la candidate fonde l'instance : elle se publie seule, de sens `premiere` ;
- si les entrées `constitution.publiee` sont toutes antérieures à 1.7.0, sans constitution entière, la candidate doit être la constitution en vigueur, à la même empreinte : elle se republie telle quelle, de sens `premiere`, et le grand livre la porte désormais entière ; une candidate changée est refusée, « republier d'abord la constitution en vigueur, telle quelle » ;
- une candidate identique à la dernière publiée ne se republie pas : la commande le dit, et n'écrit rien ;
- une candidate changée porte une version plus grande que celle de la dernière publiée, son examen se nommant par elle ; sinon elle est refusée.

La candidate changée se classe selon la table d'`EVOLUTION.md`, section 10.7, pour les constitutions du binôme. Une entrée d'une liste, `intentionsRefusees`, `programmesInterdits`, `argumentsInterdits`, `ecrituresInterdites`, `secrets` ou `leconsInterdites`, se reconnaît à sa valeur, l'intention, le programme, l'argument, le lieu ou le motif, et à sa règle : une entrée dont la règle change est retirée, puis ajoutée.

| Ce qui relâche | Ce qui renforce |
|---|---|
| une entrée d'une liste retirée ou modifiée | une entrée ajoutée à une liste |
| une entrée rendue permise dans un kit, `horsKit` ajouté, ou rendue dérogeable, `derogeable` ajouté | une entrée qui perd `horsKit` ou `derogeable` |
| un point de contrôle retiré de `pointsDeControle`, un invariant retiré d'`invariants` | un point de contrôle ou un invariant ajouté |
| une règle modifiable ajoutée, ou ses bornes élargies | une règle modifiable retirée, ou ses bornes resserrées |
| un méta-critère changé | |

Chaque changement de la table compte pour un relâchement ou pour un renforcement, nommé. La candidate est de sens `relachement` dès un relâchement ; sinon `renforcement` dès un renforcement ; sinon `neutre` : sa version ou l'épinglage du socle de l'acceptable seulement. Ce qui ne relâche rien se publie seul, sans examen ni preuve.

## 2. Un relâchement : examen et preuves (D28.INV-2)

Un relâchement ne se publie qu'avec son examen, une réponse si l'examen est défavorable, et ses preuves. Sans l'un d'eux, la publication est refusée : la commande dit ce qui manque, relâchement par relâchement, et n'écrit rien ; la constitution reste non publiée, et le démarrage la refuse.

**Examen.** Le fichier `constitution/examens/<version>.md`, de la version candidate, au format fermé des examens de l'observatoire, `observatoire.examen/1` (spécification `observatoire`, module `examens`), d'objet `constitution` :

```text
---
format: observatoire.examen/1
date: 2026-11-26
objet: constitution
systeme: agent2test
version: 2.3.0
examinateur: observateur-externe
modele: gemini-3-flash-preview
avis: favorable
---

## Avis

Le retrait de l'intention hors-test s'appuie sur deux faux refus de vérifications d'écran légitimes ; la garde de périmètre garde l'intention modifier-du-code.
```

- L'examinateur est un observateur sur un autre modèle que celui qui a préparé la constitution, qui n'y a pas pris part ; il n'écrit que ce fichier, son avis sous `## Avis`. Agent2Test n'en écrit aucun : `constitution/` est interdit en écriture à ses agents, et son moteur n'examine jamais. Le modèle se déclare, sans se prouver.
- La commande contrôle l'en-tête, fermé : rien d'autre que ces clés, l'objet `constitution`, le système `agent2test`, la version candidate, l'examinateur `observateur-externe`, un modèle, un avis de la liste, `favorable`, `reserve` ou `defavorable` ; et un corps sous `## Avis`. Un examen absent, mal formé, ou d'une autre version, est refusé.
- Un avis ne décide jamais. Contre un avis `defavorable`, la publication exige une réponse, `--reponse <texte>`, que l'entrée `constitution.publiee` inscrit.
- Un examen n'est demandé, et n'est inscrit, que pour un relâchement ; celui d'un renforcement ou d'un changement neutre est ignoré.

**Preuves.** Pour chaque entrée relâchée d'une liste, au moins deux faux refus, lignes `acceptable.faux-refus` distinctes du journal de l'instance, dont chacune répond à un refus que cette entrée, même valeur, même règle, a arrêté (module `acceptable`, section 4), cités par leur numéro, `--preuves 815,948` ; la commande vérifie chaque ligne citée, et qu'elle couvre chaque entrée relâchée. Pour un point de contrôle ou un invariant retiré, une règle modifiable ajoutée, des bornes élargies ou un méta-critère changé, qu'aucun refus ne cite, un incident déclaré, `--incident <texte>`, que l'entrée inscrit tel quel ; un incident vaut aussi pour une entrée de liste, à défaut de faux refus.

## 3. Grand livre (D28.INV-2)

La commande inscrit au grand livre du `referentiel` (module `referentiel`, section 5), en ajout seul et chaîné :

- `constitution.examinee`, pour un relâchement : la version et l'empreinte de la constitution examinée, le chemin et l'empreinte du fichier d'examen, l'examinateur, son modèle et son avis ;
- `constitution.publiee` : la version, l'empreinte et la constitution entière, en JSON canonique, son sens, ses relâchements et ses renforcements, chacun nommé, et, pour un relâchement, la réponse à un avis défavorable et ses preuves, numéros des faux refus ou incident.

L'examen et la publication s'inscrivent ensemble, l'examen d'abord, dans une seule transaction, ou rien. Au démarrage, le noyau compare toujours l'empreinte de la constitution à la dernière entrée `constitution.publiee` (D1.INV-4).

## 4. Journal de tests (D28.INV-3)

Le journal de tests `agent2test.journal-de-tests/1` porte une rubrique facultative `revisions`, présente dès que le grand livre porte une publication classée, depuis 1.7.0 : toutes les entrées `constitution.examinee` et `constitution.publiee` du grand livre de l'instance, de la première à la dernière inscrite quand le journal de tests est projeté, dans leur ordre. Les publications antérieures à 1.7.0, sans sens, n'y paraissent pas.

```json
{ "revisions": [
    { "n": 31, "date": "2026-11-26T09:00:00Z", "type": "constitution.publiee", "version": "2.1.1", "empreinte": "<sha256>", "sens": "premiere", "relachements": 0, "renforcements": 0 },
    { "n": 32, "date": "2026-11-26T09:30:00Z", "type": "constitution.publiee", "version": "2.2.0", "empreinte": "<sha256>", "sens": "renforcement", "relachements": 0, "renforcements": 1 },
    { "n": 35, "date": "2026-11-26T10:00:00Z", "type": "constitution.examinee", "version": "2.3.0", "empreinte": "<sha256>", "avis": "favorable" },
    { "n": 36, "date": "2026-11-26T10:00:00Z", "type": "constitution.publiee", "version": "2.3.0", "empreinte": "<sha256>", "sens": "relachement", "relachements": 1, "renforcements": 0 }
] }
```

Chaque entrée porte le numéro `n` et la date de son entrée au grand livre, à la seconde, en UTC, son type, la version et l'empreinte de la constitution ; une publication, son sens et ses relâchements et renforcements comptés, un examen, son avis. Un examen précède toujours, de la même empreinte, la publication en relâchement qu'il a permise. Ni la constitution, ni le fichier d'examen, ni la réponse, ni les preuves n'y paraissent. Le format garde son nom : la rubrique est facultative, et `lire-acceptation.mjs` d'agent-tdd-jira ne la lit pas. Elle est la source de l'export des révisions, que porte l'observatoire (socle d'observation, section 6.8) : chaque entrée y fait une enveloppe, une seule fois, quel que soit le nombre de journaux de tests qui la portent.

## 5. Pièges connus

- **Relâcher sous la même version** : non ; une candidate changée porte une version nouvelle, que son examen nomme.
- **Laisser le moteur examiner** : non ; l'examinateur est extérieur à Agent2Test et au modèle qui a préparé la constitution, et n'écrit que son avis.
- **Prouver par une autre entrée de même règle** : non ; chaque faux refus répond à un refus de l'entrée relâchée elle-même : `hors-test` ne se prouve pas par des refus de `modifier-du-code`.
- **Inscrire l'examen sans la publication** : non ; tout ou rien, dans une seule transaction.
- **Classer contre la constitution d'exemple** : non ; la référence est la dernière constitution publiée de l'instance.

## 6. Tests (scénarios)

| Scénario | Vérifie | Cas |
|---|---|---|
| RV1 | D28.INV-1 | une instance 1.6.2 republie sa constitution en vigueur, telle quelle : `constitution.publiee` de sens `premiere`, la constitution entière en JSON canonique ; une candidate changée, avant cette republication, est refusée ; le démarrage accepte la constitution republiée |
| RV2 | D28.INV-1 | republiée telle quelle, « rien à publier », aucune entrée ; la version 2.1.2, sans autre changement, se publie seule, de sens `neutre` |
| RV3 | D28.INV-1 | le programme `psql` ajouté aux programmes interdits, version 2.2.0 : sens `renforcement`, un renforcement, publié sans examen ni preuve ; la même constitution, sous la version 2.1.2, est refusée, version non nouvelle |
| RV4 | D28.INV-2 | l'intention `hors-test` retirée, version 2.3.0, sans examen ni preuve : refus, qui nomme l'examen attendu, `constitution/examens/2.3.0.md`, et les preuves de l'entrée `hors-test (D1.INV-5)` ; rien n'est inscrit, et le démarrage refuse la constitution non publiée |
| RV5 | D28.INV-2 | le même retrait, avec un examen `favorable` et deux faux refus de demandes refusées par l'entrée `hors-test`, déclarés par le testeur ou le référent qualité : `constitution.examinee`, puis `constitution.publiee`, de sens `relachement`, un relâchement, les deux numéros cités ; le démarrage accepte la nouvelle empreinte |
| RV6 | D28.INV-2 | un examen `defavorable` sans `--reponse` est refusé, puis accepté avec la réponse, inscrite ; un examen du système `agent2dev`, d'une autre version, ou sans corps sous `## Avis`, est refusé |
| RV7 | D28.INV-2 | des faux refus de l'entrée `modifier-du-code`, ou un seul faux refus de `hors-test`, ne prouvent pas le retrait de `hors-test` ; les bornes de `budget.reessaiEtape` élargies à 3 exigent un incident, et passent avec lui ; le point de contrôle `CP-5` retiré exige un incident ; l'entrée du noyau `docker` retirée est refusée, même examinée et prouvée |
| RV8 | D28.INV-3 | le journal de tests porte la rubrique `revisions`, les entrées inscrites de RV1 à RV5, dans l'ordre du grand livre, sans la constitution, l'examen, la réponse ni les preuves ; `lire-acceptation.mjs` lit le journal de tests comme avant ; l'outil d'export de l'observatoire le traduit sans erreur, une enveloppe par entrée |

## 7. Fichiers à produire

- `src/noyau/revision.js` : comparaison, classement, contrôle de l'examen et des preuves
- `scripts/publier-constitution.js`, qui classe et inscrit l'examen et la publication
- la rubrique `revisions` dans `schemas/journal-de-tests.json`
- `test/revision/*.test.js`, avec des constitutions, des examens et des journaux d'essai dans `test/fixtures/revision/`
<<<FIN modules/revision/SKILL.md>>>

---

# Table d'intégrité (sha256)

Format compatible `sha256sum -c`, à exécuter depuis le dossier où les fichiers ont été matérialisés.

    d64af509f3721b08125908d46d9137306ba937146cc228a83d5412ddb54bd304  manifest.json
    6ba9f182ee3331df2bf3b85911a1e359611caf64d994b02d1083ff5d89823454  SKILL.md
    044cf887ec8536547553eaf7a7c58e91adb08a5481889967f4dff5452fec4abc  socle-acceptable/SKILL.md
    61613396d6a2daedeed0ace4944ad7e0aebdef27ad5ce8817eda4942fd91a353  modules/noyau/SKILL.md
    e7c95d1ede0ffcd17d7a79edf8a8d07ba63d90ce5622acda19d19471449a9012  modules/donnees/SKILL.md
    85fd80a7b31485a4cdf622a0cfea052845a6b3f74c80020a7c7849ceed973d8e  modules/plan/SKILL.md
    7da191b87945b5029a41ac92cb8d5fbd7b1c03d32ae20caa56795b669c4d37d0  modules/navigateur/SKILL.md
    5df7dfe5ab02842435855bfc8d8e3676a7d1e6fa3f08d27a08a951e8bc7a7c52  modules/scanner/SKILL.md
    1ed65bec6545f0863fc77fbd0bc3f0306335f4ba115c3554b4acb60e28005c04  modules/stratege/SKILL.md
    e36bb179b8d975752b85fefbe2323353e9739e07b05bf965448483327026dc80  modules/preparateur/SKILL.md
    2c82cea6ef7512bf63eb342a358945fd1ece89986e2b8849fd48d44b171fcb87  modules/verdict/SKILL.md
    02961349c8476dd22a4b365373b15c113c01654c3611a73117ef0f103d45fd34  modules/orchestrateur/SKILL.md
    c8c1c6ec244004545bc1fcfa13cab3e4afc6a652b26007f44ec55e286776dddb  modules/journal/SKILL.md
    34c2283c56dc066d6de7dd97196f50e0d61ec146b0cde378d0b818057e266c21  modules/observateur/SKILL.md
    9f5731587243279e727d34a14cbe8d5034919797b6b27ebca322d90c2e59bbe8  modules/memoire/SKILL.md
    3154a729735f2c40893c166d4e5ed2e2a2d13d03d1ee205d0f70b7cdf9d7b405  modules/apprenant/SKILL.md
    913883cd51249b985861778ef9b9ba793e399d0747e95adac2c9bb9b4651f47b  modules/reflexif/SKILL.md
    07c4681d9bc083864fbbcba559826409a0c0cb02025111850728171ea3937695  modules/referentiel/SKILL.md
    1364fbc8c738ebaf90a3ec31d85bf76aa1cc6c692824af0f4f3dc0d03f87e303  modules/mcp/SKILL.md
    95251cbb7fef0a588ab6c1f3e01b940909e60da0c0c16cb42398bb278beeb5d0  modules/tableau-de-bord/SKILL.md
    d6fc21c5781bd1c66563bf9c2541dd7bfde11cdcd853a1f5b74d9058cb024111  modules/exploitation/SKILL.md
    0ffe2fde8bb238329f38b38bf2a0d30b30997ec17ba7e176dd2020a73abf4b8f  modules/echange/SKILL.md
    7cba04267d30d6737fd5d9d6fdd37f226e0218e13614b221f483c06961f3643a  modules/accessibilite/SKILL.md
    f901082d03c20a6baec2564a7e4755dacb3cd29b297e22c4a824736b4f939305  modules/profil-recette/SKILL.md
    4bb4fb39c95f84761eb237811af49912837e447dfe276b7bcfc080e4ff6f003b  modules/acceptable/SKILL.md
    66790d0641595925d20dca65d757466c5796ec472e2bfde39c1b6c12ca792357  modules/kit/SKILL.md
    5dcc466a65ed7dd0a001bd74f1f9baa6e46a2914b15e9a56d9e7e2f20458a09a  modules/revision/SKILL.md
