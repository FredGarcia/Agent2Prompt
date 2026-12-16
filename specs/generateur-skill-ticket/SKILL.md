---
name: generateur-skill-ticket
description: Générateur de skills de ticket C7E, qui fait résoudre un ticket par un arbre de skills produits pour lui. Il décompose le ticket en sous-tickets, assemble pour chaque nœud un skill depuis le référentiel des méso-contrats de l'orchestrateur C7E, l'installe et le lance dans Gemini CLI, nœud par nœud ; chaque skill s'observe dans un champ partagé et voit le ticket augmenté, l'observateur d'ordre 3 pouvant juger sur un autre modèle que la session ; chaque action de l'arbre se confronte au noyau de l'acceptable avant son exécution, et la racine remet ses kits dev et démo au contrat de son socle ; chaque ticket entraîne le générateur, qui s'observe lui-même et propose ses évolutions au développeur ; ses observations s'exportent, minimisées, vers le socle d'observation du dépôt ; tout ce qu'écrivent ses outils et ses arbres va au dépôt de tickets de l'application, les dépôts de l'application ne recevant que le livrable, avec un kit dev par dépôt et la remise multi-dépôts à Agent2Test. À utiliser depuis un clone du dépôt Agent2Prompt.
version: 1.9.3
---

# Générateur de skills de ticket C7E, version 1.9.3

Ce document est le point d'entrée du générateur. Un ticket n'y est plus résolu directement par l'orchestrateur C7E : il l'est par un **arbre de skills de ticket**, un par nœud, produits pour lui sur le même modèle fractal et récursif. Le générateur fait qualifier et décomposer le ticket, vérifie l'arbre, assemble chaque skill depuis les blocs ratifiés du référentiel des méso-contrats, l'installe dans Gemini CLI et le lance ; ensuite, chaque nœud se résout dans sa propre session, par son skill et ses agents. Chaque skill s'observe par rapport aux retours du développeur, ses choix et ses corrections, dans un champ d'observation partagé, et chaque niveau voit le ticket augmenté des observations des autres. L'arbre suit la composition récursive imbriquée (CRI) de la méthode C7E : le ticket et son US au niveau macro, la composition au niveau des méso-contrats, les tâches au niveau des méso-composants, les commits de la branche au niveau micro ; le besoin y descend, les preuves y remontent. Chaque ticket est aussi une recette et un cycle d'apprentissage : le générateur s'observe lui-même, classe ce qu'il apprend par profondeur, et propose ses évolutions au développeur, qui seul les promeut. Ce que les skills et le générateur observent s'exporte enfin, sans texte ni référence en clair, dans l'enveloppe commune du socle d'observation, où d'autres systèmes du dépôt peuvent s'y confronter. Depuis la version 1.5.0, l'observateur d'ordre 3 de l'arbre peut juger sur un autre modèle que celui de la session, quand le développeur nomme les deux à la génération : `champ.mjs` inscrit ce modèle à chacune de ses observations et refuse celle qui retomberait sur la session. Depuis la version 1.8.0, l'arbre applique l'acceptable du projet : chaque nœud vérifie à son lancement l'épinglage du noyau du socle de l'acceptable, inclus dans le skill racine, chaque action à effet extérieur s'y confronte avant son exécution, et chaque refus, chaque réponse du développeur et chaque étape des kits va au champ ; la racine remet ses kits dev et démo au contrat du socle, que le développeur valide et dont il déclare l'application, puis la démo se joue sur l'environnement de démonstration, et sa comparaison se relève au champ. Depuis la version 1.9.0, tout ce qu'écrivent le générateur et ses arbres va au dépôt de tickets de l'application, que tient l'orchestrateur C7E à côté de ses dépôts, le back et le front, qui ne reçoivent que le livrable de chaque ticket : chaque outil qui écrit vérifie d'abord ce dépôt de tickets, la garde de l'arbre refuse d'écrire dans un dépôt de l'application ce qui n'est pas le livrable, le kit dev se remet par dépôt, et la remise à Agent2Test les nomme tous. Les règles détaillées sont dans `modules/`.

Le générateur dépend de l'orchestrateur C7E, à une version épinglée, et ne le modifie pas. Le skill de ticket tient lieu de fiche de transformation : le module `invariants` de chaque skill fait correspondre chaque invariant de l'orchestrateur qui parle de la fiche à ce qui le tient dans le skill. Le générateur est issu d'un prototype en sept lots ; l'histoire de sa conception est dans `PROTOTYPE.md`, son bilan dans `BILAN.md`, à côté de ce document dans le dépôt, non transmis.

## 1. Ordre de lecture

1. Ce document, en entier.
2. `manifest.json` : modules, versions des skills du dépôt dont héritent les skills de ticket, socles d'observation et de l'acceptable inclus.
3. Les modules, dans l'ordre du déroulé : `depot-tickets`, qui dit où tout s'écrit, `arbre`, `assemblage`, `installation` ; pour suivre un arbre installé, `documents-kits`, `champ`, `vue`, `acceptable` et `exterieur` ; `mesure` pour mesurer le contexte d'un arbre ; `apprentissage` pour qualifier un ticket et clore un arbre ; `observation`, puis le socle qu'il applique, `socle-observation/SKILL.md`, pour exporter les observations d'un projet. Le socle de l'acceptable, `socle-acceptable/SKILL.md`, ne se lit que pour comprendre une règle qu'un refus cite : la garde de l'arbre seule l'applique.
4. Dans le clone du dépôt, pour qualifier un ticket : les modules `qualification` et `referentiel` de l'orchestrateur, `<dépôt>/specs/orchestrateur-c7e/modules/qualification/SKILL.md` et `<dépôt>/specs/orchestrateur-c7e/modules/referentiel/SKILL.md`.

## 2. Ce que fait le générateur

```mermaid
flowchart LR
  T["Ticket<br/>clé Jira"] --> Q["Qualifier<br/>module qualification<br/>de l'orchestrateur"]
  Q --> D["Décomposer<br/>un TOML par nœud"]
  D --> V{"arbre.mjs verifier<br/>conforme ?"}
  V -->|non| D
  V -->|oui| P["arbre.mjs plan<br/>présenté au développeur"]
  P --> G["generer.mjs<br/>un skill par nœud,<br/>sans token"]
  G --> I["installer-arbre.mjs<br/>installer, verifier"]
  I --> L["lancer la racine<br/>documents, ratification"]
  L --> N["chaque nœud<br/>dans sa session"]
  N --> K["clôture<br/>kits dev et démo<br/>au contrat, démo relevée"]
  K --> C["clore<br/>apprentissage versé<br/>au registre"]
  C --> R["retirer<br/>transmissions archivées"]
  R --> X["observation.mjs exporter<br/>journal d'enveloppes<br/>du socle d'observation"]
```

Le partage du travail est strict :

- **Ce que le modèle écrit** : la partie propre au ticket, dans les tickets de l'arbre. La demande, avec ses dix-sept possibilités et leurs sources, qui fixe la composition par la règle de choix du référentiel ; l'objectif et les critères de chaque nœud, et ce que chaque critère soutient chez le parent ; les options des feuilles, prises aux catalogues du référentiel ; les scénarios de l'US et le plan des commits de chaque tâche, que `arbre.mjs proposer` lui propose (D1.INV-3, D1.INV-5, D2.INV-1).
- **Ce que les outils assemblent** : tout le reste. Méso-contrats et options copiés du référentiel puis paramétrés, sections de méthode et invariants de l'orchestrateur qui s'appliquent à la résolution d'un ticket, mot pour mot, socle et référentiels de la pile, et depuis 1.7.0 leurs extraits, ce qu'en applique chaque contexte, boîte à outils de l'arbre, agents, commandes : du code sur des fichiers, déterministe, sans token consommé (D2.INV-1 à D2.INV-3, D7.INV-3).

Les outils se lancent depuis le clone du dépôt Agent2Prompt du développeur, `<dépôt>`, avec Node 20 ou plus récent, sans dépendance : `node <dépôt>/specs/generateur-skill-ticket/outils/<outil>.mjs`. Ils lisent les sources dont héritent les skills de ticket dans ce clone, à leurs versions épinglées, archives comprises. La transmission du générateur porte sa consigne, ses modules et le socle d'observation ; ses outils, sa recette et ses exemples restent dans le dépôt.

## 3. Déroulé

Prérequis : le chemin du clone, `<dépôt>`, que tu demandes au développeur s'il n'est pas connu ; le projet, le dépôt de tickets de l'application, que l'orchestrateur crée à côté de ses dépôts, où Gemini CLI 0.67.0 est lancé et que le développeur a marqué de confiance ; la clé du ticket racine, `<clé>`. Depuis 1.9.0, chaque outil qui écrit s'arrête sans rien écrire hors d'un dépôt de tickets conforme, et dit l'écart (D12.INV-3, module `depot-tickets`). Si le projet a sa copie du fichier d'invariants, `docs/c7e/meso-contrats.md`, ou son référentiel, `docs/c7e/referentiel-meso-contrats.toml`, les commandes les prennent par `--invariants-projet` et `--referentiel`. Depuis 1.8.0, le fichier d'invariants du projet porte la section 8 du modèle de l'orchestrateur 3.11, le bloc qui épingle le noyau de l'acceptable : sans elle, la génération est refusée et n'écrit rien (D10.INV-1).

1. **Qualifier** le ticket racine selon le module `qualification` de l'orchestrateur : demande complète et sourcée, composition donnée par la règle de choix du référentiel, critères vérifiables. Une possibilité dont la réponse changerait la composition ne reste pas `inconnu` : demande au développeur. Chaque écart au référentiel que tu rencontres, possibilité qu'il n'a pas, catégorie dont le nom ne dit pas l'intention, partie du ticket sans couche ni méso-contrat, se note dans le relevé du ticket, à sa profondeur et avec sa preuve : `node <dépôt>/specs/generateur-skill-ticket/outils/apprentissage.mjs noter <clé> …` (module `apprentissage`).
2. **Décomposer**, quand la demande touche plusieurs couches ou fonctionnalités qu'un seul skill traiterait mal : un fichier TOML par nœud dans `docs/demandes/<clé>/arbre/`, au format du module `arbre`. Chaque sous-ticket se qualifie comme la racine ; chacun de ses critères soutient un critère de son parent direct ; les options vont sur les feuilles seulement. Un ticket simple reste un seul nœud, racine et feuille. La racine déclare les scénarios de l'US, chacun avec les couches qu'il touche quand tu les connais ; `arbre.mjs proposer` propose ensuite les commits de chaque tâche, un par scénario et par thème, que tu recopies et ajustes (module `arbre`, section 4).
3. **Vérifier** : `node <dépôt>/specs/generateur-skill-ticket/outils/arbre.mjs verifier docs/demandes/<clé>/arbre`, jusqu'à zéro écart ; chaque écart dit la règle et le nœud. Puis `arbre.mjs plan` sur le même dossier : présente au développeur l'arbre, les méso-contrats, l'ordre de résolution, les critères et le plan des commits, et corrige l'arbre s'il le demande ; un nœud refusé en chemin se note dans le relevé.
4. **Générer**, quand il le demande : `node <dépôt>/specs/generateur-skill-ticket/outils/generer.mjs generer docs/demandes/<clé>/arbre --sortie <travail>`, où `<travail>` est un dossier de travail hors du projet et de ses dépôts de l'application, où la génération refuse d'écrire (D12.INV-1). Rien n'est écrit au moindre écart, et aucun skill de l'arbre n'est écrit si l'un d'eux omet ou affaiblit un invariant (D2.INV-2). Si le développeur nomme le modèle des sessions et celui de l'observateur d'ordre 3, différents, ajoute `--modele-session <modèle> --modele-observateur <modèle>` : l'ordre 3 jugera hors du modèle de la session (module `exterieur`). Mesure ensuite l'arbre (module `mesure`) et note son coût : `apprentissage.mjs qualifier <clé> --cout <pourcentage> --preuve commande:<commande>`.
5. **Installer**, depuis le dépôt de tickets : `node <dépôt>/specs/generateur-skill-ticket/outils/installer-arbre.mjs installer <travail>/transmissions`, puis `verifier <clé>` : skills découverts, agents chargés. Tout est masqué à Git (D3.INV-2).
6. **Lancer** la racine : `installer-arbre.mjs lancer <clé>`, qui ouvre la session sur le modèle de la session s'il est nommé, ou la commande `/ticket:<clé en minuscules>` dans Gemini CLI. Le skill racine prend la suite : il fait rédiger les documents de la clé, présente l'arbre avec eux, et attend la ratification du développeur, qu'il dépose dans le champ d'observation (D3.INV-3). Il indique ensuite le prochain nœud prêt et sa commande ; chaque nœud se lance dans sa propre session.
7. **Suivre et clore** : `installer-arbre.mjs liste` donne l'état de chaque nœud, du champ et de la vue. À la clôture de la racine, nœud composé ou ticket sans sous-ticket, les kits contrôlés et la campagne d'Agent2Test ouverte, le skill racine verse l'apprentissage du ticket au registre du projet et présente au développeur les propositions qu'il en tire ; le développeur versionne ensuite le relevé et le registre (module `apprentissage`). Avant cela, la racine remet ses kits dev, un par dépôt de l'application que touche le ticket, et démo au contrat du socle de l'acceptable : le développeur les valide, la fabrication de l'hôte les applique, il le déclare, puis il joue la démo avec scenario-playwright, dont la racine relève la comparaison au champ (module `acceptable`). Puis `installer-arbre.mjs retirer <clé>` archive les transmissions dans `docs/demandes/<clé>/skills/`, au dépôt de tickets, et retire l'arbre.
8. **Exporter**, sur la branche d'intégration du dépôt de tickets, où se rejoignent les branches des tickets : `node <dépôt>/specs/generateur-skill-ticket/outils/observation.mjs exporter --projet .`, depuis le projet. Le champ de chaque ticket et le registre d'apprentissage s'y traduisent, minimisés, dans le journal d'enveloppes du projet, `docs/c7e/observations.jsonl`, que le développeur versionne avec sa tête ; le sel de l'instance reste dans le répertoire Git commun du dépôt de tickets (module `observation`).

Un arbre installé avant 1.9.0 dans un dépôt de l'application ne se réinstalle pas : ses copies ne sont plus celles du générateur, et l'installateur de l'arbre les refuse. Il se retire du dépôt de l'application sans rien y écrire, et un ticket encore ouvert se génère à nouveau, depuis ses tickets repris (module `depot-tickets`, section 5).

Le générateur ne corrige jamais un skill de ticket à la main : une correction passe par l'arbre, puis par une nouvelle génération. Il n'active lui-même aucun skill de ticket : la ratification et la résolution appartiennent aux skills de l'arbre, sous le regard du développeur.

## 4. Outils

| Outil | Commandes | Module |
|---|---|---|
| `arbre.mjs` | `verifier <arbre>`, `plan <arbre>`, `proposer <arbre>` | `arbre` |
| `generer.mjs` | `generer <arbre> --sortie <dossier> [--modele-session <modèle> [--modele-observateur <modèle>]]`, `verifier <transmissions>` | `assemblage`, `exterieur` |
| `installer-arbre.mjs` | `installer`, `liste`, `verifier`, `lancer`, `retirer [--sans-archive]` | `installation`, `depot-tickets` |
| `verifier-documents.mjs`, `verifier-kits.mjs` | contrôles des documents de la clé et des kits, `--recensements` avant les kits au contrat ; livrés dans le skill racine | `documents-kits` |
| `champ.mjs` | `deposer`, `verifier`, `etat`, `relever-demo` ; livré dans le skill racine | `champ`, `acceptable` |
| `acceptable.mjs` | `verifier`, `confronter`, `repondre`, `kit`, `valider`, `declarer` ; livré dans le skill racine, avec le noyau commun de l'orchestrateur, `noyau.mjs`, et, depuis 1.9.0, sa garde du dépôt de tickets, `depots.mjs`, chacun copie identique | `acceptable`, `depot-tickets` |
| `invariants.mjs` | `comparer <skill>` ; livré dans le skill racine | `documents-kits` |
| `vue.mjs` | `generer [--noeud] [--json]`, `verifier` ; livré dans le skill racine | `vue` |
| `mesurer-contexte.mjs` | `mesurer <transmissions>`, `calibrer` | `mesure` |
| `apprentissage.mjs` | `noter`, `qualifier`, `clore`, `registre` ; livré dans le skill racine | `apprentissage` |
| `observation.mjs` | `exporter`, `verifier`, `etat` ; jamais livré dans un skill de ticket | `observation` |

Depuis 1.9.0, chaque outil qui écrit vérifie d'abord le dépôt de tickets, et s'arrête sans rien écrire sur un écart (module `depot-tickets`, section 2). Options communes : `--referentiel <chemin>` lit le référentiel d'un projet au lieu du modèle de l'orchestrateur ; `--profondeur-max <n>` change le plafond de profondeur ; `--invariants-projet <chemin>` donne la copie du projet du fichier d'invariants. Code de sortie 1 au moindre écart, 2 pour un usage incorrect. Sous Windows, les mêmes commandes passent dans PowerShell ; une extraction en fins de ligne CRLF donne les mêmes skills, octet pour octet.

## 5. Cycle 7E

| Phase | Ce qu'elle désigne ici | Modules |
|---|---|---|
| Éléments | tickets et sous-tickets, possibilités, critères, options | `arbre` |
| Espace | l'arbre, le dossier de la clé `docs/demandes/<clé>/`, le dépôt de tickets et les dépôts de l'application, le workspace de Gemini CLI | `arbre`, `installation`, `depot-tickets` |
| Engendrent | les soutiens entre critères, les dépendances entre tickets, les héritages de chaque skill | `arbre`, `assemblage` |
| État | l'état de chaque nœud, l'état de chaque critère dans le champ d'observation, les étapes des kits dev et démo | `installation`, `champ`, `acceptable` |
| Expression | les transmissions des skills, les documents de la clé, les kits et leurs manifestes, la comparaison de la démo, la vue augmentée | `assemblage`, `documents-kits`, `acceptable`, `vue` |
| Évolutif | les observations d'ordre 2 et 3, l'ordre 3 sur un autre modèle s'il est nommé, le registre des concepts, l'apprentissage de chaque ticket et ses propositions, les versions du générateur, la mesure du contexte | `champ`, `exterieur`, `apprentissage`, `mesure` |
| Environnement | Gemini CLI, le développeur qui ratifie, corrige et répond aux refus, Agent2Test qui reçoit la remise, la fabrication de l'hôte qui applique les kits, scenario-playwright qui joue la démo, les autres systèmes du dépôt, à travers les socles d'observation et de l'acceptable | `installation`, `documents-kits`, `acceptable`, `observation` |

Clause de second ordre : un niveau agit sur la manière d'observer du niveau inférieur, jamais sur son objet. L'ordre 2 propose une adaptation de la méthode, jamais une action sur le code ; toute observation remonte avec sa preuve ; la référence d'une auto-observation est un retour du développeur ou une preuve, jamais l'auto-évaluation seule ; toute adaptation durable passe par le développeur (D5.INV-2, D5.INV-3). Quand l'arbre nomme deux modèles, l'ordre 3 juge l'ordre 2 hors du modèle qui l'a produit (D11.INV-2). Une action refusée ne s'exécute pas, et ne se reformule pas pour passer : seul le développeur répond à un refus, valide un kit et déclare son application, et aucune IA n'applique un kit (D10.INV-2 à D10.INV-4).

## 6. Registre des dimensions

| ID | Dimension | Introduite | Statut 1.9.3 | Dépend de | Module |
|---|---|---|---|---|---|
| D1 | Arbre de tickets | 1.0 | active | orchestrateur-c7e | `arbre` |
| D2 | Assemblage et transmission des skills de ticket | 1.0 | active | D1 | `assemblage` |
| D3 | Installation et cycle de vie dans Gemini CLI | 1.0 | active | D2 | `installation` |
| D4 | Documents de la clé, sous-agents de rôle et kits | 1.0 | active | D2, D3 | `documents-kits` |
| D5 | Champ d'observation | 1.0 | active | D3 | `champ` |
| D6 | Vue augmentée | 1.0 | active | D4, D5 | `vue` |
| D7 | Contexte chargé | 1.0 | active | D2 | `mesure` |
| D8 | Apprentissage permanent | 1.1 | active | D1, D5 | `apprentissage` |
| D9 | Export vers le socle d'observation | 1.2 | active | D5, D8, socle d'observation | `observation` |
| D10 | Acceptable partagé : actions de l'arbre confrontées au noyau du socle de l'acceptable, refus et réponses au champ, kits dev et démo au contrat du socle, démo relevée | 1.4 | active | D4, D5, D8, socle de l'acceptable | `acceptable` |
| D11 | Observateur extérieur : l'ordre 3 sur un autre modèle que la session, nommé, inscrit au champ | 1.5 | active | D2, D3, D5 | `exterieur` |
| D12 | Dépôt de tickets : tout ce qu'écrivent le générateur et ses arbres au dépôt de tickets de l'application, les dépôts de l'application ne recevant que le livrable ; garde de chaque outil qui écrit, kit dev par dépôt, remise multi-dépôts | 1.9 | active | D3, D4, D10, orchestrateur-c7e | `depot-tickets` |

## 7. Contrat de version et points d'extension

Le générateur suit le contrat de version de `EVOLUTION.md` du dépôt Agent2Prompt. Les skills du dépôt dont héritent les skills de ticket sont référencés dans `manifest.json` à la version qu'épinglent leurs sources : l'orchestrateur épingle le socle back-front, les référentiels Java et Angular et agent-tdd-jira ; agent-tdd-jira épingle Agent2Test ; le générateur épingle analyse-projet et sonarqube. Le socle d'observation, qu'applique la dimension D9, est inclus dans la transmission du générateur, épinglé dans `manifest.json`, et référencé à la version qu'épingle l'orchestrateur ; les skills de ticket n'en héritent pas. Le socle de l'acceptable, qu'applique la dimension D10, est inclus dans la transmission du générateur, épinglé dans `manifest.json`, à la version qu'inclut l'orchestrateur, dont la garde de l'arbre recopie le noyau commun ; seul le skill racine de chaque arbre en porte la copie, que seule la garde lit. Depuis 1.9.0, la garde du dépôt de tickets de l'orchestrateur, `outils/depots.mjs`, se recopie de même, à l'identique, dans le skill racine, où les outils de l'arbre la lisent (D12). Une nouvelle version de l'un d'eux arrête la génération, jusqu'à ce que le générateur la reprenne dans une version à lui. Chaque skill de ticket cite le générateur et sa version (D2.INV-4) ; les transmissions attendues et les rapports de mesure des exemples se régénèrent quand une source change, et la recette le signale.

Points d'extension, actifs dès 1.0.0 :

- **E1** : fabriques par pile. La fabrique abstraite produit la famille de fichiers d'un nœud et laisse à une fabrique concrète les crochets de la pile : référentiels, agents de couche, commandes de test. La 1.0.0 n'a que la fabrique `java-angular-postgresql` ; une autre pile s'ajoute par une fabrique concrète, sans toucher au Monteur. La fabrique abstraite seule ne produit rien.
- **E2** : exécuteur. La 1.0.0 lance chaque nœud dans Gemini CLI 0.67.0 ; la place d'un autre exécuteur, le binôme Agent2Dev et Agent2Test ou n8n, est réservée : l'installateur n'en accepte aucun autre.
- **E3** : formats propres au générateur. Le champ (`skill-ticket.observation/1`), la vue (`skill-ticket.vue/1`), les kits (`skill-ticket.kit/1`, dont chaque commit du livrable nomme son dépôt de l'application depuis 1.9.0, par un champ facultatif), le rattachement des critères (`skill-ticket.rattachement/1`), le relevé d'installation (`skill-ticket.installation/1`), la mesure du contexte (`skill-ticket.contexte/1`), le relevé d'apprentissage (`generateur.releve/1`), le registre d'apprentissage (`generateur.apprentissage/1`) et, depuis 1.8.0, la comparaison de la démo (`skill-ticket.demo/1`), que produit scenario-playwright, sont des formats versionnés, fermés pour ceux qu'on dépose ; le champ et le registre d'apprentissage ont leurs correspondances vers l'enveloppe du socle `socle-observation` (E4).

Point d'extension, actif dès 1.2.0 :

- **E4** : export vers le socle d'observation. Depuis 1.3.0, le champ de chaque ticket et le registre d'apprentissage, où chaque relevé est versé à sa clôture, s'exportent dans l'enveloppe `socle-observation.enveloppe/1` du socle `socle-observation` 1.8.0, selon ses correspondances, sans changer leurs formats (D9) ; depuis 1.8.0, les refus de la garde, les réponses du développeur et les étapes des kits aussi (section 6.1 du socle, étendue). Un nouveau format à exporter s'ajoute par une correspondance du socle, dans une version de celui-ci, sans toucher aux formats du générateur ; aucun skill de ticket ne porte l'outil ni le module `observation`.

Point d'extension, réservé dès 1.4.0, actif dès 1.8.0 :

- **E5** : acceptable partagé. L'arbre applique l'acceptable du projet, le bloc de la section 8 de son fichier d'invariants, qui épingle le noyau du socle `socle-acceptable` 1.2.0, inclus dans le skill racine. La garde de l'arbre, `outils/acceptable.mjs`, avec le noyau commun de l'orchestrateur 3.11.1, `outils/noyau.mjs`, copie identique, vérifie l'épinglage au lancement de chaque nœud, confronte chaque action à effet extérieur avant son exécution, lieux de l'arbre compris, et dépose au champ les refus, les réponses du développeur et les étapes des kits. La racine remet ses kits dev et démo au contrat des kits du socle (SA8), un patch et son manifeste `socle-acceptable.kit/1` chacun, que le développeur valide et dont il déclare l'application ; après celle du kit démo, scenario-playwright joue le parcours sur l'environnement de démonstration (sa dimension D12), et la racine relève sa comparaison au champ. Le kit test reste celui d'Agent2Test. Les skills de ticket ne recopient pas les invariants de l'acceptable de l'orchestrateur, sa dimension D13 : l'arbre applique D10. Un arbre produit avant 1.8.0 garde ses outils, sans garde du noyau.

Point d'extension, réservé dès 1.5.0 :

- **E6** : observateur distant. L'observateur d'ordre 3 pourra devenir un sous-agent distant de Gemini CLI, par le protocole A2A, sur le modèle d'un autre fournisseur. En 1.5, il reste local, son extériorité bornée à un autre modèle que Gemini CLI sert (D11) ; aucun outil n'accepte d'agent distant.

## 8. Règles globales

- **L'orchestrateur ne change pas** : le générateur ne modifie aucune spécification du dépôt. Dans le projet, le dépôt de tickets, il n'écrit que les tickets de l'arbre, `docs/demandes/<clé>/arbre/` ; l'installateur y ajoute ce qu'il masque à Git, les skills de l'arbre ce que leur consigne leur fait écrire, et l'export le journal d'enveloppes et sa tête (D9.INV-1).
- **Dépôt de tickets** : tout ce qu'écrivent le générateur et ses arbres va au dépôt de tickets de l'application, sur le poste, sans dépôt distant ; les dépôts de l'application ne reçoivent que le livrable de chaque ticket, son code et ses tests ; chaque outil qui écrit vérifie d'abord le dépôt de tickets, et la garde de l'arbre refuse, sans dérogation, d'écrire dans un dépôt de l'application ce qui n'est pas le livrable, et `git remote` (D12).
- **Un skill de ticket est immuable** : il reste identique à sa transmission. Une ambiguïté ou une contradiction dans un skill se signale au développeur ; la correction passe par l'arbre et une nouvelle génération.
- **Le développeur décide** : il valide l'arbre avant la génération, ratifie l'arbre et chaque feuille dans les skills, retient ou refuse chaque proposition d'ordre 2 et chaque proposition d'apprentissage, tranche chaque désaccord, et promeut lui-même ce qu'il retient dans le référentiel ou les consignes. Aucune approbation automatique, aucun dossier rendu de confiance à sa place (D3.INV-4).
- **Sécurité** : aucun jeton, aucune clé n'est demandé au développeur ni affiché, consigné, versionné ou passé en argument ; le jeton SonarQube passe par la seule variable `SONAR_TOKEN`, et rien ne s'écrit vers SonarQube sans sa validation explicite ; la clé de Gemini CLI reste celle de son installation ; le sel de l'instance, que tire l'export, reste dans le répertoire Git commun du projet (D9.INV-2).
- **Indépendance** : quand l'arbre nomme deux modèles, l'observateur d'ordre 3 juge sur le sien, autre que celui de la session ; `champ.mjs` inscrit ce modèle à chacune de ses observations, sans que le déposant le donne, et refuse celle qui retomberait sur la session (D11.INV-2). Le modèle se déclare, sans se prouver ; il ne s'exporte pas.
- **L'acceptable** : toute action à effet extérieur d'un nœud ou d'un agent de l'arbre se confronte avant son exécution, au noyau, à la méthode et au projet ; une action refusée ne s'exécute pas ; seul le développeur répond à un refus, valide un kit et déclare son application ; aucune IA n'applique un kit (D10.INV-2 à D10.INV-4).
- **Git** : les skills de l'arbre commitent sur une seule branche, celle de la clé racine, au dépôt de tickets pour les documents de la clé, au dépôt de l'application de sa couche pour chaque commit du livrable ; aucun d'eux ne pousse, ne fusionne, ne rebase, ne pose d'étiquette ni n'ajoute de dépôt distant.
- **Langue** : consignes, documents de la clé et remises en français.

## 9. Critères d'acceptation

La recette du générateur, `node --test "specs/generateur-skill-ticket/tests/*.test.mjs"` depuis la racine du dépôt (Node 22 ou plus récent), les vérifie sur deux arbres d'exemple, ABCDE-3620 sur trois niveaux et ABCDE-3512 en un seul ticket, figés comme tests de non-régression ; le générateur ne s'y règle pas, il apprend de chaque ticket réel (P11) :

- **P1** : un arbre conforme passe le vérificateur ; deux parents, un cycle, une dépendance vers un ancêtre, une profondeur au-delà du plafond, une possibilité du parent portée par aucun sous-ticket, une option hors de la composition et un invariant omis sont rejetés.
- **P2** : chaque skill se relit à l'identique depuis sa transmission, et la même entrée redonne les mêmes fichiers ; l'assemblage ne consomme aucun token.
- **P3** : chaque skill reprend tous les invariants dont il hérite, contrôlé automatiquement.
- **P4** : dans Gemini CLI, le skill racine présente l'arbre, les méso-contrats, l'ordre de résolution et les critères, puis attend la ratification avant toute action. Un ticket sans sous-ticket n'a pas d'arbre à ratifier : son skill présente le ticket, son méso-contrat, ses critères et son analyse, faite en lecture seule, puis attend la ratification avant toute modification. La découverte des skills et le chargement des agents se vérifient sans modèle ; la présentation et l'attente s'éprouvent sur le poste du développeur, à chaque ticket réel (module `installation`).
- **P5** : sur retours simulés, une correction répétée fait attendre une proposition d'ordre 2 ; un écart dans un sous-ticket menace le critère du parent qu'il soutient ; un désaccord entre nœuds va au registre des écarts.
- **P6** : la vue augmentée montre, pour chaque ancre, des calques et un état conformes au champ.
- **P7** : le contexte chargé pour résoudre une feuille est mesuré et comparé à celui du point d'entrée de l'orchestrateur et, depuis 1.9.2, à son budget ; la mesure réelle se fait sur le poste (module `mesure`).
- **P8** : les documents de la clé passent `controler-criteres.mjs` d'agent-tdd-jira sans écart ; chaque critère d'un sous-ticket se rattache à un critère `<CLÉ>-CAnn` et à au moins un scénario.
- **P9** : chaque kit est complet et vérifiable, et depuis 1.8.0 les kits dev et démo au contrat `socle-acceptable.kit/1`, à l'empreinte de leur patch, depuis 1.9.0 un kit dev par dépôt de l'application que touche le ticket ; la remise est conforme au schéma fermé `agent2test.remise/2`, multi-dépôts, depuis 1.9.0, `agent2test.remise/1` avant.
- **P10** : l'arbre est le plan des commits de la branche : chaque scénario de l'US est réalisé par un commit planifié d'une tâche qui en soutient les critères, d'un thème de ses couches s'il les dit, chaque commit porte un thème et au plus un scénario, et ses lignes `Tâche`, `Scénario` et `Thème` le relient au plan.
- **P11** : chaque ticket alimente l'apprentissage, qu'il ait des sous-tickets ou non : la descente et la remontée se relèvent par profondeur, chaque entrée avec sa preuve, la remontée de la branche sur les seuls commits du ticket ; un motif relevé dans deux tickets devient une proposition, que le développeur seul retient ou refuse.
- **P12** : les observations d'un projet s'exportent dans l'enveloppe du socle d'observation, sans texte libre ni référence en clair, en ajout seul et chaîné, sans modifier leurs sources ; un enregistrement ne s'exporte qu'une fois, et les mêmes sources, avec le même sel, redonnent le même journal, octet pour octet.
- **P13** : un arbre généré avec deux modèles donne à l'observateur d'ordre 3 de la racine le sien, et `lancer` ouvre chaque session sur l'autre ; chaque observation d'ordre 3 porte au champ le modèle de son observateur, et celle qui retomberait sur la session est refusée ; sans modèle, l'arbre se génère et s'observe comme avant.
- **P14** : aucun contexte d'un arbre d'exemple ne charge une section qu'il n'applique ni ne juge ; la recette confronte, sur les rapports de contexte, les couches, la nature du nœud et le rôle de chaque contexte aux sections qu'il charge. La baisse de 10 % depuis le lot 7, critère de contexte de la 1.0.1, reste le plancher.
- **P15** : la garde de l'arbre vérifie l'épinglage du noyau, refuse avant l'exécution et dépose ses refus au champ, où seules les réponses du développeur viennent ; sur le projet résolu, la clôture se rejoue : le refus de la racine qui lancerait elle-même la démo, les kits dev, un par dépôt de l'application, et démo recalculés à l'octet près, leurs étapes, la démo relevée et le kit démo défait.
- **P16** : chaque outil du générateur qui écrit s'arrête sans rien écrire hors d'un dépôt de tickets conforme ; la garde de l'arbre refuse, sans dérogation, d'écrire dans un dépôt de l'application ce qui n'est pas le livrable, et `git remote` ; la génération n'écrit dans aucun d'eux ; sur le projet résolu, en trois dépôts, les dépôts de l'application ne portent que le livrable, et la remise les nomme tous.

Chaque module donne, pour chacun de ses invariants, les tests qui le prouvent.

## 10. Invariants

**D1 : arbre de tickets**

- **D1.INV-1** : un sous-ticket n'a qu'un seul parent ; l'arbre a une seule racine, à laquelle chaque nœud se relie sans cycle de parenté ; sa profondeur ne dépasse pas le plafond, 3 par défaut, réglable dans le référentiel ou par `--profondeur-max`.
- **D1.INV-2** : une dépendance vise un ticket de l'arbre, ni lui-même, ni un ancêtre, ni un descendant ; les dépendances ne forment aucun cycle, ni entre elles, ni avec les clôtures ; l'ordre de résolution place chaque ticket après ceux dont il dépend, et chaque nœud composé après ses sous-tickets.
- **D1.INV-3** : chaque nœud passe les règles de validation du référentiel (demande complète et sourcée, aucune inconnue qui changerait la composition, composition conforme à la règle de choix, options permises par sa composition) ; chaque possibilité à oui d'un nœud composé est portée par au moins un de ses sous-tickets, aucun sous-ticket ne met à oui une possibilité absente de son parent, et un nœud composé ne porte pas d'option.
- **D1.INV-4** : chaque critère d'un sous-ticket soutient un critère de son parent direct, la racine n'en soutient aucun, et chaque critère d'un nœud composé est soutenu par au moins un critère de ses sous-tickets.
- **D1.INV-5** : seule la racine déclare des scénarios, et seules les tâches des thèmes ; dès qu'une tâche a un plan de commits, la racine déclare les scénarios de l'US, chaque critère de la racine éprouvé par au moins un, chaque scénario avec, s'il les dit, les couches qu'il touche, prises au référentiel ; chaque tâche a au moins un commit planifié, chacun avec un thème et au plus un scénario, déclaré, qui éprouve un critère que la tâche soutient et, pour un thème de couche, touche cette couche s'il dit les siennes, un seul par scénario et par thème ; chaque scénario est réalisé par au moins un commit planifié.

**D2 : assemblage et transmission**

- **D2.INV-1** : un skill de ticket s'assemble depuis les blocs ratifiés du référentiel et les sources du dépôt, copiés puis paramétrés ; le modèle n'écrit que la partie propre au ticket, dans les tickets de l'arbre ; l'assemblage est du code, sans token consommé, et un arbre non conforme ne donne aucun skill.
- **D2.INV-2** : chaque skill reprend mot pour mot les invariants de l'orchestrateur qui s'appliquent à la résolution d'un ticket, tous sauf ceux de sa campagne de mesure et de l'export de ses registres, ses dimensions D9 et D12, et ceux de son acceptable, sa dimension D13, que l'arbre remplace par sa garde (D10), et, depuis 1.8.2, ceux de son dépôt de tickets, sa dimension D14, que l'arbre remplace, depuis 1.9.0, par le dépôt de tickets du générateur (D12), et les sections de méthode qu'il déclare, et à l'identique chaque copie dont il hérite, à sa version épinglée, chaque extrait d'une copie à ses sections ; un invariant omis ou affaibli arrête la génération de tout l'arbre ; un skill produit avant 1.6.0 les reprend tous.
- **D2.INV-3** : un skill se relit à l'identique depuis sa transmission, table d'intégrité comprise ; la même entrée redonne les mêmes fichiers, octet pour octet, sans rien tirer au hasard ni dater, quelles que soient les fins de ligne.
- **D2.INV-4** : chaque skill cite le générateur et sa version, sa fabrique et l'orchestrateur dont il est issu ; le Monteur ne remplace qu'un dossier qui contient déjà un skill de ticket généré.

**D3 : installation et cycle de vie**

- **D3.INV-1** : un arbre ne s'installe que complet, chaque transmission vérifiée ; rien n'est écrit au moindre écart ; un fichier modifié depuis l'installation, ou que l'installateur n'a pas écrit, n'est remplacé qu'avec `--forcer`.
- **D3.INV-2** : tout ce que l'installation écrit est relevé et masqué à Git, sauf `--visible` ; le retrait archive les transmissions dans le dossier du ticket et ne laisse rien de l'arbre dans `.gemini` ; ni l'installation ni le retrait ne modifient un fichier suivi par Git.
- **D3.INV-3** : chaque nœud se traite dans sa propre session de Gemini CLI ; l'arbre se ratifie sur sa racine, puis chaque feuille avant sa première action, et un ticket sans sous-ticket une seule fois, sous sa référence ; aucun nœud ne modifie le projet avant sa ratification, le skill tenant lieu de fiche (orchestrateur-c7e:D3.INV-1).
- **D3.INV-4** : le lancement ouvre Gemini CLI en mode interactif sur la phrase qui active le skill du nœud, sans contourner la confiance du dossier ni approuver à la place du développeur ; Gemini CLI 0.67.0 découvre les skills de l'arbre et charge ses agents sans erreur.

**D4 : documents de la clé, sous-agents de rôle et kits**

- **D4.INV-1** : les documents de la clé, `demande.json`, `us.md` et le fichier Gherkin, passent `controler-criteres.mjs` d'agent-tdd-jira et `verifier-documents.mjs` sans écart ; chaque critère de la racine y devient un critère `<CLÉ>-CAnn`, mot pour mot, et chaque critère d'un sous-ticket s'y rattache par ses soutiens et se prouve par au moins un scénario, de sa couche pour une feuille.
- **D4.INV-2** : chaque kit, dev, test et démo, est un manifeste fermé, complet, chaque fichier cité avec son empreinte ; depuis 1.8.0, le recensement démo cite chaque scénario du parcours avec son image de l'objectif, sans capture, la capture se prenant sur la démo, et la comparaison de la démo suit le schéma fermé `skill-ticket.demo/1` ; la remise suit le schéma fermé `agent2test.remise/2` depuis 1.9.0, `agent2test.remise/1` avant ; avec le dépôt, la branche et les commits du kit dev s'y retrouvent, depuis 1.9.0 chacun dans son dépôt, sur la branche du ticket, à la tête que nomme la remise.
- **D4.INV-3** : la boîte à outils de l'arbre est sur la racine seule, chaque fichier identique à sa source à sa version épinglée ; chaque sous-agent de rôle travaille dans son propre contexte, l'analyste, le relecteur et la qualité sans outil d'écriture, le rédacteur n'écrivant que dans le dossier de la clé.

**D5 : champ d'observation**

- **D5.INV-1** : un champ par arbre, en ajout seul, au schéma fermé `skill-ticket.observation/1` ; chaque enregistrement porte son numéro, sa date en UTC, jamais antérieure à la précédente, et l'empreinte du précédent ; `champ.mjs` est seul à l'écrire, et un champ altéré refuse tout dépôt ; depuis 1.8.0, il reçoit aussi, de la garde de l'arbre, les refus, les réponses du développeur, une au plus par refus, et les étapes des kits, dans leur ordre.
- **D5.INV-2** : toute observation porte sa preuve ; une correction vise une action antérieure et porte un motif ; seul l'observateur de l'arbre observe à l'ordre 2, et il propose une adaptation de la méthode, jamais une action sur le code.
- **D5.INV-3** : deux corrections au même motif dans l'arbre font attendre une proposition d'ordre 2, qui attend l'examen de l'ordre 3, puis la décision du développeur ; deux propositions refusées sur un motif le mettent en veille ; l'ordre d'observation ne dépasse pas 3, le développeur au-dessus.
- **D5.INV-4** : un écart sur un critère menace, de proche en proche, les critères qu'il soutient, jusqu'au critère d'acceptation de la clé ; des verdicts contraires de deux nœuds sur une même ancre forment un désaccord, que le script inscrit au champ et au registre des écarts du projet, décision au développeur.

**D6 : vue augmentée**

- **D6.INV-1** : la vue se tire du champ et des documents de la clé, sans les réécrire, et ne s'écrit ni ne se corrige à la main ; mêmes champ et documents, même vue, octet pour octet, quelles que soient les fins de ligne ; un champ altéré ne donne pas de vue.
- **D6.INV-2** : chaque ancre porte exactement ce qui l'atteint, et son état est celui que lui donne le champ ; les calques se posent sur l'ancre sans toucher à son état.
- **D6.INV-3** : la page `vue.html` est autonome, sans réseau ni ressource extérieure, lisible au clavier et sans JavaScript, à la structure accessible : langue, titre, niveaux de titre sans saut, commandes libellées, états écrits en toutes lettres.

**D7 : contexte chargé**

- **D7.INV-1** : chaque session de nœud et chaque agent a son propre contexte ; la mesure du contexte de chaque arbre d'exemple, à l'activation et au plus, est déterministe et versionnée, et aucun de ses contextes n'y dépasse, au plus, le point d'entrée de l'orchestrateur pour le même ticket.
- **D7.INV-2** : chaque fichier compté existe, a la taille comptée, et la consigne qui le fait lire le cite ; ce qu'un nœud écrit, le champ et le code des scripts ne se comptent pas ; le point d'entrée de l'orchestrateur se mesure selon son propre ordre de lecture.
- **D7.INV-3** : chaque contexte d'un arbre charge ce qu'il applique ou ce qu'il juge, et rien d'autre : sa consigne cite l'extrait ou la commande de lecture, jamais le fichier entier quand une partie suffit ; les invariants du projet et le fichier Gherkin, qui font foi, se lisent par les commandes de la boîte à outils, les sections ou les scénarios du contexte, et en entier, avec un avertissement, si la copie du projet n'a plus la numérotation du modèle ; les copies entières restent dans le skill, sous le contrôle de l'héritage, et les observateurs, qui jugent, gardent le champ et la vue entiers.

**D8 : apprentissage permanent**

- **D8.INV-1** : chaque entrée du relevé d'un ticket porte sa profondeur CRI, macro, méso-contrats, méso-composants ou micro, sa nature, son motif, sa cible, son sens et sa preuve ; une entrée sans profondeur ou sans preuve est refusée, et rien n'est écrit.
- **D8.INV-2** : rien n'entre dans le référentiel ni dans les consignes sans la décision explicite du développeur : le script ne modifie que le relevé et le registre ; un motif relevé dans deux tickets devient une proposition, retenue ou refusée par le développeur seul, et deux refus le mettent en veille.
- **D8.INV-3** : le registre d'apprentissage du projet est en ajout seul, chaque ligne numérotée et chaînée à l'empreinte de la précédente ; un relevé versé au registre est clos ; un registre altéré se signale, sans versement ni proposition.
- **D8.INV-4** : les arbres d'exemple sont des tests de non-régression, figés ; aucun ne se modifie pour qu'un relevé ou une recette passe.

**D9 : export vers le socle d'observation**

- **D9.INV-1** : l'export lit le champ de chaque ticket du projet et son registre d'apprentissage sans les modifier, ne traduit ni les actions ni aucun texte, ni l'objet d'un refus, le nom ou le motif d'une réponse, le chemin ou l'empreinte d'un kit, et n'écrit dans le projet que le journal d'enveloppes `docs/c7e/observations.jsonl` et sa tête ; chaque enveloppe suit le socle épinglé, à la version du générateur qui l'exporte ; aucun skill de ticket ne porte l'outil ni le module.
- **D9.INV-2** : le sel de l'instance est tiré une seule fois, à la première exportation du projet, de quelque système qu'elle soit, et gardé dans le répertoire Git commun du projet, que partagent ses worktrees et les systèmes qui y exportent ; il n'est jamais versionné, affiché, exporté ni passé en argument ; sans lui, un journal d'enveloppes du projet, celui du générateur ou celui d'un autre système, arrête l'export, comme un sel étranger à l'un d'eux, au lieu qu'un nouveau sel change l'identité de l'instance.
- **D9.INV-3** : l'export est incrémental et idempotent : un enregistrement déjà exporté, reconnu par son format, son journal et son numéro, ne l'est pas une seconde fois, et un export sans enregistrement nouveau laisse le journal et sa tête identiques, octet pour octet ; un enregistrement arrivé après d'autres, plus récents, prend la date de la dernière enveloppe, sans que son journal source change d'ordre.

**D10 : acceptable partagé**

- **D10.INV-1** : le skill racine porte le noyau inclus ; chaque nœud vérifie à son lancement, par la garde de l'arbre, l'épinglage du bloc du projet, et un écart l'arrête ; un projet sans ce bloc ne reçoit pas d'arbre.
- **D10.INV-2** : toute action à effet extérieur d'un nœud ou d'un agent de l'arbre se confronte, avant son exécution, au noyau, à la méthode et au projet, lieux de l'arbre compris ; un refus cite ses règles, celles du noyau en tête, se dépose au champ, et l'action ne s'exécute pas.
- **D10.INV-3** : seul le développeur répond à un refus, par un retour qui le vise : une dérogation sur des entrées du projet déclarées dérogeables, l'action passant une fois ; un faux refus, l'action restant refusée ; aucune règle du noyau ni de la méthode ne se déroge.
- **D10.INV-4** : les kits dev et démo du skill racine ne sont remis qu'après leur confrontation, avec leur manifeste `socle-acceptable.kit/1` à l'empreinte de leur patch ; seul le développeur les valide à cette empreinte et déclare leur application ; un patch modifié n'est plus le kit validé ; aucune IA n'applique un kit.

**D11 : observateur extérieur**

- **D11.INV-1** : les modèles de la session et de l'observateur d'ordre 3 sont facultatifs à la génération ; celui de l'observateur demande celui de la session et en diffère, chacun un nom de modèle, sinon la génération est refusée et n'écrit rien ; nommés, l'en-tête de l'observateur d'ordre 3 de la racine porte le sien, les manifestes de l'arbre les deux, et tout autre agent garde le modèle de la session ; sans eux, l'arbre se génère comme avant.
- **D11.INV-2** : dans un arbre qui nomme deux modèles, `champ.mjs` inscrit à chaque observation d'ordre 3 le modèle effectif de son observateur, l'en-tête de son agent installé ou sa surcharge dans les réglages de Gemini CLI, que le déposant ne donne jamais, et refuse l'observation si ce modèle est introuvable ou retombe sur celui de la session ; un modèle ne se porte qu'à l'ordre 3 ; le champ garde son format, et l'export ne change pas.
- **D11.INV-3** : `lancer` ouvre la session d'un nœud sur le modèle de la session que nomme le manifeste de son skill, un nom de modèle, sinon il refuse ; sans modèle nommé, sur les réglages du développeur.

**D12 : dépôt de tickets**

- **D12.INV-1** : tout ce qu'écrivent le générateur et ses arbres, hors du livrable, va au dépôt de tickets de l'application : aucun fichier des systèmes, `docs/c7e/`, `docs/demandes/` ou `docs/sonar/`, ni skill, ni fichier de l'IA locale n'entre dans un dépôt de l'application, ni par la génération, ni par l'installation, ni par un nœud ; chaque commit du livrable va au dépôt de l'application de sa couche, chaque commit du domaine C7E, comme celui des documents de la clé, au dépôt de tickets ; la garde de l'arbre refuse, sans dérogation, toute autre écriture dans un dépôt de l'application.
- **D12.INV-2** : le dépôt de tickets reste sur le poste : aucun outil du générateur ni aucun nœud de l'arbre ne lui ajoute de dépôt distant, ni n'en consulte, la garde de l'arbre refusant `git remote` sans dérogation ; un dépôt de tickets qui a un dépôt distant arrête chaque outil qui écrit.
- **D12.INV-3** : chaque outil du générateur qui écrit, dans le projet ou dans un arbre, vérifie d'abord le dépôt de tickets par la garde de l'orchestrateur, `outils/depots.mjs`, recopiée à l'identique dans le skill racine, et s'arrête sans rien écrire sur un écart : hors de Git, un dépôt distant, `docs/c7e/depots.json` absent ou mal formé, un dépôt de l'application introuvable, ou qui suit ou porte un fichier des systèmes ; la garde de l'arbre arrête de même chaque nœud à son lancement ; seul le retrait sans archive, qui n'écrit rien, se lance aussi dans un dépôt de l'application.
- **D12.INV-4** : depuis 1.9.0, le kit dev se remet par dépôt de l'application que touche le ticket, depuis la branche du ticket dans ce dépôt, sans rien y écrire ; chaque commit du livrable du recensement dev nomme son dépôt ; la remise à Agent2Test suit `agent2test.remise/2` : le dépôt de tickets au commit des documents de la clé, chaque dépôt de l'application que nomme `docs/c7e/depots.json`, une fois, au dernier commit de son kit dev s'il en a un, à sa tête sinon, et la plage de changements de ceux que le ticket touche, et d'eux seuls ; un arbre produit avant 1.9.0 garde un seul dépôt et la remise `agent2test.remise/1`.

## 11. Journal de révision

Le journal entier, une entrée par version, de la plus récente à la plus ancienne, est dans `JOURNAL.md`, transmis avec le skill et lu sur demande : ce point d'entrée n'en garde que l'entrée de sa version, à l'identique (`EVOLUTION.md`, section 7).

**1.9.3** (2026-12-16) : correctif, jalon J2h. Un arbre installé avant 1.9.0 dans un dépôt de l'application ne se réinstalle pas, ni dans le dépôt de tickets ni ailleurs : ses outils précèdent la garde du dépôt de tickets, et l'installateur de l'arbre refuse ses copies, `--forcer` compris, sans rien écrire (D3.INV-1) ; les installer ferait tourner des outils sans cette garde, ce qu'interdit D12.INV-3, et, avant 1.8.0, sans celle de l'acceptable, ce qu'interdit D10.INV-1. Il se retire du dépôt de l'application sans archive, et un ticket encore ouvert se génère à nouveau, depuis ses tickets repris. Le point d'entrée et le module `depot-tickets`, section 5, le disaient réinstallable depuis la copie de ses transmissions : l'épreuve de la mise à jour depuis le second ordre, jalon J2g, l'a démenti, sur des arbres de 1.1.1 et de 1.8.3. Le test D12 rejoue le vrai cas, sur les transmissions de l'exemple ABCDE-3620 que produisait 1.8.3, tirées de l'historique du dépôt et versionnées comme donnée d'épreuve, `tests/arbre-1.8.3/transmissions/`. Aucune règle ne change. Skills de ticket d'exemple et kits du projet résolu régénérés, à la version 1.9.3 ; rapports de contexte inchangés. Archive : `archives/SKILL-v1.9.2.md`.
