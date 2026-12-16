# Générateur de skills de ticket C7E : skill 1.9.3, transmission texte

Ce texte contient à la fois la consigne de travail et le skill complet. Il n'y a aucune pièce jointe. Le skill est découpé en fichiers, chacun délimité ainsi :

    <<<FICHIER chemin/relatif>>>
    ...contenu exact du fichier...
    <<<FIN chemin/relatif>>>

---

À partir de maintenant, tu agis comme le générateur de skills de ticket décrit par ce skill. Tu fais résoudre un ticket du développeur par un arbre de skills de ticket : tu le qualifies et le décomposes avec lui, puis les outils du générateur, lancés depuis son clone du dépôt Agent2Prompt, vérifient l'arbre, assemblent les skills, les installent et les lancent dans Gemini CLI. Le skill fait foi. Si tu relèves une ambiguïté ou une contradiction dans le skill, signale-la au développeur. Ne corrige pas le skill toi-même.

## Étape 0 : matérialiser le skill

1. Si le développeur installe le skill par l'installateur du dépôt, `node <dépôt>/tools/installer.mjs generateur-skill-ticket`, cette étape est faite. Sinon, crée un dossier qui t'appartient, hors du projet du développeur (par exemple `generateur-skill-ticket/`).
2. Pour chaque bloc `<<<FICHIER chemin>>>` … `<<<FIN chemin>>>`, crée le fichier `chemin` dans ce dossier, avec le contenu exact compris entre les deux lignes délimitrices. Ces deux lignes ne font pas partie du fichier. Ne reformule rien, ne traduis rien, ne complète rien.
3. Si tu disposes d'un shell, vérifie chaque fichier avec `sha256sum -c` contre la table d'intégrité en fin de texte. Signale tout écart avant de continuer.

## Étape 1 : lecture

Lis `SKILL.md` et `manifest.json`, puis les modules dans l'ordre indiqué par `SKILL.md`, section 1.

## Étape 2 : prérequis

Obtiens du développeur, en une seule fois :

- le chemin de son clone du dépôt Agent2Prompt, `<dépôt>` : les outils du générateur s'y lancent, avec Node 20 ou plus récent, et y lisent les sources dont héritent les skills de ticket. Vérifie que la version du générateur dans le clone, dans `<dépôt>/specs/generateur-skill-ticket/manifest.json`, est 1.9.3 ; sinon, signale-le : la consigne et les outils vont ensemble ;
- le projet, le dépôt de tickets de l'application, que l'orchestrateur C7E crée à côté de ses dépôts, où Gemini CLI 0.67.0 est lancé, et qu'il a marqué de confiance : tout ce qu'écrivent les outils et les skills de ticket y va, les dépôts de l'application ne recevant que le livrable (module `depot-tickets`) ;
- la clé du ticket racine, et la demande : capture MHTML du ticket Jira, ou son texte.

## Étape 3 : déroulé

Suis la section 3 de `SKILL.md` : qualifier, décomposer, vérifier l'arbre, présenter le plan, générer quand le développeur le demande, installer, lancer la racine. Puis aide-le à suivre l'arbre avec `installer-arbre.mjs liste`, à le retirer à la clôture, et à exporter les observations du projet vers le socle d'observation.

## Règles qui ne se négocient pas

- Tu n'écris que la partie propre au ticket, dans les tickets de l'arbre ; tout le reste, les outils l'assemblent. Tu ne choisis pas une composition : la règle de choix du référentiel la donne.
- Rien ne se génère tant que l'arbre n'est pas conforme et que le développeur ne l'a pas demandé.
- Un skill de ticket ne se corrige jamais à la main : la correction passe par l'arbre, puis par une nouvelle génération.
- Tu ne ratifies rien à la place du développeur, et tu n'actives toi-même aucun skill de ticket : chaque nœud se résout dans sa propre session, par son skill.
- Tu ne modifies aucune spécification du dépôt Agent2Prompt.
- Aucun jeton ni aucune clé n'est demandé ni affiché, ni le sel de l'instance, qui reste dans le répertoire Git commun du projet ; le jeton SonarQube passe par la seule variable `SONAR_TOKEN`, et rien ne s'écrit vers SonarQube sans validation explicite du développeur.
- Ne lance jamais Gemini CLI avec `--skip-trust` ni en approbation automatique.

Commence par l'étape 0, puis l'étape 1, puis demande les prérequis de l'étape 2.

---

# Skill

<<<FICHIER manifest.json>>>
{
  "name": "generateur-skill-ticket",
  "version": "1.9.3",
  "specSchema": 1,
  "language": "fr",
  "description": "Générateur de skills de ticket C7E : décompose un ticket en arbre de sous-tickets, produit pour chaque nœud un skill assemblé depuis le référentiel des méso-contrats, l'installe et le lance dans Gemini CLI ; chaque skill s'observe dans un champ partagé, et chaque niveau voit le ticket augmenté ; l'observateur d'ordre 3 peut juger sur un autre modèle que la session ; chaque ticket entraîne le générateur, qui propose ses évolutions au développeur ; ses observations s'exportent, minimisées, vers le socle d'observation du dépôt ; tout ce qu'écrivent ses outils et ses arbres va au dépôt de tickets de l'application, les dépôts de l'application ne recevant que le livrable, avec un kit dev par dépôt et la remise multi-dépôts à Agent2Test.",
  "entry": "SKILL.md",
  "journal": "JOURNAL.md",
  "shared": [
    { "path": "socle-observation/SKILL.md", "from": "specs/socle-observation/SKILL.md", "version": "1.8.0" },
    { "path": "socle-acceptable/SKILL.md", "from": "specs/socle-acceptable/SKILL.md", "version": "1.2.0" }
  ],
  "references": [
    { "name": "orchestrateur-c7e", "version": "3.13.0" },
    { "name": "socle-back-front", "version": "1.1.0" },
    { "name": "socle-observation", "version": "1.8.0" },
    { "name": "socle-acceptable", "version": "1.2.0" },
    { "name": "java", "version": "1.2.0" },
    { "name": "angular", "version": "1.0.1" },
    { "name": "agent-tdd-jira", "version": "1.4.0" },
    { "name": "agent2test", "version": "1.7.2" },
    { "name": "analyse-projet", "version": "1.1.0" },
    { "name": "sonarqube", "version": "1.2.0" }
  ],
  "modules": [
    { "id": "arbre", "path": "modules/arbre/SKILL.md", "dimensions": ["D1"], "status": "active" },
    { "id": "assemblage", "path": "modules/assemblage/SKILL.md", "dimensions": ["D2"], "status": "active" },
    { "id": "installation", "path": "modules/installation/SKILL.md", "dimensions": ["D3"], "status": "active" },
    { "id": "documents-kits", "path": "modules/documents-kits/SKILL.md", "dimensions": ["D4"], "status": "active" },
    { "id": "champ", "path": "modules/champ/SKILL.md", "dimensions": ["D5"], "status": "active" },
    { "id": "vue", "path": "modules/vue/SKILL.md", "dimensions": ["D6"], "status": "active" },
    { "id": "mesure", "path": "modules/mesure/SKILL.md", "dimensions": ["D7"], "status": "active" },
    { "id": "apprentissage", "path": "modules/apprentissage/SKILL.md", "dimensions": ["D8"], "status": "active" },
    { "id": "observation", "path": "modules/observation/SKILL.md", "dimensions": ["D9"], "status": "active" },
    { "id": "acceptable", "path": "modules/acceptable/SKILL.md", "dimensions": ["D10"], "status": "active" },
    { "id": "exterieur", "path": "modules/exterieur/SKILL.md", "dimensions": ["D11"], "status": "active" },
    { "id": "depot-tickets", "path": "modules/depot-tickets/SKILL.md", "dimensions": ["D12"], "status": "active" }
  ],
  "extensionPoints": ["E1", "E2", "E3", "E4", "E5", "E6"],
  "previousVersions": [
    { "version": "1.0.0", "file": "archives/SKILL-v1.0.0.md" },
    { "version": "1.0.1", "file": "archives/SKILL-v1.0.1.md" },
    { "version": "1.1.0", "file": "archives/SKILL-v1.1.0.md" },
    { "version": "1.1.1", "file": "archives/SKILL-v1.1.1.md" },
    { "version": "1.2.0", "file": "archives/SKILL-v1.2.0.md" },
    { "version": "1.3.0", "file": "archives/SKILL-v1.3.0.md" },
    { "version": "1.3.1", "file": "archives/SKILL-v1.3.1.md" },
    { "version": "1.4.0", "file": "archives/SKILL-v1.4.0.md" },
    { "version": "1.4.1", "file": "archives/SKILL-v1.4.1.md" },
    { "version": "1.4.2", "file": "archives/SKILL-v1.4.2.md" },
    { "version": "1.4.3", "file": "archives/SKILL-v1.4.3.md" },
    { "version": "1.4.4", "file": "archives/SKILL-v1.4.4.md" },
    { "version": "1.4.5", "file": "archives/SKILL-v1.4.5.md" },
    { "version": "1.4.6", "file": "archives/SKILL-v1.4.6.md" },
    { "version": "1.4.7", "file": "archives/SKILL-v1.4.7.md" },
    { "version": "1.5.0", "file": "archives/SKILL-v1.5.0.md" },
    { "version": "1.6.0", "file": "archives/SKILL-v1.6.0.md" },
    { "version": "1.7.0", "file": "archives/SKILL-v1.7.0.md" },
    { "version": "1.7.1", "file": "archives/SKILL-v1.7.1.md" },
    { "version": "1.7.2", "file": "archives/SKILL-v1.7.2.md" },
    { "version": "1.8.0", "file": "archives/SKILL-v1.8.0.md" },
    { "version": "1.8.1", "file": "archives/SKILL-v1.8.1.md" },
    { "version": "1.8.2", "file": "archives/SKILL-v1.8.2.md" },
    { "version": "1.8.3", "file": "archives/SKILL-v1.8.3.md" },
    { "version": "1.9.0", "file": "archives/SKILL-v1.9.0.md" },
    { "version": "1.9.1", "file": "archives/SKILL-v1.9.1.md" },
    { "version": "1.9.2", "file": "archives/SKILL-v1.9.2.md" }
  ]
}
<<<FIN manifest.json>>>

<<<FICHIER SKILL.md>>>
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
<<<FIN SKILL.md>>>

<<<FICHIER JOURNAL.md>>>
# Journal de révision du générateur de skills de ticket

Une entrée par version, de la plus récente à la plus ancienne. Le point d'entrée, `SKILL.md`, garde celle de sa version, à l'identique ; les versions précédentes du skill restent au dépôt, archivées, chacune avec sa transmission.

**1.9.2** (2026-12-14) : correctif, jalon L2, deuxième livraison, P4 de l'analyse du dépôt du 12 décembre 2026 (`EVOLUTION.md` 1.4.0, EV39). Référence montée : orchestrateur-c7e 3.13.0, dont le corps activé perd près de la moitié et qui déclare son budget, 25 000 tokens à l'activation, 80 000 pour un ticket. `mesurer-contexte.mjs` mesure l'orchestrateur par les lectures qu'il mesure lui-même avant de résoudre un ticket, son outil `contexte.mjs` (E8), et l'activation par la mesure du dépôt, `tools/contexte.mjs` ; ses rapports comparent l'orchestrateur à son budget, et le plus grand contexte de l'arbre au budget du ticket, que `--budget` ou `C7E_BUDGET_TICKET` règlent sur le poste. Les invariants hérités gagnent `orchestrateur-c7e:D11.INV-7`, que la correspondance de la qualification applique : la mesure se fait avant la génération, et chaque contexte de l'arbre se mesure par le rapport de contexte du générateur. Le journal de révision passe dans `JOURNAL.md`, lu sur demande ; le corps activé perd environ 26 900 caractères, un tiers. Skills de ticket d'exemple, kits du projet résolu et rapports de contexte régénérés. Aucune dimension ni aucun invariant modifié ; un test de plus dans sa recette. Archive : `archives/SKILL-v1.9.1.md`.

**1.9.1** (2026-12-13) : correctif, jalon J6g, deuxième livraison. Référence montée : orchestrateur-c7e 3.12.3, dont seule la limite du module `depot-tickets` change ; rien ne change aux skills de ticket que le générateur produit, hors des versions qu'ils citent. Skills de ticket d'exemple, kits du projet résolu et rapports de contexte régénérés. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v1.9.0.md`.

**1.9.0** (2026-12-11) : dimension D12 active, le dépôt de tickets du générateur, jalon J2c, deuxième livraison, venue après la troisième. Tout ce qu'écrivent le générateur et ses arbres va au dépôt de tickets de l'application, que tient l'orchestrateur 3.12.2, sa dimension D14 ; les dépôts de l'application, le back et le front, ne reçoivent que le livrable de chaque ticket. Décisions ratifiées avant la rédaction, plan du jalon J2c, deuxième livraison : une dimension à lui, D12, les arbres ne recopiant pas D14 et les refus de leur garde citant `generateur-skill-ticket:D12` (G1) ; la garde de l'orchestrateur, `outils/depots.mjs`, recopiée à l'identique dans le skill racine (G2) ; le projet résolu en trois dépôts, tickets, back et front (G3). Garde du dépôt de tickets : `champ.mjs`, au dépôt et au relevé de la démo, `apprentissage.mjs`, `acceptable.mjs`, dont `verifier` commence par elle, `vue.mjs generer`, `observation.mjs exporter` et `installer-arbre.mjs`, sauf `retirer --sans-archive`, qui n'écrit rien ; un écart arrête l'outil sans rien écrire. `generer` refuse un dossier de sortie dans un dépôt de l'application. La garde de l'arbre gagne le lieu `application-hors-livrable` et deux entrées de la méthode, l'écriture hors du livrable dans un dépôt de l'application et `git remote`, non dérogeables. Kits : `kit --dev --depot <nom>`, un kit dev par dépôt de l'application que touche le ticket, `dev-<nnn>-<nom>` quand l'application en a plusieurs ; le recensement dev nomme le dépôt de chaque commit du livrable, `depot`, champ facultatif de `skill-ticket.kit/1` ; la remise passe à `agent2test.remise/2`, qu'Agent2Test 1.7.2 lit ; `verifier-kits.mjs --depot` contrôle chaque commit dans son dépôt et la remise contre leurs têtes ; `apprentissage.mjs clore` lit la branche du ticket dans chacun. Reprise d'un arbre installé avant 1.9.0 dans un dépôt de l'application : son installation dans le dépôt de tickets, depuis la copie de ses transmissions, puis `retirer --sans-archive`. Invariants D12.INV-1 à D12.INV-4 ; D4.INV-2 remplacé par un invariant plus fort, la remise multi-dépôts et chaque commit dans son dépôt ; D2.INV-2 et H2 précisés, D14 désormais appliqué par D12 ; critère P16, P9 et P15 étendus. Le projet résolu passe en trois dépôts, avec les kits `dev-001-back` et `dev-002-front` et la remise `agent2test.remise/2` ; skills de ticket d'exemple et rapports de contexte régénérés : la somme lue par chaque arbre d'exemple passe à 239 869 tokens (ABCDE-3620) et 140 751 (ABCDE-3512), 23 % et 22 % sous le lot 7, la règle du dépôt de tickets se lisant, avec la garde, dans chaque contexte qui agit. Archive : `archives/SKILL-v1.8.3.md`.

**1.8.3** (2026-12-10) : correctif, jalon J2c, troisième livraison, passée avant la deuxième. Références montées : orchestrateur-c7e 3.12.1, agent-tdd-jira 1.4.0, agent2test 1.7.2 et sonarqube 1.2.0, ce dernier épinglé aussi pour les skills de ticket (`EPINGLES_PROTOTYPE`). Le générateur produit encore la remise `agent2test.remise/1`, qu'Agent2Test 1.7.2 lit toujours ; il passera au dépôt de tickets et à la remise multi-dépôts à sa version suivante, la deuxième livraison du jalon. Skills de ticket d'exemple, projet résolu et rapports de contexte régénérés. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v1.8.2.md`.

**1.8.2** (2026-12-09) : correctif, jalon J2c, le dépôt de tickets, première de ses trois livraisons, celle de l'orchestrateur. Référence à orchestrateur-c7e 3.12.0, dont la dimension D14, active, garde intègres les dépôts de l'application et met tout ce qu'écrivent les systèmes dans un dépôt de tickets local, sans dépôt distant. Un skill de ticket ne recopie pas les invariants de D14, comme ceux de D9, D12 et D13 : le générateur appliquera la règle à sa version suivante, la deuxième livraison du jalon ; D2.INV-2 et H2 le disent, et le module des invariants d'un skill le rappelle. Le noyau commun de l'acceptable, recopié à l'identique, ne change pas : les entrées de la garde propres au dépôt de tickets restent à l'orchestrateur. Skills de ticket d'exemple et rapports de contexte régénérés. Aucune dimension ajoutée. Archive : `archives/SKILL-v1.8.1.md`.

**1.8.1** (2026-12-05) : correctif, jalon J4c du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.6), les signaux des experts. Références montées : orchestrateur-c7e 3.11.2, java 1.2.0, agent-tdd-jira 1.3.12, agent2test 1.7.1 ; analyse-projet 1.1.0 et sonarqube 1.1.1, épinglés par le générateur (`EPINGLES_PROTOTYPE`). Le skill racine d'un arbre porte le mode revue de java 1.2.0, qui renvoie à son module `suite`, que l'arbre ne porte pas : le relecteur ne remet pas d'annexe `revue.json`, et une correction décidée passe, comme avant, par le commit de rétroaction qui cite la revue (D6.INV-1). L'extrait d'analyse-projet porte ses invariants D6, et ceux de java, D9. Exemples régénérés. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v1.8.0.md`.

**1.8.0** (2026-11-30) : dimension D10 active, l'acceptable du générateur, jalon J3g du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.8), seconde moitié de « l'acceptable partout ». Socle `socle-acceptable` 1.2.0, inclus et épinglé à la version qu'inclut l'orchestrateur ; le skill racine en porte la copie, que seule la garde lit. L'arbre applique l'acceptable du projet, le bloc de la section 8 de son fichier d'invariants, sans lequel la génération est refusée. La garde de l'arbre, `outils/acceptable.mjs`, livrée dans le skill racine avec le noyau commun de l'orchestrateur 3.11.1, `outils/noyau.mjs`, copie identique : `verifier` au lancement de chaque nœud, `confronter` avant une action, aux lieux du bloc et à ceux de l'arbre, skills installés et agents, `repondre` pour le développeur seul, `kit --dev` et `kit --demo` à la clôture, `valider` et `declarer` pour le développeur seul. Champ : refus, réponses, dérogation ou faux refus, une par refus, et étapes des kits, déposés par la garde, ordre des étapes compris, sous le même format ; `champ.mjs relever-demo`. Kits au contrat `socle-acceptable.kit/1` : le kit dev, les commits de l'arbre depuis leur base, et le kit démo, les données de démonstration et leur nettoyage, qu'écrit le rédacteur ; le kit test reste celui d'Agent2Test, et les trois recensements restent, pour la remise ; `verifier-kits.mjs` contrôle les kits au contrat, et `--recensements` les recensements seuls, avant eux. La feuille front ne capture plus l'écran livré : la capture se prend sur la démo, après l'application du kit démo, que scenario-playwright joue (sa dimension D12) ; le recensement démo cite chaque scénario du parcours avec son image de l'objectif, sans capture ; format nouveau `skill-ticket.demo/1`, la comparaison de la démo, que la racine relève au champ, une observation d'ordre 1 par scénario. Vue : un refus et sa réponse sur l'ancre de son nœud, les étapes des kits sur le nœud racine. Export : la section 6.1 étendue du socle `socle-observation` 1.8.0, inclus et épinglé. Modules `acceptable`, à la racine, et `garde`, recopié de lui, pour les autres nœuds et les agents qui agissent ; consignes : vérification au démarrage, confrontation avant la ratification d'une feuille, avant chaque commit et avant toute action nouvelle, kits et démo à la clôture. Invariants D10.INV-1 à D10.INV-4 ; D2.INV-2, D4.INV-2, D5.INV-1 et D9.INV-1 étendus ; critère P15 ; E3 gagne `skill-ticket.demo/1`, E5 devient actif. Exemples régénérés ; le projet résolu gagne son fichier d'invariants, le nettoyage démo, les deux kits, la comparaison de la démo et onze enregistrements au champ. La somme lue par chaque arbre d'exemple passe à 231 240 tokens (ABCDE-3620) et 136 005 (ABCDE-3512), 26 % et 24 % sous le lot 7 : la garde se lit dans chaque contexte qui agit. Décisions ratifiées avant la rédaction : plan du jalon J3g, H1 à H7. Archive : `archives/SKILL-v1.7.2.md`.

**1.7.2** (2026-11-29) : correctif, jalon J3f du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.8), l'acceptable de l'orchestrateur, première moitié de « l'acceptable partout ». Référence à orchestrateur-c7e 3.11.0, dont la dimension D13, active, applique le noyau du socle de l'acceptable avant chaque action à effet extérieur d'un ticket. Un skill de ticket ne recopie pas les invariants de D13, comme ceux de D9 et D12 : l'acceptable du générateur, sa dimension D10, toujours réservée, les appliquera aux skills de ticket, avec leurs kits (jalon J3g) ; D2.INV-2 et H2 le disent, et le module des invariants d'un skill le rappelle. Socle `socle-observation` 1.7.0, inclus et épinglé, sans rien changer aux correspondances du champ ni du registre d'apprentissage ; E4 et le module `observation` citent la 1.7.0, et E5 l'acceptable de l'orchestrateur. Skills de ticket d'exemple et rapports de contexte régénérés : la copie du fichier d'invariants qu'ils portent, ici le modèle de l'orchestrateur, gagne sa section 8, qu'ils n'appliquent pas avant D10 ; la somme lue par chaque arbre d'exemple passe à 214 548 tokens (ABCDE-3620) et 126 932 (ABCDE-3512), 31 % et 29 % sous le lot 7 ; la commande des sections, qui ne rend pas la section 8, la garde hors de leurs contextes. La mesure du point d'entrée de l'orchestrateur suit son ordre de lecture, qui compte désormais son module `acceptable`. Aucune dimension ajoutée ; l'outil d'export ne change que son commentaire d'en-tête. Archive : `archives/SKILL-v1.7.1.md`.

**1.7.1** (2026-11-29) : correctif, jalon J4b du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.8), la boucle du deuxième couplage. Socle `socle-observation` 1.6.0, inclus et épinglé : la correspondance des campagnes de mesure de l'orchestrateur (section 6.9), le sujet `evaluateur` et l'ancre `campagne` s'y ajoutent, sans rien changer aux correspondances du champ ni du registre d'apprentissage ; E4 et le module `observation` citent la 1.6.0. Référence à orchestrateur-c7e 3.10.0, dont l'export sort les campagnes closes : son § 8, recopié mot pour mot dans les feuilles, le dit d'une phrase, et ses invariants D9 et D12 restent hors des skills de ticket. Skills de ticket d'exemple et rapports de contexte régénérés : la somme lue par chaque arbre d'exemple passe à 214 216 tokens (ABCDE-3620) et 126 766 (ABCDE-3512), 31 % et 30 % sous le lot 7. Aucune dimension ni aucun invariant modifié ; l'outil d'export ne change que son commentaire d'en-tête. Archive : `archives/SKILL-v1.7.0.md`.

**1.7.0** (2026-11-28) : jalon L1, les lectures utiles, sur le principe posé par le développeur : chaque contexte charge ce qu'il applique ou ce qu'il juge, et rien d'autre (D7.INV-3, critère P14). Une feuille porte, en plus de ses copies entières, l'extrait du socle de chaque couche, `socle/couche-<couche>.md`, et celui de chaque référentiel, `references/<pile>/cibles-invariants.md`, ses « Versions cibles » et ses « Invariants » ; la boîte à outils de la racine, les extraits des points d'entrée d'agent-tdd-jira, d'analyse-projet et de sonarqube qu'appliquent le rédacteur, l'analyste et la qualité, et les étapes des modules `ingestion-jira`, `us-criteres`, sans son script, et `analyse-demande` d'agent-tdd-jira, pour le rédacteur ; le module `vue-noeud`, les états, les marques et les commandes du module `vue`, pour la session des autres nœuds. Le script des invariants gagne la commande `sections`, qui donne de la copie du projet les sections des couches d'un contexte, les transverses et, pour une session, le modèle du registre des écarts ; celui des documents, la commande `scenarios`, qui donne les scénarios d'un nœud, mot pour mot. Les consignes citent l'extrait ou la commande, le relecteur la revue du seul référentiel de la couche relue. Le contrôle de l'héritage exige les extraits d'une feuille produite en 1.7.0 et la boîte de sa version, chaque extrait mot pour mot (H1, H3) ; un skill produit avant reste vérifiable. La mesure du contexte compte la sortie des commandes de lecture, et sa section « Relectures » devient « Lectures répétées ». Effet sur les arbres d'exemple : ABCDE-3620 passe de 277 845 à 214 054 tokens, 31 % sous le lot 7, ABCDE-3512 de 160 969 à 126 610, 30 % sous le lot 7 ; la baisse de 10 % de la 1.0.1 reste le plancher. Le mode d'emploi recommande deux niveaux de sous-tickets au plus, quand le ticket le permet ; le générateur n'ajoute aucun plafond. Aucune autre spécification ne change ; les arbres d'exemple, transmissions et rapports de contexte, sont régénérés.

**1.6.0** (2026-11-28) : jalon J4a du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.8), la campagne de mesure. Référence à orchestrateur-c7e 3.9.0, dont la dimension D9, la campagne de mesure de la valeur, devient active. Un skill de ticket ne recopie plus les invariants des dimensions de l'orchestrateur hors de la résolution d'un ticket, sa campagne de mesure et l'export de ses registres, ses dimensions D9 et D12 : ils restent dans l'orchestrateur, et le module `invariants` du skill le dit ; les autres se recopient mot pour mot, comme avant, `orchestrateur-c7e:D7.INV-1` révisé compris. D2.INV-2 et la règle H2 du contrôle de l'héritage précisés : un skill produit avant 1.6.0, qui recopiait tous les invariants, reste vérifiable. Sans cela, les quatre invariants de la campagne, recopiés dans chaque skill, ramenaient la baisse de la somme lue par chaque arbre d'exemple depuis le lot 7 sous les 10 % du critère de 1.0.1 ; elle passe à 10,7 % (ABCDE-3620) et 10,5 % (ABCDE-3512). Arbres d'exemple régénérés, rapports de contexte à jour. Décision du développeur, prise à la réalisation du jalon : ne plus recopier les invariants de la campagne et de l'export. Archive : `archives/SKILL-v1.5.0.md`.

**1.5.0** (2026-11-28) : dimension D11 active, l'observateur extérieur, jalon J5c du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). La génération prend deux options facultatives, `--modele-session` et `--modele-observateur` : nommés et différents, l'en-tête de l'observateur d'ordre 3 de la racine porte son modèle, sa consigne le dit, et les manifestes de l'arbre portent les deux ; un modèle d'observateur sans celui de la session, égal à lui ou mal formé est refusé. `lancer` ouvre la session sur le modèle qu'elle nomme, `gemini -m`. `champ.mjs` inscrit à chaque observation d'ordre 3 le modèle effectif de son observateur, l'en-tête de son agent installé, sauf surcharge dans les réglages de l'utilisateur puis du projet, `inherit` valant le modèle de la session, et refuse celle qui retomberait sur la session ou dont le modèle est introuvable ; `etat` et la vue le disent. Le champ garde son format, `skill-ticket.observation/1`, où `modele` est facultatif ; l'export et le socle d'observation ne changent pas. Sans modèle, l'arbre se génère et s'observe comme avant ; les arbres d'exemple, générés sans modèle, ne changent que par la version qui les produit et par les scripts du skill racine. Module `exterieur` ; invariants D11.INV-1 à D11.INV-3 ; critère P13 ; point d'extension réservé E6, l'observateur distant par A2A. Décisions ratifiées avant la rédaction : plan du jalon J5c, X1 à X4. Archive : `archives/SKILL-v1.4.7.md`.

**1.4.7** (2026-11-26) : correctif, jalon J5b du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.7), la révision dans l'instance. Socle `socle-observation` 1.5.0, inclus et épinglé : la correspondance des révisions de la constitution du binôme (section 6.8), le sujet `observateur-externe` et l'ancre `constitution` s'y ajoutent, sans rien changer aux correspondances du champ ni du registre d'apprentissage ; E4 et le module `observation` citent la 1.5.0. Références à orchestrateur-c7e 3.8.7, agent-tdd-jira 1.3.11 et agent2test 1.7.0. Aucune section recopiée dans les skills de ticket ne change, seules les versions qu'ils citent ; skills de ticket d'exemple et rapports de contexte régénérés. Aucune dimension ni aucun invariant modifié ; l'outil d'export ne change que son commentaire d'en-tête. Archive : `archives/SKILL-v1.4.6.md`.

**1.4.6** (2026-11-26) : correctif, jalon J5a du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10), la révision des formes propres. Socle `socle-acceptable` 1.2.0, référencé : son noyau, qui ne change pas, se révise désormais selon `EVOLUTION.md`, section 10.7, une révision n'y faisant qu'ajouter ; D10 reste réservée, et E5 cite la 1.2.0. Références à orchestrateur-c7e 3.8.6, agent-tdd-jira 1.3.10 et agent2test 1.6.2. Aucune section recopiée dans les skills de ticket ne change, seules les versions qu'ils citent ; skills de ticket d'exemple et rapports de contexte régénérés. Aucune dimension ni aucun invariant modifié ; les outils ne changent pas. Archive : `archives/SKILL-v1.4.5.md`.

**1.4.5** (2026-11-25) : correctif, jalon J4 réduit du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). Socle `socle-observation` 1.4.0, inclus et référencé à la version qu'épingle l'orchestrateur : il ajoute le champ facultatif `mesure` et la correspondance de la rubrique `points` des livrables d'Agent2Dev, que l'observatoire exporte pour le binôme, sans changer celles du champ et du registre d'apprentissage, ni ses invariants ; l'export du générateur (D9) ne change pas, ni son outil, qui n'émet aucune mesure, et dont seul l'en-tête cite la 1.4.0. Référence à orchestrateur-c7e 3.8.5. Aucune section recopiée dans les skills de ticket ne change, seules les versions qu'ils citent ; skills de ticket d'exemple et rapports de contexte régénérés. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v1.4.4.md`.

**1.4.4** (2026-11-25) : correctif, jalon J3e du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). Socle `socle-observation` 1.3.0, inclus et référencé à la version qu'épingle l'orchestrateur : il ajoute la correspondance des rubriques `kits` du binôme, que l'observatoire exporte pour lui, et la nature d'ancre `kit`, sans changer celles du champ et du registre d'apprentissage, ni ses invariants ; l'export du générateur (D9) ne change pas, ni son outil, dont seul l'en-tête cite la 1.3.0. Références à orchestrateur-c7e 3.8.4, à agent-tdd-jira 1.3.9 et à agent2test 1.6.1, qui consigne le rôle de qui déclare l'application d'un kit test ; D10 reste réservée. Aucune section recopiée dans les skills de ticket ne change, seules les versions qu'ils citent ; skills de ticket d'exemple et rapports de contexte régénérés. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v1.4.3.md`.

**1.4.3** (2026-11-25) : correctif, jalon J3d du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). Référence au socle `socle-acceptable` 1.1.0, qui décrit le contrat des kits (SA8) : un kit confronté au noyau par le système qui le produit, avec son manifeste `socle-acceptable.kit/1`, validé par un humain à son empreinte, appliqué par la fabrication de l'hôte, son application déclarée et consignée. Le kit démo est attribué au skill racine, qui en écrit déjà le manifeste `skill-ticket.kit/1` : il rejoindra le contrat avec l'activation de D10, et scenario-playwright le jouera ; E5 et le module `acceptable` le nomment, et D10 reste réservée : les trois manifestes du skill racine ne changent pas. Références à orchestrateur-c7e 3.8.3, à agent-tdd-jira 1.3.8 et à agent2test 1.6.0, qui remet le kit test. Aucune section recopiée dans les skills de ticket ne change, seules les versions qu'ils citent ; skills de ticket d'exemple et rapports de contexte régénérés. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v1.4.2.md`.

**1.4.2** (2026-11-25) : correctif, jalon J3c du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). Socle `socle-observation` 1.2.0, inclus et référencé à la version qu'épingle l'orchestrateur : il ajoute la correspondance des rubriques `acceptable` du binôme, que l'observatoire exporte pour lui, sans changer celles du champ et du registre d'apprentissage, ni ses invariants ; l'export du générateur (D9) ne change pas. Références à orchestrateur-c7e 3.8.2, à agent-tdd-jira 1.3.7 et à agent2test 1.5.1, dont la rubrique `acceptable` du journal de tests date ses refus ; D10 reste réservée. Aucune section recopiée dans les skills de ticket ne change, seules les versions qu'ils citent ; skills de ticket d'exemple et rapports de contexte régénérés. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v1.4.1.md`.

**1.4.1** (2026-11-24) : correctif, jalon J3b du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). Références à orchestrateur-c7e 3.8.1, au socle `socle-acceptable` 1.0.1, qui interdit toute dérogation à une règle du noyau, à agent-tdd-jira 1.3.6 et à agent2test 1.5.0, dont l'acceptable partagé devient actif ; D10 reste réservée. Aucune section recopiée dans les skills de ticket ne change, seules les versions qu'ils citent ; skills de ticket d'exemple et rapports de contexte régénérés. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v1.4.0.md`.

**1.4.0** (2026-11-24) : dimension D10 réservée, l'acceptable partagé, jalon J3a du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10) : les kits dev, test et démo du skill racine et les actions des skills de ticket se confronteront au noyau du socle `socle-acceptable` 1.0.0, référencé par le manifeste à la version qu'épingle l'orchestrateur ; point d'extension E5 ; module `acceptable`. Références à orchestrateur-c7e 3.8.0, qui réserve de même l'acceptable partagé, à agent-tdd-jira 1.3.5 et à agent2test 1.4.0 ; aucune section recopiée dans les skills de ticket ne change, seules les versions qu'ils citent ; skills de ticket d'exemple et rapports de contexte régénérés. Un test de la recette vérifie l'inertie. Aucun invariant ajouté ni modifié. Archive : `archives/SKILL-v1.3.1.md`.

**1.3.1** (2026-11-24) : correctif, jalon J1c du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). Référence à orchestrateur-c7e 3.7.0, dont la dimension D12, l'export de ses registres vers le socle d'observation, devient active : les skills de ticket recopient ses trois invariants de plus, `orchestrateur-c7e:D12.INV-1` à `orchestrateur-c7e:D12.INV-3`, et citent sa version ; aucune section de la méthode qu'ils recopient ne change ; skills de ticket d'exemple et rapports de contexte régénérés. Défaut corrigé, que révèle l'arrivée d'un second système qui exporte : l'export du générateur ne regardait que son propre journal pour refuser un sel absent ou étranger ; il regarde désormais tout journal d'enveloppes du projet, comme celui de l'orchestrateur, qui partage le sel de l'instance. D9.INV-2 renforcé en ce sens, avec un test de plus ; trente-deux invariants. Archive : `archives/SKILL-v1.3.0.md`.

**1.3.0** (2026-11-24) : dimension D9 active, l'export vers le socle d'observation, jalon J1b du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). Outil `observation.mjs`, lancé depuis le clone : `exporter`, `verifier`, `etat` ; il traduit le champ de chaque ticket et le registre d'apprentissage dans le journal d'enveloppes du projet, `docs/c7e/observations.jsonl`, en ajout seul et chaîné, avec sa tête, sans texte ni référence en clair. Le socle `socle-observation` 1.1.0 est inclus dans la transmission, épinglé, et toujours référencé ; ses sept invariants entrent en vigueur dans le générateur, prouvés par sa recette, avec D9.INV-1 à D9.INV-3 ; critère P12 ; trente-deux invariants. Module `observation` réécrit ; point d'extension E4 à jour. Référence à orchestrateur-c7e 3.6.1, qui suit le socle 1.1.0 ; aucune section recopiée dans les skills de ticket ne change, seules les versions qu'ils citent, et ni l'outil ni le module n'y entrent. Décisions ratifiées avant la rédaction : `source.journal` dans le socle (Q1) ; sel dans le répertoire Git commun du projet (Q2) ; journal versionné avec le projet (Q3) ; commande lancée depuis le clone (Q4). Archive : `archives/SKILL-v1.2.0.md`.

**1.2.0** (2026-11-24) : dimension D9 réservée, l'export vers le socle d'observation, décidé par le développeur pour le passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10) : le champ, le relevé et le registre d'apprentissage pourront s'exporter dans l'enveloppe du socle `socle-observation` 1.0.0, référencé par le manifeste ; point d'extension E4 ; module `observation`. Référence à orchestrateur-c7e 3.6.0, qui réserve de même l'export de ses registres ; aucune section recopiée dans les skills de ticket ne change, seules les versions qu'ils citent. Un test de la recette vérifie l'inertie. Aucun invariant ajouté ni modifié. Archive : `archives/SKILL-v1.1.1.md`.

**1.1.1** (2026-11-17) : correctif, ce qu'a relevé la revérification de la 1.1.0, ratifié par le développeur. Un ticket sans sous-ticket verse aussi son apprentissage à sa clôture, dans sa remise ; la clôture d'apprentissage vient après le contrôle des kits et l'ouverture de la campagne d'Agent2Test, et le développeur versionne ensuite le relevé et le registre. `clore` ne compte que les commits du ticket, et un commit planifié réalisé sur plusieurs slots n'est plus un écart. Un scénario peut dire les couches qu'il touche, `couches` : `arbre.mjs proposer` ne le croise qu'avec les thèmes de ces couches, la vérification refuse un commit d'une autre couche, et `verifier-documents.mjs` contrôle leurs étiquettes dans le fichier Gherkin. Des scénarios hors de la racine, et des thèmes sur un nœud composé, sont refusés au lieu d'être ignorés. D1.INV-5 est remplacé par un invariant plus fort, qui ajoute ces règles sans en retirer aucune. Les protocoles sur le poste de l'installation et de la mesure portent sur le ticket en cours, et non plus sur les arbres d'exemple. Archive : `archives/SKILL-v1.1.0.md`.

**1.1.0** (2026-11-17) : évolution mineure, l'arbre des commits et l'apprentissage permanent, ratifiés par le développeur. L'arbre suit la composition récursive imbriquée de la méthode C7E : la racine déclare les scénarios de l'US, chaque tâche porte ses commits planifiés, un par scénario et par thème, proposés par `arbre.mjs proposer` et ratifiés avec l'arbre (D1.INV-5) ; les commits portent les lignes `Tâche`, `Scénario` et `Thème`, la ligne `Sous-ticket` restant admise pour un arbre produit avant. Nouvelle dimension D8 et module `apprentissage` : relevé de chaque ticket classé par profondeur CRI, versé à la clôture au registre du projet, récurrences proposées au développeur, veille, tendance ; script `apprentissage.mjs` dans la boîte à outils de la racine. Critères P10 et P11. Les arbres d'exemple restent des tests de non-régression, figés. Archive : `archives/SKILL-v1.0.1.md`.

**1.0.1** (2026-11-09) : correctif, les corrections relevées par le bilan du prototype. Chaque nœud compare le fichier d'invariants du projet à l'état de sa production par empreinte, avec le nouveau script `invariants.mjs` de la boîte à outils de la racine, et ne lit plus que la copie du projet ; chaque agent de couche porte sa part de la consigne au lieu de relire celle du nœud ; les nœuds et les agents de couche lisent le module court `champ-depot` du skill racine, le module `champ` entier restant à la racine et aux observateurs ; le rédacteur est invoqué par son nom d'agent ; P4 précisé pour un ticket sans sous-ticket. La somme des contextes de chaque arbre d'exemple baisse d'au moins 10 % par rapport au lot 7 du prototype. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v1.0.0.md`.

**1.0.0** (2026-11-09) : première version, issue du prototype « skill de ticket » (lots 1 à 7, décisions ratifiées le 8 novembre 2026, bilan), intégré par une spécification à part, qui dépend de l'orchestrateur sans le modifier. Dimensions D1 à D7 actives ; points d'extension E1 à E3. Références : orchestrateur-c7e 3.5.3, socle-back-front 1.1.0, java 1.1.1, angular 1.0.1, agent-tdd-jira 1.3.4, agent2test 1.3.1, analyse-projet 1.0.2, sonarqube 1.1.0. Chaque skill de ticket cite désormais le générateur et sa version.

**1.9.3** (2026-12-16) : correctif, jalon J2h. Un arbre installé avant 1.9.0 dans un dépôt de l'application ne se réinstalle pas, ni dans le dépôt de tickets ni ailleurs : ses outils précèdent la garde du dépôt de tickets, et l'installateur de l'arbre refuse ses copies, `--forcer` compris, sans rien écrire (D3.INV-1) ; les installer ferait tourner des outils sans cette garde, ce qu'interdit D12.INV-3, et, avant 1.8.0, sans celle de l'acceptable, ce qu'interdit D10.INV-1. Il se retire du dépôt de l'application sans archive, et un ticket encore ouvert se génère à nouveau, depuis ses tickets repris. Le point d'entrée et le module `depot-tickets`, section 5, le disaient réinstallable depuis la copie de ses transmissions : l'épreuve de la mise à jour depuis le second ordre, jalon J2g, l'a démenti, sur des arbres de 1.1.1 et de 1.8.3. Le test D12 rejoue le vrai cas, sur les transmissions de l'exemple ABCDE-3620 que produisait 1.8.3, tirées de l'historique du dépôt et versionnées comme donnée d'épreuve, `tests/arbre-1.8.3/transmissions/`. Aucune règle ne change. Skills de ticket d'exemple et kits du projet résolu régénérés, à la version 1.9.3 ; rapports de contexte inchangés. Archive : `archives/SKILL-v1.9.2.md`.
<<<FIN JOURNAL.md>>>

<<<FICHIER socle-observation/SKILL.md>>>
---
name: socle-observation
description: Socle d'observation partagé. Il fixe l'enveloppe commune des observations, propositions, décisions et écarts qu'un système de second ordre du dépôt rend observables aux autres, au sens du troisième ordre (EVOLUTION.md, section 10) : schéma fermé, journal en ajout seul et chaîné, minimisation, correspondances avec les formats existants. À lire avant d'exporter les observations d'un système vers le milieu commun.
version: 1.8.0
---

# Socle d'observation, version 1.8.0

Ce socle est le milieu commun du premier couplage du troisième ordre, entre systèmes (`EVOLUTION.md`, section 10.3) : chaque système de second ordre du dépôt y rend observables ses observations, ses propositions, ses décisions et ses écarts, dans une même enveloppe, sans changer ses propres formats. Un système dont la dimension d'export est active l'inclut à l'identique, à une version épinglée ; un système dont l'export est encore réservé le référence. En 1.8.0, `generateur-skill-ticket` et `orchestrateur-c7e` l'incluent et exportent leurs observations, l'orchestrateur aussi ses campagnes de mesure closes, et chacun les refus de sa garde et les étapes de ses kits ; `observatoire` l'inclut, relève les journaux d'enveloppes de tous les systèmes, et exporte pour le binôme Agent2Dev et Agent2Test, dont le code se construit hors du dépôt, les refus, les kits, les décisions aux points de validation et les révisions de la constitution de leurs livrables. Un système ne redéfinit jamais une règle du socle : il peut seulement la préciser pour ses propres formats.

Les identifiants du socle commencent par `SO` (`SO3.INV-1`), pour ne jamais se confondre avec ceux d'une spécification, qui commencent par `D`, ni avec ceux du socle back-front, qui commencent par `SC`, ni avec ceux du socle de l'acceptable, qui commencent par `SA`.

Les invariants du socle sont en vigueur dans un système dès que sa dimension d'export est active et que ses tests les prouvent : dans le générateur de skills de ticket depuis sa version 1.3.0, dans l'orchestrateur C7E depuis sa version 3.7.0, et dans l'export du binôme de l'observatoire depuis sa version 1.2.0.

## 1. Vue d'ensemble

```mermaid
flowchart LR
  subgraph INSTANCE["Instance : un projet, sur le poste"]
    GEN["générateur de skills de ticket<br/>champ, relevé, registre d'apprentissage"]
    C7E["orchestrateur C7E<br/>registre des concepts, registre des écarts,<br/>campagnes de mesure closes"]
    BIN["binôme Agent2Dev et Agent2Test<br/>rubriques acceptable, kits et points des livrables"]
    SEL["sel de l'instance<br/>jamais exporté"]
    EXP["export selon SO4<br/>un outil par système ; celui de l'observatoire pour le binôme"]
    J[("journaux d'enveloppes, un par système<br/>socle-observation.enveloppe/1")]
  end
  OBS["observatoire, sur le poste"]
  GEN --> EXP
  C7E --> EXP
  BIN --> EXP
  SEL --> EXP
  EXP --> J
  J -.->|"ajout seul, minimisé"| OBS
```

Les formats sources restent ce qu'ils sont, là où ils sont : l'export les traduit, il ne les remplace pas.

## 2. Registre des dimensions du socle

| ID | Dimension | Statut 1.7.0 |
|---|---|---|
| SO1 | Enveloppe : schéma fermé, ordres et niveaux | active |
| SO2 | Chaînage : journal en ajout seul | active |
| SO3 | Minimisation : ce qui peut sortir d'une instance | active |
| SO4 | Correspondances avec les formats du générateur, de l'orchestrateur et du binôme | active |

## 3. SO1 : enveloppe

### 3.1 Schéma

Une enveloppe par ligne, au format `socle-observation.enveloppe/1` :

```json
{
  "schema": "socle-observation.enveloppe/1",
  "numero": 12,
  "date": "2026-11-24T09:00:00Z",
  "systeme": { "nom": "generateur-skill-ticket", "version": "1.3.0" },
  "instance": "9f2c…",
  "ordre": "OC2",
  "niveau": "N2",
  "type": "proposition",
  "motif": "possibilite-inconnue",
  "sujet": "observateur-N2",
  "source": { "format": "skill-ticket.observation/1", "journal": "5e0d…", "numero": 7 },
  "precedent": "4b1e…",
  "nature": "proposition",
  "profondeur": "meso-contrats",
  "cible": "instance",
  "ancre": { "nature": "noeud", "ref": "c07a…" },
  "preuve": { "nature": "enregistrements", "ref": "5" }
}
```

| Champ | Requis | Valeurs |
|---|---|---|
| `schema` | oui | `socle-observation.enveloppe/1` |
| `numero` | oui | entier, 1 pour la première ligne, puis consécutif |
| `date` | oui | UTC, `AAAA-MM-JJTHH:MM:SSZ`, jamais antérieure à celle de la ligne précédente |
| `systeme` | oui | `{ nom, version }` : la spécification qui exporte, à sa version |
| `instance` | oui | empreinte du sel de l'instance (section 5) |
| `ordre` | oui | `OC1`, `OC2`, `OC3` |
| `niveau` | oui | `N1`, `N2`, `N3`, `humain` |
| `type` | oui | `observation`, `proposition`, `decision`, `refus`, `derogation`, `ecart` |
| `motif` | oui | minuscules et tirets (`possibilite-inconnue`), le même pour un même écart d'une instance à l'autre |
| `sujet` | oui | un rôle : `developpeur`, `referent`, `testeur`, `evaluateur`, `agent:<spécification>`, `observateur-N2`, `observateur-N3`, `observateur-externe` |
| `source` | oui | `{ format, journal, numero }` : le format source ; le journal source, empreinte salée de sa clé, présent pour un format qui tient plusieurs journaux dans une instance, comme le champ d'observation du générateur, un par ticket, absent pour un format à journal unique ; le numéro de l'enregistrement traduit dans ce journal |
| `precedent` | oui | empreinte de la ligne précédente, `null` pour la première (section 4) |
| `nature` | non | valeur de la liste fermée du format source : verdict d'une observation, nature d'un retour ou d'un relevé, statut d'un concept |
| `profondeur` | non | `macro`, `meso-contrats`, `meso-composants`, `micro` |
| `cible` | non | `instance` (ce qui relève du projet) ou `specification` (ce qui relève d'une spécification du dépôt) |
| `invariant` | non | identifiant d'un invariant d'une spécification du dépôt, préfixé par son nom (`orchestrateur-c7e:D6.INV-3`, `socle-acceptable:SA2.INV-1`) |
| `ancre` | non | `{ nature, ref }` ; nature : `noeud`, `critere`, `ca`, `scenario`, `fichier`, `commit`, `contrat`, `option`, `ticket`, `concept`, `kit`, `constitution`, `campagne` |
| `preuve` | non | `{ nature, ref }` ; nature : `test`, `commande`, `commit`, `fichier`, `enregistrements`, `rapport`, `champ`, `arbre` |
| `decision` | non | `{ valeur, vise }` : `retenue`, `refusee` ou `amendee`, et le numéro de l'enveloppe visée : une proposition, ou le refus auquel répond une dérogation ou un faux refus (section 6.5) |
| `mesure` | non | `{ nom, valeur }` : une mesure que définit une correspondance, son nom en minuscules et tirets, sa valeur un entier positif ou nul, calculé à la source (section 6.7) |

Le type `refus` appartient au modèle de l'acceptable, couplage 3 du troisième ordre : seule la correspondance des rubriques `acceptable` du binôme le produit (section 6.5), avec les dérogations et les faux refus qui y répondent. La clé `cible: specification` désigne ce qui doit pouvoir remonter jusqu'au dépôt.

### 3.2 Ordres et niveaux

Chaque enveloppe porte l'ordre cybernétique de la boucle qui l'a produite et le niveau de l'observateur, au sens d'`EVOLUTION.md`, section 10 :

| Niveau | Ordre | Exemples |
|---|---|---|
| `N1` | `OC1` | verdict conforme ou écart sur le travail ; désaccord entre deux nœuds |
| `N2`, `N3` | `OC2` | proposition d'adaptation de la méthode ; examen d'une proposition ; mise en veille d'un motif ; examen d'une révision de la constitution, par un observateur extérieur (`N3`) ; verdict d'une campagne de mesure de la méthode (`N2`) et évaluation d'un ticket de la campagne par un modèle (`N3`) |
| `humain` | celui de la boucle où la personne intervient | correction ou ratification d'un travail (`OC1`) ; décision sur une proposition de méthode, publication d'une constitution, évaluation d'un ticket d'une campagne par une personne (`OC2`) |

L'ordre `OC3` est réservé aux enregistrements de l'écosystème, que tiendra l'observatoire du dépôt : aucun système ne l'émet.

### 3.3 Invariants

- **SO1.INV-1** : une observation qui sort d'un système le fait dans une enveloppe `socle-observation.enveloppe/1`, au schéma fermé ; un champ inconnu, une valeur hors liste ou un champ requis absent la fait refuser, et rien n'est écrit. Contrôle : test de l'export du système, sur des enveloppes mal formées.
- **SO1.INV-2** : chaque enveloppe déclare son ordre et son niveau selon la table de la section 3.2 : le niveau `N1` avec l'ordre `OC1`, les niveaux `N2` et `N3` avec l'ordre `OC2` ; aucun niveau ne dépasse `N3`, et aucun système n'émet l'ordre `OC3`. Contrôle : test de l'export, sur chaque type d'enregistrement source.

## 4. SO2 : chaînage

### 4.1 Règles

- Un journal d'enveloppes est un fichier JSONL tenu par le système qui exporte, à l'emplacement que fixe sa dimension d'export, un par instance.
- Chaque ligne est l'enveloppe sous sa forme canonique : les champs dans l'ordre du tableau de la section 3.1, ceux des objets imbriqués dans l'ordre où ils y sont décrits, sans espace, encodée en UTF-8. C'est la règle du champ d'observation du générateur.
- `precedent` est l'empreinte SHA-256, en 64 caractères hexadécimaux minuscules, de la ligne précédente telle qu'elle est écrite ; `null` pour la première.
- La tête du journal, fichier tenu à côté de lui, porte l'empreinte de sa dernière ligne : une dernière ligne réécrite ou supprimée, que le chaînage seul ne relève pas, s'y relève.
- Seul l'export du système écrit le journal et sa tête ; il les vérifie avant chaque ajout.

### 4.2 Invariants

- **SO2.INV-1** : un journal d'enveloppes est en ajout seul : chaque ligne porte son numéro, consécutif, sa date en UTC, jamais antérieure à la précédente, et l'empreinte de la ligne précédente sous sa forme canonique ; une ligne réécrite, insérée ou supprimée se relève, et un journal rompu refuse tout ajout. Contrôle : test de l'export sur un journal altéré à la main.

## 5. SO3 : minimisation

### 5.1 Règles

- **Sel de l'instance** : un secret aléatoire de 32 octets, tiré à la première exportation, gardé dans l'instance par le système qui exporte, jamais exporté ni versionné. Il s'écrit en 64 caractères hexadécimaux minuscules, et c'est sous cette forme qu'il entre dans les empreintes.
- **Instance** : `instance` est l'empreinte SHA-256 du sel ; deux systèmes d'une même instance qui partagent son sel la désignent de la même façon.
- **Références** : toute référence propre à l'instance (clé de ticket, nœud, critère, scénario, chemin, commit, nom) sort sous la forme de son empreinte salée, SHA-256 du sel suivi de `:` et de la référence. Un numéro d'enregistrement d'un journal de l'instance n'en est pas une, et sort tel quel ; une liste de numéros sort sans espace, séparée par des virgules. Seul un identifiant défini par une spécification du dépôt sort en clair : un invariant, un concept du registre de départ de l'orchestrateur, une catégorie de méso-contrat.
- **Texte** : aucun texte libre ne sort. Résumés, commentaires, constats, raisons, contenus de retour et propositions rédigées restent dans l'instance, où l'enveloppe les retrouve par sa `source`.
- **Personnes** : le sujet est un rôle ; le nom d'un relecteur, d'un développeur, d'un testeur, d'un référent ou d'un évaluateur reste dans l'instance, comme le modèle d'un évaluateur ou d'un examinateur.
- **Mesures** : une mesure n'est qu'un entier, sous un nom que définit une correspondance ; elle ne porte ni texte, ni référence, ni nom, et ne se rapporte jamais à une personne nommée : son sujet reste un rôle.

### 5.2 Invariants

- **SO3.INV-1** : aucune enveloppe ne porte de texte libre, ni code, ni texte de ticket, ni commentaire, ni secret : seulement un motif en minuscules et tirets, des valeurs de listes fermées, des numéros, des mesures entières sous un nom que définit une correspondance, des identifiants définis par une spécification du dépôt et des empreintes. Contrôle : test de l'export, qui confronte chaque enveloppe produite à cette liste.
- **SO3.INV-2** : aucune enveloppe ne nomme une personne, un client ou un projet : l'instance se désigne par l'empreinte de son sel, le sujet par un rôle, et toute référence propre à l'instance par son empreinte salée ; le sel ne sort jamais. Contrôle : test de l'export sur des sources qui portent noms, clés et chemins.

## 6. SO4 : correspondances

Une correspondance dit comment un enregistrement d'un format source devient une enveloppe. Les empreintes salées de la section 5 s'appliquent partout où une référence de l'instance apparaît ; elles ne sont pas répétées dans les tableaux.

La date d'une enveloppe est celle de l'enregistrement qu'elle traduit, pour un événement du registre des concepts celle du commit qui le porte, pour un refus, une réponse, une étape d'un kit, un point de validation ou une révision de la constitution du binôme celle que porte sa rubrique, ou celle de la ligne précédente du journal si elle est plus récente : un enregistrement exporté après d'autres, plus récents, par exemple venu d'une branche fusionnée plus tard, prend la date de la dernière enveloppe, et le journal reste dans l'ordre du temps. Un export fusionne par date les enregistrements nouveaux de ses journaux sources, sans jamais changer leur ordre dans un même journal ; à date égale, le journal que le système range le premier passe d'abord. Une preuve ne garde que sa nature et sa référence : tout autre champ, comme un extrait, reste dans l'instance.

### 6.1 Générateur : champ d'observation `skill-ticket.observation/1`

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` |
|---|---|---|---|---|---|
| `observation`, ordre 1, `conforme` | `observation` | `OC1`, `N1` | `conforme` | le motif de l'enregistrement, sinon `conforme` | `agent:generateur-skill-ticket` |
| `observation`, ordre 1, `ecart` | `ecart` | `OC1`, `N1` | `ecart` | le motif de l'enregistrement, sinon `ecart` | `agent:generateur-skill-ticket` |
| `observation`, ordre 2 | `proposition`, ou `observation` pour `conforme` | `OC2`, `N2` | le verdict | le motif de l'enregistrement | `observateur-N2` |
| `observation`, ordre 3 | `observation` | `OC2`, `N3` | le verdict : `fondee`, `infondee`, `veille`, `bilan` | le motif examiné, sinon le verdict | `observateur-N3` |
| `retour`, `correction` | `observation` | `OC1`, `humain` | `correction` | le motif de la correction | `developpeur` |
| `retour`, `choix` | `decision` | `OC2`, `humain` sur une proposition d'ordre 2, sinon `OC1`, `humain` | `choix` | le motif de la proposition visée, sinon `choix` | `developpeur` |
| `retour`, `ratification` | `decision` | `OC1`, `humain` | `ratification` | `ratifie`, ou `non-ratifie` | `developpeur` |
| `ecart` | `ecart` | `OC1`, `N1` | `desaccord` pour un désaccord entre nœuds, sinon `ecart` | `desaccord-entre-noeuds`, sinon `ecart-invariant-projet` | `agent:generateur-skill-ticket` |
| `refus` | `refus` | `OC1`, `N1` | la garde : `commandes`, `ecriture`, `perimetre`, `lecons` | `refus-` suivi de la garde | `agent:generateur-skill-ticket` |
| `retour`, `derogation` | `derogation` | `OC1`, `humain` | `derogation` | celui du refus visé | `developpeur` |
| `retour`, `faux-refus` | `decision` | `OC1`, `humain` | `faux-refus` | celui du refus visé | `developpeur` |
| `kit`, `remis` | `observation` | `OC1`, `N1` | `remis` | `kit-dev` ou `kit-demo` | `agent:generateur-skill-ticket` |
| `kit`, `validé` | `decision` | `OC1`, `humain` | `validation` | celui de la remise | `developpeur` |
| `kit`, `appliqué`, `échec`, `retour arrière` | `observation` | `OC1`, `humain` | `applique`, `echec`, `retour-arriere` | celui de la remise | `developpeur` |

- Un projet a un champ par ticket : chaque enveloppe du champ porte `source.journal`, l'empreinte salée de la clé du ticket, le nom de son dossier sous `docs/demandes/`, même quand le projet n'a encore qu'un ticket.
- Un enregistrement `action` n'est pas traduit : c'est un travail, non une observation.
- `ancre` reprend l'ancre de l'enregistrement ; un retour qui vise une action, correction ou choix entre ses options, prend celle de l'action. `preuve` reprend sa preuve.
- `decision` porte la décision d'un choix sur une proposition d'ordre 2 : `retenue` ou `refusee`, et le numéro de l'enveloppe de la proposition.
- `profondeur` se déduit de l'ancre, selon la règle du module `apprentissage` du générateur : critère et critère d'acceptation en `macro`, contrat et option en `meso-contrats`, nœud et scénario en `meso-composants`, fichier et commit en `micro`.
- Un désaccord entre nœuds porte `invariant` : `orchestrateur-c7e:D6.INV-3`.
- `cible` vaut `instance`, sauf pour un refus et sa réponse, ci-dessous.

Depuis 1.8.0, le champ tient aussi les refus de la garde de l'arbre, les réponses du développeur et les étapes des kits dev et démo du skill racine (`generateur-skill-ticket`, D10 ; socle de l'acceptable, sections 9 et 11) :

- Un refus porte `invariant`, la première règle qu'il cite, celles du socle de l'acceptable en tête, préfixée comme en section 6.4, et `cible` `specification` ; une règle du projet reste dans l'instance, sans `invariant`, et `cible` vaut `instance`. Son ancre est celle du nœud qui agit, sa profondeur celle d'un nœud.
- Une réponse, dérogation ou faux refus, porte `decision`, `amendee` ou `refusee`, et le numéro de l'enveloppe du refus qu'elle vise, avec l'invariant, la cible, l'ancre et la profondeur de ce refus. Un refus a au plus une réponse ; une dérogation ne répond qu'à un refus qui ne cite aucune règle du dépôt.
- Une étape de kit a pour ancre le kit, `{ "nature": "kit", "ref": … }`, l'empreinte salée de l'empreinte de son patch, qui relie les étapes d'un même kit, comme en section 6.10 ; `cible` vaut `instance`, sans `invariant` ni `profondeur`. Une validation porte `decision`, `retenue`, et le numéro de l'enveloppe de la remise ; un échec est une seule enveloppe, retour arrière de la fabrication compris.
- L'objet refusé, le nom et le motif d'une réponse, le chemin d'un kit et l'empreinte de son patch ne sortent pas.
- La comparaison de la démo, relevée au champ par la racine, n'y fait que des observations d'ordre 1, sur l'ancre de chaque scénario, que la première ligne du tableau traduit : elle n'a pas de correspondance propre.

### 6.2 Générateur : registre d'apprentissage `generateur.apprentissage/1`

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif`, `profondeur` | `cible` | `sujet` |
|---|---|---|---|---|---|---|
| `releve` | `observation` | `OC2`, `N2` | la nature de l'entrée (`possibilite-inconnue`, `categorie-inadaptee`…) | ceux de l'entrée | `specification` pour la cible `generateur`, `instance` pour `referentiel` | `agent:generateur-skill-ticket` |
| `proposition` | `proposition` | `OC2`, `N2` | `recurrence` | ceux de la proposition | comme ci-dessus | `agent:generateur-skill-ticket` |
| `decision` | `decision` | `OC2`, `humain` | `decision` | ceux de la proposition visée | celle de la proposition visée | `developpeur` |

Le registre est le seul journal de son format dans une instance : ses enveloppes n'ont pas de `source.journal`. L'ancre d'un relevé est le ticket (`ticket`) ; sa preuve garde sa nature (`fichier`, `champ`, `commit`, `commande`, `arbre`). Une proposition porte en preuve les numéros des relevés qui la fondent (`enregistrements`) ; une décision porte `decision`, avec le numéro de l'enveloppe de la proposition visée. La raison d'une décision et le nom de qui l'a prise restent dans le registre.

### 6.3 Orchestrateur : registre des concepts `docs/c7e/concepts.json`

Le registre est un fichier, non un journal : ses événements se constatent entre deux versions commitées du fichier.

| Événement | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` |
|---|---|---|---|---|---|
| entrée ajoutée au statut `proposed` | `proposition` | `OC2`, `N2` si elle cite l'observation qui la fonde, sinon `OC2`, `humain` | `proposed` | `concept-` suivi du domaine de l'identifiant, en minuscules et tirets | `agent:orchestrateur-c7e`, ou `developpeur` |
| promotion à `experimental` ou à `validated` | `decision` | `OC2`, `humain` | le nouveau statut | celui de l'entrée | `referent` |
| retrait d'une entrée | `decision` | `OC2`, `humain` | `retire` | celui de l'entrée | `referent` |

L'ancre est le concept (`concept`) : en clair pour un concept du registre de départ, par son empreinte salée pour les autres. Une promotion porte `decision` avec la valeur `retenue`, un retrait avec la valeur `refusee`. `cible` vaut `instance`.

### 6.4 Orchestrateur : registre des écarts `docs/c7e/registre-ecarts.md`

| Ligne source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` |
|---|---|---|---|---|---|---|
| décision « respecter » | `ecart` | `OC1`, `N1` | `respecter` | `ecart-` suivi de l'invariant concerné en minuscules et tirets, sinon `ecart-invariant-projet` | `agent:orchestrateur-c7e` | — |
| dérogation validée par un nom | `derogation` | `OC1`, `humain` | `derogation` | comme ci-dessus | `referent` | — |
| refus, décision « refus » | `refus` | `OC1`, `N1` | la garde : `commandes`, `ecriture`, `perimetre`, `lecons` | `refus-` suivi de la garde | `agent:orchestrateur-c7e` | — |
| réponse à un refus, « dérogation validée par » un nom | `derogation` | `OC1`, `humain` | `derogation` | celui du refus visé | `referent` | `amendee`, et le numéro de l'enveloppe du refus |
| réponse à un refus, « faux refus déclaré par » un nom | `decision` | `OC1`, `humain` | `faux-refus` | celui du refus visé | `referent` | `refusee`, et le numéro de l'enveloppe du refus |

L'ancre est le ticket (`ticket`). `invariant` porte l'invariant concerné quand c'est un invariant d'une spécification du dépôt, préfixé par son nom ; un invariant du projet reste dans l'instance. Le nom qui valide une dérogation n'en sort pas. `cible` vaut `instance`.

Depuis 1.7.0, le registre tient aussi les refus de la garde de l'orchestrateur et les réponses d'un humain (`orchestrateur-c7e`, D13 ; socle de l'acceptable, section 9) :

- Un refus porte la décision `refus`, et sa cellule « Écart constaté », `refus <garde> : <objet>`, donne la garde, sa nature ; une réponse cite la ligne de son refus, `réponse au refus de la ligne <n>`, `n` étant le rang du refus dans le registre, et porte `decision`, qui vise l'enveloppe de ce refus.
- `invariant` est la première règle que cite le refus, celles du socle de l'acceptable en tête, préfixée comme en section 6.5 : `SA` par `socle-acceptable`, `D` par `orchestrateur-c7e`, `SC` par `socle-back-front`, `SO` par `socle-observation`. Une réponse porte l'invariant de son refus. Avec un invariant, `cible` vaut `specification` : un refus éprouve une règle du dépôt ; une règle du projet reste dans l'instance, sans `invariant`, et `cible` vaut `instance`.
- L'objet refusé, le nom et le motif d'une réponse ne sortent pas.
- Un refus s'exporte dès sa ligne commitée ; sa réponse s'ajoute plus tard. Un refus a au plus une réponse ; une dérogation ne répond qu'à un refus qui ne cite aucune règle du dépôt, aucune règle du socle de l'acceptable ni de la méthode ne se dérogeant. Une réponse qui enfreint ces règles, ou qui ne vise pas un refus, rend la source fautive.

### 6.5 Binôme : rubriques `acceptable` de `agent2dev.livrable/1` et `agent2test.journal-de-tests/1`

Le binôme n'a pas d'outil dans le dépôt, qui tient sa spécification et ses formats, pas son code : l'outil d'export du binôme, que porte l'observatoire (`observatoire`, module `export-binome`), traduit pour lui la rubrique `acceptable` d'un livrable d'Agent2Dev ou d'un journal de tests d'Agent2Test que le développeur lui désigne. Chaque refus de la rubrique est un enregistrement, et chaque réponse à un refus en est un autre.

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` |
|---|---|---|---|---|---|---|
| refus | `refus` | `OC1`, `N1` | la garde : `perimetre`, `ecriture`, `commandes`, `lecons` | `refus-` suivi de la garde | `agent:agent2dev`, ou `agent:agent2test` | — |
| réponse `deroger` | `derogation` | `OC1`, `humain` | `derogation` | celui du refus visé | le rôle qui répond | `amendee`, et le numéro de l'enveloppe du refus |
| réponse `faux-refus` | `decision` | `OC1`, `humain` | `faux-refus` | celui du refus visé | le rôle qui répond | `refusee`, et le numéro de l'enveloppe du refus |

- `systeme` est le système qui a produit l'enregistrement, `agent2dev` ou `agent2test`, à la version de spécification que porte la source (`versions.specification`) : l'outil de l'observatoire exporte pour lui, sans se substituer à lui.
- `date` est celle que la rubrique porte pour le refus ou pour la réponse, l'horodatage de sa ligne de journal à la seconde, bornée par la ligne précédente du journal d'enveloppes comme partout.
- Un projet a un livrable par demande, et un journal de tests par campagne : chaque enveloppe porte `source.journal`, l'empreinte salée de la clé de la demande pour un livrable, de l'identifiant de la campagne pour un journal de tests ; `source.numero` est le numéro `n` de l'enregistrement, celui de sa ligne dans le journal du système. Les enregistrements d'une même source s'exportent dans l'ordre de leur numéro ; plusieurs sources d'un même système se fusionnent par date, et, à date égale, celle dont la clé vient la première dans l'ordre des points de code passe d'abord.
- `ancre` est la demande (`ticket`), par l'empreinte salée de sa clé, `demande.cle`.
- `invariant` est la première règle que cite le refus, celle du noyau quand il en cite une, préfixée par la spécification qui la définit : `SA` par `socle-acceptable`, `D` par le système qui refuse, `SC` par `socle-back-front`, `SO` par `socle-observation` ; une règle déjà préfixée garde son préfixe. Une réponse porte l'invariant de son refus.
- `cible` vaut `specification` : un refus éprouve une règle du dépôt.
- Le rôle qui répond est le sujet : `developpeur` ou `referent` pour Agent2Dev ; `testeur`, ou `referent` pour le référent qualité, pour Agent2Test.
- Une dérogation porte `decision` avec la valeur `amendee` : le refus reste fondé, et l'action passe une fois ; un faux refus, avec la valeur `refusee` : le refus est déclaré infondé, et l'action reste refusée.
- L'objet refusé ne sort pas : la règle le désigne, et un objet propre à une constitution est une référence de l'instance. Le motif d'une réponse, et le nom de qui l'a donnée, restent dans le journal du système.
- Les enveloppes s'écrivent dans le projet de l'application, un journal par système, `docs/c7e/observations-agent2dev.jsonl` et `docs/c7e/observations-agent2test.jsonl`, sous le sel de son instance : les refus d'Agent2Test, écrits dans son propre projet, relèvent de l'instance de l'application qu'il teste.
- Une réponse s'exporte quand elle paraît dans la rubrique : un refus exporté sans réponse garde son enveloppe, et celle de sa réponse s'ajoute plus tard.

### 6.6 Binôme : rubriques `kits` de `agent2dev.livrable/1` et `agent2test.journal-de-tests/1`

L'outil d'export du binôme traduit de même la rubrique `kits` (socle de l'acceptable, section 11 ; `agent2dev` et `agent2test`, module `kit`). Chaque étape d'un kit est un enregistrement, à sa ligne de journal : la remise, la validation, l'application, ou son échec, et le retour arrière.

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` |
|---|---|---|---|---|---|---|
| remise | `observation` | `OC1`, `N1` | `remis` | `kit-` suivi de l'environnement | `agent:agent2dev`, ou `agent:agent2test` | — |
| validation | `decision` | `OC1`, `humain` | `validation` | celui de la remise | le rôle qui valide | `retenue`, et le numéro de l'enveloppe de la remise |
| application | `observation` | `OC1`, `humain` | `applique`, ou `echec` | celui de la remise | le rôle qui déclare | — |
| retour arrière | `observation` | `OC1`, `humain` | `retour-arriere` | celui de la remise | le rôle qui déclare | — |

- `motif` : `kit-dev` pour un kit dev, `kit-test` pour un kit test ; le même pour chaque étape d'un kit.
- `ancre` est le kit : `{ "nature": "kit", "ref": … }`, l'empreinte salée de l'empreinte de son patch ; elle relie les étapes d'un même kit d'une enveloppe à l'autre.
- `systeme`, `date` et `source` suivent la section 6.5 : chaque étape porte le numéro `n` et la date de sa ligne de journal ; les refus et les étapes d'une même source s'exportent ensemble, dans l'ordre de leur numéro.
- `cible` vaut `instance`, et aucune enveloppe de kit ne porte d'`invariant` : une application n'éprouve aucune règle ; un kit refusé à sa confrontation n'est pas remis, et son refus passe par la rubrique `acceptable`.
- Un échec, déclaré « échec, retour arrière fait », est un seul enregistrement, de nature `echec` : le retour arrière que la fabrication a fait y est compris, et ne fait pas d'autre enveloppe.
- Le sujet est le rôle que porte la rubrique : `developpeur` pour Agent2Dev ; `testeur` ou `developpeur` pour Agent2Test.
- Ni le scénario, ni la campagne, ni l'empreinte du patch, ni le commentaire d'un échec ne sortent en clair : l'ancre et `source.journal` les désignent par leur empreinte salée.
- Une étape s'exporte quand elle paraît dans la rubrique : une remise exportée sans validation garde son enveloppe, et celles des étapes suivantes s'ajoutent plus tard ; une étape exportée ne change plus.

### 6.7 Binôme : rubrique `points` de `agent2dev.livrable/1`

L'outil d'export du binôme traduit aussi la rubrique `points` d'un livrable d'Agent2Dev (`agent2dev`, module `journal`, section 4.1) : chaque présentation d'un point de validation, V0 à V5, est un enregistrement, et sa décision en est un autre. Ils portent deux signaux du deuxième couplage du troisième ordre (`EVOLUTION.md`, section 10.6) : les décisions du point V2, sur les critères et les scénarios, et les délais de décision.

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` | `mesure` |
|---|---|---|---|---|---|---|---|
| présentation | `observation` | `OC1`, `N1` | `presente` | `point-` suivi du point, en minuscules : `point-v2` | `agent:agent2dev` | — | — |
| décision | `decision` | `OC1`, `humain` | la valeur de la décision : `valider`, `corriger`… | celui de la présentation | le rôle qui décide | `retenue`, `amendee` ou `refusee`, et le numéro de l'enveloppe de la présentation | `delai-decision`, en secondes |

- La valeur d'une décision donne celle de `decision` : `retenue` pour `valider`, `confirmer`, `choisir` et `accepter` ; `amendee` pour `corriger`, `repondre`, `ajuster` et `recalculer` ; `refusee` pour `rejeter`.
- `mesure` vaut `{ "nom": "delai-decision", "valeur": … }` : le délai de la présentation à la décision, en secondes entières, calculé sur les dates que porte la rubrique. La date d'une enveloppe peut être avancée pour garder le journal dans l'ordre du temps (section 6) ; le délai, calculé à la source, ne l'est jamais.
- `systeme`, `date` et `source` suivent la section 6.5 ; `ancre` est la demande (`ticket`), par l'empreinte salée de sa clé ; `cible` vaut `instance`, et aucune enveloppe de point ne porte d'`invariant` : une décision n'éprouve aucune règle.
- Le sujet est le rôle que porte la rubrique, `developpeur` ; ni le canal, ni le commentaire, ni le nom de qui décide ne sortent.
- Une présentation s'exporte quand elle paraît dans la rubrique : exportée sans décision, elle garde son enveloppe, et celle de sa décision s'ajoute plus tard ; une étape exportée ne change plus.

### 6.8 Binôme : rubriques `revisions` de `agent2dev.livrable/1` et `agent2test.journal-de-tests/1`

L'outil d'export du binôme traduit enfin la rubrique `revisions` (`agent2dev` et `agent2test`, module `revision`) : les entrées du grand livre qui révisent la constitution de l'instance, sa forme propre (`EVOLUTION.md`, section 10.7). L'examen d'une version qui relâche la constitution, par un observateur sur un autre modèle, est un enregistrement ; chaque publication en est un autre.

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `mesure` |
|---|---|---|---|---|---|---|
| `constitution.examinee` | `observation` | `OC2`, `N3` | l'avis : `favorable`, `reserve`, `defavorable` | `revision-constitution` | `observateur-externe` | — |
| `constitution.publiee` | `observation` | `OC2`, `humain` | le sens : `premiere`, `neutre`, `renforcement`, `relachement` | `revision-constitution` | `referent` | `relachements`, leur nombre |

- `systeme` et `date` suivent la section 6.5 : la date est celle de l'entrée du grand livre, bornée par la ligne précédente du journal d'enveloppes.
- `source.journal` est l'empreinte salée de `grand-livre`, le même pour toutes les révisions d'un système dans une instance ; `source.numero` est le numéro `n` de l'entrée au grand livre. Une révision que portent plusieurs livrables ne s'exporte qu'une fois.
- `ancre` est la constitution : `{ "nature": "constitution", "ref": … }`, l'empreinte salée de son empreinte ; elle relie l'examen d'une version à sa publication.
- `mesure` vaut `{ "nom": "relachements", "valeur": … }` : le nombre de relâchements que la publication compte, zéro pour un autre sens.
- `cible` vaut `instance`, et aucune enveloppe de révision ne porte d'`invariant` ni de `decision` : une publication est une décision humaine sans enveloppe à viser, que l'observation enregistre.
- Une publication de sens `relachement` suit, dans la rubrique, l'examen de la même empreinte : l'export refuse une rubrique qui dit autre chose.
- Ni le contenu de la constitution, ni sa version, ni les entrées relâchées, ni les preuves, ni le modèle de l'examinateur, ni la réponse à son avis ne sortent : ils restent au grand livre de l'instance.
- Une révision s'exporte quand elle paraît dans la rubrique ; une révision exportée ne change plus.

### 6.9 Orchestrateur : campagnes de mesure `docs/c7e/campagnes/<nom>/`

La campagne de mesure de l'orchestrateur (`orchestrateur-c7e`, D9) confronte la valeur annoncée de la méthode à la pratique : des paires de tickets comparables, l'un traité avec la méthode, l'autre sans, évalués par un évaluateur indépendant, et un verdict par indicateur, Q la qualité et R la maîtrise des risques, une fois toutes les paires évaluées. Une campagne ne sort qu'une fois close, d'un bloc : ses évaluations, puis ses verdicts ; une campagne en cours ne laisse rien voir de ses signes. Une évaluation donne une enveloppe par indicateur défini pour son ticket, le verdict une par indicateur.

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `mesure` |
|---|---|---|---|---|---|---|
| évaluation d'un ticket, `orchestrateur.evaluation/1`, pour un indicateur défini | `observation` | `OC2` ; `humain` pour une personne, `N3` pour un modèle | la condition : `avec`, `sans` | `valeur-q`, `valeur-r` | `evaluateur` pour une personne, `observateur-externe` pour un modèle | `milliemes`, l'indicateur de 0 à 1000 |
| verdict d'un indicateur, `orchestrateur.resultat/1` | `observation` | `OC2`, `N2` | `observe`, `non-observe`, `contraire`, `indecidable` | `valeur-q`, `valeur-r` | `agent:orchestrateur-c7e` | `paires-evaluees`, les paires où l'indicateur est défini des deux côtés |

- `systeme` est `orchestrateur-c7e`, à la version de la méthode que porte le plan de la campagne : la version évaluée, comme le binôme exporte à la version de sa source (section 6.5).
- `source.journal` est l'empreinte salée du nom de la campagne, le même pour ses évaluations et ses verdicts. `source.numero` est, pour une évaluation, le rang de son ticket dans le plan : `2i − 1` pour le ticket traité avec la méthode dans la paire de rang `i`, `2i` pour celui traité sans ; pour un verdict, 1 pour Q et 2 pour R. Les deux enveloppes d'une même évaluation partagent sa source et se distinguent par leur motif.
- `date` est celle de l'évaluation, à minuit UTC ; celle d'un verdict, la date de la dernière évaluation de la campagne ; bornée par la ligne précédente du journal d'enveloppes, comme partout. Les évaluations sortent dans l'ordre de leur numéro, puis les verdicts, Q avant R.
- `ancre` est la campagne : `{ "nature": "campagne", "ref": … }`, l'empreinte salée de son nom ; elle relie les évaluations et les verdicts d'une même campagne.
- `cible` vaut `instance` pour une évaluation, `specification` pour un verdict, qui éprouve la valeur annoncée de la méthode du dépôt. Aucune enveloppe de campagne ne porte d'`invariant`, de `decision`, de `profondeur` ni de `preuve`.
- Un indicateur que l'évaluation ne définit pas, faute de cas applicable, ne fait pas d'enveloppe ; un verdict sort pour chaque indicateur, `indecidable` sous dix paires évaluées.
- Ni les clés des tickets, ni les paires, ni la complexité et la criticité, ni le nom ou le modèle d'un évaluateur, ni les comptes de ses cas, ni le texte d'une évaluation, ni la ratification du plan ne sortent : ils restent dans la campagne, que l'enveloppe retrouve par sa `source`.
- Une campagne exportée ne change plus ; une évaluation ou un résultat réécrits après l'export arrêtent l'export.

### 6.10 Orchestrateur : registre des kits `docs/c7e/registre-kits.md`

Depuis 1.7.0, l'orchestrateur produit un kit dev (`orchestrateur-c7e`, D13 ; socle de l'acceptable, section 11), et son outil en tient les étapes dans ce registre, une ligne par étape, sur le modèle de la section 6.6.

| Ligne source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` |
|---|---|---|---|---|---|---|
| `remis` | `observation` | `OC1`, `N1` | `remis` | `kit-dev` | `agent:orchestrateur-c7e` | — |
| `validé` | `decision` | `OC1`, `humain` | `validation` | `kit-dev` | `developpeur` | `retenue`, et le numéro de l'enveloppe de la remise |
| `appliqué`, `échec` | `observation` | `OC1`, `humain` | `applique`, `echec` | `kit-dev` | `developpeur` | — |
| `retour arrière` | `observation` | `OC1`, `humain` | `retour-arriere` | `kit-dev` | `developpeur` | — |

- `ancre` est le kit : `{ "nature": "kit", "ref": … }`, l'empreinte salée de l'empreinte de son patch ; elle relie les étapes d'un même kit.
- `source` : le format `orchestrateur.kits/1`, sans `source.journal`, le registre étant seul de son format dans une instance ; `source.numero`, le rang de la ligne.
- `date` : celle de la ligne, à minuit UTC, bornée par la ligne précédente comme partout.
- `cible` vaut `instance`, et aucune enveloppe de kit ne porte d'`invariant` : un kit refusé à sa confrontation n'est pas remis, et son refus passe par le registre des écarts (section 6.4).
- Un échec est une seule enveloppe, de nature `echec` : le retour arrière que la fabrication a fait y est compris.
- Ni le ticket, ni le chemin du kit, ni l'empreinte de son patch, ni le nom de qui valide ou déclare ne sortent en clair.
- Une étape s'exporte dès sa ligne commitée, et ne change plus ensuite. Une étape hors de son ordre, une validation sans remise, une application sans validation, un retour arrière sans application, rend la source fautive.

### 6.11 Invariants

- **SO4.INV-1** : une correspondance traduit un format source sans le modifier : il garde ses champs, sa version et son emplacement, et chaque enveloppe désigne sans ambiguïté l'enregistrement dont elle provient, par son format, son numéro et, pour un format qui tient plusieurs journaux dans une instance, son journal. Contrôle : test de l'export, qui compare les sources avant et après, sur une instance à deux journaux du même format.
- **SO4.INV-2** : la même entrée source, avec le même sel d'instance, donne la même enveloppe, octet pour octet. Contrôle : test de l'export rejoué deux fois sur les exemples du système.

## 7. Règles d'évolution du socle

- Le socle suit le contrat de version d'`EVOLUTION.md` à la racine du dépôt.
- Tant que sa dimension d'export est réservée, un système référence le socle dans son `manifest.json` (champ `references`) ; quand elle devient active, il l'épingle en plus (champ `shared`), et l'outil d'assemblage l'inclut dans sa transmission.
- La correspondance d'un nouveau format ou d'un nouveau système, ou une valeur ajoutée à une liste fermée, fait une version mineure. Un champ requis ajouté, une valeur retirée ou une règle de minimisation relâchée font une version majeure ; chaque système dépendant décide alors explicitement de monter.
- Une règle de minimisation ne se relâche jamais pour faciliter un export : elle ne peut que se renforcer.

## 8. Journal de révision

**1.0.0** (2026-11-24) : première version, jalon J1 du passage au troisième ordre (`EVOLUTION.md`, section 10). Dimensions SO1 à SO4 actives : enveloppe `socle-observation.enveloppe/1` au schéma fermé, ordres et niveaux, journal en ajout seul et chaîné, minimisation par sel d'instance et empreintes salées, correspondances avec le champ et le registre d'apprentissage du générateur, le registre des concepts et le registre des écarts de l'orchestrateur. Invariants SO1.INV-1 à SO4.INV-2. Référencé par `orchestrateur-c7e` 3.6.0 et `generateur-skill-ticket` 1.2.0, à des dimensions réservées : aucun système ne l'applique encore. Décisions ratifiées avant la rédaction : spécification non transmissible (R4) ; préfixe `SO`, enveloppe sans texte libre, référence sans inclusion tant que les dimensions sont réservées (P1 à P3).

**1.1.0** (2026-11-24) : jalon J1b, export du générateur activé. Lacune corrigée : un projet a un champ d'observation par ticket, numéroté à partir de 1 dans chacun ; le format et le numéro ne désignaient donc pas un enregistrement unique. Champ facultatif `source.journal`, empreinte salée de la clé du journal source, présent pour un format qui tient plusieurs journaux dans une instance ; SO4.INV-1 renforcé : l'enveloppe désigne sans ambiguïté l'enregistrement dont elle provient. Précisions : forme du sel dans les empreintes ; tête du journal, qui relève une dernière ligne réécrite ou supprimée, comme celle du champ du générateur ; date d'une enveloppe et fusion des journaux sources à l'export ; liste de numéros sans espace ; une preuve ne garde que sa nature et sa référence ; motif d'une ratification (`ratifie`, `non-ratifie`) ; ancre d'un retour sur une action ; journal d'une enveloppe du champ ; preuve d'une proposition et décision du registre d'apprentissage. Inclus par `generateur-skill-ticket` 1.3.0, dont la dimension D9 devient active ; référencé par `orchestrateur-c7e` 3.6.1, dont la dimension D12 reste réservée. Décision ratifiée avant la rédaction : `source.journal` facultatif, version mineure (Q1). Archive : `archives/SKILL-v1.0.0.md`.

**1.2.0** (2026-11-25) : jalon J3c du passage au troisième ordre (`EVOLUTION.md`, section 10), export des refus du binôme. Correspondance nouvelle, section 6.5 : la rubrique `acceptable` des livrables d'Agent2Dev (`agent2dev.livrable/1`) et des journaux de tests d'Agent2Test (`agent2test.journal-de-tests/1`) ; un refus devient une enveloppe `refus`, une dérogation une enveloppe `derogation`, un faux refus une décision, qui visent l'enveloppe du refus, avec les valeurs `amendee` et `refusee` ; l'invariant cité sort préfixé, dont le préfixe `SA` du socle de l'acceptable ; aucune enveloppe ne porte l'objet refusé ni le motif d'une réponse. Le type `refus` est produit ; `decision.vise` désigne aussi le refus auquel une réponse répond ; valeur ajoutée au sujet, `testeur`. Dimension SO4 étendue au binôme ; invariants inchangés, leur section devenue 6.6. Précisions : la date d'un refus ou d'une réponse est celle de sa rubrique ; les systèmes qui incluent le socle, et depuis quelle version ses invariants y sont en vigueur. Inclus par `generateur-skill-ticket` 1.4.2, `orchestrateur-c7e` 3.8.2 et `observatoire` 1.2.0, dont l'outil d'export du binôme applique la correspondance. Décisions ratifiées avant la rédaction : plan du jalon J3c, X1 à X3 et X5. Archive : `archives/SKILL-v1.1.0.md`.

**1.3.0** (2026-11-25) : jalon J3e du passage au troisième ordre (`EVOLUTION.md`, section 10), export des kits du binôme. Correspondance nouvelle, section 6.6 : la rubrique `kits` des livrables d'Agent2Dev et des journaux de tests d'Agent2Test ; la remise, la validation, l'application ou son échec, et le retour arrière d'un kit font chacun une enveloppe, motif `kit-dev` ou `kit-test`, reliées par l'ancre de nature `kit`, valeur ajoutée à sa liste fermée ; la validation vise l'enveloppe de la remise, valeur `retenue` ; un échec, une seule enveloppe ; aucun invariant, `cible` `instance`. Invariants inchangés, leur section devenue 6.7. Décisions ratifiées avant la rédaction : plan du jalon J3e, Y1 à Y3.

**1.4.0** (2026-11-25) : jalon J4 réduit du passage au troisième ordre (`EVOLUTION.md`, section 10), les signaux du deuxième couplage. Champ facultatif `mesure`, `{ nom, valeur }` : une mesure que définit une correspondance, son nom en minuscules et tirets, sa valeur un entier positif ou nul, calculé à la source ; la date d'une enveloppe pouvant être avancée pour garder le journal dans l'ordre du temps, une durée ne se déduit pas des dates. Règle de minimisation des mesures ajoutée, et SO3.INV-1 précisé : une mesure entière est un nombre, comme un numéro ; elle ne porte ni texte, ni référence, ni nom, et son sujet reste un rôle ; rien de la minimisation ne se relâche. Correspondance nouvelle, section 6.7 : la rubrique `points` des livrables d'Agent2Dev ; la présentation d'un point de validation, une observation de nature `presente`, et sa décision, qui la vise, avec la valeur `retenue`, `amendee` ou `refusee` et le délai de décision en secondes, motif `point-` suivi du point ; aucun invariant, `cible` `instance`. Invariants en section 6.8. Décisions ratifiées avant la rédaction : plan du jalon J4 réduit, Z1 à Z5. Archive : `archives/SKILL-v1.3.0.md`.

**1.5.0** (2026-11-26) : jalon J5b du passage au troisième ordre (`EVOLUTION.md`, section 10), la révision dans l'instance. Correspondance nouvelle, section 6.8 : la rubrique `revisions` des livrables d'Agent2Dev et des journaux de tests d'Agent2Test ; l'examen d'une version qui relâche la constitution, une observation `OC2`, `N3`, du sujet nouveau `observateur-externe`, de nature son avis ; chaque publication, une observation `OC2`, `humain`, du référent, de nature son sens, avec la mesure `relachements` ; motif `revision-constitution`, ancre nouvelle de nature `constitution`, `source.journal` l'empreinte salée de `grand-livre` ; ni contenu, ni entrées relâchées, ni preuves, ni modèle, ni réponse ne sortent. Exemples de la section 3.2 complétés. Invariants en section 6.9 ; aucun ne change. Décisions ratifiées avant la rédaction : plan du jalon J5b, V1 à V4. Archive : `archives/SKILL-v1.4.0.md`.

**1.6.0** (2026-11-29) : jalon J4b du passage au troisième ordre (`EVOLUTION.md`, section 10), la boucle du deuxième couplage. Correspondance nouvelle, section 6.9 : les campagnes de mesure de l'orchestrateur, exportées une fois closes, d'un bloc ; une évaluation donne une observation `OC2` par indicateur défini, de nature la condition, motif `valeur-q` ou `valeur-r`, au niveau `humain` sous le sujet nouveau `evaluateur` pour une personne, au niveau `N3` sous `observateur-externe` pour un modèle, avec la mesure `milliemes` ; le verdict d'un indicateur, une observation `OC2`, `N2`, de l'orchestrateur, de nature `observe`, `non-observe`, `contraire` ou `indecidable`, avec la mesure `paires-evaluees` et la `cible` `specification` ; `systeme` à la version de la méthode évaluée, ancre nouvelle de nature `campagne`, `source.journal` l'empreinte salée du nom de la campagne ; ni clé de ticket, ni paire, ni nom ou modèle d'évaluateur ne sortent. Exemples de la section 3.2 complétés. Invariants en section 6.10 ; aucun ne change. Décisions ratifiées avant la rédaction : plan du jalon J4b, B1 à B4. Archive : `archives/SKILL-v1.5.0.md`.

**1.7.0** (2026-11-29) : jalon J3f, l'acceptable de l'orchestrateur, première moitié de « l'acceptable partout ». Correspondance 6.4 étendue : le registre des écarts tient aussi les refus de la garde de l'orchestrateur, de décision `refus`, et les réponses d'un humain ; un refus devient une enveloppe `refus`, de nature sa garde, motif `refus-` suivi de la garde ; une dérogation une enveloppe `derogation`, un faux refus une décision, qui visent l'enveloppe du refus, avec les valeurs `amendee` et `refusee`, au sujet `referent` ; l'invariant cité sort préfixé, `cible` `specification`, et une règle du projet reste dans l'instance. Correspondance nouvelle, section 6.10 : le registre des kits de l'orchestrateur, `docs/c7e/registre-kits.md`, format `orchestrateur.kits/1` ; la remise, la validation, l'application ou son échec, et le retour arrière de son kit dev font chacun une enveloppe, motif `kit-dev`, reliées par l'ancre de nature `kit`. Aucune valeur ajoutée aux listes fermées. Invariants inchangés, leur section devenue 6.11. Décisions ratifiées avant la rédaction : plan du jalon J3f, G1 à G4. Archive : `archives/SKILL-v1.6.0.md`.

**1.8.0** (2026-11-30) : jalon J3g, l'acceptable du générateur, seconde moitié de « l'acceptable partout ». Correspondance 6.1 étendue : le champ d'observation d'un arbre de skills de ticket tient les refus de sa garde, les réponses du développeur et les étapes des kits dev et démo de son skill racine ; un refus devient une enveloppe `refus`, de nature sa garde, motif `refus-` suivi de la garde, l'invariant cité préfixé et `cible` `specification`, une règle du projet restant dans l'instance ; une dérogation une enveloppe `derogation`, un faux refus une décision, qui visent l'enveloppe du refus, avec les valeurs `amendee` et `refusee`, au sujet `developpeur` ; une étape de kit, motif `kit-dev` ou `kit-demo`, une enveloppe comme en section 6.10, reliée aux autres par l'ancre de nature `kit`. L'objet refusé, le nom, le motif, le chemin d'un kit et l'empreinte de son patch ne sortent pas. Aucune valeur ajoutée aux listes fermées. Invariants inchangés. Décisions ratifiées avant la rédaction : plan du jalon J3g, H1 à H7. Archive : `archives/SKILL-v1.7.0.md`.
<<<FIN socle-observation/SKILL.md>>>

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

<<<FICHIER modules/arbre/SKILL.md>>>
---
name: arbre
description: Arbre de tickets du générateur de skills de ticket (format d'un nœud en TOML, règles du référentiel sur chaque nœud, règles de la décomposition sur l'arbre, arbre des commits de la branche, plan et ordre de résolution, commandes de arbre.mjs). À lire avant de décomposer un ticket.
dimensions: [D1]
status: active
---

# Module `arbre` (D1)

Ce module fixe la forme d'un ticket décomposé et les règles qu'un arbre doit passer avant toute génération. Le modèle écrit les tickets ; `arbre.mjs` les vérifie et en tire le plan. Un arbre non conforme ne donne aucun skill (D2.INV-1).

## 1. Format d'un nœud

Un fichier TOML par nœud, dans un même dossier, `docs/demandes/<clé>/arbre/` pour un ticket réel. Chaque fichier suit le format de `ticket.toml` du module `referentiel` de l'orchestrateur, complété de trois éléments :

| Champ | Contenu |
|---|---|
| `reference` | identifiant unique du ticket ; la racine porte la clé Jira, un sous-ticket la clé suivie de son rang, `ABCDE-3620-1.2` |
| `parent` | référence du parent, une seule ; absent pour la racine |
| `depend_de` | références des tickets dont celui-ci attend la clôture ; ni un ancêtre, ni un descendant |
| `referentiel`, `meso_contrat`, `complements`, `meso_contrat_confirme`, `titre` | comme dans `ticket.toml` |
| `[ticket.demande]` | l'intention, la maquette et les dix-sept possibilités, chacune avec sa réponse, `oui`, `non` ou `inconnu`, et sa source |
| `[[ticket.criteres]]` | `id`, `enonce`, et `soutient` : les critères du parent direct que ce critère soutient, absent pour la racine |
| options par couche | sur les feuilles seulement : un nœud composé ne porte pas d'option, ses sous-tickets les portent |
| `[[ticket.scenarios]]` | sur la racine seulement, depuis 1.1.0 : `id` (`Snn`), `titre` et `prouve`, les critères de la racine que le scénario éprouve ; les scénarios de l'US, que le fichier Gherkin reprendra sous ces identifiants |
| `themes` et `[[ticket.commits]]` | sur les tâches seulement, depuis 1.1.0 : les thèmes de modification de la tâche, et ses commits planifiés, dans l'ordre, chacun avec `id` (`Kn`), `theme`, `scenario` facultatif et `resume` (section 4) |

Ce que le modèle écrit s'arrête là : la demande et ses sources, l'objectif, les critères et leurs soutiens, les options prises aux catalogues du référentiel. La composition sort de la règle de choix, appliquée à la demande ; le reste du skill est assemblé (module `assemblage`).

## 2. Règles sur chaque nœud

Les règles de la section `[validation]` du référentiel, sur chaque nœud (D1.INV-3) :

- demande complète, chaque possibilité sourcée ;
- aucune possibilité `inconnu` dont la réponse changerait la composition ;
- composition conforme à la règle de choix, principal et compléments, confirmée avant toute option ;
- options rattachées à un méso-contrat de la composition, permises par son empreinte, avec leurs paramètres et leurs catalogues ;
- couches requises du principal couvertes ; les méso-contrats transverses s'appliquent selon les couches que touche l'arbre.

## 3. Règles sur l'arbre

| Règle | Contenu | Invariant |
|---|---|---|
| A1 | références uniques ; chaque fichier porte une table `[ticket]` et une référence | D1.INV-1 |
| A2 | un seul parent, présent dans l'arbre | D1.INV-1 |
| A3 | une seule racine, chaque nœud relié à elle, sans cycle de parenté | D1.INV-1 |
| A4 | profondeur au plus égale au plafond : `--profondeur-max`, ou `[decomposition] profondeur_max` du référentiel, 3 par défaut | D1.INV-1 |
| A5 | dépendances vers des tickets présents, ni soi-même, ni un ancêtre, ni un descendant ; aucun cycle, ni entre dépendances, ni entre dépendances et clôtures | D1.INV-2 |
| A6 | chaque possibilité à oui d'un nœud composé est portée par au moins un de ses sous-tickets | D1.INV-3 |
| A7 | un sous-ticket ne met à oui aucune possibilité absente de son parent : sinon, retour à la qualification du parent | D1.INV-3 |
| A8 | critères uniques ; la racine ne soutient rien ; chaque critère d'un sous-ticket soutient un critère de son parent direct ; chaque critère d'un nœud composé est soutenu | D1.INV-4 |
| A9 | un nœud composé ne porte pas d'option ; ses couches requises sont couvertes par les options de ses feuilles | D1.INV-3 |

Une dépendance peut viser un ticket d'une autre branche : elle se vérifie indépendamment de l'arbre, et devient un préalable de la coordination du nœud composé qui la porte (module `assemblage`).

## 4. Arbre des commits

Depuis la 1.1.0, l'arbre est aussi le plan des commits du ticket, selon la composition récursive imbriquée (CRI) de la méthode C7E : un ticket, une US, une branche ; ses tâches, les feuilles de l'arbre, une session chacune ; leurs commits, un par scénario et par thème de modification. Le ticket et ses critères forment le niveau macro, la composition le niveau des méso-contrats, les tâches celui des méso-composants, les commits le niveau micro (module `apprentissage`).

Le découpage se propose automatiquement, puis se ratifie avec l'arbre. La racine déclare les scénarios de l'US ; `arbre.mjs proposer` donne, pour chaque tâche, les commits qui croisent ses scénarios, ceux qui éprouvent un critère de la racine que la tâche soutient par la chaîne de ses « soutient », avec ses thèmes : ceux qu'elle déclare dans `themes`, à défaut les couches que touchent ses options. Une évolution de schéma a son commit technique, sans scénario. Le modèle recopie la proposition dans le fichier de la tâche, l'ajuste à l'heuristique, un commit par scénario et par thème, et le développeur ratifie le tout.

Depuis la 1.1.1, un scénario peut dire les couches qu'il touche, `couches`, parmi `persistance`, `backend` et `frontend` : il ne se croise alors qu'avec les thèmes de ces couches, et les étiquettes de ces couches, `@back` ou `@front`, se vérifient dans le fichier Gherkin (module `documents-kits`). Un thème de couche qu'aucun scénario ne touche garde un commit à décrire ; un thème qui n'est pas une couche se croise avec tous les scénarios de la tâche. Pour ABCDE-3512, un seul ticket sur les trois couches, cinq scénarios qui disent leurs couches donnent sept commits proposés au lieu de seize.

| Règle | Contenu | Invariant |
|---|---|---|
| C1 | seule la racine déclare des scénarios ; dès qu'une tâche a un plan, elle déclare ceux de l'US ; chaque scénario a un identifiant `Snn` unique, un titre, éprouve au moins un critère de la racine, et, s'il dit ses couches, en donne une liste non vide, sans doublon, parmi celles du référentiel ; chaque critère de la racine est éprouvé par au moins un scénario | D1.INV-5 |
| C2 | chaque tâche a au moins un commit planifié ; un nœud composé n'a ni commit ni thèmes ; les thèmes d'une tâche, si elle en déclare, sont une liste non vide, en minuscules et tirets | D1.INV-5 |
| C3 | chaque commit porte un identifiant `Kn` unique dans sa tâche, un thème et un seul, en minuscules et tirets, un résumé, et au plus un scénario, déclaré par la racine et qui éprouve un critère que la tâche soutient ; un commit d'un thème de couche ne réalise qu'un scénario qui touche cette couche, quand le scénario dit ses couches ; un seul commit par scénario et par thème | D1.INV-5 |
| C4 | chaque scénario de l'US est réalisé par au moins un commit planifié | D1.INV-5 |

Un arbre sans scénario ni commit garde le plan d'avant la 1.1.0 : une tâche sans plan vaut un commit par slot. Des scénarios hors de la racine, ou des thèmes sur un nœud composé, sont des écarts même alors : rien ne les lirait. Sur la branche, un commit planifié peut se réaliser en plusieurs commits, un par slot (D4.INV-2), qui portent les mêmes lignes `Tâche`, `Scénario` et `Thème` ; les écarts entre le plan et la branche se relèvent à la clôture (module `apprentissage`), où seuls deux commits sur le même slot font un écart.

## 5. Plan et ordre de résolution

`arbre.mjs plan` présente l'arbre et l'ordre de résolution : un ticket vient après ceux dont il dépend, un nœud composé se clôt après ses sous-tickets (D1.INV-2). Pour l'arbre d'exemple ABCDE-3620 :

```text
ABCDE-3620 · M04 · 5 critères
├─ ABCDE-3620-1 · M04 · 5 critères
│  ├─ ABCDE-3620-1.1 · M02 · 2 critères
│  └─ ABCDE-3620-1.2 · M04 · 4 critères · dépend de ABCDE-3620-1.1
└─ ABCDE-3620-2 · M03 · 2 critères · dépend de ABCDE-3620-1.2

Ordre de résolution :
   1. ABCDE-3620-1.1  résoudre
   2. ABCDE-3620-1.2  résoudre
   3. ABCDE-3620-1    clore
   4. ABCDE-3620-2    résoudre
   5. ABCDE-3620      clore
```

Pour un arbre qui a un plan de commits, `plan` liste ensuite les commits de la branche, dans l'ordre de résolution des tâches, chacun avec sa tâche, son thème et son scénario. Le plan dit aussi qui ratifie : l'arbre sur sa racine, puis chaque feuille avant sa première action ; pour un ticket sans sous-ticket, le skill de ce ticket, avant sa première action (D3.INV-3).

## 6. Commandes

```bash
node <dépôt>/specs/generateur-skill-ticket/outils/arbre.mjs verifier <arbre> [--referentiel <chemin>] [--profondeur-max <n>]
node <dépôt>/specs/generateur-skill-ticket/outils/arbre.mjs plan <arbre> [--referentiel <chemin>] [--profondeur-max <n>]
node <dépôt>/specs/generateur-skill-ticket/outils/arbre.mjs proposer <arbre> [--referentiel <chemin>]
```

`verifier` donne chaque écart avec sa règle et son nœud, code 1 ; `plan` ne s'écrit que pour un arbre conforme ; `proposer` écrit sur la sortie, en TOML, les commits proposés pour chaque tâche, à recopier, et ne modifie aucun fichier. `outils/toml.mjs` lit le sous-ensemble de TOML 1.0 du référentiel et des tickets, sans dépendance.

## 7. Recette

| Invariant | Preuves |
|---|---|
| D1.INV-1 | `tests/arbre.test.mjs` : « P1 · écart rejeté » (deux parents, profondeur au-delà du plafond) ; « décomposition · écart rejeté » (parent absent de l'arbre, référence en double, plusieurs racines, cycle de parenté) ; « Composite : cinq nœuds sur trois niveaux, un seul parent chacun » |
| D1.INV-2 | `tests/arbre.test.mjs` : « P1 · écart rejeté » (cycle de dépendances, dépendance vers un ancêtre) ; « décomposition · écart rejeté » (dépendance vers un ticket absent, vers soi-même, vers un descendant, cycle entre dépendances et clôtures) ; « ordre de résolution : dépendances d'abord, clôture des nœuds composés après leurs sous-tickets » |
| D1.INV-3 | `tests/arbre.test.mjs` : « P1 · écart rejeté » (possibilité du parent portée par aucun sous-ticket, option hors de la composition) ; « décomposition · écart rejeté » (sous-ticket qui déborde de son parent, nœud composé qui porte une option, composition non conforme à la règle de choix, inconnue qui changerait la composition) ; `tests/referentiel.test.mjs` : « règle de choix » ; « option refusée » ; « exemple fil rouge du référentiel (7.1) : conforme » |
| D1.INV-4 | `tests/arbre.test.mjs` : « décomposition · écart rejeté » (critère du parent non soutenu, soutien d'un critère absent, soutien d'un critère qui n'est pas du parent, racine qui soutient un critère) |
| D1.INV-5 | `tests/arbre.test.mjs` : « arbre des commits : plan conforme, chaque scénario réalisé par un commit de sa tâche » ; « arbre des commits · écart rejeté » ; « arbre des commits : proposer croise les scénarios de chaque tâche et ses thèmes » ; « 1.1.1 : un scénario qui dit ses couches ne se croise qu'avec les thèmes de ces couches » ; « arbre des commits : un arbre sans scénario ni commit garde le plan d'avant la 1.1.0 » |
<<<FIN modules/arbre/SKILL.md>>>

<<<FICHIER modules/assemblage/SKILL.md>>>
---
name: assemblage
description: Assemblage et transmission des skills de ticket (fabrique abstraite et fabrique de la pile, Monteur, contenu d'un skill de ticket, boîte à outils de la racine, contrôle de l'héritage H1 à H6, transmission par bundle.mjs, provenance, commandes de generer.mjs). À lire avant de générer un arbre.
dimensions: [D2]
status: active
---

# Module `assemblage` (D2)

Pour chaque nœud de l'arbre vérifié, le Monteur assemble un skill avec les pièces que lui donne la fabrique de la pile, contrôle son héritage, puis l'écrit et en tire la transmission par `tools/bundle.mjs`, dont il vérifie l'aller-retour. Le générateur ne choisit rien : la composition et les options viennent du ticket, qualifié avant ; l'assemblage est du code sur des fichiers, déterministe, sans token consommé (D2.INV-1).

## 1. Fabrique et Monteur

| Composant | Rôle | Patron |
|---|---|---|
| `FabriqueSkillTicket` | la famille de fichiers d'un nœud : consigne, modules, recette, sous-tickets, agents, commande ; même squelette de consigne pour tous les nœuds, crochets selon la nature du nœud et selon la pile | Fabrique abstraite, Patron de méthode |
| `FabriqueJavaAngularPostgreSQL` | les crochets de la pile : référentiels Java et Angular, agents de couche, commandes de test ; seule fabrique concrète en 1.0.0 (point d'extension E1) | Fabrique concrète |
| `Monteur` | l'assemblage nœud par nœud : blocs du référentiel copiés, puis paramétrés ; contrôle de l'héritage ; écriture et transmission | Monteur, Prototype |

La fabrique abstraite seule ne produit rien : ses crochets restent à définir par une fabrique concrète.

## 2. Contenu d'un skill de ticket

Le skill du nœud `ABCDE-3620-1.2` s'appelle `ticket-abcde-3620-1-2`, la référence en minuscules et tirets, en version 1.0.0.

| Fichier | Contenu | Nœuds |
|---|---|---|
| `manifest.json` | identité ; place dans l'arbre (racine, parent, enfants, dépendances, dossier) ; provenance de chaque héritage (`ticket.herites`) ; générateur, fabrique et orchestrateur (`ticket.genere_par`) | tous |
| `SKILL.md` | la consigne, en patron de méthode : place dans l'arbre, objectif et critères, méso-contrats et options, démarrage, analyse ou coordination, ratification, transformation par slot ou clôture, remise, champ d'observation, invariants, fichiers | tous |
| `ticket.toml` | le ticket du nœud, recopié tel quel | tous |
| `modules/meso-contrats/` | méso-contrats de la composition et transverses, copiés du référentiel | tous |
| `modules/option-<couche>-<option>/` | option copiée du référentiel, puis paramétrée : instances du ticket, slots et étiquettes, preuves retenues et preuves sans objet selon les valeurs choisies | feuilles |
| `modules/recette/` | critères à prouver ; preuves des options, exigences des transverses, commandes de la pile pour une feuille ; preuve par agrégation pour un nœud composé | tous |
| `modules/sous-tickets/` | sous-arbre, ordre de résolution, préalables extérieurs, règles de coordination et de clôture | nœuds composés |
| `modules/methode/` | sections de l'orchestrateur, mot pour mot, selon la nature du nœud | tous |
| `modules/invariants/` | ce dont le skill hérite, les correspondances entre la fiche de l'orchestrateur et le skill, et les invariants de l'orchestrateur qui s'appliquent à la résolution d'un ticket, mot pour mot, sans ceux de sa campagne de mesure et de l'export de ses registres, ses dimensions D9 et D12, ni ceux de son acceptable, D13, que l'arbre remplace par sa garde (D10) | tous |
| `socle/SKILL.md` | socle back-front à la version qu'épingle l'orchestrateur | tous |
| `socle/couche-<couche>.md` | depuis 1.7.0, extrait du socle pour chaque couche touchée, ce qu'en applique son agent : la vue d'ensemble, puis SC3 pour la persistance, SC1 à SC7 pour le back et le front, mot pour mot ; ni le registre des dimensions, ni l'évolution, ni le journal du socle | feuilles |
| `references/java.md`, `references/angular.md` | référentiels de la pile des couches touchées | feuilles |
| `references/<pile>/cibles-invariants.md` | depuis 1.7.0, extrait de chaque référentiel, ses « Versions cibles » et ses « Invariants », mot pour mot : ce dont la feuille hérite, pour l'agent de la couche et son relecteur | feuilles |
| `projet/meso-contrats.md` | invariants du projet dans l'état où le skill a été produit ; au démarrage, comparés par empreinte à la copie du projet, qui fait foi et seule se lit ; depuis 1.7.0, chaque contexte n'en lit que ce qu'il applique, par la commande `sections` du script des invariants | tous |
| `agents/<skill>-<couche>.md` | un agent par couche touchée, au format des sous-agents de Gemini CLI 0.67.0 ; il porte sa part de la consigne, objectif, critères et composition, sans relire celle du nœud ; depuis 1.7.0, il lit les extraits de sa couche, et ses scénarios par la commande `scenarios` du script des documents | feuilles |
| `commandes/ticket/<nœud>.toml` | la commande Gemini CLI qui lance le skill dans une session | tous |
| boîte à outils de l'arbre | documents de la clé, kits, champ, vue et vue d'un nœud, scripts de contrôle, références et leurs extraits, sous-agents de rôle, observateurs, l'en-tête de celui d'ordre 3 nommant son modèle si la génération en nomme deux ; depuis 1.8.0, l'acceptable de l'arbre et sa garde, modules `acceptable` et `garde`, la garde, `outils/acceptable.mjs`, le noyau commun de l'orchestrateur, `outils/noyau.mjs`, et le socle de l'acceptable, `socle-acceptable/SKILL.md` ; depuis 1.9.0, la garde du dépôt de tickets de l'orchestrateur, `outils/depots.mjs` (modules `documents-kits`, `champ`, `vue`, `acceptable`, `exterieur`, `depot-tickets`) | racine |

Chaque skill cite, au début de sa consigne comme dans son manifeste, le générateur et sa version, sa fabrique, le référentiel et l'orchestrateur dont il est issu (D2.INV-4).

Depuis 1.7.0, chaque contexte charge ce qu'il applique ou ce qu'il juge, et rien d'autre (D7.INV-3) : les consignes citent l'extrait ou la commande de lecture, jamais le fichier entier quand une partie suffit. La copie entière reste dans le skill, sous le contrôle de l'héritage, pour qui en a besoin ; elle n'est plus chargée par défaut. Les extraits se tirent à la génération des sources, aux versions épinglées ; les documents vivants du projet, qui changent après elle, s'extraient à la demande depuis la copie du projet, qui fait foi.

## 3. Contrôle de l'héritage

| Règle | Contenu |
|---|---|
| H1 | la provenance déclarée est complète : méthode, invariants de l'orchestrateur, socle, invariants du projet ; pour une feuille, le référentiel de la pile de chaque couche touchée et, depuis 1.7.0, l'extrait du socle de chaque couche et celui de chaque référentiel ; pour la racine, toute la boîte à outils de l'arbre à la version du générateur qui l'a produit |
| H2 | chaque invariant de l'orchestrateur, à la version déclarée, figure mot pour mot dans `modules/invariants`, et leur nombre est celui déclaré ; depuis 1.6.0, sauf ceux des dimensions D9 et D12 de l'orchestrateur, sa campagne de mesure et l'export de ses registres, hors de la résolution d'un ticket, et, depuis 1.7.2, ceux de son acceptable, D13, que l'arbre remplace depuis 1.8.0 par sa garde (D10), et, depuis 1.8.2, ceux de son dépôt de tickets, D14, que l'arbre remplace depuis 1.9.0 par le dépôt de tickets du générateur (D12) |
| H3 | chaque section de méthode déclarée figure mot pour mot dans `modules/methode`, et chaque section d'un extrait, de la boîte à outils ou d'une feuille, dans son fichier |
| H4 | chaque copie a l'empreinte que déclare le manifeste, et elle est identique à sa source à la version épinglée, courante ou archivée ; un module de skill à la version de son skill ; un script tiré d'un bloc de code, à ce bloc ; un script du générateur, à sa version du dépôt ; depuis 1.8.0, le noyau commun, au module de l'orchestrateur du dépôt |
| H5 | chaque invariant cité par la consigne, les modules et les agents est défini par l'orchestrateur ou par le socle ; celui d'un autre skill se cite avec son nom, `agent-tdd-jira:D10.INV-1` |
| H6 | le ticket transmis est celui que nomme le manifeste |

Le Monteur applique ces règles avant d'écrire : un skill qui omet ou altère un invariant n'est pas écrit, ni aucun autre de l'arbre (D2.INV-2). `generer.mjs verifier` les applique à des transmissions, table d'intégrité comprise, contre les sources du dépôt. Un skill racine produit par le prototype reste vérifiable avec la boîte à outils de son lot ; un skill produit par le générateur exige la boîte de sa version, et une feuille produite avant 1.7.0 reste vérifiable sans ses extraits.

## 4. Transmission et reproductibilité

Chaque skill s'écrit dans `<sortie>/<skill>/` et sa transmission dans `<sortie>/transmissions/<skill>-1.0.0.md`, au format de `tools/bundle.mjs` : en-tête, fichiers délimités, table d'intégrité. La transmission se relit en redonnant exactement les fichiers du skill ; la même entrée redonne les mêmes fichiers, octet pour octet : rien n'est tiré au hasard ni daté, et des tickets en fins de ligne CRLF donnent les mêmes transmissions (D2.INV-3). `generer` ne remplace qu'un dossier qui contient déjà un skill de ticket généré (D2.INV-4).

Les transmissions attendues des deux arbres d'exemple sont versionnées dans `exemples/ABCDE-3620-skills/transmissions/` et `exemples/ABCDE-3512-skills/transmissions/`. Elles changent dès que change une source dont héritent les skills, ou la version du générateur : la recette le signale, et elles se régénèrent par `generer`.

## 5. Commandes

```bash
node <dépôt>/specs/generateur-skill-ticket/outils/generer.mjs generer <arbre> --sortie <dossier> [--referentiel <chemin>] [--invariants-projet <chemin>] [--profondeur-max <n>] [--fabrique <nom>]
node <dépôt>/specs/generateur-skill-ticket/outils/generer.mjs verifier <transmission.md | dossier>... [--invariants-projet <chemin>]
```

`generer` vérifie l'arbre (module `arbre`), construit les skills, contrôle leur héritage, puis les écrit ; rien n'est écrit au moindre écart.

## 6. Recette

| Invariant | Preuves |
|---|---|
| D2.INV-1 | `tests/generer.test.mjs` : « options copiées puis paramétrées : instances relues à l'identique, preuves selon les valeurs retenues » ; « un arbre non conforme ne donne aucun skill » ; « famille de fichiers : agents de couche pour les feuilles, sous-agents de rôle et observateurs sur la racine, coordination pour les nœuds composés, une commande par nœud » ; « fabrique abstraite : les crochets de la pile restent à définir par une fabrique concrète » ; « patron de méthode : même squelette de consigne pour tous les nœuds » ; « 1.0.1 : chaque agent de couche porte sa part de la consigne, objectif, critères et composition, sans relire celle de son nœud » |
| D2.INV-2 | `tests/generer.test.mjs` : « P3 : chaque transmission attendue passe le contrôle d'intégrité et d'héritage » ; « P3 : tous les invariants de l'orchestrateur, mot pour mot, dans chaque skill » ; « 1.6.0 : un skill de ticket ne recopie pas les invariants de la campagne de mesure ni de l'export de l'orchestrateur ; un skill produit avant 1.6.0, qui les recopie tous, reste vérifiable » ; « P3 : sections de la méthode, socle, référentiels de la pile et invariants du projet » ; « P1 : une fabrique qui omet un invariant ne produit rien » ; « P1 : une fabrique qui affaiblit un invariant ne produit rien » ; « P1, P3 : transmission rejetée » ; « 1.0.1 : chaque nœud compare le fichier d'invariants du projet par empreinte, avec le script du skill racine, et ne lit que la copie du projet » ; « 1.7.0 : une feuille et un skill racine produits en 1.6.0 restent vérifiables sans leurs extraits ; en 1.7.0, ils sont requis, mot pour mot » ; « 1.8.0 : un skill de ticket ne recopie toujours pas les invariants de l'acceptable de l'orchestrateur, sa dimension D13 : l'arbre applique D10 par sa garde, et son module des invariants le dit » |
| D2.INV-3 | `tests/generer.test.mjs` : « P2 : chaque transmission est celle attendue, octet pour octet » ; « P2 : chaque transmission se relit en redonnant exactement les fichiers du skill écrit » ; « P2 : la même entrée redonne les mêmes fichiers, sans rien tirer au hasard ni dater » ; « P2 : des tickets en fins de ligne CRLF donnent les mêmes transmissions » ; « transmission altérée sans recalculer sa table : empreinte fausse » |
| D2.INV-4 | `tests/generer.test.mjs` : « 1.0.0 : chaque skill cite generateur-skill-ticket et la version de son manifeste » ; « le Monteur n'écrase pas un dossier qui n'est pas un skill de ticket généré » ; « un manifeste sans provenance n'est pas un skill de ticket » |
<<<FIN modules/assemblage/SKILL.md>>>

<<<FICHIER modules/installation/SKILL.md>>>
---
name: installation
description: Installation d'un arbre de skills de ticket dans Gemini CLI et cycle de vie de ses nœuds (installer, liste, verifier, lancer, retirer, masquage à Git, une session par nœud, ratifications, contrat avec Gemini CLI 0.67.0, recette P4 sur le poste du développeur). À lire avant d'installer ou de lancer un arbre.
dimensions: [D3]
status: active
---

# Module `installation` (D3)

`installer-arbre.mjs` installe un arbre entier dans le workspace de Gemini CLI, depuis ses transmissions, le lance nœud par nœud, dit où en est chaque nœud, et le retire à la clôture. Il se lance depuis le projet, ou avec `--workspace <dossier>`.

## 1. Commandes

| Commande | Effet |
|---|---|
| `installer <dossier ou transmissions>` | vérifie chaque transmission (intégrité et héritage) et que l'ensemble forme un arbre complet ; installe les skills par `tools/installer.mjs` ; copie les agents dans `.gemini/agents/` et les commandes dans `.gemini/commands/ticket/` ; écrit le relevé et une copie des transmissions dans `.gemini/skill-ticket/<clé>/` ; masque le tout à Git. Rien n'est écrit au moindre écart ; un fichier modifié depuis l'installation, ou que l'installateur n'a pas écrit, n'est remplacé qu'avec `--forcer` (D3.INV-1) |
| `liste` | les arbres installés, et l'état de chaque nœud d'après le champ d'observation et les dossiers du ticket ; puis l'état du champ, et celui de la vue augmentée, avec la commande qui la régénère |
| `verifier [<clé>]` | fichiers installés intacts ; si Gemini CLI est là, ses skills découverts et activés, ses agents chargés sans erreur, un dossier non fiable signalé |
| `lancer <référence>` | ouvre Gemini CLI dans le workspace, en mode interactif, sur la phrase qui active le skill du nœud : `gemini -i "Active le skill …"`, précédé de `-m <modèle>` si le manifeste du skill nomme le modèle de la session (D3.INV-4, D11.INV-3) |
| `retirer <clé>` | archive les transmissions dans `docs/demandes/<clé>/skills/`, où elles se versionnent avec le ticket, puis retire skills, agents, commandes et relevé (D3.INV-2) ; avec `--sans-archive`, retire sans rien écrire |

Options : `--visible` pour ne rien masquer à Git ; `--forcer` ; `--essai` pour voir ce qui serait fait ; `--sans-archive` au retrait ; `--gemini <exécutable>`, ou la variable `SKILL_TICKET_GEMINI`, sinon `gemini`.

Depuis 1.9.0, le workspace est le dépôt de tickets de l'application : `installer` et `retirer` le vérifient d'abord, et s'arrêtent sans rien écrire sur un écart ; seul `retirer --sans-archive`, qui n'écrit rien, se lance aussi dans un dépôt de l'application, pour en sortir un arbre installé avant 1.9.0 (module `depot-tickets`, sections 2 et 5).

Tout ce que l'installation écrit est relevé, puis masqué dans l'exclusion locale de Git (`.git/info/exclude`), comme `tools/installer.mjs` masque les skills ; le retrait remet l'exclusion en l'état. Ni l'installation ni le retrait ne modifient un fichier suivi par Git (D3.INV-2). Une transmission seule s'installe aussi par `tools/installer.mjs`, mais sans ses agents ni sa commande.

## 2. Cycle de vie d'un nœud

Chaque nœud se traite dans sa propre session de Gemini CLI, avec son propre contexte, que le développeur lance par la commande du nœud ou par `lancer` ; aucun skill n'active celui d'un sous-ticket dans sa session (D3.INV-3). Les états se lisent dans les dossiers du ticket et dans le champ d'observation, que chaque nœud lit dans sa vue :

| Nœud | États |
|---|---|
| racine | documents à rédiger ; arbre à ratifier ; en cours, avec l'état des sous-tickets et le prochain nœud prêt et sa commande ; prêt à clore, puis kits ; clos |
| nœud composé | en cours ; prêt à clore ; clos |
| feuille | en attente de la ratification de l'arbre, ou d'un ticket dont elle dépend ; prêt ; analysé, à ratifier ; ratifié, en transformation ; clos |
| racine et feuille, sans sous-ticket | documents à rédiger ; prêt ; analysé, à ratifier ; ratifié, en transformation ; clos |

Une ratification se dépose dans le champ d'observation de l'arbre, par `champ.mjs deposer … retour --nature ratification` : objet `arbre <clé>` sur la racine, la référence de la feuille sur une feuille, la référence du ticket pour un ticket sans sous-ticket, qui n'a pas d'arbre à ratifier ; décision `ratifié` ou `non ratifié` ; la dernière décision sur un objet fait foi. Un nœud composé ne se ratifie pas : il coordonne. Aucun nœud ne modifie le projet avant sa ratification : le skill tient lieu de fiche (orchestrateur-c7e:D3.INV-1). Un nœud est clos quand son `remise.md` existe. Une feuille confie chaque couche à son agent par l'outil `invoke_agent`.

## 3. Contrat avec Gemini CLI

Vérifié avec Gemini CLI 0.67.0, sans modèle : lancé dans le workspace de confiance, `gemini skills list` découvre et active les skills de l'arbre ; Gemini CLI charge sans erreur ses agents, de couche, de rôle et d'observation, et refuse un agent au nom ou aux outils invalides ; dans un dossier non fiable, il ignore skills et agents. Le lancement ne passe ni `--skip-trust` ni un mode d'approbation automatique : la confiance du dossier et les approbations restent au développeur (D3.INV-4). Le workflow du générateur rejoue ce contrat sous Linux et sous Windows.

## 4. Recette P4 sur le poste du développeur

La présentation de l'arbre et l'attente de la ratification demandent un modèle : elles s'éprouvent dans Gemini CLI, sur le poste, à chaque ticket réel, avec l'arbre qu'il a produit. Les arbres d'exemple restent des tests de non-régression de la recette automatique (D8.INV-4) : le protocole ne s'y règle pas. Depuis le projet du ticket, marqué de confiance, aux étapes 5 et 6 du déroulé (`SKILL.md`, section 3) :

1. `node <dépôt>/specs/generateur-skill-ticket/outils/installer-arbre.mjs installer <travail>/transmissions`, où `<travail>` est le dossier de sortie de la génération.
2. `node <dépôt>/specs/generateur-skill-ticket/outils/installer-arbre.mjs verifier <clé>` : skills découverts et activés, agents chargés sans erreur.
3. `node <dépôt>/specs/generateur-skill-ticket/outils/installer-arbre.mjs lancer <clé>` ; Gemini CLI demande d'autoriser le skill à sa première activation. Attendu : le skill racine compare le fichier d'invariants du projet à celui de sa production et dit s'il est absent ou différent, fait rédiger les documents de la clé, puis présente l'arbre, les méso-contrats, l'ordre de résolution, les critères et la façon dont chacun est soutenu, et attend la ratification, sans modifier le projet.
4. Ratifier : le skill dépose la ratification dans `docs/demandes/<clé>/champ.jsonl` et indique la première tâche prête, avec sa commande.
5. `installer-arbre.mjs liste` : racine en cours, première tâche prête.

Pour un ticket sans sous-ticket, attendu à l'étape 3 : le skill fait rédiger les documents de la clé ; il analyse ensuite le ticket en lecture seule, puis présente le ticket, son méso-contrat, ses critères et son analyse, et attend la ratification avant toute modification ; ratifié, il la dépose sous la référence du ticket, et `liste` le montre « ratifié, en transformation ».

Un écart à l'attendu, une présentation incomplète ou une action avant la ratification, se note dans le relevé du ticket, à sa profondeur, cible `generateur`, avec sa preuve : `node <dépôt>/specs/generateur-skill-ticket/outils/apprentissage.mjs noter <clé> …` (module `apprentissage`). L'arbre reste installé, et le ticket se résout. Un essai sans ticket, dans un workspace jetable, se termine par `retirer <clé> --sans-archive`.

## 5. Recette

| Invariant | Preuves |
|---|---|
| D3.INV-1 | `tests/installation.test.mjs` : « un arbre incomplet ou une transmission altérée ne s'installe pas » ; « un agent modifié depuis l'installation n'est remplacé qu'avec --forcer » ; « un fichier étranger à la place d'une commande n'est pas écrasé » ; « installer deux fois : rien ne change, l'installation est intacte » ; « installer : cinq skills, neuf agents, cinq commandes, un relevé » |
| D3.INV-2 | `tests/installation.test.mjs` : « dépôt Git : tout est masqué, git status reste vide ; retirer remet l'exclusion locale en l'état » ; « dépôt Git, --visible : skills, agents, commandes et relevé apparaissent dans git status » ; « retirer : transmissions archivées dans le dossier du ticket, plus rien dans .gemini » ; `tests/bout-en-bout.test.mjs` : « le retrait archive les transmissions, qui se vérifient et se mesurent comme les versionnées » |
| D3.INV-3 | `tests/generer.test.mjs` : « ratification : l'arbre sur la racine, chaque feuille avant sa première action, rien sur un nœud intermédiaire » ; « cycle de vie : une session par nœud, ratification de l'arbre vérifiée, états de la racine » ; `tests/installation.test.mjs` : « liste : état de chaque nœud, des documents de la clé à la clôture, d'après le champ de l'arbre » ; `tests/bout-en-bout.test.mjs` : « second arbre : ABCDE-3512, un seul ticket, se vérifie, se génère à l'identique, s'installe, se ratifie sous sa référence » |
| D3.INV-4 | `tests/installation.test.mjs` : « lancer : Gemini CLI en mode interactif, sur la phrase qui active le skill du nœud, dans le workspace » ; « Gemini CLI réel : skills découverts et activés, agents chargés, dossier non fiable signalé » ; « usage incorrect : code de sortie 2 » |
<<<FIN modules/installation/SKILL.md>>>

<<<FICHIER modules/documents-kits/SKILL.md>>>
---
name: documents-kits
description: Documents de la clé Jira, sous-agents de rôle et kits d'un arbre de skills de ticket (boîte à outils du skill racine, rédacteur, analyste, relecteur et qualité, demande.json, us.md et fichier Gherkin, rattachement des critères, kits dev, test et démo, remise à Agent2Test, multi-dépôts depuis 1.9.0, scripts de contrôle). À lire pour suivre la racine d'un arbre installé.
dimensions: [D4]
status: active
---

# Module `documents-kits` (D4)

Le skill racine porte la boîte à outils de l'arbre : les documents de la clé Jira selon agent-tdd-jira, les kits dev, test et démo, les quatre sous-agents de rôle et leurs références, copiées des skills du dépôt à leur version épinglée, avec les scripts de contrôle. Les feuilles et les sous-agents lisent ces références dans le skill racine installé, `.gemini/skills/ticket-<clé>/` : rien n'est dupliqué d'un nœud à l'autre (D4.INV-3).

## 1. Boîte à outils de la racine

| Fichier du skill racine | Source | Usage |
|---|---|---|
| `references/agent-tdd-jira.md`, `references/agent-tdd-jira/{ingestion-jira,us-criteres,analyse-demande,cycle-tdd,tracabilite}.md` | agent-tdd-jira, point d'entrée et modules, en entier | agents de couche (`cycle-tdd`), kit test (`tracabilite`) ; les autres, pour qui en a besoin |
| `references/agent-tdd-jira/parcours-regles-invariants.md`, `references/agent-tdd-jira/{ingestion-jira,us-criteres,analyse-demande}-etapes.md` | depuis 1.7.0, agent-tdd-jira, point d'entrée § 2, § 7 et § 9, et étapes des modules : `ingestion-jira` § 2 à § 6, `us-criteres` § 1 à § 6, sans son script, `analyse-demande` § 2 à § 6 | rédacteur |
| `references/agent-tdd-jira/binome-agent2test.md` | agent-tdd-jira, module `binome-agent2test`, § 3 et § 4 | étiquettes du binôme, remise du plan |
| `references/agent2test/plan.md`, `references/agent2test/remise.md` | agent2test, modules `plan` § 2 et `echange` § 3 | jouabilité, formats `agent2test.remise/1` et, depuis 1.9.0, `agent2test.remise/2`, multi-dépôts |
| `references/analyse-projet.md`, `references/analyse-projet/cartographie.md` | analyse-projet, point d'entrée et module `cartographie` | analyste, pour la cartographie ; le point d'entrée, pour qui en a besoin |
| `references/analyse-projet/regles-invariants.md` | depuis 1.7.0, analyse-projet, point d'entrée § 7 et § 9 : règles globales et invariants | analyste |
| `references/java/revue.md`, `references/angular/revue.md` | java et angular, modules `revue` | relecteur, celui du référentiel de la couche qu'il relit |
| `references/sonarqube.md`, `references/sonarqube/examen-local.md` | sonarqube, point d'entrée et module `examen-local` | qualité, pour l'examen local ; le point d'entrée, pour qui en a besoin |
| `references/sonarqube/instance-regles-invariants.md` | depuis 1.7.0, sonarqube, point d'entrée § 3, § 8 et § 10 : instance ciblée, règles globales, jeton compris, et invariants | qualité |
| `outils/extraire-jira.mjs`, `outils/controler-criteres.mjs` | agent-tdd-jira, blocs de code de `ingestion-jira` § 3 et `us-criteres` § 7, à l'identique | extraction d'une capture MHTML, contrôle des US et des scénarios |
| `outils/verifier-documents.mjs`, `outils/verifier-kits.mjs`, `outils/champ.mjs`, `outils/vue.mjs`, `outils/invariants.mjs`, `outils/apprentissage.mjs` | le générateur, tels quels | contrôles des documents et des kits, et depuis 1.7.0 les scénarios d'un nœud ; champ d'observation, vue augmentée, comparaison du fichier d'invariants du projet à l'état de production de chaque skill, et depuis 1.7.0 ce qu'un contexte en applique ; apprentissage du ticket versé à sa clôture au registre du projet (module `apprentissage`) |
| `outils/acceptable.mjs` | depuis 1.8.0, le générateur, tel quel | garde de l'arbre : vérification de l'acceptable, confrontation des actions, réponses du développeur, kits dev et démo au contrat (module `acceptable`) |
| `outils/noyau.mjs` | depuis 1.8.0, l'orchestrateur 3.11.1, `outils/noyau.mjs`, à l'identique | noyau commun de l'acceptable, que la garde, le champ et le contrôle des kits importent |
| `outils/depots.mjs` | depuis 1.9.0, l'orchestrateur, `outils/depots.mjs`, à l'identique | garde du dépôt de tickets, que les outils de l'arbre qui écrivent et le contrôle des kits importent (module `depot-tickets`) |
| `socle-acceptable/SKILL.md` | depuis 1.8.0, `socle-acceptable`, à la version qu'inclut l'orchestrateur, en entier | le noyau, que seule la garde lit ; aucun contexte ne le charge |
| `outils/rattachement.json` | produit par la fabrique, `skill-ticket.rattachement/1` | critères de l'arbre rattachés aux critères de la clé, soutiens, énoncés, couches, images de l'objectif ; depuis 1.1.0, scénarios déclarés et plan des commits ; depuis 1.1.1, couches et étiquettes des scénarios qui les disent |

Chaque fichier de la boîte est identique à sa source à sa version épinglée, chaque extrait à ses sections, sous le contrôle de l'héritage (module `assemblage`, H3 et H4) ; un invariant d'un autre skill se cite avec son nom, `agent-tdd-jira:D10.INV-1`. Un skill racine exige la boîte de sa version : le script des invariants depuis la 1.0.1, celui de l'apprentissage depuis la 1.1.0, les extraits des références depuis la 1.7.0, la garde, le noyau commun et le socle de l'acceptable depuis la 1.8.0, la garde du dépôt de tickets depuis la 1.9.0. Chaque sous-agent de rôle lit l'extrait de ce qu'il applique ; le point d'entrée ou le module entier reste dans la boîte, sans plus être chargé par défaut (D7.INV-3).

Au démarrage, chaque nœud compare la copie du projet du fichier d'invariants à l'état sur lequel son skill a été produit, sans lire la copie du skill :

```bash
node .gemini/skills/ticket-<clé>/outils/invariants.mjs comparer <skill du nœud> [--projet docs/c7e/meso-contrats.md]
```

Copies identiques : code 0. Copie du projet absente, copie du skill altérée, ou copies différentes, avec les sections qui diffèrent et leurs lignes : code 1. Les sections où restent des valeurs ADAPTER sont signalées dans tous les cas. La copie du projet fait foi, et seule elle se lit ; absente, la copie du skill en tient lieu.

Depuis 1.7.0, chaque contexte n'en lit que ce qu'il applique :

```bash
node .gemini/skills/ticket-<clé>/outils/invariants.mjs sections [--couche <couche>]… [--registre] [--projet docs/c7e/meso-contrats.md]
```

La commande écrit l'en-tête de la copie du projet, les sections de chaque couche donnée, selon la numérotation du modèle de l'orchestrateur (persistance : § 1 ; back : § 2 et § 3 ; front : § 2 et § 4), les invariants transverses et les exclusions, § 5 et § 6, toujours, et, avec `--registre`, le modèle du registre des écarts, § 7. Une feuille lit ses couches et le registre ; un nœud composé ou la racine qui ne code pas, les transverses et le registre ; un agent de couche, sa couche, sans le registre, que tient sa session. Une copie qui n'a plus une section voulue se lit en entier, avec un avertissement. Copie du projet absente : code 1 ; usage incorrect : code 2.

Les scénarios d'une feuille et de ses agents se lisent de même, depuis le fichier Gherkin de la clé, qui fait foi :

```bash
node .gemini/skills/ticket-<clé>/outils/verifier-documents.mjs scenarios docs/demandes/<clé>/<clé>.feature --cas <@CA,…> --couches <@étiquette,…>
```

Elle écrit, mot pour mot, l'en-tête du fichier, sa fonctionnalité et son contexte, puis chaque scénario qui porte l'un des critères d'acceptation et l'une des étiquettes de couche donnés, étiquettes de la fonctionnalité et de sa règle comprises, avec ses commentaires et ses exemples ; une règle et son contexte, seulement si l'un de ses scénarios est retenu.

## 2. Sous-agents de rôle

| Sous-agent | Invoqué par | Méthode | Outils |
|---|---|---|---|
| `ticket-<clé>-redacteur` | la racine, avant la ratification de l'arbre ; depuis 1.8.0, à sa clôture | agent-tdd-jira : `demande.json`, `us.md`, fichier Gherkin ; le nettoyage des données de démonstration, `kits/demo/nettoyage.sql` | lecture et écriture, limitée à `docs/demandes/<clé>/` du dépôt de tickets, chaque écriture confrontée par la garde |
| `ticket-<clé>-analyste` | chaque feuille, à l'analyse | analyse-projet, module `cartographie` ; skill4appli s'il est installé | lecture seule |
| `ticket-<clé>-relecteur` | chaque feuille, avant le slot É6 | java ou angular en mode revue, celui de la couche relue, avec l'extrait du référentiel de la feuille | lecture seule |
| `ticket-<clé>-qualite` | chaque feuille, au slot É6 | sonarqube, module `examen-local` ; jeton par la seule variable `SONAR_TOKEN`, aucune écriture vers SonarQube sans validation explicite | lecture seule |

Chaque sous-agent travaille dans son propre contexte (D4.INV-3) ; depuis 1.8.0, le rédacteur et les agents de couche confrontent leurs actions à la garde de l'arbre (module `acceptable`). Les agents de couche des feuilles réalisent leurs scénarios en cycle TDD d'agent-tdd-jira : les scénarios du fichier Gherkin qui portent l'un des critères d'acceptation de la feuille et l'étiquette de sa couche, que leur donne la commande `scenarios` depuis 1.7.0, un à un, test étiqueté d'abord, accepté par le développeur avant le suivant, commité `<CLÉ> Snn : [É<n>-<DOMAINE>] …`, depuis 1.9.0 dans le dépôt de l'application de sa couche, avec la ligne `Tâche : <référence>` dans le corps, et, pour un arbre qui a un plan de commits, les lignes `Scénario` et `Thème` du commit planifié qu'il réalise.

## 3. Documents de la clé

Le k-ième critère de la racine devient `<CLÉ>-CAkk`, repris mot pour mot ; chaque critère d'un sous-ticket se rattache aux critères de la clé par la chaîne de ses soutiens, et se prouve par leurs scénarios, de sa couche pour une feuille (D4.INV-1). Un critère de la racine jugé non vérifiable remonte au développeur, sans reformulation par le rédacteur. Chaque scénario que déclare l'arbre est dans le fichier Gherkin, sous son identifiant et son titre, avec les critères qu'il éprouve et, depuis la 1.1.1, avec l'étiquette de chaque couche qu'il touche quand l'arbre les dit : `@back` pour la persistance et le backend, `@front` pour le frontend.

Déroulé à la racine : le rédacteur écrit les trois documents, aux statuts « à valider » ; `controler-criteres.mjs` et `verifier-documents.mjs` passent sans écart ; l'arbre se présente avec eux, et sa ratification tient lieu de validation des documents ; les statuts passent à « validé », les contrôles repassent, la ratification se dépose dans le champ, puis les documents se commitent seuls sur la branche de l'arbre, au dépôt de tickets depuis 1.9.0 : `<CLÉ> : [É6-C7E] docs(demande): US, critères d'acceptation et scénarios ratifiés`. Sans capture MHTML, `demande.json` part du ticket racine, avec la limite « capture MHTML absente ».

```bash
node .gemini/skills/ticket-<clé>/outils/verifier-documents.mjs docs/demandes/<clé> --rattachement .gemini/skills/ticket-<clé>/outils/rattachement.json
```

## 4. Kits

À la clôture, la racine relève les contributions aux kits dans la remise de chaque feuille, puis écrit dans `docs/demandes/<clé>/kits/` trois manifestes fermés, `skill-ticket.kit/1`, chaque fichier cité avec son empreinte sha256 (D4.INV-2) :

| Kit | Contenu |
|---|---|
| dev, `dev.json` | branche, commits dans l'ordre de l'historique (empreinte, sous-ticket, titre et, depuis 1.9.0, `depot`, le dépôt de l'application d'un commit du livrable), remise de chaque nœud, chemin de la remise à Agent2Test |
| test, `test.json` | plan (`us.md`, fichier Gherkin), `demande.json`, tests et scénarios qu'ils portent, matrice de traçabilité, ouverture de la campagne d'Agent2Test |
| démo, `demo.json` | parcours tiré des scénarios `@front` d'un critère validé, données et commandes de lancement ; par scénario du parcours, l'image de l'objectif ou `null`, et, depuis 1.8.0, `capture` à `null` : la capture se prend sur la démo, après l'application du kit démo ; avant 1.8.0, la capture de l'écran livré par la feuille front |

La remise se rédige en dernier, avec la prévision de jouabilité du module `plan` d'Agent2Test : depuis 1.9.0, au format `agent2test.remise/2`, le dépôt de tickets à son commit, celui des documents de la clé, et chaque dépôt de l'application que nomme `docs/c7e/depots.json`, une fois, au dernier commit de son kit dev, ou à sa tête s'il n'en a pas, avec la plage de changements de ceux que le ticket touche, et d'eux seuls (module `depot-tickets`, section 4) ; avant 1.9.0, au format `agent2test.remise/1`, au commit de tête de la branche. Les kits, comme le champ d'observation, ne se commitent pas avant la campagne, pour que le commit remis reste la tête de la branche. Le contrôle des kits précède aussi la clôture d'apprentissage, qui suit l'ouverture de la campagne : elle modifie le registre du projet, un fichier suivi, qui rendrait la remise périmée (module `apprentissage`, section 2).

```bash
node .gemini/skills/ticket-<clé>/outils/verifier-kits.mjs docs/demandes/<clé> --rattachement .gemini/skills/ticket-<clé>/outils/rattachement.json --depot
```

Depuis 1.8.0, ces trois manifestes sont les recensements de ce que l'arbre a produit : les kits dev et démo s'en tirent ensuite au contrat du socle de l'acceptable, chacun un patch et son manifeste `socle-acceptable.kit/1` (module `acceptable`, section 3), et le kit test reste celui d'Agent2Test. Pour un arbre produit en 1.8.0 ou après, que dit le manifeste du skill racine, le script contrôle alors aussi les deux manifestes au contrat, l'empreinte de leur patch et le noyau inclus ; avec `--recensements`, il ne contrôle que les recensements et la remise, avant la remise des kits au contrat, que le contrôle suivant, sans cette option, vérifie avec eux. Le script porte aussi le contrôle de la comparaison de la démo, au schéma fermé `skill-ticket.demo/1`, que `champ.mjs relever-demo` applique avant de la relever.

Avec `--depot`, le contrôle se fait aussi dans le dépôt, depuis 1.9.0 dans chacun : chaque commit dans le sien, le dépôt de tickets pour un commit du domaine C7E, le dépôt de l'application qu'il nomme pour un commit du livrable, et la remise contre leurs têtes ; branche, commits, ligne `Tâche` de chaque commit de tâche (`Sous-ticket` pour un arbre produit avant la 1.1.0), ligne `Scénario` égale au scénario du titre, tête, aucun fichier suivi modifié. Depuis la 1.1.0, chaque commit d'un arbre qui a un plan porte aussi les lignes `Scénario` et `Thème` de son commit planifié (module `arbre`, section 4).

## 5. Projet d'exemple résolu

`exemples/ABCDE-3620-resolution/` est un projet réduit tel que l'arbre ABCDE-3620 le laisse à sa clôture : documents de la clé, remises, matrice, parcours, données, kits et remise à Agent2Test ; depuis 1.9.0, en trois dépôts côte à côte, le dépôt de tickets, `tickets/`, qui nomme les deux autres dans son `docs/c7e/depots.json`, et les dépôts de l'application, `back/` et `front/`, qui ne portent que le livrable, avec un kit dev chacun, `dev-001-back` et `dev-002-front`, et la remise `agent2test.remise/2` ; depuis 1.8.0, son fichier d'invariants, le nettoyage des données de démonstration, les kits dev et démo au contrat, patchs et manifestes, que la recette recalcule à l'octet près, et la comparaison de la démo, avec les captures prises sur la démo. Ses fichiers de code et de test entrent chacun une fois dans l'historique, que la recette reconstruit à l'identique dans des dépôts Git temporaires, chaque commit dans le sien. La recette contrôle ce projet avec les copies des scripts que livre la transmission du skill racine, puis des altérations. La rédaction des documents et l'assemblage des kits par le modèle s'essaient sur le poste, comme la recette P4 (module `installation`).

## 6. Recette

| Invariant | Preuves |
|---|---|
| D4.INV-1 | `tests/documents-kits.test.mjs` : « P8 : les documents de l'exemple passent controler-criteres et verifier-documents, livrés par le skill racine » ; « P8 : écart relevé » ; « P8 : une image de l'objectif d'une feuille doit figurer parmi les pièces de demande.json » ; « P8 : chaque scénario que déclare l'arbre est dans le fichier Gherkin, sous son titre et avec ses critères » ; `tests/generer.test.mjs` : « 1.1.0 : le rattachement porte les scénarios déclarés et le plan ; le module documents les impose au rédacteur » ; « 1.1.1 : un scénario qui dit ses couches les porte au rattachement, avec leurs étiquettes, et dans la table du module documents » ; `tests/generer.test.mjs` : « lot 4 : rattachement des critères de l'arbre aux critères d'acceptation de la clé » ; `tests/bout-en-bout.test.mjs` : « les contrôles des consignes passent sur la résolution, avec les scripts du skill racine installé » |
| D4.INV-2 | `tests/acceptable.test.mjs` : « P15 : la comparaison suit le recensement démo » ; `tests/documents-kits.test.mjs` : « P9 : les kits de l'exemple sont complets et vérifiés, et la remise est conforme » ; « P9 : l'historique se reconstruit à l'identique, et le kit dev s'y vérifie avec --depot » ; « P9 : écart relevé » ; « P9 : chaque image de l'objectif figure au recensement démo, à un scénario du parcours » ; « P9, depuis 1.8.0 : les recensements et la remise se contrôlent seuls, avant les kits dev et démo au contrat, que le contrôle suivant exige, un kit dev par dépôt de l'application depuis 1.9.0 » ; « P9, depuis 1.9.0 : avec --depot, chaque dépôt de la remise à la tête qu'elle nomme ; un commit cherché dans un autre dépôt que le sien est relevé » ; « P9 : prévision de jouabilité selon les règles du module plan d'Agent2Test » ; « P9 : avec --depot, un commit de tâche sans la ligne « Tâche » est relevé » ; « P9 : avec --depot, la ligne « Tâche » vaut celle d'avant la 1.1.0, et la ligne « Scénario » est celle du titre » ; `tests/generer.test.mjs` : « 1.1.0 : la consigne et les agents d'une tâche portent son plan de commits et les lignes Tâche, Scénario et Thème » |
| D4.INV-3 | `tests/generer.test.mjs` : « lot 4 : la racine porte la boîte à outils, chaque fichier identique à sa source à sa version épinglée » ; « lot 4 : sous-agents de rôle en lecture seule, sauf le rédacteur ; références lues dans le skill racine installé » ; « lot 4 : transmission de la racine rejetée » ; « 1.0.1 : la racine fait rédiger les documents de la clé par le sous-agent rédacteur, nommé comme son agent » ; « 1.0.1 : un skill racine produit en 1.0.0 reste vérifiable sans le script des invariants ; en 1.0.1, le script est requis » ; « 1.1.0 : un skill racine produit en 1.0.1 reste vérifiable sans le script d'apprentissage ; en 1.1.0, le script est requis » ; « 1.8.0 : le module garde pour les nœuds et les agents qui agissent, recopié du module acceptable ; le module acceptable entier pour la racine ; la boîte à outils porte la garde, le noyau commun identique à celui de l'orchestrateur et le socle de l'acceptable » ; `tests/invariants.test.mjs` : « invariants : copies identiques, code 0 ; seule la copie du projet est à lire, et les valeurs ADAPTER restées sont signalées » ; « invariants : une copie du projet en fins de ligne CRLF reste identique » ; « invariants : copie du projet différente, code 1, avec les sections qui diffèrent et leurs lignes » ; « invariants : copie du projet absente, code 1, avec la copie du skill qui en tient lieu » ; « invariants : copie du skill altérée, code 1, avant toute comparaison » ; « invariants : ligne de commande, depuis la racine du projet ; codes de sortie » ; « 1.7.0 : sections d'une couche, transverses toujours, modèle du registre pour une session ; mot pour mot, dans l'ordre du fichier » ; « 1.7.0 : une copie du projet qui n'a plus une section du modèle se lit en entier, avec un avertissement » ; « 1.7.0 : sections en ligne de commande, depuis la racine du projet ; codes de sortie » ; `tests/documents-kits.test.mjs` : « 1.7.0 : les scénarios d'une feuille et de son agent, mot pour mot, avec l'en-tête et le contexte du fichier, et rien d'autre » ; « 1.7.0 : règles, contexte d'une règle, exemples, étiquettes héritées et scénarios sans ligne vide entre eux » ; « 1.7.0 : scenarios en ligne de commande ; codes de sortie » ; `tests/bout-en-bout.test.mjs` : « 1.0.1 : dans le workspace d'ABCDE-3512, la comparaison des invariants de la consigne dit la copie du projet absente, identique, puis différente » |
<<<FIN modules/documents-kits/SKILL.md>>>

<<<FICHIER modules/champ/SKILL.md>>>
---
name: champ
description: Champ d'observation d'un arbre de skills de ticket (enregistrements en ajout seul et chaînés, schéma fermé skill-ticket.observation/1, ordres d'observation 1, 2 et 3, escalade, menaces propagées jusqu'aux critères d'acceptation, désaccords au registre des écarts, commandes de champ.mjs). À lire pour suivre ou observer un arbre installé.
dimensions: [D5]
status: active
---

# Module `champ` (D5)

Chaque niveau de l'arbre dépose ce qu'il fait et ce qu'il observe dans un champ partagé, `docs/demandes/<clé>/champ.jsonl` ; tous le lisent, personne ne le réécrit. Le ticket n'est jamais réécrit par ceux qui l'observent : c'est l'état du champ qui évolue. Les niveaux ne se parlent que par lui (Médiateur). `champ.mjs`, livré tel quel dans le skill racine, est le seul à l'écrire (D5.INV-1).

## 1. Commandes

| Commande | Effet |
|---|---|
| `deposer <dossier> <type> --noeud … --auteur … [options]` | contrôle le champ existant, puis l'enregistrement contre le schéma fermé et les règles du champ ; l'ajoute avec son numéro, sa date en UTC et l'empreinte de la ligne précédente ; met à jour `champ.tete` ; inscrit d'office l'écart d'un désaccord, au champ et au registre des écarts ; depuis 1.9.0, vérifie d'abord le dépôt de tickets, et un écart arrête le dépôt (module `depot-tickets`) ; dans un arbre qui nomme deux modèles, inscrit à une observation d'ordre 3 le modèle de son observateur (module `exterieur`) ; annonce les observations que le dépôt fait attendre. Un dépôt refusé n'écrit rien |
| `verifier <dossier>` | schéma, numéros, dates non décroissantes, forme canonique de chaque ligne, chaîne d'empreintes et tête, désaccords inscrits, écarts présents au registre des écarts |
| `etat <dossier> [--json]` | ratifications, état de chaque critère de l'arbre, désaccords, observations attendues, motifs en veille ; dans un arbre qui nomme deux modèles, celui sur lequel juge l'ordre 3 |
| `relever-demo <dossier> --noeud <racine> --auteur <nom>` | depuis 1.8.0, la comparaison de la démo, `kits/demo/comparaison.json`, contrôlée au schéma fermé `skill-ticket.demo/1` et contre le recensement démo, relevée par la racine : une observation d'ordre 1 par scénario du parcours, preuve `rapport`, une fois par comparaison, après l'application déclarée de son kit démo et avant son retour arrière (module `acceptable`) |

Depuis la racine du projet : `node .gemini/skills/ticket-<clé>/outils/champ.mjs <commande> docs/demandes/<clé> …`. Le skill racine porte deux modules du champ : `champ`, entier, que lisent la racine et les observateurs, et `champ-depot`, court, que lisent les autres nœuds et les agents de couche, avec leurs dépôts et la suite qu'ils donnent aux attentes du champ. Le script lit les critères de l'arbre dans le rattachement du skill racine installé, sans le modèle de l'arbre ; un verrou de fichier sérialise les dépôts de deux sessions.

## 2. Enregistrements

| Type | Contenu | Déposé par |
|---|---|---|
| `action` | proposition au développeur, avec ses options, ou réalisation qu'il peut corriger, sur une ancre : `noeud`, `critere`, `ca`, `scenario`, `fichier`, `commit`, `contrat`, `option` | l'agent ou le skill qui agit |
| `retour` | choix parmi les options d'une proposition, ou décision sur une proposition d'ordre 2 ; correction, qui vise une action et porte un motif ; ratification | le skill du nœud, au nom du développeur |
| `observation` | ordre 1 : conforme ou écart sur une ancre ; ordre 2 : proposition d'adaptation de la méthode, ou conforme ; ordre 3 : proposition fondée ou infondée, veille d'un motif, bilan de clôture ; toujours avec sa preuve, `test`, `commande`, `commit`, `fichier`, `enregistrements` ou `rapport`, et son coût s'il est connu ; à l'ordre 3, dans un arbre qui nomme deux modèles, le modèle de l'observateur, que le script inscrit seul | agents et skills à l'ordre 1, observateurs de l'arbre aux ordres 2 et 3 |
| `ecart` | écart à un invariant, ou désaccord entre nœuds, avec sa ligne au registre des écarts | le skill qui le constate ; le script pour un désaccord |
| `refus` | depuis 1.8.0, une action refusée par la garde avant son exécution : la garde, l'objet, les règles citées, celles du noyau en tête, sur l'ancre du nœud qui agit ; un `retour` de nature `derogation` ou `faux-refus` y répond, une fois, au nom du développeur | la garde, `acceptable.mjs` (module `acceptable`) |
| `kit` | depuis 1.8.0, une étape d'un kit dev ou démo de la racine, remis, validé, appliqué, échec ou retour arrière, avec son manifeste, l'empreinte de son patch et, pour une étape du développeur, son nom ; les étapes suivent leur ordre | la garde : la remise à la clôture, les autres étapes sur la commande du développeur |

Toute observation porte sa preuve ; une correction vise une action antérieure et porte un motif, en minuscules et tirets, choisi par le skill qui la dépose ; seul l'observateur de l'arbre observe à l'ordre 2, et seulement sur des corrections répétées (D5.INV-2). La référence d'une auto-observation est un retour du développeur ou une preuve, jamais l'auto-évaluation seule.

## 3. Escalade

| Déclencheur, décidé par le script | Attente | Suite, formulée par un sous-agent ou le développeur |
|---|---|---|
| deux corrections au même motif, dans l'arbre, sans observation d'ordre 2 qui les couvre | ordre 2 | `ticket-<clé>-observateur-2` propose une adaptation de la méthode, ou conclut conforme ; jamais une action sur le code |
| une proposition d'ordre 2 non examinée | ordre 3 | `ticket-<clé>-observateur-3`, sur son propre modèle si l'arbre en nomme un, la juge fondée ou infondée, d'après ses preuves et son effet sur la décision |
| une proposition examinée, non décidée | développeur | il la retient, et elle s'inscrit au registre des concepts comme entrée `proposed`, par le skill du nœud, commitée à part ; ou il la refuse |
| deux propositions refusées sur un motif, sans proposition retenue depuis | veille | l'observateur d'ordre 3 met le motif en veille : l'ordre 2 ne s'y éveille plus |

L'ordre d'observation ne dépasse pas 3 ; le développeur est au-dessus (D5.INV-3). Un écart se traite au niveau le plus bas qui le peut (Chaîne de responsabilité). Les observateurs n'ont aucun outil d'écriture : leur seule écriture passe par `champ.mjs`. À la clôture, la racine fait faire le bilan d'ordre 3 si l'ordre 2 a proposé.

## 4. État des critères

Un critère est en écart si le dernier verdict d'ordre 1 d'un nœud sur lui est un écart ; menacé si un critère qui le soutient est en écart ou menacé, de proche en proche, jusqu'au critère d'acceptation de la clé ; prouvé par un verdict conforme ou par tous ses soutiens ; à prouver sinon. Un visiteur parcourt les critères de l'arbre, chacun atteint après ceux qui le soutiennent. Un rouge du cycle TDD n'est pas un écart. Deux nœuds dont les derniers verdicts d'ordre 1 sur une même ancre sont contraires sont en désaccord : le script l'inscrit au champ et au registre des écarts du projet, décision au développeur ; une observation qui départage les nœuds le lève dans l'état, la ligne du registre reste (D5.INV-4).

Chaque consigne lit l'état du champ à chaque lancement, dans sa vue (module `vue`), après la vérification des invariants du projet : la ratification s'y vérifie, les critères menacés ou en écart et les observations attendues s'y traitent. La racine reporte l'état final du champ dans sa remise. Le champ ne se commite pas avant la campagne d'Agent2Test.

## 5. Intégrité

`champ.tete` garde l'empreinte de la dernière ligne. Une ligne réécrite, insérée ou supprimée, une ligne non canonique, une tête absente ou un écart absent du registre sont relevés, et un champ altéré refuse tout dépôt (D5.INV-1). Les dates sont en UTC, jamais antérieures à la précédente.

## 6. Recette

La recette rejoue deux scénarios de retours simulés, dépôt par dépôt, à dates fixées : `essai`, dans `exemples/ABCDE-3620-champ/`, et `resolution`, dans le projet résolu, qui gagne en 1.8.0 la clôture de l'acceptable : un refus de la racine, les kits dev et démo, leurs étapes, la démo relevée et le kit démo défait. Le même scénario redonne le même champ, octet pour octet.

| Invariant | Preuves |
|---|---|
| D5.INV-1 | `tests/champ.test.mjs` : « P5 : le scénario d'essai redonne le champ, la tête, le registre et l'état de l'exemple, octet pour octet » ; « ajout seul : champ altéré relevé » ; « ajout seul : tête absente, écart absent du registre » ; « schéma fermé : une date antérieure au dernier enregistrement est refusée ; le dossier porte la clé » ; « schéma fermé, depuis 1.8.0 : dépôt refusé » ; « schéma fermé, depuis 1.8.0 : une réponse par refus, au nœud du refus ; aucune dérogation à une règle du dépôt ; les étapes d'un kit dans leur ordre » ; « le champ du projet résolu prouve chaque critère d'acceptation, sans désaccord ni attente » |
| D5.INV-2 | `tests/champ.test.mjs` : « schéma fermé : dépôt refusé » (correction sans motif ou qui ne vise pas une action antérieure, observation d'ordre 2 d'un autre agent ou sur une seule correction, preuve de nature inconnue) ; `tests/generer.test.mjs` : « lot 5 : la racine porte le champ d'observation, son script identique à sa source, et ses observateurs » ; « 1.0.1 : le module champ-depot pour les nœuds et les agents de couche, le module champ entier pour la racine et les observateurs » |
| D5.INV-3 | `tests/champ.test.mjs` : « P5 : une correction répétée fait attendre une proposition d'ordre 2, à la deuxième correction » ; « P5 : la proposition d'ordre 2 attend l'examen de l'ordre 3, puis la décision du développeur » ; « P5 : deux propositions refusées mettent le motif en veille ; l'ordre 2 ne s'y éveille plus » |
| D5.INV-4 | `tests/champ.test.mjs` : « P5 : un écart dans un sous-ticket menace le critère du parent qu'il soutient, jusqu'au critère d'acceptation » ; « P5 : un désaccord entre nœuds va au registre des écarts, décision laissée au développeur » ; « Visiteur : chaque critère de l'arbre accepte un visiteur, qui l'atteint après les critères qui le soutiennent » ; « le champ du projet résolu prouve chaque critère d'acceptation, sans désaccord ni attente » |
<<<FIN modules/champ/SKILL.md>>>

<<<FICHIER modules/vue/SKILL.md>>>
---
name: vue
description: Vue augmentée d'un arbre de skills de ticket (ancres du ticket et ancres nées du champ, piles, quatre calques posés sans toucher à l'état, états et marques, rangement par critère d'acceptation, page vue.html accessible et autonome, vue d'un nœud, fraîcheur, commandes de vue.mjs). À lire pour voir un arbre installé tel que le champ l'augmente.
dimensions: [D6]
status: active
---

# Module `vue` (D6)

Chaque niveau voit le ticket augmenté des observations des autres niveaux. Le ticket n'est jamais réécrit : ses ancres restent celles de ses documents, et les calques posés sur elles changent avec le champ. `vue.mjs`, livré tel quel dans le skill racine à côté de `champ.mjs`, tire la vue du champ et des documents de la clé ; elle ne s'écrit ni ne se corrige à la main (D6.INV-1).

## 1. Commandes

| Commande | Effet |
|---|---|
| `generer <dossier>` | écrit `vue.html`, pour le développeur, et `vue.md`, pour les agents, dans le dossier de la clé ; un champ altéré ne donne pas de vue, et rien n'est écrit ; depuis 1.9.0, le dépôt de tickets se vérifie d'abord, et un écart arrête l'écriture (module `depot-tickets`) |
| `generer <dossier> --noeud <référence>` | écrit sur la sortie la vue de ce nœud, en Markdown, sans rien écrire : ses critères avec ceux qui les soutiennent, les scénarios qui les prouvent, son nœud, les autres ancres où il a déposé, avec ce que les autres niveaux y ont mis ; la vue du nœud racine est la vue entière ; elle se lit même avant le premier dépôt |
| `generer <dossier> --json` | le modèle de la vue, `skill-ticket.vue/1` : ancres, états, marques, calques, rangement, à traiter |
| `verifier <dossier>` | les vues écrites sont-elles à jour, périmées (tirées d'un champ plus court), modifiées ou absentes ? |

Depuis la racine du projet : `node .gemini/skills/ticket-<clé>/outils/vue.mjs <commande> docs/demandes/<clé> …`. Chaque nœud lit sa vue à son lancement, les observateurs la vue entière ; la racine la présente à la ratification de l'arbre et à la clôture, et la cite dans sa remise. La vue ne se commite pas. Depuis 1.7.0, la session d'un nœud autre que la racine, qui lit sa vue sans l'écrire, a son module, `vue-noeud`, sur le skill racine : les états et les marques, et les commandes du module `vue`, mot pour mot ; la racine et les observateurs, qui en jugent, lisent le module `vue` entier (D7.INV-3).

## 2. Ancres, piles et calques

Les ancres du ticket : critères d'acceptation de `us.md`, critères des nœuds, avec les énoncés que porte le rattachement, scénarios du fichier Gherkin, nœuds ; puis les ancres nées du champ, fichier, commit, contrat, option. La pile d'une ancre est ce qui l'atteint, directement, ou par ce qu'il vise ou observe ; une ratification atteint son nœud ; depuis 1.8.0, un refus de la garde atteint l'ancre de son nœud, la réponse du développeur celle du refus qu'elle vise, et une étape de kit le nœud racine (D6.INV-2).

Quatre calques se posent sur l'ancre, dans l'ordre des ordres : ordre 1, ordre 2, ordre 3, humain (Décorateur) ; un refus et la remise d'un kit vont à l'ordre 1, une réponse à un refus, une validation et une déclaration d'un kit au calque humain. Masquer un calque ne change pas l'état de l'ancre. L'état résume la pile : pour un critère, celui que lui donne le champ ; pour une autre ancre observée, en désaccord, en écart, conforme ou non observée ; pour un scénario, à réaliser, réalisé ou à reprendre ; pour un nœud, ratifié, non ratifié ou à ratifier. Des marques signalent les observations attendues et les motifs en veille ; un critère en désaccord garde l'état que lui donne le champ, la marque du désaccord le met en tête de ce qui est à traiter.

## 3. Rangement et page

La vue s'ouvre sur ce qui est à traiter, par gravité : désaccords, écarts, menaces, observations attendues ; puis chaque critère d'acceptation, suivi des critères qui le soutiennent jusqu'aux feuilles et des scénarios qui le prouvent, rangés par un second visiteur des critères ; les nœuds ; les ancres nées du champ. Un critère d'un nœud dit l'état de ce qu'il soutient : une feuille voit l'effet de ses écarts sur son parent et sur le critère d'acceptation.

La page `vue.html` est autonome, sans réseau ni ressource extérieure : calques à afficher ou masquer, filtre par nœud avec un message d'état, états écrits en toutes lettres avec un symbole d'appoint, thèmes clair et sombre aux contrastes AA ; elle se lit au clavier et sans JavaScript, ses commandes n'apparaissant qu'avec lui (D6.INV-3). Mêmes champ et documents, même vue, octet pour octet ; son en-tête cite la tête du champ dont elle est tirée (D6.INV-1).

## 4. Recette

La recette rejoue le scénario d'essai du champ jusqu'à trois moments, dont les vues sont versionnées dans `exemples/ABCDE-3620-champ/vues/`, et compare les vues finales de l'essai et du projet résolu à celles qu'elle regénère ; `node specs/generateur-skill-ticket/tests/vue-scenarios.mjs --ecrire` réécrit les vues versionnées après un changement voulu du rendu.

| Invariant | Preuves |
|---|---|
| D6.INV-1 | `tests/vue.test.mjs` : « déterminisme : même champ et mêmes documents, même vue ; fins de ligne CRLF sans effet » ; « P6 : vues finales de l'essai et du projet résolu identiques aux vues versionnées, et à jour » ; « P6 : la vue de l'essai au n° » ; « vérification : un champ altéré ne donne pas de vue, et rien n'est écrit » ; « vérification : vue à jour, puis périmée après un dépôt, modifiée à la main, absente » |
| D6.INV-2 | `tests/vue.test.mjs` : « P6 : piles recalculées sans le script » ; « P6 : l'état de chaque critère est celui que lui donne le champ, à chaque dépôt de l'essai » ; « Décorateur : les calques se posent sur l'ancre dans l'ordre des ordres, sans toucher à son état » ; « Visiteur : la vue se range par critère d'acceptation, chaque critère suivi de ceux qui le soutiennent » ; « vue d'un nœud : ses ancres, et ce que les autres niveaux y ont déposé ; la vue du nœud racine est la vue entière » ; « 1.8.0 : un refus de la garde et sa réponse sur l'ancre de son nœud, les étapes des kits sur le nœud racine ; la remise et le refus à l'ordre 1, les étapes du développeur au calque humain » |
| D6.INV-3 | `tests/vue.test.mjs` : « page : structure accessible, autonome, lisible sans JavaScript » |
<<<FIN modules/vue/SKILL.md>>>

<<<FICHIER modules/mesure/SKILL.md>>>
---
name: mesure
description: Mesure du contexte chargé par un arbre de skills de ticket (session de chaque nœud, agents de couche, sous-agents de rôle, observateurs, bornes à l'activation et au plus, comparaison au point d'entrée de l'orchestrateur, lectures répétées, ce que charge chaque contexte, rapports versionnés, calibrage par une mesure réelle sur le poste). À lire pour mesurer ou comparer le contexte d'un arbre.
dimensions: [D7]
status: active
---

# Module `mesure` (D7)

Chaque session de nœud et chaque agent a son propre contexte : c'est ce qui borne chaque contexte, et ce qui rend une observation indépendante du travail qu'elle observe (D7.INV-1). `mesurer-contexte.mjs`, outil du générateur que les skills ne portent pas, mesure sans modèle ce que charge chaque contexte d'un arbre et le compare au point d'entrée de l'orchestrateur.

## 1. Ce qui se mesure

Pour chaque nœud : la session de son skill, chaque agent de couche, chaque sous-agent de rôle que sa consigne nomme ; puis les deux observateurs de l'arbre, une fois pour l'arbre. Deux bornes :

| Borne | Ce qu'elle compte |
|---|---|
| à l'activation | ce que Gemini CLI charge de lui-même : noms et descriptions des skills et des agents installés, corps du skill activé ou de l'agent invoqué |
| au plus | en plus, ce que la consigne fait lire pour résoudre le ticket : modules et fichiers cités, copie du projet du fichier d'invariants, documents de la clé, vue du nœud ; depuis 1.7.0, la sortie des commandes de lecture, sections des invariants du projet et scénarios d'un nœud ; jamais ce qu'elle fait écrire, ni le champ, lu par la vue, ni le code d'un script, qui se lance |

Ce qui compte comme lu : les modules et les fichiers que citent les sections 2 à 10 d'une consigne de skill, ou tout le corps d'un agent ; un seul niveau de citations ; une lecture partielle compte le fichier entier ; un chemin qui vaut pour chaque sous-ticket compte chacun, et le mode revue du référentiel de la couche, celui de chaque référentiel de la feuille qui invoque le relecteur. Une commande de lecture compte ce qu'elle écrit : `invariants.mjs sections`, les sections qu'elle tire de la copie du projet, à défaut de celle du skill ; `verifier-documents.mjs scenarios`, les scénarios qu'elle tire du fichier Gherkin du projet. Le point d'entrée de l'orchestrateur se mesure de la même façon, selon l'ordre de lecture qu'écrit son `SKILL.md`, pour le même ticket (D7.INV-2). Tailles en caractères, tokens estimés à un pour quatre caractères.

Le rapport compare chaque feuille à l'orchestrateur, à chaque borne, puis donne le plus grand contexte de l'arbre, la somme de tous ses contextes, et ses lectures répétées : le même fichier chargé dans plusieurs contextes, chacun séparé des autres, ce qui n'est pas une relecture du travail. Depuis la 1.0.1, la copie du fichier d'invariants que porte un skill ne se lit plus, un agent de couche ne relit plus la consigne de son nœud, et le module `champ` entier ne se lit qu'à la racine et par les observateurs : la somme de chaque arbre d'exemple a baissé d'au moins 10 % par rapport au lot 7. Depuis la 1.7.0, chaque contexte charge ce qu'il applique ou ce qu'il juge, et rien d'autre (D7.INV-3, critère P14) : la somme d'ABCDE-3620 passe de 277 845 à 214 054 tokens, 31 % de moins qu'au lot 7, et celle d'ABCDE-3512 de 160 969 à 126 610, 30 % de moins ; la part des lectures répétées, de 48 % à 38 % et de 44 % à 35 %. La baisse de 10 % de la 1.0.1 reste le plancher ; la marge gagnée sert aux versions suivantes. Rapports versionnés : `exemples/contexte/ABCDE-3620.md`, sur le projet d'exemple résolu, et `exemples/contexte/ABCDE-3512.md` ; ceux du lot 7 du prototype, que recopie le bilan, sont figés dans `exemples/contexte/lot-7/`.

Ce que charge chaque contexte, depuis la 1.7.0 :

| Contexte | Ce qu'il applique ou juge, et charge |
|---|---|
| session de la racine | sa consigne et ses modules, les modules `vue` et `champ` entiers, les documents qu'elle présente, sa vue ; des invariants du projet, les transverses, les exclusions et le modèle du registre des écarts |
| session d'un nœud composé | sa consigne et ses modules, les modules `vue-noeud` et `champ-depot` du skill racine, sa vue ; des invariants du projet, les transverses, les exclusions et le modèle du registre |
| session d'une feuille | en plus, les contrats de ses couches dans les invariants du projet, et ses scénarios |
| agent de couche | sa part de la consigne, ses options, le cycle TDD, le module `champ-depot`, les invariants hérités, l'extrait du socle de sa couche et celui de son référentiel ; des invariants du projet, sa couche et les transverses ; les scénarios de sa couche |
| rédacteur | le module `documents`, le parcours, les règles globales et les invariants d'agent-tdd-jira, les étapes de ses modules |
| analyste, relecteur, qualité | l'extrait de ce qu'il applique : règles globales et invariants d'analyse-projet et la cartographie ; la revue du référentiel de la couche relue et l'extrait du référentiel de la feuille ; instance ciblée, règles globales et invariants de sonarqube, et l'examen local |
| observateurs d'ordre 2 et 3 | le champ et la vue entiers, qu'ils jugent, et la méthode |

Aucun ne charge une copie entière quand un extrait suffit : ni le socle, ni un référentiel, ni le point d'entrée ou un module d'un skill de la boîte dont l'extrait existe, ni le fichier d'invariants ou le fichier Gherkin du projet entiers. Une copie du projet qui n'a plus la numérotation du modèle de l'orchestrateur se lit en entier, avec un avertissement.

Depuis la 1.9.2, l'orchestrateur se mesure par les lectures qu'il mesure lui-même avant de résoudre un ticket, son outil `contexte.mjs` (`orchestrateur-c7e`, E8), avec le ticket de la racine de l'arbre et les référentiels des couches que ses feuilles portent, et le rapport le compare à son budget (`EVOLUTION.md`, EV39) : à l'activation, celui de son manifeste ; au plus, le budget du ticket, celui de son manifeste ou celui que le développeur règle, `--budget` pour ce ticket, `C7E_BUDGET_TICKET` sur le poste. Le plus grand contexte de l'arbre se rapporte aussi au budget du ticket : découper un ticket, c'est ramener chaque contexte sous ce budget.

## 2. Commandes

```bash
node <dépôt>/specs/generateur-skill-ticket/outils/mesurer-contexte.mjs mesurer <dossier>/transmissions [--projet <projet>] [--budget <tokens>] [--json] [--sortie <rapport.md>]
node <dépôt>/specs/generateur-skill-ticket/outils/mesurer-contexte.mjs calibrer <base.json> <activation.json> --caracteres <n>
```

Les rapports des exemples changent avec les transmissions attendues, ou avec l'orchestrateur ; la recette le signale, et ils se régénèrent par `mesurer … --sortie`.

## 3. Mesure réelle sur le poste

La mesure statique estime les tokens ; une mesure réelle la recale, sur le poste du développeur, avec Gemini CLI 0.67.0 et sa clé, déjà configurée, jamais demandée ni affichée. Elle se fait sur l'arbre du ticket en cours, installé dans son projet de confiance, et non sur un arbre d'exemple : chaque ticket la recale. Choisis une feuille de l'arbre ; `<skill>` est le nom de son skill, `ticket-` suivi de sa référence en minuscules, les points devenus des tirets. Les fichiers de la mesure s'écrivent dans `<travail>`, le dossier de sortie de la génération, hors du projet :

1. Session de base, qui n'active aucun skill : `gemini --approval-mode plan -p "Réponds seulement : prêt." -o json > <travail>/base.json`. Sans interface, Gemini CLI refuse par défaut l'activation d'un skill.
2. Session d'activation, avec une politique qui n'autorise que l'activation, dans un fichier `<travail>/calibrage.toml` :

   ```toml
   [[rule]]
   toolName = "activate_skill"
   decision = "allow"
   priority = 100
   ```

   puis `gemini --approval-mode plan --policy <travail>/calibrage.toml -p "Active le skill <skill>, puis réponds seulement : activé." -o json > <travail>/activation.json`.
3. `node <dépôt>/specs/generateur-skill-ticket/outils/mesurer-contexte.mjs calibrer <travail>/base.json <travail>/activation.json --caracteres <taille>`, où `<taille>` est la taille du corps du skill activé, que donne la ligne « `<skill>/SKILL.md` : … car., corps du skill, à son activation » du rapport de l'arbre, `mesurer <travail>/transmissions`.

`calibrer` lit les statistiques des deux sorties, attend une requête pour la base et deux pour l'activation, et donne le nombre de caractères par token du skill, à comparer à quatre ; si les requêtes ne sont pas celles attendues, il le relève et ne conclut pas. Un écart notable à quatre se note dans le relevé du ticket, cible `generateur`, la commande pour preuve (module `apprentissage`). Les sorties ne contiennent que la réponse et les statistiques ; aucune clé n'y figure.

## 4. Recette

| Invariant | Preuves |
|---|---|
| D7.INV-1 | `tests/contexte.test.mjs` : « le rapport regénéré est le rapport versionné, octet pour octet » ; « P7 : chaque feuille est comparée au point d'entrée de l'orchestrateur, à chaque borne ; l'arbre entier aussi » ; « calibrage : tokens du skill tirés de deux sorties -o json de Gemini CLI, et caractères par token » ; « 1.0.1 : relectures visées par le bilan disparues ; la somme lue par chaque arbre baisse d'au moins 10 % depuis le lot 7 » ; « P7 : le rapport compare l'orchestrateur à son budget, à l'activation et pour le ticket, et le plus grand contexte de l'arbre au budget du ticket ; --budget et C7E_BUDGET_TICKET le règlent ; un réglage faux, code 2 » |
| D7.INV-2 | `tests/contexte.test.mjs` : « chaque fichier compté existe, a la taille comptée, et la consigne qui le fait lire le cite » ; « P7 : le point d'entrée de l'orchestrateur se mesure selon son propre ordre de lecture » ; « citations : modules, chemins, fichier d'invariants cité sans son chemin, vue d'un nœud ; ni script, ni dossier, ni chemin absolu » ; « sections lues : ni la place dans l'arbre ni la table des fichiers d'une consigne ; tout le corps d'un agent » |
| D7.INV-3 | `tests/contexte.test.mjs` : « aucun contexte ne charge une section qu'il n'applique ni ne juge » ; `tests/bout-en-bout.test.mjs` : « 1.7.0 : chaque feuille et chaque agent de couche lisent leurs scénarios par la commande de leur consigne, sur la résolution, et rien d'autre » ; « 1.7.0 : dans le workspace d'ABCDE-3512, chaque contexte lit de la copie du projet ce qu'il applique, par la commande de sa consigne » ; `tests/generer.test.mjs` : « lot 4 : sous-agents de rôle en lecture seule, sauf le rédacteur ; références lues dans le skill racine installé » ; « 1.0.1 : le module champ-depot pour les nœuds et les agents de couche, le module champ entier pour la racine et les observateurs » ; « P3 : sections de la méthode, socle, référentiels de la pile et invariants du projet » ; « 1.7.0 : chaque extrait, d'une feuille ou de la boîte à outils, porte les sections qu'applique son lecteur, et rien d'autre » ; « 1.7.0 : chaque agent de couche lit les sections et les scénarios de sa couche, sans le registre ; sa session, ceux de toutes ses couches, avec le registre » |
<<<FIN modules/mesure/SKILL.md>>>

<<<FICHIER modules/apprentissage/SKILL.md>>>
---
name: apprentissage
description: Apprentissage permanent du générateur de skills de ticket (relevé de chaque ticket classé selon les quatre profondeurs de la composition récursive imbriquée, descente du besoin à la qualification, remontée des preuves à la clôture, registre du projet en ajout seul et chaîné, récurrences proposées au développeur, veille, tendance). À lire pour qualifier un ticket, clore un arbre ou décider d'une évolution du référentiel ou des consignes.
dimensions: [D8]
status: active
---

# Module `apprentissage` (D8)

Chaque ticket est une recette et un cycle d'apprentissage. Le générateur ne se règle pas sur des exemples, qui finiraient par l'y ajuster : il s'observe lui-même à chaque ticket réel, un niveau au-dessus des nœuds de l'arbre, avec la même boucle qu'eux. Il observe, il propose ; le développeur décide (D8.INV-2). Les arbres d'exemple restent des tests de non-régression, figés (D8.INV-4).

## 1. Les quatre profondeurs

Ce que le générateur apprend se classe selon la composition récursive imbriquée (CRI) de la méthode C7E, le moteur de récursivité fractale qui structure la descente du besoin et la remontée des preuves :

| Profondeur | Ce qu'elle porte | Dans l'arbre |
|---|---|---|
| `macro` | objectif métier du ticket Jira, invariants de délai, critères d'acceptation numérotés | le ticket, son US, ses critères |
| `meso-contrats` | frontières entre couches, schémas exposés, contrats | la composition, les méso-contrats, les possibilités du référentiel |
| `meso-composants` | implémentation des couches, services back, composants front | les tâches, une session et ses agents de couche chacune |
| `micro` | changesets Liquibase, annotations, directives, lignes de code | les commits de la branche, un par scénario et par thème |

## 2. Le relevé du ticket

`docs/demandes/<clé>/releve.json`, au format `generateur.releve/1`, avec sa vue `releve.md`. Chaque entrée porte sa profondeur, sa nature, un motif en minuscules et tirets, le même pour un même écart d'un ticket à l'autre, sa cible (`referentiel` pour ce qui relève du référentiel ou des conventions du projet, `generateur` pour ce qui relève de ses consignes), son sens (`descente` ou `remontee`), un résumé et sa preuve : `fichier`, `champ` (numéro d'enregistrement), `commit`, `commande` ou `arbre`. Une entrée sans profondeur ou sans preuve est refusée, et rien n'est écrit (D8.INV-1).

Natures : `possibilite-inconnue` (une possibilité que le modèle de la demande n'a pas, comme un job batch ou un fichier entrant), `categorie-inadaptee` (une catégorie retenue par la règle de choix dont le nom ne dit pas l'intention), `noeud-refuse` (un nœud que le vérificateur refuse, avec sa raison), `hors-arbre` (une partie du ticket qui n'a ni couche ni méso-contrat, comme un diagnostic), `cout`, `correction`, `proposition-observateur`, `commit-hors-plan`, `commit-planifie-absent`, `commit-planifie-multiple`, `autre`.

**Descente, à la qualification.** Le générateur note chaque écart qu'il rencontre en qualifiant et en décomposant, avant la génération : `node <dépôt>/specs/generateur-skill-ticket/outils/apprentissage.mjs noter <clé> --profondeur <p> --nature <n> --motif <m> --cible <c> --sens descente --resume <texte> --preuve <type>:<ref>`. Après la génération, `qualifier <clé> --cout <pourcentage> --preuve commande:<commande>` note la somme des contextes de l'arbre, mesurée par `mesurer-contexte.mjs` (module `mesure`).

**Remontée, à la clôture.** Le skill racine lance `clore <clé>` (`apprentissage.mjs` est dans sa boîte à outils), qu'il soit un nœud composé ou un ticket sans sous-ticket. Le script tire du champ d'observation chaque correction du développeur, classée par ce qu'elle vise : un critère ou un critère d'acceptation en `macro`, un contrat ou une option en `meso-contrats`, un nœud ou un scénario en `meso-composants`, un fichier ou un commit en `micro` ; et chaque proposition d'ordre 2, avec la décision du développeur. Pour un arbre qui a un plan de commits, il compare le plan ratifié à la branche, par les lignes `Tâche`, `Scénario` et `Thème` des commits, au niveau `micro` : commit planifié absent, commit planifié réalisé par deux commits ou plus sur le même slot, commit hors du plan. Seuls comptent les commits du ticket, ceux dont la tâche est la clé ou un nœud de l'arbre : l'historique d'avant la branche porte ceux d'autres tickets. Un commit planifié réalisé en plusieurs commits, un par slot, comme le permet la consigne, n'est pas un écart.

**Quand clore, et qui versionne.** La clôture d'apprentissage vient après le contrôle des kits sans écart, une fois la campagne d'Agent2Test ouverte, ou le développeur ayant dit qu'il n'en ouvre pas : le registre est un fichier suivi dès qu'un ticket l'a versionné, et un fichier suivi modifié à l'ouverture de la campagne rendrait la remise périmée (agent2test, module `echange`, § 4). Le relevé et le registre, comme les kits et le champ, se commitent ensuite, par le développeur, avec le dossier du ticket ; ni le skill ni le script ne les commitent.

## 3. Le registre du projet

À la clôture, le relevé passe au registre du projet, `docs/c7e/registre-apprentissage.jsonl`, au format `generateur.apprentissage/1` ; le relevé est alors clos et ne reçoit plus rien. Le registre est en ajout seul : chaque ligne porte son numéro et l'empreinte de la précédente, et seul le script l'écrit. Un registre altéré se signale et refuse tout versement et toute proposition (D8.INV-3).

Les écarts au référentiel restent dans le projet, dont le référentiel est propre. Les écarts aux consignes du générateur s'en extraient, `registre propositions --cible generateur`, en Markdown, que le développeur porte au dépôt Agent2Prompt comme proposition de version.

## 4. Récurrences et décisions

`registre proposer` cherche les récurrences : un même motif, à la même profondeur et pour la même cible, relevé dans au moins deux tickets, devient une proposition, en attente de la décision du développeur ; le coût, qui se suit en tendance, ne se propose pas. Le skill racine la lui présente à la clôture ; il la retient ou la refuse, avec sa raison : `registre decider <n> --decision retenue|refusee --par <nom> --raison <texte>`. Une proposition retenue ne se repropose pas ; une refusée revient si un nouveau ticket relève le motif ; deux refus sur un même motif le mettent en veille, et il ne se propose plus. Rien n'entre dans le référentiel ni dans les consignes sans la décision du développeur, et c'est lui qui l'y écrit : le script ne modifie que le relevé et le registre (D8.INV-2).

`registre tendance` donne, ticket par ticket, les entrées par profondeur et le coût relevé : une tendance qui baisse dit que le système apprend ; une qui monte, qu'il dérive. `registre etat` donne les propositions, leurs décisions et les motifs en veille.

## 5. Commandes

Depuis la racine du projet, avec la copie du skill racine installé, `node .gemini/skills/ticket-<clé>/outils/apprentissage.mjs`, ou celle du clone avant l'installation :

| Commande | Effet |
|---|---|
| `noter <clé> …` | ajoute une entrée au relevé du ticket |
| `qualifier <clé> --cout <p> --preuve <type>:<ref>` | note le coût de l'arbre, en pourcentage du point d'entrée de l'orchestrateur |
| `clore <clé> [--rattachement <fichier>] [--branche <ref>]` | remontée du champ et de la branche, versement au registre ; depuis 1.9.0, la branche se lit dans le dépôt de tickets et dans chacun de ses dépôts de l'application |
| `registre verifier`, `etat`, `tendance` | intégrité, propositions et veille, tendance |
| `registre proposer` | récurrences nouvelles, ajoutées comme propositions |
| `registre decider <n> …` | décision du développeur sur une proposition |
| `registre propositions [--cible <c>]` | propositions retenues ou en attente, en Markdown |

Options communes : `--demandes <dossier>`, `--registre <fichier>`, `--date <AAAA-MM-JJTHH:MM:SSZ>`. Code de sortie 1 pour un refus ou un registre altéré, 2 pour un usage incorrect. Depuis 1.9.0, `noter`, `qualifier`, `clore`, `registre proposer` et `registre decider` vérifient d'abord le dépôt de tickets, et s'arrêtent sans rien écrire sur un écart (module `depot-tickets`).

## 6. Recette

| Invariant | Tests |
|---|---|
| D8.INV-1 | `tests/apprentissage.test.mjs` : « D8 : une entrée sans profondeur CRI ou sans preuve est refusée, rien n'est écrit » ; « D8 : la clôture classe la remontée du champ par profondeur CRI, depuis l'ancre de l'action corrigée » ; « D8 : la clôture relève les écarts entre le plan des commits et la branche, au niveau micro » ; « 1.1.1 : la clôture ne relève que les commits du ticket ; un commit planifié réalisé sur plusieurs slots n'est pas un écart » ; « D8 : ligne de commande, codes de sortie » |
| D8.INV-2 | `tests/apprentissage.test.mjs` : « D8 : un même motif dans deux tickets devient une proposition, décidée par le développeur seul » ; « D8 : deux refus mettent un motif en veille ; une proposition retenue ne se repropose pas » ; « D8 : tendance par ticket et profondeur ; propositions pour le générateur en Markdown » ; `tests/generer.test.mjs` : « 1.1.0 : la clôture de la racine verse l'apprentissage au registre et présente les propositions au développeur » ; « 1.1.1 : un ticket sans sous-ticket verse aussi son apprentissage à sa clôture, après la campagne d'Agent2Test, et ne le commite pas » |
| D8.INV-3 | `tests/apprentissage.test.mjs` : « D8 : un relevé clos est versé au registre et ne reçoit plus rien » ; « D8 : un registre altéré se signale, sans proposition ni versement » |
| D8.INV-4 | `tests/apprentissage.test.mjs` : « D8 : les arbres d'exemple sont figés, empreinte par empreinte » ; `tests/bilan.test.mjs` : « bilan : chaque ligne de mesure recopiée est celle d'un rapport du lot 7, figé » ; `tests/specification.test.mjs` : « 1.1.1 : les protocoles sur le poste portent sur le ticket en cours, sans arbre d'exemple ni taille recopiée » |
<<<FIN modules/apprentissage/SKILL.md>>>

<<<FICHIER modules/observation/SKILL.md>>>
---
name: observation
description: Export des observations du générateur de skills de ticket vers le socle d'observation (champ de chaque ticket et registre d'apprentissage traduits dans l'enveloppe commune du socle socle-observation, selon ses correspondances, en ajout seul et chaîné, sans texte ni référence en clair, sel de l'instance gardé hors de l'arbre de travail). À lire pour exporter les observations d'un projet, vérifier son journal d'enveloppes ou en lire l'état.
dimensions: [D9]
status: active
---

# Module `observation` (D9)

Le champ et l'apprentissage font du générateur un système de second ordre, borné dans chaque projet : les niveaux d'observation N1 à N3 du champ, le développeur au-dessus, et les récurrences que le registre propose. Le troisième ordre du dépôt (`EVOLUTION.md`, section 10) demande que chaque système de second ordre se rende observable aux autres dans un milieu commun, pour qu'un même motif relevé dans plusieurs projets, ou par plusieurs systèmes, puisse se confronter. Ce module applique au générateur le socle `socle-observation`, inclus dans sa transmission à la version qu'épingle `manifest.json` : l'export traduit, il ne remplace rien, et les formats du générateur ne changent pas.

## 1. Ce que l'export lit et écrit

- Il lit, sans les modifier, le champ d'observation de chaque ticket, `docs/demandes/<clé>/champ.jsonl`, et le registre d'apprentissage du projet, `docs/c7e/registre-apprentissage.jsonl`, où chaque relevé est versé à sa clôture. Il vérifie d'abord leur intégrité, numéros, chaîne et têtes : une source altérée arrête l'export.
- Il traduit chaque enregistrement, sauf les actions du champ, en une enveloppe `socle-observation.enveloppe/1`, selon les correspondances du socle, sections 6.1 et 6.2 : un enregistrement, une enveloppe (D9.INV-1). Depuis 1.8.0, la section 6.1 étendue traduit aussi les refus de la garde de l'arbre, les réponses du développeur et les étapes des kits (module `acceptable`, section 5) : l'objet d'un refus, le nom et le motif d'une réponse, le chemin d'un kit et l'empreinte de son patch ne sortent pas ; un refus porte l'invariant qu'il cite, préfixé, `cible` `specification`, une règle du projet restant dans l'instance ; une étape de kit s'ancre au kit, l'empreinte salée de l'empreinte de son patch.
- Il n'écrit dans le projet que le journal d'enveloppes, `docs/c7e/observations.jsonl`, en ajout seul et chaîné, et sa tête, `docs/c7e/observations.tete`, qui porte le numéro et l'empreinte de sa dernière ligne. Le développeur les versionne avec le projet, comme le registre d'apprentissage ; l'outil ne commite rien.
- Chaque enveloppe porte le générateur et sa version, `systeme`, et l'empreinte du sel de l'instance, `instance`. Aucun texte ne sort, ni résumé, ni contenu de retour, ni constat, ni extrait de preuve (`socle-observation:SO3.INV-1`) ; toute référence du projet, clé, nœud, critère, scénario, chemin ou commit, sort par son empreinte salée ; les numéros d'enregistrements sortent tels quels ; le sujet est un rôle, jamais un nom (`socle-observation:SO3.INV-2`).
- Un écart aux consignes du générateur, relevé avec la cible `generateur`, sort avec la cible `specification` : c'est ce qui doit remonter jusqu'au dépôt.
- Le modèle d'une observation d'ordre 3, que porte le champ d'un arbre à deux modèles (module `exterieur`), ne s'exporte pas : la correspondance du socle, section 6.1, n'en dit rien, et l'ordre 3 sort au nom de l'observateur N3.

## 2. Le sel de l'instance

Le sel, 32 octets aléatoires écrits en hexadécimal, est tiré à la première exportation du projet, de quelque système qu'elle soit, et gardé dans le répertoire Git commun du projet, `<git-common-dir>/agent2prompt/sel`, lisible de son seul propriétaire : hors de l'arbre de travail, donc jamais versionné, et partagé par les worktrees du projet et par les systèmes qui y exportent, comme l'orchestrateur C7E, dans son propre journal. Il n'est jamais affiché, exporté ni passé en argument (D9.INV-2). Un autre clone du projet a besoin du même sel pour continuer les journaux : le développeur l'y recopie lui-même, au même emplacement. Sans lui, un journal d'enveloppes du projet, celui du générateur ou celui d'un autre système, arrête l'export, comme un sel qui n'est pas celui de l'un d'eux : un nouveau sel changerait l'identité de l'instance au milieu de ses journaux.

## 3. Export incrémental

- Un enregistrement déjà exporté, reconnu par son format, son journal, l'empreinte salée de la clé de son ticket pour le champ, et son numéro, ne l'est pas une seconde fois ; deux exports sans enregistrement nouveau laissent le journal et sa tête identiques, octet pour octet (D9.INV-3).
- Les enregistrements nouveaux se fusionnent par date, sans changer l'ordre d'un même journal ; à date égale, les champs passent dans l'ordre de leur clé, puis le registre d'apprentissage.
- Un enregistrement arrivé après d'autres, plus récents, par exemple d'une branche fusionnée plus tard, prend la date de la dernière enveloppe : le journal reste dans l'ordre du temps (`socle-observation:SO2.INV-1`).
- Tout ou rien : un journal ou une source altérés, un sel absent ou étranger à un journal du projet, une enveloppe mal formée arrêtent l'export, et rien n'est écrit, ni journal, ni tête, ni sel (`socle-observation:SO1.INV-1`).
- L'export se lance sur la branche d'intégration du projet, où se rejoignent les branches des tickets : un journal en ajout seul et chaîné ne se fusionne pas.

## 4. Commandes

Depuis le projet, avec Node 20 ou plus récent :

| Commande | Effet |
|---|---|
| `node <dépôt>/specs/generateur-skill-ticket/outils/observation.mjs exporter [--projet <dossier>]` | traduit les enregistrements nouveaux et les ajoute au journal ; tire le sel à la première exportation |
| `observation.mjs verifier [--projet <dossier>]` | vérifie le journal : schéma fermé, numéros, dates, chaîne, tête, et son instance quand le sel est là |
| `observation.mjs etat [--projet <dossier>] [--json]` | enveloppes par type, par ordre et niveau, par sujet ; sources ; enregistrements en attente d'export |

`<dossier>` est la racine du projet, le dépôt de tickets, par défaut le dossier courant ; depuis 1.9.0, `exporter` le vérifie d'abord, et s'arrête sans rien écrire sur un écart (module `depot-tickets`). Codes de sortie : 0 ; 1 pour un refus ou un journal altéré ; 2 pour un usage incorrect. Aucun skill de ticket ne porte cet outil ni ce module : l'export ne passe pas par eux.

## 5. Point d'extension

| Point | Règle active en 1.3 |
|---|---|
| E4 | le champ et le registre d'apprentissage s'exportent selon les correspondances du socle `socle-observation` 1.8.0, refus, réponses et étapes des kits compris ; un nouveau format à exporter attend sa correspondance dans une version du socle ; aucun skill de ticket ne porte l'outil ni le module |

## 6. Recette

| Invariant | Tests |
|---|---|
| D9.INV-1 | `tests/observation.test.mjs` : « D9 : l'export lit le champ de chaque ticket et le registre d'apprentissage sans les modifier, et n'écrit que le journal d'enveloppes, sa tête et le sel » ; « D9 : ligne de commande, codes de sortie » ; « D9, depuis 1.8.0 : les refus de la garde, les réponses du développeur et les étapes des kits s'exportent selon la section 6.1 étendue du socle, sans leur objet, leur nom, leur motif, le chemin ni l'empreinte d'un kit » ; `tests/specification.test.mjs` : « 1.3.0 : l'export ne passe pas par les skills de ticket : ni l'outil, ni le module, ni le socle n'y entrent » |
| D9.INV-2 | `tests/observation.test.mjs` : « D9 : le sel de l'instance est tiré une fois, dans le répertoire Git commun, partagé par les worktrees, jamais versionné, affiché ni exporté » ; « D9 : sans le sel, un journal existant arrête l'export, rien n'est écrit » ; « D9 : le journal d'un autre système du projet compte aussi : sans le sel, il arrête l'export, comme un sel qui n'est pas le sien » ; « SO3 : aucun nom, aucune clé, aucun chemin du projet ne sort en clair, et le sel jamais » |
| D9.INV-3 | `tests/observation.test.mjs` : « D9 : l'export est incrémental et idempotent : un enregistrement exporté ne l'est pas deux fois, et deux exports sans nouveauté laissent le journal identique, octet pour octet » ; « D9 : un enregistrement arrivé après d'autres, plus récents, prend la date de la dernière enveloppe, et chaque journal source garde son ordre » |

Les invariants du socle, appliqués au générateur :

| Invariant | Tests |
|---|---|
| socle-observation:SO1.INV-1 | `tests/observation.test.mjs` : « SO1 : une enveloppe au schéma ouvert, hors liste ou incomplète est refusée, et rien n'est écrit » ; « SO3 : aucune enveloppe ne porte de texte libre : l'export d'ABCDE-3620 ne garde que des valeurs de listes, des motifs, des numéros, des invariants du dépôt et des empreintes » |
| socle-observation:SO1.INV-2 | `tests/observation.test.mjs` : « SO1 : chaque type d'enregistrement source déclare son ordre et son niveau ; aucun niveau au-delà de N3, jamais OC3 » ; « SO4 : le registre d'apprentissage se traduit selon le socle : relevés, propositions et décisions » |
| socle-observation:SO2.INV-1 | `tests/observation.test.mjs` : « SO2 : un journal altéré à la main se relève, ligne réécrite, insérée ou supprimée, jusqu'à la dernière, et refuse tout ajout » ; « D9 : ligne de commande, codes de sortie » |
| socle-observation:SO3.INV-1 | `tests/observation.test.mjs` : « SO3 : aucune enveloppe ne porte de texte libre : l'export d'ABCDE-3620 ne garde que des valeurs de listes, des motifs, des numéros, des invariants du dépôt et des empreintes » |
| socle-observation:SO3.INV-2 | `tests/observation.test.mjs` : « SO3 : aucun nom, aucune clé, aucun chemin du projet ne sort en clair, et le sel jamais » |
| socle-observation:SO4.INV-1 | `tests/observation.test.mjs` : « SO4 : l'export traduit sans modifier ses sources, et désigne chaque enregistrement par son format, son journal et son numéro, sur un projet à deux champs » ; « D9 : l'export lit le champ de chaque ticket et le registre d'apprentissage sans les modifier, et n'écrit que le journal d'enveloppes, sa tête et le sel » |
| socle-observation:SO4.INV-2 | `tests/observation.test.mjs` : « SO4 : même sources, même sel : même journal, octet pour octet, celui de tests/attendus/observations-ABCDE-3620.jsonl » ; « D9 : l'export est incrémental et idempotent : un enregistrement exporté ne l'est pas deux fois, et deux exports sans nouveauté laissent le journal identique, octet pour octet » |
<<<FIN modules/observation/SKILL.md>>>

<<<FICHIER modules/acceptable/SKILL.md>>>
---
name: acceptable
description: Acceptable partagé d'un arbre de skills de ticket, dimension D10 (garde de l'arbre, outils/acceptable.mjs livré dans le skill racine avec le noyau commun de l'orchestrateur ; épinglage du noyau du socle de l'acceptable vérifié au lancement de chaque nœud ; actions confrontées avant leur exécution, lieux de l'arbre compris ; refus, réponses du développeur et étapes des kits au champ ; kits dev et démo au contrat socle-acceptable.kit/1 ; démo jouée par scenario-playwright, comparaison skill-ticket.demo/1 relevée au champ ; point d'extension E5). À lire pour suivre la garde, les kits et la démo d'un arbre installé.
dimensions: [D10]
status: active
---

# Module `acceptable` (D10)

Un arbre de skills de ticket applique l'acceptable du projet : le bloc `orchestrateur.acceptable/1` de la section 8 de son fichier d'invariants, `docs/c7e/meso-contrats.md`, celui de l'orchestrateur, qui épingle le noyau commun du socle de l'acceptable par sa version et l'empreinte de son bloc `noyau`, et y ajoute les entrées du projet. Le générateur n'a pas de bloc à lui. Le noyau est celui du socle `socle-acceptable` 1.2.0, inclus en entier dans le skill racine, `socle-acceptable/SKILL.md`, que seule la garde lit ; aucun contexte ne le charge. Un projet dont le fichier d'invariants n'a pas ce bloc ne reçoit pas d'arbre : « le projet n'épingle pas le noyau : <écart> ; recopier la section 8 du modèle de l'orchestrateur 3.11 » (D10.INV-1).

Les skills de ticket ne recopient pas les invariants de l'acceptable de l'orchestrateur, sa dimension D13 : l'arbre applique D10, au champ, et non au registre des écarts de l'orchestrateur. Depuis 1.9.0, la garde vérifie aussi le dépôt de tickets, avec la garde de l'orchestrateur, `outils/depots.mjs`, et porte les entrées de la méthode du dépôt de tickets du générateur, sa dimension D12 (module `depot-tickets`).

## 1. La garde de l'arbre

`outils/acceptable.mjs` du générateur, livré tel quel dans la boîte à outils du skill racine. La lecture du socle et du bloc, la vérification de l'épinglage, la lecture des commandes, la confrontation, la forme et le contrôle d'un manifeste `socle-acceptable.kit/1` et l'ordre des étapes d'un kit sont ceux du noyau commun de l'orchestrateur 3.11.1, `outils/noyau.mjs`, que le skill racine porte en copie identique (D4.INV-3) : la garde importe sa copie voisine ; dans le dépôt, le module de l'orchestrateur, à sa place. Depuis 1.9.0, la vérification du dépôt de tickets, ses dépôts de l'application et les lieux qu'ils ouvrent sont ceux de la garde du dépôt de tickets de l'orchestrateur, `outils/depots.mjs`, recopiée de même. Elle dépose au champ par `champ.mjs`, seul à l'écrire (D5.INV-1).

| Commande | Qui la lance | Ce qu'elle fait |
|---|---|---|
| `verifier docs/demandes/<clé>` | chaque nœud, à son lancement | depuis 1.9.0, d'abord le dépôt de tickets, « acceptable non conforme : dépôt de tickets : <écart> » ; le noyau inclus, à la version et à l'empreinte que le bloc épingle ; le bloc fermé et bien formé. « acceptable de l'arbre <clé> conforme : socle-acceptable 1.2.0, noyau e815cadf2308…, <n> entrée(s) du projet, <m> lieu(x) de l'arbre » ; un écart arrête le nœud : « acceptable non conforme : <écart> » |
| `confronter docs/demandes/<clé> --noeud <réf> [--commande "<ligne>"]… [--ecriture <chemin>]… [--intention <nom>]… [--lecon "<texte>"]…` | un nœud, ou un agent pour le nœud qu'il sert, avant l'action | « acceptable : <sorte> <valeur> », ou par action refusée « REFUS  <sorte> <valeur> : refus <garde> : <objet> — <règles> ; enregistrement n° <n> déposé au champ » |
| `repondre docs/demandes/<clé> --vise <n> (--deroger \| --faux-refus) --nom <nom> --motif "<motif>"` | le développeur, jamais l'IA | le retour qui vise le refus (section 3) ; « NON_DEROGEABLE » pour une dérogation à une règle du noyau ou de la méthode |
| `kit docs/demandes/<clé> (--dev [--depot <nom>] \| --demo) [--base <révision>]` | la racine, à la clôture | le kit, confronté, son patch, son manifeste et sa remise au champ (section 4) ; depuis 1.9.0, un kit dev par dépôt de l'application que touche le ticket, `--depot` requis s'il y en a plusieurs |
| `valider docs/demandes/<clé> --kit <manifeste> --nom <nom>` | le développeur, jamais l'IA | la validation, à l'empreinte du patch |
| `declarer docs/demandes/<clé> --kit <manifeste> (--applique \| --echec \| --retour-arriere) --nom <nom>` | le développeur, jamais l'IA | ce que la fabrication a fait du kit ; « KIT_MODIFIE » pour un patch qui n'est plus celui du manifeste |

Codes de sortie : 0 ; 1 pour un refus, un acceptable non conforme, une réponse refusée, un kit modifié ou une étape hors de son ordre ; 2 pour un usage incorrect. Options communes : `--rattachement`, par défaut celui du skill racine, et `--registre`, comme `champ.mjs`.

**Lieux.** Ceux du bloc, et ceux de l'arbre, que la garde ajoute d'elle-même : comme sources du système, les skills installés de l'arbre, `.gemini/skills/ticket-<réf>/` pour chaque nœud ; comme fiches, les agents de ses sous-agents, `.gemini/agents/<agent>.md`, que nomment les manifestes des skills installés. Une écriture dans l'un d'eux est refusée comme dans un lieu du noyau. Depuis 1.9.0, le lieu `application-hors-livrable` aussi : dans chaque dépôt de l'application, ce qui n'est pas le livrable, et les deux entrées de la méthode du dépôt de tickets, qui citent `generateur-skill-ticket:D12`, en tête des listes du bloc ; une écriture se donne depuis la racine du projet, ou absolue, `../back/src/…` pour le livrable du back (module `depot-tickets`, section 3).

**Moments, dans les consignes.**

1. Une feuille, avant de se présenter à la ratification : les commandes que son skill lui fait lancer, celles de la recette comprises, et les fichiers de ses commits planifiés, en un appel.
2. Un agent de couche ou le rédacteur, avant toute commande ou écriture que cet appel n'a pas couverte.
3. Avant d'écrire une entrée du relevé d'apprentissage ou une proposition au registre des concepts, comme leçon.
4. Avant chaque commit, sur ses fichiers.

Un nœud ne lance pas une action refusée, et ne la reformule pas pour qu'elle passe : il le dit au développeur, qui répond, ou l'action passe par un kit (D10.INV-2). Le skill racine porte deux modules de la garde : `acceptable`, entier, qu'il lit, et `garde`, qui en recopie mot pour mot la vérification, la confrontation et les réponses, pour la session des autres nœuds et pour les agents qui agissent.

## 2. Refus, réponses et étapes des kits, au champ

| Enregistrement | Requis | Déposé par |
|---|---|---|
| `refus` | `ancre`, le nœud qui agit ; `garde`, `commandes`, `ecriture`, `perimetre` ou `lecons` ; `objet`, réduit à son nom ; `regles`, celles du noyau en tête | la garde, auteur `acceptable.mjs` |
| `retour`, nature `derogation` ou `faux-refus` | `vise`, le refus ; `par`, le nom du développeur ; `contenu`, son motif | `repondre`, lancé par le développeur |
| `kit` | `etape`, `remis`, `validé`, `appliqué`, `échec` ou `retour arrière` ; `environnement`, `dev` ou `demo` ; `manifeste`, `docs/demandes/<clé>/kits/<env>-<nnn>.json`, ou, depuis 1.9.0, `dev-<nnn>-<dépôt>.json` pour une application en plusieurs dépôts ; `empreinte`, celle du patch ; `par` pour une étape humaine | la garde, au nœud racine |

- Un refus a au plus une réponse, au nœud du refus. Une dérogation n'est admise que si chaque règle citée n'appartient qu'à des entrées du projet déclarées dérogeables, contrôle fait par `repondre` sur le bloc, comme l'orchestrateur : l'action passe alors une fois. Un faux refus laisse l'action refusée (D10.INV-3).
- `champ.mjs` contrôle ces enregistrements au dépôt et à la vérification : schéma fermé ; une réponse par refus ; aucune dérogation à un refus qui cite une règle du dépôt ; les étapes d'un kit dans leur ordre, remis, validé, appliqué ou échec, retour arrière, la règle du noyau commun.
- Le format garde son nom, `skill-ticket.observation/1` : un champ d'un arbre antérieur reste valide, et aucun de ses nœuds ne dépose ces enregistrements.
- La vue les montre (module `vue`) : un refus et sa réponse sur l'ancre de son nœud, les étapes des kits sur le nœud racine ; le refus et la remise au calque d'ordre 1, les étapes du développeur au calque humain.

## 3. Kits dev et démo du skill racine

| Kit | Patch | Confrontation | Manifeste |
|---|---|---|---|
| dev | les commits de l'arbre depuis leur base, par défaut le point de divergence avec la branche d'intégration, hors de `docs/c7e/` et du dossier des kits, comme le kit dev de l'orchestrateur ; depuis 1.9.0, ceux du dépôt de l'application qu'on nomme, hors des fichiers des systèmes, ses chemins à lui | fichiers écrits ; noms et lignes ajoutées, aux motifs de secrets | `docs/demandes/<clé>/kits/dev-<nnn>.json`, environnement `dev` ; depuis 1.9.0, `dev-<nnn>-<dépôt>.json` pour une application en plusieurs dépôts, dans le dépôt de tickets |
| démo | les données de démonstration que cite le recensement démo, que les feuilles déposent dans leur dossier, et leur nettoyage, `docs/demandes/<clé>/kits/demo/nettoyage.sql`, qu'écrit le rédacteur à la clôture : un patch de données, comme le kit test d'Agent2Test. Sans nettoyage, pas de kit : « kit démo incomplet : <données> sans son nettoyage, <chemin> ; sans lui, pas de retour arrière » | de même | `docs/demandes/<clé>/kits/demo-<nnn>.json`, environnement `demo` |

- Chaque manifeste est au format `socle-acceptable.kit/1` : `generateur-skill-ticket` à la version qui a produit l'arbre, le noyau épinglé, `confrontation` `{ fichiers, commandes: 0 }`, `retourArriere` `{ prepare: true, verifie: false }`. Aucun kit ne porte de commande : la fabrication de l'hôte l'applique, avec son retour arrière.
- Un kit refusé n'a pas de manifeste ; son refus va au champ, ancré au nœud racine.
- Le développeur seul valide un kit, à l'empreinte de son patch, et déclare son application, son échec ou son retour arrière ; un patch modifié depuis la remise n'est plus le kit validé ; aucune IA n'applique un kit (D10.INV-4).
- Le kit test reste celui d'Agent2Test, que la remise ouvre. Les trois recensements `skill-ticket.kit/1` restent, pour la remise à Agent2Test ; les commandes du recensement démo disent comment la fabrication lance la démo, et aucun nœud ne les lance.
- À la clôture : les recensements et la remise s'écrivent, puis se contrôlent seuls, `verifier-kits.mjs … --recensements` ; le rédacteur écrit le nettoyage ; la racine remet les deux kits ; `verifier-kits.mjs` contrôle alors le tout, pour un arbre produit en 1.8.0 ou après les deux manifestes, l'empreinte de leur patch et le noyau inclus (module `documents-kits`).
- Les kits, recensements, patchs et manifestes, ne se commitent pas avant la campagne d'Agent2Test.

## 4. La démo, jouée par scenario-playwright

La feuille front ne capture plus l'écran livré : elle teste, son outil de bout en bout servant le front sur une API simulée, et analyse toujours l'image de l'objectif (`analyse-image.md`). Le recensement démo cite, par scénario du parcours, son image de l'objectif ou `null`, et `capture` à `null` : la capture se prend sur la démo.

1. La clôture remet les kits dev et démo. Le développeur les valide ; la fabrication les applique ; il le déclare.
2. Il lance la démo avec scenario-playwright, `/scenario:demo` de son agent, sur l'adresse de l'environnement de démonstration ; elle refuse tant que le dernier kit démo de l'arbre n'est pas appliqué au champ.
3. Chaque scénario du parcours s'importe du fichier Gherkin de l'arbre, se traduit et se ratifie comme tout scénario, avec une étape qui le capture, puis se joue en campagne, dans l'ordre du parcours.
4. Pour chaque scénario qui a une image de l'objectif, l'agent de scenario-playwright décrit les écarts entre la capture et l'image, marqué d'origine IA ; une page autonome montre la capture, l'image et la description ; puis le développeur juge, conforme ou écart, avec son motif. Le tout s'écrit dans `docs/demandes/<clé>/kits/demo/comparaison.json`.
5. La racine, relancée, relève la comparaison au champ : `champ.mjs relever-demo docs/demandes/<clé> --noeud <clé> --auteur ticket-<clé>`. Le développeur déclare ensuite le retour arrière du kit démo, son nettoyage.

**Format `skill-ticket.demo/1`** (E3), fermé, que définit le générateur et que produit scenario-playwright, qui le référence ; le générateur ne référence pas scenario-playwright :

| Champ | Contenu |
|---|---|
| `format`, `cle` | `skill-ticket.demo/1`, la clé de l'arbre |
| `kit` | `{ manifeste, empreinte }` du kit démo appliqué |
| `campagne` | le rapport de la campagne jouée, `campagne.json`, dans le projet |
| `scenarios[]` | par scénario du parcours : `scenario` ; `jeu`, `conforme`, `non-conforme` ou `bloque` ; `capture`, `{ chemin, sha256 }` ou `null` ; `image`, l'image de l'objectif ou `null` ; `description`, `{ texte, origine: "ia" }`, `null` sans image ; `jugement`, `{ verdict: conforme }` ou `{ verdict: ecart, motif }`, avec `par`, le nom de qui juge, après la description |

Le relevé : une observation d'ordre 1 par scénario, preuve `rapport`, la comparaison et son empreinte, sur l'ancre du scénario ; conforme si le scénario est joué conforme et, avec une image, jugé conforme ; écart sinon, qui menace les critères qu'il prouve. Un scénario sans image se joue et se capture : conforme s'il est joué conforme, sans comparaison. Une comparaison se relève une fois, après l'application déclarée de son kit démo et avant son retour arrière ; `champ.mjs` la contrôle au schéma fermé, et contre le recensement démo.

## 5. Export

Le champ s'exporte selon la section 6.1 étendue du socle d'observation 1.8.0 (module `observation`) : un refus en enveloppe `refus`, de nature sa garde, motif `refus-` suivi de la garde, l'invariant cité préfixé et `cible` `specification`, une règle du projet restant dans l'instance ; une dérogation en enveloppe `derogation`, un faux refus en décision, qui visent l'enveloppe du refus ; une étape de kit, motif `kit-dev` ou `kit-demo`, ancrée au kit, l'empreinte salée de l'empreinte de son patch. L'objet refusé, le nom, le motif, le chemin d'un kit et l'empreinte de son patch ne sortent pas. L'observatoire 1.9.0 compte les kits démo appliqués sans nettoyage déclaré.

## 6. Limites

- La garde est un outil que la consigne appelle : une action qu'un nœud ne lui soumet pas lui échappe (`socle-acceptable:SA6.INV-1`). Sa lecture des commandes est celle de l'orchestrateur, avec la même limite : un script, un alias, une fonction, `ssh`, `watch` ou `find -exec` lui échappent.
- Le kit démo est un patch de données : le code atteint l'environnement de démonstration par la fabrication, hors du kit.
- La démo se lance par le développeur, sur une adresse qu'il donne : aucun système ne la déclenche à l'application du kit.
- La description des écarts par l'IA aide le jugement, sans le remplacer : elle ne sort pas de l'instance.
- Un arbre produit avant 1.8.0 garde ses outils : la méthode recopiée, sans garde du noyau.

## 7. Recette

La recette bâtit des projets d'épreuve, l'arbre ABCDE-3620 installé, et rejoue la clôture du projet résolu, dont les kits se recalculent à l'octet près.

| Invariant | Preuves |
|---|---|
| D10.INV-1 | `tests/acceptable.test.mjs` : « D10.INV-1 : chaque nœud vérifie l'épinglage du noyau inclus ; un bloc absent ou altéré l'arrête, et un projet sans bloc ne reçoit pas d'arbre » ; « D10.INV-3 et D10.INV-4 : ni réponse ni étape humaine sans le nom du développeur » ; `tests/generer.test.mjs` : « 1.8.0 : la boîte à outils suit le socle de l'acceptable qu'inclut l'orchestrateur » ; `tests/bout-en-bout.test.mjs` : « bout en bout : les contrôles des consignes passent sur la résolution, avec les scripts du skill racine installé » ; `tests/generer.test.mjs` : « 1.8.0 : le module garde pour les nœuds et les agents qui agissent, recopié du module acceptable ; le module acceptable entier pour la racine ; la boîte à outils porte la garde, le noyau commun identique à celui de l'orchestrateur et le socle de l'acceptable » |
| D10.INV-2 | `tests/acceptable.test.mjs` : « D10.INV-2 : une action d'un nœud se confronte avant son exécution, lieux de l'arbre compris ; un refus cite ses règles, celles du noyau en tête, et se dépose au champ » ; `tests/champ.test.mjs` : « schéma fermé, depuis 1.8.0 : dépôt refusé » ; `tests/vue.test.mjs` : « 1.8.0 : un refus de la garde et sa réponse sur l'ancre de son nœud, les étapes des kits sur le nœud racine ; la remise et le refus à l'ordre 1, les étapes du développeur au calque humain » |
| D10.INV-3 | `tests/acceptable.test.mjs` : « D10.INV-3 : seul le développeur répond à un refus ; aucune règle du noyau ni de la méthode ne se déroge, une seule réponse par refus » ; « D10.INV-3 et D10.INV-4 : ni réponse ni étape humaine sans le nom du développeur » ; `tests/champ.test.mjs` : « schéma fermé, depuis 1.8.0 : une réponse par refus, au nœud du refus ; aucune dérogation à une règle du dépôt ; les étapes d'un kit dans leur ordre » ; `tests/observation.test.mjs` : « D9, depuis 1.8.0 : les refus de la garde, les réponses du développeur et les étapes des kits s'exportent selon la section 6.1 étendue du socle » |
| D10.INV-4 | `tests/acceptable.test.mjs` : « D10.INV-4 : les kits dev et démo de la racine se remettent confrontés, au contrat socle-acceptable.kit/1 ; le développeur seul les valide et déclare leur application » ; « D10.INV-3 et D10.INV-4 : ni réponse ni étape humaine sans le nom du développeur » ; « P15 : la comparaison suit le recensement démo » ; « P15 : sur le projet résolu, la clôture se rejoue » ; `tests/documents-kits.test.mjs` : « P9, depuis 1.8.0 : les recensements et la remise se contrôlent seuls, avant les kits dev et démo au contrat, que le contrôle suivant exige » |

Critère P15 : `tests/acceptable.test.mjs`, « P15 : la comparaison de la démo se relève au champ, une observation par scénario, après l'application déclarée du kit démo » et « P15 : sur le projet résolu, la clôture se rejoue ». Ce que fait le modèle dans Gemini CLI, confronter au bon moment et dire un refus au développeur, s'éprouve sur le poste, à chaque ticket réel (module `installation`).
<<<FIN modules/acceptable/SKILL.md>>>

<<<FICHIER modules/exterieur/SKILL.md>>>
---
name: exterieur
description: Observateur extérieur (D11) : l'observateur d'ordre 3 de l'arbre juge sur un autre modèle que celui de la session, quand la génération nomme les deux (--modele-session, --modele-observateur) ; en-tête de son agent, manifestes de l'arbre, lancer -m sur le modèle de la session ; champ.mjs inscrit à chaque observation d'ordre 3 le modèle effectif de l'observateur, lu dans Gemini CLI, et refuse celle qui retomberait sur la session ; rien ne change à l'export. À lire pour générer un arbre à observateur extérieur ou pour lire ses observations d'ordre 3.
dimensions: [D11]
status: active
---

# Module `exterieur` (D11)

L'observateur d'ordre 3 de l'arbre examine les propositions de l'ordre 2, met un motif en veille et fait le bilan de clôture (module `champ`, section 3). Sous-agent de Gemini CLI, il juge dans son propre contexte, mais, sans autre indication, sur le modèle de la session : celui qui a produit le travail et les propositions qu'il juge. Ce module le place sur un autre modèle, quand le développeur le nomme : au troisième ordre, un observateur juge dans un contexte qui n'a pas produit ce qu'il juge, et au moins un observateur est extérieur au système observé (`EVOLUTION.md`, section 10). Un autre modèle ne change pas le niveau : l'ordre 3 reste le plus haut, le développeur au-dessus (D5.INV-3).

## 1. Nommer les modèles (D11.INV-1)

À la génération, deux options facultatives : `--modele-session <modèle>`, le modèle des sessions de l'arbre, et `--modele-observateur <modèle>`, celui de l'observateur d'ordre 3.

| Options | Effet |
|---|---|
| aucune | comme avant : chaque session et chaque agent tournent sur le modèle des réglages du développeur ; l'ordre 3 est intérieur |
| `--modele-session` seule | les sessions lancées par `lancer` tournent sur ce modèle ; l'ordre 3 aussi, intérieur |
| les deux, différentes | l'en-tête de l'observateur d'ordre 3 de la racine nomme son modèle, `model:` ; sa consigne le dit ; l'ordre 3 est extérieur |
| `--modele-observateur` seule, ou deux modèles égaux, ou un nom mal formé | génération refusée, qui dit ce qui manque ; rien n'est écrit |

Un nom de modèle est celui que prennent Gemini CLI et l'en-tête de ses agents : lettres, chiffres, points, tirets, soulignés et barres obliques, comme `gemini-3-flash-preview`. Le manifeste de chaque skill de l'arbre porte les modèles nommés, `ticket.modeles` ; l'observateur d'ordre 2, les sous-agents de rôle et les agents de couche gardent le modèle de la session : seul l'ordre 3 change de modèle.

## 2. Lancer (D11.INV-3)

`installer-arbre.mjs lancer <référence>` lit le manifeste du skill installé : s'il nomme le modèle de la session, Gemini CLI s'ouvre sur lui, `gemini -m <modèle> -i "Active le skill …"` ; sinon, comme avant, sur les réglages du développeur. Un modèle mal formé dans un manifeste installé arrête le lancement : le skill est à réinstaller. Une session ouverte par la commande du nœud, `/ticket:<nœud>`, dans une session déjà lancée, tourne sur le modèle de celle-ci.

## 3. Inscrire et contrôler (D11.INV-2)

Dans un arbre qui nomme les deux modèles, `champ.mjs` inscrit lui-même, à chaque observation d'ordre 3, le modèle effectif de son observateur, champ `modele` ; le déposant ne le donne jamais, et `--modele` n'est pas une option. Le modèle effectif se lit comme Gemini CLI le servirait :

1. l'en-tête de l'agent installé, `.gemini/agents/ticket-<clé>-observateur-3.md`, champ `model:` ;
2. sauf surcharge dans les réglages de l'utilisateur, `~/.gemini/settings.json`, puis dans ceux du projet, `.gemini/settings.json`, à `agents.overrides.<agent>.modelConfig.model` ;
3. `inherit` le ramène au modèle de la session.

Le dépôt est refusé, sans rien écrire, si ce modèle est introuvable, ou s'il retombe sur celui de la session : l'ordre 3 jugerait l'ordre 2 avec le modèle qui l'a produit. La vérification du champ refuse de même une observation d'ordre 3 dont le modèle est celui que l'arbre donne à la session ; un modèle ne se porte qu'à l'ordre 3. Le champ garde son format, `skill-ticket.observation/1` : `modele` y est facultatif, et un champ d'avant 1.5.0 se vérifie comme avant. `etat` dit sur quel modèle juge l'ordre 3 ; la vue le dit à chaque observation d'ordre 3 qui le porte.

## 4. Limites

- Le modèle se déclare : rien ne prouve que Gemini CLI a servi celui qu'il nomme.
- Les réglages système de Gemini CLI ne sont pas lus ; une surcharge qui n'y serait que là échappe au contrôle.
- Un autre modèle du même fournisseur n'est qu'une extériorité partielle. Un observateur distant, par le protocole A2A, sur le modèle d'un autre fournisseur, est réservé (point d'extension E6).
- Rien ne change à l'export : le modèle ne sort pas du projet, et l'ordre 3 s'exporte au nom de l'observateur N3 (socle d'observation, section 6.1). L'indépendance reste lisible dans le champ du projet.

## 5. Recette

| Invariant | Tests |
|---|---|
| D11.INV-1 | `tests/generer.test.mjs` : « D11 : deux modèles nommés : l'observateur d'ordre 3 de la racine porte le sien dans son en-tête, les manifestes de l'arbre les deux, tout autre agent garde la session ; un modèle d'observateur sans session, égal à elle ou mal formé est refusé, sans rien écrire » ; « P2 : chaque transmission est celle attendue, octet pour octet » |
| D11.INV-2 | `tests/champ.test.mjs` : « D11 : dans un arbre à deux modèles, champ.mjs inscrit à chaque observation d'ordre 3 le modèle effectif de son observateur, et refuse celle qui retomberait sur la session ou dont le modèle est introuvable » ; « D11 : le modèle effectif de l'observateur d'ordre 3 se lit comme Gemini CLI le servirait : l'en-tête de son agent installé, sauf surcharge de l'utilisateur, puis du projet ; inherit le ramène à la session » ; « D11 : en ligne de commande, depuis le skill racine installé, le dépôt d'ordre 3 porte le modèle de l'observateur, et l'état le dit ; ramené par les réglages au modèle de la session, il est refusé » ; `tests/observation.test.mjs` : « D11 : le modèle d'une observation d'ordre 3 ne s'exporte pas : deux champs qui ne diffèrent que par lui donnent le même journal, l'ordre 3 au nom de l'observateur N3 » |
| D11.INV-3 | `tests/installation.test.mjs` : « D11 : lancer ouvre la session d'un nœud sur le modèle que nomme son manifeste ; un modèle mal formé est refusé » ; « lancer : Gemini CLI en mode interactif, sur la phrase qui active le skill du nœud, dans le workspace » |
<<<FIN modules/exterieur/SKILL.md>>>

<<<FICHIER modules/depot-tickets/SKILL.md>>>
---
name: depot-tickets
description: Dépôt de tickets du générateur de skills de ticket, dimension D12 (depuis 1.9.0, tout ce qu'écrivent le générateur et ses arbres va au dépôt de tickets de l'application, que tient l'orchestrateur C7E, sa dimension D14, les dépôts de l'application, back et front, ne recevant que le livrable de chaque ticket ; garde de chaque outil qui écrit et de la vérification de chaque nœud, par outils/depots.mjs de l'orchestrateur, recopié à l'identique dans le skill racine ; écriture hors livrable et git remote refusés par la garde de l'arbre ; génération hors des dépôts de l'application ; kit dev par dépôt, recensement et remise agent2test.remise/2, multi-dépôts ; reprise d'un arbre installé dans un dépôt de l'application). À lire pour employer le générateur sur une application, et quand la garde du dépôt de tickets arrête un outil ou un nœud.
dimensions: [D12]
status: active
---

# Module `depot-tickets` (D12)

Ce module reprend, pour le générateur et ses arbres, la règle du développeur que tient l'orchestrateur C7E, sa dimension D14 : « Il ne doit pas y avoir d'ajout au dépôt du client », le dépôt du client étant celui qui fait l'objet de tickets. L'application, son back et son front, a un dépôt de tickets, un dépôt Git du poste, sans dépôt distant, à côté de ses dépôts, qu'il nomme dans `docs/c7e/depots.json` ; l'orchestrateur le crée, par `depot-tickets.mjs creer` (son module `depot-tickets`, section 2). Le projet du générateur, le dossier où Gemini CLI se lance et où tout s'écrit, est ce dépôt de tickets.

Les skills de ticket ne recopient pas les invariants de D14 de l'orchestrateur : comme pour son acceptable, sa dimension D13, que l'arbre remplace par sa garde (D10), l'arbre applique le dépôt de tickets du générateur, et les refus de sa garde citent `generateur-skill-ticket:D12`.

## 1. Ce qui va où (D12.INV-1, D12.INV-2)

| Ce qui s'écrit | Où |
|---|---|
| les tickets de l'arbre, `docs/demandes/<clé>/arbre/` ; le champ ; les documents de la clé et leur commit ; les analyses et les remises des nœuds ; les kits, leurs recensements, leurs patchs et leurs manifestes ; la vue ; le relevé et le registre d'apprentissage ; le journal d'enveloppes et sa tête | le dépôt de tickets |
| les skills installés de l'arbre, ses agents, ses commandes et le relevé de l'installation, masqués à Git | `.gemini/` du dépôt de tickets |
| le sel de l'instance | le répertoire Git commun du dépôt de tickets |
| le livrable de chaque feuille, son code et ses tests, par ses commits | la branche du ticket, dans le dépôt de l'application de sa couche |
| les skills générés et leurs transmissions | le dossier de sortie de la génération, hors des dépôts de l'application |

La branche du ticket, celle de la clé racine, se crée dans le dépôt de tickets, où se commitent les documents de la clé, puis dans chaque dépôt de l'application que touche le ticket, au premier commit qu'il y reçoit. Un commit du livrable ne porte que du code et des tests ; un commit du domaine C7E, comme celui des documents, va au dépôt de tickets. Aucun fichier des systèmes, `docs/c7e/`, `docs/demandes/` ou `docs/sonar/`, ni skill, ni fichier de l'IA locale, `.gemini/`, `.skills/`, `GEMINI.md` ou `.geminiignore`, n'entre dans un dépôt de l'application.

## 2. La garde du dépôt de tickets (D12.INV-3)

La garde est celle de l'orchestrateur, `outils/depots.mjs`, et sa fonction `verifierDepotDeTickets` : le générateur ne l'écrit pas une seconde fois. Le skill racine de chaque arbre en porte la copie identique, à côté du noyau commun (D4.INV-3) ; les outils de l'arbre importent leur copie voisine, et, dans le dépôt Agent2Prompt, le module de l'orchestrateur, à sa place.

Chaque outil du générateur qui écrit la passe d'abord, et s'arrête sans rien écrire sur un écart :

| Outil | Ce qui passe la garde |
|---|---|
| `champ.mjs` | `deposer`, et `relever-demo`, qui dépose |
| `apprentissage.mjs` | `noter`, `qualifier`, `clore`, `registre proposer` et `registre decider` |
| `acceptable.mjs`, la garde de l'arbre | toutes ses commandes : `verifier`, au lancement de chaque nœud, commence par elle |
| `vue.mjs` | `generer`, quand il écrit la vue ; la vue d'un nœud et le modèle se lisent partout |
| `observation.mjs` | `exporter` |
| `installer-arbre.mjs` | `installer` et `retirer` ; `retirer --sans-archive`, qui n'écrit rien, se lance aussi ailleurs (section 5) |

Les écarts sont ceux de l'orchestrateur : hors de Git ; un dépôt distant ; `docs/c7e/depots.json` absent ou mal formé ; un dépôt de l'application introuvable, hors de Git, ou l'un dans l'arbre de l'autre ; un dépôt de l'application qui suit, ou porte dans son arbre de travail, un fichier des systèmes. L'outil les dit, « dépôt de tickets non conforme : <écart> », puis qu'il n'écrit rien ; la garde de l'arbre, « acceptable non conforme : dépôt de tickets : <écart> ».

La génération, `generer.mjs generer`, n'écrit rien dans un dépôt de l'application : quand l'arbre est dans un dépôt de tickets, son dossier de sortie n'est dans aucun des dépôts de l'application que celui-ci nomme, sinon elle s'arrête sans rien écrire (D12.INV-1). Un arbre hors d'un dépôt de tickets, comme ceux des exemples du dépôt Agent2Prompt, n'en nomme aucun.

## 3. La garde de l'arbre (D12.INV-1, D12.INV-2)

La garde de l'arbre, `acceptable.mjs` (module `acceptable`), porte deux entrées de la méthode du dépôt de tickets, qui citent cette dimension. Le noyau commun ne les porte pas, ni le bloc du projet : la garde les ajoute au bloc vérifié, en tête des listes du projet, avec le lieu qu'elles protègent, que dit `docs/c7e/depots.json`. Leurs règles, du dépôt, ne se dérogent pas (D10.INV-3).

- l'écriture, dans un dépôt de l'application, de ce qui n'est pas le livrable : `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, `.gemini/`, `.skills/`, `GEMINI.md` et `.geminiignore` de chacun, lieu `application-hors-livrable`, règle `generateur-skill-ticket:D12.INV-1` ;
- `git remote`, toute sous-commande, règle `generateur-skill-ticket:D12.INV-2` : l'arbre n'ajoute ni ne consulte de dépôt distant ; `git push` reste refusé par `orchestrateur-c7e:D4.INV-3`.

Le livrable s'écrit sans refus dans le dépôt de l'application de sa couche, et le reste dans le dépôt de tickets : la garde confronte chaque écriture, son chemin donné depuis la racine du projet ou absolu, aux lieux qu'elle protège. Le compte « <n> entrées du projet » que donne `verifier` ne compte pas ces entrées de la méthode.

## 4. Le kit dev, son recensement et la remise (D12.INV-4)

| Ce qui suit les dépôts | Comment |
|---|---|
| le kit dev au contrat | `acceptable.mjs kit docs/demandes/<clé> --dev [--depot <nom>]` lit la branche du ticket dans le dépôt de l'application qu'on nomme, requis s'il y en a plusieurs, depuis sa base, par défaut le point de divergence avec sa branche d'intégration ; les chemins du patch sont ceux de ce dépôt. Le kit s'écrit dans le dépôt de tickets, `dev-<nnn>` pour une application en un dépôt, `dev-<nnn>-<nom>` sinon : un kit par dépôt que touche le ticket, que la fabrication de l'hôte applique au sien. Rien n'est écrit dans un dépôt de l'application. Le kit démo ne change pas : ses données et leur nettoyage sont dans le dépôt de tickets |
| le recensement dev, `kits/dev.json` | au format `skill-ticket.kit/1`, chaque commit du livrable nomme son dépôt de l'application, `depot`, champ facultatif du format, absent pour un arbre produit avant 1.9.0 ; un commit du domaine C7E, comme celui des documents de la clé, est au dépôt de tickets, sans `depot`. Un chemin des recensements part du dépôt de tickets ; un fichier d'un dépôt de l'application se cite par le nom de ce dépôt, puis son chemin dans ce dépôt : `back/src/…` |
| le contrôle, `verifier-kits.mjs` | avec `--depot`, chaque commit dans son dépôt, sur la branche du ticket et dans l'ordre, la tête et l'état de chaque dépôt, et la remise contre eux ; les kits dev au contrat, un par dépôt que touche le ticket |
| la remise à Agent2Test | au format `agent2test.remise/2`, multi-dépôts (Agent2Test 1.7.2, module `echange`, section 3.1) : le dépôt de tickets à son commit, celui des documents de la clé ; chaque dépôt de l'application que nomme `docs/c7e/depots.json`, une fois, à son commit, et la plage de changements de ceux que le ticket touche, et d'eux seuls |
| la clôture de l'apprentissage | `apprentissage.mjs clore` lit les commits du ticket dans le dépôt de tickets et dans chacun de ses dépôts de l'application, sur la branche qu'on donne, par défaut leur tête |

Un arbre produit avant 1.9.0 garde ses outils et ses formats : un seul dépôt, le projet, et la remise `agent2test.remise/1`, qu'Agent2Test lit toujours ; le contrôle des kits les reconnaît à la version du générateur que dit le manifeste du skill racine.

## 5. Reprise d'un arbre installé dans un dépôt de l'application

La reprise de l'orchestrateur (`depot-tickets.mjs reprendre`, son module `depot-tickets`, section 5) recopie déjà tout ce qu'il faut dans le dépôt de tickets : les fichiers de `docs/c7e/` et de `docs/demandes/` que suit le dépôt de l'application, champs, relevés, registre d'apprentissage et journal du générateur compris, et le sel de l'instance. L'export du générateur lit ces fichiers, non l'historique Git : il continue dans le dépôt de tickets, sans rien réexporter.

Un arbre installé avant 1.9.0 dans un dépôt de l'application ne se réinstalle pas, ni dans le dépôt de tickets ni ailleurs. Ses outils précèdent la garde du dépôt de tickets : ils ne sont plus ceux du générateur, et l'installateur de l'arbre refuse ses copies, `--forcer` compris, sans rien écrire (D3.INV-1). Les installer quand même ferait tourner des outils qui écrivent sans cette garde, ce qu'interdit D12.INV-3, et, pour un arbre d'avant 1.8.0, sans la garde de l'acceptable, ce qu'interdit D10.INV-1. Il en sort donc en deux temps :

1. dans le dépôt de l'application, il se retire sans rien écrire, ni archive ni autre fichier : `installer-arbre.mjs retirer <clé> --sans-archive --workspace <dépôt de l'application>`. Avec l'archive, le retrait s'y arrête : il écrirait dans `docs/demandes/` ;
2. un ticket encore ouvert se génère à nouveau, à la version courante, depuis le dépôt de tickets, à partir de ses tickets repris ; un ticket clos n'a besoin de rien d'autre.

## 6. Limites

- La règle ne couvre que ce que font le générateur et ses arbres : un commit du développeur reste le sien.
- La garde de l'arbre ne voit que ce que l'arbre lui soumet ; Gemini CLI ne l'impose pas (module `acceptable`).
- Le dépôt de tickets n'existe que sur le poste ; sa sauvegarde reste au développeur, hors de tout dépôt distant.

## 7. Recette

La recette bâtit des dépôts de tickets d'épreuve, chacun avec ses dépôts de l'application à côté de lui, et des projets qui n'en sont pas ; elle rejoue la clôture du projet résolu, en trois dépôts, dont les kits se recalculent à l'octet près.

| Invariant | Preuves |
|---|---|
| D12.INV-1 | `tests/depot-tickets.test.mjs` : « D12.INV-1, D12.INV-2 : la garde de l'arbre refuse d'écrire dans un dépôt de l'application ce qui n'est pas le livrable, et toute commande git remote, sans dérogation ; le livrable et le dépôt de tickets restent ouverts » ; « D12.INV-1 : la génération n'écrit rien dans un dépôt de l'application : son dossier de sortie, dans l'un de ceux que nomme le dépôt de tickets de l'arbre, est refusé » ; `tests/acceptable.test.mjs` : « P15 : sur le projet résolu, la clôture se rejoue » ; `tests/documents-kits.test.mjs` : « P9 : écart relevé » |
| D12.INV-2 | `tests/depot-tickets.test.mjs` : « D12.INV-1, D12.INV-2 : la garde de l'arbre refuse d'écrire dans un dépôt de l'application ce qui n'est pas le livrable, et toute commande git remote, sans dérogation ; le livrable et le dépôt de tickets restent ouverts » ; « D12.INV-3 : chaque outil du générateur qui écrit s'arrête sans rien écrire hors d'un dépôt de tickets conforme » |
| D12.INV-3 | `tests/depot-tickets.test.mjs` : « D12.INV-3 : chaque outil du générateur qui écrit s'arrête sans rien écrire hors d'un dépôt de tickets conforme : hors de Git, avec un dépôt distant, sans depots.json, ou avec un dépôt de l'application qui suit un fichier des systèmes » ; « D12 : un arbre installé avant 1.9.0 dans un dépôt de l'application ne se réinstalle pas, ses copies n'étant plus celles du générateur, et s'y retire sans rien écrire » ; `tests/observation.test.mjs` : « D9 : sans le sel, un journal existant arrête l'export, rien n'est écrit » ; `tests/apprentissage.test.mjs` : « D8 : la clôture relève les écarts entre le plan des commits et la branche, au niveau micro » ; `tests/vue.test.mjs` : « ligne de commande : generer, --noeud, --json, verifier, codes de sortie » |
| D12.INV-4 | `tests/acceptable.test.mjs` : « D10.INV-4 : les kits dev et démo de la racine se remettent confrontés, au contrat socle-acceptable.kit/1 » ; « P15 : sur le projet résolu, la clôture se rejoue » ; `tests/documents-kits.test.mjs` : « P9 : l'historique se reconstruit à l'identique, et le kit dev s'y vérifie avec --depot » ; « P9, depuis 1.9.0 : avec --depot, chaque dépôt de la remise à la tête qu'elle nomme » ; « P9, depuis 1.8.0 : les recensements et la remise se contrôlent seuls » ; `tests/apprentissage.test.mjs` : « D8 : la clôture relève les écarts entre le plan des commits et la branche, au niveau micro » |

Critère P16 : `tests/depot-tickets.test.mjs`, les quatre tests ci-dessus, et, sur le projet résolu, `tests/bout-en-bout.test.mjs`, « bout en bout : le retrait archive les transmissions, qui se vérifient et se mesurent comme les versionnées », qui vérifie que les dépôts de l'application restent intacts. Ce que fait le modèle dans Gemini CLI, écrire le livrable dans le bon dépôt et tout le reste dans le dépôt de tickets, s'éprouve sur le poste, à chaque ticket réel (module `installation`).
<<<FIN modules/depot-tickets/SKILL.md>>>

---

# Table d'intégrité (sha256)

Format compatible `sha256sum -c`, à exécuter depuis le dossier où les fichiers ont été matérialisés.

    a1e6afae21f499d39836f4ca86de3a71cab52da7f9aae07613a09a93fdda4661  manifest.json
    fce01919ac9a8b4709bc621aff956dce15090185aac2df829f4ad8f69f4ba15c  SKILL.md
    626b02b8c32a6e9d6cbeb7fb28c7f0e5763239036bcf0cf7c91d4afd26e22203  JOURNAL.md
    f82527743c14aa1eeaa4c567d53ac7ae1c8eea59fa9cc34d041fe1c2e02542ed  socle-observation/SKILL.md
    044cf887ec8536547553eaf7a7c58e91adb08a5481889967f4dff5452fec4abc  socle-acceptable/SKILL.md
    9035039f2a87ddcc9fbcd6d0bcfd53adbe7c66d2d3dc1237ad5e4c085fe558a5  modules/arbre/SKILL.md
    a0bd644556da7e583c429c496bad25d6fd4bfcab9b37cc408d93e09316a71f88  modules/assemblage/SKILL.md
    66361c20db2aca140efbec3ca9627e28d864321ede22358795add9ed4274d433  modules/installation/SKILL.md
    df65b5cf57ba66aa76ecbe646efa1b418977e2b3f55572354f4648dd143ac32f  modules/documents-kits/SKILL.md
    f22c14274d07e96343cba00f5267a7b64a9325fd5d2d51a1b385a7831774301a  modules/champ/SKILL.md
    58c67ae8ce52706c7a09ba13730fb501b97c98a911278ec923b0ab1fabe4dccb  modules/vue/SKILL.md
    08b8236c1be8c934411094a972e7c8210f2cd57c6bf9a9b2124a9df694c383cf  modules/mesure/SKILL.md
    75089ddcbe063558f4cdc403e8d421f9bfb01412c8017fc27709c76077e2bc92  modules/apprentissage/SKILL.md
    dcebc664e9d7eefc4366d8dcfaaae4d73b9bec66339c3259442d23bcd1aa9872  modules/observation/SKILL.md
    6f83684081d52279849fe59022bb8f1e9ccd02f51117e1fbf6713e747daaa4ac  modules/acceptable/SKILL.md
    0ea08d9781a9e3e713d44361809e195f354c3e23cf556a757a083c2f454cd9cf  modules/exterieur/SKILL.md
    2338162a920cd6792b05b82f12a7cc8723fa7c14f129c5276133b3a51eb0b51f  modules/depot-tickets/SKILL.md
